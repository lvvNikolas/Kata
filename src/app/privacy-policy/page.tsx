// ============================================================
// privacy-policy/page.js — Страница политики конфиденциальности
// ============================================================
// Эта страница ОБЯЗАТЕЛЬНА для публикации приложений в:
//   - Google Play Store (требует ссылку на Privacy Policy)
//   - Apple App Store (требует ссылку на Privacy Policy)
//
// Страница доступна по адресу: /privacy-policy
// Ссылка на неё уже есть в футере (layout.js)
//
// Что охватывает эта политика (требования обоих сторов):
//   1. Какие данные собираем
//   2. Как используем данные
//   3. Передача данных третьим лицам
//   4. Хранение и удаление данных
//   5. Безопасность данных
//   6. Защита детей (COPPA) — обязательно для App Store
//   7. Права пользователей (GDPR для EU, CCPA для California)
//   8. Контактная информация
//
// ВАЖНО: Когда купишь домен — обнови WEBSITE на реальный адрес
// ============================================================

import type { ReactNode } from 'react';
import {
  COMPANY_ADDRESS,
  COMPANY_NAME,
  CONTACT_EMAIL,
  SITE_URL,
} from '../siteConfig';
import styles from '../styles/Legal.module.css';

// Метаданные страницы для SEO
export const metadata = {
  // Без названия компании: его добавляет title.template из
  // layout.tsx («%s | Kata»). С «— Kata» в заголовке вкладки
  // получалось «Privacy Policy — Kata | Kata».
  title: 'Privacy Policy',
  description: 'Privacy Policy for Kata mobile applications and website.',
};

// Константы — чтобы легко обновить в одном месте
const EFFECTIVE_DATE = 'April 3, 2026'; // Дата вступления в силу

export default function PrivacyPolicy() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Privacy Policy</h1>

      {/* Дата вступления в силу — App Store требует указывать дату */}
      <p className={styles.meta}>Effective Date: {EFFECTIVE_DATE}</p>

      {/* Вводный параграф — кто мы и о чём эта политика */}
      <p className={styles.text}>
        {COMPANY_NAME} operates the {SITE_URL} website and mobile applications
        (collectively, the Service). This Privacy Policy explains how we collect, use, disclose,
        and protect your information when you use our Service.
      </p>

      {/* Раздел 1: Что собираем */}
      <Section title="1. Information We Collect">
        <p className={styles.text}>We may collect the following types of information:</p>
        <ul className={styles.list}>
          <li className={styles.listItem}><strong>Usage Data:</strong> App interactions, pages visited, features used, crash reports, and performance data.</li>
          <li className={styles.listItem}><strong>Device Information:</strong> Device type, operating system, unique device identifiers, and mobile network information.</li>
          <li className={styles.listItem}><strong>Contact Information:</strong> Name and email address if you contact us directly.</li>
          <li className={styles.listItem}><strong>Analytics Data:</strong> Aggregated, anonymized data about how users interact with our Service.</li>
        </ul>
        <p className={styles.text}>We do <strong>not</strong> collect sensitive personal data such as financial information, health data, or government ID numbers.</p>
      </Section>

      {/* Раздел 2: Как используем данные */}
      <Section title="2. How We Use Your Information">
        <ul className={styles.list}>
          <li className={styles.listItem}>To provide, operate, and maintain our Service.</li>
          <li className={styles.listItem}>To improve, personalize, and expand our Service.</li>
          <li className={styles.listItem}>To understand and analyze how users use our Service.</li>
          <li className={styles.listItem}>To detect, prevent, and address technical issues and security threats.</li>
          <li className={styles.listItem}>To respond to your inquiries and provide customer support.</li>
          <li className={styles.listItem}>To comply with legal obligations.</li>
        </ul>
      </Section>

      {/* Раздел 3: Передача данных — важно для обоих сторов */}
      <Section title="3. Sharing of Information">
        <p className={styles.text}>
          We do <strong>not</strong> sell, trade, or rent your personal information to third parties.
          We may share information only in the following limited circumstances:
        </p>
        <ul className={styles.list}>
          <li className={styles.listItem}><strong>Service Providers:</strong> Trusted third-party vendors who assist us in operating our Service (e.g., analytics, hosting), bound by confidentiality agreements.</li>
          <li className={styles.listItem}><strong>Legal Requirements:</strong> If required by law, court order, or government authority.</li>
          <li className={styles.listItem}><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets, with prior notice to users.</li>
          <li className={styles.listItem}><strong>With Your Consent:</strong> In any other case, only with your explicit consent.</li>
        </ul>
      </Section>

      {/* Раздел 4: Хранение данных */}
      <Section title="4. Data Retention">
        <p className={styles.text}>
          We retain your personal data only as long as necessary to provide the Service and fulfill
          the purposes outlined in this policy, unless a longer retention period is required by law.
          You may request deletion of your data at any time by contacting us.
        </p>
      </Section>

      {/* Раздел 5: Безопасность */}
      <Section title="5. Data Security">
        <p className={styles.text}>
          We implement industry-standard security measures to protect your information from
          unauthorized access, alteration, disclosure, or destruction. However, no method of
          transmission over the internet or electronic storage is 100% secure, and we cannot
          guarantee absolute security.
        </p>
      </Section>

      {/* Раздел 6: Защита детей (COPPA) — ОБЯЗАТЕЛЬНО для App Store */}
      <Section title="6. Children Privacy">
        <p className={styles.text}>
          Our Service is not directed to children under the age of 13 (or 16 in the EU/EEA).
          We do not knowingly collect personal information from children. If you believe we have
          inadvertently collected such information, please contact us immediately and we will
          delete it promptly.
        </p>
      </Section>

      {/* Раздел 7: Права пользователей (GDPR для EU) */}
      <Section title="7. Your Rights">
        <p className={styles.text}>Depending on your location, you may have the following rights regarding your personal data:</p>
        <ul className={styles.list}>
          <li className={styles.listItem}><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
          <li className={styles.listItem}><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
          <li className={styles.listItem}><strong>Deletion:</strong> Request deletion of your personal data (right to be forgotten).</li>
          <li className={styles.listItem}><strong>Opt-Out:</strong> Opt out of any data collection or processing for marketing purposes.</li>
          <li className={styles.listItem}><strong>Portability:</strong> Request a portable copy of your data in a machine-readable format.</li>
        </ul>
        <p className={styles.text}>To exercise any of these rights, contact us at <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>{CONTACT_EMAIL}</a>.</p>
      </Section>

      {/* Раздел 8: Сторонние сервисы */}
      <Section title="8. Third-Party Services">
        <p className={styles.text}>
          Our Service may contain links to third-party websites or use third-party services
          such as Google Analytics and Apple frameworks. We are not responsible for the privacy
          practices of these third parties. We encourage you to review their privacy policies.
        </p>
      </Section>

      {/* Раздел 9: Права жителей Калифорнии (CCPA) */}
      <Section title="9. California Privacy Rights (CCPA)">
        <p className={styles.text}>
          If you are a California resident, you have the right to know what personal data we
          collect, request deletion of your data, and opt out of the sale of personal information.
          We do not sell personal information. To exercise your rights, contact us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>{CONTACT_EMAIL}</a>.
        </p>
      </Section>

      {/* Раздел 10: Изменения политики */}
      <Section title="10. Changes to This Privacy Policy">
        <p className={styles.text}>
          We may update this Privacy Policy from time to time. We will notify you of significant
          changes by posting the new policy on this page and updating the Effective Date above.
          We encourage you to review this page periodically.
        </p>
      </Section>

      {/* Раздел 11: Контакты — обязательны для обоих сторов */}
      <Section title="11. Contact Us">
        <p className={styles.text}>If you have questions or concerns about this Privacy Policy, please contact us:</p>
        <ul className={styles.list}>
          <li className={styles.listItem}><strong>Email:</strong> <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>{CONTACT_EMAIL}</a></li>
          <li className={styles.listItem}><strong>Address:</strong> {COMPANY_ADDRESS}</li>
          <li className={styles.listItem}><strong>Website:</strong> <a href={SITE_URL} className={styles.link}>{SITE_URL}</a></li>
        </ul>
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
