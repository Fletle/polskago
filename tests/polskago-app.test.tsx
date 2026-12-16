// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PolskaGoApp } from "../src/components/polskago-app";
import { courseCatalog } from "../src/data/course-catalog";
import { paidLessons } from "../src/data/paid-lessons";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PolskaGoApp", () => {
  it("switches the interface between the supported languages", () => {
    render(<PolskaGoApp />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /сдай собеседование на карту поляка/i,
      }),
    ).toBeInTheDocument();

    const language = screen.getByLabelText("Язык интерфейса");
    expect(language.querySelectorAll("option")).toHaveLength(5);

    fireEvent.change(language, { target: { value: "uk" } });

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /склади співбесіду на карту поляка/i,
      }),
    ).toBeInTheDocument();
  });

  it("restores an authenticated account directly into the learning experience", async () => {
    const fetchMock = vi.fn(async (url: string) => url === "/api/auth/session"
      ? {
          ok: true,
          json: async () => ({
            user: { id: "user-1", email: "learner@example.com", createdAt: "2026-07-18" },
            paidAccess: false,
          }),
        }
      : { ok: true, status: 200, json: async () => ({ lessons: paidLessons }) });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /сдай собеседование/i })).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/session", { credentials: "same-origin" });
  });

  it("signs in through the account dialog and opens the learning experience", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: { email: "member@example.com" } }),
      })
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({ lessons: paidLessons }) });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "member@example.com" } });
    fireEvent.change(screen.getByLabelText("Пароль"), { target: { value: "very secure password" } });
    fireEvent.click(screen.getByRole("button", { name: "Войти в аккаунт" }));

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        body: JSON.stringify({ email: "member@example.com", password: "very secure password" }),
      }),
    );
  });

  it("creates an account and replaces marketing with the learning experience", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: { email: "new@example.com" } }),
      })
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({ lessons: paidLessons }) });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));
    fireEvent.click(screen.getByRole("button", { name: "Создать аккаунт" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "new@example.com" } });
    fireEvent.change(screen.getByLabelText("Пароль"), { target: { value: "very secure password" } });
    fireEvent.click(screen.getByRole("button", { name: "Зарегистрироваться" }));

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByText(/ранний доступ/i)).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/register",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "new@example.com", password: "very secure password" }),
      }),
    );
  });

  it("keeps the selected language when registration opens the learning experience", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ user: { email: "polish@example.com" } }) })
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({ lessons: paidLessons }) });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    fireEvent.change(screen.getByLabelText("Язык интерфейса"), { target: { value: "pl" } });
    fireEvent.click(screen.getByRole("button", { name: "Zaloguj się" }));
    fireEvent.click(screen.getByRole("button", { name: "Utwórz konto" }));
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "polish@example.com" } });
    fireEvent.change(screen.getByLabelText("Hasło"), { target: { value: "very secure password" } });
    fireEvent.click(screen.getByRole("button", { name: "Zarejestruj się" }));

    expect(await screen.findByRole("heading", { name: "Ścieżka nauki" })).toBeInTheDocument();
    expect(screen.getByLabelText("Język interfejsu")).toHaveValue("pl");
  });

  it("shows the real registration throttle error instead of blaming the email", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: async () => ({ error: "TOO_MANY_ATTEMPTS" }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));
    fireEvent.click(screen.getByRole("button", { name: "Создать аккаунт" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "new@example.com" } });
    const passwordInput = screen.getByLabelText("Пароль");
    expect(passwordInput).toHaveAttribute("minlength", "10");
    fireEvent.change(passwordInput, { target: { value: "very secure password" } });
    fireEvent.click(screen.getByRole("button", { name: "Зарегистрироваться" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Слишком много попыток. Попробуй снова через 15 минут.",
    );
    expect(screen.queryByText(/попробуй другой email/i)).not.toBeInTheDocument();
  });

  it("shows the learner identity and logs out from the learning header", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          user: { id: "user-paid", email: "paid@example.com", createdAt: "2026-07-18" },
          paidAccess: true,
        }),
      })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ lessons: paidLessons }) })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    expect(await screen.findByText("paid@example.com")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Выйти" }));

    expect(await screen.findByRole("button", { name: "Войти" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  });

  it("shows all three lessons immediately after session restore", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          user: { id: "user-due", email: "due@example.com", createdAt: "2026-07-18" },
          paidAccess: false,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          lessons: paidLessons.filter((lesson) => courseCatalog.find((entry) => entry.id === lesson.id)?.tier === "trial"),
          catalog: courseCatalog,
          paidAccess: false,
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    expect(await screen.findByText("due@example.com")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /начать урок/i })).toHaveLength(3);
  });

  it("offers a playable trial lesson with immediate answer feedback", () => {
    render(<PolskaGoApp />);

    fireEvent.click(screen.getByRole("button", { name: /открыть пробный урок/i }));

    expect(screen.getByText(/в каком году мешко i принял крещение/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "966" }));

    expect(screen.getByText(/верно/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /дальше/i })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: /дальше/i }));
    expect(screen.getByText(/когда была принята конституция 3 мая/i)).toBeInTheDocument();
  });

  it("opens the question roadmap directly from the primary free CTA", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);
    fireEvent.click(screen.getByRole("button", { name: "Попробовать бесплатно" }));

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("guides a new visitor from the free trial into tester access without testimonials", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);

    expect(screen.getByText(/3 урока · без регистрации · данные не сохраняются/i)).toBeInTheDocument();
    expect(screen.getByText("В каком году произошло Крещение Польши?")).toBeInTheDocument();
    expect(screen.queryByText(/почему 966 год/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/отзыв/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /открыть пробный урок/i }));
    for (const answer of ["966", "1791", "Сено", "2004"]) {
      fireEvent.click(screen.getByRole("button", { name: answer }));
      fireEvent.click(screen.getByRole("button", { name: /дальше|завершить урок/i }));
    }

    fireEvent.click(screen.getByRole("button", { name: /войти как тестировщик/i }));
    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Создать аккаунт" })).not.toBeInTheDocument();
  });

  it("lets first testers enter the beta after the trial without submitting or saving personal data", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({ lessons: paidLessons }) });
    const storage = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
      key: vi.fn(),
      length: 0,
    } satisfies Storage;
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("localStorage", storage);

    render(<PolskaGoApp />);
    fireEvent.click(screen.getByRole("button", { name: /открыть пробный урок/i }));
    for (const answer of ["966", "1791", "Сено", "2004"]) {
      fireEvent.click(screen.getByRole("button", { name: answer }));
      fireEvent.click(screen.getByRole("button", { name: /дальше|завершить урок/i }));
    }

    fireEvent.click(screen.getByRole("button", { name: /войти как тестировщик/i }));

    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Создать аккаунт" })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalledWith("/api/auth/register", expect.anything());
    expect(fetchMock).not.toHaveBeenCalledWith("/api/learn", expect.anything());
    expect(fetchMock).not.toHaveBeenCalledWith("/api/progress", expect.anything());
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("keeps the trial prompt in the dialogue column on narrow layouts", () => {
    render(<PolskaGoApp />);

    fireEvent.click(screen.getByRole("button", { name: /открыть пробный урок/i }));

    const prompt = screen.getByText(/в каком году мешко i принял крещение/i);
    expect(prompt.parentElement).toHaveClass("trial-mascot");
    expect(prompt.parentElement?.children).toHaveLength(2);
    expect(prompt).toBe(prompt.parentElement?.lastElementChild);
  });


  it("recalculates the visible daily goal when sprint mode is selected", () => {
    render(<PolskaGoApp />);

    fireEvent.click(screen.getByRole("button", { name: /рассчитать мой день/i }));

    const examDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    fireEvent.change(screen.getByLabelText(/дата экзамена/i), {
      target: { value: examDate },
    });

    const balancedLoad = Number(screen.getByTestId("daily-new-units").textContent);
    fireEvent.click(screen.getByRole("radio", { name: /спринт/i }));
    const sprintLoad = Number(screen.getByTestId("daily-new-units").textContent);

    expect(sprintLoad).toBeGreaterThan(balancedLoad);
    expect(screen.getByText(/дней до экзамена/i)).toBeInTheDocument();
  });

  it("shows the learning path and a single tester beta offer", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    render(<PolskaGoApp />);

    expect(screen.getByRole("heading", { name: /доступно в раннем доступе/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /выбери режим подготовки/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /записаться в beta/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /включить спринт/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /записаться в beta/i }));
    expect(await screen.findByRole("heading", { name: "Учебная дорожка" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Создать аккаунт" })).not.toBeInTheDocument();
  });
});
