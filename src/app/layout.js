// ============================================================
// layout.js — Главный макет всего сайта (Root Layout)
// ============================================================
// Этот файл оборачивает ВСЕ страницы сайта.
// Здесь находятся:
//   - SEO мета-теги (title, description, og, twitter)
//   - Иконки и Web Manifest (для установки сайта на телефон)
//   - Structured Data (JSON-LD) — помогает Google понять сайт
//   - Глобальные компоненты (Navbar, Footer, Loader и т.д.)
// ============================================================

import './globals.css';
import { GiUsaFlag } from 'react-icons/gi';
import { FaGithub, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import Link from 'next/link';
import Navbar from './components/Navbar';
import Loader from './components/Loader';
import CursorGlow from './components/CursorGlow';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import CommandPalette from './components/CommandPalette';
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

// ------------------------------------------------------------
// JSON-LD Structured Data (Schema.org)
// ------------------------------------------------------------
// Это специальный формат данных для поисковиков (Google и др.)
// Говорит Google: "Это организация, вот её адрес, контакты и соцсети"
// Помогает появляться в расширенных результатах поиска (rich snippets)
// ------------------------------------------------------------
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: COMPANY_NAME,
  url: SITE_URL,
  logo: OG_IMAGE_URL,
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
  },
  // Ссылки на соцсети — Google использует их для верификации компании
  sameAs: Object.values(SOCIAL_LINKS),
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Kata — Mobile Application Development',
  description: COMPANY_DESCRIPTION,
  applicationName: COMPANY_NAME,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Kata — Mobile Application Development',
    description:
      'We build next-generation iOS and Android apps. 1M+ active users, 7+ years of expertise.',
    url: SITE_URL,
    siteName: COMPANY_NAME,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kata — Mobile Application Development',
    description:
      'We build next-generation iOS and Android apps. 1M+ active users, 7+ years of expertise.',
    images: [OG_IMAGE_URL],
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.svg', sizes: 'any' },
    ],
    apple: '/favicon.svg',
  },
  manifest: '/site.webmanifest',
  verification: GOOGLE_SITE_VERIFICATION
    ? {
        google: GOOGLE_SITE_VERIFICATION,
      }
    : undefined,
};

export const viewport = {
  themeColor: '#6366f1',
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* ----------------------------------------------------
            JSON-LD Structured Data
            Вставляем данные об организации прямо в HTML
            Google читает это и использует для rich snippets
        ---------------------------------------------------- */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        {/* Глобальные UI компоненты которые видны на всех страницах */}
        <Loader />          {/* Анимация загрузки при первом открытии сайта */}
        <CursorGlow />      {/* Эффект свечения вокруг курсора мыши */}
        <ScrollProgress />  {/* Полоска прогресса скролла вверху страницы */}
        <BackToTop />       {/* Кнопка "вернуться наверх" */}
        <CommandPalette />  {/* Быстрая навигация по Cmd/Ctrl+K */}
        <Navbar />          {/* Навигационное меню */}

        {/* children — это контент каждой конкретной страницы */}
        <main>{children}</main>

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
              <p>© 2026 Kata. All rights reserved.</p>
              <p className="footerAddress">
                <GiUsaFlag /> 40 Pacifica, Irvine, CA 92618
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
                  <FaGithub />
                </a>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  className="footerSocialBtn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  className="footerSocialBtn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <FaInstagram />
                </a>
              </div>
              {/* Юридические страницы — обязательны для Google Play и Apple App Store */}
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
