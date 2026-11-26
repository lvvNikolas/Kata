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
// ВНИМАНИЕ: ответы в разделе FAQ описывают поведение
// приложения — проверь их по факту. Полный список допущений
// лежит в old-school-repbook-privacy/page.tsx.
// ------------------------------------------------------------

import type { ReactNode } from 'react';
import AppDocsNav from '../components/AppDocsNav';
import { COMPANY_NAME, OLD_SCHOOL_REPBOOK_CONTACT_EMAIL } from '../siteConfig';
import styles from '../styles/Legal.module.css';

export const metadata = {
  title: 'Old School Repbook — Support',
  description: 'Support and contact information for the Old School Repbook application.',
};

const LAST_UPDATED = '26 November 2026';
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
    question: 'The app is not counting my reps. What should I check?',
    answer: (
      <>
        Counting uses the proximity and motion sensors, so the phone needs to be on the floor
        directly under your chest, face up, with nothing covering the top edge of the screen — that
        is where the proximity sensor sits. A thick case can also block it. If it still does not
        register, switch to manual counting in the set screen and write to us with your device
        model.
      </>
    ),
  },
  {
    question: 'Can I redo the baseline test?',
    answer: (
      <>
        Yes. The baseline sets your starting volume, and every following week is derived from what
        you actually performed, so retaking it after a break is the right move rather than a reset
        of your progress.
      </>
    ),
  },
  {
    question: 'I changed phones. Does my training log move across?',
    answer: (
      <>
        No. The log is stored on the device and is never uploaded, which is why we hold no copy of
        it — see the <strong>Privacy policy</strong>. On a new phone the app starts from a fresh
        baseline test.
      </>
    ),
  },
  {
    question: 'How do I delete my data?',
    answer: (
      <>
        Clearing your history inside the app, or deleting the app, removes everything stored on your
        device. The <strong>Deleting your data</strong> page below sets out the exact steps and what
        to do about crash reports held on our side.
      </>
    ),
  },
  {
    question: 'Does the app need an account or an internet connection?',
    answer: (
      <>
        Neither. There is no sign-in, and training works fully offline. A connection is only used to
        send crash reports when the app has crashed.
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
        {APP_NAME} is developed and maintained by {DEVELOPER_NAME}. If something is not working, or
        the app is doing something you did not expect, write to us — a real person reads every
        message.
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
          <strong>app version</strong> (shown at the bottom of the Profile screen), and what you did
          just before the problem appeared.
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
          Crash reports reach us automatically, but they say nothing about what you were trying to
          do. If the app crashed, a one-line message describing the moment is worth more than the
          report itself.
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
