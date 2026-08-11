'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from '../styles/Navbar.module.css';
import { useOverlay } from '../hooks/useOverlay';
import MotionToggle from './MotionToggle';
import ThemeToggle from './ThemeToggle';

const navItems = [
  ['about', 'About'],
  ['services', 'Services'],
  ['process', 'Process'],
  ['portfolio', 'Portfolio'],
  ['tech-stack', 'Tech Stack'],
  ['faq', 'FAQ'],
  ['contact', 'Contact'],
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Хранится то, что реально увидел наблюдатель; отображаемое
  // значение вычисляется ниже. Раньше при уходе с главной
  // состояние сбрасывалось прямо в эффекте — лишний рендер и
  // замечание правила react-hooks/set-state-in-effect.
  const [observedSection, setObservedSection] = useState('');
  const drawerRef = useRef(null);

  // Секции существуют только на главной. На /privacy-policy и
  // других страницах их нет — навигация должна работать иначе.
  const isHome = pathname === '/';

  // Вне главной подсвечивать нечего: секций там просто нет.
  const activeSection = isHome ? observedSection : '';

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Общий менеджер оверлеев: блокировка скролла + Escape + focus trap.
  // Раньше Navbar и CommandPalette независимо писали в body.overflow
  // и перетирали друг друга.
  useOverlay({
    id: 'navbar-drawer',
    open: menuOpen,
    onClose: closeMenu,
    ref: drawerRef,
  });

  // Состояние «страница пролистана» — для фона навбара.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ------------------------------------------------------------
  // Подсветка активной секции
  // ------------------------------------------------------------
  // Раньше брали ПОСЛЕДНЮЮ секцию, попавшую в кадр. При быстром
  // скролле (особенно вверх) в один колбэк приходит сразу
  // несколько записей, и подсвечивалась не та секция.
  //
  // Теперь держим карту «id → доля видимости» и выбираем
  // максимально видимую. Несколько порогов (threshold) дают
  // наблюдателю достаточно точек для пересчёта.
  // ------------------------------------------------------------
  useEffect(() => {
    if (!isHome) return;

    const sections = navItems
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length === 0) return;

    const ratios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = '';
        let bestRatio = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        // Пустую строку не ставим — иначе подсветка мигает между секциями.
        if (bestId) setObservedSection(bestId);
      },
      {
        threshold: [0, 0.15, 0.3, 0.5, 0.75, 1],
        rootMargin: '-80px 0px -35% 0px',
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  // ------------------------------------------------------------
  // Переход к секции
  // ------------------------------------------------------------
  // Главный баг прежней версии: на /privacy-policy, /terms-of-use и
  // /engineering-iq-privacy секций #about, #services и т.д. просто
  // не существует, поэтому getElementById возвращал null и клик по
  // пункту меню НИЧЕГО не делал.
  //
  // Теперь с не-главной страницы уходим на /#section — Next
  // перейдёт на главную, а браузер доскроллит до якоря
  // (корректно, благодаря scroll-margin-top в globals.css).
  // ------------------------------------------------------------
  const goToSection = useCallback(
    (id) => {
      setMenuOpen(false);

      if (!isHome) {
        router.push(`/#${id}`);
        return;
      }

      const target = document.getElementById(id);
      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [isHome, router]
  );

  const openCommandPalette = () => {
    window.dispatchEvent(new Event('open-command-palette'));
    setMenuOpen(false);
  };

  return (
    <>
      <nav
        className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}
        aria-label="Main navigation"
      >
        <Link href="/" className={styles.logo}>
          Kata<span className={styles.dot}>.</span>
        </Link>

        <button
          type="button"
          className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <span />
          <span />
          <span />
        </button>

        <ul className={styles.navLinks}>
          {navItems.map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => goToSection(id)}
                className={`${styles.navLink} ${activeSection === id ? styles.active : ''}`}
                // Сообщаем скринридеру, какой раздел сейчас открыт.
                aria-current={activeSection === id ? 'true' : undefined}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.navActions}>
          <ThemeToggle />
          <MotionToggle />
          <button
            type="button"
            className={styles.commandBtn}
            onClick={openCommandPalette}
            aria-label="Open quick actions (Command K)"
          >
            <span>Quick</span>
            <span className={styles.commandKey} aria-hidden="true">
              ⌘K
            </span>
          </button>
        </div>
      </nav>

      {/* Мобильное выдвижное меню */}
      <div
        id="mobile-navigation"
        ref={drawerRef}
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}
        // Закрытая шторка уезжает за экран через right: -100%, но её
        // кнопки остаются в DOM и ловят Tab. `inert` полностью
        // исключает её из фокуса и из дерева доступности.
        //
        // Свойство подмешивается только когда меню закрыто, и
        // значением именно true: пустая строка вызывает у React
        // предупреждение «Received an empty string for a boolean
        // attribute», а inert={false} в старых версиях React
        // отрисовывался как inert="false" — то есть включал его.
        {...(menuOpen ? {} : { inert: true })}
      >
        <ul className={styles.drawerLinks}>
          {/* На мобильных тумблеры темы и анимации живут здесь —
              в навбаре для них нет места рядом с бургером. */}
          <li className={styles.drawerTools}>
            <ThemeToggle />
            <MotionToggle />
            <span className={styles.drawerToolsLabel}>Appearance</span>
          </li>
          <li>
            <button
              type="button"
              onClick={openCommandPalette}
              className={styles.drawerLink}
            >
              Quick Actions
            </button>
          </li>
          {navItems.map(([id, label]) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => goToSection(id)}
                className={`${styles.drawerLink} ${activeSection === id ? styles.drawerActive : ''}`}
                aria-current={activeSection === id ? 'true' : undefined}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {menuOpen && (
        <button
          type="button"
          className={styles.overlay}
          onClick={closeMenu}
          aria-label="Close menu"
          tabIndex={-1}
        />
      )}
    </>
  );
}
