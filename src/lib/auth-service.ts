import { z } from "zod";
import { hashPassword, verifyPassword } from "./auth-crypto";
import type { CreatedSession, PolskaGoStore, StoredUser } from "./database";

const SESSION_TTL_DAYS = 30;
const DUMMY_PASSWORD_HASH = [
  "scrypt",
  "16384",
  "8",
  "1",
  Buffer.alloc(16).toString("base64url"),
  Buffer.alloc(64).toString("base64url"),
].join("$");

const registerSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export class AuthError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
  ) {
    super(code);
    this.name = "AuthError";
  }
}

export interface PublicUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthResult {
  user: PublicUser;
  session: CreatedSession;
}

function publicUser(user: StoredUser): PublicUser {
  return { id: user.id, email: user.email, createdAt: user.createdAt };
}

function parseCredentials(
  schema: typeof registerSchema | typeof loginSchema,
  input: unknown,
): { email: string; password: string } {
  const result = schema.safeParse(input);
  if (!result.success) throw new AuthError("INVALID_INPUT", 400);
  return result.data;
}

export async function registerAccount(
  store: PolskaGoStore,
  input: unknown,
  now = new Date().toISOString(),
): Promise<AuthResult> {
  const credentials = parseCredentials(registerSchema, input);
  const passwordHash = await hashPassword(credentials.password);

  let account: { user: StoredUser; session: CreatedSession };
  try {
    account = store.createUserWithSession(
      credentials.email,
      passwordHash,
      now,
      SESSION_TTL_DAYS,
    );
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      throw new AuthError("EMAIL_ALREADY_EXISTS", 409);
    }
    throw error;
  }

  return {
    user: publicUser(account.user),
    session: account.session,
  };
}

export async function authenticateAccount(
  store: PolskaGoStore,
  input: unknown,
  now = new Date().toISOString(),
): Promise<AuthResult> {
  const credentials = parseCredentials(loginSchema, input);
  const user = store.findUserByEmail(credentials.email);
  const passwordMatches = await verifyPassword(
    credentials.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordMatches) {
    throw new AuthError("INVALID_CREDENTIALS", 401);
  }

  return {
    user: publicUser(user),
    session: store.createSession(user.id, now, SESSION_TTL_DAYS),
  };
}
