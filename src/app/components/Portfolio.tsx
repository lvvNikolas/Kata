'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FaAndroid, FaApple } from './icons';
import Reveal from './Reveal';
import styles from '../styles/Portfolio.module.css';
import { projects, projectCategories } from '../data/projects';
import { FIRST_YEAR } from '../data/stats';

// ============================================================
// Portfolio — сетка проектов на главной
// ============================================================
// Что изменилось:
//
//  1. Данные переехали в data/projects.js — их теперь используют
//     ещё и страницы кейсов, sitemap и командная палитра.
//  2. Карточка была <div onClick={router.push}> — недоступна с
//     клавиатуры вообще (нельзя ни сфокусировать, ни нажать).
//     Теперь заголовок карточки — настоящая ссылка <Link>, а
//     клик по всей карточке лишь дублирует её для мыши.
//     Это приём «растянутая ссылка»: один якорь для скринридера
//     и всей клавиатуры, большая зона нажатия для мыши.
//  3. Кнопки магазинов остаются отдельными ссылками поверх.
// ============================================================

export default function Portfolio() {
  const [active, setActive] = useState('All');

  const filtered =
    active === 'All' ? projects : projects.filter((project) => project.category === active);

  return (
    <section id="portfolio" className={styles.section}>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <span className={styles.label}>Our Work</span>
            <h2 className={styles.title}>
              Featured <span className={styles.accent}>Projects</span>
            </h2>
            {/* Год берётся из данных, а не вписан строкой. Здесь
                стояло «since 2018», тогда как самый ранний проект
                в списке — 2019: подпись противоречила карточкам,
                которые посетитель видит прямо под ней. */}
            <p className={styles.subtitle}>
              Crafting exceptional mobile experiences since {FIRST_YEAR}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          {/* role="tablist" был бы неверен: это фильтр, а не вкладки.
              aria-pressed корректно описывает кнопку-переключатель. */}
          <div className={styles.filters}>
            {projectCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActive(category)}
                aria-pressed={active === category}
                className={`${styles.filterBtn} ${
                  active === category ? styles.filterActive : ''
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </Reveal>

        <div className={styles.grid}>
          {filtered.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.07}>
              <article className={`${styles.card} ${styles.cardClickable}`}>
                <div className={styles.cardAura} aria-hidden="true" />

                <div className={styles.cardTop} style={{ background: project.gradient }}>
                  <span className={styles.cardIcon} aria-hidden="true">
                    {project.icon}
                  </span>
                  <span className={styles.categoryBadge}>{project.category}</span>
                  <span className={styles.exploreBtn} aria-hidden="true">
                    ↗ Case study
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardName}>
                    {/*
                      Растянутая ссылка: псевдоэлемент ::after в CSS
                      накрывает всю карточку, поэтому кликается любая
                      её часть — но в дереве доступности это одна
                      обычная ссылка с понятным текстом.
                    */}
                    <Link href={`/work/${project.slug}`} className={styles.cardLink}>
                      {project.name}
                    </Link>
                  </h3>

                  <p className={styles.cardDesc}>{project.description}</p>

                  <div className={styles.cardFooter}>
                    <div className={styles.platforms}>
                      {project.platforms.includes('android') && (
                        <FaAndroid className={styles.platformIcon} aria-label="Android" />
                      )}
                      {project.platforms.includes('ios') && (
                        <FaApple className={styles.platformIcon} aria-label="iOS" />
                      )}
                    </div>

                    {/* Ссылки магазинов лежат выше растянутой ссылки
                        по z-index, поэтому перехватывают клик сами —
                        stopPropagation больше не нужен. */}
                    <div className={styles.storeLinks}>
                      {project.appStore && (
                        <a
                          href={project.appStore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.storeBtn}
                        >
                          <FaApple aria-hidden="true" /> App Store
                        </a>
                      )}
                      {project.playStore && (
                        <a
                          href={project.playStore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.storeBtn}
                        >
                          <FaAndroid aria-hidden="true" /> Play
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className={styles.footer}>
          <Link href="/work" className={styles.privacyLink}>
            View all case studies →
          </Link>
        </div>
      </div>
    </section>
  );
}
