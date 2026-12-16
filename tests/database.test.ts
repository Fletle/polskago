import { afterEach, describe, expect, it } from "vitest";
import Database from "better-sqlite3";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PolskaGoStore } from "../src/lib/database";
import type { ReviewState } from "../src/lib/spaced-repetition";

const stores: PolskaGoStore[] = [];
const temporaryDirectories: string[] = [];

function createStore() {
  const store = new PolskaGoStore(":memory:");
  stores.push(store);
  return store;
}

afterEach(() => {
  for (const store of stores.splice(0)) store.close();
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("PolskaGoStore accounts and sessions", () => {
  it("rolls back user creation when the initial session cannot be created", () => {
    const store = createStore();

    expect(() =>
      store.createUserWithSession(
        "atomic@example.com",
        "stored-password-hash",
        "2026-07-18T10:00:00.000Z",
        0,
      ),
    ).toThrow("Invalid session lifetime");
    expect(store.findUserByEmail("atomic@example.com")).toBeNull();
  });

  it("normalizes unique emails and authenticates only unexpired, non-revoked sessions", () => {
    const store = createStore();
    const user = store.createUser("  Alex@Example.COM ", "stored-password-hash");

    expect(user.email).toBe("alex@example.com");
    expect(() =>
      store.createUser("ALEX@example.com", "another-hash"),
    ).toThrow("EMAIL_ALREADY_EXISTS");

    const session = store.createSession(
      user.id,
      "2026-07-18T10:00:00.000Z",
      30,
    );

    expect(session.token).not.toBe(session.tokenHash);
    expect(
      store.getUserBySessionToken(session.token, "2026-07-19T10:00:00.000Z"),
    ).toMatchObject({ id: user.id, email: "alex@example.com" });
    expect(
      store.getUserBySessionToken(session.token, "2026-08-18T10:00:00.000Z"),
    ).toBeNull();

    store.revokeSession(session.token);
    expect(
      store.getUserBySessionToken(session.token, "2026-07-19T10:00:00.000Z"),
    ).toBeNull();
  });
});

describe("PolskaGoStore subscription migrations", () => {
  it("protects a migrated legacy state from delayed historical events", () => {
    const directory = mkdtempSync(join(tmpdir(), "polskago-legacy-"));
    temporaryDirectories.push(directory);
    const databasePath = join(directory, "polskago.db");
    const legacy = new Database(databasePath);
    legacy.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE subscriptions (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        stripe_customer_id TEXT NOT NULL UNIQUE,
        stripe_subscription_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        current_period_end TEXT,
        updated_at TEXT NOT NULL
      );
      INSERT INTO users VALUES (
        'legacy-user', 'legacy@example.com', 'stored-hash', '2026-07-18T10:00:00.000Z'
      );
      INSERT INTO subscriptions VALUES (
        'legacy-user', 'cus_legacy', 'sub_legacy', 'canceled', 'full',
        '2026-08-18T10:00:00.000Z', '2026-07-18T10:00:00.000Z'
      );
    `);
    legacy.close();

    const store = new PolskaGoStore(databasePath);
    stores.push(store);
    store.upsertSubscription({
      userId: "legacy-user",
      stripeCustomerId: "cus_legacy",
      stripeSubscriptionId: "sub_legacy",
      status: "active",
      planId: "full",
      currentPeriodEnd: "2026-08-18T10:00:00.000Z",
      lastEventCreated: 100,
    });

    expect(store.hasPaidAccess("legacy-user", "2026-07-19T10:00:00.000Z")).toBe(false);
  });
});

describe("PolskaGoStore learning progress", () => {
  it("upserts card state and returns only reviews due by the requested time", () => {
    const store = createStore();
    const user = store.createUser("learner@example.com", "stored-hash");
    const dueState: ReviewState = {
      repetitions: 2,
      intervalDays: 3,
      easeFactor: 2.45,
      lapses: 1,
      dueAt: "2026-07-20T10:00:00.000Z",
      lastReviewedAt: "2026-07-17T10:00:00.000Z",
    };

    store.saveProgress(user.id, "history-966", dueState);
    store.saveProgress(user.id, "future-card", {
      ...dueState,
      dueAt: "2026-08-01T10:00:00.000Z",
    });
    store.saveProgress(user.id, "history-966", {
      ...dueState,
      easeFactor: 2.5,
    });

    expect(store.getProgress(user.id, "history-966")).toEqual({
      cardId: "history-966",
      ...dueState,
      easeFactor: 2.5,
    });
    expect(store.listDueProgress(user.id, "2026-07-20T10:00:00.000Z")).toEqual([
      {
        cardId: "history-966",
        ...dueState,
        easeFactor: 2.5,
      },
    ]);
  });
});
