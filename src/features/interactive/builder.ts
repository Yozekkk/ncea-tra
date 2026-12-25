/** Сцена главного экрана: фигура из блоков, подсказка будущего положения и кадрирование. */
import {
  BoxGeometry,
  CanvasTexture,
  EdgesGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import { acquireModel, type Model, releaseModel, Stage } from "./engine";
import {
  type Block,
  type BlockId,
  BLOCK_LIMIT,
  BLOCKS,
  type Cell,
  insideGrid,
  RADIUS,
} from "./figure";
import { clampPitch } from "./scenes";

const FILE = "blocks";
const UNIT = 1 / 16;
export const HERO_VIEW = { yaw: -45, pitch: 30 };
/** Доля меньшей стороны холста, которую занимает описанная сфера фигуры. */
const FILL = 0.97;
const FRAME_EASE_MS = 110;
const SHADOW_CELLS = 2 * RADIUS + 5;
const SHADOW_PIXELS = 16;

export type Hit = {
  /** Блок под указателем, -1 для площадки. */
  index: number;
  /** Клетка вплотную к грани под указателем. */
  cell: Cell;
};

export class HeroStage extends Stage {
  yaw = HERO_VIEW.yaw;
  pitch = HERO_VIEW.pitch;
  private blocks: readonly Block[] = [];
  private readonly turntable = new Group();
  private readonly content = new Group();
  private readonly meshes = new Map<BlockId, InstancedMesh>();
  private readonly ghost: Mesh;
  private readonly ghostMaterial: MeshLambertMaterial;
  private readonly outline: LineSegments;
  private readonly outlineMaterial = new LineBasicMaterial({ color: 0xc93b08 });
  private readonly grid: LineSegments;
  private readonly shadowCanvas = document.createElement("canvas");
  private readonly shadowTexture: CanvasTexture;
  private readonly own: { dispose(): void }[] = [];
  private readonly ray = new Raycaster();
  private readonly center = new Vector3();
  private readonly goal = new Vector3();
  private radius = 0;
  private goalRadius = 1;
  private frameTime = 0;
  private building = false;

  static async create(mount: HTMLElement) {
    const models = await acquireModel(FILE);
    try {
      return new HeroStage(mount, models);
    } catch (error) {
      releaseModel(FILE);
      throw error;
    }
  }

  private constructor(
    mount: HTMLElement,
    private readonly models: Map<string, Model>,
  ) {
    super(mount);
    for (const { id } of BLOCKS) {
      const { geometry, material } = models.get(id)!;
      const mesh = new InstancedMesh(geometry, material, BLOCK_LIMIT);
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.meshes.set(id, mesh);
      this.content.add(mesh);
      this.own.push(mesh);
    }
    const first = models.get(BLOCKS[0].id)!;
    this.ghostMaterial = new MeshLambertMaterial({
      map: first.material.map,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.ghost = new Mesh(first.geometry, this.ghostMaterial);
    this.ghost.scale.setScalar(UNIT);
    const box = new BoxGeometry(1.02, 1.02, 1.02);
    const edges = new EdgesGeometry(box);
    box.dispose();
    this.outline = new LineSegments(edges, this.outlineMaterial);
    this.grid = new LineSegments(
      new BufferGeometry(),
      new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    );
    this.grid.frustumCulled = false;
    this.ghost.visible = this.outline.visible = this.grid.visible = false;

    this.shadowCanvas.width = this.shadowCanvas.height = SHADOW_CELLS * SHADOW_PIXELS;
    this.shadowTexture = new CanvasTexture(this.shadowCanvas);
    const plane = new PlaneGeometry(SHADOW_CELLS, SHADOW_CELLS).rotateX(-Math.PI / 2);
    const shadowMaterial = new MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      depthWrite: false,
    });
    const shadow = new Mesh(plane, shadowMaterial);
    shadow.position.set(0.5, -0.012, 0.5);
    shadow.renderOrder = -1;

    this.content.add(shadow, this.grid, this.ghost, this.outline);
    this.turntable.add(this.content);
    this.root.add(this.turntable);
    this.own.push(
      this.ghostMaterial,
      this.outlineMaterial,
      edges,
      this.grid.geometry,
      this.grid.material as LineBasicMaterial,
      this.shadowTexture,
      plane,
      shadowMaterial,
    );
    this.onFrame = (time) => this.place(time);
  }

  /** `hidden` не рисуется: этот блок сейчас переносят. */
  setBlocks(blocks: readonly Block[], hidden = -1) {
    this.blocks = blocks;
    const matrix = new Matrix4();
    const counts = new Map<BlockId, number>();
    blocks.forEach((block, index) => {
      if (index === hidden) return;
      const count = counts.get(block.type) ?? 0;
      matrix.makeScale(UNIT, UNIT, UNIT).setPosition(block.x, block.y, block.z);
      this.meshes.get(block.type)!.setMatrixAt(count, matrix);
      counts.set(block.type, count + 1);
    });
    for (const [type, mesh] of this.meshes) {
      mesh.count = counts.get(type) ?? 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.drawShadow(hidden);
    this.reframe();
    this.invalidate();
  }

  setBuilding(building: boolean) {
    this.building = building;
    this.grid.visible = building;
    if (!building) this.setHint(null);
    this.reframe(!building);
    this.invalidate();
  }

  turnBy(yaw: number, pitch: number) {
    this.yaw += yaw;
    this.pitch = clampPitch(this.pitch + pitch);
    this.invalidate();
  }

  /** Полупрозрачный блок на месте установки или рамка вокруг выбранного блока. */
  setHint(
    hint: { cell: Cell; type?: BlockId; allowed?: boolean } | null,
    outline = Boolean(hint && !hint.type),
  ) {
    const model = hint?.type && this.models.get(hint.type);
    this.ghost.visible = Boolean(model);
    this.outline.visible = Boolean(hint) && (outline || hint?.allowed === false);
    if (hint) {
      const { x, y, z } = hint.cell;
      if (model) {
        this.ghost.geometry = model.geometry;
        this.ghost.position.set(x, y, z);
        this.ghostMaterial.color.set(hint.allowed === false ? 0xff7a66 : 0xffffff);
      }
      this.outline.position.set(x + 0.5, y + 0.5, z + 0.5);
    }
    this.invalidate();
  }

  /** Луч из точки экрана: ближайшая грань блока или площадка основания. */
  pick(clientX: number, clientY: number, skip = -1): Hit | null {
    const rect = this.mount.getBoundingClientRect();
    const point = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((clientY - rect.top) / rect.height) * 2,
    );
    this.root.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.ray.setFromCamera(point, this.camera);
    const ray = this.ray.ray.applyMatrix4(new Matrix4().copy(this.content.matrixWorld).invert());
    const from = ray.origin.toArray();
    const to = ray.direction.toArray();

    let best = Infinity;
    let hit: Hit | null = null;
    this.blocks.forEach((block, index) => {
      if (index === skip) return;
      const low = [block.x, block.y, block.z];
      let near = -Infinity;
      let far = Infinity;
      let face = 0;
      for (let axis = 0; axis < 3; axis += 1) {
        const a = (low[axis] - from[axis]) / to[axis];
        const b = (low[axis] + 1 - from[axis]) / to[axis];
        if (Math.min(a, b) > near) {
          near = Math.min(a, b);
          face = axis;
        }
        far = Math.min(far, Math.max(a, b));
      }
      if (near > far || far < 0 || near >= best) return;
      best = near;
      low[face] -= Math.sign(to[face]);
      hit = { index, cell: { x: low[0], y: low[1], z: low[2] } };
    });
    const ground = -from[1] / to[1];
    if (to[1] < 0 && ground > 0 && ground < best) {
      const cell = {
        x: Math.floor(from[0] + to[0] * ground),
        y: 0,
        z: Math.floor(from[2] + to[2] * ground),
      };
      return insideGrid(cell) ? { index: -1, cell } : null;
    }
    return hit;
  }

  /** Стрелки двигают клетку так, как её видно с текущего ракурса. */
  screenStep(right: number, away: number) {
    const angle = MathUtils.degToRad(this.yaw);
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    // Направление «от зрителя» всегда перпендикулярно «вправо», даже когда камера смотрит в угол.
    const side = Math.abs(x) >= Math.abs(z) ? [Math.sign(x), 0] : [0, Math.sign(z)];
    return { x: right * side[0] + away * side[1], z: right * side[1] - away * side[0] };
  }

  /**
   * В режиме сборки кадр меняется, только когда постройка перестала помещаться или стала
   * заметно меньше: иначе грань уезжала бы из-под курсора после каждого блока.
   */
  private reframe(force = !this.building) {
    const corners: Vector3[] = [];
    for (const { x, y, z } of this.blocks)
      for (let bit = 0; bit < 8; bit += 1)
        corners.push(new Vector3(x + (bit & 1), y + ((bit >> 1) & 1), z + (bit >> 2)));
    const { center, radius } = enclosingSphere(corners);
    // Запас в полклетки оставляет место для подсказки снаружи фигуры.
    const needed = this.building ? Math.max(radius + 0.6, 2.4) : Math.max(radius, 1.2);
    const reach = center.distanceTo(this.goal) + needed;
    if (!force && this.radius && reach <= this.goalRadius * 1.02 && needed > this.goalRadius * 0.6)
      return;
    this.goal.copy(center);
    this.goalRadius = needed;
    gridAround(this.grid.geometry, center.x, center.z, needed * 1.15);
    if (!this.radius) this.settle();
  }

  /** Сразу ставит камеру в конечное положение, без плавного подъезда. */
  settle() {
    this.center.copy(this.goal);
    this.radius = this.goalRadius;
    this.invalidate();
  }

  private place(time: number) {
    const step = 1 - Math.exp(-Math.min(64, Math.max(0, time - this.frameTime)) / FRAME_EASE_MS);
    this.frameTime = time;
    this.center.lerp(this.goal, step);
    this.radius += (this.goalRadius - this.radius) * step;
    const left = this.center.distanceTo(this.goal) + Math.abs(this.goalRadius - this.radius);
    if (left < 0.004) {
      this.center.copy(this.goal);
      this.radius = this.goalRadius;
    }
    const { camera, aspect } = this;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2)) * Math.min(1, aspect) * FILL;
    const distance = this.radius / Math.sin(Math.atan(half));
    const pitch = MathUtils.degToRad(this.pitch);
    camera.position.set(0, Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, 0, 0);
    const depth = this.radius + SHADOW_CELLS;
    camera.near = Math.max(0.1, distance - depth);
    camera.far = distance + depth;
    this.content.position.copy(this.center).negate();
    this.turntable.rotation.y = MathUtils.degToRad(this.yaw);
    return left >= 0.004;
  }

  /** Мягкая тень только под блоками, которые стоят на площадке. */
  private drawShadow(hidden: number) {
    const context = this.shadowCanvas.getContext("2d")!;
    const { width } = this.shadowCanvas;
    context.clearRect(0, 0, width, width);
    context.save();
    context.shadowColor = "rgba(20, 16, 24, 0.5)";
    context.shadowBlur = SHADOW_PIXELS * 0.9;
    context.shadowOffsetX = width * 2;
    context.fillStyle = "#000";
    context.beginPath();
    this.blocks.forEach(({ x, y, z }, index) => {
      if (index === hidden || y > 0) return;
      const origin = RADIUS + 2;
      context.rect(
        (x + origin) * SHADOW_PIXELS - width * 2,
        (z + origin) * SHADOW_PIXELS,
        SHADOW_PIXELS,
        SHADOW_PIXELS,
      );
    });
    context.fill();
    context.restore();
    this.shadowTexture.needsUpdate = true;
  }

  dispose() {
    super.dispose();
    this.own.forEach((item) => item.dispose());
    releaseModel(FILE);
  }
}

/** Почти наименьшая сфера вокруг точек: центр шаг за шагом сдвигается к самой дальней из них. */
function enclosingSphere(points: readonly Vector3[]) {
  const center = new Vector3(0.5, 0.5, 0.5);
  if (!points.length) return { center, radius: 0 };
  let farthest = points[0];
  let radius = 0;
  for (let step = 1; step <= 80; step += 1) {
    radius = 0;
    for (const point of points) {
      const distance = point.distanceTo(center);
      if (distance > radius) {
        radius = distance;
        farthest = point;
      }
    }
    if (step < 80) center.addScaledVector(farthest.clone().sub(center), 1 / (step + 1));
  }
  return { center, radius };
}

/** Сетка видна только рядом с постройкой и тает к краям, поэтому у сцены нет рамки. */
function gridAround(geometry: BufferGeometry, centerX: number, centerZ: number, reach: number) {
  const points: number[] = [];
  const colors: number[] = [];
  const add = (x: number, z: number) => {
    const fade = Math.max(0, 1 - Math.hypot(x - centerX, z - centerZ) / reach);
    points.push(x, 0, z);
    colors.push(0.09, 0.09, 0.1, fade * 0.34);
  };
  const end = RADIUS + 1;
  for (let line = -RADIUS; line <= end; line += 1)
    for (let cell = -RADIUS; cell < end; cell += 1) {
      add(line, cell);
      add(line, cell + 1);
      add(cell, line);
      add(cell + 1, line);
    }
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 4));
}
