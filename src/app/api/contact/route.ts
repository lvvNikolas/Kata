// ============================================================
// /api/contact — приём заявок с формы
// ============================================================
// ЗАЧЕМ ЭТО ПОЯВИЛОСЬ:
//
// Раньше форма работала так: если не задан FORMSPREE_ID, она
// собирала mailto:-ссылку и открывала почтовый клиент. У большой
// части посетителей (особенно на десктопе с веб-почтой) клиент не
// настроен — заявка просто терялась. Плюс в mailto есть предел
// длины URL: длинное сообщение обрезалось молча.
//
// Теперь заявка уходит на сервер и дальше:
//   - письмом через Resend (если задан RESEND_API_KEY);
//   - сообщением в Telegram (если заданы TELEGRAM_*).
// Оба канала опциональны и независимы.
//
// ------------------------------------------------------------
// ПЕРЕМЕННЫЕ ОКРУЖЕНИЯ (задаются в настройках проекта Vercel)
// ------------------------------------------------------------
//   RESEND_API_KEY      — ключ с resend.com
//   CONTACT_TO_EMAIL    — куда слать заявки
//   CONTACT_FROM_EMAIL  — от кого (домен должен быть подтверждён в Resend)
//   TELEGRAM_BOT_TOKEN  — токен бота от @BotFather (необязательно)
//   TELEGRAM_CHAT_ID    — куда бот пишет (необязательно)
//
// Пока ничего не задано, эндпоинт отвечает 503, а форма на сайте
// сама предложит написать напрямую на почту.
// ============================================================

const MAX_FIELD_LENGTH = 5000;

// ------------------------------------------------------------
// Типы
// ------------------------------------------------------------
/** Проверенная заявка: все поля — непустые строки. */
type Inquiry = {
  name: string;
  email: string;
  message: string;
};

/**
 * Что вернул канал доставки.
 *
 * `attempted: false` означает «канал не настроен» — это не
 * ошибка, а штатное состояние: оба канала опциональны. Различать
 * «не пытались» и «пытались, но не вышло» обязательно, иначе
 * форма не поймёт, показывать ошибку или запасной путь.
 */
type DeliveryResult = {
  attempted: boolean;
  ok: boolean;
};

// ------------------------------------------------------------
// Простейшее ограничение частоты запросов
// ------------------------------------------------------------
// Хранится в памяти процесса. На serverless это значит «на один
// живой экземпляр функции», то есть от распределённой атаки не
// спасёт — но отсекает самый частый случай: один скрипт, который
// долбит форму в цикле. Полноценный лимит потребовал бы внешнего
// хранилища (Upstash Redis и т.п.).
// ------------------------------------------------------------
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 3;
// IP → метки времени его последних запросов.
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) ?? []).filter(
    (time: number) => now - time < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestLog.set(ip, timestamps);
    return true;
  }

  timestamps.push(now);
  requestLog.set(ip, timestamps);

  // Не даём Map расти бесконечно на долгоживущем экземпляре.
  if (requestLog.size > 5000) requestLog.clear();

  return false;
}

/** Достаточная проверка формата почты: подробнее проверит доставка. */
function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/**
 * Обрезает и приводит поле к строке — защита от гигантских тел
 * запроса. Принимает unknown, потому что тело запроса приходит
 * из сети: доверять его форме нельзя, и именно эта функция
 * превращает «что угодно» в строку.
 */
function sanitize(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, MAX_FIELD_LENGTH) : '';
}

async function sendEmail({ name, email, message }: Inquiry): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { attempted: false, ok: false };

  const to = process.env.CONTACT_TO_EMAIL || 'lvvkatatech@gmail.com';
  const from = process.env.CONTACT_FROM_EMAIL || 'Kata Website <onboarding@resend.dev>';

  // Обращаемся к REST API напрямую, чтобы не тянуть SDK:
  // одна зависимость меньше и на холодный старт быстрее.
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      // Отвечать на письмо можно прямо клиенту, не копируя адрес руками.
      reply_to: email,
      subject: `New project inquiry from ${name}`,
      text: [
        `Name:  ${name}`,
        `Email: ${email}`,
        '',
        'Message:',
        message,
      ].join('\n'),
    }),
  });

  return { attempted: true, ok: response.ok };
}

async function sendTelegram({ name, email, message }: Inquiry): Promise<DeliveryResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { attempted: false, ok: false };

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      // Без parse_mode: пользовательский текст не должен
      // интерпретироваться как разметка.
      text: `New inquiry\n\nName: ${name}\nEmail: ${email}\n\n${message}`,
      disable_web_page_preview: true,
    }),
  });

  return { attempted: true, ok: response.ok };
}

export async function POST(request: Request): Promise<Response> {
  // Тело запроса приходит из сети, поэтому тип — unknown, а не
  // готовая структура: единственный способ достать из него поля
  // безопасно — пропустить каждое через sanitize ниже.
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  // После JSON.parse значение может быть не объектом вовсе
  // (строка, число, null). Приводим к записи с unknown-значениями:
  // обращение к любому полю останется типобезопасным.
  const fields: Record<string, unknown> =
    typeof payload === 'object' && payload !== null
      ? (payload as Record<string, unknown>)
      : {};

  // ----------------------------------------------------------
  // Ловушка для ботов (honeypot)
  // ----------------------------------------------------------
  // В форме есть поле, скрытое от людей средствами CSS. Человек
  // его не видит и не заполнит, а автозаполнялка спам-бота —
  // почти всегда заполнит. Отвечаем как при успехе, чтобы бот не
  // понял, что его отсеяли, и не начал подбирать обход.
  // ----------------------------------------------------------
  if (sanitize(fields.company)) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const name = sanitize(fields.name);
  const email = sanitize(fields.email);
  const message = sanitize(fields.message);

  if (!name || !email || !message) {
    return Response.json({ error: 'All fields are required.' }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  // Vercel кладёт реальный IP клиента в x-forwarded-for.
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  if (isRateLimited(ip)) {
    return Response.json(
      { error: 'Too many messages. Please try again in a minute.' },
      { status: 429 }
    );
  }

  try {
    // Каналы независимы: падение Telegram не должно ронять письмо.
    const [emailResult, telegramResult] = await Promise.all([
      sendEmail({ name, email, message }),
      sendTelegram({ name, email, message }),
    ]);

    // Ни один канал не настроен — честно говорим об этом, чтобы
    // форма показала запасной вариант вместо ложного «Отправлено!».
    if (!emailResult.attempted && !telegramResult.attempted) {
      console.warn(
        '[contact] Заявка получена, но ни один канал доставки не настроен. ' +
          'Задай RESEND_API_KEY или TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID.'
      );
      return Response.json({ error: 'not-configured' }, { status: 503 });
    }

    // Успех, если сработал хотя бы один канал.
    if (emailResult.ok || telegramResult.ok) {
      return Response.json({ ok: true }, { status: 200 });
    }

    console.error('[contact] Все настроенные каналы доставки вернули ошибку', {
      email: emailResult,
      telegram: telegramResult,
    });
    return Response.json({ error: 'delivery-failed' }, { status: 502 });
  } catch (error) {
    console.error('[contact] Необработанная ошибка при отправке', error);
    return Response.json({ error: 'delivery-failed' }, { status: 502 });
  }
}
