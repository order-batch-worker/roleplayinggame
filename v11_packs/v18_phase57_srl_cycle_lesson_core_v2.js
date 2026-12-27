(function () {
  "use strict";
  var SL = (typeof window !== "undefined" ? (window.SL = window.SL || {}) : {});

  /* =========================================================================
   * Phase 57c: SL.V18SharedCore v2 非破壊拡張＆共通ユーティリティ正規層
   * ========================================================================= */
  var baseCore = SL.V18SharedCore || {};

  function fallbackFnv1aHex(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0).toString(16)).padStart(8, "0");
  }

  function fallbackUtf8ToBytes(str) {
    var s = String(str || "");
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 128) out.push(c);
      else if (c < 2048) out.push(192 | (c >> 6), 128 | (c & 63));
      else if ((c & 0xfc00) === 0xd800 && i + 1 < s.length && (s.charCodeAt(i + 1) & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c & 0x3ff) << 10) + (s.charCodeAt(++i) & 0x3ff);
        out.push(240 | (c >> 18), 128 | ((c >> 12) & 63), 128 | ((c >> 6) & 63), 128 | (c & 63));
      } else {
        out.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
      }
    }
    return out;
  }

  function fallbackBytesToUtf8(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; ) {
      var b1 = bytes[i++];
      if (b1 < 128) out += String.fromCharCode(b1);
      else if (b1 >= 192 && b1 < 224) out += String.fromCharCode(((b1 & 31) << 6) | (bytes[i++] & 63));
      else if (b1 >= 224 && b1 < 240) out += String.fromCharCode(((b1 & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      else {
        var cp = (((b1 & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63)) - 0x10000;
        out += String.fromCharCode(0xd800 | (cp >> 10), 0xdc00 | (cp & 0x3ff));
      }
    }
    return out;
  }

  function fallbackToB64(str) {
    var bytes = fallbackUtf8ToBytes(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    if (typeof btoa === "function") return btoa(bin);
    if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
    return "";
  }

  function fallbackFromB64(b64) {
    var bin = "";
    if (typeof atob === "function") bin = atob(String(b64 || ""));
    else if (typeof Buffer !== "undefined") return Buffer.from(String(b64 || ""), "base64").toString("utf8");
    var bytes = [];
    for (var i = 0; i < bin.length; i++) bytes.push(bin.charCodeAt(i));
    return fallbackBytesToUtf8(bytes);
  }

  function fallbackEscapeHtml(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fallbackSanitizeCsvCell(val) {
    var s = String(val == null ? "" : val).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function fallbackBuildBomCsv(headers, rows) {
    var sc = baseCore.sanitizeCsvCell || fallbackSanitizeCsvCell;
    var lines = [(headers || []).map(sc).join(",")];
    (rows || []).forEach(function (r) {
      lines.push((r || []).map(sc).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  var fnv1aHex = baseCore.fnv1aHex || fallbackFnv1aHex;
  var toBase64Utf8 = baseCore.toBase64Utf8 || fallbackToB64;
  var fromBase64Utf8 = baseCore.fromBase64Utf8 || fallbackFromB64;
  var escapeHtml = baseCore.escapeHtml || fallbackEscapeHtml;
  var sanitizeCsvCell = baseCore.sanitizeCsvCell || fallbackSanitizeCsvCell;
  var buildBomCsv = baseCore.buildBomCsv || fallbackBuildBomCsv;

  var encodeSignedCode = baseCore.encodeSignedCode || function (prefix, salt, payloadObj) {
    var b64 = toBase64Utf8(JSON.stringify(payloadObj));
    var sig = fnv1aHex(String(salt || "") + "|" + b64);
    return String(prefix || "") + b64 + "." + sig;
  };

  var decodeSignedCode = baseCore.decodeSignedCode || function (rawCode, prefix, salt, expectedVersion) {
    var raw = String(rawCode || "").trim();
    if (raw.indexOf(prefix) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = raw.slice(prefix.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var b64 = body.slice(0, dot);
    var sig = body.slice(dot + 1).trim();
    var expected = fnv1aHex(String(salt || "") + "|" + b64);
    if (sig !== expected) return { ok: false, error: "checksum_mismatch" };
    try {
      var parsed = JSON.parse(fromBase64Utf8(b64));
      if (expectedVersion != null && (!parsed || parsed.v !== expectedVersion)) {
        return { ok: false, error: "invalid_version" };
      }
      return { ok: true, payload: parsed, checksum: sig };
    } catch (e) {
      return { ok: false, error: "parse_error" };
    }
  };

  function safeStorageGet(key, fallback) {
    try {
      if (typeof localStorage === "undefined") return fallback;
      var raw = localStorage.getItem(String(key));
      if (raw == null || raw === "") return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      if (typeof localStorage === "undefined") return { ok: false, error: "no_storage" };
      localStorage.setItem(String(key), JSON.stringify(value));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: "storage_write_failed" };
    }
  }

  function safeStorageRemove(key) {
    try {
      if (typeof localStorage === "undefined") return { ok: false, error: "no_storage" };
      localStorage.removeItem(String(key));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: "storage_remove_failed" };
    }
  }

  function normalizeGradeBand(raw) {
    var s = String(raw || "").toLowerCase();
    if (s === "elem_low" || s === "low" || s === "1" || s === "2") return "elem_low";
    if (s === "elem_mid" || s === "mid" || s === "3" || s === "4") return "elem_mid";
    if (s === "elem_high" || s === "high" || s === "5" || s === "6") return "elem_high";
    return "jhs";
  }

  function wrapA4PrintHtml(opts) {
    var o = opts || {};
    var orient = o.orientation === "landscape" ? "landscape" : "portrait";
    var title = escapeHtml(o.title || "学習レポート");
    var subtitle = o.subtitle ? "<p class='a4-sub'>" + escapeHtml(o.subtitle) + "</p>" : "";
    var footer = escapeHtml(o.footerText || "星渡りの系譜 DX ローカル生成（外部送信なし）");
    var bodyHtml = String(o.bodyHtml || "");
    var pageCss = "@page{size:A4 " + orient + ";margin:10mm;}" +
      "body{font-family:sans-serif;color:#1e293b;margin:0;padding:12px;line-height:1.45;font-size:12px;}" +
      "h1{font-size:16px;margin:0 0 4px;color:#0f172a;border-bottom:2px solid #0284c7;padding-bottom:4px;}" +
      ".a4-sub{margin:0 0 10px;color:#475569;font-size:11px;}" +
      ".a4-box{border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;margin-bottom:8px;page-break-inside:avoid;}" +
      "table{width:100%;border-collapse:collapse;margin:6px 0;font-size:11px;}" +
      "th,td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left;vertical-align:top;}" +
      "th{background:#f1f5f9;color:#0f172a;}" +
      ".a4-foot{margin-top:10px;border-top:1px solid #cbd5e1;padding-top:4px;font-size:10px;color:#64748b;text-align:right;}" +
      "@media print{.no-print{display:none!important;}}";
    return [
      "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>",
      "<title>", title, "</title>",
      "<style>", pageCss, "</style></head>",
      "<div class='a4-sheet' data-orientation='", orient, "'>",
      "<h1>", title, "</h1>", subtitle,
      bodyHtml,
      "<div class='a4-foot'>", footer, "</div>",
      "</div><" + "/html>"
    ].join("");
  }

  var _phaseAdapters = {};
  function registerPhaseAdapter(phaseId, meta) {
    var id = String(phaseId || "").trim();
    if (!id) return false;
    var m = meta || {};
    _phaseAdapters[id] = {
      phaseId: id,
      ver: m.ver || 1,
      usesCsv: !!m.usesCsv,
      usesPrint: !!m.usesPrint,
      usesStorage: !!m.usesStorage,
      usesSignedCode: !!m.usesSignedCode,
      registeredAt: m.registeredAt || new Date().toISOString()
    };
    return true;
  }

  function getRegisteredPhases() {
    return Object.keys(_phaseAdapters).sort().map(function (k) {
      return Object.assign({}, _phaseAdapters[k]);
    });
  }

  function auditSharedCoreAdoption() {
    var detected = [];
    var candidates = [
      ["p51", "V18Phase51HomeUxPortfolioPro"],
      ["p52", "V18Phase52HomeEvalFeedbackPro"],
      ["p53", "V18Phase53ParentSummaryNoteTags"],
      ["p54", "V18Phase54GrowthGalleryRollover"],
      ["p55", "V18Phase55DemoArchiveClassHub"],
      ["p56", "V18Phase56LessonSrlSharedCore"],
      ["p57", "V18Phase57SrlCycleLessonCoreV2"]
    ];
    candidates.forEach(function (pair) {
      if (SL[pair[1]]) detected.push(pair[0]);
    });
    var reg = getRegisteredPhases();
    var coreApis = [
      "fnv1aHex", "toBase64Utf8", "fromBase64Utf8", "encodeSignedCode", "decodeSignedCode",
      "escapeHtml", "sanitizeCsvCell", "buildBomCsv", "safeStorageGet", "safeStorageSet",
      "safeStorageRemove", "normalizeGradeBand", "wrapA4PrintHtml", "registerPhaseAdapter",
      "getRegisteredPhases", "auditSharedCoreAdoption"
    ];
    var missingApis = coreApis.filter(function (k) { return typeof SL.V18SharedCore[k] !== "function"; });
    return {
      ok: missingApis.length === 0 && reg.length >= 1,
      coreVersion: SL.V18SharedCore._ver,
      registeredCount: reg.length,
      registeredPhases: reg.map(function (r) { return r.phaseId; }),
      detectedPhases: detected,
      missingApis: missingApis
    };
  }

  SL.V18SharedCore = Object.assign({}, baseCore, {
    _ver: 2,
    fnv1aHex: fnv1aHex,
    toBase64Utf8: toBase64Utf8,
    fromBase64Utf8: fromBase64Utf8,
    encodeSignedCode: encodeSignedCode,
    decodeSignedCode: decodeSignedCode,
    escapeHtml: escapeHtml,
    sanitizeCsvCell: sanitizeCsvCell,
    buildBomCsv: buildBomCsv,
    safeStorageGet: safeStorageGet,
    safeStorageSet: safeStorageSet,
    safeStorageRemove: safeStorageRemove,
    normalizeGradeBand: normalizeGradeBand,
    wrapA4PrintHtml: wrapA4PrintHtml,
    registerPhaseAdapter: registerPhaseAdapter,
    getRegisteredPhases: getRegisteredPhases,
    auditSharedCoreAdoption: auditSharedCoreAdoption
  });

  if (typeof SL.V18SharedCore.ensurePrintMobileStyle !== "function") {
    SL.V18SharedCore.ensurePrintMobileStyle = function (styleId, extraCss) {
      if (typeof document === "undefined") return null;
      var id = String(styleId || "v18-shared-print-mobile-style");
      var el = document.getElementById(id);
      if (!el) {
        el = document.createElement("style");
        el.id = id;
        var css = "@media print{.v18-no-print{display:none!important;}}" +
          "@media (max-width:768px){.v18-touch-btn{min-height:44px;min-width:44px;}}" +
          String(extraCss || "");
        el.textContent = css;
        if (document.head && typeof document.head.appendChild === "function") document.head.appendChild(el);
        else if (document.body && typeof document.body.appendChild === "function") document.body.appendChild(el);
      }
      return el;
    };
  }

  /* 既存ロード済みフェーズを非破壊登録 */
  if (SL.V18Phase56LessonSrlSharedCore) {
    registerPhaseAdapter("phase56", { ver: 1, usesCsv: true, usesPrint: true, usesStorage: true, usesSignedCode: true });
  }
  registerPhaseAdapter("phase57", { ver: 1, usesCsv: true, usesPrint: true, usesStorage: true, usesSignedCode: true });

  /* =========================================================================
   * 定数・共通判定
   * ========================================================================= */
  var MODAL_ID = "v18-p57-modal";
  var STYLE_ID = "v18-p57-style";
  var STORAGE_CYCLES = "SL_P57_SRL_CYCLES_V1";
  var SHARE_PREFIX_57 = "SLCFG57:";
  var SHARE_SALT_57 = "SL_P57_SRL_CYCLE_V1";
  var LESSON_PREFIX_57 = "SLLSN57:";
  var LESSON_SALT_57 = "SL_P57_ANON_LESSON_V1";
  var MAX_CYCLES = 40;

  var SUBJECTS_10 = ["国語", "社会", "算数・数学", "理科", "英語", "音楽", "美術", "保健体育", "技術・家庭", "総合"];
  var LESSON_PHASES = [
    { id: "intro", label: "導入（問い・めあて・モヤモヤ共有）" },
    { id: "develop", label: "展開（見方・考え方の発揮・協働追究）" },
    { id: "summary", label: "まとめ（統合・振り返り・次時への接続）" }
  ];

  var NEXT_MOVE_BY_CONFIDENCE = {
    low: "まずは1問だけ声に出して手順をたどり、わかった所とモヤモヤの境目に印をつけよう",
    mid: "紙ノートに『なぜそう言えるか』を1行だけ書き足して、似た問題でたしかめよう",
    high: "別の解き方や具体例を1つ作って、友だちや家族に30秒で説明できるようにしよう"
  };

  function isHomeStudyEdition() {
    if (typeof window !== "undefined") {
      if (window.__SL_HOME_STUDY_EDITION__ === true) return true;
      if (window.SL && window.SL.V18HomeStudyStandaloneShell) return true;
    }
    return false;
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function makeId(prefix) {
    return String(prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 100000).toString(36);
  }

  /* =========================================================================
   * Phase 57a: 自己調整サイクル完結（作戦→実践→紙ノート根拠省察→次の一手）
   * ========================================================================= */
  function loadCycles() {
    var list = safeStorageGet(STORAGE_CYCLES, []);
    return Array.isArray(list) ? list : [];
  }

  function saveCycles(list) {
    var trimmed = (Array.isArray(list) ? list : []).slice(0, MAX_CYCLES);
    return safeStorageSet(STORAGE_CYCLES, trimmed);
  }

  function getSrlCycles(filter) {
    var f = filter || {};
    var list = loadCycles();
    return list.filter(function (c) {
      if (f.subject && c.subject !== f.subject) return false;
      if (f.status && c.status !== f.status) return false;
      return true;
    });
  }

  function startSrlCycle(opts) {
    var o = opts || {};
    var active56 = (SL.V18Phase56LessonSrlSharedCore && typeof SL.V18Phase56LessonSrlSharedCore.getActiveSrlPlan === "function")
      ? SL.V18Phase56LessonSrlSharedCore.getActiveSrlPlan()
      : null;
    var subject = String(o.subject || (active56 && active56.subject) || "算数・数学").trim();
    if (SUBJECTS_10.indexOf(subject) < 0) subject = "算数・数学";
    var gradeBand = normalizeGradeBand(o.gradeBand || (active56 && active56.gradeBand) || "jhs");
    var moveTitle = String(o.moveTitle || (active56 && active56.moveTitle) || "つまずきの境目を1行で言語化する作戦").trim().slice(0, 120);
    var unitName = String(o.unitName || "今の単元").trim().slice(0, 80);
    var goalText = String(o.goalText || "自分の言葉で理由を説明できるようになる").trim().slice(0, 160);
    var cycle = {
      id: makeId("cyc"),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      gradeBand: gradeBand,
      subject: subject,
      unitName: unitName,
      moyamoyaId: String(o.moyamoyaId || (active56 && active56.moyamoyaId) || "concept"),
      moveId: String(o.moveId || (active56 && active56.moveId) || "custom"),
      moveTitle: moveTitle,
      goalText: goalText,
      stage: "plan",
      status: "active",
      practice: null,
      evidenceNotes: [],
      reflection: null,
      nextCycleSeed: null
    };
    var list = loadCycles();
    list.unshift(cycle);
    saveCycles(list);
    return { ok: true, cycle: cycle, total: Math.min(list.length, MAX_CYCLES) };
  }

  function findCycleIndex(list, cycleId) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === cycleId) return i;
    }
    return -1;
  }

  function recordCyclePractice(cycleId, opts) {
    var list = loadCycles();
    var idx = findCycleIndex(list, cycleId);
    if (idx < 0) return { ok: false, error: "cycle_not_found" };
    var o = opts || {};
    var mins = Math.max(1, Math.min(180, Number(o.minutes || 10)));
    var effort = Math.max(1, Math.min(5, Number(o.effortLevel || 3)));
    var doneSteps = Math.max(0, Math.min(10, Number(o.doneSteps || 1)));
    var memo = String(o.practiceMemo || "").trim().slice(0, 240);
    list[idx].practice = {
      recordedAt: nowIso(),
      minutes: mins,
      effortLevel: effort,
      doneSteps: doneSteps,
      practiceMemo: memo
    };
    if (list[idx].stage === "plan") list[idx].stage = "practice";
    list[idx].updatedAt = nowIso();
    saveCycles(list);
    return { ok: true, cycle: list[idx] };
  }

  function linkPaperNoteEvidence(cycleId, opts) {
    var list = loadCycles();
    var idx = findCycleIndex(list, cycleId);
    if (idx < 0) return { ok: false, error: "cycle_not_found" };
    var o = opts || {};
    var viewpointTag = String(o.viewpointTag || "根拠・見方・考え方").trim().slice(0, 60);
    var evidenceText = String(o.evidenceText || "").trim().slice(0, 240);
    if (!evidenceText) return { ok: false, error: "empty_evidence" };
    var noteId = String(o.noteId || "");
    var bridgedP56 = false;
    if (!noteId && o.alsoSaveQuickNote && SL.V18Phase56LessonSrlSharedCore && typeof SL.V18Phase56LessonSrlSharedCore.saveQuickPaperNote === "function") {
      var saved = SL.V18Phase56LessonSrlSharedCore.saveQuickPaperNote({
        subject: list[idx].subject,
        viewpointTag: viewpointTag,
        memo: evidenceText,
        moyamoyaId: list[idx].moyamoyaId
      });
      if (saved && saved.ok && saved.note) {
        noteId = saved.note.id;
        bridgedP56 = true;
      }
    }
    var ev = {
      id: makeId("ev"),
      noteId: noteId || makeId("note"),
      linkedAt: nowIso(),
      subject: list[idx].subject,
      viewpointTag: viewpointTag,
      evidenceText: evidenceText
    };
    list[idx].evidenceNotes = Array.isArray(list[idx].evidenceNotes) ? list[idx].evidenceNotes : [];
    list[idx].evidenceNotes.push(ev);
    if (list[idx].stage === "plan" || list[idx].stage === "practice") list[idx].stage = "evidence";
    list[idx].updatedAt = nowIso();
    saveCycles(list);
    return { ok: true, evidence: ev, cycle: list[idx], bridgedP56: bridgedP56 };
  }

  function completeCycleReflection(cycleId, opts) {
    var list = loadCycles();
    var idx = findCycleIndex(list, cycleId);
    if (idx < 0) return { ok: false, error: "cycle_not_found" };
    var o = opts || {};
    var whatWorked = String(o.whatWorked || "").trim().slice(0, 240);
    var stillMoyamoya = String(o.stillMoyamoya || "").trim().slice(0, 200);
    var confLevel = (o.confidenceLevel === "low" || o.confidenceLevel === "high") ? o.confidenceLevel : "mid";
    if (!whatWorked) return { ok: false, error: "empty_reflection" };
    var autoNext = NEXT_MOVE_BY_CONFIDENCE[confLevel];
    var nextMove = String(o.nextMoveSuggestion || autoNext).trim().slice(0, 160);

    list[idx].reflection = {
      completedAt: nowIso(),
      whatWorked: whatWorked,
      stillMoyamoya: stillMoyamoya,
      confidenceLevel: confLevel,
      hasPaperEvidence: !!(list[idx].evidenceNotes && list[idx].evidenceNotes.length > 0)
    };
    list[idx].nextCycleSeed = {
      subject: list[idx].subject,
      unitName: list[idx].unitName,
      gradeBand: list[idx].gradeBand,
      moveTitle: nextMove,
      inheritedMoyamoya: stillMoyamoya || "つぎのステップで定着確認"
    };
    list[idx].stage = "completed";
    list[idx].status = "completed";
    list[idx].updatedAt = nowIso();
    saveCycles(list);
    return { ok: true, cycle: list[idx], nextCycleSeed: list[idx].nextCycleSeed };
  }

  function buildWeeklySrlSummary(opts) {
    var o = opts || {};
    var list = getSrlCycles(o);
    var total = list.length;
    var completed = list.filter(function (c) { return c.status === "completed"; }).length;
    var withEvidence = list.filter(function (c) { return c.evidenceNotes && c.evidenceNotes.length > 0; }).length;
    var totalMins = 0;
    var vpCounts = {};
    list.forEach(function (c) {
      if (c.practice && c.practice.minutes) totalMins += Number(c.practice.minutes);
      (c.evidenceNotes || []).forEach(function (ev) {
        var k = ev.viewpointTag || "見方・考え方";
        vpCounts[k] = (vpCounts[k] || 0) + 1;
      });
    });
    var topViewpoints = Object.keys(vpCounts).map(function (k) {
      return { tag: k, count: vpCounts[k] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 3);

    var gb = normalizeGradeBand(o.gradeBand || (list[0] && list[0].gradeBand) || "jhs");
    var completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    var evidenceRate = total > 0 ? Math.round((withEvidence / total) * 100) : 0;
    var cheer = gb === "elem_low"
      ? "さくせんを たてて ノートに かいて ふりかえれたね！ つぎの いっぽも たのしみだよ。"
      : (gb === "elem_mid" || gb === "elem_high")
        ? "作戦から紙ノートでのふり返りまでつなげられています。うまくいった工夫を次の単元にも活かそう！"
        : "作戦・実践・紙ノート根拠・省察の自己調整サイクルが可視化されています。次の一手へ接続しましょう。";

    return {
      gradeBand: gb,
      totalCycles: total,
      completedCycles: completed,
      completionRate: completionRate,
      evidenceLinkedCycles: withEvidence,
      evidenceRate: evidenceRate,
      totalPracticeMinutes: totalMins,
      topViewpoints: topViewpoints,
      cheerMessage: cheer,
      latestNextSeed: (list.find(function (c) { return c.nextCycleSeed; }) || {}).nextCycleSeed || null
    };
  }

  function renderWeeklyCycleA4Html(opts) {
    var summary = buildWeeklySrlSummary(opts);
    var cycles = getSrlCycles(opts).slice(0, 8);
    var rowsHtml = cycles.map(function (c) {
      var evTxt = (c.evidenceNotes || []).map(function (e) {
        return "[" + e.viewpointTag + "] " + e.evidenceText;
      }).join(" / ") || "（未紐付け）";
      var refTxt = c.reflection ? c.reflection.whatWorked : "（進行中）";
      var nextTxt = c.nextCycleSeed ? c.nextCycleSeed.moveTitle : "—";
      return "<tr>" +
        "<td>" + escapeHtml(c.subject) + "<br><small>" + escapeHtml(c.unitName) + "</small></td>" +
        "<td>" + escapeHtml(c.moveTitle) + "</td>" +
        "<td>" + escapeHtml(evTxt) + "</td>" +
        "<td>" + escapeHtml(refTxt) + "</td>" +
        "<td>" + escapeHtml(nextTxt) + "</td>" +
        "</tr>";
    }).join("") || "<tr><td colspan='5'>記録された自己調整サイクルはまだありません。</td></tr>";

    var bodyHtml =
      "<div class='a4-box'>" +
      "<strong>集計サマリー</strong>：サイクル数 " + summary.totalCycles + "件 ／ 完結率 " + summary.completionRate +
      "% ／ 紙ノート根拠率 " + summary.evidenceRate + "% ／ 累計実践 " + summary.totalPracticeMinutes + "分<br>" +
      "<span>" + escapeHtml(summary.cheerMessage) + "</span>" +
      "</div>" +
      "<table><thead><tr><th>教科・単元</th><th>①作戦</th><th>③紙ノート根拠</th><th>省察</th><th>④次の一手</th></tr></thead>" +
      "<tbody>" + rowsHtml + "</tbody></table>";

    var html = wrapA4PrintHtml({
      title: "自己調整サイクル＆紙ノート根拠 週次ふり返りシート",
      subtitle: "学年帯: " + summary.gradeBand + " ／ 作成日時: " + nowIso().slice(0, 16).replace("T", " "),
      orientation: "portrait",
      bodyHtml: bodyHtml,
      footerText: "星渡りの系譜 DX Phase 57a（完全ローカル生成）"
    });
    return { ok: true, orientation: "portrait", html: html, summary: summary };
  }

  function encodeShareCode57(opts) {
    var o = opts || {};
    var cycles = getSrlCycles().slice(0, 12);
    var payload = {
      v: 1,
      kind: "srl_cycle_57",
      gradeBand: normalizeGradeBand(o.gradeBand || (cycles[0] && cycles[0].gradeBand) || "jhs"),
      exportedAt: nowIso(),
      cycles: cycles
    };
    var code = encodeSignedCode(SHARE_PREFIX_57, SHARE_SALT_57, payload);
    return { ok: true, format: "SLCFG57", code: code, count: cycles.length, payload: payload };
  }

  function decodeShareCode57(code) {
    var res = decodeSignedCode(code, SHARE_PREFIX_57, SHARE_SALT_57, 1);
    if (!res.ok) return res;
    if (!res.payload || res.payload.kind !== "srl_cycle_57" || !Array.isArray(res.payload.cycles)) {
      return { ok: false, error: "invalid_payload" };
    }
    return { ok: true, format: "SLCFG57", payload: res.payload, checksum: res.checksum };
  }

  function importShareCode57(code) {
    var dec = decodeShareCode57(code);
    if (!dec.ok) return dec;
    var existing = loadCycles();
    var idMap = {};
    existing.forEach(function (c) { idMap[c.id] = true; });
    var importedCount = 0;
    dec.payload.cycles.forEach(function (c) {
      if (c && c.id && !idMap[c.id]) {
        existing.push(c);
        idMap[c.id] = true;
        importedCount++;
      }
    });
    existing.sort(function (a, b) {
      return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
    });
    saveCycles(existing);
    return { ok: true, importedCycles: importedCount, totalCycles: Math.min(existing.length, MAX_CYCLES), payload: dec.payload };
  }

  /* =========================================================================
   * Phase 57b: 授業研究・単元改善発展（導入/展開/まとめログ・改善アクション・匿名共有）
   * ※ 家庭学習版では完全遮断・教員データはメモリのみ保持し再ロック時即時消去
   * ========================================================================= */
  var _teacherUnlocked = false;
  var _lessonPhaseLogs = [];
  var _improvementActions = [];

  function guardTeacher57() {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!_teacherUnlocked) return { ok: false, error: "teacher_locked" };
    return null;
  }

  function unlockTeacherMode(pin) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    var p = String(pin || "").trim();
    if (p.length < 4) return { ok: false, error: "pin_too_short" };
    _teacherUnlocked = true;
    return { ok: true, unlocked: true };
  }

  function lockTeacherMode() {
    _teacherUnlocked = false;
    _lessonPhaseLogs.length = 0;
    _improvementActions.length = 0;
    return { ok: true, unlocked: false, clearedLessonData: true };
  }

  function isTeacherUnlocked() {
    if (isHomeStudyEdition()) return false;
    return _teacherUnlocked;
  }

  function normalizeLessonPhase(raw) {
    var s = String(raw || "").toLowerCase();
    if (s === "intro" || s === "導入") return "intro";
    if (s === "summary" || s === "まとめ") return "summary";
    return "develop";
  }

  function recordLessonPhaseLog(opts) {
    var g = guardTeacher57();
    if (g) return g;
    var o = opts || {};
    var subject = String(o.subject || "算数・数学").trim();
    var unitName = String(o.unitName || "").trim().slice(0, 80);
    var phase = normalizeLessonPhase(o.phase);
    var viewpoint = String(o.viewpoint || "").trim().slice(0, 120);
    var studentReaction = String(o.studentReaction || "").trim().slice(0, 260);
    var teacherMove = String(o.teacherMove || "").trim().slice(0, 260);
    if (!viewpoint && !studentReaction && !teacherMove) {
      return { ok: false, error: "empty_phase_log" };
    }
    var entry = {
      id: makeId("lpl"),
      recordedAt: nowIso(),
      subject: subject,
      unitName: unitName || "単元未指定",
      phase: phase,
      viewpoint: viewpoint || "教科の見方・考え方",
      studentReaction: studentReaction,
      teacherMove: teacherMove,
      medium: String(o.medium || "紙ノート＋ICT併用").slice(0, 60)
    };
    _lessonPhaseLogs.push(entry);
    return { ok: true, item: entry, total: _lessonPhaseLogs.length };
  }

  function getLessonPhaseLogs(filter) {
    var g = guardTeacher57();
    if (g) return g;
    var f = filter || {};
    var items = _lessonPhaseLogs.filter(function (it) {
      if (f.phase && it.phase !== normalizeLessonPhase(f.phase)) return false;
      if (f.subject && it.subject !== f.subject) return false;
      return true;
    }).map(function (it) { return Object.assign({}, it); });
    return { ok: true, items: items };
  }

  function addUnitImprovementAction(opts) {
    var g = guardTeacher57();
    if (g) return g;
    var o = opts || {};
    var scope = o.scope === "next_unit" ? "next_unit" : "next_hour";
    var action = String(o.action || "").trim().slice(0, 260);
    if (!action) return { ok: false, error: "empty_action" };
    var item = {
      id: makeId("act"),
      createdAt: nowIso(),
      scope: scope,
      subject: String(o.subject || "算数・数学").trim(),
      unitName: String(o.unitName || "単元未指定").trim().slice(0, 80),
      phase: normalizeLessonPhase(o.phase),
      issue: String(o.issue || "").trim().slice(0, 200),
      action: action,
      evidence: String(o.evidence || "").trim().slice(0, 200)
    };
    _improvementActions.push(item);
    return { ok: true, item: item, total: _improvementActions.length };
  }

  function getUnitImprovementActions() {
    var g = guardTeacher57();
    if (g) return g;
    return {
      ok: true,
      items: _improvementActions.map(function (it) { return Object.assign({}, it); })
    };
  }

  function buildLessonImprovementPack(opts) {
    var g = guardTeacher57();
    if (g) return g;
    var o = opts || {};
    var p56Memos = [];
    if (SL.V18Phase56LessonSrlSharedCore && typeof SL.V18Phase56LessonSrlSharedCore.getLessonStudyMemos === "function") {
      var mRes = SL.V18Phase56LessonSrlSharedCore.getLessonStudyMemos();
      if (mRes && mRes.ok && Array.isArray(mRes.items)) p56Memos = mRes.items;
    }
    var counts = { intro: 0, develop: 0, summary: 0 };
    _lessonPhaseLogs.forEach(function (l) { counts[l.phase] = (counts[l.phase] || 0) + 1; });
    return {
      ok: true,
      pack: {
        generatedAt: nowIso(),
        subject: String(o.subject || (_lessonPhaseLogs[0] && _lessonPhaseLogs[0].subject) || "算数・数学"),
        unitName: String(o.unitName || (_lessonPhaseLogs[0] && _lessonPhaseLogs[0].unitName) || "研究授業単元"),
        orientation: o.orientation === "portrait" ? "portrait" : "landscape",
        phaseCounts: counts,
        phaseLogs: _lessonPhaseLogs.map(function (l) { return Object.assign({}, l); }),
        improvementActions: _improvementActions.map(function (a) { return Object.assign({}, a); }),
        linkedP56MemoCount: p56Memos.length
      }
    };
  }

  function renderLessonImprovementA4Html(opts) {
    var pRes = buildLessonImprovementPack(opts);
    if (!pRes.ok) return pRes;
    var pack = pRes.pack;
    var phaseLabels = { intro: "導入", develop: "展開", summary: "まとめ" };
    var logRows = pack.phaseLogs.map(function (l) {
      return "<tr>" +
        "<td>" + escapeHtml(phaseLabels[l.phase] || l.phase) + "</td>" +
        "<td>" + escapeHtml(l.viewpoint) + "</td>" +
        "<td>" + escapeHtml(l.studentReaction) + "</td>" +
        "<td>" + escapeHtml(l.teacherMove) + "</td>" +
        "<td>" + escapeHtml(l.medium) + "</td>" +
        "</tr>";
    }).join("") || "<tr><td colspan='5'>導入・展開・まとめログは未入力です。</td></tr>";

    var actRows = pack.improvementActions.map(function (a) {
      var sc = a.scope === "next_unit" ? "次単元" : "次時";
      return "<tr>" +
        "<td>" + escapeHtml(sc) + "</td>" +
        "<td>" + escapeHtml(phaseLabels[a.phase] || a.phase) + "</td>" +
        "<td>" + escapeHtml(a.issue) + "</td>" +
        "<td>" + escapeHtml(a.action) + "</td>" +
        "<td>" + escapeHtml(a.evidence) + "</td>" +
        "</tr>";
    }).join("") || "<tr><td colspan='5'>改善アクションは未入力です。</td></tr>";

    var bodyHtml =
      "<div class='a4-box'>" +
      "<strong>対象</strong>：" + escapeHtml(pack.subject) + " ／ " + escapeHtml(pack.unitName) +
      " ｜ ログ件数（導入:" + pack.phaseCounts.intro + "・展開:" + pack.phaseCounts.develop + "・まとめ:" + pack.phaseCounts.summary + "）" +
      " ｜ 連携Phase56メモ: " + pack.linkedP56MemoCount + "件</div>" +
      "<table><thead><tr><th>場面</th><th>教科の見方・考え方</th><th>児童生徒の反応・つまずき</th><th>教師の手立て</th><th>媒体</th></tr></thead>" +
      "<tbody>" + logRows + "</tbody></table>" +
      "<table><thead><tr><th>適用</th><th>場面</th><th>課題</th><th>次時・次単元 改善アクション</th><th>根拠</th></tr></thead>" +
      "<tbody>" + actRows + "</tbody></table>";

    var html = wrapA4PrintHtml({
      title: "授業研究・見方発揮ログ＆次時改善アクションシート（教員専用）",
      subtitle: pack.subject + " / " + pack.unitName + " / " + pack.generatedAt.slice(0, 16).replace("T", " "),
      orientation: pack.orientation,
      bodyHtml: bodyHtml,
      footerText: "星渡りの系譜 DX Phase 57b（教員ローカル専用・再ロック時消去）"
    });
    return { ok: true, orientation: pack.orientation, html: html, pack: pack };
  }

  function buildLessonImprovementCsv(opts) {
    var pRes = buildLessonImprovementPack(opts);
    if (!pRes.ok) return pRes;
    var pack = pRes.pack;
    var headers = ["種別", "教科", "単元", "場面", "見方・課題", "反応・改善アクション", "手立て・根拠", "日時"];
    var rows = [];
    pack.phaseLogs.forEach(function (l) {
      rows.push(["見方発揮ログ", l.subject, l.unitName, l.phase, l.viewpoint, l.studentReaction, l.teacherMove, l.recordedAt]);
    });
    pack.improvementActions.forEach(function (a) {
      rows.push([a.scope === "next_unit" ? "改善(次単元)" : "改善(次時)", a.subject, a.unitName, a.phase, a.issue, a.action, a.evidence, a.createdAt]);
    });
    var csv = buildBomCsv(headers, rows);
    return { ok: true, rowCount: rows.length, csv: csv };
  }

  function stripPiiFields(obj) {
    var forbidden = { studentName: 1, name: 1, email: 1, phone: 1, studentId: 1, personalMemo: 1 };
    var out = {};
    Object.keys(obj || {}).forEach(function (k) {
      if (!forbidden[k]) out[k] = obj[k];
    });
    return out;
  }

  function encodeAnonymousLessonCode57(opts) {
    var pRes = buildLessonImprovementPack(opts);
    if (!pRes.ok) return pRes;
    var pack = pRes.pack;
    var payload = {
      v: 1,
      kind: "anon_lesson_57",
      subject: pack.subject,
      unitName: pack.unitName,
      phaseCounts: pack.phaseCounts,
      phaseLogs: pack.phaseLogs.map(stripPiiFields),
      improvementActions: pack.improvementActions.map(stripPiiFields),
      exportedAt: nowIso()
    };
    var code = encodeSignedCode(LESSON_PREFIX_57, LESSON_SALT_57, payload);
    return { ok: true, format: "SLLSN57", code: code, payload: payload };
  }

  function decodeAnonymousLessonCode57(code) {
    var g = guardTeacher57();
    if (g) return g;
    var res = decodeSignedCode(code, LESSON_PREFIX_57, LESSON_SALT_57, 1);
    if (!res.ok) return res;
    if (!res.payload || res.payload.kind !== "anon_lesson_57") {
      return { ok: false, error: "invalid_payload" };
    }
    return { ok: true, format: "SLLSN57", payload: res.payload, checksum: res.checksum };
  }

  /* =========================================================================
   * UI モーダル（家庭学習版では教員タブ DOM を一切描画しない）
   * ========================================================================= */
  var _escHandler = null;

  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (_escHandler && typeof document.removeEventListener === "function") {
      document.removeEventListener("keydown", _escHandler, true);
    }
    _escHandler = null;
  }

  function openModal(initialTab) {
    if (typeof document === "undefined") return null;
    closeModal();
    SL.V18SharedCore.ensurePrintMobileStyle(STYLE_ID,
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:99996;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:10px;}" +
      "#" + MODAL_ID + " .p57-panel{background:#fff;color:#0f172a;width:min(860px,96vw);max-height:90vh;overflow:auto;border-radius:14px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);}" +
      "#" + MODAL_ID + " .p57-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;}" +
      "#" + MODAL_ID + " .p57-tab{padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;font-weight:700;}" +
      "#" + MODAL_ID + " .p57-tab.active{background:#0284c7;color:#fff;border-color:#0284c7;}" +
      "#" + MODAL_ID + " .p57-card{border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;background:#f8fafc;}"
    );

    var homeOnly = isHomeStudyEdition();
    var tab = String(initialTab || "cycle");
    if (homeOnly && tab === "lesson") tab = "cycle";

    var overlay = document.createElement("div");
    overlay.id = MODAL_ID;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    var summary = buildWeeklySrlSummary();
    var adoption = auditSharedCoreAdoption();

    var mkP57 = function (tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = String(text);
      return el;
    };
    var panel = mkP57("div", "p57-panel");
    var head = mkP57("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;";
    var titleEl = mkP57("h2", "", "🔄 1週間の学びふり返り");
    titleEl.style.cssText = "margin:0;font-size:17px;";
    var closeBtn = mkP57("button", "v18-touch-btn", "✕ 閉じる");
    closeBtn.type = "button";
    closeBtn.id = "p57-close-btn";
    if (typeof closeBtn.addEventListener === "function") closeBtn.addEventListener("click", closeModal);
    head.appendChild(titleEl);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var tabsRow = mkP57("div", "p57-tabs");
    var tabDefs = [
      ["cycle", "🔄 自己調整サイクル"],
      ["weekly", "📄 週次A4＆SLCFG57"],
      ["core", "🛠️ SharedCore v2診断"]
    ];
    if (!homeOnly) tabDefs.push(["lesson", "🏫 授業研究・改善ログ(教員)"]);
    tabDefs.forEach(function (td) {
      var b = mkP57("button", "p57-tab v18-touch-btn" + (tab === td[0] ? " active" : ""), td[1]);
      b.type = "button";
      b.id = "p57-tab-" + td[0];
      if (typeof b.addEventListener === "function") b.addEventListener("click", function () { openModal(td[0]); });
      tabsRow.appendChild(b);
    });
    panel.appendChild(tabsRow);

    var bodyEl = mkP57("div");
    bodyEl.id = "p57-body";
    var card = mkP57("div", "p57-card");
    var addLine = function (boldText, lines) {
      card.appendChild(mkP57("b", "", boldText));
      lines.forEach(function (ln) {
        card.appendChild(document.createElement("br"));
        card.appendChild(typeof document.createTextNode === "function" ? document.createTextNode(String(ln)) : mkP57("span", "", ln));
      });
    };
    if (tab === "weekly") {
      addLine("週次ふり返りサマリー", [
        "サイクル: " + summary.totalCycles + "件（完結 " + summary.completedCycles + "件 / 根拠リンク " + summary.evidenceLinkedCycles + "件）",
        String(summary.cheerMessage || "")
      ]);
    } else if (tab === "core") {
      addLine("SL.V18SharedCore v" + adoption.coreVersion + " 診断", [
        "状態: " + (adoption.ok ? "OK" : "NG") + " / 登録フェーズ: " + adoption.registeredPhases.join(", ")
      ]);
    } else if (tab === "lesson" && !homeOnly) {
      addLine("導入・展開・まとめ 見方発揮ログ＆次時改善アクション", [
        "教員ロック状態: " + (isTeacherUnlocked() ? "解除中（再ロックでメモリ消去）" : "ロック中")
      ]);
    } else {
      addLine("作戦 → 実践 → 紙ノート根拠省察 → 次の一手", [
        "現在の登録サイクル数: " + summary.totalCycles + "件 ／ 累計実践: " + summary.totalPracticeMinutes + "分"
      ]);
    }
    bodyEl.appendChild(card);
    panel.appendChild(bodyEl);
    overlay.appendChild(panel);

    if (document.body && typeof document.body.appendChild === "function") {
      document.body.appendChild(overlay);
    }

    _escHandler = function (e) {
      if (e && e.key === "Escape") {
        if (typeof e.stopPropagation === "function") e.stopPropagation();
        closeModal();
      }
    };
    if (typeof document.addEventListener === "function") {
      document.addEventListener("keydown", _escHandler, true);
    }
    return overlay;
  }

  SL.V18Phase57SrlCycleLessonCoreV2 = {
    _ver: 1,
    MODAL_ID: MODAL_ID,
    SHARE_PREFIX: SHARE_PREFIX_57,
    LESSON_PREFIX: LESSON_PREFIX_57,
    SUBJECTS_10: SUBJECTS_10,
    LESSON_PHASES: LESSON_PHASES,
    isHomeStudyEdition: isHomeStudyEdition,
    /* 57a Student SRL Cycle & Weekly A4 & SLCFG57 */
    startSrlCycle: startSrlCycle,
    getSrlCycles: getSrlCycles,
    recordCyclePractice: recordCyclePractice,
    linkPaperNoteEvidence: linkPaperNoteEvidence,
    completeCycleReflection: completeCycleReflection,
    buildWeeklySrlSummary: buildWeeklySrlSummary,
    renderWeeklyCycleA4Html: renderWeeklyCycleA4Html,
    encodeShareCode57: encodeShareCode57,
    decodeShareCode57: decodeShareCode57,
    importShareCode57: importShareCode57,
    /* 57b Teacher Lesson Improvement (Blocked in Home-Study / Memory Wipe on Lock) */
    unlockTeacherMode: unlockTeacherMode,
    lockTeacherMode: lockTeacherMode,
    isTeacherUnlocked: isTeacherUnlocked,
    recordLessonPhaseLog: recordLessonPhaseLog,
    getLessonPhaseLogs: getLessonPhaseLogs,
    addUnitImprovementAction: addUnitImprovementAction,
    getUnitImprovementActions: getUnitImprovementActions,
    buildLessonImprovementPack: buildLessonImprovementPack,
    renderLessonImprovementA4Html: renderLessonImprovementA4Html,
    buildLessonImprovementCsv: buildLessonImprovementCsv,
    encodeAnonymousLessonCode57: encodeAnonymousLessonCode57,
    decodeAnonymousLessonCode57: decodeAnonymousLessonCode57,
    /* 57c SharedCore v2 & Modal */
    sharedCore: SL.V18SharedCore,
    openModal: openModal,
    closeModal: closeModal
  };
})();
