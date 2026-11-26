// ============================================================
// Тесты сборки брифа
// ============================================================
// buildBrief формирует текст, который посетитель вставляет в
// сообщение, копирует в буфер или скачивает файлом. Этот же
// текст приходит студии в письме — то есть он напрямую влияет
// на то, что видит и отправляет клиент.
//
// Функция чистая и экспортируется отдельно от компонента
// именно для того, чтобы её можно было проверить без рендера.
// ============================================================

import { describe, it, expect } from 'vitest';
import { buildBrief } from '../Estimator';

const selection = {
  product: {
    id: 'growth' as const,
    label: 'Growth app',
    description: 'Full product with backend and analytics',
    budget: 42000,
    weeks: 14,
  },
  platform: { id: 'both' as const, label: 'iOS + Android', multiplier: 1.45 },
  delivery: {
    id: 'balanced' as const,
    label: 'Balanced',
    description: 'Our default: full design and QA pass',
    budgetMultiplier: 1,
    weeksOffset: 0,
  },
  features: ['auth', 'payments'] as const,
};

const summary = { budget: '$61k – $76k', timeline: '14–18 weeks' };

describe('buildBrief', () => {
  it('начинается с заголовка-маркера', () => {
    // По этой строке Contact.tsx определяет, что человек
    // пользовался калькулятором (событие аналитики hasBrief).
    // Если заголовок изменить, признак молча перестанет работать.
    const brief = buildBrief({ ...selection, features: [...selection.features] }, summary);
    expect(brief.startsWith('PROJECT BRIEF')).toBe(true);
  });

  it('содержит все сделанные выборы', () => {
    const brief = buildBrief({ ...selection, features: [...selection.features] }, summary);

    expect(brief).toContain('Growth app');
    expect(brief).toContain('iOS + Android');
    expect(brief).toContain('Balanced');
    expect(brief).toContain('$61k – $76k');
    expect(brief).toContain('14–18 weeks');
  });

  it('разворачивает идентификаторы функций в читаемые названия', () => {
    // В состоянии хранится 'auth', а в брифе должно быть
    // «Accounts & login» — клиент не должен читать наши ключи.
    const brief = buildBrief({ ...selection, features: [...selection.features] }, summary);

    expect(brief).toContain('Accounts & login');
    expect(brief).toContain('Payments / subscriptions');
    expect(brief).not.toContain('auth,');
  });

  it('сообщает, когда функции не выбраны', () => {
    const brief = buildBrief({ ...selection, features: [] }, summary);
    expect(brief).toContain('None selected yet');
  });

  it('не оставляет двойных пробелов внутри строк', () => {
    // Регрессия: подписи выравнивались пробелами в столбик,
    // но и поле ввода, и письмо используют пропорциональный
    // шрифт — столбик не выстраивался, а лишние пробелы
    // оставались в тексте, который читает клиент.
    const brief = buildBrief({ ...selection, features: [...selection.features] }, summary);

    for (const line of brief.split('\n')) {
      expect(line, `строка: «${line}»`).not.toMatch(/\S {2,}/);
    }
  });

  it('содержит оговорку о приблизительности оценки', () => {
    // Убирать её нельзя: цифры ориентировочные, и без этой
    // строки бриф читается как коммерческое предложение.
    const brief = buildBrief({ ...selection, features: [...selection.features] }, summary);
    expect(brief.toLowerCase()).toContain('indicative');
  });

  it('игнорирует неизвестный идентификатор функции', () => {
    // Устаревшая ссылка или правка данных не должны приводить
    // к «undefined» в тексте, который уходит клиенту.
    const brief = buildBrief(
      // @ts-expect-error — намеренно передаём несуществующий id,
      // чтобы проверить устойчивость к рассогласованию данных.
      { ...selection, features: ['no-such-feature'] },
      summary
    );

    expect(brief).not.toContain('undefined');
    expect(brief).toContain('Key features:');
  });
});
