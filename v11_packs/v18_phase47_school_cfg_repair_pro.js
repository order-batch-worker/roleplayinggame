/* === Star Lineage DX Phase 47B: School Config Code (SLCFG47), Quick Guide, Save Health Auto-Repair & Unified Hub === */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = (g.SL = g.SL || {});
  if (SL.V18Phase47SchoolRepairPro && SL.V18Phase47SchoolRepairPro._ver >= 1) return;

  var CFG_KEY = "SL_V18_P47_CFG_V1";
  var SNAP_KEY = "SL_V18_P47_REPAIR_SNAP_V1";
  var MODAL_ID = "v18-p47-cfg-repair-modal";
  var CODE_PREFIX = "SLCFG47-";
  var teacherMemory = { lastConfigCode: "", lastConfigPayload: null };

  function nowIso() { return new Date().toISOString(); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function safeGet(k) {
    try { return g.localStorage ? g.localStorage.getItem(k) : null; } catch (_) { return null; }
  }
  function safeSet(k, v) {
    try { if (g.localStorage) { g.localStorage.setItem(k, String(v)); return true; } } catch (e) { void e; }
    return false;
  }
  function safeRemove(k) {
    try { if (g.localStorage) { g.localStorage.removeItem(k); return true; } } catch (e) { void e; }
    return false;
  }
  function safeParse(raw, fallback) {
    if (!raw || typeof raw !== "string") return fallback;
    try { return JSON.parse(raw); } catch (_) { return fallback; }
  }
  function clamp(n, lo, hi) {
    var x = Number(n);
    if (!isFinite(x)) x = lo;
    return Math.max(lo, Math.min(hi, x));
  }

  function isTeacherUnlocked() {
    if (SL._v18TeacherUnlocked === true) return true;
    try {
      if (SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.isTeacherUnlocked === "function") {
        if (SL.V18Phase46SchoolPro.isTeacherUnlocked()) return true;
      }
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.isTeacherUnlocked === "function") {
        if (SL.V18Phase45Pro.isTeacherUnlocked()) return true;
      }
    } catch (e) { void e; }
    return false;
  }

  function clearTeacherMemory() {
    teacherMemory.lastConfigCode = "";
    teacherMemory.lastConfigPayload = null;
    return true;
  }

  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }

  var B64U_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function utf8ToBytes(str) {
    var out = [];
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xdc00 && c2 <= 0xdfff) {
          c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          i++;
        }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }
  function bytesToUtf8(bytes) {
    var out = "", i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++];
      if (b0 < 0x80) { out += String.fromCharCode(b0); continue; }
      if ((b0 & 0xe0) === 0xc0) {
        out += String.fromCharCode(((b0 & 0x1f) << 6) | (bytes[i++] & 0x3f));
      } else if ((b0 & 0xf0) === 0xe0) {
        var b1 = bytes[i++] & 0x3f, b2 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b0 & 0x0f) << 12) | (b1 << 6) | b2);
      } else {
        var b1c = bytes[i++] & 0x3f, b2c = bytes[i++] & 0x3f, b3c = bytes[i++] & 0x3f;
        var cp = (((b0 & 0x07) << 18) | (b1c << 12) | (b2c << 6) | b3c) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }
  function utf8ToB64Url(str) {
    var bytes = utf8ToBytes(str);
    var out = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var b0 = bytes[i];
      var has1 = i + 1 < bytes.length;
      var has2 = i + 2 < bytes.length;
      var b1 = has1 ? bytes[i + 1] : 0;
      var b2 = has2 ? bytes[i + 2] : 0;
      var n = (b0 << 16) | (b1 << 8) | b2;
      out += B64U_CHARS[(n >> 18) & 63] + B64U_CHARS[(n >> 12) & 63];
      if (has1) out += B64U_CHARS[(n >> 6) & 63];
      if (has2) out += B64U_CHARS[n & 63];
    }
    return out;
  }
  function b64UrlToUtf8(b64u) {
    var s = String(b64u || "").replace(/=+$/g, "");
    var bytes = [];
    for (var i = 0; i < s.length; i += 4) {
      var c0 = B64U_CHARS.indexOf(s.charAt(i));
      var c1 = B64U_CHARS.indexOf(s.charAt(i + 1));
      var c2 = i + 2 < s.length ? B64U_CHARS.indexOf(s.charAt(i + 2)) : -1;
      var c3 = i + 3 < s.length ? B64U_CHARS.indexOf(s.charAt(i + 3)) : -1;
      if (c0 < 0 || c1 < 0 || (i + 2 < s.length && c2 < 0) || (i + 3 < s.length && c3 < 0)) {
        throw new Error("invalid_b64url");
      }
      bytes.push((c0 << 2) | (c1 >> 4));
      if (c2 >= 0) bytes.push(((c1 & 15) << 4) | (c2 >> 2));
      if (c3 >= 0) bytes.push(((c2 & 3) << 6) | c3);
    }
    return bytesToUtf8(bytes);
  }

  function stripPii(text) {
    return String(text || "")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[匿名]")
      .replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, "[匿名]")
      .replace(/[1-6]年[1-9]組[^\s、。]{1,8}/g, "[匿名]")
      .slice(0, 60);
  }

  // --- 案C: 学校端末一括設定コード SLCFG47 ---
  function normalizeConfigPayload(raw) {
    var o = raw && typeof raw === "object" ? raw : {};
    var validBands = { low: "low", mid: "mid", high: "high", jh: "jh" };
    var validCvd = { none: "none", protan: "protan", deutan: "deutan", tritan: "tritan" };
    return {
      v: 1,
      presetLabel: stripPii(o.presetLabel || "学校標準プリセット"),
      gradeBand: validBands[o.gradeBand] || "jh",
      furigana: o.furigana !== undefined ? !!o.furigana : true,
      fontScale: clamp(o.fontScale != null ? o.fontScale : 1.0, 0.85, 1.4),
      highContrast: !!o.highContrast,
      cvdMode: validCvd[o.cvdMode] || "none",
      reducedMotion: !!o.reducedMotion,
      ttsRate: clamp(o.ttsRate != null ? o.ttsRate : 1.0, 0.6, 1.4),
      ecoMode: !!o.ecoMode,
      compactTopbar: o.compactTopbar !== undefined ? !!o.compactTopbar : true,
      lockOnlineMp: o.lockOnlineMp !== undefined ? !!o.lockOnlineMp : true
    };
  }

  function encodeSchoolConfigCode(rawCfg) {
    if (!isTeacherUnlocked()) {
      return { ok: false, error: "teacher_locked" };
    }
    var payload = normalizeConfigPayload(rawCfg);
    var json = JSON.stringify(payload);
    var b64 = utf8ToB64Url(json);
    var sig = fnv1aHex(b64 + "|SLCFG47");
    var code = CODE_PREFIX + b64 + "-" + sig;
    teacherMemory.lastConfigCode = code;
    teacherMemory.lastConfigPayload = payload;
    return { ok: true, code: code, payload: payload };
  }

  function decodeSchoolConfigCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(CODE_PREFIX.length);
    var dash = body.lastIndexOf("-");
    if (dash <= 0) return { ok: false, error: "invalid_format" };
    var b64 = body.slice(0, dash);
    var sig = body.slice(dash + 1);
    if (fnv1aHex(b64 + "|SLCFG47") !== sig) return { ok: false, error: "checksum_mismatch" };
    try {
      var parsed = JSON.parse(b64UrlToUtf8(b64));
      return { ok: true, payload: normalizeConfigPayload(parsed) };
    } catch (_) {
      return { ok: false, error: "decode_failed" };
    }
  }

  function loadSchoolConfigState() {
    var p = safeParse(safeGet(CFG_KEY), null);
    if (!p || typeof p !== "object") return { version: 1, appliedAt: "", activeConfig: null };
    return {
      version: 1,
      appliedAt: String(p.appliedAt || ""),
      activeConfig: p.activeConfig ? normalizeConfigPayload(p.activeConfig) : null
    };
  }

  function mergeSchoolConfigState(a, b) {
    var sa = a && typeof a === "object" ? a : { version: 1, appliedAt: "", activeConfig: null };
    var sb = b && typeof b === "object" ? b : { version: 1, appliedAt: "", activeConfig: null };
    var useB = (sb.appliedAt || "") >= (sa.appliedAt || "") && sb.activeConfig;
    return {
      version: 1,
      appliedAt: useB ? sb.appliedAt : (sa.appliedAt || sb.appliedAt || ""),
      activeConfig: useB ? normalizeConfigPayload(sb.activeConfig) : (sa.activeConfig ? normalizeConfigPayload(sa.activeConfig) : null)
    };
  }

  function applySchoolConfigCode(code) {
    var dec = decodeSchoolConfigCode(code);
    if (!dec.ok) return dec;
    var cfg = dec.payload;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
        var fsMode = cfg.fontScale >= 1.2 ? "xl" : (cfg.fontScale >= 1.08 ? "lg" : "normal");
        var ctMode = (cfg.cvdMode && cfg.cvdMode !== "none") ? "cvd" : (cfg.highContrast ? "high" : "normal");
        var trMode = cfg.ttsRate <= 0.85 ? 0.75 : (cfg.ttsRate >= 1.15 ? 1.25 : 1.0);
        SL.V18Phase45Pro.setUdPrefs({
          furigana: cfg.furigana,
          fontScale: fsMode,
          contrast: ctMode,
          reducedMotion: cfg.reducedMotion,
          ttsRate: trMode,
          syncEco: !!cfg.ecoMode
        });
      }
    } catch (e) { void e; }
    try {
      if (SL.V18Phase46RpgUxPro && typeof SL.V18Phase46RpgUxPro.setUxPrefs === "function") {
        SL.V18Phase46RpgUxPro.setUxPrefs({ compactTopbar: cfg.compactTopbar });
      }
    } catch (e) { void e; }
    var state = { version: 1, appliedAt: nowIso(), activeConfig: cfg };
    safeSet(CFG_KEY, JSON.stringify(state));
    return { ok: true, applied: true, config: cfg, appliedAt: state.appliedAt };
  }

  function getQuickGuideSteps(role) {
    if (role === "teacher") {
      return [
        { step: 1, title: "一括設定コード(SLCFG47)の作成", body: "教員モード解除後、学年・UD・省電力設定をコード化して配布できます。" },
        { step: 2, title: "匿名集約と補充ミッション配布", body: "複数端末の記録を匿名集約し、つまずき単元のミッションを配布できます。" },
        { step: 3, title: "年度更新とセーブ健康診断", body: "年度末アーカイブ生成と、破損セーブの事前バックアップ付き自動修復が利用できます。" }
      ];
    }
    return [
      { step: 1, title: "今日の復習星図(SRS)をチェック", body: "忘れやすいタイミングの単元から優先して復習すると記憶がしっかり定着します。" },
      { step: 2, title: "見方・考え方でボス戦＆振り返り", body: "自分の気づきを記録し、仲間と匿名カードで学び合いましょう。" },
      { step: 3, title: "知恵の継承とA4修了証書", body: "三代の系譜の継承特性を集めて、学びの成長グラフ入り証書を印刷できます。" }
    ];
  }

  function optimizeOfflineRuntime() {
    var offline = !!(g.location && g.location.protocol === "file:") || !!g.__SL_OFFLINE_SINGLE_FILE__;
    var scheduled = false;
    var idleFn = typeof g.requestIdleCallback === "function"
      ? g.requestIdleCallback
      : function (cb) { return setTimeout(cb, 16); };
    try {
      idleFn(function () { scheduled = true; });
    } catch (e) { void e; }
    return { ok: true, offlineMode: offline, idleSchedulerReady: true, ranSync: scheduled };
  }

  // --- 案D: セーブ健康診断・自動修復・事前スナップショット＆ロールバック ---
  var SCHEMA_DEFAULTS = {
    "SL_V18_P47_SRS_V1": function () { return { version: 1, updatedAt: nowIso(), items: {} }; },
    "SL_V18_P47_CERT_V1": function () { return { version: 1, updatedAt: nowIso(), unlockedTraits: [], issuedHistory: [] }; },
    "SL_V18_P47_CFG_V1": function () { return { version: 1, appliedAt: "", activeConfig: null }; }
  };

  function collectManagedKeys() {
    var keys = [];
    if (!g.localStorage) return keys;
    for (var i = 0; i < g.localStorage.length; i++) {
      var k = g.localStorage.key(i);
      if (!k || k === SNAP_KEY) continue;
      if (/^(SL_|sl_|v18_|star_lineage)/i.test(k)) keys.push(k);
    }
    return keys;
  }

  function diagnoseSaveHealth() {
    var keys = collectManagedKeys();
    var issues = [];
    var totalBytes = 0;
    keys.forEach(function (k) {
      var raw = safeGet(k);
      if (raw == null) return;
      totalBytes += raw.length * 2;
      if (/_tmp_|_broken_cache_/i.test(k)) {
        issues.push({ key: k, type: "orphan_temp", detail: "不要な一時キー" });
        return;
      }
      if (raw.length > 131072) {
        issues.push({ key: k, type: "oversized", detail: "128KB超の肥大化データ (" + raw.length + " chars)" });
      }
      var trimmed = raw.trim();
      var expectsJson = !!SCHEMA_DEFAULTS[k] || /^[\{\[]/.test(trimmed) || /_V\d+$/i.test(k);
      if (expectsJson) {
        try {
          var parsed = JSON.parse(raw);
          if (k === "SL_V18_P47_SRS_V1" && (!parsed || typeof parsed.items !== "object" || Array.isArray(parsed.items))) {
            issues.push({ key: k, type: "schema_invalid", detail: "SRS items欠損" });
          } else if (k === "SL_V18_P47_CERT_V1" && (!parsed || !Array.isArray(parsed.unlockedTraits))) {
            issues.push({ key: k, type: "schema_invalid", detail: "CERT unlockedTraits欠損" });
          } else if (SL.V18Phase45Pro && k === SL.V18Phase45Pro.SRL_KEY && (!parsed || !Array.isArray(parsed.goals))) {
            issues.push({ key: k, type: "schema_invalid", detail: "SRL goals欠損" });
          }
        } catch (_) {
          issues.push({ key: k, type: "corrupt_json", detail: "JSON構文破損" });
        }
      }
    });
    return {
      healthy: issues.length === 0,
      scannedKeys: keys.length,
      totalBytes: totalBytes,
      issues: issues,
      checkedAt: nowIso()
    };
  }

  function repairSaveData() {
    var diag = diagnoseSaveHealth();
    if (diag.issues.length === 0) {
      return { ok: true, repairedCount: 0, snapshotSaved: false, remainingIssues: 0 };
    }
    var snap = { createdAt: nowIso(), entries: {} };
    var snapBytes = 0;
    diag.issues.forEach(function (iss) {
      var raw = safeGet(iss.key);
      if (raw != null && snapBytes + raw.length < 200000) {
        snap.entries[iss.key] = raw;
        snapBytes += raw.length;
      }
    });
    var snapshotSaved = safeSet(SNAP_KEY, JSON.stringify(snap));
    var repairedCount = 0;
    diag.issues.forEach(function (iss) {
      if (iss.type === "orphan_temp") {
        if (safeRemove(iss.key)) repairedCount++;
        return;
      }
      if (iss.type === "corrupt_json" || iss.type === "schema_invalid") {
        if (SCHEMA_DEFAULTS[iss.key]) {
          var def = SCHEMA_DEFAULTS[iss.key]();
          var parsed = safeParse(safeGet(iss.key), null);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            if (iss.key === "SL_V18_P47_CERT_V1" && Array.isArray(parsed.issuedHistory)) def.issuedHistory = parsed.issuedHistory;
          }
          safeSet(iss.key, JSON.stringify(def));
          repairedCount++;
        } else if (SL.V18Phase45Pro && iss.key === SL.V18Phase45Pro.SRL_KEY) {
          var prev = safeParse(safeGet(iss.key), {});
          var fixed = Object.assign({ version: 1, goals: [], reflections: [], missions: [] }, prev && typeof prev === "object" ? prev : {});
          if (!Array.isArray(fixed.goals)) fixed.goals = [];
          if (!Array.isArray(fixed.reflections)) fixed.reflections = [];
          if (!Array.isArray(fixed.missions)) fixed.missions = [];
          safeSet(iss.key, JSON.stringify(fixed));
          repairedCount++;
        } else {
          safeRemove(iss.key);
          repairedCount++;
        }
      }
    });
    var after = diagnoseSaveHealth();
    return {
      ok: true,
      repairedCount: repairedCount,
      snapshotSaved: snapshotSaved,
      remainingIssues: after.issues.length
    };
  }

  function rollbackLastRepair() {
    var snap = safeParse(safeGet(SNAP_KEY), null);
    if (!snap || !snap.entries || typeof snap.entries !== "object") {
      return { ok: false, restoredCount: 0, error: "no_snapshot" };
    }
    var count = 0;
    Object.keys(snap.entries).forEach(function (k) {
      if (safeSet(k, snap.entries[k])) count++;
    });
    return { ok: true, restoredCount: count, createdAt: snap.createdAt };
  }

  // --- モーダル排他・Alt+7・安全Escape・PerfDiag/TeacherCleanup統合 ---
  function closeOtherModals() {
    var ids = ["v18-p46-launcher-modal", "v18-p46-rpg-modal", "v18-p46-school-modal", "v18-p47-srs-cert-modal", MODAL_ID];
    ids.forEach(function (id) {
      if (typeof document === "undefined" || !document.getElementById) return;
      var el = document.getElementById(id);
      if (el) {
        if (el.parentNode) el.parentNode.removeChild(el);
        else if (el.remove) el.remove();
      }
    });
  }

  function closeHubModal() {
    if (typeof document === "undefined" || !document.getElementById) return false;
    var el = document.getElementById(MODAL_ID);
    if (!el) return false;
    if (el.parentNode) el.parentNode.removeChild(el);
    else if (el.remove) el.remove();
    return true;
  }

  function openHubModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    closeOtherModals();
    var diag = diagnoseSaveHealth();
    var cfgSt = loadSchoolConfigState();
    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.style.cssText = "position:fixed;inset:0;z-index:100062;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:12px;";
    var mkTxt = function (t) {
      if (typeof document.createTextNode === "function") return document.createTextNode(String(t));
      var sp = document.createElement("span"); sp.textContent = String(t); return sp;
    };
    var panel = document.createElement("div");
    panel.style.cssText = "background:#fff;color:#0f172a;width:min(760px,96vw);max-height:88vh;overflow:auto;border-radius:14px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);";
    var head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:8px;";
    var titleEl = document.createElement("strong");
    titleEl.style.cssText = "font-size:16px;";
    titleEl.textContent = "学校設定・セーブ診断";
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("data-p47b-close", "1");
    closeBtn.style.cssText = "padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;";
    closeBtn.textContent = "閉じる";
    head.appendChild(titleEl);
    head.appendChild(closeBtn);
    var bodyBox = document.createElement("div");
    bodyBox.style.cssText = "margin-top:10px;font-size:13px;";
    var infoP = document.createElement("p");
    infoP.appendChild(mkTxt("セーブ健康状態: "));
    var healthStrong = document.createElement("strong");
    healthStrong.textContent = diag.healthy ? "正常" : ("要修復 " + diag.issues.length + "件");
    infoP.appendChild(healthStrong);
    infoP.appendChild(mkTxt("（検査キー: " + diag.scannedKeys + "件） ／ 適用中プリセット: "));
    var presetStrong = document.createElement("strong");
    presetStrong.textContent = String(cfgSt.activeConfig ? cfgSt.activeConfig.presetLabel : "未適用");
    infoP.appendChild(presetStrong);
    infoP.appendChild(mkTxt("（タブ: " + String(tab || "overview") + "）"));
    var btnRow = document.createElement("div");
    btnRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;";
    var srsBtn = document.createElement("button");
    srsBtn.type = "button";
    srsBtn.setAttribute("data-p47b-open-srs", "1");
    srsBtn.style.cssText = "padding:8px 12px;border-radius:8px;border:none;background:#2563eb;color:#fff;cursor:pointer;";
    srsBtn.textContent = "復習星図(SRS)＆A4証書を開く";
    var repairBtn = document.createElement("button");
    repairBtn.type = "button";
    repairBtn.setAttribute("data-p47b-repair", "1");
    repairBtn.style.cssText = "padding:8px 12px;border-radius:8px;border:none;background:#0f766e;color:#fff;cursor:pointer;";
    repairBtn.textContent = "安全自動修復を実行";
    btnRow.appendChild(srsBtn);
    btnRow.appendChild(repairBtn);
    bodyBox.appendChild(infoP);
    bodyBox.appendChild(btnRow);
    panel.appendChild(head);
    panel.appendChild(bodyBox);
    wrap.appendChild(panel);
    wrap.addEventListener && wrap.addEventListener("click", function (ev) {
      var t = ev && ev.target;
      if (!t) return;
      if (t === wrap || (t.getAttribute && t.getAttribute("data-p47b-close"))) { closeHubModal(); return; }
      if (t.getAttribute && t.getAttribute("data-p47b-open-srs") && SL.V18Phase47SrsCertPro) {
        SL.V18Phase47SrsCertPro.openSrsCertModal("srs");
      }
      if (t.getAttribute && t.getAttribute("data-p47b-repair")) {
        repairSaveData();
        openHubModal("repair");
      }
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  function installPerfDiagnosticsExtension() {
    var pd = SL.V18PerfDiagnostics;
    if (!pd || typeof pd.collect !== "function" || pd.collect.__p47Wrapped) return;
    var orig = pd.collect;
    var wrapped = function () {
      var res = orig.apply(this, arguments) || {};
      var srsDue = SL.V18Phase47SrsCertPro ? SL.V18Phase47SrsCertPro.getDueReviewQueue({ limit: 50 }).length : 0;
      var inh = SL.V18Phase47SrsCertPro ? SL.V18Phase47SrsCertPro.evaluateInheritanceTraits() : { tier: "ブロンズ", unlockedCount: 0 };
      var diag = diagnoseSaveHealth();
      var cfgSt = loadSchoolConfigState();
      res.phase47 = {
        ok: true,
        srsDueCount: srsDue,
        certTier: inh.tier,
        unlockedTraits: inh.unlockedCount,
        hasSchoolCfg: !!cfgSt.activeConfig,
        healthIssues: diag.issues.length,
        offlineOptimized: true
      };
      return res;
    };
    wrapped.__p47Wrapped = true;
    pd.collect = wrapped;
  }

  function installTeacherCleanupChain() {
    [SL.V18Phase46SchoolPro, SL.V18Phase45Pro].forEach(function (mod) {
      if (!mod || typeof mod.clearTeacherMemory !== "function" || mod.clearTeacherMemory.__p47Chain) return;
      var orig = mod.clearTeacherMemory;
      var wrapped = function () {
        clearTeacherMemory();
        return orig.apply(this, arguments);
      };
      wrapped.__p47Chain = true;
      mod.clearTeacherMemory = wrapped;
    });
  }

  function installSaveTransferHook() {
    var st = SL.V18SaveTransfer;
    if (!st) return;
    function wrap(fnName) {
      var orig = st[fnName];
      if (typeof orig !== "function" || orig.__p47bWrapped) return;
      var wrapped = function (data, optsOrMode) {
        var overwrite = typeof optsOrMode === "string" ? optsOrMode === "overwrite" : !!(optsOrMode && optsOrMode.overwrite);
        var prev = safeGet(CFG_KEY);
        var inc = data && data.localStorage ? data.localStorage[CFG_KEY] : null;
        var res = orig.apply(this, arguments);
        function finish() {
          if (!overwrite && prev && inc) safeSet(CFG_KEY, JSON.stringify(mergeSchoolConfigState(safeParse(prev, null), safeParse(inc, null))));
        }
        if (res && typeof res.then === "function") return res.then(function (v) { finish(); return v; });
        finish();
        return res;
      };
      wrapped.__p47bWrapped = true;
      st[fnName] = wrapped;
    }
    wrap("importAllData");
    wrap("applyImport");
  }

  function handleKeyDown(ev) {
    if (!ev) return;
    var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : "";
    if (ev.altKey && (ev.key === "7" || ev.code === "Digit7")) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      openHubModal("overview");
      return;
    }
    if (ev.key === "Escape") {
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      closeHubModal();
    }
  }

  function init() {
    optimizeOfflineRuntime();
    installPerfDiagnosticsExtension();
    installTeacherCleanupChain();
    installSaveTransferHook();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
    }
  }

  SL.V18Phase47SchoolRepairPro = {
    _ver: 1,
    CFG_KEY: CFG_KEY,
    SNAP_KEY: SNAP_KEY,
    MODAL_ID: MODAL_ID,
    CODE_PREFIX: CODE_PREFIX,
    isTeacherUnlocked: isTeacherUnlocked,
    clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasCode: !!teacherMemory.lastConfigCode, hasPayload: !!teacherMemory.lastConfigPayload }; },
    encodeSchoolConfigCode: encodeSchoolConfigCode,
    decodeSchoolConfigCode: decodeSchoolConfigCode,
    applySchoolConfigCode: applySchoolConfigCode,
    loadSchoolConfigState: loadSchoolConfigState,
    mergeSchoolConfigState: mergeSchoolConfigState,
    getQuickGuideSteps: getQuickGuideSteps,
    optimizeOfflineRuntime: optimizeOfflineRuntime,
    diagnoseSaveHealth: diagnoseSaveHealth,
    repairSaveData: repairSaveData,
    rollbackLastRepair: rollbackLastRepair,
    openHubModal: openHubModal,
    closeHubModal: closeHubModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
