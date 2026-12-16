import { describe, expect, it } from "vitest";
import { buildStudyPlan } from "../src/lib/study-plan";

describe("buildStudyPlan", () => {
  it("increases the daily learning load when the exam is closer", () => {
    const farExam = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-08-30",
      dailyMinutes: 25,
      pace: "balanced",
      totalUnits: 180,
    });
    const closeExam = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-07-11",
      dailyMinutes: 25,
      pace: "balanced",
      totalUnits: 180,
    });

    expect(closeExam.newUnitsPerDay).toBeGreaterThan(farExam.newUnitsPerDay);
  });

  it("lets sprint mode finish the material earlier than relaxed mode", () => {
    const relaxed = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-08-01",
      dailyMinutes: 25,
      pace: "relaxed",
      totalUnits: 180,
    });
    const sprint = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-08-01",
      dailyMinutes: 25,
      pace: "sprint",
      totalUnits: 180,
    });

    expect(sprint.newUnitsPerDay).toBeGreaterThan(relaxed.newUnitsPerDay);
  });

  it("flags an unrealistic deadline and recommends enough study time", () => {
    const plan = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-07-03",
      dailyMinutes: 10,
      pace: "balanced",
      totalUnits: 180,
    });

    expect(plan.overload).toBe(true);
    expect(plan.recommendedMinutes).toBeGreaterThan(10);
  });

  it("clamps a past exam date to one urgent study day", () => {
    const plan = buildStudyPlan({
      today: "2026-07-10",
      examDate: "2026-07-01",
      dailyMinutes: 30,
      pace: "balanced",
      totalUnits: 180,
    });

    expect(plan.daysLeft).toBe(1);
  });

  it("includes spaced-review work in the daily session estimate", () => {
    const plan = buildStudyPlan({
      today: "2026-07-01",
      examDate: "2026-08-01",
      dailyMinutes: 30,
      pace: "balanced",
      totalUnits: 180,
    });

    expect(plan.reviewUnitsPerDay).toBeGreaterThan(0);
    expect(plan.estimatedMinutes).toBeGreaterThan(plan.newUnitsPerDay);
  });

  it("rejects an invalid exam date instead of returning a broken plan", () => {
    expect(() =>
      buildStudyPlan({
        today: "2026-07-01",
        examDate: "",
        dailyMinutes: 30,
        pace: "balanced",
        totalUnits: 180,
      }),
    ).toThrow("valid exam date");
  });
});
