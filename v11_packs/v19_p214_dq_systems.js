/* v19_p214_dq_systems.js - Phase 214: DQ Agility Turn Order, Multi-Layer 4 Archetypes, Companion Compare, 3x3 Rare Treasure Enemies & 3D Landmarks */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V19P214DQ && SL.V19P214DQ._ver >= 1) return;

  var STYLE_ID = "v19-p214-dq-style";
  var MODAL_ID = "v19-p214-ally-compare-modal";

  // ==========================================================================
  // A. 高度・多層型 4アーキタイプ＆種族プロファイル（ドラクエ準拠）
  // ==========================================================================
  var ARCHETYPES = {
    speed_scout: {
      id: "speed_scout",
      name: "スピード・斥候型",
      dqRef: "武闘家・盗賊系",
      shortName: "速攻・斥候",
      color: "#22d3ee",
      bg: "rgba(8,145,178,0.28)",
      initSpd: 12,
      weights: { hp: 0.84, mp: 0.78, atk: 1.08, def: 0.80, wis: 0.88, spd: 1.42 },
      perks: { critBonus: 0.055, evadeBonus: 0.08, escapeBonus: 0.15, magicMult: 1.0, physMult: 1.02, guardMult: 1.0 }
    },
    hero_balance: {
      id: "hero_balance",
      name: "主人公・バランス型",
      dqRef: "勇者系",
      shortName: "勇者バランス",
      color: "#facc15",
      bg: "rgba(202,138,4,0.28)",
      initSpd: 9,
      weights: { hp: 1.12, mp: 1.06, atk: 1.10, def: 1.06, wis: 1.05, spd: 1.02 },
      perks: { critBonus: 0.025, evadeBonus: 0.03, escapeBonus: 0.05, magicMult: 1.05, physMult: 1.05, guardMult: 0.96, crisisGrit: true }
    },
    sage_caster: {
      id: "sage_caster",
      name: "知性・術師型",
      dqRef: "魔法使い・賢者系",
      shortName: "知性・術師",
      color: "#c084fc",
      bg: "rgba(126,34,206,0.28)",
      initSpd: 10,
      weights: { hp: 0.78, mp: 1.42, atk: 0.72, def: 0.76, wis: 1.38, spd: 1.12 },
      perks: { critBonus: 0.015, evadeBonus: 0.03, escapeBonus: 0.04, magicMult: 1.14, physMult: 0.94, guardMult: 1.02 }
    },
    heavy_power: {
      id: "heavy_power",
      name: "重装・パワー型",
      dqRef: "戦士系",
      shortName: "重装パワー",
      color: "#fb923c",
      bg: "rgba(194,65,12,0.28)",
      initSpd: 5,
      weights: { hp: 1.38, mp: 0.58, atk: 1.34, def: 1.36, wis: 0.68, spd: 0.62 },
      perks: { critBonus: 0.03, evadeBonus: 0.0, escapeBonus: 0.0, magicMult: 0.92, physMult: 1.12, guardMult: 0.88 }
    }
  };

  var GROWTH_CURVES = {
    early: {
      id: "early",
      label: "早熟型",
      desc: "序盤（Lv1〜15）で急成長し即戦力になる",
      multAtLv: function (lv) {
        var x = Math.max(1, Number(lv || 1));
        if (x <= 15) return 1.16;
        if (x <= 32) return 0.96;
        return 0.86;
      }
    },
    balanced: {
      id: "balanced",
      label: "標準型",
      desc: "低Lvから高Lvまで素直に安定成長する",
      multAtLv: function () { return 1.0; }
    },
    late: {
      id: "late",
      label: "大器晩成型",
      desc: "序盤は控えめだがLv20以降に大きく伸びる",
      multAtLv: function (lv) {
        var x = Math.max(1, Number(lv || 1));
        if (x <= 12) return 0.84;
        if (x <= 24) return 1.04;
        return 1.24;
      }
    },
    spike: {
      id: "spike",
      label: "二段覚醒型",
      desc: "Lv15・Lv30・Lv50の節目で能力が跳ね上がる",
      multAtLv: function (lv) {
        var x = Math.max(1, Number(lv || 1));
        if (x === 15 || x === 30 || x === 50 || (x > 50 && x % 20 === 0)) return 1.75;
        if (x >= 30) return 1.10;
        if (x >= 15) return 1.02;
        return 0.90;
      }
    }
  };

  var TRAIT_POOLS = {
    speed_scout: [
      { id: "wind_step", name: "疾風の見切り", desc: "素早さと回避率に優れ先手を取りやすい", spdBonus: 2 },
      { id: "keen_edge", name: "会心の眼", desc: "急所を突く一撃と連撃が得意", spdBonus: 1 },
      { id: "phantom_dash", name: "電光石火", desc: "開幕の初動が極めて速い", spdBonus: 3 }
    ],
    hero_balance: [
      { id: "brave_heart", name: "不屈の勇気", desc: "ピンチ時に粘り強さと反撃力が上がる", spdBonus: 1 },
      { id: "star_bond", name: "星渡りの調和", desc: "全能力が均等に育ち状態異常に強い", spdBonus: 1 },
      { id: "noble_lead", name: "先導者の勘", desc: "戦況を読み取り的確に立ち回る", spdBonus: 2 }
    ],
    sage_caster: [
      { id: "arcane_amp", name: "賢者の増幅", desc: "呪文の威力と回復効率が高い", spdBonus: 1 },
      { id: "quick_chant", name: "迅速詠唱", desc: "術師の中でも素早く呪文を放てる", spdBonus: 2 },
      { id: "calm_mind", name: "明鏡止水", desc: "MPの伸びが極めて高く長期戦に強い", spdBonus: 0 }
    ],
    heavy_power: [
      { id: "iron_wall", name: "重鎧の構え", desc: "物理ダメージを軽減し前線を支える", spdBonus: 0 },
      { id: "titan_blow", name: "剛力無双", desc: "鈍足だが一撃の破壊力が圧倒的", spdBonus: -1 },
      { id: "charge_guard", name: "突撃重装", desc: "重装の中では動き出しが速い", spdBonus: 2 }
    ]
  };

  // 主要種族の明示オーバーライド（同じ型でも種族ごとに強度・曲線・素早さ傾向が明確に異なる）
  var SPECIES_OVERRIDES = {
    sporty_wolf:     { archetype: "speed_scout",  rank: "B", power: 1.06, curve: "balanced", spdBias: 1.24, atkBias: 1.08 },
    alpha_bat:       { archetype: "speed_scout",  rank: "C", power: 0.90, curve: "early",    spdBias: 1.18, atkBias: 0.94 },
    melody_bird:     { archetype: "speed_scout",  rank: "B", power: 1.02, curve: "early",    spdBias: 1.22, wisBias: 1.14 },
    kotoba_maru:     { archetype: "hero_balance", rank: "C", power: 0.92, curve: "early",    spdBias: 1.00, wisBias: 1.08 },
    kazu_bomb:       { archetype: "heavy_power",  rank: "B", power: 1.00, curve: "balanced", spdBias: 0.96, atkBias: 1.14 },
    mebae_koro:      { archetype: "sage_caster",  rank: "C", power: 0.90, curve: "early",    spdBias: 1.02, wisBias: 1.06 },
    chizu_golem:     { archetype: "heavy_power",  rank: "A", power: 1.20, curve: "late",     spdBias: 0.78, defBias: 1.26 },
    flask_spirit:    { archetype: "sage_caster",  rank: "B", power: 1.08, curve: "balanced", spdBias: 1.10, wisBias: 1.22 },
    palette_mimic:   { archetype: "sage_caster",  rank: "B", power: 1.04, curve: "spike",    spdBias: 1.16, wisBias: 1.12 },
    gear_knight:     { archetype: "heavy_power",  rank: "A", power: 1.18, curve: "balanced", spdBias: 0.92, atkBias: 1.18 },
    olympia_lion:    { archetype: "speed_scout",  rank: "A", power: 1.24, curve: "spike",    spdBias: 1.28, atkBias: 1.20 },
    kotodama_dragon: { archetype: "hero_balance", rank: "S", power: 1.36, curve: "late",     spdBias: 1.08, atkBias: 1.24 },
    cosmos_dragon:   { archetype: "hero_balance", rank: "S", power: 1.42, curve: "late",     spdBias: 1.16, wisBias: 1.28 },
    chroma_phoenix:  { archetype: "speed_scout",  rank: "S", power: 1.38, curve: "spike",    spdBias: 1.32, wisBias: 1.22 },
    void_librarian:  { archetype: "sage_caster",  rank: "S", power: 1.38, curve: "late",     spdBias: 1.12, wisBias: 1.34 },
    chronicle_titan: { archetype: "heavy_power",  rank: "S", power: 1.40, curve: "late",     spdBias: 0.74, hpBias: 1.32 }
  };

  function hashStr(s) {
    var str = String(s || "unit");
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function resolveSpeciesObj(unitOrSpecies) {
    if (!unitOrSpecies) return null;
    if (unitOrSpecies.species && typeof unitOrSpecies.species === "object") return unitOrSpecies.species;
    var mid = unitOrSpecies.monsterId || unitOrSpecies.speciesId || unitOrSpecies.id;
    if (mid && SL.Monsters && typeof SL.Monsters.get === "function") {
      var found = SL.Monsters.get(mid);
      if (found) return found;
    }
    return unitOrSpecies;
  }

  function detectArchetypeId(u, sp) {
    if (u && (u.isHero || u.id === "hero")) return "hero_balance";
    if (u && u.archetype && ARCHETYPES[u.archetype]) return u.archetype;
    var sid = String((sp && sp.id) || (u && (u.monsterId || u.speciesId || u.id)) || "");
    if (SPECIES_OVERRIDES[sid]) return SPECIES_OVERRIDES[sid].archetype;
    if (u && u.isPartner) {
      if (u.id === "clara" || /クララ/.test(String(u.name || ""))) return "sage_caster";
      if (u.id === "hinata" || /ヒナタ/.test(String(u.name || ""))) return "speed_scout";
      return "hero_balance";
    }
    if (u && u.isChild) return "hero_balance";

    var role = String((sp && sp.role) || (u && u.role) || "");
    if (role === "speed" || role === "trickster" || role === "assassin") return "speed_scout";
    if (role === "caster" || role === "healer" || role === "support") return "sage_caster";
    if (role === "tank" || role === "bruiser" || role === "heavy") return "heavy_power";
    if (role === "boss" || role === "balanced" || role === "hero") return "hero_balance";

    var shape = String((sp && sp.shape) || "");
    if (shape === "wolf" || shape === "bat" || shape === "bird" || shape === "phoenix") return "speed_scout";
    if (shape === "mage" || shape === "flask" || shape === "palette" || shape === "spirit" || shape === "sprout") return "sage_caster";
    if (shape === "golem" || shape === "knight" || shape === "orb") return "heavy_power";
    if (shape === "dragon" || shape === "starblob" || shape === "boss" || shape === "demon_lord" || shape === "omega_boss") return "hero_balance";

    var ref = sp || u || {};
    var atk = Number(ref.atk || 10);
    var def = Number(ref.def || 8);
    var wis = Number(ref.wis || 10);
    var spd = Number(ref.spd || 9);
    if (spd >= Math.max(atk, def, wis) + 2) return "speed_scout";
    if (wis >= Math.max(atk, def) + 2) return "sage_caster";
    if (def >= spd + 2 || (atk >= wis + 3 && spd <= 8)) return "heavy_power";
    return "hero_balance";
  }

  function getUnitProfile(unitOrSpecies) {
    var u = unitOrSpecies || {};
    var sp = resolveSpeciesObj(u);
    var sid = String((sp && sp.id) || u.monsterId || u.speciesId || u.id || u.name || "unit");
    var archId = detectArchetypeId(u, sp);
    var arch = ARCHETYPES[archId] || ARCHETYPES.hero_balance;
    var ov = SPECIES_OVERRIDES[sid] || null;
    var h = hashStr(sid);

    // 種族強度ランク (S/A/B/C) と強度係数
    var rank = "B";
    var power = 1.0;
    if (u.isHero || u.id === "hero") {
      rank = "S";
      power = 1.24;
    } else if (u.isPartner || u.isChild) {
      rank = "A";
      power = 1.16;
    } else if (ov) {
      rank = ov.rank;
      power = ov.power;
    } else {
      var refHp = Number((sp && sp.hp) || u.maxHp || 30);
      var refStat = Number((sp && sp.atk) || 10) + Number((sp && sp.def) || 8) + Number((sp && sp.wis) || 10) + Number((sp && sp.spd) || 9);
      var stNo = Number((sp && sp.stageNo) || 0);
      var score = refHp * 0.45 + refStat * 1.4 + stNo * 6 + ((h % 17) - 8) * 0.9;
      if ((sp && (sp.isSuperBoss || sp.isLastBoss || sp.isBoss || sp.isP214Rare)) || score >= 145) {
        rank = "S"; power = 1.30 + ((h % 12) * 0.01);
      } else if ((sp && sp.rare) || score >= 88) {
        rank = "A"; power = 1.12 + ((h % 13) * 0.01);
      } else if (score >= 48) {
        rank = "B"; power = 0.97 + ((h % 12) * 0.01);
      } else {
        rank = "C"; power = 0.85 + ((h % 10) * 0.01);
      }
    }

    var curveOrder = ["early", "balanced", "late", "spike"];
    var curveId = (u.isHero || u.id === "hero") ? "balanced" : (ov && ov.curve ? ov.curve : curveOrder[(h >>> 4) % 4]);
    var curve = GROWTH_CURVES[curveId] || GROWTH_CURVES.balanced;

    function jitter(shift, lo, hi) {
      var v = ((h >>> shift) & 31) / 31;
      return +(lo + (hi - lo) * v).toFixed(2);
    }

    var statBias = {
      hp:  (ov && ov.hpBias)  || jitter(2,  0.88, 1.16),
      mp:  (ov && ov.mpBias)  || jitter(7,  0.86, 1.18),
      atk: (ov && ov.atkBias) || jitter(12, 0.88, 1.18),
      def: (ov && ov.defBias) || jitter(17, 0.88, 1.18),
      wis: (ov && ov.wisBias) || jitter(22, 0.88, 1.18),
      spd: (ov && ov.spdBias) || jitter(26, 0.84, 1.24)
    };
    if (u.isHero || u.id === "hero") {
      statBias = { hp: 1.08, mp: 1.06, atk: 1.08, def: 1.06, wis: 1.06, spd: 1.04 };
    }

    var tPool = TRAIT_POOLS[arch.id] || TRAIT_POOLS.hero_balance;
    var trait = tPool[(h >>> 9) % tPool.length];

    return {
      speciesId: sid,
      archetypeId: arch.id,
      archetype: arch,
      rank: rank,
      power: +power.toFixed(2),
      curveId: curve.id,
      curve: curve,
      statBias: statBias,
      trait: trait
    };
  }

  function calcLevelUpGains(u, targetLv) {
    var lv = Math.max(2, Number(targetLv || (u && u.lv) || 2));
    var prof = getUnitProfile(u);
    var w = prof.archetype.weights;
    var b = prof.statBias;
    var cMult = prof.curve.multAtLv(lv);
    var pScale = Math.pow(prof.power, 0.72);
    var seed = hashStr(prof.speciesId + ":lv:" + lv);
    var jitter = function (shift, span) {
      return (((seed >>> shift) & 7) / 7) * span;
    };

    var gHp  = Math.max(3, Math.round((6.2 * w.hp  * b.hp  * pScale * cMult) + jitter(0, 2.2)));
    var gMp  = Math.max(1, Math.round((3.4 * w.mp  * b.mp  * pScale * cMult) + jitter(4, 1.6)));
    var gAtk = Math.max(1, Math.round((2.2 * w.atk * b.atk * pScale * cMult) + jitter(8, 1.0)));
    var gDef = Math.max(1, Math.round((2.1 * w.def * b.def * pScale * cMult) + jitter(12, 1.0)));
    var gWis = Math.max(1, Math.round((2.0 * w.wis * b.wis * pScale * cMult) + jitter(16, 1.0)));
    var gSpd = Math.max(1, Math.round((1.9 * w.spd * b.spd * pScale * cMult) + jitter(20, 1.0)));

    if (prof.archetypeId === "heavy_power" && lv % 2 === 1 && gSpd > 1) {
      gSpd = Math.max(1, gSpd - 1);
    }
    return { hp: gHp, mp: gMp, atk: gAtk, def: gDef, wis: gWis, spd: gSpd, profile: prof };
  }

  function ensureUnitAgility(u) {
    if (!u || typeof u !== "object") return 8;
    var prof = getUnitProfile(u);
    var lv = Math.max(1, Number(u.lv || 1));
    if (typeof u.spd !== "number" || !isFinite(u.spd) || u.spd <= 0) {
      var base = prof.archetype.initSpd * prof.statBias.spd * Math.pow(prof.power, 0.55) + (prof.trait.spdBonus || 0);
      var growth = Math.max(0, lv - 1) * (1.75 * prof.archetype.weights.spd * prof.statBias.spd * Math.pow(prof.power, 0.6));
      u.spd = Math.max(3, Math.round(base + growth));
    }
    u.agi = u.spd;
    u.p214Archetype = prof.archetypeId;
    u.p214Rank = prof.rank;
    return u.spd;
  }

  function getEquipmentSpdBonus(u) {
    if (!u || !SL.State || !SL.State.ITEM_DEFS) return 0;
    var bonus = 0;
    var defs = SL.State.ITEM_DEFS;
    var wDef = u.weapon && defs[u.weapon];
    var aDef = u.armor && defs[u.armor];
    if (wDef) bonus += typeof wDef.spd === "number" ? wDef.spd : Math.floor((Number(wDef.atk || 0)) * 0.08);
    if (aDef) bonus += typeof aDef.spd === "number" ? aDef.spd : Math.floor((Number(aDef.def || 0)) * 0.04);
    return bonus;
  }

  function getEffectiveSpeed(u, isEnemy) {
    if (!u) return 5;
    if (isEnemy) {
      var sp = u.species || u;
      if (sp && sp.isP214Rare) return Math.max(20, Number(u.spd || sp.spd || 40));
      var profE = getUnitProfile(u);
      var baseE = Number(u.spd || (sp && sp.spd) || 0);
      if (baseE <= 0) {
        baseE = Math.round(profE.archetype.initSpd * profE.statBias.spd * profE.power);
      } else {
        // 種族の素早さ傾向とアーキタイプ特性を反映（既存バランスを保ちつつ明確な差を付与）
        baseE = Math.max(3, Math.round(baseE * (0.78 + profE.archetype.weights.spd * 0.22) * (0.92 + (profE.statBias.spd - 1.0) * 0.35)));
      }
      return baseE;
    }
    var baseU = ensureUnitAgility(u);
    var profU = getUnitProfile(u);
    return Math.max(3, Math.round(baseU + getEquipmentSpdBonus(u) + (profU.trait.spdBonus || 0)));
  }

  // 任意のターゲットLvにおける能力予測（仲間くらべ用）
  function projectUnitAtLevel(u, targetLv) {
    var prof = getUnitProfile(u);
    var curLv = Math.max(1, Number(u.lv || 1));
    var tLv = Math.max(1, Math.floor(Number(targetLv || curLv)));
    var hp = Number(u.maxHp || 30);
    var mp = Number(u.maxMp || 10);
    var atk = Number(u.atk || 8);
    var def = Number(u.def || 6);
    var wis = Number(u.wis || 8);
    var spd = ensureUnitAgility(u);

    if (tLv > curLv) {
      for (var lv = curLv + 1; lv <= tLv; lv++) {
        var g = calcLevelUpGains(u, lv);
        hp += g.hp; mp += g.mp; atk += g.atk; def += g.def; wis += g.wis; spd += g.spd;
      }
    } else if (tLv < curLv) {
      for (var lvD = curLv; lvD > tLv; lvD--) {
        var gD = calcLevelUpGains(u, lvD);
        hp = Math.max(12, hp - gD.hp);
        mp = Math.max(0, mp - gD.mp);
        atk = Math.max(4, atk - gD.atk);
        def = Math.max(3, def - gD.def);
        wis = Math.max(4, wis - gD.wis);
        spd = Math.max(3, spd - gD.spd);
      }
    }
    var total = Math.round(hp * 0.45 + mp * 0.55 + atk * 1.45 + def * 1.35 + wis * 1.30 + spd * 1.45);
    return {
      lv: tLv, hp: hp, mp: mp, atk: atk, def: def, wis: wis, spd: spd,
      total: total, profile: prof
    };
  }

  // ==========================================================================
  // B. 敵味方混合・素早さ順行動キュー＆リーダー一撃致死時の先制救済
  // ==========================================================================
  function estimateEnemyMaxDamageToLeader(enemy, leader, opts) {
    if (!enemy || !leader || enemy.hp <= 0 || leader.hp <= 0) return 0;
    var o = opts || {};
    var effL = (SL.State && SL.State.getEffectiveStats)
      ? SL.State.getEffectiveStats(leader)
      : { atk: leader.atk || 8, def: leader.def || 6, wis: leader.wis || 8 };
    var enemyAtkMult = typeof o.enemyAtkMult === "number" ? o.enemyAtkMult : 1.0;
    var defBuff = typeof o.defBuff === "number" ? o.defBuff : 1.0;
    var mdefMult = typeof o.mdefMult === "number" ? o.mdefMult : 1.0;
    var burnM = (SL.V19StatusTactics && SL.V19StatusTactics.getBurnAtkMult) ? SL.V19StatusTactics.getBurnAtkMult(enemy) : 1.0;

    var normalMax = Math.max(1, Math.floor((enemy.atk * enemyAtkMult * burnM * 1.05) - (effL.def * defBuff * 0.52)) + 1);
    var skillMax = (enemy.skills && enemy.skills.length > 0)
      ? Math.max(2, Math.floor(((enemy.atk * enemyAtkMult * burnM * 1.25) - (effL.def * defBuff * 0.48)) * mdefMult))
      : normalMax;
    var rawMax = Math.max(normalMax, skillMax);
    if (SL.V14Balance && typeof SL.V14Balance.adjustEnemyDmg === "function") {
      try {
        var adj = SL.V14Balance.adjustEnemyDmg(rawMax, leader, enemy);
        if (adj && typeof adj.dmg === "number") rawMax = adj.dmg;
      } catch (err) { void err; }
    }
    return rawMax;
  }

  function buildRoundTurnQueue(party, enemies, opts) {
    var queue = [];
    var pList = Array.isArray(party) ? party : [];
    var eList = Array.isArray(enemies) ? enemies : [];

    for (var i = 0; i < pList.length; i++) {
      var u = pList[i];
      if (!u || Number(u.hp || 0) <= 0) continue;
      queue.push({
        side: "ally",
        idx: i,
        unit: u,
        spd: getEffectiveSpeed(u, false),
        isLeader: i === 0
      });
    }
    for (var j = 0; j < eList.length; j++) {
      var e = eList[j];
      if (!e || Number(e.hp || 0) <= 0 || e._fled) continue;
      queue.push({
        side: "enemy",
        idx: j,
        enemy: e,
        spd: getEffectiveSpeed(e, true),
        isLeader: false
      });
    }

    // 敵味方関係なく素早さ（spd）降順でソート（同値時は味方優先→インデックス昇順）
    queue.sort(function (a, b) {
      if (b.spd !== a.spd) return b.spd - a.spd;
      if (a.side !== b.side) return a.side === "ally" ? -1 : 1;
      return a.idx - b.idx;
    });

    // 特例：リーダーが一撃で倒されてしまう場合のみ、一番初めの攻撃はリーダーができる
    var leaderRescue = false;
    var leader = pList[0];
    if (leader && Number(leader.hp || 0) > 0) {
      var worstDmg = 0;
      for (var k = 0; k < eList.length; k++) {
        var en = eList[k];
        if (!en || Number(en.hp || 0) <= 0 || en._fled) continue;
        var est = estimateEnemyMaxDamageToLeader(en, leader, opts);
        if (est > worstDmg) worstDmg = est;
      }
      if (worstDmg >= Number(leader.hp || 0)) {
        var lPos = -1;
        for (var q = 0; q < queue.length; q++) {
          if (queue[q].side === "ally" && queue[q].idx === 0) { lPos = q; break; }
        }
        if (lPos > 0) {
          var leaderEntry = queue.splice(lPos, 1)[0];
          leaderEntry.leaderRescue = true;
          queue.unshift(leaderEntry);
          leaderRescue = true;
        } else if (lPos === 0) {
          queue[0].leaderRescue = true;
          leaderRescue = true;
        }
      }
    }

    return { queue: queue, leaderRescue: leaderRescue };
  }

  // ==========================================================================
  // C. 3系統 × 3形態（計9体）討伐報酬専用レア敵（ドラクエ準拠確率＆逃走率）
  // ==========================================================================
  var RARE_SPECIES = [
    // 1. 経験値特化（星銀系）
    {
      id: "p214_exp_t1", name: "しろがねドロップ", nick: "シロガネ",
      subject: "算数・数学", pattern: "並列パターン", shape: "p214_rare_exp_1",
      c1: "#cbd5e1", c2: "#f8fafc", c3: "#38bdf8",
      hp: 4, mp: 20, atk: 12, def: 999, wis: 14, spd: 42,
      exp: 1350, gold: 10, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "exp", rareTier: 1, rarityTag: "R",
      fleeRate: 0.25, skills: ["きらめき体当たり"], zones: []
    },
    {
      id: "p214_exp_t2", name: "りゅうせいスフィア", nick: "リュウセイ",
      subject: "情報・技術", pattern: "独自パターン", shape: "p214_rare_exp_2",
      c1: "#94a3b8", c2: "#f1f5f9", c3: "#60a5fa",
      hp: 8, mp: 45, atk: 26, def: 999, wis: 24, spd: 78,
      exp: 10050, gold: 30, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "exp", rareTier: 2, rarityTag: "SR",
      fleeRate: 0.375, skills: ["きらめき体当たり", "せんこう"], zones: []
    },
    {
      id: "p214_exp_t3", name: "スタープラチナ・クラウン", nick: "プラチナ王",
      subject: "理科", pattern: "並行パターン", shape: "p214_rare_exp_3",
      c1: "#e2e8f0", c2: "#ffffff", c3: "#38bdf8",
      hp: 20, mp: 90, atk: 48, def: 999, wis: 40, spd: 128,
      exp: 30010, gold: 80, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "exp", rareTier: 3, rarityTag: "SSR",
      fleeRate: 0.50, skills: ["銀星の波動", "きらめき体当たり"], zones: []
    },
    // 2. ゴールド特化（純金系）
    {
      id: "p214_gold_t1", name: "こがねコインム", nick: "コガネ",
      subject: "社会", pattern: "並列パターン", shape: "p214_rare_gold_1",
      c1: "#f59e0b", c2: "#fef08a", c3: "#fbbf24",
      hp: 5, mp: 20, atk: 13, def: 999, wis: 14, spd: 38,
      exp: 15, gold: 1500, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "gold", rareTier: 1, rarityTag: "R",
      fleeRate: 0.25, skills: ["きらめき体当たり"], zones: []
    },
    {
      id: "p214_gold_t2", name: "ジュエルポット", nick: "ジュエル",
      subject: "図画工作・美術", pattern: "独自パターン", shape: "p214_rare_gold_2",
      c1: "#d97706", c2: "#fde047", c3: "#f43f5e",
      hp: 10, mp: 45, atk: 28, def: 999, wis: 24, spd: 72,
      exp: 60, gold: 8500, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "gold", rareTier: 2, rarityTag: "SR",
      fleeRate: 0.375, skills: ["きらめき体当たり", "せんこう"], zones: []
    },
    {
      id: "p214_gold_t3", name: "エルドラド・エンペラー", nick: "エルドラド",
      subject: "社会", pattern: "並列パターン", shape: "p214_rare_gold_3",
      c1: "#f59e0b", c2: "#fef9c3", c3: "#ef4444",
      hp: 24, mp: 90, atk: 52, def: 999, wis: 42, spd: 120,
      exp: 180, gold: 32000, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "gold", rareTier: 3, rarityTag: "SSR",
      fleeRate: 0.50, skills: ["銀星の波動", "きらめき体当たり"], zones: []
    },
    // 3. 両特化・超希少（虹晶系）
    {
      id: "p214_both_t1", name: "プリズム・コア", nick: "プリズム",
      subject: "国語", pattern: "並行パターン", shape: "p214_rare_both_1",
      c1: "#a855f7", c2: "#f0abfc", c3: "#38bdf8",
      hp: 6, mp: 30, atk: 15, def: 999, wis: 18, spd: 46,
      exp: 2200, gold: 2200, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "both", rareTier: 1, rarityTag: "R",
      fleeRate: 0.25, skills: ["きらめき体当たり"], zones: []
    },
    {
      id: "p214_both_t2", name: "オーロラ・ディアデム", nick: "オーロラ",
      subject: "音楽", pattern: "並行パターン", shape: "p214_rare_both_2",
      c1: "#ec4899", c2: "#fde047", c3: "#22d3ee",
      hp: 12, mp: 60, atk: 32, def: 999, wis: 30, spd: 86,
      exp: 15000, gold: 14000, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "both", rareTier: 2, rarityTag: "SR",
      fleeRate: 0.375, skills: ["きらめき体当たり", "銀星の波動"], zones: []
    },
    {
      id: "p214_both_t3", name: "セレスティアル・レガリア", nick: "レガリア",
      subject: "算数・数学", pattern: "独自パターン", shape: "p214_rare_both_3",
      c1: "#f472b6", c2: "#fef08a", c3: "#38bdf8",
      hp: 28, mp: 120, atk: 58, def: 999, wis: 50, spd: 140,
      exp: 50000, gold: 45000, recruitRate: 0, noRecruit: true,
      rare: true, isMetal: true, isP214Rare: true, rareKind: "both", rareTier: 3, rarityTag: "SSR",
      fleeRate: 0.50, skills: ["銀星の波動", "きらめき体当たり"], zones: []
    }
  ];

  var RARE_BY_ID = {};
  for (var ri = 0; ri < RARE_SPECIES.length; ri++) RARE_BY_ID[RARE_SPECIES[ri].id] = RARE_SPECIES[ri];

  // ドラクエ準拠の出現確率（初期フィールドから適用）：合計 8.5%
  var RARE_RATES = {
    both: 0.010, // 1.0%（約100戦に1回）
    gold: 0.035, // 3.5%（約28戦に1回）
    exp:  0.040  // 4.0%（約25戦に1回）
  };

  function getPartyAverageLevel(stArg) {
    var st = stArg || (SL.State && SL.State.get ? SL.State.get() : null);
    var p = (st && Array.isArray(st.party)) ? st.party : [];
    if (!p.length) return 1;
    var sum = 0;
    for (var i = 0; i < p.length; i++) sum += Math.max(1, Number((p[i] && p[i].lv) || 1));
    return sum / p.length;
  }

  function pickRareTierForLevel(avgLv, rng) {
    var r = typeof rng === "function" ? rng : Math.random;
    var roll = r();
    if (avgLv <= 14) {
      return roll < 0.92 ? 1 : 2;
    }
    if (avgLv <= 34) {
      if (roll < 0.35) return 1;
      if (roll < 0.90) return 2;
      return 3;
    }
    if (roll < 0.10) return 1;
    if (roll < 0.45) return 2;
    return 3;
  }

  function rollRareEncounter(zoneId, opts) {
    var o = opts || {};
    var rng = typeof o.rng === "function" ? o.rng : Math.random;
    var roll = rng();
    var kind = null;
    if (roll < RARE_RATES.both) kind = "both";
    else if (roll < RARE_RATES.both + RARE_RATES.gold) kind = "gold";
    else if (roll < RARE_RATES.both + RARE_RATES.gold + RARE_RATES.exp) kind = "exp";
    if (!kind) return null;
    var avgLv = typeof o.avgLv === "number" ? o.avgLv : getPartyAverageLevel(o.state);
    var tier = pickRareTierForLevel(avgLv, rng);
    return RARE_BY_ID["p214_" + kind + "_t" + tier] || null;
  }

  function drawRareAvatar64(canvas, sp) {
    if (!canvas || !sp || !sp.isP214Rare) return false;
    var ctx = canvas.getContext("2d");
    if (!ctx) return false;
    canvas.width = 64;
    canvas.height = 64;
    ctx.clearRect(0, 0, 64, 64);
    ctx.imageSmoothingEnabled = true;

    var kind = sp.rareKind || "exp";
    var tier = Number(sp.rareTier || 1);

    // 1. 背面オーラ＆光輪（形態が上がるほど豪華に）
    var auraCol = kind === "gold" ? "rgba(250,204,21,0.42)" : (kind === "both" ? "rgba(232,121,249,0.45)" : "rgba(186,230,253,0.42)");
    var rg = ctx.createRadialGradient(32, 34, 4, 32, 34, tier === 3 ? 30 : (tier === 2 ? 25 : 20));
    rg.addColorStop(0, "rgba(255,255,255,0.85)");
    rg.addColorStop(0.55, auraCol);
    rg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(32, 34, tier === 3 ? 30 : (tier === 2 ? 25 : 20), 0, Math.PI * 2);
    ctx.fill();

    // Tier 3 (SSR): 後光レイ＆軌道リング
    if (tier >= 3) {
      ctx.save();
      ctx.translate(32, 33);
      ctx.strokeStyle = kind === "gold" ? "rgba(254,240,138,0.85)" : (kind === "both" ? "rgba(103,232,249,0.88)" : "rgba(224,242,254,0.88)");
      ctx.lineWidth = 2;
      for (var ray = 0; ray < 8; ray++) {
        var ang = (Math.PI * 2 * ray) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 16, Math.sin(ang) * 16);
        ctx.lineTo(Math.cos(ang) * 29, Math.sin(ang) * 29);
        ctx.stroke();
      }
      ctx.strokeStyle = kind === "both" ? "#f472b6" : "#fde047";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, 26, 9, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (tier === 2) {
      ctx.save();
      ctx.strokeStyle = kind === "gold" ? "#fde047" : (kind === "both" ? "#67e8f9" : "#e0f2fe");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(32, 36, 23, 8, -0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 接地影
    ctx.fillStyle = "rgba(2,6,23,0.48)";
    ctx.beginPath();
    ctx.ellipse(32, 56, tier >= 3 ? 20 : 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 本体シルエット＆金属・宝飾グラデーション
    var bodyG = ctx.createLinearGradient(14, 16, 50, 54);
    if (kind === "exp") {
      bodyG.addColorStop(0, "#ffffff");
      bodyG.addColorStop(0.32, "#e2e8f0");
      bodyG.addColorStop(0.68, "#94a3b8");
      bodyG.addColorStop(1, "#334155");
    } else if (kind === "gold") {
      bodyG.addColorStop(0, "#fef9c3");
      bodyG.addColorStop(0.30, "#facc15");
      bodyG.addColorStop(0.70, "#d97706");
      bodyG.addColorStop(1, "#78350f");
    } else {
      bodyG.addColorStop(0, "#ffffff");
      bodyG.addColorStop(0.24, "#67e8f9");
      bodyG.addColorStop(0.52, "#f472b6");
      bodyG.addColorStop(0.78, "#facc15");
      bodyG.addColorStop(1, "#6d28d9");
    }

    ctx.fillStyle = bodyG;
    ctx.strokeStyle = kind === "gold" ? "#78350f" : (kind === "both" ? "#4c1d95" : "#1e293b");
    ctx.lineWidth = 2;

    if (kind === "exp") {
      // 星銀系：T1=しずく球 / T2=流星スフィア / T3=プラチナ王体
      ctx.beginPath();
      if (tier === 1) {
        ctx.moveTo(32, 16);
        ctx.bezierCurveTo(46, 26, 50, 48, 32, 52);
        ctx.bezierCurveTo(14, 48, 18, 26, 32, 16);
      } else if (tier === 2) {
        ctx.ellipse(32, 37, 21, 15, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(32, 38, 21, 17, 0, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    } else if (kind === "gold") {
      // 純金系：T1=刻印コイン / T2=宝石ポット / T3=黄金帝王
      ctx.beginPath();
      if (tier === 1) {
        ctx.arc(32, 36, 17, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(32, 36, 12.5, 0, Math.PI * 2); ctx.stroke();
      } else if (tier === 2) {
        ctx.moveTo(20, 24); ctx.lineTo(44, 24); ctx.lineTo(48, 48); ctx.quadraticCurveTo(32, 55, 16, 48); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // 溢れる宝石
        var gems = [[25, 22, "#ef4444"], [32, 19, "#38bdf8"], [39, 22, "#22c55e"]];
        for (var gi = 0; gi < gems.length; gi++) {
          ctx.fillStyle = gems[gi][2];
          ctx.beginPath(); ctx.arc(gems[gi][0], gems[gi][1], 4.2, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.ellipse(32, 38, 21, 16, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    } else {
      // 虹晶系：多面クリスタル＆王冠レガリア
      ctx.beginPath();
      if (tier === 1) {
        ctx.moveTo(32, 14); ctx.lineTo(48, 34); ctx.lineTo(32, 54); ctx.lineTo(16, 34); ctx.closePath();
      } else if (tier === 2) {
        ctx.moveTo(32, 14); ctx.lineTo(50, 28); ctx.lineTo(44, 50); ctx.lineTo(20, 50); ctx.lineTo(14, 28); ctx.closePath();
      } else {
        ctx.moveTo(32, 16); ctx.lineTo(52, 30); ctx.lineTo(46, 52); ctx.lineTo(18, 52); ctx.lineTo(12, 30); ctx.closePath();
      }
      ctx.fill(); ctx.stroke();
    }

    // 3. 豪華な王冠・宝飾（T2はティアラ、T3は豪華王冠＋宝石）
    if (tier >= 2) {
      var crownY = tier === 3 ? 11 : 17;
      ctx.fillStyle = kind === "exp" ? "#facc15" : (kind === "gold" ? "#fef08a" : "#fde047");
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, crownY + 11);
      ctx.lineTo(18, crownY + 2);
      ctx.lineTo(26, crownY + 6);
      ctx.lineTo(32, crownY - (tier === 3 ? 4 : 1));
      ctx.lineTo(38, crownY + 6);
      ctx.lineTo(46, crownY + 2);
      ctx.lineTo(44, crownY + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = kind === "both" ? "#38bdf8" : "#ef4444";
      ctx.beginPath(); ctx.arc(32, crownY + 6, tier === 3 ? 3.2 : 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // 4. 鏡面ハイライト
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.beginPath();
    ctx.ellipse(24, 30, 5.5, 2.8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // 5. 表情（愛嬌と高貴さ）
    var eyeY = 38;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(25, eyeY, 3.8, 0, Math.PI * 2); ctx.arc(39, eyeY, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(25.5, eyeY + 0.5, 2.1, 0, Math.PI * 2); ctx.arc(38.5, eyeY + 0.5, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(32, eyeY + 5, 4.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // 6. 4芒星スパークル（形態ごとに増加）
    var sparks = tier === 3
      ? [[10, 14, 5], [54, 15, 5], [9, 46, 4], [55, 44, 4], [32, 4, 4]]
      : (tier === 2 ? [[11, 16, 4], [53, 18, 4], [51, 46, 3]] : [[12, 18, 3.5], [52, 22, 3]]);
    for (var s = 0; s < sparks.length; s++) {
      var sx = sparks[s][0], sy = sparks[s][1], sr = sparks[s][2];
      ctx.fillStyle = (s % 2 === 0) ? "#ffffff" : (kind === "gold" ? "#fef08a" : "#7dd3fc");
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.32, sy - sr * 0.32);
      ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.32, sy + sr * 0.32);
      ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.32, sy + sr * 0.32);
      ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.32, sy - sr * 0.32);
      ctx.closePath();
      ctx.fill();
    }
    return true;
  }

  function onRareBattleStart(enemy, overlay) {
    if (!enemy || !enemy.species || !enemy.species.isP214Rare) return;
    var sp = enemy.species;
    var kind = sp.rareKind || "exp";
    ensureStyles();
    if (overlay && overlay.classList) {
      overlay.classList.remove("bg-p214-rare-exp", "bg-p214-rare-gold", "bg-p214-rare-both");
      overlay.classList.add("bg-p214-rare-" + kind);
    }
    var title = kind === "exp"
      ? ("✨ [" + sp.rarityTag + "] 経験値レア敵 出現!! ✨")
      : (kind === "gold"
        ? ("💰 [" + sp.rarityTag + "] 黄金お宝敵 出現!! 💰")
        : ("🌈 [" + sp.rarityTag + "] 超希少・虹晶レア敵 出現!! 🌈"));
    var sub = sp.name + "（EXP " + enemy.exp + " / " + enemy.gold + "G）— 逃げる前に倒せ！（討伐報酬専用）";
    if (SL.V19PoisonChain && SL.V19PoisonChain.playSynthSE) SL.V19PoisonChain.playSynthSE("shiny");
    if (SL.V19PoisonChain && SL.V19PoisonChain.showCutin) {
      var icons = kind === "gold" ? ["💰", "🪙", "✨", "👑"] : (kind === "both" ? ["🌈", "💎", "👑", "✨", "🌟"] : ["✨", "⭐", "💎", "🌠"]);
      SL.V19PoisonChain.showCutin(title, sub, "shiny", icons);
    }
  }

  // ==========================================================================
  // D. 意味のあるマップアイコンの立体化・拡大（軽量24x24オフスクリーンキャッシュ）
  // ==========================================================================
  var LANDMARK_SET = {
    town_ent: 1, gate: 1, shrine_ent: 1, healing_spring: 1,
    castle_ent: 1, tower_b: 1, tower_g: 1, tower_y: 1,
    monument_p: 1, monument_l: 1, monument_u: 1,
    portal: 1, portal_gold: 1, sign: 1, altar: 1,
    chest_closed: 1, chest_open: 1
  };
  var landmarkCache = {};

  function buildLandmarkCanvas(name) {
    if (landmarkCache[name]) return landmarkCache[name];
    if (typeof document === "undefined") return null;
    var c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    var g = c.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    function r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

    // 共通接地シャドウ（立体感の土台）
    r(2, 20, 20, 3, "rgba(2,6,23,0.42)");

    if (name === "town_ent") {
      // 石畳ベース
      r(2, 18, 20, 4, "#b58d58"); r(3, 19, 18, 2, "#dfc090");
      // 左の家（赤屋根・切妻立体＋軒影＋窓灯り）
      r(2, 8, 10, 12, "#78481d");
      r(3, 9, 8, 10, "#e7cca0"); r(9, 9, 2, 10, "#c29d6d");
      r(4, 12, 3, 3, "#fef08a"); r(5, 13, 1, 1, "#ffffff");
      r(5, 16, 2, 3, "#5c3415");
      r(1, 6, 12, 4, "#7f1d1d"); r(2, 4, 10, 4, "#b91c1c"); r(4, 2, 6, 3, "#dc2626");
      r(4, 3, 6, 1, "#f87171"); r(2, 9, 10, 1, "rgba(0,0,0,0.32)");
      // 右の家（青屋根・手前段差＋窓灯り）
      r(12, 9, 10, 11, "#1e3a8a");
      r(13, 10, 8, 9, "#f1dbb7"); r(19, 10, 2, 9, "#c4a072");
      r(15, 13, 3, 3, "#bae6fd"); r(16, 14, 1, 1, "#ffffff");
      r(16, 17, 2, 2, "#5c3415");
      r(11, 7, 12, 4, "#1e3a8a"); r(12, 5, 10, 4, "#1d4ed8"); r(14, 3, 6, 3, "#3b82f6");
      r(14, 4, 6, 1, "#93c5fd"); r(12, 10, 10, 1, "rgba(0,0,0,0.30)");
    } else if (name === "gate") {
      // 重厚な木造関所門（立体円柱＋反り梁＋金紋章）
      r(1, 2, 22, 6, "#451a03");
      r(2, 3, 20, 4, "#78350f");
      r(2, 3, 20, 1, "#d97706");
      r(0, 1, 24, 2, "#5c260a");
      // 左右の立体柱（明暗グラデ）
      r(3, 5, 4, 17, "#5c260a"); r(4, 5, 2, 16, "#92400e"); r(4, 5, 1, 16, "#d97706");
      r(17, 5, 4, 17, "#5c260a"); r(18, 5, 2, 16, "#92400e"); r(18, 5, 1, 16, "#d97706");
      // 梁の下影＆中央の黄金紋章プレート
      r(7, 8, 10, 1, "rgba(0,0,0,0.42)");
      r(7, 8, 10, 7, "#78350f");
      r(8, 9, 8, 5, "#f59e0b");
      r(9, 10, 6, 3, "#fde047");
      r(10, 10, 2, 1, "#ffffff");
    } else if (name === "shrine_ent") {
      // 立体石造の祠・神殿入口（石段＋彫り柱＋宝珠頂部）
      r(2, 4, 20, 18, "#475569");
      r(3, 5, 18, 16, "#cbd5e1");
      r(3, 5, 18, 2, "#f8fafc");
      r(19, 5, 2, 16, "#94a3b8");
      // 深い奥行き入口
      r(6, 8, 12, 13, "#0f172a");
      r(7, 9, 10, 11, "#1e293b");
      r(8, 10, 8, 9, "#020617");
      // 手前の石段
      r(5, 19, 14, 2, "#94a3b8"); r(6, 20, 12, 2, "#e2e8f0");
      // 頂部の黄金宝珠エンブレム
      r(7, 1, 10, 6, "#92400e");
      r(8, 2, 8, 4, "#f59e0b");
      r(9, 2, 6, 2, "#fde047");
      r(10, 2, 2, 1, "#ffffff");
    } else if (name === "chest_closed" || name === "chest_open") {
      // 豪華な立体宝箱（厚みのある木箱＋金帯＋錠前ハイライト）
      r(3, 5, 18, 16, "#451a03");
      if (name === "chest_closed") {
        r(4, 6, 16, 6, "#b45309");
        r(5, 6, 14, 2, "#f59e0b");
        r(4, 12, 16, 8, "#78350f");
        r(5, 13, 14, 6, "#92400e");
        // 金縁と帯
        r(4, 10, 16, 3, "#facc15");
        r(4, 10, 16, 1, "#fef08a");
        r(6, 6, 2, 14, "#eab308"); r(16, 6, 2, 14, "#eab308");
        // 中央の錠前
        r(10, 9, 4, 5, "#78350f");
        r(11, 10, 2, 3, "#fef9c3");
      } else {
        r(4, 4, 16, 5, "#78350f");
        r(5, 5, 14, 2, "#b45309");
        r(4, 10, 16, 10, "#92400e");
        r(6, 10, 12, 5, "#0f172a");
        r(4, 9, 16, 2, "#facc15");
      }
    } else if (name === "healing_spring") {
      // 聖なる回復の泉（立体石枠＋輝く水面＋浮き上がる白十字）
      r(2, 4, 20, 18, "#0f4c81");
      r(3, 5, 18, 16, "#0284c7");
      r(3, 5, 18, 2, "#7dd3fc");
      r(4, 6, 16, 14, "#38bdf8");
      r(6, 8, 12, 10, "#bae6fd");
      r(8, 9, 8, 8, "#e0f2fe");
      // 立体白十字＋光沢
      r(10, 8, 4, 10, "#ffffff");
      r(7, 11, 10, 4, "#ffffff");
      r(11, 9, 2, 2, "#fef9c3");
      // 四隅の小さな聖石
      r(2, 4, 3, 3, "#e2e8f0"); r(19, 4, 3, 3, "#e2e8f0");
      r(2, 19, 3, 3, "#94a3b8"); r(19, 19, 3, 3, "#94a3b8");
    } else if (name === "castle_ent") {
      r(2, 5, 20, 16, "#475569");
      r(3, 6, 18, 14, "#e2e8f0"); r(18, 6, 3, 14, "#94a3b8");
      r(2, 2, 5, 5, "#f8fafc"); r(17, 2, 5, 5, "#cbd5e1");
      r(8, 0, 8, 7, "#eab308"); r(9, 1, 6, 4, "#fef08a");
      r(9, 12, 6, 8, "#0f172a"); r(10, 13, 4, 7, "#1e293b");
    } else if (name === "tower_b" || name === "tower_g" || name === "tower_y") {
      var tc = name === "tower_b" ? "#2563eb" : (name === "tower_g" ? "#10b981" : "#f59e0b");
      var tcHi = name === "tower_b" ? "#93c5fd" : (name === "tower_g" ? "#6ee7b7" : "#fef08a");
      r(5, 1, 14, 20, "#475569");
      r(6, 2, 12, 18, "#e2e8f0"); r(15, 2, 3, 18, "#94a3b8");
      r(4, 1, 16, 4, tc); r(6, 0, 12, 2, tcHi);
      r(9, 7, 6, 4, tc); r(10, 8, 2, 2, "#ffffff");
      r(9, 14, 6, 6, "#0f172a");
    } else if (name === "monument_p" || name === "monument_l" || name === "monument_u") {
      var gm = name === "monument_p" ? "#3b82f6" : (name === "monument_l" ? "#10b981" : "#f59e0b");
      r(4, 2, 16, 19, "#334155");
      r(5, 3, 14, 17, "#cbd5e1"); r(5, 3, 14, 2, "#f8fafc"); r(16, 3, 3, 17, "#94a3b8");
      r(8, 6, 8, 8, gm); r(10, 8, 4, 4, "#ffffff");
    } else if (name === "portal" || name === "portal_gold") {
      var p1 = name === "portal_gold" ? "#b45309" : "#3730a3";
      var p2 = name === "portal_gold" ? "#facc15" : "#38bdf8";
      r(2, 3, 20, 18, "#0f172a");
      r(3, 4, 18, 16, p1);
      r(5, 6, 14, 12, p2);
      r(8, 9, 8, 6, "#ffffff");
    } else if (name === "sign") {
      r(10, 13, 4, 8, "#5c3415"); r(11, 13, 2, 8, "#92400e");
      r(2, 3, 20, 11, "#78350f"); r(3, 4, 18, 9, "#d97706");
      r(4, 5, 16, 7, "#fef3c7");
      r(6, 7, 12, 1, "#78350f"); r(6, 9, 9, 1, "#78350f");
    } else if (name === "altar") {
      r(2, 4, 20, 17, "#7f1d1d"); r(3, 5, 18, 15, "#f8fafc");
      r(6, 7, 12, 10, "#facc15"); r(9, 9, 6, 6, "#f43f5e");
    }

    landmarkCache[name] = c;
    return c;
  }

  function drawLandmarks2D(ctx, mapObj, camX, camY, viewW, viewH, TILE, animTick) {
    if (!ctx || !mapObj || !Array.isArray(mapObj.grid)) return;
    var tl = SL.Maps && SL.Maps.TILE_LEGEND;
    if (!tl) return;
    var pulse = 0.5 + 0.5 * Math.sin((animTick || 0) * 0.12);

    for (var y = 0; y < mapObj.grid.length; y++) {
      var row = mapObj.grid[y];
      for (var x = 0; x < row.length; x++) {
        var ch = row[x];
        var info = tl[ch];
        var tName = info && info.name;
        if (!tName || !LANDMARK_SET[tName]) continue;
        var dx = x * TILE - camX;
        var dy = y * TILE - camY;
        if (dx < -24 || dy < -24 || dx > viewW + 24 || dy > viewH + 24) continue;
        var lc = buildLandmarkCanvas(tName);
        if (lc) {
          // 足元基準で上・左右へオーバーハング描画（約1.35〜1.5倍の特別感）
          ctx.drawImage(lc, Math.round(dx - 4), Math.round(dy - 7), 24, 24);
          if (tName === "healing_spring" || tName === "portal" || tName === "portal_gold") {
            ctx.fillStyle = tName === "healing_spring"
              ? ("rgba(186,230,253," + (0.18 + pulse * 0.28).toFixed(2) + ")")
              : ("rgba(254,240,138," + (0.16 + pulse * 0.26).toFixed(2) + ")");
            ctx.fillRect(Math.round(dx - 1), Math.round(dy - 4), 18, 18);
          }
        }
      }
    }

    // 宝箱も大きく立体的に上書き描画
    if (Array.isArray(mapObj.chests)) {
      for (var c = 0; c < mapObj.chests.length; c++) {
        var chObj = mapObj.chests[c];
        var cx = chObj.x * TILE - camX;
        var cy = chObj.y * TILE - camY;
        if (cx < -24 || cy < -24 || cx > viewW + 24 || cy > viewH + 24) continue;
        var isOpen = SL.State && SL.State.isChestOpen && SL.State.isChestOpen(chObj.id);
        var chestCv = buildLandmarkCanvas(isOpen ? "chest_open" : "chest_closed");
        if (chestCv) {
          ctx.drawImage(chestCv, Math.round(cx - 4), Math.round(cy - 6), 24, 24);
          if (!isOpen && pulse > 0.72) {
            ctx.fillStyle = "rgba(254,249,195,0.88)";
            ctx.fillRect(Math.round(cx + 7), Math.round(cy - 4), 2, 2);
          }
        }
      }
    }
  }

  // ==========================================================================
  // E. 仲間くらべ（仲間モンスター比較ボード UI：ゼロinnerHTML / CSP安全）
  // ==========================================================================
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      /* 3系統レア敵専用バトル背景 */
      "@keyframes p214RareShimmer { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }",
      "#battle-overlay.bg-p214-rare-exp { background: radial-gradient(circle at 50% 28%, rgba(224,242,254,0.34), transparent 52%), linear-gradient(135deg, #020617 0%, #0f172a 28%, #1e3a8a 58%, #334155 82%, #020617 100%) !important; background-size: 200% 200% !important; animation: p214RareShimmer 6s ease infinite !important; }",
      "#battle-overlay.bg-p214-rare-gold { background: radial-gradient(circle at 50% 28%, rgba(254,240,138,0.40), transparent 55%), linear-gradient(135deg, #1c1004 0%, #451a03 28%, #92400e 54%, #b45309 76%, #1c1004 100%) !important; background-size: 200% 200% !important; animation: p214RareShimmer 5.5s ease infinite !important; }",
      "#battle-overlay.bg-p214-rare-both { background: radial-gradient(circle at 50% 28%, rgba(244,114,182,0.36), transparent 55%), linear-gradient(125deg, #1e1b4b 0%, #4c1d95 24%, #0e7490 50%, #9d174d 76%, #1e1b4b 100%) !important; background-size: 220% 220% !important; animation: p214RareShimmer 4.5s ease infinite !important; }",
      "#battle-overlay.bg-p214-rare-exp #enemy-canvas, #battle-overlay.bg-p214-rare-gold #enemy-canvas, #battle-overlay.bg-p214-rare-both #enemy-canvas { filter: drop-shadow(0 0 14px rgba(254,240,138,0.9)) drop-shadow(0 6px 12px rgba(0,0,0,0.8)) !important; }",

      /* 仲間くらべモーダル */
      "#" + MODAL_ID + " { position: fixed; inset: 0; z-index: 11200; background: rgba(2,6,23,0.82); display: flex; align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; }",
      ".p214-cmp-box { width: min(980px, 96vw); max-height: 92dvh; display: flex; flex-direction: column; gap: 8px; background: linear-gradient(180deg, #0f172a, #0b1120); border: 2px solid #38bdf8; border-radius: 14px; padding: 12px; color: #f8fafc; box-shadow: 0 18px 48px rgba(0,0,0,0.75); overflow: hidden; }",
      ".p214-cmp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; border-bottom: 1px solid rgba(148,163,184,0.28); padding-bottom: 6px; }",
      ".p214-cmp-title { font-size: 15px; font-weight: 900; color: #fef08a; }",
      ".p214-cmp-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }",
      ".p214-pill { appearance: none; border: 1px solid #475569; background: #1e293b; color: #e2e8f0; border-radius: 999px; padding: 3px 9px; font-size: 11px; font-weight: 700; cursor: pointer; }",
      ".p214-pill.active { border-color: #facc15; background: #1d4ed8; color: #fff; }",
      ".p214-cmp-scroll { overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding-right: 2px; }",
      ".p214-cmp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); gap: 8px; }",
      ".p214-card { background: rgba(30,41,59,0.78); border: 1.5px solid #334155; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; gap: 5px; }",
      ".p214-card.is-base { border-color: #facc15; box-shadow: 0 0 14px rgba(250,204,21,0.35); }",
      ".p214-card-top { display: flex; align-items: center; gap: 8px; }",
      ".p214-av { width: 40px; height: 40px; border-radius: 8px; background: rgba(15,23,42,0.85); border: 1px solid #475569; image-rendering: pixelated; flex-shrink: 0; }",
      ".p214-badges { display: flex; flex-wrap: wrap; gap: 3px; }",
      ".p214-b { font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.2); }",
      ".p214-stat-row { display: grid; grid-template-columns: 36px 1fr 74px; align-items: center; gap: 5px; font-size: 11px; }",
      ".p214-bar-bg { height: 7px; border-radius: 999px; background: rgba(15,23,42,0.9); overflow: hidden; }",
      ".p214-bar-fill { height: 100%; border-radius: 999px; }",
      ".p214-diff-pos { color: #4ade80; font-weight: 800; margin-left: 3px; font-size: 10px; }",
      ".p214-diff-neg { color: #fb7185; font-weight: 800; margin-left: 3px; font-size: 10px; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function mk(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    return el;
  }

  var cmpState = { filter: "all", sort: "spd", lvMode: "cur", baseId: "" };

  function closeAllyCompareModal() {
    var el = typeof document !== "undefined" ? document.getElementById(MODAL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function openAllyCompareModal() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    closeAllyCompareModal();
    var st = SL.State && SL.State.get ? SL.State.get() : null;
    if (!st) return;

    var ov = mk("div");
    ov.id = MODAL_ID;
    var box = mk("div", "p214-cmp-box");
    ov.appendChild(box);
    document.body.appendChild(ov);

    function render() {
      while (box.firstChild) box.removeChild(box.firstChild);
      var allEntries = [];
      (st.party || []).forEach(function (u, idx) {
        if (u) allEntries.push({ unit: u, where: "party", idx: idx });
      });
      (st.wagon || []).forEach(function (u, idx) {
        if (u) allEntries.push({ unit: u, where: "wagon", idx: idx });
      });

      var head = mk("div", "p214-cmp-head");
      head.appendChild(mk("div", "p214-cmp-title", "📊 仲間くらべ（素早さ・種族強度・成長曲線・将来性比較）"));
      var closeBtn = mk("button", "p214-pill", "✕ とじる");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", function () {
        closeAllyCompareModal();
        if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE("cancel");
      });
      head.appendChild(closeBtn);
      box.appendChild(head);

      // フィルタバー
      var fBar = mk("div", "p214-cmp-bar");
      [
        ["all", "全員"], ["monsters", "仲間モンスターのみ"],
        ["speed_scout", "スピード型"], ["hero_balance", "バランス型"],
        ["sage_caster", "術師型"], ["heavy_power", "重装パワー型"]
      ].forEach(function (it) {
        var b = mk("button", "p214-pill" + (cmpState.filter === it[0] ? " active" : ""), it[1]);
        b.type = "button";
        b.addEventListener("click", function () { cmpState.filter = it[0]; render(); });
        fBar.appendChild(b);
      });
      box.appendChild(fBar);

      // Lv換算＆ソートバー
      var sBar = mk("div", "p214-cmp-bar");
      sBar.appendChild(mk("span", "", "比較Lv:"));
      [["cur", "現在Lv"], ["15", "Lv15換算"], ["30", "Lv30換算"], ["50", "Lv50換算"]].forEach(function (it) {
        var b = mk("button", "p214-pill" + (cmpState.lvMode === it[0] ? " active" : ""), it[1]);
        b.type = "button";
        b.addEventListener("click", function () { cmpState.lvMode = it[0]; render(); });
        sBar.appendChild(b);
      });
      sBar.appendChild(mk("span", "", " 並び:"));
      [["spd", "素早さ順"], ["atk", "攻撃順"], ["def", "守備順"], ["wis", "知力順"], ["total", "総合力順"]].forEach(function (it) {
        var b = mk("button", "p214-pill" + (cmpState.sort === it[0] ? " active" : ""), it[1]);
        b.type = "button";
        b.addEventListener("click", function () { cmpState.sort = it[0]; render(); });
        sBar.appendChild(b);
      });
      box.appendChild(sBar);

      // 投影＆フィルタ
      var rows = allEntries.map(function (ent) {
        var lvTarget = cmpState.lvMode === "cur" ? Number(ent.unit.lv || 1) : Number(cmpState.lvMode);
        var proj = projectUnitAtLevel(ent.unit, lvTarget);
        return { ent: ent, proj: proj, id: String(ent.unit.id || ent.unit.name) };
      }).filter(function (r) {
        if (cmpState.filter === "monsters") return !r.ent.unit.isHero && !r.ent.unit.isPartner && !r.ent.unit.isChild;
        if (cmpState.filter !== "all") return r.proj.profile.archetypeId === cmpState.filter;
        return true;
      });

      rows.sort(function (a, b) {
        var k = cmpState.sort;
        return Number(b.proj[k] || 0) - Number(a.proj[k] || 0);
      });

      var baseRow = null;
      for (var bi = 0; bi < rows.length; bi++) {
        if (rows[bi].id === cmpState.baseId) { baseRow = rows[bi]; break; }
      }
      if (!baseRow && rows.length) { baseRow = rows[0]; cmpState.baseId = baseRow.id; }

      // 各項目の最大値（バー比率用）
      var maxes = { hp: 1, mp: 1, atk: 1, def: 1, wis: 1, spd: 1 };
      rows.forEach(function (r) {
        ["hp", "mp", "atk", "def", "wis", "spd"].forEach(function (k) {
          if (r.proj[k] > maxes[k]) maxes[k] = r.proj[k];
        });
      });

      var scroll = mk("div", "p214-cmp-scroll");
      if (!rows.length) {
        scroll.appendChild(mk("div", "", "該当する仲間がまだいません。バトルで魔物を仲間にして比べよう！"));
      } else {
        var grid = mk("div", "p214-cmp-grid");
        rows.forEach(function (r) {
          var isBase = baseRow && baseRow.id === r.id;
          var prof = r.proj.profile;
          var card = mk("div", "p214-card" + (isBase ? " is-base" : ""));

          var top = mk("div", "p214-card-top");
          var cv = document.createElement("canvas");
          cv.className = "p214-av";
          cv.width = 32; cv.height = 32;
          var spObj = resolveSpeciesObj(r.ent.unit);
          if (spObj && spObj.shape && SL.Monsters && SL.Monsters.drawMonster) {
            SL.Monsters.drawMonster(cv, spObj);
          } else if (SL.Sprites && SL.Sprites.getChar) {
            var g2 = cv.getContext("2d");
            g2.imageSmoothingEnabled = false;
            g2.drawImage(SL.Sprites.getChar(r.ent.unit.isHero ? "hero" : "girl", "down", 0), 0, 0, 32, 32);
          }
          top.appendChild(cv);

          var infoBox = mk("div");
          infoBox.appendChild(mk("div", "", r.ent.unit.name + " (Lv." + r.proj.lv + (cmpState.lvMode !== "cur" ? "予測" : "") + ")"));
          var badges = mk("div", "p214-badges");
          var bArch = mk("span", "p214-b", prof.archetype.shortName);
          bArch.style.background = prof.archetype.bg;
          bArch.style.color = prof.archetype.color;
          badges.appendChild(bArch);
          var bRank = mk("span", "p214-b", "種族" + prof.rank + " ×" + prof.power);
          bRank.style.background = "rgba(15,23,42,0.85)";
          bRank.style.color = prof.rank === "S" ? "#fef08a" : (prof.rank === "A" ? "#7dd3fc" : "#cbd5e1");
          badges.appendChild(bRank);
          badges.appendChild(mk("span", "p214-b", prof.curve.label));
          badges.appendChild(mk("span", "p214-b", r.ent.where === "party" ? "先発" : "馬車"));
          infoBox.appendChild(badges);
          top.appendChild(infoBox);
          card.appendChild(top);

          var traitEl = mk("div", "", "特性: " + prof.trait.name + "（" + prof.trait.desc + "）");
          traitEl.style.fontSize = "10px";
          traitEl.style.color = "#94a3b8";
          card.appendChild(traitEl);

          [
            ["HP", "hp", "#22c55e"], ["MP", "mp", "#38bdf8"], ["攻撃", "atk", "#fb7185"],
            ["守備", "def", "#f59e0b"], ["知力", "wis", "#c084fc"], ["素早さ", "spd", "#22d3ee"]
          ].forEach(function (stMeta) {
            var k = stMeta[1];
            var val = r.proj[k];
            var rowEl = mk("div", "p214-stat-row");
            rowEl.appendChild(mk("span", "", stMeta[0]));
            var bg = mk("div", "p214-bar-bg");
            var fill = mk("div", "p214-bar-fill");
            fill.style.width = Math.max(6, Math.round((val / Math.max(1, maxes[k])) * 100)) + "%";
            fill.style.background = stMeta[2];
            bg.appendChild(fill);
            rowEl.appendChild(bg);

            var numSpan = mk("span", "", String(val));
            if (baseRow && !isBase) {
              var diff = val - baseRow.proj[k];
              if (diff !== 0) {
                var dSpan = mk("span", diff > 0 ? "p214-diff-pos" : "p214-diff-neg", (diff > 0 ? "+" : "") + diff);
                numSpan.appendChild(dSpan);
              }
            }
            rowEl.appendChild(numSpan);
            card.appendChild(rowEl);
          });

          var foot = mk("div", "p214-cmp-bar");
          var baseBtn = mk("button", "p214-pill" + (isBase ? " active" : ""), isBase ? "★比較基準" : "基準にする");
          baseBtn.type = "button";
          baseBtn.addEventListener("click", function () { cmpState.baseId = r.id; render(); });
          foot.appendChild(baseBtn);

          if (r.ent.where === "wagon" && (st.party || []).length < 4 && SL.State && SL.State.moveToParty) {
            var inBtn = mk("button", "p214-pill", "先発へ");
            inBtn.type = "button";
            inBtn.addEventListener("click", function () {
              if (SL.State.moveToParty(r.ent.idx)) {
                if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE("confirm");
                render();
              }
            });
            foot.appendChild(inBtn);
          } else if (r.ent.where === "party" && r.ent.idx > 0 && (st.wagon || []).length < 8 && SL.State && SL.State.moveToWagon) {
            var outBtn = mk("button", "p214-pill", "馬車へ");
            outBtn.type = "button";
            outBtn.addEventListener("click", function () {
              if (SL.State.moveToWagon(r.ent.idx)) {
                if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE("confirm");
                render();
              }
            });
            foot.appendChild(outBtn);
          }
          card.appendChild(foot);
          grid.appendChild(card);
        });
        scroll.appendChild(grid);
      }
      box.appendChild(scroll);
    }

    render();
  }

  // ==========================================================================
  // F. 既存モジュールへの安全フック（レア種族登録・pickForZone・drawMonster）
  // ==========================================================================
  function installHooks() {
    ensureStyles();
    if (SL.Monsters && !SL.Monsters._p214Hooked) {
      SL.Monsters._p214Hooked = true;
      // 9体のレア種族を登録
      if (Array.isArray(SL.Monsters.SPECIES)) {
        for (var i = 0; i < RARE_SPECIES.length; i++) {
          var exists = false;
          for (var j = 0; j < SL.Monsters.SPECIES.length; j++) {
            if (SL.Monsters.SPECIES[j].id === RARE_SPECIES[i].id) { exists = true; break; }
          }
          if (!exists) SL.Monsters.SPECIES.push(RARE_SPECIES[i]);
        }
      }
      var origGet = SL.Monsters.get;
      SL.Monsters.get = function (id) {
        if (RARE_BY_ID[id]) return RARE_BY_ID[id];
        return origGet ? origGet.apply(this, arguments) : null;
      };
      var origPick = SL.Monsters.pickForZone;
      SL.Monsters.pickForZone = function (zoneId) {
        var rareSp = rollRareEncounter(zoneId);
        if (rareSp) return rareSp;
        return origPick ? origPick.apply(this, arguments) : null;
      };
      var origDraw = SL.Monsters.drawMonster;
      SL.Monsters.drawMonster = function (canvas, species) {
        if (species && species.isP214Rare) {
          return drawRareAvatar64(canvas, species);
        }
        return origDraw ? origDraw.apply(this, arguments) : undefined;
      };
    }

    // 既存セーブの味方ユニットへ素早さ＆プロファイルを補完
    if (SL.State && typeof SL.State.get === "function") {
      try {
        var st = SL.State.get();
        if (st && Array.isArray(st.party)) st.party.forEach(ensureUnitAgility);
        if (st && Array.isArray(st.wagon)) st.wagon.forEach(ensureUnitAgility);
      } catch (err) { void err; }
    }
  }

  installHooks();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installHooks);
    } else {
      setTimeout(installHooks, 0);
    }
  }

  SL.V19P214DQ = {
    _ver: 1,
    ARCHETYPES: ARCHETYPES,
    GROWTH_CURVES: GROWTH_CURVES,
    RARE_SPECIES: RARE_SPECIES,
    RARE_RATES: RARE_RATES,
    getUnitProfile: getUnitProfile,
    calcLevelUpGains: calcLevelUpGains,
    ensureUnitAgility: ensureUnitAgility,
    getEffectiveSpeed: getEffectiveSpeed,
    projectUnitAtLevel: projectUnitAtLevel,
    estimateEnemyMaxDamageToLeader: estimateEnemyMaxDamageToLeader,
    buildRoundTurnQueue: buildRoundTurnQueue,
    pickRareTierForLevel: pickRareTierForLevel,
    rollRareEncounter: rollRareEncounter,
    drawRareAvatar64: drawRareAvatar64,
    onRareBattleStart: onRareBattleStart,
    drawLandmarks2D: drawLandmarks2D,
    buildLandmarkCanvas: buildLandmarkCanvas,
    openAllyCompareModal: openAllyCompareModal,
    closeAllyCompareModal: closeAllyCompareModal,
    installHooks: installHooks
  };
})();
