import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();

let lastBattleCb = null;
const battleLog = [];
const st = {
  mapId: "field_start", x: 10, y: 9, dir: "right", gold: 100, flags: {},
  party: [{ name: "ゆうしゃ", lv: 15, hp: 150, maxHp: 150 }]
};

const tileLegend = { ".": { solid: false }, "#": { solid: true } };
const _origSetInterval = globalThis.setInterval;
const _origClearInterval = globalThis.clearInterval;
globalThis.setInterval = () => 0;
globalThis.clearInterval = () => {};
globalThis.window = globalThis;
globalThis.window.addEventListener = () => {};
globalThis.window.innerWidth = 1024;
globalThis.document = {
  readyState: "complete",
  head: { appendChild: () => {} },
  body: { appendChild: () => {}, querySelectorAll: () => [] },
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({
    style: {},
    classList: { add: () => {}, remove: () => {}, contains: () => false },
    setAttribute: () => {},
    getAttribute: () => null,
    appendChild: () => {},
    remove: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 })
  }),
  addEventListener: () => {}
};
globalThis.SL = {
  Maps: { TILE_LEGEND: tileLegend },
  State: { get: () => st, addItem: () => {}, addGold: (g) => { st.gold += g; }, markDirty: () => {} },
  Monsters: { get: (id) => ({ id, name: id, hp: 40, atk: 12, def: 6, exp: 15, gold: 20, subject: "算数", skills: [] }) },
  Audio: { playSE: () => {} },
  UI: {
    isBusy: () => false,
    updateHUD: () => {},
    showToast: () => {},
    say: (_sp, _lines, cb) => { if (cb) cb(); }
  },
  Battle: {
    isActive: () => false,
    start: (sp, bg, cb) => { battleLog.push({ sp, bg }); lastBattleCb = cb; }
  }
};

require(path.join(root, "v11_packs/v19_explore_growth.js"));
const EG = globalThis.SL.V19ExploreGrowth;
assert.ok(EG, "SL.V19ExploreGrowth loaded");

// 1. 総数50体維持 & 全マップ同時出現最大2体
const allIds = Object.values(EG.ELITE_SYMBOLS).flat().map((e) => e.id);
assert.equal(allIds.length, 50, "50 elites preserved");
const mkMap = (id) => ({
  id,
  grid: Array.from({ length: 20 }, (_, y) => (y === 0 || y === 19 ? "#".repeat(26) : "#" + ".".repeat(24) + "#")),
  warps: [], npcs: [], chests: [], triggers: []
});
for (const mId of Object.keys(EG.ELITE_SYMBOLS)) {
  const rts = EG.ensureEliteRuntime(mkMap(mId));
  assert.ok(rts.length <= 2 && rts.length >= 1, `map ${mId} active count <= 2 (actual=${rts.length})`);
}

// 2. 接触だけで戦闘開始 & 勝利で消滅（同一マップ内では復活しない）
const fieldMap = mkMap("field_start");
const otherMap = mkMap("shrine_wisdom");
const rtsField1 = EG.ensureEliteRuntime(fieldMap);
assert.equal(rtsField1.length, 2, "field_start capped at 2");
const targetRt = rtsField1[0];
assert.equal(EG.isEliteBlocked(fieldMap, targetRt.x, targetRt.y), true, "active elite blocks tile");
const bumped = EG.onBumpElite(fieldMap, st, targetRt.x, targetRt.y);
assert.equal(bumped, true, "bump starts battle without interact key");
assert.ok(battleLog.length >= 1 && typeof lastBattleCb === "function", "Battle.start called");
lastBattleCb("victory");

assert.equal(targetRt.defeated, true, "defeated flag set on victory");
assert.equal(EG.isEliteBlocked(fieldMap, targetRt.x, targetRt.y), false, "defeated elite removed from collision");
assert.equal(EG.getEliteAt(fieldMap, targetRt.x, targetRt.y), null, "defeated elite not returned by getEliteAt");

// 同一マップ滞在中（updateElites / ensureEliteRuntime）でも消えたまま
EG.updateElites(fieldMap, st, 1);
assert.equal(EG.ensureEliteRuntime(fieldMap).filter((r) => !r.defeated).length, 1, "still 1 remaining in same map");

// 3. 別マップへ移動してから戻ると復活（最大2体）
EG.ensureEliteRuntime(otherMap);
const rtsField2 = EG.ensureEliteRuntime(fieldMap);
assert.equal(rtsField2.length, 2, "respawned up to 2 after returning from another map");
assert.equal(rtsField2.filter((r) => !r.defeated).length, 2, "both respawned elites are active");

// 4. 追跡速度がプレイヤー速度(0.0793)より遅いこと＆5マス以内検知
const chaseRt = rtsField2[0];
chaseRt.x = 15; chaseRt.y = 9; chaseRt.moving = false; chaseRt.cooldown = 0; chaseRt.state = "patrol";
st.x = 10; st.y = 9;
for (let f = 0; f < 65; f++) EG.updateElites(fieldMap, st, 1);
assert.equal(chaseRt.state, "chase", "chases within 5 tiles");
for (let f = 0; f < 30; f++) {
  if (EG.updateElites(fieldMap, st, 1)) break;
  if (chaseRt.moving) break;
}
assert.ok(chaseRt.moveSpeed < 0.079, `chase speed slower than player (actual=${chaseRt.moveSpeed})`);

const v19Src = fs.readFileSync(path.join(root, "v11_packs/v19_explore_growth.js"), "utf8");
assert.ok(!/<\/(?:script|body|html)>/i.test(v19Src), "no closing tag");
console.log("PASS: verify_phase213_elite_cap2_respawn_vm");

globalThis.setInterval = _origSetInterval;
globalThis.clearInterval = _origClearInterval;
