// ============================================================
// .well-known/apple-app-site-association — Route Handler
// ============================================================
// Этот файл нужен для двух вещей:
//
// 1. UNIVERSAL LINKS (applinks)
//    Позволяет ссылкам на сайт автоматически открываться
//    в iOS приложении (если оно установлено).
//
// 2. SHARED WEB CREDENTIALS (webcredentials)
//    Позволяет iOS автоматически предлагать сохранённые
//    пароли от сайта при входе в приложение.
//
// КАК НАСТРОИТЬ:
//   1. Зарегистрируйся в Apple Developer Program ($99/год)
//   2. Создай App ID в Certificates, Identifiers & Profiles
//   3. Найди свой Team ID (вверху страницы аккаунта)
//   4. Найди Bundle ID приложения (например: com.katatech.app)
//   5. Задай переменную окружения APPLE_APP_IDS в формате
//      TEAM_ID.BUNDLE_ID, например: A1B2C3D4E5.com.katatech.myapp
//      Несколько приложений — через запятую.
//
// ------------------------------------------------------------
// ВАЖНО: почему здесь нет `export const dynamic = 'force-static'`
// ------------------------------------------------------------
// Раньше оно здесь стояло, и вместе с output: 'export' в
// next.config это давало неприятный эффект: статический экспорт
// не умеет сохранять статус-коды, поэтому 404 превращался в
// файл с кодом 200 и текстом «...is not configured.» внутри.
// Apple, проверяя домен, получала 200 OK с мусором вместо JSON
// и молча отключала Universal Links.
//
// Теперь обработчик выполняется на сервере и отдаёт настоящий
// 404, когда приложение ещё не привязано.
// ============================================================

export function GET() {
  // Читаем переменную внутри обработчика, а не на уровне модуля:
  // так значение берётся из окружения при запросе, и его можно
  // поменять в настройках Vercel без пересборки проекта.
  const appIds = (process.env.APPLE_APP_IDS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (appIds.length === 0) {
    // Настоящий 404. Для Apple это корректный сигнал «домен не
    // связан с приложением» — гораздо лучше, чем битый JSON.
    return new Response('Apple app association is not configured.', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  const appleAppSiteAssociation = {
    applinks: {
      apps: [],
      details: appIds.map((appID) => ({
        appID,
        paths: ['*'],
      })),
    },
    webcredentials: {
      apps: appIds,
    },
  };

  return new Response(JSON.stringify(appleAppSiteAssociation), {
    status: 200,
    headers: {
      // Apple требует именно этот Content-Type и НЕ принимает
      // файл с расширением .json — путь должен быть точным.
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
