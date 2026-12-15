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
  var lastMetrics = null, lastNoticeResult = null, noteSubmitMode = "text", parkCatFilter = "all", parkSearchKw = "", parkOnlyUncleared = false;
  var profileCache = { school: "", cls: "", num: "", name: "" };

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
      ".v14-pk-game-nav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}";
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
    var iq = SL.V14StudyInquiry100;
    var gLabel = iq ? iq.gradeNumToLabel(iq.parseGradeNum("")) : "小5";
    var connected = iq && iq.isSheetConnected();
    var giftNames = { hintTicket: "ひらめきヒント券", starSeed: "星のお庭のたね", goldenBadge: "星王のあかし" };

    var html =
      '<div class="v14-pk-card">' +
      '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">' +
      '    <strong style="font-size:15px;color:#fde047;">📓 家庭学習ノート提出（100段階探究ランク評価）</strong>' +
      '    <span class="v14-pk-pill">' + (connected ? "📊 スプレッドシート保存: ON" : "🔒 スプレッドシート未接続（記録は保存しません）") + '</span>' +
      '  </div>' +
      '  <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">カメラがないパソコンでも<strong>「入力して提出」</strong>から家庭学習を送れます！ ノート写真で提出することもでき、問い・根拠・振り返りが探究的なほどランク(1〜100)とスターポイントが増えます。</div>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
      '    <button type="button" id="v14-n-mode-text" class="v14-pk-tab ' + (noteSubmitMode === "text" ? "active" : "") + '">⌨️ 入力して提出（カメラ不要・PC対応）</button>' +
      '    <button type="button" id="v14-n-mode-photo" class="v14-pk-tab ' + (noteSubmitMode === "photo" ? "active" : "") + '">📷 ノート写真＋入力で提出</button>' +
      '  </div>' +
      '  <div class="v14-pk-grid4" style="margin-bottom:8px;">' +
      '    <div><label style="font-size:11px;color:#93c5fd;">教科</label><select id="v14-n-subj" class="v14-pk-select">' +
      (iq ? iq.SUBJECTS : ["国語", "算数・数学", "理科", "社会", "英語・外国語", "情報・総合・その他"]).map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + '</option>'; }).join("") +
      '    </select></div>' +
      '    <div><label style="font-size:11px;color:#93c5fd;">学年（既習漢字に連動）</label><select id="v14-n-grade" class="v14-pk-select">' +
      ["小1", "小2", "小3", "小4", "小5", "小6", "中1", "中2", "中3"].map(function (g) { return '<option value="' + g + '"' + (g === gLabel ? " selected" : "") + '>' + g + '</option>'; }).join("") +
      '    </select></div>' +
      '    <div><label style="font-size:11px;color:#93c5fd;">学校名（シート連携用・任意）</label><input id="v14-n-school" class="v14-pk-input" value="' + esc(profileCache.school) + '" placeholder="例：〇〇小学校"></div>' +
      '    <div><label style="font-size:11px;color:#93c5fd;">クラス／番号／氏名（任意）</label><div style="display:flex;gap:4px;"><input id="v14-n-cls" class="v14-pk-input" style="width:32%;" value="' + esc(profileCache.cls) + '" placeholder="1組"><input id="v14-n-num" class="v14-pk-input" style="width:24%;" value="' + esc(profileCache.num) + '" placeholder="番"><input id="v14-n-name" class="v14-pk-input" style="width:44%;" value="' + esc(profileCache.name) + '" placeholder="氏名"></div></div>' +
      '  </div>' +
      (noteSubmitMode === "text"
        ? (
          '  <div style="margin-bottom:8px;padding:10px;border-radius:10px;background:rgba(14,165,233,0.12);border:1px solid rgba(56,189,248,0.45);">' +
          '    <label style="font-size:12px;color:#fde047;font-weight:700;">① 今日取り組んだ家庭学習の内容（必須・カメラ不要）</label>' +
          '    <textarea id="v14-n-body" rows="4" class="v14-pk-textarea" style="margin-top:4px;" placeholder="例：算数の分数のわり算を10問解いた。3/4 ÷ 2/5 は、割る数を逆数にして 3/4 × 5/2 = 15/8 と計算した。図をかいて面積で確かめると、なぜ逆数をかけるのかが分かった！"></textarea>' +
          '    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:6px;font-size:11.5px;color:#e2e8f0;">' +
          '      <span>⏱ 学習時間：</span>' +
          '      <select id="v14-n-mins" class="v14-pk-select" style="width:auto;padding:3px 8px;">' +
          '        <option value="15">約15分</option><option value="30" selected>約30分</option><option value="45">約45分</option><option value="60">60分以上</option>' +
          '      </select>' +
          '      <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="自分の言葉で要約"> 自分の言葉で要約</label>' +
          '      <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="例・式・図で整理"> 例・式・図で整理</label>' +
          '      <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="まちがい直し"> まちがい直し</label>' +
          '    </div>' +
          '    <div id="v14-n-charstat" style="font-size:11.5px;color:#93c5fd;margin-top:4px;">入力文字数：0文字（15文字以上から提出できます。具体的に書くほど高ランク！）</div>' +
          '  </div>'
        )
        : (
          '  <div style="margin-bottom:8px;">' +
          '    <label style="font-size:12px;color:#fde047;font-weight:700;">① 家庭学習ノートの写真（保存されません）</label>' +
          '    <input type="file" id="v14-n-file" accept="image/*" class="v14-pk-input" style="margin-top:4px;">' +
          '    <div id="v14-n-imgstat" style="font-size:11.5px;color:#94a3b8;margin-top:4px;">ノート写真を選ぶと書き込み量・色分け・図表構造を自動解析します。（カメラがない場合は上の「⌨️ 入力して提出」を選んでください）</div>' +
          '  </div>'
        )
      ) +
      '  <div class="v14-pk-grid2" style="margin-bottom:8px;">' +
      '    <div><label style="font-size:11.5px;color:#93c5fd;">② 今日の「問い・なぜ？」（疑問・予想）</label><textarea id="v14-n-q" rows="2" class="v14-pk-textarea" placeholder="例：なぜ分数のわり算は逆数をかけるのかな？"></textarea></div>' +
      '    <div><label style="font-size:11.5px;color:#93c5fd;">③ 根拠・比べたこと・自分の発見</label><textarea id="v14-n-d" rows="2" class="v14-pk-textarea" placeholder="例：図で面積を分けると〜だから納得できた！"></textarea></div>' +
      '  </div>' +
      '  <div style="margin-bottom:10px;">' +
      '    <label style="font-size:11.5px;color:#93c5fd;">④ ふり返り・次の疑問・生活とのつながり</label>' +
      '    <textarea id="v14-n-r" rows="2" class="v14-pk-textarea" placeholder="例：最初は難しいと思ったけど〜と分かった。次は小数でも試したい！"></textarea>' +
      '  </div>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
      '    <button type="button" id="v14-n-submit" class="v14-pk-btn">✨ 家庭学習を提出して判定＆スターポイントをうけとる！</button>' +
      '    <span id="v14-n-msg" style="font-size:12px;color:#fca5a5;"></span>' +
      '  </div>' +
      '</div>';

    if (lastNoticeResult) {
      var r = lastNoticeResult;
      var gBadges = Object.keys(r.gifts || {}).map(function (k) {
        return '<span class="v14-pk-pill">🎁 ' + esc(iq.toGradeReadableText(giftNames[k] || k, r.gradeNum)) + ' ×' + r.gifts[k] + '</span>';
      }).join(" ");
      var tPoints = iq.toGradeReadableText("獲得ポイント", r.gradeNum);
      var tEv = iq.toGradeReadableText("このランクになった具体的な根拠", r.gradeNum);
      var tAdv1 = iq.toGradeReadableText("もっとこうすればよい", r.gradeNum);
      var tAdv2 = iq.toGradeReadableText("次はこんなことにチャレンジしよう", r.gradeNum);

      html +=
        '<div class="v14-pk-ev-box">' +
        '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
        '    <div style="font-size:17px;font-weight:800;color:#fef08a;">🌟 ランク ' + r.rank + ' ／ 100（ステージ ' + r.stageNo + '：' + esc(r.stageTitleDisplay) + ' Lv.' + r.stageLv + '）</div>' +
        '    <div style="font-size:16px;font-weight:800;color:#4ade80;">⭐ ' + esc(tPoints) + '：＋' + r.points + ' pt ' + gBadges + '</div>' +
        '  </div>' +
        '  <div style="font-size:12.5px;font-weight:700;color:#93c5fd;margin:10px 0 6px;">【' + esc(tEv) + '】</div>' +
        '  <div class="v14-pk-grid2">' +
        r.evidenceItems.map(function (ev) {
          var pct = Math.round((ev.score / 25) * 100);
          return '<div style="background:rgba(15,23,42,.65);border-radius:8px;padding:8px;">' +
            '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>' + esc(ev.area) + '</span><span>' + ev.score + ' / 25</span></div>' +
            '<div class="v14-pk-bar-bg"><div class="v14-pk-bar-fg" style="width:' + pct + '%;"></div></div>' +
            '<div style="font-size:12px;color:#e2e8f0;margin-top:5px;line-height:1.45;">' + esc(ev.text) + '</div></div>';
        }).join("") +
        '  </div>' +
        '  <div class="v14-pk-adv-grid">' +
        '    <div class="v14-pk-adv1">🔧 <strong>' + esc(tAdv1) + '：</strong><br>' + esc(r.improveAdvice) + '</div>' +
        '    <div class="v14-pk-adv2">🚀 <strong>' + esc(tAdv2) + '：</strong><br>' + esc(r.challengeAdvice) + '</div>' +
        '  </div>' +
        '  <div style="margin-top:7px;font-size:11.5px;color:#94a3b8;">' +
        (r._sheetSaved ? "📊 Googleスプレッドシートへテキスト評価記録を保存しました（写真データは破棄済み）。" : "🔒 Googleスプレッドシート未接続のため、学習記録は保存されていません（スターポイントはパークで使えます）。") +
        '  </div>' +
        '</div>';
    }

    container.innerHTML = html;
    var fileInp = container.querySelector("#v14-n-file");
    var statEl = container.querySelector("#v14-n-imgstat");
    var msgEl = container.querySelector("#v14-n-msg");

    var btnModeText = container.querySelector("#v14-n-mode-text");
    var btnModePhoto = container.querySelector("#v14-n-mode-photo");
    if (btnModeText) btnModeText.addEventListener("click", function () { noteSubmitMode = "text"; playSE("cursor"); renderNoteTab(container); });
    if (btnModePhoto) btnModePhoto.addEventListener("click", function () { noteSubmitMode = "photo"; playSE("cursor"); renderNoteTab(container); });

    var bodyEl = container.querySelector("#v14-n-body");
    var charStatEl = container.querySelector("#v14-n-charstat");
    if (bodyEl && charStatEl) {
      var updChars = function () {
        var len = (bodyEl.value || "").trim().length;
        charStatEl.textContent = "入力文字数：" + len + "文字" + (len >= 15 ? " ✅ 提出できます！" : "（15文字以上から提出できます。具体的に書くほど高ランク！）");
      };
      bodyEl.addEventListener("input", updChars);
    }

    if (fileInp) {
      fileInp.addEventListener("change", function () {
        var f = fileInp.files && fileInp.files[0];
        if (!f) { lastMetrics = null; return; }
        statEl.textContent = "解析中…（写真は解析直後にメモリから破棄されます）";
        iq.analyzeImageFile(f).then(function (m) {
          lastMetrics = m;
          statEl.textContent = "✅ 解析完了（写真データ破棄済み）： " + m.metaText + (m.isBlank ? " ⚠書き込みが少なめです" : "");
          msgEl.textContent = "";
        }).catch(function (err) {
          lastMetrics = null;
          statEl.textContent = "⚠ " + (err && err.message ? err.message : "画像解析に失敗しました");
        });
      });
    }

    var subBtn = container.querySelector("#v14-n-submit");
    if (subBtn) {
      subBtn.addEventListener("click", function () {
        var qVal = (container.querySelector("#v14-n-q").value || "").trim();
        var dVal = (container.querySelector("#v14-n-d").value || "").trim();
        var rVal = (container.querySelector("#v14-n-r").value || "").trim();
        var bodyVal = bodyEl ? (bodyEl.value || "").trim() : "";

        if (noteSubmitMode === "photo") {
          if (!lastMetrics) { msgEl.textContent = "先に①家庭学習ノートの写真を選んでください。（カメラがない場合は上の「⌨️ 入力して提出」を使えます）"; playSE("wrong"); return; }
          if (iq.isDuplicateInSession(lastMetrics.hash)) { msgEl.textContent = "同じノート写真はすでに提出済みです。別のノートで挑戦しよう！"; playSE("wrong"); return; }
        } else {
          var totalChars = (bodyVal + qVal + dVal + rVal).length;
          if (bodyVal.length < 15 && totalChars < 20) {
            msgEl.textContent = "①家庭学習の内容を15文字以上入力してから提出ボタンを押してください。";
            playSE("wrong");
            return;
          }
        }

        profileCache.school = (container.querySelector("#v14-n-school").value || "").trim();
        profileCache.cls = (container.querySelector("#v14-n-cls").value || "").trim();
        profileCache.num = (container.querySelector("#v14-n-num").value || "").trim();
        profileCache.name = (container.querySelector("#v14-n-name").value || "").trim();

        var minsEl = container.querySelector("#v14-n-mins");
        var tags = [];
        container.querySelectorAll(".v14-n-tag:checked").forEach(function (ck) { tags.push(ck.value); });

        var res = iq.evaluateStudyNote({
          submitMode: noteSubmitMode,
          subject: container.querySelector("#v14-n-subj").value,
          grade: container.querySelector("#v14-n-grade").value,
          studyBody: bodyVal,
          studyMinutes: minsEl ? parseInt(minsEl.value, 10) : 0,
          effortTags: tags,
          question: qVal,
          discovery: dVal,
          reflection: rVal,
          imageMetrics: noteSubmitMode === "photo" ? lastMetrics : null
        });

        if (noteSubmitMode === "text" && iq.isDuplicateInSession(res.hash)) {
          msgEl.textContent = "同じ学習内容はすでに提出済みです。別の学習内容を入力して挑戦しよう！";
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
          date: ymd, school: profileCache.school || "未設定", grade: res.gradeLabel,
          cls: profileCache.cls, num: profileCache.num, name: profileCache.name || "匿名",
          subject: res.subject, content: res.contentCombined, rank: res.rank, stage: res.stageLabel,
          points: res.points, s1: res.scores.s1, s2: res.scores.s2, s3: res.scores.s3, s4: res.scores.s4,
          evidence: res.evidenceSummary, imgMeta: res.imgMeta, hash: res.hash
        }).then(function (sRes) {
          res._sheetSaved = !!(sRes && sRes.saved);
          lastNoticeResult = res;
          lastMetrics = null;
          renderCurrentTab();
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
      '  <button type="button" id="v14-pk-toggle-list" class="v14-pk-btn ' + (_pkPickerOpen ? 'sec' : '') + '" style="font-size:11.5px;padding:4px 10px;">' + (_pkPickerOpen ? '▲ 100種一覧をたたむ（画面最大化）' : '📋 他のミニゲーム(' + allKeys.length + '種)を選ぶ') + '</button>' +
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
      var r = iq.setSheetEndpoint(container.querySelector("#v14-sh-url").value);
      msg.style.color = r.ok ? "#4ade80" : "#fca5a5"; msg.textContent = r.message;
      if (r.ok) renderSheetTab(container);
    });
    container.querySelector("#v14-sh-clear").addEventListener("click", function () {
      var r = iq.setSheetEndpoint(""); msg.style.color = "#fbbf24"; msg.textContent = r.message;
      renderSheetTab(container);
    });
  }

  function renderCurrentTab() {
    if (!modalEl) return;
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
        '    <button type="button" class="v14-pk-tab" data-tab="note">📓 ノート提出(100段階)</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="park">🎡 ミニゲーム広場(' + Math.max(100, Object.keys(registeredGames).length) + '種目)</button>' +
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
    var m = ensureModal();
    if (!m) return false;
    if (tab) currentTab = tab;
    parkData.seasonVisited[String(new Date().getMonth() + 1)] = true;
    saveParkData();
    m.classList.add("open");
    renderCurrentTab();
    return true;
  }

  function close() {
    if (modalEl) modalEl.classList.remove("open");
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) {}
  }

  function mountLauncherButton() {
    if (typeof document === "undefined" || !document.body || document.getElementById(BTN_ID)) return;
    ensureStyles();
    var btn = document.createElement("button");
    btn.type = "button"; btn.id = BTN_ID; btn.innerHTML = "🎡 ミニゲーム広場";
    btn.title = "ミニゲーム広場（100種目）＆家庭学習ノート提出を開く";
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
    var iv = setInterval(syncParkBtnVis, 250);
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
