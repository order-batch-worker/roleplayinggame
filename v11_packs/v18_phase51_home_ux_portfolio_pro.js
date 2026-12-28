/* === Star Lineage DX Phase 51A: Home-Study Child/Parent UX, SLCFG51 Bidirectional Sync, Classroom Cross-Unit Matrix & 3-Stage Remedial Scaffolding === */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18Phase51HomeUxPortfolioPro && SL.V18Phase51HomeUxPortfolioPro._ver >= 1) return;

  var HOME_KEY = "sl_v18_p51_home_ux_v1";
  var CLASS_KEY = "sl_v18_p51_class_portfolio_v1";
  var MODAL_ID = "v18-p51-home-portfolio-modal";
  var STYLE_ID = "v18-p51-home-portfolio-style";
  var CODE_PREFIX = "SLCFG51-";
  var ASPECT_KEYS = ["structure", "compare", "change", "cause", "model", "purpose"];
  var ASPECT_LABELS = {
    structure: "構造・しくみ", compare: "比較・分類", change: "変化・連続",
    cause: "因果・根拠", model: "モデル・表現", purpose: "目的・活用"
  };
  var GRADE_PRESETS = {
    elem_low: { id: "elem_low", label: "小1・2（やさしい）", furigana: true, defaultMins: 10, ttsRate: 0.85, hintTone: "やさしいことばで いっぽずつ" },
    elem_mid: { id: "elem_mid", label: "小3・4（ステップ）", furigana: true, defaultMins: 10, ttsRate: 0.9, hintTone: "わけを くらべて かんがえよう" },
    elem_high: { id: "elem_high", label: "小5・6（探究）", furigana: true, defaultMins: 15, ttsRate: 0.95, hintTone: "根拠と手順を整理して説明しよう" },
    jhs: { id: "jhs", label: "中1〜3（自立調整）", furigana: false, defaultMins: 15, ttsRate: 1.0, hintTone: "教科の見方・考え方で構造化しよう" }
  };

  var _mem = { lastSyncCode: null, lastPickupReport: null };

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function stripPii(s) {
    return String(s == null ? "" : s)
      .replace(/0\d{1,4}-\d{1,4}-\d{3,4}/g, "[非公開]")
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[非公開]")
      .replace(/[1-6]年[1-9]組[^\s、。,，]{1,12}/g, "[児童生徒]")
      .trim();
  }
  function safeCsvCell(v) {
    var s = stripPii(v).replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }
  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function utf8ToB64(str) {
    var bin = unescape(encodeURIComponent(String(str == null ? "" : str)));
    if (typeof btoa === "function") return btoa(bin);
    if (typeof Buffer !== "undefined") return Buffer.from(String(str == null ? "" : str), "utf8").toString("base64");
    var out = "";
    for (var i = 0; i < bin.length; i += 3) {
      var a = bin.charCodeAt(i);
      var b = i + 1 < bin.length ? bin.charCodeAt(i + 1) : 0;
      var c = i + 2 < bin.length ? bin.charCodeAt(i + 2) : 0;
      var n = (a << 16) | (b << 8) | c;
      out += B64_CHARS[(n >>> 18) & 63] + B64_CHARS[(n >>> 12) & 63] +
        (i + 1 < bin.length ? B64_CHARS[(n >>> 6) & 63] : "=") +
        (i + 2 < bin.length ? B64_CHARS[n & 63] : "=");
    }
    return out;
  }
  function b64ToUtf8(b64) {
    var src = String(b64 == null ? "" : b64).replace(/[^A-Za-z0-9+/=]/g, "");
    if (typeof atob === "function") return decodeURIComponent(escape(atob(src)));
    if (typeof Buffer !== "undefined") return Buffer.from(src, "base64").toString("utf8");
    var bin = "";
    for (var i = 0; i < src.length; i += 4) {
      var c1 = B64_CHARS.indexOf(src[i]);
      var c2 = B64_CHARS.indexOf(src[i + 1]);
      var c3 = src[i + 2] === "=" ? 0 : B64_CHARS.indexOf(src[i + 2]);
      var c4 = src[i + 3] === "=" ? 0 : B64_CHARS.indexOf(src[i + 3]);
      if (c1 < 0 || c2 < 0) break;
      var n = (c1 << 18) | (c2 << 12) | (c3 << 6) | c4;
      bin += String.fromCharCode((n >>> 16) & 255);
      if (src[i + 2] !== "=" && src[i + 2] !== undefined) bin += String.fromCharCode((n >>> 8) & 255);
      if (src[i + 3] !== "=" && src[i + 3] !== undefined) bin += String.fromCharCode(n & 255);
    }
    return decodeURIComponent(escape(bin));
  }
  function getTodayKey(d) {
    var dt = d ? new Date(d) : new Date();
    var y = dt.getFullYear();
    var m = ("0" + (dt.getMonth() + 1)).slice(-2);
    var day = ("0" + dt.getDate()).slice(-2);
    return y + "-" + m + "-" + day;
  }
  function readJson(key, fallback) {
    try {
      if (typeof localStorage === "undefined") return fallback;
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (_) { return fallback; }
  }
  function writeJson(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, JSON.stringify(val));
    } catch (_) { void _; }
  }

  /* === 1. Pillar A: Home-Study Child UX (10-min Challenge, Grade Nav, Stamp Calendar) === */
  function getGradeNavPreset(gradeBand) {
    return GRADE_PRESETS[gradeBand] || GRADE_PRESETS.elem_mid;
  }
  function loadHomeState() {
    var st = readJson(HOME_KEY, null) || {};
    return {
      gradeBand: GRADE_PRESETS[st.gradeBand] ? st.gradeBand : "elem_mid",
      dailyGoalMins: Math.max(5, Math.min(60, Number(st.dailyGoalMins) || 10)),
      unitFocus: String(st.unitFocus || ""),
      stamps: Array.isArray(st.stamps) ? st.stamps.slice(0, 180) : [],
      parentComments: Array.isArray(st.parentComments) ? st.parentComments.slice(0, 60) : [],
      updatedAt: st.updatedAt || ""
    };
  }
  function saveHomeState(st) {
    var clean = {
      gradeBand: GRADE_PRESETS[st.gradeBand] ? st.gradeBand : "elem_mid",
      dailyGoalMins: Math.max(5, Math.min(60, Number(st.dailyGoalMins) || 10)),
      unitFocus: stripPii(st.unitFocus || "").slice(0, 80),
      stamps: Array.isArray(st.stamps) ? st.stamps.slice(0, 180) : [],
      parentComments: Array.isArray(st.parentComments) ? st.parentComments.slice(0, 60) : [],
      updatedAt: new Date().toISOString()
    };
    writeJson(HOME_KEY, clean);
    return clean;
  }
  function computeStreakDays(stamps, baseDateKey) {
    var map = {};
    for (var i = 0; i < stamps.length; i++) {
      if (stamps[i] && stamps[i].dateKey) map[stamps[i].dateKey] = true;
    }
    var cur = new Date((baseDateKey || getTodayKey()) + "T00:00:00");
    var streak = 0;
    for (var d = 0; d < 180; d++) {
      var k = getTodayKey(cur);
      if (map[k]) {
        streak++;
        cur.setDate(cur.getDate() - 1);
      } else if (d === 0) {
        cur.setDate(cur.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }
  function setHomePrefs(opts) {
    var o = opts || {};
    var st = loadHomeState();
    if (o.gradeBand && GRADE_PRESETS[o.gradeBand]) st.gradeBand = o.gradeBand;
    if (o.dailyGoalMins != null) st.dailyGoalMins = Math.max(5, Math.min(60, Number(o.dailyGoalMins) || 10));
    if (o.unitFocus != null) st.unitFocus = stripPii(o.unitFocus).slice(0, 80);
    return saveHomeState(st);
  }
  function getDailyChallengePlan(opts) {
    var o = opts || {};
    var st = loadHomeState();
    var gradeBand = (o.gradeBand && GRADE_PRESETS[o.gradeBand]) ? o.gradeBand : st.gradeBand;
    var preset = getGradeNavPreset(gradeBand);
    var goalMins = Math.max(5, Math.min(60, Number(o.goalMins || st.dailyGoalMins || preset.defaultMins)));
    var dateKey = o.dateKey || getTodayKey();
    var focusUnits = [];
    if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.getRemedialPlan === "function") {
      try {
        var rPlan = SL.V18Phase50PortfolioRemedialPro.getRemedialPlan({ limit: 3 });
        if (rPlan && Array.isArray(rPlan.queue)) {
          for (var i = 0; i < rPlan.queue.length; i++) {
            focusUnits.push({
              unitId: rPlan.queue[i].unitId,
              unitName: rPlan.queue[i].unitName || rPlan.queue[i].unitId,
              tier: rPlan.queue[i].tier || "review"
            });
          }
        }
      } catch (_) { void _; }
    }
    var m1 = Math.max(2, Math.round(goalMins * 0.3));
    var m2 = Math.max(3, Math.round(goalMins * 0.5));
    var m3 = Math.max(1, goalMins - m1 - m2);
    var todayCompleted = st.stamps.some(function (x) { return x && x.dateKey === dateKey; });
    return {
      ok: true,
      dateKey: dateKey,
      gradeBand: gradeBand,
      navPreset: preset,
      goalMins: goalMins,
      unitFocus: st.unitFocus || (focusUnits[0] ? focusUnits[0].unitName : "きょうの復習単元"),
      focusUnits: focusUnits,
      todayCompleted: todayCompleted,
      streakDays: computeStreakDays(st.stamps, dateKey),
      totalStamps: st.stamps.length,
      steps: [
        { step: 1, mins: m1, title: preset.furigana ? "ウォームアップ（きほん 3もん）" : "ウォームアップ（基礎確認）", mode: "srs" },
        { step: 2, mins: m2, title: preset.furigana ? "ねらいうち復習（つまずき解決）" : "適応型リメディアル（重点演習）", mode: "remedial" },
        { step: 3, mins: m3, title: preset.furigana ? "ひとこと ふりかえり＆スタンプ" : "見方・考え方ひとこと振り返り", mode: "reflection" }
      ]
    };
  }
  function recordDailyChallengeCompletion(entry) {
    var e = entry || {};
    var st = loadHomeState();
    var dateKey = String(e.dateKey || getTodayKey()).slice(0, 10);
    var mins = Math.max(1, Math.min(180, Number(e.mins) || st.dailyGoalMins || 10));
    var completedCount = Math.max(1, Math.min(200, Number(e.completedCount) || 5));
    var reflection = stripPii(e.reflection || "").slice(0, 160);
    var unitName = stripPii(e.unitName || st.unitFocus || "家庭学習").slice(0, 60);
    var found = false;
    for (var i = 0; i < st.stamps.length; i++) {
      if (st.stamps[i] && st.stamps[i].dateKey === dateKey) {
        st.stamps[i].mins = Math.max(st.stamps[i].mins || 0, mins);
        st.stamps[i].completedCount = Math.max(st.stamps[i].completedCount || 0, completedCount);
        if (reflection) st.stamps[i].reflection = reflection;
        if (unitName) st.stamps[i].unitName = unitName;
        st.stamps[i].updatedAt = new Date().toISOString();
        found = true;
        break;
      }
    }
    var stamp = { dateKey: dateKey, mins: mins, completedCount: completedCount, unitName: unitName, reflection: reflection, updatedAt: new Date().toISOString() };
    if (!found) st.stamps.push(stamp);
    st.stamps.sort(function (a, b) { return String(b.dateKey).localeCompare(String(a.dateKey)); });
    saveHomeState(st);
    var streak = computeStreakDays(st.stamps, dateKey);
    return { ok: true, dateKey: dateKey, streakDays: streak, totalStamps: st.stamps.length, stamp: stamp };
  }
  function getStampCalendar(opts) {
    var o = opts || {};
    var days = Math.max(7, Math.min(31, Number(o.days) || 14));
    var baseKey = o.baseDateKey || getTodayKey();
    var st = loadHomeState();
    var byDate = {};
    var totalMins = 0;
    for (var i = 0; i < st.stamps.length; i++) {
      var s = st.stamps[i];
      if (s && s.dateKey) {
        byDate[s.dateKey] = s;
        totalMins += Number(s.mins) || 0;
      }
    }
    var cells = [];
    var base = new Date(baseKey + "T00:00:00");
    for (var d = days - 1; d >= 0; d--) {
      var cur = new Date(base.getTime());
      cur.setDate(cur.getDate() - d);
      var k = getTodayKey(cur);
      var rec = byDate[k] || null;
      cells.push({
        dateKey: k,
        stamped: !!rec,
        mins: rec ? (rec.mins || 0) : 0,
        unitName: rec ? (rec.unitName || "") : "",
        reflection: rec ? (rec.reflection || "") : ""
      });
    }
    return {
      ok: true,
      days: days,
      cells: cells,
      streakDays: computeStreakDays(st.stamps, baseKey),
      totalStamps: st.stamps.length,
      totalMins: totalMins
    };
  }

  /* === 2. Pillar A: SLCFG51 Bidirectional Sync (50/49/48/47 Compatible) & A4 Home Sheet === */
  function encodeHomeSyncCode51(opts) {
    var o = opts || {};
    var st = loadHomeState();
    var gradeBand = (o.gradeBand && GRADE_PRESETS[o.gradeBand]) ? o.gradeBand : st.gradeBand;
    var dailyGoalMins = Math.max(5, Math.min(60, Number(o.dailyGoalMins || st.dailyGoalMins || 10)));
    var unitFocus = stripPii(o.unitFocus != null ? o.unitFocus : st.unitFocus).slice(0, 60);
    var parentComment = stripPii(o.parentComment || "").slice(0, 140);
    var ttsRate = o.ttsRate != null ? Math.max(0.6, Math.min(1.5, Number(o.ttsRate))) : null;
    var liteRender = o.liteRender != null ? !!o.liteRender : null;
    var renderPreset = o.renderPreset ? String(o.renderPreset) : null;
    var recentStamps = st.stamps.slice(0, 14).map(function (x) {
      return { d: x.dateKey, m: x.mins || 10, c: x.completedCount || 5, u: stripPii(x.unitName || "").slice(0, 30) };
    });
    var payload = {
      v: 51,
      gradeBand: gradeBand,
      dailyGoalMins: dailyGoalMins,
      unitFocus: unitFocus,
      parentComment: parentComment,
      ttsRate: ttsRate,
      liteRender: liteRender,
      renderPreset: renderPreset,
      stamps: recentStamps,
      ts: Date.now()
    };
    var b64 = utf8ToB64(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLCFG51");
    var code = CODE_PREFIX + b64 + "." + sig;
    _mem.lastSyncCode = code;
    return { ok: true, code: code, payload: payload };
  }
  function decodeHomeSyncCode51(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(CODE_PREFIX.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "invalid_format" };
    var b64 = body.slice(0, dot);
    var sig = body.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLCFG51") !== sig) return { ok: false, error: "checksum_mismatch" };
    try {
      var p = JSON.parse(b64ToUtf8(b64));
      if (!p || p.v !== 51) return { ok: false, error: "invalid_version" };
      return { ok: true, payload: p };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }
  function mergeStampsDedup(existing, incoming) {
    var map = {};
    var i, item, dk;
    for (i = 0; i < existing.length; i++) {
      item = existing[i];
      if (item && item.dateKey) map[item.dateKey] = item;
    }
    var added = 0;
    for (i = 0; i < incoming.length; i++) {
      item = incoming[i];
      dk = item && (item.dateKey || item.d);
      if (!dk) continue;
      if (!map[dk]) {
        map[dk] = {
          dateKey: String(dk).slice(0, 10),
          mins: Number(item.mins || item.m || 10),
          completedCount: Number(item.completedCount || item.c || 5),
          unitName: stripPii(item.unitName || item.u || "家庭学習").slice(0, 60),
          reflection: stripPii(item.reflection || "").slice(0, 160),
          updatedAt: item.updatedAt || new Date().toISOString()
        };
        added++;
      } else {
        map[dk].mins = Math.max(Number(map[dk].mins || 0), Number(item.mins || item.m || 0));
        map[dk].completedCount = Math.max(Number(map[dk].completedCount || 0), Number(item.completedCount || item.c || 0));
      }
    }
    var merged = Object.keys(map).map(function (k) { return map[k]; });
    merged.sort(function (a, b) { return String(b.dateKey).localeCompare(String(a.dateKey)); });
    return { stamps: merged.slice(0, 180), added: added };
  }
  function applyHomeSyncOrLegacyCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) === 0) {
      var dec = decodeHomeSyncCode51(s);
      if (!dec.ok) return dec;
      var p = dec.payload;
      var st = loadHomeState();
      if (p.gradeBand && GRADE_PRESETS[p.gradeBand]) st.gradeBand = p.gradeBand;
      if (p.dailyGoalMins) st.dailyGoalMins = Math.max(5, Math.min(60, Number(p.dailyGoalMins)));
      if (p.unitFocus) st.unitFocus = stripPii(p.unitFocus).slice(0, 80);
      var mRes = mergeStampsDedup(st.stamps, Array.isArray(p.stamps) ? p.stamps : []);
      st.stamps = mRes.stamps;
      if (p.parentComment) {
        var cleanMsg = stripPii(p.parentComment).slice(0, 140);
        if (cleanMsg && !st.parentComments.some(function (x) { return x && x.text === cleanMsg; })) {
          st.parentComments.unshift({ text: cleanMsg, receivedAt: new Date().toISOString() });
        }
      }
      saveHomeState(st);
      try {
        if (p.ttsRate != null && SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
          SL.V18Phase45Pro.setUdPrefs({ ttsRate: p.ttsRate });
        }
        if (p.liteRender != null && SL.V18Phase49LessonOpsLitePro && typeof SL.V18Phase49LessonOpsLitePro.setLitePrefs === "function") {
          SL.V18Phase49LessonOpsLitePro.setLitePrefs({ liteRender: !!p.liteRender, syncUd: !!p.liteRender });
        }
        if (p.renderPreset && SL.V18Phase51PerfAuditOpsPro && typeof SL.V18Phase51PerfAuditOpsPro.applyRenderPreset === "function") {
          SL.V18Phase51PerfAuditOpsPro.applyRenderPreset(p.renderPreset);
        }
      } catch (_) { void _; }
      return { ok: true, compat: "SLCFG51", payload: p, addedStamps: mRes.added, totalStamps: st.stamps.length };
    }
    if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.applyFamilyShareOrLegacyCode === "function") {
      return SL.V18Phase50PortfolioRemedialPro.applyFamilyShareOrLegacyCode(s);
    }
    return { ok: false, error: "unsupported_code" };
  }
  function buildHomeReflectionA4Html(opts) {
    var o = opts || {};
    var st = loadHomeState();
    var cal = getStampCalendar({ days: 14, baseDateKey: o.baseDateKey });
    var furigana = o.furigana !== undefined ? !!o.furigana : getGradeNavPreset(st.gradeBand).furigana;
    var studentLabel = escHtml(stripPii(o.studentLabel || "わたし"));
    var titleText = furigana
      ? "<ruby>家庭<rt>かてい</rt></ruby><ruby>学習<rt>がくしゅう</rt></ruby>ふりかえりシート（A4）"
      : "家庭学習ふりかえりシート（A4）";
    var cellsSvg = cal.cells.map(function (c, idx) {
      var x = 14 + idx * 42;
      var fill = c.stamped ? "#10b981" : "#e2e8f0";
      var mark = c.stamped ? "★" : "・";
      return "<rect x='" + x + "' y='16' width='34' height='34' rx='8' fill='" + fill + "'/>" +
        "<text x='" + (x + 17) + "' y='38' text-anchor='middle' font-size='15' fill='" + (c.stamped ? "#fff" : "#64748b") + "'>" + mark + "</text>" +
        "<text x='" + (x + 17) + "' y='64' text-anchor='middle' font-size='9' fill='#334155'>" + escHtml(c.dateKey.slice(5)) + "</text>";
    }).join("");
    var commentsHtml = st.parentComments.slice(0, 5).map(function (c) {
      return "<li>" + escHtml(stripPii(c.text || "")) + "</li>";
    }).join("") || "<li>まだメッセージはありません（SLCFG51コードで共有できます）</li>";
    var recentHtml = st.stamps.slice(0, 7).map(function (s) {
      return "<tr><td>" + escHtml(s.dateKey) + "</td><td>" + escHtml(s.unitName || "") + "</td><td>" + Number(s.mins || 0) + "分</td><td>" + escHtml(stripPii(s.reflection || "")) + "</td></tr>";
    }).join("") || "<tr><td colspan='4'>これからの記録がここに並びます</td></tr>";
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'><title>家庭学習ふりかえりシート</title>" +
      "<style>body{font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;color:#0f172a;margin:18px;font-size:12.5px;}h1{font-size:18px;margin:0 0 8px;}table{width:100%;border-collapse:collapse;margin-top:8px;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}th{background:#f1f5f9;}</style></head><body>" +
      "<h1>" + titleText + "</h1>" +
      "<p>なまえ: <b>" + studentLabel + "</b> ／ もくひょう: 1日 " + st.dailyGoalMins + "分 ／ 連続記録: <b>" + cal.streakDays + "日</b> ／ 合計スタンプ: <b>" + cal.totalStamps + "こ</b>（計 " + cal.totalMins + "分）</p>" +
      "<svg width='610' height='76' viewBox='0 0 610 76' role='img' aria-label='14日間スタンプカレンダー'>" + cellsSvg + "</svg>" +
      "<h2>さいきんの ふりかえり</h2><table><thead><tr><th>日付</th><th>単元</th><th>時間</th><th>ひとこと</th></tr></thead><tbody>" + recentHtml + "</tbody></table>" +
      "<h2>おうちの方・先生からのメッセージ</h2><ul>" + commentsHtml + "</ul>" +
      "</bo" + "dy><" + "/html>";
  }

  /* === 3. Pillar B: Classroom Cross-Unit Portfolio Matrix & 3-Stage Remedial Scaffolding === */
  function loadClassPortfolioState() {
    var st = readJson(CLASS_KEY, null) || {};
    return {
      checkpoints: Array.isArray(st.checkpoints) ? st.checkpoints.slice(0, 300) : [],
      updatedAt: st.updatedAt || ""
    };
  }
  function saveClassPortfolioState(st) {
    var clean = {
      checkpoints: Array.isArray(st.checkpoints) ? st.checkpoints.slice(0, 300) : [],
      updatedAt: new Date().toISOString()
    };
    writeJson(CLASS_KEY, clean);
    return clean;
  }
  function recordUnitCheckpoint(entry) {
    var e = entry || {};
    var st = loadClassPortfolioState();
    var phase = (e.phase === "pre" || e.phase === "mid" || e.phase === "post") ? e.phase : "mid";
    var score = Math.max(0, Math.min(100, Number(e.score) || 0));
    var aspects = Array.isArray(e.aspects) ? e.aspects.filter(function (a) { return ASPECT_KEYS.indexOf(a) >= 0; }) : [];
    var rec = {
      id: String(e.id || ("cp_" + Date.now() + "_" + st.checkpoints.length)),
      unitId: String(e.unitId || "u_general").slice(0, 40),
      unitName: stripPii(e.unitName || e.unitId || "単元").slice(0, 60),
      subject: stripPii(e.subject || "総合").slice(0, 24),
      phase: phase,
      score: score,
      aspects: aspects.length > 0 ? aspects : ["structure"],
      note: stripPii(e.note || "").slice(0, 180),
      ts: e.ts || Date.now()
    };
    st.checkpoints.push(rec);
    saveClassPortfolioState(st);
    return { ok: true, entry: rec, total: st.checkpoints.length };
  }
  function buildClassroomCrossUnitMatrix(opts) {
    var o = opts || {};
    var st = loadClassPortfolioState();
    var unitMap = {};
    var aspectAcc = {};
    var subjectMap = {};
    var i, k, cp;
    for (i = 0; i < ASPECT_KEYS.length; i++) aspectAcc[ASPECT_KEYS[i]] = { sum: 0, count: 0 };

    for (i = 0; i < st.checkpoints.length; i++) {
      cp = st.checkpoints[i];
      if (!cp) continue;
      if (!unitMap[cp.unitId]) {
        unitMap[cp.unitId] = { unitId: cp.unitId, unitName: cp.unitName, subject: cp.subject, pre: [], mid: [], post: [], aspects: {}, notes: [] };
      }
      var u = unitMap[cp.unitId];
      u[cp.phase].push(cp.score);
      if (cp.note) u.notes.push(cp.note);
      if (!subjectMap[cp.subject]) {
        subjectMap[cp.subject] = { subject: cp.subject, count: 0, sum: 0, aspects: {} };
        for (k = 0; k < ASPECT_KEYS.length; k++) subjectMap[cp.subject].aspects[ASPECT_KEYS[k]] = { sum: 0, count: 0 };
      }
      subjectMap[cp.subject].count++;
      subjectMap[cp.subject].sum += cp.score;
      for (k = 0; k < cp.aspects.length; k++) {
        var ak = cp.aspects[k];
        if (!aspectAcc[ak]) continue;
        aspectAcc[ak].sum += cp.score;
        aspectAcc[ak].count++;
        subjectMap[cp.subject].aspects[ak].sum += cp.score;
        subjectMap[cp.subject].aspects[ak].count++;
        u.aspects[ak] = true;
      }
    }
    function avg(arr) {
      if (!arr || !arr.length) return null;
      var s = 0;
      for (var j = 0; j < arr.length; j++) s += arr[j];
      return Math.round(s / arr.length);
    }
    var units = Object.keys(unitMap).map(function (uid) {
      var u = unitMap[uid];
      var preAvg = avg(u.pre), midAvg = avg(u.mid), postAvg = avg(u.post);
      var delta = (preAvg !== null && postAvg !== null) ? (postAvg - preAvg) : (preAvg !== null && midAvg !== null ? (midAvg - preAvg) : 0);
      var latest = postAvg !== null ? postAvg : (midAvg !== null ? midAvg : (preAvg !== null ? preAvg : 0));
      return {
        unitId: u.unitId, unitName: u.unitName, subject: u.subject,
        preAvg: preAvg, midAvg: midAvg, postAvg: postAvg, deltaPrePost: delta, latestScore: latest,
        aspects: Object.keys(u.aspects), lastNote: u.notes[u.notes.length - 1] || ""
      };
    });
    var aspectSummary = ASPECT_KEYS.map(function (ak) {
      var a = aspectAcc[ak];
      return { aspect: ak, label: ASPECT_LABELS[ak], count: a.count, avgScore: a.count ? Math.round(a.sum / a.count) : null };
    });
    var subjectMatrix = Object.keys(subjectMap).map(function (subj) {
      var sm = subjectMap[subj];
      var row = { subject: subj, count: sm.count, avgScore: sm.count ? Math.round(sm.sum / sm.count) : 0, aspects: {} };
      for (k = 0; k < ASPECT_KEYS.length; k++) {
        var a = sm.aspects[ASPECT_KEYS[k]];
        row.aspects[ASPECT_KEYS[k]] = a.count ? Math.round(a.sum / a.count) : null;
      }
      return row;
    });
    var weakAspects = aspectSummary.filter(function (x) { return x.avgScore !== null; }).sort(function (a, b) { return a.avgScore - b.avgScore; });
    var weakUnits = units.slice().sort(function (a, b) { return a.latestScore - b.latestScore; });
    var nextLessonPoints = [];
    if (weakUnits[0] && weakUnits[0].latestScore < 75) {
      nextLessonPoints.push("重点補強単元「" + weakUnits[0].unitName + "」（現在 " + weakUnits[0].latestScore + "点）の冒頭5分スキャフォールディングを実施");
    }
    if (weakAspects[0]) {
      nextLessonPoints.push("見方・考え方「" + weakAspects[0].label + "」（平均 " + weakAspects[0].avgScore + "点）を問い返し発問に組み込む");
    }
    var improved = units.filter(function (u) { return u.deltaPrePost > 0; });
    if (improved.length > 0) {
      nextLessonPoints.push("変容が大きい単元「" + improved[0].unitName + "」（+" + improved[0].deltaPrePost + "点）の思考法を他単元へ転移させる");
    }
    if (nextLessonPoints.length === 0) {
      nextLessonPoints.push("単元前(Pre)・単元中(Mid)・単元末(Post)のチェックポイントを記録すると次時指導ポイントが自動抽出されます");
    }
    var preAll = units.filter(function (u) { return u.preAvg !== null; }).map(function (u) { return u.preAvg; });
    var midAll = units.filter(function (u) { return u.midAvg !== null; }).map(function (u) { return u.midAvg; });
    var postAll = units.filter(function (u) { return u.postAvg !== null; }).map(function (u) { return u.postAvg; });
    return {
      ok: true,
      units: units,
      aspectSummary: aspectSummary,
      subjectMatrix: subjectMatrix,
      prePostSummary: {
        preAvg: avg(preAll), midAvg: avg(midAll), postAvg: avg(postAll),
        overallDelta: (avg(preAll) !== null && avg(postAll) !== null) ? (avg(postAll) - avg(preAll)) : 0
      },
      nextLessonPoints: nextLessonPoints
    };
  }
  function exportClassroomMatrixCsv(opts) {
    var mx = buildClassroomCrossUnitMatrix(opts);
    var header = ["教科", "単元ID", "単元名", "Pre平均", "Mid平均", "Post平均", "変容(Post-Pre)", "観点", "最新メモ"];
    var lines = [header.map(safeCsvCell).join(",")];
    for (var i = 0; i < mx.units.length; i++) {
      var u = mx.units[i];
      lines.push([
        u.subject, u.unitId, u.unitName,
        u.preAvg === null ? "" : u.preAvg,
        u.midAvg === null ? "" : u.midAvg,
        u.postAvg === null ? "" : u.postAvg,
        u.deltaPrePost,
        u.aspects.map(function (a) { return ASPECT_LABELS[a] || a; }).join("/"),
        u.lastNote
      ].map(safeCsvCell).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }
  function buildRemedialScaffold(unitId, pattern) {
    var p = String(pattern || "stalled");
    var map = {
      stalled: [
        { step: 1, key: "notice", title: "ステップ1：気づきヒント", guidance: "問題文の中で『分かっていること』と『求めること』に下線を引いて分けてみよう。" },
        { step: 2, key: "procedure", title: "ステップ2：手順ガイド", guidance: "図や表に1つ目の条件を書き込み、変化のきまりや関係式を1ステップずつ確認しよう。" },
        { step: 3, key: "similar", title: "ステップ3：類似定着チャレンジ", guidance: "数値をやさしくした類題を1問解き、自分の言葉で手順を1行説明して定着させよう。" }
      ],
      misconception: [
        { step: 1, key: "notice", title: "ステップ1：思い込みチェック", guidance: "選んだ答えを元の条件へ当てはめて、成り立たない点がないか反例を探してみよう。" },
        { step: 2, key: "procedure", title: "ステップ2：根拠の立て直し", guidance: "正しい例と誤った例を並べて比較し、違いを生むキーワードを1つ特定しよう。" },
        { step: 3, key: "similar", title: "ステップ3：類似定着チャレンジ", guidance: "同じひっかけポイントを含む確認問題に挑戦し、理由つきで正答しよう。" }
      ],
      hesitant: [
        { step: 1, key: "notice", title: "ステップ1：見通しの言語化", guidance: "最初の10秒で『どの見方・考え方を使うか』を1つ選んでから解き始めよう。" },
        { step: 2, key: "procedure", title: "ステップ2：スピード定着ガイド", guidance: "途中式や根拠のメモを2行以内に簡潔化し、迷わず判断できる型を作ろう。" },
        { step: 3, key: "similar", title: "ステップ3：類似定着チャレンジ", guidance: "制限時間つきで2問連続チャレンジし、自信を持って回答できるか確かめよう。" }
      ]
    };
    return {
      ok: true,
      unitId: String(unitId || "u_general"),
      pattern: p,
      stages: map[p] || map.stalled
    };
  }
  function getSupportPickupList(opts) {
    var o = opts || {};
    var limit = Math.max(1, Math.min(20, Number(o.limit) || 8));
    var byUnit = {};
    if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.getRemedialPlan === "function") {
      try {
        var rPlan = SL.V18Phase50PortfolioRemedialPro.getRemedialPlan({ limit: 20 });
        if (rPlan && Array.isArray(rPlan.queue)) {
          for (var i = 0; i < rPlan.queue.length; i++) {
            var q = rPlan.queue[i];
            byUnit[q.unitId] = {
              unitId: q.unitId,
              unitName: q.unitName || q.unitId,
              subject: q.subject || "教科",
              priority: Number(q.priority || 70) + 15,
              pattern: q.dominantPattern || "stalled",
              reason: "リメディアル優先(" + (q.tier || "review") + ")",
              scaffold: buildRemedialScaffold(q.unitId, q.dominantPattern || "stalled")
            };
          }
        }
      } catch (_) { void _; }
    }
    var mx = buildClassroomCrossUnitMatrix();
    for (var j = 0; j < mx.units.length; j++) {
      var u = mx.units[j];
      if (u.latestScore < 75) {
        var scorePriority = Math.max(10, 100 - u.latestScore);
        if (!byUnit[u.unitId]) {
          byUnit[u.unitId] = {
            unitId: u.unitId,
            unitName: u.unitName,
            subject: u.subject,
            priority: scorePriority,
            pattern: u.latestScore < 55 ? "stalled" : "hesitant",
            reason: "単元到達度 " + u.latestScore + "点（要机間支援）",
            scaffold: buildRemedialScaffold(u.unitId, u.latestScore < 55 ? "stalled" : "hesitant")
          };
        } else {
          byUnit[u.unitId].priority += Math.round(scorePriority * 0.5);
          byUnit[u.unitId].reason += "＋到達度 " + u.latestScore + "点";
        }
      }
    }
    var items = Object.keys(byUnit).map(function (k) { return byUnit[k]; });
    items.sort(function (a, b) { return b.priority - a.priority; });
    return { ok: true, items: items.slice(0, limit), total: items.length };
  }
  function getTeacherDeskPickupReport(opts) {
    if (SL._HOME_STUDY_ONLY) return { ok: false, error: "disabled_in_home_study_edition" };
    var mx = buildClassroomCrossUnitMatrix(opts);
    var pickup = getSupportPickupList(opts);
    var rep = {
      ok: true,
      generatedAt: new Date().toISOString(),
      pickupItems: pickup.items,
      nextLessonPoints: mx.nextLessonPoints,
      prePostSummary: mx.prePostSummary
    };
    _mem.lastPickupReport = rep;
    return rep;
  }
  function buildClassroomGuidanceA4Html(opts) {
    var o = opts || {};
    var mx = buildClassroomCrossUnitMatrix(o);
    var pickup = getSupportPickupList({ limit: 5 });
    var titleLabel = escHtml(stripPii(o.classLabel || "授業・単元横断ポートフォリオ"));
    var bars = [
      { name: "Pre", val: mx.prePostSummary.preAvg || 0, color: "#64748b" },
      { name: "Mid", val: mx.prePostSummary.midAvg || 0, color: "#0ea5e9" },
      { name: "Post", val: mx.prePostSummary.postAvg || 0, color: "#10b981" }
    ];
    var svgBars = bars.map(function (b, idx) {
      var x = 40 + idx * 140;
      var h = Math.round(b.val * 0.9);
      return "<rect x='" + x + "' y='" + (105 - h) + "' width='70' height='" + h + "' rx='6' fill='" + b.color + "'/>" +
        "<text x='" + (x + 35) + "' y='122' text-anchor='middle' font-size='12' fill='#0f172a'>" + b.name + " (" + b.val + ")</text>";
    }).join("");
    var rows = mx.units.map(function (u) {
      return "<tr><td>" + escHtml(u.subject) + "</td><td>" + escHtml(u.unitName) + "</td><td>" +
        (u.preAvg === null ? "-" : u.preAvg) + "</td><td>" + (u.midAvg === null ? "-" : u.midAvg) + "</td><td>" +
        (u.postAvg === null ? "-" : u.postAvg) + "</td><td>" + (u.deltaPrePost >= 0 ? "+" : "") + u.deltaPrePost + "</td></tr>";
    }).join("") || "<tr><td colspan='6'>チェックポイント未登録</td></tr>";
    var pts = mx.nextLessonPoints.map(function (p) { return "<li>" + escHtml(p) + "</li>"; }).join("");
    var pickHtml = pickup.items.map(function (it) {
      return "<li><b>" + escHtml(it.unitName) + "</b>（" + escHtml(it.reason) + "）→ " + escHtml(it.scaffold.stages[0].guidance) + "</li>";
    }).join("") || "<li>現在、緊急支援が必要な単元はありません</li>";
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'><title>単元横断ポートフォリオ・指導案支援</title>" +
      "<style>body{font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;color:#0f172a;margin:18px;font-size:12.5px;}table{width:100%;border-collapse:collapse;margin-top:8px;}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;}th{background:#f1f5f9;}</style></head><body>" +
      "<h1>" + titleLabel + "（Pre/Mid/Post 変容＆次時指導A4）</h1>" +
      "<svg width='460' height='132' viewBox='0 0 460 132' role='img' aria-label='Pre Mid Post 変容グラフ'>" + svgBars + "</svg>" +
      "<h2>単元別 Pre / Mid / Post マトリクス</h2><table><thead><tr><th>教科</th><th>単元</th><th>Pre</th><th>Mid</th><th>Post</th><th>変容</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      "<h2>次時指導ポイント（自動抽出）</h2><ul>" + pts + "</ul>" +
      "<h2>机間指導・3段階スキャフォールディング優先リスト</h2><ul>" + pickHtml + "</ul>" +
      "</bo" + "dy><" + "/html>";
  }

  /* === 4. Modal UI, Deep-Merge Hook & Teacher Memory Cleanup Hook === */
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482310;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;}" +
      "#" + MODAL_ID + " .p51-card{width:100%;max-width:760px;max-height:90vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;padding:16px;}" +
      "#" + MODAL_ID + " .p51-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;}" +
      "#" + MODAL_ID + " .p51-tabs button{padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;}" +
      "#" + MODAL_ID + " .p51-tabs button.active{background:#0284c7;border-color:#7dd3fc;}";
    document.head.appendChild(st);
  }
  function closeOtherModals() {
    if (SL.V18Phase51PerfAuditOpsPro && typeof SL.V18Phase51PerfAuditOpsPro.closeOpsHubModal === "function") SL.V18Phase51PerfAuditOpsPro.closeOpsHubModal();
    if (SL.V18Phase50PortfolioRemedialPro && typeof SL.V18Phase50PortfolioRemedialPro.closeModal === "function") SL.V18Phase50PortfolioRemedialPro.closeModal();
    if (SL.V18Phase50RaidPerfOpsPro && typeof SL.V18Phase50RaidPerfOpsPro.closeOpsHubModal === "function") SL.V18Phase50RaidPerfOpsPro.closeOpsHubModal();
  }
  function closeModal() {
    var el = typeof document !== "undefined" ? document.getElementById(MODAL_ID) : null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    closeOtherModals();
    closeModal();
    var homeOnly = !!SL._HOME_STUDY_ONLY;
    var active = tab || "daily";
    if (homeOnly && active === "matrix") active = "daily";
    var plan = getDailyChallengePlan();
    var cal = getStampCalendar({ days: 14 });
    var mx = buildClassroomCrossUnitMatrix();
    var scaf = buildRemedialScaffold(plan.focusUnits[0] ? plan.focusUnits[0].unitId : "u_general", "stalled");
    function mk(tag, opts) {
      var el = document.createElement(tag);
      if (!opts) return el;
      if (opts.id) el.id = opts.id;
      if (opts.cls) el.className = opts.cls;
      if (opts.type) el.type = opts.type;
      if (opts.style) el.setAttribute("style", opts.style);
      if (opts.placeholder) el.setAttribute("placeholder", opts.placeholder);
      if (opts.text !== undefined) el.textContent = String(opts.text);
      return el;
    }

    var bodyWrap = mk("div");
    if (active === "daily") {
      var p1 = mk("p");
      p1.appendChild(document.createTextNode("学年ナビ: "));
      p1.appendChild(mk("b", { text: plan.navPreset.label }));
      p1.appendChild(document.createTextNode(" ／ 連続: "));
      p1.appendChild(mk("b", { text: cal.streakDays + "日" }));
      p1.appendChild(document.createTextNode(" ／ スタンプ: "));
      p1.appendChild(mk("b", { text: cal.totalStamps + "こ" }));
      bodyWrap.appendChild(p1);

      var ol1 = mk("ol");
      plan.steps.forEach(function (s) {
        ol1.appendChild(mk("li", { text: s.title + "（" + s.mins + "分）" }));
      });
      bodyWrap.appendChild(ol1);
      bodyWrap.appendChild(mk("button", { type: "button", id: "v18-p51a-stamp-btn", text: "★ きょうの10分チャレンジ完了スタンプを押す" }));
    } else if (active === "sync") {
      bodyWrap.appendChild(mk("p", { text: "本体⇔家庭学習エディション 双方向共有コード（SLCFG51 / 50 / 49 / 48 / 47 互換）" }));
      bodyWrap.appendChild(mk("input", { id: "v18-p51a-code-inp", placeholder: "SLCFG51-... を貼り付け", style: "width:100%;padding:6px;margin-bottom:8px;" }));
      var btnRow = mk("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" });
      btnRow.appendChild(mk("button", { type: "button", id: "v18-p51a-gen-btn", text: "SLCFG51 共有コード生成" }));
      btnRow.appendChild(mk("button", { type: "button", id: "v18-p51a-apply-btn", text: "共有コード適用" }));
      bodyWrap.appendChild(btnRow);
      bodyWrap.appendChild(mk("div", { id: "v18-p51a-sync-msg", style: "margin-top:8px;font-size:12px;color:#bae6fd;" }));
    } else if (active === "scaffold") {
      bodyWrap.appendChild(mk("p", { text: "つまずきに応じた 3段階スキャフォールディング" }));
      var ol2 = mk("ol");
      scaf.stages.forEach(function (s) {
        var li = mk("li");
        li.appendChild(mk("b", { text: s.title }));
        li.appendChild(document.createTextNode(": " + s.guidance));
        ol2.appendChild(li);
      });
      bodyWrap.appendChild(ol2);
    } else {
      bodyWrap.appendChild(mk("p", { text: "単元数: " + mx.units.length + " ／ Pre→Post 変容: " + (mx.prePostSummary.overallDelta >= 0 ? "+" : "") + mx.prePostSummary.overallDelta + "点" }));
      var ul = mk("ul");
      mx.nextLessonPoints.forEach(function (pt) {
        ul.appendChild(mk("li", { text: pt }));
      });
      bodyWrap.appendChild(ul);
    }

    var root = mk("div", { id: MODAL_ID });
    var card = mk("div", { cls: "p51-card" });
    var hdr = mk("div", { style: "display:flex;justify-content:space-between;align-items:center;" });
    hdr.appendChild(mk("b", { text: "🌟 家庭学習チャレンジ・学びのまとめ" }));
    hdr.appendChild(mk("button", { type: "button", id: "v18-p51a-close", text: "閉じる" }));
    card.appendChild(hdr);

    var tabs = mk("div", { cls: "p51-tabs" });
    tabs.appendChild(mk("button", { type: "button", id: "v18-p51a-tab-daily", cls: active === "daily" ? "active" : "", text: "⏱️ 10分チャレンジ" }));
    tabs.appendChild(mk("button", { type: "button", id: "v18-p51a-tab-sync", cls: active === "sync" ? "active" : "", text: "🔄 共有パック(SLCFG51)" }));
    tabs.appendChild(mk("button", { type: "button", id: "v18-p51a-tab-scaffold", cls: active === "scaffold" ? "active" : "", text: "🪜 3段階ヒント" }));
    if (!homeOnly) {
      tabs.appendChild(mk("button", { type: "button", id: "v18-p51a-tab-matrix", cls: active === "matrix" ? "active" : "", text: "📊 授業マトリクス" }));
    }
    card.appendChild(tabs);
    card.appendChild(bodyWrap);
    root.appendChild(card);
    function bind(sel, fn) { var b = root.querySelector(sel); if (b) b.addEventListener("click", fn); }
    bind("#v18-p51a-close", closeModal);
    bind("#v18-p51a-tab-daily", function () { openModal("daily"); });
    bind("#v18-p51a-tab-sync", function () { openModal("sync"); });
    bind("#v18-p51a-tab-scaffold", function () { openModal("scaffold"); });
    bind("#v18-p51a-tab-matrix", function () { openModal("matrix"); });
    bind("#v18-p51a-stamp-btn", function () { recordDailyChallengeCompletion({ mins: plan.goalMins }); openModal("daily"); });
    bind("#v18-p51a-gen-btn", function () {
      var enc = encodeHomeSyncCode51();
      var inp = root.querySelector("#v18-p51a-code-inp");
      var msg = root.querySelector("#v18-p51a-sync-msg");
      if (inp && enc.ok) inp.value = enc.code;
      if (msg) msg.textContent = enc.ok ? "SLCFG51コードを生成しました" : "生成に失敗しました";
    });
    bind("#v18-p51a-apply-btn", function () {
      var inp = root.querySelector("#v18-p51a-code-inp");
      var msg = root.querySelector("#v18-p51a-sync-msg");
      var res = applyHomeSyncOrLegacyCode(inp ? inp.value : "");
      if (msg) msg.textContent = res.ok ? ("適用完了 (" + (res.compat || "OK") + ")") : ("エラー: " + (res.error || "invalid"));
    });
    document.body.appendChild(root);
    return root;
  }

  function installSaveTransferHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importPayload !== "function" || SL.V18SaveTransfer._p51aHooked) return false;
    var orig = SL.V18SaveTransfer.importPayload;
    SL.V18SaveTransfer.importPayload = function (payload, opts) {
      var preHome = loadHomeState();
      var preClass = loadClassPortfolioState();
      var ret = orig.apply(this, arguments);
      try {
        var mode = (opts && opts.mode) || "merge";
        if (mode === "merge") {
          var postHome = loadHomeState();
          var mStamps = mergeStampsDedup(preHome.stamps, postHome.stamps);
          postHome.stamps = mStamps.stamps;
          var msgMap = {};
          var mergedComments = preHome.parentComments.concat(postHome.parentComments).filter(function (c) {
            if (!c || !c.text || msgMap[c.text]) return false;
            msgMap[c.text] = true;
            return true;
          });
          postHome.parentComments = mergedComments.slice(0, 60);
          saveHomeState(postHome);

          var postClass = loadClassPortfolioState();
          var cpMap = {};
          var mergedCps = preClass.checkpoints.concat(postClass.checkpoints).filter(function (c) {
            if (!c || !c.id || cpMap[c.id]) return false;
            cpMap[c.id] = true;
            return true;
          });
          postClass.checkpoints = mergedCps.slice(0, 300);
          saveClassPortfolioState(postClass);
        }
      } catch (_) { void _; }
      return ret;
    };
    SL.V18SaveTransfer._p51aHooked = true;
    return true;
  }
  function clearTeacherMemoryLocal() {
    _mem.lastSyncCode = null;
    _mem.lastPickupReport = null;
  }
  function getTeacherMemoryState() {
    return { hasSyncCode: !!_mem.lastSyncCode, hasPickupReport: !!_mem.lastPickupReport };
  }
  function installTeacherCleanupHook() {
    if (!SL.V18Phase46SchoolPro || typeof SL.V18Phase46SchoolPro.clearTeacherMemory !== "function" || SL.V18Phase46SchoolPro._p51aCleanHooked) return false;
    var orig = SL.V18Phase46SchoolPro.clearTeacherMemory;
    SL.V18Phase46SchoolPro.clearTeacherMemory = function () {
      clearTeacherMemoryLocal();
      return orig.apply(this, arguments);
    };
    SL.V18Phase46SchoolPro._p51aCleanHooked = true;
    return true;
  }

  SL.V18Phase51HomeUxPortfolioPro = {
    _ver: 1, MODAL_ID: MODAL_ID, HOME_KEY: HOME_KEY, CLASS_KEY: CLASS_KEY,
    GRADE_PRESETS: GRADE_PRESETS, ASPECT_KEYS: ASPECT_KEYS, ASPECT_LABELS: ASPECT_LABELS,
    getGradeNavPreset: getGradeNavPreset, loadHomeState: loadHomeState, saveHomeState: saveHomeState,
    setHomePrefs: setHomePrefs, getDailyChallengePlan: getDailyChallengePlan,
    recordDailyChallengeCompletion: recordDailyChallengeCompletion, getStampCalendar: getStampCalendar,
    encodeHomeSyncCode51: encodeHomeSyncCode51, decodeHomeSyncCode51: decodeHomeSyncCode51,
    applyHomeSyncOrLegacyCode: applyHomeSyncOrLegacyCode, buildHomeReflectionA4Html: buildHomeReflectionA4Html,
    loadClassPortfolioState: loadClassPortfolioState, recordUnitCheckpoint: recordUnitCheckpoint,
    buildClassroomCrossUnitMatrix: buildClassroomCrossUnitMatrix, exportClassroomMatrixCsv: exportClassroomMatrixCsv,
    buildRemedialScaffold: buildRemedialScaffold, getSupportPickupList: getSupportPickupList,
    getTeacherDeskPickupReport: getTeacherDeskPickupReport, buildClassroomGuidanceA4Html: buildClassroomGuidanceA4Html,
    openModal: openModal, closeModal: closeModal,
    clearTeacherMemoryLocal: clearTeacherMemoryLocal, getTeacherMemoryState: getTeacherMemoryState,
    installSaveTransferHook: installSaveTransferHook, installTeacherCleanupHook: installTeacherCleanupHook
  };

  installSaveTransferHook();
  installTeacherCleanupHook();
})();
