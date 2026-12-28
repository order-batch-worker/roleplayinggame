// v12 Battle Avatars & Action FX Plugin (戦闘時の味方アバター表示・攻撃/呪文アニメーション)
(function () {
  window.SL = window.SL || {};
  if (window.SL._v12BattleAvatarsFxLoaded) return;
  window.SL._v12BattleAvatarsFxLoaded = true;

  var config = {
    enabled: true,
    idleDir: "down",
    dashDir: "up",
    showDamageNumbers: true
  };

  var fxCanvas = null;
  var fxCtx = null;
  var rafId = null;
  var anims = [];
  var dashes = [];
  var parts = [];
  var floats = [];

  var isBattleOpen = false;
  var activeActorIdx = -1;
  var lastActorIdx = 0;
  var prevLogLines = [];
  var prevHpMap = [];
  var lastEnemyAnimAt = 0;
  var lastAllyAtkAt = 0;
  var lastAllyHitAt = {};
  var lastAllyHealAt = {};
  var lastAudioHookAt = 0;
  var dashingSlots = {};
  var spriteCache = {};
  var partySig = "";
  var audioHooked = false;

  var logObserver = null;
  var partyObserver = null;
  var ovObserver = null;

  var ELEM_COLORS = {
    fire:    { c1: "#fff7ed", c2: "#fb923c", c3: "#dc2626", circle: "#f97316" },
    ice:     { c1: "#f0f9ff", c2: "#38bdf8", c3: "#0284c7", circle: "#7dd3fc" },
    thunder: { c1: "#fefce8", c2: "#facc15", c3: "#eab308", circle: "#fde047" },
    wind:    { c1: "#ecfdf5", c2: "#34d399", c3: "#059669", circle: "#6ee7b7" },
    star:    { c1: "#fef9c3", c2: "#facc15", c3: "#a855f7", circle: "#f472b6" },
    dark:    { c1: "#f3e8ff", c2: "#a855f7", c3: "#4c1d95", circle: "#9333ea" },
    earth:   { c1: "#fef3c7", c2: "#d97706", c3: "#78350f", circle: "#f59e0b" },
    slash:   { c1: "#ffffff", c2: "#bae6fd", c3: "#38bdf8", circle: "#38bdf8" },
    heal:    { c1: "#fef9c3", c2: "#4ade80", c3: "#16a34a", circle: "#4ade80" },
    revive:  { c1: "#ffffff", c2: "#fde047", c3: "#22c55e", circle: "#fde047" },
    buff:    { c1: "#e0f2fe", c2: "#38bdf8", c3: "#facc15", circle: "#38bdf8" },
    debuff:  { c1: "#fae8ff", c2: "#e879f9", c3: "#7e22ce", circle: "#c084fc" }
  };

  function getState() {
    try {
      if (window.SL && window.SL.State && typeof window.SL.State.get === "function") {
        return window.SL.State.get();
      }
    } catch (_) { void _; }
    return null;
  }

  function getParty() {
    var st = getState();
    return (st && Array.isArray(st.party)) ? st.party : [];
  }

  function isOverlayOpen() {
    var ov = document.getElementById("battle-overlay");
    if (!ov) return false;
    return ov.classList.contains("open") || window.getComputedStyle(ov).display !== "none";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashColor(text) {
    var h = 0;
    var s = String(text || "ally");
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    var palette = ["#38bdf8", "#34d399", "#f472b6", "#facc15", "#a78bfa", "#fb923c", "#60a5fa"];
    return palette[Math.abs(h) % palette.length];
  }

  function buildFallbackSprite(u, isMon) {
    var key = "fb:" + (isMon ? "m:" : "h:") + ((u && (u.monsterId || u.id || u.name)) || "x");
    if (spriteCache[key]) return spriteCache[key];
    var cv = document.createElement("canvas");
    cv.width = 16;
    cv.height = 16;
    var g = cv.getContext("2d");
    var col = hashColor((u && (u.name || u.id)) || "hero");
    if (isMon) {
      g.fillStyle = col;
      g.fillRect(4, 5, 8, 8);
      g.fillRect(2, 8, 12, 5);
      g.fillRect(6, 3, 4, 2);
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.fillRect(4, 6, 2, 2);
      g.fillStyle = "#ffffff";
      g.fillRect(5, 8, 2, 2);
      g.fillRect(9, 8, 2, 2);
      g.fillStyle = "#0f172a";
      g.fillRect(6, 9, 1, 1);
      g.fillRect(10, 9, 1, 1);
      g.fillStyle = "#ef4444";
      g.fillRect(7, 11, 2, 1);
    } else {
      g.fillStyle = "#3b2314";
      g.fillRect(4, 2, 8, 4);
      g.fillStyle = "#fde6c4";
      g.fillRect(5, 5, 6, 4);
      g.fillStyle = "#0f172a";
      g.fillRect(6, 6, 1, 2);
      g.fillRect(9, 6, 1, 2);
      g.fillStyle = col;
      g.fillRect(4, 9, 8, 4);
      g.fillStyle = "#facc15";
      g.fillRect(4, 11, 8, 1);
      g.fillStyle = "#1e293b";
      g.fillRect(5, 13, 2, 2);
      g.fillRect(9, 13, 2, 2);
    }
    spriteCache[key] = cv;
    return cv;
  }

  function resolveRoleFallback(u, idx) {
    if (idx === 0 || (u && (u.isHero || u.id === "hero"))) return "hero";
    if (!u) return "hero";
    try {
      if (typeof window.SL._resolveHumanRole === "function") {
        var r = window.SL._resolveHumanRole(u);
        if (r) return r;
      }
    } catch (_) { void _; }
    var cand = u.sprite || u.role || u.avatar || u.charRole || u.id || "";
    var nm = String(u.name || "");
    if (!cand) {
      if (/リナ/.test(nm)) cand = "rina";
      else if (/エルド/.test(nm)) cand = "eld";
      else if (/ソフィア/.test(nm)) cand = "sage";
      else if (/ミライ/.test(nm)) cand = "mirai";
      else if (/セラ/.test(nm)) cand = "mother";
      else cand = "hero";
    }
    return cand;
  }

  function getMonsterSprite(monId) {
    if (!monId) return null;
    try {
      if (typeof window.SL._getMonFollowerCv === "function") {
        var c0 = window.SL._getMonFollowerCv(monId);
        if (c0 && c0.width > 0) return c0;
      }
    } catch (_) { void _; }
    var sp = window.SL && window.SL.Sprites;
    if (!sp) return null;
    var getters = ["getMonster", "getEnemy", "renderMonster", "getSpecies", "monsterCanvas"];
    for (var i = 0; i < getters.length; i++) {
      var fn = sp[getters[i]];
      if (typeof fn === "function") {
        try {
          var res = fn.call(sp, monId);
          if (res && res.width > 0) return res;
        } catch (_) { void _; }
      }
    }
    if (typeof sp.drawMonster === "function") {
      try {
        var ck = "dm:" + monId;
        if (spriteCache[ck]) return spriteCache[ck];
        var cv = document.createElement("canvas");
        cv.width = 32;
        cv.height = 32;
        var g = cv.getContext("2d");
        sp.drawMonster(g, monId, 0, 0, 32, 32);
        spriteCache[ck] = cv;
        return cv;
      } catch (_) { void _; }
    }
    return null;
  }

  function getAllySprite(u, idx, dir, step) {
    var monId = u && (u.monsterId || u.speciesId);
    if (monId) {
      var mc = getMonsterSprite(monId);
      if (mc) return { img: mc, isMon: true };
      return { img: buildFallbackSprite(u, true), isMon: true };
    }
    var sp = window.SL && window.SL.Sprites;
    if (sp && typeof sp.getChar === "function") {
      var role = resolveRoleFallback(u, idx);
      var d = dir || config.idleDir || "down";
      var stp = step ? 1 : 0;
      try {
        var hc = sp.getChar(role, d, stp);
        if (hc && hc.width > 0) return { img: hc, isMon: false };
      } catch (_) { void _; }
      try {
        var hc2 = sp.getChar("hero", d, stp);
        if (hc2 && hc2.width > 0) return { img: hc2, isMon: false };
      } catch (_) { void _; }
    }
    return { img: buildFallbackSprite(u, false), isMon: false };
  }

  function drawSpriteIntoCanvas(dstCanvas, u, idx, dir, step) {
    if (!dstCanvas) return;
    var g = dstCanvas.getContext("2d");
    var w = dstCanvas.width;
    var h = dstCanvas.height;
    g.clearRect(0, 0, w, h);
    g.imageSmoothingEnabled = false;
    var res = getAllySprite(u, idx, dir, step);
    if (!res || !res.img) return;
    var sw = res.img.width || 16;
    var sh = res.img.height || 16;
    var pad = res.isMon ? 1 : 3;
    var scale = Math.min((w - pad * 2) / sw, (h - pad * 2) / sh);
    var dw = Math.max(1, Math.round(sw * scale));
    var dh = Math.max(1, Math.round(sh * scale));
    var dx = Math.round((w - dw) / 2);
    var dy = Math.round(h - dh - (res.isMon ? 1 : 2));
    g.drawImage(res.img, 0, 0, sw, sh, dx, dy, dw, dh);
  }

  function injectStyle() {
    if (document.getElementById("v13-battle-avatars-style")) return;
    var st = document.createElement("style");
    st.id = "v13-battle-avatars-style";
    st.textContent = [
      "@keyframes v13AllyIdle{0%,100%{transform:translateY(0);}50%{transform:translateY(-3px);}}",
      "@keyframes v13AllyActive{0%,100%{transform:translateY(-2px) scale(1.06);}50%{transform:translateY(-7px) scale(1.09);}}",
      "@keyframes v13AllyCast{0%{transform:translateY(0) scale(1);}35%{transform:translateY(-10px) scale(1.16);filter:brightness(1.45) drop-shadow(0 0 10px var(--v13-cast-col,#facc15));}75%{transform:translateY(-8px) scale(1.12);filter:brightness(1.3) drop-shadow(0 0 8px var(--v13-cast-col,#facc15));}100%{transform:translateY(0) scale(1);filter:none;}}",
      "@keyframes v13AllyHit{0%{transform:translate(0,0);filter:brightness(2.4) saturate(0.2);}20%{transform:translate(-7px,4px);filter:brightness(1.6) drop-shadow(0 0 8px #ef4444);}45%{transform:translate(7px,2px);filter:brightness(2.1) drop-shadow(0 0 6px #ef4444);}70%{transform:translate(-4px,1px);}100%{transform:translate(0,0);filter:none;}}",
      "@keyframes v13AllyWin{0%,100%{transform:translateY(0) scale(1);}40%{transform:translateY(-13px) scale(1.12);}65%{transform:translateY(0) scale(0.96);}82%{transform:translateY(-6px) scale(1.05);}}",
      "@keyframes v13AllyDef{0%{transform:scale(1);}35%{transform:scale(0.94,1.04);filter:drop-shadow(0 0 10px #38bdf8);}100%{transform:scale(1);filter:none;}}",
      "@keyframes v13TurnArrow{0%,100%{transform:translateY(0);opacity:1;}50%{transform:translateY(3px);opacity:0.55;}}",

      "@keyframes v13EnemyHit{0%{transform:translate(0,0) scale(1);filter:brightness(2.8) saturate(0.2);}20%{transform:translate(9px,-5px) scale(0.94);filter:brightness(1.7) drop-shadow(0 0 12px #fb923c);}45%{transform:translate(-9px,-3px) scale(0.96);filter:brightness(2.2);}72%{transform:translate(5px,0) scale(0.99);}100%{transform:translate(0,0) scale(1);filter:none;}}",
      "@keyframes v13EnemyLunge{0%{transform:translate3d(0,0,0) scale(1);}22%{transform:translate3d(calc(var(--v13-elx,0px)*-0.18),calc(var(--v13-ely,96px)*-0.15),0) scale(0.95);}55%{transform:translate3d(var(--v13-elx,0px),var(--v13-ely,96px),0) scale(1.22);filter:brightness(1.25) drop-shadow(0 8px 18px rgba(239,68,68,0.65));}80%{transform:translate3d(calc(var(--v13-elx,0px)*0.12),calc(var(--v13-ely,96px)*0.12),0) scale(1.04);}100%{transform:translate3d(0,0,0) scale(1);filter:none;}}",
      "@keyframes v13EnemyCast{0%{transform:scale(1);filter:none;}35%{transform:translateY(-8px) scale(1.14);filter:brightness(1.55) drop-shadow(0 0 16px var(--v13-ecast-col,#a855f7));}72%{transform:translateY(-4px) scale(1.09);filter:brightness(1.3) drop-shadow(0 0 12px var(--v13-ecast-col,#a855f7));}100%{transform:scale(1);filter:none;}}",
      "@keyframes v13EnemyDefeat{0%{transform:scale(1);opacity:1;filter:brightness(2.6);}45%{transform:scale(1.12,0.86);opacity:0.7;filter:brightness(3.2) contrast(1.4);}100%{transform:scale(0.65,0.2);opacity:0;filter:brightness(4);}}",

      "#battle-overlay .battle-arena{position:relative!important;}",
      "#enemy-canvas.v13-enemy-hit{animation:v13EnemyHit 0.34s ease-out both!important;}",
      "#enemy-canvas.v13-enemy-lunge{animation:v13EnemyLunge 0.44s cubic-bezier(0.25,0.9,0.35,1) both!important;}",
      "#enemy-canvas.v13-enemy-cast{animation:v13EnemyCast 0.56s ease-out both!important;}",
      "#enemy-canvas.v13-enemy-defeat{animation:v13EnemyDefeat 0.52s ease-in forwards!important;}",

      "#v13-ally-stage{width:100%;max-width:680px;margin:8px auto 0;padding:4px 10px 2px;display:flex;align-items:flex-end;justify-content:center;gap:clamp(10px,3.2vw,30px);pointer-events:none;box-sizing:border-box;position:relative;z-index:4;flex-shrink:0;}",
      ".v13-ally-slot{position:relative;display:flex;flex-direction:column;align-items:center;min-width:54px;transition:transform 0.16s ease,opacity 0.16s ease;}",
      ".v13-ally-turn{height:13px;font-size:10px;line-height:1;color:#fde047;text-shadow:0 0 6px rgba(250,204,21,0.85);opacity:0;transition:opacity 0.15s;}",
      ".v13-ally-slot.is-active .v13-ally-turn{opacity:1;animation:v13TurnArrow 0.85s infinite;}",

      ".v13-ally-sprite-wrap{position:relative;display:flex;align-items:flex-end;justify-content:center;width:clamp(44px,8.2vw,60px);height:clamp(44px,8.2vw,60px);}",
      ".v13-ally-shadow{position:absolute;bottom:1px;left:50%;transform:translateX(-50%);width:74%;height:9px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,0.62) 0%,rgba(0,0,0,0) 72%);transition:background 0.16s,transform 0.16s;}",
      ".v13-ally-slot.is-active .v13-ally-shadow{width:92%;height:11px;background:radial-gradient(ellipse at center,rgba(250,204,21,0.58) 0%,rgba(250,204,21,0) 74%);}",

      ".v13-ally-cv{position:relative;z-index:2;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges;animation:v13AllyIdle 2.1s ease-in-out infinite;animation-delay:var(--v13-delay,0s);transition:opacity 0.08s linear;}",
      ".v13-ally-slot.is-active .v13-ally-cv{animation:v13AllyActive 0.9s ease-in-out infinite;filter:drop-shadow(0 0 6px rgba(250,204,21,0.55));}",
      ".v13-ally-slot.is-dead .v13-ally-cv{animation:none!important;filter:grayscale(0.95) brightness(0.55)!important;transform:rotate(-14deg) translateY(5px);opacity:0.7;}",
      ".v13-ally-slot.is-dashing .v13-ally-cv{opacity:0!important;visibility:hidden!important;animation:none!important;}",
      ".v13-ally-slot.anim-cast .v13-ally-cv{animation:v13AllyCast 0.56s ease-out both!important;}",
      ".v13-ally-slot.anim-hit .v13-ally-cv{animation:v13AllyHit 0.36s ease-out both!important;}",
      ".v13-ally-slot.anim-win .v13-ally-cv{animation:v13AllyWin 0.62s ease-out both!important;}",
      ".v13-ally-slot.anim-def .v13-ally-cv{animation:v13AllyDef 0.48s ease-out both!important;}",

      ".v13-ally-label{margin-top:2px;padding:1px 6px;border-radius:999px;background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.34);color:#e2e8f0;font-size:10.5px;font-weight:800;line-height:1.25;max-width:78px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,0.8);}",
      ".v13-ally-slot.is-active .v13-ally-label{border-color:#facc15;color:#fef08a;background:rgba(30,41,59,0.95);}",
      ".v13-ally-slot.is-dead .v13-ally-label{color:#94a3b8;border-color:rgba(248,113,113,0.4);}",

      "#v13-btl-fx-canvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9150;display:none;}",
      "#v13-btl-fx-canvas.open{display:block;}",

      "@media (max-width:600px),(max-height:600px){",
      "  #v13-ally-stage{margin-top:4px;gap:8px;padding:2px 4px 0;}",
      "  .v13-ally-slot{min-width:44px;}",
      "  .v13-ally-sprite-wrap{width:38px;height:38px;}",
      "  .v13-ally-label{font-size:9.5px;padding:1px 5px;max-width:62px;}",
      "  .v13-ally-turn{height:10px;font-size:9px;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureFxCanvas() {
    if (!fxCanvas) {
      fxCanvas = document.createElement("canvas");
      fxCanvas.id = "v13-btl-fx-canvas";
      document.body.appendChild(fxCanvas);
      fxCtx = fxCanvas.getContext("2d");
      resizeFxCanvas();
    }
    return fxCanvas;
  }

  function resizeFxCanvas() {
    if (!fxCanvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
    }
    if (fxCtx) {
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function ensureAllyStage() {
    var arena = document.querySelector("#battle-overlay .battle-arena");
    if (!arena) return null;
    var stage = document.getElementById("v13-ally-stage");
    if (!stage) {
      stage = document.createElement("div");
      stage.id = "v13-ally-stage";
      stage.setAttribute("aria-hidden", "true");
    }
    if (stage.parentNode !== arena) {
      arena.appendChild(stage);
    }
    return stage;
  }

  /* v18-p106-pro-bridge */
  function isV18ProSuppressing() {
    return !!(window.SL && window.SL.V18BattlePro && typeof window.SL.V18BattlePro.isLegacySuppressed === "function" && window.SL.V18BattlePro.isLegacySuppressed());
  }
  function isV18ProAllyHidden(idx) {
    return !!(window.SL && window.SL.V18BattlePro && typeof window.SL.V18BattlePro.isAllyHidden === "function" && window.SL.V18BattlePro.isAllyHidden(idx));
  }

  function renderAllyStage(force) {
    if (!config.enabled || !isOverlayOpen()) return;
    var stage = ensureAllyStage();
    if (!stage) return;
    var party = getParty();
    var sigParts = [];
    for (var i = 0; i < party.length; i++) {
      var u = party[i] || {};
      sigParts.push((u.id || "") + ":" + (u.monsterId || u.speciesId || "") + ":" + (u.name || "") + ":" + (u.sprite || u.role || ""));
    }
    var sig = sigParts.join("|");

    if (force || sig !== partySig || stage.children.length !== party.length) {
      partySig = sig;
      while (stage.firstChild) { stage.removeChild(stage.firstChild); }
      for (var j = 0; j < party.length; j++) {
        var pu = party[j] || {};
        var slot = document.createElement("div");
        slot.className = "v13-ally-slot";
        slot.setAttribute("data-ally-idx", String(j));
        slot.style.setProperty("--v13-delay", ((j * 0.28) % 1.4).toFixed(2) + "s");

        var turn = document.createElement("div");
        turn.className = "v13-ally-turn";
        turn.textContent = "▼";

        var wrap = document.createElement("div");
        wrap.className = "v13-ally-sprite-wrap";

        var sh = document.createElement("div");
        sh.className = "v13-ally-shadow";

        var cv = document.createElement("canvas");
        cv.className = "v13-ally-cv";
        cv.width = 48;
        cv.height = 48;
        drawSpriteIntoCanvas(cv, pu, j, config.idleDir, 0);

        wrap.appendChild(sh);
        wrap.appendChild(cv);

        var lb = document.createElement("div");
        lb.className = "v13-ally-label";
        lb.textContent = pu.name || pu.nick || ("仲間" + (j + 1));

        slot.appendChild(turn);
        slot.appendChild(wrap);
        slot.appendChild(lb);
        stage.appendChild(slot);
      }
    }

    for (var k = 0; k < party.length; k++) {
      var el = stage.children[k];
      if (!el) continue;
      var unit = party[k] || {};
      var dead = Number(unit.hp == null ? 1 : unit.hp) <= 0;
      el.classList.toggle("is-dead", dead);
      el.classList.toggle("is-active", !dead && k === activeActorIdx);
      var _hideSlot106 = !!dashingSlots[k] || isV18ProAllyHidden(k); el.classList.toggle("is-dashing", _hideSlot106); if (_hideSlot106) { el.style.setProperty("visibility", "hidden", "important"); el.style.setProperty("opacity", "0", "important"); } else { el.style.removeProperty("visibility"); el.style.removeProperty("opacity"); }
    }
  }

  function pulseSlotClass(idx, cls, ms) {
    var stage = document.getElementById("v13-ally-stage");
    if (!stage) return;
    var slot = stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"]');
    if (!slot) return;
    slot.classList.remove("anim-cast", "anim-hit", "anim-win", "anim-def");
    void slot.offsetWidth;
    slot.classList.add(cls);
    setTimeout(function () {
      if (slot) slot.classList.remove(cls);
    }, ms || 450);
  }

  function pulseEnemyClass(cls, ms, cssVars) {
    var ec = document.getElementById("enemy-canvas");
    if (!ec) return;
    if (cls !== "v13-enemy-defeat") {
      ec.classList.remove("v13-enemy-hit", "v13-enemy-lunge", "v13-enemy-cast");
    }
    if (cssVars) {
      for (var k in cssVars) ec.style.setProperty(k, cssVars[k]);
    }
    void ec.offsetWidth;
    ec.classList.add(cls);
    if (cls !== "v13-enemy-defeat") {
      setTimeout(function () {
        if (ec) ec.classList.remove(cls);
      }, ms || 450);
    }
  }

  function clearEnemyDefeat() {
    var ec = document.getElementById("enemy-canvas");
    if (ec) ec.classList.remove("v13-enemy-defeat", "v13-enemy-hit", "v13-enemy-lunge", "v13-enemy-cast");
  }

  function getEnemyCenter() {
    var ec = document.getElementById("enemy-canvas");
    if (ec) {
      var r = ec.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      }
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.28, w: 96, h: 96 };
  }

  function getAllyCenter(idx) {
    var stage = document.getElementById("v13-ally-stage");
    if (stage) {
      var slot = stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"] .v13-ally-sprite-wrap');
      if (slot) {
        var r = slot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
        }
      }
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.54, w: 50, h: 50 };
  }

  function getLivingAllyIndices() {
    var party = getParty();
    var out = [];
    for (var i = 0; i < party.length; i++) {
      if (party[i] && Number(party[i].hp == null ? 1 : party[i].hp) > 0) out.push(i);
    }
    if (!out.length && party.length > 0) out.push(0);
    return out;
  }

  function classifySkill(name) {
    var s = String(name || "");
    var lv = 1;
    if (/(超|極|アルティメット|ノヴァ|極光|ビッグバン|ギガ|完全いやし|光輪ノヴァ|灼熱閃|れんごく|絶対零度|真空竜巻|ブラックホール|星海の祈り|究極|星渡り)/.test(s)) lv = 4;
    else if (/(大|メガ|ガイア|紅蓮炎|吹雪の舞|暴風嵐|らいめい閃|星雷の極み|えいよう満点|完全回復|星剣一閃|ひらめき)/.test(s)) lv = 3;
    else if (/(強|改|Ⅱ|2|中いやし|ほのお|氷柱の槍|閃光波|つむじ風|ほしづち|連撃|二連)/.test(s)) lv = 2;

    var elem = "star";
    var target = "enemy";

    if (/(蘇|よみがえ|ザオ|復活|ふっかつ|いきかえ|レイズ)/.test(s)) {
      elem = "revive"; target = "ally";
    } else if (/(回復|かいふく|癒|いや|薬|やく|草|くさ|しずく|リジェネ|キュア|治療|応急|栄養|えいよう|ごはん|めざめの光|いのちの星光|星海の祈り|いのりの泉)/.test(s)) {
      elem = "heal"; target = /(全体|みんな|ラー|ズン|パーティ)/.test(s) ? "all_allies" : "ally";
    } else if (/(ちからアップ|まもりアップ|剛力覚醒|魔力の防壁|魔力集中|はやての風|応援|おうえん|鼓舞|集中|まもり|ぼうぎょ|防御|強化|バリア|シールド|ガード|ためる|気合|太鼓|結界)/.test(s)) {
      elem = "buff"; target = /(全体|みんな|アップ|覚醒|防壁|集中|はやて|応援|太鼓|結界)/.test(s) ? "all_allies" : "ally";
    } else if (/(よろい砕き|装甲崩壊|やいば封じ|まどろみ|幻影の霧|呪文封じ|弱体|下げ|眠|ねむ|麻痺|まひ|混乱|毒|どく|封じ|ダウン)/.test(s)) {
      elem = "debuff";
    } else if (/(炎|ほのお|火|ひの|ひばな|フレア|バーン|爆|ばく|熱|ねつ|マグマ|燃|ブレイズ|紅蓮|れんごく|灼熱|かえん|ブレス)/.test(s)) {
      elem = "fire";
    } else if (/(氷|こおり|吹雪|ふぶき|雪|ゆき|凍|いて|冷|零度|ブリザ|水|みず|波|なみ|津波|アクア|フロスト|海|雨)/.test(s)) {
      elem = "ice";
    } else if (/(雷|かみなり|らいめい|ほしづち|サンダ|電|でん|稲妻|いなずま|ボルト|スパーク|ビリ|ショック|プラズマ|ライトニング)/.test(s)) {
      elem = "thunder";
    } else if (/(風|かぜ|バギ|嵐|あらし|竜巻|たつまき|トルネード|エアロ|疾風|ウィンド|ハリケーン|サイクロン|かまいたち)/.test(s)) {
      elem = "wind";
    } else if (/(闇|やみ|ドルマ|シャドウ|影|かげ|呪|のろ|暗黒|ダーク|ヴォイド|ナイトメア|重力|ブラック|デス)/.test(s)) {
      elem = "dark";
    } else if (/(岩|いわ|地|じしん|地震|震|石|いし|砂|すな|クエイク|メテオ|たいあたり|体当|スタンプ|ふみつけ|ハンマー|拳)/.test(s)) {
      elem = "earth";
    } else if (/(斬|ざん|剣|けん|スラッシュ|一閃|牙|きば|爪|つめ|ひっかく|かみつく|連撃|突き|つらぬ)/.test(s)) {
      elem = "slash";
    } else if (/(星|ほし|光|ひかり|ひらめき|ノヴァ|極光|オーロラ|閃光|せんこう|ホーリー|コスモ|アストラル|銀河|知恵|いろどり|虹|にじ|シャイン|レーザー|ビーム|メロディ|ハーモニー|音)/.test(s)) {
      elem = "star";
    }

    return { elem: elem, lv: lv, target: target };
  }

  function kickRaf() {
    ensureFxCanvas();
    resizeFxCanvas();
    if (fxCanvas) fxCanvas.classList.add("open");
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function spawnParts(x, y, count, cols, spd, grav, size, life) {
    var now = performance.now();
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var v = spd * (0.35 + Math.random() * 0.85);
      parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v - (grav > 0 ? spd * 0.25 : 0),
        grav: grav || 0,
        size: size * (0.7 + Math.random() * 0.65),
        col: cols[i % cols.length],
        t0: now,
        dur: life * (0.7 + Math.random() * 0.45)
      });
    }
    kickRaf();
  }

  function addFloat(text, x, y, color, big) {
    if (!config.showDamageNumbers || !text) return;
    floats.push({
      text: String(text),
      x: x + (Math.random() - 0.5) * 18,
      y: y - 10,
      color: color || "#ffffff",
      big: !!big,
      t0: performance.now(),
      dur: big ? 980 : 780
    });
    kickRaf();
  }

  function makeBoltPoints(x0, y0, x1, y1, segs, spread) {
    var pts = [{ x: x0, y: y0 }];
    for (var i = 1; i < segs; i++) {
      var t = i / segs;
      pts.push({
        x: x0 + (x1 - x0) * t + (Math.random() - 0.5) * spread,
        y: y0 + (y1 - y0) * t + (Math.random() - 0.5) * (spread * 0.25)
      });
    }
    pts.push({ x: x1, y: y1 });
    return pts;
  }

  function pushMagicCircle(pt, color, radius, dur) {
    anims.push({
      type: "circle",
      x: pt.x, y: pt.y + (pt.h ? pt.h * 0.28 : 16),
      color: color || "#facc15",
      r: radius || 34,
      t0: performance.now(),
      dur: dur || 520
    });
    kickRaf();
  }

  function pushSpellEffect(elem, lv, fromPt, toPt, incoming) {
    var pal = ELEM_COLORS[elem] || ELEM_COLORS.star;
    var now = performance.now();
    var bolts = null;
    if (elem === "thunder") {
      bolts = [];
      var bCount = Math.min(4, 1 + Math.floor(lv / 1.5));
      for (var b = 0; b < bCount; b++) {
        var ox = (b - (bCount - 1) / 2) * 20;
        bolts.push(makeBoltPoints(toPt.x + ox * 1.4, Math.max(8, toPt.y - 190), toPt.x + ox * 0.5, toPt.y + 8, 8, 34));
      }
    }
    anims.push({
      type: elem,
      lv: lv || 1,
      fromX: fromPt.x, fromY: fromPt.y,
      toX: toPt.x, toY: toPt.y,
      pal: pal,
      incoming: !!incoming,
      bolts: bolts,
      t0: now,
      dur: (elem === "slash") ? 320 : (elem === "heal" || elem === "buff" || elem === "revive" ? 640 : 580 + (lv - 1) * 60)
    });

    var delay = (elem === "fire" || elem === "ice" || elem === "star" || elem === "dark") ? 190 : 80;
    setTimeout(function () {
      if (!isOverlayOpen()) return;
      var cnt = 10 + (lv || 1) * 5;
      var g = (elem === "heal" || elem === "revive" || elem === "buff") ? -90 : (elem === "earth" ? 240 : 40);
      spawnParts(toPt.x, toPt.y, cnt, [pal.c1, pal.c2, pal.c3], 75 + (lv || 1) * 28, g, 4.5, 420);
    }, delay);

    kickRaf();
  }

  function drawStarShape(g, cx, cy, spikes, outerR, innerR, rot) {
    g.beginPath();
    for (var i = 0; i < spikes * 2; i++) {
      var r = (i % 2 === 0) ? outerR : innerR;
      var ang = rot + (i * Math.PI) / spikes;
      var px = cx + Math.cos(ang) * r;
      var py = cy + Math.sin(ang) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
  }

  function drawAnim(g, a, p) {
    g.save();
    var pal = a.pal || ELEM_COLORS.star;
    var sc = 0.85 + (a.lv || 1) * 0.22;

    if (a.type === "circle") {
      var alpha = p < 0.2 ? (p / 0.2) : (p > 0.75 ? (1 - p) / 0.25 : 1);
      g.globalAlpha = Math.max(0, alpha * 0.9);
      g.translate(a.x, a.y);
      g.scale(1, 0.42);
      g.rotate(p * Math.PI * 2.2);
      var rr = a.r * (0.72 + Math.min(1, p * 3) * 0.35);
      g.strokeStyle = a.color;
      g.lineWidth = 3;
      g.shadowColor = a.color;
      g.shadowBlur = 12;
      g.beginPath();
      g.arc(0, 0, rr, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(0, 0, rr * 0.72, 0, Math.PI * 2);
      g.stroke();
      drawStarShape(g, 0, 0, 4, rr * 0.95, rr * 0.4, 0);
      g.stroke();
      g.restore();
      return;
    }

    if (a.type === "slash" || a.type === "crit") {
      var isCrit = a.type === "crit";
      var al = p < 0.7 ? 1 : (1 - p) / 0.3;
      g.globalAlpha = Math.max(0, al);
      g.translate(a.toX, a.toY);
      var lines = isCrit ? 3 : Math.min(3, a.lv || 1);
      for (var s = 0; s < lines; s++) {
        var ang = (s === 0 ? -0.75 : (s === 1 ? 0.75 : 0)) + (a.incoming ? 0.2 : 0);
        g.save();
        g.rotate(ang);
        var len = (42 + s * 6) * sc * (isCrit ? 1.35 : 1);
        var prog = Math.min(1, p * 2.4);
        var sx = -len + len * 0.35 * p;
        var ex = -len + len * 2 * prog;
        g.strokeStyle = isCrit ? "#facc15" : pal.c2;
        g.shadowColor = isCrit ? "#facc15" : pal.c2;
        g.shadowBlur = 14;
        g.lineWidth = (isCrit ? 9 : 6) * (1 - p * 0.7);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(sx, -Math.sin(prog * Math.PI) * 8);
        g.quadraticCurveTo(0, -14, ex, 0);
        g.stroke();
        g.strokeStyle = "#ffffff";
        g.lineWidth = (isCrit ? 4 : 2.5) * (1 - p * 0.7);
        g.stroke();
        g.restore();
      }
      if (isCrit) {
        g.fillStyle = "#fef08a";
        g.shadowColor = "#f59e0b";
        g.shadowBlur = 18;
        drawStarShape(g, 0, 0, 8, 52 * p * sc, 14 * (1 - p * 0.5), p * 1.4);
        g.fill();
      }
      g.restore();
      return;
    }

    if (a.type === "fire") {
      if (p < 0.45) {
        var tp = p / 0.45;
        var fx = a.fromX + (a.toX - a.fromX) * tp;
        var fy = a.fromY + (a.toY - a.fromY) * tp - Math.sin(tp * Math.PI) * 32;
        for (var t = 0; t < 3; t++) {
          var bt = Math.max(0, tp - t * 0.08);
          var bx = a.fromX + (a.toX - a.fromX) * bt;
          var by = a.fromY + (a.toY - a.fromY) * bt - Math.sin(bt * Math.PI) * 32;
          g.globalAlpha = 0.85 - t * 0.25;
          g.fillStyle = t === 0 ? pal.c1 : (t === 1 ? pal.c2 : pal.c3);
          g.shadowColor = pal.c2;
          g.shadowBlur = 14;
          g.beginPath();
          g.arc(bx, by, (14 - t * 3) * sc, 0, Math.PI * 2);
          g.fill();
        }
      }
      if (p >= 0.36) {
        var ep = (p - 0.36) / 0.64;
        g.globalAlpha = Math.max(0, 1 - ep);
        var rad = (20 + ep * 52) * sc;
        var grd = g.createRadialGradient(a.toX, a.toY, 2, a.toX, a.toY, rad);
        grd.addColorStop(0, "#ffffff");
        grd.addColorStop(0.35, pal.c2);
        grd.addColorStop(0.75, pal.c3);
        grd.addColorStop(1, "rgba(220,38,38,0)");
        g.fillStyle = grd;
        g.beginPath();
        g.arc(a.toX, a.toY, rad, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = pal.c2;
        g.lineWidth = 4 * (1 - ep);
        g.beginPath();
        g.arc(a.toX, a.toY, rad * 1.12, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      return;
    }

    if (a.type === "ice") {
      if (p < 0.46) {
        var ip = p / 0.46;
        var angI = Math.atan2(a.toY - a.fromY, a.toX - a.fromX);
        var shards = 2 + (a.lv || 1);
        for (var i = 0; i < shards; i++) {
          var stp = Math.max(0, Math.min(1, ip * 1.2 - i * 0.08));
          var ox = (i - (shards - 1) / 2) * 14;
          var ix = a.fromX + ox * (1 - stp) + (a.toX - a.fromX) * stp;
          var iy = a.fromY + (a.toY - a.fromY) * stp;
          g.save();
          g.translate(ix, iy);
          g.rotate(angI);
          g.fillStyle = i % 2 === 0 ? pal.c1 : pal.c2;
          g.shadowColor = pal.c2;
          g.shadowBlur = 10;
          g.beginPath();
          g.moveTo(16, 0); g.lineTo(0, -5); g.lineTo(-14, 0); g.lineTo(0, 5);
          g.closePath();
          g.fill();
          g.restore();
        }
      }
      if (p >= 0.35) {
        var fp = (p - 0.35) / 0.65;
        g.globalAlpha = Math.max(0, 1 - fp);
        g.translate(a.toX, a.toY);
        g.rotate(fp * 0.9);
        g.strokeStyle = pal.c1;
        g.shadowColor = pal.c2;
        g.shadowBlur = 14;
        g.lineWidth = 3;
        var cr = (18 + fp * 40) * sc;
        for (var k = 0; k < 6; k++) {
          var ka = (k * Math.PI) / 3;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(Math.cos(ka) * cr, Math.sin(ka) * cr);
          g.stroke();
        }
        g.strokeStyle = pal.c2;
        g.beginPath();
        g.arc(0, 0, cr * 0.72, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      return;
    }

    if (a.type === "thunder") {
      var flash = (Math.floor(p * 14) % 2 === 0) ? 1 : 0.45;
      g.globalAlpha = Math.max(0, (1 - p * 0.85) * flash);
      var bolts = a.bolts || [];
      for (var b = 0; b < bolts.length; b++) {
        var pts = bolts[b];
        if (!pts.length) continue;
        g.strokeStyle = pal.c2;
        g.shadowColor = pal.c2;
        g.shadowBlur = 18;
        g.lineWidth = 7 * sc;
        g.lineJoin = "bevel";
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (var m = 1; m < pts.length; m++) g.lineTo(pts[m].x, pts[m].y);
        g.stroke();
        g.strokeStyle = "#ffffff";
        g.lineWidth = 2.6 * sc;
        g.stroke();
      }
      g.strokeStyle = pal.c2;
      g.lineWidth = 3.5;
      g.beginPath();
      g.ellipse(a.toX, a.toY + 8, (18 + p * 44) * sc, (8 + p * 18) * sc, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      return;
    }

    if (a.type === "wind") {
      g.globalAlpha = Math.max(0, p < 0.2 ? p / 0.2 : (1 - p) / 0.8);
      var rings = 4 + (a.lv || 1);
      g.shadowColor = pal.c2;
      g.shadowBlur = 12;
      for (var w = 0; w < rings; w++) {
        var wp = (p * 1.6 + w / rings) % 1;
        var wy = a.toY + 26 - wp * 78;
        var wr = (14 + wp * 34) * sc;
        g.strokeStyle = w % 2 === 0 ? pal.c2 : pal.c1;
        g.lineWidth = 3.2;
        g.beginPath();
        g.ellipse(a.toX + Math.sin(wp * 8 + w) * 6, wy, wr, wr * 0.34, 0, wp * 6, wp * 6 + Math.PI * 1.25);
        g.stroke();
      }
      g.restore();
      return;
    }

    if (a.type === "dark") {
      g.globalAlpha = Math.max(0, 1 - Math.abs(p - 0.45) * 1.7);
      var dr = p < 0.45 ? (56 * (1 - p / 0.45) + 12) * sc : (12 + ((p - 0.45) / 0.55) * 58) * sc;
      g.fillStyle = "rgba(30, 8, 60, 0.58)";
      g.shadowColor = pal.c2;
      g.shadowBlur = 18;
      g.beginPath();
      g.arc(a.toX, a.toY, dr, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = pal.c2;
      g.lineWidth = 3.5;
      g.stroke();
      for (var o = 0; o < 5; o++) {
        var oa = p * 7 + (o * Math.PI * 2) / 5;
        g.fillStyle = o % 2 === 0 ? pal.c1 : pal.c2;
        g.beginPath();
        g.arc(a.toX + Math.cos(oa) * dr, a.toY + Math.sin(oa) * dr, 4.5 * sc, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      return;
    }

    if (a.type === "earth") {
      g.globalAlpha = Math.max(0, 1 - p);
      var pillars = 3 + (a.lv || 1);
      for (var ep2 = 0; ep2 < pillars; ep2++) {
        var px = a.toX + (ep2 - (pillars - 1) / 2) * 16;
        var ph = Math.sin(Math.min(1, p * 1.4) * Math.PI) * (46 + (ep2 % 2) * 14) * sc;
        g.fillStyle = ep2 % 2 === 0 ? pal.c2 : pal.c3;
        g.fillRect(px - 6, a.toY + 24 - ph, 12, ph);
        g.fillStyle = pal.c1;
        g.fillRect(px - 4, a.toY + 24 - ph, 4, Math.min(8, ph));
      }
      g.strokeStyle = pal.c2;
      g.lineWidth = 3.5;
      g.beginPath();
      g.ellipse(a.toX, a.toY + 24, (20 + p * 54) * sc, (7 + p * 16) * sc, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      return;
    }

    if (a.type === "heal" || a.type === "revive") {
      var ha = p < 0.2 ? p / 0.2 : (1 - p) / 0.8;
      g.globalAlpha = Math.max(0, ha * 0.85);
      var pw = 34 * sc;
      var hgrd = g.createLinearGradient(a.toX, a.toY + 28, a.toX, a.toY - 56);
      hgrd.addColorStop(0, pal.c2);
      hgrd.addColorStop(0.6, pal.c1);
      hgrd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = hgrd;
      g.fillRect(a.toX - pw / 2, a.toY - 56, pw, 84);
      g.strokeStyle = pal.c1;
      g.lineWidth = 2.6;
      for (var hr = 0; hr < 2; hr++) {
        var ry = a.toY + 22 - ((p + hr * 0.4) % 1) * 62;
        g.beginPath();
        g.ellipse(a.toX, ry, 24 * sc, 8 * sc, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      return;
    }

    if (a.type === "buff") {
      var ba = p < 0.2 ? p / 0.2 : (1 - p) / 0.8;
      g.globalAlpha = Math.max(0, ba * 0.9);
      g.strokeStyle = pal.c2;
      g.shadowColor = pal.c2;
      g.shadowBlur = 12;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(a.toX, a.toY, (24 + p * 10) * sc, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = pal.c1;
      for (var ar = 0; ar < 3; ar++) {
        var ax = a.toX + (ar - 1) * 14;
        var ay = a.toY + 14 - p * 38 - (ar === 1 ? 6 : 0);
        g.beginPath();
        g.moveTo(ax, ay - 6); g.lineTo(ax - 5, ay + 2); g.lineTo(ax + 5, ay + 2);
        g.closePath();
        g.fill();
      }
      g.restore();
      return;
    }

    if (a.type === "debuff") {
      var da = p < 0.2 ? p / 0.2 : (1 - p) / 0.8;
      g.globalAlpha = Math.max(0, da * 0.88);
      g.strokeStyle = pal.c2;
      g.shadowColor = pal.c2;
      g.shadowBlur = 12;
      g.lineWidth = 3;
      for (var dr2 = 0; dr2 < 3; dr2++) {
        var dyy = a.toY - 36 + ((p + dr2 * 0.3) % 1) * 62;
        g.beginPath();
        g.ellipse(a.toX, dyy, 26 * sc, 8 * sc, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
      return;
    }

    // default: star / light / hirameki
    if (p < 0.45) {
      var bp = p / 0.45;
      g.globalAlpha = 0.9;
      g.strokeStyle = pal.c2;
      g.shadowColor = pal.c2;
      g.shadowBlur = 18;
      g.lineWidth = 10 * sc * (1 - bp * 0.3);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(a.fromX, a.fromY);
      g.lineTo(a.fromX + (a.toX - a.fromX) * bp, a.fromY + (a.toY - a.fromY) * bp);
      g.stroke();
      g.strokeStyle = "#ffffff";
      g.lineWidth = 4 * sc;
      g.stroke();
    }
    if (p >= 0.3) {
      var sp2 = (p - 0.3) / 0.7;
      g.globalAlpha = Math.max(0, 1 - sp2);
      g.strokeStyle = pal.c3;
      g.shadowColor = pal.c2;
      g.shadowBlur = 16;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(a.toX, a.toY, (16 + sp2 * 52) * sc, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = pal.c1;
      drawStarShape(g, a.toX, a.toY, 4, (22 + sp2 * 36) * sc, 8 * sc, sp2 * 2.4);
      g.fill();
      var orbs = 3 + (a.lv || 1);
      for (var so = 0; so < orbs; so++) {
        var sa = sp2 * 5 + (so * Math.PI * 2) / orbs;
        var sr = (18 + sp2 * 38) * sc;
        g.fillStyle = so % 2 === 0 ? pal.c2 : pal.c3;
        drawStarShape(g, a.toX + Math.cos(sa) * sr, a.toY + Math.sin(sa) * sr, 4, 9 * sc, 3 * sc, -sa);
        g.fill();
      }
    }
    g.restore();
  }

  function drawDash(g, d, now) {
    var elapsed = now - d.t0;
    var p = elapsed / d.dur;
    if (p >= 1) return false;

    var x, y, sc, step, dir;
    if (p < 0.34) {
      var t1 = p / 0.34;
      var e1 = 1 - Math.pow(1 - t1, 2);
      x = d.fromX + (d.hitX - d.fromX) * e1;
      y = d.fromY + (d.hitY - d.fromY) * e1 - Math.sin(t1 * Math.PI) * 18;
      sc = 1 + 0.34 * e1;
      step = Math.floor(t1 * 4) % 2;
      dir = config.dashDir || "up";
    } else if (p < 0.6) {
      var t2 = (p - 0.34) / 0.26;
      if (!d.impactFired) {
        d.impactFired = true;
        if (typeof d.onImpact === "function") d.onImpact();
      }
      var kick = Math.sin(t2 * Math.PI) * 16;
      x = d.hitX + (d.toX - d.hitX) * Math.sin(t2 * Math.PI) * 0.35;
      y = d.hitY - kick;
      sc = 1.38 + Math.sin(t2 * Math.PI) * 0.16;
      step = 1;
      dir = config.dashDir || "up";
    } else {
      var t3 = (p - 0.6) / 0.4;
      var e3 = t3 * t3 * (3 - 2 * t3);
      x = d.hitX + (d.fromX - d.hitX) * e3;
      y = d.hitY + (d.fromY - d.hitY) * e3 - Math.sin(t3 * Math.PI) * 20;
      sc = 1.34 - 0.34 * e3;
      step = Math.floor(t3 * 3) % 2;
      dir = config.idleDir || "down";
    }

    var spInfo = getAllySprite(d.unit, d.idx, dir, step);
    var img = spInfo && spInfo.img;
    if (!img) return true;

    
    if (d.trail.length > 5) d.trail.shift();

    g.save();
    g.imageSmoothingEnabled = false;
    var baseSize = d.size || 52;

    // 残像
    /* p87 trail removed */

    // 影
    g.globalAlpha = 0.45;
    g.fillStyle = "#000000";
    g.beginPath();
    g.ellipse(x, y + baseSize * sc * 0.44, baseSize * sc * 0.32, 6, 0, 0, Math.PI * 2);
    g.fill();

    // 本体
    g.globalAlpha = 1;
    if (d.crit) {
      g.shadowColor = "#facc15";
      g.shadowBlur = 16;
    }
    var dw = baseSize * sc;
    g.drawImage(img, x - dw / 2, y - dw / 2, dw, dw);
    g.restore();
    return true;
  }

  function tick(now) {
    if (!fxCtx || !fxCanvas || !isOverlayOpen()) {
      clearAllFx();
      return;
    }
    try{fxCtx.save();fxCtx.setTransform(1,0,0,1,0,0);fxCtx.clearRect(0,0,fxCanvas.width||4096,fxCanvas.height||4096);fxCtx.restore();}catch(_){fxCtx.clearRect(0,0,window.innerWidth,window.innerHeight);}

    var nextAnims = [];
    for (var i = 0; i < anims.length; i++) {
      var a = anims[i];
      var p = (now - a.t0) / a.dur;
      if (p < 1) {
        drawAnim(fxCtx, a, Math.max(0, p));
        nextAnims.push(a);
      }
    }
    anims = nextAnims;

    var nextDashes = [];
    for (var j = 0; j < dashes.length; j++) {
      var d = dashes[j];
      if (drawDash(fxCtx, d, now)) {
        nextDashes.push(d);
      } else {
        delete dashingSlots[d.idx];
        renderAllyStage(false);
      }
    }
    dashes = nextDashes;

    var nextParts = [];
    for (var k = 0; k < parts.length; k++) {
      var pt = parts[k];
      var elapsed = (now - pt.t0) / 1000;
      var pp = (now - pt.t0) / pt.dur;
      if (pp < 1) {
        var px = pt.x + pt.vx * elapsed;
        var py = pt.y + pt.vy * elapsed + 0.5 * pt.grav * elapsed * elapsed;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, 1 - pp);
        fxCtx.fillStyle = pt.col;
        var sz = Math.max(1.5, pt.size * (1 - pp * 0.4));
        fxCtx.fillRect(Math.round(px - sz / 2), Math.round(py - sz / 2), sz, sz);
        fxCtx.restore();
        nextParts.push(pt);
      }
    }
    parts = nextParts;

    var nextFloats = [];
    for (var f = 0; f < floats.length; f++) {
      var fl = floats[f];
      var fp = (now - fl.t0) / fl.dur;
      if (fp < 1) {
        var rise = fp < 0.28 ? Math.sin((fp / 0.28) * Math.PI * 0.5) * 26 : 26 + (fp - 0.28) * 18;
        fxCtx.save();
        fxCtx.globalAlpha = fp > 0.65 ? Math.max(0, (1 - fp) / 0.35) : 1;
        fxCtx.font = (fl.big ? "900 22px " : "900 17px ") + "system-ui, -apple-system, sans-serif";
        fxCtx.textAlign = "center";
        fxCtx.textBaseline = "middle";
        fxCtx.lineWidth = fl.big ? 5 : 4;
        fxCtx.strokeStyle = "#020617";
        fxCtx.strokeText(fl.text, fl.x, fl.y - rise);
        fxCtx.fillStyle = fl.color;
        fxCtx.fillText(fl.text, fl.x, fl.y - rise);
        fxCtx.restore();
        nextFloats.push(fl);
      }
    }
    floats = nextFloats;

    if (anims.length || dashes.length || parts.length || floats.length) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      if (fxCanvas) fxCanvas.classList.remove("open");
    }
  }

  function clearAllFx() {
    anims = [];
    dashes = [];
    parts = [];
    floats = [];
    dashingSlots = {};
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (fxCtx && fxCanvas) {
      try{fxCtx.save();fxCtx.setTransform(1,0,0,1,0,0);fxCtx.clearRect(0,0,fxCanvas.width||4096,fxCanvas.height||4096);fxCtx.restore();}catch(_){fxCtx.clearRect(0,0,window.innerWidth,window.innerHeight);}
      fxCanvas.classList.remove("open");
    }
  }

  function playAllyAttack(idx, opts) {
    if (isV18ProSuppressing()) return;
    if (!config.enabled || !isOverlayOpen()) return;
    opts = opts || {};
    var party = getParty();
    if (!party.length) return;
    if (idx == null || idx < 0 || idx >= party.length) idx = 0;
    lastActorIdx = idx;
    lastAllyAtkAt = Date.now();

    var fromPt = getAllyCenter(idx);
    var toPt = getEnemyCenter();
    var hitX = toPt.x + (fromPt.x - toPt.x) * 0.16;
    var hitY = toPt.y + Math.min(48, Math.max(26, toPt.h * 0.42));

    dashingSlots[idx] = true;
    renderAllyStage(false);

    dashes.push({
      idx: idx,
      unit: party[idx],
      fromX: fromPt.x, fromY: fromPt.y,
      hitX: hitX, hitY: hitY,
      toX: toPt.x, toY: toPt.y,
      size: Math.max(40, fromPt.w || 50),
      crit: !!opts.crit,
      trail: [],
      impactFired: false,
      t0: performance.now(),
      dur: opts.crit ? 560 : 480,
      onImpact: function () {
        if (!isOverlayOpen()) return;
        var type = opts.crit ? "crit" : "slash";
        var pal = opts.crit ? ELEM_COLORS.thunder : ELEM_COLORS.slash;
        anims.push({
          type: type,
          lv: opts.crit ? 3 : 1,
          fromX: hitX, fromY: hitY,
          toX: toPt.x, toY: toPt.y,
          pal: pal,
          t0: performance.now(),
          dur: opts.crit ? 420 : 290
        });
        spawnParts(toPt.x, toPt.y, opts.crit ? 24 : 12, [pal.c1, pal.c2, pal.c3], opts.crit ? 150 : 95, 50, opts.crit ? 5.5 : 4, 380);
        pulseEnemyClass("v13-enemy-hit", 340);
        if (opts.crit) addFloat("会心!!", toPt.x, toPt.y - 26, "#fde047", true);
        if (opts.dmg != null) addFloat("-" + opts.dmg, toPt.x, toPt.y, opts.crit ? "#fde047" : "#ffffff", !!opts.crit);
      }
    });
    kickRaf();
  }

  function playAllySpell(idx, skillName, opts) {
    if (isV18ProSuppressing()) return;
    if (!config.enabled || !isOverlayOpen()) return;
    opts = opts || {};
    var party = getParty();
    if (!party.length) return;
    if (idx == null || idx < 0 || idx >= party.length) idx = 0;
    lastActorIdx = idx;
    lastAllyAtkAt = Date.now();

    var info = classifySkill(skillName);
    var elem = opts.elem || info.elem;
    var lv = opts.lv || info.lv;
    var pal = ELEM_COLORS[elem] || ELEM_COLORS.star;

    var stage = document.getElementById("v13-ally-stage");
    var slot = stage ? stage.querySelector('.v13-ally-slot[data-ally-idx="' + idx + '"]') : null;
    if (slot) slot.style.setProperty("--v13-cast-col", pal.circle);
    pulseSlotClass(idx, "anim-cast", 560);

    var fromPt = getAllyCenter(idx);
    pushMagicCircle(fromPt, pal.circle, 32 + lv * 3, 560);

    if (info.target === "all_allies" || opts.allAllies) {
      var living = getLivingAllyIndices();
      for (var i = 0; i < living.length; i++) {
        pushSpellEffect(elem, lv, fromPt, getAllyCenter(living[i]), false);
        lastAllyHealAt[living[i]] = Date.now();
      }
    } else if (info.target === "ally" || opts.targetAllyIdx != null) {
      var ti = (opts.targetAllyIdx != null && opts.targetAllyIdx >= 0) ? opts.targetAllyIdx : idx;
      pushSpellEffect(elem, lv, fromPt, getAllyCenter(ti), false);
      lastAllyHealAt[ti] = Date.now();
    } else if (elem === "slash") {
      playAllyAttack(idx, { crit: lv >= 3, dmg: opts.dmg });
    } else {
      var toPt = getEnemyCenter();
      pushSpellEffect(elem, lv, fromPt, toPt, false);
      setTimeout(function () {
        if (!isOverlayOpen()) return;
        pulseEnemyClass("v13-enemy-hit", 360);
        if (opts.dmg != null) addFloat("-" + opts.dmg, toPt.x, toPt.y, "#fde68a", lv >= 3);
      }, 210);
    }
  }

  function playAllyDefend(idx) {
    if (!config.enabled || !isOverlayOpen()) return;
    pulseSlotClass(idx, "anim-def", 480);
    var pt = getAllyCenter(idx);
    pushSpellEffect("buff", 1, pt, pt, false);
    addFloat("GUARD", pt.x, pt.y - 16, "#7dd3fc", false);
  }

  function hitAllyVisual(idx, dmg, label) {
    if (isV18ProSuppressing()) return;
    if (!config.enabled || !isOverlayOpen()) return;
    lastAllyHitAt[idx] = Date.now();
    pulseSlotClass(idx, "anim-hit", 360);
    var pt = getAllyCenter(idx);
    if (dmg != null && dmg > 0) {
      addFloat("-" + dmg, pt.x, pt.y - 6, "#fca5a5", dmg >= 25);
    } else if (label) {
      addFloat(label, pt.x, pt.y - 6, "#cbd5e1", false);
    }
  }

  function playEnemyAttack(targetIdx, opts) {
    if (isV18ProSuppressing()) return;
    if (!config.enabled || !isOverlayOpen()) return;
    opts = opts || {};
    lastEnemyAnimAt = Date.now();
    var ePt = getEnemyCenter();
    var targets = opts.all ? getLivingAllyIndices() : [(targetIdx != null && targetIdx >= 0) ? targetIdx : getLivingAllyIndices()[0]];
    var firstPt = getAllyCenter(targets[0] || 0);
    var lx = Math.max(-140, Math.min(140, Math.round((firstPt.x - ePt.x) * 0.62)));
    var ly = Math.max(48, Math.min(155, Math.round((firstPt.y - ePt.y) * 0.58)));
    /* v18-p97-enemy-aim */
    try {
      var _ov = document.getElementById("battle-overlay");
      if (_ov && _ov.style) { _ov.style.setProperty("--v13-elx", lx + "px"); _ov.style.setProperty("--v13-ely", ly + "px"); }
      var _me = document.getElementById("v18-multi-enemy-row");
      if (_me && _me.style) { _me.style.setProperty("--v13-elx", lx + "px"); _me.style.setProperty("--v13-ely", ly + "px"); }
    } catch (_) { void _; }
    /* v18-p95-sync-me-vars */ try { var _meRow = document.getElementById("v18-multi-enemy-row"); if (_meRow) { _meRow.style.setProperty("--v13-elx", lx + "px"); _meRow.style.setProperty("--v13-ely", ly + "px"); } } catch (_) { void _; }
    /* v18-p88-enemy-aim */ pulseEnemyClass("v13-enemy-lunge", 520, { "--v13-elx": lx + "px", "--v13-ely": ly + "px" });

    setTimeout(function () {
      if (!isOverlayOpen()) return;
      for (var i = 0; i < targets.length; i++) {
        var ti = targets[i];
        var aPt = getAllyCenter(ti);
        anims.push({
          type: "slash",
          lv: opts.crit ? 2 : 1,
          fromX: ePt.x, fromY: ePt.y,
          toX: aPt.x, toY: aPt.y,
          pal: { c1: "#ffffff", c2: "#fb7185", c3: "#dc2626" },
          incoming: true,
          t0: performance.now(),
          dur: 280
        });
        spawnParts(aPt.x, aPt.y, 12, ["#ffffff", "#fb7185", "#ef4444"], 90, 40, 4, 340);
        hitAllyVisual(ti, opts.dmg, opts.label);
      }
      kickRaf();
    }, 185);
  }

  function playEnemySpell(skillName, targetIdx, opts) {
    if (isV18ProSuppressing()) return;
    if (!config.enabled || !isOverlayOpen()) return;
    opts = opts || {};
    lastEnemyAnimAt = Date.now();
    var info = classifySkill(skillName);
    var elem = opts.elem || info.elem;
    var lv = opts.lv || info.lv;
    var pal = ELEM_COLORS[elem] || ELEM_COLORS.dark;
    var ePt = getEnemyCenter();

    pulseEnemyClass("v13-enemy-cast", 560, { "--v13-ecast-col": pal.circle });
    pushMagicCircle(ePt, pal.circle, 48 + lv * 4, 560);

    if (info.target === "ally" || info.target === "all_allies") {
      // 敵の自己回復・強化
      pushSpellEffect(elem, lv, ePt, ePt, false);
      return;
    }

    var targets = opts.all ? getLivingAllyIndices() : [(targetIdx != null && targetIdx >= 0) ? targetIdx : getLivingAllyIndices()[0]];
    for (var i = 0; i < targets.length; i++) {
      var ti = targets[i];
      var aPt = getAllyCenter(ti);
      pushSpellEffect(elem, lv, ePt, aPt, true);
    }
    setTimeout(function () {
      if (!isOverlayOpen()) return;
      for (var j = 0; j < targets.length; j++) {
        hitAllyVisual(targets[j], opts.dmg, opts.label);
      }
    }, 230);
  }

  function playVictoryPose() {
    if (!config.enabled || !isOverlayOpen()) return;
    pulseEnemyClass("v13-enemy-defeat", 520);
    var ePt = getEnemyCenter();
    spawnParts(ePt.x, ePt.y, 26, ["#ffffff", "#fde047", "#38bdf8", "#f472b6"], 140, 20, 5, 560);
    var living = getLivingAllyIndices();
    for (var i = 0; i < living.length; i++) {
      (function (slotIdx, delay) {
        setTimeout(function () {
          if (isOverlayOpen()) pulseSlotClass(slotIdx, "anim-win", 620);
        }, delay);
      })(living[i], 140 + i * 95);
    }
  }

  function findAllyIndexByPrefix(line) {
    var party = getParty();
    var clean = line.replace(/^[▶▸★☆◆●・\s]+/, "");
    var bestIdx = -1;
    var bestLen = 0;
    for (var i = 0; i < party.length; i++) {
      var nm = party[i] && (party[i].name || party[i].nick);
      if (!nm) continue;
      if (clean.indexOf(nm) === 0 && nm.length > bestLen) {
        bestLen = nm.length;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function findAllyIndexMentioned(line, excludeIdx) {
    var party = getParty();
    var bestIdx = -1;
    var bestLen = 0;
    for (var i = 0; i < party.length; i++) {
      if (i === excludeIdx) continue;
      var nm = party[i] && (party[i].name || party[i].nick);
      if (!nm) continue;
      if (line.indexOf(nm) !== -1 && nm.length > bestLen) {
        bestLen = nm.length;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function handleLogLine(rawLine) {
    var line = String(rawLine || "").replace(/\s+/g, " ").trim();
    if (!line) return;

    // 1. コマンド選択ターン
    if (/どうする？/.test(line)) {
      var tIdx = findAllyIndexByPrefix(line);
      if (tIdx >= 0) {
        activeActorIdx = tIdx;
        lastActorIdx = tIdx;
        renderAllyStage(false);
      }
      return;
    }

    // 2. 撃破・勝利
    if (/(を\s*やっつけた|を\s*たおした|に\s*しょうり)/.test(line)) {
      activeActorIdx = -1;
      renderAllyStage(false);
      playVictoryPose();
      return;
    }

    // 3. レベルアップ祝福
    if (/(レベルが|レベルアップ|Lv\.\d+\s*に)/.test(line)) {
      var lvIdx = findAllyIndexByPrefix(line);
      if (lvIdx < 0) lvIdx = findAllyIndexMentioned(line, -1);
      if (lvIdx >= 0) {
        var lpt = getAllyCenter(lvIdx);
        pushSpellEffect("revive", 2, lpt, lpt, false);
        addFloat("LEVEL UP!", lpt.x, lpt.y - 24, "#fde047", true);
        pulseSlotClass(lvIdx, "anim-win", 620);
      }
      return;
    }

    // 4. 報酬・出現・勧誘など非アクション行は無視
    if (/(けいけんち|てにいれた|おとしていった|あらわれた|おきあがり|なかまになりたそうに|ひらめきP上限|ひらめきPが\s*足りない)/.test(line)) {
      return;
    }

    var now = Date.now();
    var dmgM = line.match(/(\d+)\s*の\s*ダメージ/);
    var dmgVal = dmgM ? Number(dmgM[1]) : null;
    var healM = line.match(/(?:HPが?\s*)?(\d+)\s*(?:かいふく|回復)/);
    var healVal = healM ? Number(healM[1]) : null;
    var isCrit = /(かいしん|会心|クリティカル|とどめ|弱点|2倍)/.test(line);
    var isAoE = /(ぜんいん|みんな|全体|全員)/.test(line);

    var prefAlly = findAllyIndexByPrefix(line);

    // 5. 味方が主語の行動
    if (prefAlly >= 0) {
      // 「アルト は 12 のダメージを うけた！」は敵からの被弾
      if (/(ダメージを\s*うけ|ダメージを受けた|たおれた|ちからつきた|戦闘不能)/.test(line)) {
        if (dmgVal != null) {
          if (now - lastEnemyAnimAt > 420) {
            playEnemyAttack(prefAlly, { dmg: dmgVal });
          } else if (now - (lastAllyHitAt[prefAlly] || 0) > 250) {
            hitAllyVisual(prefAlly, dmgVal);
          }
        }
        return;
      }
      // 「アルト に 12 のダメージ！」
      var party = getParty();
      var pName = (party[prefAlly] && (party[prefAlly].name || party[prefAlly].nick)) || "";
      if (pName && line.indexOf(pName + " に") === 0 && dmgVal != null) {
        if (now - lastEnemyAnimAt > 420) {
          playEnemyAttack(prefAlly, { dmg: dmgVal });
        } else if (now - (lastAllyHitAt[prefAlly] || 0) > 250) {
          hitAllyVisual(prefAlly, dmgVal);
        }
        return;
      }
      // 回復結果行
      if (healVal != null && !/(となえ|つかつ|つかっ|使っ|唱え)/.test(line)) {
        if (now - (lastAllyHealAt[prefAlly] || 0) > 280) {
          var hpt = getAllyCenter(prefAlly);
          pushSpellEffect("heal", 1, hpt, hpt, false);
          lastAllyHealAt[prefAlly] = now;
        }
        addFloat("+" + healVal, getAllyCenter(prefAlly).x, getAllyCenter(prefAlly).y - 10, "#4ade80", false);
        return;
      }
      // 防御
      if (/(みをまも|身を守|ぼうぎょ|防御|集中した)/.test(line)) {
        activeActorIdx = -1;
        renderAllyStage(false);
        playAllyDefend(prefAlly);
        return;
      }
      // 呪文・特技・道具の使用
      var spM = line.match(/は\s*[「『]?([^「『」』]+?)[」』]?\s*を\s*(?:となえた|唱えた|つかった|使った|はなった|放った|くりだした|発動)/);
      if (spM) {
        var skName = spM[1].trim();
        var tgtAlly = findAllyIndexMentioned(line, prefAlly);
        activeActorIdx = -1;
        renderAllyStage(false);
        playAllySpell(prefAlly, skName, {
          dmg: dmgVal,
          allAllies: isAoE,
          targetAllyIdx: tgtAlly >= 0 ? tgtAlly : null
        });
        return;
      }
      // ★ひらめき
      if (/(ひらめき|ヒラメキ)/.test(line)) {
        activeActorIdx = -1;
        renderAllyStage(false);
        playAllySpell(prefAlly, line, { lv: isCrit ? 4 : 3, dmg: dmgVal });
        return;
      }
      // 通常攻撃
      if (/(こうげき|攻撃|いちげき|一撃|きりかかっ|斬り|殴|たたき)/.test(line)) {
        activeActorIdx = -1;
        renderAllyStage(false);
        playAllyAttack(prefAlly, { crit: isCrit, dmg: dmgVal });
        return;
      }
      // 「〇〇 の △△！」技パターン
      var skM2 = line.match(/の\s*[「『]?([^！!。\s]{2,18})[」』]?\s*[！!]/);
      if (skM2 && !/(HP|MP|ひP|レベル|攻撃力|防御力|すばやさ|ターン|出番|ばん)/.test(skM2[1])) {
        activeActorIdx = -1;
        renderAllyStage(false);
        playAllySpell(prefAlly, skM2[1], { dmg: dmgVal, allAllies: isAoE });
        return;
      }
      // 味方主語でダメージのみ記載された行
      if (dmgVal != null) {
        if (now - lastAllyAtkAt > 360) {
          playAllyAttack(prefAlly, { crit: isCrit, dmg: dmgVal });
        } else {
          var ep = getEnemyCenter();
          addFloat("-" + dmgVal, ep.x, ep.y, isCrit ? "#fde047" : "#ffffff", isCrit);
          pulseEnemyClass("v13-enemy-hit", 320);
        }
        return;
      }
      return;
    }

    // 6. 敵の行動・汎用結果行
    var mentionedAlly = findAllyIndexMentioned(line, -1);

    // 敵の呪文・ブレス・特技
    var eSpM = line.match(/は\s*[「『]?([^「『」』]+?)[」』]?\s*を\s*(?:となえた|唱えた|はいた|吐いた|はなった|放った|つかった|使った|ふきつけた|くりだした|おこした)/);
    if (eSpM) {
      activeActorIdx = -1;
      renderAllyStage(false);
      playEnemySpell(eSpM[1].trim(), mentionedAlly, { all: isAoE, dmg: dmgVal });
      return;
    }

    // 敵の通常攻撃
    if (/(の\s*(?:こうげき|攻撃|たいあたり|体当|ひっかき|かみつき|とっしん|一撃|つっつき|体当たり))/.test(line)) {
      activeActorIdx = -1;
      renderAllyStage(false);
      playEnemyAttack(mentionedAlly, { all: isAoE, dmg: dmgVal, crit: isCrit });
      return;
    }

    // ダメージ行（味方か敵かを判定）
    if (dmgVal != null) {
      if (mentionedAlly >= 0 || isAoE) {
        if (now - lastEnemyAnimAt > 420) {
          playEnemyAttack(mentionedAlly, { all: isAoE, dmg: dmgVal });
        } else if (mentionedAlly >= 0 && now - (lastAllyHitAt[mentionedAlly] || 0) > 250) {
          hitAllyVisual(mentionedAlly, dmgVal);
        }
      } else {
        var ep2 = getEnemyCenter();
        if (now - lastAllyAtkAt > 420) {
          playAllyAttack(lastActorIdx, { crit: isCrit, dmg: dmgVal });
        } else {
          pulseEnemyClass("v13-enemy-hit", 320);
          addFloat("-" + dmgVal, ep2.x, ep2.y, isCrit ? "#fde047" : "#ffffff", isCrit);
        }
      }
      return;
    }

    // ミス・回避
    if (/(ミス|かわした|よけた|きかなかった|効かなかった)/.test(line)) {
      if (mentionedAlly >= 0) {
        addFloat("MISS", getAllyCenter(mentionedAlly).x, getAllyCenter(mentionedAlly).y - 10, "#cbd5e1", false);
      } else if (now - lastAllyAtkAt < 650) {
        addFloat("MISS", getEnemyCenter().x, getEnemyCenter().y - 10, "#cbd5e1", false);
      }
    }
  }

  function onLogMutated() {
    if (!config.enabled || !isOverlayOpen()) return;
    var logEl = document.getElementById("battle-log");
    if (!logEl) return;
    var text = (logEl.innerText || logEl.textContent || "").replace(/\r\n?/g, "\n");
    var rawLines = text.split("\n");
    var curLines = [];
    for (var i = 0; i < rawLines.length; i++) {
      var s = rawLines[i].trim();
      if (s) curLines.push(s);
    }

    var isPrefix = prevLogLines.length > 0 && curLines.length >= prevLogLines.length;
    if (isPrefix) {
      for (var p = 0; p < prevLogLines.length; p++) {
        if (curLines[p] !== prevLogLines[p]) {
          isPrefix = false;
          break;
        }
      }
    }

    var startIdx = isPrefix ? prevLogLines.length : 0;
    for (var k = startIdx; k < curLines.length; k++) {
      handleLogLine(curLines[k]);
    }
    prevLogLines = curLines;
  }

  function snapshotPartyHp() {
    var party = getParty();
    prevHpMap = [];
    for (var i = 0; i < party.length; i++) {
      prevHpMap.push(party[i] && party[i].hp != null ? Number(party[i].hp) : 0);
    }
  }

  function checkPartyHpDiff() {
    if (!config.enabled || !isOverlayOpen()) return;
    var party = getParty();
    if (party.length !== prevHpMap.length) {
      snapshotPartyHp();
      renderAllyStage(true);
      return;
    }
    var now = Date.now();
    for (var i = 0; i < party.length; i++) {
      var hp = party[i] && party[i].hp != null ? Number(party[i].hp) : 0;
      var old = prevHpMap[i];
      if (hp < old) {
        var diff = old - hp;
        if (now - (lastAllyHitAt[i] || 0) > 380) {
          if (now - lastEnemyAnimAt > 460) {
            playEnemyAttack(i, { dmg: diff });
          } else {
            hitAllyVisual(i, diff);
          }
        }
      } else if (hp > old) {
        var gain = hp - old;
        if (now - (lastAllyHealAt[i] || 0) > 380) {
          var pt = getAllyCenter(i);
          pushSpellEffect("heal", 1, pt, pt, false);
          addFloat("+" + gain, pt.x, pt.y - 10, "#4ade80", false);
          lastAllyHealAt[i] = now;
        }
      }
      prevHpMap[i] = hp;
    }
    renderAllyStage(false);
  }

  function hookAudioOnce() {
    if (audioHooked) return;
    var A = window.SL && window.SL.Audio;
    if (!A || typeof A.playAttackSE !== "function") return;
    audioHooked = true;
    var orig = A.playAttackSE;
    A.playAttackSE = function (info) {
      var ret = orig.apply(this, arguments);
      try {
        if (config.enabled && isOverlayOpen() && info && typeof info === "object") {
          var now = Date.now();
          if (now - lastAudioHookAt > 180) {
            lastAudioHookAt = now;
            if (info.incoming || info.side === "party") {
              if (now - lastEnemyAnimAt > 340) {
                if (info.skill) playEnemySpell(info.skill, -1, { all: !!info.all });
                else playEnemyAttack(-1, { all: !!info.all, crit: !!info.crit });
              }
            } else if (now - lastAllyAtkAt > 340) {
              if (info.skill) playAllySpell(lastActorIdx, info.skill, { lv: info.lv });
              else playAllyAttack(lastActorIdx, { crit: !!(info.crit || info.finish) });
            }
          }
        }
      } catch (_) { void _; }
      return ret;
    };
  }

  function syncBattleState() {
    var open = isOverlayOpen();
    if (open && !isBattleOpen) {
      isBattleOpen = true;
      activeActorIdx = 0;
      lastActorIdx = 0;
      prevLogLines = [];
      clearEnemyDefeat();
      clearAllFx();
      hookAudioOnce();
      snapshotPartyHp();
      renderAllyStage(true);
      setTimeout(onLogMutated, 30);
    } else if (!open && isBattleOpen) {
      isBattleOpen = false;
      activeActorIdx = -1;
      prevLogLines = [];
      clearEnemyDefeat();
      clearAllFx();
    } else if (open) {
      checkPartyHpDiff();
    }
  }

  function init() {
    injectStyle();
    ensureFxCanvas();
    hookAudioOnce();

    if (typeof MutationObserver === "function") {
      var ov = document.getElementById("battle-overlay");
      if (ov) {
        ovObserver = new MutationObserver(syncBattleState);
        ovObserver.observe(ov, { attributes: true, attributeFilter: ["class", "style"] });
      }
      var logEl = document.getElementById("battle-log");
      if (logEl) {
        logObserver = new MutationObserver(onLogMutated);
        logObserver.observe(logEl, { childList: true, subtree: true, characterData: true });
      }
      var pRow = document.getElementById("battle-party-row");
      if (pRow) {
        partyObserver = new MutationObserver(checkPartyHpDiff);
        partyObserver.observe(pRow, { childList: true, subtree: true, characterData: true });
      }
    }

    window.addEventListener("resize", resizeFxCanvas);
    setInterval(syncBattleState, 320);
    syncBattleState();
  }

  window.SL.BattleAvatars = {
    version: "v13-battle-avatars-fx-1.0",
    config: config,
    refresh: function () { renderAllyStage(true); },
    playAllyAttack: playAllyAttack,
    playAllySpell: playAllySpell,
    playAllyDefend: playAllyDefend,
    playEnemyAttack: playEnemyAttack,
    playEnemySpell: playEnemySpell,
    playVictoryPose: playVictoryPose,
    setEnabled: function (flag) {
      config.enabled = !!flag;
      var stg = document.getElementById("v13-ally-stage");
      if (stg) stg.style.display = config.enabled ? "" : "none";
      if (!config.enabled) clearAllFx();
      return config.enabled;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", function () {
    hookAudioOnce();
    syncBattleState();
  });
})();
