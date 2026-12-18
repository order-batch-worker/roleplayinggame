/* === Star Lineage DX Home-Study Standalone Edition Shell v2 (ONLY loaded in Home-Study App) === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  SL._HOME_STUDY_ONLY = true;
  SL._APP_EDITION = "home-study-standalone";
  if (SL.V18HomeStudyStandaloneShell && SL.V18HomeStudyStandaloneShell._ver >= 2) return;

  var SHELL_ID = "sl-home-standalone-shell";
  var STYLE_ID = "sl-home-standalone-style";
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
    root.innerHTML =
      "<div class='hs-wrap'>" +
      "<div class='hs-head'><div><span class='hs-badge'>家庭学習専用 v2</span><h1 style='margin:6px 0 0;font-size:20px;'>星渡りの系譜 家庭学習エディション</h1></div>" +
      "<button type='button' id='hs-close-btn' style='padding:6px 12px;border-radius:8px;border:1px solid #94a3b8;background:#1e293b;color:#f8fafc;cursor:pointer;'>閉じる</button></div>" +
      "<div class='hs-banner'>" +
      "<div><b>⏱️ きょうの" + plan.goalMins + "分チャレンジ</b>（連続 " + plan.streakDays + "日 ／ スタンプ " + plan.totalStamps + "こ）</div>" +
      "<div class='hs-grades'>" +
      "<button type='button' id='hs-grade-elem_low' class='" + (plan.gradeBand === "elem_low" ? "active" : "") + "'>小1・2</button>" +
      "<button type='button' id='hs-grade-elem_mid' class='" + (plan.gradeBand === "elem_mid" ? "active" : "") + "'>小3・4</button>" +
      "<button type='button' id='hs-grade-elem_high' class='" + (plan.gradeBand === "elem_high" ? "active" : "") + "'>小5・6</button>" +
      "<button type='button' id='hs-grade-jhs' class='" + (plan.gradeBand === "jhs" ? "active" : "") + "'>中1〜3</button>" +
      "</div></div>" +
      "<div class='hs-grid'>" +
      "<button type='button' class='hs-card' id='hs-go-daily'><b>⏱️ きょうの10分チャレンジ</b>3ステップ学習・継続スタンプ・A4シート</button>" +
      "<button type='button' class='hs-card' id='hs-go-sync51'><b>🔄 保護者・学校共有 (SLCFG51)</b>双方向ログ同期・応援メッセージ・旧コード互換</button>" +
      "<button type='button' class='hs-card' id='hs-go-scaffold'><b>🪜 3段階スキャフォールディング</b>気づきヒント→手順ガイド→類似定着問題</button>" +
      "<button type='button' class='hs-card' id='hs-go-note'><b>📝 家庭学習＆探究ノート</b>全教科クイズ・復習記録・学習ポイント</button>" +
      "<button type='button' class='hs-card' id='hs-go-p52'><b>🌱 家庭学習5領域・作戦＆診断</b>全10教科ルーブリック・週間作戦・ローカル伴走</button>" +
      "<button type='button' class='hs-card' id='hs-go-p53'><b>📄 保護者A4サマリー＆ノートタグ</b>三者面談A4印刷・紙ノート見方タグ・SLCFG53共有</button>" +
      "<button type='button' class='hs-card' id='hs-go-p54'><b>📈 成長ポートフォリオ＆ノート図鑑</b>学期あゆみA4・10教科ノート比較・端末移行</button>" +
      "<button type='button' class='hs-card' id='hs-go-p55'><b>🧭 年間成長推移＆安全デモ体験</b>過年度アーカイブ閲覧・年間A4・体験モード</button>" +
      "<button type='button' class='hs-card' id='hs-go-p56'><b>🎯 自己調整「次の一手」＆1タップノート</b>モヤモヤ別作戦カード・見方タグ即保存・SLCFG56共有</button>" +
      "<button type='button' class='hs-card' id='hs-go-p57'><b>🔄 自己調整サイクル＆週次ふり返り</b>作戦→実践→紙ノート根拠省察→次の作戦・SLCFG57連携</button>" +
      "<button type='button' class='hs-card' id='hs-go-p58'" + "</button><button type='button' class='hs-card' id='hs-go-p59'><b>🗓️ 復習スケジューラ＆保護者A4</b>間隔反復・A4サマリー・SLCFG59><b>📘 効いた作戦マイ図鑑＆次の一手</b>前回の次の一手を自動継承・紙ノート根拠カード・SLCFG58</button>" +
      "<button type='button' class='hs-card' id='hs-go-remedial'><b>🎯 適応型リメディアル</b>誤答・停滞パターンから優先復習を自動提案</button>" +
      "<button type='button' class='hs-card' id='hs-go-srs'><b>🔁 SRS 間隔反復復習</b>忘却前に効率よく復習・到達バッジ</button>" +
      "<button type='button' class='hs-card' id='hs-go-inquiry'><b>🔎 ミニ探究＆6観点レーダー</b>自分の問い・説明・A4印刷レポート</button>" +
      "<button type='button' class='hs-card' id='hs-go-portfolio'><b>📊 単元横断ポートフォリオ</b>年度跨ぎ比較グラフ・eポートフォリオ出力</button>" +
      "<button type='button' class='hs-card' id='hs-go-family'><b>🏠 保護者共有パック (SLCFG50)</b>声かけヒント・家庭A4サマリー</button>" +
      "<button type='button' class='hs-card' id='hs-go-audit51'><b>🛠️ 軽量描画＆保守監査</b>省電力プリセット・オフライン統計・整合診断</button>" +
      "</div></div>";

    function bind(id, fn) {
      var b = root.querySelector(id);
      if (b) b.addEventListener("click", fn);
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
      bind('#hs-go-p52', function () { if (SL.V18Phase52HomeEvalFeedbackPro) SL.V18Phase52HomeEvalFeedbackPro.openModal('strategy'); });
    bind('#hs-go-p53', function () { if (SL.V18Phase53ParentSummaryNoteTags) SL.V18Phase53ParentSummaryNoteTags.openModal('summary'); });
    bind('#hs-go-p54', function () { if (SL.V18Phase54GrowthGalleryRollover) SL.V18Phase54GrowthGalleryRollover.openModal('growth'); });
    bind('#hs-go-p55', function () { if (SL.V18Phase55DemoArchiveClassHub) SL.V18Phase55DemoArchiveClassHub.openModal('annual'); });
    bind('#hs-go-p56', function () { if (SL.V18Phase56LessonSrlSharedCore) SL.V18Phase56LessonSrlSharedCore.openModal('srl'); });
    bind('#hs-go-p57', function () { if (SL.V18Phase57SrlCycleLessonCoreV2) SL.V18Phase57SrlCycleLessonCoreV2.openModal('cycle'); });
    bind('#hs-go-p59', function () { if (SL.V18Phase59HomeReviewGuardianA4) SL.V18Phase59HomeReviewGuardianA4.openModal('scheduler'); });
    bind('#hs-go-p58', function () { if (SL.V18Phase58SrlZukanUnitSynthesis) SL.V18Phase58SrlZukanUnitSynthesis.openModal('zukan'); });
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
    } catch (_) {}
  }

  SL.V18HomeStudyStandaloneShell = {
    _ver: 2, SHELL_ID: SHELL_ID, DISABLED_MODULES: DISABLED_MODULES,
    getEditionInfo: getEditionInfo, installSchoolFeatureGuards: installSchoolFeatureGuards,
    openHomeHub: openHomeHub, closeHomeHub: closeHomeHub
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
