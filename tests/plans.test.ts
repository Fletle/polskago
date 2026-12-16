import { describe, expect, it } from "vitest";
import { getPaidPlan } from "../src/lib/plans";

describe("getPaidPlan", () => {
  it("returns a Stripe-ready PLN subscription plan", () => {
    expect(getPaidPlan("full")).toMatchObject({
      id: "full",
      amount: 3900,
      currency: "pln",
      interval: "month",
    });
  });
});
