import { FaAndroid, FaApple } from './icons';
import Reveal from './Reveal';
import styles from '../styles/TrackRecord.module.css';
import {
  APPS_SHIPPED,
  CASE_STUDIES,
  CATEGORY_BREAKDOWN,
  FIRST_YEAR,
  SHIPPED_STACK,
} from '../data/stats';
import type { CSSVarStyle } from '../types/css';

// ============================================================
// TrackRecord — что действительно выпущено
// ============================================================
// ЧТО СТОЯЛО НА ЭТОМ МЕСТЕ
//
// Здесь была секция Testimonials: восемь отзывов от «Sarah
// Mitchell, CEO, FitLife Pro» и подобных — выдуманные люди из
// выдуманных компаний, с бегущей строкой и пятью звёздами у
// каждого. Под ними стояла подпись:
//
//   «Illustrative examples of the feedback we aim for — not
//    verified client testimonials.»
//
// Эта подпись была обязательной: публиковать придуманные отзывы
// как настоящие прямо запрещают FTC Endorsement Guides (16 CFR
// Part 255). Но дисклеймер «это не настоящие отзывы» на странице
// работает против сайта — он сообщает ровно то, чего не хотел бы
// сообщать владелец, и занимает место, где должно быть
// подтверждение опыта.
//
// ЧТО ЗДЕСЬ ТЕПЕРЬ
//
// Доверие строится не на цитатах, которых нет, а на том, что
// проверяемо: сколько приложений выпущено, в каких направлениях,
// на каких платформах и за какие годы. Все числа вычисляются из
// data/projects.ts — из того же списка, который посетитель видит
// в портфолио ниже и может открыть в App Store или Google Play.
//
// Когда появятся реальные согласованные отзывы, их место — новая
// секция рядом с этой, а не вместо неё: цифры и цитаты
// подтверждают разное.
// ============================================================

/** Иконки платформ. Порядок фиксирован: сначала iOS, потом Android. */
const PLATFORM_ICONS = {
  ios: { Icon: FaApple, label: 'iOS' },
  android: { Icon: FaAndroid, label: 'Android' },
} as const;

export default function TrackRecord() {
  return (
    <section id="track-record" className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <span className={styles.label}>Track Record</span>
            <h2 className={styles.title}>
              Shipped, not <span className={styles.accent}>pitched</span>
            </h2>
            <p className={styles.subtitle}>
              {APPS_SHIPPED} apps released since {FIRST_YEAR}, across{' '}
              {CATEGORY_BREAKDOWN.length} product categories. Every number here
              comes from the {CASE_STUDIES} case studies below.
            </p>
          </div>
        </Reveal>

        {/* ----------------------------------------------------
            Разбивка по направлениям
            ----------------------------------------------------
            Карточки отсортированы по количеству приложений, то
            есть сверху всегда основной профиль студии. Порядок
            задаётся в data/stats.ts, а не здесь: сортировка —
            свойство данных, а не вёрстки.
        ---------------------------------------------------- */}
        <div className={styles.grid}>
          {CATEGORY_BREAKDOWN.map((entry, index) => (
            <Reveal
              key={entry.category}
              delay={index * 0.12}
              style={{ display: 'flex' }}
            >
              <article className={styles.card}>
                <header className={styles.cardHead}>
                  <h3 className={styles.cardTitle}>{entry.category}</h3>
                  <span className={styles.cardYears}>{entry.years}</span>
                </header>

                <div className={styles.cardMetrics}>
                  <div className={styles.metric}>
                    <strong className={styles.metricValue}>{entry.apps}</strong>
                    <span className={styles.metricLabel}>
                      {/* «app» в единственном числе — мелочь, по
                          которой сразу видно небрежность. */}
                      {entry.apps === 1 ? 'app' : 'apps'}
                    </span>
                  </div>
                  <div className={styles.metricDivider} aria-hidden="true" />
                  <div className={styles.metric}>
                    <strong className={styles.metricValue}>
                      {entry.caseStudies}
                    </strong>
                    <span className={styles.metricLabel}>
                      {entry.caseStudies === 1 ? 'case study' : 'case studies'}
                    </span>
                  </div>
                </div>

                {/* Платформы направления. Иконка декоративная, текст
                    рядом — настоящий, поэтому aria-hidden на иконке. */}
                <ul className={styles.platforms}>
                  {entry.platforms.map((platform) => {
                    const { Icon, label } = PLATFORM_ICONS[platform];
                    return (
                      <li key={platform} className={styles.platform}>
                        <Icon aria-hidden="true" />
                        {label}
                      </li>
                    );
                  })}
                </ul>

                <ul className={styles.names}>
                  {entry.names.map((name) => (
                    <li key={name} className={styles.name}>
                      {name}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        {/* ----------------------------------------------------
            Технологии в продакшене
            ----------------------------------------------------
            Отличается от секции Tech Stack ниже: там перечислено,
            с чем студия работает в принципе, а здесь — только то,
            на чём действительно выпущены перечисленные выше
            приложения. Список собирается из поля `stack` кейсов.
        ---------------------------------------------------- */}
        <Reveal delay={0.1}>
          <div className={styles.stackBlock}>
            <h3 className={styles.stackTitle}>
              In production
              <span className={styles.stackCount}>{SHIPPED_STACK.length}</span>
            </h3>
            <ul className={styles.stackList}>
              {SHIPPED_STACK.map((tech, index) => (
                <li
                  key={tech}
                  className={styles.chip}
                  // Небольшая задержка по порядку: чипы проявляются
                  // волной, а не все сразу. При «меньше движения»
                  // длительность обнуляется глобальным правилом.
                  style={{ '--chip-delay': `${index * 0.03}s` } as CSSVarStyle}
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
