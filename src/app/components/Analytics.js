'use client';

import { useEffect } from 'react';

// ============================================================
// Analytics — Vercel Web Analytics и Speed Insights
// ============================================================
// ЗАЧЕМ:
//
// На сайте не было вообще никакой аналитики. Невозможно было
// узнать, сколько человек доходит до формы, кто пользуется
// калькулятором и какие кейсы читают. Любые дальнейшие решения
// по сайту были бы гаданием.
//
// ------------------------------------------------------------
// ПОЧЕМУ БЕЗ ПАКЕТА @vercel/analytics
// ------------------------------------------------------------
// Обычно ставят @vercel/analytics и @vercel/speed-insights. Но
// оба пакета — лишь обёртки над скриптами, которые Vercel и так
// отдаёт с самого домена проекта:
//
//   /_vercel/insights/script.js       — Web Analytics
//   /_vercel/speed-insights/script.js — Speed Insights
//
// Подключаем их напрямую. Это работает ровно так же, не тянет
// зависимостей и не увеличивает бандл. Скрипты существуют только
// на развёрнутом проекте Vercel, поэтому локально не грузим —
// иначе в консоли были бы 404 на каждой странице.
// ============================================================

/**
 * Отправляет пользовательское событие в Vercel Web Analytics.
 * Безопасен до загрузки скрипта: тогда просто ничего не делает.
 *
 * @param {string} name — имя события, например 'contact_submitted'
 * @param {Record<string, string | number | boolean>} [data] — доп. поля
 */
export function trackEvent(name, data) {
  if (typeof window === 'undefined') return;
  // window.va появляется после загрузки скрипта аналитики.
  window.va?.('event', { name, ...data });
}

export default function Analytics() {
  useEffect(() => {
    // В разработке скриптов Vercel не существует — не шумим 404.
    if (process.env.NODE_ENV !== 'production') return;

    const scripts = [
      '/_vercel/insights/script.js',
      '/_vercel/speed-insights/script.js',
    ].map((src) => {
      const script = document.createElement('script');
      script.src = src;
      script.defer = true;
      document.head.appendChild(script);
      return script;
    });

    return () => scripts.forEach((script) => script.remove());
  }, []);

  return null;
}
