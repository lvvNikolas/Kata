'use client';

import { useEffect, useRef } from 'react';
import styles from '../styles/CursorGlow.module.css';
import { useMediaQuery } from '../hooks/useMediaQuery';

// ============================================================
// CursorGlow — мягкое свечение, следующее за курсором
// ============================================================
// Показывается только там, где есть точный указатель: на тач-
// экранах курсора нет, и эффект был бы бессмысленным грузом.
//
// Раньше проверка жила в useState + useEffect и вызывала лишний
// каскад рендеров, а также не реагировала, если к планшету
// подключили мышь. Теперь это useSyncExternalStore внутри
// useMediaQuery — значение всегда актуально.
// ============================================================

export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery('(pointer: fine)');

  useEffect(() => {
    if (!isDesktop) return;

    const el = glowRef.current;
    if (!el) return;

    // Идентификатор кадра анимации. 0 — валидное «ещё не запущен»:
    // requestAnimationFrame всегда возвращает число больше нуля.
    let raf = 0;
    // Стартуем далеко за пределами экрана, чтобы свечение не
    // мигнуло в углу до первого движения мыши.
    let currentX = -300;
    let currentY = -300;
    let targetX = -300;
    let targetY = -300;

    const onMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    // Свечение догоняет курсор с задержкой: каждый кадр смещаемся
    // на 8% оставшегося расстояния. Получается плавный «шлейф»
    // без хранения истории позиций.
    const animate = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [isDesktop]);

  if (!isDesktop) return null;

  return <div ref={glowRef} className={styles.glow} aria-hidden="true" />;
}
