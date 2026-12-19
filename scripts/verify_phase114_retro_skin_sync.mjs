import fs from "node:fs";
import vm from "node:vm";

let pass = 0, fail = 0;
function assert(name, cond, detail = "") {
  if (cond) { pass++; console.log(`[PASS] ${name}${detail ? " :: " + detail : ""}`); }
  else { fail++; console.error(`[FAIL] ${name}${detail ? " :: " + detail : ""}`); }
}

const store = new Map();
const stateObj = {
  gold: 50000,
  heroSkinId: "millennium_aurora",
  party: [{ name: "ヒーロー", lv: 50, exp: 1000 }],
  v16Island: { miles: 200 }
};

let mockCurrentSkin = {
  id: "millennium_aurora", name: "千穹のオーロラ神装",
  hair: "#ffffff", tunic: "#0f172a", cape: "#1d4ed8", accent: "#fde047", trim: "#38bdf8",
  crown: "halo", wing: "solar", aura: "aurora"
};

const sandbox = {
  console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
  setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
  performance: { now: () => Date.now() },
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  },
  window: null
};
sandbox.window = sandbox;
sandbox.SL = {
  State: { get: () => stateObj, addGold: () => {}, addExp: () => {}, markDirty: () => {} },
  UI: { updateHUD: () => {} },
  Audio: { playSE: () => {} },
  V17MegaHub: { registerTitle: () => {} },
  V14StudyPark: { registerGame: () => {}, addPoints: () => {}, open: () => true },
  V18HeroSkins: {
    getCurrentSkin: () => mockCurrentSkin,
    evaluateSecretBonuses: () => ({ skin: mockCurrentSkin, active: [], atk: 0, def: 0, wis: 0, expM: 1, goldM: 1 })
  }
};

vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_retro_minigames100.js", "utf8"), sandbox, { filename: "v19_retro_minigames100.js" });
vm.runInContext(fs.readFileSync("v11_packs/v19_retro100_ext_bgm_trophy.js", "utf8"), sandbox, { filename: "v19_retro100_ext_bgm_trophy.js" });

const R = sandbox.SL.V19Retro100;
assert("1. Phase 114 スキン連動API公開",
  typeof R.resolveHeroSkin === "function" && typeof R.getEffectiveSkin === "function" && typeof R.setSkinColorSync === "function");

const sk1 = R.getEffectiveSkin();
assert("2. V18HeroSkins.getCurrentSkin 優先取得",
  sk1 && sk1.id === "millennium_aurora" && sk1.tunic === "#0f172a" && sk1.accent === "#fde047" && sk1.wing === "solar",
  `${sk1.name} (${sk1.tunic}/${sk1.accent})`);

// ON/OFF トグル＋永続化
R.setSkinColorSync(false);
assert("3. スキン連動OFF切替＆永続化",
  R.getEffectiveSkin() === null && JSON.parse(store.get("sl_v19_retro100_v1")).skinColorSync === false);
R.setSkinColorSync(true);
assert("4. スキン連動ON再有効化", R.getEffectiveSkin() !== null);

// V18HeroSkins 非存在時の16種フォールバック解決テスト
const savedHS = sandbox.SL.V18HeroSkins;
sandbox.SL.V18HeroSkins = null;
const allSkinIds = Object.keys(R.HERO_SKIN_FALLBACK);
const allResolved = allSkinIds.every(id => {
  stateObj.heroSkinId = id;
  const s = R.resolveHeroSkin();
  return s && s.id === id && s.tunic && s.accent && s.trim && s.cape && s.hair;
});
assert("5. 全16スキン フォールバック色解決", allSkinIds.length === 16 && allResolved, `skins=${allSkinIds.length}`);
sandbox.SL.V18HeroSkins = savedHS;

// モックCanvasで全9 Canvasジャンルのスキン色描画確認
function makeMockCtx() {
  const usedColors = new Set();
  let _fill = "", _stroke = "";
  return {
    usedColors,
    set fillStyle(v) { _fill = String(v); usedColors.add(_fill); },
    get fillStyle() { return _fill; },
    set strokeStyle(v) { _stroke = String(v); usedColors.add(_stroke); },
    get strokeStyle() { return _stroke; },
    lineWidth: 1, font: "", textAlign: "", globalAlpha: 1,
    fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
    arc() {}, fill() {}, stroke() {}, fillText() {},
    createLinearGradient() { return { addColorStop() {} }; }
  };
}

mockCurrentSkin = {
  id: "crimson_advent", name: "紅蓮の冒険服",
  hair: "#451a03", tunic: "#dc2626", cape: "#991b1b", accent: "#fbbf24", trim: "#fca5a5",
  crown: "gold", wing: "solar", aura: "flame"
};

const sampleStageIds = ["r001", "r011", "r021", "r031", "r041", "r051", "r061", "r071", "r081"];
let drawnOk = 0;
for (const sid of sampleStageIds) {
  const stg = R.getStage(sid);
  const eng = R._createCanvasEngine(stg, 480, 300, () => {});
  const ctx = makeMockCtx();
  eng.draw(ctx, 1.0);
  const hitSkinColor = ctx.usedColors.has("#dc2626") || ctx.usedColors.has("#fbbf24") || ctx.usedColors.has("#fca5a5");
  if (hitSkinColor) drawnOk++;
}
assert("6. 全9 Canvasジャンルへ選択スキンカラー実描画反映",
  drawnOk === sampleStageIds.length, `reflected=${drawnOk}/${sampleStageIds.length}`);

// 全16スキン × platformer 描画で例外ゼロ
let skinDrawErr = 0;
for (const id of allSkinIds) {
  mockCurrentSkin = R.HERO_SKIN_FALLBACK[id];
  try {
    const eng = R._createCanvasEngine(R.getStage("r006"), 480, 300, () => {});
    eng.draw(makeMockCtx(), 0.5);
  } catch (_) { skinDrawErr++; }
}
assert("7. 全16スキン（王冠/翼/オーラ含む）ドット描画例外ゼロ", skinDrawErr === 0);

// Phase 113 拡張との共存確認
assert("8. Phase 113(V19RetroExt)フック共存確認", !!(sandbox.SL.V19RetroExt && R._v19ExtBound));

console.log(`\n=== Phase 114 VM Verification: ${pass}/${pass + fail} PASSED ===`);
if (fail > 0) process.exit(1);
