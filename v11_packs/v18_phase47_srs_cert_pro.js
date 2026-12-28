/* === Star Lineage DX Phase 47A: SRS Spaced Repetition, Growth Trends, Inheritance Traits & A4 Certificate === */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = (g.SL = g.SL || {});
  if (SL.V18Phase47SrsCertPro && SL.V18Phase47SrsCertPro._ver >= 1) return;

  var SRS_KEY = "SL_V18_P47_SRS_V1";
  var CERT_KEY = "SL_V18_P47_CERT_V1";
  var MODAL_ID = "v18-p47-srs-cert-modal";
  var INTERVAL_DAYS = [1, 3, 7, 14, 30];
  var DAY_MS = 86400000;

  var INHERITANCE_TRAITS = [
    { id: "tr_g1_seed", gen: 1, name: "はじまりの探究眼", ruby: "はじまりの<ruby>探究眼<rt>たんきゅうがん</rt></ruby>", desc: "復習の星図に最初の単元を刻んだ証", rule: "srsMastered>=1" },
    { id: "tr_g2_bridge", gen: 2, name: "つなぐ対話の灯", ruby: "つなぐ<ruby>対話<rt>たいわ</rt></ruby>の<ruby>灯<rt>ともしび</rt></ruby>", desc: "振り返りや仲間との学び合いをつないだ証", rule: "srlOrCollab>=1" },
    { id: "tr_g3_crown", gen: 3, name: "三代継承の星冠", ruby: "<ruby>三代継承<rt>さんだいけいしょう</rt></ruby>の<ruby>星冠<rt>せいかん</rt></ruby>", desc: "三代の記憶と知恵図鑑を束ねた証", rule: "memorialOrZukan" },
    { id: "tr_master_srs", gen: 2, name: "記憶の星図", ruby: "<ruby>記憶<rt>きおく</rt></ruby>の<ruby>星図<rt>せいず</rt></ruby>", desc: "間隔反復で3単元以上の定着を積み上げた証", rule: "srsMastered>=3" },
    { id: "tr_mikata_all", gen: 3, name: "六観点の羅針盤", ruby: "<ruby>六観点<rt>ろっかんてん</rt></ruby>の<ruby>羅針盤<rt>らしんばん</rt></ruby>", desc: "複数の見方・考え方で問いを解き明かした証", rule: "aspects>=3" },
    { id: "tr_grand_sage", gen: 3, name: "星渡りの語り部", ruby: "<ruby>星渡<rt>ほしわた</rt></ruby>りの<ruby>語<rt>かた</rt></ruby>り<ruby>部<rt>べ</rt></ruby>", desc: "学びの継続・継承・表現のすべてを極めた証", rule: "traits>=4" }
  ];

  function nowMs() { return Date.now(); }
  function nowIso() { return new Date().toISOString(); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function safeGet(k) {
    try { return g.localStorage ? g.localStorage.getItem(k) : null; } catch (_) { return null; }
  }
  function safeSet(k, v) {
    try { if (g.localStorage) { g.localStorage.setItem(k, String(v)); return true; } } catch (e) { void e; }
    return false;
  }
  function safeParse(raw, fallback) {
    if (!raw || typeof raw !== "string") return fallback;
    try { var v = JSON.parse(raw); return v && typeof v === "object" ? v : fallback; } catch (_) { return fallback; }
  }
  function clamp(n, lo, hi) {
    var x = Number(n);
    if (!isFinite(x)) x = lo;
    return Math.max(lo, Math.min(hi, x));
  }

  function defaultSrsState() {
    return { version: 1, updatedAt: nowIso(), items: {} };
  }
  function normalizeSrsItem(it, fallbackId) {
    var o = it && typeof it === "object" ? it : {};
    var id = String(o.unitId || fallbackId || "unit_unknown").slice(0, 80);
    var box = clamp(Math.floor(Number(o.box || 0)), 0, INTERVAL_DAYS.length - 1);
    var attempts = Math.max(0, Math.floor(Number(o.attempts || 0)));
    var correctCount = Math.max(0, Math.floor(Number(o.correctCount || 0)));
    var firstScore = clamp(o.firstScore != null ? o.firstScore : (o.lastScore != null ? o.lastScore : 0), 0, 100);
    var lastScore = clamp(o.lastScore != null ? o.lastScore : firstScore, 0, 100);
    var bestScore = clamp(Math.max(Number(o.bestScore || 0), firstScore, lastScore), 0, 100);
    var firstLevel = clamp(Math.floor(Number(o.firstLevel || 1)), 1, 4);
    var lastLevel = clamp(Math.floor(Number(o.lastLevel || firstLevel)), 1, 4);
    var lastAt = Number(o.lastAt || 0) || nowMs();
    var nextDueAt = Number(o.nextDueAt || 0) || (lastAt + INTERVAL_DAYS[box] * DAY_MS);
    return {
      unitId: id,
      unitName: String(o.unitName || id).slice(0, 80),
      subject: String(o.subject || "総合").slice(0, 24),
      aspect: String(o.aspect || "").slice(0, 32),
      box: box,
      attempts: attempts,
      correctCount: correctCount,
      firstScore: firstScore,
      lastScore: lastScore,
      bestScore: bestScore,
      firstLevel: firstLevel,
      lastLevel: lastLevel,
      lastAt: lastAt,
      nextDueAt: nextDueAt,
      mastered: box >= 2 && bestScore >= 80
    };
  }
  function loadSrsState() {
    var parsed = safeParse(safeGet(SRS_KEY), null);
    if (!parsed || typeof parsed.items !== "object" || Array.isArray(parsed.items)) return defaultSrsState();
    var norm = { version: 1, updatedAt: String(parsed.updatedAt || nowIso()), items: {} };
    Object.keys(parsed.items).forEach(function (k) {
      norm.items[k] = normalizeSrsItem(parsed.items[k], k);
    });
    return norm;
  }
  function saveSrsState(st) {
    var out = { version: 1, updatedAt: nowIso(), items: {} };
    var src = st && st.items && typeof st.items === "object" ? st.items : {};
    Object.keys(src).forEach(function (k) { out.items[k] = normalizeSrsItem(src[k], k); });
    safeSet(SRS_KEY, JSON.stringify(out));
    return out;
  }
  function mergeSrsState(baseObj, incObj) {
    var a = baseObj && baseObj.items ? baseObj : defaultSrsState();
    var b = incObj && incObj.items ? incObj : defaultSrsState();
    var out = { version: 1, updatedAt: nowIso(), items: {} };
    var keys = {};
    Object.keys(a.items || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(b.items || {}).forEach(function (k) { keys[k] = true; });
    Object.keys(keys).forEach(function (k) {
      var ia = a.items && a.items[k] ? normalizeSrsItem(a.items[k], k) : null;
      var ib = b.items && b.items[k] ? normalizeSrsItem(b.items[k], k) : null;
      if (ia && !ib) { out.items[k] = ia; return; }
      if (!ia && ib) { out.items[k] = ib; return; }
      var newer = ib.lastAt >= ia.lastAt ? ib : ia;
      var older = ib.lastAt >= ia.lastAt ? ia : ib;
      var bestBox = Math.max(ia.box, ib.box);
      out.items[k] = normalizeSrsItem({
        unitId: k,
        unitName: newer.unitName || older.unitName,
        subject: newer.subject || older.subject,
        aspect: newer.aspect || older.aspect,
        box: bestBox,
        attempts: Math.max(ia.attempts, ib.attempts),
        correctCount: Math.max(ia.correctCount, ib.correctCount),
        firstScore: Math.min(ia.firstScore, ib.firstScore),
        lastScore: newer.lastScore,
        bestScore: Math.max(ia.bestScore, ib.bestScore),
        firstLevel: Math.min(ia.firstLevel, ib.firstLevel),
        lastLevel: Math.max(ia.lastLevel, ib.lastLevel),
        lastAt: Math.max(ia.lastAt, ib.lastAt),
        nextDueAt: Math.min(ia.nextDueAt, ib.nextDueAt)
      }, k);
    });
    return out;
  }

  function recordSrsAttempt(input) {
    var o = input && typeof input === "object" ? input : {};
    var unitId = String(o.unitId || "").trim();
    if (!unitId) return { ok: false, error: "missing_unitId" };
    var st = loadSrsState();
    var ts = Number(o.timestamp || 0) || nowMs();
    var score = clamp(o.score != null ? o.score : 0, 0, 100);
    var level = clamp(Math.floor(Number(o.level || (score >= 85 ? 4 : score >= 70 ? 3 : score >= 50 ? 2 : 1))), 1, 4);
    var pass = o.passed != null ? !!o.passed : score >= 70;
    var prev = st.items[unitId];
    var nextBox = prev ? (pass ? Math.min(INTERVAL_DAYS.length - 1, prev.box + 1) : 0) : (pass ? 1 : 0);
    var intervalDays = INTERVAL_DAYS[nextBox];
    var item = normalizeSrsItem({
      unitId: unitId,
      unitName: o.unitName || (prev ? prev.unitName : unitId),
      subject: o.subject || (prev ? prev.subject : "総合"),
      aspect: o.aspect || (prev ? prev.aspect : ""),
      box: nextBox,
      attempts: (prev ? prev.attempts : 0) + 1,
      correctCount: (prev ? prev.correctCount : 0) + (pass ? 1 : 0),
      firstScore: prev ? prev.firstScore : score,
      lastScore: score,
      bestScore: prev ? Math.max(prev.bestScore, score) : score,
      firstLevel: prev ? prev.firstLevel : level,
      lastLevel: level,
      lastAt: ts,
      nextDueAt: ts + intervalDays * DAY_MS
    }, unitId);
    st.items[unitId] = item;
    saveSrsState(st);
    return {
      ok: true,
      item: item,
      intervalDays: intervalDays,
      scoreDelta: item.lastScore - item.firstScore,
      levelDelta: item.lastLevel - item.firstLevel
    };
  }

  function getDueReviewQueue(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var refMs = Number(o.nowMs || 0) || nowMs();
    var limit = clamp(o.limit || 10, 1, 50);
    var subjectFilter = o.subject ? String(o.subject) : "";
    var st = loadSrsState();
    var arr = Object.keys(st.items).map(function (k) {
      var it = st.items[k];
      var overdueDays = (refMs - it.nextDueAt) / DAY_MS;
      var isDue = overdueDays >= 0 || it.lastScore < 70;
      var priority = (overdueDays > 0 ? overdueDays * 15 : 0) + (100 - it.lastScore) + (INTERVAL_DAYS.length - it.box) * 8;
      return {
        unitId: it.unitId,
        unitName: it.unitName,
        subject: it.subject,
        aspect: it.aspect,
        box: it.box,
        lastScore: it.lastScore,
        bestScore: it.bestScore,
        scoreDelta: it.lastScore - it.firstScore,
        levelDelta: it.lastLevel - it.firstLevel,
        overdueDays: Math.round(overdueDays * 10) / 10,
        isDue: isDue,
        priority: Math.round(priority * 10) / 10,
        nextDueAt: it.nextDueAt
      };
    }).filter(function (x) {
      if (subjectFilter && x.subject !== subjectFilter) return false;
      return o.includeAll ? true : x.isDue;
    });
    arr.sort(function (a, b) { return b.priority - a.priority; });
    return arr.slice(0, limit);
  }

  function computeGrowthTrends() {
    var st = loadSrsState();
    var items = Object.keys(st.items).map(function (k) { return st.items[k]; });
    var bySubject = {};
    var aspectSet = {};
    var improvedUnits = 0;
    var masteredUnits = 0;
    var deltaSum = 0;
    items.forEach(function (it) {
      var d = it.lastScore - it.firstScore;
      deltaSum += d;
      if (d > 0 || it.lastLevel > it.firstLevel) improvedUnits++;
      if (it.mastered) masteredUnits++;
      if (it.aspect) aspectSet[it.aspect] = (aspectSet[it.aspect] || 0) + 1;
      if (!bySubject[it.subject]) bySubject[it.subject] = { subject: it.subject, count: 0, avgScore: 0, avgDelta: 0, mastered: 0, _scoreSum: 0, _deltaSum: 0 };
      var bs = bySubject[it.subject];
      bs.count++;
      bs._scoreSum += it.lastScore;
      bs._deltaSum += d;
      if (it.mastered) bs.mastered++;
    });
    var subjectTrends = Object.keys(bySubject).map(function (s) {
      var b = bySubject[s];
      return {
        subject: b.subject,
        count: b.count,
        avgScore: Math.round(b._scoreSum / b.count),
        avgDelta: Math.round(b._deltaSum / b.count),
        mastered: b.mastered
      };
    });
    return {
      totalUnits: items.length,
      improvedUnits: improvedUnits,
      masteredUnits: masteredUnits,
      avgScoreDelta: items.length ? Math.round(deltaSum / items.length) : 0,
      aspectCounts: aspectSet,
      distinctAspects: Object.keys(aspectSet).length,
      subjectTrends: subjectTrends
    };
  }

  function stopTtsSafely() {
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.stopUdSpeech === "function") {
        SL.V18Phase45Pro.stopUdSpeech();
      }
    } catch (e) { void e; }
    try {
      if (g.speechSynthesis && typeof g.speechSynthesis.cancel === "function") {
        g.speechSynthesis.cancel();
      }
    } catch (e) { void e; }
  }

  function speakSrsCard(item) {
    stopTtsSafely();
    if (!item || !g.speechSynthesis || typeof g.speechSynthesis.speak !== "function") {
      return { ok: false, spoken: false };
    }
    var rate = 1.0;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.loadUdPrefs === "function") {
        var ud = SL.V18Phase45Pro.loadUdPrefs();
        if (ud && ud.ttsRate) rate = clamp(ud.ttsRate, 0.6, 1.4);
      }
    } catch (e) { void e; }
    var text = String(item.subject || "") + "の単元、" + String(item.unitName || "") + "。前回の得点は" + String(item.lastScore != null ? item.lastScore : 0) + "点です。もう一度ふり返ってみましょう。";
    try {
      var Utter = g.SpeechSynthesisUtterance;
      var u = typeof Utter === "function" ? new Utter(text) : { text: text, lang: "ja-JP", rate: rate };
      u.lang = "ja-JP";
      u.rate = rate;
      g.speechSynthesis.speak(u);
      return { ok: true, spoken: true, rate: rate, text: text };
    } catch (_) {
      return { ok: false, spoken: false };
    }
  }

  // --- 案B: 三代の系譜「知恵の継承」＆A4修了証書／探究成果ポスター ---
  function defaultCertState() {
    return { version: 1, updatedAt: nowIso(), unlockedTraits: [], issuedHistory: [] };
  }
  function loadCertState() {
    var p = safeParse(safeGet(CERT_KEY), null);
    if (!p) return defaultCertState();
    return {
      version: 1,
      updatedAt: String(p.updatedAt || nowIso()),
      unlockedTraits: Array.isArray(p.unlockedTraits) ? p.unlockedTraits.map(String) : [],
      issuedHistory: Array.isArray(p.issuedHistory) ? p.issuedHistory.slice(-20) : []
    };
  }
  function saveCertState(st) {
    var out = {
      version: 1,
      updatedAt: nowIso(),
      unlockedTraits: Array.from(new Set(Array.isArray(st.unlockedTraits) ? st.unlockedTraits.map(String) : [])),
      issuedHistory: Array.isArray(st.issuedHistory) ? st.issuedHistory.slice(-20) : []
    };
    safeSet(CERT_KEY, JSON.stringify(out));
    return out;
  }
  function mergeCertState(a, b) {
    var sa = a && typeof a === "object" ? a : defaultCertState();
    var sb = b && typeof b === "object" ? b : defaultCertState();
    var traitSet = Array.from(new Set([].concat(sa.unlockedTraits || [], sb.unlockedTraits || []).map(String)));
    var histMap = {};
    [].concat(sa.issuedHistory || [], sb.issuedHistory || []).forEach(function (h) {
      if (!h || typeof h !== "object") return;
      var key = String(h.id || (h.issuedAt + "_" + h.mode));
      histMap[key] = h;
    });
    return {
      version: 1,
      updatedAt: nowIso(),
      unlockedTraits: traitSet,
      issuedHistory: Object.keys(histMap).map(function (k) { return histMap[k]; }).slice(-20)
    };
  }

  function evaluateInheritanceTraits(overrideMetrics) {
    var trends = computeGrowthTrends();
    var srlCount = 0;
    var collabCount = 0;
    var memorialCount = 0;
    var zukanCount = 0;
    try {
      if (SL.V18Phase45Pro && SL.V18Phase45Pro.loadSrlState) {
        var srl = SL.V18Phase45Pro.loadSrlState();
        srlCount = ((srl.goals && srl.goals.length) || 0) + ((srl.reflections && srl.reflections.length) || 0);
      }
    } catch (e) { void e; }
    try {
      if (SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro.loadCollabState) {
        var col = SL.V18Phase46SchoolPro.loadCollabState();
        collabCount = (col.cards && col.cards.length) || 0;
      }
    } catch (e) { void e; }
    try {
      if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.loadRpgState) {
        var rpg = SL.V18Phase46RpgUxPro.loadRpgState();
        memorialCount = (rpg.claimedMemorials && rpg.claimedMemorials.length) || 0;
        zukanCount = (rpg.unlockedZukan && rpg.unlockedZukan.length) || 0;
      }
    } catch (e) { void e; }
    var m = Object.assign({
      srsMastered: trends.masteredUnits,
      srsTotal: trends.totalUnits,
      aspects: trends.distinctAspects,
      srlCount: srlCount,
      collabCount: collabCount,
      memorialCount: memorialCount,
      zukanCount: zukanCount
    }, overrideMetrics || {});

    var st = loadCertState();
    var unlocked = new Set(st.unlockedTraits);
    if (m.srsMastered >= 1 || m.srsTotal >= 1) unlocked.add("tr_g1_seed");
    if (m.srlCount >= 1 || m.collabCount >= 1) unlocked.add("tr_g2_bridge");
    if (m.memorialCount >= 2 || m.zukanCount >= 4) unlocked.add("tr_g3_crown");
    if (m.srsMastered >= 3) unlocked.add("tr_master_srs");
    if (m.aspects >= 3) unlocked.add("tr_mikata_all");
    if (unlocked.size >= 4) unlocked.add("tr_grand_sage");

    st.unlockedTraits = Array.from(unlocked);
    saveCertState(st);

    var count = st.unlockedTraits.length;
    var tier = count >= 5 ? "マスター" : count >= 3 ? "ゴールド" : count >= 2 ? "シルバー" : "ブロンズ";
    return {
      tier: tier,
      unlockedIds: st.unlockedTraits,
      unlockedCount: count,
      totalCount: INHERITANCE_TRAITS.length,
      traits: INHERITANCE_TRAITS.map(function (t) {
        return Object.assign({}, t, { unlocked: unlocked.has(t.id) });
      }),
      metrics: m
    };
  }

  function buildGrowthSvg(subjectTrends) {
    var rows = Array.isArray(subjectTrends) && subjectTrends.length ? subjectTrends.slice(0, 6) : [{ subject: "学びの記録", avgScore: 80, avgDelta: 10 }];
    var h = 28 + rows.length * 28;
    var bars = rows.map(function (r, idx) {
      var y = 20 + idx * 28;
      var w = Math.max(8, Math.round(clamp(r.avgScore, 0, 100) * 2.2));
      return '<text x="6" y="' + (y + 13) + '" font-size="11" fill="#1e293b">' + esc(r.subject) + '</text>' +
        '<rect x="92" y="' + y + '" width="220" height="16" rx="4" fill="#e2e8f0" />' +
        '<rect x="92" y="' + y + '" width="' + w + '" height="16" rx="4" fill="#2563eb" />' +
        '<text x="320" y="' + (y + 13) + '" font-size="11" fill="#0f172a">' + esc(r.avgScore) + '点(' + (r.avgDelta >= 0 ? "+" : "") + esc(r.avgDelta) + ')</text>';
    }).join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ' + h + '" width="400" height="' + h + '" role="img" aria-label="教科別成長グラフ">' + bars + '</svg>';
  }

  function buildCompletionCertificateHtml(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var mode = o.mode === "poster" ? "poster" : "certificate";
    var furigana = o.furigana !== false;
    var evalRes = evaluateInheritanceTraits(o.overrideMetrics);
    var trends = computeGrowthTrends();
    var studentName = esc(o.studentName || "星渡りの探究者");
    var classLabel = esc(o.classLabel || "");
    var highlightText = esc(o.highlightText || "問いを立て、見方・考え方をはたらかせて粘り強く学びを続けました。");
    var dateStr = esc(o.dateStr || nowIso().slice(0, 10));
    var titleHtml = mode === "poster"
      ? (furigana ? "<ruby>探究成果<rt>たんきゅうせいか</rt></ruby>ポスター" : "探究成果ポスター")
      : (furigana ? "<ruby>星渡<rt>ほしわた</rt></ruby>りの<ruby>系譜<rt>けいふ</rt></ruby> <ruby>修了証書<rt>しゅうりょうしょうしょ</rt></ruby>" : "星渡りの系譜 修了証書");
    var traitsHtml = evalRes.traits.filter(function (t) { return t.unlocked; }).map(function (t) {
      return '<span class="trait-chip">' + (furigana ? t.ruby : esc(t.name)) + '</span>';
    }).join("") || '<span class="trait-chip">はじまりの一歩</span>';
    var svgGraph = buildGrowthSvg(trends.subjectTrends);

    var st = loadCertState();
    st.issuedHistory.push({ id: "cert_" + nowMs(), mode: mode, tier: evalRes.tier, issuedAt: nowIso() });
    saveCertState(st);

    var closeBody = "</" + "body>";
    var closeHtml = "</" + "html>";
    return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>' + esc(mode === "poster" ? "探究成果ポスター" : "修了証書") + '</title>' +
      '<style>@page{size:A4;margin:12mm;}body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;color:#0f172a;background:#fff;margin:0;padding:16px;}' +
      '.sheet{border:4px double #1d4ed8;border-radius:12px;padding:22px;max-width:740px;margin:0 auto;}' +
      'h1{text-align:center;color:#1e3a8a;font-size:24px;margin:0 0 10px;}' +
      '.meta{display:flex;justify-content:space-between;font-size:13px;color:#334155;margin-bottom:14px;}' +
      '.rank{text-align:center;font-size:16px;font-weight:700;color:#b45309;margin:8px 0 14px;}' +
      '.box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin:12px 0;}' +
      '.trait-chip{display:inline-block;background:#eff6ff;border:1px solid #93c5fd;color:#1e40af;border-radius:999px;padding:4px 10px;margin:3px;font-size:12px;}' +
      '</style></head><body><div class="sheet">' +
      '<h1>' + titleHtml + '</h1>' +
      '<div class="meta"><span>' + classLabel + ' <strong>' + studentName + '</strong> さん</span><span>発行日: ' + dateStr + '</span></div>' +
      '<div class="rank">継承ランク: ' + esc(evalRes.tier) + '（特性 ' + esc(evalRes.unlockedCount) + ' / ' + esc(evalRes.totalCount) + '）</div>' +
      '<div class="box"><strong>' + (furigana ? '<ruby>知恵<rt>ちえ</rt></ruby>の<ruby>継承特性<rt>けいしょうとくせい</rt></ruby>' : '知恵の継承特性') + '</strong><div style="margin-top:6px;">' + traitsHtml + '</div></div>' +
      '<div class="box"><strong>' + (furigana ? '<ruby>学<rt>まな</rt></ruby>びの<ruby>成長<rt>せいちょう</rt></ruby>グラフ' : '学びの成長グラフ') + '</strong><div style="margin-top:8px;">' + svgGraph + '</div></div>' +
      '<div class="box"><strong>' + (furigana ? '<ruby>振<rt>ふ</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>りと<ruby>成果<rt>せいか</rt></ruby>' : '振り返りと成果') + '</strong><p style="margin:6px 0 0;">' + highlightText + '</p></div>' +
      '</div>' + closeBody + closeHtml;
  }

  // --- UI モーダル（排他・安全Escape・TTS停止） ---
  function closeOtherModals() {
    var ids = ["v18-p46-launcher-modal", "v18-p46-rpg-modal", "v18-p46-school-modal", "v18-p47-cfg-repair-modal", MODAL_ID];
    ids.forEach(function (id) {
      if (typeof document === "undefined" || !document.getElementById) return;
      var el = document.getElementById(id);
      if (el) {
        if (el.parentNode) el.parentNode.removeChild(el);
        else if (el.remove) el.remove();
      }
    });
  }

  function closeSrsCertModal() {
    stopTtsSafely();
    if (typeof document === "undefined" || !document.getElementById) return false;
    var el = document.getElementById(MODAL_ID);
    if (!el) return false;
    if (el.parentNode) el.parentNode.removeChild(el);
    else if (el.remove) el.remove();
    return true;
  }

  function openSrsCertModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return null;
    closeOtherModals();
    var tab = initialTab || "srs";
    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.style.cssText = "position:fixed;inset:0;z-index:100060;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:12px;";
    var queue = getDueReviewQueue({ limit: 8 });
    var trends = computeGrowthTrends();
    var inh = evaluateInheritanceTraits();
    var mkTxt = function (t) {
      if (typeof document.createTextNode === "function") return document.createTextNode(String(t));
      var sp = document.createElement("span"); sp.textContent = String(t); return sp;
    };
    var panel = document.createElement("div");
    panel.style.cssText = "background:#fff;color:#0f172a;width:min(760px,96vw);max-height:88vh;overflow:auto;border-radius:14px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);";
    var head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;";
    var titleEl = document.createElement("strong");
    titleEl.style.cssText = "font-size:16px;";
    titleEl.textContent = "星渡りの復習星図（SRS）＆知恵の継承・A4証書";
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("data-p47-close", "1");
    closeBtn.style.cssText = "padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;";
    closeBtn.textContent = "閉じる";
    head.appendChild(titleEl);
    head.appendChild(closeBtn);
    var bodyBox = document.createElement("div");
    bodyBox.style.cssText = "margin-top:10px;font-size:13px;";
    var p = document.createElement("p");
    p.appendChild(mkTxt("要復習キュー: "));
    var s1 = document.createElement("strong"); s1.textContent = queue.length + "件"; p.appendChild(s1);
    p.appendChild(mkTxt(" ／ 記録単元: "));
    var s2 = document.createElement("strong"); s2.textContent = trends.totalUnits + "単元"; p.appendChild(s2);
    p.appendChild(mkTxt("（定着 " + trends.masteredUnits + "） ／ 継承ランク: "));
    var s3 = document.createElement("strong"); s3.textContent = String(inh.tier || ""); p.appendChild(s3);
    p.appendChild(mkTxt("（表示タブ: " + String(tab || "") + "）"));
    var btnRow = document.createElement("div");
    btnRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;";
    var certBtn = document.createElement("button");
    certBtn.type = "button";
    certBtn.setAttribute("data-p47-print", "certificate");
    certBtn.style.cssText = "padding:8px 12px;border-radius:8px;border:none;background:#1d4ed8;color:#fff;cursor:pointer;";
    certBtn.textContent = "A4修了証書を印刷";
    var posterBtn = document.createElement("button");
    posterBtn.type = "button";
    posterBtn.setAttribute("data-p47-print", "poster");
    posterBtn.style.cssText = "padding:8px 12px;border-radius:8px;border:none;background:#0f766e;color:#fff;cursor:pointer;";
    posterBtn.textContent = "探究成果ポスターを印刷";
    btnRow.appendChild(certBtn);
    btnRow.appendChild(posterBtn);
    bodyBox.appendChild(p);
    bodyBox.appendChild(btnRow);
    panel.appendChild(head);
    panel.appendChild(bodyBox);
    wrap.appendChild(panel);
    wrap.addEventListener && wrap.addEventListener("click", function (ev) {
      var t = ev && ev.target;
      if (!t) return;
      if (t === wrap || (t.getAttribute && t.getAttribute("data-p47-close"))) { closeSrsCertModal(); return; }
      var pMode = t.getAttribute && t.getAttribute("data-p47-print");
      if (pMode && g && g.SL && g.SL.V24SecurityDefense && typeof g.SL.V24SecurityDefense.openSafePrintWindow === "function") {
        var html = buildCompletionCertificateHtml({ mode: pMode, furigana: true });
        g.SL.V24SecurityDefense.openSafePrintWindow(html, { hostWin: g }); // Phase 156
      }
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  function installSaveTransferHooks() {
    var st = SL.V18SaveTransfer;
    if (!st) return;
    function wrap(fnName) {
      var orig = st[fnName];
      if (typeof orig !== "function" || orig.__p47aWrapped) return;
      var wrapped = function (data, optsOrMode) {
        var overwrite = typeof optsOrMode === "string" ? optsOrMode === "overwrite" : !!(optsOrMode && optsOrMode.overwrite);
        var prevSrs = safeGet(SRS_KEY), prevCert = safeGet(CERT_KEY);
        var incLs = data && data.localStorage ? data.localStorage : null;
        var incSrs = incLs ? incLs[SRS_KEY] : null;
        var incCert = incLs ? incLs[CERT_KEY] : null;
        var res = orig.apply(this, arguments);
        function finish() {
          if (!overwrite && prevSrs && incSrs) safeSet(SRS_KEY, JSON.stringify(mergeSrsState(safeParse(prevSrs, null), safeParse(incSrs, null))));
          if (!overwrite && prevCert && incCert) safeSet(CERT_KEY, JSON.stringify(mergeCertState(safeParse(prevCert, null), safeParse(incCert, null))));
        }
        if (res && typeof res.then === "function") return res.then(function (v) { finish(); return v; });
        finish();
        return res;
      };
      wrapped.__p47aWrapped = true;
      st[fnName] = wrapped;
    }
    wrap("importAllData");
    wrap("applyImport");
  }

  function handleKeyDown(ev) {
    if (!ev || ev.key !== "Escape") return;
    var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    closeSrsCertModal();
  }

  function init() {
    installSaveTransferHooks();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
    }
  }

  SL.V18Phase47SrsCertPro = {
    _ver: 1,
    SRS_KEY: SRS_KEY,
    CERT_KEY: CERT_KEY,
    MODAL_ID: MODAL_ID,
    INTERVAL_DAYS: INTERVAL_DAYS,
    INHERITANCE_TRAITS: INHERITANCE_TRAITS,
    esc: esc,
    loadSrsState: loadSrsState,
    saveSrsState: saveSrsState,
    mergeSrsState: mergeSrsState,
    recordSrsAttempt: recordSrsAttempt,
    getDueReviewQueue: getDueReviewQueue,
    computeGrowthTrends: computeGrowthTrends,
    speakSrsCard: speakSrsCard,
    stopTtsSafely: stopTtsSafely,
    loadCertState: loadCertState,
    saveCertState: saveCertState,
    mergeCertState: mergeCertState,
    evaluateInheritanceTraits: evaluateInheritanceTraits,
    buildCompletionCertificateHtml: buildCompletionCertificateHtml,
    openSrsCertModal: openSrsCertModal,
    closeSrsCertModal: closeSrsCertModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
