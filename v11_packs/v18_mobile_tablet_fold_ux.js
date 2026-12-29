/* Star Lineage Edu - Phase 34: Unified Mobile & Tablet Collapsible UX (All Modes Play-Area Guard) */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18MobileFold && SL.V18MobileFold._ver >= 1) return;

  var STYLE_ID = "v18-p34-mobile-fold-style";
  var _userTouched = { topbar: false, island: false, megahub: false, park: false };
  var _state = { topbarFold: false, islandFold: false, megahubFold: false, parkFold: false };
  var _syncTimer = 0;
  var _syncRunning = false;
  var _obs = null;

  function isCompactDevice() {
    var w = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1280;
    var h = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
    return (w <= 1024 || h <= 640);
  }

  function isShortLandscape() {
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 800;
    return (h <= 560 && w > h);
  }

  function injectStyles() {
    if (!document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* === Unified Mobile/Tablet Fold Toggle Button === */",
      ".v18-fold-btn { display:inline-flex!important; align-items:center!important; gap:4px!important; padding:3px 9px!important; border-radius:999px!important; border:1.5px solid #38bdf8!important; background:linear-gradient(135deg,#0f172a,#1e3a8a)!important; color:#fef08a!important; font-size:11px!important; font-weight:800!important; cursor:pointer!important; white-space:nowrap!important; flex-shrink:0!important; }",
      ".v18-fold-btn.is-folded { border-color:#facc15!important; background:linear-gradient(135deg,#1e293b,#312e81)!important; }",

      "/* === 1. 本編RPG トップバー折りたたみ（読上・トグル・復帰・セーブ等のみ常駐） === */",
      "body.v18-top-folded .topbar { padding:2px 6px!important; gap:4px!important; min-height:0!important; }",
      "body.v18-top-folded .topbar-title { display:none!important; }",
      "body.v18-top-folded .topbar-controls { gap:3px!important; justify-content:flex-start!important; }",
      "body.v18-top-folded .topbar-controls > *:not(#v18-top-fold-btn):not(#btn-tts-toggle):not(#v14-tts-top-btn):not([id*='tts']):not([title*='読み上げ']):not(#btn-recover):not(#btn-top-save):not(#btn-top-3dmode):not(#btn-top-megahub):not(#btn-top-island):not(#btn-top-minigames) { display:none!important; }",
      "@media (max-width: 680px) {",
      "  body.v18-top-folded .topbar-controls > #btn-top-megahub,",
      "  body.v18-top-folded .topbar-controls > #btn-top-island,",
      "  body.v18-top-folded .topbar-controls > #btn-top-minigames { display:none!important; }",
      "}",
      "body.v18-top-folded #v18-top-fold-btn { order:-2!important; }",

      "/* スマホ・タブレット・横向き低画面高での本編プレイ領域保証 */",
      "@media (max-width: 1024px), (max-height: 640px) {",
      "  #app { height:100dvh!important; max-height:100dvh!important; overflow:hidden!important; }",
      "  .stage-wrap { flex:1 1 auto!important; min-height:42dvh!important; }",
      "  .hud-bar { padding:2px 7px!important; font-size:11px!important; gap:4px!important; }",
      "  #dialogue-box { max-height:40dvh!important; overflow-y:auto!important; font-size:12.5px!important; padding:7px 10px!important; }",
      "  #choice-box { max-height:52dvh!important; overflow-y:auto!important; }",
      "  #battle-overlay { padding:4px 6px!important; overflow:hidden!important; justify-content:space-between!important; }",
      "  #battle-overlay .battle-arena { flex:1 1 auto!important; min-height:0!important; }",
      "  #battle-overlay .battle-bottom { flex:0 0 auto!important; }",
      "  #battle-party-row { gap:4px!important; flex:0 0 auto!important; }",
      "  .bp-card { padding:3px 6px!important; font-size:11px!important; }",
      "  #battle-log { min-height:42px!important; max-height:18dvh!important; font-size:11.5px!important; padding:4px 7px!important; }",
      "  #battle-subpanel:not(.v13-popup-open) { max-height:34dvh!important; overflow-y:auto!important; }",
      "  #battle-cmd-grid { gap:4px!important; padding:4px!important; }",
      "  .bcmd-btn { padding:7px 4px!important; font-size:12px!important; }",
      "}",
      "body.v18-short-land .hud-bar { padding:1px 6px!important; font-size:10px!important; }",
      "body.v18-short-land #gamepad { padding:3px 8px!important; gap:4px!important; }",
      "body.v18-short-land .dpad { grid-template-columns:34px 34px 34px!important; grid-template-rows:30px 30px 30px!important; }",
      "body.v18-short-land .ab-btn, body.v18-short-land #pad-a, body.v18-short-land #pad-b { min-height:34px!important; padding:4px 10px!important; font-size:12px!important; }",

      "/* === 2. ほしぞらアイランド EX 折りたたみ（キャンバス＆操作ドック最大化） === */",
      "#v16-island-modal.v18-isl-folded .v16-isl-hd { padding:4px 8px!important; gap:4px!important; }",
      "#v16-island-modal.v18-isl-folded .v16-isl-tabs { display:none!important; }",
      "#v16-island-modal.v18-isl-folded .v16-isl-body { padding:4px!important; }",
      "#v16-island-modal.v18-isl-folded .v16-isl-side, #v16-island-modal.v18-isl-folded .v16-isl-panel-right, #v16-island-modal.v18-isl-folded .v18-slp-side { display:none!important; }",
      "#v16-island-modal.v18-isl-folded #v16-ex-canvas { width:100%!important; height:calc(100dvh - 108px)!important; max-height:calc(100dvh - 96px)!important; }",
      "@media (max-width: 1024px) {",
      "  #v16-island-modal .v16-isl-hd { flex-wrap:wrap!important; padding:4px 8px!important; gap:4px!important; }",
      "  #v16-island-modal .v16-isl-btn { padding:4px 7px!important; font-size:11px!important; }",
      "}",

      "/* === 3. 大型学習ゲーム館 (MegaHub) 折りたたみ（盤面＋操作パッドを1画面収容） === */",
      "#v17-megahub-modal.v18-mh-folded .v17-mh-hd { padding:3px 8px!important; gap:4px!important; }",
      "#v17-megahub-modal.v18-mh-folded .v17-mh-hd .v17-mh-pill { display:none!important; }",
      "#v17-megahub-modal.v18-mh-folded .v18-mh-probar { display:none!important; }",
      "#v17-megahub-modal.v18-mh-folded .v17-mh-body { padding:4px 6px 8px!important; }",
      "#v17-megahub-modal.v18-mh-folded .v17-mh-stage { padding:5px 6px!important; min-height:0!important; }",
      "#v17-megahub-modal.v18-mh-folded .v17-mh-stage canvas { max-height:calc(100dvh - 190px)!important; width:100%!important; height:auto!important; }",
      "@media (max-width: 900px), (max-height: 640px) {",
      "  #v17-megahub-modal .v17-mh-pickbar { padding:3px 7px!important; margin-bottom:4px!important; }",
      "  #v17-megahub-modal #v17-ja-msg, #v17-megahub-modal #v17-cv-msg { font-size:11px!important; padding:4px 7px!important; margin-top:4px!important; }",
      "  #v17-megahub-modal [data-jk], #v17-megahub-modal [data-cvk], #v17-megahub-modal #v17-ja-fire { min-height:36px!important; padding:4px 10px!important; font-size:12px!important; }",
      "}",

      "/* === 4. ミニゲーム広場 (100種) 折りたたみ（上部タブ行も隠して盤面最大化） === */",
      "#v14-study-park-modal.v18-pk-folded .v14-pk-head, #v14-park-overlay.v18-pk-folded .v14-pk-head { padding:4px 8px!important; }",
      "#v14-study-park-modal.v18-pk-folded .v14-pk-tabs, #v14-park-overlay.v18-pk-folded .v14-pk-tabs { display:none!important; }",
      "#v14-study-park-modal.v18-pk-folded .v14-pk-body, #v14-park-overlay.v18-pk-folded .v14-pk-body { padding:5px 8px!important; }",
      "#v14-study-park-modal.v18-pk-folded #v14-pk-game-stage, #v14-park-overlay.v18-pk-folded #v14-pk-game-stage { min-height:calc(100dvh - 115px)!important; }",
      "#v14-study-park-modal.v18-pk-folded #v14-pk-game-stage canvas, #v14-park-overlay.v18-pk-folded #v14-pk-game-stage canvas { max-height:calc(100dvh - 185px)!important; }",
      "@media (max-width: 640px) {",
      "  #v14-pk-game-stage [style*='grid-template-columns:repeat(3'] button, #v14-pk-game-stage [style*='grid-template-columns:repeat(4'] button { min-height:62px!important; font-size:20px!important; }",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function applyTopbarFold() {
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl) return;
    var btn = document.getElementById("v18-top-fold-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "v18-top-fold-btn";
      btn.className = "top-btn v18-fold-btn";
      btn.title = "上部メニューバーを折りたたんでプレイ画面を広げます";
      btn.addEventListener("click", function () {
        _userTouched.topbar = true;
        _state.topbarFold = !_state.topbarFold;
        applyTopbarFold();
        if (SL.syncViewport) try { SL.syncViewport(); } catch (_) { void _; }
      });
      ctrl.insertBefore(btn, ctrl.firstChild);
    }
    var wantFold = _userTouched.topbar ? _state.topbarFold : isCompactDevice();
    _state.topbarFold = wantFold;
    var hasCls = document.body.classList.contains("v18-top-folded");
    if (wantFold !== hasCls) document.body.classList.toggle("v18-top-folded", wantFold);
    var wantShort = isShortLandscape();
    if (wantShort !== document.body.classList.contains("v18-short-land")) {
      document.body.classList.toggle("v18-short-land", wantShort);
    }
    var nextTxt = wantFold ? "☰ ツール展開" : "▲ バー縮小";
    if (btn.textContent !== nextTxt) btn.textContent = nextTxt;
    if (wantFold !== btn.classList.contains("is-folded")) btn.classList.toggle("is-folded", wantFold);
  }

  function ensureModalFoldBtn(modalEl, headerSel, btnId, stateKey, clsName, openLabel, foldLabel, autoFoldCheck) {
    if (!modalEl) return;
    var hd = modalEl.querySelector(headerSel);
    if (!hd) return;
    var btn = modalEl.querySelector("#" + btnId);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = btnId;
      btn.className = "v18-fold-btn";
      btn.addEventListener("click", function () {
        _userTouched[stateKey] = true;
        _state[stateKey + "Fold"] = !_state[stateKey + "Fold"];
        ensureModalFoldBtn(modalEl, headerSel, btnId, stateKey, clsName, openLabel, foldLabel, autoFoldCheck);
      });
      hd.insertBefore(btn, hd.lastElementChild || null);
    }
    var autoFold = typeof autoFoldCheck === "function" ? !!autoFoldCheck(modalEl) : isCompactDevice();
    var wantFold = _userTouched[stateKey] ? _state[stateKey + "Fold"] : autoFold;
    _state[stateKey + "Fold"] = wantFold;
    if (wantFold !== modalEl.classList.contains(clsName)) modalEl.classList.toggle(clsName, wantFold);
    var nextTxt = wantFold ? openLabel : foldLabel;
    if (btn.textContent !== nextTxt) btn.textContent = nextTxt;
    if (wantFold !== btn.classList.contains("is-folded")) btn.classList.toggle("is-folded", wantFold);
  }

  function syncAllModes() {
    if (_syncRunning) return;
    _syncRunning = true;
    try {
      injectStyles();
      applyTopbarFold();

      // ほしぞらアイランド EX
      var islModal = document.getElementById("v16-island-modal");
      if (islModal) {
        ensureModalFoldBtn(islModal, ".v16-isl-hd", "v18-isl-fold-btn", "island", "v18-isl-folded", "☰ 島メニュー開く", "▲ 島画面最大化", function () {
          return isCompactDevice();
        });
      }

      // 大型学習ゲーム館 (MegaHub)
      var mhModal = document.getElementById("v17-megahub-modal");
      if (mhModal) {
        ensureModalFoldBtn(mhModal, ".v17-mh-hd", "v18-mh-fold-btn", "megahub", "v18-mh-folded", "☰ バー展開", "▲ 画面最大化", function () {
          return isCompactDevice();
        });
      }

      // ミニゲーム広場 ＆ 家庭学習（ゲーム盤面表示中のみコンパクト自動折りたたみ）
      var pkModal = document.getElementById("v14-study-park-modal") || document.getElementById("v14-park-overlay");
      if (pkModal) {
        ensureModalFoldBtn(pkModal, ".v14-pk-head", "v18-pk-fold-btn", "park", "v18-pk-folded", "☰ 上部タブ開く", "▲ タブ縮小", function (el) {
          return isCompactDevice() && !!el.querySelector("#v14-pk-game-stage");
        });
      }
    } catch (e) { void e; }
    if (_obs && typeof _obs.takeRecords === "function") { try { _obs.takeRecords(); } catch (_) { void _; } }
    _syncRunning = false;
  }

  function scheduleSync() {
    if (_syncRunning) return;
    if (_syncTimer) clearTimeout(_syncTimer);
    _syncTimer = setTimeout(syncAllModes, 120);
  }

  function init() {
    syncAllModes();
    window.addEventListener("resize", scheduleSync);
    window.addEventListener("orientationchange", scheduleSync);
    if (typeof MutationObserver !== "undefined" && document.body && !_obs) {
      _obs = new MutationObserver(function () {
        if (_syncRunning) return;
        scheduleSync();
      });
      _obs.observe(document.body, { childList: true, subtree: false });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  SL.V18MobileFold = {
    _ver: 1,
    isCompactDevice: isCompactDevice,
    syncAllModes: syncAllModes,
    getState: function () { return Object.assign({}, _state); },
    setFold: function (key, val) {
      if (key in _userTouched) {
        _userTouched[key] = true;
        _state[key + "Fold"] = !!val;
        syncAllModes();
      }
    }
  };
})();
