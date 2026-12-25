/** Фигура из блоков на главной: правила сетки, история и хранение. Без Three.js и DOM. */
export const BLOCKS = [
  { id: "log", name: "Бревно" },
  { id: "chest", name: "Сундук" },
  { id: "tech", name: "Технический куб" },
  { id: "enchanting", name: "Стол с книгой" },
  { id: "bookshelf", name: "Книжная полка" },
  { id: "crafter", name: "Станок" },
] as const;

export type BlockId = (typeof BLOCKS)[number]["id"];
export type Cell = { x: number; y: number; z: number };
export type Block = Cell & { type: BlockId };

/** x вправо к зрителю, z влево к зрителю, y вверх: по блоку на каждое направление с главной. */
export const START_FIGURE: readonly Block[] = [
  { type: "crafter", x: 0, y: 0, z: 1 },
  { type: "bookshelf", x: 1, y: 0, z: 0 },
  { type: "log", x: 0, y: 1, z: 0 },
  { type: "tech", x: 1, y: 0, z: 1 },
  { type: "enchanting", x: 0, y: 1, z: 1 },
  { type: "chest", x: 2, y: 0, z: 0 },
  { type: "log", x: 0, y: 0, z: 0 },
];

/** Предел подобран замерами, см. docs/interactive-3d.md. */
export const BLOCK_LIMIT = 120;
/** Клетки от -RADIUS до RADIUS по горизонтали и от 0 до HEIGHT - 1 по вертикали. */
export const RADIUS = 7;
export const HEIGHT = 12;
const HISTORY_LIMIT = 100;
const STORAGE_KEY = "ncea:hero-figure:v1";

export const sameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y && a.z === b.z;
export const insideGrid = ({ x, y, z }: Cell) =>
  Math.abs(x) <= RADIUS && Math.abs(z) <= RADIUS && y >= 0 && y < HEIGHT;
export const blockName = (id: BlockId) => BLOCKS.find((block) => block.id === id)!.name;

export type Refusal = "occupied" | "outside" | "limit";
export const REFUSALS: Record<Refusal, string> = {
  occupied: "Клетка занята",
  outside: "Дальше площадка заканчивается",
  limit: `Достигнут предел: ${BLOCK_LIMIT} блоков`,
};

export function refusal(blocks: readonly Block[], cell: Cell, moving = false): Refusal | null {
  if (!insideGrid(cell)) return "outside";
  if (blocks.some((block) => sameCell(block, cell))) return "occupied";
  return !moving && blocks.length >= BLOCK_LIMIT ? "limit" : null;
}

/** Неизменяемая история: каждое действие можно отменить, включая очистку и возврат. */
export type History = { blocks: readonly Block[]; past: readonly (readonly Block[])[] };
export const startHistory = (blocks: readonly Block[]): History => ({ blocks, past: [] });
export const commit = (history: History, blocks: readonly Block[]): History => ({
  blocks,
  past: [...history.past.slice(1 - HISTORY_LIMIT), history.blocks],
});
export const undo = (history: History): History =>
  history.past.length
    ? { blocks: history.past[history.past.length - 1], past: history.past.slice(0, -1) }
    : history;

export const isStartFigure = (blocks: readonly Block[]) =>
  blocks.length === START_FIGURE.length &&
  START_FIGURE.every((start) =>
    blocks.some((block) => block.type === start.type && sameCell(block, start)),
  );

export const serializeFigure = (blocks: readonly Block[]) =>
  JSON.stringify(blocks.map(({ type, x, y, z }) => [type, x, y, z]));

/** Чужие или повреждённые данные отбрасываются целиком. */
export function parseFigure(text: string | null): Block[] | null {
  if (!text) return null;
  try {
    const rows: unknown = JSON.parse(text);
    if (!Array.isArray(rows) || !rows.length || rows.length > BLOCK_LIMIT) return null;
    const blocks: Block[] = [];
    for (const row of rows) {
      if (!Array.isArray(row)) return null;
      const [type, x, y, z] = row;
      if (![x, y, z].every(Number.isInteger) || !BLOCKS.some((block) => block.id === type))
        return null;
      const next: Block = { type, x, y, z };
      if (refusal(blocks, next)) return null;
      blocks.push(next);
    }
    return blocks;
  } catch {
    return null;
  }
}

/** Когда хранилище закрыто, фигура живёт в памяти до перезагрузки страницы. */
let memory: string | null = null;
export function loadFigure() {
  try {
    memory = localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    /* хранилище недоступно */
  }
  return parseFigure(memory);
}
export function saveFigure(blocks: readonly Block[]) {
  memory = !blocks.length || isStartFigure(blocks) ? null : serializeFigure(blocks);
  try {
    if (memory) localStorage.setItem(STORAGE_KEY, memory);
    else localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
