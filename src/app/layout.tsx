// ============================================================
// layout.js — Главный макет всего сайта (Root Layout)
// ============================================================
// Этот файл оборачивает ВСЕ страницы сайта.
// Здесь находятся:
//   - SEO мета-теги (title, description, og, twitter)
//   - Structured Data (JSON-LD) — помогает Google понять сайт
//   - Глобальные компоненты (Navbar, Footer, Loader и т.д.)
//   - Скрипт, применяющий настройку «меньше анимации» до отрисовки
// ============================================================

import './globals.css';
import { Geist } from 'next/font/google';
import { GiUsaFlag, FaGithub, FaLinkedinIn, FaInstagram } from './components/icons';
import Link from 'next/link';
import Navbar from './components/Navbar';
import Loader from './components/Loader';
import CursorGlow from './components/CursorGlow';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import CommandPalette from './components/CommandPalette';
import HashScroll from './components/HashScroll';
import Analytics from './components/Analytics';
import {
  COMPANY_DESCRIPTION,
  COMPANY_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE_E164,
  GOOGLE_SITE_VERIFICATION,
  OG_IMAGE_URL,
  SITE_URL,
  SOCIAL_LINKS,
} from './siteConfig';
import { APPS_SHIPPED, FIRST_YEAR } from './data/stats';

// ============================================================
// Шрифты
// ============================================================
// ЧТО БЫЛО НЕ ТАК
//
// Сайт рисовался системным шрифтом: в globals.css стоял стек
// -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', …
// То есть на macOS это был San Francisco, на Windows — Segoe UI,
// на Android — Roboto. Одна и та же страница выглядела по-разному
// на каждой платформе, а никакой типографики у сайта не было.
//
// При этом в проекте ЛЕЖАЛИ файлы шрифта — src/app/fonts/
// GeistVF.woff и GeistMonoVF.woff, 134 КБ, — и не подключались
// ниоткуда. Их кто-то положил и забыл.
//
// ПОЧЕМУ next/font/google, А НЕ next/font/local С ТЕМИ ФАЙЛАМИ
//
// Файлы были в формате WOFF. WOFF2 при том же качестве примерно
// на треть легче, и Geist есть в Google Fonts именно в WOFF2.
// Сконвертировать локально нечем (ни fonttools, ни woff2_compress
// в окружении нет), поэтому берём готовый WOFF2.
//
// Запросов к Google из браузера при этом НЕ будет: next/font
// скачивает файл на этапе сборки и раздаёт его с нашего домена.
// Заодно шрифт автоматически урезается до нужных наборов
// символов, чего у локальных файлов не было.
//
// Единственное следствие: сборке нужен доступ в сеть при первом
// обращении (дальше шрифт лежит в .next/cache). Проект собирается
// на Vercel, так что это не ограничение.
// ============================================================

const geistSans = Geist({
  // Latin — сам сайт, latin-ext — типографские символы вроде «—»
  // в диапазонах лет. Кириллицу не берём: интерфейс англоязычный,
  // а каждый лишний набор символов — лишние килобайты.
  subsets: ['latin', 'latin-ext'],
  // Переменный шрифт: один файл на все насыщенности от 100 до 900.
  // Отдельные веса подключать не нужно.
  weight: 'variable',
  // swap — текст виден сразу системным шрифтом и подменяется, как
  // только загрузится свой. Пустой экран в ожидании шрифта хуже,
  // чем короткая подмена, и Next подбирает метрики фолбэка так,
  // чтобы подмена не сдвигала вёрстку (CLS остаётся нулевым).
  display: 'swap',
  // Имя CSS-переменной: подставляется в --font-sans в globals.css.
  variable: '--font-geist-sans',
});

// ------------------------------------------------------------
// ПОЧЕМУ НЕТ GEIST MONO
// ------------------------------------------------------------
// Моноширинный Geist сюда напрашивался для пары с основным,
// но замер показал цену: +40 КБ шрифтов на каждой странице.
// Во всём проекте моноширинный текст — это три значка клавиш
// (↑ ↓ ↵) в подсказке командной палитры. Сорок килобайт ради
// трёх символов не окупаются, тем более что системный
// моношрифт на каждой платформе и так выглядит уместно.
//
// Токен --font-mono в globals.css остался и указывает на
// системный стек; если моноширинного текста станет заметно
// больше, вернуть сюда Geist_Mono — одна строка.
// ------------------------------------------------------------

// Короткое описание для превью в соцсетях. Вынесено в константу,
// потому что нужно и в openGraph, и в twitter: раньше один и тот
// же текст был записан там дважды и мог разъехаться.
const SOCIAL_DESCRIPTION =
  `iOS and Android apps, designed and shipped. ${APPS_SHIPPED} apps released since ${FIRST_YEAR}.`;

// ------------------------------------------------------------
// JSON-LD Structured Data (Schema.org)
// ------------------------------------------------------------
// Специальный формат данных для поисковиков. Раньше здесь была
// только Organization; теперь добавлены:
//
//   - ProfessionalService — сообщает Google, что это сервисная
//     компания с адресом и зоной обслуживания, а не просто сайт;
//   - WebSite — связывает домен с брендом;
//   - hasOfferCatalog — перечисляет услуги студии.
//
// Всё объединено через @graph: одна разметка вместо трёх
// отдельных <script>, элементы ссылаются друг на друга по @id.
// ------------------------------------------------------------
const organizationId = `${SITE_URL}/#organization`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'ProfessionalService'],
      '@id': organizationId,
      name: COMPANY_NAME,
      url: SITE_URL,
      // Логотип бренда, а не фотография человека: Google
      // использует это поле в панели знаний.
      logo: `${SITE_URL}/favicon.svg`,
      image: OG_IMAGE_URL,
      description: COMPANY_DESCRIPTION,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '40 Pacifica',
        addressLocality: 'Irvine',
        addressRegion: 'CA',
        postalCode: '92618',
        addressCountry: 'US',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: CONTACT_PHONE_E164,
        contactType: 'customer service',
        email: CONTACT_EMAIL,
        availableLanguage: ['English'],
      },
      // Ссылки на соцсети — Google использует их для верификации компании
      sameAs: Object.values(SOCIAL_LINKS),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Mobile development services',
        itemListElement: [
          'Mobile App Development',
          'UX / UI Design',
          'Support & Maintenance',
        ].map((service) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: service },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: COMPANY_NAME,
      publisher: { '@id': organizationId },
    },
  ],
};

// ------------------------------------------------------------
// Скрипт, выполняемый ДО первой отрисовки
// ------------------------------------------------------------
// Читает сохранённый выбор пользователя (или системную настройку)
// и сразу ставит атрибут на <html>. Без этого страница успевала
// показать анимацию, и только потом её выключал React — заметная
// вспышка движения именно у тех людей, которые просили её убрать.
//
// Скрипт намеренно крошечный и синхронный: он должен успеть
// отработать до первого кадра.
// ------------------------------------------------------------
const preferencesScript = `
(function() {
  var root = document.documentElement;
  try {
    // Тема: сохранённый выбор важнее системной настройки.
    var storedTheme = localStorage.getItem('kata-theme');
    var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = storedTheme || (prefersLight ? 'light' : 'dark');
    root.setAttribute('data-theme', theme);

    // Анимации: та же логика.
    var storedMotion = localStorage.getItem('kata-motion');
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var reduced = storedMotion ? storedMotion === 'reduced' : prefersReduced;
    if (reduced) root.setAttribute('data-motion', 'reduced');
  } catch (e) {
    // localStorage недоступен — остаётся тема по умолчанию.
  }
})();
`;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kata — Mobile Application Development',
    // Дочерние страницы подставляют своё название в шаблон.
    template: `%s | ${COMPANY_NAME}`,
  },
  description: COMPANY_DESCRIPTION,
  applicationName: COMPANY_NAME,
  alternates: {
    canonical: '/',
  },
  // Описание для соцсетей собирается из тех же выведенных цифр,
  // что и остальной сайт. Прежний текст заявлял «1M+ active
  // users, 7+ years of expertise» — первая половина ничем не
  // подтверждалась. Подробнее — в комментарии к data/stats.ts.
  openGraph: {
    title: 'Kata — Mobile Application Development',
    description: SOCIAL_DESCRIPTION,
    url: SITE_URL,
    siteName: COMPANY_NAME,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kata — Mobile Application Development',
    description: SOCIAL_DESCRIPTION,
  },
  // ------------------------------------------------------------
  // Иконки
  // ------------------------------------------------------------
  // Раньше apple-touch-icon указывал на SVG. iOS его не понимает
  // и вместо логотипа ставила на домашний экран скриншот страницы.
  // Теперь для Apple отдаём настоящий PNG 180×180.
  // PNG-файлы генерирует scripts/generate-icons.mjs из favicon.svg.
  //
  // og:image здесь не указан намеренно: его формирует
  // opengraph-image.js — правильные 1200×630 вместо тяжёлого фото.
  // ------------------------------------------------------------
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  verification: GOOGLE_SITE_VERIFICATION
    ? {
        google: GOOGLE_SITE_VERIFICATION,
      }
    : undefined,
};

export const viewport = {
  // Цвет строки браузера отдельно для каждой темы.
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
  // Сайт поддерживает обе темы, поэтому системные элементы
  // (скроллбары, поля форм) должны следовать за выбранной.
  // Конкретную тему задаёт color-scheme в globals.css.
  colorScheme: 'light dark',
};

// LayoutProps — глобальный тип, который Next генерирует в
// .next/types на основе фактического дерева роутов. Импорт не
// нужен; '/' означает корневой макет. Так тип children и
// возможных параллельных слотов берётся из самого приложения,
// а не описывается руками.
export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // Класс шрифта объявляет CSS-переменную --font-geist-sans
      // на корневом элементе. Дальше её подхватывает токен
      // --font-sans в globals.css, поэтому в самих компонентах
      // про шрифты знать не нужно.
      className={geistSans.variable}
      // Next 16 больше не подменяет scroll-behavior при переходах
      // автоматически. Без этого атрибута каждая клиентская
      // навигация плавно «проезжала» бы всю страницу до верха.
      data-scroll-behavior="smooth"
      // Инлайн-скрипт ниже проставляет здесь data-theme и data-motion
      // ДО гидрации — иначе была бы вспышка чужой темы. Сервер об
      // этих атрибутах не знает, и React справедливо ругался бы на
      // расхождение. Подавляем предупреждение именно для <html>:
      // на детей оно не распространяется, поэтому настоящие
      // расхождения внутри приложения останутся видимыми.
      suppressHydrationWarning
    >
      <head>
        {/* Применяем тему и настройку анимаций до первого кадра */}
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />

        {/* ----------------------------------------------------
            JSON-LD Structured Data
            Google читает это и использует для rich snippets
        ---------------------------------------------------- */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* ----------------------------------------------------
            Фолбэк для отключённого JavaScript
            ----------------------------------------------------
            Компонент Reveal рендерит блоки с opacity: 0 и
            показывает их через IntersectionObserver. Без JS
            наблюдатель не запустится, и весь контент остался бы
            невидимым — а вместе с ним и текст для поисковика.
        ---------------------------------------------------- */}
        <noscript>
          <style>{`
            .revealRoot {
              opacity: 1 !important;
              transform: none !important;
            }
          `}</style>
        </noscript>
      </head>
      {/*
        suppressHydrationWarning здесь не «затыкает баги», а решает
        конкретную проблему: расширения браузера (Grammarly, менеджеры
        паролей, переводчики) дописывают в <body> свои атрибуты
        ДО того, как загрузится React. Разметка сервера и клиента
        расходится, и в консоли появляется ошибка гидрации, которую
        разработчик исправить не может.

        Важно: атрибут действует только на сам этот элемент и НЕ
        распространяется на детей — настоящие расхождения внутри
        приложения по-прежнему будут видны.
      */}
      <body suppressHydrationWarning>
        {/* Первая цель по Tab — переход сразу к контенту */}
        <a href="#main-content" className="skipLink">
          Skip to content
        </a>

        {/* Глобальные UI компоненты которые видны на всех страницах */}
        <Loader />          {/* Анимация загрузки при первом открытии сайта */}
        <CursorGlow />      {/* Эффект свечения вокруг курсора мыши */}
        <ScrollProgress />  {/* Полоска прогресса скролла вверху страницы */}
        <BackToTop />       {/* Кнопка "вернуться наверх" */}
        <CommandPalette />  {/* Быстрая навигация по Cmd/Ctrl+K */}
        <HashScroll />      {/* Доводит до якоря при переходе на /#section */}
        <Analytics />       {/* Vercel Web Analytics + Speed Insights */}
        <Navbar />          {/* Навигационное меню */}

        {/* children — это контент каждой конкретной страницы */}
        <main id="main-content">{children}</main>

        {/* ----------------------------------------------------
            Footer — подвал сайта
            Содержит: логотип, копирайт, адрес, соцсети, ссылки на
            Privacy Policy и Terms of Use (обязательны для App Store)
        ---------------------------------------------------- */}
        <footer className="footer">
          <div className="footerContainer">
            <div className="footerLeft">
              <span className="footerLogo">
                Kata<span className="footerDot">.</span>
              </span>
              {/* Год берётся из системного времени — иначе копирайт
                  устаревает каждое 1 января и его забывают править. */}
              <p>© {new Date().getFullYear()} Kata. All rights reserved.</p>
              <p className="footerAddress">
                <GiUsaFlag aria-hidden="true" /> 40 Pacifica, Irvine, CA 92618
              </p>
            </div>
            <div className="footerRight">
              {/* Ссылки на соцсети */}
              <div className="footerSocials">
                <a
                  href={SOCIAL_LINKS.github}
                  className="footerSocialBtn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  <FaGithub aria-hidden="true" />
                </a>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  className="footerSocialBtn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn aria-hidden="true" />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  className="footerSocialBtn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <FaInstagram aria-hidden="true" />
                </a>
              </div>
              {/* Юридические страницы — обязательны для Google Play и Apple App Store */}
              <Link href="/work" className="footerLink">
                Work
              </Link>
              <Link href="/privacy-policy" className="footerLink">
                Privacy Policy
              </Link>
              <Link href="/terms-of-use" className="footerLink">
                Terms of Use
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
