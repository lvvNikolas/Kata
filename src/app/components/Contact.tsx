'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FaEnvelope, FaPhone, FaTelegramPlane } from './icons';
import type { IconComponent } from './icons';
import Reveal from './Reveal';
import Estimator from './Estimator';
import { trackEvent } from './Analytics';
import { fireConfetti } from '../utils/confetti';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import styles from '../styles/Contact.module.css';
import {
  BOOKING_URL,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  TELEGRAM_URL,
} from '../siteConfig';

// ============================================================
// Contact — контакты, калькулятор и форма заявки
// ============================================================
// Что изменилось:
//
//  1. Форма отправляется на собственный эндпоинт /api/contact,
//     а не открывает почтовый клиент через mailto:. Прежний
//     вариант терял заявки у всех, у кого клиент не настроен,
//     и молча обрезал длинные сообщения на пределе длины URL.
//     mailto остался только как ручной запасной выход, если
//     сервер ответил ошибкой.
//  2. Появилась ловушка для ботов (honeypot) — скрытое поле,
//     которое заполняют только автоматы.
//  3. Телефон берётся из siteConfig. Раньше в этом файле была
//     своя строка 'tel:+15623309823', отдельная от номера в
//     конфиге, — два источника правды для одного номера.
//  4. Калькулятор вынесен в отдельный компонент и стал мастером
//     из нескольких шагов.
// ============================================================

type ContactChannel = {
  Icon: IconComponent;
  label: string;
  /** Что показываем человеку: адрес, номер, призыв написать. */
  value: string;
  href: string;
  /** Внешняя ссылка открывается в новой вкладке с rel=noopener. */
  external: boolean;
};

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    Icon: FaEnvelope,
    label: 'Email',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    external: false,
  },
  {
    Icon: FaPhone,
    label: 'Phone',
    value: CONTACT_PHONE_DISPLAY,
    href: CONTACT_PHONE_HREF,
    external: false,
  },
  {
    Icon: FaTelegramPlane,
    label: 'Telegram',
    value: 'Message us on Telegram',
    href: TELEGRAM_URL,
    external: true,
  },
];

/** Поля формы. `company` — ловушка для ботов, человек её не видит. */
type FormFields = {
  name: string;
  email: string;
  message: string;
  company: string;
};

/**
 * Состояние отправки. Объединение литералов вместо string:
 * ветки разметки ниже разбирают его исчерпывающе, и опечатка
 * в setStatus становится ошибкой сборки.
 *
 * `unavailable` — отдельное состояние для ответа 503: на сервере
 * не настроен ни один канал доставки, и это не ошибка посетителя.
 */
type SubmitStatus = 'idle' | 'loading' | 'sent' | 'error' | 'unavailable';

/** Форма ответа /api/contact при неуспехе. */
type ErrorResponse = { error?: string };

export default function Contact() {
  const [form, setForm] = useState<FormFields>({
    name: '',
    email: '',
    message: '',
    company: '',
  });
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const prefersReducedMotion = usePrefersReducedMotion();

  // Один обработчик на все поля: имя поля в name совпадает с
  // ключом в состоянии. Тип события — объединение, потому что
  // среди полей есть и input, и textarea.
  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  /** Дописывает бриф из калькулятора в поле сообщения. */
  const addBriefToMessage = (brief: string) => {
    setForm((previous) => ({
      ...previous,
      message: previous.message ? `${previous.message}\n\n${brief}` : brief,
    }));

    // Переводим человека к полю, куда только что попал текст, —
    // иначе неочевидно, что кнопка вообще сработала.
    document.getElementById('message')?.focus();
  };

  /** Запасной путь: собрать письмо в почтовом клиенте вручную. */
  const openMailClient = () => {
    const subject = encodeURIComponent(`Inquiry from ${form.name || 'the website'}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', message: '', company: '' });

        // Конфетти — крупная анимация на весь экран, и раньше она
        // запускалась независимо от настроек. Для людей с
        // вестибулярными расстройствами это ровно тот случай,
        // который запрещает WCAG 2.3.3: весь остальной сайт
        // движение отключает, а залп всё равно происходил.
        // Текстовое подтверждение отправки видно и без него.
        if (!prefersReducedMotion) fireConfetti();

        // Главная конверсия сайта. Без этого события невозможно
        // понять, сколько посетителей вообще доходит до заявки.
        trackEvent('contact_submitted', {
          // Признак, что человек пользовался калькулятором:
          // бриф заметно длиннее обычного текста.
          hasBrief: form.message.includes('PROJECT BRIEF'),
        });
        return;
      }

      // Тело ошибки может не быть JSON вовсе (502 от прокси,
      // пустой ответ) — тогда работаем с пустым объектом.
      const data: ErrorResponse = await response.json().catch(() => ({}));

      // 503 означает, что на сервере не настроен ни один канал
      // доставки. Это не вина посетителя — предлагаем написать напрямую.
      if (response.status === 503) {
        setStatus('unavailable');
        return;
      }

      setStatus('error');
      setErrorMessage(
        data.error && data.error !== 'delivery-failed'
          ? data.error
          : 'Something went wrong on our side.'
      );
    } catch {
      // Сеть недоступна или запрос заблокирован.
      setStatus('error');
      setErrorMessage('Could not reach the server. Check your connection.');
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <span className={styles.label}>Get In Touch</span>
            <h2 className={styles.title}>
              Let&apos;s build something{' '}
              <span className={styles.accent}>great together</span>
            </h2>
            <p className={styles.subtitle}>
              We&apos;re always open to new projects and partnerships.
            </p>
          </div>
        </Reveal>

        <div className={styles.twoCol}>
          {/* ---------- Левая колонка: контакты и калькулятор ---------- */}
          <Reveal delay={0.1}>
            <div className={styles.cards}>
              {CONTACT_CHANNELS.map(({ Icon, label, value, href, external }) => (
                <a
                  key={label}
                  href={href}
                  className={styles.card}
                  // rel="noopener" нужен только внешним ссылкам,
                  // открывающимся в новой вкладке.
                  {...(external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  <div className={styles.iconWrap}>
                    <Icon aria-hidden="true" />
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.cardLabel}>{label}</p>
                    <p className={styles.cardValue}>{value}</p>
                  </div>
                  <svg
                    className={styles.arrow}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      d="M7 17L17 7M17 7H7M17 7v10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              ))}
            </div>

            {/*
              Блок записи на созвон появляется, только когда задана
              переменная NEXT_PUBLIC_BOOKING_URL (ссылка на Cal.com
              или Calendly). Пустая заглушка была бы хуже, чем
              её отсутствие.
            */}
            {BOOKING_URL && (
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bookingCard}
              >
                <span className={styles.bookingKicker}>Faster than email</span>
                <strong className={styles.bookingTitle}>
                  Book a 20-minute discovery call
                </strong>
                <span className={styles.bookingHint}>
                  Pick a slot that works for you →
                </span>
              </a>
            )}

            <Estimator onAddToMessage={addBriefToMessage} />
          </Reveal>

          {/* ---------- Правая колонка: форма ---------- */}
          <Reveal delay={0.2}>
            {status === 'sent' ? (
              <div className={styles.successBox}>
                <div className={styles.successIcon} aria-hidden="true">
                  ✓
                </div>
                <h3 className={styles.successTitle}>Message sent!</h3>
                <p className={styles.successText}>
                  Thanks for reaching out. We&apos;ll get back to you shortly.
                </p>
                <button
                  type="button"
                  className={styles.resetBtn}
                  onClick={() => setStatus('idle')}
                >
                  Send another
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit}>
                {/* ----------------------------------------------
                    Honeypot — ловушка для спам-ботов
                    ----------------------------------------------
                    Поле спрятано от людей и помечено aria-hidden,
                    так что скринридер его тоже пропустит. Боты,
                    заполняющие все поля подряд, попадаются, и
                    сервер тихо отбрасывает такую заявку.
                    tabIndex={-1} не даёт добраться до него по Tab.
                ---------------------------------------------- */}
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="company">Company (leave this empty)</label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={onChange}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="name">
                    Your Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="John Smith"
                    className={styles.formInput}
                    value={form.name}
                    onChange={onChange}
                    disabled={status === 'loading'}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="email">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="john@company.com"
                    className={styles.formInput}
                    value={form.email}
                    onChange={onChange}
                    disabled={status === 'loading'}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="message">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    placeholder="Tell us about your project..."
                    className={styles.formTextarea}
                    rows={5}
                    value={form.message}
                    onChange={onChange}
                    disabled={status === 'loading'}
                  />
                </div>

                {/* role="alert" — скринридер зачитает ошибку сразу,
                    без перевода фокуса на неё. */}
                {status === 'error' && (
                  <p className={styles.errorMsg} role="alert">
                    {errorMessage} You can also email us directly at{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                  </p>
                )}

                {status === 'unavailable' && (
                  <p className={styles.errorMsg} role="alert">
                    Our form isn&apos;t connected yet.{' '}
                    <button
                      type="button"
                      className={styles.inlineBtn}
                      onClick={openMailClient}
                    >
                      Open your email app
                    </button>{' '}
                    with this message prefilled, or write to {CONTACT_EMAIL}.
                  </p>
                )}

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <span className={styles.spinner} aria-hidden="true" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className={styles.submitIcon}
                        aria-hidden="true"
                      >
                        <path
                          d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
