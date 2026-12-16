import type { Metadata } from "next";
import { PaidLearningApp } from "../../components/paid-learning-app";

export const metadata: Metadata = {
  title: "Курс — PolskaGo",
  description: "Уроки польской истории и культуры для подписчиков PolskaGo.",
};

export default function LearnPage() {
  return <PaidLearningApp />;
}
