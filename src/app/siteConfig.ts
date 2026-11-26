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

/**
 * Убирает завершающий слэш: SITE_URL склеивается с путями через
 * шаблонные строки, и двойной слэш в `${SITE_URL}/work` ломал бы
 * канонические адреса.
 */
function trimTrailingSlash(value: string): string {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

export const COMPANY_NAME = 'Kata';

// Описание уходит в <meta name="description">, в разметку
// Organization и в превью для соцсетей, поэтому оно должно быть
// проверяемым. Прежний вариант заканчивался словами «apps that
// reach millions of users» — заявление о масштабе, за которым не
// стояло никаких данных. Теперь описание говорит о том, что
// студия делает, а не сколько у неё пользователей.
export const COMPANY_DESCRIPTION =
  'Mobile application development studio. We design and ship iOS and Android apps — from first prototype to store launch and ongoing support.';

export const SITE_URL = trimTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
);

// og:image теперь генерируется на сборке (src/app/opengraph-image.js),
// а эта константа осталась для JSON-LD, где нужен абсолютный URL.
export const OG_IMAGE_URL = `${SITE_URL}/opengraph-image`;

export const CONTACT_EMAIL = 'lvvkatatech@gmail.com';
// Контакт из политики конфиденциальности EngineerIQ (App Store)
export const ENGINEERING_IQ_CONTACT_EMAIL = 'lvvniko7@gmail.com';
// Контакт для страниц Old School Repbook: политика, поддержка и
// удаление данных. Вынесен отдельной константой, а не взят из
// CONTACT_EMAIL студии, по той же причине, что и у EngineerIQ:
// адрес уходит в App Store Connect и в Google Play как канал
// поддержки конкретного приложения, и менять его нужно будет
// независимо от общей почты студии.
export const OLD_SCHOOL_REPBOOK_CONTACT_EMAIL = 'lvvniko7@gmail.com';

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
