'use client';

import { useCallback, useSyncExternalStore } from 'react';

// ============================================================
// useHtmlAttribute — читает атрибут <html> и следит за ним
// ============================================================
// Настройки темы и анимаций хранятся как атрибуты на <html>:
// data-theme и data-motion. Их выставляет инлайн-скрипт из
// layout.js ещё до первой отрисовки, поэтому именно они, а не
// состояние React, являются источником правды.
//
// ЧТО ЭТО ЧИНИТ:
//
// Раньше кнопки читали атрибут один раз в useEffect и клали в
// своё состояние. Из-за этого команда «Toggle reduced motion» в
// палитре ⌘K меняла атрибут, но кнопка в навбаре продолжала
// показывать старое положение — два источника правды разъезжались.
//
// MutationObserver подписывается на изменения атрибута, откуда бы
// они ни пришли, поэтому любой переключатель теперь виден всем.
// ============================================================

/**
 * @param name — имя атрибута на <html>, например 'data-theme'
 * @param fallback — что вернуть, если атрибута нет (и всегда на сервере)
 */
export function useHtmlAttribute(
  name: string,
  fallback: string | null = null
): string | null {
  const subscribe = useCallback(
    // onChange даёт сам useSyncExternalStore: это колбэк
    // «состояние изменилось, перечитай снимок».
    (onChange: () => void) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: [name],
      });
      return () => observer.disconnect();
    },
    [name]
  );

  const getSnapshot = useCallback(
    () => document.documentElement.getAttribute(name) ?? fallback,
    [name, fallback]
  );

  // На сервере атрибута ещё нет — отдаём значение по умолчанию,
  // чтобы разметка сервера и клиента совпала.
  const getServerSnapshot = useCallback(() => fallback, [fallback]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default useHtmlAttribute;
