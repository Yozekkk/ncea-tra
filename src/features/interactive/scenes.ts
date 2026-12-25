/**
 * Карта объёмных предметов сайта. Здесь только данные: Three.js и сами модели
 * загружаются отдельно, когда посетитель собирается повернуть предмет.
 *
 * Единица длины равна одному пикселю текстуры, блок занимает 16 единиц.
 * Исходники моделей (.bbmodel, .blend, генератор) хранятся вне репозитория: docs/interactive-3d.md.
 */
export type ModelPart = {
  file: string;
  /** Имя узла, если в файле несколько предметов. */
  node?: string;
  at?: readonly [number, number, number];
  /** Поворот в градусах вокруг собственных осей. */
  turn?: readonly [number, number, number];
  scale?: number;
};

export type SceneSpec = {
  parts: readonly ModelPart[];
  /** Начальный ракурс в градусах. */
  yaw: number;
  pitch: number;
  /** Центр предмета и диаметр его описанной сферы в долях ширины холста. */
  frame: { x: number; y: number; size: number };
};

const block = (node: string): ModelPart => ({ file: "blocks", node });
const CENTER = { x: 0.5, y: 0.5, size: 0.98 };
const single = (node: string): SceneSpec => ({
  parts: [block(node)],
  yaw: -45,
  pitch: 30,
  frame: CENTER,
});
/** Блок и предметы на нём: композиция карточек услуг на главной. */
const service = (node: string, ...parts: ModelPart[]): SceneSpec => ({
  parts: [block(node), ...parts],
  yaw: -45,
  pitch: 26,
  frame: CENTER,
});

export const SCENES = {
  "block-log": single("log"),
  "block-chest": single("chest"),
  "block-tech": single("tech"),
  "block-crafter": single("crafter"),
  "block-bookshelf": single("bookshelf"),
  "block-enchanting": single("enchanting"),
  compass: { parts: [block("compass")], yaw: -24, pitch: 16, frame: CENTER },

  "service-plugins": service(
    "tech",
    { ...block("torch"), at: [4, 24, 11] },
    { ...block("lever"), at: [11.5, 17.5, 5], turn: [-90, 0, 0] },
  ),
  "service-modpacks": service("chest", {
    ...block("compass"),
    at: [8, 22.2, 7],
    turn: [-14, 0, 0],
  }),
  "service-server": service("crafter", { ...block("pickaxe"), at: [8, 22, 8], turn: [0, 20, 0] }),
  "service-websites": service("bookshelf", {
    ...block("book-quill"),
    at: [8, 18.4, 8],
    turn: [-90, 0, 24],
  }),
  "service-design": service("enchanting", {
    ...block("book-enchanted"),
    at: [8, 24, 8],
    turn: [-10, 14, 8],
  }),
  "service-events": service(
    "log",
    { ...block("axe"), at: [5.5, 21.5, 9], turn: [0, 12, 0] },
    { ...block("rocket"), at: [12.5, 24, 4] },
  ),
} as const satisfies Record<string, SceneSpec>;

export type SceneId = keyof typeof SCENES;

export const MIN_PITCH = -50;
export const MAX_PITCH = 85;
export const clampPitch = (value: number) => Math.min(MAX_PITCH, Math.max(MIN_PITCH, value));
/** Градусов поворота на один пиксель движения указателя. */
export const YAW_PER_PIXEL = 0.6;
export const PITCH_PER_PIXEL = 0.4;
