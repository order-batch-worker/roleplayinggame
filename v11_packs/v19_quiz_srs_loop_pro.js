/* Phase 169: Unified 20,540-Quiz, 9-Grade Curriculum, SRS (P47) & Remedial (P50) Loop Bridge
 * Shared core across 4 editions; RPG-only pill/shortcuts are gated by !SL._HOME_STUDY_ONLY.
 * Built strictly with DOM API (textContent / createElement) and explicit diagnostic error capture.
 */
(function () {
  "use strict";

  var globalObj = typeof window !== "undefined" ? window : globalThis;
  var SL = (globalObj.SL = globalObj.SL || {});
  if (SL.V19QuizSrsLoop && SL.V19QuizSrsLoop._ver >= 169) return;

  var META_KEY = "SL_V19_QUIZ_SRS_META_V1";
  var FILTER_PREF_KEY = "SL_V19_P169_QUEUE_FILTERS_V1";
  var MODAL_ID = "v19-quiz-srs-loop-modal";
  var PILL_ID = "v19-srs-loop-pill";
  var STYLE_ID = "v19-quiz-srs-loop-style";
  var ACTIVE_TTL_MS = 5 * 60 * 1000;
  var DEDUP_WINDOW_MS = 800;
  var MAX_UNITS = 1200;
  var MAX_RECENT = 60;
  var MAX_DIAG = 20;
  var DEFAULT_REVIEW_RATE = 0.45;
  var GRADES_9 = ["小1", "小2", "小3", "小4", "小5", "小6", "中1", "中2", "中3"];

  var diagErrors = [];
  var activeById = {};
  var recentDedup = {};
  var lastActive = null;
  var pillDismissed = false;
  var inAdaptivePick = false;
  var adaptiveReviewRate = DEFAULT_REVIEW_RATE;
  var refreshTimer = null;
  var activeSession = null;
  var attemptSeq = 0;
  var seenAttempts = {};

  function logDiag(tag, err) {
    var msg = err && err.message ? String(err.message) : String(err || "error");
    diagErrors.push({
      tag: safeStr(tag, 40),
      message: safeStr(msg, 160),
      at: Date.now()
    });
    if (diagErrors.length > MAX_DIAG) diagErrors.shift();
  }

  function safeStr(v, maxLen) {
    if (v === undefined || v === null) return "";
    var s = String(v).trim();
    return maxLen && s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  function clamp(n, lo, hi) {
    var v = Number(n);
    if (!isFinite(v)) return lo;
    return Math.max(lo, Math.min(hi, v));
  }

  function lsGet(key) {
    try {
      if (typeof localStorage === "undefined" || !localStorage) return null;
      return localStorage.getItem(key);
    } catch (err) {
      logDiag("lsGet", err);
      return null;
    }
  }

  function lsSet(key, val) {
    try {
      if (typeof localStorage === "undefined" || !localStorage) return false;
      localStorage.setItem(key, val);
      return true;
    } catch (err) {
      logDiag("lsSet", err);
      return false;
    }
  }

  function parseJson(raw, fallback) {
    if (!raw || typeof raw !== "string") return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (err) {
      logDiag("parseJson", err);
      return fallback;
    }
  }

  function loadSavedQueueFilters() {
    var d = parseJson(lsGet(FILTER_PREF_KEY), null);
    if (!d || typeof d !== "object") return null;
    var sortVal = (d.sort === "overdue" || d.sort === "grade") ? d.sort : "priority";
    return {
      subject: safeStr(d.subject, 32),
      grade: safeStr(d.grade, 16),
      tier: safeStr(d.tier, 24),
      onlyDue: typeof d.onlyDue === "boolean" ? d.onlyDue : true,
      onlyOverdue: !!d.onlyOverdue,
      keyword: safeStr(d.keyword, 64),
      sort: sortVal
    };
  }

  function saveQueueFilters(fl) {
    if (!fl || typeof fl !== "object") return;
    var sortVal = (fl.sort === "overdue" || fl.sort === "grade") ? fl.sort : "priority";
    lsSet(FILTER_PREF_KEY, JSON.stringify({
      subject: safeStr(fl.subject, 32),
      grade: safeStr(fl.grade, 16),
      tier: safeStr(fl.tier, 24),
      onlyDue: !!fl.onlyDue,
      onlyOverdue: !!fl.onlyOverdue,
      keyword: safeStr(fl.keyword, 64),
      sort: sortVal
    }));
  }

  function isHomeStudyOnly() {
    return Boolean(SL && SL._HOME_STUDY_ONLY);
  }

  function getStateSafe() {
    if (SL.State && typeof SL.State.get === "function") {
      try {
        return SL.State.get() || null;
      } catch (err) {
        logDiag("getStateSafe", err);
        return null;
      }
    }
    return null;
  }

  function getUnitObj(unitOrId) {
    if (unitOrId && typeof unitOrId === "object" && unitOrId.id !== undefined) return unitOrId;
    var num = Number(unitOrId);
    if (!isNaN(num) && num > 0 && SL.DB && typeof SL.DB.getById === "function") {
      try {
        var found = SL.DB.getById(num);
        if (found) return found;
      } catch (err) {
        logDiag("getUnitById", err);
      }
    }
    return null;
  }

  function resolveGradeLabel(unitObj, fallbackGrade) {
    if (unitObj && SL.HiramekiV9 && typeof SL.HiramekiV9.getUnitGrades === "function") {
      try {
        var gs = SL.HiramekiV9.getUnitGrades(unitObj);
        if (Array.isArray(gs) && gs.length > 0 && gs[0]) return safeStr(gs[0], 16);
      } catch (err) {
        logDiag("getUnitGrades", err);
      }
    }
    var g = (unitObj && unitObj.grade) ? unitObj.grade : fallbackGrade;
    return safeStr(g, 16) || "未分類";
  }

  function resolveAllowedGrades() {
    var st = getStateSafe();
    if (st && Array.isArray(st.quizGrades) && st.quizGrades.length > 0) {
      return st.quizGrades.slice();
    }
    return null;
  }

  function isGradeAllowed(gradeLabel, unitObj) {
    var allowed = resolveAllowedGrades();
    if (!allowed || allowed.length === 0) return true;
    if (unitObj && SL.HiramekiV9 && typeof SL.HiramekiV9.getUnitGrades === "function") {
      try {
        var ug = SL.HiramekiV9.getUnitGrades(unitObj) || [];
        for (var i = 0; i < ug.length; i++) {
          if (allowed.indexOf(ug[i]) !== -1) return true;
        }
        return false;
      } catch (err) {
        logDiag("isGradeAllowed", err);
      }
    }
    return gradeLabel ? allowed.indexOf(gradeLabel) !== -1 : true;
  }

  function getLearnedStatus(unitId) {
    var cs = SL.CurriculumSchedule;
    if (!cs) return "unknown";
    var numId = Number(unitId);
    if (isNaN(numId) || numId <= 0) return "unknown";
    var st = getStateSafe();
    try {
      if (typeof cs.isLearned === "function" && cs.isLearned(numId, st)) return "learned";
      if (typeof cs.isLikelyUnlearned === "function" && cs.isLikelyUnlearned(numId, st)) return "unlearned";
    } catch (err) {
      logDiag("getLearnedStatus", err);
    }
    return "neutral";
  }

  function getTierAspect(tierNum) {
    var t = clamp(Math.floor(Number(tierNum) || 1), 1, 4);
    if (t === 1) return "knowledge";
    if (t === 2) return "thinking";
    if (t === 3) return "synthesis";
    return "reflection";
  }

  function tierFromDiffId(diffId) {
    if (diffId === "easy") return 1;
    if (diffId === "normal") return 2;
    if (diffId === "hard") return 3;
    if (diffId === "master") return 4;
    return 2;
  }

  function defaultMeta() {
    return {
      ver: 169,
      units: {},
      recent: [],
      stats: { totalRecorded: 0, correctTotal: 0, wrongTotal: 0, updatedAt: 0 }
    };
  }

  function loadMeta() {
    var parsed = parseJson(lsGet(META_KEY), null);
    if (!parsed || typeof parsed !== "object") return defaultMeta();
    var out = defaultMeta();
    out.units = parsed.units && typeof parsed.units === "object" ? parsed.units : {};
    out.recent = Array.isArray(parsed.recent) ? parsed.recent.slice(-MAX_RECENT) : [];
    if (parsed.stats && typeof parsed.stats === "object") {
      out.stats.totalRecorded = Math.max(0, Number(parsed.stats.totalRecorded) || 0);
      out.stats.correctTotal = Math.max(0, Number(parsed.stats.correctTotal) || 0);
      out.stats.wrongTotal = Math.max(0, Number(parsed.stats.wrongTotal) || 0);
      out.stats.updatedAt = Math.max(0, Number(parsed.stats.updatedAt) || 0);
    }
    return out;
  }

  function saveMeta(meta) {
    var keys = Object.keys(meta.units || {});
    if (keys.length > MAX_UNITS) {
      keys.sort(function (a, b) {
        return (Number(meta.units[a].lastAt) || 0) - (Number(meta.units[b].lastAt) || 0);
      });
      var dropCount = keys.length - MAX_UNITS;
      for (var i = 0; i < dropCount; i++) {
        delete meta.units[keys[i]];
      }
    }
    if (Array.isArray(meta.recent) && meta.recent.length > MAX_RECENT) {
      meta.recent = meta.recent.slice(-MAX_RECENT);
    }
    return lsSet(META_KEY, JSON.stringify(meta));
  }

  function pruneExpiredActive(nowMs) {
    var ks = Object.keys(activeById);
    for (var i = 0; i < ks.length; i++) {
      var rec = activeById[ks[i]];
      if (!rec || (nowMs - rec.startedAt) > ACTIVE_TTL_MS || rec.consumed) {
        delete activeById[ks[i]];
      }
    }
    if (lastActive && ((nowMs - lastActive.startedAt) > ACTIVE_TTL_MS || lastActive.consumed)) {
      lastActive = null;
    }
  }

  function registerActiveQuiz(info) {
    if (!info || info.unitId === undefined || info.unitId === null || info.unitId === "") return null;
    var now = Number(info.startedAt) || Date.now();
    pruneExpiredActive(now);
    var uid = safeStr(info.unitId, 64);
    var uo = getUnitObj(info.unitObj || uid);
    var rec = {
      unitId: uid,
      unitName: safeStr(info.unitName || (uo && uo.item) || uid, 80),
      subject: safeStr(info.subject || (uo && uo.subject) || "総合", 32),
      grade: resolveGradeLabel(uo, info.grade),
      domain: safeStr(info.domain || (uo && uo.domain) || "", 48),
      tier: clamp(Math.floor(Number(info.tier) || 2), 1, 4),
      source: safeStr(info.source || "quiz", 32),
      mode: safeStr(info.mode || "student", 24),
      hintsUsed: Math.max(0, Math.floor(Number(info.hintsUsed) || 0)),
      startedAt: now,
      consumed: false,
      attemptId: "q_" + (++attemptSeq) + "_" + now
    };
    activeById[uid] = rec;
    lastActive = rec;
    return rec;
  }

  function consumeActiveQuiz(unitId, nowMs) {
    var uid = safeStr(unitId, 64);
    pruneExpiredActive(nowMs);
    var rec = activeById[uid];
    if (!rec || rec.consumed) return null;
    rec.consumed = true;
    delete activeById[uid];
    if (lastActive && lastActive.unitId === uid) lastActive = null;
    return rec;
  }

  function readP47Map(nowMs) {
    var map = {};
    var p47 = SL.V18Phase47SrsCertPro;
    if (!p47) return map;
    if (typeof p47.getDueReviewQueue === "function") {
      try {
        var q = p47.getDueReviewQueue({ limit: 50, nowMs: nowMs });
        var list = Array.isArray(q) ? q : (q && Array.isArray(q.queue) ? q.queue : []);
        for (var i = 0; i < list.length; i++) {
          var it = list[i];
          if (it && it.unitId !== undefined) map[safeStr(it.unitId, 64)] = it;
        }
      } catch (err) {
        logDiag("readP47Due", err);
      }
    }
    if (typeof p47.loadSrsState === "function") {
      try {
        var st = p47.loadSrsState();
        var items = st && st.items && typeof st.items === "object" ? st.items : {};
        var ks = Object.keys(items);
        for (var j = 0; j < ks.length; j++) {
          var key = ks[j];
          var raw = items[key];
          if (!raw) continue;
          var uk = safeStr(raw.unitId || key, 64);
          if (!map[uk]) {
            var overdue = (nowMs - (Number(raw.nextDueAt) || 0)) / 86400000;
            map[uk] = {
              unitId: uk,
              unitName: raw.unitName || uk,
              subject: raw.subject || "総合",
              box: Number(raw.box) || 0,
              lastScore: Number(raw.lastScore) || 0,
              bestScore: Number(raw.bestScore) || 0,
              overdueDays: Math.round(overdue * 10) / 10,
              isDue: overdue >= 0 || (Number(raw.lastScore) || 0) < 70,
              nextDueAt: Number(raw.nextDueAt) || 0
            };
          }
        }
      } catch (err) {
        logDiag("readP47State", err);
      }
    }
    return map;
  }

  function readP50Map() {
    var map = {};
    var p50 = SL.V18Phase50PortfolioRemedialPro;
    if (!p50 || typeof p50.getRemedialPlan !== "function") return map;
    try {
      var res = p50.getRemedialPlan({ limit: 20 });
      var list = res && Array.isArray(res.queue) ? res.queue : [];
      for (var i = 0; i < list.length; i++) {
        var q = list[i];
        if (q && q.unitId !== undefined) map[safeStr(q.unitId, 64)] = q;
      }
    } catch (err) {
      logDiag("readP50Plan", err);
    }
    return map;
  }

  function getRemedialTierLabel(tier) {
    if (tier === "core_scaffold") return "重点足場";
    if (tier === "concept_recheck") return "概念再確認";
    if (tier === "fluency_boost") return "定着強化";
    return "未判定";
  }

  function recordQuizOutcome(raw) {
    var inp = raw && typeof raw === "object" ? raw : {};
    var uid = safeStr(inp.unitId, 64);
    if (!uid) return { ok: false, error: "missing_unitId" };
    var now = Number(inp.timestamp) || Date.now();
    var correct = Boolean(inp.correct);
    var source = safeStr(inp.source || "manual", 32);
    if (activeById[uid]) {
      activeById[uid].consumed = true;
      delete activeById[uid];
      if (lastActive && lastActive.unitId === uid) lastActive = null;
    }
    var attemptId = safeStr(inp.attemptId, 64);
    if (attemptId) {
      if (seenAttempts[attemptId]) {
        return { ok: true, deduped: true, unitId: uid };
      }
      seenAttempts[attemptId] = now;
      var sKeys = Object.keys(seenAttempts);
      if (sKeys.length > 200) {
        sKeys.sort(function (a, b) { return seenAttempts[a] - seenAttempts[b]; });
        for (var sk = 0; sk < sKeys.length - 200; sk++) delete seenAttempts[sKeys[sk]];
      }
    } else {
      var dedupKey = uid + "|" + source + "|" + (correct ? "1" : "0");
      if (!inp.allowRapid && recentDedup[dedupKey] && (now - recentDedup[dedupKey]) < DEDUP_WINDOW_MS) {
        return { ok: true, deduped: true, unitId: uid };
      }
      recentDedup[dedupKey] = now;
    }

    var uo = getUnitObj(inp.unitObj || uid);
    var unitName = safeStr(inp.unitName || (uo && uo.item) || uid, 80);
    var subject = safeStr(inp.subject || (uo && uo.subject) || "総合", 32);
    var grade = resolveGradeLabel(uo, inp.grade);
    var domain = safeStr(inp.domain || (uo && uo.domain) || "", 48);
    var tier = clamp(Math.floor(Number(inp.tier) || 2), 1, 4);
    var elapsedMs = clamp(Math.round(Number(inp.elapsedMs) || 0), 0, 600000);
    var hintsUsed = clamp(Math.round(Number(inp.hintsUsed) || 0), 0, 10);
    var aspect = safeStr(inp.aspect || getTierAspect(tier), 24);
    var score = correct
      ? ((elapsedMs >= 15000 || hintsUsed >= 1) ? 78 : 95)
      : (elapsedMs >= 15000 ? 30 : 40);

    var p47Ok = false;
    var p50Ok = false;
    var p47Res = null;
    var p50Res = null;

    var p47 = SL.V18Phase47SrsCertPro;
    if (p47 && typeof p47.recordSrsAttempt === "function") {
      try {
        p47Res = p47.recordSrsAttempt({
          unitId: uid,
          unitName: unitName,
          subject: subject,
          aspect: aspect,
          score: score,
          level: tier,
          passed: correct,
          timestamp: now
        });
        p47Ok = Boolean(!p47Res || p47Res.ok !== false);
      } catch (err) {
        logDiag("callP47Record", err);
      }
    }

    var p50 = SL.V18Phase50PortfolioRemedialPro;
    if (p50 && typeof p50.recordAttemptSignal === "function") {
      try {
        p50Res = p50.recordAttemptSignal({
          unitId: uid,
          unitName: unitName,
          subject: subject,
          aspect: aspect,
          correct: correct,
          elapsedMs: elapsedMs,
          hintsUsed: hintsUsed,
          ts: now
        });
        p50Ok = Boolean(!p50Res || p50Res.ok !== false);
      } catch (err) {
        logDiag("callP50Record", err);
      }
    }

    var meta = loadMeta();
    var prev = meta.units[uid];
    var streakWrong = correct ? 0 : ((prev ? Number(prev.streakWrong) || 0 : 0) + 1);
    var attempts = (prev ? Number(prev.attempts) || 0 : 0) + 1;
    var correctCount = (prev ? Number(prev.correctCount) || 0 : 0) + (correct ? 1 : 0);
    var bestTier = prev ? Math.max(Number(prev.bestTier) || 0, correct ? tier : 0) : (correct ? tier : 0);

    meta.units[uid] = {
      unitId: uid,
      unitName: unitName,
      subject: subject,
      grade: grade,
      domain: domain,
      lastSource: source,
      lastTier: tier,
      lastElapsedMs: elapsedMs,
      lastHintsUsed: hintsUsed,
      lastCorrect: correct,
      lastAt: now,
      attempts: attempts,
      correctCount: correctCount,
      streakWrong: streakWrong,
      bestTier: bestTier,
      nextDueAt: p47Res && p47Res.item ? Number(p47Res.item.nextDueAt) || 0 : 0
    };
    meta.recent.push({
      unitId: uid,
      grade: grade,
      subject: subject,
      correct: correct,
      source: source,
      score: score,
      elapsedMs: elapsedMs,
      hintsUsed: hintsUsed,
      at: now
    });
    meta.stats.totalRecorded += 1;
    if (correct) meta.stats.correctTotal += 1;
    else meta.stats.wrongTotal += 1;
    meta.stats.updatedAt = now;
    saveMeta(meta);

    schedulePillRefresh();
    return {
      ok: true,
      deduped: false,
      unitId: uid,
      unitName: unitName,
      subject: subject,
      grade: grade,
      correct: correct,
      score: score,
      level: tier,
      elapsedMs: elapsedMs,
      hintsUsed: hintsUsed,
      p47Ok: p47Ok,
      p50Ok: p50Ok
    };
  }

  function computeUnitPriority(unitObjOrId, opts, ctx) {
    var o = opts && typeof opts === "object" ? opts : {};
    var nowMs = Number(o.nowMs) || Date.now();
    var p47Map = ctx && ctx.p47Map ? ctx.p47Map : readP47Map(nowMs);
    var p50Map = ctx && ctx.p50Map ? ctx.p50Map : readP50Map();
    var metaUnits = ctx && ctx.metaUnits ? ctx.metaUnits : loadMeta().units;

    var rawId = (unitObjOrId && typeof unitObjOrId === "object")
      ? (unitObjOrId.id !== undefined ? unitObjOrId.id : unitObjOrId.unitId)
      : unitObjOrId;
    var uid = safeStr(rawId, 64);
    var uo = getUnitObj(unitObjOrId);
    var m = metaUnits[uid] || null;
    var s = p47Map[uid] || null;
    var r = p50Map[uid] || null;

    var unitName = safeStr((uo && uo.item) || (m && m.unitName) || (s && s.unitName) || (r && r.unitName) || uid, 80);
    var subject = safeStr((uo && uo.subject) || (m && m.subject) || (s && s.subject) || (r && r.subject) || "総合", 32);
    var grade = resolveGradeLabel(uo, (m && m.grade) || "");
    var learnedStatus = getLearnedStatus(uid);
    var score = 0;
    var reasons = [];

    if (s) {
      var overdue = Number(s.overdueDays) || 0;
      if (overdue > 0) {
        score += 40 + Math.min(30, overdue * 6);
        reasons.push("SRS期限超過 " + overdue + "日");
      } else if (s.isDue || Number(s.lastScore) < 70) {
        score += 28;
        reasons.push("SRS復習対象");
      }
      if (Number(s.box) === 0) {
        score += 10;
        reasons.push("定着ボックスB0");
      }
    }

    var remedialTier = r ? safeStr(r.tier, 24) : "";
    var scaffoldHint = r ? safeStr(r.scaffoldHint, 120) : "";
    if (r) {
      if (remedialTier === "core_scaffold") {
        score += 45;
        reasons.push("重点足場");
      } else if (remedialTier === "concept_recheck") {
        score += 26;
        reasons.push("概念再確認");
      } else if (remedialTier === "fluency_boost") {
        score += 10;
        reasons.push("定着強化");
      }
      score += Math.min(30, (Number(r.priorityScore) || 0) * 1.5);
    } else if (m && !m.lastCorrect) {
      score += 22;
      reasons.push("直近不正解");
    }

    if (learnedStatus === "learned") {
      score += 18;
      reasons.push("既習範囲");
    } else if (learnedStatus === "unlearned" && !r && !m) {
      score -= 22;
      reasons.push("未習見込み");
    }

    var gradeOk = isGradeAllowed(grade, uo);
    if (resolveAllowedGrades()) {
      if (gradeOk) score += 20;
      else if (o.strictGrade !== false) score -= 40;
    }

    return {
      unitId: uid,
      unitName: unitName,
      subject: subject,
      grade: grade,
      learnedStatus: learnedStatus,
      gradeAllowed: gradeOk,
      srsBox: s ? (Number(s.box) || 0) : null,
      lastScore: s ? (Number(s.lastScore) || 0) : null,
      overdueDays: s ? (Number(s.overdueDays) || 0) : 0,
      isDue: Boolean((s && s.isDue) || remedialTier === "core_scaffold" || remedialTier === "concept_recheck" || (m && !m.lastCorrect)),
      remedialTier: remedialTier,
      tierLabel: getRemedialTierLabel(remedialTier),
      scaffoldHint: scaffoldHint || "問題文のキーワードを手がかりに、学習した見方・考え方を確かめよう。",
      attempts: m ? (Number(m.attempts) || 0) : (r ? (Number(r.attempts) || 0) : 0),
      streakWrong: m ? (Number(m.streakWrong) || 0) : 0,
      lastSource: m ? safeStr(m.lastSource, 32) : "",
      lastAt: m ? (Number(m.lastAt) || 0) : 0,
      score: Math.round(score * 10) / 10,
      reasons: reasons
    };
  }

  function getUnifiedReviewQueue(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var nowMs = Number(o.nowMs) || Date.now();
    var limit = clamp(Math.floor(Number(o.limit) || 12), 1, 50);
    var p47Map = readP47Map(nowMs);
    var p50Map = readP50Map();
    var metaUnits = loadMeta().units;
    var ctx = { p47Map: p47Map, p50Map: p50Map, metaUnits: metaUnits };

    var idSet = {};
    var sources = [Object.keys(p47Map), Object.keys(p50Map), Object.keys(metaUnits)];
    for (var s = 0; s < sources.length; s++) {
      for (var i = 0; i < sources[s].length; i++) {
        idSet[sources[s][i]] = true;
      }
    }

    var filterSubject = safeStr(o.subject, 32);
    var filterGrade = safeStr(o.grade, 16);
    var filterTier = safeStr(o.tier, 24);
    var onlyDue = Boolean(o.onlyDue);

    var out = [];
    var allIds = Object.keys(idSet);
    for (var k = 0; k < allIds.length; k++) {
      var item = computeUnitPriority(allIds[k], o, ctx);
      if (filterSubject && item.subject !== filterSubject) continue;
      if (filterGrade && item.grade !== filterGrade) continue;
      if (filterTier && item.remedialTier !== filterTier) continue;
      if (onlyDue && !item.isDue) continue;
      out.push(item);
    }

    out.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.overdueDays !== a.overdueDays) return b.overdueDays - a.overdueDays;
      return b.lastAt - a.lastAt;
    });

    return out.slice(0, limit);
  }

  function getGradeCurriculumStats(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var queue = getUnifiedReviewQueue({ limit: 50, strictGrade: false, nowMs: o.nowMs });
    var buckets = {};
    for (var g = 0; g < GRADES_9.length; g++) {
      buckets[GRADES_9[g]] = {
        grade: GRADES_9[g],
        attempted: 0,
        dueCount: 0,
        coreScaffoldCount: 0,
        conceptRecheckCount: 0,
        masteredBoxHigh: 0,
        masteryRate: 0
      };
    }
    var metaUnits = loadMeta().units;
    var seen = {};
    for (var i = 0; i < queue.length; i++) {
      var it = queue[i];
      seen[it.unitId] = true;
      var bk = buckets[it.grade] || (buckets["その他"] = {
        grade: "その他", attempted: 0, dueCount: 0, coreScaffoldCount: 0, conceptRecheckCount: 0, masteredBoxHigh: 0, masteryRate: 0
      });
      bk.attempted += 1;
      if (it.isDue) bk.dueCount += 1;
      if (it.remedialTier === "core_scaffold") bk.coreScaffoldCount += 1;
      if (it.remedialTier === "concept_recheck") bk.conceptRecheckCount += 1;
      if (it.srsBox !== null && it.srsBox >= 2 && it.lastScore >= 70) bk.masteredBoxHigh += 1;
    }
    var mKeys = Object.keys(metaUnits);
    for (var m = 0; m < mKeys.length; m++) {
      if (seen[mKeys[m]]) continue;
      var mu = metaUnits[mKeys[m]];
      var mbk = buckets[mu.grade] || (buckets["その他"] = {
        grade: "その他", attempted: 0, dueCount: 0, coreScaffoldCount: 0, conceptRecheckCount: 0, masteredBoxHigh: 0, masteryRate: 0
      });
      mbk.attempted += 1;
      if (!mu.lastCorrect) mbk.dueCount += 1;
    }
    var result = [];
    var order = GRADES_9.concat(buckets["その他"] ? ["その他"] : []);
    for (var r = 0; r < order.length; r++) {
      var b = buckets[order[r]];
      b.masteryRate = b.attempted > 0 ? Math.round((b.masteredBoxHigh / b.attempted) * 100) : 0;
      result.push(b);
    }
    return result;
  }

  function buildCriterionLine(unitObj, tier) {
    if (unitObj && SL.HiramekiV9 && typeof SL.HiramekiV9.getPublicCriterionGuideForQuiz === "function") {
      try {
        var cg = SL.HiramekiV9.getPublicCriterionGuideForQuiz(unitObj, { tier: tier || 1 });
        if (cg && cg.text) return { gradeLabel: safeStr(cg.gradeLabel, 16), text: safeStr(cg.text, 200) };
      } catch (err) {
        logDiag("buildCriterionLine", err);
      }
    }
    return { gradeLabel: resolveGradeLabel(unitObj, ""), text: "" };
  }

  function pickNextAdaptiveQuiz(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var queue = getUnifiedReviewQueue({
      limit: 20,
      subject: o.subject,
      grade: o.grade,
      tier: o.tier,
      onlyDue: o.preferDue !== false,
      strictGrade: o.strictGrade !== false,
      nowMs: o.nowMs
    });
    if (queue.length === 0 && o.preferDue !== false) {
      queue = getUnifiedReviewQueue({
        limit: 20,
        subject: o.subject,
        grade: o.grade,
        strictGrade: o.strictGrade !== false,
        nowMs: o.nowMs
      });
    }
    var picked = null;
    if (o.unitId) {
      picked = computeUnitPriority(o.unitId, o);
    } else if (queue.length > 0) {
      picked = queue[0];
    }
    var uo = picked ? getUnitObj(picked.unitId) : null;
    var diffId = o.diffOverride || (SL.State && typeof SL.State.getDifficultyId === "function" ? SL.State.getDifficultyId() : "normal");
    var reqT = tierFromDiffId(diffId);
    var generated = null;

    inAdaptivePick = true;
    try {
      if (uo && SL.V14Quiz && typeof SL.V14Quiz.pickFallbackConcrete === "function") {
        var fb = SL.V14Quiz.pickFallbackConcrete(uo, reqT, { source: "p169_review" });
        if (fb && Array.isArray(fb.choices) && fb.choices.length >= 2) {
          generated = {
            target: fb.unit || uo,
            mode: "student",
            diffId: diffId,
            prompt: "【" + ((fb.unit && fb.unit.subject) || (picked && picked.subject) || "復習") + "／" + (picked ? picked.grade : resolveGradeLabel(uo, "")) + "】\n" + fb.question,
            explain: fb.explain || "",
            choices: fb.choices.map(function (c) {
              return { text: c.text, full: c.text, correct: Boolean(c.correct), item: fb.unit || uo };
            })
          };
        }
      }
      if (!generated && SL.DB && typeof SL.DB.generateQuiz === "function") {
        generated = SL.DB.generateQuiz(uo || undefined, diffId);
      }
    } catch (err) {
      logDiag("pickNextAdaptiveQuiz", err);
    } finally {
      inAdaptivePick = false;
    }
    if (!generated) return null;

    var finalTarget = generated.target || uo;
    var finalMeta = picked || computeUnitPriority(finalTarget && finalTarget.id ? finalTarget.id : "", o);
    var criterion = buildCriterionLine(finalTarget, reqT);
    generated.remedialMeta = {
      unitId: finalMeta.unitId,
      grade: criterion.gradeLabel || finalMeta.grade,
      subject: finalMeta.subject,
      learnedStatus: finalMeta.learnedStatus,
      remedialTier: finalMeta.remedialTier,
      tierLabel: finalMeta.tierLabel,
      scaffoldHint: finalMeta.scaffoldHint,
      srsBox: finalMeta.srsBox,
      overdueDays: finalMeta.overdueDays,
      unifiedScore: finalMeta.score,
      reasons: finalMeta.reasons,
      criterionText: criterion.text
    };
    return generated;
  }

  function installHooks() {
    if (SL.DB && typeof SL.DB.generateQuiz === "function" && !SL.DB.generateQuiz.__p169Wrapped) {
      var origGenQuiz = SL.DB.generateQuiz;
      var wrappedGenQuiz = function (targetItem, diffOverride) {
        var q = origGenQuiz.apply(this, arguments);
        if (q && q.target && q.target.id !== undefined) {
          var dId = diffOverride || q.diffId || (SL.State && typeof SL.State.getDifficultyId === "function" ? SL.State.getDifficultyId() : "normal");
          registerActiveQuiz({
            unitId: q.target.id,
            unitObj: q.target,
            unitName: q.target.item || q.target.id,
            subject: q.target.subject || "総合",
            tier: tierFromDiffId(dId),
            source: inAdaptivePick ? "p169_review" : "db_quiz",
            mode: q.mode || "student"
          });
        }
        return q;
      };
      wrappedGenQuiz.__p169Wrapped = true;
      SL.DB.generateQuiz = wrappedGenQuiz;
    }

    if (SL.QuizSwap && typeof SL.QuizSwap.createSession === "function" && !SL.QuizSwap.createSession.__p169Wrapped) {
      var origCreateSession = SL.QuizSwap.createSession;
      var wrappedCreateSession = function (initialQuiz, opts) {
        if (initialQuiz && initialQuiz.unit && initialQuiz.unit.id !== undefined) {
          registerActiveQuiz({
            unitId: initialQuiz.unit.id,
            unitObj: initialQuiz.unit,
            subject: (opts && opts.subject) || initialQuiz.unit.subject,
            tier: (opts && opts.tierObj && opts.tierObj.tier) || initialQuiz.diff || 2,
            source: "quiz_swap",
            mode: "hirameki"
          });
        }
        return origCreateSession.apply(this, arguments);
      };
      wrappedCreateSession.__p169Wrapped = true;
      SL.QuizSwap.createSession = wrappedCreateSession;
    }

    if (SL.HiramekiV9 && typeof SL.HiramekiV9.pickNextUnitQuiz === "function" && !SL.HiramekiV9.pickNextUnitQuiz.__p169Wrapped) {
      var origPickNext = SL.HiramekiV9.pickNextUnitQuiz;
      var wrappedPickNext = function (subjectName, tierObj) {
        var q = origPickNext.apply(this, arguments);
        if (q && q.unit && q.unit.id !== undefined) {
          registerActiveQuiz({
            unitId: q.unit.id,
            unitObj: q.unit,
            subject: subjectName || q.unit.subject,
            tier: (tierObj && tierObj.tier) || q.diff || 2,
            source: "hirameki_v9",
            mode: "hirameki"
          });
        }
        return q;
      };
      wrappedPickNext.__p169Wrapped = true;
      SL.HiramekiV9.pickNextUnitQuiz = wrappedPickNext;
    }

    if (SL.State && typeof SL.State.master === "function" && !SL.State.master.__p169Wrapped) {
      var origMaster = SL.State.master;
      var wrappedMaster = function (id) {
        var res = origMaster.apply(this, arguments);
        if (id !== undefined && id !== null && id !== "") {
          var act = consumeActiveQuiz(id, Date.now());
          if (act) {
            recordQuizOutcome({
              unitId: act.unitId,
              unitName: act.unitName,
              subject: act.subject,
              grade: act.grade,
              domain: act.domain,
              tier: act.tier,
              correct: true,
              elapsedMs: Math.max(0, Date.now() - act.startedAt),
              hintsUsed: act.hintsUsed,
              source: act.source,
              attemptId: act.attemptId
            });
          }
        }
        return res;
      };
      wrappedMaster.__p169Wrapped = true;
      SL.State.master = wrappedMaster;
    }

    if (SL.State && typeof SL.State.discover === "function" && !SL.State.discover.__p169Wrapped) {
      var origDiscover = SL.State.discover;
      var wrappedDiscover = function (id) {
        var res = origDiscover.apply(this, arguments);
        if (id !== undefined && id !== null && id !== "") {
          var act = consumeActiveQuiz(id, Date.now());
          if (act) {
            recordQuizOutcome({
              unitId: act.unitId,
              unitName: act.unitName,
              subject: act.subject,
              grade: act.grade,
              domain: act.domain,
              tier: act.tier,
              correct: false,
              elapsedMs: Math.max(0, Date.now() - act.startedAt),
              hintsUsed: act.hintsUsed,
              source: act.source,
              attemptId: act.attemptId
            });
          }
        }
        return res;
      };
      wrappedDiscover.__p169Wrapped = true;
      SL.State.discover = wrappedDiscover;
    }

    if (SL.V14Quiz && typeof SL.V14Quiz.generate === "function" && !SL.V14Quiz.generate.__p169Wrapped) {
      var origV14Gen = SL.V14Quiz.generate;
      var wrappedV14Gen = function (targetItem, diffOverride) {
        var steered = null;
        if (!targetItem && !inAdaptivePick && adaptiveReviewRate > 0 && Math.random() < adaptiveReviewRate) {
          var due = getUnifiedReviewQueue({ limit: 5, onlyDue: true, strictGrade: true });
          if (due.length > 0) {
            var candidate = getUnitObj(due[0].unitId);
            if (candidate) steered = due[0];
            targetItem = candidate || targetItem;
          }
        }
        var q = origV14Gen.call(this, targetItem, diffOverride);
        if (q && q.target && q.target.id !== undefined) {
          var pMeta = steered || computeUnitPriority(q.target.id, { strictGrade: false });
          if (pMeta && (pMeta.srsBox !== null || pMeta.remedialTier || steered)) {
            q.remedialMeta = {
              unitId: pMeta.unitId,
              grade: pMeta.grade,
              subject: pMeta.subject,
              learnedStatus: pMeta.learnedStatus,
              remedialTier: pMeta.remedialTier,
              tierLabel: pMeta.tierLabel,
              scaffoldHint: pMeta.scaffoldHint,
              srsBox: pMeta.srsBox,
              overdueDays: pMeta.overdueDays,
              isUnifiedReview: Boolean(steered || pMeta.isDue)
            };
          }
        }
        return q;
      };
      wrappedV14Gen.__p169Wrapped = true;
      SL.V14Quiz.generate = wrappedV14Gen;
    }

    var p59 = SL.V18Phase59HomeReviewGuardianA4;
    if (p59 && typeof p59.buildReviewQueue === "function" && !p59.buildReviewQueue.__p169Wrapped) {
      var origP59Queue = p59.buildReviewQueue;
      var wrappedP59Queue = function (units, nowMs) {
        var base = origP59Queue.apply(this, arguments);
        if (!Array.isArray(base) || base.length === 0) return base;
        var refMs = typeof nowMs === "number" ? nowMs : Date.now();
        var ctx = {
          p47Map: readP47Map(refMs),
          p50Map: readP50Map(),
          metaUnits: loadMeta().units
        };
        if (Object.keys(ctx.p47Map).length === 0 && Object.keys(ctx.p50Map).length === 0 && Object.keys(ctx.metaUnits).length === 0) {
          return base;
        }
        var enriched = base.map(function (u) {
          var id = u && (u.unitId !== undefined ? u.unitId : u.id);
          if (id === undefined || id === null || id === "") return u;
          var info = computeUnitPriority(id, { nowMs: refMs, strictGrade: false }, ctx);
          var boost = 0;
          if (info.overdueDays > 0) boost += Math.min(35, 15 + info.overdueDays * 4);
          if (info.remedialTier === "core_scaffold") boost += 25;
          else if (info.remedialTier === "concept_recheck") boost += 14;
          var out = Object.assign({}, u, {
            priority: (Number(u.priority) || 0) + Math.round(boost),
            srsBox: info.srsBox,
            overdueDays: info.overdueDays,
            remedialTier: info.remedialTier,
            tierLabel: info.tierLabel,
            scaffoldHint: info.scaffoldHint,
            grade: u.grade || info.grade,
            learnedStatus: info.learnedStatus,
            unifiedPriority: info.score,
            reasons: info.reasons
          });
          return out;
        });
        enriched.sort(function (a, b) {
          return (Number(b.priority) || 0) - (Number(a.priority) || 0);
        });
        return enriched;
      };
      wrappedP59Queue.__p169Wrapped = true;
      p59.buildReviewQueue = wrappedP59Queue;
    }
  }

  function clearChildren(el) {
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function makeEl(tag, opts) {
    var el = document.createElement(tag);
    if (!opts) return el;
    if (opts.className) el.className = opts.className;
    if (opts.id) el.id = opts.id;
    if (opts.text !== undefined && opts.text !== null) el.textContent = String(opts.text);
    if (opts.type) el.type = opts.type;
    if (opts.value !== undefined) el.value = String(opts.value);
    if (opts.attrs) {
      var ak = Object.keys(opts.attrs);
      for (var i = 0; i < ak.length; i++) el.setAttribute(ak[i], String(opts.attrs[ak[i]]));
    }
    if (opts.style) {
      var sk = Object.keys(opts.style);
      for (var j = 0; j < sk.length; j++) el.style[sk[j]] = opts.style[sk[j]];
    }
    if (opts.onClick) el.addEventListener("click", opts.onClick);
    if (opts.onChange) el.addEventListener("change", opts.onChange);
    if (opts.onInput) el.addEventListener("input", opts.onInput);
    return el;
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var css = [
      "#" + PILL_ID + "{position:fixed;top:56px;right:10px;z-index:8800;display:flex;align-items:center;gap:4px;background:rgba(15,23,42,.92);color:#e0f2fe;border:1px solid #38bdf8;border-radius:999px;padding:4px 8px;font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(2,6,23,.45);}",
      "#" + PILL_ID + " button{background:transparent;border:none;color:inherit;font:inherit;cursor:pointer;padding:2px 4px;}",
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482700;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;}",
      "#" + MODAL_ID + " .p169-box{width:min(760px,96vw);max-height:92vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;padding:14px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;}",
      "#" + MODAL_ID + " .p169-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;}",
      "#" + MODAL_ID + " .p169-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}",
      "#" + MODAL_ID + " .p169-btn{padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f1f5f9;cursor:pointer;font-size:12px;font-weight:600;}",
      "#" + MODAL_ID + " .p169-btn.active{background:#0284c7;border-color:#bae6fd;color:#fff;}",
      "#" + MODAL_ID + " .p169-btn.primary{background:#059669;border-color:#6ee7b7;color:#fff;}",
      "#" + MODAL_ID + " .p169-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center;}",
      "#" + MODAL_ID + " select{background:#020617;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:5px 8px;font-size:12px;}",
      "#" + MODAL_ID + " .p169-card{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:8px;}",
      "#" + MODAL_ID + " .p169-badge{display:inline-block;padding:2px 6px;border-radius:999px;font-size:11px;font-weight:700;margin-right:4px;margin-bottom:2px;background:#334155;color:#e2e8f0;}",
      "#" + MODAL_ID + " .p169-badge.core{background:#991b1b;color:#fee2e2;}",
      "#" + MODAL_ID + " .p169-badge.recheck{background:#92400e;color:#fef3c7;}",
      "#" + MODAL_ID + " .p169-badge.boost{background:#065f46;color:#d1fae5;}",
      "#" + MODAL_ID + " .p169-badge.grade{background:#1e40af;color:#dbeafe;}",
      "#" + MODAL_ID + " .p169-choice{display:block;width:100%;text-align:left;padding:9px 12px;margin-top:6px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;cursor:pointer;font-size:13px;}",
      "#" + MODAL_ID + " .p169-choice:hover{border-color:#38bdf8;background:#1e293b;}",
      "#" + MODAL_ID + " .p169-bar-bg{height:10px;background:#020617;border-radius:999px;overflow:hidden;margin-top:4px;}",
      "#" + MODAL_ID + " .p169-bar-fg{height:100%;background:#38bdf8;border-radius:999px;}"
    ].join("");
    document.head.appendChild(makeEl("style", { id: STYLE_ID, text: css }));
  }

  function shouldShowRpgBadge() {
    return !isHomeStudyOnly() && !pillDismissed;
  }

  function refreshLauncherPill() {
    if (typeof document === "undefined" || !document.body) return null;
    var existing = document.getElementById(PILL_ID);
    if (!shouldShowRpgBadge()) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return null;
    }
    if (SL.Battle && typeof SL.Battle.isActive === "function") {
      try {
        if (SL.Battle.isActive()) {
          if (existing) existing.style.display = "none";
          return existing;
        }
      } catch (err) {
        logDiag("checkBattleActive", err);
      }
    }
    ensureStyles();
    if (!existing) {
      existing = makeEl("div", { id: PILL_ID });
      existing.appendChild(makeEl("button", {
        type: "button",
        id: PILL_ID + "-open",
        text: "復習キュー",
        attrs: { "aria-label": "今日の復習キューを開く" },
        onClick: function () { openModal("queue"); }
      }));
      existing.appendChild(makeEl("button", {
        type: "button",
        text: "×",
        attrs: { "aria-label": "復習バッジを閉じる" },
        onClick: function (ev) {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          pillDismissed = true;
          if (existing.parentNode) existing.parentNode.removeChild(existing);
        }
      }));
      document.body.appendChild(existing);
    }
    existing.style.display = "flex";
    var dueCount = getUnifiedReviewQueue({ limit: 50, onlyDue: true, strictGrade: true }).length;
    var openBtn = document.getElementById(PILL_ID + "-open");
    if (openBtn) openBtn.textContent = dueCount > 0 ? ("復習 (" + dueCount + ")") : "復習";
    return existing;
  }

  function schedulePillRefresh() {
    if (typeof document === "undefined" || isHomeStudyOnly()) return;
    if (refreshTimer) return;
    refreshTimer = setTimeout(function () {
      refreshTimer = null;
      refreshLauncherPill();
    }, 120);
  }

  var sessionProgress = { total: 0, correct: 0, streak: 0 };
  function syncSessionBadge() {
    if (typeof document === "undefined") return;
    var el = document.getElementById("p169-session-badge");
    if (!el) return;
    if (sessionProgress.total <= 0) {
      el.textContent = "今回の復習：0問";
    } else {
      el.textContent = "今回の復習：" + sessionProgress.correct + "/" + sessionProgress.total + "問" +
        (sessionProgress.streak >= 2 ? ("（🔥" + sessionProgress.streak + "連続）") : "");
    }
  }

  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    activeSession = null;
    refreshLauncherPill();
  }

  function renderQueueTab(body, filters, switchTab) {
    clearChildren(body);
    var filterRow = makeEl("div", { className: "p169-filters" });

    var sSel = makeEl("select", {
      id: "p169-subject-filter",
      attrs: { "aria-label": "教科フィルタ" },
      onChange: function () { filters.subject = sSel.value; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    var subjOpts = ["", "国語", "算数・数学", "理科", "社会", "英語", "音楽", "美術", "保健体育", "技術・家庭", "総合"];
    for (var si = 0; si < subjOpts.length; si++) {
      var sv = subjOpts[si];
      var sOpt = makeEl("option", { value: sv, text: sv || "全教科" });
      if (filters.subject === sv) sOpt.selected = true;
      sSel.appendChild(sOpt);
    }
    filterRow.appendChild(sSel);

    var gSel = makeEl("select", {
      attrs: { "aria-label": "学年フィルタ" },
      onChange: function () { filters.grade = gSel.value; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    gSel.appendChild(makeEl("option", { value: "", text: "全学年" }));
    for (var gi = 0; gi < GRADES_9.length; gi++) {
      var gOpt = makeEl("option", { value: GRADES_9[gi], text: GRADES_9[gi] });
      if (filters.grade === GRADES_9[gi]) gOpt.selected = true;
      gSel.appendChild(gOpt);
    }
    filterRow.appendChild(gSel);

    var tSel = makeEl("select", {
      attrs: { "aria-label": "支援段階フィルタ" },
      onChange: function () { filters.tier = tSel.value; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    var tierOpts = [
      ["", "全段階"],
      ["core_scaffold", "重点足場"],
      ["concept_recheck", "概念再確認"],
      ["fluency_boost", "定着強化"]
    ];
    for (var ti = 0; ti < tierOpts.length; ti++) {
      var tOpt = makeEl("option", { value: tierOpts[ti][0], text: tierOpts[ti][1] });
      if (filters.tier === tierOpts[ti][0]) tOpt.selected = true;
      tSel.appendChild(tOpt);
    }
    filterRow.appendChild(tSel);

    var dueBtn = makeEl("button", {
      type: "button",
      className: "p169-btn" + (filters.onlyDue ? " active" : ""),
      text: filters.onlyDue ? "期限・弱点のみ" : "すべて表示",
      onClick: function () { filters.onlyDue = !filters.onlyDue; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    filterRow.appendChild(dueBtn);

    var overdueBtn = makeEl("button", {
      id: "p169-overdue-only",
      type: "button",
      className: "p169-btn" + (filters.onlyOverdue ? " active" : ""),
      attrs: { "aria-pressed": filters.onlyOverdue ? "true" : "false" },
      text: filters.onlyOverdue ? "⏰ 超過のみON" : "⏰ 超過のみ",
      onClick: function () { filters.onlyOverdue = !filters.onlyOverdue; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    filterRow.appendChild(overdueBtn);

    var kwInp = makeEl("input", {
      id: "p169-keyword-filter",
      type: "search",
      value: filters.keyword || "",
      attrs: { placeholder: "単元名で検索...", "aria-label": "単元名キーワード検索" },
      style: { padding: "4px 8px", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#f8fafc", fontSize: "12px", minWidth: "130px" },
      onInput: function () {
        filters.keyword = kwInp.value;
        saveQueueFilters(filters);
        renderQueueTab(body, filters, switchTab);
        var re = document.getElementById("p169-keyword-filter");
        if (re) { re.focus(); try { re.setSelectionRange(re.value.length, re.value.length); } catch (e) { void e; } }
      }
    });
    filterRow.appendChild(kwInp);

    var sortSel = makeEl("select", {
      id: "p169-sort-filter",
      attrs: { "aria-label": "並び替え" },
      onChange: function () { filters.sort = sortSel.value; saveQueueFilters(filters); renderQueueTab(body, filters, switchTab); }
    });
    var sortOpts = [
      ["priority", "優先度順"],
      ["overdue", "超過日数順"],
      ["grade", "学年順"]
    ];
    var curSort = filters.sort || "priority";
    for (var si = 0; si < sortOpts.length; si++) {
      var sOpt = makeEl("option", { value: sortOpts[si][0], text: sortOpts[si][1] });
      if (curSort === sortOpts[si][0]) sOpt.selected = true;
      sortSel.appendChild(sOpt);
    }
    filterRow.appendChild(sortSel);

    var activeFilterCount = 0;
    if (filters.subject) activeFilterCount++;
    if (filters.grade) activeFilterCount++;
    if (filters.tier) activeFilterCount++;
    if (filters.onlyDue) activeFilterCount++;
    if (filters.onlyOverdue) activeFilterCount++;
    if (filters.keyword && filters.keyword.trim()) activeFilterCount++;
    if (curSort !== "priority") activeFilterCount++;
    var hasFilter = activeFilterCount > 0;
    function resetAllFilters() {
      filters.subject = "";
      filters.grade = "";
      filters.tier = "";
      filters.onlyDue = false;
      filters.onlyOverdue = false;
      filters.keyword = "";
      filters.sort = "priority";
      saveQueueFilters(filters);
      renderQueueTab(body, filters, switchTab);
    }
    var resetBtn = makeEl("button", {
      id: "p169-filter-reset",
      type: "button",
      className: "p169-btn",
      text: "↺ リセット",
      style: { opacity: hasFilter ? "1" : "0.55" },
      onClick: resetAllFilters
    });
    filterRow.appendChild(resetBtn);

    var queue = getUnifiedReviewQueue({
      limit: 20,
      subject: filters.subject || "",
      grade: filters.grade,
      tier: filters.tier,
      onlyDue: filters.onlyDue,
      strictGrade: false
    });

    var kwNorm = String(filters.keyword || "").trim().toLowerCase();
    if (kwNorm) {
      queue = queue.filter(function (it) {
        var hay = (String(it.unitName || "") + " " + String(it.subject || "") + " " + String(it.grade || "")).toLowerCase();
        return hay.indexOf(kwNorm) !== -1;
      });
    }

    if (filters.onlyOverdue) {
      queue = queue.filter(function (it) {
        return (Number(it.overdueDays) || 0) > 0;
      });
    }

    if (curSort === "overdue") {
      queue = queue.slice().sort(function (a, b) {
        var d = (Number(b.overdueDays) || 0) - (Number(a.overdueDays) || 0);
        return d !== 0 ? d : ((Number(b.priority) || 0) - (Number(a.priority) || 0));
      });
    } else if (curSort === "grade") {
      queue = queue.slice().sort(function (a, b) {
        var ga = GRADES_9.indexOf(a.grade);
        var gb = GRADES_9.indexOf(b.grade);
        if (ga < 0) ga = 99;
        if (gb < 0) gb = 99;
        return ga !== gb ? (ga - gb) : ((Number(b.priority) || 0) - (Number(a.priority) || 0));
      });
    }

    var activeBadge = makeEl("span", {
      id: "p169-filter-active-badge",
      className: "p169-badge" + (activeFilterCount > 0 ? " grade" : ""),
      style: { marginLeft: "auto", alignSelf: "center" },
      text: activeFilterCount > 0 ? ("絞込 " + activeFilterCount + "件") : "絞込なし"
    });
    filterRow.appendChild(activeBadge);

    var countBadge = makeEl("span", {
      id: "p169-queue-count",
      className: "p169-badge",
      style: { alignSelf: "center" },
      text: "表示 " + queue.length + "件"
    });
    filterRow.appendChild(countBadge);
    body.appendChild(filterRow);

    if (queue.length === 0) {
      var empty = makeEl("div", { className: "p169-card" });
      empty.appendChild(makeEl("div", {
        text: hasFilter
          ? "現在の絞り込み条件に一致する復習単元はありません。フィルタを解除すると他の復習候補が表示されます。"
          : "条件に一致する復習単元はありません。クイズに取り組むと、SRS（Phase 47）と弱点分析（Phase 50）へ自動で記録されます。"
      }));
      var emptyBtns = makeEl("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" } });
      if (hasFilter) {
        emptyBtns.appendChild(makeEl("button", {
          id: "p169-empty-reset",
          type: "button",
          className: "p169-btn active",
          text: "↺ フィルタを解除",
          onClick: resetAllFilters
        }));
      }
      emptyBtns.appendChild(makeEl("button", {
        type: "button",
        className: "p169-btn primary",
        text: "おまかせで1問チャレンジ",
        onClick: function () { switchTab("drill", ""); }
      }));
      empty.appendChild(emptyBtns);
      body.appendChild(empty);
      return;
    }

    for (var i = 0; i < queue.length; i++) {
      (function (item) {
        var card = makeEl("div", { className: "p169-card" });
        var badges = makeEl("div");
        badges.appendChild(makeEl("span", { className: "p169-badge grade", text: item.grade }));
        badges.appendChild(makeEl("span", { className: "p169-badge", text: item.subject }));
        if (item.remedialTier) {
          var tCls = item.remedialTier === "core_scaffold" ? "core" : (item.remedialTier === "concept_recheck" ? "recheck" : "boost");
          badges.appendChild(makeEl("span", { className: "p169-badge " + tCls, text: item.tierLabel }));
        }
        if (item.srsBox !== null) {
          badges.appendChild(makeEl("span", { className: "p169-badge", text: "SRS B" + item.srsBox }));
        }
        if (item.overdueDays > 0) {
          badges.appendChild(makeEl("span", { className: "p169-badge core", text: "超過 " + item.overdueDays + "日" }));
        }
        if (item.learnedStatus === "learned") {
          badges.appendChild(makeEl("span", { className: "p169-badge boost", text: "既習" }));
        } else if (item.learnedStatus === "unlearned") {
          badges.appendChild(makeEl("span", { className: "p169-badge", text: "未習見込み" }));
        }
        card.appendChild(badges);

        card.appendChild(makeEl("div", {
          text: item.unitName,
          style: { fontWeight: "700", fontSize: "14px", marginTop: "4px" }
        }));
        card.appendChild(makeEl("div", {
          text: item.scaffoldHint,
          style: { fontSize: "12px", color: "#cbd5e1", marginTop: "3px" }
        }));
        card.appendChild(makeEl("div", {
          style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "6px" }
        }));
        var foot = card.lastChild;
        foot.appendChild(makeEl("span", {
          text: "優先度 " + item.score + (item.reasons.length ? "（" + item.reasons.join("・") + "）" : ""),
          style: { fontSize: "11px", color: "#94a3b8" }
        }));
        foot.appendChild(makeEl("button", {
          type: "button",
          className: "p169-btn primary",
          text: "今すぐ復習",
          onClick: function () { switchTab("drill", item.unitId); }
        }));
        body.appendChild(card);
      })(queue[i]);
    }
  }

  function renderDrillTab(body, targetUnitId, switchTab, drillOpts) {
    clearChildren(body);
    var dOpt = drillOpts && typeof drillOpts === "object" ? drillOpts : {};
    var q = pickNextAdaptiveQuiz({ unitId: targetUnitId || "", subject: dOpt.subject || "", grade: dOpt.grade || "", preferDue: true });
    if (!q) {
      body.appendChild(makeEl("div", {
        className: "p169-card",
        text: "出題可能なクイズデータを取得できませんでした。"
      }));
      return;
    }

    activeSession = {
      startedAt: Date.now(),
      hintsUsed: 0,
      answered: false
    };

    var meta = q.remedialMeta || {};
    var card = makeEl("div", { className: "p169-card" });
    var badges = makeEl("div");
    if (meta.grade) badges.appendChild(makeEl("span", { className: "p169-badge grade", text: meta.grade }));
    if (meta.subject) badges.appendChild(makeEl("span", { className: "p169-badge", text: meta.subject }));
    if (meta.remedialTier) {
      var cls = meta.remedialTier === "core_scaffold" ? "core" : (meta.remedialTier === "concept_recheck" ? "recheck" : "boost");
      badges.appendChild(makeEl("span", { className: "p169-badge " + cls, text: meta.tierLabel }));
    }
    if (meta.srsBox !== null && meta.srsBox !== undefined) {
      badges.appendChild(makeEl("span", { className: "p169-badge", text: "SRS B" + meta.srsBox }));
    }
    card.appendChild(badges);

    card.appendChild(makeEl("div", {
      text: q.prompt || "",
      style: { whiteSpace: "pre-wrap", fontSize: "14px", fontWeight: "600", marginTop: "8px", lineHeight: "1.5" }
    }));

    if (meta.criterionText) {
      card.appendChild(makeEl("div", {
        text: "学びの視点（" + meta.grade + "）: " + meta.criterionText,
        style: { fontSize: "12px", color: "#93c5fd", marginTop: "6px" }
      }));
    }

    var hintBox = makeEl("div", {
      style: { fontSize: "12px", color: "#fde68a", marginTop: "6px", display: "none" },
      text: "ヒント: " + (meta.scaffoldHint || "問題文の条件を整理して比べてみましょう。")
    });
    var hintBtn = makeEl("button", {
      type: "button",
      className: "p169-btn",
      style: { marginTop: "8px" },
      text: "ヒントを見る",
      onClick: function () {
        if (!activeSession || activeSession.answered) return;
        activeSession.hintsUsed += 1;
        hintBox.style.display = "block";
        hintBtn.disabled = true;
        hintBtn.textContent = "ヒント表示中";
      }
    });
    card.appendChild(hintBtn);
    card.appendChild(hintBox);

    var resultBox = makeEl("div", { style: { marginTop: "10px" } });
    var choices = Array.isArray(q.choices) ? q.choices : [];
    for (var i = 0; i < choices.length; i++) {
      (function (ch) {
        var btn = makeEl("button", {
          type: "button",
          className: "p169-choice",
          text: ch.text || "",
          onClick: function () {
            if (!activeSession || activeSession.answered) return;
            activeSession.answered = true;
            var elapsed = Math.max(0, Date.now() - activeSession.startedAt);
            var ok = Boolean(ch.correct);
            var targetId = (q.target && q.target.id !== undefined) ? q.target.id : meta.unitId;
            if (targetId !== undefined && targetId !== null && targetId !== "") {
              consumeActiveQuiz(targetId, Date.now());
            }
            var rec = recordQuizOutcome({
              unitId: targetId,
              unitObj: q.target,
              unitName: (q.target && q.target.item) || meta.unitId,
              subject: (q.target && q.target.subject) || meta.subject,
              grade: meta.grade,
              tier: tierFromDiffId(q.diffId),
              correct: ok,
              elapsedMs: elapsed,
              hintsUsed: activeSession.hintsUsed,
              source: "p169_review",
              allowRapid: true
            });
            sessionProgress.total += 1;
            if (ok) { sessionProgress.correct += 1; sessionProgress.streak += 1; }
            else { sessionProgress.streak = 0; }
            syncSessionBadge();
            clearChildren(resultBox);
            var banner = makeEl("div", {
              className: "p169-card",
              style: { borderColor: ok ? "#10b981" : "#f59e0b" }
            });
            banner.appendChild(makeEl("div", {
              text: (ok ? "正解！" : "もう一歩！") + "（" + (Math.round(elapsed / 100) / 10) + "秒／スコア " + (rec.score || 0) + "）",
              style: { fontWeight: "700", color: ok ? "#6ee7b7" : "#fcd34d" }
            }));
            var explainText = q.explain || (q.mode === "k2" && q.target ? q.target.k2 : (q.target ? q.target.t2 : ""));
            if (explainText) {
              banner.appendChild(makeEl("div", {
                text: explainText,
                style: { whiteSpace: "pre-wrap", fontSize: "12px", color: "#e2e8f0", marginTop: "6px", lineHeight: "1.5" }
              }));
            }
            var nav = makeEl("div", { style: { display: "flex", gap: "8px", marginTop: "8px" } });
            nav.appendChild(makeEl("button", {
              type: "button",
              className: "p169-btn primary",
              text: "次の復習問題へ",
              onClick: function () { switchTab("drill", ""); }
            }));
            nav.appendChild(makeEl("button", {
              type: "button",
              className: "p169-btn",
              text: "キューへ戻る",
              onClick: function () { switchTab("queue", ""); }
            }));
            banner.appendChild(nav);
            resultBox.appendChild(banner);
          }
        });
        card.appendChild(btn);
      })(choices[i]);
    }
    card.appendChild(resultBox);
    body.appendChild(card);
  }

  function renderStatsTab(body) {
    clearChildren(body);
    var meta = loadMeta();
    var summary = makeEl("div", { className: "p169-card" });
    summary.appendChild(makeEl("div", {
      text: "累計自動記録: " + meta.stats.totalRecorded + "回（正解 " + meta.stats.correctTotal + " / 復習対象 " + meta.stats.wrongTotal + "）",
      style: { fontWeight: "700", fontSize: "13px" }
    }));
    body.appendChild(summary);

    var stats = getGradeCurriculumStats();
    for (var i = 0; i < stats.length; i++) {
      var s = stats[i];
      var card = makeEl("div", { className: "p169-card" });
      card.appendChild(makeEl("div", {
        text: s.grade + "：取組 " + s.attempted + "単元 / 要復習 " + s.dueCount + " / 重点足場 " + s.coreScaffoldCount + " / 定着率 " + s.masteryRate + "%",
        style: { fontSize: "12px", fontWeight: "600" }
      }));
      var bg = makeEl("div", { className: "p169-bar-bg" });
      bg.appendChild(makeEl("div", { className: "p169-bar-fg", style: { width: clamp(s.masteryRate, 0, 100) + "%" } }));
      card.appendChild(bg);
      body.appendChild(card);
    }

    if (!isHomeStudyOnly()) {
      var links = makeEl("div", { className: "p169-card", style: { display: "flex", flexWrap: "wrap", gap: "8px" } });
      if (SL.V18Phase47SrsCertPro && typeof SL.V18Phase47SrsCertPro.openSrsCertModal === "function") {
        links.appendChild(makeEl("button", {
          type: "button",
          className: "p169-btn",
          text: "SRS認定証・成長グラフ",
          onClick: function () { closeModal(); SL.V18Phase47SrsCertPro.openSrsCertModal("srs"); }
        }));
      }
      if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.openModal === "function") {
        links.appendChild(makeEl("button", {
          type: "button",
          className: "p169-btn",
          text: "弱点リメディアル詳細",
          onClick: function () { closeModal(); SL.V18Phase50PortfolioRemedialPro.openModal("remedial"); }
        }));
      }
      if (links.childNodes.length > 0) body.appendChild(links);
    }
  }

  function openModal(initialTab, targetUnitId, opts) {
    if (typeof document === "undefined" || !document.body) {
      return { ok: true, mounted: false, tab: initialTab || "queue" };
    }
    ensureStyles();
    closeModal();
    var overlay = makeEl("div", {
      id: MODAL_ID,
      attrs: { role: "dialog", "aria-modal": "true", "aria-label": "統合復習ループ" },
      onClick: function (ev) { if (ev && ev.target === overlay) closeModal(); }
    });
    var box = makeEl("div", { className: "p169-box" });
    var head = makeEl("div", { className: "p169-head" });
    head.appendChild(makeEl("div", {
      text: "9学年学習指導要領・弱点復習ループ",
      style: { fontSize: "15px", fontWeight: "700" }
    }));
    head.appendChild(makeEl("span", {
      id: "p169-session-badge",
      className: "p169-badge boost",
      text: "今回の復習：0問"
    }));
    syncSessionBadge();
    head.appendChild(makeEl("button", {
      type: "button",
      className: "p169-btn",
      text: "閉じる",
      onClick: closeModal
    }));
    box.appendChild(head);

    var tabs = makeEl("div", { className: "p169-tabs" });
    var body = makeEl("div");
    var initOpts = opts && typeof opts === "object" ? opts : {};
    var savedFl = loadSavedQueueFilters();
    var filters = savedFl ? {
      subject: safeStr(initOpts.subject, 32) || savedFl.subject,
      grade: safeStr(initOpts.grade, 16) || savedFl.grade,
      tier: savedFl.tier,
      onlyDue: savedFl.onlyDue,
      onlyOverdue: savedFl.onlyOverdue,
      keyword: savedFl.keyword,
      sort: savedFl.sort
    } : {
      subject: safeStr(initOpts.subject, 32),
      grade: safeStr(initOpts.grade, 16),
      tier: "",
      onlyDue: true,
      onlyOverdue: false,
      keyword: "",
      sort: "priority"
    };
    var tabDefs = [
      ["queue", "今日の復習キュー"],
      ["drill", "即復習チャレンジ"],
      ["stats", "9学年サマリー"]
    ];
    var tabBtns = {};

    function switchTab(name, unitId) {
      var safe = (name === "drill" || name === "stats") ? name : "queue";
      for (var t = 0; t < tabDefs.length; t++) {
        var key = tabDefs[t][0];
        if (tabBtns[key]) tabBtns[key].className = "p169-btn" + (key === safe ? " active" : "");
      }
      if (safe === "drill") renderDrillTab(body, unitId || "", switchTab, { subject: filters.subject, grade: filters.grade });
      else if (safe === "stats") renderStatsTab(body);
      else renderQueueTab(body, filters, switchTab);
    }

    for (var i = 0; i < tabDefs.length; i++) {
      (function (k, label) {
        var btn = makeEl("button", {
          type: "button",
          className: "p169-btn",
          text: label,
          onClick: function () { switchTab(k, ""); }
        });
        tabBtns[k] = btn;
        tabs.appendChild(btn);
      })(tabDefs[i][0], tabDefs[i][1]);
    }
    box.appendChild(tabs);
    box.appendChild(body);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    switchTab(initialTab || "queue", targetUnitId || "");
    return { ok: true, mounted: true, tab: initialTab || "queue" };
  }

  function handleKeyDown(ev) {
    if (!ev || ev.key !== "Escape") return;
    var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (typeof document !== "undefined" && document.getElementById(MODAL_ID)) closeModal();
  }

  function init() {
    installHooks();
    if (typeof document !== "undefined" && document.addEventListener) {
      if (!init._keyBound) {
        document.addEventListener("keydown", handleKeyDown, true);
        init._keyBound = true;
      }
      refreshLauncherPill();
    }
  }

  SL.V19QuizSrsLoop = {
    _ver: 169,
    META_KEY: META_KEY,
    MODAL_ID: MODAL_ID,
    PILL_ID: PILL_ID,
    GRADES_9: GRADES_9,
    setAdaptiveReviewRate: function (r) { adaptiveReviewRate = clamp(r, 0, 1); return adaptiveReviewRate; },
    getAdaptiveReviewRate: function () { return adaptiveReviewRate; },
    loadMeta: loadMeta,
    registerActiveQuiz: registerActiveQuiz,
    recordQuizOutcome: recordQuizOutcome,
    computeUnitPriority: computeUnitPriority,
    getUnifiedReviewQueue: getUnifiedReviewQueue,
    getGradeCurriculumStats: getGradeCurriculumStats,
    pickNextAdaptiveQuiz: pickNextAdaptiveQuiz,
    shouldShowRpgBadge: shouldShowRpgBadge,
    refreshLauncherPill: refreshLauncherPill,
    openModal: openModal,
    closeModal: closeModal,
    installHooks: installHooks,
    getDiagErrors: function () { return diagErrors.slice(); }
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
