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

// Sandbox 構築
const stateObj = {
  gold: 500,
  mapId: "field_start",
  visitedZooms: ["field_start", "shrine_wisdom", "continent_main", "tower_parallel", "tower_serial", "tower_unique"],
  flags: { shrine_clear: true },
  orbs: { parallel: true, serial: true, unique: true },
  hiddenClears: {},
  items: { "めざまし草": 2, "しびれ消し草": 2, "ひんやり軟膏": 2, "星輝の万能薬": 1 },
  party: [
    { id: "hero", isHero: true, name: "コトン", lv: 20, hp: 120, maxHp: 120, mp: 60, maxMp: 60, atk: 30, def: 20, wis: 25, skills: [], weapon: "フレイムエッジ", armor: "ぬのの服" },
    { name: "ミラ",   lv: 20, hp: 100, maxHp: 100, mp: 50, maxMp: 50, atk: 24, def: 18, wis: 30, skills: [], weapon: "星眠のフルート杖", armor: "目覚めの頭巾" }
  ]
};

const sandbox = {
  window: {
    SL: {
      Audio: { isMuted: () => true, playSE: () => {} },
      Monsters: { SKILLS: {} },
      State: {
        ITEM_DEFS: {},
        get: () => stateObj,
        healAll: () => { stateObj.party.forEach(u => { u.hp = u.maxHp; u.mp = u.maxMp; }); return true; },
        getEffectiveStats: (u) => ({ atk: u.atk, def: u.def, wis: u.wis }),
        consumeItem: (n) => { if ((stateObj.items[n] || 0) > 0) { stateObj.items[n]--; return true; } return false; }
      },
      Maps: { get: () => ({ id: "field_start" }) }
    }
  },
  console, Math, Date, Object, Array, Number, String, Boolean, RegExp, Error, JSON, setTimeout: () => 0, setInterval: () => 0
};
sandbox.globalThis = sandbox;
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync("v11_packs/v16_dq_catalog.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_poison_chain_fx.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_status_tactics.js", "utf8"), sandbox);

const SL = sandbox.window.SL;
const ST = SL.V19StatusTactics;
const SKILLS = SL.Monsters.SKILLS;
const ITEMS = SL.State.ITEM_DEFS;

check(1, "新状態異常スキル8種登録＆Lv20主人公習得（敵専用3種除外）", () => {
  const expected = ["かえん斬り", "しびれ斬り", "スパークボルト", "星眠の調べ", "紅蓮の火柱", "めざめの鐘", "星護のベール", "光のオーラ浄化"];
  for (const s of expected) assert(SKILLS[s], "missing skill: " + s);
  for (const es of ["ねむりの粉", "しびれ放電", "しゃくねつ炎"]) {
    assert(SKILLS[es] && SKILLS[es].enemyOnly, "enemyOnly missing: " + es);
  }
  const hero = stateObj.party[0];
  SL.DQCatalog.syncHeroSpells(hero);
  for (const s of expected) assert(hero.skills.includes(s), "hero did not learn: " + s);
  for (const es of ["ねむりの粉", "しびれ放電", "しゃくねつ炎"]) assert(!hero.skills.includes(es), "hero learned enemyOnly: " + es);
  return "learned=" + expected.join(",");
});

check(2, "対策アイテム4種・属性武器3種・対策防具4種が ITEM_DEFS に登録", () => {
  const names = [
    "めざまし草", "しびれ消し草", "ひんやり軟膏", "星輝の万能薬",
    "フレイムエッジ", "星眠のフルート杖", "サンダーランス",
    "目覚めの頭巾", "絶縁の雷マント", "耐熱の氷織衣", "星守護のティアラ鎧"
  ];
  for (const n of names) assert(ITEMS[n], "missing item/gear: " + n);
  assert(ITEMS["星守護のティアラ鎧"].allStatusResist >= 0.85, "tiara resist");
  return "count=" + names.length;
});

check(3, "ねむり付与・行動スキップ・不意打ち1.35倍・物理被弾起床が機能", () => {
  const enemy = { name: "テストウルフ", hp: 100, maxHp: 100 };
  const inf = ST.tryInflictStatus(enemy, "sleep", { isEnemy: true, chance: 1.0, turns: 2, rng: () => 0.0 });
  assert(inf.applied && ST.hasStatus(enemy, "sleep"), "sleep not applied");
  const mult = ST.calcTacticMult({ elem: "slash", type: "phys" }, enemy, { isEnemyTarget: true });
  assert(mult.mult === 1.35 && mult.synergy, "expected 1.35 got " + mult.mult);
  const pre = ST.checkActorBeforeTurn(enemy, true, { rng: () => 0.99 });
  assert(pre.skip && pre.reason === "sleep", "sleep should skip enemy turn");
  const wake = ST.onUnitDamaged(enemy, true, { rng: () => 0.1 });
  assert(wake.woke && !ST.hasStatus(enemy, "sleep"), "physical hit should wake");
  return `mult=${mult.mult}, skip=${pre.skip}, woke=${wake.woke}`;
});

check(4, "まひ付与・行動ロック/行動可能・感電追撃1.30倍が機能", () => {
  const enemy = { name: "テストゴブリン", hp: 100, maxHp: 100 };
  ST.tryInflictStatus(enemy, "paralyze", { isEnemy: true, force: true, turns: 3 });
  const mult = ST.calcTacticMult({ elem: "thunder", type: "magic" }, enemy, { isEnemyTarget: true });
  assert(mult.mult === 1.3, "expected 1.3 got " + mult.mult);
  const locked = ST.checkActorBeforeTurn(enemy, true, { rng: () => 0.1 });
  assert(locked.skip && locked.reason === "paralyze", "paralyze should lock at rng=0.1");
  const acted = ST.checkActorBeforeTurn(enemy, true, { rng: () => 0.9 });
  assert(!acted.skip, "paralyze should allow act at rng=0.9");
  return `mult=${mult.mult}, locked=${locked.skip}, acted=${!acted.skip}`;
});

check(5, "やけど付与・物理攻撃0.80倍低下・温度差/烈風ブレイク1.35倍・毎ラウンドスリップ", () => {
  const enemy = { name: "テストゴーレム", hp: 100, maxHp: 100 };
  ST.tryInflictStatus(enemy, "burn", { isEnemy: true, force: true, turns: 3 });
  assert(ST.getBurnAtkMult(enemy) === 0.8, "burn atk mult should be 0.8");
  const iceM = ST.calcTacticMult({ elem: "ice", type: "magic" }, enemy, { isEnemyTarget: true });
  const windM = ST.calcTacticMult({ elem: "wind", type: "magic" }, enemy, { isEnemyTarget: true });
  assert(iceM.mult === 1.35 && windM.mult === 1.35, `expected 1.35/1.35 got ${iceM.mult}/${windM.mult}`);
  const tick = ST.processBurnTick([], [enemy], stateObj);
  assert(tick.anyHit && enemy.hp === 92 && enemy._status.burn === 2, `burn tick hp=${enemy.hp}, turns=${enemy._status.burn}`);
  return `atkMult=0.8, ice=${iceM.mult}, hp 100->${enemy.hp}`;
});

check(6, "装備耐性（目覚めの頭巾/水のはごろも/星守護のティアラ鎧）＆星護のベール完全回避", () => {
  const u = { name: "テスト勇者", lv: 10, hp: 100, maxHp: 100, armor: "目覚めの頭巾" };
  assert(ST.getUnitStatusResist(u, "sleep", stateObj) >= 0.9, "sleep resist");
  u.armor = "水のはごろも";
  const imm = ST.tryInflictStatus(u, "burn", { isEnemy: false, chance: 1.0, state: stateObj, rng: () => 0.0 });
  assert(!imm.applied && imm.immune, "水のはごろも should give burn immunity");
  u.armor = "ぬのの服";
  ST.castStatusWard(stateObj, { wardTurns: 5 });
  const warded = ST.tryInflictStatus(u, "paralyze", { isEnemy: false, chance: 1.0, state: stateObj, rng: () => 0.0 });
  assert(!warded.applied && warded.warded, "ward should block paralyze");
  stateObj._v122StatusWardTurns = 0;
  return `immune=${imm.immune}, warded=${warded.warded}`;
});

check(7, "単体浄化＆全体万能浄化（毒＋3状態異常同時解除＋バリア展開）が機能", () => {
  const u1 = stateObj.party[0], u2 = stateObj.party[1];
  u1.hp = 60; u1._poisoned = true;
  ST.tryInflictStatus(u1, "burn", { isEnemy: false, force: true });
  ST.tryInflictStatus(u2, "sleep", { isEnemy: false, force: true });
  const r1 = ST.cureUnitStatus(u1, ["burn", "poison"], 20);
  assert(!u1._poisoned && !ST.hasStatus(u1, "burn") && r1.healed === 20, "single cure failed");
  u1._poisoned = true;
  ST.tryInflictStatus(u1, "paralyze", { isEnemy: false, force: true });
  const rAll = ST.curePartyStatus(stateObj, { kinds: "all", healHp: 50, wardTurns: 3 });
  assert(!u1._poisoned && !ST.hasAnyStatus(u1, true) && !ST.hasAnyStatus(u2, true), "party cure failed");
  assert(rAll.wardTurns >= 3, "party ward not set");
  return `curedCount=${rAll.curedCount}, wardTurns=${rAll.wardTurns}`;
});

check(8, "敵の状態異常スキル選出（S1序盤は安全0%・S2〜S5は種族別選出）", () => {
  const s1Mob = { name: "コトバまる", stageNo: 1 };
  assert(ST.maybePickEnemyStatusSkill(s1Mob, 1, { rng: () => 0.0 }) === null, "S1 should not pick status skill");
  const thunderMob = { name: "サンダーロボ", stageNo: 4 };
  const pickedT = ST.maybePickEnemyStatusSkill(thunderMob, 4, { rng: () => 0.01 });
  assert(pickedT && pickedT.statusKind === "paralyze", "expected paralyze skill");
  const fireBoss = { name: "マグマドラゴン", stageNo: 5, isBoss: true };
  const pickedF = ST.maybePickEnemyStatusSkill(fireBoss, 5, { rng: () => 0.01 });
  assert(pickedF && pickedF.statusKind === "burn" && pickedF.scope === "all", "expected all burn skill");
  return `S1=null, S4=${pickedT.name}, S5=${pickedF.name}(${pickedF.scope})`;
});

check(9, "戦闘終了・healAll で全状態異常＆星護ベールが自動クリアされる", () => {
  const u1 = stateObj.party[0];
  ST.tryInflictStatus(u1, "sleep", { isEnemy: false, force: true });
  ST.tryInflictStatus(u1, "paralyze", { isEnemy: false, force: true });
  ST.castStatusWard(stateObj, { wardTurns: 4 });
  SL.State.healAll();
  assert(!ST.hasAnyStatus(u1, false) && stateObj._v122StatusWardTurns === 0, "healAll did not clear");
  ST.tryInflictStatus(u1, "burn", { isEnemy: false, force: true });
  ST.onBattleEnd(stateObj);
  assert(!ST.hasAnyStatus(u1, false), "onBattleEnd did not clear");
  return "healAll & onBattleEnd cleared OK";
});

check(10, "index.html / v11_core_engine / v14_inventory / v18_battle_cinematic_pro / build_home_study_app 統合整合", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const core = fs.readFileSync("v11_packs/v11_core_engine.js", "utf8");
  const inv = fs.readFileSync("v11_packs/v14_inventory.js", "utf8");
  const pro = fs.readFileSync("v11_packs/v18_battle_cinematic_pro.js", "utf8");
  const bhs = fs.readFileSync("build_home_study_app.js", "utf8");
  assert(/v11_packs\/v19_status_tactics\.js\?v=12[2-9]/.test(html), "index.html script missing");
  assert(core.includes("V19StatusTactics.checkActorBeforeTurn") && core.includes("V19StatusTactics.processBurnTick"), "core hooks missing");
  assert(inv.includes('d.type==="cure_status_all"'), "inventory hook missing");
  assert(pro.includes("paralyze:") && pro.includes("burn:") && pro.includes("sleep:"), "cinematic palettes missing");
  assert(bhs.includes('"v19_status_tactics.js"'), "home study exclusion missing");
  return "all integrations & exclusions OK";
});

console.log(`\n=== Phase 122 VM Verification: ${passed}/${passed + failed} PASSED ===`);
if (failed > 0) process.exit(1);
