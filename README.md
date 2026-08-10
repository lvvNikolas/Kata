# Kata — сайт студии мобильной разработки

Next.js (App Router) + React. Деплой на Vercel.

## Запуск

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # продовая сборка
npm start            # запуск собранного проекта
```

> Раньше проект собирался в статический экспорт (`output: 'export'`)
> и выкладывался на GitHub Pages. Сейчас это обычный Next-проект на
> Vercel — почему, подробно расписано в комментарии в `next.config.mjs`.
> Коротко: экспорт терял статус-коды у обработчиков `.well-known`
> и не давал принимать заявки с формы на сервере.

## Настройка

Скопируй `.env.example` в `.env.local` и заполни нужное.
Всё опционально — сайт работает и без переменных, просто часть
возможностей будет выключена:

| Что не настроено | Что происходит |
|---|---|
| `RESEND_API_KEY` / `TELEGRAM_*` | Форма отвечает «не подключено» и предлагает написать на почту |
| `NEXT_PUBLIC_BOOKING_URL` | Блок «Book a discovery call» не показывается |
| `APPLE_APP_IDS` | `/.well-known/apple-app-site-association` отдаёт 404 |

## Структура

```
src/app/
  data/          Контент: проекты, FAQ, команда. Правится без кода.
  components/    UI-компоненты
  hooks/         useOverlay — модалки: скролл-лок, Escape, focus trap
  utils/         overlay (стек слоёв), fuzzy (поиск), confetti
  styles/        CSS-модули
  work/          Кейсы: /work и /work/[slug]
  api/contact/   Приём заявок с формы
scripts/
  generate-icons.mjs   Генерация PNG-иконок из favicon.svg
```

### Где что править

- **Проекты и кейсы** — `src/app/data/projects.js`.
  Новый проект автоматически появится в портфолио, в `/work`,
  в sitemap и в поиске по ⌘K. Руками больше нигде добавлять не нужно.
- **Вопросы FAQ** — `src/app/data/faqs.js`. Оттуда же берётся
  разметка FAQPage для Google.
- **Команда** — `src/app/data/team.js`. На сайт попадают только
  записи с `verified: true` (см. комментарий в файле).
- **Контакты, ссылки, телефон** — `src/app/siteConfig.js`.
- **Цены калькулятора** — константы в начале
  `src/app/components/Estimator.js`.

### Иконки

```bash
npm run icons   # перегенерировать PNG из public/favicon.svg
```

Нужно только если поменялся логотип. PNG обязательны: iOS не
понимает SVG для иконки на домашнем экране, а Chrome не считает
сайт устанавливаемым без растровых 192×192 и 512×512.

## Что требует внимания перед публикацией

- `src/app/data/team.js` — заглушки вместо реальных сотрудников
  (`verified: false`), сейчас скрыты.
- `src/app/components/Testimonials.js` — отзывы не подтверждены
  клиентами, под блоком стоит обязательная оговорка.
- `src/app/data/projects.js` — ссылки на магазины ведут в поиск,
  а не на конкретные приложения; поля `results` пустые.
