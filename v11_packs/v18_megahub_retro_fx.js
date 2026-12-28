/* Star Lineage Edu - Phase 26: MegaHub 8-bit Classic Visual & Chiptune FX Engine */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18RetroFX && SL.V18RetroFX._v >= 1) return;

  var STYLE_ID = "v18-megahub-retro-style";
  var _audioCtx = null;
  var _scanlines = true;

  function getAudioCtx() {
    if (_audioCtx) return _audioCtx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) _audioCtx = new AC();
    } catch (e) { void e; }
    return _audioCtx;
  }

  function playChipSE(type) {
    var ctx = getAudioCtx();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") ctx.resume();
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "jump") {
        osc.type = "square";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.11);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.13);
      } else if (type === "coin" || type === "clear") {
        osc.type = "square";
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.setValueAtTime(1318.51, now + 0.06);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.23);
      } else if (type === "hit") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now); osc.stop(now + 0.16);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.04);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now); osc.stop(now + 0.11);
      }
    } catch (e) { void e; }
  }

  function injectRetroStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* 8-bit Classic Arcade Frame & Pixel Rendering for MegaHub */",
      "#v17-megahub-modal { font-family: 'DotGothic16', 'Courier New', monospace, sans-serif; }",
      "#v17-megahub-modal canvas {",
      "  image-rendering: pixelated !important;",
      "  image-rendering: crisp-edges !important;",
      "  border: 3px solid #facc15 !important;",
      "  box-shadow: 0 0 0 2px #0f172a, 0 10px 28px rgba(0,0,0,0.72) !important;",
      "  border-radius: 4px !important;",
      "  background-color: #0b1026 !important;",
      "}",
      "#v17-megahub-modal.v18-scanlines .v18-retro-screen-wrap::after {",
      "  content: ''; position: absolute; inset: 0; pointer-events: none;",
      "  background: repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 1px, transparent 1px, transparent 3px);",
      "  border-radius: 4px;",
      "}",
      ".v18-retro-screen-wrap { position: relative; display: inline-block; max-width: 100%; }",
      "#v17-megahub-modal .v17-mh-card, #v17-megahub-modal .v17-mh-panel {",
      "  border: 3px solid #e2e8f0 !important;",
      "  box-shadow: inset 0 0 0 2px #1e293b, 4px 4px 0 #020617 !important;",
      "  border-radius: 4px !important;",
      "}",
      "#v17-megahub-modal button {",
      "  border-radius: 3px !important;",
      "  box-shadow: inset -2px -2px 0 rgba(0,0,0,0.35), inset 2px 2px 0 rgba(255,255,255,0.22) !important;",
      "  font-weight: 800 !important;",
      "  letter-spacing: 0.03em;",
      "}",
      "#v17-megahub-modal button:active { transform: translateY(1px); }",
      ".v18-retro-badge {",
      "  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px;",
      "  background: #0f172a; border: 2px solid #facc15; color: #fef08a;",
      "  font-size: 11px; font-weight: 900; letter-spacing: 0.06em; margin-left: 8px;",
      "  box-shadow: 2px 2px 0 #000;",
      "}",
      "@keyframes v18RetroShake { 0%,100%{transform:translate(0,0)} 25%{transform:translate(-3px,2px)} 75%{transform:translate(3px,-2px)} }",
      ".v18-shake { animation: v18RetroShake 0.16s linear 1; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function enhanceCanvases(modal) {
    if (!modal) return;
    if (_scanlines) modal.classList.add("v18-scanlines");
    else modal.classList.remove("v18-scanlines");

    var cvs = modal.querySelectorAll("canvas");
    for (var i = 0; i < cvs.length; i++) {
      var cv = cvs[i];
      if (!cv.dataset.v18Retro) {
        cv.dataset.v18Retro = "1";
        try {
          var ctx = cv.getContext("2d");
          if (ctx) ctx.imageSmoothingEnabled = false;
        } catch (e) { void e; }
        if (cv.parentElement && !cv.parentElement.classList.contains("v18-retro-screen-wrap")) {
          var wrap = document.createElement("div");
          wrap.className = "v18-retro-screen-wrap";
          cv.parentElement.insertBefore(wrap, cv);
          wrap.appendChild(cv);
        }
      }
    }

    var hdr = modal.querySelector("h2, h3, .v17-mh-title");
    if (hdr && !modal.querySelector("#v18-retro-toggle-btn")) {
      var btn = document.createElement("button");
      btn.id = "v18-retro-toggle-btn";
      btn.type = "button";
      btn.className = "v18-retro-badge";
      btn.textContent = "👾 8-BIT CLASSIC: CRT " + (_scanlines ? "ON" : "OFF");
      btn.addEventListener("click", function () {
        _scanlines = !_scanlines;
        btn.textContent = "👾 8-BIT CLASSIC: CRT " + (_scanlines ? "ON" : "OFF");
        modal.classList.toggle("v18-scanlines", _scanlines);
        playChipSE("cursor");
      });
      hdr.appendChild(btn);
    }
  }

  function bindClickSE(modal) {
    if (!modal || modal.dataset.v18SeBound) return;
    modal.dataset.v18SeBound = "1";
    modal.addEventListener("click", function (ev) {
      var t = ev.target;
      if (t && (t.tagName === "BUTTON" || (t.closest && t.closest("button")))) {
        var txt = (t.textContent || "");
        if (/ジャンプ|跳/.test(txt)) playChipSE("jump");
        else if (/攻撃|決定|開始|スタート|プレイ/.test(txt)) playChipSE("coin");
        else playChipSE("cursor");
      }
    }, true);
  }

  var _timer = null;
  function scheduleEnhance() {
    if (_timer) return;
    _timer = setTimeout(function () {
      _timer = null;
      var modal = document.getElementById("v17-megahub-modal");
      if (modal) {
        injectRetroStyle();
        enhanceCanvases(modal);
        bindClickSE(modal);
      }
    }, 60);
  }

  if (typeof MutationObserver !== "undefined" && document.body) {
    var obs = new MutationObserver(function () {
      if (document.getElementById("v17-megahub-modal")) scheduleEnhance();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  SL.V18RetroFX = {
    _v: 1,
    playSE: playChipSE,
    enhance: scheduleEnhance,
    setScanlines: function (v) { _scanlines = !!v; scheduleEnhance(); }
  };

  // Phase 26: 大型ゲーム館ボタンの重複を自動で1つへ統合
  function dedupeMegaHubButtons() {
    var scopes = [document.querySelector(".topbar-controls"), document.getElementById("title-screen")];
    for (var s = 0; s < scopes.length; s++) {
      var sc = scopes[s];
      if (!sc) continue;
      var btns = sc.querySelectorAll("button");
      var found = 0;
      for (var i = 0; i < btns.length; i++) {
        var txt = (btns[i].textContent || "");
        if (/大型ゲーム/.test(txt)) {
          found++;
          if (found > 1) btns[i].style.display = "none";
        }
      }
    }
  }
  setTimeout(dedupeMegaHubButtons, 200); setTimeout(dedupeMegaHubButtons, 900); setTimeout(dedupeMegaHubButtons, 2000);
})();
