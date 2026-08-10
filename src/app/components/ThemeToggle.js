'use client';

import { useEffect, useState } from 'react';
import styles from '../styles/MotionToggle.module.css';

// ============================================================
// ThemeToggle — переключатель светлой и тёмной темы
// ============================================================
// Раньше сайт был только тёмным: цвета были захардкожены в
// каждом CSS-модуле. Теперь вся палитра описана переменными в
// globals.css, а светлая тема — это переопределение того же
// набора имён при data-theme="light" на <html>.
//
// Выбор пользователя хранится в localStorage и применяется
// скриптом из layout.js ДО первой отрисовки. Если выбора нет,
// берётся системная настройка prefers-color-scheme.
//
// Стили переиспользуются из MotionToggle — кнопки одинаковые
// по форме и стоят рядом в навбаре.
// ============================================================

export const THEME_STORAGE_KEY = 'kata-theme';

export default function ThemeToggle() {
  // Стартуем с 'dark', чтобы разметка сервера и клиента совпала.
  // Настоящее значение читаем после монтирования.
  const [theme, setTheme] = useState('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Источник правды — атрибут на <html>: его уже выставил
    // инлайн-скрипт с учётом localStorage и системной темы.
    setTheme(
      document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark'
    );
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);

    if (next === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Приватный режим — выбор проживёт до конца сессии.
    }
  };

  const isLight = theme === 'light';

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      aria-pressed={mounted ? isLight : undefined}
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
    >
      {isLight ? (
        // Луна — предложение переключиться на тёмную
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path
            d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        // Солнце — предложение переключиться на светлую
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}
