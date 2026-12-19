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
  party: [{ name: "ヒーロー", lv: 20, exp: 500 }],
  v16Island: { miles: 100 }
};
let parkPts = 0;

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
  V17MegaHub: { registerTitle: () => {} },
  V14StudyPark: { registerGame: () => {}, addPoints: (p) => { parkPts += p; }, open: () => true },
  V18HeroSkins: {
    evaluateSecretBonuses: () => ({ skin: { id: "default" }, active: [], atk: 0, def: 0, wis: 0, expM: 1.0, goldM: 1.0 })
  }
};

vm.createContext(sandbox);
const baseCode = fs.readFileSync("v11_packs/v19_retro_minigames100.js", "utf8");
const extCode = fs.readFileSync("v11_packs/v19_retro100_ext_bgm_trophy.js", "utf8");
vm.runInContext(baseCode, sandbox, { filename: "v11_packs/v19_retro_minigames100.js" });
vm.runInContext(extCode, sandbox, { filename: "v11_packs/v19_retro100_ext_bgm_trophy.js" });

const R = sandbox.SL.V19Retro100;
const E = sandbox.SL.V19RetroExt;
assert("1. SL.V19RetroExt 初期化＆フック接続", !!(E && E._ver === 1 && R._v19ExtBound));

assert("2. 10ジャンルBGM定義（FC/SFC 20トラック相当）", E.TRACK_SPECS.length === 10 && E.TRACK_SPECS.every(t => t.lead.length === 16 && t.bass.length === 8));

const ngRe = /マリオ|ゼルダ|カービィ|パックマン|テトリス|ぷよぷよ|ポケモン|ロックマン|ドンキーコング|インベーダー|グラディウス|ストリートファイター/i;
assert("3. 拡張モジュール著作権NG語彙ゼロ", !ngRe.test(extCode));

const tIds = new Set(E.TROPHIES.map(t => t.id));
assert("4. トロフィー図鑑24種一意定義", E.TROPHIES.length === 24 && tIds.size === 24);

// デイリー3試練テスト（同一日付で決定論的・3種重複なし・完走で大宝箱）
const d1 = E.getDailyStages("2026-12-20");
const d2 = E.getDailyStages("2026-12-20");
assert("5. デイリー3試練 決定論的選出＆異ジャンル3本",
  d1.length === 3 && d1.map(x => x.id).join(",") === d2.map(x => x.id).join(",") && new Set(d1.map(x => x.cat)).size === 3,
  d1.map(x => x.id).join(", "));

const goldBeforeDaily = stateObj.gold;
const rD1 = E.recordDailyStageClear(d1[0].id, "2026-12-20");
const rD2 = E.recordDailyStageClear(d1[1].id, "2026-12-20");
const rD3 = E.recordDailyStageClear(d1[2].id, "2026-12-20");
const rD3Dup = E.recordDailyStageClear(d1[2].id, "2026-12-20");
assert("6. デイリー3試練完走大宝箱＆二重受取防止",
  rD1.clearedCount === 1 && rD2.clearedCount === 2 && rD3.allDone && !!rD3.chestAward && !rD3Dup.chestAward && stateObj.gold > goldBeforeDaily,
  `chest=+${rD3.chestAward.gold}G/+${rD3.chestAward.exp}EXP`);

// 5連戦アーケードコース完走テスト（R.completeStage 経由の自動連動）
const run = E.startArcadeCourse("fc_classic");
assert("7. 5連戦コース開始(fc_classic)", run && run.stages.length === 5);
for (const sid of run.stages) {
  R.completeStage(sid, 2200, { source: "megahub" });
}
const arcDone = E.getActiveArcade();
assert("8. 5連戦コース自動進行＆完走称号・ベスト保存",
  arcDone.finished && arcDone.totalScore === 11000 && arcDone.summary.title === "星王グランドマスター" && E.getData().arcadeClears === 1,
  `score=${arcDone.totalScore}, title=${arcDone.summary.title}`);

// トロフィー解放＆一括受取＆二重受取防止
const sumBeforeClaim = E.getTrophySummary();
const goldBeforeClaim = stateObj.gold;
const claimRes = E.claimAllTrophies();
const claimDup = E.claimAllTrophies();
assert("9. トロフィー自動解放＆一括受取＆二重受取防止",
  sumBeforeClaim.unlocked >= 3 && claimRes.ok && claimRes.count === sumBeforeClaim.unclaimed && !claimDup.ok && stateObj.gold > goldBeforeClaim,
  `unlocked=${sumBeforeClaim.unlocked}, claimed=${claimRes.count}, +${claimRes.gold}G`);

// 全100種クリアでトロフィー12個以上達成 → V18HeroSkinsへ「星屑トロフィー収集王」連動
for (let i = 1; i <= 100; i++) {
  R.completeStage("r" + String(i).padStart(3, "0"), 4500, { source: "park" });
}
const sumAll = E.getTrophySummary();
const bonus = sandbox.SL.V18HeroSkins.evaluateSecretBonuses(stateObj);
assert("10. 全100種制覇後トロフィー大量解放＆隠し特典連動",
  sumAll.unlocked >= 22 && bonus.active.some(b => b.id === "retro_trophy_collector"),
  `trophies=${sumAll.unlocked}/${sumAll.total}, bonuses=${bonus.active.length}, goldM=${bonus.goldM.toFixed(3)}`);

assert("11. State & localStorage 二重永続化",
  !!(stateObj.v19RetroExt && store.has("sl_v19_retro_ext_v1")));

console.log(`\n=== Phase 113 VM Verification: ${pass}/${pass + fail} PASSED ===`);
if (fail > 0) process.exit(1);
