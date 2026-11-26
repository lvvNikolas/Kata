'use client';

import { useEffect, useRef } from 'react';
import styles from '../styles/ScrollProgress.module.css';

// ============================================================
// ScrollProgress — полоса прогресса чтения вверху страницы
// ============================================================
// Исправлено по сравнению с прежней версией:
//
//   1. Деление на ноль. Если страница не скроллится (короткий
//      контент, страница 404), то scrollHeight === clientHeight,
//      и выражение scrollTop / 0 давало NaN → width: "NaN%".
//   2. Не было первого замера. При заходе по якорю (/#contact)
//      полоса оставалась пустой до первого движения колеса.
//   3. Не было реакции на resize и на изменение высоты контента
//      (раскрытие FAQ, фильтры портфолио) — полоса врала.
//   4. Обработчик скролла теперь throttled через
//      requestAnimationFrame: не более одного пересчёта на кадр.
// ============================================================

export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    // null означает «пересчёт на этот кадр не запланирован» —
    // именно по нему requestUpdate отсекает лишние вызовы.
    let frame: number | null = null;

    const update = () => {
      frame = null;

      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const scrollable = scrollHeight - clientHeight;

      // Защита от деления на ноль на нескроллящихся страницах.
      const pct = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;

      // Ограничиваем 0..100 — на iOS «резиновый» скролл выдаёт
      // отрицательные значения и значения больше максимума.
      bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    };

    // Не пересчитываем чаще одного раза за кадр.
    const requestUpdate = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    // Первый замер сразу — на случай загрузки со скроллом или якорем.
    update();

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    // Высота документа меняется без скролла и resize: раскрылся
    // аккордеон FAQ, отфильтровалось портфолио, догрузились шрифты.
    const resizeObserver = new ResizeObserver(requestUpdate);
    resizeObserver.observe(document.body);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className={styles.track} aria-hidden="true">
      <div ref={barRef} className={styles.bar} />
    </div>
  );
}
