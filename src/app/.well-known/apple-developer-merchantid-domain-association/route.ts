// ============================================================
// .well-known/apple-developer-merchantid-domain-association
// ============================================================
// Файл верификации домена для Apple Pay.
//
// КАК НАСТРОИТЬ:
//   1. Apple Developer Console → Certificates → Merchant IDs
//   2. Открой свой Merchant ID
//   3. Apple Pay on the Web → Domain Verification
//   4. Добавь домен и скачай файл верификации
//   5. Содержимое файла положи в переменную окружения
//      APPLE_MERCHANT_DOMAIN_ASSOCIATION
//
// Если Apple Pay не планируется — просто не задавай переменную,
// эндпоинт будет честно отвечать 404.
//
// ------------------------------------------------------------
// Как и у соседнего обработчика, здесь намеренно нет
// `dynamic = 'force-static'`: при статическом экспорте статус 404
// терялся, и по этому адресу отдавался 200 OK с текстом
// «...is not configured.» — Apple такое считает валидным ответом
// и проваливает верификацию домена с непонятной ошибкой.
// ------------------------------------------------------------
// ============================================================

export function GET() {
  // Читаем при запросе, а не при импорте модуля: значение можно
  // менять в настройках Vercel без пересборки.
  const association = process.env.APPLE_MERCHANT_DOMAIN_ASSOCIATION?.trim() || '';

  if (!association) {
    return new Response('Apple merchant domain association is not configured.', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(association, {
    status: 200,
    headers: {
      // Apple ожидает plain text ответ
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
