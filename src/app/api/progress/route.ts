import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME } from "../../../lib/auth-http";
import {
  getStore,
  StaleReviewError,
  type PolskaGoStore,
} from "../../../lib/database";

export const runtime = "nodejs";

const reviewSchema = z.object({
  cardId: z.string().trim().min(1).max(120),
  rating: z.enum(["again", "hard", "good", "easy"]),
  reviewedAt: z.string().datetime({ offset: true }),
});

function currentUser(request: NextRequest, store: PolskaGoStore, now: string) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return token ? store.getUserBySessionToken(token, now) : null;
}

export async function handleProgressGet(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  const user = currentUser(request, store, now);
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const dueBy = new URL(request.url).searchParams.get("dueBy") ?? now;
  const dueByTimestamp = Date.parse(dueBy);
  if (Number.isNaN(dueByTimestamp)) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }
  const normalizedDueBy = new Date(dueByTimestamp).toISOString();

  return NextResponse.json(
    { progress: store.listDueProgress(user.id, normalizedDueBy) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function handleProgressPost(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  const user = currentUser(request, store, now);
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  try {
    const parsed = reviewSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }

    const maxClockSkewMs = 5 * 60 * 1000;
    if (Date.parse(parsed.data.reviewedAt) > Date.parse(now) + maxClockSkewMs) {
      return NextResponse.json({ error: "INVALID_REVIEW_TIME" }, { status: 400 });
    }

    const progress = store.reviewProgress(
      user.id,
      parsed.data.cardId,
      parsed.data.rating,
      parsed.data.reviewedAt,
    );
    return NextResponse.json(
      { progress },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
    }
    if (error instanceof StaleReviewError) {
      return NextResponse.json({ error: "STALE_REVIEW" }, { status: 409 });
    }
    if (
      error instanceof Error &&
      "code" in error &&
      String(error.code).startsWith("SQLITE_BUSY")
    ) {
      return NextResponse.json(
        { error: "RETRY_LATER" },
        { status: 503, headers: { "Retry-After": "1" } },
      );
    }
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleProgressGet(request, getStore());
}

export async function POST(request: NextRequest) {
  return handleProgressPost(request, getStore());
}
