/* v18_phase43_sync_analytics_perf_pro.js - Phase 43 (v1):
 * 1) Deep-merge & rich preview for Full Save Transfer (Inquiry Sync / Portfolio / Growth History)
 * 2) Authenticated Teacher Progression Analytics (Subject/Unit Delta, BOM CSV, A4 Summary Print)
 * 3) Runtime Performance Diagnostics & Idle Pack Monitor
 * Non-Destructive / Zero external dependencies / No literal close-body tag
 */
(function () {
  "use strict";

  var ROOT = typeof window !== "undefined" ? window : globalThis;
  var SL = (ROOT.SL = ROOT.SL || {});
  if (SL.V18Phase43Pro && SL.V18Phase43Pro._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var INQUIRY_SYNC_KEY = "sl_v18_inquiry_sync_v1";
  var GROWTH_HIST_KEY = "sl_v18_study_growth_hist_v1";
  var MEGAHUB_MISSION_KEYS = ["sl_v18_megahub_missions_v1", "sl_v18_megahub_pro_missions_v1"];

  var STYLE_ID = "v18-p43-style";
  var PANEL_ID = "v18-p43-teacher-analytics-panel";
  var PRINT_OV_ID = "v18-p43-print-overlay";

  var LEVEL_NUM = { L1: 1, L2: 2, L3: 3, L4: 4 };
  var LEVEL_LABEL = {
    L1: "L1 はじめの一歩",
    L2: "L2 構造化",
    L3: "L3 見方・考え方",
    L4: "L4 総合発揮"
  };

  var uiState = {
    scope: "all",       // all | selected
    subject: "ALL",
    lastSig: ""
  };

  var isMutating = false;
  var scheduledTimer = null;
  var rootObserver = null;
  var bodyObserver = null;
  var observedBody = null;

  /* =========================================================
   * Common Helpers
   * ========================================================= */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeParseJson(raw, fallback) {
    if (typeof raw !== "string" || !raw.trim()) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function normalizeLevel(lv) {
    var s = String(lv || "").toUpperCase().trim();
    if (s === "L4" || s === "L3" || s === "L2" || s === "L1") return s;
    return "L1";
  }

  function levelToNum(lv) {
    return LEVEL_NUM[normalizeLevel(lv)] || 1;
  }

  function formatDateYMD(d) {
    var dt = d instanceof Date ? d : new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    return dt.getFullYear() + p(dt.getMonth() + 1) + p(dt.getDate());
  }

  function formatDateSlash(d) {
    var dt = d instanceof Date ? d : new Date();
    var p = function (n) { return String(n).padStart(2, "0"); };
    return dt.getFullYear() + "/" + p(dt.getMonth() + 1) + "/" + p(dt.getDate());
  }

  function toNum(v, fb) {
    var n = Number(v);
    return isFinite(n) ? n : (fb || 0);
  }

  function parseTimeMs(val) {
    if (typeof val === "number" && isFinite(val)) return val;
    if (!val) return 0;
    var t = Date.parse(String(val));
    return isFinite(t) ? t : 0;
  }

  function csvCell(v) {
    var s = String(v == null ? "" : v).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var trimmed = s.replace(/^\s+/, "");
    // Phase 151: Excel数式インジェクション防御（負の純数値のみ保持）
    if (/^[=+@\t\r]/.test(s) || /^[=+@]/.test(trimmed) || (/^-/.test(trimmed) && !/^-\d+(\.\d+)?$/.test(trimmed))) {
      s = "'" + s;
    }
    if (/[",\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function buildBomCsv(headers, rows) {
    var lines = [];
    lines.push(headers.map(csvCell).join(","));
    (rows || []).forEach(function (row) {
      lines.push(row.map(csvCell).join(","));
    });
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function downloadTextFile(content, filename, mime) {
    try {
      if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof document === "undefined") {
        return false;
      }
      var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (_) { void _; }
        try { a.remove(); } catch (_) { void _; }
      }, 600);
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadPortfolioRecords() {
    if (SL.V18StudyPortfolioTeacherPro && typeof SL.V18StudyPortfolioTeacherPro.loadRecords === "function") {
      try {
        var r = SL.V18StudyPortfolioTeacherPro.loadRecords();
        if (Array.isArray(r)) return r;
      } catch (_) { void _; }
    }
    try {
      if (typeof localStorage === "undefined") return [];
      var arr = safeParseJson(localStorage.getItem(PORTFOLIO_KEY), []);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function isTeacherUnlocked() {
    try {
      if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.isSheetTabUnlocked === "function") {
        return !!SL.V18HomeStudyRestore.isSheetTabUnlocked();
      }
    } catch (_) { void _; }
    return false;
  }

  /* =========================================================
   * PART 1: Full Save Transfer Deep-Merge & Rich Preview
   * ========================================================= */
  function mergeInquirySyncObjects(existingObj, incomingObj) {
    var ex = existingObj && typeof existingObj === "object" ? existingObj : {};
    var inc = incomingObj && typeof incomingObj === "object" ? incomingObj : {};
    var out = Object.assign({}, ex, inc);

    var claimed = {};
    var exC = ex.claimed && typeof ex.claimed === "object" ? ex.claimed : {};
    var incC = inc.claimed && typeof inc.claimed === "object" ? inc.claimed : {};
    Object.keys(exC).forEach(function (k) {
      if (exC[k]) claimed[k] = exC[k];
    });
    Object.keys(incC).forEach(function (k) {
      if (!incC[k]) return;
      if (!claimed[k]) {
        claimed[k] = incC[k];
      } else if (typeof claimed[k] === "object" && typeof incC[k] === "object") {
        var t1 = toNum(claimed[k].at, 0);
        var t2 = toNum(incC[k].at, 0);
        claimed[k] = Object.assign({}, claimed[k], incC[k], {
          at: (t1 && t2) ? Math.min(t1, t2) : (t1 || t2 || Date.now())
        });
      }
    });
    out.claimed = claimed;

    var titleSet = {};
    var titles = [];
    (Array.isArray(ex.unlockedTitles) ? ex.unlockedTitles : [])
      .concat(Array.isArray(inc.unlockedTitles) ? inc.unlockedTitles : [])
      .forEach(function (t) {
        var s = String(t || "").trim();
        if (s && !titleSet[s]) {
          titleSet[s] = true;
          titles.push(s);
        }
      });
    out.unlockedTitles = titles;

    var decoMap = {};
    var decos = [];
    (Array.isArray(ex.unlockedDecos) ? ex.unlockedDecos : [])
      .concat(Array.isArray(inc.unlockedDecos) ? inc.unlockedDecos : [])
      .forEach(function (d) {
        if (!d || typeof d !== "object") return;
        var key = String(d.id || d.name || "");
        if (!key || decoMap[key]) return;
        decoMap[key] = true;
        decos.push(Object.assign({}, d));
      });
    out.unlockedDecos = decos;

    var exUp = toNum(ex.updatedAt, 0);
    var incUp = toNum(inc.updatedAt, 0);
    var exEq = typeof ex.equippedTitle === "string" ? ex.equippedTitle.trim() : "";
    var incEq = typeof inc.equippedTitle === "string" ? inc.equippedTitle.trim() : "";
    var chosenEq = "";
    if (exEq && incEq) {
      chosenEq = incUp > exUp ? incEq : exEq;
    } else {
      chosenEq = exEq || incEq;
    }
    if (chosenEq && !titleSet[chosenEq]) {
      titles.push(chosenEq);
      titleSet[chosenEq] = true;
    }
    out.equippedTitle = chosenEq;

    out.seedUses = Math.max(toNum(ex.seedUses, 0), toNum(inc.seedUses, 0));
    out.updatedAt = Math.max(exUp, incUp, Date.now());
    return out;
  }

  function recordFingerprint(r) {
    if (!r || typeof r !== "object") return "";
    if (r.id) return "id:" + String(r.id);
    return "fp:" + [
      String(r.createdAt || ""),
      String(r.date || ""),
      String(r.name || ""),
      String(r.subject || ""),
      String(r.points != null ? r.points : ""),
      normalizeLevel(r.attainmentLevel)
    ].join("|");
  }

  function mergePortfolioArrays(existingArr, incomingArr) {
    var map = {};
    var list = [];
    function ingest(rec) {
      if (!rec || typeof rec !== "object") return;
      var key = recordFingerprint(rec);
      if (!key) return;
      if (!map[key]) {
        var copy = Object.assign({}, rec);
        map[key] = copy;
        list.push(copy);
      } else {
        var cur = map[key];
        var merged = Object.assign({}, cur, rec);
        merged.sheetSent = !!(cur.sheetSent || rec.sheetSent);
        if (cur.teacherMemo && !rec.teacherMemo) merged.teacherMemo = cur.teacherMemo;
        if (cur.note && !rec.note) merged.note = cur.note;
        Object.assign(cur, merged);
      }
    }
    (Array.isArray(existingArr) ? existingArr : []).forEach(ingest);
    (Array.isArray(incomingArr) ? incomingArr : []).forEach(ingest);

    list.sort(function (a, b) {
      var ta = parseTimeMs(a.createdAt || a.date);
      var tb = parseTimeMs(b.createdAt || b.date);
      return ta - tb;
    });

    if (list.length > 500) {
      list = list.slice(list.length - 500);
    }
    return list;
  }

  function mergeGrowthHistoryObjects(existingObj, incomingObj) {
    var ex = existingObj && typeof existingObj === "object" ? existingObj : {};
    var inc = incomingObj && typeof incomingObj === "object" ? incomingObj : {};
    var out = Object.assign({}, ex);
    Object.keys(inc).forEach(function (sub) {
      var a = ex[sub];
      var b = inc[sub];
      if (!b || typeof b !== "object") return;
      if (!a || typeof a !== "object") {
        out[sub] = Object.assign({}, b);
        return;
      }
      var ta = parseTimeMs(a.at || a.updatedAt || a.createdAt || a.date || a.ts);
      var tb = parseTimeMs(b.at || b.updatedAt || b.createdAt || b.date || b.ts);
      if (tb > ta) {
        out[sub] = Object.assign({}, a, b);
      } else if (ta > tb) {
        out[sub] = Object.assign({}, b, a);
      } else {
        var pa = toNum(a.points || a.total || a.score, 0) + levelToNum(a.attainmentLevel) * 100;
        var pb = toNum(b.points || b.total || b.score, 0) + levelToNum(b.attainmentLevel) * 100;
        out[sub] = pb >= pa ? Object.assign({}, a, b) : Object.assign({}, b, a);
      }
    });
    return out;
  }

  function mergeGenericMissionObject(existingObj, incomingObj) {
    if (!existingObj || typeof existingObj !== "object" || Array.isArray(existingObj)) {
      return incomingObj;
    }
    if (!incomingObj || typeof incomingObj !== "object" || Array.isArray(incomingObj)) {
      return existingObj;
    }
    var out = Object.assign({}, existingObj);
    Object.keys(incomingObj).forEach(function (k) {
      var ev = existingObj[k];
      var iv = incomingObj[k];
      if (typeof ev === "boolean" && typeof iv === "boolean") {
        out[k] = ev || iv;
      } else if (typeof ev === "number" && typeof iv === "number") {
        out[k] = Math.max(ev, iv);
      } else if (Array.isArray(ev) && Array.isArray(iv)) {
        var seen = {};
        var arr = [];
        ev.concat(iv).forEach(function (x) {
          var key = typeof x === "object" ? JSON.stringify(x) : String(x);
          if (!seen[key]) {
            seen[key] = true;
            arr.push(x);
          }
        });
        out[k] = arr;
      } else if (ev && iv && typeof ev === "object" && typeof iv === "object") {
        out[k] = mergeGenericMissionObject(ev, iv);
      } else if (iv != null) {
        out[k] = iv;
      }
    });
    return out;
  }

  function mergeLocalStorageEntry(key, existingRaw, incomingRaw) {
    if (incomingRaw == null) return existingRaw;
    if (existingRaw == null || existingRaw === "") return String(incomingRaw);

    if (key === INQUIRY_SYNC_KEY) {
      var exSync = safeParseJson(existingRaw, null);
      var inSync = safeParseJson(incomingRaw, null);
      if (!inSync || typeof inSync !== "object") return existingRaw;
      if (!exSync || typeof exSync !== "object") return String(incomingRaw);
      return JSON.stringify(mergeInquirySyncObjects(exSync, inSync));
    }

    if (key === PORTFOLIO_KEY) {
      var exPf = safeParseJson(existingRaw, null);
      var inPf = safeParseJson(incomingRaw, null);
      if (!Array.isArray(inPf)) return existingRaw;
      if (!Array.isArray(exPf)) return String(incomingRaw);
      return JSON.stringify(mergePortfolioArrays(exPf, inPf));
    }

    if (key === GROWTH_HIST_KEY) {
      var exGh = safeParseJson(existingRaw, null);
      var inGh = safeParseJson(incomingRaw, null);
      if (!inGh || typeof inGh !== "object" || Array.isArray(inGh)) return existingRaw;
      if (!exGh || typeof exGh !== "object" || Array.isArray(exGh)) return String(incomingRaw);
      return JSON.stringify(mergeGrowthHistoryObjects(exGh, inGh));
    }

    if (MEGAHUB_MISSION_KEYS.indexOf(key) >= 0 || key === "sl_v18_onboarding_ux_v1") {
      var exM = safeParseJson(existingRaw, null);
      var inM = safeParseJson(incomingRaw, null);
      if (exM && inM && typeof exM === "object" && typeof inM === "object") {
        return JSON.stringify(mergeGenericMissionObject(exM, inM));
      }
    }

    return String(incomingRaw);
  }

  function summarizePayloadEnhanced(data) {
    var ls = (data && data.localStorage && typeof data.localStorage === "object") ? data.localStorage : {};
    var idb = (data && data.indexedDB && data.indexedDB.entries && typeof data.indexedDB.entries === "object")
      ? data.indexedDB.entries
      : {};
    var lsKeys = Object.keys(ls);
    var idbKeys = Object.keys(idb);
    var tags = [];
    var warnings = [];

    if (idbKeys.length > 0) tags.push("本編RPGセーブ(" + idbKeys.length + "件)");
    if (lsKeys.some(function (k) { return k.indexOf("island") >= 0; })) tags.push("ほしぞらアイランドEX");
    if (lsKeys.some(function (k) { return k.indexOf("megahub") >= 0 || k.indexOf("v17_") >= 0; })) tags.push("大型ゲーム館(MegaHub)");
    if (lsKeys.some(function (k) { return k.indexOf("park") >= 0; })) tags.push("学習パーク");

    var portfolioCount = 0;
    var bestLevel = "";
    if (typeof ls[PORTFOLIO_KEY] === "string") {
      var pf = safeParseJson(ls[PORTFOLIO_KEY], null);
      if (Array.isArray(pf)) {
        portfolioCount = pf.length;
        var maxLv = 0;
        pf.forEach(function (r) {
          var n = levelToNum(r && r.attainmentLevel);
          if (n > maxLv) maxLv = n;
        });
        if (maxLv > 0) bestLevel = "L" + maxLv;
        if (portfolioCount > 0) {
          tags.push("家庭学習ポートフォリオ(" + portfolioCount + "件" + (bestLevel ? "・最高" + bestLevel : "") + ")");
        }
      } else {
        warnings.push("ポートフォリオJSONの形式が不正なため既存保護されます");
      }
    }

    var inquiryClaimedCount = 0;
    var inquiryTitlesCount = 0;
    var inquiryDecosCount = 0;
    if (typeof ls[INQUIRY_SYNC_KEY] === "string") {
      var syncObj = safeParseJson(ls[INQUIRY_SYNC_KEY], null);
      if (syncObj && typeof syncObj === "object") {
        inquiryClaimedCount = syncObj.claimed && typeof syncObj.claimed === "object"
          ? Object.keys(syncObj.claimed).filter(function (k) { return !!syncObj.claimed[k]; }).length
          : 0;
        inquiryTitlesCount = Array.isArray(syncObj.unlockedTitles) ? syncObj.unlockedTitles.length : 0;
        inquiryDecosCount = Array.isArray(syncObj.unlockedDecos) ? syncObj.unlockedDecos.length : 0;
        tags.push("探究連動(達成" + inquiryClaimedCount + "件・称号" + inquiryTitlesCount + "種・デコ" + inquiryDecosCount + "種)");
      } else {
        warnings.push("探究連動JSONの形式が不正なため既存保護されます");
      }
    }

    var growthSubjectsCount = 0;
    if (typeof ls[GROWTH_HIST_KEY] === "string") {
      var ghObj = safeParseJson(ls[GROWTH_HIST_KEY], null);
      if (ghObj && typeof ghObj === "object" && !Array.isArray(ghObj)) {
        growthSubjectsCount = Object.keys(ghObj).length;
        if (growthSubjectsCount > 0) {
          tags.push("教科別成長履歴(" + growthSubjectsCount + "教科)");
        }
      }
    }

    return {
      exportedAt: esc((data && data.exportedAt) || "不明"),
      source: esc((data && data.source) || "不明"),
      idbCount: idbKeys.length,
      lsCount: lsKeys.length,
      tags: esc(tags.length ? tags.join(" / ") : "設定・その他記録"),
      details: {
        portfolioCount: portfolioCount,
        bestLevel: bestLevel,
        inquiryClaimedCount: inquiryClaimedCount,
        inquiryTitlesCount: inquiryTitlesCount,
        inquiryDecosCount: inquiryDecosCount,
        growthSubjectsCount: growthSubjectsCount,
        integrityOk: warnings.length === 0,
        warnings: warnings
      }
    };
  }

  function installSaveTransferEnhancement() {
    var st = SL.V18SaveTransfer;
    if (!st || st._p43Enhanced) return false;

    var origBuildPayload = st.buildPayload;
    var origApplyImport = st.applyImport;

    st.summarizePayload = summarizePayloadEnhanced;

    st.buildPayload = function () {
      return Promise.resolve(origBuildPayload.apply(st, arguments)).then(function (payload) {
        if (payload && typeof payload === "object") {
          payload.schemaVersion = 2;
          payload.summary = summarizePayloadEnhanced(payload).details;
        }
        return payload;
      });
    };

    st.applyImport = function (data, mode, autoBackup) {
      var isOverwrite = mode === "overwrite";
      var prepared = data;
      var mergeStats = { mode: isOverwrite ? "overwrite" : "merge", deepMergedKeys: [] };

      if (!isOverwrite && data && data.localStorage && typeof data.localStorage === "object" && typeof localStorage !== "undefined") {
        var nextLs = {};
        var incLs = data.localStorage;
        Object.keys(incLs).forEach(function (k) {
          var existingRaw = null;
          try { existingRaw = localStorage.getItem(k); } catch (_) { void _; }
          var mergedVal = mergeLocalStorageEntry(k, existingRaw, incLs[k]);
          nextLs[k] = mergedVal;
          if (k === INQUIRY_SYNC_KEY || k === PORTFOLIO_KEY || k === GROWTH_HIST_KEY || MEGAHUB_MISSION_KEYS.indexOf(k) >= 0) {
            mergeStats.deepMergedKeys.push(k);
          }
        });
        prepared = Object.assign({}, data, { localStorage: nextLs });
      }

      return Promise.resolve(origApplyImport.call(st, prepared, mode, autoBackup)).then(function (res) {
        try {
          if (SL.V18StudyRpgIslandSync && typeof SL.V18StudyRpgIslandSync.refreshUI === "function") {
            SL.V18StudyRpgIslandSync.refreshUI();
          }
        } catch (_) { void _; }
        try {
          if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.syncNow === "function") {
            SL.V18StudyPrintKartePro.syncNow(true);
          }
        } catch (_) { void _; }
        try { syncNow(true); } catch (_) { void _; }
        return Object.assign({}, res || { ok: true }, { mergeStats: mergeStats });
      });
    };

    st._p43Enhanced = true;
    st._ver = Math.max(toNum(st._ver, 1), 2);
    return true;
  }

  /* =========================================================
   * PART 2: Authenticated Teacher Progression Analytics & CSV
   * ========================================================= */
  function extractUnitLabel(r) {
    if (!r || typeof r !== "object") return "一般単元";
    var direct = String(r.unit || r.unitName || r.topic || r.chapter || "").trim();
    if (direct) return direct;
    var kws = String(r.tier2Keywords || "").split(/[・,、\/\s]+/).filter(function (w) { return w.length >= 2; });
    if (kws.length > 0) return kws.slice(0, 2).join("・");
    return "単元未指定（" + String(r.subject || "その他") + "）";
  }

  function studentGroupKey(r) {
    var school = String((r && r.school) || "").trim();
    var grade = String((r && r.grade) || "").trim();
    var cls = String((r && r.cls) || "").trim();
    var num = String((r && r.num) || "").trim();
    var name = String((r && r.name) || "").trim() || "未記名";
    return [school, grade, cls, num, name].join("|");
  }

  function formatStudentLabel(r) {
    var parts = [];
    if (r && r.grade) parts.push(String(r.grade) + "年");
    if (r && r.cls) parts.push(String(r.cls) + "組");
    if (r && r.num) parts.push(String(r.num) + "番");
    var head = parts.length ? parts.join("") + " " : "";
    return head + (String((r && r.name) || "").trim() || "未記名");
  }

  function computeBucketSummary(key, label, subject, records) {
    var sorted = (records || []).slice().sort(function (a, b) {
      return parseTimeMs(a.createdAt || a.date) - parseTimeMs(b.createdAt || b.date);
    });
    var n = sorted.length;
    var first = sorted[0] || {};
    var latest = sorted[n - 1] || {};
    var sumPts = 0;
    var sSum = { s1: 0, s2: 0, s3: 0, s4: 0 };
    var dist = { L1: 0, L2: 0, L3: 0, L4: 0 };
    var studentSet = {};

    sorted.forEach(function (r) {
      sumPts += toNum(r.points, 0);
      sSum.s1 += toNum(r.s1, 0);
      sSum.s2 += toNum(r.s2, 0);
      sSum.s3 += toNum(r.s3, 0);
      sSum.s4 += toNum(r.s4, 0);
      dist[normalizeLevel(r.attainmentLevel)]++;
      studentSet[studentGroupKey(r)] = true;
    });

    var firstLv = normalizeLevel(first.attainmentLevel);
    var latestLv = normalizeLevel(latest.attainmentLevel);
    var firstPts = toNum(first.points, 0);
    var latestPts = toNum(latest.points, 0);
    var deltaPts = n >= 2 ? Math.round((latestPts - firstPts) * 10) / 10 : 0;
    var deltaLv = n >= 2 ? (levelToNum(latestLv) - levelToNum(firstLv)) : 0;
    var avgPts = n ? Math.round((sumPts / n) * 10) / 10 : 0;
    var avgAxes = {
      s1: n ? Math.round((sSum.s1 / n) * 10) / 10 : 0,
      s2: n ? Math.round((sSum.s2 / n) * 10) / 10 : 0,
      s3: n ? Math.round((sSum.s3 / n) * 10) / 10 : 0,
      s4: n ? Math.round((sSum.s4 / n) * 10) / 10 : 0
    };

    var alertNote = "";
    if (n >= 2 && latestLv === "L1") {
      alertNote = "L1滞留（個別支援検討）";
    } else if (n >= 2 && deltaPts <= -10) {
      alertNote = "直近スコア低下（単元負荷確認）";
    } else if (n >= 2 && deltaLv > 0) {
      alertNote = "段階アップ（成長定着）";
    }

    return {
      key: key,
      label: label,
      subject: subject,
      count: n,
      studentCount: Object.keys(studentSet).length,
      firstLevel: firstLv,
      latestLevel: latestLv,
      firstPoints: firstPts,
      latestPoints: latestPts,
      deltaPoints: deltaPts,
      deltaLevel: deltaLv,
      avgPoints: avgPts,
      avgAxes: avgAxes,
      dist: dist,
      alertNote: alertNote
    };
  }

  function analyzeProgression(records, opts) {
    var options = opts || {};
    var subjectFilter = options.subject || "ALL";
    var studentKeyFilter = options.studentKey || "";

    var filtered = (records || []).filter(function (r) {
      if (!r || typeof r !== "object") return false;
      if (studentKeyFilter && studentGroupKey(r) !== studentKeyFilter) return false;
      if (subjectFilter && subjectFilter !== "ALL" && String(r.subject || "その他") !== subjectFilter) return false;
      return true;
    });

    var subMap = {};
    var unitMap = {};
    filtered.forEach(function (r) {
      var sub = String(r.subject || "情報・総合・その他");
      if (!subMap[sub]) subMap[sub] = [];
      subMap[sub].push(r);

      var unit = extractUnitLabel(r);
      var uk = sub + "::" + unit;
      if (!unitMap[uk]) unitMap[uk] = { subject: sub, unit: unit, list: [] };
      unitMap[uk].list.push(r);
    });

    var bySubject = Object.keys(subMap).map(function (sub) {
      return computeBucketSummary(sub, sub, sub, subMap[sub]);
    }).sort(function (a, b) {
      return b.count - a.count || b.avgPoints - a.avgPoints;
    });

    var byUnit = Object.keys(unitMap).map(function (uk) {
      var item = unitMap[uk];
      return computeBucketSummary(uk, item.unit, item.subject, item.list);
    }).sort(function (a, b) {
      return b.count - a.count || b.deltaPoints - a.deltaPoints;
    });

    var overall = computeBucketSummary("ALL", "全体", "全教科", filtered);
    var subjectsList = Object.keys(subMap).sort();

    return {
      totalCount: filtered.length,
      overall: overall,
      bySubject: bySubject,
      byUnit: byUnit,
      subjectsList: subjectsList
    };
  }

  function buildProgressionCsv(records, opts) {
    var an = analyzeProgression(records, opts);
    var headers = [
      "区分", "教科", "単元・キーワード", "記録件数", "対象人数",
      "初回到達", "最新到達", "到達段差Δ", "初回点", "最新点", "得点変化Δ", "平均点",
      "Ⅰ構造化平均", "Ⅱ見方考え方平均", "Ⅲ表現論証平均", "Ⅳ自己調整平均",
      "L1件数", "L2件数", "L3件数", "L4件数", "指導メモ"
    ];
    var rows = [];
    function pushRow(kind, row) {
      rows.push([
        kind, row.subject, row.label, row.count, row.studentCount,
        row.firstLevel, row.latestLevel, row.deltaLevel, row.firstPoints, row.latestPoints, row.deltaPoints, row.avgPoints,
        row.avgAxes.s1, row.avgAxes.s2, row.avgAxes.s3, row.avgAxes.s4,
        row.dist.L1, row.dist.L2, row.dist.L3, row.dist.L4, row.alertNote
      ]);
    }
    an.bySubject.forEach(function (r) { pushRow("教科別", r); });
    an.byUnit.forEach(function (r) { pushRow("単元別", r); });
    return buildBomCsv(headers, rows);
  }

  function buildShokenSummaryCsv(records, opts) {
    var options = opts || {};
    var style = options.style || "keigo";
    var length = options.length || "standard";
    var groupsMap = {};
    var order = [];

    (records || []).forEach(function (r) {
      if (!r || typeof r !== "object") return;
      var k = studentGroupKey(r);
      if (!groupsMap[k]) {
        groupsMap[k] = { key: k, label: formatStudentLabel(r), sample: r, records: [] };
        order.push(k);
      }
      groupsMap[k].records.push(r);
    });

    var headers = [
      "児童・生徒", "学校", "学年", "組", "番号", "記録件数",
      "初回到達", "最新到達", "到達段差Δ", "平均点", "得点変化Δ",
      "Ⅰ構造化", "Ⅱ見方考え方", "Ⅲ表現論証", "Ⅳ自己調整",
      "取組教科", "所見ドラフト", "教員向け指導補足"
    ];

    var rows = order.map(function (k) {
      var g = groupsMap[k];
      var s = computeBucketSummary(k, g.label, "全教科", g.records);
      var subs = [];
      var subSeen = {};
      g.records.forEach(function (r) {
        var sub = String(r.subject || "その他");
        if (!subSeen[sub]) { subSeen[sub] = true; subs.push(sub); }
      });

      var draftText = "";
      var cautionText = "";
      if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.generateTeacherShokenDraft === "function") {
        try {
          var gen = SL.V18StudyPrintKartePro.generateTeacherShokenDraft(g.records, { style: style, length: length });
          draftText = gen && gen.text ? gen.text : "";
          cautionText = gen && gen.teacherCaution ? gen.teacherCaution : "";
        } catch (_) { void _; }
      }
      if (!draftText) {
        draftText = g.label + "は" + subs.join("・") + "を中心に" + s.count + "回の家庭学習に取り組み、" + s.latestLevel + "（平均" + s.avgPoints + "点）に到達しています。";
      }

      return [
        g.label,
        String(g.sample.school || ""),
        String(g.sample.grade || ""),
        String(g.sample.cls || ""),
        String(g.sample.num || ""),
        s.count,
        s.firstLevel,
        s.latestLevel,
        s.deltaLevel,
        s.avgPoints,
        s.deltaPoints,
        s.avgAxes.s1,
        s.avgAxes.s2,
        s.avgAxes.s3,
        s.avgAxes.s4,
        subs.join("・"),
        draftText,
        cautionText
      ];
    });

    return buildBomCsv(headers, rows);
  }

  function buildProgressionSummaryHtml(records, opts) {
    var options = opts || {};
    var an = analyzeProgression(records, options);
    var scopeTitle = options.scopeTitle || "全体（学級・全記録）";
    var subTitle = options.subject && options.subject !== "ALL" ? options.subject : "全教科";

    var subRows = an.bySubject.length
      ? an.bySubject.map(function (r) {
          var dSign = r.deltaPoints > 0 ? "+" : "";
          return (
            "<tr>" +
              "<td><strong>" + esc(r.subject) + "</strong></td>" +
              "<td style='text-align:center;'>" + r.count + "</td>" +
              "<td style='text-align:center;'>" + esc(r.firstLevel) + " → <strong>" + esc(r.latestLevel) + "</strong></td>" +
              "<td style='text-align:center;'>" + dSign + r.deltaPoints + "</td>" +
              "<td style='text-align:center;'>" + r.avgPoints + "</td>" +
              "<td style='text-align:center;'>" + r.avgAxes.s1 + " / " + r.avgAxes.s2 + " / " + r.avgAxes.s3 + " / " + r.avgAxes.s4 + "</td>" +
              "<td style='text-align:center;'>L1:" + r.dist.L1 + " L2:" + r.dist.L2 + " L3:" + r.dist.L3 + " L4:" + r.dist.L4 + "</td>" +
              "<td>" + esc(r.alertNote || "順調") + "</td>" +
            "</tr>"
          );
        }).join("")
      : "<tr><td colspan='8' style='text-align:center;color:#64748b;'>対象記録がありません</td></tr>";

    var unitRows = an.byUnit.slice(0, 14).map(function (r) {
      var dSign = r.deltaPoints > 0 ? "+" : "";
      return (
        "<tr>" +
          "<td>" + esc(r.subject) + "</td>" +
          "<td><strong>" + esc(r.label) + "</strong></td>" +
          "<td style='text-align:center;'>" + r.count + "</td>" +
          "<td style='text-align:center;'>" + esc(r.firstLevel) + " → " + esc(r.latestLevel) + "</td>" +
          "<td style='text-align:center;'>" + dSign + r.deltaPoints + "</td>" +
          "<td style='text-align:center;'>" + r.avgPoints + "</td>" +
          "<td>" + esc(r.alertNote || "—") + "</td>" +
        "</tr>"
      );
    }).join("") || "<tr><td colspan='7' style='text-align:center;color:#64748b;'>対象単元データがありません</td></tr>";

    return (
      '<div class="p40-sheet">' +
        '<div class="p40-header">' +
          '<div>' +
            '<h1 class="p40-title">教科別・単元別 到達推移サマリー（教員用）</h1>' +
            '<div class="p40-meta">出力日：' + esc(formatDateSlash(new Date())) + ' ／ 対象：' + esc(scopeTitle) + ' ／ 教科：' + esc(subTitle) + '</div>' +
          '</div>' +
          '<div style="text-align:right;font-size:10px;">総記録数：<strong>' + an.totalCount + '件</strong><br>平均点：<strong>' + an.overall.avgPoints + '点</strong>（' + esc(an.overall.firstLevel) + '→' + esc(an.overall.latestLevel) + '）</div>' +
        '</div>' +
        '<div class="p40-sec">' +
          '<h2>1. 教科別 到達推移・4観点平均</h2>' +
          '<table class="p40-tbl">' +
            '<thead><tr><th>教科</th><th>件数</th><th>初回→最新</th><th>得点Δ</th><th>平均点</th><th>4観点(Ⅰ/Ⅱ/Ⅲ/Ⅳ)</th><th>L1〜L4分布</th><th>見取りメモ</th></tr></thead>' +
            '<tbody>' + subRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="p40-sec">' +
          '<h2>2. 単元・主要キーワード別 推移フォーカス（上位14件）</h2>' +
          '<table class="p40-tbl">' +
            '<thead><tr><th>教科</th><th>単元・キーワード</th><th>件数</th><th>初回→最新</th><th>得点Δ</th><th>平均点</th><th>見取りメモ</th></tr></thead>' +
            '<tbody>' + unitRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function wrapStandaloneSummaryHtml(title, innerHtml, autoPrint) {
    if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.wrapStandalonePrintDocument === "function") {
      try {
        return SL.V18StudyPrintKartePro.wrapStandalonePrintDocument(title, innerHtml, autoPrint);
      } catch (_) { void _; }
    }
    var autoJs = autoPrint
      ? '<' + 'script>window.addEventListener("load",function(){setTimeout(function(){try{window.print();}catch(e){}},260);});</' + 'script>'
      : "";
    return (
      '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<style>' +
        'body{font-family:sans-serif;color:#0f172a;margin:14px;}' +
        '.p40-sheet{max-width:960px;margin:0 auto;}' +
        '.p40-header{display:flex;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;}' +
        '.p40-title{margin:0;font-size:17px;}' +
        '.p40-meta{font-size:11px;color:#475569;margin-top:3px;}' +
        '.p40-sec{margin-top:12px;}' +
        '.p40-sec h2{font-size:13px;margin:0 0 6px;border-left:4px solid #0284c7;padding-left:6px;}' +
        '.p40-tbl{width:100%;border-collapse:collapse;font-size:11px;}' +
        '.p40-tbl th,.p40-tbl td{border:1px solid #cbd5e1;padding:4px 6px;}' +
        '.p40-tbl th{background:#f1f5f9;}' +
      '</style>' +
      '</head><body>' + innerHtml + autoJs + '</bo' + 'dy></ht' + 'ml>'
    );
  }

  function _txt(v) {
    var str = String(v == null ? "" : v);
    if (typeof document.createTextNode === "function") return document.createTextNode(str);
    var sp = document.createElement("span");
    sp.textContent = str;
    return sp;
  }
  function _el(tag, cls, text, attrs) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
        if (k === "style") el.style.cssText = attrs[k];
        else if (k === "id") el.id = attrs[k];
        else if (k === "type") el.type = attrs[k];
        else if (k === "value") el.value = attrs[k];
        else if (k === "disabled") { el.disabled = !!attrs[k]; if (attrs[k]) el.setAttribute("disabled", ""); }
        else if (k === "selected") { el.selected = !!attrs[k]; if (attrs[k]) el.setAttribute("selected", ""); }
        else el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }
  function _clear(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function _decodeHtmlEnt(str) {
    return String(str || "")
      .replace(/&nbsp;/g, "\u00a0")
      .replace(/&quot;/g, "\"")
      .replace(/&#39;|&#x27;|&apos;/g, "\x27")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function _appendSafeMarkup(rootEl, markup) {
    var ALLOWED_HTML = { div:1, span:1, p:1, br:1, hr:1, strong:1, b:1, em:1, i:1, small:1, h1:1, h2:1, h3:1, h4:1, h5:1, h6:1, ul:1, ol:1, li:1, table:1, thead:1, tbody:1, tfoot:1, tr:1, th:1, td:1, caption:1, section:1, header:1, footer:1, article:1, pre:1, code:1, ruby:1, rt:1, rp:1, details:1, summary:1 };
    var ALLOWED_SVG = { svg:1, g:1, rect:1, line:1, polyline:1, polygon:1, path:1, circle:1, ellipse:1, text:1, tspan:1, title:1, desc:1 };
    var VOID_TAGS = { br:1, hr:1 };
    var ALLOWED_ATTR = { "class":1, style:1, id:1, colspan:1, rowspan:1, width:1, height:1, viewbox:1, x:1, y:1, x1:1, y1:1, x2:1, y2:1, cx:1, cy:1, r:1, rx:1, ry:1, points:1, d:1, fill:1, stroke:1, "stroke-width":1, "stroke-dasharray":1, "stroke-linecap":1, "stroke-linejoin":1, "fill-opacity":1, "stroke-opacity":1, "font-size":1, "font-weight":1, "text-anchor":1, "dominant-baseline":1, opacity:1, transform:1, role:1, "aria-label":1 };
    var SVG_NS = "http://www.w3.org/2000/svg";
    var stack = [{ el: rootEl, tag: "", svg: false }];
    var skipTag = "";
    var re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^<>]*?)(\/?)>|([^<]+)/g;
    var m;
    while ((m = re.exec(String(markup || ""))) !== null) {
      if (m[4] != null) {
        if (!skipTag) stack[stack.length - 1].el.appendChild(_txt(_decodeHtmlEnt(m[4])));
        continue;
      }
      if (!m[1]) continue;
      var tag = m[1].toLowerCase();
      var isClose = m[0].charAt(1) === "/";
      var selfClose = !!m[3] || !!VOID_TAGS[tag];
      if (isClose) {
        if (skipTag) { if (tag === skipTag) skipTag = ""; continue; }
        for (var si = stack.length - 1; si > 0; si--) {
          if (stack[si].tag === tag) { stack.length = si; break; }
        }
        continue;
      }
      if (skipTag) continue;
      if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object" || tag === "embed") {
        if (!selfClose) skipTag = tag;
        continue;
      }
      var parent = stack[stack.length - 1];
      var inSvg = (tag === "svg") || (parent.svg && !!ALLOWED_SVG[tag]);
      if (!inSvg && !ALLOWED_HTML[tag]) continue;
      var node = (inSvg && typeof document.createElementNS === "function")
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
      var attrStr = m[2] || "";
      var are = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|\x27([^\x27]*)\x27|([^\s"\x27=<>\x60]+)))?/g;
      var am;
      while ((am = are.exec(attrStr)) !== null) {
        var ak = am[1].toLowerCase();
        if (ak.indexOf("on") === 0 || !ALLOWED_ATTR[ak]) continue;
        var av = _decodeHtmlEnt(am[2] != null ? am[2] : (am[3] != null ? am[3] : (am[4] != null ? am[4] : "")));
        if (ak === "style" && /expression\s*\(|javascript\s*:|url\s*\(\s*["\x27]?\s*javascript:/i.test(av)) continue;
        var finalKey = ak === "viewbox" ? "viewBox" : ak;
        if (finalKey === "style" && !inSvg) node.style.cssText = av;
        else if (finalKey === "class" && !inSvg) node.className = av;
        else node.setAttribute(finalKey, av);
      }
      parent.el.appendChild(node);
      if (!selfClose) stack.push({ el: node, tag: tag, svg: inSvg });
    }
  }

  function openSummaryPrintPreview(title, innerHtml) {
    if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.openPrintPreview === "function") {
      try {
        return SL.V18StudyPrintKartePro.openPrintPreview(title, innerHtml, true);
      } catch (_) { void _; }
    }
    if (typeof document === "undefined" || !document.body) return { mode: "none" };
    closeFallbackPrintOverlay();
    var ov = document.createElement("div");
    ov.id = PRINT_OV_ID;
    ov.setAttribute("data-p43-teacher", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:#e2e8f0;color:#0f172a;display:flex;flex-direction:column;overflow:auto;padding:12px;";
    var topBar = _el("div", "", null, { style: "display:flex;gap:8px;justify-content:flex-end;margin-bottom:8px;" });
    topBar.appendChild(_el("button", "", "🖨️ A4印刷", { type: "button", "data-p43-print": "1", style: "background:#0284c7;color:#fff;border:none;border-radius:6px;padding:6px 12px;cursor:pointer;" }));
    topBar.appendChild(_el("button", "", "✕ 閉じる", { type: "button", "data-p43-close": "1", style: "background:#475569;color:#fff;border:none;border-radius:6px;padding:6px 12px;cursor:pointer;" }));
    ov.appendChild(topBar);
    _appendSafeMarkup(ov, innerHtml);
    document.body.appendChild(ov);
    var pBtn = ov.querySelector("[data-p43-print]");
    var cBtn = ov.querySelector("[data-p43-close]");
    if (pBtn) pBtn.addEventListener("click", function () { try { ROOT.print && ROOT.print(); } catch (_) { void _; } });
    if (cBtn) cBtn.addEventListener("click", closeFallbackPrintOverlay);
    return { mode: "inline" };
  }

  function closeFallbackPrintOverlay() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(PRINT_OV_ID);
    if (ov) ov.remove();
  }

  /* =========================================================
   * PART 3: Runtime Performance Diagnostics & Idle Monitor
   * ========================================================= */
  function estimateStorageReport() {
    var totalBytes = 0;
    var keyCount = 0;
    var breakdown = {};
    try {
      if (typeof localStorage !== "undefined") {
        keyCount = localStorage.length;
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (!k) continue;
          var v = localStorage.getItem(k) || "";
          var bytes = (k.length + v.length) * 2;
          totalBytes += bytes;
          if (/^(sl_v18_|sl_v16_|sl_v14_|star_lineage)/.test(k)) {
            breakdown[k] = Math.round((bytes / 1024) * 10) / 10;
          }
        }
      }
    } catch (_) { void _; }
    return {
      keyCount: keyCount,
      approxKB: Math.round((totalBytes / 1024) * 10) / 10,
      quotaHintPct: Math.min(100, Math.round((totalBytes / (5 * 1024 * 1024)) * 1000) / 10),
      breakdownKB: breakdown
    };
  }

  function getPerfDiagnosticsReport() {
    var nowMs = (typeof performance !== "undefined" && typeof performance.now === "function")
      ? performance.now()
      : Date.now();
    var bootStart = toNum(SL._bootPerfStart, 0);
    var elapsedMs = bootStart > 0 ? Math.max(0, Math.round(nowMs - bootStart)) : Math.round(nowMs);

    var loaderProgress = { loaded: 0, total: 0, ready: false };
    try {
      if (SL.V11Loader && typeof SL.V11Loader.getProgress === "function") {
        var gp = SL.V11Loader.getProgress();
        loaderProgress = {
          loaded: toNum(gp && gp.loaded, 0),
          total: toNum(gp && gp.total, 0),
          ready: typeof SL.V11Loader.isReady === "function" ? !!SL.V11Loader.isReady() : false
        };
      }
    } catch (_) { void _; }

    var domNodes = 0;
    try {
      if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
        domNodes = document.querySelectorAll("*").length;
      }
    } catch (_) { void _; }

    var heapMB = null;
    try {
      if (typeof performance !== "undefined" && performance.memory && performance.memory.usedJSHeapSize) {
        heapMB = Math.round((performance.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10;
      }
    } catch (_) { void _; }

    var modules = {
      saveTransfer: !!(SL.V18SaveTransfer && SL.V18SaveTransfer._p43Enhanced),
      inquirySync: !!SL.V18StudyRpgIslandSync,
      printKarte: !!SL.V18StudyPrintKartePro,
      portfolioTeacher: !!SL.V18StudyPortfolioTeacherPro,
      qualityPolish: !!(SL.V18QualityPolishPro || SL.V18QualityPolish),
      island: !!SL.V16Island,
      phase43: true
    };

    return {
      isOfflineBundle: !!SL._isSchoolOfflineBundle,
      bootElapsedMs: elapsedMs,
      loader: loaderProgress,
      storage: estimateStorageReport(),
      domNodes: domNodes,
      heapMB: heapMB,
      modules: modules,
      timestamp: new Date().toISOString()
    };
  }

  function scheduleIdlePackWarmup() {
    try {
      if (!SL.V11Loader || typeof SL.V11Loader.isReady !== "function" || SL.V11Loader.isReady()) return;
      var run = function () {
        try {
          if (SL.V11Loader && typeof SL.V11Loader.preloadAll === "function" && !SL.V11Loader.isReady()) {
            SL.V11Loader.preloadAll();
          }
        } catch (_) { void _; }
      };
      if (typeof ROOT.requestIdleCallback === "function") {
        ROOT.requestIdleCallback(run, { timeout: 2500 });
      } else if (typeof setTimeout === "function") {
        setTimeout(run, 1200);
      }
    } catch (_) { void _; }
  }

  /* =========================================================
   * Teacher Analytics Panel UI Mount (Auth-Guarded)
   * ========================================================= */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + PANEL_ID + "{margin-top:12px;background:rgba(15,23,42,.92);border:1px solid #38bdf8;border-radius:12px;padding:12px;color:#f8fafc;font-size:12px;}",
      "#" + PANEL_ID + " .p43-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;}",
      "#" + PANEL_ID + " .p43-title{font-weight:700;font-size:13px;color:#7dd3fc;}",
      "#" + PANEL_ID + " .p43-ctrl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;}",
      "#" + PANEL_ID + " select{background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:6px;padding:4px 8px;font-size:12px;}",
      "#" + PANEL_ID + " .p43-btn{background:#0284c7;color:#fff;border:none;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:700;cursor:pointer;}",
      "#" + PANEL_ID + " .p43-btn.ok{background:#15803d;}",
      "#" + PANEL_ID + " .p43-btn.gold{background:#ca8a04;}",
      "#" + PANEL_ID + " .p43-btn.sec{background:#334155;}",
      "#" + PANEL_ID + " .p43-btn:disabled{opacity:.45;cursor:not-allowed;}",
      "#" + PANEL_ID + " .p43-tbl-wrap{overflow-x:auto;margin-bottom:8px;}",
      "#" + PANEL_ID + " table{width:100%;border-collapse:collapse;font-size:11px;}",
      "#" + PANEL_ID + " th,#" + PANEL_ID + " td{border:1px solid #334155;padding:4px 6px;white-space:nowrap;}",
      "#" + PANEL_ID + " th{background:#1e293b;color:#cbd5e1;}",
      "#" + PANEL_ID + " .p43-pos{color:#4ade80;font-weight:700;}",
      "#" + PANEL_ID + " .p43-neg{color:#fb7185;font-weight:700;}",
      "#" + PANEL_ID + " .p43-diag{margin-top:8px;border-top:1px dashed #334155;padding-top:6px;color:#cbd5e1;font-size:11px;}",
      "#" + PANEL_ID + " .p43-msg{min-height:16px;font-size:11.5px;color:#fde047;margin-top:4px;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function removeTeacherAnalyticsArtifacts(body) {
    try {
      var existing = (body && body.querySelector ? body.querySelector("#" + PANEL_ID) : null) ||
        (typeof document !== "undefined" ? document.getElementById(PANEL_ID) : null);
      if (existing) existing.remove();
    } catch (_) { void _; }
    closeFallbackPrintOverlay();
    uiState.lastSig = "";
  }

  function getSelectedKarteStudentKey(body) {
    try {
      var sel = body && body.querySelector ? body.querySelector("#v18-p40-tc-stu-sel") : null;
      return sel && sel.value ? String(sel.value) : "";
    } catch (_) {
      return "";
    }
  }

  function syncTeacherAnalyticsPanel(modal, body, forceRebuild) {
    if (!modal || !body) return;
    var activeTab = modal.querySelector ? modal.querySelector(".v14-pk-tabs .v14-pk-tab.active") : null;
    var tabKey = activeTab && activeTab.getAttribute ? String(activeTab.getAttribute("data-tab") || "") : "";
    var tabTxt = activeTab ? String(activeTab.textContent || "") : "";
    var isSheet = tabKey === "sheet" || tabTxt.indexOf("教員") >= 0 || tabTxt.indexOf("シート") >= 0;
    var unlocked = !!(
      isSheet &&
      isTeacherUnlocked() &&
      !(modal.classList && modal.classList.contains("v18-sheet-locked")) &&
      !(body.querySelector && body.querySelector("#v18-sheet-tab-lock"))
    );

    if (!unlocked) {
      isMutating = true;
      try { removeTeacherAnalyticsArtifacts(body); } finally { isMutating = false; }
      return;
    }

    var anchor =
      (body.querySelector && body.querySelector("#v18-p40-teacher-karte-panel")) ||
      (body.querySelector && body.querySelector("#v18-p39-tc-csv-filtered") &&
        body.querySelector("#v18-p39-tc-csv-filtered").closest &&
        body.querySelector("#v18-p39-tc-csv-filtered").closest(".v18-p39-card")) ||
      null;

    if (!anchor) return;

    var records = loadPortfolioRecords();
    var selectedStuKey = getSelectedKarteStudentKey(body);
    var activeStuKey = uiState.scope === "selected" ? selectedStuKey : "";
    var allSubsMap = {};
    records.forEach(function (r) { allSubsMap[String((r && r.subject) || "情報・総合・その他")] = true; });
    var allSubs = Object.keys(allSubsMap).sort();
    if (uiState.subject !== "ALL" && allSubs.indexOf(uiState.subject) < 0) {
      uiState.subject = "ALL";
    }

    var sig = [records.length, uiState.scope, activeStuKey, uiState.subject].join("|");
    var existing = body.querySelector ? body.querySelector("#" + PANEL_ID) : null;
    if (!forceRebuild && existing && uiState.lastSig === sig) return;

    ensureStyles();
    var an = analyzeProgression(records, { subject: uiState.subject, studentKey: activeStuKey });
    var diag = getPerfDiagnosticsReport();

    var hasData = an.totalCount > 0;
    var panel = existing || document.createElement("div");
    panel.id = PANEL_ID;

    isMutating = true;
    try {
      _clear(panel);
      var head = _el("div", "p43-head");
      head.appendChild(_el("div", "p43-title", "📈 教科別・単元別 到達推移分析 ＆ CSV・A4サマリー出力（認証済み教員専用）"));
      var stat = _el("div", "", null, { style: "font-size:11px;color:#cbd5e1;" });
      stat.appendChild(_txt("対象件数: "));
      stat.appendChild(_el("strong", "", an.totalCount + "件"));
      stat.appendChild(_txt(" ／ 平均: "));
      stat.appendChild(_el("strong", "", an.overall.avgPoints + "点"));
      head.appendChild(stat);
      panel.appendChild(head);

      var ctrl1 = _el("div", "p43-ctrl");
      var lbScope = _el("label");
      lbScope.appendChild(_txt("集計範囲: "));
      var scopeSelEl = _el("select", "", null, { id: "v18-p43-scope" });
      scopeSelEl.appendChild(_el("option", "", "全体（全児童・生徒）", { value: "all", selected: uiState.scope === "all" }));
      scopeSelEl.appendChild(_el("option", "", "上段カルテで選択中の児童のみ", { value: "selected", selected: uiState.scope === "selected", disabled: !selectedStuKey }));
      scopeSelEl.value = uiState.scope;
      lbScope.appendChild(scopeSelEl);
      ctrl1.appendChild(lbScope);

      var lbSub = _el("label");
      lbSub.appendChild(_txt("教科: "));
      var subSelEl = _el("select", "", null, { id: "v18-p43-subject" });
      subSelEl.appendChild(_el("option", "", "全教科 (" + records.length + "件)", { value: "ALL", selected: uiState.subject === "ALL" }));
      allSubs.forEach(function (sv) {
        subSelEl.appendChild(_el("option", "", sv, { value: sv, selected: sv === uiState.subject }));
      });
      subSelEl.value = uiState.subject;
      lbSub.appendChild(subSelEl);
      ctrl1.appendChild(lbSub);
      panel.appendChild(ctrl1);

      var tw1 = _el("div", "p43-tbl-wrap");
      var t1 = _el("table");
      var th1 = _el("thead");
      var hr1 = _el("tr");
      ["教科", "件数", "初回→最新", "得点Δ", "平均", "4観点(Ⅰ/Ⅱ/Ⅲ/Ⅳ)", "L分布", "見取り"].forEach(function (h) { hr1.appendChild(_el("th", "", h)); });
      th1.appendChild(hr1);
      t1.appendChild(th1);
      var tb1 = _el("tbody");
      if (an.bySubject.length) {
        an.bySubject.forEach(function (r) {
          var cls = r.deltaPoints > 0 ? "p43-pos" : (r.deltaPoints < 0 ? "p43-neg" : "");
          var dTxt = (r.deltaPoints > 0 ? "+" : "") + r.deltaPoints;
          var tr = _el("tr");
          var tdSub = _el("td"); tdSub.appendChild(_el("strong", "", r.subject)); tr.appendChild(tdSub);
          tr.appendChild(_el("td", "", String(r.count)));
          var tdLv = _el("td"); tdLv.appendChild(_txt(String(r.firstLevel) + " → ")); tdLv.appendChild(_el("strong", "", r.latestLevel)); tr.appendChild(tdLv);
          tr.appendChild(_el("td", cls, dTxt));
          tr.appendChild(_el("td", "", String(r.avgPoints)));
          tr.appendChild(_el("td", "", r.avgAxes.s1 + "/" + r.avgAxes.s2 + "/" + r.avgAxes.s3 + "/" + r.avgAxes.s4));
          tr.appendChild(_el("td", "", "L1:" + r.dist.L1 + " L2:" + r.dist.L2 + " L3:" + r.dist.L3 + " L4:" + r.dist.L4));
          tr.appendChild(_el("td", "", r.alertNote || "順調"));
          tb1.appendChild(tr);
        });
      } else {
        var er1 = _el("tr");
        er1.appendChild(_el("td", "", "記録が蓄積されると教科別推移が表示されます", { colspan: "8", style: "text-align:center;color:#94a3b8;" }));
        tb1.appendChild(er1);
      }
      t1.appendChild(tb1);
      tw1.appendChild(t1);
      panel.appendChild(tw1);

      var tw2 = _el("div", "p43-tbl-wrap");
      var t2 = _el("table");
      var th2 = _el("thead");
      var hr2 = _el("tr");
      ["教科", "単元・キーワード上位", "件数", "初回→最新", "得点Δ", "平均"].forEach(function (h) { hr2.appendChild(_el("th", "", h)); });
      th2.appendChild(hr2);
      t2.appendChild(th2);
      var tb2 = _el("tbody");
      var unitsTop = an.byUnit.slice(0, 8);
      if (unitsTop.length) {
        unitsTop.forEach(function (r) {
          var cls = r.deltaPoints > 0 ? "p43-pos" : (r.deltaPoints < 0 ? "p43-neg" : "");
          var dTxt = (r.deltaPoints > 0 ? "+" : "") + r.deltaPoints;
          var tr = _el("tr");
          tr.appendChild(_el("td", "", r.subject));
          var tdLb = _el("td"); tdLb.appendChild(_el("strong", "", r.label)); tr.appendChild(tdLb);
          tr.appendChild(_el("td", "", String(r.count)));
          tr.appendChild(_el("td", "", String(r.firstLevel) + " → " + String(r.latestLevel)));
          tr.appendChild(_el("td", cls, dTxt));
          tr.appendChild(_el("td", "", String(r.avgPoints)));
          tb2.appendChild(tr);
        });
      } else {
        var er2 = _el("tr");
        er2.appendChild(_el("td", "", "単元・キーワード別データなし", { colspan: "6", style: "text-align:center;color:#94a3b8;" }));
        tb2.appendChild(er2);
      }
      t2.appendChild(tb2);
      tw2.appendChild(t2);
      panel.appendChild(tw2);

      var ctrl2 = _el("div", "p43-ctrl");
      ctrl2.appendChild(_el("button", "p43-btn ok", "📊 教科・単元推移CSV (BOM付)", { type: "button", id: "v18-p43-csv-prog", disabled: !hasData }));
      ctrl2.appendChild(_el("button", "p43-btn ok", "📝 全員所見・推移一覧CSV (BOM付)", { type: "button", id: "v18-p43-csv-shoken", disabled: !records.length }));
      ctrl2.appendChild(_el("button", "p43-btn gold", "🖨️ 推移サマリーA4印刷", { type: "button", id: "v18-p43-print-sum", disabled: !hasData }));
      ctrl2.appendChild(_el("button", "p43-btn sec", "💾 サマリーHTML保存", { type: "button", id: "v18-p43-dl-sum", disabled: !hasData }));
      panel.appendChild(ctrl2);

      panel.appendChild(_el("div", "p43-msg", "", { id: "v18-p43-msg" }));

      var det = _el("details", "p43-diag");
      det.appendChild(_el("summary", "", "⚙️ 端末・オフライン稼働診断（容量: " + diag.storage.approxKB + " KB / " + diag.storage.keyCount + "キー / パック: " + diag.loader.loaded + "/" + diag.loader.total + "）", { style: "cursor:pointer;" }));
      var diagDiv = _el("div", "", null, { style: "margin-top:4px;line-height:1.5;" });
      diagDiv.appendChild(_txt("実行形態: "));
      diagDiv.appendChild(_el("strong", "", diag.isOfflineBundle ? "オフライン1ファイル版" : "通常Web版"));
      diagDiv.appendChild(_txt(" ／ 起動経過: " + diag.bootElapsedMs + " ms ／ DOM数: " + diag.domNodes + (diag.heapMB != null ? (" ／ JSヒープ: " + diag.heapMB + " MB") : "")));
      diagDiv.appendChild(_el("br"));
      diagDiv.appendChild(_txt("localStorage目安使用率: " + diag.storage.quotaHintPct + "% ／ セーブ移行ディープマージ: " + (diag.modules.saveTransfer ? "有効" : "待機")));
      det.appendChild(diagDiv);
      panel.appendChild(det);

      if (!existing && anchor.parentNode) {
        anchor.parentNode.insertBefore(panel, anchor.nextSibling);
      }

      var msgEl = panel.querySelector("#v18-p43-msg");
      var setMsg = function (t) { if (msgEl) msgEl.textContent = t; };

      var scopeSel = panel.querySelector("#v18-p43-scope");
      var subSel = panel.querySelector("#v18-p43-subject");
      if (scopeSel) {
        scopeSel.addEventListener("change", function () {
          uiState.scope = scopeSel.value === "selected" ? "selected" : "all";
          syncTeacherAnalyticsPanel(modal, body, true);
        });
      }
      if (subSel) {
        subSel.addEventListener("change", function () {
          uiState.subject = subSel.value || "ALL";
          syncTeacherAnalyticsPanel(modal, body, true);
        });
      }

      var csvProgBtn = panel.querySelector("#v18-p43-csv-prog");
      if (csvProgBtn) {
        csvProgBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherAnalyticsArtifacts(body); return; }
          var csv = buildProgressionCsv(loadPortfolioRecords(), { subject: uiState.subject, studentKey: activeStuKey });
          var ok = downloadTextFile(csv, "hoshivatari_progression_" + formatDateYMD(new Date()) + ".csv", "text/csv;charset=utf-8");
          setMsg(ok ? "✅ 教科・単元推移CSV（BOM付）を保存しました。" : "⚠️ 保存できませんでした。");
        });
      }

      var csvShokenBtn = panel.querySelector("#v18-p43-csv-shoken");
      if (csvShokenBtn) {
        csvShokenBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherAnalyticsArtifacts(body); return; }
          var stySel = body.querySelector ? body.querySelector("#v18-p40-tc-style") : null;
          var lenSel = body.querySelector ? body.querySelector("#v18-p40-tc-len") : null;
          var csv = buildShokenSummaryCsv(loadPortfolioRecords(), {
            style: stySel ? stySel.value : "keigo",
            length: lenSel ? lenSel.value : "standard"
          });
          var ok = downloadTextFile(csv, "hoshivatari_shoken_summary_" + formatDateYMD(new Date()) + ".csv", "text/csv;charset=utf-8");
          setMsg(ok ? "✅ 全員分の所見・推移一覧CSV（BOM付）を保存しました。" : "⚠️ 保存できませんでした。");
        });
      }

      var printBtn = panel.querySelector("#v18-p43-print-sum");
      if (printBtn) {
        printBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherAnalyticsArtifacts(body); return; }
          var scopeTitle = uiState.scope === "selected" ? "選択児童・生徒" : "全体（学級・全記録）";
          var inner = buildProgressionSummaryHtml(loadPortfolioRecords(), {
            subject: uiState.subject,
            studentKey: activeStuKey,
            scopeTitle: scopeTitle
          });
          openSummaryPrintPreview("教科別・単元別 到達推移サマリー（A4）", inner);
          setMsg("🖨️ A4印刷プレビューを開きました。");
        });
      }

      var dlBtn = panel.querySelector("#v18-p43-dl-sum");
      if (dlBtn) {
        dlBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherAnalyticsArtifacts(body); return; }
          var scopeTitle = uiState.scope === "selected" ? "選択児童・生徒" : "全体（学級・全記録）";
          var inner = buildProgressionSummaryHtml(loadPortfolioRecords(), {
            subject: uiState.subject,
            studentKey: activeStuKey,
            scopeTitle: scopeTitle
          });
          var doc = wrapStandaloneSummaryHtml("教科別・単元別 到達推移サマリー", inner, false);
          var ok = downloadTextFile(doc, "hoshivatari_progression_summary_" + formatDateYMD(new Date()) + ".html", "text/html;charset=utf-8");
          setMsg(ok ? "✅ 推移サマリーHTMLを保存しました。" : "⚠️ 保存できませんでした。");
        });
      }

      uiState.lastSig = sig;
    } finally {
      isMutating = false;
    }
  }

  function syncNow(forceRebuild) {
    if (typeof document === "undefined") return;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) {
      removeTeacherAnalyticsArtifacts(null);
      return;
    }
    var body = modal.querySelector ? modal.querySelector(".v14-pk-body") : null;
    if (!body) return;
    attachBodyObserverIfReady(body);
    syncTeacherAnalyticsPanel(modal, body, !!forceRebuild);
  }

  function scheduleSync() {
    if (isMutating) return;
    if (scheduledTimer) clearTimeout(scheduledTimer);
    scheduledTimer = setTimeout(function () {
      scheduledTimer = null;
      syncNow(false);
    }, 80);
  }

  function attachBodyObserverIfReady(body) {
    if (!body || body === observedBody || typeof MutationObserver === "undefined") return;
    if (bodyObserver) {
      try { bodyObserver.disconnect(); } catch (_) { void _; }
    }
    observedBody = body;
    bodyObserver = new MutationObserver(function () {
      if (!isMutating) scheduleSync();
    });
    try {
      bodyObserver.observe(body, { childList: true, subtree: true });
    } catch (_) { void _; }
  }

  function installHooks() {
    installSaveTransferEnhancement();
    scheduleIdlePackWarmup();

    if (typeof document !== "undefined") {
      document.addEventListener("keydown", function (e) {
        if (e && e.key === "Escape") {
          var ov = document.getElementById(PRINT_OV_ID);
          if (ov) {
            closeFallbackPrintOverlay();
          }
        }
      });

      if (typeof MutationObserver !== "undefined" && document.body && !rootObserver) {
        rootObserver = new MutationObserver(function () {
          if (!isMutating) scheduleSync();
        });
        try {
          rootObserver.observe(document.body, { childList: true, subtree: false });
        } catch (_) { void _; }
      }
      setTimeout(function () {
        installSaveTransferEnhancement();
        syncNow(false);
      }, 150);
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installHooks);
    } else {
      installHooks();
    }
  } else {
    installSaveTransferEnhancement();
  }

  SL.V18PerfDiagnostics = {
    _ver: 1,
    getReport: getPerfDiagnosticsReport,
    estimateStorageReport: estimateStorageReport
  };

  SL.V18Phase43Pro = {
    _ver: 1,
    mergeInquirySyncObjects: mergeInquirySyncObjects,
    mergePortfolioArrays: mergePortfolioArrays,
    mergeGrowthHistoryObjects: mergeGrowthHistoryObjects,
    mergeLocalStorageEntry: mergeLocalStorageEntry,
    summarizePayloadEnhanced: summarizePayloadEnhanced,
    installSaveTransferEnhancement: installSaveTransferEnhancement,
    analyzeProgression: analyzeProgression,
    buildProgressionCsv: buildProgressionCsv,
    buildShokenSummaryCsv: buildShokenSummaryCsv,
    buildProgressionSummaryHtml: buildProgressionSummaryHtml,
    wrapStandaloneSummaryHtml: wrapStandaloneSummaryHtml,
    syncNow: syncNow,
    getPerfDiagnosticsReport: getPerfDiagnosticsReport
  };
})();
/* V18_PHASE43_SYNC_ANALYTICS_PERF_PRO_END */
