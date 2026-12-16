import Stripe from "stripe";
import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { PolskaGoStore } from "../src/lib/database";
import { handleStripeWebhook } from "../src/app/api/stripe/webhook/route";

const webhookSecret = "whsec_test_polskago";
const stripe = new Stripe("sk_test_polskago");
const stores: PolskaGoStore[] = [];
function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});

function webhookRequest(payload: string, signature: string) {
  return new NextRequest("http://localhost:3000/api/stripe/webhook", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": signature,
    },
    body: payload,
  });
}

describe("Stripe webhook route", () => {
  it("verifies the raw payload signature before granting access", async () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    const payload = JSON.stringify({
      id: "evt_signed_1",
      created: 100,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_signed",
          customer: "cus_signed",
          status: "active",
          metadata: { userId: user.id, planId: "full" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    });
    const signature = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    const response = await handleStripeWebhook(
      webhookRequest(payload, signature),
      store,
      stripe,
      webhookSecret,
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ received: true, duplicate: false });
    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(true);
  });

  it("rejects an invalid signature without recording or applying the event", async () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    const payload = JSON.stringify({
      id: "evt_forged_1",
      created: 100,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_forged",
          customer: "cus_forged",
          status: "active",
          metadata: { userId: user.id, planId: "full" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    });

    const response = await handleStripeWebhook(
      webhookRequest(payload, "t=1,v1=forged"),
      store,
      stripe,
      webhookSecret,
    );

    expect(response.status).toBe(400);
    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });
});
