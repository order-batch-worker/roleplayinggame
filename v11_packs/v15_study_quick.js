/* V15_STUDY_QUICK_START */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V15StudyQuick && SL.V15StudyQuick._ver === 2) return;

  var pendingStartCtx = null; // { slotNo, verLabel, enterFn, titleFn, backFn }
  var waitingPostStudy = false;
  var parkObserver = null;
  var closeHooked = false;
  var styleInjected = false;
  var cachedTopBtn = null;
  var lastBtnVisible = null;

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function ensureStyle() {
    if (styleInjected || document.getElementById("sl-v15-study-quick-css")) return;
    styleInjected = true;
    var st = document.createElement("style");
    st.id = "sl-v15-study-quick-css";
    st.textContent = [
      "#btn-top-study { background: linear-gradient(135deg,#0284c7,#2563eb); color:#fff; border-color:#7dd3fc; font-weight:700; white-space:nowrap; }",
      "#btn-top-study:hover { filter: brightness(1.1); }",
      "@media (max-width: 600px) { #btn-top-study { font-size: 11px; padding: 3px 6px; } }",
      ".sl-v15-sq-backdrop { position:fixed; inset:0; z-index:99990; background:rgba(2,6,23,0.80); display:flex; align-items:center; justify-content:center; padding:12px; }",
      ".sl-v15-sq-card { width:min(440px,96vw); max-height:90vh; overflow-y:auto; background:#0f172a; border:2px solid #38bdf8; border-radius:12px; padding:16px; color:#f8fafc; box-shadow:0 16px 40px rgba(0,0,0,0.65); font-family:inherit; }",
      ".sl-v15-sq-title { font-size:16px; font-weight:700; color:#fde68a; margin-bottom:8px; line-height:1.4; }",
      ".sl-v15-sq-desc { font-size:13px; color:#cbd5e1; line-height:1.6; margin-bottom:14px; }",
      ".sl-v15-sq-btns { display:flex; flex-direction:column; gap:9px; }",
      ".sl-v15-sq-btn { width:100%; min-height:44px; padding:10px 12px; border-radius:8px; border:1px solid #475569; font-size:14px; font-weight:700; cursor:pointer; color:#fff; background:#1e293b; text-align:center; touch-action:manipulation; }",
      ".sl-v15-sq-btn.primary { background:linear-gradient(135deg,#059669,#10b981); border-color:#6ee7b7; }",
      ".sl-v15-sq-btn.study { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#7dd3fc; }",
      ".sl-v15-sq-btn.finish { background:linear-gradient(135deg,#475569,#334155); border-color:#94a3b8; }",
      ".sl-v15-sq-btn.sub { background:transparent; border-color:#64748b; color:#cbd5e1; font-size:13px; min-height:38px; }",
      ".sl-v15-sq-btn:hover { filter:brightness(1.08); }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function removeModal() {
    var old = document.getElementById("sl-v15-sq-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function stopParkWatch() {
    waitingPostStudy = false;
    if (parkObserver) {
      try { parkObserver.disconnect(); } catch (_) { void _; }
      parkObserver = null;
    }
  }

  function onParkModalClosed() {
    if (!waitingPostStudy) return;
    stopParkWatch();
    if (pendingStartCtx) {
      setTimeout(function () {
        if (pendingStartCtx) showPostStudyChoiceModal(pendingStartCtx);
      }, 30);
    }
  }

  function hookParkClose() {
    if (closeHooked) return;
    if (SL.V14Park && typeof SL.V14Park.close === "function") {
      closeHooked = true;
      var origClose = SL.V14Park.close;
      SL.V14Park.close = function () {
        var ret = origClose.apply(this, arguments);
        onParkModalClosed();
        return ret;
      };
    }
  }

  function findOpenParkModal() {
    var m = document.getElementById("v14-study-park-modal");
    if (m && m.classList && m.classList.contains("open")) return m;
    var list = document.querySelectorAll("[id*='park'].open, [class*='park-modal'].open");
    return list.length ? list[0] : null;
  }

  function startParkCloseWatch() {
    stopParkWatch();
    waitingPostStudy = true;
    hookParkClose();

    if (typeof MutationObserver === "function") {
      setTimeout(function () {
        if (!waitingPostStudy) return;
        var modal = findOpenParkModal();
        if (!modal) return;
        parkObserver = new MutationObserver(function () {
          if (!modal.classList || !modal.classList.contains("open")) {
            onParkModalClosed();
          }
        });
        parkObserver.observe(modal, { attributes: true, attributeFilter: ["class"] });
      }, 80);
    }
  }

  function openStudySubmit(opts) {
    opts = opts || {};
    if (SL.Audio && typeof SL.Audio.playSE === "function") {
      try { SL.Audio.playSE("confirm"); } catch (_) { void _; }
    }
    if (SL.V14Park && typeof SL.V14Park.open === "function") {
      hookParkClose();
      if (opts.fromPreStart && pendingStartCtx) {
        startParkCloseWatch();
      }
      var opened = false;
      try {
        opened = SL.V14Park.open("note") !== false;
      } catch (_) {
        try { opened = SL.V14Park.open() !== false; } catch (__) { void __; }
      }
      if (!opened) {
        stopParkWatch();
        if (SL.UI && typeof SL.UI.showToast === "function") {
          SL.UI.showToast("現在は家庭学習画面を開けません（戦闘・会話終了後に開けます）");
        }
        if (opts.fromPreStart && pendingStartCtx) showPreStartChoiceModal(pendingStartCtx);
        return;
      }
      if (opts.fromPreStart && SL.UI && typeof SL.UI.showToast === "function") {
        SL.UI.showToast("提出とフィードバック確認後、右上の『閉じる』で開始か終了を選べます");
      }
    } else if (SL.UI && typeof SL.UI.showToast === "function") {
      SL.UI.showToast("家庭学習提出モジュールを読み込み中です");
    }
  }

  function showPreStartChoiceModal(ctx) {
    ensureStyle();
    removeModal();
    stopParkWatch();
    pendingStartCtx = ctx;
    syncTopStudyBtn();

    var hero = (SL.State && typeof SL.State.getHeroName === "function") ? SL.State.getHeroName() : "主人公";
    var wrap = document.createElement("div");
    wrap.id = "sl-v15-sq-modal";
    wrap.className = "sl-v15-sq-backdrop";
    var _c = document.createElement("div"); _c.className = "sl-v15-sq-card";
    var _t = document.createElement("div"); _t.className = "sl-v15-sq-title";
    _t.textContent = "セーブID " + String(ctx.slotNo) + "（" + String(hero) + "）を選択しました";
    var _d = document.createElement("div"); _d.className = "sl-v15-sq-desc";
    _d.appendChild(document.createTextNode("ゲームを始める前に家庭学習を提出してフィードバックを受けることもできます。"));
    _d.appendChild(document.createElement("br"));
    _d.appendChild(document.createTextNode("どちらを行いますか？"));
    var _bs = document.createElement("div"); _bs.className = "sl-v15-sq-btns";
    var _mkB = function (id, cls, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.className = cls; bt.id = id; bt.textContent = txt; return bt; };
    _bs.appendChild(_mkB("sl-v15-sq-do-study", "sl-v15-sq-btn study", "📘 家庭学習を提出する"));
    _bs.appendChild(_mkB("sl-v15-sq-do-play", "sl-v15-sq-btn primary", "▶ このままゲームを始める"));
    if (typeof ctx.backFn === "function") _bs.appendChild(_mkB("sl-v15-sq-back", "sl-v15-sq-btn sub", "← セーブIDを選び直す"));
    _c.appendChild(_t); _c.appendChild(_d); _c.appendChild(_bs); wrap.appendChild(_c);
    document.body.appendChild(wrap);

    document.getElementById("sl-v15-sq-do-study").addEventListener("click", function () {
      removeModal();
      openStudySubmit({ fromPreStart: true });
    });
    document.getElementById("sl-v15-sq-do-play").addEventListener("click", function () {
      var c = pendingStartCtx;
      pendingStartCtx = null;
      removeModal();
      syncTopStudyBtn();
      if (c && typeof c.enterFn === "function") c.enterFn();
    });
    var backBtn = document.getElementById("sl-v15-sq-back");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        var c = pendingStartCtx;
        pendingStartCtx = null;
        removeModal();
        syncTopStudyBtn();
        if (c && typeof c.backFn === "function") c.backFn();
      });
    }
  }

  function showPostStudyChoiceModal(ctx) {
    ensureStyle();
    removeModal();
    var hero = (SL.State && typeof SL.State.getHeroName === "function") ? SL.State.getHeroName() : "主人公";
    var wrap = document.createElement("div");
    wrap.id = "sl-v15-sq-modal";
    wrap.className = "sl-v15-sq-backdrop";
    var _c2 = document.createElement("div"); _c2.className = "sl-v15-sq-card";
    var _t2 = document.createElement("div"); _t2.className = "sl-v15-sq-title"; _t2.textContent = "家庭学習の提出・確認が完了しました";
    var _d2 = document.createElement("div"); _d2.className = "sl-v15-sq-desc";
    _d2.appendChild(document.createTextNode("セーブID " + String(ctx.slotNo) + "（" + String(hero) + "）で続けてゲームを始めますか？"));
    _d2.appendChild(document.createElement("br"));
    _d2.appendChild(document.createTextNode("「提出とフィードバックだけで終わる」を選ぶと、記録を保存してタイトルへ戻ります。"));
    var _bs2 = document.createElement("div"); _bs2.className = "sl-v15-sq-btns";
    var _mkB2 = function (id, cls, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.className = cls; bt.id = id; bt.textContent = txt; return bt; };
    _bs2.appendChild(_mkB2("sl-v15-sq-post-play", "sl-v15-sq-btn primary", "▶ ゲームを始める"));
    _bs2.appendChild(_mkB2("sl-v15-sq-post-finish", "sl-v15-sq-btn finish", "🏠 提出とフィードバックだけで終わる"));
    _bs2.appendChild(_mkB2("sl-v15-sq-post-again", "sl-v15-sq-btn study", "📘 もう一度家庭学習画面を開く"));
    _c2.appendChild(_t2); _c2.appendChild(_d2); _c2.appendChild(_bs2); wrap.appendChild(_c2);
    document.body.appendChild(wrap);

    document.getElementById("sl-v15-sq-post-play").addEventListener("click", function () {
      var c = pendingStartCtx;
      pendingStartCtx = null;
      removeModal();
      syncTopStudyBtn();
      if (c && typeof c.enterFn === "function") c.enterFn();
    });
    document.getElementById("sl-v15-sq-post-finish").addEventListener("click", function () {
      var c = pendingStartCtx;
      pendingStartCtx = null;
      removeModal();
      try { if (SL.V14Park && typeof SL.V14Park.saveData === "function") SL.V14Park.saveData(); } catch (_) { void _; }
      try {
        if (SL.State && typeof SL.State.saveToSlot === "function" && c && c.slotNo) {
          SL.State.saveToSlot(c.slotNo);
        }
      } catch (_) { void _; }
      syncTopStudyBtn();
      if (c && typeof c.titleFn === "function") {
        c.titleFn("家庭学習の提出記録をスロット " + (c.slotNo || "") + " に保存して終了しました。");
      }
    });
    document.getElementById("sl-v15-sq-post-again").addEventListener("click", function () {
      removeModal();
      openStudySubmit({ fromPreStart: true });
    });
  }

  function isFieldVisible() {
    var titleOv = document.getElementById("title-overlay");
    var inTitle = titleOv && !titleOv.classList.contains("hidden");
    var battleOv = document.getElementById("battle-overlay");
    var inBattle = battleOv && (!battleOv.classList.contains("hidden") || battleOv.classList.contains("open"));
    return !inTitle && !inBattle;
  }

  function syncTopStudyBtn() {
    var btn = cachedTopBtn || document.getElementById("btn-top-study");
    if (!btn) return;
    cachedTopBtn = btn;
    var show = isFieldVisible() || !!pendingStartCtx;
    if (show === lastBtnVisible) return;
    lastBtnVisible = show;
    if (show) btn.classList.remove("hidden");
    else btn.classList.add("hidden");
  }

  function mount() {
    ensureStyle();
    hookParkClose();
    var btn = document.getElementById("btn-top-study");
    if (btn && !btn._v15StudyBound) {
      btn._v15StudyBound = true;
      cachedTopBtn = btn;
      btn.addEventListener("click", function () {
        if (pendingStartCtx) {
          removeModal();
          openStudySubmit({ fromPreStart: true });
        } else {
          openStudySubmit({ fromPreStart: false });
        }
      });
    }
    syncTopStudyBtn();
    setInterval(syncTopStudyBtn, 600);
  }

  SL.V15StudyQuick = {
    _ver: 2,
    openStudySubmit: openStudySubmit,
    showPreStartChoiceModal: showPreStartChoiceModal,
    syncTopStudyBtn: syncTopStudyBtn,
    _onParkModalClosed: onParkModalClosed
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
/* V15_STUDY_QUICK_END */
/* V15_MINIGAMES_AND_TABLET_HOVER_START */
(function () {
  "use strict";
  if (window.SL && window.SL._v15MinigameHoverInstalled) return;
  window.SL = window.SL || {};
  window.SL._v15MinigameHoverInstalled = true;

  function injectAddonStyle() {
    if (typeof document === "undefined" || document.getElementById("sl-v15-addon-style")) return;
    var st = document.createElement("style");
    st.id = "sl-v15-addon-style";
    st.textContent = [
      "#btn-top-minigames { background: linear-gradient(135deg,#0891b2,#0284c7); color:#fff; border-color:#38bdf8; font-weight:700; }",
      "#btn-top-minigames:hover, #btn-top-minigames.sl-hover { filter: brightness(1.12); border-color:#fde68a !important; }",
      "@media (max-width: 600px) { #btn-top-minigames { font-size: 11px; padding: 3px 6px; } }",
      ".choice-btn:focus, [data-hq]:focus, .v14-td-c4btn:focus, .v14-td-oxbtn:focus, .sl-mp-quiz-choice:focus { outline: none !important; }",
      ".choice-btn.sl-hover, [data-hq].sl-hover, .v14-td-c4btn.sl-hover, .v14-td-oxbtn.sl-hover, .sl-mp-quiz-choice.sl-hover {",
      "  background: #1e3a8a !important;",
      "  border-color: #fde68a !important;",
      "  color: #fef08a !important;",
      "  box-shadow: 0 0 0 2px rgba(253, 224, 71, 0.45) !important;",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function openMiniGames(fromTitle) {
    try { window.SL.Audio && window.SL.Audio.unlock && window.SL.Audio.unlock(); } catch (_) { void _; }
    try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("confirm"); } catch (_) { void _; }
    var pk = window.SL && (window.SL.V14StudyPark || window.SL.V14Park);
    if (!pk || typeof pk.open !== "function") {
      try { window.SL.UI && window.SL.UI.showToast && window.SL.UI.showToast("ミニゲーム広場を読み込み中です"); } catch (_) { void _; }
      return;
    }
    try { pk.open("park"); } catch (e) { console.error("openMiniGames error:", e); }
    try {
      if (!pk._v15CloseSaveHooked && typeof pk.close === "function") {
        pk._v15CloseSaveHooked = true;
        var _origClose = pk.close;
        pk.close = function () {
          try { if (typeof pk.saveData === "function") pk.saveData(); } catch (_) { void _; }
          var ret = _origClose.apply(this, arguments);
          try {
            var ov = document.getElementById("title-overlay");
            var inTitleNow = !!(ov && !ov.classList.contains("hidden"));
            if (!inTitleNow && window.SL.State && typeof window.SL.State.saveToSlot === "function" && typeof window.SL.State.getActiveSlot === "function") {
              var slNo = window.SL.State.getActiveSlot();
              if (slNo) window.SL.State.saveToSlot(slNo);
            }
          } catch (_) { void _; }
          return ret;
        };
      }
    } catch (_) { void _; }
  }

  function syncTopMinigamesBtn() {
    var topStudy = document.getElementById("btn-top-study");
    var topMini = document.getElementById("btn-top-minigames");
    if (!topMini || !topMini.classList) return;
    if (topMini.classList.contains("v18-mini-always")) {
      if (topMini.classList.contains("hidden")) topMini.classList.remove("hidden");
      return;
    }
    var shouldHide = false;
    if (topStudy && topStudy.classList) {
      shouldHide = topStudy.classList.contains("hidden");
    } else {
      var ov = document.getElementById("title-overlay");
      var bo = document.getElementById("battle-overlay");
      var inTitle = !!(ov && ov.classList && !ov.classList.contains("hidden"));
      var inBattle = !!(bo && bo.classList && bo.classList.contains("open"));
      shouldHide = inTitle || inBattle;
    }
    if (shouldHide && !topMini.classList.contains("hidden")) topMini.classList.add("hidden");
    else if (!shouldHide && topMini.classList.contains("hidden")) topMini.classList.remove("hidden");
  }

  function installHoverAndFocusFix() {
    if (typeof document === "undefined") return;
    var HOVER_SEL = ".choice-btn, [data-hq], .bcmd-btn, .v14-td-c4btn, .v14-td-oxbtn, .sl-mp-quiz-choice, .title-btn";
    var curHoverEl = null;

    function clearHover() {
      if (curHoverEl) {
        try { curHoverEl.classList.remove("sl-hover"); } catch (_) { void _; }
        curHoverEl = null;
      }
    }
    function setHover(el) {
      if (el === curHoverEl) return;
      clearHover();
      if (el && !el.disabled) {
        curHoverEl = el;
        try { curHoverEl.classList.add("sl-hover"); } catch (_) { void _; }
      }
    }
    function handleMove(ev) {
      if (!ev) return;
      if (ev.pointerType === "touch") return;
      var t = ev.target && ev.target.closest ? ev.target.closest(HOVER_SEL) : null;
      if (t) setHover(t);
      else clearHover();
    }

    document.addEventListener("pointerover", handleMove, true);
    document.addEventListener("pointermove", handleMove, true);
    document.addEventListener("mousemove", handleMove, true);
    document.addEventListener("pointerleave", clearHover, true);
    document.addEventListener("pointercancel", clearHover, true);
    document.addEventListener("click", clearHover, true);

    if (typeof MutationObserver === "function" && document.body) {
      var obsTimer = null;
      var obsBusy = false;
      var obs = null;
      function runHoverFocusSync() {
        obsTimer = null;
        if (obsBusy) return;
        obsBusy = true;
        try {
          syncTopMinigamesBtn();
          var qm = document.getElementById("sl-battle-quiz-modal");
          var cb = document.getElementById("choice-box");
          var qOpen = !!(qm && !qm.classList.contains("hidden") && qm.style.display !== "none");
          var cOpen = !!(cb && cb.classList.contains("open"));
          if (qOpen || cOpen) {
            var ae = document.activeElement;
            if (ae && ae.matches && ae.matches("[data-hq], .choice-btn, .v14-td-c4btn, .v14-td-oxbtn")) {
              ae.blur();
            }
          }
        } catch (_) { void _; } finally {
          if (obs && typeof obs.takeRecords === "function") {
            try { obs.takeRecords(); } catch (_) { void _; }
          }
          obsBusy = false;
        }
      }
      obs = new MutationObserver(function () {
        if (obsBusy || obsTimer) return;
        obsTimer = setTimeout(runHoverFocusSync, 30);
      });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
  }

  function initAddon() {
    injectAddonStyle();
    var btnTitle = document.getElementById("btn-title-minigames");
    if (btnTitle && !btnTitle._v15Bound) {
      btnTitle._v15Bound = true;
      btnTitle.addEventListener("click", function () { openMiniGames(true); });
    }
    var btnTop = document.getElementById("btn-top-minigames");
    if (btnTop && !btnTop._v15Bound) {
      btnTop._v15Bound = true;
      btnTop.addEventListener("click", function () { openMiniGames(false); });
    }
    syncTopMinigamesBtn();
    installHoverAndFocusFix();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAddon);
    else setTimeout(initAddon, 0);
  }
  window.SL.V15MiniGames = { open: openMiniGames, sync: syncTopMinigamesBtn };
})();
/* V15_MINIGAMES_AND_TABLET_HOVER_END */

/* === V15_UX_CONTROLS_NAV_AND_RCLICK === */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  window.SL = window.SL || {};
  if (window.SL._v15UxNavInstalled) return;
  window.SL._v15UxNavInstalled = true;
  function ensureUxCss() {
    if (document.getElementById("v15-ux-nav-style")) return;
    var st = document.createElement("style");
    st.id = "v15-ux-nav-style";
    st.textContent = ".sl-arrow-active{outline:3px solid #fde047!important;outline-offset:2px!important;" +
      "box-shadow:0 0 0 2px rgba(250,204,21,.55),0 0 14px rgba(250,204,21,.65)!important;" +
      "filter:brightness(1.14)!important;position:relative;z-index:3;}";
    (document.head || document.documentElement).appendChild(st);
  }
  function isVis(el) {
    if (!el || !el.isConnected) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function getActiveChoiceContext() {
    var bqm = document.getElementById("sl-battle-quiz-modal");
    if (bqm && isVis(bqm)) {
      var bqf = document.getElementById("sl-bq-feedback");
      if (!(bqf && isVis(bqf))) {
        var bqc = document.getElementById("sl-bq-choices") || bqm;
        var qBtns = Array.prototype.slice.call(bqc.querySelectorAll("[data-hq],button.choice-btn"))
          .filter(function (b) { return !b.disabled && isVis(b); });
        if (qBtns.length >= 2) return { kind: "quiz", container: bqm, btns: qBtns, cancelBtn: null };
      }
    }
    var sp = document.getElementById("battle-subpanel");
    if (sp && isVis(sp) && (sp.classList.contains("open") || sp.children.length > 0)) {
      var sBtns = Array.prototype.slice.call(sp.querySelectorAll("button"))
        .filter(function (b) { return !b.disabled && isVis(b); });
      if (sBtns.length >= 1) {
        var cancelBtn = sp.querySelector("#hsubj-cancel,#htier-cancel,#skill-cancel,#item-cancel") ||
          sBtns.filter(function (b) { return /もどる|戻る|キャンセル/.test(b.textContent || ""); })[0] || null;
        return { kind: "subpanel", container: sp, btns: sBtns, cancelBtn: cancelBtn };
      }
    }
    var cb = document.getElementById("choice-box");
    if (cb && cb.classList && cb.classList.contains("open") && isVis(cb)) {
      var cBtns = Array.prototype.slice.call(cb.querySelectorAll("button,.choice-item,[role='button']"))
        .filter(function (b) { return !b.disabled && isVis(b); });
      if (cBtns.length >= 1) return { kind: "choicebox", container: cb, btns: cBtns, cancelBtn: null };
    }
    return null;
  }
  function clearActive(container) {
    if (!container) return;
    var old = container.querySelectorAll(".sl-arrow-active");
    for (var i = 0; i < old.length; i++) old[i].classList.remove("sl-arrow-active");
  }
  function setActiveBtn(ctx, btn) {
    if (!ctx || !btn) return;
    ensureUxCss();
    clearActive(ctx.container);
    btn.classList.add("sl-arrow-active");
    try { btn.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (_) { void _; }
  }
  function move2D(btns, curIdx, dir) {
    if (!btns.length) return -1;
    if (curIdx < 0 || curIdx >= btns.length) return (dir === "up" || dir === "left") ? (btns.length - 1) : 0;
    if (btns.length === 1) return 0;
    var rects = btns.map(function (b) {
      var r = b.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, left: r.left, right: r.right };
    });
    var cur = rects[curIdx], bestIdx = -1, bestScore = Infinity;
    for (var i = 0; i < rects.length; i++) {
      if (i === curIdx) continue;
      var t = rects[i], dx = t.cx - cur.cx, dy = t.cy - cur.cy, score = Infinity;
      if (dir === "right" && dx > 8 && Math.abs(dy) <= Math.max(cur.h, t.h) * 0.75) score = dx + Math.abs(dy) * 2.5;
      else if (dir === "left" && dx < -8 && Math.abs(dy) <= Math.max(cur.h, t.h) * 0.75) score = (-dx) + Math.abs(dy) * 2.5;
      else if (dir === "down" && dy > 8) { var ox = !(t.right < cur.left || t.left > cur.right); score = dy + (ox ? 0 : Math.abs(dx) * 1.8); }
      else if (dir === "up" && dy < -8) { var ox2 = !(t.right < cur.left || t.left > cur.right); score = (-dy) + (ox2 ? 0 : Math.abs(dx) * 1.8); }
      if (score < bestScore) { bestScore = score; bestIdx = i; }
    }
    if (bestIdx >= 0) return bestIdx;
    return (dir === "right" || dir === "down") ? ((curIdx + 1) % btns.length) : ((curIdx - 1 + btns.length) % btns.length);
  }
  function handleDirMove(dir) {
    var ctx = getActiveChoiceContext();
    if (!ctx) return false;
    if (ctx.kind === "choicebox" && !handleDirMove._fromPad) return false;
    var curIdx = -1;
    for (var i = 0; i < ctx.btns.length; i++) if (ctx.btns[i].classList.contains("sl-arrow-active")) { curIdx = i; break; }
    var nextIdx = move2D(ctx.btns, curIdx, dir);
    if (nextIdx >= 0 && ctx.btns[nextIdx]) {
      setActiveBtn(ctx, ctx.btns[nextIdx]);
      try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("cursor"); } catch (_) { void _; }
      return true;
    }
    return false;
  }
  function handleConfirm() {
    var ctx = getActiveChoiceContext();
    if (!ctx || ctx.kind === "choicebox") return false;
    var active = null;
    for (var i = 0; i < ctx.btns.length; i++) if (ctx.btns[i].classList.contains("sl-arrow-active")) { active = ctx.btns[i]; break; }
    if (!active && ctx.kind === "subpanel") active = ctx.btns[0];
    if (active) { active.click(); return true; }
    return false;
  }
  function handleCancel() {
    var ctx = getActiveChoiceContext();
    if (!ctx || !ctx.cancelBtn) return false;
    ctx.cancelBtn.click();
    return true;
  }
  window.addEventListener("keydown", function (e) {
    if (!e || e.defaultPrevented) return;
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    var ctx = getActiveChoiceContext();
    if (!ctx || ctx.kind === "choicebox") return;
    var dirMap = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    if (dirMap[e.key]) {
      handleDirMove._fromPad = false;
      if (handleDirMove(dirMap[e.key])) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (e.key === "Enter" || e.key === " " || e.key === "z" || e.key === "Z") {
      if (handleConfirm()) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (e.key === "Escape" || e.key === "x" || e.key === "X") {
      if (handleCancel()) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (!e || e.pointerType === "touch") return;
    var ctx = getActiveChoiceContext();
    if (!ctx || ctx.kind !== "subpanel") return;
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (btn && !btn.disabled && ctx.btns.indexOf(btn) >= 0) setActiveBtn(ctx, btn);
  }, true);
  function bindVirtualPad() {
    document.addEventListener("pointerdown", function (e) {
      var t = e.target && e.target.closest
        ? e.target.closest("[data-dir],[data-act],[id^='dpad'],[id^='btn-dpad'],[id^='pad-'],#btn-a,#btn-b,.dpad-btn")
        : null;
      if (!t) return;
      var ctx = getActiveChoiceContext();
      if (!ctx) return;
      var id = String(t.id || "").toLowerCase();
      var dAttr = String(t.getAttribute("data-dir") || t.getAttribute("data-dpad") || "").toLowerCase();
      var dir = /up/.test(dAttr) || /up/.test(id) ? "up"
        : (/down/.test(dAttr) || /down/.test(id) ? "down"
        : (/left/.test(dAttr) || /left/.test(id) ? "left"
        : (/right/.test(dAttr) || /right/.test(id) ? "right" : "")));
      if (dir) {
        if (ctx.kind === "choicebox") {
          var kn = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[dir];
          window.dispatchEvent(new KeyboardEvent("keydown", { key: kn, bubbles: true, cancelable: true }));
          e.preventDefault(); e.stopImmediatePropagation(); return;
        }
        handleDirMove._fromPad = true;
        if (handleDirMove(dir)) { e.preventDefault(); e.stopImmediatePropagation(); }
        return;
      }
      if (id === "btn-a" || t.getAttribute("data-act") === "a") {
        if (ctx.kind !== "choicebox" && handleConfirm()) { e.preventDefault(); e.stopImmediatePropagation(); }
      } else if (id === "btn-b" || t.getAttribute("data-act") === "b") {
        if (ctx.kind !== "choicebox" && handleCancel()) { e.preventDefault(); e.stopImmediatePropagation(); }
      }
    }, true);
  }
  bindVirtualPad();
  var ADV_RE = /(つぎへすすむ|次へ進む|つづきをよむ|続きを読む|つぎへ|次へ|OK|とじる|閉じる)/;
  function findBattleAdvanceButton() {
    var bo = document.getElementById("battle-overlay");
    if (!bo || !isVis(bo)) return null;
    var bqm = document.getElementById("sl-battle-quiz-modal");
    var bqf = document.getElementById("sl-bq-feedback");
    if (bqm && isVis(bqm) && !(bqf && isVis(bqf))) return null;
    var inlineBtn = bo.querySelector(".v13-inline-adv-btn");
    if (inlineBtn && !inlineBtn.disabled && isVis(inlineBtn)) return inlineBtn;
    var btns = bo.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.disabled || !isVis(b)) continue;
      if (b.closest && b.closest("#battle-cmd-grid, #battle-cmd")) continue;
      var txt = (b.textContent || "").replace(/\s+/g, "").trim();
      if (ADV_RE.test(txt)) return b;
    }
    return null;
  }
  window.addEventListener("contextmenu", function (e) {
    var bo = document.getElementById("battle-overlay");
    if (!bo || !isVis(bo)) return;
    var advBtn = findBattleAdvanceButton();
    if (advBtn) {
      e.preventDefault(); e.stopImmediatePropagation(); advBtn.click(); return;
    }
    var bqm = document.getElementById("sl-battle-quiz-modal");
    var cmd = document.getElementById("battle-cmd-grid") || document.getElementById("battle-cmd");
    var sp = document.getElementById("battle-subpanel");
    var spBtns = sp && isVis(sp) ? sp.querySelectorAll("button:not(:disabled)").length : 0;
    var isWaitingAdv = (bo.classList && bo.classList.contains("v14-btl-victory")) ||
      (!(bqm && isVis(bqm)) && !(cmd && isVis(cmd)) && spBtns <= 1);
    if (isWaitingAdv) {
      e.preventDefault(); e.stopImmediatePropagation();
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
    }
  }, true);
  try {
    var spEl = document.getElementById("battle-subpanel");
    if (spEl && typeof MutationObserver !== "undefined") {
      var mo = new MutationObserver(function () {
        var ctx = getActiveChoiceContext();
        if (ctx && ctx.kind === "subpanel" && ctx.btns.length > 0) {
          var hasAct = ctx.btns.some(function (b) { return b.classList.contains("sl-arrow-active"); });
          if (!hasAct) setActiveBtn(ctx, ctx.btns[0]);
        }
      });
      mo.observe(spEl, { childList: true, attributes: true, attributeFilter: ["class"] });
    }
  } catch (_) { void _; }
  window.SL.V15UxNav = {
    getActiveChoiceContext: getActiveChoiceContext,
    move2D: move2D,
    findBattleAdvanceButton: findBattleAdvanceButton
  };
})();

/* === V15_IDLE_ATTENTION_GUIDE_2500MS === */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  window.SL = window.SL || {};
  if (window.SL._v15IdleGuideInstalled) return;
  window.SL._v15IdleGuideInstalled = true;

  var IDLE_MS = 2500;
  var idleTimer = null;
  var currentEl = null;
  var badgeEl = null;

  function ensureGuideCss() {
    if (document.getElementById("v15-idle-guide-style")) return;
    var st = document.createElement("style");
    st.id = "v15-idle-guide-style";
    st.textContent = [
      "@keyframes slIdlePulse {",
      "  0%, 100% { box-shadow: 0 0 0 2px rgba(250,204,21,0.9), 0 0 12px rgba(250,204,21,0.75); transform: scale(1); }",
      "  50% { box-shadow: 0 0 0 5px rgba(56,189,248,0.95), 0 0 24px rgba(250,204,21,0.95); transform: scale(1.03); }",
      "}",
      "@keyframes slIdleBounce { 0%,100%{transform:translate(-50%,0);} 50%{transform:translate(-50%,-6px);} }",
      ".sl-idle-guide-pulse { animation: slIdlePulse 1.05s ease-in-out infinite !important; position: relative; z-index: 6; }",
      "#sl-idle-guide-badge { position:fixed; z-index:2147482500; pointer-events:none; padding:4px 10px;",
      "  border-radius:999px; background:linear-gradient(135deg,#f59e0b,#eab308); color:#0f172a;",
      "  font-weight:800; font-size:12px; white-space:nowrap; box-shadow:0 4px 14px rgba(0,0,0,0.45);",
      "  border:2px solid #fef9c3; animation: slIdleBounce 0.9s ease-in-out infinite; display:none; }"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function isVis(el) {
    if (!el || !el.isConnected) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < window.innerHeight;
  }

  function clearGuide() {
    if (currentEl) { try { currentEl.classList.remove("sl-idle-guide-pulse"); } catch (_) { void _; } currentEl = null; }
    if (badgeEl) badgeEl.style.display = "none";
  }

  function pickGuideTarget() {
    // 1. タイトル画面
    var titleOv = document.getElementById("title-screen") || document.getElementById("title-overlay");
    if (titleOv && isVis(titleOv)) {
      var _bc = document.getElementById("btn-continue");
      var _bn = document.getElementById("btn-new-game");
      var tb = (_bc && !_bc.disabled && isVis(_bc)) ? _bc : ((_bn && !_bn.disabled && isVis(_bn)) ? _bn : titleOv.querySelector("button:not(:disabled)"));
      if (tb && !tb.disabled && isVis(tb)) return { el: tb, label: "👇 ここを押してスタート！" };
    }
    // 2. バトル画面
    var bo = document.getElementById("battle-overlay");
    if (bo && isVis(bo)) {
      // クイズ中（回答前は特定選択肢を示さず選択肢コンテナ全体へ誘導）
      var bqm = document.getElementById("sl-battle-quiz-modal");
      var bqf = document.getElementById("sl-bq-feedback");
      if (bqm && isVis(bqm) && !(bqf && isVis(bqf))) {
        var bqc = document.getElementById("sl-bq-choices") || bqm;
        if (isVis(bqc)) return { el: bqc, label: "👇 答えを選ぼう！" };
      }
      // 進行待機ボタン
      if (window.SL.V15UxNav && window.SL.V15UxNav.findBattleAdvanceButton) {
        var adv = window.SL.V15UxNav.findBattleAdvanceButton();
        if (adv && isVis(adv)) return { el: adv, label: "👇 ここを押す（右クリック/EnterもOK）" };
      }
      // サブパネル（弱点2倍教科または先頭ボタン）
      var sp = document.getElementById("battle-subpanel");
      if (sp && isVis(sp) && (sp.classList.contains("open") || sp.children.length > 0)) {
        var weak = sp.querySelector(".weak-match:not(:disabled)");
        var firstSp = weak || sp.querySelector("button:not(:disabled)");
        if (firstSp && isVis(firstSp)) return { el: firstSp, label: weak ? "⚡ 弱点2倍！ここがおすすめ" : "👇 ここから選ぼう！" };
      }
      // バトルコマンド
      var cmd = document.getElementById("battle-cmd-grid") || document.getElementById("battle-cmd");
      if (cmd && isVis(cmd)) {
        var sparkBtn = cmd.querySelector("[data-act='spark']:not(:disabled)");
        var atkBtn = cmd.querySelector("[data-act='attack']:not(:disabled)");
        var targetCmd = (sparkBtn && isVis(sparkBtn)) ? sparkBtn : atkBtn;
        if (targetCmd && isVis(targetCmd)) return { el: targetCmd, label: "👇 コマンドを選ぼう！" };
      }
    }
    // 3. 選択肢ボックス
    var cb = document.getElementById("choice-box");
    if (cb && cb.classList && cb.classList.contains("open") && isVis(cb)) {
      var actC = cb.querySelector(".active, .selected, button:not(:disabled)");
      if (actC && isVis(actC)) return { el: actC, label: "👇 選んで決定しよう！" };
    }
    // 4. 会話ボックス（読みやすさ優先のため強調しない）
    var db = document.getElementById("dialogue-box");
    if (db && db.classList && db.classList.contains("open") && isVis(db)) {
      return null;
    }
    // 5. ミニゲーム広場やメニューが開いている場合はスキップ
    var pk = document.getElementById("v14-study-park-modal");
    var mn = document.getElementById("menu-overlay");
    if ((pk && pk.classList && pk.classList.contains("open")) || (mn && mn.classList && mn.classList.contains("open"))) return null;
    // 6. フィールド探索中：ヒントボタンまたはパッドへ誘導
    var hintBtn = document.querySelector("[id*='hint']:not(.hidden), .v12-hint-btn");
    if (hintBtn && isVis(hintBtn)) return { el: hintBtn, label: "👇 迷ったらここ！" };
    var pad = document.getElementById("dpad") || document.querySelector(".dpad, #btn-a");
    if (pad && isVis(pad)) return { el: pad, label: "👇 十字キー / 矢印キーで移動！" };
    return null;
  }

  function showGuide() {
    clearGuide();
    var oldBadge = document.getElementById("sl-idle-guide-badge");
    if (oldBadge && oldBadge.parentNode) oldBadge.parentNode.removeChild(oldBadge);
    var picked = pickGuideTarget();
    if (!picked || !picked.el) return;
    ensureGuideCss();
    currentEl = picked.el;
    currentEl.classList.add("sl-idle-guide-pulse");
  }

  function resetIdleTimer() {
    clearGuide();
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(showGuide, IDLE_MS);
  }

  ["pointerdown", "keydown", "touchstart", "click"].forEach(function (ev) {
    window.addEventListener(ev, resetIdleTimer, { capture: true, passive: true });
  });
  resetIdleTimer();

  // 上部2D/3D切替ボタンの保険バインド（3Dエンジン読み込み遅延対策）
  function ensureTop3dBtn() {
    var b = document.getElementById("btn-top-3dmode");
    if (b && !b._v15Bound) {
      b._v15Bound = true;
      b.addEventListener("click", function () {
        if (window.SL && window.SL.View3D && typeof window.SL.View3D.cycleMode === "function") {
          window.SL.View3D.cycleMode();
        }
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureTop3dBtn);
  else ensureTop3dBtn();
  setTimeout(ensureTop3dBtn, 600);

  window.SL.V15IdleGuide = { showGuide: showGuide, clearGuide: clearGuide, resetIdleTimer: resetIdleTimer };
})();
