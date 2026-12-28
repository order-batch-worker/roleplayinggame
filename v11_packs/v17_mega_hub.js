/* V17_MEGA_HUB_START - Unified Launcher & Learning Reward Hub for Large Educational Games */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V17MegaHub && SL.V17MegaHub._ver >= 1) return;

  var STORE_KEY = "sl_v17_megahub_v1";
  var STYLE_ID = "v17-megahub-style";
  var MODAL_ID = "v17-megahub-modal";

  var titles = [];
  var titleMap = Object.create(null);
  var activeCleanup = null;
  var activeId = "";
  var activeCat = "all";

  function defaultData() {
    return { _ver: 1, records: {}, totalClears: 0, totalQuizOk: 0 };
  }
  var data = defaultData();
  var _loaded = false;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function se(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (_) { void _; }
  }

  function loadData(force) {
    if (_loaded && !force) return data;
    _loaded = true;
    var raw = null;
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v17MegaHub && typeof st.v17MegaHub === "object") raw = st.v17MegaHub;
    } catch (_) { void _; }
    if (!raw) {
      try {
        if (typeof localStorage !== "undefined") {
          var s = localStorage.getItem(STORE_KEY);
          if (s) raw = JSON.parse(s);
        }
      } catch (_) { void _; }
    }
    if (raw && typeof raw === "object") {
      data = Object.assign(defaultData(), raw);
      data.records = Object.assign({}, raw.records || {});
    }
    return data;
  }

  function saveData() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) st.v17MegaHub = data;
      if (SL.State && typeof SL.State.markDirty === "function") SL.State.markDirty();
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
  }

  var FALLBACK_QUIZZES = [
    { subj: "算数", q: "三角形の3つの内角の和は何度？", opts: ["90度", "180度", "270度", "360度"], ans: 1, exp: "どんな三角形でも内角の和は180度です。" },
    { subj: "算数", q: "12 × 15 の答えはいくつ？", opts: ["150", "165", "180", "195"], ans: 2, exp: "12×10=120、12×5=60、合計180です。" },
    { subj: "理科", q: "植物が光を使って養分と酸素を作るはたらきは？", opts: ["呼吸", "蒸散", "光合成", "発酵"], ans: 2, exp: "葉緑体で水と二酸化炭素から光合成を行います。" },
    { subj: "理科", q: "空気中で最も割合が大きい気体は？", opts: ["酸素", "窒素", "二酸化炭素", "水素"], ans: 1, exp: "空気の約78%は窒素、約21%は酸素です。" },
    { subj: "社会", q: "日本で一番長い川はどれ？", opts: ["利根川", "石狩川", "信濃川", "四万十川"], ans: 2, exp: "信濃川は全長367kmで日本最長です。" },
    { subj: "社会", q: "鎌倉幕府を開いた人物はだれ？", opts: ["平清盛", "源頼朝", "足利尊氏", "徳川家康"], ans: 1, exp: "源頼朝が鎌倉に武家政権を開きました。" },
    { subj: "国語", q: "「温故知新」の意味として正しいのは？", opts: ["古いことから新しい知恵を得る", "新しい道具だけを使う", "毎日あたたかく過ごす", "昔を忘れる"], ans: 0, exp: "故きを温ねて新しきを知ることです。" },
    { subj: "英語", q: "英語で「図書館」を意味する単語は？", opts: ["hospital", "library", "station", "kitchen"], ans: 1, exp: "library が図書館です。" },
    { subj: "情報", q: "安全なパスワードの作り方はどれ？", opts: ["生年月日だけにする", "英大文字・小文字・数字を混ぜて長くする", "123456にする", "全サイト同じにする"], ans: 1, exp: "長く複雑な文字列をサービスごとに分けるのが安全です。" }
  ];

  function fetchQuiz(subjHint, diff) {
    try {
      if (SL.DB && typeof SL.DB.generateQuiz === "function") {
        var unit = SL.DB.random ? SL.DB.random(subjHint ? { subject: subjHint } : null) : null;
        var q = SL.DB.generateQuiz(unit, diff || "normal");
        if (q && q.prompt && Array.isArray(q.choices) && q.choices.length >= 2) {
          var ansIdx = (typeof q.answerIdx === "number") ? q.answerIdx : (typeof q.correct === "number" ? q.correct : 0);
          var opts = q.choices.map(function (c) { return typeof c === "string" ? c : (c && c.text ? c.text : String(c)); });
          if (ansIdx >= 0 && ansIdx < opts.length) {
            return {
              subj: (unit && unit.subject) || subjHint || "総合",
              q: String(q.prompt),
              opts: opts,
              ans: ansIdx,
              exp: String(q.explanation || q.hint || "学びのポイントを確認しよう！")
            };
          }
        }
      }
    } catch (_) { void _; }
    var pool = subjHint ? FALLBACK_QUIZZES.filter(function (x) { return x.subj.indexOf(subjHint) >= 0; }) : FALLBACK_QUIZZES;
    var base = pool[Math.floor(Math.random() * pool.length)] || FALLBACK_QUIZZES[0];
    return { subj: base.subj, q: base.q, opts: base.opts.slice(), ans: base.ans, exp: base.exp };
  }

  function recordQuizResult(ok) {
    loadData();
    if (ok) {
      data.totalQuizOk = (data.totalQuizOk || 0) + 1;
      saveData();
    }
  }

  function awardReward(gameId, opts) {
    loadData();
    var o = opts || {};
    var pts = Math.max(0, Math.round(Number(o.pts) || 35));
    var gold = Math.max(0, Math.round(Number(o.gold) || 180));
    var score = Math.max(0, Math.round(Number(o.score) || 0));
    var rank = o.rank || "A";
    var rec = data.records[gameId] || { clears: 0, bestScore: 0, bestRank: "" };
    rec.clears++;
    if (score > rec.bestScore) rec.bestScore = score;
    var rankOrder = { S: 4, A: 3, B: 2, C: 1 };
    if ((rankOrder[rank] || 0) >= (rankOrder[rec.bestRank] || 0)) rec.bestRank = rank;
    data.records[gameId] = rec;
    data.totalClears = (data.totalClears || 0) + 1;
    saveData();

    var actualPts = pts;
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.addPoints === "function") {
        var r = SL.V14StudyPark.addPoints(pts, { fromGame: true, gameId: gameId, exp: o.exp || 24, statKey: "gamesWon", statInc: 1 });
        if (r && typeof r.actualDelta === "number" && r.actualDelta > 0) actualPts = r.actualDelta;
      }
    } catch (_) { void _; }
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && gold > 0) {
        st.gold = (Number(st.gold) || 0) + gold;
        if (SL.State.markDirty) SL.State.markDirty();
        if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
      }
    } catch (_) { void _; }
    se("fanfare");
    return { pts: actualPts, gold: gold, record: rec };
  }

  function registerTitle(id, def) {
    if (!id || !def) return;
    var item = Object.assign({ id: id, cat: "action", icon: "🎮", name: id, badge: "学習連動", desc: "", studyDesc: "" }, def);
    if (!titleMap[id]) titles.push(item);
    else {
      var idx = titles.findIndex(function (x) { return x.id === id; });
      if (idx >= 0) titles[idx] = item;
    }
    titleMap[id] = item;
    if (!activeId) activeId = id;
  }

  function cleanupActiveGame() {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch (_) { void _; }
    }
    activeCleanup = null;
  }

  function setCleanup(fn) {
    activeCleanup = typeof fn === "function" ? fn : null;
  }

  // 共通オーバーレイ学習クイズUI（ゲーム一時停止→解答→即時復帰）
  function openQuizOverlay(hostEl, opts, onDone) {
    if (!hostEl) { if (onDone) onDone({ ok: true, q: null }); return null; }
    var o = opts || {};
    var q = o.quiz || fetchQuiz(o.subj, o.diff);
    var old = hostEl.querySelector(".v17-mh-qov");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = document.createElement("div");
    ov.className = "v17-mh-qov";
    var qb = document.createElement("div"); qb.className = "v17-mh-qbox";
    var qt1 = document.createElement("div"); qt1.style.cssText = "font-size:12px;color:#fde047;font-weight:800;margin-bottom:4px;"; qt1.textContent = String(o.title || ("💡 学習チャレンジ【" + q.subj + "】"));
    var qt2 = document.createElement("div"); qt2.style.cssText = "font-size:14px;font-weight:800;color:#f8fafc;line-height:1.5;margin-bottom:10px;"; qt2.textContent = String(q.q || "");
    var og = document.createElement("div"); og.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;";
    q.opts.forEach(function (op, i) {
      var ob = document.createElement("button"); ob.type = "button"; ob.className = "v17-mh-btn sec"; ob.style.cssText = "text-align:left;padding:8px 10px;"; ob.setAttribute("data-mhqa", String(i)); ob.textContent = (i + 1) + ". " + String(op); og.appendChild(ob);
    });
    var qr = document.createElement("div"); qr.className = "v17-mh-qres"; qr.style.cssText = "margin-top:8px;font-size:12px;color:#86efac;min-height:18px;";
    qb.appendChild(qt1); qb.appendChild(qt2); qb.appendChild(og); qb.appendChild(qr); ov.appendChild(qb);
    hostEl.appendChild(ov);
    var answered = false;
    ov.querySelectorAll("[data-mhqa]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var pick = Number(b.getAttribute("data-mhqa"));
        var ok = pick === q.ans;
        recordQuizResult(ok);
        se(ok ? "spark" : "wrong");
        var resEl = ov.querySelector(".v17-mh-qres");
        if (resEl) {
          resEl.style.color = ok ? "#4ade80" : "#fca5a5";
          resEl.textContent = (ok ? "⭕ 正解！ " : "❌ 惜しい（正解：" + q.opts[q.ans] + "） ") + q.exp;
        }
        setTimeout(function () {
          if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
          if (typeof onDone === "function") onDone({ ok: ok, q: q });
        }, ok ? 520 : 980);
      });
    });
    return ov;
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482100;background:rgba(2,6,23,.88);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;}",
      ".v17-mh-shell{width:min(1040px,98vw);max-height:95vh;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#0f172a,#1e1b4b);color:#f8fafc;border:2px solid #f59e0b;box-shadow:0 20px 55px rgba(0,0,0,.75);}",
      ".v17-mh-hd{padding:9px 14px;background:rgba(30,27,75,.95);border-bottom:1px solid rgba(251,191,36,.4);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;}",
      ".v17-mh-body{padding:10px 12px;overflow-y:auto;flex:1;}",
      ".v17-mh-btn{padding:6px 11px;border-radius:8px;border:1.5px solid #fbbf24;background:linear-gradient(135deg,#b45309,#d97706);color:#fff;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v17-mh-btn.sec{background:#1e293b;border-color:#64748b;color:#e2e8f0;}",
      ".v17-mh-btn.pri{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#7dd3fc;}",
      ".v17-mh-btn.active{background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f172a;border-color:#fef08a;}",
      ".v17-mh-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(251,191,36,.18);border:1px solid rgba(251,191,36,.5);color:#fef08a;}",
      ".v17-mh-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;}",
      ".v17-mh-card{padding:9px 11px;border-radius:11px;background:rgba(15,23,42,.82);border:1.5px solid #475569;cursor:pointer;transition:transform .12s,border-color .12s;}",
      ".v17-mh-card.active{border-color:#facc15;background:rgba(30,58,138,.55);box-shadow:0 0 0 2px rgba(250,204,21,.35);}",
      ".v17-mh-stage{position:relative;border-radius:12px;background:rgba(2,6,23,.85);border:1.5px solid rgba(56,189,248,.4);padding:10px;}",
      ".v17-mh-qov{position:absolute;inset:0;z-index:30;background:rgba(2,6,23,.84);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:12px;border-radius:12px;}",
      ".v17-mh-qbox{width:min(520px,96%);background:linear-gradient(180deg,#1e293b,#0f172a);border:2px solid #facc15;border-radius:12px;padding:12px 14px;box-shadow:0 14px 36px rgba(0,0,0,.7);}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function renderInto(container, isStandalone) {
    if (!container) return;
    loadData();
    ensureStyles();
    cleanupActiveGame();

    var cats = [
      { id: "all", label: "🎮 すべて(" + titles.length + ")" },
      { id: "action", label: "🏃 横スクロールアクション" },
      { id: "puzzle", label: "💎 連鎖パズル" },
      { id: "monster", label: "🐾 育成リーグ" },
      { id: "craft", label: "🧱 クラフト広場" }
    ].filter(function (c) {
      return c.id === "all" || titles.some(function (t) { return t.cat === c.id; });
    });

    var list = titles.filter(function (t) { return activeCat === "all" || t.cat === activeCat; });
    if (list.length && !list.some(function (t) { return t.id === activeId; })) activeId = list[0].id;
    var cur = titleMap[activeId] || list[0] || null;

    var showPicker = !!SL.V17MegaHub._pickerOpen;
    while (container.firstChild) container.removeChild(container.firstChild);
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var mkPill = function (txt) { var sp = document.createElement("span"); sp.className = "v17-mh-pill"; sp.textContent = txt; return sp; };
    var innerHost = null;
    if (isStandalone) {
      var sh = mkDiv("v17-mh-shell");
      var hd = mkDiv("v17-mh-hd");
      var hdL = mkDiv("");
      var hdS = document.createElement("strong"); hdS.style.cssText = "font-size:15.5px;color:#fef08a;"; hdS.textContent = "🎮 学習ゲーム館"; hdL.appendChild(hdS);
      hdL.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" ")); hdL.appendChild(mkPill("🏆 累計クリア " + (data.totalClears || 0) + "回"));
      hdL.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" ")); hdL.appendChild(mkPill("💡 クイズ正解 " + (data.totalQuizOk || 0) + "問"));
      var bCl = document.createElement("button"); bCl.type = "button"; bCl.id = "v17-mh-close"; bCl.className = "v17-mh-btn sec"; bCl.textContent = "✕ とじる";
      hd.appendChild(hdL); hd.appendChild(bCl); sh.appendChild(hd);
      innerHost = mkDiv("v17-mh-body"); sh.appendChild(innerHost); container.appendChild(sh);
      bCl.addEventListener("click", close);
    } else {
      var top = mkDiv("", "margin-bottom:8px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;");
      var ts = document.createElement("strong"); ts.style.cssText = "font-size:14.5px;color:#fef08a;"; ts.textContent = "🎮 学習ゲーム館";
      top.appendChild(ts); top.appendChild(mkPill("🏆 累計クリア " + (data.totalClears || 0) + "回"));
      container.appendChild(top); innerHost = container;
    }
    var pBar = mkDiv("v17-mh-pickbar", "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;padding:5px 9px;border-radius:9px;background:rgba(15,23,42,.88);border:1px solid rgba(250,204,21,.45);");
    var pBarL = mkDiv("", "display:flex;align-items:center;gap:8px;flex-wrap:wrap;");
    var pS = document.createElement("strong"); pS.style.cssText = "color:#fef08a;font-size:13px;"; pS.textContent = cur ? (cur.icon + " " + String(cur.name || "")) : "タイトル未選択";
    var pSp = document.createElement("span"); pSp.style.cssText = "font-size:11px;color:#93c5fd;"; pSp.textContent = "全" + titles.length + "タイトル収録・大画面プレイ中";
    pBarL.appendChild(pS); pBarL.appendChild(pSp);
    var tglPick = document.createElement("button"); tglPick.type = "button"; tglPick.id = "v17-mh-toggle-picker"; tglPick.className = "v17-mh-btn " + (showPicker ? "sec" : "pri"); tglPick.style.cssText = "font-size:11.5px;padding:4px 10px;";
    tglPick.textContent = showPicker ? "▲ タイトル一覧をたたむ（画面最大化）" : ("📋 他の大型ゲーム(" + titles.length + "種)を選ぶ");
    pBar.appendChild(pBarL); pBar.appendChild(tglPick); innerHost.appendChild(pBar);
    var pWrap = mkDiv("v17-mh-picker-wrap", "display:" + (showPicker ? "block" : "none") + ";");
    var catRow = mkDiv("", "display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;");
    cats.forEach(function (c) {
      var cb = document.createElement("button"); cb.type = "button"; cb.className = "v17-mh-btn sec " + (activeCat === c.id ? "active" : ""); cb.style.cssText = "font-size:11.5px;padding:4px 9px;"; cb.setAttribute("data-mhcat", c.id); cb.textContent = String(c.label || ""); catRow.appendChild(cb);
    });
    pWrap.appendChild(catRow);
    var cardsEl = mkDiv("v17-mh-cards");
    list.forEach(function (t) {
      var rec = data.records[t.id];
      var cd = mkDiv("v17-mh-card " + (cur && cur.id === t.id ? "active" : "")); cd.setAttribute("data-mhid", t.id);
      var cTop = mkDiv("", "display:flex;justify-content:space-between;align-items:center;gap:4px;");
      var cSt = document.createElement("strong"); cSt.style.cssText = "font-size:13px;color:#fef08a;"; cSt.textContent = t.icon + " " + String(t.name || "");
      cTop.appendChild(cSt); cTop.appendChild(mkPill(rec && rec.clears ? ("★" + rec.bestRank + " (" + rec.clears + "勝)") : String(t.badge || "")));
      cd.appendChild(cTop); cd.appendChild(mkDiv("", "font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.4;", t.desc)); cardsEl.appendChild(cd);
    });
    pWrap.appendChild(cardsEl); innerHost.appendChild(pWrap);
    var stage = mkDiv("v17-mh-stage"); stage.id = "v17-mh-stage"; innerHost.appendChild(stage);
    container.querySelectorAll("[data-mhcat]").forEach(function (b) {
      b.addEventListener("click", function () { activeCat = b.getAttribute("data-mhcat"); se("cursor"); renderInto(container, isStandalone); });
    });
    tglPick.addEventListener("click", function () { SL.V17MegaHub._pickerOpen = !SL.V17MegaHub._pickerOpen; se("cursor"); renderInto(container, isStandalone); });
    container.querySelectorAll("[data-mhid]").forEach(function (c) {
      c.addEventListener("click", function () { activeId = c.getAttribute("data-mhid"); SL.V17MegaHub._pickerOpen = false; se("cursor"); renderInto(container, isStandalone); });
    });
    if (cur && stage && typeof cur.render === "function") {
      cur.render(stage, SL.V17MegaHub);
    } else if (stage) {
      stage.appendChild(mkDiv("", "padding:14px;color:#94a3b8;", "ゲームを選択してください。"));
    }
  }

  function open(initialId) {
    if (typeof document === "undefined" || !document.body) return false;
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
    close();
    loadData();
    if (initialId && titleMap[initialId]) activeId = initialId;
    ensureStyles();
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    document.body.appendChild(ov);
    renderInto(ov, true);
    return true;
  }

  function close() {
    cleanupActiveGame();
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
  }

  function mountButtons() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var exMhBtn = document.getElementById("btn-title-megahub");
    if (exMhBtn && !exMhBtn._v18MegaHubTitleBound) {
      exMhBtn._v18MegaHubTitleBound = true;
      exMhBtn.addEventListener("click", function () { open(); });
    }
    var titleMini = document.getElementById("btn-title-minigames");
    if (titleMini && titleMini.parentElement && !document.getElementById("btn-title-megahub")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "btn-title-megahub"; b.className = "title-btn";
      b.style.cssText = "border-color:#fbbf24;color:#fef3c7;background:linear-gradient(135deg,rgba(180,83,9,.42),rgba(124,58,237,.38));";
      b.textContent = "🎮 学習ゲーム館";
      b.addEventListener("click", function () { open(); });
      titleMini.parentElement.appendChild(b);
    }
    var topMini = document.getElementById("btn-top-minigames");
    if (topMini && topMini.parentElement && !document.getElementById("btn-top-megahub")) {
      var tb = document.createElement("button");
      tb.type = "button"; tb.id = "btn-top-megahub"; tb.className = "top-btn";
      tb.style.cssText = "background:linear-gradient(135deg,#b45309,#7c3aed);color:#fff;border-color:#fde047;";
      tb.textContent = "🎮 大型ゲーム";
      tb.title = "横スクロール学習アクション・パズル・育成・創作の大型ゲーム館を開きます";
      tb.addEventListener("click", function () { open(); });
      topMini.parentElement.insertBefore(tb, topMini);
    }
  }

  loadData();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountButtons);
    else setTimeout(mountButtons, 80);
  }

  SL.V17MegaHub = {
    _ver: 1,
    registerTitle: registerTitle,
    getTitles: function () { return titles.slice(); },
    getData: function () { return loadData(); },
    fetchQuiz: fetchQuiz,
    recordQuizResult: recordQuizResult,
    awardReward: awardReward,
    openQuizOverlay: openQuizOverlay,
    setCleanup: setCleanup,
    cleanupActiveGame: cleanupActiveGame,
    playSE: se,
    esc: esc,
    renderInto: renderInto,
    open: open,
    close: close
  };
})();
/* V17_MEGA_HUB_END */
