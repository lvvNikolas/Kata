// ============================================================
// Тесты эндпоинта заявок
// ============================================================
// Единственный серверный код на сайте и единственный путь, по
// которому приходят деньги: если он молча сломается, заявки
// просто перестанут доходить, и узнать об этом будет неоткуда.
//
// Отдельно проверяются две вещи, которые руками не потрогаешь:
// ловушка для ботов (она обязана отвечать как при успехе, иначе
// бот поймёт, что его отсеяли) и ограничение частоты запросов.
//
// Сеть никуда не уходит: внешние вызовы к Resend и Telegram
// подменяются через фиктивный fetch.
// ============================================================

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/** Собирает POST-запрос с телом JSON и адресом отправителя. */
function makeRequest(body: unknown, ip = '203.0.113.1'): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Vercel кладёт реальный адрес клиента сюда.
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

const validInquiry = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'We would like to discuss an iOS app.',
};

/**
 * Загружает роут заново.
 *
 * Модуль держит счётчик запросов в переменной уровня модуля,
 * поэтому без сброса кеша тесты про частоту влияли бы друг на
 * друга через общий счётчик.
 */
async function loadRoute() {
  vi.resetModules();
  return import('../route');
}

describe('POST /api/contact', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    // Канал доставки по умолчанию — почта через Resend.
    vi.stubEnv('RESEND_API_KEY', 'test-key');
    vi.stubEnv('CONTACT_TO_EMAIL', 'studio@example.com');

    // Внешние запросы не выпускаем наружу: любой fetch считается
    // успешным, если тест не переопределил поведение.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 200 }))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  // ----------------------------------------------------------
  // Валидация
  // ----------------------------------------------------------
  it('принимает корректную заявку', async () => {
    const { POST } = await loadRoute();
    const response = await POST(makeRequest(validInquiry));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('отклоняет тело, которое не является JSON', async () => {
    const { POST } = await loadRoute();
    const broken = new Request('http://localhost/api/contact', {
      method: 'POST',
      body: 'не json',
    });

    expect((await POST(broken)).status).toBe(400);
  });

  it('отклоняет заявку без обязательных полей', async () => {
    const { POST } = await loadRoute();

    for (const missing of ['name', 'email', 'message'] as const) {
      const body: Record<string, string> = { ...validInquiry };
      delete body[missing];

      const response = await POST(makeRequest(body));
      expect(response.status, `без поля ${missing}`).toBe(400);
    }
  });

  it('отклоняет поля из одних пробелов', async () => {
    const { POST } = await loadRoute();
    const response = await POST(makeRequest({ ...validInquiry, name: '   ' }));

    expect(response.status).toBe(400);
  });

  it('отклоняет адрес почты неверного формата', async () => {
    const { POST } = await loadRoute();

    for (const email of ['нет-собаки', 'a@b', 'a@b.', '@example.com', 'a b@c.com']) {
      const response = await POST(makeRequest({ ...validInquiry, email }));
      expect(response.status, `адрес «${email}»`).toBe(400);
    }
  });

  it('не падает, когда тело — не объект', async () => {
    const { POST } = await loadRoute();
    // JSON.parse вернёт строку или null, а не запись с полями.
    expect((await POST(makeRequest('строка'))).status).toBe(400);
    expect((await POST(makeRequest(null))).status).toBe(400);
  });

  // ----------------------------------------------------------
  // Ловушка для ботов
  // ----------------------------------------------------------
  it('тихо отбрасывает заявку с заполненным скрытым полем', async () => {
    const { POST } = await loadRoute();
    const response = await POST(
      makeRequest({ ...validInquiry, company: 'Спам-контора' })
    );

    // Отвечаем как при успехе: бот не должен понять, что его
    // отсеяли, иначе начнёт подбирать обход.
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });

    // Но письмо при этом НЕ уходит — это и есть смысл ловушки.
    expect(fetch).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------------
  // Ограничение частоты
  // ----------------------------------------------------------
  it('пропускает три заявки подряд и блокирует четвёртую', async () => {
    const { POST } = await loadRoute();
    const ip = '198.51.100.7';

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      const response = await POST(makeRequest(validInquiry, ip));
      expect(response.status, `попытка ${attempt}`).toBe(200);
    }

    const blocked = await POST(makeRequest(validInquiry, ip));
    expect(blocked.status).toBe(429);
  });

  it('считает частоту отдельно для каждого адреса', async () => {
    const { POST } = await loadRoute();

    for (let i = 0; i < 3; i += 1) {
      await POST(makeRequest(validInquiry, '198.51.100.8'));
    }

    // Другой человек из другой сети не должен страдать.
    const other = await POST(makeRequest(validInquiry, '198.51.100.9'));
    expect(other.status).toBe(200);
  });

  it('не считает ограничение до прохождения валидации', async () => {
    // Иначе четыре опечатки в адресе почты заблокировали бы
    // человеку возможность отправить форму на целую минуту.
    const { POST } = await loadRoute();
    const ip = '198.51.100.10';

    for (let i = 0; i < 5; i += 1) {
      await POST(makeRequest({ ...validInquiry, email: 'кривой' }, ip));
    }

    const valid = await POST(makeRequest(validInquiry, ip));
    expect(valid.status).toBe(200);
  });

  // ----------------------------------------------------------
  // Каналы доставки
  // ----------------------------------------------------------
  it('отвечает 503, когда не настроен ни один канал', async () => {
    vi.unstubAllEnvs();
    const { POST } = await loadRoute();

    const response = await POST(makeRequest(validInquiry));

    // Форма по этому коду покажет запасной путь — написать на
    // почту напрямую, — вместо ложного «Отправлено!».
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: 'not-configured' });
  });

  it('считает отправку успешной, если сработал хотя бы один канал', async () => {
    vi.stubEnv('TELEGRAM_BOT_TOKEN', 'token');
    vi.stubEnv('TELEGRAM_CHAT_ID', '42');

    // Почта падает, Telegram отвечает успехом.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL | Request) => {
        const href = String(url);
        return href.includes('resend')
          ? new Response('{}', { status: 500 })
          : new Response('{}', { status: 200 });
      })
    );

    const { POST } = await loadRoute();
    expect((await POST(makeRequest(validInquiry))).status).toBe(200);
  });

  it('отвечает 502, когда все настроенные каналы отказали', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('{}', { status: 500 }))
    );

    const { POST } = await loadRoute();
    const response = await POST(makeRequest(validInquiry));

    expect(response.status).toBe(502);
  });

  it('не роняет запрос, если сеть недоступна', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      })
    );

    const { POST } = await loadRoute();
    const response = await POST(makeRequest(validInquiry));

    expect(response.status).toBe(502);
  });

  it('обрезает чрезмерно длинные поля вместо отказа', async () => {
    const { POST } = await loadRoute();
    const huge = 'а'.repeat(50_000);

    const response = await POST(makeRequest({ ...validInquiry, message: huge }));
    expect(response.status).toBe(200);

    // В письмо ушло не больше предела в 5000 символов.
    const call = vi.mocked(fetch).mock.calls[0];
    const body = String((call?.[1] as RequestInit | undefined)?.body ?? '');
    expect(body.length).toBeLessThan(20_000);
  });

  it('подставляет адрес отправителя в reply_to', async () => {
    // Чтобы на заявку можно было ответить прямо из почты,
    // не копируя адрес руками.
    const { POST } = await loadRoute();
    await POST(makeRequest(validInquiry));

    const call = vi.mocked(fetch).mock.calls[0];
    const payload = JSON.parse(String((call?.[1] as RequestInit).body));
    expect(payload.reply_to).toBe(validInquiry.email);
  });
});
