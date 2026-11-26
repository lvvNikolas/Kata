// ============================================================
// projects.js — единый источник правды по проектам студии
// ============================================================
// Раньше список проектов жил прямо внутри Portfolio.js. Теперь он
// вынесен сюда, потому что эти данные нужны сразу в нескольких местах:
//
//   - components/Portfolio.js  — карточки на главной
//   - work/[slug]/page.js      — страницы кейсов
//   - components/CommandPalette.js — поиск по ⌘K
//   - sitemap.js               — список URL для поисковиков
//   - work/[slug]/opengraph-image.js — картинки для соцсетей
//
// ------------------------------------------------------------
// ВАЖНО ПРО ЦИФРЫ
// ------------------------------------------------------------
// Поле `results` намеренно оставлено пустым у всех проектов.
// Придумывать метрики («retention +40%») нельзя — это публичные
// заявления о работе с клиентами. Заполни реальными данными,
// когда они будут под рукой. Формат:
//
//   results: [
//     { value: '4.8★', label: 'App Store rating' },
//     { value: '120k', label: 'Downloads in year one' },
//   ]
//
// Блок «Results» на странице кейса не отрисуется, пока массив пуст.
// ============================================================

// ------------------------------------------------------------
// Типы
// ------------------------------------------------------------
// Платформа — объединение строковых литералов, а не string:
// опечатка 'ios '/'iOS' становится ошибкой сборки, а компоненты
// могут исчерпывающе разобрать все варианты в switch.
// ------------------------------------------------------------
export type Platform = 'ios' | 'android';

/** Одна измеримая цифра на странице кейса (раздел «Results»). */
export type ProjectResult = {
  /** Само значение, уже с единицей измерения: '4.8★', '120k'. */
  value: string;
  /** Что эта цифра означает: 'App Store rating'. */
  label: string;
};

export type Project = {
  /** Часть URL страницы кейса: /work/<slug>. Обязан быть уникальным. */
  slug: string;
  name: string;
  category: string;
  description: string;
  /** CSS-градиент для карточки. */
  gradient: string;
  /** Один цвет проекта — для рамок, подсветки, точек. */
  accent: string;
  /** Эмодзи вместо иконки: не требует ассета и работает в любой теме. */
  icon: string;
  platforms: Platform[];
  /**
   * Сколько приложений выпущено в рамках этой записи.
   *
   * Почти всегда одно, и тогда поле не указывается. Исключение —
   * записи-семейства вроде «10+ Android Utility Apps»: там одна
   * карточка портфолио стоит за десятком приложений в сторе.
   * Поле нужно, чтобы считать выпущенное честно: без него
   * статистика в data/stats.ts занижала бы результат в разы.
   */
  appCount?: number;
  appStore?: string;
  playStore?: string;
  /** Отдельная политика конфиденциальности, если у приложения своя. */
  privacyPath?: string;
  year: string;
  /** Что именно делала студия в проекте. */
  role: string[];
  overview: string;
  challenge: string;
  solution: string;
  stack: string[];
  results: ProjectResult[];
};

export const projects: Project[] = [
  {
    slug: 'lungs-test-exercise',
    name: 'Lungs Test Exercise',
    category: 'Health & Fitness',
    description:
      'Breathing exercises with advanced lung capacity tracking and guided training programs.',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    accent: '#6366f1',
    icon: '🫁',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=lungs+test+exercise',
    playStore: 'https://play.google.com/store/search?q=lungs+test+exercise&c=apps',
    year: '2023',
    role: ['Product design', 'iOS', 'Android'],
    overview:
      'A guided breathing trainer that measures lung capacity over time and turns the results into a structured training programme.',
    challenge:
      'Breathing exercises are hard to keep up with because progress is invisible — users cannot feel week-to-week improvement, so they drop off early.',
    solution:
      'We built a measurement flow that turns each session into a comparable number, then wrapped it in a programme that adapts difficulty to the trend. Sessions are short, fully offline, and readable at a glance.',
    stack: ['Flutter', 'SQLite', 'Firebase Analytics'],
    results: [],
  },
  {
    slug: 'engineering-iq-test',
    name: 'Engineering IQ Test',
    category: 'Education',
    description:
      'Adaptive IQ assessment designed specifically for engineering disciplines and professionals.',
    gradient: 'linear-gradient(135deg, #22d3ee 0%, #0ea5e9 100%)',
    accent: '#22d3ee',
    icon: '🧠',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=engineering+iq+test',
    playStore: 'https://play.google.com/store/search?q=engineering+iq+test&c=apps',
    // Дополнительная юридическая страница именно для этого приложения.
    privacyPath: '/engineering-iq-privacy',
    year: '2024',
    role: ['Product design', 'iOS', 'Android', 'Backend'],
    overview:
      'An adaptive assessment that calibrates question difficulty to the candidate in real time, built around engineering reasoning rather than general knowledge.',
    challenge:
      'Fixed-length tests waste a strong candidate’s time and overwhelm a weaker one. The result is a noisy score and a high abandon rate mid-test.',
    solution:
      'Each answer updates an ability estimate, and the next question is drawn from the band that carries the most information about that estimate. Most sessions converge in far fewer questions than a fixed test would need.',
    stack: ['Flutter', 'Node.js', 'PostgreSQL'],
    results: [],
  },
  {
    slug: 'math-game',
    name: 'Math Game',
    category: 'Education',
    description:
      'Gamified mathematics learning platform making math fun for all ages and skill levels.',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    accent: '#f59e0b',
    icon: '🔢',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=math+game+kata',
    playStore: 'https://play.google.com/store/search?q=math+game+kata&c=apps',
    year: '2022',
    role: ['Product design', 'iOS', 'Android'],
    overview:
      'A mental-arithmetic trainer built as a game loop: short rounds, immediate feedback, and difficulty that follows the player.',
    challenge:
      'Educational apps for children lose players the moment they feel like homework. The pacing has to reward speed without punishing mistakes.',
    solution:
      'Rounds last under a minute and always end on a success beat. Difficulty moves in small steps tied to streaks, so the game stays inside the zone where the player is stretched but not stuck.',
    stack: ['Flutter', 'Rive', 'Firebase'],
    results: [],
  },
  {
    slug: 'six-pack-in-30-days',
    name: 'Six Pack in 30 Days',
    category: 'Health & Fitness',
    description:
      'Structured 30-day core workout program with daily progress tracking and expert tips.',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    accent: '#10b981',
    icon: '💪',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=six+pack+30+days',
    playStore: 'https://play.google.com/store/search?q=six+pack+30+days&c=apps',
    year: '2021',
    role: ['Product design', 'iOS', 'Android'],
    overview:
      'A fixed 30-day core programme with a single daily session, designed so that the whole commitment is visible from day one.',
    challenge:
      'Open-ended fitness apps ask users to plan their own training. Most never build the habit because there is no obvious next action.',
    solution:
      'One workout per day, no configuration, and a calendar that shows the entire month at once. Rest days are part of the plan rather than gaps, which keeps the streak psychologically intact.',
    stack: ['Kotlin', 'Swift', 'Room'],
    results: [],
  },
  {
    slug: 'old-school-repbook',
    name: 'Old School Repbook',
    category: 'Health & Fitness',
    description:
      'Personalized push-up training with form guidance and performance analytics.',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
    accent: '#8b5cf6',
    icon: '🏋️',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=old+school+repbook',
    playStore: 'https://play.google.com/store/search?q=old+school+repbook&c=apps',
    privacyPath: '/old-school-repbook-privacy',
    year: '2022',
    role: ['Product design', 'iOS', 'Android'],
    overview:
      'A progressive push-up trainer that starts from a self-assessed baseline and builds volume week by week.',
    challenge:
      'Generic rep schemes either start too hard or plateau within days, because they ignore where the user actually is on day one.',
    solution:
      'A short baseline test sets the starting volume, and every subsequent week is derived from measured performance rather than a fixed table. Counting runs hands-free so the phone can stay on the floor.',
    stack: ['Flutter', 'Sensors API', 'Firebase'],
    results: [],
  },
  {
    slug: 'legs-workout-4-week',
    name: 'Legs Workout — 4 Week',
    category: 'Health & Fitness',
    description:
      '4-week progressive leg training with video instructions and smart scheduling.',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    accent: '#ec4899',
    icon: '🦵',
    platforms: ['ios', 'android'],
    appStore: 'https://apps.apple.com/us/search?term=legs+workout+4+week',
    playStore: 'https://play.google.com/store/search?q=legs+workout+4+week&c=apps',
    year: '2023',
    role: ['Product design', 'iOS', 'Android'],
    overview:
      'A four-week lower-body programme with demonstration video for every movement and a schedule that adapts around missed days.',
    challenge:
      'Leg training has the highest form risk of any home workout category, and a missed session usually breaks the whole plan.',
    solution:
      'Every exercise ships with short looping video shot from the angle that actually shows the fault. Missed days reflow the remaining schedule instead of leaving a hole in the calendar.',
    stack: ['Flutter', 'HLS video', 'Firebase'],
    results: [],
  },
  {
    slug: 'android-utility-suite',
    name: '10+ Android Utility Apps',
    category: 'Utilities',
    description:
      'Suite of productivity tools and utilities optimized for the Android ecosystem.',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    accent: '#f59e0b',
    icon: '⚙️',
    platforms: ['android'],
    // Единственная запись-семейство: отсюда и название «10+».
    appCount: 10,
    playStore: 'https://play.google.com/store/search?q=kata+utility+apps&c=apps',
    year: '2019—2024',
    role: ['Android', 'Product design'],
    overview:
      'A family of small, single-purpose Android utilities built on one shared foundation of UI components, billing and analytics.',
    challenge:
      'Shipping many small apps separately multiplies maintenance: every OS update, policy change and billing migration has to be done N times.',
    solution:
      'We factored the common surface — theming, settings, paywall, analytics, consent — into one internal library. A new utility becomes mostly its own feature code, and platform-wide changes land once.',
    stack: ['Kotlin', 'Jetpack Compose', 'Play Billing'],
    results: [],
  },
];

/** Категории для фильтра в портфолио: 'All' + все уникальные. */
export const projectCategories: string[] = [
  'All',
  ...Array.from(new Set(projects.map((project) => project.category))),
];

/** Находит проект по слагу. Возвращает undefined, если такого нет. */
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
