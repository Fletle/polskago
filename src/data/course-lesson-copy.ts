import type { Locale } from "./site-copy";

export type CourseLessonMeta = { eyebrow: string; title: string; summary: string };

type LessonMetaMap = Record<"history-foundations" | "commonwealth-and-independence" | "polish-traditions", CourseLessonMeta>;

export const courseLessonCopy: Record<Locale, LessonMetaMap> = {
  ru: {
    "history-foundations": { eyebrow: "Урок 1 · История", title: "От крещения Польши до Грюнвальда", summary: "Шесть заданий: даты, первый король, хронология и ключевые события Средневековья." },
    "commonwealth-and-independence": { eyebrow: "Урок 2 · Даты", title: "Конституция, разделы и независимость", summary: "Шесть заданий связывают разделы Речи Посполитой с восстановлением независимости." },
    "polish-traditions": { eyebrow: "Урок 3 · Культура", title: "Вигилия и пасхальные традиции", summary: "Шесть заданий на названия, символы и обычаи главных польских праздников." },
  },
  pl: {
    "history-foundations": { eyebrow: "Lekcja 1 · Historia", title: "Od chrztu Polski do Grunwaldu", summary: "Sześć zadań: daty, pierwszy król, chronologia i najważniejsze wydarzenia średniowiecza." },
    "commonwealth-and-independence": { eyebrow: "Lekcja 2 · Daty", title: "Konstytucja, rozbiory i niepodległość", summary: "Sześć zadań łączy rozbiory Rzeczypospolitej z odzyskaniem niepodległości." },
    "polish-traditions": { eyebrow: "Lekcja 3 · Kultura", title: "Wigilia i tradycje wielkanocne", summary: "Sześć zadań o nazwach, symbolach i zwyczajach najważniejszych polskich świąt." },
  },
  uk: {
    "history-foundations": { eyebrow: "Урок 1 · Історія", title: "Від хрещення Польщі до Грюнвальда", summary: "Шість завдань: дати, перший король, хронологія та ключові події Середньовіччя." },
    "commonwealth-and-independence": { eyebrow: "Урок 2 · Дати", title: "Конституція, поділи та незалежність", summary: "Шість завдань пов’язують поділи Речі Посполитої з відновленням незалежності." },
    "polish-traditions": { eyebrow: "Урок 3 · Культура", title: "Вігілія та великодні традиції", summary: "Шість завдань про назви, символи та звичаї головних польських свят." },
  },
  be: {
    "history-foundations": { eyebrow: "Урок 1 · Гісторыя", title: "Ад хрышчэння Польшчы да Грунвальда", summary: "Шэсць заданняў: даты, першы кароль, храналогія і ключавыя падзеі Сярэднявечча." },
    "commonwealth-and-independence": { eyebrow: "Урок 2 · Даты", title: "Канстытуцыя, падзелы і незалежнасць", summary: "Шэсць заданняў звязваюць падзелы Рэчы Паспалітай з аднаўленнем незалежнасці." },
    "polish-traditions": { eyebrow: "Урок 3 · Культура", title: "Вігілія і велікодныя традыцыі", summary: "Шэсць заданняў пра назвы, сімвалы і звычаі галоўных польскіх святаў." },
  },
  en: {
    "history-foundations": { eyebrow: "Lesson 1 · History", title: "From the Baptism of Poland to Grunwald", summary: "Six exercises on dates, the first king, chronology and key medieval events." },
    "commonwealth-and-independence": { eyebrow: "Lesson 2 · Dates", title: "Constitution, partitions and independence", summary: "Six exercises connect the partitions of the Commonwealth with restored independence." },
    "polish-traditions": { eyebrow: "Lesson 3 · Culture", title: "Christmas Eve and Easter traditions", summary: "Six exercises on the names, symbols and customs of Poland’s main holidays." },
  },
};
