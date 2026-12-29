/* Star Lineage Edu - Phase 36: Battle Cinematic Pro */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18BattlePro && SL.V18BattlePro._ver >= 1) return;

  var STYLE_ID = "v18-p36-battle-pro-style";
  var CANVAS_ID = "v18-p36-cinematic-cv";
  var FOLD_BTN_ID = "v18-btl-fold-btn";
  var _cv = null, _ctx = null, _raf = 0;
  var _anims = [], _dashes = [], _casts = [], _parts = [], _floats = [], _banners = [];
  var _hiddenAllies = {};
  var _suppressLegacyUntil = 0, _battleFolded = false, _userTouchedFold = false, _legacyWrapped = false;

  var PALETTES = {
    fire:    { c1: "#fff7ed", c2: "#fb923c", c3: "#dc2626", glow: "#f97316", bg: "rgba(124,45,18,0.34)", icon: "🔥" },
    ice:     { c1: "#f0f9ff", c2: "#38bdf8", c3: "#0369a1", glow: "#7dd3fc", bg: "rgba(12,74,110,0.34)", icon: "❄️" },
    thunder: { c1: "#fefce8", c2: "#facc15", c3: "#ca8a04", glow: "#fde047", bg: "rgba(113,63,18,0.32)", icon: "⚡" },
    wind:    { c1: "#ecfdf5", c2: "#34d399", c3: "#047857", glow: "#6ee7b7", bg: "rgba(6,78,59,0.32)",   icon: "🌪️" },
    flash:   { c1: "#ffffff", c2: "#fef08a", c3: "#eab308", glow: "#fde047", bg: "rgba(120,83,10,0.28)", icon: "✨" },
    prism:   { c1: "#ffffff", c2: "#f472b6", c3: "#38bdf8", glow: "#e879f9", bg: "rgba(76,29,149,0.32)", icon: "🌈" },
    nova:    { c1: "#ffffff", c2: "#38bdf8", c3: "#a855f7", glow: "#facc15", bg: "rgba(49,16,96,0.42)",  icon: "🌟" },
    dark:    { c1: "#f5d0fe", c2: "#a855f7", c3: "#3b0764", glow: "#c084fc", bg: "rgba(38,10,66,0.45)",  icon: "🌑" },
    sonic:   { c1: "#e0f2fe", c2: "#60a5fa", c3: "#4f46e5", glow: "#818cf8", bg: "rgba(30,27,75,0.34)",  icon: "🎵" },
    earth:   { c1: "#fef3c7", c2: "#f59e0b", c3: "#78350f", glow: "#d97706", bg: "rgba(92,45,12,0.34)",  icon: "🪨" },
    slash:   { c1: "#ffffff", c2: "#bae6fd", c3: "#2563eb", glow: "#38bdf8", bg: "rgba(15,23,42,0.25)",  icon: "⚔️" },
    heal:    { c1: "#ffffff", c2: "#4ade80", c3: "#15803d", glow: "#86efac", bg: "rgba(20,83,45,0.28)",  icon: "💚" },
    revive:  { c1: "#ffffff", c2: "#fde047", c3: "#22c55e", glow: "#fef08a", bg: "rgba(30,64,45,0.34)",  icon: "🌟" },
    buff:    { c1: "#e0f2fe", c2: "#38bdf8", c3: "#facc15", glow: "#7dd3fc", bg: "rgba(12,74,110,0.28)", icon: "🛡️" },
    debuff:  { c1: "#fae8ff", c2: "#e879f9", c3: "#7e22ce", glow: "#d946ef", bg: "rgba(74,4,78,0.34)",   icon: "🔮" },
    poison:  { c1: "#f5d0fe", c2: "#c084fc", c3: "#581c87", glow: "#a855f7", bg: "rgba(59,7,100,0.44)",  icon: "☠️" },
    sleep:   { c1: "#dbeafe", c2: "#818cf8", c3: "#1e3a8a", glow: "#6366f1", bg: "rgba(30,27,75,0.42)",  icon: "💤" },
    paralyze:{ c1: "#fef9c3", c2: "#facc15", c3: "#854d0e", glow: "#eab308", bg: "rgba(113,63,18,0.42)", icon: "⚡" },
    burn:    { c1: "#ffedd5", c2: "#fb923c", c3: "#991b1b", glow: "#f97316", bg: "rgba(124,45,18,0.44)", icon: "🔥" }
  };

  var TEMPO_KEY_P168 = "sl_v18_battle_tempo_p168";
  var TEMPO_BTN_ID_P168 = "v18-p168-tempo-btn";
  function getBattleTempoP168() {
    var st = (SL.State && typeof SL.State.get === "function") ? SL.State.get() : null;
    if (st && isFinite(Number(st.battleSpeed)) && Number(st.battleSpeed) > 0) {
      return Math.max(1, Math.min(4, Math.round(Number(st.battleSpeed))));
    }
    try {
      if (typeof localStorage !== "undefined") {
        var saved = Number(localStorage.getItem(TEMPO_KEY_P168) || 0);
        if (isFinite(saved) && saved >= 1 && saved <= 4) return Math.round(saved);
      }
    } catch (err) { void err; }
    return 1;
  }
  function syncBattleTempoBtnP168() {
    if (typeof document === "undefined") return;
    var sp = getBattleTempoP168();
    var lbl = sp === 4 ? "⚡超速4x" : (sp === 3 ? "⏩高速3x" : (sp === 2 ? "▶快適2x" : "▶標準1x"));
    var tb = document.getElementById(TEMPO_BTN_ID_P168);
    if (tb) {
      tb.textContent = lbl;
      tb.style.borderColor = sp >= 4 ? "#facc15" : (sp > 1 ? "#38bdf8" : "#64748b");
      tb.style.background = sp >= 4 ? "rgba(180,83,9,.92)" : (sp > 1 ? "rgba(3,105,161,.90)" : "rgba(15,23,42,.88)");
    }
    var mainBtn = document.getElementById("btn-speed");
    if (mainBtn) {
      mainBtn.textContent = "速度:" + sp + "x";
      if (mainBtn.classList) mainBtn.classList.toggle("active", sp > 1);
    }
  }
  function setBattleTempoP168(nextSpd) {
    var v = Math.max(1, Math.min(4, Math.round(Number(nextSpd) || 1)));
    var st = (SL.State && typeof SL.State.get === "function") ? SL.State.get() : null;
    if (st) st.battleSpeed = v;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(TEMPO_KEY_P168, String(v));
    } catch (err) { void err; }
    syncBattleTempoBtnP168();
    return v;
  }
  function cycleBattleTempoP168() {
    var cur = getBattleTempoP168();
    return setBattleTempoP168(cur >= 4 ? 1 : (cur + 1));
  }
  function getSpeed(optSpd) {
    var s = Number(optSpd || getBattleTempoP168() || 1);
    return (!isFinite(s) || s <= 0) ? 1 : Math.max(0.5, Math.min(4, s));
  }
  function scaleMs(baseMs, optSpd) {
    var sp = getSpeed(optSpd);
    var floorMs = sp >= 4 ? 60 : 90;
    return Math.max(floorMs, Math.floor(baseMs / sp));
  }
  function isBattleVisible() {
    if (typeof document === "undefined") return false;
    var ov = document.getElementById("battle-overlay");
    if (!ov) return false;
    if (ov.classList.contains("open")) return true;
    try { return window.getComputedStyle(ov).display !== "none"; } catch (_) { return false; }
  }
  function classifyElement(skillName, skillDef) {
    var s = String(skillName || "");
    var rawElem = skillDef && skillDef.elem ? String(skillDef.elem) : "";
    var rawType = skillDef && skillDef.type ? String(skillDef.type) : "";
    var elem = "nova", lv = 2;
    if (rawElem && PALETTES[rawElem]) elem = rawElem;
    else if (rawElem === "buff_atk" || rawElem === "buff_def") elem = "buff";
    else if (rawElem === "combo") elem = "slash";
    else if (rawType === "revive" || rawType === "heal_revive_all" || /蘇生|めざめ|いのちの星光|星海の祈り|復活/.test(s)) elem = "revive";
    else if (/^heal_|^regen_/.test(rawType) || /いやし|回復|かいふく|えいよう|泉|ヒール|キュア/.test(s)) elem = "heal";
    else if (/^buff_/.test(rawType) || /アップ|覚醒|防壁|集中|はやて|バリア|守り|鉄壁|結界/.test(s)) elem = "buff";
    else if (rawElem === "poison" || /どく|毒|ヴェノム|ポイズン|星毒/.test(s)) elem = "poison";
    else if (/^cure_poison|^poison_ward|^cure_status|^status_ward/.test(rawType) || /きよめ|浄化|めざめ|星護/.test(s)) elem = "heal";
    else if (/ねむり|星眠|まどろみ/.test(s)) elem = "sleep";
    else if (/しびれ|スパーク|放電/.test(s)) elem = "paralyze";
    else if (/かえん|紅蓮|しゃくねつ|やけど/.test(s)) elem = "burn";
    else if (/^debuff_|^status_/.test(rawType) || /砕き|崩壊|封じ|まどろみ|幻影|眠|呪い/.test(s)) elem = "debuff";
    else if (/炎|ほのお|火|ひばな|紅蓮|灼熱|れんごく|太陽|フレア|マグマ|ブレス|業火|爆/.test(s)) elem = "fire";
    else if (/氷|こおり|吹雪|零度|雪|凍|ブリザ|水|波|アクア/.test(s)) elem = "ice";
    else if (/雷|でんりゅう|ほしづち|らいめい|サンダー|電|稲妻|スパーク|ギガ星雷/.test(s)) elem = "thunder";
    else if (/風|かぜ|つむじ|暴風|嵐|竜巻|トルネード|疾風|真空/.test(s)) elem = "wind";
    else if (/虹|いろどり|極光|オーロラ|プリズム/.test(s)) elem = "prism";
    else if (/ノヴァ|ビッグバン|統合の光|アストラル|創星|終極|銀河|メテオ|流星|星海/.test(s)) elem = "nova";
    else if (/闇|やみ|暗黒|ブラックホール|重力|虚無|分断|崩壊|シャドウ|デス/.test(s)) elem = "dark";
    else if (/ことだま|スピーチ|音|声|歌|咆哮|波動|響/.test(s)) elem = "sonic";
    else if (/大地|ちけい|岩|地震|クエイク|石/.test(s)) elem = "earth";
    else if (/斬|剣|キック|連撃|一閃|爪|牙|突き|スラッシュ/.test(s)) elem = "slash";
    else if (/閃光|せんこう|光|フラッシュ|ビーム|レーザー/.test(s)) elem = "flash";
    var pwr = Number((skillDef && skillDef.power) || 0);
    if (pwr >= 180 || /究極|神域|ギガ|ビッグバン|ブラックホール|アストラル|絶対零度|真空竜巻|れんごく|しゃくねつ|星海の祈り|完全いやし|星剣一閃|星渡りの極光/.test(s)) lv = 4;
    else if (pwr >= 85 || /紅蓮|灼熱|吹雪|暴風|光輪|らいめい|星雷|統合の光|重力波|大いやし|完全回復|全体いやし|疾風二連|アルゴリズム|渾身/.test(s)) lv = 3;
    else if (pwr >= 38 || /ほのお|氷柱|つむじ|閃光波|いろどり|ほしづち|スピーチ|中いやし/.test(s)) lv = 2;
    else lv = 1;
    return { elem: elem, lv: lv, pal: PALETTES[elem] || PALETTES.nova, isBeneficial: (elem === "heal" || elem === "revive" || elem === "buff") };
  }

  function injectStyles() {
    if (typeof document === "undefined") return;
    var old = document.getElementById(STYLE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "html #battle-overlay.open { display:flex!important; flex-direction:column!important; justify-content:space-between!important; gap:clamp(3px,0.7dvh,8px)!important; padding:clamp(5px,0.9dvh,10px) clamp(6px,1.4vw,18px)!important; box-sizing:border-box!important; overflow:hidden!important; }",
      "#v18-btl-top-wrap { display:flex; align-items:center; gap:6px; width:100%; max-width:min(1160px,100%); margin:0 auto; flex-shrink:0; z-index:6; }",
      "#v18-btl-top-wrap > #battle-party-row { flex:1 1 auto!important; min-width:0!important; width:auto!important; margin:0!important; }",
      "#" + FOLD_BTN_ID + " { flex-shrink:0; display:inline-flex; align-items:center; justify-content:center; gap:3px; padding:4px 8px; border-radius:999px; border:1.5px solid #38bdf8; background:rgba(15,23,42,0.92); color:#e0f2fe; font-size:11px; font-weight:800; cursor:pointer; white-space:nowrap; box-shadow:0 2px 8px rgba(0,0,0,0.4); }",
      "#" + FOLD_BTN_ID + ".is-folded { border-color:#facc15; color:#fef08a; background:rgba(30,27,75,0.95); }",
      "html #battle-overlay #battle-party-row { gap:clamp(4px,0.7vw,8px)!important; }",
      "html #battle-overlay .bp-card { padding:3px 6px!important; font-size:clamp(10px,1.15vw,12px)!important; line-height:1.2!important; }",
      "html #battle-overlay .battle-arena { flex:1 1 auto!important; min-height:0!important; width:100%!important; max-width:min(1160px,100%)!important; margin:0 auto!important; display:flex!important; flex-direction:column!important; align-items:center!important; justify-content:space-evenly!important; gap:clamp(4px,0.9dvh,10px)!important; padding:2px 4px!important; position:relative!important; overflow:visible!important; }",
      "html #battle-overlay .enemy-info-pill { margin:0!important; padding:2px 10px!important; font-size:clamp(10.5px,1.2vw,12.5px)!important; line-height:1.25!important; flex-wrap:wrap!important; justify-content:center!important; max-width:100%!important; flex-shrink:0!important; z-index:4!important; }",
      "html #battle-overlay .enemy-hp-track { margin:0!important; flex-shrink:0!important; }",
      "html #battle-overlay .v12-ehp-wrap { margin:0 auto!important; padding:4px 10px!important; max-width:min(440px,92%)!important; flex-shrink:0!important; }",
      "html #battle-overlay #enemy-canvas { width:clamp(120px,23dvh,210px)!important; height:clamp(120px,23dvh,210px)!important; margin:0 auto!important; flex-shrink:0!important; image-rendering:pixelated!important; image-rendering:crisp-edges!important; filter:drop-shadow(0 10px 18px rgba(0,0,0,0.62)); }",
      "html #battle-overlay.bg-boss #enemy-canvas { width:clamp(134px,25dvh,224px)!important; height:clamp(134px,25dvh,224px)!important; }",
      "html #battle-overlay #v13-ally-stage { width:100%!important; max-width:min(860px,100%)!important; margin:0 auto!important; padding:2px 8px 0!important; gap:clamp(12px,3.6vw,44px)!important; flex-shrink:0!important; }",
      "html #battle-overlay .v13-ally-slot { min-width:clamp(58px,10vw,118px)!important; }",
      "html #battle-overlay .v13-ally-sprite-wrap { width:clamp(66px,12.8dvh,118px)!important; height:clamp(66px,12.8dvh,118px)!important; }",
      "html #battle-overlay .v13-ally-label { font-size:clamp(10.5px,1.2vw,12.5px)!important; padding:1px 8px!important; max-width:106px!important; }",
      "html #battle-overlay .v13-ally-turn { height:14px!important; font-size:12px!important; }",
      "html #battle-overlay .battle-bottom { width:100%!important; max-width:min(860px,100%)!important; margin:0 auto!important; gap:4px!important; flex-shrink:0!important; z-index:6!important; }",
      "html #battle-overlay #battle-log { min-height:38px!important; max-height:clamp(52px,10.5dvh,78px)!important; padding:5px 10px!important; font-size:clamp(11.5px,1.35vw,13.5px)!important; line-height:1.35!important; overflow-y:auto!important; }",
      "html #battle-overlay #battle-subpanel.open:not(.v13-popup-open) { max-height:clamp(140px,34dvh,280px)!important; overflow-y:auto!important; }",
      "html #battle-overlay #battle-cmd-grid { width:100%!important; max-width:min(740px,100%)!important; margin:0 auto!important; display:grid!important; grid-template-columns:repeat(3,minmax(0,1fr))!important; gap:4px 6px!important; padding:4px 6px!important; }",
      "html #battle-overlay .bcmd-btn { min-height:30px!important; height:auto!important; padding:5px 8px!important; font-size:clamp(11.5px,1.35vw,13.5px)!important; line-height:1.18!important; border-radius:7px!important; display:inline-flex!important; align-items:center!important; justify-content:center!important; flex-wrap:wrap!important; gap:3px!important; }",
      "html #battle-overlay .bcmd-btn small, html #battle-overlay .bcmd-btn .sub, html #battle-overlay .bcmd-btn div { font-size:9.5px!important; line-height:1!important; display:inline!important; margin:0!important; }",
      "html #battle-overlay .bcmd-btn br { display:none!important; }",
      "#battle-overlay.v18-btl-folded #battle-party-row .bp-card { padding:2px 5px!important; font-size:10px!important; }",
      "#battle-overlay.v18-btl-folded .enemy-info-pill { padding:1px 8px!important; font-size:10px!important; }",
      "#battle-overlay.v18-btl-folded #battle-log { min-height:28px!important; max-height:44px!important; padding:3px 8px!important; font-size:11px!important; }",
      "#battle-overlay.v18-btl-folded .v13-ally-label { display:none!important; }",
      "#battle-overlay.v18-btl-folded .bcmd-btn { min-height:26px!important; padding:3px 5px!important; font-size:11px!important; }",
      ":fullscreen #battle-overlay.open, :-webkit-full-screen #battle-overlay.open { height:100dvh!important; max-height:100dvh!important; width:100vw!important; max-width:100vw!important; }",
      ":fullscreen #battle-overlay #enemy-canvas, :-webkit-full-screen #battle-overlay #enemy-canvas { width:clamp(140px,26dvh,232px)!important; height:clamp(140px,26dvh,232px)!important; }",
      ":fullscreen #battle-overlay .v13-ally-sprite-wrap, :-webkit-full-screen #battle-overlay .v13-ally-sprite-wrap { width:clamp(78px,14.5dvh,132px)!important; height:clamp(78px,14.5dvh,132px)!important; }",
      "@media (max-height:740px) { html #battle-overlay #enemy-canvas { width:clamp(104px,21dvh,168px)!important; height:clamp(104px,21dvh,168px)!important; } html #battle-overlay .v13-ally-sprite-wrap { width:clamp(56px,11.5dvh,92px)!important; height:clamp(56px,11.5dvh,92px)!important; } html #battle-overlay #battle-log { max-height:54px!important; } }",
      "@media (max-width:680px) { html #battle-overlay #battle-party-row { grid-template-columns:repeat(2,minmax(0,1fr))!important; } html #battle-overlay #enemy-canvas { width:clamp(96px,20dvh,142px)!important; height:clamp(96px,20dvh,142px)!important; } html #battle-overlay .v13-ally-sprite-wrap { width:clamp(52px,13vw,72px)!important; height:clamp(52px,13vw,72px)!important; } html #battle-overlay #v13-ally-stage { gap:8px!important; } html #battle-overlay .v13-ally-slot { min-width:52px!important; } html #battle-overlay .bcmd-btn { min-height:28px!important; padding:4px 4px!important; font-size:11px!important; } }",
      "@media (max-height:500px) { html #battle-overlay.open { overflow-y:auto!important; gap:3px!important; padding:3px 6px!important; } html #battle-overlay #enemy-canvas { width:82px!important; height:82px!important; } html #battle-overlay .v13-ally-sprite-wrap { width:46px!important; height:46px!important; } html #battle-overlay #battle-log { min-height:26px!important; max-height:40px!important; font-size:10.5px!important; } }",
      "@keyframes v18SingleEnemyHit { 0%{transform:translate(0,0) scale(1);filter:brightness(2.8) saturate(0.15)} 18%{transform:translate(-14px,-10px) scale(0.92) rotate(-4deg);filter:brightness(2.2) drop-shadow(0 0 22px #fb7185)} 40%{transform:translate(14px,-6px) scale(0.95) rotate(4deg);filter:brightness(1.8)} 68%{transform:translate(-7px,-2px) scale(0.98)} 100%{transform:translate(0,0) scale(1);filter:drop-shadow(0 10px 18px rgba(0,0,0,0.62))} }",
      "@keyframes v18SingleEnemyCast { 0%{transform:translateY(0) scale(1)} 38%{transform:translateY(-16px) scale(1.2);filter:brightness(1.65) drop-shadow(0 0 26px var(--v18-cast-glow,#38bdf8))} 72%{transform:translateY(-11px) scale(1.14);filter:brightness(1.35) drop-shadow(0 0 18px var(--v18-cast-glow,#38bdf8))} 100%{transform:translateY(0) scale(1);filter:drop-shadow(0 10px 18px rgba(0,0,0,0.62))} }",
      "#enemy-canvas.v18-single-hit { animation:v18SingleEnemyHit .48s cubic-bezier(.22,.9,.32,1) both!important; }",
      "#enemy-canvas.v18-single-cast { animation:v18SingleEnemyCast .86s ease-in-out both!important; }",
      "#" + CANVAS_ID + " { position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:2147482900; display:none; }",
      "#" + CANVAS_ID + ".open { display:block; }"
    ].join("\n");
    (document.head || document.documentElement || document.body).appendChild(st);
  }
  function ensureCanvas() {
    if (typeof document === "undefined") return null;
    if (!_cv || !_cv.parentNode) {
      _cv = document.getElementById(CANVAS_ID);
      if (!_cv) {
        _cv = document.createElement("canvas");
        _cv.id = CANVAS_ID;
        (document.body || document.documentElement).appendChild(_cv);
      }
      _ctx = _cv.getContext ? _cv.getContext("2d") : null;
      resizeCanvas();
    }
    return _cv;
  }
  function resizeCanvas() {
    if (!_cv || typeof window === "undefined") return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.max(1, Math.round((window.innerWidth || 1280) * dpr));
    var th = Math.max(1, Math.round((window.innerHeight || 720) * dpr));
    if (_cv.width !== tw || _cv.height !== th) { _cv.width = tw; _cv.height = th; }
    if (_ctx && _ctx.setTransform) _ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function kickRaf() {
    ensureCanvas(); resizeCanvas();
    if (_cv) _cv.classList.add("open");
    if (!_raf && typeof window !== "undefined") {
      var rf = window.requestAnimationFrame || function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
      _raf = rf(tick);
    }
  }
  function clearFx() {
    _anims = []; _dashes = []; _casts = []; _parts = []; _floats = []; _banners = [];
    if (_raf && typeof window !== "undefined" && window.cancelAnimationFrame) { try { window.cancelAnimationFrame(_raf); } catch (_) { void _; } }
    _raf = 0;
    if (_ctx && _cv) {
      try { try{_ctx.setTransform(1,0,0,1,0,0);}catch (_) { void _; } _ctx.clearRect(0,0,(_cv&&_cv.width)||4096,(_cv&&_cv.height)||4096); try{var _dpr=Math.min(window.devicePixelRatio||1,2);_ctx.setTransform(_dpr,0,0,_dpr,0,0);}catch (_) { void _; }; } catch (_) { void _; }
      _cv.classList.remove("open");
    }
    setAllyHidden(-1, false); setEnemyHidden(-1, false);
  }
  function suppressLegacy(ms) { _suppressLegacyUntil = Math.max(_suppressLegacyUntil, Date.now() + (ms || 900)); }
  function isLegacySuppressed() { return Date.now() < _suppressLegacyUntil; }
  function wrapLegacyBattleAvatars() {
    if (_legacyWrapped || !SL.BattleAvatars) return;
    _legacyWrapped = true;
    var BA = SL.BattleAvatars;
    ["playAllyAttack", "playAllySpell", "playEnemyAttack", "playEnemySpell"].forEach(function (fnName) {
      if (typeof BA[fnName] === "function" && !BA[fnName]._v18Wrapped) {
        var orig = BA[fnName];
        var wrapped = function () { if (isLegacySuppressed()) return; return orig.apply(this, arguments); };
        wrapped._v18Wrapped = true;
        BA[fnName] = wrapped;
      }
    });
  }
  function ensureBattleTopWrapAndFold() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById("battle-overlay"), pRow = document.getElementById("battle-party-row");
    if (!ov || !pRow) return;
    var wrap = document.getElementById("v18-btl-top-wrap");
    if (!wrap) {
      wrap = document.createElement("div"); wrap.id = "v18-btl-top-wrap";
      if (pRow.parentNode === ov) { ov.insertBefore(wrap, pRow); wrap.appendChild(pRow); }
    }
    var btn = document.getElementById(FOLD_BTN_ID);
    if (!btn) {
      btn = document.createElement("button"); btn.type = "button"; btn.id = FOLD_BTN_ID;
      btn.addEventListener("click", function (ev) { ev.stopPropagation(); _userTouchedFold = true; toggleBattleFold(!_battleFolded); });
      wrap.appendChild(btn);
    }
    var tBtn = document.getElementById(TEMPO_BTN_ID_P168);
    if (!tBtn) {
      tBtn = document.createElement("button");
      tBtn.type = "button";
      tBtn.id = TEMPO_BTN_ID_P168;
      tBtn.title = "バトル速度を切替（1x / 2x / 3x / 超速4x）";
      tBtn.style.cssText = "margin-left:6px;padding:3px 9px;border-radius:999px;border:1.5px solid #64748b;background:rgba(15,23,42,.88);color:#f8fafc;font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap;";
      tBtn.addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        cycleBattleTempoP168();
        if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE("cursor");
      });
      wrap.appendChild(tBtn);
    }
    syncBattleTempoBtnP168();
    if (!_userTouchedFold) {
      var h = (typeof window !== "undefined" && window.innerHeight) || 800;
      var w = (typeof window !== "undefined" && window.innerWidth) || 1280;
      _battleFolded = (h <= 560) || (w <= 430 && h <= 700);
    }
    applyBattleFoldState();
  }
  function applyBattleFoldState() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById("battle-overlay"), btn = document.getElementById(FOLD_BTN_ID);
    if (ov) ov.classList.toggle("v18-btl-folded", !!_battleFolded);
    if (btn) {
      btn.classList.toggle("is-folded", !!_battleFolded);
      btn.textContent = _battleFolded ? "▼ 全表示" : "▲ 省スペース";
    }
  }
  function toggleBattleFold(flag) {
    _battleFolded = (flag === undefined) ? !_battleFolded : !!flag;
    applyBattleFoldState();
    return _battleFolded;
  }
  function upgradeAllyCanvasRes() {
    if (typeof document === "undefined") return;
    var stage = document.getElementById("v13-ally-stage");
    if (!stage) return;
    var cvs = stage.querySelectorAll(".v13-ally-cv"), changed = false;
    for (var i = 0; i < cvs.length; i++) {
      if (cvs[i].width < 96) { cvs[i].width = 96; cvs[i].height = 96; changed = true; }
    }
    if (changed && SL.BattleAvatars && typeof SL.BattleAvatars.refresh === "function") {
      try { SL.BattleAvatars.refresh(); } catch (_) { void _; }
    }
  }
  function getEnemyTargetPoint(enemyIdx) {
    var fb = { x: (window.innerWidth || 1280) * 0.5, y: (window.innerHeight || 720) * 0.28, w: 120, h: 120, isMulti: false, el: null };
    if (typeof document === "undefined") return fb;
    var ov = document.getElementById("battle-overlay");
    var row = ov && ov.querySelector ? ov.querySelector("#v18-multi-enemy-row.active") : null;
    if (row) {
      var idx = (typeof enemyIdx === "number" && enemyIdx >= 0) ? enemyIdx : (SL.Battle && SL.Battle.getTargetIndex ? SL.Battle.getTargetIndex() : 0);
      var card = row.querySelector('.v18-me-card[data-me-idx="' + idx + '"]') || row.querySelector(".v18-me-card.selected:not(.dead)") || row.querySelector(".v18-me-card:not(.dead)");
      if (card) {
        var cv = card.querySelector(".v18-me-cv") || card, r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : null;
        if (r && r.width > 0 && r.height > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, isMulti: true, el: card, cv: cv, idx: idx };
      }
    }
    var ec = document.getElementById("enemy-canvas");
    if (ec && ec.getBoundingClientRect) {
      var er = ec.getBoundingClientRect();
      if (er.width > 0 && er.height > 0) return { x: er.left + er.width / 2, y: er.top + er.height / 2, w: er.width, h: er.height, isMulti: false, el: ec, cv: ec, idx: 0 };
    }
    return fb;
  }
  function getAllAliveEnemyPoints() {
    var pts = [], ov = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
    var row = ov && ov.querySelector ? ov.querySelector("#v18-multi-enemy-row.active") : null;
    if (row) {
      var cards = row.querySelectorAll(".v18-me-card:not(.dead)");
      for (var i = 0; i < cards.length; i++) pts.push(getEnemyTargetPoint(parseInt(cards[i].getAttribute("data-me-idx"), 10)));
    }
    return pts.length ? pts : [getEnemyTargetPoint(0)];
  }
  function getAllyPoint(allyIdx) {
    var fb = { x: (window.innerWidth || 1280) * 0.5, y: (window.innerHeight || 720) * 0.60, w: 84, h: 84, idx: allyIdx || 0 };
    if (typeof document === "undefined") return fb;
    var stage = document.getElementById("v13-ally-stage");
    if (stage) {
      var idx = (typeof allyIdx === "number" && allyIdx >= 0) ? allyIdx : 0;
      var slot = stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"] .v13-ally-sprite-wrap') || stage.querySelector(".v13-ally-sprite-wrap");
      if (slot && slot.getBoundingClientRect) {
        var r = slot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, idx: idx };
      }
    }
    return fb;
  }
  function getAllAliveAllyPoints() {
    var pts = [], st = SL.State && SL.State.get ? SL.State.get() : null;
    var party = (st && Array.isArray(st.party)) ? st.party : [];
    for (var i = 0; i < party.length; i++) if (party[i] && Number(party[i].hp || 0) > 0) pts.push(getAllyPoint(i));
    return pts.length ? pts : [getAllyPoint(0)];
  }
  
  /* v18-p100-body-hide */
  function p100ToggleAllyBody(idx, hidden) {
    if (typeof document === "undefined") return;
    var stage = document.getElementById("v13-ally-stage");
    if (!stage) return;
    var slots = stage.querySelectorAll(".v13-ally-slot");
    if (idx < 0) {
      for (var i = 0; i < slots.length; i++) {
        slots[i].classList.remove("is-dashing");
        slots[i].style.removeProperty("opacity");
        slots[i].style.removeProperty("visibility");
      }
      return;
    }
    var targets = [];
    var byAttr = stage.querySelectorAll('.v13-ally-slot[data-ally-idx="' + idx + '"]');
    for (var a = 0; a < byAttr.length; a++) targets.push(byAttr[a]);
    if (!targets.length && slots[idx]) targets.push(slots[idx]);
    for (var t = 0; t < targets.length; t++) {
      var el = targets[t];
      if (hidden) {
        el.classList.add("is-dashing");
        el.style.setProperty("opacity", "0", "important");
        el.style.setProperty("visibility", "hidden", "important");
      } else {
        el.classList.remove("is-dashing");
        el.style.removeProperty("opacity");
        el.style.removeProperty("visibility");
      }
    }
  }

  function setAllyHidden(idx, hidden) {
    /* v18-p106-ally-hidden-owner */
    if (idx < 0) {
      _hiddenAllies = {};
      if (typeof document !== "undefined") {
        var _stA = document.getElementById("v13-ally-stage");
        if (_stA) {
          var _allA = _stA.querySelectorAll(".v13-ally-slot");
          for (var _iA = 0; _iA < _allA.length; _iA++) {
            _allA[_iA].classList.remove("is-dashing");
            _allA[_iA].style.removeProperty("opacity");
            _allA[_iA].style.removeProperty("visibility");
            var _subA = _allA[_iA].querySelectorAll(".v13-ally-sprite-wrap,.v13-ally-cv,.v13-ally-shadow,.v13-ally-label");
            for (var _jA = 0; _jA < _subA.length; _jA++) { _subA[_jA].style.removeProperty("opacity"); _subA[_jA].style.removeProperty("visibility"); }
          }
        }
      }
      return;
    }
    if (hidden) _hiddenAllies[idx] = true; else delete _hiddenAllies[idx];
    if (typeof document !== "undefined") {
      var _stB = document.getElementById("v13-ally-stage");
      if (_stB) {
        var _tB = _stB.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"]') || _stB.querySelectorAll(".v13-ally-slot")[idx];
        if (_tB) {
          _tB.classList.toggle("is-dashing", !!hidden);
          var _nodesB = [_tB];
          var _subB = _tB.querySelectorAll(".v13-ally-sprite-wrap,.v13-ally-cv,.v13-ally-shadow,.v13-ally-label");
          for (var _kB = 0; _kB < _subB.length; _kB++) _nodesB.push(_subB[_kB]);
          for (var _nB = 0; _nB < _nodesB.length; _nB++) {
            if (hidden) {
              _nodesB[_nB].style.setProperty("opacity", "0", "important");
              _nodesB[_nB].style.setProperty("visibility", "hidden", "important");
            } else {
              _nodesB[_nB].style.removeProperty("opacity");
              _nodesB[_nB].style.removeProperty("visibility");
            }
          }
        }
      }
    }
    return;
    p100ToggleAllyBody(idx, !!hidden);
    /* v18-p90-force-hide */
    if (typeof document !== "undefined") {
      var _st = document.getElementById("v13-ally-stage");
      if (_st && idx < 0) {
        var _all = _st.querySelectorAll(".v13-ally-slot");
        for (var _i = 0; _i < _all.length; _i++) {
          _all[_i].classList.remove("is-dashing");
          _all[_i].style.removeProperty("opacity");
          _all[_i].style.removeProperty("visibility");
        }
      }
    }
    if (typeof document === "undefined") return;
    var stage = document.getElementById("v13-ally-stage");
    if (!stage) return;
    if (idx < 0) { var all = stage.querySelectorAll(".v13-ally-slot"); for (var i = 0; i < all.length; i++) { all[i].style.opacity = ""; all[i].classList.remove("is-dashing"); all[i].style.removeProperty("visibility"); } /* v18-p104-reset-all */ return; }
    var slot = stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"]');
    if (slot) slot.style.opacity = hidden ? "0.10" : "";
  }
  function setEnemyHidden(idx, hidden) {
    if (typeof document === "undefined") return;
    var ov = document.getElementById("battle-overlay");
    if (!ov) return;
    var row = ov.querySelector("#v18-multi-enemy-row.active");
    if (row) {
      if (idx < 0) { var cvs = row.querySelectorAll(".v18-me-cv"); for (var i = 0; i < cvs.length; i++) cvs[i].style.opacity = ""; return; }
      var cv = row.querySelector('.v18-me-card[data-me-idx="' + idx + '"] .v18-me-cv');
      if (cv) cv.style.opacity = hidden ? "0.14" : "";
    } else {
      var ec = document.getElementById("enemy-canvas");
      if (ec) ec.style.opacity = (idx >= 0 && hidden) ? "0.14" : "";
    }
  }
  function getAllySpriteCanvas(unit, idx, dir, step) {
    if (typeof document === "undefined") return null;
    var monId = unit && (unit.monsterId || unit.speciesId);
    if (monId && typeof SL._getMonFollowerCv === "function") { try { var mc = SL._getMonFollowerCv(monId); if (mc && mc.width > 0) return mc; } catch (_) { void _; } }
    var sp = SL.Sprites;
    if (sp && typeof sp.getChar === "function") {
      var role = "hero";
      if (idx !== 0 && unit && !unit.isHero && unit.id !== "hero") {
        role = unit.sprite || unit.role || unit.avatar || unit.charRole || unit.id || "hero";
        try { if (typeof SL._resolveHumanRole === "function") role = SL._resolveHumanRole(unit) || role; } catch (_) { void _; }
      }
      try { var hc = sp.getChar(role, dir || "up", step ? 1 : 0); if (hc && hc.width > 0) return hc; } catch (_) { void _; }
      try { var h2 = sp.getChar("hero", dir || "up", step ? 1 : 0); if (h2 && h2.width > 0) return h2; } catch (_) { void _; }
    }
    var stage = document.getElementById("v13-ally-stage");
    if (stage) { var scv = stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"] .v13-ally-cv'); if (scv && scv.width > 0) return scv; }
    return null;
  }
  function getEnemySpriteCanvas(enemyIdx, enemyObj) {
    if (typeof document === "undefined") return null;
    var ov = document.getElementById("battle-overlay");
    var row = ov && ov.querySelector ? ov.querySelector("#v18-multi-enemy-row.active") : null;
    if (row) { var cv = row.querySelector('.v18-me-card[data-me-idx="' + enemyIdx + '"] .v18-me-cv'); if (cv && cv.width > 0) return cv; }
    var ec = document.getElementById("enemy-canvas");
    if (ec && ec.width > 0) return ec;
    if (enemyObj && enemyObj.species && SL.Monsters && typeof SL.Monsters.drawMonster === "function") {
      var tmp = document.createElement("canvas"); tmp.width = 32; tmp.height = 32;
      try { SL.Monsters.drawMonster(tmp, enemyObj.species); return tmp; } catch (_) { void _; }
    }
    return null;
  }
  function playCastChargeSE(pal, isEnemy) {
    try {
      var A = SL.Audio; if (A && A.isEnabled && !A.isEnabled()) return;
      var ac = SL._getSharedAudioCtx && SL._getSharedAudioCtx();
      if (!ac || ac.state !== "running") return;
      var now = ac.currentTime, baseF = isEnemy ? 220 : 330;
      var notes = isEnemy ? [baseF, baseF * 1.18, baseF * 1.42, baseF * 1.85] : [baseF, baseF * 1.25, baseF * 1.5, baseF * 2.0];
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain(), t0 = now + i * 0.065;
        o.type = i % 2 === 0 ? "triangle" : "sine";
        o.frequency.setValueAtTime(notes[i], t0);
        o.frequency.exponentialRampToValueAtTime(notes[i] * 1.12, t0 + 0.24);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.08, t0 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + 0.30);
      }
    } catch (_) { void _; }
  }
  function spawnParts(x, y, count, cols, spd, grav, size, life) {
    var now = Date.now();
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2, v = spd * (0.35 + Math.random() * 0.9);
      _parts.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - (grav > 0 ? spd * 0.2 : 0), grav: grav || 0, size: size * (0.65 + Math.random() * 0.8), col: cols[i % cols.length], t0: now, dur: life * (0.65 + Math.random() * 0.45) });
    }
    kickRaf();
  }
  function addFloat(text, x, y, color, big) {
    if (!text) return;
    _floats.push({ text: String(text), x: x + (Math.random() - 0.5) * 14, y: y - 8, color: color || "#ffffff", big: !!big, t0: Date.now(), dur: big ? 980 : 780 });
    kickRaf();
  }
  function addCutinBanner(casterName, skillName, pal, side, dur) {
    _banners.push({ caster: String(casterName || ""), skill: String(skillName || ""), pal: pal, side: side, t0: Date.now(), dur: dur || 980 });
    kickRaf();
  }
  function playComboCutinP168(title, sub, elemKey) {
    var k = String(elemKey || "star").toLowerCase();
    var pal = PALETTES[k] || PALETTES.star || PALETTES.nova;
    var shown = false;
    if (typeof document !== "undefined" && isBattleVisible()) {
      addCutinBanner(String(title || "⚡ コンボ発動！"), String(sub || ""), pal, "ally", scaleMs(860));
      var pt = getEnemyTargetPoint(0);
      if (pt) spawnParts(pt.x, pt.y, 16, [pal.c1, pal.c2, pal.glow], 4.2, 0.08, 4.5, scaleMs(520));
      shown = true;
    }
    return { shown: shown, title: String(title || ""), sub: String(sub || ""), elem: k };
  }
  function playAllyMelee(opts) {
    opts = opts || {};
    var spd = getSpeed(opts.speed), baseImpact = opts.crit ? 370 : 320;
    suppressLegacy(scaleMs(1350, spd));
    if (typeof document === "undefined" || !isBattleVisible()) return baseImpact;
    var fromPt = getAllyPoint(opts.actorIdx || 0), toPt = getEnemyTargetPoint(opts.targetIdx);
    var dx = toPt.x - fromPt.x, dy = toPt.y - fromPt.y, dist = Math.max(1, Math.hypot(dx, dy));
    var stopDist = Math.min(Math.max(42, toPt.h * 0.46), dist * 0.35);
    var hitX = toPt.x - (dx / dist) * stopDist * 0.45, hitY = toPt.y + Math.min(54, Math.max(32, toPt.h * 0.44));
    var _actIdx = opts.actorIdx || 0;
    _dashes = [];
    setAllyHidden(_actIdx, true);
    _dashes.push({ idx: opts.actorIdx || 0, unit: opts.unit, fromX: fromPt.x, fromY: fromPt.y, hitX: hitX, hitY: hitY, toX: toPt.x, toY: toPt.y, size: Math.max(62, fromPt.w || 74), crit: !!opts.crit, skillName: opts.skillName || "", trail: [], impacted: false, impactRatio: 0.46, t0: Date.now(), dur: scaleMs(opts.crit ? 740 : 650, spd) });
    spawnParts(fromPt.x, fromPt.y + fromPt.h * 0.35, 10, ["#e2e8f0", "#94a3b8", "#fde047"], 95, -20, 4.5, 320);
    kickRaf();
    return baseImpact;
  }
  function triggerEnemyHit(targetIdx, dmgOrList, crit, isAoe) {
    if (typeof document === "undefined" || !isBattleVisible()) return;
    var ov = document.getElementById("battle-overlay");
    var multiActive = !!(ov && ov.querySelector && ov.querySelector("#v18-multi-enemy-row.active"));
    if (multiActive) {
      var _hitFlashArg = (isAoe && Array.isArray(dmgOrList)) ? dmgOrList.map(function (it) { return it.idx; }) : !!isAoe;
      if (SL.V18MultiBattle && SL.V18MultiBattle.flashTarget) SL.V18MultiBattle.flashTarget(ov, targetIdx, _hitFlashArg);
      if (isAoe && Array.isArray(dmgOrList)) {
        for (var i = 0; i < dmgOrList.length; i++) {
          var item = dmgOrList[i], ptA = getEnemyTargetPoint(item.idx);
          pushImpactBurst(ptA, crit ? "crit" : "slash", crit ? PALETTES.thunder : PALETTES.slash, crit ? 3 : 2);
          addFloat(item.dmg > 0 ? ("-" + item.dmg) : "GUARD", ptA.x, ptA.y - 10, crit ? "#fde047" : "#ffffff", !!crit || item.dmg >= 60);
        }
      } else {
        var pt = getEnemyTargetPoint(targetIdx);
        pushImpactBurst(pt, crit ? "crit" : "slash", crit ? PALETTES.thunder : PALETTES.slash, crit ? 3 : 2);
        if (crit) addFloat("会心!!", pt.x, pt.y - 34, "#fde047", true);
        if (typeof dmgOrList === "number") addFloat(dmgOrList > 0 ? ("-" + dmgOrList) : "0", pt.x, pt.y - 8, crit ? "#fde047" : "#ffffff", !!crit || dmgOrList >= 60);
      }
    } else {
      var ec = document.getElementById("enemy-canvas");
      if (ec) { ec.classList.remove("v18-single-hit"); try { void ec.offsetWidth; } catch (_) { void _; } ec.classList.add("v18-single-hit"); setTimeout(function () { if (ec) ec.classList.remove("v18-single-hit"); }, 500); }
      var ptS = getEnemyTargetPoint(0);
      pushImpactBurst(ptS, crit ? "crit" : "slash", crit ? PALETTES.thunder : PALETTES.slash, crit ? 3 : 2);
      if (crit) addFloat("会心!!", ptS.x, ptS.y - 38, "#fde047", true);
      if (typeof dmgOrList === "number") addFloat(dmgOrList > 0 ? ("-" + dmgOrList) : "0", ptS.x, ptS.y - 10, crit ? "#fde047" : "#ffffff", !!crit || dmgOrList >= 60);
    }
  }
  function triggerAllyHit(allyIdx, dmg, blocked) {
    if (typeof document === "undefined" || !isBattleVisible()) return;
    var pt = getAllyPoint(allyIdx), stage = document.getElementById("v13-ally-stage");
    var slot = stage && stage.querySelector('.v13-ally-slot[data-ally-idx="' + allyIdx + '"]');
    if (slot) { slot.classList.remove("anim-hit", "anim-def"); try { void slot.offsetWidth; } catch (_) { void _; } slot.classList.add(blocked ? "anim-def" : "anim-hit"); setTimeout(function () { if (slot) slot.classList.remove("anim-hit", "anim-def"); }, 420); }
    if (blocked) { addFloat("GUARD!", pt.x, pt.y - 16, "#7dd3fc", true); spawnParts(pt.x, pt.y, 16, ["#e0f2fe", "#38bdf8", "#facc15"], 110, -20, 4.5, 420); }
    else { addFloat("-" + dmg, pt.x, pt.y - 12, "#fca5a5", dmg >= 25); spawnParts(pt.x, pt.y, 14, ["#ffffff", "#fb7185", "#ef4444"], 110, 45, 4.5, 380); }
    kickRaf();
  }
  function playSkillSequence(opts) {
    opts = opts || {};
    var spd = getSpeed(opts.speed), sk = opts.skillDef || {}, sName = String(opts.skillName || "");
    if (sk.type === "phys" && !opts.allEnemies) {
      return playAllyMelee({ actorIdx: opts.actorIdx || 0, unit: opts.unit, targetIdx: opts.targetEnemyIdx, crit: (sk.mult || 1) >= 2.1, skillName: sName, speed: spd });
    }
    var info = classifyElement(sName, sk), castBaseMs = 720 + info.lv * 65;
    suppressLegacy(scaleMs(castBaseMs + 750, spd));
    if (typeof document === "undefined" || !isBattleVisible()) return castBaseMs;
    var fromPt = getAllyPoint(opts.actorIdx || 0), targetPts;
    if (info.isBeneficial || /^heal_|^buff_|^revive|^regen_/.test(String(sk.type || ""))) {
      targetPts = (/_all$|buff_/.test(String(sk.type || ""))) ? getAllAliveAllyPoints() : [fromPt];
    } else {
      if (Array.isArray(opts.targetEnemyIndices) && opts.targetEnemyIndices.length > 0) {
        targetPts = opts.targetEnemyIndices.map(function (ei) { return getEnemyTargetPoint(ei); });
      } else {
        targetPts = opts.allEnemies ? getAllAliveEnemyPoints() : [getEnemyTargetPoint(opts.targetEnemyIdx)];
      }
    }
    var castDur = scaleMs(castBaseMs, spd), totalDur = scaleMs(castBaseMs + 520, spd);
    setAllyHidden(opts.actorIdx || 0, true);
    playCastChargeSE(info.pal, false);
    addCutinBanner((opts.unit && opts.unit.name) || "味方", sName, info.pal, "ally", scaleMs(castBaseMs + 280, spd));
    _casts.push({ side: "ally", actorIdx: opts.actorIdx || 0, unit: opts.unit, fromPt: fromPt, targetPts: targetPts, elem: info.elem, lv: info.lv, pal: info.pal, skillName: sName, t0: Date.now(), castDur: castDur, dur: totalDur, spellLaunched: false });
    kickRaf();
    return castBaseMs;
  }
  function playEnemyAction(opts) {
    opts = opts || {};
    var spd = getSpeed(opts.speed), ov = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
    var enemyIdx = typeof opts.enemyIdx === "number" ? opts.enemyIdx : 0;
    if (!opts.isMagic) {
      /* v18-p106-pinpoint-enemy-lunge */
      suppressLegacy(scaleMs(1200, spd));
      if (typeof document === "undefined" || !isBattleVisible()) return 280;
      var ePtM = getEnemyTargetPoint(enemyIdx), aPtM = getAllyPoint(opts.targetAllyIdx || 0);
      var dxE = aPtM.x - ePtM.x, dyE = aPtM.y - ePtM.y, distE = Math.max(1, Math.hypot(dxE, dyE));
      var stopE = Math.min(Math.max(30, (aPtM.h || 74) * 0.40), distE * 0.25);
      var moveE = Math.max(36, distE - stopE);
      var lx = Math.round((dxE / distE) * moveE), ly = Math.round((dyE / distE) * moveE);
      var actDur = scaleMs(480, spd), animDur = Math.max(200, actDur - 20) + "ms";
      if (ov && ov.querySelector && ov.querySelector("#v18-multi-enemy-row.active")) {
        if (ePtM && ePtM.el && ePtM.el.style) {
          ePtM.el.style.setProperty("--v13-elx", lx + "px");
          ePtM.el.style.setProperty("--v13-ely", ly + "px");
          ePtM.el.style.setProperty("animation-duration", animDur, "important");
          (function (elRef) { setTimeout(function () { if (elRef && elRef.style) elRef.style.removeProperty("animation-duration"); }, actDur + 40); })(ePtM.el);
        }
        if (SL.V18MultiBattle && SL.V18MultiBattle.pulseEnemyActor) SL.V18MultiBattle.pulseEnemyActor(ov, enemyIdx, "act", actDur);
      } else {
        var ec = document.getElementById("enemy-canvas");
        if (ec) {
          ec.style.setProperty("--v13-elx", lx + "px");
          ec.style.setProperty("--v13-ely", ly + "px");
          ec.style.setProperty("animation-duration", animDur, "important");
          ec.classList.remove("v13-enemy-lunge");
          try { void ec.offsetWidth; } catch (_) { void _; }
          ec.classList.add("v13-enemy-lunge");
          setTimeout(function () { if (ec) { ec.classList.remove("v13-enemy-lunge"); ec.style.removeProperty("animation-duration"); } }, actDur);
        }
      }
      setTimeout(function () { if (isBattleVisible()) pushSpellBurst("slash", 2, ePtM, [aPtM], { c1: "#ffffff", c2: "#fb7185", c3: "#dc2626", glow: "#f43f5e" }, scaleMs(320, spd)); }, scaleMs(180, spd));
      kickRaf();
      return 280;
    }
    var info = classifyElement(opts.skillName || "魔力波", null), castBaseMs = 740 + Math.min(3, info.lv) * 60;
    suppressLegacy(scaleMs(castBaseMs + 750, spd));
    if (typeof document === "undefined" || !isBattleVisible()) return castBaseMs;
    var fromPt = getEnemyTargetPoint(enemyIdx);
    var targetPts = (Array.isArray(opts.targetAllyIndices) && opts.targetAllyIndices.length > 0)
      ? opts.targetAllyIndices.map(function (ai) { return getAllyPoint(ai); })
      : [getAllyPoint(opts.targetAllyIdx || 0)];
    var castDur = scaleMs(castBaseMs, spd), totalDur = scaleMs(castBaseMs + 480, spd);
    if (ov && ov.querySelector && ov.querySelector("#v18-multi-enemy-row.active")) {
      if (SL.V18MultiBattle && SL.V18MultiBattle.pulseEnemyActor) SL.V18MultiBattle.pulseEnemyActor(ov, enemyIdx, "cast", castDur + 120);
    } else {
      var ec2 = document.getElementById("enemy-canvas");
      if (ec2) { ec2.style.setProperty("--v18-cast-glow", info.pal.glow); ec2.classList.remove("v18-single-cast"); try { void ec2.offsetWidth; } catch (_) { void _; } ec2.classList.add("v18-single-cast"); setTimeout(function () { if (ec2) ec2.classList.remove("v18-single-cast"); }, castDur + 140); }
    }
    setEnemyHidden(enemyIdx, true);
    playCastChargeSE(info.pal, true);
    addCutinBanner((opts.enemy && opts.enemy.name) || "モンスター", opts.skillName || "特技", info.pal, "enemy", scaleMs(castBaseMs + 260, spd));
    _casts.push({ side: "enemy", enemyIdx: enemyIdx, enemy: opts.enemy, fromPt: fromPt, targetPts: targetPts, elem: info.elem, lv: Math.max(2, info.lv), pal: info.pal, skillName: opts.skillName || "特技", t0: Date.now(), castDur: castDur, dur: totalDur, spellLaunched: false });
    kickRaf();
    return castBaseMs;
  }
  function pushImpactBurst(pt, kind, pal, lv) {
    _anims.push({ type: kind, lv: lv || 2, fromX: pt.x, fromY: pt.y, toX: pt.x, toY: pt.y, pal: pal || PALETTES.slash, t0: Date.now(), dur: kind === "crit" ? 460 : 340 });
    spawnParts(pt.x, pt.y, kind === "crit" ? 28 : 16, [pal.c1, pal.c2, pal.c3], kind === "crit" ? 190 : 125, 40, kind === "crit" ? 6 : 4.5, 420);
    kickRaf();
  }
  function makeBolt(x0, y0, x1, y1, segs, spread) {
    var pts = [{ x: x0, y: y0 }];
    for (var i = 1; i < segs; i++) { var t = i / segs; pts.push({ x: x0 + (x1 - x0) * t + (Math.random() - 0.5) * spread, y: y0 + (y1 - y0) * t + (Math.random() - 0.5) * (spread * 0.25) }); }
    pts.push({ x: x1, y: y1 });
    return pts;
  }
  function pushSpellBurst(elem, lv, fromPt, targetPts, pal, dur) {
    var now = Date.now();
    for (var i = 0; i < targetPts.length; i++) {
      var tp = targetPts[i], bolts = null;
      if (elem === "thunder") {
        bolts = []; var cnt = Math.min(5, 2 + lv);
        for (var b = 0; b < cnt; b++) { var ox = (b - (cnt - 1) / 2) * 26; bolts.push(makeBolt(tp.x + ox * 1.3, Math.max(0, tp.y - 260), tp.x + ox * 0.4, tp.y + 12, 9, 44)); }
      }
      _anims.push({ type: elem, lv: lv, fromX: fromPt.x, fromY: fromPt.y, toX: tp.x, toY: tp.y, pal: pal, bolts: bolts, t0: now, dur: dur || (640 + lv * 80) });
      spawnParts(tp.x, tp.y, 18 + lv * 7, [pal.c1, pal.c2, pal.c3], 130 + lv * 35, elem === "heal" || elem === "revive" ? -110 : (elem === "earth" ? 260 : 30), 5.5, 520);
    }
    kickRaf();
  }
  function drawStar(g, cx, cy, spikes, outerR, innerR, rot) {
    g.beginPath();
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 === 0 ? outerR : innerR, a = rot + (i * Math.PI) / spikes;
      if (i === 0) g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
  }
  function drawOrnateMagicCircle(g, cx, cy, radius, rot, pal, alpha, flatY) {
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, alpha)); g.translate(cx, cy);
    if (flatY) g.scale(1, flatY);
    g.rotate(rot);
    var grd = g.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.25);
    grd.addColorStop(0, "rgba(255,255,255,0.22)"); grd.addColorStop(0.65, pal.bg || "rgba(56,189,248,0.18)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd; g.beginPath(); g.arc(0, 0, radius * 1.25, 0, Math.PI * 2); g.fill();
    g.shadowColor = pal.glow; g.shadowBlur = 18;
    g.strokeStyle = pal.c1; g.lineWidth = 3.2; g.beginPath(); g.arc(0, 0, radius, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = pal.c2; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, radius * 0.84, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, radius * 0.56, 0, Math.PI * 2); g.stroke();
    for (var t = 0; t < 2; t++) {
      g.beginPath();
      for (var k = 0; k < 3; k++) { var ang = (k * Math.PI * 2) / 3 + (t * Math.PI) / 3; if (k === 0) g.moveTo(Math.cos(ang) * radius * 0.84, Math.sin(ang) * radius * 0.84); else g.lineTo(Math.cos(ang) * radius * 0.84, Math.sin(ang) * radius * 0.84); }
      g.closePath(); g.strokeStyle = t === 0 ? pal.c1 : pal.c2; g.lineWidth = 2.2; g.stroke();
    }
    for (var n = 0; n < 8; n++) {
      var na = (n * Math.PI * 2) / 8; g.fillStyle = n % 2 === 0 ? pal.c1 : pal.c2;
      drawStar(g, Math.cos(na) * radius * 0.92, Math.sin(na) * radius * 0.92, 4, radius * 0.095, radius * 0.038, -rot * 2); g.fill();
    }
    g.restore();
  }
  function drawCastSequence(g, c, now) {
    var elapsed = now - c.t0, p = elapsed / c.dur;
    if (p >= 1) { if (c.side === "ally") setAllyHidden(c.actorIdx, false); else setEnemyHidden(c.enemyIdx, false); return false; }
    var w = window.innerWidth || 1280, h = window.innerHeight || 720, cp = Math.min(1, elapsed / Math.max(1, c.castDur)), pal = c.pal;
    var bgAlpha = cp < 0.85 ? Math.sin(Math.min(1, cp * 1.4) * Math.PI * 0.5) * 0.62 : Math.max(0, (1 - p) * 1.6);
    g.save(); g.globalAlpha = Math.max(0, Math.min(0.62, bgAlpha));
    var bgrd = g.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.45, Math.max(w, h) * 0.72);
    bgrd.addColorStop(0, pal.bg); bgrd.addColorStop(1, "rgba(2,6,23,0.78)"); g.fillStyle = bgrd; g.fillRect(0, 0, w, h);
    var anchorX = c.fromPt.x + (w * 0.5 - c.fromPt.x) * (cp < 0.85 ? Math.sin(Math.min(1, cp * 1.8) * Math.PI * 0.5) * 0.58 : (1 - (p - 0.6) / 0.4) * 0.58);
    var anchorY = c.side === "ally" ? (c.fromPt.y - Math.sin(Math.min(1, cp * 1.35) * Math.PI * 0.5) * Math.min(72, h * 0.11)) : (c.fromPt.y + Math.sin(Math.min(1, cp * 1.35) * Math.PI * 0.5) * Math.min(46, h * 0.07));
    if (p > 0.72) { var backT = (p - 0.72) / 0.28; anchorX += (c.fromPt.x - anchorX) * backT; anchorY += (c.fromPt.y - anchorY) * backT; }
    if (cp < 0.96) {
      g.strokeStyle = pal.c2; g.globalAlpha = Math.sin(cp * Math.PI) * 0.35; g.lineWidth = 2;
      for (var rl = 0; rl < 16; rl++) { var rAng = (rl * Math.PI * 2) / 16 + cp * 1.4, rIn = 65 + (rl % 3) * 18, rOut = Math.max(w, h) * 0.48; g.beginPath(); g.moveTo(anchorX + Math.cos(rAng) * rIn, anchorY + Math.sin(rAng) * rIn); g.lineTo(anchorX + Math.cos(rAng) * rOut, anchorY + Math.sin(rAng) * rOut); g.stroke(); }
    }
    g.restore();
    var circleScale = cp < 0.25 ? (cp / 0.25) : (p > 0.78 ? (1 - p) / 0.22 : 1);
    var baseRad = Math.min(w, h) * (0.145 + c.lv * 0.018);
    drawOrnateMagicCircle(g, anchorX, anchorY + 38, baseRad * 1.05 * circleScale, cp * 4.2, pal, circleScale * 0.9, 0.38);
    drawOrnateMagicCircle(g, anchorX, anchorY - 4, baseRad * 0.92 * circleScale, -cp * 3.1, pal, circleScale * 0.78, 0);
    if (cp < 0.88) {
      g.save(); var orbs = 10 + c.lv * 3;
      for (var oi = 0; oi < orbs; oi++) {
        var op = (cp * 1.85 + oi / orbs) % 1, distO = baseRad * 1.55 * (1 - op), oAng = (oi * Math.PI * 2) / orbs + op * 5.2;
        g.globalAlpha = Math.sin(op * Math.PI) * 0.95; g.fillStyle = oi % 2 === 0 ? pal.c1 : pal.c2; g.shadowColor = pal.glow; g.shadowBlur = 12;
        g.beginPath(); g.arc(anchorX + Math.cos(oAng) * distO, anchorY + Math.sin(oAng) * distO * 0.75, 3.5 + (1 - op) * 5.5, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    var img = c.side === "ally" ? getAllySpriteCanvas(c.unit, c.actorIdx, cp < 0.85 ? "up" : "down", Math.floor(cp * 8) % 2) : getEnemySpriteCanvas(c.enemyIdx, c.enemy);
    if (img) {
      var avBase = Math.max(82, Math.min(148, (c.fromPt.w || 90) * 1.45));
      var pulseSc = cp < 0.78 ? (1.0 + 0.35 * Math.sin(Math.min(1, cp * 1.4) * Math.PI * 0.5) + Math.sin(cp * 18) * 0.04) : (1.35 - (p - 0.55) * 0.75);
      var avSize = avBase * Math.max(0.95, pulseSc), bobY = Math.sin(cp * Math.PI * 4) * 7;
      g.save(); g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.45 * circleScale; g.shadowColor = pal.glow; g.shadowBlur = 28;
      var ag = g.createRadialGradient(anchorX, anchorY + bobY, 8, anchorX, anchorY + bobY, avSize * 0.78);
      ag.addColorStop(0, pal.c1); ag.addColorStop(0.5, pal.c2); ag.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = ag; g.beginPath(); g.arc(anchorX, anchorY + bobY, avSize * 0.78, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.shadowColor = pal.glow; g.shadowBlur = 20;
      g.drawImage(img, anchorX - avSize / 2, anchorY + bobY - avSize / 2, avSize, avSize);
      if (cp > 0.2 && cp < 0.96) {
        var crestP = (cp - 0.2) / 0.76; g.globalAlpha = Math.sin(crestP * Math.PI); g.fillStyle = pal.c1;
        drawStar(g, anchorX, anchorY + bobY - avSize * 0.58, 6, 16 + crestP * 22, 6 + crestP * 6, crestP * 5); g.fill();
      }
      g.restore();
    }
    if (!c.spellLaunched && cp >= 0.62) {
      c.spellLaunched = true;
      pushSpellBurst(c.elem, c.lv, { x: anchorX, y: anchorY }, c.targetPts, pal, Math.max(460, c.dur - elapsed + 180));
      spawnParts(anchorX, anchorY, 24, [pal.c1, pal.c2, pal.c3], 185, 0, 5.5, 420);
    }
    return true;
  }
  function drawCutinBanner(g, b, now) {
    var p = (now - b.t0) / b.dur; if (p >= 1) return false;
    var w = window.innerWidth || 1280, h = window.innerHeight || 720;
    var slide = p < 0.16 ? (p / 0.16) : (p > 0.80 ? (1 - p) / 0.20 : 1), ease = 1 - Math.pow(1 - slide, 3);
    var y = b.side === "enemy" ? Math.max(66, h * 0.14) : Math.min(h - 170, h * 0.72), bandH = Math.max(42, Math.min(58, h * 0.072));
    var cx = w * 0.5 + (1 - ease) * (b.side === "enemy" ? -160 : 160);
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, ease));
    var grd = g.createLinearGradient(0, y - bandH / 2, w, y + bandH / 2);
    grd.addColorStop(0, "rgba(2,6,23,0)"); grd.addColorStop(0.18, "rgba(15,23,42,0.92)"); grd.addColorStop(0.5, b.pal.bg.replace(/[\d.]+\)$/, "0.92)")); grd.addColorStop(0.82, "rgba(15,23,42,0.92)"); grd.addColorStop(1, "rgba(2,6,23,0)");
    g.fillStyle = grd; g.fillRect(0, y - bandH / 2, w, bandH);
    g.fillStyle = b.pal.c2; g.fillRect(w * 0.12, y - bandH / 2, w * 0.76, 2.5); g.fillRect(w * 0.12, y + bandH / 2 - 2.5, w * 0.76, 2.5);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 " + Math.round(bandH * 0.48) + "px system-ui, -apple-system, sans-serif";
    g.lineWidth = 5; g.strokeStyle = "#020617";
    var label = b.pal.icon + " " + b.caster + " 詠唱 『" + b.skill + "』";
    g.strokeText(label, cx, y + 1); g.fillStyle = b.pal.c1; g.shadowColor = b.pal.glow; g.shadowBlur = 14; g.fillText(label, cx, y + 1);
    g.restore(); return true;
  }
  function drawDash(g, d, now) {
    var p = (now - d.t0) / d.dur;
    if (p >= 1) {
      setAllyHidden(d.idx, false);
      return false;
    }
    var x, y, sc, step, dir;
    if (p < d.impactRatio) {
      var t1 = p / d.impactRatio, e1 = 1 - Math.pow(1 - t1, 2.2);
      x = d.fromX + (d.hitX - d.fromX) * e1;
      y = d.fromY + (d.hitY - d.fromY) * e1 - Math.sin(t1 * Math.PI) * 26;
      sc = 1 + 0.36 * e1;
      step = Math.floor(t1 * 5) % 2;
      dir = "up";
    } else if (p < 0.68) {
      var t2 = (p - d.impactRatio) / (0.68 - d.impactRatio);
      if (!d.impacted) {
        d.impacted = true;
        spawnParts(d.toX, d.toY, d.crit ? 22 : 12, ["#ffffff", "#7dd3fc", "#fde047"], 145, 35, 5, 340);
      }
      var lung = Math.sin(t2 * Math.PI);
      x = d.hitX + (d.toX - d.hitX) * lung * 0.45;
      y = d.hitY - lung * 22;
      sc = 1.38 + lung * 0.18;
      step = 1;
      dir = "up";
    } else {
      var t3 = (p - 0.68) / 0.32, e3 = t3 * t3 * (3 - 2 * t3);
      x = d.hitX + (d.fromX - d.hitX) * e3;
      y = d.hitY + (d.fromY - d.hitY) * e3 - Math.sin(t3 * Math.PI) * 24;
      sc = 1.36 - 0.36 * e3;
      step = Math.floor(t3 * 4) % 2;
      dir = "down";
    }
    var img = getAllySpriteCanvas(d.unit, d.idx, dir, step);
    if (!img) return true;
    g.save();
    g.imageSmoothingEnabled = false;
    var baseSize = d.size || 74;
    g.globalAlpha = 0.48;
    g.fillStyle = "#000000";
    g.beginPath();
    g.ellipse(x, y + baseSize * sc * 0.45, baseSize * sc * 0.34, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    g.shadowColor = d.crit ? "#facc15" : "#38bdf8";
    g.shadowBlur = d.crit ? 22 : 12;
    var dw = baseSize * sc;
    g.drawImage(img, x - dw / 2, y - dw / 2, dw, dw);
    if (p >= d.impactRatio && p <= 0.66) {
      var sp = (p - d.impactRatio) / (0.66 - d.impactRatio);
      g.strokeStyle = d.crit ? "#fde047" : "#ffffff";
      g.lineWidth = (d.crit ? 10 : 7) * (1 - sp * 0.6);
      g.lineCap = "round";
      g.beginPath();
      g.arc(d.toX, d.toY, 44 + sp * 28, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 1.15 * Math.min(1, sp * 1.8));
      g.stroke();
    }
    g.restore();
    return true;
  }
  function drawSpellAnim(g, a, p) {
    g.save(); var pal = a.pal || PALETTES.nova, sc = 1.05 + (a.lv || 2) * 0.24;
    if (a.type === "slash" || a.type === "crit") {
      var isCrit = a.type === "crit"; g.globalAlpha = Math.max(0, p < 0.7 ? 1 : (1 - p) / 0.3); g.translate(a.toX, a.toY);
      for (var s = 0; s < (isCrit ? 3 : 2); s++) {
        g.save(); g.rotate(s === 0 ? -0.72 : (s === 1 ? 0.72 : 0)); var len = (54 + s * 10) * sc, prog = Math.min(1, p * 2.5);
        g.strokeStyle = isCrit ? "#facc15" : pal.c2; g.shadowColor = isCrit ? "#f59e0b" : pal.glow; g.shadowBlur = 18; g.lineWidth = (isCrit ? 12 : 8) * (1 - p * 0.65); g.lineCap = "round";
        g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -18, -len + len * 2 * prog, 0); g.stroke();
        g.strokeStyle = "#ffffff"; g.lineWidth = (isCrit ? 5 : 3.5) * (1 - p * 0.65); g.stroke(); g.restore();
      }
      g.strokeStyle = isCrit ? "#fde047" : pal.c1; g.lineWidth = 4.5 * (1 - p); g.beginPath(); g.arc(0, 0, (24 + p * 68) * sc, 0, Math.PI * 2); g.stroke(); g.restore(); return;
    }
    if (a.type === "fire") {
      if (p < 0.44) {
        var tp = p / 0.44;
        for (var stream = -1; stream <= 1; stream += 2) {
          var fx = a.fromX + (a.toX - a.fromX) * tp + Math.sin(tp * Math.PI * 3) * 28 * stream, fy = a.fromY + (a.toY - a.fromY) * tp - Math.sin(tp * Math.PI) * 36;
          g.fillStyle = pal.c2; g.shadowColor = pal.glow; g.shadowBlur = 22; g.beginPath(); g.arc(fx, fy, 18 * sc, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#ffffff"; g.beginPath(); g.arc(fx, fy, 8 * sc, 0, Math.PI * 2); g.fill();
        }
      }
      if (p >= 0.30) {
        var ep = (p - 0.30) / 0.70; g.globalAlpha = Math.max(0, 1 - ep); var rad = (34 + ep * 82) * sc;
        var grd = g.createRadialGradient(a.toX, a.toY, 4, a.toX, a.toY, rad); grd.addColorStop(0, "#ffffff"); grd.addColorStop(0.32, "#fde047"); grd.addColorStop(0.65, pal.c2); grd.addColorStop(1, "rgba(220,38,38,0)");
        g.fillStyle = grd; g.beginPath(); g.arc(a.toX, a.toY, rad, 0, Math.PI * 2); g.fill();
        var pw = (28 + (1 - ep) * 22) * sc, ph = (120 + ep * 110) * sc;
        var pgrd = g.createLinearGradient(a.toX, a.toY + 35, a.toX, a.toY - ph); pgrd.addColorStop(0, pal.c3); pgrd.addColorStop(0.5, pal.c2); pgrd.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = pgrd; g.fillRect(a.toX - pw / 2, a.toY - ph, pw, ph + 35);
      }
      g.restore(); return;
    }
    if (a.type === "ice") {
      var ip = Math.min(1, p * 1.7), lances = 4 + (a.lv || 2); g.shadowColor = pal.glow; g.shadowBlur = 16;
      for (var i = 0; i < lances; i++) {
        var offX = (i - (lances - 1) / 2) * 24 * sc, stp = Math.max(0, Math.min(1, ip * 1.25 - i * 0.08)), ly = a.toY - 220 * (1 - stp) + 12;
        g.globalAlpha = Math.max(0, 1 - Math.max(0, p - 0.55) / 0.45); g.fillStyle = i % 2 === 0 ? pal.c1 : pal.c2;
        g.beginPath(); g.moveTo(a.toX + offX, ly + 28 * sc); g.lineTo(a.toX + offX - 8 * sc, ly - 18 * sc); g.lineTo(a.toX + offX, ly - 32 * sc); g.lineTo(a.toX + offX + 8 * sc, ly - 18 * sc); g.closePath(); g.fill();
      }
      if (p > 0.35) {
        var fp = (p - 0.35) / 0.65; g.globalAlpha = Math.max(0, 1 - fp); g.translate(a.toX, a.toY); g.rotate(fp * 1.2); g.strokeStyle = pal.c1; g.lineWidth = 4; var cr = (28 + fp * 64) * sc;
        for (var k = 0; k < 6; k++) { var ka = (k * Math.PI) / 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ka) * cr, Math.sin(ka) * cr); g.stroke(); }
        g.strokeStyle = pal.c2; g.beginPath(); g.arc(0, 0, cr * 0.78, 0, Math.PI * 2); g.stroke();
      }
      g.restore(); return;
    }
    if (a.type === "thunder") {
      if (p < 0.25) { g.fillStyle = "rgba(254,249,195," + ((1 - p / 0.25) * 0.26) + ")"; g.fillRect(0, 0, window.innerWidth || 1280, window.innerHeight || 720); }
      g.globalAlpha = Math.max(0, (1 - p * 0.85) * ((Math.floor(p * 18) % 2 === 0) ? 1 : 0.48));
      var bolts = a.bolts || [];
      for (var b = 0; b < bolts.length; b++) {
        var pts = bolts[b]; g.strokeStyle = b % 2 === 0 ? pal.c2 : "#60a5fa"; g.shadowColor = pal.glow; g.shadowBlur = 24; g.lineWidth = 10 * sc;
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var m = 1; m < pts.length; m++) g.lineTo(pts[m].x, pts[m].y); g.stroke();
        g.strokeStyle = "#ffffff"; g.lineWidth = 3.5 * sc; g.stroke();
      }
      g.strokeStyle = pal.c2; g.lineWidth = 5 * (1 - p); g.beginPath(); g.ellipse(a.toX, a.toY + 14, (28 + p * 74) * sc, (10 + p * 26) * sc, 0, 0, Math.PI * 2); g.stroke(); g.restore(); return;
    }
    if (a.type === "wind") {
      g.globalAlpha = Math.max(0, p < 0.18 ? p / 0.18 : (1 - p) / 0.82); g.shadowColor = pal.glow; g.shadowBlur = 16;
      for (var w = 0; w < 7 + (a.lv || 2); w++) {
        var wp = (p * 1.8 + w / (7 + (a.lv || 2))) % 1, wy = a.toY + 46 - wp * 145 * sc, wr = (20 + wp * 58) * sc;
        g.strokeStyle = w % 2 === 0 ? pal.c2 : pal.c1; g.lineWidth = 4.2; g.beginPath(); g.ellipse(a.toX + Math.sin(wp * 10 + w) * 12, wy, wr, wr * 0.34, 0, wp * 7, wp * 7 + Math.PI * 1.35); g.stroke();
      }
      g.restore(); return;
    }
    if (a.type === "dark") {
      g.globalAlpha = Math.max(0, 1 - Math.abs(p - 0.45) * 1.6);
      var dr = p < 0.45 ? (82 * (1 - p / 0.45) + 18) * sc : (18 + ((p - 0.45) / 0.55) * 96) * sc;
      g.fillStyle = "rgba(30,6,66,0.72)"; g.shadowColor = pal.glow; g.shadowBlur = 24; g.beginPath(); g.arc(a.toX, a.toY, dr, 0, Math.PI * 2); g.fill();
      g.strokeStyle = pal.c2; g.lineWidth = 4.5; g.stroke();
      for (var o = 0; o < 6; o++) { var oa = p * 9 + (o * Math.PI * 2) / 6; g.fillStyle = o % 2 === 0 ? pal.c1 : pal.c2; g.beginPath(); g.arc(a.toX + Math.cos(oa) * dr, a.toY + Math.sin(oa) * dr, 6 * sc, 0, Math.PI * 2); g.fill(); }
      g.restore(); return;
    }
    if (a.type === "heal" || a.type === "revive" || a.type === "buff") {
      g.globalAlpha = Math.max(0, (p < 0.2 ? p / 0.2 : (1 - p) / 0.8) * 0.92);
      var pw2 = 46 * sc, hgrd = g.createLinearGradient(a.toX, a.toY + 42, a.toX, a.toY - 120 * sc);
      hgrd.addColorStop(0, pal.c2); hgrd.addColorStop(0.55, pal.c1); hgrd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = hgrd; g.fillRect(a.toX - pw2 / 2, a.toY - 120 * sc, pw2, 162 * sc);
      g.strokeStyle = pal.c1; g.shadowColor = pal.glow; g.shadowBlur = 16; g.lineWidth = 3.2;
      for (var hr = 0; hr < 3; hr++) { var ry = a.toY + 36 - ((p * 1.4 + hr * 0.33) % 1) * 115 * sc; g.beginPath(); g.ellipse(a.toX, ry, 34 * sc, 11 * sc, 0, 0, Math.PI * 2); g.stroke(); }
      g.restore(); return;
    }
    if (a.type === "debuff" || a.type === "sonic") {
      g.globalAlpha = Math.max(0, 1 - p); g.shadowColor = pal.glow; g.shadowBlur = 18;
      for (var sr = 0; sr < 4; sr++) { var sp = (p * 1.4 - sr * 0.14); if (sp <= 0 || sp >= 1) continue; g.strokeStyle = sr % 2 === 0 ? pal.c2 : pal.c1; g.lineWidth = 5 * (1 - sp); g.beginPath(); g.arc(a.toX, a.toY, (18 + sp * 95) * sc, 0, Math.PI * 2); g.stroke(); }
      g.restore(); return;
    }
    if (a.type === "earth") {
      g.globalAlpha = Math.max(0, 1 - p);
      for (var ep2 = 0; ep2 < 5; ep2++) { var px = a.toX + (ep2 - 2) * 22 * sc, ph2 = Math.sin(Math.min(1, p * 1.5) * Math.PI) * (76 + (ep2 % 2) * 24) * sc; g.fillStyle = ep2 % 2 === 0 ? pal.c2 : pal.c3; g.fillRect(px - 9 * sc, a.toY + 34 - ph2, 18 * sc, ph2); g.fillStyle = pal.c1; g.fillRect(px - 6 * sc, a.toY + 34 - ph2, 6 * sc, Math.min(12, ph2)); }
      g.strokeStyle = pal.c2; g.lineWidth = 5 * (1 - p); g.beginPath(); g.ellipse(a.toX, a.toY + 34, (28 + p * 82) * sc, (10 + p * 24) * sc, 0, 0, Math.PI * 2); g.stroke(); g.restore(); return;
    }
    if (p < 0.45) {
      var bp = p / 0.45; g.globalAlpha = 0.95; g.strokeStyle = pal.c2; g.shadowColor = pal.glow; g.shadowBlur = 24; g.lineWidth = 18 * sc * (1 - bp * 0.2); g.lineCap = "round";
      g.beginPath(); g.moveTo(a.fromX, a.fromY); g.lineTo(a.fromX + (a.toX - a.fromX) * bp, a.fromY + (a.toY - a.fromY) * bp); g.stroke();
      g.strokeStyle = "#ffffff"; g.lineWidth = 7 * sc; g.stroke();
    }
    if (p >= 0.26) {
      var sp2 = (p - 0.26) / 0.74; g.globalAlpha = Math.max(0, 1 - sp2);
      var ng = g.createRadialGradient(a.toX, a.toY, 4, a.toX, a.toY, (28 + sp2 * 96) * sc); ng.addColorStop(0, "#ffffff"); ng.addColorStop(0.4, pal.c2); ng.addColorStop(0.75, pal.c3); ng.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = ng; g.beginPath(); g.arc(a.toX, a.toY, (28 + sp2 * 96) * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.shadowColor = pal.glow; g.shadowBlur = 22; drawStar(g, a.toX, a.toY, 8, (34 + sp2 * 64) * sc, 10 * sc, sp2 * 2.8); g.fill();
    }
    g.restore();
  }
  function tick() {
    if (!_ctx || !_cv || !isBattleVisible()) { clearFx(); return; }
    resizeCanvas();
    try { _ctx.save(); _ctx.setTransform(1, 0, 0, 1, 0, 0); _ctx.clearRect(0, 0, _cv.width, _cv.height); _ctx.restore(); } catch (_) { void _; }
    if (_dashes.length) { for (var _di = 0; _di < _dashes.length; _di++) { setAllyHidden(_dashes[_di].idx, true); } }
    var now = Date.now(); try{_ctx.setTransform(1,0,0,1,0,0);}catch (_) { void _; } _ctx.clearRect(0,0,(_cv&&_cv.width)||4096,(_cv&&_cv.height)||4096); try{var _dpr=Math.min(window.devicePixelRatio||1,2);_ctx.setTransform(_dpr,0,0,_dpr,0,0);}catch (_) { void _; };
    _casts = _casts.filter(function (c) { return drawCastSequence(_ctx, c, now); });
    _anims = _anims.filter(function (a) { var ap = (now - a.t0) / a.dur; if (ap < 1) { drawSpellAnim(_ctx, a, Math.max(0, ap)); return true; } return false; });
    if (_dashes.length > 1) { for (var _k = 0; _k < _dashes.length - 1; _k++) { setAllyHidden(_dashes[_k].idx, false); } _dashes = [_dashes[_dashes.length - 1]]; }
    _dashes = _dashes.filter(function (d) { return drawDash(_ctx, d, now); });
    _parts = _parts.filter(function (pt) {
      var pp = (now - pt.t0) / pt.dur; if (pp >= 1) return false;
      var sec = (now - pt.t0) / 1000, sz = Math.max(2, pt.size * (1 - pp * 0.4));
      _ctx.save(); _ctx.globalAlpha = Math.max(0, 1 - pp); _ctx.fillStyle = pt.col;
      _ctx.fillRect(Math.round(pt.x + pt.vx * sec - sz / 2), Math.round(pt.y + pt.vy * sec + 0.5 * pt.grav * sec * sec - sz / 2), sz, sz); _ctx.restore(); return true;
    });
    _banners = _banners.filter(function (b) { return drawCutinBanner(_ctx, b, now); });
    _floats = _floats.filter(function (fl) {
      var fp = (now - fl.t0) / fl.dur; if (fp >= 1) return false;
      var rise = fp < 0.25 ? Math.sin((fp / 0.25) * Math.PI * 0.5) * 32 : 32 + (fp - 0.25) * 22;
      _ctx.save(); _ctx.globalAlpha = fp > 0.68 ? Math.max(0, (1 - fp) / 0.32) : 1;
      _ctx.font = (fl.big ? "900 28px " : "900 21px ") + "system-ui, -apple-system, sans-serif"; _ctx.textAlign = "center"; _ctx.textBaseline = "middle";
      _ctx.lineWidth = fl.big ? 6 : 5; _ctx.strokeStyle = "#020617"; _ctx.strokeText(fl.text, fl.x, fl.y - rise);
      _ctx.fillStyle = fl.color; _ctx.fillText(fl.text, fl.x, fl.y - rise); _ctx.restore(); return true;
    });
    if (_casts.length || _anims.length || _dashes.length || _parts.length || _floats.length || _banners.length) {
      var rf = window.requestAnimationFrame || function (cb) { return setTimeout(function () { cb(Date.now()); }, 16); };
      _raf = rf(tick);
    } else { _raf = 0; if (_cv) _cv.classList.remove("open"); }
  }
  function syncAll() { injectStyles(); wrapLegacyBattleAvatars(); ensureBattleTopWrapAndFold(); syncBattleTempoBtnP168(); upgradeAllyCanvasRes(); resizeCanvas(); }
  function init() {
    syncAll();
    if (typeof window !== "undefined") {
      window.addEventListener("resize", function () { resizeCanvas(); if (!_userTouchedFold) ensureBattleTopWrapAndFold(); });
      window.addEventListener("orientationchange", function () { setTimeout(syncAll, 80); });
      if (typeof document !== "undefined") {
        document.addEventListener("fullscreenchange", function () { setTimeout(syncAll, 60); });
        document.addEventListener("webkitfullscreenchange", function () { setTimeout(syncAll, 60); });
      }
      setInterval(function () { if (isBattleVisible()) { wrapLegacyBattleAvatars(); ensureBattleTopWrapAndFold(); upgradeAllyCanvasRes(); } }, 650);
    }
  }
  SL.V18BattlePro = {
    _ver: 1, PALETTES: PALETTES, classifyElement: classifyElement, playAllyMelee: playAllyMelee,
    playSkillSequence: playSkillSequence, playEnemyAction: playEnemyAction, triggerEnemyHit: triggerEnemyHit,
    triggerAllyHit: triggerAllyHit, suppressLegacy: suppressLegacy, isLegacySuppressed: isLegacySuppressed, isAllyHidden: function (idx) { return !!_hiddenAllies[idx]; },
    toggleBattleFold: toggleBattleFold, clearFx: clearFx, syncAll: syncAll,
    getBattleTempoP168: getBattleTempoP168, setBattleTempoP168: setBattleTempoP168,
    cycleBattleTempoP168: cycleBattleTempoP168, scaleMsP168: scaleMs,
    playComboCutinP168: playComboCutinP168
  };
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init(); }

  try { if (typeof document !== "undefined" && document.head && !document.getElementById("v18-p106-ally-hide-style")) { var _p106 = document.createElement("style"); _p106.id = "v18-p106-ally-hide-style"; _p106.textContent = "/* v18-p106-ally-hide */ #battle-overlay #v13-ally-stage .v13-ally-slot.is-dashing,#battle-overlay #v13-ally-stage .v13-ally-slot.is-dashing *{opacity:0!important;visibility:hidden!important;animation:none!important;filter:none!important;}"; document.head.appendChild(_p106); } } catch (_) { void _; }
})();
