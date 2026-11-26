'use client';

import { useEffect, useRef, useState, useCallback, type MouseEvent } from 'react';
import Counter from './Counter';
import PhoneMockup from './PhoneMockup';
import styles from '../styles/Header.module.css';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { projects } from '../data/projects';
import { APPS_SHIPPED, CASE_STUDIES, FIRST_YEAR } from '../data/stats';

// Кортеж (`as const`): обращение PHRASES[0] даёт гарантированное
// значение, а не `string | undefined`, — а первая фраза нужна и
// для aria-label, и для режима «меньше движения».
const PHRASES = [
  'happening now',
  'redefining apps',
  'built for you',
  'changing lives',
] as const;

// Для демо-экрана берём первые четыре проекта: больше не влезает
// в ряд переключателей на мобильном.
const SHOWCASE = projects.slice(0, 4);

// ============================================================
// HeroShowcase — витрина проектов в шапке
// ============================================================
// Раньше это был статичный макет фитнес-приложения: красивый,
// но никак не связанный с работами студии.
//
// Теперь экран переключается между проектами: под телефоном есть
// ряд кнопок, и содержимое перерисовывается в цветах выбранного
// проекта. Герой перестал быть декорацией и показывает портфолио.
//
// Сам телефон вынесен в компонент PhoneMockup — он же работает
// на страницах кейсов. Здесь остаётся только обвязка героя:
// плавающие карточки, свечение и переключатель проектов.
// ============================================================
function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Индекс меняется только кнопками ниже и всегда в границах, но
  // индексный доступ об этом не знает — фолбэк на первый проект.
  const active = SHOWCASE[activeIndex] ?? SHOWCASE[0];

  // SHOWCASE собирается из projects, который не бывает пустым.
  // Если он всё же опустеет, телефон просто не рисуется — это
  // лучше, чем падение всей главной страницы.
  if (!active) return null;

  return (
    <div className={styles.phoneSide}>
      {/* ----------------------------------------------------
          phoneStage — система координат для плавающих карточек
          ----------------------------------------------------
          Карточки и свечение позиционируются абсолютно, и раньше
          точкой отсчёта был внешний .phoneSide. Как только он
          стал колонкой (телефон + ряд кнопок под ним), его
          высота выросла, и все отрицательные отступы поехали:
          карточки наползли на экран телефона.

          Теперь они привязаны к .phoneStage, который обнимает
          ровно сам телефон. Кнопки переключения проектов лежат
          снаружи сцены и на её геометрию не влияют.
      ---------------------------------------------------- */}
      <div className={styles.phoneStage}>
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

        <PhoneMockup project={active} />
      </div>

      {/* Переключатель проектов. Обычные кнопки с aria-pressed —
          скринридер понимает, какой экран сейчас выбран. */}
      <div
        className={styles.showcaseSwitch}
        role="group"
        aria-label="Preview our projects"
      >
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
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const orb3Ref = useRef<HTMLDivElement>(null);

  const prefersReducedMotion = usePrefersReducedMotion();

  const LINE1 = 'Change is';
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [cursorDone, setCursorDone] = useState(false);

  // Смена фраз в заголовке
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [phraseFade, setPhraseFade] = useState(true);

  // Параллакс орбов за курсором
  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLElement>) => {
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
    },
    [prefersReducedMotion],
  );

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
    (event: MouseEvent<HTMLButtonElement>) => {
      if (prefersReducedMotion) return;

      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 22;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 14;
      el.style.transform = `translate(${x}px, ${y}px) translateY(-2px)`;
    },
    [prefersReducedMotion],
  );

  const magnetLeave = useCallback((event: MouseEvent<HTMLButtonElement>) => {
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
    // Второй интервал создаётся внутри первого, поэтому заводится
    // заранее. 0 — «не запущен»; clearInterval(0) безвреден.
    let t2 = 0;

    // window.setInterval, а не глобальный setInterval: из-за
    // установленных @types/node безымянный вызов типизируется как
    // Node-версия и возвращает объект Timeout вместо числа.
    // В браузере работает именно window-вариант.
    const t1 = window.setInterval(() => {
      if (i <= LINE1.length) {
        setLine1(LINE1.slice(0, i));
        i++;
      } else {
        window.clearInterval(t1);
        let j = 0;
        t2 = window.setInterval(() => {
          if (j <= LINE2.length) {
            setLine2(LINE2.slice(0, j));
            j++;
          } else {
            window.clearInterval(t2);
            window.setTimeout(() => setCursorDone(true), 800);
          }
        }, 60);
      }
    }, 60);

    return () => {
      window.clearInterval(t1);
      window.clearInterval(t2);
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

  const scrollTo = (id: string) => {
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
              <span className={styles.line1}>{displayLine1 || ' '}</span>
              <br />
              {/* ------------------------------------------------
                  Слот сменной фразы
                  ------------------------------------------------
                  Фразы разной длины, и при переключении каждые
                  3.2 секунды блок занимал то две строки, то три —
                  весь контент под заголовком прыгал по вертикали
                  сам по себе. Если в этот момент вести курсор к
                  кнопке, она уезжает из-под него; метрика
                  Cumulative Layout Shift штрафует это напрямую.

                  Решение — положить ВСЕ фразы в одну ячейку grid
                  (см. .phraseSlot в CSS). Высота слота всегда
                  равна самой высокой фразе при текущей ширине
                  экрана, и ничего не прыгает. Запасные копии
                  скрыты через visibility: место занимают, но
                  невидимы и не попадают в поиск по странице.

                  Чем это лучше фиксированного min-height: высота
                  подстраивается под ширину сама, без догадок о
                  том, во сколько строк уложится текст.
              ------------------------------------------------ */}
              <span className={styles.phraseSlot}>
                {PHRASES.map((phrase) => (
                  <span key={phrase} className={styles.phraseGhost}>
                    {phrase}
                  </span>
                ))}

                <span
                  className={`${styles.gradient} ${styles.phraseLive}`}
                  style={{ opacity: phraseFade ? 1 : 0 }}
                >
                  {displayLine2}
                  <span
                    className={`${styles.cursor} ${cursorHidden ? styles.cursorHide : ''}`}
                  >
                    |
                  </span>
                </span>
              </span>
            </span>
          </h1>
          <p className={styles.subtitle}>
            We build next-generation software products that shape the world. Crafting
            digital experiences that matter.
          </p>

          {/* ----------------------------------------------------
              Цифры в герое
              ----------------------------------------------------
              Раньше здесь стояли «1M+ Active Users», «20K Daily
              Downloads» и «7+ Years Experience». Ни одну из этих
              цифр подтвердить было нечем, а первые две — прямые
              публичные заявления о продуктовых метриках.

              Теперь все три ВЫВОДЯТСЯ из data/projects.ts, то есть
              из того же списка, который посетитель видит ниже в
              портфолио и может открыть в сторе. Подробнее о
              причинах замены — в комментарии к data/stats.ts.
          ---------------------------------------------------- */}
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                <Counter end={APPS_SHIPPED} suffix="+" />
              </span>
              <span className={styles.statLabel}>Apps shipped</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              <span className={styles.statNumber}>
                <Counter end={CASE_STUDIES} />
              </span>
              <span className={styles.statLabel}>Case studies</span>
            </div>
            <div className={styles.statDivider} aria-hidden="true" />
            <div className={styles.statItem}>
              {/* Год — не количество, поэтому без Counter: бегущие
                  цифры до 2019 читались бы как объём чего-то. */}
              <span className={styles.statNumber}>{FIRST_YEAR}</span>
              <span className={styles.statLabel}>Building since</span>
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

        <HeroShowcase />
      </div>

      <div className={styles.scrollIndicator} aria-hidden="true">
        <div className={styles.scrollLine} />
      </div>
    </header>
  );
}
