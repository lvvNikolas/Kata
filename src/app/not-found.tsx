import Link from 'next/link';
import styles from './styles/NotFound.module.css';

// ============================================================
// 404 — страница не найдена
// ============================================================
// Своих метаданных у страницы не было, поэтому во вкладке
// висел общий заголовок сайта: по списку вкладок невозможно
// отличить ошибку от нормальной страницы, да и в истории
// браузера такие записи выглядят одинаково.
//
// robots здесь важнее названия: без запрета поисковик может
// проиндексировать битые адреса как обычные страницы. Статус
// 404 Next отдаёт и так, но явная директива снимает вопрос
// для роботов, которые на код ответа смотрят не всегда.
// ============================================================
export const metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.glow} />
      <div className={styles.content}>
        <span className={styles.code}>404</span>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.subtitle}>
          Looks like this page doesn&apos;t exist yet.
          <br />
          Let&apos;s get you back on track.
        </p>
        <Link href="/" className={styles.btn}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
