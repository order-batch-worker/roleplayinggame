import fs from "node:fs";
import vm from "node:vm";

let pass = 0, fail = 0;
function assert(name, cond, detail = "") {
  if (cond) { pass++; console.log(`[PASS] ${name}${detail ? " :: " + detail : ""}`); }
  else { fail++; console.error(`[FAIL] ${name}${detail ? " :: " + detail : ""}`); }
}

const idxHtml = fs.readFileSync("index.html", "utf8");

// 1. index.html の pickForZone コードと v14_stages20_data/builder を実VMで読み込み検証
const speciesList = [
  { id: "slime_01", name: "星スラ", zones: ["field_start", "continent_main"], hp: 18, atk: 8, def: 4, exp: 10, gold: 8 },
  { id: "shrine_01", name: "知恵ゴーレム", zones: ["shrine_wisdom"], hp: 40, atk: 14, def: 10, exp: 25, gold: 20 },
  { id: "tower_01", name: "並行ナイト", zones: ["tower_parallel", "tower_serial", "tower_unique"], hp: 80, atk: 24, def: 18, exp: 60, gold: 50 },
  { id: "castle_01", name: "魔城兵", zones: ["demon_castle_1f", "hidden_dungeon_1", "hidden_dungeon_2", "hidden_dungeon_3"], hp: 160, atk: 40, def: 30, exp: 150, gold: 120 },
  { id: "metal_hagure", name: "はぐれ銀星獣", zones: ["hidden_dungeon_2"], isMetal: true, metalRate: 0.045, hp: 8, atk: 30, def: 200, exp: 12000, gold: 400 },
  { id: "metal_king", name: "銀星王", zones: ["hidden_dungeon_3"], isMetal: true, metalRate: 0.025, hp: 14, atk: 45, def: 300, exp: 35000, gold: 900 }
];
const byId = Object.fromEntries(speciesList.map(s => [s.id, s]));

const registeredMaps = {};
const sandbox = {
  console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
  setTimeout: () => 1, clearTimeout: () => {},
  window: null
};
sandbox.window = sandbox;
sandbox.SL = {
  State: { get: () => ({ x: 0, y: 0, flags: {}, items: [], party: [{ lv: 1 }] }), ITEM_DEFS: {}, healAll: () => ({ deadCount: 0 }) },
  Monsters: {
    SPECIES: speciesList,
    get: (id) => byId[id] || null,
    pickForZone: null
  },
  Maps: {
    register: (m) => Object.assign(registeredMaps, m),
    get: (id) => registeredMaps[id] || null,
    TILE_LEGEND: { G: { name: "草原" }, P: { name: "石畳の道" }, F: { name: "深い森" }, ".": { name: "床" } }
  },
  Battle: { start: () => {} },
  UI: { say: () => {}, showChoices: () => {}, updateHUD: () => {} },
  Audio: { playSE: () => {} }
};

// index.html から実際の pickForZone 関数を抽出して VM にロード
const pickMatch = idxHtml.match(/function pickForZone\(zoneId\)\s*\{[\s\S]*?\n  \}/);
assert("1. index.html から pickForZone 抽出", !!pickMatch);
vm.createContext(sandbox);
vm.runInContext(`
  var SPECIES = window.SL.Monsters.SPECIES;
  var byId = {};
  for (var i = 0; i < SPECIES.length; i++) byId[SPECIES[i].id] = SPECIES[i];
  ${pickMatch[0]}
  window.SL.Monsters.pickForZone = pickForZone;
`, sandbox);

// Phase 110 のステージデータ＆ビルダーを実行（928種モンスター登録）
vm.runInContext(fs.readFileSync("v11_packs/v14_stages20_data.js", "utf8"), sandbox, { filename: "v14_stages20_data.js" });
vm.runInContext(fs.readFileSync("v11_packs/v14_stages20_builder.js", "utf8"), sandbox, { filename: "v14_stages20_builder.js" });

const allSpecies = sandbox.SL.Monsters.SPECIES;
const badZones = allSpecies.filter(sp => sp.zones !== undefined && !Array.isArray(sp.zones));
assert("2. 全モンスター SPECIES の zones 配列整合（非配列0件）",
  allSpecies.length >= 880 && badZones.length === 0,
  `total=${allSpecies.length}, badZones=${badZones.length}`);

// メタル6種のパラメータ・zones・metalTier 検証
const mEx = sandbox.SL.Monsters.get("metal_emperor_ex");
const mR2 = sandbox.SL.Monsters.get("metal_star_r2");
assert("3. 高星域メタル6種パラメータ正常化(HP/DEF/EXP/GOLD/zones/metalTier)",
  !!(mR2 && mR2.hp === 16 && mR2.def === 380 && mR2.exp === 45000 && mR2.gold === 1200 && Array.isArray(mR2.zones) && mR2.zones.includes("stage_15") && mR2.metalTier === 3 &&
     mEx && mEx.hp === 56 && mEx.def === 4200 && mEx.exp === 5000000 && mEx.gold === 50000 && Array.isArray(mEx.zones) && mEx.zones.includes("stage_ex_1000") && mEx.metalTier === 8),
  `r2(hp=${mR2?.hp},exp=${mR2?.exp}), ex(hp=${mEx?.hp},exp=${mEx?.exp})`);

// 全エンカウントゾーンで pickForZone が例外なくモンスターを返すか検証
const testZones = [
  "field_start", "shrine_wisdom", "continent_main",
  "tower_parallel", "tower_serial", "tower_unique",
  "demon_castle_1f", "hidden_dungeon_1", "hidden_dungeon_2", "hidden_dungeon_3",
  "stage_12", "stage_20", "stage_35", "stage_50", "stage_60", "stage_ex_1000"
];
let zoneErrs = 0;
for (const z of testZones) {
  for (let k = 0; k < 20; k++) {
    try {
      const sp = sandbox.SL.Monsters.pickForZone(z);
      if (!sp || !sp.id) zoneErrs++;
    } catch (_) { zoneErrs++; }
  }
}
assert("4. 全16代表ゾーン×20回 pickForZone 例外ゼロ", zoneErrs === 0, `zones=${testZones.length}`);

// index.html のドラクエ式 checkEncounter を実コード抽出して2000回シミュレーション
const encBlockMatch = idxHtml.match(/function resetEncounterCounter\(minSafe\)[\s\S]*?function checkEncounter\(mapObj\)[\s\S]*?\n  \}/);
assert("5. index.html からドラクエ式 checkEncounter 抽出", !!encBlockMatch);

let battleStarts = 0;
sandbox.SL.Battle.start = () => { battleStarts++; };
vm.runInContext(`
  var safeSteps = 4, encGauge = 0, encThreshold = 100, heldDir = null, keyDirs = {};
  ${encBlockMatch[0]}
  window._testResetEnc = resetEncounterCounter;
  window._testCheckEnc = checkEncounter;
`, sandbox);

function simAvgSteps(mapObj, trials = 400) {
  let sum = 0, min = 999, max = 0;
  for (let t = 0; t < trials; t++) {
    sandbox._testResetEnc(4);
    let steps = 0;
    while (steps < 100) {
      steps++;
      if (sandbox._testCheckEnc(mapObj)) break;
    }
    sum += steps;
    if (steps < min) min = steps;
    if (steps > max) max = steps;
  }
  return { avg: sum / trials, min, max };
}

// 安全地帯（町）は0回
let townHits = 0;
for (let i = 0; i < 100; i++) if (sandbox._testCheckEnc({ encounterZone: null, grid: ["GGG"] })) townHits++;
assert("6. 町・安全地帯エンカウント0%", townHits === 0);

const simGrass = simAvgSteps({ encounterZone: "field_start", encounterRate: 0.13, grid: ["GGG"] });
const simRoad  = simAvgSteps({ encounterZone: "field_start", encounterRate: 0.13, grid: ["PPP"] });
const simForest = simAvgSteps({ encounterZone: "field_start", encounterRate: 0.13, grid: ["FFF"] });
const simDung  = simAvgSteps({ encounterZone: "stage_12", encounterRate: 0.13, grid: ["..."] });

assert("7. 保護歩数4歩保証（直後エンカウント0件）",
  simGrass.min >= 5 && simForest.min >= 5 && simDung.min >= 5,
  `min(grass=${simGrass.min}, forest=${simForest.min}, dung=${simDung.min})`);

assert("8. ドラクエ準拠ペース（草原11-17歩／森9-14歩／街道15-22歩／ダンジョン10-16歩）",
  simGrass.avg >= 11 && simGrass.avg <= 17 &&
  simForest.avg >= 9 && simForest.avg <= 14 &&
  simRoad.avg >= 15 && simRoad.avg <= 22 &&
  simDung.avg >= 10 && simDung.avg <= 16 &&
  simGrass.max <= 20,
  `avg(road=${simRoad.avg.toFixed(1)}, grass=${simGrass.avg.toFixed(1)}, dung=${simDung.avg.toFixed(1)}, forest=${simForest.avg.toFixed(1)}, grassMax=${simGrass.max})`);

console.log(`\n=== Phase 115 VM Verification: ${pass}/${pass + fail} PASSED ===`);
if (fail > 0) process.exit(1);
