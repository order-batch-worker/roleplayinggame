/* v18_party_coffin_ux.js - Coffin Avatar, Rear-Queue Dead Ordering & Proxy Leader Selector (Phase 25) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18PartyCoffin && SL.V18PartyCoffin._ver >= 1) return;

  var MODAL_ID = "v18-proxy-leader-modal";
  var coffinCache = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function unitKey(u) {
    if (!u) return "";
    return String(u.uid || u.id || u.monsterId || u.name || "");
  }

  function getCoffinCanvas() {
    if (coffinCache) return coffinCache;
    if (typeof document === "undefined") return null;
    var cv = document.createElement("canvas");
    cv.width = 16;
    cv.height = 16;
    var c = cv.getContext("2d");
    if (!c) return null;
    c.fillStyle = "rgba(0,0,0,0.38)";
    c.fillRect(2, 13, 12, 2);
    c.fillStyle = "#1e1b4b";
    c.fillRect(4, 2, 8, 12);
    c.fillRect(3, 4, 10, 8);
    c.fillStyle = "#5b3a29";
    c.fillRect(5, 3, 6, 10);
    c.fillRect(4, 5, 8, 6);
    c.fillStyle = "#eab308";
    c.fillRect(4, 2, 8, 1);
    c.fillRect(4, 13, 8, 1);
    c.fillRect(3, 4, 1, 8);
    c.fillRect(12, 4, 1, 8);
    c.fillStyle = "#fef08a";
    c.fillRect(7, 4, 2, 7);
    c.fillRect(5, 6, 6, 2);
    coffinCache = cv;
    return cv;
  }

  function getOrderedFieldParty(party) {
    if (!Array.isArray(party) || !party.length) return [];
    var alive = [];
    var dead = [];
    for (var i = 0; i < party.length; i++) {
      var u = party[i];
      if (!u) continue;
      if ((u.hp || 0) <= 0) dead.push(u);
      else alive.push(u);
    }
    return alive.concat(dead);
  }

  function restoreOriginalLeaderIfRevived(st) {
    if (!st || !Array.isArray(st.party) || st.party.length < 2) return false;
    var origKey = st._v18OrigLeaderKey;
    if (!origKey) return false;
    var idx = -1;
    for (var i = 0; i < st.party.length; i++) {
      if (unitKey(st.party[i]) === origKey) { idx = i; break; }
    }
    if (idx === -1) {
      delete st._v18OrigLeaderKey;
      return false;
    }
    var orig = st.party[idx];
    if (orig && (orig.hp || 0) > 0) {
      if (idx > 0) {
        st.party.splice(idx, 1);
        st.party.unshift(orig);
        if (SL.State && SL.State.markDirty) SL.State.markDirty();
        if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
        if (SL.UI && SL.UI.showToast) SL.UI.showToast("✨ " + orig.name + " が復活し、リーダーに復帰しました！");
      }
      delete st._v18OrigLeaderKey;
      return true;
    }
    return false;
  }

  function setProxyLeader(st, targetIdx) {
    if (!st || !Array.isArray(st.party)) return false;
    if (targetIdx <= 0 || targetIdx >= st.party.length) return false;
    var chosen = st.party[targetIdx];
    if (!chosen || (chosen.hp || 0) <= 0) return false;
    if (!st._v18OrigLeaderKey && st.party[0]) {
      st._v18OrigLeaderKey = unitKey(st.party[0]);
    }
    st.party.splice(targetIdx, 1);
    st.party.unshift(chosen);
    if (SL.State && SL.State.markDirty) SL.State.markDirty();
    if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
    if (SL.UI && SL.UI.showToast) SL.UI.showToast("👑 " + chosen.name + " が代理リーダーになりました！");
    return true;
  }

  function closeModal() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function openProxyLeaderModal(st) {
    if (typeof document === "undefined" || !document.body) return false;
    if (document.getElementById(MODAL_ID)) return true;
    if (!st || !Array.isArray(st.party) || st.party.length < 2) return false;
    var aliveChoices = [];
    for (var i = 1; i < st.party.length; i++) {
      if (st.party[i] && (st.party[i].hp || 0) > 0) aliveChoices.push({ idx: i, unit: st.party[i] });
    }
    if (!aliveChoices.length) return false;

    if (!st._v18OrigLeaderKey && st.party[0]) {
      st._v18OrigLeaderKey = unitKey(st.party[0]);
    }
    if (SL.Engine && SL.Engine.clearAllInputs) {
      try { SL.Engine.clearAllInputs(); } catch (_) {}
    }

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483200;background:rgba(2,6,23,0.84);display:flex;align-items:center;justify-content:center;padding:14px;";
    var fallenName = st.party[0] ? st.party[0].name : "リーダー";
    var btns = aliveChoices.map(function (c) {
      return '<button type="button" data-v18-pl="' + c.idx + '" style="width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:1.5px solid #38bdf8;background:#1e293b;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">' +
        '<span>👑 ' + esc(c.unit.name) + '（Lv.' + (c.unit.lv || 1) + '）</span>' +
        '<span style="font-size:12px;color:#86efac;">HP ' + c.unit.hp + '/' + c.unit.maxHp + '</span>' +
      '</button>';
    }).join("");
    ov.innerHTML =
      '<div style="width:min(440px,94vw);background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #facc15;border-radius:16px;padding:16px;color:#f8fafc;box-shadow:0 18px 46px rgba(0,0,0,0.75);">' +
      '  <div style="font-size:16px;font-weight:900;color:#fef08a;margin-bottom:6px;">⚰️ リーダーが倒れました</div>' +
      '  <div style="font-size:13px;line-height:1.6;color:#e2e8f0;margin-bottom:12px;">' +
           esc(fallenName) + ' が復活するまでのあいだ、先頭を歩く<strong>代理リーダー</strong>を選んでください。<br>' +
      '    <span style="font-size:11.5px;color:#94a3b8;">（※復活すると自動で元のリーダーに戻ります）</span></div>' +
      '  <div>' + btns + '</div>' +
      '</div>';
    document.body.appendChild(ov);

    ov.querySelectorAll("[data-v18-pl]").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = parseInt(b.getAttribute("data-v18-pl"), 10);
        setProxyLeader(st, idx);
        closeModal();
      });
    });
    return true;
  }

  function checkLeaderState() {
    try {
      if (!SL.State || !SL.State.get) return;
      var st = SL.State.get();
      if (!st || !Array.isArray(st.party) || st.party.length === 0) return;
      restoreOriginalLeaderIfRevived(st);
      if (SL.Battle && SL.Battle.isActive && SL.Battle.isActive()) return;
      var titleOv = typeof document !== "undefined" ? document.getElementById("title-overlay") : null;
      if (titleOv && !titleOv.classList.contains("hidden")) return;
      if (st.party[0] && (st.party[0].hp || 0) <= 0) {
        var hasAlive = st.party.some(function (u) { return u && (u.hp || 0) > 0; });
        if (hasAlive) openProxyLeaderModal(st);
      }
    } catch (_) {}
  }

  if (typeof setInterval === "function") {
    var iv = setInterval(checkLeaderState, 450);
    if (iv && iv.unref) iv.unref();
  }

  SL.V18PartyCoffin = {
    _ver: 1,
    getCoffinCanvas: getCoffinCanvas,
    getOrderedFieldParty: getOrderedFieldParty,
    restoreOriginalLeaderIfRevived: restoreOriginalLeaderIfRevived,
    setProxyLeader: setProxyLeader,
    openProxyLeaderModal: openProxyLeaderModal,
    checkLeaderState: checkLeaderState,
    isModalOpen: function () { return !!(typeof document !== "undefined" && document.getElementById(MODAL_ID)); }
  };
})();
