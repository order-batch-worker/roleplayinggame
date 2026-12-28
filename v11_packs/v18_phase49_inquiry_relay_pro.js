/* === Star Lineage DX Phase 49A: Mini-Inquiry 6-Aspect Rubric A4, 3-Gen Relay Trial, Wisdom Stele & Offline Class Raid === */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = g.SL = g.SL || {};
  if (SL.V18Phase49InquiryRelayPro && SL.V18Phase49InquiryRelayPro._ver >= 1) return;

  var INQUIRY_KEY = "sl_v18_p49_mini_inquiry_v1";
  var RELAY_KEY = "sl_v18_p49_relay_raid_v1";
  var MODAL_ID = "v18-p49-inquiry-relay-modal";
  var RAID_PREFIX = "SLRD49-";

  var ASPECTS = [
    { id: "compare", label: "比較", desc: "共通点と相違点を比べる" },
    { id: "cause", label: "因果", desc: "理由・仕組み・根拠を説明する" },
    { id: "structure", label: "構造", desc: "関係や全体像を整理・分類する" },
    { id: "change", label: "変化", desc: "移り変わりや連続性をとらえる" },
    { id: "model", label: "モデル", desc: "図・表・式などで抽象化する" },
    { id: "purpose", label: "目的", desc: "意図や社会・生活とのつながりを考える" }
  ];
  var ASPECT_IDS = ASPECTS.map(function (a) { return a.id; });
  var RUBRIC_SCORE = { A: 3, B: 2, C: 1 };

  var GENERATIONS = {
    1: { gen: 1, name: "第一代・星見の旅人", specialties: ["compare", "structure"] },
    2: { gen: 2, name: "第二代・理の継ぎ手", specialties: ["cause", "model"] },
    3: { gen: 3, name: "第三代・未来の星渡り", specialties: ["change", "purpose"] }
  };

  var RAID_BOSSES = {
    boss_void_mist: { id: "boss_void_mist", name: "霧まとう忘却の星獣", maxHp: 600 },
    boss_chrono_golem: { id: "boss_chrono_golem", name: "時を刻む星晶の巨像", maxHp: 1000 },
    boss_astral_hydra: { id: "boss_astral_hydra", name: "知恵を試す六星龍", maxHp: 1500 }
  };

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

  function aspectLabel(id) {
    for (var i = 0; i < ASPECTS.length; i++) if (ASPECTS[i].id === id) return ASPECTS[i].label;
    return "比較";
  }

  function normalizeRubric(raw) {
    var out = {};
    var src = raw && typeof raw === "object" ? raw : {};
    for (var i = 0; i < ASPECT_IDS.length; i++) {
      var id = ASPECT_IDS[i];
      var v = String(src[id] || "B").toUpperCase();
      out[id] = (v === "A" || v === "B" || v === "C") ? v : "B";
    }
    return out;
  }

  function computeRubricStats(rubric) {
    var r = normalizeRubric(rubric);
    var scores = {}, total = 0, strongest = ASPECT_IDS[0], weakest = ASPECT_IDS[0];
    for (var i = 0; i < ASPECT_IDS.length; i++) {
      var id = ASPECT_IDS[i], sc = RUBRIC_SCORE[r[id]] || 2;
      scores[id] = sc;
      total += sc;
      if (sc > scores[strongest]) strongest = id;
      if (sc < scores[weakest]) weakest = id;
    }
    var pct = Math.round((total / 18) * 100);
    var level = pct >= 84 ? "A" : (pct >= 56 ? "B" : "C");
    return { scores: scores, total: total, max: 18, pct: pct, level: level, strongestAspect: strongest, weakestAspect: weakest };
  }

  function loadInquiryState() {
    var d = safeJsonParse(getLs(INQUIRY_KEY), null);
    if (!d || typeof d !== "object" || !Array.isArray(d.entries)) return { version: 1, entries: [] };
    return { version: 1, entries: d.entries.slice(-120) };
  }

  function saveInquiryState(st) {
    var clean = { version: 1, entries: Array.isArray(st && st.entries) ? st.entries.slice(-120) : [] };
    setLs(INQUIRY_KEY, JSON.stringify(clean));
    return clean;
  }

  function loadRelayState() {
    var d = safeJsonParse(getLs(RELAY_KEY), null);
    var base = {
      version: 1, relayClears: 0, bestChainScore: 0, relayHistory: [],
      steleInscriptions: [], raidBossId: "boss_void_mist", raidContributions: [], unlockedTitles: []
    };
    if (!d || typeof d !== "object") return base;
    return {
      version: 1,
      relayClears: Number(d.relayClears) || 0,
      bestChainScore: Number(d.bestChainScore) || 0,
      relayHistory: Array.isArray(d.relayHistory) ? d.relayHistory.slice(-60) : [],
      steleInscriptions: Array.isArray(d.steleInscriptions) ? d.steleInscriptions.slice(-80) : [],
      raidBossId: RAID_BOSSES[d.raidBossId] ? d.raidBossId : "boss_void_mist",
      raidContributions: Array.isArray(d.raidContributions) ? d.raidContributions.slice(-120) : [],
      unlockedTitles: Array.isArray(d.unlockedTitles) ? d.unlockedTitles.slice(-40) : []
    };
  }

  function saveRelayState(st) {
    setLs(RELAY_KEY, JSON.stringify(st));
    return st;
  }

  function pushUnique(arr, val) {
    if (val && arr.indexOf(val) < 0) arr.push(val);
    return arr;
  }

  /* === 案A: 単元末ミニ探究＆6観点ルーブリック自己評価 === */
  function recordMiniInquiry(input) {
    var p = input && typeof input === "object" ? input : {};
    var st = loadInquiryState();
    var aspects = Array.isArray(p.aspects) ? p.aspects.filter(function (a) { return ASPECT_IDS.indexOf(a) >= 0; }) : [];
    if (aspects.length === 0) aspects = ["compare"];
    var rubric = normalizeRubric(p.rubric);
    var stats = computeRubricStats(rubric);
    var entry = {
      id: p.id ? String(p.id).slice(0, 48) : ("inq_" + Date.now() + "_" + (st.entries.length + 1)),
      unitId: String(p.unitId || "unit_general").slice(0, 48),
      unitName: stripPii(p.unitName || "単元末ミニ探究").slice(0, 80),
      subject: stripPii(p.subject || "総合・教科横断").slice(0, 32),
      question: stripPii(p.question || "見方・考え方を使って仕組みを説明しよう").slice(0, 160),
      explanation: stripPii(p.explanation || "").slice(0, 400),
      aspects: aspects,
      rubric: rubric,
      rubricStats: stats,
      nextUnitMemo: stripPii(p.nextUnitMemo || "").slice(0, 200),
      createdAt: p.createdAt || new Date().toISOString()
    };
    st.entries.push(entry);
    saveInquiryState(st);
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.saveSrlReflection === "function") {
        SL.V18Phase45Pro.saveSrlReflection({
          unitId: entry.unitId, unitName: entry.unitName, aspect: entry.aspects[0],
          goal: entry.question, reflection: entry.explanation, nextAction: entry.nextUnitMemo
        });
      }
    } catch (_) { void _; }
    evaluateWisdomStele();
    return { ok: true, entry: entry, totalCount: st.entries.length };
  }

  function computePortfolioRadarStats() {
    var st = loadInquiryState();
    var totals = {}, counts = {};
    for (var i = 0; i < ASPECT_IDS.length; i++) { totals[ASPECT_IDS[i]] = 0; counts[ASPECT_IDS[i]] = 0; }
    for (var j = 0; j < st.entries.length; j++) {
      var r = normalizeRubric(st.entries[j].rubric);
      for (var k = 0; k < ASPECT_IDS.length; k++) {
        var id = ASPECT_IDS[k];
        totals[id] += RUBRIC_SCORE[r[id]] || 2;
        counts[id] += 1;
      }
    }
    var avg = {};
    for (var m = 0; m < ASPECT_IDS.length; m++) {
      var aid = ASPECT_IDS[m];
      avg[aid] = counts[aid] > 0 ? Math.round((totals[aid] / counts[aid]) * 100) / 100 : 2.0;
    }
    var memos = st.entries.filter(function (e) { return !!e.nextUnitMemo; }).slice(-5).map(function (e) {
      return { unitName: e.unitName, memo: e.nextUnitMemo };
    });
    return { count: st.entries.length, avgScores: avg, nextUnitMemos: memos };
  }

  function buildRadarSvg(scoresMap) {
    var cx = 140, cy = 130, maxR = 86;
    function pt(idx, ratio) {
      var ang = (-Math.PI / 2) + (idx * Math.PI * 2 / 6);
      return [Math.round((cx + Math.cos(ang) * maxR * ratio) * 10) / 10, Math.round((cy + Math.sin(ang) * maxR * ratio) * 10) / 10];
    }
    var rings = [1 / 3, 2 / 3, 1].map(function (ratio) {
      var pts = ASPECT_IDS.map(function (_, idx) { return pt(idx, ratio).join(","); }).join(" ");
      return "<polygon points='" + pts + "' fill='none' stroke='#cbd5e1' stroke-width='1'/>";
    }).join("");
    var axes = ASPECT_IDS.map(function (id, idx) {
      var p = pt(idx, 1), lp = pt(idx, 1.24);
      var lbl = aspectLabel(id);
      return "<line x1='" + cx + "' y1='" + cy + "' x2='" + p[0] + "' y2='" + p[1] + "' stroke='#cbd5e1' stroke-width='1'/>" +
        "<text x='" + lp[0] + "' y='" + lp[1] + "' text-anchor='middle' dominant-baseline='middle' font-size='11' fill='#1e293b'>" + esc(lbl) + "</text>";
    }).join("");
    var dataPts = ASPECT_IDS.map(function (id, idx) {
      var sc = Number(scoresMap && scoresMap[id]) || 2;
      var ratio = Math.max(0.15, Math.min(1, sc / 3));
      return pt(idx, ratio).join(",");
    }).join(" ");
    return "<svg viewBox='0 0 280 260' width='280' height='260' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='6観点ルーブリック達成レーダー'>" +
      rings + axes +
      "<polygon points='" + dataPts + "' fill='rgba(37,99,235,0.28)' stroke='#2563eb' stroke-width='2.5'/>" +
      "</svg>";
  }

  function buildRadarSvgEl(scoresMap) {
    var NS = "http://www.w3.org/2000/svg";
    var mkSvg = function (tag, attrs) {
      var el = (typeof document.createElementNS === "function") ? document.createElementNS(NS, tag) : document.createElement(tag);
      if (attrs) {
        var ks = Object.keys(attrs);
        for (var i = 0; i < ks.length; i++) el.setAttribute(ks[i], String(attrs[ks[i]]));
      }
      return el;
    };
    var cx = 140, cy = 130, maxR = 86;
    function pt(idx, ratio) {
      var ang = (-Math.PI / 2) + (idx * Math.PI * 2 / 6);
      return [Math.round((cx + Math.cos(ang) * maxR * ratio) * 10) / 10, Math.round((cy + Math.sin(ang) * maxR * ratio) * 10) / 10];
    }
    var svg = mkSvg("svg", { viewBox: "0 0 280 260", width: "280", height: "260", role: "img", "aria-label": "6観点ルーブリック達成レーダー" });
    [1 / 3, 2 / 3, 1].forEach(function (ratio) {
      var pts = ASPECT_IDS.map(function (_, idx) { return pt(idx, ratio).join(","); }).join(" ");
      svg.appendChild(mkSvg("polygon", { points: pts, fill: "none", stroke: "#cbd5e1", "stroke-width": "1" }));
    });
    ASPECT_IDS.forEach(function (id, idx) {
      var p = pt(idx, 1), lp = pt(idx, 1.24);
      svg.appendChild(mkSvg("line", { x1: cx, y1: cy, x2: p[0], y2: p[1], stroke: "#cbd5e1", "stroke-width": "1" }));
      var t = mkSvg("text", { x: lp[0], y: lp[1], "text-anchor": "middle", "dominant-baseline": "middle", "font-size": "11", fill: "#cbd5e1" });
      t.textContent = aspectLabel(id);
      svg.appendChild(t);
    });
    var dataPts = ASPECT_IDS.map(function (id, idx) {
      var sc = Number(scoresMap && scoresMap[id]) || 2;
      var ratio = Math.max(0.15, Math.min(1, sc / 3));
      return pt(idx, ratio).join(",");
    }).join(" ");
    svg.appendChild(mkSvg("polygon", { points: dataPts, fill: "rgba(37,99,235,0.28)", stroke: "#2563eb", "stroke-width": "2.5" }));
    return svg;
  }

  function buildMiniInquiryA4Html(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var furigana = o.furigana !== false;
    var studentName = esc(stripPii(o.studentName || "星渡りの探究者").slice(0, 40));
    var st = loadInquiryState();
    var radar = computePortfolioRadarStats();
    var svg = buildRadarSvg(radar.avgScores);
    var heading = furigana
      ? "<ruby>単元末<rt>たんげんまつ</rt></ruby>ミニ<ruby>探究<rt>たんきゅう</rt></ruby>＆6<ruby>観点<rt>かんてん</rt></ruby>ルーブリック<ruby>自己評価<rt>じこひょうか</rt></ruby>ポートフォリオ"
      : "単元末ミニ探究＆6観点ルーブリック自己評価ポートフォリオ";
    var rows = st.entries.slice(-8).map(function (e) {
      var badges = ASPECT_IDS.map(function (id) {
        return "<span style='display:inline-block;padding:2px 6px;margin:2px;border:1px solid #94a3b8;border-radius:4px;font-size:11px;'>" +
          esc(aspectLabel(id)) + ":" + esc(e.rubric[id]) + "</span>";
      }).join("");
      return "<div style='border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin:8px 0;page-break-inside:avoid;'>" +
        "<div style='font-weight:bold;'>" + esc(e.subject) + " / " + esc(e.unitName) + "（総合:" + esc(e.rubricStats.level) + " / " + esc(e.rubricStats.pct) + "%）</div>" +
        "<div style='font-size:12px;color:#334155;margin-top:4px;'><b>問い:</b> " + esc(e.question) + "</div>" +
        "<div style='font-size:12px;margin-top:4px;'><b>説明:</b> " + esc(e.explanation) + "</div>" +
        "<div style='margin-top:4px;'>" + badges + "</div>" +
        "<div style='font-size:12px;color:#0f766e;margin-top:4px;'><b>次単元メモ:</b> " + esc(e.nextUnitMemo || "（未記入）") + "</div>" +
        "</div>";
    }).join("") || "<p>まだミニ探究の記録がありません。</p>";

    var memoList = radar.nextUnitMemos.map(function (m) {
      return "<li><b>" + esc(m.unitName) + ":</b> " + esc(m.memo) + "</li>";
    }).join("") || "<li>次の単元で生かしたい見方・考え方を記録しましょう。</li>";

    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><title>単元末ミニ探究A4ポートフォリオ</title>" +
      "<style>@page{size:A4 portrait;margin:12mm;}body{font-family:sans-serif;color:#0f172a;line-height:1.5;max-width:760px;margin:0 auto;padding:12px;}" +
      ".top{display:flex;gap:16px;align-items:center;border-bottom:2px solid #2563eb;padding-bottom:10px;margin-bottom:12px;}</style></head><body>" +
      "<h1>" + heading + "</h1>" +
      "<div style='font-size:13px;margin-bottom:8px;'>学習者: <b>" + studentName + "</b> ／ 記録数: <b>" + st.entries.length + "件</b></div>" +
      "<div class='top'><div>" + svg + "</div><div style='flex:1;'><h3>次単元へつなぐメモ</h3><ul>" + memoList + "</ul></div></div>" +
      "<h2>探究ワークと6観点ルーブリック（A=十分満足 / B=おおむね満足 / C=これから伸ばす）</h2>" + rows +
      "</bo" + "dy></ht" + "ml>";
  }

  function getUdTtsRate() {
    var rate = 1.0;
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.loadUdPrefs === "function") {
        var r = Number(SL.V18Phase45Pro.loadUdPrefs().ttsRate);
        if (isFinite(r) && r >= 0.5 && r <= 2.0) rate = r;
      }
    } catch (_) { void _; }
    return rate;
  }

  function stopTtsSafely() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
      return true;
    } catch (_) { return false; }
  }

  function speakInquiryPrompt(entry) {
    var e = entry && typeof entry === "object" ? entry : {};
    var rate = getUdTtsRate();
    var text = stripPii((e.unitName ? e.unitName + "。" : "") + (e.question || "見方・考え方を使って自分の言葉で説明してみよう。") + (e.nextUnitMemo ? " 次の目標は、" + e.nextUnitMemo : ""));
    stopTtsSafely();
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof SpeechSynthesisUtterance === "function") {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "ja-JP";
        u.rate = rate;
        window.speechSynthesis.speak(u);
      }
    } catch (_) { void _; }
    return { ok: true, rate: rate, text: text };
  }

  /* === 案C: 三代リレー試練・知恵の石碑・学級協力レイド === */
  function runRelayTrial(input) {
    var p = input && typeof input === "object" ? input : {};
    var stages = Array.isArray(p.stages) && p.stages.length > 0 ? p.stages : [
      { gen: 1, aspect: "compare", correct: true, score: 80 },
      { gen: 2, aspect: "cause", correct: true, score: 85 },
      { gen: 3, aspect: "purpose", correct: true, score: 90 }
    ];
    var memoCount = 0;
    try {
      if (SL.V18Phase48LessonReflectPro && typeof SL.V18Phase48LessonReflectPro.loadResonanceState === "function") {
        memoCount = (SL.V18Phase48LessonReflectPro.loadResonanceState().unlockedMemos || []).length;
      }
    } catch (_) { void _; }

    var chain = 0, maxChain = 0, totalScore = 0, genMatchCount = 0, correctCount = 0;
    var stageLogs = [];
    for (var i = 0; i < stages.length; i++) {
      var stg = stages[i] || {};
      var genNum = Number(stg.gen) || ((i % 3) + 1);
      var genInfo = GENERATIONS[genNum] || GENERATIONS[1];
      var asp = ASPECT_IDS.indexOf(stg.aspect) >= 0 ? stg.aspect : genInfo.specialties[0];
      var ok = !!stg.correct;
      var matched = genInfo.specialties.indexOf(asp) >= 0;
      if (ok) {
        correctCount++;
        chain++;
        if (chain > maxChain) maxChain = chain;
        if (matched) genMatchCount++;
        var base = Math.max(20, Math.min(120, Number(stg.score) || 60));
        var mult = 1 + (chain - 1) * 0.15 + (matched ? 0.25 : 0);
        totalScore += Math.round(base * mult);
      } else {
        chain = 0;
      }
      stageLogs.push({ gen: genNum, aspect: asp, correct: ok, specialtyMatch: matched });
    }
    var memoBonus = memoCount * 15;
    totalScore += memoBonus;
    var cleared = correctCount >= Math.min(3, stages.length) && maxChain >= 2;
    var tier = totalScore >= 320 ? "三代極リレー" : (totalScore >= 200 ? "三代連星リレー" : "継承リレー");

    var state = loadRelayState();
    if (cleared) state.relayClears += 1;
    if (totalScore > state.bestChainScore) state.bestChainScore = totalScore;
    state.relayHistory.push({
      id: "rel_" + Date.now() + "_" + (state.relayHistory.length + 1),
      unitName: stripPii(p.unitName || "三代リレー試練").slice(0, 60),
      cleared: cleared, maxChain: maxChain, genMatchCount: genMatchCount,
      memoBonus: memoBonus, totalScore: totalScore, tier: tier,
      createdAt: new Date().toISOString()
    });
    if (cleared) pushUnique(state.unlockedTitles, "三代リレー継承者");
    if (genMatchCount >= 3 && maxChain >= 3) pushUnique(state.unlockedTitles, "星渡り連星の導き手");
    saveRelayState(state);
    evaluateWisdomStele();
    return {
      ok: true, cleared: cleared, chainCount: maxChain, genMatchCount: genMatchCount,
      memoBonus: memoBonus, totalScore: totalScore, tier: tier,
      stageLogs: stageLogs, unlockedTitles: state.unlockedTitles.slice()
    };
  }

  function evaluateWisdomStele() {
    var inq = loadInquiryState();
    var rel = loadRelayState();
    var refCount = 0;
    try {
      if (SL.V18Phase48LessonReflectPro && typeof SL.V18Phase48LessonReflectPro.loadReflectState === "function") {
        refCount = (SL.V18Phase48LessonReflectPro.loadReflectState().entries || []).length;
      }
    } catch (_) { void _; }

    var byId = {};
    for (var i = 0; i < rel.steleInscriptions.length; i++) {
      var cur = rel.steleInscriptions[i];
      if (cur && cur.id) byId[cur.id] = cur;
    }
    function ensure(id, title, body) {
      if (!byId[id]) {
        byId[id] = { id: id, title: stripPii(title), body: stripPii(body), inscribedAt: new Date().toISOString() };
      }
    }
    if (inq.entries.length >= 1) ensure("stele_first_inquiry", "探究の初碑", "単元末ミニ探究を初めて刻んだ。");
    if (inq.entries.some(function (e) { return e.rubricStats && e.rubricStats.level === "A"; })) {
      ensure("stele_rubric_a", "六観点極みの石碑", "6観点ルーブリックで総合Aに到達した。");
    }
    if (rel.relayClears >= 1) ensure("stele_relay_clear", "三代連星の石碑", "三代リレー試練を見事につなぎ切った。");
    if (refCount >= 2) ensure("stele_reflect_chain", "省察の石碑", "授業の振り返りを重ねて知恵を継いだ。");
    if (rel.unlockedTitles.indexOf("学級共鳴レイド達成") >= 0) {
      ensure("stele_class_raid", "学級共鳴の星碑", "仲間の匿名達成コードを結集し星獣を打ち破った。");
    }
    rel.steleInscriptions = Object.keys(byId).map(function (k) { return byId[k]; }).slice(-80);
    saveRelayState(rel);
    return { ok: true, count: rel.steleInscriptions.length, inscriptions: rel.steleInscriptions.slice() };
  }

  function encodeRaidContributionCode(input) {
    var p = input && typeof input === "object" ? input : {};
    var asp = ASPECT_IDS.indexOf(p.aspect) >= 0 ? p.aspect : "compare";
    var dmg = Number(p.damage);
    if (!isFinite(dmg) || dmg <= 0) {
      var corr = Math.max(1, Math.min(20, Number(p.correctCount) || 5));
      dmg = corr * 25 + (Number(p.relayBonus) || 0);
    }
    dmg = Math.max(10, Math.min(350, Math.round(dmg)));
    var payload = {
      v: 49,
      cid: String(p.cid || ("rd_" + Date.now() + "_" + Math.floor(Math.random() * 10000))).slice(0, 32),
      alias: stripPii(p.alias || "星渡り隊員").slice(0, 24),
      unitName: stripPii(p.unitName || "星渡りの学び").slice(0, 48),
      aspect: asp,
      damage: dmg,
      memo: stripPii(p.memo || "").slice(0, 80)
    };
    var b64 = toBase64Url(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLRD49");
    return { ok: true, code: RAID_PREFIX + b64 + "." + sig, payload: payload };
  }

  function decodeRaidContributionCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(RAID_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(RAID_PREFIX.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "invalid_format" };
    var b64 = body.slice(0, dot), sig = body.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLRD49") !== sig) return { ok: false, error: "checksum_mismatch" };
    var jsonStr = fromBase64Url(b64);
    var obj = safeJsonParse(jsonStr, null);
    if (!obj || obj.v !== 49 || typeof obj.damage !== "number") return { ok: false, error: "invalid_payload" };
    obj.alias = stripPii(obj.alias || "星渡り隊員").slice(0, 24);
    obj.unitName = stripPii(obj.unitName || "").slice(0, 48);
    obj.memo = stripPii(obj.memo || "").slice(0, 80);
    obj.damage = Math.max(10, Math.min(350, Math.round(obj.damage)));
    if (ASPECT_IDS.indexOf(obj.aspect) < 0) obj.aspect = "compare";
    return { ok: true, payload: obj };
  }

  function aggregateClassRaid(inputs, opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var boss = RAID_BOSSES[o.bossId] || RAID_BOSSES.boss_void_mist;
    var arr = Array.isArray(inputs) ? inputs : [];
    var seen = {}, valid = [], invalidCount = 0;
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i], p = null;
      if (typeof item === "string") {
        var dec = decodeRaidContributionCode(item);
        if (dec.ok) p = dec.payload; else invalidCount++;
      } else if (item && typeof item === "object") {
        p = {
          v: 49,
          cid: String(item.cid || ("obj_" + i + "_" + (item.damage || 50))),
          alias: stripPii(item.alias || "星渡り隊員").slice(0, 24),
          unitName: stripPii(item.unitName || "").slice(0, 48),
          aspect: ASPECT_IDS.indexOf(item.aspect) >= 0 ? item.aspect : "compare",
          damage: Math.max(10, Math.min(350, Math.round(Number(item.damage) || 50))),
          memo: stripPii(item.memo || "").slice(0, 80)
        };
      }
      if (p && !seen[p.cid]) {
        seen[p.cid] = true;
        valid.push(p);
      }
    }
    var rawDamage = 0, aspectSet = {};
    for (var j = 0; j < valid.length; j++) {
      rawDamage += valid[j].damage;
      aspectSet[valid[j].aspect] = true;
    }
    var uniqueAspects = Object.keys(aspectSet);
    var synergyBonus = uniqueAspects.length >= 3 ? Math.round(rawDamage * 0.2) : 0;
    var totalDamage = rawDamage + synergyBonus;
    var remainingHp = Math.max(0, boss.maxHp - totalDamage);
    var defeated = remainingHp === 0 && valid.length > 0;

    var st = loadRelayState();
    st.raidBossId = boss.id;
    var mergedMap = {};
    for (var k = 0; k < st.raidContributions.length; k++) if (st.raidContributions[k] && st.raidContributions[k].cid) mergedMap[st.raidContributions[k].cid] = st.raidContributions[k];
    for (var m = 0; m < valid.length; m++) mergedMap[valid[m].cid] = valid[m];
    st.raidContributions = Object.keys(mergedMap).map(function (id) { return mergedMap[id]; }).slice(-120);
    if (defeated) pushUnique(st.unlockedTitles, "学級共鳴レイド達成");
    saveRelayState(st);
    evaluateWisdomStele();

    return {
      ok: true, bossId: boss.id, bossName: boss.name, maxHp: boss.maxHp,
      rawDamage: rawDamage, synergyBonus: synergyBonus, totalDamage: totalDamage,
      remainingHp: remainingHp, defeated: defeated, participantCount: valid.length,
      uniqueAspects: uniqueAspects, invalidCount: invalidCount
    };
  }

  /* === モーダル排他＆UI === */
  function closeOtherModals() {
    try { if (SL.V18Phase49LessonOpsLitePro && SL.V18Phase49LessonOpsLitePro.closeOpsLiteModal) SL.V18Phase49LessonOpsLitePro.closeOpsLiteModal(); } catch (_) { void _; }
    try { if (SL.V18Phase48ClassOpsPro && SL.V18Phase48ClassOpsPro.closeClassOpsModal) SL.V18Phase48ClassOpsPro.closeClassOpsModal(); } catch (_) { void _; }
    try { if (SL.V18Phase48LessonReflectPro && SL.V18Phase48LessonReflectPro.closeLessonReflectModal) SL.V18Phase48LessonReflectPro.closeLessonReflectModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SrsCertPro && SL.V18Phase47SrsCertPro.closeSrsCertModal) SL.V18Phase47SrsCertPro.closeSrsCertModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SchoolRepairPro && SL.V18Phase47SchoolRepairPro.closeHubModal) SL.V18Phase47SchoolRepairPro.closeHubModal(); } catch (_) { void _; }
    try { if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.closeAllPhase46Modals) SL.V18Phase46RpgUxPro.closeAllPhase46Modals(); } catch (_) { void _; }
  }

  function closeInquiryRelayModal() {
    stopTtsSafely();
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    return true;
  }

  function openInquiryRelayModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    closeOtherModals();
    closeInquiryRelayModal();
    var tab = initialTab || "inquiry";
    var bg = document.createElement("div");
    bg.id = MODAL_ID;
    bg.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:99995;display:flex;align-items:center;justify-content:center;padding:12px;";
    var box = document.createElement("div");
    box.style.cssText = "background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:12px;max-width:780px;width:100%;max-height:88vh;overflow:auto;padding:16px;";

    function render() {
      var inq = loadInquiryState(), rel = loadRelayState(), radar = computePortfolioRadarStats();
      while (box.firstChild) box.removeChild(box.firstChild);
      var hd = document.createElement("div");
      hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:10px;";
      var ttl = document.createElement("b");
      ttl.textContent = "🌟 ミニ探究・三代リレー＆協力チャレンジ";
      var closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.id = "v18-p49a-close";
      closeBtn.textContent = "✕ 閉じる";
      hd.appendChild(ttl);
      hd.appendChild(closeBtn);
      box.appendChild(hd);
      var tabBar = document.createElement("div");
      tabBar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;";
      var mkTab = function (id, label) {
        var b = document.createElement("button");
        b.type = "button";
        b.id = id;
        b.textContent = label;
        return b;
      };
      tabBar.appendChild(mkTab("v18-p49a-tab-inq", "🔎 ミニ探究＆ルーブリック (" + inq.entries.length + ")"));
      tabBar.appendChild(mkTab("v18-p49a-tab-rel", "⚔️ 三代リレー＆知恵の石碑 (" + rel.steleInscriptions.length + ")"));
      tabBar.appendChild(mkTab("v18-p49a-tab-raid", "🤝 学級協力レイド (SLRD49)"));
      box.appendChild(tabBar);
      var bodyEl = document.createElement("div");
      if (tab === "inquiry") {
        var svgWrap = document.createElement("div");
        svgWrap.style.marginBottom = "8px";
        svgWrap.appendChild(buildRadarSvgEl(radar.avgScores));
        var info = document.createElement("div");
        info.textContent = "記録数: " + inq.entries.length + "件 ／ A4ポートフォリオ出力・UD連動TTS対応";
        bodyEl.appendChild(svgWrap);
        bodyEl.appendChild(info);
      } else if (tab === "relay") {
        var r1 = document.createElement("div");
        r1.textContent = "リレークリア数: " + rel.relayClears + " ／ 最高スコア: " + rel.bestChainScore;
        var r2 = document.createElement("div");
        r2.textContent = "知恵の石碑: " + rel.steleInscriptions.map(function (s) { return String(s && s.title || ""); }).join(" / ");
        bodyEl.appendChild(r1);
        bodyEl.appendChild(r2);
      } else {
        var rd = document.createElement("div");
        rd.textContent = "レイド参加記録: " + rel.raidContributions.length + "件 ／ 称号: " + rel.unlockedTitles.join(" / ");
        bodyEl.appendChild(rd);
      }
      box.appendChild(bodyEl);
      var cl = box.querySelector("#v18-p49a-close"); if (cl) cl.addEventListener("click", closeInquiryRelayModal);
      var t1 = box.querySelector("#v18-p49a-tab-inq"); if (t1) t1.addEventListener("click", function () { tab = "inquiry"; render(); });
      var t2 = box.querySelector("#v18-p49a-tab-rel"); if (t2) t2.addEventListener("click", function () { tab = "relay"; render(); });
      var t3 = box.querySelector("#v18-p49a-tab-raid"); if (t3) t3.addEventListener("click", function () { tab = "raid"; render(); });
    }
    render();
    bg.appendChild(box);
    document.body.appendChild(bg);
    return true;
  }

  /* === セーブ移行ディープマージフック === */
  function installSaveTransferHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importAllData !== "function") return false;
    if (SL.V18SaveTransfer._p49aHooked) return true;
    var orig = SL.V18SaveTransfer.importAllData;
    SL.V18SaveTransfer.importAllData = function (payload, opts) {
      var prepared = payload;
      if (!(opts && opts.overwrite) && payload && payload.localStorage && typeof payload.localStorage === "object") {
        var nextLs = Object.assign({}, payload.localStorage);
        if (nextLs[INQUIRY_KEY]) {
          var locInq = loadInquiryState();
          var extInq = safeJsonParse(nextLs[INQUIRY_KEY], { version: 1, entries: [] });
          var mapInq = {};
          locInq.entries.forEach(function (e) { if (e && e.id) mapInq[e.id] = e; });
          (Array.isArray(extInq.entries) ? extInq.entries : []).forEach(function (e) { if (e && e.id) mapInq[e.id] = e; });
          nextLs[INQUIRY_KEY] = JSON.stringify({ version: 1, entries: Object.keys(mapInq).map(function (k) { return mapInq[k]; }).slice(-120) });
        }
        if (nextLs[RELAY_KEY]) {
          var locRel = loadRelayState();
          var extRel = safeJsonParse(nextLs[RELAY_KEY], {});
          var stMap = {}, rdMap = {}, titleSet = {};
          locRel.steleInscriptions.concat(Array.isArray(extRel.steleInscriptions) ? extRel.steleInscriptions : []).forEach(function (s) { if (s && s.id) stMap[s.id] = s; });
          locRel.raidContributions.concat(Array.isArray(extRel.raidContributions) ? extRel.raidContributions : []).forEach(function (c) { if (c && c.cid) rdMap[c.cid] = c; });
          locRel.unlockedTitles.concat(Array.isArray(extRel.unlockedTitles) ? extRel.unlockedTitles : []).forEach(function (t) { if (t) titleSet[t] = true; });
          nextLs[RELAY_KEY] = JSON.stringify({
            version: 1,
            relayClears: Math.max(locRel.relayClears, Number(extRel.relayClears) || 0),
            bestChainScore: Math.max(locRel.bestChainScore, Number(extRel.bestChainScore) || 0),
            relayHistory: locRel.relayHistory.concat(Array.isArray(extRel.relayHistory) ? extRel.relayHistory : []).slice(-60),
            steleInscriptions: Object.keys(stMap).map(function (k) { return stMap[k]; }).slice(-80),
            raidBossId: extRel.raidBossId || locRel.raidBossId,
            raidContributions: Object.keys(rdMap).map(function (k) { return rdMap[k]; }).slice(-120),
            unlockedTitles: Object.keys(titleSet).slice(-40)
          });
        }
        prepared = Object.assign({}, payload, { localStorage: nextLs });
      }
      return orig.call(this, prepared, opts);
    };
    SL.V18SaveTransfer._p49aHooked = true;
    return true;
  }

  function init() {
    installSaveTransferHook();
  }

  SL.V18Phase49InquiryRelayPro = {
    _ver: 1, INQUIRY_KEY: INQUIRY_KEY, RELAY_KEY: RELAY_KEY, MODAL_ID: MODAL_ID,
    RAID_PREFIX: RAID_PREFIX, ASPECTS: ASPECTS, GENERATIONS: GENERATIONS, RAID_BOSSES: RAID_BOSSES,
    loadInquiryState: loadInquiryState, loadRelayState: loadRelayState,
    normalizeRubric: normalizeRubric, computeRubricStats: computeRubricStats,
    recordMiniInquiry: recordMiniInquiry, computePortfolioRadarStats: computePortfolioRadarStats,
    buildRadarSvg: buildRadarSvg, buildMiniInquiryA4Html: buildMiniInquiryA4Html,
    speakInquiryPrompt: speakInquiryPrompt, stopTtsSafely: stopTtsSafely,
    runRelayTrial: runRelayTrial, evaluateWisdomStele: evaluateWisdomStele,
    encodeRaidContributionCode: encodeRaidContributionCode, decodeRaidContributionCode: decodeRaidContributionCode,
    aggregateClassRaid: aggregateClassRaid,
    openInquiryRelayModal: openInquiryRelayModal, closeInquiryRelayModal: closeInquiryRelayModal
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
