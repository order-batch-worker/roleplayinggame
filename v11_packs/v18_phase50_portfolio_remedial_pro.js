/* === Star Lineage DX Phase 50A: Cross-Unit E-Portfolio, SLCFG50 Family Share Pack & Adaptive Remedial Engine === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18Phase50PortfolioRemedialPro && SL.V18Phase50PortfolioRemedialPro._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_p50_cross_portfolio_v1";
  var REMEDIAL_KEY = "sl_v18_p50_adaptive_remedial_v1";
  var FAMILY_PACK_KEY = "sl_v18_p50_family_pack_v1";
  var MODAL_ID = "v18-p50-portfolio-remedial-modal";
  var STYLE_ID = "v18-p50a-style";
  var CODE_PREFIX = "SLCFG50-";
  var ASPECTS = [
    { key: "compare", label: "比較・分類" },
    { key: "cause", label: "因果・根拠" },
    { key: "structure", label: "構造・関係" },
    { key: "change", label: "変化・推移" },
    { key: "model", label: "モデル化" },
    { key: "purpose", label: "目的・活用" }
  ];
  var teacherMemory = { lastFamilyCode: "", lastPortfolioCsv: "" };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function safeJsonParse(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }
  function lsGet(k) {
    try { return typeof localStorage !== "undefined" ? localStorage.getItem(k) : null; } catch (_) { return null; }
  }
  function lsSet(k, v) {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(k, v); return true; } catch (_) { return false; }
  }
  function stripTags(s) {
    return String(s == null ? "" : s).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "");
  }
  function sanitizePii(s, maxLen) {
    var txt = stripTags(s)
      .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[email]")
      .replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, "[tel]")
      .replace(/0\d{9,10}/g, "[tel]")
      .replace(/[1-6]年[1-9]組[^\s、。・,]{0,8}/g, "[児童生徒]")
      .trim();
    var lim = Number(maxLen) || 240;
    return txt.length > lim ? txt.slice(0, lim) : txt;
  }
  function csvCell(v) {
    var s = sanitizePii(v, 300).replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function fnv1aHex(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }
  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function utf8ToB64Url(str) {
    var utf8 = unescape(encodeURIComponent(String(str || "")));
    if (typeof btoa === "function") return btoa(utf8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    var out = "", i = 0;
    while (i < utf8.length) {
      var c1 = utf8.charCodeAt(i++) & 255;
      var has2 = i < utf8.length, c2 = has2 ? (utf8.charCodeAt(i++) & 255) : 0;
      var has3 = i < utf8.length, c3 = has3 ? (utf8.charCodeAt(i++) & 255) : 0;
      out += B64_CHARS[c1 >> 2] + B64_CHARS[((c1 & 3) << 4) | (c2 >> 4)] + (has2 ? B64_CHARS[((c2 & 15) << 2) | (c3 >> 6)] : "") + (has3 ? B64_CHARS[c3 & 63] : "");
    }
    return out.replace(/\+/g, "-").replace(/\//g, "_");
  }
  function b64UrlToUtf8(b64url) {
    var b64 = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/]/g, "");
    if (typeof atob === "function") {
      while (b64.length % 4) b64 += "=";
      return decodeURIComponent(escape(atob(b64)));
    }
    var bytes = "", i = 0;
    while (i < b64.length) {
      var e1 = B64_CHARS.indexOf(b64[i++]), e2 = B64_CHARS.indexOf(b64[i++]);
      var e3 = i < b64.length ? B64_CHARS.indexOf(b64[i++]) : -1;
      var e4 = i < b64.length ? B64_CHARS.indexOf(b64[i++]) : -1;
      bytes += String.fromCharCode((e1 << 2) | (e2 >> 4));
      if (e3 >= 0) bytes += String.fromCharCode(((e2 & 15) << 4) | (e3 >> 2));
      if (e4 >= 0) bytes += String.fromCharCode(((e3 & 3) << 6) | e4);
    }
    return decodeURIComponent(escape(bytes));
  }
  function currentSchoolYear() {
    var d = new Date();
    var y = d.getFullYear();
    return String(d.getMonth() < 3 ? y - 1 : y);
  }
  function normalizeAspects(arr) {
    var valid = {};
    ASPECTS.forEach(function (a) { valid[a.key] = true; });
    var out = [], seen = {};
    (Array.isArray(arr) ? arr : []).forEach(function (k) {
      var kk = String(k || "").trim();
      if (valid[kk] && !seen[kk]) { seen[kk] = true; out.push(kk); }
    });
    return out;
  }

  /* === 1. Cross-Unit Portfolio & Year-over-Year Comparison === */
  function defaultPortfolioState() {
    return { version: 1, entries: [] };
  }
  function loadPortfolioState() {
    var st = safeJsonParse(lsGet(PORTFOLIO_KEY), null);
    if (!st || !Array.isArray(st.entries)) return defaultPortfolioState();
    return { version: 1, entries: st.entries.slice(-300) };
  }
  function savePortfolioState(st) {
    var safe = { version: 1, entries: Array.isArray(st && st.entries) ? st.entries.slice(-300) : [] };
    lsSet(PORTFOLIO_KEY, JSON.stringify(safe));
    return safe;
  }
  function recordPortfolioEntry(input) {
    var inp = input || {};
    var unitName = sanitizePii(inp.unitName || inp.unit || "", 80);
    if (!unitName) return { ok: false, error: "unit_required" };
    var scoreNum = Math.max(0, Math.min(100, Math.round(Number(inp.score) || 0)));
    var yearLabel = sanitizePii(inp.yearLabel || currentSchoolYear(), 16) || currentSchoolYear();
    var unitId = sanitizePii(inp.unitId || (unitName + "_" + yearLabel), 64);
    var entry = {
      id: sanitizePii(inp.id || ("pf50_" + fnv1aHex(yearLabel + "|" + unitId + "|" + Date.now() + "|" + scoreNum)), 64),
      yearLabel: yearLabel,
      unitId: unitId,
      unitName: unitName,
      subject: sanitizePii(inp.subject || "総合", 40),
      score: scoreNum,
      masteryLevel: sanitizePii(inp.masteryLevel || (scoreNum >= 85 ? "L4" : scoreNum >= 70 ? "L3" : scoreNum >= 50 ? "L2" : "L1"), 8),
      aspects: normalizeAspects(inp.aspects),
      reflection: sanitizePii(inp.reflection || "", 260),
      inquirySummary: sanitizePii(inp.inquirySummary || "", 200),
      ts: Number(inp.ts) || Date.now()
    };
    var st = loadPortfolioState();
    var next = st.entries.filter(function (x) { return x && x.id !== entry.id; });
    next.push(entry);
    savePortfolioState({ version: 1, entries: next });
    return { ok: true, entry: entry, totalCount: Math.min(next.length, 300) };
  }
  function collectMergedPortfolioEntries(opts) {
    var o = opts || {};
    var list = loadPortfolioState().entries.slice();
    if (o.includePhase49 !== false && SL.V18Phase49InquiryRelayPro && typeof SL.V18Phase49InquiryRelayPro.loadInquiryState === "function") {
      try {
        var inq = SL.V18Phase49InquiryRelayPro.loadInquiryState();
        var arr = Array.isArray(inq && inq.entries) ? inq.entries : [];
        arr.forEach(function (it) {
          if (!it || !it.unitName) return;
          var rs = it.rubricStats || {};
          var pct = typeof rs.score === "number" ? Math.round(rs.score) : (rs.level === "A" ? 90 : rs.level === "B" ? 72 : 55);
          list.push({
            id: "p49_" + String(it.id || fnv1aHex(it.unitName + "|" + (it.ts || 0))),
            yearLabel: currentSchoolYear(),
            unitId: it.unitId || it.unitName,
            unitName: sanitizePii(it.unitName, 80),
            subject: sanitizePii(it.subject || "探究", 40),
            score: Math.max(0, Math.min(100, pct)),
            masteryLevel: rs.level === "A" ? "L4" : rs.level === "B" ? "L3" : "L2",
            aspects: normalizeAspects(it.aspects),
            reflection: sanitizePii(it.explanation || "", 260),
            inquirySummary: sanitizePii(it.question || "", 200),
            ts: Number(it.ts) || Date.now()
          });
        });
      } catch (e) { void e; }
    }
    var seen = {}, dedup = [];
    list.forEach(function (e) {
      if (!e || !e.unitName) return;
      var k = e.id || (e.yearLabel + "|" + e.unitName + "|" + e.ts);
      if (seen[k]) return;
      seen[k] = true;
      dedup.push(e);
    });
    dedup.sort(function (a, b) { return (Number(a.ts) || 0) - (Number(b.ts) || 0); });
    return dedup;
  }
  function computeCrossUnitComparison(opts) {
    var entries = collectMergedPortfolioEntries(opts);
    var yearMap = {}, subjMap = {}, unitMap = {}, aspectTotals = {};
    ASPECTS.forEach(function (a) { aspectTotals[a.key] = 0; });
    entries.forEach(function (e) {
      var y = e.yearLabel || currentSchoolYear();
      if (!yearMap[y]) yearMap[y] = { yearLabel: y, count: 0, sum: 0, aspectCounts: {} };
      yearMap[y].count++;
      yearMap[y].sum += Number(e.score) || 0;
      (e.aspects || []).forEach(function (a) {
        aspectTotals[a] = (aspectTotals[a] || 0) + 1;
        yearMap[y].aspectCounts[a] = (yearMap[y].aspectCounts[a] || 0) + 1;
      });
      var s = e.subject || "総合";
      if (!subjMap[s]) subjMap[s] = { subject: s, count: 0, sum: 0 };
      subjMap[s].count++;
      subjMap[s].sum += Number(e.score) || 0;
      var u = e.unitName;
      if (!unitMap[u]) unitMap[u] = { unitName: u, subject: s, count: 0, sum: 0, latestScore: 0, latestYear: y };
      unitMap[u].count++;
      unitMap[u].sum += Number(e.score) || 0;
      unitMap[u].latestScore = Number(e.score) || 0;
      unitMap[u].latestYear = y;
    });
    var years = Object.keys(yearMap).sort().map(function (k) {
      var y = yearMap[k];
      return { yearLabel: y.yearLabel, count: y.count, avgScore: Math.round((y.sum / y.count) * 10) / 10, aspectCounts: y.aspectCounts };
    });
    var yearDelta = years.length >= 2 ? Math.round((years[years.length - 1].avgScore - years[years.length - 2].avgScore) * 10) / 10 : 0;
    var subjects = Object.keys(subjMap).map(function (k) {
      var x = subjMap[k];
      return { subject: x.subject, count: x.count, avgScore: Math.round((x.sum / x.count) * 10) / 10 };
    }).sort(function (a, b) { return b.avgScore - a.avgScore; });
    var units = Object.keys(unitMap).map(function (k) {
      var u = unitMap[k];
      return { unitName: u.unitName, subject: u.subject, count: u.count, avgScore: Math.round((u.sum / u.count) * 10) / 10, latestScore: u.latestScore, latestYear: u.latestYear };
    });
    var strongUnits = units.filter(function (u) { return u.avgScore >= 80; }).sort(function (a, b) { return b.avgScore - a.avgScore; });
    var focusUnits = units.filter(function (u) { return u.avgScore < 70; }).sort(function (a, b) { return a.avgScore - b.avgScore; });
    return {
      ok: true,
      totalEntries: entries.length,
      years: years,
      yearDelta: yearDelta,
      subjects: subjects,
      units: units,
      strongUnits: strongUnits,
      focusUnits: focusUnits,
      aspectTotals: aspectTotals,
      entries: entries
    };
  }
  function buildYearComparisonSvg(comp) {
    var c = comp || computeCrossUnitComparison();
    var years = c.years || [];
    var w = 520, h = 190, left = 42, top = 26, ch = 104, cw = 210;
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="年度跨ぎ比較と6観点グラフ" style="width:100%;max-width:520px;height:auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;">'];
    parts.push('<text x="16" y="18" font-size="11" font-weight="bold" fill="#0f172a">年度別平均スコア比較</text>');
    parts.push('<text x="278" y="18" font-size="11" font-weight="bold" fill="#0f172a">6観点の活用バランス</text>');
    if (!years.length) {
      parts.push('<text x="48" y="88" font-size="11" fill="#64748b">記録が追加されると表示されます</text>');
    } else {
      var barW = Math.min(48, Math.floor((cw - 16) / years.length) - 8);
      years.slice(-5).forEach(function (y, i) {
        var bx = left + i * (barW + 12);
        var bh = Math.max(4, Math.round((Math.min(100, y.avgScore) / 100) * ch));
        var by = top + (ch - bh);
        var col = i === years.slice(-5).length - 1 ? "#0284c7" : "#64748b";
        parts.push('<rect x="' + bx + '" y="' + by + '" width="' + barW + '" height="' + bh + '" rx="4" fill="' + col + '"/>');
        parts.push('<text x="' + (bx + barW / 2) + '" y="' + (by - 4) + '" text-anchor="middle" font-size="9" fill="#0f172a">' + esc(y.avgScore) + '</text>');
        parts.push('<text x="' + (bx + barW / 2) + '" y="' + (top + ch + 14) + '" text-anchor="middle" font-size="9" fill="#334155">' + esc(y.yearLabel) + '</text>');
      });
    }
    var maxAsp = 1;
    ASPECTS.forEach(function (a) { maxAsp = Math.max(maxAsp, c.aspectTotals[a.key] || 0); });
    ASPECTS.forEach(function (a, idx) {
      var val = c.aspectTotals[a.key] || 0;
      var ry = 32 + idx * 24;
      var rw = Math.round((val / maxAsp) * 120);
      parts.push('<text x="278" y="' + (ry + 10) + '" font-size="9" fill="#334155">' + esc(a.label) + '</text>');
      parts.push('<rect x="350" y="' + ry + '" width="120" height="12" rx="3" fill="#e2e8f0"/>');
      parts.push('<rect x="350" y="' + ry + '" width="' + rw + '" height="12" rx="3" fill="#10b981"/>');
      parts.push('<text x="478" y="' + (ry + 10) + '" font-size="9" fill="#0f172a">' + val + '</text>');
    });
    parts.push('<text x="16" y="176" font-size="9" fill="#475569">総記録: ' + c.totalEntries + '件 / 直近年度比: ' + (c.yearDelta >= 0 ? "+" : "") + c.yearDelta + '点</text>');
    parts.push("</svg>");
    return parts.join("");
  }
  function buildCrossUnitPortfolioA4Html(opts) {
    var o = opts || {};
    var comp = computeCrossUnitComparison(o);
    var label = esc(sanitizePii(o.studentLabel || "学習者", 40) || "学習者");
    var furi = !!o.furigana;
    var heading = furi
      ? "<ruby>単元横断<rt>たんげんおうだん</rt></ruby>ポートフォリオ（<ruby>年度跨ぎ<rt>ねんどまたぎ</rt></ruby>比較）"
      : "単元横断ポートフォリオ（年度跨ぎ比較）";
    var rows = comp.units.slice(-20).map(function (u) {
      return "<tr><td>" + esc(u.latestYear) + "</td><td>" + esc(u.subject) + "</td><td>" + esc(u.unitName) + "</td><td>" + u.count + "</td><td>" + u.avgScore + "点</td><td>" + u.latestScore + "点</td></tr>";
    }).join("") || '<tr><td colspan="6">まだ記録がありません</td></tr>';
    var svg = buildYearComparisonSvg(comp);
    var endBody = "</bo" + "dy>";
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><title>単元横断ポートフォリオ</title>" +
      "<style>@page{size:A4;margin:12mm;}body{font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;color:#0f172a;font-size:12px;}h1{font-size:18px;margin:0 0 8px;border-bottom:2px solid #0284c7;padding-bottom:4px;}table{width:100%;border-collapse:collapse;margin-top:10px;}th,td{border:1px solid #cbd5e1;padding:5px;text-align:left;}th{background:#f1f5f9;}.box{margin-top:10px;padding:8px;border:1px solid #94a3b8;border-radius:6px;}</style></head><body>" +
      "<h1>" + heading + "</h1>" +
      "<div>対象: " + label + " ／ 総記録: " + comp.totalEntries + "件 ／ 直近年度比: " + (comp.yearDelta >= 0 ? "+" : "") + comp.yearDelta + "点</div>" +
      "<div class='box'>" + svg + "</div>" +
      "<table><thead><tr><th>年度</th><th>教科</th><th>単元</th><th>回数</th><th>平均</th><th>最新</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<div class='box'><b>次へのめあて・三代の知恵メモ欄：</b><div style='height:48px;'></div></div>" +
      endBody + "<" + "/html>";
  }
  function exportPortfolioCsv(opts) {
    var comp = computeCrossUnitComparison(opts);
    var lines = ["年度,教科,単元,スコア,到達度,観点,振り返り,探究要約"];
    comp.entries.forEach(function (e) {
      lines.push([
        csvCell(e.yearLabel),
        csvCell(e.subject),
        csvCell(e.unitName),
        csvCell(e.score),
        csvCell(e.masteryLevel),
        csvCell((e.aspects || []).join("/")),
        csvCell(e.reflection),
        csvCell(e.inquirySummary)
      ].join(","));
    });
    var csv = "\uFEFF" + lines.join("\n");
    teacherMemory.lastPortfolioCsv = csv;
    return csv;
  }
  function exportPortfolioJson(opts) {
    var comp = computeCrossUnitComparison(opts);
    return JSON.stringify({
      schema: "SL_EPORTFOLIO_50",
      exportedAt: new Date().toISOString(),
      totalEntries: comp.totalEntries,
      yearDelta: comp.yearDelta,
      years: comp.years,
      subjects: comp.subjects,
      entries: comp.entries
    }, null, 2);
  }

  /* === 2. Family Share Pack (SLCFG50 with SLCFG49/48/47 compatibility) === */
  function loadActiveFamilyPack() {
    var p = safeJsonParse(lsGet(FAMILY_PACK_KEY), null);
    return p && typeof p === "object" ? p : null;
  }
  function encodeFamilyShareCode(cfg) {
    var c = cfg || {};
    var payload = {
      v: 50,
      schoolYear: sanitizePii(c.schoolYear || currentSchoolYear(), 12) || currentSchoolYear(),
      unitFocus: sanitizePii(c.unitFocus || "復習重点単元", 60),
      dailyMins: Math.max(5, Math.min(60, Math.round(Number(c.dailyMins) || 15))),
      ttsRate: Math.max(0.6, Math.min(1.5, Number(c.ttsRate) || 0.85)),
      fontScale: Math.max(0.9, Math.min(1.4, Number(c.fontScale) || 1.0)),
      highContrast: !!c.highContrast,
      liteRender: !!c.liteRender,
      parentMessage: sanitizePii(c.parentMessage || "まずはできたことを1つほめてあげましょう。", 140),
      recommendedAspects: normalizeAspects(c.recommendedAspects),
      issuedAt: Date.now()
    };
    var b64 = utf8ToB64Url(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLCFG50");
    var code = CODE_PREFIX + b64 + "." + sig;
    teacherMemory.lastFamilyCode = code;
    return { ok: true, code: code, sig: sig, payload: payload };
  }
  function decodeFamilyShareCode(rawCode) {
    var s = String(rawCode || "").trim();
    if (s.indexOf(CODE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(CODE_PREFIX.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "malformed_code" };
    var b64 = body.slice(0, dot);
    var sig = body.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLCFG50") !== sig) return { ok: false, error: "checksum_mismatch" };
    try {
      var p = JSON.parse(b64UrlToUtf8(b64));
      if (!p || p.v !== 50) return { ok: false, error: "invalid_payload" };
      p.unitFocus = sanitizePii(p.unitFocus || "", 60);
      p.parentMessage = sanitizePii(p.parentMessage || "", 140);
      p.recommendedAspects = normalizeAspects(p.recommendedAspects);
      return { ok: true, payload: p };
    } catch (_) {
      return { ok: false, error: "decode_failed" };
    }
  }
  function applyFamilyShareOrLegacyCode(rawCode) {
    var s = String(rawCode || "").trim();
    if (s.indexOf(CODE_PREFIX) === 0) {
      var dec = decodeFamilyShareCode(s);
      if (!dec.ok) return dec;
      var p = dec.payload;
      lsSet(FAMILY_PACK_KEY, JSON.stringify(p));
      try {
        if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
          SL.V18Phase45Pro.setUdPrefs({
            ttsRate: p.ttsRate,
            fontScale: p.fontScale,
            highContrast: p.highContrast
          });
        }
      } catch (e) { void e; }
      try {
        if (SL.V18Phase49LessonOpsLitePro && typeof SL.V18Phase49LessonOpsLitePro.setLitePrefs === "function") {
          SL.V18Phase49LessonOpsLitePro.setLitePrefs({ liteRender: p.liteRender, syncUd: p.liteRender });
        }
      } catch (e) { void e; }
      return { ok: true, compat: "SLCFG50", payload: p };
    }
    if (SL.V18Phase49LessonOpsLitePro && typeof SL.V18Phase49LessonOpsLitePro.applyLessonFlowOrLegacyCode === "function") {
      return SL.V18Phase49LessonOpsLitePro.applyLessonFlowOrLegacyCode(s);
    }
    if (s.indexOf("SLCFG48-") === 0 && SL.V18Phase48ClassOpsPro && typeof SL.V18Phase48ClassOpsPro.applySchoolOrLessonCode === "function") {
      return SL.V18Phase48ClassOpsPro.applySchoolOrLessonCode(s);
    }
    if (s.indexOf("SLCFG47-") === 0 && SL.V18Phase47SchoolRepairPro && typeof SL.V18Phase47SchoolRepairPro.applySchoolConfigCode === "function") {
      var r47 = SL.V18Phase47SchoolRepairPro.applySchoolConfigCode(s);
      return r47 && r47.ok ? Object.assign({}, r47, { compat: "SLCFG47" }) : (r47 || { ok: false, error: "compat47_failed" });
    }
    return { ok: false, error: "unsupported_prefix" };
  }
  function buildFamilyShareSummaryA4Html(opts) {
    var o = opts || {};
    var pack = o.pack || loadActiveFamilyPack() || { schoolYear: currentSchoolYear(), unitFocus: "毎日のコツコツ復習", dailyMins: 15, parentMessage: "結果だけでなく、考えた道筋をいっしょに振り返ってみてください。" };
    var comp = computeCrossUnitComparison(o);
    var hints = [];
    try {
      if (SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.generateHomeEncouragementHints === "function") {
        hints = SL.V18Phase46SchoolPro.generateHomeEncouragementHints() || [];
      }
    } catch (e) { void e; }
    if (!hints.length) {
      hints = ["「どこが一番むずかしかった？」より「どこで工夫できた？」と声をかけるのがおすすめです。", "1日" + pack.dailyMins + "分をめやすに、短い区切りで続けると定着しやすくなります。"];
    }
    var rem = getRemedialPlan({ limit: 3 });
    var remRows = rem.queue.map(function (q) {
      return "<li>" + esc(q.unitName) + "（優先度 " + q.priorityScore + " / " + esc(q.tierLabel) + "）</li>";
    }).join("") || "<li>現在の重点復習はありません。得意単元の探究に進みましょう。</li>";
    var endBody = "</bo" + "dy>";
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><title>保護者向け 家庭学習共有シート</title>" +
      "<style>@page{size:A4;margin:12mm;}body{font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;color:#0f172a;font-size:12.5px;line-height:1.6;}h1{font-size:18px;border-bottom:2px solid #059669;padding-bottom:4px;}.card{border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin:10px 0;background:#f8fafc;}</style></head><body>" +
      "<h1>家庭学習 共有サマリー（" + esc(pack.schoolYear) + "年度）</h1>" +
      "<div class='card'><b>重点単元：</b>" + esc(pack.unitFocus) + " ／ <b>1日の目安：</b>" + pack.dailyMins + "分<br><b>学校からのひとこと：</b>" + esc(pack.parentMessage) + "</div>" +
      "<div class='card'><b>これまでの歩み</b><br>総記録：" + comp.totalEntries + "件 ／ 直近年度比：" + (comp.yearDelta >= 0 ? "+" : "") + comp.yearDelta + "点</div>" +
      "<div class='card'><b>おすすめの復習トップ3</b><ul>" + remRows + "</ul></div>" +
      "<div class='card'><b>ご家庭での声かけヒント</b><ul>" + hints.slice(0, 4).map(function (h) { return "<li>" + esc(sanitizePii(typeof h === "string" ? h : (h.text || h.message || ""), 160)) + "</li>"; }).join("") + "</ul></div>" +
      "<div class='card'><b>家庭学習コード確認欄：</b>" + esc(teacherMemory.lastFamilyCode ? teacherMemory.lastFamilyCode.slice(0, 48) + "..." : "適用済 / 手入力可") + "</div>" +
      endBody + "<" + "/html>";
  }

  /* === 3. Adaptive Remedial Engine (Error / Stall Pattern Analytics) === */
  function defaultRemedialState() {
    return { version: 1, units: {}, history: [] };
  }
  function loadRemedialState() {
    var st = safeJsonParse(lsGet(REMEDIAL_KEY), null);
    if (!st || typeof st !== "object") return defaultRemedialState();
    return {
      version: 1,
      units: st.units && typeof st.units === "object" ? st.units : {},
      history: Array.isArray(st.history) ? st.history.slice(-120) : []
    };
  }
  function saveRemedialState(st) {
    var safe = {
      version: 1,
      units: st && st.units && typeof st.units === "object" ? st.units : {},
      history: Array.isArray(st && st.history) ? st.history.slice(-120) : []
    };
    lsSet(REMEDIAL_KEY, JSON.stringify(safe));
    return safe;
  }
  function recordAttemptSignal(input) {
    var inp = input || {};
    var unitId = sanitizePii(inp.unitId || inp.unitName || "", 64);
    var unitName = sanitizePii(inp.unitName || inp.unitId || "", 80);
    if (!unitId) return { ok: false, error: "unit_required" };
    var correct = !!inp.correct;
    var elapsedMs = Math.max(0, Math.min(600000, Math.round(Number(inp.elapsedMs) || 0)));
    var hintsUsed = Math.max(0, Math.min(10, Math.round(Number(inp.hintsUsed) || 0)));
    var aspect = normalizeAspects([inp.aspect])[0] || "structure";
    var pattern = correct
      ? ((elapsedMs >= 15000 || hintsUsed >= 1) ? "hesitant" : "mastered")
      : (elapsedMs >= 15000 ? "stalled" : "misconception");

    var st = loadRemedialState();
    var u = st.units[unitId] || {
      unitId: unitId, unitName: unitName, subject: sanitizePii(inp.subject || "教科共通", 32),
      attempts: 0, correct: 0, wrong: 0, stalled: 0, misconception: 0, hesitant: 0,
      streakWrong: 0, totalMs: 0, lastAspect: aspect, lastPattern: pattern, lastAt: 0
    };
    u.unitName = unitName || u.unitName;
    u.attempts++;
    u.totalMs += elapsedMs;
    u.lastAspect = aspect;
    u.lastPattern = pattern;
    u.lastAt = Number(inp.ts) || Date.now();
    if (correct) {
      u.correct++;
      u.streakWrong = 0;
      if (pattern === "hesitant") u.hesitant++;
    } else {
      u.wrong++;
      u.streakWrong++;
      if (pattern === "stalled") u.stalled++;
      else u.misconception++;
    }
    st.units[unitId] = u;
    st.history.push({ unitId: unitId, pattern: pattern, aspect: aspect, elapsedMs: elapsedMs, ts: u.lastAt });
    saveRemedialState(st);
    return { ok: true, pattern: pattern, unitStats: u };
  }
  function getTierMeta(tier) {
    if (tier === "core_scaffold") return { label: "基礎ステップ復習", hint: "ヒント表示＆ゆっくり読み上げで1問ずつ確認しよう" };
    if (tier === "concept_recheck") return { label: "考え方の見直し", hint: "比べ方・根拠をもう一度整理してから解き直そう" };
    return { label: "定着スピード強化", hint: "少し時間を意識してリズムよく再挑戦しよう" };
  }
  function getRemedialPlan(opts) {
    var o = opts || {};
    var limit = Math.max(1, Math.min(20, Number(o.limit) || 6));
    var st = loadRemedialState();
    var list = Object.keys(st.units).map(function (k) {
      var u = st.units[k];
      var acc = u.attempts > 0 ? Math.round((u.correct / u.attempts) * 100) : 0;
      var priority = Math.round((u.wrong * 3 + u.stalled * 2.5 + u.misconception * 2 + u.hesitant * 1.2 + u.streakWrong * 1.5) * 10) / 10;
      var tier = (u.stalled >= 2 || u.streakWrong >= 2 || (u.attempts >= 2 && acc < 50))
        ? "core_scaffold"
        : ((u.misconception >= 1 || acc < 75) ? "concept_recheck" : "fluency_boost");
      var meta = getTierMeta(tier);
      return {
        unitId: u.unitId, unitName: u.unitName, subject: u.subject,
        attempts: u.attempts, accuracy: acc, wrong: u.wrong, stalled: u.stalled,
        misconception: u.misconception, hesitant: u.hesitant, avgMs: u.attempts ? Math.round(u.totalMs / u.attempts) : 0,
        lastAspect: u.lastAspect, lastPattern: u.lastPattern,
        priorityScore: priority, tier: tier, tierLabel: meta.label, scaffoldHint: meta.hint
      };
    }).filter(function (x) { return x.priorityScore > 0; });
    list.sort(function (a, b) { return b.priorityScore - a.priorityScore; });
    return { ok: true, queue: list.slice(0, limit), totalTrackedUnits: Object.keys(st.units).length };
  }
  function buildRemedialQuestionSet(unitPool, maxCount) {
    var maxN = Math.max(1, Math.min(30, Number(maxCount) || 8));
    var pool = Array.isArray(unitPool) ? unitPool.slice() : [];
    var plan = getRemedialPlan({ limit: 20 });
    var prioMap = {};
    plan.queue.forEach(function (q, idx) { prioMap[q.unitId] = { q: q, rank: idx }; });
    var ranked = pool.map(function (item, idx) {
      var uid = String((item && (item.unitId || item.unit || item.unitName)) || "");
      var m = prioMap[uid];
      return {
        item: item,
        idx: idx,
        score: m ? m.q.priorityScore : 0,
        tier: m ? m.q.tier : "fluency_boost",
        hint: m ? m.q.scaffoldHint : "学んだ見方・考え方を思い出してみよう"
      };
    });
    ranked.sort(function (a, b) { return b.score !== a.score ? b.score - a.score : a.idx - b.idx; });
    return ranked.slice(0, maxN).map(function (r) {
      return Object.assign({}, r.item, { remedialTier: r.tier, scaffoldHint: r.hint, priorityScore: r.score });
    });
  }

  /* === 4. TTS Helper (UD synced) === */
  function speakGuide(text) {
    var rate = 0.85;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.loadUdPrefs === "function") {
        var u = SL.V18Phase45Pro.loadUdPrefs();
        if (u && typeof u.ttsRate === "number") rate = u.ttsRate;
      }
    } catch (e) { void e; }
    var msg = sanitizePii(text || "", 200);
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof SpeechSynthesisUtterance === "function") {
        window.speechSynthesis.cancel();
        var ut = new SpeechSynthesisUtterance(msg);
        ut.lang = "ja-JP";
        ut.rate = rate;
        window.speechSynthesis.speak(ut);
      }
    } catch (e) { void e; }
    return { ok: true, rate: rate, text: msg };
  }
  function stopTtsSafely() {
    try { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { void e; }
  }

  /* === 5. Modal UI & Exclusion === */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482600;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:10px;}" +
      "#" + MODAL_ID + " .v18-p50-box{width:min(680px,96vw);max-height:92vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:12px;padding:12px;font-size:13px;}" +
      "#" + MODAL_ID + " .v18-p50-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}" +
      "#" + MODAL_ID + " button{padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12px;font-weight:700;}" +
      "#" + MODAL_ID + " button.active{background:#0284c7;border-color:#bae6fd;color:#fff;}" +
      "#" + MODAL_ID + " input,#" + MODAL_ID + " textarea{width:100%;box-sizing:border-box;background:#020617;color:#f8fafc;border:1px solid #475569;border-radius:6px;padding:6px;margin:4px 0;font-size:12px;}";
    document.head.appendChild(st);
  }
  function closeSiblingModals() {
    var ids = ["v18-p50-raid-perf-modal", "v18-p49-ops-lite-modal", "v18-p49-inquiry-relay-modal", "v18-p48-class-ops-modal", "v18-p47-cfg-repair-modal", "v18-p47-srs-cert-modal", "v18-p46-fam-collab-modal"];
    ids.forEach(function (id) {
      var el = typeof document !== "undefined" ? document.getElementById(id) : null;
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });
  }
  function closeModal() {
    stopTtsSafely();
    var el = typeof document !== "undefined" ? document.getElementById(MODAL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    closeSiblingModals();
    closeModal();
    var activeTab = tab === "family" || tab === "remedial" ? tab : "portfolio";
    var ov = document.createElement("div");
    ov.id = MODAL_ID;

    function buildYearComparisonSvgDom(comp) {
      var c = comp || computeCrossUnitComparison();
      if (typeof document === "undefined" || typeof document.createElementNS !== "function") {
        var fb = document.createElement("div");
        fb.textContent = "総記録: " + c.totalEntries + "件 / 直近年度比: " + (c.yearDelta >= 0 ? "+" : "") + c.yearDelta + "点";
        return fb;
      }
      var ns = "http://www.w3.org/2000/svg";
      var mkSvg = function (tag, attrs, text) {
        var el = document.createElementNS(ns, tag);
        if (attrs) {
          Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
        }
        if (text !== undefined && text !== null) el.textContent = String(text);
        return el;
      };
      var years = c.years || [];
      var w = 520, h = 190, left = 42, top = 26, ch = 104, cw = 210;
      var svg = mkSvg("svg", {
        viewBox: "0 0 " + w + " " + h,
        role: "img",
        "aria-label": "年度跨ぎ比較と6観点グラフ",
        style: "width:100%;max-width:520px;height:auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;"
      });
      svg.appendChild(mkSvg("text", { x: 16, y: 18, "font-size": 11, "font-weight": "bold", fill: "#0f172a" }, "年度別平均スコア比較"));
      svg.appendChild(mkSvg("text", { x: 278, y: 18, "font-size": 11, "font-weight": "bold", fill: "#0f172a" }, "6観点の活用バランス"));
      if (!years.length) {
        svg.appendChild(mkSvg("text", { x: 48, y: 88, "font-size": 11, fill: "#64748b" }, "記録が追加されると表示されます"));
      } else {
        var recent = years.slice(-5);
        var barW = Math.min(48, Math.floor((cw - 16) / years.length) - 8);
        recent.forEach(function (y, i) {
          var bx = left + i * (barW + 12);
          var bh = Math.max(4, Math.round((Math.min(100, y.avgScore) / 100) * ch));
          var by = top + (ch - bh);
          var col = i === recent.length - 1 ? "#0284c7" : "#64748b";
          svg.appendChild(mkSvg("rect", { x: bx, y: by, width: barW, height: bh, rx: 4, fill: col }));
          svg.appendChild(mkSvg("text", { x: bx + barW / 2, y: by - 4, "text-anchor": "middle", "font-size": 9, fill: "#0f172a" }, y.avgScore));
          svg.appendChild(mkSvg("text", { x: bx + barW / 2, y: top + ch + 14, "text-anchor": "middle", "font-size": 9, fill: "#334155" }, y.yearLabel));
        });
      }
      var maxAsp = 1;
      ASPECTS.forEach(function (a) { maxAsp = Math.max(maxAsp, c.aspectTotals[a.key] || 0); });
      ASPECTS.forEach(function (a, idx) {
        var val = c.aspectTotals[a.key] || 0;
        var ry = 32 + idx * 24;
        var rw = Math.round((val / maxAsp) * 120);
        svg.appendChild(mkSvg("text", { x: 278, y: ry + 10, "font-size": 9, fill: "#334155" }, a.label));
        svg.appendChild(mkSvg("rect", { x: 350, y: ry, width: 120, height: 12, rx: 3, fill: "#e2e8f0" }));
        svg.appendChild(mkSvg("rect", { x: 350, y: ry, width: rw, height: 12, rx: 3, fill: "#10b981" }));
        svg.appendChild(mkSvg("text", { x: 478, y: ry + 10, "font-size": 9, fill: "#0f172a" }, val));
      });
      svg.appendChild(mkSvg("text", { x: 16, y: 176, "font-size": 9, fill: "#475569" }, "総記録: " + c.totalEntries + "件 / 直近年度比: " + (c.yearDelta >= 0 ? "+" : "") + c.yearDelta + "点"));
      return svg;
    }

    function render(t) {
      activeTab = t;
      var mkTxt = function (txt) {
        if (typeof document.createTextNode === "function") return document.createTextNode(String(txt));
        var sp = document.createElement("span"); sp.textContent = String(txt); return sp;
      };
      var mkEl = function (tag, cls, css, text, id) {
        var el = document.createElement(tag);
        if (id) el.id = id;
        if (cls) el.className = cls;
        if (css) el.style.cssText = css;
        if (text !== undefined && text !== null) el.textContent = String(text);
        return el;
      };
      var mkBtn = function (id, cls, text, onClick) {
        var b = mkEl("button", cls, "", text, id);
        b.type = "button";
        if (onClick) b.addEventListener("click", onClick);
        return b;
      };
      ov.textContent = "";
      while (ov.firstChild) ov.removeChild(ov.firstChild);

      var box = mkEl("div", "v18-p50-box");
      var head = mkEl("div", "", "display:flex;justify-content:space-between;align-items:center;");
      head.appendChild(mkEl("b", "", "", "📊 学びのまとめ・おうち共有・にがて克服"));
      head.appendChild(mkBtn("v18-p50a-close", "", "閉じる", closeModal));
      box.appendChild(head);

      var tabs = mkEl("div", "v18-p50-tabs");
      tabs.appendChild(mkBtn("v18-p50a-tab-portfolio", t === "portfolio" ? "active" : "", "📊 単元横断ポートフォリオ", function () { render("portfolio"); }));
      tabs.appendChild(mkBtn("v18-p50a-tab-family", t === "family" ? "active" : "", "🏠 保護者共有パック", function () { render("family"); }));
      tabs.appendChild(mkBtn("v18-p50a-tab-remedial", t === "remedial" ? "active" : "", "🎯 適応型リメディアル", function () { render("remedial"); }));
      box.appendChild(tabs);

      if (t === "portfolio") {
        var comp = computeCrossUnitComparison();
        var sumDiv = mkEl("div");
        sumDiv.appendChild(mkTxt("総記録: "));
        sumDiv.appendChild(mkEl("b", "", "", comp.totalEntries));
        sumDiv.appendChild(mkTxt("件 ／ 直近年度比: "));
        sumDiv.appendChild(mkEl("b", "", "", (comp.yearDelta >= 0 ? "+" : "") + comp.yearDelta));
        sumDiv.appendChild(mkTxt("点"));
        box.appendChild(sumDiv);

        var svgWrap = mkEl("div", "", "margin:8px 0;");
        svgWrap.appendChild(buildYearComparisonSvgDom(comp));
        box.appendChild(svgWrap);

        var actRow = mkEl("div", "", "display:flex;gap:6px;flex-wrap:wrap;");
        actRow.appendChild(mkBtn("v18-p50a-print-pf", "", "🖨️ A4ポートフォリオ表示", function () {
          var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
          if (_v24 && typeof _v24.openSafePrintWindow === "function") _v24.openSafePrintWindow(buildCrossUnitPortfolioA4Html()); // Phase 156
        }));
        actRow.appendChild(mkBtn("v18-p50a-dl-csv", "", "📄 CSV出力(BOM付)", function () {
          var csv = exportPortfolioCsv();
          try {
            var a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
            a.download = "star_lineage_portfolio_p50.csv";
            a.click();
          } catch (e) { void e; }
        }));
        actRow.appendChild(mkBtn("v18-p50a-speak", "", "🔊 要約を読み上げ", function () {
          var comp2 = computeCrossUnitComparison();
          speakGuide("単元横断ポートフォリオの記録は" + comp2.totalEntries + "件です。直近年度比は" + comp2.yearDelta + "点です。");
        }));
        box.appendChild(actRow);
      } else if (t === "family") {
        var act = loadActiveFamilyPack();
        var curDiv = mkEl("div");
        curDiv.appendChild(mkTxt("現在の保護者共有パック: "));
        curDiv.appendChild(mkEl("b", "", "", act ? (String(act.unitFocus || "") + "（1日" + act.dailyMins + "分）") : "未適用"));
        box.appendChild(curDiv);
        box.appendChild(mkEl("label", "", "", "共有コード (SLCFG50 / 49 / 48 / 47 互換)"));
        var inp = mkEl("input", "", "", null, "v18-p50a-code-inp");
        inp.setAttribute("placeholder", "SLCFG50-... または SLCFG49-...");
        box.appendChild(inp);
        var msg = mkEl("div", "", "margin-top:6px;color:#38bdf8;font-size:12px;", "", "v18-p50a-code-msg");
        var fRow = mkEl("div", "", "display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;");
        fRow.appendChild(mkBtn("v18-p50a-apply-code", "", "✅ コードを適用", function () {
          var res = applyFamilyShareOrLegacyCode(inp ? inp.value : "");
          msg.textContent = res.ok ? ("適用しました (" + res.compat + ")") : ("エラー: " + res.error);
        }));
        fRow.appendChild(mkBtn("v18-p50a-issue-code", "", "📦 標準パック発行", function () {
          var res = encodeFamilyShareCode({ unitFocus: "今日の復習ユニット", dailyMins: 15 });
          inp.value = res.code;
          msg.textContent = "共有コードを発行しました (" + res.code.slice(0, 24) + "...)";
        }));
        fRow.appendChild(mkBtn("v18-p50a-print-fam", "", "🖨️ 家庭A4サマリー", function () {
          var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
          if (_v24 && typeof _v24.openSafePrintWindow === "function") _v24.openSafePrintWindow(buildFamilyShareSummaryA4Html()); // Phase 156
        }));
        box.appendChild(fRow);
        box.appendChild(msg);
      } else {
        var plan = getRemedialPlan({ limit: 8 });
        var trkDiv = mkEl("div");
        trkDiv.appendChild(mkTxt("追跡単元数: "));
        trkDiv.appendChild(mkEl("b", "", "", plan.totalTrackedUnits));
        box.appendChild(trkDiv);
        if (plan.queue.length) {
          plan.queue.forEach(function (q) {
            var card = mkEl("div", "", "padding:6px;border:1px solid #334155;border-radius:6px;margin:4px 0;");
            card.appendChild(mkEl("b", "", "", q.unitName));
            card.appendChild(mkTxt("（優先度 " + q.priorityScore + " / " + String(q.tierLabel || "") + "）"));
            card.appendChild(document.createElement("br"));
            card.appendChild(mkEl("span", "", "color:#94a3b8;", "正答率 " + q.accuracy + "% / 停滞 " + q.stalled + " / 誤概念 " + q.misconception + " — " + String(q.scaffoldHint || "")));
            box.appendChild(card);
          });
        } else {
          box.appendChild(mkEl("div", "", "", "現在、優先復習が必要な単元はありません。"));
        }
      }
      ov.appendChild(box);
    }

    render(activeTab);
    document.body.appendChild(ov);
    return ov;
  }

  /* === 6. Save Transfer Deep-Merge & Teacher Memory Cleanup === */
  function installSaveTransferHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importPayload !== "function" || SL.V18SaveTransfer._p50aHooked) return false;
    var orig = SL.V18SaveTransfer.importPayload;
    SL.V18SaveTransfer.importPayload = function (payload, opts) {
      var prepared = payload;
      if (payload && payload.localStorage && typeof payload.localStorage === "object") {
        var nextLs = Object.assign({}, payload.localStorage);
        if (typeof nextLs[PORTFOLIO_KEY] === "string") {
          var locPf = loadPortfolioState().entries;
          var extPf = safeJsonParse(nextLs[PORTFOLIO_KEY], { entries: [] }).entries || [];
          var pfMap = {};
          locPf.concat(extPf).forEach(function (e) { if (e && e.id) pfMap[e.id] = e; });
          nextLs[PORTFOLIO_KEY] = JSON.stringify({
            version: 1,
            entries: Object.keys(pfMap).map(function (k) { return pfMap[k]; }).slice(-300)
          });
        }
        if (typeof nextLs[REMEDIAL_KEY] === "string") {
          var locR = loadRemedialState();
          var extR = safeJsonParse(nextLs[REMEDIAL_KEY], { units: {}, history: [] });
          var units = Object.assign({}, locR.units);
          Object.keys(extR.units || {}).forEach(function (k) {
            var a = units[k], b = extR.units[k];
            if (!a) { units[k] = b; return; }
            units[k] = (Number(b.lastAt) || 0) >= (Number(a.lastAt) || 0)
              ? Object.assign({}, a, b, { attempts: Math.max(a.attempts || 0, b.attempts || 0), wrong: Math.max(a.wrong || 0, b.wrong || 0) })
              : a;
          });
          nextLs[REMEDIAL_KEY] = JSON.stringify({
            version: 1,
            units: units,
            history: locR.history.concat(Array.isArray(extR.history) ? extR.history : []).slice(-120)
          });
        }
        prepared = Object.assign({}, payload, { localStorage: nextLs });
      }
      return orig.call(this, prepared, opts);
    };
    SL.V18SaveTransfer._p50aHooked = true;
    return true;
  }
  function clearTeacherMemory() {
    teacherMemory.lastFamilyCode = "";
    teacherMemory.lastPortfolioCsv = "";
  }
  function installTeacherCleanupChain() {
    if (!SL.V18Phase46SchoolPro || typeof SL.V18Phase46SchoolPro.clearTeacherMemory !== "function" || SL.V18Phase46SchoolPro._p50aCleanHooked) return false;
    var orig = SL.V18Phase46SchoolPro.clearTeacherMemory;
    SL.V18Phase46SchoolPro.clearTeacherMemory = function () {
      clearTeacherMemory();
      return orig.apply(this, arguments);
    };
    SL.V18Phase46SchoolPro._p50aCleanHooked = true;
    return true;
  }
  function init() {
    installSaveTransferHook();
    installTeacherCleanupChain();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stopTtsSafely();
      });
    }
  }

  SL.V18Phase50PortfolioRemedialPro = {
    _ver: 1, PORTFOLIO_KEY: PORTFOLIO_KEY, REMEDIAL_KEY: REMEDIAL_KEY, FAMILY_PACK_KEY: FAMILY_PACK_KEY,
    MODAL_ID: MODAL_ID, CODE_PREFIX: CODE_PREFIX, ASPECTS: ASPECTS,
    loadPortfolioState: loadPortfolioState, recordPortfolioEntry: recordPortfolioEntry,
    computeCrossUnitComparison: computeCrossUnitComparison, buildYearComparisonSvg: buildYearComparisonSvg,
    buildCrossUnitPortfolioA4Html: buildCrossUnitPortfolioA4Html, exportPortfolioCsv: exportPortfolioCsv,
    exportPortfolioJson: exportPortfolioJson,
    loadActiveFamilyPack: loadActiveFamilyPack, encodeFamilyShareCode: encodeFamilyShareCode,
    decodeFamilyShareCode: decodeFamilyShareCode, applyFamilyShareOrLegacyCode: applyFamilyShareOrLegacyCode,
    buildFamilyShareSummaryA4Html: buildFamilyShareSummaryA4Html,
    loadRemedialState: loadRemedialState, recordAttemptSignal: recordAttemptSignal,
    getRemedialPlan: getRemedialPlan, buildRemedialQuestionSet: buildRemedialQuestionSet,
    clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasFamilyCode: !!teacherMemory.lastFamilyCode, hasPortfolioCsv: !!teacherMemory.lastPortfolioCsv }; },
    speakGuide: speakGuide, stopTtsSafely: stopTtsSafely,
    openModal: openModal, closeModal: closeModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
