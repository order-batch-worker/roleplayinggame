/* === Star Lineage DX Phase 48B: Lesson Preset SLCFG48, Safe Timer, Class 6-Aspect/SRS Diag & Unified Hub === */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var SL = W.SL || (W.SL = {});
  if (SL.V18Phase48ClassOpsPro && SL.V18Phase48ClassOpsPro._ver >= 1) return;

  var PRESET_KEY = "SL_v18_phase48_lesson_preset_v1";
  var MODAL_ID = "v18-p48-class-ops-modal";
  var CODE_PREFIX = "SLCFG48-";

  var LESSON_PRESETS = {
    warmup5: { id: "warmup5", label: "5分帯学習（ウォームアップ）", durationSec: 300, targetCount: 3 },
    drill10: { id: "drill10", label: "10分定着確認", durationSec: 600, targetCount: 5 },
    inquiry15: { id: "inquiry15", label: "15分探究演習", durationSec: 900, targetCount: 8 }
  };

  var ASPECT_PROMPTS = {
    compare: "2つの事例を並べて『似ている点・違う点』を1つずつ挙げてみよう。",
    cause: "『なぜそう言えるのか』を式や実験結果の根拠とセットで説明しよう。",
    model: "図・表・式のどれか1つで表し、仕組みの共通パターンを見つけよう。",
    change: "条件を1つだけ変えたとき、結果がどう推移するかを予想して確かめよう。",
    relation: "既習単元の考え方とつなげると、どんな新しい見通しが得られるか話し合おう。",
    value: "別の解き方や立場と比べ、それぞれのよさや活用場面を振り返ろう。"
  };

  var teacherMemory = { lastPresetCode: "", lastPresetPayload: null, lastClassDiag: null };
  var timerState = { running: false, durationSec: 300, remainingSec: 300, presetId: "warmup5", intervalId: null, pausedByHidden: false };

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

  function isTeacherUnlocked() {
    if (typeof SL._v18TeacherUnlocked === "boolean") return SL._v18TeacherUnlocked;
    try {
      if (SL.V18Phase47SchoolRepairPro && typeof SL.V18Phase47SchoolRepairPro.isTeacherUnlocked === "function" && SL.V18Phase47SchoolRepairPro.isTeacherUnlocked()) return true;
      if (SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.isTeacherUnlocked === "function" && SL.V18Phase46SchoolPro.isTeacherUnlocked()) return true;
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.isTeacherUnlocked === "function" && SL.V18Phase45Pro.isTeacherUnlocked()) return true;
    } catch (_) { void _; }
    return false;
  }

  function clearTeacherMemory() {
    teacherMemory.lastPresetCode = "";
    teacherMemory.lastPresetPayload = null;
    teacherMemory.lastClassDiag = null;
    return true;
  }

  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function utf8ToBytes(str) {
    var s = String(str || ""), bytes = [];
    for (var i = 0; i < s.length; i++) {
      var cp = s.charCodeAt(i);
      if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < s.length) {
        var lo = s.charCodeAt(++i);
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
      }
      if (cp < 0x80) bytes.push(cp);
      else if (cp < 0x800) bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      else if (cp < 0x10000) bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      else bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    }
    return bytes;
  }

  function bytesToUtf8(bytes) {
    var out = "", i = 0;
    while (i < bytes.length) {
      var b1 = bytes[i++];
      if (b1 < 0x80) { out += String.fromCharCode(b1); continue; }
      if ((b1 & 0xe0) === 0xc0) { out += String.fromCharCode(((b1 & 0x1f) << 6) | (bytes[i++] & 0x3f)); }
      else if ((b1 & 0xf0) === 0xe0) {
        var c2 = bytes[i++] & 0x3f, c3 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b1 & 0x0f) << 12) | (c2 << 6) | c3);
      } else {
        var d2 = bytes[i++] & 0x3f, d3 = bytes[i++] & 0x3f, d4 = bytes[i++] & 0x3f;
        var cp = (((b1 & 0x07) << 18) | (d2 << 12) | (d3 << 6) | d4) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function b64UrlEncode(str) {
    var bytes = utf8ToBytes(str), out = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var tri = (a << 16) | (b << 8) | c;
      out += B64_CHARS[(tri >> 18) & 63] + B64_CHARS[(tri >> 12) & 63];
      if (i + 1 < bytes.length) out += B64_CHARS[(tri >> 6) & 63];
      if (i + 2 < bytes.length) out += B64_CHARS[tri & 63];
    }
    return out;
  }

  function b64UrlDecode(str) {
    var s = String(str || "").replace(/=+$/, ""), bytes = [], buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
      var idx = B64_CHARS.indexOf(s.charAt(i));
      if (idx < 0) throw new Error("invalid_b64");
      buf = (buf << 6) | idx; bits += 6;
      if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xff); }
    }
    return bytesToUtf8(bytes);
  }

  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }

  function normalizePresetPayload(raw) {
    var o = raw && typeof raw === "object" ? raw : {};
    var base = LESSON_PRESETS[o.presetId] || LESSON_PRESETS.warmup5;
    var r = clamp(o.ttsRate != null ? o.ttsRate : 1.0, 0.6, 1.4);
    var trMode = r <= 0.85 ? 0.75 : (r >= 1.15 ? 1.25 : 1.0);
    return {
      v: 48, presetId: base.id,
      label: scrubPii(String(o.label || base.label)).slice(0, 60) || base.label,
      durationSec: clamp(o.durationSec != null ? o.durationSec : base.durationSec, 60, 2700),
      targetCount: clamp(o.targetCount != null ? o.targetCount : base.targetCount, 1, 20),
      focusAspect: ASPECT_PROMPTS[o.focusAspect] ? o.focusAspect : "cause",
      gradeBand: String(o.gradeBand || "all").slice(0, 16),
      furigana: !!o.furigana, reducedMotion: !!o.reducedMotion, ttsRate: trMode, ecoMode: !!o.ecoMode
    };
  }

  function encodeLessonPresetCode(opts) {
    if (!isTeacherUnlocked()) { clearTeacherMemory(); return { ok: false, error: "teacher_locked" }; }
    var payload = normalizePresetPayload(opts);
    var b64 = b64UrlEncode(JSON.stringify(payload));
    var code = CODE_PREFIX + b64 + "." + fnv1aHex(b64 + "|SLCFG48");
    teacherMemory.lastPresetCode = code;
    teacherMemory.lastPresetPayload = payload;
    return { ok: true, code: code, payload: payload };
  }

  function decodeLessonPresetCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf(CODE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = s.slice(CODE_PREFIX.length), dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "invalid_format" };
    var b64 = body.slice(0, dot), sig = body.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLCFG48") !== sig) return { ok: false, error: "checksum_mismatch" };
    try { return { ok: true, payload: normalizePresetPayload(JSON.parse(b64UrlDecode(b64))) }; }
    catch (_) { return { ok: false, error: "decode_failed" }; }
  }

  function loadActivePreset() {
    try {
      var raw = W.localStorage && W.localStorage.getItem(PRESET_KEY);
      if (raw) return normalizePresetPayload(JSON.parse(raw));
    } catch (_) { void _; }
    return normalizePresetPayload({});
  }

  function applySchoolOrLessonCode(code) {
    var s = String(code || "").trim();
    if (s.indexOf("SLCFG47-") === 0) {
      if (SL.V18Phase47SchoolRepairPro && typeof SL.V18Phase47SchoolRepairPro.applySchoolConfigCode === "function") {
        var r47 = SL.V18Phase47SchoolRepairPro.applySchoolConfigCode(s);
        return { ok: !!(r47 && r47.ok), compat: "SLCFG47", payload: r47 && r47.payload, error: r47 && r47.error };
      }
      return { ok: false, error: "phase47_missing" };
    }
    var dec = decodeLessonPresetCode(s);
    if (!dec.ok) return dec;
    var p = dec.payload;
    try { if (W.localStorage) W.localStorage.setItem(PRESET_KEY, JSON.stringify(p)); } catch (_) { void _; }
    try {
      if (SL.V18Phase45Pro && typeof SL.V18Phase45Pro.setUdPrefs === "function") {
        SL.V18Phase45Pro.setUdPrefs({ furigana: p.furigana, reducedMotion: p.reducedMotion, ttsRate: p.ttsRate, ecoSync: p.ecoMode });
      }
    } catch (_) { void _; }
    timerState.presetId = p.presetId; timerState.durationSec = p.durationSec; timerState.remainingSec = p.durationSec;
    return { ok: true, compat: "SLCFG48", payload: p };
  }

  function getTimerState() {
    return {
      running: timerState.running, durationSec: timerState.durationSec,
      remainingSec: timerState.remainingSec, presetId: timerState.presetId, pausedByHidden: timerState.pausedByHidden
    };
  }

  function pauseLessonTimer(byHidden) {
    if (timerState.intervalId != null) { try { clearInterval(timerState.intervalId); } catch (_) { void _; } timerState.intervalId = null; }
    timerState.running = false;
    if (byHidden) timerState.pausedByHidden = true;
    try { if (SL.V18Phase48LessonReflectPro) SL.V18Phase48LessonReflectPro.stopTtsSafely(); } catch (_) { void _; }
    return getTimerState();
  }

  function startLessonTimer(durationSec) {
    pauseLessonTimer(false);
    var sec = clamp(durationSec != null ? durationSec : timerState.durationSec, 10, 2700);
    timerState.durationSec = sec; timerState.remainingSec = sec; timerState.running = true; timerState.pausedByHidden = false;
    if (typeof setInterval === "function") {
      timerState.intervalId = setInterval(function () {
        if (!timerState.running) return;
        timerState.remainingSec = Math.max(0, timerState.remainingSec - 1);
        if (timerState.remainingSec <= 0) pauseLessonTimer(false);
      }, 1000);
      if (timerState.intervalId && typeof timerState.intervalId.unref === "function") timerState.intervalId.unref();
    }
    return getTimerState();
  }

  function csvCell(v) {
    var s = scrubPii(String(v == null ? "" : v)).replace(/\r?\n/g, " ");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function diagnoseClassLessons(records) {
    if (!isTeacherUnlocked()) { clearTeacherMemory(); return { ok: false, error: "teacher_locked" }; }
    var list = Array.isArray(records) ? records : [];
    var aspectTotals = { compare: 0, cause: 0, model: 0, change: 0, relation: 0, value: 0 };
    var unitMap = {}, parsedCount = 0;
    for (var i = 0; i < list.length; i++) {
      var raw = list[i], obj = null;
      if (typeof raw === "string") {
        var t = raw.trim();
        if (t.indexOf("SLC46-") === 0 && SL.V18Phase46SchoolPro && typeof SL.V18Phase46SchoolPro.decodeCollabCode === "function") {
          var d46 = SL.V18Phase46SchoolPro.decodeCollabCode(t);
          if (d46 && d46.ok && d46.card) {
            obj = { unitName: d46.card.unit || "協働単元", aspects: [d46.card.aspect || "relation"], score: 65, learned: d46.card.insight || "" };
          }
        } else { try { obj = JSON.parse(t); } catch (_) { obj = null; } }
      } else if (raw && typeof raw === "object") { obj = raw; }
      if (!obj) continue;
      parsedCount++;
      var entries = Array.isArray(obj.entries) ? obj.entries : [obj];
      for (var j = 0; j < entries.length; j++) {
        var e = entries[j] || {};
        var as = Array.isArray(e.aspects) ? e.aspects : (e.aspect ? [e.aspect] : ["cause"]);
        for (var k = 0; k < as.length; k++) { if (aspectTotals[as[k]] != null) aspectTotals[as[k]]++; }
        var uName = scrubPii(String(e.unitName || e.unit || "未分類単元")).slice(0, 60);
        if (!unitMap[uName]) unitMap[uName] = { unitName: uName, count: 0, scoreSum: 0, lowConfCount: 0, sampleNote: "" };
        unitMap[uName].count++;
        var sc = e.score != null ? clamp(e.score, 0, 100) : (clamp(e.confidence != null ? e.confidence : 3, 1, 5) * 20);
        unitMap[uName].scoreSum += sc;
        if (sc < 70) unitMap[uName].lowConfCount++;
        if (!unitMap[uName].sampleNote && e.learned) unitMap[uName].sampleNote = scrubPii(String(e.learned)).slice(0, 80);
      }
    }
    var weakUnits = Object.keys(unitMap).map(function (k) {
      var u = unitMap[k];
      return { unitName: u.unitName, count: u.count, avgScore: Math.round(u.scoreSum / Math.max(1, u.count)), lowConfCount: u.lowConfCount, sampleNote: u.sampleNote };
    }).sort(function (a, b) { return a.avgScore - b.avgScore; }).slice(0, 5);
    var weakestAspect = "cause", minA = Infinity, aKeys = Object.keys(aspectTotals);
    for (var m = 0; m < aKeys.length; m++) {
      if (aspectTotals[aKeys[m]] < minA) { minA = aspectTotals[aKeys[m]]; weakestAspect = aKeys[m]; }
    }
    var diag = { ok: true, parsedCount: parsedCount, aspectTotals: aspectTotals, weakestAspect: weakestAspect, nextLessonPrompt: ASPECT_PROMPTS[weakestAspect], weakUnits: weakUnits };
    teacherMemory.lastClassDiag = diag;
    return diag;
  }

  function exportClassDiagCsv() {
    if (!isTeacherUnlocked() || !teacherMemory.lastClassDiag) { if (!isTeacherUnlocked()) clearTeacherMemory(); return ""; }
    var d = teacherMemory.lastClassDiag;
    var lines = [["単元名", "件数", "平均到達度", "要支援件数", "匿名代表メモ", "次時導入発問"].map(csvCell).join(",")];
    var units = d.weakUnits.length ? d.weakUnits : [{ unitName: "集計なし", count: 0, avgScore: 0, lowConfCount: 0, sampleNote: "" }];
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      lines.push([u.unitName, u.count, u.avgScore, u.lowConfCount, u.sampleNote, d.nextLessonPrompt].map(csvCell).join(","));
    }
    return "\uFEFF" + lines.join("\r\n");
  }

  function closeOtherModals() {
    try { if (SL.V18Phase48LessonReflectPro && SL.V18Phase48LessonReflectPro.closeLessonReflectModal) SL.V18Phase48LessonReflectPro.closeLessonReflectModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SrsCertPro && SL.V18Phase47SrsCertPro.closeSrsCertModal) SL.V18Phase47SrsCertPro.closeSrsCertModal(); } catch (_) { void _; }
    try { if (SL.V18Phase47SchoolRepairPro && SL.V18Phase47SchoolRepairPro.closeHubModal) SL.V18Phase47SchoolRepairPro.closeHubModal(); } catch (_) { void _; }
    try { if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro.closeAllPhase46Modals) SL.V18Phase46RpgUxPro.closeAllPhase46Modals(); } catch (_) { void _; }
  }

  function closeClassOpsModal() {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return true; }
    return false;
  }

  function openClassOpsModal(tab) {
    if (typeof document === "undefined" || !document.body) return false;
    closeOtherModals();
    closeClassOpsModal();
    var preset = loadActivePreset(), unlocked = isTeacherUnlocked();
    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "Phase 48 授業帯学習＆学級診断ハブ");
    wrap.style.cssText = "position:fixed;inset:0;z-index:99991;background:rgba(15,23,42,.68);display:flex;align-items:center;justify-content:center;padding:12px;";
    var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
    var card = document.createElement("div"); card.style.cssText = "background:#fff;color:#0f172a;border-radius:14px;max-width:640px;width:100%;max-height:88vh;overflow:auto;padding:16px;";
    var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    var hb = document.createElement("b"); hb.textContent = "⏱️ 授業帯学習＆振り返り運用ハブ (Alt+8 / " + String(tab || "preset") + ")";
    var cb = document.createElement("button"); cb.type = "button"; cb.id = "v18-p48b-close"; cb.textContent = "✕ 閉じる";
    hd.appendChild(hb); hd.appendChild(cb); card.appendChild(hd);
    var p = document.createElement("p"); p.style.cssText = "font-size:13px;margin:8px 0;";
    p.appendChild(mkTxt("現在プリセット: "));
    var pb = document.createElement("b"); pb.textContent = String(preset.label || ""); p.appendChild(pb);
    p.appendChild(mkTxt("（" + Math.round(preset.durationSec / 60) + "分） ／ 教員認証: " + (unlocked ? "解除中" : "ロック中")));
    card.appendChild(p);
    var rb = document.createElement("button"); rb.type = "button"; rb.id = "v18-p48b-open-reflect"; rb.textContent = "🌟 3分振り返り＆重点ルートを開く";
    card.appendChild(rb); wrap.appendChild(card);
    document.body.appendChild(wrap);
    var closeBtn = document.getElementById("v18-p48b-close");
    if (closeBtn && typeof closeBtn.addEventListener === "function") closeBtn.addEventListener("click", closeClassOpsModal);
    var refBtn = document.getElementById("v18-p48b-open-reflect");
    if (refBtn && typeof refBtn.addEventListener === "function") {
      refBtn.addEventListener("click", function () { if (SL.V18Phase48LessonReflectPro) SL.V18Phase48LessonReflectPro.openLessonReflectModal("reflect"); });
    }
    return true;
  }

  function findLauncherContainer() {
    if (typeof document === "undefined" || !document.body) return null;
    var refTile = document.getElementById("v18-p46-go-rpg");
    if (refTile && refTile.parentNode) return refTile.parentNode;
    var kids = document.body.children || [];
    for (var i = kids.length - 1; i >= 0; i--) {
      var el = kids[i];
      if (!el) continue;
      var idStr = String(el.id || "");
      var hasRpg = !!(typeof el.querySelector === "function" && el.querySelector("#v18-p46-go-rpg"));
      if (idStr.indexOf("p46") >= 0 && (idStr.indexOf("launch") >= 0 || idStr.indexOf("ln") >= 0 || hasRpg)) return el;
      var sub = el.children || [];
      for (var j = 0; j < sub.length; j++) {
        if (sub[j] && typeof sub[j].querySelector === "function" && sub[j].querySelector("#v18-p46-go-rpg")) return sub[j];
      }
    }
    return null;
  }

  function injectLauncherTile() {
    if (typeof document === "undefined") return false;
    if (document.getElementById("v18-p48-go-hub")) return true;
    var box = findLauncherContainer();
    if (!box || typeof box.appendChild !== "function") return false;
    var btn = document.createElement("button");
    btn.id = "v18-p48-go-hub";
    btn.className = "v18-p46-tile";
    btn.setAttribute("type", "button");
    var tb = document.createElement("b"); tb.textContent = "⏱️ 授業振り返り";
    btn.appendChild(tb);
    btn.appendChild(typeof document.createTextNode === "function" ? document.createTextNode("重点SRS＆帯学習 (Alt+8)") : (function () { var sp = document.createElement("span"); sp.textContent = "重点SRS＆帯学習 (Alt+8)"; return sp; })());
    if (typeof btn.addEventListener === "function") btn.addEventListener("click", function () { openClassOpsModal("preset"); });
    box.appendChild(btn);
    return true;
  }

  function installLauncherAndModalHooks() {
    if (SL.V18Phase46RpgUxPro && typeof SL.V18Phase46RpgUxPro.openLauncherModal === "function" && !SL.V18Phase46RpgUxPro._p48Hooked) {
      var origL = SL.V18Phase46RpgUxPro.openLauncherModal;
      SL.V18Phase46RpgUxPro.openLauncherModal = function () { var r = origL.apply(this, arguments); injectLauncherTile(); return r; };
      SL.V18Phase46RpgUxPro._p48Hooked = true;
    }
    if (SL.V18Phase47SchoolRepairPro && typeof SL.V18Phase47SchoolRepairPro.openHubModal === "function" && !SL.V18Phase47SchoolRepairPro._p48Hooked) {
      var orig47b = SL.V18Phase47SchoolRepairPro.openHubModal;
      SL.V18Phase47SchoolRepairPro.openHubModal = function () {
        closeClassOpsModal();
        if (SL.V18Phase48LessonReflectPro) SL.V18Phase48LessonReflectPro.closeLessonReflectModal();
        return orig47b.apply(this, arguments);
      };
      SL.V18Phase47SchoolRepairPro._p48Hooked = true;
    }
  }

  function installTeacherCleanupChain() {
    var targets = [SL.V18Phase46SchoolPro, SL.V18Phase47SchoolRepairPro, SL.V18Phase45Pro];
    for (var i = 0; i < targets.length; i++) {
      var mod = targets[i];
      if (mod && typeof mod.clearTeacherMemory === "function" && !mod._p48CleanupWrapped) {
        (function (m) {
          var orig = m.clearTeacherMemory;
          m.clearTeacherMemory = function () { clearTeacherMemory(); return orig.apply(this, arguments); };
          m._p48CleanupWrapped = true;
        })(mod);
      }
    }
  }

  function installPerfDiagnosticsExtension() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function") return false;
    if (SL.V18PerfDiagnostics._p48Extended) return true;
    var orig = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () {
      var base = orig.apply(this, arguments) || {};
      var refCount = 0;
      try { if (SL.V18Phase48LessonReflectPro) refCount = SL.V18Phase48LessonReflectPro.loadReflectState().entries.length; } catch (_) { void _; }
      return Object.assign({}, base, {
        phase48: {
          ok: true, reflectionCount: refCount, timerRunning: timerState.running,
          presetId: loadActivePreset().presetId,
          teacherMemoryClean: isTeacherUnlocked() ? true : (!teacherMemory.lastPresetCode && !teacherMemory.lastClassDiag)
        }
      });
    };
    SL.V18PerfDiagnostics._p48Extended = true;
    return true;
  }

  function handleKeyDown(ev) {
    if (!ev) return;
    if (ev.altKey && (ev.key === "8" || ev.code === "Digit8")) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      openClassOpsModal("preset");
      return;
    }
    if (ev.key === "Escape") {
      var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      closeClassOpsModal();
    }
  }

  function init() {
    installLauncherAndModalHooks();
    installTeacherCleanupChain();
    installPerfDiagnosticsExtension();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("keydown", handleKeyDown, true);
      document.addEventListener("visibilitychange", function () { if (document.hidden && timerState.running) pauseLessonTimer(true); });
    }
  }

  SL.V18Phase48ClassOpsPro = {
    _ver: 1, PRESET_KEY: PRESET_KEY, MODAL_ID: MODAL_ID, CODE_PREFIX: CODE_PREFIX, LESSON_PRESETS: LESSON_PRESETS,
    isTeacherUnlocked: isTeacherUnlocked, clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasPreset: !!teacherMemory.lastPresetCode, hasClassDiag: !!teacherMemory.lastClassDiag }; },
    encodeLessonPresetCode: encodeLessonPresetCode, decodeLessonPresetCode: decodeLessonPresetCode,
    applySchoolOrLessonCode: applySchoolOrLessonCode, loadActivePreset: loadActivePreset,
    startLessonTimer: startLessonTimer, pauseLessonTimer: pauseLessonTimer, getTimerState: getTimerState,
    diagnoseClassLessons: diagnoseClassLessons, exportClassDiagCsv: exportClassDiagCsv,
    openClassOpsModal: openClassOpsModal, closeClassOpsModal: closeClassOpsModal, injectLauncherTile: injectLauncherTile
  };

  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
