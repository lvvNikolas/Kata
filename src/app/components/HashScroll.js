'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// ============================================================
// HashScroll — доводит страницу до якоря из адреса
// ============================================================
// ЗАЧЕМ:
//
// Открытие адреса вида /#team не доскролливало до секции.
// Браузер пытается найти элемент сразу после разбора HTML, но
// к этому моменту:
//   - React ещё не закончил гидрацию;
//   - блоки Reveal стоят с opacity: 0 и сдвигом по Y, поэтому
//     реальная высота страницы ещё меняется;
//   - шрифты и изображения продолжают догружаться.
// В итоге браузер либо не находит цель, либо прыгает по старым
// координатам, а после раскладки оказывается совсем не там.
//
// Это ломало сразу два сценария: переход «Navbar → раздел» с
// юридических страниц и команду перехода из палитры (⌘K),
// потому что оба уводят на /#section.
//
// Компонент ждёт, пока раскладка устоится, и доводит страницу
// до нужного места сам.
// ============================================================

export default function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const scrollToHash = () => {
      const { hash } = window.location;
      if (!hash || hash.length < 2) return;

      // Идентификатор может содержать не-ASCII символы.
      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    };

    // Два кадра ожидания: за первый React завершает гидрацию,
    // за второй браузер успевает пересчитать раскладку.
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(scrollToHash);
    });

    // Переход по ссылке на тот же документ меняет только хеш —
    // React в этом случае ничего не перерисовывает, поэтому
    // слушаем событие браузера напрямую.
    window.addEventListener('hashchange', scrollToHash);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', scrollToHash);
    };
    // pathname в зависимостях: при переходе с /privacy-policy на
    // /#contact меняется путь, и якорь нужно отработать заново.
  }, [pathname]);

  return null;
}
