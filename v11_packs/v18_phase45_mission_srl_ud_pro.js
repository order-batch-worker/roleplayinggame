/*!
 * 星渡りの系譜 DX - Phase 45
 * 1) 教員向け：クラス集約つまずき単元 -> 補充ミッション3WAY配布（共有コード/JSON/A4カード）＆指導支援・所見下書き補助
 * 2) 児童生徒向け：自己調整学習（SRL: 計画→実行モニター→振り返り）ループ＆見方・考え方6観点バッジ＆A4シート
 * 3) 学校端末向け：ユニバーサルデザイン（文字拡大/UD配色/動き軽減/フォーカス/TTS速度＆安全停止）＆実行時自己監査
 * 非破壊・最小フック・オフライン完全動作・XSS/認証ガード徹底
 */
(function () {
  "use strict";

  var W = typeof window !== "undefined" ? window : globalThis;
  var SL = (W.SL = W.SL || {});
  if (SL.V18Phase45Pro && SL.V18Phase45Pro._ver >= 1) return;

  var SRL_KEY = "sl_v18_phase45_srl_state_v1";
  var UD_KEY = "sl_v18_phase45_ud_prefs_v1";
  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var STYLE_ID = "v18-p45-style";
  var SRL_PANEL_ID = "v18-p45-srl-panel";
  var TEACHER_PANEL_ID = "v18-p45-teacher-mission-panel";
  var UD_MODAL_ID = "v18-p45-ud-modal";
  var UD_FAB_ID = "v18-p45-ud-fab";
  var PRINT_OV_ID = "v18-p45-print-overlay";

  var MIKATA_ASPECTS = [
    { id: "compare",   label: "くらべる",     furi: "くらべる（ちがいや にたところを 見つける）", desc: "ちがいや共通点を見つけて整理する" },
    { id: "relate",    label: "つなげる",     furi: "つなげる（まえの 学びや せいかつと むすびつける）", desc: "既習事項や身の回りの事象と関係づける" },
    { id: "reason",    label: "わけを示す",   furi: "わけをしめす（こんきょを もとに せつめいする）", desc: "データや事実を根拠に筋道立てて説明する" },
    { id: "condition", label: "条件をみる",   furi: "じょうけんをみる（かえることと そろえることを わける）", desc: "条件を整理・制御して変化を確かめる" },
    { id: "multi",     label: "多角的にみる", furi: "たかくてきにみる（べつの たちばや ほうほうで 考える）", desc: "複数の視点・別解・立場から見直す" },
    { id: "structure", label: "きまりにまとめる", furi: "きまりにまとめる（しくみや ほうそくを 見いだす）", desc: "具体例から規則性や構造を統合する" }
  ];

  var DEFAULT_UD_PREFS = {
    fontScale: "normal",
    contrast: "normal",
    reducedMotion: false,
    focusRing: true,
    ttsRate: 1.0,
    furigana: false,
    syncEco: true,
    updatedAt: 0
  };

  var DEFAULT_SRL_STATE = {
    version: 1,
    goals: [],
    reflections: [],
    missions: [],
    updatedAt: 0
  };

  var teacherMemory = {
    lastMissionPack: null,
    lastMissionCode: "",
    lastGuidanceDrafts: null
  };

  var udRuntime = {
    ttsSpeakCount: 0,
    ttsStopCount: 0,
    lastAuditedAt: 0,
    activeMissionId: ""
  };

  function nowMs() { return Date.now ? Date.now() : new Date().getTime(); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeParseJson(raw, fallback) {
    if (!raw || typeof raw !== "string") return fallback;
    try { var v = JSON.parse(raw); return v == null ? fallback : v; } catch (_) { return fallback; }
  }
  function safeStorageGet(key) {
    try { return typeof localStorage === "undefined" ? null : localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeStorageSet(key, val) {
    try { if (typeof localStorage === "undefined") return false; localStorage.setItem(key, val); return true; } catch (_) { return false; }
  }
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function formatDateYmd(ts) {
    var d = new Date(ts || nowMs());
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function makeId(prefix) {
    return (prefix || "p45") + "_" + nowMs().toString(36) + "_" + Math.floor(Math.random() * 1e6).toString(36);
  }
  function isTeacherUnlocked() {
    try {
      if (SL.V18Phase44Pro && typeof SL.V18Phase44Pro.isTeacherUnlocked === "function") return !!SL.V18Phase44Pro.isTeacherUnlocked();
      if (SL._v18TeacherUnlocked === true) return true;
      if (SL.V18StudyPortfolioTeacherPro && typeof SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked === "function") return !!SL.V18StudyPortfolioTeacherPro.isTeacherUnlocked();
    } catch (e) { void e; }
    return false;
  }

  var B64_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function utf8ToBytes(str) {
    var s = String(str || "");
    if (typeof TextEncoder !== "undefined") return Array.prototype.slice.call(new TextEncoder().encode(s));
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var c2 = s.charCodeAt(++i);
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }
  function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== "undefined" && typeof Uint8Array !== "undefined") {
      try { return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes)); } catch (_) { return null; }
    }
    var out = "", i = 0;
    while (i < bytes.length) {
      var b1 = bytes[i++];
      if (b1 < 0x80) out += String.fromCharCode(b1);
      else if ((b1 & 0xe0) === 0xc0) {
        if (i >= bytes.length) return null;
        out += String.fromCharCode(((b1 & 0x1f) << 6) | (bytes[i++] & 0x3f));
      } else if ((b1 & 0xf0) === 0xe0) {
        if (i + 1 >= bytes.length) return null;
        var b2e = bytes[i++], b3e = bytes[i++];
        out += String.fromCharCode(((b1 & 0x0f) << 12) | ((b2e & 0x3f) << 6) | (b3e & 0x3f));
      } else if ((b1 & 0xf8) === 0xf0) {
        if (i + 2 >= bytes.length) return null;
        var b2f = bytes[i++], b3f = bytes[i++], b4f = bytes[i++];
        var cp = (((b1 & 0x07) << 18) | ((b2f & 0x3f) << 12) | ((b3f & 0x3f) << 6) | (b4f & 0x3f)) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      } else return null;
    }
    return out;
  }
  function bytesToBase64Url(bytes) {
    var res = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var trip = (a << 16) | (b << 8) | c;
      res += B64_ALPHA[(trip >> 18) & 63] + B64_ALPHA[(trip >> 12) & 63];
      if (i + 1 < bytes.length) res += B64_ALPHA[(trip >> 6) & 63];
      if (i + 2 < bytes.length) res += B64_ALPHA[trip & 63];
    }
    return res;
  }
  function base64UrlToBytes(str) {
    var clean = String(str || "").replace(/\s+/g, "").replace(/=+$/, "");
    if (!clean || /[^A-Za-z0-9\-_]/.test(clean)) return null;
    var out = [];
    for (var i = 0; i < clean.length; i += 4) {
      var c0 = B64_ALPHA.indexOf(clean[i]);
      var c1 = i + 1 < clean.length ? B64_ALPHA.indexOf(clean[i + 1]) : -1;
      var c2 = i + 2 < clean.length ? B64_ALPHA.indexOf(clean[i + 2]) : -1;
      var c3 = i + 3 < clean.length ? B64_ALPHA.indexOf(clean[i + 3]) : -1;
      if (c0 < 0 || c1 < 0) return null;
      out.push((c0 << 2) | (c1 >> 4));
      if (c2 >= 0) {
        out.push(((c1 & 15) << 4) | (c2 >> 2));
        if (c3 >= 0) out.push(((c2 & 3) << 6) | c3);
      }
    }
    return out;
  }
  function fnv1aHex(str) {
    var bytes = utf8ToBytes(str), h = 0x811c9dc5;
    for (var i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul ? Math.imul(h, 0x01000193) : ((h * 0x01000193) >>> 0);
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }

  function readStudyPortfolio() {
    var arr = safeParseJson(safeStorageGet(PORTFOLIO_KEY), []);
    return Array.isArray(arr) ? arr : [];
  }
  function extractRecordScore(r) {
    if (!r || typeof r !== "object") return 0;
    var n = Number(r.totalScore != null ? r.totalScore : (r.score != null ? r.score : (r.accuracy != null ? r.accuracy : 0)));
    return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
  }
  function extractRecordLevel(r) {
    if (!r || typeof r !== "object") return "L1";
    var lv = String(r.level || r.reachLevel || "").toUpperCase();
    if (/^L[1-4]$/.test(lv)) return lv;
    var sc = extractRecordScore(r);
    return sc >= 85 ? "L4" : (sc >= 70 ? "L3" : (sc >= 50 ? "L2" : "L1"));
  }

  /* === 柱①：教員向け 補充ミッション生成・3WAY配布・指導支援＆所見下書き補助 === */
  function normalizeMissionItem(raw, fallbackIdx) {
    var src = raw && typeof raw === "object" ? raw : {};
    var subject = String(src.subject || src.s || "全教科").trim().slice(0, 24) || "全教科";
    var unit = String(src.unit || src.u || "基本復習").trim().slice(0, 60) || "基本復習";
    var targetScore = Number(src.targetScore != null ? src.targetScore : (src.g != null ? src.g : 75));
    if (!isFinite(targetScore)) targetScore = 75;
    targetScore = Math.max(40, Math.min(100, Math.round(targetScore)));
    var id = String(src.id || ("m45_" + fnv1aHex(subject + "|" + unit + "|" + targetScore + "|" + (fallbackIdx || 0)))).slice(0, 48);
    var title = String(src.title || src.t || (subject + "「" + unit + "」ステップアップ")).trim().slice(0, 72);
    var note = String(src.note || src.m || "まちがえた理由をたしかめて、見方・考え方をつかって挑戦しよう。").trim().slice(0, 160);
    var aspects = Array.isArray(src.aspects || src.a) ? (src.aspects || src.a).filter(function (a) {
      return MIKATA_ASPECTS.some(function (m) { return m.id === a; });
    }).slice(0, 3) : [];
    return {
      id: id, title: title, subject: subject, unit: unit, targetScore: targetScore,
      note: note, aspects: aspects.length ? aspects : ["reason"], createdAt: Number(src.createdAt || src.at) || nowMs()
    };
  }

  function buildMissionPackFromWeakUnits(weakUnits, opts) {
    var options = opts && typeof opts === "object" ? opts : {};
    var list = Array.isArray(weakUnits) ? weakUnits : [];
    var limit = Math.max(1, Math.min(5, Number(options.limit) || 3));
    var targetScore = Math.max(40, Math.min(100, Number(options.targetScore) || 75));
    var teacherNote = String(options.teacherNote || "").trim().slice(0, 160);
    var packTitle = String(options.packTitle || "つまずき克服 補充ミッション").trim().slice(0, 60);
    var items = [];
    for (var i = 0; i < list.length && items.length < limit; i++) {
      var w = list[i] || {};
      var sub = String(w.subject || options.defaultSubject || "全教科").trim();
      var unit = String(w.unit || w.name || "").trim();
      if (!unit) continue;
      var autoNote = teacherNote || (
        (typeof w.avgScore === "number" ? "クラス平均 " + Math.round(w.avgScore) + "点。まずは" : "まずは") +
        "根拠を言葉にしながら " + targetScore + "点以上をめざそう！"
      );
      items.push(normalizeMissionItem({
        subject: sub, unit: unit, title: sub + "「" + unit + "」ほじゅう挑戦",
        targetScore: targetScore, note: autoNote, aspects: ["compare", "reason"]
      }, i));
    }
    if (!items.length && options.manualUnit) {
      items.push(normalizeMissionItem({
        subject: options.defaultSubject || "算数・数学", unit: options.manualUnit,
        title: (options.defaultSubject || "学習") + "「" + options.manualUnit + "」補充チャレンジ",
        targetScore: targetScore, note: teacherNote || "ポイントを確認して、自分の言葉で説明してみよう。",
        aspects: ["reason", "structure"]
      }, 0));
    }
    return { schema: "sl_mission_pack_v1", version: 1, packId: makeId("mp45"), packTitle: packTitle, createdAt: nowMs(), missions: items };
  }

  function encodeMissionCode(pack) {
    if (!pack || !Array.isArray(pack.missions) || !pack.missions.length) {
      return { ok: false, error: "配布するミッションが1件もありません。" };
    }
    var compact = {
      v: 1, p: String(pack.packTitle || "補充ミッション").slice(0, 50), at: Number(pack.createdAt) || nowMs(),
      ms: pack.missions.slice(0, 5).map(function (m) {
        return {
          id: String(m.id || "").slice(0, 32), s: String(m.subject || "").slice(0, 20),
          u: String(m.unit || "").slice(0, 50), t: String(m.title || "").slice(0, 60),
          g: Math.max(40, Math.min(100, Math.round(Number(m.targetScore) || 75))),
          m: String(m.note || "").slice(0, 120), a: Array.isArray(m.aspects) ? m.aspects.slice(0, 3) : ["reason"]
        };
      })
    };
    var payload = bytesToBase64Url(utf8ToBytes(JSON.stringify(compact)));
    var sum = fnv1aHex(payload);
    return { ok: true, code: "SLM45-" + sum + "-" + payload, checksum: sum, count: compact.ms.length };
  }

  function decodeMissionCode(rawInput) {
    var text = String(rawInput || "").trim();
    if (!text) return { ok: false, error: "ミッションコードまたはJSONを入力してください。" };
    if (text.charAt(0) === "{") {
      var parsedJson = safeParseJson(text, null);
      if (!parsedJson || !Array.isArray(parsedJson.missions) || !parsedJson.missions.length) {
        return { ok: false, error: "JSON形式の補充ミッションを読み取れませんでした。" };
      }
      return {
        ok: true, source: "json",
        pack: {
          schema: "sl_mission_pack_v1", version: 1, packId: String(parsedJson.packId || makeId("mp45")),
          packTitle: String(parsedJson.packTitle || "先生からの補充ミッション").slice(0, 60),
          createdAt: Number(parsedJson.createdAt) || nowMs(),
          missions: parsedJson.missions.slice(0, 10).map(function (m, idx) { return normalizeMissionItem(m, idx); })
        }
      };
    }
    var compactStr = text.replace(/\s+/g, "");
    var m = compactStr.match(/^SLM45-([0-9a-fA-F]{8})-([A-Za-z0-9\-_]+)$/);
    if (!m) return { ok: false, error: "コード形式が正しくありません（SLM45-... で始まるコードを確認してください）。" };
    if (m[1].toLowerCase() !== fnv1aHex(m[2])) {
      return { ok: false, error: "コードのチェックサムが一致しません。コピー漏れや文字の誤りを確認してください。" };
    }
    var bytes = base64UrlToBytes(m[2]);
    if (!bytes) return { ok: false, error: "コードの復元に失敗しました。" };
    var jsonText = bytesToUtf8(bytes);
    if (!jsonText) return { ok: false, error: "コードの文字復元（UTF-8）に失敗しました。" };
    var obj = safeParseJson(jsonText, null);
    if (!obj || !Array.isArray(obj.ms) || !obj.ms.length) return { ok: false, error: "コード内に有効なミッションが含まれていません。" };
    return {
      ok: true, source: "code",
      pack: {
        schema: "sl_mission_pack_v1", version: 1, packId: makeId("mp45"),
        packTitle: String(obj.p || "先生からの補充ミッション").slice(0, 60),
        createdAt: Number(obj.at) || nowMs(),
        missions: obj.ms.slice(0, 5).map(function (item, idx) { return normalizeMissionItem(item, idx); })
      }
    };
  }

  function buildMissionCardPrintHtml(pack, codeStr, opts) {
    var furi = !!(opts && opts.furigana);
    var items = (pack && Array.isArray(pack.missions)) ? pack.missions : [];
    var cardsHtml = items.map(function (m, idx) {
      return '<div class="mc-card"><div class="mc-head"><span class="mc-badge">ミッション ' + (idx + 1) + '</span>' +
        '<span class="mc-sub">' + esc(m.subject) + '</span><span class="mc-goal">' + (furi ? "もくひょう" : "目標") + ': ' + esc(m.targetScore) + '点以上</span></div>' +
        '<h3 class="mc-title">' + esc(m.title) + '</h3><div class="mc-unit">' + (furi ? "たんげん" : "単元") + ': <strong>' + esc(m.unit) + '</strong></div>' +
        '<p class="mc-note">' + esc(m.note) + '</p><div class="mc-memo">' + (furi ? "じぶんの めあて・ふりかえりメモ：" : "自分のめあて・振り返りメモ：") + '<div class="mc-lines"></div></div></div>';
    }).join("");
    return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>' + esc((pack && pack.packTitle) || "補充ミッションカード") + '</title>' +
      '<style>@page{size:A4 portrait;margin:12mm;}body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif;color:#111827;margin:0;padding:12px;line-height:1.55;}' +
      '.hdr{border-bottom:2px solid #0f766e;padding-bottom:8px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;}.hdr h1{font-size:18px;margin:0;color:#0f766e;}' +
      '.code-box{background:#f0fdfa;border:1.5px dashed #0f766e;border-radius:8px;padding:10px;margin-bottom:14px;}.code-val{font-family:monospace;font-size:12px;word-break:break-all;background:#fff;padding:6px 8px;border:1px solid #cbd5e1;border-radius:4px;margin-top:4px;}' +
      '.mc-card{border:1.5px solid #94a3b8;border-radius:8px;padding:10px 12px;margin-bottom:12px;page-break-inside:avoid;}.mc-head{display:flex;gap:8px;align-items:center;font-size:12px;margin-bottom:4px;flex-wrap:wrap;}' +
      '.mc-badge{background:#0f766e;color:#fff;padding:2px 8px;border-radius:999px;font-weight:700;}.mc-sub{background:#e2e8f0;padding:2px 8px;border-radius:999px;font-weight:700;}.mc-goal{margin-left:auto;color:#b45309;font-weight:700;}' +
      '.mc-title{margin:4px 0;font-size:15px;}.mc-unit{font-size:13px;margin-bottom:4px;}.mc-note{font-size:12.5px;margin:4px 0 8px;color:#334155;}.mc-memo{font-size:11.5px;color:#475569;border-top:1px dashed #cbd5e1;padding-top:6px;}.mc-lines{height:34px;border-bottom:1px solid #cbd5e1;}</style></head><body>' +
      '<div class="hdr"><div><h1>' + esc((pack && pack.packTitle) || "ほじゅう学習ミッションカード") + '</h1><div style="font-size:12px;color:#475569;">星渡りの系譜 DX ／ 配布日: ' + esc(formatDateYmd(pack && pack.createdAt)) + '</div></div><div style="font-size:12px;">なまえ：____________________</div></div>' +
      '<div class="code-box"><div style="font-size:12px;font-weight:700;color:#0f766e;">' + (furi ? "たんまつで「わたしの探究の歩み」→「先生ミッション」へ 入力するコード" : "端末の「わたしの探究の歩み」→「補充ミッション」へ入力する共有コード") + '</div><div class="code-val">' + esc(codeStr || "") + '</div></div>' +
      cardsHtml + '<' + '/body><' + '/html>';
  }

  function buildTeacherGuidanceDrafts(analysis, opts) {
    var anonymize = !(opts && opts.anonymize === false);
    var an = analysis && typeof analysis === "object" ? analysis : {};
    var weakUnits = Array.isArray(an.weakUnits) ? an.weakUnits : [];
    var students = Array.isArray(an.students) ? an.students : [];
    var unitGuides = weakUnits.slice(0, 5).map(function (w) {
      var avg = Math.round(Number(w.avgScore) || 0);
      var focusPrompt = avg < 55
        ? "既習の基本用語・図表と結びつけ、具体例を1つ比べて確認する導入5分を設定。"
        : "誤答の理由をペアで説明させ、「なぜそう考えたか」の根拠を言語化させる活動を位置づける。";
      return {
        subject: String(w.subject || "全教科"), unit: String(w.unit || "不明単元"),
        avgScore: avg, count: Number(w.count) || 0, lessonPoint: focusPrompt,
        questionExample: "「『" + String(w.unit || "この単元") + "』で、見方・考え方を働かせるとどんな決まりや根拠が見えてくるか？」"
      };
    });
    var studentDrafts = students.map(function (st, idx) {
      var anonLabel = "児童生徒-" + pad2(idx + 1);
      var displayName = anonymize ? anonLabel : String(st.displayName || st.name || anonLabel);
      var avg = Math.round(Number(st.avgScore != null ? st.avgScore : st.latestScore) || 0);
      var delta = Math.round(Number(st.delta) || 0);
      var level = String(st.latestLevel || st.level || (avg >= 85 ? "L4" : (avg >= 70 ? "L3" : (avg >= 50 ? "L2" : "L1"))));
      var weakUnit = st.weakUnit || (weakUnits[0] ? weakUnits[0].unit : "");
      var praise = delta >= 10
        ? "学習を重ねる中で大きく力を伸ばしており（+" + delta + "点）、粘り強く取り組む姿勢が光っています。"
        : (avg >= 80
          ? "教科の見方・考え方を働かせ、根拠をもとに主体的に課題解決へ取り組めています（" + level + "）。"
          : "課題に向き合いながら着実に学習履歴を積み重ねており、基本事項の定着が進んでいます。");
      var nextSupport = weakUnit
        ? "今後は「" + weakUnit + "」を中心に、既習事項と関連づけて自分の言葉で説明する場面を増やすとさらに伸びが期待できます。"
        : "今後は学んだ見方・考え方を別単元や身近な場面にも応用し、多角的に振り返る機会を広げると効果的です。";
      return { id: anonLabel, displayName: displayName, level: level, avgScore: avg, delta: delta, shokenDraft: praise + nextSupport };
    });
    return { generatedAt: nowMs(), anonymize: anonymize, unitGuides: unitGuides, studentDrafts: studentDrafts };
  }

  function buildGuidanceShokenCsv(drafts) {
    var d = drafts && typeof drafts === "object" ? drafts : { studentDrafts: [] };
    var rows = [["表示名", "匿名状態", "到達レベル", "平均スコア", "伸び幅", "所見・声かけ下書き"].map(csvCell).join(",")];
    (d.studentDrafts || []).forEach(function (st) {
      rows.push([st.displayName, d.anonymize ? "匿名" : "実名", st.level, st.avgScore, st.delta, st.shokenDraft].map(csvCell).join(","));
    });
    return "\uFEFF" + rows.join("\r\n");
  }

  function clearTeacherMemory() {
    teacherMemory.lastMissionPack = null;
    teacherMemory.lastMissionCode = "";
    teacherMemory.lastGuidanceDrafts = null;
  }

  /* === 柱②：児童生徒向け 自己調整学習（SRL）ループ＆補充ミッション管理 === */
  function normalizeSrlState(raw) {
    var obj = raw && typeof raw === "object" ? raw : {};
    return {
      version: 1,
      goals: Array.isArray(obj.goals) ? obj.goals.slice(0, 60) : [],
      reflections: Array.isArray(obj.reflections) ? obj.reflections.slice(0, 200) : [],
      missions: Array.isArray(obj.missions) ? obj.missions.slice(0, 40) : [],
      updatedAt: Number(obj.updatedAt) || 0
    };
  }
  function loadSrlState() { return normalizeSrlState(safeParseJson(safeStorageGet(SRL_KEY), DEFAULT_SRL_STATE)); }
  function saveSrlState(state) {
    var norm = normalizeSrlState(state);
    norm.updatedAt = nowMs();
    safeStorageSet(SRL_KEY, JSON.stringify(norm));
    return norm;
  }
  function mergeSrlState(existingRaw, incomingRaw) {
    var a = normalizeSrlState(existingRaw), b = normalizeSrlState(incomingRaw);
    function mergeById(arrA, arrB, cap, customMerge) {
      var map = {};
      arrA.concat(arrB).forEach(function (item) {
        if (!item || !item.id) return;
        if (!map[item.id]) map[item.id] = Object.assign({}, item);
        else if (customMerge) map[item.id] = customMerge(map[item.id], item);
        else {
          var t1 = Number(map[item.id].updatedAt || map[item.id].createdAt || 0);
          var t2 = Number(item.updatedAt || item.createdAt || 0);
          if (t2 >= t1) map[item.id] = Object.assign({}, map[item.id], item);
        }
      });
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (x, y) {
        return Number(y.updatedAt || y.createdAt || y.receivedAt || 0) - Number(x.updatedAt || x.createdAt || x.receivedAt || 0);
      }).slice(0, cap);
    }
    return {
      version: 1,
      goals: mergeById(a.goals, b.goals, 60),
      reflections: mergeById(a.reflections, b.reflections, 200),
      missions: mergeById(a.missions, b.missions, 40, function (x, y) {
        return Object.assign({}, x, y, {
          receivedAt: Math.min(Number(x.receivedAt) || nowMs(), Number(y.receivedAt) || nowMs()),
          completedAt: Math.max(Number(x.completedAt) || 0, Number(y.completedAt) || 0)
        });
      }),
      updatedAt: Math.max(a.updatedAt, b.updatedAt, nowMs())
    };
  }

  function ingestMissionPackToStudent(pack, sourceLabel) {
    if (!pack || !Array.isArray(pack.missions) || !pack.missions.length) return { ok: false, error: "取り込むミッションが見つかりません。" };
    var state = loadSrlState(), added = 0, updated = 0, byId = {};
    state.missions.forEach(function (m) { byId[m.id] = m; });
    pack.missions.forEach(function (raw, idx) {
      var m = normalizeMissionItem(raw, idx);
      if (byId[m.id]) { byId[m.id] = Object.assign({}, byId[m.id], m, { source: sourceLabel || "code" }); updated++; }
      else { byId[m.id] = Object.assign({}, m, { source: sourceLabel || "code", receivedAt: nowMs(), completedAt: 0 }); added++; }
    });
    state.missions = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (x, y) {
      return (Number(y.receivedAt) || 0) - (Number(x.receivedAt) || 0);
    }).slice(0, 40);
    saveSrlState(state);
    return { ok: true, added: added, updated: updated, total: state.missions.length };
  }

  function addSrlGoal(input) {
    var src = input && typeof input === "object" ? input : {};
    var planText = String(src.planText || "").trim().slice(0, 180);
    if (!planText) return { ok: false, error: "めあてを入力してください。" };
    var aspects = Array.isArray(src.aspects) ? src.aspects.filter(function (a) {
      return MIKATA_ASPECTS.some(function (m) { return m.id === a; });
    }).slice(0, 4) : [];
    var state = loadSrlState();
    var goal = {
      id: makeId("g45"),
      subject: String(src.subject || "全教科").trim().slice(0, 24) || "全教科",
      unit: String(src.unit || "自由単元").trim().slice(0, 60) || "自由単元",
      targetLevel: /^L[2-4]$/.test(String(src.targetLevel || "")) ? String(src.targetLevel) : "L3",
      aspects: aspects.length ? aspects : ["reason"],
      planText: planText, status: "active", createdAt: nowMs(), updatedAt: nowMs()
    };
    state.goals.unshift(goal);
    saveSrlState(state);
    return { ok: true, goal: goal };
  }

  function addSrlReflection(input) {
    var src = input && typeof input === "object" ? input : {};
    var strategy = String(src.strategy || "").trim().slice(0, 200);
    var nextStep = String(src.nextStep || "").trim().slice(0, 200);
    if (!strategy && !nextStep) return { ok: false, error: "「うまくいった工夫」または「つぎの一歩」を入力してください。" };
    var stars = Math.max(1, Math.min(4, Math.round(Number(src.stars) || 3)));
    var state = loadSrlState();
    var targetGoal = src.goalId ? (state.goals.find(function (g) { return g.id === src.goalId; }) || null) : (state.goals[0] || null);
    var aspects = Array.isArray(src.aspects) && src.aspects.length
      ? src.aspects.filter(function (a) { return MIKATA_ASPECTS.some(function (m) { return m.id === a; }); }).slice(0, 4)
      : (targetGoal && Array.isArray(targetGoal.aspects) ? targetGoal.aspects.slice(0, 4) : ["reason"]);
    var refl = {
      id: makeId("r45"), goalId: targetGoal ? targetGoal.id : "",
      subject: String(src.subject || (targetGoal && targetGoal.subject) || "全教科").slice(0, 24),
      unit: String(src.unit || (targetGoal && targetGoal.unit) || "ふりかえり").slice(0, 60),
      stars: stars, strategy: strategy, nextStep: nextStep, aspects: aspects, createdAt: nowMs()
    };
    state.reflections.unshift(refl);
    if (targetGoal && stars >= 3) { targetGoal.status = "achieved"; targetGoal.updatedAt = nowMs(); }
    saveSrlState(state);
    return { ok: true, reflection: refl };
  }

  function evaluateMissionProgress(missions, portfolioRecords) {
    var recs = Array.isArray(portfolioRecords) ? portfolioRecords : readStudyPortfolio();
    return (Array.isArray(missions) ? missions : []).map(function (m) {
      var unitLower = String(m.unit || "").toLowerCase(), subLower = String(m.subject || "").toLowerCase();
      var matched = recs.filter(function (r) {
        var ru = String((r && (r.unit || r.unitName || r.title)) || "").toLowerCase();
        var rs = String((r && (r.subject || r.subjectName)) || "").toLowerCase();
        if (unitLower && ru && (ru.indexOf(unitLower) >= 0 || unitLower.indexOf(ru) >= 0)) return true;
        return !unitLower && subLower && rs && rs.indexOf(subLower) >= 0;
      });
      var bestScore = 0, bestLevel = "L1";
      matched.forEach(function (r) {
        var sc = extractRecordScore(r);
        if (sc >= bestScore) { bestScore = sc; bestLevel = extractRecordLevel(r); }
      });
      var target = Number(m.targetScore) || 75;
      var cleared = bestScore >= target || Number(m.completedAt) > 0;
      return Object.assign({}, m, {
        attempts: matched.length, bestScore: bestScore, bestLevel: bestLevel,
        progressPct: cleared ? 100 : Math.max(0, Math.min(100, Math.round((bestScore / Math.max(1, target)) * 100))),
        cleared: cleared
      });
    });
  }

  function computeSrlSummary(customState, customRecords) {
    var state = customState ? normalizeSrlState(customState) : loadSrlState();
    var recs = Array.isArray(customRecords) ? customRecords : readStudyPortfolio();
    var missionsEval = evaluateMissionProgress(state.missions, recs);
    var aspectCounts = {};
    MIKATA_ASPECTS.forEach(function (a) { aspectCounts[a.id] = 0; });
    state.goals.forEach(function (g) { (g.aspects || []).forEach(function (aid) { if (aspectCounts[aid] != null) aspectCounts[aid] += 1; }); });
    state.reflections.forEach(function (r) { (r.aspects || []).forEach(function (aid) { if (aspectCounts[aid] != null) aspectCounts[aid] += 2; }); });
    var badges = MIKATA_ASPECTS.map(function (a) {
      var pts = aspectCounts[a.id] || 0;
      var tier = pts >= 6 ? "gold" : (pts >= 3 ? "silver" : (pts >= 1 ? "bronze" : "none"));
      return { id: a.id, label: a.label, furi: a.furi, points: pts, tier: tier, tierLabel: tier === "gold" ? "金" : (tier === "silver" ? "銀" : (tier === "bronze" ? "銅" : "未獲得")) };
    });
    var clearedMissions = missionsEval.filter(function (m) { return m.cleared; }).length;
    var activeGoal = state.goals[0] || null, activeGoalStats = null;
    if (activeGoal) {
      var gUnit = String(activeGoal.unit || "").toLowerCase();
      var gRecs = recs.filter(function (r) {
        var ru = String((r && (r.unit || r.unitName || r.title)) || "").toLowerCase();
        return gUnit && ru && (ru.indexOf(gUnit) >= 0 || gUnit.indexOf(ru) >= 0);
      });
      var gBest = 0, gLv = "L1";
      gRecs.forEach(function (r) { var sc = extractRecordScore(r); if (sc >= gBest) { gBest = sc; gLv = extractRecordLevel(r); } });
      var lvMap = { L1: 1, L2: 2, L3: 3, L4: 4 };
      activeGoalStats = { goal: activeGoal, matchedCount: gRecs.length, bestScore: gBest, bestLevel: gLv, achieved: (lvMap[gLv] || 1) >= (lvMap[activeGoal.targetLevel] || 3) || activeGoal.status === "achieved" };
    }
    var nextAdvice = "";
    if (missionsEval.some(function (m) { return !m.cleared; })) {
      var firstOpen = missionsEval.find(function (m) { return !m.cleared; });
      nextAdvice = "先生からの補充ミッション「" + firstOpen.unit + "」（目標 " + firstOpen.targetScore + "点）に挑戦して、根拠をたしかめてみよう！";
    } else if (!activeGoal) {
      nextAdvice = "まずは「見方・考え方」を1つえらんで、今週のめあてを立ててみよう！";
    } else if (state.reflections.length < state.goals.length) {
      nextAdvice = "めあてにそって学んだあと、「うまくいった工夫」を1行ふりかえると成長バッジがふえるよ！";
    } else {
      var weakest = badges.slice().sort(function (x, y) { return x.points - y.points; })[0];
      nextAdvice = "ナイスサイクル！つぎは「" + weakest.label + "」の見方・考え方にも挑戦すると、学びの幅がぐんと広がるよ。";
    }
    return {
      goalsCount: state.goals.length, reflectionsCount: state.reflections.length,
      missionsTotal: missionsEval.length, missionsCleared: clearedMissions,
      earnedBadgeCount: badges.filter(function (b) { return b.tier !== "none"; }).length,
      missions: missionsEval, activeGoalStats: activeGoalStats, badges: badges,
      recentReflections: state.reflections.slice(0, 6), nextAdvice: nextAdvice
    };
  }

  function buildSrlCyclePrintHtml(summary, opts) {
    var s = summary || computeSrlSummary(), furi = !!(opts && opts.furigana), active = s.activeGoalStats;
    var goalBlock = active
      ? ('<p><strong>' + esc(active.goal.subject) + ' / ' + esc(active.goal.unit) + '</strong>（目標: ' + esc(active.goal.targetLevel) + ' / 現在: ' + esc(active.bestLevel) + '・最高 ' + esc(active.bestScore) + '点）</p><p>' + esc(active.goal.planText) + '</p>')
      : '<p>まだめあてが登録されていません。</p>';
    var badgeRows = (s.badges || []).map(function (b) {
      return '<span class="bdg bdg-' + esc(b.tier) + '">' + esc(b.label) + ' [' + esc(b.tierLabel) + ']</span>';
    }).join(" ");
    var reflRows = (s.recentReflections || []).map(function (r) {
      return '<tr><td>' + esc(formatDateYmd(r.createdAt)) + '</td><td>' + esc(r.subject + " / " + r.unit) + '</td><td>' + '★'.repeat(r.stars || 1) + '</td><td>' + esc(r.strategy) + '</td><td>' + esc(r.nextStep) + '</td></tr>';
    }).join("") || '<tr><td colspan="5">まだ振り返り記録がありません。</td></tr>';
    var missionRows = (s.missions || []).slice(0, 5).map(function (m) {
      return '<li>[' + (m.cleared ? 'クリア' : '挑戦中') + '] ' + esc(m.subject + '「' + m.unit + '」') + '（最高 ' + esc(m.bestScore) + ' / 目標 ' + esc(m.targetScore) + '点）</li>';
    }).join("") || '<li>受け取った補充ミッションはありません。</li>';
    return '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>' + (furi ? "わたしの まなびサイクルシート" : "わたしの学びサイクルシート") + '</title>' +
      '<style>@page{size:A4 portrait;margin:12mm;}body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif;color:#111827;margin:0;padding:12px;line-height:1.5;}' +
      'h1{font-size:18px;color:#1d4ed8;border-bottom:2px solid #1d4ed8;padding-bottom:6px;margin:0 0 10px;}h2{font-size:14px;color:#0f766e;margin:12px 0 6px;border-left:4px solid #0f766e;padding-left:6px;}' +
      '.box{border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;background:#f8fafc;}.bdg{display:inline-block;padding:3px 8px;border-radius:999px;font-size:12px;margin:2px;border:1px solid #94a3b8;}' +
      '.bdg-gold{background:#fef3c7;border-color:#d97706;font-weight:700;}.bdg-silver{background:#e2e8f0;border-color:#475569;font-weight:700;}.bdg-bronze{background:#ffedd5;border-color:#c2410c;}' +
      'table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px;}th,td{border:1px solid #cbd5e1;padding:5px 6px;text-align:left;vertical-align:top;}th{background:#eff6ff;}</style></head><body>' +
      '<h1>' + (furi ? "わたしの まなびサイクルシート（計画→挑戦→ふりかえり）" : "わたしの学びサイクルシート（自己調整学習ポートフォリオ）") + '</h1>' +
      '<div style="font-size:12px;color:#475569;margin-bottom:8px;">出力日: ' + esc(formatDateYmd(nowMs())) + ' ／ 目標: ' + esc(s.goalsCount) + '件 ／ 振り返り: ' + esc(s.reflectionsCount) + '件 ／ 補充ミッションクリア: ' + esc(s.missionsCleared) + '/' + esc(s.missionsTotal) + '</div>' +
      '<h2>1. ' + (furi ? "いまの めあて（計画）" : "現在のめあて（計画・モニター）") + '</h2><div class="box">' + goalBlock + '</div>' +
      '<h2>2. ' + (furi ? "見方・考え方 せいちょうバッジ" : "見方・考え方 6観点 成長バッジ") + '</h2><div class="box">' + badgeRows + '</div>' +
      '<h2>3. ' + (furi ? "先生からの ほじゅうミッション" : "補充ミッションの進捗") + '</h2><div class="box"><ul style="margin:0;padding-left:18px;font-size:12.5px;">' + missionRows + '</ul></div>' +
      '<h2>4. ' + (furi ? "ふりかえり と つぎの一歩" : "振り返りと次の一歩の記録") + '</h2><table><thead><tr><th>日付</th><th>教科・単元</th><th>自己評価</th><th>うまくいった工夫</th><th>つぎの一歩</th></tr></thead><tbody>' + reflRows + '</tbody></table>' +
      '<h2>5. ' + (furi ? "つぎの おすすめアドバイス" : "次の一歩ガイド") + '</h2><div class="box">' + esc(s.nextAdvice) + '</div><' + '/body><' + '/html>';
  }

  /* === 柱③：学校端末向け アクセシビリティ（UD）＆TTS速度・安全制御＆自己監査 === */
  function normalizeUdPrefs(raw) {
    var p = raw && typeof raw === "object" ? raw : {};
    var rate = Number(p.ttsRate);
    if (rate !== 0.75 && rate !== 1.25) rate = 1.0;
    return {
      fontScale: (p.fontScale === "lg" || p.fontScale === "xl") ? p.fontScale : "normal",
      contrast: (p.contrast === "high" || p.contrast === "cvd") ? p.contrast : "normal",
      reducedMotion: !!p.reducedMotion,
      focusRing: p.focusRing !== false,
      ttsRate: rate,
      furigana: !!p.furigana,
      syncEco: p.syncEco !== false,
      updatedAt: Number(p.updatedAt) || 0
    };
  }
  function loadUdPrefs() { return normalizeUdPrefs(safeParseJson(safeStorageGet(UD_KEY), DEFAULT_UD_PREFS)); }
  function mergeUdPrefs(existingRaw, incomingRaw) {
    var a = normalizeUdPrefs(existingRaw), b = normalizeUdPrefs(incomingRaw);
    return (b.updatedAt >= a.updatedAt) ? Object.assign({}, a, b) : Object.assign({}, b, a);
  }
  function applyUdPrefs(customPrefs) {
    var prefs = normalizeUdPrefs(customPrefs || loadUdPrefs());
    if (typeof document !== "undefined" && document.body && document.body.classList) {
      var cl = document.body.classList;
      cl.remove("sl-v18-ud-font-lg", "sl-v18-ud-font-xl", "sl-v18-ud-contrast-high", "sl-v18-ud-contrast-cvd", "sl-v18-ud-reduced-motion", "sl-v18-ud-focus-ring");
      if (prefs.fontScale === "lg") cl.add("sl-v18-ud-font-lg");
      if (prefs.fontScale === "xl") cl.add("sl-v18-ud-font-xl");
      if (prefs.contrast === "high") cl.add("sl-v18-ud-contrast-high");
      if (prefs.contrast === "cvd") cl.add("sl-v18-ud-contrast-cvd");
      if (prefs.reducedMotion) cl.add("sl-v18-ud-reduced-motion");
      if (prefs.focusRing) cl.add("sl-v18-ud-focus-ring");
      if (document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === "function") {
        document.documentElement.style.setProperty("--sl-ud-font-scale", prefs.fontScale === "xl" ? "1.22" : (prefs.fontScale === "lg" ? "1.12" : "1"));
      }
    }
    if (prefs.reducedMotion && prefs.syncEco && SL.V18Phase44Pro && typeof SL.V18Phase44Pro.setPerfMode === "function") {
      try { SL.V18Phase44Pro.setPerfMode("eco"); } catch (e) { void e; }
    }
    return prefs;
  }
  function setUdPrefs(patch) {
    var next = normalizeUdPrefs(Object.assign({}, loadUdPrefs(), patch || {}, { updatedAt: nowMs() }));
    safeStorageSet(UD_KEY, JSON.stringify(next));
    return applyUdPrefs(next);
  }
  function stopUdSpeech() {
    var stopped = false;
    try { if (SL.V18UniversalTTS && typeof SL.V18UniversalTTS.stop === "function") { SL.V18UniversalTTS.stop(); stopped = true; } } catch (e) { void e; }
    try { if (W.speechSynthesis && typeof W.speechSynthesis.cancel === "function") { W.speechSynthesis.cancel(); stopped = true; } } catch (e) { void e; }
    if (stopped) udRuntime.ttsStopCount++;
    return stopped;
  }
  function speakUdSummary(customText) {
    var prefs = loadUdPrefs();
    var text = String(customText || "").trim();
    if (!text) {
      var s = computeSrlSummary();
      text = "わたしの学びサイクル。目標は" + s.goalsCount + "件、振り返りは" + s.reflectionsCount + "件、補充ミッションは" +
        s.missionsTotal + "件中" + s.missionsCleared + "件クリアしています。" + s.nextAdvice;
    }
    stopUdSpeech();
    if (typeof W.speechSynthesis !== "undefined" && typeof W.speechSynthesis.speak === "function") {
      try {
        var utt = typeof W.SpeechSynthesisUtterance === "function"
          ? new W.SpeechSynthesisUtterance(text) : { text: text, lang: "ja-JP", rate: prefs.ttsRate };
        utt.lang = "ja-JP"; utt.rate = prefs.ttsRate;
        W.speechSynthesis.speak(utt);
        udRuntime.ttsSpeakCount++;
        return { ok: true, rate: prefs.ttsRate, text: text };
      } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    }
    return { ok: false, error: "この端末では音声読み上げAPIが利用できません。" };
  }
  function runRuntimeSelfAudit() {
    var ud = loadUdPrefs(), srl = loadSrlState();
    var checks = [
      { id: "p42_quality",  ok: !!SL.V18QualityPolishPro, label: "Phase 42 品質ガード" },
      { id: "p43_sync",     ok: !!SL.V18Phase43Pro,       label: "Phase 43 移行・推移分析" },
      { id: "p44_portfolio",ok: !!SL.V18Phase44Pro,       label: "Phase 44 ポートフォリオ・集約" },
      { id: "p45_self",     ok: true,                     label: "Phase 45 補充・SRL・UD" },
      { id: "save_transfer",ok: !!SL.V18SaveTransfer,     label: "一括セーブ移行" },
      { id: "teacher_guard",ok: isTeacherUnlocked() ? true : (!teacherMemory.lastMissionCode && !teacherMemory.lastGuidanceDrafts), label: "教員未認証時メモリ保護" }
    ];
    udRuntime.lastAuditedAt = nowMs();
    return {
      ok: checks.every(function (c) { return c.ok; }), checkedAt: udRuntime.lastAuditedAt, udPrefs: ud,
      srlCounts: { goals: srl.goals.length, reflections: srl.reflections.length, missions: srl.missions.length },
      ttsStats: { speakCount: udRuntime.ttsSpeakCount, stopCount: udRuntime.ttsStopCount }, checks: checks
    };
  }

  function installSaveTransferDeepMergeHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importAllData !== "function") return false;
    if (SL.V18SaveTransfer._p45MergeWrapped) return true;
    var origImport = SL.V18SaveTransfer.importAllData;
    SL.V18SaveTransfer.importAllData = function (data, opts) {
      var isOverwrite = !!(opts && opts.overwrite), prepared = data;
      if (!isOverwrite && data && data.localStorage && typeof data.localStorage === "object") {
        var nextLs = Object.assign({}, data.localStorage);
        if (nextLs[SRL_KEY]) {
          nextLs[SRL_KEY] = JSON.stringify(mergeSrlState(safeParseJson(safeStorageGet(SRL_KEY), DEFAULT_SRL_STATE), safeParseJson(nextLs[SRL_KEY], DEFAULT_SRL_STATE)));
        }
        if (nextLs[UD_KEY]) {
          nextLs[UD_KEY] = JSON.stringify(mergeUdPrefs(safeParseJson(safeStorageGet(UD_KEY), DEFAULT_UD_PREFS), safeParseJson(nextLs[UD_KEY], DEFAULT_UD_PREFS)));
        }
        prepared = Object.assign({}, data, { localStorage: nextLs });
      }
      var res = origImport.call(this, prepared, opts);
      applyUdPrefs();
      return res;
    };
    SL.V18SaveTransfer._p45MergeWrapped = true;
    return true;
  }

  function installPerfDiagnosticsExtension() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function") return false;
    if (SL.V18PerfDiagnostics._p45Extended) return true;
    var origCollect = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () {
      return Object.assign({}, origCollect.apply(this, arguments) || {}, { phase45: runRuntimeSelfAudit() });
    };
    SL.V18PerfDiagnostics._p45Extended = true;
    return true;
  }

  function triggerTextDownload(filename, content, mime) {
    if (typeof document === "undefined" || typeof Blob === "undefined" || typeof URL === "undefined") return false;
    try {
      var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 400);
      return true;
    } catch (_) { return false; }
  }
  function closePrintOverlay() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(PRINT_OV_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function p45Clr(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function p45Mk(tag, opts, text) {
    var el = document.createElement(tag);
    if (opts) {
      if (opts.id) el.id = opts.id;
      if (opts.className) el.className = opts.className;
      if (opts.type) el.type = opts.type;
      if (opts.value != null) el.value = String(opts.value);
      if (opts.placeholder != null) el.placeholder = String(opts.placeholder);
      if (opts.title != null) el.title = String(opts.title);
      if (opts.checked) el.checked = true;
      if (opts.selected) el.selected = true;
      if (opts.readOnly) el.readOnly = true;
      if (opts.style) el.style.cssText = opts.style;
      if (opts.attrs) Object.keys(opts.attrs).forEach(function (k) { el.setAttribute(k, opts.attrs[k]); });
    }
    if (text != null) el.textContent = String(text);
    return el;
  }
  function p45DecodeEnt(str) {
    return String(str || "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, function (_, k) {
      return ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[k] || "";
    });
  }
  function p45Txt(str) {
    return typeof document.createTextNode === "function"
      ? document.createTextNode(String(str || ""))
      : p45Mk("span", null, String(str || ""));
  }
  function p45AppendSafeHtml(container, htmlStr) {
    p45Clr(container);
    var ALLOWED_HTML = { div:1, span:1, p:1, br:1, hr:1, strong:1, b:1, em:1, i:1, small:1, h1:1, h2:1, h3:1, h4:1, h5:1, h6:1, ul:1, ol:1, li:1, table:1, thead:1, tbody:1, tfoot:1, tr:1, th:1, td:1, caption:1, section:1, header:1, footer:1, article:1, pre:1, code:1, ruby:1, rt:1, rp:1, details:1, summary:1 };
    var ALLOWED_SVG = { svg:1, g:1, rect:1, line:1, polyline:1, polygon:1, path:1, circle:1, ellipse:1, text:1, tspan:1, title:1, desc:1 };
    var VOID_TAGS = { br:1, hr:1 };
    var ALLOWED_ATTR = { "class":1, style:1, id:1, colspan:1, rowspan:1, width:1, height:1, viewbox:1, x:1, y:1, x1:1, y1:1, x2:1, y2:1, cx:1, cy:1, r:1, rx:1, ry:1, points:1, d:1, fill:1, stroke:1, "stroke-width":1, "stroke-dasharray":1, "stroke-linecap":1, "stroke-linejoin":1, "fill-opacity":1, "stroke-opacity":1, "font-size":1, "font-weight":1, "text-anchor":1, "dominant-baseline":1, opacity:1, transform:1, role:1, "aria-label":1 };
    var SVG_NS = "http://www.w3.org/2000/svg";
    var stack = [{ el: container, tag: "", svg: false }];
    var skipTag = "";
    var re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^<>]*?)(\/?)>|([^<]+)/g;
    var attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
    var m;
    while ((m = re.exec(String(htmlStr || ""))) !== null) {
      if (m[4] != null) {
        if (!skipTag) stack[stack.length - 1].el.appendChild(p45Txt(p45DecodeEnt(m[4])));
        continue;
      }
      if (!m[1]) continue;
      var tag = m[1].toLowerCase();
      var isClose = m[0].charAt(1) === "/";
      var selfClose = !!m[3] || !!VOID_TAGS[tag];
      if (isClose) {
        if (skipTag) { if (tag === skipTag) skipTag = ""; continue; }
        for (var si = stack.length - 1; si > 0; si--) {
          if (stack[si].tag === tag) { stack.length = si; break; }
        }
        continue;
      }
      if (skipTag) continue;
      if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object" || tag === "embed") {
        if (!selfClose) skipTag = tag;
        continue;
      }
      var parent = stack[stack.length - 1];
      var inSvg = (tag === "svg") || (parent.svg && !!ALLOWED_SVG[tag]);
      if (!inSvg && !ALLOWED_HTML[tag]) continue;
      var node = (inSvg && typeof document.createElementNS === "function")
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
      var rawAttrs = m[2] || "";
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1], anLow = an.toLowerCase();
        if (!ALLOWED_ATTR[anLow]) continue;
        var av = p45DecodeEnt(am[2] != null ? am[2] : (am[3] != null ? am[3] : (am[4] != null ? am[4] : "")));
        if (anLow === "style" && /expression\s*\(|url\s*\(\s*['"]?\s*javascript:/i.test(av)) continue;
        node.setAttribute(inSvg && anLow === "viewbox" ? "viewBox" : an, av);
      }
      parent.el.appendChild(node);
      if (!selfClose) stack.push({ el: node, tag: tag, svg: inSvg });
    }
  }

  function openPrintPreview(title, htmlStr) {
    if (SL.V18Phase44Pro && typeof SL.V18Phase44Pro.openPrintPreview === "function") {
      try { SL.V18Phase44Pro.openPrintPreview(title, htmlStr); return true; } catch (e) { void e; }
    }
    if (typeof document === "undefined" || !document.body) return false;
    closePrintOverlay();
    var ov = p45Mk("div", { id: PRINT_OV_ID, className: "v18-p45-modal-ov" });
    var card = p45Mk("div", { className: "v18-p45-modal-card", style: "max-width:860px;width:94vw;" });
    var hd = p45Mk("div", { className: "v18-p45-row", style: "justify-content:space-between;margin-bottom:8px;" });
    hd.appendChild(p45Mk("strong", null, title || "A4印刷プレビュー"));
    var btns = p45Mk("div", { className: "v18-p45-row" });
    btns.appendChild(p45Mk("button", { type: "button", id: "v18-p45-pr-go", className: "v18-p45-btn v18-p45-btn-pri" }, "印刷する"));
    btns.appendChild(p45Mk("button", { type: "button", id: "v18-p45-pr-close", className: "v18-p45-btn" }, "閉じる"));
    hd.appendChild(btns);
    card.appendChild(hd);
    var fr = p45Mk("div", { id: "v18-p45-pr-frame", style: "width:100%;height:70vh;overflow:auto;border:1px solid #475569;border-radius:8px;background:#fff;color:#0f172a;padding:12px;box-sizing:border-box;" });
    p45AppendSafeHtml(fr, htmlStr);
    card.appendChild(fr);
    ov.appendChild(card);
    document.body.appendChild(ov);
    var btnClose = document.getElementById("v18-p45-pr-close");
    if (btnClose) btnClose.addEventListener("click", closePrintOverlay);
    var btnGo = document.getElementById("v18-p45-pr-go");
    if (btnGo) btnGo.addEventListener("click", function () {
      try { if (typeof W.print === "function") W.print(); } catch (e) { void e; }
    });
    return true;
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ":root{--sl-ud-font-scale:1;}body.sl-v18-ud-font-lg{font-size:112%;}body.sl-v18-ud-font-xl{font-size:124%;}" +
      "body.sl-v18-ud-contrast-high .v18-p45-box,body.sl-v18-ud-contrast-high .v18-p45-modal-card{background:#020617 !important;color:#ffffff !important;border:2px solid #facc15 !important;}" +
      "body.sl-v18-ud-contrast-high button,body.sl-v18-ud-contrast-high input,body.sl-v18-ud-contrast-high select,body.sl-v18-ud-contrast-high textarea{border-color:#facc15 !important;}" +
      "body.sl-v18-ud-contrast-cvd .v18-p45-badge-cleared{background:#0072b2 !important;color:#fff !important;border:1px solid #fff;}" +
      "body.sl-v18-ud-contrast-cvd .v18-p45-badge-open{background:#e69f00 !important;color:#111 !important;border:1px solid #111;}" +
      "body.sl-v18-ud-reduced-motion *,body.sl-v18-ud-reduced-motion *::before,body.sl-v18-ud-reduced-motion *::after{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important;}" +
      "body.sl-v18-ud-focus-ring :focus-visible{outline:3px solid #facc15 !important;outline-offset:2px !important;}" +
      ".v18-p45-box{margin-top:14px;padding:14px;border-radius:12px;background:rgba(15,23,42,0.92);border:1.5px solid rgba(56,189,248,0.45);color:#f1f5f9;font-size:calc(13.5px * var(--sl-ud-font-scale,1));}" +
      ".v18-p45-title{margin:0 0 8px;font-size:calc(15.5px * var(--sl-ud-font-scale,1));color:#7dd3fc;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}" +
      ".v18-p45-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}" +
      ".v18-p45-btn{min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;font-weight:700;font-size:calc(12.5px * var(--sl-ud-font-scale,1));touch-action:manipulation;}" +
      ".v18-p45-btn-pri{background:#0284c7;border-color:#38bdf8;color:#fff;}.v18-p45-btn-ok{background:#0f766e;border-color:#2dd4bf;color:#fff;}.v18-p45-btn-warn{background:#b45309;border-color:#fbbf24;color:#fff;}" +
      ".v18-p45-input,.v18-p45-select,.v18-p45-ta{min-height:40px;padding:7px 10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:calc(13px * var(--sl-ud-font-scale,1));}.v18-p45-ta{width:100%;min-height:64px;box-sizing:border-box;}" +
      ".v18-p45-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;background:#1e293b;border:1px solid #475569;font-size:calc(12px * var(--sl-ud-font-scale,1));}" +
      ".v18-p45-badge-cleared{background:#0f766e;color:#fff;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;}.v18-p45-badge-open{background:#b45309;color:#fff;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;}" +
      ".v18-p45-card{background:rgba(30,41,59,0.85);border:1px solid rgba(148,163,184,0.35);border-radius:10px;padding:10px;margin-top:8px;}" +
      ".v18-p45-modal-ov{position:fixed;inset:0;z-index:100060;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;padding:12px;}" +
      ".v18-p45-modal-card{background:#0f172a;color:#f8fafc;border:1.5px solid #38bdf8;border-radius:14px;padding:16px;max-width:560px;width:94vw;max-height:88dvh;overflow:auto;}" +
      "#" + UD_FAB_ID + "{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:99920;min-height:40px;padding:6px 11px;border-radius:999px;border:1.5px solid #38bdf8;background:rgba(15,23,42,0.9);color:#e0f2fe;font-weight:700;font-size:12px;cursor:pointer;touch-action:manipulation;}";
    document.head.appendChild(st);
  }

  function launchUnitStudyGuidance(subject, unit, missionId) {
    udRuntime.activeMissionId = String(missionId || "");
    try {
      if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.openStudyHub === "function") { SL.V18HomeStudyRestore.openStudyHub({ subject: subject, unit: unit }); return true; }
      if (SL.V14StudyPark && typeof SL.V14StudyPark.open === "function") { SL.V14StudyPark.open(); return true; }
    } catch (e) { void e; }
    return false;
  }

  function renderStudentSrlPanel() {
    if (typeof document === "undefined") return false;
    var root = document.getElementById("v18-p39-portfolio-root");
    if (!root) return false;
    ensureStyles();
    var panel = document.getElementById(SRL_PANEL_ID);
    if (!panel) { panel = document.createElement("section"); panel.id = SRL_PANEL_ID; panel.className = "v18-p45-box"; root.appendChild(panel); }
    var furi = !!loadUdPrefs().furigana, summary = computeSrlSummary();
    p45Clr(panel);
    var tRow = p45Mk("div", { className: "v18-p45-title" });
    tRow.appendChild(p45Mk("span", null, furi ? "じぶんの まなびサイクル（計画→挑戦→ふりかえり）" : "自己調整学習サイクル＆補充ミッション"));
    var tBtns = p45Mk("div", { className: "v18-p45-row" });
    tBtns.appendChild(p45Mk("button", { type: "button", id: "v18-p45-srl-tts", className: "v18-p45-btn" }, "読み上げ"));
    tBtns.appendChild(p45Mk("button", { type: "button", id: "v18-p45-srl-print", className: "v18-p45-btn v18-p45-btn-ok" }, "A4サイクル印刷"));
    tBtns.appendChild(p45Mk("button", { type: "button", id: "v18-p45-srl-ud", className: "v18-p45-btn" }, "まなびやすさ(UD)"));
    tRow.appendChild(tBtns);
    panel.appendChild(tRow);
    panel.appendChild(p45Mk("div", { style: "font-size:12.5px;color:#bae6fd;margin-bottom:8px;" }, "次の一歩ガイド：" + (summary.nextAdvice || "")));

    var c1 = p45Mk("div", { className: "v18-p45-card" });
    c1.appendChild(p45Mk("strong", null, "1. 先生からの補充ミッションを受け取る（クリア " + summary.missionsCleared + "/" + summary.missionsTotal + "）"));
    var mInRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:6px;" });
    mInRow.appendChild(p45Mk("input", { id: "v18-p45-mission-code-in", className: "v18-p45-input", style: "flex:1;min-width:200px;", placeholder: "SLM45-... の共有コード、またはJSONを貼り付け" }));
    mInRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-mission-apply", className: "v18-p45-btn v18-p45-btn-pri" }, "受け取る"));
    c1.appendChild(mInRow);
    if (summary.missions.length) {
      summary.missions.slice(0, 6).forEach(function (m) {
        var mc = p45Mk("div", { className: "v18-p45-card" });
        var mh = p45Mk("div", { className: "v18-p45-row", style: "justify-content:space-between;" });
        mh.appendChild(p45Mk("strong", null, m.title || ""));
        mh.appendChild(p45Mk("span", { className: m.cleared ? "v18-p45-badge-cleared" : "v18-p45-badge-open" }, m.cleared ? "クリア！" : "挑戦中 " + m.progressPct + "%"));
        mc.appendChild(mh);
        mc.appendChild(p45Mk("div", { style: "font-size:12px;color:#cbd5e1;margin:4px 0;" }, (m.subject || "") + " ／ " + (m.unit || "") + "（最高 " + m.bestScore + "点 ／ 目標 " + m.targetScore + "点）"));
        mc.appendChild(p45Mk("div", { style: "font-size:12px;color:#bae6fd;" }, m.note || ""));
        var ma = p45Mk("div", { className: "v18-p45-row", style: "margin-top:6px;" });
        ma.appendChild(p45Mk("button", { type: "button", className: "v18-p45-btn v18-p45-btn-pri v18-p45-go-mission", attrs: { "data-sub": String(m.subject || ""), "data-unit": String(m.unit || ""), "data-mid": String(m.id || "") } }, "この単元へ挑戦"));
        mc.appendChild(ma);
        c1.appendChild(mc);
      });
    } else {
      c1.appendChild(p45Mk("div", { style: "font-size:12.5px;color:#94a3b8;margin-top:6px;" }, "まだ先生からの補充ミッションはありません。コードまたはJSONを入力すると追加されます。"));
    }
    panel.appendChild(c1);

    var c2 = p45Mk("div", { className: "v18-p45-card" });
    c2.appendChild(p45Mk("strong", null, "2. 計画（めあてと見方・考え方をえらぶ）"));
    if (summary.activeGoalStats) {
      var ag = summary.activeGoalStats;
      var agc = p45Mk("div", { className: "v18-p45-card" });
      var agh = p45Mk("div", { className: "v18-p45-row", style: "justify-content:space-between;" });
      agh.appendChild(p45Mk("strong", null, "いまのめあて：" + (ag.goal.subject || "") + "「" + (ag.goal.unit || "") + "」"));
      agh.appendChild(p45Mk("span", { className: ag.achieved ? "v18-p45-badge-cleared" : "v18-p45-badge-open" }, ag.achieved ? "達成！" : ("目標 " + (ag.goal.targetLevel || "") + " / 現在 " + (ag.bestLevel || ""))));
      agc.appendChild(agh);
      agc.appendChild(p45Mk("div", { style: "margin-top:4px;" }, ag.goal.planText || ""));
      c2.appendChild(agc);
    }
    var gRow1 = p45Mk("div", { className: "v18-p45-row", style: "margin-top:8px;" });
    gRow1.appendChild(p45Mk("input", { id: "v18-p45-goal-sub", className: "v18-p45-input", placeholder: "教科（例：数学）", style: "width:120px;" }));
    gRow1.appendChild(p45Mk("input", { id: "v18-p45-goal-unit", className: "v18-p45-input", placeholder: "単元（例：割合・一次関数）", style: "flex:1;min-width:150px;" }));
    var gLv = p45Mk("select", { id: "v18-p45-goal-lv", className: "v18-p45-select" });
    [{ v: "L2", t: "目標 L2" }, { v: "L3", t: "目標 L3", sel: true }, { v: "L4", t: "目標 L4" }].forEach(function (o) {
      gLv.appendChild(p45Mk("option", { value: o.v, selected: !!o.sel }, o.t));
    });
    gLv.value = "L3";
    gRow1.appendChild(gLv);
    c2.appendChild(gRow1);
    var aspRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:6px;" });
    MIKATA_ASPECTS.forEach(function (a, i) {
      var lb = p45Mk("label", { className: "v18-p45-chip" });
      lb.appendChild(p45Mk("input", { type: "checkbox", className: "v18-p45-asp-chk", value: String(a.id), checked: i === 0 }));
      lb.appendChild(p45Mk("span", null, " " + (furi ? a.furi : a.label)));
      aspRow.appendChild(lb);
    });
    c2.appendChild(aspRow);
    var gRow2 = p45Mk("div", { className: "v18-p45-row", style: "margin-top:6px;" });
    gRow2.appendChild(p45Mk("input", { id: "v18-p45-goal-plan", className: "v18-p45-input", style: "flex:1;min-width:200px;", placeholder: "めあて（例：図や表とつなげて、わけを説明できるようにする）" }));
    gRow2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-goal-save", className: "v18-p45-btn v18-p45-btn-pri" }, "めあてを保存"));
    c2.appendChild(gRow2);
    panel.appendChild(c2);

    var c3 = p45Mk("div", { className: "v18-p45-card" });
    c3.appendChild(p45Mk("strong", null, "3. 振り返り＆見方・考え方バッジ（獲得 " + summary.earnedBadgeCount + "/6）"));
    var bRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:6px;" });
    summary.badges.forEach(function (b) {
      var bg = b.tier === "gold" ? "#854d0e" : (b.tier === "silver" ? "#334155" : (b.tier === "bronze" ? "#7c2d12" : "#0f172a"));
      bRow.appendChild(p45Mk("span", { className: "v18-p45-chip", style: "background:" + bg + ";" }, (b.label || "") + "：" + (b.tierLabel || "") + " (" + b.points + ")"));
    });
    c3.appendChild(bRow);
    var rRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:8px;" });
    var rStars = p45Mk("select", { id: "v18-p45-refl-stars", className: "v18-p45-select" });
    [{ v: "4", t: "★★★★ とてもできた" }, { v: "3", t: "★★★ できた", sel: true }, { v: "2", t: "★★ もうすこし" }, { v: "1", t: "★ これから" }].forEach(function (o) {
      rStars.appendChild(p45Mk("option", { value: o.v, selected: !!o.sel }, o.t));
    });
    rStars.value = "3";
    rRow.appendChild(rStars);
    rRow.appendChild(p45Mk("input", { id: "v18-p45-refl-strategy", className: "v18-p45-input", style: "flex:1;min-width:180px;", placeholder: "うまくいった工夫・使った見方考え方" }));
    rRow.appendChild(p45Mk("input", { id: "v18-p45-refl-next", className: "v18-p45-input", style: "flex:1;min-width:180px;", placeholder: "つぎに試したい一歩" }));
    rRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-refl-save", className: "v18-p45-btn v18-p45-btn-ok" }, "振り返りを記録"));
    c3.appendChild(rRow);
    panel.appendChild(c3);
    panel.appendChild(p45Mk("div", { id: "v18-p45-srl-msg", style: "font-size:12px;color:#fde68a;margin-top:6px;" }));

    var msgEl = document.getElementById("v18-p45-srl-msg");
    function setMsg(t) { if (msgEl) msgEl.textContent = t; }
    var btnMission = document.getElementById("v18-p45-mission-apply");
    if (btnMission) btnMission.addEventListener("click", function () {
      var inp = document.getElementById("v18-p45-mission-code-in"), dec = decodeMissionCode(inp ? inp.value : "");
      if (!dec.ok) { setMsg(dec.error); return; }
      var r = ingestMissionPackToStudent(dec.pack, dec.source);
      if (!r.ok) { setMsg(r.error); return; }
      renderStudentSrlPanel();
      var m2 = document.getElementById("v18-p45-srl-msg");
      if (m2) m2.textContent = "補充ミッションを受け取りました（新規 " + r.added + "件 / 更新 " + r.updated + "件）。";
    });
    var btnGoal = document.getElementById("v18-p45-goal-save");
    if (btnGoal) btnGoal.addEventListener("click", function () {
      var chks = panel.querySelectorAll ? panel.querySelectorAll(".v18-p45-asp-chk") : [], picked = [];
      for (var i = 0; i < chks.length; i++) if (chks[i].checked) picked.push(chks[i].value);
      var res = addSrlGoal({
        subject: (document.getElementById("v18-p45-goal-sub") || {}).value,
        unit: (document.getElementById("v18-p45-goal-unit") || {}).value,
        targetLevel: (document.getElementById("v18-p45-goal-lv") || {}).value,
        planText: (document.getElementById("v18-p45-goal-plan") || {}).value, aspects: picked
      });
      if (!res.ok) { setMsg(res.error); return; }
      renderStudentSrlPanel();
      var m2 = document.getElementById("v18-p45-srl-msg");
      if (m2) m2.textContent = "新しいめあてを保存しました！";
    });
    var btnRefl = document.getElementById("v18-p45-refl-save");
    if (btnRefl) btnRefl.addEventListener("click", function () {
      var res = addSrlReflection({
        stars: (document.getElementById("v18-p45-refl-stars") || {}).value,
        strategy: (document.getElementById("v18-p45-refl-strategy") || {}).value,
        nextStep: (document.getElementById("v18-p45-refl-next") || {}).value
      });
      if (!res.ok) { setMsg(res.error); return; }
      renderStudentSrlPanel();
      var m2 = document.getElementById("v18-p45-srl-msg");
      if (m2) m2.textContent = "振り返りを記録し、見方・考え方バッジを更新しました！";
    });
    var btnPrint = document.getElementById("v18-p45-srl-print");
    if (btnPrint) btnPrint.addEventListener("click", function () {
      openPrintPreview("わたしの学びサイクルシート（A4）", buildSrlCyclePrintHtml(computeSrlSummary(), { furigana: loadUdPrefs().furigana }));
    });
    var btnTts = document.getElementById("v18-p45-srl-tts");
    if (btnTts) btnTts.addEventListener("click", function () {
      var r = speakUdSummary();
      setMsg(r.ok ? ("読み上げを開始しました（速度 " + r.rate + "x）。") : r.error);
    });
    var btnUd = document.getElementById("v18-p45-srl-ud");
    if (btnUd) btnUd.addEventListener("click", openUdModal);
    if (panel.querySelectorAll) {
      var goBtns = panel.querySelectorAll(".v18-p45-go-mission");
      for (var j = 0; j < goBtns.length; j++) {
        goBtns[j].addEventListener("click", function (ev) {
          var b = ev.currentTarget || ev.target;
          var sub = b.getAttribute("data-sub") || "", unit = b.getAttribute("data-unit") || "", mid = b.getAttribute("data-mid") || "";
          setMsg(launchUnitStudyGuidance(sub, unit, mid) ? ("「" + unit + "」の学習へ移動しました。") : ("学習モードから「" + sub + " / " + unit + "」を選んで挑戦しましょう！"));
        });
      }
    }
    return true;
  }

  function renderTeacherMissionPanel() {
    if (typeof document === "undefined") return false;
    var existing = document.getElementById(TEACHER_PANEL_ID);
    if (!isTeacherUnlocked()) {
      clearTeacherMemory();
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return false;
    }
    var tcRoot = document.getElementById("v18-p39-teacher-dashboard");
    if (!tcRoot) return false;
    ensureStyles();
    var panel = existing;
    if (!panel) { panel = document.createElement("section"); panel.id = TEACHER_PANEL_ID; panel.className = "v18-p45-box"; tcRoot.appendChild(panel); }
    var weakUnits = [], analysis = null;
    if (SL.V18Phase44Pro && typeof SL.V18Phase44Pro.getCombinedClassRecords === "function" && typeof SL.V18Phase44Pro.analyzeClassDataset === "function") {
      try {
        var recs = SL.V18Phase44Pro.getCombinedClassRecords();
        if (recs && recs.length) { analysis = SL.V18Phase44Pro.analyzeClassDataset(recs, { anonymize: true }); weakUnits = (analysis && analysis.weakUnits) || []; }
      } catch (e) { void e; }
    }
    p45Clr(panel);
    var tcHd = p45Mk("div", { className: "v18-p45-title" });
    tcHd.appendChild(p45Mk("span", null, "【認証済教員】つまずき補充ミッション配布＆指導支援・所見下書き（Phase 45）"));
    tcHd.appendChild(p45Mk("span", { style: "font-size:12px;color:#fde68a;" }, "抽出つまずき単元: " + weakUnits.length + "件"));
    panel.appendChild(tcHd);
    var tcR1 = p45Mk("div", { className: "v18-p45-row" });
    tcR1.appendChild(p45Mk("input", { id: "v18-p45-tc-title", className: "v18-p45-input", value: "クラス補充ミッション", style: "width:190px;", placeholder: "ミッション名" }));
    tcR1.appendChild(p45Mk("input", { id: "v18-p45-tc-manual-sub", className: "v18-p45-input", placeholder: "手動追加時の教科", style: "width:130px;" }));
    tcR1.appendChild(p45Mk("input", { id: "v18-p45-tc-manual-unit", className: "v18-p45-input", placeholder: "手動追加時の単元名（未集約時）", style: "flex:1;min-width:170px;" }));
    tcR1.appendChild(p45Mk("input", { id: "v18-p45-tc-score", type: "number", value: "75", className: "v18-p45-input", style: "width:86px;", title: "目標点", attrs: { min: "40", max: "100" } }));
    tcR1.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-gen", className: "v18-p45-btn v18-p45-btn-pri" }, "補充ミッション生成"));
    panel.appendChild(tcR1);
    var tcR2 = p45Mk("div", { className: "v18-p45-row", style: "margin-top:8px;" });
    tcR2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-copy-code", className: "v18-p45-btn" }, "共有コードコピー"));
    tcR2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-dl-json", className: "v18-p45-btn" }, "JSON書き出し"));
    tcR2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-print-card", className: "v18-p45-btn v18-p45-btn-ok" }, "A4配布カード印刷"));
    var anonLb = p45Mk("label", { className: "v18-p45-chip" });
    anonLb.appendChild(p45Mk("input", { type: "checkbox", id: "v18-p45-tc-anon", checked: true }));
    anonLb.appendChild(p45Mk("span", null, " 匿名IDで所見下書き"));
    tcR2.appendChild(anonLb);
    tcR2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-shoken", className: "v18-p45-btn v18-p45-btn-warn" }, "所見・指導支援下書き"));
    tcR2.appendChild(p45Mk("button", { type: "button", id: "v18-p45-tc-csv", className: "v18-p45-btn" }, "所見下書きCSV"));
    panel.appendChild(tcR2);
    panel.appendChild(p45Mk("textarea", { id: "v18-p45-tc-code-out", className: "v18-p45-ta", style: "margin-top:8px;font-family:monospace;", readOnly: true, placeholder: "生成された共有コード（SLM45-...）がここに表示されます" }));
    panel.appendChild(p45Mk("div", { id: "v18-p45-tc-guidance-out", className: "v18-p45-card", style: "display:none;" }));
    panel.appendChild(p45Mk("div", { id: "v18-p45-tc-msg", style: "font-size:12px;color:#fde68a;margin-top:6px;" }));

    var msgEl = document.getElementById("v18-p45-tc-msg");
    function setMsg(t) { if (msgEl) msgEl.textContent = t; }
    var btnGen = document.getElementById("v18-p45-tc-gen");
    if (btnGen) btnGen.addEventListener("click", function () {
      var pack = buildMissionPackFromWeakUnits(weakUnits, {
        packTitle: (document.getElementById("v18-p45-tc-title") || {}).value,
        defaultSubject: (document.getElementById("v18-p45-tc-manual-sub") || {}).value || "全教科",
        manualUnit: (document.getElementById("v18-p45-tc-manual-unit") || {}).value || "",
        targetScore: Number((document.getElementById("v18-p45-tc-score") || {}).value) || 75
      });
      var enc = encodeMissionCode(pack);
      if (!enc.ok) { setMsg(enc.error); return; }
      teacherMemory.lastMissionPack = pack; teacherMemory.lastMissionCode = enc.code;
      var ta = document.getElementById("v18-p45-tc-code-out"); if (ta) ta.value = enc.code;
      setMsg("補充ミッション（" + enc.count + "単元）を生成しました。共有コードまたはA4カードで配布できます。");
    });
    var btnCopy = document.getElementById("v18-p45-tc-copy-code");
    if (btnCopy) btnCopy.addEventListener("click", function () {
      if (!teacherMemory.lastMissionCode) { setMsg("先に「補充ミッション生成」を押してください。"); return; }
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(teacherMemory.lastMissionCode).then(function () { setMsg("共有コードをクリップボードへコピーしました。"); }, function () { setMsg("上の枠から手動コピーしてください。"); });
      } else setMsg("上の枠から共有コードを選択してコピーしてください。");
    });
    var btnJson = document.getElementById("v18-p45-tc-dl-json");
    if (btnJson) btnJson.addEventListener("click", function () {
      if (!teacherMemory.lastMissionPack) { setMsg("先に「補充ミッション生成」を押してください。"); return; }
      triggerTextDownload("star_lineage_mission_" + formatDateYmd(nowMs()) + ".json", JSON.stringify(teacherMemory.lastMissionPack, null, 2), "application/json;charset=utf-8");
      setMsg("補充ミッションJSONを書き出しました。");
    });
    var btnCard = document.getElementById("v18-p45-tc-print-card");
    if (btnCard) btnCard.addEventListener("click", function () {
      if (!teacherMemory.lastMissionPack) { setMsg("先に「補充ミッション生成」を押してください。"); return; }
      openPrintPreview("補充ミッション配布カード（A4）", buildMissionCardPrintHtml(teacherMemory.lastMissionPack, teacherMemory.lastMissionCode, { furigana: true }));
    });
    var btnShoken = document.getElementById("v18-p45-tc-shoken");
    if (btnShoken) btnShoken.addEventListener("click", function () {
      var anon = !!(document.getElementById("v18-p45-tc-anon") || {}).checked, curAn = analysis;
      if (SL.V18Phase44Pro && typeof SL.V18Phase44Pro.getCombinedClassRecords === "function") {
        try { var r2 = SL.V18Phase44Pro.getCombinedClassRecords(); if (r2 && r2.length) curAn = SL.V18Phase44Pro.analyzeClassDataset(r2, { anonymize: anon }); } catch (e) { void e; }
      }
      var drafts = buildTeacherGuidanceDrafts(curAn, { anonymize: anon });
      teacherMemory.lastGuidanceDrafts = drafts;
      var outEl = document.getElementById("v18-p45-tc-guidance-out");
      if (outEl) {
        outEl.style.display = "block";
        p45Clr(outEl);
        outEl.appendChild(p45Mk("strong", null, "■ 授業補充ポイント"));
        var ul1 = p45Mk("ul", { style: "margin:4px 0 8px;padding-left:18px;font-size:12px;" });
        if (drafts.unitGuides.length) {
          drafts.unitGuides.forEach(function (u) {
            var li = p45Mk("li");
            li.appendChild(p45Mk("strong", null, (u.subject || "") + " / " + (u.unit || "")));
            li.appendChild(p45Mk("span", null, "（平均 " + u.avgScore + "点）：" + (u.lessonPoint || "") + " " + (u.questionExample || "")));
            ul1.appendChild(li);
          });
        } else {
          ul1.appendChild(p45Mk("li", null, "クラス集約データを読み込むと単元別の補充指導ポイントが表示されます。"));
        }
        outEl.appendChild(ul1);
        outEl.appendChild(p45Mk("strong", null, "■ 個別声かけ・所見下書き（" + (anon ? "匿名" : "実名") + "）"));
        var ul2 = p45Mk("ul", { style: "margin:4px 0 0;padding-left:18px;font-size:12px;" });
        var sList = drafts.studentDrafts.slice(0, 8);
        if (sList.length) {
          sList.forEach(function (stItem) {
            var li = p45Mk("li");
            li.appendChild(p45Mk("strong", null, stItem.displayName || ""));
            li.appendChild(p45Mk("span", null, "（" + (stItem.level || "") + "・平均" + stItem.avgScore + "点）：" + (stItem.shokenDraft || "")));
            ul2.appendChild(li);
          });
        } else {
          ul2.appendChild(p45Mk("li", null, "対象児童生徒データがありません。"));
        }
        outEl.appendChild(ul2);
      }
      setMsg("指導支援ポイントと所見下書きを生成しました（再ロック時にメモリから自動消去されます）。");
    });
    var btnCsv = document.getElementById("v18-p45-tc-csv");
    if (btnCsv) btnCsv.addEventListener("click", function () {
      if (!teacherMemory.lastGuidanceDrafts) { setMsg("先に「所見・指導支援下書き」を押してください。"); return; }
      triggerTextDownload("star_lineage_shoken_draft_" + formatDateYmd(nowMs()) + ".csv", buildGuidanceShokenCsv(teacherMemory.lastGuidanceDrafts), "text/csv;charset=utf-8");
      setMsg("BOM付CSV（Excel対応）を出力しました。");
    });
    return true;
  }

  function closeUdModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(UD_MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function openUdModal() {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles(); closeUdModal();
    var prefs = loadUdPrefs(), audit = runRuntimeSelfAudit();
    var ov = document.createElement("div");
    ov.id = UD_MODAL_ID; ov.className = "v18-p45-modal-ov";
    var udCard = p45Mk("div", { className: "v18-p45-modal-card", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "まなびやすさ設定" } });
    var udHd = p45Mk("div", { className: "v18-p45-title" });
    udHd.appendChild(p45Mk("span", null, "まなびやすさ（UD・アクセシビリティ）設定"));
    udHd.appendChild(p45Mk("button", { type: "button", id: "v18-p45-ud-close", className: "v18-p45-btn" }, "閉じる"));
    udCard.appendChild(udHd);
    var udBox = p45Mk("div", { className: "v18-p45-card" });
    function mkSelRow(label, id, curVal, opts, mt) {
      var r = p45Mk("div", { className: "v18-p45-row", style: "justify-content:space-between;" + (mt ? "margin-top:8px;" : "") });
      r.appendChild(p45Mk("span", null, label));
      var sel = p45Mk("select", { id: id, className: "v18-p45-select" });
      opts.forEach(function (o) { sel.appendChild(p45Mk("option", { value: o.v, selected: String(curVal) === o.v }, o.t)); });
      sel.value = String(curVal);
      r.appendChild(sel);
      return r;
    }
    udBox.appendChild(mkSelRow("文字の大きさ", "v18-p45-ud-font", prefs.fontScale || "normal", [
      { v: "normal", t: "標準 (100%)" }, { v: "lg", t: "大きめ (112%)" }, { v: "xl", t: "特大 (124%)" }
    ], false));
    udBox.appendChild(mkSelRow("配色・見やすさ", "v18-p45-ud-contrast", prefs.contrast || "normal", [
      { v: "normal", t: "標準配色" }, { v: "high", t: "ハイコントラスト" }, { v: "cvd", t: "色覚多様性配慮（CUD）" }
    ], true));
    udBox.appendChild(mkSelRow("音声読み上げ速度", "v18-p45-ud-rate", String(prefs.ttsRate || 1), [
      { v: "0.75", t: "ゆっくり (0.75x)" }, { v: "1", t: "ふつう (1.0x)" }, { v: "1.25", t: "はやめ (1.25x)" }
    ], true));
    var chkRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:10px;" });
    [
      { id: "v18-p45-ud-motion", on: !!prefs.reducedMotion, t: " 動きを軽減（省電力連動）" },
      { id: "v18-p45-ud-focus", on: !!prefs.focusRing, t: " キーボード枠強調" },
      { id: "v18-p45-ud-furi", on: !!prefs.furigana, t: " やさしい表記（ふりがな）" }
    ].forEach(function (c) {
      var lb = p45Mk("label", { className: "v18-p45-chip" });
      lb.appendChild(p45Mk("input", { type: "checkbox", id: c.id, checked: c.on }));
      lb.appendChild(p45Mk("span", null, c.t));
      chkRow.appendChild(lb);
    });
    udBox.appendChild(chkRow);
    udCard.appendChild(udBox);
    var actRow = p45Mk("div", { className: "v18-p45-row", style: "margin-top:10px;" });
    actRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-ud-save", className: "v18-p45-btn v18-p45-btn-pri" }, "設定を適用"));
    actRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-ud-speak", className: "v18-p45-btn v18-p45-btn-ok" }, "テスト読み上げ"));
    actRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-ud-stop", className: "v18-p45-btn" }, "読み上げ停止"));
    actRow.appendChild(p45Mk("button", { type: "button", id: "v18-p45-ud-reset", className: "v18-p45-btn" }, "初期値に戻す"));
    udCard.appendChild(actRow);
    var audBox = p45Mk("div", { className: "v18-p45-card", style: "font-size:12px;" });
    audBox.appendChild(p45Mk("strong", null, "端末セルフ監査：" + (audit.ok ? "正常 (ALL OK)" : "確認あり")));
    audBox.appendChild(p45Mk("span", null, "（ショートカット: Alt+U）"));
    udCard.appendChild(audBox);
    udCard.appendChild(p45Mk("div", { id: "v18-p45-ud-msg", style: "font-size:12px;color:#fde68a;margin-top:6px;" }));
    ov.appendChild(udCard);
    document.body.appendChild(ov);
    var msgEl = document.getElementById("v18-p45-ud-msg");
    function setMsg(t) { if (msgEl) msgEl.textContent = t; }
    var bClose = document.getElementById("v18-p45-ud-close"); if (bClose) bClose.addEventListener("click", closeUdModal);
    var bSave = document.getElementById("v18-p45-ud-save");
    if (bSave) bSave.addEventListener("click", function () {
      setUdPrefs({
        fontScale: (document.getElementById("v18-p45-ud-font") || {}).value,
        contrast: (document.getElementById("v18-p45-ud-contrast") || {}).value,
        ttsRate: Number((document.getElementById("v18-p45-ud-rate") || {}).value) || 1.0,
        reducedMotion: !!(document.getElementById("v18-p45-ud-motion") || {}).checked,
        focusRing: !!(document.getElementById("v18-p45-ud-focus") || {}).checked,
        furigana: !!(document.getElementById("v18-p45-ud-furi") || {}).checked
      });
      renderStudentSrlPanel(); setMsg("まなびやすさ設定を保存・適用しました。");
    });
    var bSpeak = document.getElementById("v18-p45-ud-speak");
    if (bSpeak) bSpeak.addEventListener("click", function () {
      var r = speakUdSummary("読み上げテストです。まなびやすさ設定が有効になっています。");
      setMsg(r.ok ? ("読み上げテスト中（" + r.rate + "x）") : r.error);
    });
    var bStop = document.getElementById("v18-p45-ud-stop");
    if (bStop) bStop.addEventListener("click", function () { stopUdSpeech(); setMsg("読み上げを停止しました。"); });
    var bReset = document.getElementById("v18-p45-ud-reset");
    if (bReset) bReset.addEventListener("click", function () { setUdPrefs(DEFAULT_UD_PREFS); openUdModal(); });
    return true;
  }

  function ensureUdQuickButton() {
    if (typeof document === "undefined" || !document.body || document.getElementById(UD_FAB_ID)) return;
    var btn = document.createElement("button");
    btn.id = UD_FAB_ID; btn.type = "button"; btn.setAttribute("aria-label", "まなびやすさUD設定を開く"); btn.textContent = "UD設定";
    btn.addEventListener("click", openUdModal); document.body.appendChild(btn);
  }

  var syncTimer = 0;
  function scheduleMountSync() {
    if (syncTimer) return;
    syncTimer = setTimeout(function () { syncTimer = 0; renderStudentSrlPanel(); renderTeacherMissionPanel(); }, 180);
  }
  function isEditableTarget(el) {
    if (!el || !el.tagName) return false;
    var tag = String(el.tagName).toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!el.isContentEditable;
  }
  function handleKeyDown(ev) {
    if (!ev || typeof document === "undefined") return;
    if (ev.altKey && (ev.key === "u" || ev.key === "U")) {
      if (document.getElementById(UD_MODAL_ID)) closeUdModal(); else openUdModal();
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      return;
    }
    if (ev.key !== "Escape" || isEditableTarget(ev.target || document.activeElement)) return;
    if (document.getElementById(PRINT_OV_ID)) { closePrintOverlay(); if (typeof ev.stopPropagation === "function") ev.stopPropagation(); return; }
    if (document.getElementById(UD_MODAL_ID)) { closeUdModal(); stopUdSpeech(); if (typeof ev.stopPropagation === "function") ev.stopPropagation(); }
  }
  function handleVisibilityChange() { if (typeof document !== "undefined" && document.hidden) stopUdSpeech(); }

  function installHooks() {
    ensureStyles(); applyUdPrefs(); ensureUdQuickButton(); installSaveTransferDeepMergeHook(); installPerfDiagnosticsExtension();
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("keydown", handleKeyDown, true);
      document.addEventListener("visibilitychange", handleVisibilityChange, false);
    }
    if (typeof W.addEventListener === "function") {
      W.addEventListener("storage", function (ev) { if (!ev || !ev.key || ev.key.indexOf("sl_v18_") === 0) { applyUdPrefs(); scheduleMountSync(); } }, false);
    }
    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body) {
      var obs = new MutationObserver(function () {
        var hasPf = !!document.getElementById("v18-p39-portfolio-root"), hasTc = !!document.getElementById("v18-p39-teacher-dashboard");
        var needPf = hasPf && !document.getElementById(SRL_PANEL_ID), unlocked = isTeacherUnlocked(), hasTcPanel = !!document.getElementById(TEACHER_PANEL_ID);
        if (needPf || (hasTc && unlocked && !hasTcPanel) || (!unlocked && hasTcPanel)) scheduleMountSync();
      });
      try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) { void e; }
    }
    scheduleMountSync();
  }

  SL.V18Phase45Pro = {
    _ver: 1, SRL_KEY: SRL_KEY, UD_KEY: UD_KEY, MIKATA_ASPECTS: MIKATA_ASPECTS, esc: esc, isTeacherUnlocked: isTeacherUnlocked,
    buildMissionPackFromWeakUnits: buildMissionPackFromWeakUnits, encodeMissionCode: encodeMissionCode, decodeMissionCode: decodeMissionCode,
    buildMissionCardPrintHtml: buildMissionCardPrintHtml, buildTeacherGuidanceDrafts: buildTeacherGuidanceDrafts,
    buildGuidanceShokenCsv: buildGuidanceShokenCsv, clearTeacherMemory: clearTeacherMemory,
    getTeacherMemoryState: function () { return { hasMission: !!teacherMemory.lastMissionPack, hasCode: !!teacherMemory.lastMissionCode, hasDrafts: !!teacherMemory.lastGuidanceDrafts }; },
    loadSrlState: loadSrlState, saveSrlState: saveSrlState, mergeSrlState: mergeSrlState,
    ingestMissionPackToStudent: ingestMissionPackToStudent, addSrlGoal: addSrlGoal, addSrlReflection: addSrlReflection,
    evaluateMissionProgress: evaluateMissionProgress, computeSrlSummary: computeSrlSummary, buildSrlCyclePrintHtml: buildSrlCyclePrintHtml,
    loadUdPrefs: loadUdPrefs, setUdPrefs: setUdPrefs, applyUdPrefs: applyUdPrefs, mergeUdPrefs: mergeUdPrefs,
    speakUdSummary: speakUdSummary, stopUdSpeech: stopUdSpeech, openUdModal: openUdModal, closeUdModal: closeUdModal,
    runRuntimeSelfAudit: runRuntimeSelfAudit, renderStudentSrlPanel: renderStudentSrlPanel, renderTeacherMissionPanel: renderTeacherMissionPanel,
    syncNow: function () { applyUdPrefs(); installSaveTransferDeepMergeHook(); installPerfDiagnosticsExtension(); renderStudentSrlPanel(); renderTeacherMissionPanel(); }
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installHooks, { once: true });
  } else {
    installHooks();
  }
})();
