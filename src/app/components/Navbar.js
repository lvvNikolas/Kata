'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../styles/Navbar.module.css';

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
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  // Scroll state
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [menuOpen]);

  // Active section via IntersectionObserver
  useEffect(() => {
    const sections = navItems
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.35, rootMargin: '-60px 0px -35% 0px' }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const openCommandPalette = () => {
    window.dispatchEvent(new Event('open-command-palette'));
    setMenuOpen(false);
  };

  return (
    <>
      <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
        <Link href="/" className={styles.logo}>
          Kata<span className={styles.dot}>.</span>
        </Link>

        <button
          type="button"
          className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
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
                onClick={() => scrollTo(id)}
                className={`${styles.navLink} ${activeSection === id ? styles.active : ''}`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className={styles.commandBtn}
          onClick={openCommandPalette}
          aria-label="Open quick actions"
        >
          <span>Quick</span>
          <span className={styles.commandKey}>⌘K</span>
        </button>
      </nav>

      {/* Mobile drawer */}
      <div
        id="mobile-navigation"
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className={styles.drawerLinks}>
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
                onClick={() => scrollTo(id)}
                className={`${styles.drawerLink} ${activeSection === id ? styles.drawerActive : ''}`}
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
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}
    </>
  );
}
