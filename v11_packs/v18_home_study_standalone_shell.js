/* === Star Lineage DX Home-Study Standalone Edition Shell v2 (ONLY loaded in Home-Study App) === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  SL._HOME_STUDY_ONLY = true;
  SL._APP_EDITION = "home-study-standalone";
  if (SL.V18HomeStudyStandaloneShell && SL.V18HomeStudyStandaloneShell._ver >= 2) return;

  var SHELL_ID = "sl-home-standalone-shell";
  var STYLE_ID = "sl-home-standalone-style";
  var diagErrors = [];
  var DISABLED_MODULES = [
    "class_raid_slrd", "teacher_dashboard", "google_sheets_sync",
    "rpg_battle_mp", "megahub_island_3d", "classroom_desk_pickup_report"
  ];

  function getEditionInfo() {
    return {
      edition: "home-study-standalone",
      version: 2,
      title: "星渡りの系譜 家庭学習エディション",
      homeStudyOnly: true,
      disabledModules: DISABLED_MODULES.slice()
    };
  }
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#v18-p49a-tab-raid,#v18-p50b-tab-raid,#v18-p51a-tab-matrix,#v18-title-sheet-btn,[data-v18-teacher-only='1'],[data-tab='sheet']{display:none!important;}" +
      "#" + SHELL_ID + "{position:fixed;inset:0;z-index:2147482200;background:linear-gradient(160deg,#0f172a 0%,#172554 55%,#0c4a6e 100%);color:#f8fafc;overflow:auto;padding:18px;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;}" +
      "#" + SHELL_ID + " .hs-wrap{max-width:820px;margin:0 auto;}" +
      "#" + SHELL_ID + " .hs-head{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(148,163,184,.35);padding-bottom:10px;margin-bottom:14px;}" +
      "#" + SHELL_ID + " .hs-banner{background:rgba(16,185,129,.16);border:1px solid rgba(52,211,153,.55);border-radius:12px;padding:12px 14px;margin-bottom:14px;}" +
      "#" + SHELL_ID + " .hs-grades{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}" +
      "#" + SHELL_ID + " .hs-grades button{padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.5);background:#1e293b;color:#f8fafc;cursor:pointer;font-size:12px;}" +
      "#" + SHELL_ID + " .hs-grades button.active{background:#059669;border-color:#6ee7b7;font-weight:700;}" +
      "#" + SHELL_ID + " .hs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;}" +
      "#" + SHELL_ID + " .hs-card{background:rgba(15,23,42,.82);border:1px solid rgba(56,189,248,.45);border-radius:12px;padding:14px;color:#f8fafc;text-align:left;cursor:pointer;font-size:13px;line-height:1.5;}" +
      "#" + SHELL_ID + " .hs-card b{display:block;font-size:15px;margin-bottom:4px;color:#bae6fd;}" +
      "#" + SHELL_ID + " .hs-badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:#059669;color:#fff;font-weight:700;}";
    document.head.appendChild(st);
  }
  function installSchoolFeatureGuards() {
    if (SL.V18Phase49InquiryRelayPro && !SL.V18Phase49InquiryRelayPro._hsGuarded) {
      SL.V18Phase49InquiryRelayPro.encodeRaidContributionCode = function () {
        return { ok: false, error: "disabled_in_home_study_edition" };
      };
      SL.V18Phase49InquiryRelayPro._hsGuarded = true;
    }
    if (SL.V18Phase50RaidPerfOpsPro && !SL.V18Phase50RaidPerfOpsPro._hsGuarded) {
      SL.V18Phase50RaidPerfOpsPro.encodeRaid50Code = function () {
        return { ok: false, error: "disabled_in_home_study_edition" };
      };
      SL.V18Phase50RaidPerfOpsPro._hsGuarded = true;
    }
    if (SL.V18Phase51HomeUxPortfolioPro && !SL.V18Phase51HomeUxPortfolioPro._hsGuarded) {
      SL.V18Phase51HomeUxPortfolioPro.getTeacherDeskPickupReport = function () {
        return { ok: false, error: "disabled_in_home_study_edition" };
      };
      SL.V18Phase51HomeUxPortfolioPro._hsGuarded = true;
    }
    if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.openSheetAdminModal === "function" && !SL.V18HomeStudyRestore._hsGuarded) {
      SL.V18HomeStudyRestore.openSheetAdminModal = function () {
        return { ok: false, error: "disabled_in_home_study_edition" };
      };
      SL.V18HomeStudyRestore._hsGuarded = true;
    }
    if (SL.V18Phase55DemoArchiveClassHub && !SL.V18Phase55DemoArchiveClassHub._hsGuarded) {
      var _denyP55 = function () { return { ok: false, error: "disabled_in_home_study_edition" }; };
      SL.V18Phase55DemoArchiveClassHub.unlockTeacherMode = _denyP55;
      SL.V18Phase55DemoArchiveClassHub.ingestShareCodeBatch = _denyP55;
      SL.V18Phase55DemoArchiveClassHub.analyzeClassMoyamoya = _denyP55;
      SL.V18Phase55DemoArchiveClassHub.buildClassMoyamoyaCsv = _denyP55;
      SL.V18Phase55DemoArchiveClassHub._hsGuarded = true;
    }
    if (SL.V18Phase58SrlZukanUnitSynthesis && !SL.V18Phase58SrlZukanUnitSynthesis._hsGuarded) {
      var _denyP58 = function () { return { ok: false, error: "disabled_in_home_study_edition" }; };
      SL.V18Phase58SrlZukanUnitSynthesis.unlockTeacherMode = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.ingestAnonymousLessonCode57 = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.importLocalP57LessonLogs = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.addConsensusMemo = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.buildUnitSynthesisReport = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.renderUnitSynthesisA4Html = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.buildUnitSynthesisCsv = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.encodeUnitConsensusCode58 = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis.decodeUnitConsensusCode58 = _denyP58;
      SL.V18Phase58SrlZukanUnitSynthesis._hsGuarded = true;
    }
  }
  function closeHomeHub() {
    var el = typeof document !== "undefined" ? document.getElementById(SHELL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openHomeHub() {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    installSchoolFeatureGuards();
    closeHomeHub();
    var plan = (SL.V18Phase51HomeUxPortfolioPro && typeof SL.V18Phase51HomeUxPortfolioPro.getDailyChallengePlan === "function")
      ? SL.V18Phase51HomeUxPortfolioPro.getDailyChallengePlan()
      : { gradeBand: "elem_mid", goalMins: 10, streakDays: 0, totalStamps: 0, navPreset: { label: "小3・4（ステップ）" } };
    var root = document.createElement("div");
    root.id = SHELL_ID;
    var btnMap = {};
    function mk(tag, cls, text, id, cssText) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (id) { el.id = id; if (typeof el.setAttribute === "function") el.setAttribute("id", id); }
      if (text !== undefined && text !== null) el.textContent = String(text);
      if (cssText && el.style) el.style.cssText = cssText;
      return el;
    }
    function mkBtn(id, cls, text, cssText) {
      var b = mk("button", cls, text, id, cssText);
      b.type = "button";
      if (typeof b.setAttribute === "function") b.setAttribute("type", "button");
      if (id) btnMap["#" + id] = b;
      return b;
    }
    var wrap = mk("div", "hs-wrap");
    var head = mk("div", "hs-head");
    var headL = mk("div");
    headL.appendChild(mk("h1", "", "星渡りの系譜 家庭学習", "", "margin:0;font-size:20px;"));
    head.appendChild(headL);
    head.appendChild(mkBtn("hs-close-btn", "", "閉じる", "padding:6px 12px;border-radius:8px;border:1px solid #94a3b8;background:#1e293b;color:#f8fafc;cursor:pointer;"));
    wrap.appendChild(head);
    var banner = mk("div", "hs-banner");
    var bTitle = mk("div");
    bTitle.appendChild(mk("b", "", "⏱️ きょうの" + plan.goalMins + "分チャレンジ"));
    bTitle.appendChild(mk("span", "", "（連続 " + plan.streakDays + "日 ／ スタンプ " + plan.totalStamps + "こ）"));
    banner.appendChild(bTitle);
    var gradesRow = mk("div", "hs-grades");
    [["elem_low", "小1・2"], ["elem_mid", "小3・4"], ["elem_high", "小5・6"], ["jhs", "中1〜3"]].forEach(function (g) {
      gradesRow.appendChild(mkBtn("hs-grade-" + g[0], plan.gradeBand === g[0] ? "active" : "", g[1]));
    });
    banner.appendChild(gradesRow);
    wrap.appendChild(banner);
    var p169Due = 0;
    if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.getUnifiedReviewQueue === "function") {
      try {
        p169Due = SL.V19QuizSrsLoop.getUnifiedReviewQueue({ limit: 50, onlyDue: true, strictGrade: true }).length;
      } catch (err) {
        diagErrors.push(String((err && err.message) || err));
      }
    }
    var grid = mk("div", "hs-grid");
    var cards = [
      ["hs-go-daily", "⏱️ きょうの10分チャレンジ", "毎日の学習とスタンプ"],
      ["hs-go-sync51", "🔄 おうち・学校と共有", "記録の共有と応援メッセージ"],
      ["hs-go-scaffold", "🪜 ヒントつきれんしゅう", "ヒントを見ながらステップ学習"],
      ["hs-go-note", "📝 家庭学習ノート", "ノート提出とクイズ復習"],
      ["hs-go-p52", "🌱 学びの作戦＆アドバイス", "今週の作戦づくりと応援"],
      ["hs-go-p53", "📄 おうちの人へのまとめ", "A4まとめ印刷とノート記録"],
      ["hs-go-p54", "📈 成長のあゆみ＆ノート図鑑", "これまでの成長とノート見比べ"],
      ["hs-go-p55", "🧭 1年の成長まとめ", "これまでの記録と体験モード"],
      ["hs-go-p56", "🎯 つぎの作戦＆ノート記録", "こまったときの作戦カード"],
      ["hs-go-p57", "🔄 1週間のふり返り", "作戦・実践・ふり返り"],
      ["hs-go-p58", "📘 効いた作戦マイ図鑑", "うまくいった作戦のまとめ"],
      ["hs-go-p59", "🗓️ 復習スケジュール", "復習の予定とおうちまとめ"],
      ["hs-go-p169", p169Due > 0 ? ("🧭 9学年・弱点復習（要復習 " + p169Due + "件）") : "🧭 9学年・弱点復習キュー", "20,540問クイズ・SRS連動で即復習"],
      ["hs-go-remedial", "🎯 にがて克服復習", "まちがえた問題を優先復習"],
      ["hs-go-srs", "🔁 わすれる前に復習", "ちょうどよい時期に復習"],
      ["hs-go-inquiry", "🔎 ミニ探究レポート", "自分の問いとまとめ印刷"],
      ["hs-go-portfolio", "📊 学びのまとめグラフ", "単元ごとの成長グラフ"],
      ["hs-go-family", "🏠 おうち共有シート", "おうちの人向けまとめ"],
      ["hs-go-audit51", "🛠️ 動作チェック", "省電力設定と状態確認"]
    ];
    cards.forEach(function (c) {
      var cardBtn = mkBtn(c[0], "hs-card", "");
      cardBtn.appendChild(mk("b", "", c[1]));
      cardBtn.appendChild(mk("span", "", c[2]));
      grid.appendChild(cardBtn);
    });
    wrap.appendChild(grid);
    root.appendChild(wrap);

    function bind(sel, fn) {
      var b = btnMap[sel] || (typeof root.querySelector === "function" ? root.querySelector(sel) : null);
      if (b && typeof b.addEventListener === "function") b.addEventListener("click", fn);
    }
    bind("#hs-close-btn", closeHomeHub);
    ["elem_low", "elem_mid", "elem_high", "jhs"].forEach(function (gb) {
      bind("#hs-grade-" + gb, function () {
        if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.setHomePrefs({ gradeBand: gb });
        openHomeHub();
      });
    });
    bind("#hs-go-daily", function () { if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.openModal("daily"); });
    bind("#hs-go-sync51", function () { if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.openModal("sync"); });
    bind("#hs-go-scaffold", function () { if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.openModal("scaffold"); });
    bind("#hs-go-note", function () { if (SL.V18HomeStudyRestore) SL.V18HomeStudyRestore.openHomeStudy("note"); });
    bind("#hs-go-p52", function () { if (SL.V18Phase52HomeEvalFeedbackPro) SL.V18Phase52HomeEvalFeedbackPro.openModal("strategy"); });
    bind("#hs-go-p53", function () { if (SL.V18Phase53ParentSummaryNoteTags) SL.V18Phase53ParentSummaryNoteTags.openModal("summary"); });
    bind("#hs-go-p54", function () { if (SL.V18Phase54GrowthGalleryRollover) SL.V18Phase54GrowthGalleryRollover.openModal("growth"); });
    bind("#hs-go-p55", function () { if (SL.V18Phase55DemoArchiveClassHub) SL.V18Phase55DemoArchiveClassHub.openModal("annual"); });
    bind("#hs-go-p56", function () { if (SL.V18Phase56LessonSrlSharedCore) SL.V18Phase56LessonSrlSharedCore.openModal("srl"); });
    bind("#hs-go-p57", function () { if (SL.V18Phase57SrlCycleLessonCoreV2) SL.V18Phase57SrlCycleLessonCoreV2.openModal("cycle"); });
    bind("#hs-go-p59", function () { if (SL.V18Phase59HomeReviewGuardianA4) SL.V18Phase59HomeReviewGuardianA4.openModal("scheduler"); });
    bind("#hs-go-p169", function () { if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.openModal === "function") SL.V19QuizSrsLoop.openModal("queue"); });
    bind("#hs-go-p58", function () { if (SL.V18Phase58SrlZukanUnitSynthesis) SL.V18Phase58SrlZukanUnitSynthesis.openModal("zukan"); });
    bind("#hs-go-remedial", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("remedial"); });
    bind("#hs-go-srs", function () { if (SL.V18Phase47SrsCertPro) SL.V18Phase47SrsCertPro.openSrsCertModal("srs"); });
    bind("#hs-go-inquiry", function () { if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.openInquiryRelayModal("inquiry"); });
    bind("#hs-go-portfolio", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("portfolio"); });
    bind("#hs-go-family", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("family"); });
    bind("#hs-go-audit51", function () { if (SL.V18Phase51PerfAuditOpsPro) SL.V18Phase51PerfAuditOpsPro.openOpsHubModal("audit"); });

    document.body.appendChild(root);
    return root;
  }
  function init() {
    ensureStyles();
    installSchoolFeatureGuards();
    try {
      if (typeof document !== "undefined" && document.body && !document.getElementById(SHELL_ID)) {
        setTimeout(function () {
          installSchoolFeatureGuards();
          if (typeof document !== "undefined" && document.body) openHomeHub();
        }, 80);
      }
    } catch (err) { diagErrors.push(String((err && err.message) || err)); }
  }

  SL.V18HomeStudyStandaloneShell = {
    _ver: 2, SHELL_ID: SHELL_ID, DISABLED_MODULES: DISABLED_MODULES,
    getEditionInfo: getEditionInfo, installSchoolFeatureGuards: installSchoolFeatureGuards,
    openHomeHub: openHomeHub, closeHomeHub: closeHomeHub,
    getDiagErrors: function () { return diagErrors.slice(); }
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
