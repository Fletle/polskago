export type PaidPlanId = "full" | "sprint";

export type PaidPlan = {
  id: PaidPlanId;
  amount: number;
  currency: "pln";
  interval: "month";
  productName: string;
};

const paidPlans: Record<PaidPlanId, PaidPlan> = {
  full: {
    id: "full",
    amount: 3900,
    currency: "pln",
    interval: "month",
    productName: "PolskaGo — pełny kurs",
  },
  sprint: {
    id: "sprint",
    amount: 6900,
    currency: "pln",
    interval: "month",
    productName: "PolskaGo — sprint egzaminacyjny",
  },
};

export function getPaidPlan(id: string): PaidPlan {
  if (id !== "full" && id !== "sprint") {
    throw new Error("Unknown paid plan");
  }

  return paidPlans[id];
}
