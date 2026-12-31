#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const req = createRequire(import.meta.url);
let passed = 0;
let failed = 0;
function assert(cond, label, detail = "") {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${label}${detail ? " :: " + detail : ""}`);
  }
}

function setupMockEnv() {
  const mkEl = (tag) => ({
    tagName: String(tag || "DIV").toUpperCase(),
    id: "", className: "", style: {}, textContent: "", children: [], firstChild: null,
    classList: {
      _set: new Set(),
      add(...xs) { xs.forEach(x => this._set.add(x)); },
      remove(...xs) { xs.forEach(x => this._set.delete(x)); },
      toggle(x, f) { if (f === undefined) { if (this._set.has(x)) this._set.delete(x); else this._set.add(x); } else if (f) this._set.add(x); else this._set.delete(x); },
      contains(x) { return this._set.has(x); }
    },
    appendChild(c) { c.parentNode = this; this.children.push(c); this.firstChild = this.children[0] || null; return c; },
    removeChild(c) { this.children = this.children.filter(x => x !== c); this.firstChild = this.children[0] || null; },
    setAttribute() {}, getAttribute() { return ""; },
    addEventListener() {}, querySelectorAll() { return []; }, querySelector() { return null; },
    getContext() {
      return {
        imageSmoothingEnabled: false, fillStyle: "", strokeStyle: "", lineWidth: 1,
        clearRect() {}, fillRect() {}, drawImage() {}, beginPath() {}, closePath() {},
        moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, quadraticCurveTo() {}, bezierCurveTo() {},
        fill() {}, stroke() {}, save() {}, restore() {}, translate() {},
        createRadialGradient() { return { addColorStop() {} }; },
        createLinearGradient() { return { addColorStop() {} }; }
      };
    }
  });
  const doc = {
    readyState: "complete",
    head: mkEl("HEAD"),
    body: mkEl("BODY"),
    documentElement: mkEl("HTML"),
    createElement: mkEl,
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const state = {
    mapId: "field_start", x: 1, y: 1, steps: 0, gold: 100, items: [], flags: {},
    party: [
      { id: "hero", isHero: true, name: "アルト", lv: 10, hp: 60, maxHp: 60, mp: 25, maxMp: 25, atk: 24, def: 18, wis: 20, spd: 18, skills: [] },
      { id: "ally_wolf", monsterId: "sporty_wolf", name: "ダッシュ", lv: 10, hp: 50, maxHp: 50, mp: 14, maxMp: 14, atk: 26, def: 14, wis: 12, spd: 32, skills: [] },
      { id: "ally_golem", monsterId: "chizu_golem", name: "アトラス", lv: 10, hp: 90, maxHp: 90, mp: 10, maxMp: 10, atk: 32, def: 30, wis: 10, spd: 9, skills: [] }
    ],
    wagon: []
  };
  const baseSpecies = [
    { id: "kotoba_maru", name: "コトバまる", nick: "コトン", subject: "国語", shape: "starblob", hp: 26, mp: 10, atk: 8, def: 5, wis: 11, spd: 8, exp: 9, gold: 12, skills: ["ことだま"], zones: ["field_start"] },
    { id: "sporty_wolf", name: "スポーティウルフ", nick: "ダッシュ", subject: "体育・保健体育", shape: "wolf", hp: 36, mp: 10, atk: 13, def: 7, wis: 8, spd: 15, exp: 15, gold: 20, skills: ["れんぞくキック"], zones: ["field_start"] },
    { id: "alpha_bat", name: "アルファバット", nick: "アルフ", subject: "外国語・英語", shape: "bat", hp: 24, mp: 12, atk: 9, def: 5, wis: 12, spd: 13, exp: 10, gold: 14, skills: ["スピーチ波"], zones: ["field_start"] },
    { id: "chizu_golem", name: "チズゴーレム", nick: "アトラス", subject: "社会", shape: "golem", hp: 52, mp: 10, atk: 15, def: 13, wis: 9, spd: 5, exp: 22, gold: 28, skills: ["ちけい砕き"], zones: ["shrine_wisdom"] }
  ];
  const byId = Object.fromEntries(baseSpecies.map(s => [s.id, s]));

  globalThis.window = globalThis;
  globalThis.document = doc;
  globalThis.setTimeout = () => 1;
  globalThis.clearTimeout = () => {};
  globalThis.setInterval = () => 1;
  globalThis.clearInterval = () => {};
  globalThis.requestAnimationFrame = (fn) => fn();
  globalThis.SL = {
    State: {
      get: () => state,
      ITEM_DEFS: {},
      getEffectiveStats: (u) => ({ atk: u.atk, def: u.def, wis: u.wis, spd: u.spd }),
      hasFlag: (k) => !!state.flags[k],
      setFlag: (k) => { state.flags[k] = true; },
      isChestOpen: () => false
    },
    Maps: {
      TILE_LEGEND: {
        ".": { name: "grass", solid: false },
        "r": { name: "road", solid: false },
        "p": { name: "poison_swamp", solid: false },
        "E": { name: "town_ent", solid: false },
        "G": { name: "gate", solid: true },
        "H": { name: "shrine_ent", solid: false },
        "h": { name: "healing_spring", solid: false },
        "#": { name: "wall_stone", solid: true }
      }
    },
    Monsters: {
      SPECIES: baseSpecies,
      get: (id) => byId[id] || null,
      pickForZone: () => baseSpecies[0],
      drawMonster: () => {}
    },
    UI: { showToast() {}, updateHUD() {}, isBusy: () => false }
  };

  req(path.join(ROOT, "v11_packs/v19_poison_chain_fx.js"));
  req(path.join(ROOT, "v11_packs/v19_p214_dq_systems.js"));
  req(path.join(ROOT, "v11_packs/v19_explore_growth.js"));
  return { SL: globalThis.SL, state };
}

console.log("=== Phase 214 Verification ===");
const { SL, state } = setupMockEnv();
const P = SL.V19PoisonChain;
const DQ = SL.V19P214DQ;
const EG = SL.V19ExploreGrowth;

// 1. 毒システム分離＆HP1止め＆毎歩毒ダメージ
const swampMap = { id: "m_swamp", grid: ["####", "#.p#", "#..#", "####"] };
state.x = 2; state.y = 1;
state.party[0].hp = 3;
const swRes = P.onFieldStep(swampMap, state, { rng: () => 0.01 });
assert(swRes.swampHit === true, "1-1. 毒の沼を踏むと沼ダメージ発生");
assert(state.party[0].hp >= 1, "1-2. フィールド毒沼ダメージはHP1で踏みとどまる", `hp=${state.party[0].hp}`);
assert(!state.party[0]._poisoned && !state.party[1]._poisoned, "1-3. 毒の沼を踏んでも状態異常『毒』には侵されない");

state.x = 1; state.y = 1;
state.party[0].hp = 10;
state.party[0]._poisoned = true;
const step1 = P.onFieldStep(swampMap, state);
const hpAfter1 = state.party[0].hp;
const step2 = P.onFieldStep(swampMap, state);
const hpAfter2 = state.party[0].hp;
assert(step1.poisonedWalkHit && step2.poisonedWalkHit && hpAfter1 < 10 && hpAfter2 < hpAfter1,
  "1-4. 戦闘由来の毒状態はフィールド1歩ごとにダメージ", `10 -> ${hpAfter1} -> ${hpAfter2}`);
state.party[0].hp = 1;
P.onFieldStep(swampMap, state);
assert(state.party[0].hp === 1, "1-5. 戦闘由来毒のフィールド歩行ダメージも初期設定HP1止め");

// 2. 素早さ順行動キュー＆リーダー一撃致死時の先制救済
state.party[0].hp = 60; state.party[0]._poisoned = false;
const fastEnemy = { id: "fast_e", name: "迅雷敵", hp: 40, maxHp: 40, atk: 20, def: 10, spd: 25, skills: [] };
const q1 = DQ.buildRoundTurnQueue(state.party, [fastEnemy]);
const order1 = q1.queue.map(x => x.side === "ally" ? x.unit.name : x.enemy.name);
assert(order1[0] === "ダッシュ" && order1[1] === "迅雷敵" && order1[2] === "アルト" && order1[3] === "アトラス",
  "2-1. 敵味方関係なく素早さ降順で行動順が決定", order1.join(" -> "));
assert(q1.leaderRescue === false, "2-2. リーダーが耐えられる時は救済発動しない");

state.party[0].hp = 10;
const strongFastEnemy = { id: "boss_e", name: "強襲敵", hp: 100, maxHp: 100, atk: 60, def: 10, spd: 99, skills: ["強撃"] };
const q2 = DQ.buildRoundTurnQueue(state.party, [strongFastEnemy]);
assert(q2.leaderRescue === true && q2.queue[0].side === "ally" && q2.queue[0].idx === 0,
  "2-3. リーダーが一撃で倒される場合のみリーダーが一番初めに攻撃できる");

// 3. 4アーキタイプ＆同じ型でも種族ごとに強度・成長曲線が異なる
const pWolf = DQ.getUnitProfile({ monsterId: "sporty_wolf" });
const pBat = DQ.getUnitProfile({ monsterId: "alpha_bat" });
const pGolem = DQ.getUnitProfile({ monsterId: "chizu_golem" });
assert(pWolf.archetypeId === "speed_scout" && pBat.archetypeId === "speed_scout" && pWolf.power !== pBat.power && pWolf.curveId !== pBat.curveId,
  "3-1. 同じスピード型でも種族ごとに強度・成長曲線が異なる", `wolf=${pWolf.rank}/${pWolf.power}/${pWolf.curveId}, bat=${pBat.rank}/${pBat.power}/${pBat.curveId}`);
assert(pGolem.archetypeId === "heavy_power", "3-2. ゴーレム系は重装・パワー型に分類");
const projWolf50 = DQ.projectUnitAtLevel(state.party[1], 50);
const projGolem50 = DQ.projectUnitAtLevel(state.party[2], 50);
assert(projWolf50.spd > projGolem50.spd && projGolem50.def > projWolf50.def,
  "3-3. 仲間くらべLv50換算でスピード型は素早さ優位・重装型は守備優位");

// 4. 3系統×3形態（計9体）レア敵
assert(DQ.RARE_SPECIES.length === 9, "4-1. 3系統×3形態＝9体のレア敵を定義");
const allNoRecruit = DQ.RARE_SPECIES.every(s => s.noRecruit === true && s.recruitRate === 0);
assert(allNoRecruit, "4-2. レア敵9体すべて討伐報酬専用（noRecruit=true）");
const rExpLow = DQ.rollRareEncounter("field_start", { avgLv: 3, rng: () => 0.06 });
const rGoldMid = DQ.rollRareEncounter("field_start", { avgLv: 22, rng: () => 0.02 });
let callN = 0;
const rBothHigh = DQ.rollRareEncounter("field_start", { avgLv: 50, rng: () => (callN++ === 0 ? 0.005 : 0.80) });
assert(rExpLow && rExpLow.rareKind === "exp" && rExpLow.rareTier === 1 && rExpLow.fleeRate === 0.25,
  "4-3. 低Lv星銀系（経験値特化・逃走率25%）が初期フィールドから出現");
assert(rGoldMid && rGoldMid.rareKind === "gold" && rGoldMid.gold > rGoldMid.exp,
  "4-4. 純金系（ゴールド特化）が出現しG>>EXP");
assert(rBothHigh && rBothHigh.rareKind === "both" && rBothHigh.rareTier === 3 && rBothHigh.fleeRate === 0.50 && rBothHigh.exp >= 50000 && rBothHigh.gold >= 40000,
  "4-5. 高Lv虹晶系第3形態（両方極大・逃走率50%）が出現");

// 5. フィールド敵の導線配置＆離脱→復帰サイクル
const routeMap = {
  id: "field_start",
  grid: [
    "################",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "#.........r....#",
    "################"
  ],
  warps: [{ x: 10, y: 1 }]
};
state.x = 1; state.y = 1;
const rts = EG.ensureEliteRuntime(routeMap);
assert(rts.length > 0 && rts.length <= 2, "5-1. 導線マップでも最大2体制限を維持");
const rt0 = rts[0];
const initOnOrNearRoad = Math.abs(rt0.x - 10) <= 1;
assert(initOnOrNearRoad && (rt0.offX !== rt0.routeX || rt0.offY !== rt0.routeY),
  "5-2. 敵シンボルが導線付近に初期配置され、導線外退避ポイントを持つ", `route=(${rt0.routeX},${rt0.routeY}) off=(${rt0.offX},${rt0.offY})`);
let sawOffRoute = false, sawReturned = false;
for (let f = 0; f < 900; f++) {
  EG.updateElites(routeMap, state, 1);
  if (rt0.patrolPhase === "off_route") sawOffRoute = true;
  if (sawOffRoute && rt0.patrolPhase === "on_route") { sawReturned = true; break; }
}
assert(sawOffRoute && sawReturned, "5-3. 少し待つと導線から外れ、さらに待つと導線へ戻る周期パトロールを確認");

// 6. 5種アイコン立体化＆等速移動（ボビング撤廃）
const lmTown = DQ.buildLandmarkCanvas("town_ent");
const lmSpring = DQ.buildLandmarkCanvas("healing_spring");
assert(lmTown && lmTown.width === 24 && lmSpring && lmSpring.width === 24,
  "6-1. 意味のあるアイコンが軽量24x24立体オフスクリーンキャンバスで生成");
const idxTxt = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const trailTxt = fs.readFileSync(path.join(ROOT, "v11_packs/v12_party_save_zoom.js"), "utf8");
assert(idxTxt.includes("var _heroBob = 0;") && trailTxt.includes("var _stepBob = 0;") && trailTxt.includes("var allyBob = 0;"),
  "6-2. プレイヤー・仲間・馬車の上下動（ボビング）が完全撤廃され等速直線移動化");

console.log(`=== Result: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
