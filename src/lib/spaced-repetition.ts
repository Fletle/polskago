export type RecallRating = "again" | "hard" | "good" | "easy";

export interface ReviewState {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  lapses: number;
  dueAt: string;
  lastReviewedAt: string | null;
}

const DAY_MS = 86_400_000;

function addDays(isoDate: string, days: number): string {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) {
    throw new Error("reviewedAt must be a valid ISO date");
  }

  return new Date(timestamp + days * DAY_MS).toISOString();
}

export function reviewCard(
  state: ReviewState,
  rating: RecallRating,
  reviewedAt: string,
): ReviewState {
  // Validate before branching so every rating rejects corrupt timestamps equally.
  addDays(reviewedAt, 0);

  let repetitions = state.repetitions + 1;
  let intervalDays: number;
  let easeFactor = state.easeFactor;
  let lapses = state.lapses;

  switch (rating) {
    case "again":
      repetitions = 0;
      intervalDays = 1;
      easeFactor = Math.max(1.3, state.easeFactor - 0.2);
      lapses += 1;
      break;
    case "hard":
      intervalDays = Math.max(1, Math.round(Math.max(1, state.intervalDays) * 1.2));
      easeFactor = Math.max(1.3, state.easeFactor - 0.15);
      break;
    case "good":
      intervalDays =
        state.repetitions === 0
          ? 1
          : state.repetitions === 1
            ? 3
            : Math.max(1, Math.round(state.intervalDays * state.easeFactor));
      break;
    case "easy":
      intervalDays =
        state.repetitions === 0
          ? 4
          : Math.max(
              1,
              Math.round(Math.max(1, state.intervalDays) * state.easeFactor * 1.3),
            );
      easeFactor = state.easeFactor + 0.15;
      break;
  }

  return {
    repetitions,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    lapses,
    dueAt: addDays(reviewedAt, intervalDays),
    lastReviewedAt: reviewedAt,
  };
}
