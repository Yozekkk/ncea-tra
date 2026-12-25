/**
 * Общий 3D-движок сайта. На все карточки и главный экран один WebGL-контекст: его холст
 * переезжает к тому предмету, который сейчас вращают, а у прежнего остаётся последний кадр.
 * Кадры рисуются только по запросу, в покое цикла отрисовки нет.
 */
import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  type Material,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SCENES, type SceneId } from "./scenes";
import { MODEL_URLS } from "./assets";

const FOV = 22;
const MAX_PIXEL_RATIO = 2;
const MAX_PIXELS = 1_800_000;
/** Столько моделей без владельца остаётся в памяти на случай возврата к карточке. */
const SPARE_MODELS = 6;

/* ---------- Модели ---------- */
export type Model = { geometry: BufferGeometry; material: MeshBasicMaterial };
type ModelFile = Map<string, Model>;
type CacheEntry = { promise: Promise<ModelFile>; users: number };
const cache = new Map<string, CacheEntry>();

/**
 * Освещение как в игре: у каждой стороны блока своя постоянная яркость, источников света нет.
 * Поэтому верх блока показывает текстуру ровно в тех цветах, в которых она нарисована.
 * Плоские предметы игра рисует без затенения лицевой стороны.
 */
function faceShades(normals: BufferAttribute, flat: boolean) {
  const colors = new Float32Array(normals.count * 3);
  for (let index = 0; index < normals.count; index += 1) {
    const [x, y, z] = [normals.getX(index), normals.getY(index), normals.getZ(index)];
    const shade = x * x * 0.6 + y * y * (y > 0 ? 1 : 0.5) + z * z * (flat ? 1 : 0.8);
    colors.fill(Math.min(1, shade) ** 2.2, index * 3, index * 3 + 3);
  }
  return new BufferAttribute(colors, 3);
}

/** Разворачивает сжатые координаты и вписывает масштаб узла: так модель годится и для instancing. */
function toModel(mesh: Mesh): Model {
  mesh.updateWorldMatrix(true, false);
  const source = mesh.geometry as BufferGeometry;
  const packed = source.getAttribute("position");
  const positions = new Float32Array(packed.count * 3);
  const point = new Vector3();
  for (let index = 0; index < packed.count; index += 1)
    point
      .fromBufferAttribute(packed, index)
      .applyMatrix4(mesh.matrixWorld)
      .toArray(positions, index * 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  for (const name of ["normal", "uv"]) geometry.setAttribute(name, source.getAttribute(name));
  geometry.setIndex(source.getIndex());
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const normals = geometry.getAttribute("normal") as BufferAttribute;
  geometry.setAttribute("color", faceShades(normals, max.z - min.z <= 2));
  const { map } = mesh.material as MeshBasicMaterial;
  return { geometry, material: new MeshBasicMaterial({ map, vertexColors: true }) };
}

async function loadFile(file: string): Promise<ModelFile> {
  const { scene } = await new GLTFLoader().loadAsync(MODEL_URLS[file]);
  const models: ModelFile = new Map();
  scene.traverse((object: Object3D) => {
    if ((object as Mesh).isMesh) models.set(object.name, toModel(object as Mesh));
  });
  return models;
}

function disposeFile(models: ModelFile) {
  for (const { geometry, material } of models.values()) {
    geometry.dispose();
    material.map?.dispose();
    material.dispose();
  }
}

/** Каждый вызов нужно закрыть через `releaseModel`: общий ресурс живёт, пока им пользуются. */
export function acquireModel(file: string): Promise<ModelFile> {
  let entry = cache.get(file);
  if (!entry) {
    entry = { promise: loadFile(file), users: 0 };
    entry.promise.catch(() => cache.delete(file));
  }
  entry.users += 1;
  // Повторная запись переносит файл в конец очереди на удаление.
  cache.delete(file);
  cache.set(file, entry);
  return entry.promise;
}

export function releaseModel(file: string) {
  const entry = cache.get(file);
  if (!entry) return;
  entry.users -= 1;
  const spare = [...cache].filter(([, item]) => item.users <= 0);
  for (const [name, item] of spare.slice(0, Math.max(0, spare.length - SPARE_MODELS))) {
    cache.delete(name);
    item.promise.then(disposeFile, () => undefined);
  }
}

/* ---------- Рендерер ---------- */
let renderer: WebGLRenderer | null = null;
let active: Stage | null = null;
let lost = false;
let frame = 0;
const stages = new Set<Stage>();

const world = new Scene();

function getRenderer() {
  if (renderer) return renderer;
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "default" });
  const canvas = renderer.domElement;
  canvas.className = "item3d-canvas";
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    active = null;
    canvas.remove();
    for (const stage of [...stages]) stage.onLost();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
  });
  return renderer;
}

/** Холст уходит к новой сцене, прежняя запоминает последний кадр. */
function handOver(next: Stage) {
  active?.freeze();
  active = next;
}

/** Место для предмета: собственная камера и содержимое, холст общий. */
export class Stage {
  readonly root = new Group();
  readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  /** Вызывается перед кадром. Возвращает true, пока движение не закончено. */
  onFrame: ((time: number) => boolean) | null = null;
  onLost: () => void = () => undefined;
  private still = document.createElement("canvas");
  private observer: ResizeObserver;
  private width = 0;
  private height = 0;

  constructor(readonly mount: HTMLElement) {
    if (lost) throw new Error("WebGL context is lost");
    getRenderer();
    this.still.className = "item3d-canvas";
    this.still.hidden = true;
    mount.append(this.still);
    stages.add(this);
    this.observer = new ResizeObserver(() => {
      if (mount.clientWidth !== this.width || mount.clientHeight !== this.height) this.draw();
    });
    this.observer.observe(mount);
  }

  get aspect() {
    return (this.mount.clientWidth || 1) / (this.mount.clientHeight || 1);
  }

  /** Рисует кадр сразу. Холст при необходимости переезжает сюда от прежнего предмета. */
  draw(time = performance.now()) {
    if (lost || !stages.has(this)) return false;
    const gl = getRenderer();
    const width = this.mount.clientWidth;
    const height = this.mount.clientHeight;
    if (!width || !height) return false;
    if (active !== this) handOver(this);
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      MAX_PIXEL_RATIO,
      Math.sqrt(MAX_PIXELS / (width * height)),
    );
    if (gl.getPixelRatio() !== ratio) gl.setPixelRatio(ratio);
    const canvas = gl.domElement;
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio))
      gl.setSize(width, height, false);
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    const moving = this.onFrame?.(time) ?? false;
    this.camera.updateProjectionMatrix();
    world.add(this.root);
    gl.render(world, this.camera);
    world.remove(this.root);
    if (canvas.parentNode !== this.mount) this.mount.append(canvas);
    this.still.hidden = true;
    return moving;
  }

  /** Просит один кадр. Скрытая вкладка кадров не получает, это делает сам браузер. */
  invalidate() {
    if (active !== this && !this.draw()) return;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  /** Оставляет последний кадр обычной картинкой и отпускает общий холст. */
  freeze() {
    const gl = getRenderer();
    world.add(this.root);
    gl.render(world, this.camera);
    world.remove(this.root);
    const canvas = gl.domElement;
    this.still.width = canvas.width;
    this.still.height = canvas.height;
    this.still.getContext("2d")?.drawImage(canvas, 0, 0);
    this.still.hidden = false;
  }

  dispose() {
    stages.delete(this);
    this.observer.disconnect();
    this.still.width = 0;
    this.still.remove();
    if (active === this) {
      active = null;
      renderer?.domElement.remove();
    }
  }
}

function tick(time: number) {
  frame = 0;
  if (active?.draw(time)) frame = requestAnimationFrame(tick);
}

/* ---------- Предмет карточки ---------- */
let shadowTexture: CanvasTexture | null = null;
const shadowPlane = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
let shadowMaterial: Material | null = null;
function contactShadow() {
  if (!shadowMaterial) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d")!;
    const fade = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgba(16, 14, 20, 0.42)");
    fade.addColorStop(0.55, "rgba(16, 14, 20, 0.2)");
    fade.addColorStop(1, "rgba(16, 14, 20, 0)");
    context.fillStyle = fade;
    context.fillRect(0, 0, 64, 64);
    shadowTexture = new CanvasTexture(canvas);
    shadowMaterial = new MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
    });
  }
  return new Mesh(shadowPlane, shadowMaterial);
}

export class ItemStage extends Stage {
  private turntable = new Group();
  private radius = 1;
  private files: string[] = [];
  yaw: number;
  pitch: number;

  private constructor(
    mount: HTMLElement,
    private readonly id: SceneId,
  ) {
    super(mount);
    this.yaw = SCENES[id].yaw;
    this.pitch = SCENES[id].pitch;
    this.onFrame = () => this.place();
  }

  /** Модели должны быть уже загружены через `acquireModel`; сцена забирает владение ими. */
  static async create(mount: HTMLElement, id: SceneId) {
    const spec = SCENES[id];
    const files = await Promise.all(spec.parts.map((part) => acquireModel(part.file)));
    const release = () => spec.parts.forEach((part) => releaseModel(part.file));
    let stage: ItemStage;
    try {
      stage = new ItemStage(mount, id);
    } catch (error) {
      release();
      throw error;
    }
    stage.files = spec.parts.map((part) => part.file);
    const content = new Group();
    spec.parts.forEach((part, index) => {
      const model =
        "node" in part && part.node ? files[index].get(part.node) : [...files[index].values()][0];
      if (!model) return;
      const mesh = new Mesh(model.geometry, model.material);
      if ("at" in part && part.at) mesh.position.set(...(part.at as [number, number, number]));
      if ("turn" in part && part.turn)
        mesh.rotation.set(...(part.turn.map(MathUtils.degToRad) as [number, number, number]));
      content.add(mesh);
    });
    const box = new Box3().setFromObject(content, true);
    const center = box.getCenter(new Vector3());
    content.position.copy(center).negate();
    // Радиус по вершинам, а не по углам коробки: предмет крупнее и всё равно не обрезается.
    const sphere = new Sphere(new Vector3(), 0);
    const point = new Vector3();
    content.updateMatrixWorld(true);
    for (const mesh of content.children as Mesh[]) {
      const positions = mesh.geometry.getAttribute("position");
      for (let index = 0; index < positions.count; index += 1) {
        point.fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld);
        sphere.radius = Math.max(sphere.radius, point.length());
      }
    }
    stage.radius = sphere.radius;
    const size = box.getSize(new Vector3());
    const shadow = contactShadow();
    shadow.scale.set(size.x * 1.5, 1, size.z * 1.5);
    shadow.position.y = -size.y / 2 - 0.05;
    stage.turntable.add(content, shadow);
    stage.root.add(stage.turntable);
    return stage;
  }

  private place() {
    const { frame: fit } = SCENES[this.id];
    const { camera, aspect } = this;
    // Размер задан в долях ширины, угол обзора в Three.js вертикальный.
    const half = Math.tan(MathUtils.degToRad(FOV / 2)) * aspect * fit.size;
    const distance = this.radius / Math.sin(Math.atan(half));
    const pitch = MathUtils.degToRad(this.pitch);
    camera.position.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, 0, 0);
    camera.near = distance - this.radius * 1.6;
    camera.far = distance + this.radius * 1.6;
    camera.setViewOffset(
      1000 * aspect,
      1000,
      (0.5 - fit.x) * 1000 * aspect,
      (0.5 - fit.y) * 1000,
      1000 * aspect,
      1000,
    );
    this.turntable.rotation.y = MathUtils.degToRad(this.yaw);
    return false;
  }

  turn(yaw: number, pitch: number) {
    this.yaw = yaw;
    this.pitch = pitch;
    this.invalidate();
  }

  dispose() {
    super.dispose();
    this.files.forEach(releaseModel);
    this.files = [];
  }
}
