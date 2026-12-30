/* v18_home_study_restore.js - Phase 31 (v7): Fix Home Study Freeze (MutationObserver Loop Guard + Diff-Only Style/Class Updates) + Phase 30 Features */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18HomeStudyRestore && SL.V18HomeStudyRestore._ver >= 7) return;

  var STYLE_ID = "v18-home-study-restore-style";
  var TITLE_BTN_ID = "btn-title-study";
  var SUMMARY_ID = "v18-study-summary-bar";
  var ISL_DOCK_BTN_ID = "v18-isl-dock-study";
  var ISL_HDR_BTN_ID = "v18-isl-hdr-study";
  var MH_HDR_BTN_ID = "v18-mh-hdr-study";
  var PK_HDR_BTN_ID = "v18-pk-hdr-study";
  var PK_STAGE_BTN_ID = "v18-pk-stage-study";
  var LOGIN_ADV_BTN_ID = "v16-go-adventure";
  var SHEET_ADMIN_BTN_ID = "v18-title-sheet-admin-btn";
  var SHEET_ADMIN_MODAL_ID = "v18-sheet-admin-modal";
  var SHEET_TAB_LOCK_ID = "v18-sheet-tab-lock";
  var SHEET_TAB_UNLOCKED_BAR_ID = "v18-sheet-tab-unlocked-bar";
  // Phase 150: UI誤操作防止ロック用ハッシュ（重要な権限チェックは必ずGAS/サーバー側で実施）
  var SHEET_UI_LOCK_SALT = "SL_UI_GUARD_P150::";
  var SHEET_UI_LOCK_DIGEST = "855a201f9dbfa89f";

  var sheetTabUnlocked = false;

  function hashUiGuardP150(str, seed) {
    var h = seed >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }

  function verifyAdminPass(input) {
    var s = String(input == null ? "" : input).trim();
    if (!s || s.length > 64) return false;
    var digest = hashUiGuardP150(SHEET_UI_LOCK_SALT + s, 2166136261) + hashUiGuardP150(s + "::" + SHEET_UI_LOCK_SALT, 3735928559);
    var diff = digest.length ^ SHEET_UI_LOCK_DIGEST.length;
    for (var i = 0; i < digest.length; i++) {
      diff |= digest.charCodeAt(i) ^ SHEET_UI_LOCK_DIGEST.charCodeAt(i);
    }
    return diff === 0;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function playSE(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (_) { void _; }
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#v14-study-park-modal.open { z-index: 2147482800 !important; }",
      "#v14-study-park-modal.v18-sheet-locked .v14-pk-body > .v14-pk-card { display: none !important; }",
      "#v14-study-park-btn { display: none !important; visibility: hidden !important; pointer-events: none !important; }",
      "#btn-top-study.v18-study-always { display: inline-flex !important; align-items: center; gap: 4px; background: linear-gradient(135deg,#0284c7,#2563eb) !important; color: #fff !important; border-color: #7dd3fc !important; font-weight: 800 !important; box-shadow: 0 0 0 1px rgba(125,211,252,.35); }",
      "#btn-top-study.v18-study-always:hover { filter: brightness(1.12); }",
      "#btn-top-minigames.v18-mini-always { display: inline-flex !important; align-items: center; gap: 4px; background: linear-gradient(135deg,#0891b2,#0284c7) !important; color: #fff !important; border-color: #38bdf8 !important; font-weight: 800 !important; }",
      "#btn-top-minigames.v18-mini-always:hover { filter: brightness(1.12); }",
      "#" + TITLE_BTN_ID + " { border-color: #38bdf8 !important; color: #e0f2fe !important; background: linear-gradient(135deg, rgba(14,116,144,.92), rgba(30,64,175,.92)) !important; }",
      "#" + TITLE_BTN_ID + ":hover { filter: brightness(1.12); }",
      "#" + ISL_HDR_BTN_ID + ", #" + MH_HDR_BTN_ID + ", #" + PK_HDR_BTN_ID + " { padding: 5px 11px; border-radius: 999px; border: 1px solid #7dd3fc; background: linear-gradient(135deg,#0284c7,#2563eb); color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; }",
      "#" + ISL_HDR_BTN_ID + ":hover, #" + MH_HDR_BTN_ID + ":hover, #" + PK_HDR_BTN_ID + ":hover { filter: brightness(1.12); }",
      "#" + ISL_DOCK_BTN_ID + " { background: linear-gradient(135deg,#0284c7,#2563eb); color: #fff; border: 1px solid #7dd3fc; border-radius: 8px; padding: 5px 9px; font-size: 11px; font-weight: 800; cursor: pointer; }",
      "#" + ISL_DOCK_BTN_ID + ":hover { filter: brightness(1.12); }",
      "#" + PK_STAGE_BTN_ID + " { padding: 4px 10px; border-radius: 999px; border: 1px solid #7dd3fc; background: linear-gradient(135deg,#0284c7,#2563eb); color: #fff; font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }",
      "#" + PK_STAGE_BTN_ID + ":hover { filter: brightness(1.12); }",
      "#" + LOGIN_ADV_BTN_ID + " { background: linear-gradient(135deg,#059669,#10b981) !important; color: #fff !important; border: 1px solid #6ee7b7 !important; font-weight: 800 !important; }",
      "#" + LOGIN_ADV_BTN_ID + ":hover { filter: brightness(1.12); }",
      "#" + SHEET_ADMIN_BTN_ID + " { position: absolute; right: 10px; bottom: 8px; z-index: 35; padding: 3px 8px; border-radius: 6px; border: 1px solid rgba(148,163,184,0.22); background: rgba(15,23,42,0.36); color: rgba(148,163,184,0.68); font-size: 10px; font-weight: 600; letter-spacing: 0.03em; cursor: pointer; opacity: 0.42; transition: opacity .2s, color .2s, border-color .2s; }",
      "#" + SHEET_ADMIN_BTN_ID + ":hover, #" + SHEET_ADMIN_BTN_ID + ":focus { opacity: 0.92; color: #e2e8f0; border-color: rgba(125,211,252,0.55); background: rgba(15,23,42,0.82); outline: none; }",
      "#" + SHEET_ADMIN_MODAL_ID + " { position: fixed; inset: 0; z-index: 2147483100; background: rgba(2,6,23,0.82); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; font-family: system-ui,-apple-system,sans-serif; }",
      ".v18-sa-box { width: min(460px, 95vw); max-height: 90vh; overflow-y: auto; background: linear-gradient(180deg,#0f172a,#1e293b); border: 1.5px solid #38bdf8; border-radius: 14px; padding: 16px; color: #f8fafc; box-shadow: 0 18px 46px rgba(0,0,0,0.68); }",
      ".v18-sa-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid rgba(148,163,184,0.28); }",
      ".v18-sa-input { width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 8px; border: 1.5px solid #475569; background: #020617; color: #f8fafc; font-size: 13px; margin-top: 6px; }",
      ".v18-sa-input:focus { border-color: #38bdf8; outline: none; }",
      ".v18-sa-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; justify-content: flex-end; }",
      ".v18-sa-btn { padding: 7px 13px; border-radius: 8px; border: 1px solid #38bdf8; background: linear-gradient(135deg,#0284c7,#2563eb); color: #fff; font-size: 12.5px; font-weight: 800; cursor: pointer; }",
      ".v18-sa-btn.sec { background: #1e293b; border-color: #64748b; color: #e2e8f0; }",
      ".v18-sa-btn.warn { background: #7f1d1d; border-color: #f87171; color: #fee2e2; }",
      ".v18-sa-btn:hover { filter: brightness(1.1); }",
      "#" + SHEET_TAB_LOCK_ID + " { max-width: 520px; margin: 14px auto; padding: 18px; border-radius: 14px; background: linear-gradient(180deg, rgba(15,23,42,.95), rgba(30,41,59,.95)); border: 1.5px solid #f59e0b; color: #f8fafc; box-shadow: 0 12px 32px rgba(0,0,0,.45); }",
      "#" + SHEET_TAB_UNLOCKED_BAR_ID + " { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; margin-bottom: 10px; border-radius: 10px; background: rgba(20,83,45,.45); border: 1px solid rgba(74,222,128,.55); color: #dcfce7; font-size: 12px; }",
      "#" + SUMMARY_ID + " { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; margin-bottom: 10px; border-radius: 12px; background: linear-gradient(135deg, rgba(14,116,144,.32), rgba(30,58,138,.45)); border: 1px solid rgba(56,189,248,.55); color: #f8fafc; font-size: 12.5px; }",
      ".v18-hs-stats { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }",
      ".v18-hs-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; background: rgba(15,23,42,.75); border: 1px solid rgba(125,211,252,.45); font-weight: 700; font-size: 11.5px; color: #e0f2fe; }",
      ".v18-hs-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }",
      ".v18-hs-qbtn { padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(148,163,184,.5); background: #1e293b; color: #f8fafc; font-size: 11.5px; font-weight: 700; cursor: pointer; }",
      ".v18-hs-qbtn:hover { background: #334155; border-color: #38bdf8; }"
    ].join("\n");
    (document.head || document.documentElement || document.body).appendChild(st);
  }

  function getHeaderSafeBottom() {
    if (typeof document === "undefined") return 48;
    var tb = document.querySelector(".topbar");
    var hb = document.querySelector(".hud-bar");
    var tbB = tb && typeof tb.getBoundingClientRect === "function" ? tb.getBoundingClientRect().bottom : 0;
    var hbR = hb && typeof hb.getBoundingClientRect === "function" ? hb.getBoundingClientRect() : null;
    var hbB = hbR && hbR.height > 0 ? hbR.bottom : 0;
    return Math.max(48, Math.round(Math.max(tbB, hbB)) + 6);
  }

  function setStyleIfDiff(el, prop, val) {
    if (!el || !el.style) return false;
    if (el.style[prop] !== val) {
      el.style[prop] = val;
      return true;
    }
    return false;
  }

  function syncTtsPillPosition() {
    if (typeof document === "undefined") return false;
    var safeTop = getHeaderSafeBottom();
    var pill = document.getElementById("v14-tts-pill");
    if (pill && pill.style) {
      var cur = parseFloat(pill.style.top || "0");
      if (!cur || cur < safeTop) {
        setStyleIfDiff(pill, "top", safeTop + "px");
      }
      setStyleIfDiff(pill, "right", "8px");
      setStyleIfDiff(pill, "left", "auto");
    }
    var pop = document.getElementById("v14-tts-spd-pop");
    if (pop && pop.style) {
      var popBase = safeTop;
      if (pill && pill.classList && pill.classList.contains("show") && typeof pill.getBoundingClientRect === "function") {
        var pr = pill.getBoundingClientRect();
        if (pr && pr.height > 0) popBase = Math.max(popBase, Math.round(pr.bottom) + 6);
      }
      var curPop = parseFloat(pop.style.top || "0");
      if (!curPop || curPop < popBase) {
        setStyleIfDiff(pop, "top", popBase + "px");
      }
    }
    return true;
  }

  function getStudySnapshot() {
    var noteCount = 0;
    var bestRank = 0;
    var points = 0;
    var expMult = 1.0;
    var connected = false;
    try {
      var pd = SL.V14StudyPark && typeof SL.V14StudyPark.getData === "function" ? SL.V14StudyPark.getData() : null;
      if (pd) {
        points = Number(pd.points || 0);
        if (pd.stats) {
          noteCount = Number(pd.stats.noteCount || 0);
          bestRank = Number(pd.stats.bestNoteRank || 0);
        }
      }
    } catch (_) { void _; }
    try {
      if (SL.StudySynergy && typeof SL.StudySynergy.getSnapshot === "function") {
        var snap = SL.StudySynergy.getSnapshot();
        if (snap && snap.rpgExpMult) expMult = Number(snap.rpgExpMult);
      }
    } catch (_) { void _; }
    try {
      if (SL.V14StudyInquiry100 && typeof SL.V14StudyInquiry100.isSheetConnected === "function") {
        connected = !!SL.V14StudyInquiry100.isSheetConnected();
      }
    } catch (_) { void _; }
    return {
      noteCount: noteCount,
      bestRank: bestRank,
      points: points,
      expMult: expMult,
      connected: connected
    };
  }

  function closeSheetAdminModal() {
    if (typeof document === "undefined") return;
    var old = document.getElementById(SHEET_ADMIN_MODAL_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function getCurrentSheetUrl() {
    try {
      if (SL.V14StudyInquiry100 && typeof SL.V14StudyInquiry100.getSheetEndpoint === "function") {
        return SL.V14StudyInquiry100.getSheetEndpoint() || "";
      }
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") return localStorage.getItem("sl_v14_study_sheet_url") || "";
    } catch (_) { void _; }
    return "";
  }

  function saveSheetUrlValue(rawUrl) {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.setSheetEndpoint === "function") {
      return iq.setSheetEndpoint(rawUrl);
    }
    var trimmed = String(rawUrl || "").trim();
    if (!trimmed) {
      try { if (typeof localStorage !== "undefined") localStorage.removeItem("sl_v14_study_sheet_url"); } catch (_) { void _; }
      return { ok: true, connected: false, message: "スプレッドシート連携を解除しました（学習記録は保存されません）。" };
    }
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(trimmed)) {
      return { ok: false, connected: false, message: "GAS ウェブアプリURL（https://script.google.com/macros/s/.../exec）を入力してください。" };
    }
    try { if (typeof localStorage !== "undefined") localStorage.setItem("sl_v14_study_sheet_url", trimmed); } catch (_) { void _; }
    return { ok: true, connected: true, message: "スプレッドシート接続URLを設定しました。" };
  }

  function lockSheetTab() {
    sheetTabUnlocked = false;
    enforceSheetTabLock();
  }

  function enforceSheetTabLock() {
    if (typeof document === "undefined") return false;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal || !modal.classList) return false;
    var isOpen = modal.classList.contains("open");
    if (!isOpen) {
      sheetTabUnlocked = false;
      if (modal.classList.contains("v18-sheet-locked")) modal.classList.remove("v18-sheet-locked");
      return false;
    }

    var activeTab = modal.querySelector(".v14-pk-tabs .v14-pk-tab.active");
    var isSheetTab = !!(activeTab && activeTab.getAttribute("data-tab") === "sheet");
    var body = modal.querySelector(".v14-pk-body");

    if (!isSheetTab) {
      if (sheetTabUnlocked) sheetTabUnlocked = false;
      if (modal.classList.contains("v18-sheet-locked")) modal.classList.remove("v18-sheet-locked");
      if (body) {
        var oldLock = body.querySelector("#" + SHEET_TAB_LOCK_ID);
        if (oldLock && oldLock.parentNode) oldLock.parentNode.removeChild(oldLock);
        var oldBar = body.querySelector("#" + SHEET_TAB_UNLOCKED_BAR_ID);
        if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);
      }
      return false;
    }

    if (!body) return false;

    if (!sheetTabUnlocked) {
      if (!modal.classList.contains("v18-sheet-locked")) modal.classList.add("v18-sheet-locked");
      var oldBar2 = body.querySelector("#" + SHEET_TAB_UNLOCKED_BAR_ID);
      if (oldBar2 && oldBar2.parentNode) oldBar2.parentNode.removeChild(oldBar2);

      if (!body.querySelector("#" + SHEET_TAB_LOCK_ID)) {
        var lockBox = document.createElement("div");
        lockBox.id = SHEET_TAB_LOCK_ID;
        _setContent(lockBox, [
          _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;" }, [
            _el("strong", { style: "font-size:15px;color:#fde047;" }, "🔒 シート連携設定（管理者パスワード保護）")
          ]),
          _el("div", { style: "font-size:12.5px;color:#cbd5e1;line-height:1.6;" }, "家庭学習用スプレッドシート（GAS ウェブアプリURL）の確認・登録・変更には、管理者パスワードが必要です。"),
          _el("input", { type: "password", id: "v18-st-pass", className: "v18-sa-input", placeholder: "パスワードを入力", autocomplete: "off" }),
          _el("div", { id: "v18-st-msg", style: "font-size:12px;margin-top:8px;min-height:16px;color:#fca5a5;" }),
          _el("div", { className: "v18-sa-row" }, [
            _el("button", { type: "button", id: "v18-st-unlock", className: "v18-sa-btn" }, "🔓 認証してシート連携設定を開く")
          ])
        ]);

        if (body.firstChild) body.insertBefore(lockBox, body.firstChild);
        else body.appendChild(lockBox);

        var passInp = lockBox.querySelector("#v18-st-pass");
        var unlockBtn = lockBox.querySelector("#v18-st-unlock");
        var msgEl = lockBox.querySelector("#v18-st-msg");

        function tryTabUnlock() {
          var val = passInp ? passInp.value : "";
          if (verifyAdminPass(val)) {
            playSE("confirm");
            sheetTabUnlocked = true;
            enforceSheetTabLock();
          } else {
            playSE("wrong");
            if (msgEl) msgEl.textContent = "パスワードが違います。もう一度入力してください。";
            if (passInp) { passInp.value = ""; if (typeof passInp.focus === "function") passInp.focus(); }
          }
        }

        if (unlockBtn) unlockBtn.addEventListener("click", tryTabUnlock);
        if (passInp) {
          passInp.addEventListener("keydown", function (ev) {
            if (ev && ev.key === "Enter") {
              if (typeof ev.preventDefault === "function") ev.preventDefault();
              tryTabUnlock();
            }
          });
          setTimeout(function () { try { if (typeof passInp.focus === "function") passInp.focus(); } catch (_) { void _; } }, 20);
        }
      }
      return true;
    }

    // 認証済み状態
    if (modal.classList.contains("v18-sheet-locked")) modal.classList.remove("v18-sheet-locked");
    var existingLock = body.querySelector("#" + SHEET_TAB_LOCK_ID);
    if (existingLock && existingLock.parentNode) existingLock.parentNode.removeChild(existingLock);
    if (!body.querySelector("#" + SHEET_TAB_UNLOCKED_BAR_ID)) {
      var ubar = document.createElement("div");
      ubar.id = SHEET_TAB_UNLOCKED_BAR_ID;
      _setContent(ubar, [
        _el("span", null, "🔓 管理者認証済み（タブ切替または画面を閉じると自動で再ロックされます）"),
        _el("button", { type: "button", id: "v18-st-relock", className: "v18-sa-btn sec", style: "padding:4px 10px;font-size:11.5px;" }, "🔒 今すぐロック")
      ]);
      if (body.firstChild) body.insertBefore(ubar, body.firstChild);
      else body.appendChild(ubar);
      var rl = ubar.querySelector("#v18-st-relock");
      if (rl) rl.addEventListener("click", function () { playSE("cursor"); lockSheetTab(); });
    }
    return true;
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

  function openSheetAdminModal() {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    closeSheetAdminModal();
    playSE("cursor");

    var ov = document.createElement("div");
    ov.id = SHEET_ADMIN_MODAL_ID;

    function renderAuthStep(errMsg) {
      _setContent(ov, _el("div", { className: "v18-sa-box" }, [
        _el("div", { className: "v18-sa-head" }, [
          _el("strong", { style: "font-size:14.5px;color:#fde047;" }, "🔒 管理者設定（家庭学習シート連携）"),
          _el("button", { type: "button", id: "v18-sa-close", className: "v18-sa-btn sec", style: "padding:4px 10px;" }, "✕")
        ]),
        _el("div", { style: "font-size:12.5px;color:#cbd5e1;line-height:1.55;" }, "家庭学習用スプレッドシート（GAS ウェブアプリURL）を登録・変更するには、管理者パスワードを入力してください。"),
        _el("input", { type: "password", id: "v18-sa-pass", className: "v18-sa-input", placeholder: "パスワードを入力", autocomplete: "off" }),
        _el("div", { id: "v18-sa-msg", style: "font-size:12px;margin-top:8px;min-height:16px;color:#fca5a5;" }, errMsg || ""),
        _el("div", { className: "v18-sa-row" }, [
          _el("button", { type: "button", id: "v18-sa-cancel", className: "v18-sa-btn sec" }, "キャンセル"),
          _el("button", { type: "button", id: "v18-sa-unlock", className: "v18-sa-btn" }, "🔓 認証して設定を開く")
        ])
      ]));

      var cl = ov.querySelector("#v18-sa-close");
      var cn = ov.querySelector("#v18-sa-cancel");
      var inp = ov.querySelector("#v18-sa-pass");
      var ok = ov.querySelector("#v18-sa-unlock");
      if (cl) cl.addEventListener("click", closeSheetAdminModal);
      if (cn) cn.addEventListener("click", closeSheetAdminModal);

      function tryUnlock() {
        var val = inp ? inp.value : "";
        if (verifyAdminPass(val)) {
          playSE("confirm");
          renderConfigStep("");
        } else {
          playSE("wrong");
          var msg = ov.querySelector("#v18-sa-msg");
          if (msg) msg.textContent = "パスワードが違います。もう一度入力してください。";
          if (inp) { inp.value = ""; if (typeof inp.focus === "function") inp.focus(); }
        }
      }

      if (ok) ok.addEventListener("click", tryUnlock);
      if (inp) {
        inp.addEventListener("keydown", function (ev) {
          if (ev && ev.key === "Enter") {
            if (typeof ev.preventDefault === "function") ev.preventDefault();
            tryUnlock();
          }
        });
        setTimeout(function () { try { if (typeof inp.focus === "function") inp.focus(); } catch (_) { void _; } }, 20);
      }
    }

    function renderConfigStep(statusMsg, statusColor) {
      var curUrl = getCurrentSheetUrl();
      var connected = !!(curUrl && ((SL.V14StudyInquiry100 && SL.V14StudyInquiry100.isSheetConnected) ? SL.V14StudyInquiry100.isSheetConnected() : true));
      var safeColor = /^#[0-9a-fA-F]{3,8}$/.test(String(statusColor || "")) ? statusColor : "#93c5fd";
      _setContent(ov, _el("div", { className: "v18-sa-box" }, [
        _el("div", { className: "v18-sa-head" }, [
          _el("strong", { style: "font-size:14.5px;color:#4ade80;" }, "📊 家庭学習用スプレッドシートURL設定"),
          _el("button", { type: "button", id: "v18-sa-close", className: "v18-sa-btn sec", style: "padding:4px 10px;" }, "✕ とじる")
        ]),
        _el("div", { style: "font-size:12px;color:#cbd5e1;line-height:1.55;margin-bottom:8px;" }, "Google スプレッドシートに紐づく GAS ウェブアプリURLを登録すると、家庭学習ノート提出時に記録が自動送信されます。未接続時は端末外へ送信されません。"),
        _el("div", { style: "font-size:12.5px;margin-bottom:6px;" }, [
          "現在の連携状態：",
          _el("strong", { style: "color:" + (connected ? "#4ade80" : "#fbbf24") + ";" }, connected ? "接続済み（自動保存ON）" : "未接続（保存OFF）")
        ]),
        _el("label", { "for": "v18-sa-url", style: "font-size:11.5px;color:#93c5fd;font-weight:700;" }, "GAS ウェブアプリURL"),
        _el("input", { type: "url", id: "v18-sa-url", className: "v18-sa-input", value: curUrl || "", placeholder: "https://script.google.com/macros/s/....../exec" }),
        _el("div", { id: "v18-sa-msg", style: "font-size:12px;margin-top:8px;min-height:16px;color:" + safeColor + ";" }, statusMsg || ""),
        _el("div", { className: "v18-sa-row" }, [
          _el("button", { type: "button", id: "v18-sa-clear", className: "v18-sa-btn warn" }, "連携解除"),
          _el("button", { type: "button", id: "v18-sa-save", className: "v18-sa-btn" }, "💾 URLを登録して保存")
        ])
      ]));

      var cl = ov.querySelector("#v18-sa-close");
      var urlInp = ov.querySelector("#v18-sa-url");
      var saveBtn = ov.querySelector("#v18-sa-save");
      var clearBtn = ov.querySelector("#v18-sa-clear");
      if (cl) cl.addEventListener("click", closeSheetAdminModal);
      if (saveBtn) {
        saveBtn.addEventListener("click", function () {
          var res = saveSheetUrlValue(urlInp ? urlInp.value : "");
          if (res && res.ok) {
            playSE("confirm");
            injectNoteSummaryBar();
            renderConfigStep(res.message || "スプレッドシートURLを登録しました。", "#4ade80");
          } else {
            playSE("wrong");
            var msg = ov.querySelector("#v18-sa-msg");
            if (msg) {
              msg.style.color = "#fca5a5";
              msg.textContent = (res && res.message) || "URLの形式を確認してください。";
            }
          }
        });
      }
      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          var res = saveSheetUrlValue("");
          playSE("cursor");
          injectNoteSummaryBar();
          renderConfigStep((res && res.message) || "連携を解除しました。", "#fbbf24");
        });
      }
    }

    ov.addEventListener("click", function (ev) {
      if (ev && ev.target === ov) closeSheetAdminModal();
    });
    renderAuthStep("");
    document.body.appendChild(ov);
    return true;
  }

  function ensureTitleSheetAdminButton() {
    if (typeof document === "undefined") return false;
    var overlay = document.getElementById("title-overlay");
    if (!overlay) return false;
    var btn = document.getElementById(SHEET_ADMIN_BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = SHEET_ADMIN_BTN_ID;
      btn.textContent = "⚙ 管理";
      btn.title = "先生用：家庭学習用スプレッドシートURL設定（パスワード保護）";
      btn.addEventListener("click", function (ev) {
        if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
        openSheetAdminModal();
      });
      overlay.appendChild(btn);
    } else if (btn.parentNode !== overlay) {
      overlay.appendChild(btn);
    }
    return true;
  }

  function dedupeParkTabs(modal) {
    if (!modal || !modal.querySelectorAll) return;
    var seen = {};
    modal.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (btn) {
      var tab = btn.getAttribute("data-tab") || "";
      if (!tab) return;
      if (seen[tab]) {
        if (btn.parentNode) btn.parentNode.removeChild(btn);
      } else {
        seen[tab] = true;
      }
      if (tab === "sheet" && !btn._v18SheetLockBound) {
        btn._v18SheetLockBound = true;
        btn.addEventListener("click", function () {
          if (!sheetTabUnlocked && modal.classList) modal.classList.add("v18-sheet-locked");
          setTimeout(enforceSheetTabLock, 0);
        });
      }
    });
  }

  function injectNoteSummaryBar() {
    if (typeof document === "undefined") return;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal || !modal.classList || !modal.classList.contains("open")) return;
    dedupeParkTabs(modal);
    ensureParkStudyButtons();
    enforceSheetTabLock();
    var activeTab = modal.querySelector(".v14-pk-tabs .v14-pk-tab.active");
    if (!activeTab || activeTab.getAttribute("data-tab") !== "note") return;
    var body = modal.querySelector(".v14-pk-body");
    if (!body) return;

    var old = body.querySelector("#" + SUMMARY_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var s = getStudySnapshot();
    var bar = document.createElement("div");
    bar.id = SUMMARY_ID;
    _setContent(bar, [
      _el("div", { className: "v18-hs-stats" }, [
        _el("span", { className: "v18-hs-badge" }, "📘 提出回数: " + String(s.noteCount) + "回"),
        _el("span", { className: "v18-hs-badge" }, "🏅 最高探究ランク: " + (s.bestRank > 0 ? String(s.bestRank) + "/100" : "未挑戦")),
        _el("span", { className: "v18-hs-badge" }, "⭐ 所持: " + String(s.points.toLocaleString()) + " pt"),
        _el("span", { className: "v18-hs-badge" }, "🌟 連動経験値: ×" + String(s.expMult.toFixed(2))),
        _el("span", { className: "v18-hs-badge" }, s.connected ? "📊 シート保存: ON" : "🔒 シート未接続")
      ]),
      _el("div", { className: "v18-hs-actions" }, [
        _el("button", { type: "button", className: "v18-hs-qbtn", "data-v18-jump": "prizes" }, "🎁 秘宝・ごほうび交換"),
        _el("button", { type: "button", className: "v18-hs-qbtn", "data-v18-jump": "synergy" }, "🌟 学び連動ボーナス"),
        _el("button", { type: "button", className: "v18-hs-qbtn", "data-v18-jump": "sheet" }, "🔒 シート連携設定")
      ])
    ]);
    if (body.firstChild) body.insertBefore(bar, body.firstChild);
    else body.appendChild(bar);

    bar.querySelectorAll("[data-v18-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var to = btn.getAttribute("data-v18-jump");
        var tabBtn = modal.querySelector('.v14-pk-tabs .v14-pk-tab[data-tab="' + to + '"]');
        if (tabBtn && typeof tabBtn.click === "function") tabBtn.click();
      });
    });
  }

  function syncBattleGuardNow() {
    try {
      if (SL.V18FullscreenPro && typeof SL.V18FullscreenPro.syncBattleGuard === "function") {
        SL.V18FullscreenPro.syncBattleGuard();
      }
    } catch (_) { void _; }
  }

  function elevateStudyModalZIndex() {
    if (typeof document === "undefined") return;
    var m = document.getElementById("v14-study-park-modal");
    if (m && m.style && m.style.zIndex !== "2147482800") {
      m.style.zIndex = "2147482800";
    }
  }

  function openHomeStudy(tab) {
    var targetTab = tab || "note";
    try { if (SL.Audio && typeof SL.Audio.unlock === "function") SL.Audio.unlock(); } catch (_) { void _; }
    playSE("confirm");
    var pk = SL.V14StudyPark || SL.V14Park;
    if (!pk || typeof pk.open !== "function") {
      try { if (SL.UI && SL.UI.showToast) SL.UI.showToast("家庭学習システムを読み込み中です"); } catch (_) { void _; }
      return false;
    }

    var bo = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
    var wasBattleOpen = !!(bo && bo.classList && bo.classList.contains("open"));
    var opened = false;
    try {
      opened = pk.open(targetTab) !== false;
    } catch (_) {
      opened = false;
    }
    if (!opened && wasBattleOpen && bo) {
      try {
        bo.classList.remove("open");
        opened = pk.open(targetTab) !== false;
      } finally {
        bo.classList.add("open");
      }
    }
    if (opened) {
      elevateStudyModalZIndex();
      enforceSheetTabLock();
      try { if (SL.Engine && typeof SL.Engine.clearAllInputs === "function") SL.Engine.clearAllInputs(); } catch (_) { void _; }
      syncBattleGuardNow();
      setTimeout(function () {
        elevateStudyModalZIndex();
        ensureParkStudyButtons();
        injectNoteSummaryBar();
        enforceSheetTabLock();
      }, 20);
      setTimeout(syncBattleGuardNow, 40);
    }
    return opened;
  }

  function keepTopStudyButtonVisible() {
    if (typeof document === "undefined") return false;
    var btn = document.getElementById("btn-top-study");
    if (!btn) return false;
    if (!btn.classList.contains("v18-study-always")) btn.classList.add("v18-study-always");
    if (btn.classList.contains("hidden")) btn.classList.remove("hidden");
    if (!btn._v18HomeStudyBound) {
      btn._v18HomeStudyBound = true;
      btn.addEventListener("click", function (ev) {
        var modal = document.getElementById("v14-study-park-modal");
        var alreadyOpen = !!(modal && modal.classList && modal.classList.contains("open"));
        if (!alreadyOpen) {
          ev.stopImmediatePropagation();
          openHomeStudy("note");
        }
      }, true);
    }
    return true;
  }

  function keepTopMinigamesButtonVisible() {
    if (typeof document === "undefined") return false;
    var fab = document.getElementById("v14-study-park-btn");
    if (fab && fab.style && fab.style.display !== "none") {
      fab.style.display = "none";
    }
    var btn = document.getElementById("btn-top-minigames");
    if (!btn) return false;
    if (!btn.classList.contains("v18-mini-always")) btn.classList.add("v18-mini-always");
    if (btn.classList.contains("hidden")) btn.classList.remove("hidden");
    if (!btn._v18TopMiniBound) {
      btn._v18TopMiniBound = true;
      btn.addEventListener("click", function (ev) {
        var modal = document.getElementById("v14-study-park-modal");
        var alreadyOpen = !!(modal && modal.classList && modal.classList.contains("open"));
        if (!alreadyOpen) {
          ev.stopImmediatePropagation();
          openHomeStudy("park");
        }
      }, true);
    }
    return true;
  }

  var _inOrganizeTitleMenu = false;

  function ensureTitleStudyButton(skipOrganize) {
    if (typeof document === "undefined") return false;
    var overlay = document.getElementById("title-overlay");
    var menu = overlay ? overlay.querySelector(".title-menu") : null;
    if (!overlay || !menu) return false;

    var btn = document.getElementById(TITLE_BTN_ID);
    var needsOrganize = false;
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = TITLE_BTN_ID;
      btn.className = "title-btn";
      btn.textContent = "📘 家庭学習ノート";
      needsOrganize = true;
    }
    if (!btn._v18StudyTitleBound) {
      btn._v18StudyTitleBound = true;
      btn.addEventListener("click", function () { openHomeStudy("note"); });
    }

    var secWorld = document.getElementById("v18-sec-world");
    var secExtra = document.getElementById("v18-sec-extra");
    if (secWorld && secWorld.parentNode === menu) {
      if (btn.parentNode !== menu || btn.previousSibling !== secWorld) {
        menu.insertBefore(btn, secWorld.nextSibling);
        needsOrganize = true;
      }
    } else if (secExtra && secExtra.parentNode === menu) {
      if (btn.parentNode !== menu || btn.nextSibling !== secExtra) {
        menu.insertBefore(btn, secExtra);
        needsOrganize = true;
      }
    } else if (btn.parentNode !== menu) {
      menu.appendChild(btn);
      needsOrganize = true;
    }
    if (!needsOrganize && menu.classList && menu.classList.contains("v18-title-grid-3x3") && btn.querySelector && !btn.querySelector(".v18-tp-lbl")) {
      needsOrganize = true;
    }
    if (!skipOrganize && !_inOrganizeTitleMenu && needsOrganize && SL.V18OnboardingUX && typeof SL.V18OnboardingUX.organizeTitleMenu === "function") {
      SL.V18OnboardingUX.organizeTitleMenu();
    }
    return true;
  }

  function findIslandCloseButton(islModal) {
    if (!islModal || !islModal.querySelectorAll) return null;
    var direct = islModal.querySelector("#v16-isl-close");
    if (direct) return direct;
    var buttons = islModal.querySelectorAll("button");
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      if (!b || b.id === ISL_HDR_BTN_ID || b.id === ISL_DOCK_BTN_ID) continue;
      if (b.getAttribute && b.getAttribute("data-cozy")) continue;
      var txt = (b.textContent || "").trim();
      if (txt.indexOf("とじる") >= 0 || txt.indexOf("閉じる") >= 0 || txt.indexOf("✕") >= 0) {
        return b;
      }
    }
    return null;
  }

  function ensureIslandStudyButtons() {
    if (typeof document === "undefined") return false;
    var islModal = document.getElementById("v16-island-modal") || document.querySelector(".v16-isl-ov");
    if (!islModal || (islModal.style && islModal.style.display === "none")) return false;

    var injected = false;
    var dock = document.getElementById("v18-island-cozy-dock");
    if (dock && !document.getElementById(ISL_DOCK_BTN_ID)) {
      var cozyBtns = dock.querySelectorAll ? dock.querySelectorAll("button[data-cozy]") : [];
      var btnRow = cozyBtns.length && cozyBtns[0].parentNode ? cozyBtns[0].parentNode : dock;
      var dBtn = document.createElement("button");
      dBtn.type = "button";
      dBtn.id = ISL_DOCK_BTN_ID;
      dBtn.textContent = "📘家庭学習";
      dBtn.title = "ほしぞらアイランドを開いたまま家庭学習ノートを提出してスターPt＆島ボーナスを獲得します";
      dBtn.addEventListener("click", function () { openHomeStudy("note"); });
      btnRow.appendChild(dBtn);
      injected = true;
    }

    if (!document.getElementById(ISL_HDR_BTN_ID)) {
      var closeBtn = findIslandCloseButton(islModal);
      if (closeBtn && closeBtn.parentNode) {
        var hBtn = document.createElement("button");
        hBtn.type = "button";
        hBtn.id = ISL_HDR_BTN_ID;
        hBtn.textContent = "📘 家庭学習提出";
        hBtn.title = "家庭学習ノートを開きます";
        hBtn.addEventListener("click", function () { openHomeStudy("note"); });
        closeBtn.parentNode.insertBefore(hBtn, closeBtn);
        injected = true;
      }
    }

    return injected || !!(document.getElementById(ISL_DOCK_BTN_ID) || document.getElementById(ISL_HDR_BTN_ID));
  }

  function ensureMegaHubStudyButton() {
    if (typeof document === "undefined") return false;
    var mhModal = document.getElementById("v17-megahub-modal");
    if (!mhModal || (mhModal.style && mhModal.style.display === "none")) return false;

    if (!document.getElementById(MH_HDR_BTN_ID)) {
      var closeBtn = mhModal.querySelector("#v17-mh-close");
      if (closeBtn && closeBtn.parentNode) {
        var mBtn = document.createElement("button");
        mBtn.type = "button";
        mBtn.id = MH_HDR_BTN_ID;
        mBtn.textContent = "📘 家庭学習提出";
        mBtn.title = "大型学習ゲーム館を開いたまま家庭学習ノートを提出します";
        mBtn.addEventListener("click", function () { openHomeStudy("note"); });
        closeBtn.parentNode.insertBefore(mBtn, closeBtn);
        return true;
      }
    }
    return !!document.getElementById(MH_HDR_BTN_ID);
  }

  function ensureParkStudyButtons() {
    if (typeof document === "undefined") return false;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal || !modal.classList || !modal.classList.contains("open")) return false;

    var injected = false;
    if (!modal.querySelector("#" + PK_HDR_BTN_ID)) {
      var closeBtn = modal.querySelector("#v14-pk-close");
      if (closeBtn && closeBtn.parentNode) {
        var hBtn = document.createElement("button");
        hBtn.type = "button";
        hBtn.id = PK_HDR_BTN_ID;
        hBtn.textContent = "📘 家庭学習提出";
        hBtn.title = "家庭学習ノートを開きます";
        hBtn.addEventListener("click", function () { openHomeStudy("note"); });
        closeBtn.parentNode.insertBefore(hBtn, closeBtn);
        injected = true;
      }
    }

    var stage = modal.querySelector("#v14-pk-game-stage");
    if (stage && stage.parentNode && !modal.querySelector("#" + PK_STAGE_BTN_ID)) {
      var bar = document.createElement("div");
      bar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin:6px 0 8px;padding:6px 10px;border-radius:10px;background:rgba(14,116,144,.25);border:1px solid rgba(56,189,248,.4);";
      var hintSp = document.createElement("span");
      hintSp.style.cssText = "font-size:11.5px;color:#e0f2fe;font-weight:700;";
      hintSp.textContent = "💡 家庭学習ノート提出でスターPt＆RPG・島ボーナスが貯まります！";
      bar.appendChild(hintSp);
      var sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.id = PK_STAGE_BTN_ID;
      sBtn.textContent = "📘 家庭学習ノートを提出する";
      sBtn.addEventListener("click", function () { openHomeStudy("note"); });
      bar.appendChild(sBtn);
      stage.parentNode.insertBefore(bar, stage);
      injected = true;
    }

    return injected || !!(modal.querySelector("#" + PK_HDR_BTN_ID) || modal.querySelector("#" + PK_STAGE_BTN_ID));
  }

  function ensureLoginAdventureButton() {
    if (typeof document === "undefined") return false;
    var loginModal = document.getElementById("v16-login-modal");
    if (!loginModal) return false;
    if (loginModal.querySelector("#" + LOGIN_ADV_BTN_ID)) return true;

    var islandBtn = loginModal.querySelector("#v16-go-island");
    var gachaBtn = loginModal.querySelector("#v16-go-gacha");
    var anchor = islandBtn || gachaBtn;
    if (!anchor || !anchor.parentNode) return false;

    var advBtn = document.createElement("button");
    advBtn.type = "button";
    advBtn.id = LOGIN_ADV_BTN_ID;
    advBtn.className = "v16-lg-btn";
    advBtn.textContent = "⚔️ 冒険物語へ";
    advBtn.title = "ログインボーナス画面を閉じて冒険物語へ進みます";
    advBtn.addEventListener("click", function () {
      var cl = loginModal.querySelector("#v16-lg-close");
      if (cl && typeof cl.click === "function") {
        cl.click();
      } else if (SL.V16LoginGacha && typeof SL.V16LoginGacha.closeAll === "function") {
        SL.V16LoginGacha.closeAll();
      } else if (loginModal.parentNode) {
        loginModal.parentNode.removeChild(loginModal);
      }
    });
    anchor.parentNode.appendChild(advBtn);
    return true;
  }

  function installEscapeIsolation() {
    if (typeof window === "undefined" || window._v18HomeStudyEscInstalled) return;
    window._v18HomeStudyEscInstalled = true;
    window.addEventListener("keydown", function (ev) {
      if (!ev || ev.key !== "Escape") return;
      var adminModal = typeof document !== "undefined" ? document.getElementById(SHEET_ADMIN_MODAL_ID) : null;
      if (adminModal) {
        if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        if (typeof ev.stopPropagation === "function") ev.stopPropagation();
        if (typeof ev.preventDefault === "function") ev.preventDefault();
        closeSheetAdminModal();
        return;
      }
      if (typeof document !== "undefined" && (
        document.getElementById("v23-p204-single-popup") ||
        document.getElementById("v23-p211-portfolio-modal") ||
        document.getElementById("v23-p207-log-modal") ||
        document.getElementById("v23-p207-delete-modal") ||
        document.getElementById("v23-p207-dup-modal") ||
        document.getElementById("v19-p211-linkage-modal")
      )) {
        return;
      }
      var studyModal = typeof document !== "undefined" ? document.getElementById("v14-study-park-modal") : null;
      if (studyModal && studyModal.classList && studyModal.classList.contains("open")) {
        if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        if (typeof ev.stopPropagation === "function") ev.stopPropagation();
        if (typeof ev.preventDefault === "function") ev.preventDefault();
        var pk = SL.V14StudyPark || SL.V14Park;
        if (pk && typeof pk.close === "function") pk.close();
      }
    }, true);
    window.addEventListener("resize", syncTtsPillPosition);
  }

  function syncAllEntryPoints() {
    keepTopStudyButtonVisible();
    keepTopMinigamesButtonVisible();
    ensureTitleStudyButton();
    ensureTitleSheetAdminButton();
    ensureIslandStudyButtons();
    ensureMegaHubStudyButton();
    ensureParkStudyButtons();
    ensureLoginAdventureButton();
    enforceSheetTabLock();
    syncTtsPillPosition();
  }

  function hookDependencies() {
    if (SL.V18OnboardingUX && typeof SL.V18OnboardingUX.organizeTitleMenu === "function" && !SL.V18OnboardingUX._v18StudyHooked) {
      SL.V18OnboardingUX._v18StudyHooked = true;
      var origOrg = SL.V18OnboardingUX.organizeTitleMenu;
      SL.V18OnboardingUX.organizeTitleMenu = function () {
        if (_inOrganizeTitleMenu) return false;
        _inOrganizeTitleMenu = true;
        try {
          ensureTitleStudyButton(true);
          var r = origOrg.apply(this, arguments);
          ensureTitleSheetAdminButton();
          return r;
        } finally {
          _inOrganizeTitleMenu = false;
        }
      };
    }

    if (SL.V15StudyQuick && !SL.V15StudyQuick._v18StudyHooked) {
      SL.V15StudyQuick._v18StudyHooked = true;
      if (typeof SL.V15StudyQuick.syncTopStudyBtn === "function") {
        var origSync = SL.V15StudyQuick.syncTopStudyBtn;
        SL.V15StudyQuick.syncTopStudyBtn = function () {
          var r = origSync.apply(this, arguments);
          keepTopStudyButtonVisible();
          keepTopMinigamesButtonVisible();
          return r;
        };
      }
      if (typeof SL.V15StudyQuick.openStudySubmit === "function") {
        var origOpenQuick = SL.V15StudyQuick.openStudySubmit;
        SL.V15StudyQuick.openStudySubmit = function (opts) {
          if (opts && opts.fromPreStart) return origOpenQuick.apply(this, arguments);
          return openHomeStudy("note");
        };
      }
    }

    if (SL.V15MiniGames && typeof SL.V15MiniGames.sync === "function" && !SL.V15MiniGames._v18MiniHooked) {
      SL.V15MiniGames._v18MiniHooked = true;
      var origMiniSync = SL.V15MiniGames.sync;
      SL.V15MiniGames.sync = function () {
        var r = origMiniSync.apply(this, arguments);
        keepTopMinigamesButtonVisible();
        return r;
      };
    }

    if (SL.V18IslandCozy && typeof SL.V18IslandCozy.mountDock === "function" && !SL.V18IslandCozy._v18StudyHooked) {
      SL.V18IslandCozy._v18StudyHooked = true;
      var origMountDock = SL.V18IslandCozy.mountDock;
      SL.V18IslandCozy.mountDock = function () {
        var r = origMountDock.apply(this, arguments);
        ensureIslandStudyButtons();
        return r;
      };
    }

    if (SL.V16Island && typeof SL.V16Island.open === "function" && !SL.V16Island._v18StudyHooked) {
      SL.V16Island._v18StudyHooked = true;
      var origIslOpen = SL.V16Island.open;
      SL.V16Island.open = function () {
        var r = origIslOpen.apply(this, arguments);
        setTimeout(ensureIslandStudyButtons, 60);
        setTimeout(ensureIslandStudyButtons, 320);
        return r;
      };
    }

    if (SL.V17MegaHub && typeof SL.V17MegaHub.open === "function" && !SL.V17MegaHub._v18StudyHooked) {
      SL.V17MegaHub._v18StudyHooked = true;
      var origMhOpen = SL.V17MegaHub.open;
      SL.V17MegaHub.open = function () {
        var r = origMhOpen.apply(this, arguments);
        setTimeout(ensureMegaHubStudyButton, 40);
        setTimeout(ensureMegaHubStudyButton, 240);
        return r;
      };
    }

    if (SL.V16LoginGacha && typeof SL.V16LoginGacha.openLoginModal === "function" && !SL.V16LoginGacha._v18AdvHooked) {
      SL.V16LoginGacha._v18AdvHooked = true;
      var origLoginOpen = SL.V16LoginGacha.openLoginModal;
      SL.V16LoginGacha.openLoginModal = function () {
        var r = origLoginOpen.apply(this, arguments);
        ensureLoginAdventureButton();
        setTimeout(ensureLoginAdventureButton, 30);
        return r;
      };
    }

    var pk = SL.V14StudyPark || SL.V14Park;
    if (pk && !pk._v18StudyRestoreHooked) {
      pk._v18StudyRestoreHooked = true;
      if (typeof pk.open === "function") {
        var origPkOpen = pk.open;
        pk.open = function (tab) {
          if (tab === "sheet") sheetTabUnlocked = false;
          var res = origPkOpen.apply(this, arguments);
          if (res !== false) {
            elevateStudyModalZIndex();
            enforceSheetTabLock();
            setTimeout(function () {
              elevateStudyModalZIndex();
              ensureParkStudyButtons();
              injectNoteSummaryBar();
              enforceSheetTabLock();
            }, 20);
            syncBattleGuardNow();
          }
          return res;
        };
      }
      if (typeof pk.close === "function") {
        var origPkClose = pk.close;
        pk.close = function () {
          sheetTabUnlocked = false;
          try { if (typeof pk.saveData === "function") pk.saveData(); } catch (_) { void _; }
          var res = origPkClose.apply(this, arguments);
          setTimeout(syncBattleGuardNow, 30);
          setTimeout(syncAllEntryPoints, 40);
          return res;
        };
      }
    }
  }

  function observeModalAndTopbar() {
    if (typeof document === "undefined" || typeof MutationObserver !== "function") return;
    ["btn-top-study", "btn-top-minigames"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el._v18VisObs) {
        el._v18VisObs = true;
        var obs = new MutationObserver(function () {
          if (el.classList.contains("hidden")) el.classList.remove("hidden");
        });
        obs.observe(el, { attributes: true, attributeFilter: ["class"] });
      }
    });

    if (document.body && !document.body._v18StudyBodyObs) {
      document.body._v18StudyBodyObs = true;
      var bodySyncTimer = null;
      var bodySyncBusy = false;
      var bodyObs = null;

      function runBodySync() {
        bodySyncTimer = null;
        if (bodySyncBusy) return;
        bodySyncBusy = true;
        try {
          var m = document.getElementById("v14-study-park-modal");
          if (m && m.classList && m.classList.contains("open")) {
            elevateStudyModalZIndex();
            dedupeParkTabs(m);
            ensureParkStudyButtons();
            enforceSheetTabLock();
            var active = m.querySelector(".v14-pk-tabs .v14-pk-tab.active");
            if (active && active.getAttribute("data-tab") === "note" && !m.querySelector("#" + SUMMARY_ID)) {
              injectNoteSummaryBar();
            }
          }
          if (document.getElementById("v16-island-modal") || document.querySelector(".v16-isl-ov")) {
            ensureIslandStudyButtons();
          }
          if (document.getElementById("v17-megahub-modal")) {
            ensureMegaHubStudyButton();
          }
          if (document.getElementById("v16-login-modal")) {
            ensureLoginAdventureButton();
          }
          if (document.getElementById("v14-tts-pill") || document.getElementById("v14-tts-spd-pop")) {
            syncTtsPillPosition();
          }
        } finally {
          if (bodyObs && typeof bodyObs.takeRecords === "function") {
            try { bodyObs.takeRecords(); } catch (_) { void _; }
          }
          bodySyncBusy = false;
        }
      }

      bodyObs = new MutationObserver(function () {
        if (bodySyncBusy || bodySyncTimer) return;
        bodySyncTimer = setTimeout(runBodySync, 30);
      });
      bodyObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
  }

  function boot() {
    ensureStyles();
    installEscapeIsolation();
    hookDependencies();
    syncAllEntryPoints();
    observeModalAndTopbar();

    setTimeout(function () {
      hookDependencies();
      syncAllEntryPoints();
      observeModalAndTopbar();
    }, 520);

    var iv = setInterval(syncAllEntryPoints, 800);
    if (iv && iv.unref) iv.unref();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else setTimeout(boot, 40);
  }

  SL.V18HomeStudyRestore = {
    _ver: 7,
    openHomeStudy: openHomeStudy,
    openSheetAdminModal: openSheetAdminModal,
    closeSheetAdminModal: closeSheetAdminModal,
    verifyAdminPass: verifyAdminPass,
    enforceSheetTabLock: enforceSheetTabLock,
    lockSheetTab: lockSheetTab,
    isSheetTabUnlocked: function () { return !!sheetTabUnlocked; },
    getStudySnapshot: getStudySnapshot,
    getHeaderSafeBottom: getHeaderSafeBottom,
    syncTtsPillPosition: syncTtsPillPosition,
    keepTopStudyButtonVisible: keepTopStudyButtonVisible,
    keepTopMinigamesButtonVisible: keepTopMinigamesButtonVisible,
    ensureTitleStudyButton: ensureTitleStudyButton,
    ensureTitleSheetAdminButton: ensureTitleSheetAdminButton,
    ensureIslandStudyButtons: ensureIslandStudyButtons,
    ensureMegaHubStudyButton: ensureMegaHubStudyButton,
    ensureParkStudyButtons: ensureParkStudyButtons,
    ensureLoginAdventureButton: ensureLoginAdventureButton,
    injectNoteSummaryBar: injectNoteSummaryBar
  };
})();
