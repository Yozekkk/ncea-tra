import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  type Block,
  BLOCK_LIMIT,
  commit,
  HEIGHT,
  insideGrid,
  isStartFigure,
  parseFigure,
  RADIUS,
  refusal,
  serializeFigure,
  START_FIGURE,
  startHistory,
  undo,
} from "../src/features/interactive/figure.ts";
import { SCENES } from "../src/features/interactive/scenes.ts";

const log = (x: number, y: number, z: number): Block => ({ type: "log", x, y, z });

describe("hero figure", () => {
  it("starts with a valid figure that contains every palette block", () => {
    assert.deepEqual(parseFigure(serializeFigure(START_FIGURE)), [...START_FIGURE]);
    assert.equal(new Set(START_FIGURE.map((block) => block.type)).size, 6);
    assert(isStartFigure([...START_FIGURE].reverse()));
    assert(!isStartFigure(START_FIGURE.slice(1)));
  });

  it("refuses occupied cells, cells outside the grid and blocks over the limit", () => {
    assert.equal(refusal([log(0, 0, 0)], log(0, 0, 0)), "occupied");
    assert.equal(refusal([], log(0, -1, 0)), "outside");
    assert.equal(refusal([], log(RADIUS + 1, 0, 0)), "outside");
    assert.equal(refusal([log(0, 0, 0)], log(0, 1, 0)), null);
    const full: Block[] = [];
    for (let y = 0; y < HEIGHT; y += 1)
      for (let x = -RADIUS; x <= RADIUS && full.length < BLOCK_LIMIT; x += 1)
        full.push(log(x, y, 0));
    assert.equal(full.length, BLOCK_LIMIT);
    assert.equal(refusal(full, log(0, 0, 1)), "limit");
    assert.equal(refusal(full, log(0, 0, 1), true), null);
  });

  it("undoes every action, including clearing the scene", () => {
    const first = commit(startHistory([]), [log(0, 0, 0)]);
    const cleared = commit(first, []);
    assert.deepEqual(undo(cleared).blocks, [log(0, 0, 0)]);
    assert.deepEqual(undo(undo(cleared)).blocks, []);
    assert.equal(undo(startHistory([])).past.length, 0);
  });

  it("drops damaged saved figures", () => {
    for (const text of [null, "", "{", "[]", "[1]", '[["log",0,0]]', '[["tnt",0,0,0]]'])
      assert.equal(parseFigure(text), null, String(text));
    assert.equal(parseFigure('[["log",0,0,0],["chest",0,0,0]]'), null);
    assert.equal(parseFigure('[["log",0.5,0,0]]'), null);
    assert(!insideGrid({ x: 0, y: HEIGHT, z: 0 }));
  });
});

describe("interactive items", () => {
  it("ships a model for every scene part", () => {
    for (const scene of Object.values(SCENES))
      for (const part of scene.parts)
        assert(existsSync(`src/features/interactive/models/${part.file}.glb`), part.file);
  });

  it("ships a preview for every scene", () => {
    for (const id of Object.keys(SCENES))
      assert(existsSync(`public/images/models/${id}-480.webp`), id);
  });

  it("keeps the marketplace static", () => {
    const sources = [
      ...readdirSync("src/features/marketplace").map((name) => `src/features/marketplace/${name}`),
      ...readdirSync("src/routes")
        .filter((name) => name.startsWith("marketplace"))
        .map((name) => `src/routes/${name}`),
    ];
    assert(sources.length > 3);
    for (const source of sources)
      assert(!/features\/interactive|item3d/.test(readFileSync(source, "utf8")), source);
  });
});
