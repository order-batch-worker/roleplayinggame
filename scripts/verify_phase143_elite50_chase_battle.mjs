#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const egSrc = fs.readFileSync("v11_packs/v19_explore_growth.js", "utf8");
const idxSrc = fs.readFileSync("index.html", "utf8");

assert(!/<\/(?:script|body|html)>/i.test(egSrc), "v19_explore_growth.js に禁止閉じタグなし");
assert(idxSrc.includes("V19ExploreGrowth.isEliteBlocked(mapObj, x, y)"), "index.html isBlocked 連動あり");
assert(idxSrc.includes("V19ExploreGrowth.updateElites(m, st, ds)"), "index.html 毎フレーム updateElites 連動あり");
assert(idxSrc.includes("V19ExploreGrowth.onPlayerMoveStep(m, st, moveFromX, moveFromY)"), "index.html 切り返し判定連動あり");
assert(idxSrc.includes("V19ExploreGrowth.onBumpElite(m, st, nx, ny)"), "index.html ぶつかり接触起動あり");
console.log("PASS [1]: 禁止閉じタグゼロ＆index.html 全4フック接続確認");

const tlMatch = idxSrc.match(/var TILE_LEGEND\s*=\s*(\{[\s\S]*?\n\s*\});/);
const TILE_LEGEND = vm.runInNewContext("(" + tlMatch[1] + ")");

let battleLog = [];
let toastLog = [];
let sayLog = [];
const st = {
  mapId: "field_start", x: 10, y: 9, dir: "right", gold: 100, flags: {},
  party: [{ name: "ゆうしゃ", lv: 10, hp: 120, maxHp: 120 }]
};
const sandbox = {
  window: {
    SL: {
      Maps: { TILE_LEGEND },
      State: { get: () => st, addItem: () => {}, addGold: (g) => { st.gold += g; } },
      Monsters: {
        get: (id) => ({ id, name: id, hp: 40, atk: 12, def: 6, exp: 15, gold: 20, subject: "算数", skills: [] })
      },
      Audio: { playSE: () => {} },
      UI: {
        isBusy: () => false,
        updateHUD: () => {},
        showToast: (m) => { toastLog.push(m); },
        say: (sp, lines, cb) => { sayLog.push({ sp, lines }); if (cb) cb(); }
      },
      Battle: {
        isActive: () => false,
        start: (sp, bg, cb) => { battleLog.push({ sp, bg, cb }); }
      }
    }
  },
  document: {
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
  },
  setInterval: () => 0,
  clearInterval: () => {},
  console, Date, Math, JSON, Object, Array, String, Number, Boolean, Error, setTimeout, clearTimeout
};
sandbox.window.window = sandbox.window;
sandbox.window.addEventListener = () => {};
sandbox.window.innerWidth = 1024;
vm.runInNewContext(egSrc, sandbox);

const EG = sandbox.window.SL.V19ExploreGrowth;
const allElites = Object.entries(EG.ELITE_SYMBOLS).flatMap(([mapId, arr]) => arr.map(e => ({ ...e, mapId })));
assert.strictEqual(allElites.length, 50, "強敵シンボル総数は50体: actual=" + allElites.length);

const idSet = new Set(allElites.map(e => e.id));
const flagSet = new Set(allElites.map(e => e.flag));
const nameSet = new Set(allElites.map(e => e.name));
assert.strictEqual(idSet.size, 50, "50体すべて固有ID");
assert.strictEqual(flagSet.size, 50, "50体すべて固有クリアフラグ");
assert.strictEqual(nameSet.size, 50, "50体すべて固有名称");
for (const e of allElites) {
  assert(e.persona && e.persona.length >= 4, "キャラ付けあり: " + e.id);
  assert(e.intro && e.intro.length >= 10, "固有遭遇セリフあり: " + e.id);
  assert(e.winQuote && e.winQuote.length >= 8, "固有撃破セリフあり: " + e.id);
  assert(e.visual && e.visual.shape && e.visual.body, "固有ビジュアルあり: " + e.id);
}
console.log("PASS [2]: 強敵シンボル50体すべて固有ID・キャラ付け・セリフ・ビジュアル定義を確認");

for (const mapId of Object.keys(EG.ELITE_SYMBOLS)) {
  const pos = idxSrc.indexOf('id: "' + mapId + '"');
  const gm = idxSrc.slice(pos, pos + 5000).match(/grid:\s*\[([\s\S]*?)\]/);
  const grid = [...gm[1].matchAll(/"([^"]+)"/g)].map(r => r[1]);
  const coords = new Set();
  for (const el of EG.ELITE_SYMBOLS[mapId]) {
    const ch = grid[el.y]?.[el.x];
    const inf = TILE_LEGEND[ch];
    assert(inf && !inf.solid, `強敵 ${el.id} (${mapId}:${el.x},${el.y}) が通行可能マスにいること (tile=${ch})`);
    const k = `${el.x},${el.y}`;
    assert(!coords.has(k), `強敵座標が重複しないこと: ${mapId} ${k}`);
    coords.add(k);
  }
}
console.log("PASS [3]: 全10マップ・50体すべてが実マップ上の安全な通行可能マスに重複なく配置されている");

const openMap = {
  id: "field_start",
  grid: Array.from({ length: 18 }, (_, y) =>
    y === 0 || y === 17 ? "#".repeat(24) : "#" + ".".repeat(22) + "#"
  ),
  warps: [], npcs: [], chests: [], triggers: []
};
const rts = EG.ensureEliteRuntime(openMap);
const wolfRt = rts[0];

// 1) 接近検知→追跡→接触で自動的に戦闘開始
st.x = 17; st.y = 9; st.dir = "right";
let caught = false;
for (let f = 0; f < 400; f++) {
  if (EG.updateElites(openMap, st, 1)) { caught = true; break; }
}
assert.strictEqual(caught, true, "強敵が接近・追跡して接触し戦闘開始すること");
assert(battleLog.length >= 1 && battleLog[0].sp.isElite === true, "SL.Battle.start が強敵speciesで呼ばれる");
console.log("PASS [4]: 接近検知→追跡→接触で自動的に戦闘開始されることを確認");

// 2) 追跡中に切り返し3回で逃げ切り成功
battleLog = [];
toastLog = [];
wolfRt.x = 21; wolfRt.y = 9; wolfRt.moving = false; wolfRt.moveProg = 0;
wolfRt.state = "patrol"; wolfRt.cooldown = 0; wolfRt.evadeCount = 0;
st.x = 18; st.y = 9; st.dir = "right";
for (let f = 0; f < 5; f++) EG.updateElites(openMap, st, 1);
assert.strictEqual(wolfRt.state, "chase", "接近により chase 状態へ遷移していること");

EG.onPlayerMoveStep(openMap, { x: 18, y: 9, dir: "right" }, 17, 9);
wolfRt.stepTick += 12;
st.x = 18; st.y = 8; st.dir = "up";
EG.onPlayerMoveStep(openMap, st, 18, 9);
assert.strictEqual(wolfRt.evadeCount, 1, "切り返し1回目カウント");

wolfRt.stepTick += 12;
st.x = 17; st.y = 8; st.dir = "left";
EG.onPlayerMoveStep(openMap, st, 18, 8);
assert.strictEqual(wolfRt.evadeCount, 2, "切り返し2回目カウント");

wolfRt.stepTick += 12;
st.x = 17; st.y = 7; st.dir = "up";
const escRes = EG.onPlayerMoveStep(openMap, st, 17, 8);
assert.strictEqual(wolfRt.state, "retreat", "3回目の切り返しで追跡を振り切り retreat になる");
assert(wolfRt.cooldown >= 400, "逃げ切り後にクールダウンが付与される");
assert(escRes && escRes.escaped.includes(wolfRt.el.id), "逃げ切り成功リストに含まれる");
console.log("PASS [5]: 切り返し3回で強敵の追跡を振り切り逃げ切れることを確認");

// 3) 調べる操作でも戦闘開始
battleLog = [];
wolfRt.x = 14; wolfRt.y = 9; wolfRt.moving = false; wolfRt.cooldown = 0;
const okAct = EG.onInteract(openMap, { mapId: "field_start", x: 13, y: 9, dir: "right", flags: {}, party: st.party }, 14, 9);
assert.strictEqual(okAct, true, "強敵への調べる操作でも確実に戦闘開始される");
assert(battleLog.length >= 1, "調べる操作からSL.Battle.startが呼ばれる");
console.log("PASS [6]: 強敵シンボルへの接触・調べる操作の両方で戦闘開始を確認");

console.log("\nALL_PHASE143_PASSED 6/6");
