// ============================================================
// old-school-repbook-delete-account/page.tsx — удаление данных
// ============================================================
// Страница «Deleting your data» для приложения «Old School
// Repbook». Нужна в двух местах:
//
//   - Google Play Console → App content → Data deletion:
//     с июля 2023 это обязательное поле. Без публичного URL,
//     объясняющего, как удалить данные, приложение не проходит
//     проверку содержимого.
//   - App Store Connect: Apple требует способ удаления данных
//     внутри приложения, если в нём есть создание аккаунта.
//     Ссылка здесь не обязательна, но на неё ссылается политика.
//
// URL страницы: /old-school-repbook-delete-account
//
// ------------------------------------------------------------
// ПОЧЕМУ СТРАНИЦА НАЗЫВАЕТСЯ «DELETING YOUR DATA», А НЕ
// «DELETE YOUR ACCOUNT»
// ------------------------------------------------------------
// Заголовок «Delete your account» в приложении без аккаунтов
// вызывает у ревьюера ровно один вопрос: «а где тогда аккаунт?»
// Требование Google сформулировано как account *and/or* data
// deletion, поэтому страница честно описывает то, что есть:
// данные на устройстве и обезличенную телеметрию на стороне
// Firebase.
//
// ЕСЛИ В ПРИЛОЖЕНИИ ВСЁ-ТАКИ ЕСТЬ ВХОД (см. допущения в
// old-school-repbook-privacy/page.tsx) — эту страницу нужно
// переписать: добавить раздел про удаление самого аккаунта и
// срок, за который удаляется серверная копия истории.
//
// ОТДЕЛЬНО ПРОВЕРЬ ПУТЬ В ИНТЕРФЕЙСЕ. Ниже написано «Profile →
// Reset progress»: это предположение, а не факт из кода. Такую
// инструкцию ревьюер Google выполняет буквально, и если пункта с
// таким названием в приложении нет, страница не выполняет своего
// назначения. Приведи формулировку к фактическим подписям в UI.
// ------------------------------------------------------------

import type { ReactNode } from 'react';
import AppDocsNav from '../components/AppDocsNav';
import { OLD_SCHOOL_REPBOOK_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

export const metadata = {
  title: 'Old School Repbook — Deleting your data',
  description: 'How to delete your data from the Old School Repbook application.',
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
        {APP_NAME} has no accounts and no sign-in, so there is no account to close. Your training
        log lives on your device, and you can erase it yourself at any time. This page explains how,
        and what to do about the small amount of technical data that reaches us.
      </p>

      {/* Вариант 1 — выборочно, из приложения */}
      <Section title="Clearing your training log in the app">
        <p className={styles.text}>
          Open <strong>Profile</strong>, choose <strong>Reset progress</strong>, and confirm. This
          erases your baseline test, every recorded set and your streak, and returns the app to the
          state it was in on first launch.
        </p>
        <p className={styles.text}>
          This cannot be undone, and we hold no backup — once it is cleared, the log is gone.
        </p>
      </Section>

      {/* Вариант 2 — всё целиком */}
      <Section title="Deleting everything at once">
        <p className={styles.text}>
          Deleting the app from your device removes its entire local storage along with it: the
          training log, your settings, and anything else the app had written. On both iOS and
          Android this happens as part of the normal uninstall — there is no leftover copy in your
          iCloud or Google account, because the app never writes your log to either.
        </p>
      </Section>

      {/* Серверная часть — то, ради чего Google и требует страницу */}
      <Section title="Data held on our side">
        <p className={styles.text}>
          Two kinds of technical data reach us through Firebase, as described in the{' '}
          <strong>Privacy policy</strong>: crash reports and aggregate usage statistics. Neither
          contains your training log and neither is linked to your identity, because the app never
          asks for anything that identifies you.
        </p>
        <p className={styles.text}>
          Both expire on their own — crash reports after 90 days, aggregate statistics after 14
          months. If you want them removed sooner, write to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>{' '}
          from any address and say that you are asking for deletion of {APP_NAME} data. We will
          action it within {RESPONSE_WINDOW} and reply to confirm.
        </p>
        <p className={styles.text}>
          One practical caveat, stated plainly: since this data carries no identifier of yours, we
          may need you to tell us your device model and roughly when you used the app in order to
          locate it. If it cannot be located, we will say so rather than claim to have deleted
          something we could not find.
        </p>
      </Section>

      {/* Сводная таблица «что удаляется / что остаётся» —
          Google прямо просит разделять эти два случая. */}
      <Section title="Summary">
        <ul className={styles.list}>
          <li className={styles.listItem}>
            <strong>Deleted immediately, by you:</strong> baseline test, completed sets, rep counts,
            session dates, streak, bodyweight figure, app settings.
          </li>
          <li className={styles.listItem}>
            <strong>Deleted on request, by us:</strong> crash reports (otherwise 90 days), aggregate
            usage statistics (otherwise 14 months).
          </li>
          <li className={styles.listItem}>
            <strong>Never held at all:</strong> your name, email address, location, photos, health
            records, and raw sensor readings.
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
