import fs from "node:fs";
import vm from "node:vm";

let pass = 0, fail = 0;
function assert(name, cond, detail = "") {
  if (cond) { pass++; console.log(`[PASS] ${name}${detail ? " :: " + detail : ""}`); }
  else { fail++; console.error(`[FAIL] ${name}${detail ? " :: " + detail : ""}`); }
}

const store = new Map();
const stateObj = {
  gold: 1000,
  party: [{ name: "ヒーロー", lv: 10, exp: 500, weapon: "白銀の氷刃", armor: "紅蓮の炎鎧" }],
  v16Island: { miles: 100 },
  mastered: {},
  items: []
};
let parkPtsTotal = 0;
let megaTitles = [];
let parkGames = [];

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
  State: {
    get: () => stateObj,
    addGold: (g) => { stateObj.gold += g; },
    addExp: (e) => { stateObj.party[0].exp += e; },
    markDirty: () => {}
  },
  UI: { updateHUD: () => {} },
  Audio: { playSE: () => {} },
  V17MegaHub: { registerTitle: (t) => megaTitles.push(t) },
  V14StudyPark: {
    registerGame: (g) => parkGames.push(g),
    addPoints: (p) => { parkPtsTotal += p; },
    open: () => true
  },
  V18HeroSkins: {
    evaluateSecretBonuses: () => ({
      skin: { id: "default" },
      active: [{ id: "set_ice_fire", name: "氷炎共鳴セット" }],
      atk: 15, def: 10, wis: 15, expM: 1.05, goldM: 1.10
    })
  }
};

vm.createContext(sandbox);
const code = fs.readFileSync("v11_packs/v19_retro_minigames100.js", "utf8");
vm.runInContext(code, sandbox, { filename: "v11_packs/v19_retro_minigames100.js" });

const R = sandbox.SL.V19Retro100;
assert("1. SL.V19Retro100 初期化", !!(R && R._ver === 1));

const cat = R.getCatalog();
assert("2. ステージ総数100本", cat.length === 100, `count=${cat.length}`);

const ids = new Set(cat.map(x => x.id));
const names = new Set(cat.map(x => x.name));
assert("3. ID/タイトル全100種一意", ids.size === 100 && names.size === 100, `ids=${ids.size}, names=${names.size}`);

const fcCnt = cat.filter(x => x.era === "FC").length;
const sfcCnt = cat.filter(x => x.era === "SFC").length;
assert("4. FC50本 + SFC50本構成", fcCnt === 50 && sfcCnt === 50, `FC=${fcCnt}, SFC=${sfcCnt}`);

const catCounts = {};
cat.forEach(x => { catCounts[x.cat] = (catCounts[x.cat] || 0) + 1; });
assert("5. 10ジャンル×各10本均等配分", Object.keys(catCounts).length === 10 && Object.values(catCounts).every(v => v === 10));

// 著作権NGワード混入ゼロ確認
const ngRe = /マリオ|ゼルダ|カービィ|パックマン|テトリス|ぷよぷよ|ポケモン|ロックマン|ドンキーコング|インベーダー|グラディウス|ストリートファイター/i;
assert("6. 著作権NG名称混入ゼロ検証", !ngRe.test(code));

// 拠点フック確認
assert("7. 大型ゲーム館(V17MegaHub)タイトル登録", megaTitles.some(t => t.id === "v19_retro100"));
assert("8. ミニゲーム広場(V14StudyPark)ゲーム登録", parkGames.some(g => g.id === "v19_retro100_arcade"));

// スコア・G・EXP・スターP・島マイル・隠し特典倍率連動テスト
const gBefore = stateObj.gold, eBefore = stateObj.party[0].exp, mBefore = stateObj.v16Island.miles;
const r1 = R.completeStage("r001", 1500, { source: "island", studyBoost: true });
assert("9. クリア報酬(G/EXP/スターP/島マイル/学習ブースト/隠し特典倍率)",
  r1.ok && r1.rank === "S" && r1.isFirstClear && stateObj.gold > gBefore && stateObj.party[0].exp > eBefore && parkPtsTotal > 0 && stateObj.v16Island.miles > mBefore && r1.goldMul === 1.10,
  `rank=${r1.rank}, +${r1.goldGain}G, +${r1.expGain}EXP, +${r1.parkPts}pt, +${r1.islandMiles}miles`);

// 10種クリアで隠し特典「レトロ100選の開拓者」がV18HeroSkinsへ非破壊連動
for (let i = 2; i <= 10; i++) {
  const id = "r" + String(i).padStart(3, "0");
  R.completeStage(id, 2000, { source: "park" });
}
const b10 = sandbox.SL.V18HeroSkins.evaluateSecretBonuses(stateObj);
assert("10. 10種クリア隠し特典(retro_pioneer)連動",
  b10.active.some(b => b.id === "retro_pioneer") && b10.atk === 27 && b10.goldM > 1.10,
  `active=${b10.active.length}, atk=${b10.atk}, goldM=${b10.goldM.toFixed(3)}`);

// 100種全制覇時の隠し特典3種フル発動確認
for (let i = 11; i <= 100; i++) {
  const id = "r" + String(i).padStart(3, "0");
  R.completeStage(id, 4000, { source: "megahub" });
}
const st100 = R.getStats();
const b100 = sandbox.SL.V18HeroSkins.evaluateSecretBonuses(stateObj);
assert("11. 全100種制覇＆隠し特典3種フル発動",
  st100.uniqueClears === 100 && b100.active.some(b => b.id === "retro_complete100") && b100.goldM <= 2.2,
  `clears=${st100.uniqueClears}/100, sRanks=${st100.sRanks}, goldM=${b100.goldM.toFixed(3)}`);

// セーブ永続化確認
assert("12. State & localStorage 二重永続化",
  !!(stateObj.v19Retro100 && store.has("sl_v19_retro100_v1") && JSON.parse(store.get("sl_v19_retro100_v1")).totalClears === 100));

console.log(`\n=== Phase 112 VM Verification: ${pass}/${pass + fail} PASSED ===`);
if (fail > 0) process.exit(1);
