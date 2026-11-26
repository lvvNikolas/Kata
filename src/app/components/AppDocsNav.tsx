// ============================================================
// AppDocsNav.tsx — перекрёстная навигация по страницам приложения
// ============================================================
// У каждого приложения студии есть набор обязательных для сторов
// страниц: политика конфиденциальности, поддержка и удаление
// данных. Apple и Google проверяют их вручную, и ревьюер приходит
// на одну страницу, а не на сайт целиком — поэтому с любой из них
// должны быть доступны две остальные.
//
// Почему отдельный компонент, а не три копии разметки: набор
// страниц будет расти (у следующего приложения — те же три
// ссылки), и ссылка, забытая в одной из копий, даёт ревьюеру
// тупик. Здесь она забыться не может: список строится из одного
// массива, а текущая страница из него просто исключается.
//
// Компонент серверный — никакого клиентского JavaScript на
// юридические страницы он не добавляет.
// ============================================================

import Link from 'next/link';
import type { Route } from 'next';
import styles from '../styles/Legal.module.css';

/**
 * Одна страница из набора.
 *
 * `href` типизирован как Route: Next проверяет его по списку
 * существующих роутов (typedRoutes в next.config.mjs), поэтому
 * опечатка в адресе станет ошибкой сборки, а не живой ссылкой
 * на 404 в документе, который открывает ревьюер.
 */
type DocsPage = {
  href: Route;
  label: string;
};

/**
 * Страницы Old School Repbook.
 *
 * Порядок осознанный: сначала политика (её спрашивают оба стора),
 * затем удаление данных (требование Google Play), затем поддержка.
 */
const OLD_SCHOOL_REPBOOK_PAGES: DocsPage[] = [
  { href: '/old-school-repbook-privacy', label: 'Privacy policy' },
  { href: '/old-school-repbook-delete-account', label: 'Deleting your data' },
  { href: '/old-school-repbook-support', label: 'Support' },
];

type AppDocsNavProps = {
  /**
   * Адрес страницы, на которой компонент отрисован. Нужен, чтобы
   * исключить ссылку на саму себя: ссылка «вы уже здесь» только
   * сбивает с толку.
   */
  current: Route;
};

export default function AppDocsNav({ current }: AppDocsNavProps) {
  const others = OLD_SCHOOL_REPBOOK_PAGES.filter((page) => page.href !== current);

  return (
    // nav с подписью: на странице может быть несколько групп
    // ссылок, и скринридер должен различать их по названию.
    <nav className={styles.section} aria-label="Old School Repbook documents">
      <h2 className={styles.subtitle}>Other pages for this app</h2>
      <ul className={styles.list}>
        {others.map((page) => (
          <li key={page.href} className={styles.listItem}>
            <Link href={page.href} className={styles.link}>
              {page.label}
            </Link>
          </li>
        ))}
        <li className={styles.listItem}>
          {/* Корень сайта: он же Support URL студии и единственная
              страница, с которой можно дойти до остального. */}
          <Link href="/" className={styles.link}>
            Kata — developer home page
          </Link>
        </li>
      </ul>
    </nav>
  );
}
