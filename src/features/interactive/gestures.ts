/** Общие жесты вращения. Файл лёгкий и попадает в основной код страницы, Three.js здесь нет. */

const MOUSE_THRESHOLD = 4;
const TOUCH_THRESHOLD = 8;
/** Инерция: за это время скорость падает в e раз. Полный выбег короче секунды. */
const GLIDE_MS = 190;
const GLIDE_MIN_SPEED = 0.02;
const GLIDE_MAX_SPEED = 2.4;
/** Если палец замер перед отпусканием дольше, предмет остаётся на месте. */
const GLIDE_PAUSE_MS = 70;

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
  let speedX = 0;
  let speedY = 0;
  let movedAt = 0;
  let glide = 0;
  const stop = () => cancelAnimationFrame(glide);
  signal.addEventListener("abort", stop, { once: true });
  const coast = () => {
    let before = performance.now();
    if (before - movedAt > GLIDE_PAUSE_MS || prefersReducedMotion()) return;
    const step = (time: number) => {
      const passed = Math.min(50, Math.max(0, time - before));
      before = time;
      handlers.onTurn(speedX * passed, speedY * passed);
      const fade = Math.exp(-passed / GLIDE_MS);
      speedX *= fade;
      speedY *= fade;
      if (Math.hypot(speedX, speedY) > GLIDE_MIN_SPEED) glide = requestAnimationFrame(step);
    };
    if (Math.hypot(speedX, speedY) > GLIDE_MIN_SPEED) glide = requestAnimationFrame(step);
  };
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
    if (event.type === "pointerup") {
      swallowNextClick();
      coast();
    }
    handlers.onEnd?.();
  };
  const options = { signal };
  host.addEventListener("pointerenter", () => handlers.onIntent?.(), options);
  host.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      stop();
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
        speedX = speedY = 0;
        movedAt = event.timeStamp;
        host.setPointerCapture(event.pointerId);
        host.setAttribute("data-turning", "");
        handlers.onStart?.();
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      const passed = Math.max(4, event.timeStamp - movedAt);
      const limit = (speed: number) => Math.min(GLIDE_MAX_SPEED, Math.max(-GLIDE_MAX_SPEED, speed));
      // Сглаживание убирает рывок от последнего случайного движения руки.
      speedX = limit(speedX * 0.6 + (dx / passed) * 0.4);
      speedY = limit(speedY * 0.6 + (dy / passed) * 0.4);
      movedAt = event.timeStamp;
      handlers.onTurn(dx, dy);
      lastX = event.clientX;
      lastY = event.clientY;
    },
    options,
  );
  host.addEventListener("pointerup", finish, options);
  host.addEventListener("pointercancel", finish, options);
  // Без этого браузер начинает перетаскивать саму картинку или ссылку.
  host.addEventListener("dragstart", (event) => event.preventDefault(), options);
  /** Останавливает выбег: нужно перед возвратом ракурса и поворотом с клавиатуры. */
  return stop;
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
/** Быстрый ответ для первого показа. Настоящая проба занимает основной поток, она ждёт посетителя. */
export const expects3D = () => supported ?? "WebGL2RenderingContext" in window;
export function supports3D() {
  if (supported !== null) return supported;
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    supported = Boolean(probe);
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supported = false;
  }
  if (!supported) giveUp3D();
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

const ACTIVITY = ["pointerdown", "pointermove", "touchstart", "wheel", "keydown"];

/** Первое действие посетителя на странице. До него 3D не загружается и не мешает показу страницы. */
export function whenActive(run: () => void) {
  const abort = new AbortController();
  const start = () => {
    abort.abort();
    run();
  };
  for (const name of ACTIVITY)
    window.addEventListener(name, start, { passive: true, signal: abort.signal });
  return () => abort.abort();
}
