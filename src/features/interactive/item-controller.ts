import type { ItemStage } from "./engine";
import {
  attachTurn,
  giveUp3D,
  prefersReducedMotion,
  savesData,
  supports3D,
  whenActive,
  whenIdle,
  whenVisible,
} from "./gestures";
import { clampPitch, PITCH_PER_PIXEL, SCENES, type SceneId, YAW_PER_PIXEL } from "./scenes";

const RESET_MS = 240;
const loadEngine = () => import("./engine");

/**
 * Оживляет одну картинку предмета. Пока её не трогают, на странице остаётся обычный `<img>`.
 * Движок и модель загружаются по намерению, набранный за это время поворот не теряется.
 */
export class ItemController {
  private readonly abort = new AbortController();
  private readonly cleanups: (() => void)[] = [];
  private readonly live = document.createElement("span");
  private readonly mount = document.createElement("span");
  private stage: ItemStage | null = null;
  private loading: Promise<void> | null = null;
  private wanted = false;
  private animation = 0;
  private readonly stopGlide: () => void;
  private yaw: number;
  private pitch: number;

  constructor(
    private readonly host: HTMLElement,
    private readonly scene: SceneId,
    private readonly onTurned: (turned: boolean) => void,
  ) {
    this.yaw = SCENES[scene].yaw;
    this.pitch = SCENES[scene].pitch;
    this.live.className = "item3d-live";
    this.live.setAttribute("aria-hidden", "true");
    this.mount.className = "item3d-mount";
    this.live.append(this.mount);
    host.append(this.live);
    this.stopGlide = attachTurn(
      host,
      {
        onIntent: this.prepare,
        onTurn: (dx, dy) => this.turnBy(dx * YAW_PER_PIXEL, dy * PITCH_PER_PIXEL),
      },
      this.abort.signal,
    );
    // На сенсорном экране наведения нет, поэтому готовимся, когда предмет показался.
    if (window.matchMedia("(hover: none)").matches && !savesData())
      this.cleanups.push(
        whenVisible(host, () => {
          this.cleanups.push(whenActive(() => this.cleanups.push(whenIdle(this.prepare))));
        }),
      );
  }

  prepare = () => {
    if (this.loading || this.abort.signal.aborted || !supports3D()) return;
    this.loading = this.load().catch(() => {
      this.loading = null;
      if (!this.abort.signal.aborted) this.fallBack();
    });
  };

  private async load() {
    const { ItemStage: Item } = await loadEngine().catch((error) => {
      giveUp3D();
      throw error;
    });
    const stage = await Item.create(this.mount, this.scene);
    if (this.abort.signal.aborted) return stage.dispose();
    stage.onLost = () => this.fallBack();
    this.stage = stage;
    if (this.wanted) this.show();
  }

  /** Картинка и холст меняются местами в одном кадре: сначала рисуем, потом показываем. */
  private show() {
    this.wanted = true;
    if (!this.stage) return this.prepare();
    this.stage.turn(this.yaw, this.pitch);
    this.host.setAttribute("data-live", "");
  }

  /** Возвращает исходную картинку и отпускает всё, что занимала сцена. */
  private rest() {
    this.stopGlide();
    cancelAnimationFrame(this.animation);
    this.wanted = false;
    this.yaw = SCENES[this.scene].yaw;
    this.pitch = SCENES[this.scene].pitch;
    this.host.removeAttribute("data-live");
    this.stage?.dispose();
    this.stage = null;
    this.loading = null;
    this.onTurned(false);
  }

  private fallBack() {
    this.rest();
  }

  /** Поворот с клавиатуры: выбег после мыши не должен с ним складываться. */
  nudge = (yaw: number, pitch: number) => {
    this.stopGlide();
    this.turnBy(yaw, pitch);
  };

  turnBy = (yaw: number, pitch: number) => {
    if (!supports3D()) return;
    cancelAnimationFrame(this.animation);
    this.yaw += yaw;
    this.pitch = clampPitch(this.pitch + pitch);
    this.show();
    this.onTurned(true);
  };

  reset = () => {
    this.stopGlide();
    if (!this.stage || prefersReducedMotion()) return this.rest();
    const home = SCENES[this.scene];
    const from = { yaw: this.yaw, pitch: this.pitch };
    // Кратчайшим путём: после трёх оборотов не нужно раскручивать их обратно.
    const delta = ((((home.yaw - from.yaw) % 360) + 540) % 360) - 180;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / RESET_MS));
      const eased = 1 - (1 - progress) ** 3;
      if (progress === 1) return this.rest();
      this.stage?.turn(from.yaw + delta * eased, from.pitch + (home.pitch - from.pitch) * eased);
      this.animation = requestAnimationFrame(step);
    };
    cancelAnimationFrame(this.animation);
    this.animation = requestAnimationFrame(step);
  };

  destroy() {
    this.abort.abort();
    this.cleanups.forEach((cleanup) => cleanup());
    cancelAnimationFrame(this.animation);
    this.stage?.dispose();
    this.stage = null;
    this.live.remove();
    this.host.removeAttribute("data-live");
  }
}
