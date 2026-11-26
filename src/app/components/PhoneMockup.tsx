import { Fragment, useId } from 'react';
import styles from '../styles/PhoneMockup.module.css';
import { getScreen } from '../data/screens';
import type { Project } from '../data/projects';
import type { CSSVarStyle } from '../types/css';

// ============================================================
// PhoneMockup — стилизованный экран приложения
// ============================================================
// Показывает условный интерфейс проекта: его название,
// категорию, иконку и набор показателей из data/screens.ts,
// перекрашенные в цвет проекта.
//
// ------------------------------------------------------------
// ЭТО НЕ СКРИНШОТ
// ------------------------------------------------------------
// И не попытка им притвориться. Настоящих снимков экрана в
// проекте нет, а рисовать правдоподобную подделку интерфейса
// нечестно по отношению к посетителю. Здесь намеренно condensed
// стилизация: узнаваемая форма телефона, но очевидно условное
// содержимое.
//
// ------------------------------------------------------------
// ПОЧЕМУ ОТДЕЛЬНЫЙ КОМПОНЕНТ
// ------------------------------------------------------------
// Раньше макет жил внутри Header.tsx и был доступен только
// герою. Страницы кейсов при этом были сплошным текстом — у
// студии мобильной разработки ни одной картинки приложения.
// Теперь один компонент работает в обоих местах.
//
// Компонент серверный: ничего интерактивного внутри нет, поэтому
// 'use client' ему не нужен — на странице кейса он отрисуется
// на сборке и не добавит ни байта клиентского JavaScript.
// ============================================================

type PhoneMockupProps = {
  /** Чей экран показываем: отсюда берутся цвет, имя и иконка. */
  project: Project;
};

export default function PhoneMockup({ project }: PhoneMockupProps) {
  const screen = getScreen(project.slug);

  // ----------------------------------------------------------
  // Уникальный id для градиента кольца
  // ----------------------------------------------------------
  // Внутри SVG градиент адресуется по id через url(#...).
  // Пока макет был один на страницу, хватало строки 'ringGrad'.
  // Теперь он может встретиться дважды (герой + будущий блок
  // рядом), а два одинаковых id в документе — невалидная
  // разметка: браузер возьмёт первый, и второе кольцо
  // покрасится чужим цветом.
  //
  // useId даёт идентификатор, совпадающий на сервере и клиенте,
  // поэтому гидрация не ломается. Двоеточия из него убираем —
  // в CSS-селекторах внутри url() они требуют экранирования.
  // ----------------------------------------------------------
  const gradientId = `ring-${useId().replace(/:/g, '')}`;

  return (
    // ----------------------------------------------------------
    // Экран телефона — иллюстрация, а не контент
    // ----------------------------------------------------------
    // Внутри подписи в 7–9 пикселей полупрозрачным белым. По
    // контрасту это не пройдёт WCAG — как не прошла бы и
    // настоящая картинка с таким же содержимым. Для картинки
    // правильное решение — исключить её из дерева доступности.
    //
    // Ничего не теряется: название проекта есть в заголовке
    // страницы, в портфолио и в поиске по ⌘K.
    // ----------------------------------------------------------
    <div className={styles.phoneDevice} aria-hidden="true">
      <div className={styles.phoneNotch} />
      <div
        className={styles.phoneScreen}
        style={{ '--app-accent': project.accent } as CSSVarStyle}
      >
        {/* Статусная строка */}
        <div className={styles.pStatusBar}>
          <span>9:41</span>
          <div className={styles.pStatusIcons}>
            <span className={styles.pSignal}>▌▌▌</span>
            <span>●</span>
          </div>
        </div>

        {/* Шапка приложения */}
        <div className={styles.pAppHeader}>
          <div>
            <div className={styles.pGreeting}>{project.category}</div>
            <div className={styles.pUsername}>{project.name}</div>
          </div>
          <div className={styles.pAvatar} style={{ background: project.gradient }}>
            {project.icon}
          </div>
        </div>

        {/* Карточка прогресса */}
        <div className={styles.pProgressCard}>
          <div className={styles.pProgressLabel}>{screen.goalLabel}</div>
          <div className={styles.pRingWrap}>
            <svg viewBox="0 0 80 80" className={styles.pRingSvg}>
              <defs>
                {/* Градиент кольца строится из цвета проекта, а не
                    из фиксированной пары оттенков: иначе кольцо
                    оставалось бы сиренево-голубым на всех экранах,
                    вразрез с перекрашенным остальным интерфейсом. */}
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={project.accent} />
                  <stop offset="100%" stopColor={project.accent} stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <circle cx="40" cy="40" r="30" className={styles.pRingBg} />
              <circle
                cx="40"
                cy="40"
                r="30"
                className={styles.pRingFill}
                stroke={`url(#${gradientId})`}
              />
            </svg>
            <div className={styles.pRingPct}>{screen.progress}%</div>
          </div>
        </div>

        {/* Три показателя под предметную область проекта */}
        <div className={styles.pMiniStats}>
          {screen.stats.map(([value, key], index) => (
            <Fragment key={key}>
              {/* Разделитель между элементами, а не после каждого —
                  иначе справа висела бы лишняя черта. */}
              {index > 0 && <div className={styles.pDivider} />}
              <div className={styles.pMiniStat}>
                <span className={styles.pMiniVal}>{value}</span>
                <span className={styles.pMiniKey}>{key}</span>
              </div>
            </Fragment>
          ))}
        </div>

        {/* Диаграмма */}
        <div className={styles.pBarChart}>
          {screen.bars.map((height, index) => (
            <div
              key={index}
              className={styles.pBar}
              style={
                {
                  '--bh': `${height}%`,
                  animationDelay: `${index * 0.08 + 0.6}s`,
                } as CSSVarStyle
              }
            />
          ))}
        </div>

        {/* Нижняя навигация */}
        <div className={styles.pBottomNav}>
          {screen.navIcons.map((icon, index) => (
            <div
              key={index}
              className={`${styles.pNavItem} ${index === 2 ? styles.pNavActive : ''}`}
            >
              {icon}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
