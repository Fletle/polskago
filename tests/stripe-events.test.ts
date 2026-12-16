import { afterEach, describe, expect, it } from "vitest";
import { PolskaGoStore } from "../src/lib/database";
import { processStripeEvent } from "../src/lib/stripe-events";

const stores: PolskaGoStore[] = [];
function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});

describe("Stripe subscription events", () => {
  it("grants access once and ignores an already processed event id", () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    const activeEvent = {
      id: "evt_active_1",
      created: 100,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_123",
          customer: "cus_123",
          status: "active",
          metadata: { userId: user.id, planId: "full" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    };

    expect(processStripeEvent(store, activeEvent)).toEqual({ duplicate: false });
    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(true);

    const tamperedDuplicate = {
      ...activeEvent,
      data: {
        object: { ...activeEvent.data.object, status: "canceled" },
      },
    };
    expect(processStripeEvent(store, tamperedDuplicate)).toEqual({ duplicate: true });
    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(true);
  });

  it("revokes access when Stripe reports a deleted subscription", () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    processStripeEvent(store, {
      id: "evt_active_2",
      created: 100,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_456",
          customer: "cus_456",
          status: "active",
          metadata: { userId: user.id, planId: "sprint" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    });

    processStripeEvent(store, {
      id: "evt_deleted_1",
      created: 200,
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: "sub_456",
          customer: "cus_456",
          status: "canceled",
          metadata: { userId: user.id, planId: "sprint" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });

  it("does not let an older event re-grant access after a newer cancellation", () => {
    const store = createStore();
    const user = store.createUser("ordered@example.com", "stored-hash");
    const subscription = {
      id: "sub_ordered",
      customer: "cus_ordered",
      metadata: { userId: user.id, planId: "full" },
      items: { data: [{ current_period_end: 1_787_000_000 }] },
    };

    processStripeEvent(store, {
      id: "evt_deleted_newer",
      created: 300,
      type: "customer.subscription.deleted",
      data: { object: { ...subscription, status: "canceled" } },
    });
    processStripeEvent(store, {
      id: "evt_active_older",
      created: 200,
      type: "customer.subscription.updated",
      data: { object: { ...subscription, status: "active" } },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });

  it("keeps access when an old subscription is canceled but a newer one is active", () => {
    const store = createStore();
    const user = store.createUser("repeat@example.com", "stored-hash");
    const event = (id: string, subscriptionId: string, created: number, status: string) => ({
      id,
      created,
      type:
        status === "canceled"
          ? "customer.subscription.deleted"
          : "customer.subscription.updated",
      data: {
        object: {
          id: subscriptionId,
          customer: "cus_repeat",
          status,
          metadata: { userId: user.id, planId: "full" },
          items: { data: [{ current_period_end: 1_787_000_000 }] },
        },
      },
    });

    processStripeEvent(store, event("evt_old_active", "sub_old", 100, "active"));
    processStripeEvent(store, event("evt_new_active", "sub_new", 200, "active"));
    processStripeEvent(store, event("evt_old_deleted", "sub_old", 300, "canceled"));

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(true);
  });

  it("fails closed when an active subscription has no item period end", () => {
    const store = createStore();
    const user = store.createUser("missing-period@example.com", "stored-hash");

    processStripeEvent(store, {
      id: "evt_missing_period",
      created: 100,
      type: "customer.subscription.updated",
      data: {
        object: {
          id: "sub_missing_period",
          customer: "cus_missing_period",
          status: "active",
          metadata: { userId: user.id, planId: "full" },
          items: { data: [] },
        },
      },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });

  it("revokes access when Stripe pauses a subscription", () => {
    const store = createStore();
    const user = store.createUser("paused@example.com", "stored-hash");
    const subscription = {
      id: "sub_paused",
      customer: "cus_paused",
      metadata: { userId: user.id, planId: "full" },
      items: { data: [{ current_period_end: 1_787_000_000 }] },
    };

    processStripeEvent(store, {
      id: "evt_before_pause",
      created: 100,
      type: "customer.subscription.updated",
      data: { object: { ...subscription, status: "active" } },
    });
    processStripeEvent(store, {
      id: "evt_paused",
      created: 200,
      type: "customer.subscription.paused",
      data: { object: { ...subscription, status: "paused" } },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });

  it("restores access when Stripe reports a resumed subscription", () => {
    const store = createStore();
    const user = store.createUser("resumed@example.com", "stored-hash");
    const subscription = {
      id: "sub_resumed",
      customer: "cus_resumed",
      metadata: { userId: user.id, planId: "full" },
      items: { data: [{ current_period_end: 1_787_000_000 }] },
    };

    processStripeEvent(store, {
      id: "evt_before_resume",
      created: 100,
      type: "customer.subscription.paused",
      data: { object: { ...subscription, status: "paused" } },
    });
    processStripeEvent(store, {
      id: "evt_resumed",
      created: 200,
      type: "customer.subscription.resumed",
      data: { object: { ...subscription, status: "active" } },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(true);
  });

  it("does not let an equally-timestamped active event override cancellation", () => {
    const store = createStore();
    const user = store.createUser("same-second@example.com", "stored-hash");
    const subscription = {
      id: "sub_same_second",
      customer: "cus_same_second",
      metadata: { userId: user.id, planId: "full" },
      items: { data: [{ current_period_end: 1_787_000_000 }] },
    };

    processStripeEvent(store, {
      id: "evt_canceled_same_second",
      created: 300,
      type: "customer.subscription.deleted",
      data: { object: { ...subscription, status: "canceled" } },
    });
    processStripeEvent(store, {
      id: "evt_active_same_second",
      created: 300,
      type: "customer.subscription.updated",
      data: { object: { ...subscription, status: "active" } },
    });

    expect(store.hasPaidAccess(user.id, "2026-07-19T10:00:00.000Z")).toBe(false);
  });
});
