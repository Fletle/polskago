import type { PolskaGoStore, StoredSubscription } from "./database";

export interface StripeEventLike {
  id: string;
  created: number;
  type: string;
  data: { object: unknown };
}

const SUBSCRIPTION_EVENTS = new Set([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value) {
    throw new Error(`Stripe event is missing ${field}`);
  }
  return value;
}

function expandableId(value: unknown, field: string): string {
  if (typeof value === "string") return requiredString(value, field);
  if (isRecord(value)) return requiredString(value.id, field);
  throw new Error(`Stripe event is missing ${field}`);
}

function subscriptionPeriodEnd(object: Record<string, unknown>): string | null {
  const items = isRecord(object.items) ? object.items : null;
  const data = items && Array.isArray(items.data) ? items.data : [];
  const periodEnds = data.flatMap((item) => {
    if (!isRecord(item) || !Number.isSafeInteger(item.current_period_end)) return [];
    return [item.current_period_end as number];
  });

  if (periodEnds.length === 0) return null;
  return new Date(Math.max(...periodEnds) * 1000).toISOString();
}

function applySubscriptionEvent(
  store: PolskaGoStore,
  eventType: string,
  eventCreated: number,
  object: unknown,
): void {
  if (!isRecord(object)) throw new Error("Stripe subscription payload is invalid");

  const stripeSubscriptionId = requiredString(object.id, "subscription id");
  const existing = store.findSubscriptionByStripeId(stripeSubscriptionId);
  const metadata = isRecord(object.metadata) ? object.metadata : {};
  const userId =
    typeof metadata.userId === "string" && metadata.userId
      ? metadata.userId
      : existing?.userId;
  const planId =
    typeof metadata.planId === "string" && metadata.planId
      ? metadata.planId
      : existing?.planId;

  if (!userId || !planId) {
    throw new Error("Stripe subscription metadata is missing userId or planId");
  }

  const currentPeriodEnd = subscriptionPeriodEnd(object);

  const subscription: StoredSubscription = {
    userId,
    stripeCustomerId: expandableId(object.customer, "customer id"),
    stripeSubscriptionId,
    status:
      eventType === "customer.subscription.deleted"
        ? "canceled"
        : eventType === "customer.subscription.paused"
          ? "paused"
          : requiredString(object.status, "subscription status"),
    planId,
    currentPeriodEnd,
    lastEventCreated: eventCreated,
  };

  store.upsertSubscription(subscription);
}

export function processStripeEvent(
  store: PolskaGoStore,
  event: StripeEventLike,
): { duplicate: boolean } {
  if (
    !event.id ||
    !event.type ||
    !event.data ||
    !Number.isSafeInteger(event.created) ||
    event.created < 0
  ) {
    throw new Error("Stripe event envelope is invalid");
  }

  const processed = store.processStripeEventOnce(event.id, event.type, () => {
    if (SUBSCRIPTION_EVENTS.has(event.type)) {
      applySubscriptionEvent(store, event.type, event.created, event.data.object);
    }
  });

  return { duplicate: !processed };
}
