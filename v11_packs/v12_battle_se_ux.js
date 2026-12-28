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
// v12 Battle SE (Original Classic RPG Style) + Adaptive Time Limit + Responsive Fullscreen
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12UxSeLoaded) return;
  window.SL._v12UxSeLoaded = true;

  // =========================================================================
  // A. 完全オリジナル・クラシックRPG風 戦闘効果音(SE)シンセサイザ
  //    既存楽曲・既存効果音の波形コピーを使わない2段階Web Audio合成
  // =========================================================================
  var seCtx = null;
  var seMaster = null;
  var seComp = null;
  var noiseBuf = null;

  function isAudioOn() {
    var A = window.SL && window.SL.Audio;
    if (!A) return true;
    if (typeof A.isEnabled === "function") return !!A.isEnabled();
    if (typeof A.isMuted === "function") return !A.isMuted();
    return true;
  }

  function ensureSeCtx() {
    try {
      if (!seCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        seCtx = ((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new AC());
        seComp = seCtx.createDynamicsCompressor();
        seComp.threshold.setValueAtTime(-10, seCtx.currentTime);
        seComp.knee.setValueAtTime(12, seCtx.currentTime);
        seComp.ratio.setValueAtTime(6, seCtx.currentTime);
        seComp.attack.setValueAtTime(0.002, seCtx.currentTime);
        seComp.release.setValueAtTime(0.11, seCtx.currentTime);

        seMaster = seCtx.createGain();
        seMaster.gain.setValueAtTime((isAudioOn() ? Math.min(1.00, Math.max(0.0, (window.SL && window.SL.Audio && window.SL.Audio.dqMixConfig && typeof window.SL.Audio.dqMixConfig.seMaster === "number") ? window.SL.Audio.dqMixConfig.seMaster : 0.99)) : 0.0), seCtx.currentTime);
        seComp.connect(seMaster);
        seMaster.connect(seCtx.destination);

        var len = Math.floor(seCtx.sampleRate * 0.65);
        noiseBuf = seCtx.createBuffer(1, len, seCtx.sampleRate);
        var data = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (seMaster && seCtx) {
        seMaster.gain.setValueAtTime((isAudioOn() ? Math.min(1.00, Math.max(0.0, (window.SL && window.SL.Audio && window.SL.Audio.dqMixConfig && typeof window.SL.Audio.dqMixConfig.seMaster === "number") ? window.SL.Audio.dqMixConfig.seMaster : 0.99)) : 0.0), seCtx.currentTime);
      }
      if (seCtx.state === "suspended") {
        var p = seCtx.resume();
        if (p && typeof p.catch === "function") p.catch(function (e) { void e; });
      }
      return seCtx;
    } catch (e) {
      return null;
    }
  }

  function tone(f0, dur, wave, vol, delay, f1, lpFreq) {
    if (!isAudioOn() || !f0 || f0 <= 0) return;
    var ac = ensureSeCtx();
    if (!ac || !seComp) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var d = Math.max(0.018, dur || 0.08);
      var pk = Math.max(0.002, vol || 0.25);
      var osc = ac.createOscillator();
      var filt = ac.createBiquadFilter();
      var env = ac.createGain();

      osc.type = wave || "square";
      osc.frequency.setValueAtTime(Math.max(25, f0), t0);
      if (f1 && f1 > 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(22, f1), t0 + d);
      }

      filt.type = "lowpass";
      filt.frequency.setValueAtTime(lpFreq || 5200, t0);

      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(pk, t0 + Math.min(0.006, d * 0.2));
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

      osc.connect(filt);
      filt.connect(env);
      env.connect(seComp);
      osc.start(t0);
      osc.stop(t0 + d + 0.02);
    } catch (e) { void e; }
  }

  function noise(dur, filtType, freq0, vol, delay, freq1, qVal) {
    if (!isAudioOn()) return;
    var ac = ensureSeCtx();
    if (!ac || !seComp || !noiseBuf) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var d = Math.max(0.018, Math.min(0.6, dur || 0.08));
      var pk = Math.max(0.002, vol || 0.28);
      var src = ac.createBufferSource();
      src.buffer = noiseBuf;
      var filt = ac.createBiquadFilter();
      filt.type = filtType || "bandpass";
      filt.frequency.setValueAtTime(Math.max(40, freq0 || 1600), t0);
      if (freq1 && freq1 > 0) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(40, freq1), t0 + d);
      }
      if (qVal) filt.Q.setValueAtTime(qVal, t0);

      var env = ac.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(pk, t0 + Math.min(0.004, d * 0.18));
      env.gain.exponentialRampToValueAtTime(0.0008, t0 + d);

      src.connect(filt);
      filt.connect(env);
      env.connect(seComp);
      src.start(t0);
      src.stop(t0 + d + 0.02);
    } catch (e) { void e; }
  }

  function playCustomSe(key) {
    if (!isAudioOn()) return true;
    var k = String(key || "").toLowerCase();

    // --- プレイヤー攻撃系 ---
    if (k === "atk_sword" || k === "hit") {
      // シュッ（振り抜き）→ ザクッ・ドスッ（芯のある着弾）
      noise(0.055, "highpass", 4200, 0.28, 0.00, 1400, 1.2);
      tone(680, 0.045, "square", 0.16, 0.00, 240, 3800);
      noise(0.085, "bandpass", 1500, 0.44, 0.042, 420, 1.4);
      tone(235, 0.095, "sawtooth", 0.36, 0.042, 58, 1800);
      tone(140, 0.11, "triangle", 0.42, 0.045, 42, 900);
      return true;
    }
    if (k === "atk_staff") {
      // コツン＋魔力のきらめき打撃
      tone(320, 0.055, "triangle", 0.34, 0.00, 120, 2200);
      noise(0.06, "bandpass", 1100, 0.30, 0.02, 520, 1.6);
      tone(740, 0.07, "sine", 0.22, 0.03, 1110, 4600);
      tone(190, 0.09, "square", 0.24, 0.025, 68, 1400);
      return true;
    }
    if (k === "atk_claw") {
      // 素早い2段ひっかき／体当たり
      noise(0.045, "bandpass", 3100, 0.36, 0.00, 950, 1.8);
      tone(440, 0.05, "sawtooth", 0.26, 0.00, 150, 3200);
      noise(0.065, "bandpass", 2400, 0.42, 0.048, 600, 1.5);
      tone(260, 0.09, "square", 0.32, 0.048, 66, 2000);
      return true;
    }
    if (k === "atk_slash") {
      // 斬撃とくぎ（シュパァァン！）
      noise(0.075, "highpass", 5000, 0.36, 0.00, 1600, 1.5);
      tone(1180, 0.07, "sawtooth", 0.24, 0.00, 280, 5000);
      noise(0.11, "bandpass", 2100, 0.48, 0.055, 480, 1.4);
      tone(880, 0.09, "square", 0.26, 0.055, 190, 4200);
      tone(185, 0.14, "triangle", 0.46, 0.06, 44, 1100);
      return true;
    }
    if (k === "atk_quake") {
      // 大地砕き（ゴゴゴ・ドガァン！）
      noise(0.12, "lowpass", 650, 0.40, 0.00, 260, 1.0);
      tone(125, 0.11, "sawtooth", 0.34, 0.00, 55, 600);
      noise(0.22, "lowpass", 920, 0.54, 0.09, 180, 1.1);
      tone(160, 0.22, "triangle", 0.52, 0.09, 34, 700);
      tone(98, 0.18, "square", 0.28, 0.12, 38, 480);
      return true;
    }
    if (k === "atk_multihit") {
      // 連続キック（バシッ・バシッ・ドゴッ！）
      var hits = [0.00, 0.085, 0.175];
      for (var mh = 0; mh < hits.length; mh++) {
        var last = (mh === 2);
        noise(last ? 0.11 : 0.055, "bandpass", last ? 1400 : 2100, last ? 0.50 : 0.36, hits[mh], 420, 1.5);
        tone(last ? 240 : 320, last ? 0.14 : 0.065, "sawtooth", last ? 0.38 : 0.28, hits[mh], last ? 46 : 95, 2200);
        if (last) tone(150, 0.15, "triangle", 0.46, hits[mh], 38, 800);
      }
      return true;
    }
    if (k === "atk_crit" || k === "crit") {
      // 会心の一撃（キィーン！ズバババン！！）
      tone(587.33, 0.045, "square", 0.26, 0.00, 1174.66, 5600);
      tone(880.00, 0.055, "square", 0.28, 0.035, 1760.00, 6200);
      noise(0.11, "bandpass", 2600, 0.50, 0.065, 620, 1.2);
      noise(0.18, "lowpass", 1200, 0.52, 0.09, 220, 1.0);
      tone(290, 0.18, "sawtooth", 0.42, 0.065, 42, 2400);
      tone(180, 0.24, "triangle", 0.54, 0.075, 34, 900);
      tone(1318.51, 0.22, "sine", 0.24, 0.07, 1318.51, 6000);
      return true;
    }
    if (k === "atk_finish") {
      // とどめの一撃クイズ炸裂！
      var fUp = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      for (var fi = 0; fi < fUp.length; fi++) {
        tone(fUp[fi], 0.065, "square", 0.24, fi * 0.032, fUp[fi] * 1.04, 5800);
      }
      noise(0.08, "highpass", 4600, 0.42, 0.15, 1200, 1.3);
      noise(0.28, "lowpass", 1500, 0.56, 0.19, 180, 0.9);
      tone(320, 0.26, "sawtooth", 0.44, 0.19, 36, 2200);
      tone(160, 0.30, "triangle", 0.58, 0.19, 30, 800);
      tone(1567.98, 0.30, "sine", 0.26, 0.20, 1046.50, 6200);
      return true;
    }
    if (k === "atk_miss") {
      // 空振り（シュッ…スカッ）
      noise(0.09, "bandpass", 1800, 0.22, 0.00, 620, 2.2);
      tone(340, 0.10, "triangle", 0.18, 0.02, 175, 1400);
      return true;
    }

    // --- じゅもん・魔法攻撃系 ---
    if (k === "atk_fire") {
      // 炎系（ボワァッ・バチバチ！）
      noise(0.26, "bandpass", 520, 0.48, 0.00, 1950, 1.1);
      noise(0.22, "lowpass", 1100, 0.42, 0.10, 240, 0.9);
      tone(180, 0.18, "sawtooth", 0.26, 0.02, 92, 950);
      tone(920, 0.04, "square", 0.14, 0.07, 420, 3200);
      tone(1140, 0.04, "square", 0.14, 0.13, 520, 3200);
      return true;
    }
    if (k === "atk_flash") {
      // 閃光・色彩の光（キラララ・パァン！）
      var fl = [659.25, 880, 1174.66, 1567.98];
      for (var j = 0; j < fl.length; j++) {
        tone(fl[j], 0.09, "triangle", 0.26, j * 0.036, fl[j] * 1.12, 6000);
      }
      noise(0.14, "highpass", 2800, 0.36, 0.11, 900, 1.2);
      tone(420, 0.14, "sawtooth", 0.24, 0.11, 110, 2600);
      return true;
    }
    if (k === "atk_thunder") {
      // 雷撃系（バリバリッ・ドォォン！）
      var zaps = [0.00, 0.04, 0.08, 0.12];
      for (var z = 0; z < zaps.length; z++) {
        tone(z % 2 === 0 ? 1480 : 980, 0.042, "square", 0.28, zaps[z], 340, 5600);
        noise(0.045, "highpass", 3400, 0.38, zaps[z], 1200, 1.8);
      }
      noise(0.30, "lowpass", 1400, 0.56, 0.14, 170, 0.9);
      tone(210, 0.28, "sawtooth", 0.42, 0.14, 34, 1200);
      tone(130, 0.32, "triangle", 0.54, 0.15, 28, 700);
      return true;
    }
    if (k === "atk_nova") {
      // 極大光線・神域魔法（荘厳チャージ → 轟音解放）
      var ch = [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      for (var ci = 0; ci < ch.length; ci++) {
        tone(ch[ci], 0.11, "sawtooth", 0.20, ci * 0.032, ch[ci] * 1.08, 4800);
        tone(ch[ci] * 0.5, 0.12, "triangle", 0.18, ci * 0.032, 0, 2400);
      }
      noise(0.36, "lowpass", 2200, 0.56, 0.20, 220, 0.8);
      tone(260, 0.34, "sawtooth", 0.40, 0.20, 36, 1800);
      tone(1046.5, 0.38, "sine", 0.28, 0.21, 523.25, 6000);
      tone(1567.98, 0.36, "sine", 0.22, 0.22, 783.99, 6000);
      return true;
    }
    if (k === "atk_sonic") {
      // 言葉・音波系（うねる衝撃波）
      var sn = [520, 740, 480, 820, 420];
      for (var si = 0; si < sn.length; si++) {
        tone(sn[si], 0.065, "triangle", 0.30, si * 0.038, sn[si] * 1.25, 4200);
      }
      noise(0.12, "bandpass", 1600, 0.32, 0.14, 520, 2.5);
      tone(220, 0.12, "sine", 0.36, 0.14, 72, 1200);
      return true;
    }

    // --- ★ひらめき攻撃（ダメージ着弾時） ---
    if (k === "atk_spark_1" || k === "atk_spark_2" || k === "atk_spark_3" || k === "atk_spark_4" || k === "atk_weak") {
      var lv = k === "atk_weak" ? 4 : parseInt(k.slice(-1), 10) || 1;
      var arp = lv === 1 ? [587.33, 880] :
                lv === 2 ? [523.25, 783.99, 1046.5] :
                lv === 3 ? [587.33, 880, 1174.66, 1479.98] :
                           [523.25, 659.25, 783.99, 1046.5, 1567.98];
      for (var ai = 0; ai < arp.length; ai++) {
        tone(arp[ai], 0.085, "square", 0.20 + lv * 0.02, ai * 0.03, arp[ai] * 1.03, 5400);
      }
      var impDelay = arp.length * 0.03;
      noise(0.11 + lv * 0.03, "bandpass", 1900, 0.42 + lv * 0.03, impDelay, 380, 1.2);
      tone(240 + lv * 20, 0.14 + lv * 0.03, "sawtooth", 0.36, impDelay, 42, 2200);
      tone(150, 0.18 + lv * 0.03, "triangle", 0.48, impDelay, 34, 900);
      if (k === "atk_weak") {
        // 弱点2倍ブレイクの追加フラッシュベル
        tone(1760, 0.24, "sine", 0.26, impDelay + 0.02, 2093, 6400);
        noise(0.16, "highpass", 3600, 0.34, impDelay + 0.03, 1200, 1.4);
      }
      return true;
    }

    // --- 補助・蘇生・タイマー ---
    if (k === "buff_atk") {
      var ba = [392, 493.88, 587.33, 783.99];
      for (var bi = 0; bi < ba.length; bi++) {
        tone(ba[bi], bi === 3 ? 0.22 : 0.075, "sawtooth", 0.24, bi * 0.065, 0, 2600);
        tone(ba[bi] * 0.5, bi === 3 ? 0.22 : 0.075, "triangle", 0.20, bi * 0.065, 0, 1400);
      }
      return true;
    }
    if (k === "buff_def") {
      tone(440, 0.08, "triangle", 0.28, 0.00, 659.25, 3400);
      tone(659.25, 0.08, "square", 0.20, 0.065, 880, 3400);
      tone(880, 0.22, "sine", 0.28, 0.13, 880, 4800);
      tone(220, 0.18, "triangle", 0.26, 0.13, 196, 1000);
      return true;
    }
    if (k === "revive") {
      var rv = [392, 523.25, 659.25, 783.99, 1046.5, 1318.51];
      for (var ri = 0; ri < rv.length; ri++) {
        tone(rv[ri], ri === 5 ? 0.36 : 0.12, "triangle", 0.26, ri * 0.07, 0, 4600);
        tone(rv[ri] * 2, 0.16, "sine", 0.12, ri * 0.07 + 0.01, 0, 6000);
      }
      return true;
    }
    if (k === "timer_tick") {
      tone(1046.5, 0.032, "sine", 0.16, 0.00, 880, 3200);
      return true;
    }

    // --- 敵からの被弾系（2連・重低音パルスでクラシックRPG風の手応え） ---
    if (k === "dmg_normal" || k === "damage") {
      noise(0.055, "lowpass", 1100, 0.44, 0.00, 320, 1.0);
      tone(155, 0.065, "sawtooth", 0.38, 0.00, 52, 950);
      noise(0.11, "lowpass", 880, 0.50, 0.062, 180, 1.0);
      tone(128, 0.13, "triangle", 0.52, 0.062, 36, 700);
      tone(96, 0.11, "square", 0.28, 0.065, 38, 520);
      return true;
    }
    if (k === "dmg_claw") {
      noise(0.045, "bandpass", 2500, 0.40, 0.00, 700, 1.6);
      tone(290, 0.055, "sawtooth", 0.32, 0.00, 82, 1800);
      noise(0.095, "lowpass", 1050, 0.48, 0.052, 220, 1.0);
      tone(145, 0.12, "triangle", 0.50, 0.052, 38, 800);
      return true;
    }
    if (k === "dmg_slash") {
      noise(0.06, "highpass", 3600, 0.36, 0.00, 1100, 1.4);
      tone(540, 0.055, "sawtooth", 0.28, 0.00, 140, 2600);
      noise(0.11, "lowpass", 980, 0.50, 0.058, 200, 1.0);
      tone(138, 0.13, "square", 0.32, 0.058, 40, 750);
      return true;
    }
    if (k === "dmg_heavy") {
      // 痛恨・強打・ボス攻撃（ズドォォン！）
      noise(0.08, "lowpass", 1200, 0.52, 0.00, 260, 0.9);
      tone(175, 0.09, "sawtooth", 0.44, 0.00, 44, 900);
      noise(0.24, "lowpass", 780, 0.58, 0.075, 130, 0.9);
      tone(118, 0.24, "triangle", 0.60, 0.075, 28, 600);
      tone(84, 0.20, "square", 0.34, 0.085, 30, 420);
      return true;
    }
    if (k === "dmg_magic") {
      tone(460, 0.07, "square", 0.24, 0.00, 180, 2400);
      noise(0.12, "bandpass", 960, 0.44, 0.055, 240, 1.2);
      tone(142, 0.13, "sawtooth", 0.38, 0.055, 42, 950);
      return true;
    }
    if (k === "dmg_fire") {
      noise(0.20, "bandpass", 620, 0.48, 0.00, 1550, 1.1);
      noise(0.18, "lowpass", 820, 0.52, 0.08, 170, 0.9);
      tone(132, 0.16, "sawtooth", 0.38, 0.08, 38, 780);
      return true;
    }
    if (k === "dmg_thunder") {
      tone(1120, 0.04, "square", 0.28, 0.00, 280, 4200);
      tone(840, 0.04, "square", 0.28, 0.045, 220, 4200);
      noise(0.22, "lowpass", 1100, 0.54, 0.085, 160, 0.9);
      tone(135, 0.20, "triangle", 0.56, 0.085, 30, 680);
      return true;
    }
    if (k === "dmg_beam") {
      tone(980, 0.10, "sawtooth", 0.26, 0.00, 260, 4200);
      noise(0.18, "lowpass", 1250, 0.52, 0.08, 190, 1.0);
      tone(140, 0.18, "triangle", 0.54, 0.08, 32, 750);
      return true;
    }
    if (k === "dmg_sonic") {
      tone(620, 0.06, "triangle", 0.28, 0.00, 310, 2800);
      tone(520, 0.06, "triangle", 0.28, 0.055, 220, 2400);
      noise(0.12, "lowpass", 880, 0.46, 0.095, 200, 1.1);
      tone(130, 0.13, "sawtooth", 0.36, 0.095, 42, 820);
      return true;
    }
    if (k === "dmg_multi") {
      var ds = [0.00, 0.075, 0.15];
      for (var di = 0; di < ds.length; di++) {
        noise(0.07, "lowpass", 950, 0.44, ds[di], 210, 1.0);
        tone(150 - di * 14, 0.08, "sawtooth", 0.36, ds[di], 42, 850);
      }
      return true;
    }
    if (k === "dmg_guard") {
      // ぼうぎょ軽減（ガッ・ドン！）
      tone(420, 0.05, "square", 0.22, 0.00, 210, 1800);
      noise(0.07, "bandpass", 900, 0.32, 0.015, 320, 2.0);
      tone(110, 0.08, "triangle", 0.34, 0.02, 55, 620);
      return true;
    }
    if (k === "dmg_block") {
      // ひらめき障壁で完全無効化（ガキィーン！キラン！）
      tone(783.99, 0.06, "square", 0.26, 0.00, 1046.5, 5200);
      noise(0.05, "highpass", 3200, 0.30, 0.00, 1800, 1.8);
      tone(1318.51, 0.16, "sine", 0.30, 0.05, 1567.98, 6400);
      tone(1567.98, 0.22, "triangle", 0.22, 0.09, 2093, 6400);
      return true;
    }
    if (k === "ally_ko") {
      // ちからつきた（下降する短い終止音）
      var ko = [293.66, 261.63, 220.00, 164.81];
      for (var ki = 0; ki < ko.length; ki++) {
        tone(ko[ki], ki === 3 ? 0.28 : 0.09, "sawtooth", 0.26, 0.18 + ki * 0.085, ko[ki] * 0.94, 1100);
      }
      return true;
    }
    return false;
  }

  function classifySkillKey(skillName, forDamage) {
    var s = String(skillName || "");
    if (!s) return forDamage ? "dmg_normal" : "atk_sword";
    if (/ひばな|ほのお|炎|火|紅蓮|灼熱|れんごく|フレア/.test(s)) return forDamage ? "dmg_fire" : "atk_fire";
    if (/雷|らいめい|でんりゅう|ほしづち|サンダ/.test(s)) return forDamage ? "dmg_thunder" : "atk_thunder";
    if (/統合の光|極光|アストラル|ノヴァ/.test(s)) return forDamage ? "dmg_beam" : "atk_nova";
    if (/せんこう|閃光|いろどり|光/.test(s)) return forDamage ? "dmg_beam" : "atk_flash";
    if (/ことだま|スピーチ|波|調べ|音/.test(s)) return forDamage ? "dmg_sonic" : "atk_sonic";
    if (/斬り|切り|剣|スラッシュ/.test(s)) return forDamage ? "dmg_slash" : "atk_slash";
    if (/砕き|ちけい|岩|震|クラッシュ/.test(s)) return forDamage ? "dmg_heavy" : "atk_quake";
    if (/れんぞく|連続|キック|連撃/.test(s)) return forDamage ? "dmg_multi" : "atk_multihit";
    return forDamage ? "dmg_magic" : "atk_flash";
  }

  function playAttackSE(info) {
    info = info || {};
    if (info.finish) { playCustomSe("atk_finish"); return; }
    if (info.crit) { playCustomSe("atk_crit"); return; }
    if (info.kind === "hirameki") {
      if (info.weak) { playCustomSe("atk_weak"); return; }
      var t = Math.max(1, Math.min(4, Number(info.tier) || 1));
      playCustomSe("atk_spark_" + t);
      return;
    }
    if (info.kind === "magic" || info.kind === "phys") {
      playCustomSe(classifySkillKey(info.skill, false));
      return;
    }
    // 通常攻撃: 装備武器またはキャラ種別で鳴らし分け
    var u = info.unit || {};
    var wp = String(u.weapon || (u.equip && u.equip.weapon) || "");
    if (/剣|ソード|ブレード/.test(wp)) {
      playCustomSe("atk_sword");
    } else if (/杖|タクト|ロッド|ワンド/.test(wp)) {
      playCustomSe("atk_staff");
    } else if (u.isMonster || u.speciesId) {
      playCustomSe("atk_claw");
    } else {
      playCustomSe("atk_sword");
    }
  }

  function playDamageSE(info) {
    info = info || {};
    if (info.blocked) { playCustomSe("dmg_block"); return; }
    var tgt = info.target || {};
    var maxHp = Math.max(1, Number(tgt.maxHp) || 30);
    var ratio = (Number(info.dmg) || 0) / maxHp;
    var enemy = info.enemy || {};
    var shape = String((enemy.species && enemy.species.shape) || enemy.shape || "");

    if (info.defending && ratio < 0.35) {
      playCustomSe("dmg_guard");
    } else if (info.skill) {
      playCustomSe(classifySkillKey(info.skill, true));
    } else if (ratio >= 0.35 || enemy.isBoss || enemy.isLastBoss || enemy.isSuperBoss || /golem|boss|demon|omega|super_/.test(shape)) {
      playCustomSe("dmg_heavy");
    } else if (/knight/.test(shape)) {
      playCustomSe("dmg_slash");
    } else if (/wolf|bat|bird|dragon|phoenix/.test(shape)) {
      playCustomSe("dmg_claw");
    } else if (/mage|orb|flask|palette/.test(shape)) {
      playCustomSe("dmg_magic");
    } else {
      playCustomSe("dmg_normal");
    }
    if (info.ko) {
      playCustomSe("ally_ko");
    }
  }

  function attachAudioHooks() {
    var A = window.SL.Audio;
    if (!A || A._v12SeHooked) return;
    A._v12SeHooked = true;
    var origPlaySE = A.playSE;
    var origUnlock = A.unlock;

    A.unlock = function() {
      ensureSeCtx();
      if (typeof origUnlock === "function") return origUnlock.apply(this, arguments);
    };
    A.playSE = function(name) {
      if (playCustomSe(name)) return;
      if (typeof origPlaySE === "function") return origPlaySE.apply(this, arguments);
    };
    A.playAttackSE = playAttackSE;
    A.playDamageSE = playDamageSE;
  }

  attachAudioHooks();
  ["pointerdown", "touchstart", "mousedown", "keydown"].forEach(function(ev) {
    document.addEventListener(ev, ensureSeCtx, { passive: true });
  });

  // =========================================================================
  // B. 学年・文字数・思考段階に応じたクイズ制限時間の自動算出
  //    標準（下限）15秒 / 上限90秒
  // =========================================================================
  var GRADE_CPS = {
    "小1": 3.0, "小2": 4.0, "小3": 5.0,
    "小4": 6.0, "小5": 7.0, "小6": 8.0,
    "中1": 9.0, "中2": 10.0, "中3": 10.5,
    "先生・大人": 12.0
  };
  var TIER_THINK_SEC = { 1: 6, 2: 8, 3: 10, 4: 12 };

  function extractGradeTag(str) {
    var m = /(小[1-6]|中[1-3])/.exec(String(str || ""));
    return m ? m[1] : null;
  }

  function countEffectiveChars(text) {
    var s = String(text || "");
    var enWords = s.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
    var numTokens = s.match(/\d+(?:\.\d+)?/g) || [];
    var stripped = s
      .replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, "")
      .replace(/\d+(?:\.\d+)?/g, "")
      .replace(/[\s 、。,.・()（）「」『』【】！？!?：:；;]/g, "");
    return {
      effective: stripped.length + enWords.length * 3.2 + numTokens.length * 1.8,
      displayLen: s.replace(/\s+/g, "").length,
      numCount: numTokens.length,
      hasFormula: /[＋+\-−×÷＝=√²³%]/.test(s)
    };
  }

  window.SL.calcQuizTimeLimit = function(quiz, opts, tierNum) {
    opts = opts || {};
    var baseMin = Math.max(15, Number(opts.timeLimitSec) || 15);
    var st = (window.SL.State && window.SL.State.get) ? window.SL.State.get() : null;
    var pGrade = (st && st.playerGrade) ? st.playerGrade : "中1";
    var qGrade = extractGradeTag(quiz && quiz.meta && quiz.meta.gradeLabel);

    // 児童生徒は自分の所属学年の読む速さを優先。先生・大人は問題学年ペースを優先。
    var effGrade = (pGrade && GRADE_CPS[pGrade] && pGrade !== "先生・大人")
      ? pGrade
      : (qGrade || pGrade || "中1");
    var cps = GRADE_CPS[effGrade] || 9.0;

    var qText = String((quiz && quiz.question) || "");
    var cList = (quiz && Array.isArray(quiz.choices)) ? quiz.choices : [];
    var allText = qText;
    for (var i = 0; i < cList.length; i++) {
      var ct = (cList[i] && typeof cList[i] === "object") ? cList[i].text : cList[i];
      allText += " " + String(ct || "");
    }

    var stats = countEffectiveChars(allText);
    var readSec = stats.effective / cps;
    var tier = Math.max(1, Math.min(4, Number(tierNum || (quiz && quiz.diff) || 1)));
    var thinkSec = TIER_THINK_SEC[tier] || 6;

    var subj = String((quiz && quiz.meta && quiz.meta.subject) || "");
    var isCalc = (/算数|数学|理科/.test(subj) && (stats.hasFormula || stats.numCount >= 3));
    var calcBonus = isCalc ? 5 : 0;

    var computed = Math.ceil(readSec + thinkSec + calcBonus);
    var finalSec = Math.max(baseMin, Math.min(90, computed));
    return {
      sec: finalSec,
      grade: effGrade,
      chars: stats.displayLen,
      label: effGrade + "目安・" + stats.displayLen + "字"
    };
  };

  // =========================================================================
  // C. デバイス自動判定レスポンシブ＆全画面表示コントロール
  // =========================================================================
  function isTouchPrimary() {
    var coarse = false;
    try { coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches; } catch (e) { void e; }
    return coarse || (("ontouchstart" in window) && (navigator.maxTouchPoints || 0) > 0 && window.innerWidth < 1180);
  }

  function applyDeviceLayout() {
    var w = window.innerWidth || document.documentElement.clientWidth || 360;
    var h = window.innerHeight || document.documentElement.clientHeight || 640;
    var body = document.body;
    if (!body) return;

    var touch = isTouchPrimary();
    var isLandscape = w > h;
    var mode = "device-mobile";
    if (!touch && w >= 860) {
      mode = "device-pc";
    } else if (w >= 640 && h >= 520) {
      mode = "device-tablet";
    }

    body.classList.remove("device-pc", "device-tablet", "device-mobile", "orient-landscape", "orient-portrait");
    body.classList.add(mode, isLandscape ? "orient-landscape" : "orient-portrait");

    // ユーザーが手動切替していない場合のみ、PCでは仮想パッドを自動OFF
    var gp = document.getElementById("gamepad");
    var pb = document.getElementById("btn-pad");
    if (gp && pb && gp.dataset.userToggled !== "1") {
      var shouldHide = false; // v12-joystick: PCでも初期表示ON
      gp.classList.toggle("hidden", shouldHide);
      pb.textContent = shouldHide ? "パッド:OFF" : "パッド:ON";
      pb.classList.toggle("active", !shouldHide);
    }

    if (window.SL && typeof window.SL.syncViewport === "function") {
      window.SL.syncViewport();
    }
  }

  function installFullscreenButton() {
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl || document.getElementById("btn-fullscreen")) return;
    var fsSupported = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled ||
      (document.documentElement && (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)));
    if (!fsSupported) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-fullscreen";
    btn.className = "top-btn";
    btn.title = "ブラウザの全画面表示を切り替え";
    btn.textContent = "⛶ 全画面";

    var exitBtn = document.getElementById("btn-exit");
    if (exitBtn && exitBtn.parentNode === ctrl) {
      ctrl.insertBefore(btn, exitBtn);
    } else {
      ctrl.appendChild(btn);
    }

    function syncFsBtn() {
      var active = !!(document.fullscreenElement || document.webkitFullscreenElement);
      btn.textContent = active ? "⛶ 解除" : "⛶ 全画面";
      btn.classList.toggle("active", active);
      setTimeout(function() {
        applyDeviceLayout();
        try { window.dispatchEvent(new Event("resize")); } catch (e) { void e; }
      }, 60);
    }

    btn.addEventListener("click", function() {
      var active = !!(document.fullscreenElement || document.webkitFullscreenElement);
      try {
        if (!active) {
          var el = document.documentElement;
          if (el.requestFullscreen) {
            var p = el.requestFullscreen();
            if (p && p.catch) p.catch(function (e) { void e; });
          } else if (el.webkitRequestFullscreen) {
            el.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            var p2 = document.exitFullscreen();
            if (p2 && p2.catch) p2.catch(function (e) { void e; });
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      } catch (e) { void e; }
    });

    document.addEventListener("fullscreenchange", syncFsBtn);
    document.addEventListener("webkitfullscreenchange", syncFsBtn);
  }

  function bootUx() {
    attachAudioHooks();
    var gp = document.getElementById("gamepad");
    var pb = document.getElementById("btn-pad");
    if (pb && gp && !pb._v12UxBound) {
      pb._v12UxBound = true;
      pb.addEventListener("click", function() {
        gp.dataset.userToggled = "1";
        setTimeout(function() {
          if (window.SL && typeof window.SL.syncViewport === "function") window.SL.syncViewport();
          try { window.dispatchEvent(new Event("resize")); } catch (e) { void e; }
        }, 30);
      });
    }
    installFullscreenButton();
    applyDeviceLayout();
    setTimeout(applyDeviceLayout, 180);
  }

  window.addEventListener("resize", function() {
    applyDeviceLayout();
  });
  window.addEventListener("orientationchange", function() {
    setTimeout(applyDeviceLayout, 140);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootUx);
  } else {
    bootUx();
  }
})();
