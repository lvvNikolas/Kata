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

import { useEffect, useRef, type RefObject } from 'react';
import { isTopOverlay, popOverlay, pushOverlay } from '../utils/overlay';

type UseOverlayOptions = {
  /** Уникальный идентификатор слоя: по нему считается, кто сверху. */
  id: string;
  /** Открыт ли слой сейчас. Пока false, хук ничего не делает. */
  open: boolean;
  /** Вызывается, когда слой нужно закрыть (Escape). */
  onClose: () => void;
  /**
   * Ссылка на корневой элемент слоя — внутри него держится фокус.
   * Тип допускает null: ref пуст до первой отрисовки панели.
   */
  ref: RefObject<HTMLElement | null>;
};

// Селектор всех элементов, которые могут получить фокус с клавиатуры.
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function useOverlay({ id, open, onClose, ref }: UseOverlayOptions): void {
  // Запоминаем элемент, который был в фокусе до открытия модалки,
  // чтобы вернуть на него фокус при закрытии. Тип Element, а не
  // HTMLElement: document.activeElement может указывать и на SVG.
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement;
    pushOverlay(id);

    const onKeyDown = (event: KeyboardEvent) => {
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

      // Дженерик у querySelectorAll задаёт тип найденных узлов:
      // без него вернулся бы Element, у которого нет ни
      // offsetParent, ни focus().
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        // offsetParent === null означает display:none — такие пропускаем.
        (el) => el.offsetParent !== null || el === document.activeElement
      );

      // at() вместо [0] и [length-1]: он честно отдаёт undefined
      // при выходе за границы, и проверка ниже это закрывает —
      // иначе на пустом списке мы вызвали бы focus() у undefined.
      const first = focusable.at(0);
      const last = focusable.at(-1);
      if (!first || !last) return;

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
