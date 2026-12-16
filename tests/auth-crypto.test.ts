import { describe, expect, it } from "vitest";
import {
  createSessionCredential,
  hashPassword,
  verifyPassword,
} from "../src/lib/auth-crypto";

describe("password security", () => {
  it("stores salted scrypt hashes and verifies without retaining plaintext", async () => {
    const first = await hashPassword("correct horse battery staple");
    const second = await hashPassword("correct horse battery staple");

    expect(first).toMatch(/^scrypt\$/);
    expect(second).not.toBe(first);
    await expect(verifyPassword("correct horse battery staple", first)).resolves.toBe(true);
    await expect(verifyPassword("wrong password", first)).resolves.toBe(false);
    expect(first).not.toContain("correct horse");
  });

  it("rejects passwords that are too short", async () => {
    await expect(hashPassword("short")).rejects.toThrow("at least 10");
  });
});

describe("session credentials", () => {
  it("returns a random browser token and a separate one-way storage hash", () => {
    const first = createSessionCredential();
    const second = createSessionCredential();

    expect(first.token.length).toBeGreaterThanOrEqual(40);
    expect(first.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(first.tokenHash).not.toBe(first.token);
    expect(second.token).not.toBe(first.token);
  });
});
