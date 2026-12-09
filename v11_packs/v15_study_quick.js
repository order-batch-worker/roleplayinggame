/* V15_STUDY_QUICK_START */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V15StudyQuick && SL.V15StudyQuick._ver === 1) return;

  var pendingStartCtx = null; // { slotNo, verLabel, enterFn, titleFn }
  var afterStudyWatcher = null;
  var styleInjected = false;

  function ensureStyle() {
    if (styleInjected || document.getElementById("sl-v15-study-quick-css")) return;
    styleInjected = true;
    var st = document.createElement("style");
    st.id = "sl-v15-study-quick-css";
    st.textContent = [
      "#btn-top-study { background: linear-gradient(135deg,#0284c7,#2563eb); color:#fff; border-color:#7dd3fc; font-weight:700; }",
      "#btn-top-study:hover { filter: brightness(1.1); }",
      ".sl-v15-sq-backdrop { position:fixed; inset:0; z-index:99990; background:rgba(2,6,23,0.78); display:flex; align-items:center; justify-content:center; padding:12px; }",
      ".sl-v15-sq-card { width:min(440px,96vw); background:#0f172a; border:2px solid #38bdf8; border-radius:12px; padding:16px; color:#f8fafc; box-shadow:0 16px 40px rgba(0,0,0,0.6); font-family:inherit; }",
      ".sl-v15-sq-title { font-size:16px; font-weight:700; color:#fde68a; margin-bottom:8px; }",
      ".sl-v15-sq-desc { font-size:13px; color:#cbd5e1; line-height:1.6; margin-bottom:14px; }",
      ".sl-v15-sq-btns { display:flex; flex-direction:column; gap:8px; }",
      ".sl-v15-sq-btn { width:100%; padding:11px 12px; border-radius:8px; border:1px solid #475569; font-size:14px; font-weight:700; cursor:pointer; color:#fff; background:#1e293b; text-align:center; }",
      ".sl-v15-sq-btn.primary { background:linear-gradient(135deg,#059669,#10b981); border-color:#6ee7b7; }",
      ".sl-v15-sq-btn.study { background:linear-gradient(135deg,#0284c7,#2563eb); border-color:#7dd3fc; }",
      ".sl-v15-sq-btn.finish { background:linear-gradient(135deg,#475569,#334155); border-color:#94a3b8; }",
      ".sl-v15-sq-btn:hover { filter:brightness(1.08); }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function removeModal() {
    var old = document.getElementById("sl-v15-sq-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function clickNoteTabIfPresent() {
    setTimeout(function () {
      try {
        var btns = document.querySelectorAll("button, .park-tab, [data-tab]");
        for (var i = 0; i < btns.length; i++) {
          var el = btns[i];
          var txt = (el.textContent || "").trim();
          var dt = el.getAttribute("data-tab") || "";
          if (dt === "note" || txt.indexOf("家庭学習") >= 0 || txt.indexOf("探究ノート") >= 0 || txt.indexOf("ノート提出") >= 0) {
            if (el.id !== "btn-top-study" && !el.closest("#sl-v15-sq-modal")) {
              el.click();
              break;
            }
          }
        }
      } catch (_) {}
    }, 60);
  }

  function isParkModalOpen() {
    var modals = document.querySelectorAll("[id*='park'], [class*='park-modal'], [class*='park-overlay']");
    for (var i = 0; i < modals.length; i++) {
      var m = modals[i];
      if (!m || m.id === "sl-v15-sq-modal") continue;
      var st = window.getComputedStyle(m);
      if (st && st.display !== "none" && st.visibility !== "hidden" && m.offsetWidth > 0) {
        return true;
      }
    }
    return false;
  }

  function openStudySubmit(opts) {
    opts = opts || {};
    if (SL.Audio && typeof SL.Audio.playSE === "function") {
      try { SL.Audio.playSE("confirm"); } catch (_) {}
    }
    if (SL.V14Park && typeof SL.V14Park.open === "function") {
      try {
        SL.V14Park.open("note");
      } catch (_) {
        SL.V14Park.open();
      }
      clickNoteTabIfPresent();

      if (opts.fromPreStart && pendingStartCtx) {
        if (afterStudyWatcher) clearInterval(afterStudyWatcher);
        var openedSeen = false;
        var ticks = 0;
        afterStudyWatcher = setInterval(function () {
          ticks++;
          var openNow = isParkModalOpen();
          if (openNow) openedSeen = true;
          if ((openedSeen && !openNow) || ticks > 12000) {
            clearInterval(afterStudyWatcher);
            afterStudyWatcher = null;
            if (pendingStartCtx) {
              showPostStudyChoiceModal(pendingStartCtx);
            }
          }
        }, 250);
      }
    } else if (SL.UI && typeof SL.UI.showToast === "function") {
      SL.UI.showToast("家庭学習提出モジュールを読み込み中です");
    }
  }

  function showPreStartChoiceModal(ctx) {
    ensureStyle();
    removeModal();
    pendingStartCtx = ctx;
    syncTopStudyBtn();

    var hero = (SL.State && typeof SL.State.getHeroName === "function") ? SL.State.getHeroName() : "主人公";
    var wrap = document.createElement("div");
    wrap.id = "sl-v15-sq-modal";
    wrap.className = "sl-v15-sq-backdrop";
    wrap.innerHTML =
      '<div class="sl-v15-sq-card">' +
        '<div class="sl-v15-sq-title">セーブID ' + ctx.slotNo + '（' + String(hero).replace(/[<>&"]/g, "") + '）を選択しました</div>' +
        '<div class="sl-v15-sq-desc">ゲームを始める前に家庭学習を提出してフィードバックを受けることもできます。<br>どちらを行いますか？</div>' +
        '<div class="sl-v15-sq-btns">' +
          '<button type="button" class="sl-v15-sq-btn study" id="sl-v15-sq-do-study">📘 家庭学習を提出する</button>' +
          '<button type="button" class="sl-v15-sq-btn primary" id="sl-v15-sq-do-play">▶ このままゲームを始める</button>' +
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
        '<div class="sl-v15-sq-desc">セーブID ' + ctx.slotNo + '（' + String(hero).replace(/[<>&"]/g, "") + '）で続けてゲームを始めますか？<br>「提出とフィードバックだけで終わる」を選ぶと、記録を保存してタイトルへ戻ります。</div>' +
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
    var inBattle = battleOv && !battleOv.classList.contains("hidden");
    return !inTitle && !inBattle;
  }

  function syncTopStudyBtn() {
    var btn = document.getElementById("btn-top-study");
    if (!btn) return;
    var show = isFieldVisible() || !!pendingStartCtx;
    if (show) btn.classList.remove("hidden");
    else btn.classList.add("hidden");
  }

  function mount() {
    ensureStyle();
    var btn = document.getElementById("btn-top-study");
    if (btn && !btn._v15StudyBound) {
      btn._v15StudyBound = true;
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
    setInterval(syncTopStudyBtn, 400);
  }

  SL.V15StudyQuick = {
    _ver: 1,
    openStudySubmit: openStudySubmit,
    showPreStartChoiceModal: showPreStartChoiceModal,
    syncTopStudyBtn: syncTopStudyBtn
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
/* V15_STUDY_QUICK_END */
