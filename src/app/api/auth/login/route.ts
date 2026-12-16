import { NextRequest, NextResponse } from "next/server";
import { AuthError, authenticateAccount } from "../../../../lib/auth-service";
import { attachSessionCookie, authThrottleKey } from "../../../../lib/auth-http";
import { getStore, type PolskaGoStore } from "../../../../lib/database";

export const runtime = "nodejs";

export async function handleLogin(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  try {
    const input = await request.json();
    const email =
      typeof input === "object" && input !== null && "email" in input &&
      typeof input.email === "string"
        ? input.email
        : "";
    const throttleKey = authThrottleKey(request, "login", email);
    const clientThrottle = store.consumeAuthAttempt(
      authThrottleKey(request, "login"),
      now,
      10,
    );
    if (!clientThrottle.allowed) {
      return NextResponse.json(
        { error: "TOO_MANY_ATTEMPTS" },
        {
          status: 429,
          headers: { "Retry-After": String(clientThrottle.retryAfterSeconds) },
        },
      );
    }
    const throttle = store.consumeAuthAttempt(throttleKey, now);
    if (!throttle.allowed) {
      return NextResponse.json(
        { error: "TOO_MANY_ATTEMPTS" },
        {
          status: 429,
          headers: { "Retry-After": String(throttle.retryAfterSeconds) },
        },
      );
    }
    const result = await authenticateAccount(store, input, now);
    store.clearAuthThrottle(throttleKey);
    return attachSessionCookie(
      NextResponse.json({
        user: result.user,
        paidAccess: store.hasPaidAccess(result.user.id, now),
      }),
      result.session,
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.code }, { status: error.status });
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return handleLogin(request, getStore());
}
