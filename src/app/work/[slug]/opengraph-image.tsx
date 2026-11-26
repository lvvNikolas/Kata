import { ImageResponse } from 'next/og';
import { getProjectBySlug, projects } from '../../data/projects';
import { COMPANY_NAME } from '../../siteConfig';

// ============================================================
// opengraph-image — превью кейса для соцсетей
// ============================================================
// ЗАЧЕМ
//
// Своей картинки у страниц кейсов не было, поэтому Telegram,
// LinkedIn и Twitter подставляли общую картинку сайта: все семь
// работ выглядели в ленте одинаково. Для студии, которая делится
// своими проектами, это прямая потеря — ссылка не сообщает, о
// каком приложении речь.
//
// Теперь у каждого кейса своя картинка: название, категория,
// иконка, год и стек — в фирменном цвете этого проекта.
//
// ------------------------------------------------------------
// ПРО ОГРАНИЧЕНИЯ SATORI
// ------------------------------------------------------------
// Картинку рисует Satori — он понимает не весь CSS. В частности,
// нет filter: blur(), а каждый контейнер с несколькими детьми
// обязан иметь явный display: flex. Поэтому свечение сделано
// градиентом, который гаснет внутри круга, а не размытием.
// ============================================================

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Цвет проекта в формате rgba с заданной прозрачностью.
 *
 * Казалось бы, проще дописать альфу прямо к hex — `#22d3ee00`.
 * Но Satori восьмизначный hex внутри radial-gradient
 * обрабатывает неверно: вместо плавного затухания у круга
 * появляется резкая граница, и свечение выглядит наклейкой.
 * С rgba() градиент гаснет корректно.
 */
function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Альтернативный текст картинки.
 *
 * Статический, а не свой на каждый кейс: подставить туда
 * название проекта можно только через generateImageMetadata,
 * а она предназначена для случая, когда у страницы НЕСКОЛЬКО
 * картинок, и в паре с нашим generateStaticParams ломает
 * сборку. Ради одной картинки на страницу это лишняя сложность:
 * конкретное название в ленте соцсети и так видно — оно
 * нарисовано на самой картинке и стоит в заголовке ссылки.
 */
export const alt = `Case study by ${COMPANY_NAME}`;

/**
 * Пререндер картинок на сборке.
 *
 * Без этого Next рисовал бы их по запросу: первый, кто поделится
 * ссылкой, ждал бы генерацию, а робот соцсети мог не дождаться
 * и показать ссылку вовсе без превью.
 */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  // Слаг приходит из generateStaticParams, поэтому проект всегда
  // найдётся. Проверка — на случай удаления проекта из данных
  // при живом кеше: пустая картинка лучше падения сборки.
  if (!project) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#030712',
            color: '#f8fafc',
            fontSize: 64,
            fontWeight: 700,
          }}
        >
          {COMPANY_NAME}
        </div>
      ),
      size
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #0a0c1a 0%, #030712 55%, #0b1220 100%)',
          // Обязательно: свечение ниже выходит за край холста, и
          // без обрезки Satori рисует его прямоугольным куском —
          // на картинке видна чёткая граница вместо подсветки.
          overflow: 'hidden',
        }}
      >
        {/* ----------------------------------------------------
            Свечение в цвете проекта
            ----------------------------------------------------
            Размер и отступы подобраны так, чтобы круг ЦЕЛИКОМ
            помещался в высоту холста: 630 − 60 = 570.

            Это не вкусовщина. Satori ограничивает высоту
            абсолютно позиционированного элемента высотой
            родителя, поэтому круг 820px при top: −300 обрезался
            ровно на −300 + 630 = 330px — и на картинке шла
            чёткая горизонтальная линия поперёк свечения
            (проверено по пикселям готового PNG).

            Цвет гаснет уже к 72% радиуса, чтобы у круга не было
            видно края и он читался подсветкой, а не наклейкой.
        ---------------------------------------------------- */}
        <div
          style={{
            position: 'absolute',
            top: -60,
            right: -150,
            width: 570,
            height: 570,
            borderRadius: 9999,
            background: `radial-gradient(circle, ${withAlpha(project.accent, 0.34)} 0%, ${withAlpha(project.accent, 0.1)} 55%, ${withAlpha(project.accent, 0)} 72%)`,
          }}
        />

        {/* Верхняя строка: студия и категория проекта */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 30,
              fontWeight: 700,
              color: '#f8fafc',
              letterSpacing: -1,
            }}
          >
            {COMPANY_NAME}
          </div>
          <div style={{ display: 'flex', fontSize: 30, color: project.accent }}>·</div>
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 600,
              color: project.accent,
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
          >
            {project.category}
          </div>
        </div>

        {/* Середина: иконка и название проекта */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 128,
              height: 128,
              borderRadius: 32,
              background: project.gradient,
              fontSize: 68,
              // flex-shrink обязателен: у длинного названия
              // Satori иначе сожмёт иконку в овал.
              flexShrink: 0,
            }}
          >
            {project.icon}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 820 }}>
            <div
              style={{
                display: 'flex',
                fontSize: project.name.length > 24 ? 60 : 72,
                fontWeight: 700,
                color: '#f8fafc',
                letterSpacing: -2,
                lineHeight: 1.1,
              }}
            >
              {project.name}
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 18,
                fontSize: 28,
                color: '#94a3b8',
              }}
            >
              Case study
            </div>
          </div>
        </div>

        {/* Нижняя строка: год, платформы и стек */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'flex', fontSize: 26, color: '#cbd5e1', fontWeight: 600 }}>
            {project.year}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#475569' }}>|</div>
          <div style={{ display: 'flex', fontSize: 26, color: '#cbd5e1' }}>
            {project.platforms
              .map((platform) => (platform === 'ios' ? 'iOS' : 'Android'))
              .join(' · ')}
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#475569' }}>|</div>
          <div style={{ display: 'flex', fontSize: 26, color: '#94a3b8' }}>
            {project.stack.join(' · ')}
          </div>
        </div>
      </div>
    ),
    size
  );
}
