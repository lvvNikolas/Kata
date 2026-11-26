import type { Route } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaAndroid, FaApple } from '../../components/icons';
import PhoneMockup from '../../components/PhoneMockup';
import { getProjectBySlug, projects } from '../../data/projects';
import { COMPANY_NAME, SITE_URL } from '../../siteConfig';
import styles from '../../styles/CaseStudy.module.css';
import type { CSSVarStyle } from '../../types/css';

// ============================================================
// /work/[slug] — страница кейса
// ============================================================
// Раньше портфолио было набором плиток без глубины: посмотреть
// на проект подробнее было негде. Теперь у каждого проекта есть
// своя индексируемая страница с разбором задачи и решения.
//
// Страницы полностью статические: generateStaticParams отдаёт
// Next список слагов на этапе сборки, и каждый кейс превращается
// в обычный HTML-файл — быстрый и дружелюбный к поисковикам.
// ============================================================

/**
 * Список всех слагов для пререндера на билде.
 * Без этого динамический сегмент [slug] не смог бы стать статикой.
 */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

/**
 * Мета-теги под каждый кейс отдельно: свой title, описание и
 * канонический URL. Раньше все страницы делили один общий title.
 *
 * `params` в Next 15+ — промис, поэтому функция асинхронная.
 *
 * Тип PageProps Next генерирует сам из дерева роутов: параметр
 * slug берётся из имени сегмента [slug], а не описывается руками.
 */
export async function generateMetadata({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return { title: 'Case study not found' };
  }

  // Имя компании сюда не добавляем: его подставляет шаблон
  // title.template из layout.js («%s | Kata»). Иначе в заголовке
  // вкладки получалось «… | Kata | Kata».
  const title = `${project.name} — Case Study`;

  return {
    title,
    description: project.overview,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      // В соцсетях шаблон не применяется, поэтому название
      // компании дописываем здесь явно.
      title: `${title} | ${COMPANY_NAME}`,
      description: project.overview,
      url: `${SITE_URL}/work/${project.slug}`,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${COMPANY_NAME}`,
      description: project.overview,
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  // Неизвестный слаг — отдаём 404, а не пустую страницу.
  if (!project) notFound();

  // ------------------------------------------------------------
  // Structured data
  // ------------------------------------------------------------
  // SoftwareApplication описывает само приложение, BreadcrumbList —
  // путь Home → Work → проект. Google рисует эти «хлебные крошки»
  // прямо в выдаче вместо голого URL.
  // ------------------------------------------------------------
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: project.name,
        description: project.overview,
        applicationCategory: project.category,
        operatingSystem: project.platforms
          .map((platform) => (platform === 'ios' ? 'iOS' : 'Android'))
          .join(', '),
        author: {
          '@type': 'Organization',
          name: COMPANY_NAME,
          url: SITE_URL,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/work` },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.name,
            item: `${SITE_URL}/work/${project.slug}`,
          },
        ],
      },
    ],
  };

  // ------------------------------------------------------------
  // Следующий проект для навигации внизу страницы
  // ------------------------------------------------------------
  // Список замкнут в кольцо: с последнего кейса переходим на
  // первый. at() честно отдаёт undefined при выходе за границы,
  // и ссылка ниже рисуется только когда сосед действительно есть.
  // ------------------------------------------------------------
  const currentIndex = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects.at((currentIndex + 1) % projects.length);

  return (
    <article className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ---------- Шапка кейса ---------- */}
      <header
        className={styles.hero}
        style={{ '--accent': project.accent } as CSSVarStyle}
      >
        <div className={styles.heroGlow} aria-hidden="true" />

        <div className={styles.heroInner}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/work">Work</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{project.name}</span>
          </nav>

          {/* ----------------------------------------------------
              Две колонки: разбор слева, экран приложения справа
              ----------------------------------------------------
              Страница кейса была сплошным текстом — у студии
              мобильной разработки ни одного изображения продукта,
              о котором идёт речь. Теперь рядом с описанием стоит
              тот же стилизованный макет, что и в герое главной,
              с экраном именно этого приложения.

              На узких экранах колонки схлопываются в одну и макет
              уходит вниз — см. медиазапрос в CaseStudy.module.css.
          ---------------------------------------------------- */}
          <div className={styles.heroLayout}>
            <div className={styles.heroCopy}>
          <div className={styles.heroTop}>
            <span className={styles.heroIcon} style={{ background: project.gradient }}>
              {project.icon}
            </span>
            <div>
              <p className={styles.heroCategory}>{project.category}</p>
              <h1 className={styles.heroTitle}>{project.name}</h1>
            </div>
          </div>

          <p className={styles.heroOverview}>{project.overview}</p>

          <dl className={styles.metaGrid}>
            <div className={styles.metaItem}>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Our role</dt>
              <dd>{project.role.join(', ')}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Platforms</dt>
              <dd className={styles.platformList}>
                {project.platforms.includes('ios') && (
                  <span>
                    <FaApple aria-hidden="true" /> iOS
                  </span>
                )}
                {project.platforms.includes('android') && (
                  <span>
                    <FaAndroid aria-hidden="true" /> Android
                  </span>
                )}
              </dd>
            </div>
            <div className={styles.metaItem}>
              <dt>Stack</dt>
              <dd>{project.stack.join(', ')}</dd>
            </div>
          </dl>

          <div className={styles.heroActions}>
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
                <FaAndroid aria-hidden="true" /> Google Play
              </a>
            )}
            {project.privacyPath && (
              // Путь задан строкой в data/projects, поэтому по
              // списку роутов не проверяется — приводим к Route.
              <Link
                href={project.privacyPath as Route}
                className={styles.ghostBtn}
              >
                Privacy policy
              </Link>
            )}
              </div>
            </div>

            {/* Макет приложения. Компонент серверный, поэтому
                клиентского JavaScript сюда не добавляет. */}
            <div className={styles.heroVisual}>
              <PhoneMockup project={project} />
            </div>
          </div>
        </div>
      </header>

      {/* ---------- Разбор задачи ---------- */}
      <div className={styles.body}>
        <section className={styles.block}>
          <h2 className={styles.blockTitle}>The challenge</h2>
          <p className={styles.blockText}>{project.challenge}</p>
        </section>

        <section className={styles.block}>
          <h2 className={styles.blockTitle}>What we built</h2>
          <p className={styles.blockText}>{project.solution}</p>
        </section>

        {/*
          Блок результатов появится, только когда в data/projects.js
          будут заполнены реальные метрики. Придумывать цифры нельзя:
          это публичные заявления о работе с клиентами.
        */}
        {project.results.length > 0 && (
          <section className={styles.block}>
            <h2 className={styles.blockTitle}>Results</h2>
            <div className={styles.resultsGrid}>
              {project.results.map((result) => (
                <div key={result.label} className={styles.resultCard}>
                  <strong className={styles.resultValue}>{result.value}</strong>
                  <span className={styles.resultLabel}>{result.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Призыв к действию ---------- */}
        <section className={styles.cta}>
          <h2 className={styles.ctaTitle}>Building something similar?</h2>
          <p className={styles.ctaText}>
            Tell us about the product and we&apos;ll come back with a scope and a
            realistic timeline.
          </p>
          <Link href="/#contact" className={styles.ctaBtn}>
            Start a project
          </Link>
        </section>

        <nav className={styles.pager} aria-label="More case studies">
          <Link href="/work" className={styles.pagerLink}>
            ← All case studies
          </Link>
          {nextProject && (
            // href собирается из переменной, поэтому проверить его
            // по списку роутов на этапе компиляции нельзя — отсюда
            // `as Route`. Сам слаг приходит из data/projects, где
            // перечислены ровно те страницы, что существуют.
            <Link
              href={`/work/${nextProject.slug}` as Route}
              className={styles.pagerLink}
            >
              {nextProject.name} →
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
