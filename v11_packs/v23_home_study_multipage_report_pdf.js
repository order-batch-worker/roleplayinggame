(function () {
  "use strict";
  var G = typeof window !== "undefined" ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  if (SL.V23HomeStudyMultiPageReportPdf && SL.V23HomeStudyMultiPageReportPdf._ver >= 1) return;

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
    inMultiEval: false
  };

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

  function modeLabel(mode) {
    if (mode === "per_page") return "1ページずつ評価";
    if (mode === "selected") return "指定ページのみ評価";
    return "すべて評価（全ページ）";
  }

  function levelBadgeColor(lv) {
    var s = String(lv || "L1").toUpperCase();
    if (s.indexOf("L4") === 0) return { bg: "#fce7f3", fg: "#be185d" };
    if (s.indexOf("L3") === 0) return { bg: "#fef9c3", fg: "#a16207" };
    if (s.indexOf("L2") === 0) return { bg: "#dcfce7", fg: "#15803d" };
    return { bg: "#e0f2fe", fg: "#0284c7" };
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

  function buildAggregateSummary(pageEntries, baseResult, evalMode, totalStaged, rangeText) {
    var count = pageEntries.length;
    var ranks = pageEntries.map(function (e) { return Number(e.evalResult && e.evalResult.rank) || 0; });
    var totals = pageEntries.map(function (e) { return Number(e.evalResult && e.evalResult.domain5Total) || 0; });
    var avgRank = count ? Math.round(ranks.reduce(function (a, b) { return a + b; }, 0) / count) : (Number(baseResult && baseResult.rank) || 0);
    var maxRank = count ? Math.max.apply(null, ranks) : avgRank;
    var minRank = count ? Math.min.apply(null, ranks) : avgRank;
    var avgDomTotal = count ? Math.round(totals.reduce(function (a, b) { return a + b; }, 0) / count) : (Number(baseResult && baseResult.domain5Total) || 0);
    return {
      evalMode: evalMode,
      modeLabel: modeLabel(evalMode),
      rangeText: rangeText || "",
      totalStagedPages: totalStaged,
      evaluatedCount: count,
      avgRank: avgRank,
      maxRank: maxRank,
      minRank: minRank,
      avgDomain5Total: avgDomTotal,
      createdAt: new Date().toISOString(),
      meta: (baseResult && baseResult._p74Meta) ? Object.assign({}, baseResult._p74Meta) : {
        subject: (baseResult && baseResult.subject) || "家庭学習",
        grade: (baseResult && baseResult.gradeLabel) || "",
        name: ""
      },
      pages: pageEntries
    };
  }

  function evaluateMultiPages(prevEval, params) {
    syncRangeFromInput();
    var v19 = getV19();
    var st = (v19 && v19.state) || {};
    var staged = Array.isArray(st.stagedPages) ? st.stagedPages : [];
    var mode = st.evalMode || "combined";
    var attachMode = !params || params.submitMode !== "text";
    if (!attachMode || staged.length < 2) {
      state.lastBundle = null;
      return prevEval(params);
    }

    var targets = resolveTargetPages(staged, mode, st.rangeText || "");
    if (!targets.length) {
      state.lastBundle = null;
      return prevEval(params);
    }

    var pageEntries = [];
    for (var i = 0; i < targets.length; i++) {
      var pg = targets[i];
      var pParams = Object.assign({}, params, {
        attachedText: String(pg.extractedText || ""),
        attachmentKind: pg.kind || params.attachmentKind || "pdf",
        imageMetrics: pg.imageMetrics || params.imageMetrics || null
      });
      var pgRes = prevEval(pParams);
      pageEntries.push({
        order: i + 1,
        pageNo: Number(pg.pageNo) || (i + 1),
        totalPages: staged.length,
        fileName: pg.fileName || ("ページ " + (pg.pageNo || (i + 1))),
        kind: pg.kind || "pdf",
        dataUrl: pg.dataUrl || "",
        extractedText: String(pg.extractedText || "").trim(),
        evalResult: pgRes
      });
    }

    var mainRes;
    if (mode === "combined") {
      var mergedTxt = targets.map(function (p) {
        return "【P" + (p.pageNo || "") + "】" + String(p.extractedText || "").trim();
      }).join("\n").slice(0, 12000);
      var mergedMetrics = (v19 && typeof v19.mergePageMetrics === "function")
        ? v19.mergePageMetrics(targets)
        : params.imageMetrics;
      mainRes = prevEval(Object.assign({}, params, {
        attachedText: mergedTxt || params.attachedText || "",
        imageMetrics: mergedMetrics || params.imageMetrics || null
      }));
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
      mainRes.imgMeta = modeLabel(mode) + "：" + pageEntries.length + "ページ評価済";
    }

    var bundle = buildAggregateSummary(pageEntries, mainRes, mode, staged.length, st.rangeText || "");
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

  function buildPageCardHtml(entry, scopeId) {
    var r = entry.evalResult || {};
    var lv = r.attainmentLevel || "L1";
    var lc = levelBadgeColor(lv);
    var items = Array.isArray(r.evidenceItems) ? r.evidenceItems : [];
    var domHtml = DOMAIN_META.map(function (dm, idx) {
      var ev = items[idx] || {};
      var sc = Number(ev.score) || 0;
      var pct = Math.max(0, Math.min(100, Math.round(sc / 10)));
      var body = ev.criterionBody || ev.text || "";
      var next = ev.nextStepBody || "";
      return (
        '<div style="background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.28);border-radius:8px;padding:8px 10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:#f8fafc;">' +
            '<span>' + esc(ev.area || dm.full) + '</span>' +
            '<span style="color:#fde68a;">Lv.' + sc + '/1000</span>' +
          '</div>' +
          '<div style="height:6px;background:rgba(148,163,184,.22);border-radius:999px;overflow:hidden;margin:5px 0;">' +
            '<div style="height:100%;width:' + pct + '%;background:' + dm.color + ';border-radius:999px;"></div>' +
          '</div>' +
          (body ? '<div style="font-size:12px;color:#e2e8f0;line-height:1.5;">' + esc(body) + '</div>' : '') +
          (next ? '<div style="font-size:11.5px;color:#fcd34d;margin-top:4px;line-height:1.45;">▶ ' + esc(next) + '</div>' : '') +
        '</div>'
      );
    }).join("");

    var thumbHtml = entry.dataUrl
      ? ('<div style="margin:8px 0;text-align:center;"><img src="' + esc(entry.dataUrl) + '" alt="P' + entry.pageNo + '" style="max-width:100%;max-height:220px;border-radius:6px;border:1px solid rgba(148,163,184,.4);object-fit:contain;"></div>')
      : "";
    var adviceHtml = (r.improveAdvice || r.challengeAdvice)
      ? ('<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(30,41,59,.85);border-left:3px solid #38bdf8;font-size:12px;color:#e2e8f0;line-height:1.55;">' +
          (r.improveAdvice ? '<div><strong>💡 もっと良くするポイント：</strong>' + esc(r.improveAdvice) + '</div>' : '') +
          (r.challengeAdvice ? '<div style="margin-top:3px;"><strong>🚀 次のチャレンジ：</strong>' + esc(r.challengeAdvice) + '</div>' : '') +
        '</div>')
      : "";

    return (
      '<article id="' + scopeId + '-p-' + entry.pageNo + '" data-v23-page-card="' + entry.pageNo + '" style="margin-top:12px;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.45);">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(148,163,184,.25);">' +
          '<div style="font-size:15px;font-weight:900;color:#7dd3fc;">📄 ' + entry.pageNo + 'ページ目 <span style="font-size:12px;font-weight:600;color:#cbd5e1;">（' + esc(entry.fileName) + '）</span></div>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<span style="padding:2px 8px;border-radius:999px;font-size:12px;font-weight:800;background:#1e3a8a;color:#fef08a;">ランク ' + (r.rank || 0) + '/100</span>' +
            '<span style="padding:2px 8px;border-radius:999px;font-size:12px;font-weight:800;background:' + lc.bg + ';color:' + lc.fg + ';">' + esc(lv) + '</span>' +
            (r.domain5Total != null ? '<span style="font-size:12px;color:#cbd5e1;">5領域 ' + r.domain5Total + '/5000</span>' : '') +
          '</div>' +
        '</div>' +
        thumbHtml +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:10px;">' + domHtml + '</div>' +
        adviceHtml +
      '</article>'
    );
  }

  function buildScrollReportHtml(bundle, scopeId) {
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return "";
    var navChips = bundle.pages.map(function (e) {
      var rk = (e.evalResult && e.evalResult.rank) || 0;
      return '<button type="button" data-v23-jump="' + scopeId + '-p-' + e.pageNo + '" style="padding:3px 8px;border-radius:999px;border:1px solid #38bdf8;background:#1e293b;color:#f8fafc;font-size:12px;cursor:pointer;">P' + e.pageNo + '（R' + rk + '）</button>';
    }).join("");
    var cards = bundle.pages.map(function (e) { return buildPageCardHtml(e, scopeId); }).join("");
    return (
      '<section class="v23-p131-multipage-report" data-v23-scope="' + scopeId + '" style="margin-top:14px;padding:14px;border-radius:12px;background:rgba(2,6,23,.82);border:1.5px solid #38bdf8;color:#f8fafc;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,.3);">' +
          '<div>' +
            '<div style="font-size:16px;font-weight:900;color:#fef08a;">📑 ページ別 評価レポート（' + esc(bundle.modeLabel) + '・計 ' + bundle.evaluatedCount + ' ページ）</div>' +
            '<div style="font-size:12.5px;color:#cbd5e1;margin-top:3px;">1ページ目から順に下へスクロールして確認できます｜平均ランク ' + bundle.avgRank + '（最高 ' + bundle.maxRank + ' / 最低 ' + bundle.minRank + '）</div>' +
          '</div>' +
          '<button type="button" data-v23-pdf-all="1" style="padding:8px 14px;border-radius:8px;border:1px solid #6ee7b7;background:#059669;color:#fff;font-weight:800;font-size:13px;cursor:pointer;">📄 全' + bundle.evaluatedCount + 'ページを1つのPDFで保存</button>' +
        '</div>' +
        '<div data-v23-pdf-progress="1" style="display:none;margin-top:8px;padding:6px 10px;border-radius:6px;background:rgba(14,116,144,.35);color:#bae6fd;font-size:12px;"></div>' +
        '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;max-height:84px;overflow-y:auto;padding-bottom:4px;">' + navChips + '</div>' +
        '<div class="v23-p131-scroll-list" style="margin-top:8px;max-height:72vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:4px;">' + cards + '</div>' +
      '</section>'
    );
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
    var v19 = getV19();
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
    var W = 992, H = 1403;
    if (typeof document === "undefined") {
      return { jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H };
    }
    var cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    var ctx = cvs.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1b365d"; ctx.fillRect(0, 0, W, 120);
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 26px sans-serif";
    ctx.fillText("📓 家庭学習 複数ページ評価レポート（総合サマリー）", 32, 52);
    ctx.fillStyle = "#ffffff"; ctx.font = "17px sans-serif";
    var subj = (bundle.meta && bundle.meta.subject) || "家庭学習";
    ctx.fillText("教科：" + subj + "｜方式：" + bundle.modeLabel + "｜対象：" + bundle.evaluatedCount + "ページ｜平均ランク " + bundle.avgRank + "/100", 32, 92);

    ctx.fillStyle = "#0f172a"; ctx.font = "bold 18px sans-serif";
    ctx.fillText("ページ別スコア一覧（1ページ目〜順番に収録）", 32, 160);

    var cols = 2, rowH = 34, startY = 185, maxRowsPerCol = 32;
    var maxShow = Math.min(bundle.pages.length, maxRowsPerCol * cols);
    for (var i = 0; i < maxShow; i++) {
      var e = bundle.pages[i], r = e.evalResult || {};
      var col = Math.floor(i / maxRowsPerCol);
      var row = i % maxRowsPerCol;
      var x = 32 + col * 470, y = startY + row * rowH;
      ctx.fillStyle = (row % 2 === 0) ? "#f8fafc" : "#eef2ff";
      ctx.fillRect(x, y, 450, rowH - 4);
      ctx.fillStyle = "#0f172a"; ctx.font = "15px sans-serif";
      ctx.fillText("P" + e.pageNo + "｜ランク " + (r.rank || 0) + "/100｜" + (r.attainmentLevel || "L1") + "｜5領域 " + (r.domain5Total || 0), x + 10, y + 21);
    }
    if (bundle.pages.length > maxShow) {
      ctx.fillStyle = "#475569"; ctx.font = "14px sans-serif";
      ctx.fillText("※ ほか " + (bundle.pages.length - maxShow) + " ページも次ページ以降に収録しています。", 32, H - 30);
    }
    var bytes = canvasToJpegBytes(cvs, 0.8);
    cvs.width = 0; cvs.height = 0;
    return { jpegBytes: bytes, width: W, height: H };
  }

  function renderSinglePageReportA4(entry, bundle) {
    var W = 992, H = 1403;
    if (typeof document === "undefined") {
      return { jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H };
    }
    var r = entry.evalResult || {};
    var cvs = document.createElement("canvas");
    cvs.width = W; cvs.height = H;
    var ctx = cvs.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1b365d"; ctx.fillRect(0, 0, W, 108);
    ctx.fillStyle = "#fef08a"; ctx.font = "bold 24px sans-serif";
    ctx.fillText("📄 " + entry.pageNo + "ページ目 評価レポート｜ランク " + (r.rank || 0) + "/100（" + (r.attainmentLevel || "L1") + "）", 30, 48);
    ctx.fillStyle = "#ffffff"; ctx.font = "16px sans-serif";
    ctx.fillText("資料：" + String(entry.fileName || "").slice(0, 42) + "｜5領域合計 " + (r.domain5Total || 0) + "/5000", 30, 84);

    var items = Array.isArray(r.evidenceItems) ? r.evidenceItems : [];
    for (var i = 0; i < 5; i++) {
      var ev = items[i] || {}, y = 128 + i * 212;
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5;
      ctx.strokeRect(30, y, W - 60, 198);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 19px sans-serif";
      ctx.fillText((ev.area || DOMAIN_META[i].full) + "  Lv." + (ev.score || 0) + "/1000", 46, y + 32);
      ctx.fillStyle = "#1e293b"; ctx.font = "15px sans-serif";
      var bLines = wrapLines(ctx, ev.criterionBody || ev.text || "", W - 100, 3);
      for (var bl = 0; bl < bLines.length; bl++) ctx.fillText(bLines[bl], 46, y + 62 + bl * 23);
      ctx.fillStyle = "#92400e"; ctx.font = "15px sans-serif";
      var nLines = wrapLines(ctx, "▶ " + (ev.nextStepBody || ""), W - 100, 2);
      for (var nl = 0; nl < nLines.length; nl++) ctx.fillText(nLines[nl], 46, y + 140 + nl * 23);
    }

    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(30, 1196, W - 60, 175);
    ctx.strokeStyle = "#38bdf8"; ctx.strokeRect(30, 1196, W - 60, 175);
    ctx.fillStyle = "#0f172a"; ctx.font = "bold 16px sans-serif";
    ctx.fillText("💡 アドバイス・次のチャレンジ", 46, 1226);
    ctx.font = "14px sans-serif";
    var aLines = wrapLines(ctx, (r.improveAdvice || "") + " / " + (r.challengeAdvice || ""), W - 100, 5);
    for (var al = 0; al < aLines.length; al++) ctx.fillText(aLines[al], 46, 1254 + al * 22);

    var bytes = canvasToJpegBytes(cvs, 0.78);
    cvs.width = 0; cvs.height = 0;
    return { jpegBytes: bytes, width: W, height: H };
  }

  function renderShotPageA4(entry, subj) {
    return new Promise(function (resolve) {
      if (!entry.dataUrl || typeof document === "undefined" || typeof Image === "undefined") {
        resolve(null);
        return;
      }
      var W = 992, H = 1403, cvs = document.createElement("canvas");
      cvs.width = W; cvs.height = H;
      var ctx = cvs.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, W, 72);
      ctx.fillStyle = "#fef08a"; ctx.font = "bold 22px sans-serif";
      ctx.fillText("📎 提出資料 P" + entry.pageNo + "（" + (subj || "家庭学習") + "）", 28, 46);
      var im = new Image();
      im.onload = function () {
        var sc = Math.min((W - 60) / (im.naturalWidth || 1), (H - 120) / (im.naturalHeight || 1));
        var dw = Math.round((im.naturalWidth || 1) * sc), dh = Math.round((im.naturalHeight || 1) * sc);
        ctx.drawImage(im, (W - dw) / 2, 92 + (H - 120 - dh) / 2, dw, dh);
        var bytes = canvasToJpegBytes(cvs, 0.72);
        cvs.width = 0; cvs.height = 0;
        resolve({ jpegBytes: bytes, width: W, height: H });
      };
      im.onerror = function () { cvs.width = 0; cvs.height = 0; resolve(null); };
      im.src = entry.dataUrl;
    });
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

  function downloadCombinedMultiPagePdf(bundleArg) {
    var bundle = bundleArg || state.lastBundle;
    var v19 = getV19();
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length || !v19 || typeof v19.buildPdfFromJpegPages !== "function") {
      return Promise.resolve({ ok: false, reason: "no_bundle" });
    }
    if (state.isGeneratingPdf) return Promise.resolve({ ok: false, reason: "busy" });
    state.isGeneratingPdf = true;

    var subj = (bundle.meta && bundle.meta.subject) || "家庭学習";
    var pdfPages = [];
    setProgressText("📄 統合PDFを作成中...（表紙作成中）");
    if (bundle.pages.length > 1) {
      pdfPages.push(renderSummaryCoverA4(bundle));
    }

    var idx = 0;
    function nextStep() {
      if (idx >= bundle.pages.length) {
        try {
          setProgressText("📄 全" + pdfPages.length + "ページを1つのPDFに結合中...");
          var bytes = v19.buildPdfFromJpegPages(pdfPages);
          var fn = "家庭学習_" + safeName(subj) + "_全" + bundle.evaluatedCount + "ページ統合レポート.pdf";
          savePdfBytes(bytes, fn);
          setProgressText("✅ 1つのPDFファイル（全" + pdfPages.length + "ページ）を保存しました：" + fn);
          state.isGeneratingPdf = false;
          return Promise.resolve({ ok: true, pages: pdfPages.length, filename: fn, bytesLength: bytes.length });
        } catch (err) {
          setProgressText("⚠️ PDF生成に失敗しました：" + (err && err.message ? err.message : String(err)));
          state.isGeneratingPdf = false;
          return Promise.resolve({ ok: false, error: String(err) });
        }
      }
      var entry = bundle.pages[idx++];
      setProgressText("📄 PDF生成中...（" + idx + " / " + bundle.pages.length + " ページ目）");
      var shotP = entry.dataUrl ? renderShotPageA4(entry, subj) : Promise.resolve(null);
      return shotP.then(function (shotPg) {
        if (shotPg) pdfPages.push(shotPg);
        pdfPages.push(renderSinglePageReportA4(entry, bundle));
        return new Promise(function (res) { setTimeout(res, 0); }).then(nextStep);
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
      return { order: i + 1, pageNo: Number(sh.pageNo) || (i + 1), totalPages: arr.length, fileName: sh.fileName || ("ページ " + (i + 1)), kind: sh.kind || "pdf", dataUrl: sh.dataUrl || "", extractedText: "", evalResult: r };
    });
    state.lastBundle = buildAggregateSummary(pages, arr[0], st.evalMode || "per_page", arr.length, st.rangeText || "");
    return state.lastBundle;
  }
  function injectScrollReportIntoContainer(host, scopeId) {
    var bundle = ensureBundleFallback();
    if (!host || !bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    var stamp = bundle.createdAt + "_" + bundle.evaluatedCount;
    var existing = host.querySelector(".v23-p131-multipage-report");
    if (existing && existing.getAttribute("data-v23-stamp") === stamp) return;
    if (existing) existing.remove();

    var wrap = document.createElement("div");
    wrap.innerHTML = buildScrollReportHtml(bundle, scopeId);
    var sec = wrap.firstElementChild;
    if (!sec) return;
    sec.setAttribute("data-v23-stamp", stamp);
    host.appendChild(sec);

    sec.querySelectorAll("[data-v23-jump]").forEach(function (btn) {
      btn.onclick = function () {
        var targetId = btn.getAttribute("data-v23-jump");
        var el = document.getElementById(targetId);
        if (el && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    });
    var pdfBtn = sec.querySelector("[data-v23-pdf-all='1']");
    if (pdfBtn) {
      pdfBtn.onclick = function () { downloadCombinedMultiPagePdf(bundle); };
    }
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
    if (typeof document === "undefined") return;
    var popBody = document.getElementById("v14-p74-popup-body");
    if (popBody) injectScrollReportIntoContainer(popBody, "v23-pop");
    var inlWrap = document.getElementById("v14-p75-inline-result-wrap");
    if (inlWrap) injectScrollReportIntoContainer(inlWrap, "v23-inl");
    updatePdfButtonLabels();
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

  if (typeof document !== "undefined") {
    initHooks();
    var iv = setInterval(initHooks, 450);
    if (iv && iv.unref) iv.unref();
  } else {
    initHooks();
  }

  SL.V23HomeStudyMultiPageReportPdf = {
    _ver: 1,
    state: state,
    resolveTargetPages: resolveTargetPages,
    buildScrollReportHtml: buildScrollReportHtml,
    downloadCombinedMultiPagePdf: downloadCombinedMultiPagePdf,
    initHooks: initHooks,
    tickInject: tickInject
  };
})();
