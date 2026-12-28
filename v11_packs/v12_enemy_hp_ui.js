// v12 Enemy Remaining HP HUD: exact HP (now/max), %, color-coded bar, ghost damage trail, boss frame
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12EnemyHpUiLoaded) return;
  window.SL._v12EnemyHpUiLoaded = true;

  var lastEnemyRef = null;
  var lastHp = null;
  var deltaTimer = null;

  function injectStyle() {
    if (document.getElementById("v12-enemy-hp-style")) return;
    var st = document.createElement("style");
    st.id = "v12-enemy-hp-style";
    st.textContent = [
      ".v12-ehp-wrap{display:flex;flex-direction:column;align-items:center;gap:2px;width:clamp(190px,46vw,260px);margin:0 auto 6px;padding:4px 9px 5px;border-radius:10px;background:rgba(8,12,26,0.88);border:1.5px solid rgba(148,163,184,0.62);box-shadow:0 2px 10px rgba(0,0,0,0.48);box-sizing:border-box;transition:border-color 0.25s,box-shadow 0.25s;}",
      ".v12-ehp-wrap.is-boss{width:clamp(220px,54vw,310px);border-color:rgba(250,204,21,0.78);box-shadow:0 0 12px rgba(250,204,21,0.22),0 2px 10px rgba(0,0,0,0.55);}",
      ".v12-ehp-wrap.is-lastboss{border-color:rgba(244,63,94,0.88);box-shadow:0 0 14px rgba(244,63,94,0.34),0 2px 10px rgba(0,0,0,0.6);}",
      ".v12-ehp-wrap.st-warn{border-color:rgba(250,204,21,0.82);}",
      ".v12-ehp-wrap.st-crit{border-color:rgba(248,113,113,0.95);animation:v12EhpPulse 1.15s ease-in-out infinite;}",
      ".v12-ehp-wrap.st-dead{border-color:rgba(239,68,68,0.65);opacity:0.84;animation:none;}",
      "@keyframes v12EhpPulse{0%,100%{box-shadow:0 0 6px rgba(239,68,68,0.35);}50%{box-shadow:0 0 15px rgba(239,68,68,0.72);}}",
      ".v12-ehp-head{display:flex;align-items:baseline;justify-content:space-between;gap:6px;width:100%;line-height:1.1;font-variant-numeric:tabular-nums;}",
      ".v12-ehp-left{display:inline-flex;align-items:baseline;gap:4px;}",
      ".v12-ehp-lbl{font-size:10.5px;font-weight:900;letter-spacing:0.05em;color:#86efac;}",
      ".v12-ehp-wrap.st-warn .v12-ehp-lbl{color:#fde047;}",
      ".v12-ehp-wrap.st-crit .v12-ehp-lbl,.v12-ehp-wrap.st-dead .v12-ehp-lbl{color:#fca5a5;}",
      ".v12-ehp-tag{font-size:9px;font-weight:900;padding:1px 5px;border-radius:999px;line-height:1.15;display:none;}",
      ".v12-ehp-wrap.st-crit .v12-ehp-tag{display:inline-block;background:rgba(220,38,38,0.85);color:#fff;}",
      ".v12-ehp-wrap.st-dead .v12-ehp-tag{display:inline-block;background:rgba(127,29,29,0.95);color:#fecaca;}",
      ".v12-ehp-right{display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap;}",
      ".v12-ehp-val{font-size:13.5px;font-weight:900;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.85);}",
      ".v12-ehp-wrap.st-warn .v12-ehp-val{color:#fef08a;}",
      ".v12-ehp-wrap.st-crit .v12-ehp-val,.v12-ehp-wrap.st-dead .v12-ehp-val{color:#fecaca;}",
      ".v12-ehp-val small{font-size:10.5px;font-weight:800;color:#cbd5e1;margin-left:1px;}",
      ".v12-ehp-pct{font-size:10px;font-weight:800;color:#94a3b8;}",
      ".v12-ehp-delta{font-size:10.5px;font-weight:900;color:#fde047;text-shadow:0 1px 2px rgba(0,0,0,0.95);opacity:0;transform:translateY(0);transition:opacity 0.25s,transform 0.25s;min-width:0;}",
      ".v12-ehp-delta.show{opacity:1;transform:translateY(-1px);}",
      ".v12-ehp-delta.dmg{color:#fca5a5;}",
      ".v12-ehp-delta.heal{color:#86efac;}",
      ".v12-ehp-wrap .enemy-hp-track{position:relative!important;width:100%!important;height:9px!important;margin:0!important;background:#0f172a!important;border:1px solid rgba(255,255,255,0.22)!important;border-radius:999px!important;overflow:hidden!important;}",
      ".v12-ehp-ghost{position:absolute;left:0;top:0;bottom:0;width:100%;background:linear-gradient(90deg,#fef08a,#ffffff);opacity:0.78;border-radius:999px;pointer-events:none;transition:width 0.56s ease 0.14s;}",
      ".v12-ehp-ghost.snap{transition:none!important;}",
      ".v12-ehp-wrap .enemy-hp-fill{position:relative!important;z-index:1!important;height:100%!important;border-radius:999px!important;transition:width 0.22s ease,background 0.25s ease!important;background:linear-gradient(90deg,#16a34a,#4ade80)!important;}",
      ".v12-ehp-wrap.st-warn .enemy-hp-fill{background:linear-gradient(90deg,#d97706,#facc15)!important;}",
      ".v12-ehp-wrap.st-crit .enemy-hp-fill,.v12-ehp-wrap.st-dead .enemy-hp-fill{background:linear-gradient(90deg,#b91c1c,#f87171)!important;}",
      "@media (min-width:900px){",
      "  .v12-ehp-wrap{width:clamp(260px,32vw,440px)!important;padding:5px 12px 6px!important;margin-bottom:10px!important;}",
      "  .v12-ehp-wrap.is-boss{width:clamp(300px,36vw,490px)!important;}",
      "  .v12-ehp-lbl{font-size:12px!important;}",
      "  .v12-ehp-val{font-size:16.5px!important;}",
      "  .v12-ehp-val small{font-size:12px!important;}",
      "  .v12-ehp-pct{font-size:11.5px!important;}",
      "  .v12-ehp-delta{font-size:12px!important;}",
      "  .v12-ehp-wrap .enemy-hp-track{height:12px!important;}",
      "}",
      "@media (max-height:540px){",
      "  .v12-ehp-wrap{padding:2px 8px 3px!important;margin-bottom:3px!important;}",
      "  .v12-ehp-val{font-size:12px!important;}",
      "  .v12-ehp-wrap .enemy-hp-track{height:7px!important;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureHud(hpFillEl) {
    injectStyle();
    var fill = hpFillEl || document.getElementById("enemy-hp-fill");
    if (!fill) return null;
    var track = fill.parentElement;
    if (!track) return null;

    var wrap = document.getElementById("v12-enemy-hp-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "v12-enemy-hp-wrap";
      wrap.className = "v12-ehp-wrap";
      var _hd = document.createElement("div"); _hd.className = "v12-ehp-head";
      var _lf = document.createElement("span"); _lf.className = "v12-ehp-left";
      var _lb = document.createElement("span"); _lb.className = "v12-ehp-lbl"; _lb.textContent = "HP";
      var _tg = document.createElement("span"); _tg.id = "v12-ehp-tag"; _tg.className = "v12-ehp-tag";
      _lf.appendChild(_lb); _lf.appendChild(_tg);
      var _rt = document.createElement("span"); _rt.className = "v12-ehp-right";
      var _dl = document.createElement("span"); _dl.id = "v12-ehp-delta"; _dl.className = "v12-ehp-delta";
      var _vl = document.createElement("span"); _vl.id = "v12-ehp-val"; _vl.className = "v12-ehp-val";
      _vl.appendChild(document.createTextNode("--"));
      var _sm0 = document.createElement("small"); _sm0.textContent = "/--"; _vl.appendChild(_sm0);
      var _pc = document.createElement("span"); _pc.id = "v12-ehp-pct"; _pc.className = "v12-ehp-pct"; _pc.textContent = "(--%)";
      _rt.appendChild(_dl); _rt.appendChild(_vl); _rt.appendChild(_pc);
      _hd.appendChild(_lf); _hd.appendChild(_rt);
      wrap.appendChild(_hd);
      track.parentNode.insertBefore(wrap, track);
      wrap.appendChild(track);
    } else if (track.parentNode !== wrap) {
      wrap.appendChild(track);
    }

    var ghost = document.getElementById("v12-ehp-ghost");
    if (!ghost) {
      ghost = document.createElement("div");
      ghost.id = "v12-ehp-ghost";
      ghost.className = "v12-ehp-ghost";
      track.insertBefore(ghost, fill);
    }

    return {
      wrap: wrap,
      fill: fill,
      ghost: ghost,
      val: document.getElementById("v12-ehp-val"),
      pct: document.getElementById("v12-ehp-pct"),
      tag: document.getElementById("v12-ehp-tag"),
      delta: document.getElementById("v12-ehp-delta")
    };
  }

  function update(enemy, hpFillEl) {
    if (!enemy) return;
    var hud = ensureHud(hpFillEl);
    if (!hud) return;

    var maxHp = Math.max(1, Math.round(Number(enemy.maxHp) || 1));
    var curHp = Math.max(0, Math.min(maxHp, Math.round(Number(enemy.hp) || 0)));
    var rawPct = (curHp / maxHp) * 100;
    var barPct = curHp > 0 ? Math.max(2, Math.min(100, rawPct)) : 0;
    var dispPct = curHp === 0 ? 0 : (curHp < maxHp && rawPct < 1 ? 1 : Math.round(rawPct));

    var isNewEnemy = (enemy !== lastEnemyRef);
    var diff = (!isNewEnemy && lastHp !== null) ? (curHp - lastHp) : 0;
    lastEnemyRef = enemy;
    lastHp = curHp;

    var w = hud.wrap;
    w.classList.remove("st-ok", "st-warn", "st-crit", "st-dead", "is-boss", "is-lastboss");
    if (enemy.isLastBoss || enemy.isSuperBoss) w.classList.add("is-boss", "is-lastboss");
    else if (enemy.isBoss) w.classList.add("is-boss");

    if (curHp <= 0) {
      w.classList.add("st-dead");
      hud.tag.textContent = "撃破!";
    } else if (rawPct <= 25) {
      w.classList.add("st-crit");
      hud.tag.textContent = "あと少し!";
    } else if (rawPct <= 50) {
      w.classList.add("st-warn");
      hud.tag.textContent = "";
    } else {
      w.classList.add("st-ok");
      hud.tag.textContent = "";
    }

    /*V14_HP_TAG*/ if(curHp>0&&window.SL&&window.SL.V14Balance){var _bm=window.SL.V14Balance.getMeta(enemy),_blv=window.SL.V14Balance.heroLv();if(_bm.isBoss&&_bm.reqEq&&!window.SL.V14Balance.hasPartyEquip(_bm.reqEq))hud.tag.textContent='\u8981:'+_bm.reqEq;else if(_bm.isBoss&&_blv<_bm.reqLv)hud.tag.textContent='\u8981Lv.'+_bm.reqLv;else if(!_bm.isBoss&&_bm.reqLv-_blv>=2)hud.tag.textContent='\u5371\u967aLv.'+_bm.reqLv;}
    while (hud.val.firstChild) hud.val.removeChild(hud.val.firstChild);
    hud.val.appendChild(document.createTextNode(curHp.toLocaleString()));
    var _hpSm = document.createElement("small");
    _hpSm.textContent = "/" + maxHp.toLocaleString();
    hud.val.appendChild(_hpSm);
    hud.pct.textContent = '(' + dispPct + '%)';

    hud.fill.style.width = barPct.toFixed(1) + "%";
    if (isNewEnemy || diff > 0) {
      hud.ghost.classList.add("snap");
      hud.ghost.style.width = barPct.toFixed(1) + "%";
      void hud.ghost.offsetWidth;
      hud.ghost.classList.remove("snap");
    } else if (diff < 0) {
      hud.ghost.style.width = barPct.toFixed(1) + "%";
    }

    if (deltaTimer) { clearTimeout(deltaTimer); deltaTimer = null; }
    if (isNewEnemy || diff === 0) {
      hud.delta.classList.remove("show", "dmg", "heal");
      hud.delta.textContent = "";
    } else {
      hud.delta.textContent = diff < 0 ? String(diff) : ("+" + diff);
      hud.delta.classList.remove("dmg", "heal");
      hud.delta.classList.add(diff < 0 ? "dmg" : "heal", "show");
      deltaTimer = setTimeout(function() {
        hud.delta.classList.remove("show");
      }, 950);
    }
  }

  window.SL.EnemyUI = {
    version: "v12-enemy-hp-1.0",
    update: update,
    ensureHud: ensureHud,
    reset: function() { lastEnemyRef = null; lastHp = null; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() { ensureHud(); });
  } else {
    ensureHud();
  }
})();
