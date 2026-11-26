// ============================================================
// Тесты выведенной статистики
// ============================================================
// Цифры из этого модуля показываются в трёх местах сразу:
// в герое, в блоке About и на картинке для соцсетей. Раньше
// они были вписаны руками и разошлись между собой («50+
// проектов» при семи кейсах в портфолио).
//
// Тесты проверяют не конкретные значения — они меняются с
// каждым новым проектом, — а то, что расчёт остаётся верным:
// записи-семейства считаются по числу приложений, диапазоны
// лет разбираются целиком, ничего не теряется и не дублируется.
// ============================================================

import { describe, it, expect } from 'vitest';
import { projects } from '../projects';
import {
  APPS_SHIPPED,
  CASE_STUDIES,
  CATEGORIES,
  CATEGORY_BREAKDOWN,
  FIRST_YEAR,
  PLATFORMS_SHIPPED,
  SHIPPED_STACK,
  YEARS_BUILDING,
} from '../stats';

describe('статистика студии', () => {
  it('число кейсов равно длине списка проектов', () => {
    expect(CASE_STUDIES).toBe(projects.length);
  });

  it('приложений не меньше, чем выпущенных кейсов', () => {
    // Одна запись портфолио может стоять за несколькими
    // приложениями, но никогда — меньше чем за одним. Сравниваем
    // с числом ВЫПУЩЕННЫХ кейсов: у проекта, который ещё не в
    // магазине, кейс есть, а выпущенных приложений — ноль.
    const released = projects.filter((project) => !project.unreleased).length;
    expect(APPS_SHIPPED).toBeGreaterThanOrEqual(released);
  });

  it('учитывает записи-семейства по полю appCount', () => {
    // Ключевой случай: «10+ Android Utility Apps» — это один
    // кейс, но десять приложений. Без appCount статистика
    // занижала бы результат студии в разы.
    const expected = projects.reduce(
      (total, project) => total + (project.unreleased ? 0 : project.appCount ?? 1),
      0
    );
    expect(APPS_SHIPPED).toBe(expected);
  });

  it('не считает выпущенным приложение, которого ещё нет в магазине', () => {
    // Кейс на /work может опережать публикацию приложения.
    // Цифра «приложений выпущено» показывается на главной как
    // результат студии, поэтому такой проект в неё не входит.
    const unreleased = projects.filter((project) => project.unreleased);
    const withUnreleasedCounted = projects.reduce(
      (total, project) => total + (project.appCount ?? 1),
      0
    );
    expect(APPS_SHIPPED).toBe(withUnreleasedCounted - unreleased.length);
  });

  it('год основания — самый ранний среди всех проектов', () => {
    const allYears = projects.flatMap((project) =>
      (project.year.match(/\d{4}/g) ?? []).map(Number)
    );
    expect(FIRST_YEAR).toBe(Math.min(...allYears));
  });

  it('разбирает диапазон лет, а не только одиночный год', () => {
    // Поле year бывает видом «2019—2024» с типографским тире.
    // Если бы разбор ломался, самый ранний год терялся бы.
    const hasRange = projects.some((project) => /\d{4}\D+\d{4}/.test(project.year));
    expect(hasRange, 'в данных должен быть хотя бы один диапазон').toBe(true);
    expect(FIRST_YEAR).toBeLessThanOrEqual(2019);
  });

  it('стаж считается от года основания и не отрицателен', () => {
    expect(YEARS_BUILDING).toBe(new Date().getFullYear() - FIRST_YEAR);
    expect(YEARS_BUILDING).toBeGreaterThan(0);
  });

  it('категории перечислены без повторов', () => {
    expect(CATEGORIES).toEqual([...new Set(CATEGORIES)]);
    expect(CATEGORIES.length).toBeGreaterThan(0);
  });

  it('технологии перечислены без повторов и отсортированы', () => {
    expect(SHIPPED_STACK).toEqual([...new Set(SHIPPED_STACK)]);
    expect(SHIPPED_STACK).toEqual([...SHIPPED_STACK].sort());
  });

  it('перечисляет только те платформы, для которых есть выпуски', () => {
    expect(PLATFORMS_SHIPPED.length).toBeGreaterThan(0);
    for (const platform of PLATFORMS_SHIPPED) {
      expect(['ios', 'android']).toContain(platform);
    }
  });
});

describe('разбивка по направлениям', () => {
  it('содержит все категории и ничего лишнего', () => {
    expect(CATEGORY_BREAKDOWN).toHaveLength(CATEGORIES.length);
    expect(CATEGORY_BREAKDOWN.map((e) => e.category).sort()).toEqual(
      [...CATEGORIES].sort()
    );
  });

  it('суммы по направлениям сходятся с общими цифрами', () => {
    // Главная проверка: ни один проект не потерялся и не
    // посчитался дважды при группировке.
    const apps = CATEGORY_BREAKDOWN.reduce((total, e) => total + e.apps, 0);
    const cases = CATEGORY_BREAKDOWN.reduce((total, e) => total + e.caseStudies, 0);

    expect(apps).toBe(APPS_SHIPPED);
    expect(cases).toBe(CASE_STUDIES);
  });

  it('отсортирована по убыванию числа приложений', () => {
    // Сверху должно стоять основное направление студии.
    const counts = CATEGORY_BREAKDOWN.map((e) => e.apps);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('показывает один год вместо диапазона, если он единственный', () => {
    for (const entry of CATEGORY_BREAKDOWN) {
      // Либо «2024», либо «2019—2024», но не «2024—2024».
      expect(entry.years).toMatch(/^\d{4}(—\d{4})?$/);
      const [from, to] = entry.years.split('—');
      if (to) expect(Number(from)).toBeLessThan(Number(to));
    }
  });

  it('в каждом направлении есть хотя бы один проект и платформа', () => {
    for (const entry of CATEGORY_BREAKDOWN) {
      expect(entry.names.length).toBeGreaterThan(0);
      expect(entry.platforms.length).toBeGreaterThan(0);
      expect(entry.caseStudies).toBe(entry.names.length);
    }
  });
});

describe('целостность данных проектов', () => {
  it('слаги уникальны', () => {
    // Слаг — это адрес страницы кейса. Дубликат означал бы,
    // что один из проектов недоступен по своему URL.
    const slugs = projects.map((p) => p.slug);
    expect(slugs).toEqual([...new Set(slugs)]);
  });

  it('слаги пригодны для URL', () => {
    for (const project of projects) {
      expect(project.slug, project.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('у каждого проекта заполнены обязательные поля', () => {
    for (const project of projects) {
      expect(project.name, project.slug).toBeTruthy();
      expect(project.overview, project.slug).toBeTruthy();
      expect(project.challenge, project.slug).toBeTruthy();
      expect(project.solution, project.slug).toBeTruthy();
      expect(project.stack.length, project.slug).toBeGreaterThan(0);
      expect(project.platforms.length, project.slug).toBeGreaterThan(0);
    }
  });

  it('у выпущенного проекта есть ссылка хотя бы в один магазин', () => {
    for (const project of projects) {
      if (project.unreleased) continue;
      expect(
        Boolean(project.appStore || project.playStore),
        `${project.slug}: нет ни appStore, ни playStore`
      ).toBe(true);
    }
  });

  it('ссылка на App Store есть у всех выпущенных проектов с платформой ios', () => {
    for (const project of projects) {
      if (project.unreleased) continue;
      if (project.platforms.includes('ios')) {
        expect(project.appStore, project.slug).toBeTruthy();
      }
    }
  });

  it('у непубликованного проекта ссылок в магазины нет', () => {
    // Обратная проверка к двум предыдущим: флаг unreleased должен
    // сниматься ровно тогда, когда появляется настоящая ссылка.
    // Без этого теста флаг переживёт публикацию, и приложение
    // навсегда останется невыпущенным в статистике.
    for (const project of projects) {
      if (!project.unreleased) continue;
      expect(
        project.appStore ?? project.playStore,
        `${project.slug}: помечен unreleased, но ссылка в магазин уже есть — сними флаг`
      ).toBeUndefined();
    }
  });

  it('акцентный цвет задан шестнадцатеричным кодом', () => {
    for (const project of projects) {
      expect(project.accent, project.slug).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
