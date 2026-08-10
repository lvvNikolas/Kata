// ============================================================
// fuzzy.js — нечёткий поиск для командной палитры
// ============================================================
// Раньше палитра фильтровала команды через `haystack.includes(query)`.
// Это означало, что запрос «tstk» не находил «Tech Stack», а
// опечатка убивала выдачу целиком.
//
// Здесь — классический подпоследовательный (subsequence) поиск:
// символы запроса должны встретиться в тексте в том же порядке,
// но не обязательно подряд. Плюс оценка качества совпадения,
// чтобы точные и «по началу слова» результаты шли первыми.
// ============================================================

/**
 * Считает, насколько хорошо `query` совпадает с `text`.
 *
 * @param {string} text  — где ищем
 * @param {string} query — что ищем (уже в нижнем регистре, без пробелов по краям)
 * @returns {number} оценка совпадения; -1 если совпадения нет.
 *                   Чем больше число, тем лучше совпадение.
 */
export function fuzzyScore(text, query) {
  if (!query) return 0;

  const haystack = text.toLowerCase();

  // Быстрые пути для самых сильных совпадений — они всегда
  // должны обгонять любое подпоследовательное.
  if (haystack === query) return 1000;
  if (haystack.startsWith(query)) return 900 - haystack.length;

  const directIndex = haystack.indexOf(query);
  if (directIndex !== -1) {
    // Непрерывное вхождение. Чем ближе к началу — тем выше оценка.
    // +50, если совпадение начинается с начала слова.
    const atWordStart = directIndex === 0 || /\s|[-_/]/.test(haystack[directIndex - 1]);
    return 700 - directIndex + (atWordStart ? 50 : 0);
  }

  // Подпоследовательный проход: идём по тексту и «съедаем» символы запроса.
  let score = 0;
  let queryIndex = 0;
  let previousMatchIndex = -1;

  for (let i = 0; i < haystack.length && queryIndex < query.length; i += 1) {
    if (haystack[i] !== query[queryIndex]) continue;

    // Идущие подряд символы ценнее разбросанных.
    if (previousMatchIndex === i - 1) score += 8;
    // Совпадение в начале слова — сильный сигнал ("tech stack" ← "ts").
    if (i === 0 || /\s|[-_/]/.test(haystack[i - 1])) score += 12;

    score += 1;
    previousMatchIndex = i;
    queryIndex += 1;
  }

  // Не все символы запроса нашлись — это не совпадение.
  if (queryIndex < query.length) return -1;

  // Короткие тексты при равном счёте предпочтительнее длинных.
  return score - haystack.length * 0.05;
}

/**
 * Фильтрует и сортирует список по нечёткому совпадению.
 *
 * @param {Array} items — что фильтруем
 * @param {string} rawQuery — поисковая строка как её ввёл пользователь
 * @param {(item: any) => string[]} getFields — какие поля элемента искать
 * @returns {Array} отфильтрованный и отсортированный список
 */
export function fuzzyFilter(items, rawQuery, getFields) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return items;

  return items
    .map((item) => {
      // Берём лучшую оценку среди всех полей элемента:
      // совпадение по названию не должно теряться из-за
      // длинного описания рядом.
      const best = getFields(item).reduce((max, field) => {
        const score = fuzzyScore(field ?? '', query);
        return score > max ? score : max;
      }, -1);

      return { item, score: best };
    })
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}
