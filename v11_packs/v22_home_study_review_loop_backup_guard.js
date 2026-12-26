/* Phase 130: Review Loop Tracking, Print Guard & Versioned Backup Generations (v22) */
(function () {
  "use strict";
  var G = (typeof window !== "undefined") ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var HISTORY_KEY = "sl_v22_next_step_history_v1";
  var GENERATIONS_KEY = "sl_v22_backup_generations_v1";
  var SCHEMA_V1 = "sl_home_study_portfolio_backup_v1";
  var SCHEMA_V2 = "sl_home_study_portfolio_backup_v2";
  var BASE64_RE = /data:image\/|;base64,/i;
  var MAX_HISTORY = 50;
  var DEFAULT_MAX_GENS = 5;
  var DEFAULT_MAX_GEN_BYTES = 256 * 1024;
  var DEFAULT_DEBOUNCE_MS = 600;
  var lastLaunch = { key: "", ts: 0 };
  var seqCounter = 0;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function normStr(v, fb) {
    var s = String(v == null ? "" : v).trim();
    return s || (fb || "");
  }
  function toNum(v, fb) {
    if (v === null || v === undefined || v === "") return fb;
    var n = Number(v);
    return isFinite(n) ? n : fb;
  }
  function getStorage(custom) {
    if (custom) return custom;
    try { return (typeof localStorage !== "undefined") ? localStorage : null; }
    catch (_) { return null; }
  }
  function parseTs(rec) {
    if (!rec || typeof rec !== "object") return 0;
    var c = rec.updatedAt || rec.savedAt || rec.createdAt || rec.timestamp || rec.date || "";
    if (typeof c === "number" && isFinite(c)) return c;
    var t = Date.parse(String(c));
    return isFinite(t) ? t : 0;
  }
  function hasBase64(val) {
    if (val == null) return false;
    if (typeof val === "string") return BASE64_RE.test(val);
    if (Array.isArray(val)) {
      for (var i = 0; i < val.length; i++) if (hasBase64(val[i])) return true;
      return false;
    }
    if (typeof val === "object") {
      var ks = Object.keys(val);
      for (var j = 0; j < ks.length; j++) if (hasBase64(val[ks[j]])) return true;
    }
    return false;
  }
  function stripImages(val) {
    var v21 = SL.V21HomeStudyPortfolioNextStepAudit;
    if (v21 && typeof v21.deepStripImages === "function") return v21.deepStripImages(val, { stripped: 0 });
    if (val == null) return val;
    if (typeof val === "string") return BASE64_RE.test(val) ? "" : val;
    if (Array.isArray(val)) return val.map(stripImages);
    if (typeof val === "object") {
      var out = {}, ks = Object.keys(val);
      for (var i = 0; i < ks.length; i++) out[ks[i]] = stripImages(val[ks[i]]);
      return out;
    }
    return val;
  }
  function readJsonArray(st, key) {
    if (!st) return [];
    try {
      var raw = st.getItem(key);
      if (!raw) return [];
      var p = JSON.parse(raw);
      return Array.isArray(p) ? p : [];
    } catch (_) { return []; }
  }
  function writeJson(st, key, val) {
    if (!st) return false;
    try { st.setItem(key, JSON.stringify(val)); return true; }
    catch (_) { return false; }
  }
  function extractScore(rec) {
    if (!rec || typeof rec !== "object") return null;
    var cands = [rec.score, rec.totalScore, rec.points, rec.point, rec.rankScore, rec.baseScore];
    for (var i = 0; i < cands.length; i++) {
      var n = toNum(cands[i], null);
      if (n !== null) return n;
    }
    return null;
  }
  function makeLaunchKey(rec) {
    if (!rec || typeof rec !== "object") return "general||";
    return [
      normStr(rec.subject || rec.subjectName, "総合"),
      normStr(rec.unit || rec.unitName || rec.missionTitle, ""),
      normStr(rec.weakAspect || rec.aspect || rec.focus, "")
    ].join("|");
  }
  function resetDebounce() { lastLaunch = { key: "", ts: 0 }; }
  function recordNextStepLaunch(rec, opts) {
    var o = opts || {};
    var st = getStorage(o.storage);
    var now = toNum(o.now, Date.now());
    var dbMs = toNum(o.debounceMs, DEFAULT_DEBOUNCE_MS);
    var key = makeLaunchKey(rec);
    if (!o.force && lastLaunch.key === key && (now - lastLaunch.ts) >= 0 && (now - lastLaunch.ts) < dbMs) {
      return { ok: false, skipped: true, reason: "debounced", key: key };
    }
    lastLaunch = { key: key, ts: now };
    seqCounter++;
    var entry = {
      id: "ns_" + now + "_" + seqCounter,
      subject: normStr(rec && (rec.subject || rec.subjectName), "総合"),
      unit: normStr(rec && (rec.unit || rec.unitName || rec.missionTitle), ""),
      aspect: normStr(rec && (rec.weakAspect || rec.aspect || rec.focus), ""),
      baseScore: extractScore(rec),
      clickedAt: new Date(now).toISOString(),
      clickedTs: now,
      status: "started",
      completedAt: null,
      afterScore: null,
      deltaScore: null
    };
    var list = readJsonArray(st, HISTORY_KEY);
    list.unshift(stripImages(entry));
    if (list.length > MAX_HISTORY) list = list.slice(0, MAX_HISTORY);
    writeJson(st, HISTORY_KEY, list);
    return { ok: true, skipped: false, entry: entry, total: list.length };
  }
  function syncReviewCompletion(opts) {
    var o = opts || {};
    var st = getStorage(o.storage);
    var hist = readJsonArray(st, HISTORY_KEY);
    var recs = Array.isArray(o.records) ? o.records : readJsonArray(st, PORTFOLIO_KEY);
    var changed = 0;
    for (var i = 0; i < hist.length; i++) {
      var h = hist[i];
      if (!h || h.status === "completed") continue;
      var hTs = toNum(h.clickedTs, Date.parse(h.clickedAt || "") || 0);
      var matched = null;
      for (var j = 0; j < recs.length; j++) {
        var r = recs[j];
        if (!r || typeof r !== "object") continue;
        var rTs = parseTs(r);
        if (rTs <= hTs) continue;
        var rSub = normStr(r.subject || r.subjectName, "");
        if (h.subject && h.subject !== "総合" && rSub && rSub !== h.subject) continue;
        var rUnit = normStr(r.unit || r.unitName || r.title, "");
        if (h.unit && rUnit && rUnit.indexOf(h.unit) === -1 && h.unit.indexOf(rUnit) === -1) continue;
        if (!matched || rTs < parseTs(matched)) matched = r;
      }
      if (matched) {
        h.status = "completed";
        h.completedAt = new Date(parseTs(matched)).toISOString();
        h.afterScore = extractScore(matched);
        h.deltaScore = (h.baseScore !== null && h.afterScore !== null) ? (h.afterScore - h.baseScore) : null;
        changed++;
      }
    }
    if (changed > 0) writeJson(st, HISTORY_KEY, hist);
    return { updated: changed, history: hist };
  }
  function getReviewLoopStats(opts) {
    var synced = syncReviewCompletion(opts);
    var hist = synced.history;
    var total = hist.length, completed = 0, deltaSum = 0, deltaCnt = 0;
    for (var i = 0; i < hist.length; i++) {
      if (hist[i] && hist[i].status === "completed") {
        completed++;
        if (typeof hist[i].deltaScore === "number" && isFinite(hist[i].deltaScore)) {
          deltaSum += hist[i].deltaScore;
          deltaCnt++;
        }
      }
    }
    return {
      total: total,
      started: total - completed,
      completed: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      avgDelta: deltaCnt > 0 ? Math.round((deltaSum / deltaCnt) * 10) / 10 : null,
      recent: hist.slice(0, 5)
    };
  }
  function filterPortfolioSafe(records, opts) {
    var o = Object.assign({}, opts || {});
    var dateOnly = /^\d{4}-\d{2}-\d{2}$/;
    if (typeof o.to === "string" && dateOnly.test(o.to)) o.to = o.to + "T23:59:59.999";
    if (typeof o.endDate === "string" && dateOnly.test(o.endDate)) o.endDate = o.endDate + "T23:59:59.999";
    var v21 = SL.V21HomeStudyPortfolioNextStepAudit;
    if (v21 && typeof v21.filterPortfolio === "function") return v21.filterPortfolio(records, o);
    var src = Array.isArray(records) ? records : [];
    var fromTs = o.from || o.startDate ? Date.parse(o.from || o.startDate) : -Infinity;
    var toTs = o.to || o.endDate ? Date.parse(o.to || o.endDate) : Infinity;
    return src.filter(function (r) {
      var ts = parseTs(r);
      if (o.subject && o.subject !== "all" && normStr(r.subject || r.subjectName, "") !== o.subject) return false;
      return ts >= fromTs && ts <= toTs;
    });
  }
  function decoratePrintHtmlV22(html, opts) {
    var raw = String(html == null ? "" : html);
    if (!raw || raw.indexOf("data-sl-v22-print") !== -1) return raw;
    var stats = getReviewLoopStats(opts);
    var styleClose = "<" + "/style>";
    var headClose = "<" + "/head>";
    var bodyClose = "<" + "/body>";
    var css = '<style data-sl-v22-print="1">' +
      '@media print{@page{size:A4 portrait;margin:8mm;}' +
      '.card,.subject-card,.record-card,.growth-box,section,tr{break-inside:avoid;page-break-inside:avoid;}' +
      '.sl-v22-clamp{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}}' +
      '.sl-v22-review-badge{margin:6px 0;padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:11px;color:#1e293b;}' +
      styleClose;
    var deltaTxt = stats.avgDelta === null ? "-" : ((stats.avgDelta >= 0 ? "+" : "") + stats.avgDelta + "pt");
    var badge = '<div class="sl-v22-review-badge" data-sl-v22-badge="1">' +
      '<strong>復習ループ実績</strong>：提案実行 ' + stats.total + '回 ／ 復習完了 ' + stats.completed +
      '回（完了率 ' + stats.completionRate + '%） ／ 平均スコア変化 ' + esc(deltaTxt) + '</div>';
    var out = raw.indexOf(headClose) !== -1 ? raw.replace(headClose, css + headClose) : (css + raw);
    out = out.indexOf(bodyClose) !== -1 ? out.replace(bodyClose, badge + bodyClose) : (out + badge);
    return out;
  }
  function validateBackupPayload(input) {
    var obj = null;
    if (typeof input === "string") {
      if (BASE64_RE.test(input)) {
        return { ok: false, code: "ERR_BASE64_FORBIDDEN", reason: "画像Base64データが含まれているためインポートをブロックしました。" };
      }
      if (input.length > 2 * 1024 * 1024 || /"(?:__proto__|constructor|prototype)"\s*:/i.test(input)) {
        return { ok: false, code: "ERR_PROTOTYPE_POLLUTION", reason: "不正なJSONキーまたはサイズ超過を検出したためブロックしました。" };
      }
      try { obj = JSON.parse(input); }
      catch (_) { return { ok: false, code: "ERR_INVALID_JSON", reason: "JSON形式が破損しています。" }; }
    } else if (input && typeof input === "object" && !Array.isArray(input)) {
      obj = input;
    } else {
      return { ok: false, code: "ERR_INVALID_TYPE", reason: "バックアップデータ形式が不正です。" };
    }
    if (!obj || typeof obj !== "object") {
      return { ok: false, code: "ERR_INVALID_TYPE", reason: "バックアップオブジェクトが空です。" };
    }
    if (hasBase64(obj)) {
      return { ok: false, code: "ERR_BASE64_FORBIDDEN", reason: "画像Base64混入を検知したためブロックしました。" };
    }
    var ver = toNum(obj.schemaVersion, null);
    if (ver === null) {
      if (obj.schema === SCHEMA_V2) ver = 2;
      else if (obj.schema === SCHEMA_V1) ver = 1;
    }
    if (ver === null || (ver !== 1 && ver !== 2)) {
      return { ok: false, code: "ERR_UNSUPPORTED_VERSION", reason: "未対応のスキーマバージョンです。" };
    }
    if (!Array.isArray(obj.records)) {
      return { ok: false, code: "ERR_INVALID_SCHEMA", reason: "records配列が欠損しています。" };
    }
    for (var i = 0; i < obj.records.length; i++) {
      if (!obj.records[i] || typeof obj.records[i] !== "object" || Array.isArray(obj.records[i])) {
        return { ok: false, code: "ERR_CORRUPT_RECORD", reason: "records[" + i + "]が不正な形式です。" };
      }
    }
    var rh = Array.isArray(obj.reviewHistory) ? obj.reviewHistory.filter(function (x) { return x && typeof x === "object"; }) : [];
    return { ok: true, version: ver, records: obj.records, reviewHistory: rh, recordCount: obj.records.length };
  }
  function byteLen(s) { return String(s || "").length * 2; }
  function listBackupGenerations(opts) {
    var st = getStorage(opts && opts.storage);
    return readJsonArray(st, GENERATIONS_KEY);
  }
  function saveBackupGeneration(reason, opts) {
    var o = opts || {};
    var st = getStorage(o.storage);
    var maxGens = Math.max(1, toNum(o.maxGenerations, DEFAULT_MAX_GENS));
    var maxBytes = Math.max(4096, toNum(o.maxBytes, DEFAULT_MAX_GEN_BYTES));
    var now = toNum(o.now, Date.now());
    seqCounter++;
    var recs = stripImages(readJsonArray(st, PORTFOLIO_KEY));
    var hist = stripImages(readJsonArray(st, HISTORY_KEY));
    var snap = {
      id: "gen_" + now + "_" + seqCounter,
      schema: SCHEMA_V2,
      schemaVersion: 2,
      createdAt: new Date(now).toISOString(),
      reason: normStr(reason, "manual"),
      recordCount: recs.length,
      records: recs,
      reviewHistory: hist
    };
    var gens = readJsonArray(st, GENERATIONS_KEY);
    gens.unshift(snap);
    if (gens.length > maxGens) gens = gens.slice(0, maxGens);
    var purged = 0;
    while (gens.length > 1 && byteLen(JSON.stringify(gens)) > maxBytes) {
      gens.pop();
      purged++;
    }
    writeJson(st, GENERATIONS_KEY, gens);
    return { ok: true, snapshot: snap, count: gens.length, purged: purged };
  }
  function exportVersionedBackup(opts) {
    var o = opts || {};
    var st = getStorage(o.storage);
    var recs = stripImages(Array.isArray(o.records) ? o.records : readJsonArray(st, PORTFOLIO_KEY));
    var hist = stripImages(readJsonArray(st, HISTORY_KEY));
    if (!o.skipSnapshot) saveBackupGeneration("manual_export", o);
    var payload = {
      schema: SCHEMA_V2,
      schemaVersion: 2,
      generatedBy: "v22",
      exportedAt: new Date(toNum(o.now, Date.now())).toISOString(),
      recordCount: recs.length,
      records: recs,
      reviewHistory: hist
    };
    return { ok: true, schemaVersion: 2, recordCount: recs.length, payload: payload, json: JSON.stringify(payload, null, 2) };
  }
  function recKey(r) {
    var v21 = SL.V21HomeStudyPortfolioNextStepAudit;
    if (v21 && typeof v21.getRecordKey === "function") return v21.getRecordKey(r);
    return [r.id || "", normStr(r.subject || r.subjectName, ""), normStr(r.unit || r.unitName, ""), parseTs(r)].join("|");
  }
  function safeImportBackup(input, opts) {
    var o = opts || {};
    var v = validateBackupPayload(input);
    if (!v.ok) return { ok: false, blocked: true, code: v.code, reason: v.reason };
    var st = getStorage(o.storage);
    var snapRes = saveBackupGeneration("pre_import", o);
    var existing = (o.mode === "replace") ? [] : readJsonArray(st, PORTFOLIO_KEY);
    var seen = {};
    for (var i = 0; i < existing.length; i++) seen[recKey(existing[i])] = 1;
    var added = 0;
    for (var j = 0; j < v.records.length; j++) {
      var clean = stripImages(v.records[j]);
      var k = recKey(clean);
      if (!seen[k]) { seen[k] = 1; existing.push(clean); added++; }
    }
    writeJson(st, PORTFOLIO_KEY, existing);
    if (v.reviewHistory.length > 0) {
      var hCur = (o.mode === "replace") ? [] : readJsonArray(st, HISTORY_KEY);
      var hSeen = {};
      for (var a = 0; a < hCur.length; a++) if (hCur[a] && hCur[a].id) hSeen[hCur[a].id] = 1;
      for (var b = 0; b < v.reviewHistory.length; b++) {
        var hc = stripImages(v.reviewHistory[b]);
        if (!hc.id || !hSeen[hc.id]) { if (hc.id) hSeen[hc.id] = 1; hCur.push(hc); }
      }
      writeJson(st, HISTORY_KEY, hCur.slice(0, MAX_HISTORY));
    }
    return { ok: true, blocked: false, importedVersion: v.version, added: added, total: existing.length, snapshotId: snapRes.snapshot.id };
  }
  function rollbackToGeneration(indexOrId, opts) {
    var o = opts || {};
    var st = getStorage(o.storage);
    var gens = readJsonArray(st, GENERATIONS_KEY);
    if (!gens.length) return { ok: false, code: "ERR_NO_GENERATION", reason: "復元可能な世代バックアップがありません。" };
    var target = null;
    if (typeof indexOrId === "string" && indexOrId) {
      for (var i = 0; i < gens.length; i++) if (gens[i] && gens[i].id === indexOrId) { target = gens[i]; break; }
    } else {
      var idx = toNum(indexOrId, 0);
      if (idx >= 0 && idx < gens.length) target = gens[idx];
    }
    if (!target || !Array.isArray(target.records) || hasBase64(target)) {
      return { ok: false, code: "ERR_INVALID_GENERATION", reason: "指定された世代データが不正です。" };
    }
    writeJson(st, PORTFOLIO_KEY, stripImages(target.records));
    if (Array.isArray(target.reviewHistory)) writeJson(st, HISTORY_KEY, stripImages(target.reviewHistory));
    return { ok: true, restoredId: target.id, restoredCount: target.records.length, reason: target.reason };
  }
  function attachV21Hooks() {
    var v21 = SL.V21HomeStudyPortfolioNextStepAudit;
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    if (v21 && !v21.__slV22Hooked) {
      v21.__slV22Hooked = true;
      if (typeof v21.launchNextStepPractice === "function") {
        var origLaunch = v21.launchNextStepPractice;
        v21.launchNextStepPractice = function (recOrInput, opts) {
          var rec = (recOrInput && recOrInput.missionTitle) ? recOrInput : (v21.recommendNextStep ? v21.recommendNextStep(recOrInput, opts) : recOrInput);
          var logRes = recordNextStepLaunch(rec, opts);
          if (logRes.skipped) return { skipped: true, reason: "debounced", key: logRes.key };
          return origLaunch.apply(this, arguments);
        };
      }
      if (typeof v21.pruneOldRecords === "function") {
        var origPrune = v21.pruneOldRecords;
        v21.pruneOldRecords = function (keepCount, opts) {
          saveBackupGeneration("pre_prune", opts);
          return origPrune.apply(this, arguments);
        };
      }
      if (typeof v21.buildFilteredSubjectsPrintDocument === "function") {
        var origFiltPrint = v21.buildFilteredSubjectsPrintDocument;
        v21.buildFilteredSubjectsPrintDocument = function () {
          return decoratePrintHtmlV22(origFiltPrint.apply(this, arguments));
        };
      }
    }
    if (v19 && !v19.__slV22Hooked && typeof v19.buildSubjectsPrintDocument === "function") {
      v19.__slV22Hooked = true;
      var origBuild = v19.buildSubjectsPrintDocument;
      v19.buildSubjectsPrintDocument = function () {
        return decoratePrintHtmlV22(origBuild.apply(this, arguments));
      };
    }
    if (typeof G.addEventListener === "function" && !G.__slV22NextStepListener) {
      G.__slV22NextStepListener = true;
      G.addEventListener("sl:v21-next-step", function (ev) {
        if (ev && ev.detail) recordNextStepLaunch(ev.detail, {});
      });
    }
    return true;
  }
  function injectUI() {
    attachV21Hooks();
    if (typeof document === "undefined") return;
    var bar = document.querySelector("[data-sl-v21-toolbar], .sl-v21-toolbar, #sl-v21-toolkit");
    if (!bar || bar.querySelector("[data-sl-v22-box]")) return;
    var stats = getReviewLoopStats();
    var gens = listBackupGenerations();
    var box = document.createElement("div");
    box.setAttribute("data-sl-v22-box", "1");
    box.style.cssText = "margin-top:6px;padding:6px 8px;border-radius:6px;background:#f1f5f9;font-size:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;";
    var sp1 = document.createElement("span");
    sp1.appendChild(document.createTextNode("復習完了率: "));
    var st1 = document.createElement("strong");
    st1.textContent = String(stats.completionRate) + "%";
    sp1.appendChild(st1);
    sp1.appendChild(document.createTextNode(" (" + String(stats.completed) + "/" + String(stats.total) + ")"));
    var sp2 = document.createElement("span");
    sp2.appendChild(document.createTextNode("保護世代: "));
    var st2 = document.createElement("strong");
    st2.textContent = String(gens.length);
    sp2.appendChild(st2);
    sp2.appendChild(document.createTextNode("/" + String(DEFAULT_MAX_GENS)));
    box.appendChild(sp1);
    box.appendChild(sp2);
    var rbBtn = document.createElement("button");
    rbBtn.type = "button";
    rbBtn.textContent = "直前世代へロールバック";
    rbBtn.style.cssText = "padding:3px 8px;border-radius:4px;border:1px solid #94a3b8;background:#fff;cursor:pointer;font-size:11px;";
    rbBtn.addEventListener("click", function () {
      var res = rollbackToGeneration(0);
      if (typeof G.alert === "function") G.alert(res.ok ? ("直前世代(" + res.restoredCount + "件)へ復元しました。") : res.reason);
    });
    box.appendChild(rbBtn);
    bar.appendChild(box);
  }
  attachV21Hooks();
  if (typeof document !== "undefined") {
    var iv = setInterval(injectUI, 800);
    if (iv && iv.unref) iv.unref();
  }
  SL.V22HomeStudyReviewLoopBackupGuard = {
    _ver: 1,
    HISTORY_KEY: HISTORY_KEY,
    GENERATIONS_KEY: GENERATIONS_KEY,
    SCHEMA_V1: SCHEMA_V1,
    SCHEMA_V2: SCHEMA_V2,
    resetDebounce: resetDebounce,
    recordNextStepLaunch: recordNextStepLaunch,
    syncReviewCompletion: syncReviewCompletion,
    getReviewLoopStats: getReviewLoopStats,
    filterPortfolioSafe: filterPortfolioSafe,
    decoratePrintHtmlV22: decoratePrintHtmlV22,
    validateBackupPayload: validateBackupPayload,
    listBackupGenerations: listBackupGenerations,
    saveBackupGeneration: saveBackupGeneration,
    exportVersionedBackup: exportVersionedBackup,
    safeImportBackup: safeImportBackup,
    rollbackToGeneration: rollbackToGeneration,
    attachV21Hooks: attachV21Hooks,
    injectUI: injectUI
  };
})();
