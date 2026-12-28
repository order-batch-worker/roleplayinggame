/* === Star Lineage DX Phase 51B: Render Frame-Budget Optimization, Offline Slimming Telemetry, Maintenance Audit & Alt+Shift+1 Hub === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18Phase51PerfAuditOpsPro && SL.V18Phase51PerfAuditOpsPro._ver >= 1) return;

  var PREF_KEY = "sl_v18_p51_perf_ops_v1";
  var MODAL_ID = "v18-p51-perf-audit-modal";
  var STYLE_ID = "v18-p51-perf-audit-style";
  var RENDER_PRESETS = {
    balanced: { id: "balanced", label: "標準バランス (60fps目標)", targetFps: 60, frameBudgetMs: 18, liteRender: false, throttleMode: "auto" },
    school_eco: { id: "school_eco", label: "学校端末省電力 (30fps)", targetFps: 30, frameBudgetMs: 34, liteRender: true, throttleMode: "balanced" },
    ultra_lite: { id: "ultra_lite", label: "超軽量オフライン (20fps)", targetFps: 20, frameBudgetMs: 50, liteRender: true, throttleMode: "eco" }
  };

  var _rt = {
    presetId: "balanced",
    autoDemote: true,
    samples: [],
    overBudgetStreak: 0,
    paused: false,
    pauseCount: 0,
    lastAudit: null
  };

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function loadPerfPrefs() {
    try {
      if (typeof localStorage === "undefined") return { presetId: _rt.presetId, autoDemote: _rt.autoDemote };
      var raw = localStorage.getItem(PREF_KEY);
      if (!raw) return { presetId: _rt.presetId, autoDemote: _rt.autoDemote };
      var p = JSON.parse(raw);
      return {
        presetId: RENDER_PRESETS[p.presetId] ? p.presetId : "balanced",
        autoDemote: p.autoDemote !== false
      };
    } catch (_) {
      return { presetId: _rt.presetId, autoDemote: _rt.autoDemote };
    }
  }
  function savePerfPrefs(p) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(PREF_KEY, JSON.stringify(p));
    } catch (_) { void _; }
  }
  function getRenderPreset(id) {
    return RENDER_PRESETS[id] || RENDER_PRESETS[_rt.presetId] || RENDER_PRESETS.balanced;
  }
  function applyRenderPreset(presetId, opts) {
    var o = opts || {};
    var preset = RENDER_PRESETS[presetId] || RENDER_PRESETS.balanced;
    _rt.presetId = preset.id;
    if (o.autoDemote != null) _rt.autoDemote = !!o.autoDemote;
    savePerfPrefs({ presetId: _rt.presetId, autoDemote: _rt.autoDemote });
    try {
      if (typeof document !== "undefined" && document.body) {
        document.body._v18RenderPreset = preset.id;
        document.body._v18TargetFps = preset.targetFps;
      }
      if (SL.V18Phase49LessonOpsLitePro && typeof SL.V18Phase49LessonOpsLitePro.setLitePrefs === "function") {
        SL.V18Phase49LessonOpsLitePro.setLitePrefs({ liteRender: preset.liteRender, syncUd: false });
      }
      if (SL.V18Phase50RaidPerfOpsPro && typeof SL.V18Phase50RaidPerfOpsPro.setThrottlePrefs === "function") {
        SL.V18Phase50RaidPerfOpsPro.setThrottlePrefs({ mode: preset.throttleMode, autoThrottle: _rt.autoDemote });
      }
    } catch (_) { void _; }
    return { ok: true, preset: preset, autoDemote: _rt.autoDemote };
  }
  function evaluateFrameBudget(frameMs, opts) {
    var o = opts || {};
    var ms = Math.max(1, Number(frameMs) || 16);
    var preset = getRenderPreset(_rt.presetId);
    _rt.samples.push(ms);
    if (_rt.samples.length > 20) _rt.samples.shift();
    if (ms > preset.frameBudgetMs) _rt.overBudgetStreak++;
    else _rt.overBudgetStreak = 0;

    var demoted = false;
    var allowDemote = o.autoDemote != null ? !!o.autoDemote : _rt.autoDemote;
    if (allowDemote && _rt.overBudgetStreak >= 5) {
      if (_rt.presetId === "balanced") {
        applyRenderPreset("school_eco");
        demoted = true;
        _rt.overBudgetStreak = 0;
      } else if (_rt.presetId === "school_eco") {
        applyRenderPreset("ultra_lite");
        demoted = true;
        _rt.overBudgetStreak = 0;
      }
    }
    var sum = 0;
    for (var i = 0; i < _rt.samples.length; i++) sum += _rt.samples[i];
    var avgMs = Math.round((sum / _rt.samples.length) * 10) / 10;
    var estFps = Math.min(60, Math.max(1, Math.round(1000 / Math.max(1, avgMs))));
    return {
      ok: true,
      avgMs: avgMs,
      estimatedFps: estFps,
      overBudgetStreak: _rt.overBudgetStreak,
      presetId: _rt.presetId,
      demoted: demoted,
      paused: _rt.paused
    };
  }
  function handleVisibilityChange(hidden) {
    var isHidden = !!hidden;
    _rt.paused = isHidden;
    if (isHidden) {
      _rt.pauseCount++;
      try {
        if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
          window.speechSynthesis.cancel();
        }
      } catch (_) { void _; }
    }
    try {
      if (typeof document !== "undefined" && document.body) {
        document.body._v18RenderPaused = _rt.paused;
      }
    } catch (_) { void _; }
    return { ok: true, paused: _rt.paused, pauseCount: _rt.pauseCount };
  }
  function runMaintenanceAudit() {
    var lazyOk = true;
    var lazyDetail = null;
    if (SL.V18Phase50RaidPerfOpsPro && typeof SL.V18Phase50RaidPerfOpsPro.inspectLazyPackIntegrity === "function") {
      try {
        lazyDetail = SL.V18Phase50RaidPerfOpsPro.inspectLazyPackIntegrity();
        lazyOk = !!(lazyDetail && lazyDetail.ok);
      } catch (_) { lazyOk = false; }
    }
    var storageKeys = 0;
    var storageBytes = 0;
    try {
      if (typeof localStorage !== "undefined") {
        storageKeys = localStorage.length || 0;
        for (var i = 0; i < storageKeys; i++) {
          var k = localStorage.key(i);
          if (k) {
            var v = localStorage.getItem(k) || "";
            storageBytes += (k.length + v.length) * 2;
          }
        }
      }
    } catch (_) { void _; }
    var storageKb = Math.round((storageBytes / 1024) * 10) / 10;
    var bundleStats = SL._bundleBuildStats || null;
    var warnings = [];
    if (!lazyOk) warnings.push("遅延パック整合異常を検出しました");
    if (storageKb > 3500) warnings.push("localStorage使用量が3.5MBを超えています");
    if (bundleStats && bundleStats.compactedBytes > bundleStats.rawBytes) warnings.push("軽量化後サイズが元サイズを超過しています");
    var hooks = {
      p51aSaveMerge: !!(SL.V18SaveTransfer && SL.V18SaveTransfer._p51aHooked),
      p51aTeacherClean: !!(SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro._p51aCleanHooked),
      p51bLauncher: !!(SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro._p51bHooked),
      p51bPerfDiag: !!(SL.V18PerfDiagnostics && SL.V18PerfDiagnostics._p51bHooked)
    };
    var rep = {
      ok: lazyOk && warnings.length === 0,
      lazyPackOk: lazyOk,
      lazyDetail: lazyDetail,
      storageKeys: storageKeys,
      storageKb: storageKb,
      renderPreset: _rt.presetId,
      paused: _rt.paused,
      pauseCount: _rt.pauseCount,
      bundleStats: bundleStats,
      edition: SL._APP_EDITION || "school-main",
      homeStudyOnly: !!SL._HOME_STUDY_ONLY,
      hooks: hooks,
      warnings: warnings,
      auditedAt: new Date().toISOString()
    };
    _rt.lastAudit = rep;
    return rep;
  }

  /* === 2. Modal Hub (Alt+Shift+1), Launcher Tiles, Safe Escape & PerfDiagnostics === */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482320;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;}" +
      "#" + MODAL_ID + " .p51b-card{width:100%;max-width:740px;max-height:90vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #34d399;border-radius:14px;padding:16px;}" +
      "#" + MODAL_ID + " .p51b-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;}" +
      "#" + MODAL_ID + " .p51b-tabs button{padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;}" +
      "#" + MODAL_ID + " .p51b-tabs button.active{background:#059669;border-color:#6ee7b7;}";
    document.head.appendChild(st);
  }
  function closeOpsHubModal() {
    var el = typeof document !== "undefined" ? document.getElementById(MODAL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function closeOtherModals() {
    if (SL.V18Phase51HomeUxPortfolioPro && typeof SL.V18Phase51HomeUxPortfolioPro.closeModal === "function") SL.V18Phase51HomeUxPortfolioPro.closeModal();
    if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.closeModal === "function") SL.V18Phase50PortfolioRemedialPro.closeModal();
    if (SL.V18Phase50RaidPerfOpsPro && typeof SL.V18Phase50RaidPerfOpsPro.closeOpsHubModal === "function") SL.V18Phase50RaidPerfOpsPro.closeOpsHubModal();
  }
  function openOpsHubModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    closeOtherModals();
    closeOpsHubModal();
    var active = tab || "audit";
    var audit = runMaintenanceAudit();
    var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
    var mkBtn = function (id, txt, cls) { var bt = document.createElement("button"); bt.type = "button"; bt.id = id; if (cls) bt.className = cls; bt.textContent = txt; return bt; };
    var root = document.createElement("div");
    root.id = MODAL_ID;
    var card = document.createElement("div"); card.className = "p51b-card";
    var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    var hdB = document.createElement("b"); hdB.textContent = "🛠️ 省電力・動作チェック";
    hd.appendChild(hdB); hd.appendChild(mkBtn("v18-p51b-close", "閉じる")); card.appendChild(hd);
    var tabs = document.createElement("div"); tabs.className = "p51b-tabs";
    tabs.appendChild(mkBtn("v18-p51b-tab-audit", "🔍 保守統合監査", active === "audit" ? "active" : ""));
    tabs.appendChild(mkBtn("v18-p51b-tab-render", "⚡ 描画フレーム予算", active === "render" ? "active" : ""));
    card.appendChild(tabs);
    var bodyEl = document.createElement("div");
    if (active === "render") {
      var p = document.createElement("p"); p.appendChild(mkTxt("現在の描画プリセット: "));
      var pb = document.createElement("b"); pb.textContent = String(getRenderPreset(_rt.presetId).label || "");
      p.appendChild(pb); bodyEl.appendChild(p);
      var row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";
      row.appendChild(mkBtn("v18-p51b-pre-bal", "標準バランス (60fps)"));
      row.appendChild(mkBtn("v18-p51b-pre-eco", "学校端末省電力 (30fps)"));
      row.appendChild(mkBtn("v18-p51b-pre-lit", "超軽量オフライン (20fps)"));
      bodyEl.appendChild(row);
    } else {
      var bText = audit.bundleStats ? ("削減量: " + Math.round((audit.bundleStats.savedBytes || 0) / 1024) + " KB (" + (audit.bundleStats.savedPct || 0) + "%)") : "Web配信モード（オフライン統計はオフライン版で計測）";
      var ul = document.createElement("ul");
      var li0 = document.createElement("li"); li0.appendChild(mkTxt("監査ステータス: "));
      var b0 = document.createElement("b"); b0.textContent = audit.ok ? "正常 (OK)" : "要注意"; li0.appendChild(b0); ul.appendChild(li0);
      var items = [
        "エディション: " + String(audit.edition) + " (家庭学習専用=" + String(audit.homeStudyOnly) + ")",
        "遅延パック整合: " + (audit.lazyPackOk ? "OK" : "異常"),
        "localStorage使用量: " + audit.storageKb + " KB (" + audit.storageKeys + "キー)",
        "オフライン軽量化統計: " + bText
      ];
      for (var ii = 0; ii < items.length; ii++) { var li = document.createElement("li"); li.textContent = items[ii]; ul.appendChild(li); }
      bodyEl.appendChild(ul);
      bodyEl.appendChild(mkBtn("v18-p51b-go-p51a", "🌟 10分チャレンジ＆授業ポートフォリオを開く"));
    }
    card.appendChild(bodyEl); root.appendChild(card);

    function bind(sel, fn) { var b = root.querySelector(sel); if (b) b.addEventListener("click", fn); }
    bind("#v18-p51b-close", closeOpsHubModal);
    bind("#v18-p51b-tab-audit", function () { openOpsHubModal("audit"); });
    bind("#v18-p51b-tab-render", function () { openOpsHubModal("render"); });
    bind("#v18-p51b-pre-bal", function () { applyRenderPreset("balanced"); openOpsHubModal("render"); });
    bind("#v18-p51b-pre-eco", function () { applyRenderPreset("school_eco"); openOpsHubModal("render"); });
    bind("#v18-p51b-pre-lit", function () { applyRenderPreset("ultra_lite"); openOpsHubModal("render"); });
    bind("#v18-p51b-go-p51a", function () {
      if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.openModal("daily");
    });
    document.body.appendChild(root);
    return root;
  }

  function injectLauncherTiles() {
    if (typeof document === "undefined") return;
    var modal = document.getElementById("v18-p46-launcher-modal");
    if (!modal) return;
    var grid = modal.querySelector(".v18-p46-grid") || modal;
    function addTile(id, title, sub, onClick) {
      if (document.getElementById(id)) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "v18-p46-tile";
      var tb = document.createElement("b"); tb.textContent = title;
      btn.appendChild(tb);
      btn.appendChild(typeof document.createTextNode === "function" ? document.createTextNode(sub) : (function () { var sp = document.createElement("span"); sp.textContent = sub; return sp; })());
      btn.addEventListener("click", onClick);
      grid.appendChild(btn);
    }
    addTile("v18-p51-go-home", "⏱️ 10分チャレンジ＆授業ポートフォリオ", "スタンプ・SLCFG51・3段階ヒント", function () {
      if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.openModal("daily");
    });
    addTile("v18-p51-go-hub", "🛠️ Phase 51 軽量描画＆保守監査", "フレーム予算・オフライン統計 (Alt+Shift+1)", function () {
      openOpsHubModal("audit");
    });
  }
  function installLauncherHook() {
    if (!SL.V18Phase46RpgUxPro || typeof SL.V18Phase46RpgUxPro.openLauncherModal !== "function" || SL.V18Phase46RpgUxPro._p51bHooked) return false;
    var orig = SL.V18Phase46RpgUxPro.openLauncherModal;
    SL.V18Phase46RpgUxPro.openLauncherModal = function () {
      var res = orig.apply(this, arguments);
      injectLauncherTiles();
      return res;
    };
    SL.V18Phase46RpgUxPro._p51bHooked = true;
    return true;
  }
  function installPerfDiagnosticsHook() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function" || SL.V18PerfDiagnostics._p51bHooked) return false;
    var orig = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () {
      var res = orig.apply(this, arguments) || {};
      var aud = runMaintenanceAudit();
      res.phase51 = {
        ok: true,
        renderPreset: _rt.presetId,
        paused: _rt.paused,
        pauseCount: _rt.pauseCount,
        auditOk: aud.ok,
        storageKb: aud.storageKb,
        homeStudyOnly: aud.homeStudyOnly,
        bundleSavedBytes: aud.bundleStats ? (aud.bundleStats.savedBytes || 0) : 0
      };
      return res;
    };
    SL.V18PerfDiagnostics._p51bHooked = true;
    return true;
  }
  function installTeacherCleanupHook() {
    if (!SL.V18Phase46SchoolPro || typeof SL.V18Phase46SchoolPro.clearTeacherMemory !== "function" || SL.V18Phase46SchoolPro._p51bCleanHooked) return false;
    var orig = SL.V18Phase46SchoolPro.clearTeacherMemory;
    SL.V18Phase46SchoolPro.clearTeacherMemory = function () {
      _rt.lastAudit = null;
      return orig.apply(this, arguments);
    };
    SL.V18Phase46SchoolPro._p51bCleanHooked = true;
    return true;
  }
  function installListeners() {
    if (typeof document === "undefined" || document._v18P51bBound) return;
    document.addEventListener("keydown", function (e) {
      if (!e) return;
      if (e.altKey && e.shiftKey && (e.key === "1" || e.key === "!")) {
        openOpsHubModal("audit");
        return;
      }
      if (e.key === "Escape") {
        var tag = e.target && e.target.tagName ? String(e.target.tagName).toUpperCase() : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        closeOpsHubModal();
        if (SL.V18Phase51HomeUxPortfolioPro) SL.V18Phase51HomeUxPortfolioPro.closeModal();
      }
    });
    document.addEventListener("visibilitychange", function () {
      handleVisibilityChange(!!document.hidden);
    });
    document._v18P51bBound = true;
  }

  var initPrefs = loadPerfPrefs();
  _rt.presetId = initPrefs.presetId;
  _rt.autoDemote = initPrefs.autoDemote;

  SL.V18Phase51PerfAuditOpsPro = {
    _ver: 1, MODAL_ID: MODAL_ID, PREF_KEY: PREF_KEY, RENDER_PRESETS: RENDER_PRESETS,
    loadPerfPrefs: loadPerfPrefs, getRenderPreset: getRenderPreset,
    applyRenderPreset: applyRenderPreset, evaluateFrameBudget: evaluateFrameBudget,
    handleVisibilityChange: handleVisibilityChange, runMaintenanceAudit: runMaintenanceAudit,
    openOpsHubModal: openOpsHubModal, closeOpsHubModal: closeOpsHubModal,
    injectLauncherTiles: injectLauncherTiles
  };

  installLauncherHook();
  installPerfDiagnosticsHook();
  installTeacherCleanupHook();
  installListeners();
})();
