// ============================================================
// scripts/generate-icons.mjs — генератор растровых иконок
// ============================================================
// ЗАЧЕМ:
//
// В проекте была ровно одна иконка — public/favicon.svg. Из-за
// этого ломались две вещи:
//
//   1. apple-touch-icon. iOS не поддерживает SVG для иконки на
//      домашнем экране: вместо логотипа туда попадал скриншот
//      страницы. Нужен PNG 180×180.
//   2. Установка PWA. Chrome не считает сайт устанавливаемым,
//      пока в манифесте нет растровых иконок 192×192 и 512×512.
//
// Скрипт рисует тот же знак «K», что и favicon.svg, и сохраняет
// его в PNG нужных размеров. Используется ImageResponse из
// пакета next/og — он уже есть в зависимостях Next, ставить
// ничего дополнительно не нужно.
//
// ЗАПУСК:  node scripts/generate-icons.mjs
// Повторять нужно только если поменялся логотип.
// ============================================================

import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
// Импортируем по прямому пути к файлу, а не как 'next/og':
// карта exports в package.json пакета next не открывает этот
// подпуть обычному Node вне сборки Next.
const { ImageResponse } = await import('next/og.js').catch(() =>
  import('../node_modules/next/og.js')
);

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = join(projectRoot, 'public');

// Размеры, которые реально нужны:
//   180 — apple-touch-icon для iOS
//   192 / 512 — минимальный набор для установки PWA
//   32 — классический favicon для старых браузеров
const SIZES = [
  { size: 32, name: 'icon-32.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'icon-192.png' },
  { size: 512, name: 'icon-512.png' },
];

// Читаем фирменный знак один раз и передаём его как data-URI.
// Так PNG получается пиксель-в-пиксель тем же логотипом, что и
// favicon.svg, — не приблизительной копией на системном шрифте
// (буква «K» из шрифта выходила заметно тоньше фирменной).
const faviconSvg = await readFile(join(projectRoot, 'public', 'favicon.svg'), 'utf8');
const faviconDataUri = `data:image/svg+xml;base64,${Buffer.from(faviconSvg).toString('base64')}`;

/**
 * Разметка иконки: SVG-логотип, растянутый на весь холст.
 * Скруглённые углы и фон уже нарисованы внутри самого SVG.
 */
function IconMarkup({ size }) {
  return {
    type: 'div',
    props: {
      style: {
        width: size,
        height: size,
        display: 'flex',
      },
      children: {
        type: 'img',
        props: {
          src: faviconDataUri,
          width: size,
          height: size,
        },
      },
    },
  };
}

async function generate() {
  await mkdir(outputDir, { recursive: true });

  for (const { size, name } of SIZES) {
    const response = new ImageResponse(IconMarkup({ size }), {
      width: size,
      height: size,
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    await writeFile(join(outputDir, name), buffer);

    console.log(`  ✓ ${name} (${size}×${size}, ${(buffer.length / 1024).toFixed(1)} KB)`);
  }

  console.log('\nIcons written to public/');
}

generate().catch((error) => {
  console.error('Icon generation failed:', error);
  process.exit(1);
});
