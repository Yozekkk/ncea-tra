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

/** Обложки услуг: надпись сверху слева, предмет справа снизу. */
const cover = (file: string, yaw: number, pitch: number, size = 0.76): SceneSpec => ({
  parts: [{ file }],
  yaw,
  pitch,
  frame: { x: 0.615, y: 0.64, size },
});
/** Обложки Best*: предмет по центру над плашкой с названием. */
const product = (file: string, yaw: number, pitch: number, x: number, y: number, size: number) => ({
  parts: [{ file }],
  yaw,
  pitch,
  frame: { x, y, size },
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

  robot: cover("robot", -28, 14),
  buildorder: cover("buildorder", -58, 14),
  backpack: cover("backpack", -38, 14),
  website: cover("website", -30, 6),
  brushes: cover("brushes", -14, 4),
  bot: cover("bot", -38, 4),
  forum: cover("forum", -30, 6),
  landscape: cover("landscape", 38, 24),
  server: cover("server", -32, 12),
  translate: cover("translate", -26, 8, 0.82),
  phone: {
    parts: [{ file: "phone", turn: [0, 0, -10] }],
    yaw: -28,
    pitch: 8,
    frame: { x: 0.64, y: 0.67, size: 0.66 },
  },
  keyboard: cover("keyboard", 32, 34, 0.8),
  board: cover("board", -28, 6),
  kassa: product("kassa", -24, 24, 0.5, 0.41, 0.72),
  airchest: product("airchest", -32, 22, 0.5, 0.42, 0.72),
  alchemist: product("alchemist", -28, 8, 0.5, 0.4, 0.68),
  gift: product("gift", -45, 24, 0.5, 0.4, 0.66),
  stacker: product("stacker", -36, 24, 0.5, 0.41, 0.72),
} as const satisfies Record<string, SceneSpec>;

export type SceneId = keyof typeof SCENES;

export const MIN_PITCH = -50;
export const MAX_PITCH = 85;
export const clampPitch = (value: number) => Math.min(MAX_PITCH, Math.max(MIN_PITCH, value));
/** Градусов поворота на один пиксель движения указателя. */
export const YAW_PER_PIXEL = 0.6;
export const PITCH_PER_PIXEL = 0.4;
