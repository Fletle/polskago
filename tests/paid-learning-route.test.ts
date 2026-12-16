import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { handlePaidCourse } from "../src/app/api/learn/route";
import { PolskaGoStore } from "../src/lib/database";

const stores: PolskaGoStore[] = [];
function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});

describe("learning course route", () => {
  it("returns the trial lessons and complete roadmap without leaking full cards to a free learner", async () => {
    const store = createStore();
    const user = store.createUser("free@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-20T10:00:00.000Z", 30);

    const response = await handlePaidCourse(
      new NextRequest("http://localhost:3000/api/learn", {
        headers: { cookie: `polskago_session=${session.token}` },
      }),
      store,
      "2026-07-21T10:00:00.000Z",
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.lessons).toHaveLength(3);
    expect(body.lessons.flatMap((lesson: { cards: unknown[] }) => lesson.cards)).toHaveLength(18);
    expect(body.catalog).toHaveLength(12);
    expect(body.catalog.filter((lesson: { tier: string }) => lesson.tier === "full")).toHaveLength(9);
    expect(body.lessons.map((lesson: { id: string }) => lesson.id)).toEqual([
      "history-foundations",
      "commonwealth-and-independence",
      "polish-traditions",
    ]);
    expect(body.paidAccess).toBe(false);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("returns source-backed MVP lessons to a learner with active paid access", async () => {
    const store = createStore();
    const user = store.createUser("paid@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-20T10:00:00.000Z", 30);
    store.upsertSubscription({
      userId: user.id,
      stripeCustomerId: "cus_paid",
      stripeSubscriptionId: "sub_paid",
      status: "active",
      planId: "full",
      currentPeriodEnd: "2026-08-21T10:00:00.000Z",
      lastEventCreated: 1_753_000_000,
    });

    const response = await handlePaidCourse(
      new NextRequest("http://localhost:3000/api/learn", {
        headers: { cookie: `polskago_session=${session.token}` },
      }),
      store,
      "2026-07-21T10:00:00.000Z",
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.catalog).toHaveLength(12);
    expect(body.paidAccess).toBe(true);
    expect(body.lessons).toHaveLength(12);
    expect(body.lessons.flatMap((lesson: { cards: unknown[] }) => lesson.cards)).toHaveLength(72);
    expect(body.lessons.slice(3).map((lesson: { id: string }) => lesson.id)).toEqual([
      "jagiellonian-golden-age",
      "wars-and-commonwealth-crisis",
      "partitions-and-uprisings",
      "independence-and-second-republic",
      "second-world-war",
      "prl-and-solidarity",
      "modern-poland-europe",
      "polish-calendar",
      "notable-polish-people",
    ]);
    expect(body.catalog.filter((lesson: { status: string }) => lesson.status === "available")).toHaveLength(12);
    expect(new Set(body.lessons.flatMap((lesson: { cards: Array<{ kind: string }> }) => lesson.cards.map((card) => card.kind)))).toEqual(
      new Set(["choice", "input", "multi-select", "match", "order"]),
    );
    expect(body.lessons[0]).toMatchObject({
      id: "history-foundations",
      status: "verified",
      source: expect.arrayContaining([expect.stringContaining("daty kartki.md")]),
    });
    expect(body.lessons.every((lesson: { cards: unknown[] }) => lesson.cards.length >= 3)).toBe(true);
  });
});
