(function () {
  "use strict";
  function v23Clear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function v23DecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v23AppendText(parent, txt, doc) {
    if (!parent || !txt) return;
    var d = doc || (parent && parent.ownerDocument) || document;
    if (d && typeof d.createTextNode === "function") {
      parent.appendChild(d.createTextNode(txt));
    } else if (d && typeof d.createElement === "function") {
      var sp = d.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v23AppendSafeHtml(root, htmlStr, docOpt) {
    if (!root) return;
    var d = docOpt || (root && root.ownerDocument) || document;
    var ALLOWED_TAGS = {
      article: 1, section: 1, header: 1, footer: 1, main: 1, nav: 1, aside: 1,
      div: 1, span: 1, small: 1, strong: 1, b: 1, i: 1, em: 1, br: 1, hr: 1, p: 1,
      button: 1, input: 1, select: 1, option: 1, optgroup: 1, textarea: 1, label: 1,
      ul: 1, ol: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1,
      table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1, img: 1, code: 1, pre: 1
    };
    var VOID_TAGS = { br: 1, hr: 1, img: 1, input: 1 };
    var ALLOWED_ATTRS = {
      id: 1, "class": 1, style: 1, type: 1, name: 1, value: 1, placeholder: 1, title: 1,
      disabled: 1, checked: 1, selected: 1, readonly: 1, autocomplete: 1, maxlength: 1,
      width: 1, height: 1, src: 1, alt: 1, loading: 1, decoding: 1,
      "for": 1, colspan: 1, rowspan: 1, role: 1, tabindex: 1
    };
    var BOOL_ATTRS = { disabled: 1, checked: 1, selected: 1, readonly: 1 };
    var s = String(htmlStr == null ? "" : htmlStr);
    var stack = [root];
    var tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
    var attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    var lastIdx = 0;
    var m;
    while ((m = tagRe.exec(s)) !== null) {
      if (m.index > lastIdx) {
        var seg = v23DecodeEntities(s.slice(lastIdx, m.index));
        if (!(stack.length === 1 && !/[^\s]/.test(seg))) v23AppendText(stack[stack.length - 1], seg, d);
      }
      lastIdx = tagRe.lastIndex;
      var full = m[0];
      var tag = m[1].toLowerCase();
      var rawAttrs = m[2] || "";
      if (full.charAt(1) === "/") {
        if (ALLOWED_TAGS[tag] && !VOID_TAGS[tag] && stack.length > 1) {
          for (var si = stack.length - 1; si >= 1; si--) {
            if (stack[si].tagName && stack[si].tagName.toLowerCase() === tag) {
              var closedEl = stack[si];
              if (tag === "select" && closedEl._v23PendingVal !== undefined) {
                closedEl.value = closedEl._v23PendingVal;
                delete closedEl._v23PendingVal;
              }
              stack.length = si;
              break;
            }
          }
        }
        continue;
      }
      if (!ALLOWED_TAGS[tag]) continue;
      var el = d.createElement(tag);
      var optSelected = false;
      var optVal = undefined;
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1].toLowerCase();
        var avRaw = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ""));
        var av = v23DecodeEntities(avRaw);
        if (an.indexOf("on") === 0) continue;
        var okAttr = !!ALLOWED_ATTRS[an] || an.indexOf("data-") === 0 || an.indexOf("aria-") === 0;
        if (!okAttr) continue;
        if (an === "style") {
          var lowSt = av.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          if (lowSt.indexOf("expression(") !== -1 || lowSt.indexOf("url(") !== -1) continue;
          if (el.style) el.style.cssText = av;
          if (typeof el.setAttribute === "function") el.setAttribute("style", av);
        } else if (an === "class") {
          el.className = av;
          if (typeof el.setAttribute === "function") el.setAttribute("class", av);
        } else if (an === "src") {
          var lowSrc = av.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          if (lowSrc.indexOf("data:image/svg") === 0) continue;
          var cPos = lowSrc.indexOf(":");
          if (cPos !== -1 && lowSrc.indexOf("data:image/") !== 0 && lowSrc.indexOf("blob:") !== 0 && lowSrc.indexOf("http://") !== 0 && lowSrc.indexOf("https://") !== 0) continue;
          if (typeof el.setAttribute === "function") el.setAttribute("src", av);
          el.src = av;
        } else if (BOOL_ATTRS[an]) {
          if (an === "selected") { el.selected = true; el.defaultSelected = true; optSelected = true; }
          else if (an === "checked") { el.checked = true; el.defaultChecked = true; }
          else { el[an === "readonly" ? "readOnly" : an] = true; }
          if (typeof el.setAttribute === "function") el.setAttribute(an, "");
        } else {
          if (typeof el.setAttribute === "function") el.setAttribute(an, av);
          if (an === "id") el.id = av;
          else if (an === "type") el.type = av;
          else if (an === "name") el.name = av;
          else if (an === "value") { el.value = av; optVal = av; }
          else if (an === "placeholder") el.placeholder = av;
          else if (an === "title") el.title = av;
          else if (an === "alt") el.alt = av;
          else if (an === "autocomplete") el.autocomplete = av;
        }
      }
      var parentEl = stack[stack.length - 1];
      parentEl.appendChild(el);
      if (tag === "option" && optSelected && parentEl && parentEl.tagName && parentEl.tagName.toLowerCase() === "select") {
        parentEl._v23PendingVal = optVal !== undefined ? optVal : "";
      }
      if (!VOID_TAGS[tag] && !/\/\s*>$/.test(full)) stack.push(el);
    }
    if (lastIdx < s.length) {
      var tail = v23DecodeEntities(s.slice(lastIdx));
      if (!(stack.length === 1 && !/[^\s]/.test(tail))) v23AppendText(stack[stack.length - 1], tail, d);
    }
  }
  function v23SetSafeHtml(el, htmlStr, docOpt) {
    v23Clear(el);
    v23AppendSafeHtml(el, htmlStr, docOpt);
  }
  function v23PopulatePrintDocument(idoc, printHtml) {
    if (!idoc) return false;
    var raw = String(printHtml == null ? "" : printHtml)
      .replace(new RegExp("<script\\b[\\s\\S]*?<" + "/script>", "gi"), "")
      .replace(/<script\b[^>]*>/gi, "");
    var head = idoc.head || (idoc.getElementsByTagName && idoc.getElementsByTagName("head")[0]) || null;
    var body = idoc.body || (idoc.getElementsByTagName && idoc.getElementsByTagName("body")[0]) || null;
    if (!head && idoc.documentElement && typeof idoc.createElement === "function") {
      head = idoc.createElement("head");
      idoc.documentElement.appendChild(head);
    }
    if (!body && idoc.documentElement && typeof idoc.createElement === "function") {
      body = idoc.createElement("body");
      idoc.documentElement.appendChild(body);
    }
    if (!body) return false;
    if (head && typeof idoc.createElement === "function") {
      v23Clear(head);
      var meta = idoc.createElement("meta");
      if (typeof meta.setAttribute === "function") meta.setAttribute("charset", "UTF-8");
      head.appendChild(meta);
      var titleRe = new RegExp("<title\\b[^>]*>([\\s\\S]*?)<" + "/title>", "i");
      var tm = titleRe.exec(raw);
      if (tm) {
        var tEl = idoc.createElement("title");
        tEl.textContent = v23DecodeEntities(tm[1]);
        head.appendChild(tEl);
      }
      var styleRe = new RegExp("<style\\b[^>]*>([\\s\\S]*?)<" + "/style>", "gi");
      var sm;
      while ((sm = styleRe.exec(raw)) !== null) {
        var stEl = idoc.createElement("style");
        stEl.textContent = sm[1];
        head.appendChild(stEl);
      }
    }
    var bodyRe = new RegExp("<body\\b[^>]*>([\\s\\S]*?)<" + "/body>", "i");
    var bm = bodyRe.exec(raw);
    v23SetSafeHtml(body, bm ? bm[1] : raw, idoc);
    return true;
  }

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
      try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(u); } catch (_) { void _; }
    }
    if (state.lastBundle && Array.isArray(state.lastBundle.pages)) {
      state.lastBundle.pages.forEach(function (e) { if (e && e._blobUrl) e._blobUrl = ""; });
    }
  }

  function sanitizeImgSrcP149(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (!str) return "";
    if (/^data:image\/(?:png|jpe?g|webp|gif|bmp|avif);base64,[A-Za-z0-9+\/=\s]+$/i.test(str)) return str;
    if (/^blob:/i.test(str) && !/[\s"'<>]/.test(str)) return str;
    return "";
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
      } catch (_) { void _; }
    }
    return Array.isArray(r && r.evidenceItems) ? r.evidenceItems : [];
  }

  function getAvailableSubjects() {
    return ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
  }

  function cleanTextSafe(raw) {
    var iq = SL.V14StudyInquiry100;
    var t = String(raw || "");
    if (!t.trim()) return "";
    if (iq && typeof iq.sanitizeExtractedText === "function") return iq.sanitizeExtractedText(t);
    return t.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g, "").trim();
  }

  function resolvePageSubject(selectedSubj) {
    // Phase 141: 教科の自動判別は行わず、STEP 2 で選択された教科をそのまま採用（未選択・複数教科は空欄）
    var raw = String(selectedSubj || "").trim();
    var normSel = (!raw || raw === "複数教科" || raw === "情報・総合・その他") ? "" : raw;
    if (normSel) {
      return { subject: normSel, autoDetected: false, needsSubjectConfirm: false, ratioPct: 0, subjectRatios: null };
    }
    return { subject: "", autoDetected: false, needsSubjectConfirm: true, ratioPct: 0, subjectRatios: null };
  }

  // ===== Phase 148: NOカタログ（画像Base64非保存・軽量メタのみ）＆NO範囲パーサ＆過去NO復元 =====
  var P148_CATALOG_KEY = "sl_v23_home_study_no_catalog_v1";

  function readNoCatalogP148() {
    var map = {};
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(P148_CATALOG_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") map = parsed;
        }
      }
    } catch (_) { void _; }
    return map;
  }

  function writeNoCatalogP148(map) {
    try {
      if (typeof localStorage === "undefined" || !map) return;
      var keys = Object.keys(map).map(Number).filter(function (n) { return isFinite(n) && n > 0; }).sort(function (a, b) { return a - b; });
      if (keys.length > 1000) {
        var keep = {};
        keys.slice(-1000).forEach(function (k) { keep[k] = map[k]; });
        map = keep;
      }
      localStorage.setItem(P148_CATALOG_KEY, JSON.stringify(map));
    } catch (_) { void _; }
  }

  function recordCatalogEntriesP148(entries, bundle) {
    if (!Array.isArray(entries) || !entries.length) return;
    var cat = readNoCatalogP148();
    var nowYmd = (new Date()).toISOString().slice(0, 10);
    entries.forEach(function (e) {
      if (!e) return;
      var sNo = Number(e.serialNo || (e.evalResult && e.evalResult._v23SerialNo) || 0);
      if (!sNo || sNo < 1) return;
      var r = e.evalResult || {};
      cat[sNo] = {
        serialNo: sNo,
        pageNo: Number(e.pageNo || 1),
        date: String((cat[sNo] && cat[sNo].date) || nowYmd),
        subject: String(e.subject || r.subject || ""),
        rank: Number(r.rank || 0),
        attainmentLevel: String(r.attainmentLevel || "L1"),
        domain5Total: Number(r.domain5Total || 0),
        grade: String((r._p74Meta && r._p74Meta.grade) || r.gradeLabel || (bundle && bundle.meta && bundle.meta.grade) || ""),
        name: String((r._p74Meta && r._p74Meta.name) || (bundle && bundle.meta && bundle.meta.name) || ""),
        fileName: String(e.fileName || ("NO" + sNo)).slice(0, 80),
        snippet: String(e.extractedText || "").replace(/\s+/g, " ").trim().slice(0, 180),
        archiveId: String(e._archiveId || (cat[sNo] && cat[sNo].archiveId) || "")
      };
    });
    writeNoCatalogP148(cat);
  }

  function parseNoSelectionP148(rawTxt, maxNo, availableNos) {
    var s = String(rawTxt || "").trim();
    var out = [];
    var seen = {};
    var maxN = Math.max(1, Number(maxNo) || 1);
    var avail = Array.isArray(availableNos) && availableNos.length ? availableNos : null;
    if (!s) return out;
    if (/^(all|全|すべて|ぜんぶ|全範囲|全no|全ｎｏ)$/i.test(s)) {
      if (avail) {
        avail.forEach(function (n) { var v = Number(n); if (v >= 1 && !seen[v]) { seen[v] = true; out.push(v); } });
      } else {
        for (var k = 1; k <= maxN; k++) { seen[k] = true; out.push(k); }
      }
      return out.sort(function (a, b) { return a - b; });
    }
    var half = s.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/[Ｎｎ][Ｏｏ]|no|NO|No/g, "")
      .replace(/[、，\s]+/g, ",");
    half.split(",").forEach(function (part) {
      var p = part.trim();
      if (!p) return;
      var m = p.match(/^(\d+)\s*[-〜~ー－]\s*(\d+)$/);
      if (m) {
        var a = Math.max(1, Math.min(Number(m[1]), Number(m[2])));
        var b = Math.min(maxN, Math.max(Number(m[1]), Number(m[2])));
        for (var x = a; x <= b; x++) {
          if (!seen[x]) { seen[x] = true; out.push(x); }
        }
      } else if (/^\d+$/.test(p)) {
        var n = Number(p);
        if (n >= 1 && n <= maxN && !seen[n]) { seen[n] = true; out.push(n); }
      }
    });
    return out.sort(function (a, b) { return a - b; });
  }

  function blobToDataUrlP148(blob) {
    return new Promise(function (resolve) {
      if (!blob || typeof FileReader === "undefined") { resolve(""); return; }
      try {
        var fr = new FileReader();
        fr.onload = function () { resolve(typeof fr.result === "string" ? fr.result : ""); };
        fr.onerror = function () { resolve(""); };
        fr.readAsDataURL(blob);
      } catch (_) { resolve(""); }
    });
  }

  function buildArchiveSerialMapP148(archiveList, currentBundle) {
    var byNo = {};
    var curMap = {};
    var minCurNo = Infinity;
    if (currentBundle && Array.isArray(currentBundle.pages)) {
      currentBundle.pages.forEach(function (p) {
        var sNo = Number(p && p.serialNo) || 0;
        if (sNo > 0) {
          curMap[sNo] = true;
          if (sNo < minCurNo) minCurNo = sNo;
        }
      });
    }
    var asc = (archiveList || []).slice().sort(function (a, b) {
      return String(a && a.createdAt || "").localeCompare(String(b && b.createdAt || ""));
    });
    var unassigned = [];
    asc.forEach(function (rec) {
      if (!rec) return;
      var sn = Number(rec.serialNo) || 0;
      if (sn > 0) byNo[sn] = rec;
      else unassigned.push(rec);
    });
    if (unassigned.length) {
      var upper = isFinite(minCurNo) && minCurNo > 1 ? (minCurNo - 1) : unassigned.length;
      var startNo = Math.max(1, upper - unassigned.length + 1);
      var cursor = startNo;
      unassigned.forEach(function (rec) {
        while (byNo[cursor] || curMap[cursor]) cursor++;
        byNo[cursor] = rec;
        cursor++;
      });
    }
    return byNo;
  }

  function loadEntriesForSerialNosP148(serialNos, currentBundle) {
    var reqNos = (serialNos || []).map(Number).filter(function (n) { return isFinite(n) && n >= 1; });
    if (!reqNos.length) return Promise.resolve([]);
    var curByNo = {};
    if (currentBundle && Array.isArray(currentBundle.pages)) {
      currentBundle.pages.forEach(function (e) {
        var sn = Number(e && e.serialNo) || Number(e && e.pageNo) || 0;
        if (sn > 0) curByNo[sn] = e;
      });
    }
    if (currentBundle && currentBundle._pastCacheByNo) {
      Object.keys(currentBundle._pastCacheByNo).forEach(function (k) {
        if (!curByNo[Number(k)]) curByNo[Number(k)] = currentBundle._pastCacheByNo[k];
      });
    }
    var missing = reqNos.filter(function (n) { return !curByNo[n]; });
    if (!missing.length) {
      return Promise.resolve(reqNos.map(function (n) { return curByNo[n]; }).filter(Boolean));
    }
    var cat = readNoCatalogP148();
    var iq = SL.V14StudyInquiry100;
    return listArchiveRecords().then(function (arcList) {
      var arcByNo = buildArchiveSerialMapP148(arcList, currentBundle);
      var tasks = missing.map(function (sNo) {
        var rec = arcByNo[sNo] || null;
        var cMeta = cat[sNo] || null;
        var blobP = (rec && rec.blob) ? blobToDataUrlP148(rec.blob) : Promise.resolve("");
        return blobP.then(function (dUrl) {
          var rawSubj = String((rec && rec.subject) || (cMeta && cMeta.subject) || "");
          if (rawSubj === "情報・総合・その他" || rawSubj === "複数教科") rawSubj = "";
          var gradeVal = String((rec && rec.grade) || (cMeta && cMeta.grade) || (currentBundle && currentBundle.meta && currentBundle.meta.grade) || "");
          var txtBody = String((rec && rec.extractedText) || (cMeta && cMeta.snippet) || "");
          var baseEval = null;
          if (iq && typeof iq.evaluateStudyNote === "function") {
            try {
              var origEval = iq._v23OrigEvaluateStudyNote || iq.evaluateStudyNote;
              baseEval = origEval.call(iq, {
                submitMode: dUrl ? "attach" : "text",
                subject: rawSubj,
                grade: gradeVal,
                attachedText: txtBody || ("NO" + sNo + " 過去の家庭学習記録"),
                studyBody: txtBody || ("NO" + sNo + " 過去の家庭学習記録")
              });
            } catch (_) { baseEval = null; }
          }
          if (!baseEval) {
            baseEval = {
              subject: rawSubj,
              gradeLabel: gradeVal,
              rank: Number((rec && rec.rank) || (cMeta && cMeta.rank) || 0),
              attainmentLevel: String((rec && rec.attainmentLevel) || (cMeta && cMeta.attainmentLevel) || "L1"),
              domain5Total: Number((cMeta && cMeta.domain5Total) || 0)
            };
          } else {
            if (rec && rec.rank) baseEval.rank = Number(rec.rank);
            else if (cMeta && cMeta.rank) baseEval.rank = Number(cMeta.rank);
            if (rec && rec.attainmentLevel) baseEval.attainmentLevel = rec.attainmentLevel;
            else if (cMeta && cMeta.attainmentLevel) baseEval.attainmentLevel = cMeta.attainmentLevel;
            baseEval.subject = rawSubj;
          }
          baseEval._v23SerialNo = sNo;
          var pseudoPageNo = 100000 + sNo;
          var ent = {
            order: pseudoPageNo,
            serialNo: sNo,
            pageNo: pseudoPageNo,
            displayPageLabel: "NO" + sNo + "（過去記録）",
            _isPastArchive: true,
            _hasArchiveData: !!(rec || cMeta),
            _archiveId: rec ? rec.id : (cMeta ? cMeta.archiveId : ""),
            totalPages: 1,
            fileName: String((rec && rec.fileName) || (cMeta && cMeta.fileName) || ("過去の家庭学習 NO" + sNo)),
            kind: dUrl ? "image" : "text",
            dataUrl: dUrl || "",
            extractedText: txtBody || (rec || cMeta ? "" : "このNO（NO" + sNo + "）の添付画像は端末アーカイブに未保存です。"),
            ocrText: "",
            subject: rawSubj,
            autoDetected: false,
            subjectRatioPct: 0,
            needsSubjectConfirm: !rawSubj,
            imageMetrics: null,
            evalResult: baseEval
          };
          if (currentBundle) {
            currentBundle._pastCacheByNo = currentBundle._pastCacheByNo || {};
            currentBundle._pastCacheByNo[sNo] = ent;
          }
          curByNo[sNo] = ent;
          return ent;
        });
      });
      return Promise.all(tasks).then(function () {
        return reqNos.map(function (n) { return curByNo[n]; }).filter(Boolean);
      });
    });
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
      var raw = e.subject || (!e.needsSubjectConfirm && e.evalResult && !e.evalResult._subjectUnconfirmed && e.evalResult.subject) || "";
      var s = (raw && raw !== "情報・総合・その他") ? raw : ((e.needsSubjectConfirm || !raw) ? "教科：えらび待ち" : raw);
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
    var candSubj = entry.subject || ((!entry.needsSubjectConfirm && r && !r._subjectUnconfirmed) ? (r.subject || "") : "") || ((!entry.needsSubjectConfirm) ? (existing.subject || pm.subject || "") : "");
    var effSubj = (candSubj && candSubj !== "情報・総合・その他") ? candSubj : (entry.needsSubjectConfirm ? "" : candSubj);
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
      attachedMeta: (entry.autoDetected && effSubj) ? ("教科自動判別：" + effSubj + (entry.subjectRatioPct ? ("・全体割合" + entry.subjectRatioPct + "%") : "")) : (existing.attachedMeta || ""),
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

/* === PHASE207_START === */
  var P207_LEDGER_KEY = "sl_p207_submit_ledger_v1";
  var P207_LOG_KEY = "sl_p207_audit_logs_v1";
  var P207_PW_H1 = 147505460;
  var P207_PW_H2 = 95217676;
  var P207_MAX_LEDGER = 3000;
  var P207_MAX_LOGS = 2000;

  function p207Fnv1a(str, seed) {
    var h = (seed >>> 0) || 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function p207VerifyPassword(input) {
    var raw = String(input || "");
    return p207Fnv1a("p207_salt_a|" + raw, 2166136261) === P207_PW_H1 &&
           p207Fnv1a(raw + "|p207_salt_b|" + raw.length, 3735928559) === P207_PW_H2;
  }

  function p207StrictFingerprint(dataUrl, fallbackText) {
    var d = String(dataUrl || "");
    if (d.length > 0) {
      var h1 = p207Fnv1a(d, 2166136261);
      var h2 = p207Fnv1a(d, 3735928559);
      var mid = d.slice(Math.floor(d.length / 2), Math.floor(d.length / 2) + 256);
      var h3 = p207Fnv1a(d.slice(0, 256) + "|" + mid + "|" + d.slice(-256), 16777619);
      return "img_" + d.length + "_" + h1.toString(36) + "_" + h2.toString(36) + "_" + h3.toString(36);
    }
    var tx = String(fallbackText || "");
    if (tx.length > 0) {
      var t1 = p207Fnv1a(tx, 2166136261);
      var t2 = p207Fnv1a(tx, 3735928559);
      return "txt_" + tx.length + "_" + t1.toString(36) + "_" + t2.toString(36);
    }
    return "";
  }

  function p207FormatJpDateTime(isoOrDate) {
    var dt = (isoOrDate instanceof Date) ? isoOrDate : new Date(isoOrDate || Date.now());
    if (isNaN(dt.getTime())) dt = new Date();
    var y = dt.getFullYear();
    var mo = dt.getMonth() + 1;
    var da = dt.getDate();
    var hh = ("0" + dt.getHours()).slice(-2);
    var mm = ("0" + dt.getMinutes()).slice(-2);
    return {
      iso: dt.toISOString(),
      ymd: y + "-" + ("0" + mo).slice(-2) + "-" + ("0" + da).slice(-2),
      jpShort: mo + "月" + da + "日 " + hh + "時" + mm + "分",
      jpFull: y + "年" + mo + "月" + da + "日 " + hh + "時" + mm + "分"
    };
  }

  function p207ReadJsonArr(key) {
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (err) { void err; return []; }
  }

  function p207WriteJsonArr(key, arr, maxLen) {
    try {
      if (typeof localStorage === "undefined") return;
      var list = Array.isArray(arr) ? arr : [];
      if (maxLen && list.length > maxLen) list = list.slice(list.length - maxLen);
      localStorage.setItem(key, JSON.stringify(list));
    } catch (err) { void err; }
  }

  function p207AppendLog(type, title, detail, meta) {
    var logs = p207ReadJsonArr(P207_LOG_KEY);
    var tInfo = p207FormatJpDateTime(new Date());
    logs.push({
      id: "log_" + Date.now() + "_" + Math.floor(Math.random() * 100000),
      type: String(type || "submit"),
      at: tInfo.iso,
      ymd: tInfo.ymd,
      jpTime: tInfo.jpFull,
      title: String(title || ""),
      detail: String(detail || ""),
      meta: meta || {}
    });
    p207WriteJsonArr(P207_LOG_KEY, logs, P207_MAX_LOGS);
    return logs[logs.length - 1];
  }

  function p207CheckExactDuplicates(items) {
    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    var byFp = {};
    for (var i = 0; i < ledger.length; i++) {
      var rec = ledger[i];
      if (rec && rec.fp && !byFp[rec.fp]) byFp[rec.fp] = rec;
    }
    var hits = [];
    var seenInBatch = {};
    var arr = Array.isArray(items) ? items : [];
    for (var j = 0; j < arr.length; j++) {
      var it = arr[j] || {};
      var fp = it.fp || p207StrictFingerprint(it.dataUrl || "", it.text || "");
      if (!fp) continue;
      if (byFp[fp]) {
        hits.push({
          pageNo: Number(it.pageNo) || (j + 1),
          fileName: String(it.fileName || ""),
          fp: fp,
          matched: byFp[fp]
        });
      } else if (seenInBatch[fp]) {
        hits.push({
          pageNo: Number(it.pageNo) || (j + 1),
          fileName: String(it.fileName || ""),
          fp: fp,
          matched: {
            serialNo: 0,
            jpShort: "今回の添付内（P" + seenInBatch[fp] + "と完全一致）",
            jpFull: "今回の添付内（P" + seenInBatch[fp] + "と完全一致）",
            subject: "",
            fileName: String(it.fileName || "")
          }
        });
      } else {
        seenInBatch[fp] = Number(it.pageNo) || (j + 1);
      }
    }
    return hits;
  }

  function p207RecordSubmissions(entries, batchTag) {
    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    var tInfo = p207FormatJpDateTime(new Date());
    var arr = Array.isArray(entries) ? entries : [];
    var addedNos = [];
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i] || {};
      var fp = e.fp || p207StrictFingerprint(e.dataUrl || "", e.text || "");
      if (!fp) continue;
      var sn = Number(e.serialNo) || 0;
      var r = e.evalResult || {};
      var rec = {
        id: "sub_" + Date.now() + "_" + i + "_" + Math.floor(Math.random() * 10000),
        fp: fp,
        serialNo: sn,
        pageNo: Number(e.pageNo) || (i + 1),
        subject: String(e.subject || r.subject || "未選択"),
        fileName: String(e.fileName || ""),
        level: String(e.attainmentLevel || r.attainmentLevel || "L1"),
        rank: Number(e.rank != null ? e.rank : (r.rank || 0)),
        printedCount: Number(e.printedCount || 0),
        submittedAt: tInfo.iso,
        ymd: tInfo.ymd,
        jpShort: tInfo.jpShort,
        jpFull: tInfo.jpFull,
        authorName: (function () {
          var nm = String(e.authorName || (r._p74Meta && r._p74Meta.name) || "").trim();
          if (!nm && typeof document !== "undefined") {
            try {
              var inp = document.getElementById("v14-p74-name-input") || document.querySelector(".v14-p74-name-disp");
              if (inp) nm = String(inp.value != null ? inp.value : (inp.textContent || "")).trim();
            } catch (err) { void err; }
          }
          return (nm === "氏名未入力") ? "" : nm;
        })(),
        batchTag: String(batchTag || "")
      };
      ledger.push(rec);
      if (sn > 0) addedNos.push("NO" + sn);
    }
    p207WriteJsonArr(P207_LEDGER_KEY, ledger, P207_MAX_LEDGER);
    if (arr.length > 0) {
      p207AppendLog(
        "submit",
        "家庭学習を提出・評価（" + arr.length + "件）",
        (addedNos.length ? (addedNos.slice(0, 6).join("・") + (addedNos.length > 6 ? " ほか" : "")) : "提出記録") + "／" + tInfo.jpShort,
        { count: arr.length, nos: addedNos.slice(0, 20), ymd: tInfo.ymd }
      );
    }
  }

  function p207ShowDuplicateAlertModal(hits) {
    var list = Array.isArray(hits) ? hits : [];
    var mainMsg = "以前に提出したものと同じものが間違えて提出されています。正しいものを添付しなおしてください";
    var detailLines = list.slice(0, 12).map(function (h) {
      var m = h.matched || {};
      var whenTxt = m.jpFull || m.jpShort || "日時不明";
      var noTxt = m.serialNo ? ("NO" + m.serialNo) : "記録済";
      var subTxt = m.subject ? ("／教科：" + m.subject) : "";
      var fnTxt = m.fileName ? ("／" + m.fileName) : "";
      return "・今回のP" + h.pageNo + " ＝ 【" + whenTxt + "】提出（" + noTxt + subTxt + fnTxt + "）と完全一致";
    });
    if (list.length > 12) detailLines.push("…ほか " + (list.length - 12) + " ページも完全一致しています。");

    p207AppendLog(
      "duplicate",
      "重複提出を検知・評価中止（" + list.length + "件一致）",
      detailLines.join(" ｜ "),
      { count: list.length, firstMatchedAt: (list[0] && list[0].matched && list[0].matched.jpFull) || "" }
    );

    if (typeof document === "undefined" || !document.body) return;
    var old = document.getElementById("v23-p207-dup-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "v23-p207-dup-modal";
    ov.setAttribute("data-v23-p207-dup-modal", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;";

    var box = document.createElement("div");
    box.style.cssText = "width:min(680px,96vw);max-height:86vh;overflow-y:auto;background:#fffbeb;border:4px solid #dc2626;border-radius:18px;padding:22px 24px;color:#0f172a;box-shadow:0 20px 50px rgba(0,0,0,.45);";

    var hd = document.createElement("div");
    hd.style.cssText = "font-size:21px;font-weight:900;color:#b91c1c;margin-bottom:10px;";
    hd.textContent = "⚠️ 同じ家庭学習が重複して添付されています";

    var msg = document.createElement("div");
    msg.style.cssText = "font-size:17px;font-weight:900;color:#1e293b;background:#fee2e2;border:2px solid #f87171;border-radius:12px;padding:14px 16px;line-height:1.7;margin-bottom:14px;";
    msg.textContent = mainMsg;

    var subHd = document.createElement("div");
    subHd.style.cssText = "font-size:15.5px;font-weight:900;color:#92400e;margin-bottom:6px;";
    subHd.textContent = "📅 一致した過去の提出日時（評価レポートは作成していません）";

    var ul = document.createElement("div");
    ul.style.cssText = "background:#ffffff;border:2px solid #fcd34d;border-radius:12px;padding:12px 14px;font-size:14.5px;font-weight:700;color:#334155;line-height:1.8;margin-bottom:14px;";
    detailLines.forEach(function (line) {
      var row = document.createElement("div");
      row.textContent = line;
      ul.appendChild(row);
    });

    var note = document.createElement("div");
    note.style.cssText = "font-size:13.5px;color:#475569;margin-bottom:16px;line-height:1.6;";
    note.textContent = "※ 同じ内容でも書き直したりレイアウトが変わっているノート（完全一致しないもの）は、別の家庭学習として正常に評価レポートを作成します。この検知はログに自動記録されました。";

    var foot = document.createElement("div");
    foot.style.cssText = "display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;";
    var btnLog = document.createElement("button");
    btnLog.type = "button";
    btnLog.textContent = "📋 ログ一覧を見る";
    btnLog.style.cssText = "padding:10px 16px;border-radius:10px;border:2px solid #0284c7;background:#e0f2fe;color:#0369a1;font-size:15px;font-weight:900;cursor:pointer;";
    btnLog.onclick = function () {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      p207OpenLogModal();
    };
    var btnOk = document.createElement("button");
    btnOk.type = "button";
    btnOk.textContent = "閉じる（添付しなおす）";
    btnOk.style.cssText = "padding:10px 20px;border-radius:10px;border:2px solid #dc2626;background:#dc2626;color:#ffffff;font-size:15.5px;font-weight:900;cursor:pointer;";
    btnOk.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };

    foot.appendChild(btnLog);
    foot.appendChild(btnOk);
    box.appendChild(hd);
    box.appendChild(msg);
    box.appendChild(subHd);
    box.appendChild(ul);
    box.appendChild(note);
    box.appendChild(foot);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function p207MatchFilter(rec, crit) {
    if (!rec || !crit) return false;
    var mode = crit.mode || "all";
    if (mode === "all") return true;
    if (mode === "past_only") {
      var curMap = crit.currentNoSet || {};
      return !(rec.serialNo && curMap[rec.serialNo]);
    }
    if (mode === "by_no") {
      var noSet = crit.noSet || {};
      return !!(rec.serialNo && noSet[rec.serialNo]);
    }
    if (mode === "by_date") {
      var d = String(rec.ymd || "");
      if (!d) return false;
      if (crit.dateFrom && d < crit.dateFrom) return false;
      if (crit.dateTo && d > crit.dateTo) return false;
      return !!(crit.dateFrom || crit.dateTo);
    }
    if (mode === "by_subject") {
      var sList = Array.isArray(crit.subjects) ? crit.subjects : [];
      if (!sList.length) return false;
      var subj = String(rec.subject || "未選択").trim() || "未選択";
      return sList.indexOf(subj) >= 0;
    }
    if (mode === "by_keyword") {
      var kw = String(crit.keyword || "").trim().toLowerCase();
      if (!kw) return false;
      var hay = (String(rec.fileName || "") + " " + String(rec.subject || "") + " NO" + String(rec.serialNo || "")).toLowerCase();
      return hay.indexOf(kw) >= 0;
    }
    if (mode === "by_level") {
      var lvs = Array.isArray(crit.levels) ? crit.levels : [];
      if (!lvs.length) return false;
      return lvs.indexOf(String(rec.level || "L1").toUpperCase()) >= 0;
    }
    if (mode === "by_printed") {
      var pc = Number(rec.printedCount || 0);
      return crit.printedState === "printed" ? pc > 0 : pc === 0;
    }
    if (mode === "keep_latest") {
      var keepN = Math.max(0, Math.floor(Number(crit.keepLatest) || 0));
      var rankIdx = Number(crit._reverseIdxMap && crit._reverseIdxMap[rec.id]);
      return isFinite(rankIdx) && rankIdx >= keepN;
    }
    return false;
  }

  function p207PreviewDelete(crit) {
    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    var c = Object.assign({}, crit || {});
    if (c.mode === "keep_latest") {
      var rev = {};
      for (var i = 0; i < ledger.length; i++) {
        rev[ledger[ledger.length - 1 - i].id] = i;
      }
      c._reverseIdxMap = rev;
    }
    if (c.mode === "clear_dup_logs" || c.mode === "clear_all_logs" || c.mode === "clear_logs_by_type" || c.mode === "delete_selected_logs") {
      var logs = p207ReadJsonArr(P207_LOG_KEY);
      var matchedLogs = [];
      if (c.mode === "clear_dup_logs") {
        matchedLogs = logs.filter(function (x) { return x && x.type === "duplicate"; });
      } else if (c.mode === "clear_all_logs") {
        matchedLogs = logs.slice();
      } else if (c.mode === "clear_logs_by_type") {
        var tpTarget = String(c.logType || "all");
        matchedLogs = tpTarget === "all" ? logs.slice() : logs.filter(function (x) { return x && x.type === tpTarget; });
      } else if (c.mode === "delete_selected_logs") {
        var idSet = {};
        (Array.isArray(c.logIds) ? c.logIds : []).forEach(function (id) { if (id) idSet[String(id)] = true; });
        matchedLogs = logs.filter(function (x) { return x && x.id && idSet[String(x.id)]; });
      }
      return {
        matched: matchedLogs,
        total: logs.length,
        isLogOnly: true
      };
    }
    var matched = ledger.filter(function (r) { return p207MatchFilter(r, c); });
    return { matched: matched, total: ledger.length, isLogOnly: false };
  }

  function p207ExecuteDelete(password, crit) {
    if (!p207VerifyPassword(password)) {
      p207AppendLog("delete_denied", "削除パスワード不一致", "不正なパスワード入力により削除を拒否しました", { mode: crit && crit.mode });
      return { ok: false, error: "パスワードが違います。正しいパスワードを入力してください。" };
    }
    var c = Object.assign({}, crit || {});
    if (c.mode === "clear_dup_logs" || c.mode === "clear_all_logs" || c.mode === "clear_logs_by_type" || c.mode === "delete_selected_logs") {
      var logsNow = p207ReadJsonArr(P207_LOG_KEY);
      var keptLogs = logsNow.slice();
      var removedLogs = 0;
      var logsClearedOnly = false;
      if (c.mode === "clear_dup_logs") {
        keptLogs = logsNow.filter(function (x) { return !x || x.type !== "duplicate"; });
        removedLogs = logsNow.length - keptLogs.length;
        p207WriteJsonArr(P207_LOG_KEY, keptLogs, P207_MAX_LOGS);
        p207AppendLog("delete", "重複ログをクリア（" + removedLogs + "件）", "パスワード認証により重複検知ログを削除しました", { mode: c.mode, removedCount: removedLogs });
      } else if (c.mode === "clear_all_logs") {
        removedLogs = logsNow.length;
        p207WriteJsonArr(P207_LOG_KEY, [], P207_MAX_LOGS);
        logsClearedOnly = true;
      } else if (c.mode === "clear_logs_by_type") {
        var tpDel = String(c.logType || "all");
        if (tpDel === "all") {
          removedLogs = logsNow.length;
          p207WriteJsonArr(P207_LOG_KEY, [], P207_MAX_LOGS);
          logsClearedOnly = true;
        } else {
          keptLogs = logsNow.filter(function (x) { return !x || x.type !== tpDel; });
          removedLogs = logsNow.length - keptLogs.length;
          p207WriteJsonArr(P207_LOG_KEY, keptLogs, P207_MAX_LOGS);
          if (tpDel !== "delete") {
            p207AppendLog("delete", "種別ログを削除（" + removedLogs + "件）", "パスワード認証により種別「" + p208LogTypeLabel(tpDel) + "」のログを削除しました", { mode: c.mode, logType: tpDel, removedCount: removedLogs });
          }
        }
      } else if (c.mode === "delete_selected_logs") {
        var delIdSet = {};
        (Array.isArray(c.logIds) ? c.logIds : []).forEach(function (id) { if (id) delIdSet[String(id)] = true; });
        keptLogs = logsNow.filter(function (x) { return !(x && x.id && delIdSet[String(x.id)]); });
        removedLogs = logsNow.length - keptLogs.length;
        p207WriteJsonArr(P207_LOG_KEY, keptLogs, P207_MAX_LOGS);
        if (!c.silent) {
          p207AppendLog("delete", "選択ログを個別削除（" + removedLogs + "件）", "パスワード認証により指定した操作ログを削除しました", { mode: c.mode, removedCount: removedLogs });
        }
      }
      return { ok: true, removedCount: removedLogs, remainingLogs: keptLogs.length, logsCleared: logsClearedOnly };
    }

    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    if (c.mode === "keep_latest") {
      var rev = {};
      for (var i = 0; i < ledger.length; i++) rev[ledger[ledger.length - 1 - i].id] = i;
      c._reverseIdxMap = rev;
    }
    var kept = [];
    var removed = [];
    var removedNoSet = {};
    for (var j = 0; j < ledger.length; j++) {
      if (p207MatchFilter(ledger[j], c)) {
        removed.push(ledger[j]);
        if (ledger[j].serialNo) removedNoSet[Number(ledger[j].serialNo)] = true;
      } else {
        kept.push(ledger[j]);
      }
    }
    p207WriteJsonArr(P207_LEDGER_KEY, kept, P207_MAX_LEDGER);

    // NOカタログ連動削除
    try {
      var cat = readNoCatalogP148();
      var changed = false;
      Object.keys(removedNoSet).forEach(function (k) {
        if (cat[k]) { delete cat[k]; changed = true; }
      });
      if (c.mode === "all") { cat = {}; changed = true; }
      if (changed) writeNoCatalogP148(cat);
    } catch (err) { void err; }

    // 端末IndexedDBアーカイブ連動削除
    try {
      if (typeof indexedDB !== "undefined") {
        openArchiveDb().then(function (db) {
          if (!db) return;
          if (c.mode === "all") {
            var txAll = db.transaction(ARCHIVE_STORE, "readwrite");
            txAll.objectStore(ARCHIVE_STORE).clear();
            txAll.oncomplete = refreshArchiveButtonCount;
            return;
          }
          listArchiveRecords().then(function (recs) {
            var tx = db.transaction(ARCHIVE_STORE, "readwrite");
            var st = tx.objectStore(ARCHIVE_STORE);
            recs.forEach(function (ar) {
              var sn = Number(ar && ar.serialNo);
              if ((sn && removedNoSet[sn]) || p207MatchFilter({
                id: ar.id, serialNo: sn, ymd: ar.date, subject: ar.subject, fileName: ar.fileName, level: ar.attainmentLevel
              }, c)) {
                st.delete(ar.id);
              }
            });
            tx.oncomplete = refreshArchiveButtonCount;
          });
        });
      }
    } catch (err) { void err; }

/* === PHASE209_RESET_START === */
    try {
      if (c.mode === "all") {
        p211ClearAnnotations();
      } else if (removedNoSet) {
        p211RemoveAnnotationsByNos(removedNoSet);
      }
    } catch (err) { void err; }
    var serialResetToOne = false;
    var logsCleared = false;
    if (c.mode === "all") {
      // 全件削除時のみ通し番号をリセット（次回追加分がNO1からになる）
      state._p137SerialCounter = 0;
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("sl_v23_home_study_serial_counter_v1", "0");
        }
      } catch (err) { void err; }
      serialResetToOne = true;
      if (c.alsoClearLogs) {
        p207WriteJsonArr(P207_LOG_KEY, [], P207_MAX_LOGS);
        logsCleared = true;
      }
    }
    if (!logsCleared) {
      p207AppendLog(
        "delete",
        "過去の家庭学習を削除（" + removed.length + "件）",
        "条件：" + String(c.summaryLabel || c.mode || "指定条件") + "／残存記録：" + kept.length + "件" + (serialResetToOne ? "／NOを1からリセット" : "／NO連番は維持"),
        { mode: c.mode, removedCount: removed.length, remainingCount: kept.length, serialResetToOne: serialResetToOne }
      );
    }
    return { ok: true, removedCount: removed.length, remainingCount: kept.length, serialResetToOne: serialResetToOne, logsCleared: logsCleared };
/* === PHASE209_RESET_END === */
  }

/* === PHASE208_LOG_EXPORT_START === */
  function p208LogTypeLabel(tp) {
    if (tp === "duplicate") return "重複ブロック";
    if (tp === "submit") return "提出・評価";
    if (tp === "delete") return "削除実行";
    if (tp === "delete_denied") return "認証拒否";
    return String(tp || "その他");
  }

  function p208CsvCell(val) {
    var s = String(val == null ? "" : val).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function p208BuildLogsCsv(logs) {
    var list = Array.isArray(logs) ? logs : [];
    var rows = [
      ["種別", "日時", "見出し", "詳細", "ログID"].map(p208CsvCell).join(",")
    ];
    for (var i = 0; i < list.length; i++) {
      var lg = list[i] || {};
      rows.push([
        p208LogTypeLabel(lg.type),
        lg.jpTime || lg.at || "",
        lg.title || "",
        lg.detail || "",
        lg.id || ""
      ].map(p208CsvCell).join(","));
    }
    return String.fromCharCode(0xFEFF) + rows.join("\r\n");
  }

  function p208DownloadLogsCsv(logs, filePrefix) {
    var csv = p208BuildLogsCsv(logs);
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return csv;
    var stamp = p207FormatJpDateTime(new Date()).ymd.replace(/-/g, "");
    var fname = (filePrefix || "kateigakusyu_logs") + "_" + stamp + ".csv";
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fname;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (err) { void err; }
    }, 300);
    return csv;
  }

  function p208BuildPrintDocDom(doc, logs, filterSummary, orientation) {
    var isLand = orientation === "landscape";
    var list = Array.isArray(logs) ? logs : [];
    var nowTxt = p207FormatJpDateTime(new Date()).jpFull;

    var st = doc.createElement("style");
    st.textContent =
      "@page{size:A4 " + (isLand ? "landscape" : "portrait") + ";margin:12mm;}" +
      "body{font-family:'BIZ UDPGothic','Yu Gothic UI','Meiryo',sans-serif;color:#0f172a;margin:0;padding:0;font-size:11pt;line-height:1.45;}" +
      ".hd{border-bottom:2.5px solid #0369a1;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:flex-end;gap:10px;}" +
      ".hd h1{font-size:15pt;margin:0;color:#0c4a6e;}" +
      ".meta{font-size:9pt;color:#475569;text-align:right;}" +
      ".sub{font-size:9.5pt;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:6px 10px;margin-bottom:10px;}" +
      "table{width:100%;border-collapse:collapse;table-layout:fixed;}" +
      "th,td{border:1px solid #94a3b8;padding:5px 7px;vertical-align:top;word-break:break-word;font-size:9.5pt;}" +
      "th{background:#e0f2fe;color:#0c4a6e;font-weight:700;text-align:left;}" +
      "tr:nth-child(even) td{background:#f8fafc;}" +
      ".tp-dup{color:#b91c1c;font-weight:700;}.tp-sub{color:#166534;font-weight:700;}.tp-del{color:#9a3412;font-weight:700;}.tp-den{color:#6b21a8;font-weight:700;}";
    doc.head.appendChild(st);

    var hd = doc.createElement("div");
    hd.className = "hd";
    var h1 = doc.createElement("h1");
    h1.textContent = "家庭学習 提出・重複・削除ログ一覧（A4" + (isLand ? "横" : "縦") + "）";
    var meta = doc.createElement("div");
    meta.className = "meta";
    meta.textContent = "出力日時：" + nowTxt + " ／ 件数：" + list.length + "件";
    hd.appendChild(h1);
    hd.appendChild(meta);
    doc.body.appendChild(hd);

    var sub = doc.createElement("div");
    sub.className = "sub";
    sub.textContent = "表示条件：" + String(filterSummary || "すべてのログ");
    doc.body.appendChild(sub);

    var tbl = doc.createElement("table");
    var thead = doc.createElement("thead");
    var htr = doc.createElement("tr");
    [
      { t: "種別", w: "14%" },
      { t: "日時", w: "20%" },
      { t: "見出し", w: "24%" },
      { t: "詳細", w: "42%" }
    ].forEach(function (col) {
      var th = doc.createElement("th");
      th.style.width = col.w;
      th.textContent = col.t;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    tbl.appendChild(thead);

    var tbody = doc.createElement("tbody");
    if (!list.length) {
      var etr = doc.createElement("tr");
      var etd = doc.createElement("td");
      etd.colSpan = 4;
      etd.style.textAlign = "center";
      etd.textContent = "該当するログはありません。";
      etr.appendChild(etd);
      tbody.appendChild(etr);
    } else {
      list.forEach(function (lg) {
        var tr = doc.createElement("tr");
        var td1 = doc.createElement("td");
        td1.textContent = p208LogTypeLabel(lg.type);
        td1.className = lg.type === "duplicate" ? "tp-dup" : (lg.type === "delete" ? "tp-del" : (lg.type === "delete_denied" ? "tp-den" : "tp-sub"));
        var td2 = doc.createElement("td");
        td2.textContent = lg.jpTime || lg.at || "";
        var td3 = doc.createElement("td");
        td3.textContent = lg.title || "";
        var td4 = doc.createElement("td");
        td4.textContent = lg.detail || "";
        tr.appendChild(td1);
        tr.appendChild(td2);
        tr.appendChild(td3);
        tr.appendChild(td4);
        tbody.appendChild(tr);
      });
    }
    tbl.appendChild(tbody);
    doc.body.appendChild(tbl);
  }

  function p208PrintLogsA4(logs, filterSummary, orientation) {
    if (typeof document === "undefined" || !document.body) return false;
    var oldFr = document.getElementById("v23-p208-print-iframe");
    if (oldFr && oldFr.parentNode) oldFr.parentNode.removeChild(oldFr);

    var ifr = document.createElement("iframe");
    ifr.id = "v23-p208-print-iframe";
    ifr.setAttribute("aria-hidden", "true");
    ifr.setAttribute("sandbox", "allow-same-origin allow-modals");
    ifr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
    document.body.appendChild(ifr);

    try {
      var idoc = ifr.contentDocument || (ifr.contentWindow && ifr.contentWindow.document);
      if (!idoc || !idoc.head || !idoc.body) return false;
      p208BuildPrintDocDom(idoc, logs, filterSummary, orientation);
      setTimeout(function () {
        try {
          if (ifr.contentWindow && typeof ifr.contentWindow.print === "function") {
            ifr.contentWindow.focus();
            ifr.contentWindow.print();
          }
        } catch (err) { void err; }
        setTimeout(function () {
          try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (err) { void err; }
        }, 1500);
      }, 80);
      return true;
    } catch (err) {
      void err;
      return false;
    }
  }
/* === PHASE208_LOG_EXPORT_END === */
  function p207OpenLogModal() {
    if (typeof document === "undefined" || !document.body) return;
    var old = document.getElementById("v23-p207-log-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ov = document.createElement("div");
    ov.id = "v23-p207-log-modal";
    ov.setAttribute("data-v23-p207-log-modal", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:14px;font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;";

    var box = document.createElement("div");
    box.style.cssText = "width:min(960px,96vw);height:min(86vh,760px);display:flex;flex-direction:column;background:#fffbeb;border:3px solid #0284c7;border-radius:18px;overflow:hidden;color:#0f172a;box-shadow:0 20px 50px rgba(0,0,0,.45);";

    var hd = document.createElement("div");
    hd.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;background:linear-gradient(90deg,#1e3a8a,#0369a1);color:#fff;";
    var ttl = document.createElement("div");
    ttl.style.cssText = "font-size:19px;font-weight:900;color:#fef08a;";
    ttl.textContent = "📋 家庭学習 提出・重複・削除ログ一覧";
    var cls = document.createElement("button");
    cls.type = "button";
    cls.textContent = "✕ とじる";
    cls.style.cssText = "padding:8px 15px;border-radius:9px;border:2px solid #fecaca;background:#dc2626;color:#fff;font-size:14.5px;font-weight:900;cursor:pointer;";
    cls.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    hd.appendChild(ttl);
    hd.appendChild(cls);

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 16px;background:#f8fafc;border-bottom:2px solid #cbd5e1;";
    var typeSel = document.createElement("select");
    typeSel.style.cssText = "padding:7px 11px;border-radius:8px;border:2px solid #0284c7;font-size:14.5px;font-weight:800;background:#fff;color:#0f172a;";
    [
      ["all", "すべてのログ"],
      ["duplicate", "⚠️ 重複提出ブロックのみ"],
      ["submit", "✅ 通常提出・評価のみ"],
      ["delete", "🗑️ 削除実行ログのみ"],
      ["delete_denied", "🔒 パスワード不一致のみ"]
    ].forEach(function (pair) {
      var o = document.createElement("option");
      o.value = pair[0];
      o.textContent = pair[1];
      typeSel.appendChild(o);
    });
    var kwInp = document.createElement("input");
    kwInp.type = "text";
    kwInp.placeholder = "日時・NO・教科・内容で検索…";
    kwInp.style.cssText = "flex:1;min-width:180px;padding:7px 11px;border-radius:8px;border:2px solid #94a3b8;font-size:14.5px;font-weight:700;";
    var cntSpan = document.createElement("span");
    cntSpan.style.cssText = "font-size:14px;font-weight:900;color:#0369a1;";
    bar.appendChild(typeSel);
    bar.appendChild(kwInp);
    bar.appendChild(cntSpan);
/* === PHASE208_MODAL_BTNS_START === */
    var currentFilteredP208 = [];
    var btnCsvP208 = document.createElement("button");
    btnCsvP208.type = "button";
    btnCsvP208.setAttribute("data-v23-p208-log-csv", "1");
    btnCsvP208.textContent = "📥 CSV出力";
    btnCsvP208.style.cssText = "padding:7px 13px;border-radius:8px;border:2px solid #059669;background:#059669;color:#ffffff;font-size:14px;font-weight:900;cursor:pointer;";
    btnCsvP208.onclick = function () { p208DownloadLogsCsv(currentFilteredP208, "kateigakusyu_logs"); };
    var orientSelP210 = document.createElement("select");
    orientSelP210.setAttribute("data-v23-p210-log-orient", "1");
    orientSelP210.style.cssText = "padding:7px 10px;border-radius:8px;border:2px solid #0284c7;background:#ffffff;color:#0f172a;font-size:14px;font-weight:800;";
    [["portrait", "A4縦"], ["landscape", "A4横"]].forEach(function (pair) {
      var oo = document.createElement("option");
      oo.value = pair[0];
      oo.textContent = pair[1];
      orientSelP210.appendChild(oo);
    });
    var btnPrtP208 = document.createElement("button");
    btnPrtP208.type = "button";
    btnPrtP208.setAttribute("data-v23-p208-log-print", "1");
    btnPrtP208.textContent = "🖨️ A4印刷";
    btnPrtP208.style.cssText = "padding:7px 13px;border-radius:8px;border:2px solid #0284c7;background:#0284c7;color:#ffffff;font-size:14px;font-weight:900;cursor:pointer;";
    btnPrtP208.onclick = function () {
      var tpLbl = typeSel.options[typeSel.selectedIndex] ? typeSel.options[typeSel.selectedIndex].text : "すべてのログ";
      var qTxt = String(kwInp.value || "").trim();
      p208PrintLogsA4(currentFilteredP208, tpLbl + (qTxt ? (" ／ 検索：「" + qTxt + "」") : ""), orientSelP210.value);
    };
    var selectedLogIdsP212 = {};
    function askLogDeletePasswordP212(label, onPass) {
      requestDeletePassword(label, function (pwVal) {
        onPass(pwVal);
      });
    }
    var btnDelSelLog = document.createElement("button");
    btnDelSelLog.type = "button";
    btnDelSelLog.setAttribute("data-v23-p212-log-del-sel", "1");
    btnDelSelLog.textContent = "🗑️ 選択ログ削除";
    btnDelSelLog.style.cssText = "padding:7px 11px;border-radius:8px;border:2px solid #f97316;background:#ea580c;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";
    btnDelSelLog.onclick = function () {
      var ids = Object.keys(selectedLogIdsP212).filter(function (k) { return selectedLogIdsP212[k]; });
      if (!ids.length) return;
      askLogDeletePasswordP212("選択したログ（" + ids.length + "件）を削除", function (pwVal) {
        var r = p207ExecuteDelete(pwVal, { mode: "delete_selected_logs", logIds: ids });
        if (r && r.ok) { selectedLogIdsP212 = {}; renderLogs(); }
      });
    };
    var btnDelTypeLog = document.createElement("button");
    btnDelTypeLog.type = "button";
    btnDelTypeLog.setAttribute("data-v23-p212-log-del-type", "1");
    btnDelTypeLog.textContent = "🧹 表示種別を削除";
    btnDelTypeLog.style.cssText = "padding:7px 11px;border-radius:8px;border:2px solid #ef4444;background:#b91c1c;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";
    btnDelTypeLog.onclick = function () {
      var tpNow = typeSel.value || "all";
      var tpLblNow = typeSel.options[typeSel.selectedIndex] ? typeSel.options[typeSel.selectedIndex].text : "すべてのログ";
      askLogDeletePasswordP212("ログ削除（" + tpLblNow + "）", function (pwVal) {
        var r = p207ExecuteDelete(pwVal, tpNow === "all" ? { mode: "clear_all_logs" } : { mode: "clear_logs_by_type", logType: tpNow });
        if (r && r.ok) { selectedLogIdsP212 = {}; renderLogs(); }
      });
    };
    bar.appendChild(btnCsvP208);
    bar.appendChild(orientSelP210);
    bar.appendChild(btnPrtP208);
    bar.appendChild(btnDelSelLog);
    bar.appendChild(btnDelTypeLog);
/* === PHASE208_MODAL_BTNS_END === */

    var body = document.createElement("div");
    body.style.cssText = "flex:1;overflow-y:auto;padding:12px 16px;display:flex;flex-direction:column;gap:8px;";

    function renderLogs() {
      v23Clear(body);
      var all = p207ReadJsonArr(P207_LOG_KEY).slice().reverse();
      var tp = typeSel.value;
      var q = String(kwInp.value || "").trim().toLowerCase();
      var filtered = all.filter(function (lg) {
        if (!lg) return false;
        if (tp !== "all" && lg.type !== tp) return false;
        if (q) {
          var hay = (String(lg.jpTime || "") + " " + String(lg.title || "") + " " + String(lg.detail || "")).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      currentFilteredP208 = filtered;
      cntSpan.textContent = "表示：" + filtered.length + " / 全" + all.length + "件";
      if (!filtered.length) {
        var emp = document.createElement("div");
        emp.style.cssText = "padding:24px;text-align:center;color:#64748b;font-size:15.5px;font-weight:800;";
        emp.textContent = "該当するログはまだありません。";
        body.appendChild(emp);
        return;
      }
      var badgeStyleMap = {
        duplicate: { bg: "#fee2e2", bd: "#ef4444", fg: "#b91c1c", label: "⚠️ 重複ブロック" },
        submit: { bg: "#dcfce7", bd: "#22c55e", fg: "#166534", label: "✅ 提出・評価" },
        delete: { bg: "#ffedd5", bd: "#f97316", fg: "#9a3412", label: "🗑️ 削除実行" },
        delete_denied: { bg: "#f3e8ff", bd: "#a855f7", fg: "#6b21a8", label: "🔒 認証拒否" }
      };
      filtered.slice(0, 300).forEach(function (lg) {
        var st = badgeStyleMap[lg.type] || badgeStyleMap.submit;
        var card = document.createElement("div");
        card.style.cssText = "background:#ffffff;border:2px solid " + st.bd + ";border-left:8px solid " + st.bd + ";border-radius:11px;padding:10px 14px;";
        var top = document.createElement("div");
        top.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:4px;";
        if (lg.id) {
          var lChk = document.createElement("input");
          lChk.type = "checkbox";
          lChk.setAttribute("data-v23-p212-log-chk", String(lg.id));
          lChk.checked = !!selectedLogIdsP212[String(lg.id)];
          lChk.style.cssText = "width:16px;height:16px;cursor:pointer;";
          lChk.onchange = function () { selectedLogIdsP212[String(lg.id)] = !!lChk.checked; };
          top.appendChild(lChk);
        }
        var bdg = document.createElement("span");
        bdg.style.cssText = "padding:2px 10px;border-radius:999px;background:" + st.bg + ";color:" + st.fg + ";font-size:13px;font-weight:900;";
        bdg.textContent = st.label;
        var tm = document.createElement("span");
        tm.style.cssText = "font-size:13.5px;font-weight:800;color:#475569;";
        tm.textContent = lg.jpTime || lg.at || "";
        var tt = document.createElement("span");
        tt.style.cssText = "font-size:15px;font-weight:900;color:#0f172a;";
        tt.textContent = lg.title || "";
        top.appendChild(bdg);
        top.appendChild(tm);
        top.appendChild(tt);
        var det = document.createElement("div");
        det.style.cssText = "font-size:14px;color:#334155;line-height:1.6;word-break:break-word;";
        det.textContent = lg.detail || "";
        card.appendChild(top);
        card.appendChild(det);
        body.appendChild(card);
      });
    }

    typeSel.onchange = renderLogs;
    kwInp.oninput = renderLogs;
    renderLogs();

/* === PHASE211_CHECKLIST_TAB_START === */
    var tabBar211 = document.createElement("div");
    tabBar211.style.cssText = "display:flex;gap:8px;padding:8px 16px;background:#e0f2fe;border-bottom:2px solid #7dd3fc;";
    var tabBtnLogs = document.createElement("button");
    tabBtnLogs.type = "button";
    tabBtnLogs.setAttribute("data-v23-p211-tab-logs", "1");
    tabBtnLogs.textContent = "📋 操作ログ一覧";
    var tabBtnCheck = document.createElement("button");
    tabBtnCheck.type = "button";
    tabBtnCheck.setAttribute("data-v23-p211-tab-check", "1");
    tabBtnCheck.textContent = "🏫 提出チェック＆再挑戦一覧（教員・保護者向け）";

    var checkWrap = document.createElement("div");
    checkWrap.setAttribute("data-v23-p211-check-pane", "1");
    checkWrap.style.cssText = "display:none;flex:1;flex-direction:column;overflow:hidden;";

    var chkFilterBar = document.createElement("div");
    chkFilterBar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 16px;background:#f8fafc;border-bottom:2px solid #cbd5e1;";

    var perSel = document.createElement("select");
    perSel.setAttribute("data-v23-p211-chk-period", "1");
    perSel.style.cssText = "padding:6px 10px;border-radius:8px;border:2px solid #0284c7;background:#fff;color:#0f172a;font-size:13.5px;font-weight:800;";
    [
      ["all", "全期間"],
      ["this_month", "今月"],
      ["last7", "直近7日"],
      ["term1", "1学期（4〜7月）"],
      ["term2", "2学期（8〜12月）"],
      ["term3", "3学期（1〜3月）"],
      ["custom", "日付範囲指定"]
    ].forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0];
      o.textContent = p[1];
      perSel.appendChild(o);
    });

    var fromInp = document.createElement("input");
    fromInp.type = "date";
    fromInp.setAttribute("data-v23-p211-chk-from", "1");
    fromInp.style.cssText = "display:none;padding:5px 8px;border-radius:7px;border:1.5px solid #94a3b8;font-size:13px;";
    var toInp = document.createElement("input");
    toInp.type = "date";
    toInp.setAttribute("data-v23-p211-chk-to", "1");
    toInp.style.cssText = "display:none;padding:5px 8px;border-radius:7px;border:1.5px solid #94a3b8;font-size:13px;";

    var subjSel211 = document.createElement("select");
    subjSel211.setAttribute("data-v23-p211-chk-subj", "1");
    subjSel211.style.cssText = "padding:6px 10px;border-radius:8px;border:2px solid #0284c7;background:#fff;color:#0f172a;font-size:13.5px;font-weight:800;";
    var allSO = document.createElement("option");
    allSO.value = "all";
    allSO.textContent = "すべての教科";
    subjSel211.appendChild(allSO);
    p211StandardSubjects().forEach(function (sb) {
      var o = document.createElement("option");
      o.value = sb;
      o.textContent = sb;
      subjSel211.appendChild(o);
    });

    var nameInp211 = document.createElement("input");
    nameInp211.type = "text";
    nameInp211.setAttribute("data-v23-p211-chk-author", "1");
    nameInp211.placeholder = "氏名で絞り込み…";
    nameInp211.style.cssText = "width:140px;padding:6px 9px;border-radius:8px;border:2px solid #94a3b8;font-size:13.5px;font-weight:700;";

    var flagSel211 = document.createElement("select");
    flagSel211.setAttribute("data-v23-p211-chk-flag", "1");
    flagSel211.style.cssText = "padding:6px 10px;border-radius:8px;border:2px solid #f59e0b;background:#fff;color:#0f172a;font-size:13.5px;font-weight:800;";
    [
      ["all", "すべて表示"],
      ["retry", "🔁 再挑戦推奨のみ（R60未満/要確認）"],
      ["review", "🔍 要確認マークのみ"],
      ["favorite", "⭐ お気に入りのみ"]
    ].forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0];
      o.textContent = p[1];
      flagSel211.appendChild(o);
    });

    var chkOrientSel = document.createElement("select");
    chkOrientSel.setAttribute("data-v23-p211-chk-orient", "1");
    chkOrientSel.style.cssText = "padding:6px 9px;border-radius:8px;border:2px solid #0284c7;background:#fff;color:#0f172a;font-size:13.5px;font-weight:800;";
    [["portrait", "A4縦"], ["landscape", "A4横"]].forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0];
      o.textContent = p[1];
      chkOrientSel.appendChild(o);
    });

    var btnChkCsv = document.createElement("button");
    btnChkCsv.type = "button";
    btnChkCsv.setAttribute("data-v23-p211-chk-csv", "1");
    btnChkCsv.textContent = "📥 チェック表CSV";
    btnChkCsv.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #059669;background:#059669;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";

    var btnChkPrt = document.createElement("button");
    btnChkPrt.type = "button";
    btnChkPrt.setAttribute("data-v23-p211-chk-print", "1");
    btnChkPrt.textContent = "🖨️ チェック表A4印刷";
    btnChkPrt.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #0284c7;background:#0284c7;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";

    chkFilterBar.appendChild(perSel);
    chkFilterBar.appendChild(fromInp);
    chkFilterBar.appendChild(toInp);
    chkFilterBar.appendChild(subjSel211);
    chkFilterBar.appendChild(nameInp211);
    chkFilterBar.appendChild(flagSel211);
    chkFilterBar.appendChild(btnChkCsv);
    chkFilterBar.appendChild(chkOrientSel);
    chkFilterBar.appendChild(btnChkPrt);

    var chkBody = document.createElement("div");
    chkBody.style.cssText = "flex:1;overflow-y:auto;padding:12px 16px;display:flex;flex-direction:column;gap:10px;";

    var latestCheckRes = null;
    function currentCheckLabel() {
      var pTxt = perSel.options[perSel.selectedIndex] ? perSel.options[perSel.selectedIndex].text : "全期間";
      if (perSel.value === "custom") pTxt = (fromInp.value || "開始なし") + "〜" + (toInp.value || "終了なし");
      var sTxt = subjSel211.value === "all" ? "全教科" : subjSel211.value;
      var aTxt = String(nameInp211.value || "").trim();
      var fTxt = flagSel211.options[flagSel211.selectedIndex] ? flagSel211.options[flagSel211.selectedIndex].text : "";
      return "期間：" + pTxt + " ／ 教科：" + sTxt + (aTxt ? (" ／ 氏名：「" + aTxt + "」") : "") + " ／ 条件：" + fTxt;
    }

    function renderCheckPane() {
      fromInp.style.display = perSel.value === "custom" ? "inline-block" : "none";
      toInp.style.display = perSel.value === "custom" ? "inline-block" : "none";
      v23Clear(chkBody);
      var res = p211FilterCheckRecords({
        period: perSel.value,
        fromYmd: fromInp.value,
        toYmd: toInp.value,
        subject: subjSel211.value,
        authorQuery: nameInp211.value,
        flag: flagSel211.value
      });
      latestCheckRes = res;

      var sumBox = document.createElement("div");
      sumBox.style.cssText = "display:flex;flex-wrap:wrap;gap:10px;padding:10px 14px;border-radius:12px;background:#ffffff;border:2px solid #0284c7;";
      [
        ["該当提出数", res.summary.count + "件", "#0369a1"],
        ["平均ランク", "R" + res.summary.avgRank, "#047857"],
        ["要確認", res.summary.reviewCount + "件", "#b45309"],
        ["再挑戦推奨", res.summary.retryCount + "件", "#b91c1c"],
        ["お気に入り", res.summary.favCount + "件", "#7c3aed"]
      ].forEach(function (k) {
        var pill = document.createElement("div");
        pill.style.cssText = "padding:6px 12px;border-radius:10px;background:#f8fafc;border:1.5px solid #cbd5e1;font-size:13.5px;font-weight:900;color:" + k[2] + ";";
        pill.textContent = k[0] + "：" + k[1];
        sumBox.appendChild(pill);
      });
      chkBody.appendChild(sumBox);

      var missBox = document.createElement("div");
      missBox.style.cssText = "padding:10px 14px;border-radius:12px;background:#fefce8;border:2px solid #eab308;";
      var missTitle = document.createElement("div");
      missTitle.style.cssText = "font-size:14px;font-weight:900;color:#854d0e;margin-bottom:4px;";
      missTitle.textContent = "📌 この期間の未提出（未取組）教科（" + res.missingSubjects.length + "教科）";
      var missTxt = document.createElement("div");
      missTxt.style.cssText = "font-size:13.5px;font-weight:800;color:#713f12;";
      missTxt.textContent = res.missingSubjects.length ? res.missingSubjects.join(" ／ ") : "🎉 全教科に取り組んでいます！";
      missBox.appendChild(missTitle);
      missBox.appendChild(missTxt);
      chkBody.appendChild(missBox);

      if (res.retryList.length) {
        var rtBox = document.createElement("div");
        rtBox.style.cssText = "padding:10px 14px;border-radius:12px;background:#fff1f2;border:2px solid #f43f5e;";
        var rtHd = document.createElement("div");
        rtHd.style.cssText = "font-size:14px;font-weight:900;color:#9f1239;margin-bottom:6px;";
        rtHd.textContent = "🔁 再挑戦・見直しおすすめリスト（" + res.retryList.length + "件）";
        rtBox.appendChild(rtHd);
        res.retryList.slice(0, 20).forEach(function (item) {
          var row = document.createElement("div");
          row.style.cssText = "font-size:13px;font-weight:800;color:#881337;padding:3px 0;border-bottom:1px dashed #fda4af;";
          row.textContent = "NO" + (item.serialNo || "-") + " [" + item.subject + "] R" + item.rank + "（" + item.ymd + "）" + (item.needsReview ? " 🔍要確認" : "") + (item.memo ? (" ／ メモ：" + item.memo) : "");
          rtBox.appendChild(row);
        });
        chkBody.appendChild(rtBox);
      }

      var tbl = document.createElement("table");
      tbl.style.cssText = "width:100%;border-collapse:collapse;background:#fff;font-size:13px;";
      var thead = document.createElement("thead");
      var htr = document.createElement("tr");
      ["NO", "提出日時", "氏名", "教科", "ランク", "印", "振り返りメモ"].forEach(function (thLabel) {
        var th = document.createElement("th");
        th.style.cssText = "padding:7px 8px;border:1px solid #cbd5e1;background:#e0f2fe;color:#0f172a;font-weight:900;text-align:left;";
        th.textContent = thLabel;
        htr.appendChild(th);
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);
      var tbody = document.createElement("tbody");
      if (!res.records.length) {
        var etr = document.createElement("tr");
        var etd = document.createElement("td");
        etd.colSpan = 7;
        etd.style.cssText = "padding:16px;text-align:center;color:#64748b;font-weight:800;border:1px solid #cbd5e1;";
        etd.textContent = "条件に一致する提出記録はありません。";
        etr.appendChild(etd);
        tbody.appendChild(etr);
      } else {
        res.records.slice(0, 200).forEach(function (rec) {
          var tr = document.createElement("tr");
          var markTxt = [rec.favorite ? "⭐" : "", rec.needsReview ? "🔍" : "", rec.isRetry ? "🔁" : ""].filter(Boolean).join(" ") || "─";
          [
            "NO" + (rec.serialNo || "-"),
            rec.jpShort || rec.ymd || "",
            rec.authorName || "未入力",
            rec.subject || "未選択",
            "R" + rec.rank + " (" + rec.level + ")",
            markTxt,
            rec.memo || ""
          ].forEach(function (val) {
            var td = document.createElement("td");
            td.style.cssText = "padding:6px 8px;border:1px solid #cbd5e1;color:#0f172a;font-weight:700;word-break:break-word;";
            td.textContent = String(val);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
      }
      tbl.appendChild(tbody);
      chkBody.appendChild(tbl);
    }

    perSel.onchange = renderCheckPane;
    fromInp.onchange = renderCheckPane;
    toInp.onchange = renderCheckPane;
    subjSel211.onchange = renderCheckPane;
    nameInp211.oninput = renderCheckPane;
    flagSel211.onchange = renderCheckPane;
    btnChkCsv.onclick = function () {
      if (!latestCheckRes) renderCheckPane();
      p211ExportCheckListCsv(latestCheckRes, currentCheckLabel());
    };
    btnChkPrt.onclick = function () {
      if (!latestCheckRes) renderCheckPane();
      p211PrintCheckListA4(latestCheckRes, currentCheckLabel(), chkOrientSel.value);
    };

    checkWrap.appendChild(chkFilterBar);
    checkWrap.appendChild(chkBody);

    function switchLogModalTab(mode) {
      var isChk = mode === "check";
      bar.style.display = isChk ? "none" : "flex";
      body.style.display = isChk ? "none" : "flex";
      checkWrap.style.display = isChk ? "flex" : "none";
      tabBtnLogs.style.cssText = "padding:7px 14px;border-radius:9px;border:2px solid #0284c7;font-size:14px;font-weight:900;cursor:pointer;" + (isChk ? "background:#ffffff;color:#0369a1;" : "background:#0369a1;color:#ffffff;");
      tabBtnCheck.style.cssText = "padding:7px 14px;border-radius:9px;border:2px solid #0f766e;font-size:14px;font-weight:900;cursor:pointer;" + (isChk ? "background:#0f766e;color:#ffffff;" : "background:#ffffff;color:#0f766e;");
      if (isChk) renderCheckPane();
    }
    tabBtnLogs.onclick = function () { switchLogModalTab("logs"); };
    tabBtnCheck.onclick = function () { switchLogModalTab("check"); };
    tabBar211.appendChild(tabBtnLogs);
    tabBar211.appendChild(tabBtnCheck);
    switchLogModalTab("logs");
/* === PHASE211_CHECKLIST_TAB_END === */

    box.appendChild(hd);
    box.appendChild(tabBar211);
    box.appendChild(bar);
    box.appendChild(body);
    box.appendChild(checkWrap);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function p207OpenDeleteModal() {
    if (typeof document === "undefined" || !document.body) return;
    var old = document.getElementById("v23-p207-delete-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    var ov = document.createElement("div");
    ov.id = "v23-p207-delete-modal";
    ov.setAttribute("data-v23-p207-delete-modal", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.84);display:flex;align-items:center;justify-content:center;padding:14px;font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;";

    var box = document.createElement("div");
    box.style.cssText = "width:min(860px,96vw);max-height:90vh;display:flex;flex-direction:column;background:#fffbeb;border:4px solid #dc2626;border-radius:18px;overflow:hidden;color:#0f172a;box-shadow:0 20px 50px rgba(0,0,0,.5);";

    var hd = document.createElement("div");
    hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;background:#b91c1c;color:#fff;";
    var ttl = document.createElement("div");
    ttl.style.cssText = "font-size:19px;font-weight:900;color:#fef08a;";
    ttl.textContent = "🗑️ 過去の家庭学習を削除（パスワード保護）";
    var cls = document.createElement("button");
    cls.type = "button";
    cls.textContent = "✕ とじる";
    cls.style.cssText = "padding:8px 14px;border-radius:9px;border:2px solid #fecaca;background:#7f1d1d;color:#fff;font-size:14.5px;font-weight:900;cursor:pointer;";
    cls.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
    hd.appendChild(ttl);
    hd.appendChild(cls);

    var body = document.createElement("div");
    body.style.cssText = "flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px;";

    var modeRow = document.createElement("div");
    var modeLbl = document.createElement("div");
    modeLbl.style.cssText = "font-size:15.5px;font-weight:900;color:#991b1b;margin-bottom:5px;";
    modeLbl.textContent = "1. 削除する条件を選んでください";
    var modeSel = document.createElement("select");
    modeSel.style.cssText = "width:100%;padding:10px 12px;border-radius:10px;border:2.5px solid #dc2626;background:#fff;color:#0f172a;font-size:15.5px;font-weight:900;";
    [
      ["all", "以前のものを一括削除（すべての提出記録・アルバム）"],
      ["past_only", "今回分以外の過去分のみ一括削除"],
      ["by_no", "特定のNOを指定して削除（範囲指定・複数選択可）"],
      ["by_date", "添付した日にちを指定して削除（単日・期間選択可）"],
      ["by_subject", "指定した教科のみ削除（複数選択可）"],
      ["by_keyword", "ファイル名・キーワード一致で削除"],
      ["by_level", "到達度（L1〜L4）を指定して削除"],
      ["by_printed", "印刷状態（印刷済み／未印刷）で削除"],
      ["keep_latest", "最新N件を残して古いものを削除"],
      ["clear_dup_logs", "重複ブロックログのみクリア"],
      ["clear_all_logs", "すべての操作ログ一覧を削除（提出記録は残す）"]
    ].forEach(function (pair) {
      var o = document.createElement("option");
      o.value = pair[0];
      o.textContent = pair[1];
      modeSel.appendChild(o);
    });
    modeRow.appendChild(modeLbl);
    modeRow.appendChild(modeSel);

    var condArea = document.createElement("div");
    condArea.style.cssText = "background:#ffffff;border:2px solid #fca5a5;border-radius:12px;padding:12px 14px;";

    var previewEl = document.createElement("div");
    previewEl.style.cssText = "padding:10px 14px;border-radius:10px;background:#fef3c7;border:2px solid #f59e0b;font-size:15.5px;font-weight:900;color:#92400e;";

    var pwWrap = document.createElement("div");
    pwWrap.style.cssText = "background:#fff1f2;border:2px solid #f43f5e;border-radius:12px;padding:12px 14px;";
    var pwLbl = document.createElement("div");
    pwLbl.style.cssText = "font-size:15.5px;font-weight:900;color:#9f1239;margin-bottom:6px;";
    pwLbl.textContent = "2. 実行パスワードを入力してください";
    var pwInp = document.createElement("input");
    pwInp.type = "password";
    pwInp.autocomplete = "off";
    pwInp.placeholder = "削除用パスワードを入力…";
    pwInp.style.cssText = "width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:2px solid #e11d48;font-size:16px;font-weight:800;";
    pwWrap.appendChild(pwLbl);
    pwWrap.appendChild(pwInp);

    var msgEl = document.createElement("div");
    msgEl.style.cssText = "font-size:15px;font-weight:900;min-height:22px;";

    var currentCritBuilder = function () { return { mode: modeSel.value, summaryLabel: modeSel.options[modeSel.selectedIndex].text }; };

    function updatePreview() {
      var crit = currentCritBuilder();
      var pv = p207PreviewDelete(crit);
      previewEl.textContent = pv.isLogOnly
        ? ("削除対象（操作ログ）：" + pv.matched.length + " 件 ／ 全ログ " + pv.total + " 件")
        : ("削除対象：" + pv.matched.length + " 件 ／ 現在の保存記録 全" + pv.total + " 件");
    }

    function renderCondInputs() {
      v23Clear(condArea);
      var m = modeSel.value;
      if (m === "all" || m === "past_only" || m === "clear_dup_logs" || m === "clear_all_logs") {
        var inf = document.createElement("div");
        inf.style.cssText = "font-size:14.5px;font-weight:700;color:#334155;";
        inf.textContent = m === "all"
          ? "これまでに保存されたすべての家庭学習記録・重複判定台帳・3年アルバムを一括削除します。※全件削除後は、次に提出する家庭学習が NO1 から採番されます。"
          : m === "past_only"
          ? "現在表示中の今回分NOを残し、それ以前の過去記録だけを一括削除します。※NOの通し番号はリセットされず、次回は続きの連番になります。"
          : m === "clear_all_logs"
          ? "提出・重複・削除・認証拒否のすべての操作ログ一覧を削除します（提出記録やNOの通し番号は消えません）。"
          : "重複提出の検知ログのみを削除します（提出記録やNOの通し番号は消えません）。";
        condArea.appendChild(inf);
        var clearLogsChk = null;
        if (m === "all") {
          var chkLbl = document.createElement("label");
          chkLbl.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:10px;padding:9px 12px;border-radius:9px;border:2px solid #f59e0b;background:#fef3c7;font-size:14.5px;font-weight:900;color:#92400e;cursor:pointer;";
          clearLogsChk = document.createElement("input");
          clearLogsChk.type = "checkbox";
          clearLogsChk.setAttribute("data-v23-p209-clear-logs", "1");
          var chkTxt = document.createElement("span");
          chkTxt.textContent = "ログ一覧（提出・重複・削除履歴）もすべて同時に削除する（チェックを外すとログは残ります）";
          chkLbl.appendChild(clearLogsChk);
          chkLbl.appendChild(chkTxt);
          condArea.appendChild(chkLbl);
        }
        currentCritBuilder = function () {
          var curSet = {};
          if (state.lastBundle && Array.isArray(state.lastBundle.pages)) {
            state.lastBundle.pages.forEach(function (pg) { if (pg && pg.serialNo) curSet[Number(pg.serialNo)] = true; });
          }
          return {
            mode: m,
            alsoClearLogs: !!(clearLogsChk && clearLogsChk.checked),
            currentNoSet: curSet,
            summaryLabel: modeSel.options[modeSel.selectedIndex].text + (clearLogsChk && clearLogsChk.checked ? "（ログも全削除）" : "")
          };
        };
      } else if (m === "by_no") {
        var noInp = document.createElement("input");
        noInp.type = "text";
        noInp.placeholder = "NOを入力（例：1-5, 10, 15）";
        noInp.style.cssText = "width:100%;box-sizing:border-box;padding:8px 11px;border-radius:8px;border:2px solid #94a3b8;font-size:15px;font-weight:700;margin-bottom:8px;";
        var chkWrap = document.createElement("div");
        chkWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;max-height:130px;overflow-y:auto;";
        var pickedMap = {};
        var uniqNos = [];
        var seenN = {};
        ledger.forEach(function (r) { if (r && r.serialNo && !seenN[r.serialNo]) { seenN[r.serialNo] = true; uniqNos.push(r); } });
        uniqNos.sort(function (a, b) { return Number(a.serialNo) - Number(b.serialNo); }).forEach(function (r) {
          var lb = document.createElement("label");
          lb.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:8px;border:1.5px solid #cbd5e1;background:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;";
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.onchange = function () { pickedMap[r.serialNo] = cb.checked; updatePreview(); };
          var sp = document.createElement("span");
          sp.textContent = "NO" + r.serialNo + "（" + (r.subject || "未選択") + "）";
          lb.appendChild(cb);
          lb.appendChild(sp);
          chkWrap.appendChild(lb);
        });
        noInp.oninput = updatePreview;
        condArea.appendChild(noInp);
        condArea.appendChild(chkWrap);
        currentCritBuilder = function () {
          var ns = {};
          Object.keys(pickedMap).forEach(function (k) { if (pickedMap[k]) ns[Number(k)] = true; });
          if (noInp.value.trim()) {
            var parsed = parseNoSelectionP148(noInp.value, 99999);
            parsed.forEach(function (n) { ns[n] = true; });
          }
          return { mode: "by_no", noSet: ns, summaryLabel: "NO指定（" + Object.keys(ns).map(function (n) { return "NO" + n; }).slice(0, 8).join(",") + "）" };
        };
      } else if (m === "by_date") {
        var rowD = document.createElement("div");
        rowD.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:10px;";
        var dFrom = document.createElement("input");
        dFrom.type = "date";
        dFrom.style.cssText = "padding:8px 10px;border-radius:8px;border:2px solid #94a3b8;font-size:15px;font-weight:800;";
        var tilde = document.createElement("span");
        tilde.style.cssText = "font-weight:900;";
        tilde.textContent = "〜（単日なら同じ日）";
        var dTo = document.createElement("input");
        dTo.type = "date";
        dTo.style.cssText = "padding:8px 10px;border-radius:8px;border:2px solid #94a3b8;font-size:15px;font-weight:800;";
        var todayYmd = p207FormatJpDateTime(new Date()).ymd;
        dFrom.value = todayYmd;
        dTo.value = todayYmd;
        dFrom.onchange = updatePreview;
        dTo.onchange = updatePreview;
        rowD.appendChild(dFrom);
        rowD.appendChild(tilde);
        rowD.appendChild(dTo);
        condArea.appendChild(rowD);
        currentCritBuilder = function () {
          return { mode: "by_date", dateFrom: dFrom.value, dateTo: dTo.value, summaryLabel: "日付指定（" + (dFrom.value || "開始なし") + "〜" + (dTo.value || "終了なし") + "）" };
        };
      } else if (m === "by_subject") {
        var subjs = ["国語", "社会", "算数", "数学", "理科", "英語", "音楽", "美術", "保健体育", "技術", "家庭", "情報・総合・その他", "未選択"];
        var sPicked = {};
        var sWrap = document.createElement("div");
        sWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:7px;";
        subjs.forEach(function (sn) {
          var lb = document.createElement("label");
          lb.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:9px;border:1.5px solid #93c5fd;background:#eff6ff;font-size:14px;font-weight:800;cursor:pointer;";
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.onchange = function () { sPicked[sn] = cb.checked; updatePreview(); };
          var sp = document.createElement("span");
          sp.textContent = sn;
          lb.appendChild(cb);
          lb.appendChild(sp);
          sWrap.appendChild(lb);
        });
        condArea.appendChild(sWrap);
        currentCritBuilder = function () {
          var arr = Object.keys(sPicked).filter(function (k) { return !!sPicked[k]; });
          return { mode: "by_subject", subjects: arr, summaryLabel: "教科指定（" + arr.join("・") + "）" };
        };
      } else if (m === "by_keyword") {
        var kw = document.createElement("input");
        kw.type = "text";
        kw.placeholder = "ファイル名・教科・NOなどのキーワードを入力…";
        kw.style.cssText = "width:100%;box-sizing:border-box;padding:8px 11px;border-radius:8px;border:2px solid #94a3b8;font-size:15px;font-weight:700;";
        kw.oninput = updatePreview;
        condArea.appendChild(kw);
        currentCritBuilder = function () {
          return { mode: "by_keyword", keyword: kw.value, summaryLabel: "キーワード（" + kw.value + "）" };
        };
      } else if (m === "by_level") {
        var lPicked = {};
        var lWrap = document.createElement("div");
        lWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";
        ["L1", "L2", "L3", "L4"].forEach(function (lv) {
          var lb = document.createElement("label");
          lb.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:9px;border:1.5px solid #fcd34d;background:#fefce8;font-size:14.5px;font-weight:900;cursor:pointer;";
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.onchange = function () { lPicked[lv] = cb.checked; updatePreview(); };
          var sp = document.createElement("span");
          sp.textContent = lv;
          lb.appendChild(cb);
          lb.appendChild(sp);
          lWrap.appendChild(lb);
        });
        condArea.appendChild(lWrap);
        currentCritBuilder = function () {
          var arr = Object.keys(lPicked).filter(function (k) { return !!lPicked[k]; });
          return { mode: "by_level", levels: arr, summaryLabel: "到達度指定（" + arr.join("・") + "）" };
        };
      } else if (m === "by_printed") {
        var pSel = document.createElement("select");
        pSel.style.cssText = "padding:8px 12px;border-radius:8px;border:2px solid #94a3b8;font-size:15px;font-weight:800;";
        [["printed", "印刷済みの記録だけ削除"], ["unprinted", "未印刷の記録だけ削除"]].forEach(function (pair) {
          var o = document.createElement("option");
          o.value = pair[0];
          o.textContent = pair[1];
          pSel.appendChild(o);
        });
        pSel.onchange = updatePreview;
        condArea.appendChild(pSel);
        currentCritBuilder = function () {
          return { mode: "by_printed", printedState: pSel.value, summaryLabel: pSel.options[pSel.selectedIndex].text };
        };
      } else if (m === "keep_latest") {
        var nInp = document.createElement("input");
        nInp.type = "number";
        nInp.min = "0";
        nInp.value = "10";
        nInp.style.cssText = "width:120px;padding:8px 10px;border-radius:8px;border:2px solid #94a3b8;font-size:15.5px;font-weight:900;";
        nInp.oninput = updatePreview;
        var nSp = document.createElement("span");
        nSp.style.cssText = "margin-left:8px;font-size:14.5px;font-weight:800;";
        nSp.textContent = "件を残して、それより古い記録を削除";
        condArea.appendChild(nInp);
        condArea.appendChild(nSp);
        currentCritBuilder = function () {
          return { mode: "keep_latest", keepLatest: Number(nInp.value) || 0, summaryLabel: "最新" + (Number(nInp.value) || 0) + "件以外を削除" };
        };
      }
      updatePreview();
    }

    modeSel.onchange = renderCondInputs;
    renderCondInputs();

    var foot = document.createElement("div");
    foot.style.cssText = "display:flex;justify-content:flex-end;gap:10px;padding:12px 18px;background:#f8fafc;border-top:2px solid #cbd5e1;";
    var btnCancel = document.createElement("button");
    btnCancel.type = "button";
    btnCancel.textContent = "キャンセル";
    btnCancel.style.cssText = "padding:10px 18px;border-radius:10px;border:2px solid #94a3b8;background:#e2e8f0;color:#1e293b;font-size:15px;font-weight:900;cursor:pointer;";
    btnCancel.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };

    var btnExec = document.createElement("button");
    btnExec.type = "button";
    btnExec.textContent = "🗑️ パスワード認証して削除を実行";
    btnExec.style.cssText = "padding:10px 20px;border-radius:10px;border:2px solid #dc2626;background:#dc2626;color:#fff;font-size:15.5px;font-weight:900;cursor:pointer;";
    btnExec.onclick = function () {
      var res = p207ExecuteDelete(pwInp.value, currentCritBuilder());
      if (!res.ok) {
        msgEl.style.color = "#b91c1c";
        msgEl.textContent = "❌ " + res.error;
        return;
      }
      msgEl.style.color = "#15803d";
      msgEl.textContent = "✅ " + res.removedCount + " 件を削除しました" + (res.logsCleared ? "（操作ログも同時に全削除済）。" : "（ログへ記録済）。") + (res.serialResetToOne ? " 次回提出は NO1 から採番されます。" : "");
      pwInp.value = "";
      ledger = p207ReadJsonArr(P207_LEDGER_KEY);
      renderCondInputs();
      try {
        var openPop = document.getElementById("v23-p204-single-popup");
        if (openPop && openPop.parentNode) openPop.parentNode.removeChild(openPop);
        var openPort = document.getElementById("v23-p211-portfolio-modal");
        if (openPort && openPort.parentNode) openPort.parentNode.removeChild(openPort);
      } catch (err) { void err; }
    };

    foot.appendChild(btnCancel);
    foot.appendChild(btnExec);
    body.appendChild(modeRow);
    body.appendChild(condArea);
    body.appendChild(previewEl);
    body.appendChild(pwWrap);
    body.appendChild(msgEl);
    box.appendChild(hd);
    box.appendChild(body);
    box.appendChild(foot);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function p207CheckBeforeSubmit(opts) {
    var o = opts || {};
    var v19 = getV19();
    var st = (v19 && v19.state) || {};
    var staged = Array.isArray(st.stagedPages) ? st.stagedPages : [];
    var items = [];
    if (o.submitMode === "text") {
      var tx = String(o.studyBody || "").trim();
      if (tx) items.push({ pageNo: 1, fileName: "テキスト提出", text: tx });
    } else if (staged.length > 0) {
      var targets = staged.length >= 2 ? resolveTargetPages(staged, st.evalMode || "per_page", st.rangeText || "") : staged;
      for (var i = 0; i < targets.length; i++) {
        var pg = targets[i] || {};
        items.push({ pageNo: Number(pg.pageNo) || (i + 1), fileName: pg.fileName || ("P" + (i + 1)), dataUrl: pg.dataUrl || "", text: pg.extractedText || "" });
      }
    } else if (o.dataUrl || o.studyBody) {
      items.push({ pageNo: 1, fileName: o.fileName || "添付資料", dataUrl: o.dataUrl || "", text: o.studyBody || "" });
    }
    var hits = p207CheckExactDuplicates(items);
    if (hits.length > 0) {
      p207ShowDuplicateAlertModal(hits);
      return { blocked: true, hits: hits };
    }
    return { blocked: false, hits: [] };
  }

  SL.V23P207SubmissionGuard = {
    strictFingerprint: p207StrictFingerprint,
    checkExactDuplicates: p207CheckExactDuplicates,
    checkBeforeSubmit: p207CheckBeforeSubmit,
    recordSubmissions: p207RecordSubmissions,
    verifyPassword: p207VerifyPassword,
    previewDelete: p207PreviewDelete,
    executeDelete: p207ExecuteDelete,
    getLogs: function () { return p207ReadJsonArr(P207_LOG_KEY); },
    getLedger: function () { return p207ReadJsonArr(P207_LEDGER_KEY); },
    openLogModal: p207OpenLogModal,
    openDeleteModal: p207OpenDeleteModal,
    buildLogsCsv: p208BuildLogsCsv,
    exportLogsCsv: p208DownloadLogsCsv,
    buildPrintDocDom: p208BuildPrintDocDom,
    printLogsA4: p208PrintLogsA4
  };
/* === PHASE211_PORTFOLIO_CHECKLIST_START === */
  var P211_ANNOT_KEY = "sl_p211_page_annotations_v1";
  var P211_STD_SUBJECTS = [
    "国語", "社会", "算数・数学", "理科", "英語・外国語",
    "音楽", "図画工作・美術", "保健体育", "技術・家庭", "情報・総合・その他"
  ];

  function p211StandardSubjects() {
    return P211_STD_SUBJECTS.slice();
  }

  function p211NormalizeSubjectGroup(subj) {
    var s = String(subj || "").trim();
    if (!s || s === "未選択" || s === "複数教科") return "情報・総合・その他";
    if (/国語/.test(s)) return "国語";
    if (/社会/.test(s)) return "社会";
    if (/算数|数学/.test(s)) return "算数・数学";
    if (/理科/.test(s)) return "理科";
    if (/英語|外国語/.test(s)) return "英語・外国語";
    if (/音楽/.test(s)) return "音楽";
    if (/図画工作|美術|図工/.test(s)) return "図画工作・美術";
    if (/保健|体育/.test(s)) return "保健体育";
    if (/技術|家庭/.test(s)) return "技術・家庭";
    return "情報・総合・その他";
  }

  function p211ReadAnnotations() {
    try {
      if (typeof localStorage === "undefined") return {};
      var raw = localStorage.getItem(P211_ANNOT_KEY);
      if (!raw) return {};
      var obj = JSON.parse(raw);
      return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
    } catch (err) {
      void err;
      return {};
    }
  }

  function p211WriteAnnotations(mapObj) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(P211_ANNOT_KEY, JSON.stringify(mapObj || {}));
    } catch (err) {
      void err;
    }
  }

  function p211GetAnnotation(serialNo) {
    var key = String(Number(serialNo) || 0);
    if (key === "0") return { favorite: false, needsReview: false, memo: "", updatedAt: "" };
    var all = p211ReadAnnotations();
    var item = all[key];
    if (!item || typeof item !== "object") return { favorite: false, needsReview: false, memo: "", updatedAt: "" };
    return {
      favorite: !!item.favorite,
      needsReview: !!item.needsReview,
      memo: String(item.memo || ""),
      updatedAt: String(item.updatedAt || "")
    };
  }

  function p211SetAnnotation(serialNo, patch) {
    var sn = Number(serialNo) || 0;
    if (!sn) return { favorite: false, needsReview: false, memo: "", updatedAt: "" };
    var all = p211ReadAnnotations();
    var cur = p211GetAnnotation(sn);
    var p = patch || {};
    var next = {
      favorite: (typeof p.favorite === "boolean") ? p.favorite : cur.favorite,
      needsReview: (typeof p.needsReview === "boolean") ? p.needsReview : cur.needsReview,
      memo: (typeof p.memo === "string") ? p.memo.slice(0, 300) : cur.memo,
      updatedAt: new Date().toISOString()
    };
    all[String(sn)] = next;
    p211WriteAnnotations(all);
    return next;
  }

  function p211ClearAnnotations() {
    p211WriteAnnotations({});
  }

  function p211RemoveAnnotationsByNos(noSet) {
    if (!noSet) return;
    var all = p211ReadAnnotations();
    var changed = false;
    Object.keys(noSet).forEach(function (k) {
      if (all[String(k)]) {
        delete all[String(k)];
        changed = true;
      }
    });
    if (changed) p211WriteAnnotations(all);
  }

  function p211ReadSrlHistory() {
    try {
      if (typeof localStorage === "undefined") return { records: [], maruCount: 0 };
      var raw = localStorage.getItem("sl_p135_srl_history_v1");
      if (!raw) return { records: [], maruCount: 0 };
      var obj = JSON.parse(raw);
      return (obj && typeof obj === "object") ? obj : { records: [], maruCount: 0 };
    } catch (err) {
      void err;
      return { records: [], maruCount: 0 };
    }
  }

  function p211ComputeStreaks(ymdList) {
    var uniqMap = {};
    for (var i = 0; i < ymdList.length; i++) {
      var y = String(ymdList[i] || "").slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(y)) uniqMap[y] = true;
    }
    var days = Object.keys(uniqMap).sort();
    if (!days.length) return { uniqueDays: 0, currentStreak: 0, longestStreak: 0 };
    var toDayNum = function (ymd) {
      var ps = ymd.split("-");
      return Math.floor(Date.UTC(Number(ps[0]), Number(ps[1]) - 1, Number(ps[2])) / 86400000);
    };
    var longest = 1;
    var run = 1;
    for (var j = 1; j < days.length; j++) {
      if (toDayNum(days[j]) - toDayNum(days[j - 1]) === 1) {
        run += 1;
        if (run > longest) longest = run;
      } else {
        run = 1;
      }
    }
    var current = 1;
    for (var k = days.length - 1; k >= 1; k--) {
      if (toDayNum(days[k]) - toDayNum(days[k - 1]) === 1) current += 1;
      else break;
    }
    return { uniqueDays: days.length, currentStreak: current, longestStreak: longest };
  }

  function p211EnrichLedgerRecords() {
    var ledger = p207ReadJsonArr(P207_LEDGER_KEY);
    var annots = p211ReadAnnotations();
    var out = [];
    for (var i = 0; i < ledger.length; i++) {
      var r = ledger[i];
      if (!r) continue;
      var sn = Number(r.serialNo) || 0;
      var an = annots[String(sn)] || {};
      var rankNum = Number(r.rank) || 0;
      var subjGroup = p211NormalizeSubjectGroup(r.subject);
      var needsRev = !!an.needsReview;
      var isFav = !!an.favorite;
      var memoTxt = String(an.memo || "");
      out.push({
        id: String(r.id || ("rec_" + i)),
        serialNo: sn,
        pageNo: Number(r.pageNo) || 1,
        subject: String(r.subject || "未選択"),
        subjectGroup: subjGroup,
        authorName: String(r.authorName || ""),
        rank: rankNum,
        level: String(r.level || "L1"),
        ymd: String(r.ymd || "").slice(0, 10),
        jpShort: String(r.jpShort || r.ymd || ""),
        jpFull: String(r.jpFull || r.jpShort || ""),
        fileName: String(r.fileName || ""),
        favorite: isFav,
        needsReview: needsRev,
        memo: memoTxt,
        isRetry: needsRev || (rankNum > 0 && rankNum < 60)
      });
    }
    return out;
  }

  function p211ComputePortfolioSummary() {
    var recs = p211EnrichLedgerRecords();
    var srl = p211ReadSrlHistory();
    var srlRecs = Array.isArray(srl.records) ? srl.records : [];
    var rankSum = 0;
    var maxRank = 0;
    var levelDist = { L1: 0, L2: 0, L3: 0, L4: 0, L5: 0 };
    var bySubj = {};
    P211_STD_SUBJECTS.forEach(function (sb) {
      bySubj[sb] = { subject: sb, count: 0, rankSum: 0, avgRank: 0, maxRank: 0, reviewCount: 0, favCount: 0, lastYmd: "" };
    });
    var favCount = 0;
    var reviewCount = 0;
    var memoCount = 0;
    var ymds = [];

    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      rankSum += r.rank;
      if (r.rank > maxRank) maxRank = r.rank;
      if (levelDist[r.level] != null) levelDist[r.level] += 1;
      if (r.favorite) favCount += 1;
      if (r.needsReview) reviewCount += 1;
      if (r.memo) memoCount += 1;
      if (r.ymd) ymds.push(r.ymd);
      var b = bySubj[r.subjectGroup];
      if (b) {
        b.count += 1;
        b.rankSum += r.rank;
        if (r.rank > b.maxRank) b.maxRank = r.rank;
        if (r.needsReview) b.reviewCount += 1;
        if (r.favorite) b.favCount += 1;
        if (r.ymd && (!b.lastYmd || r.ymd > b.lastYmd)) b.lastYmd = r.ymd;
      }
    }

    var subjectStats = [];
    var coveredSubjects = 0;
    var missingSubjects = [];
    P211_STD_SUBJECTS.forEach(function (sb) {
      var b = bySubj[sb];
      b.avgRank = b.count ? Math.round(b.rankSum / b.count) : 0;
      if (b.count > 0) coveredSubjects += 1;
      else missingSubjects.push(sb);
      subjectStats.push(b);
    });

    var avgRank = recs.length ? Math.round(rankSum / recs.length) : 0;
    var growthDelta = 0;
    if (recs.length >= 2) {
      var half = Math.floor(recs.length / 2);
      var firstHalf = recs.slice(0, half);
      var secondHalf = recs.slice(half);
      var fAvg = firstHalf.reduce(function (a, x) { return a + x.rank; }, 0) / firstHalf.length;
      var sAvg = secondHalf.reduce(function (a, x) { return a + x.rank; }, 0) / secondHalf.length;
      growthDelta = Math.round(sAvg - fAvg);
    }

    var srlTotalAvg = 0;
    var srlLatestTotal = 0;
    if (srlRecs.length) {
      var sSum = 0;
      for (var si = 0; si < srlRecs.length; si++) sSum += Number(srlRecs[si] && srlRecs[si].total) || 0;
      srlTotalAvg = Math.round(sSum / srlRecs.length);
      srlLatestTotal = Number(srlRecs[srlRecs.length - 1] && srlRecs[srlRecs.length - 1].total) || 0;
    }

    var streaks = p211ComputeStreaks(ymds);
    return {
      totalCount: recs.length,
      avgRank: avgRank,
      maxRank: maxRank,
      growthDelta: growthDelta,
      uniqueDays: streaks.uniqueDays,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
      coveredSubjects: coveredSubjects,
      totalStandardSubjects: P211_STD_SUBJECTS.length,
      missingSubjects: missingSubjects,
      subjectStats: subjectStats,
      levelDist: levelDist,
      favCount: favCount,
      reviewCount: reviewCount,
      memoCount: memoCount,
      srlRecordCount: srlRecs.length,
      srlTotalAvg: srlTotalAvg,
      srlLatestTotal: srlLatestTotal,
      maruCount: Number(srl.maruCount) || 0
    };
  }

  function p211BuildPortfolioCsv(summaryArg) {
    var s = summaryArg || p211ComputePortfolioSummary();
    var lines = [];
    lines.push(["項目", "値"].map(p208CsvCell).join(","));
    [
      ["累計提出件数", s.totalCount],
      ["平均ランク", s.avgRank],
      ["最高ランク", s.maxRank],
      ["成長差（後半-前半）", (s.growthDelta >= 0 ? "+" : "") + s.growthDelta],
      ["現在の連続学習日数", s.currentStreak],
      ["最長連続学習日数", s.longestStreak],
      ["取組教科数", s.coveredSubjects + "/" + s.totalStandardSubjects],
      ["お気に入り件数", s.favCount],
      ["要確認件数", s.reviewCount],
      ["振り返りメモ記入数", s.memoCount],
      ["自己調整SRL平均点", s.srlTotalAvg]
    ].forEach(function (pair) {
      lines.push([pair[0], pair[1]].map(p208CsvCell).join(","));
    });
    lines.push("");
    lines.push(["教科", "提出回数", "平均ランク", "最高ランク", "要確認数", "お気に入り数", "最終提出日"].map(p208CsvCell).join(","));
    (s.subjectStats || []).forEach(function (st) {
      lines.push([st.subject, st.count, st.avgRank, st.maxRank, st.reviewCount, st.favCount, st.lastYmd || "未取組"].map(p208CsvCell).join(","));
    });
    return String.fromCharCode(0xFEFF) + lines.join("\r\n") + "\r\n";
  }

  function p211ExportPortfolioCsv(summaryArg) {
    var csv = p211BuildPortfolioCsv(summaryArg);
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return csv;
    var stamp = p207FormatJpDateTime(new Date()).ymd.replace(/-/g, "");
    var fn = "kateigakusyu_portfolio_" + stamp + ".csv";
    try {
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fn;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { if (a.parentNode) a.parentNode.removeChild(a); } catch (err) { void err; }
        try { URL.revokeObjectURL(url); } catch (err) { void err; }
      }, 250);
    } catch (err) { void err; }
    return csv;
  }

  function p211BuildPortfolioPrintDom(doc, summaryArg, orientation) {
    var s = summaryArg || p211ComputePortfolioSummary();
    var isLand = orientation === "landscape";
    var pageRule = isLand ? "size:A4 landscape;margin:10mm;" : "size:A4 portrait;margin:12mm;";
    var nowTxt = p207FormatJpDateTime(new Date()).jpFull;
    while (doc.head.firstChild) doc.head.removeChild(doc.head.firstChild);
    while (doc.body.firstChild) doc.body.removeChild(doc.body.firstChild);

    var st = doc.createElement("style");
    st.textContent =
      "@page{" + pageRule + "}" +
      "body{font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;color:#0f172a;margin:0;font-size:11px;line-height:1.45;}" +
      "h1{font-size:16px;margin:0 0 4px 0;color:#1e3a8a;border-bottom:2px solid #0284c7;padding-bottom:4px;}" +
      ".meta{font-size:10.5px;color:#334155;margin-bottom:8px;}" +
      ".kpi{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}" +
      ".kcard{border:1px solid #94a3b8;border-radius:6px;padding:5px 8px;background:#f8fafc;font-weight:700;}" +
      "table{width:100%;border-collapse:collapse;margin-bottom:10px;}" +
      "th,td{border:1px solid #94a3b8;padding:4px 6px;text-align:left;}" +
      "th{background:#e0f2fe;font-weight:900;}";
    doc.head.appendChild(st);

    var h1 = doc.createElement("h1");
    h1.textContent = "家庭学習 教科別・観点別ポートフォリオ成長レポート" + (isLand ? "（A4横）" : "（A4縦）");
    doc.body.appendChild(h1);

    var meta = doc.createElement("div");
    meta.className = "meta";
    meta.textContent = "出力日時：" + nowTxt + " ／ 累計提出：" + s.totalCount + "件 ／ 平均ランク：R" + s.avgRank + " ／ 連続学習：" + s.currentStreak + "日（最長" + s.longestStreak + "日）";
    doc.body.appendChild(meta);

    var kpi = doc.createElement("div");
    kpi.className = "kpi";
    [
      "取組教科：" + s.coveredSubjects + "/" + s.totalStandardSubjects + "教科",
      "最高ランク：R" + s.maxRank,
      "伸び（後半-前半）：" + (s.growthDelta >= 0 ? "+" : "") + s.growthDelta,
      "SRL平均：" + s.srlTotalAvg,
      "⭐お気に入り：" + s.favCount + "件",
      "🔍要確認：" + s.reviewCount + "件",
      "📝メモ：" + s.memoCount + "件"
    ].forEach(function (txt) {
      var kc = doc.createElement("div");
      kc.className = "kcard";
      kc.textContent = txt;
      kpi.appendChild(kc);
    });
    doc.body.appendChild(kpi);

    var tbl = doc.createElement("table");
    var thead = doc.createElement("thead");
    var htr = doc.createElement("tr");
    ["教科", "提出回数", "平均ランク", "最高ランク", "要確認", "お気に入り", "最終提出日"].forEach(function (lb) {
      var th = doc.createElement("th");
      th.textContent = lb;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    tbl.appendChild(thead);
    var tbody = doc.createElement("tbody");
    (s.subjectStats || []).forEach(function (row) {
      var tr = doc.createElement("tr");
      [row.subject, row.count + "回", row.count ? ("R" + row.avgRank) : "─", row.count ? ("R" + row.maxRank) : "─", row.reviewCount + "件", row.favCount + "件", row.lastYmd || "未取組"].forEach(function (v) {
        var td = doc.createElement("td");
        td.textContent = String(v);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    doc.body.appendChild(tbl);

    var lvNote = doc.createElement("div");
    lvNote.className = "meta";
    lvNote.textContent = "到達度分布：L1=" + s.levelDist.L1 + " ／ L2=" + s.levelDist.L2 + " ／ L3=" + s.levelDist.L3 + " ／ L4=" + s.levelDist.L4 + " ／ L5=" + s.levelDist.L5 + " ｜ 未取組教科：" + (s.missingSubjects.length ? s.missingSubjects.join("・") : "なし");
    doc.body.appendChild(lvNote);
    return doc;
  }

  function p211PrintPortfolioA4(summaryArg, orientation) {
    if (typeof document === "undefined" || !document.body) return false;
    var oldFr = document.getElementById("v23-p211-portfolio-print-iframe");
    if (oldFr && oldFr.parentNode) oldFr.parentNode.removeChild(oldFr);
    var ifr = document.createElement("iframe");
    ifr.id = "v23-p211-portfolio-print-iframe";
    ifr.setAttribute("sandbox", "allow-same-origin allow-modals");
    ifr.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0;pointer-events:none;";
    document.body.appendChild(ifr);
    try {
      var idoc = ifr.contentDocument || (ifr.contentWindow && ifr.contentWindow.document);
      if (!idoc) return false;
      p211BuildPortfolioPrintDom(idoc, summaryArg, orientation === "landscape" ? "landscape" : "portrait");
      setTimeout(function () {
        try {
          if (ifr.contentWindow && typeof ifr.contentWindow.focus === "function") ifr.contentWindow.focus();
          if (ifr.contentWindow && typeof ifr.contentWindow.print === "function") ifr.contentWindow.print();
        } catch (err) { void err; }
        setTimeout(function () {
          try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (err) { void err; }
        }, 1200);
      }, 60);
      return true;
    } catch (err) {
      void err;
      return false;
    }
  }

  function p211OpenPortfolioModal() {
    if (typeof document === "undefined" || !document.body) return;
    var old = document.getElementById("v23-p211-portfolio-modal");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var s = p211ComputePortfolioSummary();
    var ov = document.createElement("div");
    ov.id = "v23-p211-portfolio-modal";
    ov.setAttribute("data-v23-p211-portfolio-modal", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:14px;font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;";

    var box = document.createElement("div");
    box.style.cssText = "width:min(980px,96vw);height:min(88vh,780px);display:flex;flex-direction:column;background:#fffbeb;border:3px solid #0f766e;border-radius:18px;overflow:hidden;color:#0f172a;box-shadow:0 20px 50px rgba(0,0,0,.45);";

    var hd = document.createElement("div");
    hd.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;background:linear-gradient(90deg,#115e59,#0f766e);color:#fff;";
    var ttl = document.createElement("div");
    ttl.style.cssText = "font-size:19px;font-weight:900;color:#fef08a;";
    ttl.textContent = "📊 家庭学習 教科別・観点別ポートフォリオ＆成長レポート";
    var hdBtns = document.createElement("div");
    hdBtns.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;";

    var csvBtn = document.createElement("button");
    csvBtn.type = "button";
    csvBtn.setAttribute("data-v23-p211-port-csv", "1");
    csvBtn.textContent = "📥 ポートフォリオCSV";
    csvBtn.style.cssText = "padding:7px 12px;border-radius:8px;border:2px solid #a7f3d0;background:#059669;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";
    csvBtn.onclick = function () { p211ExportPortfolioCsv(s); };

    var orientSel = document.createElement("select");
    orientSel.setAttribute("data-v23-p211-port-orient", "1");
    orientSel.style.cssText = "padding:7px 10px;border-radius:8px;border:2px solid #bae6fd;background:#fff;color:#0f172a;font-size:13.5px;font-weight:800;";
    [["portrait", "A4縦"], ["landscape", "A4横"]].forEach(function (p) {
      var o = document.createElement("option");
      o.value = p[0];
      o.textContent = p[1];
      orientSel.appendChild(o);
    });

    var prtBtn = document.createElement("button");
    prtBtn.type = "button";
    prtBtn.setAttribute("data-v23-p211-port-print", "1");
    prtBtn.textContent = "🖨️ A4印刷";
    prtBtn.style.cssText = "padding:7px 12px;border-radius:8px;border:2px solid #bae6fd;background:#0284c7;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;";
    prtBtn.onclick = function () { p211PrintPortfolioA4(s, orientSel.value); };

    var clsBtn = document.createElement("button");
    clsBtn.type = "button";
    clsBtn.textContent = "✕ とじる";
    clsBtn.style.cssText = "padding:7px 14px;border-radius:8px;border:2px solid #fecaca;background:#dc2626;color:#fff;font-size:14px;font-weight:900;cursor:pointer;";
    clsBtn.onclick = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };

    var bkBtn = document.createElement("button");
    bkBtn.type = "button";
    bkBtn.setAttribute("data-v23-p212-study-backup", "1");
    bkBtn.textContent = "💾 学習バックアップ";
    bkBtn.style.cssText = "padding:7px 11px;border-radius:8px;border:2px solid #fde047;background:#b45309;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
    bkBtn.onclick = function () {
      var pl = p212BuildStudyBackupPayload();
      var blob = new Blob([JSON.stringify(pl, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "kateigakusyu_backup_" + p207FormatJpDateTime(new Date()).ymd + ".json";
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (err) { void err; } try { if (a.parentNode) a.parentNode.removeChild(a); } catch (err) { void err; } }, 500);
    };
    hdBtns.appendChild(bkBtn);
    hdBtns.appendChild(csvBtn);
    hdBtns.appendChild(orientSel);
    hdBtns.appendChild(prtBtn);
    hdBtns.appendChild(clsBtn);
    hd.appendChild(ttl);
    hd.appendChild(hdBtns);

    var body = document.createElement("div");
    body.style.cssText = "flex:1;overflow-y:auto;padding:14px 18px;display:flex;flex-direction:column;gap:14px;";

    var kpiGrid = document.createElement("div");
    kpiGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;";
    [
      ["累計提出", s.totalCount + "件", "#0369a1", "#e0f2fe"],
      ["平均 / 最高ランク", "R" + s.avgRank + " / R" + s.maxRank, "#047857", "#dcfce7"],
      ["連続学習日数", s.currentStreak + "日（最長" + s.longestStreak + "日）", "#b45309", "#fef3c7"],
      ["取組教科バランス", s.coveredSubjects + " / " + s.totalStandardSubjects + "教科", "#6d28d9", "#ede9fe"],
      ["成長の伸び", (s.growthDelta >= 0 ? "+" : "") + s.growthDelta + " ランク", s.growthDelta >= 0 ? "#047857" : "#b91c1c", "#f1f5f9"],
      ["SRL自己調整平均", s.srlTotalAvg + "点（〇" + s.maruCount + "）", "#0f766e", "#ccfbf1"]
    ].forEach(function (k) {
      var card = document.createElement("div");
      card.style.cssText = "padding:11px 13px;border-radius:12px;background:" + k[3] + ";border:2px solid " + k[2] + ";";
      var lb = document.createElement("div");
      lb.style.cssText = "font-size:12.5px;font-weight:800;color:#334155;";
      lb.textContent = k[0];
      var vl = document.createElement("div");
      vl.style.cssText = "font-size:18px;font-weight:900;color:" + k[2] + ";margin-top:3px;";
      vl.textContent = k[1];
      card.appendChild(lb);
      card.appendChild(vl);
      kpiGrid.appendChild(card);
    });
    body.appendChild(kpiGrid);

    var goalsNow = p212ReadGoals();
    var pCmp = p212ComputePeriodComparison();
    var goalCard = document.createElement("div");
    goalCard.setAttribute("data-v23-p212-goal-card", "1");
    goalCard.style.cssText = "padding:12px 14px;border-radius:12px;background:#fefce8;border:2px solid #eab308;display:flex;flex-direction:column;gap:8px;";
    var gHead = document.createElement("div");
    gHead.style.cssText = "font-size:14.5px;font-weight:900;color:#854d0e;";
    gHead.textContent = "🎯 マイ目標設定＆直近7日 vs 前週 成長比較";
    var gCmpTxt = document.createElement("div");
    gCmpTxt.style.cssText = "font-size:13.5px;font-weight:800;color:#0f172a;";
    gCmpTxt.textContent =
      "直近7日：" + pCmp.currentCount + "件（前週比 " + (pCmp.countDelta >= 0 ? "+" : "") + pCmp.countDelta + "件） ／ " +
      "平均ランク：R" + pCmp.currentAvgRank + "（前週比 " + (pCmp.rankDelta >= 0 ? "+" : "") + pCmp.rankDelta + "） ／ " +
      "週間目標達成率：" + Math.min(100, Math.round((pCmp.currentCount / Math.max(1, goalsNow.weeklyTargetPages)) * 100)) + "%";
    var gRow = document.createElement("div");
    gRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;";
    var gSubj = document.createElement("select");
    gSubj.setAttribute("data-v23-p212-goal-subj", "1");
    gSubj.style.cssText = "padding:5px 8px;border-radius:7px;border:1.5px solid #ca8a04;font-weight:800;";
    p211StandardSubjects().forEach(function (sb) { var o = document.createElement("option"); o.value = sb; o.textContent = sb; if (sb === goalsNow.focusSubject) o.selected = true; gSubj.appendChild(o); });
    var gTarget = document.createElement("input");
    gTarget.type = "number"; gTarget.min = "1"; gTarget.max = "50"; gTarget.value = String(goalsNow.weeklyTargetPages);
    gTarget.setAttribute("data-v23-p212-goal-target", "1");
    gTarget.style.cssText = "width:68px;padding:5px 8px;border-radius:7px;border:1.5px solid #ca8a04;font-weight:800;";
    var gMotto = document.createElement("input");
    gMotto.type = "text"; gMotto.value = goalsNow.motto || ""; gMotto.placeholder = "取り組みの合言葉（例：図や表を入れて説明する）";
    gMotto.setAttribute("data-v23-p212-goal-motto", "1");
    gMotto.style.cssText = "flex:1;min-width:200px;padding:5px 8px;border-radius:7px;border:1.5px solid #ca8a04;font-weight:700;";
    var gSave = document.createElement("button");
    gSave.type = "button"; gSave.setAttribute("data-v23-p212-goal-save", "1"); gSave.textContent = "💾 目標を保存";
    gSave.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #ca8a04;background:#ca8a04;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
    var gMsg = document.createElement("span");
    gMsg.style.cssText = "font-size:12.5px;font-weight:900;color:#15803d;";
    gSave.onclick = function () { p212WriteGoals({ focusSubject: gSubj.value, weeklyTargetPages: Number(gTarget.value) || 5, motto: gMotto.value }); gMsg.textContent = "✅ 保存しました"; };
    gRow.appendChild(gSubj); gRow.appendChild(gTarget); gRow.appendChild(gMotto); gRow.appendChild(gSave); gRow.appendChild(gMsg);
    goalCard.appendChild(gHead); goalCard.appendChild(gCmpTxt); goalCard.appendChild(gRow);
    body.appendChild(goalCard);

    var secTitle = document.createElement("div");
    secTitle.style.cssText = "font-size:16px;font-weight:900;color:#115e59;";
    secTitle.textContent = "📚 教科別の達成状況・バランス（全10教科）";
    body.appendChild(secTitle);

    var subjList = document.createElement("div");
    subjList.style.cssText = "display:flex;flex-direction:column;gap:8px;";
    s.subjectStats.forEach(function (st) {
      var row = document.createElement("div");
      row.style.cssText = "background:#fff;border:1.5px solid " + (st.count ? "#0ea5e9" : "#cbd5e1") + ";border-radius:10px;padding:9px 12px;";
      var top = document.createElement("div");
      top.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:14px;font-weight:900;";
      var left = document.createElement("span");
      left.textContent = st.subject + "（" + st.count + "回）";
      var right = document.createElement("span");
      right.style.cssText = "color:" + (st.count ? "#0369a1" : "#64748b") + ";";
      right.textContent = st.count
        ? ("平均 R" + st.avgRank + " ／ 最高 R" + st.maxRank + " ／ ⭐" + st.favCount + " ／ 🔍" + st.reviewCount + " ／ 最終 " + (st.lastYmd || "-"))
        : "未取組（次のチャレンジ候補）";
      top.appendChild(left);
      top.appendChild(right);
      var barBg = document.createElement("div");
      barBg.style.cssText = "height:9px;border-radius:999px;background:#e2e8f0;overflow:hidden;margin-top:6px;";
      var barFg = document.createElement("div");
      barFg.style.cssText = "height:100%;border-radius:999px;background:linear-gradient(90deg,#0ea5e9,#10b981);width:" + Math.max(0, Math.min(100, st.avgRank)) + "%;";
      barBg.appendChild(barFg);
      row.appendChild(top);
      row.appendChild(barBg);
      subjList.appendChild(row);
    });
    body.appendChild(subjList);

    var lvBox = document.createElement("div");
    lvBox.style.cssText = "padding:12px 14px;border-radius:12px;background:#ffffff;border:2px solid #cbd5e1;font-size:13.5px;font-weight:800;color:#1e293b;";
    lvBox.textContent =
      "🎯 到達度バランス：L1=" + s.levelDist.L1 + "件 ／ L2=" + s.levelDist.L2 + "件 ／ L3=" + s.levelDist.L3 + "件 ／ L4=" + s.levelDist.L4 + "件 ／ L5=" + s.levelDist.L5 + "件" +
      " ｜ ⭐お気に入り " + s.favCount + "件 ／ 🔍要確認 " + s.reviewCount + "件 ／ 📝メモ " + s.memoCount + "件";
    body.appendChild(lvBox);

    box.appendChild(hd);
    box.appendChild(body);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function p211FilterCheckRecords(crit) {
    var c = crit || {};
    var period = String(c.period || "all");
    var subj = String(c.subject || "all");
    var authorQ = String(c.authorQuery || "").trim().toLowerCase();
    var flag = String(c.flag || "all");
    var nowInfo = p207FormatJpDateTime(new Date());
    var todayYmd = nowInfo.ymd;
    var thisMonth = todayYmd.slice(0, 7);
    var d7 = new Date(Date.now() - 6 * 86400000);
    var last7Ymd = p207FormatJpDateTime(d7).ymd;
    var allRecs = p211EnrichLedgerRecords().slice().reverse();

    var inPeriod = function (ymd) {
      if (period === "all") return true;
      if (!ymd) return false;
      if (period === "this_month") return ymd.slice(0, 7) === thisMonth;
      if (period === "last7") return ymd >= last7Ymd && ymd <= todayYmd;
      var mm = parseInt(ymd.slice(5, 7), 10) || 0;
      if (period === "term1") return mm >= 4 && mm <= 7;
      if (period === "term2") return mm >= 8 && mm <= 12;
      if (period === "term3") return mm >= 1 && mm <= 3;
      if (period === "custom") {
        if (c.fromYmd && ymd < String(c.fromYmd)) return false;
        if (c.toYmd && ymd > String(c.toYmd)) return false;
        return true;
      }
      return true;
    };

    var periodAuthorRecs = allRecs.filter(function (r) {
      if (!inPeriod(r.ymd)) return false;
      if (authorQ && String(r.authorName || "").toLowerCase().indexOf(authorQ) < 0) return false;
      return true;
    });

    var coveredSet = {};
    periodAuthorRecs.forEach(function (r) { coveredSet[r.subjectGroup] = true; });
    var missingSubjects = P211_STD_SUBJECTS.filter(function (sb) { return !coveredSet[sb]; });

    var filtered = periodAuthorRecs.filter(function (r) {
      if (subj !== "all" && r.subjectGroup !== subj && r.subject !== subj) return false;
      if (flag === "review" && !(r.needsReview && !r.resolved)) return false;
      if (flag === "resolved" && !r.resolved) return false;
      if (flag === "retry" && !r.isRetry) return false;
      if (flag === "favorite" && !r.favorite) return false;
      return true;
    });

    var rankSum = 0;
    var reviewCount = 0;
    var retryCount = 0;
    var favCount = 0;
    var subjectCounts = {};
    filtered.forEach(function (r) {
      rankSum += r.rank;
      if (r.needsReview) reviewCount += 1;
      if (r.isRetry) retryCount += 1;
      if (r.favorite) favCount += 1;
      subjectCounts[r.subjectGroup] = (subjectCounts[r.subjectGroup] || 0) + 1;
    });
    var retryList = filtered.filter(function (r) { return r.isRetry; });

    return {
      records: filtered,
      summary: {
        count: filtered.length,
        avgRank: filtered.length ? Math.round(rankSum / filtered.length) : 0,
        reviewCount: reviewCount,
        retryCount: retryCount,
        favCount: favCount,
        subjectCounts: subjectCounts
      },
      missingSubjects: missingSubjects,
      retryList: retryList
    };
  }

  function p211BuildCheckListCsv(resArg, filterLabel) {
    var res = resArg || p211FilterCheckRecords({});
    var lines = [];
    lines.push(["条件", String(filterLabel || "全期間")].map(p208CsvCell).join(","));
    lines.push(["該当件数", res.summary.count, "平均ランク", res.summary.avgRank, "未提出教科", res.missingSubjects.join("・") || "なし"].map(p208CsvCell).join(","));
    lines.push("");
    lines.push(["NO", "提出日時", "氏名", "教科", "ランク", "到達度", "お気に入り", "要確認", "再挑戦推奨", "振り返りメモ"].map(p208CsvCell).join(","));
    (res.records || []).forEach(function (r) {
      lines.push([
        "NO" + (r.serialNo || ""),
        r.jpFull || r.jpShort || r.ymd,
        r.authorName || "未入力",
        r.subject,
        r.rank,
        r.level,
        r.favorite ? "○" : "",
        r.needsReview ? "○" : "",
        r.isRetry ? "○" : "",
        r.memo || ""
      ].map(p208CsvCell).join(","));
    });
    return String.fromCharCode(0xFEFF) + lines.join("\r\n") + "\r\n";
  }

  function p211ExportCheckListCsv(resArg, filterLabel) {
    var csv = p211BuildCheckListCsv(resArg, filterLabel);
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return csv;
    var stamp = p207FormatJpDateTime(new Date()).ymd.replace(/-/g, "");
    var fn = "kateigakusyu_check_list_" + stamp + ".csv";
    try {
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fn;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { if (a.parentNode) a.parentNode.removeChild(a); } catch (err) { void err; }
        try { URL.revokeObjectURL(url); } catch (err) { void err; }
      }, 250);
    } catch (err) { void err; }
    return csv;
  }

  function p211BuildCheckListPrintDom(doc, resArg, filterLabel, orientation) {
    var res = resArg || p211FilterCheckRecords({});
    var isLand = orientation === "landscape";
    var pageRule = isLand ? "size:A4 landscape;margin:10mm;" : "size:A4 portrait;margin:12mm;";
    var nowTxt = p207FormatJpDateTime(new Date()).jpFull;
    while (doc.head.firstChild) doc.head.removeChild(doc.head.firstChild);
    while (doc.body.firstChild) doc.body.removeChild(doc.body.firstChild);

    var st = doc.createElement("style");
    st.textContent =
      "@page{" + pageRule + "}" +
      "body{font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;color:#0f172a;margin:0;font-size:10.5px;line-height:1.45;}" +
      "h1{font-size:15.5px;margin:0 0 4px 0;color:#0f766e;border-bottom:2px solid #0f766e;padding-bottom:4px;}" +
      ".meta{font-size:10px;color:#334155;margin-bottom:6px;}" +
      ".box{border:1px solid #94a3b8;border-radius:6px;padding:6px 8px;margin-bottom:8px;background:#f8fafc;}" +
      "table{width:100%;border-collapse:collapse;margin-bottom:8px;}" +
      "th,td{border:1px solid #94a3b8;padding:4px 6px;text-align:left;vertical-align:top;}" +
      "th{background:#ccfbf1;font-weight:900;}" +
      ".sign{display:flex;gap:12px;justify-content:flex-end;margin-top:8px;}" +
      ".sbox{border:1px solid #64748b;width:130px;height:42px;padding:3px 6px;font-size:9.5px;}";
    doc.head.appendChild(st);

    var h1 = doc.createElement("h1");
    h1.textContent = "家庭学習 提出チェック＆振り返り一覧" + (isLand ? "（A4横）" : "（A4縦）");
    doc.body.appendChild(h1);

    var meta = doc.createElement("div");
    meta.className = "meta";
    meta.textContent = "出力日時：" + nowTxt + " ／ " + String(filterLabel || "全期間") + " ／ 該当：" + res.summary.count + "件（平均 R" + res.summary.avgRank + "／要確認 " + res.summary.reviewCount + "件／再挑戦 " + res.summary.retryCount + "件）";
    doc.body.appendChild(meta);

    var missDiv = doc.createElement("div");
    missDiv.className = "box";
    missDiv.textContent = "未提出（未取組）教科：" + (res.missingSubjects.length ? res.missingSubjects.join("・") : "なし（全教科実施済み）");
    doc.body.appendChild(missDiv);

    var tbl = doc.createElement("table");
    var thead = doc.createElement("thead");
    var htr = doc.createElement("tr");
    ["確認", "NO", "提出日時", "氏名", "教科", "ランク", "印", "振り返りメモ"].forEach(function (lb) {
      var th = doc.createElement("th");
      th.textContent = lb;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    tbl.appendChild(thead);

    var tbody = doc.createElement("tbody");
    (res.records || []).forEach(function (r) {
      var tr = doc.createElement("tr");
      var marks = [r.favorite ? "⭐" : "", r.needsReview ? "🔍" : "", r.isRetry ? "🔁" : ""].filter(Boolean).join(" ");
      ["□", "NO" + (r.serialNo || ""), r.jpShort || r.ymd, r.authorName || "未入力", r.subject, "R" + r.rank + " (" + r.level + ")", marks || "─", r.memo || ""].forEach(function (v) {
        var td = doc.createElement("td");
        td.textContent = String(v);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    doc.body.appendChild(tbl);

    var sign = doc.createElement("div");
    sign.className = "sign";
    ["保護者確認欄", "先生確認欄"].forEach(function (lb) {
      var sb = doc.createElement("div");
      sb.className = "sbox";
      sb.textContent = lb;
      sign.appendChild(sb);
    });
    doc.body.appendChild(sign);
    return doc;
  }

  function p211PrintCheckListA4(resArg, filterLabel, orientation) {
    if (typeof document === "undefined" || !document.body) return false;
    var oldFr = document.getElementById("v23-p211-checklist-print-iframe");
    if (oldFr && oldFr.parentNode) oldFr.parentNode.removeChild(oldFr);
    var ifr = document.createElement("iframe");
    ifr.id = "v23-p211-checklist-print-iframe";
    ifr.setAttribute("sandbox", "allow-same-origin allow-modals");
    ifr.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0;pointer-events:none;";
    document.body.appendChild(ifr);
    try {
      var idoc = ifr.contentDocument || (ifr.contentWindow && ifr.contentWindow.document);
      if (!idoc) return false;
      p211BuildCheckListPrintDom(idoc, resArg, filterLabel, orientation === "landscape" ? "landscape" : "portrait");
      setTimeout(function () {
        try {
          if (ifr.contentWindow && typeof ifr.contentWindow.focus === "function") ifr.contentWindow.focus();
          if (ifr.contentWindow && typeof ifr.contentWindow.print === "function") ifr.contentWindow.print();
        } catch (err) { void err; }
        setTimeout(function () {
          try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (err) { void err; }
        }, 1200);
      }, 60);
      return true;
    } catch (err) {
      void err;
      return false;
    }
  }

/* === PHASE212_FULL_PACK_HELPERS_START === */
  var P212_GOALS_KEY = "sl_p212_study_goals_v1";
  var P212_BACKUP_KEYS = [
    P207_LEDGER_KEY,
    P207_LOG_KEY,
    P211_ANNOT_KEY,
    P212_GOALS_KEY,
    "sl_p211_rpg_study_linkage_v1",
    "sl_v23_home_study_serial_counter_v1",
    "sl_v23_no_catalog_p148_v1",
    "sl_v19_home_study_srl_history_v1"
  ];

  function p212ReadGoals() {
    try {
      if (typeof localStorage === "undefined") return { focusSubject: "数学", weeklyTargetPages: 5, motto: "図や表を使ってわかりやすくまとめる", updatedAt: "" };
      var raw = localStorage.getItem(P212_GOALS_KEY);
      if (!raw) return { focusSubject: "数学", weeklyTargetPages: 5, motto: "図や表を使ってわかりやすくまとめる", updatedAt: "" };
      var o = JSON.parse(raw);
      return {
        focusSubject: String((o && o.focusSubject) || "数学"),
        weeklyTargetPages: Math.max(1, Math.min(50, Number(o && o.weeklyTargetPages) || 5)),
        motto: String((o && o.motto) || "").slice(0, 120),
        updatedAt: String((o && o.updatedAt) || "")
      };
    } catch (err) { void err; return { focusSubject: "数学", weeklyTargetPages: 5, motto: "", updatedAt: "" }; }
  }

  function p212WriteGoals(patch) {
    var cur = p212ReadGoals();
    var p = patch || {};
    var next = {
      focusSubject: p.focusSubject ? String(p.focusSubject) : cur.focusSubject,
      weeklyTargetPages: p.weeklyTargetPages ? Math.max(1, Math.min(50, Number(p.weeklyTargetPages) || 5)) : cur.weeklyTargetPages,
      motto: Object.prototype.hasOwnProperty.call(p, "motto") ? String(p.motto || "").slice(0, 120) : cur.motto,
      updatedAt: new Date().toISOString()
    };
    try { if (typeof localStorage !== "undefined") localStorage.setItem(P212_GOALS_KEY, JSON.stringify(next)); } catch (err) { void err; }
    return next;
  }

  function p212ComputePeriodComparison(recordsArg) {
    var recs = Array.isArray(recordsArg) ? recordsArg : p211EnrichLedgerRecords();
    var now = new Date();
    var toYmd = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
    var curStart = toYmd(new Date(now.getTime() - 6 * 86400000));
    var prevStart = toYmd(new Date(now.getTime() - 13 * 86400000));
    var curArr = [], prevArr = [];
    recs.forEach(function (r) {
      var y = String(r && r.ymd || "").slice(0, 10);
      if (y >= curStart) curArr.push(r);
      else if (y >= prevStart && y < curStart) prevArr.push(r);
    });
    var avgOf = function (arr) {
      if (!arr.length) return 0;
      var s = 0;
      for (var i = 0; i < arr.length; i++) s += (Number(arr[i].rank) || 0);
      return Math.round(s / arr.length);
    };
    var curAvg = avgOf(curArr), prevAvg = avgOf(prevArr);
    return { currentCount: curArr.length, previousCount: prevArr.length, countDelta: curArr.length - prevArr.length, currentAvgRank: curAvg, previousAvgRank: prevAvg, rankDelta: curAvg - prevAvg };
  }

  function p212ParseCsvRows(csvText) {
    var s = String(csvText || "").replace(/^\uFEFF/, "");
    var rows = [], row = [], cell = "", inQ = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inQ) {
        if (ch === '"' && s.charAt(i + 1) === '"') { cell += '"'; i += 1; }
        else if (ch === '"') inQ = false;
        else cell += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ",") { row.push(cell); cell = ""; }
        else if (ch === "\n" || ch === "\r") {
          if (ch === "\r" && s.charAt(i + 1) === "\n") i += 1;
          row.push(cell);
          if (row.some(function (c) { return String(c).trim() !== ""; })) rows.push(row);
          row = []; cell = "";
        } else cell += ch;
      }
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      if (row.some(function (c) { return String(c).trim() !== ""; })) rows.push(row);
    }
    return rows.map(function (r) { return r.map(function (c) { return String(c || "").replace(/^'([=+\-@])/, "$1").trim(); }); });
  }

  function p212AggregateClassCsvTexts(fileItems) {
    var byStudent = {}, totalRecords = 0, pendingReviewCount = 0, resolvedCount = 0;
    (Array.isArray(fileItems) ? fileItems : []).forEach(function (fi, idx) {
      var rows = p212ParseCsvRows(fi && fi.text);
      if (rows.length < 2) return;
      var header = rows[0];
      var iName = header.indexOf("氏名"), iSubj = header.indexOf("教科"), iRank = header.indexOf("ランク"), iRev = header.indexOf("要確認"), iMemo = header.indexOf("振り返りメモ");
      if (iSubj < 0) return;
      for (var r = 1; r < rows.length; r++) {
        var cols = rows[r];
        var nm = (iName >= 0 && cols[iName]) ? cols[iName] : String((fi && fi.fileName) || ("児童" + (idx + 1))).replace(/\.csv$/i, "");
        var sj = p211NormalizeSubjectGroup(cols[iSubj] || "未選択");
        var rk = Number(String(cols[iRank] || "0").replace(/[^0-9.]/g, "")) || 0;
        var revTxt = iRev >= 0 ? String(cols[iRev] || "") : "";
        var memoTxt = iMemo >= 0 ? String(cols[iMemo] || "") : "";
        var isRes = revTxt.indexOf("克服") >= 0 || memoTxt.indexOf("克服") >= 0;
        var isPend = !isRes && (revTxt === "要確認" || revTxt === "1" || revTxt === "TRUE" || revTxt === "○");
        if (!byStudent[nm]) byStudent[nm] = { name: nm, count: 0, rankSum: 0, pendingReview: 0, resolved: 0, bySubject: {} };
        var st = byStudent[nm];
        st.count += 1; st.rankSum += rk;
        if (isPend) { st.pendingReview += 1; pendingReviewCount += 1; }
        if (isRes) { st.resolved += 1; resolvedCount += 1; }
        st.bySubject[sj] = (st.bySubject[sj] || 0) + 1;
        totalRecords += 1;
      }
    });
    var students = Object.keys(byStudent).sort().map(function (k) {
      var st = byStudent[k];
      return { name: st.name, count: st.count, avgRank: st.count ? Math.round(st.rankSum / st.count) : 0, pendingReview: st.pendingReview, resolved: st.resolved, bySubject: st.bySubject };
    });
    return { students: students, totalRecords: totalRecords, pendingReviewCount: pendingReviewCount, resolvedCount: resolvedCount };
  }

  function p212BuildClassAggCsv(agg) {
    var a = agg || { students: [] }, subjs = p211StandardSubjects(), lines = [];
    lines.push(["氏名", "提出数", "平均ランク", "要確認(未対応)", "克服済"].concat(subjs).map(p208CsvCell).join(","));
    (a.students || []).forEach(function (st) {
      lines.push([st.name, st.count, "R" + st.avgRank, st.pendingReview, st.resolved].concat(subjs.map(function (sj) { return st.bySubject[sj] || 0; })).map(p208CsvCell).join(","));
    });
    return String.fromCharCode(0xFEFF) + lines.join("\r\n");
  }

  function p212ExportClassAggCsv(agg) {
    var csv = p212BuildClassAggCsv(agg);
    if (typeof document === "undefined" || typeof Blob === "undefined") return csv;
    try {
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "kateigakusyu_class_summary_" + p207FormatJpDateTime(new Date()).ymd + ".csv";
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (err) { void err; } try { if (a.parentNode) a.parentNode.removeChild(a); } catch (err) { void err; } }, 600);
    } catch (err) { void err; }
    return csv;
  }

  function p212PrintClassAggA4(agg) {
    if (typeof document === "undefined" || !document.body) return false;
    var a = agg || { students: [] };
    var oldFr = document.getElementById("v23-p212-class-print-iframe");
    if (oldFr && oldFr.parentNode) oldFr.parentNode.removeChild(oldFr);
    var ifr = document.createElement("iframe");
    ifr.id = "v23-p212-class-print-iframe";
    ifr.setAttribute("sandbox", "allow-same-origin allow-modals");
    ifr.style.cssText = "position:fixed;left:-9999px;top:0;width:1120px;height:790px;border:0;";
    document.body.appendChild(ifr);
    var doc = ifr.contentDocument || (ifr.contentWindow && ifr.contentWindow.document);
    if (!doc) return false;
    var stEl = doc.createElement("style");
    stEl.textContent = "@page{size:A4 landscape;margin:10mm;}body{font-family:'BIZ UDPGothic',sans-serif;color:#0f172a;font-size:10pt;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #94a3b8;padding:4px 6px;text-align:center;}th{background:#ede9fe;}";
    doc.head.appendChild(stEl);
    var h1 = doc.createElement("h1");
    h1.style.cssText = "font-size:14pt;margin:0 0 8px;";
    h1.textContent = "家庭学習 学級一括集計表（A4横）";
    doc.body.appendChild(h1);
    var tbl = doc.createElement("table"), subjs = p211StandardSubjects(), htr = doc.createElement("tr");
    ["氏名", "提出数", "平均R", "要確認", "克服"].concat(subjs).forEach(function (lb) { var th = doc.createElement("th"); th.textContent = lb; htr.appendChild(th); });
    tbl.appendChild(htr);
    (a.students || []).forEach(function (st) {
      var tr = doc.createElement("tr");
      [st.name, st.count, "R" + st.avgRank, st.pendingReview, st.resolved].concat(subjs.map(function (sj) { return st.bySubject[sj] || 0; })).forEach(function (v) { var td = doc.createElement("td"); td.textContent = String(v); tr.appendChild(td); });
      tbl.appendChild(tr);
    });
    doc.body.appendChild(tbl);
    try { if (ifr.contentWindow && typeof ifr.contentWindow.print === "function") ifr.contentWindow.print(); } catch (err) { void err; }
    setTimeout(function () { try { if (ifr.parentNode) ifr.parentNode.removeChild(ifr); } catch (err) { void err; } }, 2500);
    return true;
  }

  function p212BuildStudyBackupPayload() {
    var data = {};
    P212_BACKUP_KEYS.forEach(function (k) {
      try { if (typeof localStorage !== "undefined") { var v = localStorage.getItem(k); if (v !== null) data[k] = v; } } catch (err) { void err; }
    });
    return { format: "kateigakusyu_study_backup_v1", exportedAt: new Date().toISOString(), keysCount: Object.keys(data).length, localStorage: data };
  }

  function p212ApplyStudyBackupPayload(payload, mode) {
    if (!payload || payload.format !== "kateigakusyu_study_backup_v1" || !payload.localStorage) return { ok: false, error: "対応していないバックアップ形式です。" };
    var overwrite = mode === "overwrite", ls = payload.localStorage, applied = 0;
    P212_BACKUP_KEYS.forEach(function (k) {
      try {
        if (typeof localStorage === "undefined") return;
        if (Object.prototype.hasOwnProperty.call(ls, k)) { localStorage.setItem(k, String(ls[k])); applied += 1; }
        else if (overwrite) localStorage.removeItem(k);
      } catch (err) { void err; }
    });
    return { ok: true, appliedKeys: applied };
  }
/* === PHASE212_FULL_PACK_HELPERS_END === */

  SL.V23P211PortfolioHub = {
    getAnnotation: p211GetAnnotation,
    setAnnotation: p211SetAnnotation,
    clearAnnotations: p211ClearAnnotations,
    computePortfolioSummary: p211ComputePortfolioSummary,
    buildPortfolioCsv: p211BuildPortfolioCsv,
    exportPortfolioCsv: p211ExportPortfolioCsv,
    buildPortfolioPrintDom: p211BuildPortfolioPrintDom,
    printPortfolioA4: p211PrintPortfolioA4,
    openPortfolioModal: p211OpenPortfolioModal,
    filterCheckRecords: p211FilterCheckRecords,
    buildCheckListCsv: p211BuildCheckListCsv,
    exportCheckListCsv: p211ExportCheckListCsv,
    buildCheckListPrintDom: p211BuildCheckListPrintDom,
    printCheckListA4: p211PrintCheckListA4,
    readGoals: p212ReadGoals,
    writeGoals: p212WriteGoals,
    computePeriodComparison: p212ComputePeriodComparison,
    aggregateClassCsvTexts: p212AggregateClassCsvTexts,
    buildClassAggCsv: p212BuildClassAggCsv,
    exportClassAggCsv: p212ExportClassAggCsv,
    printClassAggA4: p212PrintClassAggA4,
    buildStudyBackupPayload: p212BuildStudyBackupPayload,
    applyStudyBackupPayload: p212ApplyStudyBackupPayload
  };
/* === PHASE211_PORTFOLIO_CHECKLIST_END === */
/* === PHASE207_END === */

  function evaluateMultiPages(prevEval, params) {
    syncRangeFromInput();
    var v19 = getV19();
    var st = (v19 && v19.state) || {};
    var staged = Array.isArray(st.stagedPages) ? st.stagedPages : [];
    var mode = st.evalMode || "per_page";
    var attachMode = !params || params.submitMode !== "text";
    var _rawSelSubj = String((params && params.subject) || "").trim();
    var selectedSubj = (_rawSelSubj === "情報・総合・その他") ? "" : _rawSelSubj;

    var P137_SERIAL_KEY = "sl_v23_home_study_serial_counter_v1";
    function readP137SerialCounter() {
      var n = Number(state._p137SerialCounter || 0);
      try {
        if (typeof localStorage !== "undefined") {
          var raw = localStorage.getItem(P137_SERIAL_KEY);
          var parsed = parseInt(raw, 10);
          if (isFinite(parsed) && parsed >= 0) n = Math.max(n, parsed);
        }
      } catch (_) { void _; }
      return n;
    }
    function writeP137SerialCounter(n) {
      var v = Math.max(0, Math.floor(Number(n) || 0));
      state._p137SerialCounter = v;
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(P137_SERIAL_KEY, String(v));
      } catch (_) { void _; }
      return v;
    }
    function allocateP137SerialNumbers(count) {
      var base = readP137SerialCounter();
      var cnt = Math.max(0, Math.floor(Number(count) || 0));
      writeP137SerialCounter(base + cnt);
      return base;
    }

    // 単一ページでも「複数教科」が選ばれていれば本文から自動判別する（連番も+1採番）
    if (!attachMode || staged.length < 2) {
      state.lastBundle = null;
      var effParams = params;
      if (attachMode && staged[0] && staged[0].imageMetrics && !staged[0].imageMetrics.isDocumentAttachment) {
        effParams = Object.assign({}, params, { imageMetrics: staged[0].imageMetrics });
      }
      var singleSerial = (attachMode && staged.length === 1) ? (allocateP137SerialNumbers(1) + 1) : 0;
      if (selectedSubj === "複数教科") {
        var oneTxt = String((params && (params.attachedText || params.studyBody)) || "");
        var oneDet = resolvePageSubject("複数教科", { extractedText: oneTxt, fileName: (staged[0] && staged[0].fileName) || "" }, "");
        effParams = Object.assign({}, params, { subject: oneDet.subject });
        var oneRes = prevEval(effParams);
        oneRes.subject = oneDet.subject;
        oneRes._v23AutoSubject = !!oneDet.autoDetected;
        if (singleSerial) { oneRes._v23SerialNo = singleSerial; recordCatalogEntriesP148([{ serialNo: singleSerial, pageNo: 1, subject: oneRes.subject, fileName: staged[0] && staged[0].fileName, evalResult: oneRes }], null); }
        if (staged[0] && staged[0].dataUrl && isArchiveEnabled()) {
          saveImageToArchive({ subject: oneRes.subject, rank: oneRes.rank, attainmentLevel: oneRes.attainmentLevel, pageNo: 1, serialNo: singleSerial, fileName: staged[0].fileName, grade: oneRes.gradeLabel }, staged[0].dataUrl).then(refreshArchiveButtonCount);
        }
/* === PHASE207_RECORD_SINGLE_START === */
        p207RecordSubmissions([{ serialNo: singleSerial, pageNo: 1, subject: oneRes.subject, fileName: (staged[0] && staged[0].fileName) || "", dataUrl: (staged[0] && staged[0].dataUrl) || "", text: String((params && params.studyBody) || ""), evalResult: oneRes }], "single");
/* === PHASE207_RECORD_SINGLE_END === */
        return oneRes;
      }
      var singleRes = prevEval(effParams);
      if (singleSerial) { singleRes._v23SerialNo = singleSerial; recordCatalogEntriesP148([{ serialNo: singleSerial, pageNo: 1, subject: singleRes.subject, fileName: staged[0] && staged[0].fileName, evalResult: singleRes }], null); }
      if (attachMode && staged[0] && staged[0].dataUrl && isArchiveEnabled()) {
        saveImageToArchive({ subject: singleRes.subject, rank: singleRes.rank, attainmentLevel: singleRes.attainmentLevel, pageNo: 1, serialNo: singleSerial, fileName: staged[0].fileName, grade: singleRes.gradeLabel }, staged[0].dataUrl).then(refreshArchiveButtonCount);
      }
/* === PHASE207_RECORD_SINGLE_START === */
      p207RecordSubmissions([{ serialNo: singleSerial, pageNo: 1, subject: singleRes.subject, fileName: (staged[0] && staged[0].fileName) || "", dataUrl: (staged[0] && staged[0].dataUrl) || "", text: String((params && params.studyBody) || ""), evalResult: singleRes }], "single");
/* === PHASE207_RECORD_SINGLE_END === */
      return singleRes;
    }

    var targets = resolveTargetPages(staged, mode, st.rangeText || "");
    if (!targets.length) {
      state.lastBundle = null;
      return prevEval(params);
    }

    var _p137BaseSerial = allocateP137SerialNumbers(targets.length);
    var pageEntries = [];
    var lastDetSubj = "";
    for (var i = 0; i < targets.length; i++) {
      var pg = targets[i];
      var _gradeHint = String((params && params.grade) || readDomProfileFallback().grade || "");
      // Phase 148: 複数ページ時は1ページ目のみSTEP2の選択教科を適用し、2ページ目以降は自分で選択(空欄)
      var _effSelSubj = (targets.length >= 2 && i > 0) ? "" : selectedSubj;
      var sInfo = resolvePageSubject(_effSelSubj, pg, "", _gradeHint);
      if (sInfo.autoDetected) {
        lastDetSubj = sInfo.subject;
        pg.detectedSubject = sInfo.subject;
      }
      var mergedPgText = [cleanTextSafe(pg.extractedText || ""), cleanTextSafe(pg.ocrText || "")].filter(Boolean).join("\n");
      var pgNum = Number(pg.pageNo) || (i + 1);
      var pgMetrics = pg.imageMetrics || null;
      if (!pgMetrics && pg.dataUrl) {
        var dLen = String(pg.dataUrl || "").length;
        var estDens = Math.max(18, Math.min(88, Math.round((dLen / 1800) % 65) + 20));
        var estStrc = Math.max(24, Math.min(86, Math.round((dLen / 1300) % 58) + 24));
        pgMetrics = { isTextMode: false, inkRatio: Math.round(estDens * 0.35 * 10) / 10, colorTypes: 1, activeBlocks: Math.max(4, Math.min(14, Math.round(estDens / 7))), densityScore: estDens, structScore: estStrc, pageNo: pgNum, pageCount: targets.length, hash: "p201_est_" + pgNum + "_" + dLen, metaText: "密度:" + Math.round(estDens * 0.35) + "% / 色:1色 / 構造:" + estStrc };
      }
      var pParams = Object.assign({}, params, {
        subject: sInfo.subject,
        attachedText: mergedPgText,
        attachmentKind: pg.kind || params.attachmentKind || "pdf",
        pageNo: pgNum,
        pageCount: targets.length,
        imageMetrics: pgMetrics || params.imageMetrics || null
      });
      var pgRes = prevEval(pParams);
      pgRes.subject = sInfo.subject;
      pgRes._v23SerialNo = _p137BaseSerial + i + 1;
      pgRes._v23NeedsSubjectConfirm = !!sInfo.needsSubjectConfirm;
      pgRes._metrics = pgMetrics || pgRes._metrics || null;
      pgRes._pageNo = pgNum;
      pgRes._totalPages = targets.length;
      pgRes._pageText = mergedPgText;
      if (sInfo.autoDetected) pgRes._v23AutoSubject = true;
      pageEntries.push({
        order: i + 1,
        serialNo: _p137BaseSerial + i + 1,
        pageNo: Number(pg.pageNo) || (i + 1),
        totalPages: targets.length,
        fileName: pg.fileName || ("ページ " + (pg.pageNo || (i + 1))),
        kind: pg.kind || "pdf",
        dataUrl: pg.dataUrl || "",
        extractedText: cleanTextSafe(pg.extractedText || ""),
        ocrText: cleanTextSafe(pg.ocrText || ""),
        subject: sInfo.subject,
        autoDetected: sInfo.autoDetected,
        subjectRatioPct: Number(sInfo.ratioPct) || 0,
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

/* === PHASE207_RECORD_MULTI_START === */
    p207RecordSubmissions(pageEntries, "multi");
/* === PHASE207_RECORD_MULTI_END === */
    var bundle = buildAggregateSummary(pageEntries, mainRes, mode, staged.length, st.rangeText || "", selectedSubj);
    mainRes._v23MultiPage = bundle;
    state.lastBundle = bundle;

    st.activeEvalMode = mode;
    st.activeEvalResults = pageEntries.map(function (e) { return e.evalResult; });
    st.activeEvalShots = pageEntries.map(function (e) {
      return { pageNo: e.pageNo, fileName: e.fileName, dataUrl: e.dataUrl || "", kind: e.kind };
    });
    st.activePageIdx = 0;
    recordCatalogEntriesP148(pageEntries, bundle);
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
    v23SetSafeHtml(ov,
      '<div style="width:min(440px,94vw);background:#0f172a;color:#f8fafc;border:2px solid #f59e0b;border-radius:14px;padding:20px 22px;box-shadow:0 16px 40px rgba(0,0,0,.6);font-size:15.5px;">' +
        '<div style="font-size:19px;font-weight:900;color:#fef08a;margin-bottom:8px;">🔒 パスワードの確認</div>' +
        '<div style="color:#e2e8f0;line-height:1.6;margin-bottom:12px;">「' + esc(actionLabel || "削除") + '」を実行するにはパスワードを入力してください。</div>' +
        '<input id="v23-p132d-pw-input" type="password" autocomplete="off" placeholder="パスワードを入力" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:16px;font-weight:700;">' +
        '<div id="v23-p132d-pw-err" style="min-height:22px;margin-top:6px;color:#fca5a5;font-size:14px;font-weight:700;"></div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:10px;">' +
          '<button type="button" id="v23-p132d-pw-cancel" style="padding:9px 16px;border-radius:8px;border:1.5px solid #94a3b8;background:#334155;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">キャンセル</button>' +
          '<button type="button" id="v23-p132d-pw-ok" style="padding:9px 18px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:15px;font-weight:900;cursor:pointer;">実行する</button>' +
        '</div>' +
      '</div>');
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
      if (verifyDeletePassword(val) || p207VerifyPassword(val)) {
        close(false);
        if (typeof onAuthorized === "function") onAuthorized(val);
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
    } catch (_) { void _; }
    return true;
  }

  function setArchiveEnabled(flag) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(ARCHIVE_PREF_KEY, flag ? "1" : "0");
    } catch (_) { void _; }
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
        serialNo: Number((meta && meta.serialNo) || 0),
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
          setTimeout(function () { try { URL.revokeObjectURL(oldUrl); } catch (_) { void _; } }, 1000);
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
    } catch (_) { void _; }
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
          serialNo: Number(e.serialNo || 0),
          extractedText: String(e.extractedText || "").slice(0, 600),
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
        try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(u); } catch (_) { void _; }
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
                  (sanitizeImgSrcP149(u) ? ('<img data-arc-zoom="' + esc(sanitizeImgSrcP149(u)) + '" data-arc-cap="' + esc((rec.date || "") + "｜" + (rec.subject || "") + "｜ランク" + (rec.rank || 0) + "｜" + (rec.fileName || "")) + '" loading="lazy" src="' + esc(sanitizeImgSrcP149(u)) + '" style="width:100%;height:190px;object-fit:contain;background:#0f172a;border-radius:6px;cursor:zoom-in;">') : '') +
                  '<div style="font-size:12.5px;color:#cbd5e1;display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                    '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(rec.fileName || "") + '（' + kb + 'KB）</span>' +
                    '<button type="button" data-arc-del="' + esc(rec.id) + '" style="padding:4px 9px;border-radius:6px;border:1px solid #f87171;background:#7f1d1d;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;flex-shrink:0;">🔒 削除</button>' +
                  '</div>' +
                '</div>'
              );
            }).join("")
          : '<div style="grid-column:1 / -1;padding:28px;text-align:center;color:#cbd5e1;font-size:16px;">保存されているノート画像はありません。添付資料を評価すると自動でここに保存されます。</div>';

        var closeStyle = "padding:10px 22px;border-radius:10px;border:2px solid #fca5a5;background:#dc2626;color:#fff;font-size:16px;font-weight:900;cursor:pointer;";
        v23SetSafeHtml(ov,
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
                  subjs.map(function (sj) { return '<option value="' + esc(sj) + '"' + (filterSubj === sj ? " selected" : "") + '>' + esc(sj) + '</option>'; }).join("") +
                '</select>' +
                '<label style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:8px;background:#1e293b;border:1px solid #475569;font-size:14.5px;cursor:pointer;">' +
                  '<input type="checkbox" id="v23-arc-toggle"' + (enabled ? " checked" : "") + '> 提出ノート画像を端末に残す（OFF切替はパスワード必須）' +
                '</label>' +
              '</div>' +
              (all.length ? '<button type="button" id="v23-arc-clear-all" style="padding:8px 14px;border-radius:8px;border:1px solid #f87171;background:#991b1b;color:#fff;font-size:14px;font-weight:800;cursor:pointer;">🔒 保存画像をすべて削除</button>' : '') +
            '</div>' +
            '<div style="flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;align-content:start;">' + gridHtml + '</div>' +
            '<div style="display:flex;justify-content:flex-end;margin-top:12px;flex-shrink:0;"><button type="button" id="v23-arc-close-btm" style="' + closeStyle + '">✕ 画面を閉じる</button></div>' +
          '</div>');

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
              tx.oncomplete = function () { p207AppendLog("delete", "3年アルバム画像を全削除（" + all.length + "枚）", "パスワード認証により保存済みノート画像をすべて削除しました", { mode: "archive_clear_all", removedCount: all.length }); refreshArchiveButtonCount(); renderModal(); };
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
                tx.oncomplete = function () { p207AppendLog("delete", "3年アルバム画像を個別削除（1枚）", "パスワード認証によりノート画像（ID:" + String(targetId || "") + "）を削除しました", { mode: "archive_delete_one", removedCount: 1 }); refreshArchiveButtonCount(); renderModal(); };
              });
            });
          };
        });
        ov.querySelectorAll("[data-arc-zoom]").forEach(function (imEl) {
          imEl.onclick = function () {
            var z = document.createElement("div");
            z.style.cssText = "position:fixed;inset:0;z-index:2147483630;background:rgba(2,6,23,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:10px;";
            v23SetSafeHtml(z, '<div style="color:#fef08a;font-size:17px;font-weight:800;">' + esc(imEl.getAttribute("data-arc-cap") || "") + '</div><img src="' + esc(sanitizeImgSrcP149(imEl.getAttribute("data-arc-zoom"))) + '" style="max-width:94vw;max-height:82vh;object-fit:contain;border-radius:8px;border:2px solid #38bdf8;"><button type="button" style="' + closeStyle + '">✕ 閉じる</button>');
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
      /* === PHASE204_CSS_START === */
      ".v23-p131-multipage-report,.v23-p204-overlay{font-family:'BIZ UDPGothic','UD Digi Kyokasho N-R','Hiragino Maru Gothic ProN','Yu Gothic UI','Meiryo',sans-serif !important;letter-spacing:0.02em !important;}" +
      ".v23-p131-multipage-report{background:#fffbeb !important;border:3px solid #f59e0b !important;color:#0f172a !important;}" +
      ".v23-p139-sticky-deck{background:#ffffff !important;border-bottom:3px solid #0284c7 !important;border-radius:12px !important;padding:12px 14px !important;box-shadow:0 4px 12px rgba(15,23,42,.08) !important;}" +
      ".v23-p139-sticky-deck>div:first-child>div:first-child>div:first-child{font-size:21px !important;color:#92400e !important;}" +
      ".v23-p139-sticky-deck [data-v23-p165-rank-summary='1']{font-size:15px !important;font-weight:700 !important;color:#334155 !important;}" +
      ".v23-p132-page-sheet{background:#ffffff !important;border:3px solid #38bdf8 !important;border-left:10px solid #0284c7 !important;border-radius:16px !important;padding:18px 20px !important;color:#0f172a !important;box-shadow:0 4px 16px rgba(15,23,42,.08) !important;}" +
      ".v23-p132-page-hd{background:linear-gradient(90deg,#eff6ff 0%,#fffbeb 100%) !important;padding:12px 14px !important;border-radius:12px !important;border:2px solid #93c5fd !important;margin-bottom:14px !important;}" +
      ".v23-p132-page-hd span[style*='#fef08a']{font-size:22px !important;font-weight:900 !important;color:#0f172a !important;}" +
      ".v23-p137-no-badge{background:#f59e0b !important;color:#ffffff !important;font-size:18px !important;padding:3px 12px !important;border-radius:9px !important;box-shadow:0 2px 6px rgba(245,158,11,.35) !important;}" +
      ".v23-p132-subj-badge{background:#dbeafe !important;border:2px solid #2563eb !important;color:#1e3a8a !important;font-size:15px !important;padding:4px 12px !important;font-weight:900 !important;}" +
      ".v23-p132-page-sheet [data-v23-meta-box],.v23-p132-page-sheet select[data-v23-subj-sel]{font-size:16px !important;font-weight:800 !important;}" +
      ".v23-p132-page-sheet select[data-v23-subj-sel]{padding:7px 12px !important;border:2.5px solid #d97706 !important;border-radius:10px !important;background:#fffbeb !important;color:#0f172a !important;}" +
      ".v23-p132-thumb{background:#f8fafc !important;border:2px solid #94a3b8 !important;border-radius:12px !important;padding:12px !important;}" +
      ".v23-p132-thumb>div:first-child{color:#0369a1 !important;font-size:15.5px !important;font-weight:900 !important;}" +
      ".v23-p132-mini-btn{font-size:15px !important;padding:8px 15px !important;border-radius:10px !important;font-weight:900 !important;}" +
      ".v23-p132-chip{font-size:14.5px !important;font-weight:800 !important;background:#f1f5f9 !important;color:#0f172a !important;border:1.5px solid #94a3b8 !important;}" +
      ".v23-p132-chip:hover{background:#0284c7 !important;color:#ffffff !important;border-color:#0284c7 !important;}" +
      ".v23-p204-overlay{position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,.82);display:flex;flex-direction:column;padding:12px;box-sizing:border-box;}" +
      ".v23-p204-shell{flex:1;min-height:0;max-width:1360px;width:100%;margin:0 auto;display:flex;flex-direction:column;background:#fffbeb;border:4px solid #f59e0b;border-radius:18px;overflow:hidden;box-shadow:0 18px 48px rgba(0,0,0,.45);}" +
      ".v23-p204-topbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 18px;background:linear-gradient(90deg,#1e3a8a 0%,#0369a1 100%);color:#ffffff;border-bottom:3px solid #facc15;}" +
      ".v23-p204-title{font-size:20px;font-weight:900;color:#fef08a;display:flex;align-items:center;gap:10px;flex-wrap:wrap;}" +
      ".v23-p204-pos-pill{display:inline-block;padding:4px 14px;border-radius:999px;background:#facc15;color:#0f172a;font-size:17px;font-weight:900;}" +
      ".v23-p204-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}" +
      ".v23-p204-btn{padding:10px 16px;border-radius:11px;border:2px solid #ffffff;font-size:15.5px;font-weight:900;cursor:pointer;line-height:1.2;}" +
      ".v23-p204-btn:disabled{opacity:.42;cursor:not-allowed;}" +
      ".v23-p204-btn-prev{background:#334155;color:#ffffff;border-color:#cbd5e1;}" +
      ".v23-p204-btn-next{background:linear-gradient(135deg,#f59e0b,#ea580c);color:#ffffff;border-color:#fef08a;font-size:17px;padding:10px 22px;box-shadow:0 3px 10px rgba(234,88,12,.4);}" +
      ".v23-p204-btn-print{background:#0284c7;color:#ffffff;border-color:#bae6fd;}" +
      ".v23-p204-btn-pdf{background:#059669;color:#ffffff;border-color:#a7f3d0;}" +
      ".v23-p204-btn-close{background:#dc2626;color:#ffffff;border-color:#fecaca;}" +
      ".v23-p204-stage{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 18px 24px;background:#fffbeb;}" +
      ".v23-p204-stage .v23-p132-page-sheet{margin-top:0 !important;display:block !important;}" +
      ".v23-p204-footbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px;background:#f8fafc;border-top:2px solid #cbd5e1;}" +
      "@media print{.v23-p204-overlay{display:none !important;}}" +
/* === PHASE204_CSS_END === */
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
    var rawSubj = entry.subject || r.subject || "";
    var availSubjs = getAvailableSubjects();
    var subj = (function (s) {
      var v = String(s || "").trim();
      if (!v || v === "情報・総合・その他" || v === "複数教科") return "";
      if (v === "英語・外国語" || v === "外国語") return "英語";
      if (v === "図画工作・美術" || v === "美術・図工") return "美術";
      if (v === "算数・数学") return (/中/.test(String((r._p74Meta && r._p74Meta.grade) || r.gradeLabel || "")) ? "数学" : "算数");
      return availSubjs.indexOf(v) >= 0 ? v : "";
    })(rawSubj);
    var _hasValidSubj = !!subj && !entry.needsSubjectConfirm;
    var subjOptsHtml = '<option value=""' + (!_hasValidSubj ? ' selected' : '') + '>── 教科を選択 ──</option>' +
      availSubjs.map(function (sj) {
        return '<option value="' + esc(sj) + '"' + (_hasValidSubj && sj === subj ? ' selected' : '') + '>' + esc(sj) + '</option>';
      }).join("");
    var badgeLabel = (entry.needsSubjectConfirm || !_hasValidSubj)
      ? (Number(entry.pageNo) >= 2 && !entry._isPastArchive
          ? "⚠️ 教科：えらび待ち（2ページ目以降はリストから自分で教科を選択）"
          : "⚠️ 教科：えらび待ち（リストから教科を選択）")
      : ("教科：" + esc(subj));
    var selBorder = entry.needsSubjectConfirm ? "#facc15" : "#818cf8";

    var metaHtml = "";
    var evBoxHtml = "";
    if (bridge && typeof bridge.buildP74MetaFields === "function" && typeof bridge.buildMetaCardHtml === "function" && typeof bridge.buildEvalResultBoxHtml === "function") {
      var metaObj = bridge.buildP74MetaFields(r);
      metaHtml = bridge.buildMetaCardHtml(metaObj, scopeId + "-p" + entry.pageNo);
      if (metaHtml && metaHtml.indexOf("v14-p132n-main-subj-select") >= 0) {
        metaHtml = metaHtml.replace(
          'class="v14-p132n-main-subj-select"',
          'class="v14-p132n-main-subj-select" data-v23-page-subj="' + entry.pageNo + '"'
        );
      }
      evBoxHtml = bridge.buildEvalResultBoxHtml(r, { inline: false });
    } else {
      evBoxHtml = buildFallbackEvalBoxHtml(entry);
    }
    // Phase 142: 「教科変更」セレクトを廃止し、メタカード内の「📚 教科を選択：」へ一本化（bridge不在時のみフォールバック表示）
    var subjBadge = '<span class="v23-p132-subj-badge">' + badgeLabel + '</span>' +
      (metaHtml ? '' : (
        '<label style="display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#e0e7ff;">' +
          '<span>📚 教科を選択：</span>' +
          '<select class="v14-p132n-main-subj-select" data-v23-page-subj="' + entry.pageNo + '" title="リストから教科を選ぶと自動で再評価します" style="padding:4px 9px;border-radius:8px;border:2px solid ' + selBorder + ';background:#1e1b4b;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;">' + subjOptsHtml + '</select>' +
        '</label>'
      ));

    // Phase 139: 別タブ表示での blob: 失効・拡大リンク切れを防ぐため dataUrl を優先利用
    var imgSrc = (entry.dataUrl && /^data:image\//.test(entry.dataUrl)) ? entry.dataUrl : (entry.dataUrl ? dataUrlToBlobUrl(entry) : "");
    var safeThumbSrc = sanitizeImgSrcP149(imgSrc);
    var thumbHtml = safeThumbSrc
      ? ('<div class="v23-p132-thumb" data-p132-shot-wrap="' + entry.pageNo + '"><div style="font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;">📎 添付資料 P' + entry.pageNo + (isArchiveEnabled() ? '（端末アルバムに自動保存）' : '（保存・印刷・移動で自動削除）') + '</div><img data-p132-shot-img="' + entry.pageNo + '" data-v23-shot-pno="' + entry.pageNo + '" loading="lazy" decoding="async" src="' + esc(safeThumbSrc) + '" alt="P' + entry.pageNo + '"></div>')
      : "";
    var mainBodyHtml = entry.dataUrl
      ? ('<div class="v23-p132-split-view">' + thumbHtml + '<div data-v23-eval-body="' + entry.pageNo + '">' + evBoxHtml + '</div></div>')
      : ('<div data-v23-eval-body="' + entry.pageNo + '">' + evBoxHtml + '</div>');

    var _serNo = Number(entry.serialNo) || Number(entry.pageNo) || 1;
    return (
      '<article id="' + scopeId + '-p-' + entry.pageNo + '" data-v23-page-card="' + entry.pageNo + '" data-v23-serial-no="' + _serNo + '" class="v23-p132-page-sheet">' +
        '<div class="v23-p132-page-hd">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
            '<span style="font-size:20px;font-weight:900;color:#fef08a;">📋 <span class="v23-p137-no-badge" style="display:inline-block;padding:1px 9px;margin-right:6px;border-radius:7px;background:#facc15;color:#0f172a;font-size:16px;font-weight:900;vertical-align:middle;">NO' + _serNo + '</span>' + (entry._isPastArchive ? '（過去の家庭学習記録）' : (entry.pageNo + 'ページ目 ')) + '家庭学習 評価結果レポート</span>' +
            subjBadge +
            '<span style="padding:3px 10px;border-radius:999px;font-size:13.5px;font-weight:800;background:' + lc.bg + ';color:' + lc.fg + ';">' + esc(lv) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
            '<label style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:8px;border:1.5px solid #facc15;background:rgba(30,41,59,.92);color:#fef08a;font-size:13px;font-weight:800;cursor:pointer;"><input type="checkbox" data-v23-p139-pick="' + entry.pageNo + '" data-v23-p139-pick-no="' + _serNo + '" style="width:15px;height:15px;cursor:pointer;"><span>印刷・PDFに選ぶ（NO' + _serNo + '）</span></label>' +
            '<button type="button" data-v23-print-one="' + entry.pageNo + '" data-v23-print-no="' + _serNo + '" class="v23-p132-mini-btn" style="background:#0369a1;border-color:#7dd3fc;color:#fff;">🖨️ NO' + _serNo + 'だけ印刷（A4・1枚）</button>' +
            '<button type="button" data-v23-pdf-one="' + entry.pageNo + '" data-v23-pdf-no="' + _serNo + '" class="v23-p132-mini-btn" style="background:#059669;border-color:#6ee7b7;color:#fff;">📄 NO' + _serNo + 'だけPDF保存（1枚）</button>' +
            '<button type="button" data-v23-card-back="' + entry.pageNo + '" class="v23-p132-mini-btn" style="background:#334155;border-color:#cbd5e1;color:#fff;">← 戻る</button>' +
          '</div>' +
        '</div>' +
        metaHtml +
        mainBodyHtml +
      '</article>'
    );
  }

  function buildScrollReportHtml(bundle, scopeId, opts) {
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return "";
    var bd = bundle.subjectBreakdown || computeBreakdown(bundle.pages);
    var bdHtml = bd.length
      ? ('<div data-v23-breakdown="1" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14.5px;color:#e0f2fe;">' +
          '<span><strong>教科内訳：</strong></span>' +
          bd.map(function (b) {
            return '<span class="v23-p132-subj-badge">' + esc(b.subject) + '：' + b.count + 'P</span>';
          }).join("") +
        '</div>')
      : "";
    var firstSer = (bundle.pages[0] && (bundle.pages[0].serialNo || bundle.pages[0].pageNo)) || 1;
    var lastSer = (bundle.pages[bundle.pages.length - 1] && (bundle.pages[bundle.pages.length - 1].serialNo || bundle.pages[bundle.pages.length - 1].pageNo)) || bundle.pages.length;
    var curMapByNo = {};
    bundle.pages.forEach(function (e) {
      var sn = Number(e.serialNo) || Number(e.pageNo) || 1;
      curMapByNo[sn] = e;
      if (sn > lastSer) lastSer = sn;
    });
    var noCatalog = readNoCatalogP148();
    Object.keys(noCatalog).forEach(function (k) {
      var n = Number(k);
      if (isFinite(n) && n > lastSer) lastSer = n;
    });
    var chipArr = [];
    for (var cn = 1; cn <= lastSer; cn++) {
      var ce = curMapByNo[cn];
      if (ce) {
        var rk = (ce.evalResult && ce.evalResult.rank) || 0;
        var sTag = (ce.subject && ce.subject !== "情報・総合・その他") ? ("・" + ce.subject.replace(/・.*/, "")) : "・教科：えらび待ち";
        chipArr.push('<button type="button" class="v23-p132-chip" data-v23-p137-ui="1" data-v23-jump="' + scopeId + '-p-' + ce.pageNo + '" data-v23-jump-pno="' + ce.pageNo + '" data-v23-jump-no="' + cn + '" data-v23-is-current="1">NO' + cn + '・P' + ce.pageNo + esc(sTag) + '（R' + rk + '）</button>');
      } else {
        var pm = noCatalog[cn];
        var pSubj = (pm && pm.subject && pm.subject !== "情報・総合・その他") ? ("・" + pm.subject.replace(/・.*/, "")) : "";
        var pRk = (pm && pm.rank) ? ("（R" + pm.rank + "）") : "";
        chipArr.push('<button type="button" class="v23-p132-chip" data-v23-p137-ui="1" data-v23-jump-no="' + cn + '" data-v23-is-past="1" style="background:rgba(30,41,59,0.75);border-color:#64748b;color:#cbd5e1;" title="過去の家庭学習 NO' + cn + ' を表示">NO' + cn + esc(pSubj || "・過去") + esc(pRk) + '</button>');
      }
    }
    var navChips = chipArr.join("");
    var cards = bundle.pages.map(function (e) { return buildPageCardHtml(e, scopeId, bundle); }).join("");
    var firstPno = (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    var toolbarHtml =
      '<div data-v23-p137-toolbar="1" data-v23-p137-ui="1" data-sl-p135-own="1" style="margin-top:12px;padding:11px 12px;border-radius:11px;background:rgba(15,23,42,.92);border:1.5px solid rgba(56,189,248,.45);display:flex;flex-direction:column;gap:8px;">' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<label style="display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:800;color:#bae6fd;">' +
            '<span>🔀 ならびかえ：</span>' +
            '<select data-v23-p137-sort="1" data-v23-p137-ui="1" style="padding:6px 10px;border-radius:8px;border:1.5px solid #38bdf8;background:#0f172a;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;">' +
              '<option value="serial">もとの順番（NO順）</option>' +
              '<option value="subject">教科ごと（日にち順）</option>' +
              '<option value="date">日にち順（時系列）</option>' +
              '<option value="weekday">曜日ごと（日にち順）</option>' +
              '<option value="rank">ランクごと（日にち順）</option>' +
              '<option value="srl_item">①〜⑦の力ごと（日にち順）</option>' +
              '<option value="best">じぶんのベストノート順</option>' +
              '<option value="growth_chance">もうひと工夫・のびしろ順</option>' +
              '<option value="learn_type">学びのタイプ別（日にち順）</option>' +
              '<option value="srl_phase">学びの3ステップ別（日にち順）</option>' +
              '<option value="reflection">ふりかえり記入あり／まだ（日にち順）</option>' +
              '<option value="density">たくさん書いた順（日にち順）</option>' +
              '<option value="month_week">月ごと・週ごと（日にち順）</option>' +
            '</select>' +
          '</label>' +
          '<button type="button" data-v23-p137-dir="1" data-v23-p137-ui="1" style="padding:6px 11px;border-radius:8px;border:1.5px solid #64748b;background:#1e293b;color:#f8fafc;font-size:13px;font-weight:800;cursor:pointer;">↑↓ 昇順（古い順／NO順）</button>' +
          '<div style="display:inline-flex;align-items:center;gap:5px;flex:1 1 210px;min-width:190px;max-width:340px;">' +
            '<input type="search" data-v23-p137-word="1" data-v23-p137-ui="1" placeholder="🔍 ことばでさがす（例：分数 漢字 実験）" style="width:100%;padding:6px 10px;border-radius:8px;border:1.5px solid #475569;background:#020617;color:#f8fafc;font-size:13.5px;">' +
          '</div>' +
          '<button type="button" data-v23-p137-filter-needsubj="1" data-v23-p137-ui="1" style="padding:6px 10px;border-radius:999px;border:1.5px solid #64748b;background:#1e293b;color:#fde68a;font-size:12.5px;font-weight:800;cursor:pointer;">⚠️ 教科：えらび待ち</button>' +
          '<button type="button" data-v23-p165-next-need="1" data-v23-p137-ui="1" style="padding:6px 10px;border-radius:999px;border:1.5px solid #f59e0b;background:#451a03;color:#fef08a;font-size:12.5px;font-weight:800;cursor:pointer;">⏭️ 次のえらび待ちへ</button>' +
          '<button type="button" data-v23-p137-filter-refl="1" data-v23-p137-ui="1" style="padding:6px 10px;border-radius:999px;border:1.5px solid #64748b;background:#1e293b;color:#86efac;font-size:12.5px;font-weight:800;cursor:pointer;">✍️ ふりかえりあり</button>' +
          '<button type="button" data-v23-p137-reset="1" data-v23-p137-ui="1" style="padding:6px 11px;border-radius:8px;border:1.5px solid #94a3b8;background:#334155;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;">↺ もとのNO順</button>' +
        '</div>' +
        '<div data-v23-p165-subj-chips="1" data-v23-p137-ui="1" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-top:5px;border-top:1px dashed rgba(56,189,248,.3);"></div>' +
        '<div data-v23-p165-bulk-bar="1" data-v23-p137-ui="1" style="display:flex;flex-wrap:wrap;gap:7px;align-items:center;padding-top:5px;border-top:1px dashed rgba(250,204,21,.35);"></div>' +
        '<div data-v23-p148-view-bar="1" data-v23-p137-ui="1" style="display:flex;flex-wrap:wrap;gap:7px;align-items:center;padding-top:6px;border-top:1px dashed rgba(56,189,248,.35);">' +
          '<span style="font-size:13px;font-weight:900;color:#7dd3fc;">🔎 表示するNO指定：</span>' +
          '<input type="text" data-v23-p148-view-no="1" data-v23-p137-ui="1" placeholder="例: 1-5,10,' + firstSer + '-' + lastSer + '（単独・範囲・とびとび・全）" style="width:270px;padding:5px 9px;border-radius:7px;border:1.5px solid #38bdf8;background:#020617;color:#f8fafc;font-size:13px;">' +
          '<button type="button" data-v23-p148-apply-view-no="1" data-v23-p137-ui="1" style="padding:5px 11px;border-radius:7px;border:1.5px solid #38bdf8;background:#0369a1;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;">指定NOを表示</button>' +
          '<button type="button" data-v23-p148-view-all-no="1" data-v23-p137-ui="1" style="padding:5px 11px;border-radius:7px;border:1.5px solid #a78bfa;background:#4c1d95;color:#ede9fe;font-size:12.5px;font-weight:800;cursor:pointer;">全NO表示（NO1〜' + lastSer + '）</button>' +
          '<button type="button" data-v23-p148-view-cur-only="1" data-v23-p137-ui="1" style="padding:5px 11px;border-radius:7px;border:1.5px solid #94a3b8;background:#1e293b;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;">今回分のみ（NO' + firstSer + '〜' + lastSer + '）</button>' +
        '</div>' +
        '<div data-v23-p137-subrow="1" data-v23-p137-ui="1" style="display:none;flex-wrap:wrap;gap:6px;align-items:center;padding-top:4px;border-top:1px dashed rgba(148,163,184,.3);"></div>' +
        '<div data-v23-p137-status="1" style="font-size:12.5px;color:#cbd5e1;font-weight:700;">今回の添付ファイル 全 ' + bundle.pages.length + ' ページ（NO' + firstSer + '〜NO' + lastSer + '）をすべて表示中｜上の番号を押すとその1ページだけ開けます</div>' +
      '</div>';
    var focusBarHtml =
      '<div data-v23-p137-focus-bar="1" data-v23-p137-ui="1" data-sl-p135-own="1" style="display:none;margin-top:10px;padding:10px 14px;border-radius:10px;background:linear-gradient(135deg,rgba(2,132,199,.38),rgba(30,41,59,.95));border:2px solid #facc15;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
        '<div data-v23-p137-focus-label="1" style="font-size:15px;font-weight:900;color:#fef08a;">📌 指定ページを表示中</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          '<button type="button" data-v23-p137-prev-page="1" data-v23-p137-ui="1" style="padding:7px 12px;border-radius:8px;border:1.5px solid #94a3b8;background:#1e293b;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;">◀ 前のページ</button>' +
          '<button type="button" data-v23-p137-next-page="1" data-v23-p137-ui="1" style="padding:7px 12px;border-radius:8px;border:1.5px solid #94a3b8;background:#1e293b;color:#f8fafc;font-size:13.5px;font-weight:800;cursor:pointer;">次のページ ▶</button>' +
          '<button type="button" data-v23-p137-back-list="1" data-v23-p137-ui="1" style="padding:8px 16px;border-radius:8px;border:2px solid #fde047;background:#0284c7;color:#ffffff;font-size:14.5px;font-weight:900;cursor:pointer;">← 一覧に戻る（全' + bundle.pages.length + 'ページ）</button>' +
        '</div>' +
      '</div>';
    var multiPrintBarHtml =
      '<div data-v23-p139-mprint-bar="1" data-v23-p137-ui="1" data-sl-p135-own="1" style="margin-top:8px;padding:8px 11px;border-radius:10px;background:rgba(30,41,59,.92);border:1.5px solid rgba(250,204,21,.55);display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
        '<span style="font-size:13px;font-weight:900;color:#fef08a;">🖨️ NO指定で印刷・PDF保存：</span>' +
        '<input type="text" data-v23-p139-range="1" placeholder="NOを入力（例: 1-3,5,' + firstSer + '-' + lastSer + '／全）" style="width:265px;padding:5px 9px;border-radius:7px;border:1.5px solid #64748b;background:#020617;color:#f8fafc;font-size:13px;">' +
        '<button type="button" data-v23-p139-apply-range="1" style="padding:5px 10px;border-radius:7px;border:1.5px solid #94a3b8;background:#334155;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;">NO範囲をチェック反映</button>' +
        '<button type="button" data-v23-p139-sel-visible="1" style="padding:5px 10px;border-radius:7px;border:1.5px solid #38bdf8;background:#0f172a;color:#bae6fd;font-size:12.5px;font-weight:800;cursor:pointer;">表示中NOを全選択</button>' +
        '<button type="button" data-v23-p139-sel-clear="1" style="padding:5px 10px;border-radius:7px;border:1.5px solid #64748b;background:#1e293b;color:#cbd5e1;font-size:12.5px;font-weight:800;cursor:pointer;">選択解除</button>' +
        '<button type="button" data-v23-print-selected="1" style="padding:7px 13px;border-radius:9px;border:2px solid #fde047;background:#1d4ed8;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;">🖨️ 指定NOを複数印刷（0枚）</button>' +
        '<button type="button" data-v23-pdf-selected="1" style="padding:7px 13px;border-radius:9px;border:2px solid #6ee7b7;background:#047857;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;">📄 指定NOをPDF保存（0枚）</button>' +
      '</div>';
    return (
      '<section class="v23-p131-multipage-report" data-v23-scope="' + scopeId + '" style="margin-top:8px;padding:12px 16px 16px;border-radius:14px;background:rgba(2,6,23,.86);border:2px solid #38bdf8;color:#f8fafc;">' +
        '<div class="v23-p139-sticky-deck" data-v23-p139-sticky="1" data-sl-p135-own="1">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1.5px solid rgba(148,163,184,.35);">' +
            '<div>' +
              '<div style="font-size:19px;font-weight:900;color:#fef08a;">📑 ページ別 評価結果レポート（NO' + firstSer + '〜NO' + lastSer + '・計 ' + bundle.evaluatedCount + ' ページ）</div>' +
              '<div data-v23-p165-rank-summary="1" style="font-size:14px;color:#e2e8f0;margin-top:2px;">今回の添付ファイルをすべて表示しています｜平均ランク ' + bundle.avgRank + '（最高 ' + bundle.maxRank + ' / 最低 ' + bundle.minRank + '）</div>' +
              bdHtml +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center;">' +
              '<button type="button" data-v23-print-current="1" style="padding:8px 12px;border-radius:9px;border:1.5px solid #bae6fd;background:#0369a1;color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;">🖨️ NO' + firstSer + 'だけ印刷（A4・1枚）</button>' +
              '<button type="button" data-v23-pdf-current="1" style="padding:8px 12px;border-radius:9px;border:1.5px solid #a7f3d0;background:#047857;color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;">📄 NO' + firstSer + 'だけPDF保存（1枚）</button>' +
              '<button type="button" data-v23-print-all="1" style="padding:8px 12px;border-radius:9px;border:1.5px solid #7dd3fc;background:#0284c7;color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;">🖨️ 全' + bundle.evaluatedCount + 'ページを1枚ずつ印刷（A4横）</button>' +
              '<button type="button" data-v23-pdf-all="1" style="padding:8px 12px;border-radius:9px;border:1.5px solid #6ee7b7;background:#059669;color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;">📄 全' + bundle.evaluatedCount + 'ページを1つのPDFで保存</button>' +
              '<button type="button" data-v23-p139-toggle-deck="1" style="padding:7px 11px;border-radius:9px;border:1.5px solid #facc15;background:#1e293b;color:#fef08a;font-weight:900;font-size:12.5px;cursor:pointer;">📌 固定枠をコンパクト化</button>' +
            '</div>' +
          '</div>' +
          '<div data-v23-pdf-progress="1" style="display:none;margin-top:8px;padding:7px 12px;border-radius:8px;background:rgba(14,116,144,.4);color:#e0f2fe;font-size:14px;font-weight:700;"></div>' +

          '<div class="v23-p139-deck-collapsible">' +
            multiPrintBarHtml +
            toolbarHtml +
            '<div data-v23-chip-bar="1" data-sl-p135-own="1" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;max-height:112px;overflow-y:auto;padding-right:4px;">' + navChips + '</div>' +
          '</div>' +
          focusBarHtml +
        '</div>' +
        '<div class="v23-p131-scroll-list" style="margin-top:10px;">' + cards + '</div>' +
      '</section>'
    );
  }

  var PRINT_LAYOUT_KEY_P166 = "sl_v23_print_layout_mode_p166";

  function isHomeStudyEditionP166() {
    try {
      if (SL.V14SimpleSummary && typeof SL.V14SimpleSummary.isHomeStudyStandaloneP166 === "function") {
        return SL.V14SimpleSummary.isHomeStudyStandaloneP166();
      }
      if (SL.V18HomeStudyStandalone || (SL.V18HomeStudyRestore && SL.V18HomeStudyRestore._hsGuarded)) return true;
    } catch (err) {
      void err;
    }
    return false;
  }

  function normalizePrintLayoutModeP166(mode) {
    var m = String(mode || "").trim().toLowerCase();
    if (m !== "family" && m !== "teacher" && m !== "standard") m = "family";
    if (m === "teacher" && isHomeStudyEditionP166()) return "family";
    return m;
  }

  function getPrintLayoutModeP166() {
    if (state.printLayoutMode) return normalizePrintLayoutModeP166(state.printLayoutMode);
    try {
      if (typeof localStorage !== "undefined") {
        var saved = localStorage.getItem(PRINT_LAYOUT_KEY_P166);
        if (saved) {
          state.printLayoutMode = normalizePrintLayoutModeP166(saved);
          return state.printLayoutMode;
        }
      }
    } catch (err) {
      void err;
    }
    state.printLayoutMode = "family";
    return state.printLayoutMode;
  }

  function setPrintLayoutModeP166(mode) {
    var next = normalizePrintLayoutModeP166(mode);
    state.printLayoutMode = next;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(PRINT_LAYOUT_KEY_P166, next);
    } catch (err) {
      void err;
    }
    return next;
  }

  function buildMultiPagePrintHtml(bundle, parentRes, opts) {
    var layoutModeP166 = normalizePrintLayoutModeP166((opts && opts.layoutMode) || getPrintLayoutModeP166());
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
        var oneHtml = bridge.buildPrintableEvalHtml(r, null, { layoutMode: layoutModeP166 });
        if (!extraStyle) {
          var sm = oneHtml.match(/<style>([\s\S]*?)<\/style>/);
          if (sm) extraStyle = sm[1];
        }
        var bStart = oneHtml.indexOf("<body>");
        var bEnd = oneHtml.indexOf("<" + "/body>");
        var inner = (bStart >= 0 && bEnd > bStart) ? oneHtml.slice(bStart + 6, bEnd) : oneHtml;
        inner = inner.replace("📓 家庭学習 評価結果シート", "📓 家庭学習 評価結果シート（" + ("NO" + (entry.serialNo || entry.pageNo) + "・") + entry.pageNo + "ページ目" + (entry.autoDetected ? ("・自動判別：" + esc(entry.subject)) : "") + "）");
        sheets.push('<section class="v23-print-sheet">' + inner + '</section>');
      } else {
        var items = getDomainItems(r);
        var cols = items.slice(0, 5).map(function (ev, idx) {
          return '<div class="p-card"><div class="p-card-hd"><span>' + esc(ev.area || (DOMAIN_META[idx] && DOMAIN_META[idx].full) || "") + '</span><span>' + (ev.score || 0) + '/1000</span></div><div class="p-crit">' + esc(ev.criterionBody || ev.text || "") + '</div><div class="p-next">▶ ' + esc(ev.nextStepBody || "") + '</div></div>';
        }).join("");
        var fbBandP166 = layoutModeP166 === "family"
          ? '<div class="p-p166-band is-family" data-p166-print-mode="family"><span>🏠 おうちの方への声かけヒント：具体的に工夫した点を認めてあげてください。</span><span>おうちの人サイン：＿＿＿＿＿＿</span></div>'
          : (layoutModeP166 === "teacher"
              ? '<div class="p-p166-band is-teacher" data-p166-print-mode="teacher"><span>🏫 教員・指導メモ：到達規準を踏まえ次時へ接続</span><span>確認印：＿＿＿＿</span></div>'
              : '');
        var evalBlock =
          '<div class="p-head"><div><div class="p-title">📓 家庭学習 評価結果シート（' + entry.pageNo + 'ページ目｜教科：' + esc(entry.subject || r.subject || "") + '）</div></div><div class="p-rank">ランク ' + (r.rank || 0) + '/100（' + esc(r.attainmentLevel || "L1") + '）</div></div>' +
          '<div class="p-grid">' + cols + '</div>' +
          fbBandP166;
        if (entry.dataUrl) {
          sheets.push(
            '<section class="v23-print-sheet"><div class="p-onepage-split">' +
              '<div class="p-shot-pane"><div class="p-shot-cap">📎 提出資料 P' + entry.pageNo + '（' + esc(entry.fileName) + '）</div>' + (sanitizeImgSrcP149(entry.dataUrl) ? ('<img src="' + esc(sanitizeImgSrcP149(entry.dataUrl)) + '" alt="P' + entry.pageNo + '">') : '<div style="padding:16px;color:#64748b;font-size:12px;">（画像添付なし）</div>') + '</div>' +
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
      iframe.setAttribute("sandbox", "allow-same-origin allow-modals"); // Phase 154
      iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
      document.body.appendChild(iframe);
      var idoc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
      if (idoc && iframe.contentWindow && typeof iframe.contentWindow.print === "function") {
        v23PopulatePrintDocument(idoc, printHtml); // Phase 154 / Phase 187 DOM builder
        try { iframe.contentWindow.focus(); } catch (_) { void _; }
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          if (typeof onAfterPrint === "function") { try { onAfterPrint(); } catch (_) { void _; } }
        }
        try { iframe.contentWindow.onafterprint = finish; } catch (_) { void _; }
        setTimeout(function () {
          try { iframe.contentWindow.print(); } catch (_) { void _; }
          setTimeout(finish, 1200);
          setTimeout(function () {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 60000);
        }, 80);
        return true;
      }
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    } catch (_) { void _; }
    try {
      var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
      if (_v24 && typeof _v24.openSafePrintWindow === "function") {
        var w = _v24.openSafePrintWindow(printHtml, {
          features: "width=1180,height=800",
          focus: true,
          autoPrint: true
        }); // Phase 156
        if (w) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function printMultiPageSheets(bundle, parentRes, opts) {
    var b = bundle || state.lastBundle;
    if (!b || !Array.isArray(b.pages) || !b.pages.length) return false;
    var o = opts || {};
    var html = buildMultiPagePrintHtml(b, parentRes, o);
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
    } catch (_) { void _; }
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
    ctx.fillText("📓 家庭学習 評価結果シート（NO" + (entry.serialNo || entry.pageNo) + "・" + entry.pageNo + "ページ目｜" + (entry.autoDetected ? "自動判別：" : "教科：") + (entry.subject || r.subject || "") + "）", 26, 36);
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
    var p211An = p211GetAnnotation(entry.serialNo || entry.pageNo);
    var p211Tag = [p211An.favorite ? "⭐お気に入り" : "", p211An.needsReview ? "🔍要確認" : "", p211An.memo ? ("📝メモ：" + p211An.memo) : ""].filter(Boolean).join(" ／ ");
    var ovTxt = "資料：" + String(entry.fileName || "") + (m.bodySummary ? (" ／ 内容：" + m.bodySummary) : "") + (p211Tag ? (" ｜ " + p211Tag) : "");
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

  function resolvePdfFooterBandTextP166(entry, bundle, layoutMode) {
    var m = normalizePrintLayoutModeP166(layoutMode || getPrintLayoutModeP166());
    if (m === "standard") return null;
    var r = (entry && entry.evalResult) || {};
    var gNum = Number(r.gradeNum) || 5;
    var subj = (entry && entry.subject) || r.subject || "";
    var guide = (SL.V14SimpleSummary && typeof SL.V14SimpleSummary.buildGradeSubjectGuidesP166 === "function")
      ? SL.V14SimpleSummary.buildGradeSubjectGuidesP166(gNum, subj, { audience: m, rank: Number(r.rank) || 0 })
      : null;
    if (m === "teacher") {
      return {
        mode: "teacher",
        bg: "#eff6ff",
        stroke: "#3b82f6",
        color: "#1e3a8a",
        label: "🏫 教員確認・指導メモ：" + ((guide && guide.teacherNote) || "到達規準を踏まえ次時へ接続"),
        sign: "確認印：［   ］"
      };
    }
    return {
      mode: "family",
      bg: "#fffbeb",
      stroke: "#f59e0b",
      color: "#78350f",
      label: "🏠 保護者声かけ：" + ((guide && guide.guardianHint) || "「最後まで工夫できたね」と具体的に認めてあげてください。"),
      sign: "おうちの人サイン：［    ］"
    };
  }

  function renderCombinedSingleA4Page(entry, bundle, opts) {
    var W = 1403, H = 992, PW = 842, PH = 595;
    var layoutModeP166 = normalizePrintLayoutModeP166((opts && opts.layoutMode) || getPrintLayoutModeP166());
    if (typeof document === "undefined") {
      return Promise.resolve({ jpegBytes: new Uint8Array([255, 216, 255, 217]), width: W, height: H, pageW: PW, pageH: PH, layoutMode: layoutModeP166 });
    }
    if (!entry.dataUrl) {
      return Promise.resolve(renderSinglePageReportA4(entry, bundle, { layoutMode: layoutModeP166 }));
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
      ctx.fillText("📓 家庭学習 評価結果シート（NO" + (entry.serialNo || entry.pageNo) + "・P" + entry.pageNo + "｜" + (entry.autoDetected ? "自動判別：" : "教科：") + (entry.subject || r.subject || "") + "）", rx + 12, 39);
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

      // 下段2列アドバイス＋Phase 166 保護者／教員フッター帯
      var bandInfo = resolvePdfFooterBandTextP166(entry, bundle, layoutModeP166);
      var bandH = bandInfo ? 34 : 0;
      var fy = 828, fh = H - fy - 12 - (bandH ? (bandH + 6) : 0), fw = Math.floor((rw - 10) / 2);
      ctx.fillStyle = "#fefce8"; ctx.fillRect(rx, fy, fw, fh);
      ctx.strokeStyle = "#eab308"; ctx.strokeRect(rx, fy, fw, fh);
      ctx.fillStyle = "#713f12"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("🔧 もっとこうすればよい・1行ヒント", rx + 10, fy + 22);
      ctx.font = "13px sans-serif";
      var a1 = wrapLines(ctx, r.scaffoldTemplate || r.improveAdvice || "", fw - 18, bandH ? 4 : 5);
      for (var i1 = 0; i1 < a1.length; i1++) ctx.fillText(a1[i1], rx + 10, fy + 44 + i1 * 18);

      ctx.fillStyle = "#f0fdf4"; ctx.fillRect(rx + fw + 10, fy, fw, fh);
      ctx.strokeStyle = "#22c55e"; ctx.strokeRect(rx + fw + 10, fy, fw, fh);
      ctx.fillStyle = "#14532d"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("🚀 次のチャレンジ・問いの種", rx + fw + 20, fy + 22);
      ctx.font = "13px sans-serif";
      var a2 = wrapLines(ctx, r.nextQuestionSeed || r.questionSeed || r.challengeAdvice || "", fw - 18, bandH ? 4 : 5);
      for (var i2 = 0; i2 < a2.length; i2++) ctx.fillText(a2[i2], rx + fw + 20, fy + 44 + i2 * 18);

      if (bandInfo) {
        var by = fy + fh + 6;
        ctx.fillStyle = bandInfo.bg; ctx.fillRect(rx, by, rw, bandH);
        ctx.strokeStyle = bandInfo.stroke; ctx.lineWidth = 1.2; ctx.strokeRect(rx, by, rw, bandH);
        ctx.fillStyle = bandInfo.color; ctx.font = "bold 12px sans-serif";
        ctx.fillText(String(bandInfo.label || "").slice(0, 52), rx + 10, by + 22);
        ctx.fillText(bandInfo.sign, rx + rw - 172, by + 22);
      }

      var bytes = canvasToJpegBytes(cvs, 0.78);
      cvs.width = 0; cvs.height = 0;
      return { jpegBytes: bytes, width: W, height: H, pageW: PW, pageH: PH, layoutMode: layoutModeP166 };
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
          try { if (typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(e._blobUrl); } catch (_) { void _; }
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
        wrap.textContent = "🔒 プライバシー保護のため、添付ファイルデータを自動削除しました（" + String(reason || "保護") + "）";
      });
      if (onlyPno === null) {
        try {
          var fi = document.getElementById("v14-n-file");
          if (fi && fi.value) fi.value = "";
        } catch (_) { void _; }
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
      try { a.remove(); URL.revokeObjectURL(u); } catch (_) { void _; }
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
      return renderCombinedSingleA4Page(entry, bundle, { layoutMode: o.layoutMode || getPrintLayoutModeP166() }).then(function (pg) {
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

  function renderBreakdownDomP165(bdEl, breakdown) {
    if (!bdEl || !Array.isArray(breakdown)) return;
    var doc = bdEl.ownerDocument || document;
    while (bdEl.firstChild) bdEl.removeChild(bdEl.firstChild);
    var headSpan = doc.createElement("span");
    var strong = doc.createElement("strong");
    strong.textContent = "教科内訳：";
    headSpan.appendChild(strong);
    bdEl.appendChild(headSpan);
    for (var i = 0; i < breakdown.length; i++) {
      var b = breakdown[i];
      var badge = doc.createElement("span");
      badge.className = "v23-p132-subj-badge";
      badge.textContent = String(b.subject || "") + "：" + String(b.count || 0) + "P";
      bdEl.appendChild(badge);
    }
  }

  function recomputeBundleStatsP165(bundle) {
    if (!bundle || !Array.isArray(bundle.pages)) return;
    bundle.subjectBreakdown = computeBreakdown(bundle.pages);
    var ranksNow = bundle.pages.map(function (p) { return Number(p && p.evalResult && p.evalResult.rank) || 0; });
    if (ranksNow.length) {
      bundle.avgRank = Math.round(ranksNow.reduce(function (a, b) { return a + b; }, 0) / ranksNow.length);
      bundle.maxRank = Math.max.apply(null, ranksNow);
      bundle.minRank = Math.min.apply(null, ranksNow);
    }
  }

  function syncRankSummaryDomP165(sec, bundle) {
    if (!sec || !bundle) return;
    var sumEl = sec.querySelector("[data-v23-p165-rank-summary='1']");
    if (sumEl) {
      sumEl.textContent = "今回の添付ファイルをすべて表示しています｜平均ランク " + bundle.avgRank + "（最高 " + bundle.maxRank + " / 最低 " + bundle.minRank + "）";
    }
    var bdEl = sec.querySelector("[data-v23-breakdown='1']");
    if (bdEl && Array.isArray(bundle.subjectBreakdown)) {
      renderBreakdownDomP165(bdEl, bundle.subjectBreakdown);
    }
  }

  function applySubjectToEntryP165(ent, newSubj, bundle) {
    var iq = SL.V14StudyInquiry100;
    if (!ent || !newSubj || !iq || typeof iq.evaluateStudyNote !== "function") return false;
    ent.subject = newSubj;
    ent.autoDetected = false;
    ent.needsSubjectConfirm = false;
    state.inMultiEval = true;
    try {
      var newRes = iq.evaluateStudyNote({
        submitMode: "attach",
        subject: newSubj,
        grade: (ent.evalResult && ent.evalResult.gradeLabel) || (bundle && bundle.meta && bundle.meta.grade) || "小5",
        attachedText: [ent.extractedText || "", ent.ocrText || ""].filter(Boolean).join("\n"),
        attachmentKind: ent.kind || "pdf",
        imageMetrics: ent.imageMetrics || (ent.evalResult && ent.evalResult._metrics) || null
      });
      newRes.subject = newSubj;
      ent.evalResult = newRes;
      ensureEntryMeta(ent, bundle, bundle && bundle.parentResult);
    } finally {
      state.inMultiEval = false;
    }
    if (ent._archiveId) {
      updateArchiveSubject(ent._archiveId, newSubj, ent.evalResult.rank, ent.evalResult.attainmentLevel);
    }
    try {
      var v19 = getV19();
      if (v19 && v19.state && Array.isArray(v19.state.activeEvalResults) && bundle && Array.isArray(bundle.pages)) {
        var rIdx = bundle.pages.indexOf(ent);
        if (rIdx >= 0) v19.state.activeEvalResults[rIdx] = ent.evalResult;
      }
    } catch (err) {
      void err;
    }
    return true;
  }

  function syncNoCatalogEntriesP165(entries) {
    if (!Array.isArray(entries) || !entries.length) return;
    try {
      var cat = readNoCatalogP148();
      var changed = false;
      for (var i = 0; i < entries.length; i++) {
        var ent = entries[i];
        var sn = Number(ent && (ent.serialNo || ent.pageNo));
        if (!sn) continue;
        var prev = cat[sn] || {};
        cat[sn] = Object.assign({}, prev, {
          subject: ent.subject || prev.subject || "",
          rank: Number(ent.evalResult && ent.evalResult.rank) || prev.rank || 0
        });
        changed = true;
      }
      if (changed) writeNoCatalogP148(cat);
      try {
        var led211 = p207ReadJsonArr(P207_LEDGER_KEY);
        var ledChanged = false;
        for (var ei = 0; ei < entries.length; ei++) {
          var ue = entries[ei];
          var usn = Number(ue && (ue.serialNo || ue.pageNo));
          if (!usn) continue;
          for (var li = led211.length - 1; li >= 0; li--) {
            if (led211[li] && Number(led211[li].serialNo) === usn) {
              led211[li].subject = String(ue.subject || led211[li].subject || "");
              if (ue.evalResult && ue.evalResult.rank != null) led211[li].rank = Number(ue.evalResult.rank) || 0;
              if (ue.evalResult && ue.evalResult.attainmentLevel) led211[li].level = String(ue.evalResult.attainmentLevel);
              ledChanged = true;
              break;
            }
          }
        }
        if (ledChanged) p207WriteJsonArr(P207_LEDGER_KEY, led211, P207_MAX_LEDGER);
      } catch (err2) { void err2; }
    } catch (err) {
      void err;
    }
  }

  function replacePageCardDomP167(card, entry, scopeId, bundle) {
    if (!card || !card.parentNode) return null;
    var _wasHidden = card.getAttribute("data-v23-p137-hidden");
    var _wasFocused = card.getAttribute("data-v23-p137-focused");
    var tmp = ((card && card.ownerDocument) || document).createElement("div");
    v23SetSafeHtml(tmp, buildPageCardHtml(entry, scopeId, bundle), (card && card.ownerDocument) || document);
    var nextCard = tmp.firstElementChild;
    if (!nextCard) return null;
    if (_wasHidden) nextCard.setAttribute("data-v23-p137-hidden", _wasHidden);
    if (_wasFocused) nextCard.setAttribute("data-v23-p137-focused", _wasFocused);
    card.parentNode.replaceChild(nextCard, card);
    bindCardButtons(nextCard, bundle);
    return nextCard;
  }

  function bulkApplySubjectP165(bundleArg, targetPageNos, newSubj, secOpt) {
    var b = bundleArg || state.lastBundle;
    var avail = getAvailableSubjects();
    if (!b || !Array.isArray(b.pages) || !newSubj || avail.indexOf(newSubj) < 0) {
      return { ok: false, updatedCount: 0, pageNos: [] };
    }
    var pageSet = {};
    if (Array.isArray(targetPageNos)) {
      for (var i = 0; i < targetPageNos.length; i++) {
        var n = Number(targetPageNos[i]);
        if (isFinite(n) && n > 0) pageSet[n] = true;
      }
    }
    var updatedEntries = [];
    for (var pi = 0; pi < b.pages.length; pi++) {
      var ent = b.pages[pi];
      if (!ent || !pageSet[Number(ent.pageNo)]) continue;
      if (applySubjectToEntryP165(ent, newSubj, b)) {
        updatedEntries.push(ent);
      }
    }
    if (!updatedEntries.length) {
      return { ok: false, updatedCount: 0, pageNos: [] };
    }
    recomputeBundleStatsP165(b);
    syncNoCatalogEntriesP165(updatedEntries);

    if (secOpt) {
      var scopeId = secOpt.getAttribute("data-v23-scope") || "v23-pop";
      for (var ui = 0; ui < updatedEntries.length; ui++) {
        var uEnt = updatedEntries[ui];
        var pno = Number(uEnt.pageNo);
        var card = secOpt.querySelector("[data-v23-page-card='" + pno + "']");
        if (!card && secOpt.ownerDocument) {
          card = secOpt.ownerDocument.querySelector("[data-v23-p204-stage='1'] [data-v23-page-card='" + pno + "']");
        }
        var nextCard = replacePageCardDomP167(card, uEnt, scopeId, b);
        if (nextCard) {
          nextCard.removeAttribute("data-sl-p135-sig");
          var badge = nextCard.querySelector(".v23-p132-subj-badge");
          if (badge) badge.textContent = "✅ " + newSubj + " で再評価済み";
          var noteEl = nextCard.querySelector(".v14-p132n-subj-note");
          if (noteEl) {
            noteEl.textContent = "✅ " + newSubj + " で一括再評価済み（変更すると自動で再評価します）";
            noteEl.style.color = "#86efac";
          }
          if (typeof secOpt._p204SyncMountedCard === "function") {
            secOpt._p204SyncMountedCard(uEnt, nextCard);
          }
        }
        var chip = secOpt.querySelector("[data-v23-jump-pno='" + pno + "']");
        var _serChip = Number(uEnt.serialNo) || pno || 1;
        if (chip) {
          chip.textContent = "NO" + _serChip + "・P" + pno + "・" + newSubj.replace(/・.*/, "") + "（R" + ((uEnt.evalResult && uEnt.evalResult.rank) || 0) + "）";
        }
      }
      syncRankSummaryDomP165(secOpt, b);
      if (typeof secOpt._p165RefreshSubjectUx === "function") {
        secOpt._p165RefreshSubjectUx();
      }
    }
    if (typeof window !== "undefined" && typeof window.__slPhase135RunAll === "function") {
      try { window.__slPhase135RunAll(); } catch (err) { void err; }
      setTimeout(window.__slPhase135RunAll, 40);
    }
    return {
      ok: true,
      updatedCount: updatedEntries.length,
      pageNos: updatedEntries.map(function (e) { return Number(e.pageNo); }),
      avgRank: b.avgRank,
      subjectBreakdown: b.subjectBreakdown
    };
  }

  function bindCardButtons(rootEl, bundle) {
    function findEntryForCardBtn(pno, sNo) {
      var hit = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
      if (!hit && sNo && bundle._pastCacheByNo && bundle._pastCacheByNo[sNo]) hit = bundle._pastCacheByNo[sNo];
      return hit || null;
    }
    rootEl.querySelectorAll("[data-v23-print-one]").forEach(function (b) {
      if (b._v23Bound) return; b._v23Bound = true;
      b.onclick = function () {
        var pno = Number(b.getAttribute("data-v23-print-one"));
        var sNo = Number(b.getAttribute("data-v23-print-no")) || 0;
        var ent = findEntryForCardBtn(pno, sNo);
        if (!ent) return;
        printMultiPageSheets(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), bundle.parentResult, { onlyPageNo: ent.pageNo });
      };
    });
    rootEl.querySelectorAll("[data-v23-pdf-one]").forEach(function (b) {
      if (b._v23Bound) return; b._v23Bound = true;
      b.onclick = function () {
        var pno = Number(b.getAttribute("data-v23-pdf-one"));
        var sNo = Number(b.getAttribute("data-v23-pdf-no")) || 0;
        var ent = findEntryForCardBtn(pno, sNo);
        if (!ent) return;
        downloadCombinedMultiPagePdf(Object.assign({}, bundle, { pages: [ent], evaluatedCount: 1 }), { onlyPageNo: ent.pageNo });
      };
    });
    function handlePageSubjectChange(sel, pno) {
      var newSubj = sel.value;
      if (!newSubj) return;
      var ent = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
      if (!applySubjectToEntryP165(ent, newSubj, bundle)) return;
      recomputeBundleStatsP165(bundle);
      syncNoCatalogEntriesP165([ent]);
      var card = sel.closest("[data-v23-page-card]");
      var sec = sel.closest(".v23-p131-multipage-report") || (sel.ownerDocument && sel.ownerDocument.querySelector(".v23-p131-multipage-report"));
      var scopeId = sec ? (sec.getAttribute("data-v23-scope") || "v23-pop") : "v23-pop";
      try { if (typeof sel.blur === "function") sel.blur(); } catch (err) { void err; }
      var replacedCard = replacePageCardDomP167(card, ent, scopeId, bundle);
      var newCard = replacedCard || (sec ? sec.querySelector("[data-v23-page-card='" + pno + "']") : null);
      if (newCard) {
        newCard.removeAttribute("data-sl-p135-sig");
        var badge = newCard.querySelector(".v23-p132-subj-badge");
        if (badge) badge.textContent = "✅ " + newSubj + " で再評価済み";
        var noteEl = newCard.querySelector(".v14-p132n-subj-note");
        if (noteEl) {
          noteEl.textContent = "✅ " + newSubj + " で再評価済み（変更すると自動で再評価します）";
          noteEl.style.color = "#86efac";
        }
      }
      if (sec) {
        var chip = sec.querySelector("[data-v23-jump-pno='" + pno + "']");
        var _serChip = Number(ent.serialNo) || Number(pno) || 1;
        if (chip) chip.textContent = "NO" + _serChip + "・P" + pno + "・" + newSubj.replace(/・.*/, "") + "（R" + (ent.evalResult.rank || 0) + "）";
        syncRankSummaryDomP165(sec, bundle);
        if (typeof sec._p204SyncMountedCard === "function") {
          sec._p204SyncMountedCard(ent, newCard);
        }
        if (typeof sec._p165RefreshSubjectUx === "function") {
          sec._p165RefreshSubjectUx();
        }
      }
      if (typeof window !== "undefined" && typeof window.__slPhase135RunAll === "function") {
        try { window.__slPhase135RunAll(); } catch (err) { void err; }
        setTimeout(window.__slPhase135RunAll, 40);
      }
    }

    rootEl.querySelectorAll("[data-v23-page-subj]").forEach(function (sel) {
      if (sel._v23Bound) return; sel._v23Bound = true;
      sel.onchange = function () {
        handlePageSubjectChange(sel, Number(sel.getAttribute("data-v23-page-subj")));
      };
    });
    rootEl.querySelectorAll(".v14-p132n-main-subj-select").forEach(function (sel) {
      if (sel._v23Bound) return;
      var card = sel.closest("[data-v23-page-card]");
      if (!card) return;
      sel._v23Bound = true;
      sel.onchange = function () {
        handlePageSubjectChange(sel, Number(card.getAttribute("data-v23-page-card")));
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
    if (typeof bindPreviewAndOcrToolsP167 === "function") {
      bindPreviewAndOcrToolsP167(rootEl, bundle);
    }
  }

  // Phase 140 / Phase 167: 手書きノート画像の前処理（回転・薄い鉛筆強調）＋OCR（進捗表示・再試行・オフラインCSP保護）
  var _p140TessLoadPromise = null;
  var _p140TessWorkerPromise = null;

  function isOfflineCspModeP167() {
    try {
      if (typeof document !== "undefined" && document.querySelector) {
        var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        var tag = meta ? String(meta.getAttribute("data-sl-csp") || "") : "";
        if (tag && tag.indexOf("offline") >= 0) return true;
        var content = meta ? String(meta.getAttribute("content") || "") : "";
        if (content.indexOf("connect-src 'none'") >= 0) return true;
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
    } catch (err) {
      void err;
    }
    return false;
  }

  function loadTesseractScriptOnce() {
    if (typeof window === "undefined" || typeof document === "undefined") return Promise.resolve(null);
    if (window.Tesseract && typeof window.Tesseract.createWorker === "function") return Promise.resolve(window.Tesseract);
    if (isOfflineCspModeP167()) return Promise.resolve(null);
    if (_p140TessLoadPromise) return _p140TessLoadPromise;
    _p140TessLoadPromise = new Promise(function (resolve) {
      var done = false;
      var finish = function (val) { if (!done) { done = true; resolve(val); } };
      var tid = setTimeout(function () { _p140TessLoadPromise = null; finish(null); }, 12000);
      try {
        var sc = document.createElement("script");
        sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
        sc.integrity = "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F";
        sc.crossOrigin = "anonymous";
        sc.referrerPolicy = "no-referrer";
        sc.async = true;
        sc.onload = function () {
          clearTimeout(tid);
          var okT = (window.Tesseract && typeof window.Tesseract.createWorker === "function") ? window.Tesseract : null;
          if (!okT) _p140TessLoadPromise = null;
          finish(okT);
        };
        sc.onerror = function () { clearTimeout(tid); _p140TessLoadPromise = null; finish(null); };
        (document.head || document.documentElement).appendChild(sc);
      } catch (err) {
        void err;
        clearTimeout(tid);
        _p140TessLoadPromise = null;
        finish(null);
      }
    });
    return _p140TessLoadPromise;
  }

  function getTesseractWorker() {
    if (_p140TessWorkerPromise) return _p140TessWorkerPromise;
    _p140TessWorkerPromise = loadTesseractScriptOnce().then(function (T) {
      if (!T) { _p140TessWorkerPromise = null; return null; }
      return T.createWorker("jpn+eng").catch(function () {
        return T.createWorker("eng").catch(function () { return null; });
      });
    }).catch(function () { _p140TessWorkerPromise = null; return null; });
    return _p140TessWorkerPromise;
  }

  function normalizeRotateDegP167(deg) {
    var d = Math.round(Number(deg) || 0) % 360;
    if (d < 0) d += 360;
    if (d === 90 || d === 180 || d === 270) return d;
    return 0;
  }

  function computePreviewTransformP167(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var rot = normalizeRotateDegP167(o.rotateDeg);
    var enhance = !!o.enhance;
    var zoom = Number(o.zoom) || 1;
    if (!isFinite(zoom) || zoom < 1) zoom = 1;
    if (zoom > 2.5) zoom = 2.5;
    var tfParts = [];
    if (rot) tfParts.push("rotate(" + rot + "deg)");
    if (zoom !== 1) tfParts.push("scale(" + zoom + ")");
    return {
      rotateDeg: rot,
      enhance: enhance,
      zoom: zoom,
      transform: tfParts.join(" "),
      filter: enhance ? "contrast(1.38) brightness(1.08) saturate(0.9)" : ""
    };
  }

  function preprocessNotebookCanvas(dataUrl, opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var mode = o.mode === "strong" ? "strong" : "normal";
    var rot = normalizeRotateDegP167(o.rotateDeg);
    return new Promise(function (resolve) {
      if (typeof document === "undefined" || typeof Image === "undefined" || !dataUrl) { resolve(null); return; }
      var im = new Image();
      im.onload = function () {
        try {
          var w = im.naturalWidth || im.width || 0;
          var h = im.naturalHeight || im.height || 0;
          if (!w || !h) { resolve(null); return; }
          var scale = 1;
          var targetMin = mode === "strong" ? 1200 : 960;
          if (w < targetMin) scale = Math.min(2.2, targetMin / w);
          else if (w > 1600) scale = 1600 / w;
          var sw = Math.max(1, Math.round(w * scale));
          var sh = Math.max(1, Math.round(h * scale));
          var swap = (rot === 90 || rot === 270);
          var cw = swap ? sh : sw;
          var ch = swap ? sw : sh;
          var cv = document.createElement("canvas");
          cv.width = cw; cv.height = ch;
          var ctx = cv.getContext("2d");
          if (!ctx) { resolve(null); return; }
          ctx.save();
          if (rot === 90) { ctx.translate(cw, 0); ctx.rotate(Math.PI / 2); }
          else if (rot === 180) { ctx.translate(cw, ch); ctx.rotate(Math.PI); }
          else if (rot === 270) { ctx.translate(0, ch); ctx.rotate((3 * Math.PI) / 2); }
          ctx.drawImage(im, 0, 0, sw, sh);
          ctx.restore();
          var imgData = ctx.getImageData(0, 0, cw, ch);
          var d = imgData.data;
          var hist = new Uint32Array(256);
          var totalPx = 0;
          for (var i = 0; i < d.length; i += 16) {
            var lum = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
            hist[lum]++; totalPx++;
          }
          var lo = 0, hi = 255, acc = 0;
          var loCut = totalPx * (mode === "strong" ? 0.02 : 0.04);
          var hiCut = totalPx * (mode === "strong" ? 0.90 : 0.94);
          for (var b = 0; b < 256; b++) { acc += hist[b]; if (acc >= loCut) { lo = b; break; } }
          acc = 0;
          for (var b2 = 0; b2 < 256; b2++) { acc += hist[b2]; if (acc >= hiCut) { hi = b2; break; } }
          var span = Math.max(20, hi - lo);
          var whiteCut = mode === "strong" ? 190 : 205;
          var darkCut = mode === "strong" ? 165 : 135;
          var darkMul = mode === "strong" ? 0.52 : 0.72;
          for (var j = 0; j < d.length; j += 4) {
            var g = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
            var n = Math.max(0, Math.min(255, Math.round(((g - lo) * 255) / span)));
            if (n > whiteCut) n = 255;
            else if (n < darkCut) n = Math.max(0, Math.round(n * darkMul));
            d[j] = n; d[j + 1] = n; d[j + 2] = n; d[j + 3] = 255;
          }
          ctx.putImageData(imgData, 0, 0);
          resolve(cv);
        } catch (err) { void err; resolve(null); }
      };
      im.onerror = function () { resolve(null); };
      im.src = dataUrl;
    });
  }

  function runSingleOcrPassP167(dataUrl, passOpts) {
    var mode = passOpts.mode === "strong" ? "strong" : "normal";
    var rot = normalizeRotateDegP167(passOpts.rotateDeg);
    var emit = typeof passOpts.onProgress === "function" ? passOpts.onProgress : function () {};
    var prepFn = typeof passOpts.preprocess === "function" ? passOpts.preprocess : preprocessNotebookCanvas;
    emit({ stage: "preprocess", pct: passOpts.basePct || 20, label: mode === "strong" ? "薄い鉛筆を強調して前処理中..." : "ノート画像を前処理中..." });
    return Promise.resolve(prepFn(dataUrl, { mode: mode, rotateDeg: rot })).then(function (cv) {
      if (!cv) return { ok: false, text: "", engine: "none", reason: "preprocess_failed", mode: mode, rotateDeg: rot };
      if (typeof passOpts.recognizer === "function") {
        emit({ stage: "recognize", pct: Math.min(92, (passOpts.basePct || 20) + 45), label: mode === "strong" ? "高コントラストで再認識中..." : "手書き文字を認識中..." });
        return Promise.resolve(passOpts.recognizer(cv, { mode: mode, rotateDeg: rot })).then(function (txt) {
          var clean = cleanTextSafe(txt || "");
          return { ok: !!clean, text: clean, engine: "custom", reason: clean ? "" : "empty_text", mode: mode, rotateDeg: rot };
        }).catch(function () {
          return { ok: false, text: "", engine: "custom", reason: "recognize_error", mode: mode, rotateDeg: rot };
        });
      }
      var tryNative = Promise.resolve("");
      if (typeof TextDetector === "function") {
        emit({ stage: "native", pct: Math.min(85, (passOpts.basePct || 20) + 25), label: "端末内蔵の文字認識を実行中..." });
        tryNative = new Promise(function (resN) {
          try {
            var td = new TextDetector();
            td.detect(cv).then(function (blocks) {
              var t = (blocks || []).map(function (b) { return b && b.rawValue ? b.rawValue : ""; }).join("\n").trim();
              resN(t);
            }).catch(function () { resN(""); });
          } catch (err) { void err; resN(""); }
        });
      }
      return tryNative.then(function (nativeTxt) {
        var cleanNative = cleanTextSafe(nativeTxt || "");
        if (cleanNative && cleanNative.length >= 6) {
          return { ok: true, text: cleanNative, engine: "native_text_detector", reason: "", mode: mode, rotateDeg: rot };
        }
        if (isOfflineCspModeP167()) {
          return {
            ok: !!cleanNative,
            text: cleanNative,
            engine: cleanNative ? "native_text_detector" : "offline",
            reason: cleanNative ? "" : "offline_no_external_ocr",
            mode: mode,
            rotateDeg: rot
          };
        }
        emit({ stage: "tesseract_load", pct: Math.min(90, (passOpts.basePct || 20) + 35), label: "OCRエンジンを準備中..." });
        return getTesseractWorker().then(function (worker) {
          if (!worker || typeof worker.recognize !== "function") {
            return { ok: !!cleanNative, text: cleanNative, engine: cleanNative ? "native_text_detector" : "none", reason: cleanNative ? "" : "ocr_engine_unavailable", mode: mode, rotateDeg: rot };
          }
          emit({ stage: "tesseract_recognize", pct: Math.min(95, (passOpts.basePct || 20) + 55), label: mode === "strong" ? "薄い文字を強調して再認識中..." : "手書き文字を認識中..." });
          return new Promise(function (resT) {
            var done = false;
            var tid = setTimeout(function () {
              if (!done) {
                done = true;
                resT({ ok: !!cleanNative, text: cleanNative, engine: cleanNative ? "native_text_detector" : "tesseract", reason: cleanNative ? "" : "timeout", mode: mode, rotateDeg: rot });
              }
            }, Number(passOpts.timeoutMs) || 15000);
            worker.recognize(cv).then(function (out) {
              clearTimeout(tid);
              if (!done) {
                done = true;
                var rawT = (out && out.data && out.data.text) ? String(out.data.text).trim() : "";
                var cleanT = cleanTextSafe(rawT);
                var best = cleanT || cleanNative || "";
                resT({ ok: !!best, text: best, engine: cleanT ? "tesseract" : (cleanNative ? "native_text_detector" : "tesseract"), reason: best ? "" : "empty_text", mode: mode, rotateDeg: rot });
              }
            }).catch(function () {
              clearTimeout(tid);
              if (!done) {
                done = true;
                resT({ ok: !!cleanNative, text: cleanNative, engine: cleanNative ? "native_text_detector" : "tesseract", reason: cleanNative ? "" : "recognize_error", mode: mode, rotateDeg: rot });
              }
            });
          });
        });
      });
    }).catch(function () {
      return { ok: false, text: "", engine: "none", reason: "unexpected_error", mode: mode, rotateDeg: rot };
    });
  }

  function runHandwrittenOcrWithProgressP167(dataUrl, opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var t0 = Date.now();
    var mode = o.mode === "strong" ? "strong" : "normal";
    var rot = normalizeRotateDegP167(o.rotateDeg);
    var autoRetry = o.autoRetry !== false && mode === "normal";
    var emit = typeof o.onProgress === "function" ? o.onProgress : function () {};
    if (!dataUrl || (typeof document === "undefined" && typeof o.preprocess !== "function")) {
      emit({ stage: "done", pct: 100, label: "対象画像がありません" });
      return Promise.resolve({ ok: false, text: "", engine: "none", reason: "no_image", mode: mode, rotateDeg: rot, attempts: 0, durationMs: 0 });
    }
    emit({ stage: "start", pct: 10, label: "文字認識を開始します..." });
    return runSingleOcrPassP167(dataUrl, Object.assign({}, o, { mode: mode, rotateDeg: rot, basePct: 18, onProgress: emit })).then(function (first) {
      var shouldRetry = autoRetry && (!first.text || first.text.length < 4) && first.reason !== "offline_no_external_ocr" && first.reason !== "ocr_engine_unavailable" && first.reason !== "preprocess_failed";
      if (!shouldRetry) {
        emit({ stage: "done", pct: 100, label: first.ok ? ("✅ " + first.text.length + "文字を認識しました") : "認識完了（文字未検出）" });
        return Object.assign({}, first, { attempts: 1, durationMs: Date.now() - t0 });
      }
      emit({ stage: "retry", pct: 58, label: "文字が薄いため高コントラストで自動再試行中..." });
      return runSingleOcrPassP167(dataUrl, Object.assign({}, o, { mode: "strong", rotateDeg: rot, basePct: 62, onProgress: emit })).then(function (second) {
        var best = (second.text && second.text.length >= (first.text || "").length) ? second : first;
        emit({ stage: "done", pct: 100, label: best.ok ? ("✅ 再試行で " + best.text.length + "文字を認識しました") : "文字を検出できませんでした" });
        return Object.assign({}, best, { attempts: 2, durationMs: Date.now() - t0 });
      });
    });
  }

  function runHandwrittenOcrOnDataUrl(dataUrl, opts) {
    return runHandwrittenOcrWithProgressP167(dataUrl, Object.assign({ autoRetry: false }, opts || {})).then(function (r) {
      return (r && r.text) ? r.text : "";
    });
  }

  function applyOcrTextToEntryP167(bundleArg, pageNo, rawOcrText, secOpt) {
    var b = bundleArg || state.lastBundle;
    if (!b || !Array.isArray(b.pages)) return { ok: false, reason: "no_bundle" };
    var pno = Number(pageNo);
    var ent = b.pages.filter(function (e) { return e && Number(e.pageNo) === pno; })[0];
    var iq = SL.V14StudyInquiry100;
    if (!ent || !iq || typeof iq.evaluateStudyNote !== "function") return { ok: false, reason: "no_entry" };
    var cleaned = cleanTextSafe(rawOcrText || "");
    if (!cleaned) return { ok: false, reason: "empty_text" };
    var prevSubj = ent.subject || "";
    var prevNeedConfirm = !!ent.needsSubjectConfirm;
    ent.ocrText = cleaned;
    state.inMultiEval = true;
    try {
      var newRes = iq.evaluateStudyNote({
        submitMode: "attach",
        subject: prevSubj,
        grade: (ent.evalResult && ent.evalResult.gradeLabel) || (b.meta && b.meta.grade) || "小5",
        attachedText: [ent.extractedText || "", ent.ocrText || ""].filter(Boolean).join("\n"),
        attachmentKind: ent.kind || "pdf",
        imageMetrics: ent.imageMetrics || (ent.evalResult && ent.evalResult._metrics) || null
      });
      // Phase 141遵守: OCR反映時にユーザーの未選択教科を勝手な教科へ自動上書きしない
      newRes.subject = prevSubj;
      ent.subject = prevSubj;
      ent.needsSubjectConfirm = prevNeedConfirm;
      ent.evalResult = newRes;
      ensureEntryMeta(ent, b, b.parentResult);
    } finally {
      state.inMultiEval = false;
    }
    recomputeBundleStatsP165(b);
    syncNoCatalogEntriesP165([ent]);
    if (secOpt) {
      var card = secOpt.querySelector("[data-v23-page-card='" + pno + "']");
      var scopeId = secOpt.getAttribute("data-v23-scope") || "v23-pop";
      replacePageCardDomP167(card, ent, scopeId, b);
      syncRankSummaryDomP165(secOpt, b);
      if (typeof secOpt._p165RefreshSubjectUx === "function") secOpt._p165RefreshSubjectUx();
    }
    return {
      ok: true,
      pageNo: pno,
      ocrLength: cleaned.length,
      rank: (ent.evalResult && ent.evalResult.rank) || 0,
      subject: ent.subject || "",
      needsSubjectConfirm: !!ent.needsSubjectConfirm
    };
  }

  function openPreviewLightboxP167(entry, srcUrl, hostDoc) {
    var doc = hostDoc || (typeof document !== "undefined" ? document : null);
    if (!doc || !doc.body) return null;
    var safeSrc = sanitizeImgSrcP149(srcUrl || (entry && entry.dataUrl) || "");
    if (!safeSrc) return null;
    var old = doc.getElementById("v23-p167-lightbox");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var curRot = normalizeRotateDegP167(entry && entry._p167RotateDeg);
    var curEnh = !!(entry && entry._p167Enhance);
    var curZoom = 1;

    var ov = doc.createElement("div");
    ov.id = "v23-p167-lightbox";
    ov.setAttribute("data-sl-p135-own", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(2,6,23,.92);display:flex;flex-direction:column;padding:12px;box-sizing:border-box;";

    var bar = doc.createElement("div");
    bar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#0f172a;border:1.5px solid #38bdf8;border-radius:10px 10px 0 0;color:#f8fafc;";
    var title = doc.createElement("strong");
    title.style.cssText = "font-size:15px;color:#fef08a;";
    title.textContent = "🔍 ノート拡大プレビュー（P" + ((entry && entry.pageNo) || 1) + "）";

    var ctrl = doc.createElement("div");
    ctrl.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;";
    function mkBtn(idAttr, label, bg) {
      var b = doc.createElement("button");
      b.type = "button";
      b.setAttribute("data-v23-p167-lb", idAttr);
      b.style.cssText = "padding:6px 11px;border-radius:7px;border:1.5px solid #94a3b8;background:" + (bg || "#1e293b") + ";color:#fff;font-size:13px;font-weight:800;cursor:pointer;";
      b.textContent = label;
      return b;
    }
    var bZ1 = mkBtn("z1", "100%");
    var bZ2 = mkBtn("z15", "150%");
    var bZ3 = mkBtn("z2", "200%");
    var bRot = mkBtn("rot", "🔄 90°回転", "#0369a1");
    var bEnh = mkBtn("enh", curEnh ? "☀️ くっきりON" : "☀️ くっきり補正", curEnh ? "#b45309" : "#1e293b");
    var bCls = mkBtn("close", "✕ とじる", "#dc2626");
    ctrl.appendChild(bZ1);
    ctrl.appendChild(bZ2);
    ctrl.appendChild(bZ3);
    ctrl.appendChild(bRot);
    ctrl.appendChild(bEnh);
    ctrl.appendChild(bCls);
    bar.appendChild(title);
    bar.appendChild(ctrl);

    var stage = doc.createElement("div");
    stage.style.cssText = "flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;background:#020617;border:1.5px solid #38bdf8;border-top:none;border-radius:0 0 10px 10px;padding:16px;";
    var im = doc.createElement("img");
    im.setAttribute("data-v23-p167-lb-img", "1");
    im.src = safeSrc;
    im.alt = "ノート拡大プレビュー";
    im.style.cssText = "max-width:94%;max-height:80vh;object-fit:contain;border-radius:6px;background:#fff;";
    stage.appendChild(im);
    ov.appendChild(bar);
    ov.appendChild(stage);

    function syncImgStyle() {
      var st = computePreviewTransformP167({ rotateDeg: curRot, enhance: curEnh, zoom: curZoom });
      im.style.transform = st.transform;
      im.style.filter = st.filter;
      bEnh.textContent = curEnh ? "☀️ くっきりON" : "☀️ くっきり補正";
      bEnh.style.background = curEnh ? "#b45309" : "#1e293b";
    }
    function closeLb() {
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      doc.removeEventListener("keydown", onEsc, true);
    }
    function onEsc(ev) {
      if (ev && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeLb(); }
    }
    bZ1.onclick = function () { curZoom = 1; syncImgStyle(); };
    bZ2.onclick = function () { curZoom = 1.5; syncImgStyle(); };
    bZ3.onclick = function () { curZoom = 2; syncImgStyle(); };
    bRot.onclick = function () { curRot = normalizeRotateDegP167(curRot + 90); if (entry) entry._p167RotateDeg = curRot; syncImgStyle(); };
    bEnh.onclick = function () { curEnh = !curEnh; if (entry) entry._p167Enhance = curEnh; syncImgStyle(); };
    bCls.onclick = closeLb;
    ov.addEventListener("click", function (ev) { if (ev.target === ov) closeLb(); });
    doc.addEventListener("keydown", onEsc, true);

    syncImgStyle();
    doc.body.appendChild(ov);
    return ov;
  }

  function bindPreviewAndOcrToolsP167(rootEl, bundle) {
    if (!rootEl || !bundle || !Array.isArray(bundle.pages)) return;
    rootEl.querySelectorAll("[data-p132-shot-wrap]").forEach(function (wrap) {
      if (wrap._v23P167Bound) return;
      wrap._v23P167Bound = true;
      var pno = Number(wrap.getAttribute("data-p132-shot-wrap")) || 0;
      var ent = bundle.pages.filter(function (e) { return e && Number(e.pageNo) === pno; })[0];
      if (!ent) return;
      var img = wrap.querySelector("[data-p132-shot-img]");
      var doc = wrap.ownerDocument || document;

      var tools = doc.createElement("div");
      tools.setAttribute("data-v23-p167-preview-tools", String(pno));
      tools.setAttribute("data-v23-p137-ui", "1");
      tools.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 6px;align-items:center;";

      function makeToolBtn(attr, text, bg, border) {
        var b = doc.createElement("button");
        b.type = "button";
        b.setAttribute(attr, String(pno));
        b.setAttribute("data-v23-p137-ui", "1");
        b.style.cssText = "padding:4px 8px;border-radius:7px;border:1.5px solid " + (border || "#64748b") + ";background:" + (bg || "#1e293b") + ";color:#f8fafc;font-size:11.5px;font-weight:800;cursor:pointer;";
        b.textContent = text;
        return b;
      }

      var rotBtn = makeToolBtn("data-v23-p167-rotate", "🔄 回転(" + normalizeRotateDegP167(ent._p167RotateDeg) + "°)", "#1e293b", "#38bdf8");
      var enhBtn = makeToolBtn("data-v23-p167-contrast", ent._p167Enhance ? "☀️ くっきりON" : "☀️ くっきり", ent._p167Enhance ? "#b45309" : "#1e293b", "#f59e0b");
      var zoomBtn = makeToolBtn("data-v23-p167-zoom", "🔍 拡大", "#0369a1", "#7dd3fc");
      var ocrBtn = makeToolBtn("data-v23-p167-ocr-run", "🔎 文字認識(OCR)", "#0f766e", "#5eead4");
      var retryBtn = makeToolBtn("data-v23-p167-ocr-retry", "🔁 濃くして再試行", "#4338ca", "#a5b4fc");
      tools.appendChild(rotBtn);
      tools.appendChild(enhBtn);
      tools.appendChild(zoomBtn);
      tools.appendChild(ocrBtn);
      tools.appendChild(retryBtn);

      var ocrBox = doc.createElement("div");
      ocrBox.setAttribute("data-v23-p167-ocr-box", String(pno));
      ocrBox.setAttribute("data-v23-p137-ui", "1");
      ocrBox.style.cssText = "display:" + (ent.ocrText ? "block" : "none") + ";margin-bottom:6px;padding:6px 8px;border-radius:8px;background:rgba(15,23,42,.92);border:1px solid rgba(56,189,248,.45);font-size:11.5px;color:#e0f2fe;";

      var barWrap = doc.createElement("div");
      barWrap.style.cssText = "height:6px;border-radius:999px;background:#1e293b;overflow:hidden;margin-bottom:5px;display:none;";
      var barFill = doc.createElement("div");
      barFill.setAttribute("data-v23-p167-ocr-bar", String(pno));
      barFill.style.cssText = "height:100%;width:0%;background:#38bdf8;transition:width 0.15s ease;";
      barWrap.appendChild(barFill);

      var statusEl = doc.createElement("div");
      statusEl.setAttribute("data-v23-p167-ocr-status", String(pno));
      statusEl.style.cssText = "font-weight:800;color:#bae6fd;";
      statusEl.textContent = ent.ocrText ? ("✅ 認識済み（" + ent.ocrText.length + "文字）") : "";

      var previewEl = doc.createElement("div");
      previewEl.setAttribute("data-v23-p167-ocr-preview", String(pno));
      previewEl.style.cssText = "margin-top:4px;max-height:66px;overflow:auto;white-space:pre-wrap;color:#cbd5e1;font-size:11px;line-height:1.4;";
      previewEl.textContent = ent.ocrText ? String(ent.ocrText).slice(0, 180) : "";

      var applyBtn = doc.createElement("button");
      applyBtn.type = "button";
      applyBtn.setAttribute("data-v23-p167-ocr-apply", String(pno));
      applyBtn.setAttribute("data-v23-p137-ui", "1");
      applyBtn.style.cssText = "display:none;margin-top:5px;padding:4px 9px;border-radius:6px;border:1.5px solid #6ee7b7;background:#047857;color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;";
      applyBtn.textContent = "✅ 認識結果を評価へ反映";

      ocrBox.appendChild(barWrap);
      ocrBox.appendChild(statusEl);
      ocrBox.appendChild(previewEl);
      ocrBox.appendChild(applyBtn);

      if (img && img.parentNode) {
        img.parentNode.insertBefore(tools, img);
        img.parentNode.insertBefore(ocrBox, img);
      } else {
        wrap.appendChild(tools);
        wrap.appendChild(ocrBox);
      }

      function syncThumbPreview() {
        var st = computePreviewTransformP167({ rotateDeg: ent._p167RotateDeg || 0, enhance: !!ent._p167Enhance, zoom: 1 });
        if (img) {
          img.style.transform = st.transform;
          img.style.filter = st.filter;
        }
        rotBtn.textContent = "🔄 回転(" + st.rotateDeg + "°)";
        enhBtn.textContent = st.enhance ? "☀️ くっきりON" : "☀️ くっきり";
        enhBtn.style.background = st.enhance ? "#b45309" : "#1e293b";
      }
      syncThumbPreview();

      rotBtn.onclick = function () {
        ent._p167RotateDeg = normalizeRotateDegP167((ent._p167RotateDeg || 0) + 90);
        syncThumbPreview();
      };
      enhBtn.onclick = function () {
        ent._p167Enhance = !ent._p167Enhance;
        syncThumbPreview();
      };
      zoomBtn.onclick = function () {
        openPreviewLightboxP167(ent, (img && img.src) || ent.dataUrl || "", doc);
      };

      var pendingOcrText = "";
      function triggerOcr(mode) {
        if (!ent.dataUrl) return;
        ocrBox.style.display = "block";
        barWrap.style.display = "block";
        barFill.style.width = "10%";
        ocrBtn.disabled = true;
        retryBtn.disabled = true;
        applyBtn.style.display = "none";
        statusEl.style.color = "#fde68a";
        statusEl.textContent = mode === "strong" ? "🔁 薄い鉛筆強調モードで再認識中..." : "🔎 手書き文字を認識中...";
        runHandwrittenOcrWithProgressP167(ent.dataUrl, {
          mode: mode,
          rotateDeg: ent._p167RotateDeg || 0,
          autoRetry: mode === "normal",
          onProgress: function (p) {
            if (!p) return;
            barFill.style.width = Math.max(5, Math.min(100, Number(p.pct) || 0)) + "%";
            if (p.label) statusEl.textContent = p.label + "（" + Math.round(Number(p.pct) || 0) + "%）";
          }
        }).then(function (res) {
          ocrBtn.disabled = false;
          retryBtn.disabled = false;
          barFill.style.width = "100%";
          if (res && res.ok && res.text) {
            pendingOcrText = res.text;
            statusEl.style.color = "#86efac";
            statusEl.textContent = "✅ " + res.text.length + "文字を認識（" + (res.mode === "strong" ? "強調" : "標準") + "・" + res.attempts + "回）";
            previewEl.textContent = res.text.slice(0, 220);
            applyBtn.style.display = "inline-block";
          } else {
            pendingOcrText = "";
            statusEl.style.color = "#fca5a5";
            if (res && res.reason === "offline_no_external_ocr") {
              statusEl.textContent = "📴 オフライン版では外部OCRを行わず画像解析で評価します（必要時は手入力・拡大確認をご利用ください）";
            } else {
              statusEl.textContent = "⚠️ 文字を検出できませんでした。「🔄 回転」や「🔁 濃くして再試行」をお試しください。";
            }
          }
        });
      }

      ocrBtn.onclick = function () { triggerOcr("normal"); };
      retryBtn.onclick = function () { triggerOcr("strong"); };
      applyBtn.onclick = function () {
        if (!pendingOcrText) return;
        var sec = wrap.closest ? wrap.closest(".v23-p131-multipage-report") : null;
        var applied = applyOcrTextToEntryP167(bundle, pno, pendingOcrText, sec);
        if (applied && applied.ok) {
          statusEl.style.color = "#86efac";
          statusEl.textContent = "✅ 認識結果を評価へ反映しました（R" + applied.rank + "）";
          applyBtn.style.display = "none";
        }
      };
    });
  }

  function injectScrollReportIntoContainer(host, scopeId) {
    var bundle = ensureBundleFallback();
    if (!host || !bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    syncBundleMeta(bundle, bundle.parentResult);
    var firstS = (bundle.pages[0] && (bundle.pages[0].serialNo || bundle.pages[0].pageNo)) || 1;
    var stamp = String(bundle.createdAt || "") + "_" + String(bundle.evaluatedCount || bundle.pages.length) + "_no" + firstS;
    var existing = host.querySelector(".v23-p131-multipage-report");
    if (existing && existing.getAttribute("data-v23-stamp") === stamp) return;
    if (existing) existing.remove();

    var activePageNo = (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    var focusedPageNo = null;
    state.activePageNo = activePageNo;

    var _v23Doc = (host && host.ownerDocument) || document;
    if (_v23Doc && _v23Doc.head) {
      var old136c = _v23Doc.getElementById("v23-p136c-style");
      if (old136c) old136c.remove();
      var st137 = _v23Doc.getElementById("v23-p137-style");
      if (!st137) {
        st137 = _v23Doc.createElement("style");
        st137.id = "v23-p137-style";
        _v23Doc.head.appendChild(st137);
      }
      st137.textContent =
        ".v23-p132-page-sheet{content-visibility:visible !important;contain:none !important;}" +
        ".v23-p132-page-sheet[data-v23-p137-hidden='1'],.v23-p137-group-hdr[data-v23-p137-hidden='1']{display:none !important;}" +
        ".v23-p132-page-sheet[data-v23-p137-focused='1']{border-color:#facc15 !important;box-shadow:0 0 0 2px rgba(250,204,21,.45) !important;}" +
        "[data-v23-jump].v23-p136c-chip-active{background:linear-gradient(135deg,#0284c7,#2563eb) !important;border-color:#fde047 !important;color:#ffffff !important;font-weight:900 !important;box-shadow:0 0 0 2px rgba(250,204,21,.45) !important;}" +
        "[data-v23-p137-filter-needsubj].v23-p137-pill-on,[data-v23-p137-filter-refl].v23-p137-pill-on,[data-v23-p137-subbtn].v23-p137-pill-on{background:#0284c7 !important;border-color:#fde047 !important;color:#ffffff !important;box-shadow:0 0 0 2px rgba(250,204,21,.35);}" +
        ".v23-p137-group-hdr{margin:14px 0 6px;padding:7px 13px;border-radius:9px;background:linear-gradient(90deg,rgba(14,116,144,.55),rgba(15,23,42,.88));border-left:4px solid #38bdf8;color:#e0f2fe;font-size:14.5px;font-weight:900;display:flex;justify-content:space-between;align-items:center;}" +
        ".v23-p137-axis-ribbon{margin:0 0 8px;padding:6px 11px;border-radius:8px;background:rgba(30,58,138,.48);border:1px solid rgba(125,211,252,.55);color:#e0f2fe;font-size:13px;font-weight:800;display:flex;flex-wrap:wrap;gap:8px;align-items:center;}" +
        ".v23-p137-srl-hi{outline:2.5px solid #facc15 !important;box-shadow:0 0 0 3px rgba(250,204,21,.28) !important;background:rgba(30,58,138,.36) !important;}" +
        ".v23-p139-sticky-deck{position:sticky !important;top:var(--v23-sticky-top,52px) !important;z-index:80 !important;background:rgba(2,6,23,.97) !important;padding:8px 4px 10px !important;margin:-6px -4px 8px !important;border-bottom:2px solid rgba(56,189,248,.65) !important;}" +
        ".v23-p139-sticky-deck.is-compact .v23-p139-deck-collapsible{display:none !important;}" +
        "@media print{.v23-p139-sticky-deck{position:static !important;top:auto !important;}[data-v23-p139-mprint-bar='1'],[data-v23-p137-toolbar='1'],[data-v23-p137-focus-bar='1'],[data-v23-chip-bar='1'],.v23-p137-group-hdr,.v23-p137-axis-ribbon{display:none !important;}.v23-p132-page-sheet{display:block !important;}}";
    }

    var wrap = _v23Doc.createElement("div");
    v23SetSafeHtml(wrap, buildScrollReportHtml(bundle, scopeId, { initialLimit: bundle.pages.length }), _v23Doc);
    var sec = wrap.firstElementChild;
    if (!sec) return;
    sec.setAttribute("data-v23-stamp", stamp);
    host.appendChild(sec);

    var listEl = sec.querySelector(".v23-p131-scroll-list");
    var prCurBtn = sec.querySelector("[data-v23-print-current='1']");
    var pdfCurBtn = sec.querySelector("[data-v23-pdf-current='1']");
    var sortSel = sec.querySelector("[data-v23-p137-sort='1']");
    var dirBtn = sec.querySelector("[data-v23-p137-dir='1']");
    var wordInp = sec.querySelector("[data-v23-p137-word='1']");
    var needSubjBtn = sec.querySelector("[data-v23-p137-filter-needsubj='1']");
    var reflBtn = sec.querySelector("[data-v23-p137-filter-refl='1']");
    var resetBtn = sec.querySelector("[data-v23-p137-reset='1']");
    var subRow = sec.querySelector("[data-v23-p137-subrow='1']");
    var statusEl = sec.querySelector("[data-v23-p137-status='1']");
    var focusBar = sec.querySelector("[data-v23-p137-focus-bar='1']");
    var focusLabel = sec.querySelector("[data-v23-p137-focus-label='1']");
    var backListBtn = sec.querySelector("[data-v23-p137-back-list='1']");
    var prevPageBtn = sec.querySelector("[data-v23-p137-prev-page='1']");
    var nextPageBtn = sec.querySelector("[data-v23-p137-next-page='1']");

    var SRL_LABELS = [
      "① めあてと学びの計画",
      "② 基礎の定着と解き直し",
      "③ 自分に合った学びの工夫",
      "④ 自分の頭で整理・表現",
      "⑤ 教科の見方・考え方で追究",
      "⑥ 学びのふりかえりと原因分析",
      "⑦ 次の一手の設計"
    ];
    var PHASE_LABELS = [
      "学ぶ前（予見：①）",
      "学ぶとき（遂行：②〜⑤）",
      "学んだ後（自己省察：⑥〜⑦）"
    ];
    var WEEKDAY_NAMES = ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"];
    var STAGE_NAMES = ["", "Lv.1 芽生え", "Lv.2 定着", "Lv.3 自律", "Lv.4 活用"];

    var uiState = {
      axis: "serial",
      desc: false,
      word: "",
      subjectFilter: "",
      onlyNeedSubj: false,
      onlyRefl: false,
      srlIdx: 0,
      phaseIdx: 0
    };

    function findEntryByPageNo(pno) {
      var hit = bundle.pages.filter(function (e) { return Number(e.pageNo) === Number(pno); })[0];
      if (!hit && bundle._pastCacheByNo) {
        var ks = Object.keys(bundle._pastCacheByNo);
        for (var ki = 0; ki < ks.length; ki++) {
          var pe = bundle._pastCacheByNo[ks[ki]];
          if (pe && Number(pe.pageNo) === Number(pno)) { hit = pe; break; }
        }
      }
      return hit || bundle.pages[0] || null;
    }

    function toHalfDigits(s) {
      return String(s || "").replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    }

    function parseNoteDate(entry) {
      var raw = toHalfDigits([entry.extractedText || "", entry.ocrText || "", entry.fileName || ""].join("\n"));
      var baseDate = bundle.createdAt ? new Date(bundle.createdAt) : new Date();
      if (isNaN(baseDate.getTime())) baseDate = new Date();
      var baseY = baseDate.getFullYear();

      var y = 0, m = 0, d = 0, srcKind = "eval";
      var fullM = raw.match(/(20[1-3][0-9])\s*[年\/\.\-]\s*(1[0-2]|0?[1-9])\s*[月\/\.\-]\s*(3[01]|[12][0-9]|0?[1-9])\s*日?/);
      if (fullM) {
        y = parseInt(fullM[1], 10); m = parseInt(fullM[2], 10); d = parseInt(fullM[3], 10); srcKind = "note";
      }
      if (!y) {
        var rwM = raw.match(/(?:令和|R)\s*([1-9][0-9]?)\s*[年\/\.\-]\s*(1[0-2]|0?[1-9])\s*[月\/\.\-]\s*(3[01]|[12][0-9]|0?[1-9])\s*日?/i);
        if (rwM) {
          y = 2018 + parseInt(rwM[1], 10); m = parseInt(rwM[2], 10); d = parseInt(rwM[3], 10); srcKind = "note";
        }
      }
      if (!y) {
        var mdM = raw.match(/(1[0-2]|0?[1-9])\s*月\s*(3[01]|[12][0-9]|0?[1-9])\s*日/) ||
                  raw.match(/(?:^|[\s（(])(1[0-2]|0?[1-9])\/(3[01]|[12][0-9]|0?[1-9])(?:[\s）)]|$)/);
        if (mdM) {
          m = parseInt(mdM[1], 10); d = parseInt(mdM[2], 10); y = baseY;
          var cand = new Date(y, m - 1, d);
          if (cand.getTime() - baseDate.getTime() > 45 * 86400000) y = baseY - 1;
          srcKind = "note";
        }
      }

      var dtObj = y ? new Date(y, m - 1, d, 12, 0, 0) : new Date(baseDate.getTime());
      if (isNaN(dtObj.getTime())) dtObj = new Date();
      var yy = dtObj.getFullYear();
      var mm = dtObj.getMonth() + 1;
      var dd = dtObj.getDate();
      var pad2 = function (n) { return n < 10 ? "0" + n : String(n); };
      var jsDay = dtObj.getDay(); // 0=Sun..6=Sat
      var wdIdx = (jsDay + 6) % 7; // 0=Mon..6=Sun

      if (srcKind !== "note") {
        var wdHit = raw.match(/[（(]([月火水木金土日])[）)]|([月火水木金土日])曜日?/);
        if (wdHit) {
          var ch = wdHit[1] || wdHit[2];
          var mapIdx = "月火水木金土日".indexOf(ch);
          if (mapIdx >= 0) wdIdx = mapIdx;
        }
      }
      var weekOfMonth = Math.floor((dd - 1) / 7) + 1;
      return {
        ts: dtObj.getTime(),
        dateLabel: yy + "/" + pad2(mm) + "/" + pad2(dd),
        shortDate: mm + "/" + dd,
        monthKey: yy + "年" + pad2(mm) + "月",
        weekKey: yy + "年" + pad2(mm) + "月 第" + weekOfMonth + "週",
        weekdayIdx: wdIdx,
        weekdayLabel: WEEKDAY_NAMES[wdIdx] || "曜日不明",
        weekdayShort: (WEEKDAY_NAMES[wdIdx] || "？").charAt(0),
        dateSource: srcKind
      };
    }

    function extractP137EntryMeta(entry, cardEl) {
      var r = entry.evalResult || {};
      var dInfo = parseNoteDate(entry);
      var subj = entry.subject || r.subject || "";
      var availSubjs = getAvailableSubjects();
      var needSubj = !!entry.needsSubjectConfirm || !subj || availSubjs.indexOf(subj) < 0 || subj === "情報・総合・その他";
      var rank = Number(r.rank) || 0;
      var pts = Number(r.totalPoints || r.points) || 0;
      var density = Number((entry.imageMetrics && entry.imageMetrics.densityScore) || (r.imgMeta && r.imgMeta.densityScore) || 0);
      var txt = [entry.extractedText || "", entry.ocrText || ""].join(" ").trim();
      if (!density && txt.length) density = Math.min(100, Math.round(txt.length / 4));

      var reflSum = String((r._p74Meta && r._p74Meta.reflSummary) || "");
      var hasRefl = !!(
        r.reflectionSource === "attachment_text" ||
        r.reflectionSource === "attachment_photo" ||
        r.reflectionSource === "user" ||
        (reflSum && reflSum.indexOf("未記入") === -1) ||
        /ふりかえり|振り返り|反省|感想|わかったこと|次は|次回は/.test(txt)
      );

      var learnType = "基礎トレーニング型";
      if (cardEl) {
        var activeTypeEl = cardEl.querySelector(".sl-p135-type-btn.is-active, .sl-p135-type-pill.active, .sl-p135-type-on");
        if (activeTypeEl && activeTypeEl.textContent) learnType = activeTypeEl.textContent.trim();
      }
      if (learnType === "基礎トレーニング型") {
        if (/なぜ|どうして|調べ|比較|仮説|考察|探究|テーマ|まとめノート/.test(txt) || rank >= 40) {
          learnType = "探究・自主学習2型";
        } else if (/まとめ|要点|図|表|ポイント|復習|例題/.test(txt) || density >= 28 || rank >= 15) {
          learnType = "授業復習・まとめ型";
        }
      }

      // ①〜⑦の到達段階（カード上のPhase135表示があれば同期、なければ評価スコアから算出）
      var evs = Array.isArray(r.evaluations) ? r.evaluations : [];
      var s0 = Number((evs[0] && evs[0].score) || (rank * 8));
      var s1 = Number((evs[1] && evs[1].score) || (density * 7));
      var s2 = Number((evs[2] && evs[2].score) || (density * 6 + rank * 4));
      var s3 = Number((evs[3] && evs[3].score) || (rank * 7));
      var s4 = Number((evs[4] && evs[4].score) || (hasRefl ? 520 : 180));
      var toLv = function (sc) {
        if (sc >= 760) return 4;
        if (sc >= 540) return 3;
        if (sc >= 300) return 2;
        return 1;
      };
      var srlScores = [
        Math.round(s0 * 0.7 + (density > 15 ? 120 : 0)),
        Math.round(s1),
        Math.round((s1 + s2) / 2),
        Math.round(s2),
        Math.round(s3),
        Math.round(hasRefl ? Math.max(s4, 340) : Math.min(s4, 240)),
        Math.round(hasRefl ? Math.max(s4 * 0.95, 320) : Math.min(s4 * 0.9, 220))
      ];
      var srlStages = srlScores.map(toLv);

      if (cardEl) {
        var srlCards = cardEl.querySelectorAll(".sl-p135-card");
        if (srlCards && srlCards.length >= 7) {
          for (var si = 0; si < 7; si++) {
            var lvTxt = (srlCards[si].textContent || "").match(/Lv\.([1-4])/);
            if (lvTxt) {
              var lvNum = parseInt(lvTxt[1], 10);
              srlStages[si] = lvNum;
              srlScores[si] = lvNum * 250 + (srlScores[si] % 200);
            }
          }
        }
      }

      var phaseScores = [
        srlScores[0],
        Math.round((srlScores[1] + srlScores[2] + srlScores[3] + srlScores[4]) / 4),
        Math.round((srlScores[5] + srlScores[6]) / 2)
      ];
      var phaseStages = phaseScores.map(toLv);

      var cardPlain = cardEl ? (cardEl.textContent || "") : "";
      var searchBlob = (
        "no" + (entry.serialNo || entry.pageNo) + " " +
        "p" + entry.pageNo + " " +
        subj + " " +
        (entry.fileName || "") + " " +
        txt + " " +
        dInfo.dateLabel + " " + dInfo.shortDate + " " + dInfo.weekdayLabel + " " +
        learnType + " " +
        (r.summary || "") + " " +
        cardPlain
      ).toLowerCase();

      return {
        serialNo: Number(entry.serialNo) || Number(entry.pageNo) || 1,
        pageNo: Number(entry.pageNo) || 1,
        subject: subj || "教科未選択",
        needSubj: needSubj,
        rank: rank,
        points: pts,
        density: density,
        hasRefl: hasRefl,
        learnType: learnType,
        dateTs: dInfo.ts,
        dateLabel: dInfo.dateLabel,
        shortDate: dInfo.shortDate,
        monthKey: dInfo.monthKey,
        weekKey: dInfo.weekKey,
        weekdayIdx: dInfo.weekdayIdx,
        weekdayLabel: dInfo.weekdayLabel,
        weekdayShort: dInfo.weekdayShort,
        dateSource: dInfo.dateSource,
        srlScores: srlScores,
        srlStages: srlStages,
        phaseScores: phaseScores,
        phaseStages: phaseStages,
        searchBlob: searchBlob
      };
    }

    function renderSubRow() {
      if (!subRow) return;
      if (uiState.axis === "srl_item") {
        subRow.style.display = "flex";
        v23SetSafeHtml(subRow,
          '<span style="font-size:12.5px;font-weight:800;color:#fef08a;">📌 くらべる力をえらぶ（①〜⑦別・日にち順）：</span>' +
          SRL_LABELS.map(function (lb, idx) {
            var on = uiState.srlIdx === idx;
            return '<button type="button" data-v23-p137-subbtn="srl" data-v23-p137-subidx="' + idx + '" data-v23-p137-ui="1" class="' + (on ? "v23-p137-pill-on" : "") + '" style="padding:4px 9px;border-radius:999px;border:1.5px solid #64748b;background:#1e293b;color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;">' + esc(lb) + '</button>';
          }).join(""), _v23Doc);
      } else if (uiState.axis === "srl_phase") {
        subRow.style.display = "flex";
        v23SetSafeHtml(subRow,
          '<span style="font-size:12.5px;font-weight:800;color:#fef08a;">📌 学びの3ステップをえらぶ（日にち順）：</span>' +
          PHASE_LABELS.map(function (lb, idx) {
            var on = uiState.phaseIdx === idx;
            return '<button type="button" data-v23-p137-subbtn="phase" data-v23-p137-subidx="' + idx + '" data-v23-p137-ui="1" class="' + (on ? "v23-p137-pill-on" : "") + '" style="padding:4px 10px;border-radius:999px;border:1.5px solid #64748b;background:#1e293b;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;">' + esc(lb) + '</button>';
          }).join(""), _v23Doc);
      } else {
        subRow.style.display = "none";
        v23Clear(subRow);
      }
      subRow.querySelectorAll("[data-v23-p137-subbtn]").forEach(function (btn) {
        btn.onclick = function () {
          var kind = btn.getAttribute("data-v23-p137-subbtn");
          var idx = parseInt(btn.getAttribute("data-v23-p137-subidx"), 10) || 0;
          if (kind === "srl") uiState.srlIdx = idx;
          else uiState.phaseIdx = idx;
          focusedPageNo = null;
          renderSubRow();
          applyListView();
        };
      });
    }

    function syncActivePageUi(pno) {
      var target = Number(pno) || activePageNo || 1;
      activePageNo = target;
      state.activePageNo = target;
      var _entP149 = (typeof bundle !== "undefined" && bundle && Array.isArray(bundle.pages)) ? bundle.pages.filter(function (e) { return e && Number(e.pageNo) === target; })[0] : null;
      var _serP149 = (_entP149 && Number(_entP149.serialNo) > 0) ? Number(_entP149.serialNo) : target;
      if (prCurBtn) prCurBtn.textContent = "🖨️ NO" + _serP149 + "だけ印刷（A4・1枚）";
      if (pdfCurBtn) pdfCurBtn.textContent = "📄 NO" + _serP149 + "だけPDF保存（1枚）";
      sec.querySelectorAll("[data-v23-jump]").forEach(function (jb) {
        var jp = Number(jb.getAttribute("data-v23-jump-pno"));
        if (focusedPageNo !== null && jp === Number(focusedPageNo)) jb.classList.add("v23-p136c-chip-active");
        else jb.classList.remove("v23-p136c-chip-active");
      });
      updatePdfButtonLabels();
    }

    function applyListView() {
      if (!listEl) return;
      // 既存のグループ見出し・観点リボンをクリア
      listEl.querySelectorAll(".v23-p137-group-hdr, .v23-p137-axis-ribbon, .v23-p137-empty-msg").forEach(function (el) { el.remove(); });
      listEl.querySelectorAll(".v23-p137-srl-hi").forEach(function (el) { el.classList.remove("v23-p137-srl-hi"); });

      var cardMap = {};
      listEl.querySelectorAll("[data-v23-page-card]").forEach(function (el) {
        var pno = Number(el.getAttribute("data-v23-page-card"));
        if (pno) cardMap[pno] = el;
      });

      var allEntriesForView = bundle.pages.slice();
      if (bundle._pastCacheByNo) {
        Object.keys(bundle._pastCacheByNo).map(Number).sort(function (a, b) { return a - b; }).forEach(function (sn) {
          var pe = bundle._pastCacheByNo[sn];
          if (pe && cardMap[Number(pe.pageNo)]) allEntriesForView.push(pe);
        });
      }
      var records = [];
      for (var i = 0; i < allEntriesForView.length; i++) {
        var ent = allEntriesForView[i];
        var card = cardMap[Number(ent.pageNo)];
        if (!card) continue;
        records.push({ entry: ent, card: card, meta: extractP137EntryMeta(ent, card) });
      }

      // 1ページ指定（絞り込み／折りたたみ）モード
      if (focusedPageNo !== null) {
        var fRec = null;
        var fIdx = -1;
        for (var fi = 0; fi < records.length; fi++) {
          if (records[fi].meta.pageNo === Number(focusedPageNo)) {
            fRec = records[fi];
            fIdx = fi;
            break;
          }
        }
        if (fRec) {
          for (var ri = 0; ri < records.length; ri++) {
            var c = records[ri].card;
            if (records[ri] === fRec) {
              c.removeAttribute("data-v23-p137-hidden");
              c.setAttribute("data-v23-p137-focused", "1");
            } else {
              c.setAttribute("data-v23-p137-hidden", "1");
              c.removeAttribute("data-v23-p137-focused");
            }
          }
          if (focusBar) focusBar.style.display = "flex";
          if (focusLabel) {
            focusLabel.textContent = "📌 NO" + fRec.meta.serialNo + "（" + fRec.meta.pageNo + "ページ目・" + fRec.meta.subject + "・ランク" + fRec.meta.rank + "）のみ表示中（他のページは折りたたみ中）";
          }
          if (prevPageBtn) prevPageBtn.disabled = (fIdx <= 0);
          if (nextPageBtn) nextPageBtn.disabled = (fIdx >= records.length - 1);
          if (statusEl) {
            statusEl.textContent = "📌 NO" + fRec.meta.serialNo + "（P" + fRec.meta.pageNo + "）を個別表示中｜「← 一覧に戻る」で全 " + records.length + " ページに戻ります";
          }
          syncActivePageUi(fRec.meta.pageNo);
          return;
        } else {
          focusedPageNo = null;
        }
      }

      // 一覧モード：フォーカスバーを閉じる
      if (focusBar) focusBar.style.display = "none";

      // 単語検索＋ワンタップ絞り込み
      var tokens = String(uiState.word || "").trim().toLowerCase().split(/[\s　]+/).filter(Boolean);
      var effectiveAxis = uiState.axis;
      // 単語検索時は、もとのNO順のままなら自動的に「日にち順」へ並べる
      if (tokens.length && effectiveAxis === "serial") {
        effectiveAxis = "date";
      }

      var matched = [];
      var hiddenCards = [];
      for (var mi = 0; mi < records.length; mi++) {
        var rec = records[mi];
        rec.card.removeAttribute("data-v23-p137-focused");
        var ok = true;
        if (uiState.viewNoSet) {
          if (!uiState.viewNoSet[Number(rec.meta.serialNo)]) ok = false;
        } else if (rec.entry && rec.entry._isPastArchive) {
          ok = false;
        }
        if (ok && uiState.subjectFilter) {
          if (uiState.subjectFilter === "__NEED__") {
            if (!rec.meta.needSubj) ok = false;
          } else {
            var _fSubj = (rec.entry && rec.entry.subject) || (rec.entry && rec.entry.evalResult && rec.entry.evalResult.subject) || rec.meta.subject || "";
            if (rec.meta.needSubj || _fSubj !== uiState.subjectFilter) ok = false;
          }
        }
        if (ok && uiState.onlyNeedSubj && !rec.meta.needSubj) ok = false;
        if (ok && uiState.onlyRefl && !rec.meta.hasRefl) ok = false;
        if (ok && tokens.length) {
          for (var ti = 0; ti < tokens.length; ti++) {
            if (rec.meta.searchBlob.indexOf(tokens[ti]) === -1) { ok = false; break; }
          }
        }
        if (ok) {
          rec.card.removeAttribute("data-v23-p137-hidden");
          matched.push(rec);
        } else {
          rec.card.setAttribute("data-v23-p137-hidden", "1");
          hiddenCards.push(rec);
        }
      }

      var dirMul = uiState.desc ? -1 : 1;
      function cmpDate(a, b) {
        if (a.meta.dateTs !== b.meta.dateTs) return (a.meta.dateTs - b.meta.dateTs) * dirMul;
        return (a.meta.serialNo - b.meta.serialNo) * dirMul;
      }

      var subjOrder = getAvailableSubjects();
      function subjRank(s) {
        var idx = subjOrder.indexOf(s);
        return idx >= 0 ? idx : 999;
      }
      var typeOrder = ["基礎トレーニング型", "授業復習・まとめ型", "探究・自主学習2型"];

      matched.sort(function (a, b) {
        switch (effectiveAxis) {
          case "serial":
            return (a.meta.serialNo - b.meta.serialNo) * dirMul;
          case "subject":
            if (a.meta.subject !== b.meta.subject) {
              var sr = subjRank(a.meta.subject) - subjRank(b.meta.subject);
              if (sr !== 0) return sr;
              return a.meta.subject.localeCompare(b.meta.subject, "ja");
            }
            return cmpDate(a, b);
          case "date":
            return cmpDate(a, b);
          case "weekday":
            if (a.meta.weekdayIdx !== b.meta.weekdayIdx) return a.meta.weekdayIdx - b.meta.weekdayIdx;
            return cmpDate(a, b);
          case "rank":
            if (a.meta.rank !== b.meta.rank) return (b.meta.rank - a.meta.rank) * (uiState.desc ? -1 : 1);
            return cmpDate(a, b);
          case "srl_item":
            return cmpDate(a, b);
          case "srl_phase":
            return cmpDate(a, b);
          case "best":
            if (a.meta.points !== b.meta.points) return (b.meta.points - a.meta.points) * (uiState.desc ? -1 : 1);
            if (a.meta.rank !== b.meta.rank) return (b.meta.rank - a.meta.rank) * (uiState.desc ? -1 : 1);
            return cmpDate(a, b);
          case "growth_chance":
            if (a.meta.needSubj !== b.meta.needSubj) return a.meta.needSubj ? -1 : 1;
            if (a.meta.rank !== b.meta.rank) return (a.meta.rank - b.meta.rank) * (uiState.desc ? -1 : 1);
            return cmpDate(a, b);
          case "learn_type":
            if (a.meta.learnType !== b.meta.learnType) {
              return typeOrder.indexOf(a.meta.learnType) - typeOrder.indexOf(b.meta.learnType);
            }
            return cmpDate(a, b);
          case "reflection":
            if (a.meta.hasRefl !== b.meta.hasRefl) return a.meta.hasRefl ? -1 : 1;
            return cmpDate(a, b);
          case "density":
            if (a.meta.density !== b.meta.density) return (b.meta.density - a.meta.density) * (uiState.desc ? -1 : 1);
            return cmpDate(a, b);
          case "month_week":
            if (a.meta.weekKey !== b.meta.weekKey) return a.meta.weekKey.localeCompare(b.meta.weekKey) * dirMul;
            return cmpDate(a, b);
          default:
            return (a.meta.serialNo - b.meta.serialNo) * dirMul;
        }
      });

      function groupKeyOf(rec) {
        switch (effectiveAxis) {
          case "subject": return "📚 " + rec.meta.subject;
          case "weekday": return "📅 " + rec.meta.weekdayLabel;
          case "rank": return "⭐ ランク " + rec.meta.rank;
          case "learn_type": return "🧭 " + rec.meta.learnType;
          case "reflection": return rec.meta.hasRefl ? "✍️ ふりかえり記入あり" : "📝 ふりかえり まだ";
          case "month_week": return "🗓️ " + rec.meta.weekKey;
          default: return "";
        }
      }

      var groupCounts = {};
      matched.forEach(function (rec) {
        var gk = groupKeyOf(rec);
        if (gk) groupCounts[gk] = (groupCounts[gk] || 0) + 1;
      });

      var frag = _v23Doc.createDocumentFragment();
      var lastGroup = "";
      for (var oi = 0; oi < matched.length; oi++) {
        var rItem = matched[oi];
        var gk = groupKeyOf(rItem);
        if (gk && gk !== lastGroup) {
          lastGroup = gk;
          var gh = _v23Doc.createElement("div");
          gh.className = "v23-p137-group-hdr";
          gh.setAttribute("data-sl-p135-own", "1");
          v23SetSafeHtml(gh, '<span>' + esc(gk) + '</span><span style="font-size:12.5px;color:#bae6fd;">' + groupCounts[gk] + 'ページ</span>', _v23Doc);
          frag.appendChild(gh);
        }

        // ①〜⑦別／3ステップ別／日付確認用のミニ比較リボンをカード先頭に差し込む
        if (effectiveAxis === "srl_item" || effectiveAxis === "srl_phase" || effectiveAxis === "date" || effectiveAxis === "weekday" || effectiveAxis === "density" || effectiveAxis === "best" || tokens.length) {
          var rib = _v23Doc.createElement("div");
          rib.className = "v23-p137-axis-ribbon";
          rib.setAttribute("data-sl-p135-own", "1");
          var parts = [
            '<span>📅 ' + esc(rItem.meta.dateLabel) + '（' + esc(rItem.meta.weekdayShort) + '）' + (rItem.meta.dateSource === "note" ? '［ノート記載日］' : '') + '</span>',
            '<span>⭐ R' + rItem.meta.rank + ' / +' + rItem.meta.points + 'pt</span>',
            '<span>✍️ 書き込み量 ' + rItem.meta.density + '</span>'
          ];
          if (effectiveAxis === "srl_item") {
            var stLv = rItem.meta.srlStages[uiState.srlIdx] || 1;
            parts.unshift('<span style="color:#fde047;">🎯 ' + esc(SRL_LABELS[uiState.srlIdx]) + '：' + esc(STAGE_NAMES[stLv] || "Lv.1") + '</span>');
            var sCards = rItem.card.querySelectorAll(".sl-p135-card");
            if (sCards && sCards[uiState.srlIdx]) sCards[uiState.srlIdx].classList.add("v23-p137-srl-hi");
          } else if (effectiveAxis === "srl_phase") {
            var phLv = rItem.meta.phaseStages[uiState.phaseIdx] || 1;
            parts.unshift('<span style="color:#fde047;">🧭 ' + esc(PHASE_LABELS[uiState.phaseIdx]) + '：' + esc(STAGE_NAMES[phLv] || "Lv.1") + '</span>');
          }
          v23SetSafeHtml(rib, parts.join(" ｜ "), _v23Doc);
          var hdEl = rItem.card.querySelector(".v23-p132-page-hd");
          if (hdEl && hdEl.nextSibling) rItem.card.insertBefore(rib, hdEl.nextSibling);
          else rItem.card.insertBefore(rib, rItem.card.firstChild);
        }

        frag.appendChild(rItem.card);
      }

      if (!matched.length) {
        var emptyDiv = _v23Doc.createElement("div");
        emptyDiv.className = "v23-p137-empty-msg";
        emptyDiv.setAttribute("data-sl-p135-own", "1");
        emptyDiv.style.cssText = "padding:22px;margin-top:8px;border-radius:10px;background:rgba(30,41,59,.85);border:1.5px dashed #64748b;text-align:center;color:#fde68a;font-size:15px;font-weight:800;";
        emptyDiv.textContent = "条件に合うページが見つかりませんでした。「↺ もとのNO順」を押すと全ページに戻ります。";
        frag.appendChild(emptyDiv);
      }
      for (var hi = 0; hi < hiddenCards.length; hi++) {
        frag.appendChild(hiddenCards[hi].card);
      }
      listEl.appendChild(frag);

      // チップ並びも一覧順に合わせて見やすくし、一致しないチップは薄くする
      var matchedNoSet = {};
      matched.forEach(function (m) { matchedNoSet[Number(m.meta.serialNo)] = true; });
      sec.querySelectorAll("[data-v23-jump-no]").forEach(function (jb) {
        var jn = Number(jb.getAttribute("data-v23-jump-no"));
        jb.style.opacity = matchedNoSet[jn] ? "1" : (jb.getAttribute("data-v23-is-past") === "1" ? "0.62" : "0.35");
      });

      if (dirBtn) {
        dirBtn.textContent = uiState.desc ? "↓↑ 降順（新しい順／高い順）" : "↑↓ 昇順（古い順／NO順）";
      }
      if (needSubjBtn) needSubjBtn.classList.toggle("v23-p137-pill-on", uiState.onlyNeedSubj);
      if (reflBtn) reflBtn.classList.toggle("v23-p137-pill-on", uiState.onlyRefl);

      if (statusEl) {
        var modeTxt = sortSel && sortSel.options[sortSel.selectedIndex] ? sortSel.options[sortSel.selectedIndex].text : "もとの順番";
        if (tokens.length && uiState.axis === "serial") modeTxt = "ことば検索（日にち順）";
        if (effectiveAxis === "srl_item") modeTxt = SRL_LABELS[uiState.srlIdx] + "（日にち順）";
        if (effectiveAxis === "srl_phase") modeTxt = PHASE_LABELS[uiState.phaseIdx] + "（日にち順）";
        var _sfLabel = uiState.subjectFilter
          ? (" ｜ 教科：「" + (uiState.subjectFilter === "__NEED__" ? "教科：えらび待ち" : uiState.subjectFilter) + "」")
          : "";
        statusEl.textContent =
          "表示中：" + matched.length + " / " + records.length + " ページ ｜ ならびかえ：" + modeTxt +
          _sfLabel +
          (tokens.length ? (" ｜ 検索：「" + uiState.word.trim() + "」") : "") +
          " ｜ 上の番号を押すとその1ページだけ開けます";
      }
      syncActivePageUi(activePageNo);
    }

    if (sortSel) {
      sortSel.onchange = function () {
        uiState.axis = sortSel.value || "serial";
        focusedPageNo = null;
        renderSubRow();
        applyListView();
      };
    }
    if (dirBtn) {
      dirBtn.onclick = function () {
        uiState.desc = !uiState.desc;
        focusedPageNo = null;
        applyListView();
      };
    }
    if (wordInp) {
      wordInp.oninput = function () {
        uiState.word = wordInp.value || "";
        focusedPageNo = null;
        applyListView();
      };
    }
    if (needSubjBtn) {
      needSubjBtn.onclick = function () {
        uiState.onlyNeedSubj = !uiState.onlyNeedSubj;
        focusedPageNo = null;
        applyListView();
      };
    }
    if (reflBtn) {
      reflBtn.onclick = function () {
        uiState.onlyRefl = !uiState.onlyRefl;
        focusedPageNo = null;
        applyListView();
      };
    }
    if (resetBtn) {
      resetBtn.onclick = function () {
        uiState.axis = "serial";
        uiState.desc = false;
        uiState.word = "";
        uiState.subjectFilter = "";
        uiState.onlyNeedSubj = false;
        uiState.onlyRefl = false;
        uiState.srlIdx = 0;
        uiState.phaseIdx = 0;
        uiState.viewNoSet = null;
        focusedPageNo = null;
        if (viewNoInp) viewNoInp.value = "";
        if (sortSel) sortSel.value = "serial";
        if (wordInp) wordInp.value = "";
        renderSubRow();
        applyListView();
      };
    }
    if (backListBtn) {
      backListBtn.onclick = function () {
        focusedPageNo = null;
        applyListView();
        if (sec && typeof sec.scrollIntoView === "function") {
          sec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    }
    if (prevPageBtn) {
      prevPageBtn.onclick = function () {
        if (focusedPageNo === null) return;
        var idx = bundle.pages.findIndex(function (e) { return Number(e.pageNo) === Number(focusedPageNo); });
        if (idx > 0) {
          focusedPageNo = Number(bundle.pages[idx - 1].pageNo);
          applyListView();
        }
      };
    }
    if (nextPageBtn) {
      nextPageBtn.onclick = function () {
        if (focusedPageNo === null) return;
        var idx = bundle.pages.findIndex(function (e) { return Number(e.pageNo) === Number(focusedPageNo); });
        if (idx >= 0 && idx < bundle.pages.length - 1) {
          focusedPageNo = Number(bundle.pages[idx + 1].pageNo);
          applyListView();
        }
      };
    }

    function getMaxSerialNoNow() {
      var mx = 1;
      bundle.pages.forEach(function (e) { var s = Number(e.serialNo || e.pageNo || 0); if (s > mx) mx = s; });
      sec.querySelectorAll("[data-v23-jump-no]").forEach(function (b) { var s = Number(b.getAttribute("data-v23-jump-no") || 0); if (s > mx) mx = s; });
      return mx;
    }

    function ensureCardsRenderedForEntries(entries) {
      if (!listEl || !Array.isArray(entries) || !entries.length) return;
      var added = false;
      entries.forEach(function (ent) {
        if (!ent) return;
        var exist = listEl.querySelector("[data-v23-page-card='" + ent.pageNo + "']");
        if (exist) return;
        var tmp = _v23Doc.createElement("div");
        v23SetSafeHtml(tmp, buildPageCardHtml(ent, scopeId, bundle), _v23Doc);
        var card = tmp.firstElementChild;
        if (card) {
          listEl.appendChild(card);
          added = true;
        }
      });
      if (added) {
        bindCardButtons(sec, bundle);
        try {
          if (SL.V14StudyPark && typeof SL.V14StudyPark.refreshSrlSuites === "function") {
            SL.V14StudyPark.refreshSrlSuites(_v23Doc);
          }
        } catch (_) { void _; }
      }
    }

    try {
      listArchiveRecords().then(function (arcList) {
        if (!arcList || !arcList.length) return;
        var arcByNo = buildArchiveSerialMapP148(arcList, bundle);
        sec.querySelectorAll("[data-v23-jump-no][data-v23-is-past='1']").forEach(function (jb) {
          var sn = Number(jb.getAttribute("data-v23-jump-no") || 0);
          var rec = arcByNo[sn];
          if (!rec) return;
          var sj = (rec.subject && rec.subject !== "情報・総合・その他") ? ("・" + String(rec.subject).replace(/・.*/, "")) : "";
          var rk = rec.rank ? ("（R" + rec.rank + "）") : "";
          jb.textContent = "NO" + sn + (sj || "・保存済") + rk;
          jb.style.borderColor = "#38bdf8";
          jb.style.color = "#e0f2fe";
        });
      });
    } catch (_) { void _; }

    sec.querySelectorAll("[data-v23-jump-no]").forEach(function (btn) {
      btn.onclick = function () {
        var sNo = Number(btn.getAttribute("data-v23-jump-no") || 0);
        var pno = Number(btn.getAttribute("data-v23-jump-pno") || 0);
        if (!sNo) return;
        if (pno) {
          if (focusedPageNo !== null && Number(focusedPageNo) === pno) {
            focusedPageNo = null;
            applyListView();
            return;
          }
          focusedPageNo = pno;
          applyListView();
          var scrollTarget = focusBar || _v23Doc.getElementById(btn.getAttribute("data-v23-jump"));
          if (scrollTarget && typeof scrollTarget.scrollIntoView === "function") {
            scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          return;
        }
        if (statusEl) statusEl.textContent = "⏳ NO" + sNo + " の過去データを読み込み中…";
        loadEntriesForSerialNosP148([sNo], bundle).then(function (loaded) {
          var ent = loaded && loaded[0];
          if (!ent) return;
          ensureCardsRenderedForEntries([ent]);
          if (focusedPageNo !== null && Number(focusedPageNo) === Number(ent.pageNo)) {
            focusedPageNo = null;
            applyListView();
            return;
          }
          focusedPageNo = Number(ent.pageNo);
          applyListView();
          if (focusBar && typeof focusBar.scrollIntoView === "function") {
            focusBar.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      };
    });

    var viewNoInp = sec.querySelector("[data-v23-p148-view-no='1']");
    var applyViewNoBtn = sec.querySelector("[data-v23-p148-apply-view-no='1']");
    var viewAllNoBtn = sec.querySelector("[data-v23-p148-view-all-no='1']");
    var viewCurOnlyBtn = sec.querySelector("[data-v23-p148-view-cur-only='1']");

    function applyDisplayNoList(nos, labelNote) {
      if (!nos || !nos.length) {
        if (statusEl) statusEl.textContent = "⚠️ 表示するNOが見つかりません（例: 1-5,10,372-375 のように入力してください）";
        return;
      }
      if (statusEl) statusEl.textContent = "⏳ 指定された " + nos.length + " 件のNOを読み込み中…";
      loadEntriesForSerialNosP148(nos, bundle).then(function (entries) {
        ensureCardsRenderedForEntries(entries);
        var setMap = {};
        nos.forEach(function (n) { setMap[n] = true; });
        uiState.viewNoSet = setMap;
        focusedPageNo = null;
        applyListView();
        if (statusEl && labelNote) {
          statusEl.textContent = "🔎 " + labelNote + "（" + entries.length + "件を表示中）｜「今回分のみ」で今回の添付データ表示に戻ります";
        }
      });
    }

    if (applyViewNoBtn && viewNoInp) {
      applyViewNoBtn.onclick = function () {
        var maxN = getMaxSerialNoNow();
        var nos = parseNoSelectionP148(viewNoInp.value, maxN);
        applyDisplayNoList(nos, "指定NO（" + viewNoInp.value.trim() + "）");
      };
      viewNoInp.onkeydown = function (ev) {
        if (ev && ev.key === "Enter") { ev.preventDefault(); applyViewNoBtn.click(); }
      };
    }
    if (viewAllNoBtn) {
      viewAllNoBtn.onclick = function () {
        var maxN = getMaxSerialNoNow();
        listArchiveRecords().then(function (arcList) {
          var arcByNo = buildArchiveSerialMapP148(arcList, bundle);
          var cat = readNoCatalogP148();
          var nos = [];
          var seen = {};
          for (var n = 1; n <= maxN; n++) {
            var inCur = bundle.pages.some(function (e) { return Number(e.serialNo || e.pageNo) === n; });
            if (inCur || arcByNo[n] || cat[n]) {
              if (!seen[n]) { seen[n] = true; nos.push(n); }
            }
          }
          if (viewNoInp) viewNoInp.value = "1-" + maxN;
          applyDisplayNoList(nos, "全NO表示（保存済み＋今回分 NO1〜" + maxN + "）");
        });
      };
    }
    if (viewCurOnlyBtn) {
      viewCurOnlyBtn.onclick = function () {
        uiState.viewNoSet = null;
        focusedPageNo = null;
        if (viewNoInp) viewNoInp.value = "";
        applyListView();
      };
    }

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

    // Phase 139: 固定ヘッダーの高さ実測同期（トップバーと重ならないように自動調整）
    function syncStickyOffset() {
      try {
        var topSticky = _v23Doc.querySelector(".v14-p139-top-sticky");
        var h = topSticky ? Math.ceil(topSticky.getBoundingClientRect().height) : 0;
        sec.style.setProperty("--v23-sticky-top", (h > 0 ? h : 0) + "px");
      } catch (_) { void _; }
    }
    syncStickyOffset();
    setTimeout(syncStickyOffset, 120);
    try {
      var _v23Win = _v23Doc.defaultView || window;
      if (_v23Win && _v23Win.addEventListener) _v23Win.addEventListener("resize", syncStickyOffset);
    } catch (_) { void _; }

    // 固定枠コンパクト切替
    var deckToggleBtn = sec.querySelector("[data-v23-p139-toggle-deck='1']");
    var stickyDeckEl = sec.querySelector(".v23-p139-sticky-deck");
    if (deckToggleBtn && stickyDeckEl) {
      deckToggleBtn.onclick = function () {
        var isComp = stickyDeckEl.classList.toggle("is-compact");
        deckToggleBtn.textContent = isComp ? "📌 固定枠をひらく" : "📌 固定枠をコンパクト化";
      };
    }

    // Phase 148: NO指定 複数印刷＆PDF保存（過去NO・範囲・単独・とびとび・全範囲すべて対応）
    var selectedPrintNoMap = {};
    var rangeInp = sec.querySelector("[data-v23-p139-range='1']");
    var applyRangeBtn = sec.querySelector("[data-v23-p139-apply-range='1']");
    var selVisBtn = sec.querySelector("[data-v23-p139-sel-visible='1']");
    var selClrBtn = sec.querySelector("[data-v23-p139-sel-clear='1']");
    var prSelBtn = sec.querySelector("[data-v23-print-selected='1']");
    var pdfSelBtn = sec.querySelector("[data-v23-pdf-selected='1']");

    function getSelectedSerialNosList() {
      var list = Object.keys(selectedPrintNoMap).filter(function (k) { return !!selectedPrintNoMap[k]; }).map(Number).filter(function (n) { return isFinite(n) && n >= 1; }).sort(function (a, b) { return a - b; });
      if (!list.length && rangeInp && rangeInp.value.trim()) {
        var nums = parseNoSelectionP148(rangeInp.value, getMaxSerialNoNow());
        if (nums.length) {
          nums.forEach(function (n) { selectedPrintNoMap[n] = true; });
          syncPickCheckboxes();
          list = nums;
        }
      }
      return list;
    }

    function syncPickCheckboxes() {
      sec.querySelectorAll("[data-v23-p139-pick]").forEach(function (ck) {
        var sn = Number(ck.getAttribute("data-v23-p139-pick-no") || ck.getAttribute("data-v23-p139-pick"));
        ck.checked = !!selectedPrintNoMap[sn];
      });
      var cnt = Object.keys(selectedPrintNoMap).filter(function (k) { return !!selectedPrintNoMap[k]; }).length;
      if (prSelBtn) prSelBtn.textContent = "🖨️ 指定NOを複数印刷（" + cnt + "枚）";
      if (pdfSelBtn) pdfSelBtn.textContent = "📄 指定NOをPDF保存（" + cnt + "枚）";
    }

    sec.addEventListener("change", function (ev) {
      var ck = ev && ev.target && ev.target.closest ? ev.target.closest("[data-v23-p139-pick]") : null;
      if (!ck) return;
      var sn = Number(ck.getAttribute("data-v23-p139-pick-no") || ck.getAttribute("data-v23-p139-pick"));
      if (ck.checked) selectedPrintNoMap[sn] = true; else delete selectedPrintNoMap[sn];
      syncPickCheckboxes();
    });

    if (applyRangeBtn && rangeInp) {
      applyRangeBtn.onclick = function () {
        var nums = parseNoSelectionP148(rangeInp.value, getMaxSerialNoNow());
        selectedPrintNoMap = {};
        nums.forEach(function (n) { selectedPrintNoMap[n] = true; });
        syncPickCheckboxes();
      };
    }
    if (selVisBtn) {
      selVisBtn.onclick = function () {
        sec.querySelectorAll("[data-v23-page-card]").forEach(function (card) {
          if (card.getAttribute("data-v23-p137-hidden") === "1") return;
          var sn = Number(card.getAttribute("data-v23-serial-no") || card.getAttribute("data-v23-page-card"));
          if (sn) selectedPrintNoMap[sn] = true;
        });
        syncPickCheckboxes();
      };
    }
    if (selClrBtn) {
      selClrBtn.onclick = function () {
        selectedPrintNoMap = {};
        if (rangeInp) rangeInp.value = "";
        syncPickCheckboxes();
      };
    }
    if (prSelBtn) {
      prSelBtn.onclick = function () {
        var nos = getSelectedSerialNosList();
        if (!nos.length) {
          if (rangeInp) {
            rangeInp.focus();
            rangeInp.style.borderColor = "#facc15";
          }
          if (statusEl) statusEl.textContent = "⚠️ 印刷するNOをチェックするか、NO範囲（例: 1-3,5,372-375）を入力してください";
          return;
        }
        loadEntriesForSerialNosP148(nos, bundle).then(function (picked) {
          if (!picked.length) return;
          printMultiPageSheets(Object.assign({}, bundle, { pages: picked, evaluatedCount: picked.length }), bundle.parentResult, { selectedPages: picked.map(function (e) { return e.serialNo || e.pageNo; }) });
        });
      };
    }
    if (pdfSelBtn) {
      pdfSelBtn.onclick = function () {
        var nos = getSelectedSerialNosList();
        if (!nos.length) {
          if (rangeInp) {
            rangeInp.focus();
            rangeInp.style.borderColor = "#facc15";
          }
          if (statusEl) statusEl.textContent = "⚠️ PDF保存するNOをチェックするか、NO範囲（例: 1-3,5,372-375）を入力してください";
          return;
        }
        loadEntriesForSerialNosP148(nos, bundle).then(function (picked) {
          if (!picked.length) return;
          downloadCombinedMultiPagePdf(Object.assign({}, bundle, { pages: picked, evaluatedCount: picked.length }), { selectedPages: picked.map(function (e) { return e.serialNo || e.pageNo; }) });
        });
      };
    }

    // 各ページカードの「← 戻る」ボタン（委譲で再評価後の新カードにも対応）
    sec.addEventListener("click", function (ev) {
      var backBtn = ev && ev.target && ev.target.closest ? ev.target.closest("[data-v23-card-back]") : null;
      if (!backBtn) return;
      ev.preventDefault();
      if (focusedPageNo !== null) {
        focusedPageNo = null;
        applyListView();
      }
      try {
        var _w = _v23Doc.defaultView || window;
        if (_w && typeof _w.scrollTo === "function") _w.scrollTo({ top: 0, behavior: "smooth" });
      } catch (_) { void _; }
    });

    // Phase 166: 印刷・PDFレイアウト切替（🏠 保護者・家庭向け ／ 📄 標準 ／ 🏫 教員・学校提出向け）
    var mpBarP166 = sec.querySelector("[data-v23-p139-mprint-bar='1']");
    if (mpBarP166 && !mpBarP166.querySelector("[data-v23-p166-layout-mode='1']")) {
      var lDoc = mpBarP166.ownerDocument || document;
      var lWrap = lDoc.createElement("label");
      lWrap.style.cssText = "display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:800;color:#fde68a;";
      var lSpan = lDoc.createElement("span");
      lSpan.textContent = "🖨️ レイアウト：";
      var lSel = lDoc.createElement("select");
      lSel.setAttribute("data-v23-p166-layout-mode", "1");
      lSel.setAttribute("data-v23-p137-ui", "1");
      lSel.style.cssText = "padding:5px 8px;border-radius:7px;border:1.5px solid #facc15;background:#0f172a;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;";
      var layoutOpts = [
        { v: "family", t: "🏠 保護者・家庭向け（声かけ＆サイン欄）" },
        { v: "standard", t: "📄 標準（シンプル）" }
      ];
      if (!isHomeStudyEditionP166()) {
        layoutOpts.push({ v: "teacher", t: "🏫 教員・学校提出向け（到達規準＆所見欄）" });
      }
      var curLayout = getPrintLayoutModeP166();
      layoutOpts.forEach(function (it) {
        var op = lDoc.createElement("option");
        op.value = it.v;
        op.textContent = it.t;
        if (it.v === curLayout) op.selected = true;
        lSel.appendChild(op);
      });
      lSel.onchange = function () {
        setPrintLayoutModeP166(lSel.value);
      };
      lWrap.appendChild(lSpan);
      lWrap.appendChild(lSel);
      mpBarP166.appendChild(lWrap);
    }

    // Phase 165: 教科別クイック絞り込みチップ・次のえらび待ちへ移動・教科一括変更＆再評価
    var subjChipsHost = sec.querySelector("[data-v23-p165-subj-chips='1']");
    var nextNeedBtn = sec.querySelector("[data-v23-p165-next-need='1']");
    var bulkBarHost = sec.querySelector("[data-v23-p165-bulk-bar='1']");

    function isEntryNeedSubjP165(e) {
      if (!e) return false;
      var avail = getAvailableSubjects();
      var s = e.subject || (e.evalResult && e.evalResult.subject) || "";
      return !!e.needsSubjectConfirm || !s || avail.indexOf(s) < 0 || s === "情報・総合・その他";
    }

    function updateNextNeedBtnP165() {
      if (!nextNeedBtn) return;
      var remain = 0;
      for (var i = 0; i < bundle.pages.length; i++) {
        if (isEntryNeedSubjP165(bundle.pages[i])) remain++;
      }
      if (remain > 0) {
        nextNeedBtn.disabled = false;
        nextNeedBtn.textContent = "⏭️ 次のえらび待ちへ（残" + remain + "P）";
        nextNeedBtn.style.opacity = "1";
      } else {
        nextNeedBtn.disabled = true;
        nextNeedBtn.textContent = "✅ 全ページ教科選択済み";
        nextNeedBtn.style.opacity = "0.65";
      }
    }

    function renderSubjectQuickChipsP165() {
      if (!subjChipsHost) return;
      var doc = subjChipsHost.ownerDocument || document;
      while (subjChipsHost.firstChild) subjChipsHost.removeChild(subjChipsHost.firstChild);
      var lbl = doc.createElement("span");
      lbl.style.cssText = "font-size:12.5px;font-weight:900;color:#bae6fd;";
      lbl.textContent = "📚 教科でしぼりこみ：";
      subjChipsHost.appendChild(lbl);

      function makeChip(key, label, isWarn) {
        var on = uiState.subjectFilter === key;
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.setAttribute("data-v23-p165-subj-chip", key || "ALL");
        btn.setAttribute("data-v23-p137-ui", "1");
        btn.style.cssText =
          "padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800;cursor:pointer;border:1.5px solid " +
          (on ? "#fde047" : (isWarn ? "#f59e0b" : "#475569")) +
          ";background:" +
          (on ? "#0284c7" : (isWarn ? "rgba(120,53,15,.55)" : "#1e293b")) +
          ";color:" +
          (on ? "#ffffff" : (isWarn ? "#fef08a" : "#e2e8f0")) + ";";
        btn.textContent = label;
        btn.onclick = function () {
          uiState.subjectFilter = (uiState.subjectFilter === key && key !== "") ? "" : key;
          focusedPageNo = null;
          renderSubjectQuickChipsP165();
          applyListView();
        };
        subjChipsHost.appendChild(btn);
      }

      makeChip("", "すべて（" + bundle.pages.length + "P）", false);
      var bdNow = computeBreakdown(bundle.pages);
      for (var bi = 0; bi < bdNow.length; bi++) {
        var item = bdNow[bi];
        var isNeed = item.subject === "教科：えらび待ち";
        makeChip(isNeed ? "__NEED__" : item.subject, item.subject + "（" + item.count + "P）", isNeed);
      }
    }

    if (nextNeedBtn) {
      nextNeedBtn.onclick = function () {
        var needList = bundle.pages.filter(isEntryNeedSubjP165);
        if (!needList.length) {
          updateNextNeedBtnP165();
          return;
        }
        var curPno = Number(focusedPageNo || activePageNo || 0);
        var nextEnt = needList.find(function (e) { return Number(e.pageNo) > curPno; }) || needList[0];
        focusedPageNo = Number(nextEnt.pageNo);
        applyListView();
        var card = sec.querySelector("[data-v23-page-card='" + nextEnt.pageNo + "']");
        if (card) {
          if (typeof card.scrollIntoView === "function") {
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          var subjSel = card.querySelector("[data-v23-page-subj]");
          if (subjSel && typeof subjSel.focus === "function") {
            setTimeout(function () { subjSel.focus(); }, 30);
          }
        }
      };
    }

    if (bulkBarHost) {
      var bDoc = bulkBarHost.ownerDocument || document;
      while (bulkBarHost.firstChild) bulkBarHost.removeChild(bulkBarHost.firstChild);

      var bLbl = bDoc.createElement("span");
      bLbl.style.cssText = "font-size:12.5px;font-weight:900;color:#fef08a;";
      bLbl.textContent = "⚡ 教科を一括変更＆再評価：";
      bulkBarHost.appendChild(bLbl);

      var bSel = bDoc.createElement("select");
      bSel.setAttribute("data-v23-p165-bulk-subj", "1");
      bSel.setAttribute("data-v23-p137-ui", "1");
      bSel.style.cssText = "padding:5px 9px;border-radius:7px;border:1.5px solid #facc15;background:#0f172a;color:#f8fafc;font-size:12.5px;font-weight:800;cursor:pointer;";
      var opt0 = bDoc.createElement("option");
      opt0.value = "";
      opt0.textContent = "── 反映する教科を選択 ──";
      bSel.appendChild(opt0);
      var allSubjs = getAvailableSubjects();
      for (var si = 0; si < allSubjs.length; si++) {
        var op = bDoc.createElement("option");
        op.value = allSubjs[si];
        op.textContent = allSubjs[si];
        bSel.appendChild(op);
      }
      bulkBarHost.appendChild(bSel);

      var btnBulkSel = bDoc.createElement("button");
      btnBulkSel.type = "button";
      btnBulkSel.setAttribute("data-v23-p165-bulk-apply-sel", "1");
      btnBulkSel.setAttribute("data-v23-p137-ui", "1");
      btnBulkSel.style.cssText = "padding:5px 10px;border-radius:7px;border:1.5px solid #facc15;background:#b45309;color:#fff;font-size:12px;font-weight:800;cursor:pointer;";
      btnBulkSel.textContent = "チェック済みNOへ反映";
      bulkBarHost.appendChild(btnBulkSel);

      var btnBulkVis = bDoc.createElement("button");
      btnBulkVis.type = "button";
      btnBulkVis.setAttribute("data-v23-p165-bulk-apply-vis", "1");
      btnBulkVis.setAttribute("data-v23-p137-ui", "1");
      btnBulkVis.style.cssText = "padding:5px 10px;border-radius:7px;border:1.5px solid #38bdf8;background:#0369a1;color:#fff;font-size:12px;font-weight:800;cursor:pointer;";
      btnBulkVis.textContent = "表示中ページへ反映";
      bulkBarHost.appendChild(btnBulkVis);

      var bMsg = bDoc.createElement("span");
      bMsg.setAttribute("data-v23-p165-bulk-msg", "1");
      bMsg.style.cssText = "font-size:12px;font-weight:700;color:#86efac;";
      bulkBarHost.appendChild(bMsg);

      function runBulkFromUi(mode) {
        var chosen = bSel.value;
        if (!chosen) {
          bMsg.style.color = "#fde68a";
          bMsg.textContent = "⚠️ 先に反映する教科を選んでください";
          if (typeof bSel.focus === "function") bSel.focus();
          return;
        }
        var targetPageNos = [];
        if (mode === "selected") {
          var selNos = getSelectedSerialNosList();
          var selMap = {};
          selNos.forEach(function (n) { selMap[n] = true; });
          bundle.pages.forEach(function (e) {
            var sn = Number(e.serialNo) || Number(e.pageNo);
            if (selMap[sn]) targetPageNos.push(Number(e.pageNo));
          });
          if (!targetPageNos.length) {
            bMsg.style.color = "#fde68a";
            bMsg.textContent = "⚠️ 今回分のNOがチェックされていません（「表示中NOを全選択」か個別チェック後に押してください）";
            return;
          }
        } else {
          sec.querySelectorAll("[data-v23-page-card]").forEach(function (card) {
            if (card.getAttribute("data-v23-p137-hidden") === "1") return;
            var pno = Number(card.getAttribute("data-v23-page-card"));
            if (pno) targetPageNos.push(pno);
          });
          if (!targetPageNos.length) {
            bMsg.style.color = "#fde68a";
            bMsg.textContent = "⚠️ 表示中のページがありません";
            return;
          }
        }
        var res = bulkApplySubjectP165(bundle, targetPageNos, chosen, sec);
        if (res.ok) {
          bMsg.style.color = "#86efac";
          bMsg.textContent = "✅ " + res.updatedCount + "ページを「" + chosen + "」で一括再評価しました（平均ランク R" + res.avgRank + "）";
        } else {
          bMsg.style.color = "#fca5a5";
          bMsg.textContent = "⚠️ 一括再評価の対象がありませんでした";
        }
      }

      btnBulkSel.onclick = function () { runBulkFromUi("selected"); };
      btnBulkVis.onclick = function () { runBulkFromUi("visible"); };
    }

    sec._p165RefreshSubjectUx = function () {
      renderSubjectQuickChipsP165();
      updateNextNeedBtnP165();
      applyListView();
    };

    if (resetBtn) {
      var _origResetClick = resetBtn.onclick;
      resetBtn.onclick = function () {
        if (typeof _origResetClick === "function") _origResetClick();
        renderSubjectQuickChipsP165();
        updateNextNeedBtnP165();
      };
    }

    bindCardButtons(sec, bundle);
    syncPickCheckboxes();
    renderSubRow();
    renderSubjectQuickChipsP165();
    updateNextNeedBtnP165();
    applyListView();
    sec._p137ApplyListView = applyListView;
/* === PHASE204_POPUP_START === */
    // Phase 204: 評価レポート最前面の「1ページ専用ポップアップ」（次に進む・表示中1枚のみ印刷/PDF保存）
    (function setupPhase204SinglePagePopup() {
      var popDoc = _v23Doc;
      var popWin = (popDoc && popDoc.defaultView) || window;
      var p204State = {
        open: false,
        index: 0,
        overlay: null,
        stage: null,
        mountedCard: null,
        placeholder: null,
        posPill: null,
        subInfo: null,
        btnPrev: null,
        btnNext: null,
        btnPrevFoot: null,
        btnNextFoot: null,
        btnPrint: null,
        btnPdf: null
      };

      function getOrderedEntriesP204() {
        var arr = [];
        if (bundle && Array.isArray(bundle.pages)) {
          for (var i = 0; i < bundle.pages.length; i++) {
            if (bundle.pages[i]) arr.push(bundle.pages[i]);
          }
        }
        return arr;
      }

      function restoreMountedCardP204() {
        try {
          var liveCard = (p204State.stage && p204State.stage.querySelector("[data-v23-page-card]")) || p204State.mountedCard;
          if (liveCard && p204State.placeholder && p204State.placeholder.parentNode) {
            p204State.placeholder.parentNode.replaceChild(liveCard, p204State.placeholder);
          }
        } catch (err) { void err; }
        p204State.mountedCard = null;
        p204State.placeholder = null;
        if (p204State.stage) v23Clear(p204State.stage);
      }

      function closeSinglePopupP204() {
        restoreMountedCardP204();
        p204State.open = false;
        if (p204State.keyHandler && popWin && typeof popWin.removeEventListener === "function") {
          try { popWin.removeEventListener("keydown", p204State.keyHandler, true); } catch (err) { void err; }
        }
        p204State.keyHandler = null;
        if (p204State.overlay && p204State.overlay.parentNode) {
          p204State.overlay.parentNode.removeChild(p204State.overlay);
        }
        p204State.overlay = null;
      }

      function renderIndexInPopupP204(targetIdx) {
        var entries = getOrderedEntriesP204();
        if (!entries.length) {
          closeSinglePopupP204();
          return;
        }
        var idx = Math.max(0, Math.min(entries.length - 1, Number(targetIdx) || 0));
        p204State.index = idx;
        var ent = entries[idx];
        var pno = Number(ent.pageNo) || (idx + 1);
        var sno = Number(ent.serialNo) || pno;

        restoreMountedCardP204();

        var card = listEl ? listEl.querySelector("[data-v23-page-card='" + pno + "']") : null;
        if (card && card.parentNode && p204State.stage) {
          var ph = popDoc.createElement("div");
          ph.setAttribute("data-v23-p204-placeholder", String(pno));
          ph.style.display = "none";
          card.parentNode.replaceChild(ph, card);
          card.removeAttribute("data-v23-p137-hidden");
          p204State.stage.appendChild(card);
          p204State.mountedCard = card;
          p204State.placeholder = ph;
          p204State.stage.scrollTop = 0;
        }

        if (p204State.posPill) {
          p204State.posPill.textContent = (idx + 1) + " / " + entries.length + " ページ（NO" + sno + "）";
        }
        if (p204State.subInfo) {
          var subjLabel = ent.subject || (ent.evalResult && ent.evalResult.subject) || "教科：えらび待ち";
          p204State.subInfo.textContent = "教科：" + subjLabel;
        }
        var atStart = idx <= 0;
        var atEnd = idx >= entries.length - 1;
        if (p204State.btnPrev) p204State.btnPrev.disabled = atStart;
        if (p204State.btnPrevFoot) p204State.btnPrevFoot.disabled = atStart;
        if (p204State.btnNext) {
          p204State.btnNext.disabled = atEnd;
          p204State.btnNext.textContent = atEnd ? "✅ 最後のページです" : "➡ 次に進む（" + (idx + 2) + "/" + entries.length + "）";
        }
        if (p204State.btnNextFoot) {
          p204State.btnNextFoot.disabled = atEnd;
          p204State.btnNextFoot.textContent = atEnd ? "✅ 最後のページです" : "➡ 次に進む（次の1ページへ）";
        }
        if (p204State.btnPrint) p204State.btnPrint.textContent = "🖨️ NO" + sno + "だけ印刷（1枚）";
        if (p204State.btnPdf) p204State.btnPdf.textContent = "📄 NO" + sno + "だけPDF保存（1枚）";
        if (p204State.subjSel) {
          var curSubjVal = ent.subject || (ent.evalResult && ent.evalResult.subject) || "";
          p204State.subjSel.value = (getAvailableSubjects().indexOf(curSubjVal) >= 0) ? curSubjVal : "";
        }
        if (typeof p204State.syncAnnotUi === "function") {
          p204State.syncAnnotUi(sno);
        }

        try { syncActivePageUi(pno); } catch (err) { void err; }
      }

      function openSinglePopupP204(startPageNo) {
        var entries = getOrderedEntriesP204();
        if (!entries.length || !popDoc || !popDoc.body) return;
        var startIdx = 0;
        if (startPageNo) {
          for (var i = 0; i < entries.length; i++) {
            if (Number(entries[i].pageNo) === Number(startPageNo)) { startIdx = i; break; }
          }
        }
        if (p204State.open && p204State.overlay && p204State.overlay.parentNode) {
          renderIndexInPopupP204(startIdx);
          return;
        }
        var oldOv = popDoc.getElementById("v23-p204-single-popup");
        if (oldOv && oldOv.parentNode) oldOv.parentNode.removeChild(oldOv);

        var ov = popDoc.createElement("div");
        ov.id = "v23-p204-single-popup";
        ov.className = "v23-p204-overlay";
        ov.setAttribute("data-v23-p204-single-popup", "1");

        var shell = popDoc.createElement("div");
        shell.className = "v23-p204-shell";

        var topbar = popDoc.createElement("div");
        topbar.className = "v23-p204-topbar";
        topbar.setAttribute("data-sl-p135-own", "1");

        var titleWrap = popDoc.createElement("div");
        titleWrap.className = "v23-p204-title";
        var titleTxt = popDoc.createElement("span");
        titleTxt.textContent = "📖 1ページ専用 評価レポート";
        var posPill = popDoc.createElement("span");
        posPill.className = "v23-p204-pos-pill";
        posPill.setAttribute("data-v23-p204-pos", "1");
        var subInfo = popDoc.createElement("span");
        subInfo.style.cssText = "font-size:15px;font-weight:800;color:#e0f2fe;";
        var quickSubjSel = popDoc.createElement("select");
        quickSubjSel.setAttribute("data-v23-p211-pop-subj", "1");
        quickSubjSel.title = "ポップアップから直接教科を選んで再評価";
        quickSubjSel.style.cssText = "padding:5px 9px;border-radius:8px;border:2px solid #fef08a;background:#1e3a8a;color:#ffffff;font-size:13.5px;font-weight:900;cursor:pointer;";
        var qsOpt0 = popDoc.createElement("option");
        qsOpt0.value = "";
        qsOpt0.textContent = "📚 教科を選んで再評価";
        quickSubjSel.appendChild(qsOpt0);
        getAvailableSubjects().forEach(function (sb) {
          var o = popDoc.createElement("option");
          o.value = sb;
          o.textContent = sb;
          quickSubjSel.appendChild(o);
        });
        quickSubjSel.onchange = function () {
          var chosen = quickSubjSel.value;
          if (!chosen) return;
          var curCard = p204State.stage && p204State.stage.querySelector("[data-v23-page-card]");
          var cardSel = curCard && (curCard.querySelector("[data-v23-page-subj]") || curCard.querySelector(".v14-p132n-main-subj-select"));
          if (cardSel) {
            cardSel.value = chosen;
            if (typeof cardSel.onchange === "function") cardSel.onchange();
            else cardSel.dispatchEvent(new Event("change", { bubbles: true }));
          }
        };
        titleWrap.appendChild(titleTxt);
        titleWrap.appendChild(posPill);
        titleWrap.appendChild(subInfo);
        titleWrap.appendChild(quickSubjSel);

        var actions = popDoc.createElement("div");
        actions.className = "v23-p204-actions";

        function mkPopBtn(cls, label, attrName) {
          var b = popDoc.createElement("button");
          b.type = "button";
          b.className = "v23-p204-btn " + cls;
          b.setAttribute(attrName, "1");
          b.textContent = label;
          return b;
        }

        var btnPrev = mkPopBtn("v23-p204-btn-prev", "⬅ 前のページ", "data-v23-p204-prev");
        var btnNext = mkPopBtn("v23-p204-btn-next", "➡ 次に進む", "data-v23-p204-next");
        var btnPrint = mkPopBtn("v23-p204-btn-print", "🖨️ このページだけ印刷（1枚）", "data-v23-p204-print-cur");
        var btnPdf = mkPopBtn("v23-p204-btn-pdf", "📄 このページだけPDF保存（1枚）", "data-v23-p204-pdf-cur");
        var btnClose = mkPopBtn("v23-p204-btn-close", "✕ とじて一覧を見る", "data-v23-p204-close");

        actions.appendChild(btnPrev);
        actions.appendChild(btnNext);
        actions.appendChild(btnPrint);
        actions.appendChild(btnPdf);
        actions.appendChild(btnClose);
        topbar.appendChild(titleWrap);
        topbar.appendChild(actions);

        var stage = popDoc.createElement("div");
        stage.className = "v23-p204-stage";
        stage.setAttribute("data-v23-p204-stage", "1");

        var annotBar = popDoc.createElement("div");
        annotBar.setAttribute("data-v23-p211-annot-bar", "1");
        annotBar.setAttribute("data-sl-p135-own", "1");
        annotBar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 14px;background:#fefce8;border-top:2px solid #fde047;";
        var btnFav = popDoc.createElement("button");
        btnFav.type = "button";
        btnFav.setAttribute("data-v23-p211-fav-btn", "1");
        var btnRev = popDoc.createElement("button");
        btnRev.type = "button";
        btnRev.setAttribute("data-v23-p211-rev-btn", "1");
        var memoInp = popDoc.createElement("input");
        memoInp.type = "text";
        memoInp.setAttribute("data-v23-p211-memo-inp", "1");
        memoInp.placeholder = "📝 ひとこと振り返りメモ（例：計算ミスに気づけた・次は図も書く）";
        memoInp.style.cssText = "flex:1;min-width:220px;padding:6px 10px;border-radius:8px;border:2px solid #cbd5e1;background:#fff;color:#0f172a;font-size:13.5px;font-weight:700;";
        var btnMemoSave = popDoc.createElement("button");
        btnMemoSave.type = "button";
        btnMemoSave.setAttribute("data-v23-p211-memo-save", "1");
        btnMemoSave.textContent = "💾 メモ保存";
        btnMemoSave.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #0284c7;background:#0284c7;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
        var annotMsg = popDoc.createElement("span");
        annotMsg.style.cssText = "font-size:12.5px;font-weight:900;color:#047857;";
        var btnRes = popDoc.createElement("button");
        btnRes.type = "button";
        btnRes.setAttribute("data-v23-p212-resolved-btn", "1");
        annotBar.appendChild(btnFav);
        annotBar.appendChild(btnRev);
        annotBar.appendChild(btnRes);
        annotBar.appendChild(memoInp);
        annotBar.appendChild(btnMemoSave);
        annotBar.appendChild(annotMsg);

        function currentPopupSerial() {
          var listNow = getOrderedEntriesP204();
          var eNow = listNow[p204State.index];
          return eNow ? (Number(eNow.serialNo) || Number(eNow.pageNo) || 1) : 0;
        }
        function syncAnnotUi(snoTarget) {
          var an = p211GetAnnotation(snoTarget);
          btnFav.textContent = an.favorite ? "⭐ お気に入り済み" : "☆ お気に入り";
          btnFav.style.cssText = "padding:6px 11px;border-radius:8px;font-size:13px;font-weight:900;cursor:pointer;border:2px solid #eab308;" + (an.favorite ? "background:#eab308;color:#fff;" : "background:#fff;color:#a16207;");
          btnRev.textContent = an.needsReview ? "🔍 要確認 ON" : "🔍 要確認";
          btnRev.style.cssText = "padding:6px 11px;border-radius:8px;font-size:13px;font-weight:900;cursor:pointer;border:2px solid #ef4444;" + (an.needsReview ? "background:#ef4444;color:#fff;" : "background:#fff;color:#b91c1c;");
          btnRes.textContent = an.resolved ? "✅ 克服済" : "⬜ やり直し完了";
          btnRes.style.cssText = "padding:6px 11px;border-radius:8px;font-size:13px;font-weight:900;cursor:pointer;border:2px solid #10b981;" + (an.resolved ? "background:#10b981;color:#fff;" : "background:#fff;color:#047857;");
          memoInp.value = an.memo || "";
          annotMsg.textContent = "";
        }
        btnFav.onclick = function () {
          var sn = currentPopupSerial();
          var cur = p211GetAnnotation(sn);
          p211SetAnnotation(sn, { favorite: !cur.favorite });
          syncAnnotUi(sn);
        };
        btnRev.onclick = function () {
          var sn = currentPopupSerial();
          var cur = p211GetAnnotation(sn);
          p211SetAnnotation(sn, { needsReview: !cur.needsReview });
          syncAnnotUi(sn);
        };
        btnRes.onclick = function () {
          var sn = currentPopupSerial();
          var cur = p211GetAnnotation(sn);
          p211SetAnnotation(sn, { resolved: !cur.resolved });
          syncAnnotUi(sn);
        };
        function saveMemoNow() {
          var sn = currentPopupSerial();
          p211SetAnnotation(sn, { memo: memoInp.value });
          annotMsg.textContent = "✅ 保存しました";
        }
        btnMemoSave.onclick = saveMemoNow;
        memoInp.onblur = saveMemoNow;
        memoInp.onkeydown = function (ev) {
          if (ev && ev.key === "Enter") {
            ev.preventDefault();
            saveMemoNow();
          }
        };

        var footbar = popDoc.createElement("div");
        footbar.className = "v23-p204-footbar";
        footbar.setAttribute("data-sl-p135-own", "1");
        var footNote = popDoc.createElement("div");
        footNote.style.cssText = "font-size:14px;font-weight:800;color:#334155;";
        footNote.textContent = "💡 ←/→キーでページ切替・Escでとじる。表示中の1ページだけを印刷・PDF保存できます。";
        var footBtns = popDoc.createElement("div");
        footBtns.className = "v23-p204-actions";
        var btnPrevFoot = mkPopBtn("v23-p204-btn-prev", "⬅ 前のページ", "data-v23-p204-prev-foot");
        var btnNextFoot = mkPopBtn("v23-p204-btn-next", "➡ 次に進む（次の1ページへ）", "data-v23-p204-next-foot");
        footBtns.appendChild(btnPrevFoot);
        footBtns.appendChild(btnNextFoot);
        footbar.appendChild(footNote);
        footbar.appendChild(footBtns);

        shell.appendChild(topbar);
        shell.appendChild(stage);
        shell.appendChild(annotBar);
        shell.appendChild(footbar);
        ov.appendChild(shell);
        popDoc.body.appendChild(ov);

        p204State.open = true;
        p204State.overlay = ov;
        p204State.stage = stage;
        p204State.posPill = posPill;
        p204State.subInfo = subInfo;
        p204State.btnPrev = btnPrev;
        p204State.btnNext = btnNext;
        p204State.btnPrevFoot = btnPrevFoot;
        p204State.btnNextFoot = btnNextFoot;
        p204State.btnPrint = btnPrint;
        p204State.btnPdf = btnPdf;
        p204State.subjSel = quickSubjSel;
        p204State.syncAnnotUi = syncAnnotUi;

        function goPrev() { renderIndexInPopupP204(p204State.index - 1); }
        function goNext() { renderIndexInPopupP204(p204State.index + 1); }
        var p211KeyHandler = function (ev) {
          if (!p204State.open || !ev) return;
          var t = ev.target;
          var tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
          if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
            if (ev.key === "Escape") {
              try { t.blur(); } catch (err) { void err; }
            }
            return;
          }
          if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            goPrev();
          } else if (ev.key === "ArrowRight") {
            ev.preventDefault();
            goNext();
          } else if (ev.key === "Escape") {
            ev.preventDefault();
            if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
            if (typeof ev.stopPropagation === "function") ev.stopPropagation();
            closeSinglePopupP204();
          }
        };
        if (p204State.keyHandler && popWin && typeof popWin.removeEventListener === "function") {
          try { popWin.removeEventListener("keydown", p204State.keyHandler, true); } catch (err) { void err; }
        }
        p204State.keyHandler = p211KeyHandler;
        if (popWin && typeof popWin.addEventListener === "function") {
          popWin.addEventListener("keydown", p211KeyHandler, true);
        }
        btnPrev.onclick = goPrev;
        btnPrevFoot.onclick = goPrev;
        btnNext.onclick = goNext;
        btnNextFoot.onclick = goNext;
        btnClose.onclick = closeSinglePopupP204;

        btnPrint.onclick = function () {
          var entriesNow = getOrderedEntriesP204();
          var curEnt = entriesNow[p204State.index];
          if (!curEnt) return;
          printMultiPageSheets(Object.assign({}, bundle, { pages: [curEnt], evaluatedCount: 1 }), bundle.parentResult, { onlyPageNo: curEnt.pageNo });
        };
        btnPdf.onclick = function () {
          var entriesNow = getOrderedEntriesP204();
          var curEnt = entriesNow[p204State.index];
          if (!curEnt) return;
          downloadCombinedMultiPagePdf(Object.assign({}, bundle, { pages: [curEnt], evaluatedCount: 1 }), { onlyPageNo: curEnt.pageNo });
        };

        renderIndexInPopupP204(startIdx);
      }

      // 一覧側の操作バーに「1ページ専用ポップアップを開く」ボタンを追加＆固定枠を初期コンパクト化
      var deckElP204 = sec.querySelector(".v23-p139-sticky-deck");
      var btnBarP204 = deckElP204 ? deckElP204.querySelector("[data-v23-print-current='1']") : null;
      if (btnBarP204 && btnBarP204.parentNode && !sec.querySelector("[data-v23-p204-open-btn='1']")) {
        var openPopBtn = popDoc.createElement("button");
        openPopBtn.type = "button";
        openPopBtn.setAttribute("data-v23-p204-open-btn", "1");
        openPopBtn.style.cssText = "padding:9px 15px;border-radius:10px;border:2px solid #fef08a;background:linear-gradient(135deg,#ea580c,#d97706);color:#ffffff;font-weight:900;font-size:14.5px;cursor:pointer;box-shadow:0 3px 8px rgba(217,119,6,.35);";
        openPopBtn.textContent = "📖 1ページ専用ポップアップで開く";
        openPopBtn.onclick = function () { openSinglePopupP204(activePageNo || (bundle.pages[0] && bundle.pages[0].pageNo) || 1); };
        btnBarP204.parentNode.insertBefore(openPopBtn, btnBarP204);
      }

      sec._p204OpenSinglePopup = openSinglePopupP204;
      sec._p204CloseSinglePopup = closeSinglePopupP204;
      sec._p204GetState = function () { return p204State; };
      sec._p204SyncMountedCard = function (entUpdated, newCardEl) {
        if (!p204State.open) return;
        var entriesNow = getOrderedEntriesP204();
        var curEnt = entriesNow[p204State.index];
        if (entUpdated && curEnt && Number(curEnt.pageNo) === Number(entUpdated.pageNo)) {
          if (newCardEl) p204State.mountedCard = newCardEl;
          if (p204State.subInfo) {
            var subjLabel = entUpdated.subject || (entUpdated.evalResult && entUpdated.evalResult.subject) || "教科：えらび待ち";
            p204State.subInfo.textContent = "教科：" + subjLabel;
          }
          if (p204State.subjSel) {
            var sv = entUpdated.subject || (entUpdated.evalResult && entUpdated.evalResult.subject) || "";
            p204State.subjSel.value = (getAvailableSubjects().indexOf(sv) >= 0) ? sv : "";
          }
        }
      };

      // 評価レポート表示時に自動で最前面の1ページ専用ポップアップを開く（E2Eテストで抑止指定時のみ除外）
      var disableAuto = false;
      try {
        disableAuto = !!(popWin && popWin.__SL_DISABLE_P204_AUTO_OPEN);
      } catch (err) { void err; }
      if (!disableAuto && bundle && Array.isArray(bundle.pages) && bundle.pages.length >= 1) {
        setTimeout(function () {
          try {
            if (sec && sec.isConnected && !p204State.open) {
              openSinglePopupP204(activePageNo || (bundle.pages[0] && bundle.pages[0].pageNo) || 1);
            }
          } catch (err) { void err; }
        }, 180);
      }
    })();
/* === PHASE204_POPUP_END === */

    // Phase 141: 教科自動判別・バックグラウンドOCRは停止
  }

  function updatePdfButtonLabels() {
    if (typeof document === "undefined") return;
    var bundle = ensureBundleFallback();
    if (!bundle || !Array.isArray(bundle.pages) || !bundle.pages.length) return;
    var curPno = Number(state.activePageNo) || (bundle.pages[0] && bundle.pages[0].pageNo) || 1;
    var _uDocs = [document];
    try {
      var _utw = window.__SL_REPORT_TAB_WIN;
      if (_utw && !_utw.closed && _utw.document && _utw.document.body) _uDocs.push(_utw.document);
    } catch (_) { void _; }
    var _pdfBtns = [];
    for (var _udi = 0; _udi < _uDocs.length; _udi++) {
      _uDocs[_udi].querySelectorAll("[data-p127-pdf-btn='1']").forEach(function (el) { _pdfBtns.push(el); });
    }
    _pdfBtns.forEach(function (b) {
      b.textContent = "📄 全" + bundle.evaluatedCount + "ページ統合PDF保存";
      if (b.parentNode) {
        var oneBtn = b.parentNode.querySelector("[data-v23-top-single-pdf='1']");
        if (!oneBtn) {
          oneBtn = (b.ownerDocument || document).createElement("button");
          oneBtn.type = "button";
          oneBtn.setAttribute("data-v23-top-single-pdf", "1");
          oneBtn.style.cssText = "margin-right:6px;padding:8px 14px;border-radius:8px;background:#047857;border:1.5px solid #a7f3d0;color:#fff;font-weight:800;cursor:pointer;";
          b.parentNode.insertBefore(oneBtn, b);
        }
        var _topEntP149 = (bundle && Array.isArray(bundle.pages)) ? bundle.pages.filter(function (e) { return e && Number(e.pageNo) === Number(curPno); })[0] : null;
        var _topSerP149 = (_topEntP149 && Number(_topEntP149.serialNo) > 0) ? Number(_topEntP149.serialNo) : curPno;
        oneBtn.textContent = "📄 NO" + _topSerP149 + "だけPDF保存（1枚）";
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
      var rTabDoc = null;
      try {
        var rtw = window.__SL_REPORT_TAB_WIN;
        if (rtw && !rtw.closed && rtw.document && rtw.document.body) rTabDoc = rtw.document;
      } catch (_) { void _; }
      if (rTabDoc && rTabDoc.head) {
        var srcV23St = document.getElementById("v23-p132-style");
        if (srcV23St && !rTabDoc.getElementById("v23-p132-style")) {
          var clV23St = rTabDoc.createElement("style");
          clV23St.id = "v23-p132-style";
          clV23St.textContent = srcV23St.textContent;
          rTabDoc.head.appendChild(clV23St);
        }
      }
      var tabPopBody = rTabDoc ? rTabDoc.getElementById("v14-p74-popup-body") : null;
      var popModal = document.getElementById("v14-p74-eval-popup");
      var popBody = tabPopBody || (popModal ? document.getElementById("v14-p74-popup-body") : null);
      if (popBody) {
        injectScrollReportIntoContainer(popBody, "v23-pop");
      } else {
        var inlWrap = document.getElementById("v14-p75-inline-result-wrap");
        if (inlWrap && inlWrap.getAttribute("data-v14-p136-lite") !== "1") {
          injectScrollReportIntoContainer(inlWrap, "v23-inl");
        }
      }
      if (typeof window !== "undefined") window.__slV23TickInject = tickInject;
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
/* === PHASE207_BTNS_START === */
      if (gBtn && gBtn.parentNode && !document.getElementById("v23-p207-log-btn")) {
        var lb207 = document.createElement("button");
        lb207.type = "button";
        lb207.id = "v23-p207-log-btn";
        lb207.textContent = "📋 提出・重複ログ一覧";
        lb207.style.cssText = "padding:12px 16px;border-radius:10px;background:#0369a1;color:#fff;font-size:15.5px;font-weight:800;cursor:pointer;border:1.5px solid #7dd3fc;";
        lb207.onclick = p207OpenLogModal;
        gBtn.parentNode.appendChild(lb207);
      }
      if (gBtn && gBtn.parentNode && !document.getElementById("v23-p207-del-btn")) {
        var db207 = document.createElement("button");
        db207.type = "button";
        db207.id = "v23-p207-del-btn";
        db207.textContent = "🗑️ 過去の家庭学習を削除";
        db207.style.cssText = "padding:12px 16px;border-radius:10px;background:#b91c1c;color:#fff;font-size:15.5px;font-weight:800;cursor:pointer;border:1.5px solid #fca5a5;";
        db207.onclick = p207OpenDeleteModal;
        gBtn.parentNode.appendChild(db207);
      }
      if (gBtn && gBtn.parentNode && !document.getElementById("v23-p211-portfolio-btn")) {
        var pb211 = document.createElement("button");
        pb211.type = "button";
        pb211.id = "v23-p211-portfolio-btn";
        pb211.textContent = "📊 ポートフォリオ＆成長レポート";
        pb211.style.cssText = "padding:12px 16px;border-radius:10px;background:#0f766e;color:#fff;font-size:15.5px;font-weight:800;cursor:pointer;border:1.5px solid #99f6e4;";
        pb211.onclick = p211OpenPortfolioModal;
        gBtn.parentNode.appendChild(pb211);
      }
/* === PHASE207_BTNS_END === */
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
      if (ev && ev.key === "Escape" && document.getElementById("v14-p74-eval-popup") && !document.getElementById("v23-p204-single-popup")) {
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
    sanitizeImgSrcP149: sanitizeImgSrcP149,
    parseNoSelectionP148: parseNoSelectionP148,
    readNoCatalogP148: readNoCatalogP148,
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
    bulkApplySubject: bulkApplySubjectP165,
    getPrintLayoutMode: getPrintLayoutModeP166,
    setPrintLayoutMode: setPrintLayoutModeP166,
    isOfflineCspModeP167: isOfflineCspModeP167,
    computePreviewTransformP167: computePreviewTransformP167,
    preprocessNotebookCanvas: preprocessNotebookCanvas,
    runHandwrittenOcrOnDataUrl: runHandwrittenOcrOnDataUrl,
    runHandwrittenOcrWithProgressP167: runHandwrittenOcrWithProgressP167,
    applyOcrTextToEntryP167: applyOcrTextToEntryP167,
    openPreviewLightboxP167: openPreviewLightboxP167,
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
