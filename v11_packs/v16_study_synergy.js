/* V16_STUDY_SYNERGY_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.StudySynergy && SL.StudySynergy._ver === 1) return;

  var STORE_KEY = "sl_v16_study_synergy_v1";
  var STYLE_ID = "v16-syn-style";
  var MODAL_ID = "v16-syn-modal";

  // 8カテゴリの基準ゲーム一覧（既存20種＋新規80種＝全100種を動的集約）
  var CATEGORY_META = [
    { id: "tv",     icon: "📺", name: "TVクイズ風",   ids: [] },
    { id: "tube",   icon: "🎬", name: "動画企画風",   ids: [] },
    { id: "net",    icon: "🌐", name: "ネット思考",   ids: [] },
    { id: "arcade", icon: "🕹️", name: "アーケード",   ids: [] },
    { id: "puzzle", icon: "🧩", name: "パズル",       ids: ["slide", "lights", "code", "sudoku4", "hanoi", "maze"] },
    { id: "math",   icon: "🔢", name: "算数・論理",   ids: ["math", "clock", "fraction", "pattern"] },
    { id: "lang",   icon: "🔤", name: "ことば・教科", ids: ["wordchain", "kanjibuild", "typing", "daily"] },
    { id: "action", icon: "✨", name: "感覚・星図",   ids: ["memory", "simon", "reflex", "rhythm", "constellation", "garden"] }
  ];

  // 横断連動マイルストーン（RPG本編・アイランド・パーク共通報酬マスター）
  var SYNERGY_MILESTONES = [
    {
      id: "syn_note_1", icon: "📓", title: "家庭学習のはじめの一歩",
      desc: "家庭学習ノートを1回提出する",
      check: function (m) { return m.noteCount >= 1; },
      prog: function (m) { return Math.min(1, m.noteCount) + " / 1"; },
      rewards: { items: [["特上かいふく草", 2]], gold: 200, parkPts: 30, gems: 1 }
    },
    {
      id: "syn_note_3", icon: "📘", title: "継続する探究者",
      desc: "家庭学習ノートを累計3回提出する",
      check: function (m) { return m.noteCount >= 3; },
      prog: function (m) { return Math.min(3, m.noteCount) + " / 3"; },
      rewards: { items: [["星精の霊水", 2]], gold: 500, parkPts: 50, gems: 2 }
    },
    {
      id: "syn_note_rank60", icon: "🌟", title: "深い探究のひらめき",
      desc: "家庭学習で探究ランク60以上を達成する",
      check: function (m) { return m.bestNoteRank >= 60; },
      prog: function (m) { return Math.min(60, m.bestNoteRank) + " / 60"; },
      rewards: { items: [["めぶきの葉", 1], ["星精の霊水", 1]], gold: 600, parkPts: 60, gems: 2 }
    },
    {
      id: "syn_games_3", icon: "🎮", title: "ミニゲーム探検家",
      desc: "ミニゲームを3種目以上クリアする",
      check: function (m) { return m.uniqueGames >= 3; },
      prog: function (m) { return Math.min(3, m.uniqueGames) + " / 3種目"; },
      rewards: { items: [["特上かいふく草", 3]], gold: 350, parkPts: 40, gems: 1 }
    },
    {
      id: "syn_games_8", icon: "🎡", title: "星の遊園地マスター",
      desc: "ミニゲームを8種目以上クリアする",
      check: function (m) { return m.uniqueGames >= 8; },
      prog: function (m) { return Math.min(8, m.uniqueGames) + " / 8種目"; },
      rewards: { items: [["星精の霊水", 3]], gold: 900, parkPts: 80, gems: 3 }
    },
    {
      id: "syn_cats_4", icon: "🌈", title: "4領域オールラウンダー",
      desc: "パズル・算数・ことば・感覚の4カテゴリすべてで1種目以上クリア",
      check: function (m) { return m.clearedCats >= 4; },
      prog: function (m) { return m.clearedCats + " / 4カテゴリ"; },
      rewards: { items: [["めぶきの葉", 2], ["星精の霊水", 2]], gold: 1200, parkPts: 100, gems: 4 }
    },
    {
      id: "syn_isl_dex50", icon: "🏛️", title: "ほしぞら島の名館長",
      desc: "ほしぞらアイランドの総合図鑑達成率50%以上",
      check: function (m) { return m.islandDexPct >= 50; },
      prog: function (m) { return Math.min(50, m.islandDexPct) + "% / 50%"; },
      rewards: { items: [["星精の霊水", 3], ["めぶきの葉", 1]], gold: 1000, parkPts: 90, gems: 3 }
    },
    {
      id: "syn_rpg_s10", icon: "⚔️", title: "星渡り中盤突破記念",
      desc: "RPG本編でステージ10以上に到達する",
      check: function (m) { return m.reachedStage >= 10; },
      prog: function (m) { return "S" + m.reachedStage + " / S10"; },
      rewards: { items: [["星精の霊水", 4]], gold: 1500, parkPts: 120, gems: 5 }
    },
    {
      id: "syn_games_20", icon: "📺", title: "クイズ＆広場エキスパート",
      desc: "ミニゲーム（全100種）を20種目以上クリアする",
      check: function (m) { return m.uniqueGames >= 20; },
      prog: function (m) { return Math.min(20, m.uniqueGames) + " / 20種目"; },
      rewards: { items: [["めぶきの葉", 2], ["星精の霊水", 3]], gold: 2000, parkPts: 180, gems: 5 }
    },
    {
      id: "syn_games_50", icon: "🌟", title: "半百の知恵チャレンジャー",
      desc: "ミニゲームを50種目以上クリアする",
      check: function (m) { return m.uniqueGames >= 50; },
      prog: function (m) { return Math.min(50, m.uniqueGames) + " / 50種目"; },
      rewards: { items: [["めぶきの葉", 3], ["星精の霊水", 5]], gold: 4500, parkPts: 350, gems: 8 }
    },
    {
      id: "syn_games_100", icon: "👑", title: "100種目グランドマスター",
      desc: "ミニゲーム全100種目を完全制覇する",
      check: function (m) { return m.uniqueGames >= 100; },
      prog: function (m) { return Math.min(100, m.uniqueGames) + " / 100種目"; },
      rewards: { items: [["めぶきの葉", 5], ["星精の霊水", 8]], gold: 10000, parkPts: 800, gems: 15 }
    }
  ];

  // RPG本編ステージ到達で解放されるアイランド・パーク特典一覧（表示・参照共通マスター）
  var STAGE_UNLOCK_GUIDE = [
    { stage: 3,  icon: "🦴", label: "アイランドDIY『化石展示モニュメント』解放" },
    { stage: 5,  icon: "🐬", label: "特別住民『コバルト』招待＆DIY『学びのトロフィー棚』解放" },
    { stage: 8,  icon: "🌠", label: "アイランドDIY『星渡り大天文台』解放" },
    { stage: 10, icon: "🦢", label: "特別住民『オーロラ』招待解放" },
    { stage: 12, icon: "🏆", label: "アイランドDIY『勇者の凱旋ゲート』解放" },
    { stage: 16, icon: "🌌", label: "アイランドDIY『オーロラ光の柱』解放" }
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function playSE(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (_) { void _; }
  }

  function loadStore() {
    var data = { claimed: {} };
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v16StudySynergy && typeof st.v16StudySynergy === "object") {
        data.claimed = Object.assign({}, st.v16StudySynergy.claimed || {});
      }
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          var p = JSON.parse(raw);
          if (p && p.claimed) data.claimed = Object.assign(data.claimed, p.claimed);
        }
      }
    } catch (_) { void _; }
    return data;
  }

  function saveStore(data) {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) {
        st.v16StudySynergy = { claimed: Object.assign({}, data.claimed || {}) };
        if (SL.State.markDirty) SL.State.markDirty();
      }
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
  }

  function getReachedStage() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (SL.DQCatalog && typeof SL.DQCatalog.getReachedStage === "function") {
        return Math.max(1, Math.min(20, Number(SL.DQCatalog.getReachedStage(st)) || 1));
      }
    } catch (_) { void _; }
    return 1;
  }

  function isStageUnlocked(reqStage) {
    var req = Math.max(1, Math.floor(Number(reqStage) || 1));
    return getReachedStage() >= req;
  }

  function collectMetrics() {
    var noteCount = 0, bestNoteRank = 0, totalGameClears = 0;
    var clearedMap = {};
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.getData === "function") {
        var pd = SL.V14StudyPark.getData() || {};
        var s = pd.stats || {};
        noteCount = Math.max(0, Number(s.noteCount || 0));
        bestNoteRank = Math.max(0, Number(s.bestNoteRank || 0));
        var cg = s.clearedGames || {};
        Object.keys(cg).forEach(function (k) {
          if (Number(cg[k]) > 0) clearedMap[k] = Number(cg[k]);
        });
        if ((s.slideClears || 0) > 0 && !clearedMap.slide) clearedMap.slide = s.slideClears;
        if ((s.memoryClears || 0) > 0 && !clearedMap.memory) clearedMap.memory = s.memoryClears;
        if ((s.lightsClears || 0) > 0 && !clearedMap.lights) clearedMap.lights = s.lightsClears;
        if ((s.codeClears || 0) > 0 && !clearedMap.code) clearedMap.code = s.codeClears;
        if ((s.simonBest || 0) >= 3 && !clearedMap.simon) clearedMap.simon = 1;
        if ((s.mathClears || 0) > 0 && !clearedMap.math) clearedMap.math = s.mathClears;
        if ((s.dailyClears || 0) > 0 && !clearedMap.daily) clearedMap.daily = s.dailyClears;
        if ((s.gardenItems || 0) >= 3 && !clearedMap.garden) clearedMap.garden = 1;
        Object.keys(clearedMap).forEach(function (k) { totalGameClears += Number(clearedMap[k] || 0); });
        if ((s.gamesWon || 0) > totalGameClears) totalGameClears = Number(s.gamesWon || 0);
      }
    } catch (_) { void _; }

    var uniqueGames = Object.keys(clearedMap).length;
    var dynByCat = {};
    var totalRegistered = 0;
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.getRegisteredGames === "function") {
        var rKeys = SL.V14StudyPark.getRegisteredGames() || [];
        totalRegistered = rKeys.length;
        rKeys.forEach(function (gid) {
          var cid = SL.V14StudyPark.getGameCategory ? SL.V14StudyPark.getGameCategory(gid, null) : "action";
          if (SL.V17Park100 && SL.V17Park100.CATALOG) {
            var found = SL.V17Park100.CATALOG.find(function (x) { return x.id === gid; });
            if (found && found.cat) cid = found.cat;
          }
          (dynByCat[cid] = dynByCat[cid] || []).push(gid);
        });
      }
    } catch (_) { void _; }
    var catSummary = CATEGORY_META.map(function (c) {
      var ids = (dynByCat[c.id] && dynByCat[c.id].length) ? dynByCat[c.id] : c.ids;
      var done = ids.filter(function (id) { return (clearedMap[id] || 0) > 0; }).length;
      return { id: c.id, icon: c.icon, name: c.name, done: done, total: ids.length, cleared: done > 0 };
    }).filter(function (c) { return c.total > 0; });
    var clearedCats = catSummary.filter(function (c) { return c.cleared; }).length;
    var totalGames = Math.max(20, totalRegistered || catSummary.reduce(function (a, c) { return a + c.total; }, 0));

    var islandRank = 1, islandDexPct = 0, islandBadges = 0, islandRpgBonusPct = 0, islandStudyBonusPct = 0;
    try {
      if (SL.V16Island) {
        if (typeof SL.V16Island.calcIslandRank === "function") {
          islandRank = Number((SL.V16Island.calcIslandRank() || {}).rank || 1);
        }
        if (typeof SL.V16Island.getDexSummary === "function") {
          islandDexPct = Number((SL.V16Island.getDexSummary() || {}).totalPct || 0);
        }
        if (typeof SL.V16Island.calcDecorBonus === "function") {
          var db = SL.V16Island.calcDecorBonus() || {};
          islandRpgBonusPct = Number(db.rpgBonusPct || 0);
          islandStudyBonusPct = Number(db.studyBonusPct || 0);
        }
        var idata = (typeof SL.V16Island.peekData === "function")
          ? SL.V16Island.peekData()
          : (typeof SL.V16Island.getData === "function" ? SL.V16Island.getData() : null);
        if (idata) islandBadges = Object.keys(idata.resBadges || {}).length;
      }
    } catch (_) { void _; }

    var reachedStage = getReachedStage();
    var battlesWon = 0;
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) battlesWon = Number(st.battlesWon || 0);
    } catch (_) { void _; }

    return {
      noteCount: noteCount,
      bestNoteRank: bestNoteRank,
      uniqueGames: uniqueGames,
      totalGames: totalGames,
      totalGameClears: totalGameClears,
      clearedCats: clearedCats,
      catSummary: catSummary,
      clearedMap: clearedMap,
      islandRank: islandRank,
      islandDexPct: islandDexPct,
      islandBadges: islandBadges,
      islandRpgBonusPct: islandRpgBonusPct,
      islandStudyBonusPct: islandStudyBonusPct,
      reachedStage: reachedStage,
      battlesWon: battlesWon
    };
  }

  function getSnapshot() {
    var m = collectMetrics();
    var store = loadStore();

    var expBonus =
      Math.min(0.18, m.noteCount * 0.03) +
      Math.min(0.14, m.uniqueGames * 0.015) +
      Math.min(0.08, m.islandDexPct * 0.0008) +
      Math.min(0.06, m.islandRpgBonusPct / 100) +
      Math.min(0.04, m.islandBadges * 0.01);
    var rpgExpMult = Number(Math.min(1.50, 1 + expBonus).toFixed(3));

    var goldBonus =
      Math.min(0.15, m.noteCount * 0.025) +
      Math.min(0.14, m.uniqueGames * 0.015) +
      Math.min(0.08, Math.max(0, m.islandRank - 1) * 0.02) +
      Math.min(0.08, m.islandRpgBonusPct / 100);
    var rpgGoldMult = Number(Math.min(1.45, 1 + goldBonus).toFixed(3));

    var recruitBonus =
      Math.min(0.12, m.noteCount * 0.02) +
      Math.min(0.10, m.clearedCats * 0.025) +
      Math.min(0.08, m.islandBadges * 0.02) +
      Math.min(0.05, m.bestNoteRank >= 50 ? 0.05 : 0);
    var rpgRecruitMult = Number(Math.min(1.35, 1 + recruitBonus).toFixed(3));

    var rpgCritBonus = Number(Math.min(0.05,
      m.clearedCats * 0.006 +
      (m.bestNoteRank >= 60 ? 0.012 : (m.bestNoteRank >= 30 ? 0.006 : 0)) +
      Math.min(0.014, m.islandBadges * 0.0035)
    ).toFixed(4));

    var stageStep = Math.max(0, m.reachedStage - 1);
    var parkPtMult = Number(Math.min(1.50, 1 + stageStep * 0.02 + (m.islandStudyBonusPct / 100)).toFixed(3));
    var parkExpMult = Number(Math.min(1.40, 1 + stageStep * 0.018).toFixed(3));
    var islandRareBonus = Number(Math.min(0.18, stageStep * 0.006 + m.uniqueGames * 0.005).toFixed(3));

    var claimableCount = 0;
    var milestones = SYNERGY_MILESTONES.map(function (ms) {
      var done = !!ms.check(m);
      var claimed = !!(store.claimed && store.claimed[ms.id]);
      if (done && !claimed) claimableCount++;
      return {
        id: ms.id, icon: ms.icon, title: ms.title, desc: ms.desc,
        prog: ms.prog(m), done: done, claimed: claimed, rewards: ms.rewards
      };
    });

    return {
      metrics: m,
      rpgExpMult: rpgExpMult,
      rpgGoldMult: rpgGoldMult,
      rpgRecruitMult: rpgRecruitMult,
      rpgCritBonus: rpgCritBonus,
      parkPtMult: parkPtMult,
      parkExpMult: parkExpMult,
      islandRareBonus: islandRareBonus,
      milestones: milestones,
      claimableCount: claimableCount
    };
  }

  function claimMilestone(id) {
    var ms = null;
    for (var i = 0; i < SYNERGY_MILESTONES.length; i++) {
      if (SYNERGY_MILESTONES[i].id === id) { ms = SYNERGY_MILESTONES[i]; break; }
    }
    if (!ms) return { ok: false, msg: "対象のマイルストーンが見つかりません。" };
    var store = loadStore();
    if (store.claimed[id]) return { ok: false, msg: "すでに受け取り済みです。" };
    var m = collectMetrics();
    if (!ms.check(m)) return { ok: false, msg: "まだ達成条件を満たしていません。" };

    store.claimed[id] = Date.now();
    saveStore(store);

    var rw = ms.rewards || {};
    var notes = [];
    try {
      if (SL.State) {
        if (rw.gold && typeof SL.State.addGold === "function") {
          SL.State.addGold(rw.gold);
          notes.push("💰" + rw.gold + "G");
        }
        if (Array.isArray(rw.items) && typeof SL.State.addItem === "function") {
          rw.items.forEach(function (pair) {
            SL.State.addItem(pair[0], pair[1]);
            notes.push("🎒" + pair[0] + "×" + pair[1]);
          });
        }
      }
    } catch (_) { void _; }
    try {
      if (rw.parkPts && SL.V14StudyPark && typeof SL.V14StudyPark.addPoints === "function") {
        SL.V14StudyPark.addPoints(rw.parkPts, { fromGame: false, exp: 12 });
        notes.push("✨+" + rw.parkPts + "pt");
      }
    } catch (_) { void _; }
    try {
      if (rw.gems && SL.V16LoginGacha && typeof SL.V16LoginGacha.addGems === "function") {
        SL.V16LoginGacha.addGems(rw.gems, true);
        notes.push("💎星のかけら+" + rw.gems);
      }
    } catch (_) { void _; }

    playSE("fanfare");
    return { ok: true, msg: "🎉『" + ms.title + "』報酬を受け取った！ " + notes.join(" ／ ") };
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:10120;background:rgba(15,23,42,.76);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;font-family:'Hiragino Maru Gothic ProN','Yu Gothic',sans-serif;}" +
      ".v16-syn-shell{width:min(980px,98vw);max-height:93vh;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#0f172a;color:#f8fafc;border:2px solid #fbbf24;box-shadow:0 20px 50px rgba(0,0,0,.55);}" +
      ".v16-syn-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:12px 16px;background:linear-gradient(135deg,#1d4ed8,#7c3aed 55%,#0f766e);}" +
      ".v16-syn-body{padding:12px 14px;overflow-y:auto;flex:1;}" +
      ".v16-syn-card{background:rgba(30,41,59,.92);border:1.5px solid rgba(148,163,184,.35);border-radius:14px;padding:11px 13px;margin-bottom:10px;color:#f8fafc;}" +
      ".v16-syn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px;}" +
      ".v16-syn-stat{background:rgba(15,23,42,.78);border:1px solid rgba(96,165,250,.4);border-radius:12px;padding:9px 10px;}" +
      ".v16-syn-btn{border:none;border-radius:999px;padding:6px 13px;font-weight:800;font-size:12px;cursor:pointer;background:linear-gradient(135deg,#f59e0b,#eab308);color:#1e293b;}" +
      ".v16-syn-btn.sec{background:#334155;color:#f8fafc;border:1px solid #64748b;}" +
      ".v16-syn-btn.mint{background:linear-gradient(135deg,#10b981,#06b6d4);color:#fff;}" +
      ".v16-syn-btn:disabled{opacity:.5;cursor:not-allowed;}";
    document.head.appendChild(st);
  }

  function formatRewardText(rw) {
    var parts = [];
    if (rw.items) rw.items.forEach(function (p) { parts.push(p[0] + "×" + p[1]); });
    if (rw.gold) parts.push(rw.gold + "G");
    if (rw.parkPts) parts.push("✨" + rw.parkPts + "pt");
    if (rw.gems) parts.push("💎" + rw.gems);
    return parts.join("・");
  }

  function renderInto(container, opts) {
    if (!container) return;
    ensureStyles();
    var o = opts || {};
    var snap = getSnapshot();
    var m = snap.metrics;
    var msgText = o.msg || ("RPG本編・家庭学習・ミニゲーム" + (m.totalGames || 100) + "種・ほしぞらアイランドの成果がすべて相互にパワーアップします！");

    while (container.firstChild) container.removeChild(container.firstChild);
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var c1 = mkDiv("v16-syn-card", "background:linear-gradient(135deg,rgba(30,58,138,.92),rgba(88,28,135,.88));border-color:#fde047;");
    var c1Top = mkDiv("", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;");
    var c1Ttl = document.createElement("strong"); c1Ttl.style.cssText = "font-size:14.5px;color:#fef08a;"; c1Ttl.textContent = "🌟 学びの連動ボード（発動中の全クロスボーナス）";
    var jRow = mkDiv("", "display:flex;gap:6px;flex-wrap:wrap;");
    var mkJump = function (to, txt) { var b = document.createElement("button"); b.type = "button"; b.className = "v16-syn-btn mint"; b.setAttribute("data-syn-jump", to); b.textContent = txt; return b; };
    jRow.appendChild(mkJump("park", "🎡 ミニゲーム" + (m.totalGames || 100) + "種へ"));
    jRow.appendChild(mkJump("note", "📓 家庭学習提出へ"));
    jRow.appendChild(mkJump("island", "🏝️ アイランドへ"));
    c1Top.appendChild(c1Ttl); c1Top.appendChild(jRow); c1.appendChild(c1Top);
    var msgEl = mkDiv("", "font-size:12px;color:#fde68a;margin-bottom:8px;font-weight:700;", msgText); msgEl.id = "v16-syn-msg"; c1.appendChild(msgEl);
    var bGrid = mkDiv("v16-syn-grid");
    var addStat = function (tCol, tTxt, vCol, vTxt, sTxt) {
      var stD = mkDiv("v16-syn-stat");
      stD.appendChild(mkDiv("", "font-size:11px;color:" + tCol + ";", tTxt));
      stD.appendChild(mkDiv("", "font-size:15px;font-weight:900;color:" + vCol + ";margin-top:2px;", vTxt));
      stD.appendChild(mkDiv("", "font-size:11px;color:#cbd5e1;", sTxt));
      bGrid.appendChild(stD);
    };
    addStat("#93c5fd", "⚔️ RPG本編 バトル応援", "#fde047", "EXP ×" + snap.rpgExpMult.toFixed(2) + " ／ G ×" + snap.rpgGoldMult.toFixed(2), "仲間加入 ×" + snap.rpgRecruitMult.toFixed(2) + " ／ 会心 +" + (snap.rpgCritBonus * 100).toFixed(1) + "%");
    addStat("#6ee7b7", "🎡 パーク＆ミニゲーム" + (m.totalGames || 100) + "種", "#4ade80", "スターPt ×" + snap.parkPtMult.toFixed(2), "RPG到達 S" + m.reachedStage + "/20 ＆ 学習家具 +" + m.islandStudyBonusPct + "%");
    addStat("#f9a8d4", "🏝️ ほしぞらアイランド", "#f472b6", "レア出現 +" + Math.round(snap.islandRareBonus * 100) + "%", "島★" + m.islandRank + " ／ 総合図鑑 " + m.islandDexPct + "% ／ 絆バッジ " + m.islandBadges + "個");
    addStat("#fde68a", "📓 家庭学習＆4領域制覇", "#fbbf24", "提出 " + m.noteCount + "回（最高R" + m.bestNoteRank + "）", "クリア種目 " + m.uniqueGames + "/" + (m.totalGames || 100) + " ／ " + m.clearedCats + "/" + m.catSummary.length + "領域");
    c1.appendChild(bGrid); container.appendChild(c1);
    var c2 = mkDiv("v16-syn-card");
    c2.appendChild(mkDiv("", "font-weight:900;color:#93c5fd;margin-bottom:6px;", "🧩 ミニゲーム" + (m.totalGames || 100) + "種・カテゴリ制覇状況（4領域以上制覇で会心＆加入率UP！）"));
    var catGrid = mkDiv("", "display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;");
    m.catSummary.forEach(function (c) {
      var cr = mkDiv("", "padding:7px 10px;border-radius:10px;background:rgba(15,23,42,.7);border:1px solid " + (c.cleared ? "#34d399" : "#475569") + ";display:flex;justify-content:space-between;align-items:center;font-size:12px;");
      var s1 = document.createElement("span"); s1.appendChild(document.createTextNode(String(c.icon || "") + " "));
      var sb = document.createElement("strong"); sb.textContent = String(c.name || ""); s1.appendChild(sb);
      var s2 = document.createElement("span"); s2.style.cssText = "color:" + (c.cleared ? "#4ade80" : "#94a3b8") + ";font-weight:800;"; s2.textContent = c.done + " / " + c.total + "種";
      cr.appendChild(s1); cr.appendChild(s2); catGrid.appendChild(cr);
    });
    c2.appendChild(catGrid); container.appendChild(c2);
    var c3 = mkDiv("v16-syn-card");
    c3.appendChild(mkDiv("", "font-weight:900;color:#fde047;margin-bottom:6px;", "🎁 学び連動マイルストーン補給品（RPG本編＆島へ即時支給）"));
    snap.milestones.forEach(function (ms) {
      var mr = mkDiv("", "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:11px;background:rgba(15,23,42,.72);border:1px solid " + (ms.done && !ms.claimed ? "#fbbf24" : "#334155") + ";margin-bottom:6px;");
      var ml = mkDiv("");
      var mt = mkDiv("", "font-weight:800;font-size:13px;");
      mt.appendChild(document.createTextNode(String(ms.icon || "") + " " + String(ms.title || "") + " "));
      var mp = document.createElement("span"); mp.style.cssText = "font-size:11px;color:#93c5fd;"; mp.textContent = "（" + String(ms.prog || "") + "）"; mt.appendChild(mp);
      ml.appendChild(mt);
      ml.appendChild(mkDiv("", "font-size:11px;color:#cbd5e1;", String(ms.desc || "") + " ／ 報酬：" + formatRewardText(ms.rewards)));
      var mb = document.createElement("button"); mb.type = "button";
      if (ms.claimed) { mb.className = "v16-syn-btn sec"; mb.disabled = true; mb.textContent = "✅ 受取済"; }
      else if (ms.done) { mb.className = "v16-syn-btn"; mb.setAttribute("data-syn-claim", ms.id); mb.textContent = "🎁 報酬を受け取る"; }
      else { mb.className = "v16-syn-btn sec"; mb.disabled = true; mb.textContent = "🔒 " + String(ms.prog || ""); }
      mr.appendChild(ml); mr.appendChild(mb); c3.appendChild(mr);
    });
    container.appendChild(c3);
    var c4 = mkDiv("v16-syn-card");
    c4.appendChild(mkDiv("", "font-weight:900;color:#6ee7b7;margin-bottom:6px;", "⚔️ RPG本編（S1〜S20）到達によるアイランド限定解放"));
    var stGrid = mkDiv("", "display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:6px;");
    STAGE_UNLOCK_GUIDE.forEach(function (u) {
      var ok = m.reachedStage >= u.stage;
      var sr = mkDiv("", "padding:6px 10px;border-radius:9px;background:rgba(15,23,42,.68);border:1px solid " + (ok ? "#38bdf8" : "#334155") + ";font-size:11.5px;display:flex;justify-content:space-between;gap:6px;");
      var sl = document.createElement("span"); sl.textContent = String(u.icon || "") + " " + String(u.label || "");
      var sv = document.createElement("strong"); sv.style.cssText = "color:" + (ok ? "#4ade80" : "#f59e0b") + ";white-space:nowrap;"; sv.textContent = ok ? "✅ 解放済" : ("🔒 S" + u.stage + "到達");
      sr.appendChild(sl); sr.appendChild(sv); stGrid.appendChild(sr);
    });
    c4.appendChild(stGrid); container.appendChild(c4);

    container.querySelectorAll("[data-syn-claim]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var r = claimMilestone(btn.getAttribute("data-syn-claim"));
        renderInto(container, { msg: r.msg });
      });
    });
    container.querySelectorAll("[data-syn-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var to = btn.getAttribute("data-syn-jump");
        closeBoard();
        if (to === "island" && SL.V16Island && SL.V16Island.open) SL.V16Island.open("out");
        else if (to === "park" && SL.V14StudyPark && SL.V14StudyPark.open) SL.V14StudyPark.open("park");
        else if (to === "note" && SL.V14StudyPark && SL.V14StudyPark.open) SL.V14StudyPark.open("note");
      });
    });
  }

  function openBoard() {
    if (typeof document === "undefined" || !document.body) return false;
    closeBoard();
    ensureStyles();
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    var _sh = document.createElement("div"); _sh.className = "v16-syn-shell";
    var _hd = document.createElement("div"); _hd.className = "v16-syn-head";
    var _st = document.createElement("strong"); _st.style.cssText = "font-size:16px;color:#fef08a;"; _st.textContent = "🌟 学びの連動ボード（RPG × 家庭学習 × ミニゲーム100種 × 島）";
    var _cl = document.createElement("button"); _cl.type = "button"; _cl.id = "v16-syn-close"; _cl.className = "v16-syn-btn sec"; _cl.textContent = "✕ とじる";
    _hd.appendChild(_st); _hd.appendChild(_cl);
    var _bd = document.createElement("div"); _bd.className = "v16-syn-body"; _bd.id = "v16-syn-modal-body";
    _sh.appendChild(_hd); _sh.appendChild(_bd); ov.appendChild(_sh);
    document.body.appendChild(ov);
    var cl = ov.querySelector("#v16-syn-close");
    if (cl) cl.addEventListener("click", closeBoard);
    renderInto(ov.querySelector("#v16-syn-modal-body"));
    playSE("cursor");
    return true;
  }

  function closeBoard() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function mountTopButton() {
    if (typeof document === "undefined" || !document.body) return;
    var topIsl = document.getElementById("btn-top-island") || document.getElementById("btn-top-minigames");
    if (topIsl && topIsl.parentElement && !document.getElementById("btn-top-synergy")) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "btn-top-synergy";
      b.className = "top-btn";
      b.style.cssText = "background:linear-gradient(135deg,#6366f1,#f59e0b);color:#fff;border-color:#fef08a;";
      b.textContent = "🌟 学び連動";
      b.addEventListener("click", function () { openBoard(); });
      topIsl.parentElement.insertBefore(b, topIsl.nextSibling);
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(mountTopButton, 120); });
    else setTimeout(mountTopButton, 120);
  }

  SL.StudySynergy = {
    _ver: 1,
    CATEGORY_META: CATEGORY_META,
    SYNERGY_MILESTONES: SYNERGY_MILESTONES,
    STAGE_UNLOCK_GUIDE: STAGE_UNLOCK_GUIDE,
    getReachedStage: getReachedStage,
    isStageUnlocked: isStageUnlocked,
    getSnapshot: getSnapshot,
    getRpgRewardMult: function () { var s = getSnapshot(); return { expMult: s.rpgExpMult, goldMult: s.rpgGoldMult }; },
    getRpgRecruitMult: function () { return getSnapshot().rpgRecruitMult; },
    getRpgCritBonus: function () { return getSnapshot().rpgCritBonus; },
    getParkPtMult: function () { return getSnapshot().parkPtMult; },
    getParkExpMult: function () { return getSnapshot().parkExpMult; },
    getIslandRareBonus: function () { return getSnapshot().islandRareBonus; },
    claimMilestone: claimMilestone,
    renderInto: renderInto,
    openBoard: openBoard,
    closeBoard: closeBoard
  };
})();
/* V16_STUDY_SYNERGY_END */
