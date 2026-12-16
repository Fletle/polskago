export type CourseTier = "trial" | "full";
export type CourseLessonStatus = "available" | "planned";

export type CourseCatalogLesson = {
  id: string;
  moduleId: "trial" | "history" | "modern" | "culture";
  tier: CourseTier;
  status: CourseLessonStatus;
  eyebrow: string;
  title: string;
  summary: string;
  durationMinutes: number;
  exerciseCount: number;
  source: readonly string[];
};

const historyNotes = "kultura polska/daty kartki.md";
const traditionsNotes = "kultura polska/kartki swieta.md";
const peopleNotes = "kultura polska/ludzi.md";
const filmsNotes = "kultura polska/Польские фильмы и сериалы.md";
const museumsNotes = "kultura polska/Польские музеи.md";

export const courseCatalog: readonly CourseCatalogLesson[] = [
  {
    id: "history-foundations",
    moduleId: "trial",
    tier: "trial",
    status: "available",
    eyebrow: "Пробный урок 1 · История",
    title: "От крещения Польши до Грюнвальда",
    summary: "Опорные события Средневековья: Мешко I, первый король, Гнезно и Грюнвальд.",
    durationMinutes: 11,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "commonwealth-and-independence",
    moduleId: "trial",
    tier: "trial",
    status: "available",
    eyebrow: "Пробный урок 2 · Даты",
    title: "Конституция, разделы и независимость",
    summary: "Быстрый маршрут от разделов Речи Посполитой до восстановления государства в 1918 году.",
    durationMinutes: 12,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "polish-traditions",
    moduleId: "trial",
    tier: "trial",
    status: "available",
    eyebrow: "Пробный урок 3 · Культура",
    title: "Вигилия и пасхальные традиции",
    summary: "Главные праздничные символы и обычаи, о которых спрашивают на собеседовании.",
    durationMinutes: 11,
    exerciseCount: 6,
    source: [traditionsNotes],
  },
  {
    id: "jagiellonian-golden-age",
    moduleId: "history",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 4 · История",
    title: "Ягеллоны и золотой век",
    summary: "Казимир Великий, Ядвига, Кревская уния, Коперник и Люблинская уния.",
    durationMinutes: 13,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "wars-and-commonwealth-crisis",
    moduleId: "history",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 5 · История",
    title: "Войны, потоп и кризис Речи Посполитой",
    summary: "Клушино, liberum veto, шведский потоп, оборона Ченстоховы и Венская битва.",
    durationMinutes: 13,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "partitions-and-uprisings",
    moduleId: "history",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 6 · История",
    title: "Разделы и национальные восстания",
    summary: "Три раздела, Варшавское княжество, ноябрьское и январское восстания.",
    durationMinutes: 13,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "independence-and-second-republic",
    moduleId: "modern",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 7 · XX век",
    title: "Независимость и Вторая Речь Посполитая",
    summary: "Пилсудский, восстановление независимости, Варшавская битва и Рижский мир.",
    durationMinutes: 12,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "second-world-war",
    moduleId: "modern",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 8 · XX век",
    title: "Польша во Второй мировой войне",
    summary: "Сентябрь 1939 года, Катынь, восстания, Монте-Кассино и завершение войны.",
    durationMinutes: 14,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "prl-and-solidarity",
    moduleId: "modern",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 9 · XX век",
    title: "ПНР, «Солидарность» и круглый стол",
    summary: "Познанский июнь, Иоанн Павел II, забастовки, военное положение и 1989 год.",
    durationMinutes: 13,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "modern-poland-europe",
    moduleId: "modern",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 10 · Современность",
    title: "Польша в НАТО, ЕС и Шенгене",
    summary: "Конституция 1997 года и ключевые этапы возвращения Польши в европейские структуры.",
    durationMinutes: 10,
    exerciseCount: 6,
    source: [historyNotes],
  },
  {
    id: "polish-calendar",
    moduleId: "culture",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 11 · Культура",
    title: "Польский календарь: даты, праздники и обычаи",
    summary: "Государственные, семейные и религиозные даты в течение всего года.",
    durationMinutes: 14,
    exerciseCount: 6,
    source: [traditionsNotes],
  },
  {
    id: "notable-polish-people",
    moduleId: "culture",
    tier: "full",
    status: "available",
    eyebrow: "Полный курс 12 · Люди и культура",
    title: "Люди, которыми Польша известна миру",
    summary: "Правители, учёные, деятели культуры и современные поляки — в контексте их достижений.",
    durationMinutes: 15,
    exerciseCount: 6,
    source: [peopleNotes, historyNotes, filmsNotes, museumsNotes],
  },
];
