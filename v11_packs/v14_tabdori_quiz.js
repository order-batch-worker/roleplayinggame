/* v14_tabdori_quiz.js - Tabdori-style multi-format quiz engine (Part 1: Core + 5 formats) */
(function () {
  "use strict";
  function tdClear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function tdEl(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null && text !== "") n.textContent = String(text);
    return n;
  }
  function tdSetChildren(el, nodes) {
    tdClear(el);
    if (!el || !nodes) return;
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i]) el.appendChild(nodes[i]);
    }
  }

  var SL = (window.SL = window.SL || {});
  if (SL.V14Tabdori && SL.V14Tabdori._ver === 1) return;

  var STORE_KEY = "sl_v14_tabdori_cfg_v1";
  var STYLE_ID = "v14-tabdori-style";
  var NEG_RE = /(正しくない|ただしくない|まちがって|間違って|誤って|あやまって|あてはまらない|当てはまらない|ふさわしくない|適切でない|てきせつでない|不適切|ふてきせつ|どれでない|でないもの|含まれない|ふくまれない|ちがうもの|違うもの|誤り|あやまり)/;
  var BLANK_RE = /([（(]\s*[ \s＿_・…]+\s*[）)]|[\[［]\s*[ \s＿_・…]+\s*[\]］]|＿{2,}|_{2,}|[□■◯○]{2,}|（\s*？\s*）|\(\s*\?\s*\))/;

  var cfg = { mode: "auto", memoHint: true };
  try {
    if (typeof localStorage !== "undefined") {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var ps = JSON.parse(raw);
        if (ps && typeof ps.mode === "string") cfg.mode = ps.mode;
        if (ps && typeof ps.memoHint === "boolean") cfg.memoHint = ps.memoHint;
      }
    }
  } catch (_) { void _; }

  function saveCfg() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORE_KEY, JSON.stringify(cfg));
      }
    } catch (_) { void _; }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function se(key) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(key);
    } catch (_) { void _; }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function normCmp(s) {
    return String(s == null ? "" : s)
      .replace(/[ \s]+/g, " ")
      .replace(/[’']/g, "'")
      .trim();
  }

  function isNegativeQuestion(qText) {
    return NEG_RE.test(String(qText || ""));
  }

  function normalizeQuiz(raw) {
    if (!raw) return null;
    var qText = "";
    var choices = [];
    var explain = "";
    var unit = null;
    var meta = {};
    var i;

    if (Array.isArray(raw) && raw.length >= 5) {
      var uid = Number(raw[0] || 0);
      var ansIdx = typeof raw[5] === "number" ? raw[5] : 0;
      qText = String(raw[2] || "");
      explain = String(raw[4] || "");
      unit = (SL.DB && typeof SL.DB.getById === "function") ? SL.DB.getById(uid) : { id: uid };
      var arrC = Array.isArray(raw[3]) ? raw[3] : [];
      for (i = 0; i < arrC.length; i++) {
        choices.push({ text: String(arrC[i] == null ? "" : arrC[i]), correct: i === ansIdx, origIdx: i });
      }
      meta = { unitId: uid, diff: raw[1] || 1 };
    } else if (typeof raw === "object") {
      qText = String(raw.question != null ? raw.question : (raw.prompt != null ? raw.prompt : (raw.q || "")));
      explain = String(raw.explain != null ? raw.explain : (raw.e || ""));
      unit = raw.unit || raw.target || null;
      meta = raw.meta ? Object.assign({}, raw.meta) : {};
      var srcC = Array.isArray(raw.choices) ? raw.choices : (Array.isArray(raw.c) ? raw.c : []);
      var ai = typeof raw.a === "number" ? raw.a : (typeof raw.ansIdx === "number" ? raw.ansIdx : -1);
      for (i = 0; i < srcC.length; i++) {
        var it = srcC[i];
        if (it && typeof it === "object") {
          var txt = it.text != null ? it.text : (it.label != null ? it.label : "");
          var ok = ("correct" in it) ? !!it.correct : (i === ai);
          choices.push({ text: String(txt), correct: ok, origIdx: i, raw: it });
        } else {
          choices.push({ text: String(it == null ? "" : it), correct: (ai >= 0 ? i === ai : i === 0), origIdx: i });
        }
      }
    }

    qText = qText.trim();
    if (!qText || choices.length < 2) return null;

    var correctList = [];
    var wrongList = [];
    for (i = 0; i < choices.length; i++) {
      if (choices[i].correct) correctList.push(choices[i]);
      else wrongList.push(choices[i]);
    }
    if (correctList.length === 0) return null;

    var unitId = (unit && unit.id) || meta.unitId || (raw && raw.unitId) || 0;
    var subject = (unit && unit.subject) || meta.subject || (raw && raw.subject) || "";
    var grade = (unit && unit.grade) || meta.grade || (raw && raw.grade) || "";

    return {
      raw: raw,
      question: qText,
      choices: choices,
      correct: correctList[0],
      correctList: correctList,
      wrongList: wrongList,
      correctIdx: correctList[0].origIdx,
      explain: explain,
      unit: unit,
      unitId: Number(unitId) || 0,
      subject: String(subject || ""),
      grade: String(grade || ""),
      meta: meta,
      isNegative: isNegativeQuestion(qText),
    };
  }

  /* 並べ替え用トークン生成（手順→英語語順→列挙→短語文字） */
  function buildOrderTokens(answerText) {
    var s = String(answerText || "").trim();
    if (!s || s.length < 3 || s.length > 72) return null;
    var parts, joiner, kind;

    // 1. 矢印による手順・順序（例: かっこ → 乗除 → 加減）
    if (/[→⇒➡➜]/.test(s)) {
      parts = s.split(/\s*[→⇒➡➜]\s*/).filter(Boolean);
      if (parts.length >= 3 && parts.length <= 6 && parts.every(function (p) { return p.length <= 18; })) {
        kind = "steps";
        joiner = " → ";
        return makeOrderPack(parts, joiner, kind, parts.join(" → "));
      }
    }

    // 2. 英語の語順（ASCII中心・スペース区切り3〜8語）
    if (/^[A-Za-z0-9'",.!?;:\-\s/()]+$/.test(s) && /[A-Za-z]/.test(s)) {
      parts = s.split(/\s+/).filter(Boolean);
      if (parts.length >= 3 && parts.length <= 8) {
        kind = "english";
        joiner = " ";
        return makeOrderPack(parts, joiner, kind, parts.join(" "));
      }
    }

    // 3. 読点・中黒の列挙（順序問題にも利用可、ただし3〜5語のみ）
    if (/[、・]/.test(s) && !/[。！？!?]/.test(s)) {
      var sep = s.indexOf("、") !== -1 ? "、" : "・";
      parts = s.split(new RegExp("\\s*" + sep + "\\s*")).filter(Boolean);
      if (parts.length >= 3 && parts.length <= 5 && parts.every(function (p) { return p.length >= 1 && p.length <= 12; })) {
        kind = "list";
        joiner = sep;
        return makeOrderPack(parts, joiner, kind, parts.join(sep));
      }
    }

    // 4. 短い単語・記号なしの文字並べ替え（3〜7文字）
    var chars = Array.from(s);
    if (chars.length >= 3 && chars.length <= 7 && !/[\s 。、！？!?（）()「」『』]/.test(s)) {
      var uniq = {};
      for (var i = 0; i < chars.length; i++) uniq[chars[i]] = true;
      if (Object.keys(uniq).length >= 2) {
        kind = "chars";
        joiner = "";
        return makeOrderPack(chars, joiner, kind, s);
      }
    }
    return null;
  }

  function makeOrderPack(answerTokens, joiner, kind, expectedStr) {
    var items = answerTokens.map(function (t, idx) { return { id: idx, text: t }; });
    var scr = shuffle(items);
    // 元の並びと完全一致した場合は必ず入れ替える
    var same = true;
    for (var i = 0; i < scr.length; i++) {
      if (scr[i].text !== answerTokens[i]) { same = false; break; }
    }
    if (same && scr.length >= 2) {
      for (var k = 1; k < scr.length; k++) {
        if (scr[k].text !== scr[0].text) {
          var tmp = scr[0]; scr[0] = scr[k]; scr[k] = tmp;
          break;
        }
      }
    }
    return {
      kind: kind,
      joiner: joiner,
      answerTokens: answerTokens,
      shuffled: scr,
      expected: normCmp(expectedStr),
    };
  }

  /* レンダラー＆ツール（手書きメモ帳等）登録レジストリ */
  var RENDERERS = {};
  var ORDER_IDS = [];
  var TOOLS = [];
  var recentHistory = [];

  function registerRenderer(id, meta, renderFn) {
    if (!id || typeof renderFn !== "function") return;
    if (!RENDERERS[id]) ORDER_IDS.push(id);
    RENDERERS[id] = {
      id: id,
      label: (meta && meta.label) || id,
      short: (meta && meta.short) || id,
      icon: (meta && meta.icon) || "📝",
      weight: (meta && typeof meta.weight === "number") ? meta.weight : 1,
      canUse: (meta && typeof meta.canUse === "function") ? meta.canUse : function () { return true; },
      render: renderFn,
    };
  }

  function registerTool(id, meta, mountFn) {
    if (!id || typeof mountFn !== "function") return;
    for (var i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i].id === id) {
        TOOLS[i] = { id: id, meta: meta || {}, mount: mountFn };
        return;
      }
    }
    TOOLS.push({ id: id, meta: meta || {}, mount: mountFn });
  }

  function listModes() {
    var out = [{ id: "auto", label: "おまかせ（全形式）", short: "おまかせ", icon: "🎲" }];
    for (var i = 0; i < ORDER_IDS.length; i++) {
      var r = RENDERERS[ORDER_IDS[i]];
      if (r) out.push({ id: r.id, label: r.label, short: r.short, icon: r.icon });
    }
    return out;
  }

  function getMode() {
    if (cfg.mode !== "auto" && !RENDERERS[cfg.mode]) return "auto";
    return cfg.mode;
  }

  function setMode(modeId) {
    var next = (modeId === "auto" || RENDERERS[modeId]) ? modeId : "auto";
    cfg.mode = next;
    saveCfg();
    return next;
  }

  function detectFormats(nq, ctx) {
    var ok = [];
    for (var i = 0; i < ORDER_IDS.length; i++) {
      var r = RENDERERS[ORDER_IDS[i]];
      if (!r) continue;
      try {
        if (r.canUse(nq, ctx || {})) ok.push(r.id);
      } catch (_) { void _; }
    }
    if (ok.indexOf("choice4") === -1) ok.unshift("choice4");
    return ok;
  }

  function pickFormat(nq, ctx, forceMode) {
    var avail = detectFormats(nq, ctx);
    var req = forceMode || getMode();
    if (req !== "auto") {
      return avail.indexOf(req) !== -1 ? req : "choice4";
    }
    // おまかせ：適性のある形式から重み付き抽選（直近2回と同じ形式は優先度を下げる）
    var pool = [];
    var last1 = recentHistory[recentHistory.length - 1] || "";
    var last2 = recentHistory[recentHistory.length - 2] || "";
    var hasAlt = avail.length > 1;
    for (var i = 0; i < avail.length; i++) {
      var id = avail[i];
      var r = RENDERERS[id];
      var w = r ? Math.max(0.1, r.weight) : 1;
      if (hasAlt && id === last1) w *= 0.18;
      else if (hasAlt && id === last2) w *= 0.45;
      pool.push({ id: id, w: w });
    }
    var sum = 0;
    for (var j = 0; j < pool.length; j++) sum += pool[j].w;
    var rnd = Math.random() * sum;
    var acc = 0;
    var chosen = pool[0].id;
    for (var k = 0; k < pool.length; k++) {
      acc += pool[k].w;
      if (rnd <= acc) { chosen = pool[k].id; break; }
    }
    recentHistory.push(chosen);
    if (recentHistory.length > 6) recentHistory.shift();
    return chosen;
  }

  /* 共通スタイル注入 */
  function injectStyle() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v14-td-wrap{display:flex;flex-direction:column;gap:9px;width:100%;margin:6px 0 4px;box-sizing:border-box;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;}",
      ".v14-td-wrap *{box-sizing:border-box;}",
      ".v14-td-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:5px 9px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.42);}",
      ".v14-td-pill{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:900;padding:2px 9px;border-radius:999px;background:rgba(14,116,144,0.45);border:1px solid #38bdf8;color:#e0f2fe;white-space:nowrap;}",
      ".v14-td-tools{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;}",
      ".v14-td-sel{min-height:29px;padding:2px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.55);background:#0f172a;color:#f1f5f9;font-size:11.5px;font-weight:700;cursor:pointer;}",
      ".v14-td-tbtn{min-height:29px;padding:3px 9px;border-radius:8px;border:1px solid rgba(250,204,21,0.55);background:rgba(66,32,6,0.65);color:#fef08a;font-size:11.5px;font-weight:800;cursor:pointer;touch-action:manipulation;white-space:nowrap;}",
      ".v14-td-tbtn.on{background:#ca8a04;color:#0f172a;border-color:#fef08a;}",
      ".v14-td-guide{font-size:12.5px;font-weight:800;color:#bae6fd;line-height:1.4;padding:2px 2px;}",
      ".v14-td-fb{display:none;padding:9px 12px;border-radius:10px;font-size:14px;font-weight:900;line-height:1.45;text-align:center;}",
      ".v14-td-fb.ok{display:block;background:rgba(20,83,45,0.92);border:2px solid #4ade80;color:#dcfce7;}",
      ".v14-td-fb.ng{display:block;background:rgba(127,29,29,0.92);border:2px solid #f87171;color:#fee2e2;}",
      /* ① 4択＋消去法× */
      ".v14-td-c4list{display:flex;flex-direction:column;gap:7px;}",
      ".v14-td-c4row{display:flex;align-items:stretch;gap:6px;}",
      ".v14-td-c4btn{flex:1 1 auto;min-height:48px;padding:10px 13px;border-radius:11px;border:1.5px solid rgba(148,163,184,0.58);background:linear-gradient(180deg,#1e293b,#0f172a);color:#f8fafc;font-size:clamp(14px,1.9vw,17px);font-weight:800;text-align:left;line-height:1.38;cursor:pointer;display:flex;align-items:center;gap:8px;touch-action:manipulation;transition:transform 0.08s,border-color 0.14s,opacity 0.14s;}",
      ".v14-td-c4btn:hover:not(:disabled){border-color:#38bdf8;filter:brightness(1.1);}",
      ".v14-td-c4btn:active:not(:disabled){transform:scale(0.985);}",
      ".v14-td-c4num{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:7px;background:rgba(56,189,248,0.22);border:1px solid rgba(56,189,248,0.55);color:#7dd3fc;font-size:12px;font-weight:900;flex-shrink:0;}",
      ".v14-td-c4row.is-elim .v14-td-c4btn{opacity:0.36;text-decoration:line-through;border-style:dashed;}",
      ".v14-td-elim{flex:0 0 42px;min-height:48px;border-radius:10px;border:1.5px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.92);color:#94a3b8;font-size:15px;font-weight:900;cursor:pointer;touch-action:manipulation;}",
      ".v14-td-c4row.is-elim .v14-td-elim{background:#7f1d1d;border-color:#f87171;color:#fecaca;}",
      /* ② ○× */
      ".v14-td-oxstmt{padding:12px 14px;border-radius:12px;background:rgba(30,41,59,0.92);border:2px solid rgba(250,204,21,0.65);font-size:clamp(15px,2.1vw,19px);font-weight:900;color:#fefce8;line-height:1.5;text-align:center;}",
      ".v14-td-oxgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}",
      ".v14-td-oxbtn{min-height:68px;border-radius:14px;border:2.5px solid transparent;font-size:clamp(22px,3.2vw,30px);font-weight:900;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation;}",
      ".v14-td-oxbtn small{font-size:12px;font-weight:800;}",
      ".v14-td-oxbtn.is-o{background:linear-gradient(180deg,#15803d,#166534);border-color:#86efac;color:#f0fdf4;}",
      ".v14-td-oxbtn.is-x{background:linear-gradient(180deg,#b91c1c,#991b1b);border-color:#fca5a5;color:#fef2f2;}",
      ".v14-td-oxbtn:hover:not(:disabled){filter:brightness(1.12);}",
      ".v14-td-oxbtn:active:not(:disabled){transform:scale(0.97);}",
      /* ③ 穴埋め */
      ".v14-td-blankbox{padding:11px 13px;border-radius:12px;background:rgba(15,23,42,0.9);border:1.5px solid rgba(56,189,248,0.55);font-size:clamp(14.5px,1.9vw,17.5px);font-weight:800;line-height:1.75;color:#f1f5f9;}",
      ".v14-td-slot{display:inline-flex;align-items:center;justify-content:center;min-width:110px;min-height:34px;padding:3px 12px;margin:2px 4px;border-radius:9px;border:2px dashed #facc15;background:rgba(66,32,6,0.45);color:#fde047;font-weight:900;cursor:pointer;vertical-align:middle;transition:background 0.12s,border-color 0.12s;}",
      ".v14-td-slot.over{background:rgba(250,204,21,0.32);border-style:solid;}",
      ".v14-td-slot.filled{border-style:solid;border-color:#38bdf8;background:rgba(2,132,199,0.42);color:#ffffff;}",
      ".v14-td-cards{display:flex;flex-wrap:wrap;gap:7px;}",
      ".v14-td-card{min-height:44px;padding:8px 13px;border-radius:10px;border:1.5px solid #60a5fa;background:linear-gradient(180deg,#1e3a8a,#172554);color:#eff6ff;font-size:clamp(13.5px,1.8vw,16px);font-weight:800;cursor:grab;touch-action:manipulation;}",
      ".v14-td-card.used{opacity:0.35;border-style:dashed;}",
      /* ④ 並べ替え */
      ".v14-td-ordans{min-height:54px;padding:8px 10px;border-radius:12px;border:2px dashed rgba(250,204,21,0.72);background:rgba(15,23,42,0.92);display:flex;flex-wrap:wrap;align-items:center;gap:6px;}",
      ".v14-td-ordph{font-size:12.5px;color:#94a3b8;font-weight:700;}",
      ".v14-td-tile{min-height:42px;min-width:42px;padding:7px 12px;border-radius:10px;border:1.5px solid #38bdf8;background:linear-gradient(180deg,#0369a1,#0c4a6e);color:#f0f9ff;font-size:clamp(14px,1.9vw,17px);font-weight:900;cursor:pointer;touch-action:manipulation;}",
      ".v14-td-tile.ans{border-color:#fde047;background:linear-gradient(180deg,#a16207,#713f12);color:#fefce8;}",
      ".v14-td-tile.used{opacity:0.25;pointer-events:none;}",
      /* ⑤ 複数選択 */
      ".v14-td-mbtn{width:100%;min-height:48px;padding:10px 13px;border-radius:11px;border:1.5px solid rgba(148,163,184,0.55);background:rgba(30,41,59,0.9);color:#f8fafc;font-size:clamp(14px,1.9vw,16.5px);font-weight:800;text-align:left;display:flex;align-items:center;gap:10px;cursor:pointer;touch-action:manipulation;}",
      ".v14-td-mbtn.checked{border-color:#facc15;background:rgba(113,63,18,0.48);color:#fefce8;box-shadow:0 0 0 2px rgba(250,204,21,0.28);}",
      ".v14-td-chk{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;border:2px solid #94a3b8;background:#0f172a;font-size:14px;font-weight:900;flex-shrink:0;}",
      ".v14-td-mbtn.checked .v14-td-chk{border-color:#fde047;background:#eab308;color:#0f172a;}",
      /* 共通アクションボタン */
      ".v14-td-acts{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:2px;}",
      ".v14-td-sub{min-height:42px;padding:8px 14px;border-radius:10px;border:1.5px solid #64748b;background:#1e293b;color:#e2e8f0;font-size:13px;font-weight:800;cursor:pointer;touch-action:manipulation;}",
      ".v14-td-go{min-height:44px;padding:9px 20px;border-radius:11px;border:2px solid #fef08a;background:linear-gradient(180deg,#facc15,#ca8a04);color:#1c1917;font-size:14.5px;font-weight:900;cursor:pointer;touch-action:manipulation;}",
      ".v14-td-go:disabled{opacity:0.42;cursor:not-allowed;filter:grayscale(0.35);}",
      ".v14-td-okmark{border-color:#4ade80!important;background:rgba(20,83,45,0.82)!important;color:#dcfce7!important;}",
      ".v14-td-ngmark{border-color:#f87171!important;background:rgba(127,29,29,0.82)!important;color:#fee2e2!important;}",
      ".v14-td-hidden-orig{display:none!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  /* 元の4択DOMボタンに結果を橋渡し */
  function dispatchToOrigButtons(choiceButtons, nq, isCorrect, pickedOrigIdx) {
    if (!Array.isArray(choiceButtons) || choiceButtons.length === 0) return false;
    var targetBtn = null;
    if (isCorrect) {
      if (choiceButtons[nq.correctIdx]) targetBtn = choiceButtons[nq.correctIdx];
    } else {
      if (typeof pickedOrigIdx === "number" && pickedOrigIdx !== nq.correctIdx && choiceButtons[pickedOrigIdx]) {
        targetBtn = choiceButtons[pickedOrigIdx];
      } else {
        for (var i = 0; i < choiceButtons.length; i++) {
          if (i !== nq.correctIdx && choiceButtons[i]) { targetBtn = choiceButtons[i]; break; }
        }
      }
    }
    if (!targetBtn) targetBtn = choiceButtons[0];
    if (targetBtn && typeof targetBtn.click === "function") {
      try {
        targetBtn.disabled = false;
        targetBtn.click();
        return true;
      } catch (_) { void _; }
    }
    return false;
  }

  /* =========================================================
   * 基本5形式のレンダラー登録
   * ========================================================= */

  // ① 単一選択（4択）＋消去法×マーカー
  registerRenderer("choice4", {
    label: "4択＋消去法×",
    short: "4択",
    icon: "☑️",
    weight: 1.1,
    canUse: function (nq) { return nq.choices.length >= 2; },
  }, function (host, nq, helpers) {
    var guide = document.createElement("div");
    guide.className = "v14-td-guide";
    guide.textContent = "答えを1つ選ぼう（右の「×」でちがう選択肢に印をつけられます）";
    host.appendChild(guide);

    var list = document.createElement("div");
    list.className = "v14-td-c4list";
    var rows = []; var rowEls = [];

    nq.choices.forEach(function (c, idx) {
      var row = document.createElement("div");
      row.className = "v14-td-c4row";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "v14-td-c4btn";
      tdSetChildren(btn, [tdEl("span", "v14-td-c4num", String(idx + 1)), tdEl("span", "", c.text)]);

      var elim = document.createElement("button");
      elim.type = "button";
      elim.className = "v14-td-elim";
      elim.textContent = "×";
      elim.title = "消去法マーカー（タップで打ち消し）";

      elim.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (helpers.isLocked()) return;
        se("cursor");
        row.classList.toggle("is-elim");
      });

      btn.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
        if (helpers.isLocked()) return;
        row.classList.toggle("is-elim");
      });

      btn.addEventListener("click", function () {
        if (helpers.isLocked() || row.classList.contains("is-elim")) return;
        btn.classList.add(c.correct ? "v14-td-okmark" : "v14-td-ngmark");
        /*V14_TD_SAFE_OK*/if (!c.correct) { nq.choices.forEach(function (cc, ci) { if (cc.correct && rowEls[ci]) rowEls[ci].classList.add("v14-td-okmark"); }); }
        helpers.finish(!!c.correct, { format: "choice4", pickedOrigIdx: c.origIdx, answerText: nq.correct.text });
      });

      rows.push(btn); rowEls.push(row);
      row.appendChild(btn);
      row.appendChild(elim);
      list.appendChild(row);
    });
    host.appendChild(list);
  });

  // ② ○×判定
  registerRenderer("ox", {
    label: "○×判定",
    short: "○×",
    icon: "⭕",
    weight: 0.9,
    canUse: function (nq) {
      return !nq.isNegative && nq.wrongList.length >= 1 && nq.question.length <= 160;
    },
  }, function (host, nq, helpers) {
    var showTrue = Math.random() < 0.5;
    var wrongPick = nq.wrongList[Math.floor(Math.random() * nq.wrongList.length)];
    var shown = showTrue ? nq.correct : wrongPick;

    var guide = document.createElement("div");
    guide.className = "v14-td-guide";
    guide.textContent = "この答えは 正しい（○）？ ちがう（×）？";
    host.appendChild(guide);

    var stmt = document.createElement("div");
    stmt.className = "v14-td-oxstmt";
    stmt.textContent = "「" + shown.text + "」";
    host.appendChild(stmt);

    var grid = document.createElement("div");
    grid.className = "v14-td-oxgrid";

    var btnO = document.createElement("button");
    btnO.type = "button";
    btnO.className = "v14-td-oxbtn is-o";
    tdSetChildren(btnO, [tdEl("span", "", "○"), tdEl("small", "", "ただしい")]);

    var btnX = document.createElement("button");
    btnX.type = "button";
    btnX.className = "v14-td-oxbtn is-x";
    tdSetChildren(btnX, [tdEl("span", "", "×"), tdEl("small", "", "ちがう")]);

    function judge(pickO) {
      if (helpers.isLocked()) return;
      var ok = (pickO === showTrue);
      (pickO ? btnO : btnX).classList.add(ok ? "v14-td-okmark" : "v14-td-ngmark");
      helpers.finish(ok, {
        format: "ox",
        pickedOrigIdx: ok ? nq.correctIdx : wrongPick.origIdx,
        answerText: (showTrue ? "○（ただしい）" : "×（ちがう）") + " ／ せいかい：「" + nq.correct.text + "」",
      });
    }

    btnO.addEventListener("click", function () { judge(true); });
    btnX.addEventListener("click", function () { judge(false); });
    grid.appendChild(btnO);
    grid.appendChild(btnX);
    host.appendChild(grid);
  });

  // ③ 穴埋め選択（タップ＆ドラッグ＆ドロップ）
  registerRenderer("blank", {
    label: "穴埋め（タップ/ドラッグ）",
    short: "穴埋め",
    icon: "🧩",
    weight: 1.0,
    canUse: function (nq) {
      if (nq.isNegative || nq.choices.length < 2) return false;
      var hasHole = BLANK_RE.test(nq.question);
      var shortChoices = nq.choices.every(function (c) { return c.text.length <= 28; });
      return hasHole || shortChoices;
    },
  }, function (host, nq, helpers) {
    var selected = null;
    var guide = document.createElement("div");
    guide.className = "v14-td-guide";
    guide.textContent = "下のカードをタップ（またはドラッグ）して枠に入れよう";
    host.appendChild(guide);

    var box = document.createElement("div");
    box.className = "v14-td-blankbox";
    var slot = document.createElement("span");
    slot.className = "v14-td-slot";
    slot.textContent = "ここに入れる";
    slot.title = "タップでやり直し";

    var m = BLANK_RE.exec(nq.question);
    if (m) {
      box.appendChild(document.createTextNode(nq.question.slice(0, m.index)));
      box.appendChild(slot);
      box.appendChild(document.createTextNode(nq.question.slice(m.index + m[0].length)));
    } else {
      box.appendChild(document.createTextNode("こたえ："));
      box.appendChild(slot);
    }
    host.appendChild(box);

    var cardsWrap = document.createElement("div");
    cardsWrap.className = "v14-td-cards";
    var cardEls = [];

    var goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "v14-td-go";
    goBtn.textContent = "こたえあわせ";
    goBtn.disabled = true;

    function syncSlot() {
      for (var i = 0; i < cardEls.length; i++) {
        cardEls[i].classList.toggle("used", selected && selected.idx === i);
      }
      if (selected) {
        slot.textContent = selected.choice.text;
        slot.classList.add("filled");
        goBtn.disabled = false;
      } else {
        slot.textContent = "ここに入れる";
        slot.classList.remove("filled");
        goBtn.disabled = true;
      }
    }

    slot.addEventListener("click", function () {
      if (helpers.isLocked() || !selected) return;
      se("cursor");
      selected = null;
      syncSlot();
    });
    slot.addEventListener("dragover", function (ev) {
      ev.preventDefault();
      slot.classList.add("over");
    });
    slot.addEventListener("dragleave", function () { slot.classList.remove("over"); });
    slot.addEventListener("drop", function (ev) {
      ev.preventDefault();
      slot.classList.remove("over");
      if (helpers.isLocked()) return;
      var di = Number(ev.dataTransfer ? ev.dataTransfer.getData("text/plain") : -1);
      if (di >= 0 && di < nq.choices.length) {
        se("cursor");
        selected = { idx: di, choice: nq.choices[di] };
        syncSlot();
      }
    });

    nq.choices.forEach(function (c, idx) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "v14-td-card";
      card.textContent = c.text;
      card.draggable = true;
      card.addEventListener("dragstart", function (ev) {
        if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", String(idx));
      });
      card.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        se("cursor");
        selected = (selected && selected.idx === idx) ? null : { idx: idx, choice: c };
        syncSlot();
      });
      cardEls.push(card);
      cardsWrap.appendChild(card);
    });
    host.appendChild(cardsWrap);

    var acts = document.createElement("div");
    acts.className = "v14-td-acts";
    var clrBtn = document.createElement("button");
    clrBtn.type = "button";
    clrBtn.className = "v14-td-sub";
    clrBtn.textContent = "やりなおす";
    clrBtn.addEventListener("click", function () {
      if (helpers.isLocked()) return;
      selected = null;
      syncSlot();
    });
    goBtn.addEventListener("click", function () {
      if (helpers.isLocked() || !selected) return;
      var ok = !!selected.choice.correct;
      slot.classList.add(ok ? "v14-td-okmark" : "v14-td-ngmark");
      helpers.finish(ok, {
        format: "blank",
        pickedOrigIdx: selected.choice.origIdx,
        answerText: nq.correct.text,
      });
    });
    acts.appendChild(clrBtn);
    acts.appendChild(goBtn);
    host.appendChild(acts);
  });

  // ④ 並べ替え（語順・手順・文字タイル）
  registerRenderer("order", {
    label: "並べ替え",
    short: "並べ替え",
    icon: "🔀",
    weight: 0.95,
    canUse: function (nq) {
      return !nq.isNegative && !!buildOrderTokens(nq.correct.text);
    },
  }, function (host, nq, helpers) {
    var pack = buildOrderTokens(nq.correct.text);
    if (!pack) return RENDERERS.choice4.render(host, nq, helpers);

    var kindMsg = pack.kind === "english" ? "英単語を正しい順に並べよう"
      : (pack.kind === "steps" ? "手順・順序を正しく並べよう"
      : (pack.kind === "list" ? "ことばを正しい順に並べよう" : "文字を並べ替えて答えを作ろう"));

    var guide = document.createElement("div");
    guide.className = "v14-td-guide";
    guide.textContent = kindMsg + "（タップで追加・戻す）";
    host.appendChild(guide);

    var picked = []; // indices in pack.shuffled
    var ansBox = document.createElement("div");
    ansBox.className = "v14-td-ordans";
    host.appendChild(ansBox);

    var poolBox = document.createElement("div");
    poolBox.className = "v14-td-cards";
    host.appendChild(poolBox);

    var goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "v14-td-go";
    goBtn.textContent = "こたえあわせ";
    goBtn.disabled = true;

    function redraw() {
      tdClear(ansBox);
      if (picked.length === 0) {
        var ph = document.createElement("span");
        ph.className = "v14-td-ordph";
        ph.textContent = "下のタイルをじゅんばんにタップしてね";
        ansBox.appendChild(ph);
      } else {
        picked.forEach(function (si, pos) {
          var t = document.createElement("button");
          t.type = "button";
          t.className = "v14-td-tile ans";
          t.textContent = pack.shuffled[si].text;
          t.addEventListener("click", function () {
            if (helpers.isLocked()) return;
            se("cursor");
            picked.splice(pos, 1);
            redraw();
          });
          ansBox.appendChild(t);
        });
      }
      tdClear(poolBox);
      pack.shuffled.forEach(function (it, si) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "v14-td-tile" + (picked.indexOf(si) !== -1 ? " used" : "");
        b.textContent = it.text;
        b.addEventListener("click", function () {
          if (helpers.isLocked() || picked.indexOf(si) !== -1) return;
          se("cursor");
          picked.push(si);
          redraw();
        });
        poolBox.appendChild(b);
      });
      goBtn.disabled = picked.length !== pack.shuffled.length;
    }

    var acts = document.createElement("div");
    acts.className = "v14-td-acts";
    var backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "v14-td-sub";
    backBtn.textContent = "1つもどす";
    backBtn.addEventListener("click", function () {
      if (helpers.isLocked() || !picked.length) return;
      se("cursor");
      picked.pop();
      redraw();
    });
    var clrBtn = document.createElement("button");
    clrBtn.type = "button";
    clrBtn.className = "v14-td-sub";
    clrBtn.textContent = "ぜんぶ消す";
    clrBtn.addEventListener("click", function () {
      if (helpers.isLocked() || !picked.length) return;
      se("cursor");
      picked = [];
      redraw();
    });
    goBtn.addEventListener("click", function () {
      if (helpers.isLocked() || picked.length !== pack.shuffled.length) return;
      var built = normCmp(picked.map(function (si) { return pack.shuffled[si].text; }).join(pack.joiner));
      var ok = (built === pack.expected);
      ansBox.classList.add(ok ? "v14-td-okmark" : "v14-td-ngmark");
      helpers.finish(ok, { format: "order", answerText: nq.correct.text, built: built });
    });

    acts.appendChild(backBtn);
    acts.appendChild(clrBtn);
    acts.appendChild(goBtn);
    host.appendChild(acts);
    redraw();
  });

  // ⑤ 複数選択（まちがいをすべて選ぼう）
  registerRenderer("multi", {
    label: "複数選択（まちがい探し）",
    short: "複数選択",
    icon: "✅",
    weight: 0.75,
    canUse: function (nq) {
      return !nq.isNegative && nq.choices.length >= 3 && nq.correctList.length === 1 && nq.wrongList.length >= 2;
    },
  }, function (host, nq, helpers) {
    var need = nq.wrongList.length;
    var checked = {};

    var guide = document.createElement("div");
    guide.className = "v14-td-guide";
    host.appendChild(guide);

    var list = document.createElement("div");
    list.className = "v14-td-c4list";
    var btnMap = [];

    var goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "v14-td-go";
    goBtn.textContent = "こたえあわせ";
    goBtn.disabled = true;

    function updateGuide() {
      var cnt = Object.keys(checked).length;
      var rem = need - cnt;
      guide.textContent = "まちがい（あてはまらないもの）を すべて えらぼう！（" + need + "こ／" +
        (rem > 0 ? ("あと " + rem + "こ") : (rem === 0 ? "えらび終わり！" : (Math.abs(rem) + "こ多いよ"))) + "）";
      goBtn.disabled = (cnt === 0);
    }

    nq.choices.forEach(function (c, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "v14-td-mbtn";
      tdSetChildren(b, [tdEl("span", "v14-td-chk", ""), tdEl("span", "", c.text)]);
      b.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        se("cursor");
        if (checked[idx]) {
          delete checked[idx];
          b.classList.remove("checked");
          b.querySelector(".v14-td-chk").textContent = "";
        } else {
          checked[idx] = true;
          b.classList.add("checked");
          b.querySelector(".v14-td-chk").textContent = "✓";
        }
        updateGuide();
      });
      btnMap.push(b);
      list.appendChild(b);
    });
    host.appendChild(list);

    var acts = document.createElement("div");
    acts.className = "v14-td-acts";
    goBtn.addEventListener("click", function () {
      if (helpers.isLocked()) return;
      var keys = Object.keys(checked).map(Number);
      var ok = keys.length === need && keys.every(function (k) { return !nq.choices[k].correct; });
      nq.choices.forEach(function (c, idx) {
        if (!c.correct && checked[idx]) btnMap[idx].classList.add("v14-td-okmark");
        else if (c.correct && checked[idx]) btnMap[idx].classList.add("v14-td-ngmark");
      });
      helpers.finish(ok, {
        format: "multi",
        answerText: "正しい1つは「" + nq.correct.text + "」（それ以外の" + need + "こがまちがい）",
      });
    });
    acts.appendChild(goBtn);
    host.appendChild(acts);
    updateGuide();
  });

  /* =========================================================
   * クイズ画面へのマウントAPI
   * ========================================================= */
  function mount(opts) {
    opts = opts || {};
    var container = opts.container;
    var nq = normalizeQuiz(opts.quiz);
    if (!container || !nq) return null;

    injectStyle();
    var locked = false;
    var origWrap = opts.origChoicesEl || null;
    var origBtns = Array.isArray(opts.choiceButtons) ? opts.choiceButtons : null;
    var delayMs = typeof opts.delayMs === "number" ? opts.delayMs : 260;
    var activeFmt = pickFormat(nq, opts.context || {}, opts.forceMode);

    if (origWrap && origWrap.classList) origWrap.classList.add("v14-td-hidden-orig");

    var wrap = document.createElement("div");
    wrap.className = "v14-td-wrap";
    wrap.setAttribute("data-v14-tabdori", activeFmt);

    var bar = document.createElement("div");
    bar.className = "v14-td-bar";

    var pill = document.createElement("span");
    pill.className = "v14-td-pill";
    var rMeta = RENDERERS[activeFmt] || RENDERERS.choice4;
    pill.textContent = rMeta.icon + " " + rMeta.label;
    bar.appendChild(pill);

    var toolsEl = document.createElement("div");
    toolsEl.className = "v14-td-tools";

    // 形式切替セレクト（その場で即切替可能）
    var sel = document.createElement("select");
    sel.className = "v14-td-sel";
    sel.title = "回答形式を切り替え";
    var modes = listModes();
    var curSetting = getMode();
    modes.forEach(function (m) {
      var o = document.createElement("option");
      o.value = m.id;
      o.textContent = m.icon + " " + m.short;
      if (m.id === curSetting) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      if (locked) return;
      setMode(sel.value);
      var nextFmt = pickFormat(nq, opts.context || {}, sel.value);
      activeFmt = nextFmt;
      renderBody(nextFmt);
    });
    toolsEl.appendChild(sel);
    bar.appendChild(toolsEl);
    wrap.appendChild(bar);

    var toolArea = document.createElement("div");
    wrap.appendChild(toolArea);

    var body = document.createElement("div");
    wrap.appendChild(body);

    var fb = document.createElement("div");
    fb.className = "v14-td-fb";
    wrap.appendChild(fb);

    // 拡張ツール（Step 6の手書き計算メモ帳など）を接続
    for (var ti = 0; ti < TOOLS.length; ti++) {
      try {
        TOOLS[ti].mount({ toolsBar: toolsEl, toolArea: toolArea, quiz: nq, wrap: wrap });
      } catch (_) { void _; }
    }

    var helpers = {
      isLocked: function () { return locked; },
      esc: esc,
      se: se,
      shuffle: shuffle,
      normCmp: normCmp,
      finish: function (isCorrect, detail) {
        if (locked) return;
        locked = true;
        /*V14_TD_STOP_AUDIO_START*/
        try {
          if (SL.V14HumanTTS && typeof SL.V14HumanTTS.stopAll === "function") SL.V14HumanTTS.stopAll(950);
          else if (SL.V14QuizTTS && typeof SL.V14QuizTTS.forceStop === "function") SL.V14QuizTTS.forceStop();
          else if (typeof window !== "undefined" && window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel();
        } catch (_) { void _; }
        try {
          if (SL.V14QuizBGM) {
            SL.V14QuizBGM._tdHold = false;
            if (typeof SL.V14QuizBGM.forceStopAfterAnswer === "function") SL.V14QuizBGM.forceStopAfterAnswer(950);
            else if (typeof SL.V14QuizBGM.stopHiramekiEvent === "function") SL.V14QuizBGM.stopHiramekiEvent();
          }
          if (SL.V14AdaptiveQBGM && typeof SL.V14AdaptiveQBGM.stopNow === "function") SL.V14AdaptiveQBGM.stopNow();
        } catch (_) { void _; }
        /*V14_TD_STOP_AUDIO_END*/
        sel.disabled = true;
        wrap.setAttribute("data-v14-td-locked", "1");
        detail = detail || {};
        detail.format = detail.format || activeFmt;
        detail.correct = !!isCorrect;
        fb.className = "v14-td-fb " + (isCorrect ? "ok" : "ng");
        fb.textContent = isCorrect
          ? ("⭕ せいかい！" + (detail.note ? " " + detail.note : ""))
          : ("❌ おしい！ " + (detail.answerText ? "→ " + detail.answerText : ""));
        var btns = body.querySelectorAll("button, input");
        for (var i = 0; i < btns.length; i++) btns[i].disabled = true;

        var commit = function () {
          if (typeof opts.onResult === "function") {
            opts.onResult(!!isCorrect, detail);
          } else if (origBtns) {
            dispatchToOrigButtons(origBtns, nq, !!isCorrect, detail.pickedOrigIdx);
          }
        };
        if (delayMs > 0) setTimeout(commit, delayMs);
        else commit();
      },
    };

    function renderBody(fmtId) {
      var r = RENDERERS[fmtId] || RENDERERS.choice4;
      pill.textContent = r.icon + " " + r.label;
      wrap.setAttribute("data-v14-tabdori", r.id);
      tdClear(body);
      r.render(body, nq, helpers);
    }

    renderBody(activeFmt);
    container.appendChild(wrap);

    return {
      el: wrap,
      getFormat: function () { return activeFmt; },
      switchFormat: function (fmtId) {
        if (locked) return;
        activeFmt = (RENDERERS[fmtId] ? fmtId : "choice4");
        renderBody(activeFmt);
      },
      destroy: function () {
        if (origWrap && origWrap.classList) origWrap.classList.remove("v14-td-hidden-orig");
        /*V14_TD_DEST_TTS*/try { if (activeFmt === 'listen' && window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (_) { void _; }
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      },
    };
  }

  SL.V14Tabdori = {
    _ver: 1,
    getMode: getMode,
    setMode: setMode,
    listModes: listModes,
    normalizeQuiz: normalizeQuiz,
    buildOrderTokens: buildOrderTokens,
    isNegativeQuestion: isNegativeQuestion,
    detectFormats: detectFormats,
    pickFormat: pickFormat,
    registerRenderer: registerRenderer,
    registerTool: registerTool,
    injectStyle: injectStyle,
    mount: mount,
    _util: { esc: esc, se: se, shuffle: shuffle, normCmp: normCmp },
  };

/* V14_TABDORI_EXT_START */
  (function () {
    function tdClear(el) {
      if (!el) return;
      if (typeof el.removeChild === "function") {
        while (el.firstChild) el.removeChild(el.firstChild);
      }
      el.textContent = "";
    }
    function tdEl(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null && text !== "") n.textContent = String(text);
      return n;
    }
    function tdSetChildren(el, nodes) {
      tdClear(el);
      if (!el || !nodes) return;
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i]) el.appendChild(nodes[i]);
      }
    }

    var EXT_STYLE_ID = "v14-tabdori-ext-style";

    function injectExtStyle() {
      if (typeof document === "undefined" || document.getElementById(EXT_STYLE_ID)) return;
      var st = document.createElement("style");
      st.id = EXT_STYLE_ID;
      st.textContent = [
        /* ⑥ 線結び */
        ".v14-td-match-wrap{position:relative;display:grid;grid-template-columns:1fr 44px 1fr;gap:6px;align-items:stretch;padding:4px 0;}",
        ".v14-td-match-col{display:flex;flex-direction:column;gap:8px;z-index:2;}",
        ".v14-td-match-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;}",
        ".v14-td-mnode{min-height:54px;padding:8px 10px;border-radius:11px;border:2px solid rgba(148,163,184,0.55);background:linear-gradient(180deg,#1e293b,#0f172a);color:#f8fafc;font-size:clamp(12.5px,1.7vw,15px);font-weight:800;line-height:1.35;text-align:left;cursor:pointer;display:flex;align-items:center;gap:6px;touch-action:manipulation;transition:border-color 0.12s,transform 0.08s;}",
        ".v14-td-mnode.sel{border-color:#fde047;background:rgba(113,63,18,0.65);box-shadow:0 0 0 2px rgba(250,204,21,0.35);}",
        ".v14-td-mnode.linked{border-width:2.5px;}",
        ".v14-td-mdot{width:12px;height:12px;border-radius:50%;border:2px solid #94a3b8;background:#0f172a;flex-shrink:0;}",
        ".v14-td-mnode.left{justify-content:space-between;}",
        ".v14-td-mnode.right{justify-content:flex-start;text-align:left;}",
        /* ⑦ 仲間分け */
        ".v14-td-sort-bins{display:grid;grid-template-columns:1fr 1fr;gap:8px;}",
        ".v14-td-bin{min-height:112px;padding:8px;border-radius:12px;border:2px dashed rgba(148,163,184,0.6);background:rgba(15,23,42,0.88);display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:border-color 0.12s,background 0.12s;}",
        ".v14-td-bin.yes{border-color:rgba(74,222,128,0.65);background:rgba(20,83,45,0.24);}",
        ".v14-td-bin.no{border-color:rgba(248,113,113,0.65);background:rgba(127,29,29,0.24);}",
        ".v14-td-bin.over{border-style:solid;filter:brightness(1.18);}",
        ".v14-td-bin-hd{font-size:12.5px;font-weight:900;text-align:center;padding:3px 6px;border-radius:7px;background:rgba(15,23,42,0.75);}",
        ".v14-td-bin.yes .v14-td-bin-hd{color:#86efac;}",
        ".v14-td-bin.no .v14-td-bin-hd{color:#fca5a5;}",
        ".v14-td-bin-items{display:flex;flex-direction:column;gap:5px;min-height:52px;}",
        ".v14-td-scard{min-height:40px;padding:7px 10px;border-radius:9px;border:1.5px solid #38bdf8;background:linear-gradient(180deg,#1e3a8a,#172554);color:#eff6ff;font-size:clamp(13px,1.7vw,15.5px);font-weight:800;text-align:left;cursor:pointer;touch-action:manipulation;}",
        ".v14-td-scard.picked{border-color:#fde047;background:linear-gradient(180deg,#a16207,#713f12);color:#fefce8;box-shadow:0 0 0 2px rgba(250,204,21,0.35);}",
        "@media (max-width:520px){.v14-td-sort-bins{grid-template-columns:1fr;}}",
        /* ⑧ 直接入力 */
        ".v14-td-inprow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
        ".v14-td-inp{flex:1 1 180px;min-height:48px;padding:8px 14px;border-radius:11px;border:2px solid #38bdf8;background:#020617;color:#fefce8;font-size:clamp(18px,2.5vw,23px);font-weight:900;letter-spacing:0.03em;outline:none;}",
        ".v14-td-inp:focus{border-color:#fde047;box-shadow:0 0 0 3px rgba(250,204,21,0.25);}",
        ".v14-td-unit{font-size:16px;font-weight:900;color:#7dd3fc;}",
        ".v14-td-numpad{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:340px;margin:2px auto 0;}",
        ".v14-td-nkey{min-height:44px;border-radius:10px;border:1.5px solid rgba(148,163,184,0.55);background:linear-gradient(180deg,#1e293b,#0f172a);color:#f8fafc;font-size:18px;font-weight:900;cursor:pointer;touch-action:manipulation;}",
        ".v14-td-nkey:active{transform:scale(0.95);background:#334155;}",
        ".v14-td-nkey.fn{border-color:rgba(248,113,113,0.6);color:#fecaca;font-size:14px;}",
        /* ⑨ リスニング */
        ".v14-td-lisbox{padding:12px;border-radius:12px;background:rgba(12,74,110,0.35);border:1.5px solid #38bdf8;display:flex;flex-direction:column;gap:8px;}",
        ".v14-td-lisbtns{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}",
        ".v14-td-lisbtn{min-height:40px;padding:6px 13px;border-radius:10px;border:1.5px solid #7dd3fc;background:linear-gradient(180deg,#0284c7,#0369a1);color:#fff;font-size:13px;font-weight:900;cursor:pointer;touch-action:manipulation;}",
        ".v14-td-lisbtn.sub{background:#1e293b;border-color:#94a3b8;color:#e2e8f0;}",
        ".v14-td-listext{padding:8px 10px;border-radius:8px;background:rgba(15,23,42,0.85);font-size:14px;font-weight:800;color:#e0f2fe;line-height:1.45;}",
        /* ⑩ 手書きメモ帳 */
        ".v14-td-padbox{padding:8px;border-radius:12px;background:rgba(2,6,23,0.94);border:1.5px solid rgba(250,204,21,0.55);display:none;flex-direction:column;gap:6px;}",
        ".v14-td-padbox.open{display:flex;}",
        ".v14-td-padbar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}",
        ".v14-td-colors{display:inline-flex;align-items:center;gap:5px;}",
        ".v14-td-colbtn{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,0.45);cursor:pointer;padding:0;}",
        ".v14-td-colbtn.active{transform:scale(1.16);border-color:#fff;box-shadow:0 0 0 2px #facc15;}",
        ".v14-td-padcv{width:100%;height:156px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);background-color:#0b1324;background-image:linear-gradient(rgba(56,189,248,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,0.12) 1px,transparent 1px);background-size:20px 20px;touch-action:none;cursor:crosshair;display:block;}"
      ].join("\n");
      (document.head || document.documentElement).appendChild(st);
    }

    /* -------------------------------------------------------
     * ⑥ 線結び（同単元2〜3問マッチング）
     * ------------------------------------------------------- */
    function gatherMatchPairs(nq) {
      if (!nq || !nq.unitId || nq.isNegative) return null;
      if (nq.question.length > 65 || nq.correct.text.length > 24) return null;

      var seenQ = {};
      var seenA = {};
      seenQ[normCmp(nq.question)] = true;
      seenA[normCmp(nq.correct.text)] = true;

      var cleanFn = (SL.V14Quiz && typeof SL.V14Quiz.cleanText === "function")
        ? SL.V14Quiz.cleanText
        : function (x) { return String(x == null ? "" : x); };
      var isTeacherFn = (SL.V14Quiz && typeof SL.V14Quiz.isTeacherRow === "function")
        ? SL.V14Quiz.isTeacherRow
        : function () { return false; };

      var pairs = [{ q: nq.question, a: nq.correct.text, isMain: true }];
      var v11 = SL.V11_PACKS || [];
      var v10 = SL.QUIZ_PACKS || [];
      var cands = [];

      for (var p = 0; p < v11.length; p++) {
        var arr = v11[p];
        if (!Array.isArray(arr)) continue;
        for (var i = 0; i < arr.length; i++) {
          var r = arr[i];
          if (!Array.isArray(r) || r.length < 5) continue;
          if (Number(r[0]) !== nq.unitId) continue;
          if (isTeacherFn(r[2], r[3], r[4])) continue;
          var ai = typeof r[5] === "number" ? r[5] : 0;
          var ans = Array.isArray(r[3]) ? cleanFn(r[3][ai] || "") : "";
          cands.push({ q: cleanFn(r[2] || ""), a: ans });
        }
      }
      for (var p2 = 0; p2 < v10.length; p2++) {
        var a2 = v10[p2];
        if (!Array.isArray(a2)) continue;
        for (var j = 0; j < a2.length; j++) {
          var r2 = a2[j];
          if (!r2 || Number(r2.u) !== nq.unitId) continue;
          if (isTeacherFn(r2.q, r2.c, r2.e)) continue;
          var ans2 = Array.isArray(r2.c) ? cleanFn(r2.c[r2.a || 0] || "") : "";
          cands.push({ q: cleanFn(r2.q || ""), a: ans2 });
        }
      }

      cands = shuffle(cands);
      for (var k = 0; k < cands.length && pairs.length < 3; k++) {
        var c = cands[k];
        var cq = c.q.trim();
        var ca = c.a.trim();
        if (!cq || !ca || cq.length > 65 || ca.length > 24) continue;
        if (isNegativeQuestion(cq)) continue;
        var kq = normCmp(cq);
        var ka = normCmp(ca);
        if (seenQ[kq] || seenA[ka]) continue;
        seenQ[kq] = true;
        seenA[ka] = true;
        pairs.push({ q: cq, a: ca, isMain: false });
      }
      return pairs.length >= 2 ? pairs : null;
    }

    registerRenderer("match", {
      label: "線結びマッチング",
      short: "線結び",
      icon: "🔗",
      weight: 0.85,
      canUse: function (nq) { return !!gatherMatchPairs(nq); },
    }, function (host, nq, helpers) {
      injectExtStyle();
      var pairs = gatherMatchPairs(nq);
      if (!pairs) return RENDERERS.choice4.render(host, nq, helpers);

      var lineColors = ["#38bdf8", "#facc15", "#f472b6"];
      var leftList = shuffle(pairs.map(function (p, idx) { return { pid: idx, text: p.q }; }));
      var rightList = shuffle(pairs.map(function (p, idx) { return { pid: idx, text: p.a }; }));
      var links = {}; // leftIdx -> rightIdx
      var selLeft = -1;
      var selRight = -1;

      var guide = document.createElement("div");
      guide.className = "v14-td-guide";
      guide.textContent = "左（問題）と 右（答え）を タップして すべて線で結ぼう！（" + pairs.length + "組）";
      host.appendChild(guide);

      var stage = document.createElement("div");
      stage.className = "v14-td-match-wrap";

      var leftCol = document.createElement("div");
      leftCol.className = "v14-td-match-col";
      var midSpacer = document.createElement("div");
      var rightCol = document.createElement("div");
      rightCol.className = "v14-td-match-col";

      var svg = document.createElementNS
        ? document.createElementNS("http://www.w3.org/2000/svg", "svg")
        : document.createElement("svg");
      svg.setAttribute("class", "v14-td-match-svg");
      if (svg.classList) svg.classList.add("v14-td-match-svg");

      var leftBtns = [];
      var rightBtns = [];

      var goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "v14-td-go";
      goBtn.textContent = "こたえあわせ";
      goBtn.disabled = true;

      function unlinkRight(ri) {
        Object.keys(links).forEach(function (lk) {
          if (links[lk] === ri) delete links[lk];
        });
      }

      function drawLines(resultMode) {
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        var sr = stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: 0, top: 0, width: 300, height: 200 };
        if (sr.width > 0 && sr.height > 0) {
          svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
        }
        var rightColorMap = {};
        Object.keys(links).forEach(function (lk) {
          var li = Number(lk);
          var ri = links[li];
          var col = lineColors[li % lineColors.length];
          if (resultMode) {
            col = (leftList[li].pid === rightList[ri].pid) ? "#4ade80" : "#f87171";
          }
          rightColorMap[ri] = col;
          var lb = leftBtns[li];
          var rb = rightBtns[ri];
          if (lb && rb && lb.getBoundingClientRect && rb.getBoundingClientRect && sr.width > 0) {
            var lr = lb.getBoundingClientRect();
            var rr = rb.getBoundingClientRect();
            var x1 = lr.right - sr.left;
            var y1 = lr.top + lr.height / 2 - sr.top;
            var x2 = rr.left - sr.left;
            var y2 = rr.top + rr.height / 2 - sr.top;
            if (document.createElementNS) {
              var ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
              ln.setAttribute("x1", x1.toFixed(1));
              ln.setAttribute("y1", y1.toFixed(1));
              ln.setAttribute("x2", x2.toFixed(1));
              ln.setAttribute("y2", y2.toFixed(1));
              ln.setAttribute("stroke", col);
              ln.setAttribute("stroke-width", "3.5");
              ln.setAttribute("stroke-linecap", "round");
              svg.appendChild(ln);
            }
          }
        });

        leftBtns.forEach(function (b, li) {
          var linked = (li in links);
          var col = linked ? (rightColorMap[links[li]] || lineColors[li % lineColors.length]) : "";
          b.classList.toggle("sel", selLeft === li);
          b.classList.toggle("linked", linked);
          b.style.borderColor = linked ? col : "";
          var dot = b.querySelector(".v14-td-mdot");
          if (dot) dot.style.background = linked ? col : "#0f172a";
        });
        rightBtns.forEach(function (b, ri) {
          var col = rightColorMap[ri] || "";
          b.classList.toggle("sel", selRight === ri);
          b.classList.toggle("linked", !!col);
          b.style.borderColor = col;
          var dot = b.querySelector(".v14-td-mdot");
          if (dot) dot.style.background = col || "#0f172a";
        });

        goBtn.disabled = Object.keys(links).length !== pairs.length;
      }

      leftList.forEach(function (it, li) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "v14-td-mnode left";
        tdSetChildren(b, [tdEl("span", "", it.text), tdEl("span", "v14-td-mdot", "")]);
        b.addEventListener("click", function () {
          if (helpers.isLocked()) return;
          se("cursor");
          if (li in links && selRight === -1) {
            delete links[li];
            selLeft = li;
          } else if (selRight !== -1) {
            unlinkRight(selRight);
            links[li] = selRight;
            selLeft = -1;
            selRight = -1;
          } else {
            selLeft = (selLeft === li) ? -1 : li;
          }
          drawLines(false);
        });
        leftBtns.push(b);
        leftCol.appendChild(b);
      });

      rightList.forEach(function (it, ri) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "v14-td-mnode right";
        tdSetChildren(b, [tdEl("span", "v14-td-mdot", ""), tdEl("span", "", it.text)]);
        b.addEventListener("click", function () {
          if (helpers.isLocked()) return;
          se("cursor");
          var existingL = -1;
          Object.keys(links).forEach(function (lk) { if (links[lk] === ri) existingL = Number(lk); });
          if (existingL !== -1 && selLeft === -1) {
            delete links[existingL];
            selRight = ri;
          } else if (selLeft !== -1) {
            unlinkRight(ri);
            links[selLeft] = ri;
            selLeft = -1;
            selRight = -1;
          } else {
            selRight = (selRight === ri) ? -1 : ri;
          }
          drawLines(false);
        });
        rightBtns.push(b);
        rightCol.appendChild(b);
      });

      stage.appendChild(svg);
      stage.appendChild(leftCol);
      stage.appendChild(midSpacer);
      stage.appendChild(rightCol);
      host.appendChild(stage);

      var acts = document.createElement("div");
      acts.className = "v14-td-acts";
      var clrBtn = document.createElement("button");
      clrBtn.type = "button";
      clrBtn.className = "v14-td-sub";
      clrBtn.textContent = "線をすべて消す";
      clrBtn.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        se("cursor");
        links = {};
        selLeft = -1;
        selRight = -1;
        drawLines(false);
      });
      goBtn.addEventListener("click", function () {
        if (helpers.isLocked() || Object.keys(links).length !== pairs.length) return;
        var allOk = true;
        for (var li = 0; li < leftList.length; li++) {
          var ri = links[li];
          if (ri === undefined || leftList[li].pid !== rightList[ri].pid) {
            allOk = false;
            break;
          }
        }
        drawLines(true);
        helpers.finish(allOk, {
          format: "match",
          answerText: pairs.map(function (p) { return p.q + " ＝ " + p.a; }).join(" ／ "),
        });
      });
      acts.appendChild(clrBtn);
      acts.appendChild(goBtn);
      host.appendChild(acts);
      setTimeout(function () { drawLines(false); }, 0);
      /*V14_TD_MATCH_RESIZE*/var _onRz = function () { if (!stage.parentNode) { window.removeEventListener('resize', _onRz); return; } drawLines(helpers.isLocked()); };
      if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', _onRz);
    });

    /* -------------------------------------------------------
     * ⑦ 仲間分け仕分け（2グループ分類）
     * ------------------------------------------------------- */
    registerRenderer("sort", {
      label: "仲間分け仕分け",
      short: "仲間分け",
      icon: "🗂️",
      weight: 0.75,
      canUse: function (nq) {
        return !nq.isNegative && nq.choices.length >= 3 && nq.correctList.length === 1 &&
          nq.choices.every(function (c) { return c.text.length <= 26; });
      },
    }, function (host, nq, helpers) {
      injectExtStyle();
      var place = {}; // choiceIdx -> "pool" | "yes" | "no"
      nq.choices.forEach(function (_, idx) { place[idx] = "pool"; });
      var pickedIdx = -1;

      var guide = document.createElement("div");
      guide.className = "v14-td-guide";
      guide.textContent = "カードを「⭕ この問題の答え（1まい）」と「❌ ちがうもの」に仕分けよう！";
      host.appendChild(guide);

      var poolWrap = document.createElement("div");
      poolWrap.className = "v14-td-cards";
      host.appendChild(poolWrap);

      var bins = document.createElement("div");
      bins.className = "v14-td-sort-bins";

      function makeBin(key, title) {
        var box = document.createElement("div");
        box.className = "v14-td-bin " + key;
        var hd = document.createElement("div");
        hd.className = "v14-td-bin-hd";
        hd.textContent = title;
        var items = document.createElement("div");
        items.className = "v14-td-bin-items";
        box.appendChild(hd);
        box.appendChild(items);

        box.addEventListener("click", function () {
          if (helpers.isLocked() || pickedIdx === -1) return;
          se("cursor");
          place[pickedIdx] = key;
          pickedIdx = -1;
          renderSort();
        });
        box.addEventListener("dragover", function (ev) {
          ev.preventDefault();
          box.classList.add("over");
        });
        box.addEventListener("dragleave", function () { box.classList.remove("over"); });
        box.addEventListener("drop", function (ev) {
          ev.preventDefault();
          box.classList.remove("over");
          if (helpers.isLocked()) return;
          var ci = Number(ev.dataTransfer ? ev.dataTransfer.getData("text/plain") : -1);
          if (ci >= 0 && ci < nq.choices.length) {
            se("cursor");
            place[ci] = key;
            pickedIdx = -1;
            renderSort();
          }
        });
        return { box: box, items: items };
      }

      var yesBin = makeBin("yes", "⭕ この問題の答え（1まい）");
      var noBin = makeBin("no", "❌ ちがうもの（のこり全部）");
      bins.appendChild(yesBin.box);
      bins.appendChild(noBin.box);
      host.appendChild(bins);

      var goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "v14-td-go";
      goBtn.textContent = "こたえあわせ";
      goBtn.disabled = true;

      function makeCard(c, idx, inBin) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "v14-td-scard" + (pickedIdx === idx ? " picked" : "");
        b.textContent = c.text;
        b.draggable = true;
        b.addEventListener("dragstart", function (ev) {
          if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", String(idx));
        });
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (helpers.isLocked()) return;
          se("cursor");
          if (inBin) {
            place[idx] = "pool";
            pickedIdx = -1;
          } else {
            pickedIdx = (pickedIdx === idx) ? -1 : idx;
          }
          renderSort();
        });
        return b;
      }

      function renderSort() {
        tdClear(poolWrap);
        tdClear(yesBin.items);
        tdClear(noBin.items);
        var unplaced = 0;
        nq.choices.forEach(function (c, idx) {
          var loc = place[idx];
          if (loc === "yes") yesBin.items.appendChild(makeCard(c, idx, true));
          else if (loc === "no") noBin.items.appendChild(makeCard(c, idx, true));
          else {
            unplaced++;
            poolWrap.appendChild(makeCard(c, idx, false));
          }
        });
        goBtn.disabled = (unplaced > 0);
      }

      var acts = document.createElement("div");
      acts.className = "v14-td-acts";
      var clrBtn = document.createElement("button");
      clrBtn.type = "button";
      clrBtn.className = "v14-td-sub";
      clrBtn.textContent = "もどす";
      clrBtn.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        nq.choices.forEach(function (_, idx) { place[idx] = "pool"; });
        pickedIdx = -1;
        renderSort();
      });
      goBtn.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        var ok = nq.choices.every(function (c, idx) {
          return c.correct ? place[idx] === "yes" : place[idx] === "no";
        });
        yesBin.box.classList.add(ok ? "v14-td-okmark" : "v14-td-ngmark");
        helpers.finish(ok, { format: "sort", answerText: "⭕「" + nq.correct.text + "」" });
      });
      acts.appendChild(clrBtn);
      acts.appendChild(goBtn);
      host.appendChild(acts);
      renderSort();
    });

    /* -------------------------------------------------------
     * ⑧ 直接入力（テンキー／キーボード・表記揺れ吸収）
     * ------------------------------------------------------- */
    function toHalfWidth(s) {
      return String(s || "").replace(/[！-～]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
      }).replace(/ /g, " ");
    }

    function normalizeAnswerInput(s) {
      var t = toHalfWidth(s)
        .replace(/[−―‐ー－]/g, "-")
        .replace(/[＋]/g, "+")
        .replace(/[／]/g, "/")
        .replace(/[．。]/g, ".")
        .replace(/[’']/g, "'")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
      t = t.replace(/\.+$/, "");
      return t;
    }

    function classifyDirectInput(ansText) {
      var raw = String(ansText || "").trim();
      if (!raw || raw.length > 20) return null;
      // 括弧読み分離例: "鎌倉幕府（かまくらばくふ）"
      var mPar = /^([^（()）]+)[（(]([^（()）]+)[）)]$/.exec(raw);
      var core = mPar ? mPar[1].trim() : raw;
      var reading = mPar ? mPar[2].trim() : "";

      var hw = toHalfWidth(core).replace(/[−―‐ー－]/g, "-").trim();
      // 数値＋任意単位（例: -12, 3.5, 3/4, 45°, 120cm², 80%）
      var mNum = /^([+-]?\d+(?:\.\d+)?(?:\/\d+)?)([a-zA-Z°℃％%円個本枚人回分秒時日年²³]*)$/.exec(hw);
      if (mNum && mNum[1].length <= 10) {
        var accepted = [normalizeAnswerInput(hw), normalizeAnswerInput(mNum[1])];
        return {
          kind: "number",
          unit: mNum[2] || "",
          accepted: accepted,
          hint: mNum[2] ? ("数字を入力しよう（単位：" + mNum[2] + "）") : "数字をテンキーまたはキーボードで入力しよう",
        };
      }

      // 英語1〜2語（最大18文字）
      if (/^[A-Za-z][A-Za-z0-9'’\- ]{0,17}$/.test(core)) {
        return {
          kind: "english",
          unit: "",
          accepted: [normalizeAnswerInput(core)],
          hint: "英語で入力しよう（ヒント：" + core.length + "文字・大文字小文字はどちらでもOK）",
        };
      }

      // 短い日本語語句（1〜8文字、記号なし）
      var chars = Array.from(core);
      if (chars.length >= 1 && chars.length <= 8 && !/[。、！？!?・,，]/.test(core)) {
        var acc = [normalizeAnswerInput(core)];
        if (reading) acc.push(normalizeAnswerInput(reading));
        return {
          kind: "word",
          unit: "",
          accepted: acc,
          hint: "ことばを入力しよう（ヒント：" + chars.length + "文字" + (reading ? "・ひらがなでもOK" : "") + "）",
        };
      }
      return null;
    }

    registerRenderer("input", {
      label: "直接入力",
      short: "直接入力",
      icon: "⌨️",
      weight: 0.85,
      canUse: function (nq) {
        return !nq.isNegative && !!classifyDirectInput(nq.correct.text);
      },
    }, function (host, nq, helpers) {
      injectExtStyle();
      var spec = classifyDirectInput(nq.correct.text);
      if (!spec) return RENDERERS.choice4.render(host, nq, helpers);

      var guide = document.createElement("div");
      guide.className = "v14-td-guide";
      guide.textContent = spec.hint;
      host.appendChild(guide);

      var row = document.createElement("div");
      row.className = "v14-td-inprow";

      var inp = document.createElement("input");
      inp.type = "text";
      inp.className = "v14-td-inp";
      inp.autocomplete = "off";
      inp.autocapitalize = "off";
      inp.spellcheck = false;
      inp.placeholder = spec.kind === "number" ? "ここに入力（例: 12）" : "ここに答えを入力";
      if (spec.kind === "number") inp.setAttribute("inputmode", "decimal");
      row.appendChild(inp);

      if (spec.unit) {
        var uEl = document.createElement("span");
        uEl.className = "v14-td-unit";
        uEl.textContent = spec.unit;
        row.appendChild(uEl);
      }
      host.appendChild(row);

      var goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "v14-td-go";
      goBtn.textContent = "こたえあわせ";
      goBtn.disabled = true;

      function syncInp() {
        goBtn.disabled = normalizeAnswerInput(inp.value).length === 0;
      }
      inp.addEventListener("input", syncInp);
      inp.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !goBtn.disabled) {
          ev.preventDefault();
          goBtn.click();
        }
      });

      // 数値問題は専用テンキーを表示（スマホ・タブレット快適入力）
      if (spec.kind === "number") {
        var pad = document.createElement("div");
        pad.className = "v14-td-numpad";
        var keys = ["7", "8", "9", "⌫", "4", "5", "6", "C", "1", "2", "3", "-", "0", ".", "/", "+"];
        keys.forEach(function (k) {
          var kb = document.createElement("button");
          kb.type = "button";
          kb.className = "v14-td-nkey" + (k === "⌫" || k === "C" ? " fn" : "");
          kb.textContent = k;
          kb.addEventListener("click", function () {
            if (helpers.isLocked()) return;
            se("cursor");
            if (k === "C") inp.value = "";
            else if (k === "⌫") inp.value = inp.value.slice(0, -1);
            else inp.value += k;
            syncInp();
          });
          pad.appendChild(kb);
        });
        host.appendChild(pad);
      }

      var acts = document.createElement("div");
      acts.className = "v14-td-acts";
      goBtn.addEventListener("click", function () {
        if (helpers.isLocked()) return;
        var val = normalizeAnswerInput(inp.value);
        if (!val) return;
        var ok = spec.accepted.indexOf(val) !== -1;
        inp.classList.add(ok ? "v14-td-okmark" : "v14-td-ngmark");
        helpers.finish(ok, { format: "input", answerText: nq.correct.text, entered: inp.value });
      });
      acts.appendChild(goBtn);
      host.appendChild(acts);
      setTimeout(function () { try { inp.focus(); } catch (_) { void _; } }, 30);
    });

    /* -------------------------------------------------------
     * ⑨ リスニング選択（音声読み上げ＋聞き直し）
     * ------------------------------------------------------- */
    function stopSpeech() {
      try {
        if (SL.V14QuizTTS && typeof SL.V14QuizTTS.forceStop === "function") SL.V14QuizTTS.forceStop();
        else if (SL.V14QuizTTS && typeof SL.V14QuizTTS.stop === "function") SL.V14QuizTTS.stop();
      } catch (_) { void _; }
      try {
        if (typeof window !== "undefined" && window.speechSynthesis && window.speechSynthesis.cancel) {
          window.speechSynthesis.cancel();
        }
      } catch (_) { void _; }
    }

    function speakQuestion(text, rate, isManual) {
      try {
        if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") {
          return false;
        }
        stopSpeech();
        var u = new SpeechSynthesisUtterance(String(text || ""));
        var asciiOnly = /^[A-Za-z0-9\s.,!?'"()\-:;]+$/.test(u.text);
        u.lang = asciiOnly ? "en-US" : "ja-JP";
        u.rate = rate || 1.0;
        /*V14_TD_LISTEN_META*/u._v14Meta={isListen:true,isListenManual:!!isManual,baseRate:rate||1.0};window.speechSynthesis.speak(u);
        return true;
      } catch (_) {
        return false;
      }
    }

    registerRenderer("listen", {
      label: "リスニング問題",
      short: "リスニング",
      icon: "🎧",
      weight: 0.7,
      canUse: function (nq) {
        var hasSp = (typeof window !== "undefined" && !!window.speechSynthesis);
        return hasSp && nq.question.length >= 8 && nq.question.length <= 140 && nq.choices.length >= 2;
      },
    }, function (host, nq, helpers) {
      injectExtStyle();
      var guide = document.createElement("div");
      guide.className = "v14-td-guide";
      guide.textContent = "音声をよくきいて、正しい答えを1つ選ぼう！";
      host.appendChild(guide);

      var box = document.createElement("div");
      box.className = "v14-td-lisbox";

      var btns = document.createElement("div");
      btns.className = "v14-td-lisbtns";

      var playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "v14-td-lisbtn";
      playBtn.textContent = "🔊 もう一度きく";
      playBtn.addEventListener("click", function () { speakQuestion(nq.question, 1.0, true); });

      var slowBtn = document.createElement("button");
      slowBtn.type = "button";
      slowBtn.className = "v14-td-lisbtn";
      slowBtn.textContent = "🐢 ゆっくりきく";
      slowBtn.addEventListener("click", function () { speakQuestion(nq.question, 0.78, true); });

      var showBtn = document.createElement("button");
      showBtn.type = "button";
      showBtn.className = "v14-td-lisbtn sub";
      showBtn.textContent = "👀 問題文を表示";

      var txtEl = document.createElement("div");
      txtEl.className = "v14-td-listext";
      txtEl.textContent = "🎧 音声再生中…（聞きとれないときは「問題文を表示」を押せます）";
      var revealed = false;
      showBtn.addEventListener("click", function () {
        revealed = !revealed;
        txtEl.textContent = revealed ? nq.question : "🎧 音声問題（タップで問題文を表示）";
        showBtn.textContent = revealed ? "🙈 問題文をかくす" : "👀 問題文を表示";
      });

      btns.appendChild(playBtn);
      btns.appendChild(slowBtn);
      btns.appendChild(showBtn);
      box.appendChild(btns);
      box.appendChild(txtEl);
      host.appendChild(box);

      var cHolder = document.createElement("div");
      host.appendChild(cHolder);
      RENDERERS.choice4.render(cHolder, nq, Object.assign({}, helpers, {
        finish: function (ok, det) {
          stopSpeech();
          det = det || {};
          det.format = "listen";
          helpers.finish(ok, det);
        },
      }));
      setTimeout(function () { speakQuestion(nq.question, 1.0); }, 60);
    });

    /* -------------------------------------------------------
     * ⑩ 手書き計算・メモ帳（全形式共通ツール）
     * ------------------------------------------------------- */
    registerTool("scratchpad", { label: "手書きメモ" }, function (ctx) {
      injectExtStyle();
      var toolsBar = ctx.toolsBar;
      var toolArea = ctx.toolArea;
      if (!toolsBar || !toolArea) return;

      var toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "v14-td-tbtn";
      toggleBtn.textContent = "✏️ メモ";
      toggleBtn.title = "手書き計算・メモ帳を開く";
      toolsBar.appendChild(toggleBtn);

      var padBox = document.createElement("div");
      padBox.className = "v14-td-padbox";

      var padBar = document.createElement("div");
      padBar.className = "v14-td-padbar";

      var colorsWrap = document.createElement("div");
      colorsWrap.className = "v14-td-colors";
      var penColor = "#ffffff";
      var isEraser = false;
      var palette = ["#ffffff", "#facc15", "#38bdf8", "#f87171"];
      var colBtns = [];

      palette.forEach(function (hex, idx) {
        var cb = document.createElement("button");
        cb.type = "button";
        cb.className = "v14-td-colbtn" + (idx === 0 ? " active" : "");
        cb.style.background = hex;
        cb.addEventListener("click", function () {
          isEraser = false;
          penColor = hex;
          eraserBtn.classList.remove("on");
          colBtns.forEach(function (x, i) { x.classList.toggle("active", i === idx); });
        });
        colBtns.push(cb);
        colorsWrap.appendChild(cb);
      });

      var eraserBtn = document.createElement("button");
      eraserBtn.type = "button";
      eraserBtn.className = "v14-td-tbtn";
      eraserBtn.textContent = "消しゴム";
      eraserBtn.addEventListener("click", function () {
        isEraser = !isEraser;
        eraserBtn.classList.toggle("on", isEraser);
        if (isEraser) colBtns.forEach(function (x) { x.classList.remove("active"); });
      });

      var clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "v14-td-tbtn";
      clearBtn.textContent = "全消去";

      padBar.appendChild(colorsWrap);
      var rightActs = document.createElement("div");
      rightActs.className = "v14-td-colors";
      rightActs.appendChild(eraserBtn);
      rightActs.appendChild(clearBtn);
      padBar.appendChild(rightActs);
      padBox.appendChild(padBar);

      var cv = document.createElement("canvas");
      cv.className = "v14-td-padcv";
      cv.width = 560;
      cv.height = 156;
      padBox.appendChild(cv);
      toolArea.appendChild(padBox);

      var drawing = false;
      var lastPt = null;

      function getCtx2d() {
        try { return cv.getContext("2d"); } catch (_) { return null; }
      }

      function syncCanvasSize() {
        var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { width: 0 };
        if (r.width > 120 && Math.abs(cv.width - Math.round(r.width)) > 20) {
          cv.width = Math.round(r.width);
        }
      }

      function getPos(ev) {
        var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0, width: cv.width, height: cv.height };
        var sx = r.width > 0 ? (cv.width / r.width) : 1;
        var sy = r.height > 0 ? (cv.height / r.height) : 1;
        return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
      }

      cv.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        drawing = true;
        lastPt = getPos(ev);
        try { cv.setPointerCapture(ev.pointerId); } catch (_) { void _; }
      });
      cv.addEventListener("pointermove", function (ev) {
        if (!drawing || !lastPt) return;
        ev.preventDefault();
        var g = getCtx2d();
        if (!g) return;
        var pt = getPos(ev);
        g.save();
        g.lineCap = "round";
        g.lineJoin = "round";
        if (isEraser) {
          g.globalCompositeOperation = "destination-out";
          g.lineWidth = 18;
        } else {
          g.globalCompositeOperation = "source-over";
          g.strokeStyle = penColor;
          g.lineWidth = 3;
        }
        g.beginPath();
        g.moveTo(lastPt.x, lastPt.y);
        g.lineTo(pt.x, pt.y);
        g.stroke();
        g.restore();
        lastPt = pt;
      });
      function endDraw() { drawing = false; lastPt = null; }
      cv.addEventListener("pointerup", endDraw);
      cv.addEventListener("pointercancel", endDraw);

      clearBtn.addEventListener("click", function () {
        var g = getCtx2d();
        if (g) g.clearRect(0, 0, cv.width, cv.height);
      });

      toggleBtn.addEventListener("click", function () {
        var willOpen = !padBox.classList.contains("open");
        padBox.classList.toggle("open", willOpen);
        toggleBtn.classList.toggle("on", willOpen);
        if (willOpen) setTimeout(syncCanvasSize, 0);
        /*V14_TD_PAD_RZ*/setTimeout(function () { try { window.dispatchEvent(new Event('resize')); } catch (_) { void _; } }, 20);
      });
    });

    SL.V14Tabdori._extVer = 1;
    SL.V14Tabdori._classifyDirectInput = classifyDirectInput;
    SL.V14Tabdori._normalizeAnswerInput = normalizeAnswerInput;
    SL.V14Tabdori._gatherMatchPairs = gatherMatchPairs;
  })();
  /* V14_TABDORI_EXT_END */
})();

/* V14_TABDORI_BRIDGE_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var TD = SL.V14Tabdori;
  if (!TD || (SL.V14TabdoriBridge && SL.V14TabdoriBridge._ver === 1)) return;

  var EXCL_SEL = "#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud,[id^='sl-mp-'],.v14-bfx-banner,.v12-qswap-bar,.v14-td-wrap,.v14-td-host";
  var SKIP_BTN_RE = /^(?:はい|いいえ|やめる|とじる|閉じる|もどる|戻る|キャンセル|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|つづける|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|ひらめき|★ひらめき|挑戦|ちょうせん|ヒント|2択にしぼる|みんなの予想|観客|仲間に相談|電話|ドロップアウト|最終決定|×|x|X|✕|✖|もう一度|もういちど|リトライ|やりなおす|そうび|装備|セーブ|きろく|編成|ほしとび)$/;
  var LABEL_RE = /^\s*(?:[▶▸►・●○◎◆◇★☆]\s*)?(?:[①②③④⑤⑥]|[1-6０-６]\s*[.．)）:：、]|[\[［【][1-6０-６A-Da-dア-エ][\]］】]|[A-Da-dＡ-Ｄ]\s*[.．)）:：]|[ア-エ]\s*[.．)）:：、])\s*/;
  var ANS_CLS_RE = /(?:^|\s)(?:is-correct|is-wrong|correct|wrong|answered|selected-ans|quiz-done)(?:\s|$)/i;

  var recentQuizzes = [];
  var activeMounts = [];
  var packIndex = null;
  var packSig = "";
  var scanTimer = 0;
  var scanning = false;

  function toHalf(s) {
    return String(s == null ? "" : s)
      .replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/\u3000/g, " ");
  }

  function keyStr(s) {
    return toHalf(s)
      .replace(/[’']/g, "'")
      .replace(/[”"]/g, '"')
      .replace(/[\s\u3000\r\n]+/g, "")
      .trim()
      .toLowerCase();
  }

  function stripLabel(s) {
    var raw = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    var st = raw.replace(LABEL_RE, "").trim();
    return st || raw;
  }

  function buttonTextCandidates(btn) {
    var out = [];
    function push(v) {
      var k = keyStr(v);
      if (k && out.indexOf(k) === -1) out.push(k);
    }
    var raw = String((btn && btn.textContent) || "").replace(/\s+/g, " ").trim();
    if (!raw) return out;
    push(raw);
    push(stripLabel(raw));
    // 先頭の子要素が短い番号バッジ（1, ①, A 等）のとき残りを結合
    var ch = btn.children || [];
    if (ch.length >= 2) {
      var first = String(ch[0].textContent || "").trim();
      if (first.length <= 3 && /^[1-6０-６①-⑥A-Da-dア-エ▶▸・.．)）:：\[\]]+$/.test(first)) {
        var rest = "";
        for (var i = 1; i < ch.length; i++) rest += String(ch[i].textContent || "");
        push(rest);
      }
    }
    // バッジと本文が連結された "1東京" 等への補助候補
    if (raw.length >= 2 && /^[1-4①-④A-Dア-エ]/.test(raw) && !/^[1-4][0-9.,\/%°円個本枚人回分秒時日年]/.test(raw)) {
      push(raw.slice(1));
    }
    return out;
  }

  function pushRecentQuiz(raw) {
    if (!raw || typeof raw !== "object") return;
    var nq = TD.normalizeQuiz(raw);
    if (!nq && Array.isArray(raw) && raw.length >= 2 && raw.some(function (x) { return x && typeof x === "object" && x.correct === true; })) {
      nq = {
        question: "",
        choices: raw.map(function (x, idx) {
          return { text: String(x && (x.text != null ? x.text : (x.label || ""))), correct: !!(x && x.correct), origIdx: idx };
        }),
        explain: "",
        unit: null,
        unitId: 0,
        subject: "",
        grade: "",
        meta: {},
        isNegative: false,
      };
    }
    if (!nq || !Array.isArray(nq.choices) || nq.choices.length < 2) return;
    recentQuizzes.unshift({ q: nq, ts: Date.now() });
    if (recentQuizzes.length > 16) recentQuizzes.length = 16;
  }

  function hookSources() {
    // 1. LearnedQuizSwap (createSession & sess.swap)
    var sw = SL.LearnedQuizSwap || SL.QuizSwap;
    if (!sw) {
      var keys = Object.keys(SL);
      for (var i = 0; i < keys.length; i++) {
        var v = SL[keys[i]];
        if (v && typeof v === "object" && typeof v.createSession === "function" && typeof v.mountBar === "function") {
          sw = v;
          break;
        }
      }
    }
    if (sw && !sw._v14TdHooked && typeof sw.createSession === "function") {
      sw._v14TdHooked = true;
      var origCS = sw.createSession;
      sw.createSession = function (initialQuiz, opts) {
        if (initialQuiz) pushRecentQuiz(initialQuiz);
        var sess = origCS.apply(this, arguments);
        if (sess && typeof sess.swap === "function" && !sess._v14TdHooked) {
          sess._v14TdHooked = true;
          var origSwap = sess.swap;
          sess.swap = function () {
            var res = origSwap.apply(this, arguments);
            if (res && res.quiz) pushRecentQuiz(res.quiz);
            else if (sess.curQuiz) pushRecentQuiz(sess.curQuiz);
            schedScan(30);
            return res;
          };
        }
        schedScan(30);
        return sess;
      };
    }

    // 2. V14Quiz (generate / pickFallbackConcrete)
    if (SL.V14Quiz && !SL.V14Quiz._v14TdHooked) {
      SL.V14Quiz._v14TdHooked = true;
      ["generate", "pickFallbackConcrete"].forEach(function (fn) {
        if (typeof SL.V14Quiz[fn] === "function") {
          var o = SL.V14Quiz[fn];
          SL.V14Quiz[fn] = function () {
            var r = o.apply(this, arguments);
            if (r) { pushRecentQuiz(r); schedScan(40); }
            return r;
          };
        }
      });
    }

    // 3. HiramekiV9
    if (SL.HiramekiV9 && !SL.HiramekiV9._v14TdHooked) {
      SL.HiramekiV9._v14TdHooked = true;
      ["pickQuizByUnit", "pickQuiz", "getQuiz", "buildQuiz", "pickRandomQuiz", "pickReviewQuiz", "createQuiz"].forEach(function (fn) {
        if (typeof SL.HiramekiV9[fn] === "function") {
          var o = SL.HiramekiV9[fn];
          SL.HiramekiV9[fn] = function () {
            var r = o.apply(this, arguments);
            if (r && typeof r === "object" && (Array.isArray(r.choices) || Array.isArray(r.c))) {
              pushRecentQuiz(r);
              schedScan(40);
            }
            return r;
          };
        }
      });
    }

    // 4. slEnsureChoicesShuffled (フォールバック選択肢取得)
    if (typeof window.slEnsureChoicesShuffled === "function" && !window.slEnsureChoicesShuffled._v14TdHooked) {
      var origSh = window.slEnsureChoicesShuffled;
      var wrapped = function () {
        var r = origSh.apply(this, arguments);
        if (Array.isArray(r) && r.length >= 2) pushRecentQuiz(r);
        return r;
      };
      wrapped._v14TdHooked = true;
      window.slEnsureChoicesShuffled = wrapped;
    }
  }

  function ensurePackIndex() {
    var v11 = SL.V11_PACKS || [];
    var v10 = SL.QUIZ_PACKS || [];
    var sig = v11.length + ":" + v10.length;
    if (packIndex && packSig === sig) return packIndex;
    packSig = sig;
    var bySig = {};
    var rows = [];
    var clean = (SL.V14Quiz && typeof SL.V14Quiz.cleanText === "function")
      ? SL.V14Quiz.cleanText
      : function (x) { return String(x == null ? "" : x); };

    function addRow(uid, diff, q, cArr, ansIdx, exp) {
      if (!q || !Array.isArray(cArr) || cArr.length < 2) return;
      var qClean = clean(q);
      var cClean = cArr.map(function (x) { return clean(x); });
      var ai = (typeof ansIdx === "number" && ansIdx >= 0 && ansIdx < cClean.length) ? ansIdx : 0;
      var cKeys = cClean.map(keyStr);
      var csig = cKeys.slice().sort().join("\u0001");
      var entry = { u: Number(uid) || 0, t: diff || 1, q: qClean, qk: keyStr(qClean), c: cClean, ck: cKeys, a: ai, e: clean(exp || "") };
      rows.push(entry);
      if (!bySig[csig]) bySig[csig] = entry;
      else if (Array.isArray(bySig[csig])) bySig[csig].push(entry);
      else bySig[csig] = [bySig[csig], entry];
    }

    for (var p = 0; p < v11.length; p++) {
      var arr = v11[p];
      if (!Array.isArray(arr)) continue;
      for (var i = 0; i < arr.length; i++) {
        var r = arr[i];
        if (Array.isArray(r) && r.length >= 5) addRow(r[0], r[1], r[2], r[3], (typeof r[5] === "number" ? r[5] : 0), r[4]);
      }
    }
    for (var p2 = 0; p2 < v10.length; p2++) {
      var arr2 = v10[p2];
      if (!Array.isArray(arr2)) continue;
      for (var j = 0; j < arr2.length; j++) {
        var r2 = arr2[j];
        if (r2 && r2.q && Array.isArray(r2.c)) addRow(r2.u, r2.d || 1, r2.q, r2.c, r2.a || 0, r2.e || "");
      }
    }
    packIndex = { bySig: bySig, rows: rows };
    return packIndex;
  }

  function mapButtonsToChoices(btnCandsList, choiceTexts, correctIdxSet) {
    var used = {};
    var mapped = [];
    for (var bi = 0; bi < btnCandsList.length; bi++) {
      var cands = btnCandsList[bi];
      var found = -1;
      for (var pass = 0; pass < cands.length && found === -1; pass++) {
        var ck = cands[pass];
        for (var ci = 0; ci < choiceTexts.length; ci++) {
          if (used[ci]) continue;
          if (keyStr(choiceTexts[ci]) === ck) {
            found = ci;
            break;
          }
        }
      }
      if (found === -1) return null;
      used[found] = true;
      mapped.push({ text: String(choiceTexts[found]), correct: !!correctIdxSet[found], origIdx: bi });
    }
    var okCount = 0;
    for (var m = 0; m < mapped.length; m++) if (mapped[m].correct) okCount++;
    return okCount === 1 ? mapped : null;
  }

  function extractQuestionFromModal(modal, btns) {
    var best = "";
    var bestScore = -1;
    var nodes = modal.querySelectorAll ? modal.querySelectorAll("p, div, h2, h3, h4, span") : [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest && el.closest(".v12-qswap-bar,.v14-td-wrap,.v14-td-host")) continue;
      if (el.querySelector && el.querySelector("button")) continue;
      var t = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length < 8 || t.length > 260) continue;
      if (/^(?:正解報酬|【単元】|【節】|目安:|テンポ最適化|まだ習ってない)/.test(t)) continue;
      var sc = t.length + (/[？?。]/.test(t) ? 40 : 0) + (/(?:どれ|なに|何|いつ|どこ|だれ|誰|なぜ|求め|計算|答え|選べ|選び)/.test(t) ? 50 : 0);
      if (sc > bestScore) { bestScore = sc; best = t; }
    }
    return best;
  }

  function buildNormalizedFromMapped(base, mappedChoices, modal, btns) {
    var qText = (base && base.question) ? String(base.question).trim() : extractQuestionFromModal(modal, btns);
    if (!qText || qText.length < 4) return null;
    // 【教科／学年】等の先頭タグを外したクリーンな問題文を抽出
    var cleanQ = qText.replace(/^【[^】]{1,26}】\s*/, "").trim() || qText;
    var unitId = (base && base.unitId) || (base && base.unit && base.unit.id) || 0;
    var unit = (base && base.unit) || (unitId && SL.DB && typeof SL.DB.getById === "function" ? SL.DB.getById(unitId) : null);
    var correctIdx = 0;
    for (var i = 0; i < mappedChoices.length; i++) if (mappedChoices[i].correct) { correctIdx = i; break; }
    return TD.normalizeQuiz({
      question: cleanQ,
      choices: mappedChoices,
      explain: (base && base.explain) || "",
      unit: unit,
      unitId: unitId,
      subject: (base && base.subject) || (unit && unit.subject) || "",
      grade: (base && base.grade) || (unit && unit.grade) || "",
      meta: Object.assign({ unitId: unitId }, (base && base.meta) || {}),
      ansIdx: correctIdx,
    });
  }

  function resolveQuizForButtons(modal, btns) {
    var btnCands = btns.map(buttonTextCandidates);
    if (btnCands.some(function (a) { return a.length === 0; })) return null;
    var modalKey = keyStr(modal.textContent || "");

    // A) 直近フックで取得したクイズオブジェクトと照合
    for (var i = 0; i < recentQuizzes.length; i++) {
      var rq = recentQuizzes[i].q;
      if (!rq || rq.choices.length < btns.length) continue;
      if (rq.question) {
        var rqk = keyStr(rq.question.replace(/^【[^】]{1,26}】\s*/, ""));
        if (rqk.length >= 6 && modalKey.indexOf(rqk.slice(0, Math.min(20, rqk.length))) === -1) continue;
      }
      var texts = rq.choices.map(function (c) { return c.text; });
      var okSet = {};
      rq.choices.forEach(function (c, idx) { if (c.correct) okSet[idx] = true; });
      var mapped = mapButtonsToChoices(btnCands, texts, okSet);
      if (mapped) {
        // question が空（slEnsureChoicesShuffled由来）ならパックから補完を試みる
        var built = buildNormalizedFromMapped(rq, mapped, modal, btns);
        if (built) return built;
      }
    }

    // B) パックインデックス（4択セット完全一致）
    var idxObj = ensurePackIndex();
    var primaryKeys = btnCands.map(function (a) { return a[1] || a[0]; });
    var rawKeys = btnCands.map(function (a) { return a[0]; });
    var sigCands = [
      primaryKeys.slice().sort().join("\u0001"),
      rawKeys.slice().sort().join("\u0001"),
    ];
    for (var si = 0; si < sigCands.length; si++) {
      var hit = idxObj.bySig[sigCands[si]];
      if (!hit) continue;
      var list = Array.isArray(hit) ? hit : [hit];
      for (var hi = 0; hi < list.length; hi++) {
        var row = list[hi];
        if (row.qk.length >= 6 && modalKey.indexOf(row.qk) === -1 && modalKey.indexOf(row.qk.slice(0, 18)) === -1) continue;
        var okS = {};
        okS[row.a] = true;
        var mp = mapButtonsToChoices(btnCands, row.c, okS);
        if (mp) {
          return buildNormalizedFromMapped({ question: row.q, explain: row.e, unitId: row.u }, mp, modal, btns);
        }
      }
    }

    // C) 部分一致フォールバック（2〜3択の難易度やラベル差異時）
    if (btns.length >= 2 && modalKey.length >= 12) {
      var rows = idxObj.rows;
      for (var ri = 0; ri < rows.length; ri++) {
        var rw = rows[ri];
        if (rw.qk.length < 8 || modalKey.indexOf(rw.qk) === -1) continue;
        var okR = {};
        okR[rw.a] = true;
        var mp2 = mapButtonsToChoices(btnCands, rw.c, okR);
        if (mp2) {
          return buildNormalizedFromMapped({ question: rw.q, explain: rw.e, unitId: rw.u }, mp2, modal, btns);
        }
      }
    }
    return null;
  }

  function isMpGuest() {
    try {
      var tr = SL.MP && SL.MP.Transport;
      return !!(tr && typeof tr.isOnline === "function" && tr.isOnline() && typeof tr.isGuest === "function" && tr.isGuest());
    } catch (_) {
      return false;
    }
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList && el.classList.contains("v14-td-hidden-orig")) return false;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden")) return false;
    } catch (_) { void _; }
    if (typeof el.getBoundingClientRect === "function") {
      var r = el.getBoundingClientRect();
      if (el.tagName === "BUTTON" && r.width === 0 && r.height === 0) return false;
    }
    return true;
  }

  function isInDoc(el) {
    if (!el || !document.body) return false;
    if (typeof el.isConnected === "boolean") return el.isConnected;
    return typeof document.body.contains === "function" ? document.body.contains(el) : true;
  }

  function isChoiceButtonCandidate(btn) {
    if (!btn || btn.tagName !== "BUTTON") return false;
    if (btn.disabled || btn.getAttribute("aria-disabled") === "true") return false;
    if (btn.closest && btn.closest(EXCL_SEL)) return false;
    if (ANS_CLS_RE.test(String(btn.className || ""))) return false;
    if (!isVisible(btn)) return false;
    var txt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!txt || txt.length > 140) return false;
    if (SKIP_BTN_RE.test(txt)) return false;
    if (/^(?:まだ習ってない|小1・4月の別の問題|🔄)/.test(txt)) return false;
    return true;
  }

  function findChoiceGroups() {
    var groups = [];
    var parentMap = [];
    var allBtns = document.querySelectorAll("button");
    for (var i = 0; i < allBtns.length; i++) {
      var b = allBtns[i];
      if (!isChoiceButtonCandidate(b)) continue;
      var p = b.parentElement;
      if (!p || p === document.body || (p.closest && p.closest(EXCL_SEL))) continue;
      var slot = -1;
      for (var j = 0; j < parentMap.length; j++) {
        if (parentMap[j].parent === p) { slot = j; break; }
      }
      if (slot === -1) {
        parentMap.push({ parent: p, btns: [b] });
      } else {
        parentMap[slot].btns.push(b);
      }
    }
    for (var k = 0; k < parentMap.length; k++) {
      var g = parentMap[k];
      if (g.btns.length >= 2 && g.btns.length <= 4) {
        // 既に回答済みの兄弟ボタンが混ざっていないか確認
        var sibBtns = g.parent.children || [];
        var hasDisabledChoice = false;
        for (var s = 0; s < sibBtns.length; s++) {
          var sb = sibBtns[s];
          if (sb.tagName === "BUTTON" && sb.disabled && !SKIP_BTN_RE.test(String(sb.textContent || "").trim())) {
            hasDisabledChoice = true;
            break;
          }
        }
        if (!hasDisabledChoice) groups.push(g);
      }
    }
    return groups;
  }

  function findModalRoot(choicesParent) {
    var direct = choicesParent.closest && choicesParent.closest("#sl-battle-quiz-modal,#battle-subpanel,[data-hq],dialog,[role='dialog']");
    if (direct) return direct;
    var cur = choicesParent.parentElement;
    var best = choicesParent.parentElement || choicesParent;
    for (var d = 0; d < 5 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      if (cur.id === "battle-overlay") break;
      var tLen = String(cur.textContent || "").length;
      if (tLen >= 20 && tLen <= 3200) best = cur;
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (cs && (cs.position === "fixed" || cs.position === "absolute") && tLen <= 3200) return cur;
      } catch (_) { void _; }
      cur = cur.parentElement;
    }
    return best;
  }

  function findQuestionEl(modal, nq) {
    var targetKey = keyStr(nq.question);
    if (!targetKey || targetKey.length < 6) return null;
    var head = targetKey.slice(0, Math.min(20, targetKey.length));
    var nodes = modal.querySelectorAll ? modal.querySelectorAll("p, div, h2, h3, h4, span") : [];
    var best = null;
    var bestLen = 99999;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest && el.closest(".v14-td-host,.v14-td-wrap,.v12-qswap-bar")) continue;
      if (el.querySelector && el.querySelector("button")) continue;
      var ek = keyStr(el.textContent || "");
      if (ek.indexOf(head) !== -1 && ek.length < bestLen && ek.length <= targetKey.length + 40) {
        best = el;
        bestLen = ek.length;
      }
    }
    return best;
  }

  function syncBgmHold() {
    var qbgm = SL.V14QuizBGM;
    if (!qbgm) return;
    var needHold = false;
    for (var i = 0; i < activeMounts.length; i++) {
      if (!activeMounts[i].answered && isInDoc(activeMounts[i].host)) {
        needHold = true;
        break;
      }
    }
    qbgm._tdHold = needHold;
  }

  function setQuestionHidden(rec, hide) {
    if (!rec || !rec.qEl || !rec.qEl.classList) return;
    if (hide) {
      rec.qEl.classList.add("v14-td-hidden-orig");
      rec.qHidden = true;
    } else if (rec.qHidden) {
      rec.qEl.classList.remove("v14-td-hidden-orig");
      rec.qHidden = false;
    }
  }

  function destroyRecord(rec) {
    if (!rec) return;
    /*V14_TD_CLR_DONE*/if (rec.modal && rec.modal.dataset && rec.modal.dataset.v14TdDone === rec.sig) delete rec.modal.dataset.v14TdDone;
    setQuestionHidden(rec, false);
    if (Array.isArray(rec.btns)) {
      rec.btns.forEach(function (b) {
        if (b && b.classList) b.classList.remove("v14-td-hidden-orig");
      });
    }
    /*V14_TD_SWAP_UNLOCK*/if (rec.host && rec.host.querySelector) { var _w = rec.host.querySelector('[data-v14-td-locked]'); if (_w) _w.removeAttribute('data-v14-td-locked'); }
    if (rec.inst && typeof rec.inst.destroy === "function") {
      try { rec.inst.destroy(); } catch (_) { void _; }
    }
    if (rec.host && rec.host.parentNode) {
      try { rec.host.parentNode.removeChild(rec.host); } catch (_) { void _; }
    }
  }

  function cleanupStale() {
    var keep = [];
    for (var i = 0; i < activeMounts.length; i++) {
      var rec = activeMounts[i];
      var alive = isInDoc(rec.host) && isInDoc(rec.modal) && rec.btns.length > 0 && isInDoc(rec.btns[0]);
      if (alive && rec.modal && !isVisible(rec.modal)) alive = false;
      /*V14_TD_SIG_RECHECK*/if (alive && makeSig(rec.modal, rec.btns) !== rec.sig) alive = false;
      if (!alive) {
        destroyRecord(rec);
      } else {
        keep.push(rec);
      }
    }
    activeMounts = keep;
    syncBgmHold();
  }

  function makeSig(modal, btns) {
    return btns.map(function (b) { return keyStr(b.textContent || "").slice(0, 32); }).join("|");
  }

  function mountOnGroup(group) {
    var parent = group.parent;
    var btns = group.btns;
    var modal = findModalRoot(parent);
    if (!modal) return false;

    var sig = makeSig(modal, btns);
    if (modal.dataset && modal.dataset.v14TdDone === sig) return false;

    // 同一親またはモーダルに既存マウントがある場合
    for (var i = activeMounts.length - 1; i >= 0; i--) {
      if (activeMounts[i].parent === parent || activeMounts[i].modal === modal) {
        if (activeMounts[i].sig === sig) return false;
        destroyRecord(activeMounts[i]);
        activeMounts.splice(i, 1);
      }
    }

    var nq = resolveQuizForButtons(modal, btns);
    if (!nq) return false;

    var host = document.createElement("div");
    host.className = "v14-td-host";
    host.style.width = "100%";

    // グリッド崩れを避けるため、可能な限り choices 親要素の直前に全幅配置
    if (parent.parentNode) {
      parent.parentNode.insertBefore(host, parent);
    } else {
      parent.insertBefore(host, btns[0]);
    }

    // 元の4択ボタンのみ個別非表示（同階層の解説・閉じるボタン等は隠さない）
    btns.forEach(function (b) {
      if (b && b.classList) b.classList.add("v14-td-hidden-orig");
    });

    var rec = {
      modal: modal,
      parent: parent,
      btns: btns,
      host: host,
      sig: sig,
      qEl: findQuestionEl(modal, nq),
      qHidden: false,
      answered: false,
      inst: null,
    };

    
    /*V14_TD_CLEAR_SUPP_START*/
    try {
      if (SL.V14HumanTTS && typeof SL.V14HumanTTS.clearSuppress === "function") SL.V14HumanTTS.clearSuppress();
      if (SL.V14QuizBGM && typeof SL.V14QuizBGM.clearCooldown === "function") SL.V14QuizBGM.clearCooldown();
    } catch (_) { void _; }
    /*V14_TD_CLEAR_SUPP_END*/
    var predMode = TD.pickFormat(nq, {});
    var delayMs = predMode === "choice4" ? 80 : 280;

    var inst = TD.mount({
      container: host,
      quiz: nq,
      forceMode: predMode,
      choiceButtons: btns,
      delayMs: delayMs,
      onResult: function (isCorrect, detail) {
        rec.answered = true;
        if (modal.dataset) modal.dataset.v14TdDone = sig;
        setQuestionHidden(rec, false);
        syncBgmHold();

        var pickIdx = -1;
        if (isCorrect) {
          pickIdx = nq.correctIdx;
        } else if (detail && typeof detail.pickedOrigIdx === "number" && detail.pickedOrigIdx !== nq.correctIdx) {
          pickIdx = detail.pickedOrigIdx;
        } else {
          for (var k = 0; k < btns.length; k++) {
            if (k !== nq.correctIdx) { pickIdx = k; break; }
          }
        }
        var target = btns[pickIdx] || btns[0];
        if (target && typeof target.click === "function") {
          try {
            target.disabled = false;
            target.click();
          } catch (_) { void _; }
        }
      },
    });

    if (!inst) {
      destroyRecord(rec);
      return false;
    }

    rec.inst = inst;
    activeMounts.push(rec);

    // リスニング形式のときは元の問題文を一時的に隠す
    function syncListenHide() {
      setQuestionHidden(rec, !rec.answered && inst.getFormat() === "listen");
    }
    syncListenHide();
    var sel = host.querySelector ? host.querySelector(".v14-td-sel") : null;
    if (sel) sel.addEventListener("change", function () { setTimeout(syncListenHide, 0); });

    // 戦闘・イベント時の思考BGMホールド更新
    syncBgmHold();
    return true;
  }

  function scan() {
    if (scanning || !document.body) return 0;
    scanning = true;
    var mounted = 0;
    try {
      hookSources();
      cleanupStale();
      if (isMpGuest()) return 0;
      var groups = findChoiceGroups();
      for (var i = 0; i < groups.length; i++) {
        if (mountOnGroup(groups[i])) mounted++;
      }
    } finally {
      scanning = false;
    }
    return mounted;
  }

  function schedScan(ms) {
    if (scanTimer || scanning) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      scan();
    }, typeof ms === "number" ? ms : 150);
  }

  function injectStableStyle() {
    if (document.getElementById("v14-tabdori-stable-style")) return;
    var st = document.createElement("style");
    st.id = "v14-tabdori-stable-style";
    st.textContent = [
      ".v14-td-host,.v14-td-wrap{overflow-anchor:none!important;contain:layout style!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-wrap button{transform:none!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-tbtn,#battle-subpanel.v13-popup-open .v14-ht-btn{min-height:28px!important;padding:3px 9px!important;font-size:11.5px!important;border-radius:8px!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-elim{min-height:44px!important;padding:0!important;width:42px!important;font-size:15px!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-colbtn{min-height:26px!important;width:26px!important;height:26px!important;padding:0!important;border-radius:50%!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-nkey{min-height:42px!important;padding:4px!important;font-size:17px!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-c4btn{min-height:44px!important;padding:9px 12px!important;font-size:15px!important;}",
      "#battle-subpanel.v13-popup-open .v14-td-sub,#battle-subpanel.v13-popup-open .v14-td-go{min-height:40px!important;padding:7px 14px!important;font-size:13.5px!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }
  function init() {
    injectStableStyle();
    hookSources();
    scan();
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function (muts) {
        if (scanning) return;
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t && t.closest && t.closest("#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,.v14-td-host,.v14-td-wrap,#v14-tts-pill,#v14-tts-hud,.v14-bfx-banner,#v12-enemy-hp-wrap,.battle-party-row,#v13-ally-stage,#gamepad")) continue;
          schedScan(150);
          break;
        }
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "hidden"],
      });
    }
    window.addEventListener("load", function () { hookSources(); schedScan(120); });
  }

  SL.V14TabdoriBridge = {
    _ver: 1,
    scan: scan,
    pushRecentQuiz: pushRecentQuiz,
    getActiveCount: function () { return activeMounts.length; },
    destroyAll: function () {
      while (activeMounts.length) destroyRecord(activeMounts.pop());
      syncBgmHold();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_TABDORI_BRIDGE_END */

/* V14_TD_PROMPT_APPEND_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14TdPromptAppend && SL.V14TdPromptAppend._ver === 1) return;

  var STYLE_ID = "v14-td-prompt-append-style";
  var FORBIDDEN_IDS = {
    "battle-overlay": 1,
    "menu-overlay": 1,
    "topbar": 1,
    "hud": 1,
    "title-screen": 1,
    "gamepad": 1,
    "v14-tts-pill": 1,
    "v14-tts-hud": 1
  };
  var EXCL_INST_ANC = ".v14-td-tools,button,select,textarea,input,.v14-td-c4row,.v14-td-oxbtn,.v14-td-mbtn,.v14-td-card,.v14-td-scard,.v14-td-tile,.v14-td-mnode,.v14-td-memo";
  var KNOWN_INST_CLS = /\b(?:v14-td-sub|v14-td-inst|v14-td-hint|v14-td-guide|v14-td-lead|v14-td-note|v14-td-prompt|v14-td-desc)\b/;
  var INST_RE = /(?:まちがい|間違い|あてはまらない|あてはまる|でないもの|ちがう|ただしい|正しい|すべて|ぜんぶ|じゅんばん|順番|ならべ|並べ|くみあわせ|組み合わ|つなごう|つなげ|えらぼう|選ぼう|こたえよう|答えよう|タップ|クリック|にゅうりょく|入力|きいて|聞いて|○\s*か\s*×|まる\s*か\s*ばつ)[\s\S]{0,48}(?:えらぼう|選ぼう|ならべ|並べ|つなごう|つなげ|こたえよう|答えよう|タップ|入力|チェック|押そう|おそう|いれよう|入れよう)/;
  var INST_KNOWN_RE = /(?:えらぼう|選ぼう|ならべ|並べ|つなごう|つなげ|こたえよう|答えよう|入力|タップ|あと\s*\d+|まちがい|間違い|あてはまらない|すべて|ぜんぶ|\d+\s*こ)/;
  var WARN_RE = /(?:まちがい|間違い|あてはまらない|でないもの|ちがう|誤り|あやまり)/;
  var META_RE = /(?:【単元】|【節】|学年\s*[:：]|教科\s*[:：]|属性一致|正解報酬|目安\s*[:：]|まだ習ってない)/;
  var Q_HINT_IDCLS = /(?:quiz[-_]?q|q[-_]?text|qtext|question|stem|bq[-_]?q|hq[-_]?q)/i;
  var Q_BAD_IDCLS = /(?:modal|overlay|backdrop|wrap|choices|choice|options|meta|header|badge|tag|pill|toolbar|tools|footer|swap|btn|button)/i;

  var isSyncing = false;
  var syncTimer = 0;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "[data-v14-td-src-hidden='1']{display:none!important;}",
      "[data-v14-td-src-big='1']{font-size:1.15rem!important;font-weight:900!important;line-height:1.45!important;color:#fde047!important;background:rgba(234,179,8,0.16)!important;padding:6px 10px!important;border-radius:8px!important;border:1.5px solid rgba(250,204,21,0.65)!important;margin:6px 0 8px!important;}",
      "[data-v14-td-src-big='1'][data-v14-td-inst-kind='info']{color:#bae6fd!important;background:rgba(56,189,248,0.14)!important;border-color:rgba(56,189,248,0.55)!important;}",
      "[data-v14-td-inst]::after{content:' ' attr(data-v14-td-inst);display:inline;font-size:0.96em;font-weight:900;line-height:1.45;color:#fde047;background:rgba(234,179,8,0.18);padding:1px 7px;border-radius:6px;text-decoration:underline;text-decoration-color:rgba(250,204,21,0.7);text-underline-offset:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone;}",
      "[data-v14-td-inst][data-v14-td-inst-kind='info']::after{color:#bae6fd;background:rgba(56,189,248,0.15);text-decoration-color:rgba(125,211,252,0.65);}",
      ".v14-td-q-append{font-size:1.05em;font-weight:900;line-height:1.45;color:#fde047;background:rgba(234,179,8,0.18);padding:3px 9px;border-radius:7px;margin-top:4px;margin-bottom:4px;display:inline-block;border:1px solid rgba(250,204,21,0.55);}",
      ".v14-td-q-append[data-v14-td-inst-kind='info']{color:#bae6fd;background:rgba(56,189,248,0.15);border-color:rgba(125,211,252,0.5);}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function normText(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) { void _; }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isOwnHidden(el) {
    return !!(el && el.getAttribute && el.getAttribute("data-v14-td-src-hidden") === "1");
  }

  function isElVisible(el, ignoreOwnHide) {
    if (!el || el.nodeType !== 1 || el.hidden) return false;
    if (el.style && el.style.display === "none") return false;
    if (ignoreOwnHide && isOwnHidden(el)) return true;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity || "1") === 0)) {
        return false;
      }
    } catch (_) { void _; }
    return true;
  }

  function isTreeVisibleUpTo(el, stopAt, ignoreOwnHideOnEl) {
    var cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (!isElVisible(cur, ignoreOwnHideOnEl && cur === el)) return false;
      if (cur === stopAt) break;
      cur = cur.parentElement;
    }
    return true;
  }

  function isBeforeInDom(a, b, root) {
    if (!a || !b || a === b) return false;
    if (typeof a.compareDocumentPosition === "function") {
      try { return !!(a.compareDocumentPosition(b) & 4); } catch (_) { void _; }
    }
    var found = 0; // 1=a先, 2=b先
    (function walk(node) {
      if (found || !node) return;
      if (node === a) { found = 1; return; }
      if (node === b) { found = 2; return; }
      var kids = node.children || [];
      for (var i = 0; i < kids.length; i++) walk(kids[i]);
    })(root || document.body);
    return found === 1;
  }

  function isPartyText(txt) {
    return /HP\s*\d+\s*\/\s*\d+/.test(txt) && /MP\s*\d+\s*\/\s*\d+/.test(txt);
  }

  function isForbiddenContainer(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el === document.body || el === document.documentElement) return true;
    if (el.id && FORBIDDEN_IDS[el.id]) return true;
    if (el.querySelector && el.querySelector("#game-canvas")) return true;
    return false;
  }

  function isFlexOrGrid(el) {
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (!cs) return false;
      var d = String(cs.display || "");
      return d === "flex" || d === "inline-flex" || d === "grid" || d === "inline-grid";
    } catch (_) {
      return false;
    }
  }

  function setAttrIfDiff(el, k, v) {
    if (!el || !el.setAttribute) return false;
    if (el.getAttribute && el.getAttribute(k) === v) return false;
    el.setAttribute(k, v);
    return true;
  }

  function removeAttrIfHas(el, k) {
    if (!el || !el.removeAttribute) return false;
    if (el.getAttribute && el.getAttribute(k) === null) return false;
    el.removeAttribute(k);
    return true;
  }

  function findInstEl(wrap) {
    if (!wrap || !wrap.querySelectorAll) return null;
    var nodes = wrap.querySelectorAll("div,p,span,small,em,strong,header,label");
    var best = null;
    var bestScore = -999;

    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || el === wrap) continue;
      if (el.closest && el.closest(EXCL_INST_ANC)) continue;
      if (el.querySelector && el.querySelector("button,input,select,textarea,canvas,svg,.v14-td-c4row,.v14-td-tools")) continue;
      if (!isTreeVisibleUpTo(el, wrap, true)) continue;

      var txt = normText(el.textContent);
      if (txt.length < 6 || txt.length > 130) continue;

      var cls = String(el.className || "");
      var isKnown = KNOWN_INST_CLS.test(cls);
      var hit = INST_RE.test(txt) || (isKnown && INST_KNOWN_RE.test(txt));
      if (!hit) continue;

      // 分割<span>（指示文 + カウント「（3こ／あと 3こ）」）の場合は親の1行要素へ繰り上げ
      var row = el;
      var par = row.parentElement;
      if (par && par !== wrap && (par.tagName === "DIV" || par.tagName === "P" || par.tagName === "HEADER")) {
        if (!(par.closest && par.closest(EXCL_INST_ANC)) &&
            !(par.querySelector && par.querySelector("button,input,select,textarea,canvas,svg,.v14-td-c4row,.v14-td-tools"))) {
          var ptxt = normText(par.textContent);
          if (ptxt.length >= txt.length && ptxt.length <= 130) {
            var isInlineChild = (row.tagName !== "DIV" && row.tagName !== "P" && row.tagName !== "HEADER");
            var addsCount = !/(?:あと\s*\d+|\d+\s*こ)/.test(txt) && /(?:あと\s*\d+|\d+\s*こ)/.test(ptxt);
            if (isInlineChild || addsCount) {
              row = par;
              txt = ptxt;
              isKnown = isKnown || KNOWN_INST_CLS.test(String(row.className || ""));
            }
          }
        }
      }

      var sc = 10;
      if (WARN_RE.test(txt)) sc += 30;
      if (/(?:あと\s*\d+|\d+\s*こ)/.test(txt)) sc += 20;
      if (isKnown) sc += 20;
      if (row.tagName === "DIV" || row.tagName === "P") sc += 8;
      sc -= Math.min(20, i * 0.5);

      if (sc > bestScore) {
        bestScore = sc;
        best = row;
      }
    }
    return best;
  }

  function findQuestionEl(wrap) {
    var host = (wrap.closest && wrap.closest(".v14-td-host")) || wrap;
    var cur = host.parentElement;
    var containers = [];
    for (var d = 0; d < 5 && cur && !isForbiddenContainer(cur); d++) {
      containers.push(cur);
      if (cur.id === "sl-battle-quiz-modal" || cur.id === "battle-subpanel" || cur.tagName === "DIALOG") break;
      cur = cur.parentElement;
    }

    for (var ci = 0; ci < containers.length; ci++) {
      var cont = containers[ci];
      var nodes = cont.querySelectorAll ? cont.querySelectorAll("div,p,h1,h2,h3,h4,section,article,span") : [];
      var best = null;
      var bestScore = -999;

      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!el || el === cont || el === host || el === wrap) continue;
        if (isInside(el, host) || isInside(host, el)) continue;
        if (el.getAttribute && el.getAttribute("data-v14-td-q-append") === "1") continue;
        if (el.closest && el.closest(".v12-qswap-bar,#v14-tts-pill,#v14-tts-hud,button,select,textarea,input")) continue;
        if (el.querySelector && el.querySelector("button,select,input,textarea,canvas,#game-canvas,.v14-td-host,.v14-td-wrap,.v12-qswap-bar")) continue;
        if (!isTreeVisibleUpTo(el, cont, false)) continue;
        if (!isBeforeInDom(el, host, cont)) continue;

        var txt = normText(el.textContent);
        if (txt.length < 6 || txt.length > 800) continue;
        if (META_RE.test(txt) || isPartyText(txt)) continue;

        var blockKids = el.querySelectorAll ? el.querySelectorAll("div,p,section,article,h1,h2,h3,h4,ul,ol").length : 0;
        var idc = String(el.id || "") + " " + String(el.className || "");

        var sc = 0;
        if (Q_HINT_IDCLS.test(idc) && !Q_BAD_IDCLS.test(idc)) sc += 40;
        if (Q_BAD_IDCLS.test(idc)) sc -= 25;
        if (/[？?]$/.test(txt)) sc += 26;
        else if (/(?:どれ|ですか|なさい|ましょう|。)$/.test(txt)) sc += 16;
        if (txt.length >= 12) sc += 12;
        if (el.tagName === "P" || el.tagName === "DIV" || /^H[1-4]$/.test(el.tagName)) sc += 8;
        if (el.parentElement === host.parentElement) sc += 10;

        try {
          var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
          var fs = cs ? parseFloat(cs.fontSize) : NaN;
          if (isFinite(fs)) {
            if (fs >= 18) sc += 18;
            else if (fs >= 15) sc += 10;
            else if (fs <= 12) sc -= 12;
          }
        } catch (_) { void _; }

        sc -= blockKids * 22;

        if (sc > bestScore) {
          bestScore = sc;
          best = el;
        }
      }

      if (best && bestScore >= 10) return best;
    }
    return null;
  }

  function clearUnused(activeQAttrEls, activeSrcHiddenEls, activeSrcBigEls, activeAppendEls) {
    var changed = 0;

    var qMarked = document.querySelectorAll("[data-v14-td-inst]");
    for (var i = 0; i < qMarked.length; i++) {
      if (activeQAttrEls.indexOf(qMarked[i]) === -1) {
        if (removeAttrIfHas(qMarked[i], "data-v14-td-inst")) changed++;
        removeAttrIfHas(qMarked[i], "data-v14-td-inst-kind");
      }
    }

    var hMarked = document.querySelectorAll("[data-v14-td-src-hidden='1']");
    for (var j = 0; j < hMarked.length; j++) {
      if (activeSrcHiddenEls.indexOf(hMarked[j]) === -1) {
        if (removeAttrIfHas(hMarked[j], "data-v14-td-src-hidden")) changed++;
      }
    }

    var bMarked = document.querySelectorAll("[data-v14-td-src-big='1']");
    for (var k = 0; k < bMarked.length; k++) {
      if (activeSrcBigEls.indexOf(bMarked[k]) === -1) {
        if (removeAttrIfHas(bMarked[k], "data-v14-td-src-big")) changed++;
        removeAttrIfHas(bMarked[k], "data-v14-td-inst-kind");
      }
    }

    var aMarked = document.querySelectorAll("[data-v14-td-q-append='1']");
    for (var m = 0; m < aMarked.length; m++) {
      if (activeAppendEls.indexOf(aMarked[m]) === -1) {
        if (aMarked[m].parentNode && aMarked[m].parentNode.removeChild) {
          aMarked[m].parentNode.removeChild(aMarked[m]);
          changed++;
        }
      }
    }
    return changed;
  }

  function findNextSiblingEl(el) {
    if (!el || !el.parentElement) return null;
    if (el.nextElementSibling) return el.nextElementSibling;
    var kids = el.parentElement.children || [];
    var idx = kids.indexOf(el);
    return (idx >= 0 && idx + 1 < kids.length) ? kids[idx + 1] : null;
  }

  function sync() {
    if (isSyncing || !document.body) return 0;
    isSyncing = true;
    var changes = 0;
    try {
      injectStyle();
      var activeQAttrEls = [];
      var activeSrcHiddenEls = [];
      var activeSrcBigEls = [];
      var activeAppendEls = [];

      var wraps = document.querySelectorAll(".v14-td-wrap");
      for (var i = 0; i < wraps.length; i++) {
        var wrap = wraps[i];
        if (!wrap || !isTreeVisibleUpTo(wrap, document.body, false)) continue;

        var instEl = findInstEl(wrap);
        if (!instEl) continue;

        var txt = normText(instEl.textContent);
        if (!txt) continue;

        var kind = WARN_RE.test(txt) ? "warn" : "info";
        var qEl = findQuestionEl(wrap);

        if (qEl) {
          // 既に問題文の本文に全く同じ文言が含まれている場合は重複追加を避ける
          var qTxt = normText(qEl.textContent);
          if (qTxt.indexOf(txt) !== -1) {
            if (setAttrIfDiff(instEl, "data-v14-td-src-hidden", "1")) changes++;
            activeSrcHiddenEls.push(instEl);
            continue;
          }

          if (!isFlexOrGrid(qEl)) {
            if (setAttrIfDiff(qEl, "data-v14-td-inst", txt)) changes++;
            if (setAttrIfDiff(qEl, "data-v14-td-inst-kind", kind)) changes++;
            activeQAttrEls.push(qEl);
          } else if (qEl.parentElement) {
            var nextEl = findNextSiblingEl(qEl);
            var ap = (nextEl && nextEl.getAttribute && nextEl.getAttribute("data-v14-td-q-append") === "1") ? nextEl : null;
            if (!ap) {
              ap = document.createElement("div");
              ap.className = "v14-td-q-append";
              ap.setAttribute("data-v14-td-q-append", "1");
              if (qEl.parentElement.insertBefore) {
                qEl.parentElement.insertBefore(ap, nextEl || null);
              } else {
                qEl.parentElement.appendChild(ap);
              }
              changes++;
            }
            if (ap.textContent !== txt) {
              ap.textContent = txt;
              changes++;
            }
            if (setAttrIfDiff(ap, "data-v14-td-inst-kind", kind)) changes++;
            activeAppendEls.push(ap);
          }

          if (setAttrIfDiff(instEl, "data-v14-td-src-hidden", "1")) changes++;
          activeSrcHiddenEls.push(instEl);
        } else {
          // フォールバック：問題文要素が特定できない場合は元要素を隠さず拡大強調
          if (setAttrIfDiff(instEl, "data-v14-td-src-big", "1")) changes++;
          if (setAttrIfDiff(instEl, "data-v14-td-inst-kind", kind)) changes++;
          activeSrcBigEls.push(instEl);
        }
      }

      changes += clearUnused(activeQAttrEls, activeSrcHiddenEls, activeSrcBigEls, activeAppendEls);
    } finally {
      isSyncing = false;
    }
    return changes;
  }

  function schedSync(ms) {
    if (isSyncing || syncTimer) return;
    syncTimer = setTimeout(function () {
      syncTimer = 0;
      sync();
    }, typeof ms === "number" ? ms : 20);
    if (syncTimer && syncTimer.unref) syncTimer.unref();
  }

  function init() {
    injectStyle();
    sync();
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function () {
        if (!isSyncing) schedSync(20);
      });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.addEventListener) {
      var onAct = function (ev) {
        var t = ev && ev.target;
        if (t && t.closest && t.closest(".v14-td-wrap,.v12-qswap-bar")) {
          schedSync(15);
        }
      };
      document.addEventListener("click", onAct, true);
      document.addEventListener("change", onAct, true);
    }
  }

  SL.V14TdPromptAppend = {
    _ver: 1,
    sync: sync
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_TD_PROMPT_APPEND_END */
