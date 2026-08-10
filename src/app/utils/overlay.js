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
const overlayStack = [];

// Значение `body.overflow`, которое было до первой блокировки.
// Нужно, чтобы вернуть страницу ровно в исходное состояние.
let savedOverflow = null;

// Ширина полосы прокрутки — компенсируем её, чтобы при скрытии
// скролла страница не «дёргалась» вправо на десктопе.
let savedPaddingRight = null;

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
  body.style.overflow = savedOverflow;
  body.style.paddingRight = savedPaddingRight;

  savedOverflow = null;
  savedPaddingRight = null;
}

/**
 * Регистрирует оверлей как открытый.
 * @param {string} id — уникальный идентификатор слоя ('navbar-drawer', 'command-palette')
 */
export function pushOverlay(id) {
  if (typeof document === 'undefined') return;
  // Защита от повторной регистрации того же слоя.
  if (overlayStack.includes(id)) return;

  overlayStack.push(id);
  lockScroll();
}

/**
 * Снимает оверлей. Скролл разблокируется только если это был последний слой.
 * @param {string} id — тот же идентификатор, что был передан в pushOverlay
 */
export function popOverlay(id) {
  if (typeof document === 'undefined') return;

  const index = overlayStack.indexOf(id);
  if (index !== -1) overlayStack.splice(index, 1);

  if (overlayStack.length === 0) unlockScroll();
}

/**
 * Проверяет, является ли слой самым верхним.
 * Используется, чтобы Escape закрывал только верхнюю модалку.
 * @param {string} id
 * @returns {boolean}
 */
export function isTopOverlay(id) {
  return overlayStack[overlayStack.length - 1] === id;
}
