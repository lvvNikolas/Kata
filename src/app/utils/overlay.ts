// ============================================================
// overlay.js — Единый менеджер модальных слоёв (оверлеев)
// ============================================================
// ЗАЧЕМ ЭТО НУЖНО:
//
// На сайте есть несколько всплывающих слоёв: мобильное меню
// (Navbar drawer) и командная палитра (CommandPalette, ⌘K).
// Раньше каждый из нихсамостоятельно писал в
// `document.body.style.overflow`, и они конфликтовали:
//
//   1. Открыл меню   → body.overflow = 'hidden'
//   2. Открыл палитру из меню → меню закрывается и сбрасывает
//      overflow в '', хотя палитра ещё открыта → страница
//      скроллится под модалкой.
//
// Та же проблема с клавишей Escape: оба слоя вешали свой
// глобальный обработчик, поэтому один Escape закрывал сразу оба.
//
// РЕШЕНИЕ — стек оверлеев с подсчётом ссылок:
//   - Блокировка скролла включается при первом слое и снимается
//     только когда закрылся последний (refcount).
//   - Escape обрабатывает только ВЕРХНИЙ слой стека.
// ============================================================

// Стек открытых оверлеев. Последний элемент — самый верхний слой.
const overlayStack: string[] = [];

// Значение `body.overflow`, которое было до первой блокировки.
// Нужно, чтобы вернуть страницу ровно в исходное состояние.
// null означает «блокировки сейчас нет» — именно по этому
// признаку lockScroll понимает, что он первый.
let savedOverflow: string | null = null;

// Ширина полосы прокрутки — компенсируем её, чтобы при скрытии
// скролла страница не «дёргалась» вправо на десктопе.
let savedPaddingRight: string | null = null;

function lockScroll() {
  // Блокируем только один раз — при появлении первого оверлея.
  if (savedOverflow !== null) return;

  const { body } = document;
  // Разница между шириной окна и шириной документа = ширина скроллбара.
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

  savedOverflow = body.style.overflow;
  savedPaddingRight = body.style.paddingRight;

  body.style.overflow = 'hidden';
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${scrollbarWidth}px`;
  }
}

function unlockScroll() {
  if (savedOverflow === null) return;

  const { body } = document;
  // `?? ''` — сброс в «значение не задано». Оба поля мы сами
  // записали в lockScroll, так что null тут недостижим, но тип
  // обязывает: CSSStyleDeclaration принимает только строку.
  body.style.overflow = savedOverflow ?? '';
  body.style.paddingRight = savedPaddingRight ?? '';

  savedOverflow = null;
  savedPaddingRight = null;
}

/**
 * Регистрирует оверлей как открытый.
 * @param id — уникальный идентификатор слоя ('navbar-drawer', 'command-palette')
 */
export function pushOverlay(id: string): void {
  if (typeof document === 'undefined') return;
  // Защита от повторной регистрации того же слоя.
  if (overlayStack.includes(id)) return;

  overlayStack.push(id);
  lockScroll();
}

/**
 * Снимает оверлей. Скролл разблокируется только если это был последний слой.
 * @param id — тот же идентификатор, что был передан в pushOverlay
 */
export function popOverlay(id: string): void {
  if (typeof document === 'undefined') return;

  const index = overlayStack.indexOf(id);
  if (index !== -1) overlayStack.splice(index, 1);

  if (overlayStack.length === 0) unlockScroll();
}

/**
 * Проверяет, является ли слой самым верхним.
 * Используется, чтобы Escape закрывал только верхнюю модалку.
 */
export function isTopOverlay(id: string): boolean {
  return overlayStack[overlayStack.length - 1] === id;
}
