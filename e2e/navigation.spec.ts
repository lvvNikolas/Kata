// ============================================================
// Навигация и вёрстка
// ============================================================
// Проверяет то, что видит посетитель, а не внутренности кода:
// страницы открываются, ссылки ведут куда обещают, на узком
// экране ничего не вылезает за край.
//
// Мобильная часть здесь особенно ценна: вручную узкий экран
// толком не проверить — окно браузера на большом мониторе не
// сжимается до 390px, а подмена размера через CSS не включает
// медиазапросы. Playwright даёт настоящий viewport.
// ============================================================

import { test, expect } from '@playwright/test';

/** Страницы, которые обязаны открываться всегда. */
const PAGES = [
  { path: '/', heading: /Change is/ },
  { path: '/work', heading: /Case Studies|Selected work|Work/i },
  { path: '/work/math-game', heading: /Math Game/ },
  { path: '/privacy-policy', heading: /Privacy Policy/ },
  { path: '/terms-of-use', heading: /Terms of Use/ },
  { path: '/engineering-iq-privacy', heading: /Privacy Policy/ },
  // Три страницы Old School Repbook. Их адреса вставлены в App
  // Store Connect и в Google Play Console, то есть 404 здесь —
  // это не просто битая ссылка на сайте, а отказ на ревью.
  { path: '/old-school-repbook-privacy', heading: /Privacy Policy/ },
  { path: '/old-school-repbook-delete-account', heading: /Deleting your data/ },
  { path: '/old-school-repbook-support', heading: /Support/ },
];

test.describe('страницы открываются', () => {
  for (const { path, heading } of PAGES) {
    test(`${path} отдаёт 200 и показывает заголовок`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status(), `статус ответа ${path}`).toBe(200);
      await expect(page.locator('h1')).toContainText(heading);
    });
  }

  test('несуществующий адрес отдаёт 404, а не падает', async ({ page }) => {
    const response = await page.goto('/such-page-does-not-exist');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /not found/i })).toBeVisible();
  });
});

test.describe('горизонтальное переполнение', () => {
  // Самый частый дефект адаптива: один широкий элемент
  // растягивает страницу, и она начинает ездить вбок. Глазом
  // это легко пропустить, измерением — нет.
  for (const { path } of PAGES) {
    test(`${path} не скроллится вбок`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
        };
      });

      // Допуск в 1px: округление субпиксельной вёрстки.
      expect(
        overflow.scrollWidth,
        `страница шире окна на ${overflow.scrollWidth - overflow.clientWidth}px`
      ).toBeLessThanOrEqual(overflow.clientWidth + 1);
    });
  }
});

test.describe('ссылки ведут куда обещают', () => {
  test('из портфолио открывается страница кейса', async ({ page }) => {
    await page.goto('/work');

    const firstCase = page.locator('a[href^="/work/"]').first();
    const href = await firstCase.getAttribute('href');
    await firstCase.click();

    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('h1')).toBeVisible();
  });

  test('у кейса есть ссылка на следующий', async ({ page }) => {
    await page.goto('/work/math-game');

    const pager = page.getByRole('navigation', { name: /more case studies/i });
    await expect(pager.getByRole('link').first()).toBeVisible();
  });

  test('юридические страницы доступны из подвала', async ({ page }) => {
    await page.goto('/');

    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: /privacy policy/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /terms of use/i })).toBeVisible();
  });
});

test.describe('заголовок вкладки', () => {
  test('не дублирует название студии', async ({ page }) => {
    // Регрессия: шаблон в layout дописывает «| Kata», и когда
    // страница ставила «Privacy Policy — Kata», во вкладке
    // выходило «Privacy Policy — Kata | Kata».
    await page.goto('/privacy-policy');

    const title = await page.title();
    const occurrences = title.split('Kata').length - 1;
    expect(occurrences, `в заголовке «${title}»`).toBe(1);
  });

  test('у кейса свой заголовок', async ({ page }) => {
    await page.goto('/work/math-game');
    await expect(page).toHaveTitle(/Math Game/);
  });
});
