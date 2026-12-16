import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { PolskaGoStore } from "../src/lib/database";
import { handleRegister } from "../src/app/api/auth/register/route";
import { handleLogin } from "../src/app/api/auth/login/route";
import { handleLogout } from "../src/app/api/auth/logout/route";
import { handleSession } from "../src/app/api/auth/session/route";
import { authThrottleKey } from "../src/lib/auth-http";

const stores: PolskaGoStore[] = [];
function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
  vi.unstubAllEnvs();
});

function jsonRequest(path: string, body: unknown) {
  return new NextRequest(`http://localhost:3000${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("auth route handlers", () => {
  it("does not trust spoofed forwarded client addresses outside a trusted proxy", () => {
    vi.stubEnv("NODE_ENV", "production");
    const first = new NextRequest("http://localhost:3000/api/auth/login", {
      headers: { "x-forwarded-for": "198.51.100.10" },
    });
    const second = new NextRequest("http://localhost:3000/api/auth/login", {
      headers: { "x-forwarded-for": "198.51.100.11" },
    });

    expect(authThrottleKey(first, "login")).toBe(authThrottleKey(second, "login"));
  });

  it("returns 400 for malformed JSON instead of reporting a server failure", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });

    const response = await handleRegister(request, createStore());

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "INVALID_INPUT" });
  });

  it("registers without exposing secrets and sets a hardened session cookie", async () => {
    const response = await handleRegister(
      jsonRequest("/api/auth/register", {
        email: "student@example.com",
        password: "very secure password",
      }),
      createStore(),
      "2026-07-18T10:00:00.000Z",
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      user: expect.objectContaining({ email: "student@example.com" }),
    });
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain("polskago_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).not.toContain("password");
  });

  it("returns paid access immediately after a subscribed learner logs in", async () => {
    const store = createStore();
    await handleRegister(
      jsonRequest("/api/auth/register", {
        email: "paid@example.com",
        password: "very secure password",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );
    const user = store.findUserByEmail("paid@example.com");
    if (!user) throw new Error("registered user missing");
    store.upsertSubscription({
      userId: user.id,
      stripeCustomerId: "cus_paid_login",
      stripeSubscriptionId: "sub_paid_login",
      status: "active",
      planId: "full",
      currentPeriodEnd: "2026-08-18T10:00:00.000Z",
      lastEventCreated: 1_752_833_600,
    });

    const response = await handleLogin(
      jsonRequest("/api/auth/login", {
        email: "paid@example.com",
        password: "very secure password",
      }),
      store,
      "2026-07-19T10:00:00.000Z",
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      user: expect.objectContaining({ email: "paid@example.com" }),
      paidAccess: true,
    });
  });

  it("restores the authenticated account from the server-side session", async () => {
    const store = createStore();
    const user = store.createUser("restored@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T10:00:00.000Z", 30);

    const response = await handleSession(
      new NextRequest("http://localhost:3000/api/auth/session", {
        headers: { cookie: `polskago_session=${session.token}` },
      }),
      store,
      "2026-07-19T10:00:00.000Z",
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      user: { id: user.id, email: "restored@example.com", createdAt: user.createdAt },
      paidAccess: false,
    });
  });

  it("returns the same generic 401 response for unknown email and wrong password", async () => {
    const store = createStore();
    await handleRegister(
      jsonRequest("/api/auth/register", {
        email: "student@example.com",
        password: "very secure password",
      }),
      store,
    );

    for (const body of [
      { email: "student@example.com", password: "incorrect password" },
      { email: "missing@example.com", password: "incorrect password" },
    ]) {
      const response = await handleLogin(jsonRequest("/api/auth/login", body), store);
      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "INVALID_CREDENTIALS" });
      expect(response.headers.get("set-cookie")).toBeNull();
    }
  });

  it("throttles repeated login failures before another expensive password check", async () => {
    const store = createStore();
    await handleRegister(
      jsonRequest("/api/auth/register", {
        email: "limited@example.com",
        password: "very secure password",
      }),
      store,
    );

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await handleLogin(
        jsonRequest("/api/auth/login", {
          email: "limited@example.com",
          password: "incorrect password",
        }),
        store,
        "2026-07-18T10:00:00.000Z",
      );
      expect(response.status).toBe(401);
    }

    const blocked = await handleLogin(
      jsonRequest("/api/auth/login", {
        email: "limited@example.com",
        password: "incorrect password",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );

    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("900");
    await expect(blocked.json()).resolves.toEqual({ error: "TOO_MANY_ATTEMPTS" });
  });

  it("throttles one client even when it rotates the submitted email", async () => {
    const store = createStore();

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await handleLogin(
        jsonRequest("/api/auth/login", {
          email: `rotated-${attempt}@example.com`,
          password: "incorrect password",
        }),
        store,
        "2026-07-18T10:00:00.000Z",
      );
      expect(response.status).toBe(401);
    }

    const blocked = await handleLogin(
      jsonRequest("/api/auth/login", {
        email: "rotated-final@example.com",
        password: "incorrect password",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );

    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("900");
  });

  it("revokes the server session and clears the browser cookie on logout", async () => {
    const store = createStore();
    const user = store.createUser("student@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T10:00:00.000Z", 30);
    const request = new NextRequest("http://localhost:3000/api/auth/logout", {
      method: "POST",
      headers: { cookie: `polskago_session=${session.token}` },
    });

    const response = await handleLogout(request, store);

    expect(response.status).toBe(204);
    expect(response.headers.get("set-cookie")).toContain("polskago_session=");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(
      store.getUserBySessionToken(session.token, "2026-07-19T10:00:00.000Z"),
    ).toBeNull();
  });
});
