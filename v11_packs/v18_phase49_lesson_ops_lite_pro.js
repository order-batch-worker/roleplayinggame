/* === Star Lineage DX Phase 49B: SLCFG49 Lesson Flow Pack, Pre/Post Growth Analytics, Lite Render Mode, Alt+L Search/Pin & Alt+9 Hub === */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = g.SL = g.SL || {};
  if (SL.V18Phase49LessonOpsLitePro && SL.V18Phase49LessonOpsLitePro._ver >= 1) return;

  var FLOW_KEY = "sl_v18_p49_lesson_flow_v1";
  var LITE_KEY = "sl_v18_p49_lite_ux_v1";
  var MODAL_ID = "v18-p49-ops-lite-modal";
  var CODE_PREFIX = "SLCFG49-";
  var LITE_STYLE_ID = "v18-p49-lite-render-style";

  var ASPECTS = [
    { id: "compare", label: "比較" },
    { id: "cause", label: "因果" },
    { id: "structure", label: "構造" },
    { id: "change", label: "変化" },
    { id: "model", label: "モデル" },
    { id: "purpose", label: "目的" }
  ];
  var ASPECT_IDS = ASPECTS.map(function (a) { return a.id; });

  var LESSON_FLOW_TEMPLATES = {
    band10: {
      id: "band10", name: "帯学習10分パック", totalSec: 600,
      phases: [{ name: "導入・めあて", sec: 120 }, { name: "重点演習", sec: 300 }, { name: "終末3分振り返り", sec: 180 }]
    },
    lesson45: {
      id: "lesson45", name: "小学校45分展開パック", totalSec: 2700,
      phases: [{ name: "導入", sec: 420 }, { name: "展開・演習", sec: 1500 }, { name: "まとめ探究", sec: 600 }, { name: "終末3分振り返り", sec: 180 }]
    },
    lesson50: {
      id: "lesson50", name: "中学校50分展開パック", totalSec: 3000,
      phases: [{ name: "導入", sec: 480 }, { name: "展開・追究", sec: 1680 }, { name: "表現・共有", sec: 660 }, { name: "終末3分振り返り", sec: 180 }]
    },
    inquiry50: {
      id: "inquiry50", name: "単元末ミニ探究50分パック", totalSec: 3000,
      phases: [{ name: "課題確認", sec: 300 }, { name: "ミニ探究ワーク", sec: 1920 }, { name: "6観点ルーブリック評価", sec: 600 }, { name: "終末3分振り返り", sec: 180 }]
    }
  };

  var LAUNCHER_CATALOG = [
    { id: "v18-p46-go-fam", label: "家庭だより", keywords: "family a4 家庭 持ち帰り 声かけ" },
    { id: "v18-p46-go-col", label: "匿名協働", keywords: "collab slc46 協働 共有 srl" },
    { id: "v18-p46-go-rpg", label: "三代メモリアル", keywords: "rpg memorial boss 図鑑 ブレイク" },
    { id: "v18-p46-go-ud", label: "UD設定", keywords: "ud tts ふりがな 読み上げ alt+u" },
    { id: "v18-p46-go-save", label: "セーブ移行", keywords: "save transfer マージ 引き継ぎ" },
    { id: "v18-p48-go-hub", label: "授業振り返り (Alt+8)", keywords: "phase48 srs 振り返り 帯学習 slcfg48" },
    { id: "v18-p49-go-hub", label: "授業展開＆軽量モード (Alt+9)", keywords: "phase49 slcfg49 pre post 変容 軽量 省電力 lite" },
    { id: "v18-p49-go-inquiry", label: "ミニ探究＆協力レイド", keywords: "phase49 inquiry rubric 探究 ルーブリック リレー 石碑 レイド slrd49" },
    { id: "v18-p49-toggle-lite", label: "省電力・軽量描画切替", keywords: "lite eco power 軽量 描画 省電力" }
  ];

  var teacherMemory = { lastFlowCode: "", lastPrePost: null };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripPii(s) {
    var t = String(s == null ? "" : s);
    t = t.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[非表示]");
    t = t.replace(/0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{3,4}/g, "[非表示]");
    t = t.replace(/\d{3}-\d{4}/g, "[非表示]");
    t = t.replace(/[1-6１-６]年[1-9１-９]組[^\s、。・,()（）]{1,8}/g, "[匿名児童生徒]");
    t = t.replace(/[1-9１-９]組[0-9０-９]{1,2}番/g, "[匿名]");
    t = t.replace(/\d{7,}/g, "[番号非表示]");
    return t.trim();
  }

  function csvSafe(val) {
    var s = stripPii(val == null ? "" : String(val)).replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return "\"" + s.replace(/"/g, "\"\"") + "\"";
  }

  function safeJsonParse(raw, fb) {
    try { return raw ? JSON.parse(raw) : fb; } catch (_) { return fb; }
  }

  function getLs(k) {
    try { return typeof localStorage !== "undefined" ? localStorage.getItem(k) : null; } catch (_) { return null; }
  }

  function setLs(k, v) {
    try { if (typeof localStorage !== "undefined") localStorage.setItem(k, v); return true; } catch (_) { return false; }
  }

  function utf8ToBytes(str) {
    var out = [], s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
        var c2 = s.charCodeAt(++i);
        c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 0x3F), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
    }
    return out;
  }

  function bytesToUtf8(bytes) {
    var out = "", i = 0;
    while (i < bytes.length) {
      var b1 = bytes[i++];
      if (b1 < 0x80) out += String.fromCharCode(b1);
      else if ((b1 & 0xE0) === 0xC0 && i < bytes.length) {
        out += String.fromCharCode(((b1 & 0x1F) << 6) | (bytes[i++] & 0x3F));
      } else if ((b1 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
        out += String.fromCharCode(((b1 & 0x0F) << 12) | ((bytes[i++] & 0x3F) << 6) | (bytes[i++] & 0x3F));
      } else if ((b1 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
        var cp = (((b1 & 0x07) << 18) | ((bytes[i++] & 0x3F) << 12) | ((bytes[i++] & 0x3F) << 6) | (bytes[i++] & 0x3F)) - 0x10000;
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
      }
    }
    return out;
  }

  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function toBase64Url(str) {
    var bytes = utf8ToBytes(str), out = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var b1 = bytes[i], b2 = i + 1 < bytes.length ? bytes[i + 1] : 0, b3 = i + 2 < bytes.length ? bytes[i + 2] : 0;
      out += B64[b1 >> 2] + B64[((b1 & 3) << 4) | (b2 >> 4)];
      if (i + 1 < bytes.length) out += B64[((b2 & 15) << 2) | (b3 >> 6)];
      if (i + 2 < bytes.length) out += B64[b3 & 63];
    }
    return out;
  }

  function fromBase64Url(b64) {
    var s = String(b64 || "").replace(/[^A-Za-z0-9\-_]/g, ""), bytes = [];
    for (var i = 0; i < s.length; i += 4) {
      var c1 = B64.indexOf(s[i]), c2 = B64.indexOf(s[i + 1]);
      var c3 = i + 2 < s.length ? B64.indexOf(s[i + 2]) : -1;
      var c4 = i + 3 < s.length ? B64.indexOf(s[i + 3]) : -1;
      if (c1 < 0 || c2 < 0) return null;
      bytes.push((c1 << 2) | (c2 >> 4));
      if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2));
      if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4);
    }
    return bytesToUtf8(bytes);
  }

  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }

  function isTeacherUnlocked() {
    if (typeof SL._v18TeacherUnlocked === "boolean") return SL._v18TeacherUnlocked;
    try {
      if (SL.V18Phase48ClassOpsPro && typeof SL.V18Phase48ClassOpsPro.isTeacherUnlocked === "function" && SL.V18Phase48ClassOpsPro.isTeacherUnlocked()) return true;
      if (SL.V18Phase47SchoolRepairPro && typeof SL.V18Phase47SchoolRepairPro.isTeacherUnlocked === "function" && SL.V18Phase47SchoolRepairPro.isTeacherUnlocked()) return true;
      if (SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.isTeacherUnlocked === "function" && SL.V18Phase46SchoolPro.isTeacherUnlocked()) return true;
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.isTeacherUnlocked === "function" && SL.V18Phase45Pro.isTeacherUnlocked()) return true;
    } catch (_) { void _; }
    return false;
  }

  function clearTeacherMemory() {
    teacherMemory.lastFlowCode = "";
    teacherMemory.lastPrePost = null;
    return true;
  }

  /* === 案D: 省電力・軽量描画モード & ピン留め設定 === */
  function loadLitePrefs() {
    var d = safeJsonParse(getLs(LITE_KEY), null);
    if (!d || typeof d !== "object") return { version: 1, liteRender: false, pinnedTiles: [] };
    return {
      version: 1,
      liteRender: !!d.liteRender,
      pinnedTiles: Array.isArray(d.pinnedTiles) ? d.pinnedTiles.filter(function (x) { return typeof x === "string"; }).slice(0, 12) : []
    };
  }

  function saveLitePrefs(st) {
    setLs(LITE_KEY, JSON.stringify(st));
    return st;
  }

  function applyLiteDomState(enabled) {
    if (typeof document === "undefined") return false;
    var val = enabled ? "1" : "0";
    var targets = [];
    if (document.documentElement) targets.push(document.documentElement);
    if (document.body) targets.push(document.body);
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (typeof el.setAttribute === "function") el.setAttribute("data-v18-lite-render", val);
      el._v18LiteRender = val;
    }
    var styleEl = document.getElementById(LITE_STYLE_ID);
    if (enabled) {
      if (!styleEl && (document.head || document.body)) {
        styleEl = document.createElement("style");
        styleEl.id = LITE_STYLE_ID;
        styleEl.textContent = "[data-v18-lite-render='1'] *, [data-v18-lite-render='1'] *::before, [data-v18-lite-render='1'] *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; box-shadow: none !important; backdrop-filter: none !important; }";
        (document.head || document.body).appendChild(styleEl);
      }
    } else if (styleEl && styleEl.parentNode) {
      styleEl.parentNode.removeChild(styleEl);
    }
    return targets.length > 0;
  }

  function setLitePrefs(partial) {
    var cur = loadLitePrefs();
    var p = partial && typeof partial === "object" ? partial : {};
    if (typeof p.liteRender === "boolean") cur.liteRender = p.liteRender;
    if (Array.isArray(p.pinnedTiles)) cur.pinnedTiles = p.pinnedTiles.slice(0, 12);
    saveLitePrefs(cur);
    applyLiteDomState(cur.liteRender);
    if (p.syncUd && SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
      try {
        SL.V18Phase45Pro.setUdPrefs({ reducedMotion: cur.liteRender, ecoSync: cur.liteRender });
      } catch (_) { void _; }
    }
    return cur;
  }

  /* === 案B: SLCFG49 授業展開パック（SLCFG48/47 後方互換） === */
  function loadActiveFlow() {
    var d = safeJsonParse(getLs(FLOW_KEY), null);
    if (!d || typeof d !== "object") {
      return { templateId: "lesson50", label: LESSON_FLOW_TEMPLATES.lesson50.name, phases: LESSON_FLOW_TEMPLATES.lesson50.phases, focusAspect: "compare", liteRender: false };
    }
    return d;
  }

  function encodeLessonFlowCode(opts) {
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var o = opts && typeof opts === "object" ? opts : {};
    var tpl = LESSON_FLOW_TEMPLATES[o.templateId] || LESSON_FLOW_TEMPLATES.lesson50;
    var rate = Number(o.ttsRate);
    if (!isFinite(rate) || rate < 0.5 || rate > 2.0) rate = 1.0;
    var payload = {
      v: 49,
      templateId: tpl.id,
      label: stripPii(o.label || tpl.name).slice(0, 64),
      phases: Array.isArray(o.phases) && o.phases.length > 0 ? o.phases.slice(0, 6) : tpl.phases,
      focusAspect: ASPECT_IDS.indexOf(o.focusAspect) >= 0 ? o.focusAspect : "compare",
      furigana: o.furigana !== false,
      reducedMotion: !!o.reducedMotion || !!o.liteRender,
      ttsRate: Math.round(rate * 100) / 100,
      liteRender: !!o.liteRender,
      ecoMode: o.ecoMode !== false
    };
    var b64 = toBase64Url(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLCFG49");
    var code = CODE_PREFIX + b64 + "." + sig;
    teacherMemory.lastFlowCode = code;
    return { ok: true, code: code, payload: payload };
  }

  function decodeLessonFlowCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(CODE_PREFIX.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "invalid_format" };
    var b64 = body.slice(0, dot), sig = body.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLCFG49") !== sig) return { ok: false, error: "checksum_mismatch" };
    var obj = safeJsonParse(fromBase64Url(b64), null);
    if (!obj || obj.v !== 49 || !obj.templateId) return { ok: false, error: "invalid_payload" };
    obj.label = stripPii(obj.label || "").slice(0, 64);
    return { ok: true, payload: obj };
  }

  function applyLessonFlowOrLegacyCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) === 0) {
      var dec = decodeLessonFlowCode(s);
      if (!dec.ok) return dec;
      var p = dec.payload;
      setLs(FLOW_KEY, JSON.stringify(p));
      try {
        if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
          SL.V18Phase45Pro.setUdPrefs({
            furigana: !!p.furigana,
            reducedMotion: !!p.reducedMotion || !!p.liteRender,
            ttsRate: p.ttsRate,
            ecoSync: !!p.ecoMode || !!p.liteRender
          });
        }
      } catch (_) { void _; }
      setLitePrefs({ liteRender: !!p.liteRender });
      return { ok: true, compat: "SLCFG49", payload: p };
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

  /* === 案B: 単元前後 (Pre/Post) 変容分析・SVG A4・BOM付CSV === */
  function parseAnonSampleList(list) {
    var arr = Array.isArray(list) ? list : [], out = [];
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (typeof it === "string") {
        var t = it.trim();
        if (t.indexOf("SLC46-") === 0 && SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.decodeCollabCode === "function") {
          var d46 = SL.V18Phase46SchoolPro.decodeCollabCode(t);
          if (d46 && d46.ok && d46.payload) {
            var asp = ASPECT_IDS.indexOf(d46.payload.aspect) >= 0 ? d46.payload.aspect : "compare";
            out.push({
              unitName: stripPii(d46.payload.unit || "単元").slice(0, 48),
              score: Number(d46.payload.score) || 72,
              aspects: [asp],
              note: stripPii(d46.payload.insight || "").slice(0, 120)
            });
          }
        }
      } else if (it && typeof it === "object") {
        var asps = Array.isArray(it.aspects) ? it.aspects.filter(function (a) { return ASPECT_IDS.indexOf(a) >= 0; }) : [];
        if (asps.length === 0 && ASPECT_IDS.indexOf(it.aspect) >= 0) asps = [it.aspect];
        if (asps.length === 0) asps = ["compare"];
        out.push({
          unitName: stripPii(it.unitName || "単元").slice(0, 48),
          score: Math.max(0, Math.min(100, Number(it.score) || 60)),
          aspects: asps,
          note: stripPii(it.note || it.learned || "").slice(0, 120)
        });
      }
    }
    return out;
  }

  function analyzePrePostGrowth(preItems, postItems, opts) {
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var o = opts && typeof opts === "object" ? opts : {};
    var pre = parseAnonSampleList(preItems);
    var post = parseAnonSampleList(postItems);
    var preMap = {}, postMap = {};
    ASPECT_IDS.forEach(function (id) { preMap[id] = { sum: 0, cnt: 0 }; postMap[id] = { sum: 0, cnt: 0 }; });

    var preTotal = 0, postTotal = 0;
    pre.forEach(function (x) {
      preTotal += x.score;
      x.aspects.forEach(function (a) { preMap[a].sum += x.score; preMap[a].cnt++; });
    });
    post.forEach(function (x) {
      postTotal += x.score;
      x.aspects.forEach(function (a) { postMap[a].sum += x.score; postMap[a].cnt++; });
    });

    var preAvg = pre.length > 0 ? Math.round((preTotal / pre.length) * 10) / 10 : 0;
    var postAvg = post.length > 0 ? Math.round((postTotal / post.length) * 10) / 10 : 0;
    var deltaAvg = Math.round((postAvg - preAvg) * 10) / 10;

    var aspectRows = ASPECTS.map(function (a) {
      var p1 = preMap[a.id].cnt > 0 ? Math.round((preMap[a.id].sum / preMap[a.id].cnt) * 10) / 10 : preAvg;
      var p2 = postMap[a.id].cnt > 0 ? Math.round((postMap[a.id].sum / postMap[a.id].cnt) * 10) / 10 : postAvg;
      var d = Math.round((p2 - p1) * 10) / 10;
      return { id: a.id, label: a.label, preAvg: p1, postAvg: p2, delta: d, preCount: preMap[a.id].cnt, postCount: postMap[a.id].cnt };
    });

    var improvedAspects = aspectRows.filter(function (r) { return r.delta > 0; }).map(function (r) { return r.id; });
    var focusNextAspects = aspectRows.slice().sort(function (a, b) { return a.postAvg - b.postAvg; }).slice(0, 2).map(function (r) { return r.id; });
    var analysis = {
      unitName: stripPii(o.unitName || (post[0] && post[0].unitName) || (pre[0] && pre[0].unitName) || "単元変容分析").slice(0, 64),
      teacherMemo: stripPii(o.teacherMemo || "単元前後での見方・考え方の伸びを確認し、次単元の導入発問へ生かす。").slice(0, 240),
      preCount: pre.length, postCount: post.length,
      preAvg: preAvg, postAvg: postAvg, deltaAvg: deltaAvg,
      aspectRows: aspectRows, improvedAspects: improvedAspects, focusNextAspects: focusNextAspects,
      generatedAt: new Date().toISOString()
    };
    teacherMemory.lastPrePost = analysis;
    return { ok: true, analysis: analysis };
  }

  function buildPrePostSvg(analysis) {
    var rows = (analysis && analysis.aspectRows) || [];
    var bars = rows.map(function (r, idx) {
      var x = 42 + idx * 84;
      var h1 = Math.max(4, Math.round((r.preAvg / 100) * 130));
      var h2 = Math.max(4, Math.round((r.postAvg / 100) * 130));
      var dTxt = (r.delta >= 0 ? "+" : "") + r.delta;
      return "<rect x='" + x + "' y='" + (165 - h1) + "' width='22' height='" + h1 + "' fill='#94a3b8' rx='3'/>" +
        "<rect x='" + (x + 26) + "' y='" + (165 - h2) + "' width='22' height='" + h2 + "' fill='#2563eb' rx='3'/>" +
        "<text x='" + (x + 24) + "' y='184' text-anchor='middle' font-size='11' fill='#0f172a'>" + esc(r.label) + "</text>" +
        "<text x='" + (x + 24) + "' y='" + Math.max(14, 158 - Math.max(h1, h2)) + "' text-anchor='middle' font-size='10' fill='#047857'>" + esc(dTxt) + "</text>";
    }).join("");
    return "<svg viewBox='0 0 560 210' width='560' height='210' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='単元前後6観点変容グラフ'>" +
      "<line x1='24' y1='165' x2='540' y2='165' stroke='#334155' stroke-width='1.5'/>" +
      bars +
      "<text x='30' y='204' font-size='10' fill='#64748b'>■灰: 単元前(Pre)  ■青: 単元後(Post)</text>" +
      "</svg>";
  }

  function buildPrePostSvgEl(analysis) {
    var NS = "http://www.w3.org/2000/svg";
    var mkSvg = function (tag, attrs) {
      var el = (typeof document.createElementNS === "function") ? document.createElementNS(NS, tag) : document.createElement(tag);
      if (attrs) {
        var ks = Object.keys(attrs);
        for (var i = 0; i < ks.length; i++) el.setAttribute(ks[i], String(attrs[ks[i]]));
      }
      return el;
    };
    var svg = mkSvg("svg", { viewBox: "0 0 560 210", width: "560", height: "210", role: "img", "aria-label": "単元前後6観点変容グラフ" });
    svg.appendChild(mkSvg("line", { x1: 24, y1: 165, x2: 540, y2: 165, stroke: "#334155", "stroke-width": "1.5" }));
    var rows = (analysis && analysis.aspectRows) || [];
    rows.forEach(function (r, idx) {
      var x = 42 + idx * 84;
      var h1 = Math.max(4, Math.round((r.preAvg / 100) * 130));
      var h2 = Math.max(4, Math.round((r.postAvg / 100) * 130));
      var dTxt = (r.delta >= 0 ? "+" : "") + r.delta;
      svg.appendChild(mkSvg("rect", { x: x, y: 165 - h1, width: 22, height: h1, fill: "#94a3b8", rx: 3 }));
      svg.appendChild(mkSvg("rect", { x: x + 26, y: 165 - h2, width: 22, height: h2, fill: "#2563eb", rx: 3 }));
      var t1 = mkSvg("text", { x: x + 24, y: 184, "text-anchor": "middle", "font-size": "11", fill: "#cbd5e1" }); t1.textContent = String(r.label || ""); svg.appendChild(t1);
      var t2 = mkSvg("text", { x: x + 24, y: Math.max(14, 158 - Math.max(h1, h2)), "text-anchor": "middle", "font-size": "10", fill: "#34d399" }); t2.textContent = dTxt; svg.appendChild(t2);
    });
    var leg = mkSvg("text", { x: 30, y: 204, "font-size": "10", fill: "#94a3b8" });
    leg.textContent = "■灰: 単元前(Pre)  ■青: 単元後(Post)";
    svg.appendChild(leg);
    return svg;
  }

  function buildPrePostA4Html(opts) {
    if (!isTeacherUnlocked() || !teacherMemory.lastPrePost) return "";
    var a = teacherMemory.lastPrePost;
    var memo = opts && opts.teacherMemo ? stripPii(opts.teacherMemo).slice(0, 240) : a.teacherMemo;
    var rows = a.aspectRows.map(function (r) {
      return "<tr><td>" + esc(r.label) + "</td><td>" + esc(r.preAvg) + "</td><td>" + esc(r.postAvg) + "</td><td>" + esc((r.delta >= 0 ? "+" : "") + r.delta) + "</td></tr>";
    }).join("");
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><title>単元前後変容分析A4レポート</title>" +
      "<style>@page{size:A4 portrait;margin:12mm;}body{font-family:sans-serif;color:#0f172a;max-width:760px;margin:0 auto;padding:12px;}table{width:100%;border-collapse:collapse;margin:10px 0;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:center;}</style></head><body>" +
      "<h1>単元前後（Pre/Post）変容分析レポート（匿名集計）</h1>" +
      "<p>単元: <b>" + esc(a.unitName) + "</b> ／ Pre件数: " + a.preCount + "（平均 " + a.preAvg + "） → Post件数: " + a.postCount + "（平均 " + a.postAvg + " / 伸び " + (a.deltaAvg >= 0 ? "+" : "") + a.deltaAvg + "）</p>" +
      "<div>" + buildPrePostSvg(a) + "</div>" +
      "<table><thead><tr><th>観点</th><th>単元前平均</th><th>単元後平均</th><th>伸び幅</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<div style='border:1px solid #2563eb;border-radius:8px;padding:10px;background:#eff6ff;'><b>授業改善メモ:</b> " + esc(memo) + "</div>" +
      "</bo" + "dy></ht" + "ml>";
  }

  function exportPrePostCsv() {
    if (!isTeacherUnlocked() || !teacherMemory.lastPrePost) return "";
    var a = teacherMemory.lastPrePost;
    var lines = ["観点ID,観点名,単元前平均,単元後平均,伸び幅,授業改善メモ"];
    a.aspectRows.forEach(function (r, idx) {
      lines.push([
        csvSafe(r.id), csvSafe(r.label), csvSafe(r.preAvg), csvSafe(r.postAvg),
        csvSafe((r.delta >= 0 ? "+" : "") + r.delta),
        csvSafe(idx === 0 ? a.teacherMemo : "")
      ].join(","));
    });
    return "\uFEFF" + lines.join("\n");
  }

  /* === 案D: Alt+L 検索・お気に入りピン留め・キーボード強化 === */
  function toggleLauncherPin(tileId) {
    var id = String(tileId || "").trim();
    if (!id) return { ok: false, pinned: false, pinnedTiles: loadLitePrefs().pinnedTiles };
    var prefs = loadLitePrefs();
    var idx = prefs.pinnedTiles.indexOf(id);
    var pinned = false;
    if (idx >= 0) {
      prefs.pinnedTiles.splice(idx, 1);
    } else {
      prefs.pinnedTiles.unshift(id);
      pinned = true;
    }
    saveLitePrefs(prefs);
    filterLauncherTiles("");
    return { ok: true, pinned: pinned, pinnedTiles: prefs.pinnedTiles.slice() };
  }

  function filterLauncherTiles(query) {
    var q = String(query || "").trim().toLowerCase();
    var prefs = loadLitePrefs();
    var pinSet = {};
    prefs.pinnedTiles.forEach(function (id) { pinSet[id] = true; });
    var matched = LAUNCHER_CATALOG.filter(function (item) {
      if (!q) return true;
      var hay = (item.id + " " + item.label + " " + item.keywords).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    matched.sort(function (a, b) {
      var pa = pinSet[a.id] ? 0 : 1, pb = pinSet[b.id] ? 0 : 1;
      return pa - pb;
    });
    var matchedIds = matched.map(function (m) { return m.id; });
    var pinnedIds = matchedIds.filter(function (id) { return !!pinSet[id]; });

    if (typeof document !== "undefined") {
      LAUNCHER_CATALOG.forEach(function (item) {
        var el = document.getElementById(item.id);
        if (el) {
          var ok = matchedIds.indexOf(item.id) >= 0;
          if (!el.style) el.style = {};
          el.style.display = ok ? "" : "none";
          if (typeof el.setAttribute === "function") el.setAttribute("data-v18-pinned", pinSet[item.id] ? "1" : "0");
          el._v18Pinned = !!pinSet[item.id];
        }
      });
    }
    return { ok: true, query: q, matchedIds: matchedIds, pinnedIds: pinnedIds };
  }

  function injectLauncherEnhancements() {
    if (typeof document === "undefined") return false;
    var modal = document.getElementById("v18-p46-launcher-modal");
    if (!modal) return false;
    var container = (typeof modal.querySelector === "function" && modal.querySelector(".v18-p46-ux-box")) || modal;
    var grid = (typeof modal.querySelector === "function" && modal.querySelector(".v18-p46-grid")) || container;

    if (!document.getElementById("v18-p49-launcher-search")) {
      var bar = document.createElement("div");
      bar.id = "v18-p49-launcher-toolbar";
      bar.style.cssText = "display:flex;gap:6px;margin:8px 0;align-items:center;";
      var input = document.createElement("input");
      input.id = "v18-p49-launcher-search";
      input.type = "text";
      input.placeholder = "🔍 機能検索 (例: 探究 / 軽量 / SLCFG49 / Alt+9)";
      input.style.cssText = "flex:1;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#f8fafc;";
      if (typeof input.addEventListener === "function") {
        input.addEventListener("input", function () { filterLauncherTiles(input.value); });
      }
      bar.appendChild(input);
      container.appendChild(bar);
    }

    function addTile(id, title, sub, onClick) {
      if (document.getElementById(id)) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = id;
      btn.className = "v18-p46-tile";
      var tb = document.createElement("b"); tb.textContent = title;
      btn.appendChild(tb);
      btn.appendChild(typeof document.createTextNode === "function" ? document.createTextNode(sub) : (function () { var sp = document.createElement("span"); sp.textContent = sub; return sp; })());
      if (typeof btn.addEventListener === "function") btn.addEventListener("click", onClick);
      grid.appendChild(btn);
    }

    addTile("v18-p49-go-hub", "📋 授業展開＆軽量", "SLCFG49・Pre/Post (Alt+9)", function () { openOpsLiteModal("flow"); });
    addTile("v18-p49-go-inquiry", "🌟 ミニ探究＆レイド", "6観点ルーブリック・三代リレー", function () {
      if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.openInquiryRelayModal("inquiry");
    });
    var lite = loadLitePrefs().liteRender;
    addTile("v18-p49-toggle-lite", "⚡ 省電力・軽量描画: " + (lite ? "ON" : "OFF"), "低負荷端末モード", function () {
      setLitePrefs({ liteRender: !loadLitePrefs().liteRender, syncUd: true });
      if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.openLauncherModal) SL.V18Phase46RpgUxPro.openLauncherModal();
    });
    filterLauncherTiles("");
    return true;
  }

  /* === 案D: Alt+9 ハブ＆モーダル排他＆安全Escape＆PerfDiag === */
  function closeOtherModals() {
    try { if (SL.V18Phase49InquiryRelayPro && SL.V18Phase49InquiryRelayPro.closeInquiryRelayModal) SL.V18Phase49InquiryRelayPro.closeInquiryRelayModal(); } catch (_) { void _; }
    try { if (SL.V18Phase48ClassOpsPro && SL.V18Phase48ClassOpsPro.closeClassOpsModal) SL.V18Phase48ClassOpsPro.closeClassOpsModal(); } catch (_) { void _; }
    try { if (SL.V18Phase48LessonReflectPro && SL.V18Phase48LessonReflectPro.closeLessonReflectModal) SL.V18Phase48LessonReflectPro.closeLessonReflectModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SrsCertPro && SL.V18Phase47SrsCertPro.closeSrsCertModal) SL.V18Phase47SrsCertPro.closeSrsCertModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SchoolRepairPro && SL.V18Phase47SchoolRepairPro.closeHubModal) SL.V18Phase47SchoolRepairPro.closeHubModal(); } catch (_) { void _; }
    try { if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.closeAllPhase46Modals) SL.V18Phase46RpgUxPro.closeAllPhase46Modals(); } catch (_) { void _; }
  }

  function closeOpsLiteModal() {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    return true;
  }

  function openOpsLiteModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    closeOtherModals();
    closeOpsLiteModal();
    var tab = initialTab || "flow";
    var bg = document.createElement("div");
    bg.id = MODAL_ID;
    bg.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:99996;display:flex;align-items:center;justify-content:center;padding:12px;";
    var box = document.createElement("div");
    box.style.cssText = "background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:12px;max-width:780px;width:100%;max-height:88vh;overflow:auto;padding:16px;";

    function render() {
      var flow = loadActiveFlow(), lite = loadLitePrefs();
      var unlocked = isTeacherUnlocked();
      while (box.firstChild) box.removeChild(box.firstChild);
      var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
      var mkBtn = function (id, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.id = id; bt.textContent = txt; return bt; };
      var mkB = function (txt) { var bEl = document.createElement("b"); bEl.textContent = String(txt); return bEl; };
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px;";
      hd.appendChild(mkB("📋 授業サポート・省電力設定")); hd.appendChild(mkBtn("v18-p49b-close", "✕ 閉じる")); box.appendChild(hd);
      var tabs = document.createElement("div"); tabs.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;";
      tabs.appendChild(mkBtn("v18-p49b-t-flow", "⏱️ 授業展開 (SLCFG49)"));
      tabs.appendChild(mkBtn("v18-p49b-t-prepost", "📈 Pre/Post変容分析"));
      tabs.appendChild(mkBtn("v18-p49b-t-lite", "⚡ 省電力・軽量描画"));
      tabs.appendChild(mkBtn("v18-p49b-go-p49a", "🌟 ミニ探究＆レイドへ"));
      box.appendChild(tabs);
      var bodyEl = document.createElement("div");
      if (tab === "flow") {
        var f1 = document.createElement("div"); f1.appendChild(mkTxt("現在適用中: ")); f1.appendChild(mkB(flow.label)); f1.appendChild(mkTxt("（注目観点: " + String(flow.focusAspect || "") + "）"));
        var f2 = document.createElement("div"); f2.textContent = "教員認証: " + (unlocked ? "解除済（SLCFG49発行可能）" : "ロック中（児童生徒はSLCFG49/48/47コード適用のみ可能）");
        bodyEl.appendChild(f1); bodyEl.appendChild(f2);
      } else if (tab === "prepost") {
        var pp = document.createElement("div");
        pp.textContent = unlocked ? "単元前後（Pre/Post）の匿名データ・SLC46から6観点の伸びSVGとA4/BOM付CSVを生成できます。" : "教員認証を解除するとPre/Post変容分析・CSV出力が利用できます。";
        bodyEl.appendChild(pp);
        if (unlocked && teacherMemory.lastPrePost) bodyEl.appendChild(buildPrePostSvgEl(teacherMemory.lastPrePost));
      } else {
        var l1 = document.createElement("div"); l1.appendChild(mkTxt("省電力・軽量描画モード: ")); l1.appendChild(mkB(lite.liteRender ? "ON" : "OFF"));
        var l2 = document.createElement("div"); l2.textContent = "ランチャーピン留め数: " + lite.pinnedTiles.length + "件";
        bodyEl.appendChild(l1); bodyEl.appendChild(l2); bodyEl.appendChild(mkBtn("v18-p49b-lite-btn", "軽量描画を切り替える"));
      }
      box.appendChild(bodyEl);
      var cl = box.querySelector("#v18-p49b-close"); if (cl) cl.addEventListener("click", closeOpsLiteModal);
      var b1 = box.querySelector("#v18-p49b-t-flow"); if (b1) b1.addEventListener("click", function () { tab = "flow"; render(); });
      var b2 = box.querySelector("#v18-p49b-t-prepost"); if (b2) b2.addEventListener("click", function () { tab = "prepost"; render(); });
      var b3 = box.querySelector("#v18-p49b-t-lite"); if (b3) b3.addEventListener("click", function () { tab = "lite"; render(); });
      var b4 = box.querySelector("#v18-p49b-go-p49a"); if (b4) b4.addEventListener("click", function () { if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.openInquiryRelayModal("inquiry"); });
      var lb = box.querySelector("#v18-p49b-lite-btn"); if (lb) lb.addEventListener("click", function () { setLitePrefs({ liteRender: !loadLitePrefs().liteRender, syncUd: true }); render(); });
    }
    render();
    bg.appendChild(box);
    document.body.appendChild(bg);
    return true;
  }

  function installLauncherAndModalHooks() {
    if (SL.V18Phase46RpgUxPro && typeof SL.V18Phase46RpgUxPro.openLauncherModal === "function" && !SL.V18Phase46RpgUxPro._p49Hooked) {
      var origL = SL.V18Phase46RpgUxPro.openLauncherModal;
      SL.V18Phase46RpgUxPro.openLauncherModal = function () {
        closeOpsLiteModal();
        if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.closeInquiryRelayModal();
        var r = origL.apply(this, arguments);
        injectLauncherEnhancements();
        return r;
      };
      SL.V18Phase46RpgUxPro._p49Hooked = true;
    }
    function wrapOpenToCloseP49(mod, fnName) {
      if (mod && typeof mod[fnName] === "function" && !mod["_p49CloseWrap_" + fnName]) {
        var orig = mod[fnName];
        mod[fnName] = function () {
          closeOpsLiteModal();
          if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.closeInquiryRelayModal();
          return orig.apply(this, arguments);
        };
        mod["_p49CloseWrap_" + fnName] = true;
      }
    }
    wrapOpenToCloseP49(SL.V18Phase48ClassOpsPro, "openClassOpsModal");
    wrapOpenToCloseP49(SL.V18Phase48LessonReflectPro, "openLessonReflectModal");
    wrapOpenToCloseP49(SL.V18Phase47SchoolRepairPro, "openHubModal");
    wrapOpenToCloseP49(SL.V18Phase47SrsCertPro, "openSrsCertModal");
  }

  function installTeacherCleanupChain() {
    var targets = [SL.V18Phase48ClassOpsPro, SL.V18Phase47SchoolRepairPro, SL.V18Phase46SchoolPro, SL.V18Phase45Pro];
    for (var i = 0; i < targets.length; i++) {
      var mod = targets[i];
      if (mod && typeof mod.clearTeacherMemory === "function" && !mod._p49CleanupWrapped) {
        (function (m) {
          var orig = m.clearTeacherMemory;
          m.clearTeacherMemory = function () { clearTeacherMemory(); return orig.apply(this, arguments); };
          m._p49CleanupWrapped = true;
        })(mod);
      }
    }
  }

  function installPerfDiagnosticsExtension() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function") return false;
    if (SL.V18PerfDiagnostics._p49Extended) return true;
    var orig = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () {
      var base = orig.apply(this, arguments) || {};
      var inqCount = 0, steleCount = 0;
      try {
        if (SL.V18Phase49InquiryRelayPro) {
          inqCount = SL.V18Phase49InquiryRelayPro.loadInquiryState().entries.length;
          steleCount = SL.V18Phase49InquiryRelayPro.loadRelayState().steleInscriptions.length;
        }
      } catch (_) { void _; }
      var lite = loadLitePrefs();
      return Object.assign({}, base, {
        phase49: {
          ok: true,
          inquiryCount: inqCount,
          steleCount: steleCount,
          liteRender: lite.liteRender,
          pinnedCount: lite.pinnedTiles.length,
          templateId: loadActiveFlow().templateId,
          teacherMemoryClean: isTeacherUnlocked() ? true : (!teacherMemory.lastFlowCode && !teacherMemory.lastPrePost)
        }
      });
    };
    SL.V18PerfDiagnostics._p49Extended = true;
    return true;
  }

  function handleKeyDown(ev) {
    if (!ev) return;
    if (ev.altKey && (ev.key === "9" || ev.code === "Digit9")) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      openOpsLiteModal("flow");
      return;
    }
    if (ev.key === "Escape") {
      var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      closeOpsLiteModal();
      if (SL.V18Phase49InquiryRelayPro) SL.V18Phase49InquiryRelayPro.closeInquiryRelayModal();
    }
  }

  function init() {
    applyLiteDomState(loadLitePrefs().liteRender);
    installLauncherAndModalHooks();
    installTeacherCleanupChain();
    installPerfDiagnosticsExtension();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
    }
  }

  SL.V18Phase49LessonOpsLitePro = {
    _ver: 1, FLOW_KEY: FLOW_KEY, LITE_KEY: LITE_KEY, MODAL_ID: MODAL_ID, CODE_PREFIX: CODE_PREFIX,
    LESSON_FLOW_TEMPLATES: LESSON_FLOW_TEMPLATES, LAUNCHER_CATALOG: LAUNCHER_CATALOG,
    isTeacherUnlocked: isTeacherUnlocked, clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasFlowCode: !!teacherMemory.lastFlowCode, hasPrePost: !!teacherMemory.lastPrePost }; },
    loadLitePrefs: loadLitePrefs, setLitePrefs: setLitePrefs, applyLiteDomState: applyLiteDomState,
    loadActiveFlow: loadActiveFlow, encodeLessonFlowCode: encodeLessonFlowCode,
    decodeLessonFlowCode: decodeLessonFlowCode, applyLessonFlowOrLegacyCode: applyLessonFlowOrLegacyCode,
    analyzePrePostGrowth: analyzePrePostGrowth, buildPrePostSvg: buildPrePostSvg,
    buildPrePostA4Html: buildPrePostA4Html, exportPrePostCsv: exportPrePostCsv,
    toggleLauncherPin: toggleLauncherPin, filterLauncherTiles: filterLauncherTiles,
    injectLauncherEnhancements: injectLauncherEnhancements,
    openOpsLiteModal: openOpsLiteModal, closeOpsLiteModal: closeOpsLiteModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
