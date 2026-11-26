// ============================================================
// engineering-iq-privacy/page.js — Privacy Policy для EngineerIQ
// ============================================================
// Страница — политика конфиденциальности приложения "EngineerIQ"
// (iOS, App Store). Раньше здесь лежал текст для Google Play
// с аналитикой и Firebase; приложение переехало на iOS и ничего
// с устройства не отправляет, поэтому текст полностью заменён.
//
// URL страницы: /engineering-iq-privacy
// Вставляется в App Store Connect → App Privacy → Privacy Policy URL:
// https://kata-ten.vercel.app/engineering-iq-privacy
// ============================================================

import type { ReactNode } from 'react';
import { ENGINEERING_IQ_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

// SEO метаданные специально для этой страницы
export const metadata = {
  // Название приложения оставляем — политика относится именно к
  // нему, а не ко всей студии. Название студии допишет
  // title.template: «EngineerIQ Privacy Policy | Kata».
  title: 'EngineerIQ Privacy Policy',
  description: 'Privacy Policy for the EngineerIQ application.',
};

// Константы — обновляй в одном месте
const LAST_UPDATED = '22 August 2026';
const CONTACT_EMAIL = ENGINEERING_IQ_CONTACT_EMAIL;
const APP_NAME = 'EngineerIQ';
const DEVELOPER_NAME = 'Nikolai Oksanenko';

// Политики платёжных партнёров — вынесены в массив,
// чтобы ссылки не дублировались в разметке
const PAYMENT_POLICIES = [
  { label: 'RevenueCat privacy policy', href: 'https://www.revenuecat.com/privacy' },
  { label: 'Apple privacy policy', href: 'https://www.apple.com/legal/privacy/' },
];

export default function EngineeringIQPrivacy() {
  return (
    <div className={styles.container}>
      {/* Заголовок */}
      <h1 className={styles.title}>Privacy Policy</h1>
      <p className={styles.appName}>{APP_NAME}</p>
      <p className={styles.meta}>Last updated: {LAST_UPDATED}</p>

      {/* Вводный параграф */}
      <p className={styles.text}>
        {APP_NAME} (&laquo;the app&raquo;) is developed by {DEVELOPER_NAME}. This policy explains
        what the app does with your information. It is short because the app collects very little.
      </p>

      {/* Что хранится на устройстве — и только там */}
      <Section title="Information stored on your device">
        <p className={styles.text}>
          When you start a test, the app asks for a <strong>first name and last name</strong>.
          These are used only to personalise your result screen and the certificate the app
          generates. They are stored on your device and are never transmitted to us or to anyone
          else.
        </p>
        <p className={styles.text}>
          The app also stores your <strong>quiz results</strong> — score, percentage and the
          answers you gave — so you can review past attempts in the History screen. This is also
          stored only on your device.
        </p>
        <p className={styles.text}>
          You can remove all of this at any time by clearing the history inside the app, or by
          deleting the app from your device. We hold no copy, so there is nothing for us to delete
          on our side.
        </p>
      </Section>

      {/* Явный список того, что НЕ собирается — требование App Store */}
      <Section title="Information we do not collect">
        <p className={styles.text}>
          The app has no accounts, no sign-in and no analytics. It does not collect your email
          address, your contacts, your location, your photos, or any device identifier for
          advertising or tracking purposes. It does not show ads. Your answers to the quiz never
          leave your device.
        </p>
      </Section>

      {/* Покупки — единственное место, где данные уходят наружу */}
      <Section title="Purchases">
        <p className={styles.text}>
          The paid unlock is processed by <strong>Apple</strong> and by <strong>RevenueCat</strong>,
          a purchase infrastructure provider we use to verify that a purchase was completed.
        </p>
        <p className={styles.text}>
          To do this, RevenueCat receives a device identifier and details of the transaction (which
          product was bought and when). It does not receive your name or your quiz answers. Apple
          processes the payment itself; we never see or store your payment details.
        </p>
        <ul className={styles.list}>
          {PAYMENT_POLICIES.map((policy) => (
            <li key={policy.href} className={styles.listItem}>
              {policy.label}:{' '}
              {/* Внешние ссылки открываем в новой вкладке с noopener */}
              <a
                href={policy.href}
                className={styles.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {policy.href}
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {/* Шеринг результата — файл создаётся локально */}
      <Section title="Sharing your result">
        <p className={styles.text}>
          If you choose to share your result or save the certificate, the app creates an image or
          PDF on your device and hands it to the standard iOS share sheet. What happens next is up
          to you — the app does not upload it anywhere.
        </p>
      </Section>

      {/* Дети */}
      <Section title="Children">
        <p className={styles.text}>
          The app is not directed at children and does not knowingly collect information from them.
        </p>
      </Section>

      {/* Изменения политики */}
      <Section title="Changes">
        <p className={styles.text}>
          If this policy changes, the updated version will be posted at this address with a new
          &laquo;Last updated&raquo; date.
        </p>
      </Section>

      {/* Контакты — обязательный раздел для сторов */}
      <Section title="Contact">
        <p className={styles.text}>
          Questions about this policy:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>
    </div>
  );
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

// Переиспользуемый компонент секции: заголовок + содержимое
function Section({ title, children }: SectionProps) {
  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>{title}</h2>
      {children}
    </div>
  );
}
