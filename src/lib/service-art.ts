import type { SceneId } from "@/features/interactive/scenes";

/** Картинка сцены до первого поворота: нарисована тем же движком и с того же ракурса. */
export const scenePreview = (scene: SceneId) => `/images/models/${scene}-480.webp`;
export const scenePreviewSet = (scene: SceneId) =>
  `/images/models/${scene}-240.webp 240w, /images/models/${scene}-480.webp 480w`;

/** Композиции карточек «Разработка и контент» на главной. */
export const SERVICE_SCENES = {
  plugins: "service-plugins",
  modpacks: "service-modpacks",
  "server-setup": "service-server",
  websites: "service-websites",
  design: "service-design",
  events: "service-events",
} as const satisfies Record<string, SceneId>;

/** Блоки страниц отдельных услуг, по кругу. */
export const SERVICE_BLOCKS = [
  "block-tech",
  "block-chest",
  "block-crafter",
  "block-bookshelf",
  "block-enchanting",
  "block-log",
] as const satisfies readonly SceneId[];
