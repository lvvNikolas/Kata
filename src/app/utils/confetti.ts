// ============================================================
// confetti.ts — короткий залп конфетти
// ============================================================
// Вызывается один раз после успешной отправки формы. Рисуется на
// одноразовом <canvas>, который создаётся поверх страницы и сам
// себя удаляет, когда анимация закончилась.
//
// Почему canvas, а не DOM-элементы: 140 частиц, каждая со своим
// вращением, — это 140 элементов, которые браузер пересчитывал бы
// каждый кадр. На canvas это одна перерисовка.
//
// pointer-events: none обязателен — иначе прозрачный слой поверх
// всей страницы перехватывал бы клики те три секунды, что живёт.
// ============================================================

/** Одна частица: положение, скорость, вращение и геометрия. */
type Particle = {
  x: number;
  y: number;
  /** Ширина и высота прямоугольника-«бумажки». */
  w: number;
  h: number;
  color: string;
  /** Скорость по осям, пикселей за кадр. */
  vx: number;
  vy: number;
  /** Текущий угол поворота и его приращение за кадр. */
  angle: number;
  spin: number;
  /** Насколько быстро частица набирает падение. */
  gravity: number;
};

// Кортеж (`as const`), а не обычный массив: при обращении по
// литеральному индексу TypeScript знает, что значение есть, —
// это нужно для фолбэка COLORS[0] ниже.
const COLORS = [
  '#6366f1',
  '#22d3ee',
  '#8b5cf6',
  '#f59e0b',
  '#10b981',
  '#ec4899',
  '#f8fafc',
] as const;

const PARTICLE_COUNT = 140;

/** Сколько живёт залп, мс. По истечении canvas удаляется. */
const DURATION_MS = 3200;

/**
 * Запускает залп конфетти.
 *
 * @returns функцию досрочной отмены — останавливает анимацию и
 *          убирает canvas. Возвращает undefined, если запустить
 *          анимацию не удалось (нет DOM или нет 2D-контекста), —
 *          вызывающему в этом случае отменять нечего.
 */
export function fireConfetti(): (() => void) | undefined {
  // Серверный рендер: DOM отсутствует, рисовать негде.
  if (typeof window === 'undefined') return undefined;

  const canvas = document.createElement('canvas');
  // z-index берётся из токена --z-confetti, а не из литерала
  // 99999: порядок всех слоёв сайта перечислен в одном месте,
  // в globals.css. CSS-переменные работают и в inline-стилях —
  // значение подхватывается с :root.
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:var(--z-confetti);';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // ----------------------------------------------------------
  // Контекст берём ДО вставки в документ
  // ----------------------------------------------------------
  // getContext('2d') возвращает null, если браузер не дал
  // контекст (например, исчерпан лимит одновременных canvas).
  // Раньше canvas добавлялся в DOM первой строкой, и в этом
  // случае на странице навсегда оставался невидимый слой, а
  // первый же ctx.clearRect падал с TypeError. Теперь при
  // отсутствии контекста мы просто выходим, ничего не вставив.
  // ----------------------------------------------------------
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  document.body.appendChild(canvas);

  const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * canvas.width,
    // Стартуют выше середины экрана и частично за его верхней
    // границей, чтобы залп «влетал» в кадр, а не возникал в нём.
    y: canvas.height * 0.4 + Math.random() * -canvas.height * 0.5,
    w: Math.random() * 11 + 4,
    h: Math.random() * 6 + 2,
    // Индекс всегда в границах, но noUncheckedIndexedAccess об
    // этом не знает: фолбэк на первый цвет снимает undefined.
    color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
    vx: (Math.random() - 0.5) * 6,
    vy: -(Math.random() * 6 + 4),
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.2,
    gravity: 0.18 + Math.random() * 0.1,
  }));

  // Метка времени первого кадра. null, а не 0: requestAnimationFrame
  // может передать 0 как корректное время, и проверка `if (!start)`
  // приняла бы его за «ещё не начинали».
  let start: number | null = null;
  let frame = 0;

  const animate = (timestamp: number): void => {
    if (start === null) start = timestamp;

    const elapsed = timestamp - start;
    // Залп плавно гаснет к концу, а не исчезает рывком.
    const fadeRatio = Math.max(0, 1 - elapsed / DURATION_MS);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.angle += p.spin;

      // save/restore вокруг каждой частицы: translate и rotate
      // меняют систему координат всего контекста, и без отката
      // преобразования накапливались бы от частицы к частице.
      ctx.save();
      ctx.globalAlpha = fadeRatio * 0.95;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      // Рисуем от центра, поэтому смещаем на половину размера —
      // иначе вращение шло бы вокруг левого верхнего угла.
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    if (elapsed < DURATION_MS) {
      frame = requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  };

  frame = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
