export type PaidExerciseKind = "choice" | "input" | "multi-select" | "match" | "order";

export type MatchPair = {
  id: string;
  left: string;
  right: string;
};

export type PaidLessonCard = {
  id: string;
  kind: PaidExerciseKind;
  prompt: string;
  instruction?: string;
  explanation: string;
  options?: readonly string[];
  correct?: string;
  acceptedAnswers?: readonly string[];
  correctOptions?: readonly string[];
  pairs?: readonly MatchPair[];
  tokens?: readonly string[];
  correctOrder?: readonly string[];
};

export type PaidLesson = {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  durationMinutes: number;
  status: "verified";
  source: readonly string[];
  cards: readonly PaidLessonCard[];
};

const historyNotes = "kultura polska/daty kartki.md";
const traditionsNotes = "kultura polska/kartki swieta.md";
const peopleNotes = "kultura polska/ludzi.md";
const goldenAgeSource = "https://zpe.gov.pl/a/zloty-wiek/Dyrh8hRg2";
const commonwealthCrisisSource = "https://zpe.gov.pl/a/w-cieniu-wiednia-kryzys-rzeczypospolitej-w-ii-polowie-xvii-wieku/D7Id79jsN";
const partitionsSource = "https://zpe.gov.pl/a/upadek-rzeczypospolitej-obojga-narodow/DbVINcjox";
const januaryUprisingSource = "https://muzhp.pl/wiedza-on-line/powstanie-styczniowe-2";
const secondRepublicSource = "https://zpe.gov.pl/a/wojna-polsko-bolszewicka/D1DLWsRy6";
const secondWorldWarSource = "https://zpe.gov.pl/a/ii-wojna-swiatowa---lekcja-powtorzeniowa/D3gP9ZxmZ";
const prlSource = "https://zpe.gov.pl/a/the-polish-peoples-republic---prl---revision-lesson/Dci2qG0Lx";
const modernPolandSource = "https://zpe.gov.pl/a/integracja-europejska-polska-w-strukturach-nato-i-ue/DOMlhGsLB";
const holidaysSource = "https://welcome.umw.edu.pl/swieta-narodowe";

export const paidLessons: readonly PaidLesson[] = [
  {
    id: "history-foundations",
    eyebrow: "Урок 1 · История",
    title: "От крещения Польши до Грюнвальда",
    summary: "Шесть заданий: даты, первый король, хронология и ключевые события Средневековья.",
    durationMinutes: 11,
    status: "verified",
    source: [
      historyNotes,
      "https://zpe.gov.pl/watek/LP190LTbYE/41/a/czas-katedr-i-klasztorow/DdNVLh6Yq",
    ],
    cards: [
      {
        id: "paid-history-baptism-966",
        kind: "choice",
        prompt: "В каком году Мешко I принял крещение?",
        options: ["966", "1000", "1025", "1410"],
        correct: "966",
        explanation: "Крещение Мешко I в 966 году считается символическим началом польской государственности.",
      },
      {
        id: "paid-history-first-king-input",
        kind: "order",
        prompt: "Собери полное имя первого короля Польши",
        instruction: "Выбери три жетона в правильном порядке. Среди вариантов есть ловушки.",
        tokens: ["Mieszko", "II", "Chrobry", "Śmiały", "Bolesław", "I"],
        correctOrder: ["Bolesław", "I", "Chrobry"],
        explanation: "Болеслав I Храбрый был коронован в 1025 году и считается первым королём Польши.",
      },
      {
        id: "paid-history-medieval-match",
        kind: "match",
        prompt: "Сопоставь событие и дату",
        instruction: "Сначала выбери событие слева, затем дату справа.",
        pairs: [
          { id: "baptism", left: "Крещение Польши", right: "966" },
          { id: "gniezno", left: "Гнезненский съезд", right: "1000" },
          { id: "grunwald", left: "Грюнвальдская битва", right: "1410" },
        ],
        explanation: "Эти три даты образуют базовый каркас ранней и средневековой истории Польши.",
      },
      {
        id: "paid-history-gniezno-multi",
        kind: "multi-select",
        prompt: "Что связано с Гнезненским съездом?",
        instruction: "Выбери все правильные варианты.",
        options: [
          "Встреча Болеслава Храброго и Оттона III",
          "Укрепление самостоятельной церковной организации",
          "Принятие Конституции 3 мая",
          "Победа над Тевтонским орденом",
        ],
        correctOptions: [
          "Встреча Болеслава Храброго и Оттона III",
          "Укрепление самостоятельной церковной организации",
        ],
        explanation: "В 1000 году Болеслав Храбрый встретился с Оттоном III; съезд укрепил международное положение и церковную структуру Польши.",
      },
      {
        id: "paid-history-medieval-order",
        kind: "order",
        prompt: "Расставь события от раннего к позднему",
        instruction: "Нажимай на жетоны в правильном порядке.",
        tokens: ["Грюнвальдская битва", "Крещение Польши", "Гнезненский съезд"],
        correctOrder: ["Крещение Польши", "Гнезненский съезд", "Грюнвальдская битва"],
        explanation: "Правильная последовательность: 966 → 1000 → 1410.",
      },
      {
        id: "paid-history-grunwald-1410",
        kind: "choice",
        prompt: "Когда произошла битва под Грюнвальдом?",
        options: ["15 июля 1410", "3 мая 1791", "11 ноября 1918", "1 сентября 1939"],
        correct: "15 июля 1410",
        explanation: "15 июля 1410 года польско-литовские силы победили войска Тевтонского ордена.",
      },
    ],
  },
  {
    id: "commonwealth-and-independence",
    eyebrow: "Урок 2 · Даты",
    title: "Конституция, разделы и независимость",
    summary: "Шесть заданий связывают разделы Речи Посполитой с восстановлением независимости.",
    durationMinutes: 12,
    status: "verified",
    source: [historyNotes, "https://www.sejm.gov.pl/prawo/konst/polski/kon1.htm"],
    cards: [
      {
        id: "paid-history-constitution-1791",
        kind: "choice",
        prompt: "Когда была принята Конституция 3 мая?",
        options: ["1772", "1791", "1795", "1918"],
        correct: "1791",
        explanation: "Конституцию Речи Посполитой приняли 3 мая 1791 года.",
      },
      {
        id: "paid-history-partitions-match",
        kind: "match",
        prompt: "Сопоставь раздел Речи Посполитой и год",
        pairs: [
          { id: "first", left: "Первый раздел", right: "1772" },
          { id: "second", left: "Второй раздел", right: "1793" },
          { id: "third", left: "Третий раздел", right: "1795" },
        ],
        explanation: "Разделы произошли в 1772, 1793 и 1795 годах; после третьего Польша исчезла с карты Европы.",
      },
      {
        id: "paid-history-independence-input",
        kind: "input",
        prompt: "Впиши дату восстановления независимости Польши",
        instruction: "Например: 11 ноября 1918.",
        acceptedAnswers: ["11 ноября 1918", "11.11.1918", "11-11-1918", "11 listopada 1918"],
        explanation: "11 ноября 1918 года отмечается как День независимости Польши.",
      },
      {
        id: "paid-history-partition-states-multi",
        kind: "multi-select",
        prompt: "Какие государства участвовали в разделах Речи Посполитой?",
        instruction: "Выбери три правильных ответа.",
        options: ["Россия", "Пруссия", "Австрия", "Франция", "Швеция"],
        correctOptions: ["Россия", "Пруссия", "Австрия"],
        explanation: "В разделах участвовали Российская империя, Пруссия и монархия Габсбургов.",
      },
      {
        id: "paid-history-modern-order",
        kind: "order",
        prompt: "Собери историческую последовательность",
        tokens: ["Независимость", "Третий раздел", "Конституция 3 мая", "Первый раздел"],
        correctOrder: ["Первый раздел", "Конституция 3 мая", "Третий раздел", "Независимость"],
        explanation: "1772 → 1791 → 1795 → 1918: раздел, попытка реформ, потеря государственности и её восстановление.",
      },
      {
        id: "paid-history-independence-1918",
        kind: "choice",
        prompt: "Какую дату отмечают как День независимости Польши?",
        options: ["11 ноября 1918", "12 марта 1999", "1 мая 2004", "21 декабря 2007"],
        correct: "11 ноября 1918",
        explanation: "11 ноября связано с восстановлением независимости и передачей военной власти Юзефу Пилсудскому.",
      },
    ],
  },
  {
    id: "polish-traditions",
    eyebrow: "Урок 3 · Культура",
    title: "Вигилия и пасхальные традиции",
    summary: "Шесть заданий на названия, символы и обычаи главных польских праздников.",
    durationMinutes: 11,
    status: "verified",
    source: [traditionsNotes, "https://nawa.gov.pl/images/Promocja-JP/Leksyka-z-kultura-B.-Maliszewski.pdf"],
    cards: [
      {
        id: "paid-traditions-wigilia-hay",
        kind: "choice",
        prompt: "Что традиционно кладут под белую скатерть на Вигилию?",
        options: ["Сено", "Монеты", "Лавровый лист", "Пшеницу"],
        correct: "Сено",
        explanation: "Сено под скатертью напоминает о яслях, в которых родился Иисус.",
      },
      {
        id: "paid-traditions-pasterka-input",
        kind: "input",
        prompt: "Как по-польски называется рождественская ночная месса?",
        acceptedAnswers: ["pasterka"],
        explanation: "Pasterka проходит в ночь с 24 на 25 декабря; во время службы поют колядки.",
      },
      {
        id: "paid-traditions-symbols-match",
        kind: "match",
        prompt: "Сопоставь символ и его значение",
        pairs: [
          { id: "hay", left: "Сено под скатертью", right: "Ясли в Вифлееме" },
          { id: "oplatek", left: "Opłatek", right: "Примирение и пожелания" },
          { id: "egg", left: "Пасхальное яйцо", right: "Новая жизнь" },
        ],
        explanation: "Праздничные предметы помогают объяснить смысл традиций, а не только перечислить их.",
      },
      {
        id: "paid-traditions-wigilia-multi",
        kind: "multi-select",
        prompt: "Выбери традиции польской Вигилии",
        instruction: "Правильных вариантов несколько.",
        options: ["Деление облаткой", "Сено под скатертью", "Дополнительное место за столом", "Фейерверк в полночь", "Święconka"],
        correctOptions: ["Деление облаткой", "Сено под скатертью", "Дополнительное место за столом"],
        explanation: "Облатка, сено и свободное место за столом относятся к распространённым обычаям Вигилии; święconka — пасхальная традиция.",
      },
      {
        id: "paid-traditions-holidays-match",
        kind: "match",
        prompt: "Соедини праздник и характерный обычай",
        pairs: [
          { id: "wigilia", left: "Wigilia", right: "Opłatek" },
          { id: "easter", left: "Wielkanoc", right: "Święconka" },
          { id: "corpus", left: "Boże Ciało", right: "Procesja" },
        ],
        explanation: "Opłatek связан с Вигилией, święconka — с Пасхой, а процессии особенно характерны для праздника Божьего Тела.",
      },
      {
        id: "paid-traditions-easter-egg",
        kind: "choice",
        prompt: "Что символизирует яйцо в пасхальной корзине?",
        options: ["Победу жизни над смертью", "Только достаток", "Конец зимы", "Дружбу"],
        correct: "Победу жизни над смертью",
        explanation: "Писанка и яйцо символизируют новую жизнь и победу жизни над смертью.",
      },
    ],
  },
  {
    id: "jagiellonian-golden-age",
    eyebrow: "Урок 4 · История",
    title: "Ягеллоны и золотой век",
    summary: "Шесть заданий связывают польско-литовские унии, ренессанс и главные события XVI века.",
    durationMinutes: 13,
    status: "verified",
    source: [historyNotes, goldenAgeSource],
    cards: [
      { id: "paid-golden-age-prussian-homage", kind: "choice", prompt: "В каком году состоялся Прусский оммаж?", options: ["1410", "1525", "1543", "1569"], correct: "1525", explanation: "10 апреля 1525 года Альбрехт Гогенцоллерн принёс вассальную присягу королю Сигизмунду I Старому." },
      {
        id: "paid-golden-age-people-match", kind: "match", prompt: "Сопоставь человека и событие",
        pairs: [
          { id: "jadwiga", left: "Ядвига Анжуйская", right: "Коронация в 1384 году" },
          { id: "copernicus", left: "Николай Коперник", right: "Гелиоцентрический труд 1543 года" },
          { id: "sigismund", left: "Сигизмунд II Август", right: "Люблинская уния" },
        ],
        explanation: "Эти личности связывают начало династической унии, польский Ренессанс и создание Речи Посполитой Обоих Народов.",
      },
      { id: "paid-golden-age-lublin-input", kind: "input", prompt: "Впиши год заключения Люблинской унии", acceptedAnswers: ["1569", "1569 год", "1569 rok", "1569 r."], explanation: "Люблинская уния была заключена в 1569 году и создала Речь Посполитую Обоих Народов." },
      {
        id: "paid-golden-age-lublin-multi", kind: "multi-select", prompt: "Что относится к Люблинской унии?", instruction: "Выбери все правильные варианты.",
        options: ["Объединила Корону Польскую и Великое княжество Литовское", "Создала Речь Посполитую Обоих Народов", "Была заключена в 1569 году", "Завершила шведский потоп", "Отменила монархию"],
        correctOptions: ["Объединила Корону Польскую и Великое княжество Литовское", "Создала Речь Посполитую Обоих Народов", "Была заключена в 1569 году"],
        explanation: "Уния 1569 года объединила Корону и Великое княжество Литовское в общее государство при сохранении части отдельных институтов.",
      },
      { id: "paid-golden-age-order", kind: "order", prompt: "Расставь события от раннего к позднему", tokens: ["Люблинская уния", "Кревская уния", "Прусский оммаж", "Грюнвальдская битва"], correctOrder: ["Кревская уния", "Грюнвальдская битва", "Прусский оммаж", "Люблинская уния"], explanation: "1385 → 1410 → 1525 → 1569: от Кревской унии до общего польско-литовского государства." },
      { id: "paid-golden-age-copernicus", kind: "choice", prompt: "С каким учёным связан «коперниканский переворот»?", options: ["Николай Коперник", "Ян Длугош", "Адам Мицкевич", "Мария Склодовская-Кюри"], correct: "Николай Коперник", explanation: "В 1543 году был опубликован труд Коперника «Об обращениях небесных сфер», изменивший представление о строении мира." },
    ],
  },
  {
    id: "wars-and-commonwealth-crisis",
    eyebrow: "Урок 5 · История",
    title: "Войны, потоп и кризис Речи Посполитой",
    summary: "Шесть заданий о войнах XVII века, liberum veto и победе Яна III Собеского под Веной.",
    durationMinutes: 13,
    status: "verified",
    source: [historyNotes, commonwealthCrisisSource],
    cards: [
      { id: "paid-crisis-liberum-veto", kind: "choice", prompt: "Какая парламентская практика была впервые применена в 1652 году?", options: ["Liberum veto", "Вольная элекция", "Конфедерация", "Посполитое рушение"], correct: "Liberum veto", explanation: "Liberum veto позволяло одному послу сорвать заседание сейма и отменить принятые на нём решения." },
      {
        id: "paid-crisis-events-match", kind: "match", prompt: "Сопоставь событие и дату",
        pairs: [
          { id: "khmelnytsky", left: "Начало восстания Хмельницкого", right: "1648" },
          { id: "deluge", left: "Начало шведского потопа", right: "1655" },
          { id: "vienna", left: "Венская битва", right: "1683" },
        ],
        explanation: "1648, 1655 и 1683 годы отмечают три разных этапа военных испытаний Речи Посполитой XVII века.",
      },
      { id: "paid-crisis-vienna-input", kind: "input", prompt: "Впиши год Венской битвы", acceptedAnswers: ["1683", "1683 год", "1683 rok", "1683 r."], explanation: "12 сентября 1683 года союзные войска под командованием Яна III Собеского разгромили османскую армию под Веной." },
      {
        id: "paid-crisis-deluge-multi", kind: "multi-select", prompt: "Какие утверждения описывают шведский потоп?", instruction: "Выбери все правильные варианты.",
        options: ["Начался в 1655 году", "Был вторжением Швеции", "Связан с обороной Ясной Горы", "Закончился Люблинской унией", "Произошёл после Венской битвы"],
        correctOptions: ["Начался в 1655 году", "Был вторжением Швеции", "Связан с обороной Ясной Горы"],
        explanation: "Шведское вторжение 1655–1660 годов стало тяжёлым ударом для страны; оборона Ясной Горы стала одним из его символов.",
      },
      { id: "paid-crisis-order", kind: "order", prompt: "Восстанови хронологию XVII века", tokens: ["Венская битва", "Liberum veto", "Восстание Хмельницкого", "Шведский потоп"], correctOrder: ["Восстание Хмельницкого", "Liberum veto", "Шведский потоп", "Венская битва"], explanation: "1648 → 1652 → 1655 → 1683: восстание, политический кризис, шведское вторжение и победа под Веной." },
      { id: "paid-crisis-sobieski", kind: "choice", prompt: "Кто командовал союзными силами в Венской битве?", options: ["Ян III Собеский", "Стефан Чарнецкий", "Сигизмунд III Ваза", "Станислав Август Понятовский"], correct: "Ян III Собеский", explanation: "Польский король Ян III Собеский возглавил союзные силы, пришедшие на помощь осаждённой Вене." },
    ],
  },
  {
    id: "partitions-and-uprisings",
    eyebrow: "Урок 6 · История",
    title: "Разделы и национальные восстания",
    summary: "Шесть заданий о потере государственности и главных попытках вернуть независимость в XIX веке.",
    durationMinutes: 13,
    status: "verified",
    source: [historyNotes, partitionsSource, januaryUprisingSource],
    cards: [
      { id: "paid-uprisings-first-partition", kind: "choice", prompt: "В каком году произошёл первый раздел Речи Посполитой?", options: ["1764", "1772", "1791", "1795"], correct: "1772", explanation: "Первый раздел произошёл в 1772 году; в нём участвовали Россия, Пруссия и Австрия." },
      {
        id: "paid-uprisings-partitions-match", kind: "match", prompt: "Сопоставь раздел и год",
        pairs: [
          { id: "partition-one", left: "Первый раздел", right: "1772" },
          { id: "partition-two", left: "Второй раздел", right: "1793" },
          { id: "partition-three", left: "Третий раздел", right: "1795" },
        ],
        explanation: "После третьего раздела 1795 года Речь Посполитая исчезла с политической карты Европы.",
      },
      { id: "paid-uprisings-january-input", kind: "input", prompt: "Впиши дату начала Январского восстания", instruction: "Можно ответить по-русски или по-польски.", acceptedAnswers: ["22 января 1863", "22.01.1863", "22-01-1863", "22 stycznia 1863"], explanation: "Январское восстание началось 22 января 1863 года и стало самым продолжительным польским восстанием XIX века." },
      {
        id: "paid-uprisings-second-partition-multi", kind: "multi-select", prompt: "Какие государства участвовали во втором разделе 1793 года?", instruction: "Выбери два государства.",
        options: ["Россия", "Пруссия", "Австрия", "Франция", "Швеция"], correctOptions: ["Россия", "Пруссия"],
        explanation: "Во втором разделе участвовали Россия и Пруссия; Австрия в нём не участвовала.",
      },
      { id: "paid-uprisings-order", kind: "order", prompt: "Расставь события XIX века по времени", tokens: ["Январское восстание", "Варшавское княжество", "Ноябрьское восстание"], correctOrder: ["Варшавское княжество", "Ноябрьское восстание", "Январское восстание"], explanation: "1807 → 1830 → 1863: Варшавское княжество, Ноябрьское и Январское восстания." },
      { id: "paid-uprisings-november", kind: "choice", prompt: "Когда началось Ноябрьское восстание?", options: ["В ночь с 29 на 30 ноября 1830", "22 января 1863", "3 мая 1791", "11 ноября 1918"], correct: "В ночь с 29 на 30 ноября 1830", explanation: "Восстание началось в Варшаве в ночь с 29 на 30 ноября 1830 года выступлением подхорунжих." },
    ],
  },
  {
    id: "independence-and-second-republic",
    eyebrow: "Урок 7 · XX век",
    title: "Независимость и Вторая Речь Посполитая",
    summary: "Шесть заданий о восстановлении государства, борьбе за границы и войне с большевиками.",
    durationMinutes: 12,
    status: "verified",
    source: [historyNotes, secondRepublicSource],
    cards: [
      { id: "paid-second-republic-independence", kind: "choice", prompt: "Какую дату считают символической датой восстановления независимости Польши?", options: ["11 ноября 1918", "15 августа 1920", "18 марта 1921", "1 сентября 1939"], correct: "11 ноября 1918", explanation: "11 ноября 1918 года Юзеф Пилсудский получил военную власть; этот день стал символической датой восстановления независимости." },
      {
        id: "paid-second-republic-events-match", kind: "match", prompt: "Сопоставь событие и дату",
        pairs: [
          { id: "independence", left: "Восстановление независимости", right: "1918" },
          { id: "warsaw", left: "Варшавская битва", right: "1920" },
          { id: "riga", left: "Рижский мир", right: "1921" },
        ],
        explanation: "1918–1921 годы охватывают восстановление государства и ключевой этап формирования его восточной границы.",
      },
      { id: "paid-second-republic-warsaw-input", kind: "input", prompt: "Впиши год Варшавской битвы", acceptedAnswers: ["1920", "1920 год", "1920 rok", "1920 r."], explanation: "Варшавская битва произошла в августе 1920 года и стала решающим столкновением польско-большевистской войны." },
      {
        id: "paid-second-republic-independence-multi", kind: "multi-select", prompt: "Что верно о восстановлении Польши в 1918 году?", instruction: "Выбери все правильные варианты.",
        options: ["Юзеф Пилсудский получил военную власть", "11 ноября стало государственным праздником", "Границы были окончательно установлены за один день", "Событие произошло после Первой мировой войны", "Польша сразу вступила в НАТО"],
        correctOptions: ["Юзеф Пилсудский получил военную власть", "11 ноября стало государственным праздником", "Событие произошло после Первой мировой войны"],
        explanation: "Независимость была восстановлена после Первой мировой войны, но борьба за границы продолжалась ещё несколько лет.",
      },
      { id: "paid-second-republic-order", kind: "order", prompt: "Восстанови последовательность событий", tokens: ["Рижский мир", "Начало Первой мировой войны", "Варшавская битва", "Восстановление независимости"], correctOrder: ["Начало Первой мировой войны", "Восстановление независимости", "Варшавская битва", "Рижский мир"], explanation: "1914 → 1918 → 1920 → 1921: война, независимость, Варшавская битва и мирный договор в Риге." },
      { id: "paid-second-republic-riga", kind: "choice", prompt: "Какой договор завершил польско-большевистскую войну?", options: ["Рижский мир", "Версальский договор", "Люблинская уния", "Венский конгресс"], correct: "Рижский мир", explanation: "Рижский мир был подписан 18 марта 1921 года и завершил польско-большевистскую войну." },
    ],
  },
  {
    id: "second-world-war",
    eyebrow: "Урок 8 · XX век",
    title: "Польша во Второй мировой войне",
    summary: "Шесть заданий о двух оккупациях, сопротивлении, памяти о жертвах и польских военных формированиях.",
    durationMinutes: 14,
    status: "verified",
    source: [historyNotes, secondWorldWarSource],
    cards: [
      { id: "paid-ww2-pact", kind: "choice", prompt: "Что было подписано 23 августа 1939 года?", options: ["Пакт Молотова — Риббентропа", "Рижский мир", "Варшавский договор", "Атлантическая хартия"], correct: "Пакт Молотова — Риббентропа", explanation: "Германия и СССР подписали пакт о ненападении с секретным протоколом о разделе сфер влияния." },
      {
        id: "paid-ww2-occupation-match", kind: "match", prompt: "Сопоставь событие и дату",
        pairs: [
          { id: "germany", left: "Нападение Германии на Польшу", right: "1 сентября 1939" },
          { id: "ussr", left: "Вторжение СССР в Польшу", right: "17 сентября 1939" },
          { id: "katyn", left: "Катынское преступление", right: "1940" },
        ],
        explanation: "Польша оказалась под ударами двух держав в сентябре 1939 года; весной 1940 года НКВД совершил Катынское преступление.",
      },
      { id: "paid-ww2-warsaw-input", kind: "input", prompt: "Впиши дату начала Варшавского восстания", acceptedAnswers: ["1 августа 1944", "01.08.1944", "1.08.1944", "1 sierpnia 1944"], explanation: "Варшавское восстание началось 1 августа 1944 года в 17:00 — в «час W»." },
      {
        id: "paid-ww2-1944-multi", kind: "multi-select", prompt: "Какие события произошли в 1944 году?", instruction: "Выбери все правильные варианты.",
        options: ["Польские войска взяли Монте-Кассино", "Началось Варшавское восстание", "Началось восстание в Варшавском гетто", "Был подписан пакт Молотова — Риббентропа", "Закончилась война в Европе"],
        correctOptions: ["Польские войска взяли Монте-Кассино", "Началось Варшавское восстание"],
        explanation: "II Польский корпус участвовал в победе под Монте-Кассино в мае 1944 года, а Варшавское восстание началось 1 августа." },
      { id: "paid-ww2-order", kind: "order", prompt: "Расставь события войны по времени", tokens: ["Варшавское восстание", "Вторжение СССР", "Восстание в Варшавском гетто", "Нападение Германии"], correctOrder: ["Нападение Германии", "Вторжение СССР", "Восстание в Варшавском гетто", "Варшавское восстание"], explanation: "1 сентября 1939 → 17 сентября 1939 → 19 апреля 1943 → 1 августа 1944." },
      { id: "paid-ww2-daffodil", kind: "choice", prompt: "Какой цветок стал символом памяти о восстании в Варшавском гетто?", options: ["Жёлтый нарцисс", "Красный мак", "Белая роза", "Хризантема"], correct: "Жёлтый нарцисс", explanation: "Жёлтый нарцисс связан с памятью о восстании в Варшавском гетто, начавшемся 19 апреля 1943 года." },
    ],
  },
  {
    id: "prl-and-solidarity",
    eyebrow: "Урок 9 · XX век",
    title: "ПНР, «Солидарность» и круглый стол",
    summary: "Шесть заданий о протестах против коммунистической власти и переходе к демократическим изменениям.",
    durationMinutes: 13,
    status: "verified",
    source: [historyNotes, prlSource],
    cards: [
      { id: "paid-prl-pope", kind: "choice", prompt: "Когда Кароль Войтыла был избран папой Иоанном Павлом II?", options: ["16 октября 1978", "31 августа 1980", "13 декабря 1981", "4 июня 1989"], correct: "16 октября 1978", explanation: "Краковский кардинал Кароль Войтыла был избран папой 16 октября 1978 года." },
      {
        id: "paid-prl-events-match", kind: "match", prompt: "Сопоставь событие и год",
        pairs: [
          { id: "poznan", left: "Познанский июнь", right: "1956" },
          { id: "solidarity", left: "Создание «Солидарности»", right: "1980" },
          { id: "martial-law", left: "Введение военного положения", right: "1981" },
        ],
        explanation: "1956, 1980 и 1981 годы показывают рост общественного сопротивления и реакцию коммунистической власти.",
      },
      { id: "paid-prl-martial-law-input", kind: "input", prompt: "Впиши дату введения военного положения", acceptedAnswers: ["13 декабря 1981", "13.12.1981", "13-12-1981", "13 grudnia 1981"], explanation: "Военное положение было введено генералом Войцехом Ярузельским 13 декабря 1981 года." },
      {
        id: "paid-prl-solidarity-multi", kind: "multi-select", prompt: "Что связано с августовскими соглашениями 1980 года?", instruction: "Выбери все правильные варианты.",
        options: ["Согласие на независимые профсоюзы", "Создание массового движения «Солидарность»", "21 требование бастующих", "Вступление Польши в ЕС", "Отмена Конституции"],
        correctOptions: ["Согласие на независимые профсоюзы", "Создание массового движения «Солидарность»", "21 требование бастующих"],
        explanation: "Августовские соглашения открыли путь к регистрации независимого профсоюза «Солидарность»." },
      { id: "paid-prl-order", kind: "order", prompt: "Расставь события ПНР по времени", tokens: ["Круглый стол", "Избрание Иоанна Павла II", "Познанский июнь", "Создание «Солидарности»", "Военное положение"], correctOrder: ["Познанский июнь", "Избрание Иоанна Павла II", "Создание «Солидарности»", "Военное положение", "Круглый стол"], explanation: "1956 → 1978 → 1980 → 1981 → 1989: от протестов в Познани к переговорам круглого стола." },
      { id: "paid-prl-round-table", kind: "choice", prompt: "Какие переговоры открыли путь к системным изменениям в 1989 году?", options: ["Круглый стол", "Венский конгресс", "Ялтинская конференция", "Люблинский сейм"], correct: "Круглый стол", explanation: "Переговоры власти и оппозиции за круглым столом проходили с февраля по апрель 1989 года и привели к частично свободным выборам." },
    ],
  },
  {
    id: "modern-poland-europe",
    eyebrow: "Урок 10 · Современность",
    title: "Польша в НАТО, ЕС и Шенгене",
    summary: "Шесть заданий о Конституции 1997 года и ключевых шагах европейской и евроатлантической интеграции.",
    durationMinutes: 10,
    status: "verified",
    source: [historyNotes, modernPolandSource, "https://www.gov.pl/web/obrona-narodowa/20-lat-polski-w-nato2"],
    cards: [
      { id: "paid-modern-constitution", kind: "choice", prompt: "Когда была принята действующая Конституция Республики Польша?", options: ["2 апреля 1997", "12 марта 1999", "1 мая 2004", "21 декабря 2007"], correct: "2 апреля 1997", explanation: "Национальное собрание приняло Конституцию 2 апреля 1997 года; затем её одобрили на референдуме." },
      {
        id: "paid-modern-integration-match", kind: "match", prompt: "Сопоставь этап интеграции и дату",
        pairs: [
          { id: "nato", left: "Вступление в НАТО", right: "12 марта 1999" },
          { id: "eu", left: "Вступление в Европейский союз", right: "1 мая 2004" },
          { id: "schengen", left: "Вступление в Шенгенскую зону", right: "21 декабря 2007" },
        ],
        explanation: "Польша вступила в НАТО в 1999 году, в ЕС — в 2004-м, а в Шенгенскую зону — в 2007-м." },
      { id: "paid-modern-eu-input", kind: "input", prompt: "Впиши дату вступления Польши в Европейский союз", acceptedAnswers: ["1 мая 2004", "01.05.2004", "1.05.2004", "1 maja 2004"], explanation: "Польша стала членом Европейского союза 1 мая 2004 года." },
      {
        id: "paid-modern-milestones-multi", kind: "multi-select", prompt: "Какие события произошли после принятия Конституции 1997 года?", instruction: "Выбери все правильные варианты.",
        options: ["Вступление в НАТО", "Вступление в ЕС", "Вступление в Шенгенскую зону", "Люблинская уния", "Третий раздел Польши"],
        correctOptions: ["Вступление в НАТО", "Вступление в ЕС", "Вступление в Шенгенскую зону"],
        explanation: "Все три интеграционных этапа произошли после принятия Конституции 1997 года." },
      { id: "paid-modern-order", kind: "order", prompt: "Расставь события современной Польши", tokens: ["Вступление в ЕС", "Конституция", "Шенгенская зона", "Вступление в НАТО"], correctOrder: ["Конституция", "Вступление в НАТО", "Вступление в ЕС", "Шенгенская зона"], explanation: "1997 → 1999 → 2004 → 2007: Конституция, НАТО, ЕС и Шенген." },
      { id: "paid-modern-nato-summit", kind: "choice", prompt: "Какое международное событие прошло в Варшаве в 2016 году?", options: ["Саммит НАТО", "Саммит G7", "Подписание Шенгенского соглашения", "Вступление Польши в ЕС"], correct: "Саммит НАТО", explanation: "В июле 2016 года Варшава принимала саммит НАТО." },
    ],
  },
  {
    id: "polish-calendar",
    eyebrow: "Урок 11 · Культура",
    title: "Польский календарь: даты, праздники и обычаи",
    summary: "Шесть заданий помогают ориентироваться в государственных праздниках и живых сезонных традициях.",
    durationMinutes: 14,
    status: "verified",
    source: [traditionsNotes, holidaysSource],
    cards: [
      {
        id: "paid-calendar-national-days-match", kind: "match", prompt: "Сопоставь дату и праздник",
        pairs: [
          { id: "flag", left: "2 мая", right: "День флага Республики Польша" },
          { id: "constitution", left: "3 мая", right: "Праздник Конституции 3 мая" },
          { id: "independence-day", left: "11 ноября", right: "Национальный день независимости" },
        ],
        explanation: "Три даты образуют важную часть государственного календаря: День флага, Конституция 3 мая и восстановление независимости.",
      },
      { id: "paid-calendar-all-saints-input", kind: "input", prompt: "Впиши дату Дня всех святых", acceptedAnswers: ["1 ноября", "01.11", "1.11", "1 listopada"], explanation: "1 ноября в Польше посещают кладбища, зажигают лампадки и вспоминают умерших." },
      {
        id: "paid-calendar-august-multi", kind: "multi-select", prompt: "Какие два праздника отмечают 15 августа?", instruction: "Выбери два правильных ответа.",
        options: ["День Войска Польского", "Успение Пресвятой Девы Марии", "День флага", "День независимости", "Божье Тело"],
        correctOptions: ["День Войска Польского", "Успение Пресвятой Девы Марии"],
        explanation: "15 августа совпадают государственный День Войска Польского и католический праздник Успения, также называемый Matki Boskiej Zielnej.",
      },
      { id: "paid-calendar-year-order", kind: "order", prompt: "Расставь памятные даты в течение года", tokens: ["11 ноября", "1 августа", "2 мая", "1 марта"], correctOrder: ["1 марта", "2 мая", "1 августа", "11 ноября"], explanation: "1 марта → 2 мая → 1 августа → 11 ноября: память о проклятых солдатах, День флага, память о Варшавском восстании и День независимости." },
      {
        id: "paid-calendar-customs-match", kind: "match", prompt: "Сопоставь обычай и праздник",
        pairs: [
          { id: "andrzejki", left: "Andrzejki", right: "Вечер гаданий" },
          { id: "fat-thursday", left: "Tłusty Czwartek", right: "Пончики и хворост" },
          { id: "spring", left: "Первый день весны", right: "Топление Маржанны" },
        ],
        explanation: "Эти обычаи показывают светскую и народную часть польского календаря, а не только официальные выходные.",
      },
      { id: "paid-calendar-corpus-christi", kind: "choice", prompt: "Что особенно характерно для праздника Божьего Тела в Польше?", options: ["Уличные религиозные процессии", "Гадание на воске", "Топление Маржанны", "Деление облаткой"], correct: "Уличные религиозные процессии", explanation: "Boże Ciało — подвижный католический праздник, для которого характерны торжественные процессии по улицам." },
    ],
  },
  {
    id: "notable-polish-people",
    eyebrow: "Урок 12 · Люди и культура",
    title: "Люди, которыми Польша известна миру",
    summary: "Шесть заданий о науке, музыке, литературе, общественном движении и современном альпинизме.",
    durationMinutes: 15,
    status: "verified",
    source: [
      peopleNotes,
      "http://copernicus.torun.pl/en/biography/1491-1495/2",
      "https://www.chopin.pl/biography_chopin.en.html",
      "https://www.nobelprize.org/prizes/physics/1903/marie-curie/biographical",
      "https://www.nobelprize.org/prizes/peace/1983/walesa/facts",
      "https://www.nobelprize.org/prizes/literature/2018/tokarczuk/facts",
      "https://www.redbull.com/us-en/andrzej-bargiel-mount-everest",
    ],
    cards: [
      {
        id: "paid-people-achievements-match", kind: "match", prompt: "Сопоставь человека и область, с которой он связан",
        pairs: [
          { id: "copernicus-person", left: "Николай Коперник", right: "Астрономия" },
          { id: "chopin-person", left: "Фридерик Шопен", right: "Музыка" },
          { id: "curie-person", left: "Мария Склодовская-Кюри", right: "Физика и химия" },
        ],
        explanation: "Коперник изменил модель мира, Шопен стал одним из главных польских композиторов, а Склодовская-Кюри получила Нобелевские премии по двум наукам.",
      },
      { id: "paid-people-curie", kind: "choice", prompt: "Кто получил Нобелевские премии и по физике, и по химии?", options: ["Мария Склодовская-Кюри", "Ольга Токарчук", "Фридерик Шопен", "Лех Валенса"], correct: "Мария Склодовская-Кюри", explanation: "Мария Склодовская-Кюри получила Нобелевскую премию по физике в 1903 году и по химии в 1911-м." },
      { id: "paid-people-tokarczuk-input", kind: "input", prompt: "Кто получил Нобелевскую премию по литературе за 2018 год?", acceptedAnswers: ["Ольга Токарчук", "Olga Tokarczuk", "Токарчук"], explanation: "Польская писательница Ольга Токарчук стала лауреатом Нобелевской премии по литературе за 2018 год." },
      {
        id: "paid-people-nobel-multi", kind: "multi-select", prompt: "Кто из этих людей является нобелевским лауреатом?", instruction: "Выбери все правильные варианты.",
        options: ["Мария Склодовская-Кюри", "Лех Валенса", "Ольга Токарчук", "Фридерик Шопен", "Николай Коперник"],
        correctOptions: ["Мария Склодовская-Кюри", "Лех Валенса", "Ольга Токарчук"],
        explanation: "Склодовская-Кюри получила две научные премии, Валенса — премию мира 1983 года, Токарчук — литературную премию за 2018 год." },
      { id: "paid-people-order", kind: "order", prompt: "Расставь людей по году рождения", tokens: ["Анджей Баргель", "Мария Склодовская-Кюри", "Николай Коперник", "Ольга Токарчук", "Фридерик Шопен", "Лех Валенса"], correctOrder: ["Николай Коперник", "Фридерик Шопен", "Мария Склодовская-Кюри", "Лех Валенса", "Ольга Токарчук", "Анджей Баргель"], explanation: "1473 → 1810 → 1867 → 1943 → 1962 → 1988: шесть эпох польской науки, искусства и общественной жизни." },
      { id: "paid-people-bargiel", kind: "choice", prompt: "Какое достижение Анджея Баргеля вошло в историю в 2018 году?", options: ["Первый полный спуск на лыжах с вершины K2", "Первое зимнее восхождение на Эверест", "Победа на Олимпиаде", "Первый полёт над Татрами"], correct: "Первый полный спуск на лыжах с вершины K2", explanation: "В июле 2018 года Анджей Баргель совершил первый полный лыжный спуск с вершины K2 до базового лагеря." },
    ],
  },
];
