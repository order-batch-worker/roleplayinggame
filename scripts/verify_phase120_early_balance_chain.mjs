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
  gold: 100,
  party: [{ id: 'hero', isHero: true, name: 'ゆうしゃ', lv: 1, exp: 0, nextExp: 20, hp: 38, maxHp: 38, mp: 14, maxMp: 14, atk: 11, def: 8, wis: 11, spd: 9, weapon: null, armor: null }],
  wagon: [],
  items: []
};

const ITEM_DEFS = {
  '青銅の剣': { atk: 8, def: 0, wis: 0 },
  '旅人の服': { atk: 0, def: 7, wis: 0 },
  '鋼の剣': { atk: 16, def: 0, wis: 0 },
  '鉄の胸当て': { atk: 0, def: 16, wis: 0 }
};

const stageList = [
  { no: 1, id: 'field_start', reqLv: 1 },
  { no: 2, id: 'shrine_wisdom', reqLv: 4 },
  { no: 3, id: 'continent_main', reqLv: 6 },
  { no: 8, id: 'demon_throne', reqLv: 19 },
  { no: 11, id: 'hidden_dungeon_3', reqLv: 28 }
];

const sandbox = {
  Math,
  Date,
  console,
  window: null,
  document: undefined,
  SL: {
    State: {
      ITEM_DEFS,
      get: () => stateObj,
      getDifficulty: () => ({ id: 'normal', hpMult: 1, atkMult: 1, defMult: 1, expMult: 1, goldMult: 1 }),
      getDifficultyId: () => 'normal'
    },
    V14Stages: {
      getByMap: (id) => stageList.find((x) => x.id === id) || stageList[0]
    },
    V14Exp: { MAX_LV: 1000, stepNeed: (lv) => Math.round(18 * Math.pow(1.38, lv - 1)) },
    Monsters: {
      createEnemy: (sp) => ({
        species: sp, id: sp.id, name: sp.name, subject: sp.subject || '国語',
        hp: sp.hp, maxHp: sp.hp, atk: sp.atk, def: sp.def, wis: sp.wis || 8, spd: sp.spd || 8,
        exp: sp.exp, gold: sp.gold, isBoss: !!sp.isBoss, skills: sp.skills || []
      }),
      pickForZone: () => ({ id: 'kotoba_maru', name: 'コトバまる', hp: 26, atk: 8, def: 5, exp: 9, gold: 12 })
    }
  }
};
sandbox.window = sandbox;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync('v11_packs/v14_balance_equip.js', 'utf8'), sandbox);
vm.runInContext(fs.readFileSync('v11_packs/v18_multi_enemy_battle.js', 'utf8'), sandbox);

const B = sandbox.SL.V14Balance;
const M = sandbox.SL.V18MultiBattle;

// 1. 序盤の敵ステ弱体化＆後半維持
const s1Mob = sandbox.SL.Monsters.createEnemy({ id: 'kotoba_maru', name: 'コトバまる', hp: 26, atk: 8, def: 5, exp: 9, gold: 12, zones: ['field_start'] });
const s1Wolf = sandbox.SL.Monsters.createEnemy({ id: 'sporty_wolf', name: 'スポーティウルフ', hp: 36, atk: 13, def: 7, exp: 15, gold: 20, zones: ['field_start'] });
check(
  'Stage 1 敵ステ弱体化（Lv.1無装備で2〜3ターン撃破＆理不尽ダメージなし）',
  s1Mob.hp >= 14 && s1Mob.hp <= 20 && s1Mob.atk <= 7 && s1Wolf.hp <= 25 && s1Wolf.atk <= 11,
  `kotoba(HP=${s1Mob.hp},ATK=${s1Mob.atk},DEF=${s1Mob.def}), wolf(HP=${s1Wolf.hp},ATK=${s1Wolf.atk})`
);

// 2. 序盤の基礎EXP削減＆中盤以降/メタル維持
const metalRw = B.calcDqReward({ id: 'metal_king', isMetal: true, metalTier: 2, exp: 30010, gold: 300 }, 10, false);
check(
  'Stage 1〜6 基礎EXP控えめ化 & Stage 11・メタル系維持',
  B.DQ_STAGE_CURVE[1][0] === 3 && B.DQ_STAGE_CURVE[2][0] === 10 && B.DQ_STAGE_CURVE[3][0] === 24 &&
  B.DQ_STAGE_CURVE[11][0] === 2050 && B.SM[11][0] === 3.48 && metalRw.exp === 30010,
  `S1=${B.DQ_STAGE_CURVE[1][0]}EXP/${B.DQ_STAGE_CURVE[1][1]}G, S2=${B.DQ_STAGE_CURVE[2][0]}EXP, S11=${B.DQ_STAGE_CURVE[11][0]}EXP`
);

// 3. Lv.1 戦闘シミュレーション（与ダメ・被ダメ・撃破ターン）
const hero = stateObj.party[0];
const playerDmg = Math.max(1, Math.floor((hero.atk * 1.18) - s1Mob.def * 0.45));
const turnsToKillMob = Math.ceil(s1Mob.hp / playerDmg);
const turnsToKillWolf = Math.ceil(s1Wolf.hp / Math.max(1, Math.floor((hero.atk * 1.18) - s1Wolf.def * 0.45)));
const rawWolfDmg = Math.max(1, Math.floor((s1Wolf.atk * 1.05) - (hero.def * 0.52)));
const adjWolfDmg = B.adjustEnemyDmg(rawWolfDmg, hero, s1Wolf).dmg;
check(
  'Lv.1戦闘シミュレーション（2〜3ターン撃破＆強敵ウルフでも6発以上耐えられる安全余裕）',
  turnsToKillMob === 2 && turnsToKillWolf >= 2 && turnsToKillWolf <= 3 && adjWolfDmg >= 3 && adjWolfDmg <= 8,
  `playerDmg=${playerDmg}, killTurns(mob=${turnsToKillMob}, wolf=${turnsToKillWolf}), wolfDmg=${adjWolfDmg}/38HP`
);

// 4. ソロLv.1複数出現抑止 & Lv.2-3緩やか上昇
let maxLv1Size = 0;
for (let i = 0; i < 60; i++) maxLv1Size = Math.max(maxLv1Size, M.decideGroupSize({ id: 'kotoba_maru' }, 'field_start'));
stateObj.party[0].lv = 2;
let twoCntLv2 = 0;
for (let i = 0; i < 200; i++) if (M.decideGroupSize({ id: 'kotoba_maru' }, 'field_start') === 2) twoCntLv2++;
stateObj.party[0].lv = 1;
check(
  'ソロLv.1は100%単体出現・Lv.2以降は緩やかに2体出現解禁',
  maxLv1Size === 1 && twoCntLv2 > 15 && twoCntLv2 < 80,
  `Lv1Max=${maxLv1Size}, Lv2TwoRate=${(twoCntLv2 / 2).toFixed(1)}%`
);

// 5. ✨きらめく個体（ミニ強敵・高報酬）
const shinyBase = sandbox.SL.Monsters.createEnemy({ id: 'kotoba_maru', name: 'コトバまる', hp: 26, atk: 8, def: 5, exp: 9, gold: 12, zones: ['field_start'] });
const preExp = shinyBase.exp, preGold = shinyBase.gold, preHp = shinyBase.hp;
const didShiny = B.applyShinyVariant(shinyBase, { forceShiny: true });
check(
  '✨きらめく個体がHP1.18倍・EXP2.0倍・G2.2倍・専用名で生成される',
  didShiny && shinyBase._isShiny && shinyBase.name.includes('きらめく') &&
  shinyBase.hp > preHp && shinyBase.exp === Math.round(preExp * 2.0) && shinyBase.gold === Math.round(preGold * 2.2),
  `name=${shinyBase.name}, HP ${preHp}->${shinyBase.hp}, EXP ${preExp}->${shinyBase.exp}, G ${preGold}->${shinyBase.gold}`
);

// 6. 🔥星火チェイン連勝ボーナス＆戦術ボーナス＆次目標ナビ
B.resetChain(stateObj);
stateObj.gold = 65; // あと15Gで「旅人の服」(80G)
const v1 = B.calcVictoryFlowBonus(stateObj, { baseExp: 3, baseGold: 7, tookDamage: false, usedHirameki: true, shinyCount: 0, heroHpRatio: 1.0, isBoss: false });
for (let k = 0; k < 4; k++) B.calcVictoryFlowBonus(stateObj, { baseExp: 3, baseGold: 7, tookDamage: true, usedHirameki: false, shinyCount: 0, heroHpRatio: 0.8, isBoss: false });
stateObj.party[0].hp = 9; // 23.7% -> ギリギリ大逆転発動
const v6 = B.calcVictoryFlowBonus(stateObj, { baseExp: 3, baseGold: 7, tookDamage: true, usedHirameki: false, shinyCount: 1, heroHpRatio: 9 / 38, isBoss: false });
check(
  '🔥星火チェイン・ノーダメ/ひらめき/ギリギリ大逆転(HP回復付)・次目標ナビが機能',
  v1.chainWins === 1 && v1.exp > 3 && v1.tags.some((t) => t.includes('ノーダメ')) && v1.tags.some((t) => t.includes('ひらめき')) &&
  v6.chainWins === 6 && v6.exp >= 5 && v6.clutchHeal >= 4 && stateObj.party[0].hp > 9 &&
  v1.nextGoalHint.includes('次Lv.2') && v1.nextGoalHint.includes('旅人の服'),
  `v1=${v1.exp}EXP(${v1.tags.join('|')}), v6(6連勝+逆転)=${v6.exp}EXP/heal+${v6.clutchHeal}, goal="${v1.nextGoalHint}"`
);

// 7. 逃走・全滅でチェインリセット＆ベスト記録保持
const prevLost = B.resetChain(stateObj);
check(
  '逃走・全滅で星火チェインがリセットされベスト連勝記録は保持される',
  prevLost === 6 && B.getChainState(stateObj).wins === 0 && B.getChainState(stateObj).bestWins === 6,
  `lost=${prevLost}, cur=${B.getChainState(stateObj).wins}, best=${B.getChainState(stateObj).bestWins}`
);

// 8. ソースコード整合性（v11_core_engine.js & index.html ?v=120）
const coreSrc = fs.readFileSync('v11_packs/v11_core_engine.js', 'utf8');
const idxHtml = fs.readFileSync('index.html', 'utf8');
check(
  'v11_core_engine.js連携フック＆index.html ?v=120 反映確認',
  coreSrc.includes('calcVictoryFlowBonus') && coreSrc.includes('resetChain') && coreSrc.includes('getChainBonus') &&
  idxHtml.includes('v11_packs/v14_balance_equip.js?v=120') && /v11_packs\/v11_core_engine\.js\?v=(?:12\d|1[3-9]\d)/.test(idxHtml) && idxHtml.includes('v11_packs/v18_multi_enemy_battle.js?v=120'),
  'hooks + ?v=120 OK'
);

console.log(`\n=== Phase 120 VM Verification: ${passed}/${passed} PASSED ===`);
