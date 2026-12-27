/* V16_MOBILE_LAYOUT_AND_ZOOM_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16MobileZoom && SL.V16MobileZoom._ver === 1) return;

  var STYLE_ID = "v16-mobile-zoom-style";
  var HUD_ID = "v16-zoom-hud";
  var MIN_ZOOM = 0.75;
  var MAX_ZOOM = 2.50;
  var STEP = 0.10;
  var currentZoom = 1.0;
  var hudHideTimer = 0;

  function ensureMobileCss() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* スマホピンチアウト許可・拡大時スクロール許可 */",
      "html, body { touch-action: pan-x pan-y pinch-zoom !important; }",
      "html.v16-pc-zoomed, html.v16-pc-zoomed body { overflow: auto !important; }",
      ".stage-wrap, #game-canvas, #title-overlay, #battle-overlay, #menu-overlay { touch-action: pan-x pan-y pinch-zoom; }",
      "",
      "/* スマホ・狭幅画面レイアウト崩れ防止 */",
      "@media (max-width: 768px) {",
      "  #app { max-width: 100vw !important; width: 100% !important; border-left: none !important; border-right: none !important; }",
      "  .topbar { flex-wrap: wrap !important; padding: 4px 6px !important; gap: 4px !important; }",
      "  .topbar-title { font-size: 11.5px !important; max-width: 100% !important; flex: 1 1 auto !important; }",
      "  .topbar-btns, .topbar > div:last-child { display: flex !important; flex-wrap: wrap !important; gap: 3px !important; justify-content: flex-end !important; max-width: 100% !important; }",
      "  .top-btn { font-size: 10px !important; padding: 3px 6px !important; line-height: 1.25 !important; white-space: nowrap !important; }",
      "  .hud, #hud { flex-wrap: wrap !important; gap: 3px 8px !important; padding: 3px 6px !important; font-size: 10.5px !important; }",
      "  #title-overlay { justify-content: flex-start !important; overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; padding: 12px 10px 24px !important; }",
      "  .title-logo, .title-main, #title-overlay h1 { font-size: clamp(20px, 6vw, 30px) !important; margin: 6px 0 !important; }",
      "  .title-menu:not(.v18-title-grid-3x3) .title-btn { width: min(320px, 92vw) !important; padding: 9px 12px !important; font-size: 13px !important; margin: 4px auto !important; }",
      "  #gamepad { padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px)) !important; gap: 6px !important; }",
      "  .dpad { grid-template-columns: 38px 38px 38px !important; grid-template-rows: 36px 36px 36px !important; gap: 2px !important; }",
      "  .dpad-btn { font-size: 14px !important; }",
      "  #dialogue-box { left: 6px !important; right: 6px !important; bottom: 6px !important; padding: 8px 10px !important; max-height: 46% !important; overflow-y: auto !important; }",
      "  .dlg-text { font-size: 12.5px !important; line-height: 1.5 !important; }",
      "  #battle-overlay { padding: 6px !important; overflow-y: auto !important; }",
      "  #battle-party-row { gap: 4px !important; flex-wrap: wrap !important; }",
      "  #battle-cmd-grid { gap: 4px !important; }",
      "  .bcmd-btn { padding: 7px 4px !important; font-size: 11.5px !important; }",
      "  #v14-study-park-btn { bottom: 6px !important; right: 6px !important; padding: 5px 9px !important; font-size: 11px !important; }",
      "  .v14-pk-box, .v16-lg-box, .v16-isl-shell { width: 98vw !important; max-height: 94dvh !important; border-radius: 14px !important; }",
      "  .v16-isl-grid-out { grid-template-columns: repeat(10, minmax(26px, 1fr)) !important; gap: 2px !important; padding: 6px !important; overflow-x: auto !important; }",
      "  .v16-isl-grid-room { grid-template-columns: repeat(8, minmax(30px, 1fr)) !important; gap: 3px !important; padding: 6px !important; overflow-x: auto !important; }",
      "  .v16-cell { height: 34px !important; font-size: 16px !important; }",
      "}",
      "@media (max-width: 420px) {",
      "  .top-btn { font-size: 9.5px !important; padding: 3px 5px !important; }",
      "  .dpad { grid-template-columns: 34px 34px 34px !important; grid-template-rows: 34px 34px 34px !important; }",
      "  .v16-cell { height: 30px !important; font-size: 14px !important; }",
      "}",
      "#" + HUD_ID + "{position:fixed;top:10px;right:10px;z-index:2147483500;display:none;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(15,23,42,.92);border:2px solid #38bdf8;color:#f8fafc;font-size:12px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.45);font-family:system-ui,-apple-system,sans-serif;}",
      "#" + HUD_ID + ".show{display:inline-flex;}",
      "#" + HUD_ID + " button{padding:2px 7px;border-radius:6px;border:1px solid #64748b;background:#1e293b;color:#fde047;font-weight:800;font-size:11.5px;cursor:pointer;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureHud() {
    if (typeof document === "undefined" || !document.body) return null;
    var hud = document.getElementById(HUD_ID);
    if (!hud) {
      hud = document.createElement("div");
      hud.id = HUD_ID;
      var lbl = document.createElement("span");
      lbl.id = "v16-zoom-lbl";
      lbl.textContent = "🔍 100%";
      hud.appendChild(lbl);
      [["v16-zoom-out", "縮小 (Ctrl+↓)", "−"], ["v16-zoom-rst", "リセット (Ctrl+0)", "100%"], ["v16-zoom-in", "拡大 (Ctrl+↑)", "＋"]].forEach(function (spec) {
        var b = document.createElement("button");
        b.type = "button";
        b.id = spec[0];
        b.title = spec[1];
        b.textContent = spec[2];
        hud.appendChild(b);
      });
      document.body.appendChild(hud);
      var bOut = hud.querySelector("#v16-zoom-out");
      var bRst = hud.querySelector("#v16-zoom-rst");
      var bIn  = hud.querySelector("#v16-zoom-in");
      if (bOut) bOut.addEventListener("click", function () { stepZoom(-STEP); });
      if (bRst) bRst.addEventListener("click", function () { setZoom(1.0); });
      if (bIn)  bIn.addEventListener("click",  function () { stepZoom(STEP); });
    }
    return hud;
  }

  function showHud() {
    var hud = ensureHud();
    if (!hud) return;
    var lbl = hud.querySelector("#v16-zoom-lbl");
    if (lbl) lbl.textContent = "🔍 " + Math.round(currentZoom * 100) + "%";
    hud.classList.add("show");
    if (hudHideTimer) clearTimeout(hudHideTimer);
    hudHideTimer = setTimeout(function () {
      hudHideTimer = 0;
      if (hud && Math.abs(currentZoom - 1.0) < 0.01) hud.classList.remove("show");
    }, 2200);
    if (hudHideTimer && hudHideTimer.unref) hudHideTimer.unref();
  }

  function applyZoom(val) {
    var clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(val * 100) / 100));
    currentZoom = clamped;
    if (typeof document !== "undefined" && document.documentElement) {
      var de = document.documentElement;
      if (Math.abs(clamped - 1.0) < 0.005) {
        de.style.zoom = "";
        if (document.body) {
          document.body.style.transform = "";
          document.body.style.transformOrigin = "";
        }
        de.classList.remove("v16-pc-zoomed");
      } else {
        de.classList.add("v16-pc-zoomed");
        if ("zoom" in de.style) {
          de.style.zoom = String(clamped);
        } else if (document.body) {
          document.body.style.transformOrigin = "0 0";
          document.body.style.transform = "scale(" + clamped + ")";
        }
      }
    }
    showHud();
    return currentZoom;
  }

  function setZoom(val) { return applyZoom(val); }
  function stepZoom(delta) { return applyZoom(currentZoom + delta); }

  function installPcShortcut() {
    if (typeof window === "undefined") return;
    window.addEventListener("keydown", function (e) {
      if (!e || !(e.ctrlKey || e.metaKey)) return;
      if (e.key === "ArrowUp" || e.code === "ArrowUp") {
        e.preventDefault();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        stepZoom(STEP);
      } else if (e.key === "ArrowDown" || e.code === "ArrowDown") {
        e.preventDefault();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        stepZoom(-STEP);
      } else if (e.key === "0" || e.code === "Digit0") {
        if (Math.abs(currentZoom - 1.0) >= 0.01) {
          e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          setZoom(1.0);
        }
      }
    }, true);
  }

  function init() {
    ensureMobileCss();
    installPcShortcut();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  SL.V16MobileZoom = {
    _ver: 1,
    getZoom: function () { return currentZoom; },
    setZoom: setZoom,
    stepZoom: stepZoom
  };
})();
/* V16_MOBILE_LAYOUT_AND_ZOOM_END */
