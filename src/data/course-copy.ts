import type { Locale } from "./site-copy";

export const courseLanguageNames: Record<Locale, string> = {
  uk: "Українська",
  ru: "Русский",
  be: "Беларуская",
  pl: "Polski",
  en: "English",
};

type CourseCopy = {
  languageLabel: string;
  lessonsCount: (count: number) => string;
  signOut: string;
  preparation: string;
  pathTitle: string;
  pathBody: string;
  nextStep: string;
  lesson: string;
  courseComplete: string;
  progressLabel: string;
  completedTitle: string;
  completedBody: string;
  minutes: string;
  exercises: string;
  startLesson: string;
  repeatLesson: string;
  backToLessons: string;
  task: string;
  correct: string;
  wrong: string;
  next: string;
  finish: string;
  check: string;
  yourAnswer: string;
  orderPlaceholder: string;
  remove: string;
  loading: string;
  signInTitle: string;
  signInBody: string;
  signInAction: string;
  accessTitle: string;
  accessBody: string;
  accessAction: string;
  saveError: string;
  fullVersion: string;
};

export const courseCopy: Record<Locale, CourseCopy> = {
  ru: {
    languageLabel: "Язык интерфейса", lessonsCount: (count) => `${count} ${count % 10 === 1 && count % 100 !== 11 ? "урок" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "урока" : "уроков"}`, signOut: "Выйти",
    preparation: "ТВОЯ ПОДГОТОВКА", pathTitle: "Учебная дорожка",
    pathBody: "Иди сверху вниз. В каждом уроке — шесть коротких заданий с моментальной проверкой.",
    nextStep: "Твой следующий шаг", lesson: "Урок", courseComplete: "Курс пройден", progressLabel: "Прогресс курса",
    completedTitle: "Урок завершён", completedBody: "Ответы добавлены в систему повторений.",
    minutes: "минут", exercises: "заданий", startLesson: "Начать урок", repeatLesson: "Повторить урок",
    backToLessons: "К урокам", task: "Задание", correct: "Верно",
    wrong: "Пока неверно. Измени ответ и попробуй ещё раз.", next: "Дальше", finish: "Завершить",
    check: "Проверить", yourAnswer: "Твой ответ", orderPlaceholder: "Собери последовательность здесь", remove: "Убрать",
    loading: "Загружаем курс…", signInTitle: "Войди в аккаунт", signInBody: "Курс привязан к твоему аккаунту.", signInAction: "Войти на главной",
    accessTitle: "Курс временно недоступен", accessBody: "Попробуй открыть учебную дорожку ещё раз.", accessAction: "На главную",
    saveError: "Не удалось сохранить ответ. Попробуй ещё раз.", fullVersion: "Полная версия",
  },
  pl: {
    languageLabel: "Język interfejsu", lessonsCount: (count) => `${count} ${count === 1 ? "lekcja" : count >= 2 && count <= 4 ? "lekcje" : "lekcji"}`, signOut: "Wyloguj się",
    preparation: "TWOJA NAUKA", pathTitle: "Ścieżka nauki",
    pathBody: "Idź od góry do dołu. Każda lekcja zawiera sześć krótkich zadań z natychmiastową oceną.",
    nextStep: "Twój następny krok", lesson: "Lekcja", courseComplete: "Kurs ukończony", progressLabel: "Postęp kursu",
    completedTitle: "Lekcja ukończona", completedBody: "Odpowiedzi dodano do systemu powtórek.",
    minutes: "min", exercises: "zadań", startLesson: "Rozpocznij lekcję", repeatLesson: "Powtórz lekcję",
    backToLessons: "Do lekcji", task: "Zadanie", correct: "Dobrze",
    wrong: "Jeszcze nie. Zmień odpowiedź i spróbuj ponownie.", next: "Dalej", finish: "Zakończ",
    check: "Sprawdź", yourAnswer: "Twoja odpowiedź", orderPlaceholder: "Ułóż kolejność tutaj", remove: "Usuń",
    loading: "Ładujemy kurs…", signInTitle: "Zaloguj się", signInBody: "Kurs jest połączony z Twoim kontem.", signInAction: "Zaloguj się na stronie głównej",
    accessTitle: "Kurs jest chwilowo niedostępny", accessBody: "Spróbuj ponownie otworzyć ścieżkę nauki.", accessAction: "Na stronę główną",
    saveError: "Nie udało się zapisać odpowiedzi. Spróbuj ponownie.", fullVersion: "Pełna wersja",
  },
  uk: {
    languageLabel: "Мова інтерфейсу", lessonsCount: (count) => `${count} ${count % 10 === 1 && count % 100 !== 11 ? "урок" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "уроки" : "уроків"}`, signOut: "Вийти",
    preparation: "ТВОЄ НАВЧАННЯ", pathTitle: "Навчальна доріжка",
    pathBody: "Рухайся згори вниз. У кожному уроці — шість коротких завдань із миттєвою перевіркою.",
    nextStep: "Твій наступний крок", lesson: "Урок", courseComplete: "Курс завершено", progressLabel: "Прогрес курсу",
    completedTitle: "Урок завершено", completedBody: "Відповіді додано до системи повторень.",
    minutes: "хвилин", exercises: "завдань", startLesson: "Почати урок", repeatLesson: "Повторити урок",
    backToLessons: "До уроків", task: "Завдання", correct: "Правильно",
    wrong: "Поки неправильно. Зміни відповідь і спробуй ще раз.", next: "Далі", finish: "Завершити",
    check: "Перевірити", yourAnswer: "Твоя відповідь", orderPlaceholder: "Склади послідовність тут", remove: "Прибрати",
    loading: "Завантажуємо курс…", signInTitle: "Увійди до акаунта", signInBody: "Курс прив’язаний до твого акаунта.", signInAction: "Увійти на головній",
    accessTitle: "Курс тимчасово недоступний", accessBody: "Спробуй відкрити навчальну доріжку ще раз.", accessAction: "На головну",
    saveError: "Не вдалося зберегти відповідь. Спробуй ще раз.", fullVersion: "Повна версія",
  },
  be: {
    languageLabel: "Мова інтэрфейсу", lessonsCount: (count) => `${count} ${count % 10 === 1 && count % 100 !== 11 ? "ўрок" : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "ўрокі" : "ўрокаў"}`, signOut: "Выйсці",
    preparation: "ТВАЁ НАВУЧАННЕ", pathTitle: "Навучальная дарожка",
    pathBody: "Рухайся зверху ўніз. У кожным уроку — шэсць кароткіх заданняў з імгненнай праверкай.",
    nextStep: "Твой наступны крок", lesson: "Урок", courseComplete: "Курс завершаны", progressLabel: "Прагрэс курса",
    completedTitle: "Урок завершаны", completedBody: "Адказы дададзены ў сістэму паўтарэнняў.",
    minutes: "хвілін", exercises: "заданняў", startLesson: "Пачаць урок", repeatLesson: "Паўтарыць урок",
    backToLessons: "Да ўрокаў", task: "Заданне", correct: "Правільна",
    wrong: "Пакуль няправільна. Змяні адказ і паспрабуй яшчэ раз.", next: "Далей", finish: "Завяршыць",
    check: "Праверыць", yourAnswer: "Твой адказ", orderPlaceholder: "Складзі паслядоўнасць тут", remove: "Прыбраць",
    loading: "Загружаем курс…", signInTitle: "Увайдзі ў акаўнт", signInBody: "Курс прывязаны да твайго акаўнта.", signInAction: "Увайсці на галоўнай",
    accessTitle: "Курс часова недаступны", accessBody: "Паспрабуй адкрыць навучальную дарожку яшчэ раз.", accessAction: "На галоўную",
    saveError: "Не атрымалася захаваць адказ. Паспрабуй яшчэ раз.", fullVersion: "Поўная версія",
  },
  en: {
    languageLabel: "Interface language", lessonsCount: (count) => `${count} ${count === 1 ? "lesson" : "lessons"}`, signOut: "Sign out",
    preparation: "YOUR LEARNING", pathTitle: "Learning path",
    pathBody: "Move from top to bottom. Each lesson has six short exercises with instant feedback.",
    nextStep: "Your next step", lesson: "Lesson", courseComplete: "Course complete", progressLabel: "Course progress",
    completedTitle: "Lesson complete", completedBody: "Your answers were added to the review system.",
    minutes: "minutes", exercises: "exercises", startLesson: "Start lesson", repeatLesson: "Repeat lesson",
    backToLessons: "Back to lessons", task: "Exercise", correct: "Correct",
    wrong: "Not quite. Change your answer and try again.", next: "Continue", finish: "Finish",
    check: "Check", yourAnswer: "Your answer", orderPlaceholder: "Build the sequence here", remove: "Remove",
    loading: "Loading the course…", signInTitle: "Sign in", signInBody: "The course is linked to your account.", signInAction: "Sign in on the home page",
    accessTitle: "Course temporarily unavailable", accessBody: "Try opening the learning path again.", accessAction: "Back to home",
    saveError: "Could not save your answer. Try again.", fullVersion: "Full version",
  },
};
