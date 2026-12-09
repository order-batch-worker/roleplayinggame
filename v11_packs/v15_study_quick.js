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
      try { parkObserver.disconnect(); } catch (_) {}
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
      try { SL.Audio.playSE("confirm"); } catch (_) {}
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
        try { opened = SL.V14Park.open() !== false; } catch (__) {}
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
    wrap.innerHTML =
      '<div class="sl-v15-sq-card">' +
        '<div class="sl-v15-sq-title">セーブID ' + escHtml(ctx.slotNo) + '（' + escHtml(hero) + '）を選択しました</div>' +
        '<div class="sl-v15-sq-desc">ゲームを始める前に家庭学習を提出してフィードバックを受けることもできます。<br>どちらを行いますか？</div>' +
        '<div class="sl-v15-sq-btns">' +
          '<button type="button" class="sl-v15-sq-btn study" id="sl-v15-sq-do-study">📘 家庭学習を提出する</button>' +
          '<button type="button" class="sl-v15-sq-btn primary" id="sl-v15-sq-do-play">▶ このままゲームを始める</button>' +
          (typeof ctx.backFn === "function"
            ? '<button type="button" class="sl-v15-sq-btn sub" id="sl-v15-sq-back">← セーブIDを選び直す</button>'
            : '') +
        '</div>' +
      '</div>';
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
    wrap.innerHTML =
      '<div class="sl-v15-sq-card">' +
        '<div class="sl-v15-sq-title">家庭学習の提出・確認が完了しました</div>' +
        '<div class="sl-v15-sq-desc">セーブID ' + escHtml(ctx.slotNo) + '（' + escHtml(hero) + '）で続けてゲームを始めますか？<br>「提出とフィードバックだけで終わる」を選ぶと、記録を保存してタイトルへ戻ります。</div>' +
        '<div class="sl-v15-sq-btns">' +
          '<button type="button" class="sl-v15-sq-btn primary" id="sl-v15-sq-post-play">▶ ゲームを始める</button>' +
          '<button type="button" class="sl-v15-sq-btn finish" id="sl-v15-sq-post-finish">🏠 提出とフィードバックだけで終わる</button>' +
          '<button type="button" class="sl-v15-sq-btn study" id="sl-v15-sq-post-again">📘 もう一度家庭学習画面を開く</button>' +
        '</div>' +
      '</div>';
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
      try { if (SL.V14Park && typeof SL.V14Park.saveData === "function") SL.V14Park.saveData(); } catch (_) {}
      try {
        if (SL.State && typeof SL.State.saveToSlot === "function" && c && c.slotNo) {
          SL.State.saveToSlot(c.slotNo);
        }
      } catch (_) {}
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
    try { window.SL.Audio && window.SL.Audio.unlock && window.SL.Audio.unlock(); } catch (_) {}
    try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("confirm"); } catch (_) {}
    var pk = window.SL && window.SL.V14Park;
    if (!pk || typeof pk.open !== "function") {
      try { window.SL.UI && window.SL.UI.showToast && window.SL.UI.showToast("探究パーク（ミニゲーム）を読み込み中です"); } catch (_) {}
      return;
    }
    try { pk.open("park"); } catch (e) { console.error("openMiniGames error:", e); }
    try {
      if (!pk._v15CloseSaveHooked && typeof pk.close === "function") {
        pk._v15CloseSaveHooked = true;
        var _origClose = pk.close;
        pk.close = function () {
          try { if (typeof pk.saveData === "function") pk.saveData(); } catch (_) {}
          var ret = _origClose.apply(this, arguments);
          try {
            var ov = document.getElementById("title-overlay");
            var inTitleNow = !!(ov && !ov.classList.contains("hidden"));
            if (!inTitleNow && window.SL.State && typeof window.SL.State.saveToSlot === "function" && typeof window.SL.State.getActiveSlot === "function") {
              var slNo = window.SL.State.getActiveSlot();
              if (slNo) window.SL.State.saveToSlot(slNo);
            }
          } catch (_) {}
          return ret;
        };
      }
    } catch (_) {}
  }

  function syncTopMinigamesBtn() {
    var topStudy = document.getElementById("btn-top-study");
    var topMini = document.getElementById("btn-top-minigames");
    if (!topMini) return;
    if (topStudy) {
      topMini.classList.toggle("hidden", topStudy.classList.contains("hidden"));
      return;
    }
    var ov = document.getElementById("title-overlay");
    var bo = document.getElementById("battle-overlay");
    var inTitle = !!(ov && !ov.classList.contains("hidden"));
    var inBattle = !!(bo && !bo.classList.contains("hidden"));
    topMini.classList.toggle("hidden", inTitle || inBattle);
  }

  function installHoverAndFocusFix() {
    if (typeof document === "undefined") return;
    var HOVER_SEL = ".choice-btn, [data-hq], .bcmd-btn, .v14-td-c4btn, .v14-td-oxbtn, .sl-mp-quiz-choice, .title-btn";
    var curHoverEl = null;

    function clearHover() {
      if (curHoverEl) {
        try { curHoverEl.classList.remove("sl-hover"); } catch (_) {}
        curHoverEl = null;
      }
    }
    function setHover(el) {
      if (el === curHoverEl) return;
      clearHover();
      if (el && !el.disabled) {
        curHoverEl = el;
        try { curHoverEl.classList.add("sl-hover"); } catch (_) {}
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
      var obs = new MutationObserver(function () {
        syncTopMinigamesBtn();
        try {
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
        } catch (_) {}
      });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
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
