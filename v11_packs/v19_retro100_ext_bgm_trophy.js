/* v19_retro100_ext_bgm_trophy.js - Phase 113: Chiptune BGM/FX, 24-Trophy Zukan, Daily 3-Trial, 5-Stage Arcade & Sound Test */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V19RetroExt && SL.V19RetroExt._ver >= 1) return;

  var STORE_KEY = "sl_v19_retro_ext_v1";
  var STYLE_ID = "v19-retro-ext-style";

  // 10ジャンル別 オリジナルチップチューンBGM（著作権完全オリジナル旋律：MIDIノート番号）
  var TRACK_SPECS = [
    { id: "platformer", name: "星見の草原マーチ",       bpm: 136, lead: [64,67,71,72,71,67,69,67, 64,67,72,76,74,72,71,0],  bass: [48,48,55,55,53,53,55,55] },
    { id: "shooter",    name: "銀河迎撃スターフォース", bpm: 156, lead: [69,72,76,79,76,72,74,76, 81,79,76,74,72,74,76,0],  bass: [45,45,48,48,50,50,52,52] },
    { id: "breaker",    name: "星盤プリズムバウンス",   bpm: 132, lead: [60,64,67,72,67,64,62,67, 65,69,72,74,72,69,67,0],  bass: [48,55,50,55,53,57,55,50] },
    { id: "maze",       name: "月光迷宮トレジャー",     bpm: 128, lead: [62,65,69,68,69,65,64,62, 69,72,74,72,69,67,65,64], bass: [50,50,53,53,52,52,45,45] },
    { id: "fallpuzzle", name: "彩星ドロップ・ワルツ",   bpm: 124, lead: [72,71,69,67,69,71,72,76, 74,72,71,69,67,69,71,0],  bass: [48,52,55,52,53,57,55,50] },
    { id: "racer",      name: "流星ハイウェイ・ターボ", bpm: 164, lead: [67,67,71,74,76,74,71,74, 79,79,76,74,71,72,74,0],  bass: [43,43,47,47,48,48,50,50] },
    { id: "defense",    name: "星核イージス防衛線",     bpm: 146, lead: [64,64,67,64,71,69,67,66, 64,67,71,74,72,71,69,67], bass: [40,40,43,43,47,47,45,47] },
    { id: "timing",     name: "閃光クロックビート",     bpm: 120, lead: [60,0,67,0,72,0,71,67,    69,0,72,0,74,0,72,0],    bass: [48,48,55,55,53,53,55,48] },
    { id: "sports",     name: "星界アリーナ・ラリー",   bpm: 148, lead: [65,69,72,74,72,69,70,72, 77,74,72,70,69,72,74,0],  bass: [41,45,48,45,46,50,48,45] },
    { id: "logic",      name: "星陣ロジックの調べ",     bpm: 112, lead: [69,72,76,72,74,71,69,64, 67,71,74,71,72,69,67,0],  bass: [45,52,50,47,43,50,48,45] }
  ];
  var TRACK_BY_ID = Object.create(null);
  TRACK_SPECS.forEach(function (t) { TRACK_BY_ID[t.id] = t; });

  // 24種オリジナルトロフィー定義
  var TROPHIES = [
    { id: "t_first",      icon: "🌟", name: "はじめの一歩",         desc: "いずれか1ステージをクリア",               gold: 150,  exp: 200,  pts: 40,  check: function (s) { return s.uniqueClears >= 1; } },
    { id: "t_clear10",    icon: "🥉", name: "レトロ10選ブロンズ",   desc: "10種類のステージをクリア",                gold: 400,  exp: 500,  pts: 90,  check: function (s) { return s.uniqueClears >= 10; } },
    { id: "t_clear25",    icon: "🥈", name: "レトロ25選シルバー",   desc: "25種類のステージをクリア",                gold: 900,  exp: 1100, pts: 180, check: function (s) { return s.uniqueClears >= 25; } },
    { id: "t_clear50",    icon: "🥇", name: "レトロ50選ゴールド",   desc: "50種類のステージをクリア",                gold: 2000, exp: 2500, pts: 350, check: function (s) { return s.uniqueClears >= 50; } },
    { id: "t_clear100",   icon: "👑", name: "百星遊技コンプリート", desc: "全100ステージを制覇",                     gold: 8000, exp: 9000, pts: 900, check: function (s) { return s.uniqueClears >= 100; } },
    { id: "t_fc50",       icon: "🟥", name: "8bitレジェンド",       desc: "FC風ステージ全50種を制覇",                gold: 3500, exp: 4000, pts: 500, check: function (s) { return s.fcClears >= 50; } },
    { id: "t_sfc50",      icon: "🟪", name: "16bitマエストロ",      desc: "SFC風ステージ全50種を制覇",               gold: 3500, exp: 4000, pts: 500, check: function (s) { return s.sfcClears >= 50; } },
    { id: "t_srank5",     icon: "⭐", name: "スター職人",           desc: "Sランクを5種類以上で獲得",                gold: 500,  exp: 600,  pts: 100, check: function (s) { return s.sRanks >= 5; } },
    { id: "t_srank20",    icon: "🌠", name: "極光ハイスコアラー",   desc: "Sランクを20種類以上で獲得",               gold: 1800, exp: 2200, pts: 300, check: function (s) { return s.sRanks >= 20; } },
    { id: "t_srank50",    icon: "💫", name: "千星パーフェクト王",   desc: "Sランクを50種類以上で獲得",               gold: 5000, exp: 6000, pts: 700, check: function (s) { return s.sRanks >= 50; } },
    { id: "t_cat_plat",   icon: "🏃", name: "疾走の星冠",           desc: "星屑ラン＆ジャンプ全10種クリア",          gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.platformer || 0) >= 10; } },
    { id: "t_cat_shoot",  icon: "🚀", name: "銀河撃墜エース",       desc: "銀河シューター全10種クリア",              gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.shooter || 0) >= 10; } },
    { id: "t_cat_break",  icon: "🧱", name: "星盤ブレイク匠",       desc: "星盤ブレイク全10種クリア",                gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.breaker || 0) >= 10; } },
    { id: "t_cat_maze",   icon: "🧭", name: "迷宮踏破の賢者",       desc: "光珠ラビリンス全10種クリア",              gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.maze || 0) >= 10; } },
    { id: "t_cat_fall",   icon: "💎", name: "彩星連鎖マスター",     desc: "彩星ドロップ全10種クリア",                gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.fallpuzzle || 0) >= 10; } },
    { id: "t_cat_race",   icon: "🏎️", name: "最速流星ドライバー",   desc: "流星ハイウェイ全10種クリア",              gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.racer || 0) >= 10; } },
    { id: "t_cat_def",    icon: "🛡️", name: "星核守護の盾",         desc: "星核ディフェンス全10種クリア",            gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.defense || 0) >= 10; } },
    { id: "t_cat_time",   icon: "⚡", name: "神速ジャスト達人",     desc: "閃光ジャスト全10種クリア",                gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.timing || 0) >= 10; } },
    { id: "t_cat_sport",  icon: "🏅", name: "星界アリーナ王者",     desc: "星界アリーナ全10種クリア",                gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.sports || 0) >= 10; } },
    { id: "t_cat_logic",  icon: "🔮", name: "星陣ロジック博士",     desc: "星陣ロジック全10種クリア",                gold: 1000, exp: 1200, pts: 200, check: function (s) { return (s.catClears.logic || 0) >= 10; } },
    { id: "t_plays30",    icon: "🎮", name: "アーケード常連",       desc: "累計30回以上プレイする",                  gold: 600,  exp: 750,  pts: 120, check: function (s) { return s.totalPlays >= 30; } },
    { id: "t_daily1",     icon: "📅", name: "今日の試練達成",       desc: "デイリー3試練を1日コンプリート",          gold: 700,  exp: 900,  pts: 150, check: function (s, e) { return (e.dailyTotalDone || 0) >= 1; } },
    { id: "t_daily3",     icon: "🔥", name: "継続は星力なり",       desc: "デイリー3試練を累計3日コンプリート",      gold: 1800, exp: 2200, pts: 350, check: function (s, e) { return (e.dailyTotalDone || 0) >= 3; } },
    { id: "t_arcade1",    icon: "🏆", name: "5連戦コース制覇",      desc: "5連戦アーケードコースを完走する",         gold: 1200, exp: 1500, pts: 250, check: function (s, e) { return (e.arcadeClears || 0) >= 1; } }
  ];
  var TROPHY_BY_ID = Object.create(null);
  TROPHIES.forEach(function (t) { TROPHY_BY_ID[t.id] = t; });

  // 5連戦アーケードコース定義（3コース）
  var ARCADE_COURSES = [
    { id: "fc_classic", name: "FC 8bit クラシック5連戦", era: "FC", icon: "🟥", desc: "FC風名作5ジャンルを連続突破する王道スコアアタック", stages: ["r001", "r011", "r021", "r051", "r071"] },
    { id: "sfc_hyper",  name: "SFC 16bit ハイスピード5連戦", era: "SFC", icon: "🟪", desc: "16bit高難度5ステージに連続挑戦する上級コース", stages: ["r006", "r016", "r046", "r066", "r086"] },
    { id: "star_mix",   name: "全100種ランダム5連戦", era: "MIX", icon: "🌈", desc: "全100ステージから毎回5本が選ばれる運と実力の試練", stages: null }
  ];

  function defaultExt() {
    return {
      _ver: 1,
      bgmEnabled: true,
      bgmVolume: 0.22,
      fxEnabled: true,
      trophies: {},      // id -> { unlockedAt, claimed }
      dailyLog: {},      // YYYY-MM-DD -> { clearedIds: [], chestClaimed: false }
      dailyTotalDone: 0,
      dailyStreak: 0,
      lastDailyDate: "",
      arcadeBest: {},    // courseId -> { bestScore, bestRank, clears }
      arcadeClears: 0,
      soundTestPlays: 0
    };
  }
  var ext = defaultExt();
  var _loaded = false;

  function loadExt(force) {
    if (_loaded && !force) return ext;
    _loaded = true;
    var raw = null;
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v19RetroExt && typeof st.v19RetroExt === "object") raw = st.v19RetroExt;
    } catch (e) { void e; }
    if (!raw) {
      try {
        if (typeof localStorage !== "undefined") {
          var s = localStorage.getItem(STORE_KEY);
          if (s) raw = JSON.parse(s);
        }
      } catch (e) { void e; }
    }
    if (raw && typeof raw === "object") {
      ext = Object.assign(defaultExt(), raw);
      ext.trophies = Object.assign({}, raw.trophies || {});
      ext.dailyLog = Object.assign({}, raw.dailyLog || {});
      ext.arcadeBest = Object.assign({}, raw.arcadeBest || {});
    }
    return ext;
  }

  function saveExt() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) st.v19RetroExt = ext;
      if (SL.State && typeof SL.State.markDirty === "function") SL.State.markDirty();
    } catch (e) { void e; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(ext));
    } catch (e) { void e; }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // =========================================================================
  // 1. Web Audio チップチューンBGMエンジン（FC 8bit / SFC 16bit 切替）
  // =========================================================================
  var _bgmCtx = null;
  var _bgmTimer = null;
  var _bgmStep = 0;
  var _bgmCurKey = "";

  function midiToHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function stopBGM() {
    if (_bgmTimer) { clearInterval(_bgmTimer); _bgmTimer = null; }
    _bgmCurKey = "";
  }

  function playNote(ctx, freq, wave, vol, dur) {
    try {
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(Math.max(0.001, vol), now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (e) { void e; }
  }

  function startBGM(trackId, era, forcePlay) {
    loadExt();
    if (!ext.bgmEnabled && !forcePlay) { stopBGM(); return false; }
    var tr = TRACK_BY_ID[trackId] || TRACK_SPECS[0];
    var mode = (era === "SFC") ? "SFC" : "FC";
    var key = tr.id + "_" + mode;
    if (_bgmCurKey === key && _bgmTimer) return true;
    stopBGM();

    var AC = (typeof window !== "undefined") && (window.AudioContext || window.webkitAudioContext);
    if (!AC) { _bgmCurKey = key; return false; }
    try {
      if (!_bgmCtx) _bgmCtx = new AC();
      if (_bgmCtx.state === "suspended") _bgmCtx.resume();
    } catch (_) { return false; }

    _bgmCurKey = key;
    _bgmStep = 0;
    var stepMs = Math.max(95, Math.round((60000 / tr.bpm) / 2));
    var baseVol = Math.max(0.03, Math.min(0.4, Number(ext.bgmVolume) || 0.22)) * 0.22;

    _bgmTimer = setInterval(function () {
      if (!ext.bgmEnabled && !forcePlay) { stopBGM(); return; }
      if (typeof document !== "undefined" && document.hidden) { stopBGM(); return; }
      var leadNote = tr.lead[_bgmStep % tr.lead.length];
      var bassNote = tr.bass[Math.floor(_bgmStep / 2) % tr.bass.length];
      var dur = (stepMs / 1000) * 0.88;
      if (leadNote > 0) {
        playNote(_bgmCtx, midiToHz(leadNote), mode === "SFC" ? "sawtooth" : "square", baseVol, dur);
        if (mode === "SFC") {
          // 16bit和音ハーモニー（完全5度または3度）
          playNote(_bgmCtx, midiToHz(leadNote - 5), "triangle", baseVol * 0.65, dur);
        }
      }
      if (_bgmStep % 2 === 0 && bassNote > 0) {
        playNote(_bgmCtx, midiToHz(bassNote), "triangle", baseVol * 0.9, dur * 1.6);
      }
      _bgmStep = (_bgmStep + 1) % 64;
    }, stepMs);
    if (_bgmTimer && _bgmTimer.unref) _bgmTimer.unref();
    return true;
  }

  function playVictoryFanfare(isS) {
    loadExt();
    if (!ext.fxEnabled) return;
    var AC = (typeof window !== "undefined") && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return;
    try {
      if (!_bgmCtx) _bgmCtx = new AC();
      if (_bgmCtx.state === "suspended") _bgmCtx.resume();
      var notes = isS ? [60, 64, 67, 72, 76, 79, 84] : [60, 64, 67, 72];
      notes.forEach(function (n, idx) {
        setTimeout(function () {
          if (_bgmCtx) playNote(_bgmCtx, midiToHz(n), "square", 0.055, idx === notes.length - 1 ? 0.35 : 0.11);
        }, idx * 85);
      });
    } catch (e) { void e; }
  }

  // =========================================================================
  // 2. トロフィー図鑑 判定・報酬付与・隠し特典連動
  // =========================================================================
  function evaluateTrophies() {
    loadExt();
    var R = SL.V19Retro100;
    if (!R || typeof R.getStats !== "function") return [];
    var stats = R.getStats();
    var newlyUnlocked = [];
    var nowStr = new Date().toISOString().slice(0, 10);
    for (var i = 0; i < TROPHIES.length; i++) {
      var tr = TROPHIES[i];
      if (!ext.trophies[tr.id]) {
        var ok = false;
        try { ok = !!tr.check(stats, ext); } catch (e) { void e; }
        if (ok) {
          ext.trophies[tr.id] = { unlockedAt: nowStr, claimed: false };
          newlyUnlocked.push(tr);
        }
      }
    }
    if (newlyUnlocked.length) saveExt();
    return newlyUnlocked;
  }

  function grantRewards(gold, exp, pts, label) {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (gold > 0) {
        if (SL.State && typeof SL.State.addGold === "function") SL.State.addGold(gold);
        else if (st) st.gold = (Number(st.gold) || 0) + gold;
      }
      if (exp > 0) {
        if (SL.State && typeof SL.State.addExp === "function") SL.State.addExp(exp);
        else if (st && Array.isArray(st.party) && st.party[0]) st.party[0].exp = (Number(st.party[0].exp) || 0) + exp;
      }
      if (pts > 0 && SL.V14StudyPark && typeof SL.V14StudyPark.addPoints === "function") {
        SL.V14StudyPark.addPoints(pts, label || "レトロ100選拡張報酬");
      }
      if (SL.State && typeof SL.State.markDirty === "function") SL.State.markDirty();
      if (SL.UI && typeof SL.UI.updateHUD === "function") SL.UI.updateHUD();
    } catch (e) { void e; }
  }

  function claimTrophyReward(trophyId) {
    loadExt();
    evaluateTrophies();
    var tr = TROPHY_BY_ID[trophyId];
    var rec = ext.trophies[trophyId];
    if (!tr || !rec) return { ok: false, msg: "未解放のトロフィーです" };
    if (rec.claimed) return { ok: false, msg: "受取済みです" };
    rec.claimed = true;
    grantRewards(tr.gold, tr.exp, tr.pts, "トロフィー:" + tr.name);
    saveExt();
    return { ok: true, trophy: tr, gold: tr.gold, exp: tr.exp, pts: tr.pts };
  }

  function claimAllTrophies() {
    loadExt();
    evaluateTrophies();
    var count = 0, g = 0, e = 0, p = 0;
    for (var i = 0; i < TROPHIES.length; i++) {
      var tr = TROPHIES[i];
      var rec = ext.trophies[tr.id];
      if (rec && !rec.claimed) {
        rec.claimed = true;
        count++; g += tr.gold; e += tr.exp; p += tr.pts;
      }
    }
    if (count > 0) {
      grantRewards(g, e, p, "レトロ100選トロフィー一括受取(" + count + "個)");
      saveExt();
    }
    return { ok: count > 0, count: count, gold: g, exp: e, pts: p };
  }

  function getTrophySummary() {
    loadExt();
    evaluateTrophies();
    var unlocked = 0, unclaimed = 0;
    TROPHIES.forEach(function (t) {
      var r = ext.trophies[t.id];
      if (r) { unlocked++; if (!r.claimed) unclaimed++; }
    });
    return { total: TROPHIES.length, unlocked: unlocked, unclaimed: unclaimed };
  }

  // Phase 111 隠し特典へトロフィー収集シナジーを非破壊追加
  function hookTrophyBonus() {
    try {
      var hs = SL.V18HeroSkins;
      if (!hs || typeof hs.evaluateSecretBonuses !== "function" || hs._v19TrophyHooked) return;
      var orig = hs.evaluateSecretBonuses;
      hs._v19TrophyHooked = true;
      hs.evaluateSecretBonuses = function () {
        var res = orig.apply(this, arguments);
        if (!res || typeof res !== "object") return res;
        var sum = getTrophySummary();
        if (sum.unlocked < 12) return res;
        var active = Array.isArray(res.active) ? res.active.slice() : [];
        if (active.some(function (x) { return x && x.id === "retro_trophy_collector"; })) return res;
        active.push({
          id: "retro_trophy_collector", cat: "トロフィー図鑑連動", name: "星屑トロフィー収集王",
          hint: "レトロ100選トロフィーを12個以上解放",
          atk: 25, def: 25, wis: 25, expM: 1.06, goldM: 1.06
        });
        return Object.assign({}, res, {
          active: active,
          atk: (res.atk || 0) + 25,
          def: (res.def || 0) + 25,
          wis: (res.wis || 0) + 25,
          expM: Math.min(2.2, (res.expM || 1.0) * 1.06),
          goldM: Math.min(2.2, (res.goldM || 1.0) * 1.06)
        });
      };
    } catch (e) { void e; }
  }

  // =========================================================================
  // 3. 今日のデイリー3試練（日付決定論的選出＋3本制覇大宝箱）
  // =========================================================================
  function getDateKey(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + dd;
  }

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function getDailyStages(dateKey) {
    var R = SL.V19Retro100;
    var cat = (R && R.getCatalog) ? R.getCatalog() : [];
    if (cat.length < 3) return [];
    var dk = dateKey || getDateKey();
    var seed = hashStr("SL_RETRO_DAILY_" + dk);
    var picked = [];
    var usedCat = {};
    for (var k = 0; k < 3; k++) {
      var tries = 0;
      var idx = (seed + k * 37) % cat.length;
      while (tries < 40 && (picked.indexOf(cat[idx]) !== -1 || usedCat[cat[idx].cat])) {
        idx = (idx + 11) % cat.length;
        tries++;
      }
      picked.push(cat[idx]);
      usedCat[cat[idx].cat] = true;
    }
    return picked;
  }

  function getDailyProgress(dateKey) {
    loadExt();
    var dk = dateKey || getDateKey();
    var stgs = getDailyStages(dk);
    var log = ext.dailyLog[dk] || { clearedIds: [], chestClaimed: false };
    return {
      dateKey: dk,
      stages: stgs,
      clearedIds: log.clearedIds.slice(),
      chestClaimed: !!log.chestClaimed,
      allDone: stgs.length === 3 && stgs.every(function (s) { return log.clearedIds.indexOf(s.id) !== -1; }),
      streak: ext.dailyStreak || 0,
      totalDone: ext.dailyTotalDone || 0
    };
  }

  function recordDailyStageClear(stageId, dateKey) {
    loadExt();
    var dk = dateKey || getDateKey();
    var stgs = getDailyStages(dk);
    if (!stgs.some(function (s) { return s.id === stageId; })) return { matched: false };
    if (!ext.dailyLog[dk]) ext.dailyLog[dk] = { clearedIds: [], chestClaimed: false };
    var log = ext.dailyLog[dk];
    if (log.clearedIds.indexOf(stageId) === -1) log.clearedIds.push(stageId);

    var allDone = stgs.every(function (s) { return log.clearedIds.indexOf(s.id) !== -1; });
    var chestAward = null;
    if (allDone && !log.chestClaimed) {
      log.chestClaimed = true;
      ext.dailyTotalDone = (ext.dailyTotalDone || 0) + 1;
      ext.dailyStreak = (ext.lastDailyDate && ext.lastDailyDate !== dk) ? ((ext.dailyStreak || 0) + 1) : Math.max(1, ext.dailyStreak || 0);
      ext.lastDailyDate = dk;
      var g = 1500 + Math.min(2500, ext.dailyStreak * 200);
      var e = 1800 + Math.min(3000, ext.dailyStreak * 250);
      var p = 250 + Math.min(300, ext.dailyStreak * 30);
      grantRewards(g, e, p, "デイリー3試練大宝箱(" + dk + ")");
      chestAward = { gold: g, exp: e, pts: p, streak: ext.dailyStreak };
    }
    saveExt();
    evaluateTrophies();
    return { matched: true, clearedCount: log.clearedIds.length, allDone: allDone, chestAward: chestAward };
  }

  // =========================================================================
  // 4. 5連戦アーケードコース（スコアアタック連続挑戦）
  // =========================================================================
  var activeArcade = null; // { courseId, courseName, stages: [...], idx: 0, scores: [], totalScore: 0 }

  function startArcadeCourse(courseId) {
    var R = SL.V19Retro100;
    var course = ARCADE_COURSES.find(function (c) { return c.id === courseId; }) || ARCADE_COURSES[0];
    var list = course.stages ? course.stages.slice() : [];
    if (!list.length && R && R.getCatalog) {
      var pool = R.getCatalog().slice();
      while (list.length < 5 && pool.length) {
        var ridx = Math.floor(Math.random() * pool.length);
        list.push(pool.splice(ridx, 1)[0].id);
      }
    }
    activeArcade = {
      courseId: course.id,
      courseName: course.name,
      stages: list,
      idx: 0,
      scores: [],
      totalScore: 0,
      finished: false,
      summary: null
    };
    return activeArcade;
  }

  function advanceArcadeWithResult(res) {
    if (!activeArcade || activeArcade.finished) return null;
    var expectedId = activeArcade.stages[activeArcade.idx];
    if (!res || !res.stage || res.stage.id !== expectedId) return null;

    activeArcade.scores.push({ id: expectedId, name: res.stage.name, score: res.score, rank: res.rank });
    activeArcade.totalScore += res.score;
    activeArcade.idx++;

    if (activeArcade.idx >= activeArcade.stages.length) {
      activeArcade.finished = true;
      var tot = activeArcade.totalScore;
      var title = tot >= 9500 ? "星王グランドマスター" : (tot >= 7000 ? "極光エース" : (tot >= 4500 ? "星域ベテラン" : "アーケード挑戦者"));
      var bonusG = 800 + Math.floor(tot * 0.15);
      var bonusE = 1000 + Math.floor(tot * 0.18);
      var bonusP = 180 + Math.floor(tot * 0.02);
      grantRewards(bonusG, bonusE, bonusP, "5連戦完走:" + activeArcade.courseName);

      loadExt();
      var prev = ext.arcadeBest[activeArcade.courseId] || { bestScore: 0, bestRank: "-", clears: 0 };
      prev.clears += 1;
      var isNewBest = tot > prev.bestScore;
      if (isNewBest) { prev.bestScore = tot; prev.bestRank = title; }
      ext.arcadeBest[activeArcade.courseId] = prev;
      ext.arcadeClears = (ext.arcadeClears || 0) + 1;
      saveExt();
      evaluateTrophies();

      activeArcade.summary = { totalScore: tot, title: title, bonusG: bonusG, bonusE: bonusE, bonusP: bonusP, isNewBest: isNewBest };
    }
    return activeArcade;
  }

  // =========================================================================
  // 5. 視覚演出（READY→GO / 紙吹雪パーティクル）＆ 拡張パネルUI
  // =========================================================================
  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".v19-ext-bar{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:7px;padding:6px 9px;border-radius:9px;background:rgba(30,27,75,.86);border:1px solid rgba(129,140,248,.55);}" +
      ".v19-ext-panel{margin:6px 0 10px;padding:10px;border-radius:10px;background:rgba(15,23,42,.96);border:1px solid #818cf8;}" +
      ".v19-ext-tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:7px;max-height:46vh;overflow:auto;margin-top:8px;}" +
      ".v19-ext-tcard{padding:8px;border-radius:9px;border:1px solid #475569;background:#111827;font-size:11.5px;}" +
      ".v19-ext-tcard.on{border-color:#facc15;background:linear-gradient(155deg,#1e1b4b,#0f172a);}" +
      ".v19-ext-banner{position:relative;text-align:center;padding:6px 10px;margin-bottom:6px;border-radius:8px;background:linear-gradient(90deg,#312e81,#b45309,#312e81);color:#fef08a;font-weight:900;font-size:13px;letter-spacing:1px;}" +
      "@keyframes v19ConfettiDrop{0%{transform:translateY(-10px) rotate(0deg);opacity:1;}100%{transform:translateY(140px) rotate(320deg);opacity:0;}}" +
      ".v19-ext-confetti-box{position:relative;height:0;overflow:visible;pointer-events:none;}" +
      ".v19-ext-cf{position:absolute;top:0;width:8px;height:8px;border-radius:2px;animation:v19ConfettiDrop 1.3s ease-out forwards;}";
    document.head.appendChild(st);
  }

  function showReadyGoEffect(container, stg) {
    if (!ext.fxEnabled || !container) return;
    var host = container.querySelector("#v19-r-play-host");
    if (!host) return;
    var bn = document.createElement("div");
    bn.className = "v19-ext-banner";
    bn.textContent = "★ " + stg.era + " STAGE #" + stg.no + " — READY... ★";
    host.insertBefore(bn, host.firstChild);
    setTimeout(function () { if (bn.parentNode) bn.textContent = "⚡ GO!! " + stg.name + " ⚡"; }, 480);
    setTimeout(function () { if (bn.parentNode) bn.parentNode.removeChild(bn); }, 1150);
  }

  function showConfettiEffect(container) {
    if (!ext.fxEnabled || !container) return;
    var box = document.createElement("div");
    box.className = "v19-ext-confetti-box";
    var cols = ["#facc15", "#38bdf8", "#4ade80", "#f472b6", "#fb923c", "#ffffff"];
    for (var i = 0; i < 24; i++) {
      var p = document.createElement("div");
      p.className = "v19-ext-cf";
      p.style.left = (8 + Math.random() * 84) + "%";
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
      box.appendChild(p);
    }
    container.insertBefore(box, container.firstChild);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1800);
  }

  var openSubPanel = ""; // "" | "trophy" | "daily" | "arcade" | "sound"

  function injectExtensionBar(container, ctxInfo) {
    if (typeof document === "undefined" || !container) return;
    loadExt();
    ensureStyles();
    var oldBar = container.querySelector(".v19-ext-bar");
    if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);
    var oldPanel = container.querySelector(".v19-ext-panel");
    if (oldPanel && oldPanel.parentNode) oldPanel.parentNode.removeChild(oldPanel);

    var tSum = getTrophySummary();
    var dProg = getDailyProgress();

    function rMk(tag, opts, text) {
      var el = document.createElement(tag);
      if (opts) {
        if (opts.id) el.id = opts.id;
        if (opts.className) el.className = opts.className;
        if (opts.type) el.type = opts.type;
        if (opts.style) el.style.cssText = opts.style;
        if (opts.attrs) Object.keys(opts.attrs).forEach(function (k) { el.setAttribute(k, opts.attrs[k]); });
      }
      if (text != null) el.textContent = String(text);
      return el;
    }

    var bar = rMk("div", { className: "v19-ext-bar" });
    var bSty = "font-size:11px;padding:4px 8px;";
    bar.appendChild(rMk("button", { type: "button", id: "v19-ext-bgm", className: "v19-r-btn " + (ext.bgmEnabled ? "ok" : "sec"), style: bSty }, "🎵 BGM:" + (ext.bgmEnabled ? "ON" : "OFF")));
    bar.appendChild(rMk("button", { type: "button", id: "v19-ext-fx", className: "v19-r-btn " + (ext.fxEnabled ? "pri" : "sec"), style: bSty }, "✨ 演出:" + (ext.fxEnabled ? "ON" : "OFF")));
    bar.appendChild(rMk("button", { type: "button", className: "v19-r-btn " + (openSubPanel === "trophy" ? "active" : "sec"), style: bSty, attrs: { "data-extp": "trophy" } }, "🏆 トロフィー図鑑(" + tSum.unlocked + "/" + tSum.total + (tSum.unclaimed ? "・未受取" + tSum.unclaimed : "") + ")"));
    bar.appendChild(rMk("button", { type: "button", className: "v19-r-btn " + (openSubPanel === "daily" ? "active" : "sec"), style: bSty, attrs: { "data-extp": "daily" } }, "📅 今日の3試練(" + dProg.clearedIds.length + "/3)"));
    bar.appendChild(rMk("button", { type: "button", className: "v19-r-btn " + (openSubPanel === "arcade" ? "active" : "sec"), style: bSty, attrs: { "data-extp": "arcade" } }, "🔥 5連戦コース" + (activeArcade && !activeArcade.finished ? ("(" + (activeArcade.idx + 1) + "/5)") : "")));
    bar.appendChild(rMk("button", { type: "button", className: "v19-r-btn " + (openSubPanel === "sound" ? "active" : "sec"), style: bSty, attrs: { "data-extp": "sound" } }, "🎹 サウンドテスト(20曲)"));

    // ヘッダ直下に挿入
    if (container.children.length >= 1) container.insertBefore(bar, container.children[1] || null);
    else container.appendChild(bar);

    var bBgm = bar.querySelector("#v19-ext-bgm");
    if (bBgm) bBgm.addEventListener("click", function () {
      ext.bgmEnabled = !ext.bgmEnabled; saveExt();
      if (!ext.bgmEnabled) stopBGM();
      else if (ctxInfo && ctxInfo.view === "play" && ctxInfo.stage) startBGM(ctxInfo.stage.cat, ctxInfo.stage.era);
      injectExtensionBar(container, ctxInfo);
    });
    var bFx = bar.querySelector("#v19-ext-fx");
    if (bFx) bFx.addEventListener("click", function () {
      ext.fxEnabled = !ext.fxEnabled; saveExt();
      injectExtensionBar(container, ctxInfo);
    });
    bar.querySelectorAll("[data-extp]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var p = btn.getAttribute("data-extp");
        openSubPanel = (openSubPanel === p) ? "" : p;
        injectExtensionBar(container, ctxInfo);
      });
    });

    // 5連戦進行中の結果バナー表示
    if (ctxInfo && ctxInfo.view === "result" && activeArcade) {
      var arcBanner = document.createElement("div");
      arcBanner.className = "v19-ext-panel";
      if (activeArcade.finished && activeArcade.summary) {
        var sm = activeArcade.summary;
        var aWrap = rMk("div", { style: "text-align:center;" });
        aWrap.appendChild(rMk("strong", { style: "color:#fef08a;font-size:15px;" }, "🏆 5連戦完走：" + (activeArcade.courseName || "")));
        aWrap.appendChild(rMk("div", { style: "font-size:18px;font-weight:900;color:#4ade80;margin:4px 0;" }, "合計SCORE " + sm.totalScore.toLocaleString() + " ／ 称号：" + (sm.title || "")));
        aWrap.appendChild(rMk("div", { style: "font-size:12px;color:#cbd5e1;" }, "完走ボーナス：+" + sm.bonusG.toLocaleString() + "G / +" + sm.bonusE.toLocaleString() + "EXP / +" + sm.bonusP + "スターP"));
        arcBanner.appendChild(aWrap);
      } else {
        var nextId = activeArcade.stages[activeArcade.idx];
        var nextS = SL.V19Retro100 && SL.V19Retro100.getStage ? SL.V19Retro100.getStage(nextId) : null;
        var pWrap = rMk("div", { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;" });
        var pLeft = rMk("div");
        pLeft.appendChild(rMk("strong", { style: "color:#fde047;" }, "🔥 5連戦進行中 (" + activeArcade.idx + "/5終了・累計 " + activeArcade.totalScore.toLocaleString() + "点)"));
        pWrap.appendChild(pLeft);
        if (nextS) pWrap.appendChild(rMk("button", { type: "button", id: "v19-ext-arc-next", className: "v19-r-btn ok" }, "▶ 第" + (activeArcade.idx + 1) + "戦へ (#" + nextS.no + " " + (nextS.name || "") + ")"));
        arcBanner.appendChild(pWrap);
      }
      bar.insertAdjacentElement("afterend", arcBanner);
      var anBtn = arcBanner.querySelector("#v19-ext-arc-next");
      if (anBtn) anBtn.addEventListener("click", function () {
        var nid = activeArcade.stages[activeArcade.idx];
        if (SL.V19Retro100 && SL.V19Retro100.launchStageIn) SL.V19Retro100.launchStageIn(container, nid, ctxInfo.opts);
      });
    }

    if (!openSubPanel) return;

    var panel = document.createElement("div");
    panel.className = "v19-ext-panel";
    bar.insertAdjacentElement("afterend", panel);

    if (openSubPanel === "trophy") {
      var tHd = rMk("div", { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;" });
      var tLeft = rMk("div");
      tLeft.appendChild(rMk("strong", { style: "color:#fef08a;" }, "🏆 レトロ100選 トロフィー図鑑 (" + tSum.unlocked + "/" + tSum.total + ")"));
      tLeft.appendChild(rMk("span", { style: "font-size:11px;color:#93c5fd;margin-left:6px;" }, "12個解放で隠し特典「星屑トロフィー収集王」発動！"));
      tHd.appendChild(tLeft);
      if (tSum.unclaimed > 0) tHd.appendChild(rMk("button", { type: "button", id: "v19-ext-claim-all", className: "v19-r-btn ok", style: "font-size:11px;padding:4px 9px;" }, "🎁 未受取(" + tSum.unclaimed + ")を一括受取"));
      panel.appendChild(tHd);
      var tGrid = rMk("div", { className: "v19-ext-tgrid" });
      TROPHIES.forEach(function (tr) {
        var rec = ext.trophies[tr.id];
        var on = !!rec;
        var card = rMk("div", { className: "v19-ext-tcard" + (on ? " on" : "") });
        var top = rMk("div", { style: "display:flex;justify-content:space-between;align-items:center;" });
        top.appendChild(rMk("strong", null, tr.icon + " " + (tr.name || "")));
        top.appendChild(rMk("span", { style: "font-size:10px;color:" + (on ? "#4ade80" : "#94a3b8") + ";" }, on ? (rec.claimed ? "受取済" : "解放!") : "未解放"));
        card.appendChild(top);
        card.appendChild(rMk("div", { style: "color:#cbd5e1;margin:3px 0;" }, tr.desc || ""));
        card.appendChild(rMk("div", { style: "font-size:10.5px;color:#fde047;" }, "報酬: " + tr.gold + "G / " + tr.exp + "EXP / " + tr.pts + "P"));
        if (on && !rec.claimed) card.appendChild(rMk("button", { type: "button", className: "v19-r-btn ok", style: "margin-top:5px;font-size:10.5px;padding:3px 8px;", attrs: { "data-claim-tr": tr.id } }, "🎁 報酬を受け取る"));
        tGrid.appendChild(card);
      });
      panel.appendChild(tGrid);
      var ca = panel.querySelector("#v19-ext-claim-all");
      if (ca) ca.addEventListener("click", function () { claimAllTrophies(); injectExtensionBar(container, ctxInfo); });
      panel.querySelectorAll("[data-claim-tr]").forEach(function (b) {
        b.addEventListener("click", function () { claimTrophyReward(b.getAttribute("data-claim-tr")); injectExtensionBar(container, ctxInfo); });
      });
      return;
    }

    if (openSubPanel === "daily") {
      var dHd = rMk("div", { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:6px;" });
      dHd.appendChild(rMk("strong", { style: "color:#fef08a;" }, "📅 今日のデイリー3試練 (" + dProg.dateKey + ")"));
      dHd.appendChild(rMk("span", { className: "v19-r-pill" }, "🔥 連続達成 " + dProg.streak + "日 / 累計 " + dProg.totalDone + "回"));
      panel.appendChild(dHd);
      panel.appendChild(rMk("div", { style: "font-size:11.5px;color:#93c5fd;margin-bottom:6px;" }, "3本すべてクリアするとデイリー大宝箱（1,500G〜＆1,800EXP〜＆スターP）を自動獲得！" + (dProg.chestClaimed ? " 【本日受取済🎉】" : "")));
      var dGrid = rMk("div", { style: "display:grid;gap:6px;" });
      dProg.stages.forEach(function (stItem, idx) {
        var ok = dProg.clearedIds.indexOf(stItem.id) !== -1;
        var card = rMk("div", { className: "v19-ext-tcard" + (ok ? " on" : ""), style: "display:flex;justify-content:space-between;align-items:center;gap:8px;" });
        var info = rMk("div");
        info.appendChild(rMk("strong", { style: "color:#fef08a;" }, "試練" + (idx + 1) + ": #" + stItem.no + " " + (stItem.name || "") + " (" + stItem.era + ")"));
        info.appendChild(rMk("div", { style: "font-size:11px;color:#cbd5e1;" }, stItem.desc || ""));
        card.appendChild(info);
        card.appendChild(rMk("button", { type: "button", className: "v19-r-btn " + (ok ? "sec" : "ok"), attrs: { "data-daily-go": stItem.id } }, ok ? "✅ 再挑戦" : "▶ 挑戦する"));
        dGrid.appendChild(card);
      });
      panel.appendChild(dGrid);
      panel.querySelectorAll("[data-daily-go]").forEach(function (b) {
        b.addEventListener("click", function () {
          openSubPanel = "";
          if (SL.V19Retro100 && SL.V19Retro100.launchStageIn) SL.V19Retro100.launchStageIn(container, b.getAttribute("data-daily-go"), ctxInfo.opts);
        });
      });
      return;
    }

    if (openSubPanel === "arcade") {
      var aHd = rMk("div", { style: "margin-bottom:6px;" });
      aHd.appendChild(rMk("strong", { style: "color:#fef08a;" }, "🔥 5連戦アーケード・スコアアタック"));
      aHd.appendChild(rMk("span", { style: "font-size:11px;color:#93c5fd;margin-left:6px;" }, "5ステージ連続で挑み、合計スコアで称号＆完走ボーナスを獲得！"));
      panel.appendChild(aHd);
      var aGrid = rMk("div", { style: "display:grid;gap:6px;" });
      ARCADE_COURSES.forEach(function (c) {
        var b = ext.arcadeBest[c.id];
        var card = rMk("div", { className: "v19-ext-tcard on", style: "display:flex;justify-content:space-between;align-items:center;gap:8px;" });
        var info = rMk("div");
        info.appendChild(rMk("strong", null, c.icon + " " + (c.name || "")));
        info.appendChild(rMk("div", { style: "font-size:11px;color:#cbd5e1;" }, c.desc || ""));
        info.appendChild(rMk("div", { style: "font-size:10.5px;color:#fde047;" }, b ? ("ベスト: " + b.bestScore.toLocaleString() + "点（" + (b.bestRank || "") + "）/" + b.clears + "回完走") : "未挑戦"));
        card.appendChild(info);
        card.appendChild(rMk("button", { type: "button", className: "v19-r-btn ok", attrs: { "data-arc-start": c.id } }, "🔥 5連戦開始"));
        aGrid.appendChild(card);
      });
      panel.appendChild(aGrid);
      panel.querySelectorAll("[data-arc-start]").forEach(function (b) {
        b.addEventListener("click", function () {
          var run = startArcadeCourse(b.getAttribute("data-arc-start"));
          openSubPanel = "";
          if (run && run.stages[0] && SL.V19Retro100 && SL.V19Retro100.launchStageIn) {
            SL.V19Retro100.launchStageIn(container, run.stages[0], ctxInfo.opts);
          }
        });
      });
      return;
    }

    if (openSubPanel === "sound") {
      var sHd = rMk("div", { style: "display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;" });
      sHd.appendChild(rMk("strong", { style: "color:#fef08a;" }, "🎹 オリジナル・チップチューン サウンドテスト（全20トラック）"));
      sHd.appendChild(rMk("button", { type: "button", id: "v19-ext-st-stop", className: "v19-r-btn sec", style: "font-size:11px;padding:3px 9px;" }, "⏹ 停止"));
      panel.appendChild(sHd);
      var sGrid = rMk("div", { className: "v19-ext-tgrid" });
      TRACK_SPECS.forEach(function (tr, i) {
        var card = rMk("div", { className: "v19-ext-tcard", style: "display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        var info = rMk("div");
        info.appendChild(rMk("strong", null, "#" + (i + 1) + " " + (tr.name || "")));
        info.appendChild(rMk("div", { style: "font-size:10px;color:#94a3b8;" }, "BPM " + tr.bpm));
        card.appendChild(info);
        var btns = rMk("div", { style: "display:flex;gap:4px;" });
        btns.appendChild(rMk("button", { type: "button", className: "v19-r-btn sec", style: "font-size:10.5px;padding:3px 7px;", attrs: { "data-st-play": tr.id, "data-st-era": "FC" } }, "▶ FC"));
        btns.appendChild(rMk("button", { type: "button", className: "v19-r-btn pri", style: "font-size:10.5px;padding:3px 7px;", attrs: { "data-st-play": tr.id, "data-st-era": "SFC" } }, "▶ SFC"));
        card.appendChild(btns);
        sGrid.appendChild(card);
      });
      panel.appendChild(sGrid);
      var stStop = panel.querySelector("#v19-ext-st-stop");
      if (stStop) stStop.addEventListener("click", stopBGM);
      panel.querySelectorAll("[data-st-play]").forEach(function (b) {
        b.addEventListener("click", function () {
          ext.soundTestPlays = (ext.soundTestPlays || 0) + 1; saveExt();
          startBGM(b.getAttribute("data-st-play"), b.getAttribute("data-st-era"), true);
        });
      });
    }
  }

  // =========================================================================
  // 6. V19Retro100 へのフック接続 & visibilitychange 安全停止
  // =========================================================================
  function bindToRetro100() {
    hookTrophyBonus();
    var R = SL.V19Retro100;
    if (!R || R._v19ExtBound) return;
    R._v19ExtBound = true;

    R._onRender = function (container, info) {
      injectExtensionBar(container, info);
      if (info.view === "play" && info.stage) {
        startBGM(info.stage.cat, info.stage.era);
        showReadyGoEffect(container, info.stage);
      } else if (info.view === "result" && info.result) {
        stopBGM();
        if (info.result.cleared) {
          playVictoryFanfare(info.result.rank === "S" || info.result.isFirstClear);
          if (info.result.rank === "S" || info.result.isFirstClear || info.result.isNewRecord) {
            showConfettiEffect(container);
          }
        }
      } else {
        if (openSubPanel !== "sound") stopBGM();
      }
    };

    R._onComplete = function (res) {
      if (!res || !res.ok) return;
      if (res.cleared && res.stage) {
        recordDailyStageClear(res.stage.id);
      }
      if (activeArcade && !activeArcade.finished) {
        advanceArcadeWithResult(res);
      }
      evaluateTrophies();
    };

    R._onClose = function () {
      stopBGM();
      openSubPanel = "";
    };
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopBGM();
    });
  }

  loadExt();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindToRetro100);
    else setTimeout(bindToRetro100, 60);
  } else {
    bindToRetro100();
  }

  SL.V19RetroExt = {
    _ver: 1,
    TRACK_SPECS: TRACK_SPECS,
    TROPHIES: TROPHIES,
    ARCADE_COURSES: ARCADE_COURSES,
    startBGM: startBGM,
    stopBGM: stopBGM,
    evaluateTrophies: evaluateTrophies,
    claimTrophyReward: claimTrophyReward,
    claimAllTrophies: claimAllTrophies,
    getTrophySummary: getTrophySummary,
    getDailyStages: getDailyStages,
    getDailyProgress: getDailyProgress,
    recordDailyStageClear: recordDailyStageClear,
    startArcadeCourse: startArcadeCourse,
    advanceArcadeWithResult: advanceArcadeWithResult,
    getActiveArcade: function () { return activeArcade; },
    getData: function () { return loadExt(); },
    bindToRetro100: bindToRetro100
  };
})();
