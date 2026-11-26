// ============================================================
// old-school-repbook-privacy/page.tsx — Privacy Policy
// ============================================================
// Политика конфиденциальности приложения «Old School Repbook»
// (iOS + Android). Сделана по образцу engineering-iq-privacy:
// тот же набор разделов и те же стили Legal.module.css.
//
// URL страницы: /old-school-repbook-privacy
// Вставляется в App Store Connect → App Privacy → Privacy Policy URL
// и в Google Play Console → Store settings → Privacy policy.
//
// ------------------------------------------------------------
// ВНИМАНИЕ: ТЕКСТ НАПИСАН НА ДОПУЩЕНИЯХ — ПРОВЕРЬ ПЕРЕД ПОДАЧЕЙ
// ------------------------------------------------------------
// Политика — публичное заявление о том, что приложение делает с
// данными пользователя. Расхождение с фактическим поведением —
// это и отказ на ревью (Apple сверяет политику с анкетой App
// Privacy), и прямой юридический риск. Поэтому ниже перечислено
// всё, что взято из data/projects.ts и из общих соображений, а не
// из кода приложения:
//
//   1. Firebase. В стеке проекта указан Firebase, и текст
//      описывает Analytics + Crashlytics. Если фактически
//      используется ещё и Firestore/Auth (облачная синхронизация
//      истории, вход в аккаунт) — раздел «Information we collect»
//      нужно дополнить, а страницу удаления данных переписать
//      под удаление серверной копии.
//   2. Аккаунтов нет. Текст утверждает, что входа в приложение
//      не требуется. Если вход есть — правь и здесь, и в
//      old-school-repbook-delete-account.
//   3. Датчики. Подсчёт повторений «вслепую» описан как
//      обработка на устройстве без записи и передачи. Если
//      сырые показания датчиков всё же уходят на сервер, это
//      обязательно раскрыть.
//   4. Реклама. Текст утверждает, что рекламы и рекламных
//      идентификаторов нет.
//   5. DEVELOPER_NAME. Здесь стоит название студии. На странице
//      EngineerIQ в том же репозитории указано физлицо
//      «Nikolai Oksanenko» — два приложения заявляют разного
//      разработчика. Приведи к тому, что стоит в аккаунте стора.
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
const LAST_UPDATED = '26 November 2026';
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
        {APP_NAME} (&laquo;the app&raquo;) is developed by {DEVELOPER_NAME}. This policy explains
        what the app does with your information. The app has no accounts and no sign-in, and your
        training history belongs to your device.
      </p>

      {/* Что хранится на устройстве — и только там */}
      <Section title="Information stored on your device">
        <p className={styles.text}>
          Your <strong>training log</strong> stays on your device: the result of the baseline test,
          every completed set, the reps counted in it, and the dates of your sessions. This is what
          the app shows you in your history and what it uses to work out the next week&rsquo;s
          volume.
        </p>
        <p className={styles.text}>
          Any <strong>body details you enter yourself</strong> — for example a bodyweight figure, if
          you choose to record one — are stored in the same place. The app does not ask for your
          name, your email address or your date of birth.
        </p>
        <p className={styles.text}>
          You can remove all of it at any time by clearing your history inside the app, or by
          deleting the app from your device. See{' '}
          <strong>Deleting your data</strong> below for the exact steps.
        </p>
      </Section>

      {/* Датчики — специфика именно этого приложения */}
      <Section title="Sensors">
        <p className={styles.text}>
          To count reps hands-free, the app reads your device&rsquo;s{' '}
          <strong>proximity and motion sensors</strong> while a set is running, so the phone can lie
          on the floor instead of being held. These readings are processed on your device as they
          arrive and are used only to decide that a rep has been completed. They are not recorded,
          not stored after the set, and not transmitted anywhere.
        </p>
        <p className={styles.text}>
          The app does not use your camera or your microphone, and it does not ask for access to
          them.
        </p>
      </Section>

      {/* Что уходит наружу. Самый важный раздел для ревью. */}
      <Section title="Information we collect">
        <p className={styles.text}>
          The app uses <strong>Firebase</strong>, a Google service, for two purposes only:
        </p>
        <ul className={styles.list}>
          <li className={styles.listItem}>
            <strong>Crash reports.</strong> When the app crashes, Firebase Crashlytics sends a
            technical report — the device model, the operating system version, and the point in the
            code where the crash happened. We use it to fix the crash.
          </li>
          <li className={styles.listItem}>
            <strong>Aggregate usage statistics.</strong> Firebase Analytics records that screens
            were opened and that workouts were started and finished, together with a
            Google-generated app instance identifier. We use it to see which parts of the app are
            used, not to build a profile of you.
          </li>
        </ul>
        <p className={styles.text}>
          Neither of these receives your training log, your bodyweight, or any sensor reading. This
          data is not linked to your identity, because the app never asks for anything that would
          identify you.
        </p>
      </Section>

      {/* Явный список того, что НЕ собирается — требование App Store */}
      <Section title="Information we do not collect">
        <p className={styles.text}>
          The app has no accounts and no sign-in. It does not collect your name, your email address,
          your contacts, your location, your photos, or your health records, and it does not read
          Apple Health or Google Fit. It does not use an advertising identifier, it does not track
          you across other apps or websites, and it shows no ads. We do not sell your data, and we
          do not share it with anyone beyond the service named above.
        </p>
      </Section>

      {/* Правовые основания и срок хранения — для GDPR */}
      <Section title="Your rights">
        <p className={styles.text}>
          Because your training log never leaves your device, we hold no copy of it and there is
          nothing for us to hand over or erase on request — deleting it is entirely in your hands.
        </p>
        <p className={styles.text}>
          For the crash reports and usage statistics described above, you can ask us what is held
          and ask for it to be deleted by writing to the address at the bottom of this page. Crash
          reports are retained for up to 90 days and aggregate statistics for up to 14 months, after
          which Firebase deletes them automatically.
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
