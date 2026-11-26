'use client';

import { useId, useState } from 'react';
import Reveal from './Reveal';
import styles from '../styles/FAQ.module.css';
import { faqs, type Faq } from '../data/faqs';

// ============================================================
// FAQ — аккордеон с частыми вопросами
// ============================================================
// Данные переехали в data/faqs.js: тот же массив используется
// для JSON-LD разметки FAQPage на главной (расширенный сниппет
// в Google) и для поиска по сайту через ⌘K.
//
// Доступность: кнопка вопроса теперь связана с блоком ответа
// через aria-controls, сообщает своё состояние через
// aria-expanded, а свёрнутый ответ скрыт от скринридера
// атрибутом hidden — иначе он зачитывал бы весь текст всех
// шести ответов подряд, независимо от того, что видит глаз.
// ============================================================

type FAQItemProps = {
  faq: Faq;
  /** Позиция в списке — задаёт задержку появления. */
  index: number;
};

function FAQItem({ faq, index }: FAQItemProps) {
  const [open, setOpen] = useState(false);
  // useId даёт стабильный идентификатор, одинаковый на сервере
  // и на клиенте — обязательное условие для aria-controls.
  const answerId = useId();

  return (
    <Reveal delay={index * 0.07}>
      <div className={`${styles.item} ${open ? styles.itemOpen : ''}`}>
        <h3 className={styles.questionHeading}>
          <button
            type="button"
            className={styles.question}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={answerId}
          >
            <span>{faq.q}</span>
            <span className={`${styles.icon} ${open ? styles.iconOpen : ''}`} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        </h3>

        {/*
          Свёрнутый ответ скрывается через visibility: hidden в CSS,
          а не через атрибут hidden: атрибут ставит display: none и
          обрывает анимацию раскрытия, а visibility одинаково хорошо
          убирает содержимое и из дерева доступности, и из Ctrl+F.
        */}
        <div
          id={answerId}
          className={`${styles.answer} ${open ? styles.answerOpen : ''}`}
        >
          <div className={styles.answerInner}>
            <p>{faq.a}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function FAQ() {
  return (
    <section id="faq" className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <span className={styles.label}>FAQ</span>
            <h2 className={styles.title}>
              Common <span className={styles.accent}>questions</span>
            </h2>
            <p className={styles.subtitle}>
              Everything you need to know before we start building together.
            </p>
          </div>
        </Reveal>

        <div className={styles.list}>
          {faqs.map((faq, index) => (
            <FAQItem key={faq.id} faq={faq} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
