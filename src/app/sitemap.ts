import { SITE_URL } from './siteConfig';
import { projects } from './data/projects';

// ============================================================
// sitemap.js — Автоматическая генерация sitemap.xml
// ============================================================
// Next App Router сам создаёт /sitemap.xml из того, что вернёт
// эта функция.
//
// Зачем нужен sitemap:
//   - Говорит Google, какие страницы существуют на сайте
//   - Ускоряет индексацию новых страниц
//   - Помогает поисковикам понять структуру сайта
//
// ВАЖНО: страницы кейсов больше не нужно добавлять сюда руками.
// Список строится из data/projects.js — того же массива, из
// которого генерируются сами страницы. Раньше при добавлении
// проекта о sitemap легко было забыть, и страница месяцами
// оставалась вне индекса.
//
// Проверить результат: /sitemap.xml
// ============================================================

const LAST_MODIFIED = new Date('2026-08-10');

export const dynamic = 'force-static';

export default function sitemap() {
  // Страницы кейсов — по одной на каждый проект.
  const caseStudies = projects.map((project) => ({
    url: `${SITE_URL}/work/${project.slug}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    {
      // Главная страница — самый высокий приоритет (1.0)
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      // Витрина кейсов — вторая по важности после главной
      url: `${SITE_URL}/work`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...caseStudies,
    {
      // Политика конфиденциальности
      // Обязательна для Google Play и Apple App Store
      url: `${SITE_URL}/privacy-policy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      // Условия использования
      // Обязательны для Google Play и Apple App Store
      url: `${SITE_URL}/terms-of-use`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/engineering-iq-privacy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    // ----------------------------------------------------------
    // Страницы Old School Repbook
    // ----------------------------------------------------------
    // Три обязательных для сторов документа. В sitemap они нужны
    // не ради трафика — их приоритет низкий, — а чтобы адреса
    // были заявлены сайтом. Тогда переиндексация после правки
    // политики не зависит от того, когда робот сам дойдёт до
    // страницы, на которую нет ни одной внутренней ссылки
    // (support и delete-account связаны только между собой).
    // ----------------------------------------------------------
    {
      url: `${SITE_URL}/old-school-repbook-privacy`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/old-school-repbook-delete-account`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/old-school-repbook-support`,
      lastModified: LAST_MODIFIED,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];
}
