'use client';

import { useEffect, useRef, useState } from 'react';

// ============================================================
// Reveal — плавное появление блока при попадании во вьюпорт
// ============================================================
// ПОЧЕМУ НЕ ЧЕРЕЗ `mounted`-флаг (как было раньше):
//
// Старая версия на первом рендере не выдавала никаких стилей,
// а после useEffect ставила opacity: 0. Получалась така
// последовательность кадров:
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
// ============================================================

export default function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
  style = {},
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Если пользователь просил меньше анимации — показываем сразу,
    // без наблюдателя и без перехода.
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    // IntersectionObserver может не успеть отработать до первого
    // кадра, поэтому дополнительно проверяем позицию сразу:
    // элемент уже во вьюпорте — показываем без ожидания.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      // Класс нужен <noscript>-фолбэку, чтобы показать контент
      // пользователям с отключённым JavaScript.
      className={`revealRoot ${className}`.trim()}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.75s ease ${delay}s, transform 0.75s ease ${delay}s`,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}
