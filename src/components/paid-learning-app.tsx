"use client";

import { BookOpen, Check, ChevronLeft, ChevronRight, Clock3, Flag, Languages, LogOut, LockKeyhole, Target, Trophy } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { courseCopy, courseLanguageNames } from "../data/course-copy";
import { courseCatalog, type CourseCatalogLesson } from "../data/course-catalog";
import { courseLessonCopy } from "../data/course-lesson-copy";
import { paidLessons, type MatchPair, type PaidLesson, type PaidLessonCard } from "../data/paid-lessons";
import type { Locale } from "../data/site-copy";

type AccessState = "loading" | "ready" | "anonymous" | "locked" | "error";
type AnswerState = "idle" | "wrong" | "correct";

function normalizeAnswer(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("pl");
}

function sameSet(left: readonly string[], right: readonly string[]) {
  return left.length === right.length && left.every((value) => right.includes(value));
}

type PaidLearningAppProps = {
  accountEmail?: string;
  demoMode?: boolean;
  onSignedOut?: () => void;
  locale?: Locale;
  onLocaleChange?: (locale: Locale) => void;
};

export function PaidLearningApp({ accountEmail, demoMode = false, onSignedOut, locale, onLocaleChange }: PaidLearningAppProps = {}) {
  const [internalLocale, setInternalLocale] = useState<Locale>("ru");
  const activeLocale = locale ?? internalLocale;
  const t = courseCopy[activeLocale];
  const [accessState, setAccessState] = useState<AccessState>(() => demoMode ? "ready" : "loading");
  const [lessons, setLessons] = useState<readonly PaidLesson[]>(() => demoMode
    ? paidLessons.filter((lesson) => courseCatalog.find((entry) => entry.id === lesson.id)?.tier === "trial")
    : []);
  const [catalog, setCatalog] = useState<readonly CourseCatalogLesson[]>(() => demoMode ? courseCatalog : []);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  const changeLocale = (nextLocale: Locale) => {
    setInternalLocale(nextLocale);
    onLocaleChange?.(nextLocale);
  };

  const localizeLesson = (lesson: PaidLesson) =>
    courseLessonCopy[activeLocale][lesson.id as keyof typeof courseLessonCopy.ru] ?? lesson;

  useEffect(() => {
    if (demoMode) return;
    let mounted = true;
    void fetch("/api/learn", { credentials: "same-origin" })
      .then(async (response) => {
        if (response.status === 401) return { state: "anonymous" as const, lessons: [], catalog: [] };
        if (response.status === 403) return { state: "locked" as const, lessons: [], catalog: [] };
        if (!response.ok) return { state: "error" as const, lessons: [], catalog: [] };
        const result = await response.json();
        const lessonPayload = Array.isArray(result.lessons) ? result.lessons as PaidLesson[] : [];
        const catalogPayload = Array.isArray(result.catalog) ? result.catalog as CourseCatalogLesson[] : [];
        return { state: lessonPayload.length > 0 ? "ready" as const : "error" as const, lessons: lessonPayload, catalog: catalogPayload };
      })
      .then((result) => {
        if (!mounted) return;
        setLessons(result.lessons);
        setCatalog(result.catalog);
        setAccessState(result.state);
      })
      .catch(() => {
        if (mounted) setAccessState("error");
      });
    return () => {
      mounted = false;
    };
  }, [demoMode]);

  const activeLesson = lessons.find((lesson) => lesson.id === activeLessonId) ?? null;
  const roadmapLessons = catalog.length > 0
    ? catalog
    : lessons.map((lesson) => courseCatalog.find((entry) => entry.id === lesson.id) ?? {
      ...lesson,
      moduleId: "history" as const,
      tier: "full" as const,
      status: "available" as const,
      exerciseCount: lesson.cards.length,
    });
  const card = activeLesson?.cards[cardIndex] ?? null;
  const isCorrect = answerState === "correct";

  const resetAnswer = () => {
    setSelectedAnswer(null);
    setTypedAnswer("");
    setSelectedOptions([]);
    setSelectedOrder([]);
    setSelectedMatchId(null);
    setMatchedPairIds([]);
    setAnswerState("idle");
    setSaveError(null);
  };

  const openLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setCardIndex(0);
    resetAnswer();
  };

  const checkTypedAnswer = (activeCard: PaidLessonCard) => {
    const answer = normalizeAnswer(typedAnswer);
    const correct = activeCard.acceptedAnswers?.some((accepted) => normalizeAnswer(accepted) === answer) ?? false;
    setAnswerState(correct ? "correct" : "wrong");
  };

  const checkMultiple = (activeCard: PaidLessonCard) => {
    setAnswerState(sameSet(selectedOptions, activeCard.correctOptions ?? []) ? "correct" : "wrong");
  };

  const checkOrder = (activeCard: PaidLessonCard) => {
    const correctOrder = activeCard.correctOrder ?? [];
    const correct = selectedOrder.length === correctOrder.length
      && selectedOrder.every((value, index) => value === correctOrder[index]);
    setAnswerState(correct ? "correct" : "wrong");
  };

  const chooseMatch = (pair: MatchPair, pairs: readonly MatchPair[]) => {
    if (!selectedMatchId) return;
    if (selectedMatchId !== pair.id) {
      setSelectedMatchId(null);
      setAnswerState("wrong");
      return;
    }
    const nextMatches = [...matchedPairIds, pair.id];
    setMatchedPairIds(nextMatches);
    setSelectedMatchId(null);
    setAnswerState(nextMatches.length === pairs.length ? "correct" : "idle");
  };

  const continueLesson = async () => {
    if (!activeLesson || !card || !isCorrect) return;
    if (demoMode) {
      if (cardIndex === activeLesson.cards.length - 1) {
        setCompletedLessonIds((current) => current.includes(activeLesson.id) ? current : [...current, activeLesson.id]);
        setActiveLessonId(null);
      } else {
        setCardIndex((index) => index + 1);
      }
      resetAnswer();
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cardId: card.id,
          rating: "good",
          reviewedAt: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error("SAVE_FAILED");
      if (cardIndex === activeLesson.cards.length - 1) {
        setCompletedLessonIds((current) => current.includes(activeLesson.id) ? current : [...current, activeLesson.id]);
        setActiveLessonId(null);
      } else {
        setCardIndex((index) => index + 1);
      }
      resetAnswer();
    } catch {
      setSaveError(t.saveError);
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    if (demoMode) {
      onSignedOut?.();
      return;
    }
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    if (response.ok) onSignedOut?.();
  };

  const renderExercise = (activeCard: PaidLessonCard) => {
    if (activeCard.kind === "input") {
      return (
        <form className="paid-input-exercise" onSubmit={(event) => { event.preventDefault(); checkTypedAnswer(activeCard); }}>
          <label htmlFor={`answer-${activeCard.id}`}>{t.yourAnswer}</label>
          <input
            id={`answer-${activeCard.id}`}
            value={typedAnswer}
            onChange={(event) => { setTypedAnswer(event.target.value); setAnswerState("idle"); }}
            autoComplete="off"
            disabled={isCorrect}
          />
          {!isCorrect ? <button className="button button-secondary paid-check" type="submit" disabled={!typedAnswer.trim()}>{t.check}</button> : null}
        </form>
      );
    }

    if (activeCard.kind === "multi-select") {
      return (
        <div className="paid-select-exercise">
          <div className="paid-options">
            {(activeCard.options ?? []).map((option, index) => {
              const selected = selectedOptions.includes(option);
              return (
                <button
                  aria-pressed={selected}
                  className={`paid-option ${selected ? "paid-option-selected" : ""}`}
                  key={option}
                  type="button"
                  disabled={isCorrect}
                  onClick={() => {
                    setSelectedOptions((current) => selected ? current.filter((item) => item !== option) : [...current, option]);
                    setAnswerState("idle");
                  }}
                >
                  <span>{index + 1}</span>{option}{selected ? <Check size={20} /> : null}
                </button>
              );
            })}
          </div>
          {!isCorrect ? <button className="button button-secondary paid-check" type="button" disabled={selectedOptions.length === 0} onClick={() => checkMultiple(activeCard)}>{t.check}</button> : null}
        </div>
      );
    }

    if (activeCard.kind === "match") {
      const pairs = activeCard.pairs ?? [];
      return (
        <div className="paid-match" aria-label="Сопоставление пар">
          <div className="paid-match-column">
            {pairs.map((pair) => (
              <button
                aria-pressed={selectedMatchId === pair.id}
                className={selectedMatchId === pair.id ? "paid-match-selected" : ""}
                disabled={matchedPairIds.includes(pair.id)}
                key={pair.id}
                type="button"
                onClick={() => { setSelectedMatchId(pair.id); setAnswerState("idle"); }}
              >{pair.left}</button>
            ))}
          </div>
          <div className="paid-match-column">
            {[...pairs].reverse().map((pair) => (
              <button
                disabled={matchedPairIds.includes(pair.id)}
                key={pair.id}
                type="button"
                onClick={() => chooseMatch(pair, pairs)}
              >{pair.right}</button>
            ))}
          </div>
        </div>
      );
    }

    if (activeCard.kind === "order") {
      const tokens = activeCard.tokens ?? [];
      const requiredLength = activeCard.correctOrder?.length ?? tokens.length;
      return (
        <div className="paid-order">
          <div className="paid-order-answer" aria-label="Твой порядок">
            {selectedOrder.length === 0 ? <span>{t.orderPlaceholder}</span> : selectedOrder.map((token, index) => (
              <button key={`${token}-${index}`} type="button" disabled={isCorrect} aria-label={`${t.remove} ${token}`} onClick={() => { setSelectedOrder((current) => current.filter((_, itemIndex) => itemIndex !== index)); setAnswerState("idle"); }}>{index + 1}. {token}</button>
            ))}
          </div>
          <div className="paid-token-bank">
            {tokens.filter((token) => !selectedOrder.includes(token)).map((token) => (
              <button key={token} type="button" disabled={isCorrect || selectedOrder.length >= requiredLength} onClick={() => { setSelectedOrder((current) => [...current, token]); setAnswerState("idle"); }}>{token}</button>
            ))}
          </div>
          {!isCorrect ? <button className="button button-secondary paid-check" type="button" disabled={selectedOrder.length !== requiredLength} onClick={() => checkOrder(activeCard)}>{t.check}</button> : null}
        </div>
      );
    }

    return (
      <div className="paid-options">
        {(activeCard.options ?? []).map((option, index) => (
          <button
            className={`paid-option ${selectedAnswer === option ? (option === activeCard.correct ? "paid-option-correct" : "paid-option-wrong") : ""}`}
            key={option}
            type="button"
            disabled={isCorrect}
            onClick={() => {
              setSelectedAnswer(option);
              setAnswerState(option === activeCard.correct ? "correct" : "wrong");
            }}
          >
            <span>{index + 1}</span>{option}{selectedAnswer === option && option === activeCard.correct ? <Check size={20} /> : null}
          </button>
        ))}
      </div>
    );
  };

  if (accessState === "loading") {
    return <main className="learn-gate"><div className="learn-loader">{t.loading}</div></main>;
  }

  if (accessState !== "ready") {
    const anonymous = accessState === "anonymous";
    return (
      <main className="learn-gate">
        <section className="learn-lock-card">
          <span className="learn-lock-icon"><LockKeyhole size={34} /></span>
          <p className="learn-kicker">POLSKAGO / КУРС</p>
          <h1>{anonymous ? t.signInTitle : t.accessTitle}</h1>
          <p>{anonymous ? t.signInBody : t.accessBody}</p>
          <Link className="button button-primary" href="/#top">{anonymous ? t.signInAction : t.accessAction}</Link>
        </section>
      </main>
    );
  }

  if (activeLesson && card) {
    return (
      <main className="course-shell">
        <header className="course-header">
          <button className="course-back" type="button" onClick={() => setActiveLessonId(null)}><ChevronLeft size={19} />{t.backToLessons}</button>
          <Link className="course-brand" href="/">POLSKA<span>GO</span></Link>
          <span className="course-membership"><Target size={17} />{t.task} {cardIndex + 1} / {activeLesson.cards.length}</span>
        </header>
        <section className="paid-lesson-stage">
          <div className="paid-lesson-topline"><span>{activeLesson.title}</span><strong>{cardIndex + 1} / {activeLesson.cards.length}</strong></div>
          <div className="paid-progress"><span style={{ width: `${((cardIndex + 1) / activeLesson.cards.length) * 100}%` }} /></div>
          <p className="paid-lesson-eyebrow">{activeLesson.eyebrow}</p>
          <h1>{card.prompt}</h1>
          {card.instruction ? <p className="paid-instruction">{card.instruction}</p> : null}
          {renderExercise(card)}
          {answerState === "wrong" ? <p className="paid-try-again" role="alert">{t.wrong}</p> : null}
          {isCorrect ? (
            <div className="paid-feedback" role="status">
              <div><strong><Check size={20} />{t.correct}</strong><p>{card.explanation}</p></div>
              <button className="button button-primary" type="button" disabled={saving} onClick={() => void continueLesson()}><span>{cardIndex === activeLesson.cards.length - 1 ? t.finish : t.next}</span><ChevronRight size={18} /></button>
            </div>
          ) : null}
          {saveError ? <p className="paid-save-error" role="alert">{saveError}</p> : null}
        </section>
      </main>
    );
  }

  return (
    <main className="course-dashboard">
      <header className="course-header">
        <Link className="course-brand" href="/">POLSKA<span>GO</span></Link>
        <div className="course-account">
          <label className="course-language">
            <Languages size={17} aria-hidden="true" />
            <span className="sr-only">{t.languageLabel}</span>
            <select aria-label={t.languageLabel} value={activeLocale} onChange={(event) => changeLocale(event.target.value as Locale)}>
              {(Object.keys(courseLanguageNames) as Locale[]).map((code) => <option key={code} value={code}>{courseLanguageNames[code]}</option>)}
            </select>
          </label>
          <span className="course-count"><BookOpen size={16} />{t.lessonsCount(lessons.length)}</span>
          {accountEmail ? <span className="course-email">{accountEmail}</span> : null}
          {onSignedOut ? <button type="button" onClick={() => void signOut()}><LogOut size={17} />{t.signOut}</button> : null}
        </div>
      </header>
      <section className="learning-home">
        <div className="learning-home-copy">
          <p className="learn-kicker">{t.preparation}</p>
          <h1>{t.pathTitle}</h1>
          <p>{t.pathBody}</p>
        </div>
        <aside className="today-card" aria-label={t.progressLabel}>
          <span className="today-icon"><Target size={24} /></span>
          <div><small>{t.nextStep}</small><strong>{completedLessonIds.length === lessons.length ? t.courseComplete : `${t.lesson} ${completedLessonIds.length + 1}`}</strong></div>
          <div className="today-progress"><span style={{ width: `${(completedLessonIds.length / Math.max(lessons.length, 1)) * 100}%` }} /></div>
          <b>{completedLessonIds.length} / {lessons.length}</b>
        </aside>
      </section>
      {completedLessonIds.length > 0 ? (
        <section className="paid-complete-banner" role="status" aria-label="Урок завершён">
          <Trophy size={28} />
          <div><strong>{t.completedTitle}</strong><span>{t.completedBody}</span></div>
        </section>
      ) : null}
      <section className="lesson-road" aria-label="Уроки курса">
        {roadmapLessons.map((lesson, index) => {
          const playableLesson = lessons.find((candidate) => candidate.id === lesson.id);
          const lessonCopy = playableLesson ? localizeLesson(playableLesson) : lesson;
          const locked = !playableLesson;
          return (
          <article className={`road-stop road-stop-${index + 1} ${locked ? "road-stop-locked" : ""}`} key={lesson.id}>
            <div className="road-rail" aria-hidden="true" />
            <div className={`road-node ${completedLessonIds.includes(lesson.id) ? "road-node-done" : ""}`} aria-hidden="true">
              {completedLessonIds.includes(lesson.id) ? <Check size={30} /> : locked ? <LockKeyhole size={27} /> : index === 2 ? <Flag size={29} /> : <BookOpen size={29} />}
            </div>
            <div className="road-card">
              <div className="road-card-top"><span>{lessonCopy.eyebrow}</span><b>{String(index + 1).padStart(2, "0")}</b></div>
              <h2>{lessonCopy.title}</h2>
              <p>{lessonCopy.summary}</p>
              <div className="paid-card-meta"><span><Clock3 size={16} />{lesson.durationMinutes} {t.minutes}</span><span>{lesson.exerciseCount} {t.exercises}</span></div>
              {playableLesson ? (
                <button className="button button-primary" type="button" onClick={() => openLesson(lesson.id)}>
                  {completedLessonIds.includes(lesson.id) ? `${t.repeatLesson} ${index + 1}` : `${t.startLesson} ${index + 1}`}<ChevronRight size={18} />
                </button>
              ) : (
                <span className="road-lock-label"><LockKeyhole size={17} />{t.fullVersion}</span>
              )}
            </div>
          </article>
          );
        })}
      </section>
    </main>
  );
}
