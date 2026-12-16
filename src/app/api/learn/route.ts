import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "../../../lib/auth-http";
import { getStore, type PolskaGoStore } from "../../../lib/database";
import { paidLessons } from "../../../data/paid-lessons";
import { courseCatalog } from "../../../data/course-catalog";

export const runtime = "nodejs";

const privateHeaders = { "Cache-Control": "private, no-store" };

export async function handlePaidCourse(
  request: NextRequest,
  store: PolskaGoStore,
  now = new Date().toISOString(),
): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? store.getUserBySessionToken(token, now) : null;
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  const paidAccess = store.hasPaidAccess(user.id, now);
  const trialLessonIds = new Set(courseCatalog.filter((lesson) => lesson.tier === "trial").map((lesson) => lesson.id));
  const lessons = paidAccess ? paidLessons : paidLessons.filter((lesson) => trialLessonIds.has(lesson.id));
  return NextResponse.json(
    { lessons, catalog: courseCatalog, paidAccess },
    { headers: privateHeaders },
  );
}

export async function GET(request: NextRequest) {
  return handlePaidCourse(request, getStore());
}
