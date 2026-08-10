'use client';

import { useEffect, useState } from 'react';
import styles from '../styles/BackToTop.module.css';

// ============================================================
// BackToTop — кнопка «наверх»
// ============================================================
// Исправлено: раньше компонент только подписывался на scroll и
// не делал первого замера. Если пользователь перезагружал уже
// пролистанную страницу (или заходил по якорю), кнопка не
// появлялась до тех пор, пока он не тронет колесо мыши.
// ============================================================

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => setVisible(window.scrollY > 500);

    // Первый замер сразу при монтировании — вот этого не хватало.
    check();

    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  const scrollToTop = () => {
    // Уважаем системную настройку «меньше движения»:
    // мгновенный переход вместо долгой плавной прокрутки.
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <button
      type="button"
      className={`${styles.btn} ${visible ? styles.visible : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      // Пока кнопка невидима, она не должна быть достижима по Tab.
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        className={styles.icon}
        aria-hidden="true"
      >
        <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
