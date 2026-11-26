// ============================================================
// stats.ts — цифры о студии, выведенные из данных
// ============================================================
// ЗАЧЕМ ЭТОТ ФАЙЛ
//
// Раньше цифры на сайте были написаны руками в трёх разных
// местах и ничем не подтверждались:
//
//   components/Header.tsx    — «1M+ Active Users», «20K Daily
//                               Downloads», «7+ Years Experience»
//   components/About.tsx     — «50+ Projects Shipped», «1M+ Users
//                               Reached», «4.9★ App Store Rating»
//   opengraph-image.tsx      — «1M+ Active users», «50+ Projects»
//
// Проблема не только в том, что значения расходились между
// блоками (50+ проектов против 7 в портфолио). Публичные
// заявления о пользователях, загрузках и рейтинге в сторе —
// проверяемые утверждения, и подтвердить их нечем: аналитики за
// ними не стоит, а рейтинг 4.9★ относился к неназванному
// приложению.
//
// Теперь все цифры ВЫЧИСЛЯЮТСЯ из data/projects.ts — из того же
// списка, который посетитель видит в портфолио. Это даёт три
// вещи: заявления подкреплены видимыми кейсами, значения не могут
// разойтись между секциями, и при добавлении проекта статистика
// обновляется сама.
//
// Чего здесь намеренно НЕТ: количества пользователей, загрузок и
// рейтингов. Эти данные живут в консолях App Store и Google Play.
// Когда они понадобятся на сайте, их место — поле `results`
// конкретного проекта, рядом с кейсом, к которому они относятся.
// ============================================================

import { projects, type Platform, type Project } from './projects';

/** Все четырёхзначные годы из строки `year` одного проекта. */
function yearsOf(year: string): number[] {
  // Тире в диапазоне типографское (—), а не дефис, поэтому
  // разбираем регулярным выражением, а не split('-').
  return (year.match(/\d{4}/g) ?? []).map(Number);
}

/**
 * Год первого проекта в портфолио.
 *
 * Поле `year` бывает как одиночным годом ('2023'), так и
 * диапазоном ('2019—2024'). Берём из строки все четырёхзначные
 * числа и выбираем наименьшее по всему списку.
 */
function earliestYear(): number {
  const years = projects.flatMap((project) => yearsOf(project.year));

  // Фолбэк на случай пустого портфолио: год основания студии.
  return years.length > 0 ? Math.min(...years) : 2019;
}

/** Год, с которого студия выпускает приложения. */
export const FIRST_YEAR = earliestYear();

/**
 * Сколько полных лет студия работает.
 *
 * Считается от текущего года, то есть значение фиксируется на
 * сборке. Для статического сайта это нормально: каждый деплой
 * пересчитывает его заново, а расхождение не превышает года.
 */
export const YEARS_BUILDING = new Date().getFullYear() - FIRST_YEAR;

/**
 * Сколько приложений стоит за одной записью портфолио.
 *
 * Два исключения из «одна запись = одно приложение»:
 * запись-семейство («10+ Android Utility Apps») помечена полем
 * appCount, а проект, кейс которого уже опубликован, а само
 * приложение ещё нет, не считается выпущенным вовсе.
 *
 * Выделено в функцию, потому что это же правило нужно и в общей
 * цифре, и в разбивке по направлениям: разойдись они — суммы по
 * направлениям перестанут сходиться с итогом.
 */
const shippedApps = (project: Project): number =>
  project.unreleased ? 0 : project.appCount ?? 1;

/**
 * Сколько приложений выпущено.
 *
 * Не длина массива: запись «10+ Android Utility Apps» стоит за
 * десятком приложений в сторе, а непубликованные проекты сюда не
 * попадают — цифра показывается на главной как результат студии.
 */
export const APPS_SHIPPED = projects.reduce(
  (total, project) => total + shippedApps(project),
  0
);

/** Сколько подробных кейсов опубликовано на /work. */
export const CASE_STUDIES = projects.length;

/** Направления, в которых есть выпущенные приложения. */
export const CATEGORIES = Array.from(
  new Set(projects.map((project) => project.category))
);

/**
 * Технологии из всех кейсов, без повторов.
 * Собирается из поля `stack` — то есть только то, на чём
 * действительно что-то выпущено.
 */
export const SHIPPED_STACK = Array.from(
  new Set(projects.flatMap((project) => project.stack))
).sort();

/** Платформы, для которых есть выпущенные приложения. */
export const PLATFORMS_SHIPPED = Array.from(
  new Set(projects.flatMap((project) => project.platforms))
);

// ============================================================
// Разбивка по направлениям
// ============================================================
// Используется секцией TrackRecord, которая встала на место
// выдуманных отзывов. Показывает не «что мы умеем», а что
// действительно выпущено и когда — по тем же кейсам, что лежат
// в портфолио ниже на странице.
// ============================================================

export type CategoryBreakdown = {
  category: string;
  /** Сколько приложений выпущено в направлении (с учётом семейств). */
  apps: number;
  /** Сколько подробных кейсов опубликовано. */
  caseStudies: number;
  /** Платформы, встречающиеся в направлении. */
  platforms: Platform[];
  /** Диапазон лет: '2021—2024' либо один год, если он единственный. */
  years: string;
  /** Названия проектов — показываются под карточкой. */
  names: string[];
};

export const CATEGORY_BREAKDOWN: CategoryBreakdown[] = CATEGORIES.map((category) => {
  const inCategory = projects.filter((project) => project.category === category);
  const years = inCategory.flatMap((project) => yearsOf(project.year));

  const from = Math.min(...years);
  const to = Math.max(...years);

  return {
    category,
    apps: inCategory.reduce((total, project) => total + shippedApps(project), 0),
    caseStudies: inCategory.length,
    platforms: Array.from(new Set(inCategory.flatMap((project) => project.platforms))),
    // Если направление велось один год, диапазон не рисуем.
    years: from === to ? `${from}` : `${from}—${to}`,
    names: inCategory.map((project) => project.name),
  };
})
  // Крупнейшие направления первыми: так сразу виден основной профиль.
  .sort((a, b) => b.apps - a.apps);
