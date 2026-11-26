// ============================================================
// old-school-repbook-delete-account/page.tsx — удаление данных
// ============================================================
// Страница «Deleting your data» для приложения «Old School
// Repbook». Нужна в двух местах:
//
//   - App Store Connect: Apple требует, чтобы удаление аккаунта
//     запускалось ИЗ приложения, и проверяет указанный путь.
//     В анкете указывается Настройки → Аккаунт → Удалить аккаунт;
//     эта страница описывает тот же путь словами, и на неё
//     ссылается политика конфиденциальности.
//   - Google Play Console → App content → Data deletion:
//     с июля 2023 это обязательное поле, и ссылки на политику
//     там недостаточно — нужен отдельный публичный адрес.
//
// URL страницы: /old-school-repbook-delete-account
//
// ------------------------------------------------------------
// ПОЧЕМУ ЗАГОЛОВОК «DELETING YOUR DATA», А НЕ «DELETE ACCOUNT»
// ------------------------------------------------------------
// Аккаунт в приложении НЕОБЯЗАТЕЛЬНЫЙ: большинство пользователей
// им не пользуется, и для них удалять нужно не аккаунт, а данные
// на устройстве. Требование Google сформулировано как account
// *and/or* data deletion, поэтому страница покрывает оба случая —
// сначала аккаунт с облачной копией, затем локальные данные.
//
// Подписи пунктов меню сверены со словарём приложения
// (Apps/workOut/src/i18n/locales/en.ts, ключи settings.* и
// account.*). Прошлая версия страницы утверждала, что аккаунтов
// нет вовсе, и отправляла пользователя в несуществующий пункт
// «Profile → Reset progress».
// ------------------------------------------------------------

import type { ReactNode } from 'react';
import AppDocsNav from '../components/AppDocsNav';
import { OLD_SCHOOL_REPBOOK_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

export const metadata = {
  title: 'Old School Repbook — Deleting your data',
  description: 'How to delete your account and data from the Old School Repbook application.',
};

const LAST_UPDATED = '26 November 2026';
const CONTACT_EMAIL = OLD_SCHOOL_REPBOOK_CONTACT_EMAIL;
const APP_NAME = 'Old School Repbook';

// Сколько у нас есть на обработку письма с запросом. 30 дней —
// это то, что требует GDPR (один месяц на ответ субъекту данных),
// и обещать меньше, чем реально выполнимо, не стоит: срок на
// странице публичный и проверяемый.
const RESPONSE_WINDOW = '30 days';

export default function OldSchoolRepbookDeleteAccount() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Deleting your data</h1>
      <p className={styles.appName}>{APP_NAME}</p>
      <p className={styles.meta}>Last updated: {LAST_UPDATED}</p>

      <p className={styles.text}>
        {APP_NAME} keeps your training diary on your own device, and an account is optional — it
        exists only to back the diary up and move it to another phone. So there are two separate
        things you may want to delete, and both are in your hands.
      </p>

      {/* Аккаунт идёт первым: это то, ради чего Apple и Google
          требуют страницу, и то, что человек не может удалить сам
          без явного пункта в интерфейсе. */}
      <Section title="Deleting your account and the cloud copy">
        <p className={styles.text}>
          If you created an account, open <strong>Settings</strong>, find the{' '}
          <strong>Account</strong> section, and choose <strong>Delete account</strong>. You will be
          asked for your password to confirm.
        </p>
        <p className={styles.text}>
          This permanently deletes the cloud copy of your diary and the authentication record that
          held your email address. It cannot be undone, and we keep no separate backup of our own —
          once deleted, there is nothing left on our side to restore or hand over.
        </p>
      </Section>

      {/* Локальные данные — случай большинства пользователей */}
      <Section title="Deleting the data on your device">
        <p className={styles.text}>
          Individual records — a workout, a template, a weight entry — can be deleted in the app
          wherever they are shown.
        </p>
        <p className={styles.text}>
          To remove everything at once, either <strong>sign out</strong> (which clears the diary from
          this device) or delete the app. Uninstalling removes its entire local storage along with
          it: the diary, your profile and your settings. There is no leftover copy in your iCloud or
          Google account, because the app never writes your diary to either.
        </p>
        <p className={styles.text}>
          One thing worth stating plainly: <strong>deleting the app does not delete an account</strong>.
          If you created one, its cloud copy stays until you use <strong>Delete account</strong>{' '}
          above.
        </p>
      </Section>

      {/* Что именно у нас есть — Google прямо просит это раскрыть */}
      <Section title="Data held on our side">
        <p className={styles.text}>
          Only what belongs to an account: your email address, an authentication record, and a copy
          of the diary you chose to back up. All three are deleted together by{' '}
          <strong>Delete account</strong>.
        </p>
        <p className={styles.text}>
          There is nothing else. The app has no analytics, no crash reporting and no advertising
          SDKs, so we hold no usage statistics, no crash reports and no advertising identifier — and
          if you never created an account, we hold nothing about you at all.
        </p>
      </Section>

      {/* Запасной путь: Apple и Google требуют, чтобы удаление было
          возможно, даже когда в приложение не попасть. */}
      <Section title="If you cannot use the app">
        <p className={styles.text}>
          Lost the device, forgotten the password, or the app will not open? Write to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>{' '}
          from the address the account is registered to and say that you are asking for deletion of
          your {APP_NAME} account. We will action it within {RESPONSE_WINDOW} and reply to confirm.
        </p>
        <p className={styles.text}>
          We ask you to write from the registered address because it is the only thing that ties a
          request to an account — we have no other way to tell whose data it is.
        </p>
      </Section>

      {/* Сводка «что удаляется / что не хранится вовсе» —
          Google прямо просит разделять эти случаи. */}
      <Section title="Summary">
        <ul className={styles.list}>
          <li className={styles.listItem}>
            <strong>Deleted by you, in the app:</strong> your account, your email address and the
            cloud copy of your diary (Settings &rarr; Account &rarr; Delete account); the diary on
            this device (sign out, or delete the app).
          </li>
          <li className={styles.listItem}>
            <strong>Deleted on request, by us:</strong> the same account data, if you cannot reach
            the app yourself — within {RESPONSE_WINDOW} of your email.
          </li>
          <li className={styles.listItem}>
            <strong>Never collected at all:</strong> usage statistics, crash reports, advertising
            identifiers, your contacts, your location, your photos, and health data from Apple
            Health or Google Fit.
          </li>
        </ul>
      </Section>

      <Section title="Contact">
        <p className={styles.text}>
          Questions about deleting your data:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>

      <AppDocsNav current="/old-school-repbook-delete-account" />
    </div>
  );
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

function Section({ title, children }: SectionProps) {
  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>{title}</h2>
      {children}
    </div>
  );
}
