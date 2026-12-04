// ============================================================
// old-school-repbook-privacy/page.tsx — Privacy Policy
// ============================================================
// Политика конфиденциальности приложения «Old School Repbook».
//
// URL страницы: /old-school-repbook-privacy
// Вставляется в App Store Connect → App Privacy → Privacy Policy URL
// (обязательное поле) и в Google Play Console, когда дойдёт до него.
//
// ------------------------------------------------------------
// ИСТОЧНИК ТЕКСТА — НЕ ПРАВЬ ЗДЕСЬ В ОДИНОЧКУ
// ------------------------------------------------------------
// Содержание этой страницы повторяет канонический текст политики,
// который живёт в репозитории приложения:
//
//   Apps/workOut/src/legal/privacyPolicy.ts  (константа EN)
//
// Тот же файл рендерится на экране «Политика конфиденциальности»
// внутри приложения. Apple сверяет опубликованную политику и с
// анкетой App Privacy, и с поведением приложения, поэтому две
// копии обязаны говорить одно и то же. Меняешь текст — меняй в
// ОБОИХ местах и синхронизируй дату ниже с PRIVACY_POLICY_UPDATED.
//
// Предыдущая версия этой страницы была написана на допущениях и
// описывала другое приложение: тренажёр отжиманий с подсчётом
// повторений по датчикам, без аккаунтов, зато с Firebase Analytics
// и Crashlytics. Ни одно из этих утверждений к приложению не
// относится. Ниже — то, что приложение делает на самом деле:
// дневник тренировок, который работает офлайн, с НЕОБЯЗАТЕЛЬНЫМ
// аккаунтом для облачной копии (Firebase Auth + Firestore) и без
// какой-либо аналитики.
// ------------------------------------------------------------

import type { ReactNode } from 'react';
import AppDocsNav from '../components/AppDocsNav';
import { COMPANY_NAME, OLD_SCHOOL_REPBOOK_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

// SEO метаданные специально для этой страницы.
export const metadata = {
  // Название приложения оставляем: политика относится именно к
  // нему, а не ко всей студии. Название студии допишет
  // title.template из layout — «… | Kata».
  title: 'Old School Repbook Privacy Policy',
  description: 'Privacy Policy for the Old School Repbook application.',
};

// Константы — обновляй в одном месте.
// LAST_UPDATED обязан совпадать с PRIVACY_POLICY_UPDATED в
// privacyPolicy.ts: разные даты у одного документа выглядят как
// два разных документа.
const LAST_UPDATED = '4 December 2026';
const CONTACT_EMAIL = OLD_SCHOOL_REPBOOK_CONTACT_EMAIL;
const APP_NAME = 'Old School Repbook';
const DEVELOPER_NAME = COMPANY_NAME;

// Политики сторонних сервисов, которые получают данные.
// Вынесены в массив, чтобы ссылки не дублировались в разметке и
// чтобы добавление сервиса было правкой в одном месте.
const THIRD_PARTY_POLICIES = [
  { label: 'Google / Firebase privacy policy', href: 'https://firebase.google.com/support/privacy' },
  { label: 'Apple privacy policy', href: 'https://www.apple.com/legal/privacy/' },
];

export default function OldSchoolRepbookPrivacy() {
  return (
    <div className={styles.container}>
      {/* Заголовок */}
      <h1 className={styles.title}>Privacy Policy</h1>
      <p className={styles.appName}>{APP_NAME}</p>
      <p className={styles.meta}>Last updated: {LAST_UPDATED}</p>

      {/* Вводный параграф */}
      <p className={styles.text}>
        {APP_NAME} (&laquo;the app&raquo;) is a workout diary developed by {DEVELOPER_NAME}. This
        policy explains what the app stores, where it goes, and how to delete it.
      </p>

      {/* 1. Данные на устройстве */}
      <Section title="Data stored on your device">
        <p className={styles.text}>
          Everything you enter stays in a database on your phone: workouts, sets, weights,
          repetitions, RPE, notes, exercise templates, training programs, body weight and body
          measurement entries, and your profile (name, age, sex, height, weight, goal, experience
          level) together with app settings.
        </p>
        <p className={styles.text}>
          The app works fully offline. Without cloud backup (described below) none of this data
          leaves your device, and we cannot see it.
        </p>
        <p className={styles.text}>
          The app also keeps a short technical log of its own failures on the device — error messages
          and stack traces, at most the ten most recent. It contains no workout data, is never sent
          automatically, and leaves the device only if you choose to attach it to a support email
          yourself (Settings &rarr; Report a problem).
        </p>
      </Section>

      {/* 2. Аккаунт — необязательный. Самый важный раздел для ревью:
          именно он должен совпадать с анкетой App Privacy. */}
      <Section title="Data stored in your account (optional)">
        <p className={styles.text}>
          Creating an account is optional and exists for one purpose: backing your diary up and
          moving it to another device. Cloud backup is part of the one-time purchase: until you buy
          the app, an account holds only your email address, and nothing from your diary leaves the
          device. If you create one, we store:
        </p>
        <ul className={styles.list}>
          <li className={styles.listItem}>
            your <strong>email address</strong> and an authentication record, handled by Firebase
            Authentication;
          </li>
          <li className={styles.listItem}>
            after the purchase, a <strong>copy of the data listed above</strong>, stored in Firebase
            Cloud Firestore under an identifier unique to your account.
          </li>
        </ul>
        <p className={styles.text}>
          Your password is never stored by the app or visible to us; it is handled by Firebase
          Authentication.
        </p>
        <p className={styles.text}>
          Cloud data is private to your account. Security rules on the server allow read and write
          access only to the account that owns the data — no other user and no public access.
        </p>
      </Section>

      {/* 3. Обработчики данных. Их ровно три, и каждый обязан быть назван:
          анкета App Privacy перечисляет сторонние стороны, и расхождение с
          политикой Apple замечает. */}
      <Section title="Who processes the data">
        <p className={styles.text}>
          The app has no servers of its own. Authentication and cloud storage are provided by Google
          Firebase (Google LLC), acting as our data processor. Data may be stored on Google
          infrastructure outside your country.
        </p>
        <p className={styles.text}>
          Purchases are made through Apple and recorded by RevenueCat (RevenueCat, Inc.), acting as
          our data processor for one purpose: to know whether this device has unlocked the app.
          RevenueCat receives the purchase event from Apple together with an identifier for the
          installation — the identifier of your account if you created one, otherwise an anonymous
          one generated by RevenueCat. It does not receive your workouts, your email address or your
          password. Your payment details are handled by Apple and are never visible to us or to
          RevenueCat.
        </p>
        <p className={styles.text}>
          In the free mode the app shows advertising supplied by Google AdMob (Google LLC), acting
          as our data processor. To select and measure ads AdMob receives technical data from your
          device: approximate location derived from your IP address, device model and operating
          system version, and an advertising identifier. It never receives your workouts, your body
          measurements, your email address or your password — the app does not pass them to it, and
          has no way to.
        </p>
        <p className={styles.text}>
          Before any personalised advertising iOS asks for your permission (App Tracking
          Transparency). If you decline — or never answer — the app requests non-personalised
          advertising instead: ads chosen without an advertising identifier and without a profile of
          you. Nothing else changes, and every feature keeps working.
        </p>
        <p className={styles.text}>
          Buying the app removes advertising entirely: from that moment the app makes no more ad
          requests, and from the next launch the advertising SDK is not started at all, so no data
          goes to AdMob.
        </p>
      </Section>

      {/* 4. Явный список того, чего НЕ делаем — требование App Store */}
      <Section title="What we do not do">
        <ul className={styles.list}>
          <li className={styles.listItem}>
            We do not use analytics or attribution SDKs. Apart from Firebase (accounts and cloud
            backup), the only third-party SDKs in the app are the one that manages purchases and, in
            the free mode, the one that serves advertising — all described above.
          </li>
          <li className={styles.listItem}>
            We do not build advertising audiences from your workouts and never send your training
            data to the advertising network.
          </li>
          <li className={styles.listItem}>
            We do not sell or rent your data.
          </li>
          <li className={styles.listItem}>
            We do not collect your contacts, photos, microphone or health data from Apple Health or
            Google Fit.
          </li>
          <li className={styles.listItem}>
            We do not use the Advertising Identifier without your permission, and the app never asks
            for it after the app has been purchased.
          </li>
        </ul>
      </Section>

      {/* 5. Уведомления — локальные, никуда не уходят */}
      <Section title="Notifications">
        <p className={styles.text}>
          Workout reminders, the rest timer alert and the weekly summary are local notifications
          generated on your device. Their text is composed on the device from your own data and is
          not sent anywhere.
        </p>
      </Section>

      {/* 6. Экспорт и обмен */}
      <Section title="Export and sharing">
        <p className={styles.text}>
          Export (JSON, CSV) and the workout share card are actions you start yourself. The
          resulting file or image is passed to the app or person you choose through the system share
          sheet. From that moment it is outside our control and governed by whatever service you
          sent it to.
        </p>
      </Section>

      {/* 7. Удаление данных. Apple требует, чтобы удаление аккаунта
          запускалось из приложения, и проверяет указанный путь. */}
      <Section title="Deleting your data">
        <ul className={styles.list}>
          <li className={styles.listItem}>
            <strong>Individual records:</strong> delete them in the app.
          </li>
          <li className={styles.listItem}>
            <strong>All local data:</strong> sign out, or uninstall the app.
          </li>
          <li className={styles.listItem}>
            <strong>Your account and everything in the cloud:</strong> Settings &rarr; Account &rarr;
            Delete account. This permanently deletes the cloud copy of your data and the
            authentication record. The action requires your password and cannot be undone.
          </li>
        </ul>
        <p className={styles.text}>
          Deleting the app alone does not delete an existing cloud backup — use{' '}
          <strong>Delete account</strong> for that. Full steps are on the{' '}
          <strong>Deleting your data</strong> page linked below.
        </p>
      </Section>

      {/* 8. Сроки хранения */}
      <Section title="Retention">
        <p className={styles.text}>
          Cloud data is kept until you delete it or delete your account. Local data is kept until
          you delete it or uninstall the app.
        </p>
      </Section>

      {/* 9. Дети */}
      <Section title="Children">
        <p className={styles.text}>
          The app is not directed at children under 13 and accounts should not be created by them.
        </p>
      </Section>

      {/* 10. Права пользователя — GDPR / CCPA */}
      <Section title="Your rights">
        <p className={styles.text}>
          You can access, export and delete your data at any time using the app itself, as described
          in the two sections above. For anything else — including requests under GDPR or CCPA —
          write to us at the address below.
        </p>
      </Section>

      {/* Сторонние политики */}
      <Section title="Third-party services">
        <p className={styles.text}>
          The services that receive any data from the app publish their own policies:
        </p>
        <ul className={styles.list}>
          {THIRD_PARTY_POLICIES.map((policy) => (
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

      {/* 11. Изменения политики */}
      <Section title="Changes">
        <p className={styles.text}>
          If this policy changes, the updated version will be published at this address with a new
          &laquo;Last updated&raquo; date.
        </p>
      </Section>

      {/* 12. Контакты — обязательный раздел для сторов */}
      <Section title="Contact">
        <p className={styles.text}>
          Questions about this policy:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>

      {/* Ссылки на остальные страницы приложения: ревьюер стора
          приходит сразу сюда, и дальше ему нужно уметь дойти до
          удаления данных и поддержки. */}
      <AppDocsNav current="/old-school-repbook-privacy" />
    </div>
  );
}

type SectionProps = {
  title: string;
  children: ReactNode;
};

// Переиспользуемый компонент секции: заголовок + содержимое.
function Section({ title, children }: SectionProps) {
  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>{title}</h2>
      {children}
    </div>
  );
}
