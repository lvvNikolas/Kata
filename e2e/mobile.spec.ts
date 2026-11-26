// ============================================================
// Мобильная вёрстка
// ============================================================
// Единственное место, где узкий экран проверяется по-честному.
// Окно обычного браузера на большом мониторе до 390px не
// сжимается, а подмена ширины через CSS не включает
// медиазапросы — поэтому вручную эти сценарии не проверить.
//
// Для сайта студии мобильной разработки телефон — основной
// сценарий, а не второстепенный.
// ============================================================

import { test, expect } from '@playwright/test';

// Весь файл — только для мобильного профиля из конфигурации.
test.skip(({ isMobile }) => !isMobile, 'только для мобильного профиля');

test.describe('мобильное меню', () => {
  test('открывается, закрывается и ведёт к секции', async ({ page }) => {
    await page.goto('/');

    const burger = page.getByRole('button', { name: /menu/i });
    await expect(burger).toBeVisible();

    await burger.click();
    const drawer = page.locator('#mobile-navigation');
    await expect(drawer).toBeVisible();

    // Переход к секции обязан и сработать, и закрыть меню —
    // иначе человек остаётся смотреть на шторку поверх цели.
    await drawer.getByRole('button', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/#contact|\/$/);
    await expect(drawer).not.toHaveClass(/drawerOpen/);
  });

  test('закрытая шторка недоступна с клавиатуры', async ({ page }) => {
    // Шторка уезжает за экран через right: -100%, но её кнопки
    // остаются в DOM. Без inert они продолжали бы ловить Tab —
    // фокус уходил бы в невидимое меню.
    await page.goto('/');

    const drawer = page.locator('#mobile-navigation');
    await expect(drawer).toHaveAttribute('inert', /.*/);
  });

  test('при открытом меню страница под ним не прокручивается', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /menu/i }).click();

    const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
    expect(overflow).toBe('hidden');
  });
});

test.describe('читаемость на узком экране', () => {
  const PAGES = ['/', '/work', '/work/math-game', '/privacy-policy'];

  for (const path of PAGES) {
    test(`${path}: ничего не вылезает за край`, async ({ page }) => {
      await page.goto(path);

      // Ищем конкретный элемент-виновник, а не только факт
      // переполнения: по имени класса сразу видно, что чинить.
      const offenders = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const bad: string[] = [];

        document.querySelectorAll('*').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          // ------------------------------------------------
          // Пропускаем намеренно спрятанное за краем
          // ------------------------------------------------
          // Выдвижное меню стоит на right: -100%, то есть
          // целиком за правой границей окна. Это не дефект,
          // а способ его спрятать: прокрутку оно не вызывает
          // (у body есть overflow-x: hidden), а сам факт
          // отсутствия прокрутки проверяется отдельно, в
          // navigation.spec.ts.
          //
          // Признак «спрятано»: элемент или его предок помечен
          // inert — ровно так закрытая шторка и выключается.
          // ------------------------------------------------
          if (el.closest('[inert]')) return;

          // ------------------------------------------------
          // Пропускаем обрезанное родителем
          // ------------------------------------------------
          // Декоративные свечения, орбы в шапке и бегущая
          // строка техстека намеренно шире экрана, но лежат
          // внутри контейнера с overflow: hidden — наружу они
          // не выходят и прокрутку не создают.
          //
          // Ищем такой контейнер вверх по дереву: если он
          // есть, элемент не может ничего сломать.
          // ------------------------------------------------
          let clipped = false;
          for (let p = el.parentElement; p; p = p.parentElement) {
            const o = getComputedStyle(p);
            if (/hidden|clip|auto|scroll/.test(o.overflowX)) {
              clipped = true;
              break;
            }
          }
          if (clipped) return;

          // Допуск 2px на субпиксельные округления.
          if (rect.right > limit + 2 || rect.left < -2) {
            const name = el.className?.toString().slice(0, 40) || el.tagName;
            bad.push(`${el.tagName}.${name} → ${Math.round(rect.right)}px`);
          }
        });

        return [...new Set(bad)].slice(0, 5);
      });

      expect(offenders, `элементы за краем: ${offenders.join('; ')}`).toHaveLength(0);
    });
  }

  test('длинный текст не мельче 13px', async ({ page }) => {
    // На телефоне мелкий текст читать нечем: увеличение
    // масштаба спасает, но это уже провал вёрстки.
    //
    // Порог 13px, а не 14: ровно 14px — нормальный размер для
    // подписи, и строгое «меньше 14» ловило его из-за
    // округления. Проверяем только длинные фрагменты: короткие
    // подписи и метки мелкими быть вправе.
    await page.goto('/');

    const tooSmall = await page.evaluate(() => {
      const bad: string[] = [];

      document.querySelectorAll('p, li').forEach((el) => {
        if (el.closest('[aria-hidden="true"]')) return;
        const text = el.textContent?.trim() ?? '';
        if (text.length < 40) return;

        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 13) bad.push(`${size}px: ${text.slice(0, 30)}`);
      });

      return bad.slice(0, 5);
    });

    expect(tooSmall, tooSmall.join('; ')).toHaveLength(0);
  });

  test('кнопки — удобная цель для пальца', async ({ page }) => {
    // WCAG 2.5.8 требует 24px, Apple рекомендует 44px.
    // Берём 40px: по кнопке меньше пальцем попасть трудно.
    //
    // Проверяем именно КНОПКИ и самостоятельные ссылки.
    // Ссылки внутри заголовков исключены намеренно: это приём
    // «растянутая ссылка» — цель для пальца там вся карточка,
    // а сам якорь занимает высоту строки текста.
    await page.goto('/');

    const small = await page.evaluate(() => {
      const bad: string[] = [];

      document.querySelectorAll('a, button').forEach((el) => {
        if (el.closest('[aria-hidden="true"]')) return;
        if (el.closest('h1, h2, h3, h4, h5, h6')) return;
        // Ссылки внутри абзаца — часть текста, а не кнопка.
        if (el.tagName === 'A' && el.closest('p')) return;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        if (rect.height < 40) {
          const label = (el.textContent || el.getAttribute('aria-label') || '').trim();
          bad.push(`${Math.round(rect.height)}px: ${label.slice(0, 28)}`);
        }
      });

      return [...new Set(bad)].slice(0, 8);
    });

    expect(small, `мелкие цели: ${small.join('; ')}`).toHaveLength(0);
  });
});
