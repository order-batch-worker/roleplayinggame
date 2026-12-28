/* ============================================================================
 * Phase 44: 児童生徒向け探究ポートフォリオ＆成長可視化 /
 *           認証済み教員・複数人データ一括集約＆学級分析 /
 *           実機パフォーマンス最適化＆タッチ操作性向上 Pro
 * File: v11_packs/v18_phase44_portfolio_class_perf_pro.js
 * ============================================================================ */
(function () {
  "use strict";

  var W = typeof window !== "undefined" ? window : globalThis;
  W.SL = W.SL || {};
  var SL = W.SL;

  if (SL.V18Phase44Pro && SL.V18Phase44Pro._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var INQUIRY_SYNC_KEY = "sl_v18_inquiry_sync_v1";
  var GROWTH_HIST_KEY = "sl_v18_study_growth_hist_v1";
  var PREFS_KEY = "sl_v18_phase44_prefs_v1";

  var STYLE_ID = "v18-p44-style";
  var STUDENT_PANEL_ID = "v18-p44-student-journey-panel";
  var CLASS_PANEL_ID = "v18-p44-class-aggregator-panel";
  var PRINT_OV_ID = "v18-p44-print-overlay";
  var PERF_MODAL_ID = "v18-p44-perf-modal";

  var LEVEL_LIST = ["L1", "L2", "L3", "L4"];
  var LEVEL_META = {
    L1: { num: 1, label: "L1 きっかけ", ruby: "L1 きっかけ", color: "#94a3b8", bg: "rgba(148,163,184,0.18)" },
    L2: { num: 2, label: "L2 まとめる", ruby: "L2 まとめる", color: "#38bdf8", bg: "rgba(56,189,248,0.18)" },
    L3: { num: 3, label: "L3 ふかめる", ruby: "L3 ふかめる", color: "#34d399", bg: "rgba(52,211,153,0.18)" },
    L4: { num: 4, label: "L4 つなげる", ruby: "L4 つなげる", color: "#fbbf24", bg: "rgba(251,191,36,0.22)" }
  };

  /* -------------------- 共通ユーティリティ -------------------- */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeParseJson(str, fallback) {
    if (typeof str !== "string" || !str) return fallback;
    try {
      return JSON.parse(str);
    } catch (_) {
      return fallback;
    }
  }

  function storageGet(key) {
    try {
      if (typeof localStorage === "undefined") return null;
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      if (typeof localStorage === "undefined") return false;
      localStorage.setItem(key, val);
      return true;
    } catch (_) {
      return false;
    }
  }

  function normalizeLevel(lv) {
    var s = String(lv || "").toUpperCase().trim();
    if (s.indexOf("L4") >= 0 || s === "4") return "L4";
    if (s.indexOf("L3") >= 0 || s === "3") return "L3";
    if (s.indexOf("L2") >= 0 || s === "2") return "L2";
    return "L1";
  }

  function levelToNum(lv) {
    var k = normalizeLevel(lv);
    return LEVEL_META[k] ? LEVEL_META[k].num : 1;
  }

  function toNum(v, def) {
    var n = Number(v);
    return Number.isFinite(n) ? n : (def == null ? 0 : def);
  }

  function parseTimeMs(v) {
    if (typeof v === "number" && Number.isFinite(v)) return v > 1e12 ? v : v * 1000;
    if (!v) return 0;
    var s = String(v).trim();
    if (/^\d{10,13}$/.test(s)) {
      var n = Number(s);
      return n > 1e12 ? n : n * 1000;
    }
    var normalized = s.replace(/\//g, "-").replace(/年|月/g, "-").replace(/日/g, "");
    var t = Date.parse(normalized);
    return Number.isFinite(t) ? t : 0;
  }

  function formatDateSlash(msOrStr) {
    var ms = parseTimeMs(msOrStr);
    if (!ms) return String(msOrStr || "").slice(0, 10) || "-";
    var d = new Date(ms);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "/" + m + "/" + day;
  }

  function formatDateYMD(d) {
    var dt = d || new Date();
    return dt.getFullYear() +
      String(dt.getMonth() + 1).padStart(2, "0") +
      String(dt.getDate()).padStart(2, "0");
  }

  function csvCell(v) {
    var s = String(v == null ? "" : v);
    var trimmed = s.replace(/^\s+/, "");
    // Excel数式インジェクション対策（負の純数値はそのまま保持）
    if (/^[=+@]/.test(trimmed) || (/^-/.test(trimmed) && !/^-\d+(\.\d+)?$/.test(trimmed))) {
      s = "'" + s;
    }
    if (/[",\r\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function buildBomCsv(headers, rows) {
    var lines = [headers.map(csvCell).join(",")];
    for (var i = 0; i < rows.length; i++) {
      lines.push(rows[i].map(csvCell).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }

  function downloadTextFile(filename, content, mime) {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") {
      return false;
    }
    try {
      var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { a.remove(); } catch (_) { void _; }
        try { URL.revokeObjectURL(url); } catch (_) { void _; }
      }, 250);
      return true;
    } catch (_) {
      return false;
    }
  }

  function createTapGuard(fn, cooldownMs) {
    var ms = toNum(cooldownMs, 360);
    var lastAt = -1e9;
    return function () {
      var now = (typeof performance !== "undefined" && typeof performance.now === "function")
        ? performance.now()
        : Date.now();
      if (now - lastAt < ms) return false;
      lastAt = now;
      return fn.apply(this, arguments);
    };
  }

  function isTeacherUnlocked() {
    try {
      if (SL.V18Phase43Pro && typeof SL.V18Phase43Pro.isTeacherUnlocked === "function") {
        return !!SL.V18Phase43Pro.isTeacherUnlocked();
      }
      if (SL.V18StudyPrintKartePro && typeof SL.V18StudyPrintKartePro.isTeacherUnlocked === "function") {
        return !!SL.V18StudyPrintKartePro.isTeacherUnlocked();
      }
      if (SL.V18StudyPortfolioTeacherPro && typeof SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked === "function") {
        return !!SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked();
      }
      if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.isTeacherUnlocked === "function") {
        return !!SL.V18HomeStudyRestore.isTeacherUnlocked();
      }
      if (SL._v18TeacherUnlocked === true) return true;
      if (typeof document !== "undefined") {
        var relock = document.getElementById("v18-st-relock");
        if (relock && relock.style && relock.style.display !== "none" && !relock.hidden) {
          return true;
        }
      }
    } catch (_) { void _; }
    return false;
  }

  /* -------------------- prefs 永続化 -------------------- */
  function defaultPrefs() {
    return {
      ver: 1,
      perfMode: "auto", // "auto" | "eco" | "standard"
      furigana: true,
      nextGoal: "",
      favoriteSeed: "",
      updatedAt: 0
    };
  }

  function loadPrefs() {
    var raw = safeParseJson(storageGet(PREFS_KEY), null);
    var d = defaultPrefs();
    if (!raw || typeof raw !== "object") return d;
    if (raw.perfMode === "auto" || raw.perfMode === "eco" || raw.perfMode === "standard") {
      d.perfMode = raw.perfMode;
    }
    if (typeof raw.furigana === "boolean") d.furigana = raw.furigana;
    if (typeof raw.nextGoal === "string") d.nextGoal = raw.nextGoal.slice(0, 300);
    if (typeof raw.favoriteSeed === "string") d.favoriteSeed = raw.favoriteSeed.slice(0, 200);
    d.updatedAt = toNum(raw.updatedAt, 0);
    return d;
  }

  function savePrefs(patch) {
    var cur = loadPrefs();
    var next = Object.assign({}, cur, patch || {});
    if (next.perfMode !== "auto" && next.perfMode !== "eco" && next.perfMode !== "standard") {
      next.perfMode = "auto";
    }
    next.nextGoal = String(next.nextGoal || "").slice(0, 300);
    next.favoriteSeed = String(next.favoriteSeed || "").slice(0, 200);
    next.updatedAt = Date.now();
    storageSet(PREFS_KEY, JSON.stringify(next));
    return next;
  }

  function mergePrefs(curObj, incObj) {
    var a = Object.assign(defaultPrefs(), curObj || {});
    var b = Object.assign(defaultPrefs(), incObj || {});
    var useB = toNum(b.updatedAt, 0) >= toNum(a.updatedAt, 0);
    var primary = useB ? b : a;
    var secondary = useB ? a : b;
    return {
      ver: 1,
      perfMode: primary.perfMode || secondary.perfMode || "auto",
      furigana: typeof primary.furigana === "boolean" ? primary.furigana : secondary.furigana,
      nextGoal: primary.nextGoal || secondary.nextGoal || "",
      favoriteSeed: primary.favoriteSeed || secondary.favoriteSeed || "",
      updatedAt: Math.max(toNum(a.updatedAt, 0), toNum(b.updatedAt, 0))
    };
  }

  /* -------------------- 共通データ読込 -------------------- */
  function extractUnitName(rec) {
    if (!rec || typeof rec !== "object") return "未分類単元";
    var u = rec.unit || rec.unitName || rec.unitTitle || rec.topic || rec.lesson || "";
    u = String(u || "").trim();
    return u || "未分類単元";
  }

  function extractSubjectName(rec) {
    if (!rec || typeof rec !== "object") return "その他";
    var s = rec.subject || rec.subjectName || rec.sub || "";
    s = String(s || "").trim();
    return s || "その他";
  }

  function extractStudentName(rec, fallbackLabel) {
    if (!rec || typeof rec !== "object") return fallbackLabel || "じぶん";
    var s = rec.studentName || rec.student || rec.name || rec.userName || rec.learner || "";
    s = String(s || "").trim();
    return s || fallbackLabel || "じぶん";
  }

  function extractScore(rec) {
    if (!rec || typeof rec !== "object") return 0;
    var candidates = [rec.score, rec.points, rec.totalScore, rec.pt];
    for (var i = 0; i < candidates.length; i++) {
      var n = Number(candidates[i]);
      if (Number.isFinite(n)) return Math.max(0, Math.min(100, Math.round(n)));
    }
    var lv = levelToNum(rec.level || rec.attainment || rec.rank);
    return lv === 4 ? 90 : lv === 3 ? 75 : lv === 2 ? 55 : 35;
  }

  function extractReflection(rec) {
    if (!rec || typeof rec !== "object") return "";
    return String(
      rec.reflection || rec.text || rec.body || rec.memo || rec.answer || rec.note || ""
    ).trim();
  }

  function extractSeed(rec) {
    if (!rec || typeof rec !== "object") return "";
    return String(
      rec.inquirySeed || rec.seed || rec.nextQuestion || rec.questionSeed || ""
    ).trim();
  }

  function normalizeRecord(rec, fallbackStudent, sourceTag) {
    if (!rec || typeof rec !== "object") return null;
    var ts = parseTimeMs(rec.ts || rec.timestamp || rec.createdAt || rec.date || rec.savedAt);
    var subject = extractSubjectName(rec);
    var unit = extractUnitName(rec);
    var level = normalizeLevel(rec.level || rec.attainment || rec.rank || rec.evalLevel);
    var score = extractScore(rec);
    var reflection = extractReflection(rec);
    var seed = extractSeed(rec);
    var student = extractStudentName(rec, fallbackStudent);
    var grade = String(rec.grade || rec.gradeLabel || "").trim();
    if (!reflection && !unit && !subject && !score) return null;
    return {
      id: String(rec.id || ""),
      ts: ts || 0,
      dateLabel: formatDateSlash(ts || rec.date || ""),
      student: student,
      grade: grade,
      subject: subject,
      unit: unit,
      level: level,
      levelNum: levelToNum(level),
      score: score,
      reflection: reflection,
      seed: seed,
      source: sourceTag || String(rec.source || "local")
    };
  }

  function recordFingerprint(r) {
    return [
      String(r.student || "").toLowerCase(),
      String(r.subject || ""),
      String(r.unit || ""),
      String(r.level || ""),
      String(r.score || 0),
      String(r.dateLabel || ""),
      String(r.reflection || "").slice(0, 60)
    ].join("|");
  }

  function loadLocalPortfolioRecords() {
    var arr = safeParseJson(storageGet(PORTFOLIO_KEY), []);
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var nr = normalizeRecord(arr[i], "じぶん", "local");
      if (nr) out.push(nr);
    }
    return out;
  }

  function loadInquirySyncData() {
    try {
      if (SL.V18StudyRpgIslandSync && typeof SL.V18StudyRpgIslandSync.getSnapshot === "function") {
        var snap = SL.V18StudyRpgIslandSync.getSnapshot();
        if (snap && typeof snap === "object") return snap;
      }
    } catch (_) { void _; }
    var raw = safeParseJson(storageGet(INQUIRY_SYNC_KEY), {});
    return raw && typeof raw === "object" ? raw : {};
  }

  function loadGrowthHistData() {
    var raw = safeParseJson(storageGet(GROWTH_HIST_KEY), {});
    return raw && typeof raw === "object" ? raw : {};
  }

  /* ============================================================================
   * 柱1: 児童生徒向け「わたしの探究ポートフォリオ＆成長可視化」
   * ============================================================================ */
  function buildStudentJourneyModel(opts) {
    var options = opts || {};
    var records = Array.isArray(options.records) ? options.records : loadLocalPortfolioRecords();
    var sync = options.inquirySync || loadInquirySyncData();
    var growthHist = options.growthHist || loadGrowthHistData();
    var prefs = options.prefs || loadPrefs();

    var sorted = records.slice().sort(function (a, b) {
      return toNum(a.ts, 0) - toNum(b.ts, 0);
    });

    var levelCounts = { L1: 0, L2: 0, L3: 0, L4: 0 };
    var bySubject = {};
    var seeds = [];
    var seenSeeds = {};
    var bestLevelNum = 0;
    var scoreSum = 0;

    for (var i = 0; i < sorted.length; i++) {
      var r = sorted[i];
      var lv = normalizeLevel(r.level);
      levelCounts[lv] = (levelCounts[lv] || 0) + 1;
      if (r.levelNum > bestLevelNum) bestLevelNum = r.levelNum;
      scoreSum += toNum(r.score, 0);

      if (!bySubject[r.subject]) {
        bySubject[r.subject] = {
          subject: r.subject,
          count: 0,
          scoreSum: 0,
          firstScore: r.score,
          latestScore: r.score,
          bestScore: r.score,
          bestLevelNum: r.levelNum,
          bestLevel: lv,
          latestUnit: r.unit,
          latestDate: r.dateLabel,
          latestReflection: r.reflection
        };
      }
      var sb = bySubject[r.subject];
      sb.count++;
      sb.scoreSum += r.score;
      sb.latestScore = r.score;
      if (r.score > sb.bestScore) sb.bestScore = r.score;
      if (r.levelNum >= sb.bestLevelNum) {
        sb.bestLevelNum = r.levelNum;
        sb.bestLevel = lv;
      }
      sb.latestUnit = r.unit;
      sb.latestDate = r.dateLabel;
      if (r.reflection) sb.latestReflection = r.reflection;

      if (r.seed && !seenSeeds[r.seed]) {
        seenSeeds[r.seed] = true;
        seeds.push({
          seed: r.seed,
          subject: r.subject,
          unit: r.unit,
          dateLabel: r.dateLabel
        });
      }
    }

    // growthHist にある教科情報も補完統合
    var ghKeys = Object.keys(growthHist || {});
    for (var g = 0; g < ghKeys.length; g++) {
      var gk = ghKeys[g];
      var gv = growthHist[gk];
      if (!gv || typeof gv !== "object") continue;
      if (!bySubject[gk]) {
        var pts = toNum(gv.points || gv.score || gv.bestScore, 0);
        var glv = normalizeLevel(gv.level || (pts >= 85 ? "L4" : pts >= 70 ? "L3" : pts >= 50 ? "L2" : "L1"));
        bySubject[gk] = {
          subject: gk,
          count: Math.max(1, toNum(gv.count, 1)),
          scoreSum: pts,
          firstScore: pts,
          latestScore: pts,
          bestScore: pts,
          bestLevelNum: levelToNum(glv),
          bestLevel: glv,
          latestUnit: String(gv.unit || "これまでの学び"),
          latestDate: formatDateSlash(gv.ts || gv.updatedAt || ""),
          latestReflection: ""
        };
      } else {
        var ghPts = toNum(gv.points || gv.bestScore, 0);
        if (ghPts > bySubject[gk].bestScore) bySubject[gk].bestScore = ghPts;
      }
    }

    var subjects = Object.keys(bySubject).map(function (k) {
      var s = bySubject[k];
      return {
        subject: s.subject,
        count: s.count,
        avgScore: s.count ? Math.round(s.scoreSum / s.count) : 0,
        firstScore: s.firstScore,
        latestScore: s.latestScore,
        bestScore: s.bestScore,
        growthDelta: s.count >= 2 ? (s.latestScore - s.firstScore) : 0,
        bestLevel: s.bestLevel,
        bestLevelNum: s.bestLevelNum,
        latestUnit: s.latestUnit,
        latestDate: s.latestDate,
        latestReflection: s.latestReflection
      };
    }).sort(function (a, b) {
      return b.avgScore - a.avgScore || b.count - a.count;
    });

    // 探究連動（称号・デコ・バフ）抽出
    var titles = [];
    var decos = [];
    var claimedCount = 0;
    var buffPct = 0;
    if (sync && typeof sync === "object") {
      if (Array.isArray(sync.titles)) titles = sync.titles.slice();
      else if (sync.unlockedTitles && Array.isArray(sync.unlockedTitles)) titles = sync.unlockedTitles.slice();
      if (Array.isArray(sync.decos)) decos = sync.decos.slice();
      else if (sync.unlockedDecos && Array.isArray(sync.unlockedDecos)) decos = sync.unlockedDecos.slice();
      if (sync.claimed && typeof sync.claimed === "object") {
        claimedCount = Object.keys(sync.claimed).filter(function (k) { return !!sync.claimed[k]; }).length;
      } else if (typeof sync.claimedCount === "number") {
        claimedCount = sync.claimedCount;
      }
      buffPct = toNum(sync.buffPct || sync.synergyBonusPct || (claimedCount * 1.5), 0);
    }

    // 探究の歩みタイムライン（最新順最大12件＋マイルストーン付与）
    var timeline = [];
    var seenSubjects = {};
    var reachedL3 = false;
    var reachedL4 = false;
    for (var j = 0; j < sorted.length; j++) {
      var rec = sorted[j];
      var badges = [];
      if (j === 0) badges.push("はじめの一歩");
      if (!seenSubjects[rec.subject]) {
        seenSubjects[rec.subject] = true;
        if (Object.keys(seenSubjects).length >= 3) {
          badges.push(Object.keys(seenSubjects).length + "教科めの挑戦");
        }
      }
      if (!reachedL3 && rec.level === "L3") {
        reachedL3 = true;
        badges.push("はじめてのL3到達");
      }
      if (!reachedL4 && rec.level === "L4") {
        reachedL4 = true;
        badges.push("はじめてのL4到達");
      }
      timeline.push({
        dateLabel: rec.dateLabel,
        subject: rec.subject,
        unit: rec.unit,
        level: rec.level,
        score: rec.score,
        reflection: rec.reflection,
        seed: rec.seed,
        badges: badges
      });
    }
    timeline.reverse();

    var totalRecords = sorted.length;
    var avgScore = totalRecords ? Math.round(scoreSum / totalRecords) : 0;
    var l3PlusCount = levelCounts.L3 + levelCounts.L4;
    var l3PlusRate = totalRecords ? Math.round((l3PlusCount / totalRecords) * 100) : 0;
    var overallGrowthDelta = totalRecords >= 2 ? (sorted[totalRecords - 1].score - sorted[0].score) : 0;
    var bestLevel = bestLevelNum >= 4 ? "L4" : bestLevelNum === 3 ? "L3" : bestLevelNum === 2 ? "L2" : (totalRecords ? "L1" : "-");

    return {
      totalRecords: totalRecords,
      subjectCount: subjects.length,
      avgScore: avgScore,
      bestLevel: bestLevel,
      l3PlusRate: l3PlusRate,
      overallGrowthDelta: overallGrowthDelta,
      levelCounts: levelCounts,
      subjects: subjects,
      seeds: seeds.slice(0, 12),
      timeline: timeline.slice(0, 14),
      sync: {
        claimedCount: claimedCount,
        titles: titles,
        decos: decos,
        equippedTitle: String((sync && sync.equippedTitle) || ""),
        buffPct: Math.min(12, Math.round(buffPct * 10) / 10)
      },
      prefs: prefs
    };
  }

  function buildSubjectSvgChart(subjects, isPrint) {
    if (!subjects || !subjects.length) {
      return '<div style="font-size:12px;opacity:.75;padding:8px 0;">まだ教科別の記録がありません。家庭学習で振り返りを記録するとグラフが表示されます。</div>';
    }
    var rows = subjects.slice(0, 8);
    var rowH = 30;
    var padTop = 10;
    var width = 560;
    var labelW = 110;
    var barMaxW = 310;
    var height = padTop + rows.length * rowH + 12;
    var textCol = isPrint ? "#0f172a" : "#e2e8f0";
    var subCol = isPrint ? "#475569" : "#94a3b8";
    var trackCol = isPrint ? "#e2e8f0" : "rgba(148,163,184,0.22)";

    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '" style="width:100%;max-width:560px;height:auto;display:block;" role="img" aria-label="教科別成長グラフ">'
    ];
    for (var i = 0; i < rows.length; i++) {
      var s = rows[i];
      var y = padTop + i * rowH;
      var w = Math.max(6, Math.round((Math.min(100, s.avgScore) / 100) * barMaxW));
      var lvMeta = LEVEL_META[normalizeLevel(s.bestLevel)] || LEVEL_META.L1;
      var deltaStr = s.growthDelta > 0 ? (" (+" + s.growthDelta + ")") : (s.growthDelta < 0 ? (" (" + s.growthDelta + ")") : "");
      parts.push(
        '<text x="4" y="' + (y + 17) + '" fill="' + textCol + '" font-size="12" font-weight="700">' + esc(s.subject.slice(0, 8)) + '</text>' +
        '<rect x="' + labelW + '" y="' + (y + 5) + '" width="' + barMaxW + '" height="16" rx="8" fill="' + trackCol + '"/>' +
        '<rect x="' + labelW + '" y="' + (y + 5) + '" width="' + w + '" height="16" rx="8" fill="' + lvMeta.color + '"/>' +
        '<text x="' + (labelW + barMaxW + 10) + '" y="' + (y + 17) + '" fill="' + textCol + '" font-size="11.5" font-weight="700">' +
          esc(s.avgScore + "点 " + s.bestLevel + deltaStr) +
        '</text>' +
        '<text x="' + (labelW + barMaxW + 122) + '" y="' + (y + 17) + '" fill="' + subCol + '" font-size="10">' +
          esc(s.count + "回") +
        '</text>'
      );
    }
    parts.push("</svg>");
    return parts.join("");
  }

  function rubyText(kanji, kana, useFurigana) {
    if (!useFurigana) return esc(kanji);
    return "<ruby>" + esc(kanji) + "<rt>" + esc(kana) + "</rt></ruby>";
  }

  function buildStudentJourneyPrintHtml(model, opts) {
    var m = model || buildStudentJourneyModel();
    var useFuri = opts && typeof opts.furigana === "boolean" ? opts.furigana : !!(m.prefs && m.prefs.furigana);
    var today = formatDateSlash(Date.now());
    var chartSvg = buildSubjectSvgChart(m.subjects, true);

    var lvBadges = LEVEL_LIST.map(function (lv) {
      var cnt = (m.levelCounts && m.levelCounts[lv]) || 0;
      return '<span style="display:inline-block;padding:3px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:700;margin-right:6px;">' +
        esc(LEVEL_META[lv].label) + ': ' + cnt + '回</span>';
    }).join("");

    var timelineRows = m.timeline.slice(0, 8).map(function (t) {
      var bHtml = t.badges && t.badges.length
        ? ' <span style="display:inline-block;padding:1px 6px;border-radius:4px;background:#fef3c7;color:#92400e;font-size:10px;font-weight:700;">' + esc(t.badges.join(" / ")) + '</span>'
        : "";
      return '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;margin-bottom:6px;break-inside:avoid;">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;color:#0f172a;">' +
          '<span>' + esc(t.dateLabel) + '｜' + esc(t.subject) + '「' + esc(t.unit) + '」' + bHtml + '</span>' +
          '<span>' + esc(t.level) + ' / ' + esc(t.score) + '点</span>' +
        '</div>' +
        (t.reflection ? '<div style="font-size:11.5px;color:#334155;margin-top:3px;line-height:1.45;">' + esc(t.reflection.slice(0, 180)) + '</div>' : "") +
        (t.seed ? '<div style="font-size:10.5px;color:#0369a1;margin-top:2px;">問いの種: ' + esc(t.seed.slice(0, 120)) + '</div>' : "") +
      '</div>';
    }).join("") || '<p style="font-size:12px;color:#64748b;">まだ振り返り記録がありません。</p>';

    var seedChips = m.seeds.slice(0, 6).map(function (s) {
      return '<li style="margin-bottom:3px;"><strong>' + esc(s.subject) + '</strong>: ' + esc(s.seed) + '</li>';
    }).join("") || '<li>まだ登録された問いの種はありません。</li>';

    var titleList = m.sync.titles.length
      ? m.sync.titles.map(function (t) {
          return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#e0f2fe;color:#0c4a6e;font-size:11px;margin:2px 4px 2px 0;">' + esc(t) + '</span>';
        }).join("")
      : '<span style="font-size:11px;color:#64748b;">これからの探究で称号を集めよう！</span>';

    var nextGoal = (m.prefs && m.prefs.nextGoal) ? esc(m.prefs.nextGoal) : "（つぎに挑戦したいことや、気になっている問いをここに書こう）";

    return (
      '<div class="v18-p44-sheet">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0284c7;padding-bottom:6px;margin-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:11px;color:#0369a1;font-weight:700;">星渡りの系譜 DX｜探究学習ポートフォリオ</div>' +
            '<h1 style="margin:2px 0 0;font-size:19px;color:#0f172a;">わたしの' + rubyText("探究", "たんきゅう", useFuri) + 'の' + rubyText("歩", "あゆ", useFuri) + 'みシート</h1>' +
          '</div>' +
          '<div style="text-align:right;font-size:11px;color:#334155;">出力日: ' + esc(today) + '<br>学年・名前: ＿＿＿＿＿＿＿＿＿＿</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:10px;">' +
          '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;background:#f8fafc;"><div style="font-size:10px;color:#475569;">ふり返り' + rubyText("回数", "かいすう", useFuri) + '</div><div style="font-size:17px;font-weight:900;color:#0f172a;">' + m.totalRecords + '回</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;background:#f8fafc;"><div style="font-size:10px;color:#475569;">' + rubyText("最高到達", "さいこうとうたつ", useFuri) + '</div><div style="font-size:17px;font-weight:900;color:#b45309;">' + esc(m.bestLevel) + '</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;background:#f8fafc;"><div style="font-size:10px;color:#475569;">' + rubyText("平均点", "へいきんてん", useFuri) + '</div><div style="font-size:17px;font-weight:900;color:#0369a1;">' + m.avgScore + '点</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;background:#f8fafc;"><div style="font-size:10px;color:#475569;">' + rubyText("成長幅", "せいちょうはば", useFuri) + '</div><div style="font-size:17px;font-weight:900;color:#047857;">' + (m.overallGrowthDelta >= 0 ? "+" : "") + m.overallGrowthDelta + '点</div></div>' +
        '</div>' +
        '<div style="margin-bottom:10px;">' + lvBadges + '</div>' +
        '<div style="border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;margin-bottom:10px;break-inside:avoid;">' +
          '<div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-bottom:4px;">1. ' + rubyText("教科別", "きょうかべつ", useFuri) + 'の' + rubyText("成長", "せいちょう", useFuri) + 'グラフ</div>' +
          chartSvg +
        '</div>' +
        '<div style="border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;margin-bottom:10px;">' +
          '<div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-bottom:5px;">2. さいきんの' + rubyText("探究", "たんきゅう", useFuri) + 'のきろく</div>' +
          timelineRows +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;break-inside:avoid;">' +
          '<div style="border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;">' +
            '<div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">3. 集めた「' + rubyText("問", "と", useFuri) + 'いの' + rubyText("種", "たね", useFuri) + '」</div>' +
            '<ul style="margin:0;padding-left:16px;font-size:11px;color:#334155;line-height:1.45;">' + seedChips + '</ul>' +
          '</div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;">' +
            '<div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">4. 獲得した' + rubyText("称号", "しょうごう", useFuri) + '・連動きろく</div>' +
            '<div style="margin-bottom:4px;">' + titleList + '</div>' +
            '<div style="font-size:10.5px;color:#475569;">探究ミッション達成: ' + m.sync.claimedCount + '件 / 記念デコ: ' + m.sync.decos.length + '個</div>' +
          '</div>' +
        '</div>' +
        '<div style="border:1.5px dashed #0284c7;border-radius:9px;padding:8px 10px;background:#f0f9ff;break-inside:avoid;">' +
          '<div style="font-size:12px;font-weight:800;color:#0369a1;margin-bottom:3px;">5. わたしの「つぎの一歩」' + rubyText("目標", "もくひょう", useFuri) + 'メモ</div>' +
          '<div style="font-size:12px;color:#0f172a;min-height:28px;line-height:1.5;">' + nextGoal + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ============================================================================
   * 柱2: 認証済み教員「複数人データ一括集約＆学級分析」
   * ============================================================================ */
  var classState = {
    files: [], // { name, type, count, records }
    includeLocal: false,
    anonymize: false,
    subjectFilter: "ALL",
    minUnitCount: 1
  };

  function parseCsvText(text) {
    var clean = String(text || "").replace(/^\uFEFF/, "");
    var rows = [];
    var row = [];
    var cell = "";
    var inQuote = false;

    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      if (inQuote) {
        if (ch === '"') {
          if (clean[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuote = false;
          }
        } else {
          cell += ch;
        }
      } else {
        if (ch === '"') {
          inQuote = true;
        } else if (ch === ",") {
          row.push(cell);
          cell = "";
        } else if (ch === "\r") {
          if (clean[i + 1] === "\n") i++;
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
        } else if (ch === "\n") {
          row.push(cell);
          rows.push(row);
          row = [];
          cell = "";
        } else {
          cell += ch;
        }
      }
    }
    if (cell.length > 0 || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c || "").trim() !== ""; });
    });
  }

  function findHeaderIndex(headers, patterns) {
    for (var i = 0; i < headers.length; i++) {
      var h = String(headers[i] || "").trim().toLowerCase();
      for (var p = 0; p < patterns.length; p++) {
        if (h === patterns[p] || h.indexOf(patterns[p]) >= 0) return i;
      }
    }
    return -1;
  }

  function parseImportFileText(filename, text) {
    var fname = String(filename || "import_file");
    var baseLabel = fname.replace(/\.[^.]+$/, "").slice(0, 28) || "児童生徒";
    var trimmed = String(text || "").replace(/^\uFEFF/, "").trim();
    var records = [];
    var kind = "unknown";

    if (!trimmed) return { name: fname, kind: "empty", records: [] };

    if (trimmed[0] === "{" || trimmed[0] === "[") {
      var parsed = safeParseJson(trimmed, null);
      if (parsed) {
        if (Array.isArray(parsed)) {
          kind = "portfolio-json";
          for (var i = 0; i < parsed.length; i++) {
            var r1 = normalizeRecord(parsed[i], baseLabel, fname);
            if (r1) records.push(r1);
          }
        } else if (typeof parsed === "object") {
          var metaLabel = (parsed.meta && (parsed.meta.studentName || parsed.meta.label || parsed.meta.source)) || baseLabel;
          // 一括セーブ移行JSON形式 (v18_full_save_transfer)
          if (parsed.localStorage && typeof parsed.localStorage === "object") {
            kind = "save-transfer-json";
            var pfRaw = parsed.localStorage[PORTFOLIO_KEY];
            var pfArr = typeof pfRaw === "string" ? safeParseJson(pfRaw, []) : (Array.isArray(pfRaw) ? pfRaw : []);
            if (Array.isArray(pfArr)) {
              for (var j = 0; j < pfArr.length; j++) {
                var r2 = normalizeRecord(pfArr[j], metaLabel, fname);
                if (r2) records.push(r2);
              }
            }
          } else if (Array.isArray(parsed.records) || Array.isArray(parsed.portfolio)) {
            kind = "wrapped-json";
            var list = Array.isArray(parsed.records) ? parsed.records : parsed.portfolio;
            for (var k = 0; k < list.length; k++) {
              var r3 = normalizeRecord(list[k], metaLabel, fname);
              if (r3) records.push(r3);
            }
          }
        }
        return { name: fname, kind: kind, records: records };
      }
    }

    // CSV 形式として解析
    var table = parseCsvText(trimmed);
    if (table.length >= 2) {
      kind = "csv";
      var hdr = table[0];
      var iStudent = findHeaderIndex(hdr, ["児童生徒", "児童", "生徒", "氏名", "名前", "student", "name"]);
      var iSubject = findHeaderIndex(hdr, ["教科", "subject"]);
      var iUnit = findHeaderIndex(hdr, ["単元", "unit", "topic"]);
      var iLevel = findHeaderIndex(hdr, ["最新到達", "到達度", "レベル", "level", "rank"]);
      var iScore = findHeaderIndex(hdr, ["最新点", "平均点", "点数", "スコア", "score", "point"]);
      var iDate = findHeaderIndex(hdr, ["日時", "日付", "最新日", "date", "time"]);
      var iRefl = findHeaderIndex(hdr, ["振り返り", "ふり返り", "本文", "メモ", "所見", "reflection", "text"]);
      var iSeed = findHeaderIndex(hdr, ["問いの種", "問い", "seed", "question"]);

      for (var rIdx = 1; rIdx < table.length; rIdx++) {
        var cols = table[rIdx];
        var subVal = iSubject >= 0 ? String(cols[iSubject] || "").trim() : "";
        var unitVal = iUnit >= 0 ? String(cols[iUnit] || "").trim() : "";
        var stuVal = iStudent >= 0 ? String(cols[iStudent] || "").trim() : baseLabel;
        var lvVal = iLevel >= 0 ? String(cols[iLevel] || "").trim() : "L1";
        var scVal = iScore >= 0 ? String(cols[iScore] || "").replace(/[^\d.-]/g, "") : "";
        var dtVal = iDate >= 0 ? String(cols[iDate] || "").trim() : "";
        var rfVal = iRefl >= 0 ? String(cols[iRefl] || "").trim() : "";
        var sdVal = iSeed >= 0 ? String(cols[iSeed] || "").trim() : "";
        if (!subVal && !unitVal && !rfVal) continue;
        var nr = normalizeRecord({
          student: stuVal || baseLabel,
          subject: subVal || "その他",
          unit: unitVal || "未分類単元",
          level: lvVal,
          score: scVal !== "" ? Number(scVal) : undefined,
          date: dtVal,
          reflection: rfVal,
          seed: sdVal
        }, baseLabel, fname);
        if (nr) records.push(nr);
      }
    }

    return { name: fname, kind: kind, records: records };
  }

  function ingestClassFileEntries(entries) {
    if (!isTeacherUnlocked()) {
      return { ok: false, error: "teacher_locked", addedFiles: 0, addedRecords: 0 };
    }
    var list = Array.isArray(entries) ? entries : [];
    var addedFiles = 0;
    var addedRecords = 0;
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item) continue;
      var parsed = parseImportFileText(item.name || ("file_" + (i + 1)), item.text || "");
      // 同名ファイルは上書き置換
      var existingIdx = -1;
      for (var j = 0; j < classState.files.length; j++) {
        if (classState.files[j].name === parsed.name) {
          existingIdx = j;
          break;
        }
      }
      if (existingIdx >= 0) {
        classState.files[existingIdx] = parsed;
      } else {
        classState.files.push(parsed);
      }
      addedFiles++;
      addedRecords += parsed.records.length;
    }
    return {
      ok: true,
      addedFiles: addedFiles,
      addedRecords: addedRecords,
      totalFiles: classState.files.length
    };
  }

  function clearClassData() {
    classState.files = [];
    classState.includeLocal = false;
  }

  function getCombinedClassRecords() {
    var out = [];
    var seen = {};
    function pushDedup(arr) {
      for (var i = 0; i < arr.length; i++) {
        var r = arr[i];
        var fp = recordFingerprint(r);
        if (seen[fp]) continue;
        seen[fp] = true;
        out.push(r);
      }
    }
    for (var f = 0; f < classState.files.length; f++) {
      pushDedup(classState.files[f].records || []);
    }
    if (classState.includeLocal) {
      pushDedup(loadLocalPortfolioRecords());
    }
    return out;
  }

  function analyzeClassDataset(records, opts) {
    var options = opts || {};
    var subjectFilter = options.subjectFilter || "ALL";
    var anonymize = !!options.anonymize;
    var minUnitCount = Math.max(1, toNum(options.minUnitCount, 1));

    var allSubjectsMap = {};
    for (var a = 0; a < records.length; a++) {
      allSubjectsMap[records[a].subject] = true;
    }
    var availableSubjects = Object.keys(allSubjectsMap).sort();

    var filtered = subjectFilter === "ALL"
      ? records.slice()
      : records.filter(function (r) { return r.subject === subjectFilter; });

    filtered.sort(function (x, y) { return toNum(x.ts, 0) - toNum(y.ts, 0); });

    // 安定した匿名ID割当
    var stuKeysOrder = [];
    var stuKeySeen = {};
    for (var k = 0; k < filtered.length; k++) {
      var rawKey = String(filtered[k].student || "未記名").trim() || "未記名";
      if (!stuKeySeen[rawKey]) {
        stuKeySeen[rawKey] = true;
        stuKeysOrder.push(rawKey);
      }
    }
    stuKeysOrder.sort();
    var anonMap = {};
    for (var m = 0; m < stuKeysOrder.length; m++) {
      anonMap[stuKeysOrder[m]] = "児童生徒-" + String(m + 1).padStart(2, "0");
    }

    var levelCounts = { L1: 0, L2: 0, L3: 0, L4: 0 };
    var scoreSum = 0;
    var bySubject = {};
    var byUnit = {};
    var byStudent = {};

    for (var i = 0; i < filtered.length; i++) {
      var r = filtered[i];
      var lv = normalizeLevel(r.level);
      levelCounts[lv]++;
      scoreSum += r.score;

      var sKey = String(r.student || "未記名").trim() || "未記名";
      if (!byStudent[sKey]) {
        byStudent[sKey] = {
          rawKey: sKey,
          displayName: anonymize ? anonMap[sKey] : sKey,
          recordCount: 0,
          scoreSum: 0,
          firstScore: r.score,
          latestScore: r.score,
          bestLevelNum: r.levelNum,
          bestLevel: lv,
          latestLevel: lv,
          latestUnit: r.unit,
          latestDate: r.dateLabel,
          subjects: {}
        };
      }
      var st = byStudent[sKey];
      st.recordCount++;
      st.scoreSum += r.score;
      st.latestScore = r.score;
      st.latestLevel = lv;
      st.latestUnit = r.unit;
      st.latestDate = r.dateLabel;
      st.subjects[r.subject] = true;
      if (r.levelNum > st.bestLevelNum) {
        st.bestLevelNum = r.levelNum;
        st.bestLevel = lv;
      }

      if (!bySubject[r.subject]) {
        bySubject[r.subject] = {
          subject: r.subject,
          recordCount: 0,
          scoreSum: 0,
          students: {},
          levelCounts: { L1: 0, L2: 0, L3: 0, L4: 0 }
        };
      }
      var sb = bySubject[r.subject];
      sb.recordCount++;
      sb.scoreSum += r.score;
      sb.students[sKey] = true;
      sb.levelCounts[lv]++;

      var uKey = r.subject + "::" + r.unit;
      if (!byUnit[uKey]) {
        byUnit[uKey] = {
          subject: r.subject,
          unit: r.unit,
          recordCount: 0,
          scoreSum: 0,
          students: {},
          levelCounts: { L1: 0, L2: 0, L3: 0, L4: 0 }
        };
      }
      var ub = byUnit[uKey];
      ub.recordCount++;
      ub.scoreSum += r.score;
      ub.students[sKey] = true;
      ub.levelCounts[lv]++;
    }

    var students = Object.keys(byStudent).map(function (k) {
      var st = byStudent[k];
      return {
        key: anonymize ? anonMap[k] : k,
        displayName: st.displayName,
        recordCount: st.recordCount,
        subjectCount: Object.keys(st.subjects).length,
        avgScore: st.recordCount ? Math.round(st.scoreSum / st.recordCount) : 0,
        growthDelta: st.recordCount >= 2 ? (st.latestScore - st.firstScore) : 0,
        bestLevel: st.bestLevel,
        latestLevel: st.latestLevel,
        latestUnit: st.latestUnit,
        latestDate: st.latestDate
      };
    }).sort(function (a, b) {
      return b.avgScore - a.avgScore || b.recordCount - a.recordCount;
    });

    var subjects = Object.keys(bySubject).map(function (k) {
      var sb = bySubject[k];
      var l3p = sb.levelCounts.L3 + sb.levelCounts.L4;
      return {
        subject: sb.subject,
        studentCount: Object.keys(sb.students).length,
        recordCount: sb.recordCount,
        avgScore: sb.recordCount ? Math.round(sb.scoreSum / sb.recordCount) : 0,
        l3PlusRate: sb.recordCount ? Math.round((l3p / sb.recordCount) * 100) : 0,
        l4Rate: sb.recordCount ? Math.round((sb.levelCounts.L4 / sb.recordCount) * 100) : 0,
        levelCounts: sb.levelCounts
      };
    }).sort(function (a, b) {
      return b.recordCount - a.recordCount || b.avgScore - a.avgScore;
    });

    var units = Object.keys(byUnit).map(function (k) {
      var ub = byUnit[k];
      var l3p = ub.levelCounts.L3 + ub.levelCounts.L4;
      var l12 = ub.levelCounts.L1 + ub.levelCounts.L2;
      return {
        subject: ub.subject,
        unit: ub.unit,
        studentCount: Object.keys(ub.students).length,
        recordCount: ub.recordCount,
        avgScore: ub.recordCount ? Math.round(ub.scoreSum / ub.recordCount) : 0,
        l3PlusRate: ub.recordCount ? Math.round((l3p / ub.recordCount) * 100) : 0,
        l1l2Count: l12,
        levelCounts: ub.levelCounts
      };
    }).filter(function (u) {
      return u.recordCount >= minUnitCount;
    });

    var weakUnits = units.slice().sort(function (a, b) {
      return a.l3PlusRate - b.l3PlusRate || a.avgScore - b.avgScore || b.l1l2Count - a.l1l2Count;
    });

    var growthStudents = students.filter(function (s) { return s.recordCount >= 2; });
    var avgGrowthDelta = growthStudents.length
      ? Math.round(growthStudents.reduce(function (acc, s) { return acc + s.growthDelta; }, 0) / growthStudents.length)
      : 0;

    var totalRecords = filtered.length;
    var l3PlusRate = totalRecords ? Math.round(((levelCounts.L3 + levelCounts.L4) / totalRecords) * 100) : 0;
    var l4Rate = totalRecords ? Math.round((levelCounts.L4 / totalRecords) * 100) : 0;

    return {
      anonymize: anonymize,
      subjectFilter: subjectFilter,
      availableSubjects: availableSubjects,
      totalStudents: students.length,
      totalRecords: totalRecords,
      avgScore: totalRecords ? Math.round(scoreSum / totalRecords) : 0,
      l3PlusRate: l3PlusRate,
      l4Rate: l4Rate,
      avgGrowthDelta: avgGrowthDelta,
      levelCounts: levelCounts,
      subjects: subjects,
      units: units,
      weakUnits: weakUnits.slice(0, 12),
      students: students
    };
  }

  function buildClassSummaryCsv(analysis) {
    var headers = ["児童生徒", "記録数", "教科数", "平均点", "成長幅", "最高到達", "最新到達", "最新単元", "最新日"];
    var rows = (analysis.students || []).map(function (s) {
      return [
        s.displayName,
        s.recordCount,
        s.subjectCount,
        s.avgScore,
        s.growthDelta,
        s.bestLevel,
        s.latestLevel,
        s.latestUnit,
        s.latestDate
      ];
    });
    return buildBomCsv(headers, rows);
  }

  function buildClassUnitCsv(analysis) {
    var headers = ["教科", "単元", "人数", "記録数", "平均点", "L3以上率(%)", "L1件数", "L2件数", "L3件数", "L4件数", "支援優先度"];
    var rows = (analysis.weakUnits || []).map(function (u) {
      var priority = u.l3PlusRate < 40 || u.avgScore < 60 ? "高（要手立て）" : (u.l3PlusRate < 70 ? "中（定着確認）" : "低（良好）");
      return [
        u.subject,
        u.unit,
        u.studentCount,
        u.recordCount,
        u.avgScore,
        u.l3PlusRate,
        u.levelCounts.L1,
        u.levelCounts.L2,
        u.levelCounts.L3,
        u.levelCounts.L4,
        priority
      ];
    });
    return buildBomCsv(headers, rows);
  }

  function buildClassSummaryPrintHtml(analysis) {
    var an = analysis || analyzeClassDataset(getCombinedClassRecords(), {
      subjectFilter: classState.subjectFilter,
      anonymize: classState.anonymize
    });
    var today = formatDateSlash(Date.now());
    var subRows = (an.subjects || []).map(function (s) {
      return '<tr>' +
        '<td>' + esc(s.subject) + '</td>' +
        '<td style="text-align:right;">' + s.studentCount + '名</td>' +
        '<td style="text-align:right;">' + s.recordCount + '件</td>' +
        '<td style="text-align:right;">' + s.avgScore + '点</td>' +
        '<td style="text-align:right;">' + s.l3PlusRate + '%</td>' +
        '<td style="text-align:right;">' + s.levelCounts.L1 + '/' + s.levelCounts.L2 + '/' + s.levelCounts.L3 + '/' + s.levelCounts.L4 + '</td>' +
      '</tr>';
    }).join("") || '<tr><td colspan="6">データなし</td></tr>';

    var weakRows = (an.weakUnits || []).slice(0, 10).map(function (u) {
      var bg = u.l3PlusRate < 40 ? "#fee2e2" : (u.l3PlusRate < 70 ? "#fef3c7" : "#dcfce7");
      return '<tr style="background:' + bg + ';">' +
        '<td>' + esc(u.subject) + '</td>' +
        '<td>' + esc(u.unit) + '</td>' +
        '<td style="text-align:right;">' + u.studentCount + '名 / ' + u.recordCount + '件</td>' +
        '<td style="text-align:right;">' + u.avgScore + '点</td>' +
        '<td style="text-align:right;font-weight:700;">' + u.l3PlusRate + '%</td>' +
        '<td style="text-align:right;">L1-L2: ' + u.l1l2Count + '件</td>' +
      '</tr>';
    }).join("") || '<tr><td colspan="6">対象単元なし</td></tr>';

    var stuRows = (an.students || []).slice(0, 40).map(function (s) {
      return '<tr>' +
        '<td>' + esc(s.displayName) + '</td>' +
        '<td style="text-align:right;">' + s.recordCount + '</td>' +
        '<td style="text-align:right;">' + s.avgScore + '点</td>' +
        '<td style="text-align:right;">' + (s.growthDelta >= 0 ? "+" : "") + s.growthDelta + '</td>' +
        '<td style="text-align:center;">' + esc(s.bestLevel) + '</td>' +
        '<td>' + esc(s.latestUnit) + '</td>' +
      '</tr>';
    }).join("") || '<tr><td colspan="6">データなし</td></tr>';

    return (
      '<div class="v18-p44-sheet">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0f172a;padding-bottom:6px;margin-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:11px;color:#475569;font-weight:700;">星渡りの系譜 DX｜教員用・学級探究分析サマリー' + (an.anonymize ? "（匿名表示モード）" : "") + '</div>' +
            '<h1 style="margin:2px 0 0;font-size:18px;color:#0f172a;">学級全体 探究到達＆つまずき単元分析レポート</h1>' +
          '</div>' +
          '<div style="text-align:right;font-size:11px;color:#334155;">出力日: ' + esc(today) + '<br>教科フィルタ: ' + esc(an.subjectFilter === "ALL" ? "全教科" : an.subjectFilter) + '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:10px;">' +
          '<div style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;"><div style="font-size:10px;color:#64748b;">集約人数</div><div style="font-size:16px;font-weight:900;">' + an.totalStudents + '名</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;"><div style="font-size:10px;color:#64748b;">総記録数</div><div style="font-size:16px;font-weight:900;">' + an.totalRecords + '件</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;"><div style="font-size:10px;color:#64748b;">学級平均</div><div style="font-size:16px;font-weight:900;">' + an.avgScore + '点</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;"><div style="font-size:10px;color:#64748b;">L3以上率</div><div style="font-size:16px;font-weight:900;">' + an.l3PlusRate + '%</div></div>' +
          '<div style="border:1px solid #cbd5e1;border-radius:7px;padding:6px 8px;"><div style="font-size:10px;color:#64748b;">平均成長幅</div><div style="font-size:16px;font-weight:900;">' + (an.avgGrowthDelta >= 0 ? "+" : "") + an.avgGrowthDelta + '点</div></div>' +
        '</div>' +
        '<div style="margin-bottom:10px;break-inside:avoid;">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">1. 教科別到達サマリー</div>' +
          '<table class="v18-p44-print-tbl"><thead><tr><th>教科</th><th>人数</th><th>記録</th><th>平均点</th><th>L3以上率</th><th>L1/L2/L3/L4</th></tr></thead><tbody>' + subRows + '</tbody></table>' +
        '</div>' +
        '<div style="margin-bottom:10px;break-inside:avoid;">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">2. つまずき傾向・重点指導単元ヒートマップ（L3以上率の低い順）</div>' +
          '<table class="v18-p44-print-tbl"><thead><tr><th>教科</th><th>単元</th><th>規模</th><th>平均点</th><th>L3以上率</th><th>L1-L2数</th></tr></thead><tbody>' + weakRows + '</tbody></table>' +
        '</div>' +
        '<div style="break-inside:avoid;">' +
          '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">3. 児童生徒別 到達・成長一覧</div>' +
          '<table class="v18-p44-print-tbl"><thead><tr><th>児童生徒</th><th>記録数</th><th>平均点</th><th>成長幅</th><th>最高</th><th>最新単元</th></tr></thead><tbody>' + stuRows + '</tbody></table>' +
        '</div>' +
      '</div>'
    );
  }

  /* ============================================================================
   * 柱3: 実機向けパフォーマンス診断・省電力モード・タッチ操作最適化
   * ============================================================================ */
  var perfState = {
    fpsEstimate: 60,
    rafId: 0,
    frameCount: 0,
    sampleStartMs: 0,
    hiddenPauseCount: 0,
    autoEcoDetected: false,
    paused: false
  };

  function detectDeviceCapabilities() {
    var nav = typeof navigator !== "undefined" ? navigator : {};
    var mem = toNum(nav.deviceMemory, 0);
    var cores = toNum(nav.hardwareConcurrency, 0);
    var reducedMotion = false;
    var coarsePointer = false;
    try {
      if (typeof W.matchMedia === "function") {
        reducedMotion = !!W.matchMedia("(prefers-reduced-motion: reduce)").matches;
        coarsePointer = !!W.matchMedia("(pointer: coarse)").matches;
      }
    } catch (_) { void _; }
    return {
      deviceMemoryGB: mem,
      hardwareConcurrency: cores,
      reducedMotion: reducedMotion,
      coarsePointer: coarsePointer
    };
  }

  function estimateLocalStorageBytes() {
    var totalBytes = 0;
    var keyCount = 0;
    try {
      if (typeof localStorage !== "undefined") {
        keyCount = localStorage.length || 0;
        for (var i = 0; i < keyCount; i++) {
          var k = localStorage.key(i);
          if (k == null) continue;
          var v = localStorage.getItem(k) || "";
          totalBytes += (k.length + v.length) * 2;
        }
      }
    } catch (_) { void _; }
    var quotaBytes = 5 * 1024 * 1024; // ブラウザ標準目安 5MB
    return {
      keyCount: keyCount,
      bytes: totalBytes,
      quotaPct: Math.min(100, Math.round((totalBytes / quotaBytes) * 1000) / 10)
    };
  }

  function isEcoModeActive() {
    var prefs = loadPrefs();
    if (prefs.perfMode === "eco") return true;
    if (prefs.perfMode === "standard") return false;
    var cap = detectDeviceCapabilities();
    if (cap.reducedMotion) return true;
    if (cap.deviceMemoryGB > 0 && cap.deviceMemoryGB <= 2) return true;
    if (cap.hardwareConcurrency > 0 && cap.hardwareConcurrency <= 2) return true;
    return !!perfState.autoEcoDetected;
  }

  function applyEcoModeClass() {
    var active = isEcoModeActive();
    try {
      if (typeof document !== "undefined" && document.body && document.body.classList) {
        if (active) document.body.classList.add("sl-v18-eco-mode");
        else document.body.classList.remove("sl-v18-eco-mode");
      }
    } catch (_) { void _; }
    return active;
  }

  function setPerfMode(mode) {
    var m = (mode === "eco" || mode === "standard") ? mode : "auto";
    savePrefs({ perfMode: m });
    var eco = applyEcoModeClass();
    return { perfMode: m, ecoMode: eco };
  }

  function getPerfProfile() {
    var eco = isEcoModeActive();
    var dpr = (typeof W.devicePixelRatio === "number" && W.devicePixelRatio > 0) ? W.devicePixelRatio : 1;
    return {
      perfMode: loadPrefs().perfMode,
      ecoMode: eco,
      maxDpr: eco ? 1 : Math.min(2, dpr),
      particleScale: eco ? 0.35 : 1,
      targetFps: eco ? 30 : 60,
      shadowsEnabled: !eco
    };
  }

  function startFpsSampler() {
    if (typeof W.requestAnimationFrame !== "function" || perfState.rafId) return;
    if (typeof document !== "undefined" && document.hidden) return;
    perfState.paused = false;
    perfState.frameCount = 0;
    perfState.sampleStartMs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();

    function step(ts) {
      perfState.rafId = 0;
      if (perfState.paused || (typeof document !== "undefined" && document.hidden)) return;
      perfState.frameCount++;
      var now = typeof ts === "number" ? ts : Date.now();
      var elapsed = now - perfState.sampleStartMs;
      if (elapsed >= 1200) {
        var fps = Math.round((perfState.frameCount * 1000) / Math.max(1, elapsed));
        perfState.fpsEstimate = Math.max(1, Math.min(120, fps));
        if (perfState.fpsEstimate < 26) {
          perfState.autoEcoDetected = true;
          applyEcoModeClass();
        }
        // 低負荷のため一定間隔後に休止し、次回は必要時に再サンプリング
        return;
      }
      perfState.rafId = W.requestAnimationFrame(step);
    }
    perfState.rafId = W.requestAnimationFrame(step);
  }

  function stopFpsSampler() {
    perfState.paused = true;
    if (perfState.rafId && typeof W.cancelAnimationFrame === "function") {
      try { W.cancelAnimationFrame(perfState.rafId); } catch (_) { void _; }
    }
    perfState.rafId = 0;
  }

  function collectPhase44Diagnostics() {
    var st = estimateLocalStorageBytes();
    var cap = detectDeviceCapabilities();
    var canvasCount = 0;
    var visibleCanvasCount = 0;
    try {
      if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
        var canvases = document.querySelectorAll("canvas");
        canvasCount = canvases.length;
        for (var i = 0; i < canvases.length; i++) {
          var c = canvases[i];
          if (c && c.style && c.style.display !== "none" && !c.hidden) visibleCanvasCount++;
        }
      }
    } catch (_) { void _; }
    var prof = getPerfProfile();
    return {
      fpsEstimate: perfState.fpsEstimate,
      storageKeys: st.keyCount,
      storageUsageBytes: st.bytes,
      storageQuotaPct: st.quotaPct,
      canvasCount: canvasCount,
      visibleCanvasCount: visibleCanvasCount,
      perfMode: prof.perfMode,
      ecoMode: prof.ecoMode,
      maxDpr: prof.maxDpr,
      particleScale: prof.particleScale,
      deviceMemoryGB: cap.deviceMemoryGB,
      hardwareConcurrency: cap.hardwareConcurrency,
      coarsePointer: cap.coarsePointer,
      hiddenPauseCount: perfState.hiddenPauseCount
    };
  }

  function installPerfDiagnosticsExtension() {
    SL.V18PerfDiagnostics = SL.V18PerfDiagnostics || {};
    if (SL.V18PerfDiagnostics._p44Wrapped) return;
    var origCollect = typeof SL.V18PerfDiagnostics.collect === "function"
      ? SL.V18PerfDiagnostics.collect.bind(SL.V18PerfDiagnostics)
      : null;

    SL.V18PerfDiagnostics.collect = function () {
      var base = origCollect ? origCollect() : {
        bootMs: 0,
        domNodes: (typeof document !== "undefined" && document.querySelectorAll) ? document.querySelectorAll("*").length : 0,
        packs: { loaded: 0, total: 0 }
      };
      var p44 = collectPhase44Diagnostics();
      return Object.assign({}, base, {
        fpsEstimate: p44.fpsEstimate,
        storageKeys: p44.storageKeys,
        storageUsageBytes: p44.storageUsageBytes,
        storageQuotaPct: p44.storageQuotaPct,
        canvasCount: p44.canvasCount,
        visibleCanvasCount: p44.visibleCanvasCount,
        perfMode: p44.perfMode,
        ecoMode: p44.ecoMode,
        coarsePointer: p44.coarsePointer,
        phase44: p44
      });
    };
    SL.V18PerfDiagnostics._p44Wrapped = true;
  }

  /* ============================================================================
   * 印刷オーバーレイ ＆ パフォーマンスモーダル
   * ============================================================================ */
  function buildStandaloneHtmlDoc(title, innerHtml) {
    return (
      '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + esc(title) + '</title>' +
      '<style>' +
      'body{margin:0;padding:16px;font-family:"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif;background:#fff;color:#0f172a;}' +
      '.v18-p44-sheet{max-width:780px;margin:0 auto;}' +
      '.v18-p44-print-tbl{width:100%;border-collapse:collapse;font-size:11px;}' +
      '.v18-p44-print-tbl th,.v18-p44-print-tbl td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left;}' +
      '.v18-p44-print-tbl th{background:#f1f5f9;font-weight:800;}' +
      '@media print{@page{size:A4 portrait;margin:10mm;}body{padding:0;}}' +
      '</style></head><body>' +
      innerHtml +
      '</bo' + 'dy></ht' + 'ml>'
    );
  }

  function closePrintOverlay() {
    if (typeof document === "undefined") return false;
    var ov = document.getElementById(PRINT_OV_ID);
    if (!ov) return false;
    try { ov.remove(); } catch (_) { void _; }
    try {
      if (document.body && document.body.classList) {
        document.body.classList.remove("v18-p44-printing-mode");
      }
    } catch (_) { void _; }
    return true;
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
        else if (k === "placeholder") el.placeholder = attrs[k];
        else if (k === "checked") { el.checked = !!attrs[k]; if (attrs[k]) el.setAttribute("checked", ""); }
        else if (k === "disabled") { el.disabled = !!attrs[k]; if (attrs[k]) el.setAttribute("disabled", ""); }
        else if (k === "selected") { el.selected = !!attrs[k]; if (attrs[k]) el.setAttribute("selected", ""); }
        else if (k === "multiple") { el.multiple = !!attrs[k]; if (attrs[k]) el.setAttribute("multiple", ""); }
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

  function openPrintPreview(title, innerHtml, downloadName) {
    if (typeof document === "undefined" || !document.body) return false;
    closePrintOverlay();
    ensureStyles();
    var ov = document.createElement("div");
    ov.id = PRINT_OV_ID;
    ov.className = "v18-p44-print-ov";
    var bar = _el("div", "v18-p44-print-bar no-print");
    bar.appendChild(_el("div", "", "🖨️ " + String(title || ""), { style: "font-weight:800;font-size:13px;" }));
    var bRow = _el("div", "", null, { style: "display:flex;gap:8px;flex-wrap:wrap;" });
    bRow.appendChild(_el("button", "v18-p44-btn primary", "A4印刷する", { type: "button", "data-p44-do-print": "" }));
    bRow.appendChild(_el("button", "v18-p44-btn sec", "HTML保存", { type: "button", "data-p44-do-dl": "" }));
    bRow.appendChild(_el("button", "v18-p44-btn", "閉じる (Esc)", { type: "button", "data-p44-do-close": "" }));
    bar.appendChild(bRow);
    ov.appendChild(bar);
    var paper = _el("div", "v18-p44-print-paper");
    _appendSafeMarkup(paper, innerHtml);
    ov.appendChild(paper);

    document.body.appendChild(ov);
    if (document.body.classList) document.body.classList.add("v18-p44-printing-mode");

    var pBtn = ov.querySelector("[data-p44-do-print]");
    var dBtn = ov.querySelector("[data-p44-do-dl]");
    var cBtn = ov.querySelector("[data-p44-do-close]");
    if (pBtn) pBtn.addEventListener("click", createTapGuard(function () {
      if (typeof W.print === "function") W.print();
    }, 500));
    if (dBtn) dBtn.addEventListener("click", createTapGuard(function () {
      var fullHtml = buildStandaloneHtmlDoc(title, innerHtml);
      downloadTextFile(downloadName || ("star_lineage_" + formatDateYMD() + ".html"), fullHtml, "text/html;charset=utf-8");
    }, 500));
    if (cBtn) cBtn.addEventListener("click", closePrintOverlay);
    return true;
  }

  function closePerfModal() {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(PERF_MODAL_ID);
    if (!el) return false;
    try { el.remove(); } catch (_) { void _; }
    return true;
  }

  function openPerfModal() {
    if (typeof document === "undefined" || !document.body) return false;
    closePerfModal();
    ensureStyles();
    var diag = SL.V18PerfDiagnostics && SL.V18PerfDiagnostics.collect
      ? SL.V18PerfDiagnostics.collect()
      : collectPhase44Diagnostics();
    var kb = Math.round((toNum(diag.storageUsageBytes, 0) / 1024) * 10) / 10;
    var mode = diag.perfMode || "auto";

    var modal = document.createElement("div");
    modal.id = PERF_MODAL_ID;
    modal.className = "v18-p44-modal-backdrop";
    var mCard = _el("div", "v18-p44-modal-card");
    var mHead = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;" });
    mHead.appendChild(_el("div", "", "⚡ 端末パフォーマンス＆省電力設定", { style: "font-size:15px;font-weight:900;color:#f8fafc;" }));
    mHead.appendChild(_el("button", "v18-p44-btn", "✕", { type: "button", "data-p44-perf-close": "" }));
    mCard.appendChild(mHead);
    var mKpi = _el("div", "v18-p44-kpi-grid", null, { style: "margin-bottom:10px;" });
    [
      ["描画目安", String(diag.fpsEstimate) + " FPS"],
      ["保存容量", String(kb) + " KB (" + String(diag.storageQuotaPct) + "%)"],
      ["DOM / Canvas", String(diag.domNodes || 0) + " / " + String(diag.canvasCount || 0)],
      ["軽量描画", diag.ecoMode ? "ON (省電力)" : "OFF (標準)"]
    ].forEach(function (pair) {
      var k = _el("div", "v18-p44-kpi");
      k.appendChild(_el("div", "k", pair[0]));
      k.appendChild(_el("div", "v", pair[1]));
      mKpi.appendChild(k);
    });
    mCard.appendChild(mKpi);
    mCard.appendChild(_el("div", "", "学校端末やタブレットで動作が重いときは「軽量モード」を選ぶと、ぼかし演出や高負荷エフェクトを抑えて操作が軽くなります（学習データには一切影響しません）。", { style: "font-size:12px;color:#cbd5e1;margin-bottom:8px;" }));
    var mBtns = _el("div", "", null, { style: "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;" });
    [["auto", "自動判定"], ["eco", "🍃 軽量・省電力"], ["standard", "✨ 標準リッチ"]].forEach(function (pair) {
      mBtns.appendChild(_el("button", "v18-p44-btn" + (mode === pair[0] ? " primary" : ""), pair[1], { type: "button", "data-p44-mode": pair[0] }));
    });
    mCard.appendChild(mBtns);
    mCard.appendChild(_el("div", "", "", { id: "v18-p44-perf-msg", style: "font-size:12px;color:#7dd3fc;min-height:18px;" }));
    modal.appendChild(mCard);

    document.body.appendChild(modal);
    var closeBtn = modal.querySelector("[data-p44-perf-close]");
    if (closeBtn) closeBtn.addEventListener("click", closePerfModal);
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) closePerfModal();
    });
    var modeBtns = modal.querySelectorAll("[data-p44-mode]");
    for (var i = 0; i < modeBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var nextM = btn.getAttribute("data-p44-mode");
          var res = setPerfMode(nextM);
          openPerfModal();
          var msg = document.getElementById("v18-p44-perf-msg");
          if (msg) {
            msg.textContent = "描画設定を「" + (nextM === "eco" ? "軽量・省電力" : nextM === "standard" ? "標準リッチ" : "自動判定") + "」（省電力:" + (res.ecoMode ? "ON" : "OFF") + "）に切り替えました。";
          }
          renderStudentJourneyPanel();
        });
      })(modeBtns[i]);
    }
    return true;
  }

  /* ============================================================================
   * UI スタイル＆DOMマウント
   * ============================================================================ */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v18-p44-card{margin-top:12px;padding:12px 14px;border-radius:12px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.42);color:#e2e8f0;box-sizing:border-box;}",
      ".v18-p44-card.teacher{border-color:rgba(251,191,36,.48);}",
      ".v18-p44-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;}",
      ".v18-p44-title{font-size:14.5px;font-weight:900;color:#f8fafc;}",
      ".v18-p44-sub{font-size:11.5px;color:#94a3b8;}",
      ".v18-p44-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin-bottom:10px;}",
      ".v18-p44-kpi{background:rgba(30,41,59,.88);border:1px solid rgba(148,163,184,.28);border-radius:9px;padding:8px 10px;}",
      ".v18-p44-kpi .k{font-size:11px;color:#94a3b8;margin-bottom:2px;}",
      ".v18-p44-kpi .v{font-size:16px;font-weight:900;color:#f8fafc;}",
      ".v18-p44-btn{min-height:36px;padding:6px 12px;border-radius:9px;border:1px solid rgba(148,163,184,.45);background:#1e293b;color:#f8fafc;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;}",
      ".v18-p44-btn:hover{filter:brightness(1.1);}",
      ".v18-p44-btn:disabled{opacity:.45;cursor:not-allowed;}",
      ".v18-p44-btn.primary{background:linear-gradient(135deg,#0284c7,#38bdf8);color:#0f172a;border-color:#bae6fd;}",
      ".v18-p44-btn.gold{background:linear-gradient(135deg,#d97706,#fbbf24);color:#0f172a;border-color:#fde68a;}",
      ".v18-p44-btn.ok{background:linear-gradient(135deg,#059669,#34d399);color:#0f172a;border-color:#a7f3d0;}",
      ".v18-p44-btn.sec{background:#334155;color:#e2e8f0;}",
      ".v18-p44-box{background:rgba(2,6,23,.52);border:1px solid rgba(148,163,184,.24);border-radius:10px;padding:10px;margin-bottom:10px;}",
      ".v18-p44-timeline{display:flex;flex-direction:column;gap:6px;max-height:240px;overflow-y:auto;overscroll-behavior:contain;}",
      ".v18-p44-tl-item{background:rgba(30,41,59,.75);border:1px solid rgba(148,163,184,.22);border-radius:8px;padding:7px 9px;font-size:12px;}",
      ".v18-p44-badge{display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;margin-right:4px;}",
      ".v18-p44-drop{border:2px dashed rgba(251,191,36,.55);border-radius:10px;padding:12px;text-align:center;background:rgba(30,41,59,.55);margin-bottom:10px;transition:background .15s;}",
      ".v18-p44-drop.over{background:rgba(251,191,36,.16);}",
      ".v18-p44-tbl-wrap{overflow-x:auto;max-height:240px;overflow-y:auto;overscroll-behavior:contain;margin-bottom:8px;}",
      ".v18-p44-tbl{width:100%;border-collapse:collapse;font-size:11.5px;color:#e2e8f0;}",
      ".v18-p44-tbl th,.v18-p44-tbl td{border-bottom:1px solid rgba(148,163,184,.22);padding:5px 7px;text-align:left;white-space:nowrap;}",
      ".v18-p44-tbl th{background:rgba(15,23,42,.95);position:sticky;top:0;color:#94a3b8;}",
      ".v18-p44-goal-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;}",
      ".v18-p44-input{flex:1;min-width:200px;min-height:36px;padding:6px 10px;border-radius:8px;border:1px solid rgba(148,163,184,.4);background:#0f172a;color:#f8fafc;font-size:12.5px;}",
      ".v18-p44-print-ov{position:fixed;inset:0;z-index:99998;background:#e2e8f0;color:#0f172a;overflow:auto;overscroll-behavior:contain;padding:12px;box-sizing:border-box;}",
      ".v18-p44-print-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#0f172a;color:#f8fafc;padding:9px 12px;border-radius:10px;margin-bottom:12px;}",
      ".v18-p44-print-paper{max-width:790px;margin:0 auto;background:#fff;color:#0f172a;padding:18px 20px;border-radius:10px;box-shadow:0 6px 24px rgba(15,23,42,.18);}",
      ".v18-p44-print-tbl{width:100%;border-collapse:collapse;font-size:11px;color:#0f172a;}",
      ".v18-p44-print-tbl th,.v18-p44-print-tbl td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left;}",
      ".v18-p44-print-tbl th{background:#f1f5f9;font-weight:800;}",
      ".v18-p44-modal-backdrop{position:fixed;inset:0;z-index:99997;background:rgba(2,6,23,.72);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;}",
      ".v18-p44-modal-card{width:100%;max-width:520px;background:#0f172a;border:1px solid rgba(56,189,248,.5);border-radius:14px;padding:14px 16px;color:#e2e8f0;}",
      /* タブレット・タッチ端末での44px操作性最適化 */
      "@media (pointer:coarse){.v18-p44-btn,.v18-p44-input{min-height:44px;font-size:13px;}}",
      /* 省電力・軽量モード */
      "body.sl-v18-eco-mode *,body.sl-v18-eco-mode *::before,body.sl-v18-eco-mode *::after{backdrop-filter:none !important;-webkit-backdrop-filter:none !important;animation-duration:0.001ms !important;transition-duration:0.05s !important;}",
      "body.sl-v18-eco-mode .v18-p44-card,body.sl-v18-eco-mode .v18-p44-modal-card{box-shadow:none !important;}",
      /* A4印刷時 */
      "@media print{@page{size:A4 portrait;margin:10mm;}body.v18-p44-printing-mode>*:not(#v18-p44-print-overlay){display:none !important;}#v18-p44-print-overlay{position:static !important;background:#fff !important;padding:0 !important;overflow:visible !important;}#v18-p44-print-overlay .no-print{display:none !important;}#v18-p44-print-overlay .v18-p44-print-paper{box-shadow:none !important;padding:0 !important;max-width:none !important;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function renderStudentJourneyPanel() {
    if (typeof document === "undefined") return false;
    var root = document.getElementById("v18-p39-portfolio-root");
    if (!root) return false;
    ensureStyles();

    var panel = document.getElementById(STUDENT_PANEL_ID);
    if (!panel) {
      panel = document.createElement("div");
      panel.id = STUDENT_PANEL_ID;
      panel.className = "v18-p44-card";
      root.appendChild(panel);
    }

    var model = buildStudentJourneyModel();
    var prefs = model.prefs;
    var diag = collectPhase44Diagnostics();

    _clear(panel);
    var head = _el("div", "v18-p44-head");
    var hLeft = _el("div");
    hLeft.appendChild(_el("div", "v18-p44-title", "🧭 わたしの探究の歩み ＆ 成長ポートフォリオ"));
    hLeft.appendChild(_el("div", "v18-p44-sub", "これまでのふり返り・問いの種・連動称号をひと目で確認できます"));
    head.appendChild(hLeft);
    var hRight = _el("div", "", null, { style: "display:flex;gap:6px;flex-wrap:wrap;align-items:center;" });
    var furiLb = _el("label", "", null, { style: "font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;" });
    furiLb.appendChild(_el("input", "", null, { type: "checkbox", id: "v18-p44-furi-chk", checked: !!prefs.furigana }));
    furiLb.appendChild(_txt(" ふりがな"));
    hRight.appendChild(furiLb);
    hRight.appendChild(_el("button", "v18-p44-btn primary", "🖨️ A4ポートフォリオ印刷", { type: "button", id: "v18-p44-stu-print" }));
    hRight.appendChild(_el("button", "v18-p44-btn sec", "⚡ 端末軽量化 (" + (diag.ecoMode ? "省電力ON" : "標準") + ")", { type: "button", id: "v18-p44-open-perf" }));
    head.appendChild(hRight);
    panel.appendChild(head);

    var kpiGrid = _el("div", "v18-p44-kpi-grid");
    [
      ["ふり返り回数", model.totalRecords + "回"],
      ["最高到達", String(model.bestLevel)],
      ["L3以上達成率", model.l3PlusRate + "%"],
      ["成長幅", (model.overallGrowthDelta >= 0 ? "+" : "") + model.overallGrowthDelta + "点"]
    ].forEach(function (pair) {
      var k = _el("div", "v18-p44-kpi");
      k.appendChild(_el("div", "k", pair[0]));
      k.appendChild(_el("div", "v", pair[1]));
      kpiGrid.appendChild(k);
    });
    panel.appendChild(kpiGrid);

    var pillBox = _el("div", "", null, { style: "margin-bottom:8px;" });
    LEVEL_LIST.forEach(function (lv) {
      var meta = LEVEL_META[lv];
      pillBox.appendChild(_el("span", "v18-p44-badge", meta.label + ": " + model.levelCounts[lv] + "回", { style: "background:" + meta.bg + ";color:" + meta.color + ";border:1px solid " + meta.color + "44;" }));
    });
    panel.appendChild(pillBox);

    var chartBox = _el("div", "v18-p44-box");
    chartBox.appendChild(_el("div", "", "📈 教科別の成長グラフ", { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#bae6fd;" }));
    _appendSafeMarkup(chartBox, buildSubjectSvgChart(model.subjects, false));
    panel.appendChild(chartBox);

    var titleBox = _el("div", "v18-p44-box");
    titleBox.appendChild(_el("div", "", "🏅 獲得した探究称号・連動デコ（達成 " + model.sync.claimedCount + "件 / 連動バフ +" + model.sync.buffPct + "%）", { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#fde68a;" }));
    var chipsDiv = _el("div");
    if (model.sync.titles.length) {
      model.sync.titles.forEach(function (t) {
        chipsDiv.appendChild(_el("span", "v18-p44-badge", "🏅 " + t, { style: "background:rgba(56,189,248,.18);color:#bae6fd;" }));
      });
    } else {
      chipsDiv.appendChild(_el("span", "", "探究ミッションを進めると称号が集まります", { style: "font-size:11.5px;color:#94a3b8;" }));
    }
    titleBox.appendChild(chipsDiv);
    panel.appendChild(titleBox);

    var tlBox = _el("div", "v18-p44-box");
    tlBox.appendChild(_el("div", "", "🕰️ 探究の歩みタイムライン", { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#a7f3d0;" }));
    var tlWrap = _el("div", "v18-p44-timeline");
    var tlSlice = model.timeline.slice(0, 6);
    if (tlSlice.length) {
      tlSlice.forEach(function (t) {
        var meta = LEVEL_META[normalizeLevel(t.level)] || LEVEL_META.L1;
        var item = _el("div", "v18-p44-tl-item");
        var top = _el("div", "", null, { style: "display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:3px;" });
        var left = _el("div");
        left.appendChild(_el("span", "v18-p44-badge", t.level, { style: "background:" + meta.bg + ";color:" + meta.color + ";" }));
        left.appendChild(_el("strong", "", t.subject));
        left.appendChild(_txt("「" + t.unit + "」 "));
        (t.badges || []).forEach(function (b) {
          left.appendChild(_el("span", "v18-p44-badge", "★ " + b, { style: "background:rgba(251,191,36,.22);color:#fde68a;" }));
        });
        top.appendChild(left);
        top.appendChild(_el("div", "", t.dateLabel + " / " + t.score + "点", { style: "font-size:11px;color:#94a3b8;" }));
        item.appendChild(top);
        if (t.reflection) item.appendChild(_el("div", "", t.reflection.slice(0, 140), { style: "font-size:11.5px;color:#cbd5e1;line-height:1.4;" }));
        if (t.seed) item.appendChild(_el("div", "", "🌱 問いの種: " + t.seed.slice(0, 100), { style: "font-size:11px;color:#7dd3fc;margin-top:2px;" }));
        tlWrap.appendChild(item);
      });
    } else {
      tlWrap.appendChild(_el("div", "", "まだ探究の歩み記録がありません。家庭学習の振り返りを保存するとここにタイムラインが育ちます。", { style: "font-size:12px;color:#94a3b8;" }));
    }
    tlBox.appendChild(tlWrap);
    panel.appendChild(tlBox);

    var goalBox = _el("div", "v18-p44-box", null, { style: "margin-bottom:0;" });
    goalBox.appendChild(_el("div", "", "✏️ わたしの「つぎの一歩」目標メモ（A4シートにも反映）", { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#e0f2fe;" }));
    var goalRow = _el("div", "v18-p44-goal-row");
    goalRow.appendChild(_el("input", "v18-p44-input", null, { type: "text", id: "v18-p44-goal-input", maxlength: "200", placeholder: "例：つぎは理由とデータをくらべてL4をめざす！", value: prefs.nextGoal || "" }));
    goalRow.appendChild(_el("button", "v18-p44-btn ok", "目標を保存", { type: "button", id: "v18-p44-goal-save" }));
    goalBox.appendChild(goalRow);
    goalBox.appendChild(_el("div", "", "", { id: "v18-p44-stu-msg", style: "font-size:11.5px;color:#7dd3fc;margin-top:4px;min-height:16px;" }));
    panel.appendChild(goalBox);

    var furiChk = panel.querySelector("#v18-p44-furi-chk");
    var printBtn = panel.querySelector("#v18-p44-stu-print");
    var perfBtn = panel.querySelector("#v18-p44-open-perf");
    var goalIn = panel.querySelector("#v18-p44-goal-input");
    var goalSave = panel.querySelector("#v18-p44-goal-save");
    var msgEl = panel.querySelector("#v18-p44-stu-msg");

    if (furiChk) {
      furiChk.addEventListener("change", function () {
        savePrefs({ furigana: !!furiChk.checked });
      });
    }
    if (printBtn) {
      printBtn.addEventListener("click", createTapGuard(function () {
        var curModel = buildStudentJourneyModel();
        var html = buildStudentJourneyPrintHtml(curModel, { furigana: furiChk ? !!furiChk.checked : true });
        openPrintPreview("わたしの探究の歩みポートフォリオ", html, "star_lineage_my_portfolio_" + formatDateYMD() + ".html");
      }, 450));
    }
    if (perfBtn) {
      perfBtn.addEventListener("click", createTapGuard(openPerfModal, 350));
    }
    if (goalSave && goalIn) {
      goalSave.addEventListener("click", createTapGuard(function () {
        savePrefs({ nextGoal: goalIn.value.trim() });
        if (msgEl) msgEl.textContent = "「つぎの一歩」目標メモを保存しました！";
      }, 300));
    }
    return true;
  }

  function renderClassAggregatorPanel() {
    if (typeof document === "undefined") return false;
    var existing = document.getElementById(CLASS_PANEL_ID);
    if (!isTeacherUnlocked()) {
      clearClassData();
      if (existing) {
        try { existing.remove(); } catch (_) { void _; }
      }
      return false;
    }

    var dash = document.getElementById("v18-p39-teacher-dashboard");
    if (!dash) return false;
    ensureStyles();

    var panel = existing;
    if (!panel) {
      panel = document.createElement("div");
      panel.id = CLASS_PANEL_ID;
      panel.className = "v18-p44-card teacher";
      dash.appendChild(panel);
    }

    var combined = getCombinedClassRecords();
    var an = analyzeClassDataset(combined, {
      subjectFilter: classState.subjectFilter,
      anonymize: classState.anonymize,
      minUnitCount: classState.minUnitCount
    });
    var hasData = an.totalRecords > 0;

    _clear(panel);
    var head = _el("div", "v18-p44-head");
    var hLeft = _el("div");
    hLeft.appendChild(_el("div", "v18-p44-title", "🏫 学級一括集約 ＆ 単元つまずき分析（認証済み教員専用）"));
    hLeft.appendChild(_el("div", "v18-p44-sub", "複数名のセーブJSON・ポートフォリオJSON・BOM付CSVをまとめて端末内集計します"));
    head.appendChild(hLeft);
    var hRight = _el("div", "", null, { style: "display:flex;gap:6px;flex-wrap:wrap;align-items:center;" });
    var lbLoc = _el("label", "", null, { style: "font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;" });
    lbLoc.appendChild(_el("input", "", null, { type: "checkbox", id: "v18-p44-cls-local", checked: !!classState.includeLocal }));
    lbLoc.appendChild(_txt(" この端末の記録も含める"));
    hRight.appendChild(lbLoc);
    var lbAnon = _el("label", "", null, { style: "font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;" });
    lbAnon.appendChild(_el("input", "", null, { type: "checkbox", id: "v18-p44-cls-anon", checked: !!classState.anonymize }));
    lbAnon.appendChild(_txt(" 匿名ID表示"));
    hRight.appendChild(lbAnon);
    var subSelEl = _el("select", "v18-p44-input", null, { id: "v18-p44-cls-sub", style: "flex:0;min-width:110px;" });
    subSelEl.appendChild(_el("option", "", "全教科", { value: "ALL", selected: classState.subjectFilter === "ALL" }));
    an.availableSubjects.forEach(function (sv) {
      subSelEl.appendChild(_el("option", "", sv, { value: sv, selected: classState.subjectFilter === sv }));
    });
    subSelEl.value = classState.subjectFilter;
    hRight.appendChild(subSelEl);
    head.appendChild(hRight);
    panel.appendChild(head);

    var dropEl = _el("div", "v18-p44-drop", null, { id: "v18-p44-cls-drop" });
    dropEl.appendChild(_el("div", "", "📂 複数児童生徒の JSON / CSV ファイルをここにドロップ、または選択", { style: "font-size:12.5px;font-weight:700;margin-bottom:6px;" }));
    dropEl.appendChild(_el("input", "", null, { type: "file", id: "v18-p44-cls-files", multiple: true, accept: ".json,.csv,application/json,text/csv", style: "display:none;" }));
    var dropBtns = _el("div", "", null, { style: "display:flex;justify-content:center;gap:8px;flex-wrap:wrap;" });
    dropBtns.appendChild(_el("button", "v18-p44-btn gold", "複数ファイルを選択", { type: "button", id: "v18-p44-cls-pick" }));
    dropBtns.appendChild(_el("button", "v18-p44-btn sec", "取込データをメモリ消去", { type: "button", id: "v18-p44-cls-clear", disabled: !classState.files.length }));
    dropEl.appendChild(dropBtns);
    var fbWrap = _el("div", "", null, { style: "margin-top:8px;" });
    if (classState.files.length) {
      classState.files.forEach(function (fl) {
        fbWrap.appendChild(_el("span", "v18-p44-badge", "📄 " + fl.name + " (" + fl.records.length + "件)", { style: "background:rgba(251,191,36,.18);color:#fde68a;" }));
      });
    } else {
      fbWrap.appendChild(_el("span", "", "まだ外部ファイルは読み込まれていません（端末内のみ一時処理・保存領域は汚しません）", { style: "font-size:11.5px;color:#94a3b8;" }));
    }
    dropEl.appendChild(fbWrap);
    panel.appendChild(dropEl);

    var cKpi = _el("div", "v18-p44-kpi-grid");
    [
      ["集約人数", an.totalStudents + "名"],
      ["総記録数", an.totalRecords + "件"],
      ["学級平均点", an.avgScore + "点"],
      ["L3以上率 / L4率", an.l3PlusRate + "% / " + an.l4Rate + "%"],
      ["平均成長幅", (an.avgGrowthDelta >= 0 ? "+" : "") + an.avgGrowthDelta + "点"]
    ].forEach(function (pair) {
      var k = _el("div", "v18-p44-kpi");
      k.appendChild(_el("div", "k", pair[0]));
      k.appendChild(_el("div", "v", pair[1]));
      cKpi.appendChild(k);
    });
    panel.appendChild(cKpi);

    var weakBox = _el("div", "v18-p44-box");
    weakBox.appendChild(_el("div", "", "🔥 単元別ヒートマップ ＆ つまずき上位抽出（L3以上率の低い順）", { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#fca5a5;" }));
    var wTw = _el("div", "v18-p44-tbl-wrap");
    var wTbl = _el("table", "v18-p44-tbl");
    var wTh = _el("thead");
    var wHr = _el("tr");
    ["教科", "単元", "規模", "平均点", "L3以上率", "到達内訳"].forEach(function (h) { wHr.appendChild(_el("th", "", h)); });
    wTh.appendChild(wHr);
    wTbl.appendChild(wTh);
    var wTb = _el("tbody");
    var weakSlice = an.weakUnits.slice(0, 8);
    if (weakSlice.length) {
      weakSlice.forEach(function (u) {
        var lvCol = u.l3PlusRate < 40 ? "#fca5a5" : (u.l3PlusRate < 70 ? "#fde68a" : "#86efac");
        var tr = _el("tr");
        tr.appendChild(_el("td", "", u.subject));
        tr.appendChild(_el("td", "", u.unit));
        tr.appendChild(_el("td", "", u.studentCount + "名 / " + u.recordCount + "件"));
        tr.appendChild(_el("td", "", u.avgScore + "点"));
        tr.appendChild(_el("td", "", u.l3PlusRate + "%", { style: "color:" + lvCol + ";font-weight:800;" }));
        tr.appendChild(_el("td", "", "L1:" + u.levelCounts.L1 + " L2:" + u.levelCounts.L2 + " L3:" + u.levelCounts.L3 + " L4:" + u.levelCounts.L4));
        wTb.appendChild(tr);
      });
    } else {
      var wer = _el("tr");
      wer.appendChild(_el("td", "", "複数人データを取り込むと、つまずき傾向のある単元が自動抽出されます", { colspan: "6", style: "color:#94a3b8;" }));
      wTb.appendChild(wer);
    }
    wTbl.appendChild(wTb);
    wTw.appendChild(wTbl);
    weakBox.appendChild(wTw);
    panel.appendChild(weakBox);

    var stuBox = _el("div", "v18-p44-box");
    stuBox.appendChild(_el("div", "", "👥 児童生徒別 集約一覧" + (an.anonymize ? "（匿名表示中）" : ""), { style: "font-size:12px;font-weight:800;margin-bottom:5px;color:#bae6fd;" }));
    var sTw = _el("div", "v18-p44-tbl-wrap");
    var sTbl = _el("table", "v18-p44-tbl");
    var sTh = _el("thead");
    var sHr = _el("tr");
    ["児童生徒", "記録数", "平均点", "成長幅", "到達推移", "最新単元"].forEach(function (h) { sHr.appendChild(_el("th", "", h)); });
    sTh.appendChild(sHr);
    sTbl.appendChild(sTh);
    var sTb = _el("tbody");
    var stuSlice = an.students.slice(0, 30);
    if (stuSlice.length) {
      stuSlice.forEach(function (stItem) {
        var tr = _el("tr");
        tr.appendChild(_el("td", "", stItem.displayName));
        tr.appendChild(_el("td", "", stItem.recordCount + "件"));
        tr.appendChild(_el("td", "", stItem.avgScore + "点"));
        tr.appendChild(_el("td", "", (stItem.growthDelta >= 0 ? "+" : "") + stItem.growthDelta));
        tr.appendChild(_el("td", "", String(stItem.bestLevel) + " → " + String(stItem.latestLevel)));
        tr.appendChild(_el("td", "", stItem.latestUnit));
        sTb.appendChild(tr);
      });
    } else {
      var ser = _el("tr");
      ser.appendChild(_el("td", "", "集約データなし", { colspan: "6", style: "color:#94a3b8;" }));
      sTb.appendChild(ser);
    }
    sTbl.appendChild(sTb);
    sTw.appendChild(sTbl);
    stuBox.appendChild(sTw);
    panel.appendChild(stuBox);

    var actRow = _el("div", "", null, { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;" });
    actRow.appendChild(_el("button", "v18-p44-btn ok", "📊 学級個人一覧CSV (BOM付)", { type: "button", id: "v18-p44-cls-csv-stu", disabled: !hasData }));
    actRow.appendChild(_el("button", "v18-p44-btn ok", "📈 単元つまずき分析CSV (BOM付)", { type: "button", id: "v18-p44-cls-csv-unit", disabled: !hasData }));
    actRow.appendChild(_el("button", "v18-p44-btn gold", "🖨️ 学級分析A4印刷", { type: "button", id: "v18-p44-cls-print", disabled: !hasData }));
    panel.appendChild(actRow);
    panel.appendChild(_el("div", "", "", { id: "v18-p44-cls-msg", style: "font-size:11.5px;color:#fde68a;margin-top:6px;min-height:16px;" }));

    var fileIn = panel.querySelector("#v18-p44-cls-files");
    var pickBtn = panel.querySelector("#v18-p44-cls-pick");
    var clearBtn = panel.querySelector("#v18-p44-cls-clear");
    var dropZone = panel.querySelector("#v18-p44-cls-drop");
    var localChk = panel.querySelector("#v18-p44-cls-local");
    var anonChk = panel.querySelector("#v18-p44-cls-anon");
    var subSel = panel.querySelector("#v18-p44-cls-sub");
    var csvStuBtn = panel.querySelector("#v18-p44-cls-csv-stu");
    var csvUnitBtn = panel.querySelector("#v18-p44-cls-csv-unit");
    var printBtn = panel.querySelector("#v18-p44-cls-print");
    var msgEl = panel.querySelector("#v18-p44-cls-msg");

    function handleFileList(fileList) {
      if (!fileList || !fileList.length) return;
      var filesArr = Array.prototype.slice.call(fileList);
      var readTasks = filesArr.map(function (f) {
        return new Promise(function (resolve) {
          if (typeof f.text === "function") {
            f.text().then(function (txt) { resolve({ name: f.name, text: txt }); }).catch(function () { resolve({ name: f.name, text: "" }); });
          } else if (typeof FileReader !== "undefined") {
            var fr = new FileReader();
            fr.onload = function () { resolve({ name: f.name, text: String(fr.result || "") }); };
            fr.onerror = function () { resolve({ name: f.name, text: "" }); };
            fr.readAsText(f);
          } else {
            resolve({ name: f.name, text: "" });
          }
        });
      });
      Promise.all(readTasks).then(function (entries) {
        var res = ingestClassFileEntries(entries);
        renderClassAggregatorPanel();
        var m = document.getElementById("v18-p44-cls-msg");
        if (m) {
          m.textContent = res.ok
            ? (res.addedFiles + "ファイル（" + res.addedRecords + "件）を集約しました。")
            : "教員認証がロックされているため取り込めません。";
        }
      });
    }

    if (pickBtn && fileIn) {
      pickBtn.addEventListener("click", function () { fileIn.click(); });
      fileIn.addEventListener("change", function () {
        handleFileList(fileIn.files);
        fileIn.value = "";
      });
    }
    if (dropZone) {
      dropZone.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        dropZone.classList.add("over");
      });
      dropZone.addEventListener("dragleave", function () {
        dropZone.classList.remove("over");
      });
      dropZone.addEventListener("drop", function (ev) {
        ev.preventDefault();
        dropZone.classList.remove("over");
        if (ev.dataTransfer && ev.dataTransfer.files) {
          handleFileList(ev.dataTransfer.files);
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        clearClassData();
        renderClassAggregatorPanel();
      });
    }
    if (localChk) {
      localChk.addEventListener("change", function () {
        classState.includeLocal = !!localChk.checked;
        renderClassAggregatorPanel();
      });
    }
    if (anonChk) {
      anonChk.addEventListener("change", function () {
        classState.anonymize = !!anonChk.checked;
        renderClassAggregatorPanel();
      });
    }
    if (subSel) {
      subSel.addEventListener("change", function () {
        classState.subjectFilter = subSel.value || "ALL";
        renderClassAggregatorPanel();
      });
    }
    if (csvStuBtn) {
      csvStuBtn.addEventListener("click", createTapGuard(function () {
        if (!isTeacherUnlocked()) return;
        var csv = buildClassSummaryCsv(an);
        downloadTextFile("star_lineage_class_students_" + formatDateYMD() + ".csv", csv, "text/csv;charset=utf-8");
        if (msgEl) msgEl.textContent = "学級個人一覧CSV（UTF-8 BOM付）を保存しました。";
      }, 450));
    }
    if (csvUnitBtn) {
      csvUnitBtn.addEventListener("click", createTapGuard(function () {
        if (!isTeacherUnlocked()) return;
        var csv = buildClassUnitCsv(an);
        downloadTextFile("star_lineage_class_units_" + formatDateYMD() + ".csv", csv, "text/csv;charset=utf-8");
        if (msgEl) msgEl.textContent = "単元つまずき分析CSV（UTF-8 BOM付）を保存しました。";
      }, 450));
    }
    if (printBtn) {
      printBtn.addEventListener("click", createTapGuard(function () {
        if (!isTeacherUnlocked()) return;
        var html = buildClassSummaryPrintHtml(an);
        openPrintPreview("学級全体 探究到達＆つまずき単元分析レポート", html, "star_lineage_class_report_" + formatDateYMD() + ".html");
      }, 450));
    }
    return true;
  }

  /* ============================================================================
   * ライフサイクル＆イベント統合
   * ============================================================================ */
  var syncTimer = 0;
  function scheduleMountSync() {
    if (syncTimer) return;
    syncTimer = setTimeout(function () {
      syncTimer = 0;
      renderStudentJourneyPanel();
      renderClassAggregatorPanel();
    }, 180);
  }

  function handleVisibilityChange() {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      perfState.hiddenPauseCount++;
      stopFpsSampler();
    } else {
      applyEcoModeClass();
      startFpsSampler();
    }
  }

  function handleKeyDown(ev) {
    if (!ev || ev.key !== "Escape") return;
    if (typeof document === "undefined") return;
    if (document.getElementById(PRINT_OV_ID)) {
      closePrintOverlay();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      return;
    }
    if (document.getElementById(PERF_MODAL_ID)) {
      closePerfModal();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
    }
  }

  function installHooks() {
    ensureStyles();
    applyEcoModeClass();
    installPerfDiagnosticsExtension();
    startFpsSampler();

    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", handleVisibilityChange, false);
      document.addEventListener("keydown", handleKeyDown, true);
    }
    if (typeof W.addEventListener === "function") {
      W.addEventListener("storage", function (ev) {
        if (!ev || !ev.key || ev.key.indexOf("sl_v18_") === 0) {
          applyEcoModeClass();
          scheduleMountSync();
        }
      }, false);
    }

    // 軽量 MutationObserver（対象コンテナの増減時のみデバウンス実行）
    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body) {
      var obs = new MutationObserver(function () {
        var hasPf = !!document.getElementById("v18-p39-portfolio-root");
        var hasTc = !!document.getElementById("v18-p39-teacher-dashboard");
        var needPf = hasPf && !document.getElementById(STUDENT_PANEL_ID);
        var unlocked = isTeacherUnlocked();
        var hasCls = !!document.getElementById(CLASS_PANEL_ID);
        var needTc = (hasTc && unlocked && !hasCls) || (!unlocked && hasCls);
        if (needPf || needTc) scheduleMountSync();
      });
      try {
        obs.observe(document.body, { childList: true, subtree: true });
      } catch (_) { void _; }
    }

    scheduleMountSync();
  }

  /* -------------------- 公開API -------------------- */
  SL.V18Phase44Pro = {
    _ver: 1,
    PREFS_KEY: PREFS_KEY,
    esc: esc,
    isTeacherUnlocked: isTeacherUnlocked,
    loadPrefs: loadPrefs,
    savePrefs: savePrefs,
    mergePrefs: mergePrefs,
    buildStudentJourneyModel: buildStudentJourneyModel,
    buildSubjectSvgChart: buildSubjectSvgChart,
    buildStudentJourneyPrintHtml: buildStudentJourneyPrintHtml,
    parseCsvText: parseCsvText,
    parseImportFileText: parseImportFileText,
    ingestClassFileEntries: ingestClassFileEntries,
    clearClassData: clearClassData,
    getCombinedClassRecords: getCombinedClassRecords,
    analyzeClassDataset: analyzeClassDataset,
    buildClassSummaryCsv: buildClassSummaryCsv,
    buildClassUnitCsv: buildClassUnitCsv,
    buildClassSummaryPrintHtml: buildClassSummaryPrintHtml,
    setPerfMode: setPerfMode,
    getPerfProfile: getPerfProfile,
    collectPhase44Diagnostics: collectPhase44Diagnostics,
    createTapGuard: createTapGuard,
    openPrintPreview: openPrintPreview,
    closePrintOverlay: closePrintOverlay,
    openPerfModal: openPerfModal,
    closePerfModal: closePerfModal,
    renderStudentJourneyPanel: renderStudentJourneyPanel,
    renderClassAggregatorPanel: renderClassAggregatorPanel,
    syncNow: function () {
      applyEcoModeClass();
      renderStudentJourneyPanel();
      renderClassAggregatorPanel();
    }
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks, { once: true });
  } else {
    installHooks();
  }
})();
