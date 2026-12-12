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


/* V16_PARTY_QUICK_UI_START */
(function () {
  "use strict";
  var SL = window.SL = window.SL || {};
  if (SL.V16PartyQuick && SL.V16PartyQuick._ver >= 1) return;

  var STYLE_ID = "v16-party-quick-style";
  var POP_ID = "v16-party-quick-pop";
  var BTN_ID = "btn-hud-party-quick";
  var isOpen = false;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function ensureStyle() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".hud-right{display:flex;align-items:center;gap:6px;min-width:0;flex-shrink:0;}",
      ".hud-party-btn{display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:999px;border:1.5px solid #34d399;background:linear-gradient(180deg,#065f46,#064e3b);color:#ecfdf5;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;line-height:1.25;flex-shrink:0;}",
      ".hud-party-btn:hover,.hud-party-btn.open{border-color:#fde047;filter:brightness(1.12);}",
      ".hud-party-btn.is-warn{border-color:#f59e0b;background:linear-gradient(180deg,#92400e,#78350f);color:#fef3c7;}",
      ".hud-party-btn.is-danger{border-color:#f87171;background:linear-gradient(180deg,#991b1b,#7f1d1d);color:#fee2e2;}",
      ".hud-party-btn.hidden{display:none!important;}",
      "#v16-party-quick-pop{position:fixed;top:64px;right:8px;z-index:2147482500;width:min(360px,94vw);max-height:min(76vh,540px);overflow-y:auto;background:linear-gradient(180deg,rgba(15,23,42,0.98),rgba(8,13,28,0.98));border:2px solid #38bdf8;border-radius:13px;padding:10px 12px;color:#f8fafc;box-shadow:0 16px 38px rgba(0,0,0,0.72);display:none;font-family:system-ui,sans-serif;}",
      "#v16-party-quick-pop.open{display:block;}",
      ".v16-pq-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:7px;margin-bottom:8px;border-bottom:1px solid rgba(148,163,184,0.3);}",
      ".v16-pq-ttl{font-size:13.5px;font-weight:900;color:#bae6fd;}",
      ".v16-pq-close{padding:3px 9px;border-radius:7px;border:1px solid #64748b;background:#1e293b;color:#e2e8f0;font-size:11.5px;font-weight:800;cursor:pointer;}",
      ".v16-pq-list{display:flex;flex-direction:column;gap:7px;}",
      ".v16-pq-card{padding:7px 9px;border-radius:9px;background:rgba(30,41,59,0.9);border:1.5px solid rgba(148,163,184,0.38);}",
      ".v16-pq-card.is-warn{border-color:#f59e0b;background:rgba(69,26,3,0.72);}",
      ".v16-pq-card.is-dead{border-color:#ef4444;background:rgba(69,10,10,0.78);}",
      ".v16-pq-top{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;font-size:12.5px;font-weight:800;}",
      ".v16-pq-tag{font-size:10px;padding:1px 6px;border-radius:999px;background:rgba(56,189,248,0.18);color:#bae6fd;border:1px solid rgba(56,189,248,0.4);}",
      ".v16-pq-tag.dead{background:rgba(239,68,68,0.22);color:#fecaca;border-color:#ef4444;}",
      ".v16-pq-tag.warn{background:rgba(245,158,11,0.22);color:#fde68a;border-color:#f59e0b;}",
      ".v16-pq-row{display:flex;align-items:center;gap:6px;margin:3px 0;font-size:11.5px;font-weight:700;}",
      ".v16-pq-lbl{width:24px;color:#94a3b8;flex-shrink:0;}",
      ".v16-pq-bar{flex:1 1 auto;height:7px;border-radius:999px;background:rgba(2,6,23,0.9);border:1px solid rgba(255,255,255,0.14);overflow:hidden;}",
      ".v16-pq-fill{height:100%;border-radius:999px;transition:width 0.18s ease;}",
      ".v16-pq-num{min-width:68px;text-align:right;font-variant-numeric:tabular-nums;color:#f1f5f9;flex-shrink:0;}",
      ".v16-pq-subttl{margin:9px 0 5px;font-size:11.5px;font-weight:800;color:#94a3b8;}",
      ".v16-pq-wagon{display:flex;flex-direction:column;gap:4px;}",
      ".v16-pq-wrow{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.26);font-size:11.5px;}",
      ".v16-pq-ft{display:flex;gap:6px;margin-top:9px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.25);flex-wrap:wrap;}",
      ".v16-pq-act{flex:1 1 90px;min-height:32px;padding:4px 8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-size:11.5px;font-weight:800;cursor:pointer;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function getStateSafe() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }

  function isInTitleNow() {
    try {
      if (SL.Engine && typeof SL.Engine.isInTitle === "function" && SL.Engine.isInTitle()) return true;
      var tOv = document.getElementById("title-overlay");
      if (tOv && !tOv.classList.contains("hidden")) return true;
    } catch (_) {}
    return false;
  }

  function isInBattleNow() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
      var bOv = document.getElementById("battle-overlay");
      if (bOv && bOv.classList.contains("open")) return true;
    } catch (_) {}
    return false;
  }

  function getUnitSummary(u) {
    var hp = Math.max(0, Math.floor(Number(u && u.hp) || 0));
    var maxHp = Math.max(1, Math.floor(Number(u && u.maxHp) || 1));
    var mp = Math.max(0, Math.floor(Number(u && u.mp) || 0));
    var maxMp = Math.max(0, Math.floor(Number(u && u.maxMp) || 0));
    var hasIp = u && typeof u.maxIp === "number" && u.maxIp > 0;
    var ip = hasIp ? Math.max(0, Math.floor(Number(u.ip) || 0)) : 0;
    var maxIp = hasIp ? Math.max(1, Math.floor(Number(u.maxIp) || 1)) : 0;
    var hpPct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
    var mpPct = maxMp > 0 ? Math.max(0, Math.min(100, Math.round((mp / maxMp) * 100))) : 0;
    var ipPct = hasIp ? Math.max(0, Math.min(100, Math.round((ip / maxIp) * 100))) : 0;
    var state = hp <= 0 ? "dead" : (hpPct <= 30 ? "warn" : "ok");
    return {
      name: (u && u.name) ? String(u.name) : "メンバー",
      lv: Math.max(1, Math.floor(Number(u && u.lv) || 1)),
      hp: hp, maxHp: maxHp, hpPct: hpPct,
      mp: mp, maxMp: maxMp, mpPct: mpPct,
      hasIp: hasIp, ip: ip, maxIp: maxIp, ipPct: ipPct,
      state: state
    };
  }

  function ensurePop() {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyle();
    var pop = document.getElementById(POP_ID);
    if (!pop) {
      pop = document.createElement("div");
      pop.id = POP_ID;
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "パーティ状態クイック表示");
      document.body.appendChild(pop);
    }
    return pop;
  }

  function syncButtonState() {
    if (typeof document === "undefined") return;
    ensureStyle();
    var btn = document.getElementById(BTN_ID);
    if (!btn) return;
    var st = getStateSafe();
    var hide = isInTitleNow() || !st || !Array.isArray(st.party) || !st.party.length;
    btn.classList.toggle("hidden", hide);
    if (hide) {
      if (isOpen) close();
      return;
    }
    var hasDead = false, hasWarn = false;
    for (var i = 0; i < st.party.length; i++) {
      var u = getUnitSummary(st.party[i]);
      if (u.state === "dead") hasDead = true;
      else if (u.state === "warn") hasWarn = true;
    }
    btn.classList.toggle("is-danger", hasDead);
    btn.classList.toggle("is-warn", !hasDead && hasWarn);
    btn.classList.toggle("open", isOpen);
    btn.textContent = hasDead ? "⚠ 戦闘不能あり" : (hasWarn ? "⚠ HP/MP" : "💚 HP/MP");
  }

  function renderPanel() {
    var pop = ensurePop();
    if (!pop) return;
    var st = getStateSafe();
    var party = (st && Array.isArray(st.party)) ? st.party : [];
    var wagon = (st && Array.isArray(st.wagon)) ? st.wagon : [];
    var gold = st ? Math.max(0, Math.floor(Number(st.gold) || 0)) : 0;

    var cardsHtml = party.map(function (m, idx) {
      var u = getUnitSummary(m);
      var cardCls = u.state === "dead" ? " is-dead" : (u.state === "warn" ? " is-warn" : "");
      var hpCol = u.state === "dead" ? "#ef4444" : (u.state === "warn" ? "#f59e0b" : "#22c55e");
      var tagHtml = u.state === "dead"
        ? '<span class="v16-pq-tag dead">戦闘不能</span>'
        : (u.state === "warn" ? '<span class="v16-pq-tag warn">HP注意</span>' : '<span class="v16-pq-tag">' + (idx === 0 ? '先頭' : '先発') + '</span>');
      return (
        '<div class="v16-pq-card' + cardCls + '">' +
          '<div class="v16-pq-top">' +
            '<span>' + esc(u.name) + ' <small style="color:#fde68a;">Lv.' + u.lv + '</small></span>' +
            tagHtml +
          '</div>' +
          '<div class="v16-pq-row"><span class="v16-pq-lbl">HP</span><div class="v16-pq-bar"><div class="v16-pq-fill" style="width:' + u.hpPct + '%;background:' + hpCol + ';"></div></div><span class="v16-pq-num">' + u.hp + '/' + u.maxHp + '</span></div>' +
          '<div class="v16-pq-row"><span class="v16-pq-lbl">MP</span><div class="v16-pq-bar"><div class="v16-pq-fill" style="width:' + u.mpPct + '%;background:#38bdf8;"></div></div><span class="v16-pq-num">' + u.mp + '/' + u.maxMp + '</span></div>' +
          (u.hasIp ? '<div class="v16-pq-row"><span class="v16-pq-lbl">ひP</span><div class="v16-pq-bar"><div class="v16-pq-fill" style="width:' + u.ipPct + '%;background:#facc15;"></div></div><span class="v16-pq-num">' + u.ip + '/' + u.maxIp + '</span></div>' : '') +
        '</div>'
      );
    }).join("");

    var wagonHtml = "";
    if (wagon.length > 0) {
      wagonHtml = '<div class="v16-pq-subttl">🐴 馬車メンバー（' + wagon.length + '人）</div><div class="v16-pq-wagon">' +
        wagon.map(function (wm) {
          var wu = getUnitSummary(wm);
          var hpStyle = wu.state === "dead" ? "color:#fca5a5;" : (wu.state === "warn" ? "color:#fde68a;" : "color:#86efac;");
          return '<div class="v16-pq-wrow"><span>' + esc(wu.name) + ' Lv.' + wu.lv + '</span><span><strong style="' + hpStyle + '">HP ' + wu.hp + '/' + wu.maxHp + '</strong> / <span style="color:#7dd3fc;">MP ' + wu.mp + '/' + wu.maxMp + '</span></span></div>';
        }).join("") +
        '</div>';
    }

    var canFieldMenu = !isInBattleNow() && !isInTitleNow();
    pop.innerHTML =
      '<div class="v16-pq-hd">' +
        '<div class="v16-pq-ttl">💚 パーティ状態 <small style="color:#fde68a;margin-left:4px;">' + gold + 'G</small></div>' +
        '<button type="button" class="v16-pq-close" id="v16-pq-close-btn">✕ とじる</button>' +
      '</div>' +
      '<div class="v16-pq-list">' + (cardsHtml || '<div style="font-size:12px;color:#94a3b8;">パーティ情報はありません</div>') + '</div>' +
      wagonHtml +
      '<div class="v16-pq-ft">' +
        (canFieldMenu ? '<button type="button" class="v16-pq-act" id="v16-pq-heal-btn">🎒 どうぐ・回復</button>' : '') +
        (canFieldMenu ? '<button type="button" class="v16-pq-act" id="v16-pq-party-btn">👥 パーティ詳細</button>' : '') +
        '<button type="button" class="v16-pq-act" id="v16-pq-ok-btn">とじる</button>' +
      '</div>';

    var cBtn = pop.querySelector("#v16-pq-close-btn");
    var oBtn = pop.querySelector("#v16-pq-ok-btn");
    var hBtn = pop.querySelector("#v16-pq-heal-btn");
    var pBtn = pop.querySelector("#v16-pq-party-btn");
    if (cBtn) cBtn.addEventListener("click", close);
    if (oBtn) oBtn.addEventListener("click", close);
    if (hBtn) hBtn.addEventListener("click", function () {
      close();
      try { if (SL.UI && typeof SL.UI.openMenu === "function") SL.UI.openMenu("bag"); } catch (_) {}
    });
    if (pBtn) pBtn.addEventListener("click", function () {
      close();
      try { if (SL.UI && typeof SL.UI.openMenu === "function") SL.UI.openMenu("party"); } catch (_) {}
    });
  }

  function open() {
    if (isInTitleNow()) return false;
    var pop = ensurePop();
    if (!pop) return false;
    isOpen = true;
    renderPanel();
    pop.classList.add("open");
    syncButtonState();
    try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("cursor"); } catch (_) {}
    return true;
  }

  function close() {
    isOpen = false;
    var pop = typeof document !== "undefined" ? document.getElementById(POP_ID) : null;
    if (pop) pop.classList.remove("open");
    syncButtonState();
    return true;
  }

  function toggle() {
    return isOpen ? close() : open();
  }

  function refresh() {
    syncButtonState();
    if (isOpen) renderPanel();
  }

  function bindEvents() {
    if (typeof document === "undefined") return;
    ensureStyle();
    var btn = document.getElementById(BTN_ID);
    if (btn && !btn._v16PqBound) {
      btn._v16PqBound = true;
      btn.addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        toggle();
      });
    }
    if (!document._v16PqDocBound) {
      document._v16PqDocBound = true;
      document.addEventListener("click", function (ev) {
        if (!isOpen) return;
        var t = ev && ev.target;
        if (t && t.closest && (t.closest("#" + POP_ID) || t.closest("#" + BTN_ID))) return;
        close();
      });
      if (window.addEventListener) {
        window.addEventListener("keydown", function (ev) {
          if (isOpen && ev && ev.key === "Escape") {
            ev.preventDefault();
            close();
          }
        });
      }
    }
    if (SL.UI && typeof SL.UI.updateHUD === "function" && !SL.UI._v16PqHudWrapped) {
      SL.UI._v16PqHudWrapped = true;
      var origUpdateHUD = SL.UI.updateHUD;
      SL.UI.updateHUD = function () {
        var r = origUpdateHUD.apply(this, arguments);
        refresh();
        return r;
      };
    }
    refresh();
  }

  SL.V16PartyQuick = {
    _ver: 1,
    open: open,
    close: close,
    toggle: toggle,
    refresh: refresh,
    isOpen: function () { return !!isOpen; },
    getUnitSummary: getUnitSummary
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindEvents);
    else bindEvents();
    setTimeout(bindEvents, 300);
  }
})();
/* V16_PARTY_QUICK_UI_END */
