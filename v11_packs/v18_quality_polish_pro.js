/* v18_quality_polish_pro.js - Phase 42 (v1): Cross-Mode Quality Polish (TTS Lifecycle Guard, Unified Escape/Focus Recovery, Mobile/Tablet 100dvh & Touch Polish) */
(function () {
  "use strict";
  var SL = (typeof window !== "undefined" ? (window.SL = window.SL || {}) : (globalThis.SL = globalThis.SL || {}));
  if (SL.V18QualityPolishPro && SL.V18QualityPolishPro._ver >= 1) return;

  var STYLE_ID = "v18-p42-quality-polish-style";
  var resizeTimer = null;
  var hooksInstalled = false;

  function stopAllSpeech(reason) {
    var stopped = false;
    try {
      if (SL.V18UniversalTTS && typeof SL.V18UniversalTTS.stopGuide === "function") {
        SL.V18UniversalTTS.stopGuide(reason || "p42_guard");
        stopped = true;
      }
    } catch (e) { void e; }
    try {
      if (SL.V14QuizTTS && typeof SL.V14QuizTTS.stopForSceneChange === "function") {
        SL.V14QuizTTS.stopForSceneChange(reason || "p42_guard");
        stopped = true;
      }
    } catch (e) { void e; }
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
        stopped = true;
      }
    } catch (e) { void e; }
    return stopped;
  }

  function isElementVisible(el) {
    if (!el) return false;
    if (el.style && (el.style.display === "none" || el.style.visibility === "hidden")) return false;
    if (el.classList && el.classList.contains("hidden")) return false;
    return true;
  }

  function isTextInputFocused() {
    if (typeof document === "undefined") return false;
    var ae = document.activeElement;
    if (!ae) return false;
    var tag = String(ae.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!ae.isContentEditable;
  }

  function hasAnyMajorOverlayOpen() {
    if (typeof document === "undefined") return false;
    var ids = [
      "v18-p40-print-overlay",
      "v16-synergy-overlay",
      "v17-megahub-modal",
      "v16-island-modal",
      "v14-study-park-modal"
    ];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && isElementVisible(el)) return true;
    }
    return false;
  }

  function restoreRpgFocus() {
    if (typeof document === "undefined") return false;
    if (hasAnyMajorOverlayOpen()) return false;
    try {
      if (document.body && document.body.style && document.body.style.overflow === "hidden") {
        document.body.style.overflow = "";
      }
    } catch (e) { void e; }
    var target = document.getElementById("game-canvas") || document.getElementById("canvas") || document.body;
    try {
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
        return true;
      }
    } catch (e) {
      try { if (target && typeof target.focus === "function") { target.focus(); return true; } } catch (e) { void e; }
    }
    return false;
  }

  function closeTopmostOverlay() {
    if (typeof document === "undefined") return { closed: false, target: "" };

    // 1. Phase 40 inline print overlay
    var printOv = document.getElementById("v18-p40-print-overlay");
    if (printOv && isElementVisible(printOv)) {
      if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.closeInlinePrintOverlay === "function") {
        SL.V18StudyPrintKartePro.closeInlinePrintOverlay();
      } else if (printOv.parentNode) {
        printOv.parentNode.removeChild(printOv);
      }
      return { closed: true, target: "print_overlay" };
    }

    // 2. Study Synergy board
    var synOv = document.getElementById("v16-synergy-overlay") || document.getElementById("v16-synergy-modal");
    if (synOv && isElementVisible(synOv)) {
      if (SL.StudySynergy && typeof SL.StudySynergy.closeBoard === "function") {
        SL.StudySynergy.closeBoard();
      } else if (synOv.parentNode) {
        synOv.parentNode.removeChild(synOv);
      }
      stopAllSpeech("esc_synergy");
      restoreRpgFocus();
      return { closed: true, target: "synergy" };
    }

    // 3. MegaHub modal
    var mh = document.getElementById("v17-megahub-modal");
    if (mh && isElementVisible(mh)) {
      if (SL.V17MegaHub && typeof SL.V17MegaHub.close === "function") {
        SL.V17MegaHub.close();
      } else if (mh.parentNode) {
        mh.parentNode.removeChild(mh);
      }
      stopAllSpeech("esc_megahub");
      restoreRpgFocus();
      return { closed: true, target: "megahub" };
    }

    // 4. Hoshizora Island EX modal
    var isl = document.getElementById("v16-island-modal");
    if (isl && isElementVisible(isl)) {
      if (SL.V16Island && typeof SL.V16Island.close === "function") {
        SL.V16Island.close();
      } else if (isl.parentNode) {
        isl.parentNode.removeChild(isl);
      }
      stopAllSpeech("esc_island");
      restoreRpgFocus();
      return { closed: true, target: "island" };
    }

    // 5. Study Park modal
    var pk = document.getElementById("v14-study-park-modal");
    if (pk && isElementVisible(pk)) {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.close === "function") {
        SL.V14StudyPark.close();
      } else if (pk.parentNode) {
        pk.parentNode.removeChild(pk);
      }
      stopAllSpeech("esc_study_park");
      restoreRpgFocus();
      return { closed: true, target: "study_park" };
    }

    return { closed: false, target: "" };
  }

  function handleEscapeKey(ev) {
    if (!ev || (ev.key !== "Escape" && ev.keyCode !== 27)) return { action: "ignore" };
    if (isTextInputFocused()) {
      try {
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
      } catch (e) { void e; }
      return { action: "blur_input" };
    }
    var res = closeTopmostOverlay();
    if (res.closed && typeof ev.preventDefault === "function") {
      try { ev.preventDefault(); } catch (e) { void e; }
    }
    return res.closed ? { action: "closed", target: res.target } : { action: "none" };
  }

  function syncViewportMetrics() {
    if (typeof document === "undefined" || !document.documentElement) return 0;
    var vh = 0;
    try {
      if (typeof window !== "undefined") {
        if (window.visualViewport && window.visualViewport.height) {
          vh = Math.round(window.visualViewport.height);
        } else if (window.innerHeight) {
          vh = Math.round(window.innerHeight);
        }
      }
    } catch (e) { void e; }
    if (vh > 100 && document.documentElement.style && typeof document.documentElement.style.setProperty === "function") {
      document.documentElement.style.setProperty("--sl-dvh", vh + "px");
      document.documentElement.style.setProperty("--sl-vh-unit", (vh * 0.01).toFixed(2) + "px");
    }
    return vh;
  }

  function scheduleViewportSync() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeTimer = null;
      syncViewportMetrics();
    }, 90);
  }

  function resumeAudioSafely() {
    try {
      if (SL.Audio && SL.Audio.ctx && SL.Audio.ctx.state === "suspended" && typeof SL.Audio.ctx.resume === "function") {
        SL.Audio.ctx.resume();
      }
    } catch (e) { void e; }
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ":root{--sl-dvh:100dvh;}",
      ".top-btn,.v14-pk-btn,.v14-pk-tab,.v17-mh-btn,.v16-isl-btn,.v18-p39-btn,.v18-p40-btn,.v18-p41-btn,button[data-tab]{touch-action:manipulation;-webkit-tap-highlight-color:transparent;}",
      "#v14-study-park-modal,#v16-island-modal,#v17-megahub-modal{max-height:var(--sl-dvh,100dvh);height:var(--sl-dvh,100dvh);padding-bottom:env(safe-area-inset-bottom,0px);}",
      "#v14-study-park-modal .v14-pk-body,#v17-megahub-modal .v17-mh-stage{-webkit-overflow-scrolling:touch;overscroll-behavior:contain;}",
      "@media (max-width: 768px){#top-bar,.top-bar{flex-wrap:wrap;gap:4px;}.v18-p41-top-title{font-size:10px;padding:1px 6px;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function handleVisibilityChange() {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      stopAllSpeech("visibility_hidden");
    } else {
      syncViewportMetrics();
      resumeAudioSafely();
    }
  }

  function installHooks() {
    if (hooksInstalled) return;
    hooksInstalled = true;
    ensureStyles();
    syncViewportMetrics();

    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
      document.addEventListener("keydown", handleEscapeKey, false);
    }
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("pagehide", function () { stopAllSpeech("pagehide"); });
      window.addEventListener("beforeunload", function () { stopAllSpeech("beforeunload"); });
      window.addEventListener("resize", scheduleViewportSync, { passive: true });
      window.addEventListener("orientationchange", scheduleViewportSync, { passive: true });
      if (window.visualViewport && typeof window.visualViewport.addEventListener === "function") {
        window.visualViewport.addEventListener("resize", scheduleViewportSync);
      }
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installHooks);
    } else {
      installHooks();
    }
  } else {
    installHooks();
  }

  SL.V18QualityPolishPro = {
    _ver: 1,
    stopAllSpeech: stopAllSpeech,
    closeTopmostOverlay: closeTopmostOverlay,
    handleEscapeKey: handleEscapeKey,
    restoreRpgFocus: restoreRpgFocus,
    syncViewportMetrics: syncViewportMetrics,
    handleVisibilityChange: handleVisibilityChange,
    installHooks: installHooks
  };
})();
/* V18_QUALITY_POLISH_PRO_END */
