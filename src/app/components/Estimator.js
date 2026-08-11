'use client';

import { useMemo, useState } from 'react';
import { trackEvent } from './Analytics';
import styles from '../styles/Estimator.module.css';

// ============================================================
// Estimator — пошаговый калькулятор проекта
// ============================================================
// Было: три ряда кнопок, три множителя и одна цифра на выходе.
// Посетитель тыкал в них за пару секунд и уходил — заявка от
// этого понятнее не становилась.
//
// Стало: мастер из четырёх шагов, включая выбор нужных функций.
// Это даёт две вещи сразу:
//   - оценка ближе к реальности, потому что учитывает объём работ;
//   - на выходе получается готовый бриф, который можно приложить
//     к сообщению, скопировать или скачать файлом.
//
// Все цифры — ориентировочные и намеренно вынесены в константы
// вверху файла: их правит менеджер, а не разработчик.
// ============================================================

const PRODUCT_TYPES = [
  {
    id: 'mvp',
    label: 'MVP',
    description: 'Validate the core idea with real users',
    budget: 18000,
    weeks: 8,
  },
  {
    id: 'growth',
    label: 'Growth app',
    description: 'Full product with backend and analytics',
    budget: 42000,
    weeks: 14,
  },
  {
    id: 'enterprise',
    label: 'Enterprise',
    description: 'Complex integrations, roles, compliance',
    budget: 85000,
    weeks: 24,
  },
];

const PLATFORMS = [
  { id: 'ios', label: 'iOS only', multiplier: 1 },
  { id: 'android', label: 'Android only', multiplier: 1 },
  { id: 'both', label: 'iOS + Android', multiplier: 1.45 },
];

// Надбавки за отдельные функции. Значения в долларах и неделях —
// прибавляются к базовой оценке выбранного типа продукта.
const FEATURES = [
  { id: 'auth', label: 'Accounts & login', budget: 3500, weeks: 1 },
  { id: 'payments', label: 'Payments / subscriptions', budget: 6000, weeks: 2 },
  { id: 'chat', label: 'Chat or messaging', budget: 7500, weeks: 2 },
  { id: 'maps', label: 'Maps & geolocation', budget: 5000, weeks: 1 },
  { id: 'offline', label: 'Offline mode & sync', budget: 6500, weeks: 2 },
  { id: 'admin', label: 'Admin dashboard', budget: 9000, weeks: 3 },
  { id: 'ai', label: 'AI features', budget: 11000, weeks: 3 },
  { id: 'wearables', label: 'Wearables / HealthKit', budget: 5500, weeks: 2 },
];

const DELIVERY_STYLES = [
  {
    id: 'lean',
    label: 'Lean',
    description: 'Smallest team, fastest path to store',
    budgetMultiplier: 0.88,
    weeksOffset: -2,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    description: 'Our default: full design and QA pass',
    budgetMultiplier: 1,
    weeksOffset: 0,
  },
  {
    id: 'premium',
    label: 'Premium',
    description: 'Custom motion, deep polish, extended QA',
    budgetMultiplier: 1.28,
    weeksOffset: 3,
  },
];

const STEPS = [
  { id: 'product', title: 'What are you building?' },
  { id: 'platforms', title: 'Which platforms?' },
  { id: 'features', title: 'What does it need?' },
  { id: 'delivery', title: 'How should we work?' },
];

/**
 * Собирает текстовый бриф — его можно вставить в сообщение,
 * скопировать в буфер или скачать файлом.
 */
export function buildBrief(selection, summary) {
  const features =
    selection.features.length > 0
      ? selection.features
          .map((id) => FEATURES.find((feature) => feature.id === id)?.label)
          .filter(Boolean)
          .join(', ')
      : 'None selected yet';

  return [
    'PROJECT BRIEF',
    '',
    `Product type:   ${selection.product.label}`,
    `Platforms:      ${selection.platform.label}`,
    `Key features:   ${features}`,
    `Delivery style: ${selection.delivery.label}`,
    '',
    `Estimated budget:   ${summary.budget}`,
    `Estimated timeline: ${summary.timeline}`,
    '',
    'Note: indicative range based on comparable projects.',
    'Final scope and price are confirmed after a discovery call.',
  ].join('\n');
}

export default function Estimator({ onAddToMessage }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [productId, setProductId] = useState('growth');
  const [platformId, setPlatformId] = useState('both');
  const [featureIds, setFeatureIds] = useState([]);
  const [deliveryId, setDeliveryId] = useState('balanced');
  const [copyState, setCopyState] = useState('idle');

  const selection = useMemo(
    () => ({
      product: PRODUCT_TYPES.find((item) => item.id === productId),
      platform: PLATFORMS.find((item) => item.id === platformId),
      delivery: DELIVERY_STYLES.find((item) => item.id === deliveryId),
      features: featureIds,
    }),
    [productId, platformId, deliveryId, featureIds]
  );

  const summary = useMemo(() => {
    const { product, platform, delivery } = selection;

    // Сумма надбавок за выбранные функции.
    const featureBudget = featureIds.reduce((total, id) => {
      const feature = FEATURES.find((item) => item.id === id);
      return total + (feature?.budget ?? 0);
    }, 0);

    const featureWeeks = featureIds.reduce((total, id) => {
      const feature = FEATURES.find((item) => item.id === id);
      return total + (feature?.weeks ?? 0);
    }, 0);

    // Множитель платформы применяем к базе и к функциям: две
    // платформы дороже в разработке независимо от набора функций.
    const rawBudget =
      (product.budget + featureBudget) * platform.multiplier * delivery.budgetMultiplier;

    // Округляем до тысяч — точность до доллара тут была бы обманом.
    const budgetK = Math.round(rawBudget / 1000);

    // Функции идут частично параллельно, поэтому их недели берём
    // с коэффициентом 0.6, а не суммой в лоб.
    const weeks = Math.max(
      4,
      Math.round(product.weeks + featureWeeks * 0.6 + delivery.weeksOffset)
    );

    return {
      budget: `$${budgetK}k – $${Math.round(budgetK * 1.25)}k`,
      timeline: `${weeks}–${weeks + 4} weeks`,
    };
  }, [selection, featureIds]);

  const toggleFeature = (id) => {
    setFeatureIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const brief = () => buildBrief(selection, summary);

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief());
      setCopyState('copied');
      trackEvent('brief_copied', { product: productId, platform: platformId });
    } catch {
      // Буфер обмена недоступен без HTTPS или при запрете в браузере.
      setCopyState('error');
    }
    window.setTimeout(() => setCopyState('idle'), 1800);
  };

  /**
   * Скачивание брифа файлом. Делается через Blob и временную
   * ссылку — без библиотек и без обращения к серверу.
   */
  const downloadBrief = () => {
    const blob = new Blob([brief()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'kata-project-brief.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Освобождаем память: без revoke объект живёт до перезагрузки.
    URL.revokeObjectURL(url);

    trackEvent('brief_downloaded', { product: productId, platform: platformId });
  };

  const isLastStep = stepIndex === STEPS.length - 1;
  const currentStep = STEPS[stepIndex];

  return (
    <div className={styles.estimator}>
      <div className={styles.header}>
        <p className={styles.kicker}>Project Estimator</p>
        <h3 className={styles.title}>{currentStep.title}</h3>
      </div>

      {/* Индикатор прогресса. role="progressbar" даёт скринридеру
          понимание «шаг 2 из 4» без чтения всей разметки. */}
      <div
        className={styles.progress}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={stepIndex + 1}
        aria-label={`Step ${stepIndex + 1} of ${STEPS.length}`}
      >
        {STEPS.map((step, index) => (
          <span
            key={step.id}
            className={`${styles.progressDot} ${
              index <= stepIndex ? styles.progressDotActive : ''
            }`}
          />
        ))}
      </div>

      <div className={styles.stepBody}>
        {currentStep.id === 'product' && (
          <div className={styles.optionList}>
            {PRODUCT_TYPES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`${styles.optionCard} ${
                  productId === option.id ? styles.optionActive : ''
                }`}
                aria-pressed={productId === option.id}
                onClick={() => setProductId(option.id)}
              >
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>
        )}

        {currentStep.id === 'platforms' && (
          <div className={styles.optionList}>
            {PLATFORMS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`${styles.optionCard} ${
                  platformId === option.id ? styles.optionActive : ''
                }`}
                aria-pressed={platformId === option.id}
                onClick={() => setPlatformId(option.id)}
              >
                <strong>{option.label}</strong>
              </button>
            ))}
          </div>
        )}

        {currentStep.id === 'features' && (
          <div className={styles.featureGrid}>
            {FEATURES.map((feature) => (
              <button
                key={feature.id}
                type="button"
                className={`${styles.featureChip} ${
                  featureIds.includes(feature.id) ? styles.featureActive : ''
                }`}
                aria-pressed={featureIds.includes(feature.id)}
                onClick={() => toggleFeature(feature.id)}
              >
                {feature.label}
              </button>
            ))}
          </div>
        )}

        {currentStep.id === 'delivery' && (
          <div className={styles.optionList}>
            {DELIVERY_STYLES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`${styles.optionCard} ${
                  deliveryId === option.id ? styles.optionActive : ''
                }`}
                aria-pressed={deliveryId === option.id}
                onClick={() => setDeliveryId(option.id)}
              >
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Итог пересчитывается на каждом шаге, а не только в конце:
          человек сразу видит, как выбор влияет на цену. */}
      <div className={styles.result} aria-live="polite">
        <div>
          <span className={styles.resultLabel}>Budget</span>
          <strong>{summary.budget}</strong>
        </div>
        <div>
          <span className={styles.resultLabel}>Timeline</span>
          <strong>{summary.timeline}</strong>
        </div>
      </div>

      <div className={styles.nav}>
        <button
          type="button"
          className={styles.navBtn}
          onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
          disabled={stepIndex === 0}
        >
          Back
        </button>

        {isLastStep ? (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrimary}`}
            onClick={() => {
              onAddToMessage(brief());
              // Сигнал, что человек дошёл до конца калькулятора —
              // самый качественный лид перед отправкой формы.
              trackEvent('brief_added_to_message', {
                product: productId,
                platform: platformId,
                features: featureIds.length,
              });
            }}
          >
            Add brief to message
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrimary}`}
            onClick={() => setStepIndex((index) => Math.min(STEPS.length - 1, index + 1))}
          >
            Next
          </button>
        )}
      </div>

      <div className={styles.secondaryActions}>
        <button type="button" className={styles.linkBtn} onClick={copyBrief}>
          {copyState === 'copied'
            ? 'Copied'
            : copyState === 'error'
              ? 'Copy failed'
              : 'Copy brief'}
        </button>
        <span aria-hidden="true">·</span>
        <button type="button" className={styles.linkBtn} onClick={downloadBrief}>
          Download .txt
        </button>
      </div>

      <p className={styles.disclaimer}>
        Indicative range based on comparable projects. Final scope and price are
        confirmed after a discovery call.
      </p>
    </div>
  );
}
