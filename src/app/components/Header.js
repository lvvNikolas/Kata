'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Counter from './Counter';
import styles from '../styles/Header.module.css';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { projects } from '../data/projects';

const PHRASES = ['happening now', 'redefining apps', 'built for you', 'changing lives'];

// Для демо-экрана берём первые четыре проекта: больше не влезает
// в ряд переключателей на мобильном.
const SHOWCASE = projects.slice(0, 4);

// ============================================================
// PhoneMockup — телефон в шапке
// ============================================================
// Раньше это был статичный макет фитнес-приложения: красивый,
// но никак не связанный с работами студии.
//
// Теперь экран переключается между проектами: под телефоном есть
// ряд кнопок, и содержимое перерисовывается в цветах выбранного
// проекта. Это по-прежнему очевидная стилизация, а не подделка
// под скриншот, — но герой перестал быть просто декорацией и
// начал показывать портфолио.
// ============================================================
function PhoneMockup() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = SHOWCASE[activeIndex];

  // Высоты столбиков — свои для каждого проекта, чтобы
  // переключение было заметным, но детерминированные, чтобы
  // разметка сервера и клиента совпадала (Math.random здесь
  // вызвал бы ошибку гидрации).
  const barSets = [
    [40, 65, 55, 80, 45, 90, 70],
    [55, 35, 75, 60, 85, 50, 65],
    [70, 80, 45, 55, 90, 40, 75],
    [45, 70, 85, 50, 60, 75, 55],
  ];
  const bars = barSets[activeIndex];

  return (
    <div className={styles.phoneSide}>
      <div className={styles.phoneGlow} />
      <div className={styles.phoneGlow2} />

      <div className={styles.floatCardPrimary}>
        <span className={styles.floatCardLabel}>Launch window</span>
        <strong>10 weeks</strong>
      </div>
      <div className={styles.floatCardSecondary}>
        <span className={styles.floatCardLabel}>Live ops</span>
        <strong>99.98%</strong>
      </div>
      <div className={styles.floatChip}>App Store + Google Play</div>

      <div className={styles.phoneDevice}>
        <div className={styles.phoneNotch} />
        <div className={styles.phoneScreen} style={{ '--app-accent': active.accent }}>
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
              <div className={styles.pGreeting}>{active.category}</div>
              <div className={styles.pUsername}>{active.name}</div>
            </div>
            <div className={styles.pAvatar} style={{ background: active.gradient }}>
              {active.icon}
            </div>
          </div>

          {/* Карточка прогресса */}
          <div className={styles.pProgressCard}>
            <div className={styles.pProgressLabel}>Today&apos;s Goal</div>
            <div className={styles.pRingWrap}>
              <svg viewBox="0 0 80 80" className={styles.pRingSvg}>
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <circle cx="40" cy="40" r="30" className={styles.pRingBg} />
                <circle cx="40" cy="40" r="30" className={styles.pRingFill} />
              </svg>
              <div className={styles.pRingPct}>75%</div>
            </div>
          </div>

          {/* Мини-статистика */}
          <div className={styles.pMiniStats}>
            <div className={styles.pMiniStat}>
              <span className={styles.pMiniVal}>8,240</span>
              <span className={styles.pMiniKey}>Steps</span>
            </div>
            <div className={styles.pDivider} />
            <div className={styles.pMiniStat}>
              <span className={styles.pMiniVal}>420</span>
              <span className={styles.pMiniKey}>Cal</span>
            </div>
            <div className={styles.pDivider} />
            <div className={styles.pMiniStat}>
              <span className={styles.pMiniVal}>5.2</span>
              <span className={styles.pMiniKey}>km</span>
            </div>
          </div>

          {/* Диаграмма */}
          <div className={styles.pBarChart}>
            {bars.map((height, index) => (
              <div
                key={index}
                className={styles.pBar}
                style={{ '--bh': `${height}%`, animationDelay: `${index * 0.08 + 0.6}s` }}
              />
            ))}
          </div>

          {/* Нижняя навигация */}
          <div className={styles.pBottomNav}>
            {['⊞', '♡', '🏃', '👤'].map((icon, index) => (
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

      {/* Переключатель проектов. Обычные кнопки с aria-pressed —
          скринридер понимает, какой экран сейчас выбран. */}
      <div className={styles.showcaseSwitch} role="group" aria-label="Preview our projects">
        {SHOWCASE.map((project, index) => (
          <button
            key={project.slug}
            type="button"
            className={`${styles.showcaseBtn} ${
              index === activeIndex ? styles.showcaseBtnActive : ''
            }`}
            aria-pressed={index === activeIndex}
            onClick={() => setActiveIndex(index)}
            title={project.name}
          >
            <span aria-hidden="true">{project.icon}</span>
            <span className={styles.showcaseSrOnly}>{project.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Header() {
  const orb1Ref = useRef(null);
  const orb2Ref = useRef(null);
  const orb3Ref = useRef(null);

  const prefersReducedMotion = usePrefersReducedMotion();

  const LINE1 = 'Change is';
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [cursorDone, setCursorDone] = useState(false);

  // Смена фраз в заголовке
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phraseFade, setPhraseFade] = useState(true);

  // Параллакс орбов за курсором
  const handleMouseMove = useCallback((e) => {
    // При «меньше движения» фон не должен ездить за мышью.
    if (prefersReducedMotion) return;

    const { clientX, clientY, currentTarget } = e;
    const { width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX / width - 0.5) * 40;
    const y = (clientY / height - 0.5) * 40;
    if (orb1Ref.current)
      orb1Ref.current.style.transform = `translate(${x * 0.7}px, ${y * 0.7}px)`;
    if (orb2Ref.current)
      orb2Ref.current.style.transform = `translate(${-x * 0.5}px, ${-y * 0.5}px)`;
    if (orb3Ref.current)
      orb3Ref.current.style.transform = `translate(${x * 0.3}px, ${y * 0.9}px)`;
  }, [prefersReducedMotion]);

  const handleMouseLeave = useCallback(() => {
    if (orb1Ref.current) orb1Ref.current.style.transform = '';
    if (orb2Ref.current) orb2Ref.current.style.transform = '';
    if (orb3Ref.current) orb3Ref.current.style.transform = '';
  }, []);

  // ------------------------------------------------------------
  // «Магнитные» кнопки: слегка тянутся за курсором
  // ------------------------------------------------------------
  // Раньше каждая кнопка держала свой ref, а обработчик получал
  // его аргументом: onMouseMove={magnetMove(ctaPrimaryRef)}.
  // Так ref передавался во время рендера — на это ругается
  // правило react-hooks/refs, и рефы здесь вообще не нужны:
  // событие само знает, на каком элементе произошло, через
  // currentTarget. Заодно ушли два ref и две фабрики функций,
  // создававшиеся заново на каждый рендер.
  // ------------------------------------------------------------
  const magnetMove = useCallback(
    (event) => {
      if (prefersReducedMotion) return;

      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 22;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 14;
      el.style.transform = `translate(${x}px, ${y}px) translateY(-2px)`;
    },
    [prefersReducedMotion]
  );

  const magnetLeave = useCallback((event) => {
    event.currentTarget.style.transform = '';
  }, []);

  // ------------------------------------------------------------
  // Эффект печатающейся машинки
  // ------------------------------------------------------------
  // При «меньше движения» заголовок не печатается, а сразу
  // показывается целиком. Раньше это делалось записью в состояние
  // прямо из эффекта — лишний каскад рендеров и замечание правила
  // react-hooks/set-state-in-effect. Теперь готовый текст просто
  // ВЫЧИСЛЯЕТСЯ при отрисовке (см. displayLine1/displayLine2 ниже),
  // а сам эффект в этом режиме не запускается вовсе.
  // ------------------------------------------------------------
  useEffect(() => {
    if (prefersReducedMotion) return;

    const LINE2 = PHRASES[0];
    let i = 0;
    let t2;
    const t1 = setInterval(() => {
      if (i <= LINE1.length) {
        setLine1(LINE1.slice(0, i));
        i++;
      } else {
        clearInterval(t1);
        let j = 0;
        t2 = setInterval(() => {
          if (j <= LINE2.length) {
            setLine2(LINE2.slice(0, j));
            j++;
          } else {
            clearInterval(t2);
            setTimeout(() => setCursorDone(true), 800);
          }
        }, 60);
      }
    }, 60);

    return () => {
      clearInterval(t1);
      clearInterval(t2);
    };
  }, [prefersReducedMotion]);

  // Циклическая смена фразы после окончания печати
  useEffect(() => {
    if (!cursorDone) return;
    // Бесконечно меняющийся текст при «меньше движения» не нужен.
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setPhraseFade(false);
      setTimeout(() => {
        setPhraseIdx((i) => (i + 1) % PHRASES.length);
        setPhraseFade(true);
      }, 420);
    }, 3200);

    return () => clearInterval(interval);
  }, [cursorDone, prefersReducedMotion]);

  // При «меньше движения» показываем финальный текст сразу,
  // не дожидаясь анимации печати.
  const displayLine1 = prefersReducedMotion ? LINE1 : line1;
  const displayLine2 = prefersReducedMotion
    ? PHRASES[0]
    : cursorDone
      ? PHRASES[phraseIdx]
      : line2;
  const cursorHidden = prefersReducedMotion || cursorDone;

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <header
      className={styles.header}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={orb1Ref} className={styles.orb1} aria-hidden="true" />
      <div ref={orb2Ref} className={styles.orb2} aria-hidden="true" />
      <div ref={orb3Ref} className={styles.orb3} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />

      <div className={styles.innerRow}>
        <div className={styles.content}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            Mobile App Development Studio
          </div>

          {/*
            Заголовок печатается по буквам, поэтому в DOM он
            какое-то время неполный. Скринридер получает готовый
            текст целиком через aria-label, а анимированная часть
            скрыта от него — иначе он зачитывал бы «C», «Ch», «Cha»…
          */}
          <h1 className={styles.title} aria-label={`${LINE1} ${PHRASES[0]}`}>
            <span aria-hidden="true">
              <span className={styles.line1}>{displayLine1 || ' '}</span>
              <br />
              <span
                className={styles.gradient}
                style={{
                  opacity: phraseFade ? 1 : 0,
                  transition: 'opacity 0.42s ease',
                  display: 'inline-block',
                  minWidth: '260px',
                }}
              >
                {displayLine2}
              </span>
              <span className={`${styles.cursor} ${cursorHidden ? styles.cursorHide : ''}`}>
                |
              </span>
            </span>
          </h1>

          <p className={styles.subtitle}>
            We build next-generation software products that shape the world.
            Crafting digital experiences that matter.
          </p>

          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                <Counter end={1} suffix="M+" />
                <span className={styles.liveDot} aria-hidden="true" />
              </span>
              <span className={styles.statLabel}>Active Users</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                <Counter end={20} suffix="K" />
              </span>
              <span className={styles.statLabel}>Daily Downloads</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                <Counter end={7} suffix="+" />
              </span>
              <span className={styles.statLabel}>Years Experience</span>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.ctaPrimary}
              onMouseMove={magnetMove}
              onMouseLeave={magnetLeave}
              onClick={() => scrollTo('contact')}
            >
              Work with us
            </button>
            <button
              type="button"
              className={styles.ctaSecondary}
              onMouseMove={magnetMove}
              onMouseLeave={magnetLeave}
              onClick={() => scrollTo('portfolio')}
            >
              View Projects
            </button>
          </div>

          <div className={styles.signalRow}>
            <div className={styles.signalPill}>
              <span className={styles.signalDot} aria-hidden="true" />
              product strategy
            </div>
            <div className={styles.signalPill}>design systems</div>
            <div className={styles.signalPill}>growth loops</div>
          </div>
        </div>

        <PhoneMockup />
      </div>

      <div className={styles.scrollIndicator} aria-hidden="true">
        <div className={styles.scrollLine} />
      </div>
    </header>
  );
}
