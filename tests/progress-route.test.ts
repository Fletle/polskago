import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { PolskaGoStore } from "../src/lib/database";
import { handleProgressGet, handleProgressPost } from "../src/app/api/progress/route";

const stores: PolskaGoStore[] = [];
function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});

function request(
  method: "GET" | "POST",
  token?: string,
  body?: unknown,
  query = "",
) {
  return new NextRequest(`http://localhost:3000/api/progress${query}`, {
    method,
    headers: {
      ...(token ? { cookie: `polskago_session=${token}` } : {}),
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("progress route", () => {
  it("rejects unauthenticated reads and writes", async () => {
    const store = createStore();

    expect((await handleProgressGet(request("GET"), store)).status).toBe(401);
    expect(
      (
        await handleProgressPost(
          request("POST", undefined, {
            cardId: "history-966",
            rating: "good",
            reviewedAt: "2026-07-18T10:00:00.000Z",
          }),
          store,
        )
      ).status,
    ).toBe(401);
  });

  it("schedules and persists a review for the authenticated user", async () => {
    const store = createStore();
    const user = store.createUser("student@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T09:00:00.000Z", 30);

    const response = await handleProgressPost(
      request("POST", session.token, {
        cardId: "history-966",
        rating: "good",
        reviewedAt: "2026-07-18T10:00:00.000Z",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      progress: expect.objectContaining({
        cardId: "history-966",
        repetitions: 1,
        intervalDays: 1,
        dueAt: "2026-07-19T10:00:00.000Z",
      }),
    });

    const due = await handleProgressGet(
      request("GET", session.token, undefined, "?dueBy=2026-07-19T08:00:00-02:00"),
      store,
      "2026-07-18T10:00:00.000Z",
    );
    await expect(due.json()).resolves.toEqual({
      progress: [expect.objectContaining({ cardId: "history-966" })],
    });
  });

  it("rejects a stale review that would move card state backward", async () => {
    const store = createStore();
    const user = store.createUser("stale@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T08:00:00.000Z", 30);

    await handleProgressPost(
      request("POST", session.token, {
        cardId: "history-966",
        rating: "good",
        reviewedAt: "2026-07-18T10:00:00.000Z",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );
    const stale = await handleProgressPost(
      request("POST", session.token, {
        cardId: "history-966",
        rating: "again",
        reviewedAt: "2026-07-18T09:00:00.000Z",
      }),
      store,
      "2026-07-18T11:00:00.000Z",
    );

    expect(stale.status).toBe(409);
    await expect(stale.json()).resolves.toEqual({ error: "STALE_REVIEW" });
  });

  it("reports SQLite contention as retryable server load", async () => {
    const store = createStore();
    const user = store.createUser("busy@example.com", "stored-hash");
    const session = store.createSession(user.id, "2026-07-18T08:00:00.000Z", 30);
    store.reviewProgress = () => {
      throw Object.assign(new Error("database is busy"), { code: "SQLITE_BUSY" });
    };

    const response = await handleProgressPost(
      request("POST", session.token, {
        cardId: "history-966",
        rating: "good",
        reviewedAt: "2026-07-18T10:00:00.000Z",
      }),
      store,
      "2026-07-18T10:00:00.000Z",
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "RETRY_LATER" });
  });
});
