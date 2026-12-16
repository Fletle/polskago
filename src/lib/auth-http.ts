import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import type { CreatedSession } from "./database";

export const SESSION_COOKIE_NAME = "polskago_session";

export function authThrottleKey(
  request: NextRequest,
  scope: "login" | "register",
  email = "",
): string {
  const directAddress = (request as NextRequest & { ip?: string }).ip?.trim();
  const trustForwardedHeaders =
    process.env.NODE_ENV !== "production" || process.env.TRUSTED_PROXY === "1";
  const forwardedFor = trustForwardedHeaders
    ? request.headers.get("x-forwarded-for")
    : null;
  const clientAddress =
    directAddress ||
    forwardedFor?.split(",")[0]?.trim() ||
    (trustForwardedHeaders ? request.headers.get("x-real-ip")?.trim() : null) ||
    "unknown";
  return createHash("sha256")
    .update(`${scope}:${clientAddress}:${email.trim().toLowerCase().slice(0, 254)}`)
    .digest("hex");
}

export function attachSessionCookie(
  response: NextResponse,
  session: CreatedSession,
): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: session.token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
    priority: "high",
  });
  return response;
}
