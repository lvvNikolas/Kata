import { ImageResponse } from 'next/og';
import { COMPANY_NAME } from './siteConfig';
import { APPS_SHIPPED, CASE_STUDIES, YEARS_BUILDING } from './data/stats';

// ============================================================
// opengraph-image.js — картинка для соцсетей
// ============================================================
// ЧТО БЫЛО НЕ ТАК:
//
// Раньше в качестве og:image подставлялась /images/Nikolas.PNG —
// фотография человека размером 1284×1211 и весом 1.9 МБ, при
// этом в мета-тегах было заявлено 1200×630. Facebook, LinkedIn,
// Telegram и Twitter либо обрезали её как попало, либо
// отказывались показывать превью вовсе.
//
// Теперь картинка рисуется на этапе сборки в правильном
// соотношении 1200×630 и весит десятки килобайт. Это файловое
// соглашение Next: достаточно положить файл сюда, и og:image
// с og:image:width/height проставятся автоматически.
//
// Чтобы посмотреть результат: /opengraph-image
// ============================================================

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${COMPANY_NAME} — Mobile Application Development`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #0a0c1a 0%, #030712 55%, #0b1220 100%)',
          // Свечения ниже заходят за край холста — без обрезки
          // Satori оставляет от них прямоугольные куски.
          overflow: 'hidden',
        }}
      >
        {/* ----------------------------------------------------
            Фирменное свечение в углах
            ----------------------------------------------------
            Satori не умеет CSS-фильтр blur, поэтому мягкость
            даёт сам градиент: цвет гаснет уже к 72% радиуса,
            иначе у круга виден край и он читается наклейкой.

            Размеры подобраны под высоту холста: круг обязан
            помещаться в 630px целиком. Satori ограничивает
            высоту абсолютного элемента высотой родителя, и
            прежние 820px при top: −300 обрезались ровно на
            330px — поперёк картинки шла чёткая линия (видно
            при разборе пикселей готового PNG, глазом на
            превью почти незаметно).
        ---------------------------------------------------- */}
        <div
          style={{
            position: 'absolute',
            top: -60,
            right: -150,
            width: 570,
            height: 570,
            borderRadius: 9999,
            background:
              'radial-gradient(circle, rgba(99,102,241,0.34) 0%, rgba(99,102,241,0.10) 55%, rgba(99,102,241,0) 72%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -80,
            left: -170,
            width: 540,
            height: 540,
            borderRadius: 9999,
            background:
              'radial-gradient(circle, rgba(34,211,238,0.22) 0%, rgba(34,211,238,0.07) 55%, rgba(34,211,238,0) 72%)',
          }}
        />

        {/* Логотип */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 40 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 54,
              fontWeight: 700,
              color: '#f8fafc',
              letterSpacing: -2,
            }}
          >
            {COMPANY_NAME}
          </div>
          <div style={{ display: 'flex', fontSize: 54, color: '#6366f1', fontWeight: 700 }}>
            .
          </div>
        </div>

        {/* Заголовок */}
        <div
          style={{
            display: 'flex',
            fontSize: 76,
            fontWeight: 700,
            color: '#f8fafc',
            letterSpacing: -3,
            lineHeight: 1.1,
            maxWidth: 900,
          }}
        >
          {/* Было «Mobile apps that reach millions» — заявление
              о масштабе, которое нечем подтвердить. Теперь
              заголовок говорит о том, что студия делает. */}
          iOS and Android apps, designed and shipped
        </div>

        {/* Подзаголовок */}
        <div
          style={{
            display: 'flex',
            // marginTop на соседнем блоке схлопывается, когда
            // заголовок переносится на вторую строку, — поэтому
            // отступ задаём здесь и с запасом.
            marginTop: 34,
            fontSize: 32,
            color: '#94a3b8',
          }}
        >
          iOS · Android · Product design
        </div>

        {/* ----------------------------------------------------
            Нижняя строка с цифрами
            ----------------------------------------------------
            Было: «1M+ Active users», «7+ Years», «50+ Projects».
            Первая и третья цифры ничем не подтверждались, причём
            «50+ Projects» прямо противоречило портфолио из семи
            кейсов. Картинка уходит в соцсети как главное превью
            сайта, то есть эти заявления видели даже те, кто сам
            сайт не открывал.

            Теперь значения берутся из data/stats.ts — из того же
            источника, что цифры в герое и в блоке About.
        ---------------------------------------------------- */}
        <div style={{ display: 'flex', marginTop: 64, gap: 56 }}>
          {[
            [`${APPS_SHIPPED}+`, 'Apps shipped'],
            [`${YEARS_BUILDING}+`, 'Years'],
            [`${CASE_STUDIES}`, 'Case studies'],
          ].map(([value, label]) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#22d3ee' }}>
                {value}
              </div>
              <div style={{ display: 'flex', fontSize: 22, color: '#64748b' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
