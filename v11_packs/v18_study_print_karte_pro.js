/* v18_study_print_karte_pro.js - Phase 40 (v1): A4 Printable Student Reflection Sheet & Password-Protected Teacher Individual Karte / Shoken Draft Generator (Non-Destructive) */
(function () {
  "use strict";
  var SL = (typeof window !== "undefined" ? (window.SL = window.SL || {}) : (globalThis.SL = globalThis.SL || {}));
  if (SL.V18StudyPrintKartePro && SL.V18StudyPrintKartePro._ver >= 1) return;

  var STORAGE_KEY = "sl_v18_study_portfolio_v1";
  var STYLE_ID = "v18-p40-print-karte-style";
  var PF_BAR_ID = "v18-p40-pf-print-bar";
  var TC_PANEL_ID = "v18-p40-teacher-karte-panel";
  var PRINT_OVERLAY_ID = "v18-p40-print-overlay";

  var LEVEL_META = {
    L1: { num: 1, short: "L1 基礎", label: "L1 基礎理解", color: "#0284c7", bg: "#e0f2fe", shape: "circle", mark: "●" },
    L2: { num: 2, short: "L2 構造化", label: "L2 構造化・関連付け", color: "#15803d", bg: "#dcfce7", shape: "triangle", mark: "▲" },
    L3: { num: 3, short: "L3 探究", label: "L3 探究・自己調整", color: "#a16207", bg: "#fef9c3", shape: "star", mark: "★" },
    L4: { num: 4, short: "L4 総合発揮", label: "L4 総合的発揮", color: "#be185d", bg: "#fce7f3", shape: "diamond", mark: "◆" }
  };

  /* P67_5DOMAIN_PRINT_KARTE */
  var DOMAIN5_KEYS = ["d1", "d2", "d3", "d4", "d5"];
  function calcDom5(rec, key) {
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
  }

  var AXIS_INFO = {
    d1: {
      code: "①",
      name: "課題設定と自律的選択",
      strengthKeigo: "授業のめあてや自分の課題に応じて、取り組む内容を主体的に選べています。",
      strengthDa: "授業のめあてや自身の課題に応じて、学習内容を自律的に選択できている。",
      nextKeigo: "今後は「なぜこの課題を選んだか」を一文添えると、目的意識がいっそう明確になります。",
      nextDa: "今後は課題選択の理由を一文で明示することで、目的意識のさらなる向上が期待できる。"
    },
    d2: {
      code: "②",
      name: "学習方略の活用と自己調整",
      strengthKeigo: "色分けや図表化、解き直しなど、内容に合った学び方の工夫を安定して活かせています。",
      strengthDa: "図表化や解き直しなど、学習内容に応じた方略を適切に活用し自己調整できている。",
      nextKeigo: "今後はつまずいた場面で別の解き方や整理法に切り替える工夫を重ねると、さらに伸びます。",
      nextDa: "今後はつまずきに応じて方略を柔軟に切り替える習慣を定着させることで、さらなる伸長が期待できる。"
    },
    d3: {
      code: "③",
      name: "意味理解と「外化」による定着",
      strengthKeigo: "分かったことや根拠を自分の言葉・図・式で表しながら、確かな理解につなげています。",
      strengthDa: "学習内容の意味や根拠を自分の言葉・図・式で外化し、確かな定着につなげている。",
      nextKeigo: "今後は「なぜそう言えるか」の理由や具体例を添えて書くと、理解がいっそう深まります。",
      nextDa: "今後は根拠や具体例を結び付けて外化する記述を増やすことで、深い理解の定着が期待できる。"
    },
    d4: {
      code: "④",
      name: "授業・他者・生活との往還",
      strengthKeigo: "授業での学びや既習事項、身の回りの事象と結び付けながら考えを広げています。",
      strengthDa: "授業での学びや既習事項、生活経験と往還しながら思考を広げている。",
      nextKeigo: "今後は家庭で見つけた疑問を次の授業や友達との対話へ持ち込むと、学びがさらに深まります。",
      nextDa: "今後は家庭学習で生じた問いを授業や協働場面へ還流させることで、学びの連続性がいっそう高まる。"
    },
    d5: {
      code: "⑤",
      name: "振り返りとメタ認知",
      strengthKeigo: "自分の理解度や考えの変容を振り返り、次の一手につなげる力が育っています。",
      strengthDa: "自身の理解度や思考の変容をメタ認知的に振り返り、次の学習行動へつなげている。",
      nextKeigo: "今後は「できるようになったこと」と「次に試す工夫」を具体的に書き添えると、探究がさらに続きます。",
      nextDa: "今後は成果と残る課題、次時の具体的な方略を一文で記述することで、自己調整力のさらなる向上が期待できる。"
    }
  };
  AXIS_INFO.s1 = AXIS_INFO.d2;
  AXIS_INFO.s2 = AXIS_INFO.d3;
  AXIS_INFO.s3 = AXIS_INFO.d1;
  AXIS_INFO.s4 = AXIS_INFO.d5;

  var uiState = {
    pfRange: "recent10", // recent10 | all | subject
    tcStudentKey: "",
    tcStyle: "keigo",    // keigo | da
    tcLength: "standard", // standard | short
    tcCustomMap: {},     // key -> edited shoken text
    tcStatusMsg: "",
    tcStatusTone: "info"
  };

  var isMutating = false;
  var scheduledTimer = null;
  var rootObserver = null;
  var bodyObserver = null;
  var lastObservedBody = null;
  var lastPfSig = "";
  var lastTcSig = "";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeCloseScript(s) {
    return String(s || "").replace(/<\/(script)/gi, "<\\/$1");
  }

  function normalizeLevel(lv) {
    var k = String(lv || "L1").toUpperCase().trim();
    return LEVEL_META[k] ? k : "L1";
  }

  function toReadable(text, gradeNum) {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.toGradeReadableText === "function") {
      try {
        return iq.toGradeReadableText(String(text || ""), gradeNum || 5);
      } catch (e) { void e; }
    }
    return String(text || "");
  }

  function playSE(name) {
    try {
      if (SL.Audio && typeof SL.Audio.se === "function") SL.Audio.se(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (e) { void e; }
  }

  function formatDateYMD(d) {
    var dt = d instanceof Date ? d : new Date();
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var day = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function loadRecords() {
    if (SL.V18StudyPortfolioTeacherPro && typeof SL.V18StudyPortfolioTeacherPro.loadRecords === "function") {
      try {
        var r = SL.V18StudyPortfolioTeacherPro.loadRecords();
        if (Array.isArray(r)) return r;
      } catch (e) { void e; }
    }
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function isTeacherUnlocked() {
    try {
      if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.isSheetTabUnlocked === "function") {
        return !!SL.V18HomeStudyRestore.isSheetTabUnlocked();
      }
    } catch (e) { void e; }
    return false;
  }

  function copyTextSafe(text) {
    var str = String(text || "");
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
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function downloadHtmlFile(htmlDoc, filename) {
    try {
      if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof document === "undefined") return false;
      var blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) { void e; }
        try { URL.revokeObjectURL(url); } catch (e) { void e; }
      }, 300);
      return true;
    } catch (e) {
      return false;
    }
  }

  function studentGroupKey(r) {
    var rec = r || {};
    var parts = [
      String(rec.school || "").trim(),
      String(rec.grade || "").trim(),
      String(rec.cls || "").trim(),
      String(rec.num || "").trim(),
      String(rec.name || "匿名").trim()
    ];
    return parts.join("|");
  }

  function formatStudentLabel(r) {
    var rec = r || {};
    var chunks = [];
    if (rec.grade) chunks.push(String(rec.grade));
    if (rec.cls) chunks.push(String(rec.cls) + "組");
    if (rec.num) chunks.push(String(rec.num) + "番");
    chunks.push(String(rec.name || "匿名"));
    return chunks.filter(Boolean).join(" ");
  }

  function groupRecordsByStudent(records) {
    var map = {};
    var order = [];
    (records || []).forEach(function (r) {
      if (!r || typeof r !== "object") return;
      var k = studentGroupKey(r);
      if (!map[k]) {
        map[k] = {
          key: k,
          school: String(r.school || "未設定"),
          grade: String(r.grade || ""),
          gradeNum: Number(r.gradeNum || 5) || 5,
          cls: String(r.cls || ""),
          num: String(r.num || ""),
          name: String(r.name || "匿名"),
          label: formatStudentLabel(r),
          records: []
        };
        order.push(k);
      }
      map[k].records.push(r);
    });
    return order.map(function (k) {
      var g = map[k];
      g.records.sort(function (a, b) {
        return String(a.createdAt || a.date || "").localeCompare(String(b.createdAt || b.date || ""));
      });
      var sumRank = 0;
      var bestLv = "L1";
      var bestLvNum = 0;
      g.records.forEach(function (r) {
        sumRank += Number(r.rank || 0);
        var lv = normalizeLevel(r.attainmentLevel);
        if (LEVEL_META[lv].num > bestLvNum) {
          bestLvNum = LEVEL_META[lv].num;
          bestLv = lv;
        }
      });
      g.count = g.records.length;
      g.avgRank = g.count ? Math.round(sumRank / g.count) : 0;
      g.bestLevel = bestLv;
      return g;
    }).sort(function (a, b) {
      if (a.gradeNum !== b.gradeNum) return a.gradeNum - b.gradeNum;
      var cA = parseInt(a.cls, 10) || 0, cB = parseInt(b.cls, 10) || 0;
      if (cA !== cB) return cA - cB;
      var nA = parseInt(a.num, 10) || 0, nB = parseInt(b.num, 10) || 0;
      if (nA !== nB) return nA - nB;
      return a.name.localeCompare(b.name, "ja");
    });
  }

  function computeStats(records) {
    var list = Array.isArray(records) ? records : [];
    var total = list.length;
    var bestRank = 0;
    var sumRank = 0;
    var bestLvNum = 0;
    var bestLv = "L1";
    var growthCount = 0;
    var reasoningCount = 0;
    var verifyCount = 0;
    var guardCount = 0;
    var photoFairCount = 0;
    var levelCounts = { L1: 0, L2: 0, L3: 0, L4: 0 };
    var subjectCounts = {};
    var sumAxes = { s1: 0, s2: 0, s3: 0, s4: 0, d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 };
    var keywordSet = {};
    var srlSet = {};

    list.forEach(function (r) {
      var rk = Number(r.rank || 0) || 0;
      if (rk > bestRank) bestRank = rk;
      sumRank += rk;
      var lv = normalizeLevel(r.attainmentLevel);
      levelCounts[lv]++;
      if (LEVEL_META[lv].num > bestLvNum) {
        bestLvNum = LEVEL_META[lv].num;
        bestLv = lv;
      }
      if (Number(r.growthBonus || 0) > 0) growthCount++;
      if (r.reasoningChain) reasoningCount++;
      if (Number(r.aiVerifyCount || 0) > 0) verifyCount++;
      if (r.wordStuffingGuard) guardCount++;
      if (r.photoFairnessAdjusted) photoFairCount++;

      var sub = String(r.subject || "情報・総合・その他");
      subjectCounts[sub] = (subjectCounts[sub] || 0) + 1;

      sumAxes.s1 += Number(r.s1 || 0) || 0;
      sumAxes.s2 += Number(r.s2 || 0) || 0;
      sumAxes.s3 += Number(r.s3 || 0) || 0;
      sumAxes.s4 += Number(r.s4 || 0) || 0;
      DOMAIN5_KEYS.forEach(function (dk) { sumAxes[dk] += calcDom5(r, dk); });

      String(r.tier2Keywords || "").split(/[・,、\s]+/).forEach(function (w) {
        var t = w.trim();
        if (t && t.length <= 24) keywordSet[t] = (keywordSet[t] || 0) + 1;
      });
      String(r.srlSummary || "").split(/[・,、\s]+/).forEach(function (w) {
        var t = w.trim();
        if (t && t.length <= 24) srlSet[t] = (srlSet[t] || 0) + 1;
      });
    });

    var avgAxes = {
      s1: total ? Math.round(sumAxes.s1 / total) : 0,
      s2: total ? Math.round(sumAxes.s2 / total) : 0,
      s3: total ? Math.round(sumAxes.s3 / total) : 0,
      s4: total ? Math.round(sumAxes.s4 / total) : 0,
      d1: total ? Math.round(sumAxes.d1 / total) : 0,
      d2: total ? Math.round(sumAxes.d2 / total) : 0,
      d3: total ? Math.round(sumAxes.d3 / total) : 0,
      d4: total ? Math.round(sumAxes.d4 / total) : 0,
      d5: total ? Math.round(sumAxes.d5 / total) : 0
    };
    var latest = total ? list[total - 1] : null;
    var latestAxes = latest ? {
      s1: Number(latest.s1 || 0) || 0,
      s2: Number(latest.s2 || 0) || 0,
      s3: Number(latest.s3 || 0) || 0,
      s4: Number(latest.s4 || 0) || 0,
      d1: calcDom5(latest, "d1"),
      d2: calcDom5(latest, "d2"),
      d3: calcDom5(latest, "d3"),
      d4: calcDom5(latest, "d4"),
      d5: calcDom5(latest, "d5")
    } : { s1: 0, s2: 0, s3: 0, s4: 0, d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 };

    var axisKeys = DOMAIN5_KEYS;
    var strongestAxis = "d1";
    var weakestAxis = "d5";
    var maxV = -1;
    var minV = 999;
    axisKeys.forEach(function (k) {
      if (avgAxes[k] > maxV) { maxV = avgAxes[k]; strongestAxis = k; }
      if (avgAxes[k] < minV) { minV = avgAxes[k]; weakestAxis = k; }
    });

    var topKeywords = Object.keys(keywordSet).sort(function (a, b) {
      return keywordSet[b] - keywordSet[a];
    }).slice(0, 6);

    var topSrl = Object.keys(srlSet).sort(function (a, b) {
      return srlSet[b] - srlSet[a];
    }).slice(0, 4);

    var subjectsSorted = Object.keys(subjectCounts).sort(function (a, b) {
      return subjectCounts[b] - subjectCounts[a];
    });

    return {
      total: total,
      bestRank: bestRank,
      avgRank: total ? Math.round(sumRank / total) : 0,
      bestLevel: bestLv,
      bestLevelNum: bestLvNum,
      growthCount: growthCount,
      reasoningCount: reasoningCount,
      verifyCount: verifyCount,
      guardCount: guardCount,
      photoFairCount: photoFairCount,
      levelCounts: levelCounts,
      subjectCounts: subjectCounts,
      subjectsSorted: subjectsSorted,
      avgAxes: avgAxes,
      latestAxes: latestAxes,
      strongestAxis: strongestAxis,
      weakestAxis: weakestAxis,
      topKeywords: topKeywords,
      topSrl: topSrl,
      latest: latest,
      first: total ? list[0] : null
    };
  }

  function buildPrintTrendSvg(records) {
    var slice = (records || []).slice(-12);
    var W = 540, H = 148, padL = 36, padR = 16, padT = 18, padB = 26;
    if (!slice.length) {
      return '<div style="text-align:center;color:#475569;font-size:11px;padding:16px;border:1px dashed #94a3b8;border-radius:6px;">まだ記録がありません</div>';
    }
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    var pts = slice.map(function (r, idx) {
      var x = slice.length === 1 ? (padL + innerW / 2) : (padL + (innerW * idx / (slice.length - 1)));
      var rk = Math.max(0, Math.min(100, Number(r.rank || 0)));
      var y = padT + innerH * (1 - rk / 100);
      var lv = normalizeLevel(r.attainmentLevel);
      return {
        x: x, y: y, rk: rk, lv: lv,
        meta: LEVEL_META[lv],
        date: String(r.date || "").slice(5)
      };
    });

    var guides = [25, 50, 75, 100].map(function (gv) {
      var gy = padT + innerH * (1 - gv / 100);
      return '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#cbd5e1" stroke-dasharray="3,3" stroke-width="1"/>' +
        '<text x="' + (padL - 5) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="#475569">' + gv + '</text>';
    }).join("");

    var polyStr = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    var lineEl = pts.length >= 2
      ? '<polyline fill="none" stroke="#1e293b" stroke-width="2" points="' + polyStr + '"/>'
      : "";

    var nodes = pts.map(function (p) {
      var marker = "";
      if (p.meta.shape === "triangle") {
        marker = '<polygon points="' + p.x.toFixed(1) + ',' + (p.y - 6).toFixed(1) + ' ' + (p.x - 5.5).toFixed(1) + ',' + (p.y + 4.5).toFixed(1) + ' ' + (p.x + 5.5).toFixed(1) + ',' + (p.y + 4.5).toFixed(1) + '" fill="' + p.meta.color + '" stroke="#0f172a" stroke-width="1.2"/>';
      } else if (p.meta.shape === "diamond") {
        marker = '<polygon points="' + p.x.toFixed(1) + ',' + (p.y - 6).toFixed(1) + ' ' + (p.x + 6).toFixed(1) + ',' + p.y.toFixed(1) + ' ' + p.x.toFixed(1) + ',' + (p.y + 6).toFixed(1) + ' ' + (p.x - 6).toFixed(1) + ',' + p.y.toFixed(1) + '" fill="' + p.meta.color + '" stroke="#0f172a" stroke-width="1.2"/>';
      } else if (p.meta.shape === "star") {
        marker = '<rect x="' + (p.x - 4.8).toFixed(1) + '" y="' + (p.y - 4.8).toFixed(1) + '" width="9.6" height="9.6" fill="' + p.meta.color + '" stroke="#0f172a" stroke-width="1.2"/>';
      } else {
        marker = '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="5" fill="' + p.meta.color + '" stroke="#0f172a" stroke-width="1.2"/>';
      }
      return '<g>' +
        marker +
        '<text x="' + p.x.toFixed(1) + '" y="' + Math.max(11, p.y - 8).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#0f172a">' + p.lv + '(' + p.rk + ')</text>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="8.5" fill="#475569">' + esc(p.date) + '</text>' +
      '</g>';
    }).join("");

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:540px;height:auto;display:block;margin:0 auto;">' +
      guides +
      '<line x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '" stroke="#64748b" stroke-width="1.2"/>' +
      lineEl + nodes +
    '</svg>';
  }

  function generateTeacherShokenDraft(studentRecords, opts) {
    var options = opts && typeof opts === "object" ? opts : {};
    var style = options.style === "da" ? "da" : "keigo";
    var length = options.length === "short" ? "short" : "standard";
    var list = Array.isArray(studentRecords) ? studentRecords : [];
    if (!list.length) {
      return {
        text: style === "da"
          ? "家庭学習の記録がまだ蓄積されていない。次回提出後に所見を自動生成できる。"
          : "家庭学習の記録がまだありません。提出後に所見ドラフトを自動生成できます。",
        teacherCaution: ""
      };
    }

    var st = computeStats(list);
    var mainSubs = st.subjectsSorted.slice(0, 3).join("・");
    var lvMeta = LEVEL_META[st.bestLevel];
    var strongInfo = AXIS_INFO[st.strongestAxis] || AXIS_INFO.d1;
    var weakInfo = AXIS_INFO[st.weakestAxis] || AXIS_INFO.d5;
    var parts = [];

    if (style === "da") {
      parts.push("家庭学習に" + st.total + "回取り組み、" + mainSubs + "を中心に主体的に学びを積み重ねている（最高到達段階：" + lvMeta.label + "、平均探究ランク" + st.avgRank + "）。");
    } else {
      parts.push("家庭学習に" + st.total + "回取り組み、" + mainSubs + "を中心に粘り強く学びを積み重ねています（最高到達段階：" + lvMeta.label + "、平均探究ランク" + st.avgRank + "）。");
    }

    parts.push(style === "da" ? strongInfo.strengthDa : strongInfo.strengthKeigo);

    if (length === "standard") {
      var highlights = [];
      if (st.growthCount > 0) {
        highlights.push(style === "da"
          ? "前回の学びを踏まえた成長が" + st.growthCount + "回確認できている"
          : "前回の学びを生かした伸びが" + st.growthCount + "回見られます");
      }
      if (st.reasoningCount > 0) {
        highlights.push(style === "da"
          ? "理由や根拠をつなげて説明する記述が見られる"
          : "理由や根拠をつなげて説明する良さが表れています");
      }
      if (st.verifyCount > 0) {
        highlights.push(style === "da"
          ? "情報を確かめながらまとめる姿勢がうかがえる"
          : "情報を確かめながら丁寧にまとめる姿勢が見られます");
      }
      if (st.topKeywords.length >= 2) {
        highlights.push((style === "da" ? "「" : "「") + st.topKeywords.slice(0, 3).join("」「") + (style === "da" ? "」などの重要語句を活用している" : "」などの言葉を生かして表現できています"));
      }
      if (highlights.length) {
        parts.push("特に、" + highlights.slice(0, 2).join("点や、") + "。");
      }
    }

    parts.push(style === "da" ? weakInfo.nextDa : weakInfo.nextKeigo);

    var cautions = [];
    if (st.guardCount > 0) {
      cautions.push("単語の羅列傾向が " + st.guardCount + " 件検出されています。面談やノート指導では「なぜ・どうやって」を1文つなげる声かけが有効です。");
    }
    if (st.photoFairCount > 0) {
      cautions.push("写真提出に伴う公平性補正が " + st.photoFairCount + " 件適用されています。ノート実物の図表・板書整理と併せて見取ってください。");
    }

    return {
      text: parts.join(""),
      teacherCaution: cautions.join(" ")
    };
  }

  function buildAllStudentsShokenText(records, opts) {
    var groups = groupRecordsByStudent(records);
    if (!groups.length) return "家庭学習の記録がありません。";
    var options = opts || {};
    var lines = [
      "【家庭学習 個別見取り所見ドラフト一覧（" + formatDateYMD(new Date()) + " 出力 / " + (options.style === "da" ? "常体" : "敬体") + "）】"
    ];
    groups.forEach(function (g, idx) {
      var custom = uiState.tcCustomMap[g.key];
      var gen = generateTeacherShokenDraft(g.records, options);
      var text = (custom && custom.trim()) ? custom.trim() : gen.text;
      lines.push(
        "\n" + (idx + 1) + ". " + g.label + "（" + g.school + " / 提出" + g.count + "回 / 最高" + g.bestLevel + " / 平均ランク" + g.avgRank + "）\n" +
        text +
        (gen.teacherCaution ? "\n  [教員メモ] " + gen.teacherCaution : "")
      );
    });
    return lines.join("\n");
  }

  function getPrintBaseCss() {
    return [
      "@page { size: A4 portrait; margin: 10mm 11mm; }",
      "* { box-sizing: border-box; }",
      "body { margin: 0; padding: 0; font-family: 'Yu Gothic UI','Hiragino Kaku Gothic ProN','Meiryo',sans-serif; color: #0f172a; background: #f1f5f9; -webkit-print-color-adjust: exact; print-color-adjust: exact; }",
      ".p40-toolbar { position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #0f172a; color: #f8fafc; padding: 8px 14px; font-size: 13px; }",
      ".p40-toolbar button { border: none; border-radius: 6px; padding: 6px 12px; font-weight: 700; cursor: pointer; font-size: 12.5px; }",
      ".p40-btn-print { background: #38bdf8; color: #0f172a; }",
      ".p40-btn-close { background: #475569; color: #fff; }",
      ".p40-sheet { width: 190mm; min-height: 272mm; margin: 10px auto 20px; background: #ffffff; padding: 8mm 9mm; border: 1px solid #cbd5e1; box-shadow: 0 4px 18px rgba(15,23,42,.12); }",
      ".p40-head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2.5px solid #0f172a; padding-bottom: 5px; margin-bottom: 8px; gap: 8px; }",
      ".p40-head h1 { margin: 0; font-size: 17px; letter-spacing: .02em; color: #0f172a; }",
      ".p40-meta { font-size: 10.5px; color: #334155; text-align: right; line-height: 1.45; }",
      ".p40-profile { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; background: #f8fafc; border: 1px solid #94a3b8; border-radius: 6px; padding: 6px 9px; margin-bottom: 8px; font-size: 11px; }",
      ".p40-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 8px; }",
      ".p40-kpi { border: 1px solid #94a3b8; border-radius: 6px; padding: 5px 7px; text-align: center; background: #fff; }",
      ".p40-kpi-l { font-size: 9.5px; color: #475569; }",
      ".p40-kpi-v { font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 2px; }",
      ".p40-sec { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; margin-bottom: 8px; page-break-inside: avoid; }",
      ".p40-sec-t { font-size: 11.5px; font-weight: 800; color: #0f172a; border-left: 4px solid #0284c7; padding-left: 6px; margin: 0 0 5px 0; display: flex; justify-content: space-between; align-items: center; gap: 6px; }",
      ".p40-two { display: grid; grid-template-columns: 1.35fr 1fr; gap: 8px; margin-bottom: 8px; }",
      ".p40-axis-row { margin-bottom: 5px; font-size: 10px; }",
      ".p40-axis-head { display: flex; justify-content: space-between; margin-bottom: 2px; }",
      ".p40-bar-track { height: 7px; background: #e2e8f0; border: 1px solid #cbd5e1; border-radius: 4px; position: relative; overflow: hidden; }",
      ".p40-bar-avg { position: absolute; left: 0; top: 0; bottom: 0; background: #94a3b8; }",
      ".p40-bar-now { position: absolute; left: 0; top: 0; bottom: 0; background: #0284c7; opacity: .88; }",
      ".p40-pills { display: flex; flex-wrap: wrap; gap: 4px; font-size: 9.5px; }",
      ".p40-pill { border: 1px solid #94a3b8; border-radius: 999px; padding: 1px 7px; background: #f8fafc; }",
      ".p40-tbl { width: 100%; border-collapse: collapse; font-size: 9.8px; }",
      ".p40-tbl th, .p40-tbl td { border: 1px solid #cbd5e1; padding: 3.5px 5px; text-align: left; vertical-align: top; }",
      ".p40-tbl th { background: #f1f5f9; font-weight: 700; white-space: nowrap; }",
      ".p40-lv-badge { display: inline-block; padding: 1px 5px; border-radius: 4px; font-weight: 800; font-size: 9px; border: 1px solid currentColor; white-space: nowrap; }",
      ".p40-hint-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }",
      ".p40-hint-box { border: 1px solid #94a3b8; border-radius: 5px; padding: 5px 7px; background: #f8fafc; font-size: 10px; line-height: 1.45; }",
      ".p40-write-box { border: 1.5px solid #334155; border-radius: 6px; padding: 6px 8px; margin-bottom: 7px; page-break-inside: avoid; }",
      ".p40-write-line { border-bottom: 1px dashed #64748b; height: 21px; }",
      ".p40-sign-row { display: flex; justify-content: flex-end; gap: 14px; margin-top: 6px; font-size: 10px; color: #334155; }",
      ".p40-stamp { display: inline-block; width: 34px; height: 34px; border: 1px solid #64748b; border-radius: 4px; text-align: center; line-height: 34px; font-size: 8.5px; color: #64748b; vertical-align: middle; margin-left: 4px; }",
      ".p40-shoken-box { border: 1.5px solid #0f172a; border-radius: 6px; padding: 7px 9px; background: #fff; font-size: 10.8px; line-height: 1.6; white-space: pre-wrap; }",
      ".p40-caution { margin-top: 5px; border: 1px dashed #b45309; background: #fffbeb; border-radius: 5px; padding: 5px 7px; font-size: 9.8px; color: #78350f; }",
      ".p40-foot { display: flex; justify-content: space-between; font-size: 8.8px; color: #64748b; margin-top: 6px; border-top: 1px solid #cbd5e1; padding-top: 4px; }",
      "@media print { body { background: #fff; } .p40-toolbar { display: none !important; } .p40-sheet { width: auto; min-height: auto; margin: 0; padding: 0; border: none; box-shadow: none; } }"
    ].join("\n");
  }

  function renderPrintBadge(lv) {
    var k = normalizeLevel(lv);
    var m = LEVEL_META[k];
    return '<span class="p40-lv-badge" style="color:' + m.color + ';background:' + m.bg + ';">' + m.mark + ' ' + esc(m.short) + '</span>';
  }

  function buildStudentSheetInnerHtml(allRecords, opts) {
    var options = opts && typeof opts === "object" ? opts : {};
    var range = options.range || uiState.pfRange || "recent10";
    var activeSubject = options.subject || "ALL";
    var list = Array.isArray(allRecords) ? allRecords.slice() : [];
    var scopeLabel = "すべての記録";

    if (range === "subject" && activeSubject && activeSubject !== "ALL") {
      list = list.filter(function (r) { return r && r.subject === activeSubject; });
      scopeLabel = "教科絞込：" + activeSubject;
    } else if (range === "recent10") {
      list = list.slice(-10);
      scopeLabel = "直近最大10回";
    }

    var st = computeStats(list);
    var latest = st.latest || (allRecords && allRecords.length ? allRecords[allRecords.length - 1] : null);
    var gradeNum = latest ? (Number(latest.gradeNum || 5) || 5) : 5;
    var studentName = latest ? formatStudentLabel(latest) : "（氏名未設定）";
    var schoolName = latest && latest.school && latest.school !== "未設定" ? latest.school : "";
    var dateSpan = (st.first && st.latest) ? (st.first.date + " 〜 " + st.latest.date) : formatDateYMD(new Date());

    var axisRows = DOMAIN5_KEYS.map(function (k) {
      var info = AXIS_INFO[k];
      var avg = Math.max(0, Math.min(1000, st.avgAxes[k]));
      var now = Math.max(0, Math.min(1000, st.latestAxes[k]));
      return '<div class="p40-axis-row">' +
        '<div class="p40-axis-head"><span>' + esc(info.code + " " + info.name) + '</span><span>直近 <strong>' + now + '</strong> / 平均 ' + avg + '（1000点）</span></div>' +
        '<div class="p40-bar-track">' +
          '<div class="p40-bar-avg" style="width:' + Math.round(avg / 10) + '%;"></div>' +
          '<div class="p40-bar-now" style="width:' + Math.round(now / 10) + '%;"></div>' +
        '</div>' +
      '</div>';
    }).join("");

    var subjectPills = st.subjectsSorted.length
      ? st.subjectsSorted.map(function (s) {
          return '<span class="p40-pill">' + esc(s) + '：' + st.subjectCounts[s] + '回</span>';
        }).join("")
      : '<span class="p40-pill">記録なし</span>';

    var recentRows = list.slice(-5).reverse().map(function (r) {
      var snippet = String(r.content || "").replace(/\s+/g, " ").slice(0, 68);
      if (String(r.content || "").length > 68) snippet += "…";
      return '<tr>' +
        '<td style="white-space:nowrap;">' + esc(r.date) + '</td>' +
        '<td style="white-space:nowrap;">' + esc(r.subject) + '</td>' +
        '<td style="white-space:nowrap;">' + renderPrintBadge(r.attainmentLevel) + '</td>' +
        '<td style="text-align:center;font-weight:700;">' + Number(r.rank || 0) + '</td>' +
        '<td>' + esc(snippet || "（本文なし）") + '</td>' +
      '</tr>';
    }).join("");
    if (!recentRows) {
      recentRows = '<tr><td colspan="5" style="text-align:center;color:#64748b;">まだ提出記録がありません。家庭学習ノートを提出するとここに表示されます。</td></tr>';
    }

    var scaffold = latest && latest.scaffoldTemplate ? toReadable(latest.scaffoldTemplate, gradeNum) : toReadable("「分かったこと」のあとに「なぜなら〜だから」を1行つけてみよう。", gradeNum);
    var seed = latest && latest.inquirySeed ? toReadable(latest.inquirySeed, gradeNum) : toReadable("今日の学習と、くらしの中のできごとを1つむすびつけて調べてみよう。", gradeNum);

    return '<div class="p40-sheet">' +
      '<div class="p40-head">' +
        '<div>' +
          '<h1>📈 ' + esc(toReadable("わたしの 家庭学習 ふり返りシート", gradeNum)) + '</h1>' +
          '<div style="font-size:10px;color:#475569;margin-top:2px;">星渡りの系譜 DX 成長ポートフォリオ（A4印刷用）</div>' +
        '</div>' +
        '<div class="p40-meta">' +
          '<div>印刷日：' + esc(formatDateYMD(new Date())) + '</div>' +
          '<div>対象：' + esc(scopeLabel) + '（' + esc(dateSpan) + '）</div>' +
        '</div>' +
      '</div>' +
      '<div class="p40-profile">' +
        '<div><strong>学校・学年・氏名：</strong>' + esc((schoolName ? schoolName + " " : "") + studentName) + '</div>' +
        '<div><strong>教科のひろがり：</strong>' + st.subjectsSorted.length + ' 教科</div>' +
      '</div>' +
      '<div class="p40-kpis">' +
        '<div class="p40-kpi"><div class="p40-kpi-l">' + esc(toReadable("提出したノート", gradeNum)) + '</div><div class="p40-kpi-v">' + st.total + ' 回</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">' + esc(toReadable("最高探究ランク", gradeNum)) + '</div><div class="p40-kpi-v">' + (st.bestRank > 0 ? st.bestRank + ' / 100' : '—') + '</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">' + esc(toReadable("最高到達段階", gradeNum)) + '</div><div class="p40-kpi-v">' + (st.total ? renderPrintBadge(st.bestLevel) : '—') + '</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">' + esc(toReadable("前回より成長", gradeNum)) + '</div><div class="p40-kpi-v">' + st.growthCount + ' 回</div></div>' +
      '</div>' +
      '<div class="p40-two">' +
        '<div class="p40-sec" style="margin-bottom:0;">' +
          '<div class="p40-sec-t"><span>' + esc(toReadable("到達段階（L1〜L4）と探究ランクの推移", gradeNum)) + '</span><span style="font-size:8.5px;font-weight:600;color:#475569;">●L1 ▲L2 ■L3 ◆L4</span></div>' +
          buildPrintTrendSvg(list) +
        '</div>' +
        '<div class="p40-sec" style="margin-bottom:0;">' +
          '<div class="p40-sec-t"><span>' + esc(toReadable("4つのちからバランス", gradeNum)) + '</span><span style="font-size:8.5px;font-weight:600;color:#475569;">青:直近 / 灰:平均</span></div>' +
          axisRows +
          '<div style="margin-top:6px;"><div style="font-size:9.5px;font-weight:700;margin-bottom:3px;">教科べつの回数</div><div class="p40-pills">' + subjectPills + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="p40-sec">' +
        '<div class="p40-sec-t"><span>' + esc(toReadable("さいきんの自主学習ノート（直近5回）", gradeNum)) + '</span></div>' +
        '<table class="p40-tbl"><thead><tr><th>日付</th><th>教科</th><th>到達</th><th>ランク</th><th>学習内容のまとめ</th></tr></thead><tbody>' + recentRows + '</tbody></table>' +
      '</div>' +
      '<div class="p40-sec">' +
        '<div class="p40-sec-t"><span>🌱 ' + esc(toReadable("つぎの自主学習につながるヒント", gradeNum)) + '</span></div>' +
        '<div class="p40-hint-grid">' +
          '<div class="p40-hint-box"><strong>✍️ 1行たすヒント：</strong><br>' + esc(scaffold) + '</div>' +
          '<div class="p40-hint-box"><strong>🔭 つぎの問いの種：</strong><br>' + esc(seed) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="p40-write-box">' +
        '<div style="font-size:11px;font-weight:800;margin-bottom:4px;">✏️ ' + esc(toReadable("わたしの ふり返り・つぎの めあて（手書き欄）", gradeNum)) + '</div>' +
        '<div class="p40-write-line"></div>' +
        '<div class="p40-write-line"></div>' +
        '<div class="p40-write-line"></div>' +
      '</div>' +
      '<div class="p40-write-box" style="margin-bottom:2px;">' +
        '<div style="font-size:11px;font-weight:800;margin-bottom:4px;">💬 ' + esc(toReadable("おうちの人・先生からの ひとこと", gradeNum)) + '</div>' +
        '<div class="p40-write-line"></div>' +
        '<div class="p40-write-line"></div>' +
        '<div class="p40-sign-row">' +
          '<span>おうちの人確認 <span class="p40-stamp">印</span></span>' +
          '<span>先生確認 <span class="p40-stamp">印</span></span>' +
        '</div>' +
      '</div>' +
      '<div class="p40-foot"><span>星渡りの系譜 ～知恵を継ぐ三代の旅路～ DX</span><span>※写真画像は端末に保存せず評価記録のみを集計しています</span></div>' +
    '</div>';
  }

  function buildTeacherKarteInnerHtml(studentGroup, opts) {
    var g = studentGroup || { label: "未選択", school: "", records: [] };
    var options = opts && typeof opts === "object" ? opts : {};
    var list = Array.isArray(g.records) ? g.records : [];
    var st = computeStats(list);
    var gen = generateTeacherShokenDraft(list, options);
    var shokenText = (options.customShoken && String(options.customShoken).trim())
      ? String(options.customShoken).trim()
      : gen.text;
    var styleLabel = options.style === "da" ? "常体（通知表・要録向け）" : "敬体（懇談・連絡向け）";
    var dateSpan = (st.first && st.latest) ? (st.first.date + " 〜 " + st.latest.date) : "—";

    var distItems = ["L1", "L2", "L3", "L4"].map(function (lv) {
      var m = LEVEL_META[lv];
      var cnt = st.levelCounts[lv] || 0;
      var pct = st.total ? Math.round((cnt / st.total) * 100) : 0;
      return '<span class="p40-pill" style="border-color:' + m.color + ';color:' + m.color + ';background:' + m.bg + ';">' +
        m.mark + ' ' + m.short + '：' + cnt + '件（' + pct + '%）</span>';
    }).join("");

    var axisRows = DOMAIN5_KEYS.map(function (k) {
      var info = AXIS_INFO[k];
      var avg = Math.max(0, Math.min(1000, st.avgAxes[k]));
      var now = Math.max(0, Math.min(1000, st.latestAxes[k]));
      var tag = k === st.strongestAxis ? " ★強み" : (k === st.weakestAxis ? " △支援重点" : "");
      return '<div class="p40-axis-row">' +
        '<div class="p40-axis-head"><span>' + esc(info.code + " " + info.name + tag) + '</span><span>平均 <strong>' + avg + '</strong> / 直近 ' + now + '（1000点）</span></div>' +
        '<div class="p40-bar-track">' +
          '<div class="p40-bar-avg" style="width:' + Math.round(avg / 10) + '%;"></div>' +
          '<div class="p40-bar-now" style="width:' + Math.round(now / 10) + '%;"></div>' +
        '</div>' +
      '</div>';
    }).join("");

    var subjectPills = st.subjectsSorted.map(function (s) {
      return '<span class="p40-pill">' + esc(s) + '：' + st.subjectCounts[s] + '件</span>';
    }).join("") || '<span class="p40-pill">記録なし</span>';

    var kwHtml = st.topKeywords.length
      ? st.topKeywords.map(function (w) { return '<span class="p40-pill">' + esc(w) + '</span>'; }).join("")
      : '<span style="font-size:9.5px;color:#64748b;">抽出語彙なし</span>';

    var timelineRows = list.slice(-8).reverse().map(function (r) {
      var snip = String(r.content || "").replace(/\s+/g, " ").slice(0, 56);
      if (String(r.content || "").length > 56) snip += "…";
      var flags = [];
      if (Number(r.growthBonus || 0) > 0) flags.push("成長+" + r.growthBonus);
      if (r.reasoningChain) flags.push("論証");
      if (r.wordStuffingGuard) flags.push("羅列注意");
      if (r.photoFairnessAdjusted) flags.push("写真補正");
      return '<tr>' +
        '<td style="white-space:nowrap;">' + esc(r.date) + '</td>' +
        '<td style="white-space:nowrap;">' + esc(r.subject) + '</td>' +
        '<td style="white-space:nowrap;">' + renderPrintBadge(r.attainmentLevel) + '<div style="font-size:8.5px;color:#475569;">ランク' + Number(r.rank || 0) + '</div></td>' +
        '<td style="white-space:nowrap;font-size:8.8px;">' + DOMAIN5_KEYS.map(function (dk) { return calcDom5(r, dk); }).join("/") + (flags.length ? '<div style="color:#0369a1;">' + esc(flags.join("・")) + '</div>' : "") + '</td>' +
        '<td>' + esc(r.teacherMemo || "—") + '</td>' +
        '<td>' + esc(snip || "—") + '</td>' +
      '</tr>';
    }).join("");
    if (!timelineRows) {
      timelineRows = '<tr><td colspan="6" style="text-align:center;color:#64748b;">記録がありません</td></tr>';
    }

    return '<div class="p40-sheet">' +
      '<div class="p40-head">' +
        '<div>' +
          '<h1>📄 家庭学習 個別見取りカルテ（教員用）</h1>' +
          '<div style="font-size:10px;color:#475569;margin-top:2px;">次期学習指導要領 4観点・L1〜L4到達段階 個人分析シート</div>' +
        '</div>' +
        '<div class="p40-meta">' +
          '<div>作成日：' + esc(formatDateYMD(new Date())) + '</div>' +
          '<div>対象期間：' + esc(dateSpan) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="p40-profile">' +
        '<div><strong>対象児童・生徒：</strong>' + esc((g.school && g.school !== "未設定" ? g.school + " " : "") + g.label) + '</div>' +
        '<div><strong>集計件数：</strong>' + st.total + ' 件（成長確認 ' + st.growthCount + '回 / 論証 ' + st.reasoningCount + '回）</div>' +
      '</div>' +
      '<div class="p40-kpis">' +
        '<div class="p40-kpi"><div class="p40-kpi-l">提出回数</div><div class="p40-kpi-v">' + st.total + ' 回</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">平均 / 最高ランク</div><div class="p40-kpi-v">' + st.avgRank + ' / ' + st.bestRank + '</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">最高到達段階</div><div class="p40-kpi-v">' + (st.total ? renderPrintBadge(st.bestLevel) : '—') + '</div></div>' +
        '<div class="p40-kpi"><div class="p40-kpi-l">強み観点 / 支援重点</div><div class="p40-kpi-v" style="font-size:11.5px;">' + esc(AXIS_INFO[st.strongestAxis].code + ' / ' + AXIS_INFO[st.weakestAxis].code) + '</div></div>' +
      '</div>' +
      '<div class="p40-sec">' +
        '<div class="p40-sec-t"><span>📝 所見ドラフト（' + esc(styleLabel) + '）</span><span style="font-size:9px;color:#475569;">' + shokenText.length + '字</span></div>' +
        '<div class="p40-shoken-box">' + esc(shokenText) + '</div>' +
        (gen.teacherCaution ? '<div class="p40-caution"><strong>【教員向け指導補足（保護者・通知表本文には非掲載）】</strong><br>' + esc(gen.teacherCaution) + '</div>' : '') +
      '</div>' +
      '<div class="p40-two">' +
        '<div class="p40-sec" style="margin-bottom:0;">' +
          '<div class="p40-sec-t"><span>到達段階（L1〜L4）推移（直近12回）</span><span style="font-size:8.5px;color:#475569;">●L1 ▲L2 ■L3 ◆L4</span></div>' +
          buildPrintTrendSvg(list) +
          '<div class="p40-pills" style="margin-top:5px;">' + distItems + '</div>' +
        '</div>' +
        '<div class="p40-sec" style="margin-bottom:0;">' +
          '<div class="p40-sec-t"><span>4観点バランス＆主要語彙</span><span style="font-size:8.5px;color:#475569;">青:直近 / 灰:平均</span></div>' +
          axisRows +
          '<div style="margin-top:5px;font-size:9.5px;font-weight:700;">取組教科</div><div class="p40-pills" style="margin-top:2px;">' + subjectPills + '</div>' +
          '<div style="margin-top:5px;font-size:9.5px;font-weight:700;">活用された見方・考え方語彙</div><div class="p40-pills" style="margin-top:2px;">' + kwHtml + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="p40-sec">' +
        '<div class="p40-sec-t"><span>📚 代表ノート・60字見取りメモ履歴（直近最大8件）</span></div>' +
        '<table class="p40-tbl"><thead><tr><th>日付</th><th>教科</th><th>到達</th><th>4観点</th><th>60字見取りメモ</th><th>学習内容抜粋</th></tr></thead><tbody>' + timelineRows + '</tbody></table>' +
      '</div>' +
      '<div class="p40-write-box" style="margin-bottom:2px;">' +
        '<div style="font-size:10.5px;font-weight:800;margin-bottom:3px;">🗒️ 懇談・個別指導メモ（教員記入欄）</div>' +
        '<div class="p40-write-line"></div>' +
        '<div class="p40-write-line"></div>' +
      '</div>' +
      '<div class="p40-foot"><span>取扱注意：児童・生徒の学習評価記録（教員用）</span><span>星渡りの系譜 DX 見取りカルテ</span></div>' +
    '</div>';
  }

  function wrapStandalonePrintDocument(title, innerHtml, autoPrint) {
    var autoScript = autoPrint
      ? '<' + 'script>window.addEventListener("load",function(){setTimeout(function(){try{window.print();}catch(e){}},260);});</' + 'script>'
      : '';
    return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + esc(title) + '</title>' +
      '<style>' + getPrintBaseCss() + '</style>' +
      '</head><body>' +
      '<div class="p40-toolbar">' +
        '<strong>' + esc(title) + '</strong>' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="p40-btn-print" data-sl-print-act="print">🖨️ A4印刷する</button>' +
          '<button type="button" class="p40-btn-close" data-sl-print-act="close">✕ 閉じる</button>' +
        '</div>' +
      '</div>' +
      safeCloseScript(innerHtml) +
      autoScript +
      '</' + 'body></' + 'html>';
  }

  function closeInlinePrintOverlay() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(PRINT_OVERLAY_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    if (document.body && document.body.classList) {
      document.body.classList.remove("v18-p40-printing-mode");
    }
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
        else if (k === "disabled") { el.disabled = !!attrs[k]; if (attrs[k]) el.setAttribute("disabled", ""); }
        else if (k === "selected") { el.selected = !!attrs[k]; if (attrs[k]) el.setAttribute("selected", ""); }
        else el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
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

  function openInlinePrintOverlay(title, innerHtml, isTeacherDoc) {
    if (typeof document === "undefined" || !document.body) return false;
    closeInlinePrintOverlay();
    ensureStyles();
    var ov = document.createElement("div");
    ov.id = PRINT_OVERLAY_ID;
    ov.setAttribute("data-p40-teacher", isTeacherDoc ? "1" : "0");
    var tb = _el("div", "p40-toolbar");
    tb.appendChild(_el("strong", "", String(title || "") + "（印刷プレビュー）"));
    var tbBtns = _el("div", "", null, { style: "display:flex;gap:8px;" });
    tbBtns.appendChild(_el("button", "p40-btn-print", "🖨️ A4印刷する", { type: "button", "data-p40-ov-print": "1" }));
    tbBtns.appendChild(_el("button", "p40-btn-close", "✕ 閉じる", { type: "button", "data-p40-ov-close": "1" }));
    tb.appendChild(tbBtns);
    ov.appendChild(tb);
    var scrollWrap = _el("div", "p40-ov-scroll");
    _appendSafeMarkup(scrollWrap, innerHtml);
    ov.appendChild(scrollWrap);
    document.body.appendChild(ov);
    if (document.body.classList) document.body.classList.add("v18-p40-printing-mode");
    var pBtn = ov.querySelector("[data-p40-ov-print]");
    var cBtn = ov.querySelector("[data-p40-ov-close]");
    if (pBtn) pBtn.addEventListener("click", function () { try { window.print(); } catch (e) { void e; } });
    if (cBtn) cBtn.addEventListener("click", function () { closeInlinePrintOverlay(); });
    return true;
  }

  function openPrintPreview(title, innerHtml, isTeacherDoc) {
    var docHtml = wrapStandalonePrintDocument(title, innerHtml, false);
    try {
      var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
      if (_v24 && typeof _v24.openSafePrintWindow === "function") {
        var win = _v24.openSafePrintWindow(docHtml, {
          features: "width=900,height=980,scrollbars=yes",
          focus: true,
          autoPrint: true,
          autoPrintDelayMs: 260
        }); // Phase 156
        if (win) return { mode: "popup", ok: true };
      }
    } catch (e) { void e; }
    var ok = openInlinePrintOverlay(title, innerHtml, isTeacherDoc);
    try {
      if (ok && typeof window !== "undefined" && typeof window.print === "function") {
        setTimeout(function () { try { window.print(); } catch (e) { void e; } }, 180);
      }
    } catch (e) { void e; }
    return { mode: "inline", ok: ok };
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v18-p40-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(14,116,144,.22);border:1px solid rgba(56,189,248,.45);}",
      ".v18-p40-bar-left{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;color:#e0f2fe;}",
      ".v18-p40-bar-right{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}",
      ".v18-p40-panel{margin-top:12px;padding:12px;border-radius:12px;background:rgba(15,23,42,.88);border:1px solid rgba(250,204,21,.45);color:#f8fafc;}",
      ".v18-p40-panel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;}",
      ".v18-p40-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;}",
      ".v18-p40-sel{background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,.5);border-radius:8px;padding:5px 8px;font-size:12px;max-width:100%;}",
      ".v18-p40-btn{appearance:none;border:none;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;background:#0284c7;color:#fff;line-height:1.2;}",
      ".v18-p40-btn.gold{background:#ca8a04;color:#fff;}",
      ".v18-p40-btn.ok{background:#15803d;color:#fff;}",
      ".v18-p40-btn.sec{background:#334155;color:#f8fafc;}",
      ".v18-p40-btn:disabled{opacity:.45;cursor:not-allowed;}",
      ".v18-p40-ta{width:100%;min-height:92px;border-radius:8px;border:1px solid rgba(148,163,184,.5);background:#0f172a;color:#f8fafc;padding:8px 10px;font-size:12.5px;line-height:1.55;resize:vertical;font-family:inherit;}",
      ".v18-p40-caution-ui{margin-top:6px;padding:6px 9px;border-radius:8px;background:rgba(180,83,9,.22);border:1px dashed rgba(251,191,36,.6);font-size:11.5px;color:#fde68a;}",
      "#" + PRINT_OVERLAY_ID + "{position:fixed;inset:0;z-index:2147483000;background:#e2e8f0;display:flex;flex-direction:column;overflow:hidden;}",
      "#" + PRINT_OVERLAY_ID + " .p40-ov-scroll{flex:1;overflow:auto;padding:8px;}",
      getPrintBaseCss(),
      "@media print{body.v18-p40-printing-mode > *:not(#" + PRINT_OVERLAY_ID + "){display:none !important;}#" + PRINT_OVERLAY_ID + "{position:static !important;inset:auto !important;overflow:visible !important;background:#fff !important;}#" + PRINT_OVERLAY_ID + " .p40-ov-scroll{overflow:visible !important;padding:0 !important;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function detectActivePortfolioSubject(pfRoot) {
    if (!pfRoot) return "ALL";
    var pills = pfRoot.querySelectorAll("[data-pf-sub]");
    for (var i = 0; i < pills.length; i++) {
      var el = pills[i];
      if (el.classList && (el.classList.contains("active") || el.classList.contains("is-active"))) {
        return el.getAttribute("data-pf-sub") || "ALL";
      }
      var bg = el.style && el.style.background ? String(el.style.background) : "";
      if (bg.indexOf("250") >= 0 || bg.indexOf("56") >= 0) {
        return el.getAttribute("data-pf-sub") || "ALL";
      }
    }
    return "ALL";
  }

  function syncPortfolioPrintBar(body) {
    if (!body) return;
    var gotoBtn = body.querySelector("[data-p39-goto-note]");
    if (!gotoBtn) {
      lastPfSig = "";
      return;
    }
    var firstCard = gotoBtn.closest ? gotoBtn.closest(".v18-p39-card") : gotoBtn.parentNode;
    var pfRoot = firstCard && firstCard.parentNode ? firstCard.parentNode : body;
    if (!firstCard) return;

    var records = loadRecords();
    var activeSub = detectActivePortfolioSubject(pfRoot);
    var latest = records.length ? records[records.length - 1] : null;
    var gradeNum = latest ? (Number(latest.gradeNum || 5) || 5) : 5;
    var sig = records.length + "|" + uiState.pfRange + "|" + activeSub + "|" + gradeNum;
    var existing = body.querySelector("#" + PF_BAR_ID);
    if (existing && sig === lastPfSig) return;

    ensureStyles();
    isMutating = true;
    try {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var bar = document.createElement("div");
      bar.id = PF_BAR_ID;
      bar.className = "v18-p40-bar";
      bar.setAttribute("data-p40-pf-bar", "1");
      var bLeft = _el("div", "v18-p40-bar-left");
      bLeft.appendChild(_el("strong", "", "🖨️ " + toReadable("A4 印刷用ふり返りシート", gradeNum)));
      var rSel = _el("select", "v18-p40-sel", null, { id: "v18-p40-pf-range", "aria-label": "印刷対象範囲" });
      rSel.appendChild(_el("option", "", "直近10回", { value: "recent10", selected: uiState.pfRange === "recent10" }));
      rSel.appendChild(_el("option", "", "すべての記録", { value: "all", selected: uiState.pfRange === "all" }));
      rSel.appendChild(_el("option", "", "選択中の教科（" + (activeSub === "ALL" ? "全教科" : activeSub) + "）", { value: "subject", selected: uiState.pfRange === "subject" }));
      rSel.value = uiState.pfRange;
      bLeft.appendChild(rSel);
      bar.appendChild(bLeft);
      var bRight = _el("div", "v18-p40-bar-right");
      bRight.appendChild(_el("button", "v18-p40-btn gold", "🖨️ A4印刷シートを開く", { type: "button", id: "v18-p40-pf-print" }));
      bRight.appendChild(_el("button", "v18-p40-btn sec", "💾 印刷用HTML保存", { type: "button", id: "v18-p40-pf-dl" }));
      bar.appendChild(bRight);
      firstCard.appendChild(bar);

      var sel = bar.querySelector("#v18-p40-pf-range");
      var printBtn = bar.querySelector("#v18-p40-pf-print");
      var dlBtn = bar.querySelector("#v18-p40-pf-dl");
      if (sel) {
        sel.addEventListener("change", function () {
          uiState.pfRange = sel.value;
          lastPfSig = "";
          syncPortfolioPrintBar(body);
        });
      }
      if (printBtn) {
        printBtn.addEventListener("click", function () {
          playSE("ok");
          var curSub = detectActivePortfolioSubject(pfRoot);
          var inner = buildStudentSheetInnerHtml(loadRecords(), { range: uiState.pfRange, subject: curSub });
          openPrintPreview("家庭学習 ふり返りシート（A4）", inner, false);
        });
      }
      if (dlBtn) {
        dlBtn.addEventListener("click", function () {
          playSE("ok");
          var curSub = detectActivePortfolioSubject(pfRoot);
          var inner = buildStudentSheetInnerHtml(loadRecords(), { range: uiState.pfRange, subject: curSub });
          var doc = wrapStandalonePrintDocument("家庭学習 ふり返りシート（A4）", inner, false);
          var ok = downloadHtmlFile(doc, "star_lineage_reflection_sheet_" + formatDateYMD(new Date()) + ".html");
          dlBtn.textContent = ok ? "✅ 保存完了" : "⚠️ 保存不可";
          setTimeout(function () { dlBtn.textContent = "💾 印刷用HTML保存"; }, 1600);
        });
      }
      lastPfSig = sig;
    } finally {
      isMutating = false;
    }
  }

  function removeTeacherKarteArtifacts(body) {
    if (body) {
      var p = body.querySelector("#" + TC_PANEL_ID);
      if (p && p.parentNode) p.parentNode.removeChild(p);
    }
    if (typeof document !== "undefined") {
      var ov = document.getElementById(PRINT_OVERLAY_ID);
      if (ov && ov.getAttribute("data-p40-teacher") === "1") {
        closeInlinePrintOverlay();
      }
    }
    lastTcSig = "";
  }

  function syncTeacherKartePanel(modal, body, forceRebuild) {
    if (!modal || !body) return;
    var activeTab = modal.querySelector(".v14-pk-tabs .v14-pk-tab.active");
    var isSheet = activeTab && activeTab.getAttribute("data-tab") === "sheet";
    var unlocked = !!(isSheet && isTeacherUnlocked() && !modal.classList.contains("v18-sheet-locked") && !body.querySelector("#v18-sheet-tab-lock"));
    var dashBtn = body.querySelector("#v18-p39-tc-csv-filtered");
    var dashCard = dashBtn && dashBtn.closest ? dashBtn.closest(".v18-p39-card") : null;
    var dashWrap = dashCard && dashCard.parentNode ? dashCard.parentNode : null;

    if (!unlocked || !dashWrap) {
      isMutating = true;
      try { removeTeacherKarteArtifacts(body); } finally { isMutating = false; }
      return;
    }

    var records = loadRecords();
    var groups = groupRecordsByStudent(records);
    if (!groups.length) {
      uiState.tcStudentKey = "";
    } else if (!groups.some(function (g) { return g.key === uiState.tcStudentKey; })) {
      uiState.tcStudentKey = groups[0].key;
    }
    var selectedGroup = groups.filter(function (g) { return g.key === uiState.tcStudentKey; })[0] || null;

    var sig = [
      records.length,
      groups.length,
      uiState.tcStudentKey,
      uiState.tcStyle,
      uiState.tcLength,
      uiState.tcStatusMsg,
      uiState.tcStatusTone
    ].join("|");

    var existing = body.querySelector("#" + TC_PANEL_ID);
    if (existing && !forceRebuild && sig === lastTcSig) return;

    ensureStyles();
    isMutating = true;
    try {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var panel = document.createElement("div");
      panel.id = TC_PANEL_ID;
      panel.className = "v18-p40-panel";

      var gen = selectedGroup
        ? generateTeacherShokenDraft(selectedGroup.records, { style: uiState.tcStyle, length: uiState.tcLength })
        : { text: "児童・生徒の家庭学習記録が蓄積されると、ここに所見ドラフトが自動生成されます。", teacherCaution: "" };

      var currentText = (selectedGroup && typeof uiState.tcCustomMap[selectedGroup.key] === "string")
        ? uiState.tcCustomMap[selectedGroup.key]
        : gen.text;

      var msgColor = uiState.tcStatusTone === "ok" ? "#4ade80" : (uiState.tcStatusTone === "err" ? "#fca5a5" : "#93c5fd");

      var pHead = _el("div", "v18-p40-panel-head");
      var pHeadInner = _el("div");
      pHeadInner.appendChild(_el("strong", "", "📄 個別見取りカルテ・所見ドラフト出力（教員専用・認証済み）", { style: "font-size:14.5px;color:#fde047;" }));
      pHeadInner.appendChild(_el("div", "", "児童・生徒ごとのL1〜L4推移と4観点分析をA4カルテへ出力し、通知表・懇談用の所見ドラフトを自動生成します。", { style: "font-size:11.5px;color:#cbd5e1;margin-top:2px;" }));
      pHead.appendChild(pHeadInner);
      panel.appendChild(pHead);

      var row1 = _el("div", "v18-p40-row");
      var stuSel = _el("select", "v18-p40-sel", null, { id: "v18-p40-tc-student", style: "flex:1;min-width:210px;" });
      if (groups.length) {
        groups.forEach(function (g) {
          stuSel.appendChild(_el("option", "", g.label + "（" + g.count + "回 / 最高" + g.bestLevel + " / 平均" + g.avgRank + "）", { value: g.key, selected: g.key === uiState.tcStudentKey }));
        });
        stuSel.value = uiState.tcStudentKey;
      } else {
        stuSel.appendChild(_el("option", "", "（児童・生徒の記録がありません）", { value: "" }));
      }
      row1.appendChild(stuSel);
      var stySel = _el("select", "v18-p40-sel", null, { id: "v18-p40-tc-style" });
      stySel.appendChild(_el("option", "", "敬体（懇談・連絡向け）", { value: "keigo", selected: uiState.tcStyle === "keigo" }));
      stySel.appendChild(_el("option", "", "常体（通知表・要録向け）", { value: "da", selected: uiState.tcStyle === "da" }));
      stySel.value = uiState.tcStyle;
      row1.appendChild(stySel);
      var lenSel = _el("select", "v18-p40-sel", null, { id: "v18-p40-tc-len" });
      lenSel.appendChild(_el("option", "", "標準（約200字）", { value: "standard", selected: uiState.tcLength === "standard" }));
      lenSel.appendChild(_el("option", "", "簡潔（約120字）", { value: "short", selected: uiState.tcLength === "short" }));
      lenSel.value = uiState.tcLength;
      row1.appendChild(lenSel);
      row1.appendChild(_el("button", "v18-p40-btn sec", "🔄 自動生成に戻す", { type: "button", id: "v18-p40-tc-regen", disabled: !selectedGroup }));
      panel.appendChild(row1);

      var ta = _el("textarea", "v18-p40-ta", currentText, { id: "v18-p40-tc-shoken", placeholder: "所見ドラフトをここで微調整できます（印刷カルテ・コピーにそのまま反映）" });
      ta.value = currentText;
      panel.appendChild(ta);

      if (gen.teacherCaution) {
        var caut = _el("div", "v18-p40-caution-ui");
        caut.appendChild(_txt("⚠️ "));
        caut.appendChild(_el("strong", "", "教員向け指導補足（所見本文とは分離）："));
        caut.appendChild(_txt(gen.teacherCaution));
        panel.appendChild(caut);
      }

      var row2 = _el("div", "v18-p40-row", null, { style: "margin-top:8px;margin-bottom:4px;" });
      row2.appendChild(_el("button", "v18-p40-btn gold", "🖨️ 個別カルテをA4印刷", { type: "button", id: "v18-p40-tc-print-karte", disabled: !selectedGroup }));
      row2.appendChild(_el("button", "v18-p40-btn", "💾 個別カルテHTML保存", { type: "button", id: "v18-p40-tc-dl-karte", disabled: !selectedGroup }));
      row2.appendChild(_el("button", "v18-p40-btn ok", "📋 選択児童の所見コピー", { type: "button", id: "v18-p40-tc-copy-one", disabled: !selectedGroup }));
      row2.appendChild(_el("button", "v18-p40-btn sec", "📋 全員分の所見を一括コピー（" + groups.length + "名）", { type: "button", id: "v18-p40-tc-copy-all", disabled: !groups.length }));
      panel.appendChild(row2);
      panel.appendChild(_el("div", "", uiState.tcStatusMsg, { id: "v18-p40-tc-msg", style: "font-size:12px;min-height:17px;color:" + msgColor + ";" }));

      dashWrap.appendChild(panel);

      var stuSel = panel.querySelector("#v18-p40-tc-student");
      var stySel = panel.querySelector("#v18-p40-tc-style");
      var lenSel = panel.querySelector("#v18-p40-tc-len");
      var ta = panel.querySelector("#v18-p40-tc-shoken");
      var regenBtn = panel.querySelector("#v18-p40-tc-regen");
      var printBtn = panel.querySelector("#v18-p40-tc-print-karte");
      var dlBtn = panel.querySelector("#v18-p40-tc-dl-karte");
      var copyOneBtn = panel.querySelector("#v18-p40-tc-copy-one");
      var copyAllBtn = panel.querySelector("#v18-p40-tc-copy-all");

      function setMsg(msg, tone) {
        uiState.tcStatusMsg = msg;
        uiState.tcStatusTone = tone || "info";
        var el = panel.querySelector("#v18-p40-tc-msg");
        if (el) {
          el.textContent = msg;
          el.style.color = tone === "ok" ? "#4ade80" : (tone === "err" ? "#fca5a5" : "#93c5fd");
        }
      }

      if (stuSel) {
        stuSel.addEventListener("change", function () {
          uiState.tcStudentKey = stuSel.value;
          uiState.tcStatusMsg = "";
          syncTeacherKartePanel(modal, body, true);
        });
      }
      if (stySel) {
        stySel.addEventListener("change", function () {
          uiState.tcStyle = stySel.value;
          if (selectedGroup) delete uiState.tcCustomMap[selectedGroup.key];
          syncTeacherKartePanel(modal, body, true);
        });
      }
      if (lenSel) {
        lenSel.addEventListener("change", function () {
          uiState.tcLength = lenSel.value;
          if (selectedGroup) delete uiState.tcCustomMap[selectedGroup.key];
          syncTeacherKartePanel(modal, body, true);
        });
      }
      if (ta && selectedGroup) {
        ta.addEventListener("input", function () {
          uiState.tcCustomMap[selectedGroup.key] = ta.value;
        });
      }
      if (regenBtn && selectedGroup) {
        regenBtn.addEventListener("click", function () {
          delete uiState.tcCustomMap[selectedGroup.key];
          setMsg("自動生成の所見ドラフトに戻しました。", "info");
          syncTeacherKartePanel(modal, body, true);
        });
      }
      if (printBtn && selectedGroup) {
        printBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherKarteArtifacts(body); return; }
          playSE("ok");
          var custom = ta ? ta.value : currentText;
          var inner = buildTeacherKarteInnerHtml(selectedGroup, {
            style: uiState.tcStyle,
            length: uiState.tcLength,
            customShoken: custom
          });
          var res = openPrintPreview("個別見取りカルテ：" + selectedGroup.label, inner, true);
          setMsg(res.mode === "popup" ? "個別見取りカルテの印刷ウィンドウを開きました。" : "同一画面にA4印刷プレビューを表示しました。", "ok");
        });
      }
      if (dlBtn && selectedGroup) {
        dlBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherKarteArtifacts(body); return; }
          playSE("ok");
          var custom = ta ? ta.value : currentText;
          var inner = buildTeacherKarteInnerHtml(selectedGroup, {
            style: uiState.tcStyle,
            length: uiState.tcLength,
            customShoken: custom
          });
          var doc = wrapStandalonePrintDocument("個別見取りカルテ：" + selectedGroup.label, inner, false);
          var safeName = String(selectedGroup.name || "student").replace(/[\\/:*?"<>|\s]+/g, "_");
          var ok = downloadHtmlFile(doc, "karte_" + safeName + "_" + formatDateYMD(new Date()) + ".html");
          setMsg(ok ? "個別見取りカルテ（HTML）を保存しました。" : "HTML保存に失敗しました。", ok ? "ok" : "err");
        });
      }
      if (copyOneBtn && selectedGroup) {
        copyOneBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherKarteArtifacts(body); return; }
          var text = (ta ? ta.value : currentText) || "";
          copyTextSafe(selectedGroup.label + "：\n" + text).then(function (ok) {
            playSE("ok");
            setMsg(ok ? (selectedGroup.label + " の所見をコピーしました。") : "コピーに失敗しました。", ok ? "ok" : "err");
          });
        });
      }
      if (copyAllBtn && groups.length) {
        copyAllBtn.addEventListener("click", function () {
          if (!isTeacherUnlocked()) { removeTeacherKarteArtifacts(body); return; }
          var txt = buildAllStudentsShokenText(loadRecords(), { style: uiState.tcStyle, length: uiState.tcLength });
          copyTextSafe(txt).then(function (ok) {
            playSE("ok");
            setMsg(ok ? ("全員分（" + groups.length + "名）の所見ドラフトを一括コピーしました。") : "コピーに失敗しました。", ok ? "ok" : "err");
          });
        });
      }

      lastTcSig = sig;
    } finally {
      isMutating = false;
    }
  }

  function syncNow(forceRebuild) {
    if (isMutating || typeof document === "undefined") return;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) {
      removeTeacherKarteArtifacts(null);
      return;
    }
    var body = modal.querySelector(".v14-pk-body");
    if (!body) return;
    attachBodyObserverIfReady(body);
    syncPortfolioPrintBar(body);
    syncTeacherKartePanel(modal, body, !!forceRebuild);
  }

  function scheduleSync() {
    if (isMutating) return;
    if (scheduledTimer) clearTimeout(scheduledTimer);
    scheduledTimer = setTimeout(function () {
      scheduledTimer = null;
      syncNow(false);
    }, 45);
  }

  function attachBodyObserverIfReady(body) {
    if (!body || body === lastObservedBody) return;
    if (bodyObserver) {
      try { bodyObserver.disconnect(); } catch (e) { void e; }
    }
    lastObservedBody = body;
    if (typeof MutationObserver !== "undefined") {
      bodyObserver = new MutationObserver(function () {
        if (!isMutating) scheduleSync();
      });
      bodyObserver.observe(body, { childList: true, subtree: true });
    }
  }

  function installHooks() {
    ensureStyles();
    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body && !rootObserver) {
      rootObserver = new MutationObserver(function () {
        if (!isMutating) scheduleSync();
      });
      rootObserver.observe(document.body, { childList: true, subtree: false });
    }
    syncNow(false);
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

  SL.V18StudyPrintKartePro = {
    _ver: 1,
    STORAGE_KEY: STORAGE_KEY,
    groupRecordsByStudent: groupRecordsByStudent,
    computeStats: computeStats,
    buildPrintTrendSvg: buildPrintTrendSvg,
    generateTeacherShokenDraft: generateTeacherShokenDraft,
    buildAllStudentsShokenText: buildAllStudentsShokenText,
    buildStudentSheetInnerHtml: buildStudentSheetInnerHtml,
    buildTeacherKarteInnerHtml: buildTeacherKarteInnerHtml,
    wrapStandalonePrintDocument: wrapStandalonePrintDocument,
    openPrintPreview: openPrintPreview,
    closeInlinePrintOverlay: closeInlinePrintOverlay,
    syncNow: syncNow,
    installHooks: installHooks
  };
})();
/* V18_STUDY_PRINT_KARTE_PRO_END */
