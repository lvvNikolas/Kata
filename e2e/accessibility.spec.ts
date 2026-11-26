// ============================================================
// Доступность
// ============================================================
// Закрепляет то, что было найдено и починено вручную: контраст
// текста, структура заголовков, подписи у кнопок.
//
// Контраст правился расчётом — было 122 нарушения, включая
// ссылки в подвале при соотношении 2.66 вместо нормы 4.5.
// Без автоматической проверки любая правка палитры легко
// вернёт всё обратно, и заметить это будет нечем.
//
// axe-core проверяет обе темы: у них разные палитры, и
// нарушение может жить только в одной из них — так и было с
// юридическими страницами, которые в тёмной теме оставались
// белыми.
// ============================================================

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = [
  '/',
  '/work',
  '/work/math-game',
  '/work/android-utility-suite',
  '/privacy-policy',
  '/terms-of-use',
  '/engineering-iq-privacy',
  '/old-school-repbook-privacy',
  '/old-school-repbook-delete-account',
  '/old-school-repbook-support',
];

const THEMES = ['dark', 'light'] as const;

for (const theme of THEMES) {
  test.describe(`тема: ${theme}`, () => {
    for (const path of PAGES) {
      test(`${path} без нарушений доступности`, async ({ page }) => {
        // --------------------------------------------------
        // Готовим страницу ДО загрузки
        // --------------------------------------------------
        // 1. Тема: иначе axe успеет разобрать страницу в
        //    прежней палитре, и проверка окажется ни о чём.
        //
        // 2. Заставка: Loader показывается один раз за сессию
        //    и плавно гаснет. Поймав его в середине перехода,
        //    axe видит полупрозрачный логотип и справедливо
        //    считает контраст провальным — хотя через
        //    полсекунды элемента в DOM уже нет.
        //
        //    Дождаться его исчезновения не выходит: на момент
        //    goto заставки ещё нет, она монтируется кадром
        //    позже, и ожидание «пока пропадёт» проходит
        //    мгновенно — до того, как она появилась.
        //
        //    Поэтому помечаем её как уже показанную тем же
        //    способом, что и сам сайт: ключом в sessionStorage.
        //    Проверяем итоговое состояние страницы, а не кадр
        //    анимации загрузки.
        // --------------------------------------------------
        await page.addInitScript((value) => {
          localStorage.setItem('kata-theme', value);
          sessionStorage.setItem('kata-loader-shown', '1');
        }, theme);

        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();

        const results = await new AxeBuilder({ page })
          // Проверяем по стандарту, к которому сайт и стремится:
          // WCAG 2.1 уровня AA.
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();

        // Выводим нарушения человекочитаемо: без этого в отчёте
        // будет только «ожидалось 0, получено 3».
        const summary = results.violations
          .map((v) => `${v.id} (${v.impact}): ${v.nodes.length} шт. — ${v.help}`)
          .join('\n');

        expect(results.violations, `\n${summary}`).toHaveLength(0);
      });
    }
  });
}

test.describe('клавиатура', () => {
  test.skip(({ isMobile }) => Boolean(isMobile), 'клавиатурный сценарий');

  test('первая цель по Tab — ссылка «Skip to content»', async ({ page }) => {
    // Она существует ради людей, которые ходят по сайту
    // клавиатурой: позволяет перепрыгнуть навигацию.
    await page.goto('/');
    await page.keyboard.press('Tab');

    const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focused).toMatch(/skip to content/i);
  });

  test('skip-link действительно ведёт к контенту', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/#main-content/);
  });

  test('у сфокусированного элемента видно кольцо', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const outlineWidth = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return 0;
      return parseFloat(getComputedStyle(el).outlineWidth) || 0;
    });

    expect(outlineWidth, 'фокус не виден').toBeGreaterThan(0);
  });
});

test.describe('структура документа', () => {
  test('ровно один h1 на страницу', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const count = await page.locator('h1').count();
      expect(count, `на ${path} заголовков h1: ${count}`).toBe(1);
    }
  });

  test('уровни заголовков идут без пропусков', async ({ page }) => {
    // Скринридер строит по ним оглавление страницы: прыжок
    // с h2 сразу на h4 читается как пропущенный раздел.
    await page.goto('/');

    const skips = await page.evaluate(() => {
      const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) =>
        Number(h.tagName[1])
      );

      const bad: string[] = [];
      for (let i = 1; i < levels.length; i += 1) {
        const prev = levels[i - 1] ?? 0;
        const curr = levels[i] ?? 0;
        if (curr - prev > 1) bad.push(`h${prev} → h${curr}`);
      }
      return bad;
    });

    expect(skips, `пропуски уровней: ${skips.join(', ')}`).toHaveLength(0);
  });
});
