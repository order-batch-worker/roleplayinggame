/* Phase 129: Home Study Portfolio Manager, Next-Step Bridge & A4/Storage Audit (v21) */
(function () {
  "use strict";
  var G = (typeof window !== "undefined") ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var BACKUP_SCHEMA = "sl_home_study_portfolio_backup_v1";
  var NEXT_STEP_KEY = "sl_v21_next_step_intent";
  var BASE64_RE = /data:image\/|;base64,/i;
  var IMG_KEYS = {
    image: 1, images: 1, screenshot: 1, screenshots: 1,
    dataUrl: 1, dataUrls: 1, thumbnail: 1, thumbnails: 1,
    rawImage: 1, base64: 1, imgData: 1, photo: 1
  };
  var DEFAULT_QUOTA_BYTES = 5 * 1024 * 1024;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function normStr(v, fallback) {
    var s = String(v == null ? "" : v).trim();
    return s || (fallback || "");
  }
  function getStorage(custom) {
    if (custom) return custom;
    try { return (typeof localStorage !== "undefined") ? localStorage : null; }
    catch (_) { return null; }
  }
  function parseTs(rec) {
    if (!rec || typeof rec !== "object") return 0;
    var cand = rec.updatedAt || rec.savedAt || rec.createdAt || rec.timestamp || rec.date || "";
    if (typeof cand === "number" && isFinite(cand)) return cand;
    var t = Date.parse(String(cand));
    return isFinite(t) ? t : 0;
  }
  function deepStripImages(val, stats) {
    var st = stats || { stripped: 0 };
    if (val == null) return val;
    if (typeof val === "string") {
      if (BASE64_RE.test(val)) { st.stripped++; return ""; }
      return val;
    }
    if (Array.isArray(val)) {
      var arr = [];
      for (var i = 0; i < val.length; i++) {
        var v = deepStripImages(val[i], st);
        if (v !== "") arr.push(v);
      }
      return arr;
    }
    if (typeof val === "object") {
      var out = {};
      var keys = Object.keys(val);
      for (var j = 0; j < keys.length; j++) {
        var k = keys[j];
        if (IMG_KEYS[k]) { st.stripped++; continue; }
        var cleaned = deepStripImages(val[k], st);
        if (cleaned !== undefined) out[k] = cleaned;
      }
      if (SL.V20HomeStudyGrowthLoop && typeof SL.V20HomeStudyGrowthLoop.stripImagePayload === "function") {
        out = SL.V20HomeStudyGrowthLoop.stripImagePayload(out);
      }
      return out;
    }
    return val;
  }
  function getRecordKey(rec) {
    if (!rec || typeof rec !== "object") return "";
    if (rec.dedupKey) return String(rec.dedupKey);
    if (SL.V20HomeStudyGrowthLoop && typeof SL.V20HomeStudyGrowthLoop.buildDedupKey === "function") {
      return SL.V20HomeStudyGrowthLoop.buildDedupKey(rec);
    }
    return [
      normStr(rec.subject, "未設定"),
      normStr(rec.unit || rec.unitName || rec.title, "単元未設定"),
      normStr(rec.evalMode, "single"),
      normStr(rec.pageRange, "1"),
      String(rec.date || "").slice(0, 10)
    ].join("|");
  }
  function loadRecords(customStorage) {
    var st = getStorage(customStorage);
    if (!st) return [];
    try {
      var raw = st.getItem(PORTFOLIO_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }
  function saveRecords(list, customStorage) {
    var st = getStorage(customStorage);
    if (!st) return false;
    var clean = Array.isArray(list) ? list.map(function (r) { return deepStripImages(r); }) : [];
    st.setItem(PORTFOLIO_KEY, JSON.stringify(clean));
    return true;
  }
  function filterPortfolio(records, opts) {
    var src = Array.isArray(records) ? records.slice() : loadRecords(opts && opts.storage);
    var o = opts || {};
    var subj = normStr(o.subject, "all");
    var mode = normStr(o.evalMode, "all");
    var period = normStr(o.period, "all");
    var nowMs = (typeof o.nowMs === "number" && isFinite(o.nowMs)) ? o.nowMs : Date.now();
    var minTs = 0;
    var maxTs = Infinity;
    if (period === "7d") minTs = nowMs - 7 * 86400000;
    else if (period === "30d") minTs = nowMs - 30 * 86400000;
    else if (period === "custom") {
      if (o.fromDate) {
        var f = Date.parse(String(o.fromDate).slice(0, 10) + "T00:00:00");
        if (isFinite(f)) minTs = f;
      }
      if (o.toDate) {
        var t = Date.parse(String(o.toDate).slice(0, 10) + "T23:59:59.999");
        if (isFinite(t)) maxTs = t;
      }
    }
    return src.filter(function (rec) {
      if (!rec || typeof rec !== "object") return false;
      if (subj !== "all" && normStr(rec.subject) !== subj) return false;
      if (mode !== "all" && normStr(rec.evalMode, "single") !== mode) return false;
      if (period !== "all") {
        var ts = parseTs(rec);
        if (ts < minTs || ts > maxTs) return false;
      }
      return true;
    });
  }
  function deletePortfolioRecord(target, opts) {
    var o = opts || {};
    var key = normStr(target);
    var list = loadRecords(o.storage);
    if (!key) return { ok: false, removed: 0, remaining: list.length, records: list };
    var next = list.filter(function (rec) {
      var rk = getRecordKey(rec);
      var rid = normStr(rec && rec.id);
      return rk !== key && rid !== key;
    });
    var removed = list.length - next.length;
    if (removed > 0) saveRecords(next, o.storage);
    return { ok: removed > 0, removed: removed, remaining: next.length, records: next };
  }
  function exportPortfolioBackup(recordsOrOpts, maybeOpts) {
    var hasArr = Array.isArray(recordsOrOpts);
    var opts = hasArr ? (maybeOpts || {}) : (recordsOrOpts || {});
    var src = hasArr ? recordsOrOpts : filterPortfolio(loadRecords(opts.storage), opts);
    var stats = { stripped: 0 };
    var clean = src.map(function (r) { return deepStripImages(r, stats); });
    var payload = {
      schema: BACKUP_SCHEMA,
      version: 1,
      exportedAt: new Date().toISOString(),
      filter: {
        subject: normStr(opts.subject, "all"),
        period: normStr(opts.period, "all")
      },
      count: clean.length,
      records: clean
    };
    var json = JSON.stringify(payload, null, 2);
    return {
      ok: !BASE64_RE.test(json),
      json: json,
      payload: payload,
      strippedCount: stats.stripped
    };
  }
  function importPortfolioBackup(input, opts) {
    var o = opts || {};
    var parsed = input;
    if (typeof input === "string") {
      if (input.length > 2 * 1024 * 1024 || /"(?:__proto__|constructor|prototype)"\s*:/i.test(input)) {
        return { ok: false, error: "不正なJSON構造をブロックしました", added: 0, updated: 0, skipped: 0, total: 0, strippedCount: 0 };
      }
      if (SL.V24SecurityDefense && typeof SL.V24SecurityDefense.safeJsonParse === "function") {
        var p151 = SL.V24SecurityDefense.safeJsonParse(input);
        if (!p151.ok) return { ok: false, error: "JSON解析エラー(" + p151.code + ")", added: 0, updated: 0, skipped: 0, total: 0, strippedCount: 0 };
        parsed = p151.value;
      } else {
        try { parsed = JSON.parse(input); }
        catch (_) { return { ok: false, error: "JSON解析エラー", added: 0, updated: 0, skipped: 0, total: 0, strippedCount: 0 }; }
      }
    }
    var incoming = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.records) ? parsed.records : null);
    if (!incoming) {
      return { ok: false, error: "記録配列が見つかりません", added: 0, updated: 0, skipped: 0, total: 0, strippedCount: 0 };
    }
    var stats = { stripped: 0 };
    var current = loadRecords(o.storage);
    var map = {};
    for (var i = 0; i < current.length; i++) {
      var ck = getRecordKey(current[i]);
      if (ck) map[ck] = i;
    }
    var added = 0, updated = 0, skipped = 0;
    for (var j = 0; j < incoming.length; j++) {
      var item = incoming[j];
      if (!item || typeof item !== "object") { skipped++; continue; }
      var clean = deepStripImages(item, stats);
      if (SL.V20HomeStudyGrowthLoop && typeof SL.V20HomeStudyGrowthLoop.normalizeEvalMode === "function") {
        clean.evalMode = SL.V20HomeStudyGrowthLoop.normalizeEvalMode(clean.evalMode);
      }
      if (SL.V20HomeStudyGrowthLoop && typeof SL.V20HomeStudyGrowthLoop.normalizePageRange === "function") {
        clean.pageRange = SL.V20HomeStudyGrowthLoop.normalizePageRange(clean.pageRange, clean.evalMode);
      }
      var k = getRecordKey(clean);
      clean.dedupKey = k;
      if (Object.prototype.hasOwnProperty.call(map, k)) {
        var idx = map[k];
        if (parseTs(clean) >= parseTs(current[idx])) {
          current[idx] = Object.assign({}, current[idx], clean);
          updated++;
        } else {
          skipped++;
        }
      } else {
        map[k] = current.length;
        current.push(clean);
        added++;
      }
    }
    saveRecords(current, o.storage);
    return { ok: true, added: added, updated: updated, skipped: skipped, total: current.length, strippedCount: stats.stripped };
  }

  /* --- 案B: 評価→次の一歩（復習単元）自動連携 --- */
  var SUBJECT_NEXT_HINTS = {
    "国語": "言葉の根拠を本文から見つけ、自分の考えを理由つきで1文まとめてみよう。",
    "算数": "図や表で数量の関係を整理し、別の解き方でも確かめてみよう。",
    "数学": "なぜその式や性質が成り立つのか、既習のきまりと結びつけて説明しよう。",
    "理科": "予想と結果の違いを条件制御の視点で比べ、規則性を言葉にしよう。",
    "社会": "資料どうしを関連づけ、原因と影響のつながりを自分の言葉で整理しよう。",
    "英語": "相手と目的を意識して、学んだ表現を1フレーズ自分の文に言い換えよう。",
    "外国語": "相手と目的を意識して、学んだ表現を1フレーズ自分の文に言い換えよう。"
  };
  function extractScore(rec) {
    if (!rec || typeof rec !== "object") return 70;
    var cand = [rec.score, rec.totalScore, rec.points, rec.point, rec.rankScore, rec.levelScore];
    for (var i = 0; i < cand.length; i++) {
      var n = Number(cand[i]);
      if (isFinite(n) && n > 0) return n;
    }
    return 70;
  }
  function recommendNextStep(input, opts) {
    var o = opts || {};
    var list = [];
    if (Array.isArray(input)) {
      list = input.slice();
    } else if (input && typeof input === "object") {
      list = [input];
    } else {
      list = loadRecords(o.storage);
      if (SL.V18StudyInquiryNextCurriculum && typeof SL.V18StudyInquiryNextCurriculum.getLastEvaluation === "function") {
        try {
          var lastEv = SL.V18StudyInquiryNextCurriculum.getLastEvaluation();
          if (lastEv && typeof lastEv === "object") list.push(lastEv);
        } catch (e) { void e; }
      }
    }
    list = list.filter(function (r) { return r && typeof r === "object"; });
    if (!list.length) {
      return {
        subject: "数学", unit: "基礎ふりかえり", score: 0, evalMode: "single",
        priority: "start", missionTitle: "まずは1ページ評価してスタート",
        reason: "まだ学習ポートフォリオが記録されていません。1枚評価すると次の一歩が自動提案されます。",
        perspectiveHint: SUBJECT_NEXT_HINTS["数学"],
        actionLabel: "学習を始める", targetTab: "study"
      };
    }
    list.sort(function (a, b) { return parseTs(b) - parseTs(a); });
    var recent = list.slice(0, 8);
    var target = recent[0];
    var minScore = extractScore(target);
    for (var i = 1; i < recent.length; i++) {
      var sc = extractScore(recent[i]);
      if (sc < minScore) { minScore = sc; target = recent[i]; }
    }
    var subject = normStr(target.subject, "数学");
    var unit = normStr(target.unit || target.unitName || target.title || target.topic, subject + "の重要単元");
    var hint = SUBJECT_NEXT_HINTS[subject] || "今回の気づきを1つ選び、次の問題で根拠を言葉にして確かめよう。";
    var priority = "consolidate";
    var missionTitle = unit + "のきそ定着ミッション";
    var reason = "直近の記録（" + subject + "／" + minScore + "点相当）で伸びしろが大きい単元です。間違い直しと根拠づけから復習しましょう。";
    var actionLabel = subject + "「" + unit + "」を復習する";
    if (minScore >= 90) {
      priority = "extend";
      missionTitle = unit + "の発展・説明チャレンジ";
      reason = subject + "「" + unit + "」は高水準で定着しています。別解や他単元とのつながりを説明する問題へ進みましょう。";
      actionLabel = subject + "の発展演習へ進む";
    } else if (minScore >= 78) {
      priority = "apply";
      missionTitle = unit + "の応用・見方強化ミッション";
      reason = subject + "「" + unit + "」の基本は安定しています。理由を言語化する演習で一段上の理解へ引き上げましょう。";
      actionLabel = subject + "「" + unit + "」の応用へ進む";
    }
    return {
      subject: subject,
      unit: unit,
      score: minScore,
      evalMode: normStr(target.evalMode, "single"),
      priority: priority,
      missionTitle: missionTitle,
      reason: reason,
      perspectiveHint: hint,
      actionLabel: actionLabel,
      targetTab: "study"
    };
  }
  function launchNextStepPractice(recOrInput, opts) {
    var rec = (recOrInput && recOrInput.missionTitle) ? recOrInput : recommendNextStep(recOrInput, opts);
    try {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(NEXT_STEP_KEY, JSON.stringify(rec));
      }
    } catch (e) { void e; }
    var dispatched = false;
    if (typeof G.dispatchEvent === "function" && typeof G.CustomEvent === "function") {
      try {
        G.dispatchEvent(new G.CustomEvent("sl:v21-next-step", { detail: rec }));
        dispatched = true;
      } catch (e) { void e; }
    }
    if (typeof document !== "undefined") {
      try {
        var modal = document.getElementById("v19-p127-growth-modal");
        if (modal) modal.style.display = "none";
        var subjSel = document.querySelector("#v14-n-subj, select[id*='subj'], select[name*='subject'], #v14-pk-subject");
        if (subjSel && subjSel.options) {
          for (var i = 0; i < subjSel.options.length; i++) {
            var optTxt = String(subjSel.options[i].textContent || "");
            if (optTxt === rec.subject || optTxt.indexOf(rec.subject) >= 0 || (rec.subject === "数学" && optTxt.indexOf("数学") >= 0) || (rec.subject === "算数" && optTxt.indexOf("算数") >= 0) || (rec.subject === "英語" && optTxt.indexOf("英語") >= 0)) {
              subjSel.selectedIndex = i;
              subjSel.dispatchEvent(new Event("change", { bubbles: true }));
              break;
            }
          }
        }
        var unitInp = document.querySelector("input[id*='unit'], input[name*='unit'], #v14-pk-unit");
        if (unitInp) {
          unitInp.value = rec.unit;
          unitInp.dispatchEvent(new Event("input", { bubbles: true }));
        }
        // 目に見える「次の一歩」ミッションガイドを表示し、入力・振り返り欄へ誘導する
        var host = document.querySelector(".v18-hs-wrap") || document.getElementById("v19-p127-multipage-panel") || document.body;
        if (host) {
          var guide = document.getElementById("v21-p129-active-mission");
          if (!guide) {
            guide = document.createElement("div");
            guide.id = "v21-p129-active-mission";
            host.insertBefore(guide, host.firstChild);
          }
          guide.style.cssText = "margin:0 0 14px;padding:14px 16px;border-radius:12px;border:2px solid #38bdf8;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#f8fafc;font-size:15.5px;line-height:1.65;box-shadow:0 8px 24px rgba(2,6,23,.45);";
          guide.textContent = "";
          var gTop = document.createElement("div");
          gTop.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;";
          var gTitle = document.createElement("strong");
          gTitle.style.cssText = "font-size:17px;color:#fef08a;";
          gTitle.textContent = "🎯 今日の「次の一歩」ミッションをセットしました！";
          var gClose = document.createElement("button");
          gClose.type = "button";
          gClose.setAttribute("data-v21-mission-close", "");
          gClose.style.cssText = "padding:6px 14px;border-radius:8px;border:1px solid #94a3b8;background:#334155;color:#fff;font-size:14px;font-weight:800;cursor:pointer;";
          gClose.textContent = "✕ 閉じる";
          gTop.appendChild(gTitle);
          gTop.appendChild(gClose);
          var gMeta = document.createElement("div");
          var gSubjB = document.createElement("strong");
          gSubjB.textContent = "教科：";
          var gGoalB = document.createElement("strong");
          gGoalB.textContent = "目標：";
          gMeta.appendChild(gSubjB);
          gMeta.appendChild(document.createTextNode(String(rec.subject || "") + " ／ "));
          gMeta.appendChild(gGoalB);
          gMeta.appendChild(document.createTextNode(String(rec.missionTitle || "")));
          var gReason = document.createElement("div");
          gReason.style.cssText = "margin-top:4px;color:#e0f2fe;";
          gReason.textContent = "💡 " + String(rec.reason || "");
          var gHint = document.createElement("div");
          gHint.style.cssText = "margin-top:4px;color:#fde68a;";
          gHint.textContent = "▶ ヒント：" + String(rec.perspectiveHint || "");
          var gBtns = document.createElement("div");
          gBtns.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;";
          var gFill = document.createElement("button");
          gFill.type = "button";
          gFill.setAttribute("data-v21-fill-refl", "");
          gFill.style.cssText = "padding:8px 14px;border-radius:8px;border:1px solid #7dd3fc;background:#0284c7;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;";
          gFill.textContent = "✏️ 振り返り欄に書き出しを入れる";
          var gGo = document.createElement("button");
          gGo.type = "button";
          gGo.setAttribute("data-v21-go-input", "");
          gGo.style.cssText = "padding:8px 14px;border-radius:8px;border:1px solid #6ee7b7;background:#059669;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;";
          gGo.textContent = "⌨️ 入力モードで取り組む";
          gBtns.appendChild(gFill);
          gBtns.appendChild(gGo);
          guide.appendChild(gTop);
          guide.appendChild(gMeta);
          guide.appendChild(gReason);
          guide.appendChild(gHint);
          guide.appendChild(gBtns);
          var closeB = guide.querySelector("[data-v21-mission-close]");
          if (closeB) closeB.onclick = function () { guide.remove(); };
          var fillB = guide.querySelector("[data-v21-fill-refl]");
          if (fillB) fillB.onclick = function () {
            var rf = document.getElementById("v14-n-r");
            if (rf) {
              var starter = "【次の一歩：" + rec.subject + "】" + rec.perspectiveHint + " ";
              if (String(rf.value || "").indexOf(rec.perspectiveHint) < 0) {
                rf.value = (rf.value ? (rf.value.trim() + "\n") : "") + starter;
                rf.dispatchEvent(new Event("input", { bubbles: true }));
              }
              if (typeof rf.scrollIntoView === "function") rf.scrollIntoView({ behavior: "smooth", block: "center" });
              rf.focus();
            }
          };
          var goInpB = guide.querySelector("[data-v21-go-input]");
          if (goInpB) goInpB.onclick = function () {
            var mb = document.getElementById("v14-n-mode-text");
            if (mb) mb.click();
            setTimeout(function () {
              var bd = document.getElementById("v14-n-body");
              if (bd) {
                if (typeof bd.scrollIntoView === "function") bd.scrollIntoView({ behavior: "smooth", block: "center" });
                bd.focus();
              }
            }, 60);
          };
          if (typeof guide.scrollIntoView === "function") guide.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } catch (e) { void e; }
    }
    return { ok: true, dispatched: dispatched, recommendation: rec };
  }

  /* --- 案C: A4・1枚自動スケール補正 ＆ 容量・Base64監査 --- */
  function computeA4LayoutProfile(items, opts) {
    var arr = Array.isArray(items) ? items : [];
    var count = arr.length;
    var totalChars = 0;
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i] || {};
      totalChars += String(it.narrative || it.comment || it.summary || "").length;
      if (Array.isArray(it.records)) totalChars += it.records.length * 42;
    }
    var density = "normal";
    var fontSizePt = 10.4;
    var lineHeight = 1.44;
    var cardPadMm = 3.8;
    var maxCommentLines = 6;
    if (count >= 5 || totalChars > 1100) {
      density = "ultra";
      fontSizePt = 8.6;
      lineHeight = 1.24;
      cardPadMm = 2.0;
      maxCommentLines = 3;
    } else if (count >= 3 || totalChars > 520) {
      density = "compact";
      fontSizePt = 9.5;
      lineHeight = 1.34;
      cardPadMm = 2.8;
      maxCommentLines = 4;
    }
    var cssText = [
      "@page{size:A4 portrait;margin:8mm;}",
      "@media print{html,body{width:194mm;max-width:194mm;margin:0 auto;font-size:" + fontSizePt + "pt;line-height:" + lineHeight + ";-webkit-print-color-adjust:exact;print-color-adjust:exact;}}",
      "body{box-sizing:border-box;max-width:780px;margin:0 auto;padding:8px;overflow-x:hidden;}",
      ".v21-a4-banner,.v21-a4-nextstep{border:1px solid #cbd5e1;border-radius:6px;padding:" + cardPadMm + "mm;margin:6px 0;background:#f8fafc;page-break-inside:avoid;}",
      ".v21-a4-nextstep{border-left:4px solid #2563eb;background:#eff6ff;}",
      ".v21-a4-clamp{display:-webkit-box;-webkit-line-clamp:" + maxCommentLines + ";-webkit-box-orient:vertical;overflow:hidden;}"
    ].join("");
    return {
      density: density,
      itemCount: count,
      totalChars: totalChars,
      fontSizePt: fontSizePt,
      lineHeight: lineHeight,
      cardPadMm: cardPadMm,
      maxCommentLines: maxCommentLines,
      cssText: cssText
    };
  }
  function auditStorageUsage(customStorage, opts) {
    var st = getStorage(customStorage);
    var quotaBytes = (opts && opts.quotaBytes) || DEFAULT_QUOTA_BYTES;
    var totalBytes = 0;
    var portfolioBytes = 0;
    var base64Leaks = [];
    var recordCount = 0;
    if (st) {
      var len = typeof st.length === "number" ? st.length : 0;
      for (var i = 0; i < len; i++) {
        var k = typeof st.key === "function" ? st.key(i) : null;
        if (!k) continue;
        var v = "";
        try { v = String(st.getItem(k) || ""); } catch (e) { void e; }
        var bytes = (k.length + v.length) * 2;
        totalBytes += bytes;
        if (k === PORTFOLIO_KEY) {
          portfolioBytes = bytes;
          try {
            var arr = JSON.parse(v);
            if (Array.isArray(arr)) recordCount = arr.length;
          } catch (e) { void e; }
        }
        if (BASE64_RE.test(v)) {
          base64Leaks.push({ key: k, bytes: bytes });
        }
      }
    }
    var usagePct = Math.round((totalBytes / quotaBytes) * 1000) / 10;
    var status = "ok";
    if (base64Leaks.length > 0 || usagePct >= 85) status = "critical";
    else if (usagePct >= 65 || recordCount >= 100) status = "warn";
    return {
      totalBytes: totalBytes,
      totalKB: Math.round((totalBytes / 1024) * 10) / 10,
      portfolioBytes: portfolioBytes,
      portfolioKB: Math.round((portfolioBytes / 1024) * 10) / 10,
      quotaBytes: quotaBytes,
      usagePct: usagePct,
      recordCount: recordCount,
      base64Leaks: base64Leaks,
      base64ZeroOk: base64Leaks.length === 0,
      status: status,
      needsPrune: usagePct >= 70 || recordCount > 120
    };
  }
  function pruneOldRecords(keepCount, opts) {
    var o = opts || {};
    var keep = Math.max(1, Number(keepCount) || 60);
    var all = loadRecords(o.storage);
    var backup = exportPortfolioBackup(all, { subject: "all", period: "all" });
    var sorted = all.slice().sort(function (a, b) { return parseTs(b) - parseTs(a); });
    var keptList = sorted.slice(0, keep);
    var removed = Math.max(0, sorted.length - keptList.length);
    if (removed > 0) saveRecords(keptList, o.storage);
    return {
      ok: true,
      removed: removed,
      kept: keptList.length,
      backupJson: backup.json,
      auditAfter: auditStorageUsage(o.storage, o)
    };
  }

  /* --- v19/v20 後続フック ＆ 実機モーダル／パネル統合UI --- */
  var uiState = { subject: "all", period: "all", fromDate: "", toDate: "" };

  function groupSimple(records) {
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    if (v19 && typeof v19.groupPortfolioBySubject === "function") {
      try {
        var g = v19.groupPortfolioBySubject(records);
        if (Array.isArray(g)) return g;
      } catch (e) { void e; }
    }
    var bySubj = {};
    (records || []).forEach(function (r) {
      var s = normStr(r && r.subject, "未設定");
      if (!bySubj[s]) bySubj[s] = [];
      bySubj[s].push(r);
    });
    return Object.keys(bySubj).map(function (s) {
      return { subject: s, records: bySubj[s] };
    });
  }
  function decoratePrintHtml(html, list, opts) {
    var o = opts || {};
    var str = String(html || "");
    var profile = computeA4LayoutProfile(list, o);
    var styleTag = "<style data-v21-a4-fit=\"1\">" + profile.cssText + "<" + "/style>";
    var headClose = "<" + "/head>";
    var bodyClose = "<" + "/body>";
    if (str.indexOf("data-v21-a4-fit") < 0) {
      if (str.indexOf(headClose) >= 0) str = str.replace(headClose, styleTag + headClose);
      else str = styleTag + str;
    }
    var periodText = (o.period === "7d") ? "直近7日間" : (o.period === "30d") ? "直近30日間" : (o.period === "custom" ? (normStr(o.fromDate, "開始") + "〜" + normStr(o.toDate, "現在")) : "全期間");
    var subjText = (o.subject && o.subject !== "all") ? o.subject : "全教科";
    var banner = "<div class=\"v21-a4-banner\"><strong>対象条件：</strong>" + esc(subjText) + " ／ " + esc(periodText) + "（A4自動補正：" + esc(profile.density) + " / " + profile.fontSizePt + "pt）<" + "/div>";
    var flat = [];
    (list || []).forEach(function (g) {
      if (g && Array.isArray(g.records)) flat = flat.concat(g.records);
      else if (g && typeof g === "object") flat.push(g);
    });
    var next = recommendNextStep(flat.length ? flat : null, o);
    var nextBlock = "<div class=\"v21-a4-nextstep\">"
      + "<div><strong>次の一歩（おすすめ復習）：" + esc(next.missionTitle) + "</strong></div>"
      + "<div class=\"v21-a4-clamp\">" + esc(next.reason) + " ／ ヒント：" + esc(next.perspectiveHint) + "</div>"
      + "<" + "/div>";
    if (str.indexOf("v21-a4-nextstep") < 0) {
      var bodyOpenRe = /<body[^>]*>/i;
      if (bodyOpenRe.test(str)) {
        str = str.replace(bodyOpenRe, function (m) { return m + banner; });
      }
      if (str.indexOf(bodyClose) >= 0) str = str.replace(bodyClose, nextBlock + bodyClose);
      else str += nextBlock;
    }
    return str;
  }
  function buildFilteredSubjectsPrintDocument(opts) {
    var o = opts || {};
    var filtered = filterPortfolio(loadRecords(o.storage), o);
    var grouped = groupSimple(filtered);
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    var baseHtml = "";
    if (v19 && typeof v19.buildSubjectsPrintDocument === "function") {
      baseHtml = v19.buildSubjectsPrintDocument(grouped);
    } else {
      baseHtml = "<!doctype html><html><head><meta charset=\"utf-8\"><title>成長レポート<" + "/title><" + "/head><body>"
        + "<h1>家庭学習 成長レポート<" + "/h1>"
        + "<p>対象件数：" + filtered.length + "件<" + "/p>"
        + "<" + "/body><" + "/html>";
    }
    return decoratePrintHtml(baseHtml, grouped, o);
  }
  function attachV19V20Hooks() {
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    if (!v19 || v19.__slV21Hooked) return false;
    v19.__slV21Hooked = true;
    if (typeof v19.buildSubjectsPrintDocument === "function") {
      var origBuild = v19.buildSubjectsPrintDocument;
      v19.buildSubjectsPrintDocument = function (list) {
        var raw = origBuild.apply(this, arguments);
        return decoratePrintHtml(raw, Array.isArray(list) ? list : [], uiState);
      };
    }
    return true;
  }
  function downloadTextFile(filename, text) {
    if (typeof document === "undefined" || typeof Blob === "undefined") return false;
    try {
      var blob = new Blob([text], { type: "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
      return true;
    } catch (_) { return false; }
  }
  function renderDeleteListHtml(records) {
    if (!records.length) return "<div style=\"font-size:12px;color:#64748b;\">条件に一致する記録はありません。</div>";
    return records.slice(0, 12).map(function (r) {
      var key = getRecordKey(r);
      var label = esc(normStr(r.subject, "未設定")) + " / " + esc(normStr(r.unit || r.title, "単元未設定")) + "（" + esc(String(r.date || r.savedAt || "").slice(0, 10)) + "）";
      return "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dashed #e2e8f0;font-size:12px;\">"
        + "<span>" + label + "</span>"
        + "<button type=\"button\" data-v21-del=\"" + esc(key) + "\" style=\"padding:2px 6px;font-size:11px;border:1px solid #ef4444;color:#b91c1c;background:#fff;border-radius:4px;cursor:pointer;\">🔒 削除</button>"
        + "</div>";
    }).join("");
  }
  function refreshModalToolbar(box) {
    if (!box) return;
    var all = loadRecords();
    var filtered = filterPortfolio(all, uiState);
    var audit = auditStorageUsage();
    var next = recommendNextStep(filtered.length ? filtered : all);
    var statEl = box.querySelector("[data-v21-stat]");
    if (statEl) {
      statEl.textContent = "表示 " + filtered.length + "/" + all.length + "件 ｜ 容量 " + audit.totalKB + "KB (" + audit.usagePct + "%) ｜ 画像混入 " + audit.base64Leaks.length + "件";
    }
    var nextEl = box.querySelector("[data-v21-next]");
    if (nextEl) {
      nextEl.textContent = "";
      var nextB = document.createElement("strong");
      nextB.textContent = "次の一歩：";
      nextEl.appendChild(nextB);
      nextEl.appendChild(document.createTextNode(String(next.missionTitle || "") + " — " + String(next.perspectiveHint || "")));
    }
    var listEl = box.querySelector("[data-v21-list]");
    if (listEl) {
      listEl.textContent = "";
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      if (!filtered.length) {
        var emptyRow = document.createElement("div");
        emptyRow.style.cssText = "font-size:12px;color:#64748b;";
        emptyRow.textContent = "条件に一致する記録はありません。";
        listEl.appendChild(emptyRow);
      } else {
        filtered.slice(0, 12).forEach(function (r) {
          var key = getRecordKey(r);
          var label = normStr(r.subject, "未設定") + " / " + normStr(r.unit || r.title, "単元未設定") + "（" + String(r.date || r.savedAt || "").slice(0, 10) + "）";
          var row = document.createElement("div");
          row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dashed #e2e8f0;font-size:12px;";
          var sp = document.createElement("span");
          sp.textContent = label;
          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.setAttribute("data-v21-del", String(key));
          delBtn.style.cssText = "padding:2px 6px;font-size:11px;border:1px solid #ef4444;color:#b91c1c;background:#fff;border-radius:4px;cursor:pointer;";
          delBtn.textContent = "🔒 削除";
          row.appendChild(sp);
          row.appendChild(delBtn);
          listEl.appendChild(row);
        });
      }
    }
  }
  function injectModalToolkit() {
    if (typeof document === "undefined") return;
    var modal = document.getElementById("v19-p127-growth-modal");
    if (!modal || modal.querySelector("#v21-p129-toolbar")) return;
    var box = document.createElement("div");
    box.id = "v21-p129-toolbar";
    box.style.cssText = "margin:10px 0 4px;padding:12px 14px;border:1.5px solid #94a3b8;border-radius:10px;background:#f8fafc;color:#0f172a;font-size:15px;flex-shrink:0;";
    var subjects = ["all", "国語", "算数", "数学", "理科", "社会", "英語"];
    var ctlRow = document.createElement("div");
    ctlRow.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px;";
    var subjSel = document.createElement("select");
    subjSel.setAttribute("data-v21-subj", "");
    subjSel.style.cssText = "padding:4px;";
    subjects.forEach(function (s) {
      var opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s === "all" ? "全教科" : s;
      subjSel.appendChild(opt);
    });
    var perSel = document.createElement("select");
    perSel.setAttribute("data-v21-period", "");
    perSel.style.cssText = "padding:4px;";
    [["all", "全期間"], ["7d", "直近7日"], ["30d", "直近30日"]].forEach(function (pair) {
      var opt = document.createElement("option");
      opt.value = pair[0];
      opt.textContent = pair[1];
      perSel.appendChild(opt);
    });
    var mkToolBtn = function (attr, bg, txt) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute(attr, "");
      b.style.cssText = "padding:4px 8px;background:" + bg + ";color:#fff;border:none;border-radius:4px;cursor:pointer;";
      b.textContent = txt;
      return b;
    };
    var impLbl = document.createElement("label");
    impLbl.style.cssText = "padding:4px 8px;background:#475569;color:#fff;border-radius:4px;cursor:pointer;";
    impLbl.appendChild(document.createTextNode("JSON復元"));
    var impFile = document.createElement("input");
    impFile.type = "file";
    impFile.accept = ".json";
    impFile.setAttribute("data-v21-import", "");
    impFile.style.display = "none";
    impLbl.appendChild(impFile);
    ctlRow.appendChild(subjSel);
    ctlRow.appendChild(perSel);
    ctlRow.appendChild(mkToolBtn("data-v21-print-filtered", "#2563eb", "条件でA4出力"));
    ctlRow.appendChild(mkToolBtn("data-v21-export", "#0f766e", "JSON保存"));
    ctlRow.appendChild(impLbl);
    ctlRow.appendChild(mkToolBtn("data-v21-prune", "#b45309", "安全整理"));
    var statDiv = document.createElement("div");
    statDiv.setAttribute("data-v21-stat", "");
    statDiv.style.cssText = "color:#334155;margin-bottom:6px;";
    var nextRow = document.createElement("div");
    nextRow.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;background:#eff6ff;color:#0f172a;border-left:4px solid #2563eb;border-radius:6px;margin-bottom:8px;font-size:15px;";
    var nextSlot = document.createElement("div");
    nextSlot.setAttribute("data-v21-next", "");
    var launchBtn = document.createElement("button");
    launchBtn.type = "button";
    launchBtn.setAttribute("data-v21-launch", "");
    launchBtn.style.cssText = "padding:7px 14px;background:#1d4ed8;color:#fff;border:none;border-radius:6px;font-size:14.5px;font-weight:800;cursor:pointer;";
    launchBtn.textContent = "復習へ進む";
    nextRow.appendChild(nextSlot);
    nextRow.appendChild(launchBtn);
    var det = document.createElement("details");
    var sum = document.createElement("summary");
    sum.style.cssText = "cursor:pointer;color:#475569;";
    sum.textContent = "🔒 記録の個別削除（誤保存メンテナンス・パスワード必須）";
    var listSlot = document.createElement("div");
    listSlot.setAttribute("data-v21-list", "");
    listSlot.style.cssText = "margin-top:6px;";
    det.appendChild(sum);
    det.appendChild(listSlot);
    box.appendChild(ctlRow);
    box.appendChild(statDiv);
    box.appendChild(nextRow);
    box.appendChild(det);
    var host = modal.querySelector(".v19-modal-body") || modal.firstElementChild || modal;
    var sheet = modal.querySelector("#v19-p127-gm-sheet");
    if (sheet && sheet.parentNode === host) host.insertBefore(box, sheet);
    else host.insertBefore(box, host.firstChild);
    box.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.matches("[data-v21-subj]")) { uiState.subject = t.value; refreshModalToolbar(box); }
      else if (t.matches("[data-v21-period]")) { uiState.period = t.value; refreshModalToolbar(box); }
      else if (t.matches("[data-v21-import]") && t.files && t.files[0]) {
        var reader = new FileReader();
        reader.onload = function () {
          var res = importPortfolioBackup(String(reader.result || ""));
          refreshModalToolbar(box);
          if (typeof G.alert === "function") G.alert(res.ok ? ("復元完了：新規" + res.added + "件 / 更新" + res.updated + "件") : ("復元失敗：" + res.error));
        };
        reader.readAsText(t.files[0]);
      }
    });
    box.addEventListener("click", function (ev) {
      var t = ev.target;
      if (t.matches("[data-v21-export]")) {
        var ex = exportPortfolioBackup(uiState);
        downloadTextFile("star_lineage_portfolio_backup.json", ex.json);
      } else if (t.matches("[data-v21-print-filtered]")) {
        var docHtml = buildFilteredSubjectsPrintDocument(uiState);
        var _v24 = G && G.SL && G.SL.V24SecurityDefense;
        if (_v24 && typeof _v24.openSafePrintWindow === "function") _v24.openSafePrintWindow(docHtml, { hostWin: G }); // Phase 156
      } else if (t.matches("[data-v21-launch]")) {
        launchNextStepPractice(filterPortfolio(loadRecords(), uiState));
      } else if (t.matches("[data-v21-prune]")) {
        var pr = pruneOldRecords(60);
        if (pr.removed > 0) downloadTextFile("star_lineage_portfolio_pre_prune_backup.json", pr.backupJson);
        refreshModalToolbar(box);
      } else if (t.matches("[data-v21-del]")) {
        var v21RunDelete = function () {
          var k = t.getAttribute("data-v21-del");
        if (!G.confirm || G.confirm("この学習記録を削除しますか？")) {
          deletePortfolioRecord(k);
          refreshModalToolbar(box);
        }
        };
        var requestV21DeletePassword = (SL.V23HomeStudyMultiPageReportPdf && SL.V23HomeStudyMultiPageReportPdf.requestDeletePassword);
        if (typeof requestV21DeletePassword === "function") {
          requestV21DeletePassword("この学習記録を個別削除", v21RunDelete);
        } else if (typeof G.prompt === "function") {
          var entered = String(G.prompt("この学習記録を個別削除するにはパスワードを入力してください。") || "");
          var ph = 2166136261;
          for (var pi = 0; pi < entered.length; pi++) { ph ^= entered.charCodeAt(pi); ph = (ph + (ph << 1) + (ph << 4) + (ph << 7) + (ph << 8) + (ph << 24)) >>> 0; }
          if (entered.length === 14 && (ph >>> 0) === 2367957472) v21RunDelete();
        }
      }
    });
    refreshModalToolbar(box);
  }
  function injectPanelNextStepStrip() {
    // Phase 139: 評価実行前のSTEP 3パネルへ過去・既定教科の「次の一歩」を表示すると
    // 数学ノート添付前に「情報・総合・その他」と誤認されるため、評価前パネルには表示しない
    if (typeof document === "undefined") return;
    var oldStrip = document.getElementById("v21-p129-nextstep-strip");
    if (oldStrip && oldStrip.parentNode) oldStrip.parentNode.removeChild(oldStrip);
  }
  function injectUI() {
    attachV19V20Hooks();
    injectModalToolkit();
    injectPanelNextStepStrip();
  }
  attachV19V20Hooks();
  if (typeof document !== "undefined") {
    var iv = setInterval(injectUI, 1600);
    if (iv && iv.unref) iv.unref();
  }

  SL.V21HomeStudyPortfolioNextStepAudit = {
    _ver: 1,
    PORTFOLIO_KEY: PORTFOLIO_KEY,
    BACKUP_SCHEMA: BACKUP_SCHEMA,
    NEXT_STEP_KEY: NEXT_STEP_KEY,
    deepStripImages: deepStripImages,
    getRecordKey: getRecordKey,
    filterPortfolio: filterPortfolio,
    deletePortfolioRecord: deletePortfolioRecord,
    exportPortfolioBackup: exportPortfolioBackup,
    importPortfolioBackup: importPortfolioBackup,
    recommendNextStep: recommendNextStep,
    launchNextStepPractice: launchNextStepPractice,
    computeA4LayoutProfile: computeA4LayoutProfile,
    auditStorageUsage: auditStorageUsage,
    pruneOldRecords: pruneOldRecords,
    buildFilteredSubjectsPrintDocument: buildFilteredSubjectsPrintDocument,
    attachV19V20Hooks: attachV19V20Hooks,
    injectUI: injectUI
  };
})();

/* === PHASE135_V21_GUARD === */
(function phase135V21Guard() {
  if (typeof window === "undefined" || window.__slPhase135V21Guard) return;
  window.__slPhase135V21Guard = true;
  var mod = window.SL && window.SL.V21HomeStudyPortfolioNextStepAudit;
  if (mod && typeof mod.injectPanelNextStepStrip === "function" && !mod.__p135Wrapped) {
    var orig = mod.injectPanelNextStepStrip;
    mod.injectPanelNextStepStrip = function() {
      var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
      var pages = v19 && v19.state && v19.state.stagedPages;
      var hasInputFile = typeof document !== "undefined" && Array.prototype.some.call(
        document.querySelectorAll("input[type='file']"),
        function(inp) { return inp.files && inp.files.length > 0; }
      );
      if ((!pages || pages.length === 0) && !hasInputFile) return;
      return orig.apply(this, arguments);
    };
    mod.__p135Wrapped = true;
  }
})();
