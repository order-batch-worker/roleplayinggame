// v12 Virtual Joystick: マウス＆マルチタッチ対応バーチャルジョイスティック（十字キー切替付き）
(function () {
  "use strict";
  if (window.__v12VJoyMounted) return;
  window.__v12VJoyMounted = true;

  var STYLE_KEY = "sl_v12_pad_style"; // "joy" | "dpad"
  var HIDE_KEY = "sl_v16_pad_hidden"; // "1" | "0"
  var DEADZONE = 12;
  var HYSTERESIS = 1.25;
  var CHOICE_REPEAT_DELAY = 280;
  var CHOICE_REPEAT_INTERVAL = 160;

  function readStyle() {
    try {
      return localStorage.getItem(STYLE_KEY) === "dpad" ? "dpad" : "joy";
    } catch (e) {
      return "joy";
    }
  }

  function writeStyle(val) {
    try {
      localStorage.setItem(STYLE_KEY, val);
    } catch (e) { void e; }
  }

  function injectCss() {
    if (document.getElementById("v12-vjoy-css")) return;
    var st = document.createElement("style");
    st.id = "v12-vjoy-css";
    st.textContent = [
      "#gamepad.v12-joy-mode .dpad { display: none !important; }",
      "#gamepad:not(.v12-joy-mode) .v12-joy-base { display: none !important; }",
      ".v12-joy-base {",
      "  position: relative;",
      "  width: 132px;",
      "  height: 132px;",
      "  border-radius: 50%;",
      "  background: radial-gradient(circle at 35% 30%, #24324a 0%, #0f172a 72%, #080d18 100%);",
      "  border: 2px solid #475569;",
      "  box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.7), 0 4px 12px rgba(0, 0, 0, 0.45);",
      "  touch-action: none;",
      "  user-select: none;",
      "  -webkit-user-select: none;",
      "  -webkit-touch-callout: none;",
      "  cursor: grab;",
      "  flex-shrink: 0;",
      "}",
      ".v12-joy-base.is-active {",
      "  border-color: #fde68a;",
      "  box-shadow: inset 0 0 20px rgba(37, 99, 235, 0.25), 0 0 12px rgba(253, 230, 138, 0.35);",
      "  cursor: grabbing;",
      "}",
      ".v12-joy-ring {",
      "  position: absolute;",
      "  inset: 14px;",
      "  border-radius: 50%;",
      "  border: 1px dashed rgba(148, 163, 184, 0.35);",
      "  pointer-events: none;",
      "}",
      ".v12-joy-arrow {",
      "  position: absolute;",
      "  color: rgba(226, 232, 240, 0.4);",
      "  font-size: 11px;",
      "  font-weight: 900;",
      "  line-height: 1;",
      "  pointer-events: none;",
      "  transition: color 0.08s ease, text-shadow 0.08s ease;",
      "}",
      ".v12-joy-arrow.on {",
      "  color: #fde68a;",
      "  text-shadow: 0 0 8px rgba(253, 230, 138, 0.9);",
      "}",
      ".v12-joy-arrow[data-jdir='up']    { top: 5px; left: 50%; transform: translateX(-50%); }",
      ".v12-joy-arrow[data-jdir='down']  { bottom: 5px; left: 50%; transform: translateX(-50%); }",
      ".v12-joy-arrow[data-jdir='left']  { left: 6px; top: 50%; transform: translateY(-50%); }",
      ".v12-joy-arrow[data-jdir='right'] { right: 6px; top: 50%; transform: translateY(-50%); }",
      ".v12-joy-knob {",
      "  position: absolute;",
      "  left: 50%;",
      "  top: 50%;",
      "  width: 54px;",
      "  height: 54px;",
      "  border-radius: 50%;",
      "  transform: translate(-50%, -50%);",
      "  background: radial-gradient(circle at 32% 28%, #60a5fa 0%, #2563eb 52%, #1e3a8a 100%);",
      "  border: 2.5px solid #bfdbfe;",
      "  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65), inset 0 2px 5px rgba(255, 255, 255, 0.35);",
      "  pointer-events: none;",
      "  transition: transform 0.1s ease-out;",
      "  will-change: transform;",
      "}",
      ".v12-joy-base.is-active .v12-joy-knob {",
      "  border-color: #fde68a;",
      "  transition: none;",
      "}",
      ".v12-style-btn {",
      "  background: #0f172a;",
      "  color: #cbd5e1;",
      "  border: 1px solid #475569;",
      "  border-radius: 999px;",
      "  padding: 4px 10px;",
      "  font-size: 10px;",
      "  font-weight: 700;",
      "  cursor: pointer;",
      "  white-space: nowrap;",
      "  touch-action: manipulation;",
      "}",
      ".v12-style-btn:hover { border-color: #fde68a; color: #fef08a; }",
      ".v12-style-btn:active { background: #1e293b; }",
      "@media (max-height: 520px) and (orientation: landscape) {",
      "  .v12-joy-base { width: 92px; height: 92px; }",
      "  .v12-joy-knob { width: 38px; height: 38px; }",
      "  .v12-joy-ring { inset: 10px; }",
      "  .v12-joy-arrow { font-size: 9px; }",
      "  .v12-style-btn { padding: 2px 8px; font-size: 9px; }",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function fireDirButton(btn, isDown) {
    if (!btn) return;
    if (window.PointerEvent) {
      try {
        btn.dispatchEvent(new PointerEvent(isDown ? "pointerdown" : "pointerup", {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "touch",
          isPrimary: true
        }));
        return;
      } catch (err) { void err; }
    }
    try {
      btn.dispatchEvent(new MouseEvent(isDown ? "mousedown" : "mouseup", {
        bubbles: true,
        cancelable: true
      }));
    } catch (err2) {
      var ev = document.createEvent("Event");
      ev.initEvent(isDown ? "mousedown" : "mouseup", true, true);
      btn.dispatchEvent(ev);
    }
  }

  function readHiddenPref() {
    try { return localStorage.getItem(HIDE_KEY) === "1"; } catch (_) { return false; }
  }
  function writeHiddenPref(hide) {
    try { localStorage.setItem(HIDE_KEY, hide ? "1" : "0"); } catch (_) { void _; }
  }
  function syncPadUi(gp, pb, hide, markUser) {
    if (!gp) return;
    var wantHide = !!hide;
    if (markUser) {
      gp.dataset.userToggled = "1";
      writeHiddenPref(wantHide);
    }
    gp.classList.toggle("hidden", wantHide);
    if (pb) {
      pb.textContent = wantHide ? "パッド:OFF" : "パッド:ON";
      pb.classList.toggle("active", !wantHide);
    }
    var reopen = document.getElementById("v12-pad-reopen-btn");
    if (reopen) reopen.style.display = wantHide ? "inline-flex" : "none";
    if (window.SL && typeof window.SL.syncViewport === "function") {
      try { window.SL.syncViewport(); } catch (_) { void _; }
    }
  }
  function ensureVisibleOnBoot(gp, pb) {
    if (!gp || !pb || gp.dataset.userToggled === "1") return;
    var savedHide = readHiddenPref();
    if (savedHide) { syncPadUi(gp, pb, true, true); return; }
    gp.classList.remove("hidden");
    pb.textContent = "パッド:ON";
    pb.classList.add("active");
    if (window.SL && typeof window.SL.syncViewport === "function") {
      window.SL.syncViewport();
    }
  }

  function mount() {
    var gp = document.getElementById("gamepad");
    if (!gp || gp.querySelector(".v12-joy-base")) return;
    var dpad = gp.querySelector(".dpad");
    var mid = gp.querySelector(".pad-mid");
    var pb = document.getElementById("btn-pad");
    if (!dpad) return;

    injectCss();

    var dirBtns = {
      up: dpad.querySelector("[data-dir='up']"),
      down: dpad.querySelector("[data-dir='down']"),
      left: dpad.querySelector("[data-dir='left']"),
      right: dpad.querySelector("[data-dir='right']")
    };

    var base = document.createElement("div");
    base.className = "v12-joy-base";
    base.setAttribute("role", "application");
    base.setAttribute("aria-label", "バーチャルジョイスティック");
    var ring = document.createElement("div");
    ring.className = "v12-joy-ring";
    base.appendChild(ring);
    [["up", "▲"], ["down", "▼"], ["left", "◀"], ["right", "▶"]].forEach(function (a) {
      var sp = document.createElement("span");
      sp.className = "v12-joy-arrow";
      sp.setAttribute("data-jdir", a[0]);
      sp.textContent = a[1];
      base.appendChild(sp);
    });
    var knobEl = document.createElement("div");
    knobEl.className = "v12-joy-knob";
    base.appendChild(knobEl);
    dpad.parentNode.insertBefore(base, dpad);

    var knob = base.querySelector(".v12-joy-knob");
    var arrows = {
      up: base.querySelector("[data-jdir='up']"),
      down: base.querySelector("[data-jdir='down']"),
      left: base.querySelector("[data-jdir='left']"),
      right: base.querySelector("[data-jdir='right']")
    };

    var activeDir = null;
    var activePointerId = null;
    var activeTouchId = null;
    var isMouseDragging = false;
    var repeatDelayId = null;
    var repeatIntervalId = null;

    function clearRepeat() {
      if (repeatDelayId !== null) { clearTimeout(repeatDelayId); repeatDelayId = null; }
      if (repeatIntervalId !== null) { clearInterval(repeatIntervalId); repeatIntervalId = null; }
    }

    function updateArrows(dir) {
      var list = ["up", "down", "left", "right"];
      for (var i = 0; i < list.length; i++) {
        var k = list[i];
        if (arrows[k]) arrows[k].classList.toggle("on", k === dir);
      }
    }

    function setDir(nextDir) {
      if (nextDir === activeDir) return;
      clearRepeat();
      if (activeDir) fireDirButton(dirBtns[activeDir], false);
      activeDir = nextDir;
      updateArrows(activeDir);
      if (activeDir) {
        fireDirButton(dirBtns[activeDir], true);
        if (activeDir === "up" || activeDir === "down") {
          var targetDir = activeDir;
          repeatDelayId = setTimeout(function () {
            repeatIntervalId = setInterval(function () {
              if (activeDir !== targetDir) return;
              if (window.SL && window.SL.UI && window.SL.UI.isChoice && window.SL.UI.isChoice()) {
                fireDirButton(dirBtns[targetDir], false);
                fireDirButton(dirBtns[targetDir], true);
              }
            }, CHOICE_REPEAT_INTERVAL);
          }, CHOICE_REPEAT_DELAY);
        }
      }
    }

    function resolveDir(dx, dy) {
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < DEADZONE) return null;
      var ax = Math.abs(dx);
      var ay = Math.abs(dy);
      if (activeDir === "left" || activeDir === "right") {
        if (ay > ax * HYSTERESIS) return dy > 0 ? "down" : "up";
        return dx > 0 ? "right" : "left";
      }
      if (activeDir === "up" || activeDir === "down") {
        if (ax > ay * HYSTERESIS) return dx > 0 ? "right" : "left";
        return dy > 0 ? "down" : "up";
      }
      if (ax >= ay) return dx > 0 ? "right" : "left";
      return dy > 0 ? "down" : "up";
    }

    function updateFromClientXY(clientX, clientY) {
      var rect = base.getBoundingClientRect();
      if (!rect.width) return;
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = clientX - cx;
      var dy = clientY - cy;
      var maxR = Math.max(10, (rect.width - (knob.offsetWidth || 54)) / 2);
      var dist = Math.sqrt(dx * dx + dy * dy);
      var ratio = dist > maxR ? maxR / dist : 1;
      knob.style.transform =
        "translate(calc(-50% + " + (dx * ratio).toFixed(1) + "px), calc(-50% + " + (dy * ratio).toFixed(1) + "px))";
      setDir(resolveDir(dx, dy));
    }

    function resetStick() {
      activePointerId = null;
      activeTouchId = null;
      isMouseDragging = false;
      base.classList.remove("is-active");
      if (knob) knob.style.transform = "translate(-50%, -50%)";
      setDir(null);
    }

    base.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    if (window.PointerEvent) {
      base.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (activePointerId !== null) return;
        e.preventDefault();
        activePointerId = e.pointerId;
        base.classList.add("is-active");
        try { base.setPointerCapture(e.pointerId); } catch (err) { void err; }
        updateFromClientXY(e.clientX, e.clientY);
      });
      base.addEventListener("pointermove", function (e) {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();
        updateFromClientXY(e.clientX, e.clientY);
      });
      base.addEventListener("pointerup", function (e) {
        if (e.pointerId === activePointerId) resetStick();
      });
      base.addEventListener("pointercancel", function (e) {
        if (e.pointerId === activePointerId) resetStick();
      });
      base.addEventListener("lostpointercapture", resetStick);
    } else {
      base.addEventListener("touchstart", function (e) {
        if (activeTouchId !== null || !e.changedTouches.length) return;
        e.preventDefault();
        var t = e.changedTouches[0];
        activeTouchId = t.identifier;
        base.classList.add("is-active");
        updateFromClientXY(t.clientX, t.clientY);
      }, { passive: false });
      window.addEventListener("touchmove", function (e) {
        if (activeTouchId === null) return;
        for (var i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === activeTouchId) {
            e.preventDefault();
            updateFromClientXY(e.touches[i].clientX, e.touches[i].clientY);
            break;
          }
        }
      }, { passive: false });
      var endTouch = function (e) {
        if (activeTouchId === null) return;
        for (var i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === activeTouchId) {
            resetStick();
            break;
          }
        }
      };
      window.addEventListener("touchend", endTouch);
      window.addEventListener("touchcancel", endTouch);

      base.addEventListener("mousedown", function (e) {
        if (e.button !== 0 || activeTouchId !== null) return;
        e.preventDefault();
        isMouseDragging = true;
        base.classList.add("is-active");
        updateFromClientXY(e.clientX, e.clientY);
      });
      window.addEventListener("mousemove", function (e) {
        if (!isMouseDragging) return;
        updateFromClientXY(e.clientX, e.clientY);
      });
      window.addEventListener("mouseup", function () {
        if (isMouseDragging) resetStick();
      });
    }

    var currentStyle = readStyle();
    var styleBtn = null;
    if (mid) {
      styleBtn = document.createElement("button");
      styleBtn.type = "button";
      styleBtn.id = "v12-pad-style-btn";
      styleBtn.className = "v12-style-btn";
      styleBtn.title = "バーチャルジョイスティックと十字キーを切り替え";
      mid.appendChild(styleBtn);
      styleBtn.addEventListener("click", function () {
        resetStick();
        currentStyle = currentStyle === "joy" ? "dpad" : "joy";
        writeStyle(currentStyle);
        applyStyle();
      });

      var hideBtn = document.createElement("button");
      hideBtn.type = "button";
      hideBtn.id = "v12-pad-hide-btn";
      hideBtn.className = "v12-style-btn";
      hideBtn.textContent = "🙈 隠す";
      hideBtn.title = "下の十字キー・ボタンを隠す（左下のボタンまたは上部のパッドボタンで再表示）";
      mid.appendChild(hideBtn);
      hideBtn.addEventListener("click", function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        resetStick();
        syncPadUi(gp, pb, true, true);
      });
    }

    var reopenBtn = document.getElementById("v12-pad-reopen-btn");
    if (!reopenBtn && document.body) {
      reopenBtn = document.createElement("button");
      reopenBtn.type = "button";
      reopenBtn.id = "v12-pad-reopen-btn";
      reopenBtn.textContent = "🎮 パッド表示";
      reopenBtn.title = "十字キー・スティック・A/Bボタンを表示する";
      reopenBtn.style.cssText = "position:fixed;bottom:8px;left:8px;z-index:2147481500;display:none;align-items:center;gap:4px;padding:5px 10px;border-radius:999px;border:1.5px solid #38bdf8;background:rgba(15,23,42,0.92);color:#e0f2fe;font-size:11px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.45);";
      reopenBtn.addEventListener("click", function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        syncPadUi(gp, pb, false, true);
      });
      document.body.appendChild(reopenBtn);
    }
    window.SL = window.SL || {};
    window.SL.setGamepadHidden = function (hide) { resetStick(); syncPadUi(gp, pb, !!hide, true); };

    function applyStyle() {
      var isJoy = currentStyle === "joy";
      gp.classList.toggle("v12-joy-mode", isJoy);
      if (styleBtn) styleBtn.textContent = isJoy ? "✚ 十字キー" : "🕹 スティック";
    }
    applyStyle();

    if (pb) {
      pb.addEventListener("click", function () {
        resetStick();
        setTimeout(function () {
          var isHidden = gp.classList.contains("hidden");
          syncPadUi(gp, pb, isHidden, true);
        }, 0);
      });
    }
    window.addEventListener("blur", resetStick);
    window.addEventListener("pagehide", resetStick);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) resetStick();
    });

    ensureVisibleOnBoot(gp, pb);
    setTimeout(function () { ensureVisibleOnBoot(gp, pb); }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
