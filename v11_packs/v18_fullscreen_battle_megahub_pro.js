/* Star Lineage Edu - Phase 29: Fullscreen Unifier, Battle Pause/Resume Guard & MegaHub Pro Enhancer */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18Phase29Pro && SL.V18Phase29Pro._v >= 1) return;

  var STYLE_ID = "v18-p29-fullscreen-style";
  var MISSION_KEY = "sl_v18_megahub_pro_missions_v1";
  var _battlePausedByExt = false;
  var _lastExtOpen = false;
  var _focusMode = false;
  var _padVisible = false;
  var _difficulty = "normal";
  var _comboCount = 0;
  var _lastActionTs = 0;

  // =========================================================================
  // 1. 全画面統一CSS（大型ゲーム館・ほしぞらアイランドEX・ミニゲーム）
  // =========================================================================
  function injectFullscreenStyles() {
    if (!document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      /* 大型ゲーム館 (MegaHub) 全画面 */
      "#v17-megahub-modal{padding:0!important;inset:0!important;width:100vw!important;height:100dvh!important;}",
      "#v17-megahub-modal .v17-mh-shell{width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;border:none!important;display:flex!important;flex-direction:column!important;}",
      "#v17-megahub-modal .v17-mh-body{flex:1!important;display:flex!important;flex-direction:column!important;overflow-y:auto!important;padding:8px 12px 18px!important;}",
      "#v17-megahub-modal .v17-mh-stage{flex:1!important;display:flex!important;flex-direction:column!important;min-height:62vh!important;}",
      "#v17-megahub-modal .v17-mh-hd{padding:5px 12px!important;}",
      "#v17-megahub-modal .v17-mh-stage{flex:1!important;display:flex!important;flex-direction:column!important;min-height:74vh!important;padding:8px 10px!important;}",
      "#v17-megahub-modal .v17-mh-stage canvas{width:100%!important;max-width:min(1380px,96vw)!important;height:auto!important;max-height:72vh!important;object-fit:contain!important;margin:0 auto!important;display:block!important;image-rendering:auto!important;border-radius:10px!important;}",
      "#v17-megahub-modal #v17-dr-grid{max-width:min(540px,94vw)!important;gap:7px!important;}",
      "#v17-megahub-modal #v17-dr-grid button{min-height:60px!important;font-size:26px!important;border-radius:14px!important;box-shadow:inset 0 3px 6px rgba(255,255,255,.35),0 4px 10px rgba(0,0,0,.45)!important;}",
      "#v14-study-park-modal .v14-pk-body,#v14-park-overlay .v14-pk-body{flex:1!important;display:flex!important;flex-direction:column!important;padding:8px 12px!important;}",
      "#v14-pk-game-stage{flex:1!important;display:flex!important;flex-direction:column!important;justify-content:center!important;min-height:72vh!important;}",
      "#v14-pk-game-stage .v14-pk-card{flex:1!important;display:flex!important;flex-direction:column!important;justify-content:center!important;padding:14px 18px!important;}",
      "#v14-pk-game-stage canvas{width:100%!important;max-width:min(1200px,94vw)!important;height:auto!important;max-height:68vh!important;object-fit:contain!important;margin:0 auto!important;display:block!important;}",
      "#v14-pk-game-stage [style*='grid-template-columns:repeat(3'],#v14-pk-game-stage [style*='grid-template-columns:repeat(4']{max-width:min(540px,90vw)!important;width:100%!important;margin:10px auto!important;gap:10px!important;}",
      "#v14-pk-game-stage [style*='grid-template-columns:repeat(3'] button,#v14-pk-game-stage [style*='grid-template-columns:repeat(4'] button{min-height:84px!important;font-size:26px!important;font-weight:900!important;border-radius:12px!important;}",
      "#v17-megahub-modal.v18-mh-focus .v17-mh-cards{display:none!important;}",

      /* ほしぞらアイランド EX 全画面 */
      ".v16-isl-ov,#v16-island-modal{padding:0!important;inset:0!important;width:100vw!important;height:100dvh!important;}",
      ".v16-isl-shell{width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;border:none!important;}",
      "#v16-ex-canvas{max-width:none!important;flex:1 1 100%!important;}",

      /* ミニゲームパーク 全画面 */
      "#v14-study-park-modal,#v14-park-overlay{padding:0!important;inset:0!important;width:100vw!important;height:100dvh!important;}",
      "#v14-study-park-modal .v14-pk-box,#v14-park-overlay .v14-pk-box{width:100vw!important;max-width:100vw!important;height:100dvh!important;max-height:100dvh!important;border-radius:0!important;border:none!important;}",

      /* 戦闘一時停止中の視覚・操作ロック */
      "#battle-overlay.v18-battle-paused{pointer-events:none!important;filter:brightness(0.45) grayscale(0.25);transition:filter .15s ease;}",

      /* MegaHub Pro 強化バー＆演出UI */
      ".v18-mh-probar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;margin-bottom:8px;border-radius:10px;background:linear-gradient(90deg,rgba(15,23,42,.95),rgba(30,27,75,.95));border:1px solid rgba(250,204,21,.45);font-size:12px;color:#f8fafc;}",
      ".v18-mh-probar-grp{display:flex;flex-wrap:wrap;align-items:center;gap:5px;}",
      ".v18-mh-pbtn{padding:4px 9px;border-radius:7px;border:1px solid #64748b;background:#1e293b;color:#f8fafc;font-size:11.5px;font-weight:700;cursor:pointer;}",
      ".v18-mh-pbtn.on{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#7dd3fc;color:#fff;}",
      ".v18-mh-pbtn.gold{background:linear-gradient(135deg,#b45309,#d97706);border-color:#fde047;color:#fff;}",
      ".v18-mh-pad{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 14px;margin-top:8px;border-radius:12px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.4);user-select:none;touch-action:none;}",
      ".v18-mh-dpad{display:grid;grid-template-columns:repeat(3,44px);grid-template-rows:repeat(2,40px);gap:4px;}",
      ".v18-mh-dpad button,.v18-mh-ab button{border-radius:10px;border:1.5px solid #38bdf8;background:#0f172a;color:#f8fafc;font-size:15px;font-weight:900;cursor:pointer;touch-action:none;}",
      ".v18-mh-dpad button:active,.v18-mh-ab button:active{background:#0284c7;transform:scale(0.95);}",
      ".v18-mh-ab{display:flex;gap:8px;}",
      ".v18-mh-ab button{width:64px;height:48px;border-color:#facc15;background:linear-gradient(135deg,#b45309,#d97706);}",
      "@keyframes v18MhShake{0%,100%{transform:translate(0,0);}25%{transform:translate(-3px,2px);}50%{transform:translate(3px,-2px);}75%{transform:translate(-2px,-1px);}}",
      ".v18-mh-shake{animation:v18MhShake .16s linear;}",
      ".v18-mh-fx-pop{position:fixed;pointer-events:none;z-index:2147483000;font-weight:900;font-size:15px;color:#fef08a;text-shadow:0 2px 6px rgba(0,0,0,.85);transition:transform .55s ease-out,opacity .55s ease-out;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  // =========================================================================
  // 2. 戦闘中の外部オーバーレイ排他制御（非アクティブ化＆復帰）
  // =========================================================================
  function isExtOverlayActive() {
    var ids = ["v17-megahub-modal", "v16-island-modal", "v14-study-park-modal", "v14-park-overlay", "v18-proxy-leader-modal", "v18-save-transfer-modal"];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (!el) continue;
      if (ids[i] === "v14-study-park-modal") {
        if (el.classList && el.classList.contains("open")) return true;
        continue;
      }
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : el.style;
      if (!cs || (cs.display !== "none" && cs.visibility !== "hidden")) return true;
    }
    return false;
  }

  function isBattleOpen() {
    var bo = document.getElementById("battle-overlay");
    if (bo && bo.classList && bo.classList.contains("open")) return true;
    if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    return false;
  }

  function syncBattleOverlayState() {
    var extOpen = isExtOverlayActive();
    var battleOpen = isBattleOpen();
    var bo = document.getElementById("battle-overlay");

    if (extOpen && battleOpen) {
      if (!_battlePausedByExt) {
        _battlePausedByExt = true;
        if (bo) {
          bo.classList.add("v18-battle-paused");
          bo.setAttribute("aria-hidden", "true");
          try { bo.inert = true; } catch (e) { void e; }
        }
      }
    } else if (!extOpen && _battlePausedByExt) {
      _battlePausedByExt = false;
      if (bo) {
        bo.classList.remove("v18-battle-paused");
        bo.removeAttribute("aria-hidden");
        try { bo.inert = false; } catch (e) { void e; }
      }
      // 戦闘へフォーカス・操作を即座に復帰
      if (battleOpen) {
        try {
          var firstBtn = bo && bo.querySelector("button:not([disabled])");
          if (firstBtn && typeof firstBtn.focus === "function") firstBtn.focus();
        } catch (e) { void e; }
        if (SL.UI && typeof SL.UI.showToast === "function") {
          SL.UI.showToast("⚔️ 戦闘画面を再開しました");
        }
      }
    }
    _lastExtOpen = extOpen;
  }

  // SL.Battle.triggerConfirmKey が外部オーバーレイ表示中に誤発火しないようガード
  function installBattleInputGuard() {
    if (SL.Battle && typeof SL.Battle.triggerConfirmKey === "function" && !SL.Battle._v18GuardInstalled) {
      var origConfirm = SL.Battle.triggerConfirmKey;
      SL.Battle.triggerConfirmKey = function () {
        if (isExtOverlayActive()) return;
        return origConfirm.apply(this, arguments);
      };
      SL.Battle._v18GuardInstalled = true;
    }
  }

  // =========================================================================
  // 3. 大型ゲーム全8タイトル 完成度引き上げ（MegaHub Pro 強化エンジン）
  // =========================================================================
  function loadMissions() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(MISSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { void e; }
    return { plays: 0, maxCombo: 0, proPoints: 0, badges: [] };
  }

  function saveMissions(m) {
    try {
      if (window.localStorage) window.localStorage.setItem(MISSION_KEY, JSON.stringify(m));
    } catch (e) { void e; }
  }

  function spawnFxPop(text, x, y) {
    if (!document.body) return;
    var el = document.createElement("div");
    el.className = "v18-mh-fx-pop";
    el.textContent = text;
    el.style.left = Math.max(20, Math.min((window.innerWidth || 800) - 120, x)) + "px";
    el.style.top = Math.max(20, Math.min((window.innerHeight || 600) - 60, y)) + "px";
    document.body.appendChild(el);
    setTimeout(function () {
      el.style.transform = "translateY(-32px) scale(1.12)";
      el.style.opacity = "0";
    }, 16);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 620);
  }

  function triggerStageJuice(label) {
    var now = Date.now();
    if (now - _lastActionTs < 2400) _comboCount++;
    else _comboCount = 1;
    _lastActionTs = now;

    var m = loadMissions();
    m.proPoints = (m.proPoints || 0) + (_difficulty === "hard" ? 3 : (_difficulty === "easy" ? 1 : 2));
    if (_comboCount > (m.maxCombo || 0)) m.maxCombo = _comboCount;
    saveMissions(m);

    if (SL.V18RetroFX && typeof SL.V18RetroFX.playChipSE === "function") {
      SL.V18RetroFX.playChipSE(_comboCount >= 5 ? "clear" : "coin");
    }
    var stage = document.getElementById("v17-mh-stage");
    if (stage && _comboCount >= 3) {
      stage.classList.remove("v18-mh-shake");
      void stage.offsetWidth;
      stage.classList.add("v18-mh-shake");
    }
    if (stage && stage.getBoundingClientRect) {
      var r = stage.getBoundingClientRect();
      var txt = _comboCount >= 2 ? (label + " " + _comboCount + "COMBO!") : label;
      spawnFxPop(txt, r.left + r.width * 0.5 - 40, r.top + 48);
    }
    updateProBarStatus();
  }

  function dispatchSyntheticKey(key, code, type) {
    try {
      var ev = new KeyboardEvent(type, { key: key, code: code, bubbles: true, cancelable: true });
      window.dispatchEvent(ev);
      document.dispatchEvent(ev);
    } catch (e) { void e; }
  }

  function updateProBarStatus() {
    var el = document.getElementById("v18-mh-pro-stat");
    if (!el) return;
    var m = loadMissions();
    var diffLabel = _difficulty === "hard" ? "🔥達人" : (_difficulty === "easy" ? "🌱かんたん" : "⭐ふつう");
    el.textContent = "🏆ProPt:" + (m.proPoints || 0) + " / 最大" + (m.maxCombo || 0) + "連鎖 / " + diffLabel;
  }

  function enhanceMegaHubModal() {
    var modal = document.getElementById("v17-megahub-modal");
    if (!modal) return;
    var stage = modal.querySelector("#v17-mh-stage");
    if (!stage) return;

    if (_focusMode) modal.classList.add("v18-mh-focus");
    else modal.classList.remove("v18-mh-focus");

    if (!modal.querySelector("#v18-mh-probar")) {
      var bar = document.createElement("div");
      bar.id = "v18-mh-probar";
      bar.className = "v18-mh-probar";
      var _g1 = document.createElement("div"); _g1.className = "v18-mh-probar-grp";
      var _spT = document.createElement("span"); _spT.style.cssText = "font-weight:900;color:#fde047;"; _spT.textContent = "✨ MegaHub Pro";
      var _spS = document.createElement("span"); _spS.id = "v18-mh-pro-stat"; _spS.style.cssText = "color:#a7f3d0;font-weight:700;";
      _g1.appendChild(_spT); _g1.appendChild(_spS);
      var _g2 = document.createElement("div"); _g2.className = "v18-mh-probar-grp";
      var _mkPb = function (id, cls, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.className = cls; bt.id = id; bt.textContent = txt; return bt; };
      _g2.appendChild(_mkPb("v18-mh-btn-focus", "v18-mh-pbtn", "📺 画面最大化"));
      _g2.appendChild(_mkPb("v18-mh-btn-diff", "v18-mh-pbtn", "⚙️ 難易度切替"));
      _g2.appendChild(_mkPb("v18-mh-btn-pad", "v18-mh-pbtn", "🎮 操作パッド"));
      _g2.appendChild(_mkPb("v18-mh-btn-boost", "v18-mh-pbtn gold", "⚡ 応援ブースト"));
      bar.appendChild(_g1); bar.appendChild(_g2);
      stage.parentNode.insertBefore(bar, stage);

      var _bF = bar.querySelector("#v18-mh-btn-focus"); if (_bF) _bF.addEventListener("click", function () {
        _focusMode = !_focusMode;
        modal.classList.toggle("v18-mh-focus", _focusMode);
        this.classList.toggle("on", _focusMode);
        this.textContent = _focusMode ? "📋 一覧を表示" : "📺 画面最大化";
      });
      var _bD = bar.querySelector("#v18-mh-btn-diff"); if (_bD) _bD.addEventListener("click", function () {
        _difficulty = _difficulty === "normal" ? "hard" : (_difficulty === "hard" ? "easy" : "normal");
        window.SL.megaHubDifficulty = _difficulty;
        updateProBarStatus();
        triggerStageJuice("難易度変更");
      });
      var _bP = bar.querySelector("#v18-mh-btn-pad"); if (_bP) _bP.addEventListener("click", function () {
        _padVisible = !_padVisible;
        this.classList.toggle("on", _padVisible);
        var pad = modal.querySelector("#v18-mh-touchpad");
        if (pad) pad.style.display = _padVisible ? "flex" : "none";
      });
      var _bB = bar.querySelector("#v18-mh-btn-boost"); if (_bB) _bB.addEventListener("click", function () {
        triggerStageJuice("✨パワーアップ!");
      });
      updateProBarStatus();
    }

    if (!modal.querySelector("#v18-mh-touchpad")) {
      var pad = document.createElement("div");
      pad.id = "v18-mh-touchpad";
      pad.className = "v18-mh-pad";
      pad.style.display = _padVisible ? "flex" : "none";
      var _mkKb = function (k, c, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.setAttribute("data-k", k); bt.setAttribute("data-c", c); bt.textContent = txt; return bt; };
      var _dp = document.createElement("div"); _dp.className = "v18-mh-dpad";
      _dp.appendChild(document.createElement("div"));
      _dp.appendChild(_mkKb("ArrowUp", "ArrowUp", "▲"));
      _dp.appendChild(document.createElement("div"));
      _dp.appendChild(_mkKb("ArrowLeft", "ArrowLeft", "◀"));
      _dp.appendChild(_mkKb("ArrowDown", "ArrowDown", "▼"));
      _dp.appendChild(_mkKb("ArrowRight", "ArrowRight", "▶"));
      var _ab = document.createElement("div"); _ab.className = "v18-mh-ab";
      _ab.appendChild(_mkKb(" ", "Space", "A / 跳"));
      _ab.appendChild(_mkKb("Enter", "Enter", "B / 決定"));
      pad.appendChild(_dp); pad.appendChild(_ab);
      stage.parentNode.insertBefore(pad, stage.nextSibling);

      pad.querySelectorAll("button[data-k]").forEach(function (btn) {
        var k = btn.getAttribute("data-k");
        var c = btn.getAttribute("data-c");
        var onDown = function (e) {
          if (e && e.preventDefault) e.preventDefault();
          dispatchSyntheticKey(k, c, "keydown");
          if (k === " " || k === "Enter") triggerStageJuice("NICE!");
        };
        var onUp = function (e) {
          if (e && e.preventDefault) e.preventDefault();
          dispatchSyntheticKey(k, c, "keyup");
        };
        btn.addEventListener("pointerdown", onDown);
        btn.addEventListener("pointerup", onUp);
        btn.addEventListener("pointerleave", onUp);
      });
    }
  }

  function tick() {
    injectFullscreenStyles();
    installBattleInputGuard();
    syncBattleOverlayState();
    enhanceMegaHubModal();
  }

  function init() {
    tick();
    if (typeof setInterval === "function") {
      var _v18FbIv = setInterval(tick, 220); if (_v18FbIv && _v18FbIv.unref) _v18FbIv.unref();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  SL.V18Phase29Pro = {
    _v: 1,
    isExtOverlayActive: isExtOverlayActive,
    syncBattleOverlayState: syncBattleOverlayState,
    enhanceMegaHubModal: enhanceMegaHubModal,
    triggerStageJuice: triggerStageJuice,
    getDifficulty: function () { return _difficulty; },
    isBattlePaused: function () { return _battlePausedByExt; }
  };
})();
