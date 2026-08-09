// ============================================================
// .well-known/apple-developer-merchantid-domain-association
// ============================================================
// Этот файл нужен для верификации домена в Apple Pay.
//
// Зачем:
//   Если в приложении будешь принимать платежи через Apple Pay,
//   Apple должна убедиться что ты владеешь доменом сайта.
//   Для этого они проверяют наличие этого файла по адресу:
//   https://твой-домен.com/.well-known/apple-developer-merchantid-domain-association
//
// КАК НАСТРОИТЬ:
//   1. Зайди в Apple Developer Console → Certificates → Merchant IDs
//   2. Создай или открой свой Merchant ID
//   3. В разделе Apple Pay on the Web → Domain Verification
//   4. Добавь свой домен
//   5. Скачай файл верификации который они дадут
//   6. Скопируй содержимое файла и вставь в переменную ниже
//      вместо 'PASTE_APPLE_MERCHANT_DOMAIN_ASSOCIATION_CONTENT_HERE'
//
// ВАЖНО: Если Apple Pay не планируется — этот файл можно игнорировать.
// ============================================================

const APPLE_MERCHANT_DOMAIN_ASSOCIATION =
  process.env.APPLE_MERCHANT_DOMAIN_ASSOCIATION?.trim() || '';

export const dynamic = 'force-static';

// GET handler — Apple обращается по GET запросу к этому URL
export function GET() {
  if (!APPLE_MERCHANT_DOMAIN_ASSOCIATION) {
    return new Response('Apple merchant domain association is not configured.', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(APPLE_MERCHANT_DOMAIN_ASSOCIATION, {
    status: 200,
    headers: {
      // Apple ожидает plain text ответ
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
