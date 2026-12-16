// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PaidLearningApp } from "../src/components/paid-learning-app";
import { courseCatalog } from "../src/data/course-catalog";
import { paidLessons } from "../src/data/paid-lessons";

function mockCourse() {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ lessons: paidLessons, catalog: courseCatalog, paidAccess: true }) })
    .mockResolvedValue({ ok: true, status: 200, json: async () => ({ progress: {} }) });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function startFirstLesson() {
  render(<PaidLearningApp />);
  fireEvent.click((await screen.findAllByRole("button", { name: /начать урок/i }))[0]);
}

async function continueAfterCorrect() {
  fireEvent.click(screen.getByRole("button", { name: /дальше/i }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PaidLearningApp", () => {
  it("shows the complete course roadmap while keeping full lessons locked in tester mode", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<PaidLearningApp demoMode />);

    expect(screen.getByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(12);
    expect(screen.getAllByRole("button", { name: /начать урок/i })).toHaveLength(3);
    expect(screen.getAllByText("Полная версия")).toHaveLength(9);
    expect(screen.getByRole("heading", { name: "Польша в НАТО, ЕС и Шенгене" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Люди, которыми Польша известна миру" })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads all available lessons as a clear learning road", async () => {
    const fetchMock = mockCourse();
    render(<PaidLearningApp />);

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.getByText("Твой следующий шаг")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(12);
    expect(screen.getAllByRole("button", { name: /урок/i })).toHaveLength(12);
    expect(screen.getAllByText("6 заданий")).toHaveLength(12);
    expect(screen.getByText("12 уроков")).toBeInTheDocument();
    expect(screen.getByText("0 / 12")).toBeInTheDocument();
    expect(screen.queryByText("Полная версия")).not.toBeInTheDocument();
    expect(screen.queryByText(/подписка активна/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /урок/i })[0]);

    expect(screen.getByText("В каком году Мешко I принял крещение?")).toBeInTheDocument();
    expect(screen.getByText("1 / 6")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/learn", { credentials: "same-origin" });
  });

  it("changes the authenticated learning interface language", async () => {
    mockCourse();
    render(<PaidLearningApp />);

    await screen.findByRole("heading", { name: "Учебная дорожка" });
    const language = screen.getByLabelText("Язык интерфейса");
    expect(language.querySelectorAll("option")).toHaveLength(5);

    fireEvent.change(language, { target: { value: "pl" } });

    expect(screen.getByRole("heading", { name: "Ścieżka nauki" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rozpocznij lekcję 1" })).toBeInTheDocument();
  });

  it("builds the first king's name from a word bank with distractors", async () => {
    mockCourse();
    await startFirstLesson();
    fireEvent.click(screen.getByRole("button", { name: /966$/ }));
    await continueAfterCorrect();

    expect(await screen.findByRole("heading", { name: "Собери полное имя первого короля Польши" })).toBeInTheDocument();
    for (const token of ["Mieszko", "I", "Chrobry"]) {
      fireEvent.click(screen.getByRole("button", { name: token }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Пока неверно");
    expect(screen.queryByText(/Болеслав I Храбрый был коронован/)).not.toBeInTheDocument();

    for (const token of ["Mieszko", "I", "Chrobry"]) {
      fireEvent.click(screen.getByRole("button", { name: `Убрать ${token}` }));
    }
    for (const token of ["Bolesław", "I", "Chrobry"]) {
      fireEvent.click(screen.getByRole("button", { name: token }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    expect(screen.getByText(/Болеслав I Храбрый был коронован/)).toBeInTheDocument();
  });

  it("completes a mixed lesson with choice, word bank, matching, multi-select and ordering", async () => {
    const fetchMock = mockCourse();
    await startFirstLesson();

    fireEvent.click(screen.getByRole("button", { name: /966$/ }));
    await continueAfterCorrect();

    for (const token of ["Bolesław", "I", "Chrobry"]) {
      fireEvent.click(await screen.findByRole("button", { name: token }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    await continueAfterCorrect();

    fireEvent.click(await screen.findByRole("button", { name: "Крещение Польши" }));
    fireEvent.click(screen.getByRole("button", { name: "1410" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Пока неверно");
    expect(screen.queryByRole("button", { name: /дальше/i })).not.toBeInTheDocument();

    for (const [left, right] of [
      ["Крещение Польши", "966"],
      ["Гнезненский съезд", "1000"],
      ["Грюнвальдская битва", "1410"],
    ]) {
      fireEvent.click(await screen.findByRole("button", { name: left }));
      fireEvent.click(screen.getByRole("button", { name: right }));
    }
    await continueAfterCorrect();

    fireEvent.click(await screen.findByRole("button", { name: /Встреча Болеслава Храброго и Оттона III$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Пока неверно");
    fireEvent.click(screen.getByRole("button", { name: /Укрепление самостоятельной церковной организации$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    await continueAfterCorrect();

    for (const token of ["Грюнвальдская битва", "Крещение Польши", "Гнезненский съезд"]) {
      fireEvent.click(await screen.findByRole("button", { name: token }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Пока неверно");
    for (const token of ["Грюнвальдская битва", "Крещение Польши", "Гнезненский съезд"]) {
      fireEvent.click(screen.getByRole("button", { name: `Убрать ${token}` }));
    }
    for (const token of ["Крещение Польши", "Гнезненский съезд", "Грюнвальдская битва"]) {
      fireEvent.click(await screen.findByRole("button", { name: token }));
    }
    fireEvent.click(screen.getByRole("button", { name: "Проверить" }));
    await continueAfterCorrect();

    fireEvent.click(await screen.findByRole("button", { name: /15 июля 1410$/ }));
    fireEvent.click(screen.getByRole("button", { name: /завершить/i }));

    expect(await screen.findByRole("status", { name: /урок завершён/i })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(7);
    const progressBodies = fetchMock.mock.calls.slice(1).map((call) => JSON.parse(call[1]?.body as string));
    expect(progressBodies.map((body) => body.cardId)).toEqual(paidLessons[0].cards.map((card) => card.id));
  });
});
