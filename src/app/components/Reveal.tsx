'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';

// ============================================================
// Reveal — плавное появление блока при попадании во вьюпорт
// ============================================================
// ПОЧЕМУ НЕ ЧЕРЕЗ `mounted`-флаг (как было в первой версии):
//
// Тогда на первом рендере стилей не было вовсе, а после
// useEffect ставился opacity: 0. Получалась последовательность:
//
//   кадр 1: контент ВИДЕН (стилей нет)
//   кадр 2: контент СКРЫТ (setMounted → opacity: 0)
//   кадр 3: контент проявляется (сработал IntersectionObserver)
//
// То есть всё, что уже находилось во вьюпорте при загрузке,
// заметно моргало.
//
// Теперь скрытое состояние рендерится ОДИНАКОВО на сервере и на
// клиенте — рассинхрона гидрации нет, и лишнего кадра тоже.
// Для случая «JS отключён» в layout.js есть <noscript>-стиль,
// который принудительно показывает все .revealRoot.
//
// Видимость ВЫЧИСЛЯЕТСЯ, а не хранится отдельным состоянием для
// каждого случая: при «меньше движения» блок виден сразу, без
// setState внутри эффекта и без лишнего перерисовывания.
// ============================================================

// ------------------------------------------------------------
// Про убранный проп `as`
// ------------------------------------------------------------
// Раньше компонент принимал `as`, чтобы рендериться не только
// как <div>. Ни один из восьми вызовов его не передавал, то есть
// это был неиспользуемый параметр, который при типизации требовал
// бы полиморфных дженериков и объединения типов ref. Убран.
// Если понадобится обёртка другим тегом — проще обернуть сам
// Reveal, чем возвращать полиморфизм.
// ------------------------------------------------------------
type RevealProps = {
  children: ReactNode;
  /** Задержка появления в секундах — для каскада соседних карточек. */
  delay?: number;
  className?: string;
  /** Дополнительные стили. Накладываются поверх анимационных. */
  style?: CSSProperties;
};

export default function Reveal({
  children,
  delay = 0,
  className = '',
  style = {},
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [intersected, setIntersected] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Просили меньше движения — показываем сразу, ничего не анимируя.
  const visible = prefersReducedMotion || intersected;

  useEffect(() => {
    // Наблюдатель не нужен: блок и так уже показан.
    if (prefersReducedMotion) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Наблюдаемый элемент один, но колбэк всегда отдаёт массив.
        const entry = entries.at(0);
        if (!entry) return;

        if (entry.isIntersecting) {
          setIntersected(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={ref}
      // Класс нужен <noscript>-фолбэку, чтобы показать контент
      // пользователям с отключённым JavaScript.
      className={`revealRoot ${className}`.trim()}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: prefersReducedMotion
          ? 'none'
          : `opacity 0.75s ease ${delay}s, transform 0.75s ease ${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
