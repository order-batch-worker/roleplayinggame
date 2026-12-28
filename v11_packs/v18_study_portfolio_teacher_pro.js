/* v18_study_portfolio_teacher_pro.js - Phase 39: Student L1-L4 Growth Portfolio & Password-Protected Teacher Observation / Sheet Resend / CSV Dashboard */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18StudyPortfolioTeacherPro && SL.V18StudyPortfolioTeacherPro._ver >= 1) return;

  var STORAGE_KEY = "sl_v18_study_portfolio_v1";
  var MAX_RECORDS = 200;
  var STYLE_ID = "v18-p39-portfolio-teacher-style";
  var TAB_KEY = "portfolio";
  var PORTFOLIO_WRAP_ID = "v18-p39-portfolio-root";
  var TEACHER_DASH_ID = "v18-p39-teacher-dashboard";
  var QUICK_BTN_ID = "v18-p39-jump-portfolio";

  var isPatching = false;
  var scheduledTimer = null;
  var rootObserver = null;
  var bodyObserver = null;
  var observedBodyEl = null;

  var uiState = {
    portfolioActive: false,
    pfSubject: "ALL",
    tcSubject: "ALL",
    tcLevel: "ALL",
    tcSent: "ALL",
    tcQuery: "",
    tcStatusMsg: "",
    tcStatusTone: "info",
    resending: false
  };

  var LEVEL_META = {
    L1: { num: 1, label: "L1 基礎理解", short: "L1", color: "#38bdf8", bg: "rgba(56,189,248,.16)", bd: "rgba(56,189,248,.48)" },
    L2: { num: 2, label: "L2 構造化・関連付け", short: "L2", color: "#4ade80", bg: "rgba(74,222,128,.16)", bd: "rgba(74,222,128,.48)" },
    L3: { num: 3, label: "L3 探究・自己調整", short: "L3", color: "#facc15", bg: "rgba(250,204,21,.16)", bd: "rgba(250,204,21,.50)" },
    L4: { num: 4, label: "L4 総合的発揮", short: "L4", color: "#f472b6", bg: "rgba(244,114,182,.18)", bd: "rgba(244,114,182,.54)" }
  };

  var SUBJECT_LIST = [
    "国語",
    "算数・数学",
    "理科",
    "社会",
    "外国語・英語",
    "情報・総合・その他"
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toReadable(text, gradeNum) {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.toGradeReadableText === "function") {
      try {
        return iq.toGradeReadableText(String(text || ""), gradeNum || 5);
      } catch (_) { void _; }
    }
    return String(text || "");
  }

  function playSE(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (_) { void _; }
  }

  function formatDateYMD(d) {
    var dt = d instanceof Date ? d : new Date();
    var y = dt.getFullYear();
    var m = ("0" + (dt.getMonth() + 1)).slice(-2);
    var day = ("0" + dt.getDate()).slice(-2);
    return y + "-" + m + "-" + day;
  }

  function formatTimestamp(d) {
    var dt = d instanceof Date ? d : new Date();
    var y = dt.getFullYear();
    var m = ("0" + (dt.getMonth() + 1)).slice(-2);
    var day = ("0" + dt.getDate()).slice(-2);
    var hh = ("0" + dt.getHours()).slice(-2);
    var mm = ("0" + dt.getMinutes()).slice(-2);
    var ss = ("0" + dt.getSeconds()).slice(-2);
    return y + m + day + "_" + hh + mm + ss;
  }

  function loadRecords() {
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveRecords(list) {
    try {
      if (typeof localStorage === "undefined") return false;
      var arr = Array.isArray(list) ? list.slice(-MAX_RECORDS) : [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearRecords() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  function normalizeLevel(lv) {
    var s = String(lv || "L1").toUpperCase();
    return LEVEL_META[s] ? s : "L1";
  }

  function buildRecordFromSubmission(payload, evalObj) {
    var p = payload && typeof payload === "object" ? payload : {};
    var ev = evalObj && typeof evalObj === "object" ? evalObj : {};
    var now = new Date();
    var scores = ev.scores && typeof ev.scores === "object" ? ev.scores : {};
    var s1 = Number(typeof p.s1 !== "undefined" ? p.s1 : (scores.s1 || 0)) || 0;
    var s2 = Number(typeof p.s2 !== "undefined" ? p.s2 : (scores.s2 || 0)) || 0;
    var s3 = Number(typeof p.s3 !== "undefined" ? p.s3 : (scores.s3 || 0)) || 0;
    var s4 = Number(typeof p.s4 !== "undefined" ? p.s4 : (scores.s4 || 0)) || 0;
    var attLv = normalizeLevel(p.attainmentLevel || ev.attainmentLevel || "L1");
    var attLabel = String(p.attainmentLabel || ev.attainmentLabel || LEVEL_META[attLv].label);
    var t2Str = typeof p.tier2Keywords === "string"
      ? p.tier2Keywords
      : (Array.isArray(ev.tier2Hits) ? ev.tier2Hits.slice(0, 6).join("・") : "");
    var srlStr = typeof p.srlSummary === "string"
      ? p.srlSummary
      : (ev.srlLayerHits ? [].concat(ev.srlLayerHits.l2 || [], ev.srlLayerHits.l3 || [], ev.srlLayerHits.l4 || []).slice(0, 5).join("・") : "");
    var guardStr = typeof p.guardFlags === "string"
      ? p.guardFlags
      : (Array.isArray(ev.guardFlags) ? ev.guardFlags.join(",") : "");

    var recId = "rec_" + now.getTime() + "_" + Math.floor(Math.random() * 100000);
    return {
      id: recId,
      createdAt: now.toISOString(),
      date: String(p.date || formatDateYMD(now)),
      school: String(p.school || "未設定"),
      elemSchool: String(p.elemSchool || ""),
      jrHighSchool: String(p.jrHighSchool || ""),
      grade: String(p.grade || ev.gradeLabel || ""),
      gradeNum: Number(ev.gradeNum || (SL.V14StudyInquiry100 && SL.V14StudyInquiry100.parseGradeNum ? SL.V14StudyInquiry100.parseGradeNum(p.grade) : 5)) || 5,
      cls: String(p.cls || ""),
      num: String(p.num || ""),
      name: String(p.name || "匿名"),
      submitMode: String(p.submitMode || ev.submitMode || "text"),
      attachedFileName: String(p.attachedFileName || ""),
      subject: String(p.subject || ev.subject || "情報・総合・その他"),
      content: String(p.content || ev.contentCombined || "").slice(0, 600),
      rank: Number(typeof p.rank !== "undefined" ? p.rank : (ev.rank || 0)) || 0,
      stage: String(p.stage || ev.stageLabel || ""),
      points: Number(typeof p.points !== "undefined" ? p.points : (ev.points || 0)) || 0,
      s1: s1,
      s2: s2,
      s3: s3,
      s4: s4,
      evidence: String(p.evidence || ev.evidenceSummary || "").slice(0, 260),
      imgMeta: String(p.imgMeta || ev.imgMeta || "").slice(0, 120),
      hash: String(p.hash || ev.hash || recId),
      attainmentLevel: attLv,
      attainmentLabel: attLabel,
      tier2Keywords: t2Str,
      srlSummary: srlStr,
      growthBonus: Number(typeof p.growthBonus !== "undefined" ? p.growthBonus : (ev.growthBonus || 0)) || 0,
      reasoningChain: !!(ev.reasoningChain),
      aiVerifyCount: Array.isArray(ev.aiVerifyHits) ? ev.aiVerifyHits.length : 0,
      wordStuffingGuard: !!(ev.wordStuffingGuard || guardStr.indexOf("word_stuffing") >= 0),
      photoFairnessAdjusted: !!(ev.photoFairnessAdjusted || guardStr.indexOf("photo_fairness") >= 0),
      guardFlags: guardStr,
      weakestAxis: String(ev.weakestAxis || ""),
      scaffoldTemplate: String(ev.scaffoldTemplate || ""),
      inquirySeed: String(ev.inquirySeed || ""),
      teacherMemo: String(p.teacherMemo || ev.teacherMemo || "").slice(0, 100),
      nextCurriculumVer: String(p.nextCurriculumVer || ev.nextCurriculumVer || "p37_v1"),
      sheetSent: false,
      sentAt: ""
    };
  }

  function addRecord(rec) {
    var list = loadRecords();
    list.push(rec);
    saveRecords(list);
    return rec;
  }

  function updateRecordSent(recId, sent) {
    var list = loadRecords();
    var changed = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === recId) {
        list[i].sheetSent = !!sent;
        if (sent) list[i].sentAt = new Date().toISOString();
        changed = true;
        break;
      }
    }
    if (changed) saveRecords(list);
    return changed;
  }

  function buildResendPayload(rec) {
    return {
      _p39SkipRecord: true,
      date: rec.date,
      school: rec.school,
      elemSchool: rec.elemSchool || "",
      jrHighSchool: rec.jrHighSchool || "",
      grade: rec.grade,
      cls: rec.cls || "",
      num: rec.num || "",
      name: rec.name || "匿名",
      submitMode: rec.submitMode || "text",
      attachedFileName: rec.attachedFileName || "",
      subject: rec.subject,
      content: rec.content || "",
      rank: rec.rank,
      stage: rec.stage || "",
      points: rec.points || 0,
      s1: rec.s1 || 0,
      s2: rec.s2 || 0,
      s3: rec.s3 || 0,
      s4: rec.s4 || 0,
      evidence: rec.evidence || "",
      imgMeta: rec.imgMeta || "",
      hash: rec.hash || rec.id,
      attainmentLevel: rec.attainmentLevel || "L1",
      attainmentLabel: rec.attainmentLabel || "",
      tier2Keywords: rec.tier2Keywords || "",
      srlSummary: rec.srlSummary || "",
      growthBonus: rec.growthBonus || 0,
      guardFlags: rec.guardFlags || "",
      teacherMemo: rec.teacherMemo || "",
      nextCurriculumVer: rec.nextCurriculumVer || "p37_v1"
    };
  }

  function resendRecords(targetRecords) {
    var iq = SL.V14StudyInquiry100;
    if (!iq || typeof iq.isSheetConnected !== "function" || !iq.isSheetConnected()) {
      return Promise.resolve({ ok: false, sent: 0, failed: 0, message: "先にスプレッドシート（GAS URL）を保存して連携をONにしてください。" });
    }
    var queue = (Array.isArray(targetRecords) ? targetRecords : []).filter(function (r) { return r && !r.sheetSent; });
    if (!queue.length) {
      return Promise.resolve({ ok: true, sent: 0, failed: 0, message: "未送信の学習記録はありません。" });
    }
    var sentCount = 0;
    var failCount = 0;
    var chain = Promise.resolve();
    queue.forEach(function (rec) {
      chain = chain.then(function () {
        return iq.sendRecordToSheetIfConnected(buildResendPayload(rec)).then(function (res) {
          if (res && res.saved) {
            sentCount++;
            updateRecordSent(rec.id, true);
          } else {
            failCount++;
          }
        }).catch(function () {
          failCount++;
        });
      });
    });
    return chain.then(function () {
      return {
        ok: failCount === 0,
        sent: sentCount,
        failed: failCount,
        message: "シート再送完了：成功 " + sentCount + "件" + (failCount > 0 ? " ／ 失敗 " + failCount + "件" : "")
      };
    });
  }

  function csvSafeCell(val) {
    var s = String(val == null ? "" : val).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (/^[=+\-@\t]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function buildCsvContent(records) {
    var headers = [
      "提出日", "登録日時", "学校名", "学年", "組", "番号", "氏名",
      "提出形式", "教科", "到達段階", "到達ラベル", "探究ランク", "ステージ", "獲得pt",
      "観点Ⅰ_知識整理", "観点Ⅱ_見方概念", "観点Ⅲ_探究表現", "観点Ⅳ_自己調整",
      "前回比グロース", "中核語彙(Tier2)", "自己調整方略", "ガード判定",
      "教員向け60字見取りメモ", "ノート1行足場かけ", "次への問いの種",
      "学習内容抜粋", "評価根拠", "添付ファイル名", "シート送信状態"
    ];
    var rows = [headers.map(csvSafeCell).join(",")];
    (records || []).forEach(function (r) {
      rows.push([
        r.date, r.createdAt, r.school, r.grade, r.cls, r.num, r.name,
        r.submitMode, r.subject, r.attainmentLevel, r.attainmentLabel, r.rank, r.stage, r.points,
        r.s1, r.s2, r.s3, r.s4,
        r.growthBonus, r.tier2Keywords, r.srlSummary, r.guardFlags,
        r.teacherMemo, r.scaffoldTemplate, r.inquirySeed,
        r.content, r.evidence, r.attachedFileName, r.sheetSent ? "送信済" : "未送信"
      ].map(csvSafeCell).join(","));
    });
    return "\uFEFF" + rows.join("\r\n");
  }

  function downloadCsv(records, filenamePrefix) {
    if (typeof document === "undefined" || typeof Blob === "undefined") return false;
    var csv = buildCsvContent(records);
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = (filenamePrefix || "hoshivatari_study_records_") + formatTimestamp(new Date()) + ".csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); } catch (_) { void _; }
      try { URL.revokeObjectURL(url); } catch (_) { void _; }
    }, 200);
    return true;
  }

  function buildTeacherSummaryText(records) {
    var list = records || [];
    if (!list.length) return "対象の学習記録はありません。";
    var lines = ["【星渡りの系譜 家庭学習見取り一覧（" + list.length + "件）】"];
    list.forEach(function (r, idx) {
      lines.push(
        (idx + 1) + ". [" + r.date + "] " +
        [r.grade, r.cls ? (r.cls + "組") : "", r.num ? (r.num + "番") : "", r.name].filter(Boolean).join(" ") +
        " ／ " + r.subject + " ／ " + r.attainmentLevel + "（ランク" + r.rank + "｜Ⅰ:" + r.s1 + " Ⅱ:" + r.s2 + " Ⅲ:" + r.s3 + " Ⅳ:" + r.s4 + "）" +
        (r.growthBonus > 0 ? " [成長+" + r.growthBonus + "]" : "") +
        "\n   見取りメモ: " + (r.teacherMemo || "—")
      );
    });
    return lines.join("\n");
  }

  function buildGasTemplateCode() {
    return [
      "// 星渡りの系譜 DX（Phase 37〜39 拡張列対応）家庭学習受信用 GAS",
      "function doPost(e) {",
      "  var ss = SpreadsheetApp.getActiveSpreadsheet();",
      "  var sh = ss.getSheetByName('家庭学習記録') || ss.insertSheet('家庭学習記録');",
      "  var headers = [",
      "    '受信日時','提出日','学校名','学年','組','番号','氏名','提出形式','教科',",
      "    '到達段階','到達ラベル','探究ランク','ステージ','獲得pt',",
      "    '観点I','観点II','観点III','観点IV','前回比成長','中核語彙(Tier2)',",
      "    '自己調整方略','ガード判定','教員向け見取りメモ','学習内容','根拠','添付ファイル名','ハッシュ'",
      "  ];",
      "  if (sh.getLastRow() === 0) sh.appendRow(headers);",
      "  var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');",
      "  sh.appendRow([",
      "    new Date(), d.date||'', d.school||'', d.grade||'', d.cls||'', d.num||'', d.name||'',",
      "    d.submitMode||'', d.subject||'', d.attainmentLevel||'', d.attainmentLabel||'',",
      "    d.rank||0, d.stage||'', d.points||0, d.s1||0, d.s2||0, d.s3||0, d.s4||0,",
      "    d.growthBonus||0, d.tier2Keywords||'', d.srlSummary||'', d.guardFlags||'',",
      "    d.teacherMemo||'', d.content||'', d.evidence||'', d.attachedFileName||'', d.hash||''",
      "  ]);",
      "  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);",
      "}"
    ].join("\n");
  }

  function copyTextSafe(text) {
    var str = String(text || "");
    if (!str) return Promise.resolve(false);
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(str).then(function () { return true; }).catch(function () { return fallbackCopy(str); });
    }
    return Promise.resolve(fallbackCopy(str));
  }

  function fallbackCopy(str) {
    try {
      if (typeof document === "undefined" || !document.body) return false;
      var ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { void _; }
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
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

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v18-p39-wrap{display:flex;flex-direction:column;gap:12px;color:#e2e8f0;}",
      ".v18-p39-card{background:rgba(15,23,42,.86);border:1px solid rgba(148,163,184,.34);border-radius:12px;padding:12px 14px;}",
      ".v18-p39-title{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;}",
      ".v18-p39-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;}",
      ".v18-p39-kpi{background:rgba(30,41,59,.88);border:1px solid rgba(148,163,184,.28);border-radius:10px;padding:9px 10px;}",
      ".v18-p39-kpi-lbl{font-size:11px;color:#94a3b8;margin-bottom:3px;}",
      ".v18-p39-kpi-val{font-size:18px;font-weight:900;color:#f8fafc;line-height:1.2;}",
      ".v18-p39-chart-box{width:100%;overflow-x:auto;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.24);border-radius:10px;padding:8px;}",
      ".v18-p39-bars{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;}",
      ".v18-p39-bar-item{background:rgba(30,41,59,.72);border:1px solid rgba(148,163,184,.22);border-radius:9px;padding:8px 10px;}",
      ".v18-p39-track{height:8px;border-radius:999px;background:rgba(148,163,184,.2);overflow:hidden;position:relative;margin-top:5px;}",
      ".v18-p39-fill{height:100%;border-radius:999px;}",
      ".v18-p39-pills{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}",
      ".v18-p39-pill-btn{padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.4);background:#1e293b;color:#e2e8f0;font-size:11.5px;font-weight:700;cursor:pointer;}",
      ".v18-p39-pill-btn.active{background:linear-gradient(135deg,#0284c7,#38bdf8);color:#0f172a;border-color:#bae6fd;}",
      ".v18-p39-lv-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:900;border:1px solid transparent;}",
      ".v18-p39-chip{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(51,65,85,.85);color:#e2e8f0;border:1px solid rgba(148,163,184,.3);}",
      ".v18-p39-entry{background:rgba(30,41,59,.78);border:1px solid rgba(148,163,184,.28);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;}",
      ".v18-p39-mini-box{background:rgba(15,23,42,.78);border:1px solid rgba(56,189,248,.32);border-radius:8px;padding:7px 9px;font-size:12px;line-height:1.5;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}",
      ".v18-p39-btn{padding:6px 11px;border-radius:8px;border:1px solid rgba(125,211,252,.55);background:linear-gradient(135deg,#0369a1,#0284c7);color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v18-p39-btn.sec{background:#334155;border-color:rgba(148,163,184,.45);color:#e2e8f0;}",
      ".v18-p39-btn.warn{background:rgba(127,29,29,.85);border-color:rgba(248,113,113,.55);color:#fecaca;}",
      ".v18-p39-btn.ok{background:linear-gradient(135deg,#15803d,#16a34a);border-color:rgba(134,239,172,.55);color:#f0fdf4;}",
      ".v18-p39-btn:disabled{opacity:.55;cursor:not-allowed;}",
      ".v18-p39-filter-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0;}",
      ".v18-p39-sel,.v18-p39-inp{background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,.45);border-radius:7px;padding:5px 8px;font-size:12px;}",
      ".v18-p39-table-wrap{width:100%;overflow-x:auto;border:1px solid rgba(148,163,184,.26);border-radius:9px;}",
      ".v18-p39-table{width:100%;border-collapse:collapse;font-size:11.5px;min-width:740px;}",
      ".v18-p39-table th,.v18-p39-table td{padding:7px 8px;border-bottom:1px solid rgba(148,163,184,.2);text-align:left;vertical-align:top;}",
      ".v18-p39-table th{background:rgba(30,41,59,.95);color:#bae6fd;font-weight:800;position:sticky;top:0;}",
      ".v18-p39-dist-bar{display:flex;height:14px;border-radius:999px;overflow:hidden;background:rgba(15,23,42,.9);border:1px solid rgba(148,163,184,.3);margin:6px 0;}",
      ".v18-p39-gas-pre{background:#020617;color:#a5f3fc;border:1px solid rgba(56,189,248,.35);border-radius:8px;padding:9px;font-size:11px;line-height:1.45;overflow-x:auto;max-height:180px;margin:6px 0 0;white-space:pre;}"
    ].join("\n");
    if (document.head) document.head.appendChild(st);
    else if (document.body) document.body.appendChild(st);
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
        else if (k === "title") el.title = attrs[k];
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
    var ALLOWED_HTML = { div:1, span:1, p:1, br:1 };
    var ALLOWED_SVG = { svg:1, g:1, rect:1, line:1, polyline:1, polygon:1, path:1, circle:1, ellipse:1, text:1, tspan:1, title:1, desc:1 };
    var VOID_TAGS = { br:1 };
    var ALLOWED_ATTR = { "class":1, style:1, width:1, height:1, viewbox:1, x:1, y:1, x1:1, y1:1, x2:1, y2:1, cx:1, cy:1, r:1, rx:1, ry:1, points:1, d:1, fill:1, stroke:1, "stroke-width":1, "stroke-dasharray":1, "stroke-linecap":1, "stroke-linejoin":1, "font-size":1, "font-weight":1, "text-anchor":1, "dominant-baseline":1, opacity:1, transform:1, role:1, "aria-label":1 };
    var SVG_NS = "http://www.w3.org/2000/svg";
    var stack = [{ el: rootEl, tag: "", svg: false }];
    var re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^<>]*?)(\/?)>|([^<]+)/g;
    var m;
    while ((m = re.exec(String(markup || ""))) !== null) {
      if (m[4] != null) { stack[stack.length - 1].el.appendChild(_txt(_decodeHtmlEnt(m[4]))); continue; }
      if (!m[1]) continue;
      var tag = m[1].toLowerCase();
      var isClose = m[0].charAt(1) === "/";
      var selfClose = !!m[3] || !!VOID_TAGS[tag];
      if (isClose) {
        for (var si = stack.length - 1; si > 0; si--) {
          if (stack[si].tag === tag) { stack.length = si; break; }
        }
        continue;
      }
      var parent = stack[stack.length - 1];
      var inSvg = (tag === "svg") || (parent.svg && !!ALLOWED_SVG[tag]);
      if (!inSvg && !ALLOWED_HTML[tag]) continue;
      var node = (inSvg && typeof document.createElementNS === "function")
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
      var are = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|\x27([^\x27]*)\x27|([^\s"\x27=<>\x60]+)))?/g;
      var am;
      while ((am = are.exec(m[2] || "")) !== null) {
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
  function createLevelBadgeEl(lv) {
    var key = normalizeLevel(lv);
    var m = LEVEL_META[key];
    return _el("span", "v18-p39-lv-badge", m.label, { style: "color:" + m.color + ";background:" + m.bg + ";border-color:" + m.bd + ";" });
  }
  function renderLevelBadge(lv) {
    var key = normalizeLevel(lv);
    var m = LEVEL_META[key];
    return '<span class="v18-p39-lv-badge" style="color:' + m.color + ';background:' + m.bg + ';border-color:' + m.bd + ';">' + esc(m.label) + '</span>';
  }

  function buildTrendSvg(records) {
    var slice = (records || []).slice(-12);
    if (!slice.length) {
      return '<div style="font-size:12px;color:#94a3b8;padding:10px;text-align:center;">まだ学習のきろくがありません。ノートをていしゅつすると、ここに成長グラフが出ます！</div>';
    }
    var w = 560;
    var h = 168;
    var padL = 36;
    var padR = 20;
    var padT = 18;
    var padB = 34;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var stepX = slice.length > 1 ? (plotW / (slice.length - 1)) : 0;

    var pts = slice.map(function (r, idx) {
      var x = slice.length > 1 ? (padL + stepX * idx) : (padL + plotW / 2);
      var rank = Math.max(0, Math.min(100, Number(r.rank || 0)));
      var y = padT + plotH - (rank / 100) * plotH;
      var lv = normalizeLevel(r.attainmentLevel);
      return { x: x, y: y, r: r, lv: lv, color: LEVEL_META[lv].color };
    });

    var guideRanks = [25, 50, 75, 100];
    var guides = guideRanks.map(function (gv) {
      var gy = padT + plotH - (gv / 100) * plotH;
      return '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(148,163,184,.22)" stroke-dasharray="3,3" />' +
        '<text x="' + (padL - 5) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" fill="#94a3b8" font-size="9.5">' + gv + '</text>';
    }).join("");

    var polyStr = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    var lineEl = pts.length > 1
      ? '<polyline fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="' + polyStr + '" />'
      : "";

    var nodes = pts.map(function (p) {
      var shortDate = String(p.r.date || "").slice(5);
      return '<g>' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="6" fill="' + p.color + '" stroke="#0f172a" stroke-width="2" />' +
        '<text x="' + p.x.toFixed(1) + '" y="' + Math.max(11, p.y - 9).toFixed(1) + '" text-anchor="middle" fill="' + p.color + '" font-size="9.5" font-weight="700">' + esc(p.lv) + '</text>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (h - 14) + '" text-anchor="middle" fill="#cbd5e1" font-size="9">' + esc(shortDate) + '</text>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (h - 3) + '" text-anchor="middle" fill="#94a3b8" font-size="8.5">' + esc(String(p.r.rank)) + '</text>' +
      '</g>';
    }).join("");

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="168" role="img" aria-label="家庭学習の到達段階と探究ランクの推移グラフ">' +
      guides + lineEl + nodes +
    '</svg>';
  }

  function buildPortfolioDom(allRecords) {
    var latest = allRecords.length ? allRecords[allRecords.length - 1] : null;
    var gradeNum = latest ? (latest.gradeNum || 5) : 5;
    var filtered = uiState.pfSubject === "ALL"
      ? allRecords
      : allRecords.filter(function (r) { return r.subject === uiState.pfSubject; });

    var totalCount = allRecords.length;
    var bestRank = 0;
    var bestLvNum = 0;
    var bestLvCode = "—";
    var growthCount = 0;
    allRecords.forEach(function (r) {
      if (r.rank > bestRank) bestRank = r.rank;
      var lv = normalizeLevel(r.attainmentLevel);
      if (LEVEL_META[lv].num > bestLvNum) {
        bestLvNum = LEVEL_META[lv].num;
        bestLvCode = lv;
      }
      if ((r.growthBonus || 0) > 0) growthCount++;
    });

    var recent = filtered.length ? filtered[filtered.length - 1] : null;

    /* P68_5DOMAIN_PORTFOLIO */
    var calcDom = function (rec, key) {
      if (!rec) return 0;
      if (Number(rec.domain5Scale) === 1000) {
        if (rec[key] != null) return Math.max(0, Math.min(1000, Math.round(Number(rec[key]))));
        if (rec.domain5Scores && rec.domain5Scores[key] != null) return Math.max(0, Math.min(1000, Math.round(Number(rec.domain5Scores[key]))));
      }
      var s1 = Number(rec.s1 || 0), s2 = Number(rec.s2 || 0), s3 = Number(rec.s3 || 0), s4 = Number(rec.s4 || 0);
      if (key === "d1") return Math.max(0, Math.min(1000, Math.round(((s1 * 0.55 + s3 * 0.45) / 25) * 1000)));
      if (key === "d2") return Math.max(0, Math.min(1000, Math.round(((s1 * 0.65 + s4 * 0.35) / 25) * 1000)));
      if (key === "d3") return Math.max(0, Math.min(1000, Math.round(((s2 * 0.50 + s3 * 0.50) / 25) * 1000)));
      if (key === "d4") return Math.max(0, Math.min(1000, Math.round(((s2 * 0.55 + s4 * 0.45) / 25) * 1000)));
      return Math.max(0, Math.min(1000, Math.round((s4 / 25) * 1000)));
    };
    var axisDefs = [
      { key: "d1", label: "① 課題設定と自律的選択", color: "#38bdf8" },
      { key: "d2", label: "② 学習方略の活用と自己調整", color: "#4ade80" },
      { key: "d3", label: "③ 意味理解と「外化」による定着", color: "#facc15" },
      { key: "d4", label: "④ 授業・他者・生活との往還", color: "#c084fc" },
      { key: "d5", label: "⑤ 振り返りとメタ認知", color: "#f472b6" }
    ];

    var wrap = _el("div", "v18-p39-wrap", null, { id: PORTFOLIO_WRAP_ID });

    var c1 = _el("div", "v18-p39-card");
    var c1Title = _el("div", "v18-p39-title");
    var c1Head = _el("div");
    c1Head.appendChild(_el("strong", "", "📈 " + toReadable("わたしの家庭学習 成長ポートフォリオ", gradeNum), { style: "font-size:15px;color:#fde047;" }));
    c1Head.appendChild(_el("div", "", toReadable("この端末にのこった自主学習の到達段階（L1〜L4）と伸びをふり返れます（写真画像は保存しません）。", gradeNum), { style: "font-size:11.5px;color:#94a3b8;margin-top:2px;" }));
    c1Title.appendChild(c1Head);
    var c1Btns = _el("div", "", null, { style: "display:flex;gap:6px;flex-wrap:wrap;" });
    c1Btns.appendChild(_el("button", "v18-p39-btn", "📓 ノート提出へ", { type: "button", "data-p39-goto-note": "1" }));
    c1Btns.appendChild(_el("button", "v18-p39-btn warn", "🗑️ 端末履歴をクリア", { type: "button", "data-p39-clear-local": "1" }));
    c1Title.appendChild(c1Btns);
    c1.appendChild(c1Title);

    var kpiGrid = _el("div", "v18-p39-kpi-grid");
    var k1 = _el("div", "v18-p39-kpi");
    k1.appendChild(_el("div", "v18-p39-kpi-lbl", "提出したノート"));
    k1.appendChild(_el("div", "v18-p39-kpi-val", totalCount + " 回"));
    kpiGrid.appendChild(k1);
    var k2 = _el("div", "v18-p39-kpi");
    k2.appendChild(_el("div", "v18-p39-kpi-lbl", "最高探究ランク"));
    k2.appendChild(_el("div", "v18-p39-kpi-val", bestRank > 0 ? (bestRank + " / 100") : "未挑戦"));
    kpiGrid.appendChild(k2);
    var k3 = _el("div", "v18-p39-kpi");
    k3.appendChild(_el("div", "v18-p39-kpi-lbl", "最高到達段階"));
    var k3v = _el("div", "v18-p39-kpi-val");
    if (bestLvNum > 0) k3v.appendChild(createLevelBadgeEl(bestLvCode));
    else k3v.textContent = "—";
    k3.appendChild(k3v);
    kpiGrid.appendChild(k3);
    var k4 = _el("div", "v18-p39-kpi");
    k4.appendChild(_el("div", "v18-p39-kpi-lbl", "前回より成長"));
    k4.appendChild(_el("div", "v18-p39-kpi-val", growthCount + " 回", { style: "color:#4ade80;" }));
    kpiGrid.appendChild(k4);
    c1.appendChild(kpiGrid);
    wrap.appendChild(c1);

    if (latest && (latest.inquirySeed || latest.scaffoldTemplate)) {
      var sc = _el("div", "v18-p39-card", null, { style: "border-color:rgba(250,204,21,.45);background:rgba(30,27,75,.55);" });
      var scTitle = _el("div", "v18-p39-title");
      scTitle.appendChild(_el("strong", "", "🌱 " + toReadable("次の自主学習につながるヒント（最新ノートより）", gradeNum), { style: "color:#fde047;font-size:13.5px;" }));
      scTitle.appendChild(_el("button", "v18-p39-btn", "📓 ノート提出へすすむ", { type: "button", "data-p39-goto-note": "1" }));
      sc.appendChild(scTitle);
      if (latest.scaffoldTemplate) {
        var mb1 = _el("div", "v18-p39-mini-box");
        var sp1 = _el("span");
        sp1.appendChild(_el("strong", "", "✍️ 1行ヒント："));
        sp1.appendChild(_txt(latest.scaffoldTemplate));
        mb1.appendChild(sp1);
        mb1.appendChild(_el("button", "v18-p39-btn sec", "📋 コピー", { type: "button", "data-p39-copy": latest.scaffoldTemplate }));
        sc.appendChild(mb1);
      }
      if (latest.inquirySeed) {
        var mb2 = _el("div", "v18-p39-mini-box", null, { style: "margin-top:6px;border-color:rgba(250,204,21,.35);" });
        var sp2 = _el("span");
        sp2.appendChild(_el("strong", "", "🔭 問いの種："));
        sp2.appendChild(_txt(latest.inquirySeed));
        mb2.appendChild(sp2);
        mb2.appendChild(_el("button", "v18-p39-btn sec", "📋 コピー", { type: "button", "data-p39-copy": latest.inquirySeed }));
        sc.appendChild(mb2);
      }
      wrap.appendChild(sc);
    }

    var c2 = _el("div", "v18-p39-card");
    var c2Title = _el("div", "v18-p39-title");
    c2Title.appendChild(_el("strong", "", "📊 " + toReadable("L1〜L4 到達段階 ＆ 探究ランクの推移（直近12回）", gradeNum), { style: "font-size:13.5px;color:#7dd3fc;" }));
    var c2Pills = _el("div", "v18-p39-pills");
    [["#38bdf8", "● L1 基礎"], ["#4ade80", "● L2 構造化"], ["#facc15", "● L3 探究"], ["#f472b6", "● L4 総合発揮"]].forEach(function (pair) {
      c2Pills.appendChild(_el("span", "v18-p39-chip", pair[1], { style: "color:" + pair[0] + ";" }));
    });
    c2Title.appendChild(c2Pills);
    c2.appendChild(c2Title);
    var chartBox = _el("div", "v18-p39-chart-box");
    _appendSafeMarkup(chartBox, buildTrendSvg(filtered));
    c2.appendChild(chartBox);
    var balHdr = _el("div", "", null, { style: "margin-top:10px;" });
    balHdr.appendChild(_el("strong", "", "🧭 4観点バランス（直近回 vs 平均）", { style: "font-size:12.5px;color:#cbd5e1;" }));
    c2.appendChild(balHdr);
    var barsWrap = _el("div", "v18-p39-bars", null, { style: "margin-top:6px;" });
    axisDefs.forEach(function (ax) {
      var aVal = filtered.length
        ? Math.round(filtered.reduce(function (acc, rec) { return acc + calcDom(rec, ax.key); }, 0) / filtered.length)
        : 0;
      var rVal = recent ? calcDom(recent, ax.key) : 0;
      var diff = recent ? Math.round(rVal - aVal) : 0;
      var pct = Math.max(0, Math.min(100, Math.round((rVal / 1000) * 100)));
      var bi = _el("div", "v18-p39-bar-item");
      var top = _el("div", "", null, { style: "display:flex;justify-content:space-between;font-size:11.5px;" });
      top.appendChild(_el("strong", "", ax.label));
      var valSp = _el("span");
      valSp.appendChild(_txt(rVal + "/1000 "));
      if (recent) {
        if (diff > 0) valSp.appendChild(_el("span", "", "(+" + diff + ")", { style: "color:#4ade80;font-weight:800;" }));
        else if (diff < 0) valSp.appendChild(_el("span", "", "(" + diff + ")", { style: "color:#fbbf24;" }));
        else valSp.appendChild(_el("span", "", "(±0)", { style: "color:#94a3b8;" }));
      }
      top.appendChild(valSp);
      bi.appendChild(top);
      bi.appendChild(_el("div", "", "平均: " + aVal + " / 1000", { style: "font-size:10.5px;color:#94a3b8;" }));
      var trk = _el("div", "v18-p39-track");
      trk.appendChild(_el("div", "v18-p39-fill", null, { style: "width:" + pct + "%;background:" + ax.color + ";" }));
      bi.appendChild(trk);
      barsWrap.appendChild(bi);
    });
    c2.appendChild(barsWrap);
    wrap.appendChild(c2);

    var c3 = _el("div", "v18-p39-card");
    var c3Title = _el("div", "v18-p39-title");
    c3Title.appendChild(_el("strong", "", "📚 教科別 振り返りタイムライン", { style: "font-size:13.5px;color:#f8fafc;" }));
    c3.appendChild(c3Title);
    var subPillsEl = _el("div", "v18-p39-pills", null, { style: "margin-bottom:10px;" });
    subPillsEl.appendChild(_el("button", "v18-p39-pill-btn " + (uiState.pfSubject === "ALL" ? "active" : ""), "すべて (" + allRecords.length + ")", { type: "button", "data-pf-sub": "ALL" }));
    SUBJECT_LIST.forEach(function (sub) {
      var cnt = allRecords.filter(function (r) { return r.subject === sub; }).length;
      subPillsEl.appendChild(_el("button", "v18-p39-pill-btn " + (uiState.pfSubject === sub ? "active" : ""), sub + " (" + cnt + ")", { type: "button", "data-pf-sub": sub }));
    });
    c3.appendChild(subPillsEl);

    var tlList = _el("div", "", null, { style: "display:flex;flex-direction:column;gap:8px;" });
    if (!filtered.length) {
      tlList.appendChild(_el("div", "", toReadable("この教科の記録はまだありません。ノート提出タブから自主学習を提出してみよう！", gradeNum), { style: "font-size:12.5px;color:#94a3b8;padding:12px;text-align:center;" }));
    } else {
      filtered.slice().reverse().slice(0, 30).forEach(function (r) {
        var ent = _el("div", "v18-p39-entry");
        var head = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;" });
        var hLeft = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;align-items:center;gap:6px;" });
        hLeft.appendChild(_el("strong", "", r.date, { style: "color:#f8fafc;font-size:12.5px;" }));
        hLeft.appendChild(_el("span", "v18-p39-chip", r.subject));
        hLeft.appendChild(createLevelBadgeEl(r.attainmentLevel));
        hLeft.appendChild(_el("strong", "", "ランク " + r.rank + "/100", { style: "color:#38bdf8;font-size:13px;" }));
        head.appendChild(hLeft);
        head.appendChild(_el("span", "", "Ⅰ:" + r.s1 + " / Ⅱ:" + r.s2 + " / Ⅲ:" + r.s3 + " / Ⅳ:" + r.s4, { style: "font-size:11px;color:#94a3b8;" }));
        ent.appendChild(head);

        var chipEls = [];
        if ((r.growthBonus || 0) > 0) chipEls.push(_el("span", "v18-p39-chip", "📈 成長+" + r.growthBonus, { style: "color:#86efac;border-color:rgba(74,222,128,.45);" }));
        if (r.reasoningChain) chipEls.push(_el("span", "v18-p39-chip", "🔗 論証チェーン", { style: "color:#fde047;border-color:rgba(250,204,21,.45);" }));
        if ((r.aiVerifyCount || 0) > 0) chipEls.push(_el("span", "v18-p39-chip", "🔍 情報検証", { style: "color:#a5f3fc;border-color:rgba(56,189,248,.45);" }));
        if (r.photoFairnessAdjusted) chipEls.push(_el("span", "v18-p39-chip", "📷 写真補正"));
        if (r.tier2Keywords) chipEls.push(_el("span", "v18-p39-chip", "💎 " + r.tier2Keywords));
        if (chipEls.length) {
          var cp = _el("div", "v18-p39-pills");
          chipEls.forEach(function (ce) { cp.appendChild(ce); });
          ent.appendChild(cp);
        }
        if (r.content) {
          ent.appendChild(_el("div", "", r.content.slice(0, 140) + (r.content.length > 140 ? "…" : ""), { style: "font-size:12px;color:#cbd5e1;line-height:1.5;" }));
        }
        if (r.inquirySeed) {
          var mb = _el("div", "v18-p39-mini-box");
          mb.appendChild(_el("span", "", "🔭 " + r.inquirySeed));
          mb.appendChild(_el("button", "v18-p39-btn sec", "📋 コピー", { type: "button", "data-p39-copy": r.inquirySeed }));
          ent.appendChild(mb);
        }
        tlList.appendChild(ent);
      });
    }
    c3.appendChild(tlList);
    wrap.appendChild(c3);
    return wrap;
  }

  function filterTeacherRecords(allRecords) {
    var q = String(uiState.tcQuery || "").trim().toLowerCase();
    return (allRecords || []).filter(function (r) {
      if (uiState.tcSubject !== "ALL" && r.subject !== uiState.tcSubject) return false;
      if (uiState.tcLevel !== "ALL" && normalizeLevel(r.attainmentLevel) !== uiState.tcLevel) return false;
      if (uiState.tcSent === "SENT" && !r.sheetSent) return false;
      if (uiState.tcSent === "UNSENT" && r.sheetSent) return false;
      if (q) {
        var hay = [r.date, r.school, r.grade, r.cls, r.num, r.name, r.subject, r.teacherMemo, r.content, r.tier2Keywords].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function buildTeacherDashboardDom(allRecords) {
    var filtered = filterTeacherRecords(allRecords);
    var total = allRecords.length;
    var unsentAll = allRecords.filter(function (r) { return !r.sheetSent; }).length;
    var counts = { L1: 0, L2: 0, L3: 0, L4: 0 };
    var rankSum = 0;
    var growthCnt = 0;
    var guardCnt = 0;
    filtered.forEach(function (r) {
      counts[normalizeLevel(r.attainmentLevel)]++;
      rankSum += Number(r.rank || 0);
      if ((r.growthBonus || 0) > 0) growthCnt++;
      if (r.wordStuffingGuard) guardCnt++;
    });
    var avgRank = filtered.length ? Math.round((rankSum / filtered.length) * 10) / 10 : 0;
    var fLen = Math.max(1, filtered.length);
    var connected = !!(SL.V14StudyInquiry100 && SL.V14StudyInquiry100.isSheetConnected && SL.V14StudyInquiry100.isSheetConnected());
    var msgColor = uiState.tcStatusTone === "ok" ? "#4ade80" : (uiState.tcStatusTone === "err" ? "#fca5a5" : "#93c5fd");

    var wrap = _el("div", "v18-p39-wrap", null, { id: TEACHER_DASH_ID, style: "margin-top:12px;" });
    var card = _el("div", "v18-p39-card", null, { style: "border-color:rgba(56,189,248,.45);" });

    var tHead = _el("div", "v18-p39-title");
    var tHeadIn = _el("div");
    tHeadIn.appendChild(_el("strong", "", "👩‍🏫 教員向け 見取り一覧・シート再送・CSV書き出し（管理者認証済み）", { style: "font-size:15px;color:#fde047;" }));
    tHeadIn.appendChild(_el("div", "", "端末内に蓄積された学習評価の到達段階（L1〜L4）・60字見取りメモを一括確認し、Googleシート再送やCSV出力ができます。", { style: "font-size:11.5px;color:#94a3b8;margin-top:2px;" }));
    tHead.appendChild(tHeadIn);
    card.appendChild(tHead);

    var kpiGrid = _el("div", "v18-p39-kpi-grid");
    var k1 = _el("div", "v18-p39-kpi");
    k1.appendChild(_el("div", "v18-p39-kpi-lbl", "表示 / 全件"));
    k1.appendChild(_el("div", "v18-p39-kpi-val", filtered.length + " / " + total));
    kpiGrid.appendChild(k1);
    var k2 = _el("div", "v18-p39-kpi");
    k2.appendChild(_el("div", "v18-p39-kpi-lbl", "平均探究ランク"));
    k2.appendChild(_el("div", "v18-p39-kpi-val", String(avgRank), { style: "color:#38bdf8;" }));
    kpiGrid.appendChild(k2);
    var k3 = _el("div", "v18-p39-kpi");
    k3.appendChild(_el("div", "v18-p39-kpi-lbl", "前回比成長 / 羅列注意"));
    var k3v = _el("div", "v18-p39-kpi-val");
    k3v.appendChild(_el("span", "", String(growthCnt), { style: "color:#4ade80;" }));
    k3v.appendChild(_txt(" / "));
    k3v.appendChild(_el("span", "", String(guardCnt), { style: "color:#fca5a5;" }));
    k3.appendChild(k3v);
    kpiGrid.appendChild(k3);
    var k4 = _el("div", "v18-p39-kpi");
    k4.appendChild(_el("div", "v18-p39-kpi-lbl", "シート未送信"));
    k4.appendChild(_el("div", "v18-p39-kpi-val", unsentAll + " 件", { style: "color:" + (unsentAll > 0 ? "#fbbf24" : "#4ade80") + ";" }));
    kpiGrid.appendChild(k4);
    card.appendChild(kpiGrid);

    var distEl = _el("div", "v18-p39-dist-bar");
    ["L1", "L2", "L3", "L4"].forEach(function (lv) {
      var pct = filtered.length ? ((counts[lv] / fLen) * 100) : 0;
      if (pct > 0) distEl.appendChild(_el("div", "", null, { title: lv + ": " + counts[lv] + "件", style: "width:" + pct.toFixed(2) + "%;background:" + LEVEL_META[lv].color + ";" }));
    });
    card.appendChild(distEl);

    var lvPills = _el("div", "v18-p39-pills", null, { style: "font-size:11px;margin-bottom:8px;" });
    [["#38bdf8", "L1 基礎: " + counts.L1], ["#4ade80", "L2 構造化: " + counts.L2], ["#facc15", "L3 探究: " + counts.L3], ["#f472b6", "L4 総合発揮: " + counts.L4]].forEach(function (pair) {
      lvPills.appendChild(_el("span", "v18-p39-chip", pair[1], { style: "color:" + pair[0] + ";" }));
    });
    card.appendChild(lvPills);

    var fRow1 = _el("div", "v18-p39-filter-row");
    var subSel = _el("select", "v18-p39-sel", null, { id: "v18-p39-tc-sub" });
    subSel.appendChild(_el("option", "", "全教科", { value: "ALL", selected: uiState.tcSubject === "ALL" }));
    SUBJECT_LIST.forEach(function (sv) {
      subSel.appendChild(_el("option", "", sv, { value: sv, selected: uiState.tcSubject === sv }));
    });
    subSel.value = uiState.tcSubject;
    fRow1.appendChild(subSel);

    var lvSel = _el("select", "v18-p39-sel", null, { id: "v18-p39-tc-lv" });
    [["ALL", "全到達段階"], ["L4", "L4 総合的発揮"], ["L3", "L3 探究・自己調整"], ["L2", "L2 構造化・関連付け"], ["L1", "L1 基礎理解"]].forEach(function (pair) {
      lvSel.appendChild(_el("option", "", pair[1], { value: pair[0], selected: uiState.tcLevel === pair[0] }));
    });
    lvSel.value = uiState.tcLevel;
    fRow1.appendChild(lvSel);

    var sentSel = _el("select", "v18-p39-sel", null, { id: "v18-p39-tc-sent" });
    [["ALL", "送信状態: すべて"], ["UNSENT", "未送信のみ"], ["SENT", "送信済のみ"]].forEach(function (pair) {
      sentSel.appendChild(_el("option", "", pair[1], { value: pair[0], selected: uiState.tcSent === pair[0] }));
    });
    sentSel.value = uiState.tcSent;
    fRow1.appendChild(sentSel);

    fRow1.appendChild(_el("input", "v18-p39-inp", null, { id: "v18-p39-tc-q", type: "text", value: uiState.tcQuery || "", placeholder: "氏名・見取りメモ・語彙で検索", style: "flex:1;min-width:160px;" }));
    card.appendChild(fRow1);

    var fRow2 = _el("div", "v18-p39-filter-row");
    fRow2.appendChild(_el("button", "v18-p39-btn ok", "📥 絞込CSV書き出し（UTF-8 BOM）", { type: "button", id: "v18-p39-tc-csv-filtered" }));
    fRow2.appendChild(_el("button", "v18-p39-btn sec", "📥 全件CSV書き出し", { type: "button", id: "v18-p39-tc-csv-all" }));
    fRow2.appendChild(_el("button", "v18-p39-btn sec", "📋 見取り所見まとめコピー", { type: "button", id: "v18-p39-tc-copy-summary" }));
    fRow2.appendChild(_el("button", "v18-p39-btn", "📤 未送信 " + unsentAll + "件をシート一括再送", { type: "button", id: "v18-p39-tc-resend-all", disabled: !connected || unsentAll === 0 || uiState.resending }));
    fRow2.appendChild(_el("button", "v18-p39-btn warn", "🗑️ 端末履歴を全削除", { type: "button", id: "v18-p39-tc-clear-all" }));
    card.appendChild(fRow2);

    card.appendChild(_el("div", "", uiState.tcStatusMsg, { id: "v18-p39-tc-msg", style: "font-size:12px;min-height:18px;margin-bottom:6px;color:" + msgColor + ";" }));

    var tw = _el("div", "v18-p39-table-wrap");
    var tbl = _el("table", "v18-p39-table");
    var thead = _el("thead");
    var thr = _el("tr");
    ["日付", "児童・生徒", "教科", "到達", "ランク", "4観点", "60字見取りメモ", "学習内容抜粋", "シート"].forEach(function (h) { thr.appendChild(_el("th", "", h)); });
    thead.appendChild(thr);
    tbl.appendChild(thead);
    var tbody = _el("tbody");
    if (!filtered.length) {
      var er = _el("tr");
      er.appendChild(_el("td", "", "条件に一致する学習記録がありません。", { colspan: "9", style: "text-align:center;color:#94a3b8;padding:14px;" }));
      tbody.appendChild(er);
    } else {
      filtered.slice().reverse().slice(0, 80).forEach(function (r) {
        var studentLabel = [r.grade, r.cls ? (r.cls + "組") : "", r.num ? (r.num + "番") : "", r.name].filter(Boolean).join(" ");
        var tr = _el("tr");
        tr.appendChild(_el("td", "", r.date));
        var tdStu = _el("td");
        tdStu.appendChild(_el("strong", "", studentLabel));
        tdStu.appendChild(_el("div", "", r.school || "", { style: "font-size:10px;color:#94a3b8;" }));
        tr.appendChild(tdStu);
        tr.appendChild(_el("td", "", r.subject));
        var tdLv = _el("td");
        tdLv.appendChild(createLevelBadgeEl(r.attainmentLevel));
        if (r.wordStuffingGuard) {
          tdLv.appendChild(_txt(" "));
          tdLv.appendChild(_el("span", "v18-p39-chip", "羅列注意", { style: "color:#fca5a5;border-color:rgba(248,113,113,.5);" }));
        }
        tr.appendChild(tdLv);
        var tdRk = _el("td");
        tdRk.appendChild(_el("strong", "", String(r.rank), { style: "color:#38bdf8;" }));
        if (r.growthBonus > 0) tdRk.appendChild(_el("div", "", "成長+" + r.growthBonus, { style: "font-size:10px;color:#4ade80;" }));
        tr.appendChild(tdRk);
        var tdAx = _el("td", "", null, { style: "white-space:nowrap;" });
        tdAx.appendChild(_txt("Ⅰ:" + r.s1 + " Ⅱ:" + r.s2));
        tdAx.appendChild(_el("br"));
        tdAx.appendChild(_txt("Ⅲ:" + r.s3 + " Ⅳ:" + r.s4));
        tr.appendChild(tdAx);
        var tdMemo = _el("td", "", null, { style: "min-width:190px;line-height:1.45;" });
        tdMemo.appendChild(_txt(r.teacherMemo || "—"));
        if (r.tier2Keywords) tdMemo.appendChild(_el("div", "", "中核語: " + r.tier2Keywords, { style: "font-size:10px;color:#7dd3fc;margin-top:2px;" }));
        tr.appendChild(tdMemo);
        tr.appendChild(_el("td", "", (r.content || "").slice(0, 75) + ((r.content || "").length > 75 ? "…" : ""), { style: "max-width:180px;font-size:11px;color:#cbd5e1;" }));
        var tdSent = _el("td");
        if (r.sheetSent) tdSent.appendChild(_el("span", "v18-p39-chip", "送信済", { style: "color:#86efac;border-color:rgba(74,222,128,.45);" }));
        else tdSent.appendChild(_el("button", "v18-p39-btn", "📤 再送", { type: "button", style: "padding:3px 7px;font-size:11px;", "data-tc-resend-one": r.id }));
        tr.appendChild(tdSent);
        tbody.appendChild(tr);
      });
    }
    tbl.appendChild(tbody);
    tw.appendChild(tbl);
    card.appendChild(tw);

    var det = _el("details", "", null, { style: "margin-top:10px;background:rgba(15,23,42,.7);border:1px solid rgba(148,163,184,.3);border-radius:9px;padding:8px 10px;" });
    det.appendChild(_el("summary", "", "🛠️ Phase 37〜39 拡張列対応 Google Apps Script（GAS）受信コードを表示", { style: "cursor:pointer;font-size:12.5px;font-weight:800;color:#7dd3fc;" }));
    var gasBar = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap;" });
    gasBar.appendChild(_el("span", "", "スプレッドシートの「拡張機能 → Apps Script」に貼り付けてウェブアプリとしてデプロイしてください。", { style: "font-size:11.5px;color:#cbd5e1;" }));
    gasBar.appendChild(_el("button", "v18-p39-btn", "📋 GASコードをコピー", { type: "button", id: "v18-p39-tc-copy-gas" }));
    det.appendChild(gasBar);
    det.appendChild(_el("pre", "v18-p39-gas-pre", buildGasTemplateCode()));
    card.appendChild(det);

    wrap.appendChild(card);
    return wrap;
  }

  function bindPortfolioEvents(body, modal) {
    var root = body.querySelector("#" + PORTFOLIO_WRAP_ID);
    if (!root) return;
    root.querySelectorAll("[data-pf-sub]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        uiState.pfSubject = btn.getAttribute("data-pf-sub") || "ALL";
        playSE("cursor");
        renderPortfolioIntoBody(modal, body);
      });
    });
    root.querySelectorAll("[data-p39-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var txt = btn.getAttribute("data-p39-copy") || "";
        copyTextSafe(txt).then(function (ok) {
          playSE("confirm");
          btn.textContent = ok ? "✅ コピー済み" : "コピー不可";
          setTimeout(function () { btn.textContent = "📋 コピー"; }, 1400);
        });
      });
    });
    root.querySelectorAll("[data-p39-goto-note]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        uiState.portfolioActive = false;
        var noteBtn = modal.querySelector('.v14-pk-tabs .v14-pk-tab[data-tab="note"]');
        if (noteBtn && typeof noteBtn.click === "function") noteBtn.click();
      });
    });
    var clr = root.querySelector("[data-p39-clear-local]");
    if (clr) {
      clr.addEventListener("click", function () {
        var ok = typeof window.confirm === "function"
          ? window.confirm("この端末に保存されている家庭学習ポートフォリオ履歴を削除しますか？（Googleスプレッドシートに送信済みの記録は消えません）")
          : true;
        if (!ok) return;
        clearRecords();
        playSE("cursor");
        renderPortfolioIntoBody(modal, body);
      });
    }
  }

  function renderPortfolioIntoBody(modal, body) {
    if (!modal || !body) return false;
    isPatching = true;
    try {
      ensureStyles();
      modal.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-tab") === TAB_KEY);
      });
      _clear(body);
      body.appendChild(buildPortfolioDom(loadRecords()));
      bindPortfolioEvents(body, modal);
      return true;
    } finally {
      isPatching = false;
    }
  }

  function bindTeacherDashboardEvents(dashEl, modal, body) {
    var subSel = dashEl.querySelector("#v18-p39-tc-sub");
    var lvSel = dashEl.querySelector("#v18-p39-tc-lv");
    var sentSel = dashEl.querySelector("#v18-p39-tc-sent");
    var qInp = dashEl.querySelector("#v18-p39-tc-q");

    function rerender() {
      syncTeacherDashboard(modal, body, true);
    }

    if (subSel) subSel.addEventListener("change", function () { uiState.tcSubject = subSel.value; rerender(); });
    if (lvSel) lvSel.addEventListener("change", function () { uiState.tcLevel = lvSel.value; rerender(); });
    if (sentSel) sentSel.addEventListener("change", function () { uiState.tcSent = sentSel.value; rerender(); });
    if (qInp) {
      qInp.addEventListener("input", function () {
        uiState.tcQuery = qInp.value;
        rerender();
        var nextInp = body.querySelector("#v18-p39-tc-q");
        if (nextInp && typeof nextInp.focus === "function") {
          nextInp.focus();
          try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (_) { void _; }
        }
      });
    }

    var csvF = dashEl.querySelector("#v18-p39-tc-csv-filtered");
    if (csvF) {
      csvF.addEventListener("click", function () {
        var recs = filterTeacherRecords(loadRecords());
        if (!recs.length) {
          uiState.tcStatusMsg = "書き出す対象レコードがありません。";
          uiState.tcStatusTone = "err";
          rerender();
          return;
        }
        downloadCsv(recs, "hoshivatari_study_filtered_");
        playSE("confirm");
        uiState.tcStatusMsg = "絞込結果 " + recs.length + "件を UTF-8 BOM付き CSV で書き出しました。";
        uiState.tcStatusTone = "ok";
        rerender();
      });
    }

    var csvA = dashEl.querySelector("#v18-p39-tc-csv-all");
    if (csvA) {
      csvA.addEventListener("click", function () {
        var recs = loadRecords();
        if (!recs.length) {
          uiState.tcStatusMsg = "書き出す学習記録がありません。";
          uiState.tcStatusTone = "err";
          rerender();
          return;
        }
        downloadCsv(recs, "hoshivatari_study_all_");
        playSE("confirm");
        uiState.tcStatusMsg = "全件 " + recs.length + "件を UTF-8 BOM付き CSV で書き出しました。";
        uiState.tcStatusTone = "ok";
        rerender();
      });
    }

    var copySum = dashEl.querySelector("#v18-p39-tc-copy-summary");
    if (copySum) {
      copySum.addEventListener("click", function () {
        var recs = filterTeacherRecords(loadRecords());
        copyTextSafe(buildTeacherSummaryText(recs)).then(function (ok) {
          playSE("confirm");
          uiState.tcStatusMsg = ok ? ("見取り所見まとめ（" + recs.length + "件）をクリップボードにコピーしました。") : "クリップボードへのコピーに失敗しました。";
          uiState.tcStatusTone = ok ? "ok" : "err";
          rerender();
        });
      });
    }

    var copyGas = dashEl.querySelector("#v18-p39-tc-copy-gas");
    if (copyGas) {
      copyGas.addEventListener("click", function () {
        copyTextSafe(buildGasTemplateCode()).then(function (ok) {
          playSE("confirm");
          uiState.tcStatusMsg = ok ? "Phase 37〜39 対応 GASコードをコピーしました。" : "コピーに失敗しました。";
          uiState.tcStatusTone = ok ? "ok" : "err";
          rerender();
        });
      });
    }

    var resendAll = dashEl.querySelector("#v18-p39-tc-resend-all");
    if (resendAll) {
      resendAll.addEventListener("click", function () {
        if (uiState.resending) return;
        uiState.resending = true;
        uiState.tcStatusMsg = "未送信レコードをスプレッドシートへ送信しています…";
        uiState.tcStatusTone = "info";
        rerender();
        resendRecords(loadRecords()).then(function (r) {
          uiState.resending = false;
          uiState.tcStatusMsg = r.message;
          uiState.tcStatusTone = r.ok ? "ok" : "err";
          playSE(r.ok ? "confirm" : "wrong");
          rerender();
        });
      });
    }

    dashEl.querySelectorAll("[data-tc-resend-one]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tc-resend-one");
        var rec = loadRecords().filter(function (x) { return x && x.id === id; });
        if (!rec.length) return;
        resendRecords(rec).then(function (r) {
          uiState.tcStatusMsg = r.message;
          uiState.tcStatusTone = r.ok ? "ok" : "err";
          playSE(r.ok ? "confirm" : "wrong");
          rerender();
        });
      });
    });

    var clrAll = dashEl.querySelector("#v18-p39-tc-clear-all");
    if (clrAll) {
      clrAll.addEventListener("click", function () {
        var ok = typeof window.confirm === "function"
          ? window.confirm("この端末内の家庭学習見取り履歴をすべて削除しますか？（送信済みスプレッドシートのデータは残ります）")
          : true;
        if (!ok) return;
        clearRecords();
        uiState.tcStatusMsg = "端末内の学習記録履歴を削除しました。";
        uiState.tcStatusTone = "info";
        rerender();
      });
    }
  }

  function syncTeacherDashboard(modal, body, forceRebuild) {
    if (!modal || !body) return false;
    var activeTab = modal.querySelector(".v14-pk-tabs .v14-pk-tab.active");
    var isSheet = !!(activeTab && activeTab.getAttribute("data-tab") === "sheet");
    var unlocked = isSheet && isTeacherUnlocked() && !modal.classList.contains("v18-sheet-locked") && !body.querySelector("#v18-sheet-tab-lock");

    var existing = body.querySelector("#" + TEACHER_DASH_ID);
    if (!unlocked) {
      if (existing && existing.parentNode) {
        isPatching = true;
        try { existing.parentNode.removeChild(existing); } finally { isPatching = false; }
      }
      return false;
    }

    var allRecords = loadRecords();
    var connected = !!(SL.V14StudyInquiry100 && SL.V14StudyInquiry100.isSheetConnected && SL.V14StudyInquiry100.isSheetConnected());
    var sig = [
      allRecords.length,
      allRecords.length ? allRecords[allRecords.length - 1].id : "",
      allRecords.filter(function (r) { return !r.sheetSent; }).length,
      connected ? 1 : 0,
      uiState.tcSubject, uiState.tcLevel, uiState.tcSent, uiState.tcQuery,
      uiState.tcStatusMsg, uiState.resending ? 1 : 0
    ].join("|");

    if (!forceRebuild && existing && existing.getAttribute("data-p39-sig") === sig) {
      return true;
    }

    isPatching = true;
    try {
      ensureStyles();
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var dashEl = buildTeacherDashboardDom(allRecords);
      if (dashEl) {
        dashEl.setAttribute("data-p39-sig", sig);
        body.appendChild(dashEl);
        bindTeacherDashboardEvents(dashEl, modal, body);
      }
      return true;
    } finally {
      isPatching = false;
    }
  }

  function ensurePortfolioTabAndQuickButton(modal) {
    if (!modal) return;
    var tabs = modal.querySelector(".v14-pk-tabs");
    if (tabs) {
      var pfBtn = tabs.querySelector('.v14-pk-tab[data-tab="' + TAB_KEY + '"]');
      if (!pfBtn) {
        isPatching = true;
        try {
          pfBtn = document.createElement("button");
          pfBtn.type = "button";
          pfBtn.className = "v14-pk-tab";
          pfBtn.setAttribute("data-tab", TAB_KEY);
          pfBtn.textContent = "📈 成長ポートフォリオ";
          var noteBtn = tabs.querySelector('.v14-pk-tab[data-tab="note"]');
          if (noteBtn && noteBtn.nextSibling) tabs.insertBefore(pfBtn, noteBtn.nextSibling);
          else tabs.appendChild(pfBtn);
        } finally {
          isPatching = false;
        }
      }
      if (!pfBtn._p39Bound) {
        pfBtn._p39Bound = true;
        pfBtn.addEventListener("click", function () {
          uiState.portfolioActive = true;
          playSE("cursor");
          var b = modal.querySelector(".v14-pk-body");
          if (b) renderPortfolioIntoBody(modal, b);
        });
      }
      tabs.querySelectorAll(".v14-pk-tab").forEach(function (b) {
        var t = b.getAttribute("data-tab");
        if (t !== TAB_KEY && !b._p39LeaveBound) {
          b._p39LeaveBound = true;
          b.addEventListener("click", function () {
            uiState.portfolioActive = false;
            scheduleSync();
          });
        }
      });
    }

    var sumBar = modal.querySelector("#v18-study-summary-bar .v18-hs-actions");
    if (sumBar && !sumBar.querySelector("#" + QUICK_BTN_ID)) {
      isPatching = true;
      try {
        var qbtn = document.createElement("button");
        qbtn.type = "button";
        qbtn.id = QUICK_BTN_ID;
        qbtn.className = "v18-hs-qbtn";
        qbtn.textContent = "📈 成長ポートフォリオ";
        qbtn.addEventListener("click", function () {
          var tbtn = modal.querySelector('.v14-pk-tabs .v14-pk-tab[data-tab="' + TAB_KEY + '"]');
          if (tbtn && typeof tbtn.click === "function") tbtn.click();
        });
        if (sumBar.firstChild) sumBar.insertBefore(qbtn, sumBar.firstChild);
        else sumBar.appendChild(qbtn);
      } finally {
        isPatching = false;
      }
    }
  }

  function syncNow() {
    if (isPatching || typeof document === "undefined") return false;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) return false;
    ensureStyles();
    ensurePortfolioTabAndQuickButton(modal);
    var body = modal.querySelector(".v14-pk-body");
    if (!body) return false;

    var curActiveTab = modal.querySelector(".v14-pk-tabs .v14-pk-tab.active");
    if (curActiveTab && curActiveTab.getAttribute("data-tab") !== TAB_KEY) {
      uiState.portfolioActive = false;
    }
    if (uiState.portfolioActive) {
      if (!body.querySelector("#" + PORTFOLIO_WRAP_ID)) {
        renderPortfolioIntoBody(modal, body);
      }
      return true;
    }

    return syncTeacherDashboard(modal, body, false);
  }

  function scheduleSync() {
    if (isPatching || scheduledTimer) return;
    scheduledTimer = setTimeout(function () {
      scheduledTimer = null;
      attachBodyObserverIfReady();
      syncNow();
    }, 35);
  }

  function attachBodyObserverIfReady() {
    if (typeof document === "undefined" || typeof MutationObserver !== "function") return;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) return;
    var body = modal.querySelector(".v14-pk-body");
    if (!body || body === observedBodyEl) return;
    if (bodyObserver) {
      try { bodyObserver.disconnect(); } catch (_) { void _; }
    }
    observedBodyEl = body;
    bodyObserver = new MutationObserver(function () {
      if (isPatching) return;
      scheduleSync();
    });
    bodyObserver.observe(body, { childList: true, subtree: false });
  }

  function installHooks() {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.sendRecordToSheetIfConnected === "function" && !iq._p39PortfolioHooked) {
      var prevSend = iq.sendRecordToSheetIfConnected;
      iq.sendRecordToSheetIfConnected = function (payload) {
        var skipRecord = !!(payload && payload._p39SkipRecord);
        var cleanPayload = {};
        if (payload && typeof payload === "object") {
          for (var k in payload) {
            if (Object.prototype.hasOwnProperty.call(payload, k) && k !== "_p39SkipRecord") {
              cleanPayload[k] = payload[k];
            }
          }
        }
        var createdRec = null;
        if (!skipRecord) {
          var lastEval = (SL.V18StudyInquiryNextCurriculum && typeof SL.V18StudyInquiryNextCurriculum.getLastEvaluation === "function")
            ? SL.V18StudyInquiryNextCurriculum.getLastEvaluation()
            : null;
          createdRec = addRecord(buildRecordFromSubmission(cleanPayload, lastEval));
        }

        var prom = prevSend(cleanPayload);
        if (prom && typeof prom.then === "function") {
          return prom.then(function (sRes) {
            if (createdRec && sRes && sRes.saved) {
              updateRecordSent(createdRec.id, true);
            }
            scheduleSync();
            return sRes;
          });
        }
        if (createdRec && prom && prom.saved) {
          updateRecordSent(createdRec.id, true);
        }
        scheduleSync();
        return prom;
      };
      iq._p39PortfolioHooked = true;
    }

    if (typeof document !== "undefined" && typeof MutationObserver === "function" && !rootObserver && document.body) {
      rootObserver = new MutationObserver(function () {
        if (isPatching) return;
        attachBodyObserverIfReady();
        if (document.getElementById("v14-study-park-modal")) scheduleSync();
      });
      rootObserver.observe(document.body, { childList: true, subtree: false });
    }
    attachBodyObserverIfReady();
    syncNow();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installHooks);
    } else {
      installHooks();
    }
  } else {
    installHooks();
  }

  SL.V18StudyPortfolioTeacherPro = {
    _ver: 1,
    STORAGE_KEY: STORAGE_KEY,
    loadRecords: loadRecords,
    saveRecords: saveRecords,
    clearRecords: clearRecords,
    addRecord: addRecord,
    buildRecordFromSubmission: buildRecordFromSubmission,
    buildCsvContent: buildCsvContent,
    buildTeacherSummaryText: buildTeacherSummaryText,
    buildGasTemplateCode: buildGasTemplateCode,
    buildTrendSvg: buildTrendSvg,
    resendRecords: resendRecords,
    syncNow: syncNow,
    installHooks: installHooks,
    openPortfolioTab: function () {
      var modal = typeof document !== "undefined" ? document.getElementById("v14-study-park-modal") : null;
      if (!modal) return false;
      ensurePortfolioTabAndQuickButton(modal);
      var btn = modal.querySelector('.v14-pk-tabs .v14-pk-tab[data-tab="' + TAB_KEY + '"]');
      if (btn && typeof btn.click === "function") { btn.click(); return true; }
      return false;
    }
  };
})();
/* V18_STUDY_PORTFOLIO_TEACHER_PRO_END */
