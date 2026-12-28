import fs from "node:fs";
import vm from "node:vm";

let passed = 0, failed = 0;
function check(idx, name, fn) {
  try {
    const detail = fn();
    passed++;
    console.log(`[PASS] ${idx}. ${name}${detail ? " :: " + detail : ""}`);
  } catch (e) {
    failed++;
    console.error(`[FAIL] ${idx}. ${name} :: ${e.message}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); }

const stateObj = {
  gold: 500, mapId: "field_start",
  party: [
    { id: "hero", isHero: true, name: "ゆうしゃ", lv: 15, hp: 100, maxHp: 100, atk: 28, wis: 24, subject: "国語", skills: ["いやし"] },
    { id: "c_sci", isHero: false, name: "フラスコ精霊", lv: 15, hp: 80, maxHp: 80, atk: 18, wis: 26, subject: "理科", skills: [] },
    { id: "c_pe",  isHero: false, name: "スポーティウルフ", lv: 12, hp: 90, maxHp: 90, atk: 28, wis: 12, subject: "体育", skills: [] }
  ],
  wagon: [
    { id: "c_mus", isHero: false, name: "メロディバード", lv: 14, hp: 75, maxHp: 75, atk: 15, wis: 28, subject: "音楽", skills: ["いやし", "星護のベール"] },
    { id: "c_eng", isHero: false, name: "アルファバット", lv: 16, hp: 85, maxHp: 85, atk: 24, wis: 22, subject: "英語", skills: ["しびれ斬り"] },
    { id: "c_hom", isHero: false, name: "エプロンマージ", lv: 18, hp: 110, maxHp: 110, atk: 22, wis: 34, subject: "家庭", skills: ["きよめの光", "めざめの鐘", "聖域の浄化"] }
  ]
};

const lsMap = new Map();
const sandbox = {
  window: {
    SL: {
      Audio: { isMuted: () => true, playSE: () => {} },
      UI: { showToast: () => {}, updateHUD: () => {} },
      Monsters: { SKILLS: {} },
      State: { ITEM_DEFS: {}, get: () => stateObj, markDirty: () => {} },
      Maps: { get: () => ({ id: "field_start" }) }
    }
  },
  localStorage: {
    getItem: (k) => lsMap.has(k) ? lsMap.get(k) : null,
    setItem: (k, v) => lsMap.set(k, String(v))
  },
  console, Math, Date, Object, Array, Number, String, Boolean, RegExp, Error, JSON, setTimeout: () => 0, setInterval: () => 0
};
sandbox.globalThis = sandbox;
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync("v11_packs/v16_dq_catalog.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_poison_chain_fx.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_status_tactics.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_companion_synergy.js", "utf8"), sandbox);

const SL = sandbox.window.SL;
const CS = SL.V19CompanionSynergy;

check(1, "全11教科の仲間固有スキル習得ルートが定義され、すべて実在スキルと整合", () => {
  const keys = Object.keys(CS.SUBJECT_COMPANION_SKILLS);
  assert(keys.length === 11, "expected 11 subjects got " + keys.length);
  const defs = SL.Monsters.SKILLS;
  let total = 0;
  for (const subj of keys) {
    for (const e of CS.SUBJECT_COMPANION_SKILLS[subj]) {
      assert(defs[e.name], `unknown skill ${e.name} in ${subj}`);
      total++;
    }
  }
  return `subjects=${keys.length}, entries=${total}`;
});

check(2, "DQCatalog.syncHeroSpells ラップ経由で理科仲間(Lv15)が毒系固有スキルを自動習得", () => {
  const sci = stateObj.party[1];
  SL.DQCatalog.syncHeroSpells(sci);
  assert(sci.skills.includes("どくのトゲ") && sci.skills.includes("ポイズンボルト") && sci.skills.includes("ヴェノムミスト"), `skills=${sci.skills.join(",")}`);
  return sci.skills.filter(s => /どく|ポイズン|ヴェノム/.test(s)).join(", ");
});

check(3, "体育仲間(Lv12)の『次に覚える固有スキル予告』がLv16/Lv18昇順で算出される", () => {
  const pe = stateObj.party[2];
  SL.DQCatalog.syncHeroSpells(pe);
  assert(pe.skills.includes("かえん斬り"), "should have learned かえん斬り at Lv12");
  const up = CS.getCompanionUpcomingSkills(pe, 3);
  assert(up.length === 2 && up[0].name === "れんぞくキック" && up[1].name === "紅蓮の火柱", JSON.stringify(up));
  return up.map(x => `Lv.${x.learnLv}:${x.name}`).join(" -> ");
});

check(4, "敵の属性＆状態異常相性解析（炎龍=氷弱点＆火傷耐性 / 機械ロボ=雷弱点＆麻痺耐性 / やけど時コンボ提案）", () => {
  const drg = { name: "マグマドラゴン", id: "magma_dragon", hp: 200, maxHp: 200 };
  const a1 = CS.analyzeEnemyAffinities(drg);
  assert(a1.weak.includes("❄️氷弱点") && a1.resist.includes("🔥やけど耐性"), JSON.stringify(a1));
  const robo = { name: "サンダーロボ", id: "thunder_robo", hp: 200, maxHp: 200, _status: { burn: 2 } };
  const a2 = CS.analyzeEnemyAffinities(robo);
  assert(a2.weak.includes("⚡雷弱点") && a2.tip.includes("1.35倍"), JSON.stringify(a2));
  return `drg=${a1.weak.join(",")}/${a1.resist.join(",")}, tip="${a2.tip}"`;
});

check(5, "編成プリセット保存・localStorage二重永続化・呼出で主人公先頭維持＆メンバー総数不変", () => {
  const totalBefore = stateObj.party.length + stateObj.wagon.length;
  const saved = CS.savePreset(0, "お気に入りA", stateObj);
  assert(saved.ok && lsMap.has("sl_v125_party_presets_v1"), "save failed");
  // 一時的に自動編成で入れ替えてからプリセット0を呼び戻す
  CS.autoBuildPreset("boss", stateObj);
  const loaded = CS.applyPreset(0, stateObj);
  const totalAfter = stateObj.party.length + stateObj.wagon.length;
  assert(loaded.ok && stateObj.party[0].isHero && stateObj.party[1].id === "c_sci" && totalAfter === totalBefore, `total ${totalBefore}->${totalAfter}`);
  return `restored=${loaded.names.join("・")} (total=${totalAfter})`;
});

check(6, "自動おすすめ編成3種（バランス・状態異常特化・ボス高火力）が主人公固定＆上限4人＆重複ゼロで機能", () => {
  for (const mode of ["balanced", "status", "boss"]) {
    const res = CS.autoBuildPreset(mode, stateObj);
    assert(res.ok && stateObj.party.length === 4 && stateObj.party[0].isHero, `mode ${mode} failed`);
    const ids = [...stateObj.party, ...stateObj.wagon].map(u => u.id);
    assert(new Set(ids).size === 6, `duplicate or lost member in ${mode}: ${ids.join(",")}`);
  }
  CS.autoBuildPreset("status", stateObj);
  assert(stateObj.party.some(u => u.id === "c_sci"), "status preset should pick poison/status specialist");
  return "balanced/status/boss OK (no dup/loss)";
});

check(7, "探索＆育成ナビ向けHTML断片（仲間予告＋3プリセット＋自動編成ボタン）が生成される", () => {
  const html = CS.buildNavSectionHtml(stateObj);
  assert(html.includes("仲間モンスター育成") && html.includes("data-p125-save=\"0\"") && html.includes("data-p125-auto=\"status\""), "nav html missing parts");
  return `htmlLen=${html.length}`;
});

check(8, "index.html / v11_core_engine / v19_explore_growth / build_home_study_app 統合整合", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const core = fs.readFileSync("v11_packs/v11_core_engine.js", "utf8");
  const eg = fs.readFileSync("v11_packs/v19_explore_growth.js", "utf8");
  const bhs = fs.readFileSync("build_home_study_app.js", "utf8");
  assert(/v11_packs\/v19_companion_synergy\.js\?v=12[5-9]/.test(html), "index script missing");
  assert(core.includes("V19CompanionSynergy.syncBattleAffinityBadge"), "core affinity hook missing");
  assert(eg.includes("V19CompanionSynergy.appendNavSectionDom") || eg.includes("V19CompanionSynergy.buildNavSectionHtml"), "explore modal integration missing");
  assert(bhs.includes('"v19_companion_synergy.js"'), "home study exclusion missing");
  return "all integrations & exclusions OK";
});

console.log(`\n=== Phase 125 VM Verification: ${passed}/${passed + failed} PASSED ===`);
if (failed > 0) process.exit(1);
