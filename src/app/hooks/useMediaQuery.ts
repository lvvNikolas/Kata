'use client';

import { useCallback, useSyncExternalStore } from 'react';

// ============================================================
// useMediaQuery — чтение медиазапроса без рассинхрона гидрации
// ============================================================
// ЗАЧЕМ ИМЕННО useSyncExternalStore, А НЕ useState + useEffect
//
// Раньше в нескольких компонентах было так:
//
//   const [isDesktop, setIsDesktop] = useState(false);
//   useEffect(() => { setIsDesktop(matchMedia(...).matches); }, []);
//
// Это работает, но плохо по трём причинам, и правило
// react-hooks/set-state-in-effect справедливо на него ругается:
//
//   1. Лишний каскад рендеров: компонент рисуется со значением
//      по умолчанию, тут же обновляет состояние и рисуется снова.
//   2. Значение не следит за изменениями. Пользователь включил
//      «уменьшить движение» в системных настройках или подключил
//      мышь к планшету — старый код об этом не узнает.
//   3. Логика чтения внешнего состояния размазана по компонентам.
//
// useSyncExternalStore создан ровно для этого случая: он читает
// состояние из внешнего источника (здесь — движок медиазапросов
// браузера), подписывается на его изменения и умеет отдавать
// отдельное значение для серверного рендера.
//
// На сервере всегда false: медиазапросов там нет, а разметка
// сервера и клиента обязана совпасть.
// ============================================================

/**
 * @param query — медиазапрос в синтаксисе CSS, например '(min-width: 768px)'
 * @returns совпадает ли запрос сейчас. На сервере всегда false.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    // onChange приходит от useSyncExternalStore и означает
    // «перечитай снимок»: сам объект события нам не нужен.
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);

  // Третий аргумент — значение для серверного рендера.
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Пользователь просил уменьшить количество движения.
 * Отдельная обёртка, потому что запрос используется почти везде.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

export default useMediaQuery;
