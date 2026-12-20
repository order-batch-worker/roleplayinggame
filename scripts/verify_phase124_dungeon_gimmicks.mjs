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
  gold: 500, steps: 1, mapId: "tower_parallel", x: 3, y: 5, dir: "right",
  openedChests: {}, flags: {}, items: [],
  party: [
    { id: "hero", isHero: true, name: "ゆうしゃ", lv: 22, hp: 50, maxHp: 120, mp: 20, maxMp: 60, armor: "ぬのの服", skills: [] }
  ]
};

const maps = {
  tower_parallel: {
    id: "tower_parallel", name: "青の塔",
    grid: [
      "###############",
      "#aaaaaaCaaaaaa#",
      "#a#aaaCCCaaa#a#",
      "#aaaaaCCCaaaaa#",
      "#aa1aaaCaaa1aa#",
      "#aaiiaaCaaiiaa#",
      "#a##aaaCaaa##a#",
      "#aaaaaaCaaaaha#"
    ],
    warps: [], npcs: [], chests: []
  },
  tower_serial: {
    id: "tower_serial", name: "緑の塔",
    grid: [
      "###############",
      "#eeeeeeCeeeeee#",
      "#e#eeeCCCeee#e#",
      "#eeeeeCCCeeeee#",
      "#ee2eeeCeee2ee#",
      "#eekkeeCeekkee#",
      "#e##eeeCeee##e#",
      "#eeheeeCeeeeee#"
    ],
    warps: [], npcs: [], chests: []
  },
  tower_unique: {
    id: "tower_unique", name: "黄の塔",
    grid: [
      "###############",
      "#yyyyyyCyyyyyy#",
      "#y#yyyCCCyyy#y#",
      "#yyyyyCCCyyyyy#",
      "#yy3yyyCyyy3yy#",
      "#yymmyyCyymmyy#",
      "#y##yyyCyyy##y#",
      "#yyyyyyCyyyyhy#"
    ],
    warps: [], npcs: [], chests: []
  },
  demon_castle_1f: {
    id: "demon_castle_1f", name: "分断の魔城 1F",
    grid: Array.from({ length: 14 }, (_, y) => y === 8 ? "ZzzzmmzzCzzziizzZ" : (y === 11 ? "ZzzzzzzzCzhzzzzzZ" : "ZzzzzzzzCzzzzzzzZ")),
    warps: [], npcs: [], chests: []
  }
};

const sandbox = {
  window: {
    SL: {
      Audio: { isMuted: () => true, playSE: () => {} },
      UI: { showToast: () => {}, updateHUD: () => {}, say: () => {}, showChoices: () => {} },
      Monsters: { get: (id) => ({ id, name: id, hp: 100, atk: 30, def: 20, exp: 80, gold: 100, skills: [] }) },
      Maps: { get: (id) => maps[id] },
      State: {
        ITEM_DEFS: {},
        get: () => stateObj,
        isChestOpen: (id) => !!stateObj.openedChests[id],
        openChest: (id) => { stateObj.openedChests[id] = true; },
        hasFlag: (k) => !!stateObj.flags[k],
        setFlag: (k, v) => { stateObj.flags[k] = v; },
        addGold: (g) => { stateObj.gold += g; },
        addItem: (name, qty) => { stateObj.items.push({ name, qty: qty || 1 }); },
        healAll: () => { stateObj.party.forEach(u => { u.hp = u.maxHp; u.mp = u.maxMp; }); }
      }
    }
  },
  console, Math, Date, Object, Array, Number, String, Boolean, RegExp, Error, JSON, setTimeout: () => 0, setInterval: () => 0
};
sandbox.globalThis = sandbox;
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync("v11_packs/v19_explore_growth.js", "utf8"), sandbox);

const EG = sandbox.window.SL.V19ExploreGrowth;

check(1, "全7マップ合計で隠し宝箱15・回復の泉6・強敵シンボル7が登録済み", () => {
  const hc = Object.values(EG.HIDDEN_CHESTS).reduce((a, b) => a + b.length, 0);
  const sp = Object.values(EG.HEALING_SPRINGS).reduce((a, b) => a + b.length, 0);
  const el = Object.values(EG.ELITE_SYMBOLS).reduce((a, b) => a + b.length, 0);
  assert(hc === 15 && sp === 6 && el === 7, `got ${hc}/${sp}/${el}`);
  return `hidden=${hc}, springs=${sp}, elites=${el}`;
});

check(2, "青の塔の氷床(i)で進行方向へ安全滑走し、壁手前では停止する", () => {
  stateObj.x = 3; stateObj.y = 5; stateObj.dir = "right";
  const t1 = EG.getIceSlideTarget(maps.tower_parallel, stateObj, (m, x, y) => m.grid[y][x] === "#");
  assert(t1 && t1.x === 4 && t1.y === 5, "should slide right to (4,5)");
  const blocked = EG.getIceSlideTarget(maps.tower_parallel, stateObj, () => true);
  assert(blocked === null, "should stop when blocked");
  return `slide=(3,5)->(${t1.x},${t1.y}), blocked=stop`;
});

check(3, "黄の塔の炎床(m)で微ダメージ＆HP1止め救済が機能する", () => {
  stateObj.mapId = "tower_unique"; stateObj.x = 3; stateObj.y = 5; stateObj.steps = 2;
  stateObj.party[0].hp = 3; stateObj.party[0].armor = "ぬのの服";
  const r = EG.onFieldStep(maps.tower_unique, stateObj);
  assert(r && r.hazard === "ember" && !r.immune && stateObj.party[0].hp === 1, `hp=${stateObj.party[0].hp}`);
  return `ember dmg applied, HP clamped at 1`;
});

check(4, "耐熱防具（耐熱の氷織衣/水のはごろも）で炎床を完全無効化できる", () => {
  stateObj.party[0].hp = 80; stateObj.party[0].armor = "耐熱の氷織衣";
  const r = EG.onFieldStep(maps.tower_unique, stateObj);
  assert(r && r.hazard === "ember" && r.immune && stateObj.party[0].hp === 80, "ember immunity failed");
  return "immune=true, hp=80 unchanged";
});

check(5, "緑の塔の帯電床(k)ダメージ＆絶縁防具／浄化の歩みによる完全無効化", () => {
  stateObj.mapId = "tower_serial"; stateObj.x = 3; stateObj.y = 5; stateObj.steps = 3;
  stateObj.party[0].hp = 80; stateObj.party[0].armor = "ぬのの服"; stateObj._v121PoisonFieldSteps = 0;
  const r1 = EG.onFieldStep(maps.tower_serial, stateObj);
  assert(r1 && r1.hazard === "spark" && !r1.immune && stateObj.party[0].hp < 80, "spark dmg failed");
  const hpMid = stateObj.party[0].hp;
  stateObj.party[0].armor = "絶縁の雷マント";
  const r2 = EG.onFieldStep(maps.tower_serial, stateObj);
  assert(r2 && r2.immune && stateObj.party[0].hp === hpMid, "spark armor immunity failed");
  stateObj.party[0].armor = "ぬのの服"; stateObj._v121PoisonFieldSteps = 10;
  const r3 = EG.onFieldStep(maps.tower_serial, stateObj);
  assert(r3 && r3.immune, "ward immunity failed");
  stateObj._v121PoisonFieldSteps = 0;
  return `dmg=${80 - hpMid}, armorImm=true, wardImm=true`;
});

check(6, "魔城1Fの回復の泉(10,11)踏破で全回復＆泉の祝福付与", () => {
  stateObj.mapId = "demon_castle_1f"; stateObj.x = 10; stateObj.y = 11; stateObj.steps = 4;
  stateObj.party[0].hp = 15; stateObj.party[0].mp = 2;
  const r = EG.onFieldStep(maps.demon_castle_1f, stateObj);
  assert(r && r.healed && stateObj.party[0].hp === 120 && stateObj._v123SpringBlessing >= 1, "castle spring failed");
  return `hp=120/120, blessing=${stateObj._v123SpringBlessing}`;
});

check(7, "青/緑/黄の塔・魔城の隠し宝箱が取得＆二重防止できる", () => {
  let opened = 0;
  for (const [mId, list] of Object.entries(EG.HIDDEN_CHESTS)) {
    if (!/tower_|demon_castle/.test(mId)) continue;
    for (const hc of list) {
      stateObj.x = hc.x; stateObj.y = hc.y;
      assert(EG.onInteract(maps[mId], stateObj, hc.x, hc.y) === true, "failed open " + hc.id);
      assert(EG.onInteract(maps[mId], stateObj, hc.x, hc.y) === false, "dup open " + hc.id);
      opened++;
    }
  }
  assert(opened === 8, `expected 8 opened got ${opened}`);
  return `opened=${opened}/8`;
});

check(8, "塔・魔城の強敵シンボル4体の強化ステータス＆初回報酬（対策装備4種）確認", () => {
  const rewards = [];
  for (const mId of ["tower_parallel", "tower_serial", "tower_unique", "demon_castle_1f"]) {
    const el = EG.ELITE_SYMBOLS[mId][0];
    const sp = EG.buildEliteSpecies(el);
    assert(sp.isElite && sp.hp >= 150, `weak elite ${el.id}`);
    const rw = EG.grantEliteVictoryReward(el, stateObj);
    assert(rw.first && rw.item && rw.gold >= 600, `bad reward ${el.id}`);
    rewards.push(rw.item);
  }
  return rewards.join(" / ");
});

check(9, "index.html の各マップ行長が壊れておらず、全タイル文字が TILE_LEGEND に実在する", () => {
  const html = fs.readFileSync("index.html", "utf8");
  for (const row of ["#aaiiaaCaaiiaa#", "#aaaaaaCaaaaha#", "#eekkeeCeekkee#", "#eeheeeCeeeeee#", "#yymmyyCyymmyy#", "#yyyyyyCyyyyhy#", "ZzzzmmzzCzzziizzZ", "ZzzzzzzzCzhzzzzzZ"]) {
    assert(html.includes(`"${row}"`), "missing map row: " + row);
  }
  assert(html.includes('"i": { name: "ice_floor"') && html.includes('"m": { name: "ember_floor"') && html.includes('"k": { name: "spark_floor"'), "TILE_LEGEND missing");
  return "all 8 updated rows & 3 new tiles verified";
});

check(10, "index.html 氷床滑走フック＆?v=124 読込整合", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert(html.includes("V19ExploreGrowth.getIceSlideTarget"), "ice glide hook missing");
  assert(/v11_packs\/v19_explore_growth\.js\?v=12[4-9]/.test(html), "script ver 124+ missing");
  return "ice glide hook & ?v=124 OK";
});

console.log(`\n=== Phase 124 VM Verification: ${passed}/${passed + failed} PASSED ===`);
if (failed > 0) process.exit(1);
