import { Check, Eraser, Hammer, Move, Plus, RotateCcw, Trash2, Undo2 } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { HeroStage, Hit } from "./builder";
import {
  type Block,
  BLOCK_LIMIT,
  type BlockId,
  blockName,
  BLOCKS,
  type Cell,
  commit,
  type History,
  insideGrid,
  isStartFigure,
  loadFigure,
  refusal,
  REFUSALS,
  sameCell,
  saveFigure,
  START_FIGURE,
  startHistory,
  undo,
} from "./figure";
import {
  attachTurn,
  expects3D,
  giveUp3D,
  pastThreshold,
  releasedOutside,
  savesData,
  supports3D,
  whenActive,
  whenIdle,
} from "./gestures";
import { PITCH_PER_PIXEL, YAW_PER_PIXEL } from "./scenes";

type Mode = "place" | "move" | "remove";
const MODES = [
  { id: "place", label: "Ставить", icon: Plus },
  { id: "move", label: "Двигать", icon: Move },
  { id: "remove", label: "Удалять", icon: Trash2 },
] as const;
const HINTS: Record<Mode, string> = {
  place: "Нажмите на грань, чтобы поставить блок. Ведите, чтобы повернуть фигуру",
  move: "Перетащите блок на новое место. Ведите мимо блока, чтобы повернуть фигуру",
  remove: "Нажмите на блок, чтобы убрать его",
};
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};
const KEYBOARD_YAW = 15;
const KEYBOARD_PITCH = 10;
const placeOf = ({ x, y, z }: Cell) => `ряд ${x}, ${z}, этаж ${y + 1}`;

type Status = "waiting" | "ready" | "failed";

/** Фигура на главной. Сначала это картинка, после поворота или сборки живая сцена. */
export function HeroFigure({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HeroStage | null>(null);
  const loading = useRef<Promise<HeroStage | null> | null>(null);
  const alive = useRef(true);
  const pending = useRef({ yaw: 0, pitch: 0 });
  const stopGlide = useRef(() => undefined as void);

  const [status, setStatus] = useState<Status>("waiting");
  const [live, setLive] = useState(false);
  const [turned, setTurned] = useState(false);
  const [building, setBuilding] = useState(false);
  const [opening, setOpening] = useState(false);
  const [history, setHistory] = useState<History>(() => startHistory(START_FIGURE));
  const [own, setOwn] = useState(false);
  const [mode, setMode] = useState<Mode>("place");
  const [type, setType] = useState<BlockId>("log");
  const [carried, setCarried] = useState(-1);
  const [cursor, setCursor] = useState<Cell | null>(null);
  const [message, setMessage] = useState("");

  /** Обработчики указателя живут дольше одного рендера, поэтому читают свежее состояние отсюда. */
  const now = useRef({ history, mode, type, carried });
  now.current = { history, mode, type, carried };

  const prepare = useCallback(() => {
    loading.current ??= (async () => {
      try {
        if (!supports3D()) throw new Error("WebGL is unavailable");
        const { HeroStage: Builder } = await import("./builder");
        if (!alive.current || !mountRef.current) return null;
        const created = await Builder.create(mountRef.current);
        if (!alive.current) {
          created.dispose();
          return null;
        }
        created.onLost = () => {
          // Иначе выбег тут же попросит новую сцену, пока контекст ещё не вернулся.
          stopGlide.current();
          stage.current?.dispose();
          stage.current = null;
          loading.current = null;
          setLive(false);
          setBuilding(false);
          setCarried(-1);
        };
        created.setBlocks(now.current.history.blocks);
        created.settle();
        created.turnBy(pending.current.yaw, pending.current.pitch);
        stage.current = created;
        setStatus("ready");
        return created;
      } catch {
        loading.current = null;
        if (alive.current) {
          giveUp3D();
          setStatus("failed");
          setLive(false);
          setOwn(false);
        }
        return null;
      }
    })();
    return loading.current;
  }, []);

  useEffect(() => {
    alive.current = true;
    if (!expects3D()) {
      setStatus("failed");
      return;
    }
    const saved = loadFigure();
    if (saved) {
      setHistory(startHistory(saved));
      now.current.history = startHistory(saved);
      setOwn(true);
      void prepare().then((ready) => ready && setLive(true));
    }
    let cancel = () => undefined as void;
    // Собственную фигуру нужно показать сразу, исходная до первого действия остаётся картинкой.
    if (!saved && !savesData())
      cancel = whenActive(() => {
        cancel = whenIdle(() => void prepare());
      });
    return () => {
      alive.current = false;
      cancel();
      stage.current?.dispose();
      stage.current = null;
      loading.current = null;
    };
  }, [prepare]);

  useEffect(() => {
    stage.current?.setBlocks(history.blocks, carried);
  }, [history, carried]);

  const turn = useCallback(
    (yaw: number, pitch: number) => {
      setTurned(true);
      if (stage.current) stage.current.turnBy(yaw, pitch);
      else {
        pending.current.yaw += yaw;
        pending.current.pitch += pitch;
      }
      void prepare().then((ready) => ready && setLive(true));
    },
    [prepare],
  );

  const resetView = () => {
    stopGlide.current();
    const current = stage.current;
    if (current) current.turnBy(-45 - current.yaw, 30 - current.pitch);
    pending.current = { yaw: 0, pitch: 0 };
    setTurned(false);
  };

  /* ---------- Действия сборки ---------- */
  const apply = (blocks: readonly Block[], note: string) => {
    setHistory(commit(now.current.history, blocks));
    setCarried(-1);
    setMessage(
      blocks.length >= BLOCK_LIMIT && blocks.length > now.current.history.blocks.length
        ? REFUSALS.limit
        : note,
    );
    stage.current?.setHint(null);
  };
  const place = (cell: Cell) => {
    const { history: h, type: chosen } = now.current;
    const no = refusal(h.blocks, cell);
    if (no) return setMessage(REFUSALS[no]);
    apply([...h.blocks, { ...cell, type: chosen }], `${blockName(chosen)}, этаж ${cell.y + 1}`);
  };
  const remove = (index: number) => {
    const { blocks } = now.current.history;
    if (index < 0) return setMessage("Здесь нет блока");
    apply(
      blocks.filter((_, other) => other !== index),
      `${blockName(blocks[index].type)}: убрано`,
    );
  };
  const drop = (cell: Cell | null) => {
    const { history: h, carried: index } = now.current;
    const block = h.blocks[index];
    if (!block) return;
    if (cell && sameCell(cell, block)) {
      setCarried(-1);
      return setMessage("Блок остался на месте");
    }
    const no = cell ? refusal(h.blocks, cell, true) : "outside";
    if (no || !cell) return setMessage(REFUSALS[no || "outside"]);
    apply(
      h.blocks.map((other, i) => (i === index ? { ...other, ...cell } : other)),
      `${blockName(block.type)}, этаж ${cell.y + 1}`,
    );
  };
  const lift = (index: number) => {
    if (index < 0) return setMessage("Здесь нет блока");
    setCarried(index);
    now.current.carried = index;
    setMessage(`${blockName(now.current.history.blocks[index].type)}: выберите новое место`);
  };

  const showHint = (hit: Hit | null) => {
    const current = stage.current;
    if (!current) return;
    const { history: h, mode: m, type: chosen, carried: index } = now.current;
    if (!hit) return current.setHint(null);
    if (m === "place" || (m === "move" && index >= 0)) {
      const moving = m === "move";
      current.setHint({
        cell: hit.cell,
        type: moving ? h.blocks[index].type : chosen,
        allowed: !refusal(
          moving ? h.blocks.filter((_, i) => i !== index) : h.blocks,
          hit.cell,
          moving,
        ),
      });
    } else current.setHint(hit.index >= 0 ? { cell: h.blocks[hit.index] } : null);
  };
  const act = (hit: Hit | null) => {
    const { mode: m, carried: index } = now.current;
    if (m === "place") return hit ? place(hit.cell) : undefined;
    if (m === "remove") return hit && hit.index >= 0 ? remove(hit.index) : undefined;
    if (index >= 0) return drop(hit?.cell ?? null);
    if (hit && hit.index >= 0) lift(hit.index);
  };
  const actions = useRef({ showHint, act, lift, drop });
  actions.current = { showHint, act, lift, drop };

  /* ---------- Указатель ---------- */
  useEffect(() => {
    const host = hostRef.current;
    if (!host || status === "failed") return;
    const abort = new AbortController();
    if (!building) {
      stopGlide.current = attachTurn(
        host,
        {
          onIntent: () => void prepare(),
          onTurn: (dx, dy) => turn(dx * YAW_PER_PIXEL, dy * PITCH_PER_PIXEL),
        },
        abort.signal,
      );
      return () => abort.abort();
    }

    let pointer: number | null = null;
    let grabbed = -1;
    let moved = false;
    let start = [0, 0];
    let last = [0, 0];
    const pick = (event: PointerEvent) =>
      stage.current?.pick(event.clientX, event.clientY, now.current.carried) ?? null;
    const cancel = () => {
      if (pointer !== null && grabbed >= 0 && moved) setCarried(-1);
      pointer = null;
      grabbed = -1;
      host.removeAttribute("data-turning");
      stage.current?.setHint(null);
    };
    const options = { signal: abort.signal };
    host.addEventListener(
      "pointerdown",
      (event) => {
        // Второй палец означает масштабирование страницы, а не действие с блоками.
        if (!event.isPrimary) return cancel();
        if (event.button !== 0) return;
        const hit = pick(event);
        pointer = event.pointerId;
        moved = false;
        start = last = [event.clientX, event.clientY];
        grabbed = now.current.mode === "move" && now.current.carried < 0 ? (hit?.index ?? -1) : -1;
        setCursor(null);
        host.setPointerCapture(event.pointerId);
        actions.current.showHint(hit);
      },
      options,
    );
    host.addEventListener(
      "pointermove",
      (event) => {
        if (!event.isPrimary) return;
        if (event.pointerId === pointer && releasedOutside(event)) cancel();
        if (event.pointerId === pointer && !moved) {
          if (!pastThreshold(event, event.clientX - start[0], event.clientY - start[1])) return;
          moved = true;
          if (grabbed >= 0) actions.current.lift(grabbed);
          else {
            host.setAttribute("data-turning", "");
            stage.current?.setHint(null);
          }
        }
        if (event.pointerId === pointer && grabbed < 0) {
          stage.current?.turnBy(
            (event.clientX - last[0]) * YAW_PER_PIXEL,
            (event.clientY - last[1]) * PITCH_PER_PIXEL,
          );
          setTurned(true);
          last = [event.clientX, event.clientY];
        } else if (event.pointerId === pointer || event.pointerType === "mouse")
          actions.current.showHint(pick(event));
      },
      options,
    );
    host.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerId !== pointer) return;
        const hit = pick(event);
        const wasDrag = moved;
        const wasGrab = grabbed >= 0;
        pointer = null;
        grabbed = -1;
        host.removeAttribute("data-turning");
        if (!wasDrag) actions.current.act(hit);
        else if (wasGrab) {
          actions.current.drop(hit?.cell ?? null);
          setCarried(-1);
        }
        if (event.pointerType !== "mouse") stage.current?.setHint(null);
      },
      options,
    );
    host.addEventListener("pointercancel", cancel, options);
    host.addEventListener(
      "pointerleave",
      () => {
        if (pointer === null) stage.current?.setHint(null);
      },
      options,
    );
    return () => abort.abort();
  }, [building, prepare, status, turn]);

  /* ---------- Клавиатура ---------- */
  const hitAt = (cell: Cell): Hit => ({
    cell,
    index: history.blocks.findIndex((block, i) => i !== carried && sameCell(block, cell)),
  });
  useEffect(() => {
    if (building && cursor) actions.current.showHint(hitAt(cursor));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [building, cursor, history, mode, type, carried]);

  const firstCursor = (): Cell => {
    const top = history.blocks.reduce<Cell | null>(
      (best, block) => (!best || block.y > best.y ? block : best),
      null,
    );
    if (!top) return { x: 0, y: 0, z: 0 };
    return mode === "place"
      ? { x: top.x, y: top.y + 1, z: top.z }
      : { x: top.x, y: top.y, z: top.z };
  };
  const onSceneKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!building || (arrow && event.shiftKey)) {
      if (!arrow) return;
      event.preventDefault();
      stopGlide.current();
      return turn(arrow[0] * KEYBOARD_YAW, -arrow[1] * KEYBOARD_PITCH);
    }
    const level = event.key === "PageUp" ? 1 : event.key === "PageDown" ? -1 : 0;
    if (arrow || level) {
      event.preventDefault();
      if (!cursor) {
        const first = firstCursor();
        setCursor(first);
        return setMessage(placeOf(first));
      }
      const step = arrow ? stage.current?.screenStep(...arrow) : undefined;
      const next = {
        x: cursor.x + (step?.x ?? 0),
        y: cursor.y + level,
        z: cursor.z + (step?.z ?? 0),
      };
      if (!insideGrid(next)) return setMessage(REFUSALS.outside);
      const { index } = hitAt(next);
      setCursor(next);
      return setMessage(
        `${placeOf(next)}, ${index < 0 ? "свободно" : blockName(history.blocks[index].type)}`,
      );
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (cursor) act(hitAt(cursor));
      else setCursor(firstCursor());
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      if (cursor) remove(hitAt(cursor).index);
    } else {
      const chosen = BLOCKS[Number(event.key) - 1];
      if (chosen) choose(chosen.id);
    }
  };
  const onEditorKey = (event: globalThis.KeyboardEvent) => {
    // Safari не ставит фокус на кнопку по клику, поэтому клавиши без фокуса тоже наши.
    const target = event.target as Node;
    if (target !== document.body && !rootRef.current?.contains(target)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (carried >= 0) {
        setCarried(-1);
        setMessage("Перенос отменён");
      } else finish();
    } else if ((event.ctrlKey || event.metaKey) && event.code === "KeyZ" && !event.shiftKey) {
      event.preventDefault();
      stepBack();
    }
  };

  const editorKey = useRef(onEditorKey);
  editorKey.current = onEditorKey;
  useEffect(() => {
    if (!building) return;
    const listen = (event: globalThis.KeyboardEvent) => editorKey.current(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [building]);

  /* ---------- Кнопки ---------- */
  const choose = (id: BlockId) => {
    setType(id);
    switchMode("place");
  };
  const switchMode = (next: Mode) => {
    setMode(next);
    setCarried(-1);
    setMessage("");
    stage.current?.setHint(null);
  };
  const stepBack = () => {
    if (!history.past.length) return;
    setHistory(undo(history));
    setCarried(-1);
    setMessage("Действие отменено");
  };
  const open = async () => {
    stopGlide.current();
    setOpening(true);
    const ready = await prepare();
    if (!alive.current) return;
    setOpening(false);
    if (!ready) return;
    ready.setBuilding(true);
    setLive(true);
    setHistory(startHistory(now.current.history.blocks));
    switchMode("place");
    setBuilding(true);
    hostRef.current?.focus({ preventScroll: true });
  };
  const finish = () => {
    const empty = !history.blocks.length;
    const blocks = empty ? START_FIGURE : history.blocks;
    const stored = saveFigure(blocks);
    setHistory(startHistory(blocks));
    setOwn(!isStartFigure(blocks));
    setCarried(-1);
    setCursor(null);
    setBuilding(false);
    setMessage(
      empty
        ? "Сцена была пустой, вернули исходную фигуру"
        : stored
          ? ""
          : "Браузер не дал сохранить фигуру, она останется до перезагрузки",
    );
    stage.current?.setBlocks(blocks);
    stage.current?.setBuilding(false);
    requestAnimationFrame(() => startButton.current?.focus({ preventScroll: true }));
  };

  const available = status !== "failed";
  const pickedMode = carried >= 0 ? "Нажмите на грань, куда поставить блок" : HINTS[mode];
  return (
    <div ref={rootRef} className="hero-figure">
      <div
        ref={hostRef}
        className="hero-scene"
        data-live={live || undefined}
        data-own={own || undefined}
        data-building={building || undefined}
        data-enabled={available || undefined}
        role={available ? "application" : undefined}
        tabIndex={available ? 0 : undefined}
        aria-label={
          building
            ? "Площадка для сборки. Стрелки двигают клетку, Page Up и Page Down меняют этаж, Enter выполняет действие, Shift со стрелками поворачивает фигуру, Escape завершает"
            : "Фигура из блоков. Стрелки поворачивают"
        }
        onKeyDown={available ? onSceneKey : undefined}
      >
        {children}
        <div ref={mountRef} className="item3d-mount hero-mount" aria-hidden="true" />
      </div>
      {building ? (
        <div className="hero-tools">
          <div className="hero-palette" role="group" aria-label="Блоки">
            {BLOCKS.map((block) => (
              <button
                type="button"
                key={block.id}
                aria-label={block.name}
                title={block.name}
                aria-pressed={mode === "place" && type === block.id}
                onClick={() => choose(block.id)}
              >
                <img
                  src={`/images/models/block-${block.id}-96.webp`}
                  alt=""
                  width={96}
                  height={96}
                />
              </button>
            ))}
          </div>
          <div className="hero-row">
            <div className="hero-modes" role="group" aria-label="Режим">
              {MODES.map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={mode === id}
                  onClick={() => switchMode(id)}
                >
                  <Icon aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="hero-done" onClick={finish}>
              <Check aria-hidden="true" />
              Готово
            </button>
          </div>
          <div className="hero-actions">
            <button type="button" onClick={stepBack} aria-disabled={!history.past.length}>
              <Undo2 aria-hidden="true" />
              Отменить
            </button>
            <button
              type="button"
              aria-disabled={!history.blocks.length}
              onClick={() =>
                history.blocks.length && apply([], "Площадка пустая, начните с любой клетки")
              }
            >
              <Eraser aria-hidden="true" />
              Очистить
            </button>
            <button
              type="button"
              aria-disabled={isStartFigure(history.blocks)}
              onClick={() =>
                !isStartFigure(history.blocks) && apply(START_FIGURE, "Исходная фигура на месте")
              }
            >
              <RotateCcw aria-hidden="true" />
              Вернуть исходную фигуру
            </button>
          </div>
        </div>
      ) : (
        <div className="hero-view-actions" data-hidden={!available || undefined}>
          <div className="hero-view-group">
            <button
              type="button"
              ref={startButton}
              className="hero-build-button"
              disabled={!available}
              aria-busy={opening}
              onClick={() => void open()}
            >
              <Hammer aria-hidden="true" />
              {opening ? "Загружаем блоки" : "Собрать свою"}
            </button>
            {turned && available ? (
              <button
                type="button"
                className="hero-reset-button"
                aria-label="Вернуть ракурс"
                title="Вернуть ракурс"
                onClick={resetView}
              >
                <RotateCcw aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      )}
      <p className="hero-status" role="status">
        {message || (building ? pickedMode : "")}
      </p>
    </div>
  );
}
