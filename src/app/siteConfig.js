// ============================================================
// siteConfig.js — единая точка настройки сайта
// ============================================================
// Всё, что меняется от окружения к окружению или должно
// совпадать в нескольких местах, живёт здесь. Раньше часть
// значений была продублирована прямо в компонентах — например,
// телефон был записан в Contact.js строкой 'tel:+15623309823'
// отдельно от CONTACT_PHONE_E164, и они могли разъехаться.
// ============================================================

const DEFAULT_SITE_URL = 'https://kata-es4q.vercel.app';

function trimTrailingSlash(value) {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

export const COMPANY_NAME = 'Kata';
export const COMPANY_DESCRIPTION =
  'Expert Mobile Application Developers. We build next-generation iOS and Android apps that reach millions of users.';

export const SITE_URL = trimTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
);

// og:image теперь генерируется на сборке (src/app/opengraph-image.js),
// а эта константа осталась для JSON-LD, где нужен абсолютный URL.
export const OG_IMAGE_URL = `${SITE_URL}/opengraph-image`;

export const CONTACT_EMAIL = 'lvvkatatech@gmail.com';
// Контакт из политики конфиденциальности EngineerIQ (App Store)
export const ENGINEERING_IQ_CONTACT_EMAIL = 'lvvniko7@gmail.com';

// Телефон хранится в двух видах: E.164 — для разметки Schema.org
// и ссылок tel:, человекочитаемый — для показа на странице.
export const CONTACT_PHONE_E164 = '+1-562-330-9823';
export const CONTACT_PHONE_DISPLAY = '+1 562 330 9823';

/**
 * Ссылка для tel: — только плюс и цифры, как требует RFC 3966.
 * Выводится из E.164, чтобы номер не пришлось править в двух местах.
 */
export const CONTACT_PHONE_HREF = `tel:${CONTACT_PHONE_E164.replace(/[^+\d]/g, '')}`;

export const COMPANY_ADDRESS = '40 Pacifica, Irvine, CA 92618, United States';

export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || '';

// Formspree оставлен как запасной канал на случай, если серверный
// /api/contact окажется недоступен. Основной путь — свой эндпоинт.
export const FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() || '';

/**
 * Ссылка на календарь для записи на созвон (Cal.com, Calendly и т.п.).
 * Пример: https://cal.com/katatech/discovery
 * Пока переменная не задана, блок «Book a call» просто не выводится.
 */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || '';

export const TELEGRAM_URL = 'https://t.me/katatech';

export const SOCIAL_LINKS = {
  github: 'https://github.com/katatech',
  linkedin: 'https://linkedin.com/company/katatech',
  instagram: 'https://instagram.com/katatech',
};
