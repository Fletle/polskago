import { afterEach, describe, expect, it } from "vitest";
import { authenticateAccount, registerAccount } from "../src/lib/auth-service";
import { PolskaGoStore } from "../src/lib/database";

const stores: PolskaGoStore[] = [];

function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}

afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});

describe("account authentication", () => {
  it("registers a validated account and creates an expiring session", async () => {
    const store = createStore();

    const result = await registerAccount(
      store,
      { email: "  Student@Example.com ", password: "very secure password" },
      "2026-07-18T10:00:00.000Z",
    );

    expect(result.user).toMatchObject({ email: "student@example.com" });
    expect(result.user).not.toHaveProperty("passwordHash");
    expect(result.session.token.length).toBeGreaterThan(40);
    expect(result.session.expiresAt).toBe("2026-08-17T10:00:00.000Z");
  });

  it("authenticates a correct password and returns the same generic error otherwise", async () => {
    const store = createStore();
    await registerAccount(
      store,
      { email: "student@example.com", password: "very secure password" },
      "2026-07-18T10:00:00.000Z",
    );

    const login = await authenticateAccount(
      store,
      { email: "student@example.com", password: "very secure password" },
      "2026-07-19T10:00:00.000Z",
    );
    expect(login.user.email).toBe("student@example.com");

    for (const credentials of [
      { email: "student@example.com", password: "incorrect password" },
      { email: "missing@example.com", password: "incorrect password" },
    ]) {
      await expect(
        authenticateAccount(store, credentials, "2026-07-19T10:00:00.000Z"),
      ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", status: 401 });
    }
  });

  it("rejects malformed email and weak passwords before touching storage", async () => {
    const store = createStore();

    await expect(
      registerAccount(store, { email: "not-an-email", password: "short" }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 400 });
    expect(store.findUserByEmail("not-an-email")).toBeNull();
  });
});
