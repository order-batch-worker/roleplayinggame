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
    isScrolling: false,
    scrollTimer: null,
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
    return ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
  }

  function cleanTextSafe(raw) {
    var iq = SL.V14StudyInquiry100;
    var t = String(raw || "");
    if (!t.trim()) return "";
    if (iq && typeof iq.sanitizeExtractedText === "function") return iq.sanitizeExtractedText(t);
    return t.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g, "").trim();
  }

  function resolvePageSubject(selectedSubj, pg, prevDetected) {
    var iq = SL.V14StudyInquiry100;
    var avail = getAvailableSubjects();
    var cleanPgTxt = cleanTextSafe((pg && pg.extractedText) || "");
    var cleanOcrTxt = cleanTextSafe((pg && pg.ocrText) || "");
    var comp = null;

    var isUnfixedMode = (!selectedSubj || selectedSubj === "複数教科");
    if (iq && typeof iq.detectSubjectComprehensive === "function") {
      comp = iq.detectSubjectComprehensive({
        extractedText: cleanPgTxt,
        ocrText: cleanOcrTxt,
        fileName: String((pg && pg.fileName) || ""),
        imageMetrics: (pg && pg.imageMetrics) || null,
        availableSubjects: avail,
        fallbackSubject: isUnfixedMode ? "" : selectedSubj
      });
    } else if (iq && typeof iq.detectSubjectFromText === "function") {
      var detFallback = iq.detectSubjectFromText((cleanPgTxt + "\n" + cleanOcrTxt).trim(), String((pg && pg.fileName) || ""), avail);
      if (detFallback) comp = { subject: detFallback, autoDetected: true, needsSubjectConfirm: false };
    }

    // ページ内容から明確に教科が判定できた場合は、フォーム側の教科よりページ内容を優先
    if (comp && comp.autoDetected && comp.subject) {
      return { subject: comp.subject, autoDetected: true, needsSubjectConfirm: false };
    }
    if (pg && pg.detectedSubject && pg.detectedSubject !== "複数教科") {
      return { subject: pg.detectedSubject, autoDetected: true, needsSubjectConfirm: false };
    }
    if (!isUnfixedMode) {
      return { subject: selectedSubj, autoDetected: false, needsSubjectConfirm: !!(comp && comp.needsSubjectConfirm) };
    }
    // 未選択・複数教科モードでテキスト判別できない手書きページへ前ページ教科や勝手な教科を伝染させない（空欄維持）
    return {
      subject: (comp && comp.subject) ? comp.subject : "",
      autoDetected: false,
      needsSubjectConfirm: true
    };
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
    var bodyRaw = cleanTextSafe(entry.extractedText || "").replace(/\s+/g, " ").trim();
    var bodySum = bodyRaw.length > 90 ? (bodyRaw.slice(0, 89) + "…") : bodyRaw;
    var existing = r._p74Meta || {};
    var cleanExistingBody = cleanTextSafe(existing.bodySummary || "");
    var cleanPmBody = cleanTextSafe(pm.bodySummary || "");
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
      bodySummary: bodySum || cleanExistingBody || cleanPmBody || (entry.dataUrl ? "（手書きノート画像から解析）" : ""),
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
    var mode = st.evalMode || "per_page";
    var attachMode = !params || params.submitMode !== "text";
    var selectedSubj = String((params && params.subject) || "情報・総合・その他");

    // 単一ページでも「複数教科」が選ばれていれば本文から自動判別する
    if (!attachMode || staged.length < 2) {
      state.lastBundle = null;
      var effParams = params;
      if (attachMode && staged[0] && staged[0].imageMetrics && !staged[0].imageMetrics.isDocumentAttachment) {
        effParams = Object.assign({}, params, { imageMetrics: staged[0].imageMetrics });
      }
      if (selectedSubj === "複数教科") {
        var oneTxt = String((params && (params.attachedText || params.studyBody)) || "");
        var oneDet = resolvePageSubject("複数教科", { extractedText: oneTxt, fileName: (staged[0] && staged[0].fileName) || "" }, "");
        effParams = Object.assign({}, params, { subject: oneDet.subject });
        var oneRes = prevEval(effParams);
        oneRes.subject = oneDet.subject;
        oneRes._v23AutoSubject = !!oneDet.autoDetected;
        if (staged[0] && staged[0].dataUrl && isArchiveEnabled()) {
          saveImageToArchive({ subject: oneRes.subject, rank: oneRes.rank, attainmentLevel: oneRes.attainmentLevel, pageNo: 1, fileName: staged[0].fileName, grade: oneRes.gradeLabel }, staged[0].dataUrl).then(refreshArchiveButtonCount);
        }
        return oneRes;
      }
      var singleRes = prevEval(effParams);
      if (attachMode && staged[0] && staged[0].dataUrl && isArchiveEnabled()) {
        saveImageToArchive({ subject: singleRes.subject, rank: singleRes.rank, attainmentLevel: singleRes.attainmentLevel, pageNo: 1, fileName: staged[0].fileName, grade: singleRes.gradeLabel }, staged[0].dataUrl).then(refreshArchiveButtonCount);
      }
      return singleRes;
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
      var mergedPgText = [cleanTextSafe(pg.extractedText || ""), cleanTextSafe(pg.ocrText || "")].filter(Boolean).join("\n");
      var pParams = Object.assign({}, params, {
        subject: sInfo.subject,
        attachedText: mergedPgText,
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
        extractedText: cleanTextSafe(pg.extractedText || ""),
        ocrText: cleanTextSafe(pg.ocrText || ""),
        subject: sInfo.subject,
        autoDetected: sInfo.autoDetected,
        needsSubjectConfirm: !!sInfo.needsSubjectConfirm,
        imageMetrics: pg.imageMetrics || null,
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
      var mainSubj = (!selectedSubj || selectedSubj === "複数教科") ? (bd.length === 1 && bd[0].subject !== "未選択" ? bd[0].subject : "") : selectedSubj;
      mainRes = prevEval(Object.assign({}, params, {
        subject: mainSubj,
        attachedText: mergedTxt || params.attachedText || "",
        imageMetrics: mergedMetrics || params.imageMetrics || null
      }));
      if (!selectedSubj || selectedSubj === "複数教科") mainRes.subject = (bd.length === 1 && bd[0].subject === "未選択") ? "" : ("複数教科（" + bdText + "）");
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
      if (!selectedSubj || selectedSubj === "複数教科") mainRes.subject = (bd.length === 1 && bd[0].subject === "未選択") ? "" : ("複数教科（" + bdText + "）");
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
    archiveBundlePagesAsync(bundle);

    return mainRes;
  }


  function fnv1a32Pw(str) {
    var t = String(str || ""), h = 2166136261;
    for (var i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return h >>> 0;
  }

  function verifyDeletePassword(input) {
    var t = String(input == null ? "" : input);
    return t.length === 14 && fnv1a32Pw(t) === 2367957472;
  }

  function requestDeletePassword(actionLabel, onAuthorized, onCancel) {
    if (typeof document === "undefined" || !document.body) {
      if (typeof onCancel === "function") onCancel();
      return;
    }
    var prev = document.getElementById("v23-p132d-pw-modal");
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
    var ov = document.createElement("div");
    ov.id = "v23-p132d-pw-modal";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483640;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML =
      '<div style="width:min(440px,94vw);background:#0f172a;color:#f8fafc;border:2px solid #f59e0b;border-radius:14px;padding:20px 22px;box-shadow:0 16px 40px rgba(0,0,0,.6);font-size:15.5px;">' +
        '<div style="font-size:19px;font-weight:900;color:#fef08a;margin-bottom:8px;">🔒 パスワードの確認</div>' +
        '<div style="color:#e2e8f0;line-height:1.6;margin-bottom:12px;">「' + esc(actionLabel || "削除") + '」を実行するにはパスワードを入力してください。</div>' +
        '<input id="v23-p132d-pw-input" type="password" autocomplete="off" placeholder="パスワードを入力" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:16px;font-weight:700;">' +
        '<div id="v23-p132d-pw-err" style="min-height:22px;margin-top:6px;color:#fca5a5;font-size:14px;font-weight:700;"></div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:10px;">' +
          '<button type="button" id="v23-p132d-pw-cancel" style="padding:9px 16px;border-radius:8px;border:1.5px solid #94a3b8;background:#334155;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">キャンセル</button>' +
          '<button type="button" id="v23-p132d-pw-ok" style="padding:9px 18px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:15px;font-weight:900;cursor:pointer;">実行する</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector("#v23-p132d-pw-input");
    var err = ov.querySelector("#v23-p132d-pw-err");
    function close(canceled) {
      ov.remove();
      document.removeEventListener("keydown", onKey);
      if (canceled && typeof onCancel === "function") onCancel();
    }
    function submit() {
      var val = inp ? inp.value : "";
      if (verifyDeletePassword(val)) {
        close(false);
        if (typeof onAuthorized === "function") onAuthorized();
      } else {
        if (err) err.textContent = "パスワードが違います。もう一度入力してください。";
        if (inp) { inp.value = ""; inp.focus(); }
      }
    }
    function onKey(ev) {
      if (ev.key === "Escape") close(true);
      else if (ev.key === "Enter") submit();
    }
    document.addEventListener("keydown", onKey);
    ov.onclick = function (ev) { if (ev.target === ov) close(true); };
    var bc = ov.querySelector("#v23-p132d-pw-cancel"); if (bc) bc.onclick = function () { close(true); };
    var bo = ov.querySelector("#v23-p132d-pw-ok"); if (bo) bo.onclick = submit;
    if (inp) inp.focus();
  }

  var ARCHIVE_PREF_KEY = "sl_v23_archive_images_v1";
  var ARCHIVE_DB_NAME = "sl_home_study_img_archive_v1";
  var ARCHIVE_STORE = "images";
  var archiveDbPromise = null;

  function isArchiveEnabled() {
    if (typeof indexedDB === "undefined") return false;
    try {
      if (typeof localStorage !== "undefined" && localStorage.getItem(ARCHIVE_PREF_KEY) === "0") return false;
    } catch (_) {}
    return true;
  }

  function setArchiveEnabled(flag) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(ARCHIVE_PREF_KEY, flag ? "1" : "0");
    } catch (_) {}
  }

  function openArchiveDb() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (archiveDbPromise) return archiveDbPromise;
    archiveDbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(ARCHIVE_DB_NAME, 1);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(ARCHIVE_STORE)) {
            var st = db.createObjectStore(ARCHIVE_STORE, { keyPath: "id" });
            st.createIndex("createdAt", "createdAt", { unique: false });
            st.createIndex("subject", "subject", { unique: false });
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { archiveDbPromise = null; resolve(null); };
      } catch (_) {
        archiveDbPromise = null;
        resolve(null);
      }
    });
    return archiveDbPromise;
  }

  function compressDataUrlToArchiveBlob(dataUrl) {
    return new Promise(function (resolve) {
      if (!dataUrl || typeof Blob === "undefined") { resolve(null); return; }
      if (typeof document === "undefined" || typeof Image === "undefined") {
        try {
          var b64 = String(dataUrl.split(",")[1] || "");
          var bin = atob(b64), u8 = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          resolve(new Blob([u8], { type: "image/jpeg" }));
        } catch (_) { resolve(null); }
        return;
      }
      var im = new Image();
      im.onload = function () {
        try {
          var maxDim = 960;
          var w = im.naturalWidth || 1, h = im.naturalHeight || 1;
          var sc = Math.min(1, maxDim / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
          var cvs = document.createElement("canvas");
          cvs.width = cw; cvs.height = ch;
          var ctx = cvs.getContext("2d");
          ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(im, 0, 0, cw, ch);
          if (typeof cvs.toBlob === "function") {
            cvs.toBlob(function (blob) {
              cvs.width = 0; cvs.height = 0;
              resolve(blob || null);
            }, "image/jpeg", 0.62);
          } else {
            var bytes = canvasToJpegBytes(cvs, 0.62);
            cvs.width = 0; cvs.height = 0;
            resolve(new Blob([bytes], { type: "image/jpeg" }));
          }
        } catch (_) { resolve(null); }
      };
      im.onerror = function () { resolve(null); };
      im.src = dataUrl;
    });
  }

  function saveImageToArchive(meta, dataUrl) {
    if (!isArchiveEnabled() || !dataUrl) return Promise.resolve(null);
    return Promise.all([openArchiveDb(), compressDataUrlToArchiveBlob(dataUrl)]).then(function (pair) {
      var db = pair[0], blob = pair[1];
      if (!db || !blob) return null;
      var now = new Date();
      var ymd = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
      var id = "arc_" + now.getTime() + "_" + Math.floor(Math.random() * 100000);
      var rec = {
        id: id,
        createdAt: now.toISOString(),
        date: ymd,
        subject: String((meta && meta.subject) || "情報・総合・その他"),
        rank: Number((meta && meta.rank) || 0),
        attainmentLevel: String((meta && meta.attainmentLevel) || "L1"),
        pageNo: Number((meta && meta.pageNo) || 1),
        fileName: String((meta && meta.fileName) || "ノート画像"),
        name: String((meta && meta.name) || ""),
        grade: String((meta && meta.grade) || ""),
        bytes: blob.size || 0,
        blob: blob
      };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readwrite");
          tx.objectStore(ARCHIVE_STORE).put(rec);
          tx.oncomplete = function () { resolve({ id: id, bytes: rec.bytes }); };
          tx.onerror = function () { resolve(null); };
        } catch (_) { resolve(null); }
      });
    });
  }

  function updateArchiveSubject(id, subject, rank, attainmentLevel) {
    if (!id || !isArchiveEnabled()) return Promise.resolve(false);
    return openArchiveDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readwrite");
          var st = tx.objectStore(ARCHIVE_STORE);
          var req = st.get(id);
          req.onsuccess = function () {
            var rec = req.result;
            if (!rec) { resolve(false); return; }
            rec.subject = subject;
            if (rank != null) rec.rank = Number(rank) || 0;
            if (attainmentLevel) rec.attainmentLevel = attainmentLevel;
            st.put(rec);
          };
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (_) { resolve(false); }
      });
    });
  }

  function listArchiveRecords() {
    if (typeof indexedDB === "undefined") return Promise.resolve([]);
    return openArchiveDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readonly");
          var req = tx.objectStore(ARCHIVE_STORE).getAll();
          req.onsuccess = function () {
            var arr = Array.isArray(req.result) ? req.result : [];
            arr.sort(function (a, b) { return String(b.createdAt || "").localeCompare(String(a.createdAt || "")); });
            resolve(arr);
          };
          req.onerror = function () { resolve([]); };
        } catch (_) { resolve([]); }
      });
    });
  }

  function deleteArchiveRecord(id, password) {
    if (!verifyDeletePassword(password)) return Promise.resolve({ ok: false, reason: "invalid_password" });
    return openArchiveDb().then(function (db) {
      if (!db) return { ok: false, reason: "no_db" };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readwrite");
          tx.objectStore(ARCHIVE_STORE).delete(id);
          tx.oncomplete = function () { resolve({ ok: true }); };
          tx.onerror = function () { resolve({ ok: false }); };
        } catch (_) { resolve({ ok: false }); }
      });
    });
  }

  function clearAllArchiveRecords(password) {
    if (!verifyDeletePassword(password)) return Promise.resolve({ ok: false, reason: "invalid_password" });
    return openArchiveDb().then(function (db) {
      if (!db) return { ok: false, reason: "no_db" };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readwrite");
          tx.objectStore(ARCHIVE_STORE).clear();
          tx.oncomplete = function () { resolve({ ok: true }); };
          tx.onerror = function () { resolve({ ok: false }); };
        } catch (_) { resolve({ ok: false }); }
      });
    });
  }

  function scheduleIdleWork(fn, delayMs) {
    var wait = Math.max(80, delayMs || 200);
    if (typeof requestIdleCallback === "function") {
      setTimeout(function () {
        requestIdleCallback(function () { fn(); }, { timeout: 900 });
      }, wait);
    } else {
      setTimeout(fn, wait);
    }
  }

  function downsizeEntryMemoryFromBlob(entry, blob) {
    if (!entry || !blob || !entry.dataUrl || entry.dataUrl.length <= 180000) return;
    try {
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        var compactUrl = URL.createObjectURL(blob);
        var oldUrl = entry._blobUrl;
        entry._blobUrl = compactUrl;
        state.blobUrls.push(compactUrl);
        if (typeof document !== "undefined") {
          document.querySelectorAll("[data-p132-shot-img='" + entry.pageNo + "']").forEach(function (im) {
            if (im.getAttribute("src") !== compactUrl) im.setAttribute("src", compactUrl);
          });
        }
        if (oldUrl && oldUrl !== compactUrl && typeof URL.revokeObjectURL === "function") {
          setTimeout(function () { try { URL.revokeObjectURL(oldUrl); } catch (_) {} }, 1000);
        }
      }
      if (typeof FileReader === "function") {
        var fr = new FileReader();
        fr.onload = function () {
          if (typeof fr.result === "string" && fr.result.length > 0 && fr.result.length < entry.dataUrl.length) {
            entry.dataUrl = fr.result;
          }
        };
        fr.readAsDataURL(blob);
      }
    } catch (_) {}
  }

  function archiveBundlePagesAsync(bundle) {
    if (!isArchiveEnabled() || !bundle || !Array.isArray(bundle.pages)) return;
    var domProf = readDomProfileFallback();
    var idx = 0;
    function step() {
      if (idx >= bundle.pages.length) { refreshArchiveButtonCount(); return; }
      if (state.isScrolling) {
        setTimeout(step, 380);
        return;
      }
      var e = bundle.pages[idx++];
      if (!e || !e.dataUrl || e._archiveId) { scheduleIdleWork(step, 60); return; }
      var r = e.evalResult || {};
      Promise.all([openArchiveDb(), compressDataUrlToArchiveBlob(e.dataUrl)]).then(function (pair) {
        var db = pair[0], blob = pair[1];
        if (!db || !blob) { scheduleIdleWork(step, 220); return; }
        var now = new Date();
        var ymd = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
        var id = "arc_" + now.getTime() + "_" + Math.floor(Math.random() * 100000);
        var rec = {
          id: id,
          createdAt: now.toISOString(),
          date: ymd,
          subject: String(e.subject || r.subject || "情報・総合・その他"),
          rank: Number(r.rank || 0),
          attainmentLevel: String(r.attainmentLevel || "L1"),
          pageNo: Number(e.pageNo || idx),
          fileName: String(e.fileName || ("P" + idx)),
          name: String(domProf.name || (bundle.meta && bundle.meta.name) || ""),
          grade: String(domProf.grade || r.gradeLabel || ""),
          bytes: blob.size || 0,
          blob: blob
        };
        try {
          var tx = db.transaction(ARCHIVE_STORE, "readwrite");
          tx.objectStore(ARCHIVE_STORE).put(rec);
          tx.oncomplete = function () {
            e._archiveId = id;
            downsizeEntryMemoryFromBlob(e, blob);
            scheduleIdleWork(step, 240);
          };
          tx.onerror = function () { scheduleIdleWork(step, 240); };
        } catch (_) {
          scheduleIdleWork(step, 240);
        }
      });
    }
    scheduleIdleWork(step, 700);
  }

  function refreshArchiveButtonCount() {
    if (typeof document === "undefined" || typeof indexedDB === "undefined") return;
    listArchiveRecords().then(function (arr) {
      var btn = document.getElementById("v23-p132d-archive-btn");
      if (!btn) return;
      var mb = (arr.reduce(function (a, x) { return a + (Number(x.bytes) || 0); }, 0) / (1024 * 1024)).toFixed(1);
      btn.textContent = "🖼️ 保存済みノート一覧（" + arr.length + "枚・" + mb + "MB）";
    });
  }

  function openArchiveGalleryModal() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById("v23-p132d-archive-modal") || document.createElement("div");
    ov.id = "v23-p132d-archive-modal";
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483620;background:rgba(2,6,23,.92);display:flex;align-items:center;justify-content:center;padding:10px;";
    var modalUrls = [];
    function cleanupUrls() {
      while (modalUrls.length) {
        var u = modalUrls.pop();
        try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(u); } catch (_) {}
      }
    }
    function closeModal() {
      cleanupUrls();
      ov.remove();
      document.removeEventListener("keydown", onEsc);
    }
    function onEsc(ev) {
      if (ev.key === "Escape" && !document.getElementById("v23-p132d-pw-modal")) closeModal();
    }
    document.addEventListener("keydown", onEsc);
    ov.onclick = function (ev) { if (ev.target === ov) closeModal(); };

    var filterSubj = "ALL";
    function renderModal() {
      listArchiveRecords().then(function (all) {
        cleanupUrls();
        var totalBytes = all.reduce(function (a, x) { return a + (Number(x.bytes) || 0); }, 0);
        var totalMb = (totalBytes / (1024 * 1024)).toFixed(2);
        var filtered = filterSubj === "ALL" ? all : all.filter(function (x) { return x.subject === filterSubj; });
        var subjs = getAvailableSubjects();
        var enabled = isArchiveEnabled();

        var gridHtml = filtered.length
          ? filtered.slice(0, 60).map(function (rec) {
              var u = (rec.blob && typeof URL !== "undefined" && URL.createObjectURL) ? URL.createObjectURL(rec.blob) : "";
              if (u) modalUrls.push(u);
              var kb = Math.max(1, Math.round((rec.bytes || 0) / 1024));
              return (
                '<div style="background:#1e293b;border:1.5px solid #475569;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13.5px;color:#e0f2fe;">' +
                    '<span style="font-weight:800;color:#fef08a;">' + esc(rec.date || "") + '｜' + esc(rec.subject || "") + '</span>' +
                    '<span style="color:#93c5fd;font-weight:700;">R' + (rec.rank || 0) + ' ' + esc(rec.attainmentLevel || "") + '</span>' +
                  '</div>' +
                  (u ? ('<img data-arc-zoom="' + esc(u) + '" data-arc-cap="' + esc((rec.date || "") + "｜" + (rec.subject || "") + "｜ランク" + (rec.rank || 0) + "｜" + (rec.fileName || "")) + '" loading="lazy" src="' + esc(u) + '" style="width:100%;height:190px;object-fit:contain;background:#0f172a;border-radius:6px;cursor:zoom-in;">') : '') +
                  '<div style="font-size:12.5px;color:#cbd5e1;display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                    '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(rec.fileName || "") + '（' + kb + 'KB）</span>' +
                    '<button type="button" data-arc-del="' + esc(rec.id) + '" style="padding:4px 9px;border-radius:6px;border:1px solid #f87171;background:#7f1d1d;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;flex-shrink:0;">🔒 削除</button>' +
                  '</div>' +
                '</div>'
              );
            }).join("")
          : '<div style="grid-column:1 / -1;padding:28px;text-align:center;color:#cbd5e1;font-size:16px;">保存されているノート画像はありません。添付資料を評価すると自動でここに保存されます。</div>';

        var closeStyle = "padding:10px 22px;border-radius:10px;border:2px solid #fca5a5;background:#dc2626;color:#fff;font-size:16px;font-weight:900;cursor:pointer;";
        ov.innerHTML =
          '<div style="width:96vw;max-width:1600px;height:94vh;display:flex;flex-direction:column;background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;padding:18px 22px;box-sizing:border-box;font-size:16px;">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1.5px solid rgba(148,163,184,.35);flex-shrink:0;">' +
              '<div>' +
                '<strong style="font-size:21px;color:#fef08a;">🖼️ 保存済みノート写真アルバム（IndexedDB・3年保存対応）</strong>' +
                '<div style="font-size:14.5px;color:#bae6fd;margin-top:4px;">保存中：' + all.length + ' 枚 ／ 使用量：' + totalMb + ' MB（1枚約80KB圧縮・3年間毎日1枚＝約1,100枚で約90MB目安｜削除はパスワード保護）</div>' +
              '</div>' +
              '<button type="button" id="v23-arc-close-top" style="' + closeStyle + '">✕ 画面を閉じる</button>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:12px 0;flex-shrink:0;">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                '<label style="font-size:15px;font-weight:700;">教科で絞り込み：</label>' +
                '<select id="v23-arc-subj-filter" style="padding:7px 12px;border-radius:8px;border:1.5px solid #38bdf8;background:#1e293b;color:#f8fafc;font-size:15px;font-weight:700;">' +
                  '<option value="ALL"' + (filterSubj === "ALL" ? " selected" : "") + '>すべての教科（' + all.length + '枚）</option>' +
                  subjs.map(function (sj) { return '<option value="' + esc(sj) + '"' + (filterSubj === sj ? " selected" : "") + '>' + esc(sj) + '</option>'; }).join("") + '<option value=""' + (!entry.subject ? ' selected' : '') + '></option>' +
                '</select>' +
                '<label style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:8px;background:#1e293b;border:1px solid #475569;font-size:14.5px;cursor:pointer;">' +
                  '<input type="checkbox" id="v23-arc-toggle"' + (enabled ? " checked" : "") + '> 提出ノート画像を端末に残す（OFF切替はパスワード必須）' +
                '</label>' +
              '</div>' +
              (all.length ? '<button type="button" id="v23-arc-clear-all" style="padding:8px 14px;border-radius:8px;border:1px solid #f87171;background:#991b1b;color:#fff;font-size:14px;font-weight:800;cursor:pointer;">🔒 保存画像をすべて削除</button>' : '') +
            '</div>' +
            '<div style="flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;align-content:start;">' + gridHtml + '</div>' +
            '<div style="display:flex;justify-content:flex-end;margin-top:12px;flex-shrink:0;"><button type="button" id="v23-arc-close-btm" style="' + closeStyle + '">✕ 画面を閉じる</button></div>' +
          '</div>';

        var c1 = ov.querySelector("#v23-arc-close-top"); if (c1) c1.onclick = closeModal;
        var c2 = ov.querySelector("#v23-arc-close-btm"); if (c2) c2.onclick = closeModal;
        var sf = ov.querySelector("#v23-arc-subj-filter");
        if (sf) sf.onchange = function () { filterSubj = sf.value; renderModal(); };
        var tg = ov.querySelector("#v23-arc-toggle");
        if (tg) tg.onchange = function () {
          if (tg.checked) { setArchiveEnabled(true); return; }
          tg.checked = true;
          requestDeletePassword("ノート画像の自動保存をOFFにする", function () {
            setArchiveEnabled(false);
            tg.checked = false;
          });
        };
        var ca = ov.querySelector("#v23-arc-clear-all");
        if (ca) ca.onclick = function () {
          requestDeletePassword("保存済みのノート画像（" + all.length + "枚）をすべて削除", function () {
            openArchiveDb().then(function (db) {
              if (!db) return;
              var tx = db.transaction(ARCHIVE_STORE, "readwrite");
              tx.objectStore(ARCHIVE_STORE).clear();
              tx.oncomplete = function () { refreshArchiveButtonCount(); renderModal(); };
            });
          });
        };
        ov.querySelectorAll("[data-arc-del]").forEach(function (b) {
          b.onclick = function () {
            var targetId = b.getAttribute("data-arc-del");
            requestDeletePassword("このノート画像を個別削除", function () {
              openArchiveDb().then(function (db) {
                if (!db) return;
                var tx = db.transaction(ARCHIVE_STORE, "readwrite");
                tx.objectStore(ARCHIVE_STORE).delete(targetId);
                tx.oncomplete = function () { refreshArchiveButtonCount(); renderModal(); };
              });
            });
          };
        });
        ov.querySelectorAll("[data-arc-zoom]").forEach(function (imEl) {
          imEl.onclick = function () {
            var z = document.createElement("div");
            z.style.cssText = "position:fixed;inset:0;z-index:2147483630;background:rgba(2,6,23,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:10px;";
            z.innerHTML = '<div style="color:#fef08a;font-size:17px;font-weight:800;">' + esc(imEl.getAttribute("data-arc-cap") || "") + '</div><img src="' + esc(imEl.getAttribute("data-arc-zoom")) + '" style="max-width:94vw;max-height:82vh;object-fit:contain;border-radius:8px;border:2px solid #38bdf8;"><button type="button" style="' + closeStyle + '">✕ 閉じる</button>';
            z.onclick = function () { z.remove(); };
            document.body.appendChild(z);
          };
        });
      });
    }
    if (!ov.parentNode) document.body.appendChild(ov);
    renderModal();
  }

  function ensureP132Styles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById("v23-p132-style")) return;
    var st = document.createElement("style");
    st.id = "v23-p132-style";
    st.textContent =
      "#v14-p74-eval-popup{backdrop-filter:none !important;}" +
      "#v14-p74-eval-popup .v14-p75-panel{padding:20px 24px !important;font-size:16px !important;overflow-y:auto !important;-webkit-overflow-scrolling:touch;will-change:scroll-position;box-shadow:none !important;background:#0f172a !important;}" +
      "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{font-size:15.5px !important;line-height:1.65 !important;}" +
      ".v23-p131-multipage-report{font-size:16px;line-height:1.6;}" +
      ".v23-p131-scroll-list{overflow:visible !important;max-height:none !important;}" +
      ".v23-p132-page-sheet{margin-top:18px;padding:16px 18px;border-radius:14px;background:#111827;border:2px solid rgba(56,189,248,.58);box-shadow:none;contain:layout style paint;content-visibility:auto;contain-intrinsic-size:auto 640px;}" +
      ".v23-p132-page-hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;margin-bottom:12px;border-bottom:1.5px solid rgba(148,163,184,.35);}" +
      ".v23-p132-chip{padding:6px 12px;border-radius:999px;border:1.5px solid #38bdf8;background:#1e293b;color:#f8fafc;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap;}" +
      ".v23-p132-chip:hover{background:#0284c7;}" +
      ".v23-p132-mini-btn{padding:7px 14px;border-radius:8px;font-size:14px;font-weight:800;cursor:pointer;border:1.5px solid;}" +
      ".v23-p132-subj-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:#312e81;border:1px solid #818cf8;color:#e0e7ff;font-size:13.5px;font-weight:800;}" +
      ".v23-p132-thumb{margin:0;text-align:center;background:rgba(2,6,23,.55);border-radius:10px;padding:10px;border:1px solid rgba(148,163,184,.38);}" +
      ".v23-p132-thumb img{max-width:100%;max-height:460px;border-radius:6px;border:1px solid rgba(148,163,184,.4);object-fit:contain;}" +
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
    var availSubjs = getAvailableSubjects();
    var subjOptsHtml = availSubjs.map(function (sj) {
      return '<option value="' + esc(sj) + '"' + (sj === subj ? ' selected' : '') + '>' + esc(sj) + '</option>';
    }).join("") + '<option value=""' + (!entry.subject ? ' selected' : '') + '></option>';
    var badgeLabel = entry.autoDetected
      ? ("自動判別：" + esc(subj))
      : (entry.needsSubjectConfirm ? "⚠️ 教科要確認・手書き（教科を選択可）" : ("教科：" + esc(subj)));
    var selBorder = entry.needsSubjectConfirm ? "#facc15" : "#818cf8";
    var subjBadge =
      '<span class="v23-p132-subj-badge">' + badgeLabel + '</span>' +
      '<label style="display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#e0e7ff;">' +
        '<span>教科変更：</span>' +
        '<select data-v23-page-subj="' + entry.pageNo + '" title="リストから教科を選び直すと自動で再評価します" style="padding:4px 9px;border-radius:8px;border:2px solid ' + selBorder + ';background:#1e1b4b;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;">' + subjOptsHtml + '</select>' +
      '</label>';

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
      ? ('<div class="v23-p132-thumb" data-p132-shot-wrap="' + entry.pageNo + '"><div style="font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;">📎 添付資料 P' + entry.pageNo + (isArchiveEnabled() ? '（端末アルバムに自動保存）' : '（保存・印刷・移動で自動削除）') + '</div><img data-p132-shot-img="' + entry.pageNo + '" loading="lazy" decoding="async" src="' + esc(imgSrc) + '" alt="P' + entry.pageNo + '"></div>')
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
      ? ('<div data-v23-breakdown="1" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14.5px;color:#e0f2fe;">' +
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
    var firstPno = (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    var moreHtml = remain > 0
      ? ('<div data-v23-more-bar="1" style="margin-top:14px;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;padding:12px;border-radius:10px;background:rgba(30,41,59,.9);border:1.5px solid #38bdf8;">' +
          '<span data-v23-more-stat="1" style="font-size:15px;color:#e0f2fe;font-weight:700;">現在 ' + limit + ' / ' + bundle.pages.length + ' ページ表示中（上のページ番号ボタンで任意のページへすぐ移動できます）</span>' +
          '<button type="button" data-v23-load-more="1" style="padding:9px 18px;border-radius:8px;border:1.5px solid #7dd3fc;background:#0284c7;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">▼ 次の1ページを表示（残り' + remain + 'ページ）</button>' +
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
            '<button type="button" data-v23-print-current="1" style="padding:10px 14px;border-radius:10px;border:1.5px solid #bae6fd;background:#0369a1;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;">🖨️ P' + firstPno + 'だけ印刷（A4・1枚）</button>' +
            '<button type="button" data-v23-pdf-current="1" style="padding:10px 14px;border-radius:10px;border:1.5px solid #a7f3d0;background:#047857;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;">📄 P' + firstPno + 'だけPDF保存（1家庭学習・1枚）</button>' +
            '<button type="button" data-v23-print-all="1" style="padding:10px 14px;border-radius:10px;border:1.5px solid #7dd3fc;background:#0284c7;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;">🖨️ 全' + bundle.evaluatedCount + 'ページを1枚ずつ印刷（A4横）</button>' +
            '<button type="button" data-v23-pdf-all="1" style="padding:10px 14px;border-radius:10px;border:1.5px solid #6ee7b7;background:#059669;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;">📄 全' + bundle.evaluatedCount + 'ページを1つのPDFで保存</button>' +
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
      '@page{size:A4 landscape;margin:3.5mm;}' +
      'html,body{margin:0;padding:0;width:100%;background:#fff;}' +
      '.p-onepage-split{display:grid;grid-template-columns:44% 56%;gap:3.5mm;align-items:stretch;width:100%;height:201mm;overflow:hidden;box-sizing:border-box;}' +
      '.p-shot-pane{border:1px solid #94a3b8;border-radius:4px;padding:2.5mm;background:#f8fafc;height:201mm;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;}' +
      '.p-shot-cap{width:100%;font-size:9.2px;font-weight:800;color:#1e3a8a;border-bottom:1px solid #cbd5e1;padding-bottom:1.5px;margin-bottom:2px;text-align:left;flex-shrink:0;}' +
      '.p-shot-pane img{width:100%;height:calc(100% - 17px);max-width:100%;max-height:191mm;object-fit:contain;display:block;margin:auto;}' +
      '.p-eval-pane{min-width:0;height:201mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;}' +
      '.p-eval-pane .p-grid{flex:1;display:grid;grid-template-columns:repeat(2,1fr);gap:3.5px;margin-bottom:3.5px;align-content:stretch;}' +
      '.p-eval-pane .p-grid>.p-card:nth-child(5){grid-column:1 / -1;}' +
      '.p-eval-pane .p-card{padding:3.5px 5.5px;font-size:9.4px;line-height:1.28;overflow:hidden;}' +
      '.p-eval-pane .p-card-hd{font-size:10px;}' +
      '.p-eval-pane .p-crit{font-size:9.5px;}' +
      '.p-eval-pane .p-box,.p-eval-pane .p-quote,.p-eval-pane .p-next,.p-eval-pane .p-note{font-size:8.9px;line-height:1.26;}' +
      '.p-eval-pane .p-adv{font-size:9.3px;padding:4px 6px;}' +
      '.v23-print-sheet{page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;box-sizing:border-box;width:100%;height:201mm;overflow:hidden;}' +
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
    try {
      var bridge = getBridge();
      var firstEnt = b.pages[0] || {};
      var printedAtNow = (firstEnt.evalResult && firstEnt.evalResult._p74Meta && firstEnt.evalResult._p74Meta.printedAt) || fmtDateTime(new Date());
      if (b.meta) b.meta.printedAt = printedAtNow;
      if (parentRes && parentRes._p74Meta) parentRes._p74Meta.printedAt = printedAtNow;
      if (bridge && typeof bridge.recordPrintHistory === "function") {
        bridge.recordPrintHistory({
          printedAt: printedAtNow,
          subject: (typeof o.onlyPageNo === "number") ? (firstEnt.subject || "") : (b.selectedSubject || firstEnt.subject || ""),
          fileName: firstEnt.fileName || (b.meta && b.meta.attachedFileName) || "",
          pageLabel: (typeof o.onlyPageNo === "number") ? ("P" + o.onlyPageNo) : ("全" + b.pages.length + "ページ"),
          mode: (typeof o.onlyPageNo === "number") ? "ページ別印刷" : "全ページ一括印刷"
        });
      }
    } catch (_) {}
    var ok = printHtmlViaIframe(html, function () {
      if (typeof o.onlyPageNo === "number") {
        purgeBundleAttachments("印刷完了（P" + o.onlyPageNo + "）", { onlyPageNo: o.onlyPageNo, keepDomIfArchived: true });
      } else {
        purgeBundleAttachments("印刷完了", { includeStaged: true, keepDomIfArchived: true });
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

      // 左ペイン（幅602px・約44%）：余白を詰めて提出資料を大きく鮮明に配置
      var leftX = 12, leftY = 12, leftW = 602, leftH = H - 24;
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(leftX, leftY, leftW, leftH);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.5; ctx.strokeRect(leftX, leftY, leftW, leftH);
      ctx.fillStyle = "#1b365d"; ctx.fillRect(leftX, leftY, leftW, 38);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 16.5px sans-serif";
      ctx.fillText("📎 提出資料 P" + entry.pageNo + "｜" + String(entry.fileName || "").slice(0, 28), leftX + 10, leftY + 25);

      var availW = leftW - 12, availH = leftH - 48;
      var scImg = Math.min(availW / (im.naturalWidth || 1), availH / (im.naturalHeight || 1));
      var dw = Math.round((im.naturalWidth || 1) * scImg), dh = Math.round((im.naturalHeight || 1) * scImg);
      ctx.drawImage(im, leftX + 6 + Math.round((availW - dw) / 2), leftY + 42 + Math.round((availH - dh) / 2), dw, dh);

      // 右ペイン（X=626, 幅765px・約56%）：2列見やすい拡大コメントレイアウト
      var rx = 626, rw = W - rx - 12;
      ctx.fillStyle = "#1b365d"; ctx.fillRect(rx, 12, rw, 66);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 20px sans-serif";
      ctx.fillText("📓 家庭学習 評価結果シート（P" + entry.pageNo + "｜" + (entry.autoDetected ? "自動判別：" : "教科：") + (entry.subject || r.subject || "") + "）", rx + 12, 39);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 14.5px sans-serif";
      ctx.fillText("5領域合計 " + (r.domain5Total != null ? r.domain5Total : "-") + " / 5000 ÷ 50 ＝ ランク " + (r.rank || 0) + " / 100（到達度：" + (r.attainmentLevel || "L1") + "）", rx + 12, 65);

      // メタ情報バー
      ctx.fillStyle = "#f1f5f9"; ctx.fillRect(rx, 84, rw, 54);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2; ctx.strokeRect(rx, 84, rw, 54);
      var authorParts = [m.school, [m.grade || r.gradeLabel || "", m.cls || "", m.num ? (m.num + "番") : ""].filter(Boolean).join(" "), m.name || "氏名未入力"].filter(Boolean);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 13.5px sans-serif";
      ctx.fillText("作成者：" + authorParts.join(" ／ ") + " ｜ 日時：" + (m.createdAt || fmtDateTime(new Date())), rx + 10, 106);
      ctx.font = "13px sans-serif"; ctx.fillStyle = "#334155";
      ctx.fillText(("概要：" + (m.bodySummary || entry.fileName || "")).slice(0, 56), rx + 10, 128);

      // 5領域評価カード（1〜4は2列×2段、5番目は全幅1段で余白ゼロ＆文字拡大）
      var items = getDomainItems(r);
      var domTop = 146, colGap = 10, rowGap = 10;
      var halfW = Math.floor((rw - colGap) / 2);
      var cardH = 228, fullH = 198;
      for (var i = 0; i < 5; i++) {
        var ev = items[i] || {};
        var isFull = (i === 4);
        var cx = isFull ? rx : (rx + (i % 2) * (halfW + colGap));
        var cy = isFull ? (domTop + 2 * (cardH + rowGap)) : (domTop + Math.floor(i / 2) * (cardH + rowGap));
        var cw = isFull ? rw : halfW;
        var ch = isFull ? fullH : cardH;
        var sc = Number(ev.score) || 0, maxSc = Number(ev.maxScore || 1000), pct = Math.max(0, Math.min(1, sc / maxSc));

        ctx.fillStyle = "#ffffff"; ctx.fillRect(cx, cy, cw, ch);
        ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1.2; ctx.strokeRect(cx, cy, cw, ch);
        ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(cx, cy, 7, ch);

        ctx.fillStyle = "#0f172a"; ctx.font = "bold 15px sans-serif";
        ctx.fillText((ev.area || DOMAIN_META[i].full).slice(0, isFull ? 28 : 14), cx + 14, cy + 23);
        ctx.fillStyle = "#1e3a8a"; ctx.font = "bold 14.5px sans-serif";
        ctx.fillText(sc + "/" + maxSc, cx + cw - 86, cy + 23);

        ctx.fillStyle = "#e2e8f0"; ctx.fillRect(cx + 14, cy + 31, cw - 24, 7);
        ctx.fillStyle = DOMAIN_META[i].color; ctx.fillRect(cx + 14, cy + 31, Math.round((cw - 24) * pct), 7);

        ctx.fillStyle = "#0f172a"; ctx.font = "14px sans-serif";
        var cLines = wrapLines(ctx, ev.criterionBody || ev.text || "", cw - 24, isFull ? 3 : 4);
        for (var cl = 0; cl < cLines.length; cl++) ctx.fillText(cLines[cl], cx + 14, cy + 58 + cl * 21);

        var nextBaseY = isFull ? (cy + 126) : (cy + 148);
        ctx.fillStyle = "#92400e"; ctx.font = "bold 13.5px sans-serif";
        var nLines = wrapLines(ctx, "▶ " + (ev.nextStepBody || ""), cw - 24, isFull ? 3 : 3);
        for (var nl = 0; nl < nLines.length; nl++) ctx.fillText(nLines[nl], cx + 14, nextBaseY + nl * 20);
      }

      // 下段2列アドバイス
      var fy = 828, fh = H - fy - 12, fw = Math.floor((rw - 10) / 2);
      ctx.fillStyle = "#fefce8"; ctx.fillRect(rx, fy, fw, fh);
      ctx.strokeStyle = "#eab308"; ctx.strokeRect(rx, fy, fw, fh);
      ctx.fillStyle = "#713f12"; ctx.font = "bold 14.5px sans-serif";
      ctx.fillText("🔧 もっとこうすればよい・1行ヒント", rx + 10, fy + 24);
      ctx.font = "13.5px sans-serif";
      var a1 = wrapLines(ctx, r.scaffoldTemplate || r.improveAdvice || "", fw - 18, 5);
      for (var i1 = 0; i1 < a1.length; i1++) ctx.fillText(a1[i1], rx + 10, fy + 48 + i1 * 20);

      ctx.fillStyle = "#f0fdf4"; ctx.fillRect(rx + fw + 10, fy, fw, fh);
      ctx.strokeStyle = "#22c55e"; ctx.strokeRect(rx + fw + 10, fy, fw, fh);
      ctx.fillStyle = "#14532d"; ctx.font = "bold 14.5px sans-serif";
      ctx.fillText("🚀 次のチャレンジ・問いの種", rx + fw + 20, fy + 24);
      ctx.font = "13.5px sans-serif";
      var a2 = wrapLines(ctx, r.nextQuestionSeed || r.questionSeed || r.challengeAdvice || "", fw - 18, 5);
      for (var i2 = 0; i2 < a2.length; i2++) ctx.fillText(a2[i2], rx + fw + 20, fy + 48 + i2 * 20);

      var bytes = canvasToJpegBytes(cvs, 0.78);
      cvs.width = 0; cvs.height = 0;
      return { jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH };
    });
  }

  function purgeBundleAttachments(reason, opts) {
    var o = opts || {};
    if (isArchiveEnabled() && !o.force) {
      if (o.keepDomIfArchived) {
        setProgressText("💾 ノート画像は端末アルバム（IndexedDB・3年保存対応）に保存済みです。");
      }
      return false;
    }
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
          var isSingleOne = (bundle.pages.length === 1 || typeof o.onlyPageNo === "number");
          var oneEnt = bundle.pages[0] || {};
          var onePno = (typeof o.onlyPageNo === "number") ? o.onlyPageNo : (oneEnt.pageNo || 1);
          var oneSubj = oneEnt.subject || subjLabel;
          var oneRank = (oneEnt.evalResult && oneEnt.evalResult.rank) || 0;
          var fn = isSingleOne
            ? ("家庭学習_P" + onePno + "_" + safeName(oneSubj) + "_ランク" + oneRank + ".pdf")
            : ("家庭学習_" + safeName(subjLabel) + "_全" + bundle.evaluatedCount + "ページ統合レポート.pdf");
          savePdfBytes(bytes, fn);
          state.isGeneratingPdf = false;
          if (typeof o.onlyPageNo === "number") {
            purgeBundleAttachments("PDF保存完了（P" + o.onlyPageNo + "）", { onlyPageNo: o.onlyPageNo, keepDomIfArchived: true });
          } else {
            purgeBundleAttachments("PDF保存完了", { includeStaged: true, keepDomIfArchived: true });
          }
          var doneLabel = isSingleOne
            ? ("P" + onePno + "のPDF（1家庭学習・A4横1枚）")
            : ("1つのPDF（全" + pdfPages.length + "ページ・A4横）");
          setProgressText(isArchiveEnabled()
            ? ("✅ " + doneLabel + "を保存しました（ノート画像は端末アルバムに保持）：" + fn)
            : ("✅ " + doneLabel + "を保存し、添付ファイルを自動削除しました：" + fn));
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
        return new Promise(function (res) { setTimeout(res, 40); }).then(nextStep);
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
    rootEl.querySelectorAll("[data-v23-page-subj]").forEach(function (sel) {
      if (sel._v23Bound) return; sel._v23Bound = true;
      sel.onchange = function () {
        var pno = Number(sel.getAttribute("data-v23-page-subj"));
        var newSubj = sel.value;
        var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
        var iq = SL.V14StudyInquiry100;
        if (!ent || !iq || typeof iq.evaluateStudyNote !== "function") return;
        ent.subject = newSubj;
        ent.autoDetected = false;
        ent.needsSubjectConfirm = false;
        state.inMultiEval = true;
        try {
          var newRes = iq.evaluateStudyNote({
            submitMode: "attach",
            subject: newSubj,
            grade: (ent.evalResult && ent.evalResult.gradeLabel) || (bundle.meta && bundle.meta.grade) || "小5",
            attachedText: [ent.extractedText || "", ent.ocrText || ""].filter(Boolean).join("\n"),
            attachmentKind: ent.kind || "pdf",
            imageMetrics: ent.imageMetrics || (ent.evalResult && ent.evalResult._metrics) || null
          });
          newRes.subject = newSubj;
          ent.evalResult = newRes;
          ensureEntryMeta(ent, bundle, bundle.parentResult);
        } finally {
          state.inMultiEval = false;
        }
        bundle.subjectBreakdown = computeBreakdown(bundle.pages);
        if (ent._archiveId) {
          updateArchiveSubject(ent._archiveId, newSubj, ent.evalResult.rank, ent.evalResult.attainmentLevel);
        }
        var card = sel.closest("[data-v23-page-card]");
        var sec = sel.closest(".v23-p131-multipage-report");
        var scopeId = sec ? (sec.getAttribute("data-v23-scope") || "v23-pop") : "v23-pop";
        if (card && card.parentNode) {
          var tmp = document.createElement("div");
          tmp.innerHTML = buildPageCardHtml(ent, scopeId, bundle);
          if (tmp.firstElementChild) {
            card.parentNode.replaceChild(tmp.firstElementChild, card);
            bindCardButtons(tmp.firstElementChild, bundle);
          }
        }
        if (sec) {
          var chip = sec.querySelector("[data-v23-jump-pno='" + pno + "']");
          if (chip) chip.textContent = "P" + pno + "・" + newSubj.replace(/・.*/, "") + "（R" + (ent.evalResult.rank || 0) + "）";
          var ranksNow = bundle.pages.map(function (p) { return Number(p && p.evalResult && p.evalResult.rank) || 0; });
          if (ranksNow.length) {
            bundle.avgRank = Math.round(ranksNow.reduce(function (a, b) { return a + b; }, 0) / ranksNow.length);
            bundle.maxRank = Math.max.apply(null, ranksNow);
            bundle.minRank = Math.min.apply(null, ranksNow);
          }
          var bdEl = sec.querySelector("[data-v23-breakdown='1']");
          if (bdEl && Array.isArray(bundle.subjectBreakdown)) {
            bdEl.innerHTML = '<span><strong>教科内訳：</strong></span>' + bundle.subjectBreakdown.map(function (b) {
              return '<span class="v23-p132-subj-badge">' + esc(b.subject) + '：' + b.count + 'P</span>';
            }).join("");
          }
          var newCard = sec.querySelector("[data-v23-page-card='" + pno + "']");
          if (newCard) {
            var badge = newCard.querySelector(".v23-p132-subj-badge");
            if (badge) badge.textContent = "✅ " + newSubj + " で再評価済み";
          }
        }
        try {
          var v19 = getV19();
          if (v19 && v19.state && Array.isArray(v19.state.activeEvalResults)) {
            var rIdx = bundle.pages.indexOf(ent);
            if (rIdx >= 0) v19.state.activeEvalResults[rIdx] = ent.evalResult;
          }
        } catch (_) {}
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
    var stamp = String(bundle.createdAt || "") + "_" + String(bundle.evaluatedCount || bundle.pages.length);
    var existing = host.querySelector(".v23-p131-multipage-report");
    if (existing && existing.getAttribute("data-v23-stamp") === stamp) return;
    if (existing) existing.remove();

    var initialLimit = bundle.pages.length > 5 ? 3 : bundle.pages.length;
    var renderedMap = {};
    for (var ri = 0; ri < initialLimit; ri++) {
      renderedMap[String(bundle.pages[ri].pageNo)] = true;
    }
    var activePageNo = (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    state.activePageNo = activePageNo;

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
    var prCurBtn = sec.querySelector("[data-v23-print-current='1']");
    var pdfCurBtn = sec.querySelector("[data-v23-pdf-current='1']");

    function findEntryByPageNo(pno) {
      return bundle.pages.filter(function (e) { return Number(e.pageNo) === Number(pno); })[0] || bundle.pages[0] || null;
    }

    function syncActivePageUi(pno) {
      var target = Number(pno) || activePageNo || 1;
      activePageNo = target;
      state.activePageNo = target;
      if (prCurBtn) prCurBtn.textContent = "🖨️ P" + target + "だけ印刷（A4・1枚）";
      if (pdfCurBtn) pdfCurBtn.textContent = "📄 P" + target + "だけPDF保存（1家庭学習・1枚）";
      updatePdfButtonLabels();
    }

    function appendEntryCard(entry) {
      if (!entry || !listEl || renderedMap[String(entry.pageNo)]) return null;
      renderedMap[String(entry.pageNo)] = true;
      var tmp = document.createElement("div");
      tmp.innerHTML = buildPageCardHtml(entry, scopeId, bundle);
      var cardEl = tmp.firstElementChild || null;
      if (cardEl) {
        listEl.appendChild(cardEl);
        bindCardButtons(cardEl, bundle);
      }
      return cardEl;
    }

    function updateMoreBar() {
      var domCards = listEl ? listEl.querySelectorAll("[data-v23-page-card]").length : 0;
      var shown = Math.max(Object.keys(renderedMap).length, domCards);
      var total = bundle.pages.length;
      if (shown > total) shown = total;
      var rem = Math.max(0, total - shown);
      var curStat = sec.querySelector("[data-v23-more-stat='1']") || moreStat;
      var curBtn = sec.querySelector("[data-v23-load-more]") || moreBtn;
      var curBar = sec.querySelector("[data-v23-more-bar='1']") || moreBar;
      if (rem <= 0) {
        if (curStat) curStat.textContent = "全 " + total + " / " + total + " ページ表示中";
        if (curBtn && curBtn.parentNode) curBtn.parentNode.removeChild(curBtn);
        if (curBar && !curStat) curBar.remove();
        return;
      }
      if (curStat) curStat.textContent = "現在 " + shown + " / " + total + " ページ表示中（上のページ番号ボタンで任意のページへすぐ移動できます）";
      if (curBtn) curBtn.textContent = "▼ 次の1ページを表示（残り" + rem + "ページ）";
    }

    if (moreBtn) {
      moreBtn.onclick = function () {
        var addedEl = null;
        var addedEntry = null;
        for (var i = 0; i < bundle.pages.length; i++) {
          var e = bundle.pages[i];
          if (!renderedMap[String(e.pageNo)]) {
            addedEl = appendEntryCard(e);
            addedEntry = e;
            break;
          }
        }
        updateMoreBar();
        if (addedEntry) {
          syncActivePageUi(addedEntry.pageNo);
          if (addedEl && typeof addedEl.scrollIntoView === "function") {
            addedEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      };
    }

    sec.querySelectorAll("[data-v23-jump]").forEach(function (btn) {
      btn.onclick = function () {
        var targetId = btn.getAttribute("data-v23-jump");
        var pno = Number(btn.getAttribute("data-v23-jump-pno"));
        var el = document.getElementById(targetId);
        if (!el && pno) {
          var ent = findEntryByPageNo(pno);
          if (ent) {
            appendEntryCard(ent);
            updateMoreBar();
            el = document.getElementById(targetId);
          }
        }
        if (pno) syncActivePageUi(pno);
        if (el && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    });

    if (prCurBtn) {
      prCurBtn.onclick = function () {
        var ent = findEntryByPageNo(activePageNo);
        if (!ent) return;
        printMultiPageSheets(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), bundle.parentResult, { onlyPageNo: ent.pageNo });
      };
    }
    if (pdfCurBtn) {
      pdfCurBtn.onclick = function () {
        var ent = findEntryByPageNo(activePageNo);
        if (!ent) return;
        downloadCombinedMultiPagePdf(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), { onlyPageNo: ent.pageNo });
      };
    }
    var pdfBtn = sec.querySelector("[data-v23-pdf-all='1']");
    if (pdfBtn) pdfBtn.onclick = function () { downloadCombinedMultiPagePdf(bundle); };
    var prAllBtn = sec.querySelector("[data-v23-print-all='1']");
    if (prAllBtn) prAllBtn.onclick = function () { printMultiPageSheets(bundle, bundle.parentResult); };
    bindCardButtons(sec, bundle);
    updateMoreBar();
    syncActivePageUi(activePageNo);
  }

  function updatePdfButtonLabels() {
    if (typeof document === "undefined") return;
    var bundle = ensureBundleFallback();
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    var curPno = Number(state.activePageNo) || (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    document.querySelectorAll("[data-p127-pdf-btn='1']").forEach(function (b) {
      b.textContent = "📄 全" + bundle.evaluatedCount + "ページ統合PDF保存";
      if (b.parentNode) {
        var oneBtn = b.parentNode.querySelector("[data-v23-top-single-pdf='1']");
        if (!oneBtn) {
          oneBtn = document.createElement("button");
          oneBtn.type = "button";
          oneBtn.setAttribute("data-v23-top-single-pdf", "1");
          oneBtn.style.cssText = "margin-right:6px;padding:8px 14px;border-radius:8px;background:#047857;border:1.5px solid #a7f3d0;color:#fff;font-weight:800;cursor:pointer;";
          b.parentNode.insertBefore(oneBtn, b);
        }
        oneBtn.textContent = "📄 P" + curPno + "だけPDF保存（1枚）";
        oneBtn.onclick = function () {
          var lb = ensureBundleFallback();
          if (!lb || !lb.pages || !lb.pages.length) return;
          var p = Number(state.activePageNo) || lb.pages[0].pageNo || 1;
          var ent = lb.pages.filter(function (e) { return Number(e.pageNo) === p; })[0] || lb.pages[0];
          downloadCombinedMultiPagePdf(Object.assign({}, lb, { pages: [ent], evaluatedCount: 1 }), { onlyPageNo: ent.pageNo });
        };
      }
    });
  }

  function tickInject() {
    if (typeof document === "undefined" || state.tickBusy || state.isScrolling) return;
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
      var gBtn = document.getElementById("v19-p127-growth-btn");
      if (gBtn && gBtn.parentNode && !document.getElementById("v23-p132d-archive-btn") && typeof indexedDB !== "undefined") {
        var ab = document.createElement("button");
        ab.type = "button";
        ab.id = "v23-p132d-archive-btn";
        ab.textContent = "🖼️ 保存済みノート一覧（3年アルバム）";
        ab.style.cssText = "padding:12px 18px;border-radius:10px;background:#0f766e;color:#fff;font-size:16px;font-weight:800;cursor:pointer;border:1.5px solid #5eead4;";
        ab.onclick = openArchiveGalleryModal;
        gBtn.parentNode.appendChild(ab);
        refreshArchiveButtonCount();
      }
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
    document.addEventListener("scroll", function () {
      state.isScrolling = true;
      if (state.scrollTimer) clearTimeout(state.scrollTimer);
      state.scrollTimer = setTimeout(function () { state.isScrolling = false; }, 380);
    }, { capture: true, passive: true });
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
    var iv = setInterval(initHooks, 1800);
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
    verifyDeletePassword: verifyDeletePassword,
    requestDeletePassword: requestDeletePassword,
    isArchiveEnabled: isArchiveEnabled,
    setArchiveEnabled: setArchiveEnabled,
    saveImageToArchive: saveImageToArchive,
    deleteArchiveRecord: deleteArchiveRecord,
    clearAllArchiveRecords: clearAllArchiveRecords,
    listArchiveRecords: listArchiveRecords,
    openArchiveGalleryModal: openArchiveGalleryModal,
    syncBundleMeta: syncBundleMeta,
    ensureP132Styles: ensureP132Styles,
    initHooks: initHooks,
    tickInject: tickInject
  };
})();



/* v23-p132j-lite-css */
(function(){
  if (typeof document === "undefined" || document.getElementById("v23-p132l-style")) return;
  var st = document.createElement("style");
  st.id = "v23-p132l-style";
  st.textContent = [
    ".v14-p74-eval-popup,.v23-p131-multipage-report,.v23-p132-page-sheet{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;transition:none!important;}",
    ".v23-p132-page-sheet{content-visibility:auto;contain-intrinsic-size:560px;}",
    "[data-v23-print-current],[data-v23-print-all]{background:#1d4ed8!important;border-color:#93c5fd!important;color:#fff!important;}",
    "[data-v23-pdf-current],[data-v23-pdf-all],[data-v23-top-single-pdf]{background:#047857!important;border-color:#6ee7b7!important;color:#fff!important;}"
  ].join("");
  (document.head || document.documentElement).appendChild(st);
})();
/* v23-p132m-print-pdf-css */
(function(){
  if (typeof document === "undefined" || document.getElementById("v23-p132m-style")) return;
  var st = document.createElement("style");
  st.id = "v23-p132m-style";
  st.textContent = [
    "[data-sl-action=print],[data-v23-print-current],[data-v23-print-all],#v14-p74-print-btn,#v14-p75-inline-print-btn{background:#1d4ed8!important;border:2px solid #93c5fd!important;color:#fff!important;}",
    "[data-sl-action=pdf],[data-v23-pdf-current],[data-v23-pdf-all],[data-v23-top-single-pdf],#v19-p127-pdf-btn{background:#047857!important;border:2px solid #6ee7b7!important;color:#fff!important;}",
    "@media print{@page{size:A4 landscape;margin:3.5mm;}}"
  ].join("");
  (document.head || document.documentElement).appendChild(st);
})();
/* v23-p132n-cap3 */
(function(){
  if (typeof window === "undefined") return;
  var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
  if (v19 && v19.state && typeof v19.state.initialRenderLimit === "number") {
    v19.state.initialRenderLimit = Math.min(v19.state.initialRenderLimit, 3);
  }
})();
/* === V23_P132S_WINDOW3_SCROLL_FX === */
(function(){
  if (typeof document === "undefined" || window.__slV23P132SBound) return;
  window.__slV23P132SBound = true;
  var LIMIT = 3;
  function parkImgSrc(card){
    card.querySelectorAll("img").forEach(function(img){
      var src = img.getAttribute("src");
      if (src && src.indexOf("data:") === 0) {
        img.setAttribute("data-v23-parked-src", src);
        img.removeAttribute("src");
      }
    });
  }
  function restoreImgSrc(card){
    card.querySelectorAll("img[data-v23-parked-src]").forEach(function(img){
      if (!img.getAttribute("src")) {
        img.decoding = "async";
        img.src = img.getAttribute("data-v23-parked-src");
      }
    });
  }
  function enforceWindow3(){
    if (window.__slV14Scrolling) return;
    var roots = document.querySelectorAll(".v23-p131-multipage-report,.v23-p132-pages");
    roots.forEach(function(root){
      if (root.dataset.v23ShowAll === "1") return;
      var sheets = Array.prototype.slice.call(root.querySelectorAll(".v23-p132-page-sheet,[data-page-index]"));
      if (sheets.length <= LIMIT) return;
      var unlocked = Number(root.dataset.v23Unlocked || LIMIT);
      var vaultId = root.getAttribute("data-v23-vault-id");
      if (!vaultId) {
        vaultId = "v23-vault-" + Math.random().toString(36).slice(2, 8);
        root.setAttribute("data-v23-vault-id", vaultId);
      }
      var vault = window.__slV23DeferredVault = window.__slV23DeferredVault || {};
      vault[vaultId] = vault[vaultId] || [];
      sheets.forEach(function(sheet, idx){
        if (idx >= unlocked) {
          parkImgSrc(sheet);
          vault[vaultId].push({ idx: idx, html: sheet.outerHTML });
          sheet.remove();
        } else {
          restoreImgSrc(sheet);
        }
      });
      var stored = vault[vaultId] || [];
      var total = sheets.length + stored.length;
      var remain = Math.max(0, total - unlocked);
      var bar = root.querySelector("[data-v23-window-bar=\"1\"]");
      if (!bar && remain > 0) {
        bar = document.createElement("div");
        bar.setAttribute("data-v23-window-bar", "1");
        bar.style.cssText = "margin:12px 0;padding:10px 14px;border-radius:10px;background:#0f172a;border:1px solid #38bdf8;display:flex;flex-wrap:wrap;gap:8px;align-items:center;";
        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.setAttribute("data-v23-next-3", "1");
        nextBtn.style.cssText = "padding:8px 14px;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:800;border:none;cursor:pointer;";
        var numInp = document.createElement("input");
        numInp.type = "number";
        numInp.min = "1";
        numInp.max = String(total);
        numInp.placeholder = "ページ番号";
        numInp.style.cssText = "width:96px;padding:7px 10px;border-radius:8px;border:1px solid #64748b;background:#1e293b;color:#fff;";
        var goBtn = document.createElement("button");
        goBtn.type = "button";
        goBtn.textContent = "指定ページを生成";
        goBtn.style.cssText = "padding:8px 12px;border-radius:8px;background:#047857;color:#fff;font-weight:800;border:none;cursor:pointer;";
        function hydrateUpTo(targetCount){
          var list = vault[vaultId] || [];
          if (!list.length) return;
          var frag = document.createDocumentFragment();
          var keep = [];
          for (var i = 0; i < list.length; i++) {
            if (list[i].idx < targetCount) {
              var tmp = document.createElement("div");
              tmp.innerHTML = list[i].html;
              var node = tmp.firstElementChild;
              if (node) { restoreImgSrc(node); frag.appendChild(node); }
            } else {
              keep.push(list[i]);
            }
          }
          vault[vaultId] = keep;
          root.insertBefore(frag, bar);
        }
        nextBtn.addEventListener("click", function(){
          var cur = Number(root.dataset.v23Unlocked || LIMIT);
          var next = Math.min(total, cur + LIMIT);
          root.dataset.v23Unlocked = String(next);
          hydrateUpTo(next);
          enforceWindow3();
        });
        goBtn.addEventListener("click", function(){
          var p = Math.max(1, Math.min(total, Number(numInp.value) || 1));
          var next = Math.max(Number(root.dataset.v23Unlocked || LIMIT), p);
          root.dataset.v23Unlocked = String(next);
          hydrateUpTo(next);
          enforceWindow3();
          var target = root.querySelectorAll(".v23-p132-page-sheet,[data-page-index]")[p - 1];
          if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
        });
        bar.appendChild(nextBtn);
        bar.appendChild(numInp);
        bar.appendChild(goBtn);
        root.appendChild(bar);
      }
      if (bar) {
        var nb = bar.querySelector("[data-v23-next-3=\"1\"]");
        if (nb) {
          nb.textContent = remain > 0 ? ("次の3ページを生成（残り " + remain + " ページ）") : "全ページ表示中";
          nb.disabled = remain === 0;
        }
      }
    });
  }
  if (!document.getElementById("v23-p132s-fx")) {
    var st = document.createElement("style");
    st.id = "v23-p132s-fx";
    st.textContent = [
      ".v23-p131-multipage-report{backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 16px 40px rgba(2,6,23,.58);}",
      ".v23-p132-page-sheet{content-visibility:auto;contain-intrinsic-size:560px;box-shadow:0 8px 24px rgba(2,6,23,.36);}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
  setInterval(enforceWindow3, 2500);
})();
/* === V23_P132U_HYDRATED_SMOOTH === */
(function(){
  if (typeof document === "undefined" || window.__slV23P132UBound) return;
  window.__slV23P132UBound = true;
  function markHydratedAndDecode(){
    if (window.__slV14Scrolling) return;
    document.querySelectorAll(".v23-p132-page-sheet").forEach(function(sheet){
      if (sheet.dataset.v23Hydrated === "1") return;
      sheet.dataset.v23Hydrated = "1";
      sheet.style.contentVisibility = "visible";
      sheet.querySelectorAll("img").forEach(function(img){
        img.decoding = "async";
        if (img.loading === "lazy") img.loading = "eager";
      });
    });
  }
  markHydratedAndDecode();
  document.addEventListener("click", function(ev){
    var t = ev && ev.target;
    if (!t) return;
    if (t.closest && (t.closest("[data-v23-next-3]") || t.closest("[data-v23-window-bar] button"))) {
      setTimeout(markHydratedAndDecode, 60);
    }
  }, true);
  var moTimer = null;
  if (typeof MutationObserver !== "undefined" && document.body) {
    var mo = new MutationObserver(function(){
      if (window.__slV14Scrolling || moTimer) return;
      moTimer = setTimeout(function(){ moTimer = null; markHydratedAndDecode(); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
})();
/* === V23_P132V_SCROLL_UNLOCK === */
(function(){
  if (typeof document === "undefined" || window.__slV23P132VBound) return;
  window.__slV23P132VBound = true;
  if (!document.getElementById("v23-p132v-scroll-style")) {
    var st = document.createElement("style");
    st.id = "v23-p132v-scroll-style";
    st.textContent = [
      ".v23-p131-multipage-report,.v23-p132-pages,.v23-p132-page-sheet{transform:none!important;pointer-events:auto!important;}",
      ".v23-p132-page-sheet{content-visibility:auto;contain-intrinsic-size:560px;}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }
})();
