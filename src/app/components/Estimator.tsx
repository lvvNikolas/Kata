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

// ------------------------------------------------------------
// Типы
// ------------------------------------------------------------
// Идентификаторы — объединения литералов, а не string. Это даёт
// две вещи: setProductId('mpv') становится ошибкой сборки, а
// разбор шагов в разметке ниже проверяется на полноту.
// ------------------------------------------------------------
type ProductId = 'mvp' | 'growth' | 'enterprise';
type PlatformId = 'ios' | 'android' | 'both';
type DeliveryId = 'lean' | 'balanced' | 'premium';
type StepId = 'product' | 'platforms' | 'features' | 'delivery';
type FeatureId =
  | 'auth'
  | 'payments'
  | 'chat'
  | 'maps'
  | 'offline'
  | 'admin'
  | 'ai'
  | 'wearables';

type ProductType = {
  id: ProductId;
  label: string;
  description: string;
  /** Базовая оценка в долларах до множителей. */
  budget: number;
  /** Базовый срок в неделях до надбавок. */
  weeks: number;
};

type PlatformOption = {
  id: PlatformId;
  label: string;
  /** Во сколько раз дороже, чем одна платформа. */
  multiplier: number;
};

type FeatureOption = {
  id: FeatureId;
  label: string;
  /** Надбавка к бюджету, долларов. */
  budget: number;
  /** Надбавка к сроку, недель. */
  weeks: number;
};

type DeliveryStyle = {
  id: DeliveryId;
  label: string;
  description: string;
  budgetMultiplier: number;
  /** Сдвиг срока в неделях: у Lean он отрицательный. */
  weeksOffset: number;
};

type Step = {
  id: StepId;
  title: string;
};

/**
 * Непустой список. Запись `[T, ...T[]]` требует минимум один
 * элемент, и благодаря этому обращение к нулевому индексу
 * гарантированно даёт значение, а не `T | undefined`.
 * Используется как фолбэк в findById ниже.
 */
type NonEmpty<T> = readonly [T, ...T[]];

const PRODUCT_TYPES: NonEmpty<ProductType> = [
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

const PLATFORMS: NonEmpty<PlatformOption> = [
  { id: 'ios', label: 'iOS only', multiplier: 1 },
  { id: 'android', label: 'Android only', multiplier: 1 },
  { id: 'both', label: 'iOS + Android', multiplier: 1.45 },
];

// Надбавки за отдельные функции. Значения в долларах и неделях —
// прибавляются к базовой оценке выбранного типа продукта.
const FEATURES: readonly FeatureOption[] = [
  { id: 'auth', label: 'Accounts & login', budget: 3500, weeks: 1 },
  { id: 'payments', label: 'Payments / subscriptions', budget: 6000, weeks: 2 },
  { id: 'chat', label: 'Chat or messaging', budget: 7500, weeks: 2 },
  { id: 'maps', label: 'Maps & geolocation', budget: 5000, weeks: 1 },
  { id: 'offline', label: 'Offline mode & sync', budget: 6500, weeks: 2 },
  { id: 'admin', label: 'Admin dashboard', budget: 9000, weeks: 3 },
  { id: 'ai', label: 'AI features', budget: 11000, weeks: 3 },
  { id: 'wearables', label: 'Wearables / HealthKit', budget: 5500, weeks: 2 },
];

const DELIVERY_STYLES: NonEmpty<DeliveryStyle> = [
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

const STEPS: NonEmpty<Step> = [
  { id: 'product', title: 'What are you building?' },
  { id: 'platforms', title: 'Which platforms?' },
  { id: 'features', title: 'What does it need?' },
  { id: 'delivery', title: 'How should we work?' },
];

/**
 * Находит вариант по идентификатору.
 *
 * Список и тип его id объявлены рядом, поэтому промах невозможен,
 * но find() об этом не знает и возвращает `T | undefined`. Тип
 * NonEmpty гарантирует наличие нулевого элемента, и он работает
 * фолбэком — без утверждений типа и без `!`.
 */
function findById<T extends { id: string }>(options: NonEmpty<T>, id: string): T {
  return options.find((option) => option.id === id) ?? options[0];
}

/** Что выбрал посетитель. Разворачивается из состояния компонента. */
type Selection = {
  product: ProductType;
  platform: PlatformOption;
  delivery: DeliveryStyle;
  features: FeatureId[];
};

/** Готовые к показу строки оценки — уже с диапазонами и символами. */
type Summary = {
  budget: string;
  timeline: string;
};

/**
 * Собирает текстовый бриф — его можно вставить в сообщение,
 * скопировать в буфер или скачать файлом.
 */
export function buildBrief(selection: Selection, summary: Summary): string {
  const features =
    selection.features.length > 0
      ? selection.features
          .map((id) => FEATURES.find((feature) => feature.id === id))
          // Предикат типа вместо filter(Boolean): иначе тип
          // остался бы (FeatureOption | undefined)[] и обращение
          // к .label ниже было бы ошибкой.
          .filter((feature): feature is FeatureOption => feature !== undefined)
          .map((feature) => feature.label)
          .join(', ')
      : 'None selected yet';

  // ----------------------------------------------------------
  // Без выравнивания колонок пробелами
  // ----------------------------------------------------------
  // Раньше подписи дополнялись пробелами до одинаковой ширины
  // («Product type:   », «Platforms:      »), чтобы значения
  // встали в столбик. Это работает только в моноширинном
  // шрифте, а бриф попадает ровно в два места, где шрифт
  // пропорциональный: в поле сообщения на сайте и в текст
  // письма. В обоих случаях столбик не выстраивается, зато
  // в тексте остаются странные двойные пробелы.
  // ----------------------------------------------------------
  return [
    'PROJECT BRIEF',
    '',
    `Product type: ${selection.product.label}`,
    `Platforms: ${selection.platform.label}`,
    `Key features: ${features}`,
    `Delivery style: ${selection.delivery.label}`,
    '',
    `Estimated budget: ${summary.budget}`,
    `Estimated timeline: ${summary.timeline}`,
    '',
    'Note: indicative range based on comparable projects.',
    'Final scope and price are confirmed after a discovery call.',
  ].join('\n');
}

type EstimatorProps = {
  /** Вызывается с готовым брифом по кнопке «Add brief to message». */
  onAddToMessage: (brief: string) => void;
};

/** Состояние кнопки копирования в буфер. */
type CopyState = 'idle' | 'copied' | 'error';

export default function Estimator({ onAddToMessage }: EstimatorProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [productId, setProductId] = useState<ProductId>('growth');
  const [platformId, setPlatformId] = useState<PlatformId>('both');
  const [featureIds, setFeatureIds] = useState<FeatureId[]>([]);
  const [deliveryId, setDeliveryId] = useState<DeliveryId>('balanced');
  const [copyState, setCopyState] = useState<CopyState>('idle');

  const selection = useMemo<Selection>(
    () => ({
      product: findById(PRODUCT_TYPES, productId),
      platform: findById(PLATFORMS, platformId),
      delivery: findById(DELIVERY_STYLES, deliveryId),
      features: featureIds,
    }),
    [productId, platformId, deliveryId, featureIds]
  );

  const summary = useMemo<Summary>(() => {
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

  const toggleFeature = (id: FeatureId) => {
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
  // stepIndex всегда держится в границах кнопками Back/Next, но
  // индексный доступ об этом не знает: фолбэк на первый шаг
  // снимает undefined, не маскируя при этом реальной ошибки.
  const currentStep = STEPS[stepIndex] ?? STEPS[0];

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
