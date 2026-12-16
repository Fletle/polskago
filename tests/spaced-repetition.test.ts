import { describe, expect, it } from "vitest";
import { reviewCard, type ReviewState } from "../src/lib/spaced-repetition";

const learnedCard: ReviewState = {
  repetitions: 4,
  intervalDays: 18,
  easeFactor: 2.5,
  lapses: 1,
  dueAt: "2026-07-18T00:00:00.000Z",
  lastReviewedAt: "2026-06-30T00:00:00.000Z",
};

describe("reviewCard", () => {
  it("resets the learning streak and schedules tomorrow after a forgotten answer", () => {
    const result = reviewCard(learnedCard, "again", "2026-07-18T12:00:00.000Z");

    expect(result.repetitions).toBe(0);
    expect(result.intervalDays).toBe(1);
    expect(result.lapses).toBe(2);
    expect(result.easeFactor).toBe(2.3);
    expect(result.dueAt).toBe("2026-07-19T12:00:00.000Z");
  });

  it("uses one and three day learning steps before multiplying mature intervals", () => {
    const first = reviewCard(
      { ...learnedCard, repetitions: 0, intervalDays: 0, lapses: 0 },
      "good",
      "2026-07-18T12:00:00.000Z",
    );
    const second = reviewCard(first, "good", "2026-07-19T12:00:00.000Z");
    const mature = reviewCard(learnedCard, "good", "2026-07-18T12:00:00.000Z");

    expect(first.intervalDays).toBe(1);
    expect(second.intervalDays).toBe(3);
    expect(mature.intervalDays).toBe(45);
    expect(mature.repetitions).toBe(5);
  });

  it("keeps hard reviews close and gives easy reviews a larger bonus", () => {
    const hard = reviewCard(learnedCard, "hard", "2026-07-18T12:00:00.000Z");
    const easy = reviewCard(learnedCard, "easy", "2026-07-18T12:00:00.000Z");

    expect(hard.intervalDays).toBe(22);
    expect(hard.easeFactor).toBe(2.35);
    expect(easy.intervalDays).toBe(59);
    expect(easy.easeFactor).toBe(2.65);
  });

  it("never mutates the stored state and rejects an invalid review timestamp", () => {
    const original = { ...learnedCard };

    reviewCard(learnedCard, "again", "2026-07-18T12:00:00.000Z");

    expect(learnedCard).toEqual(original);
    expect(() => reviewCard(learnedCard, "good", "not-a-date")).toThrow(
      "valid ISO date",
    );
  });

  it("never lets ease factor fall below the safe floor", () => {
    const difficult = { ...learnedCard, easeFactor: 1.35 };

    const result = reviewCard(difficult, "again", "2026-07-18T12:00:00.000Z");

    expect(result.easeFactor).toBe(1.3);
  });
});
