/* === Star Lineage DX Home-Study Standalone Edition Shell (ONLY loaded in Home-Study App) === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  SL._HOME_STUDY_ONLY = true;
  SL._APP_EDITION = "home-study-standalone";
  if (SL.V18HomeStudyStandaloneShell && SL.V18HomeStudyStandaloneShell._ver >= 1) return;

  var SHELL_ID = "sl-home-standalone-shell";
  var STYLE_ID = "sl-home-standalone-style";
  var DISABLED_MODULES = ["class_raid_slrd", "teacher_dashboard", "google_sheets_sync", "rpg_battle_mp", "megahub_island_3d"];

  function getEditionInfo() {
    return {
      edition: "home-study-standalone",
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
      "#v18-p49a-tab-raid,#v18-p50b-tab-raid,#v18-title-sheet-btn,[data-v18-teacher-only='1'],[data-tab='sheet']{display:none!important;}" +
      "#" + SHELL_ID + "{position:fixed;inset:0;z-index:2147482200;background:linear-gradient(160deg,#0f172a 0%,#172554 55%,#0c4a6e 100%);color:#f8fafc;overflow:auto;padding:18px;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;}" +
      "#" + SHELL_ID + " .hs-wrap{max-width:780px;margin:0 auto;}" +
      "#" + SHELL_ID + " .hs-head{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid rgba(148,163,184,.35);padding-bottom:10px;margin-bottom:14px;}" +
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
    if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.openSheetAdminModal === "function" && !SL.V18HomeStudyRestore._hsGuarded) {
      SL.V18HomeStudyRestore.openSheetAdminModal = function () {
        return { ok: false, error: "disabled_in_home_study_edition" };
      };
      SL.V18HomeStudyRestore._hsGuarded = true;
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
    var root = document.createElement("div");
    root.id = SHELL_ID;
    root.innerHTML =
      "<div class='hs-wrap'>" +
      "<div class='hs-head'><div><span class='hs-badge'>家庭学習専用</span><h1 style='margin:6px 0 0;font-size:20px;'>星渡りの系譜 家庭学習エディション</h1></div>" +
      "<button type='button' id='hs-close-btn' style='padding:6px 12px;border-radius:8px;border:1px solid #94a3b8;background:#1e293b;color:#f8fafc;cursor:pointer;'>閉じる</button></div>" +
      "<p style='font-size:12.5px;color:#cbd5e1;margin:0 0 12px;'>学校向けの教師管理・学級レイド機能を除き、自宅での復習・探究・ポートフォリオ・保護者共有に絞った軽量版です。</p>" +
      "<div class='hs-grid'>" +
      "<button type='button' class='hs-card' id='hs-go-note'><b>📝 家庭学習＆探究ノート</b>全教科クイズ・復習記録・学習ポイント</button>" +
      "<button type='button' class='hs-card' id='hs-go-remedial'><b>🎯 適応型リメディアル</b>誤答・停滞パターンから優先復習を自動提案</button>" +
      "<button type='button' class='hs-card' id='hs-go-srs'><b>🔁 SRS 間隔反復復習</b>忘却前に効率よく復習・到達バッジ</button>" +
      "<button type='button' class='hs-card' id='hs-go-inquiry'><b>🔎 ミニ探究＆6観点レーダー</b>自分の問い・説明・A4印刷レポート</button>" +
      "<button type='button' class='hs-card' id='hs-go-portfolio'><b>📊 単元横断ポートフォリオ</b>年度跨ぎ比較グラフ・eポートフォリオ出力</button>" +
      "<button type='button' class='hs-card' id='hs-go-family'><b>🏠 保護者共有パック (SLCFG50)</b>学校コード読込・声かけヒント・家庭A4</button>" +
      "<button type='button' class='hs-card' id='hs-go-perf'><b>⚙️ UD読み上げ・軽量・パック整合</b>文字サイズ・省電力・オフライン整合チェック</button>" +
      "</div></div>";

    function bind(id, fn) {
      var b = root.querySelector(id);
      if (b) b.addEventListener("click", fn);
    }
    bind("#hs-close-btn", closeHomeHub);
    bind("#hs-go-note", function () { if (SL.V18HomeStudyRestore) SL.V18HomeStudyRestore.openHomeStudy("note"); });
    bind("#hs-go-remedial", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("remedial"); });
    bind("#hs-go-srs", function () { if (SL.V18Phase47SrsCertPro) SL.V18Phase47SrsCertPro.openSrsCertModal("srs"); });
    bind("#hs-go-inquiry", function () { if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.openInquiryRelayModal("inquiry"); });
    bind("#hs-go-portfolio", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("portfolio"); });
    bind("#hs-go-family", function () { if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("family"); });
    bind("#hs-go-perf", function () { if (SL.V18Phase50RaidPerfOpsPro) SL.V18Phase50RaidPerfOpsPro.openOpsHubModal("perf"); });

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
    _ver: 1, SHELL_ID: SHELL_ID, DISABLED_MODULES: DISABLED_MODULES,
    getEditionInfo: getEditionInfo, installSchoolFeatureGuards: installSchoolFeatureGuards,
    openHomeHub: openHomeHub, closeHomeHub: closeHomeHub
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
