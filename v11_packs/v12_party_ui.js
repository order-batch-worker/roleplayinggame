// v12 Battle Party HUD: HP/MP/ひP (now/max), bold large nums, color bars, mobile 2x2
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12PartyUiLoaded) return;
  window.SL._v12PartyUiLoaded = true;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function injectStyle() {
    if (document.getElementById("v12-party-ui-style")) return;
    var st = document.createElement("style");
    st.id = "v12-party-ui-style";
    st.textContent = [
      ".battle-party-row{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;width:100%!important;align-items:stretch!important;}",
      ".battle-party-row .bp-card{padding:6px 8px!important;border-radius:10px!important;border:2px solid rgba(148,163,184,0.55)!important;background:linear-gradient(180deg,rgba(15,23,42,0.95),rgba(10,15,30,0.97))!important;box-shadow:0 2px 8px rgba(0,0,0,0.45)!important;display:flex!important;flex-direction:column!important;gap:3px!important;min-width:0!important;}",
      ".battle-party-row .bp-card.active-turn{border-color:#fde047!important;box-shadow:0 0 0 2px rgba(253,224,71,0.38),0 0 14px rgba(250,204,21,0.32)!important;}",
      ".battle-party-row .bp-card.low-hp{border-color:#f59e0b!important;background:linear-gradient(180deg,rgba(69,26,3,0.92),rgba(28,15,10,0.96))!important;}",
      ".battle-party-row .bp-card.dead{border-color:#ef4444!important;background:linear-gradient(180deg,rgba(69,10,10,0.92),rgba(24,8,12,0.96))!important;opacity:0.78!important;}",
      ".bp-head{display:flex;align-items:baseline;justify-content:space-between;gap:4px;border-bottom:1px solid rgba(148,163,184,0.28);padding-bottom:2px;margin-bottom:1px;}",
      ".bp-head .bp-name{font-size:13px!important;font-weight:900!important;color:#f8fafc!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0.01em;}",
      ".bp-card.dead .bp-head .bp-name{color:#fca5a5!important;}",
      ".bp-lv{font-size:11px;font-weight:800;color:#93c5fd;flex-shrink:0;font-variant-numeric:tabular-nums;}",
      ".bp-meter{display:flex;flex-direction:column;gap:1px;}",
      ".bp-line{display:flex;align-items:baseline;justify-content:space-between;gap:4px;line-height:1.08;font-variant-numeric:tabular-nums;}",
      ".bp-lbl{font-size:11px;font-weight:900;letter-spacing:0.03em;flex-shrink:0;}",
      ".bp-lbl.hp{color:#86efac;}.bp-lbl.hp-warn{color:#fde047;}.bp-lbl.hp-crit,.bp-lbl.hp-dead{color:#fca5a5;}",
      ".bp-lbl.mp{color:#7dd3fc;}.bp-lbl.ip{color:#fde047;}",
      ".bp-val{font-size:18px;font-weight:900;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.85);letter-spacing:-0.01em;white-space:nowrap;}",
      ".bp-val.hp-warn{color:#fef08a;}.bp-val.hp-crit,.bp-val.hp-dead{color:#fecaca;}",
      ".bp-val.mp{color:#e0f2fe;}.bp-val.ip{color:#fef9c3;font-size:15px;}",
      ".bp-val small{font-size:11.5px;font-weight:800;color:#cbd5e1;margin-left:1px;opacity:0.9;}",
      ".bp-bar{height:6px;width:100%;border-radius:999px;background:rgba(15,23,42,0.92);border:1px solid rgba(255,255,255,0.16);overflow:hidden;}",
      ".bp-bar>i{display:block;height:100%;border-radius:999px;transition:width 0.22s ease;}",
      ".bp-bar .fill-hp-ok{background:linear-gradient(90deg,#16a34a,#4ade80);}",
      ".bp-bar .fill-hp-warn{background:linear-gradient(90deg,#d97706,#facc15);}",
      ".bp-bar .fill-hp-crit,.bp-bar .fill-hp-dead{background:linear-gradient(90deg,#dc2626,#f87171);}",
      ".bp-bar .fill-mp{background:linear-gradient(90deg,#0284c7,#38bdf8);}",
      ".bp-bar .fill-ip{background:linear-gradient(90deg,#ca8a04,#fde047);}",
      ".bp-bar.bp-bar-ip{height:5px;}",
      "@media (max-width: 680px){",
      "  .battle-party-row{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;}",
      "  .battle-party-row .bp-card{padding:6px 8px!important;}",
      "  .bp-head .bp-name{font-size:13px!important;}",
      "  .bp-val{font-size:17px!important;}.bp-val.ip{font-size:14.5px!important;}",
      "}",
      "body.device-phone .battle-party-row{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;}",
      "body.device-phone .bp-val{font-size:17px!important;}",
      "body.device-phone .bp-val.ip{font-size:14.5px!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function meter(lbl, lblCls, valText, maxText, valCls, pct, fillCls, barCls) {
    return '<div class="bp-meter">' +
      '<div class="bp-line"><span class="bp-lbl ' + lblCls + '">' + lbl + '</span>' +
      '<span class="bp-val ' + valCls + '">' + valText + '<small>/' + maxText + '</small></span></div>' +
      '<div class="bp-bar ' + (barCls || '') + '"><i class="' + fillCls + '" style="width:' + pct + '%;"></i></div>' +
    '</div>';
  }

  function renderCard(u, idx, opts) {
    opts = opts || {};
    var e = opts.esc || esc;
    if (!u) {
      return '<div class="bp-card bp-empty" data-party-idx="' + idx + '" style="opacity:0.25;">' +
        '<div class="bp-head"><span class="bp-name">---</span><span class="bp-lv">Lv--</span></div>' +
        meter("HP", "hp", "--", "--", "", 0, "fill-hp-ok") +
        meter("MP", "mp", "--", "--", "mp", 0, "fill-mp") +
        meter("ひP", "ip", "--", "--", "ip", 0, "fill-ip", "bp-bar-ip") +
      '</div>';
    }
    var hp = Math.max(0, Math.round(Number(u.hp) || 0));
    var mhp = Math.max(1, Math.round(Number(u.maxHp) || 1));
    var mp = Math.max(0, Math.round(Number(u.mp) || 0));
    var mmp = Math.max(0, Math.round(Number(u.maxMp) || 0));
    var hpR = hp / mhp;
    var hpPct = hp <= 0 ? 0 : Math.max(2, Math.min(100, Math.round(hpR * 100)));
    var hpTone = hp <= 0 ? "dead" : (hpR <= 0.25 ? "crit" : (hpR <= 0.5 ? "warn" : "ok"));
    var mpPct = mmp > 0 ? Math.max(0, Math.min(100, Math.round((mp / mmp) * 100))) : 0;

    var hasIp = (u.ip !== undefined || u.maxIp !== undefined);
    var ip = Math.max(0, Math.round(Number(u.ip) || 0));
    var mip = Math.max(1, Math.round(Number(u.maxIp) || 1));
    var ipPct = hasIp ? Math.max(0, Math.min(100, Math.round((ip / mip) * 100))) : 0;

    var cls = "bp-card";
    if (!opts.turnLocked && idx === opts.actingIdx) cls += " active-turn";
    if (hp <= 0) cls += " dead";
    else if (hpR <= 0.3) cls += " low-hp";

    var hpLblCls = hpTone === "ok" ? "hp" : ("hp-" + hpTone);
    var hpValCls = hpTone === "ok" ? "" : ("hp-" + hpTone);
    var ipHtml = hasIp
      ? meter("ひP", "ip", String(ip), String(mip), "ip", ipPct, "fill-ip", "bp-bar-ip")
      : meter("ひP", "ip", "0", "0", "ip", 0, "fill-ip", "bp-bar-ip");

    return '<div class="' + cls + '" data-party-idx="' + idx + '">' +
      '<div class="bp-head"><span class="bp-name">' + e(u.name) + '</span><span class="bp-lv">Lv' + (u.lv || 1) + '</span></div>' +
      meter("HP", hpLblCls, String(hp), String(mhp), hpValCls, hpPct, "fill-hp-" + hpTone) +
      meter("MP", "mp", String(mp), String(mmp), "mp", mpPct, "fill-mp") +
      ipHtml +
      /*V14_BEXP*/ (window.SL&&window.SL.V14Exp?window.SL.V14Exp.battleMeter(u):'') +
    '</div>';
  }

  function renderRow(partyRow, st, actingIdx, turnLocked, escFn, beforeUnitFn) {
    if (!partyRow || !st || !st.party) return;
    injectStyle();
    var html = "";
    var slotCount = Math.max(4, Math.min(6, st.party.length));
    for (var i = 0; i < slotCount; i++) {
      var u = st.party[i];
      if (u && beforeUnitFn) beforeUnitFn(u);
      html += renderCard(u, i, { actingIdx: actingIdx, turnLocked: turnLocked, esc: escFn || esc });
    }
    partyRow.innerHTML = html;
  }

  function ensureFxOnTop() {
    var A = window.SL.Audio, FX = window.SL.FX;
    if (!A || !FX) return;
    if (A.playSE && String(A.playSE).indexOf("playCritSE") === -1) {
      var origSE = A.playSE.bind(A);
      A.playSE = function(name) {
        if (name === "atk_crit" || name === "crit") { FX.playCritSE(); return; }
        return origSE(name);
      };
    }
    if (A.playAttackSE && String(A.playAttackSE).indexOf("playCritFX") === -1) {
      var origAtk = A.playAttackSE.bind(A);
      A.playAttackSE = function(info) {
        info = info || {};
        if (info.crit) { FX.playCritFX({ side:"enemy", label: info.finish ? "会心とどめ!!" : "会心!!" }); return; }
        if ((info.kind === "magic" || info.kind === "phys") && info.skill) {
          FX.playSpellFX(info.skill, { side:"enemy", kind:info.kind, power:info.power, mult:info.mult, dmg:info.dmg });
          return;
        }
        if (info.kind === "hirameki") {
          var tLv = Math.max(1, Math.min(4, Math.round(info.tier || 2)));
          FX.playSpellFX(tLv >= 4 ? "アストラルノヴァ" : (tLv === 3 ? "星渡りの極光" : "いろどり閃光"), { side:"enemy", lv:tLv });
          return;
        }
        return origAtk(info);
      };
    }
    if (A.playDamageSE && String(A.playDamageSE).indexOf("playSpellFX") === -1) {
      var origDmg = A.playDamageSE.bind(A);
      A.playDamageSE = function(info) {
        info = info || {};
        var sName = info.skill || info.spell || info.move || "";
        if (info.isMagic || info.kind === "magic" || (sName && /炎|火|雷|電|光|闇|波|ノヴァ|ブレス|斬|砕|閃光|呪文|魔法|音|咆哮|ひばな|せんこう|ほしづち|でんりゅう|ことだま|極光/.test(sName))) {
          FX.playSpellFX(sName || "せんこう", { side:"party", incoming:true, target:info.target, targetIdx:info.targetIdx, all:!!info.all, power:info.power, dmg:info.dmg });
          return;
        }
        return origDmg(info);
      };
    }
  }

  window.SL.PartyUI = { renderCard: renderCard, renderRow: renderRow, injectStyle: injectStyle };
  injectStyle();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function() { injectStyle(); ensureFxOnTop(); });
  }
  window.addEventListener("load", ensureFxOnTop);
  setTimeout(ensureFxOnTop, 250);
})();
