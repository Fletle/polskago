import type { Locale } from "./site-copy";

export type TrialQuestion = {
  prompt: string;
  options: readonly string[];
  correct: string;
  explanation: string;
};

export const trialQuestionIds = [
  "trial-history-mieszko-baptism",
  "trial-history-constitution-may-3",
  "trial-traditions-wigilia-hay",
  "trial-history-eu-accession",
] as const;

export const trialQuestions: Record<Locale, readonly TrialQuestion[]> = {
  ru: [
    { prompt: "В каком году Мешко I принял крещение?", options: ["966", "1000", "1025", "1410"], correct: "966", explanation: "966 год считается символическим началом польской государственности." },
    { prompt: "Когда была принята Конституция 3 мая?", options: ["1772", "1791", "1795", "1918"], correct: "1791", explanation: "Конституция была принята 3 мая 1791 года — второй в мире и первой в Европе." },
    { prompt: "Что традиционно кладут под белую скатерть на Вигилию?", options: ["Сено", "Монеты", "Хлеб", "Лавр"], correct: "Сено", explanation: "Сено под белой скатертью напоминает о яслях, в которых родился Иисус." },
    { prompt: "Когда Польша вступила в Европейский союз?", options: ["1999", "2001", "2004", "2007"], correct: "2004", explanation: "Польша вступила в Европейский союз 1 мая 2004 года." },
  ],
  uk: [
    { prompt: "У якому році Мешко I прийняв хрещення?", options: ["966", "1000", "1025", "1410"], correct: "966", explanation: "966 рік вважають символічним початком польської державності." },
    { prompt: "Коли була ухвалена Конституція 3 травня?", options: ["1772", "1791", "1795", "1918"], correct: "1791", explanation: "Конституцію ухвалили 3 травня 1791 року — другою у світі та першою в Європі." },
    { prompt: "Що традиційно кладуть під білу скатертину на Вігілію?", options: ["Сіно", "Монети", "Хліб", "Лавр"], correct: "Сіно", explanation: "Сіно під скатертиною нагадує про ясла, в яких народився Ісус." },
    { prompt: "Коли Польща вступила до Європейського Союзу?", options: ["1999", "2001", "2004", "2007"], correct: "2004", explanation: "Польща вступила до Європейського Союзу 1 травня 2004 року." },
  ],
  be: [
    { prompt: "У якім годзе Мешка I прыняў хрышчэнне?", options: ["966", "1000", "1025", "1410"], correct: "966", explanation: "966 год лічыцца сімвалічным пачаткам польскай дзяржаўнасці." },
    { prompt: "Калі была прынята Канстытуцыя 3 мая?", options: ["1772", "1791", "1795", "1918"], correct: "1791", explanation: "Канстытуцыю прынялі 3 мая 1791 года — другой у свеце і першай у Еўропе." },
    { prompt: "Што традыцыйна кладуць пад белы абрус на Вігілію?", options: ["Сена", "Манеты", "Хлеб", "Лаўр"], correct: "Сена", explanation: "Сена пад абрусам нагадвае пра яслі, у якіх нарадзіўся Ісус." },
    { prompt: "Калі Польшча ўступіла ў Еўрапейскі саюз?", options: ["1999", "2001", "2004", "2007"], correct: "2004", explanation: "Польшча ўступіла ў Еўрапейскі саюз 1 мая 2004 года." },
  ],
  pl: [
    { prompt: "W którym roku Mieszko I przyjął chrzest?", options: ["966", "1000", "1025", "1410"], correct: "966", explanation: "Rok 966 uznaje się za symboliczny początek państwowości polskiej." },
    { prompt: "Kiedy uchwalono Konstytucję 3 maja?", options: ["1772", "1791", "1795", "1918"], correct: "1791", explanation: "Konstytucję uchwalono 3 maja 1791 roku — jako drugą na świecie i pierwszą w Europie." },
    { prompt: "Co tradycyjnie kładzie się pod biały obrus w Wigilię?", options: ["Siano", "Monety", "Chleb", "Laur"], correct: "Siano", explanation: "Siano pod obrusem przypomina o żłóbku, w którym urodził się Jezus." },
    { prompt: "Kiedy Polska wstąpiła do Unii Europejskiej?", options: ["1999", "2001", "2004", "2007"], correct: "2004", explanation: "Polska wstąpiła do Unii Europejskiej 1 maja 2004 roku." },
  ],
  en: [
    { prompt: "In which year was Mieszko I baptised?", options: ["966", "1000", "1025", "1410"], correct: "966", explanation: "The year 966 is treated as the symbolic beginning of Polish statehood." },
    { prompt: "When was the Constitution of 3 May adopted?", options: ["1772", "1791", "1795", "1918"], correct: "1791", explanation: "It was adopted on 3 May 1791 — the second constitution in the world and first in Europe." },
    { prompt: "What is traditionally placed under the white tablecloth on Christmas Eve?", options: ["Hay", "Coins", "Bread", "Laurel"], correct: "Hay", explanation: "Hay under the tablecloth recalls the manger in which Jesus was born." },
    { prompt: "When did Poland join the European Union?", options: ["1999", "2001", "2004", "2007"], correct: "2004", explanation: "Poland joined the European Union on 1 May 2004." },
  ],
};
