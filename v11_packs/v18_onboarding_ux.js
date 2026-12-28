/* v18_onboarding_ux.js - First-Time 3-Step Guide, 4-Pillar Title Organization & Topbar UX (Phase 24) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18OnboardingUX && SL.V18OnboardingUX._ver >= 1) return;

  var STORE_KEY = "sl_v18_onboarding_ux_v1";
  var STYLE_ID = "v18-onb-style";
  var MODAL_ID = "v18-onb-modal";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function se(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
    } catch (_) { void _; }
  }

  var MODES = [
    {
      id: "rpg",
      icon: "⚔️",
      name: "本編RPG『星渡りの系譜』",
      tag: "いちばんおすすめ・物語で学ぶ",
      time: "1回 5〜15分",
      desc: "クイズで魔物を倒し、仲間を集めて三代の冒険を進めるメインストーリー！",
      btnId: "btn-new-game",
      color: "#facc15"
    },
    {
      id: "island",
      icon: "🏝️",
      name: "ほしぞらアイランド",
      tag: "島づくり・生き物・農園",
      time: "好きなだけ",
      desc: "島づくり・つりや虫とり・マルシェ・季節大会をのびのび体験！",
      btnId: "btn-title-island",
      color: "#34d399"
    },
    {
      id: "megahub",
      icon: "🎮",
      name: "学習ゲーム館",
      tag: "アクション・パズル・育成・創作",
      time: "1回 3〜10分",
      desc: "アクション・パズル・育成・クラフトなど楽しい学習ゲームがいっぱい！",
      btnId: "btn-title-megahub",
      color: "#c084fc"
    },
    {
      id: "minigames",
      icon: "🎡",
      name: "ミニゲーム広場",
      tag: "すきま時間・スピード練習",
      time: "1回 1〜3分",
      desc: "計算・漢字・英語・理科・社会のミニゲームで楽しく実力アップ！",
      btnId: "btn-title-minigames",
      color: "#38bdf8"
    }
  ];

  var GUIDE_TABS = [
    { id: "start",   label: "🌟 はじめての3ステップ" },
    { id: "howto",   label: "🕹️ そうさ・あそび方" },
    { id: "teacher", label: "🏫 先生・保護者向け" }
  ];

  var RECOMMENDATIONS = {
    elem_low: {
      title: "🌱 小学1〜3年生におすすめの始め方",
      steps: [
        "上の「学年」ボタンで自分の学年をえらび、難易度は「やさしい」がおすすめ！",
        "まずは『🎡 ミニゲーム広場』や『🏝️ ほしぞらアイランド EX』のつり・虫とりから気軽にスタート。",
        "なれたら『⚔️ 本編RPG』でなかまモンスターを増やしながら物語を進めよう！"
      ],
      quickMode: "island"
    },
    elem_high: {
      title: "⭐ 小学4〜6年生におすすめの始め方",
      steps: [
        "自分の学年を設定したら『⚔️ 本編RPG』で最初の村〜知恵の祠ボス撃破を目指そう！",
        "『🎮 大型学習ゲーム館』のホシモン・リーグやクラフト・バースも大人気。",
        "家庭学習ノートを『📘 家庭学習提出』で記録すると、冒険と島の両方でボーナスがもらえるよ！"
      ],
      quickMode: "rpg"
    },
    junior: {
      title: "🔥 中学生（中1〜中3）におすすめの始め方",
      steps: [
        "学年を中1〜中3に設定すると、5教科＋情報・技術科の本格的な問題が出題されます。",
        "『⚔️ 本編RPG』の難易度「ふつう／むずかしい」や『🎮 星玉ドロップ・チェインRPG』で高コンボに挑戦！",
        "『🏝️ 旬のマルシェ＆SDGs循環農園』や『🏛️ 真贋美術館』でグラフ読解・教養力も鍛えられます。"
      ],
      quickMode: "megahub"
    },
    teacher: {
      title: "🏫 授業・家庭学習での活用おすすめ",
      steps: [
        "上部バーの『学年』で対象学年を一括切替でき、未習範囲の入れ替えボタンも搭載しています。",
        "オフライン1ファイル版（star_lineage_school_offline.html）はネット環境がない学校端末でも単体起動できます。",
        "『📘 家庭学習ノート』と『データ引き継ぎ』で日々の学習記録を残せます。"
      ],
      quickMode: "rpg"
    }
  };

  var TITLE_SUBTEXTS = {
    "btn-new-game":        "物語スタート（名前・むずかしさをえらんで冒険へ）",
    "btn-continue":        "保存したデータから再開（最大1,500スロット＆履歴対応）",
    "btn-title-island":    "16倍広域・3D切替・220種図鑑・旬マルシェ＆季節大会",
    "btn-title-megahub":   "ジャンプ4作・連鎖RPG・ゼリー対戦・ホシモン96種・クラフト",
    "btn-title-minigames": "1〜3分で遊べる100種類の教科別ミニゲーム集",
    "btn-title-ency":      "全1,027単元の知恵・図解・既習チェックを確認",
    "btn-title-gacha":     "毎日のログインボーナス＆学習ポイントでガチャ"
  };

  var TOPBAR_TOOLTIPS = {
    "btn-grade":         "出題される問題の学年（小1〜中3）をいつでも変更できます",
    "btn-diff":          "バトルとクイズの難易度（やさしい〜達人）を切り替えます",
    "btn-top-study":     "家庭学習ノートを記録して冒険や島のポイントをもらいます",
    "btn-top-island":    "ほしぞらアイランド EX（3D島づくり・図鑑・旬マルシェ）を開きます",
    "btn-top-megahub":   "大型学習ゲーム館（全8タイトル・横断ミッション）を開きます",
    "btn-top-minigames": "100種類のミニゲーム広場を開きます",
    "btn-top-gacha":     "毎日ログインボーナスとごほうびガチャを開きます",
    "btn-top-synergy":   "学習ポイントと全モード連動の進み具合を確認します",
    "btn-top-3dmode":    "フィールドの表示（2D / HD-2D / 背後3D）を切り替えます",
    "btn-speed":         "メッセージや移動のテンポ（1x / 2x）を切り替えます",
    "btn-sound":         "BGMと効果音のON/OFFを切り替えます",
    "btn-pad":           "画面下の仮想十字キー＆ボタンの表示を切り替えます",
    "btn-recover":       "画面が動かなくなった時、データを保ったまま安全に復帰します",
    "btn-exit":          "自動保存してタイトル画面へ戻ります"
  };

  var COMPACT_HIDE_IDS = ["btn-top-3dmode", "btn-speed", "btn-sound", "btn-pad", "btn-recover"];

  function defaultPref() {
    return { _ver: 1, seen: false, compactTopbar: false, band: "elem_high" };
  }

  var pref = defaultPref();
  var prefLoaded = false;

  function loadPref() {
    if (prefLoaded) return pref;
    prefLoaded = true;
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORE_KEY) : null;
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          pref = Object.assign(defaultPref(), parsed);
        }
      }
    } catch (_) { void _; }
    return pref;
  }

  function savePref() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(pref));
    } catch (_) { void _; }
  }

  function shouldAutoShow() {
    loadPref();
    return !pref.seen;
  }

  function markSeen() {
    loadPref();
    pref.seen = true;
    savePref();
  }

  function resetSeen() {
    loadPref();
    pref.seen = false;
    savePref();
  }

  function getRecommendations(band) {
    return RECOMMENDATIONS[band] || RECOMMENDATIONS.elem_high;
  }

  function getCurrentGradeLabel() {
    if (typeof document !== "undefined") {
      var gb = document.getElementById("btn-grade");
      if (gb && gb.textContent) return String(gb.textContent).trim();
    }
    return "学年:設定可";
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* === Phase 107: 3x3 Touch Panel & Mobile 1-Screen Fit === */",
      "body.in-title #gamepad, body.in-title .hud-bar { display:none!important; }",
      "body.in-title #title-overlay { justify-content:center!important; align-items:center!important; padding:10px 10px 12px!important; overflow-y:auto!important; }",
      "body.in-title .title-badge, body.in-title .title-note { display:none!important; }",
      "body.in-title .title-main { font-size:clamp(22px, 4.4vw, 40px)!important; margin:0 0 2px!important; line-height:1.15!important; }",
      "body.in-title .title-sub { font-size:clamp(11px, 1.8vw, 15px)!important; margin:0 0 8px!important; }",
      ".v18-onb-bar{width:min(540px,95vw);margin:0 auto 8px;padding:6px 10px;border-radius:11px;background:rgba(15,23,42,.88);border:1.5px solid rgba(56,189,248,.65);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px;color:#e0f2fe;box-shadow:0 4px 14px rgba(0,0,0,.35);}",
      ".v18-onb-chip{padding:4px 10px;border-radius:8px;border:1.5px solid #facc15;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:800;font-size:11.5px;cursor:pointer;}",
      ".v18-onb-chip.gold{background:linear-gradient(135deg,#d97706,#eab308);color:#0f172a;border-color:#fef08a;}",
      ".v18-onb-sec,.v18-onb-sub{display:none!important;}",
      ".title-menu.v18-title-grid-3x3{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;width:min(540px,95vw)!important;padding:10px!important;box-sizing:border-box!important;}",
      ".title-menu.v18-title-grid-3x3 .title-btn{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:100%!important;min-width:0!important;min-height:clamp(74px,13.5dvh,104px)!important;margin:0!important;padding:8px 6px!important;border-radius:12px!important;text-align:center!important;line-height:1.22!important;font-size:clamp(11.5px,1.7vw,14px)!important;font-weight:800!important;word-break:keep-all!important;overflow-wrap:anywhere!important;box-sizing:border-box!important;transition:transform .12s ease,filter .12s ease!important;}",
      ".title-menu.v18-title-grid-3x3 .title-btn:active{transform:scale(.97)!important;}",
      ".v18-tp-ico{display:block;font-size:clamp(21px,3.2vw,28px);line-height:1.05;}",
      ".v18-tp-lbl{display:block;font-size:clamp(11px,1.55vw,13.5px);font-weight:800;line-height:1.2;}",
      ".v18-tp-meta{display:inline-block;margin-top:1px;padding:1px 6px;border-radius:999px;font-size:10px;font-weight:800;background:rgba(15,23,42,.55);color:#fef08a;border:1px solid rgba(250,204,21,.45);}",
      "@media (max-width: 768px), (max-height: 680px) {",
      "  body.in-title .topbar { padding:3px 6px!important; min-height:0!important; }",
      "  body.in-title .topbar-title { display:none!important; }",
      "  body.in-title .topbar-controls { width:100%!important; justify-content:flex-end!important; gap:4px!important; }",
      "  body.in-title .topbar-controls > *:not(#btn-grade):not(#btn-tts-toggle):not(#v14-tts-top-btn):not([id*='tts']):not(#btn-sound) { display:none!important; }",
      "  body.in-title #title-overlay { padding:6px 6px 8px!important; overflow:hidden!important; }",
      "  body.in-title .title-main { font-size:clamp(20px,5.8vw,28px)!important; margin:0 0 1px!important; }",
      "  body.in-title .title-sub { font-size:11px!important; margin:0 0 6px!important; }",
      "  body.in-title .v18-onb-bar { padding:4px 8px!important; margin:0 auto 6px!important; font-size:11px!important; }",
      "  .title-menu.v18-title-grid-3x3 { gap:6px!important; padding:7px!important; width:min(520px,96vw)!important; }",
      "  .title-menu.v18-title-grid-3x3 .title-btn { min-height:clamp(66px,15dvh,88px)!important; padding:6px 4px!important; border-radius:10px!important; }",
      "  .v18-tp-ico { font-size:clamp(20px,5.6vw,25px); }",
      "  .v18-tp-lbl { font-size:clamp(10.5px,3vw,12.5px); }",
      "  #modal-overlay, #diff-overlay { padding:8px!important; width:calc(100% - 12px)!important; max-height:calc(100% - 12px)!important; }",
      "  #modal-overlay .stat-card, #diff-overlay .diff-card { padding:6px 8px!important; margin-bottom:6px!important; }",
      "  #modal-overlay .grade-chip { padding:5px 4px!important; font-size:11.5px!important; }",
      "  #modal-overlay .grade-preset-btn { padding:3px 6px!important; font-size:10.5px!important; }",
      "  #diff-overlay .diff-card-desc { font-size:11px!important; }",
      "}",
      ".v18-onb-ov{position:fixed;inset:0;z-index:11000;background:rgba(2,6,23,.84);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:10px;}",
      ".v18-onb-box{width:min(820px,97vw);max-height:93vh;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#0f172a,#1e1b4b);border:2px solid #facc15;color:#f8fafc;box-shadow:0 20px 55px rgba(0,0,0,.7);}",
      ".v18-onb-hd{padding:10px 14px;background:rgba(30,27,75,.96);border-bottom:1px solid rgba(250,204,21,.4);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;}",
      ".v18-onb-bd{padding:12px 14px;overflow-y:auto;flex:1;font-size:12.5px;line-height:1.55;}",
      ".v18-onb-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}",
      ".v18-onb-tab{padding:6px 11px;border-radius:9px;border:1.5px solid #475569;background:#1e293b;color:#e2e8f0;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v18-onb-tab.active{background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f172a;border-color:#fef08a;}",
      ".v18-onb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin:8px 0;}",
      ".v18-onb-card{padding:10px;border-radius:11px;background:rgba(15,23,42,.88);border:1.5px solid #475569;display:flex;flex-direction:column;justify-content:space-between;gap:6px;}",
      ".v18-onb-ft{padding:9px 14px;background:rgba(15,23,42,.95);border-top:1px solid rgba(148,163,184,.3);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-size:12px;}",
      ".v18-compact-hidden{display:none!important;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function launchMode(modeId) {
    closeGuide();
    se("confirm");
    if (modeId === "island" && SL.V16Island && typeof SL.V16Island.open === "function") {
      SL.V16Island.open("out");
      return true;
    }
    if (modeId === "megahub" && SL.V17MegaHub && typeof SL.V17MegaHub.open === "function") {
      SL.V17MegaHub.open();
      return true;
    }
    var def = MODES.find(function (m) { return m.id === modeId; });
    if (def && typeof document !== "undefined") {
      var btn = document.getElementById(def.btnId);
      if (btn && typeof btn.click === "function") {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function closeGuide() {
    if (typeof document === "undefined") return;
    var old = document.getElementById(MODAL_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  var activeTab = "start";

  function openGuide(tabId) {
    if (typeof document === "undefined" || !document.body) return false;
    loadPref();
    ensureStyles();
    if (tabId && GUIDE_TABS.some(function (t) { return t.id === tabId; })) activeTab = tabId;
    closeGuide();

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.className = "v18-onb-ov";

    function renderModal() {
      var rec = getRecommendations(pref.band);
      while (ov.firstChild) ov.removeChild(ov.firstChild);
      var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
      var mkStrong = function (txt, css) { var s = document.createElement("strong"); if (css) s.style.cssText = css; s.textContent = String(txt); return s; };
      var mkLiRich = function (parts) {
        var li = document.createElement("li");
        parts.forEach(function (p) {
          if (typeof p === "string") li.appendChild(document.createTextNode(p));
          else if (p.strong) li.appendChild(mkStrong(p.strong));
          else if (p.code) { var cd = document.createElement("code"); cd.textContent = p.code; li.appendChild(cd); }
        });
        return li;
      };
      var box = mkDiv("v18-onb-box");
      var hd = mkDiv("v18-onb-hd");
      var hdL = mkDiv(""); hdL.appendChild(mkStrong("🌟 星渡りの系譜 はじめて＆あそび方ガイド", "font-size:15px;color:#fde047;"));
      hdL.appendChild(mkDiv("", "font-size:11px;color:#93c5fd;", "いつでも画面上の「❓ ガイド」から開き直せます"));
      var btnCl = document.createElement("button"); btnCl.type = "button"; btnCl.id = "v18-onb-close"; btnCl.className = "v18-onb-tab"; btnCl.textContent = "✕ とじる";
      hd.appendChild(hdL); hd.appendChild(btnCl); box.appendChild(hd);
      var bd = mkDiv("v18-onb-bd");
      var tabsEl = mkDiv("v18-onb-tabs");
      GUIDE_TABS.forEach(function (t) {
        var tb = document.createElement("button"); tb.type = "button"; tb.className = "v18-onb-tab " + (activeTab === t.id ? "active" : "");
        tb.setAttribute("data-v18tab", t.id); tb.textContent = String(t.label || ""); tabsEl.appendChild(tb);
      });
      bd.appendChild(tabsEl);
      if (activeTab === "start") {
        var sBox = mkDiv("", "padding:9px 11px;border-radius:10px;background:rgba(30,58,138,.45);border:1px solid #38bdf8;margin-bottom:10px;");
        sBox.appendChild(mkDiv("", "font-weight:900;color:#fde047;font-size:13.5px;margin-bottom:4px;", "✨ 3ステップで すぐあそべる！"));
        var sGrid = mkDiv("", "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px;font-size:12px;");
        var st1 = mkDiv("", "padding:7px;border-radius:8px;background:rgba(15,23,42,.75);");
        st1.appendChild(mkStrong("① 学年をえらぶ")); st1.appendChild(document.createElement("br"));
        st1.appendChild(document.createTextNode("現在の設定："));
        var gSp = document.createElement("span"); gSp.style.cssText = "color:#7dd3fc;font-weight:800;"; gSp.textContent = getCurrentGradeLabel(); st1.appendChild(gSp);
        st1.appendChild(document.createElement("br"));
        var gBtn = document.createElement("button"); gBtn.type = "button"; gBtn.id = "v18-onb-grade"; gBtn.className = "v18-onb-chip"; gBtn.style.cssText = "margin-top:4px;font-size:11px;"; gBtn.textContent = "🎓 学年を変更する"; st1.appendChild(gBtn);
        var st2 = mkDiv("", "padding:7px;border-radius:8px;background:rgba(15,23,42,.75);");
        st2.appendChild(mkStrong("② 4つの入口から選ぶ")); st2.appendChild(document.createElement("br")); st2.appendChild(document.createTextNode("下の4カードから、きょう遊びたいワールドを1つタップ！"));
        var st3 = mkDiv("", "padding:7px;border-radius:8px;background:rgba(15,23,42,.75);");
        st3.appendChild(mkStrong("③ ぜんぶ連動で成長！")); st3.appendChild(document.createElement("br")); st3.appendChild(document.createTextNode("どのモードでクイズに答えても、図鑑・スターPt・ごほうびが共通でたまるよ！"));
        sGrid.appendChild(st1); sGrid.appendChild(st2); sGrid.appendChild(st3); sBox.appendChild(sGrid); bd.appendChild(sBox);
        var bWrap = mkDiv("", "margin-bottom:8px;");
        bWrap.appendChild(mkDiv("", "font-size:12px;font-weight:800;color:#bae6fd;margin-bottom:5px;", "🎯 だれが遊ぶ？（おすすめコースを案内）"));
        var bRow = mkDiv("", "display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;");
        [["elem_low","🌱 小1〜3"],["elem_high","⭐ 小4〜6"],["junior","🔥 中学生"],["teacher","🏫 先生・保護者"]].forEach(function (b) {
          var bt = document.createElement("button"); bt.type = "button"; bt.className = "v18-onb-tab " + (pref.band === b[0] ? "active" : "");
          bt.style.cssText = "padding:4px 9px;font-size:11.5px;"; bt.setAttribute("data-v18band", b[0]); bt.textContent = b[1]; bRow.appendChild(bt);
        });
        bWrap.appendChild(bRow);
        var rBox = mkDiv("", "padding:8px 10px;border-radius:9px;background:rgba(6,78,59,.35);border:1px solid #34d399;");
        rBox.appendChild(mkDiv("", "font-weight:900;color:#86efac;margin-bottom:3px;", rec.title));
        var rOl = document.createElement("ol"); rOl.style.cssText = "margin:0;padding-left:18px;font-size:12px;color:#e2e8f0;";
        rec.steps.forEach(function (st) { var li = document.createElement("li"); li.textContent = String(st); rOl.appendChild(li); });
        rBox.appendChild(rOl); bWrap.appendChild(rBox); bd.appendChild(bWrap);
        bd.appendChild(mkDiv("", "font-size:12px;font-weight:800;color:#fde047;margin-top:8px;", "🚀 4つのあそび方（ここからもすぐ開始できます）"));
        var mGrid = mkDiv("v18-onb-grid");
        MODES.forEach(function (m) {
          var mc = mkDiv("v18-onb-card", "border-color:" + m.color + ";");
          var mt = mkDiv("");
          var mTop = mkDiv("", "display:flex;justify-content:space-between;align-items:center;gap:4px;");
          mTop.appendChild(mkStrong(m.icon + " " + String(m.name || ""), "font-size:13px;color:" + m.color + ";"));
          var tm = document.createElement("span"); tm.style.cssText = "font-size:10px;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,.1);color:#fde68a;"; tm.textContent = String(m.time || ""); mTop.appendChild(tm);
          mt.appendChild(mTop); mt.appendChild(mkDiv("", "font-size:10.5px;color:#93c5fd;font-weight:700;margin:2px 0;", m.tag)); mt.appendChild(mkDiv("", "font-size:11.5px;color:#e2e8f0;", m.desc));
          var lb = document.createElement("button"); lb.type = "button"; lb.className = "v18-onb-chip gold"; lb.style.width = "100%"; lb.setAttribute("data-v18launch", m.id); lb.textContent = "▶ このモードをはじめる";
          mc.appendChild(mt); mc.appendChild(lb); mGrid.appendChild(mc);
        });
        bd.appendChild(mGrid);
      } else if (activeTab === "howto") {
        var hGrid = mkDiv("v18-onb-grid");
        var addHowCard = function (bdCol, tCol, ttlTxt, listParts) {
          var hc = mkDiv("v18-onb-card", "border-color:" + bdCol + ";");
          hc.appendChild(mkStrong(ttlTxt, "color:" + tCol + ";"));
          var ul = document.createElement("ul"); ul.style.cssText = "margin:4px 0 0;padding-left:18px;font-size:12px;";
          listParts.forEach(function (lp) { ul.appendChild(mkLiRich(lp)); });
          hc.appendChild(ul); hGrid.appendChild(hc);
        };
        addHowCard("#38bdf8", "#7dd3fc", "💻 PC・Chromebookの操作", [[{strong:"移動"},"：矢印キー または W/A/S/D"],[{strong:"調べる・決定"},"：Zキー または Enter / スペース"],[{strong:"キャンセル・メニュー"},"：Xキー または Mキー"],[{strong:"3D視点回転（アイランドEX）"},"：Q / Eキー"]]);
        addHowCard("#34d399", "#86efac", "📱 タブレット・スマホの操作", [["画面下の",{strong:"仮想十字キー＆決定ボタン"},"でかんたん操作"],["クイズ・メニュー・島クリエイトは直接タップOK"],["画面が狭い時は上の",{strong:"「⚙ すっきり」"},"で上部ボタンを整理できます"]]);
        addHowCard("#facc15", "#fde047", "💾 安心セーブ＆困ったとき", [["終了時に自動でセーブされるので安心"],["操作が止まったら上の",{strong:"「復帰」"},"でデータを保ったまま復帰"],["未習の問題が出たらクイズ画面の",{strong:"「習った範囲へ変更」"},"で差し替え可能"]]);
        bd.appendChild(hGrid);
      } else {
        var scBox = mkDiv("", "padding:10px 12px;border-radius:10px;background:rgba(15,23,42,.88);border:1px solid #60a5fa;margin-bottom:8px;");
        scBox.appendChild(mkStrong("🏫 学校・家庭学習での運用ポイント", "color:#fde047;font-size:13.5px;"));
        var scUl = document.createElement("ul"); scUl.style.cssText = "margin:6px 0 0;padding-left:18px;font-size:12px;";
        [
          [{strong:"小1〜中3・全教科対応"},"：上部バー「学年」で対象学年を切り替えると、各モードの問題プール・漢字水準が連動します。"],
          [{strong:"オフライン1ファイル版"},"：",{code:"star_lineage_school_offline.html"}," を端末へ配布すれば、インターネット接続や外部サーバーなしで動作します。"],
          [{strong:"家庭学習提出機能"},"：自主学習ノートの内容を提出するとフィードバックとスターPtが付与され、RPG・島・大型ゲームのモチベーションにつながります。"],
          [{strong:"安全な設計"},"：投機的・不適切な表現を排除し、季節と天候のグラフ読解（旬のマルシェ＆SDGs循環農園）や真贋美術館など教育的コンテンツで構成しています。"],
          [{strong:"データ持ち運び"},"：メニューのセーブ管理から ",{code:".json"}," ファイル書き出し／復元ができ、別端末への引き継ぎにも対応しています。"]
        ].forEach(function (lp) { scUl.appendChild(mkLiRich(lp)); });
        scBox.appendChild(scUl); bd.appendChild(scBox);
      }
      box.appendChild(bd);
      var ft = mkDiv("v18-onb-ft");
      var nsLbl = document.createElement("label"); nsLbl.style.cssText = "display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:#cbd5e1;";
      var nsChk = document.createElement("input"); nsChk.type = "checkbox"; nsChk.id = "v18-onb-nosee"; nsChk.checked = !!pref.seen;
      nsLbl.appendChild(nsChk); nsLbl.appendChild(document.createTextNode(" 次回から自動で開かない"));
      var ftR = mkDiv("", "display:flex;gap:6px;");
      var bRpg = document.createElement("button"); bRpg.type = "button"; bRpg.id = "v18-onb-start-rpg"; bRpg.className = "v18-onb-chip gold"; bRpg.textContent = "⚔️ すぐ本編RPGをはじめる";
      var bOk = document.createElement("button"); bOk.type = "button"; bOk.id = "v18-onb-ok"; bOk.className = "v18-onb-chip"; bOk.textContent = "OK（タイトルへ）";
      ftR.appendChild(bRpg); ftR.appendChild(bOk); ft.appendChild(nsLbl); ft.appendChild(ftR); box.appendChild(ft); ov.appendChild(box);

      var cl = ov.querySelector("#v18-onb-close");
      var okBtn = ov.querySelector("#v18-onb-ok");
      var nosee = ov.querySelector("#v18-onb-nosee");
      function finishClose() {
        if (!nosee || nosee.checked) markSeen();
        else resetSeen();
        closeGuide();
      }
      if (cl) cl.addEventListener("click", finishClose);
      if (okBtn) okBtn.addEventListener("click", finishClose);
      if (nosee) nosee.addEventListener("change", function () {
        if (nosee.checked) markSeen(); else resetSeen();
      });

      var grBtn = ov.querySelector("#v18-onb-grade");
      if (grBtn) grBtn.addEventListener("click", function () {
        markSeen();
        closeGuide();
        var gb = document.getElementById("btn-grade");
        if (gb && typeof gb.click === "function") gb.click();
      });

      var sRpg = ov.querySelector("#v18-onb-start-rpg");
      if (sRpg) sRpg.addEventListener("click", function () {
        markSeen();
        launchMode("rpg");
      });

      ov.querySelectorAll("[data-v18tab]").forEach(function (b) {
        b.addEventListener("click", function () {
          activeTab = b.getAttribute("data-v18tab");
          se("cursor");
          renderModal();
        });
      });
      ov.querySelectorAll("[data-v18band]").forEach(function (b) {
        b.addEventListener("click", function () {
          pref.band = b.getAttribute("data-v18band");
          savePref();
          se("cursor");
          renderModal();
        });
      });
      ov.querySelectorAll("[data-v18launch]").forEach(function (b) {
        b.addEventListener("click", function () {
          markSeen();
          launchMode(b.getAttribute("data-v18launch"));
        });
      });
    }

    renderModal();
    ov.addEventListener("click", function (ev) {
      if (ev.target === ov) { markSeen(); closeGuide(); }
    });
    document.body.appendChild(ov);
    return true;
  }

  // ==========================================================================
  // タイトル画面の視覚整理＆トップバー導線整理
  // ==========================================================================
  function organizeTitleMenu() {
    if (typeof document === "undefined") return false;
    ensureStyles();
    var overlay = document.getElementById("title-overlay");
    var menu = overlay ? overlay.querySelector(".title-menu") : null;
    if (!overlay || !menu) return false;

    // 1. タイトル上部にコンパクトな「学年＋あそび方」バーを設置（初期直書きDOMにも対応）
    var bar = document.getElementById("v18-title-guide-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "v18-title-guide-bar";
      bar.className = "v18-onb-bar";
      var _gs = document.createElement("span"); _gs.id = "v18-tb-grade"; _gs.style.cssText = "font-weight:800;color:#fde68a;"; _gs.textContent = getCurrentGradeLabel();
      var _bs = document.createElement("span"); _bs.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;";
      var _bcg = document.createElement("button"); _bcg.type = "button"; _bcg.id = "v18-tb-chg-grade"; _bcg.className = "v18-onb-chip"; _bcg.textContent = "🎓 学年えらび";
      var _bog = document.createElement("button"); _bog.type = "button"; _bog.id = "v18-tb-open-guide"; _bog.className = "v18-onb-chip gold"; _bog.textContent = "❓ あそび方";
      _bs.appendChild(_bcg); _bs.appendChild(_bog); bar.appendChild(_gs); bar.appendChild(_bs);
      overlay.insertBefore(bar, menu);
    }
    var gSpan = document.getElementById("v18-tb-grade");
    if (gSpan) gSpan.textContent = getCurrentGradeLabel();
    var cg = bar.querySelector("#v18-tb-chg-grade");
    if (cg && !cg._v18OnbBound) {
      cg._v18OnbBound = true;
      cg.addEventListener("click", function () {
        var gb = document.getElementById("btn-grade");
        if (gb && typeof gb.click === "function") gb.click();
      });
    }
    var og = bar.querySelector("#v18-tb-open-guide");
    if (og && !og._v18OnbBound) {
      og._v18OnbBound = true;
      og.addEventListener("click", function () { openGuide("start"); });
    }

    // 2. 旧カテゴリ見出し・不要サブテキストを除去し 3x3 タッチパネル化
    menu.classList.add("v18-title-grid-3x3");
    menu.querySelectorAll(".v18-onb-sec, .v18-onb-sub").forEach(function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });

    var TILE_SPECS = [
      { id: "btn-new-game",           ico: "⚔️", lbl: "はじめから",         bg: "linear-gradient(135deg,#1d4ed8,#2563eb)", bd: "#93c5fd" },
      { id: "btn-continue",           ico: "📂", lbl: "つづきから",         bg: "linear-gradient(135deg,#1e293b,#334155)", bd: "#60a5fa" },
      { id: "btn-title-study",        ico: "📘", lbl: "家庭学習ノート",     bg: "linear-gradient(135deg,#0e7490,#1d4ed8)", bd: "#38bdf8" },
      { id: "btn-title-island",       ico: "🏝️", lbl: "ほしぞらアイランド", bg: "linear-gradient(135deg,#047857,#0f766e)", bd: "#34d399" },
      { id: "btn-title-megahub",      ico: "🎮", lbl: "学習ゲーム館",       bg: "linear-gradient(135deg,#92400e,#6d28d9)", bd: "#fbbf24" },
      { id: "btn-title-minigames",    ico: "🎡", lbl: "ミニゲーム広場",     bg: "linear-gradient(135deg,#0369a1,#1e40af)", bd: "#38bdf8" },
      { id: "btn-title-ency",         ico: "📖", lbl: "知恵の図鑑",         bg: "linear-gradient(135deg,#334155,#1e293b)", bd: "#94a3b8" },
      { id: "btn-title-gacha",        ico: "💎", lbl: "星ガチャ",           bg: "linear-gradient(135deg,#9d174d,#6b21a8)", bd: "#f472b6" },
      { id: "v18-title-transfer-btn", ico: "💾", lbl: "データ引き継ぎ",     bg: "linear-gradient(135deg,#1e293b,#0f172a)", bd: "#64748b" }
    ];

    TILE_SPECS.forEach(function (spec) {
      var btn = document.getElementById(spec.id);
      if (!btn) return;
      var meta = "";
      if (spec.id === "btn-continue") {
        var mCnt = String(btn.textContent || "").match(/(\d+)\s*件/);
        if (mCnt) meta = mCnt[1] + "件";
        else if (SL.State && typeof SL.State.countSavedSlots === "function") {
          var sc = SL.State.countSavedSlots();
          if (sc > 0) meta = sc + "件";
        }
      } else if (spec.id === "btn-title-gacha") {
        var mGem = String(btn.textContent || "").match(/(\d+)/);
        if (mGem) meta = "かけら " + mGem[1];
      }
      btn.style.background = spec.bg;
      btn.style.borderColor = spec.bd;
      btn.style.color = "#f8fafc";
      while (btn.firstChild) btn.removeChild(btn.firstChild);
      var _si = document.createElement("span"); _si.className = "v18-tp-ico"; _si.textContent = spec.ico;
      var _sl = document.createElement("span"); _sl.className = "v18-tp-lbl"; _sl.textContent = spec.lbl;
      btn.appendChild(_si); btn.appendChild(_sl);
      if (meta) { var _sm = document.createElement("span"); _sm.className = "v18-tp-meta"; _sm.textContent = meta; btn.appendChild(_sm); }
      menu.appendChild(btn);
    });
    return true;
  }

  function applyCompactTopbarState() {
    if (typeof document === "undefined") return;
    loadPref();
    var compact = !!pref.compactTopbar;
    COMPACT_HIDE_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !el.classList) return;
      if (compact) el.classList.add("v18-compact-hidden");
      else el.classList.remove("v18-compact-hidden");
    });
    var tg = document.getElementById("btn-top-settings-toggle");
    if (tg) tg.textContent = compact ? "⚙ 設定を開く" : "⚙ すっきり";
  }

  function toggleCompactTopbar(forceVal) {
    loadPref();
    pref.compactTopbar = typeof forceVal === "boolean" ? forceVal : !pref.compactTopbar;
    savePref();
    applyCompactTopbarState();
    return pref.compactTopbar;
  }

  function enhanceTopbar() {
    if (typeof document === "undefined") return false;
    ensureStyles();
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl) return false;

    Object.keys(TOPBAR_TOOLTIPS).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.title) el.title = TOPBAR_TOOLTIPS[id];
    });

    if (!document.getElementById("btn-top-guide")) {
      var gb = document.createElement("button");
      gb.type = "button";
      gb.id = "btn-top-guide";
      gb.className = "top-btn";
      gb.style.cssText = "background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f172a;border-color:#fef08a;font-weight:800;";
      gb.textContent = "❓ ガイド";
      gb.title = "はじめての3ステップ・操作方法・先生/保護者向けガイドを開きます";
      gb.addEventListener("click", function () { openGuide("start"); });
      var gradeBtn = document.getElementById("btn-grade");
      if (gradeBtn && gradeBtn.nextSibling) ctrl.insertBefore(gb, gradeBtn.nextSibling);
      else ctrl.insertBefore(gb, ctrl.firstChild);
    }

    if (!document.getElementById("btn-top-settings-toggle")) {
      var sb = document.createElement("button");
      sb.type = "button";
      sb.id = "btn-top-settings-toggle";
      sb.className = "top-btn";
      sb.title = "上部バーの細かい設定ボタン（2D/3D・速度・音・パッド等）を折りたたんでスッキリ表示します";
      sb.addEventListener("click", function () { toggleCompactTopbar(); se("cursor"); });
      var exitBtn = document.getElementById("btn-exit");
      if (exitBtn && exitBtn.parentNode === ctrl) ctrl.insertBefore(sb, exitBtn);
      else ctrl.appendChild(sb);
    }

    applyCompactTopbarState();
    return true;
  }

  function boot() {
    loadPref();
    ensureStyles();
    enhanceTopbar();
    organizeTitleMenu();

    // 動的ボタン（v16/v17/v18）の挿入後に再整理
    setTimeout(function () {
      enhanceTopbar();
      organizeTitleMenu();
    }, 420);
    setTimeout(function () {
      organizeTitleMenu();
    }, 1100);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else setTimeout(boot, 60);
  }

  SL.V18OnboardingUX = {
    _ver: 1,
    MODES: MODES,
    GUIDE_TABS: GUIDE_TABS,
    RECOMMENDATIONS: RECOMMENDATIONS,
    shouldAutoShow: shouldAutoShow,
    markSeen: markSeen,
    resetSeen: resetSeen,
    getRecommendations: getRecommendations,
    openGuide: openGuide,
    closeGuide: closeGuide,
    launchMode: launchMode,
    organizeTitleMenu: organizeTitleMenu,
    enhanceTopbar: enhanceTopbar,
    toggleCompactTopbar: toggleCompactTopbar,
    isCompactTopbar: function () { return !!loadPref().compactTopbar; }
  };
})();
