// ============================================================
// old-school-repbook-support/page.tsx — страница поддержки
// ============================================================
// Support URL — обязательное поле в App Store Connect (App
// Information → Support URL). Без него форму подачи версии не
// отправить, и подставить туда корень сайта студии можно, но
// плохо: ревьюер и пользователь приходят за помощью по
// конкретному приложению, а попадают на лендинг студии, где про
// приложение нет ничего.
//
// URL страницы: /old-school-repbook-support
//
// ------------------------------------------------------------
// ПОЧЕМУ ЗДЕСЬ НЕТ ФОРМЫ, А ТОЛЬКО ПОЧТА
// ------------------------------------------------------------
// На сайте есть серверный обработчик /api/contact, и форму можно
// было бы поставить и здесь. Не стал: страница поддержки должна
// работать, даже когда эндпоинт недоступен, и Apple проверяет
// именно наличие работающего канала связи. Ссылка mailto:
// не зависит ни от JavaScript, ни от нашего сервера.
//
// ------------------------------------------------------------
// ПОДПИСИ В FAQ СВЕРЕНЫ С КОДОМ ПРИЛОЖЕНИЯ
// ------------------------------------------------------------
// Ответы ниже называют пункты меню ровно так, как они написаны в
// интерфейсе: источник — словарь Apps/workOut/src/i18n/locales/en.ts
// (ключи settings.* и account.*). Инструкцию на странице поддержки
// ревьюер выполняет буквально, поэтому выдуманное название пункта
// здесь хуже, чем отсутствие ответа. Меняется подпись в
// приложении — меняется и здесь.
//
// Прошлая версия страницы описывала другое приложение: подсчёт
// повторений по датчикам, baseline-тест, автоматическую отправку
// крэшей. Ничего этого в приложении нет (см. комментарий в
// old-school-repbook-privacy/page.tsx).
// ------------------------------------------------------------

import type { ReactNode } from 'react';
import AppDocsNav from '../components/AppDocsNav';
import { COMPANY_NAME, OLD_SCHOOL_REPBOOK_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

export const metadata = {
  title: 'Old School Repbook — Support',
  description: 'Support and contact information for the Old School Repbook application.',
};

const LAST_UPDATED = '4 December 2026';
const CONTACT_EMAIL = OLD_SCHOOL_REPBOOK_CONTACT_EMAIL;
const APP_NAME = 'Old School Repbook';
const DEVELOPER_NAME = COMPANY_NAME;

// Срок ответа. Обещание публичное, поэтому намеренно
// консервативное: лучше ответить быстрее заявленного, чем
// просрочить «в течение 24 часов».
const RESPONSE_TIME = 'within two business days';

/**
 * Частые вопросы.
 *
 * Вынесены в массив, а не в разметку: так их видно списком при
 * правке, и ответ нельзя случайно оставить без вопроса.
 */
const FAQ_ITEMS: { question: string; answer: ReactNode }[] = [
  {
    question: 'Does the app need an account or an internet connection?',
    answer: (
      <>
        Neither. The diary is stored on your device and the app works fully offline. An account is
        optional and does exactly one thing: with the one-time purchase, it backs the diary up so
        you can move it to another phone.
      </>
    ),
  },
  {
    question: 'What is free, and what does the purchase add?',
    answer: (
      <>
        Logging workouts is free forever, with no limit: sets, reps, weight, the rest timer, the
        plate calculator, your full history and export to JSON or CSV. The free version shows ads —
        never while you log a workout. A single one-time purchase (not a subscription) removes the
        ads and unlocks progress charts and records, body weight and measurements, programs and
        unlimited templates, import from Hevy and Strong, cloud backup and share cards.
      </>
    ),
  },
  {
    question: 'I bought the app before. How do I get it back on a new phone?',
    answer: (
      <>
        Use <strong>Settings &rarr; Restore purchase</strong> while signed in to the same Apple
        Account you bought with. The purchase is never charged twice.
      </>
    ),
  },
  {
    question: 'I changed phones. Does my training log move across?',
    answer: (
      <>
        With the purchase and an account, yes — sign in on the new phone and your diary is restored
        from the cloud copy. Otherwise the log stays on the old device. Export is always free:{' '}
        <strong>Settings &rarr; Export data (JSON)</strong> on the old phone saves everything;
        importing that file on the new phone (<strong>Settings &rarr; Import data (JSON)</strong>)
        is part of the purchase.
      </>
    ),
  },
  {
    question: 'I am coming from another app. Can I bring my history?',
    answer: (
      <>
        Yes, from Hevy and Strong, with the one-time purchase. Export your history there as CSV,
        then use{' '}
        <strong>Settings &rarr; Import CSV (Hevy &middot; Strong)</strong>. Imported workouts are
        added to what you already have rather than replacing it.
      </>
    ),
  },
  {
    question: 'Can I switch between kilograms and pounds?',
    answer: (
      <>
        At any time, in <strong>Settings &rarr; Units</strong>. Weights are stored in one unit
        internally and converted for display, so switching back and forth never alters your
        recorded history.
      </>
    ),
  },
  {
    question: 'Does the rest timer keep running with the screen off?',
    answer: (
      <>
        Yes. The timer counts real elapsed time rather than ticking only while the app is open, so
        locking the phone between sets does not pause it. You get a notification when the rest is
        over.
      </>
    ),
  },
  {
    question: 'How do I delete my data?',
    answer: (
      <>
        Individual records can be deleted in the app. To remove your account together with the
        cloud copy of your diary, use <strong>Settings &rarr; Account &rarr; Delete account</strong>.
        The <strong>Deleting your data</strong> page below sets out every option in full.
      </>
    ),
  },
];

export default function OldSchoolRepbookSupport() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Support</h1>
      <p className={styles.appName}>{APP_NAME}</p>
      <p className={styles.meta}>Last updated: {LAST_UPDATED}</p>

      <p className={styles.text}>
        {APP_NAME} is a workout diary developed and maintained by {DEVELOPER_NAME}. If something is
        not working, or the app is doing something you did not expect, write to us — a real person
        reads every message.
      </p>

      {/* Контакт идёт первым: это то, зачем на страницу приходят. */}
      <Section title="Get in touch">
        <p className={styles.text}>
          Email:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className={styles.link}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <p className={styles.text}>
          We reply {RESPONSE_TIME}. To save a round trip, please include your{' '}
          <strong>device model</strong>, your <strong>OS version</strong>, the{' '}
          <strong>app version</strong> (Settings &rarr; Version), and what you did just before the
          problem appeared.
        </p>
      </Section>

      {/* FAQ: снимает большую часть писем и заодно показывает
          ревьюеру, что страница поддержки содержательная. */}
      <Section title="Frequently asked questions">
        {FAQ_ITEMS.map((item) => (
          // Вопрос — h3, потому что он вложен в h2 секции:
          // порядок заголовков не должен прыгать через уровень.
          <div key={item.question}>
            <h3 className={styles.subtitle}>{item.question}</h3>
            <p className={styles.text}>{item.answer}</p>
          </div>
        ))}
      </Section>

      <Section title="Reporting a bug">
        <p className={styles.text}>
          Nothing is sent to us automatically — the app has no crash reporting or analytics. It does
          keep a short technical log of its own failures on your device, and{' '}
          <strong>Settings &rarr; Report a problem</strong> opens an email with that log attached so
          you can send it to us if you want to.
        </p>
        <p className={styles.text}>
          The log holds error messages and stack traces only, never your workouts. A one-line
          description of what you were doing when it happened is worth more than the log itself.
        </p>
      </Section>

      <AppDocsNav current="/old-school-repbook-support" />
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
