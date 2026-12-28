/* V14_SHARED_AC_HELPER_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (typeof SL._getSharedAudioCtx === "function" && SL._sharedACVer >= 1) return;
  SL._sharedACVer = 1;
  var unlockInstalled = false;

  function unlockSharedAC() {
    var ac = SL._sharedAudioCtx;
    if (!ac || ac.state === "closed") return;
    try {
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        var p = ac.resume();
        if (p && typeof p.catch === "function") p.catch(function (e) { void e; });
      }
      if (!ac._slSilentPrimed && typeof ac.createBuffer === "function" && typeof ac.createBufferSource === "function") {
        ac._slSilentPrimed = true;
        var buf = ac.createBuffer(1, 1, 22050);
        var src = ac.createBufferSource();
        src.buffer = buf;
        src.connect(ac.destination);
        src.start(0);
      }
    } catch (e) { void e; }
  }

  function installUnlock() {
    if (unlockInstalled) return;
    unlockInstalled = true;
    var evs = ["pointerdown", "touchstart", "mousedown", "keydown", "click"];
    for (var i = 0; i < evs.length; i++) {
      try { window.addEventListener(evs[i], unlockSharedAC, { capture: true, passive: true }); }
      catch (_) { try { window.addEventListener(evs[i], unlockSharedAC, true); } catch (e) { void e; } }
    }
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) unlockSharedAC();
      });
    }
  }

  SL._getSharedAudioCtx = function () {
    installUnlock();
    var ac = SL._sharedAudioCtx;
    if (ac && ac.state !== "closed") {
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        try { var r = ac.resume(); if (r && typeof r.catch === "function") r.catch(function (e) { void e; }); } catch (e) { void e; }
      }
      return ac;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ac = new AC();
      SL._sharedAudioCtx = ac;
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        var r2 = ac.resume(); if (r2 && typeof r2.catch === "function") r2.catch(function (e) { void e; });
      }
    } catch (_) {
      return null;
    }
    return ac;
  };
  SL._unlockSharedAudioCtx = unlockSharedAC;
})();
/* V14_SHARED_AC_HELPER_END */
// v12 Critical Hit & Attribute/Power-Scaled Spell FX (Audio + Canvas Overlay)
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12SpellCritFxLoaded) return;
  window.SL._v12SpellCritFxLoaded = true;

  // 全25種じゅもん・とくぎの属性＆威力段階(Lv.1〜4)マップ
  var SKILL_MAP = {
    "ひばな":           { elem:"fire",     lv:1, all:false },
    "でんりゅう":       { elem:"thunder",  lv:2, all:false },
    "ほしづち":         { elem:"thunder",  lv:3, all:false },
    "星雷の極み":       { elem:"thunder",  lv:4, all:false },
    "せんこう":         { elem:"flash",    lv:2, all:false },
    "いろどり閃光":     { elem:"prism",    lv:2, all:false },
    "星渡りの極光":     { elem:"prism",    lv:4, all:false },
    "統合の光":         { elem:"nova",     lv:3, all:false },
    "アストラルノヴァ": { elem:"nova",     lv:4, all:false },
    "ことだま":         { elem:"sonic",    lv:1, all:false },
    "スピーチ波":       { elem:"sonic",    lv:2, all:false },
    "わりあい斬り":     { elem:"slash",    lv:1, all:false },
    "アルゴリズム斬り": { elem:"slash",    lv:3, all:false },
    "ちけい砕き":       { elem:"earth",    lv:2, all:false },
    "れんぞくキック":   { elem:"combo",    lv:2, all:false },
    "いやし":           { elem:"heal",     lv:1, all:false },
    "大いやし":         { elem:"heal",     lv:2, all:false },
    "いやしの調べ":     { elem:"heal",     lv:2, all:true  },
    "えいよう満点":     { elem:"heal",     lv:3, all:true  },
    "全体いやし":       { elem:"heal",     lv:3, all:true  },
    "完全いやし":       { elem:"heal",     lv:4, all:true  },
    "めざめの光":       { elem:"revive",   lv:2, all:false },
    "星海の祈り":       { elem:"revive",   lv:4, all:true  },
    "ちからアップ":     { elem:"buff_atk", lv:2, all:true  },
    "まもりアップ":     { elem:"buff_def", lv:2, all:true  }
  };

  function clampLv(v) { return Math.max(1, Math.min(4, Math.round(v || 1))); }

  function lvFromPower(power, mult, dmg) {
    if (power >= 100) return 4;
    if (power >= 50) return 3;
    if (power >= 27) return 2;
    if (mult >= 1.9) return 3;
    if (mult >= 1.72) return 2;
    if (dmg >= 140) return 4;
    if (dmg >= 75) return 3;
    if (dmg >= 35) return 2;
    return 1;
  }

  function classifySkill(name, opts) {
    opts = opts || {};
    var n = String(name || "");
    if (SKILL_MAP[n]) {
      var base = SKILL_MAP[n];
      return { elem: base.elem, lv: clampLv(opts.lv || base.lv), all: (opts.all !== undefined) ? !!opts.all : base.all };
    }
    var lv = clampLv(opts.lv || lvFromPower(opts.power || 0, opts.mult || 0, opts.dmg || 0));
    var all = !!opts.all || /全体|全員|嵐|波動|ブレス|調べ|満点|祈り/.test(n);
    var elem = "flash";
    if (/蘇生|めざめ|いのち|祈り|復活/.test(n)) elem = "revive";
    else if (/いやし|回復|えいよう|泉|ヒール|キュア/.test(n)) elem = "heal";
    else if (/ちから|攻撃|バイキ|鼓舞|気合/.test(n)) elem = "buff_atk";
    else if (/まもり|守備|防御|バリア|シールド/.test(n)) elem = "buff_def";
    else if (/炎|火|ひばな|業火|ブレス|灼熱|マグマ|フレイム|メラ/.test(n)) elem = "fire";
    else if (/雷|電|でんりゅう|ほしづち|サンダー|ボルト|稲妻/.test(n)) elem = "thunder";
    else if (/ノヴァ|極大|統合|オメガ|虚無|分断|崩壊|星海|メテオ|闇の波動/.test(n)) elem = "nova";
    else if (/虹|いろどり|極光|オーロラ|プリズム/.test(n)) elem = "prism";
    else if (/音|声|ことだま|スピーチ|咆哮|叫び|波|歌/.test(n)) elem = "sonic";
    else if (/斬|切り|剣|爪|牙|刃|スラッシュ/.test(n)) elem = "slash";
    else if (/大地|ちけい|岩|地震|砕き|踏み|プレス/.test(n)) elem = "earth";
    else if (/連|キック|乱打|ラッシュ|コンボ/.test(n)) elem = "combo";
    else if (/閃光|光|フラッシュ|レーザー|ビーム|まぶしい/.test(n)) elem = "flash";
    else if (opts.kind === "phys") elem = "slash";
    return { elem: elem, lv: lv, all: all };
  }

  // ---- Web Audio Synth ----
  var ac = null, outBus = null, nBuf = null;
  function isOn() {
    var A = window.SL.Audio;
    return !A || !A.isEnabled || !!A.isEnabled();
  }
  function getVol() {
    var A = window.SL.Audio;
    var v = (A && A.getVolume) ? Number(A.getVolume()) : 0.88;
    return isNaN(v) ? 0.88 : Math.max(0.05, Math.min(1.2, v));
  }
  function ensureAC() {
    if (!isOn()) return null;
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = ((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new AC());
      var comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12; comp.ratio.value = 5;
      outBus = ac.createGain();
      outBus.gain.value = getVol() * 1.15;
      outBus.connect(comp); comp.connect(ac.destination);
      var len = Math.floor(ac.sampleRate * 1.6);
      nBuf = ac.createBuffer(1, len, ac.sampleRate);
      var d = nBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (outBus) outBus.gain.setTargetAtTime(getVol() * 1.15, ac.currentTime, 0.015);
    if (ac.state === "suspended") ac.resume().catch(function (e) { void e; });
    return ac;
  }
  function tone(f0, f1, dur, type, vol, delay, lp) {
    if (!ac || ac.state !== "running") return;
    var t0 = ac.currentTime + (delay || 0), d = Math.max(0.025, dur || 0.14);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol || 0.18), t0 + Math.min(0.012, d * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    if (lp) {
      var fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.setValueAtTime(lp, t0);
      o.connect(fl); fl.connect(g);
    } else { o.connect(g); }
    g.connect(outBus); o.start(t0); o.stop(t0 + d + 0.02);
  }
  function nz(dur, fType, f0, f1, vol, delay, q) {
    if (!ac || ac.state !== "running" || !nBuf) return;
    var t0 = ac.currentTime + (delay || 0), d = Math.max(0.03, dur || 0.18);
    var s = ac.createBufferSource(); s.buffer = nBuf;
    var fl = ac.createBiquadFilter(), g = ac.createGain();
    fl.type = fType || "bandpass"; fl.Q.value = q || 1.2;
    fl.frequency.setValueAtTime(Math.max(40, f0 || 1200), t0);
    if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol || 0.2), t0 + Math.min(0.015, d * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(fl); fl.connect(g); g.connect(outBus);
    s.start(t0); s.stop(t0 + d + 0.02);
  }

  // 会心の一撃専用SE: 3連閃光チャイム + シンバル + 二重重低音衝撃音
  function playCritSE() {
    if (!ensureAC()) return;
    try {
      // 1. 3連閃光チャイム (E6 -> B6 -> E7)
      [[1318.5,0.00],[1975.5,0.045],[2637.0,0.09]].forEach(function(p, i) {
        tone(p[0], p[0]*1.01, 0.26 + i*0.07, "sine", 0.28, p[1]);
        tone(p[0]*2, p[0]*2, 0.16, "triangle", 0.12, p[1]);
      });
      // 2. シンバル＆金属クラッシュ
      nz(0.52, "highpass", 4400, 7200, 0.34, 0.025, 0.7);
      tone(3520, 3410, 0.32, "square", 0.055, 0.03, 6000);
      tone(4698, 4520, 0.36, "triangle", 0.06, 0.035);
      // 3. 二重重低音衝撃音 + クラック
      tone(195, 34, 0.24, "sine", 0.56, 0.015);
      tone(140, 32, 0.20, "triangle", 0.38, 0.015, 420);
      nz(0.11, "bandpass", 1800, 520, 0.38, 0.015, 1.4);
      tone(155, 27, 0.34, "sine", 0.60, 0.085);
      tone(110, 26, 0.28, "sawtooth", 0.26, 0.085, 300);
    } catch (e) { void e; }
  }

  // 属性別・威力連動SE (Lv.1〜4)
  function playSpellSE(elem, lv, incoming) {
    if (!ensureAC()) return;
    lv = clampLv(lv);
    var p = 0.72 + lv * 0.14; // 音圧スケール
    var durS = 0.78 + lv * 0.22; // 持続スケール
    var pitch = incoming ? 0.88 : 1.0;
    try {
      var i;
      if (elem === "fire") {
        nz(0.42 * durS, "bandpass", 340, 1450 + lv*320, 0.32*p, 0.0, 0.9);
        nz(0.48 * durS, "lowpass", 1100 + lv*260, 180, 0.28*p, 0.10, 0.8);
        tone(150*pitch, 42, 0.34*durS, "sawtooth", 0.22*p, 0.04, 480);
        for (i = 0; i < 2 + lv*2; i++) nz(0.045, "highpass", 2600 + i*350, 4200, 0.13*p, 0.05 + i*0.055, 2.2);
      } else if (elem === "thunder") {
        for (i = 0; i < lv + 1; i++) {
          var d = i * 0.075;
          nz(0.14, "highpass", 3200, 1200, 0.30*p, d, 0.9);
          tone((1700 - i*180)*pitch, 210, 0.14, "sawtooth", 0.20*p, d, 4200);
          tone(980*pitch, 120, 0.12, "square", 0.12*p, d + 0.015, 2600);
        }
        nz(0.46 * durS, "lowpass", 420 + lv*80, 75, 0.38*p, 0.08, 0.9);
        tone(125, 28, 0.42*durS, "sine", 0.42*p, 0.06);
      } else if (elem === "flash") {
        tone(880*pitch, 2640*pitch, 0.26*durS, "sine", 0.24*p, 0.0);
        tone(1320*pitch, 3520*pitch, 0.30*durS, "triangle", 0.18*p, 0.04);
        nz(0.28*durS, "highpass", 3800, 7800, 0.18*p, 0.02, 1.0);
        if (lv >= 3) tone(1760*pitch, 1760*pitch, 0.38, "sine", 0.20*p, 0.12);
      } else if (elem === "prism") {
        var pn = [523,659,784,988,1175,1480,1760,2093];
        var cnt = Math.min(pn.length, 3 + lv);
        for (i = 0; i < cnt; i++) {
          var f = pn[i] * pitch;
          tone(f, f*1.02, 0.34*durS, "sine", 0.18*p, i*0.042);
          tone(f*2, f*2, 0.22*durS, "triangle", 0.09*p, i*0.042 + 0.01);
        }
        nz(0.38*durS, "highpass", 4200, 8200, 0.16*p, 0.08, 1.1);
        if (lv >= 4) tone(130, 40, 0.45, "sine", 0.36*p, 0.16);
      } else if (elem === "nova") {
        tone(160*pitch, 620*pitch, 0.22, "sawtooth", 0.20*p, 0.0, 1400);
        [261.6,392,523.2,784,1046.5].slice(0, 2 + lv).forEach(function(nf, idx) {
          tone(nf*pitch, nf*pitch*0.97, 0.62*durS, idx < 2 ? "sawtooth" : "triangle", 0.16*p, 0.16, 3400);
        });
        nz(0.68*durS, "bandpass", 1900, 260, 0.38*p, 0.15, 0.7);
        tone(165, 24, 0.66*durS, "sine", 0.54*p, 0.16);
        if (lv >= 4) nz(0.55, "highpass", 4200, 6800, 0.26*p, 0.20, 0.8);
      } else if (elem === "sonic") {
        for (i = 0; i < 2 + lv; i++) {
          tone((420 + i*120)*pitch, (960 + i*190)*pitch, 0.18*durS, "sine", 0.20*p, i*0.065);
          tone((310 + i*90)*pitch, (210 + i*40)*pitch, 0.16*durS, "triangle", 0.13*p, i*0.065 + 0.01);
        }
        nz(0.28*durS, "bandpass", 1500, 2800, 0.16*p, 0.02, 3.0);
      } else if (elem === "slash") {
        for (i = 0; i < Math.min(3, lv); i++) {
          var sd = i * 0.085;
          nz(0.14, "highpass", 4800, 1100, 0.28*p, sd, 1.3);
          tone(1650*pitch, 320, 0.11, "sawtooth", 0.18*p, sd, 3200);
          tone(240, 52, 0.12, "sine", 0.28*p, sd + 0.03);
        }
      } else if (elem === "earth") {
        for (i = 0; i < 1 + Math.ceil(lv/2); i++) {
          tone(120, 26, 0.28*durS, "sine", 0.48*p, i*0.11);
          nz(0.32*durS, "lowpass", 680 + lv*120, 90, 0.34*p, i*0.11, 0.9);
        }
      } else if (elem === "combo") {
        var hits = 2 + lv;
        for (i = 0; i < hits; i++) {
          var cd = i * 0.068;
          var fin = (i === hits - 1);
          tone(fin ? 220 : 185, fin ? 36 : 55, fin ? 0.20 : 0.09, "sine", (fin ? 0.44 : 0.30)*p, cd);
          nz(0.06, "bandpass", fin ? 2200 : 1500, 600, (fin ? 0.28 : 0.18)*p, cd, 1.5);
        }
      } else if (elem === "heal") {
        var hn = [523,659,784,1047,1319,1568].slice(0, 2 + lv);
        hn.forEach(function(f, idx) {
          tone(f, f, 0.36*durS, "sine", 0.19*p, idx*0.06);
          tone(f*2, f*2, 0.22, "triangle", 0.06*p, idx*0.06);
        });
      } else if (elem === "revive") {
        var rn = [392,523,659,784,1047,1319,1568,2093].slice(0, 4 + lv);
        rn.forEach(function(f, idx) {
          tone(f, f, 0.55*durS, "sine", 0.18*p, idx*0.055);
          tone(f, f, 0.50*durS, "triangle", 0.08*p, idx*0.055);
        });
        tone(261.6, 261.6, 0.72*durS, "triangle", 0.18*p, 0.20);
      } else if (elem === "buff_atk") {
        [330,440,554,659,880].forEach(function(f, idx) {
          tone(f, f*1.01, 0.24 + idx*0.04, "sawtooth", 0.15*p, idx*0.05, 2200);
        });
      } else if (elem === "buff_def") {
        [294,440,587,880].forEach(function(f, idx) {
          tone(f, f, 0.32, "triangle", 0.20*p, idx*0.055);
          tone(f*2, f*2, 0.18, "sine", 0.08*p, idx*0.055);
        });
      }
    } catch (e) { void e; }
  }

  // ---- Canvas Visual Overlay ----
  var cv = null, g = null, anims = [], rafId = null;
  var shakeMag = 0, shakeEnd = 0, shakeEl = null;

  function ensureCanvas() {
    if (cv && cv.parentNode) return cv;
    cv = document.createElement("canvas");
    cv.id = "v12-fx-canvas";
    cv.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;";
    document.body.appendChild(cv);
    g = cv.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return cv;
  }
  function resizeCanvas() {
    if (!cv) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    cv.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (g) g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function getBattleContainer() {
    return document.querySelector("#battle-screen, #battle-overlay, .battle-overlay.open, .battle-screen") || document.body;
  }
  function shake(mag, ms) {
    var now = performance.now();
    shakeMag = Math.max(shakeMag, mag || 6);
    shakeEnd = Math.max(shakeEnd, now + (ms || 240));
    shakeEl = getBattleContainer();
    kickRaf();
  }
  function rectCenter(el) {
    var r = el.getBoundingClientRect();
    if (!r || r.width < 4 || r.height < 4) return null;
    return { x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height };
  }
  function getEnemyPoint() {
    var sels = ["#enemy-canvas","#battle-enemy-canvas",".enemy-canvas","#battle-screen canvas","#battle-overlay canvas"];
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (el) { var c = rectCenter(el); if (c) return c; }
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.34, w: 120, h: 120 };
  }
  function getPartyPoints(opts) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(".battle-party-row .bp-card, .bp-card"));
    var pts = [];
    if (opts && opts.all) {
      cards.forEach(function(el) {
        if (el.style.opacity !== "0.25") { var c = rectCenter(el); if (c) pts.push(c); }
      });
    } else if (opts && typeof opts.targetIdx === "number" && cards[opts.targetIdx]) {
      var c0 = rectCenter(cards[opts.targetIdx]); if (c0) pts.push(c0);
    } else if (opts && opts.target && opts.target.name) {
      var tn = String(opts.target.name);
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].textContent.indexOf(tn) !== -1) {
          var cm = rectCenter(cards[i]); if (cm) { pts.push(cm); break; }
        }
      }
    }
    if (!pts.length && cards.length) {
      var cf = rectCenter(cards[0]); if (cf) pts.push(cf);
    }
    if (!pts.length) pts.push({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.14, w: 110, h: 56 });
    return pts;
  }

  function showPopup(text, pt, color1, color2) {
    var div = document.createElement("div");
    div.textContent = text;
    div.style.cssText = [
      "position:fixed;pointer-events:none;z-index:100000;font-weight:900;letter-spacing:0.06em;",
      "left:" + Math.round(pt.x) + "px;top:" + Math.round(pt.y - Math.max(26, pt.h*0.35)) + "px;",
      "transform:translate(-50%,-50%) scale(0.4);font-size:32px;white-space:nowrap;",
      "color:" + (color1 || "#fff7cc") + ";",
      "text-shadow:0 0 12px " + (color2 || "#f59e0b") + ",0 3px 0 #7c2d12,0 -2px 0 #ffffff;",
      "transition:transform 0.18s cubic-bezier(.18,1.5,.4,1),opacity 0.28s ease;"
    ].join("");
    document.body.appendChild(div);
    requestAnimationFrame(function() { div.style.transform = "translate(-50%,-68%) scale(1.18)"; });
    setTimeout(function() { div.style.opacity = "0"; div.style.transform = "translate(-50%,-115%) scale(1.0)"; }, 520);
    setTimeout(function() { if (div.parentNode) div.parentNode.removeChild(div); }, 860);
  }

  function spawnBolt(x, y, h, spread) {
    var pts = [{ x: x + (Math.random()-0.5)*spread, y: Math.max(0, y - h) }];
    var segs = 7;
    for (var i = 1; i < segs; i++) {
      pts.push({ x: x + (Math.random()-0.5)*spread, y: pts[0].y + (y - pts[0].y) * (i/segs) });
    }
    pts.push({ x: x + (Math.random()-0.5)*14, y: y + 10 });
    return pts;
  }

  function addParts(x, y, count, cols, spd, grav, size, life) {
    var arr = [];
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var v = spd * (0.35 + Math.random() * 0.85);
      arr.push({
        x: x, y: y, vx: Math.cos(a)*v, vy: Math.sin(a)*v - (grav < 0 ? 40 : 0),
        g: grav || 0, r: size * (0.55 + Math.random()*0.8),
        c: cols[i % cols.length], life: life * (0.65 + Math.random()*0.45)
      });
    }
    return arr;
  }

  function pushSpellAnim(elem, lv, pt, scale) {
    ensureCanvas();
    var now = performance.now();
    var sc = (scale || 1) * (0.78 + lv * 0.22);
    var dur = (elem === "nova" ? 760 : elem === "revive" ? 720 : 480) + lv * 95;
    var pCount = Math.round((10 + lv * 10) * (scale || 1));
    var obj = { elem: elem, lv: lv, x: pt.x, y: pt.y, sc: sc, t0: now, dur: dur, bolts: [], parts: [] };
    if (elem === "fire") {
      obj.parts = addParts(pt.x, pt.y + 10, pCount + 6, ["#fff7cc","#fde047","#fb923c","#ef4444","#dc2626"], 130*sc, -180, 7*sc, dur);
    } else if (elem === "thunder") {
      for (var b = 0; b < lv + 1; b++) obj.bolts.push(spawnBolt(pt.x + (b - lv/2)*22*sc, pt.y, 260*sc, 38*sc));
      obj.parts = addParts(pt.x, pt.y, pCount, ["#ffffff","#fef08a","#60a5fa","#facc15"], 190*sc, 40, 4*sc, dur*0.8);
    } else if (elem === "flash") {
      obj.parts = addParts(pt.x, pt.y, pCount, ["#ffffff","#fef9c3","#fde047","#bae6fd"], 170*sc, 0, 5*sc, dur*0.85);
    } else if (elem === "prism") {
      obj.parts = addParts(pt.x, pt.y, pCount + 10, ["#ff595e","#ffca3a","#8ac926","#1982c4","#6a4c93","#ffffff"], 185*sc, -30, 5.5*sc, dur);
    } else if (elem === "nova") {
      obj.parts = addParts(pt.x, pt.y, pCount + 18, ["#ffffff","#e0f2fe","#a5f3fc","#fde047","#c084fc"], 240*sc, 0, 6.5*sc, dur);
    } else if (elem === "sonic") {
      obj.parts = addParts(pt.x, pt.y, Math.max(8, pCount-4), ["#e0f2fe","#38bdf8","#818cf8","#ffffff"], 140*sc, 0, 3.5*sc, dur*0.85);
    } else if (elem === "slash") {
      obj.parts = addParts(pt.x, pt.y, pCount, ["#ffffff","#bae6fd","#f87171","#fde047"], 180*sc, 90, 4*sc, dur*0.7);
    } else if (elem === "earth") {
      obj.parts = addParts(pt.x, pt.y + 14, pCount + 6, ["#d6d3d1","#a8a29e","#78716c","#b45309","#f59e0b"], 170*sc, 320, 6.5*sc, dur);
    } else if (elem === "combo") {
      obj.parts = addParts(pt.x, pt.y, pCount, ["#ffffff","#fde047","#fb923c","#f87171"], 165*sc, 60, 4.5*sc, dur*0.8);
    } else if (elem === "heal") {
      obj.parts = addParts(pt.x, pt.y + 12, pCount, ["#ffffff","#bbf7d0","#4ade80","#86efac","#fef08a"], 70*sc, -140, 4.5*sc, dur);
    } else if (elem === "revive") {
      obj.parts = addParts(pt.x, pt.y + 16, pCount + 12, ["#ffffff","#fef9c3","#fde047","#bae6fd","#f5d0fe"], 95*sc, -190, 5.5*sc, dur);
    } else if (elem === "buff_atk") {
      obj.parts = addParts(pt.x, pt.y + 10, pCount, ["#fecaca","#f87171","#fb923c","#fde047"], 80*sc, -150, 4.5*sc, dur);
    } else if (elem === "buff_def") {
      obj.parts = addParts(pt.x, pt.y, pCount, ["#bae6fd","#38bdf8","#60a5fa","#ffffff"], 75*sc, -80, 4.5*sc, dur);
    } else if (elem === "crit") {
      obj.dur = 520;
      obj.parts = addParts(pt.x, pt.y, 26, ["#ffffff","#fef08a","#facc15","#f59e0b"], 260, 20, 5.5, 480);
    }
    anims.push(obj);
    kickRaf();
  }

  function drawAnim(a, now) {
    var dt = (now - a.t0) / a.dur;
    if (dt >= 1) return false;
    var inv = 1 - dt;
    var x = a.x, y = a.y, sc = a.sc, lv = a.lv;
    g.save();

    if (a.elem === "crit") {
      g.globalAlpha = inv * 0.42;
      g.fillStyle = "#fffbeb";
      g.fillRect(0, 0, window.innerWidth, window.innerHeight);
      g.globalAlpha = inv;
      g.translate(x, y);
      var len = (75 + dt * 115);
      for (var k = 0; k < 2; k++) {
        g.save();
        g.rotate(k === 0 ? Math.PI * 0.25 : -Math.PI * 0.25);
        var gr = g.createLinearGradient(-len, 0, len, 0);
        gr.addColorStop(0, "rgba(250,204,21,0)");
        gr.addColorStop(0.5, "#ffffff");
        gr.addColorStop(1, "rgba(250,204,21,0)");
        g.fillStyle = gr;
        g.fillRect(-len, -10*inv, len*2, 20*inv);
        g.fillStyle = "rgba(251,191,36,0.75)";
        g.fillRect(-len*1.15, -4*inv, len*2.3, 8*inv);
        g.restore();
      }
      g.beginPath(); g.arc(0, 0, 22 + dt*80, 0, Math.PI*2);
      g.strokeStyle = "#fde047"; g.lineWidth = 6 * inv; g.stroke();
      g.restore(); g.save();
    } else if (a.elem === "fire") {
      var fr = (28 + dt * 52) * sc;
      var fg = g.createRadialGradient(x, y, 4, x, y, fr);
      fg.addColorStop(0, "rgba(255,250,205," + (0.85*inv) + ")");
      fg.addColorStop(0.45, "rgba(251,146,60," + (0.7*inv) + ")");
      fg.addColorStop(1, "rgba(220,38,38,0)");
      g.fillStyle = fg; g.beginPath(); g.arc(x, y, fr, 0, Math.PI*2); g.fill();
      if (lv >= 2) {
        g.globalAlpha = inv * 0.48;
        g.fillStyle = "#f97316";
        g.fillRect(x - 16*sc, y - 160*sc*dt, 32*sc, 160*sc*dt);
      }
    } else if (a.elem === "thunder") {
      if (dt < 0.28) {
        g.fillStyle = "rgba(254,249,195," + (0.14*lv*(1-dt/0.28)) + ")";
        g.fillRect(0, 0, window.innerWidth, window.innerHeight);
      }
      a.bolts.forEach(function(pts, idx) {
        if (dt > 0.72) return;
        g.beginPath();
        pts.forEach(function(p, i) { if (i===0) g.moveTo(p.x,p.y); else g.lineTo(p.x,p.y); });
        g.strokeStyle = idx%2===0 ? "rgba(96,165,250," + inv + ")" : "rgba(250,204,21," + inv + ")";
        g.lineWidth = (6 + lv*2) * inv; g.stroke();
        g.strokeStyle = "rgba(255,255,255," + inv + ")";
        g.lineWidth = (2.5 + lv*0.8) * inv; g.stroke();
      });
    } else if (a.elem === "flash" || a.elem === "prism") {
      var rays = (a.elem === "prism" ? 8 : 6) + lv * 2;
      var pCols = ["#ff595e","#ffca3a","#8ac926","#1982c4","#a855f7","#ffffff"];
      g.translate(x, y); g.rotate(dt * (a.elem === "prism" ? 1.4 : 0.4));
      for (var r = 0; r < rays; r++) {
        g.rotate((Math.PI*2)/rays);
        g.fillStyle = a.elem === "prism" ? pCols[r % pCols.length] : "#fef08a";
        g.globalAlpha = inv * (a.elem === "prism" ? 0.65 : 0.72);
        g.beginPath(); g.moveTo(0,0); g.lineTo(75*sc*(0.4+dt), -7*sc*inv); g.lineTo(75*sc*(0.4+dt), 7*sc*inv); g.closePath(); g.fill();
      }
      g.restore(); g.save();
    } else if (a.elem === "nova") {
      var bw = (28 + lv * 18) * sc * Math.sin(Math.min(1, dt * 1.15) * Math.PI);
      if (dt < 0.4) {
        g.fillStyle = "rgba(224,242,254," + (0.28*(1-dt/0.4)) + ")";
        g.fillRect(0, 0, window.innerWidth, window.innerHeight);
      }
      var ng = g.createLinearGradient(x - bw, 0, x + bw, 0);
      ng.addColorStop(0, "rgba(192,132,252,0)");
      ng.addColorStop(0.25, "rgba(56,189,248," + (0.78*inv) + ")");
      ng.addColorStop(0.5, "rgba(255,255,255," + (0.96*inv) + ")");
      ng.addColorStop(0.75, "rgba(250,204,21," + (0.78*inv) + ")");
      ng.addColorStop(1, "rgba(192,132,252,0)");
      g.fillStyle = ng; g.fillRect(x - bw, 0, bw*2, y + 40*sc);
      g.beginPath(); g.arc(x, y, (26 + dt*120)*sc, 0, Math.PI*2);
      g.strokeStyle = "rgba(255,255,255," + inv + ")"; g.lineWidth = (8 + lv*2)*inv; g.stroke();
    } else if (a.elem === "sonic") {
      for (var w = 0; w < 2 + lv; w++) {
        var wt = (dt - w*0.14);
        if (wt <= 0 || wt >= 1) continue;
        g.beginPath(); g.arc(x, y, (14 + wt*95)*sc, 0, Math.PI*2);
        g.strokeStyle = w%2===0 ? "rgba(56,189,248," + (1-wt) + ")" : "rgba(165,180,252," + (1-wt) + ")";
        g.lineWidth = 4*(1-wt); g.stroke();
      }
    } else if (a.elem === "slash") {
      var scnt = Math.min(3, lv);
      for (var s = 0; s < scnt; s++) {
        var st = Math.max(0, Math.min(1, (dt - s*0.14)*2.2));
        if (st <= 0) continue;
        g.save(); g.translate(x, y); g.rotate((s - (scnt-1)/2)*0.7 - 0.55);
        g.beginPath(); g.moveTo(-58*sc, 0); g.quadraticCurveTo(0, -18*sc, -58*sc + 116*sc*st, 0);
        g.strokeStyle = "rgba(255,255,255," + inv + ")"; g.lineWidth = 7*inv; g.stroke();
        g.strokeStyle = "rgba(56,189,248," + (inv*0.8) + ")"; g.lineWidth = 12*inv; g.stroke();
        g.restore();
      }
    } else if (a.elem === "earth") {
      g.beginPath(); g.ellipse(x, y + 18*sc, (30 + dt*65)*sc, (10 + dt*18)*sc, 0, 0, Math.PI*2);
      g.strokeStyle = "rgba(217,119,6," + inv + ")"; g.lineWidth = 5*inv; g.stroke();
    } else if (a.elem === "combo") {
      for (var c = 0; c < 2 + lv; c++) {
        var ct = dt - c*0.11;
        if (ct <= 0 || ct > 0.35) continue;
        var ox = Math.sin(c*2.4)*26*sc, oy = Math.cos(c*1.9)*18*sc;
        g.beginPath(); g.arc(x+ox, y+oy, (10 + ct*70)*sc, 0, Math.PI*2);
        g.strokeStyle = "rgba(253,224,71," + (1-ct/0.35) + ")"; g.lineWidth = 5; g.stroke();
      }
    } else if (a.elem === "heal" || a.elem === "revive" || a.elem === "buff_atk" || a.elem === "buff_def") {
      var col = a.elem === "heal" ? "74,222,128" : a.elem === "revive" ? "254,240,138" : a.elem === "buff_atk" ? "248,113,113" : "56,189,248";
      var pw = (a.elem === "revive" ? 36 : 26) * sc;
      g.fillStyle = "rgba(" + col + "," + (0.28*inv) + ")";
      g.fillRect(x - pw, a.elem === "revive" ? 0 : y - 90*sc, pw*2, a.elem === "revive" ? y + 25 : 115*sc);
      g.beginPath(); g.ellipse(x, y + 14 - dt*46*sc, pw*1.1, 10*sc, 0, 0, Math.PI*2);
      g.strokeStyle = "rgba(" + col + "," + inv + ")"; g.lineWidth = 3.5*inv; g.stroke();
    }

    // パーティクル描画
    var sec = (now - a.t0) / 1000;
    for (var i = 0; i < a.parts.length; i++) {
      var p = a.parts[i];
      var pd = (now - a.t0) / p.life;
      if (pd >= 1) continue;
      g.globalAlpha = 1 - pd;
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x + p.vx*sec, p.y + p.vy*sec + 0.5*p.g*sec*sec, Math.max(1, p.r*(1 - pd*0.45)), 0, Math.PI*2);
      g.fill();
    }
    g.restore();
    return true;
  }

  function tick(now) {
    if (g && cv) g.clearRect(0, 0, window.innerWidth, window.innerHeight);
    anims = anims.filter(function(a) { return drawAnim(a, now); });
    var shaking = false;
    if (shakeEl && now < shakeEnd) {
      shaking = true;
      var rem = Math.max(0, (shakeEnd - now) / 260);
      var m = shakeMag * Math.min(1, rem + 0.15);
      shakeEl.style.transform = "translate3d(" + ((Math.random()-0.5)*2*m).toFixed(1) + "px," + ((Math.random()-0.5)*2*m).toFixed(1) + "px,0)";
    } else if (shakeEl) {
      shakeEl.style.transform = "";
      shakeEl = null; shakeMag = 0;
    }
    if (anims.length || shaking) rafId = requestAnimationFrame(tick);
    else rafId = null;
  }
  function kickRaf() { if (rafId === null) rafId = requestAnimationFrame(tick); }

  // ---- Dedupe + Public API ----
  var lastKey = "", lastAt = 0;
  function dup(key) {
    var now = Date.now();
    if (key === lastKey && now - lastAt < 85) return true;
    lastKey = key; lastAt = now; return false;
  }

  function playCritFX(opts) {
    opts = opts || {};
    if (dup("crit")) return;
    if (!opts.noSe) playCritSE();
    var pt = opts.side === "party" ? getPartyPoints(opts)[0] : getEnemyPoint();
    pushSpellAnim("crit", 4, pt, 1.15);
    showPopup(opts.label || "会心!!", pt, "#fffbeb", "#f59e0b");
    shake(11, 320);
  }

  function playSpellFX(skillName, opts) {
    opts = opts || {};
    var info = classifySkill(skillName, opts);
    var side = opts.side || ((info.elem==="heal"||info.elem==="revive"||info.elem==="buff_atk"||info.elem==="buff_def") ? "party" : "enemy");
    var key = side + ":" + String(skillName||info.elem) + ":" + info.lv;
    if (dup(key)) return info;
    if (!opts.noSe) playSpellSE(info.elem, info.lv, side === "party" && !!opts.incoming);
    if (side === "party") {
      var pts = getPartyPoints({ all: info.all || opts.all, targetIdx: opts.targetIdx, target: opts.target });
      var sc = pts.length > 1 ? 0.62 : 0.72;
      pts.forEach(function(pt) { pushSpellAnim(info.elem, info.lv, pt, sc); });
      if (opts.incoming) shake(4 + info.lv * 2.5, 190 + info.lv * 55);
    } else {
      pushSpellAnim(info.elem, info.lv, getEnemyPoint(), 1.0);
      if (info.lv >= 2 || info.elem === "earth" || info.elem === "thunder" || info.elem === "nova") {
        shake(3 + info.lv * 2.4, 170 + info.lv * 60);
      }
    }
    return info;
  }

  window.SL.FX = {
    SKILL_MAP: SKILL_MAP,
    classifySkill: classifySkill,
    playCritSE: playCritSE,
    playCritFX: playCritFX,
    playSpellSE: playSpellSE,
    playSpellFX: playSpellFX,
    shake: shake
  };

  // ---- Audio Hook Integration ----
  function hookAudio() {
    var A = window.SL.Audio;
    if (!A || A._v12FxHooked) return;
    A._v12FxHooked = true;
    var origPlaySE = A.playSE ? A.playSE.bind(A) : function() {};
    var origAtk = A.playAttackSE ? A.playAttackSE.bind(A) : null;
    var origDmg = A.playDamageSE ? A.playDamageSE.bind(A) : null;
    var origUnlock = A.unlock ? A.unlock.bind(A) : function() {};

    A.unlock = function() { origUnlock(); ensureAC(); };
    A.playSE = function(name) {
      if (name === "atk_crit" || name === "crit") { playCritSE(); return; }
      return origPlaySE(name);
    };
    A.playAttackSE = function(info) {
      info = info || {};
      if (info.crit) {
        playCritFX({ side:"enemy", label: info.finish ? "会心とどめ!!" : "会心!!" });
        return;
      }
      if ((info.kind === "magic" || info.kind === "phys") && info.skill) {
        playSpellFX(info.skill, { side:"enemy", kind:info.kind, power:info.power, mult:info.mult, dmg:info.dmg });
        return;
      }
      if (info.kind === "hirameki") {
        var tLv = clampLv((info.tier || 2));
        playSpellFX(tLv >= 4 ? "アストラルノヴァ" : (tLv === 3 ? "星渡りの極光" : "いろどり閃光"), { side:"enemy", lv:tLv });
        return;
      }
      if (origAtk) return origAtk(info);
      origPlaySE("hit");
    };
    A.playDamageSE = function(info) {
      info = info || {};
      var sName = info.skill || info.spell || info.move || info.action || "";
      var isMagic = !!(info.isMagic || info.kind === "magic" || (sName && /炎|火|雷|電|光|闇|波|ノヴァ|ブレス|斬|砕|閃光|呪文|魔法|音|咆哮|ひばな|せんこう|ほしづち|でんりゅう|ことだま|極光/.test(sName)));
      if (isMagic) {
        playSpellFX(sName || "せんこう", {
          side:"party", incoming:true, target:info.target, targetIdx:info.targetIdx,
          all:!!info.all, power:info.power, dmg:info.dmg
        });
        return;
      }
      if (origDmg) return origDmg(info);
      origPlaySE("damage");
    };
  }

  ["pointerdown","touchstart","keydown"].forEach(function(ev) {
    window.addEventListener(ev, function() { if (isOn()) ensureAC(); }, { passive:true });
  });
  hookAudio();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookAudio);
  setTimeout(hookAudio, 0);
})();
