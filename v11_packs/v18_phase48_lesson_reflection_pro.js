/* === Star Lineage DX Phase 48A: Focused SRS Route, 3-Min Lesson Reflection, A4 Portfolio & 3-Gen Resonance === */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var SL = W.SL || (W.SL = {});
  if (SL.V18Phase48LessonReflectPro && SL.V18Phase48LessonReflectPro._ver >= 1) return;

  var REFLECT_KEY = "SL_v18_phase48_reflections_v1";
  var RESONANCE_KEY = "SL_v18_phase48_resonance_v1";
  var MODAL_ID = "v18-p48-lesson-reflect-modal";

  var ASPECT_DEFS = [
    { id: "compare", label: "比較・分類", ruby: "<ruby>比較<rt>ひかく</rt></ruby>・<ruby>分類<rt>ぶんるい</rt></ruby>", guide: "にているところと、ちがうところをくらべた" },
    { id: "cause", label: "因果・根拠", ruby: "<ruby>因果<rt>いんが</rt></ruby>・<ruby>根拠<rt>こんきょ</rt></ruby>", guide: "なぜそうなるのか、理由やしょうこをたしかめた" },
    { id: "model", label: "モデル・構造", ruby: "モデル・<ruby>構造<rt>こうぞう</rt></ruby>", guide: "図や式、ことばのまとまりでしくみをとらえた" },
    { id: "change", label: "変化・推移", ruby: "<ruby>変化<rt>へんか</rt></ruby>・<ruby>推移<rt>すいい</rt></ruby>", guide: "時間やじょうけんでどう変わるかを見つけた" },
    { id: "relation", label: "関連・統合", ruby: "<ruby>関連<rt>かんれん</rt></ruby>・<ruby>統合<rt>とうごう</rt></ruby>", guide: "前の学習やほかの考え方とつなげて考えた" },
    { id: "value", label: "多面・価値", ruby: "<ruby>多面<rt>ためん</rt></ruby>・<ruby>価値<rt>かち</rt></ruby>", guide: "いろいろな立場やよさ・生かし方を考えた" }
  ];

  var RESONANCE_TRAITS = [
    { id: "res_compare", aspect: "compare", gen: 1, name: "見比べの双星", bonusPt: 15, desc: "ちがいと共通点を見ぬく初代の知恵が共鳴" },
    { id: "res_cause", aspect: "cause", gen: 1, name: "根拠の灯火", bonusPt: 18, desc: "筋道をたどる探究心が弱点突破を後押し" },
    { id: "res_model", aspect: "model", gen: 2, name: "構造の羅針盤", bonusPt: 20, desc: "図や式で整理する二代目の技が冴えわたる" },
    { id: "res_change", aspect: "change", gen: 2, name: "推移の星図", bonusPt: 16, desc: "変化の法則をつかむ視点が連続復習を強化" },
    { id: "res_relation", aspect: "relation", gen: 3, name: "知恵つなぎの絆", bonusPt: 22, desc: "単元どうしを結ぶ三代目の総合力が発動" },
    { id: "res_value", aspect: "value", gen: 3, name: "多面の星冠", bonusPt: 24, desc: "多角的な問い直しがブレイク火力を高める" }
  ];

  var WISDOM_MEMOS = [
    { id: "wm_first", title: "はじめの3分記録", reqReflections: 1, reqAspects: 1, note: "短い言葉でも『なぜ』を書くと記憶が定着しやすい。" },
    { id: "wm_pair", title: "ふたつの見方", reqReflections: 2, reqAspects: 2, note: "別の見方で確かめると、つまずきの原因が見えてくる。" },
    { id: "wm_link", title: "単元をつなぐ橋", reqReflections: 3, reqAspects: 3, note: "前に学んだ単元と比べることで新しい規則が見つかる。" },
    { id: "wm_cycle", title: "復習と振り返りの輪", reqReflections: 4, reqAspects: 4, note: "間隔反復の直後に次の一手を決めると成長が加速する。" },
    { id: "wm_deep", title: "多面探究の星図", reqReflections: 5, reqAspects: 5, note: "図・式・言葉を行き来すると説明の説得力が増す。" },
    { id: "wm_master", title: "三代知恵の継承者", reqReflections: 6, reqAspects: 6, note: "6つの見方・考え方を使い分け、自分の学びを舵取りできる。" }
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function scrubPii(text) {
    return String(text == null ? "" : text)
      .replace(/[0-9０-９]{2,4}[-‐ー][0-9０-９]{2,4}[-‐ー][0-9０-９]{3,4}/g, "[連絡先削除]")
      .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[メール削除]")
      .replace(/[1-6１-６]年[1-9１-９]組[^\s、。,]*/g, "[所属削除]")
      .replace(/(?:出席番号|番号)\s*[0-9０-９]+/g, "[番号削除]")
      .trim();
  }

  function clamp(n, min, max) {
    var v = Number(n);
    if (!isFinite(v)) return min;
    return Math.max(min, Math.min(max, v));
  }

  function nowIso() { return new Date().toISOString(); }

  function aspectMeta(id) {
    for (var i = 0; i < ASPECT_DEFS.length; i++) {
      if (ASPECT_DEFS[i].id === id) return ASPECT_DEFS[i];
    }
    return ASPECT_DEFS[1];
  }

  function safeGet(key, fallback) {
    try {
      var raw = W.localStorage && W.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (_) { return fallback; }
  }

  function safeSet(key, val) {
    try {
      if (W.localStorage) W.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) { return false; }
  }

  function defaultReflectState() {
    return { version: 1, entries: [], aspectCounts: {}, lastUpdatedAt: "" };
  }

  function normalizeEntry(e) {
    var obj = e && typeof e === "object" ? e : {};
    var validIds = {};
    for (var i = 0; i < ASPECT_DEFS.length; i++) validIds[ASPECT_DEFS[i].id] = true;
    var rawAspects = Array.isArray(obj.aspects) ? obj.aspects : (obj.aspect ? [obj.aspect] : ["cause"]);
    var aspects = [];
    for (var j = 0; j < rawAspects.length; j++) {
      var aid = String(rawAspects[j] || "");
      if (validIds[aid] && aspects.indexOf(aid) < 0) aspects.push(aid);
    }
    if (!aspects.length) aspects.push("cause");
    return {
      id: String(obj.id || ("rf_" + Date.now() + "_" + Math.floor(Math.random() * 10000))),
      unitId: String(obj.unitId || "general").slice(0, 64),
      unitName: scrubPii(String(obj.unitName || "学習単元")).slice(0, 80),
      subject: scrubPii(String(obj.subject || "総合")).slice(0, 32),
      aspects: aspects,
      learned: scrubPii(String(obj.learned || "")).slice(0, 240),
      nextStep: scrubPii(String(obj.nextStep || "")).slice(0, 200),
      confidence: clamp(obj.confidence != null ? obj.confidence : 3, 1, 5),
      createdAt: String(obj.createdAt || nowIso())
    };
  }

  function recountAspects(entries) {
    var counts = {};
    for (var i = 0; i < ASPECT_DEFS.length; i++) counts[ASPECT_DEFS[i].id] = 0;
    for (var j = 0; j < entries.length; j++) {
      var as = entries[j].aspects || [];
      for (var k = 0; k < as.length; k++) {
        if (counts[as[k]] != null) counts[as[k]]++;
      }
    }
    return counts;
  }

  function loadReflectState() {
    var st = safeGet(REFLECT_KEY, defaultReflectState());
    var list = Array.isArray(st.entries) ? st.entries.map(normalizeEntry) : [];
    return {
      version: 1,
      entries: list.slice(-120),
      aspectCounts: recountAspects(list),
      lastUpdatedAt: String(st.lastUpdatedAt || "")
    };
  }

  function saveReflectState(st) {
    var entries = Array.isArray(st && st.entries) ? st.entries.map(normalizeEntry).slice(-120) : [];
    var out = {
      version: 1,
      entries: entries,
      aspectCounts: recountAspects(entries),
      lastUpdatedAt: nowIso()
    };
    safeSet(REFLECT_KEY, out);
    return out;
  }

  function mergeReflectState(baseSt, incSt) {
    var a = baseSt && Array.isArray(baseSt.entries) ? baseSt.entries : [];
    var b = incSt && Array.isArray(incSt.entries) ? incSt.entries : [];
    var byId = {}, merged = [], all = a.concat(b);
    for (var i = 0; i < all.length; i++) {
      var n = normalizeEntry(all[i]);
      if (!byId[n.id]) { byId[n.id] = n; merged.push(n); }
      else if (n.createdAt > byId[n.id].createdAt) { byId[n.id] = n; }
    }
    merged.sort(function (x, y) { return x.createdAt < y.createdAt ? -1 : (x.createdAt > y.createdAt ? 1 : 0); });
    var sliced = merged.slice(-120);
    return { version: 1, entries: sliced, aspectCounts: recountAspects(sliced), lastUpdatedAt: nowIso() };
  }

  function defaultResonanceState() {
    return { version: 1, unlockedMemos: [], unlockedTitles: [], totalResonancePts: 0, lastTier: "未共鳴", history: [] };
  }

  function loadResonanceState() {
    var st = safeGet(RESONANCE_KEY, defaultResonanceState());
    return {
      version: 1,
      unlockedMemos: Array.isArray(st.unlockedMemos) ? st.unlockedMemos.slice() : [],
      unlockedTitles: Array.isArray(st.unlockedTitles) ? st.unlockedTitles.slice() : [],
      totalResonancePts: Number(st.totalResonancePts) || 0,
      lastTier: String(st.lastTier || "未共鳴"),
      history: Array.isArray(st.history) ? st.history.slice(-40) : []
    };
  }

  function saveResonanceState(st) {
    var out = {
      version: 1,
      unlockedMemos: Array.isArray(st.unlockedMemos) ? st.unlockedMemos.slice() : [],
      unlockedTitles: Array.isArray(st.unlockedTitles) ? st.unlockedTitles.slice() : [],
      totalResonancePts: Number(st.totalResonancePts) || 0,
      lastTier: String(st.lastTier || "未共鳴"),
      history: Array.isArray(st.history) ? st.history.slice(-40) : []
    };
    safeSet(RESONANCE_KEY, out);
    return out;
  }

  function uniqMerge(a, b) {
    var seen = {}, res = [], arr = (a || []).concat(b || []);
    for (var i = 0; i < arr.length; i++) {
      var v = String(arr[i] || "");
      if (v && !seen[v]) { seen[v] = true; res.push(v); }
    }
    return res;
  }

  function mergeResonanceState(baseSt, incSt) {
    var a = baseSt || defaultResonanceState();
    var b = incSt || defaultResonanceState();
    return {
      version: 1,
      unlockedMemos: uniqMerge(a.unlockedMemos, b.unlockedMemos),
      unlockedTitles: uniqMerge(a.unlockedTitles, b.unlockedTitles),
      totalResonancePts: Math.max(Number(a.totalResonancePts) || 0, Number(b.totalResonancePts) || 0),
      lastTier: (b.lastTier && b.lastTier !== "未共鳴") ? b.lastTier : (a.lastTier || "未共鳴"),
      history: (a.history || []).concat(b.history || []).slice(-40)
    };
  }

  function buildFocusedSrsRoute(opts) {
    var o = opts || {};
    var limit = clamp(o.limit != null ? o.limit : 5, 1, 10);
    var refSt = loadReflectState();
    var queue = [];
    try {
      if (SL.V18Phase47SrsCertPro && typeof SL.V18Phase47SrsCertPro.getDueReviewQueue === "function") {
        queue = SL.V18Phase47SrsCertPro.getDueReviewQueue({ limit: 20 }) || [];
      }
    } catch (_) { void _; }
    var aspectPenalty = {};
    for (var i = 0; i < ASPECT_DEFS.length; i++) {
      var aid = ASPECT_DEFS[i].id;
      aspectPenalty[aid] = Math.max(0, 5 - (refSt.aspectCounts[aid] || 0)) * 4;
    }
    var ranked = queue.map(function (item) {
      var aid = item.aspect || "cause";
      var scoreGap = Math.max(0, 100 - (Number(item.lastScore) || 0));
      var priority = scoreGap + (aspectPenalty[aid] || 0) + (item.box <= 1 ? 20 : 0);
      var meta = aspectMeta(aid);
      return {
        unitId: item.unitId, unitName: item.unitName || item.unitId, subject: item.subject || "総合",
        aspect: aid, aspectLabel: meta.label, guidePrompt: meta.guide,
        lastScore: Number(item.lastScore) || 0, box: Number(item.box) || 1, priority: priority
      };
    });
    ranked.sort(function (a, b) { return b.priority - a.priority; });
    var selected = ranked.slice(0, limit);
    var weakAspect = selected.length ? selected[0].aspect : ASPECT_DEFS[0].id;
    if (!selected.length) {
      var minCnt = Infinity;
      for (var k = 0; k < ASPECT_DEFS.length; k++) {
        var c = refSt.aspectCounts[ASPECT_DEFS[k].id] || 0;
        if (c < minCnt) { minCnt = c; weakAspect = ASPECT_DEFS[k].id; }
      }
    }
    return {
      ok: true, weakAspect: weakAspect, weakAspectLabel: aspectMeta(weakAspect).label,
      guidePrompt: aspectMeta(weakAspect).guide, items: selected, totalCandidates: ranked.length
    };
  }

  function speakRoutePrompt(item) {
    var rate = 1.0;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.loadUdPrefs === "function") {
        var ud = SL.V18Phase45Pro.loadUdPrefs();
        if (ud && ud.ttsRate) rate = clamp(ud.ttsRate, 0.6, 1.4);
      }
    } catch (_) { void _; }
    var text = item
      ? ("重点復習：" + (item.unitName || "") + "。見方・考え方は" + (item.aspectLabel || "") + "。" + (item.guidePrompt || ""))
      : "今日の重点復習ルートを確認しましょう。";
    var spoken = false;
    try {
      if (W.speechSynthesis && typeof W.speechSynthesis.speak === "function") {
        if (typeof W.speechSynthesis.cancel === "function") W.speechSynthesis.cancel();
        var utt = typeof W.SpeechSynthesisUtterance === "function"
          ? new W.SpeechSynthesisUtterance(text)
          : { text: text, lang: "ja-JP", rate: rate };
        utt.lang = "ja-JP"; utt.rate = rate;
        W.speechSynthesis.speak(utt);
        spoken = true;
      }
    } catch (_) { void _; }
    return { ok: true, spoken: spoken, rate: rate, text: text };
  }

  function stopTtsSafely() {
    try {
      if (W.speechSynthesis && typeof W.speechSynthesis.cancel === "function") {
        W.speechSynthesis.cancel();
        return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function recordLessonReflection(input) {
    var st = loadReflectState();
    var entry = normalizeEntry(input);
    st.entries.push(entry);
    var saved = saveReflectState(st);
    var srlSynced = false;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.saveSrlReflection === "function") {
        SL.V18Phase45Pro.saveSrlReflection({
          unitId: entry.unitId, unitName: entry.unitName, aspect: entry.aspects[0],
          note: entry.learned, nextAction: entry.nextStep
        });
        srlSynced = true;
      }
    } catch (_) { void _; }
    var memoRes = evaluateWisdomMemos();
    return {
      ok: true, entry: entry, totalCount: saved.entries.length,
      aspectCounts: saved.aspectCounts, srlSynced: srlSynced, unlockedMemoCount: memoRes.unlockedCount
    };
  }

  function buildUnitReflectionA4Html(opts) {
    var o = opts || {};
    var furigana = !!o.furigana;
    var studentName = scrubPii(String(o.studentName || "星渡りの探究者"));
    var st = loadReflectState();
    var route = buildFocusedSrsRoute({ limit: 3 });
    var maxCnt = 1;
    for (var i = 0; i < ASPECT_DEFS.length; i++) {
      var c = st.aspectCounts[ASPECT_DEFS[i].id] || 0;
      if (c > maxCnt) maxCnt = c;
    }
    var bars = "";
    for (var j = 0; j < ASPECT_DEFS.length; j++) {
      var def = ASPECT_DEFS[j];
      var cnt = st.aspectCounts[def.id] || 0;
      var w = Math.round((cnt / maxCnt) * 180);
      var y = 18 + j * 24;
      bars += '<text x="4" y="' + (y + 12) + '" font-size="11" fill="#1e293b">' + esc(def.label) + '</text>';
      bars += '<rect x="96" y="' + y + '" width="' + Math.max(4, w) + '" height="14" rx="4" fill="#2563eb" />';
      bars += '<text x="' + (102 + Math.max(4, w)) + '" y="' + (y + 11) + '" font-size="11" fill="#334155">' + cnt + '</text>';
    }
    var svg = '<svg viewBox="0 0 320 170" width="320" height="170" role="img" aria-label="6観点バランスグラフ">' + bars + '</svg>';
    var rows = st.entries.slice(-5).reverse().map(function (en) {
      var labels = en.aspects.map(function (id) { return esc(aspectMeta(id).label); }).join(" / ");
      return '<tr><td>' + esc(en.unitName) + '</td><td>' + labels + '</td><td>' + esc(en.learned) + '</td><td>' + esc(en.nextStep) + '</td></tr>';
    }).join("");
    if (!rows) rows = '<tr><td colspan="4">まだ振り返り記録がありません</td></tr>';
    var heading = furigana
      ? '<ruby>単元<rt>たんげん</rt></ruby><ruby>振<rt>ふ</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>りポートフォリオ（A4）'
      : '単元振り返りポートフォリオ（A4）';
    return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>単元振り返りポートフォリオ</title>' +
      '<style>@page{size:A4 portrait;margin:14mm;}body{font-family:sans-serif;color:#0f172a;line-height:1.5;}' +
      'table{width:100%;border-collapse:collapse;font-size:12px;margin-top:10px;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}th{background:#f1f5f9;}</style></head><body>' +
      '<h1>' + heading + '</h1>' +
      '<p><strong>探究者：</strong>' + esc(studentName) + ' ／ <strong>記録数：</strong>' + st.entries.length + '件 ／ <strong>重点観点：</strong>' + esc(route.weakAspectLabel) + '</p>' +
      '<div>' + svg + '</div>' +
      '<table><thead><tr><th>単元</th><th>使った見方・考え方</th><th>わかったこと</th><th>次に試すこと</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<' + '/bo' + 'dy><' + '/ht' + 'ml>';
  }

  function evaluateInheritanceResonance(ctx) {
    var c = ctx || {};
    var refSt = loadReflectState();
    var used = Array.isArray(c.aspectsUsed) ? c.aspectsUsed.slice() : [];
    for (var i = 0; i < ASPECT_DEFS.length; i++) {
      var id = ASPECT_DEFS[i].id;
      if ((refSt.aspectCounts[id] || 0) > 0 && used.indexOf(id) < 0) used.push(id);
    }
    var srsStreak = clamp(c.srsStreak != null ? c.srsStreak : 0, 0, 99);
    var bossBreaks = clamp(c.bossBreakCount != null ? c.bossBreakCount : 0, 0, 99);
    var activeTraits = [], bonusPoints = 0;
    for (var j = 0; j < RESONANCE_TRAITS.length; j++) {
      var tr = RESONANCE_TRAITS[j];
      if (used.indexOf(tr.aspect) >= 0) { activeTraits.push(tr); bonusPoints += tr.bonusPt; }
    }
    bonusPoints += srsStreak * 5 + bossBreaks * 10;
    var tier = "共鳴I";
    if (activeTraits.length >= 5 && bonusPoints >= 110) tier = "三代極共鳴";
    else if (activeTraits.length >= 3 || bonusPoints >= 70) tier = "共鳴III";
    else if (activeTraits.length >= 2 || bonusPoints >= 35) tier = "共鳴II";
    else if (activeTraits.length === 0) tier = "未共鳴";
    var resSt = loadResonanceState();
    resSt.totalResonancePts = Math.max(resSt.totalResonancePts, bonusPoints);
    resSt.lastTier = tier;
    resSt.history.push({ at: nowIso(), tier: tier, pts: bonusPoints, count: activeTraits.length });
    saveResonanceState(resSt);
    return {
      ok: true, activeCount: activeTraits.length, activeTraits: activeTraits,
      bonusPoints: bonusPoints, tier: tier,
      breakBoostPct: Math.min(45, activeTraits.length * 6 + Math.min(9, srsStreak * 2))
    };
  }

  function evaluateWisdomMemos() {
    var refSt = loadReflectState();
    var resSt = loadResonanceState();
    var totalRef = refSt.entries.length, usedAspectKinds = 0;
    for (var i = 0; i < ASPECT_DEFS.length; i++) {
      if ((refSt.aspectCounts[ASPECT_DEFS[i].id] || 0) > 0) usedAspectKinds++;
    }
    var memos = [], titles = [];
    for (var j = 0; j < WISDOM_MEMOS.length; j++) {
      var m = WISDOM_MEMOS[j];
      if (totalRef >= m.reqReflections && usedAspectKinds >= m.reqAspects) { memos.push(m.id); titles.push(m.title); }
    }
    resSt.unlockedMemos = uniqMerge(resSt.unlockedMemos, memos);
    resSt.unlockedTitles = uniqMerge(resSt.unlockedTitles, titles);
    saveResonanceState(resSt);
    return { ok: true, unlockedCount: resSt.unlockedMemos.length, unlockedMemos: resSt.unlockedMemos, unlockedTitles: resSt.unlockedTitles, catalog: WISDOM_MEMOS };
  }

  function closeOtherModals() {
    try { if (SL.V18Phase48ClassOpsPro && SL.V18Phase48ClassOpsPro.closeClassOpsModal) SL.V18Phase48ClassOpsPro.closeClassOpsModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SrsCertPro && SL.V18Phase47SrsCertPro.closeSrsCertModal) SL.V18Phase47SrsCertPro.closeSrsCertModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SchoolRepairPro && SL.V18Phase47SchoolRepairPro.closeHubModal) SL.V18Phase47SchoolRepairPro.closeHubModal(); } catch (_) { void _; }
    try { if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.closeAllPhase46Modals) SL.V18Phase46RpgUxPro.closeAllPhase46Modals(); } catch (_) { void _; }
  }

  function closeLessonReflectModal() {
    stopTtsSafely();
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return true; }
    return false;
  }

  function openLessonReflectModal(tab) {
    if (typeof document === "undefined" || !document.body) return false;
    closeOtherModals();
    closeLessonReflectModal();
    var route = buildFocusedSrsRoute({ limit: 5 });
    var res = evaluateInheritanceResonance({});
    var memos = evaluateWisdomMemos();
    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "授業振り返り・重点復習ハブ");
    wrap.style.cssText = "position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:12px;";
    var card = document.createElement("div");
    card.style.cssText = "background:#fff;color:#0f172a;border-radius:14px;max-width:640px;width:100%;max-height:88vh;overflow:auto;padding:16px;";
    var hd = document.createElement("div");
    hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    var ttl = document.createElement("b");
    ttl.textContent = "🌟 重点復習ルート＆3分振り返り（" + String(tab || "route") + "）";
    var clBtn = document.createElement("button");
    clBtn.type = "button";
    clBtn.id = "v18-p48a-close";
    clBtn.textContent = "✕ 閉じる";
    hd.appendChild(ttl);
    hd.appendChild(clBtn);
    card.appendChild(hd);
    var meta = document.createElement("p");
    meta.style.cssText = "font-size:13px;margin:8px 0;";
    meta.appendChild(document.createTextNode("重点観点: "));
    var bAsp = document.createElement("b");
    bAsp.textContent = String(route.weakAspectLabel || "");
    meta.appendChild(bAsp);
    meta.appendChild(document.createTextNode(" ／ 共鳴: "));
    var bTier = document.createElement("b");
    bTier.textContent = String(res.tier || "");
    meta.appendChild(bTier);
    meta.appendChild(document.createTextNode("（+" + res.breakBoostPct + "%） ／ 知恵メモ: " + memos.unlockedCount + "/" + WISDOM_MEMOS.length));
    card.appendChild(meta);
    var gBox = document.createElement("div");
    gBox.style.cssText = "font-size:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px;";
    var gLbl = document.createElement("b");
    gLbl.textContent = "ガイド：";
    gBox.appendChild(gLbl);
    gBox.appendChild(document.createTextNode(String(route.guidePrompt || "") + "（候補 " + route.items.length + "件）"));
    card.appendChild(gBox);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    var closeBtn = document.getElementById("v18-p48a-close");
    if (closeBtn && typeof closeBtn.addEventListener === "function") closeBtn.addEventListener("click", closeLessonReflectModal);
    return true;
  }

  function installSaveTransferHooks() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importAllData !== "function") return false;
    if (SL.V18SaveTransfer._p48aHooked) return true;
    var orig = SL.V18SaveTransfer.importAllData;
    SL.V18SaveTransfer.importAllData = function (payload, opts) {
      var prevRef = loadReflectState(), prevRes = loadResonanceState();
      var ret = orig.apply(this, arguments);
      if (!(opts && opts.overwrite) && payload && payload.localStorage) {
        if (typeof payload.localStorage[REFLECT_KEY] === "string") {
          try { saveReflectState(mergeReflectState(prevRef, JSON.parse(payload.localStorage[REFLECT_KEY]))); } catch (_) { void _; }
        }
        if (typeof payload.localStorage[RESONANCE_KEY] === "string") {
          try { saveResonanceState(mergeResonanceState(prevRes, JSON.parse(payload.localStorage[RESONANCE_KEY]))); } catch (_) { void _; }
        }
      }
      return ret;
    };
    SL.V18SaveTransfer._p48aHooked = true;
    return true;
  }

  function handleKeyDown(ev) {
    if (!ev || ev.key !== "Escape") return;
    var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    closeLessonReflectModal();
  }

  function init() {
    installSaveTransferHooks();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
      document.addEventListener("visibilitychange", function () { if (document.hidden) stopTtsSafely(); });
    }
  }

  SL.V18Phase48LessonReflectPro = {
    _ver: 1, REFLECT_KEY: REFLECT_KEY, RESONANCE_KEY: RESONANCE_KEY, MODAL_ID: MODAL_ID,
    ASPECT_DEFS: ASPECT_DEFS, RESONANCE_TRAITS: RESONANCE_TRAITS, WISDOM_MEMOS: WISDOM_MEMOS,
    esc: esc, scrubPii: scrubPii,
    loadReflectState: loadReflectState, saveReflectState: saveReflectState, mergeReflectState: mergeReflectState,
    loadResonanceState: loadResonanceState, saveResonanceState: saveResonanceState, mergeResonanceState: mergeResonanceState,
    buildFocusedSrsRoute: buildFocusedSrsRoute, speakRoutePrompt: speakRoutePrompt, stopTtsSafely: stopTtsSafely,
    recordLessonReflection: recordLessonReflection, buildUnitReflectionA4Html: buildUnitReflectionA4Html,
    evaluateInheritanceResonance: evaluateInheritanceResonance, evaluateWisdomMemos: evaluateWisdomMemos,
    openLessonReflectModal: openLessonReflectModal, closeLessonReflectModal: closeLessonReflectModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
