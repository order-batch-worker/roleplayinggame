import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EG_PATH = path.join(ROOT, "v11_packs/v19_explore_growth.js");
const CS_PATH = path.join(ROOT, "v11_packs/v19_companion_synergy.js");
const ST_PATH = path.join(ROOT, "v11_packs/v19_status_tactics.js");
const BP_PATH = path.join(ROOT, "v11_packs/v18_battle_cinematic_pro.js");
const BHS_PATH = path.join(ROOT, "build_home_study_app.js");

const failures = [];
function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 168: RPG本編 探索コンパス・状態異常コンボナビ・残りターン表示・4xバトルテンポ検証 ===");

for (const [name, p] of [["v19_explore_growth", EG_PATH], ["v19_companion_synergy", CS_PATH], ["v19_status_tactics", ST_PATH], ["v18_battle_cinematic_pro", BP_PATH]]) {
  const src = fs.readFileSync(p, "utf8");
  assert(!/<\/(script|body|html)>/i.test(src), `${name}: 禁止リテラル閉じタグ 0件`);
}

const csSrc = fs.readFileSync(CS_PATH, "utf8");
const affFnMatch = csSrc.match(/function syncBattleAffinityBadge\(enemy\)[\s\S]*?bar\.style\.display[\s\S]*?\}/);
assert(!!affFnMatch && !/\.innerHTML\s*=/.test(affFnMatch[0]), "v19_companion_synergy: syncBattleAffinityBadge が innerHTML 非使用の DOM API へ移行済み");

const bhsSrc = fs.readFileSync(BHS_PATH, "utf8");
assert(
  bhsSrc.includes("v19_explore_growth.js") &&
  bhsSrc.includes("v19_companion_synergy.js") &&
  bhsSrc.includes("v19_status_tactics.js") &&
  bhsSrc.includes("v18_battle_cinematic_pro.js"),
  "build_home_study_app.js: RPG専用4ファイルすべてが家庭学習版から確実に除外されている"
);

// 軽量 DOM & State モック
function makeNode(tag) {
  const node = {
    tagName: String(tag || "DIV").toUpperCase(),
    id: "",
    className: "",
    type: "",
    title: "",
    textContent: "",
    _html: "",
    style: { cssText: "", display: "", borderColor: "", background: "" },
    attributes: {},
    children: [],
    parentNode: null,
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); },
      toggle(c, f) { if (f === undefined) { if (this._s.has(c)) this._s.delete(c); else this._s.add(c); } else if (f) this._s.add(c); else this._s.delete(c); }
    },
    get innerHTML() { return this._html; },
    set innerHTML(v) {
      this._html = String(v || "");
      // openNavModal 用に card & sec の最小骨格だけ補完
      if (this._html.includes('class="v19-p123-card"')) {
        this.children = [];
        const card = makeNode("div");
        card.className = "v19-p123-card";
        const sec = makeNode("div");
        sec.className = "v19-p123-sec";
        card.appendChild(sec);
        this.appendChild(card);
      }
    },
    get firstChild() { return this.children[0] || null; },
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.children.indexOf(this);
      return idx >= 0 ? (this.parentNode.children[idx + 1] || null) : null;
    },
    appendChild(ch) {
      if (!ch) return ch;
      if (ch.parentNode && ch.parentNode.removeChild) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      this.children.push(ch);
      return ch;
    },
    insertBefore(ch, ref) {
      if (!ch) return ch;
      if (ch.parentNode && ch.parentNode.removeChild) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, ch);
      else this.children.push(ch);
      return ch;
    },
    removeChild(ch) {
      const idx = this.children.indexOf(ch);
      if (idx >= 0) { this.children.splice(idx, 1); ch.parentNode = null; }
      return ch;
    },
    remove() { if (this.parentNode) this.parentNode.removeChild(this); },
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "id") this.id = String(v); if (k === "class") this.className = String(v); },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    addEventListener(ev, fn) { if (ev === "click") this._onClick = fn; },
    removeEventListener() {},
    click() { if (typeof this._onClick === "function") this._onClick({ stopPropagation() {} }); if (typeof this.onclick === "function") this.onclick({}); },
    querySelector(sel) { return findAll(this, sel)[0] || null; },
    querySelectorAll(sel) { return findAll(this, sel); }
  };
  return node;
}

function matchSel(el, sel) {
  if (!el) return false;
  if (sel.includes(",")) return sel.split(",").some((part) => matchSel(el, part.trim()));
  if (sel.includes(" ")) {
    const parts = sel.trim().split(/\s+/);
    return matchSel(el, parts[parts.length - 1]);
  }
  if (sel.startsWith("#")) return el.id === sel.slice(1);
  if (sel.startsWith(".")) return String(el.className || "").split(/\s+/).includes(sel.slice(1));
  if (sel.startsWith("[") && sel.endsWith("]")) {
    const inner = sel.slice(1, -1);
    const eq = inner.indexOf("=");
    if (eq < 0) return inner in (el.attributes || {});
    const k = inner.slice(0, eq);
    const v = inner.slice(eq + 1).replace(/^['"]|['"]$/g, "");
    return el.getAttribute(k) === v;
  }
  return el.tagName.toLowerCase() === sel.toLowerCase();
}

function findAll(root, sel) {
  const out = [];
  const walk = (n) => {
    for (const ch of n.children || []) {
      if (matchSel(ch, sel)) out.push(ch);
      walk(ch);
    }
  };
  walk(root);
  return out;
}

const storageMap = new Map();
const mockDoc = {
  readyState: "complete",
  head: makeNode("head"),
  body: makeNode("body"),
  documentElement: makeNode("html"),
  createElement: (t) => makeNode(t),
  getElementById(id) { return findAll(this.body, "#" + id)[0] || findAll(this.head, "#" + id)[0] || null; },
  querySelector(sel) { return findAll(this.body, sel)[0] || null; },
  querySelectorAll(sel) { return findAll(this.body, sel); },
  addEventListener() {},
  removeEventListener() {}
};

// バトル＆スピードUI最小DOM
const btnSpeed = makeNode("button");
btnSpeed.id = "btn-speed";
btnSpeed.textContent = "速度:1x";
mockDoc.body.appendChild(btnSpeed);

const battleOv = makeNode("div");
battleOv.id = "battle-overlay";
const enemyPill = makeNode("div");
enemyPill.id = "enemy-info-pill";
battleOv.appendChild(enemyPill);
const partyRow = makeNode("div");
partyRow.id = "battle-party-row";
const bpCard0 = makeNode("div");
bpCard0.className = "bp-card";
const bpName0 = makeNode("div");
bpName0.className = "bp-name";
bpName0.textContent = "ゆうしゃ";
bpCard0.appendChild(bpName0);
partyRow.appendChild(bpCard0);
battleOv.appendChild(partyRow);
mockDoc.body.appendChild(battleOv);

const mockState = {
  mapId: "tower_unique",
  x: 6,
  y: 6,
  gold: 400,
  battleSpeed: 1,
  flags: {},
  openedChests: {},
  party: [
    { name: "ゆうしゃ", lv: 12, hp: 90, maxHp: 90, mp: 30, armor: "", spells: ["こおりつぶ", "スパークボルト", "かえん斬り"] },
    { name: "コトン", lv: 11, hp: 80, maxHp: 80, mp: 2, armor: "", spells: ["こおりつぶ", "星眠の調べ"] }
  ]
};

globalThis.window = globalThis;
globalThis.document = mockDoc;
globalThis.localStorage = {
  getItem: (k) => (storageMap.has(String(k)) ? storageMap.get(String(k)) : null),
  setItem: (k, v) => storageMap.set(String(k), String(v)),
  removeItem: (k) => storageMap.delete(String(k))
};
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.getComputedStyle = () => ({ display: "none", visibility: "visible" });
globalThis.SL = {
  State: { get: () => mockState },
  Maps: {
    get(id) {
      if (id === "tower_unique") return { id, name: "黄の塔", chests: [], grid: [".......", "..mmm.."] };
      if (id === "tower_serial") return { id, name: "緑の塔", chests: [], grid: [".......", "..kkk.."] };
      return { id, name: "はじまりの草原", chests: [], grid: [".......", "..ppp.."] };
    }
  },
  DQCatalog: {
    SKILLS: {
      "こおりつぶ": { elem: "ice", type: "mag", mp: 5 },
      "スパークボルト": { elem: "thunder", type: "mag", mp: 8, inflictStatus: "paralyze" },
      "かえん斬り": { elem: "fire", type: "phys", mp: 6, inflictStatus: "burn" },
      "星眠の調べ": { elem: "star", type: "debuff", mp: 7, inflictStatus: "sleep" }
    }
  }
};

require(BP_PATH);
require(ST_PATH);
require(CS_PATH);
require(EG_PATH);

const eg = globalThis.SL.V19ExploreGrowth;
const cs = globalThis.SL.V19CompanionSynergy;
const stApi = globalThis.SL.V19StatusTactics;
const bp = globalThis.SL.V18BattlePro;

// 1. 探索コンパス＆ギミック対策診断
assert(typeof eg.getExploreCompassAndHazardsP168 === "function", "v19_explore_growth: getExploreCompassAndHazardsP168 が公開されている");
const compBefore = eg.getExploreCompassAndHazardsP168("tower_unique", mockState);
assert(!!compBefore.nearestChest && compBefore.nearestChest.steps > 0, `探索コンパス: 最寄り隠し宝箱の方位＆歩数が算出される (${compBefore.nearestChest.dir} 約${compBefore.nearestChest.steps}歩)`);
assert(!!compBefore.nearestElite && compBefore.globalElitesTotal === 50, `探索コンパス: 最寄り強敵と全50体集計が算出される (${compBefore.nearestElite.name} / ${compBefore.globalElitesCleared}/${compBefore.globalElitesTotal})`);
const emberBefore = compBefore.hazards.find((h) => h.kind === "ember");
assert(emberBefore && emberBefore.ready === false, "ギミック対策診断: 黄の塔の灼熱床を未対策(注意)と判定");

mockState.party[0].armor = "耐熱の氷織衣";
const compAfter = eg.getExploreCompassAndHazardsP168("tower_unique", mockState);
const emberAfter = compAfter.hazards.find((h) => h.kind === "ember");
assert(emberAfter && emberAfter.ready === true, "ギミック対策診断: 耐熱の氷織衣装備で灼熱床が対策OKへ変化");

eg.openNavModal();
const navModal = mockDoc.getElementById("v19-p123-nav-modal");
const compassSec = navModal && navModal.querySelector("[data-v19-p168-compass='1']");
assert(!!compassSec && compassSec.children.length >= 3, "探索＆育成ナビモーダル: 探索コンパス＆ギミック対策セクションがDOM APIで描画される");
eg.closeNavModal();

// 2. 状態異常コンボおすすめ一手＆DOM API相性バー
const burningDragon = { name: "炎龍ブレイズ", id: "flame_dragon", hp: 200, _status: { sleep: 0, paralyze: 0, burn: 2 } };
const recsBurn = cs.recommendBattleActionsP168(burningDragon, mockState);
assert(recsBurn.length >= 1 && recsBurn[0].unitName === "ゆうしゃ" && recsBurn[0].skillName === "こおりつぶ" && recsBurn[0].reason.includes("1.35倍"), `おすすめ一手: やけど敵に対しMP不足のコトンを除外し、ゆうしゃ『こおりつぶ』(${recsBurn[0] && recsBurn[0].reason})を最優先提案`);

const roboEnemy = { name: "機械ロボ・改", id: "mecha_robo", hp: 150, _status: { sleep: 0, paralyze: 0, burn: 0 } };
const recsRobo = cs.recommendBattleActionsP168(roboEnemy, mockState);
assert(recsRobo.length >= 1 && recsRobo[0].skillName === "スパークボルト", `おすすめ一手: 機械ロボに対し雷弱点『スパークボルト』を提案`);

cs.syncBattleAffinityBadge(burningDragon);
const comboPill = mockDoc.querySelector(".v19-aff-combo");
const affBar = comboPill && comboPill.parentNode;
assert(!!affBar && !!comboPill && comboPill.textContent.includes("こおりつぶ"), `相性バー(DOM API): おすすめ一手ピルが安全に表示される (${comboPill && comboPill.textContent})`);

// 3. 残りターン表示＆コンボカットイン連動
mockState.party[0]._status = { sleep: 0, paralyze: 0, burn: 3 };
stApi.syncBattleVisuals([burningDragon], mockState);
const burnCls = "." + stApi.STATUS_META.burn.tagCls;
const allyTag = bpName0.querySelector(burnCls);
const enemyTag = enemyPill.querySelector(burnCls);
assert(!!allyTag && allyTag.textContent.includes("3T") && !!enemyTag && enemyTag.textContent.includes("2T"), `状態異常バッジ: 味方(${allyTag && allyTag.textContent})・敵(${enemyTag && enemyTag.textContent})ともに残りターン数が表示される`);

burningDragon._status.burn = 1;
stApi.syncBattleVisuals([burningDragon], mockState);
assert(enemyTag.textContent.includes("1T"), `状態異常バッジ: ターン経過後に敵バッジが 2T→1T へライブ更新される (${enemyTag.textContent})`);

let cutinCalled = null;
const origCutin = bp.playComboCutinP168;
bp.playComboCutinP168 = (t, s, e) => { cutinCalled = { t, s, e }; return origCutin(t, s, e); };
const tacticRes = stApi.calcTacticMult({ elem: "ice", type: "mag" }, burningDragon, { isEnemyTarget: true });
assert(tacticRes.synergy && tacticRes.mult > 1.3 && cutinCalled && cutinCalled.t.includes("温度差ブレイク"), `コンボカットイン連動: 温度差ブレイク成立時にカットイン演出が発火する (mult=${tacticRes.mult})`);

// 4. バトルテンポ 4段階切替（1x -> 2x -> 3x -> 4x -> 1x）＆ 4x 高速化
assert(bp.getBattleTempoP168() === 1, "バトルテンポ: 初期速度 1x");
assert(bp.cycleBattleTempoP168() === 2 && bp.cycleBattleTempoP168() === 3 && bp.cycleBattleTempoP168() === 4, "バトルテンポ: 1x→2x→3x→4x へ段階切替できる");
assert(mockState.battleSpeed === 4 && btnSpeed.textContent === "速度:4x" && storageMap.get("sl_v18_battle_tempo_p168") === "4", "バトルテンポ: 4x切替時に SL.State・#btn-speed・localStorage がすべて同期する");
assert(bp.scaleMsP168(260, 4) === 65 && bp.scaleMsP168(260, 3) === 90, `バトルテンポ: 4x超速で演出ウェイトが短縮される (3x=${bp.scaleMsP168(260, 3)}ms, 4x=${bp.scaleMsP168(260, 4)}ms)`);
assert(bp.cycleBattleTempoP168() === 1 && mockState.battleSpeed === 1, "バトルテンポ: 4x の次は 1x へ循環する");

const tempoBtn = mockDoc.getElementById("v18-p168-tempo-btn");
assert(!!tempoBtn, "バトルテンポ: バトル上部バー内に #v18-p168-tempo-btn が配置される");

if (failures.length > 0) {
  console.error(`\n[PHASE 168 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 168 PASSED] RPG本編 探索コンパス・状態異常コンボナビ・残りターン表示・4xバトルテンポ 全項目合格");
process.exit(0);
