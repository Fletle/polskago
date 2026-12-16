import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "../../../lib/auth-http";
import { getStore, type PolskaGoStore } from "../../../lib/database";
import { getPaidPlan } from "../../../lib/plans";

export const runtime = "nodejs";

export async function handleCheckout(
  request: NextRequest,
  store: PolskaGoStore,
  stripe?: Stripe,
  now = new Date().toISOString(),
) {
  const formData = await request.formData();
  const planId = String(formData.get("plan") ?? "");

  let plan;
  try {
    plan = getPaidPlan(planId);
  } catch {
    return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  }

  if (!stripe) {
    const origin = new URL(request.url).origin;
    return NextResponse.redirect(
      new URL(`/checkout/demo?plan=${plan.id}`, origin),
      303,
    );
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? store.getUserBySessionToken(token, now) : null;
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (store.hasPaidAccess(user.id, now)) {
    return NextResponse.json({ error: "ALREADY_SUBSCRIBED" }, { status: 409 });
  }

  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (process.env.NODE_ENV === "production" && !configuredOrigin) {
    return NextResponse.json({ error: "CHECKOUT_NOT_CONFIGURED" }, { status: 503 });
  }
  let origin: string;
  try {
    const parsedOrigin = new URL(configuredOrigin || request.url);
    if (!/^https?:$/.test(parsedOrigin.protocol)) throw new Error("Invalid origin");
    origin = parsedOrigin.origin;
  } catch {
    return NextResponse.json({ error: "CHECKOUT_NOT_CONFIGURED" }, { status: 503 });
  }

  const idempotencyKey = store.getOrCreateCheckoutIdempotencyKey(
    user.id,
    plan.id,
    now,
  );

  const session = await stripe.checkout.sessions.create(
    {
      mode: "subscription",
      client_reference_id: user.id,
      customer_email: user.email,
      metadata: { userId: user.id, planId: plan.id },
      subscription_data: {
        metadata: { userId: user.id, planId: plan.id },
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: plan.currency,
            unit_amount: plan.amount,
            recurring: { interval: plan.interval },
            product_data: { name: plan.productName },
          },
        },
      ],
      allow_promotion_codes: true,
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/#pricing`,
    },
    { idempotencyKey },
  );

  if (!session.url) {
    return NextResponse.json({ error: "Stripe did not return a checkout URL" }, { status: 502 });
  }

  return NextResponse.redirect(session.url, 303);
}

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  return handleCheckout(
    request,
    getStore(),
    stripeKey ? new Stripe(stripeKey) : undefined,
  );
}
