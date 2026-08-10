import { ImageResponse } from 'next/og';
import { COMPANY_NAME } from './siteConfig';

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
        }}
      >
        {/* Фирменное свечение в углах — тот же приём, что в шапке сайта.
            Satori не умеет CSS-фильтр blur, поэтому мягкость даёт сам
            градиент: цвет гаснет уже к 55% радиуса, иначе у круга
            виден чёткий край и он читается как наклейка. */}
        <div
          style={{
            position: 'absolute',
            top: -300,
            right: -220,
            width: 820,
            height: 820,
            borderRadius: 9999,
            background:
              'radial-gradient(circle, rgba(99,102,241,0.34) 0%, rgba(99,102,241,0.10) 55%, rgba(99,102,241,0) 72%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -340,
            left: -220,
            width: 760,
            height: 760,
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
          Mobile apps that reach millions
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

        {/* Нижняя строка с цифрами */}
        <div style={{ display: 'flex', marginTop: 64, gap: 56 }}>
          {[
            ['1M+', 'Active users'],
            ['7+', 'Years'],
            ['50+', 'Projects'],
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
