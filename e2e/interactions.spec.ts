// ============================================================
// Интерактив
// ============================================================
// Сценарии, которые юнит-тестом не проверить: командная
// палитра с глобальным хоткеем, переключение тем через
// localStorage, мастер калькулятора, отправка формы.
//
// Отдельно закреплены две починенные регрессии: прыгающий
// заголовок в герое и уезжающая кнопка в калькуляторе. Обе
// сначала были замечены глазом, а затем измерены — тесты
// повторяют именно измерение.
// ============================================================

import { test, expect } from '@playwright/test';

test.describe('командная палитра', () => {
  // Хоткей ⌘K / Ctrl+K — десктопный сценарий.
  test.skip(({ isMobile }) => Boolean(isMobile), 'на мобильном нет клавиатуры');

  /**
   * Открывает главную и дожидается готовности к хоткею.
   *
   * Обработчик ⌘K вешается при гидрации, а страница статическая
   * и показывается раньше. Без ожидания тест иногда нажимал
   * хоткей в окно между отрисовкой и гидрацией — палитра не
   * открывалась, и падение выглядело случайным.
   *
   * Признак готовности берём не из таймаута, а из самого
   * приложения: кнопка «Quick» в навбаре открывает ту же
   * палитру, и её работоспособность означает, что React
   * смонтирован.
   */
  async function openHomeReady(page: import('@playwright/test').Page) {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /quick/i })).toBeEnabled();
    // Один кадр на подписку обработчика на window.
    await page.waitForTimeout(100);
  }

  test('открывается по хоткею и закрывается по Escape', async ({ page }) => {
    await openHomeReady(page);

    await page.keyboard.press('ControlOrMeta+k');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('нечёткий поиск находит раздел по сокращению', async ({ page }) => {
    await openHomeReady(page);
    await page.keyboard.press('ControlOrMeta+k');

    // Ради этого поиск и сделан нечётким: обычный includes()
    // по «tstk» не нашёл бы «Tech Stack» вовсе.
    await page.getByRole('combobox').fill('tstk');

    const first = page.getByRole('option').first();
    await expect(first).toContainText(/tech stack/i);
  });

  test('Enter выполняет выделенную команду', async ({ page }) => {
    // Главная поломка первой версии палитры: Enter не работал
    // вообще, потому что обработчик висел на window и событие
    // всегда приходило из поля ввода.
    await openHomeReady(page);
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByRole('combobox').fill('privacy');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/privacy/);
  });

  test('стрелки двигают выделение', async ({ page }) => {
    await openHomeReady(page);
    await page.keyboard.press('ControlOrMeta+k');

    // Дожидаемся, что список команд отрисован: без этого
    // проверка aria-selected иногда уходила в пустой список и
    // падение выглядело случайным.
    await expect(page.getByRole('dialog')).toBeVisible();
    const options = page.getByRole('option');
    await expect(options.nth(1)).toBeVisible();

    await expect(options.first()).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('ArrowDown');
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('переключение темы', () => {
  test('меняет тему и запоминает выбор', async ({ page, isMobile }) => {
    await page.goto('/');

    const html = page.locator('html');
    const before = await html.getAttribute('data-theme');

    // На узком экране тумблеры живут внутри выдвижного меню —
    // сначала его нужно открыть, иначе кнопка недоступна.
    if (isMobile) {
      await page.getByRole('button', { name: /menu/i }).click();
    }

    await page.getByRole('button', { name: /switch to (dark|light) theme/i }).click();

    const after = await html.getAttribute('data-theme');
    expect(after).not.toBe(before);

    // Выбор обязан пережить перезагрузку — иначе человек
    // будет переключать тему на каждой странице заново.
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', after ?? '');
  });

  test('тема применяется до первой отрисовки', async ({ page }) => {
    // Инлайн-скрипт в layout ставит атрибут синхронно. Если он
    // сломается, страница мигнёт чужой темой — заметно и
    // неприятно, но в обычных тестах невидимо.
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('kata-theme', 'light'));
    await page.reload();

    const themeAtFirstPaint = await page.evaluate(
      () => document.documentElement.getAttribute('data-theme')
    );
    expect(themeAtFirstPaint).toBe('light');
  });
});

test.describe('герой', () => {
  test('контент под заголовком не прыгает при смене фразы', async ({ page }) => {
    // Регрессия: фразы разной длины занимали то две строки, то
    // три, и весь блок ниже скакал примерно на 100px каждые
    // 3.2 секунды — включая кнопки, к которым человек ведёт
    // курсор. Сейчас все фразы лежат в одной ячейке grid.
    await page.goto('/');

    const subtitle = page.locator('header p').first();
    await expect(subtitle).toBeVisible();

    // ------------------------------------------------------
    // Ждём конца анимации появления
    // ------------------------------------------------------
    // Блоки героя въезжают снизу (fadeUp, последний — с
    // задержкой 0.75s). Это намеренная анимация загрузки, а
    // не тот прыжок, который мы ловим. Без ожидания первое
    // измерение попадает в её середину и даёт ложное падение.
    //
    // Проверяем именно ЦИКЛИЧЕСКИЙ сдвиг: фраза в заголовке
    // меняется каждые 3.2 секунды, и шесть замеров по 900 мс
    // покрывают больше одной смены.
    // ------------------------------------------------------
    await page.waitForFunction(() => {
      const el = document.querySelector('header p');
      return el ? el.getAnimations().every((a) => a.playState !== 'running') : false;
    });

    // Позиция в документе, а не в окне: scrollY убирает влияние
    // случайного скролла — см. пояснение в тесте калькулятора.
    const positions: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      positions.push(
        await subtitle.evaluate((el) =>
          Math.round(el.getBoundingClientRect().top + window.scrollY)
        )
      );
      await page.waitForTimeout(900);
    }

    const distinct = new Set(positions);
    expect(distinct.size, `позиции подзаголовка: ${positions.join(', ')}`).toBe(1);
  });

  test('переключатель проектов меняет экран телефона', async ({ page, isMobile }) => {
    // Макет телефона показывается только от 1024px: на узком
    // экране рисовать телефон внутри телефона незачем, и
    // переключателя там нет вовсе.
    test.skip(Boolean(isMobile), 'витрина скрыта на узком экране');

    await page.goto('/');

    const buttons = page.getByRole('group', { name: /preview our projects/i }).getByRole('button');
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');

    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('калькулятор проекта', () => {
  test('кнопка «Next» не уезжает между шагами', async ({ page }) => {
    // Регрессия: шаги разной высоты сдвигали кнопку на 51px.
    // Человек жал «Next», кнопка уходила из-под курсора, и
    // следующий клик попадал в ссылку «Download .txt» под ней.
    await page.goto('/#contact');

    const next = page.getByRole('button', { name: 'Next' });
    await expect(next).toBeVisible();

    await next.scrollIntoViewIfNeeded();

    // ------------------------------------------------------
    // Ждём, пока вёрстка выше по странице устаканится
    // ------------------------------------------------------
    // Калькулятор лежит далеко внизу, и до него успевают
    // досчитаться блоки выше: подгружается шрифт, доезжают
    // анимации появления. Из-за этого ВЕСЬ калькулятор
    // сдвигается на пару десятков пикселей — один раз, вскоре
    // после загрузки (замерено: верх блока уходил с 12895 на
    // 12867, при неизменной собственной высоте 694).
    //
    // К прыжку между шагами это отношения не имеет, но первое
    // измерение попадало именно в этот момент. Поэтому ждём
    // двух одинаковых замеров подряд — признак того, что
    // страница встала, — и только потом начинаем проверку.
    // ------------------------------------------------------
    await expect
      .poll(
        async () => {
          const a = await next.evaluate(
            (el) => Math.round(el.getBoundingClientRect().top + window.scrollY)
          );
          await new Promise((resolve) => setTimeout(resolve, 150));
          const b = await next.evaluate(
            (el) => Math.round(el.getBoundingClientRect().top + window.scrollY)
          );
          return a === b;
        },
        { message: 'позиция калькулятора не стабилизировалась' }
      )
      .toBe(true);

    // ------------------------------------------------------
    // Измеряем позицию В ДОКУМЕНТЕ, а не в окне
    // ------------------------------------------------------
    // boundingBox() даёт координату относительно viewport, и
    // она меняется от любого скролла. На мобильном страница
    // после клика слегка подскроллена — измерение показывало
    // разброс там, где кнопка на самом деле стоит на месте.
    //
    // Прибавляя scrollY, получаем положение в потоке
    // документа: именно оно и не должно меняться.
    // ------------------------------------------------------
    const positionInDocument = () =>
      next.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));

    const positions: number[] = [];
    for (let step = 0; step < 3; step += 1) {
      positions.push(await positionInDocument());
      await next.click();
      await page.waitForTimeout(250);
    }

    const distinct = new Set(positions);
    expect(distinct.size, `позиции кнопки: ${positions.join(', ')}`).toBe(1);
  });

  test('бриф попадает в поле сообщения', async ({ page }) => {
    await page.goto('/#contact');

    // Проходим мастер до конца.
    for (let step = 0; step < 3; step += 1) {
      await page.getByRole('button', { name: 'Next' }).click();
    }

    await page.getByRole('button', { name: /add brief to message/i }).click();

    const message = page.locator('#message');
    await expect(message).toHaveValue(/PROJECT BRIEF/);
    await expect(message).toHaveValue(/Estimated budget/);
  });

  test('оценка пересчитывается при смене варианта', async ({ page }) => {
    await page.goto('/#contact');

    const result = page.locator('[aria-live="polite"]').first();
    const before = await result.textContent();

    // «Enterprise» заметно дороже варианта по умолчанию.
    await page.getByRole('button', { name: /enterprise/i }).click();

    await expect(result).not.toHaveText(before ?? '');
  });
});

test.describe('форма заявки', () => {
  test('не отправляется с пустыми полями', async ({ page }) => {
    await page.goto('/#contact');

    let requestSent = false;
    page.on('request', (request) => {
      if (request.url().includes('/api/contact')) requestSent = true;
    });

    await page.getByRole('button', { name: /send message/i }).click();
    await page.waitForTimeout(400);

    // Поля обязательные — браузер не должен дать отправить.
    expect(requestSent, 'запрос ушёл при пустой форме').toBe(false);
  });

  test('показывает запасной путь, когда сервер не настроен', async ({ page }) => {
    // На тестовой сборке каналы доставки не заданы, и
    // /api/contact отвечает 503. Форма обязана не врать
    // «отправлено», а предложить написать напрямую.
    await page.goto('/#contact');

    await page.locator('#name').fill('Ada Lovelace');
    await page.locator('#email').fill('ada@example.com');
    await page.locator('#message').fill('Hello from an end-to-end test.');

    const response = page.waitForResponse((r) => r.url().includes('/api/contact'));
    await page.getByRole('button', { name: /send message/i }).click();

    expect((await response).status()).toBe(503);
    await expect(page.getByText(/email|directly|unavailable/i).first()).toBeVisible();
  });
});
