import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { getStore, type PolskaGoStore } from "../../../../lib/database";
import { processStripeEvent, type StripeEventLike } from "../../../../lib/stripe-events";

export const runtime = "nodejs";

export async function handleStripeWebhook(
  request: NextRequest,
  store: PolskaGoStore,
  stripe: Stripe,
  webhookSecret: string,
): Promise<NextResponse> {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "MISSING_SIGNATURE" }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 400 });
  }

  try {
    const result = processStripeEvent(store, event as StripeEventLike);
    return NextResponse.json({ received: true, duplicate: result.duplicate });
  } catch {
    // A 5xx response tells Stripe to retry. Never acknowledge an event that failed
    // validation or could not be committed atomically.
    return NextResponse.json({ error: "EVENT_PROCESSING_FAILED" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeKey || !webhookSecret) {
    return NextResponse.json({ error: "STRIPE_NOT_CONFIGURED" }, { status: 503 });
  }

  return handleStripeWebhook(
    request,
    getStore(),
    new Stripe(stripeKey),
    webhookSecret,
  );
}
