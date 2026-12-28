/* === Star Lineage DX Phase 50B: SLRD50 Class Raid Gimmicks, Render Throttling, Lazy-Pack Integrity & Alt+0 Hub === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18Phase50RaidPerfOpsPro && SL.V18Phase50RaidPerfOpsPro._ver >= 1) return;

  var RAID50_KEY = "sl_v18_p50_class_raid_v1";
  var THROTTLE_KEY = "sl_v18_p50_render_throttle_v1";
  var MODAL_ID = "v18-p50-raid-perf-modal";
  var STYLE_ID = "v18-p50b-style";
  var RAID_PREFIX = "SLRD50-";
  var EXPECTED_LAZY_PACKS = 35;

  var RAID_BOSSES_50 = [
    {
      id: "star_citadel_50", name: "星冠の防塞ガーディアン", maxHp: 1200,
      weakAspect: "model", weakUnitHint: "図や式でモデル化するとブレイク！",
      phases: [
        { phase: 1, minPct: 60, name: "標準バリア", mult: 1.0 },
        { phase: 2, minPct: 30, name: "弱点単元ブレイク", mult: 1.8 },
        { phase: 3, minPct: 0, name: "三代共鳴フィナーレ", mult: 2.2 }
      ]
    },
    {
      id: "wisdom_eclipse_50", name: "知恵蝕のクロノス", maxHp: 1800,
      weakAspect: "cause", weakUnitHint: "根拠・理由をつなぐと大ブレイク！",
      phases: [
        { phase: 1, minPct: 60, name: "思考迷宮バリア", mult: 1.0 },
        { phase: 2, minPct: 30, name: "根拠ブレイク", mult: 1.8 },
        { phase: 3, minPct: 0, name: "協働スターバースト", mult: 2.2 }
      ]
    }
  ];

  var frameSamples = [];
  var lastAllowedRenderMs = 0;
  var teacherMemory = { lastRaidCode: "", lastRaidAgg: null };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeJsonParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }
  function lsGet(k) {
    try { return typeof localStorage !== "undefined" ? localStorage.getItem(k) : null; } catch (_) { return null; }
  }
  function lsSet(k, v) {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(k, v); return true; } catch (_) { return false; }
  }
  function sanitizeText(s, maxLen) {
    return String(s == null ? "" : s).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "").replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, "[tel]").trim().slice(0, maxLen || 80);
  }
  function fnv1aHex(str) {
    var h = 2166136261, s = String(str || "");
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }
  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function utf8ToB64Url(str) {
    var utf8 = unescape(encodeURIComponent(String(str || "")));
    if (typeof btoa === "function") return btoa(utf8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    var out = "", i = 0;
    while (i < utf8.length) {
      var c1 = utf8.charCodeAt(i++) & 255;
      var has2 = i < utf8.length, c2 = has2 ? (utf8.charCodeAt(i++) & 255) : 0;
      var has3 = i < utf8.length, c3 = has3 ? (utf8.charCodeAt(i++) & 255) : 0;
      out += B64_CHARS[c1 >> 2] + B64_CHARS[((c1 & 3) << 4) | (c2 >> 4)] + (has2 ? B64_CHARS[((c2 & 15) << 2) | (c3 >> 6)] : "") + (has3 ? B64_CHARS[c3 & 63] : "");
    }
    return out.replace(/\+/g, "-").replace(/\//g, "_");
  }
  function b64UrlToUtf8(b64url) {
    var b64 = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/]/g, "");
    if (typeof atob === "function") {
      while (b64.length % 4) b64 += "=";
      return decodeURIComponent(escape(atob(b64)));
    }
    var bytes = "", i = 0;
    while (i < b64.length) {
      var e1 = B64_CHARS.indexOf(b64[i++]), e2 = B64_CHARS.indexOf(b64[i++]);
      var e3 = i < b64.length ? B64_CHARS.indexOf(b64[i++]) : -1;
      var e4 = i < b64.length ? B64_CHARS.indexOf(b64[i++]) : -1;
      bytes += String.fromCharCode((e1 << 2) | (e2 >> 4));
      if (e3 >= 0) bytes += String.fromCharCode(((e2 & 15) << 4) | (e3 >> 2));
      if (e4 >= 0) bytes += String.fromCharCode(((e3 & 3) << 6) | e4);
    }
    return decodeURIComponent(escape(bytes));
  }

  /* === 1. SLRD50 Class Raid Boss Gimmicks === */
  function findBoss(bossId) {
    return RAID_BOSSES_50.filter(function (b) { return b.id === bossId; })[0] || RAID_BOSSES_50[0];
  }
  function getBossPhase(boss, currentHp) {
    var pct = boss.maxHp > 0 ? Math.max(0, (currentHp / boss.maxHp) * 100) : 0;
    if (pct > 60) return boss.phases[0];
    if (pct > 30) return boss.phases[1];
    return boss.phases[2];
  }
  function encodeRaid50Code(input) {
    if (SL._HOME_STUDY_ONLY) return { ok: false, error: "disabled_in_home_study_edition" };
    var inp = input || {};
    var boss = findBoss(inp.bossId);
    var baseDmg = Math.max(10, Math.min(400, Math.round(Number(inp.damage) || (Number(inp.correctCount || 1) * 35 + Number(inp.streak || 0) * 10))));
    var aspect = sanitizeText(inp.aspect || "structure", 24) || "structure";
    var payload = {
      v: 50,
      cid: sanitizeText(inp.cid || ("rd50_" + fnv1aHex((inp.teamName || "team") + "|" + (inp.unitName || "") + "|" + Date.now() + "|" + baseDmg)), 48),
      bossId: boss.id,
      teamName: sanitizeText(inp.teamName || "星渡り班", 32),
      unitName: sanitizeText(inp.unitName || "総合単元", 60),
      aspect: aspect,
      baseDamage: baseDmg,
      correctCount: Math.max(0, Math.min(100, Math.round(Number(inp.correctCount) || 1))),
      streak: Math.max(0, Math.min(50, Math.round(Number(inp.streak) || 0))),
      isWeakBreak: !!inp.isWeakBreak || aspect === boss.weakAspect,
      ts: Number(inp.ts) || Date.now()
    };
    var b64 = utf8ToB64Url(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLRD50");
    var code = RAID_PREFIX + b64 + "." + sig;
    teacherMemory.lastRaidCode = code;
    return { ok: true, code: code, sig: sig, payload: payload };
  }
  function decodeRaid50Code(rawCode) {
    var s = String(rawCode || "").trim();
    if (s.indexOf(RAID_PREFIX) === 0) {
      var body = s.slice(RAID_PREFIX.length);
      var dot = body.lastIndexOf(".");
      if (dot <= 0) return { ok: false, error: "malformed_code" };
      var b64 = body.slice(0, dot), sig = body.slice(dot + 1);
      if (fnv1aHex(b64 + "|SLRD50") !== sig) return { ok: false, error: "checksum_mismatch" };
      try {
        var p = JSON.parse(b64UrlToUtf8(b64));
        if (!p || p.v !== 50) return { ok: false, error: "invalid_payload" };
        p.teamName = sanitizeText(p.teamName || "星渡り班", 32);
        p.unitName = sanitizeText(p.unitName || "単元", 60);
        return { ok: true, compat: "SLRD50", payload: p };
      } catch (_) {
        return { ok: false, error: "decode_failed" };
      }
    }
    if (s.indexOf("SLRD49-") === 0 && SL.V18Phase49InquiryRelayPro && typeof SL.V18Phase49InquiryRelayPro.decodeRaidContributionCode === "function") {
      var r49 = SL.V18Phase49InquiryRelayPro.decodeRaidContributionCode(s);
      if (!r49 || !r49.ok) return r49 || { ok: false, error: "compat49_failed" };
      var p49 = r49.payload || {};
      return {
        ok: true,
        compat: "SLRD49",
        payload: {
          cid: p49.cid || ("rd49_" + fnv1aHex(s)),
          bossId: p49.bossId || RAID_BOSSES_50[0].id,
          teamName: sanitizeText(p49.team || p49.teamName || "学級チーム", 32),
          unitName: sanitizeText(p49.unitName || p49.unit || "復習単元", 60),
          aspect: sanitizeText(p49.aspect || "structure", 24),
          baseDamage: Math.max(10, Math.min(400, Number(p49.damage) || 60)),
          correctCount: Number(p49.correctCount) || 1,
          streak: Number(p49.streak) || 0,
          isWeakBreak: false
        }
      };
    }
    return { ok: false, error: "unsupported_prefix" };
  }
  function aggregateClassRaid50(codes, bossId) {
    var boss = findBoss(bossId);
    var hp = boss.maxHp, seen = {}, validCount = 0, rejected = 0, weakBreakHits = 0, totalDamage = 0;
    var aspectCounts = {}, phaseHistory = [getBossPhase(boss, hp).phase], contribLog = [];
    (Array.isArray(codes) ? codes : []).forEach(function (c) {
      var dec = decodeRaid50Code(c);
      if (!dec.ok) { rejected++; return; }
      var p = dec.payload;
      var cid = p.cid || fnv1aHex(c);
      if (seen[cid]) return;
      seen[cid] = true;
      validCount++;
      var ph = getBossPhase(boss, hp);
      var mult = 1.0;
      var broke = false;
      if (ph.phase === 2 && (p.isWeakBreak || p.aspect === boss.weakAspect)) { mult = ph.mult; broke = true; weakBreakHits++; }
      else if (ph.phase === 3) { mult = ph.mult; if (p.isWeakBreak || p.aspect === boss.weakAspect) weakBreakHits++; }
      else if (p.isWeakBreak || p.aspect === boss.weakAspect) { mult = 1.25; broke = true; weakBreakHits++; }
      var dealt = Math.round((Number(p.baseDamage) || 40) * mult);
      hp = Math.max(0, hp - dealt);
      totalDamage += dealt;
      aspectCounts[p.aspect] = (aspectCounts[p.aspect] || 0) + 1;
      var nextPh = getBossPhase(boss, hp).phase;
      if (phaseHistory[phaseHistory.length - 1] !== nextPh) phaseHistory.push(nextPh);
      contribLog.push({ cid: cid, compat: dec.compat, teamName: p.teamName, dealt: dealt, phase: ph.phase, broke: broke });
    });
    var coopBadges = [];
    if (weakBreakHits >= 1) coopBadges.push("弱点ブレイク協働");
    if (Object.keys(aspectCounts).length >= 3) coopBadges.push("多観点リレー達成");
    if (hp === 0) coopBadges.push("ボス討伐クリア");
    var agg = {
      ok: true, bossId: boss.id, bossName: boss.name, maxHp: boss.maxHp, remainingHp: hp,
      totalDamage: totalDamage, currentPhase: getBossPhase(boss, hp).phase, phaseHistory: phaseHistory,
      validCount: validCount, rejectedCount: rejected, weakBreakHits: weakBreakHits,
      aspectCounts: aspectCounts, coopBadges: coopBadges, cleared: hp === 0, log: contribLog
    };
    teacherMemory.lastRaidAgg = agg;
    lsSet(RAID50_KEY, JSON.stringify({ bossId: boss.id, remainingHp: hp, validCount: validCount, cleared: hp === 0 }));
    return agg;
  }

  /* === 2. Render Throttling Optimization & Frame Monitor === */
  function defaultThrottlePrefs() {
    return { mode: "auto", targetFps: 30, autoThrottle: true, disableParticles: false, effectiveMode: "balanced" };
  }
  function loadThrottlePrefs() {
    var p = safeJsonParse(lsGet(THROTTLE_KEY), null);
    return p && typeof p === "object" ? Object.assign(defaultThrottlePrefs(), p) : defaultThrottlePrefs();
  }
  function resolveModeConfig(mode) {
    if (mode === "eco") return { targetFps: 20, disableParticles: true, effectiveMode: "eco" };
    if (mode === "standard") return { targetFps: 60, disableParticles: false, effectiveMode: "standard" };
    if (mode === "balanced") return { targetFps: 30, disableParticles: false, effectiveMode: "balanced" };
    return { targetFps: 30, disableParticles: false, effectiveMode: "balanced" };
  }
  function applyThrottleDomState(prefs) {
    if (typeof document === "undefined" || !document.body) return;
    var mode = (prefs && prefs.effectiveMode) || (prefs && prefs.mode) || "balanced";
    document.body._v18ThrottleMode = mode;
    try { if (document.body.setAttribute) document.body.setAttribute("data-v18-throttle", mode); } catch (_) { void _; }
    try { if (document.body.classList) document.body.classList.toggle("v18-throttle-eco", mode === "eco"); } catch (_) { void _; }
  }
  function setThrottlePrefs(patch) {
    var cur = loadThrottlePrefs();
    var next = Object.assign({}, cur, patch || {});
    var mc = resolveModeConfig(next.mode);
    if (!patch || patch.targetFps == null) next.targetFps = mc.targetFps;
    if (!patch || patch.disableParticles == null) next.disableParticles = mc.disableParticles;
    next.effectiveMode = mc.effectiveMode;
    lsSet(THROTTLE_KEY, JSON.stringify(next));
    applyThrottleDomState(next);
    if (next.effectiveMode === "eco") {
      try {
        if (SL.V18Phase49LessonOpsLitePro && typeof SL.V18Phase49LessonOpsLitePro.setLitePrefs === "function") {
          SL.V18Phase49LessonOpsLitePro.setLitePrefs({ liteRender: true, syncUd: false });
        }
      } catch (_) { void _; }
    }
    return next;
  }
  function recordFrameSample(frameMs) {
    var ms = Math.max(1, Math.min(2000, Number(frameMs) || 16.7));
    frameSamples.push(ms);
    if (frameSamples.length > 60) frameSamples.shift();
    var sorted = frameSamples.slice().sort(function (a, b) { return a - b; });
    var sum = frameSamples.reduce(function (acc, x) { return acc + x; }, 0);
    var avgMs = Math.round((sum / frameSamples.length) * 10) / 10;
    var p95Ms = Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] * 10) / 10;
    var estFps = avgMs > 0 ? Math.round((1000 / avgMs) * 10) / 10 : 60;
    var dropped = frameSamples.filter(function (x) { return x > 50; }).length;
    var prefs = loadThrottlePrefs();
    var autoTriggered = false;
    if (prefs.autoThrottle && frameSamples.length >= 6 && p95Ms > 50 && prefs.effectiveMode !== "eco") {
      prefs.effectiveMode = "eco";
      prefs.targetFps = 20;
      prefs.disableParticles = true;
      lsSet(THROTTLE_KEY, JSON.stringify(prefs));
      applyThrottleDomState(prefs);
      autoTriggered = true;
    }
    return { samples: frameSamples.length, avgMs: avgMs, p95Ms: p95Ms, estFps: estFps, droppedFrames: dropped, effectiveMode: prefs.effectiveMode, autoTriggered: autoTriggered };
  }
  function shouldAllowRenderFrame(nowMs) {
    var prefs = loadThrottlePrefs();
    var fps = Math.max(10, Math.min(60, Number(prefs.targetFps) || 30));
    var minInterval = 1000 / fps;
    var now = typeof nowMs === "number" ? nowMs : Date.now();
    if (now - lastAllowedRenderMs >= minInterval - 0.5) {
      lastAllowedRenderMs = now;
      return true;
    }
    return false;
  }

  /* === 3. Lazy-Pack Integrity Audit === */
  function inspectLazyPackIntegrity() {
    var inlineNodes = [];
    try {
      if (typeof document !== "undefined" && document.querySelectorAll) {
        inlineNodes = Array.prototype.slice.call(document.querySelectorAll('script[type="application/x-sl-pack"][data-pack-src]'));
      }
    } catch (_) { void _; }
    var seen = {}, duplicates = [];
    inlineNodes.forEach(function (n) {
      var raw = String((n.getAttribute && n.getAttribute("data-pack-src")) || "").replace(/^\.\.\//, "");
      if (!raw) return;
      if (seen[raw]) duplicates.push(raw);
      seen[raw] = true;
    });
    var loaderState = null;
    try {
      if (SL.LazyPackLoader && typeof SL.LazyPackLoader.getState === "function") loaderState = SL.LazyPackLoader.getState();
    } catch (_) { void _; }
    var foundPacks = Object.keys(seen).length;
    var loadedCount = loaderState && typeof loaderState.loaded === "number" ? loaderState.loaded : foundPacks;
    var v11PacksLen = Array.isArray(SL.V11_PACKS) ? SL.V11_PACKS.length : 0;
    var quizPacksLen = Array.isArray(SL.QUIZ_PACKS) ? SL.QUIZ_PACKS.length : 0;
    var missingCount = foundPacks > 0 ? Math.max(0, EXPECTED_LAZY_PACKS - foundPacks) : (loaderState ? Math.max(0, (loaderState.total || EXPECTED_LAZY_PACKS) - loadedCount) : 0);
    var ok = duplicates.length === 0 && (foundPacks === 0 || foundPacks === EXPECTED_LAZY_PACKS);
    return {
      ok: ok,
      expected: EXPECTED_LAZY_PACKS,
      foundPacks: foundPacks,
      loadedCount: loadedCount,
      duplicatePacks: duplicates,
      missingCount: missingCount,
      v11PackChunks: v11PacksLen,
      quizPackChunks: quizPacksLen,
      status: ok ? "OK" : "CHECK_REQUIRED"
    };
  }

  /* === 4. Alt+0 Hub, Alt+L Integration, Safe Escape & PerfDiagnostics === */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482610;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:10px;}" +
      "#" + MODAL_ID + " .v18-p50b-box{width:min(660px,96vw);max-height:92vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #10b981;border-radius:12px;padding:12px;font-size:13px;}" +
      "#" + MODAL_ID + " .v18-p50b-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}" +
      "#" + MODAL_ID + " button{padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12px;font-weight:700;}" +
      "#" + MODAL_ID + " button.active{background:#059669;border-color:#a7f3d0;color:#fff;}";
    document.head.appendChild(st);
  }
  function closeSiblingModals() {
    ["v18-p50-portfolio-remedial-modal", "v18-p49-ops-lite-modal", "v18-p49-inquiry-relay-modal", "v18-p48-class-ops-modal", "v18-p47-cfg-repair-modal", "v18-p47-srs-cert-modal", "v18-p46-fam-collab-modal"].forEach(function (id) {
      var el = typeof document !== "undefined" ? document.getElementById(id) : null;
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }
  function closeOpsHubModal() {
    var el = typeof document !== "undefined" ? document.getElementById(MODAL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openOpsHubModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    closeSiblingModals();
    closeOpsHubModal();
    var homeOnly = !!SL._HOME_STUDY_ONLY;
    var activeTab = tab || (homeOnly ? "perf" : "raid");
    if (homeOnly && activeTab === "raid") activeTab = "perf";
    var ov = document.createElement("div");
    ov.id = MODAL_ID;

    function render(t) {
      activeTab = t;
      while (ov.firstChild) ov.removeChild(ov.firstChild);
      var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
      var mkBtn = function (id, txt, cls) { var bt = document.createElement("button"); bt.type = "button"; bt.id = id; if (cls) bt.className = cls; bt.textContent = txt; return bt; };
      var mkB = function (txt) { var bEl = document.createElement("b"); bEl.textContent = String(txt); return bEl; };
      var box = document.createElement("div"); box.className = "v18-p50b-box";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
      hd.appendChild(mkB("⚙️ 動作・表示設定")); hd.appendChild(mkBtn("v18-p50b-close", "閉じる"));
      box.appendChild(hd);
      var tabsEl = document.createElement("div"); tabsEl.className = "v18-p50b-tabs";
      if (!homeOnly) tabsEl.appendChild(mkBtn("v18-p50b-tab-raid", "🤝 学級レイド (SLRD50)", t === "raid" ? "active" : ""));
      tabsEl.appendChild(mkBtn("v18-p50b-tab-perf", "⚡ 描画スロットリング", t === "perf" ? "active" : ""));
      tabsEl.appendChild(mkBtn("v18-p50b-tab-pack", "🧩 パック整合チェック", t === "pack" ? "active" : ""));
      tabsEl.appendChild(mkBtn("v18-p50b-go-pf", "📊 ポートフォリオ/復習へ"));
      box.appendChild(tabsEl);
      if (t === "raid" && !homeOnly) {
        var b = RAID_BOSSES_50[0];
        var r1 = document.createElement("div");
        r1.appendChild(mkTxt("ボス: ")); r1.appendChild(mkB(b.name));
        r1.appendChild(mkTxt("（HP " + b.maxHp + " / " + String(b.weakUnitHint || "") + "）"));
        var r2 = document.createElement("div"); r2.style.cssText = "margin:6px 0;color:#94a3b8;";
        r2.textContent = "Phase 1: 通常 ／ Phase 2(≤60%): 弱点1.8倍 ／ Phase 3(≤30%): 共鳴2.2倍";
        var rOut = document.createElement("div"); rOut.id = "v18-p50b-rd-out"; rOut.style.cssText = "margin-top:6px;word-break:break-all;font-size:11px;color:#38bdf8;";
        box.appendChild(r1); box.appendChild(r2); box.appendChild(mkBtn("v18-p50b-gen-rd", "🤝 貢献コード生成 (SLRD50)")); box.appendChild(rOut);
      } else if (t === "perf") {
        var tp = loadThrottlePrefs();
        var p1 = document.createElement("div");
        p1.appendChild(mkTxt("現在モード: ")); p1.appendChild(mkB(tp.effectiveMode));
        p1.appendChild(mkTxt(" ／ 目標FPS: ")); p1.appendChild(mkB(tp.targetFps));
        p1.appendChild(mkTxt(" ／ パーティクル停止: ")); p1.appendChild(mkB(tp.disableParticles ? "ON" : "OFF"));
        var pRow = document.createElement("div"); pRow.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;";
        pRow.appendChild(mkBtn("v18-p50b-m-auto", "自動"));
        pRow.appendChild(mkBtn("v18-p50b-m-bal", "バランス(30fps)"));
        pRow.appendChild(mkBtn("v18-p50b-m-eco", "省電力(20fps)"));
        pRow.appendChild(mkBtn("v18-p50b-m-std", "標準(60fps)"));
        box.appendChild(p1); box.appendChild(pRow);
      } else {
        var integ = inspectLazyPackIntegrity();
        var k1 = document.createElement("div");
        k1.appendChild(mkTxt("遅延パック状態: ")); k1.appendChild(mkB(integ.status));
        k1.appendChild(mkTxt("（想定 " + integ.expected + " / 検出 " + integ.foundPacks + " / 読込 " + integ.loadedCount + " / 重複 " + integ.duplicatePacks.length + "）"));
        var k2 = document.createElement("div"); k2.style.marginTop = "6px";
        k2.textContent = "クイズチャンク: V11=" + integ.v11PackChunks + " / QUIZ=" + integ.quizPackChunks;
        box.appendChild(k1); box.appendChild(k2);
      }
      ov.appendChild(box);

      var cl = ov.querySelector("#v18-p50b-close"); if (cl) cl.addEventListener("click", closeOpsHubModal);
      var tr = ov.querySelector("#v18-p50b-tab-raid"); if (tr) tr.addEventListener("click", function () { render("raid"); });
      var tpBtn = ov.querySelector("#v18-p50b-tab-perf"); if (tpBtn) tpBtn.addEventListener("click", function () { render("perf"); });
      var tk = ov.querySelector("#v18-p50b-tab-pack"); if (tk) tk.addEventListener("click", function () { render("pack"); });
      var gpf = ov.querySelector("#v18-p50b-go-pf"); if (gpf) gpf.addEventListener("click", function () {
        if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("portfolio");
      });
      var gr = ov.querySelector("#v18-p50b-gen-rd"); if (gr) gr.addEventListener("click", function () {
        var r = encodeRaid50Code({ teamName: "学級代表チーム", aspect: "model", damage: 120 });
        var out = ov.querySelector("#v18-p50b-rd-out");
        if (out) out.textContent = r.ok ? r.code : ("生成不可: " + r.error);
      });
      [["#v18-p50b-m-auto", "auto"], ["#v18-p50b-m-bal", "balanced"], ["#v18-p50b-m-eco", "eco"], ["#v18-p50b-m-std", "standard"]].forEach(function (pair) {
        var btn = ov.querySelector(pair[0]);
        if (btn) btn.addEventListener("click", function () { setThrottlePrefs({ mode: pair[1] }); render("perf"); });
      });
    }

    render(activeTab);
    document.body.appendChild(ov);
    return ov;
  }
  function injectLauncherTiles() {
    if (typeof document === "undefined") return false;
    var modal = document.getElementById("v18-p46-launcher-modal");
    if (!modal) return false;
    var grid = modal.querySelector ? (modal.querySelector(".v18-p46-grid") || modal) : modal;
    if (!grid.appendChild) return false;
    function addTile(id, title, sub, onClick) {
      if (document.getElementById(id)) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      var tb = document.createElement("b"); tb.textContent = title;
      btn.appendChild(tb);
      btn.appendChild(typeof document.createTextNode === "function" ? document.createTextNode(sub) : (function () { var sp = document.createElement("span"); sp.textContent = sub; return sp; })());
      btn.addEventListener("click", onClick);
      grid.appendChild(btn);
    }
    addTile("v18-p50-go-portfolio", "📊 横断ポートフォリオ", "年度比較・SLCFG50・復習", function () {
      if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.openModal("portfolio");
    });
    addTile("v18-p50-go-hub", "⚙️ Phase 50 統合ハブ", "描画最適化・パック整合 (Alt+0)", function () {
      openOpsHubModal(SL._HOME_STUDY_ONLY ? "perf" : "raid");
    });
    return true;
  }
  function clearTeacherMemory() {
    teacherMemory.lastRaidCode = "";
    teacherMemory.lastRaidAgg = null;
  }
  function installTeacherCleanupChain() {
    if (!SL.V18Phase46SchoolPro || typeof SL.V18Phase46SchoolPro.clearTeacherMemory !== "function" || SL.V18Phase46SchoolPro._p50bCleanHooked) return false;
    var orig = SL.V18Phase46SchoolPro.clearTeacherMemory;
    SL.V18Phase46SchoolPro.clearTeacherMemory = function () {
      clearTeacherMemory();
      return orig.apply(this, arguments);
    };
    SL.V18Phase46SchoolPro._p50bCleanHooked = true;
    return true;
  }
  function installLauncherHooks() {
    if (SL.V18Phase46RpgUxPro && typeof SL.V18Phase46RpgUxPro.openLauncherModal === "function" && !SL.V18Phase46RpgUxPro._p50bHooked) {
      var orig = SL.V18Phase46RpgUxPro.openLauncherModal;
      SL.V18Phase46RpgUxPro.openLauncherModal = function () {
        var r = orig.apply(this, arguments);
        injectLauncherTiles();
        return r;
      };
      SL.V18Phase46RpgUxPro._p50bHooked = true;
    }
  }
  function installPerfDiagnosticsExtension() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function" || SL.V18PerfDiagnostics._p50bHooked) return false;
    var orig = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () {
      var res = orig.apply(this, arguments) || {};
      var tp = loadThrottlePrefs();
      var integ = inspectLazyPackIntegrity();
      var pfCount = 0, remCount = 0, memClean = !teacherMemory.lastRaidCode && !teacherMemory.lastRaidAgg;
      if (SL.V18Phase50PortfolioRemedialPro) {
        try {
          pfCount = SL.V18Phase50PortfolioRemedialPro.loadPortfolioState().entries.length;
          remCount = SL.V18Phase50PortfolioRemedialPro.getRemedialPlan({ limit: 20 }).queue.length;
          var tmA = SL.V18Phase50PortfolioRemedialPro.getTeacherMemoryState();
          memClean = memClean && !tmA.hasFamilyCode && !tmA.hasPortfolioCsv;
        } catch (_) { void _; }
      }
      var avgMs = frameSamples.length ? frameSamples.reduce(function (a, b) { return a + b; }, 0) / frameSamples.length : 16.7;
      res.phase50 = {
        ok: true,
        throttleMode: tp.effectiveMode,
        targetFps: tp.targetFps,
        estFps: Math.round((1000 / Math.max(1, avgMs)) * 10) / 10,
        lazyPackOk: integ.ok,
        lazyPackFound: integ.foundPacks,
        crossPortfolioCount: pfCount,
        remedialQueueCount: remCount,
        teacherMemoryClean: memClean,
        homeStudyOnly: !!SL._HOME_STUDY_ONLY
      };
      return res;
    };
    SL.V18PerfDiagnostics._p50bHooked = true;
    return true;
  }
  function handleKeyDown(ev) {
    if (!ev) return;
    if (ev.altKey && (ev.key === "0" || ev.code === "Digit0")) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      openOpsHubModal(SL._HOME_STUDY_ONLY ? "perf" : "raid");
      return;
    }
    if (ev.key === "Escape") {
      var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      closeOpsHubModal();
      if (SL.V18Phase50PortfolioRemedialPro) SL.V18Phase50PortfolioRemedialPro.closeModal();
    }
  }
  function init() {
    applyThrottleDomState(loadThrottlePrefs());
    installTeacherCleanupChain();
    installLauncherHooks();
    installPerfDiagnosticsExtension();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
    }
  }

  SL.V18Phase50RaidPerfOpsPro = {
    _ver: 1, RAID50_KEY: RAID50_KEY, THROTTLE_KEY: THROTTLE_KEY, MODAL_ID: MODAL_ID,
    RAID_PREFIX: RAID_PREFIX, RAID_BOSSES_50: RAID_BOSSES_50,
    encodeRaid50Code: encodeRaid50Code, decodeRaid50Code: decodeRaid50Code,
    aggregateClassRaid50: aggregateClassRaid50,
    loadThrottlePrefs: loadThrottlePrefs, setThrottlePrefs: setThrottlePrefs,
    recordFrameSample: recordFrameSample, shouldAllowRenderFrame: shouldAllowRenderFrame,
    inspectLazyPackIntegrity: inspectLazyPackIntegrity,
    injectLauncherTiles: injectLauncherTiles,
    clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasRaidCode: !!teacherMemory.lastRaidCode, hasRaidAgg: !!teacherMemory.lastRaidAgg }; },
    openOpsHubModal: openOpsHubModal, closeOpsHubModal: closeOpsHubModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
