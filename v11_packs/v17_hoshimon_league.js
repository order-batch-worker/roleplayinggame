/* V17_HOSHIMON_LEAGUE_START - Monster Raising, Capture, Evolution & 8-Dojo League RPG */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Hub = SL.V17MegaHub;
  if (!Hub || !Hub.registerTitle) return;
  if (SL.V17Hoshimon && SL.V17Hoshimon._ver >= 1) return;

  var STORE_KEY = "sl_v17_hoshimon_v1";

  // 6属性マスター
  var TYPES = {
    fire:  { name: "炎", icon: "🔥", col: "#ef4444" },
    water: { name: "水", icon: "💧", col: "#3b82f6" },
    grass: { name: "草", icon: "🌿", col: "#22c55e" },
    volt:  { name: "雷", icon: "⚡", col: "#eab308" },
    wind:  { name: "風", icon: "🌪️", col: "#38bdf8" },
    star:  { name: "星", icon: "✨", col: "#a855f7" }
  };

  // 属性相性倍率（2.0 = ばつぐん / 0.5 = いまひとつ / 1.0 = ふつう）
  var TYPE_CHART = {
    fire:  { grass: 2.0, wind: 1.5, water: 0.5, fire: 0.5 },
    water: { fire: 2.0, star: 1.5, grass: 0.5, water: 0.5 },
    grass: { water: 2.0, volt: 1.5, fire: 0.5, wind: 0.5 },
    volt:  { water: 2.0, wind: 2.0, grass: 0.5, volt: 0.5 },
    wind:  { grass: 2.0, star: 1.5, volt: 0.5, wind: 0.5 },
    star:  { star: 2.0, fire: 1.5, water: 0.5 }
  };

  function typeMult(atkType, defType) {
    var row = TYPE_CHART[atkType];
    return (row && typeof row[defType] === "number") ? row[defType] : 1.0;
  }

  // 技マスター（4技構成＆PP管理）
  var MOVES = {
    tackle:     { name: "たいあたり",       type: "star",  pow: 38, pp: 25, kind: "atk" },
    focus:      { name: "ちえのめいそう",   type: "star",  pow: 0,  pp: 15, kind: "buff" },
    ember:      { name: "ひのこアタック",   type: "fire",  pow: 45, pp: 20, kind: "atk" },
    flare:      { name: "紅蓮ノヴァ",       type: "fire",  pow: 76, pp: 8,  kind: "atk" },
    splash:     { name: "みずてっぽう",     type: "water", pow: 45, pp: 20, kind: "atk" },
    tidal:      { name: "蒼海ストリーム",   type: "water", pow: 76, pp: 8,  kind: "atk" },
    leaf:       { name: "はっぱカッター",   type: "grass", pow: 45, pp: 20, kind: "atk" },
    bloom:      { name: "星樹ソーラー",     type: "grass", pow: 76, pp: 8,  kind: "atk" },
    spark:      { name: "スパークボルト",   type: "volt",  pow: 46, pp: 20, kind: "atk" },
    thunder:    { name: "天雷ジャッジ",     type: "volt",  pow: 78, pp: 8,  kind: "atk" },
    gust:       { name: "かぜおこし",       type: "wind",  pow: 45, pp: 20, kind: "atk" },
    tempest:    { name: "蒼穹テンペスト",   type: "wind",  pow: 76, pp: 8,  kind: "atk" },
    starlight:  { name: "ほしくずレイ",     type: "star",  pow: 50, pp: 16, kind: "atk" },
    galaxy:     { name: "銀河メテオ",       type: "star",  pow: 82, pp: 6,  kind: "atk" },
    healwave:   { name: "いやしの光",       type: "grass", pow: 0,  pp: 10, kind: "heal" }
  };

  // 全24種ホシモン図鑑（6属性×4種・2段階進化ライン含む）
  var SPECIES = [
    // 炎
    { id: "hm_01", no: 1,  name: "ヒノタマ",     icon: "🦊", type: "fire",  hp: 46, atk: 54, def: 42, spd: 52, evoLv: 8,  evoTo: "hm_02", moves: ["tackle","ember","focus","flare"] },
    { id: "hm_02", no: 2,  name: "カエンリュウ", icon: "🐉", type: "fire",  hp: 76, atk: 88, def: 68, spd: 78, evoLv: 0,  evoTo: null,    moves: ["ember","flare","focus","starlight"] },
    { id: "hm_03", no: 3,  name: "マグマロ",     icon: "🦁", type: "fire",  hp: 54, atk: 58, def: 50, spd: 44, evoLv: 10, evoTo: "hm_04", moves: ["tackle","ember","focus","flare"] },
    { id: "hm_04", no: 4,  name: "エンオウシシ", icon: "🔥", type: "fire",  hp: 86, atk: 92, def: 78, spd: 66, evoLv: 0,  evoTo: null,    moves: ["ember","flare","focus","galaxy"] },
    // 水
    { id: "hm_05", no: 5,  name: "ミズリン",     icon: "🐧", type: "water", hp: 50, atk: 48, def: 48, spd: 50, evoLv: 8,  evoTo: "hm_06", moves: ["tackle","splash","healwave","tidal"] },
    { id: "hm_06", no: 6,  name: "アオウミガメ", icon: "🐢", type: "water", hp: 82, atk: 78, def: 82, spd: 68, evoLv: 0,  evoTo: null,    moves: ["splash","tidal","healwave","starlight"] },
    { id: "hm_07", no: 7,  name: "サンゴッチ",   icon: "🦀", type: "water", hp: 52, atk: 52, def: 56, spd: 42, evoLv: 10, evoTo: "hm_08", moves: ["tackle","splash","focus","tidal"] },
    { id: "hm_08", no: 8,  name: "カイオウザメ", icon: "🦈", type: "water", hp: 84, atk: 90, def: 74, spd: 80, evoLv: 0,  evoTo: null,    moves: ["splash","tidal","focus","galaxy"] },
    // 草
    { id: "hm_09", no: 9,  name: "メブッキー",   icon: "🌱", type: "grass", hp: 52, atk: 48, def: 50, spd: 46, evoLv: 8,  evoTo: "hm_10", moves: ["tackle","leaf","healwave","bloom"] },
    { id: "hm_10", no: 10, name: "モリノセイ",   icon: "🌳", type: "grass", hp: 86, atk: 80, def: 82, spd: 66, evoLv: 0,  evoTo: null,    moves: ["leaf","bloom","healwave","starlight"] },
    { id: "hm_11", no: 11, name: "ハナウサ",     icon: "🐰", type: "grass", hp: 48, atk: 50, def: 46, spd: 58, evoLv: 10, evoTo: "hm_12", moves: ["tackle","leaf","healwave","bloom"] },
    { id: "hm_12", no: 12, name: "フローラキリン",icon: "🦌", type: "grass", hp: 82, atk: 84, def: 76, spd: 84, evoLv: 0,  evoTo: null,    moves: ["leaf","bloom","healwave","galaxy"] },
    // 雷
    { id: "hm_13", no: 13, name: "ビリリス",     icon: "🐿️", type: "volt",  hp: 44, atk: 56, def: 40, spd: 64, evoLv: 8,  evoTo: "hm_14", moves: ["tackle","spark","focus","thunder"] },
    { id: "hm_14", no: 14, name: "ライジンコ",   icon: "🐯", type: "volt",  hp: 74, atk: 90, def: 66, spd: 92, evoLv: 0,  evoTo: null,    moves: ["spark","thunder","focus","starlight"] },
    { id: "hm_15", no: 15, name: "エレクフクロウ",icon: "🦉", type: "volt", hp: 50, atk: 54, def: 48, spd: 56, evoLv: 10, evoTo: "hm_16", moves: ["tackle","spark","gust","thunder"] },
    { id: "hm_16", no: 16, name: "プラズマワシ", icon: "🦅", type: "volt",  hp: 80, atk: 88, def: 72, spd: 90, evoLv: 0,  evoTo: null,    moves: ["spark","thunder","tempest","galaxy"] },
    // 風
    { id: "hm_17", no: 17, name: "ソラピヨ",     icon: "🐦", type: "wind",  hp: 46, atk: 50, def: 44, spd: 62, evoLv: 8,  evoTo: "hm_18", moves: ["tackle","gust","focus","tempest"] },
    { id: "hm_18", no: 18, name: "ハヤテホウオウ",icon: "🕊️", type: "wind", hp: 78, atk: 84, def: 70, spd: 94, evoLv: 0,  evoTo: null,    moves: ["gust","tempest","healwave","starlight"] },
    { id: "hm_19", no: 19, name: "カゼカマキリ", icon: "🦗", type: "wind",  hp: 48, atk: 58, def: 44, spd: 60, evoLv: 10, evoTo: "hm_20", moves: ["tackle","gust","leaf","tempest"] },
    { id: "hm_20", no: 20, name: "ストームウルフ",icon: "🐺", type: "wind", hp: 82, atk: 90, def: 72, spd: 88, evoLv: 0,  evoTo: null,    moves: ["gust","tempest","focus","galaxy"] },
    // 星
    { id: "hm_21", no: 21, name: "ホシマル",     icon: "⭐", type: "star",  hp: 50, atk: 54, def: 50, spd: 54, evoLv: 9,  evoTo: "hm_22", moves: ["tackle","starlight","focus","galaxy"] },
    { id: "hm_22", no: 22, name: "アルタイル",   icon: "🦄", type: "star",  hp: 84, atk: 92, def: 80, spd: 86, evoLv: 0,  evoTo: null,    moves: ["starlight","galaxy","healwave","focus"] },
    { id: "hm_23", no: 23, name: "ルナキャット", icon: "🐱", type: "star",  hp: 48, atk: 56, def: 46, spd: 60, evoLv: 10, evoTo: "hm_24", moves: ["tackle","starlight","spark","galaxy"] },
    { id: "hm_24", no: 24, name: "コスモドラゴン",icon: "🌌", type: "star", hp: 92, atk: 96, def: 86, spd: 88, evoLv: 0,  evoTo: null,    moves: ["starlight","galaxy","flare","tidal"] }
  ];

  var WILD_AREAS = [
    { id: "meadow", name: "はじまりの星草原", lvMin: 3,  lvMax: 6,  pool: ["hm_01","hm_05","hm_09","hm_11","hm_17"] },
    { id: "coast",  name: "きらめく蒼海辺",   lvMin: 6,  lvMax: 9,  pool: ["hm_05","hm_07","hm_13","hm_17","hm_21"] },
    { id: "volc",   name: "紅蓮の知恵火山",   lvMin: 8,  lvMax: 12, pool: ["hm_01","hm_03","hm_15","hm_19","hm_23"] },
    { id: "cloud",  name: "雷鳴の天空回廊",   lvMin: 11, lvMax: 15, pool: ["hm_13","hm_15","hm_17","hm_19","hm_21"] },
    { id: "peak",   name: "星渡り霊峰（レア）",lvMin: 14, lvMax: 18, pool: ["hm_02","hm_06","hm_10","hm_14","hm_18","hm_22","hm_24"] }
  ];

  // 8つの知識道場＋星渡りチャンピオン
  var DOJOS = [
    { id: "dojo_1", badge: "🌿若葉バッジ",   name: "第1道場：草木の師範ミドリ",   subj: "理科", type: "grass", team: [["hm_09", 5], ["hm_11", 6]] },
    { id: "dojo_2", badge: "💧清流バッジ",   name: "第2道場：蒼海の師範ミナト",   subj: "社会", type: "water", team: [["hm_05", 7], ["hm_07", 8]] },
    { id: "dojo_3", badge: "🔥紅蓮バッジ",   name: "第3道場：炎熱の師範ヒビキ",   subj: "算数", type: "fire",  team: [["hm_01", 9], ["hm_03", 10]] },
    { id: "dojo_4", badge: "⚡閃光バッジ",   name: "第4道場：雷光の師範ライカ",   subj: "理科", type: "volt",  team: [["hm_13", 11], ["hm_15", 12]] },
    { id: "dojo_5", badge: "🌪️疾風バッジ",   name: "第5道場：蒼穹の師範ハヤテ",   subj: "英語", type: "wind",  team: [["hm_17", 13], ["hm_19", 14]] },
    { id: "dojo_6", badge: "✨星彩バッジ",   name: "第6道場：星詠の師範ルナリア", subj: "国語", type: "star",  team: [["hm_21", 15], ["hm_23", 16]] },
    { id: "dojo_7", badge: "🌊深淵バッジ",   name: "第7道場：進化の師範カイ",     subj: "社会", type: "water", team: [["hm_06", 17], ["hm_08", 18]] },
    { id: "dojo_8", badge: "🐉天炎バッジ",   name: "第8道場：極意の師範ホムラ",   subj: "算数", type: "fire",  team: [["hm_02", 19], ["hm_04", 20]] }
  ];
  var CHAMPION = {
    id: "champion", badge: "👑星渡り王冠", name: "星渡りチャンピオン・アストラ", subj: "総合", type: "star",
    team: [["hm_14", 20], ["hm_22", 21], ["hm_24", 22]]
  };

  function findSpecies(id) { return SPECIES.find(function (s) { return s.id === id; }) || SPECIES[0]; }

  function createUnit(speciesId, lv) {
    var sp = findSpecies(speciesId);
    var level = Math.max(1, Math.min(50, Math.floor(Number(lv) || 5)));
    var maxHp = Math.round(sp.hp + level * 4.2);
    var atk = Math.round(sp.atk * 0.45 + level * 2.4);
    var def = Math.round(sp.def * 0.45 + level * 2.1);
    var spd = Math.round(sp.spd * 0.45 + level * 2.2);
    var mList = sp.moves.map(function (mid) {
      var m = MOVES[mid] || MOVES.tackle;
      return { id: mid, pp: m.pp, maxPp: m.pp };
    });
    return {
      uid: "u_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 9999),
      speciesId: sp.id,
      name: sp.name,
      icon: sp.icon,
      type: sp.type,
      lv: level,
      exp: 0,
      nextExp: level * 28,
      hp: maxHp,
      maxHp: maxHp,
      atk: atk,
      def: def,
      spd: spd,
      buff: 1.0,
      moves: mList
    };
  }

  function recalcStats(u, keepHpRatio) {
    var sp = findSpecies(u.speciesId);
    var ratio = keepHpRatio ? (u.hp / Math.max(1, u.maxHp)) : 1;
    u.name = sp.name;
    u.icon = sp.icon;
    u.type = sp.type;
    u.maxHp = Math.round(sp.hp + u.lv * 4.2);
    u.hp = Math.max(1, Math.min(u.maxHp, Math.round(u.maxHp * ratio)));
    u.atk = Math.round(sp.atk * 0.45 + u.lv * 2.4);
    u.def = Math.round(sp.def * 0.45 + u.lv * 2.1);
    u.spd = Math.round(sp.spd * 0.45 + u.lv * 2.2);
    u.nextExp = u.lv * 28;
    u.moves = sp.moves.map(function (mid) {
      var m = MOVES[mid] || MOVES.tackle;
      return { id: mid, pp: m.pp, maxPp: m.pp };
    });
  }

  function defaultData() {
    var u1 = createUnit("hm_01", 5);
    var u2 = createUnit("hm_05", 5);
    var u3 = createUnit("hm_09", 5);
    return {
      _ver: 1,
      party: [u1, u2, u3],
      box: [],
      dex: { hm_01: true, hm_05: true, hm_09: true },
      capsules: 8,
      potions: 5,
      badges: {},
      championCleared: 0,
      wins: 0
    };
  }

  var data = defaultData();
  var _loaded = false;

  function loadData(force) {
    if (_loaded && !force) return data;
    _loaded = true;
    var raw = null;
    try {
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      if (st && st.v17Hoshimon && typeof st.v17Hoshimon === "object") raw = st.v17Hoshimon;
    } catch (_) { void _; }
    if (!raw) {
      try {
        if (typeof localStorage !== "undefined") {
          var s = localStorage.getItem(STORE_KEY);
          if (s) raw = JSON.parse(s);
        }
      } catch (_) { void _; }
    }
    if (raw && typeof raw === "object" && Array.isArray(raw.party) && raw.party.length) {
      data = Object.assign(defaultData(), raw);
      data.dex = Object.assign({}, raw.dex || {});
      data.badges = Object.assign({}, raw.badges || {});
    }
    return data;
  }

  function saveData() {
    try {
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      if (st) st.v17Hoshimon = data;
      if (SL.State && SL.State.markDirty) SL.State.markDirty();
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
  }

  function healAllParty() {
    loadData();
    data.party.forEach(function (u) {
      u.hp = u.maxHp;
      u.buff = 1.0;
      u.moves.forEach(function (m) { m.pp = m.maxPp; });
    });
    saveData();
    Hub.playSE("fanfare");
  }

  function gainExpAndEvolve(u, expAmt) {
    loadData();
    u.exp = (u.exp || 0) + Math.max(1, Math.round(expAmt));
    var lvUps = 0;
    var evolvedTo = null;
    while (u.exp >= u.nextExp && u.lv < 50) {
      u.exp -= u.nextExp;
      u.lv++;
      lvUps++;
      var sp = findSpecies(u.speciesId);
      if (sp.evoLv > 0 && sp.evoTo && u.lv >= sp.evoLv) {
        u.speciesId = sp.evoTo;
        evolvedTo = findSpecies(sp.evoTo);
        data.dex[u.speciesId] = true;
      }
      recalcStats(u, false);
    }
    saveData();
    return { lvUps: lvUps, evolvedTo: evolvedTo };
  }

  function calcMoveDamage(attacker, defender, moveId) {
    var mv = MOVES[moveId] || MOVES.tackle;
    var stab = attacker.type === mv.type ? 1.25 : 1.0;
    var eff = typeMult(mv.type, defender.type);
    var atkVal = attacker.atk * (attacker.buff || 1.0);
    var raw = ((mv.pow * (atkVal / Math.max(10, defender.def))) * 0.42 + 6) * stab * eff;
    var dmg = Math.max(2, Math.round(raw * (0.92 + Math.random() * 0.16)));
    return { dmg: dmg, eff: eff, stab: stab };
  }

  function calcCaptureChance(enemyUnit, quizBoost) {
    var hpRatio = enemyUnit.hp / Math.max(1, enemyUnit.maxHp);
    var base = 0.25 + (1 - hpRatio) * 0.55 + (quizBoost ? 0.35 : 0);
    return Math.max(0.15, Math.min(0.98, Number(base.toFixed(2))));
  }

  function tryCapture(enemyUnit, quizBoost, forceRoll) {
    loadData();
    if ((data.capsules || 0) <= 0) return { ok: false, caught: false, msg: "ほしカプセルがありません（学習特訓で補充しよう！）" };
    data.capsules--;
    var chance = calcCaptureChance(enemyUnit, quizBoost);
    var roll = typeof forceRoll === "number" ? forceRoll : Math.random();
    if (roll < chance) {
      var caught = createUnit(enemyUnit.speciesId, enemyUnit.lv);
      caught.hp = Math.max(1, enemyUnit.hp);
      data.dex[caught.speciesId] = true;
      if (data.party.length < 3) data.party.push(caught);
      else data.box.push(caught);
      saveData();
      Hub.playSE("fanfare");
      return { ok: true, caught: true, chance: chance, unit: caught, msg: "🎉 やったー！『" + caught.name + " Lv." + caught.lv + "』を捕獲した！（図鑑登録）" };
    }
    saveData();
    Hub.playSE("wrong");
    return { ok: true, caught: false, chance: chance, msg: "惜しい！カプセルから飛び出してしまった…HPをもっと削るかクイズブーストを使おう！" };
  }

  // バトル状態管理
  function startWildBattle(areaId) {
    loadData();
    var area = WILD_AREAS.find(function (a) { return a.id === areaId; }) || WILD_AREAS[0];
    var spId = area.pool[Math.floor(Math.random() * area.pool.length)];
    var lv = area.lvMin + Math.floor(Math.random() * (area.lvMax - area.lvMin + 1));
    var enemy = createUnit(spId, lv);
    var activeIdx = data.party.findIndex(function (u) { return u.hp > 0; });
    if (activeIdx < 0) { healAllParty(); activeIdx = 0; }
    return {
      kind: "wild",
      title: "🌿 野生遭遇：" + area.name,
      activeIdx: activeIdx,
      enemies: [enemy],
      enemyIdx: 0,
      ended: false,
      won: false,
      msg: "野生の『" + enemy.icon + " " + enemy.name + " Lv." + enemy.lv + "』があらわれた！"
    };
  }

  function startDojoBattle(dojoId) {
    loadData();
    var dj = dojoId === "champion" ? CHAMPION : (DOJOS.find(function (d) { return d.id === dojoId; }) || DOJOS[0]);
    if (dojoId === "champion" && Object.keys(data.badges || {}).length < Math.min(8, DOJOS.length)) {
      return null;
    }
    var enemies = dj.team.map(function (pair) { return createUnit(pair[0], pair[1]); });
    var activeIdx = data.party.findIndex(function (u) { return u.hp > 0; });
    if (activeIdx < 0) { healAllParty(); activeIdx = 0; }
    return {
      kind: dojoId === "champion" ? "champion" : "dojo",
      dojo: dj,
      title: "🏟️ " + dj.name,
      activeIdx: activeIdx,
      enemies: enemies,
      enemyIdx: 0,
      ended: false,
      won: false,
      msg: dj.name + "が勝負をしかけてきた！『" + enemies[0].name + " Lv." + enemies[0].lv + "』が出場！"
    };
  }

  function executePlayerMove(btl, moveSlotIdx) {
    if (!btl || btl.ended) return null;
    var p = data.party[btl.activeIdx];
    var e = btl.enemies[btl.enemyIdx];
    if (!p || !e || p.hp <= 0) return null;
    var mSlot = p.moves[moveSlotIdx] || p.moves[0];
    if (!mSlot || mSlot.pp <= 0) {
      btl.msg = "その技のPPが切れています！別の技を選ぶか回復しよう！";
      return { ok: false };
    }
    mSlot.pp--;
    var mv = MOVES[mSlot.id] || MOVES.tackle;
    var logs = [];

    if (mv.kind === "heal") {
      var heal = Math.round(p.maxHp * 0.45);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      logs.push("💚 " + p.name + "の" + mv.name + "！HPが" + heal + "回復！");
      Hub.playSE("spark");
    } else if (mv.kind === "buff") {
      p.buff = Math.min(2.0, Number(((p.buff || 1.0) + 0.35).toFixed(2)));
      logs.push("✨ " + p.name + "の" + mv.name + "！攻撃力が上がった（×" + p.buff + "）！");
      Hub.playSE("spark");
    } else {
      var res = calcMoveDamage(p, e, mSlot.id);
      e.hp = Math.max(0, e.hp - res.dmg);
      var effTxt = res.eff >= 1.5 ? "（こうかは ばつぐんだ！）" : (res.eff < 1 ? "（いまひとつ…）" : "");
      logs.push("⚔️ " + p.name + "の" + mv.name + "！" + e.name + "に" + res.dmg + "ダメージ！" + effTxt);
      Hub.playSE(res.eff >= 1.5 ? "spark" : "cursor");
    }

    // 敵撃破判定
    if (e.hp <= 0) {
      var expGain = e.lv * 16 + (btl.kind === "wild" ? 0 : 24);
      var ev = gainExpAndEvolve(p, expGain);
      logs.push("💥 " + e.name + "をたおした！（EXP+" + expGain + (ev.lvUps ? "・LvUP!" : "") + (ev.evolvedTo ? "・✨" + ev.evolvedTo.name + "へ進化！" : "") + "）");
      if (btl.enemyIdx + 1 < btl.enemies.length) {
        btl.enemyIdx++;
        var nxt = btl.enemies[btl.enemyIdx];
        logs.push("▶ つぎの相手『" + nxt.icon + " " + nxt.name + " Lv." + nxt.lv + "』が出場！");
      } else {
        btl.ended = true; btl.won = true;
        data.wins = (data.wins || 0) + 1;
        data.capsules = Math.min(30, (data.capsules || 0) + 1);
        if (btl.kind === "dojo" && btl.dojo) {
          data.badges[btl.dojo.id] = true;
          var rwD = Hub.awardReward("hoshimon_league", { pts: 45, gold: 220, score: Object.keys(data.badges).length * 300, rank: "A" });
          logs.push("🏅 『" + btl.dojo.badge + "』を獲得！（+" + rwD.pts + "pt ＆ +" + rwD.gold + "G）");
        } else if (btl.kind === "champion") {
          data.championCleared = (data.championCleared || 0) + 1;
          var rwC = Hub.awardReward("hoshimon_league", { pts: 120, gold: 600, score: 3000, rank: "S" });
          logs.push("👑 星渡りリーグ完全制覇！チャンピオン撃破！（+" + rwC.pts + "pt ＆ +" + rwC.gold + "G）");
        } else {
          Hub.playSE("fanfare");
        }
        saveData();
      }
      btl.msg = logs.join(" ");
      return { ok: true, won: btl.won };
    }

    // 敵の反撃
    var eMoveSlot = e.moves[Math.floor(Math.random() * e.moves.length)] || e.moves[0];
    var eMv = MOVES[eMoveSlot.id] || MOVES.tackle;
    if (eMv.kind === "atk") {
      var eRes = calcMoveDamage(e, p, eMoveSlot.id);
      p.hp = Math.max(0, p.hp - eRes.dmg);
      logs.push("💢 " + e.name + "の" + eMv.name + "！" + p.name + "に" + eRes.dmg + "ダメージ！");
    } else {
      e.buff = Math.min(1.8, (e.buff || 1.0) + 0.2);
      logs.push("🌀 " + e.name + "は気合を高めた！");
    }

    if (p.hp <= 0) {
      var nextAlive = data.party.findIndex(function (u) { return u.hp > 0; });
      if (nextAlive >= 0) {
        btl.activeIdx = nextAlive;
        logs.push("🔄 " + data.party[nextAlive].name + "に交代した！");
      } else {
        btl.ended = true; btl.won = false;
        logs.push("💥 目の前が真っ暗になった…回復センターで立て直そう！");
        Hub.playSE("wrong");
      }
    }
    saveData();
    btl.msg = logs.join(" ");
    return { ok: true, won: btl.won };
  }

  function renderHoshimonGame(stageEl) {
    loadData();
    var tab = "battle"; // battle | dojo | party | dex
    var btl = null;
    var notice = "属性相性と4技を駆使してホシモンを育成！8つの知識道場とチャンピオン制覇を目指そう！";

    function render() {
      var badgeCnt = Object.keys(data.badges || {}).length;
      var dexCnt = Object.keys(data.dex || {}).length;

      function mk(tag, opts) {
        var el = document.createElement(tag);
        if (!opts) return el;
        if (opts.id) el.id = opts.id;
        if (opts.cls) el.className = opts.cls;
        if (opts.type) el.type = opts.type;
        if (opts.style) el.setAttribute("style", opts.style);
        if (opts.text !== undefined) el.textContent = String(opts.text);
        if (opts.disabled) el.disabled = true;
        if (opts.attrs) {
          Object.keys(opts.attrs).forEach(function (k) { el.setAttribute(k, String(opts.attrs[k])); });
        }
        return el;
      }

      function clearNode(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
      }

      clearNode(stageEl);

      // ヘッダー行
      var hdr = mk("div", { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;" });
      hdr.appendChild(mk("strong", { style: "color:#fde047;", text: "🐾 ホシモン・リーグ（育成＆8道場制覇RPG）" }));
      hdr.appendChild(mk("span", { cls: "v17-mh-pill", text: "🏅 バッジ " + badgeCnt + "/" + DOJOS.length + " ｜ 📖 図鑑 " + dexCnt + "/" + SPECIES.length + " ｜ 🔮 カプセル " + data.capsules }));
      stageEl.appendChild(hdr);

      // タブ行（非バトル時）
      if (!btl) {
        var tabs = mk("div", { style: "display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;" });
        [
          ["battle", "🌿 探索＆特訓"],
          ["dojo", "🏟️ " + DOJOS.length + "知識道場＆王座"],
          ["party", "👥 パーティ＆ボックス"],
          ["dex", "📖 図鑑(" + dexCnt + "/" + SPECIES.length + ")"]
        ].forEach(function (t) {
          tabs.appendChild(mk("button", {
            type: "button",
            cls: "v17-mh-btn sec" + (tab === t[0] ? " active" : ""),
            attrs: { "data-hmtab": t[0] },
            text: t[1]
          }));
        });
        stageEl.appendChild(tabs);
      }

      // メイン領域
      if (btl) {
        var p = data.party[btl.activeIdx] || data.party[0];
        var e = btl.enemies[btl.enemyIdx];
        var pTp = TYPES[p.type] || TYPES.star;
        var eTp = TYPES[e.type] || TYPES.star;
        var pPct = Math.round((p.hp / Math.max(1, p.maxHp)) * 100);
        var ePct = Math.round((e.hp / Math.max(1, e.maxHp)) * 100);
        var capPct = Math.round(calcCaptureChance(e, false) * 100);

        var wrap = mk("div", { style: "padding:10px;border-radius:11px;background:rgba(15,23,42,0.92);border:1.5px solid #38bdf8;" });
        var topRow = mk("div", { style: "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;" });
        topRow.appendChild(mk("strong", { style: "color:#fde047;", text: btl.title }));
        topRow.appendChild(mk("button", {
          type: "button",
          id: "v17-hm-run",
          cls: "v17-mh-btn sec",
          style: "font-size:11px;",
          text: btl.ended ? "マップへ戻る" : "💨 にげる"
        }));
        wrap.appendChild(topRow);

        var grid = mk("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;" });
        function buildUnitCard(u, tp, pct, barCol, extraHp) {
          var card = mk("div", { style: "padding:9px;border-radius:9px;background:rgba(30,41,59,0.9);border:1.5px solid " + tp.col + ";" });
          card.appendChild(mk("div", { style: "font-size:28px;text-align:center;", text: u.icon }));
          var nameRow = mk("div", { style: "font-weight:900;font-size:13px;" });
          nameRow.appendChild(document.createTextNode(u.name + " Lv." + u.lv + " "));
          nameRow.appendChild(mk("span", { style: "color:" + tp.col + ";", text: "[" + tp.icon + tp.name + "]" }));
          card.appendChild(nameRow);
          card.appendChild(mk("div", { style: "font-size:11.5px;", text: "HP " + u.hp + "/" + u.maxHp + (extraHp || "") }));
          var barBg = mk("div", { style: "height:7px;background:#334155;border-radius:999px;overflow:hidden;" });
          barBg.appendChild(mk("div", { style: "height:100%;width:" + pct + "%;background:" + barCol + ";" }));
          card.appendChild(barBg);
          return card;
        }
        grid.appendChild(buildUnitCard(p, pTp, pPct, "#22c55e", ""));
        grid.appendChild(buildUnitCard(e, eTp, ePct, "#ef4444", " (残" + (btl.enemies.length - btl.enemyIdx) + "体)"));
        wrap.appendChild(grid);

        if (!btl.ended) {
          var mvGrid = mk("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;" });
          p.moves.forEach(function (ms, idx) {
            var mv = MOVES[ms.id] || MOVES.tackle;
            var mt = TYPES[mv.type] || TYPES.star;
            var eff = mv.kind === "atk" ? typeMult(mv.type, e.type) : 1.0;
            var effTag = eff >= 1.5 ? " ◎ばつぐん" : (eff < 1 ? " △いまひとつ" : "");
            var btn = mk("button", {
              type: "button",
              cls: "v17-mh-btn sec",
              style: "text-align:left;border-color:" + mt.col + ";",
              attrs: { "data-hm-mv": idx },
              disabled: ms.pp <= 0
            });
            btn.appendChild(document.createTextNode(mt.icon + " "));
            btn.appendChild(mk("strong", { text: mv.name }));
            if (effTag) btn.appendChild(document.createTextNode(effTag));
            btn.appendChild(document.createElement("br"));
            btn.appendChild(mk("span", { style: "font-size:10.5px;color:#93c5fd;", text: "PP " + ms.pp + "/" + ms.maxPp + (mv.pow ? (" / 威力" + mv.pow) : "") }));
            mvGrid.appendChild(btn);
          });
          wrap.appendChild(mvGrid);

          var actRow = mk("div", { style: "display:flex;flex-wrap:wrap;gap:6px;" });
          if (btl.kind === "wild") {
            actRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn", id: "v17-hm-cap", text: "🔮 ほしカプセル(残" + data.capsules + "・" + capPct + "%)" }));
            actRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn pri", id: "v17-hm-capq", text: "💡 クイズで捕獲率+35%UP！" }));
          }
          data.party.forEach(function (m, idx) {
            if (idx !== btl.activeIdx && m.hp > 0) {
              actRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn sec", attrs: { "data-hm-sw": idx }, text: "🔄 " + m.icon + m.name }));
            }
          });
          wrap.appendChild(actRow);
        }

        wrap.appendChild(mk("div", { style: "margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(2,6,23,0.85);border:1px solid #facc15;font-size:12px;color:#fef08a;", text: btl.msg }));
        stageEl.appendChild(wrap);
      } else if (tab === "battle") {
        var aGrid = mk("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-bottom:8px;" });
        WILD_AREAS.forEach(function (a) {
          var card = mk("div", { style: "padding:9px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid #475569;" });
          card.appendChild(mk("div", { style: "font-weight:900;font-size:13px;color:#bae6fd;", text: a.name }));
          card.appendChild(mk("div", { style: "font-size:11px;color:#cbd5e1;margin:3px 0 7px;", text: "出現Lv." + a.lvMin + "〜" + a.lvMax }));
          card.appendChild(mk("button", { type: "button", cls: "v17-mh-btn pri", style: "width:100%;", attrs: { "data-hm-area": a.id }, text: "🌿 野生ホシモンを探す" }));
          aGrid.appendChild(card);
        });
        stageEl.appendChild(aGrid);

        var subRow = mk("div", { style: "display:flex;flex-wrap:wrap;gap:6px;" });
        subRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn", id: "v17-hm-train", text: "📚 学習特訓クイズ（全パーティEXP+35＆カプセル+2）" }));
        subRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn sec", id: "v17-hm-heal", text: "🏥 ホシモン回復センター（HP/PP全回復）" }));
        stageEl.appendChild(subRow);
      } else if (tab === "dojo") {
        var canChamp = badgeCnt >= Math.min(8, DOJOS.length);
        var dGrid = mk("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:7px;margin-bottom:8px;" });
        DOJOS.forEach(function (dj) {
          var cleared = !!data.badges[dj.id];
          var card = mk("div", { style: "padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1.5px solid " + (cleared ? "#34d399" : "#475569") + ";display:flex;justify-content:space-between;align-items:center;gap:6px;" });
          var info = mk("div", { style: "font-size:11.5px;" });
          info.appendChild(mk("strong", { text: dj.name }));
          info.appendChild(mk("div", { style: "color:#fde68a;", text: dj.badge + (cleared ? " ✅獲得済" : "") }));
          card.appendChild(info);
          card.appendChild(mk("button", { type: "button", cls: "v17-mh-btn" + (cleared ? " sec" : ""), style: "font-size:11px;", attrs: { "data-hm-dojo": dj.id }, text: "挑戦" }));
          dGrid.appendChild(card);
        });
        stageEl.appendChild(dGrid);

        var chCard = mk("div", { style: "padding:10px;border-radius:10px;background:linear-gradient(135deg,rgba(88,28,135,0.6),rgba(180,83,9,0.5));border:2px solid #facc15;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;" });
        var chInfo = mk("div");
        chInfo.appendChild(mk("strong", { style: "color:#fef08a;", text: "👑 " + CHAMPION.name }));
        chInfo.appendChild(mk("div", { style: "font-size:11.5px;color:#e2e8f0;", text: "8バッジ以上で挑戦解禁！（現在 " + badgeCnt + "/" + DOJOS.length + "）" }));
        chCard.appendChild(chInfo);
        chCard.appendChild(mk("button", { type: "button", cls: "v17-mh-btn", id: "v17-hm-champ", disabled: !canChamp, text: canChamp ? "⚔️ チャンピオンに挑戦！" : "🔒 8バッジ必要" }));
        stageEl.appendChild(chCard);
      } else if (tab === "party") {
        stageEl.appendChild(mk("div", { style: "font-size:12px;color:#93c5fd;margin-bottom:6px;", text: "先発パーティ（最大3体）" }));
        var pGrid = mk("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:7px;margin-bottom:10px;" });
        data.party.forEach(function (u) {
          var tp = TYPES[u.type] || TYPES.star;
          var sp = findSpecies(u.speciesId);
          var card = mk("div", { style: "padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1.5px solid " + tp.col + ";" });
          card.appendChild(mk("div", { style: "font-weight:900;", text: u.icon + " " + u.name + " Lv." + u.lv + " [" + tp.icon + tp.name + "]" }));
          card.appendChild(mk("div", { style: "font-size:11.5px;color:#cbd5e1;", text: "HP " + u.hp + "/" + u.maxHp + " ｜ 攻" + u.atk + " 防" + u.def + " 速" + u.spd }));
          card.appendChild(mk("div", { style: "font-size:11px;color:#fde68a;", text: "EXP " + u.exp + "/" + u.nextExp + (sp.evoLv ? (" ｜ Lv." + sp.evoLv + "で進化！") : " ｜ 最終進化") }));
          pGrid.appendChild(card);
        });
        stageEl.appendChild(pGrid);

        stageEl.appendChild(mk("div", { style: "font-size:12px;color:#93c5fd;margin-bottom:5px;", text: "控えボックス（" + data.box.length + "体・タップで先発3番目と入替）" }));
        var bRow = mk("div", { style: "display:flex;flex-wrap:wrap;gap:5px;" });
        if (data.box.length) {
          data.box.forEach(function (u, idx) {
            bRow.appendChild(mk("button", { type: "button", cls: "v17-mh-btn sec", style: "font-size:11px;", attrs: { "data-hm-box": idx }, text: u.icon + " " + u.name + " Lv." + u.lv }));
          });
        } else {
          bRow.appendChild(mk("span", { style: "font-size:11.5px;color:#94a3b8;", text: "まだ控えはいません。野生探索で捕獲しよう！" }));
        }
        stageEl.appendChild(bRow);
      } else {
        stageEl.appendChild(mk("div", { style: "font-size:12px;color:#fde68a;margin-bottom:6px;", text: "📖 ホシモン図鑑（発見・捕獲 " + dexCnt + " / " + SPECIES.length + "種）" }));
        var xGrid = mk("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:5px;" });
        SPECIES.forEach(function (sp) {
          var ok = !!data.dex[sp.id];
          var tp = TYPES[sp.type] || TYPES.star;
          var card = mk("div", { style: "padding:6px 8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid " + (ok ? tp.col : "#334155") + ";font-size:11.5px;opacity:" + (ok ? "1" : "0.45") + ";" });
          card.appendChild(document.createTextNode("No." + ("00" + sp.no).slice(-2) + " "));
          if (ok) {
            card.appendChild(document.createTextNode(sp.icon + " "));
            card.appendChild(mk("strong", { text: sp.name }));
            card.appendChild(document.createTextNode(" [" + tp.icon + "]"));
          } else {
            card.appendChild(document.createTextNode("？？？"));
          }
          xGrid.appendChild(card);
        });
        stageEl.appendChild(xGrid);
      }

      if (!btl) {
        stageEl.appendChild(mk("div", { style: "margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.45);font-size:12px;color:#fef08a;text-align:center;", text: notice }));
      }

      stageEl.querySelectorAll("[data-hmtab]").forEach(function (b) {
        b.addEventListener("click", function () { tab = b.getAttribute("data-hmtab"); Hub.playSE("cursor"); render(); });
      });
      stageEl.querySelectorAll("[data-hm-area]").forEach(function (b) {
        b.addEventListener("click", function () { btl = startWildBattle(b.getAttribute("data-hm-area")); Hub.playSE("cursor"); render(); });
      });
      stageEl.querySelectorAll("[data-hm-dojo]").forEach(function (b) {
        b.addEventListener("click", function () { btl = startDojoBattle(b.getAttribute("data-hm-dojo")); Hub.playSE("cursor"); render(); });
      });
      var chBtn = stageEl.querySelector("#v17-hm-champ");
      if (chBtn) chBtn.addEventListener("click", function () { btl = startDojoBattle("champion"); if (btl) render(); });
      var trBtn = stageEl.querySelector("#v17-hm-train");
      if (trBtn) trBtn.addEventListener("click", function () {
        Hub.openQuizOverlay(stageEl, { title: "📚 ホシモン学習特訓！正解で全員EXP+35＆カプセル+2！" }, function (res) {
          if (res && res.ok) {
            var evNames = [];
            data.party.forEach(function (u) {
              var ev = gainExpAndEvolve(u, 35);
              if (ev.evolvedTo) evNames.push(ev.evolvedTo.name);
            });
            data.capsules = Math.min(30, (data.capsules || 0) + 2);
            saveData();
            notice = "⭕ 特訓大成功！全パーティEXP+35＆ほしカプセル+2！" + (evNames.length ? " ✨進化：" + evNames.join("・") : "");
          } else {
            notice = "惜しい！もう一度特訓クイズに挑戦して経験値を貯めよう！";
          }
          render();
        });
      });
      var hlBtn = stageEl.querySelector("#v17-hm-heal");
      if (hlBtn) hlBtn.addEventListener("click", function () { healAllParty(); notice = "🏥 パーティ全員のHPとPPを全回復しました！"; render(); });
      stageEl.querySelectorAll("[data-hm-box]").forEach(function (b) {
        b.addEventListener("click", function () {
          var bi = Number(b.getAttribute("data-hm-box"));
          if (!data.box[bi]) return;
          var tmp = data.party[data.party.length - 1];
          data.party[data.party.length - 1] = data.box[bi];
          data.box[bi] = tmp;
          saveData(); Hub.playSE("cursor");
          notice = "🔄 パーティを入れ替えました！";
          render();
        });
      });
      var runB = stageEl.querySelector("#v17-hm-run");
      if (runB) runB.addEventListener("click", function () { btl = null; Hub.playSE("cursor"); render(); });
      stageEl.querySelectorAll("[data-hm-mv]").forEach(function (b) {
        b.addEventListener("click", function () { executePlayerMove(btl, Number(b.getAttribute("data-hm-mv"))); render(); });
      });
      stageEl.querySelectorAll("[data-hm-sw]").forEach(function (b) {
        b.addEventListener("click", function () { btl.activeIdx = Number(b.getAttribute("data-hm-sw")); btl.msg = "🔄 " + data.party[btl.activeIdx].name + "を繰り出した！"; render(); });
      });
      var capB = stageEl.querySelector("#v17-hm-cap");
      if (capB) capB.addEventListener("click", function () {
        var r = tryCapture(btl.enemies[btl.enemyIdx], false);
        btl.msg = r.msg;
        if (r.caught) { btl.ended = true; btl.won = true; }
        render();
      });
      var capQB = stageEl.querySelector("#v17-hm-capq");
      if (capQB) capQB.addEventListener("click", function () {
        Hub.openQuizOverlay(stageEl, { title: "🔮 捕獲クイズブースト！正解で捕獲率+35%UP！" }, function (res) {
          var r = tryCapture(btl.enemies[btl.enemyIdx], !!(res && res.ok));
          btl.msg = r.msg;
          if (r.caught) { btl.ended = true; btl.won = true; }
          render();
        });
      });
    }

    Hub.setCleanup(function () { btl = null; });
    render();
  }

  Hub.registerTitle("hoshimon_league", {
    cat: "monster",
    icon: "🐾",
    name: "ホシモン・リーグ",
    badge: "育成＆8道場",
    desc: "6属性相性＆4技PPバトル・弱らせて捕獲・進化・全24種図鑑・8つの知識道場＆チャンピオン制覇！",
    render: renderHoshimonGame
  });

  SL.V17Hoshimon = {
    _ver: 2,
    TYPES: TYPES,
    MOVES: MOVES,
    WILD_AREAS: WILD_AREAS,
    SPECIES: SPECIES,
    DOJOS: DOJOS,
    CHAMPION: CHAMPION,
    typeMult: typeMult,
    getData: function () { return loadData(); },
    createUnit: createUnit,
    healAllParty: healAllParty,
    gainExpAndEvolve: gainExpAndEvolve,
    calcMoveDamage: calcMoveDamage,
    calcCaptureChance: calcCaptureChance,
    tryCapture: tryCapture,
    startWildBattle: startWildBattle,
    startDojoBattle: startDojoBattle,
    executePlayerMove: executePlayerMove
  };
})();
/* V17_HOSHIMON_LEAGUE_END */
