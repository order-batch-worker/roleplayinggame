/* Star Lineage Online Multiplayer UI v1.1
 * Responsive overlay UI for PC / Smartphone / Tablet (max 6 players)
 * - Lobby modal (PeerJS default + Firebase RTDB switch, room code, invite URL, QR, share)
 * - Mixed party roster (friends + monsters), reorder (up/down), battle/wagon toggle & 1-tap swap
 * - Monster command controller panel (auto-first, direct pick, cycle button, per-monster override)
 * - Live in-battle HUD bar (turn owner, countdown, 1-tap controller switch, live quiz EXP ratio)
 * - Remote quiz viewer/answer overlay & post-battle EXP ratio result modal
 * - Field quick bar (emotes, warp to leader, summon with confirm/decline/force)
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  function getT() { return MP.Transport || null; }
  function getP() { return MP.Party || null; }
  function getE() { return MP.Exp || null; }
  function getB() { return MP.Battle || null; }
  function getF() { return MP.Field || null; }

  function esc(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function findAttrEl(el, attr) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.getAttribute && cur.getAttribute(attr) !== null) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function byId(id) {
    return global.document && global.document.getElementById
      ? global.document.getElementById(id)
      : null;
  }

  var U = {
    initialized: false,
    modalOpen: false,
    activeTab: "lobby",
    selectedMode: "peer",
    showQr: false,
    showCtrlPicker: false,
    showEmotePop: false,
    showRatioDetail: true,
    swapWagonMpId: null,
    pendingInvite: null,
    busy: false,
    lastError: "",
    expModalData: null,
    quizOverlayEnabled: true,
    quizModalVisible: false,
    summonForce: false,
    summonModalOpen: false,
    warpConfirmTimer: null,
    tickTimer: null,
    gameStateProvider: null,
    onJoinedCallback: null,
    onLeftCallback: null,
    bound: false
  };

  function getGameState() {
    if (typeof U.gameStateProvider === "function") {
      try { return U.gameStateProvider(); } catch (e) { void e; }
    }
    if (SL && typeof SL.getState === "function") {
      try { return SL.getState(); } catch (e) { void e; }
    }
    if (global.state && Array.isArray(global.state.party)) return global.state;
    return null;
  }

  function isInputFocusedInside(container) {
    var doc = global.document;
    if (!doc || !container || !doc.activeElement) return false;
    var a = doc.activeElement;
    var tag = String(a.tagName || "").toUpperCase();
    if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return false;
    var cur = a;
    while (cur) {
      if (cur === container) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  function copyText(text) {
    var s = String(text || "");
    if (!s) return Promise.resolve(false);
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      return global.navigator.clipboard.writeText(s).then(
        function () { return true; },
        function () { return fallbackCopy(s); }
      );
    }
    return Promise.resolve(fallbackCopy(s));
  }

  function fallbackCopy(s) {
    var doc = global.document;
    if (!doc || !doc.createElement || !doc.body) return false;
    try {
      var ta = doc.createElement("textarea");
      ta.value = s;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      var _mpTopCtrl = doc.querySelector(".topbar-controls"); if (_mpTopCtrl && ta && ta.id === "sl-mp-fab") { ta.classList.add("in-topbar"); _mpTopCtrl.appendChild(ta); } else { doc.body.appendChild(ta); }
      if (ta.select) ta.select();
      var ok = doc.execCommand ? doc.execCommand("copy") : false;
      ta.parentNode.removeChild(ta);
      return !!ok;
    } catch (_) { return false; }
  }

  function injectStyles() {
    var doc = global.document;
    if (!doc || !doc.createElement || byId("sl-mp-ui-style")) return;
    var st = doc.createElement("style");
    st.id = "sl-mp-ui-style";
    st.textContent = [
      "body.mp-party-5 .battle-party-row,body.mp-party-6 .battle-party-row{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;}",
      "@media (max-width:640px){body.mp-party-5 .battle-party-row,body.mp-party-6 .battle-party-row{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}",
      "body.device-phone.mp-party-5 .battle-party-row,body.device-phone.mp-party-6 .battle-party-row{grid-template-columns:repeat(2,minmax(0,1fr))!important;}",
      "#sl-mp-fab{position:fixed;top:52px;right:8px;z-index:9420;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1.5px solid rgba(148,163,184,.55);background:rgba(15,23,42,.92);color:#f8fafc;font:700 11.5px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4);transition:.15s;}#sl-mp-fab.in-topbar{position:static!important;top:auto!important;right:auto!important;box-shadow:none!important;padding:4px 8px!important;font-size:11px!important;border-radius:7px!important;}",
      "#sl-mp-fab.is-online{border-color:#22c55e;background:rgba(6,78,59,.94);color:#ecfdf5;}",
      "#sl-mp-fab.is-warn{border-color:#f59e0b;background:rgba(120,53,15,.94);color:#fef3c7;}",
      "#sl-mp-fab.has-invite{border-color:#38bdf8;box-shadow:0 0 0 3px rgba(56,189,248,.35),0 4px 14px rgba(0,0,0,.45);}",
      "#sl-mp-fab .dot{width:8px;height:8px;border-radius:50%;background:#94a3b8;flex:none;}",
      "#sl-mp-fab.is-online .dot{background:#4ade80;box-shadow:0 0 8px #4ade80;}",
      "#sl-mp-fab.is-warn .dot{background:#fbbf24;}",
      "#sl-mp-field-bar{position:fixed;top:44px;right:8px;z-index:9410;display:none;align-items:center;gap:4px;padding:4px;border-radius:12px;background:rgba(15,23,42,.86);border:1px solid rgba(148,163,184,.45);box-shadow:0 4px 12px rgba(0,0,0,.35);}",
      "#sl-mp-field-bar.open{display:flex;flex-wrap:wrap;justify-content:flex-end;max-width:260px;}",
      ".sl-mp-mini-btn{padding:5px 8px;border-radius:8px;border:1px solid rgba(148,163,184,.45);background:rgba(30,41,59,.95);color:#f1f5f9;font:700 11px/1.1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}",
      ".sl-mp-mini-btn:active{transform:scale(.96);}",
      ".sl-mp-mini-btn.accent{background:#0284c7;border-color:#38bdf8;color:#fff;}",
      ".sl-mp-mini-btn.gold{background:#a16207;border-color:#fde047;color:#fef9c3;}",
      ".sl-mp-mini-btn.danger{background:#991b1b;border-color:#f87171;color:#fee2e2;}",
      "#sl-mp-emote-pop{position:fixed;top:82px;right:8px;z-index:9450;display:none;flex-direction:column;gap:5px;width:210px;padding:8px;border-radius:12px;background:rgba(15,23,42,.96);border:1px solid #38bdf8;box-shadow:0 8px 24px rgba(0,0,0,.5);}",
      "#sl-mp-emote-pop.open{display:flex;}",
      ".sl-mp-emote-grid{display:flex;flex-wrap:wrap;gap:4px;}",
      "#sl-mp-battle-bar{position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:9415;display:none;flex-direction:column;gap:4px;width:min(96vw,680px);padding:6px 10px;border-radius:12px;background:rgba(15,23,42,.92);border:2px solid rgba(56,189,248,.65);color:#f8fafc;font:600 12px/1.25 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);backdrop-filter:blur(6px);}",
      "#sl-mp-battle-bar.open{display:flex;}",
      "#sl-mp-battle-bar.my-turn{border-color:#fde047;background:linear-gradient(180deg,rgba(66,32,6,.95),rgba(15,23,42,.94));}",
      ".sl-mp-bbar-top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}",
      ".sl-mp-bbar-turn{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:700;}",
      ".sl-mp-bbar-acts{display:flex;align-items:center;gap:4px;flex-wrap:wrap;}",
      ".sl-mp-bbar-ratios{display:flex;flex-wrap:wrap;gap:4px;font-size:11px;padding-top:3px;border-top:1px solid rgba(148,163,184,.25);}",
      ".sl-mp-rchip{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border-radius:6px;background:rgba(30,41,59,.9);border:1px solid rgba(148,163,184,.3);color:#e2e8f0;}",
      ".sl-mp-rchip.mon{border-color:rgba(192,132,252,.55);color:#f3e8ff;}",
      ".sl-mp-ctrl-pop{display:flex;flex-wrap:wrap;gap:4px;padding:6px;border-radius:8px;background:rgba(2,6,23,.92);border:1px solid #fde047;margin-top:2px;}",
      ".sl-mp-backdrop{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(2,6,23,.74);backdrop-filter:blur(4px);}",
      ".sl-mp-backdrop.open{display:flex;}",
      ".sl-mp-dialog{width:min(96vw,580px);max-height:90vh;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:#0f172a;border:2px solid #38bdf8;color:#f1f5f9;font:500 13px/1.45 system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.65);}",
      ".sl-mp-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0c4a6e,#1e293b);border-bottom:1px solid rgba(148,163,184,.3);}",
      ".sl-mp-head h3{margin:0;font-size:15px;font-weight:800;display:flex;align-items:center;gap:6px;}",
      ".sl-mp-close{width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.5);color:#fff;font-size:16px;font-weight:700;cursor:pointer;}",
      ".sl-mp-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:6px 10px;background:#020617;border-bottom:1px solid rgba(148,163,184,.25);}",
      ".sl-mp-tab{padding:7px 4px;border-radius:8px;border:1px solid transparent;background:transparent;color:#94a3b8;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}",
      ".sl-mp-tab.active{background:#0284c7;color:#fff;border-color:#7dd3fc;}",
      ".sl-mp-body{padding:12px 14px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch;}",
      ".sl-mp-card{padding:10px 12px;border-radius:12px;background:rgba(30,41,59,.78);border:1px solid rgba(148,163,184,.3);display:flex;flex-direction:column;gap:8px;}",
      ".sl-mp-card.highlight{border-color:#fde047;background:rgba(66,32,6,.32);}",
      ".sl-mp-card.info{border-color:#38bdf8;background:rgba(12,74,110,.32);}",
      ".sl-mp-title{font-size:12px;font-weight:800;color:#7dd3fc;display:flex;align-items:center;justify-content:space-between;gap:6px;}",
      ".sl-mp-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}",
      ".sl-mp-row.between{justify-content:space-between;}",
      ".sl-mp-input,.sl-mp-select,.sl-mp-textarea{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,.45);background:#020617;color:#f8fafc;font:600 13px/1.3 system-ui,sans-serif;}",
      ".sl-mp-textarea{min-height:66px;font-family:ui-monospace,monospace;font-size:11px;}",
      ".sl-mp-btn{padding:8px 12px;border-radius:9px;border:1px solid rgba(148,163,184,.45);background:#1e293b;color:#f8fafc;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}",
      ".sl-mp-btn:disabled{opacity:.45;cursor:not-allowed;}",
      ".sl-mp-btn.primary{background:#0284c7;border-color:#38bdf8;color:#fff;}",
      ".sl-mp-btn.success{background:#15803d;border-color:#4ade80;color:#fff;}",
      ".sl-mp-btn.gold{background:#a16207;border-color:#fde047;color:#fef9c3;}",
      ".sl-mp-btn.danger{background:#991b1b;border-color:#f87171;color:#fee2e2;}",
      ".sl-mp-btn.sm{padding:5px 8px;font-size:11px;border-radius:7px;}",
      ".sl-mp-btn.active{background:#0369a1;border-color:#7dd3fc;box-shadow:0 0 0 2px rgba(125,211,252,.35);}",
      ".sl-mp-code-box{font:900 24px/1.2 ui-monospace,monospace;letter-spacing:4px;color:#fde047;padding:8px 14px;border-radius:10px;background:#020617;border:2px dashed #fde047;text-align:center;}",
      ".sl-mp-badge{display:inline-flex;align-items:center;padding:2px 6px;border-radius:6px;font:700 10px/1.2 system-ui,sans-serif;background:#334155;color:#e2e8f0;}",
      ".sl-mp-badge.host{background:#854d0e;color:#fef08a;}",
      ".sl-mp-badge.human{background:#0369a1;color:#e0f2fe;}",
      ".sl-mp-badge.mon{background:#6b21a8;color:#f3e8ff;}",
      ".sl-mp-badge.on{background:#166534;color:#bbf7d0;}",
      ".sl-mp-badge.away{background:#78350f;color:#fde68a;}",
      ".sl-mp-badge.ctrl{background:#a16207;color:#fef9c3;border:1px solid #fde047;}",
      ".sl-mp-unit{display:flex;flex-direction:column;gap:5px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,.85);border:1px solid rgba(148,163,184,.3);}",
      ".sl-mp-unit.swap-target{border:2px dashed #fde047;background:rgba(113,63,18,.3);}",
      ".sl-mp-unit.swap-picked{border:2px solid #38bdf8;background:rgba(12,74,110,.35);}",
      ".sl-mp-unit-top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}",
      ".sl-mp-muted{color:#94a3b8;font-size:11px;}",
      ".sl-mp-err{padding:7px 10px;border-radius:8px;background:rgba(127,29,29,.65);border:1px solid #f87171;color:#fecaca;font-size:12px;font-weight:700;}",
      ".sl-mp-qr{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;background:#fff;border-radius:10px;color:#0f172a;margin:0 auto;}",
      ".sl-mp-qr img{width:168px;height:168px;display:block;}",
      ".sl-mp-bar-bg{width:100%;height:7px;border-radius:999px;background:#020617;overflow:hidden;border:1px solid rgba(148,163,184,.25);}",
      ".sl-mp-bar-fill{height:100%;background:linear-gradient(90deg,#38bdf8,#22c55e);}",
      ".sl-mp-bar-fill.mon{background:linear-gradient(90deg,#c084fc,#f472b6);}",
      ".sl-mp-exp-row{display:flex;flex-direction:column;gap:3px;padding:7px 9px;border-radius:9px;background:rgba(15,23,42,.85);border:1px solid rgba(148,163,184,.25);}",
      ".sl-mp-quiz-choice{width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:2px solid rgba(148,163,184,.45);background:#1e293b;color:#f8fafc;font:700 13px/1.35 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}",
      ".sl-mp-quiz-choice:hover:not(:disabled){border-color:#38bdf8;background:#0c4a6e;}",
      ".sl-mp-quiz-choice:disabled{opacity:.72;cursor:default;}",
      "#sl-mp-toast-wrap{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:9800;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(92vw,420px);}",
      ".sl-mp-toast{padding:8px 14px;border-radius:999px;background:rgba(15,23,42,.95);border:1px solid #38bdf8;color:#f8fafc;font:700 12px/1.3 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.45);text-align:center;}",
      ".sl-mp-toast.ok{border-color:#4ade80;color:#dcfce7;}",
      ".sl-mp-toast.warn{border-color:#fbbf24;color:#fef3c7;}",
      ".sl-mp-toast.err{border-color:#f87171;color:#fee2e2;}",
      ".sl-mp-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;}",
      ".sl-mp-seg3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;}",
      ".sl-mp-chk{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:9px;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.35);cursor:pointer;font:700 12px/1.35 system-ui,sans-serif;}",
      ".sl-mp-chk.is-force{border-color:#f87171;background:rgba(127,29,29,.42);color:#fecaca;}",
      ".sl-mp-chk input{width:17px;height:17px;accent-color:#ef4444;flex:none;}",
      ".sl-mp-reply-list{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px;}"
    ].join("\n");
    (doc.head || doc.documentElement || doc.body).appendChild(st);
  }

  function _el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === "className") node.className = v;
        else if (k === "style") node.style.cssText = v;
        else if (k === "value") node.value = String(v);
        else if (k === "checked") node.checked = !!v;
        else if (k === "disabled") node.disabled = !!v;
        else if (k === "selected") node.selected = !!v;
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) {
        for (var i = 0; i < c.length; i++) add(c[i]);
      } else if (typeof c === "string" || typeof c === "number") {
        node.appendChild(document.createTextNode(String(c)));
      } else if (c.nodeType) {
        node.appendChild(c);
      }
    }
    add(children);
    return node;
  }
  function _setContent(el, children) {
    el.textContent = "";
    function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) {
        for (var i = 0; i < c.length; i++) add(c[i]);
      } else if (typeof c === "string" || typeof c === "number") {
        el.appendChild(document.createTextNode(String(c)));
      } else if (c.nodeType) {
        el.appendChild(c);
      }
    }
    add(children);
    return el;
  }

  function ensureDom() {
    var doc = global.document;
    if (!doc || !doc.body || !doc.createElement) return false;
    injectStyles();

    if (!byId("sl-mp-fab")) {
      var fab = doc.createElement("button");
      fab.id = "sl-mp-fab";
      fab.type = "button";
      fab.setAttribute("data-mp-act", "toggle_modal");
      doc.body.appendChild(fab);
    }
    if (!byId("sl-mp-field-bar")) {
      var fb = doc.createElement("div");
      fb.id = "sl-mp-field-bar";
      doc.body.appendChild(fb);
    }
    if (!byId("sl-mp-emote-pop")) {
      var ep = doc.createElement("div");
      ep.id = "sl-mp-emote-pop";
      doc.body.appendChild(ep);
    }
    if (!byId("sl-mp-battle-bar")) {
      var bb = doc.createElement("div");
      bb.id = "sl-mp-battle-bar";
      doc.body.appendChild(bb);
    }
    if (!byId("sl-mp-modal")) {
      var md = doc.createElement("div");
      md.id = "sl-mp-modal";
      md.className = "sl-mp-backdrop";
      md.setAttribute("data-mp-backdrop", "main");
      _setContent(md, _el("div", { className: "sl-mp-dialog", role: "dialog", "aria-label": "オンラインマルチプレイ" }, [
        _el("div", { className: "sl-mp-head" }, [
          _el("h3", { id: "sl-mp-modal-title" }, "🌐 オンラインマルチプレイ（最大6人）"),
          _el("button", { type: "button", className: "sl-mp-close", "data-mp-act": "close_modal", "aria-label": "閉じる" }, "✕")
        ]),
        _el("div", { className: "sl-mp-tabs", id: "sl-mp-tabs" }),
        _el("div", { className: "sl-mp-body", id: "sl-mp-body" })
      ]));
      doc.body.appendChild(md);
    }
    if (!byId("sl-mp-exp-modal")) {
      var em = doc.createElement("div");
      em.id = "sl-mp-exp-modal";
      em.className = "sl-mp-backdrop";
      em.setAttribute("data-mp-backdrop", "exp");
      _setContent(em, _el("div", { className: "sl-mp-dialog", role: "dialog", "aria-label": "経験値分配結果" }, [
        _el("div", { className: "sl-mp-head" }, [
          _el("h3", null, "🏆 オンライン経験値 分配結果"),
          _el("button", { type: "button", className: "sl-mp-close", "data-mp-act": "close_exp", "aria-label": "閉じる" }, "✕")
        ]),
        _el("div", { className: "sl-mp-body", id: "sl-mp-exp-body" })
      ]));
      doc.body.appendChild(em);
    }
    if (!byId("sl-mp-quiz-modal")) {
      var qm = doc.createElement("div");
      qm.id = "sl-mp-quiz-modal";
      qm.className = "sl-mp-backdrop";
      _setContent(qm, _el("div", { className: "sl-mp-dialog", role: "dialog", "aria-label": "オンラインクイズ" }, [
        _el("div", { className: "sl-mp-head" }, [
          _el("h3", { id: "sl-mp-quiz-title" }, "✨ オンラインクイズ"),
          _el("button", { type: "button", className: "sl-mp-close", "data-mp-act": "hide_quiz", "aria-label": "最小化" }, "－")
        ]),
        _el("div", { className: "sl-mp-body", id: "sl-mp-quiz-body" })
      ]));
      doc.body.appendChild(qm);
    }
    if (!byId("sl-mp-summon-modal")) {
      var sm = doc.createElement("div");
      sm.id = "sl-mp-summon-modal";
      sm.className = "sl-mp-backdrop";
      sm.setAttribute("data-mp-backdrop", "summon");
      _setContent(sm, _el("div", { className: "sl-mp-dialog", role: "dialog", "aria-label": "全員を呼ぶ" }, [
        _el("div", { className: "sl-mp-head" }, [
          _el("h3", null, "📣 全員を自分の位置へ呼ぶ"),
          _el("button", { type: "button", className: "sl-mp-close", "data-mp-act": "close_summon_modal", "aria-label": "閉じる" }, "✕")
        ]),
        _el("div", { className: "sl-mp-body", id: "sl-mp-summon-body" })
      ]));
      doc.body.appendChild(sm);
    }
    if (!byId("sl-mp-warp-modal")) {
      var wm = doc.createElement("div");
      wm.id = "sl-mp-warp-modal";
      wm.className = "sl-mp-backdrop";
      _setContent(wm, _el("div", { className: "sl-mp-dialog", role: "dialog", "aria-label": "移動の確認" }, [
        _el("div", { className: "sl-mp-head" }, [
          _el("h3", { id: "sl-mp-warp-title" }, "🧭 移動の確認"),
          _el("button", { type: "button", className: "sl-mp-close", "data-mp-act": "warp_decline", "aria-label": "拒否して閉じる" }, "✕")
        ]),
        _el("div", { className: "sl-mp-body", id: "sl-mp-warp-body" })
      ]));
      doc.body.appendChild(wm);
    }
    if (!byId("sl-mp-toast-wrap")) {
      var tw = doc.createElement("div");
      tw.id = "sl-mp-toast-wrap";
      doc.body.appendChild(tw);
    }
    return true;
  }

  function showToast(msg, kind, ms) {
    if (!msg) return;
    if (!ensureDom()) return;
    var wrap = byId("sl-mp-toast-wrap");
    if (!wrap) return;
    var el = global.document.createElement("div");
    el.className = "sl-mp-toast " + (kind || "info");
    el.textContent = String(msg);
    wrap.appendChild(el);
    while (wrap.childNodes.length > 3) {
      wrap.removeChild(wrap.firstChild);
    }
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, Math.max(1200, Number(ms || 3000)));
  }

  function updatePartyGridClass() {
    var doc = global.document;
    if (!doc || !doc.body || !doc.body.classList) return;
    var T = getT();
    var P = getP();
    var online = !!(T && T.isOnline && T.isOnline());
    var len = (online && P && P.getParty) ? P.getParty().length : 0;
    doc.body.classList.toggle("mp-online", online);
    doc.body.classList.toggle("mp-party-5", len === 5);
    doc.body.classList.toggle("mp-party-6", len >= 6);
  }

  function renderFab() {
    var fab = byId("sl-mp-fab");
    if (!fab) return;
    var T = getT();
    var ts = T ? T.getState() : { status: "idle", peers: [] };
    var cls = "";
    var label = "オンライン";
    if (ts.status === "connected") {
      cls = "is-online";
      label = String(ts.roomCode || "") + " (" + (ts.peers ? ts.peers.length : 1) + "/" + (T.MAX_PLAYERS || 6) + ")";
    } else if (ts.status === "connecting" || ts.status === "reconnecting") {
      cls = "is-warn";
      label = ts.status === "reconnecting" ? "再接続中..." : "接続中...";
    } else if (U.pendingInvite) {
      cls = "has-invite";
      label = "招待: " + String(U.pendingInvite.roomCode || "");
    }
    fab.className = cls;
    _setContent(fab, [
      _el("span", { className: "dot" }),
      _el("span", null, label)
    ]);
  }

  function renderFieldBar() {
    var fb = byId("sl-mp-field-bar");
    var ep = byId("sl-mp-emote-pop");
    if (!fb) return;
    var T = getT();
    var B = getB();
    var F = getF();
    var show = !!(T && T.isOnline && T.isOnline() && !(B && B.isActive && B.isActive()));
    fb.className = show ? "open" : "";
    if (!show) {
      U.showEmotePop = false;
      if (ep) ep.className = "";
      return;
    }
    var canSummon = (F && F.canLocalSummon) ? !!F.canLocalSummon() : !!(T && T.isHost && T.isHost());
    var localCid = (T && T.getState) ? T.getState().clientId : "";
    var leaderCid = (F && F.getLeaderClientId) ? F.getLeaderClientId() : "";
    var isLeader = !!(localCid && leaderCid && localCid === leaderCid);
    _setContent(fb, [
      _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "open_party" }, "👥 編成"),
      _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "toggle_emote" }, "💬 合図"),
      canSummon ? _el("button", { type: "button", className: "sl-mp-mini-btn accent", "data-mp-act": "open_summon_modal" }, "📣 集合") : null,
      !isLeader ? _el("button", { type: "button", className: "sl-mp-mini-btn accent", "data-mp-act": "warp_leader" }, "🧭 合流") : null
    ]);

    if (ep) {
      ep.className = U.showEmotePop ? "open" : "";
      if (U.showEmotePop && !isInputFocusedInside(ep)) {
        var ems = (F && F.QUICK_EMOTES) || ["よろしく！", "ここ来て！", "ナイス！"];
        var chips = ems.map(function (t) {
          return _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "send_emote", "data-text": t }, t);
        });
        _setContent(ep, [
          _el("div", { className: "sl-mp-title" }, [
            _el("span", null, "吹き出しスタンプ"),
            _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "toggle_emote" }, "✕")
          ]),
          _el("div", { className: "sl-mp-emote-grid" }, chips),
          _el("div", { className: "sl-mp-row" }, [
            _el("input", { id: "sl-mp-emote-input", className: "sl-mp-input", maxlength: "24", placeholder: "ひとこと送信...", style: "padding:5px 8px;font-size:11px;flex:1;" }),
            _el("button", { type: "button", className: "sl-mp-mini-btn accent", "data-mp-act": "send_emote_custom" }, "送信")
          ])
        ]);
      }
    }
  }

  function renderBattleBar() {
    var bb = byId("sl-mp-battle-bar");
    if (!bb) return;
    var T = getT();
    var B = getB();
    var P = getP();
    var E = getE();
    var online = !!(T && T.isOnline && T.isOnline());
    var active = !!(B && B.isActive && B.isActive());
    if (!online || !active) {
      bb.className = "";
      bb.textContent = "";
      U.showCtrlPicker = false;
      stopTick();
      return;
    }
    startTick();
    var info = B.getTurnInfo();
    var bs = B.getState();
    var myTurn = !!info.canLocalAct;
    bb.className = "open" + (myTurn ? " my-turn" : "");

    var actorNodes = info.actingName
      ? [
          info.isMonsterTurn ? _el("span", { className: "sl-mp-badge mon" }, "魔物") : _el("span", { className: "sl-mp-badge human" }, "人"),
          " " + String(info.actingName) + "の番"
        ]
      : [info.phase === "enemy" ? "敵のターン" : "進行中"];
    var ctrlNodes = info.controllerName
      ? (myTurn ? [_el("span", { className: "sl-mp-badge ctrl" }, "★ あなたの操作")] : ["操作: ", _el("b", null, info.controllerName)])
      : [];
    var timerNode = info.remainingSec > 0
      ? _el("span", { id: "sl-mp-bat-timer", className: "sl-mp-badge" }, String(info.remainingSec) + "s")
      : _el("span", { id: "sl-mp-bat-timer" });
    var hasQuiz = !!(bs.activeQuiz && info.phase === "quiz");

    var ctrlSum = P && P.getControllerSummary ? P.getControllerSummary() : null;
    var pickerNode = null;
    if (U.showCtrlPicker && ctrlSum) {
      var pBtns = [
        _el("span", { className: "sl-mp-muted", style: "width:100%;" }, "魔物の攻撃操作担当を選択（即時切替）："),
        _el("button", { type: "button", className: "sl-mp-mini-btn" + (ctrlSum.mode === "auto_first" ? " gold" : ""), "data-mp-act": "ctrl_auto" }, "先頭自動(" + (ctrlSum.firstInOrderName || "-") + ")")
      ];
      for (var i = 0; i < ctrlSum.candidates.length; i++) {
        var c = ctrlSum.candidates[i];
        var isCur = ctrlSum.mode === "manual" && ctrlSum.assignedClientId === c.clientId;
        pBtns.push(_el("button", { type: "button", className: "sl-mp-mini-btn" + (isCur ? " gold" : ""), "data-mp-act": "ctrl_set", "data-cid": c.clientId }, String(c.name || "") + (c.status !== "online" ? "💤" : "")));
      }
      pickerNode = _el("div", { className: "sl-mp-ctrl-pop" }, pBtns);
    }

    var ratioNode = null;
    if (U.showRatioDetail && E && E.getProgressList) {
      var prog = E.getProgressList();
      if (prog && prog.items && prog.items.length) {
        var rChips = prog.items.map(function (it) {
          var cls = "sl-mp-rchip" + (it.kind === "monster" ? " mon" : "");
          return _el("span", { className: cls }, [
            (it.kind === "monster" ? "🐾" : "") + String(it.name || "") + ":",
            _el("b", null, String(it.correct)),
            "(" + String(it.estimatedPercent) + "%)"
          ]);
        });
        ratioNode = _el("div", { className: "sl-mp-bbar-ratios" }, [
          _el("span", { className: "sl-mp-muted" }, "EXP比(計" + String(prog.totalCorrect) + "問):"),
          rChips
        ]);
      }
    }

    _setContent(bb, [
      _el("div", { className: "sl-mp-bbar-top" }, [
        _el("div", { className: "sl-mp-bbar-turn" }, [
          _el("span", null, "R" + String(info.round)),
          actorNodes,
          " ",
          ctrlNodes,
          " ",
          timerNode,
          info.isTakeover ? _el("span", { className: "sl-mp-badge away" }, "代行中") : null
        ]),
        _el("div", { className: "sl-mp-bbar-acts" }, [
          (hasQuiz && !U.quizModalVisible && T.isGuest && T.isGuest()) ? _el("button", { type: "button", className: "sl-mp-mini-btn gold", "data-mp-act": "show_quiz" }, "❓クイズ") : null,
          _el("button", { type: "button", className: "sl-mp-mini-btn gold", "data-mp-act": "toggle_ctrl_picker", title: "仲間モンスターの攻撃操作プレイヤーを変更" }, "🎮 魔物担当:" + ((ctrlSum && ctrlSum.effectiveName) || "-")),
          _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "open_party" }, "↕ 並び"),
          _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mp-act": "toggle_ratio" }, U.showRatioDetail ? "比▲" : "比▼"),
          (info.isLocalHost && !myTurn && (info.phase === "command" || info.phase === "quiz")) ? _el("button", { type: "button", className: "sl-mp-mini-btn danger", "data-mp-act": "host_takeover" }, "⚡代行") : null
        ])
      ]),
      pickerNode,
      ratioNode
    ]);
  }

  function renderTabs() {
    var tabsEl = byId("sl-mp-tabs");
    if (!tabsEl) return;
    var list = [
      { id: "lobby", label: "🔗 ロビー" },
      { id: "party", label: "👥 編成・魔物担当" },
      { id: "field", label: "🗺 探索・設定" }
    ];
    _setContent(tabsEl, list.map(function (t) {
      return _el("button", { type: "button", className: "sl-mp-tab" + (U.activeTab === t.id ? " active" : ""), "data-mp-act": "tab", "data-tab": t.id }, t.label);
    }));
  }

  function renderLobbyTab() {
    var T = getT();
    if (!T) return [_el("div", { className: "sl-mp-err" }, "通信モジュールが読み込まれていません。")];
    var st = T.getState();
    var errNode = U.lastError ? _el("div", { className: "sl-mp-err" }, "⚠ " + String(U.lastError)) : null;

    if (st.status === "connected" || st.status === "reconnecting") {
      var peers = st.peers || [];
      var isHost = st.role === "host";
      var peerRows = peers.map(function (p) {
        var me = p.clientId === st.clientId;
        var stBadge = p.status === "online"
          ? _el("span", { className: "sl-mp-badge on" }, "オンライン")
          : _el("span", { className: "sl-mp-badge away" }, p.status === "away" ? "離席/スリープ" : "オフライン");
        return _el("div", { className: "sl-mp-row between", style: "padding:5px 0;border-bottom:1px solid rgba(148,163,184,.18);" }, [
          _el("div", { className: "sl-mp-row" }, [
            p.role === "host" ? _el("span", { className: "sl-mp-badge host" }, "ホスト") : _el("span", { className: "sl-mp-badge" }, "参加"),
            _el("b", null, String(p.name || "") + (me ? "（あなた）" : ""))
          ]),
          _el("div", { className: "sl-mp-row" }, [
            stBadge,
            (isHost && !me) ? _el("button", { type: "button", className: "sl-mp-btn sm danger", "data-mp-act": "kick", "data-cid": p.clientId }, "退出") : null
          ])
        ]);
      });

      var qrNode = U.showQr
        ? _el("div", { className: "sl-mp-qr", id: "sl-mp-qr-box", style: "padding:12px;border:2px dashed #38bdf8;border-radius:10px;background:#0f172a;color:#e2e8f0;text-align:center;" }, [
            _el("div", { style: "font-size:12px;font-weight:800;color:#7dd3fc;" }, "🔒 外部QRサーバー送信を停止中（設定・ルーム情報保護）"),
            _el("div", { style: "font-size:22px;font-weight:900;letter-spacing:0.15em;color:#fef08a;margin:6px 0;" }, st.roomCode || ""),
            _el("div", { style: "font-size:11px;font-weight:700;color:#cbd5e1;" }, "「招待URLをコピー」または上のルームコードを共有して参加してください")
          ])
        : null;

      var canShare = !!(global.navigator && typeof global.navigator.share === "function");
      return [
        errNode,
        _el("div", { className: "sl-mp-card info" }, [
          _el("div", { className: "sl-mp-title" }, [
            _el("span", null, "接続中のルーム（" + (st.mode === "firebase" ? "Firebase RTDB" : "PeerJS P2P") + "）"),
            _el("span", { className: "sl-mp-badge " + (st.status === "connected" ? "on" : "away") }, st.status === "connected" ? "接続済" : "再接続中")
          ]),
          _el("div", { className: "sl-mp-code-box" }, st.roomCode || ""),
          _el("div", { className: "sl-mp-row" }, [
            _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mp-act": "copy_code" }, "📋 コードコピー"),
            _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mp-act": "copy_url" }, "🔗 招待URLコピー"),
            canShare ? _el("button", { type: "button", className: "sl-mp-btn sm success", "data-mp-act": "share_url" }, "📤 共有") : null,
            _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "toggle_qr" }, U.showQr ? "QRを隠す" : "📱 QR表示")
          ]),
          qrNode,
          _el("div", { className: "sl-mp-muted" }, "別のPC・スマホ・タブレットから同じコードまたは招待URLで参加できます（最大" + String(T.MAX_PLAYERS || 6) + "人）。")
        ]),
        _el("div", { className: "sl-mp-card" }, [
          _el("div", { className: "sl-mp-title" }, [
            _el("span", null, "参加メンバー（" + String(peers.length) + " / " + String(T.MAX_PLAYERS || 6) + "）"),
            _el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mp-act": "tab", "data-tab": "party" }, "編成・魔物担当へ →")
          ]),
          peerRows
        ]),
        _el("div", { className: "sl-mp-row between" }, [
          _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "reconnect" }, "🔄 再接続"),
          _el("button", { type: "button", className: "sl-mp-btn danger", "data-mp-act": "leave" }, isHost ? "ルームを閉じる" : "ルームから退出")
        ])
      ];
    }

    var savedName = st.playerName || T.getSavedPlayerName();
    var savedFb = T.getSavedFirebaseConfig();
    var fbText = savedFb ? JSON.stringify(savedFb) : "";
    var inviteCode = U.pendingInvite ? U.pendingInvite.roomCode : "";
    var inviteBanner = U.pendingInvite
      ? _el("div", { className: "sl-mp-card highlight" }, [
          _el("div", { className: "sl-mp-title" }, [
            _el("span", null, "📩 招待リンクを検出しました"),
            _el("span", { className: "sl-mp-badge" }, U.pendingInvite.mode === "firebase" ? "Firebase" : "PeerJS")
          ]),
          _el("div", null, [
            "ルームコード ",
            _el("b", null, inviteCode),
            " が自動入力されています。名前を確認して「参加する」を押してください。"
          ])
        ])
      : null;

    var fbBox = U.selectedMode === "firebase"
      ? _el("div", { className: "sl-mp-card" }, [
          _el("div", { className: "sl-mp-title" }, [
            _el("span", null, "Firebase RTDB 設定"),
            savedFb ? _el("span", { className: "sl-mp-badge on" }, "保存済") : _el("span", { className: "sl-mp-badge away" }, "未設定")
          ]),
          _el("div", { className: "sl-mp-muted" }, [
            "携帯回線(4G/5G)や制限の厳しいWi-Fi混在時におすすめです。",
            _el("code", null, "databaseURL"),
            "（https://〜.firebasedatabase.app）または設定JSONを貼り付けてください。"
          ]),
          _el("div", { style: "margin:6px 0;padding:7px 9px;border-radius:8px;background:rgba(245,158,11,.15);border:1px solid #f59e0b;color:#fde68a;font-size:11.5px;font-weight:700;" }, "⚠️ セキュリティ注意：Firebase を「テストモード（誰でも読み書き可能）」のまま公開しないでください。必ず Firebase Security Rules でアクセス制限を設定してください。"),
          _el("div", { style: "margin:4px 0 0;font-size:11px;color:#94a3b8;" }, "ℹ️ P2P通信（PeerJS）では接続の仕組み上、同じルームの相手に通信経路情報（IPアドレス等）が通知されます。信頼できる相手とだけルームコードを共有してください。"),
          _el("textarea", { id: "sl-mp-fb-input", className: "sl-mp-textarea", placeholder: "https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app", value: fbText }),
          _el("div", { className: "sl-mp-row" }, [
            _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mp-act": "save_fb" }, "設定を保存"),
            savedFb ? _el("button", { type: "button", className: "sl-mp-btn sm danger", "data-mp-act": "clear_fb" }, "削除") : null
          ])
        ])
      : null;

    return [
      errNode,
      inviteBanner,
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "あなたの名前（最大12文字）")]),
        _el("input", { id: "sl-mp-name-input", className: "sl-mp-input", maxlength: "12", value: savedName || "", placeholder: "ゆうしゃ" }),
        _el("div", { className: "sl-mp-title", style: "margin-top:4px;" }, [_el("span", null, "通信方式")]),
        _el("div", { className: "sl-mp-seg" }, [
          _el("button", { type: "button", className: "sl-mp-btn" + (U.selectedMode === "peer" ? " active" : ""), "data-mp-act": "set_mode", "data-mode": "peer" }, "PeerJS（標準・設定不要）"),
          _el("button", { type: "button", className: "sl-mp-btn" + (U.selectedMode === "firebase" ? " active" : ""), "data-mp-act": "set_mode", "data-mode": "firebase" }, "Firebase（安定・要設定）")
        ]),
        _el("div", { className: "sl-mp-muted" }, U.selectedMode === "peer"
          ? "GitHub Pages公開後すぐ使えます。繋がりにくい回線同士の場合はFirebaseへ切り替えてください。"
          : "招待URLに設定を自動添付できるため、友達はリンクを開くだけで同じFirebaseルームに参加できます。")
      ]),
      fbBox,
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "① ルームを作る（ホスト）")]),
        _el("div", { className: "sl-mp-muted" }, "あなたが進行役となり、最大5人の友達（計6人）を招待します。"),
        _el("button", { type: "button", className: "sl-mp-btn success", "data-mp-act": "create_room", disabled: !!U.busy }, U.busy ? "接続中..." : "🏠 新しいルームを作成")
      ]),
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "② 友達のルームに入る（ゲスト）")]),
        _el("div", { className: "sl-mp-row" }, [
          _el("input", { id: "sl-mp-code-input", className: "sl-mp-input", maxlength: "10", value: inviteCode || "", placeholder: "6文字コード（例: K7M4PX）", style: "flex:1;text-transform:uppercase;letter-spacing:2px;" }),
          _el("button", { type: "button", className: "sl-mp-btn primary", "data-mp-act": "join_room", disabled: !!U.busy }, "🚪 参加する")
        ])
      ])
    ];
  }

  function renderPartyTab() {
    var P = getP();
    var T = getT();
    var E = getE();
    if (!P) return [_el("div", { className: "sl-mp-err" }, "パーティ管理モジュールが読み込まれていません。")];
    var snap = P.getSnapshot();
    var party = snap.party || [];
    var wagon = snap.wagon || [];
    var ctrl = P.getControllerSummary();
    var online = !!(T && T.isOnline && T.isOnline());
    var isHost = !online || !!(T && T.isHost && T.isHost());
    var canReorder = isHost || snap.allowGuestReorder;
    var canCtrl = isHost || snap.allowGuestControllerChange;

    if (!party.length && !wagon.length) {
      return [_el("div", { className: "sl-mp-card" }, [_el("div", { className: "sl-mp-muted" }, "まだオンライン編成が初期化されていません。ルームを作成または参加すると、ここに友達と仲間モンスターが表示されます。")])];
    }

    var candBtns = ctrl.candidates.map(function (c) {
      var active = ctrl.mode === "manual" && ctrl.assignedClientId === c.clientId;
      return _el("button", { type: "button", className: "sl-mp-btn sm" + (active ? " gold" : ""), "data-mp-act": "ctrl_set", "data-cid": c.clientId, disabled: !canCtrl },
        String(c.name || "") + (c.isFirstInOrder ? "（先頭）" : "") + (c.status !== "online" ? " 💤" : ""));
    });

    var ctrlCard = _el("div", { className: "sl-mp-card highlight" }, [
      _el("div", { className: "sl-mp-title" }, [
        _el("span", null, "🎮 仲間モンスターの攻撃操作担当"),
        _el("span", { className: "sl-mp-badge ctrl" }, ctrl.mode === "auto_first" ? "先頭自動" : "手動指定")
      ]),
      _el("div", { className: "sl-mp-row between" }, [
        _el("div", null, [
          "現在の担当: ",
          _el("b", { style: "color:#fde047;font-size:14px;" }, ctrl.effectiveName || "未定"),
          ctrl.isFallback ? " " : null,
          ctrl.isFallback ? _el("span", { className: "sl-mp-badge away" }, "離席代行中") : null
        ]),
        _el("div", { className: "sl-mp-row" }, [
          _el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mp-act": "ctrl_cycle", disabled: !canCtrl }, "🔄 次の人へ"),
          _el("button", { type: "button", className: "sl-mp-btn sm" + (ctrl.mode === "auto_first" ? " active" : ""), "data-mp-act": "ctrl_auto", disabled: !canCtrl }, "先頭自動")
        ])
      ]),
      _el("div", { className: "sl-mp-row" }, candBtns),
      _el("div", { className: "sl-mp-muted" }, "基本は並び順の先頭の人間プレイヤーが担当します。ボタンでいつでも別のプレイヤーへ変更できます（戦闘中も即時反映）。")
    ]);

    var swapNotice = U.swapWagonMpId
      ? _el("div", { className: "sl-mp-card info" }, [
          _el("div", { className: "sl-mp-row between" }, [
            _el("span", null, ["⇄ 入れ替える", _el("b", null, "戦闘メンバー"), "を選んでください"]),
            _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "swap_cancel" }, "キャンセル")
          ])
        ])
      : null;

    var partyNodes = party.map(function (u, idx) {
      var isMon = u.kind === "monster";
      var hpPct = Math.round((Math.max(0, u.hp) / Math.max(1, u.maxHp)) * 100);
      var badges = [
        _el("span", { className: "sl-mp-badge" }, "#" + String(idx + 1)),
        isMon ? _el("span", { className: "sl-mp-badge mon" }, "魔物") : _el("span", { className: "sl-mp-badge human" }, "プレイヤー")
      ];
      if (!isMon && u.status !== "online") badges.push(_el("span", { className: "sl-mp-badge away" }, "離席"));
      if (!isMon && ctrl.effectiveClientId === u.ownerId) badges.push(_el("span", { className: "sl-mp-badge ctrl" }, "魔物担当"));

      var perMonNode = null;
      if (isMon && ctrl.candidates.length > 0) {
        var curPer = (ctrl.perMonster && ctrl.perMonster[u.mpId]) || "auto";
        var optNodes = [
          _el("option", { value: "auto", selected: curPer === "auto" }, "全体担当に従う（" + (ctrl.effectiveName || "-") + "）")
        ];
        for (var k = 0; k < ctrl.candidates.length; k++) {
          var cc = ctrl.candidates[k];
          optNodes.push(_el("option", { value: cc.clientId, selected: curPer === cc.clientId }, String(cc.name || "") + " が個別操作"));
        }
        perMonNode = _el("div", { className: "sl-mp-row", style: "font-size:11px;" }, [
          _el("span", { className: "sl-mp-muted" }, "個別操作:"),
          _el("select", { className: "sl-mp-select", style: "width:auto;padding:3px 6px;font-size:11px;", "data-mp-change": "mon_ctrl", "data-id": u.mpId, disabled: !canCtrl }, optNodes)
        ]);
      }

      var actionBtns = U.swapWagonMpId
        ? [_el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mp-act": "swap_confirm", "data-bid": u.mpId }, "⇄ ここに入替")]
        : [
            _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "move_up", "data-id": u.mpId, disabled: !canReorder || idx === 0 }, "↑"),
            _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "move_down", "data-id": u.mpId, disabled: !canReorder || idx === party.length - 1 }, "↓"),
            _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "to_wagon", "data-id": u.mpId, disabled: !canReorder || party.length <= 1 }, "待機へ")
          ];

      return _el("div", { className: "sl-mp-unit" + (U.swapWagonMpId ? " swap-target" : "") }, [
        _el("div", { className: "sl-mp-unit-top" }, [
          _el("div", { className: "sl-mp-row" }, [
            badges,
            _el("b", null, u.name || ""),
            _el("span", { className: "sl-mp-muted" }, "Lv." + String(u.lv) + " HP " + String(u.hp) + "/" + String(u.maxHp) + " (" + String(hpPct) + "%)")
          ]),
          _el("div", { className: "sl-mp-row" }, actionBtns)
        ]),
        (isMon && u.ownerName) ? _el("div", { className: "sl-mp-muted" }, "持ち主: " + String(u.ownerName)) : null,
        perMonNode
      ]);
    });

    var isFull = party.length >= snap.maxBattleSize;
    var wagonNodes = wagon.length === 0
      ? [_el("div", { className: "sl-mp-muted" }, "待機メンバーはいません。")]
      : wagon.map(function (u) {
          var isMon = u.kind === "monster";
          var picked = U.swapWagonMpId === u.mpId;
          var btn = isFull
            ? _el("button", { type: "button", className: "sl-mp-btn sm " + (picked ? "active" : "gold"), "data-mp-act": "swap_pick", "data-wid": u.mpId, disabled: !canReorder }, picked ? "選択中" : "⇄ 入替")
            : _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mp-act": "to_battle", "data-id": u.mpId, disabled: !canReorder }, "戦闘へ ↑");
          return _el("div", { className: "sl-mp-unit" + (picked ? " swap-picked" : "") }, [
            _el("div", { className: "sl-mp-unit-top" }, [
              _el("div", { className: "sl-mp-row" }, [
                isMon ? _el("span", { className: "sl-mp-badge mon" }, "魔物") : _el("span", { className: "sl-mp-badge human" }, "プレイヤー"),
                _el("b", null, u.name || ""),
                _el("span", { className: "sl-mp-muted" }, "Lv." + String(u.lv) + " HP " + String(u.hp) + "/" + String(u.maxHp))
              ]),
              _el("div", { className: "sl-mp-row" }, [btn])
            ])
          ]);
        });

    var attrMode = (E && E.getAttributionMode) ? E.getAttributionMode() : "monster";
    var hostPanel = isHost
      ? _el("div", { className: "sl-mp-card" }, [
          _el("div", { className: "sl-mp-title" }, [_el("span", null, "⚙ 編成・経験値ルール（ホスト）")]),
          _el("div", { className: "sl-mp-row between" }, [
            _el("span", null, "戦闘参加の最大人数"),
            _el("div", { className: "sl-mp-row" }, [4, 5, 6].map(function (n) {
              return _el("button", { type: "button", className: "sl-mp-btn sm" + (snap.maxBattleSize === n ? " active" : ""), "data-mp-act": "set_max_size", "data-n": String(n) }, String(n) + "人");
            }))
          ]),
          _el("div", { className: "sl-mp-row between" }, [
            _el("span", null, "ゲストの並び替え・入替"),
            _el("button", { type: "button", className: "sl-mp-btn sm" + (snap.allowGuestReorder ? " active" : ""), "data-mp-act": "toggle_guest_reorder" }, snap.allowGuestReorder ? "許可 ON" : "ホストのみ")
          ]),
          _el("div", { className: "sl-mp-row between" }, [
            _el("span", null, "ゲストの魔物操作担当変更"),
            _el("button", { type: "button", className: "sl-mp-btn sm" + (snap.allowGuestControllerChange ? " active" : ""), "data-mp-act": "toggle_guest_ctrl" }, snap.allowGuestControllerChange ? "許可 ON" : "ホストのみ")
          ]),
          _el("div", { className: "sl-mp-row between" }, [
            _el("span", null, "魔物攻撃のクイズ正解先"),
            _el("div", { className: "sl-mp-row" }, [
              _el("button", { type: "button", className: "sl-mp-btn sm" + (attrMode === "monster" ? " active" : ""), "data-mp-act": "set_exp_attr", "data-mode": "monster" }, "魔物本体（標準）"),
              _el("button", { type: "button", className: "sl-mp-btn sm" + (attrMode === "controller" ? " active" : ""), "data-mp-act": "set_exp_attr", "data-mode": "controller" }, "操作担当")
            ])
          ])
        ])
      : _el("div", { className: "sl-mp-muted" }, "経験値は戦闘参加メンバーのみへ、クイズ正解数の比率で分配されます（魔物正解先: " + (attrMode === "monster" ? "魔物本体" : "操作担当") + "）。");

    return [
      ctrlCard,
      swapNotice,
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [
          _el("span", null, "⚔ 戦闘参加メンバー（" + String(party.length) + " / " + String(snap.maxBattleSize) + "・経験値対象）"),
          _el("span", { className: "sl-mp-muted" }, "友達＋魔物 混在OK")
        ]),
        partyNodes
      ]),
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "🚌 待機メンバー / 馬車（" + String(wagon.length) + "・経験値 0）")]),
        wagonNodes
      ]),
      hostPanel
    ];
  }

  function renderFieldTab() {
    var T = getT();
    var F = getF();
    var B = getB();
    var online = !!(T && T.isOnline && T.isOnline());
    var isHost = !online || !!(T && T.isHost && T.isHost());
    var canSummon = (F && F.canLocalSummon) ? !!F.canLocalSummon() : isHost;
    var localCid = (T && T.getState) ? T.getState().clientId : "";
    var leaderCid = (F && F.getLeaderClientId) ? F.getLeaderClientId() : "";
    var isLeader = !!(localCid && leaderCid && localCid === leaderCid);
    var fCfg = (F && F.getConfig) ? F.getConfig() : { followMode: "free", guestCanTriggerEncounter: true };
    var bState = (B && B.getState) ? B.getState() : { timeoutEnabled: true };
    var players = (F && F.getAllPlayers) ? F.getAllPlayers() : [];

    var pRows = players.length === 0
      ? [_el("div", { className: "sl-mp-muted" }, "オンライン接続後に友達の位置が表示されます。")]
      : players.map(function (p) {
          var rawBg = (p.color && p.color.body) || "#38bdf8";
          var safeBg = /^#[0-9a-fA-F]{3,8}$/.test(String(rawBg)) ? rawBg : "#38bdf8";
          return _el("div", { className: "sl-mp-row between", style: "padding:5px 0;border-bottom:1px solid rgba(148,163,184,.18);" }, [
            _el("div", { className: "sl-mp-row" }, [
              _el("span", { style: "width:10px;height:10px;border-radius:50%;background:" + safeBg + ";display:inline-block;" }),
              _el("b", null, String(p.name || "") + (p.isLocal ? "（自分）" : "")),
              p.isHost ? _el("span", { className: "sl-mp-badge host" }, "ホスト") : null,
              p.status === "away" ? _el("span", { className: "sl-mp-badge away" }, "💤") : null
            ]),
            _el("div", { className: "sl-mp-row" }, [
              _el("span", { className: "sl-mp-muted" }, String(p.mapId || "-") + " (" + String(Math.round(p.x)) + "," + String(Math.round(p.y)) + ")"),
              (!p.isLocal && online) ? _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "warp_player", "data-cid": p.clientId }, "合流") : null
            ])
          ]);
        });

    var lastSum = (F && F.getLastSummonStatus) ? F.getLastSummonStatus() : null;
    var sumReplyNodes = [];
    if (lastSum && lastSum.replies) {
      var rKeys = Object.keys(lastSum.replies);
      if (rKeys.length > 0) {
        var rBadges = rKeys.map(function (k) {
          var r = lastSum.replies[k];
          var cls = r.status === "accepted" ? "on" : (r.status === "forced" ? "ctrl" : "away");
          var icon = r.status === "accepted" ? "✅" : (r.status === "forced" ? "⚡強制" : "🙅拒否");
          var note = r.reason ? "(" + String(r.reason) + ")" : "";
          return _el("span", { className: "sl-mp-badge " + cls }, String(r.name || "") + ": " + icon + note);
        });
        sumReplyNodes = [
          _el("div", { className: "sl-mp-muted", style: "margin-top:4px;" }, "直近の呼び出し応答（" + (lastSum.force ? "強制" : "確認あり") + "）:"),
          _el("div", { className: "sl-mp-reply-list" }, rBadges)
        ];
      }
    }

    var summonControls = canSummon
      ? [
          _el("label", { className: "sl-mp-chk" + (U.summonForce ? " is-force" : "") }, [
            _el("input", { type: "checkbox", "data-mp-change": "summon_force", checked: !!U.summonForce, disabled: !online }),
            _el("span", null, "強制する（相手は拒否できず即時ワープ）")
          ]),
          _el("div", { className: "sl-mp-row" }, [
            _el("button", { type: "button", className: "sl-mp-btn sm " + (U.summonForce ? "danger" : "primary"), "data-mp-act": "summon_all", disabled: !online },
              U.summonForce ? "⚡ 全員を強制的に呼ぶ" : "📣 全員を呼ぶ（拒否可）"),
            !isLeader ? _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "warp_leader", disabled: !online }, "🧭 リーダーの位置へ合流") : null
          ]),
          sumReplyNodes
        ]
      : [
          _el("div", { className: "sl-mp-row" }, [
            _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mp-act": "warp_leader", disabled: !online }, "🧭 リーダーの位置へ合流")
          ])
        ];

    var ems = (F && F.QUICK_EMOTES) || [];
    var emNodes = ems.map(function (t) {
      return _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "send_emote", "data-text": t, disabled: !online }, t);
    });

    return [
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "🗺 みんなの現在位置")]),
        pRows,
        summonControls
      ]),
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "💬 フィールド合図（吹き出し）")]),
        _el("div", { className: "sl-mp-row" }, emNodes)
      ]),
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "⚙ 探索・戦闘進行設定" + (isHost ? "（ホスト）" : "（閲覧のみ）"))]),
        _el("div", { className: "sl-mp-row between" }, [
          _el("span", null, "移動モード"),
          _el("div", { className: "sl-mp-row" }, [
            _el("button", { type: "button", className: "sl-mp-btn sm" + (fCfg.followMode === "free" ? " active" : ""), "data-mp-act": "set_follow", "data-mode": "free", disabled: !isHost }, "自由探索"),
            _el("button", { type: "button", className: "sl-mp-btn sm" + (fCfg.followMode === "party_lead" ? " active" : ""), "data-mp-act": "set_follow", "data-mode": "party_lead", disabled: !isHost }, "リーダー追従")
          ])
        ]),
        _el("div", { className: "sl-mp-row between" }, [
          _el("span", null, "ゲストの敵遭遇で戦闘開始"),
          _el("button", { type: "button", className: "sl-mp-btn sm" + (fCfg.guestCanTriggerEncounter ? " active" : ""), "data-mp-act": "toggle_guest_enc", disabled: !isHost }, fCfg.guestCanTriggerEncounter ? "ON" : "ホストのみ")
        ]),
        _el("div", { className: "sl-mp-row between" }, [
          _el("span", null, "離席時タイムアウト自動代行"),
          _el("button", { type: "button", className: "sl-mp-btn sm" + (bState.timeoutEnabled ? " active" : ""), "data-mp-act": "toggle_timeout", disabled: !isHost }, bState.timeoutEnabled ? "ON（止まり防止）" : "OFF")
        ])
      ]),
      _el("div", { className: "sl-mp-card" }, [
        _el("div", { className: "sl-mp-title" }, [_el("span", null, "📜 直近の経験値分配")]),
        _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "show_last_exp" }, "前回の分配結果を見る")
      ])
    ];
  }

  function renderModal(force) {
    var md = byId("sl-mp-modal");
    var body = byId("sl-mp-body");
    if (!md || !body) return;
    md.className = "sl-mp-backdrop" + (U.modalOpen ? " open" : "");
    if (!U.modalOpen) return;
    if (!force && isInputFocusedInside(body)) return;
    renderTabs();
    if (U.activeTab === "party") _setContent(body, renderPartyTab());
    else if (U.activeTab === "field") _setContent(body, renderFieldTab());
    else _setContent(body, renderLobbyTab());

    var qrImg = byId("sl-mp-qr-img");
    if (qrImg && !qrImg._mpErrBound) {
      qrImg._mpErrBound = true;
      qrImg.onerror = function () {
        if (qrImg.parentNode) {
          qrImg.parentNode.textContent = "";
          var qrMsg = document.createElement("div");
          qrMsg.style.cssText = "font-size:11px;padding:6px;";
          qrMsg.textContent = "QR画像を取得できませんでした。招待URLをコピーして共有してください。";
          qrImg.parentNode.appendChild(qrMsg);
        }
      };
    }
  }

  function showExpResultModal(res) {
    if (!res) return;
    U.expModalData = res;
    if (!ensureDom()) return;
    var md = byId("sl-mp-exp-modal");
    var body = byId("sl-mp-exp-body");
    if (!md || !body) return;

    var methodLabel = res.method === "equal_fallback"
      ? "クイズ正解 0問のため、戦闘参加メンバーで均等割"
      : (res.method === "ratio"
          ? "クイズ総正解 " + res.totalCorrect + " 問の比率で按分（端数は最大剰余法）"
          : "獲得経験値なし");

    var nameByCid = {};
    var T = getT();
    if (T && T.getPeers) {
      var ps = T.getPeers();
      for (var p = 0; p < ps.length; p++) nameByCid[ps[p].clientId] = ps[p].name;
    }

    var rowNodes = (res.rows || []).map(function (r) {
      var isMon = r.kind === "monster";
      var assistParts = [];
      if (isMon && r.assistedBy) {
        var ak = Object.keys(r.assistedBy);
        for (var j = 0; j < ak.length; j++) {
          assistParts.push((nameByCid[ak[j]] || "操作担当") + ":" + r.assistedBy[ak[j]] + "問");
        }
      }
      var pct = Math.max(0, Math.min(100, Number(r.percent || 0)));
      return _el("div", { className: "sl-mp-exp-row" }, [
        _el("div", { className: "sl-mp-row between" }, [
          _el("div", { className: "sl-mp-row" }, [
            isMon ? _el("span", { className: "sl-mp-badge mon" }, "魔物") : _el("span", { className: "sl-mp-badge human" }, "人"),
            _el("b", null, r.name || ""),
            r.levelUps > 0 ? _el("span", { className: "sl-mp-badge ctrl" }, "★ Lv." + String(r.lvAfter) + " UP!") : null
          ]),
          _el("div", { style: "font-weight:900;color:#4ade80;font-size:14px;" }, "+" + String(r.exp) + " EXP")
        ]),
        _el("div", { className: "sl-mp-bar-bg" }, [_el("div", { className: "sl-mp-bar-fill" + (isMon ? " mon" : ""), style: "width:" + String(pct) + "%;" })]),
        _el("div", { className: "sl-mp-row between sl-mp-muted" }, [
          _el("span", null, [
            "正解 ",
            _el("b", null, String(r.correct)),
            "問" + (r.wrong > 0 ? "（不正解 " + String(r.wrong) + "）" : "") + (assistParts.length ? " / 操作: " + assistParts.join(", ") : "")
          ]),
          _el("span", null, String(pct) + "%")
        ])
      ]);
    });

    var standbyNode = (res.standby && res.standby.length)
      ? _el("div", { className: "sl-mp-card" }, [
          _el("div", { className: "sl-mp-title" }, [_el("span", null, "待機メンバー（戦闘不参加 = 0 EXP）")]),
          _el("div", { className: "sl-mp-muted" }, res.standby.map(function (s) { return String(s.name || "") + " (+0)"; }).join(" / "))
        ])
      : null;

    _setContent(body, [
      _el("div", { className: "sl-mp-card info" }, [
        _el("div", { className: "sl-mp-row between" }, [
          _el("span", null, "総獲得経験値"),
          _el("b", { style: "font-size:20px;color:#fde047;" }, String(res.totalExp) + " EXP")
        ]),
        _el("div", { className: "sl-mp-muted" }, methodLabel)
      ]),
      rowNodes,
      standbyNode,
      _el("button", { type: "button", className: "sl-mp-btn primary", "data-mp-act": "close_exp" }, "OK（とじる）")
    ]);

    md.className = "sl-mp-backdrop open";
  }

  function closeExpResultModal() {
    var md = byId("sl-mp-exp-modal");
    if (md) md.className = "sl-mp-backdrop";
  }

  function stopWarpConfirmTimer() {
    if (U.warpConfirmTimer) {
      clearInterval(U.warpConfirmTimer);
      U.warpConfirmTimer = null;
    }
  }

  function closeWarpConfirmModal() {
    stopWarpConfirmTimer();
    var wm = byId("sl-mp-warp-modal");
    if (wm) wm.className = "sl-mp-backdrop";
  }

  function closeSummonModal() {
    U.summonModalOpen = false;
    var sm = byId("sl-mp-summon-modal");
    if (sm) sm.className = "sl-mp-backdrop";
  }

  function renderSummonModal() {
    if (!ensureDom()) return;
    var sm = byId("sl-mp-summon-modal");
    var body = byId("sl-mp-summon-body");
    if (!sm || !body) return;
    if (!U.summonModalOpen) {
      sm.className = "sl-mp-backdrop";
      return;
    }
    var F = getF();
    var loc = (F && F.getLocalPosition) ? F.getLocalPosition() : { mapId: "", x: 0, y: 0 };
    var posLabel = (loc && loc.mapId)
      ? (String(loc.mapId) + " (" + Math.round(loc.x) + ", " + Math.round(loc.y) + ")")
      : "現在地";
    _setContent(body, [
      _el("div", { className: "sl-mp-card info" }, [
        _el("div", { className: "sl-mp-row between" }, [
          _el("span", null, "集合場所"),
          _el("b", null, posLabel)
        ]),
        _el("div", { className: "sl-mp-muted" }, "通常は各プレイヤーの確認画面が開き、相手が「拒否する」を選べます。")
      ]),
      _el("label", { className: "sl-mp-chk" + (U.summonForce ? " is-force" : "") }, [
        _el("input", { type: "checkbox", "data-mp-change": "summon_force", checked: !!U.summonForce }),
        _el("span", null, [_el("b", null, "強制する"), "（全員を拒否不可で今すぐ自分の位置へ移動）"])
      ]),
      _el("div", { className: "sl-mp-seg" }, [
        _el("button", { type: "button", className: "sl-mp-btn", "data-mp-act": "close_summon_modal" }, "キャンセル"),
        _el("button", { type: "button", className: "sl-mp-btn " + (U.summonForce ? "danger" : "primary"), "data-mp-act": "summon_exec" }, U.summonForce ? "⚡ 強制的に全員を呼ぶ" : "📣 全員を呼ぶ")
      ])
    ]);
    sm.className = "sl-mp-backdrop open";
  }

  function openSummonModal() {
    U.summonModalOpen = true;
    U.showEmotePop = false;
    renderFieldBar();
    renderSummonModal();
  }

  function renderWarpConfirmModal(req) {
    if (!req) {
      closeWarpConfirmModal();
      return;
    }
    if (!ensureDom()) return;
    var wm = byId("sl-mp-warp-modal");
    var title = byId("sl-mp-warp-title");
    var body = byId("sl-mp-warp-body");
    if (!wm || !body) return;

    var isLocal = !!req.isLocalPrompt;
    var isToLeader = req.kind === "warp_to_leader";
    var isToPlayer = req.kind === "warp_to_player";
    var roleTag = req.fromIsLeader ? "リーダー" : (req.fromIsHost ? "ホスト" : "メンバー");
    var destLabel = String(req.mapId || "-") + " (" + Math.round(Number(req.x || 0)) + ", " + Math.round(Number(req.y || 0)) + ")";
    var remSec = req.expiresAt ? Math.max(0, Math.ceil((req.expiresAt - Date.now()) / 1000)) : 30;
    var rid = String(req.requestId || "");

    if (title) {
      title.textContent = isLocal
        ? (isToLeader ? "🧭 リーダーへ合流しますか？" : "🧭 友達へ合流しますか？")
        : "📣 集合の呼び出し";
    }

    var headlineNodes = isLocal
      ? (isToLeader
          ? ["リーダー ", _el("b", null, req.fromName || ""), " の位置へ移動しますか？"]
          : (isToPlayer
              ? [_el("b", null, req.fromName || ""), " の位置へ移動しますか？"]
              : ["指定の位置へ移動しますか？"]))
      : [roleTag + " ", _el("b", null, req.fromName || ""), " が全員を呼んでいます。移動しますか？"];

    var quickDeclineNode = !isLocal
      ? _el("div", { className: "sl-mp-row", style: "justify-content:center;" }, [
          _el("span", { className: "sl-mp-muted" }, "理由を添えて拒否:"),
          ["あとで行く", "探索中", "買い物中"].map(function (r) {
            return _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "warp_decline", "data-rid": rid, "data-reason": r }, r);
          })
        ])
      : null;

    _setContent(body, [
      _el("div", { className: "sl-mp-card highlight" }, [
        _el("div", { style: "font-size:14px;line-height:1.5;" }, headlineNodes),
        _el("div", { className: "sl-mp-row between sl-mp-muted" }, [
          _el("span", null, ["移動先: ", _el("b", { style: "color:#f8fafc;" }, destLabel)]),
          _el("span", { id: "sl-mp-warp-timer", className: "sl-mp-badge" }, "残り " + String(remSec) + "秒")
        ])
      ]),
      _el("div", { className: "sl-mp-seg" }, [
        _el("button", { type: "button", className: "sl-mp-btn danger", "data-mp-act": "warp_decline", "data-rid": rid }, isLocal ? "🙅 拒否（やめる）" : "🙅 拒否する"),
        _el("button", { type: "button", className: "sl-mp-btn success", "data-mp-act": "warp_accept", "data-rid": rid }, "✅ 移動する")
      ]),
      quickDeclineNode
    ]);

    wm.className = "sl-mp-backdrop open";
    stopWarpConfirmTimer();
    U.warpConfirmTimer = setInterval(function () {
      var F = getF();
      var cur = (F && F.getPendingWarp) ? F.getPendingWarp() : null;
      if (!cur || (req.requestId && cur.requestId !== req.requestId)) {
        closeWarpConfirmModal();
        return;
      }
      var left = cur.expiresAt ? Math.max(0, Math.ceil((cur.expiresAt - Date.now()) / 1000)) : 0;
      var tel = byId("sl-mp-warp-timer");
      if (tel) {
        tel.textContent = "残り " + left + "秒";
        tel.className = "sl-mp-badge" + (left <= 10 ? " away" : "");
      }
      if (left <= 0) {
        if (F && F.declinePendingWarp) F.declinePendingWarp(cur.requestId, "時間切れ");
        closeWarpConfirmModal();
        showToast("移動の確認が時間切れになりました", "warn");
      }
    }, 500);
  }

  function renderQuizOverlay(quiz, result) {
    if (!U.quizOverlayEnabled || !ensureDom()) return;
    var qm = byId("sl-mp-quiz-modal");
    var title = byId("sl-mp-quiz-title");
    var body = byId("sl-mp-quiz-body");
    if (!qm || !body) return;

    var B = getB();
    var canAct = !!(B && B.canLocalAct && B.canLocalAct());

    if (result) {
      title.textContent = result.correct ? "⭕ 正解！" : "❌ ざんねん…";
      var creditNote = result.isMonsterTurn
        ? String(result.actingName || "") + " の正解数に加算（操作: " + String(result.answeredByName || "") + "）"
        : String(result.answeredByName || "") + " の正解数に加算";
      _setContent(body, _el("div", { className: "sl-mp-card" + (result.correct ? " info" : "") }, [
        _el("div", { style: "font-size:15px;font-weight:800;color:" + (result.correct ? "#4ade80" : "#f87171") + ";" },
          result.correct ? "⭕ 正解！ " + creditNote : "❌ 不正解（" + String(result.answeredByName || "") + "）"),
        result.explanation ? _el("div", { style: "margin-top:4px;" }, result.explanation) : null
      ]));
      U.quizModalVisible = true;
      qm.className = "sl-mp-backdrop open";
      setTimeout(function () {
        var cur = B && B.getActiveQuiz ? B.getActiveQuiz() : null;
        if (!cur) hideQuizOverlay();
      }, 2200);
      return;
    }

    if (!quiz) {
      hideQuizOverlay();
      return;
    }

    var isMon = !!quiz.isMonsterTurn;
    title.textContent = canAct ? "✨ あなたのクイズ！" : "👀 クイズ観戦中（担当: " + quiz.controllerName + "）";
    var choiceBtns = (quiz.choices || []).map(function (c, i) {
      return _el("button", { type: "button", className: "sl-mp-quiz-choice", "data-mp-act": "quiz_answer", "data-idx": String(i), disabled: !canAct }, String(i + 1) + ". " + String(c || ""));
    });

    _setContent(body, [
      _el("div", { className: "sl-mp-row between" }, [
        _el("div", { className: "sl-mp-row" }, [
          quiz.subject ? _el("span", { className: "sl-mp-badge human" }, quiz.subject) : null,
          quiz.tier ? _el("span", { className: "sl-mp-badge" }, quiz.tier) : null,
          quiz.grade ? _el("span", { className: "sl-mp-badge" }, quiz.grade) : null
        ]),
        _el("span", { className: "sl-mp-badge " + (isMon ? "mon" : "human") },
          isMon ? "🐾 " + String(quiz.actingName || "") + "（担当:" + String(quiz.controllerName || "") + "）" : String(quiz.actingName || ""))
      ]),
      quiz.unitLabel ? _el("div", { className: "sl-mp-muted" }, quiz.unitLabel) : null,
      _el("div", { className: "sl-mp-card", style: "font-size:15px;font-weight:700;line-height:1.6;" }, quiz.question || ""),
      _el("div", { style: "display:flex;flex-direction:column;gap:6px;" }, choiceBtns),
      _el("div", { className: "sl-mp-row between" }, [
        (canAct && quiz.canSwap)
          ? _el("button", { type: "button", className: "sl-mp-btn sm", "data-mp-act": "quiz_swap" }, "🔄 習った問題へ入替")
          : _el("span", { className: "sl-mp-muted" }, canAct ? "選択肢をタップして回答" : String(quiz.controllerName || "") + " の回答を待っています..."),
        _el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mp-act": "ctrl_cycle" }, "🎮 魔物担当切替")
      ])
    ]);

    U.quizModalVisible = true;
    qm.className = "sl-mp-backdrop open";
  }

  function hideQuizOverlay() {
    U.quizModalVisible = false;
    var qm = byId("sl-mp-quiz-modal");
    if (qm) qm.className = "sl-mp-backdrop";
  }

  function startTick() {
    if (U.tickTimer) return;
    U.tickTimer = setInterval(function () {
      var B = getB();
      var el = byId("sl-mp-bat-timer");
      if (!B || !B.isActive || !B.isActive() || !el) { stopTick(); return; }
      var info = B.getTurnInfo();
      el.textContent = info.remainingSec > 0 ? (info.remainingSec + "s") : "";
      el.className = info.remainingSec > 0 ? ("sl-mp-badge" + (info.remainingSec <= 10 ? " away" : "")) : "";
    }, 1000);
  }

  function stopTick() {
    if (U.tickTimer) { clearInterval(U.tickTimer); U.tickTimer = null; }
  }

  function renderAll(forceModal) {
    if (!ensureDom()) return;
    updatePartyGridClass();
    renderFab();
    renderFieldBar();
    renderBattleBar();
    renderModal(!!forceModal);
  }

  function openModal(tab) {
    if (tab === "lobby" || tab === "party" || tab === "field") U.activeTab = tab;
    U.modalOpen = true;
    U.showEmotePop = false;
    renderAll(true);
  }

  function closeModal() {
    U.modalOpen = false;
    U.swapWagonMpId = null;
    renderModal(true);
  }

  function handleCreateRoom() {
    var T = getT();
    var P = getP();
    if (!T || U.busy) return;
    U.lastError = "";
    var nameEl = byId("sl-mp-name-input");
    var pName = T.savePlayerName(nameEl ? nameEl.value : T.getSavedPlayerName());
    var fbCfg = null;
    if (U.selectedMode === "firebase") {
      var fbEl = byId("sl-mp-fb-input");
      fbCfg = T.validateFirebaseConfig(fbEl ? fbEl.value : T.getSavedFirebaseConfig());
      if (!fbCfg) {
        U.lastError = "Firebase の databaseURL または設定JSONを正しく入力してください。";
        renderModal(true);
        return;
      }
      T.saveFirebaseConfig(fbCfg);
    }
    var gs = getGameState();
    var profile = (P && P.buildLocalProfileFromGameState) ? P.buildLocalProfileFromGameState(gs, pName) : null;
    U.busy = true;
    renderModal(true);
    T.createRoom({ mode: U.selectedMode, playerName: pName, profile: profile, firebaseConfig: fbCfg })
      .then(function (info) {
        U.busy = false;
        U.pendingInvite = null;
        if (P && P.initFromGameState && gs) {
          P.initFromGameState(gs, { hostId: T.getState().clientId, hostName: pName, broadcast: true });
          P.exportToGameState(gs);
        }
        showToast("ルーム作成完了！ コード: " + info.roomCode, "ok", 4000);
        if (typeof U.onJoinedCallback === "function") {
          try { U.onJoinedCallback(info); } catch (e) { void e; }
        }
        renderAll(true);
      })
      .catch(function (err) {
        U.busy = false;
        U.lastError = (err && err.message) || "ルーム作成に失敗しました";
        showToast(U.lastError, "err", 4200);
        renderAll(true);
      });
  }

  function handleJoinRoom() {
    var T = getT();
    var P = getP();
    if (!T || U.busy) return;
    U.lastError = "";
    var nameEl = byId("sl-mp-name-input");
    var codeEl = byId("sl-mp-code-input");
    var pName = T.savePlayerName(nameEl ? nameEl.value : T.getSavedPlayerName());
    var code = T.sanitizeRoomCode(codeEl ? codeEl.value : (U.pendingInvite && U.pendingInvite.roomCode));
    if (!code || code.length < 4) {
      U.lastError = "ルームコード（4文字以上）を入力してください。";
      renderModal(true);
      return;
    }
    var fbCfg = null;
    if (U.selectedMode === "firebase") {
      var fbEl = byId("sl-mp-fb-input");
      fbCfg = T.validateFirebaseConfig(fbEl ? fbEl.value : T.getSavedFirebaseConfig());
      if (!fbCfg) {
        U.lastError = "Firebase 設定が未入力です。ホストの招待URLから開くか設定を入力してください。";
        renderModal(true);
        return;
      }
      T.saveFirebaseConfig(fbCfg);
    }
    var gs = getGameState();
    if (P && P.saveSoloSnapshot && gs) P.saveSoloSnapshot(gs);
    var profile = (P && P.buildLocalProfileFromGameState) ? P.buildLocalProfileFromGameState(gs, pName) : null;
    U.busy = true;
    renderModal(true);
    T.joinRoom({ mode: U.selectedMode, roomCode: code, playerName: pName, profile: profile, firebaseConfig: fbCfg })
      .then(function (info) {
        U.busy = false;
        U.pendingInvite = null;
        showToast("ルーム " + info.roomCode + " に参加しました！", "ok", 3500);
        if (typeof U.onJoinedCallback === "function") {
          try { U.onJoinedCallback(info); } catch (e) { void e; }
        }
        renderAll(true);
      })
      .catch(function (err) {
        U.busy = false;
        U.lastError = (err && err.message) || "参加に失敗しました";
        showToast(U.lastError, "err", 4500);
        renderAll(true);
      });
  }

  function notifyActionRes(res, okMsg) {
    if (!res) return;
    if (!res.ok) showToast(res.error || "操作できませんでした", "err");
    else if (okMsg) showToast(okMsg, "ok", 2200);
  }

  function onDocClick(ev) {
    var target = ev.target;
    if (!target) return;

    if (target.getAttribute && target.getAttribute("data-mp-backdrop") === "main") {
      closeModal();
      return;
    }
    if (target.getAttribute && target.getAttribute("data-mp-backdrop") === "exp") {
      closeExpResultModal();
      return;
    }
    if (target.getAttribute && target.getAttribute("data-mp-backdrop") === "summon") {
      closeSummonModal();
      return;
    }

    var btn = findAttrEl(target, "data-mp-act");
    if (!btn) return;
    var act = btn.getAttribute("data-mp-act");
    var T = getT(), P = getP(), E = getE(), B = getB(), F = getF();

    if (act === "toggle_modal") { U.modalOpen ? closeModal() : openModal(); }
    else if (act === "close_modal") { closeModal(); }
    else if (act === "open_party") { openModal("party"); }
    else if (act === "close_exp") { closeExpResultModal(); }
    else if (act === "hide_quiz") { hideQuizOverlay(); renderBattleBar(); }
    else if (act === "show_quiz") { if (B && B.getActiveQuiz()) renderQuizOverlay(B.getActiveQuiz(), null); }
    else if (act === "tab") {
      U.activeTab = btn.getAttribute("data-tab") || "lobby";
      U.swapWagonMpId = null;
      renderModal(true);
    }
    else if (act === "set_mode") {
      U.selectedMode = btn.getAttribute("data-mode") === "firebase" ? "firebase" : "peer";
      U.lastError = "";
      renderModal(true);
    }
    else if (act === "save_fb" && T) {
      var fbEl = byId("sl-mp-fb-input");
      var saved = T.saveFirebaseConfig(fbEl ? fbEl.value : "");
      if (saved) { U.lastError = ""; showToast("Firebase設定を保存しました", "ok"); }
      else { U.lastError = "有効な databaseURL（https://〜.firebasedatabase.app）を入力してください"; }
      renderModal(true);
    }
    else if (act === "clear_fb" && T) {
      T.clearFirebaseConfig();
      showToast("Firebase設定を削除しました", "warn");
      renderModal(true);
    }
    else if (act === "create_room") { handleCreateRoom(); }
    else if (act === "join_room") { handleJoinRoom(); }
    else if (act === "leave" && T) {
      var gs = getGameState();
      T.leaveRoom("退出しました");
      if (P && P.hasSoloSnapshot && P.hasSoloSnapshot() && gs) {
        P.restoreSoloSnapshot(gs, { mergeOwnProgress: true });
      }
      if (typeof U.onLeftCallback === "function") {
        try { U.onLeftCallback(); } catch (e) { void e; }
      }
      showToast("オンラインルームから退出しました", "warn");
      renderAll(true);
    }
    else if (act === "reconnect" && T) {
      showToast("再接続を試みています...", "info");
      T.reconnectNow().then(function () {
        showToast("再接続しました！", "ok");
        renderAll(true);
      }, function (e) {
        showToast((e && e.message) || "再接続に失敗しました", "err");
      });
    }
    else if (act === "kick" && T) {
      var kcid = btn.getAttribute("data-cid");
      if (T.kickPeer(kcid)) showToast("メンバーを退出させました", "warn");
    }
    else if (act === "copy_code" && T) {
      copyText(T.getState().roomCode).then(function (ok) {
        showToast(ok ? "ルームコードをコピーしました" : "コピーできませんでした", ok ? "ok" : "err");
      });
    }
    else if (act === "copy_url" && T) {
      copyText(T.buildInviteUrl()).then(function (ok) {
        showToast(ok ? "招待URLをコピーしました" : "コピーできませんでした", ok ? "ok" : "err");
      });
    }
    else if (act === "share_url" && T && global.navigator && global.navigator.share) {
      var code = T.getState().roomCode;
      global.navigator.share({
        title: "スターリネージュ オンライン招待",
        text: "ルームコード: " + code + " で一緒にあそぼう！",
        url: T.buildInviteUrl()
      }).catch(function (e) { void e; });
    }
    else if (act === "toggle_qr") { U.showQr = !U.showQr; renderModal(true); }
    else if (act === "move_up" && P) { notifyActionRes(P.moveUp(btn.getAttribute("data-id"))); }
    else if (act === "move_down" && P) { notifyActionRes(P.moveDown(btn.getAttribute("data-id"))); }
    else if (act === "to_battle" && P) { notifyActionRes(P.moveToBattle(btn.getAttribute("data-id"))); }
    else if (act === "to_wagon" && P) { notifyActionRes(P.moveToWagon(btn.getAttribute("data-id"))); }
    else if (act === "swap_pick") {
      var wid = btn.getAttribute("data-wid");
      U.swapWagonMpId = (U.swapWagonMpId === wid) ? null : wid;
      renderModal(true);
    }
    else if (act === "swap_cancel") { U.swapWagonMpId = null; renderModal(true); }
    else if (act === "swap_confirm" && P && U.swapWagonMpId) {
      var res = P.swapBattleAndWagon(btn.getAttribute("data-bid"), U.swapWagonMpId);
      U.swapWagonMpId = null;
      notifyActionRes(res, "メンバーを入れ替えました");
      renderModal(true);
    }
    else if (act === "ctrl_auto" && P) {
      notifyActionRes(P.resetMonsterControllerToAuto(false), "魔物担当を「先頭自動」に戻しました");
      U.showCtrlPicker = false;
      renderAll(true);
    }
    else if (act === "ctrl_set" && P) {
      notifyActionRes(P.setMonsterController(btn.getAttribute("data-cid")), "魔物の操作担当を変更しました");
      U.showCtrlPicker = false;
      renderAll(true);
    }
    else if (act === "ctrl_cycle" && P) {
      notifyActionRes(P.cycleMonsterController(), "魔物の操作担当を切り替えました");
      renderAll(true);
    }
    else if (act === "toggle_ctrl_picker") {
      U.showCtrlPicker = !U.showCtrlPicker;
      renderBattleBar();
    }
    else if (act === "toggle_ratio") {
      U.showRatioDetail = !U.showRatioDetail;
      renderBattleBar();
    }
    else if (act === "host_takeover" && B) {
      notifyActionRes(B.forceTakeoverTurn(null, "ホストが操作を代行しました"));
    }
    else if (act === "set_max_size" && P) {
      notifyActionRes(P.setMaxBattleSize(Number(btn.getAttribute("data-n"))), "最大人数を変更しました");
    }
    else if (act === "toggle_guest_reorder" && P) {
      notifyActionRes(P.setSettings({ allowGuestReorder: !P.getSnapshot().allowGuestReorder }));
    }
    else if (act === "toggle_guest_ctrl" && P) {
      notifyActionRes(P.setSettings({ allowGuestControllerChange: !P.getSnapshot().allowGuestControllerChange }));
    }
    else if (act === "set_exp_attr" && E) {
      var m = E.setAttributionMode(btn.getAttribute("data-mode"));
      showToast("魔物クイズ正解先: " + (m === "monster" ? "魔物本体" : "操作担当"), "ok");
      renderModal(true);
    }
    else if (act === "toggle_emote") { U.showEmotePop = !U.showEmotePop; renderFieldBar(); }
    else if (act === "send_emote" && F) {
      notifyActionRes(F.sendEmote(btn.getAttribute("data-text")), "合図を送りました");
      U.showEmotePop = false;
      renderFieldBar();
    }
    else if (act === "send_emote_custom" && F) {
      var inp = byId("sl-mp-emote-input");
      if (inp && inp.value.trim()) {
        notifyActionRes(F.sendEmote(inp.value.trim()));
        inp.value = "";
        U.showEmotePop = false;
        renderFieldBar();
      }
    }
    else if (act === "open_summon_modal") {
      openSummonModal();
    }
    else if (act === "close_summon_modal") {
      closeSummonModal();
    }
    else if (act === "summon_exec" && F) {
      var fAttr = btn.getAttribute("data-force");
      var useForce = fAttr === "1" ? true : (fAttr === "0" ? false : !!U.summonForce);
      var sRes = F.summonAllToMe({ force: useForce });
      closeSummonModal();
      notifyActionRes(
        sRes,
        useForce ? "⚡ 全員を強制的に呼び出しました！" : "📣 集合の呼び出しを送りました（応答待ち）"
      );
      if (U.modalOpen && U.activeTab === "field") renderModal(true);
    }
    else if (act === "summon_all" && F) {
      var isF = !!U.summonForce;
      var saRes = F.summonAllToMe({ force: isF });
      notifyActionRes(
        saRes,
        isF ? "⚡ 全員を強制的に呼び出しました！" : "📣 集合の呼び出しを送りました（応答待ち）"
      );
      if (U.modalOpen && U.activeTab === "field") renderModal(true);
    }
    else if (act === "warp_leader" && F) {
      var wlRes = F.warpToLeader();
      if (!wlRes || !wlRes.ok) notifyActionRes(wlRes);
      else closeModal();
    }
    else if (act === "warp_player" && F) {
      var wpRes = F.warpToPlayer(btn.getAttribute("data-cid"));
      if (!wpRes || !wpRes.ok) notifyActionRes(wpRes);
      else closeModal();
    }
    else if (act === "warp_accept" && F) {
      var aRid = btn.getAttribute("data-rid") || undefined;
      var aRes = F.acceptPendingWarp(aRid);
      closeWarpConfirmModal();
      notifyActionRes(aRes, "移動しました");
    }
    else if (act === "warp_decline" && F) {
      var dRid = btn.getAttribute("data-rid") || undefined;
      var dReason = btn.getAttribute("data-reason") || "";
      var dRes = F.declinePendingWarp(dRid, dReason);
      closeWarpConfirmModal();
      if (dRes && dRes.ok) {
        showToast(dReason ? ("移動を拒否しました（" + dReason + "）") : "移動を拒否しました", "warn", 2600);
      }
    }
    else if (act === "set_follow" && F) {
      notifyActionRes(F.setConfig({ followMode: btn.getAttribute("data-mode") }));
      renderModal(true);
    }
    else if (act === "toggle_guest_enc" && F) {
      notifyActionRes(F.setConfig({ guestCanTriggerEncounter: !F.getConfig().guestCanTriggerEncounter }));
      renderModal(true);
    }
    else if (act === "toggle_timeout" && B) {
      B.setConfig({ timeoutEnabled: !B.getState().timeoutEnabled });
      renderModal(true);
    }
    else if (act === "show_last_exp" && E) {
      var lr = E.getLastResult();
      if (lr) showExpResultModal(lr);
      else showToast("まだ経験値分配の記録がありません", "info");
    }
    else if (act === "quiz_answer" && B) {
      var qIdx = Number(btn.getAttribute("data-idx"));
      notifyActionRes(B.submitQuizAnswer(qIdx));
    }
    else if (act === "quiz_swap" && B) {
      notifyActionRes(B.requestQuizSwap(), "問題の入れ替えをリクエストしました");
    }
  }

  function onDocChange(ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var kind = el.getAttribute("data-mp-change");
    if (kind === "mon_ctrl") {
      var P = getP();
      if (P) {
        notifyActionRes(
          P.setSingleMonsterController(el.getAttribute("data-id"), el.value),
          "個別モンスターの担当を変更しました"
        );
      }
    } else if (kind === "summon_force") {
      U.summonForce = !!el.checked;
      if (U.summonModalOpen) renderSummonModal();
      if (U.modalOpen && U.activeTab === "field") renderModal(true);
    }
  }

  function bindEvents() {
    if (U.bound) return;
    U.bound = true;
    var doc = global.document;
    if (doc && doc.addEventListener) {
      doc.addEventListener("click", onDocClick);
      doc.addEventListener("change", onDocChange);
    }

    var T = getT(), P = getP(), E = getE(), B = getB(), F = getF();
    if (T && T.on) {
      T.on("status", function (ev) {
        if (ev && (ev.status === "idle" || ev.status === "disconnected")) {
          closeSummonModal();
          closeWarpConfirmModal();
        }
        renderAll(false);
      });
      T.on("peers", function () { renderAll(false); });
      T.on("peer_join", function (ev) {
        if (ev && ev.peer) {
          showToast(ev.peer.name + (ev.reconnected ? " が復帰しました" : " が参加しました！"), "ok");
        }
      });
      T.on("peer_leave", function (ev) {
        if (ev && ev.peer) {
          showToast(ev.peer.name + (ev.temporary ? " が一時離席しました" : " が退出しました"), "warn");
        }
      });
      T.on("error", function (err) {
        if (err && err.message) {
          U.lastError = err.message;
          showToast(err.message, "err", 4000);
        }
      });
    }
    if (P && P.on) {
      P.on("change", function () { renderAll(false); });
    }
    if (E && E.on) {
      E.on("change", function () { renderBattleBar(); });
      E.on("quiz_recorded", function () { renderBattleBar(); });
      E.on("distributed", function (res) {
        if (T && T.isOnline && T.isOnline() && res) showExpResultModal(res);
      });
    }
    if (B && B.on) {
      B.on("state", function () {
        renderFieldBar();
        renderBattleBar();
      });
      B.on("controller_changed", function (ev) {
        if (ev && ev.controllerName) {
          showToast("🎮 " + ev.actingName + " の操作担当 → " + ev.controllerName, "info", 2800);
        }
        var curQ = B.getActiveQuiz();
        if (curQ && U.quizModalVisible && T && T.isGuest && T.isGuest()) {
          renderQuizOverlay(curQ, null);
        }
      });
      B.on("quiz_start", function (quiz) {
        if (T && T.isGuest && T.isGuest()) renderQuizOverlay(quiz, null);
      });
      B.on("quiz_result", function (res) {
        if (T && T.isGuest && T.isGuest()) renderQuizOverlay(null, res);
      });
      B.on("battle_end", function () {
        hideQuizOverlay();
        renderFieldBar();
        renderBattleBar();
      });
      B.on("error", function (err) {
        if (err && err.error) showToast(err.error, "err");
      });
    }
    if (F && F.on) {
      F.on("emote", function (em) {
        if (em && em.text) showToast("💬 " + em.name + ": " + em.text, "info", 2800);
      });
      F.on("warp_request", function (req) {
        renderWarpConfirmModal(req);
      });
      F.on("warp_forced", function (req) {
        closeWarpConfirmModal();
        showToast("⚡ " + ((req && req.fromName) || "リーダー") + " により強制的に集合しました", "warn", 3800);
      });
      F.on("warp_responded", function () {
        closeWarpConfirmModal();
      });
      F.on("warp_reply", function (rep) {
        if (!rep) return;
        var T2 = getT();
        var myCid = (T2 && T2.getState) ? T2.getState().clientId : "";
        if (!rep.callerClientId || rep.callerClientId === myCid) {
          if (rep.status === "accepted") {
            showToast("✅ " + rep.fromName + " が集合しました", "ok", 2600);
          } else if (rep.status === "declined") {
            var rNote = rep.reason ? "（" + rep.reason + "）" : "";
            showToast("🙅 " + rep.fromName + " が集合を拒否しました" + rNote, "warn", 3400);
          } else if (rep.status === "forced") {
            showToast("⚡ " + rep.fromName + " を強制移動しました", "info", 2400);
          }
        }
        if (U.modalOpen && U.activeTab === "field") renderModal(false);
      });
      F.on("warp_sent", function () {
        if (U.modalOpen && U.activeTab === "field") renderModal(false);
      });
      F.on("change", function () { if (U.modalOpen && U.activeTab === "field") renderModal(false); });
      F.on("config", function () { if (U.modalOpen && U.activeTab === "field") renderModal(false); });
    }
  }

  function detectInvite() {
    var T = getT();
    if (!T || !T.parseInviteFromUrl) return;
    var inv = T.parseInviteFromUrl();
    if (!inv) return;
    U.pendingInvite = inv;
    U.selectedMode = inv.mode === "firebase" ? "firebase" : "peer";
    if (inv.firebaseConfig && T.saveFirebaseConfig) {
      T.saveFirebaseConfig(inv.firebaseConfig);
    }
    showToast("招待リンク検出（ルーム: " + inv.roomCode + "）右上のボタンから参加できます", "ok", 5500);
  }

  function init() {
    if (U.initialized) { renderAll(false); return true; }
    if (!ensureDom()) return false;
    U.initialized = true;
    bindEvents();
    detectInvite();
    renderAll(false);
    return true;
  }

  if (global.document) {
    if (global.document.readyState === "loading" && global.document.addEventListener) {
      global.document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  MP.UI = {
    init: init,
    renderAll: renderAll,
    openModal: openModal,
    closeModal: closeModal,
    showToast: showToast,
    showExpResultModal: showExpResultModal,
    closeExpResultModal: closeExpResultModal,
    openSummonModal: openSummonModal,
    closeSummonModal: closeSummonModal,
    renderWarpConfirmModal: renderWarpConfirmModal,
    closeWarpConfirmModal: closeWarpConfirmModal,
    renderQuizOverlay: renderQuizOverlay,
    hideQuizOverlay: hideQuizOverlay,
    setQuizOverlayEnabled: function (flag) { U.quizOverlayEnabled = !!flag; },
    setGameStateProvider: function (fn) { U.gameStateProvider = typeof fn === "function" ? fn : null; },
    setLifecycleCallbacks: function (cbs) {
      if (!cbs) return;
      if (typeof cbs.onJoined === "function") U.onJoinedCallback = cbs.onJoined;
      if (typeof cbs.onLeft === "function") U.onLeftCallback = cbs.onLeft;
    },
    getPendingInvite: function () { return U.pendingInvite; }
  };
})(window);

  // Phase 26: #sl-mp-fab を確実に .topbar-controls 内へインライン移動（HP/MPボタンとの重なり防止）
  (function v18EnsureMpFabInline() {
    function dock() {
      var fab = document.getElementById('sl-mp-fab');
      var bar = document.querySelector('.topbar-controls');
      if (fab && bar && fab.parentElement !== bar) {
        fab.classList.add('in-topbar');
        fab.style.position = 'static';
        fab.style.top = 'auto';
        fab.style.right = 'auto';
        bar.appendChild(fab);
      }
    }
    setTimeout(dock, 120); setTimeout(dock, 600); setTimeout(dock, 1500);
  })();
