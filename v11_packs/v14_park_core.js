/* V14_PARK_CORE_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14StudyPark && SL.V14StudyPark._ver === 1) return;

  var STORE_KEY = "sl_v14_study_park_v1";
  var STYLE_ID = "v14-study-park-style";
  var BTN_ID = "v14-study-park-btn";
  var MODAL_ID = "v14-study-park-modal";

  // 曜日別ごほうびデー（0=日..6=土）
  var DAY_BONUSES = [
    { day: 0, title: "日曜：パーク経験値2倍デー", expMult: 2, ptMult: 1.0 },
    { day: 1, title: "月曜：スライドパズルごほうびデー", expMult: 1, ptMult: 1.2, game: "slide" },
    { day: 2, title: "火曜：記憶の星めぐりごほうびデー", expMult: 1, ptMult: 1.2, game: "memory" },
    { day: 3, title: "水曜：ライトアウトごほうびデー", expMult: 1, ptMult: 1.2, game: "lights" },
    { day: 4, title: "木曜：カラー推理ごほうびデー", expMult: 1, ptMult: 1.2, game: "code" },
    { day: 5, title: "金曜：星音メモリー＆数理デー", expMult: 1, ptMult: 1.2, game: "simon" },
    { day: 6, title: "土曜：お庭づくり＆全種目+10%デー", expMult: 1.5, ptMult: 1.1 }
  ];

  // 12ヶ月季節イベント
  var SEASON_EVENTS = [
    { m: 1, name: "初星の学びフェスタ", icon: "🎍" },
    { m: 2, name: "星霜の知恵カーニバル", icon: "❄️" },
    { m: 3, name: "旅立ちの星座祭", icon: "🌸" },
    { m: 4, name: "桜舞う星見パーク", icon: "🌺" },
    { m: 5, name: "新緑の探究グランプリ", icon: "🌿" },
    { m: 6, name: "雨音と虹のクリスタル広場", icon: "🌈" },
    { m: 7, name: "七夕・銀河の星祭", icon: "🎋" },
    { m: 8, name: "真夏の流星観察フェス", icon: "🎆" },
    { m: 9, name: "星月夜のハーベスト祭", icon: "🌕" },
    { m: 10, name: "星影オータム・ナイト", icon: "🎃" },
    { m: 11, name: "深秋の大図書館フェア", icon: "🍁" },
    { m: 12, name: "聖夜グランド・スター祭", icon: "🎄" }
  ];

  var PARK_AREAS = [
    { no: 1, minLv: 1, name: "エリア1：星見の広場" },
    { no: 2, minLv: 4, name: "エリア2：ひらめき回廊" },
    { no: 3, minLv: 8, name: "エリア3：星樹の庭園" },
    { no: 4, minLv: 13, name: "エリア4：銀河の天文台" },
    { no: 5, minLv: 18, name: "エリア5：星王の天蓋" }
  ];

  var PARK_THEMES = [
    { id: "star_navy", name: "星空の夜空テーマ", cost: 0, bg: "linear-gradient(145deg,#0f172a,#1e293b)" },
    { id: "forest_mint", name: "新緑の星森テーマ", cost: 300, bg: "linear-gradient(145deg,#064e3b,#065f46)" },
    { id: "sakura_sky", name: "春風の桜星テーマ", cost: 500, bg: "linear-gradient(145deg,#4a044e,#831843)" },
    { id: "ocean_blue", name: "深海プラネタリウム", cost: 700, bg: "linear-gradient(145deg,#082f49,#155e75)" },
    { id: "amber_lib", name: "黄金の大図書館", cost: 900, bg: "linear-gradient(145deg,#451a03,#78350f)" },
    { id: "aurora_glow", name: "極光オーロラ広場", cost: 1200, bg: "linear-gradient(145deg,#0f172a,#115e59)" },
    { id: "nebula_dream", name: "星雲ドリームテーマ", cost: 1600, bg: "linear-gradient(145deg,#2e1065,#4c1d95)" },
    { id: "sunset_hill", name: "夕焼けの星見丘", cost: 2000, bg: "linear-gradient(145deg,#7c2d12,#9a3412)" },
    { id: "lunar_silver", name: "白銀の満月庭園", cost: 2500, bg: "linear-gradient(145deg,#1e293b,#475569)" },
    { id: "crystal_ice", name: "氷晶の星座ドーム", cost: 3200, bg: "linear-gradient(145deg,#172554,#1d4ed8)" },
    { id: "rainbow_neb", name: "虹色スターリウム", cost: 4000, bg: "linear-gradient(145deg,#312e81,#0f766e)" },
    { id: "star_king", name: "星王の天蓋・極", cost: 5500, bg: "linear-gradient(145deg,#1e1b4b,#713f12)", minLv: 10 }
  ];

  // 100の健全なチャレンジ実績（10分野×各10段階＝100種）
  function build100Achievements() {
    var list = [], idNo = 1;
    var defs = [
      { cat: "スライドパズル", key: "slideClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "スライドクリア" },
      { cat: "記憶の星めぐり", key: "memoryClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "ペアマッチ達成" },
      { cat: "ライトアウト", key: "lightsClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "全消灯クリア" },
      { cat: "カラー推理", key: "codeClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "推理成功" },
      { cat: "星音メモリー", key: "simonBest", unit: "連鎖", targets: [3, 5, 7, 9, 11, 13, 15, 18, 22, 26], label: "記憶記録" },
      { cat: "メイク10数理", key: "mathClears", unit: "問", targets: [1, 5, 12, 25, 50, 90, 150, 230, 350, 500], label: "数理パズル正解" },
      { cat: "星のお庭づくり", key: "gardenItems", unit: "個", targets: [1, 3, 6, 10, 15, 20, 24, 32, 42, 60], label: "お庭デコ設置" },
      { cat: "デイリー挑戦", key: "dailyClears", unit: "日", targets: [1, 3, 7, 14, 30, 60, 100, 180, 270, 365], label: "デイリー達成" },
      { cat: "累計スター", key: "totalEarned", unit: "pt", targets: [150, 600, 1800, 5000, 12000, 30000, 70000, 150000, 300000, 500000], label: "累計獲得スター" },
      { cat: "探究ノート提出", key: "noteCount", unit: "回", targets: [1, 3, 7, 15, 30, 60, 100, 180, 300, 500], label: "探究ノート提出" }
    ];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      for (var t = 0; t < d.targets.length; t++) {
        list.push({
          id: "pach_" + ("000" + idNo).slice(-3),
          no: idNo,
          cat: d.cat,
          key: d.key,
          target: d.targets[t],
          reward: 25 + t * 35,
          name: d.label + " " + d.targets[t] + d.unit
        });
        idNo++;
      }
    }
    return list;
  }
  var ACHIEVEMENTS_100 = build100Achievements();

  function defaultParkData() {
    return {
      points: 0,
      parkExp: 0,
      gifts: { hintTicket: 1, starSeed: 1, goldenBadge: 0 },
      stats: {
        slideClears: 0, memoryClears: 0, lightsClears: 0, codeClears: 0,
        simonBest: 0, mathClears: 0, gardenItems: 0, dailyClears: 0,
        totalEarned: 0, noteCount: 0, bestNoteRank: 0, dailyBestScore: 0, dailyLastDate: "",
        clearedGames: {}
      },
      garden: new Array(24).fill(""),
      ownedDecos: { "🌱": true, "🌸": true, "⭐": true },
      unlockedAch: {},
      ownedThemes: { star_navy: true },
      activeTheme: "star_navy",
      seasonVisited: {}
    };
  }

  var parkData = defaultParkData();

  function loadParkData() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v14StudyPark && typeof st.v14StudyPark === "object") {
        parkData = Object.assign(defaultParkData(), st.v14StudyPark);
        parkData.gifts = Object.assign(defaultParkData().gifts, st.v14StudyPark.gifts || {});
        parkData.stats = Object.assign(defaultParkData().stats, st.v14StudyPark.stats || {});
        parkData.stats.clearedGames = Object.assign({}, (st.v14StudyPark.stats && st.v14StudyPark.stats.clearedGames) || {});
        if (!Array.isArray(parkData.garden) || parkData.garden.length !== 24) parkData.garden = new Array(24).fill("");
        return parkData;
      }
    } catch (_) {}
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          parkData = Object.assign(defaultParkData(), parsed);
          parkData.gifts = Object.assign(defaultParkData().gifts, parsed.gifts || {});
          parkData.stats = Object.assign(defaultParkData().stats, parsed.stats || {});
          parkData.stats.clearedGames = Object.assign({}, (parsed.stats && parsed.stats.clearedGames) || {});
          if (!Array.isArray(parkData.garden) || parkData.garden.length !== 24) parkData.garden = new Array(24).fill("");
        }
      }
    } catch (_) {}
    return parkData;
  }

  function saveParkData() {
    // 家庭学習の個人情報・内容・根拠は一切ここへ保存しない
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) {
        st.v14StudyPark = JSON.parse(JSON.stringify(parkData));
        if (SL.State.markDirty) SL.State.markDirty();
      }
    } catch (_) {}
    try { if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(parkData)); } catch (_) {}
  }

  function getParkLevel() {
    var exp = Math.max(0, Number(parkData.parkExp) || 0);
    var lv = 1, need = 0;
    for (var i = 2; i <= 20; i++) {
      need += Math.round(100 * Math.pow(i - 1, 1.3));
      if (exp >= need) lv = i; else break;
    }
    return lv;
  }

  function getCurrentArea() {
    var lv = getParkLevel(), area = PARK_AREAS[0];
    for (var i = 0; i < PARK_AREAS.length; i++) if (lv >= PARK_AREAS[i].minLv) area = PARK_AREAS[i];
    return area;
  }

  function getTodayBonus() { return DAY_BONUSES[new Date().getDay()] || DAY_BONUSES[0]; }
  function getSeasonEvent() { return SEASON_EVENTS[new Date().getMonth()] || SEASON_EVENTS[0]; }
  function playSE(name) { try { if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name); } catch (_) {} }

  function checkAchievements() {
    var newly = [];
    for (var i = 0; i < ACHIEVEMENTS_100.length; i++) {
      var a = ACHIEVEMENTS_100[i];
      if (parkData.unlockedAch[a.id]) continue;
      if (Number(parkData.stats[a.key] || 0) >= a.target) {
        parkData.unlockedAch[a.id] = Date.now();
        parkData.points += a.reward;
        newly.push(a);
      }
    }
    if (newly.length) saveParkData();
    return newly;
  }

  function addPoints(delta, opts) {
    var o = opts || {};
    var bonus = getTodayBonus();
    var mult = (o.gameId && bonus.game === o.gameId) ? bonus.ptMult : (bonus.game ? 1.0 : bonus.ptMult);
    var synPtMult = (o.fromGame && SL.StudySynergy && SL.StudySynergy.getParkPtMult) ? SL.StudySynergy.getParkPtMult() : 1;
    var synExpMult = (SL.StudySynergy && SL.StudySynergy.getParkExpMult) ? SL.StudySynergy.getParkExpMult() : 1;
    var d = Math.round((Number(delta) || 0) * (o.fromGame ? (mult * synPtMult) : 1));
    parkData.points = Math.max(0, parkData.points + d);
    if (d > 0) parkData.stats.totalEarned = (parkData.stats.totalEarned || 0) + d;
    if (o.exp && o.exp > 0) parkData.parkExp = (parkData.parkExp || 0) + Math.round(o.exp * (bonus.expMult || 1) * synExpMult);
    var trackGameId = o.gameId || (o.statKey === "dailyClears" ? "daily" : (o.statKey === "gardenItems" ? "garden" : ""));
    if (trackGameId) {
      parkData.stats.clearedGames = parkData.stats.clearedGames || {};
      parkData.stats.clearedGames[trackGameId] = (parkData.stats.clearedGames[trackGameId] || 0) + 1;
    }
    if (o.statKey) {
      if (o.statMode === "max") parkData.stats[o.statKey] = Math.max(Number(parkData.stats[o.statKey] || 0), Number(o.statVal || 0));
      else parkData.stats[o.statKey] = (parkData.stats[o.statKey] || 0) + (o.statInc || 1);
    }
    var newly = checkAchievements();
    saveParkData();
    refreshHeader();
    return { points: parkData.points, actualDelta: d, newly: newly };
  }

  function spendPoints(cost) {
    var c = Math.max(0, Math.round(Number(cost) || 0));
    if (c <= 0) return true;
    if (parkData.points < c) return false;
    parkData.points -= c;
    saveParkData();
    refreshHeader();
    return true;
  }

  function addGifts(gObj) {
    if (!gObj) return;
    Object.keys(gObj).forEach(function (k) {
      var v = Math.round(Number(gObj[k]) || 0);
      if (v > 0) parkData.gifts[k] = (parkData.gifts[k] || 0) + v;
    });
    saveParkData();
  }

  function consumeGift(key) {
    if ((parkData.gifts[key] || 0) <= 0) return false;
    parkData.gifts[key]--;
    saveParkData();
    refreshHeader();
    return true;
  }

  var STUDY_EXCLUSIVE_PRIZES = [
    { id: "study_ex_1", kind: "study_key", itemName: "まなびの灯火", name: "🔑 結界秘宝：まなびの灯火", desc: "青の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ1,200Gどれでも入手可）", cost: 180 },
    { id: "study_ex_2", kind: "study_key", itemName: "思考の羅針盤", name: "🔑 結界秘宝：思考の羅針盤", desc: "緑の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ2,400Gどれでも入手可）", cost: 360 },
    { id: "study_ex_3", kind: "study_key", itemName: "実践の星印", name: "🔑 結界秘宝：実践の星印", desc: "黄の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ4,200Gどれでも入手可）", cost: 580 },
    { id: "study_ex_4", kind: "study_key", itemName: "統合の星冠", name: "🔑 結界秘宝：統合の星冠", desc: "魔王ゼノ結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ9,000Gどれでも入手可）", cost: 900 },
    { id: "study_ex_5", kind: "study_key", itemName: "蒼穹の真理鍵", name: "🔑 結界秘宝：蒼穹の真理鍵", desc: "S10・S13ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ24,000Gどれでも入手可）", cost: 1350 },
    { id: "study_ex_6", kind: "study_key", itemName: "星界の極光石", name: "🔑 結界秘宝：星界の極光石", desc: "S16・S18ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ120,000Gどれでも入手可）", cost: 2000 },
    { id: "study_ex_7", kind: "study_key", itemName: "創星の天啓書", name: "🔑 結界秘宝：創星の天啓書", desc: "S20真ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ320,000Gどれでも入手可）", cost: 2800 },
    { id: "metal_bell", kind: "item", itemName: "メタル封じのすず", name: "🔔 メタル封じのすず", desc: "メタル系モンスターの逃走を完全阻止＆装甲を弱める！", cost: 80 },
    { id: "metal_sand", kind: "item", itemName: "銀砕きの星砂", name: "✨ 銀砕きの星砂", desc: "メタル系に6〜10の確定貫通ダメージを与える星砂！", cost: 110 },
    { id: "metal_sword", kind: "item", itemName: "メタルキラーの剣", name: "⚔ メタルキラーの剣", desc: "攻+36。メタル系に確実ヒット＆会心率35%の対メタル武器！", cost: 420 },
    { id: "metal_spear", kind: "item", itemName: "星銀の穿槍", name: "🔱 星銀の穿槍", desc: "攻+54。メタル系に55%で会心貫通を放つ上位対メタル武器！", cost: 750 }
  ];
  function hasGameItem(name) {
    try {
      var st = SL.State && SL.State.get && SL.State.get();
      if (!st || !Array.isArray(st.items)) return false;
      return st.items.some(function (it) { return it && it.name === name && (it.qty || 0) > 0; });
    } catch (_) { return false; }
  }
  function buildPrizeCatalog() {
    var prizes = STUDY_EXCLUSIVE_PRIZES.slice().concat([
      { id: "gold_500", kind: "gold", name: "冒険資金 500G", desc: "ゲーム本編の所持金が500G増える", cost: 160, amount: 500 },
      { id: "gold_2500", kind: "gold", name: "冒険資金 2,500G", desc: "ゲーム本編の所持金が2,500G増える", cost: 720, amount: 2500 },
      { id: "gold_10000", kind: "gold", name: "冒険資金 10,000G", desc: "ゲーム本編の所持金が10,000G増える（後半装備向け）", cost: 2600, amount: 10000 }
    ]);
    try {
      var defs = SL.State && SL.State.ITEM_DEFS ? SL.State.ITEM_DEFS : null;
      if (defs) {
        var keys = Object.keys(defs), added = 0;
        for (var i = 0; i < keys.length && added < 14; i++) {
          var nm = keys[i], d = defs[nm];
          if (!d || d.type === "key" || /オーブ|証/.test(nm)) continue;
          var base = Number(d.price || d.buy || 0);
          var cost = base > 0 ? Math.max(60, Math.round(base * 0.4)) : (d.type === "elixir_all" ? 380 : 150);
          prizes.push({ id: "item_" + i, kind: "item", itemName: nm, name: nm, desc: d.desc || "冒険で役立つアイテム", cost: cost });
          added++;
        }
      }
    } catch (_) {}
    if (prizes.length <= 2) {
      prizes.push(
        { id: "item_herb", kind: "item", itemName: "特上かいふく草", desc: "HPを大きく回復する", cost: 140 },
        { id: "item_elixir", kind: "item", itemName: "星のしずく", desc: "パーティを癒やす秘薬", cost: 360 }
      );
    }
    return prizes;
  }

  function exchangePrize(prize) {
    if (!prize) return { ok: false, msg: "景品が選ばれていません。" };
    if (prize.kind === "theme") {
      if (parkData.ownedThemes[prize.id]) {
        parkData.activeTheme = prize.id; saveParkData(); applyActiveTheme();
        return { ok: true, msg: "テーマを『" + prize.name + "』に変更しました！" };
      }
      if (prize.minLv && getParkLevel() < prize.minLv) return { ok: false, msg: "パークLv." + prize.minLv + "以上で解放されます。" };
      if (!spendPoints(prize.cost)) return { ok: false, msg: "スターポイントが足りません（ミニゲーム・島・家庭学習で貯めよう！）。" };
      parkData.ownedThemes[prize.id] = true; parkData.activeTheme = prize.id; saveParkData(); applyActiveTheme();
      playSE("fanfare");
      return { ok: true, msg: "『" + prize.name + "』を獲得して適用しました！" };
    }
    if (prize.kind === "study_key" && hasGameItem(prize.itemName || prize.name)) {
      return { ok: false, msg: "『" + (prize.itemName || prize.name) + "』はすでに所持しています！" };
    }
    if (!spendPoints(prize.cost)) return { ok: false, msg: "スターポイントが足りません（ミニゲーム・実績・家庭学習で貯めるか、ショップでG購入できます）。" };
    try {
      if (prize.kind === "gold") {
        if (SL.State && typeof SL.State.addGold === "function") SL.State.addGold(prize.amount);
        else if (SL.State && typeof SL.State.get === "function") { var st = SL.State.get(); if (st) st.gold = (st.gold || 0) + prize.amount; }
      } else if (prize.kind === "item" || prize.kind === "study_key") {
        if (SL.State && typeof SL.State.addItem === "function") SL.State.addItem(prize.itemName || prize.name, 1);
      }
      if (SL.State && SL.State.markDirty) SL.State.markDirty();
      if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
    } catch (_) {}
    playSE("fanfare");
    return { ok: true, msg: "『" + prize.name + "』と交換しました！" };
  }

  var registeredGames = {};
  function registerGame(id, def) { registeredGames[id] = def; }

  var modalEl = null, currentTab = "note", currentGameId = "slide";
  var lastMetrics = null, lastAttachment = null, lastNoticeResult = null, noteSubmitMode = "attach", parkCatFilter = "all", parkSearchKw = "", parkOnlyUncleared = false;
  var HOME_STUDY_PREFS_KEY = "sl_v14_home_study_select_prefs_v1";
  var profileCache = { grade: "", school: "", cls: "", num: "", name: "", elemSchool: "", jrHighSchool: "", _manualSubject: false, _manualGrade: false, _prefsLoaded: false };
  var noteDraft = { subject: "", body: "", reflection: "", mins: "30", tags: [] };

  function loadHomeStudyPrefs() {
    if (profileCache._prefsLoaded) return;
    profileCache._prefsLoaded = true;
    try {
      if (typeof localStorage === "undefined") return;
      var raw = localStorage.getItem(HOME_STUDY_PREFS_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== "object") return;
      if (Object.prototype.hasOwnProperty.call(obj, "grade")) { profileCache.grade = String(obj.grade || ""); profileCache._hasSavedGrade = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "cls")) { profileCache.cls = String(obj.cls || ""); profileCache._hasSavedCls = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "num")) { profileCache.num = String(obj.num || ""); profileCache._hasSavedNum = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "name")) profileCache.name = String(obj.name || "");
      if (Object.prototype.hasOwnProperty.call(obj, "school")) profileCache.school = String(obj.school || "");
      if (Object.prototype.hasOwnProperty.call(obj, "mins")) { noteDraft.mins = String(obj.mins == null ? "" : obj.mins); profileCache._hasSavedMins = true; }
      if (obj.submitMode === "attach" || obj.submitMode === "text" || obj.submitMode === "both") noteSubmitMode = obj.submitMode;
    } catch (_) {}
    // 「教科」は毎回空欄にしてユーザーに選択してもらう
    noteDraft.subject = "";
    profileCache._manualSubject = false;
  }

  function saveHomeStudyPrefs() {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(HOME_STUDY_PREFS_KEY, JSON.stringify({
        grade: profileCache.grade,
        cls: profileCache.cls,
        num: profileCache.num,
        name: profileCache.name,
        school: profileCache.school,
        mins: noteDraft.mins,
        submitMode: noteSubmitMode
      }));
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + BTN_ID + "{position:fixed;bottom:14px;right:14px;z-index:2147480500;padding:8px 14px;border-radius:999px;" +
      "border:2px solid #38bdf8;background:linear-gradient(135deg,#0f172a,#1d4ed8);color:#fef08a;font-weight:700;" +
      "font-size:13px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.45);display:flex;align-items:center;gap:6px;}" +
      "#" + BTN_ID + ":hover{transform:translateY(-1px);filter:brightness(1.1);}" +
      "#" + BTN_ID + ":not(.v14-battle-hidden){display:inline-flex!important;align-items:center;gap:6px;}" +
      "#" + BTN_ID + ".v14-locked{opacity:.42;pointer-events:none;}" +
      "#" + BTN_ID + ".v14-battle-hidden{display:none!important;}" +
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147481500;background:rgba(2,6,23,.84);display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;}" +
      "#" + MODAL_ID + ".open{display:flex;}" +
      ".v14-pk-box{width:min(980px,98vw);max-height:94vh;display:flex;flex-direction:column;border-radius:16px;border:2px solid #38bdf8;color:#f8fafc;overflow:hidden;box-shadow:0 16px 50px rgba(0,0,0,.65);font-family:system-ui,-apple-system,sans-serif;}" +
      ".v14-pk-head{padding:10px 14px;background:rgba(15,23,42,.92);border-bottom:1px solid rgba(56,189,248,.35);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}" +
      ".v14-pk-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:rgba(15,23,42,.75);border-bottom:1px solid rgba(148,163,184,.25);}" +
      ".v14-pk-tab{padding:6px 12px;border-radius:8px;border:1px solid rgba(148,163,184,.4);background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12.5px;font-weight:700;}" +
      ".v14-pk-tab.active{background:linear-gradient(135deg,#0284c7,#38bdf8);color:#0f172a;border-color:#bae6fd;}" +
      ".v14-pk-body{padding:12px 14px;overflow-y:auto;flex:1;}" +
      ".v14-pk-card{background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.28);border-radius:12px;padding:12px;margin-bottom:10px;}" +
      ".v14-pk-btn{padding:7px 12px;border-radius:8px;border:1px solid #38bdf8;background:linear-gradient(135deg,#0369a1,#0284c7);color:#fff;font-weight:700;cursor:pointer;font-size:13px;}" +
      ".v14-pk-btn:disabled{opacity:.45;cursor:not-allowed;}" +
      ".v14-pk-btn.sec{background:#1e293b;border-color:#64748b;color:#e2e8f0;}" +
      ".v14-pk-input,.v14-pk-select,.v14-pk-textarea{width:100%;box-sizing:border-box;padding:7px 9px;border-radius:7px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:13px;}" +
      ".v14-pk-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;}" +
      ".v14-pk-grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;}" +
      ".v14-pk-pill{display:inline-block;padding:3px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(56,189,248,.18);color:#bae6fd;border:1px solid rgba(56,189,248,.45);}" +
      ".v14-pk-bar-bg{height:8px;border-radius:99px;background:#334155;overflow:hidden;margin-top:4px;}" +
      ".v14-pk-bar-fg{height:100%;background:linear-gradient(90deg,#38bdf8,#4ade80);}" +
      ".v14-pk-ev-box{background:rgba(30,58,138,.42);border:2px solid #60a5fa;border-radius:12px;padding:12px;margin-top:10px;}" +
      ".v14-pk-adv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-top:10px;}" +
      ".v14-pk-adv1{padding:9px 11px;border-radius:9px;background:rgba(250,204,21,.15);border:1px solid rgba(250,204,21,.5);font-size:12.5px;color:#fef9c3;line-height:1.5;}" +
      ".v14-pk-adv2{padding:9px 11px;border-radius:9px;background:rgba(74,222,128,.15);border:1px solid rgba(74,222,128,.5);font-size:12.5px;color:#dcfce7;line-height:1.5;}" +
      ".v14-pk-game-nav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}" +
      ".v18-hs-wrap{background:linear-gradient(180deg,#162544,#0f1b33);border:2px solid #60a5fa;border-radius:14px;padding:16px;margin-bottom:12px;color:#f8fafc;}" +
      ".v18-hs-step{background:rgba(30,41,59,.88);border:1.5px solid rgba(125,211,252,.45);border-radius:12px;padding:14px;margin-bottom:12px;}" +
      ".v18-hs-step-title{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;color:#fef08a;margin-bottom:10px;}" +
      ".v18-hs-step-badge{display:inline-flex;align-items:center;justify-content:center;padding:2px 9px;border-radius:999px;background:#0284c7;color:#fff;font-size:11.5px;font-weight:900;}" +
      ".v18-hs-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;}" +
      ".v18-hs-mode-btn{padding:11px 12px;border-radius:10px;border:2px solid #475569;background:#1e293b;color:#e2e8f0;font-size:13.5px;font-weight:800;cursor:pointer;text-align:left;line-height:1.35;transition:all .15s;}" +
      ".v18-hs-mode-btn small{display:block;font-size:11.5px;font-weight:600;color:#cbd5e1;margin-top:2px;}" +
      ".v18-hs-mode-btn.active{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#fde047;color:#fff;box-shadow:0 0 0 2px rgba(250,204,21,.32);}" +
      ".v18-hs-mode-btn.active small{color:#e0f2fe;}" +
      ".v18-hs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;}" +
      ".v18-hs-lbl{display:block;font-size:12.5px;font-weight:800;color:#bae6fd;margin-bottom:4px;}" +
      ".v18-hs-field{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:14.5px;font-weight:600;min-height:42px;}" +
      ".v18-hs-field:focus{border-color:#0284c7;outline:none;box-shadow:0 0 0 3px rgba(56,189,248,.35);}" +
      ".v18-hs-textarea{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:10px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:15px;line-height:1.6;resize:vertical;}" +
      ".v18-hs-textarea:focus{border-color:#0284c7;outline:none;box-shadow:0 0 0 3px rgba(56,189,248,.35);}" +
      ".v18-hs-drop{padding:12px;border-radius:10px;border:2px dashed #38bdf8;background:rgba(14,165,233,.14);}" +
      ".v18-hs-auto-box{margin-top:8px;padding:9px 11px;border-radius:9px;background:rgba(20,83,45,.62);border:1.5px solid #4ade80;color:#dcfce7;font-size:12.5px;line-height:1.55;}" +
      ".v18-hs-submit-btn{padding:12px 22px;border-radius:10px;border:2px solid #fde047;background:linear-gradient(135deg,#0284c7,#16a34a);color:#fff;font-size:15.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35);}" +
      ".v18-hs-submit-btn:hover{filter:brightness(1.08);}" +
      ".v18-hs-wrap{font-size:16px !important;line-height:1.6;}" +
      ".v18-hs-step{padding:16px 18px !important;}" +
      ".v18-hs-step-title{font-size:18px !important;margin-bottom:12px !important;}" +
      ".v18-hs-step-badge{font-size:13.5px !important;padding:3px 11px !important;}" +
      ".v18-hs-mode-btn{font-size:16px !important;padding:13px 14px !important;}" +
      ".v18-hs-mode-btn small{font-size:13.5px !important;margin-top:4px !important;}" +
      ".v18-hs-basic-row{display:grid;grid-template-columns:1.15fr 0.8fr 0.85fr 0.8fr 1.15fr 1.45fr;gap:10px;align-items:end;}" +
      "@media (max-width:860px){.v18-hs-basic-row{grid-template-columns:repeat(2,minmax(0,1fr));}}" +
      ".v18-hs-lbl{font-size:15px !important;margin-bottom:5px !important;}" +
      ".v18-hs-field{font-size:16px !important;min-height:46px !important;padding:9px 11px !important;}" +
      ".v18-hs-textarea{font-size:16.5px !important;line-height:1.65 !important;}" +
      ".v18-hs-auto-box{font-size:15px !important;padding:11px 13px !important;}" +
      ".v18-hs-submit-btn{font-size:18px !important;padding:14px 26px !important;}" +
      "#v14-n-imgstat,#v14-n-charstat,#v14-n-rstat,#v14-n-msg{font-size:15px !important;}" +
      "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{font-size:15.5px !important;}" +
      "#v14-p74-eval-popup .v18-p38-ribbon,#v14-p75-inline-result-wrap .v18-p38-ribbon{font-size:15.5px !important;}" +
      "#v14-p74-eval-popup .v18-p38-action-grid,#v14-p75-inline-result-wrap .v18-p38-action-grid{font-size:16px !important;line-height:1.65 !important;}" +
      "#v14-p74-eval-popup .v18-p38-teacher-bar,#v14-p75-inline-result-wrap .v18-p38-teacher-bar{font-size:15px !important;}";
    (document.head || document.documentElement || document.body).appendChild(st);
  }

  function applyActiveTheme() {
    if (!modalEl) return;
    var box = modalEl.querySelector(".v14-pk-box");
    if (!box) return;
    var th = PARK_THEMES.find(function (x) { return x.id === parkData.activeTheme; }) || PARK_THEMES[0];
    box.style.background = th.bg;
  }

  function refreshHeader() {
    if (!modalEl) return;
    var ptEl = modalEl.querySelector("#v14-pk-hdr-pt");
    var lvEl = modalEl.querySelector("#v14-pk-hdr-lv");
    if (ptEl) ptEl.textContent = "⭐ " + parkData.points.toLocaleString() + " pt";
    if (lvEl) lvEl.textContent = "パーク Lv." + getParkLevel() + " (" + getCurrentArea().name + ")";
  }

  function renderNoteTab(container) {
    loadHomeStudyPrefs();
    var iq = SL.V14StudyInquiry100;
    var defaultGrade = profileCache._hasSavedGrade ? profileCache.grade : (profileCache.grade || (iq ? iq.gradeNumToLabel(iq.parseGradeNum("")) : "小5"));
    var connected = iq && iq.isSheetConnected();
    var giftNames = { hintTicket: "ひらめきヒント券", starSeed: "星のお庭のたね", goldenBadge: "星王のあかし" };
    var defaultSubjList = ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
    var baseSubjects = (iq && iq.SUBJECTS) ? iq.SUBJECTS.slice() : defaultSubjList.slice();
    if (baseSubjects.indexOf("複数教科") < 0) baseSubjects.push("複数教科");
    var subjects = baseSubjects;
    var curSubj = (noteDraft.subject && subjects.indexOf(noteDraft.subject) >= 0) ? noteDraft.subject : "";

    var gradeList = ["小1", "小2", "小3", "小4", "小5", "小6", "中1", "中2", "中3"];
    var gradeOpts = gradeList.map(function (g) {
      return '<option value="' + g + '"' + (g === defaultGrade ? " selected" : "") + '>' + g + '</option>';
    });
    gradeOpts.push('<option value=""' + (defaultGrade === "" ? " selected" : "") + '></option>');

    var classOpts = [];
    for (var ci = 1; ci <= 12; ci++) {
      var cl = ci + "組";
      classOpts.push('<option value="' + cl + '"' + (profileCache.cls === cl ? " selected" : "") + '>' + cl + '</option>');
    }
    classOpts.push('<option value=""' + (!profileCache.cls ? " selected" : "") + '></option>');

    var numOpts = [];
    for (var ni = 1; ni <= 45; ni++) {
      var ns = String(ni);
      numOpts.push('<option value="' + ns + '"' + (String(profileCache.num) === ns ? " selected" : "") + '>' + ns + '番</option>');
    }
    numOpts.push('<option value=""' + (!profileCache.num ? " selected" : "") + '></option>');

    var showAttach = (noteSubmitMode === "attach" || noteSubmitMode === "both");
    var showText = (noteSubmitMode === "text" || noteSubmitMode === "both");

    function buildLoadedProfileSummary(att) {
      if (!att || !att.profile) return "";
      var p = att.profile;
      var items = [];
      if (p.subject) items.push("教科：" + p.subject);
      if (p.grade) items.push("学年：" + p.grade);
      if (p.cls) items.push("クラス：" + p.cls);
      if (p.num) items.push("番号：" + p.num + "番");
      if (p.name) items.push("氏名：" + p.name);
      if (p.school) items.push("現在の学校名：" + p.school);
      if (!items.length) return "";
      return '<div class="v18-hs-auto-box">📄 <strong>添付資料から自動読み込みしました（入力済みの項目は手入力を優先）：</strong><br>' + esc(items.join(" ／ ")) + '</div>';
    }

    var html =
      '<div class="v18-hs-wrap">' +
      '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">' +
      '    <strong style="font-size:21px;color:#fef08a;">📓 家庭学習ノート</strong>' +
      '    <span class="v14-pk-pill" style="font-size:14px;padding:5px 12px;">' + (connected ? "📊 スプレッドシート保存: ON" : "🔒 スプレッドシート未接続（記録は保存しません）") + '</span>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 1</span> 提出方法を選ぶ</div>' +
      '    <div class="v18-hs-modes">' +
      '      <button type="button" id="v14-n-mode-attach" class="v18-hs-mode-btn ' + (noteSubmitMode === "attach" ? "active" : "") + '">📎 「添付資料」のみ提出（基本）<small>ノート写真・Word・PDF・テキストを添付して提出</small></button>' +
      '      <button type="button" id="v14-n-mode-text" class="v18-hs-mode-btn ' + (noteSubmitMode === "text" ? "active" : "") + '">⌨️ 「入力」のみ提出<small>カメラや資料がなくてもPC・タブレット入力で提出</small></button>' +
      '      <button type="button" id="v14-n-mode-both" class="v18-hs-mode-btn ' + (noteSubmitMode === "both" ? "active" : "") + '">📎＋⌨️ 「添付資料＋入力」を提出<small>資料添付と学習内容入力の両方をまとめて提出</small></button>' +
      '    </div>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 2</span> 基本情報（添付資料に書かれていれば自動反映・事前入力を優先）</div>' +
      '    <div class="v18-hs-basic-row">' +
      '      <div><label class="v18-hs-lbl" for="v14-n-subj">教科</label><select id="v14-n-subj" class="v18-hs-field">' +
      subjects.map(function (sb) { return '<option value="' + esc(sb) + '"' + (sb === curSubj ? " selected" : "") + '>' + esc(sb) + '</option>'; }).join("") +
      '<option value=""' + (curSubj === "" ? " selected" : "") + '></option>' +
      '      </select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-grade">学年</label><select id="v14-n-grade" class="v18-hs-field">' +
      gradeOpts.join("") +
      '      </select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-cls">クラス</label><select id="v14-n-cls" class="v18-hs-field">' + classOpts.join("") + '</select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-num">番号</label><select id="v14-n-num" class="v18-hs-field">' + numOpts.join("") + '</select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-name">氏名</label><input id="v14-n-name" class="v18-hs-field" value="' + esc(profileCache.name) + '" placeholder="例：星渡 太郎"></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-school">現在の学校名</label><input id="v14-n-school" class="v18-hs-field" value="' + esc(profileCache.school) + '" placeholder="例：〇〇中学校"></div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 3</span> ' +
      (noteSubmitMode === "attach" ? "添付資料を選ぶ" : (noteSubmitMode === "text" ? "取り組んだ家庭学習の内容を入力する" : "添付資料を選び、家庭学習の内容を入力する")) +
      '</div>' +
      (showAttach
        ? (
          '    <div class="v18-hs-drop" style="' + (showText ? 'margin-bottom:12px;' : '') + '">' +
          '      <label class="v18-hs-lbl" for="v14-n-file" style="color:#fef08a;">📎 添付資料（写真・Word .docx・Excel .xlsx・PowerPoint .pptx・テキスト・CSV・HTML・PDF）</label>' +
          '      <input type="file" id="v14-n-file" accept="image/*,.txt,.csv,.tsv,.md,.json,.html,.htm,.xml,.docx,.xlsx,.pptx,.pdf" class="v18-hs-field" style="padding:7px;">' +
          '      <div id="v14-n-imgstat" style="font-size:12.5px;color:#e0f2fe;margin-top:6px;line-height:1.5;">' +
          (lastAttachment ? ("✅ 読み込み済み：" + esc(lastAttachment.metaText)) : "資料に「教科・学年・クラス・番号・氏名・現在の学校名」が書かれていると、未入力の欄へ自動で反映します（先に手入力した項目は入力値が優先されます）。") +
          '      </div>' +
          '      <div id="v14-n-autoprof">' + buildLoadedProfileSummary(lastAttachment) + '</div>' +
          '    </div>'
        ) : "") +
      (showText
        ? (
          '    <div>' +
          '      <label class="v18-hs-lbl" for="v14-n-body" style="color:#fef08a;">⌨️ 今日取り組んだ家庭学習の内容（15文字以上）</label>' +
          '      <textarea id="v14-n-body" rows="4" class="v18-hs-textarea" placeholder="例：数学の連立方程式を8問解いた。加減法と代入法を比べると、係数が1のときは代入法の方が速く解けると分かった。">' + esc(noteDraft.body) + '</textarea>' +
          '      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px;font-size:13px;color:#e2e8f0;">' +
          '        <span>⏱ 学習時間：</span>' +
          '        <select id="v14-n-mins" class="v18-hs-field" style="width:auto;min-height:34px;padding:4px 10px;font-size:13px;">' +
          '          <option value="15"' + (noteDraft.mins === "15" ? " selected" : "") + '>約15分</option>' +
          '          <option value="30"' + (noteDraft.mins === "30" ? " selected" : "") + '>約30分</option>' +
          '          <option value="45"' + (noteDraft.mins === "45" ? " selected" : "") + '>約45分</option>' +
          '          <option value="60"' + (noteDraft.mins === "60" ? " selected" : "") + '>60分以上</option>' +
          '          <option value=""' + (noteDraft.mins === "" ? " selected" : "") + '></option>' +
          '        </select>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="自分の言葉で要約"' + (noteDraft.tags.indexOf("自分の言葉で要約") >= 0 ? " checked" : "") + '> 自分の言葉で要約</label>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="例・式・図で整理"' + (noteDraft.tags.indexOf("例・式・図で整理") >= 0 ? " checked" : "") + '> 例・式・図で整理</label>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="まちがい直し"' + (noteDraft.tags.indexOf("まちがい直し") >= 0 ? " checked" : "") + '> まちがい直し</label>' +
          '      </div>' +
          '      <div id="v14-n-charstat" style="font-size:12.5px;color:#bae6fd;margin-top:5px;">入力文字数：' + noteDraft.body.trim().length + '文字（15文字以上から提出できます）</div>' +
          '    </div>'
        ) : "") +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 4</span> 振り返り・次の一手</div>' +
      '    <label class="v18-hs-lbl" for="v14-n-r">添付した資料（ノート写真など）に書いてある場合は空欄のままでOK！まだ書いていないときは、1文だけ書いてみると今日の学びがぐっと頭に残るよ</label>' +
      (showAttach ? (
        '    <label style="display:flex;align-items:center;gap:6px;margin:4px 0 8px;padding:7px 10px;border-radius:8px;background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.35);font-size:12.5px;color:#e0f2fe;cursor:pointer;">' +
        '      <input type="checkbox" id="v14-n-att-refl"' + (noteDraft.attHasRefl ? ' checked' : '') + '> 📎 添付した資料（写真・ファイル）の中に「振り返り・次の一手」を書いている（資料の内容をもとに評価します）' +
        '    </label>'
      ) : '') +
      '    <textarea id="v14-n-r" rows="6" class="v18-hs-textarea" style="min-height:155px;" placeholder="資料に書いていないとき、書けそうなら1文からためしてみよう！ 例：最初は難しいと思ったけれど、図をかいて比べたら理由まで納得できた。次は別の解き方や似た問題にもチャレンジしてみたい！">' + esc(noteDraft.reflection) + '</textarea>' +
      '    <div id="v14-n-rstat" style="font-size:12.5px;color:#bae6fd;margin-top:5px;">振り返り文字数：' + noteDraft.reflection.trim().length + '文字（資料に書いてある場合は資料をもとに評価／1文あると次の勉強やテスト前の見直しがぐっとラクになるよ！）</div>' +
      '  </div>' +

      '  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
      '    <button type="button" id="v14-n-submit" class="v18-hs-submit-btn">✨ 家庭学習を提出して判定＆スターポイントをうけとる！</button>' +
      '    <span id="v14-n-msg" style="font-size:13px;font-weight:700;color:#fca5a5;"></span>' +
      '  </div>' +
      '</div>';

    function ensureP75PopupStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var old = document.getElementById("v14-p75-popup-style");
      if (old && old.getAttribute("data-ver") === "76") return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var st = document.createElement("style");
      st.id = "v14-p75-popup-style";
      st.setAttribute("data-ver", "76");
      st.textContent =
        "#v14-p74-eval-popup{position:fixed !important;inset:0 !important;z-index:2147483600 !important;background:rgba(2,6,23,.95) !important;backdrop-filter:none !important;display:flex !important;align-items:center !important;justify-content:center !important;padding:8px !important;box-sizing:border-box !important;pointer-events:auto !important;}" +
        "#v14-p74-eval-popup .v14-p75-panel{width:calc(100vw - 16px) !important;max-width:none !important;height:calc(100vh - 16px) !important;max-height:calc(100vh - 16px) !important;overflow:auto;background:#0f172a;border:1.5px solid rgba(56,189,248,.68);border-radius:14px;padding:18px 22px;box-shadow:none;contain:layout style;color:#f8fafc;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Yu Gothic','Meiryo',sans-serif;}" +
        "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{background:rgba(15,23,42,.58);border:1px solid rgba(148,163,184,.38);border-radius:12px;padding:14px 16px;margin-top:6px;}" +
        "#v14-p74-eval-popup .v14-pk-grid2,#v14-p75-inline-result-wrap .v14-pk-grid2{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:10px;}" +
        "@media (max-width:1360px){#v14-p74-eval-popup .v14-pk-grid2,#v14-p75-inline-result-wrap .v14-pk-grid2{grid-template-columns:repeat(auto-fit,minmax(290px,1fr));}}" +
        "#v14-p74-eval-popup .v14-pk-bar-bg,#v14-p75-inline-result-wrap .v14-pk-bar-bg{height:8px;background:rgba(148,163,184,.25);border-radius:999px;overflow:hidden;margin-top:6px;}" +
        "#v14-p74-eval-popup .v14-pk-bar-fg,#v14-p75-inline-result-wrap .v14-pk-bar-fg{height:100%;background:linear-gradient(90deg,#38bdf8,#34d399);border-radius:999px;}" +
        "#v14-p74-eval-popup .v14-pk-btn{cursor:pointer;border-radius:8px;border:1px solid rgba(125,211,252,.55);background:rgba(30,41,59,.92);color:#f8fafc;font-weight:700;}" +
        "#v14-p74-eval-popup .v14-pk-btn:hover{filter:brightness(1.12);}" +
        "#v14-p74-eval-popup .v14-pk-pill{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(56,189,248,.18);border:1px solid rgba(56,189,248,.4);font-size:13.5px;color:#e0f2fe;}" +
        "#v14-p74-eval-popup .v14-pk-adv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:12px;}" +
        "#v14-p74-eval-popup .v14-pk-adv1,#v14-p74-eval-popup .v14-pk-adv2{padding:12px;border-radius:10px;background:rgba(15,23,42,.75);border:1px solid rgba(148,163,184,.35);line-height:1.6;font-size:14.5px !important;}" +
        "#v14-p74-eval-popup .v18-p38-ribbon,#v14-p75-inline-result-wrap .v18-p38-ribbon{font-size:14px !important;}" +
        "#v14-p74-eval-popup .v18-p38-action-grid,#v14-p75-inline-result-wrap .v18-p38-action-grid{font-size:14.5px !important;line-height:1.6 !important;}" +
        "#v14-p74-eval-popup .v18-p38-action-grid *,#v14-p75-inline-result-wrap .v18-p38-action-grid *{font-size:max(14px,1em);}" +
        "#v14-p74-eval-popup .v18-p38-teacher-bar,#v14-p75-inline-result-wrap .v18-p38-teacher-bar{font-size:13.5px !important;}";
      document.head.appendChild(st);
    }

    function fmtP74DateTime(d) {
      var dt = d instanceof Date ? d : new Date();
      var y = dt.getFullYear();
      var mo = ("0" + (dt.getMonth() + 1)).slice(-2);
      var da = ("0" + dt.getDate()).slice(-2);
      var hh = ("0" + dt.getHours()).slice(-2);
      var mm = ("0" + dt.getMinutes()).slice(-2);
      return y + "年" + mo + "月" + da + "日 " + hh + ":" + mm;
    }

    function buildP74MetaFields(r) {
      var m = (r && r._p74Meta) || {};
      var authorParts = [];
      if (m.school) authorParts.push(m.school);
      var classTag = [m.grade || r.gradeLabel || "", m.cls || "", m.num ? (m.num + "番") : ""].filter(Boolean).join(" ");
      if (classTag) authorParts.push(classTag);
      authorParts.push(m.name ? m.name : "氏名未入力");
      var authorText = authorParts.join(" ／ ");

      var resolvedSubjRaw = (m.subject !== undefined && m.subject !== null) ? String(m.subject) : String(r.subject || "");
      var studyParts = [];
      studyParts.push("教科：" + (resolvedSubjRaw || "未選択（下のリストから選択可）"));
      if (m.submitModeLabel) studyParts.push("提出：" + m.submitModeLabel);
      if (m.studyMinutes > 0) studyParts.push("学習時間：約" + m.studyMinutes + "分");
      if (Array.isArray(m.effortTags) && m.effortTags.length) studyParts.push("工夫：" + m.effortTags.join("・"));
      if (m.attachedFileName) studyParts.push("添付：" + m.attachedFileName + (m.attachedMeta ? ("（" + m.attachedMeta + "）") : ""));
      var headLine = studyParts.join(" ／ ");
      var detailLines = [];
      if (m.bodySummary) detailLines.push("学習内容：" + m.bodySummary);
      if (m.reflSummary) detailLines.push("振り返り：" + m.reflSummary);
      var overviewText = headLine + (detailLines.length ? ("\n" + detailLines.join(" ／ ")) : "");

      var phList = getPrintHistory();
      var latestPrint = phList.length ? phList[phList.length - 1].printedAt : "";
      var effectivePrintedAt = m.printedAt || latestPrint || "未印刷（印刷時に日時が入ります）";
      return {
        createdAt: m.createdAt || fmtP74DateTime(new Date()),
        printedAt: effectivePrintedAt,
        printCount: phList.length,
        subject: resolvedSubjRaw,
        authorText: authorText,
        hasName: !!m.name,
        overviewText: overviewText
      };
    }

    var PRINT_HISTORY_KEY = "sl_v14_home_study_print_history_v1";
    function getPrintHistory() {
      try {
        if (typeof localStorage === "undefined") return [];
        var raw = localStorage.getItem(PRINT_HISTORY_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) { return []; }
    }
    function recordPrintHistory(info) {
      var o = info || {};
      var now = new Date();
      var printedAt = o.printedAt || fmtP74DateTime(now);
      var arr = getPrintHistory();
      var entry = {
        seq: arr.length + 1,
        printedAt: printedAt,
        iso: now.toISOString(),
        subject: String(o.subject || ""),
        fileName: String(o.fileName || ""),
        pageLabel: String(o.pageLabel || "1ページ"),
        mode: String(o.mode || "単票印刷")
      };
      arr.push(entry);
      if (arr.length > 500) arr = arr.slice(arr.length - 500);
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(PRINT_HISTORY_KEY, JSON.stringify(arr));
      } catch (_) {}
      refreshPrintHistoryDom(printedAt, arr.length);
      return { entry: entry, totalCount: arr.length, latestPrintedAt: printedAt };
    }
    function refreshPrintHistoryDom(latestPrintedAt, totalCount) {
      if (typeof document === "undefined") return;
      var ph = (typeof totalCount === "number") ? null : getPrintHistory();
      var cnt = (typeof totalCount === "number") ? totalCount : (ph ? ph.length : 0);
      var lastDt = latestPrintedAt || (ph && ph.length ? ph[ph.length - 1].printedAt : "未印刷（印刷時に日時が入ります）");
      var pNodes = document.querySelectorAll(".v14-p75-printed-at");
      for (var i = 0; i < pNodes.length; i++) pNodes[i].textContent = lastDt;
      var cNodes = document.querySelectorAll(".v14-p132m-print-count");
      for (var j = 0; j < cNodes.length; j++) cNodes[j].textContent = "（印刷回数：" + cnt + "回）";
      var bNodes = document.querySelectorAll("[data-v14-print-history-btn='1']");
      for (var k = 0; k < bNodes.length; k++) bNodes[k].textContent = "📋 印刷履歴（" + cnt + "回）";
    }
    function openPrintHistoryModal() {
      if (typeof document === "undefined" || !document.body) return;
      var exist = document.getElementById("v14-p132m-print-history-modal");
      if (exist && exist.parentNode) exist.parentNode.removeChild(exist);
      var sortDesc = false;
      var ov = document.createElement("div");
      ov.id = "v14-p132m-print-history-modal";
      ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(2,6,23,.84);display:flex;align-items:center;justify-content:center;padding:16px;";
      function closeHist() {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        document.removeEventListener("keydown", onEsc, true);
      }
      function onEsc(ev) {
        if (ev && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeHist(); }
      }
      document.addEventListener("keydown", onEsc, true);
      ov.addEventListener("click", function (ev) { if (ev.target === ov) closeHist(); });

      function renderHist() {
        var list = getPrintHistory();
        var total = list.length;
        var latest = total ? list[total - 1].printedAt : "未印刷";
        var view = sortDesc ? list.slice().reverse() : list.slice();
        var rowsHtml = view.length
          ? view.map(function (item, idx) {
              var no = sortDesc ? (total - idx) : (idx + 1);
              var subTxt = [item.subject, item.pageLabel, item.fileName].filter(Boolean).join(" ／ ") || "家庭学習 評価結果シート";
              return '<tr style="border-bottom:1px solid rgba(148,163,184,.25);">' +
                '<td style="padding:8px 10px;font-weight:800;color:#fef08a;white-space:nowrap;">第' + no + '回</td>' +
                '<td style="padding:8px 10px;font-weight:700;color:#f8fafc;white-space:nowrap;">' + esc(item.printedAt || "") + '</td>' +
                '<td style="padding:8px 10px;color:#bae6fd;font-size:13.5px;">' + esc(item.mode || "印刷") + '</td>' +
                '<td style="padding:8px 10px;color:#e2e8f0;font-size:13.5px;word-break:break-all;">' + esc(subTxt) + '</td>' +
              '</tr>';
            }).join("")
          : '<tr><td colspan="4" style="padding:22px;text-align:center;color:#cbd5e1;">まだ印刷履歴はありません。印刷を実行すると日時と回数が時系列で記録されます。</td></tr>';

        ov.innerHTML =
          '<div style="width:min(780px,95vw);max-height:86vh;display:flex;flex-direction:column;background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;padding:18px 20px;box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.6);">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,.35);">' +
              '<div>' +
                '<strong style="font-size:20px;color:#fef08a;">🖨️ 印刷履歴一覧（時系列）</strong>' +
                '<div style="margin-top:4px;font-size:15px;color:#bae6fd;font-weight:700;">印刷合計回数：<span style="color:#4ade80;font-size:18px;font-weight:900;">' + total + '回</span> ／ 直近の印刷日時：' + esc(latest) + '</div>' +
              '</div>' +
              '<button type="button" id="v14-p132m-hist-close-top" style="padding:8px 16px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;">✕ 閉じる</button>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 8px;gap:8px;flex-wrap:wrap;">' +
              '<span style="font-size:13.5px;color:#cbd5e1;">表示順：' + (sortDesc ? '新しい順（降順）' : '時系列順（古い順・第1回〜最新）') + '</span>' +
              '<button type="button" id="v14-p132m-hist-sort" style="padding:5px 12px;border-radius:7px;border:1px solid #38bdf8;background:#1e293b;color:#e0f2fe;font-size:13px;font-weight:700;cursor:pointer;">⇅ ' + (sortDesc ? '古い順（時系列）に切替' : '新しい順に切替') + '</button>' +
            '</div>' +
            '<div style="flex:1;overflow:auto;border:1px solid rgba(148,163,184,.3);border-radius:8px;background:rgba(15,23,42,.65);">' +
              '<table style="width:100%;border-collapse:collapse;font-size:14.5px;text-align:left;">' +
                '<thead><tr style="background:#1e293b;color:#7dd3fc;position:sticky;top:0;">' +
                  '<th style="padding:8px 10px;white-space:nowrap;">回数</th>' +
                  '<th style="padding:8px 10px;white-space:nowrap;">印刷日時</th>' +
                  '<th style="padding:8px 10px;white-space:nowrap;">種別</th>' +
                  '<th style="padding:8px 10px;">対象（教科・ページ・ファイル）</th>' +
                '</tr></thead>' +
                '<tbody>' + rowsHtml + '</tbody>' +
              '</table>' +
            '</div>' +
            '<div style="display:flex;justify-content:flex-end;margin-top:12px;">' +
              '<button type="button" id="v14-p132m-hist-close-btm" style="padding:8px 18px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;">✕ 閉じる</button>' +
            '</div>' +
          '</div>';
        var c1 = ov.querySelector("#v14-p132m-hist-close-top"); if (c1) c1.onclick = closeHist;
        var c2 = ov.querySelector("#v14-p132m-hist-close-btm"); if (c2) c2.onclick = closeHist;
        var sb = ov.querySelector("#v14-p132m-hist-sort"); if (sb) sb.onclick = function () { sortDesc = !sortDesc; renderHist(); };
      }
      renderHist();
      document.body.appendChild(ov);
    }
    if (typeof document !== "undefined" && !SL.__SL_V14_P132M_HIST_DELEGATE__) {
      SL.__SL_V14_P132M_HIST_DELEGATE__ = true;
      document.addEventListener("click", function (ev) {
        var t = ev && ev.target && ev.target.closest ? ev.target.closest("[data-v14-print-history-btn='1']") : null;
        if (!t) return;
        ev.preventDefault();
        openPrintHistoryModal();
      });
    }

    function buildMetaCardHtml(meta, idPrefix) {
      var pCnt = typeof meta.printCount === "number" ? meta.printCount : getPrintHistory().length;
      return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 16px;margin-bottom:12px;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,.78);border:1px solid rgba(148,163,184,.36);font-size:16px;line-height:1.65;">' +
        '<div><span style="color:#7dd3fc;font-weight:800;">🗓 作成日時：</span><span>' + esc(meta.createdAt) + '</span></div>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">' +
          '<span style="color:#7dd3fc;font-weight:800;">🖨 印刷日時：</span>' +
          '<span class="v14-p75-printed-at" id="' + idPrefix + '-printed-at">' + esc(meta.printedAt) + '</span>' +
          '<span class="v14-p132m-print-count" style="color:#fef08a;font-weight:800;font-size:14.5px;">（印刷回数：' + pCnt + '回）</span>' +
          '<button type="button" data-v14-print-history-btn="1" style="padding:3px 10px;border-radius:999px;border:1.5px solid #38bdf8;background:#1e293b;color:#e0f2fe;font-size:13px;font-weight:800;cursor:pointer;">📋 印刷履歴（' + pCnt + '回）</button>' +
        '</div>' +
        '<div style="grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
          '<span style="color:#7dd3fc;font-weight:800;">👤 作成者：</span>' +
          '<span class="v14-p75-author-text" id="' + idPrefix + '-author-text">' + esc(meta.authorText) + '</span>' +
          (!meta.hasName
            ? '<input class="v14-p75-name-quick" id="' + idPrefix + '-name-quick" type="text" placeholder="印刷用に氏名を入力（任意）" style="padding:4px 10px;border-radius:6px;border:1px solid rgba(125,211,252,.55);background:rgba(15,23,42,.92);color:#f8fafc;font-size:14px;width:230px;">'
            : '') +
        '</div>' +
        '<div style="grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 10px;border-radius:8px;background:rgba(30,41,59,.78);border:1px solid ' + (meta.subject ? 'rgba(56,189,248,.45)' : 'rgba(250,204,21,.85)') + ';">' +
          '<label for="' + idPrefix + '-subj-select" style="color:#fef08a;font-weight:800;">📚 教科を選択：</label>' +
          '<select class="v14-p132n-main-subj-select" id="' + idPrefix + '-subj-select" style="padding:4px 10px;border-radius:6px;border:1.5px solid ' + (meta.subject ? '#38bdf8' : '#facc15') + ';background:#0f172a;color:#f8fafc;font-size:15px;font-weight:800;min-width:150px;">' +
            subjects.filter(function (sb) { return sb && sb !== "複数教科"; }).map(function (sb) {
              return '<option value="' + esc(sb) + '"' + (meta.subject === sb ? ' selected' : '') + '>' + esc(sb) + '</option>';
            }).join("") +
            '<option value=""' + (!meta.subject || subjects.indexOf(meta.subject) < 0 || meta.subject === "複数教科" ? ' selected' : '') + '></option>' +
          '</select>' +
          '<span class="v14-p132n-subj-note" style="font-size:13.5px;color:' + (meta.subject ? '#bae6fd' : '#fde047') + ';font-weight:700;">' + (meta.subject ? '※ 教科を変更すると自動で再評価します' : '⚠️ 教科が未選択です（リストから選ぶと自動で再評価します）') + '</span>' +
        '</div>' +
        '<div style="grid-column:1 / -1;white-space:pre-line;"><span style="color:#7dd3fc;font-weight:800;">📝 家庭学習の内容（概要）：</span><span class="v14-p132n-overview-text">' + esc(meta.overviewText) + '</span></div>' +
      '</div>';
    }

    function syncAllMetaDisplays(r) {
      if (typeof document === "undefined") return;
      var meta = buildP74MetaFields(r);
      refreshPrintHistoryDom(meta.printedAt, meta.printCount);
      var aNodes = document.querySelectorAll(".v14-p75-author-text");
      for (var j = 0; j < aNodes.length; j++) aNodes[j].textContent = meta.authorText;
      var oNodes = document.querySelectorAll(".v14-p132n-overview-text");
      for (var o = 0; o < oNodes.length; o++) oNodes[o].textContent = meta.overviewText;
      var sNodes = document.querySelectorAll(".v14-p132n-main-subj-select");
      for (var s = 0; s < sNodes.length; s++) {
        var targetVal = (meta.subject && subjects.indexOf(meta.subject) >= 0 && meta.subject !== "複数教科") ? meta.subject : "";
        if (sNodes[s].value !== targetVal) sNodes[s].value = targetVal;
      }
      var nNodes = document.querySelectorAll(".v14-p132n-subj-note");
      for (var n = 0; n < nNodes.length; n++) {
        nNodes[n].textContent = meta.subject ? "※ 教科を変更すると自動で再評価します" : "⚠️ 教科が未選択です（リストから選ぶと自動で再評価します）";
        nNodes[n].style.color = meta.subject ? "#bae6fd" : "#fde047";
      }
    }

    function reevaluateMainResultBySubject(r, newSubject) {
      if (!r || !iq || typeof iq.evaluateStudyNote !== "function") return r;
      var nextSubj = String(newSubject || "");
      var baseParams = r._p132nEvalParams ? Object.assign({}, r._p132nEvalParams) : {
        submitMode: (r._p74Meta && r._p74Meta.submitMode) || noteSubmitMode || "attach",
        grade: (r._p74Meta && r._p74Meta.grade) || r.grade || defaultGrade || "小5",
        studyBody: (r._p74Meta && r._p74Meta.bodySummary) || "",
        attachedText: "",
        attachmentKind: "",
        attachmentHasReflection: false,
        studyMinutes: (r._p74Meta && r._p74Meta.studyMinutes) || 0,
        effortTags: (r._p74Meta && r._p74Meta.effortTags) || [],
        question: "",
        discovery: "",
        reflection: (r._p74Meta && r._p74Meta.reflSummary) || "",
        imageMetrics: r.imageMetrics || null
      };
      baseParams.subject = nextSubj;
      var rawEval = iq._v23OrigEvaluateStudyNote || iq.evaluateStudyNote;
      var updated = rawEval(baseParams);
      var keepMeta = Object.assign({}, r._p74Meta || {}, { subject: nextSubj });
      var keepShot = r._p132ShotDataUrl;
      var keepMp = r._v23MultiPage;
      var keepParams = baseParams;
      Object.keys(updated).forEach(function (k) { r[k] = updated[k]; });
      r.subject = nextSubj;
      r._p74Meta = keepMeta;
      r._p132ShotDataUrl = keepShot;
      r._v23MultiPage = keepMp;
      r._p132nEvalParams = keepParams;
      syncAllMetaDisplays(r);
      var popBody = document.getElementById("v14-p74-popup-body");
      if (popBody) {
        popBody.innerHTML = buildEvalResultBoxHtml(r, { inline: false });
        var eb = popBody.querySelector(".v14-pk-ev-box");
        enhancePopupResultBox(eb, r);
        var sp = popBody.querySelector(".v14-n-speak-res-btn");
        if (sp) sp.addEventListener("click", function () { if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) SL.V18UniversalTTS.speakStudyEvaluation(r); });
      }
      var inlWrap = document.getElementById("v14-p75-inline-result-wrap");
      if (inlWrap) {
        var oldEv = inlWrap.querySelector(".v14-pk-ev-box");
        if (oldEv) {
          var tmp = document.createElement("div");
          tmp.innerHTML = buildEvalResultBoxHtml(r, { inline: true });
          var newEv = tmp.querySelector(".v14-pk-ev-box");
          if (newEv && oldEv.parentNode) {
            oldEv.parentNode.replaceChild(newEv, oldEv);
            enhancePopupResultBox(newEv, r);
          }
        }
      }
      try {
        if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.refreshInjectedReports === "function") {
          SL.V23HomeStudyMultiPageReportPdf.refreshInjectedReports();
        }
      } catch (_) {}
      return r;
    }

    function buildEvalResultBoxHtml(r, opts) {
      var o = opts || {};
      var gBadges = Object.keys(r.gifts || {}).map(function (k) {
        return '<span class="v14-pk-pill">🎁 ' + esc(iq.toGradeReadableText(giftNames[k] || k, r.gradeNum)) + ' ×' + r.gifts[k] + '</span>';
      }).join(" ");
      var tPoints = iq.toGradeReadableText("獲得ポイント", r.gradeNum);
      var tEv = iq.toGradeReadableText("このランクになった具体的な根拠", r.gradeNum);
      var tAdv1 = iq.toGradeReadableText("もっとこうすればよい", r.gradeNum);
      var tAdv2 = iq.toGradeReadableText("次はこんなことにチャレンジしよう", r.gradeNum);

      var conv = (typeof window !== "undefined" && typeof window.__SL_TO_5DOMAIN_EVIDENCE__ === "function")
        ? window.__SL_TO_5DOMAIN_EVIDENCE__
        : null;
      var items = conv ? conv(r) : (r.evidenceItems || []);

      var extraBtns = o.inline
        ? ('<button type="button" id="v14-p74-reopen-btn" class="v14-pk-btn" style="padding:7px 14px;font-size:14px;font-weight:800;">📋 ポップアップで開く</button>' +
           '<button type="button" id="v14-p75-inline-print-btn" class="v14-pk-btn" data-action-kind="print" style="padding:7px 14px;font-size:14px;font-weight:900;background:#1d4ed8;border:2px solid #93c5fd;color:#fff;">🖨️ 印刷（A4横・ブラウザ）<////button>')
        : '';

      return '<div class="v14-pk-ev-box">' +
        '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
        '    <div style="font-size:22px;font-weight:900;color:#fef08a;line-height:1.35;">🌟 ランク ' + r.rank + ' ／ 100（ステージ ' + r.stageNo + '：' + esc(r.stageTitleDisplay) + ' Lv.' + r.stageLv + '）</div>' +
        '    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
        '      <span style="font-size:18px;font-weight:800;color:#4ade80;">⭐ ' + esc(tPoints) + '：＋' + r.points + ' pt ' + gBadges + '</span>' +
        '      <button type="button" class="v14-pk-btn v14-n-speak-res-btn" style="padding:7px 14px;font-size:14px;">🔊 評価を読み上げる</button>' +
        extraBtns +
        '    </div>' +
        '  </div>' +
        '  <div style="font-size:15.5px;font-weight:800;color:#bae6fd;margin:12px 0 8px;"><div>【' + esc(tEv) + '】</div>' + (r.domain5Total != null ? ('<div style="font-size:14.5px;color:#fde68a;font-weight:700;margin-top:3px;">5領域合計 ' + r.domain5Total + ' / 5000 ÷ 50 ＝ ランク ' + r.rank + ' / 100</div>') : '') + '</div>' +
        '  <div class="v14-pk-grid2">' +
        items.map(function (ev) {
          var maxSc = Number(ev.maxScore || 1000);
          var pct = Math.max(0, Math.min(100, Math.round((Number(ev.score || 0) / maxSc) * 100)));
          var domainGuideHtml = (!ev.reflGuide && ev.domainGuide && ev.domainGuide.example)
            ? ('<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(56,189,248,.13);border:1px solid rgba(56,189,248,.36);font-size:13.8px;color:#e0f2fe;line-height:1.6;">' +
                 '<div style="font-weight:800;color:#7dd3fc;font-size:14px;">✏️ 今日の学習ならこう書けるよ</div>' +
                 '<div style="margin-top:3px;">' + esc(ev.domainGuide.example) + '</div>' +
               '</div>')
            : '';
          return '<div style="background:rgba(15,23,42,.8);border:1px solid rgba(148,163,184,.38);border-radius:10px;padding:12px 13px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:15.5px;font-weight:800;"><span style="min-width:0;line-height:1.35;">' + esc(ev.area) + '</span><span style="white-space:nowrap;flex-shrink:0;">' + ev.score + ' / ' + maxSc + '</span></div>' +
            '<div class="v14-pk-bar-bg"><div class="v14-pk-bar-fg" style="width:' + pct + '%;"></div></div>' +
            (ev.criterionBody && ev.nextStepBody
            ? ('<div style="margin-top:8px;"><span style="display:inline-block;padding:2px 10px;border-radius:999px;background:rgba(56,189,248,.2);border:1px solid rgba(56,189,248,.5);color:#bae6fd;font-size:13.5px;font-weight:800;">' + esc(ev.stepCode || ("Lv." + ev.score + " / " + maxSc)) + '</span></div>' +
               '<div style="font-size:15px;color:#f8fafc;margin-top:7px;line-height:1.6;font-weight:700;">' + esc(ev.criterionBody) + '</div>' +
               (ev.reflGuide
                 ? ('<div style="font-size:14px;color:#cbd5e1;margin-top:7px;line-height:1.6;">' + esc(ev.reflGuide.invite) + '</div>' +
                    '<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(56,189,248,.13);border:1px solid rgba(56,189,248,.36);font-size:13.8px;color:#e0f2fe;line-height:1.6;">' +
                      '<div style="font-weight:800;color:#7dd3fc;font-size:14px;">✏️ 今日の学習ならこう書けるよ</div>' +
                      '<div style="margin-top:3px;">' + esc(ev.reflGuide.example) + '</div>' +
                    '</div>' +
                    '<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.36);font-size:13.8px;color:#d1fae5;line-height:1.6;">' +
                      '<div style="font-weight:800;color:#6ee7b7;font-size:14px;">✨ ふり返りを書くとこんなプラス！</div>' +
                      '<div style="margin-top:3px;">' + esc(ev.reflGuide.benefit) + '</div>' +
                    '</div>')
                 : (((Array.isArray(ev.goodEvidences) && ev.goodEvidences.length) || (Array.isArray(ev.reflEvidences) && ev.reflEvidences.length))
                     ? ('<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.38);font-size:13.8px;color:#d1fae5;line-height:1.6;">' +
                          '<div style="font-weight:800;color:#6ee7b7;font-size:14px;margin-bottom:5px;">👍 よかったところ（記述のこんきょ）</div>' +
                          ((Array.isArray(ev.goodEvidences) && ev.goodEvidences.length) ? ev.goodEvidences : ev.reflEvidences).map(function (item) {
                            return '<div style="margin-top:6px;">' +
                              '<div style="border-left:3px solid #34d399;padding:4px 8px;background:rgba(15,23,42,.42);border-radius:0 6px 6px 0;color:#f8fafc;font-size:13.5px;line-height:1.55;">' +
                                (item.sourceLabel ? ('<span style="display:inline-block;margin-right:6px;padding:1px 6px;border-radius:4px;background:rgba(56,189,248,.24);color:#bae6fd;font-size:12px;font-weight:800;">' + esc(item.sourceLabel) + '</span>') : '') +
                                '「' + esc(item.quote) + '」' +
                              '</div>' +
                              '<div style="margin-top:4px;color:#d1fae5;font-size:13.8px;">' + esc(item.comment) + '</div>' +
                            '</div>';
                          }).join('') +
                        '</div>')
                     : (ev.obs ? ('<div style="font-size:14px;color:#cbd5e1;margin-top:7px;line-height:1.6;">' + esc(ev.obs) + '</div>') : ''))) +
               domainGuideHtml +
               '<div style="font-size:14px;color:#fde68a;margin-top:10px;padding-top:8px;border-top:1px dashed rgba(148,163,184,.35);line-height:1.55;">' +
                 '<div style="font-weight:800;">▶ ' + esc(ev.nextStepLabel || "つぎの＋1点") + '</div>' +
                 '<div style="margin-top:3px;">' + esc(ev.nextStepBody) + '</div>' +
               '</div>')
            : ('<div style="font-size:14.5px;color:#f1f5f9;margin-top:7px;line-height:1.6;white-space:pre-line;">' + esc(ev.text) + '</div>')) + '</div>';
        }).join("") +
        '  </div>' +
        '  <div class="v14-pk-adv-grid">' +
        '    <div class="v14-pk-adv1" style="font-size:14.5px;">🔧 <strong>' + esc(tAdv1) + '：</strong><br>' + esc(r.improveAdvice) + '</div>' +
        '    <div class="v14-pk-adv2" style="font-size:14.5px;">🚀 <strong>' + esc(tAdv2) + '：</strong><br>' + esc(r.challengeAdvice) + '</div>' +
        '  </div>' +
        '  <div style="margin-top:10px;font-size:13.5px;color:#cbd5e1;">' +
        (r._sheetSaved ? "📊 Googleスプレッドシートへテキスト評価記録を保存しました（写真データは破棄済み）。" : "🔒 Googleスプレッドシート未接続のため、学習記録は保存されていません（スターポイントはパークで使えます）。") +
        '  </div>' +
        '</div>';
    }

    function enhancePopupResultBox(evBox, r) {
      if (!evBox || !r) return;
      var proUi = null;
      if (SL) {
        var keys = Object.keys(SL);
        for (var i = 0; i < keys.length; i++) {
          var mod = SL[keys[i]];
          if (mod && typeof mod.enhanceResultBox === "function") { proUi = mod; break; }
        }
      }
      if (proUi) {
        try { proUi.enhanceResultBox(evBox, r); } catch (_) {}
      }
    }

    function buildPrintableEvalHtml(r, liveEvBox) {
      var meta = buildP74MetaFields(r);
      var conv = (typeof window !== "undefined" && typeof window.__SL_TO_5DOMAIN_EVIDENCE__ === "function")
        ? window.__SL_TO_5DOMAIN_EVIDENCE__
        : null;
      var items = conv ? conv(r) : (r.evidenceItems || []);
      var tAdv1 = iq.toGradeReadableText("もっとこうすればよい", r.gradeNum);
      var tAdv2 = iq.toGradeReadableText("次はこんなことにチャレンジしよう", r.gradeNum);

      var oneLineHint = r.scaffoldTemplate || "";
      var questionSeed = r.nextQuestionSeed || r.questionSeed || "";
      if (liveEvBox) {
        var hintEl = liveEvBox.querySelector(".v18-rp-copy-src, .v18-rp-hint-text");
        if (hintEl && hintEl.textContent) oneLineHint = hintEl.textContent.trim();
        var seedEl = liveEvBox.querySelector(".v18-rp-seed-text");
        if (seedEl && seedEl.textContent) questionSeed = seedEl.textContent.trim();
      }
      if (!oneLineHint && r.improveAdvice) oneLineHint = r.improveAdvice;
      if (!questionSeed && r.challengeAdvice) questionSeed = r.challengeAdvice;

      var cardsHtml = items.map(function (ev) {
        var maxSc = Number(ev.maxScore || 1000);
        var pct = Math.max(0, Math.min(100, Math.round((Number(ev.score || 0) / maxSc) * 100)));
        var evs = (Array.isArray(ev.goodEvidences) && ev.goodEvidences.length)
          ? ev.goodEvidences
          : (Array.isArray(ev.reflEvidences) ? ev.reflEvidences : []);
        var bodyParts = [];
        if (ev.criterionBody) {
          bodyParts.push('<div class="p-crit">' + esc(ev.criterionBody) + '</div>');
        }
        if (ev.reflGuide) {
          bodyParts.push('<div class="p-note">' + esc(ev.reflGuide.invite) + '</div>');
          bodyParts.push('<div class="p-box p-blue"><div class="p-box-t">✏️ 今日の学習ならこう書けるよ</div><div>' + esc(ev.reflGuide.example) + '</div></div>');
          bodyParts.push('<div class="p-box p-green"><div class="p-box-t">✨ ふり返りを書くとこんなプラス！</div><div>' + esc(ev.reflGuide.benefit) + '</div></div>');
        } else {
          if (evs.length) {
            bodyParts.push('<div class="p-box p-green"><div class="p-box-t">👍 よかったところ（記述のこんきょ）</div>' +
              evs.map(function (it) {
                return '<div class="p-quote">' + (it.sourceLabel ? ('<b>[' + esc(it.sourceLabel) + ']</b> ') : '') + '「' + esc(it.quote) + '」</div><div class="p-qcom">' + esc(it.comment) + '</div>';
              }).join("") + '</div>');
          } else if (ev.obs) {
            bodyParts.push('<div class="p-note">' + esc(ev.obs) + '</div>');
          }
          if (ev.domainGuide && ev.domainGuide.example) {
            bodyParts.push('<div class="p-box p-blue"><div class="p-box-t">✏️ 今日の学習ならこう書けるよ</div><div>' + esc(ev.domainGuide.example) + '</div></div>');
          }
        }
        if (ev.nextStepBody) {
          bodyParts.push('<div class="p-next"><b>▶ ' + esc(ev.nextStepLabel || "つぎの＋1点") + '</b><div>' + esc(ev.nextStepBody) + '</div></div>');
        }
        return '<div class="p-card">' +
          '<div class="p-card-hd"><span>' + esc(ev.area) + '</span><span>' + ev.score + ' / ' + maxSc + '</span></div>' +
          '<div class="p-bar"><div class="p-bar-in" style="width:' + pct + '%;"></div></div>' +
          '<div class="p-lv">' + esc(ev.stepCode || ("Lv." + ev.score + " / " + maxSc)) + '</div>' +
          bodyParts.join("") +
        '</div>';
      }).join("");

      var shotUrl = (r && r._p132ShotDataUrl) || "";
      if (!shotUrl && SL.V19HomeStudyPdfMultiGrowth && SL.V19HomeStudyPdfMultiGrowth.state) {
        var v19s = SL.V19HomeStudyPdfMultiGrowth.state;
        if (v19s.activeEvalShots && v19s.activeEvalShots[0] && v19s.activeEvalShots[0].dataUrl) shotUrl = v19s.activeEvalShots[0].dataUrl;
        else if (v19s.stagedPages && v19s.stagedPages[0] && v19s.stagedPages[0].dataUrl) shotUrl = v19s.stagedPages[0].dataUrl;
      }
      var hasShot = !!shotUrl;
      var printCss =
        '@page{size:A4 landscape;margin:3.5mm;}' +
        'html,body{margin:0;padding:0;width:100%;background:#fff;}' +
        'body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif;color:#0f172a;font-size:10.5px;line-height:1.38;-webkit-print-color-adjust:exact;print-color-adjust:exact;}' +
        '.p-head{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:2px solid #1e3a8a;padding-bottom:3px;margin-bottom:4px;}' +
        '.p-title{font-size:14px;font-weight:900;color:#1e3a8a;line-height:1.2;}' +
        '.p-rank{font-size:12.5px;font-weight:900;color:#b45309;white-space:nowrap;}' +
        '.p-meta{width:100%;border-collapse:collapse;margin-bottom:4px;font-size:9.6px;}' +
        '.p-meta th,.p-meta td{border:1px solid #cbd5e1;padding:2px 5px;text-align:left;vertical-align:top;}' +
        '.p-meta th{background:#f1f5f9;color:#1e293b;width:13%;white-space:nowrap;font-weight:800;}' +
        '.p-meta td{white-space:pre-line;}' +
        '.p-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-bottom:4px;}' +
        '.p-grid>.p-card:nth-child(5){grid-column:1 / -1;}' +
        '.p-card{border:1px solid #94a3b8;border-radius:4px;padding:4px 6px;background:#fff;break-inside:avoid;}' +
        '.p-card-hd{display:flex;justify-content:space-between;gap:4px;font-weight:800;font-size:10.2px;color:#0f172a;}' +
        '.p-bar{height:4px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:2px 0;}' +
        '.p-bar-in{height:100%;background:#0284c7;}' +
        '.p-lv{display:inline-block;padding:0.5px 5px;border-radius:999px;background:#e0f2fe;border:1px solid #7dd3fc;color:#0369a1;font-weight:800;font-size:9px;margin-bottom:2px;}' +
        '.p-crit{font-weight:700;font-size:9.8px;margin-bottom:2px;line-height:1.3;}' +
        '.p-note{color:#334155;font-size:9.2px;margin-bottom:2px;line-height:1.28;}' +
        '.p-box{border-radius:3px;padding:2px 5px;margin-top:2px;font-size:9px;line-height:1.28;}' +
        '.p-blue{background:#f0f9ff;border:1px solid #7dd3fc;color:#0c4a6e;}' +
        '.p-green{background:#ecfdf5;border:1px solid #6ee7b7;color:#064e3b;}' +
        '.p-box-t{font-weight:800;margin-bottom:1px;}' +
        '.p-quote{border-left:2px solid #10b981;padding-left:4px;margin:1px 0;background:#fff;font-size:8.8px;}' +
        '.p-qcom{margin-bottom:1px;}' +
        '.p-next{margin-top:2px;padding-top:2px;border-top:1px dashed #94a3b8;font-size:9.2px;color:#92400e;line-height:1.28;}' +
        '.p-foot{display:grid;grid-template-columns:1fr 1fr;gap:4px;}' +
        '.p-adv{border:1px solid #cbd5e1;border-radius:4px;padding:4px 6px;background:#f8fafc;font-size:9.5px;line-height:1.32;}' +
        '.p-onepage-split{display:grid;grid-template-columns:44% 56%;gap:3.5mm;align-items:stretch;width:100%;height:201mm;overflow:hidden;box-sizing:border-box;}' +
        '.p-shot-pane{border:1px solid #94a3b8;border-radius:4px;padding:2.5mm;background:#f8fafc;height:201mm;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;}' +
        '.p-shot-cap{width:100%;font-size:9.2px;font-weight:800;color:#1e3a8a;border-bottom:1px solid #cbd5e1;padding-bottom:1.5px;margin-bottom:2px;text-align:left;flex-shrink:0;}' +
        '.p-shot-pane img{width:100%;height:calc(100% - 17px);max-width:100%;max-height:191mm;object-fit:contain;display:block;margin:auto;}' +
        '.p-eval-pane{min-width:0;height:201mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;}' +
        '.p-eval-pane .p-grid{flex:1;grid-template-columns:repeat(2,1fr);gap:3.5px;margin-bottom:3.5px;align-content:stretch;}' +
        '.p-eval-pane .p-grid>.p-card:nth-child(5){grid-column:1 / -1;}' +
        '.p-eval-pane .p-card{padding:3.5px 5.5px;font-size:9.4px;line-height:1.28;overflow:hidden;}' +
        '.p-eval-pane .p-card-hd{font-size:10px;}' +
        '.p-eval-pane .p-crit{font-size:9.5px;}' +
        '.p-eval-pane .p-box,.p-eval-pane .p-quote,.p-eval-pane .p-next,.p-eval-pane .p-note{font-size:8.9px;line-height:1.26;}' +
        '.p-eval-pane .p-meta{font-size:9.2px;margin-bottom:3.5px;}' +
        '.p-eval-pane .p-adv{font-size:9.3px;padding:4px 6px;}';

      var evalCoreHtml =
        '<div class="p-head">' +
          '<div><div class="p-title">📓 家庭学習 評価結果シート</div><div style="font-size:9.5px;color:#475569;">5領域合計 ' + (r.domain5Total != null ? r.domain5Total : "-") + ' / 5000 ÷ 50 ＝ ランク ' + r.rank + ' / 100（到達度：' + esc(r.attainmentLevel || "L1") + '）</div></div>' +
          '<div class="p-rank">🌟 ランク ' + r.rank + ' ／ 100（ステージ ' + r.stageNo + '：' + esc(r.stageTitleDisplay) + ' Lv.' + r.stageLv + '）</div>' +
        '</div>' +
        '<table class="p-meta">' +
          '<tr><th>作成日時</th><td>' + esc(meta.createdAt) + '</td><th>印刷日時</th><td>' + esc(meta.printedAt) + '</td></tr>' +
          '<tr><th>作成者</th><td colspan="3">' + esc(meta.authorText) + '</td></tr>' +
          '<tr><th>家庭学習の内容<br>（概要）</th><td colspan="3">' + esc(meta.overviewText) + '</td></tr>' +
        '</table>' +
        '<div class="p-grid">' + cardsHtml + '</div>' +
        '<div class="p-foot">' +
          '<div class="p-adv"><b>✏️ ' + esc(tAdv1) + '・1行ヒント：</b><br>' + esc(oneLineHint) + '</div>' +
          '<div class="p-adv"><b>🌱 ' + esc(tAdv2) + '・問いの種：</b><br>' + esc(questionSeed) + '</div>' +
        '</div>';

      var bodyInner = hasShot
        ? ('<div class="p-onepage-split">' +
             '<div class="p-shot-pane"><div class="p-shot-cap">📎 提出資料（スキャン・写真）</div><img src="' + esc(shotUrl) + '" alt="提出資料"></div>' +
             '<div class="p-eval-pane">' + evalCoreHtml + '</div>' +
           '</div>')
        : evalCoreHtml;

      return '<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>家庭学習 評価結果シート</title><style>' + printCss + '</style></head><body>' +
        bodyInner +
      '<' + '/body><' + '/html>';
    }

    function printEvalResultSheet(r, liveEvBox) {
      if (!r || typeof document === "undefined") return;
      if (!r._p74Meta) r._p74Meta = {};
      var nowPrinted = fmtP74DateTime(new Date());
      r._p74Meta.printedAt = nowPrinted;
      if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.printMultiPageSheets === "function") {
        var mp = r._v23MultiPage || (SL.V23HomeStudyMultiPageReportPdf.state && SL.V23HomeStudyMultiPageReportPdf.state.lastBundle);
        if (mp && Array.isArray(mp.pages) && mp.pages.length >= 2 && (!liveEvBox || !liveEvBox.getAttribute || !liveEvBox.getAttribute("data-v23-single-print"))) {
          if (SL.V23HomeStudyMultiPageReportPdf.printMultiPageSheets(mp, r)) return;
        }
      }
      recordPrintHistory({
        printedAt: nowPrinted,
        subject: (r._p74Meta && r._p74Meta.subject) || r.subject || "",
        fileName: (r._p74Meta && r._p74Meta.attachedFileName) || "",
        pageLabel: "1ページ",
        mode: "単票印刷"
      });
      syncAllMetaDisplays(r);

      var printHtml = buildPrintableEvalHtml(r, liveEvBox);

      // 1) ポップアップブロックの影響を受けない隠しiframe同期印刷を最優先
      try {
        var prevFrame = document.getElementById("v14-p75-print-iframe");
        if (prevFrame && prevFrame.parentNode) prevFrame.parentNode.removeChild(prevFrame);
        var iframe = document.createElement("iframe");
        iframe.id = "v14-p75-print-iframe";
        iframe.setAttribute("aria-hidden", "true");
        iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
        document.body.appendChild(iframe);
        var idoc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
        if (idoc && iframe.contentWindow && typeof iframe.contentWindow.print === "function") {
          idoc.open();
          idoc.write(printHtml);
          idoc.close();
          var purgedAfterPrint = false;
          function triggerPurgeAfterPrint() {
            if (purgedAfterPrint) return;
            purgedAfterPrint = true;
            if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled()) {
              return;
            }
            if (r && r._p132ShotDataUrl) r._p132ShotDataUrl = "";
            if (SL.V19HomeStudyPdfMultiGrowth && typeof SL.V19HomeStudyPdfMultiGrowth.purgeScreenshots === "function") {
              SL.V19HomeStudyPdfMultiGrowth.purgeScreenshots("印刷完了", { includeStaged: true });
            }
          }
          try { iframe.contentWindow.onafterprint = triggerPurgeAfterPrint; } catch (_) {}
          try { iframe.contentWindow.focus(); } catch (_) {}
          iframe.contentWindow.print();
          setTimeout(triggerPurgeAfterPrint, 1200);
          setTimeout(function () {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 60000);
          return;
        }
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      } catch (_) {}

      // 2) 別窓印刷フォールバック
      var win = null;
      try { win = window.open("", "_blank", "width=1120,height=780"); } catch (_) {}
      if (win && win.document) {
        win.document.open();
        win.document.write(printHtml);
        win.document.close();
        try { win.focus(); } catch (_) {}
        try { win.print(); } catch (_) {}
        return;
      }

      // 3) 同一ウィンドウ印刷フォールバック（スタイル込み）
      var oldStyle = document.getElementById("v14-p74-print-fb-style");
      var oldArea = document.getElementById("v14-p74-print-fb-area");
      if (oldStyle && oldStyle.parentNode) oldStyle.parentNode.removeChild(oldStyle);
      if (oldArea && oldArea.parentNode) oldArea.parentNode.removeChild(oldArea);
      var st = document.createElement("style");
      st.id = "v14-p74-print-fb-style";
      var styleMatch = printHtml.match(/<style>([\s\S]*?)<\/style>/);
      st.textContent = (styleMatch ? styleMatch[1] : "") +
        "@media print{body>*:not(#v14-p74-print-fb-area){display:none !important;}#v14-p74-print-fb-area{display:block !important;position:static !important;width:100% !important;background:#fff !important;color:#000 !important;}}@media screen{#v14-p74-print-fb-area{display:none;}}";
      var dv = document.createElement("div");
      dv.id = "v14-p74-print-fb-area";
      var bodyStart = printHtml.indexOf("<body>");
      var bodyEnd = printHtml.indexOf("<" + "/body>");
      dv.innerHTML = (bodyStart >= 0 && bodyEnd > bodyStart) ? printHtml.slice(bodyStart + 6, bodyEnd) : printHtml;
      document.head.appendChild(st);
      document.body.appendChild(dv);
      try { window.print(); } catch (_) {}
      setTimeout(function () {
        if (st.parentNode) st.parentNode.removeChild(st);
        if (dv.parentNode) dv.parentNode.removeChild(dv);
      }, 2000);
    }

    function openEvalResultPopup(r) {
      if (!r || typeof document === "undefined" || !document.body) return;
      ensureP75PopupStyles();
      var prev = document.getElementById("v14-p74-eval-popup");
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

      var meta = buildP74MetaFields(r);
      var ov = document.createElement("div");
      ov.id = "v14-p74-eval-popup";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");

      var panel = document.createElement("div");
      panel.className = "v14-p75-panel";

      panel.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(148,163,184,.35);margin-bottom:12px;">' +
          '<div style="font-size:20px;font-weight:900;color:#fef08a;">📋 家庭学習 評価結果レポート</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
            '<button type="button" id="v14-p74-print-btn" class="v14-pk-btn" data-action-kind="print" style="padding:8px 18px;font-size:15px;font-weight:900;background:#1d4ed8;border:2px solid #93c5fd;color:#fff;">🖨️ 印刷（A4横・ブラウザ）<////button>' +
            '<button type="button" id="v14-p74-close-btn" class="v14-pk-btn" style="padding:8px 16px;font-size:15px;font-weight:800;background:rgba(51,65,85,.92);border-color:rgba(148,163,184,.55);">✕ 閉じる</button>' +
          '</div>' +
        '</div>' +
        buildMetaCardHtml(meta, "v14-p74") +
        (r._p132ShotDataUrl && !(r._v23MultiPage && r._v23MultiPage.pages && r._v23MultiPage.pages.length >= 2)
          ? '<div class="v23-p132-thumb" data-p132-shot-wrap="1" style="margin:0 0 12px;padding:10px;border-radius:10px;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.4);text-align:center;"><div style="font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;">📎 添付資料（' + ((SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled()) ? '端末アルバムに自動保存・画面を閉じても残ります' : '印刷・PDF保存・画面を閉じると自動削除されます') + '）</div><img data-p132-shot-img="1" src="' + esc(r._p132ShotDataUrl) + '" alt="添付資料" style="max-width:100%;max-height:320px;border-radius:6px;object-fit:contain;"></div>'
          : '') +
        '<div id="v14-p74-popup-body">' + buildEvalResultBoxHtml(r, { inline: false }) + '</div>';

      ov.appendChild(panel);
      document.body.appendChild(ov);
      syncHomeStudyBgmMute();

      var evBoxEl = panel.querySelector(".v14-pk-ev-box");
      enhancePopupResultBox(evBoxEl, r);

      var mainSubjSel = panel.querySelector("#v14-p74-subj-select");
      if (mainSubjSel) {
        mainSubjSel.addEventListener("change", function () {
          reevaluateMainResultBySubject(r, mainSubjSel.value);
        });
      }

      function stopTtsSafe() {
        try {
          if (SL.V18UniversalTTS && typeof SL.V18UniversalTTS.stop === "function") SL.V18UniversalTTS.stop();
          if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
            window.speechSynthesis.cancel();
          }
        } catch (_) {}
      }

      function closePopup() {
        stopTtsSafe();
        document.removeEventListener("keydown", onKeyDown, true);
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        syncHomeStudyBgmMute();
      }

      function onKeyDown(e) {
        if (e && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closePopup();
        }
      }
      document.addEventListener("keydown", onKeyDown, true);

      ov.addEventListener("click", function (e) {
        if (e.target === ov) closePopup();
      });

      var closeBtn = panel.querySelector("#v14-p74-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", closePopup);

      var quickName = panel.querySelector("#v14-p74-name-quick");
      if (quickName) {
        quickName.addEventListener("input", function () {
          if (!r._p74Meta) r._p74Meta = {};
          r._p74Meta.name = quickName.value.trim();
          profileCache.name = r._p74Meta.name;
          var inlQuick = document.getElementById("v14-p75-inline-name-quick");
          if (inlQuick && inlQuick.value !== quickName.value) inlQuick.value = quickName.value;
          syncAllMetaDisplays(r);
        });
      }

      var printBtn = panel.querySelector("#v14-p74-print-btn");
      if (printBtn) {
        printBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          printEvalResultSheet(r, evBoxEl);
        });
      }

      var speakBtnInPopup = panel.querySelector(".v14-n-speak-res-btn");
      if (speakBtnInPopup) {
        speakBtnInPopup.addEventListener("click", function () {
          if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(r);
          }
        });
      }
    }

    if (lastNoticeResult) {
      ensureP75PopupStyles();
      var rLast = lastNoticeResult;
      var mLast = buildP74MetaFields(rLast);
      html +=
        '<div id="v14-p75-inline-result-wrap" style="margin-top:12px;">' +
        buildMetaCardHtml(mLast, "v14-p75-inline") +
        buildEvalResultBoxHtml(rLast, { inline: true }) +
        '</div>';
    }

    container.innerHTML = html;

    if (lastNoticeResult) {
      var inlineWrap = container.querySelector("#v14-p75-inline-result-wrap");
      var inlineEvBox = inlineWrap ? inlineWrap.querySelector(".v14-pk-ev-box") : null;
      enhancePopupResultBox(inlineEvBox, lastNoticeResult);
      var inlineSubjSel = inlineWrap ? inlineWrap.querySelector("#v14-p75-inline-subj-select") : null;
      if (inlineSubjSel) {
        inlineSubjSel.addEventListener("change", function () {
          reevaluateMainResultBySubject(lastNoticeResult, inlineSubjSel.value);
        });
      }

      var reopenBtn = container.querySelector("#v14-p74-reopen-btn");
      if (reopenBtn) {
        reopenBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          openEvalResultPopup(lastNoticeResult);
        });
      }
      var inlinePrintBtn = container.querySelector("#v14-p75-inline-print-btn");
      if (inlinePrintBtn) {
        inlinePrintBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          printEvalResultSheet(lastNoticeResult, inlineEvBox);
        });
      }
      var inlineSpeakBtn = inlineWrap ? inlineWrap.querySelector(".v14-n-speak-res-btn") : null;
      if (inlineSpeakBtn) {
        inlineSpeakBtn.addEventListener("click", function () {
          if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(lastNoticeResult);
          }
        });
      }
      var inlineQuickName = container.querySelector("#v14-p75-inline-name-quick");
      if (inlineQuickName) {
        inlineQuickName.addEventListener("input", function () {
          if (!lastNoticeResult._p74Meta) lastNoticeResult._p74Meta = {};
          lastNoticeResult._p74Meta.name = inlineQuickName.value.trim();
          profileCache.name = lastNoticeResult._p74Meta.name;
          syncAllMetaDisplays(lastNoticeResult);
        });
      }
    }

    var subjEl = container.querySelector("#v14-n-subj");
    var gradeEl = container.querySelector("#v14-n-grade");
    var clsEl = container.querySelector("#v14-n-cls");
    var numEl = container.querySelector("#v14-n-num");
    var nameEl = container.querySelector("#v14-n-name");
    var schoolEl = container.querySelector("#v14-n-school");
    var bodyEl = container.querySelector("#v14-n-body");
    var minsEl = container.querySelector("#v14-n-mins");
    var reflEl = container.querySelector("#v14-n-r");
    var fileInp = container.querySelector("#v14-n-file");
    var statEl = container.querySelector("#v14-n-imgstat");
    var autoProfEl = container.querySelector("#v14-n-autoprof");
    var msgEl = container.querySelector("#v14-n-msg");

    function snapshotFormToDraft() {
      if (subjEl) noteDraft.subject = subjEl.value;
      if (gradeEl) profileCache.grade = gradeEl.value;
      if (clsEl) profileCache.cls = clsEl.value;
      if (numEl) profileCache.num = numEl.value;
      if (nameEl) profileCache.name = (nameEl.value || "").trim();
      if (schoolEl) profileCache.school = (schoolEl.value || "").trim();
      if (bodyEl) noteDraft.body = bodyEl.value || "";
      if (minsEl) noteDraft.mins = minsEl.value;
      if (reflEl) noteDraft.reflection = reflEl.value || "";
      if (showText) {
        var ts = [];
        container.querySelectorAll(".v14-n-tag:checked").forEach(function (ck) { ts.push(ck.value); });
        noteDraft.tags = ts;
      }
    }

    function applyExtractedProfile(prof) {
      if (!prof) return;
      // 「教科」は毎回空欄にしてユーザーに選択してもらう仕様のため自動上書きしない
      if (prof.grade && gradeEl && !profileCache._manualGrade) {
        gradeEl.value = prof.grade;
        profileCache.grade = prof.grade;
      }
      if (prof.cls && clsEl && !(clsEl.value || "").trim()) {
        clsEl.value = prof.cls;
        profileCache.cls = prof.cls;
      }
      if (prof.num && numEl && !(numEl.value || "").trim()) {
        numEl.value = prof.num;
        profileCache.num = prof.num;
      }
      if (prof.name && nameEl && !(nameEl.value || "").trim()) {
        nameEl.value = prof.name;
        profileCache.name = prof.name;
      }
      var extractedSchool = prof.school || prof.jrHighSchool || prof.elemSchool || "";
      if (extractedSchool && schoolEl && !(schoolEl.value || "").trim()) {
        schoolEl.value = extractedSchool;
        profileCache.school = extractedSchool;
      }
    }
    if (subjEl) subjEl.addEventListener("change", function () { profileCache._manualSubject = true; noteDraft.subject = subjEl.value; });
    if (gradeEl) gradeEl.addEventListener("change", function () { profileCache._manualGrade = true; profileCache._hasSavedGrade = true; profileCache.grade = gradeEl.value; saveHomeStudyPrefs(); });
    if (clsEl) clsEl.addEventListener("change", function () { profileCache._hasSavedCls = true; profileCache.cls = clsEl.value; saveHomeStudyPrefs(); });
    if (numEl) numEl.addEventListener("change", function () { profileCache._hasSavedNum = true; profileCache.num = numEl.value; saveHomeStudyPrefs(); });
    if (minsEl) minsEl.addEventListener("change", function () { profileCache._hasSavedMins = true; noteDraft.mins = minsEl.value; saveHomeStudyPrefs(); });
    if (nameEl) nameEl.addEventListener("input", function () { profileCache.name = (nameEl.value || "").trim(); saveHomeStudyPrefs(); });
    if (schoolEl) schoolEl.addEventListener("input", function () { profileCache.school = (schoolEl.value || "").trim(); saveHomeStudyPrefs(); });

    SL.V14ParkEvalBridge = {
      buildP74MetaFields: buildP74MetaFields,
      buildMetaCardHtml: buildMetaCardHtml,
      buildEvalResultBoxHtml: buildEvalResultBoxHtml,
      enhancePopupResultBox: enhancePopupResultBox,
      buildPrintableEvalHtml: buildPrintableEvalHtml,
      printEvalResultSheet: printEvalResultSheet,
      fmtP74DateTime: fmtP74DateTime,
      applyExtractedProfile: applyExtractedProfile,
      getPrintHistory: getPrintHistory,
      recordPrintHistory: recordPrintHistory,
      refreshPrintHistoryDom: refreshPrintHistoryDom,
      openPrintHistoryModal: openPrintHistoryModal,
      getSubjects: function () { return subjects.slice(); }
    };

    var btnAttach = container.querySelector("#v14-n-mode-attach");
    var btnText = container.querySelector("#v14-n-mode-text");
    var btnBoth = container.querySelector("#v14-n-mode-both");
    if (btnAttach) btnAttach.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "attach"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });
    if (btnText) btnText.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "text"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });
    if (btnBoth) btnBoth.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "both"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });

    var charStatEl = container.querySelector("#v14-n-charstat");
    if (bodyEl && charStatEl) {
      bodyEl.addEventListener("input", function () {
        noteDraft.body = bodyEl.value || "";
        var len = noteDraft.body.trim().length;
        charStatEl.textContent = "入力文字数：" + len + "文字" + (len >= 15 ? " ✅ 提出できます！" : "（15文字以上から提出できます）");
      });
    }
    var rStatEl = container.querySelector("#v14-n-rstat");
    if (reflEl && rStatEl) {
      reflEl.addEventListener("input", function () {
        noteDraft.reflection = reflEl.value || "";
        rStatEl.textContent = "振り返り文字数：" + noteDraft.reflection.trim().length + "文字（具体的に書くほど探究ランクが上がります！）";
      });
    }

    if (fileInp) {
      fileInp.addEventListener("change", function () {
        var f = fileInp.files && fileInp.files[0];
        if (!f) { lastMetrics = null; lastAttachment = null; if (autoProfEl) autoProfEl.innerHTML = ""; return; }
        if (statEl) statEl.textContent = "添付資料を解析中…（個人情報の自動読み込み・内容確認を行っています）";
        var analyzer = (iq && typeof iq.analyzeAttachedFile === "function") ? iq.analyzeAttachedFile : iq.analyzeImageFile;
        analyzer(f).then(function (att) {
          if (att && att.imageMetrics) {
            lastAttachment = att;
            lastMetrics = att.imageMetrics;
          } else {
            lastAttachment = { kind: "image", fileName: f.name || "", extractedText: "", profile: {}, imageMetrics: att, hash: att.hash, metaText: att.metaText };
            lastMetrics = att;
          }
          applyExtractedProfile(lastAttachment.profile);
          if (statEl) statEl.textContent = "✅ 解析完了：" + lastAttachment.metaText + (lastMetrics && lastMetrics.isBlank ? " ⚠内容が少なめです" : "");
          if (autoProfEl) autoProfEl.innerHTML = buildLoadedProfileSummary(lastAttachment);
          if (msgEl) msgEl.textContent = "";
          // 添付ファイル画面ではデフォルト自動音声読み上げを行わない
        }).catch(function (err) {
          lastMetrics = null;
          lastAttachment = null;
          if (statEl) statEl.textContent = "⚠ " + (err && err.message ? err.message : "添付資料の解析に失敗しました");
          if (autoProfEl) autoProfEl.innerHTML = "";
        });
      });
    }

    var speakResBtn = container.querySelector("#v14-n-speak-res");
    if (speakResBtn && lastNoticeResult) {
      speakResBtn.addEventListener("click", function () {
        if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
          SL.V18UniversalTTS.speakStudyEvaluation(lastNoticeResult);
        }
      });
    }

    var subBtn = container.querySelector("#v14-n-submit");
    if (subBtn) {
      subBtn.addEventListener("click", function () {
        snapshotFormToDraft();
        var rVal = (noteDraft.reflection || "").trim();
        var bodyVal = showText ? (noteDraft.body || "").trim() : "";

        if ((noteSubmitMode === "attach" || noteSubmitMode === "both") && !lastMetrics) {
          if (msgEl) msgEl.textContent = "先に STEP 3 で添付資料を選んでください。（資料がない場合は上の「⌨️ 入力のみ提出」を選べます）";
          playSE("wrong");
          return;
        }
        if ((noteSubmitMode === "attach" || noteSubmitMode === "both") && lastMetrics && iq.isDuplicateInSession(lastMetrics.hash)) {
          if (msgEl) msgEl.textContent = "同じ添付資料はすでに提出済みです。別の資料で挑戦しよう！";
          playSE("wrong");
          return;
        }
        if (noteSubmitMode === "text" || noteSubmitMode === "both") {
          var totalChars = (bodyVal + rVal).length;
          if (bodyVal.length < 15 && totalChars < 20) {
            if (msgEl) msgEl.textContent = "STEP 3 の家庭学習の内容を15文字以上入力してから提出ボタンを押してください。";
            playSE("wrong");
            return;
          }
        }

        var attReflEl = document.getElementById("v14-n-att-refl");
        if (attReflEl) noteDraft.attHasRefl = !!attReflEl.checked;
        var evalParamsObj = {
          submitMode: noteSubmitMode,
          subject: subjEl ? subjEl.value : curSubj,
          grade: gradeEl ? gradeEl.value : defaultGrade,
          studyBody: bodyVal,
          attachedText: (showAttach && lastAttachment && lastAttachment.extractedText) ? lastAttachment.extractedText : "",
          attachmentKind: (showAttach && lastAttachment && lastAttachment.kind) ? lastAttachment.kind : "",
          attachmentHasReflection: !!(showAttach && ((attReflEl && attReflEl.checked) || noteDraft.attHasRefl)),
          studyMinutes: showText ? parseInt(noteDraft.mins || "0", 10) : 0,
          effortTags: showText ? noteDraft.tags : [],
          question: "",
          discovery: "",
          reflection: rVal,
          imageMetrics: showAttach ? lastMetrics : null
        };
        var res = iq.evaluateStudyNote(evalParamsObj);
        if (res && typeof res === "object") res._p132nEvalParams = evalParamsObj;

        if (noteSubmitMode === "text" && iq.isDuplicateInSession(res.hash)) {
          if (msgEl) msgEl.textContent = "同じ学習内容はすでに提出済みです。別の学習内容を入力して挑戦しよう！";
          playSE("wrong");
          return;
        }

        iq.markSubmittedInSession(res.hash);
        addPoints(res.points, { exp: Math.round(res.rank * 1.4), statKey: "noteCount", statInc: 1 });
        if (res.rank > (parkData.stats.bestNoteRank || 0)) { parkData.stats.bestNoteRank = res.rank; saveParkData(); }
        addGifts(res.gifts);
        playSE("fanfare");

        var today = new Date();
        var ymd = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
        iq.sendRecordToSheetIfConnected({
          date: ymd,
          school: profileCache.school || "未設定",
          elemSchool: "",
          jrHighSchool: "",
          grade: res.gradeLabel,
          cls: profileCache.cls,
          num: profileCache.num,
          name: profileCache.name || "匿名",
          submitMode: noteSubmitMode,
          attachedFileName: (showAttach && lastAttachment) ? lastAttachment.fileName : "",
          subject: res.subject,
          content: res.contentCombined,
          rank: res.rank,
          stage: res.stageLabel,
          points: res.points,
          s1: res.scores.s1,
          s2: res.scores.s2,
          s3: res.scores.s3,
          s4: res.scores.s4,
          evidence: res.evidenceSummary,
          imgMeta: res.imgMeta,
          hash: res.hash
        }).then(function (sRes) {
          res._sheetSaved = !!(sRes && sRes.saved);
          var submitModeLabel = noteSubmitMode === "attach"
            ? "添付資料のみ"
            : (noteSubmitMode === "text" ? "入力のみ" : "添付資料＋入力");
          var _attClean = (showAttach && lastAttachment && lastAttachment.extractedText) ? ((iq && typeof iq.sanitizeExtractedText === "function") ? iq.sanitizeExtractedText(lastAttachment.extractedText) : lastAttachment.extractedText) : "";
          var rawBodyForSummary = bodyVal || _attClean || (showAttach ? "（手書きノート画像から解析）" : "");
          var cleanBodySum = String(rawBodyForSummary || "").replace(/\s+/g, " ").trim();
          if (cleanBodySum.length > 90) cleanBodySum = cleanBodySum.slice(0, 89) + "…";
          var cleanReflSum = String(rVal || "").replace(/\s+/g, " ").trim();
          if (cleanReflSum.length > 70) cleanReflSum = cleanReflSum.slice(0, 69) + "…";
          if (!cleanReflSum) {
            cleanReflSum = (res.reflectionSource === "attachment_text" || res.reflectionSource === "attachment_photo")
              ? "（添付資料内に記載）"
              : "（未記入）";
          }
          res._p74Meta = {
            createdAt: fmtP74DateTime(today),
            printedAt: "",
            school: profileCache.school || "",
            elemSchool: "",
            jrHighSchool: "",
            grade: res.gradeLabel || profileCache.grade || "",
            cls: profileCache.cls || "",
            num: profileCache.num || "",
            name: profileCache.name || "",
            subject: res.subject || (subjEl ? subjEl.value : curSubj),
            submitModeLabel: submitModeLabel,
            studyMinutes: showText ? parseInt(noteDraft.mins || "30", 10) : 0,
            effortTags: showText && Array.isArray(noteDraft.tags) ? noteDraft.tags.slice() : [],
            attachedFileName: (showAttach && lastAttachment && lastAttachment.fileName) ? lastAttachment.fileName : "",
            attachedMeta: (showAttach && lastAttachment && lastAttachment.metaText) ? lastAttachment.metaText : "",
            bodySummary: cleanBodySum,
            reflSummary: cleanReflSum
          };
          if (showAttach && SL.V19HomeStudyPdfMultiGrowth && SL.V19HomeStudyPdfMultiGrowth.state) {
            var st19 = SL.V19HomeStudyPdfMultiGrowth.state;
            if (st19.stagedPages && st19.stagedPages[0] && st19.stagedPages[0].dataUrl) {
              res._p132ShotDataUrl = st19.stagedPages[0].dataUrl;
            }
          }
          lastNoticeResult = res;
          lastMetrics = null;
          lastAttachment = null;
          noteDraft.subject = "";
          profileCache._manualSubject = false;
          noteDraft.body = "";
          noteDraft.reflection = "";
          saveHomeStudyPrefs();
          renderCurrentTab();
          openEvalResultPopup(res);
          var isAttachScreen = (noteSubmitMode === "attach" || noteSubmitMode === "both" || !!(res && (res._p132ShotDataUrl || res._v23MultiPage || (res._p74Meta && res._p74Meta.attachedFileName))));
          if (!isAttachScreen && SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(res);
          }
        });
      });
    }
  }

  function getGameCategory(id, g) {
    if (g && g.cat) return g.cat;
    if (id === "slide" || id === "lights" || id === "code" || id === "sudoku4" || id === "hanoi" || id === "maze") return "puzzle";
    if (id === "math" || id === "clock" || id === "fraction" || id === "pattern") return "math";
    if (id === "wordchain" || id === "kanjibuild" || id === "typing" || id === "daily") return "lang";
    return "action";
  }

  function renderParkTab(container) {
    try { if (SL.V17Park100 && SL.V17Park100.clearActiveTimers) SL.V17Park100.clearActiveTimers(); } catch (_) {}
    var bonus = getTodayBonus(), season = getSeasonEvent();
    var baseOrder = ["slide", "memory", "lights", "code", "simon", "math", "garden", "daily"];
    var allKeys = baseOrder.filter(function (id) { return !!registeredGames[id]; });
    Object.keys(registeredGames).forEach(function (id) { if (allKeys.indexOf(id) < 0) allKeys.push(id); });
    var clearedMap = (parkData && parkData.stats && parkData.stats.clearedGames) || {};
    var clearedCount = allKeys.filter(function (id) { return (clearedMap[id] || 0) > 0; }).length;
    var kw = String(parkSearchKw || "").trim().toLowerCase();

    var filtered = allKeys.filter(function (id) {
      var g = registeredGames[id];
      if (!g) return false;
      if (parkCatFilter !== "all" && getGameCategory(id, g) !== parkCatFilter) return false;
      if (parkOnlyUncleared && (clearedMap[id] || 0) > 0) return false;
      if (kw) {
        var hay = (String(g.name || "") + " " + String(g.desc || "") + " " + String(id)).toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
    if (filtered.length && filtered.indexOf(currentGameId) < 0) currentGameId = filtered[0];

    var countByCat = function (cid) {
      return allKeys.filter(function (id) { return getGameCategory(id, registeredGames[id]) === cid; }).length;
    };
    var cats = [
      { id: "all", label: "🎡 すべて(" + allKeys.length + ")" },
      { id: "tv", label: "📺 TVクイズ風(" + countByCat("tv") + ")" },
      { id: "tube", label: "🎬 動画企画風(" + countByCat("tube") + ")" },
      { id: "net", label: "🌐 ネット思考(" + countByCat("net") + ")" },
      { id: "arcade", label: "🕹️ アーケード(" + countByCat("arcade") + ")" },
      { id: "puzzle", label: "🧩 パズル(" + countByCat("puzzle") + ")" },
      { id: "math", label: "🔢 算数(" + countByCat("math") + ")" },
      { id: "lang", label: "🔤 ことば(" + countByCat("lang") + ")" },
      { id: "action", label: "✨ 感覚(" + countByCat("action") + ")" }
    ];
    var catHtml = '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;">' + cats.map(function (c) {
      return '<button type="button" class="v14-pk-tab ' + (parkCatFilter === c.id ? "active" : "") + '" style="font-size:11px;padding:4px 8px;" data-pcat="' + c.id + '">' + esc(c.label) + '</button>';
    }).join("") + '</div>';

    var toolRow =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:7px;">' +
      '  <input type="text" id="v14-pk-search" class="v14-pk-input" style="flex:1 1 180px;max-width:280px;padding:5px 9px;font-size:12px;" placeholder="🔍 ゲーム名・キーワード検索…" value="' + esc(parkSearchKw) + '">' +
      '  <button type="button" id="v14-pk-uncleared" class="v14-pk-tab ' + (parkOnlyUncleared ? "active" : "") + '" style="font-size:11.5px;padding:4px 9px;">' + (parkOnlyUncleared ? "⭐ 未クリアのみ:ON" : "⭐ 未クリアのみ") + '</button>' +
      '  <button type="button" id="v14-pk-rand" class="v14-pk-btn" style="font-size:11.5px;padding:4px 10px;">🎲 おまかせ1種目</button>' +
      '  <span class="v14-pk-pill">🏆 制覇 ' + clearedCount + ' / ' + allKeys.length + '種</span>' +
      '</div>';

    var navHtml = filtered.length
      ? filtered.map(function (id) {
          var g = registeredGames[id];
          if (!g) return "";
          var doneMark = (clearedMap[id] || 0) > 0 ? " ✅" : "";
          return '<button type="button" class="v14-pk-tab ' + (currentGameId === id ? "active" : "") + '" style="font-size:11.5px;padding:4px 8px;" data-gid="' + id + '">' + esc(g.icon + " " + g.name + doneMark) + '</button>';
        }).join("")
      : '<div style="font-size:12px;color:#94a3b8;padding:6px;">条件に一致するミニゲームがありません。検索や絞込を解除してください。</div>';

    var gf = parkData.gifts;
    var bar =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:11.5px;">' +
      '<span class="v14-pk-pill">' + esc(season.icon + " " + season.name) + '</span>' +
      '<span class="v14-pk-pill">✨ ' + esc(bonus.title) + '</span>' +
      '<span class="v14-pk-pill">🎁 ヒント券:' + (gf.hintTicket || 0) + ' ／ 星のたね:' + (gf.starSeed || 0) + ' ／ 星王のあかし:' + (gf.goldenBadge || 0) + '</span>' +
      '</div>';

    var _curGameObj = registeredGames[currentGameId];
    var _pkPickerOpen = (typeof SL.V14StudyPark._pkPickerOpen === "boolean") ? SL.V14StudyPark._pkPickerOpen : false;
    var _pkTopBar =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;padding:5px 10px;border-radius:9px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.45);">' +
      '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '    <strong style="color:#fef08a;font-size:13.5px;">' + (_curGameObj ? esc(_curGameObj.icon + " " + _curGameObj.name) : "ミニゲーム広場") + '</strong>' +
      '    <span class="v14-pk-pill">🏆 制覇 ' + clearedCount + ' / ' + allKeys.length + '種</span>' +
      '  </div>' +
      '  <button type="button" id="v14-pk-toggle-list" class="v14-pk-btn ' + (_pkPickerOpen ? 'sec' : '') + '" style="font-size:11.5px;padding:4px 10px;">' + (_pkPickerOpen ? '▲ いちらんをとじる' : '📋 ほかのゲームをえらぶ') + '</button>' +
      '</div>';
    var _pkPickerHtml =
      '<div id="v14-pk-picker-wrap" style="display:' + (_pkPickerOpen ? 'block' : 'none') + ';margin-bottom:6px;">' +
      bar + catHtml + toolRow +
      '<div class="v14-pk-game-nav" style="max-height:160px;overflow-y:auto;padding:6px;border-radius:10px;background:rgba(2,6,23,0.45);border:1px solid rgba(148,163,184,0.22);">' + navHtml + '</div>' +
      '</div>';
    container.innerHTML = _pkTopBar + _pkPickerHtml + '<div id="v14-pk-game-stage"></div>';

    container.querySelectorAll("[data-pcat]").forEach(function (b) {
      b.addEventListener("click", function () { parkCatFilter = b.getAttribute("data-pcat"); playSE("cursor"); renderParkTab(container); });
    });
    var tglListBtn = container.querySelector("#v14-pk-toggle-list");
    if (tglListBtn) tglListBtn.addEventListener("click", function () { SL.V14StudyPark._pkPickerOpen = !SL.V14StudyPark._pkPickerOpen; playSE("cursor"); renderParkTab(container); });
    container.querySelectorAll("[data-gid]").forEach(function (b) {
      b.addEventListener("click", function () { currentGameId = b.getAttribute("data-gid"); SL.V14StudyPark._pkPickerOpen = false; playSE("cursor"); renderParkTab(container); });
    });
    var sInp = container.querySelector("#v14-pk-search");
    if (sInp) sInp.addEventListener("input", function () { parkSearchKw = sInp.value || ""; renderParkTab(container); });
    var uncBtn = container.querySelector("#v14-pk-uncleared");
    if (uncBtn) uncBtn.addEventListener("click", function () { parkOnlyUncleared = !parkOnlyUncleared; playSE("cursor"); renderParkTab(container); });
    var rndBtn = container.querySelector("#v14-pk-rand");
    if (rndBtn) rndBtn.addEventListener("click", function () {
      var pool = filtered.length ? filtered : allKeys;
      if (pool.length) { currentGameId = pool[Math.floor(Math.random() * pool.length)]; playSE("spark"); renderParkTab(container); }
    });
    var stage = container.querySelector("#v14-pk-game-stage");
    var game = registeredGames[currentGameId];
    if (game && typeof game.render === "function") game.render(stage, SL.V14StudyPark);
    else stage.innerHTML = '<div class="v14-pk-card">ゲームを読み込み中です…</div>';
  }

  function renderPrizesTab(container) {
    var prizes = buildPrizeCatalog();
    var html = '<div class="v14-pk-card"><strong style="color:#fde047;">🎁 ごほうび交換所（RPG本編へ即時反映）</strong><div id="v14-pz-msg" style="font-size:12.5px;color:#4ade80;margin-top:4px;"></div><div class="v14-pk-grid2" style="margin-top:8px;">';
    prizes.forEach(function (p, idx) {
      var _isStudyKey = (p.kind === "study_key");
      var _ownedKey = _isStudyKey && hasGameItem(p.itemName || p.name);
      var _brd = _isStudyKey ? "rgba(250,204,21,.75)" : "#475569";
      html += '<div style="background:rgba(30,41,59,.82);border:1px solid ' + _brd + ';border-radius:10px;padding:9px;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div><div style="font-weight:700;font-size:13px;">' + esc(p.name) + '</div><div style="font-size:11.5px;color:#cbd5e1;">' + esc(p.desc) + '</div></div>' +
        '<button type="button" class="v14-pk-btn' + (_ownedKey ? ' sec' : '') + '" data-pidx="' + idx + '"' + (_ownedKey ? ' disabled' : '') + '>' + (_ownedKey ? '✅ 所持済' : (p.cost + ' pt')) + '</button></div>';
    });
    html += '</div></div><div class="v14-pk-card"><strong style="color:#fde047;">🎨 パーク背景テーマ（全12種コレクション）</strong><div class="v14-pk-grid4" style="margin-top:8px;">';
    PARK_THEMES.forEach(function (th, idx) {
      var owned = !!parkData.ownedThemes[th.id], active = parkData.activeTheme === th.id;
      html += '<div style="border-radius:10px;padding:9px;border:2px solid ' + (active ? "#38bdf8" : "#475569") + ';background:' + th.bg + ';">' +
        '<div style="font-weight:700;font-size:12px;">' + esc(th.name) + '</div>' +
        '<button type="button" class="v14-pk-btn ' + (owned ? "sec" : "") + '" style="margin-top:6px;width:100%;font-size:11.5px;" data-tidx="' + idx + '">' +
        (active ? "使用中" : (owned ? "着せ替える" : (th.cost + " pt"))) + '</button></div>';
    });
    html += '</div></div>';
    container.innerHTML = html;
    var msgEl = container.querySelector("#v14-pz-msg");
    container.querySelectorAll("[data-pidx]").forEach(function (b) {
      b.addEventListener("click", function () { var r = exchangePrize(prizes[Number(b.getAttribute("data-pidx"))]); msgEl.style.color = r.ok ? "#4ade80" : "#fca5a5"; msgEl.textContent = r.msg; });
    });
    container.querySelectorAll("[data-tidx]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = exchangePrize(Object.assign({ kind: "theme" }, PARK_THEMES[Number(b.getAttribute("data-tidx"))]));
        msgEl.style.color = r.ok ? "#4ade80" : "#fca5a5"; msgEl.textContent = r.msg;
        if (r.ok) renderPrizesTab(container);
      });
    });
  }

  function renderAchTab(container) {
    var unlocked = Object.keys(parkData.unlockedAch || {}).length, st = parkData.stats;
    var html =
      '<div class="v14-pk-card"><strong style="color:#fde047;">🏆 学習＆パーク実績（' + unlocked + ' / ' + ACHIEVEMENTS_100.length + ' 達成）</strong>' +
      '<div class="v14-pk-grid4" style="margin-top:8px;font-size:12px;">' +
      '<div>パークLv：<strong>Lv.' + getParkLevel() + ' / 20</strong></div>' +
      '<div>最高ノートランク：<strong>Rank ' + (st.bestNoteRank || 0) + '</strong></div>' +
      '<div>累計獲得スター：<strong>' + (st.totalEarned || 0).toLocaleString() + ' pt</strong></div>' +
      '<div>デイリー最高：<strong>' + (st.dailyBestScore || 0) + ' 点</strong></div></div></div>' +
      '<div class="v14-pk-card"><div class="v14-pk-grid4">';
    ACHIEVEMENTS_100.forEach(function (a) {
      var done = !!parkData.unlockedAch[a.id], cur = Number(st[a.key] || 0);
      html += '<div style="padding:7px;border-radius:8px;border:1px solid ' + (done ? "#4ade80" : "#334155") + ';background:' + (done ? "rgba(74,222,128,.15)" : "rgba(15,23,42,.55)") + ';font-size:11.5px;">' +
        '<div style="color:#93c5fd;font-size:10.5px;">#' + a.no + ' ' + esc(a.cat) + '</div>' +
        '<div style="font-weight:700;">' + (done ? "🏆 " : "🔒 ") + esc(a.name) + '</div>' +
        '<div style="color:#cbd5e1;">進捗: ' + Math.min(cur, a.target) + '/' + a.target + '（+' + a.reward + 'pt）</div></div>';
    });
    html += '</div></div>';
    container.innerHTML = html;
  }

  function renderSheetTab(container) {
    var iq = SL.V14StudyInquiry100;
    var curUrl = iq ? iq.getSheetEndpoint() : "", connected = iq && iq.isSheetConnected();
    container.innerHTML =
      '<div class="v14-pk-card"><strong style="color:#fde047;">📊 Googleスプレッドシート連携設定（任意）</strong>' +
      '<p style="font-size:12.5px;color:#cbd5e1;line-height:1.6;">スプレッドシートを作成して GAS ウェブアプリURLを登録するまでは、家庭学習の記録（年月日・学校名・氏名・内容・根拠など）は<strong>一切保存されません</strong>。<br>準備ができたら URL を貼り付けて保存してください。</p>' +
      '<div style="margin:8px 0;">現在状態：<strong style="color:' + (connected ? "#4ade80" : "#fbbf24") + ';">' + (connected ? "接続済み（提出時に自動送信・保存）" : "未接続（学習記録の保存停止中）") + '</strong></div>' +
      '<input id="v14-sh-url" class="v14-pk-input" value="' + esc(curUrl) + '" placeholder="https://script.google.com/macros/s/....../exec">' +
      '<div style="display:flex;gap:8px;margin-top:8px;"><button type="button" id="v14-sh-save" class="v14-pk-btn">URLを保存して連携ON</button><button type="button" id="v14-sh-clear" class="v14-pk-btn sec">連携を解除（保存しない）</button></div>' +
      '<div id="v14-sh-msg" style="font-size:12px;margin-top:8px;color:#93c5fd;"></div></div>';
    var msg = container.querySelector("#v14-sh-msg");
    container.querySelector("#v14-sh-save").addEventListener("click", function () {
      var r = iq.setSheetEndpoint((container.querySelector("#v14-sh-url") ? container.querySelector("#v14-sh-url").value : ""));
      msg.style.color = r.ok ? "#4ade80" : "#fca5a5"; msg.textContent = r.message;
      if (r.ok) renderSheetTab(container);
    });
    container.querySelector("#v14-sh-clear").addEventListener("click", function () {
      var r = iq.setSheetEndpoint(""); msg.style.color = "#fbbf24"; msg.textContent = r.message;
      renderSheetTab(container);
    });
  }

  function syncHomeStudyBgmMute() {
    try {
      var isNoteOpen = !!(modalEl && modalEl.classList && modalEl.classList.contains("open") && currentTab === "note");
      var isEvalPopOpen = !!(typeof document !== "undefined" && document.getElementById("v14-p74-eval-popup"));
      var shouldMute = isNoteOpen || isEvalPopOpen;
      if (SL.Audio && typeof SL.Audio.setBGMSuppressed === "function") {
        SL.Audio.setBGMSuppressed(shouldMute, "home_study");
      }
      if (shouldMute && SL.V14QuizBGM && typeof SL.V14QuizBGM.stopAllForField === "function") {
        SL.V14QuizBGM.stopAllForField();
      }
    } catch (_) {}
  }

  function renderCurrentTab() {
    if (!modalEl) return;
    syncHomeStudyBgmMute();
    refreshHeader(); applyActiveTheme();
    modalEl.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === currentTab); });
    var body = modalEl.querySelector(".v14-pk-body");
    if (!body) return;
    if (currentTab === "note") renderNoteTab(body);
    else if (currentTab === "park") renderParkTab(body);
    else if (currentTab === "prizes") renderPrizesTab(body);
    else if (currentTab === "ach") renderAchTab(body);
    else if (currentTab === "megahub") {
      if (SL.V17MegaHub && SL.V17MegaHub.renderInto) SL.V17MegaHub.renderInto(body, false);
      else body.innerHTML = '<div class="v14-pk-card">大型学習ゲーム館を読み込み中です…</div>';
    }
    else if (currentTab === "synergy") {
      if (SL.StudySynergy && SL.StudySynergy.renderInto) SL.StudySynergy.renderInto(body);
      else body.innerHTML = '<div class="v14-pk-card">学び連動モジュールを読み込み中です…</div>';
    }
    else if (currentTab === "sheet") renderSheetTab(body);
  }

  function ensureModal() {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = MODAL_ID;
      modalEl.innerHTML =
        '<div class="v14-pk-box">' +
        '  <div class="v14-pk-head">' +
        '    <div><strong style="font-size:16px;color:#fef08a;">✨ ミニゲーム広場 ＆ 家庭学習ノート評価</strong> <span id="v14-pk-hdr-lv" class="v14-pk-pill"></span></div>' +
        '    <div style="display:flex;align-items:center;gap:8px;"><span id="v14-pk-hdr-pt" style="font-size:15px;font-weight:800;color:#4ade80;"></span><button type="button" id="v14-pk-close" class="v14-pk-btn sec">✕ とじる</button></div>' +
        '  </div>' +
        '  <div class="v14-pk-tabs">' +
        '    <button type="button" class="v14-pk-tab" data-tab="note">📓 家庭学習ノート</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="park">🎡 ミニゲーム広場</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="megahub">🎮 大型ゲーム館</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="prizes">🎁 ごほうび交換＆テーマ</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="ach">🏆 戦績＆100実績</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="synergy">🌟 学び連動</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="sheet">📊 シート連携設定</button>' +
        '  </div>' +
        '  <div class="v14-pk-body"></div>' +
        '</div>';
      document.body.appendChild(modalEl);
      var _pkCl = modalEl.querySelector("#v14-pk-close"); if (_pkCl) _pkCl.addEventListener("click", close);
      modalEl.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (b) {
        b.addEventListener("click", function () { currentTab = b.getAttribute("data-tab"); playSE("cursor"); renderCurrentTab(); });
      });
      if (typeof MutationObserver === "function") {
        try {
          var _bgmMo = new MutationObserver(function () { syncHomeStudyBgmMute(); });
          _bgmMo.observe(modalEl, { attributes: true, attributeFilter: ["class"] });
        } catch (_) {}
      }
    }
    return modalEl;
  }

  function isBlockedByGame() {
    try {
      if (SL.V18FullscreenPro || SL.V18HomeStudyRestore) return false;
      var bo = document.getElementById("battle-overlay");
      if (bo && bo.classList && bo.classList.contains("open")) return true;
    } catch (_) {}
    return false;
  }

  function open(tab) {
    if (isBlockedByGame()) return false;
    loadParkData();
    loadHomeStudyPrefs();
    var m = ensureModal();
    if (!m) return false;
    if (tab) currentTab = tab;
    if (currentTab === "note") {
      noteDraft.subject = "";
      profileCache._manualSubject = false;
    }
    parkData.seasonVisited[String(new Date().getMonth() + 1)] = true;
    saveParkData();
    m.classList.add("open");
    renderCurrentTab();
    syncHomeStudyBgmMute();
    return true;
  }

  function close() {
    if (modalEl) modalEl.classList.remove("open");
    syncHomeStudyBgmMute();
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) {}
  }

  function mountLauncherButton() {
    if (typeof document === "undefined" || !document.body || document.getElementById(BTN_ID)) return;
    ensureStyles();
    var btn = document.createElement("button");
    btn.type = "button"; btn.id = BTN_ID; btn.innerHTML = "🎡 ミニゲーム広場";
    btn.title = "ミニゲーム広場と家庭学習ノートを開きます";
    btn.addEventListener("click", function () { open("park"); });
    document.body.appendChild(btn);
    function syncParkBtnVis() {
      var b = document.getElementById(BTN_ID);
      if (!b) return;
      var inBattle = isBlockedByGame();
      b.classList.toggle("v14-battle-hidden", inBattle);
      b.classList.remove("v14-locked");
    }
    syncParkBtnVis();
    var iv = setInterval(syncParkBtnVis, 800);
    if (iv && iv.unref) iv.unref();
  }

  loadParkData();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLauncherButton);
    else mountLauncherButton();
  }

  SL.V14StudyPark = {
    _ver: 1,
    ACHIEVEMENTS_100: ACHIEVEMENTS_100,
    PARK_THEMES: PARK_THEMES,
    PARK_AREAS: PARK_AREAS,
    getData: function () { return parkData; },
    saveData: saveParkData,
    getParkLevel: getParkLevel,
    getCurrentArea: getCurrentArea,
    getTodayBonus: getTodayBonus,
    getSeasonEvent: getSeasonEvent,
    addPoints: addPoints,
    spendPoints: spendPoints,
    addGifts: addGifts,
    consumeGift: consumeGift,
    playSE: playSE,
    esc: esc,
    registerGame: registerGame,
    getRegisteredGames: function () { return Object.keys(registeredGames); },
    getGameCategory: getGameCategory,
    buildPrizeCatalog: buildPrizeCatalog,
    exchangePrize: exchangePrize,
    open: open,
    close: close
  };
  SL.V14Park = SL.V14StudyPark;
})();
/* V14_PARK_CORE_END */



/* === V14_P132L_SPLIT_TTS_PRINT_FIX === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132LBound) return;
  window.__slV14P132LBound = true;

  // スタイル注入（1枚目も2枚目以降と同じ横並び・印刷/PDF色分け・軽量化）
  if (!document.getElementById("v14-p132l-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132l-style";
    st.textContent = [
      ".v14-p132l-split{display:grid;grid-template-columns:minmax(260px,36%) minmax(0,1fr);gap:14px;align-items:start;}",
      "@media (max-width:860px){.v14-p132l-split{grid-template-columns:1fr;}}",
      ".v14-p132l-shot-pane{position:sticky;top:8px;}",
      ".v14-p74-eval-popup,.v23-p131-multipage-report,.v23-p132-page-sheet{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;}",
      ".v23-p132-page-sheet{content-visibility:auto;contain-intrinsic-size:560px;}",
      "#v14-p74-print-btn,#v14-p75-inline-print-btn,[data-v23-print-current],[data-v23-print-all]{background:#1d4ed8!important;border-color:#93c5fd!important;color:#fff!important;}",
      "#v19-p127-pdf-btn,[data-v23-pdf-current],[data-v23-pdf-all],[data-v23-top-single-pdf]{background:#047857!important;border-color:#6ee7b7!important;color:#fff!important;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }

  // 音声読み上げトグル（1回目：再生開始 / 2回目：停止）
  var activeBtn = null;
  var watchTimer = null;
  var suppressNextClick = false;

  function setIdle(btn){
    if (!btn) return;
    btn.dataset.v14Speaking = "0";
    btn.textContent = "🔊 評価を読み上げる";
    btn.style.background = "";
    btn.style.borderColor = "";
  }
  function setSpeaking(btn){
    if (!btn) return;
    btn.dataset.v14Speaking = "1";
    btn.textContent = "⏹️ 読み上げを停止";
    btn.style.background = "#b91c1c";
    btn.style.borderColor = "#fca5a5";
  }
  function isSpeakingNow(){
    try {
      var q = window.SL && window.SL.V14QuizTTS;
      if (q && typeof q.isSpeaking === "function" && q.isSpeaking()) return true;
      var u = window.SL && window.SL.V18UniversalTTS;
      if (u && typeof u.isSpeaking === "function" && u.isSpeaking()) return true;
      if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) return true;
    } catch(_) {}
    return false;
  }
  function stopSpeech(){
    if (watchTimer) { clearInterval(watchTimer); watchTimer = null; }
    try { var q = window.SL && window.SL.V14QuizTTS; if (q && typeof q.stop === "function") q.stop(); } catch(_) {}
    try { var u = window.SL && window.SL.V18UniversalTTS; if (u && typeof u.stop === "function") u.stop(); } catch(_) {}
    try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") window.speechSynthesis.cancel(); } catch(_) {}
    if (activeBtn) setIdle(activeBtn);
    activeBtn = null;
  }

  document.addEventListener("click", function(ev){
    var btn = ev && ev.target && ev.target.closest ? ev.target.closest(".v14-n-speak-res-btn,[data-v14-speak-eval]") : null;
    if (!btn) return;
    if (suppressNextClick) { suppressNextClick = false; return; }
    if (btn.dataset.v14Speaking === "1" || isSpeakingNow()) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      stopSpeech();
      return;
    }
    if (activeBtn && activeBtn !== btn) setIdle(activeBtn);
    activeBtn = btn;
    setSpeaking(btn);
    if (watchTimer) clearInterval(watchTimer);
    var ticks = 0;
    watchTimer = setInterval(function(){
      ticks++;
      if (!isSpeakingNow() && ticks >= 4) stopSpeech();
      else if (ticks >= 600) stopSpeech();
    }, 500);
  }, true);

  function pickShot(){
    var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
    var st = v19 && v19.state;
    if (!st) return "";
    var idx = Number(st.activePageIdx) || 0;
    var list = [
      st.activeEvalShots && st.activeEvalShots[idx] && st.activeEvalShots[idx].dataUrl,
      st.activeEvalShots && st.activeEvalShots[0] && st.activeEvalShots[0].dataUrl,
      st.stagedPages && st.stagedPages[idx] && st.stagedPages[idx].dataUrl,
      st.stagedPages && st.stagedPages[0] && st.stagedPages[0].dataUrl
    ];
    for (var i = 0; i < list.length; i++) {
      if (typeof list[i] === "string" && list[i].length > 32) return list[i];
    }
    return "";
  }

  // 1枚目の添付資料を評価カード群の「左側」へ横並び配置
  function normalizeFirstSplitLayout(){
    var pop = document.getElementById("v14-p74-eval-popup");
    if (!pop) return;
    var body = pop.querySelector("#v14-p74-popup-body") || pop;
    var wrap = body.querySelector("[data-p132-shot-wrap='1']");
    var src = pickShot();

    if (!wrap && src) {
      wrap = document.createElement("div");
      wrap.setAttribute("data-p132-shot-wrap", "1");
      wrap.style.cssText = "padding:10px;border-radius:10px;background:rgba(2,6,23,.65);border:1px solid rgba(148,163,184,.45);text-align:center;";
      var cap = document.createElement("div");
      cap.style.cssText = "font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;";
      cap.textContent = "📎 添付資料（1ページ目・自主学習ノート）";
      var img = document.createElement("img");
      img.setAttribute("data-p132-shot-img", "1");
      img.alt = "添付資料";
      img.decoding = "async";
      img.loading = "eager";
      img.src = src;
      img.style.cssText = "max-width:100%;max-height:520px;border-radius:6px;object-fit:contain;";
      wrap.appendChild(cap);
      wrap.appendChild(img);
    }
    if (!wrap) return;

    var imgEl = wrap.querySelector("img");
    if (imgEl && src && imgEl.getAttribute("src") !== src) {
      imgEl.decoding = "async";
      imgEl.src = src;
    }

    // すでに横並びラッパーに入っていればスキップ
    var split = body.querySelector(":scope > .v14-p132l-split");
    if (!split) {
      var evalTarget = body.querySelector(".v14-pk-ev-box") || body.lastElementChild;
      if (evalTarget && evalTarget !== wrap) {
        split = document.createElement("div");
        split.className = "v14-p132l-split";
        var leftPane = document.createElement("div");
        leftPane.className = "v14-p132l-shot-pane";
        var rightPane = document.createElement("div");
        rightPane.className = "v14-p132l-eval-pane";
        body.insertBefore(split, evalTarget);
        leftPane.appendChild(wrap);
        rightPane.appendChild(evalTarget);
        split.appendChild(leftPane);
        split.appendChild(rightPane);
      }
    } else {
      var firstPane = split.firstElementChild;
      if (firstPane && wrap.parentNode !== firstPane) firstPane.appendChild(wrap);
    }
    wrap.style.display = "";
  }

  var isScrolling = false;
  var scrollTimer = null;
  window.addEventListener("scroll", function(){
    isScrolling = true;
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function(){ isScrolling = false; }, 180);
  }, { passive: true });

  document.addEventListener("click", function(){
    setTimeout(normalizeFirstSplitLayout, 60);
  }, true);

  setInterval(function(){
    if (isScrolling) return;
    if (document.getElementById("v14-p74-eval-popup")) normalizeFirstSplitLayout();
  }, 2500);
})();
/* === V14_P132M_PRINT_PDF_NORMALIZE === */
(function(){
  if (typeof document === "undefined" || window.__slV14PrintPdfNorm) return;
  window.__slV14PrintPdfNorm = true;
  function normalizeActionButtons(){
    var roots = [
      document.getElementById("v14-p74-eval-popup"),
      document.querySelector(".v14-p75-inline-result-wrap"),
      document.querySelector(".v23-p131-multipage-report")
    ].filter(Boolean);
    for (var i = 0; i < roots.length; i++) {
      var r = roots[i];
      r.querySelectorAll("button,[role=button]").forEach(function(el){
        var txt = (el.textContent || "").trim();
        var id = el.id || "";
        var isPdf = /pdf/i.test(id) || el.hasAttribute("data-p127-pdf-btn") || el.hasAttribute("data-v23-pdf-current") || el.hasAttribute("data-v23-pdf-all") || el.hasAttribute("data-v23-top-single-pdf") || txt.indexOf("PDF") !== -1;
        var isPrint = !isPdf && (/print/i.test(id) || el.hasAttribute("data-v23-print-current") || el.hasAttribute("data-v23-print-all") || txt.indexOf("印刷") !== -1);
        if (isPdf) {
          el.setAttribute("data-sl-action", "pdf");
          el.style.setProperty("background", "#047857", "important");
          el.style.setProperty("border-color", "#6ee7b7", "important");
          el.style.setProperty("color", "#ffffff", "important");
          if (txt.indexOf("PDF保存") === -1 && txt.indexOf("PDFとして保存") === -1) {
            el.textContent = "PDF保存（A4横・端末DL）";
          }
        } else if (isPrint) {
          el.setAttribute("data-sl-action", "print");
          el.style.setProperty("background", "#1d4ed8", "important");
          el.style.setProperty("border-color", "#93c5fd", "important");
          el.style.setProperty("color", "#ffffff", "important");
          if (txt.indexOf("横") === -1) {
            el.textContent = "印刷（A4横・プレビュー）";
          }
        }
      });
    }
  }
  document.addEventListener("click", function(){ setTimeout(normalizeActionButtons, 80); }, true);
  setInterval(function(){
    if (document.getElementById("v14-p74-eval-popup") || document.querySelector(".v23-p131-multipage-report")) {
      normalizeActionButtons();
    }
  }, 2000);
})();
/* === V14_P132N_LAYOUT_SUBJECT_LAZY === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132NBound) return;
  window.__slV14P132NBound = true;
  if (!document.getElementById("v14-p132n-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132n-style";
    st.textContent = [
      "#v14-p74-eval-popup{max-height:94vh;overflow:auto;box-sizing:border-box;}",
      ".v14-p132l-split{display:grid;grid-template-columns:minmax(240px,30%) minmax(0,1fr);gap:12px;align-items:start;}",
      ".v14-p132l-shot-pane{position:static;}",
      ".v14-p132l-eval-pane{min-width:0;overflow-x:auto;}",
      ".v14-p132l-eval-pane .p-cards,.v14-p132l-eval-pane [class*=area-grid]{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;}",
      "@media (max-width:900px){.v14-p132l-split{grid-template-columns:1fr;}}",
      ".v14-p132n-lazy-hidden{display:none!important;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
  function syncSubjectReeval(sel){
    if (!sel) return;
    var nextSubj = String(sel.value || "").trim();
    if (!nextSubj) return;
    var pop = document.getElementById("v14-p74-eval-popup");
    var v23 = window.SL && window.SL.V23HomeStudyMultiPageReportPdf;
    var iq = window.SL && window.SL.V14StudyInquiry100;
    try {
      if (v23 && typeof v23.setSubjectAndReevaluate === "function") {
        v23.setSubjectAndReevaluate(nextSubj);
      } else if (iq && typeof iq.evaluateStudyNote === "function") {
        var body = pop && pop.querySelector("#v14-p74-popup-body");
        var noteText = (body && (body.dataset.rawNoteText || body.innerText)) || "";
        var res = iq.evaluateStudyNote({ subject: nextSubj, text: noteText.slice(0, 4000) });
        if (res && body) {
          body.querySelectorAll("[data-subj-label],.v14-subj-badge").forEach(function(el){ el.textContent = nextSubj; });
        }
      }
    } catch(_) {}
    setTimeout(function(){ applyInitial3PageWindow(3); }, 120);
  }
  function applyInitial3PageWindow(limit){
    var maxShow = Number(limit) || 3;
    var roots = document.querySelectorAll(".v23-p131-multipage-report,.v23-p132-pages");
    roots.forEach(function(root){
      if (root.dataset.v14ShowAll === "1") return;
      var cards = Array.prototype.slice.call(root.querySelectorAll(".v23-p132-page-sheet,[data-page-index]"));
      if (cards.length <= maxShow) return;
      var unlocked = Number(root.dataset.v14UnlockedCount || maxShow);
      cards.forEach(function(card, idx){
        if (idx >= unlocked) {
          card.classList.add("v14-p132n-lazy-hidden");
          card.setAttribute("data-v14-deferred", "1");
        } else {
          card.classList.remove("v14-p132n-lazy-hidden");
          card.removeAttribute("data-v14-deferred");
        }
      });
      var remain = Math.max(0, cards.length - unlocked);
      var bar = root.querySelector("[data-v14-lazy-bar='1']");
      if (!bar && remain > 0) {
        bar = document.createElement("div");
        bar.setAttribute("data-v14-lazy-bar", "1");
        bar.style.cssText = "margin:12px 0;padding:10px 14px;border-radius:10px;background:#0f172a;border:1px solid #38bdf8;display:flex;flex-wrap:wrap;gap:8px;align-items:center;";
        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.setAttribute("data-v14-next-pages", "1");
        nextBtn.style.cssText = "padding:8px 14px;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:800;border:none;cursor:pointer;";
        var jumpInp = document.createElement("input");
        jumpInp.type = "number";
        jumpInp.min = "1";
        jumpInp.max = String(cards.length);
        jumpInp.placeholder = "ページ番号";
        jumpInp.style.cssText = "width:96px;padding:7px 10px;border-radius:8px;border:1px solid #64748b;background:#1e293b;color:#fff;";
        var jumpBtn = document.createElement("button");
        jumpBtn.type = "button";
        jumpBtn.textContent = "指定ページを表示";
        jumpBtn.style.cssText = "padding:8px 12px;border-radius:8px;background:#047857;color:#fff;font-weight:800;border:none;cursor:pointer;";
        jumpBtn.addEventListener("click", function(){
          var p = Math.max(1, Math.min(cards.length, Number(jumpInp.value) || 1));
          root.dataset.v14UnlockedCount = String(Math.max(Number(root.dataset.v14UnlockedCount || maxShow), p));
          applyInitial3PageWindow(maxShow);
          var target = cards[p - 1];
          if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
        });
        nextBtn.addEventListener("click", function(){
          var cur = Number(root.dataset.v14UnlockedCount || maxShow);
          root.dataset.v14UnlockedCount = String(Math.min(cards.length, cur + 3));
          applyInitial3PageWindow(maxShow);
        });
        bar.appendChild(nextBtn);
        bar.appendChild(jumpInp);
        bar.appendChild(jumpBtn);
        root.appendChild(bar);
      }
      if (bar) {
        var nb = bar.querySelector("[data-v14-next-pages='1']");
        if (nb) {
          nb.textContent = remain > 0 ? ("次の3ページを表示（残り " + remain + " ページ）") : "全ページ表示中";
          nb.disabled = remain === 0;
        }
      }
    });
  }
  document.addEventListener("change", function(ev){
    var t = ev && ev.target;
    if (!t || t.tagName !== "SELECT") return;
    var lbl = (t.closest("label") && t.closest("label").textContent) || t.id || t.name || "";
    if (/教科|subject/i.test(lbl) || t.closest("#v14-p74-eval-popup")) syncSubjectReeval(t);
  }, true);
  setInterval(function(){ applyInitial3PageWindow(3); }, 2000);
})();
/* === V14_P132S_SCROLL_SAFE_FX === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132SBound) return;
  window.__slV14P132SBound = true;
  window.__slV14Scrolling = false;
  var scrollTimer = null;
  function setScrolling(active){
    window.__slV14Scrolling = active;
    var roots = document.querySelectorAll("#v14-p74-eval-popup,.v23-p131-multipage-report,.v23-p132-pages");
    roots.forEach(function(el){
      if (active) el.setAttribute("data-sl-scrolling", "1");
      else el.removeAttribute("data-sl-scrolling");
    });
  }
  function onScrollAny(){
    if (!window.__slV14Scrolling) setScrolling(true);
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function(){ setScrolling(false); }, 180);
  }
  window.addEventListener("scroll", onScrollAny, { passive: true, capture: true });
  document.addEventListener("scroll", onScrollAny, { passive: true, capture: true });
  document.addEventListener("touchmove", onScrollAny, { passive: true, capture: true });
  document.addEventListener("wheel", onScrollAny, { passive: true, capture: true });

  if (!document.getElementById("v14-p132s-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132s-style";
    st.textContent = [
      "#v14-p74-eval-popup,.v14-p75-inline-result-wrap,.v23-p131-multipage-report{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 16px 40px rgba(2,6,23,.58);}",
      ".v23-p132-page-sheet,.v14-pk-ev-box,.v14-p132l-shot-pane>div{box-shadow:0 8px 24px rgba(2,6,23,.36);}",
      "[data-sl-scrolling=\"1\"],[data-sl-scrolling=\"1\"] *{pointer-events:none!important;}",
      "[data-sl-scrolling=\"1\"] .v23-p132-page-sheet{backdrop-filter:none;-webkit-backdrop-filter:none;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
})();
/* === V14_P132U_ALL_SHOWN_SMOOTH === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132UBound) return;
  window.__slV14P132UBound = true;
  if (!document.getElementById("v14-p132u-smooth-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132u-smooth-style";
    st.textContent = [
      "#v14-p74-eval-popup,.v23-p131-multipage-report{-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scroll-behavior:auto;}",
      ".v23-p132-page-sheet[data-v23-hydrated=\"1\"],.v23-p132-page-sheet{content-visibility:visible;contain:layout style;transform:translateZ(0);}",
      "[data-sl-scrolling=\"1\"] .v23-p132-page-sheet,[data-sl-scrolling=\"1\"] .v14-pk-ev-box,[data-sl-scrolling=\"1\"] #v14-p74-eval-popup{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
})();
/* === V14_P132V_SCROLL_UNLOCK === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132VBound) return;
  window.__slV14P132VBound = true;
  window.__slV14Scrolling = false;
  document.querySelectorAll("[data-sl-scrolling]").forEach(function(el){
    el.removeAttribute("data-sl-scrolling");
  });
  if (!document.getElementById("v14-p132v-scroll-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132v-scroll-style";
    st.textContent = [
      "[data-sl-scrolling],[data-sl-scrolling] *{pointer-events:auto!important;}",
      "#v14-p74-eval-popup{max-height:92vh!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y pinch-zoom!important;transform:none!important;}",
      "#v14-p74-popup-body,.v23-p131-multipage-report{overflow:visible!important;max-height:none!important;transform:none!important;}",
      ".v23-p132-page-sheet{transform:none!important;content-visibility:auto;contain-intrinsic-size:560px;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
})();
/* === V14_P132W_EMPTY_NEXTSTEP_GUARD === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132WBound) return;
  window.__slV14P132WBound = true;
  function hasStagedAttachment(){
    var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
    var st = v19 && v19.state;
    if (st && Array.isArray(st.stagedPages) && st.stagedPages.length > 0) return true;
    var inputs = document.querySelectorAll("input[type=file]");
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].files && inputs[i].files.length > 0) return true;
    }
    return false;
  }
  function syncEmptyAttachmentNextStep(){
    if (window.__slV14Scrolling) return;
    var hasFile = hasStagedAttachment();
    var selectors = [
      ".v21-next-step-strip",
      "[data-v21-next-step]",
      "[data-v19-next-step]",
      ".v14-p132w-nextstep-box"
    ];
    document.querySelectorAll(selectors.join(",")).forEach(function(el){
      if (!hasFile) {
        el.setAttribute("data-v14-empty-hidden", "1");
        el.style.setProperty("display", "none", "important");
      } else if (el.getAttribute("data-v14-empty-hidden") === "1") {
        el.removeAttribute("data-v14-empty-hidden");
        el.style.removeProperty("display");
      }
    });
    if (!hasFile) {
      document.querySelectorAll("button,a").forEach(function(el){
        if (el.closest && el.closest("#v14-p74-eval-popup,.v23-p131-multipage-report")) return;
        var t = (el.textContent || "").trim();
        if (t.indexOf("を復習する") !== -1 && t.indexOf("重要単元") !== -1) {
          var box = el.closest("[class*=next],[class*=step],[data-next]") || el.parentElement;
          if (box && box.querySelectorAll("input[type=file]").length === 0) {
            box.setAttribute("data-v14-empty-hidden", "1");
            box.style.setProperty("display", "none", "important");
          }
        }
      });
    }
  }
  document.addEventListener("change", function(ev){
    if (ev && ev.target && ev.target.type === "file") {
      if (!ev.target.files || ev.target.files.length === 0) {
        try {
          var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
          if (v19 && v19.state) { v19.state.stagedPages = []; v19.state.activeEvalShots = []; }
        } catch(_) {}
      }
      setTimeout(syncEmptyAttachmentNextStep, 40);
    }
  }, true);
  setInterval(syncEmptyAttachmentNextStep, 1500);
})();
/* === V14_P132X_TOP_VISIBILITY === */
(function(){
  if (typeof document === "undefined" || window.__slV14P132XBound) return;
  window.__slV14P132XBound = true;
  if (!document.getElementById("v14-p132x-top-style")) {
    var st = document.createElement("style");
    st.id = "v14-p132x-top-style";
    st.textContent = [
      "#v14-p74-eval-overlay,.v14-p74-eval-backdrop{align-items:flex-start!important;padding-top:12px!important;padding-bottom:12px!important;overflow-y:auto!important;box-sizing:border-box!important;}",
      "#v14-p74-eval-popup{position:relative!important;top:0!important;margin:0 auto!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto!important;overflow-x:hidden!important;box-sizing:border-box!important;}",
      "#v14-p74-eval-popup>div:first-child,#v14-p74-popup-header,.v14-p74-top-bar{position:sticky!important;top:0!important;z-index:20!important;background:#0f172a!important;}",
      ".v14-p132l-split{grid-template-columns:minmax(220px,28%) minmax(0,1fr)!important;}",
      ".v14-p132l-eval-pane{overflow-x:visible!important;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
  function ensureTopVisible(){
    var pop = document.getElementById("v14-p74-eval-popup");
    if (!pop) return;
    pop.scrollTop = 0;
    var parent = pop.parentElement;
    if (parent && parent !== document.body) parent.scrollTop = 0;
  }
  document.addEventListener("click", function(){ setTimeout(ensureTopVisible, 120); }, true);
})();
