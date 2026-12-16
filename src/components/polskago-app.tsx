"use client";

import {
  Bird,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Crown,
  Flag,
  Flame,
  Landmark,
  Languages,
  LockKeyhole,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { siteCopy, type Locale } from "../data/site-copy";
import { trialQuestionIds, trialQuestions } from "../data/trial-questions";
import { buildStudyPlan, type LearningPace } from "../lib/study-plan";
import { PaidLearningApp } from "./paid-learning-app";

const moduleIcons = [Landmark, Crown, Flag, CalendarDays, BookOpen, MessageCircle];
const languageNames: Record<Locale, string> = {
  uk: "Українська",
  ru: "Русский",
  be: "Беларуская",
  pl: "Polski",
  en: "English",
};
const signInLabels: Record<Locale, string> = {
  ru: "Войти",
  uk: "Увійти",
  be: "Увайсці",
  pl: "Zaloguj się",
  en: "Sign in",
};
const authUi: Record<Locale, { title: string; email: string; password: string; submit: string; error: string }> = {
  ru: { title: "Войти в аккаунт", email: "Email", password: "Пароль", submit: "Войти в аккаунт", error: "Не удалось войти. Проверь email и пароль." },
  uk: { title: "Увійти до акаунта", email: "Email", password: "Пароль", submit: "Увійти до акаунта", error: "Не вдалося увійти. Перевір email і пароль." },
  be: { title: "Увайсці ў акаўнт", email: "Email", password: "Пароль", submit: "Увайсці ў акаўнт", error: "Не ўдалося ўвайсці. Правер email і пароль." },
  pl: { title: "Zaloguj się", email: "E-mail", password: "Hasło", submit: "Zaloguj się", error: "Nie udało się zalogować. Sprawdź e-mail i hasło." },
  en: { title: "Sign in", email: "Email", password: "Password", submit: "Sign in", error: "Could not sign in. Check your email and password." },
};
const registerUi: Record<Locale, { title: string; submit: string; switchToRegister: string; switchToLogin: string; error: string; invalid: string; exists: string; limited: string }> = {
  ru: { title: "Создать аккаунт", submit: "Зарегистрироваться", switchToRegister: "Создать аккаунт", switchToLogin: "У меня уже есть аккаунт", error: "Не удалось создать аккаунт. Попробуй ещё раз.", invalid: "Проверь email и используй пароль не короче 10 символов.", exists: "Аккаунт с таким email уже существует. Войди в него.", limited: "Слишком много попыток. Попробуй снова через 15 минут." },
  uk: { title: "Створити акаунт", submit: "Зареєструватися", switchToRegister: "Створити акаунт", switchToLogin: "У мене вже є акаунт", error: "Не вдалося створити акаунт. Спробуй ще раз.", invalid: "Перевір email і використай пароль щонайменше з 10 символів.", exists: "Акаунт із таким email уже існує. Увійди до нього.", limited: "Забагато спроб. Спробуй знову через 15 хвилин." },
  be: { title: "Стварыць акаўнт", submit: "Зарэгістравацца", switchToRegister: "Стварыць акаўнт", switchToLogin: "У мяне ўжо ёсць акаўнт", error: "Не атрымалася стварыць акаўнт. Паспрабуй яшчэ раз.", invalid: "Правер email і выкарыстоўвай пароль не карацейшы за 10 сімвалаў.", exists: "Акаўнт з такім email ужо існуе. Увайдзі ў яго.", limited: "Занадта шмат спроб. Паспрабуй зноў праз 15 хвілін." },
  pl: { title: "Utwórz konto", submit: "Zarejestruj się", switchToRegister: "Utwórz konto", switchToLogin: "Mam już konto", error: "Nie udało się utworzyć konta. Spróbuj ponownie.", invalid: "Sprawdź e-mail i użyj hasła składającego się z co najmniej 10 znaków.", exists: "Konto z tym adresem e-mail już istnieje. Zaloguj się.", limited: "Zbyt wiele prób. Spróbuj ponownie za 15 minut." },
  en: { title: "Create account", submit: "Create account", switchToRegister: "Create account", switchToLogin: "I already have an account", error: "Could not create your account. Try again.", invalid: "Check the email and use a password with at least 10 characters.", exists: "An account with this email already exists. Sign in instead.", limited: "Too many attempts. Try again in 15 minutes." },
};
const accountUi: Record<Locale, { title: string; paid: string; free: string; due: string; course: string; logout: string; logoutError: string }> = {
  ru: { title: "Ваш аккаунт", paid: "Полный доступ активен", free: "Бесплатный доступ", due: "Карточек к повторению", course: "Перейти к курсу", logout: "Выйти", logoutError: "Не удалось выйти. Попробуй ещё раз." },
  uk: { title: "Ваш акаунт", paid: "Повний доступ активний", free: "Безкоштовний доступ", due: "Карток до повторення", course: "Перейти до курсу", logout: "Вийти", logoutError: "Не вдалося вийти. Спробуй ще раз." },
  be: { title: "Ваш акаўнт", paid: "Поўны доступ актыўны", free: "Бясплатны доступ", due: "Картак да паўтарэння", course: "Перайсці да курса", logout: "Выйсці", logoutError: "Не атрымалася выйсці. Паспрабуй яшчэ раз." },
  pl: { title: "Twoje konto", paid: "Pełny dostęp aktywny", free: "Dostęp bezpłatny", due: "Fiszki do powtórki", course: "Przejdź do kursu", logout: "Wyloguj się", logoutError: "Nie udało się wylogować. Spróbuj ponownie." },
  en: { title: "Your account", paid: "Full access active", free: "Free access", due: "Cards due for review", course: "Go to course", logout: "Sign out", logoutError: "Could not sign out. Try again." },
};
const funnelUi: Record<Locale, { trialNote: string; secondaryCta: string; testerAfterTrial: string; plansAfterTrial: string; courseAfterTrial: string; betaCta: string; betaNote: string; testerName: string; highlights: readonly string[] }> = {
  ru: { trialNote: "3 урока · без регистрации · данные не сохраняются", secondaryCta: "Посмотреть программу", testerAfterTrial: "Войти как тестировщик", plansAfterTrial: "Посмотреть ранний доступ", courseAfterTrial: "Перейти к курсу", betaCta: "Записаться в beta", betaNote: "Для первых тестеров вход открыт без email, пароля и оплаты. Данные пока не сохраняем.", testerName: "Тестировщик", highlights: ["3 полноценных урока", "18 интерактивных заданий", "5 типов упражнений", "5 языков интерфейса"] },
  uk: { trialNote: "3 уроки · без реєстрації · дані не зберігаються", secondaryCta: "Переглянути програму", testerAfterTrial: "Увійти як тестувальник", plansAfterTrial: "Переглянути ранній доступ", courseAfterTrial: "Перейти до курсу", betaCta: "Записатися до beta", betaNote: "Для перших тестувальників вхід відкритий без email, пароля й оплати. Дані поки не зберігаємо.", testerName: "Тестувальник", highlights: ["3 повноцінні уроки", "18 інтерактивних завдань", "5 типів вправ", "5 мов інтерфейсу"] },
  be: { trialNote: "3 урокі · без рэгістрацыі · дадзеныя не захоўваюцца", secondaryCta: "Паглядзець праграму", testerAfterTrial: "Увайсці як тэстар", plansAfterTrial: "Паглядзець ранні доступ", courseAfterTrial: "Перайсці да курса", betaCta: "Запісацца ў beta", betaNote: "Для першых тэстараў уваход адкрыты без email, пароля і аплаты. Дадзеныя пакуль не захоўваем.", testerName: "Тэстар", highlights: ["3 паўнавартасныя ўрокі", "18 інтэрактыўных заданняў", "5 тыпаў практыкаванняў", "5 моў інтэрфейсу"] },
  pl: { trialNote: "3 lekcje · bez rejestracji · bez zapisywania danych", secondaryCta: "Zobacz program", testerAfterTrial: "Wejdź jako tester", plansAfterTrial: "Zobacz wczesny dostęp", courseAfterTrial: "Przejdź do kursu", betaCta: "Dołącz do wersji beta", betaNote: "Dla pierwszych testerów wejście jest otwarte bez e-maila, hasła i płatności. Danych na razie nie zapisujemy.", testerName: "Tester", highlights: ["3 pełne lekcje", "18 interaktywnych zadań", "5 typów ćwiczeń", "5 języków interfejsu"] },
  en: { trialNote: "3 lessons · no sign-up · no saved data", secondaryCta: "See the curriculum", testerAfterTrial: "Enter as a tester", plansAfterTrial: "View early access", courseAfterTrial: "Go to course", betaCta: "Join the beta", betaNote: "First testers can enter without email, password, or payment. We are not saving data yet.", testerName: "Tester", highlights: ["3 complete lessons", "18 interactive exercises", "5 exercise types", "5 interface languages"] },
};

export function PolskaGoApp() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialComplete, setTrialComplete] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [progressPending, setProgressPending] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [examDate, setExamDate] = useState(() =>
    new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10),
  );
  const [dailyMinutes, setDailyMinutes] = useState(25);
  const [pace, setPace] = useState<LearningPace>("balanced");
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [testerAccess, setTesterAccess] = useState(false);
  const [accountPaidAccess, setAccountPaidAccess] = useState(false);
  const [dueReviews, setDueReviews] = useState<number | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authPending, setAuthPending] = useState(false);

  const t = siteCopy[locale];
  const auth = authUi[locale];
  const register = registerUi[locale];
  const account = accountUi[locale];
  const funnel = funnelUi[locale];
  const questions = trialQuestions[locale];
  const question = questions[currentQuestionIndex] ?? questions[0];
  const isCorrect = selectedAnswer === question.correct;
  const isWrong = selectedAnswer !== null && !isCorrect;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const checkoutEnabled = process.env.NEXT_PUBLIC_CHECKOUT_MODE === "live";

  const plan = useMemo(
    () =>
      buildStudyPlan({
        examDate,
        dailyMinutes,
        pace,
        totalUnits: 180,
      }),
    [dailyMinutes, examDate, pace],
  );

  const paceOptions: Array<{ value: LearningPace; label: string }> = [
    { value: "relaxed", label: t.relaxed },
    { value: "balanced", label: t.balanced },
    { value: "sprint", label: t.sprint },
  ];

  useEffect(() => {
    let mounted = true;
    void fetch("/api/auth/session", { credentials: "same-origin" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((session) => {
        if (mounted && session?.user?.email) {
          setAccountEmail(session.user.email);
          setAccountPaidAccess(session.paidAccess === true);
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!accountOpen || !accountEmail) return;
    let mounted = true;
    const dueBy = encodeURIComponent(new Date().toISOString());
    void fetch(`/api/progress?dueBy=${dueBy}`, { credentials: "same-origin" })
      .then(async (response) => {
        if (response.status === 401) {
          if (mounted) {
            setAccountEmail(null);
            setAccountPaidAccess(false);
            setAccountOpen(false);
          }
          return null;
        }
        return response.ok ? response.json() : null;
      })
      .then((result) => {
        if (mounted && Array.isArray(result?.progress)) setDueReviews(result.progress.length);
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [accountEmail, accountOpen]);

  const openTrial = () => {
    setTrialOpen(true);
    setTrialComplete(false);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
  };

  const startTesterAccess = () => {
    setTrialOpen(false);
    setTesterAccess(true);
  };

  const showPricingAfterTrial = () => {
    setTrialOpen(false);
    const pricing = document.getElementById("pricing");
    if (pricing && "scrollIntoView" in pricing) pricing.scrollIntoView({ behavior: "smooth" });
  };

  const submitAuth = async () => {
    setAuthPending(true);
    setAuthError(null);
    try {
      const response = await fetch(`/api/auth/${authMode}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => null) as { error?: string } | null;
        if (authMode === "register") {
          const message = failure?.error === "INVALID_INPUT"
            ? register.invalid
            : failure?.error === "EMAIL_ALREADY_EXISTS"
              ? register.exists
              : failure?.error === "TOO_MANY_ATTEMPTS"
                ? register.limited
                : register.error;
          setAuthError(message);
          return;
        }
        setAuthError(auth.error);
        return;
      }
      const result = await response.json();
      setAccountEmail(result.user.email);
      setAccountPaidAccess(result.paidAccess === true);
      setAccountOpen(false);
      setPassword("");
    } catch {
      setAuthError(authMode === "register" ? register.error : auth.error);
    } finally {
      setAuthPending(false);
    }
  };

  const logout = async () => {
    setAuthPending(true);
    setAuthError(null);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("LOGOUT_FAILED");
      setAccountEmail(null);
      setAccountPaidAccess(false);
      setDueReviews(null);
      setAccountOpen(false);
      setEmail("");
      setPassword("");
    } catch {
      setAuthError(account.logoutError);
    } finally {
      setAuthPending(false);
    }
  };

  const continueTrial = async () => {
    if (accountEmail) {
      setProgressPending(true);
      try {
        const response = await fetch("/api/progress", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            cardId: trialQuestionIds[currentQuestionIndex],
            rating: "easy",
            reviewedAt: new Date().toISOString(),
          }),
        });
        if (response.status === 401) {
          setAccountEmail(null);
          setAccountPaidAccess(false);
        }
      } catch {
        // Keep the trial playable during a temporary persistence outage.
      } finally {
        setProgressPending(false);
      }
    }

    if (isLastQuestion) setTrialComplete(true);
    else setCurrentQuestionIndex((index) => index + 1);
    setSelectedAnswer(null);
  };

  if (accountEmail || testerAccess) {
    return (
      <PaidLearningApp
        accountEmail={accountEmail ?? funnel.testerName}
        demoMode={testerAccess}
        locale={locale}
        onLocaleChange={setLocale}
        onSignedOut={() => {
          setAccountEmail(null);
          setTesterAccess(false);
          setAccountPaidAccess(false);
          setDueReviews(null);
        }}
      />
    );
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="PolskaGo">
            <span className="brand-mark"><Bird size={22} strokeWidth={3} /></span>
            <span>POLSKA<span>GO</span></span>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#path">{t.navPath}</a>
            <a href="#method">{t.navMethod}</a>
            <a href="#pricing">{t.navPricing}</a>
          </nav>
          <label className="language-picker">
            <Languages size={18} aria-hidden="true" />
            <span className="sr-only">{t.languageLabel}</span>
            <select
              aria-label={t.languageLabel}
              value={locale}
              onChange={(event) => {
                setLocale(event.target.value as Locale);
                setSelectedAnswer(null);
              }}
            >
              {(Object.keys(languageNames) as Locale[]).map((code) => (
                <option key={code} value={code}>{languageNames[code]}</option>
              ))}
            </select>
          </label>
          <button
            className="account-button"
            type="button"
            onClick={() => {
              setAuthMode("login");
              setAuthError(null);
              setDueReviews(null);
              setAccountOpen(true);
            }}
          >
            <UserRound size={17} aria-hidden="true" />
            {accountEmail ?? signInLabels[locale]}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero section-pad">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={17} /> {t.heroEyebrow}</div>
              <h1>{t.heroTitle}</h1>
              <p className="hero-body">{t.heroBody}</p>
              <div className="hero-actions">
                <button className="button button-primary" type="button" onClick={startTesterAccess}>
                  {t.trialCta}<ChevronRight size={20} />
                </button>
                <a className="hero-secondary-link" href="#path">{funnel.secondaryCta}<ChevronRight size={18} /></a>
              </div>
              <p className="trial-note"><Check size={16} />{funnel.trialNote}</p>
              <div className="proof-pill"><ShieldCheck size={19} /> {t.heroProof}</div>
            </div>

            <div className="hero-product" aria-label="Lesson preview">
              <div className="mascot-orbit orbit-one" />
              <div className="mascot-orbit orbit-two" />
              <div className="mascot" aria-hidden="true">
                <span className="mascot-crown"><Crown size={27} fill="currentColor" /></span>
                <span className="mascot-face"><Bird size={72} strokeWidth={2.5} /></span>
                <span className="mascot-name">Orzełek</span>
              </div>
              <article className="lesson-preview">
                <div className="preview-topline">
                  <span>{t.previewToday}</span>
                  <span className="streak"><Flame size={17} fill="currentColor" /> {t.previewStreak}</span>
                </div>
                <div className="progress-track"><span style={{ width: "62%" }} /></div>
                <div className="preview-topic">
                  <span className="topic-icon"><Landmark size={24} /></span>
                  <div><small>{t.previewProgress}</small><strong>{t.previewTopic}</strong></div>
                </div>
                <p className="preview-question">{t.previewQuestion}</p>
                <div className="preview-answers" aria-hidden="true">
                  <span className="answer-picked">966 <Check size={16} /></span><span>1000</span><span>1025</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Course highlights">
          <div className="container trust-inner">
            {funnel.highlights.map((highlight) => <span key={highlight}><Check size={20} /><strong>{highlight}</strong></span>)}
          </div>
        </section>

        <section className="path-section section-pad" id="path">
          <div className="container path-grid">
            <div className="section-intro sticky-intro">
              <div className="eyebrow eyebrow-red">{t.pathEyebrow}</div>
              <h2>{t.pathTitle}</h2>
              <p>{t.pathBody}</p>
              <div className="path-legend"><span className="legend-done"><Check size={15} /></span> start <span className="legend-current"><Star size={15} /></span> interview</div>
            </div>
            <div className="learning-path">
              {t.modules.map((module, index) => {
                const Icon = moduleIcons[index];
                return (
                  <article className={`path-item path-item-${index + 1}`} key={module.title}>
                    <div className="path-node"><Icon size={25} strokeWidth={2.5} /></div>
                    <div className="path-card">
                      <div className="module-index">0{index + 1}</div>
                      <div>
                        <span className="module-meta">{module.meta}</span>
                        <h3>{module.title}</h3>
                        <p>{module.body}</p>
                      </div>
                      <ChevronRight className="module-arrow" size={21} />
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="method-section section-pad" id="method">
          <div className="container">
            <div className="section-intro method-intro">
              <div className="eyebrow">{t.methodEyebrow}</div>
              <h2>{t.methodTitle}</h2>
            </div>
            <div className="method-flow">
              {t.methodSteps.map((step, index) => (
                <article className="method-step" key={step.title}>
                  <span className="method-number">{index + 1}</span>
                  <div><h3>{step.title}</h3><p>{step.body}</p></div>
                  {index < t.methodSteps.length - 1 && <ChevronRight className="flow-arrow" aria-hidden="true" />}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="planner-section section-pad" id="planner">
          <div className="container planner-grid">
            <div className="planner-copy">
              <div className="eyebrow eyebrow-red">{t.plannerEyebrow}</div>
              <h2>{t.plannerTitle}</h2>
              <p>{t.plannerBody}</p>
              {!planOpen && (
                <button className="button button-dark" type="button" onClick={() => setPlanOpen(true)}>
                  {t.calculateCta}<ChevronRight size={19} />
                </button>
              )}
            </div>

            <div className={`planner-panel ${planOpen ? "planner-panel-open" : ""}`}>
              {!planOpen ? (
                <div className="planner-teaser" aria-hidden="true">
                  <div className="calendar-page"><span>EXAM</span><strong>42</strong><small>days</small></div>
                  <div className="teaser-bars"><span /><span /><span /></div>
                </div>
              ) : (
                <>
                  <div className="panel-heading"><div><small>POLSKAGO / PLAN</small><h3>{t.planTitle}</h3></div><Target size={28} /></div>
                  <div className="planner-controls">
                    <label><span>{t.examDate}</span><input type="date" value={examDate} onChange={(event) => { if (event.target.value) setExamDate(event.target.value); }} /></label>
                    <label><span>{t.dailyMinutes}: <strong>{dailyMinutes}</strong></span><input type="range" min="10" max="90" step="5" value={dailyMinutes} onChange={(event) => setDailyMinutes(Number(event.target.value))} /></label>
                  </div>
                  <fieldset className="pace-fieldset">
                    <legend>{t.paceLegend}</legend>
                    {paceOptions.map((option) => (
                      <label key={option.value} className={pace === option.value ? "pace-active" : ""}>
                        <input type="radio" name="pace" value={option.value} checked={pace === option.value} onChange={() => setPace(option.value)} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </fieldset>
                  <div className="plan-output">
                    <div className="output-primary"><strong>{plan.daysLeft}</strong><span>{t.daysUntilExam}</span></div>
                    <div><strong data-testid="daily-new-units">{plan.newUnitsPerDay}</strong><span>{t.newUnits}</span></div>
                    <div><strong>{plan.reviewUnitsPerDay}</strong><span>{t.reviewUnits}</span></div>
                    <div><strong>{plan.estimatedMinutes}</strong><span>{t.estimatedMinutes}</span></div>
                  </div>
                  {plan.overload && <p className="overload-alert" role="alert">{t.overload}</p>}
                </>
              )}
            </div>
          </div>
        </section>

        <section className="pricing-section section-pad" id="pricing">
          <div className="container">
            <div className="section-intro pricing-intro">
              <div className="eyebrow eyebrow-red">{t.pricingEyebrow}</div>
              <h2>{t.pricingTitle}</h2>
              <p>{t.pricingBody}</p>
            </div>
            <div className="pricing-grid">
              {t.plans.filter((pricePlan) => pricePlan.id !== "sprint").map((pricePlan) => {
                const featured = "featured" in pricePlan && pricePlan.featured;
                return (
                  <article className={`price-card ${featured ? "price-featured" : ""}`} key={pricePlan.id}>
                    {featured && <div className="popular-ribbon"><Star size={15} fill="currentColor" /> POPULAR</div>}
                    <h3>{pricePlan.name}</h3>
                    <p>{pricePlan.description}</p>
                    <div className="price"><strong>{pricePlan.price}</strong><span>{pricePlan.suffix}</span></div>
                    <ul>{pricePlan.features.map((feature) => <li key={feature}><Check size={18} />{feature}</li>)}</ul>
                    {pricePlan.id === "trial" ? (
                      <button className="button button-secondary price-button" type="button" onClick={openTrial}>{pricePlan.cta}</button>
                    ) : checkoutEnabled ? (
                      <form action="/api/checkout" method="POST">
                        <input type="hidden" name="plan" value={pricePlan.id} />
                        <button className={`button price-button ${featured ? "button-primary" : "button-dark"}`} type="submit">{pricePlan.cta}</button>
                      </form>
                    ) : (
                      <button className={`button price-button ${featured ? "button-primary" : "button-dark"}`} type="button" onClick={startTesterAccess}>{funnel.betaCta}</button>
                    )}
                  </article>
                );
              })}
            </div>
            <div className="secure-payment">{checkoutEnabled ? <LockKeyhole size={17} /> : <Sparkles size={17} />} {checkoutEnabled ? t.securePayment : funnel.betaNote}</div>
          </div>
        </section>

        <section className="faq-section section-pad">
          <div className="container faq-grid">
            <h2>{t.faqTitle}</h2>
            <div>{t.faq.map((item) => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <a className="brand brand-footer" href="#top"><span className="brand-mark"><Bird size={22} /></span><span>POLSKA<span>GO</span></span></a>
          <p>{t.footerBody}</p>
          <small>{t.footerNote}</small>
        </div>
      </footer>

      {trialOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="trial-modal" role="dialog" aria-modal="true" aria-labelledby="trial-title">
            <button className="modal-close" type="button" aria-label={t.close} onClick={() => setTrialOpen(false)}><X size={23} /></button>
            {!trialComplete ? (
              <>
                <div className="trial-head">
                  <div><span>{t.trialLabel}</span><strong>{currentQuestionIndex + 1} / {questions.length} {t.questionOf}</strong></div>
                  <div className="trial-progress"><span style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }} /></div>
                </div>
                <div className="trial-mascot"><Bird size={37} /><p id="trial-title">{question.prompt}</p></div>
                <div className="trial-options">
                  {question.options.map((answer, index) => (
                    <button
                      className={`trial-answer ${selectedAnswer === answer ? (answer === question.correct ? "answer-correct" : "answer-wrong") : ""}`}
                      key={answer}
                      type="button"
                      onClick={() => setSelectedAnswer(answer)}
                    >
                      <span aria-hidden="true">{index + 1}</span>{answer}{selectedAnswer === answer && answer === question.correct && <Check size={20} />}
                    </button>
                  ))}
                </div>
                {isWrong && <p className="try-again" role="alert">{t.tryAgain}</p>}
                {isCorrect && (
                  <div className="trial-feedback" role="status">
                    <div><strong><Check size={20} />{t.correct}</strong><p>{question.explanation}</p></div>
                    <button className="button button-primary" type="button" disabled={progressPending} onClick={() => void continueTrial()}>{isLastQuestion ? t.finish : t.next}<ChevronRight size={19} /></button>
                  </div>
                )}
              </>
            ) : (
              <div className="trial-complete">
                <div className="complete-badge"><Trophy size={54} /></div>
                <h2 id="trial-title">{t.completedTitle}</h2>
                <p>{t.completedBody}</p>
                {accountPaidAccess ? (
                  <a className="button button-primary" href="/learn">{funnel.courseAfterTrial}<ChevronRight size={19} /></a>
                ) : accountEmail ? (
                  <button className="button button-primary" type="button" onClick={showPricingAfterTrial}>{funnel.plansAfterTrial}<ChevronRight size={19} /></button>
                ) : (
                  <button className="button button-primary" type="button" onClick={startTesterAccess}>{funnel.testerAfterTrial}<ChevronRight size={19} /></button>
                )}
                <button className="trial-complete-secondary" type="button" onClick={() => setTrialOpen(false)}>{t.close}</button>
              </div>
            )}
          </section>
        </div>
      )}

      {accountOpen && (
        <div className="modal-backdrop" role="presentation">
          <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="modal-close" type="button" aria-label={t.close} onClick={() => setAccountOpen(false)}><X size={23} /></button>
            {accountEmail ? (
              <div className="account-panel">
                <div className="auth-icon"><UserRound size={30} /></div>
                <h2 id="auth-title">{account.title}</h2>
                <p className="account-email">{accountEmail}</p>
                <div className={`access-badge ${accountPaidAccess ? "access-paid" : "access-free"}`}>
                  {accountPaidAccess ? <Crown size={18} /> : <ShieldCheck size={18} />}
                  {accountPaidAccess ? account.paid : account.free}
                </div>
                <p className="due-reviews">{account.due}: {dueReviews ?? "—"}</p>
                {accountPaidAccess ? <a className="button button-primary account-course-link" href="/learn">{account.course}<ChevronRight size={18} /></a> : null}
                {authError && <p className="auth-error" role="alert">{authError}</p>}
                <button className="button account-logout" type="button" disabled={authPending} onClick={() => void logout()}>
                  <LogOut size={18} />{account.logout}
                </button>
              </div>
            ) : (
              <>
                <div className="auth-icon"><UserRound size={30} /></div>
                <h2 id="auth-title">{authMode === "register" ? register.title : auth.title}</h2>
                <form
                  className="auth-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void submitAuth();
                  }}
                >
                  <label>{auth.email}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required /></label>
                  <label>{auth.password}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={authMode === "register" ? "new-password" : "current-password"} minLength={authMode === "register" ? 10 : 1} maxLength={128} required /></label>
                  {authError && <p className="auth-error" role="alert">{authError}</p>}
                  <button className="button button-primary" type="submit" disabled={authPending}>{authMode === "register" ? register.submit : auth.submit}</button>
                  <button
                    className="auth-switch"
                    type="button"
                    onClick={() => {
                      setAuthMode((mode) => (mode === "login" ? "register" : "login"));
                      setAuthError(null);
                    }}
                  >
                    {authMode === "register" ? register.switchToLogin : register.switchToRegister}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
