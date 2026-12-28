/* v16_event_fx.js - Unified Event Visual & Audio Actions (Sleep/Revive/Save/Chest/Defeat/Warp) */
(function () {
  "use strict";
  var SL = window.SL = window.SL || {};
  if (SL.EventFX && SL.EventFX._ver >= 1) return;

  var styleInjected = false;
  var busySleep = false;

  function ensureStyle() {
    if (styleInjected || typeof document === "undefined" || !document.head) return;
    styleInjected = true;
    var st = document.createElement("style");
    st.id = "v16-event-fx-style";
    st.textContent = [
      "#v16-efx-curtain{position:fixed;inset:0;z-index:9950;pointer-events:none;opacity:0;transition:opacity 0.55s ease;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(circle at 50% 42%,#1e1b4b 0%,#020617 72%,#000 100%);}",
      "#v16-efx-curtain.active{pointer-events:auto;opacity:1;}",
      "#v16-efx-curtain.defeat-mode{background:radial-gradient(circle at 50% 45%,#450a0a 0%,#0f0409 65%,#000 100%);}",
      "#v16-efx-icon{font-size:48px;filter:drop-shadow(0 0 18px rgba(253,224,71,0.75));animation:v16EfxFloat 1.5s ease-in-out infinite;}",
      "#v16-efx-label{font-size:clamp(15px,2.2vw,20px);font-weight:800;color:#fef3c7;letter-spacing:0.08em;text-shadow:0 2px 14px rgba(0,0,0,0.9);padding:0 16px;text-align:center;}",
      "#v16-efx-flash{position:fixed;inset:0;z-index:9945;pointer-events:none;opacity:0;}",
      "#v16-efx-flash.revive{background:radial-gradient(circle at 50% 50%,rgba(255,255,240,0.95) 0%,rgba(253,224,71,0.72) 32%,rgba(56,189,248,0.38) 65%,rgba(15,23,42,0) 100%);animation:v16EfxRevive 1.15s ease-out forwards;}",
      "#v16-efx-flash.heal{background:radial-gradient(circle at 50% 50%,rgba(187,247,208,0.82) 0%,rgba(52,211,153,0.42) 48%,rgba(15,23,42,0) 100%);animation:v16EfxPulse 0.72s ease-out forwards;}",
      "#v16-efx-flash.chest{background:radial-gradient(circle at 50% 48%,rgba(254,240,138,0.86) 0%,rgba(251,191,36,0.36) 46%,rgba(0,0,0,0) 100%);animation:v16EfxPulse 0.65s ease-out forwards;}",
      "#v16-efx-flash.save{background:radial-gradient(circle at 50% 48%,rgba(186,230,253,0.78) 0%,rgba(56,189,248,0.32) 50%,rgba(0,0,0,0) 100%);animation:v16EfxPulse 0.7s ease-out forwards;}",
      "#v16-efx-flash.zoom{background:radial-gradient(circle at 50% 50%,rgba(224,242,254,0.9) 0%,rgba(129,140,248,0.48) 52%,rgba(15,23,42,0) 100%);animation:v16EfxPulse 0.55s ease-out forwards;}",
      "#v16-efx-banner{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);z-index:9955;pointer-events:none;padding:10px 22px;border-radius:999px;border:2px solid #fde047;background:rgba(15,23,42,0.92);color:#fef08a;font-size:clamp(14px,2vw,18px);font-weight:900;letter-spacing:0.05em;box-shadow:0 0 28px rgba(250,204,21,0.55);opacity:0;transition:opacity 0.25s ease;max-width:92vw;text-align:center;white-space:normal;}",
      "#v16-efx-banner.show{opacity:1;}",
      "@keyframes v16EfxFloat{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-6px) scale(1.06);}}",
      "@keyframes v16EfxRevive{0%{opacity:0;transform:scale(0.65);}24%{opacity:1;transform:scale(1.04);}70%{opacity:0.75;transform:scale(1.08);}100%{opacity:0;transform:scale(1.16);}}",
      "@keyframes v16EfxPulse{0%{opacity:0;}22%{opacity:0.95;}100%{opacity:0;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureLayer(id) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyle();
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      document.body.appendChild(el);
    }
    return el;
  }

  function playAudio(seName) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(seName);
    } catch (_) { void _; }
  }

  function duckBgm(duck) {
    try {
      if (SL.Audio && typeof SL.Audio.setBGMVolume === "function") {
        SL.Audio.setBGMVolume(duck ? 0.18 : 1.0);
      }
    } catch (_) { void _; }
  }

  function showBanner(text, ms) {
    if (!text) return;
    var bn = ensureLayer("v16-efx-banner");
    if (!bn) return;
    bn.textContent = text;
    bn.classList.add("show");
    clearTimeout(bn._tm);
    bn._tm = setTimeout(function () { bn.classList.remove("show"); }, ms || 1350);
  }

  function triggerFlash(kind, seName, bannerText) {
    if (seName) playAudio(seName);
    if (bannerText) showBanner(bannerText, 1250);
    var fl = ensureLayer("v16-efx-flash");
    if (!fl) return;
    fl.className = "";
    try { void fl.offsetWidth; } catch (_) { void _; }
    fl.className = kind;
    clearTimeout(fl._tm);
    fl._tm = setTimeout(function () { fl.className = ""; }, 1250);
  }

  function playSleep(opts, onMiddle, onDone) {
    var o = opts || {};
    var label = o.label || "🌙 ぐっすり 休んでいる……";
    var icon = o.icon || "🌙✨";
    if (typeof document === "undefined" || !document.body) {
      playAudio("inn");
      if (typeof onMiddle === "function") onMiddle();
      if (typeof onDone === "function") onDone();
      return;
    }
    if (busySleep) {
      if (typeof onMiddle === "function") onMiddle();
      if (typeof onDone === "function") onDone();
      return;
    }
    busySleep = true;
    var cur = ensureLayer("v16-efx-curtain");
    cur.className = "";
    while (cur.firstChild) cur.removeChild(cur.firstChild);
    var _si = document.createElement("div"); _si.id = "v16-efx-icon"; _si.textContent = String(icon || "");
    var _sl = document.createElement("div"); _sl.id = "v16-efx-label"; _sl.textContent = String(label || "");
    cur.appendChild(_si); cur.appendChild(_sl);
    duckBgm(true);
    setTimeout(function () {
      cur.classList.add("active");
      playAudio("inn");
    }, 20);
    setTimeout(function () {
      try { if (typeof onMiddle === "function") onMiddle(); } catch (_) { void _; }
      var lb = document.getElementById("v16-efx-label");
      var ic = document.getElementById("v16-efx-icon");
      if (ic) ic.textContent = "🌅✨";
      if (lb) lb.textContent = o.wakeLabel || "🌅 朝が来た！ 体が軽くなった！";
    }, 1050);
    setTimeout(function () {
      cur.classList.remove("active");
      duckBgm(false);
    }, 1780);
    setTimeout(function () {
      busySleep = false;
      try { if (typeof onDone === "function") onDone(); } catch (_) { void _; }
    }, 2280);
  }

  function playRevive(opts, onDone) {
    var o = opts || {};
    var text = o.label || (o.name ? ("✨ " + o.name + " に いのちの光が もどった！") : "✨ いのちの星光が 降り注いだ！");
    triggerFlash("revive", "revive", text);
    if (typeof onDone === "function") {
      setTimeout(function () { try { onDone(); } catch (_) { void _; } }, o.delay || 720);
    }
  }

  function playDefeatFade(opts, onDone) {
    var o = opts || {};
    playAudio("defeat");
    if (typeof document === "undefined" || !document.body) {
      if (typeof onDone === "function") onDone();
      return;
    }
    var cur = ensureLayer("v16-efx-curtain");
    cur.className = "defeat-mode";
    while (cur.firstChild) cur.removeChild(cur.firstChild);
    var _di = document.createElement("div"); _di.id = "v16-efx-icon"; _di.textContent = "💫";
    var _dl = document.createElement("div"); _dl.id = "v16-efx-label"; _dl.textContent = String(o.label || "目の前が まっ暗になった……");
    cur.appendChild(_di); cur.appendChild(_dl);
    setTimeout(function () { cur.classList.add("active"); }, 20);
    setTimeout(function () { cur.classList.remove("active"); }, 1150);
    setTimeout(function () {
      cur.className = "";
      if (typeof onDone === "function") { try { onDone(); } catch (_) { void _; } }
    }, 1600);
  }

  SL.EventFX = {
    _ver: 1,
    playSleep: playSleep,
    playRevive: playRevive,
    playHealFlash: function (label) { triggerFlash("heal", "heal", label || ""); },
    playChestFlash: function (label) { triggerFlash("chest", null, label || ""); },
    playSaveFlash: function (label) { triggerFlash("save", "save", label || "💾 まなびの記録を 刻んだ！"); },
    playZoomFlash: function () { triggerFlash("zoom", null, ""); },
    playDefeatFade: playDefeatFade
  };
})();
