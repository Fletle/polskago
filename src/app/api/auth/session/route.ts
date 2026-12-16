import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "../../../../lib/auth-http";
import { getStore, type PolskaGoStore } from "../../../../lib/database";

export const runtime = "nodejs";

export async function handleSession(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? store.getUserBySessionToken(token, now) : null;
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  return NextResponse.json(
    {
      user: { id: user.id, email: user.email, createdAt: user.createdAt },
      paidAccess: store.hasPaidAccess(user.id, now),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function GET(request: NextRequest) {
  return handleSession(request, getStore());
}
