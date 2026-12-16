import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { createSessionCredential, hashSessionToken } from "./auth-crypto";
import {
  reviewCard,
  type RecallRating,
  type ReviewState,
} from "./spaced-repetition";

const DAY_MS = 86_400_000;

export class StaleReviewError extends Error {
  constructor() {
    super("STALE_REVIEW");
    this.name = "StaleReviewError";
  }
}

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface CreatedSession {
  token: string;
  tokenHash: string;
  expiresAt: string;
}

export interface StoredProgress extends ReviewState {
  cardId: string;
}

export interface StoredSubscription {
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  status: string;
  planId: string;
  currentPeriodEnd: string | null;
  lastEventCreated: number;
}

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
};

type ProgressRow = {
  card_id: string;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  lapses: number;
  due_at: string;
  last_reviewed_at: string | null;
};

type SubscriptionRow = {
  user_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  status: string;
  plan_id: string;
  current_period_end: string | null;
  last_event_created: number;
};

function mapUser(row: UserRow): StoredUser {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapProgress(row: ProgressRow): StoredProgress {
  return {
    cardId: row.card_id,
    repetitions: row.repetitions,
    intervalDays: row.interval_days,
    easeFactor: row.ease_factor,
    lapses: row.lapses,
    dueAt: row.due_at,
    lastReviewedAt: row.last_reviewed_at,
  };
}

function mapSubscription(row: SubscriptionRow): StoredSubscription {
  return {
    userId: row.user_id,
    stripeCustomerId: row.stripe_customer_id,
    stripeSubscriptionId: row.stripe_subscription_id,
    status: row.status,
    planId: row.plan_id,
    currentPeriodEnd: row.current_period_end,
    lastEventCreated: row.last_event_created,
  };
}

export class PolskaGoStore {
  private readonly database: Database.Database;

  constructor(path: string) {
    if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
    this.database = new Database(path);
    this.database.pragma("foreign_keys = ON");
    if (path !== ":memory:") this.database.pragma("journal_mode = WAL");
    this.migrate();
  }

  private migrate() {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);

      CREATE TABLE IF NOT EXISTS card_progress (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        card_id TEXT NOT NULL,
        repetitions INTEGER NOT NULL,
        interval_days INTEGER NOT NULL,
        ease_factor REAL NOT NULL,
        lapses INTEGER NOT NULL,
        due_at TEXT NOT NULL,
        last_reviewed_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_id, card_id)
      );

      CREATE INDEX IF NOT EXISTS card_progress_due_idx
        ON card_progress(user_id, due_at);

      CREATE TABLE IF NOT EXISTS subscriptions (
        stripe_subscription_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        stripe_customer_id TEXT NOT NULL,
        status TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        current_period_end TEXT,
        last_event_created INTEGER NOT NULL DEFAULT 0,
        last_event_rank INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS stripe_events (
        event_id TEXT PRIMARY KEY,
        event_type TEXT NOT NULL,
        processed_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS auth_rate_limits (
        key_hash TEXT PRIMARY KEY,
        window_started_at INTEGER NOT NULL,
        attempts INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS auth_rate_limits_window_idx
        ON auth_rate_limits(window_started_at, blocked_until);

      CREATE TABLE IF NOT EXISTS checkout_intents (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id TEXT NOT NULL,
        idempotency_key TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, plan_id)
      );
    `);

    let subscriptionColumns = this.database
      .prepare("PRAGMA table_info(subscriptions)")
      .all() as { name: string; pk: number }[];
    if (!subscriptionColumns.some((column) => column.name === "last_event_created")) {
      this.database.exec(
        "ALTER TABLE subscriptions ADD COLUMN last_event_created INTEGER NOT NULL DEFAULT 0",
      );
      subscriptionColumns = this.database
        .prepare("PRAGMA table_info(subscriptions)")
        .all() as { name: string; pk: number }[];
    }
    if (!subscriptionColumns.some((column) => column.name === "last_event_rank")) {
      this.database.exec(
        "ALTER TABLE subscriptions ADD COLUMN last_event_rank INTEGER NOT NULL DEFAULT 0",
      );
      subscriptionColumns = this.database
        .prepare("PRAGMA table_info(subscriptions)")
        .all() as { name: string; pk: number }[];
    }

    this.database.exec(`
      UPDATE subscriptions
      SET last_event_created = CAST(strftime('%s', 'now') AS INTEGER)
      WHERE last_event_created = 0;
      UPDATE subscriptions
      SET last_event_rank = CASE
        WHEN status IN ('active', 'trialing') THEN 1 ELSE 2
      END
      WHERE last_event_rank = 0;
    `);

    if (subscriptionColumns.some((column) => column.name === "user_id" && column.pk === 1)) {
      this.database.transaction(() => {
        this.database.exec(`
          ALTER TABLE subscriptions RENAME TO subscriptions_legacy;
          CREATE TABLE subscriptions (
            stripe_subscription_id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            stripe_customer_id TEXT NOT NULL,
            status TEXT NOT NULL,
            plan_id TEXT NOT NULL,
            current_period_end TEXT,
            last_event_created INTEGER NOT NULL DEFAULT 0,
            last_event_rank INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
          );
          INSERT INTO subscriptions (
            stripe_subscription_id, user_id, stripe_customer_id, status,
            plan_id, current_period_end, last_event_created, last_event_rank, updated_at
          )
          SELECT stripe_subscription_id, user_id, stripe_customer_id, status,
                 plan_id, current_period_end, last_event_created, last_event_rank, updated_at
          FROM subscriptions_legacy;
          DROP TABLE subscriptions_legacy;
        `);
      })();
    }

    this.database.exec(
      "CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id)",
    );
  }

  createUser(email: string, passwordHash: string, now = new Date().toISOString()): StoredUser {
    const user: StoredUser = {
      id: randomUUID(),
      email: normalizeEmail(email),
      passwordHash,
      createdAt: now,
    };

    try {
      this.database
        .prepare(
          `INSERT INTO users (id, email, password_hash, created_at)
           VALUES (?, ?, ?, ?)`,
        )
        .run(user.id, user.email, user.passwordHash, user.createdAt);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        String(error.code).startsWith("SQLITE_CONSTRAINT")
      ) {
        throw new Error("EMAIL_ALREADY_EXISTS");
      }
      throw error;
    }

    return user;
  }

  createUserWithSession(
    email: string,
    passwordHash: string,
    now: string,
    ttlDays: number,
  ): { user: StoredUser; session: CreatedSession } {
    const transaction = this.database.transaction(() => {
      const user = this.createUser(email, passwordHash, now);
      const session = this.createSession(user.id, now, ttlDays);
      return { user, session };
    });

    return transaction();
  }

  findUserByEmail(email: string): StoredUser | null {
    const row = this.database
      .prepare(
        `SELECT id, email, password_hash, created_at
         FROM users WHERE email = ?`,
      )
      .get(normalizeEmail(email)) as UserRow | undefined;

    return row ? mapUser(row) : null;
  }

  createSession(userId: string, now: string, ttlDays: number): CreatedSession {
    const createdAt = new Date(now);
    if (Number.isNaN(createdAt.getTime()) || ttlDays <= 0) {
      throw new Error("Invalid session lifetime");
    }

    const { token, tokenHash } = createSessionCredential();
    const expiresAt = new Date(createdAt.getTime() + ttlDays * DAY_MS).toISOString();

    this.database
      .prepare(
        `INSERT INTO sessions (token_hash, user_id, expires_at, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(tokenHash, userId, expiresAt, createdAt.toISOString());

    return { token, tokenHash, expiresAt };
  }

  getUserBySessionToken(token: string, now = new Date().toISOString()): StoredUser | null {
    const row = this.database
      .prepare(
        `SELECT u.id, u.email, u.password_hash, u.created_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?`,
      )
      .get(hashSessionToken(token), now) as UserRow | undefined;

    return row ? mapUser(row) : null;
  }

  revokeSession(token: string): void {
    this.database
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .run(hashSessionToken(token));
  }

  saveProgress(userId: string, cardId: string, state: ReviewState): void {
    if (!cardId.trim()) throw new Error("Card id is required");

    this.database
      .prepare(
        `INSERT INTO card_progress (
           user_id, card_id, repetitions, interval_days, ease_factor,
           lapses, due_at, last_reviewed_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, card_id) DO UPDATE SET
           repetitions = excluded.repetitions,
           interval_days = excluded.interval_days,
           ease_factor = excluded.ease_factor,
           lapses = excluded.lapses,
           due_at = excluded.due_at,
           last_reviewed_at = excluded.last_reviewed_at,
           updated_at = excluded.updated_at`,
      )
      .run(
        userId,
        cardId,
        state.repetitions,
        state.intervalDays,
        state.easeFactor,
        state.lapses,
        state.dueAt,
        state.lastReviewedAt,
        new Date().toISOString(),
      );
  }

  getProgress(userId: string, cardId: string): StoredProgress | null {
    const row = this.database
      .prepare(
        `SELECT card_id, repetitions, interval_days, ease_factor, lapses,
                due_at, last_reviewed_at
         FROM card_progress WHERE user_id = ? AND card_id = ?`,
      )
      .get(userId, cardId) as ProgressRow | undefined;

    return row ? mapProgress(row) : null;
  }

  listDueProgress(userId: string, dueBy: string): StoredProgress[] {
    const rows = this.database
      .prepare(
        `SELECT card_id, repetitions, interval_days, ease_factor, lapses,
                due_at, last_reviewed_at
         FROM card_progress
         WHERE user_id = ? AND due_at <= ?
         ORDER BY due_at ASC, lapses DESC`,
      )
      .all(userId, dueBy) as ProgressRow[];

    return rows.map(mapProgress);
  }

  reviewProgress(
    userId: string,
    cardId: string,
    rating: RecallRating,
    reviewedAt: string,
  ): StoredProgress {
    const transaction = this.database.transaction(() => {
      const current: ReviewState = this.getProgress(userId, cardId) ?? {
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        lapses: 0,
        dueAt: reviewedAt,
        lastReviewedAt: null,
      };
      if (
        current.lastReviewedAt &&
        Date.parse(reviewedAt) <= Date.parse(current.lastReviewedAt)
      ) {
        throw new StaleReviewError();
      }
      const next = reviewCard(current, rating, reviewedAt);
      this.saveProgress(userId, cardId, next);
      return { cardId, ...next };
    });

    return transaction();
  }

  processStripeEventOnce(
    eventId: string,
    eventType: string,
    apply: () => void,
  ): boolean {
    const transaction = this.database.transaction(() => {
      const inserted = this.database
        .prepare(
          `INSERT OR IGNORE INTO stripe_events (event_id, event_type, processed_at)
           VALUES (?, ?, ?)`,
        )
        .run(eventId, eventType, new Date().toISOString());

      if (inserted.changes === 0) return false;
      apply();
      return true;
    });

    return transaction();
  }

  upsertSubscription(subscription: StoredSubscription): void {
    const eventRank = ["active", "trialing"].includes(subscription.status) ? 1 : 2;
    this.database
      .prepare(
        `INSERT INTO subscriptions (
           user_id, stripe_customer_id, stripe_subscription_id, status,
           plan_id, current_period_end, last_event_created, last_event_rank, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(stripe_subscription_id) DO UPDATE SET
           user_id = excluded.user_id,
           stripe_customer_id = excluded.stripe_customer_id,
           status = excluded.status,
           plan_id = excluded.plan_id,
           current_period_end = excluded.current_period_end,
           last_event_created = excluded.last_event_created,
           last_event_rank = excluded.last_event_rank,
           updated_at = excluded.updated_at
         WHERE excluded.last_event_created > subscriptions.last_event_created
            OR (
              excluded.last_event_created = subscriptions.last_event_created
              AND excluded.last_event_rank > subscriptions.last_event_rank
            )`,
      )
      .run(
        subscription.userId,
        subscription.stripeCustomerId,
        subscription.stripeSubscriptionId,
        subscription.status,
        subscription.planId,
        subscription.currentPeriodEnd,
        subscription.lastEventCreated,
        eventRank,
        new Date().toISOString(),
      );
  }

  findSubscriptionByStripeId(stripeSubscriptionId: string): StoredSubscription | null {
    const row = this.database
      .prepare(
        `SELECT user_id, stripe_customer_id, stripe_subscription_id, status,
                plan_id, current_period_end, last_event_created
         FROM subscriptions WHERE stripe_subscription_id = ?`,
      )
      .get(stripeSubscriptionId) as SubscriptionRow | undefined;

    return row ? mapSubscription(row) : null;
  }

  hasPaidAccess(userId: string, now = new Date().toISOString()): boolean {
    const row = this.database
      .prepare(
        `SELECT 1 AS allowed FROM subscriptions
         WHERE user_id = ?
           AND status IN ('active', 'trialing')
           AND current_period_end > ?
         LIMIT 1`,
      )
      .get(userId, now) as { allowed: number } | undefined;

    return Boolean(row?.allowed);
  }

  getOrCreateCheckoutIdempotencyKey(
    userId: string,
    planId: string,
    now: string,
    ttlMs = DAY_MS,
  ): string {
    const nowMs = Date.parse(now);
    if (!Number.isFinite(nowMs) || ttlMs <= 0) {
      throw new Error("Invalid checkout intent lifetime");
    }

    const transaction = this.database.transaction(() => {
      const existing = this.database
        .prepare(
          `SELECT idempotency_key, expires_at FROM checkout_intents
           WHERE user_id = ? AND plan_id = ?`,
        )
        .get(userId, planId) as
        | { idempotency_key: string; expires_at: string }
        | undefined;
      if (existing && existing.expires_at > now) return existing.idempotency_key;

      const idempotencyKey = `polskago_${randomUUID().replaceAll("-", "")}${randomUUID().replaceAll("-", "")}`;
      const expiresAt = new Date(nowMs + ttlMs).toISOString();
      this.database
        .prepare(
          `INSERT INTO checkout_intents (
             user_id, plan_id, idempotency_key, expires_at, created_at
           ) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(user_id, plan_id) DO UPDATE SET
             idempotency_key = excluded.idempotency_key,
             expires_at = excluded.expires_at,
             created_at = excluded.created_at`,
        )
        .run(userId, planId, idempotencyKey, expiresAt, now);
      return idempotencyKey;
    });

    return transaction();
  }

  consumeAuthAttempt(
    keyHash: string,
    now: string,
    maxAttempts = 5,
    windowMs = 15 * 60 * 1000,
    blockMs = 15 * 60 * 1000,
  ): { allowed: boolean; retryAfterSeconds: number } {
    const nowMs = Date.parse(now);
    if (!Number.isFinite(nowMs)) throw new Error("Invalid throttle timestamp");

    const transaction = this.database.transaction(() => {
      this.database
        .prepare(
          `DELETE FROM auth_rate_limits
           WHERE window_started_at <= ? AND blocked_until <= ?`,
        )
        .run(nowMs - windowMs, nowMs);

      const row = this.database
        .prepare(
          `SELECT window_started_at, attempts, blocked_until
           FROM auth_rate_limits WHERE key_hash = ?`,
        )
        .get(keyHash) as
        | { window_started_at: number; attempts: number; blocked_until: number }
        | undefined;

      if (row && row.blocked_until > nowMs) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((row.blocked_until - nowMs) / 1000),
        };
      }

      if (!row || nowMs - row.window_started_at >= windowMs) {
        this.database
          .prepare(
            `INSERT INTO auth_rate_limits (
               key_hash, window_started_at, attempts, blocked_until
             ) VALUES (?, ?, 1, 0)
             ON CONFLICT(key_hash) DO UPDATE SET
               window_started_at = excluded.window_started_at,
               attempts = 1,
               blocked_until = 0`,
          )
          .run(keyHash, nowMs);
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (row.attempts >= maxAttempts) {
        const blockedUntil = nowMs + blockMs;
        this.database
          .prepare(
            `UPDATE auth_rate_limits
             SET attempts = attempts + 1, blocked_until = ?
             WHERE key_hash = ?`,
          )
          .run(blockedUntil, keyHash);
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(blockMs / 1000),
        };
      }

      this.database
        .prepare(
          `UPDATE auth_rate_limits SET attempts = attempts + 1
           WHERE key_hash = ?`,
        )
        .run(keyHash);
      return { allowed: true, retryAfterSeconds: 0 };
    });

    return transaction();
  }

  clearAuthThrottle(keyHash: string): void {
    this.database
      .prepare("DELETE FROM auth_rate_limits WHERE key_hash = ?")
      .run(keyHash);
  }

  close(): void {
    this.database.close();
  }
}

let singleton: PolskaGoStore | undefined;

export function getStore(): PolskaGoStore {
  if (!singleton) {
    const path = process.env.POLSKAGO_DATABASE_PATH ?? join(process.cwd(), ".data", "polskago.db");
    singleton = new PolskaGoStore(path);
  }
  return singleton;
}
