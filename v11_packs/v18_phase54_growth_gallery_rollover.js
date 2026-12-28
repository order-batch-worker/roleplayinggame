/* ============================================================================
 * Star Lineage DX - Phase 54:
 *   54a: Term Growth Portfolio, Teacher Shoken Draft/CSV & SLCFG54 Share
 *   54b: 10-Subject Paper-Note Cross Gallery, 2-Note Compare & Storage Manager
 *   54c: Year-End Rollover Backup/Restore (Checksum Verified) & Safe Purge
 * Local-only / Zero external API / Non-destructive / Teacher-data strict guard
 * ============================================================================ */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = g.SL = g.SL || {};
  if (SL.V18Phase54GrowthGalleryRollover && SL.V18Phase54GrowthGalleryRollover._ver >= 1) return;

  var P52_STORAGE_KEY = "sl_v18_p52_home_eval_v1";
  var P53_STORAGE_KEY = "sl_v18_p53_parent_note_tags_v1";
  var P54_STORAGE_KEY = "sl_v18_p54_growth_gallery_v1";
  var MODAL_ID = "v18-p54-modal";
  var SHARE_PREFIX = "SLCFG54:";
  var ROLLOVER_SCHEMA = "SL_ROLLOVER_BUNDLE_V1";

  var SUBJECTS_10 = [
    "国語", "社会", "数学", "理科", "音楽",
    "美術", "保健体育", "技術", "家庭", "英語"
  ];

  var NONCOG_KEYS = [
    "autonomy", "strategyFlex", "gritComeback", "resilience",
    "curiosity", "metaCalib", "externalization", "classBridge"
  ];

  var NONCOG_LABELS = {
    autonomy: { teacher: "自律・自己決定力", student: "自分で選んで決める力" },
    strategyFlex: { teacher: "方略の柔軟性・自己調整力", student: "やり方を工夫して変える力" },
    gritComeback: { teacher: "粘り強さ・再開力", student: "コツコツ続ける・戻ってくる力" },
    resilience: { teacher: "レジリエンス（失敗からの回復力）", student: "まちがいから立て直す力" },
    curiosity: { teacher: "知的好奇心・探究志向", student: "「なぜ？」を見つける力" },
    metaCalib: { teacher: "メタ認知キャリブレーション", student: "自分の力を正しく見る目" },
    externalization: { teacher: "外化・構造化力", student: "自分の言葉でまとめる力" },
    classBridge: { teacher: "授業・他者往還志向", student: "授業や仲間につなげる力" }
  };

  var TEACHER_FORBIDDEN_KEYS = [
    "teacherSummary", "teacherMemo", "teacherNote", "teacherComment",
    "teacherEval", "teacherDraft", "teacherNiceDomains", "staffMemo",
    "staffOnly", "shoken", "teacher_summary", "shokenDraft"
  ];

  var _teacherSession = { unlocked: false, draftCache: "", csvCache: "" };
  var _escBound = false;

  function isHomeStudyEdition() {
    try {
      if (SL._HOME_STUDY_ONLY === true || g.__SL_HOME_STUDY_EDITION__ === true) return true;
      if (typeof location !== "undefined" && location && String(location.pathname || "").indexOf("home_study") >= 0) return true;
    } catch (e) { void e; }
    return false;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeCsvCell(v) {
    var s = String(v == null ? "" : v).replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
    if (/^[=+\-@\t]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }

  function toBase64Url(str) {
    var utf8 = unescape(encodeURIComponent(String(str || "")));
    var b64;
    if (typeof btoa === "function") {
      b64 = btoa(utf8);
    } else if (typeof Buffer !== "undefined") {
      b64 = Buffer.from(String(str || ""), "utf8").toString("base64");
    } else {
      throw new Error("base64_unavailable");
    }
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function fromBase64Url(b64url) {
    var b64 = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    if (typeof atob === "function") {
      return decodeURIComponent(escape(atob(b64)));
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
    throw new Error("base64_unavailable");
  }

  function normalizeSubject10(raw) {
    if (SL.V18Phase52HomeEvalFeedbackPro && typeof SL.V18Phase52HomeEvalFeedbackPro.normalizeSubject10 === "function") {
      try {
        var r = SL.V18Phase52HomeEvalFeedbackPro.normalizeSubject10(raw);
        if (SUBJECTS_10.indexOf(r) >= 0) return r;
      } catch (e) { void e; }
    }
    var s = String(raw || "").trim();
    if (SUBJECTS_10.indexOf(s) >= 0) return s;
    if (/国|漢字|読解|作文/.test(s)) return "国語";
    if (/社|地理|歴史|公民/.test(s)) return "社会";
    if (/数|算/.test(s)) return "数学";
    if (/理|科学|実験/.test(s)) return "理科";
    if (/音/.test(s)) return "音楽";
    if (/美|図工/.test(s)) return "美術";
    if (/体|保健/.test(s)) return "保健体育";
    if (/技術|プログラム|情報|設計|木工|栽培/.test(s)) return "技術";
    if (/家庭|調理|衣食住|裁縫|消費/.test(s)) return "家庭";
    if (/英|外国語/.test(s)) return "英語";
    return "数学";
  }

  function stripTeacherFields(val) {
    if (val == null || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(stripTeacherFields);
    var out = {};
    var keys = Object.keys(val);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var lk = k.toLowerCase();
      if (TEACHER_FORBIDDEN_KEYS.indexOf(k) >= 0 || lk.indexOf("teacher") >= 0 || lk.indexOf("shoken") >= 0 || lk.indexOf("staff") >= 0) {
        continue;
      }
      out[k] = stripTeacherFields(val[k]);
    }
    return out;
  }

  function defaultP54State() {
    return {
      ver: 1,
      moyamoyaLinks: [],
      receivedShares54: [],
      rolloverArchives: [],
      purgedImageMap: {},
      lastBackupAt: ""
    };
  }

  function loadP54State() {
    try {
      if (typeof localStorage === "undefined") return defaultP54State();
      var raw = localStorage.getItem(P54_STORAGE_KEY);
      if (!raw) return defaultP54State();
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return defaultP54State();
      var def = defaultP54State();
      p.moyamoyaLinks = Array.isArray(p.moyamoyaLinks) ? p.moyamoyaLinks : def.moyamoyaLinks;
      p.receivedShares54 = Array.isArray(p.receivedShares54) ? p.receivedShares54 : def.receivedShares54;
      p.rolloverArchives = Array.isArray(p.rolloverArchives) ? p.rolloverArchives : def.rolloverArchives;
      p.purgedImageMap = (p.purgedImageMap && typeof p.purgedImageMap === "object") ? p.purgedImageMap : {};
      return p;
    } catch (_) {
      return defaultP54State();
    }
  }

  function saveP54State(st) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(P54_STORAGE_KEY, JSON.stringify(st));
      }
    } catch (e) { void e; }
    return st;
  }

  function clearP54State() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(P54_STORAGE_KEY);
    } catch (e) { void e; }
  }

  function readJsonLS(key, fallback) {
    try {
      if (typeof localStorage === "undefined") return fallback;
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function readP52Safe(allowTeacher) {
    var raw = readJsonLS(P52_STORAGE_KEY, { logs: [], weeklyBoard: {}, nonCog: {} });
    return (allowTeacher && !isHomeStudyEdition()) ? raw : stripTeacherFields(raw);
  }

  function readP53Safe() {
    return stripTeacherFields(readJsonLS(P53_STORAGE_KEY, { noteTags: [], receivedShares: [] }));
  }

  function extractLogScore(log) {
    if (!log || typeof log !== "object") return 0;
    if (typeof log.totalScore === "number") return log.totalScore;
    if (typeof log.score === "number") return log.score;
    if (log.evalResult && typeof log.evalResult.totalScore === "number") return log.evalResult.totalScore;
    if (log.domains && typeof log.domains === "object") {
      var vals = Object.keys(log.domains).map(function (k) {
        var d = log.domains[k];
        return typeof d === "number" ? d : (d && typeof d.score === "number" ? d.score : 0);
      }).filter(function (n) { return n > 0; });
      if (vals.length) {
        return Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
      }
    }
    return 60;
  }

  function avgNum(arr) {
    if (!arr.length) return 0;
    return Math.round((arr.reduce(function (a, b) { return a + b; }, 0) / arr.length) * 10) / 10;
  }

  /* ==========================================================================
   * 54a: Term Growth Portfolio (Entry -> Mid -> Exit), Teacher Shoken & SLCFG54
   * ========================================================================== */
  function buildTermGrowthPortfolio(opts) {
    var o = opts || {};
    var p52 = readP52Safe(false);
    var p53 = readP53Safe();
    var p54 = loadP54State();
    var logs = Array.isArray(p52.logs) ? p52.logs.slice() : [];
    var noteTags = Array.isArray(p53.noteTags) ? p53.noteTags.slice() : [];

    logs.sort(function (a, b) {
      return String(a.createdAt || a.date || "").localeCompare(String(b.createdAt || b.date || ""));
    });

    var n = logs.length;
    var cut1 = n >= 3 ? Math.floor(n / 3) : (n >= 1 ? 1 : 0);
    var cut2 = n >= 3 ? Math.floor((n * 2) / 3) : (n >= 2 ? 2 : cut1);
    var entryLogs = logs.slice(0, cut1);
    var midLogs = logs.slice(cut1, cut2);
    var exitLogs = logs.slice(cut2);
    if (n === 1) { exitLogs = entryLogs.slice(); }
    if (n === 2) { exitLogs = logs.slice(1); midLogs = []; }

    var entryAvg = avgNum(entryLogs.map(extractLogScore));
    var midAvg = avgNum(midLogs.map(extractLogScore));
    var exitAvg = avgNum(exitLogs.map(extractLogScore));
    var growthDelta = Math.round((exitAvg - entryAvg) * 10) / 10;

    var subjectCounts = {};
    var viewpointFreq = {};
    for (var si = 0; si < SUBJECTS_10.length; si++) subjectCounts[SUBJECTS_10[si]] = 0;

    for (var i = 0; i < logs.length; i++) {
      var s10 = normalizeSubject10(logs[i].subject || logs[i].subject10);
      subjectCounts[s10] = (subjectCounts[s10] || 0) + 1;
    }
    for (var j = 0; j < noteTags.length; j++) {
      var ns10 = normalizeSubject10(noteTags[j].subject);
      subjectCounts[ns10] = (subjectCounts[ns10] || 0) + 1;
      var vps = Array.isArray(noteTags[j].viewpoints) ? noteTags[j].viewpoints : [];
      for (var k = 0; k < vps.length; k++) {
        var vp = String(vps[k] || "").trim();
        if (vp) viewpointFreq[vp] = (viewpointFreq[vp] || 0) + 1;
      }
    }

    var topViewpoints = Object.keys(viewpointFreq)
      .map(function (vp) { return { text: vp, count: viewpointFreq[vp] }; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 5);

    var nonCog = p52.nonCog || {};
    var nonCogRanking = NONCOG_KEYS.map(function (k) {
      return {
        key: k,
        score: typeof nonCog[k] === "number" ? nonCog[k] : 50,
        studentLabel: NONCOG_LABELS[k].student
      };
    }).sort(function (a, b) { return b.score - a.score; });

    var topStrength = nonCogRanking[0] || { key: "autonomy", score: 50, studentLabel: NONCOG_LABELS.autonomy.student };
    var nextEdge = nonCogRanking[nonCogRanking.length - 1] || { key: "classBridge", score: 50, studentLabel: NONCOG_LABELS.classBridge.student };

    return {
      schema: "SL_TERM_GROWTH_PORTFOLIO_V1",
      generatedAt: new Date().toISOString(),
      termLabel: String(o.termLabel || "今学期のあゆみ").slice(0, 40),
      studentAlias: String(o.studentAlias || "学習者").slice(0, 30),
      teacherDataStripped: true,
      totals: {
        logCount: logs.length,
        noteTagCount: noteTags.length,
        moyamoyaLinkCount: p54.moyamoyaLinks.length,
        archiveCount: p54.rolloverArchives.length
      },
      stages: {
        entry: { count: entryLogs.length, avgScore: entryAvg },
        mid: { count: midLogs.length, avgScore: midAvg },
        exit: { count: exitLogs.length, avgScore: exitAvg },
        growthDelta: growthDelta
      },
      subjectCounts: subjectCounts,
      topViewpoints: topViewpoints,
      nonCogSummary: {
        topStrength: topStrength,
        nextEdge: nextEdge,
        axes: nonCogRanking
      },
      weeklyTarget: p52.weeklyBoard && p52.weeklyBoard.target ? String(p52.weeklyBoard.target).slice(0, 120) : ""
    };
  }

  function unlockTeacherMode(pass) {
    if (isHomeStudyEdition()) {
      _teacherSession.unlocked = false;
      _teacherSession.draftCache = "";
      _teacherSession.csvCache = "";
      return { ok: false, blocked: true, reason: "home_study_edition_blocked" };
    }
    var p = String(pass == null ? "" : pass).trim();
    if (!p) return { ok: false, blocked: false, reason: "empty_pass" };
    _teacherSession.unlocked = true;
    return { ok: true, unlocked: true };
  }

  function relockTeacherMode() {
    _teacherSession.unlocked = false;
    _teacherSession.draftCache = "";
    _teacherSession.csvCache = "";
    return { ok: true, unlocked: false, wiped: true };
  }

  function isTeacherUnlocked() {
    return !isHomeStudyEdition() && _teacherSession.unlocked === true;
  }

  function buildTeacherShokenDraft(opts) {
    if (isHomeStudyEdition()) {
      return { blocked: true, reason: "home_study_edition_blocked", draft: "", aspects: null };
    }
    var o = opts || {};
    var pf = buildTermGrowthPortfolio(o);
    var topAxisKey = pf.nonCogSummary.topStrength.key;
    var edgeAxisKey = pf.nonCogSummary.nextEdge.key;
    var topTeacherAxis = (NONCOG_LABELS[topAxisKey] && NONCOG_LABELS[topAxisKey].teacher) || "主体的な学習態度";
    var edgeTeacherAxis = (NONCOG_LABELS[edgeAxisKey] && NONCOG_LABELS[edgeAxisKey].teacher) || "授業との往還";
    var activeSubjects = SUBJECTS_10.filter(function (s) { return (pf.subjectCounts[s] || 0) > 0; });
    var topVp = pf.topViewpoints.length ? pf.topViewpoints[0].text : "教科の見方・考え方";
    var deltaStr = (pf.stages.growthDelta >= 0 ? "+" : "") + pf.stages.growthDelta + "pt";

    var aspects = {
      knowledgeSkill: "単元入口(" + pf.stages.entry.avgScore + "pt)から出口(" + pf.stages.exit.avgScore + "pt)へ推移(" + deltaStr + ")。計" + pf.totals.logCount + "件の家庭学習で基礎定着を図った。",
      thinkingExpression: "紙ノート記録" + pf.totals.noteTagCount + "件において「" + topVp + "」などを意識して自分の言葉で整理しようとする姿が見られた。",
      attitudeAgency: "非認知プロファイルでは「" + topTeacherAxis + "」が強みとして表れている。今後は「" + edgeTeacherAxis + "」を授業場面へさらに接続したい。"
    };

    var draft =
      "【" + pf.termLabel + " 所見下書き（個人内形成的見取り）】\n" +
      "対象教科: " + (activeSubjects.length ? activeSubjects.join("・") : "記録準備中") + "\n" +
      "1) 知識・技能: " + aspects.knowledgeSkill + "\n" +
      "2) 思考・判断・表現: " + aspects.thinkingExpression + "\n" +
      "3) 主体的に学習に取り組む態度: " + aspects.attitudeAgency;

    _teacherSession.draftCache = draft;
    return {
      blocked: false,
      termLabel: pf.termLabel,
      aspects: aspects,
      draft: draft,
      portfolio: pf
    };
  }

  function exportTeacherPortfolioCsv(opts) {
    if (isHomeStudyEdition()) {
      return { blocked: true, reason: "home_study_edition_blocked", csv: "" };
    }
    var o = opts || {};
    var res = buildTeacherShokenDraft(o);
    var pf = res.portfolio;
    var header = [
      "term", "student_alias", "log_count", "note_tag_count",
      "entry_avg", "mid_avg", "exit_avg", "growth_delta",
      "top_noncog_teacher", "next_edge_teacher", "top_viewpoint", "shoken_draft"
    ];
    var row = [
      pf.termLabel,
      pf.studentAlias,
      pf.totals.logCount,
      pf.totals.noteTagCount,
      pf.stages.entry.avgScore,
      pf.stages.mid.avgScore,
      pf.stages.exit.avgScore,
      pf.stages.growthDelta,
      NONCOG_LABELS[pf.nonCogSummary.topStrength.key].teacher,
      NONCOG_LABELS[pf.nonCogSummary.nextEdge.key].teacher,
      pf.topViewpoints.length ? pf.topViewpoints[0].text : "",
      res.draft
    ];
    var csv = "\uFEFF" + header.map(safeCsvCell).join(",") + "\n" + row.map(safeCsvCell).join(",") + "\n";
    _teacherSession.csvCache = csv;
    return { blocked: false, csv: csv, filename: "star_lineage_p54_teacher_portfolio.csv" };
  }

  function buildTermAyumiA4Html(opts) {
    var pf = stripTeacherFields(buildTermGrowthPortfolio(opts));
    var subjRows = SUBJECTS_10.map(function (s) {
      var cnt = pf.subjectCounts[s] || 0;
      return "<tr><td>" + escHtml(s) + "</td><td style='text-align:right;'>" + cnt + " 件</td></tr>";
    }).join("");
    var vpList = pf.topViewpoints.length
      ? pf.topViewpoints.map(function (v) { return "<li>" + escHtml(v.text) + "（" + v.count + "回）</li>"; }).join("")
      : "<li>これから紙ノートタグを記録すると表示されます</li>";
    var deltaSign = pf.stages.growthDelta >= 0 ? "+" : "";

    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'>" +
      "<title>" + escHtml(pf.termLabel) + " 成長ポートフォリオ</title>" +
      "<style>body{font-family:sans-serif;color:#1e293b;margin:18mm;line-height:1.6;}h1{font-size:18pt;border-bottom:2px solid #0284c7;padding-bottom:6px;}table{width:100%;border-collapse:collapse;margin:10px 0;}th,td{border:1px solid #cbd5e1;padding:6px 8px;font-size:10pt;}th{background:#f1f5f9;}.box{border:1px solid #94a3b8;border-radius:8px;padding:10px 12px;margin:10px 0;background:#f8fafc;}</style>" +
      "</head><body>" +
      "<h1>星渡りの系譜 " + escHtml(pf.termLabel) + "（本人・保護者向けA4シート）</h1>" +
      "<div class='box'><b>なまえ:</b> " + escHtml(pf.studentAlias) +
      " ／ <b>家庭学習ログ:</b> " + pf.totals.logCount + "件 ／ <b>紙ノートタグ:</b> " + pf.totals.noteTagCount + "件</div>" +
      "<div class='box'><b>入口 → 途中 → 出口ののび:</b> " +
      pf.stages.entry.avgScore + "pt → " + pf.stages.mid.avgScore + "pt → " + pf.stages.exit.avgScore + "pt" +
      "（変化: <b>" + deltaSign + pf.stages.growthDelta + "pt</b>）<br>" +
      "<b>いちばん光っていた力:</b> " + escHtml(pf.nonCogSummary.topStrength.studentLabel) +
      " ／ <b>つぎに伸ばしたい力:</b> " + escHtml(pf.nonCogSummary.nextEdge.studentLabel) + "</div>" +
      "<h2>よく使った「見方・考え方」</h2><ul>" + vpList + "</ul>" +
      "<h2>全10教科のとりくみ件数（技術・家庭分離）</h2>" +
      "<table><thead><tr><th>教科</th><th>件数</th></tr></thead><tbody>" + subjRows + "</tbody></table>" +
      "<div style='font-size:9pt;color:#64748b;margin-top:12px;'>※完全ローカル生成・教員所見データは含まれません。</div>" +
      "<" + "/body><" + "/html>";
  }

  function encodeShareCode54(opts) {
    var pf = stripTeacherFields(buildTermGrowthPortfolio(opts));
    var payload = stripTeacherFields({
      v: 54,
      t: pf.termLabel,
      a: pf.studentAlias,
      lc: pf.totals.logCount,
      nc: pf.totals.noteTagCount,
      en: pf.stages.entry.avgScore,
      mi: pf.stages.mid.avgScore,
      ex: pf.stages.exit.avgScore,
      gd: pf.stages.growthDelta,
      ts: pf.nonCogSummary.topStrength.key,
      ne: pf.nonCogSummary.nextEdge.key,
      vp: pf.topViewpoints.slice(0, 3).map(function (x) { return x.text; }),
      sc: pf.subjectCounts
    });
    var json = JSON.stringify(payload);
    var b64 = toBase64Url(json);
    var sum = fnv1aHex(b64);
    return {
      code: SHARE_PREFIX + b64 + "." + sum,
      checksum: sum,
      teacherDataStripped: true,
      payload: payload
    };
  }

  function decodeShareCode54(code) {
    var raw = String(code || "").trim();
    if (raw.indexOf(SHARE_PREFIX) !== 0) {
      return { ok: false, error: "invalid_prefix" };
    }
    var body = raw.slice(SHARE_PREFIX.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var b64 = body.slice(0, dot);
    var sum = body.slice(dot + 1);
    if (fnv1aHex(b64) !== sum) {
      return { ok: false, error: "checksum_mismatch" };
    }
    try {
      var parsed = JSON.parse(fromBase64Url(b64));
      if (!parsed || parsed.v !== 54) return { ok: false, error: "invalid_version" };
      return { ok: true, checksum: sum, payload: stripTeacherFields(parsed) };
    } catch (e) {
      return { ok: false, error: "decode_failed" };
    }
  }

  function importShareCode54(code) {
    var dec = decodeShareCode54(code);
    if (!dec.ok) return dec;
    var st = loadP54State();
    st.receivedShares54.push({
      receivedAt: new Date().toISOString(),
      checksum: dec.checksum,
      payload: dec.payload
    });
    if (st.receivedShares54.length > 50) st.receivedShares54 = st.receivedShares54.slice(-50);
    saveP54State(st);
    return { ok: true, count: st.receivedShares54.length, payload: dec.payload };
  }

  /* ==========================================================================
   * 54b: 10-Subject Paper-Note Cross Gallery, Compare, Moyamoya & Storage Mgr
   * ========================================================================== */
  function collectUnifiedNotes() {
    var p53 = readP53Safe();
    var p52 = readP52Safe(false);
    var p54 = loadP54State();
    var linkById = {};
    for (var li = 0; li < p54.moyamoyaLinks.length; li++) {
      var lk = p54.moyamoyaLinks[li];
      if (lk && lk.noteId) linkById[lk.noteId] = lk.moyamoya;
    }

    var notes = [];
    var seen = {};
    var tags = Array.isArray(p53.noteTags) ? p53.noteTags : [];
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      var id = String(t.id || ("p53_" + i));
      seen[id] = true;
      var purgedInfo = p54.purgedImageMap[id] || null;
      var photo = purgedInfo ? "" : String(t.photoDataUrl || t.imageDataUrl || "");
      notes.push({
        id: id,
        source: "p53",
        subject: normalizeSubject10(t.subject),
        unit: String(t.unit || ""),
        viewpoints: Array.isArray(t.viewpoints) ? t.viewpoints.slice() : [],
        memo: String(t.memo || t.caption || ""),
        moyamoya: linkById[id] || String(t.moyamoya || ""),
        photoDataUrl: photo,
        thumbMeta: purgedInfo || (t.thumbMeta || null),
        imagePurged: !!purgedInfo,
        createdAt: String(t.createdAt || t.updatedAt || "")
      });
    }

    var logs = Array.isArray(p52.logs) ? p52.logs : [];
    for (var j = 0; j < logs.length; j++) {
      var lg = logs[j];
      var hasPhoto = !!(lg && (lg.paperNotePhoto || lg.photoDataUrl || (lg.paperNote && lg.paperNote.photoDataUrl)));
      var hasMoya = !!(lg && (lg.questionText || lg.moyamoya));
      if (!hasPhoto && !hasMoya) continue;
      var lid = String(lg.id || ("p52_log_" + j));
      if (seen[lid]) continue;
      var purgedLog = p54.purgedImageMap[lid] || null;
      var rawPhoto = purgedLog ? "" : String(lg.paperNotePhoto || lg.photoDataUrl || (lg.paperNote && lg.paperNote.photoDataUrl) || "");
      notes.push({
        id: lid,
        source: "p52",
        subject: normalizeSubject10(lg.subject || lg.subject10),
        unit: String(lg.unit || ""),
        viewpoints: Array.isArray(lg.viewpoints) ? lg.viewpoints.slice() : [],
        memo: String(lg.reflection || lg.memo || ""),
        moyamoya: linkById[lid] || String(lg.questionText || lg.moyamoya || ""),
        photoDataUrl: rawPhoto,
        thumbMeta: purgedLog || null,
        imagePurged: !!purgedLog,
        createdAt: String(lg.createdAt || lg.date || "")
      });
    }

    notes.sort(function (a, b) {
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    });
    return notes;
  }

  function queryPaperNoteGallery(filter) {
    var f = filter || {};
    var all = collectUnifiedNotes();
    var targetSubj = f.subject && f.subject !== "ALL" ? normalizeSubject10(f.subject) : "";
    var kw = String(f.keyword || "").trim().toLowerCase();
    var vpKw = String(f.viewpoint || "").trim().toLowerCase();
    var onlyMoyamoya = !!f.onlyMoyamoya;

    var filtered = all.filter(function (item) {
      if (targetSubj && item.subject !== targetSubj) return false;
      if (onlyMoyamoya && !String(item.moyamoya || "").trim()) return false;
      if (vpKw) {
        var vpHit = item.viewpoints.some(function (v) { return String(v).toLowerCase().indexOf(vpKw) >= 0; });
        if (!vpHit) return false;
      }
      if (kw) {
        var hay = (item.unit + " " + item.memo + " " + item.moyamoya + " " + item.viewpoints.join(" ")).toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      return true;
    });

    var bySubject = {};
    for (var si = 0; si < SUBJECTS_10.length; si++) bySubject[SUBJECTS_10[si]] = 0;
    for (var i = 0; i < all.length; i++) {
      bySubject[all[i].subject] = (bySubject[all[i].subject] || 0) + 1;
    }
    return {
      total: all.length,
      matched: filtered.length,
      bySubject: bySubject,
      items: filtered
    };
  }

  function comparePaperNotes(idA, idB) {
    var all = collectUnifiedNotes();
    var a = null, b = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === idA) a = all[i];
      if (all[i].id === idB) b = all[i];
    }
    if (!a || !b) return { ok: false, error: "note_not_found" };
    var setA = {};
    a.viewpoints.forEach(function (v) { setA[v] = true; });
    var addedViewpoints = b.viewpoints.filter(function (v) { return !setA[v]; });
    var commonViewpoints = b.viewpoints.filter(function (v) { return !!setA[v]; });
    return {
      ok: true,
      before: a,
      after: b,
      sameSubject: a.subject === b.subject,
      addedViewpoints: addedViewpoints,
      commonViewpoints: commonViewpoints,
      memoCharDelta: String(b.memo || "").length - String(a.memo || "").length
    };
  }

  function linkNoteToMoyamoya(noteId, moyamoyaText) {
    var nid = String(noteId || "").trim();
    var txt = String(moyamoyaText || "").trim().slice(0, 200);
    if (!nid || !txt) return { ok: false, error: "invalid_args" };
    var st = loadP54State();
    var found = false;
    for (var i = 0; i < st.moyamoyaLinks.length; i++) {
      if (st.moyamoyaLinks[i].noteId === nid) {
        st.moyamoyaLinks[i].moyamoya = txt;
        st.moyamoyaLinks[i].updatedAt = new Date().toISOString();
        found = true;
        break;
      }
    }
    if (!found) {
      st.moyamoyaLinks.push({ noteId: nid, moyamoya: txt, updatedAt: new Date().toISOString() });
    }
    saveP54State(st);
    return { ok: true, noteId: nid, moyamoya: txt, linkCount: st.moyamoyaLinks.length };
  }

  function getGalleryMoyamoyaBridge() {
    var res = queryPaperNoteGallery({ onlyMoyamoya: true });
    return {
      count: res.matched,
      pickups: res.items.slice(0, 8).map(function (n) {
        return {
          noteId: n.id,
          subject: n.subject,
          unit: n.unit,
          moyamoya: n.moyamoya,
          viewpoints: n.viewpoints
        };
      })
    };
  }

  function estimateImageStorageStats(customNotes) {
    var items = Array.isArray(customNotes) ? customNotes : collectUnifiedNotes();
    var totalBytes = 0;
    var photoCount = 0;
    var purgedCount = 0;
    var largestId = "";
    var largestBytes = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.imagePurged) purgedCount++;
      var url = String(it.photoDataUrl || "");
      if (!url) continue;
      photoCount++;
      var bytes = Math.round(url.length * 0.75);
      totalBytes += bytes;
      if (bytes > largestBytes) {
        largestBytes = bytes;
        largestId = it.id;
      }
    }
    var kb = Math.round((totalBytes / 1024) * 10) / 10;
    var status = kb >= 3072 ? "pressure" : (kb >= 1024 ? "warn" : "safe");
    return {
      noteCount: items.length,
      photoCount: photoCount,
      purgedCount: purgedCount,
      totalBytes: totalBytes,
      totalKb: kb,
      largestId: largestId,
      largestKb: Math.round((largestBytes / 1024) * 10) / 10,
      status: status
    };
  }

  function pruneOldOriginalImages(opts) {
    var o = opts || {};
    var keepLatest = typeof o.keepLatest === "number" ? Math.max(0, o.keepLatest) : 5;
    var dryRun = !!o.dryRun;
    var notes = collectUnifiedNotes().filter(function (n) { return !!n.photoDataUrl; });
    var targets = notes.slice(keepLatest);
    var savedBytes = 0;
    var targetIds = [];
    for (var i = 0; i < targets.length; i++) {
      savedBytes += Math.round(targets[i].photoDataUrl.length * 0.75);
      targetIds.push(targets[i].id);
    }
    if (!dryRun && targetIds.length > 0) {
      var st = loadP54State();
      var now = new Date().toISOString();
      for (var j = 0; j < targets.length; j++) {
        st.purgedImageMap[targets[j].id] = {
          purgedAt: now,
          originalBytes: Math.round(targets[j].photoDataUrl.length * 0.75),
          subject: targets[j].subject,
          unit: targets[j].unit
        };
      }
      saveP54State(st);
      // Also strip raw photoDataUrl from P53 tags non-destructively (keeping all tags/memos)
      var p53 = readJsonLS(P53_STORAGE_KEY, null);
      if (p53 && Array.isArray(p53.noteTags)) {
        var idSet = {};
        targetIds.forEach(function (id) { idSet[id] = true; });
        var changed = false;
        p53.noteTags.forEach(function (t) {
          if (t && idSet[t.id] && t.photoDataUrl) {
            t.thumbMeta = st.purgedImageMap[t.id];
            t.photoDataUrl = "";
            changed = true;
          }
        });
        if (changed && typeof localStorage !== "undefined") {
          try { localStorage.setItem(P53_STORAGE_KEY, JSON.stringify(p53)); } catch (e) { void e; }
        }
      }
    }
    return {
      ok: true,
      dryRun: dryRun,
      keptCount: Math.min(keepLatest, notes.length),
      prunedCount: targetIds.length,
      savedKb: Math.round((savedBytes / 1024) * 10) / 10,
      prunedIds: targetIds
    };
  }

  /* ==========================================================================
   * 54c: Year-End Rollover Export/Import (Verified Checksum) & Grade Purge
   * ========================================================================== */
  function exportRolloverBundle(opts) {
    var o = opts || {};
    var homeOnly = isHomeStudyEdition() || o.stripTeacher !== false;
    var keysToPack = [P52_STORAGE_KEY, P53_STORAGE_KEY, P54_STORAGE_KEY];
    if (Array.isArray(o.extraKeys)) {
      o.extraKeys.forEach(function (k) {
        if (typeof k === "string" && k.indexOf("sl_") === 0 && keysToPack.indexOf(k) < 0) keysToPack.push(k);
      });
    }
    var records = {};
    for (var i = 0; i < keysToPack.length; i++) {
      var k = keysToPack[i];
      var val = readJsonLS(k, null);
      if (val !== null) {
        records[k] = homeOnly ? stripTeacherFields(val) : val;
      }
    }
    var body = {
      schema: ROLLOVER_SCHEMA,
      exportedAt: new Date().toISOString(),
      edition: homeOnly ? "home_study_safe" : "school_full",
      gradeLabel: String(o.gradeLabel || "").slice(0, 20),
      teacherDataStripped: homeOnly,
      keyCount: Object.keys(records).length,
      records: records
    };
    var canonical = JSON.stringify(body);
    var checksum = fnv1aHex(canonical);
    var bundle = {
      schema: ROLLOVER_SCHEMA,
      checksum: checksum,
      body: body
    };
    var st = loadP54State();
    st.lastBackupAt = body.exportedAt;
    saveP54State(st);
    return bundle;
  }

  function verifyRolloverBundle(bundleOrJson) {
    try {
      var obj = typeof bundleOrJson === "string" ? JSON.parse(bundleOrJson) : bundleOrJson;
      if (!obj || obj.schema !== ROLLOVER_SCHEMA || !obj.body || !obj.checksum) {
        return { ok: false, error: "invalid_schema" };
      }
      var expected = fnv1aHex(JSON.stringify(obj.body));
      if (expected !== obj.checksum) {
        return { ok: false, error: "checksum_mismatch" };
      }
      return { ok: true, bundle: obj };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }

  function mergeArrayById(existingArr, incomingArr, maxLen) {
    var map = {};
    var out = [];
    var pushOne = function (item, idxPrefix) {
      if (!item || typeof item !== "object") return;
      var k = String(item.id || item.createdAt || (idxPrefix + "_" + out.length));
      if (!map[k]) {
        map[k] = true;
        out.push(item);
      }
    };
    (Array.isArray(existingArr) ? existingArr : []).forEach(function (x) { pushOne(x, "ex"); });
    (Array.isArray(incomingArr) ? incomingArr : []).forEach(function (x) { pushOne(x, "in"); });
    return maxLen && out.length > maxLen ? out.slice(-maxLen) : out;
  }

  function importRolloverBundle(bundleOrJson, opts) {
    var v = verifyRolloverBundle(bundleOrJson);
    if (!v.ok) return v;
    var o = opts || {};
    var mode = o.mode === "replace" ? "replace" : "merge";
    var recs = v.bundle.body.records || {};
    var importedKeys = [];
    var homeOnly = isHomeStudyEdition();

    Object.keys(recs).forEach(function (k) {
      if (k.indexOf("sl_") !== 0) return;
      var incoming = homeOnly ? stripTeacherFields(recs[k]) : recs[k];
      if (mode === "replace") {
        if (typeof localStorage !== "undefined") localStorage.setItem(k, JSON.stringify(incoming));
      } else {
        var cur = readJsonLS(k, null);
        var merged = incoming;
        if (cur && typeof cur === "object" && incoming && typeof incoming === "object") {
          merged = Object.assign({}, cur, incoming);
          if (Array.isArray(cur.logs) || Array.isArray(incoming.logs)) {
            merged.logs = mergeArrayById(cur.logs, incoming.logs, 300);
          }
          if (Array.isArray(cur.noteTags) || Array.isArray(incoming.noteTags)) {
            merged.noteTags = mergeArrayById(cur.noteTags, incoming.noteTags, 300);
          }
          if (Array.isArray(cur.moyamoyaLinks) || Array.isArray(incoming.moyamoyaLinks)) {
            merged.moyamoyaLinks = mergeArrayById(cur.moyamoyaLinks, incoming.moyamoyaLinks, 200);
          }
          if (Array.isArray(cur.rolloverArchives) || Array.isArray(incoming.rolloverArchives)) {
            merged.rolloverArchives = mergeArrayById(cur.rolloverArchives, incoming.rolloverArchives, 30);
          }
        }
        if (typeof localStorage !== "undefined") localStorage.setItem(k, JSON.stringify(merged));
      }
      importedKeys.push(k);
    });
    return { ok: true, mode: mode, importedKeys: importedKeys, keyCount: importedKeys.length };
  }

  function runGradeRolloverPurge(opts) {
    var o = opts || {};
    var dryRun = !!o.dryRun;
    var yearLabel = String(o.yearLabel || (new Date().getFullYear() + "年度")).slice(0, 30);
    var pf = buildTermGrowthPortfolio({ termLabel: yearLabel });
    var imgStats = estimateImageStorageStats();
    var p52 = readJsonLS(P52_STORAGE_KEY, null);
    var oldLogCount = (p52 && Array.isArray(p52.logs)) ? p52.logs.length : 0;

    if (dryRun) {
      return {
        ok: true,
        dryRun: true,
        yearLabel: yearLabel,
        willArchiveSummary: pf.totals,
        willPurgeLogs: oldLogCount,
        willPruneImageKb: imgStats.totalKb
      };
    }

    var st = loadP54State();
    st.rolloverArchives.push({
      id: "arch_" + Date.now(),
      yearLabel: yearLabel,
      archivedAt: new Date().toISOString(),
      totals: pf.totals,
      stages: pf.stages,
      subjectCounts: pf.subjectCounts,
      topViewpoints: pf.topViewpoints
    });
    if (st.rolloverArchives.length > 20) st.rolloverArchives = st.rolloverArchives.slice(-20);
    saveP54State(st);

    var pruned = pruneOldOriginalImages({ keepLatest: 0, dryRun: false });
    if (p52 && Array.isArray(p52.logs)) {
      p52.logs = [];
      if (typeof localStorage !== "undefined") {
        try { localStorage.setItem(P52_STORAGE_KEY, JSON.stringify(p52)); } catch (e) { void e; }
      }
    }
    return {
      ok: true,
      dryRun: false,
      yearLabel: yearLabel,
      archiveCount: st.rolloverArchives.length,
      purgedLogs: oldLogCount,
      prunedImageKb: pruned.savedKb
    };
  }

  /* ==========================================================================
   * UI Modal (Safe Escape / Zero-Leak in Home Study Edition)
   * ========================================================================== */
  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function ensureEscHandler() {
    if (_escBound || typeof document === "undefined" || typeof document.addEventListener !== "function") return;
    _escBound = true;
    document.addEventListener("keydown", function (ev) {
      if (!ev || ev.key !== "Escape") return;
      var el = document.getElementById(MODAL_ID);
      if (!el) return;
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      closeModal();
    });
  }

  function renderModal(tabName) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureEscHandler();
    closeModal();
    var homeOnly = isHomeStudyEdition();
    var tab = (tabName === "teacher" && homeOnly) ? "growth" : (tabName || "growth");

    var pf = buildTermGrowthPortfolio({});
    var gal = queryPaperNoteGallery({});
    var imgStats = estimateImageStorageStats();
    var share = encodeShareCode54({});

    var mkTxt = function (t) {
      if (typeof document.createTextNode === "function") return document.createTextNode(String(t));
      var sp = document.createElement("span"); sp.textContent = String(t); return sp;
    };
    var mkEl = function (tag, css, text, id) {
      var el = document.createElement(tag);
      if (id) el.id = id;
      if (css) el.style.cssText = css;
      if (text !== undefined && text !== null) el.textContent = String(text);
      return el;
    };
    var mkBtn = function (id, css, text, onClick) {
      var b = mkEl("button", css, text, id);
      b.type = "button";
      if (onClick) b.addEventListener("click", onClick);
      return b;
    };
    var wrap = mkEl("div", "position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;padding:16px;", null, MODAL_ID);
    var box = mkEl("div", "width:min(680px,96vw);max-height:88vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;padding:16px;");
    var head = mkEl("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;");
    head.appendChild(mkEl("b", "", "📈 成長のあゆみ・ノート図鑑"));
    head.appendChild(mkBtn("p54-close", "background:#334155;color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;", "閉じる", closeModal));
    box.appendChild(head);

    var tabs = mkEl("div", "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;");
    tabs.appendChild(mkBtn("p54-tab-growth", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (tab === "growth" ? "#0284c7" : "#1e293b") + ";color:#fff;cursor:pointer;", "📈 成長ポートフォリオ", function () { renderModal("growth"); }));
    tabs.appendChild(mkBtn("p54-tab-gallery", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (tab === "gallery" ? "#0f766e" : "#1e293b") + ";color:#fff;cursor:pointer;", "📷 10教科ノート図鑑", function () { renderModal("gallery"); }));
    tabs.appendChild(mkBtn("p54-tab-rollover", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (tab === "rollover" ? "#4f46e5" : "#1e293b") + ";color:#fff;cursor:pointer;", "📦 年度移行・容量", function () { renderModal("rollover"); }));
    if (!homeOnly) {
      var tBtn = mkBtn("p54-tab-teacher", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (tab === "teacher" ? "#be123c" : "#1e293b") + ";color:#fff;cursor:pointer;", "👩‍🏫 教員所見下書き", function () { renderModal("teacher"); });
      tBtn.setAttribute("data-v18-teacher-only", "1");
      tabs.appendChild(tBtn);
    }
    box.appendChild(tabs);

    var bodyDiv = mkEl("div", "font-size:13px;line-height:1.6;");
    if (tab === "growth") {
      var p1 = mkEl("p", "");
      p1.appendChild(mkEl("b", "", "入口 → 途中 → 出口:"));
      p1.appendChild(mkTxt(" " + pf.stages.entry.avgScore + "pt → " + pf.stages.mid.avgScore + "pt → " + pf.stages.exit.avgScore + "pt（変化 " + (pf.stages.growthDelta >= 0 ? "+" : "") + pf.stages.growthDelta + "pt）"));
      bodyDiv.appendChild(p1);
      var p2 = mkEl("p", "");
      p2.appendChild(mkEl("b", "", "光っていた力:"));
      p2.appendChild(mkTxt(" " + String(pf.nonCogSummary.topStrength.studentLabel || "") + " ／ "));
      p2.appendChild(mkEl("b", "", "次の伸びしろ:"));
      p2.appendChild(mkTxt(" " + String(pf.nonCogSummary.nextEdge.studentLabel || "")));
      bodyDiv.appendChild(p2);
      var shareWrap = mkEl("div", "margin:8px 0;");
      shareWrap.appendChild(mkEl("label", "font-size:12px;", "SLCFG54 共有コード（教員所見遮断済）:"));
      var ta = mkEl("textarea", "width:100%;height:56px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:6px;", share.code, "p54-share-out");
      ta.readOnly = true;
      ta.setAttribute("readonly", "");
      ta.value = String(share.code || "");
      shareWrap.appendChild(ta);
      bodyDiv.appendChild(shareWrap);
      bodyDiv.appendChild(mkBtn("p54-btn-a4", "padding:8px 12px;border-radius:8px;border:none;background:#0284c7;color:#fff;cursor:pointer;", "🖨️ 学期のあゆみA4プレビュー", function () {
        var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
        if (_v24 && typeof _v24.openSafePrintWindow === "function") _v24.openSafePrintWindow(buildTermAyumiA4Html({})); // Phase 156
      }));
    } else if (tab === "gallery") {
      var gp = mkEl("p", "");
      gp.appendChild(mkEl("b", "", "全10教科ノート総数:"));
      gp.appendChild(mkTxt(" " + gal.total + "件 ／ "));
      gp.appendChild(mkEl("b", "", "画像容量:"));
      gp.appendChild(mkTxt(" " + imgStats.totalKb + " KB（状態: " + String(imgStats.status || "") + "）"));
      bodyDiv.appendChild(gp);
      var chips = mkEl("div", "display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;");
      SUBJECTS_10.forEach(function (subj) {
        chips.appendChild(mkEl("span", "font-size:11px;padding:3px 7px;border-radius:99px;background:#1e293b;border:1px solid #334155;", subj + ": " + (gal.bySubject[subj] || 0)));
      });
      bodyDiv.appendChild(chips);
      bodyDiv.appendChild(mkBtn("p54-btn-prune", "padding:7px 12px;border-radius:8px;border:none;background:#0f766e;color:#fff;cursor:pointer;", "🧹 古い原本画像のみ軽量化（タグ保持）", function () {
        pruneOldOriginalImages({ keepLatest: 5, dryRun: false });
        renderModal("gallery");
      }));
    } else if (tab === "rollover") {
      bodyDiv.appendChild(mkEl("p", "", "端末移行・年度更新向けのローカル一括バックアップ（FNV-1aチェックサム検証付）です。"));
      var outPre = mkEl("pre", "margin-top:8px;max-height:140px;overflow:auto;background:#0f172a;padding:8px;border-radius:6px;font-size:11px;", "", "p54-rollover-out");
      bodyDiv.appendChild(mkBtn("p54-btn-export", "padding:7px 12px;border-radius:8px;border:none;background:#4f46e5;color:#fff;cursor:pointer;margin-right:8px;", "📦 一括バックアップJSON生成", function () {
        outPre.textContent = JSON.stringify(exportRolloverBundle({}), null, 2);
      }));
      bodyDiv.appendChild(mkBtn("p54-btn-drypurge", "padding:7px 12px;border-radius:8px;border:none;background:#b45309;color:#fff;cursor:pointer;", "📋 進級軽量パージ試算", function () {
        outPre.textContent = JSON.stringify(runGradeRolloverPurge({ dryRun: true }), null, 2);
      }));
      bodyDiv.appendChild(outPre);
    } else if (tab === "teacher" && !homeOnly) {
      var td = buildTeacherShokenDraft({});
      bodyDiv.appendChild(mkEl("p", "", "教員向けローカル所見下書き支援（家庭学習エディションでは完全遮断されます）"));
      var tTa = mkEl("textarea", "width:100%;height:120px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:8px;", td.draft);
      tTa.readOnly = true;
      tTa.setAttribute("readonly", "");
      tTa.value = String(td.draft || "");
      bodyDiv.appendChild(tTa);
    }
    box.appendChild(bodyDiv);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    return wrap;
  }

  function openModal(initialTab) {
    return renderModal(initialTab || "growth");
  }

  SL.V18Phase54GrowthGalleryRollover = {
    _ver: 1,
    offlineLocalOnly: true,
    STORAGE_KEY: P54_STORAGE_KEY,
    SUBJECTS_10: SUBJECTS_10,
    isHomeStudyEdition: isHomeStudyEdition,
    normalizeSubject10: normalizeSubject10,
    buildTermGrowthPortfolio: buildTermGrowthPortfolio,
    unlockTeacherMode: unlockTeacherMode,
    relockTeacherMode: relockTeacherMode,
    isTeacherUnlocked: isTeacherUnlocked,
    buildTeacherShokenDraft: buildTeacherShokenDraft,
    exportTeacherPortfolioCsv: exportTeacherPortfolioCsv,
    buildTermAyumiA4Html: buildTermAyumiA4Html,
    encodeShareCode54: encodeShareCode54,
    decodeShareCode54: decodeShareCode54,
    importShareCode54: importShareCode54,
    queryPaperNoteGallery: queryPaperNoteGallery,
    comparePaperNotes: comparePaperNotes,
    linkNoteToMoyamoya: linkNoteToMoyamoya,
    getGalleryMoyamoyaBridge: getGalleryMoyamoyaBridge,
    estimateImageStorageStats: estimateImageStorageStats,
    pruneOldOriginalImages: pruneOldOriginalImages,
    exportRolloverBundle: exportRolloverBundle,
    verifyRolloverBundle: verifyRolloverBundle,
    importRolloverBundle: importRolloverBundle,
    runGradeRolloverPurge: runGradeRolloverPurge,
    openModal: openModal,
    closeModal: closeModal,
    clearP54State: clearP54State
  };
})();
