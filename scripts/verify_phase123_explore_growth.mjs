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
  gold: 180,
  steps: 10,
  mapId: "field_start",
  x: 16,
  y: 6,
  visitedZooms: ["field_start", "shrine_wisdom", "continent_main"],
  openedChests: {},
  flags: { shrine_clear: true },
  orbs: {},
  hiddenClears: {},
  items: [],
  party: [
    { id: "hero", isHero: true, name: "ゆうしゃ", lv: 4, exp: 15, nextExp: 25, hp: 20, maxHp: 60, mp: 5, maxMp: 30, atk: 14, def: 10, wis: 12, weapon: "ひのきの棒", armor: "ぬのの服", skills: ["いやし"], _poisoned: true }
  ]
};

const sampleMaps = {
  field_start: {
    id: "field_start",
    name: "はじまりの草原",
    grid: Array.from({ length: 18 }, (_, y) => y === 6 ? "M......r.....w..h...,..M" : "M......................M"),
    chests: [{ id: "field_chest1", x: 18, y: 12 }]
  },
  continent_main: {
    id: "continent_main",
    name: "統合の大陸",
    grid: Array.from({ length: 20 }, (_, y) => y === 9 ? "M.......r..ww.rh.T.........M" : "M..........................M"),
    chests: [{ id: "cont_chest_sw", x: 2, y: 15 }, { id: "cont_chest_ne", x: 25, y: 6 }]
  }
};

const sandbox = {
  window: {
    SL: {
      Audio: { isMuted: () => true, playSE: () => {} },
      UI: { showToast: () => {}, updateHUD: () => {}, say: () => {}, showChoices: () => {} },
      Monsters: {
        SKILLS: {},
        get: (id) => ({ id, name: "スポーティウルフ", hp: 30, atk: 10, def: 6, exp: 8, gold: 12, subject: "体育", skills: [] })
      },
      Maps: { get: (id) => sampleMaps[id] || sampleMaps.field_start },
      State: {
        ITEM_DEFS: {},
        get: () => stateObj,
        isChestOpen: (id) => !!stateObj.openedChests[id],
        openChest: (id) => { stateObj.openedChests[id] = true; },
        hasFlag: (k) => !!stateObj.flags[k],
        setFlag: (k, v) => { stateObj.flags[k] = v; },
        addGold: (g) => { stateObj.gold += g; },
        addItem: (name, qty) => { stateObj.items.push({ name, qty: qty || 1 }); },
        healAll: () => {
          stateObj.party.forEach(u => { u.hp = u.maxHp; u.mp = u.maxMp; u._poisoned = false; });
        }
      }
    }
  },
  console, Math, Date, Object, Array, Number, String, Boolean, RegExp, Error, JSON, setTimeout: () => 0, setInterval: () => 0
};
sandbox.globalThis = sandbox;
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync("v11_packs/v16_dq_catalog.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v14_balance_equip.js", "utf8"), sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_explore_growth.js", "utf8"), sandbox);

const SL = sandbox.window.SL;
const EG = SL.V19ExploreGrowth;

check(1, "隠し宝箱7箇所・回復の泉2箇所・強敵シンボル3体が全マップ定義済み", () => {
  const hcCnt = Object.values(EG.HIDDEN_CHESTS).reduce((a, b) => a + b.length, 0);
  const spCnt = Object.values(EG.HEALING_SPRINGS).reduce((a, b) => a + b.length, 0);
  const elCnt = Object.values(EG.ELITE_SYMBOLS).reduce((a, b) => a + b.length, 0);
  assert(hcCnt >= 7 && spCnt >= 2 && elCnt >= 3, `counts=${hcCnt}/${spCnt}/${elCnt}`);
  return `hidden=${hcCnt}, springs=${spCnt}, elites=${elCnt}`;
});

check(2, "回復の泉タイル踏破でHP/MP全回復・解毒・泉の祝福(EXP+25%)が付与され同一歩連発しない", () => {
  const r1 = EG.onFieldStep(sampleMaps.field_start, stateObj);
  assert(r1 && r1.healed && stateObj.party[0].hp === 60 && stateObj.party[0].mp === 30 && !stateObj.party[0]._poisoned, "spring did not heal");
  assert(stateObj._v123SpringBlessing === 1, "blessing not set");
  const r2 = EG.onFieldStep(sampleMaps.field_start, stateObj);
  assert(r2 && r2.cooldown, "same-step cooldown failed");
  return `hp=${stateObj.party[0].hp}/${stateObj.party[0].maxHp}, blessing=${stateObj._v123SpringBlessing}`;
});

check(3, "泉の祝福が戦闘勝利ボーナスにEXP+25%を加算し1戦後に消費される", () => {
  const flow = SL.V14Balance.calcVictoryFlowBonus(stateObj, { baseExp: 20, baseGold: 10, tookDamage: true, heroHpRatio: 0.8 });
  assert(flow.tags.some(t => t.includes("泉の祝福")), "blessing tag missing");
  const gotExp = typeof flow.exp === "number" ? flow.exp : flow.totalExp;
  assert(gotExp >= 25, `expected >=25 got ${gotExp} (keys=${Object.keys(flow).join(",")})`);
  assert(stateObj._v123SpringBlessing === 0, "blessing should be consumed");
  return `exp 20->${gotExp}, tag="${flow.tags[0]}"`;
});

check(4, "隠し宝箱の調べ取得・アイテム/G付与・二重取得防止が機能", () => {
  stateObj.x = 4; stateObj.y = 4;
  const g0 = stateObj.gold;
  const ok1 = EG.onInteract(sampleMaps.field_start, stateObj, 4, 3);
  assert(ok1 === true && stateObj.openedChests["p123_hc_field_flower"] === true, "hidden chest did not open");
  assert(stateObj.gold === g0 + 60 && stateObj.items.some(x => x.name === "めざまし草"), "reward missing");
  const ok2 = EG.onInteract(sampleMaps.field_start, stateObj, 4, 3);
  assert(ok2 === false && stateObj.gold === g0 + 60, "duplicate open prevented failed");
  return `gold +60, item=めざまし草`;
});

check(5, "強敵シンボルの強化ステータス生成＆初回撃破報酬（装備＋G）＆再戦重複防止", () => {
  const el = EG.ELITE_SYMBOLS.field_start[0];
  const sp = EG.buildEliteSpecies(el);
  assert(sp.isElite && sp.hp > 40 && sp.exp >= 20 && sp.gold >= 40, `bad elite stats hp=${sp.hp} exp=${sp.exp}`);
  const g0 = stateObj.gold;
  const rw1 = EG.grantEliteVictoryReward(el, stateObj);
  assert(rw1.first && rw1.item === "ヴェノムダガー" && stateObj.gold === g0 + 160, "first elite reward failed");
  const rw2 = EG.grantEliteVictoryReward(el, stateObj);
  assert(!rw2.first && stateObj.gold === g0 + 160, "repeat elite reward should not duplicate");
  return `elite=${sp.name}(HP=${sp.hp}), reward=${rw1.item}+${rw1.gold}G`;
});

check(6, "次に覚えるスキル予告（主人公Lv.4から未習得スキル昇順抽出＆敵専用除外）", () => {
  const up = EG.getUpcomingSkills(stateObj.party[0], 5);
  assert(up.length === 5 && up[0].learnLv >= 5 && up.every(x => x.remainLv > 0), "upcoming skills invalid");
  assert(up.every(x => !/もうどくの霧|ねむりの粉/.test(x.name)), "enemyOnly leaked");
  return up.map(x => `Lv.${x.learnLv}:${x.name}`).join(", ");
});

check(7, "戦闘後次目標ナビに『あと○Lvで新スキル習得』が自動統合される", () => {
  const hint = SL.V14Balance.buildNextGoalHint(stateObj, 5, 10);
  assert(hint.includes("次Lv.5") && hint.includes("習得！"), `hint="${hint}"`);
  return hint;
});

check(8, "現在到達ステージ＆所持Gに基づくおすすめ装備アップグレード算出が機能", () => {
  const ups = EG.getRecommendedUpgrades(stateObj, 4);
  assert(ups.length >= 2, "upgrades empty");
  assert(ups[0].canBuyNow === true, `expected buyable first, got ${ups[0].name}`);
  return ups.map(u => `${u.name}(${u.price}G,${u.canBuyNow ? "BUY" : "need" + u.needGold})`).join(" / ");
});

check(9, "マップ探索サマリー（通常宝箱・隠し宝箱・泉・強敵・未発見ヒント）が正確に集計される", () => {
  const sum = EG.getMapExploreSummary("field_start", stateObj);
  assert(sum.hiddenTotal === 2 && sum.hiddenOpened === 1 && sum.hiddenUnopenedHints.length === 1, "hidden summary mismatch");
  assert(sum.springs.length === 1 && sum.elites.length === 1 && sum.elites[0].cleared === true, "spring/elite summary mismatch");
  return `hidden=${sum.hiddenOpened}/${sum.hiddenTotal}, nextHint="${sum.hiddenUnopenedHints[0]}"`;
});

check(10, "index.html(タイルh配置/描画/step/interact/読込) & build_home_study_app(除外) 整合", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const bhs = fs.readFileSync("build_home_study_app.js", "utf8");
  assert(html.includes('name === "healing_spring"') && html.includes('"h": { name: "healing_spring"'), "healing_spring tile missing");
  assert(html.includes('"M......r.....w..h...,..M"') && html.includes('"M.......r..ww.rh.T.........M"'), "map spring placement missing");
  assert(html.includes("V19ExploreGrowth.onFieldStep") && html.includes("V19ExploreGrowth.onInteract") && html.includes("V19ExploreGrowth.draw2D"), "engine hooks missing");
  assert(/v11_packs\/v19_explore_growth\.js\?v=12[3-9]/.test(html), "script tag missing");
  assert(bhs.includes('"v19_explore_growth.js"'), "home study exclusion missing");
  return "all integrations & exclusions OK";
});

console.log(`\n=== Phase 123 VM Verification: ${passed}/${passed + failed} PASSED ===`);
if (failed > 0) process.exit(1);
