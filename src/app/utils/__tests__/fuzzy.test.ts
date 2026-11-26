// ============================================================
// Тесты нечёткого поиска
// ============================================================
// Это сердце командной палитры (⌘K): по нему ищутся разделы,
// кейсы и ответы из FAQ. Логика ранжирования здесь не
// самоочевидна — набор числовых бонусов за совпадение в начале
// слова, за идущие подряд символы и штраф за длину, — и
// случайная правка одного коэффициента легко ломает порядок
// выдачи так, что этого никто не заметит.
//
// Поэтому проверяем не конкретные числа (они могут меняться),
// а ОТНОШЕНИЯ: что точное совпадение всегда выше частичного,
// что сокращение находит нужный пункт, что промах — это промах.
// ============================================================

import { describe, it, expect } from 'vitest';
import { fuzzyScore, fuzzyFilter } from '../fuzzy';

describe('fuzzyScore', () => {
  it('пустой запрос совпадает с чем угодно', () => {
    // Пустая строка в поле поиска означает «показать всё»,
    // а не «ничего не нашлось».
    expect(fuzzyScore('Tech Stack', '')).toBe(0);
  });

  it('точное совпадение получает наивысшую оценку', () => {
    const exact = fuzzyScore('contact', 'contact');
    const prefix = fuzzyScore('contact us', 'contact');
    const inside = fuzzyScore('get in contact', 'contact');

    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(inside);
  });

  it('совпадение в начале строки ценнее совпадения в середине', () => {
    expect(fuzzyScore('portfolio page', 'port')).toBeGreaterThan(
      fuzzyScore('our portfolio', 'port')
    );
  });

  it('находит сокращение по первым буквам слов', () => {
    // Главный сценарий, ради которого поиск сделан нечётким:
    // «tstk» должно находить «Tech Stack». Обычный includes()
    // здесь не сработал бы вовсе.
    expect(fuzzyScore('Tech Stack', 'tstk')).toBeGreaterThanOrEqual(0);
  });

  it('регистр не важен', () => {
    expect(fuzzyScore('Privacy Policy', 'privacy')).toBe(
      fuzzyScore('privacy policy', 'privacy')
    );
  });

  it('возвращает -1, когда символов запроса нет в тексте', () => {
    expect(fuzzyScore('Tech Stack', 'zzz')).toBe(-1);
  });

  it('возвращает -1, когда символы идут в другом порядке', () => {
    // Подпоследовательность обязана сохранять порядок:
    // «kcats» — это не «stack» задом наперёд, а промах.
    expect(fuzzyScore('stack', 'kcats')).toBe(-1);
  });

  it('при равном совпадении короткий текст выигрывает у длинного', () => {
    expect(fuzzyScore('Work', 'wk')).toBeGreaterThan(
      fuzzyScore('Work with us on a very long project', 'wk')
    );
  });

  it('не падает на границах строки', () => {
    // Регрессия: раньше проверка «начало слова» обращалась к
    // haystack[index - 1] и при совпадении на нулевой позиции
    // читала элемент с индексом -1.
    expect(() => fuzzyScore('a', 'a')).not.toThrow();
    expect(() => fuzzyScore('', 'a')).not.toThrow();
    expect(fuzzyScore('', 'a')).toBe(-1);
  });
});

describe('fuzzyFilter', () => {
  type Item = { label: string; group?: string };

  const items: Item[] = [
    { label: 'Tech Stack', group: 'Sections' },
    { label: 'Contact', group: 'Sections' },
    { label: 'Privacy Policy', group: 'Pages' },
  ];

  const byLabel = (item: Item) => [item.label, item.group];

  it('пустой запрос возвращает список как есть', () => {
    expect(fuzzyFilter(items, '', byLabel)).toEqual(items);
  });

  it('запрос из одних пробелов считается пустым', () => {
    expect(fuzzyFilter(items, '   ', byLabel)).toEqual(items);
  });

  it('отбрасывает элементы без совпадения', () => {
    const result = fuzzyFilter(items, 'contact', byLabel);
    expect(result).toHaveLength(1);
    expect(result[0]?.label).toBe('Contact');
  });

  it('сортирует по качеству совпадения, лучшее первым', () => {
    const result = fuzzyFilter(items, 'tstk', byLabel);
    expect(result[0]?.label).toBe('Tech Stack');
  });

  it('ищет по всем переданным полям, а не только по первому', () => {
    // «Pages» — это group, а не label.
    const result = fuzzyFilter(items, 'pages', byLabel);
    expect(result[0]?.label).toBe('Privacy Policy');
  });

  it('незаполненное поле не ломает поиск', () => {
    // group необязателен, и getFields вернёт undefined.
    const sparse: Item[] = [{ label: 'Work' }];
    expect(() => fuzzyFilter(sparse, 'work', byLabel)).not.toThrow();
    expect(fuzzyFilter(sparse, 'work', byLabel)).toHaveLength(1);
  });

  it('возвращает пустой список, когда не совпало ничего', () => {
    expect(fuzzyFilter(items, 'qqqq', byLabel)).toEqual([]);
  });
});
