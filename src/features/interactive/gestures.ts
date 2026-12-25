/** Общие жесты вращения. Файл лёгкий и попадает в основной код страницы, Three.js здесь нет. */

const MOUSE_THRESHOLD = 4;
const TOUCH_THRESHOLD = 8;

export type TurnHandlers = {
  /** Посетитель навёл курсор, коснулся или вот-вот начнёт вращать. */
  onIntent?: () => void;
  onStart?: () => void;
  onTurn: (dx: number, dy: number) => void;
  onEnd?: () => void;
};

/** Клик сразу после перетаскивания не должен открыть ссылку, на которой лежит предмет. */
export function swallowNextClick() {
  const stop = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  window.addEventListener("click", stop, { capture: true, once: true });
  window.setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 60);
}

export const pastThreshold = (event: PointerEvent, dx: number, dy: number) =>
  Math.hypot(dx, dy) > (event.pointerType === "mouse" ? MOUSE_THRESHOLD : TOUCH_THRESHOLD);

/** Кнопку отпустили за краем окна, и `pointerup` до страницы не дошёл. */
export const releasedOutside = (event: { pointerType: string; buttons: number }) =>
  event.pointerType === "mouse" && !(event.buttons & 1);

/**
 * Вращение мышью и пальцем. По вертикали палец прокручивает страницу: это решает браузер
 * по `touch-action: pan-y pinch-zoom`, а сюда в таком случае приходит `pointercancel`.
 */
export function attachTurn(host: HTMLElement, handlers: TurnHandlers, signal: AbortSignal) {
  let pointer: number | null = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let turning = false;

  const finish = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    if (!turning) return;
    turning = false;
    if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
    host.removeAttribute("data-turning");
    if (event.type === "pointerup") swallowNextClick();
    handlers.onEnd?.();
  };
  const options = { signal };
  host.addEventListener("pointerenter", () => handlers.onIntent?.(), options);
  host.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      handlers.onIntent?.();
      pointer = event.pointerId;
      startX = lastX = event.clientX;
      startY = lastY = event.clientY;
    },
    options,
  );
  host.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId !== pointer) return;
      if (releasedOutside(event)) return finish(event);
      if (!turning) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (!pastThreshold(event, dx, dy)) return;
        if (event.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx)) return;
        turning = true;
        host.setPointerCapture(event.pointerId);
        host.setAttribute("data-turning", "");
        handlers.onStart?.();
      }
      handlers.onTurn(event.clientX - lastX, event.clientY - lastY);
      lastX = event.clientX;
      lastY = event.clientY;
    },
    options,
  );
  host.addEventListener("pointerup", finish, options);
  host.addEventListener("pointercancel", finish, options);
  // Без этого браузер начинает перетаскивать саму картинку или ссылку.
  host.addEventListener("dragstart", (event) => event.preventDefault(), options);
}

/** Первый показ на экране. Один наблюдатель на все предметы. */
const waiting = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;
export function whenVisible(element: Element, callback: () => void) {
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      waiting.get(entry.target)?.();
      waiting.delete(entry.target);
      observer?.unobserve(entry.target);
    }
  });
  waiting.set(element, callback);
  observer.observe(element);
  return () => {
    waiting.delete(element);
    observer?.unobserve(element);
  };
}

export function whenIdle(callback: () => void) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = globalThis.setTimeout(callback, 400);
  return () => globalThis.clearTimeout(id);
}

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const savesData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/* ---------- Доступность 3D ---------- */
let supported: boolean | null = null;
const listeners = new Set<() => void>();
export function supports3D() {
  if (supported !== null) return supported;
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    supported = Boolean(probe);
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}
/** Движок не загрузился или WebGL не запустился: дальше на странице только картинки. */
export function giveUp3D() {
  supported = false;
  listeners.forEach((listener) => listener());
}
export function on3DUnavailable(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
