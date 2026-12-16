import { NextRequest } from "next/server";
import Stripe from "stripe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleCheckout } from "../src/app/api/checkout/route";
import { PolskaGoStore } from "../src/lib/database";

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

function checkoutRequest(plan: string, token?: string) {
  return new NextRequest("http://localhost:3000/api/checkout", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      ...(token ? { cookie: `polskago_session=${token}` } : {}),
    },
    body: new URLSearchParams({ plan }),
  });
}

describe("checkout route", () => {
  it("redirects to transparent demo checkout when Stripe is not configured", async () => {
    const response = await handleCheckout(checkoutRequest("full"), createStore());

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/checkout/demo?plan=full",
    );
  });

  it("requires an account before creating a real Stripe session", async () => {
    const create = vi.fn();
    const stripe = { checkout: { sessions: { create } } } as unknown as Stripe;

    const response = await handleCheckout(checkoutRequest("full"), createStore(), stripe);

    expect(response.status).toBe(401);
    expect(create).not.toHaveBeenCalled();
  });

  it("binds Stripe session and subscription metadata to the authenticated user", async () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T10:00:00.000Z", 30);
    const create = vi.fn().mockResolvedValue({ url: "https://checkout.stripe.test/session" });
    const stripe = { checkout: { sessions: { create } } } as unknown as Stripe;

    const response = await handleCheckout(
      checkoutRequest("full", session.token),
      store,
      stripe,
      "2026-07-19T10:00:00.000Z",
    );

    expect(response.status).toBe(303);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        client_reference_id: user.id,
        metadata: { userId: user.id, planId: "full" },
        subscription_data: { metadata: { userId: user.id, planId: "full" } },
      }),
      {
        idempotencyKey: expect.stringMatching(/^polskago_[a-f0-9]{64}$/),
      },
    );
  });

  it("uses the configured public origin instead of trusting the request Host header", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://polskago.example");
    const store = createStore();
    const user = store.createUser("origin@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T10:00:00.000Z", 30);
    const create = vi.fn().mockResolvedValue({ url: "https://checkout.stripe.test/session" });
    const stripe = { checkout: { sessions: { create } } } as unknown as Stripe;

    await handleCheckout(
      new NextRequest("https://attacker.example/api/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          cookie: `polskago_session=${session.token}`,
        },
        body: new URLSearchParams({ plan: "full" }),
      }),
      store,
      stripe,
      "2026-07-19T10:00:00.000Z",
    );

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        success_url: "https://polskago.example/checkout/success?session_id={CHECKOUT_SESSION_ID}",
        cancel_url: "https://polskago.example/#pricing",
      }),
      expect.anything(),
    );
  });

  it("reuses a persisted checkout intent across time-bucket boundaries", async () => {
    const store = createStore();
    const user = store.createUser("retry@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T10:00:00.000Z", 30);
    const create = vi.fn().mockResolvedValue({ url: "https://checkout.stripe.test/session" });
    const stripe = { checkout: { sessions: { create } } } as unknown as Stripe;

    await handleCheckout(
      checkoutRequest("full", session.token),
      store,
      stripe,
      "2026-07-19T10:14:59.000Z",
    );
    await handleCheckout(
      checkoutRequest("full", session.token),
      store,
      stripe,
      "2026-07-19T10:15:01.000Z",
    );

    expect(create).toHaveBeenCalledTimes(2);
    expect(create.mock.calls[0]?.[1]?.idempotencyKey).toBe(
      create.mock.calls[1]?.[1]?.idempotencyKey,
    );
  });
});
