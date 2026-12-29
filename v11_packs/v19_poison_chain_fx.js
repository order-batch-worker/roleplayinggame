/* v19_poison_chain_fx.js - Phase 121: Flashy Chain/Shiny FX & Complete Poison System */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V19PoisonChain && SL.V19PoisonChain._ver >= 1) return;

  var STYLE_ID = "v19-p121-poison-chain-style";
  var CHAIN_HUD_ID = "v19-p121-chain-hud";
  var CUTIN_ID = "v19-p121-cutin";
  var FIELD_BAR_ID = "v19-p121-field-poison-bar";
  var FLASH_ID = "v19-p121-poison-flash";
  var FLOAT_ID = "v19-p121-poison-float";

  function getState() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }
  function getItemDef(name) {
    try { return (SL.State && SL.State.ITEM_DEFS && name) ? SL.State.ITEM_DEFS[name] : null; } catch (_) { return null; }
  }
  function isInBattle() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
      var ov = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
      return !!(ov && ov.classList && ov.classList.contains("open"));
    } catch (_) { return false; }
  }
  function isInTitle() {
    try {
      if (SL.Engine && typeof SL.Engine.isInTitle === "function" && SL.Engine.isInTitle()) return true;
      var t = typeof document !== "undefined" ? document.getElementById("title-overlay") : null;
      return !!(t && !t.classList.contains("hidden"));
    } catch (_) { return false; }
  }

  // --- WebAudio 専用SE（チェイン・きらめき・毒・毒回避・解毒） ---
  var _lastSeAt = {};
  function playSynthSE(kind) {
    try {
      var _seNow = Date.now();
      var _minGap = (kind === "swamp") ? 60 : 110;
      if (_lastSeAt[kind] && (_seNow - _lastSeAt[kind]) < _minGap) return;
      _lastSeAt[kind] = _seNow;
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = (SL._getSharedAudioCtx && SL._getSharedAudioCtx()) || (SL._p121AudioCtx || (SL._p121AudioCtx = new AC()));
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume().catch(function (e) { void e; });
      var now = ctx.currentTime + 0.01;
      function tone(freq, start, dur, type, gainVal, endFreq) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = type || "triangle";
        o.frequency.setValueAtTime(freq, now + start);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + start + dur);
        g.gain.setValueAtTime(0.0001, now + start);
        g.gain.linearRampToValueAtTime(gainVal || 0.16, now + start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        o.connect(g); g.connect(ctx.destination);
        o.onended = function () { try { o.disconnect(); g.disconnect(); } catch (err) { void err; } };
        o.start(now + start); o.stop(now + start + dur + 0.03);
      }
      if (kind === "shiny") {
        [[1046.5, 0], [1318.5, 0.06], [1567.98, 0.12], [2093, 0.18], [2637, 0.25]].forEach(function (n) {
          tone(n[0], n[1], 0.24, "sine", 0.16);
          tone(n[0] * 1.5, n[1] + 0.02, 0.14, "triangle", 0.08);
        });
      } else if (kind === "chain_fever") {
        [[523.25, 0], [659.25, 0.05], [783.99, 0.10], [1046.5, 0.16], [1318.5, 0.23], [1567.98, 0.31]].forEach(function (n) {
          tone(n[0], n[1], 0.26, "sawtooth", 0.11);
          tone(n[0] * 2, n[1], 0.22, "triangle", 0.09);
        });
      } else if (kind === "chain_up") {
        tone(659.25, 0, 0.14, "triangle", 0.13);
        tone(880, 0.07, 0.18, "triangle", 0.14);
        tone(1174.66, 0.14, 0.22, "sine", 0.14);
      } else if (kind === "poison") {
        tone(220, 0, 0.16, "sawtooth", 0.13, 130);
        tone(175, 0.09, 0.18, "triangle", 0.12, 95);
        tone(310, 0.16, 0.12, "sine", 0.09, 180);
      } else if (kind === "poison_evade") {
        tone(740, 0, 0.09, "sine", 0.12, 1180);
        tone(987, 0.06, 0.12, "triangle", 0.12, 1480);
      } else if (kind === "antidote") {
        [[587.33, 0], [783.99, 0.06], [987.77, 0.12], [1174.66, 0.18]].forEach(function (n) {
          tone(n[0], n[1], 0.20, "sine", 0.13);
        });
      } else if (kind === "swamp") {
        tone(150, 0, 0.15, "sawtooth", 0.13, 82);
        tone(112, 0.07, 0.16, "square", 0.07, 68);
      }
    } catch (e) { void e; }
  }

  // --- スタイル注入（派手なチェインHUD・虹色きらめき・毒エフェクト・フィールド解毒バー） ---
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "@keyframes v19ChainFlame { 0%,100%{transform:scale(1);box-shadow:0 0 12px rgba(249,115,22,.65),inset 0 0 10px rgba(254,240,138,.22);} 50%{transform:scale(1.03);box-shadow:0 0 24px rgba(250,204,21,.95),inset 0 0 16px rgba(254,240,138,.42);} }",
      "@keyframes v19AuroraPulse { 0%{filter:hue-rotate(0deg);box-shadow:0 0 18px #f472b6,0 0 32px #38bdf8;} 50%{filter:hue-rotate(90deg);box-shadow:0 0 28px #facc15,0 0 42px #a855f7;} 100%{filter:hue-rotate(360deg);box-shadow:0 0 18px #f472b6,0 0 32px #38bdf8;} }",
      "@keyframes v19ShinyAura { 0%{filter:drop-shadow(0 0 8px #fde047) drop-shadow(0 0 16px #38bdf8) brightness(1.08);} 33%{filter:drop-shadow(0 0 14px #f472b6) drop-shadow(0 0 22px #facc15) brightness(1.22);} 66%{filter:drop-shadow(0 0 14px #34d399) drop-shadow(0 0 22px #c084fc) brightness(1.16);} 100%{filter:drop-shadow(0 0 8px #fde047) drop-shadow(0 0 16px #38bdf8) brightness(1.08);} }",
      "@keyframes v19PoisonPulse { 0%,100%{box-shadow:0 0 0 1px rgba(192,132,252,.7),0 0 12px rgba(147,51,234,.55);} 50%{box-shadow:0 0 0 2px rgba(232,121,249,.95),0 0 20px rgba(168,85,247,.88);} }",
      "@keyframes v19CutinSlide { 0%{opacity:0;transform:translate(-50%,-50%) scale(.72) skewX(-10deg);} 16%{opacity:1;transform:translate(-50%,-50%) scale(1.06) skewX(-6deg);} 82%{opacity:1;transform:translate(-50%,-50%) scale(1.0) skewX(-4deg);} 100%{opacity:0;transform:translate(-50%,-58%) scale(1.12) skewX(0deg);} }",
      "@keyframes v19SparkFall { 0%{opacity:1;transform:translate(0,0) scale(1) rotate(0deg);} 100%{opacity:0;transform:translate(var(--tx),var(--ty)) scale(.2) rotate(320deg);} }",
      "@keyframes v19PoisonFlashAnim { 0%{opacity:.68;} 100%{opacity:0;} }",
      "#" + CHAIN_HUD_ID + "{position:fixed;top:clamp(42px,5.6dvh,56px);right:clamp(8px,1.6vw,18px);z-index:120;display:none;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;}",
      "#" + CHAIN_HUD_ID + ".show{display:flex;}",
      ".v19-chain-pill{padding:4px 11px;border-radius:999px;font-weight:900;font-size:clamp(11px,1.25vw,13px);letter-spacing:.03em;color:#fff;border:2px solid #fbbf24;background:linear-gradient(135deg,rgba(194,65,12,.94),rgba(234,88,12,.92),rgba(202,138,4,.92));text-shadow:0 1px 3px rgba(0,0,0,.75);animation:v19ChainFlame 1.35s ease-in-out infinite;}",
      ".v19-chain-pill.fever{border-color:#fde047;background:linear-gradient(135deg,#dc2626,#ea580c,#f59e0b,#eab308);font-size:clamp(12px,1.35vw,14px);}",
      ".v19-chain-pill.aurora{border-color:#fff;background:linear-gradient(120deg,#ec4899,#8b5cf6,#06b6d4,#facc15);animation:v19AuroraPulse 2.6s linear infinite;}",
      ".v19-ward-pill{padding:3px 9px;border-radius:999px;font-weight:800;font-size:11px;color:#ecfeff;border:1.5px solid #67e8f9;background:linear-gradient(135deg,rgba(14,116,144,.9),rgba(107,33,168,.85));box-shadow:0 0 10px rgba(34,211,238,.55);}",
      "#" + CUTIN_ID + "{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%);z-index:9995;pointer-events:none;min-width:min(88vw,460px);padding:12px 24px;border-radius:16px;text-align:center;color:#fff;font-weight:900;border:2.5px solid #fde047;box-shadow:0 12px 40px rgba(0,0,0,.65),0 0 32px rgba(250,204,21,.75);display:none;}",
      "#" + CUTIN_ID + ".play{display:block;animation:v19CutinSlide 1.75s cubic-bezier(.16,1,.3,1) forwards;}",
      "#" + CUTIN_ID + ".shiny{background:linear-gradient(125deg,rgba(14,165,233,.94),rgba(168,85,247,.94),rgba(236,72,153,.94),rgba(234,179,8,.94));border-color:#fff;}",
      "#" + CUTIN_ID + ".fever{background:linear-gradient(125deg,rgba(185,28,28,.95),rgba(234,88,12,.95),rgba(217,119,6,.95));border-color:#fef08a;}",
      "#" + CUTIN_ID + ".poison{background:linear-gradient(125deg,rgba(59,7,100,.95),rgba(126,34,206,.95),rgba(88,28,135,.95));border-color:#e879f9;}",
      ".v19-cutin-title{font-size:clamp(16px,2.5vw,24px);text-shadow:0 2px 8px rgba(0,0,0,.75);letter-spacing:.05em;}",
      ".v19-cutin-sub{font-size:clamp(11px,1.4vw,14px);color:#fef9c3;margin-top:2px;font-weight:800;}",
      ".v19-spark-dot{position:fixed;z-index:9996;pointer-events:none;font-size:16px;animation:v19SparkFall .95s ease-out forwards;}",
      ".v19-shiny-glow{animation:v19ShinyAura 1.5s ease-in-out infinite!important;}",
      ".v19-shiny-card{border-color:#fde047!important;background:linear-gradient(160deg,rgba(250,204,21,.22),rgba(168,85,247,.20),rgba(56,189,248,.18))!important;box-shadow:0 0 18px rgba(250,204,21,.65),inset 0 0 12px rgba(244,114,182,.25)!important;}",
      ".v19-poison-card{animation:v19PoisonPulse 1.4s ease-in-out infinite!important;background:linear-gradient(180deg,rgba(88,28,135,.48),rgba(30,27,75,.72))!important;}",
      ".v19-poison-tag{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:999px;background:linear-gradient(135deg,#9333ea,#6b21a8);border:1px solid #f0abfc;color:#fdf4ff;font-size:9.5px;font-weight:900;margin-left:4px;vertical-align:middle;}",
      "#" + FLASH_ID + "{position:fixed;inset:0;z-index:9990;pointer-events:none;background:radial-gradient(circle,rgba(192,132,252,.28),rgba(107,33,168,.66));opacity:0;contain:strict;will-change:opacity;}",
      "#" + FLOAT_ID + "{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9991;pointer-events:none;padding:4px 12px;border-radius:999px;background:rgba(46,16,101,.88);border:1.5px solid #e879f9;color:#fdf4ff;font-weight:900;font-size:clamp(13px,1.8vw,16px);text-shadow:0 1px 4px rgba(0,0,0,.85);box-shadow:0 4px 16px rgba(147,51,234,.55);opacity:0;white-space:nowrap;contain:layout style;will-change:transform,opacity;}",
      "#" + FLASH_ID + ".flash{animation:v19PoisonFlashAnim .36s ease-out forwards;}",
      "#" + FIELD_BAR_ID + "{position:fixed;left:50%;bottom:clamp(158px,24dvh,196px);transform:translateX(-50%);z-index:115;display:none;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;padding:4px 10px;border-radius:14px;background:rgba(24,10,46,.92);border:1.5px solid #c084fc;box-shadow:0 4px 16px rgba(88,28,135,.5);max-width:94vw;contain:layout style;}",
      "#" + FIELD_BAR_ID + ".show{display:flex;}",
      ".v19-fbtn{appearance:none;border:1.5px solid #e879f9;background:linear-gradient(180deg,#6b21a8,#3b0764);color:#fff;font-weight:800;font-size:11.5px;padding:4px 9px;border-radius:9px;cursor:pointer;white-space:nowrap;}",
      ".v19-fbtn.safe{border-color:#67e8f9;background:linear-gradient(180deg,#0e7490,#164e63);}"
    ].join("\n");
    document.head.appendChild(s);
  }

  function spawnSparkBurst(count, paletteIcons) {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var icons = paletteIcons || ["✨", "🌟", "⭐", "💎", "🔥"];
    var n = Math.min(28, Math.max(8, count || 16));
    var cx = window.innerWidth * 0.5;
    var cy = window.innerHeight * 0.36;
    for (var i = 0; i < n; i++) {
      var dot = document.createElement("div");
      dot.className = "v19-spark-dot";
      dot.textContent = icons[i % icons.length];
      var ang = (Math.PI * 2 * i) / n + (Math.random() * 0.35);
      var dist = 75 + Math.random() * 145;
      dot.style.left = (cx + (Math.random() - 0.5) * 90) + "px";
      dot.style.top = (cy + (Math.random() - 0.5) * 40) + "px";
      dot.style.setProperty("--tx", Math.round(Math.cos(ang) * dist) + "px");
      dot.style.setProperty("--ty", Math.round(Math.sin(ang) * dist - 20) + "px");
      document.body.appendChild(dot);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 980); })(dot);
    }
  }

  function showCutin(title, sub, theme, burstIcons) {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var el = document.getElementById(CUTIN_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = CUTIN_ID;
      document.body.appendChild(el);
    }
    el.className = "";
    p19Clr(el);
    el.appendChild(p19Mk("div", { className: "v19-cutin-title" }, String(title == null ? "" : title)));
    if (sub) el.appendChild(p19Mk("div", { className: "v19-cutin-sub" }, String(sub)));
    void el.offsetWidth;
    el.className = "play " + (theme || "fever");
    if (burstIcons) spawnSparkBurst(18, burstIcons);
    clearTimeout(el._tid);
    el._tid = setTimeout(function () { el.className = ""; }, 1800);
  }

  function p19Clr(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function p19Mk(tag, opts, text) {
    var el = document.createElement(tag);
    if (opts) {
      if (opts.className) el.className = opts.className;
      if (opts.type) el.type = opts.type;
      if (opts.style) el.style.cssText = opts.style;
      if (opts.act) el.setAttribute("data-p121-act", opts.act);
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  var _lastFlashAt = 0;
  var _flashAnim = null;
  var _floatAnim = null;
  var _hudRafPending = false;

  function scheduleHudUpdate() {
    if (!SL.UI || typeof SL.UI.updateHUD !== "function") return;
    if (typeof requestAnimationFrame !== "function") {
      try { SL.UI.updateHUD(); } catch (e) { void e; }
      return;
    }
    if (_hudRafPending) return;
    _hudRafPending = true;
    requestAnimationFrame(function () {
      _hudRafPending = false;
      try { SL.UI.updateHUD(); } catch (e) { void e; }
    });
  }

  function flashPoisonScreen(opts) {
    if (typeof document === "undefined" || !document.body) return;
    var o = opts || {};
    var nowMs = Date.now();
    var minGap = o.perStep ? 60 : 240;
    if (nowMs - _lastFlashAt < minGap) return;
    _lastFlashAt = nowMs;
    ensureStyles();
    var fl = document.getElementById(FLASH_ID);
    if (!fl) {
      fl = document.createElement("div");
      fl.id = FLASH_ID;
      document.body.appendChild(fl);
    }
    var peak = typeof o.opacity === "number" ? o.opacity : (o.perStep ? 0.56 : 0.66);
    var dur = typeof o.duration === "number" ? o.duration : (o.perStep ? 240 : 420);
    if (typeof fl.animate === "function") {
      try {
        if (_flashAnim) _flashAnim.cancel();
        _flashAnim = fl.animate(
          [{ opacity: peak }, { opacity: 0 }],
          { duration: dur, easing: "ease-out", fill: "none" }
        );
        return;
      } catch (e) { void e; }
    }
    var trigger = function () {
      fl.className = "flash";
      clearTimeout(fl._tid);
      fl._tid = setTimeout(function () { fl.className = ""; }, dur + 40);
    };
    if (fl.className === "flash") {
      fl.className = "";
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(trigger);
      else setTimeout(trigger, 16);
    } else {
      trigger();
    }
  }

  function showPoisonStepFloat(dmgText) {
    if (typeof document === "undefined" || !document.body || !dmgText) return;
    ensureStyles();
    var el = document.getElementById(FLOAT_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = FLOAT_ID;
      document.body.appendChild(el);
    }
    el.textContent = String(dmgText);
    if (typeof el.animate === "function") {
      try {
        if (_floatAnim) _floatAnim.cancel();
        _floatAnim = el.animate(
          [
            { opacity: 0.98, transform: "translate(-50%, -35%) scale(1.06)" },
            { opacity: 0.95, transform: "translate(-50%, -70%) scale(1.0)", offset: 0.55 },
            { opacity: 0, transform: "translate(-50%, -105%) scale(0.95)" }
          ],
          { duration: 540, easing: "ease-out", fill: "none" }
        );
        return;
      } catch (e) { void e; }
    }
    el.style.opacity = "1";
    clearTimeout(el._tid);
    el._tid = setTimeout(function () { el.style.opacity = "0"; }, 420);
  }

  function updateChainHud(stArg) {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var hud = document.getElementById(CHAIN_HUD_ID);
    if (!hud) {
      hud = document.createElement("div");
      hud.id = CHAIN_HUD_ID;
      document.body.appendChild(hud);
    }
    if (!isInBattle()) {
      hud.classList.remove("show");
      return;
    }
    var st = stArg || getState();
    var cb = (SL.V14Balance && SL.V14Balance.getChainBonus) ? SL.V14Balance.getChainBonus() : { wins: 0, expMult: 1, critBonus: 0, dropBonus: 0, tierName: "" };
    var wardT = st ? Math.max(0, Math.floor(Number(st._v121BattlePoisonWard || 0))) : 0;
    p19Clr(hud);
    var cnt = 0;
    if (cb.wins >= 1) {
      var cls = cb.wins >= 10 ? "aurora" : (cb.wins >= 5 ? "fever" : "");
      var lbl = cb.wins >= 10 ? "🌟 極光フィーバーMAX" : (cb.wins >= 5 ? "🔥 星火フィーバー" : "✨ 星火チェイン");
      hud.appendChild(p19Mk("div", { className: "v19-chain-pill" + (cls ? " " + cls : "") }, lbl + " " + cb.wins + "連勝！ EXP+" + Math.round((cb.expMult - 1) * 100) + "%・会心+" + Math.round(cb.critBonus * 100) + "%"));
      cnt++;
    }
    if (wardT > 0) {
      hud.appendChild(p19Mk("div", { className: "v19-ward-pill" }, "🛡️ 毒回避バリア 残" + wardT + "ターン"));
      cnt++;
    }
    hud.classList.toggle("show", cnt > 0);
  }

  // --- 毒耐性・毒回避・毒属性計算 ---
  function getUnitPoisonResist(u, stArg) {
    if (!u) return 0;
    var st = stArg || getState();
    if (st && Number(st._v121BattlePoisonWard || 0) > 0) return 1.0;
    var res = 0;
    var aDef = getItemDef(u.armor);
    var wDef = getItemDef(u.weapon);
    if (aDef && typeof aDef.poisonResist === "number") res = Math.max(res, aDef.poisonResist);
    if (wDef && typeof wDef.poisonResist === "number") res = Math.max(res, wDef.poisonResist);
    if (u.armor === "古樹の聖盾鎧" || u.armor === "翠玉の古樹聖鎧") res = Math.max(res, 1.0);
    // 素早さ・チェインによる自然毒回避（15%〜最大38%）
    var spd = Number(u.spd || 8);
    var chainEvade = (SL.V14Balance && SL.V14Balance.getChainBonus) ? Math.min(0.10, Number(SL.V14Balance.getChainBonus().wins || 0) * 0.01) : 0;
    var natural = Math.min(0.38, 0.14 + Math.min(0.16, spd * 0.004) + chainEvade);
    return Math.min(1.0, Math.max(res, natural));
  }

  function hasSwampImmunity(stArg) {
    var st = stArg || getState();
    if (!st) return false;
    if (Number(st.v121PoisonWardSteps || 0) > 0) return true;
    var party = Array.isArray(st.party) ? st.party : [];
    for (var i = 0; i < party.length; i++) {
      var u = party[i];
      if (!u || u.hp <= 0) continue;
      var aDef = getItemDef(u.armor);
      if ((aDef && aDef.swampImmune) || u.armor === "毒よけのマント" || u.armor === "浄星の聖衣" || u.armor === "古樹の聖盾鎧") {
        return true;
      }
    }
    return false;
  }

  function calcPoisonElemMult(target, isEnemyTarget) {
    if (!target) return { mult: 1.0, note: "" };
    var sp = target.species || target;
    if (isEnemyTarget && sp && sp.isMetal) return { mult: 1.0, note: "" };
    var mult = 1.0;
    var notes = [];
    var subj = String(target.attrSubject || target.subject || "");
    var shape = String((sp && sp.shape) || "");
    if (isEnemyTarget) {
      if (shape === "golem" || shape === "knight" || shape === "clockwork" || subj === "情報・技術") {
        mult *= 0.65;
        notes.push("🛡️毒耐性");
      } else if (shape === "wolf" || shape === "bird" || shape === "sprout" || shape === "dragon" || subj === "理科" || subj === "生活" || subj === "体育・保健体育") {
        mult *= 1.35;
        notes.push("⚡毒属性弱点！");
      }
      if (Number(target._poisonTurns || 0) > 0) {
        mult *= 1.35;
        notes.push("☣️毒追撃1.35倍！");
      }
    } else {
      var aDef = getItemDef(target.armor);
      if (aDef && typeof aDef.poisonResist === "number" && aDef.poisonResist > 0) {
        mult *= Math.max(0.35, 1 - aDef.poisonResist * 0.55);
        notes.push("🛡️毒属性軽減");
      }
    }
    return { mult: +mult.toFixed(2), note: notes.join(" ") };
  }

  function tryInflictPoison(target, opts) {
    var o = opts || {};
    if (!target || Number(target.hp || 0) <= 0) return { applied: false, evaded: false, msg: "" };
    var isEnemyTarget = !!o.isEnemy;
    var heavy = !!o.heavy;
    var baseChance = typeof o.chance === "number" ? o.chance : 0.55;
    var rng = typeof o.rng === "function" ? o.rng : Math.random;

    if (isEnemyTarget) {
      var sp = target.species || target;
      if (sp && sp.isMetal) return { applied: false, evaded: true, msg: target.name + " は 銀の装甲で 毒をはね返した！" };
      var effChance = target.isBoss ? Math.min(0.45, baseChance * 0.55) : baseChance;
      if (rng() >= effChance) {
        return { applied: false, evaded: true, msg: target.name + " は 毒を かわした！" };
      }
      var turns = heavy ? 5 : 4;
      target._poisonTurns = Math.max(Number(target._poisonTurns || 0), turns);
      target._poisonHeavy = !!(target._poisonHeavy || heavy);
      playSynthSE("poison");
      return {
        applied: true,
        evaded: false,
        msg: "☠️ " + target.name + " は " + (heavy ? "もうどく" : "どく") + "状態になった！（毎ターン毒ダメージ）"
      };
    }

    // 味方への毒付与：毒回避・耐性判定
    var st = o.state || getState();
    var resist = getUnitPoisonResist(target, st);
    var wardActive = !!(st && Number(st._v121BattlePoisonWard || 0) > 0);
    if (resist >= 1.0) {
      if (!o.silentFx) playSynthSE("poison_evade");
      return {
        applied: false,
        evaded: true,
        msg: "🛡️ " + target.name + " は " + (wardActive ? "浄化バリアで 毒を完全回避した！" : "防具の加護で 毒を完全に防いだ！")
      };
    }
    var finalChance = Math.max(0.05, baseChance * (1 - resist));
    if (rng() >= finalChance) {
      if (!o.silentFx) playSynthSE("poison_evade");
      return { applied: false, evaded: true, msg: "💨 " + target.name + " は 毒を ひらりとかわした！（毒回避！）" };
    }
    target._poisoned = true;
    target._poisonHeavy = !!(target._poisonHeavy || heavy);
    if (!o.silentFx) {
      playSynthSE("poison");
      flashPoisonScreen();
    }
    return {
      applied: true,
      evaded: false,
      msg: "☠️ " + target.name + " は " + (heavy ? "もうどく" : "どく") + "に おかされた！"
    };
  }

  function cureUnitPoison(u, healHp) {
    if (!u) return { cured: false, healed: 0 };
    var was = !!u._poisoned;
    u._poisoned = false;
    u._poisonHeavy = false;
    var healed = 0;
    if (healHp > 0 && u.hp > 0) {
      var prev = u.hp;
      u.hp = Math.min(u.maxHp, u.hp + healHp);
      healed = u.hp - prev;
    }
    if (was || healed > 0) playSynthSE("antidote");
    return { cured: was, healed: healed };
  }

  function curePartyPoison(stArg, opts) {
    var st = stArg || getState();
    var o = opts || {};
    if (!st || !Array.isArray(st.party)) return { curedCount: 0, healedCount: 0, wardTurns: 0 };
    var curedCount = 0, healedCount = 0;
    var healAmt = Math.max(0, Math.floor(Number(o.healHp || 0)));
    for (var i = 0; i < st.party.length; i++) {
      var u = st.party[i];
      if (!u || u.hp <= 0) continue;
      if (u._poisoned) { u._poisoned = false; u._poisonHeavy = false; curedCount++; }
      if (healAmt > 0 && u.hp < u.maxHp) {
        u.hp = Math.min(u.maxHp, u.hp + healAmt);
        healedCount++;
      }
    }
    var wt = Math.max(0, Math.floor(Number(o.wardTurns || 0)));
    if (wt > 0) st._v121BattlePoisonWard = Math.max(Number(st._v121BattlePoisonWard || 0), wt);
    playSynthSE("antidote");
    updateChainHud(st);
    syncFieldPoisonBar(st);
    return { curedCount: curedCount, healedCount: healedCount, wardTurns: wt };
  }

  function castPoisonWard(stArg, opts) {
    var st = stArg || getState();
    var o = opts || {};
    if (!st) return { fieldSteps: 0, battleTurns: 0 };
    var steps = Math.max(0, Math.floor(Number(o.fieldSteps || 35)));
    var turns = Math.max(0, Math.floor(Number(o.battleTurns || 5)));
    if (steps > 0) st.v121PoisonWardSteps = Math.max(Number(st.v121PoisonWardSteps || 0), steps);
    if (turns > 0) st._v121BattlePoisonWard = Math.max(Number(st._v121BattlePoisonWard || 0), turns);
    playSynthSE("antidote");
    updateChainHud(st);
    syncFieldPoisonBar(st);
    return { fieldSteps: st.v121PoisonWardSteps || 0, battleTurns: st._v121BattlePoisonWard || 0 };
  }

  function processBattlePoisonTick(party, enemies, stArg) {
    var logs = [];
    var st = stArg || getState();
    var anyHit = false;
    if (Array.isArray(enemies)) {
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (!e || e.hp <= 0 || Number(e._poisonTurns || 0) <= 0) continue;
        var ratio = e._poisonHeavy ? 0.12 : 0.08;
        var eDmg = Math.max(2, Math.round((e.maxHp || 20) * ratio));
        if (e.isBoss) eDmg = Math.min(eDmg, Math.max(12, Math.round((e.maxHp || 100) * 0.06)));
        e.hp = Math.max(0, e.hp - eDmg);
        if (SL.V14Balance && typeof SL.V14Balance.guardEnemyHp === "function") SL.V14Balance.guardEnemyHp(e);
        e._poisonTurns = Math.max(0, Number(e._poisonTurns || 1) - 1);
        if (e._poisonTurns === 0) e._poisonHeavy = false;
        anyHit = true;
        logs.push("☠️ " + e.name + " は 毒で " + eDmg + " のダメージ！" + (e.hp <= 0 ? "（毒でたおれた！）" : (e._poisonTurns === 0 ? "（毒が消えた）" : "")));
      }
    }
    if (Array.isArray(party)) {
      for (var p = 0; p < party.length; p++) {
        var u = party[p];
        if (!u || u.hp <= 0 || !u._poisoned) continue;
        var uRatio = u._poisonHeavy ? 0.10 : 0.07;
        var uDmg = Math.max(2, Math.round((u.maxHp || 30) * uRatio));
        u.hp = Math.max(0, u.hp - uDmg);
        anyHit = true;
        logs.push("☠️ " + u.name + " は 毒で " + uDmg + " のダメージ！" + (u.hp <= 0 ? "\n" + u.name + " は 毒にたおれた…！" : ""));
      }
    }
    if (st && Number(st._v121BattlePoisonWard || 0) > 0) {
      st._v121BattlePoisonWard = Math.max(0, Number(st._v121BattlePoisonWard) - 1);
      if (st._v121BattlePoisonWard === 0) logs.push("🛡️ 毒回避バリアの 効果が切れた。");
    }
    if (anyHit) {
      playSynthSE("poison");
      flashPoisonScreen();
    }
    updateChainHud(st);
    return { logs: logs, anyHit: anyHit };
  }

  // --- 敵の毒スキル選出補助 ---
  var ENEMY_POISON_SINGLE = "どくのトゲ";
  var ENEMY_POISON_SPELL = "ポイズンボルト";
  var ENEMY_POISON_ALL = "もうどくの霧";

  function maybePickEnemyPoisonSkill(curE, stageNo, rng) {
    if (!curE || (curE.species && curE.species.isMetal)) return null;
    var r = typeof rng === "function" ? rng : Math.random;
    var sp = curE.species || {};
    var id = String(curE.id || sp.id || "");
    var subj = String(curE.attrSubject || curE.subject || "");
    var sn = Math.max(1, Number(stageNo || curE.stageNo || 1));
    var isToxicArch = /bat|koro|flask|spirit|slime|spider|snake|shroom|ven|poison|bog|swamp|dark|abyss|boss/i.test(id) || subj === "理科" || subj === "生活";
    var chance = sn <= 1 ? (isToxicArch ? 0.14 : 0.05) : (isToxicArch ? 0.28 : 0.12);
    if (r() >= chance) return null;
    if (sn >= 3 && r() < 0.35) {
      return { name: ENEMY_POISON_ALL, type: "magic", elem: "poison", scope: "all", poisonChance: 0.48, heavy: sn >= 6 };
    }
    if (r() < 0.5) {
      return { name: ENEMY_POISON_SPELL, type: "magic", elem: "poison", scope: "single", poisonChance: sn <= 1 ? 0.42 : 0.58, heavy: false };
    }
    return { name: ENEMY_POISON_SINGLE, type: "phys", elem: "poison", scope: "single", poisonChance: sn <= 1 ? 0.38 : 0.55, heavy: false };
  }

  // --- フィールド毒沼＆毒歩行スリップ ---
  function onFieldStep(mapObj, stArg, opts) {
    var st = stArg || getState();
    if (!st || !Array.isArray(st.party) || !st.party.length) return { swampHit: false, poisonedWalkHit: false, avoidedSwamp: false, msg: "" };
    var o = opts || {};
    var rng = typeof o.rng === "function" ? o.rng : Math.random;
    var ch = (mapObj && mapObj.grid && mapObj.grid[st.y]) ? mapObj.grid[st.y].charAt(st.x) : "";
    var isSwamp = (ch === "p");
    var msgList = [];
    var swampHit = false, avoidedSwamp = false, poisonedWalkHit = false;

    if (Number(st.v121PoisonWardSteps || 0) > 0) {
      st.v121PoisonWardSteps = Math.max(0, Number(st.v121PoisonWardSteps) - 1);
      if (isSwamp) {
        avoidedSwamp = true;
        msgList.push("✨ 浄化の歩みが 毒の沼地を無効化した！（残" + st.v121PoisonWardSteps + "歩）");
      } else if (st.v121PoisonWardSteps === 0) {
        msgList.push("🛡️ 浄化の歩みの 効果が切れた。");
      }
    } else if (isSwamp) {
      if (hasSwampImmunity(st)) {
        avoidedSwamp = true;
        playSynthSE("poison_evade");
        msgList.push("🛡️ 毒対策防具の加護で 毒の沼地をやりすごした！");
      } else {
        swampHit = true;
        playSynthSE("swamp");
        flashPoisonScreen({ perStep: true, opacity: 0.58, duration: 240 });
        var newly = [];
        var maxSwampLoss = 0;
        var totalSwampLoss = 0;
        for (var i = 0; i < st.party.length; i++) {
          var u = st.party[i];
          if (!u || u.hp <= 0) continue;
          var prevHpS = u.hp;
          var sDmg = Math.max(1, Math.min(4, Math.round((u.maxHp || 30) * 0.06)));
          u.hp = Math.max(1, u.hp - sDmg); // フィールド移動死は防止（HP1止め）
          var actualLoss = Math.max(0, prevHpS - u.hp);
          if (actualLoss > maxSwampLoss) maxSwampLoss = actualLoss;
          totalSwampLoss += actualLoss;
          if (!u._poisoned) {
            var pr = tryInflictPoison(u, { isEnemy: false, chance: 0.35, state: st, rng: rng, silentFx: true });
            if (pr.applied) newly.push(u.name);
          }
        }
        var floatLbl = totalSwampLoss > 0
          ? ("🟣 毒沼 HP -" + maxSwampLoss + (newly.length ? "（☠️毒！）" : ""))
          : ("🟣 毒沼！（HP1 踏みとどまり）");
        showPoisonStepFloat(floatLbl);
        msgList.push("🟣 毒の沼地をふんだ！" + (newly.length ? (" " + newly.join("・") + " が毒にかかった！") : (totalSwampLoss > 0 ? ("（HP -" + maxSwampLoss + "）") : "（HPに軽いダメージ）")));
      }
    }

    // 既存の毒状態による歩行スリップ（4歩ごと・HP1止め）
    var hasPoisoned = st.party.some(function (u) { return u && u.hp > 0 && u._poisoned; });
    if (hasPoisoned && !isSwamp) {
      st._v121PoisonStepCnt = (Number(st._v121PoisonStepCnt || 0) + 1);
      if (st._v121PoisonStepCnt >= 4) {
        st._v121PoisonStepCnt = 0;
        poisonedWalkHit = true;
        playSynthSE("poison");
        flashPoisonScreen({ perStep: true, opacity: 0.52, duration: 260 });
        var names = [];
        var maxPoisonLoss = 0;
        for (var j = 0; j < st.party.length; j++) {
          var pu = st.party[j];
          if (!pu || pu.hp <= 0 || !pu._poisoned) continue;
          var prevHpP = pu.hp;
          var pDmg = Math.max(1, Math.min(3, Math.round((pu.maxHp || 30) * 0.05)));
          pu.hp = Math.max(1, pu.hp - pDmg);
          var actP = Math.max(0, prevHpP - pu.hp);
          if (actP > maxPoisonLoss) maxPoisonLoss = actP;
          names.push(pu.name);
        }
        showPoisonStepFloat(maxPoisonLoss > 0 ? ("☠️ 毒 HP -" + maxPoisonLoss) : "☠️ 毒！（HP1）");
        msgList.push("☠️ " + names.join("・") + " は 毒で体力を奪われた！（どくけし草・きよめの光で治そう）");
      }
    } else if (!hasPoisoned) {
      st._v121PoisonStepCnt = 0;
    }

    var finalMsg = msgList.join(" ");
    if (finalMsg && SL.UI && typeof SL.UI.showToast === "function") {
      try { SL.UI.showToast(finalMsg); } catch (e) { void e; }
    }
    if (swampHit || poisonedWalkHit) {
      scheduleHudUpdate();
    }
    syncFieldPoisonBar(st, mapObj);
    return { swampHit: swampHit, avoidedSwamp: avoidedSwamp, poisonedWalkHit: poisonedWalkHit, msg: finalMsg };
  }

  // --- フィールド用クイック解毒＆浄化バー ---
  var _swampMapCache = {};
  function getMapHasSwamp(mapObj, mapId) {
    var key = String(mapId || (mapObj && mapObj.id) || "");
    if (key && Object.prototype.hasOwnProperty.call(_swampMapCache, key)) {
      return _swampMapCache[key];
    }
    var has = !!(mapObj && Array.isArray(mapObj.grid) && mapObj.grid.some(function (row) { return String(row).indexOf("p") !== -1; }));
    if (key && mapObj && Array.isArray(mapObj.grid)) _swampMapCache[key] = has;
    return has;
  }

  function syncFieldPoisonBar(stArg, mapObjArg) {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var bar = document.getElementById(FIELD_BAR_ID);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = FIELD_BAR_ID;
      document.body.appendChild(bar);
    }
    var st = stArg || getState();
    if (!st || isInBattle() || isInTitle()) {
      if (bar._p121Sig !== "HIDDEN") {
        bar.classList.remove("show");
        bar._p121Sig = "HIDDEN";
      }
      return;
    }
    var m = mapObjArg || (SL.Maps && SL.Maps.get ? SL.Maps.get(st.mapId) : null);
    var mapHasSwamp = getMapHasSwamp(m, st.mapId);
    var poisoned = (st.party || []).filter(function (u) { return u && u.hp > 0 && u._poisoned; });
    var wardSteps = Math.max(0, Math.floor(Number(st.v121PoisonWardSteps || 0)));

    if (!poisoned.length && !mapHasSwamp && wardSteps <= 0) {
      if (bar._p121Sig !== "HIDDEN") {
        bar.classList.remove("show");
        bar._p121Sig = "HIDDEN";
      }
      return;
    }
    var pNames = poisoned.length ? poisoned.map(function (u) { return u.name; }).join("・") : "";
    var hasHerb = poisoned.length > 0 && (st.items || []).some(function (it) { return it && it.name === "どくけし草" && it.qty > 0; });
    var hasElix = poisoned.length > 0 && (st.items || []).some(function (it) { return it && it.name === "星露の解毒薬" && it.qty > 0; });
    var hero = st.party && st.party[0];
    var hasCureSpell = poisoned.length > 0 && !!(hero && Array.isArray(hero.skills) && (hero.skills.indexOf("きよめの光") !== -1 || hero.skills.indexOf("聖域の浄化") !== -1));
    var hasWardSpell = wardSteps <= 0 && mapHasSwamp && !!(hero && Array.isArray(hero.skills) && hero.skills.indexOf("浄化の歩み") !== -1);
    var sig = [pNames, hasHerb ? 1 : 0, hasElix ? 1 : 0, hasCureSpell ? 1 : 0, wardSteps, hasWardSpell ? 1 : 0].join("|");
    if (bar._p121Sig === sig) return;
    bar._p121Sig = sig;

    p19Clr(bar);
    var cnt = 0;
    if (poisoned.length) {
      bar.appendChild(p19Mk("span", { style: "color:#f5d0fe;font-size:11px;font-weight:900;" }, "☠️毒:" + pNames));
      cnt++;
      if (hasHerb) { bar.appendChild(p19Mk("button", { type: "button", className: "v19-fbtn", act: "herb" }, "🌿どくけし草")); cnt++; }
      if (hasElix) { bar.appendChild(p19Mk("button", { type: "button", className: "v19-fbtn", act: "elix" }, "💧星露の解毒薬")); cnt++; }
      if (hasCureSpell) { bar.appendChild(p19Mk("button", { type: "button", className: "v19-fbtn", act: "cure_spell" }, "✨きよめの光")); cnt++; }
    }
    if (wardSteps > 0) {
      bar.appendChild(p19Mk("span", { style: "color:#67e8f9;font-size:11px;font-weight:800;" }, "🛡️毒沼無効 残" + wardSteps + "歩"));
      cnt++;
    } else if (hasWardSpell) {
      bar.appendChild(p19Mk("button", { type: "button", className: "v19-fbtn safe", act: "ward_spell" }, "🛡️浄化の歩み(MP3)"));
      cnt++;
    }
    bar.classList.toggle("show", cnt > 0);
    bar.querySelectorAll("[data-p121-act]").forEach(function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute("data-p121-act");
        var sNow = getState();
        if (!sNow || !sNow.party || !sNow.party[0]) return;
        var toast = (SL.UI && SL.UI.showToast) ? SL.UI.showToast : function () {};
        if (act === "herb") {
          var t = sNow.party.find(function (u) { return u && u.hp > 0 && u._poisoned; });
          if (t && SL.State.consumeItem("どくけし草")) {
            cureUnitPoison(t, 0);
            toast("🌿 どくけし草で " + t.name + " の毒がきれいに消えた！");
          }
        } else if (act === "elix") {
          if (SL.State.consumeItem("星露の解毒薬")) {
            curePartyPoison(sNow, { healHp: 45 });
            toast("💧 星露の解毒薬で 全員の毒が消えHPが回復した！");
          }
        } else if (act === "cure_spell") {
          var caster = sNow.party[0];
          var useAll = caster.skills.indexOf("聖域の浄化") !== -1 && poisoned.length > 1 && caster.mp >= 6;
          if (useAll) {
            caster.mp -= 6;
            curePartyPoison(sNow, { healHp: 45 });
            toast("✨ 聖域の浄化！全員の毒が消えHPが回復した！");
          } else if (caster.mp >= 2) {
            caster.mp -= 2;
            var tp = sNow.party.find(function (u) { return u && u.hp > 0 && u._poisoned; });
            if (tp) { cureUnitPoison(tp, 22); toast("✨ きよめの光！ " + tp.name + " の毒が消えHPも回復！"); }
          } else {
            toast("MPが足りない！（必要MP2）");
          }
        } else if (act === "ward_spell") {
          var c2 = sNow.party[0];
          if (c2.mp >= 3) {
            c2.mp -= 3;
            castPoisonWard(sNow, { fieldSteps: 35, battleTurns: 0 });
            toast("🛡️ 浄化の歩み！35歩の間、毒の沼地を完全に無効化する！");
          } else {
            toast("MPが足りない！（必要MP3）");
          }
        }
        if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
        syncFieldPoisonBar(sNow);
      };
    });
  }

  // --- バトル演出トリガ（きらめく個体登場・チェイン節目・毒状態ビジュアル） ---
  function onBattleStart(enemies, stArg) {
    var st = stArg || getState();
    if (st) st._v121BattlePoisonWard = 0;
    updateChainHud(st);
    syncFieldPoisonBar(st);
    var hasShiny = Array.isArray(enemies) && enemies.some(function (e) { return !!(e && e._isShiny); });
    if (hasShiny) {
      playSynthSE("shiny");
      showCutin("✨ SHINY ENCOUNTER!! ✨", "きらめく個体が出現！ EXP 2倍 ＆ ゴールド 2.2倍の大チャンス！", "shiny", ["✨", "🌟", "💎", "🌈", "⭐"]);
    }
    setTimeout(function () { syncBattleVisuals(enemies, st); }, 80);
  }

  function onVictoryFx(flowRes, enemies, stArg) {
    var st = stArg || getState();
    if (st) st._v121BattlePoisonWard = 0;
    updateChainHud(st);
    if (!flowRes) return;
    var hasShiny = Array.isArray(enemies) && enemies.some(function (e) { return !!(e && e._isShiny); });
    if (hasShiny) {
      playSynthSE("shiny");
      showCutin("💎 SHINY JACKPOT!! 💎", "きらめく個体を撃破！ 報酬ドーンと大幅アップ！！", "shiny", ["💎", "🌟", "✨", "🪙", "🎉"]);
    } else if (flowRes.chainWins === 10) {
      playSynthSE("chain_fever");
      showCutin("🌟 極光フィーバー 10連勝MAX!! 🌟", "EXP+60% / G+50% / 会心+12% / ドロップ+18% 絶好調！！", "shiny", ["🌟", "🔥", "⚡", "✨", "👑"]);
    } else if (flowRes.chainWins === 5) {
      playSynthSE("chain_fever");
      showCutin("🔥 星火フィーバー 5連勝突入!! 🔥", "EXP+30% / G+25% / 会心+6% 燃えてきたぞ！！", "fever", ["🔥", "⚡", "✨", "🌟"]);
    } else if (flowRes.chainWins >= 2 && (flowRes.chainWins === 2 || flowRes.chainWins % 3 === 0)) {
      playSynthSE("chain_up");
      spawnSparkBurst(12, ["🔥", "✨", "⭐"]);
    }
  }

  function onBattleEnd(stArg) {
    var st = stArg || getState();
    if (st) st._v121BattlePoisonWard = 0;
    updateChainHud(st);
    syncFieldPoisonBar(st);
  }

  function syncBattleVisuals(enemies, stArg) {
    if (typeof document === "undefined") return;
    ensureStyles();
    var st = stArg || getState();
    updateChainHud(st);

    // 敵のきらめき＆毒ビジュアル
    var enemyList = Array.isArray(enemies) ? enemies : [];
    var hasShiny = enemyList.some(function (e) { return !!(e && e._isShiny && e.hp > 0); });
    var hasPoisonEnemy = enemyList.some(function (e) { return !!(e && Number(e._poisonTurns || 0) > 0 && e.hp > 0); });
    var eCv = document.getElementById("enemy-canvas");
    if (eCv) {
      eCv.classList.toggle("v19-shiny-glow", hasShiny);
      eCv.style.filter = (!hasShiny && hasPoisonEnemy) ? "drop-shadow(0 0 10px #a855f7)" : "";
    }
    var cards = document.querySelectorAll("#v18-multi-enemy-row .v18-me-card");
    for (var i = 0; i < cards.length; i++) {
      var en = enemyList[i];
      if (!en) continue;
      cards[i].classList.toggle("v19-shiny-card", !!(en._isShiny && en.hp > 0));
      cards[i].classList.toggle("v19-poison-card", !!(Number(en._poisonTurns || 0) > 0 && en.hp > 0));
    }
    var pill = document.getElementById("enemy-info-pill") || document.getElementById("enemy-pill");
    if (pill && hasPoisonEnemy && !pill.querySelector(".v19-poison-tag")) {
      pill.appendChild(p19Mk("span", { className: "v19-poison-tag" }, "☠️どく"));
    }

    // 味方の毒ビジュアル（パーティカード）
    if (st && Array.isArray(st.party)) {
      var pCards = document.querySelectorAll("#battle-party-row .bp-card, #party-row .bp-card");
      for (var p = 0; p < pCards.length; p++) {
        var u = st.party[p];
        var isP = !!(u && u.hp > 0 && u._poisoned);
        pCards[p].classList.toggle("v19-poison-card", isP);
        var nmEl = pCards[p].querySelector(".bp-name");
        if (nmEl) {
          var oldTag = nmEl.querySelector(".v19-poison-tag");
          if (isP && !oldTag) {
            var tg = document.createElement("span");
            tg.className = "v19-poison-tag";
            tg.textContent = u._poisonHeavy ? "☠️猛毒" : "☠️どく";
            nmEl.appendChild(tg);
          } else if (!isP && oldTag) {
            oldTag.remove();
          }
        }
      }
    }
  }

  // 宿屋・自宅・教会・石碑の全回復 (SL.State.healAll) をラップして自動解毒
  function hookHealAll() {
    if (!SL.State || typeof SL.State.healAll !== "function" || SL.State._v121HealWrapped) return;
    var orig = SL.State.healAll;
    SL.State._v121HealWrapped = true;
    SL.State.healAll = function () {
      var res = orig.apply(this, arguments);
      var st = getState();
      if (st && Array.isArray(st.party)) {
        for (var i = 0; i < st.party.length; i++) {
          if (st.party[i]) { st.party[i]._poisoned = false; st.party[i]._poisonHeavy = false; }
        }
        st._v121PoisonStepCnt = 0;
      }
      syncFieldPoisonBar(st);
      return res;
    };
  }

  hookHealAll();
  if (typeof document !== "undefined") {
    var bootSync = function () {
      ensureStyles();
      hookHealAll();
      syncFieldPoisonBar();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootSync);
    else bootSync();
    setInterval(function () {
      hookHealAll();
      if (!isInBattle()) syncFieldPoisonBar();
      else updateChainHud();
    }, 1200);
  }

  SL.V19PoisonChain = {
    _ver: 1,
    getUnitPoisonResist: getUnitPoisonResist,
    hasSwampImmunity: hasSwampImmunity,
    calcPoisonElemMult: calcPoisonElemMult,
    tryInflictPoison: tryInflictPoison,
    cureUnitPoison: cureUnitPoison,
    curePartyPoison: curePartyPoison,
    castPoisonWard: castPoisonWard,
    processBattlePoisonTick: processBattlePoisonTick,
    maybePickEnemyPoisonSkill: maybePickEnemyPoisonSkill,
    onFieldStep: onFieldStep,
    onBattleStart: onBattleStart,
    onVictoryFx: onVictoryFx,
    onBattleEnd: onBattleEnd,
    syncBattleVisuals: syncBattleVisuals,
    syncFieldPoisonBar: syncFieldPoisonBar,
    showCutin: showCutin,
    flashPoisonScreen: flashPoisonScreen,
    showPoisonStepFloat: showPoisonStepFloat,
    playSynthSE: playSynthSE
  };
})();
