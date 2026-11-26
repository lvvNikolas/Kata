// ============================================================
// terms-of-use/page.js — Страница условий использования
// ============================================================
// Эта страница ОБЯЗАТЕЛЬНА для публикации приложений в:
//   - Google Play Store
//   - Apple App Store
//
// Страница доступна по адресу: /terms-of-use
// Ссылка на неё уже есть в футере (layout.js)
//
// Что охватывают условия:
//   1. Принятие условий
//   2. Правила использования сервиса
//   3. Интеллектуальная собственность
//   4. Контент пользователей
//   5. Отказ от гарантий
//   6. Ограничение ответственности
//   7. Сторонние ссылки
//   8. Прекращение доступа
//   9. Применимое право (Калифорния)
//   10. Изменения условий
//   11. Контакты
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
  // Название компании добавит title.template из layout.tsx.
  title: 'Terms of Use',
  description: 'Terms of Use for Kata mobile applications and website.',
};

// Константы — чтобы легко обновить в одном месте
const EFFECTIVE_DATE = 'April 3, 2026'; // Дата вступления в силу

export default function TermsOfUse() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Terms of Use</h1>

      {/* Дата вступления в силу */}
      <p className={styles.meta}>Effective Date: {EFFECTIVE_DATE}</p>

      {/* Вводный параграф */}
      <p className={styles.text}>
        Please read these Terms of Use carefully before using the {SITE_URL} website
        and mobile applications operated by {COMPANY_NAME}. By accessing or using our Service,
        you agree to be bound by these Terms.
      </p>

      {/* Раздел 1: Принятие условий */}
      <Section title="1. Acceptance of Terms">
        <p className={styles.text}>
          By accessing or using our Service, you confirm that you are at least 13 years of age,
          have read and understood these Terms, and agree to be bound by them. If you do not
          agree to these Terms, please do not use the Service.
        </p>
      </Section>

      {/* Раздел 2: Правила использования */}
      <Section title="2. Use of the Service">
        <p className={styles.text}>You agree to use the Service only for lawful purposes. You must not:</p>
        <ul className={styles.list}>
          <li className={styles.listItem}>Use the Service in any way that violates applicable laws or regulations.</li>
          <li className={styles.listItem}>Attempt to gain unauthorized access to any part of the Service or its infrastructure.</li>
          <li className={styles.listItem}>Transmit any unsolicited or unauthorized advertising or promotional material.</li>
          <li className={styles.listItem}>Reproduce, duplicate, copy, sell, or exploit any portion of the Service without our express written permission.</li>
          <li className={styles.listItem}>Engage in any conduct that restricts or inhibits anyone else from using or enjoying the Service.</li>
        </ul>
      </Section>

      {/* Раздел 3: Интеллектуальная собственность */}
      <Section title="3. Intellectual Property">
        <p className={styles.text}>
          All content, features, and functionality of the Service — including but not limited to
          text, graphics, logos, icons, images, and software — are owned by {COMPANY_NAME} and
          protected by copyright, trademark, and other intellectual property laws. You may not
          use our intellectual property without prior written consent.
        </p>
      </Section>

      {/* Раздел 4: Контент пользователей */}
      <Section title="4. User-Generated Content">
        <p className={styles.text}>
          If you submit any content through the Service (e.g., contact form messages), you grant
          us a non-exclusive, royalty-free license to use, reproduce, and process that content
          solely for the purpose of providing the Service. You are responsible for ensuring your
          content does not violate any third-party rights.
        </p>
      </Section>

      {/* Раздел 5: Отказ от гарантий */}
      <Section title="5. Disclaimer of Warranties">
        <p className={styles.text}>
          The Service is provided on an as-is and as-available basis without warranties of
          any kind, either express or implied, including but not limited to implied warranties
          of merchantability, fitness for a particular purpose, or non-infringement. We do not
          warrant that the Service will be uninterrupted, error-free, or free of viruses or
          other harmful components.
        </p>
      </Section>

      {/* Раздел 6: Ограничение ответственности */}
      <Section title="6. Limitation of Liability">
        <p className={styles.text}>
          To the fullest extent permitted by applicable law, {COMPANY_NAME} shall not be liable
          for any indirect, incidental, special, consequential, or punitive damages, including
          loss of profits, data, or goodwill, arising out of or in connection with your use of
          or inability to use the Service.
        </p>
      </Section>

      {/* Раздел 7: Сторонние ссылки */}
      <Section title="7. Third-Party Links">
        <p className={styles.text}>
          The Service may contain links to third-party websites or services. We are not responsible
          for the content, privacy policies, or practices of any third-party sites. We encourage
          you to review the terms and privacy policies of any third-party services you visit.
        </p>
      </Section>

      {/* Раздел 8: Прекращение доступа */}
      <Section title="8. Termination">
        <p className={styles.text}>
          We reserve the right to suspend or terminate your access to the Service at any time,
          without notice, for conduct that we believe violates these Terms or is harmful to other
          users, us, or third parties, or for any other reason at our sole discretion.
        </p>
      </Section>

      {/* Раздел 9: Применимое право — указываем Калифорнию т.к. адрес в Irvine, CA */}
      <Section title="9. Governing Law">
        <p className={styles.text}>
          These Terms shall be governed by and construed in accordance with the laws of the State
          of California, United States, without regard to its conflict of law provisions. Any
          disputes arising under these Terms shall be subject to the exclusive jurisdiction of
          the courts located in Orange County, California.
        </p>
      </Section>

      {/* Раздел 10: Изменения условий */}
      <Section title="10. Changes to Terms">
        <p className={styles.text}>
          We reserve the right to modify these Terms at any time. We will notify users of
          significant changes by posting the updated Terms on this page and updating the
          Effective Date above. Your continued use of the Service after any changes constitutes
          your acceptance of the new Terms.
        </p>
      </Section>

      {/* Раздел 11: Контакты — обязательны для обоих сторов */}
      <Section title="11. Contact Us">
        <p className={styles.text}>If you have any questions about these Terms, please contact us:</p>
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
