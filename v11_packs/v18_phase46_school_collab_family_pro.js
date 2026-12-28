// Star Lineage DX - Phase 46 School Lifecycle, Family Report & Offline Collab
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var W = window;
  var SL = (W.SL = W.SL || {});
  if (SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro._ver >= 1) return;

  var COLLAB_KEY = "sl_v18_phase46_collab_v1";
  var FAMILY_KEY = "sl_v18_phase46_family_v1";
  var ARCHIVE_META_KEY = "sl_v18_phase46_archive_meta_v1";
  var STYLE_ID = "v18-p46-school-style";
  var STUDENT_PANEL_ID = "v18-p46-student-family-collab-panel";
  var TEACHER_PANEL_ID = "v18-p46-teacher-lifecycle-panel";
  var MODAL_ID = "v18-p46-family-collab-modal";
  var STORAGE_BUDGET_BYTES = 5 * 1024 * 1024;

  var MIKATA_ASPECTS = [
    { id: "compare", label: "比べる・分類する", hint: "似ているところとちがうところを言葉にしてみよう" },
    { id: "relation", label: "関係づける・つなぐ", hint: "前に学んだことや生活とつながるところをさがしてみよう" },
    { id: "cause", label: "原因と結果を探る", hint: "「なぜそうなるの？」と理由をたどってみよう" },
    { id: "multiview", label: "多面的に見る", hint: "ちがう立場や別のやり方からも考えてみよう" },
    { id: "model", label: "図・式・言葉で表す", hint: "図や表、短い言葉にまとめると分かりやすくなるよ" },
    { id: "metacog", label: "振り返り・調整する", hint: "うまくいった工夫と、次にためしたいことを決めよう" }
  ];

  var DEFAULT_COLLAB_STATE = { version: 1, alias: "", cards: [], adoptedIds: [], updatedAt: "" };
  var DEFAULT_FAMILY_STATE = { version: 1, furigana: true, homeNote: "", lastExportedAt: "", updatedAt: "" };
  var teacherMemory = { lastArchive: null, lastCsv: null, lastStorageReport: null, lastMaintenanceBackup: null };
  var mountTimer = null;

  function nowIso() { return new Date().toISOString(); }
  function ymd() {
    var d = new Date(), m = String(d.getMonth() + 1), day = String(d.getDate());
    return d.getFullYear() + (m.length < 2 ? "0" + m : m) + (day.length < 2 ? "0" + day : day);
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function fnv1aHex(str) {
    var h = 0x811c9dc5, s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    var hex = h.toString(16);
    while (hex.length < 8) hex = "0" + hex;
    return hex;
  }

  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function utf8ToB64Url(str) {
    var s = String(str || ""), bytes = [], out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (s.charCodeAt(++i) & 0x3ff));
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    for (var j = 0; j < bytes.length; j += 3) {
      var a = bytes[j], b = j + 1 < bytes.length ? bytes[j + 1] : 0, d = j + 2 < bytes.length ? bytes[j + 2] : 0;
      var t = (a << 16) | (b << 8) | d;
      out += B64[(t >> 18) & 63] + B64[(t >> 12) & 63];
      if (j + 1 < bytes.length) out += B64[(t >> 6) & 63];
      if (j + 2 < bytes.length) out += B64[t & 63];
    }
    return out;
  }
  function b64UrlToUtf8(b64) {
    var clean = String(b64 || "").replace(/[^A-Za-z0-9\-_]/g, ""), bytes = [], buf = 0, bits = 0;
    for (var i = 0; i < clean.length; i++) {
      var v = B64.indexOf(clean.charAt(i));
      if (v < 0) return null;
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xff); }
    }
    var out = "", k = 0;
    while (k < bytes.length) {
      var b1 = bytes[k++];
      if (b1 < 0x80) out += String.fromCharCode(b1);
      else if ((b1 & 0xe0) === 0xc0) out += String.fromCharCode(((b1 & 0x1f) << 6) | (bytes[k++] & 0x3f));
      else if ((b1 & 0xf0) === 0xe0) out += String.fromCharCode(((b1 & 0x0f) << 12) | ((bytes[k++] & 0x3f) << 6) | (bytes[k++] & 0x3f));
      else {
        var cp = (((b1 & 0x07) << 18) | ((bytes[k++] & 0x3f) << 12) | ((bytes[k++] & 0x3f) << 6) | (bytes[k++] & 0x3f)) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function safeStorageGet(k) { try { return W.localStorage ? W.localStorage.getItem(k) : null; } catch (_) { return null; } }
  function safeStorageSet(k, v) { try { if (W.localStorage) W.localStorage.setItem(k, v); return true; } catch (_) { return false; } }
  function safeParse(raw, fb) {
    if (!raw || typeof raw !== "string") return JSON.parse(JSON.stringify(fb));
    try { var p = JSON.parse(raw); return p && typeof p === "object" ? p : JSON.parse(JSON.stringify(fb)); }
    catch (_) { return JSON.parse(JSON.stringify(fb)); }
  }
  function isTeacherUnlocked() {
    try {
      if (SL.V18Phase45Pro && SL.V18Phase45Pro.isTeacherUnlocked) return !!SL.V18Phase45Pro.isTeacherUnlocked();
      if (SL.V18Phase44Pro && SL.V18Phase44Pro.isTeacherUnlocked) return !!SL.V18Phase44Pro.isTeacherUnlocked();
      if (SL.V18Phase43Pro && SL.V18Phase43Pro.isTeacherUnlocked) return !!SL.V18Phase43Pro.isTeacherUnlocked();
      if (SL.V18StudyPortfolioTeacherPro && SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked) return !!SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked();
      if (SL.V18HomeStudyRestore && SL.V18HomeStudyRestore.isTeacherUnlocked) return !!SL.V18HomeStudyRestore.isTeacherUnlocked();
    } catch (_) { void _; }
    return false;
  }
  function clearTeacherMemory() {
    teacherMemory.lastArchive = null; teacherMemory.lastCsv = null;
    teacherMemory.lastStorageReport = null; teacherMemory.lastMaintenanceBackup = null;
  }
  function openPrint(title, htmlStr, filename) {
    if (SL.V18Phase44Pro && SL.V18Phase44Pro.openPrintPreview) {
      try { SL.V18Phase44Pro.openPrintPreview(title, htmlStr, filename || ("star_lineage_" + ymd() + ".html")); return true; } catch (_) { void _; }
    }
    if (SL.V18StudyPrintKartePro && SL.V18StudyPrintKartePro.openPrintPreview) {
      try { SL.V18StudyPrintKartePro.openPrintPreview(title, htmlStr, true); return true; } catch (_) { void _; }
    }
    return false;
  }
  function downloadText(filename, content, mime) {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return false;
    try {
      var url = URL.createObjectURL(new Blob([content], { type: mime || "text/plain;charset=utf-8" }));
      var a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 400);
      return true;
    } catch (_) { return false; }
  }

  // --- Plan A: Year Rollover Archive & Storage Maintenance ---
  function advanceGradeLabel(g) {
    var map = { "小1": "小2", "小2": "小3", "小3": "小4", "小4": "小5", "小5": "小6", "小6": "中1", "中1": "中2", "中2": "中3", "中3": "卒業・進学" };
    return map[String(g || "").trim()] || "次学年";
  }
  function inspectStorageHealth(customBudget) {
    var budget = Number(customBudget) > 0 ? Number(customBudget) : STORAGE_BUDGET_BYTES;
    var entries = [], totalBytes = 0, bloatedKeys = [];
    try {
      if (W.localStorage) {
        for (var i = 0; i < W.localStorage.length; i++) {
          var k = W.localStorage.key(i); if (k == null) continue;
          var v = W.localStorage.getItem(k) || "", bytes = (k.length + v.length) * 2;
          totalBytes += bytes;
          var isBloat = bytes > 120000;
          if (!isBloat && v.length > 20000 && v.charAt(0) === "{") {
            try {
              var o = JSON.parse(v);
              if (o && ((Array.isArray(o.history) && o.history.length > 150) || (Array.isArray(o.logs) && o.logs.length > 150))) isBloat = true;
            } catch (_) { void _; }
          }
          entries.push({ key: k, bytes: bytes, kb: Math.round((bytes / 1024) * 10) / 10 });
          if (isBloat) bloatedKeys.push(k);
        }
      }
    } catch (_) { void _; }
    entries.sort(function (a, b) { return b.bytes - a.bytes; });
    var pct = Math.round((totalBytes / budget) * 1000) / 10;
    var status = pct >= 85 ? "critical" : (pct >= 60 || bloatedKeys.length > 0 ? "warn" : "ok");
    var rep = { checkedAt: nowIso(), keyCount: entries.length, totalBytes: totalBytes, totalKb: Math.round((totalBytes / 1024) * 10) / 10, budgetBytes: budget, usagePct: pct, status: status, topKeys: entries.slice(0, 8), bloatedKeys: bloatedKeys };
    if (isTeacherUnlocked()) teacherMemory.lastStorageReport = rep;
    return rep;
  }
  function runSafeStorageMaintenance(opts) {
    opts = opts || {};
    var keepLimit = Math.max(20, Math.min(300, Number(opts.keepLimit) || 80));
    var before = inspectStorageHealth(), snapshot = {}, compactedKeys = [];
    var protectedRe = /^(StarLineage|sl_save_|sl_v18_phase45_ud_prefs_v1)/i;
    try {
      if (W.localStorage) {
        var keys = [];
        for (var i = 0; i < W.localStorage.length; i++) { var k = W.localStorage.key(i); if (k != null) keys.push(k); }
        for (var j = 0; j < keys.length; j++) {
          var key = keys[j], raw = W.localStorage.getItem(key); if (raw == null) continue;
          snapshot[key] = raw;
          if (protectedRe.test(key)) continue;
          if (raw.charAt(0) === "{" || raw.charAt(0) === "[") {
            try {
              var p = JSON.parse(raw), changed = false;
              if (Array.isArray(p) && p.length > keepLimit) { p = p.slice(p.length - keepLimit); changed = true; }
              else if (p && typeof p === "object") {
                ["history", "logs", "records", "reflections", "cards", "sessions"].forEach(function (fn) {
                  if (Array.isArray(p[fn]) && p[fn].length > keepLimit) { p[fn] = p[fn].slice(p[fn].length - keepLimit); changed = true; }
                });
              }
              if (changed) { W.localStorage.setItem(key, JSON.stringify(p)); compactedKeys.push(key); }
            } catch (_) { void _; }
          }
        }
      }
    } catch (_) { void _; }
    var after = inspectStorageHealth();
    var meta = safeParse(safeStorageGet(ARCHIVE_META_KEY), { academicYear: new Date().getFullYear(), archivedCount: 0 });
    meta.lastMaintenanceAt = nowIso(); safeStorageSet(ARCHIVE_META_KEY, JSON.stringify(meta));
    if (isTeacherUnlocked()) teacherMemory.lastMaintenanceBackup = { createdAt: nowIso(), keys: Object.keys(snapshot).length };
    return { ok: true, beforeBytes: before.totalBytes, afterBytes: after.totalBytes, savedBytes: Math.max(0, before.totalBytes - after.totalBytes), compactedKeys: compactedKeys, backupKeyCount: Object.keys(snapshot).length };
  }
  function buildYearRolloverArchive(opts) {
    if (!isTeacherUnlocked()) { clearTeacherMemory(); return { ok: false, error: "教員認証が必要です" }; }
    opts = opts || {};
    var fromYear = Number(opts.fromYear) || new Date().getFullYear(), toYear = fromYear + 1;
    var src = Array.isArray(opts.records) ? opts.records : [];
    if (!src.length && SL.V18Phase44Pro && SL.V18Phase44Pro.getCombinedClassRecords) {
      try { src = SL.V18Phase44Pro.getCombinedClassRecords() || []; } catch (_) { src = []; }
    }
    var anonStudents = [], unitMap = {}, aspectTotals = {};
    MIKATA_ASPECTS.forEach(function (a) { aspectTotals[a.id] = 0; });
    for (var i = 0; i < src.length; i++) {
      var r = src[i] || {}, idxStr = (i + 1 < 10 ? "0" : "") + (i + 1);
      var grade = String(r.grade || r.currentGrade || "中1"), acc = Math.max(0, Math.min(100, Number(r.accuracy != null ? r.accuracy : (r.avgAccuracy != null ? r.avgAccuracy : 0))));
      var solved = Math.max(0, Number(r.solved != null ? r.solved : (r.totalAnswered != null ? r.totalAnswered : 0)));
      var weakList = Array.isArray(r.weakUnits) ? r.weakUnits : (r.weakUnit ? [r.weakUnit] : []), cleanWeak = [];
      for (var w = 0; w < weakList.length; w++) {
        var uName = sanitizePeerText(String(weakList[w] || "")).slice(0, 48);
        if (uName) { cleanWeak.push(uName); unitMap[uName] = (unitMap[uName] || 0) + 1; }
      }
      var asp = r.aspects && typeof r.aspects === "object" ? r.aspects : {};
      for (var ak in aspectTotals) if (Object.prototype.hasOwnProperty.call(aspectTotals, ak)) aspectTotals[ak] += Math.max(0, Number(asp[ak]) || 0);
      var memo = sanitizePeerText(String(r.handoverNote || r.memo || "")).slice(0, 100);
      anonStudents.push({ studentCode: "児童生徒" + idxStr, fromGrade: grade, toGrade: advanceGradeLabel(grade), solved: solved, accuracy: Math.round(acc), srlLevel: String(r.srlLevel || "L2"), weakUnits: cleanWeak, handoverNote: memo || (acc >= 80 ? "発展探究の継続を推奨" : "基礎単元の補充から導入を推奨") });
    }
    var priorityUnits = Object.keys(unitMap).map(function (u) { return { unit: u, count: unitMap[u] }; }).sort(function (a, b) { return b.count - a.count; }).slice(0, 10);
    var body = { schema: "SL.V18Phase46YearArchive_v1", exportedAt: nowIso(), fromYear: fromYear, toYear: toYear, anonymized: true, studentCount: anonStudents.length, avgAccuracy: anonStudents.length ? Math.round(anonStudents.reduce(function (s, x) { return s + x.accuracy; }, 0) / anonStudents.length) : 0, priorityHandoverUnits: priorityUnits, aspectTotals: aspectTotals, students: anonStudents };
    body.checksum = fnv1aHex(JSON.stringify(body));
    teacherMemory.lastArchive = body;
    return { ok: true, archive: body };
  }
  function buildYearHandoverCsv(archive) {
    if (!isTeacherUnlocked()) { clearTeacherMemory(); return ""; }
    var a = archive || teacherMemory.lastArchive; if (!a || !Array.isArray(a.students)) return "";
    var lines = [["匿名ID", "旧学年", "新学年", "解答数", "正答率(%)", "探究段階", "重点引き継ぎ単元", "引き継ぎ所見メモ"].map(csvCell).join(",")];
    a.students.forEach(function (st) {
      lines.push([st.studentCode, st.fromGrade, st.toGrade, st.solved, st.accuracy, st.srlLevel, (st.weakUnits || []).join(" / "), st.handoverNote].map(csvCell).join(","));
    });
    var csv = "\uFEFF" + lines.join("\r\n");
    teacherMemory.lastCsv = csv;
    return csv;
  }
  function buildYearHandoverPrintHtml(archive) {
    if (!isTeacherUnlocked()) { clearTeacherMemory(); return ""; }
    var a = archive || teacherMemory.lastArchive; if (!a) return "";
    var rows = (a.students || []).map(function (st) {
      return "<tr><td>" + esc(st.studentCode) + "</td><td>" + esc(st.fromGrade) + " → " + esc(st.toGrade) + "</td><td>" + esc(st.solved) + "問 / " + esc(st.accuracy) + "%</td><td>" + esc(st.srlLevel) + "</td><td>" + esc((st.weakUnits || []).join("・") || "特記なし") + "</td><td>" + esc(st.handoverNote) + "</td></tr>";
    }).join("");
    return "<div style='font-family:sans-serif;color:#0f172a;line-height:1.5;'><h2 style='margin:0 0 6px;border-bottom:2px solid #0284c7;'>" + esc(a.fromYear) + "年度 → " + esc(a.toYear) + "年度 学年進行・学習引き継ぎサマリー（匿名）</h2><p style='font-size:12px;'>対象人数: <b>" + esc(a.studentCount) + "名</b> ／ 平均正答率: <b>" + esc(a.avgAccuracy) + "%</b> ／ 照合: <code>" + esc(a.checksum) + "</code></p><table style='width:100%;border-collapse:collapse;font-size:11.5px;' border='1' cellpadding='5'><thead><tr style='background:#e0f2fe;'><th>匿名ID</th><th>進級</th><th>到達</th><th>探究</th><th>重点単元</th><th>引き継ぎメモ</th></tr></thead><tbody>" + (rows || "<tr><td colspan='6'>データなし</td></tr>") + "</tbody></table></div>";
  }

  // --- Plan B: Family Report & Parent Encouragement Hints ---
  function loadFamilyState() {
    var st = safeParse(safeStorageGet(FAMILY_KEY), DEFAULT_FAMILY_STATE);
    return { version: 1, furigana: st.furigana !== false, homeNote: String(st.homeNote || "").slice(0, 200), lastExportedAt: String(st.lastExportedAt || ""), updatedAt: String(st.updatedAt || "") };
  }
  function saveFamilyState(st) {
    var clean = { version: 1, furigana: st.furigana !== false, homeNote: String(st.homeNote || "").slice(0, 200), lastExportedAt: String(st.lastExportedAt || ""), updatedAt: nowIso() };
    safeStorageSet(FAMILY_KEY, JSON.stringify(clean)); return clean;
  }
  function mergeFamilyState(a, b) {
    a = a || DEFAULT_FAMILY_STATE; b = b || DEFAULT_FAMILY_STATE;
    var pickB = (b.updatedAt || "") > (a.updatedAt || "");
    return { version: 1, furigana: pickB ? (b.furigana !== false) : (a.furigana !== false), homeNote: String((pickB && b.homeNote) ? b.homeNote : (a.homeNote || b.homeNote || "")).slice(0, 200), lastExportedAt: (b.lastExportedAt || "") > (a.lastExportedAt || "") ? b.lastExportedAt : (a.lastExportedAt || ""), updatedAt: pickB ? (b.updatedAt || nowIso()) : (a.updatedAt || nowIso()) };
  }
  function collectStudentGrowthSnapshot(override) {
    override = override || {};
    var srl = null;
    if (SL.V18Phase45Pro && SL.V18Phase45Pro.computeSrlSummary) { try { srl = SL.V18Phase45Pro.computeSrlSummary(); } catch (_) { void _; } }
    var collab = loadCollabState(), aspectScores = {};
    MIKATA_ASPECTS.forEach(function (asp) {
      var base = (override.aspectScores && Number(override.aspectScores[asp.id])) || (srl && srl.aspectCounts && Number(srl.aspectCounts[asp.id]) * 20) || 35;
      aspectScores[asp.id] = Math.max(10, Math.min(100, Math.round(base)));
    });
    var sorted = MIKATA_ASPECTS.slice().sort(function (a, b) { return aspectScores[b.id] - aspectScores[a.id]; });
    return {
      studentLabel: String(override.studentLabel || "星渡りの探究者"), gradeLabel: String(override.gradeLabel || "小中連携コース"),
      totalAnswered: Number(override.totalAnswered != null ? override.totalAnswered : 24), avgAccuracy: Number(override.avgAccuracy != null ? override.avgAccuracy : 82),
      badgeCount: Number(override.badgeCount != null ? override.badgeCount : (srl && srl.badgeCount ? srl.badgeCount : 2)),
      collabCount: collab.cards.length, aspectScores: aspectScores, topAspect: sorted[0], growthAspect: sorted[sorted.length - 1],
      strengths: ["「" + sorted[0].label + "」の視点で粘り強く考えられました", "「" + sorted[1].label + "」を意識して学びを振り返りました", collab.cards.length > 0 ? "友だちの良い工夫を取り入れて学びを広げました" : "自分のめあてを立てて計画的に挑戦できました"],
      challengeUnit: String(override.challengeUnit || "学んだ知識をつなげて説明する問題"),
      goalText: String(override.goalText || (srl && srl.latestGoal) || "まちがえた問題も理由を言葉にして確かめる"),
      reflectionText: String(override.reflectionText || (srl && srl.latestReflection) || "図や言葉にまとめると考えがはっきり分かった。")
    };
  }
  function generateHomeEncouragementHints(snapshot) {
    var snap = snapshot || collectStudentGrowthSnapshot();
    return [
      { category: "強みを伸ばす声かけ", title: "「" + snap.topAspect.label + "」を認める", prompt: "「" + snap.topAspect.label + "のが上手になってきたね。どんな工夫に気づいたか教えて？」", reason: "考え方の工夫を言葉にすることで自己調整力が育ちます。" },
      { category: "挑戦単元への寄り添い", title: "「" + snap.challengeUnit + "」の一歩を応援", prompt: "「ここは少しむずかしいね。分かるところと気になるところを一緒に分けてみようか」", reason: "つまずきを伸びる途中として受け止めると再挑戦の意欲が保たれます。" },
      { category: "次の学びにつなぐ声かけ", title: "生活とつなげるミニ対話", prompt: "「今日見つけた考え方が、おうちやニュースでも使えそうな場面はあるかな？」", reason: "「" + snap.growthAspect.label + "」の視点を日常会話で広げられます。" }
    ];
  }
  function buildFamilyTakeHomePrintHtml(opts) {
    opts = opts || {};
    var fam = loadFamilyState(), useRuby = opts.furigana != null ? !!opts.furigana : fam.furigana;
    var snap = collectStudentGrowthSnapshot(opts.snapshot || opts), hints = generateHomeEncouragementHints(snap);
    var homeNote = String(opts.homeNote != null ? opts.homeNote : fam.homeNote || "");
    var svgBars = MIKATA_ASPECTS.map(function (asp, idx) {
      var val = snap.aspectScores[asp.id] || 20, y = 12 + idx * 24, w = Math.max(12, Math.round(val * 2.1));
      return "<text x='0' y='" + (y + 12) + "' font-size='11' fill='#1e293b'>" + esc(asp.label) + "</text><rect x='132' y='" + y + "' width='210' height='15' rx='7' fill='#e2e8f0'/><rect x='132' y='" + y + "' width='" + w + "' height='15' rx='7' fill='#0284c7'/><text x='350' y='" + (y + 12) + "' font-size='11' font-weight='bold' fill='#0369a1'>" + esc(val) + "</text>";
    }).join("");
    var titleHtml = useRuby ? "おうちの方へ 〜 わたしの<ruby>学<rt>まな</rt></ruby>びの<ruby>成長<rt>せいちょう</rt></ruby>だより 〜" : "おうちの方へ 〜 わたしの学びの成長だより 〜";
    var hintHtml = hints.map(function (h) {
      return "<div style='margin:6px 0;padding:8px;background:#fff7ed;border-left:4px solid #f97316;'><b>" + esc(h.category) + "：" + esc(h.title) + "</b><div>" + esc(h.prompt) + "</div><small>" + esc(h.reason) + "</small></div>";
    }).join("");
    fam.lastExportedAt = nowIso(); saveFamilyState(fam);
    return "<div style='font-family:sans-serif;color:#0f172a;line-height:1.5;max-width:740px;margin:0 auto;'><h2>" + titleHtml + "</h2><div>なまえ: <b>" + esc(snap.studentLabel) + "</b>（" + esc(snap.gradeLabel) + "）</div><svg viewBox='0 0 390 162' width='100%' height='162' role='img' aria-label='見方・考え方グラフ'>" + svgBars + "</svg><ul>" + snap.strengths.map(function (s) { return "<li>★ " + esc(s) + "</li>"; }).join("") + "</ul><p><b>めあて:</b> " + esc(snap.goalText) + "<br><b>ふりかえり:</b> " + esc(snap.reflectionText) + (homeNote ? "<br><b>おうちの人へ:</b> " + esc(homeNote) : "") + "</p><h3>おうちでの声かけヒント</h3>" + hintHtml + "</div>";
  }

  // --- Plan C: Offline Anonymous Collaboration (SLC46) ---
  function sanitizePeerText(raw) {
    return String(raw == null ? "" : raw)
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[非公開]")
      .replace(/https?:\/\/\S+/gi, "[URL省略]")
      .replace(/(?:0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{3,4})/g, "[非公開]")
      .replace(/[0-9０-９]{1,2}\s*年\s*[0-9０-９]{1,2}\s*組[^\s、。]{0,8}/g, "[匿名]")
      .replace(/出席番号\s*[0-9０-９]{1,3}/g, "[匿名]")
      .replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, 240);
  }
  function makeAnonAlias(seed) {
    var titles = ["ほしぞら旅人", "ぎんが探究者", "すいせい博士", "あかつき観察者", "しずく発見者", "みらい羅針盤"];
    var h = parseInt(fnv1aHex(seed || (nowIso() + Math.random())), 16);
    return titles[h % titles.length] + "#" + fnv1aHex(String(h)).slice(0, 4).toUpperCase();
  }
  function normalizeCard(c) {
    var aspValid = MIKATA_ASPECTS.some(function (m) { return m.id === c.aspect; }) ? c.aspect : "compare";
    var rx = c.reactions && typeof c.reactions === "object" ? c.reactions : {};
    return {
      cardId: String(c.cardId || ("c46_" + fnv1aHex(JSON.stringify(c) + nowIso()))).slice(0, 32),
      alias: sanitizePeerText(c.alias || makeAnonAlias(c.cardId || nowIso())).slice(0, 24) || "ほしぞら旅人#0001",
      subject: sanitizePeerText(c.subject || "総合探究").slice(0, 24) || "総合探究",
      unit: sanitizePeerText(c.unit || "学びの工夫").slice(0, 48) || "学びの工夫",
      aspect: aspValid, insight: sanitizePeerText(c.insight || ""), strategy: sanitizePeerText(c.strategy || ""),
      createdAt: String(c.createdAt || nowIso()),
      reactions: { nice: Math.max(0, Number(rx.nice) || 0), helpful: Math.max(0, Number(rx.helpful) || 0), try: Math.max(0, Number(rx.try) || 0) }
    };
  }
  function loadCollabState() {
    var st = safeParse(safeStorageGet(COLLAB_KEY), DEFAULT_COLLAB_STATE);
    var alias = String(st.alias || "") || makeAnonAlias("local_" + ymd());
    return { version: 1, alias: alias, cards: Array.isArray(st.cards) ? st.cards.map(normalizeCard) : [], adoptedIds: Array.isArray(st.adoptedIds) ? st.adoptedIds.filter(function (x) { return typeof x === "string"; }) : [], updatedAt: String(st.updatedAt || "") };
  }
  function saveCollabState(st) {
    var clean = { version: 1, alias: String(st.alias || makeAnonAlias("local")), cards: Array.isArray(st.cards) ? st.cards.slice(-120).map(normalizeCard) : [], adoptedIds: Array.isArray(st.adoptedIds) ? Array.from(new Set(st.adoptedIds)).slice(-120) : [], updatedAt: nowIso() };
    safeStorageSet(COLLAB_KEY, JSON.stringify(clean)); return clean;
  }
  function mergeCollabState(a, b) {
    a = a && typeof a === "object" ? a : DEFAULT_COLLAB_STATE;
    b = b && typeof b === "object" ? b : DEFAULT_COLLAB_STATE;
    var byId = {}, all = [].concat(Array.isArray(a.cards) ? a.cards : [], Array.isArray(b.cards) ? b.cards : []);
    all.forEach(function (raw) {
      var c = normalizeCard(raw);
      if (!byId[c.cardId]) byId[c.cardId] = c;
      else {
        byId[c.cardId].reactions.nice = Math.max(byId[c.cardId].reactions.nice, c.reactions.nice);
        byId[c.cardId].reactions.helpful = Math.max(byId[c.cardId].reactions.helpful, c.reactions.helpful);
        byId[c.cardId].reactions.try = Math.max(byId[c.cardId].reactions.try, c.reactions.try);
      }
    });
    var mergedCards = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (x, y) { return String(x.createdAt).localeCompare(String(y.createdAt)); }).slice(-120);
    return { version: 1, alias: a.alias || b.alias || makeAnonAlias("merged"), cards: mergedCards, adoptedIds: Array.from(new Set([].concat(a.adoptedIds || [], b.adoptedIds || []))).slice(-120), updatedAt: nowIso() };
  }
  function createPeerInsightCard(input) {
    input = input || {};
    var st = loadCollabState(), insight = sanitizePeerText(input.insight || ""), strategy = sanitizePeerText(input.strategy || "");
    if (!insight) return { ok: false, error: "気づき・アイデアを入力してください" };
    var card = normalizeCard({ cardId: input.cardId || ("c46_" + fnv1aHex(st.alias + "|" + insight + "|" + nowIso() + "|" + Math.random())), alias: st.alias, subject: input.subject || "算数・数学", unit: input.unit || "単元の探究", aspect: input.aspect || "compare", insight: insight, strategy: strategy || "図や言葉に整理して確かめた", createdAt: input.createdAt || nowIso(), reactions: { nice: 0, helpful: 0, try: 0 } });
    if (input.save !== false) { st.cards.push(card); saveCollabState(st); }
    return { ok: true, card: card, code: encodeCollabCode(card) };
  }
  function encodeCollabCode(card) {
    var c = normalizeCard(card || {});
    var b64 = utf8ToB64Url(JSON.stringify({ v: 1, id: c.cardId, al: c.alias, sb: c.subject, u: c.unit, as: c.aspect, in: c.insight, st: c.strategy, ts: c.createdAt }));
    return "SLC46-" + b64 + "." + fnv1aHex(b64);
  }
  function decodeCollabCode(rawCode) {
    var s = String(rawCode || "").trim();
    if (s.indexOf("SLC46-") !== 0) return { ok: false, error: "SLC46共有コードの形式ではありません" };
    var body = s.slice(6), dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "チェックサムが欠損しています" };
    var b64 = body.slice(0, dot), chk = body.slice(dot + 1).toLowerCase();
    if (fnv1aHex(b64) !== chk) return { ok: false, error: "共有コードの改ざんまたは破損を検知しました" };
    var jsonStr = b64UrlToUtf8(b64); if (!jsonStr) return { ok: false, error: "コードの復号に失敗しました" };
    try {
      var p = JSON.parse(jsonStr); if (!p || p.v !== 1 || !p.in) return { ok: false, error: "カード内容が不正です" };
      return { ok: true, card: normalizeCard({ cardId: p.id, alias: p.al, subject: p.sb, unit: p.u, aspect: p.as, insight: p.in, strategy: p.st, createdAt: p.ts }) };
    } catch (_) { return { ok: false, error: "JSON解析に失敗しました" }; }
  }
  function importPeerInsight(rawInput) {
    var card = null;
    if (typeof rawInput === "string") {
      var t = rawInput.trim();
      if (t.indexOf("SLC46-") === 0) { var d = decodeCollabCode(t); if (!d.ok) return d; card = d.card; }
      else { try { var p = JSON.parse(t), src = p && p.card ? p.card : p; if (!src || !src.insight) return { ok: false, error: "JSONカード形式が不正です" }; card = normalizeCard(src); } catch (_) { return { ok: false, error: "SLC46コードまたはJSONを指定してください" }; } }
    } else if (rawInput && typeof rawInput === "object" && rawInput.insight) card = normalizeCard(rawInput);
    else return { ok: false, error: "取り込み対象が不正です" };
    var st = loadCollabState(), exists = st.cards.some(function (x) { return x.cardId === card.cardId; });
    if (!exists) { st.cards.push(card); saveCollabState(st); }
    return { ok: true, added: !exists, duplicate: exists, card: card };
  }
  function reactToPeerCard(cardId, reactionType) {
    if (!{ nice: 1, helpful: 1, try: 1 }[reactionType]) return { ok: false, error: "許可されていないリアクションです" };
    var st = loadCollabState();
    for (var i = 0; i < st.cards.length; i++) {
      if (st.cards[i].cardId === cardId) {
        st.cards[i].reactions[reactionType] = (Number(st.cards[i].reactions[reactionType]) || 0) + 1;
        saveCollabState(st); return { ok: true, cardId: cardId, reactions: st.cards[i].reactions };
      }
    }
    return { ok: false, error: "対象カードが見つかりません" };
  }
  function adoptPeerIdeaToSrl(cardId) {
    var st = loadCollabState(), found = null;
    for (var i = 0; i < st.cards.length; i++) if (st.cards[i].cardId === cardId) { found = st.cards[i]; break; }
    if (!found) return { ok: false, error: "対象カードが見つかりません" };
    var srlLinked = false;
    if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.addSrlReflection === "function") {
      try {
        SL.V18Phase45Pro.addSrlReflection({ aspect: found.aspect, text: "【友だちの工夫(" + found.alias + ")】" + found.insight, nextStep: found.strategy });
        srlLinked = true;
      } catch (_) { void _; }
    }
    if (st.adoptedIds.indexOf(cardId) < 0) st.adoptedIds.push(cardId);
    saveCollabState(st);
    return { ok: true, cardId: cardId, srlLinked: srlLinked };
  }

  function installSaveTransferHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importAllData !== "function") return false;
    if (SL.V18SaveTransfer._p46SchoolMergeWrapped) return true;
    var orig = SL.V18SaveTransfer.importAllData;
    SL.V18SaveTransfer.importAllData = function (data, opts) {
      var prepared = data;
      if (!(opts && opts.overwrite) && data && data.localStorage && typeof data.localStorage === "object") {
        var nextLs = Object.assign({}, data.localStorage);
        if (nextLs[COLLAB_KEY]) nextLs[COLLAB_KEY] = JSON.stringify(mergeCollabState(loadCollabState(), safeParse(nextLs[COLLAB_KEY], DEFAULT_COLLAB_STATE)));
        if (nextLs[FAMILY_KEY]) nextLs[FAMILY_KEY] = JSON.stringify(mergeFamilyState(loadFamilyState(), safeParse(nextLs[FAMILY_KEY], DEFAULT_FAMILY_STATE)));
        prepared = Object.assign({}, data, { localStorage: nextLs });
      }
      return orig.call(this, prepared, opts);
    };
    SL.V18SaveTransfer._p46SchoolMergeWrapped = true; return true;
  }
  function runRuntimeSelfAudit() {
    var health = inspectStorageHealth(), unlocked = isTeacherUnlocked();
    if (!unlocked) clearTeacherMemory();
    var teacherGuardOk = unlocked ? true : (!teacherMemory.lastArchive && !teacherMemory.lastCsv && !teacherMemory.lastStorageReport);
    var col = loadCollabState();
    return { ok: teacherGuardOk && health.status !== "critical", teacherGuardOk: teacherGuardOk, storageStatus: health.status, storageUsagePct: health.usagePct, collabCardCount: col.cards.length, adoptedCount: col.adoptedIds.length };
  }
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style"); st.id = STYLE_ID;
    st.textContent = ".v18-p46-card{background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin:8px 0;color:#0f172a;font-size:13px;}.v18-p46-btn{display:inline-flex;align-items:center;gap:4px;padding:6px 11px;border-radius:8px;border:1px solid #0284c7;background:#0284c7;color:#fff;font-size:12px;font-weight:700;cursor:pointer;margin:3px 4px 3px 0;}.v18-p46-btn.sub{background:#fff;color:#0369a1;}.v18-p46-btn.warn{background:#ea580c;border-color:#c2410c;}.v18-p46-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.68);z-index:10046;display:flex;align-items:center;justify-content:center;padding:12px;}.v18-p46-modal-box{width:min(760px,96vw);max-height:88dvh;overflow:auto;background:#fff;color:#0f172a;border-radius:14px;padding:14px 16px;}";
    document.head.appendChild(st);
  }
  function closeFamilyCollabModal() {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return true; }
    return false;
  }
  function openFamilyCollabModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.closeAllPhase46Modals) { try { SL.V18Phase46RpgUxPro.closeAllPhase46Modals(MODAL_ID); } catch (_) { void _; } }
    closeFamilyCollabModal();
    var tab = initialTab === "collab" ? "collab" : "family";
    var bg = document.createElement("div"); bg.id = MODAL_ID; bg.className = "v18-p46-modal-bg";
    var box = document.createElement("div"); box.className = "v18-p46-modal-box";
    function renderBody() {
      var snap = collectStudentGrowthSnapshot(), fam = loadFamilyState(), col = loadCollabState(), hints = generateHomeEncouragementHints(snap);
      while (box.firstChild) box.removeChild(box.firstChild);
      var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
      var mkBtn = function (id, cls, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.className = cls; bt.id = id; bt.textContent = txt; return bt; };
      var mkB = function (txt) { var b = document.createElement("b"); b.textContent = String(txt); return b; };
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:10px;";
      hd.appendChild(mkB("🏠 家庭だより ＆ 🤝 匿名協働まなびあい"));
      hd.appendChild(mkBtn("v18-p46-fc-close", "v18-p46-btn sub", "✕ 閉じる"));
      box.appendChild(hd);
      var tRow = document.createElement("div"); tRow.style.marginBottom = "8px";
      tRow.appendChild(mkBtn("v18-p46-tab-fam", "v18-p46-btn" + (tab === "family" ? "" : " sub"), "🏠 持ち帰りシート"));
      tRow.appendChild(mkBtn("v18-p46-tab-col", "v18-p46-btn" + (tab === "collab" ? "" : " sub"), "🤝 匿名協働 (" + col.cards.length + ")"));
      box.appendChild(tRow);
      if (tab === "family") {
        var c1 = document.createElement("div"); c1.className = "v18-p46-card";
        c1.appendChild(mkB("おうちの方へひとこと"));
        var inp = document.createElement("input"); inp.id = "v18-p46-home-note"; inp.type = "text"; inp.value = String(fam.homeNote || ""); inp.style.cssText = "width:100%;margin-top:6px;padding:6px;";
        var lbl = document.createElement("label"); lbl.style.cssText = "display:block;margin-top:6px;";
        var chk = document.createElement("input"); chk.id = "v18-p46-ruby-chk"; chk.type = "checkbox"; chk.checked = !!fam.furigana;
        lbl.appendChild(chk); lbl.appendChild(mkTxt(" ふりがな付き"));
        c1.appendChild(inp); c1.appendChild(lbl); c1.appendChild(mkBtn("v18-p46-print-fam", "v18-p46-btn", "🖨️ A4持ち帰りシートを開く"));
        box.appendChild(c1);
        var c2 = document.createElement("div"); c2.className = "v18-p46-card";
        c2.appendChild(mkB("声かけヒント"));
        hints.forEach(function (x) {
          var hd2 = document.createElement("div"); hd2.style.marginTop = "6px";
          hd2.appendChild(mkB(x.title || "")); hd2.appendChild(document.createElement("br")); hd2.appendChild(mkTxt(x.prompt || ""));
          c2.appendChild(hd2);
        });
        box.appendChild(c2);
      } else {
        var c3 = document.createElement("div"); c3.className = "v18-p46-card";
        c3.appendChild(mkB("匿名カード作成（" + String(col.alias || "") + "）"));
        var mkInp = function (id, ph) { var el = document.createElement("input"); el.id = id; el.type = "text"; el.placeholder = ph; el.style.cssText = "width:100%;margin-top:4px;"; return el; };
        c3.appendChild(mkInp("v18-p46-c-unit", "単元名"));
        c3.appendChild(mkInp("v18-p46-c-insight", "気づいたこと・良い考え方"));
        c3.appendChild(mkInp("v18-p46-c-strategy", "工夫"));
        c3.appendChild(mkBtn("v18-p46-c-create", "v18-p46-btn", "✨ SLC46コード作成"));
        var out = document.createElement("div"); out.id = "v18-p46-c-code-out"; out.style.cssText = "word-break:break-all;font-size:11px;color:#0369a1;";
        c3.appendChild(out); box.appendChild(c3);
        var c4 = document.createElement("div"); c4.className = "v18-p46-card";
        c4.appendChild(mkB("SLC46取り込み"));
        c4.appendChild(mkInp("v18-p46-c-import", "SLC46-..."));
        c4.appendChild(mkBtn("v18-p46-c-import-btn", "v18-p46-btn", "📥 検証して取り込む"));
        var msg = document.createElement("span"); msg.id = "v18-p46-c-msg"; c4.appendChild(msg);
        box.appendChild(c4);
      }
      var c1 = box.querySelector("#v18-p46-fc-close"); if (c1) c1.addEventListener("click", closeFamilyCollabModal);
      var tf = box.querySelector("#v18-p46-tab-fam"); if (tf) tf.addEventListener("click", function () { tab = "family"; renderBody(); });
      var tc = box.querySelector("#v18-p46-tab-col"); if (tc) tc.addEventListener("click", function () { tab = "collab"; renderBody(); });
      var pf = box.querySelector("#v18-p46-print-fam");
      if (pf) pf.addEventListener("click", function () {
        var u = saveFamilyState({ furigana: !!(box.querySelector("#v18-p46-ruby-chk") || {}).checked, homeNote: (box.querySelector("#v18-p46-home-note") || {}).value });
        openPrint("おうちの方へ 成長だより", buildFamilyTakeHomePrintHtml({ furigana: u.furigana, homeNote: u.homeNote }), "star_lineage_family_" + ymd() + ".html");
      });
      var cb = box.querySelector("#v18-p46-c-create");
      if (cb) cb.addEventListener("click", function () {
        var r = createPeerInsightCard({ unit: (box.querySelector("#v18-p46-c-unit") || {}).value, insight: (box.querySelector("#v18-p46-c-insight") || {}).value, strategy: (box.querySelector("#v18-p46-c-strategy") || {}).value });
        if (r.ok) { renderBody(); var o = box.querySelector("#v18-p46-c-code-out"); if (o) o.textContent = r.code; }
      });
      var ib = box.querySelector("#v18-p46-c-import-btn");
      if (ib) ib.addEventListener("click", function () {
        var r = importPeerInsight((box.querySelector("#v18-p46-c-import") || {}).value);
        if (r.ok) renderBody(); else { var m = box.querySelector("#v18-p46-c-msg"); if (m) m.textContent = " ⚠️ " + r.error; }
      });
    }
    renderBody(); bg.appendChild(box); document.body.appendChild(bg); return true;
  }
  function renderStudentPanel() {
    if (typeof document === "undefined") return false;
    var root = document.getElementById("v18-p39-portfolio-root"); if (!root) return false;
    ensureStyles();
    var p = document.getElementById(STUDENT_PANEL_ID);
    if (!p) { p = document.createElement("div"); p.id = STUDENT_PANEL_ID; p.className = "v18-p46-card"; root.appendChild(p); }
    while (p.firstChild) p.removeChild(p.firstChild);
    var _pb = document.createElement("b"); _pb.textContent = "🏠 おうちだより ＆ 🤝 みんなで学ぶ"; p.appendChild(_pb);
    var _pd = document.createElement("div");
    var _bf = document.createElement("button"); _bf.type = "button"; _bf.className = "v18-p46-btn"; _bf.id = "v18-p46-open-fam-btn"; _bf.textContent = "🏠 家庭だより";
    var _bc = document.createElement("button"); _bc.type = "button"; _bc.className = "v18-p46-btn sub"; _bc.id = "v18-p46-open-col-btn"; _bc.textContent = "🤝 匿名協働";
    _pd.appendChild(_bf); _pd.appendChild(_bc); p.appendChild(_pd);
    var b1 = p.querySelector("#v18-p46-open-fam-btn"); if (b1) b1.addEventListener("click", function () { openFamilyCollabModal("family"); });
    var b2 = p.querySelector("#v18-p46-open-col-btn"); if (b2) b2.addEventListener("click", function () { openFamilyCollabModal("collab"); });
    return true;
  }
  function renderTeacherLifecyclePanel() {
    if (typeof document === "undefined") return false;
    var ex = document.getElementById(TEACHER_PANEL_ID);
    if (!isTeacherUnlocked()) { clearTeacherMemory(); if (ex && ex.parentNode) ex.parentNode.removeChild(ex); return false; }
    var host = document.getElementById("v18-p39-teacher-dashboard"); if (!host) return false;
    ensureStyles();
    if (!ex) { ex = document.createElement("div"); ex.id = TEACHER_PANEL_ID; ex.className = "v18-p46-card"; host.appendChild(ex); }
    var h = inspectStorageHealth();
    while (ex.firstChild) ex.removeChild(ex.firstChild);
    var _eb = document.createElement("b"); _eb.textContent = "🗂️ 年度更新アーカイブ ＆ 容量メンテナンス（認証済み教員専用）"; ex.appendChild(_eb);
    var _ed = document.createElement("div"); _ed.style.fontSize = "12px"; _ed.textContent = "使用率: " + String(h.usagePct) + "% (" + String(h.totalKb) + "KB)"; ex.appendChild(_ed);
    var _mkTb = function (id, cls, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.className = cls; bt.id = id; bt.textContent = txt; return bt; };
    ex.appendChild(_mkTb("v18-p46-tc-archive", "v18-p46-btn", "📦 匿名JSON"));
    ex.appendChild(_mkTb("v18-p46-tc-csv", "v18-p46-btn sub", "📊 引き継ぎCSV"));
    ex.appendChild(_mkTb("v18-p46-tc-print", "v18-p46-btn sub", "🖨️ A4サマリー"));
    ex.appendChild(_mkTb("v18-p46-tc-compact", "v18-p46-btn warn", "🧹 安全圧縮"));
    var bA = ex.querySelector("#v18-p46-tc-archive"); if (bA) bA.addEventListener("click", function () { var r = buildYearRolloverArchive(); if (r.ok) downloadText("star_lineage_year_archive_" + ymd() + ".json", JSON.stringify(r.archive, null, 2), "application/json;charset=utf-8"); });
    var bC = ex.querySelector("#v18-p46-tc-csv"); if (bC) bC.addEventListener("click", function () { var r = buildYearRolloverArchive(); if (r.ok) downloadText("star_lineage_handover_" + ymd() + ".csv", buildYearHandoverCsv(r.archive), "text/csv;charset=utf-8"); });
    var bP = ex.querySelector("#v18-p46-tc-print"); if (bP) bP.addEventListener("click", function () { var r = buildYearRolloverArchive(); if (r.ok) openPrint("年度引き継ぎサマリー", buildYearHandoverPrintHtml(r.archive)); });
    var bM = ex.querySelector("#v18-p46-tc-compact"); if (bM) bM.addEventListener("click", function () { runSafeStorageMaintenance(); renderTeacherLifecyclePanel(); });
    return true;
  }
  function handleKeyDown(ev) {
    if (!ev || ev.key !== "Escape") return;
    var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    if (document.getElementById(MODAL_ID)) { closeFamilyCollabModal(); if (ev.stopPropagation) ev.stopPropagation(); }
  }
  function installHooks() {
    ensureStyles(); installSaveTransferHook();
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("keydown", handleKeyDown, true);
    if (!mountTimer) mountTimer = setTimeout(function () { mountTimer = null; installSaveTransferHook(); renderStudentPanel(); renderTeacherLifecyclePanel(); }, 200);
  }

  SL.V18Phase46SchoolPro = {
    _ver: 1, COLLAB_KEY: COLLAB_KEY, FAMILY_KEY: FAMILY_KEY, ARCHIVE_META_KEY: ARCHIVE_META_KEY, MIKATA_ASPECTS: MIKATA_ASPECTS,
    esc: esc, isTeacherUnlocked: isTeacherUnlocked, clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasArchive: !!teacherMemory.lastArchive, hasCsv: !!teacherMemory.lastCsv, hasStorageReport: !!teacherMemory.lastStorageReport }; },
    inspectStorageHealth: inspectStorageHealth, runSafeStorageMaintenance: runSafeStorageMaintenance,
    buildYearRolloverArchive: buildYearRolloverArchive, buildYearHandoverCsv: buildYearHandoverCsv, buildYearHandoverPrintHtml: buildYearHandoverPrintHtml,
    loadFamilyState: loadFamilyState, saveFamilyState: saveFamilyState, mergeFamilyState: mergeFamilyState,
    collectStudentGrowthSnapshot: collectStudentGrowthSnapshot, generateHomeEncouragementHints: generateHomeEncouragementHints, buildFamilyTakeHomePrintHtml: buildFamilyTakeHomePrintHtml,
    sanitizePeerText: sanitizePeerText, loadCollabState: loadCollabState, saveCollabState: saveCollabState, mergeCollabState: mergeCollabState,
    createPeerInsightCard: createPeerInsightCard, encodeCollabCode: encodeCollabCode, decodeCollabCode: decodeCollabCode,
    importPeerInsight: importPeerInsight, reactToPeerCard: reactToPeerCard, adoptPeerIdeaToSrl: adoptPeerIdeaToSrl,
    openFamilyCollabModal: openFamilyCollabModal, closeFamilyCollabModal: closeFamilyCollabModal,
    renderStudentPanel: renderStudentPanel, renderTeacherLifecyclePanel: renderTeacherLifecyclePanel,
    runRuntimeSelfAudit: runRuntimeSelfAudit, syncNow: function () { installSaveTransferHook(); renderStudentPanel(); renderTeacherLifecyclePanel(); }
  };
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", installHooks, { once: true });
  else installHooks();
})();
