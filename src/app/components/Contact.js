'use client';

import { useMemo, useState } from 'react';
import { FaEnvelope, FaPhone, FaTelegramPlane } from 'react-icons/fa';
import Reveal from './Reveal';
import { fireConfetti } from '../utils/confetti';
import styles from '../styles/Contact.module.css';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  FORMSPREE_ID,
} from '../siteConfig';

const contacts = [
  {
    Icon: FaEnvelope,
    label: 'Email',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    Icon: FaPhone,
    label: 'Phone',
    value: CONTACT_PHONE_DISPLAY,
    href: 'tel:+15623309823',
  },
  {
    Icon: FaTelegramPlane,
    label: 'Telegram',
    value: 'Message us on Telegram',
    href: 'https://t.me/katatech',
  },
];

const projectTypes = [
  { label: 'MVP', budget: 18000, weeks: 8 },
  { label: 'Growth app', budget: 42000, weeks: 14 },
  { label: 'Enterprise', budget: 85000, weeks: 24 },
];

const platformOptions = [
  { label: 'iOS', multiplier: 1 },
  { label: 'Android', multiplier: 1 },
  { label: 'Both', multiplier: 1.45 },
];

const deliveryOptions = [
  { label: 'Lean', budgetMultiplier: 0.88, weeksOffset: -2 },
  { label: 'Balanced', budgetMultiplier: 1, weeksOffset: 0 },
  { label: 'Premium', budgetMultiplier: 1.28, weeksOffset: 3 },
];

function buildEstimateBrief(estimate, estimateSummary) {
  return [
    `Project type: ${estimate.type}`,
    `Platforms: ${estimate.platform}`,
    `Delivery style: ${estimate.delivery}`,
    `Estimated range: ${estimateSummary.budget}, ${estimateSummary.timeline}`,
  ].join('\n');
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | loading | sent | draft | error
  const [copyState, setCopyState] = useState('idle'); // idle | copied | error
  const [estimate, setEstimate] = useState({
    type: projectTypes[1].label,
    platform: platformOptions[2].label,
    delivery: deliveryOptions[1].label,
  });
  const isFormEndpointConfigured = Boolean(FORMSPREE_ID);

  const estimateSummary = useMemo(() => {
    const selectedType = projectTypes.find((item) => item.label === estimate.type);
    const selectedPlatform = platformOptions.find((item) => item.label === estimate.platform);
    const selectedDelivery = deliveryOptions.find((item) => item.label === estimate.delivery);

    const budget = Math.round(
      (selectedType.budget * selectedPlatform.multiplier * selectedDelivery.budgetMultiplier) /
        1000
    );
    const weeks = Math.max(4, selectedType.weeks + selectedDelivery.weeksOffset);

    return {
      budget: `$${budget}k+`,
      timeline: `${weeks}-${weeks + 4} weeks`,
    };
  }, [estimate]);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const updateEstimate = (key, value) => {
    setEstimate((prev) => ({ ...prev, [key]: value }));
  };

  const addEstimateToMessage = () => {
    const brief = buildEstimateBrief(estimate, estimateSummary);
    setForm((prev) => ({
      ...prev,
      message: prev.message ? `${prev.message}\n\n${brief}` : brief,
    }));
  };

  const copyEstimateBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildEstimateBrief(estimate, estimateSummary));
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 1800);
    } catch {
      setCopyState('error');
      window.setTimeout(() => setCopyState('idle'), 1800);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormEndpointConfigured) {
      const body = `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`;
      const subject = encodeURIComponent(`Inquiry from ${form.name}`);
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      setStatus('draft');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, message: form.message }),
      });
      if (res.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', message: '' });
        fireConfetti();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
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
          {/* Left — contact links */}
          <Reveal delay={0.1}>
            <div className={styles.cards}>
              {contacts.map(({ Icon, label, value, href }) => (
                <a key={label} href={href} className={styles.card} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                  <div className={styles.iconWrap}>
                    <Icon />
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

            <div className={styles.estimator}>
              <div className={styles.estimatorHeader}>
                <p className={styles.estimatorKicker}>Project Estimator</p>
                <h3 className={styles.estimatorTitle}>Scope the first sprint</h3>
              </div>

              <div className={styles.optionGroup}>
                <p className={styles.optionLabel}>Product</p>
                <div className={styles.optionGrid}>
                  {projectTypes.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      className={`${styles.optionBtn} ${
                        estimate.type === option.label ? styles.optionActive : ''
                      }`}
                      onClick={() => updateEstimate('type', option.label)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.optionGroup}>
                <p className={styles.optionLabel}>Platforms</p>
                <div className={styles.optionGrid}>
                  {platformOptions.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      className={`${styles.optionBtn} ${
                        estimate.platform === option.label ? styles.optionActive : ''
                      }`}
                      onClick={() => updateEstimate('platform', option.label)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.optionGroup}>
                <p className={styles.optionLabel}>Delivery</p>
                <div className={styles.optionGrid}>
                  {deliveryOptions.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      className={`${styles.optionBtn} ${
                        estimate.delivery === option.label ? styles.optionActive : ''
                      }`}
                      onClick={() => updateEstimate('delivery', option.label)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.estimateResult}>
                <div>
                  <span className={styles.resultLabel}>Budget</span>
                  <strong>{estimateSummary.budget}</strong>
                </div>
                <div>
                  <span className={styles.resultLabel}>Timeline</span>
                  <strong>{estimateSummary.timeline}</strong>
                </div>
              </div>

              <button
                type="button"
                className={styles.briefBtn}
                onClick={addEstimateToMessage}
              >
                Add to message
              </button>

              <button
                type="button"
                className={`${styles.briefBtn} ${styles.secondaryBriefBtn}`}
                onClick={copyEstimateBrief}
              >
                {copyState === 'copied'
                  ? 'Brief copied'
                  : copyState === 'error'
                    ? 'Copy failed'
                    : 'Copy brief'}
              </button>
            </div>
          </Reveal>

          {/* Right — form */}
          <Reveal delay={0.2}>
            {status === 'sent' || status === 'draft' ? (
              <div className={styles.successBox}>
                <div className={styles.successIcon}>
                  {status === 'sent' ? '✓' : '↗'}
                </div>
                <h3 className={styles.successTitle}>
                  {status === 'sent' ? 'Message sent!' : 'Email draft opened'}
                </h3>
                <p className={styles.successText}>
                  {status === 'sent'
                    ? "Thanks for reaching out. We'll get back to you shortly."
                    : 'Your default mail app should now have a prefilled draft. Review it there and send when ready.'}
                </p>
                <button
                  type="button"
                  className={styles.resetBtn}
                  onClick={() => setStatus('idle')}
                >
                  {status === 'sent' ? 'Send another' : 'Back to form'}
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit}>
                {!isFormEndpointConfigured && (
                  <p className={styles.infoMsg} aria-live="polite">
                    This form opens your default email app with the project brief prefilled.
                  </p>
                )}

                <div className={styles.formGroup}>
                  <label className={styles.formLabel} htmlFor="name">
                    Your Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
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

                {status === 'error' && (
                  <p className={styles.errorMsg} aria-live="polite">
                    Something went wrong. Please email us directly at {CONTACT_EMAIL}
                  </p>
                )}

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <span className={styles.spinner} />
                      Sending...
                    </>
                  ) : (
                    <>
                      {isFormEndpointConfigured ? 'Send Message' : 'Open Email Draft'}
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
