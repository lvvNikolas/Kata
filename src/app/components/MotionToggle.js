'use client';

import { useEffect, useState } from 'react';
import styles from '../styles/MotionToggle.module.css';

// ============================================================
// MotionToggle — тумблер «меньше анимации»
// ============================================================
// На сайте очень много движения: бегущие строки, плавающие орбы,
// параллакс, печатающийся заголовок, конфетти. Системная настройка
// prefers-reduced-motion уважается автоматически (см. globals.css),
// но не у всех она включена — а раздражать движение может кого угодно.
//
// Тумблер выставляет на <html> атрибут data-motion="reduced",
// который в globals.css гасит все анимации и переходы.
// Выбор сохраняется в localStorage и применяется до первой
// отрисовки скриптом из layout.js (чтобы не было вспышки анимации).
// ============================================================

export const MOTION_STORAGE_KEY = 'kata-motion';

export default function MotionToggle() {
  // Стартуем всегда с false, чтобы разметка сервера и клиента
  // совпала. Реальное значение подхватываем в useEffect.
  const [reduced, setReduced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Источник правды — атрибут на <html>: его уже проставил
    // инлайн-скрипт в layout.js, учитывая и localStorage,
    // и системную настройку.
    setReduced(
      document.documentElement.getAttribute('data-motion') === 'reduced'
    );
  }, []);

  const toggle = () => {
    const next = !reduced;
    setReduced(next);

    if (next) {
      document.documentElement.setAttribute('data-motion', 'reduced');
    } else {
      document.documentElement.removeAttribute('data-motion');
    }

    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next ? 'reduced' : 'full');
    } catch {
      // localStorage может быть недоступен (приватный режим Safari,
      // заблокированные куки). Тумблер всё равно работает в рамках сессии.
    }
  };

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      // До гидрации не знаем реального состояния — не врём скринридеру.
      aria-pressed={mounted ? reduced : undefined}
      aria-label={reduced ? 'Enable animations' : 'Reduce animations'}
      title={reduced ? 'Enable animations' : 'Reduce animations'}
    >
      {reduced ? (
        // Перечёркнутая «волна» — анимация выключена
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" strokeLinecap="round" />
          <path d="M4 20L20 4" strokeLinecap="round" />
        </svg>
      ) : (
        // «Волна» — анимация включена
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}
