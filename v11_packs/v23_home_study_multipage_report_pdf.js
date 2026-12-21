(function () {
  "use strict";
  var G = typeof window !== "undefined" ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  if (SL.V23HomeStudyMultiPageReportPdf && SL.V23HomeStudyMultiPageReportPdf._ver >= 2) return;

  var DOMAIN_META = [
    { key: "d1", full: "① めあて・課題えらび", color: "#2563eb" },
    { key: "d2", full: "② 学び方・ノートの工夫", color: "#0d9488" },
    { key: "d3", full: "③ 自分の言葉で説明・理解", color: "#4f46e5" },
    { key: "d4", full: "④ 授業・仲間・生活とつなぐ", color: "#7c3aed" },
    { key: "d5", full: "⑤ ふり返り・次の一手", color: "#d97706" }
  ];

  var state = {
    lastBundle: null,
    isGeneratingPdf: false,
    inMultiEval: false,
    tickBusy: false,
    blobUrls: []
  };

  function dataUrlToBlobUrl(entry) {
    if (!entry || !entry.dataUrl) return "";
    if (entry._blobUrl) return entry._blobUrl;
    if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function" || typeof atob !== "function") {
      return entry.dataUrl;
    }
    try {
      var parts = String(entry.dataUrl).split(",");
      var mimeM = parts[0].match(/data:([^;]+)/);
      var mime = (mimeM && mimeM[1]) || "image/jpeg";
      var bin = atob(parts[1] || "");
      var u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var u = URL.createObjectURL(new Blob([u8], { type: mime }));
      entry._blobUrl = u;
      state.blobUrls.push(u);
      return u;
    } catch (_) {
      return entry.dataUrl;
    }
  }

  function revokeAllBlobUrls() {
    while (state.blobUrls.length) {
      var u = state.blobUrls.pop();
      try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(u); } catch (_) {}
    }
    if (state.lastBundle && Array.isArray(state.lastBundle.pages)) {
      state.lastBundle.pages.forEach(function (e) { if (e && e._blobUrl) e._blobUrl = ""; });
    }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeName(n) {
    return String(n || "report").replace(/[\\/:*?"<>|\s]+/g, "_").slice(0, 60);
  }

  function getV19() {
    return SL.V19HomeStudyPdfMultiGrowth || null;
  }

  function getBridge() {
    return SL.V14ParkEvalBridge || null;
  }

  function modeLabel(mode) {
    if (mode === "per_page") return "1ページずつ評価";
    if (mode === "selected") return "指定ページのみ評価";
    return "すべて評価（全ページ）";
  }

  function fmtDateTime(dt) {
    var b = getBridge();
    if (b && typeof b.fmtP74DateTime === "function") return b.fmtP74DateTime(dt || new Date());
    var d = dt || new Date();
    var p2 = function (x) { return ("0" + x).slice(-2); };
    return d.getFullYear() + "年" + p2(d.getMonth() + 1) + "月" + p2(d.getDate()) + "日 " + p2(d.getHours()) + ":" + p2(d.getMinutes());
  }

  function getDomainItems(r) {
    if (typeof window !== "undefined" && typeof window.__SL_TO_5DOMAIN_EVIDENCE__ === "function") {
      try {
        var out = window.__SL_TO_5DOMAIN_EVIDENCE__(r);
        if (Array.isArray(out) && out.length) return out;
      } catch (_) {}
    }
    return Array.isArray(r && r.evidenceItems) ? r.evidenceItems : [];
  }

  function getAvailableSubjects() {
    var b = getBridge();
    if (b && typeof b.getSubjects === "function") {
      return b.getSubjects().filter(function (s) { return s && s !== "複数教科"; });
    }
    var iq = SL.V14StudyInquiry100;
    if (iq && Array.isArray(iq.SUBJECTS)) {
      return iq.SUBJECTS.filter(function (s) { return s && s !== "複数教科"; });
    }
    return ["国語", "算数・数学", "理科", "社会", "英語・外国語", "情報・総合・その他"];
  }

  function resolvePageSubject(selectedSubj, pg, prevDetected) {
    if (selectedSubj !== "複数教科") {
      return { subject: selectedSubj || "情報・総合・その他", autoDetected: false };
    }
    var iq = SL.V14StudyInquiry100;
    var avail = getAvailableSubjects();
    var det = "";
    if (iq && typeof iq.detectSubjectFromText === "function") {
      det = iq.detectSubjectFromText(String((pg && pg.extractedText) || ""), String((pg && pg.fileName) || ""), avail);
    }
    if (!det && pg && pg.detectedSubject && pg.detectedSubject !== "複数教科") {
      det = pg.detectedSubject;
    }
    if (!det && prevDetected && prevDetected !== "複数教科") {
      det = prevDetected;
    }
    if (!det) det = avail[avail.length - 1] || "情報・総合・その他";
    return { subject: det, autoDetected: true };
  }

  function syncRangeFromInput() {
    var v19 = getV19();
    if (!v19 || !v19.state || !Array.isArray(v19.state.stagedPages)) return;
    if (typeof document === "undefined") return;
    var ri = document.getElementById("v19-p127-range-input");
    if (!ri) return;
    var raw = String(ri.value || "").trim();
    v19.state.rangeText = raw;
    var n = v19.state.stagedPages.length;
    if (!raw || !n || typeof v19.parsePageSelection !== "function") return;
    var picked = v19.parsePageSelection(raw, n);
    var arr = Array.isArray(picked) ? picked : (picked && Array.isArray(picked.pages) ? picked.pages : []);
    if (arr.length) {
      var map = {};
      arr.forEach(function (x) { map[x] = true; });
      v19.state.stagedPages.forEach(function (p, idx) {
        if (p) p.selected = !!map[idx + 1];
      });
    }
  }

  function resolveTargetPages(stagedPages, evalMode, rangeText) {
    var all = (stagedPages || []).slice().sort(function (a, b) {
      return (Number(a && a.pageNo) || 0) - (Number(b && b.pageNo) || 0);
    });
    if (!all.length) return [];
    if (evalMode !== "selected") return all;
    var v19 = getV19();
    var pickedNums = [];
    if (rangeText && v19 && typeof v19.parsePageSelection === "function") {
      var parsed = v19.parsePageSelection(rangeText, all.length);
      pickedNums = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.pages) ? parsed.pages : []);
    }
    var picked = [];
    if (pickedNums.length) {
      var map = {};
      pickedNums.forEach(function (x) { map[Number(x)] = true; });
      picked = all.filter(function (p, idx) {
        var pn = Number(p && p.pageNo) || (idx + 1);
        return !!map[pn];
      });
    } else {
      picked = all.filter(function (p) { return p && p.selected !== false; });
    }
    return picked.length ? picked : all;
  }

  function computeBreakdown(pageEntries) {
    var counts = {}, order = [];
    (pageEntries || []).forEach(function (e) {
      var s = e.subject || (e.evalResult && e.evalResult.subject) || "情報・総合・その他";
      if (!counts[s]) { counts[s] = 0; order.push(s); }
      counts[s]++;
    });
    return order.map(function (s) { return { subject: s, count: counts[s] }; });
  }

  function buildAggregateSummary(pageEntries, baseResult, evalMode, totalStaged, rangeText, selectedSubj) {
    var count = pageEntries.length;
    var ranks = pageEntries.map(function (e) { return Number(e.evalResult && e.evalResult.rank) || 0; });
    var totals = pageEntries.map(function (e) { return Number(e.evalResult && e.evalResult.domain5Total) || 0; });
    var avgRank = count ? Math.round(ranks.reduce(function (a, b) { return a + b; }, 0) / count) : (Number(baseResult && baseResult.rank) || 0);
    var maxRank = count ? Math.max.apply(null, ranks) : avgRank;
    var minRank = count ? Math.min.apply(null, ranks) : avgRank;
    var avgDomTotal = count ? Math.round(totals.reduce(function (a, b) { return a + b; }, 0) / count) : (Number(baseResult && baseResult.domain5Total) || 0);
    var breakdown = computeBreakdown(pageEntries);
    var isMultiSubj = selectedSubj === "複数教科" || breakdown.length > 1;
    var meta = (baseResult && baseResult._p74Meta) ? Object.assign({}, baseResult._p74Meta) : {
      createdAt: fmtDateTime(new Date()),
      printedAt: "",
      school: "",
      grade: (baseResult && baseResult.gradeLabel) || "",
      cls: "",
      num: "",
      name: "",
      subject: selectedSubj || (baseResult && baseResult.subject) || "家庭学習"
    };
    return {
      evalMode: evalMode,
      modeLabel: modeLabel(evalMode),
      rangeText: rangeText || "",
      selectedSubject: selectedSubj || meta.subject || "家庭学習",
      isMultiSubject: isMultiSubj,
      subjectBreakdown: breakdown,
      totalStagedPages: totalStaged,
      evaluatedCount: count,
      avgRank: avgRank,
      maxRank: maxRank,
      minRank: minRank,
      avgDomain5Total: avgDomTotal,
      createdAt: new Date().toISOString(),
      meta: meta,
      parentResult: baseResult || null,
      pages: pageEntries
    };
  }

  function readDomProfileFallback() {
    if (typeof document === "undefined") return {};
    var val = function (id) {
      var el = document.getElementById(id);
      return el ? String(el.value || "").trim() : "";
    };
    return {
      grade: val("v14-n-grade"),
      cls: val("v14-n-cls"),
      num: val("v14-n-num"),
      name: val("v14-n-name"),
      school: val("v14-n-school")
    };
  }

  function ensureEntryMeta(entry, bundle, parentRes) {
    var r = entry.evalResult || {};
    var pm = (parentRes && parentRes._p74Meta) || (bundle && bundle.meta) || {};
    var dom = readDomProfileFallback();
    var bodyRaw = String(entry.extractedText || "").replace(/\s+/g, " ").trim();
    var bodySum = bodyRaw.length > 90 ? (bodyRaw.slice(0, 89) + "…") : bodyRaw;
    var existing = r._p74Meta || {};
    var effSubj = entry.subject || r.subject || existing.subject || pm.subject || "情報・総合・その他";
    r._p74Meta = {
      createdAt: existing.createdAt || pm.createdAt || fmtDateTime(new Date()),
      printedAt: existing.printedAt || pm.printedAt || "",
      school: pm.school || existing.school || dom.school || "",
      grade: pm.grade || existing.grade || r.gradeLabel || dom.grade || "",
      cls: pm.cls || existing.cls || dom.cls || "",
      num: pm.num || existing.num || dom.num || "",
      name: pm.name || existing.name || dom.name || "",
      subject: effSubj,
      submitModeLabel: pm.submitModeLabel || existing.submitModeLabel || (bundle ? bundle.modeLabel : ""),
      studyMinutes: pm.studyMinutes || existing.studyMinutes || 0,
      effortTags: Array.isArray(pm.effortTags) ? pm.effortTags.slice() : (existing.effortTags || []),
      attachedFileName: entry.fileName || existing.attachedFileName || "",
      attachedMeta: entry.autoDetected ? "教科自動判別：" + effSubj : (existing.attachedMeta || ""),
      bodySummary: bodySum || existing.bodySummary || pm.bodySummary || "",
      reflSummary: existing.reflSummary || pm.reflSummary || "（未記入）"
    };
    return r._p74Meta;
  }

  function syncBundleMeta(bundle, parentRes) {
    if (!bundle || !Array.isArray(bundle.pages)) return;
    var pr = parentRes || bundle.parentResult;
    if (pr && pr._p74Meta) {
      bundle.meta = Object.assign({}, bundle.meta, pr._p74Meta);
      bundle.parentResult = pr;
    }
    bundle.pages.forEach(function (e) { ensureEntryMeta(e, bundle, pr); });
  }

  function evaluateMultiPages(prevEval, params) {
    syncRangeFromInput();
    var v19 = getV19();
    var st = (v19 && v19.state) || {};
    var staged = Array.isArray(st.stagedPages) ? st.stagedPages : [];
    var mode = st.evalMode || "combined";
    var attachMode = !params || params.submitMode !== "text";
    var selectedSubj = String((params && params.subject) || "情報・総合・その他");

    // 単一ページでも「複数教科」が選ばれていれば本文から自動判別する
    if (!attachMode || staged.length < 2) {
      state.lastBundle = null;
      var effParams = params;
      if (selectedSubj === "複数教科") {
        var oneTxt = String((params && (params.attachedText || params.studyBody)) || "");
        var oneDet = resolvePageSubject("複数教科", { extractedText: oneTxt, fileName: (staged[0] && staged[0].fileName) || "" }, "");
        effParams = Object.assign({}, params, { subject: oneDet.subject });
        var oneRes = prevEval(effParams);
        oneRes.subject = oneDet.subject;
        oneRes._v23AutoSubject = true;
        return oneRes;
      }
      return prevEval(effParams);
    }

    var targets = resolveTargetPages(staged, mode, st.rangeText || "");
    if (!targets.length) {
      state.lastBundle = null;
      return prevEval(params);
    }

    var pageEntries = [];
    var lastDetSubj = "";
    for (var i = 0; i < targets.length; i++) {
      var pg = targets[i];
      var sInfo = resolvePageSubject(selectedSubj, pg, lastDetSubj);
      if (sInfo.autoDetected) {
        lastDetSubj = sInfo.subject;
        pg.detectedSubject = sInfo.subject;
      }
      var pParams = Object.assign({}, params, {
        subject: sInfo.subject,
        attachedText: String(pg.extractedText || ""),
        attachmentKind: pg.kind || params.attachmentKind || "pdf",
        imageMetrics: pg.imageMetrics || params.imageMetrics || null
      });
      var pgRes = prevEval(pParams);
      pgRes.subject = sInfo.subject;
      if (sInfo.autoDetected) pgRes._v23AutoSubject = true;
      pageEntries.push({
        order: i + 1,
        pageNo: Number(pg.pageNo) || (i + 1),
        totalPages: staged.length,
        fileName: pg.fileName || ("ページ " + (pg.pageNo || (i + 1))),
        kind: pg.kind || "pdf",
        dataUrl: pg.dataUrl || "",
        extractedText: String(pg.extractedText || "").trim(),
        subject: sInfo.subject,
        autoDetected: sInfo.autoDetected,
        evalResult: pgRes
      });
    }

    var mainRes;
    var bd = computeBreakdown(pageEntries);
    var bdText = bd.map(function (b) { return b.subject + " " + b.count + "P"; }).join("・");

    if (mode === "combined") {
      var mergedTxt = targets.map(function (p) {
        return "【P" + (p.pageNo || "") + "】" + String(p.extractedText || "").trim();
      }).join("\n").slice(0, 12000);
      var mergedMetrics = (v19 && typeof v19.mergePageMetrics === "function")
        ? v19.mergePageMetrics(targets)
        : params.imageMetrics;
      var mainSubj = selectedSubj === "複数教科" ? (bd.length === 1 ? bd[0].subject : "情報・総合・その他") : selectedSubj;
      mainRes = prevEval(Object.assign({}, params, {
        subject: mainSubj,
        attachedText: mergedTxt || params.attachedText || "",
        imageMetrics: mergedMetrics || params.imageMetrics || null
      }));
      if (selectedSubj === "複数教科") mainRes.subject = "複数教科（" + bdText + "）";
    } else if (pageEntries.length === 1) {
      mainRes = pageEntries[0].evalResult;
    } else {
      var best = pageEntries.slice().sort(function (a, b) {
        return (Number(b.evalResult.rank) || 0) - (Number(a.evalResult.rank) || 0);
      })[0].evalResult;
      mainRes = Object.assign({}, best);
      var sumRank = pageEntries.reduce(function (a, e) { return a + (Number(e.evalResult.rank) || 0); }, 0);
      var sumDom = pageEntries.reduce(function (a, e) { return a + (Number(e.evalResult.domain5Total) || 0); }, 0);
      mainRes.rank = Math.round(sumRank / pageEntries.length);
      if (best.domain5Total != null) mainRes.domain5Total = Math.round(sumDom / pageEntries.length);
      if (selectedSubj === "複数教科") mainRes.subject = "複数教科（" + bdText + "）";
      mainRes.imgMeta = modeLabel(mode) + "：" + pageEntries.length + "ページ評価済" + (selectedSubj === "複数教科" ? ("（" + bdText + "）") : "");
    }

    var bundle = buildAggregateSummary(pageEntries, mainRes, mode, staged.length, st.rangeText || "", selectedSubj);
    mainRes._v23MultiPage = bundle;
    state.lastBundle = bundle;

    st.activeEvalMode = mode;
    st.activeEvalResults = pageEntries.map(function (e) { return e.evalResult; });
    st.activeEvalShots = pageEntries.map(function (e) {
      return { pageNo: e.pageNo, fileName: e.fileName, dataUrl: e.dataUrl || "", kind: e.kind };
    });
    st.activePageIdx = 0;

    return mainRes;
  }

  function ensureP132Styles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById("v23-p132-style")) return;
    var st = document.createElement("style");
    st.id = "v23-p132-style";
    st.textContent =
      "#v14-p74-eval-popup .v14-p75-panel{padding:20px 24px !important;font-size:16px !important;overflow-y:auto !important;-webkit-overflow-scrolling:touch;}" +
      "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{font-size:15.5px !important;line-height:1.65 !important;}" +
      ".v23-p131-multipage-report{font-size:16px;line-height:1.6;}" +
      ".v23-p131-scroll-list{overflow:visible !important;max-height:none !important;}" +
      ".v23-p132-page-sheet{margin-top:18px;padding:16px 18px;border-radius:14px;background:linear-gradient(180deg,rgba(15,23,42,.95),rgba(30,41,59,.92));border:2px solid rgba(56,189,248,.58);box-shadow:0 8px 24px rgba(0,0,0,.35);}" +
      ".v23-p132-page-hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;margin-bottom:12px;border-bottom:1.5px solid rgba(148,163,184,.35);}" +
      ".v23-p132-chip{padding:6px 12px;border-radius:999px;border:1.5px solid #38bdf8;background:#1e293b;color:#f8fafc;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap;}" +
      ".v23-p132-chip:hover{background:#0284c7;}" +
      ".v23-p132-mini-btn{padding:7px 14px;border-radius:8px;font-size:14px;font-weight:800;cursor:pointer;border:1.5px solid;}" +
      ".v23-p132-subj-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:#312e81;border:1px solid #818cf8;color:#e0e7ff;font-size:13.5px;font-weight:800;}" +
      ".v23-p132-thumb{margin:0;text-align:center;background:rgba(2,6,23,.55);border-radius:10px;padding:10px;border:1px solid rgba(148,163,184,.38);}" +
      ".v23-p132-thumb img{max-width:100%;max-height:540px;border-radius:6px;border:1px solid rgba(148,163,184,.4);object-fit:contain;}" +
      ".v23-p132-split-view{display:grid;grid-template-columns:minmax(240px,34%) 1fr;gap:14px;align-items:start;}" +
      "@media (max-width:960px){.v23-p132-split-view{grid-template-columns:1fr;}}" +
      ".v23-p132-purged-banner{margin:8px 0;padding:8px 12px;border-radius:8px;background:rgba(20,83,45,.55);border:1.5px solid #4ade80;color:#dcfce7;font-size:14.5px;font-weight:700;}" +
      ".v23-p132-dom-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:10px;}" +
      "@media (max-width:1360px){.v23-p132-dom-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr));}}";
    document.head.appendChild(st);
  }

  function levelBadgeColor(lv) {
    var s = String(lv || "L1").toUpperCase();
    if (s.indexOf("L4") === 0) return { bg: "#fce7f3", fg: "#be185d" };
    if (s.indexOf("L3") === 0) return { bg: "#fef9c3", fg: "#a16207" };
    if (s.indexOf("L2") === 0) return { bg: "#dcfce7", fg: "#15803d" };
    return { bg: "#e0f2fe", fg: "#0284c7" };
  }

  function buildFallbackEvalBoxHtml(entry) {
    var r = entry.evalResult || {};
    var items = getDomainItems(r);
    var domHtml = DOMAIN_META.map(function (dm, idx) {
      var ev = items[idx] || {};
      var sc = Number(ev.score) || 0;
      var maxSc = Number(ev.maxScore || 1000);
      var pct = Math.max(0, Math.min(100, Math.round((sc / maxSc) * 100)));
      var body = ev.criterionBody || ev.text || "";
      var next = ev.nextStepBody || "";
      return (
        '<div style="background:rgba(15,23,42,.82);border:1px solid rgba(148,163,184,.38);border-radius:10px;padding:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;font-size:15px;font-weight:800;color:#f8fafc;">' +
            '<span>' + esc(ev.area || dm.full) + '</span>' +
            '<span style="white-space:nowrap;color:#fde68a;">' + sc + ' / ' + maxSc + '</span>' +
          '</div>' +
          '<div style="height:8px;background:rgba(148,163,184,.25);border-radius:999px;overflow:hidden;margin:6px 0;">' +
            '<div style="height:100%;width:' + pct + '%;background:' + dm.color + ';border-radius:999px;"></div>' +
          '</div>' +
          (body ? '<div style="font-size:14.5px;color:#f1f5f9;line-height:1.6;">' + esc(body) + '</div>' : '') +
          (next ? '<div style="font-size:14px;color:#fde68a;margin-top:8px;padding-top:6px;border-top:1px dashed rgba(148,163,184,.35);line-height:1.5;">▶ ' + esc(next) + '</div>' : '') +
        '</div>'
      );
    }).join("");
    return (
      '<div class="v14-pk-ev-box">' +
        '<div style="font-size:20px;font-weight:900;color:#fef08a;margin-bottom:8px;">🌟 ランク ' + (r.rank || 0) + ' ／ 100（到達度：' + esc(r.attainmentLevel || "L1") + (r.domain5Total != null ? ('｜5領域合計 ' + r.domain5Total + ' / 5000') : '') + '）</div>' +
        '<div class="v23-p132-dom-grid">' + domHtml + '</div>' +
        ((r.improveAdvice || r.challengeAdvice)
          ? ('<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:10px;font-size:14.5px;line-height:1.6;">' +
              '<div style="padding:10px 12px;border-radius:8px;background:rgba(250,204,21,.15);border:1px solid rgba(250,204,21,.5);color:#fef9c3;"><strong>🔧 もっとこうすればよい：</strong><br>' + esc(r.improveAdvice || "") + '</div>' +
              '<div style="padding:10px 12px;border-radius:8px;background:rgba(74,222,128,.15);border:1px solid rgba(74,222,128,.5);color:#dcfce7;"><strong>🚀 次はこんなことにチャレンジしよう：</strong><br>' + esc(r.challengeAdvice || "") + '</div>' +
            '</div>')
          : '') +
      '</div>'
    );
  }

  function buildPageCardHtml(entry, scopeId, bundle) {
    var r = entry.evalResult || {};
    var bridge = getBridge();
    ensureEntryMeta(entry, bundle, bundle && bundle.parentResult);
    var lv = r.attainmentLevel || "L1";
    var lc = levelBadgeColor(lv);
    var subj = entry.subject || r.subject || "情報・総合・その他";
    var subjBadge = entry.autoDetected
      ? ('<span class="v23-p132-subj-badge">自動判別：' + esc(subj) + '</span>')
      : ('<span class="v23-p132-subj-badge">教科：' + esc(subj) + '</span>');

    var metaHtml = "";
    var evBoxHtml = "";
    if (bridge && typeof bridge.buildP74MetaFields === "function" && typeof bridge.buildMetaCardHtml === "function" && typeof bridge.buildEvalResultBoxHtml === "function") {
      var metaObj = bridge.buildP74MetaFields(r);
      metaHtml = bridge.buildMetaCardHtml(metaObj, scopeId + "-p" + entry.pageNo);
      evBoxHtml = bridge.buildEvalResultBoxHtml(r, { inline: false });
    } else {
      evBoxHtml = buildFallbackEvalBoxHtml(entry);
    }

    var imgSrc = entry.dataUrl ? dataUrlToBlobUrl(entry) : "";
    var thumbHtml = imgSrc
      ? ('<div class="v23-p132-thumb" data-p132-shot-wrap="' + entry.pageNo + '"><div style="font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;">📎 添付資料 P' + entry.pageNo + '（保存・印刷・移動で自動削除）</div><img data-p132-shot-img="' + entry.pageNo + '" loading="lazy" decoding="async" src="' + esc(imgSrc) + '" alt="P' + entry.pageNo + '"></div>')
      : "";
    var mainBodyHtml = entry.dataUrl
      ? ('<div class="v23-p132-split-view">' + thumbHtml + '<div data-v23-eval-body="' + entry.pageNo + '">' + evBoxHtml + '</div></div>')
      : ('<div data-v23-eval-body="' + entry.pageNo + '">' + evBoxHtml + '</div>');

    return (
      '<article id="' + scopeId + '-p-' + entry.pageNo + '" data-v23-page-card="' + entry.pageNo + '" class="v23-p132-page-sheet">' +
        '<div class="v23-p132-page-hd">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
            '<span style="font-size:20px;font-weight:900;color:#fef08a;">📋 ' + entry.pageNo + 'ページ目 家庭学習 評価結果レポート</span>' +
            subjBadge +
            '<span style="padding:3px 10px;border-radius:999px;font-size:13.5px;font-weight:800;background:' + lc.bg + ';color:' + lc.fg + ';">' + esc(lv) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
            '<button type="button" data-v23-print-one="' + entry.pageNo + '" class="v23-p132-mini-btn" style="background:#0369a1;border-color:#7dd3fc;color:#fff;">🖨️ このページだけ印刷（A4・1枚）</button>' +
            '<button type="button" data-v23-pdf-one="' + entry.pageNo + '" class="v23-p132-mini-btn" style="background:#059669;border-color:#6ee7b7;color:#fff;">📄 このページだけPDF保存（1枚）</button>' +
          '</div>' +
        '</div>' +
        metaHtml +
        mainBodyHtml +
      '</article>'
    );
  }

  function buildScrollReportHtml(bundle, scopeId, opts) {
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return "";
    var o = opts || {};
    var limit = (typeof o.initialLimit === "number" && o.initialLimit > 0) ? Math.min(bundle.pages.length, o.initialLimit) : bundle.pages.length;
    var bd = bundle.subjectBreakdown || computeBreakdown(bundle.pages);
    var bdHtml = bd.length
      ? ('<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14.5px;color:#e0f2fe;">' +
          '<span><strong>教科内訳：</strong></span>' +
          bd.map(function (b) {
            return '<span class="v23-p132-subj-badge">' + esc(b.subject) + '：' + b.count + 'P</span>';
          }).join("") +
        '</div>')
      : "";
    var navChips = bundle.pages.map(function (e) {
      var rk = (e.evalResult && e.evalResult.rank) || 0;
      var sTag = (bundle.isMultiSubject && e.subject) ? ("・" + e.subject.replace(/・.*/, "")) : "";
      return '<button type="button" class="v23-p132-chip" data-v23-jump="' + scopeId + '-p-' + e.pageNo + '" data-v23-jump-pno="' + e.pageNo + '">P' + e.pageNo + esc(sTag) + '（R' + rk + '）</button>';
    }).join("");
    var cards = bundle.pages.slice(0, limit).map(function (e) { return buildPageCardHtml(e, scopeId, bundle); }).join("");
    var remain = bundle.pages.length - limit;
    var moreHtml = remain > 0
      ? ('<div data-v23-more-bar="1" style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;padding:12px;border-radius:10px;background:rgba(30,41,59,.9);border:1.5px solid #38bdf8;">' +
          '<span data-v23-more-stat="1" style="font-size:15px;color:#e0f2fe;font-weight:700;">現在 ' + limit + ' / ' + bundle.pages.length + ' ページ表示中（上のページ番号ボタンで任意のページへすぐ移動できます）</span>' +
          '<button type="button" data-v23-load-more="5" style="padding:9px 18px;border-radius:8px;border:1.5px solid #7dd3fc;background:#0284c7;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">▼ 次の5ページを表示（残り' + remain + 'ページ）</button>' +
        '</div>')
      : "";
    return (
      '<section class="v23-p131-multipage-report" data-v23-scope="' + scopeId + '" style="margin-top:16px;padding:16px 18px;border-radius:14px;background:rgba(2,6,23,.86);border:2px solid #38bdf8;color:#f8fafc;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1.5px solid rgba(148,163,184,.35);">' +
          '<div>' +
            '<div style="font-size:20px;font-weight:900;color:#fef08a;">📑 ページ別 評価結果レポート（' + esc(bundle.modeLabel) + '・計 ' + bundle.evaluatedCount + ' ページ）</div>' +
            '<div style="font-size:15px;color:#e2e8f0;margin-top:4px;">1ページ目から下にスクロールして確認できます｜平均ランク ' + bundle.avgRank + '（最高 ' + bundle.maxRank + ' / 最低 ' + bundle.minRank + '）</div>' +
            bdHtml +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
            '<button type="button" data-v23-print-all="1" style="padding:10px 16px;border-radius:10px;border:1.5px solid #7dd3fc;background:#0284c7;color:#fff;font-weight:800;font-size:15px;cursor:pointer;">🖨️ 全' + bundle.evaluatedCount + 'ページを1枚ずつ印刷（A4横）</button>' +
            '<button type="button" data-v23-pdf-all="1" style="padding:10px 16px;border-radius:10px;border:1.5px solid #6ee7b7;background:#059669;color:#fff;font-weight:800;font-size:15px;cursor:pointer;">📄 全' + bundle.evaluatedCount + 'ページを1つのPDFで保存</button>' +
          '</div>' +
        '</div>' +
        '<div data-v23-pdf-progress="1" style="display:none;margin-top:10px;padding:8px 12px;border-radius:8px;background:rgba(14,116,144,.4);color:#e0f2fe;font-size:15px;font-weight:700;"></div>' +
        '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:7px;">' + navChips + '</div>' +
        '<div class="v23-p131-scroll-list" style="margin-top:6px;">' + cards + '</div>' +
        moreHtml +
      '</section>'
    );
  }

  function buildMultiPagePrintHtml(bundle, parentRes) {
    syncBundleMeta(bundle, parentRes);
    var bridge = getBridge();
    var printedAt = fmtDateTime(new Date());
    var sheets = [];
    var extraStyle = "";

    for (var i = 0; i < bundle.pages.length; i++) {
      var entry = bundle.pages[i];
      var r = entry.evalResult || {};
      if (!r._p74Meta) ensureEntryMeta(entry, bundle, parentRes);
      r._p74Meta.printedAt = printedAt;
      var prevShot = r._p132ShotDataUrl;
      r._p132ShotDataUrl = entry.dataUrl || "";

      if (bridge && typeof bridge.buildPrintableEvalHtml === "function") {
        var oneHtml = bridge.buildPrintableEvalHtml(r, null);
        if (!extraStyle) {
          var sm = oneHtml.match(/<style>([\s\S]*?)<\/style>/);
          if (sm) extraStyle = sm[1];
        }
        var bStart = oneHtml.indexOf("<body>");
        var bEnd = oneHtml.indexOf("<" + "/body>");
        var inner = (bStart >= 0 && bEnd > bStart) ? oneHtml.slice(bStart + 6, bEnd) : oneHtml;
        inner = inner.replace("📓 家庭学習 評価結果シート", "📓 家庭学習 評価結果シート（" + entry.pageNo + "ページ目" + (entry.autoDetected ? ("・自動判別：" + esc(entry.subject)) : "") + "）");
        sheets.push('<section class="v23-print-sheet">' + inner + '</section>');
      } else {
        var items = getDomainItems(r);
        var cols = items.slice(0, 5).map(function (ev, idx) {
          return '<div class="p-card"><div class="p-card-hd"><span>' + esc(ev.area || (DOMAIN_META[idx] && DOMAIN_META[idx].full) || "") + '</span><span>' + (ev.score || 0) + '/1000</span></div><div class="p-crit">' + esc(ev.criterionBody || ev.text || "") + '</div><div class="p-next">▶ ' + esc(ev.nextStepBody || "") + '</div></div>';
        }).join("");
        var evalBlock =
          '<div class="p-head"><div><div class="p-title">📓 家庭学習 評価結果シート（' + entry.pageNo + 'ページ目｜教科：' + esc(entry.subject || r.subject || "") + '）</div></div><div class="p-rank">ランク ' + (r.rank || 0) + '/100（' + esc(r.attainmentLevel || "L1") + '）</div></div>' +
          '<div class="p-grid">' + cols + '</div>';
        if (entry.dataUrl) {
          sheets.push(
            '<section class="v23-print-sheet"><div class="p-onepage-split">' +
              '<div class="p-shot-pane"><div class="p-shot-cap">📎 提出資料 P' + entry.pageNo + '（' + esc(entry.fileName) + '）</div><img src="' + esc(entry.dataUrl) + '" alt="P' + entry.pageNo + '"></div>' +
              '<div class="p-eval-pane">' + evalBlock + '</div>' +
            '</div></section>'
          );
        } else {
          sheets.push('<section class="v23-print-sheet">' + evalBlock + '</section>');
        }
      }
      r._p132ShotDataUrl = prevShot;
    }

    if (!extraStyle) {
      extraStyle =
        'body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif;color:#0f172a;background:#fff;margin:0;font-size:10px;line-height:1.4;}' +
        '.p-head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1e3a8a;padding-bottom:4px;margin-bottom:6px;}' +
        '.p-title{font-size:15px;font-weight:900;color:#1e3a8a;}.p-rank{font-size:13.5px;font-weight:900;color:#b45309;}' +
        '.p-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;}.p-card{border:1px solid #94a3b8;border-radius:5px;padding:6px;break-inside:avoid;}' +
        '.p-card-hd{display:flex;justify-content:space-between;font-weight:800;}.p-crit{margin-top:4px;}.p-next{margin-top:6px;color:#92400e;}';
    }
    var pageRule =
      '@page{size:A4 landscape;margin:6mm;}' +
      '.p-onepage-split{display:grid;grid-template-columns:34% 66%;gap:6px;align-items:start;height:192mm;overflow:hidden;}' +
      '.p-shot-pane{border:1px solid #94a3b8;border-radius:5px;padding:4px;background:#f8fafc;height:190mm;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;}' +
      '.p-shot-cap{width:100%;font-size:8.5px;font-weight:800;color:#1e3a8a;border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin-bottom:4px;text-align:left;}' +
      '.p-shot-pane img{max-width:100%;max-height:180mm;object-fit:contain;margin:auto;}' +
      '.p-eval-pane{min-width:0;}' +
      '.v23-print-sheet{page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;box-sizing:border-box;width:100%;}' +
      '.v23-print-sheet:last-child{page-break-after:auto;break-after:auto;}';
    return '<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>家庭学習 ページ別評価結果シート</title><style>' + extraStyle + pageRule + '</style></head><body>' + sheets.join("") + '<' + '/body><' + '/html>';
  }

  function printHtmlViaIframe(printHtml, onAfterPrint) {
    if (typeof document === "undefined") return false;
    try {
      var prevFrame = document.getElementById("v23-p132-print-iframe");
      if (prevFrame && prevFrame.parentNode) prevFrame.parentNode.removeChild(prevFrame);
      var iframe = document.createElement("iframe");
      iframe.id = "v23-p132-print-iframe";
      iframe.setAttribute("aria-hidden", "true");
      iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
      document.body.appendChild(iframe);
      var idoc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
      if (idoc && iframe.contentWindow && typeof iframe.contentWindow.print === "function") {
        idoc.open();
        idoc.write(printHtml);
        idoc.close();
        try { iframe.contentWindow.focus(); } catch (_) {}
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          if (typeof onAfterPrint === "function") { try { onAfterPrint(); } catch (_) {} }
        }
        try { iframe.contentWindow.onafterprint = finish; } catch (_) {}
        setTimeout(function () {
          try { iframe.contentWindow.print(); } catch (_) {}
          setTimeout(finish, 1200);
          setTimeout(function () {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 60000);
        }, 80);
        return true;
      }
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    } catch (_) {}
    try {
      var w = window.open("", "_blank", "width=1180,height=800");
      if (w && w.document) {
        w.document.open(); w.document.write(printHtml); w.document.close();
        try { w.focus(); } catch (_) {}
        try { w.print(); } catch (_) {}
        return true;
      }
    } catch (_) {}
    return false;
  }

  function printMultiPageSheets(bundle, parentRes, opts) {
    var b = bundle || state.lastBundle;
    if (!b || !Array.isArray(b.pages) || !b.pages.length) return false;
    var html = buildMultiPagePrintHtml(b, parentRes);
    var o = opts || {};
    var ok = printHtmlViaIframe(html, function () {
      if (typeof o.onlyPageNo === "number") {
        purgeBundleAttachments("印刷完了（P" + o.onlyPageNo + "）", { onlyPageNo: o.onlyPageNo });
      } else {
        purgeBundleAttachments("印刷完了", { includeStaged: true });
      }
    });
    return ok;
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    var src = String(text || "").replace(/\s+/g, " ").trim();
    if (!src) return [];
    var lines = [], cur = "";
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      if (ctx.measureText(cur + ch).width > maxW && cur.length > 0) {
        lines.push(cur);
        cur = ch;
        if (lines.length >= maxLines) break;
      } else {
        cur += ch;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function canvasToJpegBytes(cvs, quality) {
    var dataUrl = cvs.toDataURL("image/jpeg", quality || 0.8);
    var b64 = String(dataUrl.split(",")[1] || "");
    if (typeof atob === "function") {
      var bin = atob(b64), out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return typeof Buffer !== "undefined" ? new Uint8Array(Buffer.from(b64, "base64")) : new Uint8Array(0);
  }

  function renderSummaryCoverA4(bundle) {
    var W = 1403, H = 992, PW = 842, PH = 595;
    if (typeof document === "undefined") {
      return { jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H, pageW: PW, pageH: PH };
    }
    var cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    var ctx = cvs.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1b365d"; ctx.fillRect(0, 0, W, 108);
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 28px sans-serif";
    ctx.fillText("📓 家庭学習 ページ別評価レポート（総合サマリー）", 32, 46);
    ctx.fillStyle = "#ffffff"; ctx.font = "18px sans-serif";
    var bd = bundle.subjectBreakdown || computeBreakdown(bundle.pages);
    var subjTxt = bundle.isMultiSubject ? ("複数教科（" + bd.map(function (b) { return b.subject + b.count + "P"; }).join("・") + "）") : ((bundle.meta && bundle.meta.subject) || "家庭学習");
    ctx.fillText("教科：" + subjTxt.slice(0, 44) + "｜方式：" + bundle.modeLabel + "｜対象：" + bundle.evaluatedCount + "ページ｜平均ランク " + bundle.avgRank + "/100", 32, 84);

    var m = bundle.meta || {};
    var authorParts = [m.school, [m.grade, m.cls, m.num ? (m.num + "番") : ""].filter(Boolean).join(" "), m.name || "氏名未入力"].filter(Boolean);
    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(32, 124, W - 64, 42);
    ctx.strokeStyle = "#cbd5e1"; ctx.strokeRect(32, 124, W - 64, 42);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 17px sans-serif";
    ctx.fillText("作成者：" + authorParts.join(" ／ ") + " ｜ 作成日時：" + (m.createdAt || fmtDateTime(new Date())), 48, 151);

    ctx.fillStyle = "#0f172a"; ctx.font = "bold 19px sans-serif";
    ctx.fillText("ページ別スコア一覧（次ページからA4横・1ページに1レポートずつ収録）", 32, 198);

    var cols = 3, rowH = 34, startY = 216, maxRowsPerCol = 21;
    var maxShow = Math.min(bundle.pages.length, maxRowsPerCol * cols);
    for (var i = 0; i < maxShow; i++) {
      var e = bundle.pages[i], r = e.evalResult || {};
      var col = Math.floor(i / maxRowsPerCol);
      var row = i % maxRowsPerCol;
      var x = 32 + col * 452, y = startY + row * rowH;
      ctx.fillStyle = (row % 2 === 0) ? "#f8fafc" : "#eef2ff";
      ctx.fillRect(x, y, 438, rowH - 4);
      ctx.fillStyle = "#0f172a"; ctx.font = "15px sans-serif";
      var sj = String(e.subject || r.subject || "").slice(0, 7);
      ctx.fillText("P" + e.pageNo + " [" + sj + "] R" + (r.rank || 0) + " " + (r.attainmentLevel || "L1") + " (" + (r.domain5Total || 0) + "/5000)", x + 10, y + 21);
    }
    if (bundle.pages.length > maxShow) {
      ctx.fillStyle = "#475569"; ctx.font = "15px sans-serif";
      ctx.fillText("※ ほか " + (bundle.pages.length - maxShow) + " ページも次ページ以降に1枚1レポートで収録しています。", 32, H - 24);
    }
    var bytes = canvasToJpegBytes(cvs, 0.8);
    cvs.width = 0; cvs.height = 0;
    return { jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH };
  }

  function renderSinglePageReportA4(entry, bundle) {
    var W = 1403, H = 992, PW = 842, PH = 595;
    if (typeof document === "undefined") {
      return { jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H, pageW: PW, pageH: PH };
    }
    syncBundleMeta(bundle, bundle && bundle.parentResult);
    var r = entry.evalResult || {};
    var m = r._p74Meta || (bundle && bundle.meta) || {};
    var cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    var ctx = cvs.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);

    // ヘッダー
    ctx.fillStyle = "#1b365d"; ctx.fillRect(0, 0, W, 82);
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 25px sans-serif";
    ctx.fillText("📓 家庭学習 評価結果シート（" + entry.pageNo + "ページ目｜" + (entry.autoDetected ? "自動判別：" : "教科：") + (entry.subject || r.subject || "") + "）", 26, 36);
    ctx.fillStyle = "#ffffff"; ctx.font = "16px sans-serif";
    ctx.fillText("5領域合計 " + (r.domain5Total != null ? r.domain5Total : "-") + " / 5000 ÷ 50 ＝ ランク " + (r.rank || 0) + " / 100（到達度：" + (r.attainmentLevel || "L1") + "）", 26, 66);
    ctx.fillStyle = "#fde047"; ctx.font = "bold 22px sans-serif";
    ctx.fillText("🌟 ランク " + (r.rank || 0) + " / 100", W - 210, 50);

    // メタ表（出身小・出身中なし）
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2;
    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(26, 94, W - 52, 82);
    ctx.strokeRect(26, 94, W - 52, 82);
    var authorParts = [m.school, [m.grade || r.gradeLabel || "", m.cls || "", m.num ? (m.num + "番") : ""].filter(Boolean).join(" "), m.name || "氏名未入力"].filter(Boolean);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 15px sans-serif";
    ctx.fillText("作成日時：" + (m.createdAt || fmtDateTime(new Date())) + " ｜ 印刷日時：" + (m.printedAt || fmtDateTime(new Date())) + " ｜ 作成者：" + authorParts.join(" ／ "), 40, 122);
    ctx.font = "14.5px sans-serif"; ctx.fillStyle = "#1e293b";
    var ovTxt = "資料：" + String(entry.fileName || "") + (m.bodySummary ? (" ／ 内容：" + m.bodySummary) : "");
    ctx.fillText(ovTxt.slice(0, 92), 40, 152);

    // 5領域横5列カード
    var items = getDomainItems(r);
    var gap = 12, startX = 26, cardW = Math.floor((W - 52 - gap * 4) / 5), cardY = 190, cardH = 626;
    for (var i = 0; i < 5; i++) {
      var ev = items[i] || {}, x = startX + i * (cardW + gap);
      var sc = Number(ev.score) || 0, maxSc = Number(ev.maxScore || 1000), pct = Math.max(0, Math.min(1, sc / maxSc));
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x, cardY, cardW, cardH);
      ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.4; ctx.strokeRect(x, cardY, cardW, cardH);
      ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(x, cardY, cardW, 8);

      ctx.fillStyle = "#0f172a"; ctx.font = "bold 15.5px sans-serif";
      var tLines = wrapLines(ctx, ev.area || DOMAIN_META[i].full, cardW - 22, 2);
      for (var tl = 0; tl < tLines.length; tl++) ctx.fillText(tLines[tl], x + 11, cardY + 30 + tl * 20);
      ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 16px sans-serif";
      ctx.fillText(sc + " / " + maxSc, x + 11, cardY + 76);

      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(x + 11, cardY + 86, cardW - 22, 10);
      ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(x + 11, cardY + 86, Math.round((cardW - 22) * pct), 10);

      ctx.fillStyle = "#0369a1"; ctx.font = "bold 13.5px sans-serif";
      ctx.fillText(String(ev.stepCode || ("Lv." + sc + " / " + maxSc)), x + 11, cardY + 118);

      ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px sans-serif";
      var cLines = wrapLines(ctx, ev.criterionBody || ev.text || "", cardW - 22, 6);
      for (var cl = 0; cl < cLines.length; cl++) ctx.fillText(cLines[cl], x + 11, cardY + 146 + cl * 21);

      var noteY = cardY + 156 + cLines.length * 21;
      var detailTxt = "";
      if (ev.reflGuide && ev.reflGuide.example) detailTxt = "【こう書けるよ】" + ev.reflGuide.example;
      else if (Array.isArray(ev.goodEvidences) && ev.goodEvidences.length) detailTxt = "【根拠】" + ev.goodEvidences[0].quote + " " + ev.goodEvidences[0].comment;
      else if (ev.domainGuide && ev.domainGuide.example) detailTxt = "【こう書けるよ】" + ev.domainGuide.example;
      else if (ev.obs) detailTxt = ev.obs;
      if (detailTxt) {
        ctx.fillStyle = "#f0f9ff"; ctx.fillRect(x + 9, noteY, cardW - 18, Math.max(80, cardY + 470 - noteY));
        ctx.strokeStyle = "#7dd3fc"; ctx.strokeRect(x + 9, noteY, cardW - 18, Math.max(80, cardY + 470 - noteY));
        ctx.fillStyle = "#0c4a6e"; ctx.font = "13.5px sans-serif";
        var dLines = wrapLines(ctx, detailTxt, cardW - 30, 8);
        for (var dl = 0; dl < dLines.length; dl++) ctx.fillText(dLines[dl], x + 15, noteY + 22 + dl * 20);
      }

      ctx.fillStyle = "#fffbeb"; ctx.fillRect(x + 9, cardY + 486, cardW - 18, 128);
      ctx.strokeStyle = "#f59e0b"; ctx.strokeRect(x + 9, cardY + 486, cardW - 18, 128);
      ctx.fillStyle = "#92400e"; ctx.font = "bold 13.5px sans-serif";
      ctx.fillText("▶ " + (ev.nextStepLabel || "つぎの＋1点"), x + 15, cardY + 508);
      ctx.font = "13px sans-serif";
      var nLines = wrapLines(ctx, ev.nextStepBody || "", cardW - 30, 4);
      for (var nl = 0; nl < nLines.length; nl++) ctx.fillText(nLines[nl], x + 15, cardY + 530 + nl * 20);
    }

    // 下段2列アドバイス
    var fy = 834, fh = 132, fw = Math.floor((W - 64) / 2);
    ctx.fillStyle = "#fefce8"; ctx.fillRect(26, fy, fw, fh);
    ctx.strokeStyle = "#eab308"; ctx.strokeRect(26, fy, fw, fh);
    ctx.fillStyle = "#713f12"; ctx.font = "bold 16px sans-serif";
    ctx.fillText("🔧 もっとこうすればよい・1行ヒント", 42, fy + 28);
    ctx.font = "14px sans-serif";
    var a1 = wrapLines(ctx, r.scaffoldTemplate || r.improveAdvice || "", fw - 32, 4);
    for (var i1 = 0; i1 < a1.length; i1++) ctx.fillText(a1[i1], 42, fy + 56 + i1 * 21);

    ctx.fillStyle = "#f0fdf4"; ctx.fillRect(38 + fw, fy, fw, fh);
    ctx.strokeStyle = "#22c55e"; ctx.strokeRect(38 + fw, fy, fw, fh);
    ctx.fillStyle = "#14532d"; ctx.font = "bold 16px sans-serif";
    ctx.fillText("🚀 次はこんなことにチャレンジしよう・問いの種", 54 + fw, fy + 28);
    ctx.font = "14px sans-serif";
    var a2 = wrapLines(ctx, r.nextQuestionSeed || r.questionSeed || r.challengeAdvice || "", fw - 32, 4);
    for (var i2 = 0; i2 < a2.length; i2++) ctx.fillText(a2[i2], 54 + fw, fy + 56 + i2 * 21);

    var bytes = canvasToJpegBytes(cvs, 0.78);
    cvs.width = 0; cvs.height = 0;
    return { jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH };
  }

  function renderShotPageA4(entry) {
    return new Promise(function (resolve) {
      if (!entry.dataUrl || typeof document === "undefined" || typeof Image === "undefined") {
        resolve(null);
        return;
      }
      var W = 1403, H = 992, PW = 842, PH = 595;
      var cvs = document.createElement("canvas");
      cvs.width = W; cvs.height = H;
      var ctx = cvs.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, W, 64);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 22px sans-serif";
      ctx.fillText("📎 提出資料 P" + entry.pageNo + "（教科：" + (entry.subject || "") + "｜" + String(entry.fileName || "").slice(0, 48) + "）", 28, 42);
      var im = new Image();
      im.onload = function () {
        var sc = Math.min((W - 60) / (im.naturalWidth || 1), (H - 100) / (im.naturalHeight || 1));
        var dw = Math.round((im.naturalWidth || 1) * sc), dh = Math.round((im.naturalHeight || 1) * sc);
        ctx.drawImage(im, (W - dw) / 2, 80 + (H - 100 - dh) / 2, dw, dh);
        var bytes = canvasToJpegBytes(cvs, 0.72);
        cvs.width = 0; cvs.height = 0;
        resolve({ jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH });
      };
      im.onerror = function () { cvs.width = 0; cvs.height = 0; resolve(null); };
      im.src = entry.dataUrl;
    });
  }


  function loadImgForCanvas(dataUrl) {
    return new Promise(function (resolve) {
      if (!dataUrl || typeof Image === "undefined") { resolve(null); return; }
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = dataUrl;
    });
  }

  function renderCombinedSingleA4Page(entry, bundle) {
    var W = 1403, H = 992, PW = 842, PH = 595;
    if (typeof document === "undefined") {
      return Promise.resolve({ jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H, pageW: PW, pageH: PH });
    }
    if (!entry.dataUrl) {
      return Promise.resolve(renderSinglePageReportA4(entry, bundle));
    }
    return loadImgForCanvas(entry.dataUrl).then(function (im) {
      if (!im) return renderSinglePageReportA4(entry, bundle);
      if (bundle) syncBundleMeta(bundle, bundle.parentResult);
      var r = entry.evalResult || {};
      var m = r._p74Meta || (bundle && bundle.meta) || {};
      var cvs = document.createElement("canvas");
      cvs.width = W; cvs.height = H;
      var ctx = cvs.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);

      // 左ペイン（幅456px）：スキャンした添付資料を1ページ内に収める
      var leftX = 20, leftY = 20, leftW = 456, leftH = H - 40;
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(leftX, leftY, leftW, leftH);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.5; ctx.strokeRect(leftX, leftY, leftW, leftH);
      ctx.fillStyle = "#1b365d"; ctx.fillRect(leftX, leftY, leftW, 44);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 17px sans-serif";
      ctx.fillText("📎 提出資料 P" + entry.pageNo + "｜" + String(entry.fileName || "").slice(0, 22), leftX + 12, leftY + 29);

      var availW = leftW - 18, availH = leftH - 60;
      var scImg = Math.min(availW / (im.naturalWidth || 1), availH / (im.naturalHeight || 1));
      var dw = Math.round((im.naturalWidth || 1) * scImg), dh = Math.round((im.naturalHeight || 1) * scImg);
      ctx.drawImage(im, leftX + 9 + Math.round((availW - dw) / 2), leftY + 52 + Math.round((availH - dh) / 2), dw, dh);

      // 右ペイン（X=492, 幅891px）：家庭学習 評価結果レポート
      var rx = 492, rw = W - rx - 20;
      ctx.fillStyle = "#1b365d"; ctx.fillRect(rx, 20, rw, 76);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 21px sans-serif";
      ctx.fillText("📓 家庭学習 評価結果シート（P" + entry.pageNo + "｜" + (entry.autoDetected ? "自動判別：" : "教科：") + (entry.subject || r.subject || "") + "）", rx + 16, 51);
      ctx.fillStyle = "#ffffff"; ctx.font = "14.5px sans-serif";
      ctx.fillText("5領域合計 " + (r.domain5Total != null ? r.domain5Total : "-") + " / 5000 ÷ 50 ＝ ランク " + (r.rank || 0) + " / 100（到達度：" + (r.attainmentLevel || "L1") + "）", rx + 16, 80);

      // メタ情報バー
      ctx.fillStyle = "#f1f5f9"; ctx.fillRect(rx, 104, rw, 64);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2; ctx.strokeRect(rx, 104, rw, 64);
      var authorParts = [m.school, [m.grade || r.gradeLabel || "", m.cls || "", m.num ? (m.num + "番") : ""].filter(Boolean).join(" "), m.name || "氏名未入力"].filter(Boolean);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 13.5px sans-serif";
      ctx.fillText("作成者：" + authorParts.join(" ／ ") + " ｜ 日時：" + (m.createdAt || fmtDateTime(new Date())), rx + 12, 128);
      ctx.font = "13px sans-serif"; ctx.fillStyle = "#334155";
      ctx.fillText(("概要：" + (m.bodySummary || entry.fileName || "")).slice(0, 62), rx + 12, 154);

      // 5領域評価カード（縦5段で見やすく収容）
      var items = getDomainItems(r);
      var domTop = 178, domH = 124, domGap = 8;
      for (var i = 0; i < 5; i++) {
        var ev = items[i] || {}, cy = domTop + i * (domH + domGap);
        var sc = Number(ev.score) || 0, maxSc = Number(ev.maxScore || 1000), pct = Math.max(0, Math.min(1, sc / maxSc));
        ctx.fillStyle = "#ffffff"; ctx.fillRect(rx, cy, rw, domH);
        ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.2; ctx.strokeRect(rx, cy, rw, domH);
        ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(rx, cy, 8, domH);

        ctx.fillStyle = "#0f172a"; ctx.font = "bold 14.5px sans-serif";
        ctx.fillText((ev.area || DOMAIN_META[i].full) + " [" + (ev.stepCode || ("Lv." + sc)) + "]", rx + 18, cy + 23);
        ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 14.5px sans-serif";
        ctx.fillText(sc + " / " + maxSc, rx + rw - 110, cy + 23);

        ctx.fillStyle = "#e2e8f0"; ctx.fillRect(rx + 18, cy + 31, rw - 32, 7);
        ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(rx + 18, cy + 31, Math.round((rw - 32) * pct), 7);

        ctx.fillStyle = "#0f172a"; ctx.font = "13px sans-serif";
        var cLines = wrapLines(ctx, ev.criterionBody || ev.text || "", rw - 32, 2);
        for (var cl = 0; cl < cLines.length; cl++) ctx.fillText(cLines[cl], rx + 18, cy + 56 + cl * 18);

        ctx.fillStyle = "#92400e"; ctx.font = "bold 12.5px sans-serif";
        var nLines = wrapLines(ctx, "▶ " + (ev.nextStepBody || ""), rw - 32, 2);
        for (var nl = 0; nl < nLines.length; nl++) ctx.fillText(nLines[nl], rx + 18, cy + 95 + nl * 16);
      }

      // 下段2列アドバイス
      var fy = 840, fh = 132, fw = Math.floor((rw - 10) / 2);
      ctx.fillStyle = "#fefce8"; ctx.fillRect(rx, fy, fw, fh);
      ctx.strokeStyle = "#eab308"; ctx.strokeRect(rx, fy, fw, fh);
      ctx.fillStyle = "#713f12"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("🔧 もっとこうすればよい・1行ヒント", rx + 10, fy + 24);
      ctx.font = "12.5px sans-serif";
      var a1 = wrapLines(ctx, r.scaffoldTemplate || r.improveAdvice || "", fw - 20, 4);
      for (var i1 = 0; i1 < a1.length; i1++) ctx.fillText(a1[i1], rx + 10, fy + 48 + i1 * 19);

      ctx.fillStyle = "#f0fdf4"; ctx.fillRect(rx + fw + 10, fy, fw, fh);
      ctx.strokeStyle = "#22c55e"; ctx.strokeRect(rx + fw + 10, fy, fw, fh);
      ctx.fillStyle = "#14532d"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("🚀 次のチャレンジ・問いの種", rx + fw + 20, fy + 24);
      ctx.font = "12.5px sans-serif";
      var a2 = wrapLines(ctx, r.nextQuestionSeed || r.questionSeed || r.challengeAdvice || "", fw - 20, 4);
      for (var i2 = 0; i2 < a2.length; i2++) ctx.fillText(a2[i2], rx + fw + 20, fy + 48 + i2 * 19);

      var bytes = canvasToJpegBytes(cvs, 0.78);
      cvs.width = 0; cvs.height = 0;
      return { jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH };
    });
  }

  function purgeBundleAttachments(reason, opts) {
    var o = opts || {};
    var had = false;
    var onlyPno = (typeof o.onlyPageNo === "number") ? o.onlyPageNo : null;
    if (onlyPno === null) revokeAllBlobUrls();
    if (state.lastBundle && Array.isArray(state.lastBundle.pages)) {
      state.lastBundle.pages.forEach(function (e) {
        if (!e) return;
        if (onlyPno !== null && Number(e.pageNo) !== onlyPno) return;
        if (e._blobUrl) {
          try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(e._blobUrl); } catch (_) {}
          e._blobUrl = "";
        }
        if (e.dataUrl) { e.dataUrl = ""; had = true; }
        if (e.evalResult && e.evalResult._p132ShotDataUrl) { e.evalResult._p132ShotDataUrl = ""; had = true; }
      });
      if (onlyPno === null && state.lastBundle.parentResult && state.lastBundle.parentResult._p132ShotDataUrl) {
        state.lastBundle.parentResult._p132ShotDataUrl = "";
        had = true;
      }
    }
    if (typeof document !== "undefined") {
      var selector = onlyPno !== null ? ("[data-p132-shot-wrap='" + onlyPno + "']") : "[data-p132-shot-wrap]";
      document.querySelectorAll(selector).forEach(function (wrap) {
        var img = wrap.querySelector("img");
        if (img) { img.removeAttribute("src"); img.remove(); had = true; }
        wrap.className = "v23-p132-purged-banner";
        wrap.innerHTML = "🔒 プライバシー保護のため、添付ファイルデータを自動削除しました（" + esc(reason || "保護") + "）";
      });
      if (onlyPno === null) {
        try {
          var fi = document.getElementById("v14-n-file");
          if (fi && fi.value) fi.value = "";
        } catch (_) {}
      }
    }
    var v19 = getV19();
    if (!o._fromV19 && v19 && typeof v19.purgeScreenshots === "function") {
      if (onlyPno !== null && Array.isArray(v19.state && v19.state.activeEvalShots)) {
        var idx19 = -1;
        for (var k = 0; k < v19.state.activeEvalShots.length; k++) {
          if (v19.state.activeEvalShots[k] && Number(v19.state.activeEvalShots[k].pageNo) === onlyPno) { idx19 = k; break; }
        }
        if (idx19 >= 0) v19.purgeScreenshots(reason, { onlyPageIndex: idx19, _fromV23: true });
      } else {
        v19.purgeScreenshots(reason, { includeStaged: true, _fromV23: true });
      }
    }
    if (had) {
      setProgressText("🔒 プライバシー保護のため、添付ファイルデータを自動削除しました（" + String(reason || "保護") + "）");
    }
    return had;
  }

  function setProgressText(txt) {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-v23-pdf-progress='1']").forEach(function (el) {
      el.style.display = txt ? "block" : "none";
      el.textContent = txt || "";
    });
  }

  function savePdfBytes(bytes, filename) {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return false;
    var u = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    var a = document.createElement("a");
    a.href = u; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { a.remove(); URL.revokeObjectURL(u); } catch (_) {}
    }, 3000);
    return true;
  }

  function downloadCombinedMultiPagePdf(bundleArg, opts) {
    var bundle = bundleArg || state.lastBundle;
    var o = opts || {};
    var v19 = getV19();
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length || !v19 || typeof v19.buildPdfFromJpegPages !== "function") {
      return Promise.resolve({ ok: false, reason: "no_bundle" });
    }
    if (state.isGeneratingPdf) return Promise.resolve({ ok: false, reason: "busy" });
    state.isGeneratingPdf = true;
    syncBundleMeta(bundle, bundle.parentResult);

    var subjLabel = bundle.isMultiSubject ? "複数教科" : ((bundle.meta && bundle.meta.subject) || "家庭学習");
    var pdfPages = [];
    setProgressText("📄 統合PDF（A4横・添付資料＋評価1枚完結）を作成中...");
    if (bundle.pages.length > 1) {
      pdfPages.push(renderSummaryCoverA4(bundle));
    }

    var idx = 0;
    function nextStep() {
      if (idx >= bundle.pages.length) {
        try {
          setProgressText("📄 全" + pdfPages.length + "ページを1つのPDFに結合中...");
          var bytes = v19.buildPdfFromJpegPages(pdfPages);
          var fn = "家庭学習_" + safeName(subjLabel) + "_全" + bundle.evaluatedCount + "ページ統合レポート.pdf";
          savePdfBytes(bytes, fn);
          state.isGeneratingPdf = false;
          if (typeof o.onlyPageNo === "number") {
            purgeBundleAttachments("PDF保存完了（P" + o.onlyPageNo + "）", { onlyPageNo: o.onlyPageNo });
          } else {
            purgeBundleAttachments("PDF保存完了", { includeStaged: true });
          }
          setProgressText("✅ 1つのPDF（全" + pdfPages.length + "ページ・A4横）を保存し、添付ファイルを自動削除しました：" + fn);
          return Promise.resolve({ ok: true, pages: pdfPages.length, filename: fn, bytesLength: bytes.length });
        } catch (err) {
          setProgressText("⚠️ PDF生成に失敗しました：" + (err && err.message ? err.message : String(err)));
          state.isGeneratingPdf = false;
          return Promise.resolve({ ok: false, error: String(err) });
        }
      }
      var entry = bundle.pages[idx++];
      setProgressText("📄 PDF生成中（添付＋評価1枚合成）...（" + idx + " / " + bundle.pages.length + " ページ目）");
      return renderCombinedSingleA4Page(entry, bundle).then(function (pg) {
        pdfPages.push(pg);
        return new Promise(function (res) { setTimeout(res, 25); }).then(nextStep);
      });
    }

    return nextStep();
  }

  function ensureBundleFallback() {
    if (state.lastBundle && Array.isArray(state.lastBundle.pages) && state.lastBundle.pages.length) return state.lastBundle;
    var v19 = getV19(), st = (v19 && v19.state) || {};
    var arr = Array.isArray(st.activeEvalResults) ? st.activeEvalResults : [];
    if (!arr.length) return null;
    var pages = arr.map(function (r, i) {
      var sh = (st.activeEvalShots && st.activeEvalShots[i]) || {};
      return {
        order: i + 1,
        pageNo: Number(sh.pageNo) || (i + 1),
        totalPages: arr.length,
        fileName: sh.fileName || ("ページ " + (i + 1)),
        kind: sh.kind || "pdf",
        dataUrl: sh.dataUrl || "",
        extractedText: "",
        subject: (r && r.subject) || "情報・総合・その他",
        autoDetected: !!(r && r._v23AutoSubject),
        evalResult: r
      };
    });
    state.lastBundle = buildAggregateSummary(pages, arr[0], st.evalMode || "per_page", arr.length, st.rangeText || "", (arr[0] && arr[0].subject) || "家庭学習");
    return state.lastBundle;
  }

  function bindCardButtons(rootEl, bundle) {
    rootEl.querySelectorAll("[data-v23-print-one]").forEach(function (b) {
      if (b._v23Bound) return; b._v23Bound = true;
      b.onclick = function () {
        var pno = Number(b.getAttribute("data-v23-print-one"));
        var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
        if (!ent) return;
        printMultiPageSheets(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), bundle.parentResult, { onlyPageNo: pno });
      };
    });
    rootEl.querySelectorAll("[data-v23-pdf-one]").forEach(function (b) {
      if (b._v23Bound) return; b._v23Bound = true;
      b.onclick = function () {
        var pno = Number(b.getAttribute("data-v23-pdf-one"));
        var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
        if (!ent) return;
        downloadCombinedMultiPagePdf(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), { onlyPageNo: pno });
      };
    });
    rootEl.querySelectorAll(".v14-n-speak-res-btn").forEach(function (b) {
      if (b._v23Bound) return; b._v23Bound = true;
      b.onclick = function () {
        var card = b.closest("[data-v23-page-card]");
        var pno = card ? Number(card.getAttribute("data-v23-page-card")) : 0;
        var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
        if (ent && SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
          SL.V18UniversalTTS.speakStudyEvaluation(ent.evalResult);
        }
      };
    });
  }

  function injectScrollReportIntoContainer(host, scopeId) {
    var bundle = ensureBundleFallback();
    if (!host || !bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    syncBundleMeta(bundle, bundle.parentResult);
    var pm = (bundle.parentResult && bundle.parentResult._p74Meta) || bundle.meta || {};
    var stamp = bundle.createdAt + "_" + bundle.evaluatedCount + "_" + (pm.name || "") + "_" + (pm.school || "");
    var existing = host.querySelector(".v23-p131-multipage-report");
    if (existing && existing.getAttribute("data-v23-stamp") === stamp) return;
    if (existing) existing.remove();

    var initialLimit = bundle.pages.length > 5 ? 3 : bundle.pages.length;
    var renderedCount = initialLimit;
    var renderedMap = {};
    for (var ri = 0; ri < initialLimit; ri++) {
      renderedMap[String(bundle.pages[ri].pageNo)] = true;
    }

    var wrap = document.createElement("div");
    wrap.innerHTML = buildScrollReportHtml(bundle, scopeId, { initialLimit: initialLimit });
    var sec = wrap.firstElementChild;
    if (!sec) return;
    sec.setAttribute("data-v23-stamp", stamp);
    host.appendChild(sec);

    var listEl = sec.querySelector(".v23-p131-scroll-list");
    var moreBar = sec.querySelector("[data-v23-more-bar='1']");
    var moreStat = sec.querySelector("[data-v23-more-stat='1']");
    var moreBtn = sec.querySelector("[data-v23-load-more]");

    function appendEntryCard(entry) {
      if (!entry || !listEl || renderedMap[String(entry.pageNo)]) return;
      renderedMap[String(entry.pageNo)] = true;
      var tmp = document.createElement("div");
      tmp.innerHTML = buildPageCardHtml(entry, scopeId, bundle);
      if (tmp.firstElementChild) {
        listEl.appendChild(tmp.firstElementChild);
        bindCardButtons(tmp.firstElementChild, bundle);
      }
    }

    function updateMoreBar() {
      var shown = Object.keys(renderedMap).length;
      var rem = Math.max(0, bundle.pages.length - shown);
      if (rem <= 0) {
        if (moreBar) moreBar.remove();
        return;
      }
      if (moreStat) moreStat.textContent = "現在 " + shown + " / " + bundle.pages.length + " ページ表示中（上のページ番号ボタンで任意のページへすぐ移動できます）";
      if (moreBtn) moreBtn.textContent = "▼ 次の" + Math.min(5, rem) + "ページを表示（残り" + rem + "ページ）";
    }

    if (moreBtn) {
      moreBtn.onclick = function () {
        var added = 0;
        for (var i = 0; i < bundle.pages.length && added < 5; i++) {
          var e = bundle.pages[i];
          if (!renderedMap[String(e.pageNo)]) {
            appendEntryCard(e);
            added++;
          }
        }
        renderedCount = Object.keys(renderedMap).length;
        updateMoreBar();
      };
    }

    sec.querySelectorAll("[data-v23-jump]").forEach(function (btn) {
      btn.onclick = function () {
        var targetId = btn.getAttribute("data-v23-jump");
        var pno = Number(btn.getAttribute("data-v23-jump-pno"));
        var el = document.getElementById(targetId);
        if (!el && pno) {
          var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
          if (ent) {
            appendEntryCard(ent);
            updateMoreBar();
            el = document.getElementById(targetId);
          }
        }
        if (el && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    });

    var pdfBtn = sec.querySelector("[data-v23-pdf-all='1']");
    if (pdfBtn) pdfBtn.onclick = function () { downloadCombinedMultiPagePdf(bundle); };
    var prAllBtn = sec.querySelector("[data-v23-print-all='1']");
    if (prAllBtn) prAllBtn.onclick = function () { printMultiPageSheets(bundle, bundle.parentResult); };
    bindCardButtons(sec, bundle);
  }

  function updatePdfButtonLabels() {
    if (typeof document === "undefined") return;
    var bundle = ensureBundleFallback();
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    document.querySelectorAll("[data-p127-pdf-btn='1']").forEach(function (b) {
      b.textContent = "📄 全" + bundle.evaluatedCount + "ページ統合PDF保存";
    });
  }

  function tickInject() {
    if (typeof document === "undefined" || state.tickBusy) return;
    state.tickBusy = true;
    try {
      ensureP132Styles();
      var popModal = document.getElementById("v14-p74-eval-popup");
      var popBody = popModal ? document.getElementById("v14-p74-popup-body") : null;
      if (popBody) {
        injectScrollReportIntoContainer(popBody, "v23-pop");
      } else {
        var inlWrap = document.getElementById("v14-p75-inline-result-wrap");
        if (inlWrap) injectScrollReportIntoContainer(inlWrap, "v23-inl");
      }
      updatePdfButtonLabels();
    } finally {
      state.tickBusy = false;
    }
  }

  function hookEvaluateStudyNote() {
    var iq = SL.V14StudyInquiry100;
    if (!iq || typeof iq.evaluateStudyNote !== "function") return false;
    if (iq.evaluateStudyNote._v23MultiWrapped) return true;
    var prev = iq.evaluateStudyNote;
    var wrapped = function (params) {
      if (state.inMultiEval) return prev.call(this, params);
      state.inMultiEval = true;
      try {
        return evaluateMultiPages(function (p) { return prev.call(iq, p); }, params);
      } finally {
        state.inMultiEval = false;
      }
    };
    wrapped._v23MultiWrapped = true;
    iq.evaluateStudyNote = wrapped;
    return true;
  }

  function hookV19DownloadPdf() {
    var v19 = getV19();
    if (!v19 || typeof v19.downloadEvaluationPdf !== "function") return false;
    if (v19.downloadEvaluationPdf._v23MultiWrapped) return true;
    var orig = v19.downloadEvaluationPdf;
    var wrapped = function (evalObj) {
      var bundle = (evalObj && evalObj._v23MultiPage) || state.lastBundle;
      if (bundle && Array.isArray(bundle.pages) && bundle.pages.length >= 2) {
        return downloadCombinedMultiPagePdf(bundle);
      }
      return orig.call(v19, evalObj);
    };
    wrapped._v23MultiWrapped = true;
    v19.downloadEvaluationPdf = wrapped;
    return true;
  }

  function initHooks() {
    hookEvaluateStudyNote();
    hookV19DownloadPdf();
    tickInject();
  }

  function bindV23AutoPurgeGuards() {
    if (typeof document === "undefined" || G.__slV23PurgeBound) return;
    G.__slV23PurgeBound = true;
    document.addEventListener("click", function (ev) {
      var t = ev && ev.target;
      if (!t) return;
      if (t.id === "v14-p74-eval-popup") { purgeBundleAttachments("評価画面を閉じた", { includeStaged: true }); return; }
      if (!t.closest) return;
      if (t.closest("#v14-p74-close-btn") || t.closest("#v14-pk-close") || t.closest(".v14-pk-tab") || t.closest("#v19-p127-growth-btn") || t.closest("[id^=hs-go-]") || t.closest("[data-v21-strip-go]") || t.closest("[data-v21-go-input]")) {
        purgeBundleAttachments("別画面へ移動", { includeStaged: true });
      }
    }, true);
    document.addEventListener("keydown", function (ev) {
      if (ev && ev.key === "Escape" && document.getElementById("v14-p74-eval-popup")) {
        purgeBundleAttachments("評価画面を閉じた(Esc)", { includeStaged: true });
      }
    }, true);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") purgeBundleAttachments("タブ切替/非表示", { includeStaged: true });
    });
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", function () { purgeBundleAttachments("ページ離脱", { includeStaged: true }); });
      window.addEventListener("beforeunload", function () { purgeBundleAttachments("ページ終了", { includeStaged: true }); });
      window.addEventListener("hashchange", function () { purgeBundleAttachments("画面遷移", { includeStaged: true }); });
      window.addEventListener("popstate", function () { purgeBundleAttachments("ブラウザ移動", { includeStaged: true }); });
    }
  }

  if (typeof document !== "undefined") {
    initHooks();
    bindV23AutoPurgeGuards();
    var iv = setInterval(initHooks, 800);
    if (iv && iv.unref) iv.unref();
  } else {
    initHooks();
  }

  SL.V23HomeStudyMultiPageReportPdf = {
    _ver: 2,
    state: state,
    resolveTargetPages: resolveTargetPages,
    resolvePageSubject: resolvePageSubject,
    buildScrollReportHtml: buildScrollReportHtml,
    buildMultiPagePrintHtml: buildMultiPagePrintHtml,
    printMultiPageSheets: printMultiPageSheets,
    downloadCombinedMultiPagePdf: downloadCombinedMultiPagePdf,
    renderCombinedSingleA4Page: renderCombinedSingleA4Page,
    purgeBundleAttachments: purgeBundleAttachments,
    syncBundleMeta: syncBundleMeta,
    ensureP132Styles: ensureP132Styles,
    initHooks: initHooks,
    tickInject: tickInject
  };
})();
