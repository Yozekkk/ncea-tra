import { RotateCcw } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { on3DUnavailable, supports3D } from "./gestures";
import { type CoverLayers, ItemController } from "./item-controller";
import type { SceneId } from "./scenes";

const KEY_TURNS: Record<string, [number, number]> = {
  ArrowLeft: [-15, 0],
  ArrowRight: [15, 0],
  ArrowUp: [0, -10],
  ArrowDown: [0, 10],
};

export type InteractiveItemApi = {
  hostRef: RefObject<HTMLSpanElement | null>;
  controller: RefObject<ItemController | null>;
  enabled: boolean;
  turned: boolean;
};

/** Состояние предмета живёт рядом с карточкой, чтобы кнопку сброса можно было вынести из ссылки. */
export function useInteractiveItem(
  scene: SceneId | undefined,
  cover?: CoverLayers,
): InteractiveItemApi {
  const hostRef = useRef<HTMLSpanElement>(null);
  const controller = useRef<ItemController | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [turned, setTurned] = useState(false);
  const layers = useRef(cover);
  layers.current = cover;
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !scene || !supports3D()) return;
    const item = new ItemController(host, scene, layers.current, setTurned);
    controller.current = item;
    setEnabled(true);
    const off = on3DUnavailable(() => setEnabled(false));
    return () => {
      off();
      item.destroy();
      controller.current = null;
      setEnabled(false);
      setTurned(false);
    };
  }, [scene]);
  return { hostRef, controller, enabled, turned };
}

/** Видна при фокусе с клавиатуры и после поворота. Стрелки вращают, нажатие возвращает ракурс. */
export function ItemControl({
  item,
  name,
  className = "",
}: {
  item: InteractiveItemApi;
  name: string;
  className?: string;
}) {
  if (!item.enabled) return null;
  const onKeyDown = (event: KeyboardEvent) => {
    const turn = KEY_TURNS[event.key];
    if (turn) item.controller.current?.turnBy(...turn);
    else if (event.key === "Escape") item.controller.current?.reset();
    else return;
    event.preventDefault();
  };
  return (
    <button
      type="button"
      className={`item3d-reset ${className}`}
      data-turned={item.turned || undefined}
      aria-label={`${name}: стрелки поворачивают предмет, нажатие возвращает исходный ракурс`}
      title="Вернуть ракурс"
      onFocus={() => item.controller.current?.prepare()}
      onKeyDown={onKeyDown}
      onClick={() => item.controller.current?.reset()}
    >
      <RotateCcw aria-hidden="true" />
    </button>
  );
}

/** Предмет вне ссылки: картинка, которую можно вращать, и кнопка сброса рядом. */
export function InteractiveItem({
  scene,
  name,
  className = "",
  children,
}: {
  scene: SceneId;
  name: string;
  className?: string;
  /** Готовая картинка этой же сцены: видна до первого поворота и там, где нет WebGL. */
  children: ReactNode;
}) {
  const item = useInteractiveItem(scene);
  return (
    <span className={`item3d-box ${className}`}>
      <span ref={item.hostRef} className="item3d" data-enabled={item.enabled || undefined}>
        {children}
      </span>
      <ItemControl item={item} name={name} />
    </span>
  );
}
