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
/* V14_BGM_DUCK_DEST_HELPER_START */
(function () {
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (typeof SL._v14BgmDest === "function") return;
  SL._v14DuckRegistry = SL._v14DuckRegistry || [];
  SL._v14BgmDest = function (ctx) {
    if (!ctx || !ctx.destination) return ctx && ctx.destination;
    try {
      if (ctx._v14BgmDuckGain && ctx._v14BgmDuckGain.gain) return ctx._v14BgmDuckGain;
      if (typeof ctx.createGain === "function") {
        var g = ctx.createGain();
        var sc = (typeof SL._v14MiningDuckScale === "number" && isFinite(SL._v14MiningDuckScale) && SL._v14MiningDuckScale > 0)
          ? SL._v14MiningDuckScale : 1;
        g.gain.value = sc;
        g.connect(ctx.destination);
        ctx._v14BgmDuckGain = g;
        SL._v14DuckRegistry.push({ ctx: ctx, gain: g });
        return g;
      }
    } catch (e) { void e; }
    return ctx.destination;
  };
})();
/* V14_BGM_DUCK_DEST_HELPER_END */
// v12 Epic Symphonic Field & Continent BGM Engine (Original Copyright-Cleared)
// Upgrades "field" (field_start) and "continent" (continent_main) to a 7-part orchestral engine
// with concert-hall reverb, tuned timpani, full string pads, counter-melody, and dynamic climaxes.
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12EpicFieldBgmLoaded) return;
  window.SL._v12EpicFieldBgmLoaded = true;

  var SEMI = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
  var CH = {
    "D":    { p:["D4","Fs4","A4","D5"],   b:"D2",  f:"A2"  },
    "D/Fs": { p:["Fs4","A4","D5"],        b:"Fs2", f:"D3"  },
    "A":    { p:["E4","A4","Cs5"],        b:"A2",  f:"E2"  },
    "A/Cs": { p:["E4","A4","Cs5"],        b:"Cs3", f:"A2"  },
    "A7":   { p:["E4","G4","A4","Cs5"],   b:"A2",  f:"E2"  },
    "Bm":   { p:["D4","Fs4","B4"],        b:"B2",  f:"Fs2" },
    "Bm7":  { p:["D4","Fs4","A4","B4"],   b:"B2",  f:"Fs2" },
    "Fsm":  { p:["Cs4","Fs4","A4"],       b:"Fs2", f:"Cs3" },
    "G":    { p:["D4","G4","B4"],         b:"G2",  f:"D3"  },
    "Gm":   { p:["D4","G4","Bb4"],        b:"G2",  f:"D3"  },
    "Em":   { p:["E4","G4","B4"],         b:"E2",  f:"B2"  },
    "Em7":  { p:["D4","E4","G4","B4"],    b:"E2",  f:"B2"  },
    "Bb":   { p:["D4","F4","Bb4"],        b:"Bb2", f:"F2"  },
    "C":    { p:["E4","G4","C5"],         b:"C3",  f:"G2"  },
    "Eb":   { p:["Eb4","G4","Bb4","Eb5"], b:"Eb2", f:"Bb2" },
    "Eb/G": { p:["G4","Bb4","Eb5"],       b:"G2",  f:"Eb3" },
    "Bb/D": { p:["F4","Bb4","D5"],        b:"D3",  f:"Bb2" },
    "Bb7":  { p:["F4","Ab4","Bb4","D5"],  b:"Bb2", f:"F2"  },
    "Cm":   { p:["Eb4","G4","C5"],        b:"C3",  f:"G2"  },
    "Ab":   { p:["Eb4","Ab4","C5"],       b:"Ab2", f:"Eb2" },
    "Fm":   { p:["F4","Ab4","C5"],        b:"F2",  f:"C3"  },
    "Fm7":  { p:["Eb4","F4","Ab4","C5"],  b:"F2",  f:"C3"  },
    "F7":   { p:["F4","A4","C5","Eb5"],   b:"F2",  f:"C3"  },
    "Cb":   { p:["Eb4","Gb4","B4"],       b:"B2",  f:"Fs2" },
    "Db":   { p:["F4","Ab4","Db5"],       b:"Db3", f:"Ab2" },
    "G7":   { p:["F4","G4","B4","D5"],    b:"G2",  f:"D2"  }
  };

  function compileScore(stepMs, bars) {
    var lead = [], ctr = [], drum = [], sec = [], chord = [], barPos = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var l = b[2].trim().split(/\s+/);
      var c = b[3].trim().split(/\s+/);
      var d = b[4].trim().split(/\s+/);
      for (var s = 0; s < 8; s++) {
        chord.push(b[0]); sec.push(b[1]);
        lead.push(l[s] || "-"); ctr.push(c[s] || "-"); drum.push(d[s] || ".");
        barPos.push(s);
      }
    }
    return { stepMs: stepMs, len: lead.length, chord: chord, sec: sec, lead: lead, ctr: ctr, drum: drum, barPos: barPos };
  }

  var SCORES = {
    // 1) はじまりの大地・広野 (D Major, 32 bars, ~61s)
    field: compileScore(238, [
      ["D",    "I",  "A4 - D5 - Fs5 - A5 -",   "D4 - - - A3 - D4 -",     "D . T T D . S S"],
      ["Bb",   "I",  "Bb5 - - A5 G5 - F5 -",   "F4 - - - D4 - - -",      "D . . T T . S ."],
      ["C",    "I",  "G5 - - E5 G5 - C6 -",    "E4 - - - G4 - - -",      "D . . T T S S S"],
      ["A7",   "I",  "A5 - - - - - R A4",      "Cs4 - E4 - G4 - A4 -",   "C . T . T S T S"],
      ["D",    "A1", "D5 - - E5 Fs5 - A5 -",   "Fs4 - - - A4 - Fs4 -",   "T . . H S . H ."],
      ["A/Cs", "A1", "E5 - - D5 E5 - Cs5 -",   "E4 - - - A4 - - -",      "T . . H S . H ."],
      ["Bm",   "A1", "D5 - - Cs5 B4 - D5 -",   "B3 - - - Fs4 - - -",     "T . . H S . H ."],
      ["Fsm",  "A1", "A4 - - - - - Fs4 A4",    "Cs4 - - - Fs4 - E4 -",   "T . T H S . S ."],
      ["G",    "A1", "B4 - - Cs5 D5 - G5 -",   "G4 - - - B4 - G4 -",     "T . . H S . H ."],
      ["D/Fs", "A1", "Fs5 - - E5 D5 - A4 -",   "D4 - - - A4 - Fs4 -",    "T . . H S . H ."],
      ["Em7",  "A1", "B4 - - A4 G4 - B4 -",    "G4 - - - E4 - - -",      "T . . H S . H ."],
      ["A7",   "A1", "A4 - - - - - R A4",      "E4 - G4 - A4 - G4 -",    "T . T . S . S S"],
      ["D",    "A2", "D5 - - E5 Fs5 - A5 -",   "Fs4 - - - D4 - Fs4 -",   "D . . H S . H ."],
      ["A/Cs", "A2", "Cs6 - - B5 A5 - E5 -",   "A4 - - - E4 - A4 -",     "T . . H S . H ."],
      ["Bm",   "A2", "Fs5 - - E5 D5 - B4 -",   "D4 - - - B4 - Fs4 -",    "D . . H S . H ."],
      ["G",    "A2", "G5 - - Fs5 E5 - D5 -",   "B4 - - - D4 - G4 -",     "T . T H S . H ."],
      ["D",    "A2", "Fs5 - - E5 D5 - A5 -",   "A4 - - - Fs4 - D5 -",    "D . . H S . H ."],
      ["Em7",  "A2", "G5 - - Fs5 E5 - D5 -",   "B4 - - - G4 - - -",      "T . . H S . H ."],
      ["A7",   "A2", "E5 - - - Fs5 - E5 -",    "Cs4 - - - G4 - - -",     "T . T . S . S S"],
      ["D",    "A2", "D5 - - - - - R Fs5",     "Fs4 - A4 - D5 - - -",    "C . . H S . T ."],
      ["G",    "B",  "G5 - - A5 B5 - G5 -",    "D4 - G4 - B4 - D5 -",    "T . H H S . H H"],
      ["A",    "B",  "A5 - - G5 Fs5 - E5 -",   "E4 - A4 - Cs5 - - -",    "T . H H S . H H"],
      ["Fsm",  "B",  "Fs5 - - Gs5 A5 - Fs5 -", "Cs4 - Fs4 - A4 - - -",   "T . H H S . H H"],
      ["Bm7",  "B",  "D6 - - Cs6 B5 - A5 -",   "Fs4 - - - D4 - Fs4 -",   "D . T H S . S ."],
      ["G",    "C",  "B5 - - A5 G5 - B5 -",    "D5 - - - B4 - G4 -",     "C . T H S . T S"],
      ["D",    "C",  "D6 - - Cs6 A5 - Fs5 -",  "A4 - - - Fs4 - D4 -",    "D . T H S . T S"],
      ["Em",   "C",  "G5 - - A5 B5 - E6 -",    "B4 - - - G4 - E4 -",     "D . T H S . S S"],
      ["A7",   "C",  "Cs6 - - B5 A5 - G5 -",   "E4 - A4 - Cs5 - E5 -",   "D . T T S S T S"],
      ["Bb",   "C",  "F5 - G5 A5 Bb5 - D6 -",  "D4 - F4 - Bb4 - - -",    "C . T . S . T S"],
      ["C",    "C",  "C6 - - B5 C6 - E6 -",    "E4 - G4 - C5 - - -",     "D . T T S S S S"],
      ["D",    "C",  "D6 - - - - - A5 Fs5",    "Fs4 - A4 - D5 - - -",    "C . . T T . S ."],
      ["A7",   "D",  "E5 - Fs5 G5 A5 - R -",   "A4 - G4 - E4 - Cs4 -",   "T . T . T S S S"]
    ]),
    // 2) 大いなる新大陸 (Eb Major, 32 bars, ~59s)
    continent: compileScore(230, [
      ["Eb",   "I",  "Bb4 - Eb5 - G5 - Bb5 -",  "Eb4 - - - Bb3 - Eb4 -",  "D . T T D . S S"],
      ["Cb",   "I",  "B5 - - Bb5 Ab5 - Gb5 -",  "Gb4 - - - Eb4 - - -",    "D . . T T . S ."],
      ["Db",   "I",  "Ab5 - - F5 Ab5 - Db6 -",  "F4 - - - Ab4 - - -",     "D . . T T S S S"],
      ["Bb7",  "I",  "Bb5 - - - - - R Bb4",     "D4 - F4 - Ab4 - Bb4 -",  "C . T . T S T S"],
      ["Eb",   "A1", "Eb5 - - F5 G5 - Bb5 -",   "G4 - - - Bb4 - G4 -",    "D . . H S . H S"],
      ["Bb/D", "A1", "F5 - - Eb5 F5 - D5 -",    "F4 - - - Bb4 - - -",     "T . . H S . H ."],
      ["Cm",   "A1", "Eb5 - - D5 C5 - Eb5 -",   "C4 - - - G4 - - -",      "D . . H S . H S"],
      ["Gm",   "A1", "Bb4 - - - - - G4 Bb4",    "D4 - - - G4 - F4 -",     "T . T H S . S ."],
      ["Ab",   "A1", "C5 - - D5 Eb5 - Ab5 -",   "Ab4 - - - C5 - Ab4 -",   "D . . H S . H S"],
      ["Eb/G", "A1", "G5 - - F5 Eb5 - Bb4 -",   "Eb4 - - - Bb4 - G4 -",   "T . . H S . H ."],
      ["Fm7",  "A1", "C5 - - Bb4 Ab4 - C5 -",   "Ab4 - - - F4 - - -",     "T . . H S . H ."],
      ["Bb7",  "A1", "Bb4 - - - - - R Bb4",     "F4 - Ab4 - Bb4 - Ab4 -", "T . T . S . S S"],
      ["Eb",   "A2", "G5 - - Ab5 Bb5 - Eb6 -",  "Eb4 - - - G4 - Bb4 -",   "D . T H S . H S"],
      ["Bb/D", "A2", "D6 - - C6 Bb5 - F5 -",    "Bb4 - - - F4 - D4 -",    "T . . H S . H ."],
      ["Cm",   "A2", "G5 - - F5 Eb5 - C5 -",    "Eb4 - - - C4 - G4 -",    "D . T H S . H S"],
      ["Ab",   "A2", "Ab5 - - G5 F5 - Eb5 -",   "C5 - - - Eb4 - Ab4 -",   "T . T H S . H ."],
      ["Eb",   "A2", "G5 - - F5 Eb5 - Bb5 -",   "Bb4 - - - G4 - Eb5 -",   "D . . H S . H ."],
      ["F7",   "A2", "A5 - - G5 F5 - Eb5 -",    "C5 - - - A4 - F4 -",     "T . T H S . H S"],
      ["Bb7",  "A2", "F5 - - - G5 - Ab5 -",     "D4 - - - Ab4 - - -",     "T . T . S S S S"],
      ["Eb",   "A2", "G5 - - - - - R G5",       "Eb4 - G4 - Bb4 - - -",   "C . . H S . T ."],
      ["Ab",   "B",  "Ab5 - - Bb5 C6 - Ab5 -",  "Eb4 - Ab4 - C5 - - -",   "D . H H S . H H"],
      ["Gm",   "B",  "Bb5 - - Ab5 G5 - D5 -",   "D4 - G4 - Bb4 - - -",    "T . H H S . H H"],
      ["Fm7",  "B",  "Ab5 - - G5 F5 - C5 -",    "C4 - F4 - Ab4 - - -",    "T . H H S . H H"],
      ["G7",   "B",  "G5 - - A5 B5 - D6 -",     "D4 - F4 - G4 - B4 -",    "D . T T S . S S"],
      ["Cm",   "C",  "Eb6 - - D6 C6 - G5 -",    "G4 - - - Eb4 - C4 -",    "C . T H S . T S"],
      ["Ab",   "C",  "C6 - - Bb5 Ab5 - Eb5 -",  "Eb4 - - - C5 - Ab4 -",   "D . T H S . T S"],
      ["Fm",   "C",  "F5 - G5 Ab5 C6 - F6 -",   "Ab4 - - - F4 - C4 -",    "D . T H S . S S"],
      ["Bb7",  "C",  "D6 - - C6 Bb5 - Ab5 -",   "F4 - Bb4 - D5 - - -",    "D . T T S S T S"],
      ["Cb",   "C",  "Gb5 - Ab5 Bb5 B5 - Eb6 -","Eb4 - Gb4 - B4 - - -",   "C . T . S . T S"],
      ["Db",   "C",  "Db6 - - C6 Db6 - F6 -",   "F4 - Ab4 - Db5 - - -",   "D . T T S S S S"],
      ["Eb",   "C",  "Eb6 - - - - - Bb5 G5",    "G4 - Bb4 - Eb5 - - -",   "C . . T T . S ."],
      ["Bb7",  "D",  "F5 - G5 Ab5 Bb5 - R -",   "Bb4 - Ab4 - F4 - D4 -",  "T . T . T S S S"]
    ])
  };

  var ctx = null, master = null, duckGain = null, fadeGain = null;
  var dryBus = null, wetBus = null, comp = null, noiseBuf = null;
  var enabled = true, masterVol = 0.88, bgmDuck = 1.0;
  var timerId = null, stepIdx = 0, activeKey = null, resumeKey = null, _schedTime = null, _nextStepAt = 0;
  function audioNow() { return (_schedTime !== null) ? _schedTime : (ctx ? ctx.currentTime : 0); }

  function noteFreq(n, semiShift) {
    if (!n || n === "-" || n === "R") return 0;
    var m = /^([A-Ga-g])([#sb]?)(-?\d)$/.exec(String(n));
    if (!m) return 0;
    var s = SEMI[m[1].toUpperCase()];
    if (m[2] === "#" || m[2] === "s") s += 1;
    else if (m[2] === "b") s -= 1;
    var midi = (Number(m[3]) + 1) * 12 + s + (semiShift || 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function tied(arr, idx) {
    var c = 1, n = arr.length;
    while (c < 16 && arr[(idx + c) % n] === "-") c++;
    return c;
  }

  function buildHallImpulse(ac) {
    var sr = ac.sampleRate, len = Math.floor(sr * 1.55), pre = Math.floor(sr * 0.018);
    var buf = ac.createBuffer(2, len, sr);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch), lp = 0;
      for (var i = 0; i < len; i++) {
        if (i < pre) { d[i] = 0; continue; }
        var t = (i - pre) / (len - pre);
        var env = Math.pow(1 - t, 2.75) * (0.85 + 0.15 * Math.sin(i * 0.002 + ch));
        lp = lp * 0.68 + ((Math.random() * 2 - 1) * env) * 0.32;
        d[i] = lp * 0.62;
      }
    }
    return buf;
  }

  /*V14_QGATE_VAR*/ var _v14QGate = null, _v14QMuted = false;
  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = ((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new AC());
      master = ctx.createGain();
    /*V14_QGATE_INIT*/ _v14QGate = ctx.createGain(); _v14QGate.gain.value = _v14QMuted ? 0.0 : 1.0;
      master.gain.value = enabled ? masterVol : 0.0;
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -13; comp.knee.value = 18; comp.ratio.value = 4.2;
      comp.attack.value = 0.006; comp.release.value = 0.18;
      duckGain = ctx.createGain(); duckGain.gain.value = bgmDuck;
      fadeGain = ctx.createGain(); fadeGain.gain.value = 1.0;
      dryBus = ctx.createGain(); dryBus.gain.value = 1.08;
      wetBus = ctx.createGain(); wetBus.gain.value = 0.30;
      try {
        /* V15_LIGHT_REVERB: CPU高負荷な畳み込みを軽量ステレオディレイ残響へ置換 */
        var dL = ctx.createDelay(0.5), dR = ctx.createDelay(0.5);
        var fbL = ctx.createGain(), fbR = ctx.createGain(), lpW = ctx.createBiquadFilter(), wetOut = ctx.createGain();
        dL.delayTime.value = 0.095; dR.delayTime.value = 0.142;
        fbL.gain.value = 0.24; fbR.gain.value = 0.22;
        lpW.type = "lowpass"; lpW.frequency.value = 2400;
        wetOut.gain.value = 0.42;
        wetBus.connect(lpW);
        lpW.connect(dL); dL.connect(fbL); fbL.connect(dR);
        lpW.connect(dR); dR.connect(fbR); fbR.connect(dL);
        dL.connect(wetOut); dR.connect(wetOut);
        wetOut.connect(fadeGain);
      } catch (e) { wetBus.connect(fadeGain); }
      dryBus.connect(fadeGain);
      fadeGain.connect(duckGain);
      duckGain.connect(comp);
      comp.connect(master);
      master.connect(_v14QGate); _v14QGate.connect((window.SL&&window.SL._v14BgmDest?window.SL._v14BgmDest(ctx):ctx.destination));
      var nlen = Math.floor(ctx.sampleRate * 1.4);
      noiseBuf = ctx.createBuffer(1, nlen, ctx.sampleRate);
      var nd = noiseBuf.getChannelData(0);
      for (var i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") {
      ctx.resume().then(function() {
        if (enabled && activeKey && timerId === null) startEpic(activeKey, true);
      }).catch(function (e) { void e; });
    }
    return ctx;
  }

  function osc(type, freq, detune, gainVal, dest, t0, stopAt, vibHz, vibAmt) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (detune) o.detune.setValueAtTime(detune, t0);
    g.gain.setValueAtTime(gainVal, t0);
    o.connect(g); g.connect(dest);
    if (vibHz && vibAmt) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.setValueAtTime(vibHz, t0);
      lg.gain.setValueAtTime(vibAmt, t0);
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t0); lfo.stop(stopAt);
    }
    o.start(t0); o.stop(stopAt);
  }

  function voice(freq, dur, kind, vol, wetSend, delay) {
    if (!enabled || !ctx || ctx.state !== "running" || !freq || vol <= 0) return;
    try {
      var t0 = audioNow() + (delay || 0);
      var d = Math.max(0.05, dur);
      var out = ctx.createGain(), flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.connect(out);
      out.connect(dryBus);
      if (wetSend > 0) {
        var ws = ctx.createGain();
        ws.gain.setValueAtTime(wetSend, t0);
        out.connect(ws); ws.connect(wetBus);
      }
      var atk = 0.03, rel = 0.14, sus = vol * 0.78, st;
      if (kind === "heroBrass") {
        atk = 0.028; rel = 0.14; sus = vol * 0.80; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(620, t0);
        flt.frequency.linearRampToValueAtTime(3400, t0 + Math.min(0.085, d * 0.35));
        flt.frequency.exponentialRampToValueAtTime(1650, t0 + d + rel);
        osc("sawtooth", freq, -7, 0.44, flt, t0, st);
        osc("sawtooth", freq,  7, 0.44, flt, t0, st);
        osc("triangle", freq * 0.5, 0, 0.24, flt, t0, st);
      } else if (kind === "heroHorn") {
        atk = 0.048; rel = 0.18; sus = vol * 0.82; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(460, t0);
        flt.frequency.linearRampToValueAtTime(1750, t0 + Math.min(0.13, d * 0.45));
        flt.frequency.exponentialRampToValueAtTime(1080, t0 + d + rel);
        osc("sawtooth", freq, -4, 0.48, flt, t0, st);
        osc("triangle", freq,  4, 0.56, flt, t0, st);
        osc("triangle", freq * 0.5, 0, 0.18, flt, t0, st);
      } else if (kind === "soarStrings") {
        atk = Math.min(0.09, d * 0.38); rel = 0.22; sus = vol * 0.82; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(2600, t0);
        osc("sawtooth", freq, -9, 0.44, flt, t0, st);
        osc("triangle", freq,  9, 0.44, flt, t0, st);
        /* lightened soarStrings */
      } else if (kind === "padStrings") {
        atk = Math.min(0.18, d * 0.35); rel = 0.32; sus = vol * 0.86; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(1250, t0);
        osc("sawtooth", freq, -9, 0.34, flt, t0, st);
        osc("sawtooth", freq,  9, 0.34, flt, t0, st);
        /* lightened padStrings */
      } else if (kind === "cello") {
        atk = 0.055; rel = 0.16; sus = vol * 0.80; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(1320, t0);
        osc("sawtooth", freq, -5, 0.44, flt, t0, st);
        osc("triangle", freq,  5, 0.52, flt, t0, st);
      } else if (kind === "harp") {
        atk = 0.004; rel = 0.38; sus = vol * 0.10; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(4200, t0);
        flt.frequency.exponentialRampToValueAtTime(950, t0 + d + rel);
        osc("triangle", freq, 0, 0.78, flt, t0, st);
        osc("sine", freq * 2, 0, 0.22, flt, t0, st);
      } else {
        atk = 0.012; rel = 0.15; sus = vol * 0.80; st = t0 + d + rel + 0.04;
        flt.frequency.setValueAtTime(390, t0);
        osc("sine",     freq, 0, 0.68, flt, t0, st);
        osc("triangle", freq, 0, 0.48, flt, t0, st);
        osc("sawtooth", freq, 0, 0.28, flt, t0, st);
        if (freq > 70) osc("sine", freq * 0.5, 0, 0.34, flt, t0, st);
      }
      atk = Math.min(atk, d * 0.45);
      out.gain.setValueAtTime(0.0001, t0);
      out.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      out.gain.exponentialRampToValueAtTime(Math.max(0.0002, sus), t0 + d);
      out.gain.exponentialRampToValueAtTime(0.0001, t0 + d + rel);
    } catch (e) { void e; }
  }

  function perc(kind, vol, timpFreq) {
    if (!enabled || !ctx || ctx.state !== "running" || !kind || kind === ".") return;
    try {
      var t0 = audioNow();
      if (kind === "T") {
        var tf = Math.max(62, Math.min(130, timpFreq || 73.4));
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(tf * 1.32, t0);
        o.frequency.exponentialRampToValueAtTime(tf, t0 + 0.045);
        o.frequency.exponentialRampToValueAtTime(tf * 0.94, t0 + 0.40);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.max(0.0002, vol * 1.05), t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
        o.connect(g); g.connect(dryBus); g.connect(wetBus);
        o.start(t0); o.stop(t0 + 0.44);
      } else if (kind === "D") {
        var od = ctx.createOscillator(), gd = ctx.createGain();
        od.type = "sine";
        od.frequency.setValueAtTime(104, t0);
        od.frequency.exponentialRampToValueAtTime(34, t0 + 0.44);
        gd.gain.setValueAtTime(0.0001, t0);
        gd.gain.linearRampToValueAtTime(Math.max(0.0002, vol * 1.22), t0 + 0.006);
        gd.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
        od.connect(gd); gd.connect(dryBus); gd.connect(wetBus);
        od.start(t0); od.stop(t0 + 0.48);
      } else if (noiseBuf && (kind === "S" || kind === "H" || kind === "C")) {
        var src = ctx.createBufferSource(); src.buffer = noiseBuf;
        var flt = ctx.createBiquadFilter(), gn = ctx.createGain();
        flt.type = kind === "S" ? "bandpass" : "highpass";
        flt.frequency.setValueAtTime(kind === "S" ? 2100 : (kind === "C" ? 3400 : 7200), t0);
        var dn = kind === "S" ? 0.12 : (kind === "C" ? 1.25 : 0.055);
        var pv = vol * (kind === "S" ? 0.58 : (kind === "C" ? 0.56 : 0.24));
        gn.gain.setValueAtTime(0.0001, t0);
        gn.gain.linearRampToValueAtTime(Math.max(0.0002, pv), t0 + 0.004);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dn);
        src.connect(flt); flt.connect(gn); gn.connect(dryBus);
        if (kind === "C" || kind === "S") gn.connect(wetBus);
        src.start(t0); src.stop(t0 + dn + 0.03);
      }
    } catch (e) { void e; }
  }

  function playStep(sc, idx) {
    if (!enabled || !ctx || ctx.state !== "running") return;
    var i = idx % sc.len;
    var stepSec = sc.stepMs / 1000;
    var sec = sc.sec[i], bp = sc.barPos[i];
    var ch = CH[sc.chord[i]] || CH["D"];
    var dyn = sec === "C" ? 1.15 : (sec === "I" ? 1.06 : (sec === "A2" ? 0.99 : (sec === "B" ? 0.95 : 0.88)));

    if (bp === 0) {
      var padVol = (sec === "C" ? 0.068 : (sec === "B" ? 0.062 : 0.050)) * dyn;
      for (var pi = 0; pi < ch.p.length; pi++) {
        voice(noteFreq(ch.p[pi], 0), stepSec * 7.85, "padStrings", padVol, 0.95, 0);
      }
    }

    var lf = noteFreq(sc.lead[i], 0);
    if (lf) {
      var ldur = stepSec * tied(sc.lead, i) * 0.95;
      if (sec === "I") {
        voice(lf, ldur, "heroBrass", 0.20 * dyn, 0.85, 0);
        voice(lf, ldur, "heroHorn",  0.14 * dyn, 0.90, 0);
      } else if (sec === "A1") {
        voice(lf, ldur, "heroHorn",    0.20 * dyn, 0.85, 0);
        voice(lf, ldur, "soarStrings", 0.09 * dyn, 0.95, 0);
      } else if (sec === "A2") {
        voice(lf, ldur, "heroHorn",    0.16 * dyn, 0.80, 0);
        voice(lf, ldur, "soarStrings", 0.14 * dyn, 0.95, 0);
        if (lf < 760) voice(lf * 2, ldur, "soarStrings", 0.055 * dyn, 1.0, 0.008);
      } else if (sec === "B") {
        voice(lf, ldur, "soarStrings", 0.19 * dyn, 1.0, 0);
        if (lf < 760) voice(lf * 2, ldur, "soarStrings", 0.065 * dyn, 1.0, 0.008);
      } else if (sec === "C") {
        voice(lf, ldur, "heroBrass",   0.20 * dyn, 0.85, 0);
        voice(lf, ldur, "soarStrings", 0.14 * dyn, 1.0, 0);
        if (lf < 780) voice(lf * 2, ldur, "soarStrings", 0.075 * dyn, 1.0, 0.006);
      } else {
        voice(lf, ldur, "heroHorn",    0.18 * dyn, 0.95, 0);
      }
    }

    var cf = noteFreq(sc.ctr[i], 0);
    if (cf) {
      voice(cf, stepSec * tied(sc.ctr, i) * 0.92, "cello", (sec === "C" ? 0.12 : 0.095) * dyn, 0.70, 0);
    }

    var arpOrder = [0, 1, 2, 1, 0, 2, 1, 2];
    var af = noteFreq(ch.p[arpOrder[bp] % ch.p.length], (sec === "B" || sec === "C") && bp === 5 ? 12 : 0);
    if (af && (sec !== "I" || bp % 2 === 0)) {
      voice(af, stepSec * 1.15, "harp", (sec === "B" ? 0.092 : 0.074) * dyn, 0.90, 0);
    }

    if (bp === 0) {
      voice(noteFreq(ch.b, 0), stepSec * (sec === "C" ? 2.8 : 3.6), "contraBass", 0.24 * dyn, 0.25, 0);
    } else if (bp === 4) {
      voice(noteFreq(ch.f, 0), stepSec * (sec === "C" ? 2.6 : 3.5), "contraBass", 0.19 * dyn, 0.25, 0);
    } else if ((sec === "C" || sec === "I") && (bp === 3 || bp === 7)) {
      voice(noteFreq(bp === 3 ? ch.b : ch.f, 0), stepSec * 0.85, "contraBass", 0.14 * dyn, 0.20, 0);
    }

    var dk = sc.drum[i];
    if (dk && dk !== ".") {
      perc(dk, (sec === "C" || sec === "I" ? 0.24 : 0.16) * dyn, noteFreq(bp < 4 ? ch.b : ch.f, 0));
    }
  }

  function stopEpic(keepResume) {
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
    if (!keepResume) resumeKey = null;
    activeKey = null;
    if (fadeGain && ctx && ctx.state === "running") {
      var t = ctx.currentTime;
      fadeGain.gain.cancelScheduledValues(t);
      fadeGain.gain.setTargetAtTime(0.0001, t, 0.045);
    }
  }

  function startEpic(key, keepStep) {
    var sc = SCORES[key];
    if (!sc) return false;
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
    activeKey = key;
    resumeKey = key;
    if (!enabled) return true;
    ensureCtx();
    if (fadeGain && ctx) {
      var t = ctx.currentTime;
      fadeGain.gain.cancelScheduledValues(t);
      fadeGain.gain.setValueAtTime(0.001, t);
      fadeGain.gain.linearRampToValueAtTime(1.0, t + 0.24);
    }
    if (duckGain && ctx) {
      duckGain.gain.cancelScheduledValues(ctx.currentTime);
      duckGain.gain.setTargetAtTime(bgmDuck, ctx.currentTime, 0.04);
    }
    if (!keepStep) stepIdx = 0;
    var stepSec = Math.max(0.06, (sc.stepMs || 180) / 1000);
    _nextStepAt = (ctx ? ctx.currentTime : 0) + 0.04;
    function pumpEpic() {
      if (!enabled || !ctx || ctx.state !== "running") return;
      var now = ctx.currentTime;
      if (_nextStepAt < now - 0.15) _nextStepAt = now + 0.03;
      var guard = 0;
      while (_nextStepAt < now + 0.14 && guard++ < 4) {
        _schedTime = _nextStepAt;
        try { playStep(sc, stepIdx++); } finally { _schedTime = null; }
        _nextStepAt += stepSec;
      }
    }
    pumpEpic();
    timerId = setInterval(pumpEpic, 35);
    return true;
  }

  function resolveEpicKey(name) {
    var raw = String(name || "");
    if (raw === "field_start") return "field";
    if (raw === "continent_main") return "continent";
    if (raw === "field" || raw === "continent") {
      var st = window.SL.State && window.SL.State.get && window.SL.State.get();
      if (st && st.mapId === "continent_main") return "continent";
      if (st && st.mapId === "field_start") return "field";
      return raw;
    }
    return null;
  }

  function install() {
    var A = window.SL.Audio;
    if (!A || A._v12EpicFieldPatched) return;
    A._v12EpicFieldPatched = true;

    var origPlay = A.playBGM ? A.playBGM.bind(A) : function() {};
    var origStop = A.stopBGM ? A.stopBGM.bind(A) : function() {};
    var origVic  = A.playVictorySequence ? A.playVictorySequence.bind(A) : function() {};
    var origSetE = A.setEnabled ? A.setEnabled.bind(A) : function() {};
    var origSetV = A.setVolume ? A.setVolume.bind(A) : function() {};
    var origDuck = A.setBgmDuck ? A.setBgmDuck.bind(A) : function() {};
    var origGetT = A.getCurrentTrack ? A.getCurrentTrack.bind(A) : function() { return null; };
    var origUnlk = A.unlock ? A.unlock.bind(A) : function() {};
    var origSetSup = A.setBGMSuppressed ? A.setBGMSuppressed.bind(A) : null;
    var origIsSup = A.isBGMSuppressed ? A.isBGMSuppressed.bind(A) : function() { return false; };
    var _v14P132nEpicSup = null;

    enabled = A.isEnabled ? !!A.isEnabled() : true;
    masterVol = A.getVolume ? Number(A.getVolume()) : 0.88;
    if (isNaN(masterVol)) masterVol = 0.88;
    if (A.getBgmDuck) {
      var d0 = Number(A.getBgmDuck());
      if (!isNaN(d0)) bgmDuck = d0;
    }

    A.stopBGM = function() { stopEpic(false); origStop(); };
    A.playBGM = function(name) {
      var ek = resolveEpicKey(name);
      if (origIsSup()) {
        if (ek) {
          _v14P132nEpicSup = ek;
          resumeKey = ek;
          stopEpic(true);
          origStop();
        } else {
          _v14P132nEpicSup = null;
          stopEpic(false);
          origPlay(name);
        }
        return;
      }
      if (ek) {
      /*V14_EPIC_FIELD_QUIZ_STOP*/try { var qb = window.SL && window.SL.V14QuizBGM; if (qb && typeof qb.stopAllForField === "function" && !(typeof qb.detectQuiz === "function" && qb.detectQuiz())) qb.stopAllForField(); } catch (e) { void e; }
        origStop();
        bgmDuck = 1.0;
        if (activeKey === ek && timerId !== null) {
          if (duckGain && ctx) duckGain.gain.setTargetAtTime(1.0, ctx.currentTime, 0.04);
          return;
        }
        startEpic(ek, false);
        return;
      }
      stopEpic(false);
      origPlay(name);
    };
    A.playVictorySequence = function(x) { stopEpic(false); return origVic(x); };
    A.setEnabled = function(v) {
      enabled = !!v;
      if (master && ctx) master.gain.setTargetAtTime(enabled ? masterVol : 0.0, ctx.currentTime, 0.02);
      if (!enabled) {
        var keep = activeKey || resumeKey;
        stopEpic(!!keep);
        if (keep) resumeKey = keep;
        origSetE(false);
      } else if (resumeKey) {
        var rk = resumeKey;
        origSetE(true);
        origStop();
        if (!origIsSup()) startEpic(rk, true);
        else _v14P132nEpicSup = rk;
      } else {
        origSetE(true);
      }
    };
    A.setMuted = function(m) { A.setEnabled(!m); };
    A.toggle = function() { A.setEnabled(!enabled); return enabled; };
    A.setVolume = function(v) {
      var nv = Math.max(0, Math.min(1, Number(v)));
      if (!isNaN(nv)) {
        masterVol = nv;
        if (master && ctx && enabled) master.gain.setTargetAtTime(masterVol, ctx.currentTime, 0.02);
      }
      origSetV(v);
    };
    A.setBgmDuck = function(ratio, rampSec) {
      /*V14_DUCK0*/ bgmDuck = Math.max(0.0, Math.min(1.5, (isNaN(Number(ratio))?1.0:Number(ratio))));
      if (duckGain && ctx) {
        duckGain.gain.cancelScheduledValues(ctx.currentTime);
        duckGain.gain.setTargetAtTime(bgmDuck, ctx.currentTime, Math.max(0.015, (rampSec || 0.09) / 3));
      }
      origDuck(ratio, rampSec);
    };
    A.getCurrentTrack = function() { return activeKey ? (activeKey + "@0:epic") : origGetT(); };
      /*V14_QGATE_API*/
  var _v14PrevQM = (typeof A.setQuizBgmMute === 'function' && !A.setQuizBgmMute._v14Tag_epic) ? A.setQuizBgmMute : null;
  var _v14FnQM = function(muted, rampSec) {
    var nm = !!muted, ch = (_v14QMuted !== nm);
    _v14QMuted = nm;
    if (_v14QGate && ctx) {
      var tgt = nm ? 0.0 : 1.0;
      if (ch || Math.abs(_v14QGate.gain.value - tgt) > 0.002) {
        var now = ctx.currentTime, dur = Math.max(0.015, Number(rampSec) || (nm ? 0.035 : 0.16));
        _v14QGate.gain.cancelScheduledValues(now);
        _v14QGate.gain.setValueAtTime(_v14QGate.gain.value, now);
        _v14QGate.gain.linearRampToValueAtTime(tgt, now + dur);
      }
    }
    if (_v14PrevQM) { try { _v14PrevQM(nm, rampSec); } catch (e) { void e; } }
  };
  _v14FnQM._v14Tag_epic = true;
  A.setQuizBgmMute = _v14FnQM;
  A._v14QGateInfo_epic = function() { return { muted: _v14QMuted, hasGate: !!_v14QGate, gain: _v14QGate ? +_v14QGate.gain.value.toFixed(4) : null }; };
  A.setBGMSuppressed = function(flag, reason) {
    var wasSup = origIsSup();
    var nowSup = origSetSup ? !!origSetSup(flag, reason) : !!flag;
    if (nowSup) {
      if (!wasSup && (timerId !== null || activeKey)) {
        _v14P132nEpicSup = activeKey || resumeKey;
      }
      stopEpic(true);
      try {
        if (master && ctx) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0.0, ctx.currentTime, 0.015);
        }
      } catch (e) { void e; }
    } else if (wasSup) {
      try {
        if (master && ctx) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(enabled ? masterVol : 0.0, ctx.currentTime, 0.03);
        }
      } catch (e) { void e; }
      var ekRes = _v14P132nEpicSup;
      _v14P132nEpicSup = null;
      if (enabled && ekRes) {
        origStop();
        startEpic(ekRes, true);
      }
    }
    return nowSup;
  };
  A.unlock = function() { origUnlk(); if (enabled && !origIsSup()) ensureCtx(); };

    var cur = String(origGetT() || "");
    if (cur.indexOf("field@") === 0) { origStop(); startEpic("field", false); }
    else if (cur.indexOf("continent@") === 0) { origStop(); startEpic("continent", false); }
  }

  ["pointerdown", "touchstart", "keydown"].forEach(function(ev) {
    window.addEventListener(ev, function() { if (enabled && activeKey) ensureCtx(); }, { passive: true });
  });
  install();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
})();
