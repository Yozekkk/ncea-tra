/**
 * Палитра карточки по её обложке.
 *
 * `surface` продолжает фон картинки под текстом, `accent` берётся из самой заметной светлой
 * детали. Светлота и насыщенность ограничены, поэтому белый текст на `surface` и `accent`
 * на `surface` всегда читаются (не ниже 4.5:1).
 *
 * У обложек из каталога палитра посчитана заранее и лежит рядом с ними. Картинкам,
 * загруженным через кабинет, её считает браузер после загрузки.
 */
export interface CardPalette {
  surface: string;
  accent: string;
}

interface Oklch {
  l: number;
  c: number;
  h: number;
}

const HUE_BINS = 36;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function toOklch(red: number, green: number, blue: number): Oklch {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [linear(red), linear(green), linear(blue)];
  const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
  const bb = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;
  return {
    l: 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}

/** Самый весомый оттенок среди пикселей и средняя насыщенность вокруг него. */
function leadingHue(pixels: Oklch[], weigh: (pixel: Oklch) => number) {
  const bins = new Array<number>(HUE_BINS).fill(0);
  const binOf = (hue: number) => Math.floor((hue / 360) * HUE_BINS) % HUE_BINS;
  for (const pixel of pixels) bins[binOf(pixel.h)] += weigh(pixel);
  const around = (index: number) =>
    bins[(index + HUE_BINS - 1) % HUE_BINS] + 2 * bins[index] + bins[(index + 1) % HUE_BINS];
  let best = 0;
  for (let index = 1; index < HUE_BINS; index += 1) if (around(index) > around(best)) best = index;

  const center = ((best + 0.5) * 360) / HUE_BINS;
  let total = 0;
  let shift = 0;
  let chroma = 0;
  for (const pixel of pixels) {
    const distance = ((pixel.h - center + 540) % 360) - 180;
    if (Math.abs(distance) > 25) continue;
    const weight = weigh(pixel);
    total += weight;
    shift += distance * weight;
    chroma += pixel.c * weight;
  }
  return total
    ? { h: (center + shift / total + 360) % 360, c: chroma / total, weight: total }
    : { h: 0, c: 0, weight: 0 };
}

const format = (l: number, c: number, h: number) =>
  `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${Math.round(h)})`;

/** `data` — пиксели RGBA уменьшенной картинки, строка за строкой. */
export function paletteFromPixels(data: ArrayLike<number>): CardPalette {
  const pixels: Oklch[] = [];
  for (let index = 0; index + 3 < data.length; index += 4)
    if (data[index + 3] > 127) pixels.push(toOklch(data[index], data[index + 1], data[index + 2]));
  if (!pixels.length) return NEUTRAL_PALETTE;

  // Фон обложки: тёмные и средние тона, чем насыщеннее и чем их больше, тем важнее.
  const background = leadingHue(pixels, ({ l, c }) => (l < 0.62 ? c : c * 0.35));
  // Деталь: яркие пиксели, вес растёт с насыщенностью.
  const detail = leadingHue(pixels, ({ l, c }) => (l > 0.5 && c > 0.05 ? c * c : 0));
  const bottom = pixels.slice(-Math.round(pixels.length / 8));
  const bottomLight = bottom.reduce((sum, { l }) => sum + l, 0) / bottom.length;

  const accent = detail.weight ? detail : background;
  return {
    surface: format(
      clamp(bottomLight * 0.8, 0.22, 0.3),
      clamp(background.c * 0.62, 0.012, 0.085),
      background.h,
    ),
    accent: format(0.83, clamp(accent.c * 0.75, 0.03, 0.115), accent.h),
  };
}

export const NEUTRAL_PALETTE: CardPalette = {
  surface: "oklch(0.250 0.008 60)",
  accent: "oklch(0.830 0.040 60)",
};

/** Оттенки для карточек без картинки: приглушённые, но разные по категориям. */
const CATEGORY_HUES: Record<string, number> = {
  plugins: 45,
  development: 255,
  design: 325,
  content: 20,
  "server-services": 200,
  "plugin-bundles": 145,
};

export function categoryPalette(slug: string | undefined): CardPalette {
  const hue = slug ? CATEGORY_HUES[slug] : undefined;
  return hue === undefined
    ? NEUTRAL_PALETTE
    : { surface: format(0.27, 0.03, hue), accent: format(0.83, 0.07, hue) };
}

const SAMPLE_SIZE = 32;

/** Считает палитру загруженной картинки. `null`, если браузер не отдаёт её пиксели. */
export function paletteFromImage(image: HTMLImageElement): CardPalette | null {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    return paletteFromPixels(context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data);
  } catch {
    return null;
  }
}
