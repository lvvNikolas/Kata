'use client';

import { useEffect, useState } from 'react';
import styles from '../styles/Loader.module.css';

// ============================================================
// Loader — заставка при первом открытии сайта
// ============================================================
// ЧТО БЫЛО НЕ ТАК:
//
// Заставка держалась ровно 1500 мс и ещё 600 мс гасла —
// независимо от того, готова страница или нет. То есть на
// быстром соединении сайт был готов через 300 мс, но человек
// всё равно 2.1 секунды смотрел на логотип. Это напрямую бьёт
// по Largest Contentful Paint, одной из метрик Core Web Vitals,
// по которым Google ранжирует сайты.
//
// ЧТО СТАЛО:
//
//  1. Заставка уходит, как только страница действительно
//     загрузилась, но живёт не меньше MIN_VISIBLE_MS —
//     иначе на быстром канале она мигнёт и будет раздражать.
//  2. Есть жёсткий предохранитель MAX_VISIBLE_MS: если какой-то
//     ресурс завис, заставка всё равно уйдёт и не заблокирует
//     сайт навсегда.
//  3. Показывается один раз за сессию. При переходах внутри
//     сайта и возврате назад её больше нет.
//  4. При включённом «меньше движения» не показывается вовсе.
// ============================================================

const MIN_VISIBLE_MS = 600;
const MAX_VISIBLE_MS = 2500;
const SESSION_KEY = 'kata-loader-shown';

/**
 * Состояние заставки. Объединение литералов, а не string:
 * опечатка вроде setPhase('fadeout') становится ошибкой сборки.
 */
type Phase = 'visible' | 'fadeOut' | 'gone';

export default function Loader() {
  // visible → fadeOut → gone
  // Стартуем с 'gone', чтобы сервер и первый клиентский рендер
  // совпали: решение показывать заставку принимается только
  // в браузере, где доступны sessionStorage и настройки движения.
  const [phase, setPhase] = useState<Phase>('gone');

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      // sessionStorage недоступен — считаем, что это первый заход.
    }

    if (prefersReducedMotion || alreadyShown) return;

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Не критично: заставка просто покажется ещё раз.
    }

    // ----------------------------------------------------------
    // Показ откладывается на один кадр
    // ----------------------------------------------------------
    // Показывать заставку или нет — известно только в браузере:
    // решение зависит от sessionStorage и системной настройки
    // движения, а на сервере ни того, ни другого нет. Значит,
    // состояние в любом случае меняется после монтирования.
    //
    // requestAnimationFrame переносит это на следующий кадр, а не
    // выполняет синхронно в теле эффекта: React не делает лишний
    // каскадный рендер прямо во время коммита. На это же указывает
    // правило react-hooks/set-state-in-effect.
    // ----------------------------------------------------------
    const showFrame = window.requestAnimationFrame(() => setPhase('visible'));

    const startedAt = Date.now();
    // Идентификаторы таймеров. 0 — «не запущен»: window.setTimeout
    // никогда не возвращает ноль, а clearTimeout(0) безвреден,
    // поэтому в очистке ниже проверка не нужна.
    let fadeTimer = 0;
    let goneTimer = 0;

    const dismiss = () => {
      // Не даём заставке мигнуть: держим минимум MIN_VISIBLE_MS.
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

      fadeTimer = window.setTimeout(() => {
        setPhase('fadeOut');
        // 600 мс — длительность перехода в Loader.module.css.
        goneTimer = window.setTimeout(() => setPhase('gone'), 600);
      }, remaining);
    };

    // Страница могла загрузиться ещё до того, как React смонтировал
    // компонент, — тогда события 'load' уже не будет.
    if (document.readyState === 'complete') {
      dismiss();
    } else {
      window.addEventListener('load', dismiss, { once: true });
    }

    // Предохранитель на случай зависшего ресурса.
    const safetyTimer = window.setTimeout(dismiss, MAX_VISIBLE_MS);

    return () => {
      window.cancelAnimationFrame(showFrame);
      window.removeEventListener('load', dismiss);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(goneTimer);
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`${styles.loader} ${phase === 'fadeOut' ? styles.fadeOut : ''}`}
      // Заставка декоративная: скринридеру она не нужна, ему важен
      // сам контент, который уже есть в DOM под ней.
      aria-hidden="true"
    >
      <div className={styles.inner}>
        <div className={styles.logo}>
          Kata<span className={styles.dot}>.</span>
        </div>
        <div className={styles.track}>
          <div className={styles.fill} />
        </div>
      </div>
    </div>
  );
}
