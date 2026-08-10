'use client';

// ============================================================
// useOverlay — хук для модальных слоёв
// ============================================================
// Инкапсулирует всё, что должен делать корректный оверлей:
//
//   1. Блокирует скролл страницы, пока открыт (через общий
//      стек из utils/overlay.js — без конфликтов между слоями).
//   2. Закрывается по Escape, но ТОЛЬКО если это верхний слой.
//   3. Ловит фокус внутри себя (focus trap) — Tab не убегает
//      на элементы под модалкой. Требование WCAG 2.4.3.
//   4. Возвращает фокус на элемент, который открыл модалку.
//
// Использование:
//   const panelRef = useRef(null);
//   useOverlay({ id: 'command-palette', open, onClose, ref: panelRef });
// ============================================================

import { useEffect, useRef } from 'react';
import { isTopOverlay, popOverlay, pushOverlay } from '../utils/overlay';

// Селектор всех элементов, которые могут получить фокус с клавиатуры.
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function useOverlay({ id, open, onClose, ref }) {
  // Запоминаем элемент, который был в фокусе до открытия модалки,
  // чтобы вернуть на него фокус при закрытии.
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement;
    pushOverlay(id);

    const onKeyDown = (event) => {
      // Escape закрывает только верхний слой — иначе один Escape
      // схлопнул бы и палитру, и меню под ней.
      if (event.key === 'Escape' && isTopOverlay(id)) {
        event.preventDefault();
        onClose();
        return;
      }

      // Focus trap: заворачиваем Tab по кругу внутри модалки.
      if (event.key !== 'Tab' || !isTopOverlay(id)) return;

      const container = ref?.current;
      if (!container) return;

      const focusable = Array.from(container.querySelectorAll(FOCUSABLE)).filter(
        // offsetParent === null означает display:none — такие пропускаем.
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      // Shift+Tab с первого элемента → прыгаем на последний.
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      // Tab с последнего элемента → возвращаемся на первый.
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      popOverlay(id);

      // Возвращаем фокус туда, откуда модалку открыли.
      // Проверяем isConnected — элемент мог быть удалён из DOM.
      const target = previouslyFocused.current;
      if (target instanceof HTMLElement && target.isConnected) {
        target.focus();
      }
    };
  }, [id, open, onClose, ref]);
}

export default useOverlay;
