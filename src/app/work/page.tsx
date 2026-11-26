import Link from 'next/link';
import { FaAndroid, FaApple } from '../components/icons';
import { projects } from '../data/projects';
import { COMPANY_NAME, SITE_URL } from '../siteConfig';
import styles from '../styles/Work.module.css';

// ============================================================
// /work — индекс всех кейсов
// ============================================================
// Отдельная страница-витрина, на которую можно вести рекламу и
// давать ссылку в переписке, не отправляя человека скроллить
// главную до секции портфолио.
// ============================================================

export const metadata = {
  // Без названия компании — его добавит title.template из layout.js.
  title: 'Case Studies',
  description:
    'Mobile products we designed and shipped: health, education and utility apps for iOS and Android.',
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    title: `Case Studies — ${COMPANY_NAME}`,
    description:
      'Mobile products we designed and shipped: health, education and utility apps for iOS and Android.',
    url: `${SITE_URL}/work`,
    type: 'website',
  },
};

// Разметка списка для поисковика: явно перечисляем все кейсы,
// чтобы Google быстрее их обнаружил и связал между собой.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: `Case Studies — ${COMPANY_NAME}`,
  url: `${SITE_URL}/work`,
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: project.name,
      url: `${SITE_URL}/work/${project.slug}`,
    })),
  },
};

export default function WorkIndexPage() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className={styles.header}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Work</span>
        </nav>
        <h1 className={styles.title}>
          Case <span className={styles.accent}>studies</span>
        </h1>
        <p className={styles.subtitle}>
          Every project below shipped to the App Store, Google Play, or both.
        </p>
      </header>

      <ul className={styles.list}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/work/${project.slug}`} className={styles.row}>
              <span
                className={styles.rowIcon}
                style={{ background: project.gradient }}
                aria-hidden="true"
              >
                {project.icon}
              </span>

              <span className={styles.rowBody}>
                <span className={styles.rowTop}>
                  <strong className={styles.rowName}>{project.name}</strong>
                  <span className={styles.rowYear}>{project.year}</span>
                </span>
                <span className={styles.rowDesc}>{project.description}</span>
                <span className={styles.rowMeta}>
                  <span className={styles.rowCategory}>{project.category}</span>
                  <span className={styles.rowPlatforms}>
                    {project.platforms.includes('ios') && <FaApple aria-label="iOS" />}
                    {project.platforms.includes('android') && (
                      <FaAndroid aria-label="Android" />
                    )}
                  </span>
                </span>
              </span>

              <span className={styles.rowArrow} aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <Link href="/#contact" className={styles.cta}>
          Start a project
        </Link>
      </div>
    </div>
  );
}
