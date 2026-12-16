export type LearningPace = "relaxed" | "balanced" | "sprint";

export interface StudyPlanInput {
  examDate: string;
  dailyMinutes: number;
  pace: LearningPace;
  totalUnits: number;
  today?: string;
}

export interface StudyPlan {
  daysLeft: number;
  newUnitsPerDay: number;
  reviewUnitsPerDay: number;
  estimatedMinutes: number;
  overload: boolean;
  recommendedMinutes: number;
}

const DAY_MS = 86_400_000;

function parseDateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) {
    throw new Error("Please provide a valid exam date");
  }
  return date;
}

export function buildStudyPlan(input: StudyPlanInput): StudyPlan {
  const today = parseDateOnly(input.today ?? new Date().toISOString().slice(0, 10));
  const examDate = parseDateOnly(input.examDate);
  const daysLeft = Math.max(1, Math.ceil((examDate.getTime() - today.getTime()) / DAY_MS));
  const paceBuffer = { relaxed: 0.9, balanced: 0.78, sprint: 0.62 }[input.pace];
  const learningDays = Math.max(1, Math.floor(daysLeft * paceBuffer));
  const newUnitsPerDay = Math.max(1, Math.ceil(input.totalUnits / learningDays));
  const reviewUnitsPerDay = Math.max(3, Math.ceil(newUnitsPerDay * 0.65));
  const estimatedMinutes = Math.ceil(newUnitsPerDay * 1.3 + reviewUnitsPerDay * 0.45);

  return {
    daysLeft,
    newUnitsPerDay,
    reviewUnitsPerDay,
    estimatedMinutes,
    overload: estimatedMinutes > input.dailyMinutes,
    recommendedMinutes: Math.max(input.dailyMinutes, estimatedMinutes),
  };
}
