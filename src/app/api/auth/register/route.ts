import { NextRequest, NextResponse } from "next/server";
import { AuthError, registerAccount } from "../../../../lib/auth-service";
import { attachSessionCookie, authThrottleKey } from "../../../../lib/auth-http";
import { getStore, type PolskaGoStore } from "../../../../lib/database";

export const runtime = "nodejs";

export async function handleRegister(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  try {
    const input = await request.json();
    const throttle = store.consumeAuthAttempt(
      authThrottleKey(request, "register"),
      now,
    );
    if (!throttle.allowed) {
      return NextResponse.json(
        { error: "TOO_MANY_ATTEMPTS" },
        {
          status: 429,
          headers: { "Retry-After": String(throttle.retryAfterSeconds) },
        },
      );
    }
    const result = await registerAccount(store, input, now);
    return attachSessionCookie(
      NextResponse.json({ user: result.user }, { status: 201 }),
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
  return handleRegister(request, getStore());
}
