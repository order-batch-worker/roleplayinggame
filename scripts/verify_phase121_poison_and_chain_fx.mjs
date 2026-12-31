import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';

let passed = 0;
function check(name, cond, detail = '') {
  assert.ok(cond, `FAIL: ${name} (${detail})`);
  passed++;
  console.log(`[PASS] ${passed}. ${name}${detail ? ' :: ' + detail : ''}`);
}

const stateObj = {
  mapId: 'field_start',
  x: 15,
  y: 12,
  gold: 500,
  party: [
    { id: 'hero', isHero: true, name: 'ゆうしゃ', lv: 15, hp: 100, maxHp: 100, mp: 50, maxMp: 50, atk: 30, def: 20, wis: 25, spd: 14, weapon: null, armor: null, skills: ['いやし', 'ひばな', 'ほしとび'] },
    { id: 'ally1', isHero: false, name: 'コトン', lv: 12, hp: 80, maxHp: 80, mp: 30, maxMp: 30, atk: 20, def: 15, wis: 20, spd: 10, weapon: null, armor: null, skills: ['ことだま'] }
  ],
  wagon: [],
  items: [
    { name: 'どくけし草', qty: 3 },
    { name: '星露の解毒薬', qty: 2 }
  ]
};

const ITEM_DEFS = {};
const SKILLS = {};

const sandbox = {
  Math, Date, console, setTimeout, clearTimeout, setInterval: () => 0,
  window: null,
  document: undefined,
  SL: {
    State: {
      ITEM_DEFS,
      get: () => stateObj,
      consumeItem: (n) => {
        const it = stateObj.items.find((x) => x.name === n && x.qty > 0);
        if (!it) return false;
        it.qty--;
        return true;
      },
      healAll: () => {
        stateObj.party.forEach((u) => { u.hp = u.maxHp; u.mp = u.maxMp; });
      }
    },
    Monsters: { SKILLS },
    V14Balance: {
      getChainBonus: () => ({ wins: 5, expMult: 1.3, goldMult: 1.25, critBonus: 0.06, dropBonus: 0.09, tierName: '🔥星火フィーバー' }),
      guardEnemyHp: () => false
    },
    UI: { showToast: () => {}, updateHUD: () => {} }
  }
};
sandbox.window = sandbox;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync('v11_packs/v16_dq_catalog.js', 'utf8'), sandbox);
vm.runInContext(fs.readFileSync('v11_packs/v19_poison_chain_fx.js', 'utf8'), sandbox);

const P = sandbox.SL.V19PoisonChain;
const Cat = sandbox.SL.DQCatalog;

// 1. 毒呪文・毒攻撃・毒回復呪文・毒回避呪文・敵専用毒技の登録と習得確認
Cat.syncHeroSpells(stateObj.party[0]);
const heroSk = stateObj.party[0].skills;
check(
  '毒単体/全体攻撃・毒単体/全体呪文・毒回復呪文・毒回避呪文がカタログ登録＆Lv15主人公へ習得（敵専用技は除外）',
  heroSk.includes('どくのトゲ') && heroSk.includes('ポイズンボルト') &&
  heroSk.includes('ヴェノムミスト') && heroSk.includes('毒針乱舞') &&
  heroSk.includes('きよめの光') && heroSk.includes('浄化の歩み') && heroSk.includes('聖域の浄化') &&
  !heroSk.includes('もうどくの霧') && !heroSk.includes('ヴェノムファング') &&
  Boolean(SKILLS['星毒の嵐'] && SKILLS['もうどくの霧'] && SKILLS['ヴェノムファング']),
  `heroLearnedPoisonRelated=${heroSk.filter((x) => /どく|毒|ポイズン|ヴェノム|きよめ|浄化/.test(x)).join(',')}`
);

// 2. 毒回復アイテム・毒属性武器・毒耐性/毒沼無効防具の登録
check(
  '毒回復アイテム2種・毒属性武器1種・毒対策防具2種が ITEM_DEFS へ登録',
  ITEM_DEFS['どくけし草']?.type === 'cure_poison' &&
  ITEM_DEFS['星露の解毒薬']?.type === 'cure_poison_all' &&
  ITEM_DEFS['ヴェノムダガー']?.elem === 'poison' &&
  ITEM_DEFS['毒よけのマント']?.swampImmune === true &&
  ITEM_DEFS['浄星の聖衣']?.poisonResist === 1.0,
  'items & gear registered OK'
);

// 3. 毒属性相性（弱点1.35倍・耐性0.65倍・毒状態への毒追撃1.35倍）
const weakMob = { name: 'ウルフ', shape: 'wolf', attrSubject: '体育・保健体育', hp: 50, maxHp: 50, _poisonTurns: 0 };
const resMob = { name: 'ゴーレム', shape: 'golem', attrSubject: '情報・技術', hp: 50, maxHp: 50, _poisonTurns: 0 };
const mWeak = P.calcPoisonElemMult(weakMob, true);
const mRes = P.calcPoisonElemMult(resMob, true);
weakMob._poisonTurns = 3;
const mBurst = P.calcPoisonElemMult(weakMob, true);
check(
  '毒属性ダメージ倍率（弱点1.35倍 / 耐性0.65倍 / 毒追撃でさらに1.35倍）',
  mWeak.mult === 1.35 && mRes.mult === 0.65 && mBurst.mult > 1.8,
  `weak=${mWeak.mult}, res=${mRes.mult}, burst=${mBurst.mult}`
);

// 4. 敵への毒付与＆ラウンド終了スリップダメージ
const eTarget = { name: 'テスト敵', hp: 100, maxHp: 100, isBoss: false };
const infE = P.tryInflictPoison(eTarget, { isEnemy: true, chance: 1.0, heavy: true, rng: () => 0.1 });
const tick1 = P.processBattlePoisonTick(stateObj.party, [eTarget], stateObj);
check(
  '敵への猛毒付与＆毎ターンスリップダメージが機能',
  infE.applied && eTarget.hp === 88 && eTarget._poisonTurns === 4 && tick1.logs.length >= 1,
  `hp 100->${eTarget.hp}, turns=${eTarget._poisonTurns}`
);

// 5. 味方への毒付与・毒回避（自然回避＆防具耐性＆浄化バリア完全回避）
const hero = stateObj.party[0];
const hitAlly = P.tryInflictPoison(hero, { isEnemy: false, chance: 0.9, state: stateObj, rng: () => 0.01 });
const naturalEvade = P.tryInflictPoison(stateObj.party[1], { isEnemy: false, chance: 0.5, state: stateObj, rng: () => 0.95 });
P.castPoisonWard(stateObj, { fieldSteps: 35, battleTurns: 5 });
const wardEvade = P.tryInflictPoison(stateObj.party[1], { isEnemy: false, chance: 1.0, state: stateObj, rng: () => 0.0 });
stateObj._v121BattlePoisonWard = 0;
stateObj.party[1].armor = '浄星の聖衣';
const armorEvade = P.tryInflictPoison(stateObj.party[1], { isEnemy: false, chance: 1.0, state: stateObj, rng: () => 0.0 });
stateObj.party[1].armor = null;
check(
  '毒付与・自然毒回避・浄化バリア完全回避・毒無効防具完全回避が機能',
  hitAlly.applied && hero._poisoned && naturalEvade.evaded && wardEvade.evaded && armorEvade.evaded,
  `evadeMsgs=[${naturalEvade.msg} | ${wardEvade.msg}]`
);

// 6. 毒回復（単体・全体・宿屋healAll自動解毒）
hero.hp = 60;
const c1 = P.cureUnitPoison(hero, 22);
hero._poisoned = true; stateObj.party[1]._poisoned = true;
const cAll = P.curePartyPoison(stateObj, { healHp: 30, wardTurns: 4 });
hero._poisoned = true;
sandbox.SL.State.healAll();
check(
  '単体解毒・全体解毒(バリア付)・healAll自動解毒が機能',
  c1.cured && c1.healed === 22 && cAll.curedCount === 2 && stateObj._v121BattlePoisonWard === 4 && !hero._poisoned,
  `singleHeal=${c1.healed}, allCured=${cAll.curedCount}`
);

// 7. 毒フィールド（毒の沼地 "p"）踏みダメージ＆HP1止め救済＆浄化の歩み無効化
stateObj.v121PoisonWardSteps = 0;
stateObj._v121BattlePoisonWard = 0;
hero.hp = 2; hero._poisoned = false; stateObj.party[1]._poisoned = false;
const swampMap = { grid: ['..p..'] };
stateObj.x = 2; stateObj.y = 0;
const swHit = P.onFieldStep(swampMap, stateObj, { rng: () => 0.01 });
const hpStoppedAtOne = hero.hp === 1;
P.castPoisonWard(stateObj, { fieldSteps: 10, battleTurns: 0 });
const swBlocked = P.onFieldStep(swampMap, stateObj, { rng: () => 0.01 });
check(
  '毒フィールド踏みダメージ(HP1止め救済)・非被毒・浄化の歩み無効化が機能',
  swHit.swampHit && hpStoppedAtOne && !hero._poisoned && swBlocked.avoidedSwamp && stateObj.v121PoisonWardSteps === 9,
  `hp=${hero.hp}, wardLeft=${stateObj.v121PoisonWardSteps}`
);

// 8. 毒状態での歩行スリップ（4歩ごと・HP1止め）
stateObj.v121PoisonWardSteps = 0;
hero.hp = 10; hero._poisoned = true;
const grassMap = { grid: ['.....'] };
stateObj.x = 1; stateObj.y = 0;
let walkHit = false;
for (let step = 0; step < 4; step++) {
  const r = P.onFieldStep(grassMap, stateObj);
  if (r.poisonedWalkHit) walkHit = true;
}
check(
  '毒状態でのフィールド歩行1歩ごとスリップダメージ(HP1止め)が機能',
  walkHit && hero.hp < 10 && hero.hp >= 1,
  `hp 10->${hero.hp}`
);

// 9. 敵の毒攻撃・毒呪文選出（Stage1単体・Stage3+全体）
const eSingle = P.maybePickEnemyPoisonSkill({ id: 'flask_spirit', attrSubject: '理科', stageNo: 1 }, 1, () => 0.05);
const eAll = P.maybePickEnemyPoisonSkill({ id: 'flask_spirit', attrSubject: '理科', stageNo: 5 }, 5, () => 0.10);
check(
  '敵の毒単体/全体スキル選出がステージに応じて機能',
  Boolean(eSingle && eSingle.elem === 'poison' && eSingle.scope === 'single') &&
  Boolean(eAll && eAll.elem === 'poison' && eAll.scope === 'all'),
  `S1=${eSingle?.name}, S5=${eAll?.name}`
);

// 10. インテグレーション＆家庭学習版除外＆毒パレット・毒沼マップ確認
const html = fs.readFileSync('index.html', 'utf8');
const core = fs.readFileSync('v11_packs/v11_core_engine.js', 'utf8');
const cine = fs.readFileSync('v11_packs/v18_battle_cinematic_pro.js', 'utf8');
const buildHs = fs.readFileSync('build_home_study_app.js', 'utf8');
check(
  'index.html(毒沼タイル/読込) / v11_core_engine / v18_battle_cinematic_pro(毒パレット) / build_home_study_app(除外) 整合',
  html.includes('"p": { name: "poison_swamp", solid: false }') &&
  /v11_packs\/v19_poison_chain_fx\.js\?v=12[1-9]/.test(html) &&
  core.includes('V19PoisonChain.processBattlePoisonTick') &&
  core.includes('V19PoisonChain.onVictoryFx') &&
  cine.includes('poison:') &&
  buildHs.includes('"v19_poison_chain_fx.js"'),
  'all integrations & exclusions OK'
);

console.log(`\n=== Phase 121 VM Verification: ${passed}/${passed} PASSED ===`);
