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
    } catch (_) { void _; }
  }

  function installUnlock() {
    if (unlockInstalled) return;
    unlockInstalled = true;
    var evs = ["pointerdown", "touchstart", "mousedown", "keydown", "click"];
    for (var i = 0; i < evs.length; i++) {
      try { window.addEventListener(evs[i], unlockSharedAC, { capture: true, passive: true }); }
      catch (_) { try { window.addEventListener(evs[i], unlockSharedAC, true); } catch (__) { void __; } }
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
        try { var r = ac.resume(); if (r && typeof r.catch === "function") r.catch(function (e) { void e; }); } catch (_) { void _; }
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
    } catch (_) { void _; }
    return ctx.destination;
  };
})();
/* V14_BGM_DUCK_DEST_HELPER_END */
// v12 Symphonic BGM Engine: 21 tracks, mapId auto-routing, semitone transpose,
// 5-tier battle BGM, C-major victory fanfare -> linked victory BGM (48% ducking)
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12BgmEngineLoaded) return;
  window.SL._v12BgmEngineLoaded = true;

  var SEMI = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
  var MAP_BGM = {
    manabia_home:     { k:"home", tr:0 },
    manabia_town:     { k:"town", tr:0 },
    manabia_school:   { k:"school", tr:0 },
    field_start:      { k:"field", tr:0 },
    shrine_wisdom:    { k:"shrine", tr:0 },
    continent_main:   { k:"continent", tr:0 },
    togo_city:        { k:"city", tr:0 },
    tower_parallel:   { k:"tower", tr:0 },
    tower_serial:     { k:"tower", tr:1 },
    tower_unique:     { k:"tower", tr:2 },
    star_altar:       { k:"altar", tr:0 },
    demon_castle_1f:  { k:"castle", tr:0 },
    demon_throne:     { k:"throne", tr:0 },
    hidden_dungeon_1: { k:"hidden_dungeon", tr:0 },
    hidden_dungeon_2: { k:"hidden_dungeon", tr:1 },
    hidden_dungeon_3: { k:"hidden_dungeon", tr:2 }
  };
  var SHARED = { town:1, field:1, continent:1, shrine:1, tower:1, castle:1, hidden_dungeon:1 };
  var BATTLE_KEYS = { battle:1, rare_battle:1, boss:1, lastboss:1, superboss:1 };

  var ctx = null, master = null, comp = null, bgmBus = null, bgmDuckGain = null, seBus = null, noiseBuf = null;
  var battleMixGain = null, seDuckGain = null, _seDuckLastBgm = "", _battleMixTarget = 1.0, _pendingBattleTier = "", _lastBattleTier = ""; /* V13_DQ_MIX_VARS */
  var enabled = true, masterVol = 0.88, bgmDuck = 1.0;
  var _bgmSchedTime = null;
  function bgmNow() { return (_bgmSchedTime !== null) ? _bgmSchedTime : (ctx ? ctx.currentTime : 0); }
  var timerId = null, victoryTimer = null, stepIdx = 0;
  var currentSig = null, currentKey = null, currentShift = 0, lastBattleTier = "battle";
  var _activeFanfareBuses = [];
  function stopVictoryFanfare() {
    cancelVictoryTimer();
    if (!_activeFanfareBuses.length) return;
    var buses = _activeFanfareBuses.splice(0);
    for (var i = 0; i < buses.length; i++) {
      var b = buses[i];
      try {
        if (b && b.gain && ctx) {
          var now = ctx.currentTime;
          b.gain.cancelScheduledValues(now);
          b.gain.setValueAtTime(Math.max(0.0001, b.gain.value || 0.0001), now);
          b.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
        }
      } catch (_) { void _; }
      (function (node) {
        setTimeout(function () { try { node && node.disconnect && node.disconnect(); } catch (_) { void _; } }, 40);
      })(b);
    }
  }

  function tracks() { return window.SL.BGM_TRACKS_V12 || {}; }

  function noteToFreq(note, shift) {
    if (!note || note === "-" || note === "R") return 0;
    var m = /^([A-Ga-g])([#sb]?)(-?\d)$/.exec(String(note));
    if (!m) return 0;
    var s = SEMI[m[1].toUpperCase()];
    if (m[2] === "#" || m[2] === "s") s += 1;
    else if (m[2] === "b") s -= 1;
    var midi = (Number(m[3]) + 1) * 12 + s + (shift || 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function tiedSteps(arr, idx) {
    var c = 1, n = arr.length;
    while (c < n && arr[(idx + c) % n] === "-") c++;
    return c;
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
      comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 4;
      comp.attack.value = 0.005; comp.release.value = 0.16;
      bgmDuckGain = ctx.createGain();
      bgmDuckGain.gain.value = bgmDuck;
      bgmBus = ctx.createGain();
      bgmBus.gain.value = 1.32;
      seBus = ctx.createGain();
      seBus.gain.value = 1.25;
      /* V13_DQ_MIX_NODES */
      battleMixGain = ctx.createGain();
      battleMixGain.gain.setValueAtTime(_battleMixTarget, ctx.currentTime);
      seDuckGain = ctx.createGain();
      seDuckGain.gain.setValueAtTime(1.0, ctx.currentTime);
      bgmBus.connect(battleMixGain);
      battleMixGain.connect(seDuckGain);
      seDuckGain.connect(bgmDuckGain);
      bgmDuckGain.connect(_v14QGate); _v14QGate.connect(comp);
      seBus.connect(comp);
      comp.connect(master);
      master.connect((window.SL&&window.SL._v14BgmDest?window.SL._v14BgmDest(ctx):ctx.destination));
      var len = Math.floor(ctx.sampleRate * 1.0);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") {
      ctx.resume().then(function() {
        if (enabled && currentKey && timerId === null && victoryTimer === null) {
          startLoop(currentKey, currentShift, currentKey === "victory");
        }
      }).catch(function (e) { void e; });
    }
    return ctx;
  }

  function addOsc(type, freq, detune, gainVal, dest, t0, stopAt, vibHz, vibDepth) {
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (detune) o.detune.setValueAtTime(detune, t0);
    g.gain.setValueAtTime(gainVal, t0);
    o.connect(g); g.connect(dest);
    if (vibHz && vibDepth) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.setValueAtTime(vibHz, t0);
      lg.gain.setValueAtTime(vibDepth, t0);
      lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t0); lfo.stop(stopAt);
    }
    o.start(t0); o.stop(stopAt);
  }

  function playVoice(freq, dur, preset, vol, delay, dest) {
    if (!enabled || !ctx || ctx.state !== "running" || !freq || freq <= 0 || !vol) return;
    try {
      var t0 = bgmNow() + (delay || 0);
      var d = Math.max(0.04, dur || 0.16);
      var p = preset || "strings";
      var out = ctx.createGain();
      var flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.connect(out); out.connect(dest || bgmBus);
      var atk = 0.015, rel = 0.09, peak = vol, sus = vol * 0.72, lp = 3200;

      if (p === "brass") {
        atk = 0.024; rel = 0.09; sus = vol * 0.78; lp = 2400;
        flt.frequency.setValueAtTime(650, t0);
        flt.frequency.linearRampToValueAtTime(2900, t0 + Math.min(0.07, d * 0.4));
        flt.frequency.exponentialRampToValueAtTime(1500, t0 + d + rel);
        var st = t0 + d + rel + 0.03;
        addOsc("sawtooth", freq, -6, 0.55, flt, t0, st);
        addOsc("sawtooth", freq,  6, 0.55, flt, t0, st);
        addOsc("triangle", freq * 0.5, 0, 0.25, flt, t0, st);
      } else if (p === "horn") {
        atk = 0.04; rel = 0.13; sus = vol * 0.8; lp = 1550;
        flt.frequency.setValueAtTime(520, t0);
        flt.frequency.linearRampToValueAtTime(lp, t0 + Math.min(0.11, d * 0.5));
        var stH = t0 + d + rel + 0.03;
        addOsc("sawtooth", freq, -4, 0.48, flt, t0, stH);
        addOsc("triangle", freq,  4, 0.62, flt, t0, stH);
      } else if (p === "strings") {
        atk = Math.min(0.075, d * 0.4); rel = 0.16; sus = vol * 0.76;
        flt.frequency.setValueAtTime(2200, t0);
        var stS = t0 + d + rel + 0.03;
        addOsc("sawtooth", freq, -8, 0.42, flt, t0, stS);
        addOsc("sawtooth", freq,  8, 0.42, flt, t0, stS);
        addOsc("triangle", freq,  0, 0.26, flt, t0, stS);
      } else if (p === "flute") {
        atk = 0.035; rel = 0.11; sus = vol * 0.78;
        flt.frequency.setValueAtTime(3400, t0);
        var stF = t0 + d + rel + 0.03;
        addOsc("sine", freq, 0, 0.82, flt, t0, stF, 5.2, freq * 0.006);
        addOsc("triangle", freq, 0, 0.22, flt, t0, stF);
      } else if (p === "harp") {
        atk = 0.004; rel = 0.24; sus = vol * 0.12;
        flt.frequency.setValueAtTime(3800, t0);
        flt.frequency.exponentialRampToValueAtTime(900, t0 + d + rel);
        var stP = t0 + d + rel + 0.03;
        addOsc("triangle", freq, 0, 0.82, flt, t0, stP);
        addOsc("sine", freq * 2, 0, 0.24, flt, t0, stP);
      } else if (p === "box") {
        atk = 0.003; rel = 0.36; sus = vol * 0.08;
        flt.frequency.setValueAtTime(6800, t0);
        var stX = t0 + d + rel + 0.03;
        addOsc("sine", freq, 0, 0.78, flt, t0, stX);
        addOsc("sine", freq * 3, 2, 0.18, flt, t0, stX);
        addOsc("sine", freq * 5, -3, 0.07, flt, t0, stX);
      } else if (p === "harpsi") {
        atk = 0.003; rel = 0.12; sus = vol * 0.16;
        flt.frequency.setValueAtTime(4800, t0);
        flt.frequency.exponentialRampToValueAtTime(1400, t0 + d + rel);
        var stC = t0 + d + rel + 0.03;
        addOsc("sawtooth", freq, 0, 0.62, flt, t0, stC);
        addOsc("sawtooth", freq * 2, 3, 0.25, flt, t0, stC);
      } else if (p === "organ") {
        atk = 0.012; rel = 0.08; sus = vol * 0.88;
        flt.frequency.setValueAtTime(2800, t0);
        var stO = t0 + d + rel + 0.03;
        addOsc("sine", freq, 0, 0.55, flt, t0, stO);
        addOsc("sine", freq * 2, 2, 0.30, flt, t0, stO);
        addOsc("triangle", freq * 3, -2, 0.14, flt, t0, stO);
        addOsc("sine", freq * 0.5, 0, 0.28, flt, t0, stO);
      } else if (p === "bell") {
        atk = 0.003; rel = 0.45; sus = vol * 0.10;
        flt.frequency.setValueAtTime(7500, t0);
        var stB = t0 + d + rel + 0.03;
        addOsc("sine", freq, 0, 0.68, flt, t0, stB);
        addOsc("sine", freq * 2, 0, 0.28, flt, t0, stB);
        addOsc("sine", freq * 3.01, 0, 0.12, flt, t0, stB);
      } else if (p === "subbass") {
        atk = 0.008; rel = 0.11; sus = vol * 0.82;
        flt.frequency.setValueAtTime(460, t0);
        var stU = t0 + d + rel + 0.03;
        addOsc("sine", freq, 0, 0.78, flt, t0, stU);
        addOsc("sawtooth", freq, 0, 0.45, flt, t0, stU);
        addOsc("sine", freq * 0.5, 0, 0.35, flt, t0, stU);
      } else if (p === "bass") {
        atk = 0.008; rel = 0.09; sus = vol * 0.72;
        flt.frequency.setValueAtTime(680, t0);
        var stA = t0 + d + rel + 0.03;
        addOsc("triangle", freq, 0, 0.78, flt, t0, stA);
        addOsc("sine", freq, 0, 0.42, flt, t0, stA);
      } else {
        atk = 0.01; rel = 0.08; sus = vol * 0.75;
        flt.frequency.setValueAtTime(3400, t0);
        var stL = t0 + d + rel + 0.03;
        addOsc("square", freq, -4, 0.34, flt, t0, stL, 5.5, freq * 0.005);
        addOsc("sawtooth", freq, 4, 0.46, flt, t0, stL);
      }

      atk = Math.min(atk, d * 0.45);
      out.gain.setValueAtTime(0.0001, t0);
      out.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
      out.gain.exponentialRampToValueAtTime(Math.max(0.0002, sus), t0 + d);
      out.gain.exponentialRampToValueAtTime(0.0001, t0 + d + rel);
    } catch (e) { void e; }
  }

  function playDrum(kind, vol, delay, dest) {
    if (!enabled || !ctx || ctx.state !== "running" || !kind || kind === "." || kind === "R") return;
    try {
      var t0 = bgmNow() + (delay || 0);
      var out = dest || bgmBus;
      if (kind === "K" || kind === "T" || kind === "D") {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = kind === "T" ? "triangle" : "sine";
        var f0 = kind === "T" ? 138 : (kind === "D" ? 122 : 152);
        var f1 = kind === "T" ? 64  : (kind === "D" ? 34  : 42);
        var dur = kind === "T" ? 0.23 : (kind === "D" ? 0.18 : 0.13);
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vol * (kind === "D" ? 1.15 : 0.92), t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.02);
      } else if ((kind === "S" || kind === "H" || kind === "C") && noiseBuf) {
        var src = ctx.createBufferSource(); src.buffer = noiseBuf;
        var flt = ctx.createBiquadFilter(), gn = ctx.createGain();
        flt.type = kind === "S" ? "bandpass" : "highpass";
        flt.frequency.setValueAtTime(kind === "S" ? 1900 : (kind === "C" ? 3900 : 6500), t0);
        var dn = kind === "S" ? 0.11 : (kind === "C" ? 0.56 : 0.045);
        var pv = vol * (kind === "S" ? 0.72 : (kind === "C" ? 0.62 : 0.34));
        gn.gain.setValueAtTime(0.0001, t0);
        gn.gain.linearRampToValueAtTime(Math.max(0.0002, pv), t0 + 0.004);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dn);
        src.connect(flt); flt.connect(gn); gn.connect(out);
        src.start(t0); src.stop(t0 + dn + 0.02);
      }
    } catch (e) { void e; }
  }

  function playStep(tr, idx, shift) {
    if (!enabled || !ctx || ctx.state !== "running" || !tr) return;
    var stepSec = Math.max(0.06, (tr.tempo || 180) / 1000);
    if (tr.lead && tr.lead.length) {
      var li = idx % tr.lead.length, ln = tr.lead[li];
      var lf = noteToFreq(ln, shift);
      if (lf) {
        playVoice(lf, stepSec * tiedSteps(tr.lead, li) * 0.94, tr.li || "lead", tr.lv || 0.24, 0, bgmBus);
        if (tr.bell && (li % 6 === 0)) playVoice(lf * 2, stepSec * 2.2, "bell", 0.075, 0.01, bgmBus);
      }
    }
    if (tr.harm && tr.harm.length) {
      var hi = idx % tr.harm.length, hf = noteToFreq(tr.harm[hi], shift);
      if (hf) playVoice(hf, stepSec * tiedSteps(tr.harm, hi) * 0.92, tr.hi || "strings", tr.hv || 0.13, 0, bgmBus);
    }
    if (tr.arp && tr.arp.length) {
      var ai = idx % tr.arp.length, af = noteToFreq(tr.arp[ai], shift);
      if (af) playVoice(af, stepSec * tiedSteps(tr.arp, ai) * 0.88, tr.ai || "harp", tr.av || 0.11, 0, bgmBus);
    }
    if (tr.bass && tr.bass.length) {
      var bi = idx % tr.bass.length, bf = noteToFreq(tr.bass[bi], shift);
      if (bf) playVoice(bf, stepSec * tiedSteps(tr.bass, bi) * 0.96, tr.bi || "bass", tr.bv || 0.25, 0, bgmBus);
    }
    if (tr.drum && tr.drum.length && tr.dv > 0) {
      playDrum(tr.drum[idx % tr.drum.length], tr.dv, 0, bgmBus);
    }
  }

  function setBgmDuck(ratio, rampSec) {
    /*V14_DUCK0*/ bgmDuck = Math.max(0.0, Math.min(1.5, (isNaN(Number(ratio))?1.0:Number(ratio))));
    if (bgmDuckGain && ctx) {
      var t = ctx.currentTime;
      bgmDuckGain.gain.cancelScheduledValues(t);
      bgmDuckGain.gain.setTargetAtTime(bgmDuck, t, Math.max(0.015, (rampSec || 0.09) / 3));
    }
  }

  function cancelVictoryTimer() {
    if (victoryTimer !== null) { clearTimeout(victoryTimer); victoryTimer = null; }
  }

  function clearLoop() {
    if (timerId !== null) { clearInterval(timerId); timerId = null; }
  }

  function startLoop(key, shift, isVictoryFade) {
    var lib = tracks();
    var tr = lib[key] || lib.field;
    if (!tr) return false;
    clearLoop();
    currentKey = key; currentShift = shift || 0; currentSig = key + "@" + currentShift;
    if (!enabled) return true;
    ensureCtx();
    if (bgmDuckGain && ctx) {
      var t = ctx.currentTime;
      bgmDuckGain.gain.cancelScheduledValues(t);
      if (isVictoryFade) {
        bgmDuck = 0.48;
        bgmDuckGain.gain.setValueAtTime(0.14, t);
        bgmDuckGain.gain.linearRampToValueAtTime(0.48, t + 0.42);
      } else {
        bgmDuck = key === "victory" ? 0.48 : 1.0;
        bgmDuckGain.gain.setTargetAtTime(bgmDuck, t, 0.04);
      }
    }
    stepIdx = 0;
    var stepSecB = Math.max(0.065, (tr.tempo || 180) / 1000);
    var _nextBgmAt = (ctx ? ctx.currentTime : 0) + 0.04;
    function pumpBgm() {
      if (!enabled || !ctx || ctx.state !== "running") return;
      var now = ctx.currentTime;
      if (_nextBgmAt < now - 0.15) _nextBgmAt = now + 0.03;
      var guard = 0;
      while (_nextBgmAt < now + 0.14 && guard++ < 4) {
        _bgmSchedTime = _nextBgmAt;
        try { playStep(tr, stepIdx++, currentShift); } finally { _bgmSchedTime = null; }
        _nextBgmAt += stepSecB;
      }
    }
    pumpBgm();
    timerId = setInterval(pumpBgm, 35);
    return true;
  }

  function resolveTrack(name) {
    var raw = String(name || "field");
    if (MAP_BGM[raw]) return MAP_BGM[raw];
    if (SHARED[raw] && window.SL.State && window.SL.State.get) {
      var st = window.SL.State.get();
      if (st && st.mapId && MAP_BGM[st.mapId]) return MAP_BGM[st.mapId];
    }
    var lib = tracks();
    if (lib[raw]) return { k:raw, tr:0 };
    return { k:"field", tr:0 };
  }

  function pickBattleBGM(enemy) {
    if (!enemy) return "battle";
    var id = String(enemy.id || "").toLowerCase();
    var nm = String(enemy.name || "");
    if (enemy.isSuperBoss || /superboss|true_boss|shin_|裏ボス/.test(id + nm)) return "superboss";
    if (enemy.isLastBoss || id.indexOf("xeno") !== -1 || nm.indexOf("ゼノ") !== -1) return "lastboss";
    if (enemy.isBoss || id.indexOf("boss") === 0) return "boss";
    if (enemy.isRare || id.indexOf("bunbuku") !== -1 || nm.indexOf("ぶんぶく") !== -1) return "rare_battle";
    return "battle";
  }

  function playVictoryFanfareAudio(tier) {
    if (!enabled || !ensureCtx() || ctx.state !== "running") return;
    stopVictoryFanfare();
    var vfBus = seBus;
    try {
      vfBus = ctx.createGain();
      vfBus.gain.setValueAtTime(1.0, ctx.currentTime);
      vfBus.connect(seBus);
      _activeFanfareBuses.push(vfBus);
    } catch (_) { vfBus = vfBus; }
    var heavy = (tier === "boss" || tier === "lastboss" || tier === "superboss");
    var grand = (tier === "lastboss" || tier === "superboss");
    if (!heavy) {
      // 通常戦: 軽快なC長調オリジナル勝利ファンファーレ（終止音 C6 -> victory冒頭 C6 へ接続）
      var seq = [
        ["G4",0.00,0.10], ["C5",0.11,0.10], ["E5",0.22,0.10], ["G5",0.33,0.24],
        ["F5",0.59,0.10], ["G5",0.70,0.10], ["A5",0.81,0.18], ["G5",1.01,0.13],
        ["C6",1.16,0.92]
      ];
      seq.forEach(function(n) {
        playVoice(noteToFreq(n[0], 0), n[2], "brass", 0.28, n[1], vfBus);
        playVoice(noteToFreq(n[0], 0), n[2] * 1.05, "strings", 0.13, n[1], vfBus);
      });
      ["C4","E4","G4","C5"].forEach(function(cn, idx) {
        playVoice(noteToFreq(cn, 0), 0.90, "strings", 0.14, 1.16, vfBus);
        playVoice(noteToFreq(cn, 0), 0.55, "harp", 0.15, 1.16 + idx * 0.045, vfBus);
      });
      playVoice(noteToFreq("C3", 0), 0.95, "bass", 0.30, 1.16, vfBus);
      playVoice(noteToFreq("C6", 0), 0.70, "bell", 0.16, 1.16, vfBus);
      playDrum("T", 0.32, 0.00, vfBus); playDrum("S", 0.24, 0.11, vfBus);
      playDrum("S", 0.24, 0.22, vfBus); playDrum("T", 0.34, 0.33, vfBus);
      playDrum("S", 0.26, 0.81, vfBus); playDrum("S", 0.26, 1.01, vfBus);
      playDrum("T", 0.38, 1.16, vfBus); playDrum("C", 0.26, 1.16, vfBus);
    } else {
      // ボス/魔王/裏ボス戦: 重厚なオーケストラC長調ファンファーレ
      var bseq = [
        ["C5",0.00,0.13], ["G4",0.14,0.11], ["C5",0.26,0.12], ["E5",0.39,0.13],
        ["G5",0.53,0.34], ["E5",0.89,0.14], ["F5",1.04,0.17], ["G5",1.23,0.20],
        ["A5",1.45,0.20], ["B5",1.67,0.23], ["C6",1.92,1.35]
      ];
      bseq.forEach(function(n) {
        playVoice(noteToFreq(n[0], 0), n[2], "brass", 0.31, n[1], vfBus);
        playVoice(noteToFreq(n[0], -12), n[2], "horn", 0.19, n[1], vfBus);
        if (grand) playVoice(noteToFreq(n[0], 0), n[2] * 1.08, "organ", 0.15, n[1], vfBus);
      });
      var chords = [
        [0.53, 0.34, ["C4","E4","G4"]],
        [1.04, 0.36, ["F4","A4","C5"]],
        [1.45, 0.20, ["F4","A4","C5"]],
        [1.67, 0.23, ["G4","B4","D5","F5"]],
        [1.92, 1.35, ["C4","E4","G4","C5","E5"]]
      ];
      chords.forEach(function(ch) {
        ch[2].forEach(function(cn) {
          playVoice(noteToFreq(cn, 0), ch[1], "strings", 0.15, ch[0], vfBus);
          if (grand) playVoice(noteToFreq(cn, 0), ch[1], "organ", 0.09, ch[0], vfBus);
        });
      });
      ["C4","E4","G4","C5","E5","G5","C6"].forEach(function(hn, i) {
        playVoice(noteToFreq(hn, 0), 0.72, "harp", 0.16, 1.92 + i * 0.055, vfBus);
      });
      playVoice(noteToFreq("C2", 0), 1.35, grand ? "subbass" : "bass", 0.36, 1.92, vfBus);
      playVoice(noteToFreq("C6", 0), 1.05, "bell", grand ? 0.22 : 0.17, 1.92, vfBus);
      if (grand) playVoice(noteToFreq("G6", 0), 0.90, "bell", 0.12, 2.02, vfBus);
      [0.00, 0.53, 1.04, 1.45, 1.67].forEach(function(td) { playDrum("T", 0.36, td, vfBus); });
      [0.14, 0.26, 0.39, 1.23, 1.56, 1.79].forEach(function(sd) { playDrum("S", 0.26, sd, vfBus); });
      playDrum("D", 0.42, 1.92, vfBus); playDrum("C", 0.36, 1.92, vfBus);
    }
    return heavy ? 2680 : 1580;
  }

  function install() {
    var A = window.SL.Audio;
    if (!A || A._v12BgmPatched) return;
    A._v12BgmPatched = true;
    var origStop = A.stopBGM ? A.stopBGM.bind(A) : function() {};
    var origPlay = A.playBGM ? A.playBGM.bind(A) : function() {};
    var origSetEn = A.setEnabled ? A.setEnabled.bind(A) : function() {};
    var origSetVol = A.setVolume ? A.setVolume.bind(A) : function() {};
    var origUnlock = A.unlock ? A.unlock.bind(A) : function() {};
    var origSetSup = A.setBGMSuppressed ? A.setBGMSuppressed.bind(A) : null;
    var origIsSup = A.isBGMSuppressed ? A.isBGMSuppressed.bind(A) : function() { return false; };
    var _v14P132nSuppressed = null;

    enabled = A.isEnabled ? !!A.isEnabled() : true;
    masterVol = A.getVolume ? Number(A.getVolume()) : 0.88;
    if (isNaN(masterVol)) masterVol = 0.88;

    A.version = "v12-complete-21tracks";
    A.stopVictoryFanfare = stopVictoryFanfare;
    A.stopBattleAudio = function() {
      stopVictoryFanfare();
      clearLoop();
      currentKey = null; currentSig = null;
      try { origStop(); } catch (_) { void _; }
      try { if (window.SL && window.SL.V14QuizBGM && window.SL.V14QuizBGM.stopAllForField) window.SL.V14QuizBGM.stopAllForField(); } catch (_) { void _; }
      try { if (window.SL && window.SL.V14QuizTTS && window.SL.V14QuizTTS.stop) window.SL.V14QuizTTS.stop(); } catch (_) { void _; }
    };
    A.stopBGM = function() {
      stopVictoryFanfare();
      clearLoop();
      currentKey = null; currentSig = null;
      origStop();
    };
    A.playBGM = function(name) {
      if (origIsSup()) {
        var rSup = resolveTrack(name);
        _v14P132nSuppressed = { k: rSup.k, tr: rSup.tr, raw: name };
        clearLoop();
        stopVictoryFanfare();
        origStop();
        return;
      }
      origStop();
      stopVictoryFanfare();
      var r = resolveTrack(name);
      if (BATTLE_KEYS[r.k]) lastBattleTier = r.k;
      var sig = r.k + "@" + r.tr;
      if (currentSig === sig && timerId !== null) {
        if (r.k !== "victory" && bgmDuck < 0.99) setBgmDuck(1.0, 0.12);
        return;
      }
      if (r.k !== "victory") setBgmDuck(1.0, 0.12);
      if (!startLoop(r.k, r.tr, false)) origPlay(name);
    };
    A.pickBattleBGM = pickBattleBGM;
    A.playBattleBGM = function(enemy) {
      var k = pickBattleBGM(enemy);
      lastBattleTier = k;
      A.playBGM(k);
      return k;
    };
    /* V13_DQ_MIX_API_START */
    function _cloneDuckMap(srcMap) {
      var out = {};
      for (var k in srcMap) {
        if (!Object.prototype.hasOwnProperty.call(srcMap, k)) continue;
        var v = srcMap[k];
        if (v && typeof v === "object") {
          out[k] = { gain: v.gain, atkMs: v.atkMs, holdMs: v.holdMs, relMs: v.relMs };
        } else {
          out[k] = v;
        }
      }
      return out;
    }

    A.dqMixPresets = {"sfc": {"battleBgm": 0.44, "bossBgm": 0.5, "lastBossBgm": 0.55, "seMaster": 0.99, "duck": {"enabled": true, "crit": {"gain": 0.68, "atkMs": 8, "holdMs": 280, "relMs": 240}, "multihit": {"gain": 0.74, "atkMs": 10, "holdMs": 280, "relMs": 210}, "attack": {"gain": 0.76, "atkMs": 10, "holdMs": 130, "relMs": 170}, "dmgHeavy": {"gain": 0.76, "atkMs": 10, "holdMs": 150, "relMs": 180}, "damage": {"gain": 0.82, "atkMs": 12, "holdMs": 110, "relMs": 160}, "spell": {"gain": 0.78, "atkMs": 14, "holdMs": 210, "relMs": 220}}}, "fc": {"battleBgm": 0.4, "bossBgm": 0.46, "lastBossBgm": 0.5, "seMaster": 1.0, "duck": {"enabled": true, "crit": {"gain": 0.56, "atkMs": 6, "holdMs": 260, "relMs": 150}, "multihit": {"gain": 0.64, "atkMs": 8, "holdMs": 270, "relMs": 140}, "attack": {"gain": 0.66, "atkMs": 6, "holdMs": 120, "relMs": 120}, "dmgHeavy": {"gain": 0.66, "atkMs": 8, "holdMs": 140, "relMs": 130}, "damage": {"gain": 0.74, "atkMs": 8, "holdMs": 100, "relMs": 110}, "spell": {"gain": 0.7, "atkMs": 10, "holdMs": 200, "relMs": 150}}}, "orch": {"battleBgm": 0.54, "bossBgm": 0.6, "lastBossBgm": 0.65, "seMaster": 0.97, "duck": {"enabled": true, "crit": {"gain": 0.74, "atkMs": 12, "holdMs": 260, "relMs": 340}, "multihit": {"gain": 0.79, "atkMs": 12, "holdMs": 280, "relMs": 280}, "attack": {"gain": 0.82, "atkMs": 15, "holdMs": 140, "relMs": 240}, "dmgHeavy": {"gain": 0.82, "atkMs": 15, "holdMs": 160, "relMs": 240}, "damage": {"gain": 0.86, "atkMs": 15, "holdMs": 120, "relMs": 220}, "spell": {"gain": 0.84, "atkMs": 18, "holdMs": 220, "relMs": 280}}}};
    var _initPresetKey = "sfc";
    var _initPreset = A.dqMixPresets[_initPresetKey] || A.dqMixPresets.sfc;

    A.dqMixConfig = {
      preset: _initPresetKey,
      enabled: true,
      battleBgm: _initPreset.battleBgm,
      bossBgm: _initPreset.bossBgm,
      lastBossBgm: _initPreset.lastBossBgm,
      seMaster: _initPreset.seMaster,
      duckEnabled: true,
      duck: _cloneDuckMap(_initPreset.duck)
    };
    A.battleDuckConfig = A.dqMixConfig.duck;

    var _seDuckLastAt = 0;
    var _seDuckLastGain = 1.0;
    var _battleOvObserved = false;
    var _battleOvWasOpen = false;

    function _resolveBattleMix(key, tierHint) {
      var cfg = A.dqMixConfig;
      if (!cfg || cfg.enabled === false) return 1.0;
      var k = String(key || "");
      if (/victory|fanfare|clear|levelup/i.test(k)) return 1.0;
      if (tierHint === "lastboss" || /superboss|lastboss/i.test(k)) return Number(cfg.lastBossBgm) || 0.55;
      if (tierHint === "boss" || /boss/i.test(k)) return Number(cfg.bossBgm) || 0.50;
      if (tierHint === "battle" || /battle|btl|combat|encounter|fight/i.test(k)) return Number(cfg.battleBgm) || 0.44;
      return 1.0;
    }

    function _applyBattleMix(targetGain, rampSec) {
      var target = Number(targetGain);
      if (!isFinite(target)) target = 1.0;
      target = Math.max(0.20, Math.min(1.20, target));
      _battleMixTarget = target;
      if (!ctx || !battleMixGain) return;
      try {
        var now = ctx.currentTime;
        var g = battleMixGain.gain;
        if (ctx.state !== "running") {
          g.cancelScheduledValues(now);
          g.setValueAtTime(target, now);
          return;
        }
        var cur = Number(g.value);
        if (!isFinite(cur)) cur = 1.0;
        cur = Math.max(0.20, Math.min(1.20, cur));
        var dur = Math.max(0.01, Number(rampSec) || 0.08);
        if (typeof g.cancelAndHoldAtTime === "function") {
          g.cancelAndHoldAtTime(now);
        } else {
          g.cancelScheduledValues(now);
          g.setValueAtTime(cur, now);
        }
        g.linearRampToValueAtTime(target, now + dur);
      } catch (_) { void _; }
    }

    function _resetBattleSeDuck() {
      if (!ctx || !seDuckGain) return;
      try {
        var now = ctx.currentTime;
        var g = seDuckGain.gain;
        if (ctx.state !== "running") {
          g.cancelScheduledValues(now);
          g.setValueAtTime(1.0, now);
          return;
        }
        var cur = Math.max(0.35, Math.min(1.0, Number(g.value) || 1.0));
        if (typeof g.cancelAndHoldAtTime === "function") {
          g.cancelAndHoldAtTime(now);
        } else {
          g.cancelScheduledValues(now);
          g.setValueAtTime(cur, now);
        }
        g.linearRampToValueAtTime(1.0, now + 0.07);
      } catch (_) { void _; }
    }

    function _duckBgmForSE(targetGain, atkMs, holdMs, relMs) {
      if (!ctx || !seDuckGain || ctx.state !== "running") return;
      var root = A.dqMixConfig;
      var cfg = root && root.duck;
      if ((root && root.duckEnabled === false) || (cfg && cfg.enabled === false)) return;
      var ov = document.getElementById("battle-overlay");
      if (!ov || !ov.classList || !ov.classList.contains("open")) return;
      if (/victory|fanfare|clear|levelup/i.test(_seDuckLastBgm || "")) return;

      var target = Math.max(0.35, Math.min(1.0, Number(targetGain) || 0.76));
      var nowMs = Date.now();
      if (nowMs - _seDuckLastAt < 35 && target >= _seDuckLastGain) return;
      _seDuckLastAt = nowMs;
      _seDuckLastGain = target;

      var now = ctx.currentTime;
      var g = seDuckGain.gain;
      var atk = Math.max(0.004, (Number(atkMs) || 10) / 1000);
      var hold = Math.max(0.03, (Number(holdMs) || 130) / 1000);
      var rel = Math.max(0.04, (Number(relMs) || 170) / 1000);

      try {
        var cur = Math.max(0.35, Math.min(1.0, Number(g.value) || 1.0));
        if (typeof g.cancelAndHoldAtTime === "function") {
          g.cancelAndHoldAtTime(now);
        } else {
          g.cancelScheduledValues(now);
          g.setValueAtTime(cur, now);
        }
        var dip = Math.max(0.35, Math.min(target, cur));
        g.linearRampToValueAtTime(dip, now + atk);
        g.setValueAtTime(dip, now + atk + hold);
        try {
          g.exponentialRampToValueAtTime(1.0, now + atk + hold + rel);
        } catch (_expErr) {
          g.linearRampToValueAtTime(1.0, now + atk + hold + rel);
        }
      } catch (_) { void _; }
    }

    function _classifySeDuck(name) {
      var root = A.dqMixConfig;
      var cfg = root && root.duck;
      if (!cfg || root.duckEnabled === false || cfg.enabled === false) return null;
      var k = String(name || "").toLowerCase();
      if (!k) return null;
      if (k === "atk_crit" || k === "crit" || /crit|finish|kaishin|todome|defeat/.test(k)) return cfg.crit;
      if (k === "atk_multihit" || /multihit|multi_hit|combo/.test(k)) return cfg.multihit;
      if (k === "dmg_heavy" || k === "dmg_beam") return cfg.dmgHeavy;
      if (k.indexOf("atk_") === 0 || k === "hit" || k === "attack" || /^(slash|strike|blow|punch|arrow|spear|axe|whip)$/.test(k)) return cfg.attack;
      if (k.indexOf("dmg_") === 0 || k === "damage") return cfg.damage;
      if (/^(spell|magic|fire|ice|thunder|wind|light|dark|nova|hirameki)/.test(k)) return cfg.spell;
      return null;
    }

    function _watchBattleOverlay() {
      if (_battleOvObserved || typeof MutationObserver !== "function") return;
      var ov = document.getElementById("battle-overlay");
      if (!ov) return;
      _battleOvObserved = true;
      _battleOvWasOpen = ov.classList.contains("open");
      var mo = new MutationObserver(function() {
        var isOpen = ov.classList.contains("open");
        if (_battleOvWasOpen && !isOpen) {
          _lastBattleTier = "";
          _resetBattleSeDuck();
          if (_battleMixTarget < 0.999) _applyBattleMix(1.0, 0.14);
        }
        _battleOvWasOpen = isOpen;
      });
      mo.observe(ov, { attributes: true, attributeFilter: ["class"] });
    }

    function _installBattleDuckHooks() {
      _watchBattleOverlay();
      var curA = window.SL && window.SL.Audio;
      if (curA && typeof curA.playSE === "function" && !curA.playSE._v13SeDuckWrapped) {
        var _origPlaySE = curA.playSE.bind(curA);
        var _wrappedPlaySE = function(name) {
          try {
            var p = _classifySeDuck(name);
            if (p) _duckBgmForSE(p.gain, p.atkMs, p.holdMs, p.relMs);
          } catch (_) { void _; }
          return _origPlaySE.apply(curA, arguments);
        };
        _wrappedPlaySE._v13SeDuckWrapped = true;
        curA.playSE = _wrappedPlaySE;
      }
      var FX = window.SL && window.SL.FX;
      if (FX) {
        if (typeof FX.playCritFX === "function" && !FX.playCritFX._v13SeDuckWrapped) {
          var _origCritFX = FX.playCritFX.bind(FX);
          var _wrappedCritFX = function(opts) {
            try {
              var root = A.dqMixConfig;
              var cfg = root && root.duck;
              if (cfg && root.duckEnabled !== false && cfg.enabled !== false) {
                if (opts && (opts.side === "player" || opts.side === "ally")) {
                  _duckBgmForSE(Math.min(0.90, cfg.crit.gain + 0.04), cfg.crit.atkMs, Math.max(160, cfg.crit.holdMs - 40), cfg.crit.relMs);
                } else {
                  _duckBgmForSE(cfg.crit.gain, cfg.crit.atkMs, cfg.crit.holdMs, cfg.crit.relMs);
                }
              }
            } catch (_) { void _; }
            return _origCritFX.apply(FX, arguments);
          };
          _wrappedCritFX._v13SeDuckWrapped = true;
          FX.playCritFX = _wrappedCritFX;
        }
        if (typeof FX.playSpellFX === "function" && !FX.playSpellFX._v13SeDuckWrapped) {
          var _origSpellFX = FX.playSpellFX.bind(FX);
          var _wrappedSpellFX = function(skillName, opts) {
            try {
              var root = A.dqMixConfig;
              var cfg = root && root.duck;
              if (cfg && root.duckEnabled !== false && cfg.enabled !== false && opts && opts.side === "enemy" && opts.kind !== "heal" && opts.kind !== "buff") {
                var lv = Number(opts.lv || 1);
                var spDrop = lv >= 4 ? 0.06 : (lv >= 3 ? 0.04 : 0.0);
                var spGain = Math.max(0.42, cfg.spell.gain - spDrop);
                _duckBgmForSE(spGain, cfg.spell.atkMs, cfg.spell.holdMs, cfg.spell.relMs);
              }
            } catch (_) { void _; }
            return _origSpellFX.apply(FX, arguments);
          };
          _wrappedSpellFX._v13SeDuckWrapped = true;
          FX.playSpellFX = _wrappedSpellFX;
        }
      }
    }

    var _dqOrigPlayBGM = A.playBGM.bind(A);
    A.playBGM = function(name) {
      var key = String(name || "");
      var tier = _pendingBattleTier;
      _pendingBattleTier = "";
      _lastBattleTier = /victory|fanfare|clear|levelup/i.test(key) ? "" : tier;
      var nextMix = _resolveBattleMix(key, tier);
      _battleMixTarget = nextMix;
      if (key !== _seDuckLastBgm) {
        _seDuckLastBgm = key;
        _resetBattleSeDuck();
      }
      var res = _dqOrigPlayBGM.apply(A, arguments);
      _applyBattleMix(nextMix, 0.08);
      return res;
    };

    var _dqOrigPlayBattleBGM = A.playBattleBGM.bind(A);
    A.playBattleBGM = function(enemy) {
      _pendingBattleTier = (enemy && (enemy.isSuperBoss || enemy.isLastBoss))
        ? "lastboss"
        : ((enemy && enemy.isBoss) ? "boss" : "battle");
      _installBattleDuckHooks();
      try {
        return _dqOrigPlayBattleBGM.apply(A, arguments);
      } finally {
        _pendingBattleTier = "";
      }
    };

    A.applyDqBattleMix = function(rampSec) {
      var ov = document.getElementById("battle-overlay");
      var inBattle = !!(ov && ov.classList && ov.classList.contains("open"));
      var nextMix = inBattle ? _resolveBattleMix(_seDuckLastBgm, _lastBattleTier) : 1.0;
      _applyBattleMix(nextMix, rampSec === undefined ? 0.08 : rampSec);
      return nextMix;
    };

    A.setDqPreset = function(presetName, rampSec) {
      var key = String(presetName || "").toLowerCase();
      var p = A.dqMixPresets[key];
      if (!p) {
        if (window.console && console.warn) console.warn("[DQMix] 不明なプリセット:", presetName, "候補: sfc / fc / orch");
        return null;
      }
      A.dqMixConfig.preset = key;
      A.dqMixConfig.enabled = true;
      A.dqMixConfig.battleBgm = p.battleBgm;
      A.dqMixConfig.bossBgm = p.bossBgm;
      A.dqMixConfig.lastBossBgm = p.lastBossBgm;
      A.dqMixConfig.seMaster = p.seMaster;
      A.dqMixConfig.duckEnabled = true;
      A.dqMixConfig.duck = _cloneDuckMap(p.duck);
      A.battleDuckConfig = A.dqMixConfig.duck;
      var appliedMix = A.applyDqBattleMix(rampSec === undefined ? 0.08 : rampSec);
      if (window.console && console.info) {
        console.info("[DQMix] preset=" + key + " battleBgm=" + p.battleBgm + " boss=" + p.bossBgm + " lastBoss=" + p.lastBossBgm + " atkDuck=" + p.duck.attack.gain + " critDuck=" + p.duck.crit.gain + " (activeMix=" + appliedMix + ")");
      }
      return A.dqMixConfig;
    };

    A.duckBattleBGM = _duckBgmForSE;
    A.resetBattleDuck = _resetBattleSeDuck;

    setTimeout(_installBattleDuckHooks, 0);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", _installBattleDuckHooks);
    }
    window.addEventListener("load", _installBattleDuckHooks);
    /* V13_DQ_MIX_API_END */

    A.playVictorySequence = function(tierOrEnemy) {
      var tier = lastBattleTier || "battle";
      if (typeof tierOrEnemy === "string") tier = tierOrEnemy;
      else if (tierOrEnemy === true) tier = "boss";
      else if (tierOrEnemy && typeof tierOrEnemy === "object") tier = pickBattleBGM(tierOrEnemy);
      A.stopBGM();
      currentKey = "victory"; currentShift = 0; currentSig = "victory@0";
      bgmDuck = 0.48;
      if (!enabled) return;
      var waitMs = playVictoryFanfareAudio(tier) || 1580;
      victoryTimer = setTimeout(function() {
        victoryTimer = null;
        var bo = (typeof document !== "undefined") ? document.getElementById("battle-overlay") : null;
        var battleOpen = !!(bo && bo.classList && bo.classList.contains("open"));
        if (!battleOpen) return;
        if (currentKey === "victory" && enabled) startLoop("victory", 0, true);
      }, waitMs);
    };
    A.setBgmDuck = setBgmDuck;
    A.getBgmDuck = function() { return bgmDuck; };
    A.getCurrentTrack = function() { return currentSig; };
    A.getTrackNames = function() { return Object.keys(tracks()); };
    A.setEnabled = function(v) {
      enabled = !!v;
      origSetEn(enabled);
      origStop();
      if (master && ctx) master.gain.setTargetAtTime(enabled ? masterVol : 0.0, ctx.currentTime, 0.018);
      if (!enabled) { cancelVictoryTimer(); clearLoop(); }
      else if (currentKey) startLoop(currentKey, currentShift, false);
    };
    A.setMuted = function(m) { A.setEnabled(!m); };
    A.setVolume = function(v) {
      var nv = Math.max(0, Math.min(1, Number(v)));
      if (!isNaN(nv)) {
        masterVol = nv;
        origSetVol(nv);
        if (master && ctx && enabled) master.gain.setTargetAtTime(masterVol, ctx.currentTime, 0.02);
      }
    };
    A.toggle = function() { A.setEnabled(!enabled); return enabled; };
      /*V14_QGATE_API*/
  var _v14PrevQM = (typeof A.setQuizBgmMute === 'function' && !A.setQuizBgmMute._v14Tag_main) ? A.setQuizBgmMute : null;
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
    if (_v14PrevQM) { try { _v14PrevQM(nm, rampSec); } catch (_) { void _; } }
  };
  _v14FnQM._v14Tag_main = true;
  A.setQuizBgmMute = _v14FnQM;
  A._v14QGateInfo_main = function() { return { muted: _v14QMuted, hasGate: !!_v14QGate, gain: _v14QGate ? +_v14QGate.gain.value.toFixed(4) : null }; };
  A.setBGMSuppressed = function(flag, reason) {
    var wasSup = origIsSup();
    var nowSup = origSetSup ? !!origSetSup(flag, reason) : !!flag;
    if (nowSup) {
      if (!wasSup && timerId !== null && currentKey) {
        _v14P132nSuppressed = { k: currentKey, tr: currentShift || 0 };
      }
      clearLoop();
      stopVictoryFanfare();
      try {
        if (master && ctx) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0.0, ctx.currentTime, 0.015);
        }
      } catch (_) { void _; }
    } else if (wasSup) {
      try {
        if (master && ctx) {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(enabled ? masterVol : 0.0, ctx.currentTime, 0.03);
        }
      } catch (_) { void _; }
      var toRes = _v14P132nSuppressed;
      _v14P132nSuppressed = null;
      if (enabled && toRes) {
        origStop();
        if (toRes.raw) A.playBGM(toRes.raw);
        else if (toRes.k) startLoop(toRes.k, toRes.tr || 0, false);
      }
    }
    return nowSup;
  };
  A.unlock = function() { origUnlock(); if (!origIsSup()) ensureCtx(); };
  }

  ["pointerdown","touchstart","keydown"].forEach(function(ev) {
    window.addEventListener(ev, function() { if (enabled) ensureCtx(); }, { passive:true });
  });
  install();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
})();

/* V14_AUDIO5_ENGINE_PATCH_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var A = SL.Audio;
  if (!A || A._v14Audio5EngineVer >= 4) return;
  A._v14Audio5EngineVer = 4;

  var NON_BATTLE_RE = /^(?:field|town|village|castle|shrine|dungeon|tower|world|map|park|inn|shop|title|menu|ending|overworld|explore)/i;

  function hasActiveFieldQuiz() {
    try {
      if (SL.V14QuizBGM && typeof SL.V14QuizBGM.detectQuiz === "function") {
        var d = SL.V14QuizBGM.detectQuiz();
        if (d) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  var prevPlayBGM = A.playBGM;
  if (typeof prevPlayBGM === "function" && !prevPlayBGM._v14FieldQuizStopWrapped) {
    var wrappedPlayBGM = function (name) {
      var key = String(name || "");
      var baseKey = key.split("@")[0];
      if (NON_BATTLE_RE.test(baseKey) && !hasActiveFieldQuiz()) {
        try {
          if (SL.V14QuizBGM && typeof SL.V14QuizBGM.stopAllForField === "function") {
            SL.V14QuizBGM.stopAllForField();
          }
        } catch (_) { void _; }
      }
      return prevPlayBGM.apply(A, arguments);
    };
    wrappedPlayBGM._v14FieldQuizStopWrapped = true;
    A.playBGM = wrappedPlayBGM;
  }
})();
/* V14_AUDIO5_ENGINE_PATCH_END */
