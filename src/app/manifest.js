import { COMPANY_NAME } from './siteConfig';

// ============================================================
// manifest.js — Web App Manifest
// ============================================================
// Заменяет статический public/site.webmanifest. Next отдаёт этот
// файл по адресу /manifest.webmanifest и сам вставляет <link>
// в <head> каждой страницы — вручную прописывать не нужно.
//
// ГЛАВНОЕ ИСПРАВЛЕНИЕ:
// В старом манифесте была единственная иконка — SVG, помеченная
// как "any maskable". Из-за этого:
//   - Chrome не считал сайт устанавливаемым: для установки нужны
//     растровые иконки 192×192 и 512×512;
//   - пометка maskable была неверной. Chrome обрезает такие
//     иконки под круг, оставляя видимой лишь центральную зону
//     ~80%, и у нашего знака отрезало бы углы буквы «K».
//
// Теперь: PNG нужных размеров (см. scripts/generate-icons.mjs)
// с честным purpose: "any". SVG оставлен первым — браузеры,
// которые его понимают, возьмут самый чёткий вариант.
// ============================================================

export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: `${COMPANY_NAME} — Mobile Application Development`,
    short_name: COMPANY_NAME,
    description:
      'Expert Mobile Application Development Studio. We build next-generation iOS and Android apps.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030712',
    theme_color: '#6366f1',
    categories: ['business', 'developer', 'productivity'],
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
