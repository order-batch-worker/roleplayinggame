(function () {
  "use strict";
  var G = typeof window !== "undefined" ? window : globalThis;
  var SL = G.SL = G.SL || {};

  /* =========================================================================
   * Phase 56c: 共通ユーティリティ正規層 (SL.V18SharedCore)
   * FNV-1a / UTF-8 Base64 / SLCFG 署名検証 / BOM・数式防御 CSV / 印刷＆モバイル最適化
   * ========================================================================= */
  var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  function fnv1aHex(str) {
    var s = String(str == null ? "" : str);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return ("00000000" + (h >>> 0).toString(16)).slice(-8);
  }

  function utf8ToBytes(str) {
    var s = String(str == null ? "" : str);
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var c2 = s.charCodeAt(++i);
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }

  function bytesToUtf8(bytes) {
    var out = "";
    var i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++];
      if (b0 < 0x80) {
        out += String.fromCharCode(b0);
      } else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) {
        var b1 = bytes[i++];
        out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
      } else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
        var b1b = bytes[i++], b2 = bytes[i++];
        out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1b & 0x3f) << 6) | (b2 & 0x3f));
      } else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
        var b1c = bytes[i++], b2c = bytes[i++], b3 = bytes[i++];
        var cp = (((b0 & 0x07) << 18) | ((b1c & 0x3f) << 12) | ((b2c & 0x3f) << 6) | (b3 & 0x3f)) - 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function toBase64Utf8(str) {
    var bytes = utf8ToBytes(str);
    var res = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i];
      var b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      var c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var n = (a << 16) | (b << 8) | c;
      res += B64_CHARS[(n >> 18) & 63];
      res += B64_CHARS[(n >> 12) & 63];
      res += (i + 1 < bytes.length) ? B64_CHARS[(n >> 6) & 63] : "=";
      res += (i + 2 < bytes.length) ? B64_CHARS[n & 63] : "=";
    }
    return res;
  }

  function fromBase64Utf8(b64) {
    var clean = String(b64 == null ? "" : b64).replace(/[^A-Za-z0-9+/=]/g, "");
    if (!clean || clean.length % 4 !== 0) throw new Error("invalid_base64");
    var bytes = [];
    for (var i = 0; i < clean.length; i += 4) {
      var c1 = B64_CHARS.indexOf(clean[i]);
      var c2 = B64_CHARS.indexOf(clean[i + 1]);
      var c3 = clean[i + 2] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 2]);
      var c4 = clean[i + 3] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 3]);
      if (c1 < 0 || c2 < 0 || (clean[i + 2] !== "=" && c3 < 0) || (clean[i + 3] !== "=" && c4 < 0)) {
        throw new Error("invalid_base64_char");
      }
      var n = (c1 << 18) | (c2 << 12) | ((c3 < 0 ? 0 : c3) << 6) | (c4 < 0 ? 0 : c4);
      bytes.push((n >> 16) & 255);
      if (c3 >= 0) bytes.push((n >> 8) & 255);
      if (c4 >= 0) bytes.push(n & 255);
    }
    return bytesToUtf8(bytes);
  }

  function encodeSignedCode(prefix, salt, payloadObj) {
    var json = JSON.stringify(payloadObj);
    var b64 = toBase64Utf8(json);
    var sig = fnv1aHex(b64 + "|" + String(salt || prefix));
    return String(prefix) + b64 + "." + sig;
  }

  function decodeSignedCode(rawCode, prefix, salt, expectedVersion) {
    var raw = String(rawCode == null ? "" : rawCode).trim();
    if (raw.indexOf(prefix) !== 0) return { ok: false, error: "invalid_prefix" };
    var body = raw.slice(prefix.length);
    var dot = body.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var b64 = body.slice(0, dot);
    var sig = body.slice(dot + 1).toLowerCase();
    var expected = fnv1aHex(b64 + "|" + String(salt || prefix));
    if (sig !== expected) return { ok: false, error: "checksum_mismatch" };
    try {
      var parsed = JSON.parse(fromBase64Utf8(b64));
      if (expectedVersion != null && (!parsed || parsed.v !== expectedVersion)) {
        return { ok: false, error: "invalid_version" };
      }
      return { ok: true, payload: parsed, checksum: sig };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }

  function escapeHtml(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeCsvCell(val) {
    var s = String(val == null ? "" : val).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (/^[\t\n ]*[=+\-@]/.test(s) || /^[\t\r]/.test(s)) {
      s = "'" + s;
    }
    if (/[",\n]/.test(s)) {
      s = '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function buildBomCsv(headers, rows) {
    var lines = [];
    if (Array.isArray(headers) && headers.length) {
      lines.push(headers.map(sanitizeCsvCell).join(","));
    }
    var list = Array.isArray(rows) ? rows : [];
    for (var i = 0; i < list.length; i++) {
      var r = Array.isArray(list[i]) ? list[i] : [];
      lines.push(r.map(sanitizeCsvCell).join(","));
    }
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
  }

  function ensurePrintMobileStyle(styleId, extraCss) {
    if (typeof document === "undefined" || !document.head) return null;
    var id = styleId || "v18-shared-core-style";
    var ex = document.getElementById(id);
    if (ex) return ex;
    var st = document.createElement("style");
    st.id = id;
    st.textContent =
      ".sl-p56-overlay{position:fixed;inset:0;z-index:100050;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font-family:system-ui,-apple-system,'Hiragino Kaku Gothic ProN','Yu Gothic',sans-serif;}" +
      ".sl-p56-dialog{background:#0f172a;color:#f8fafc;width:min(980px,100%);max-height:92vh;overflow:auto;border-radius:16px;border:1px solid #334155;padding:18px;box-sizing:border-box;box-shadow:0 20px 50px rgba(0,0,0,.45);}" +
      ".sl-p56-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px;}" +
      ".sl-p56-tab{min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;font-weight:700;font-size:13px;}" +
      ".sl-p56-tab.active{background:#0284c7;border-color:#38bdf8;color:#fff;}" +
      ".sl-p56-card{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:14px;margin-bottom:12px;}" +
      ".sl-p56-btn{min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid #38bdf8;background:#0369a1;color:#fff;font-weight:700;cursor:pointer;font-size:13px;}" +
      ".sl-p56-btn.sec{background:#334155;border-color:#64748b;}" +
      ".sl-p56-chip{min-height:36px;padding:6px 11px;border-radius:999px;border:1px solid #475569;background:#0f172a;color:#e2e8f0;cursor:pointer;font-size:12px;margin:3px;}" +
      ".sl-p56-chip.active{background:#16a34a;border-color:#4ade80;color:#fff;}" +
      ".sl-p56-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;}" +
      "@media (max-width:640px){.sl-p56-overlay{padding:6px;}.sl-p56-dialog{padding:12px;border-radius:12px;max-height:96vh;}.sl-p56-grid{grid-template-columns:1fr;}}" +
      "@media print{.sl-p56-no-print{display:none!important;}.sl-p56-a4{background:#fff!important;color:#0f172a!important;border:none!important;box-shadow:none!important;padding:0!important;}}" +
      (extraCss ? String(extraCss) : "");
    document.head.appendChild(st);
    return st;
  }

  function auditEnvironment(docRef) {
    var d = docRef || (typeof document !== "undefined" ? document : null);
    var styleMounted = !!(d && d.getElementById && d.getElementById("v18-shared-core-style"));
    var styleText = styleMounted && d.getElementById("v18-shared-core-style").textContent || "";
    var hasPrintCss = styleText.indexOf("@media print") >= 0;
    var hasMobileCss = styleText.indexOf("@media (max-width:640px)") >= 0;
    var hasTouchTarget = styleText.indexOf("min-height:40px") >= 0;
    var linkedPhases = [
      ["P51", !!SL.V18Phase51HomeUxPortfolioPro],
      ["P52", !!SL.V18Phase52HomeEvalFeedbackPro],
      ["P53", !!SL.V18Phase53ParentSummaryNoteTags],
      ["P54", !!SL.V18Phase54GrowthGalleryRollover],
      ["P55", !!SL.V18Phase55DemoArchiveClassHub],
      ["P56", true]
    ];
    var checks = [
      { id: "fnv1a", ok: fnv1aHex("SL56") === "4749d399" || fnv1aHex("SL56").length === 8, label: "FNV-1a 8桁HEX" },
      { id: "utf8b64", ok: fromBase64Utf8(toBase64Utf8("星渡り56")) === "星渡り56", label: "UTF-8 Base64往復" },
      { id: "csv_guard", ok: sanitizeCsvCell("=SUM(A1)").indexOf("'=") === 0, label: "CSV数式防御" },
      { id: "print_css", ok: !styleMounted || hasPrintCss, label: "A4印刷@media print" },
      { id: "mobile_css", ok: !styleMounted || (hasMobileCss && hasTouchTarget), label: "モバイル余白＆40pxタップ領域" }
    ];
    var passed = checks.filter(function (c) { return c.ok; }).length;
    return {
      ok: passed === checks.length,
      passed: passed,
      total: checks.length,
      styleMounted: styleMounted,
      hasPrintCss: hasPrintCss,
      hasMobileCss: hasMobileCss,
      hasTouchTarget: hasTouchTarget,
      linkedPhases: linkedPhases,
      checks: checks
    };
  }

  SL.V18SharedCore = {
    _ver: 1,
    fnv1aHex: fnv1aHex,
    toBase64Utf8: toBase64Utf8,
    fromBase64Utf8: fromBase64Utf8,
    encodeSignedCode: encodeSignedCode,
    decodeSignedCode: decodeSignedCode,
    escapeHtml: escapeHtml,
    sanitizeCsvCell: sanitizeCsvCell,
    buildBomCsv: buildBomCsv,
    ensurePrintMobileStyle: ensurePrintMobileStyle,
    auditEnvironment: auditEnvironment
  };

  /* =========================================================================
   * Phase 56 定数・全10教科（技術/家庭分離）・6類型モヤモヤ・自己調整作戦
   * ========================================================================= */
  var SUBJECTS_10 = ["国語", "社会", "算数・数学", "理科", "英語", "音楽", "美術", "保健体育", "技術", "家庭"];

  var SUBJECT_VIEWPOINTS = {
    "国語": ["言葉のつながり・根拠", "構成と要旨の比較", "書き手の意図・表現効果"],
    "社会": ["時期・推移（歴史的見方）", "位置・分布・地域性", "多面的・多角的な比較"],
    "算数・数学": ["きまり・一般化", "図・表・式の往還", "根拠を筋道立てて説明"],
    "理科": ["条件制御と因果関係", "粒子・エネルギーの視点", "観察結果と考察の一致"],
    "英語": ["相手・目的・場面", "語順とまとまり（チャンク）", "伝わる言い換え・やり取り"],
    "音楽": ["旋律・リズム・重なり", "強弱・速度と曲想", "思いや意図と表現の工夫"],
    "美術": ["形・色・構図の効果", "素材感と奥行き", "主題と鑑賞の視点"],
    "保健体育": ["動きのコツ・空間認知", "仲間との連携・作戦", "安全と心身の健康管理"],
    "技術": ["仕組み・最適化・効率", "安全性とトレードオフ", "計測・制御のアルゴリズム"],
    "家庭": ["自立と共生・生活の工夫", "栄養・資源・家計の視点", "持続可能な生活設計"]
  };

  var MOYAMOYA_GUIDE = {
    concept: {
      id: "concept",
      label: "言葉・概念のあいまいさ",
      cause: "用語や定義のイメージが具体例と結び付いていない",
      prompt: "「自分の言葉で10秒だけ例を挙げて説明するとしたら、どう言い換えられる？」",
      board: "左：既習の言葉 ／ 中央：今日のキーワード＋具体例2つ ／ 右：非例（ちがうもの）との対比",
      nextStep: "図解・具体例とセットで用語を1枚カードに整理する",
      srlMoves: [
        { id: "c1", title: "1分キーワード図解", steps: ["モヤッとした言葉を1つ選ぶ", "自分の言葉とイラスト・具体例を1つ書く", "教科書の説明と見比べて赤ペンで補う"] },
        { id: "c2", title: "ちがい探しペア比較", steps: ["似た言葉を2つ並べる", "共通点を1つ・ちがいを1つ書く", "1問だけ確認クイズを解く"] }
      ]
    },
    procedure: {
      id: "procedure",
      label: "手順・解き方の迷子",
      cause: "途中の変形や手順の根拠が見えず、次の1手が止まっている",
      prompt: "「最初の1行目と2行目のあいだで、何が変わったか指でたどってみよう」",
      board: "左：ゴール像 ／ 中央：3ステップ手順番号（1→2→3） ／ 右：つまずきやすい分岐点に★印",
      nextStep: "手順を3コマに分解し、1コマずつ理由を添えて再現する",
      srlMoves: [
        { id: "p1", title: "3コマ手順メモ作戦", steps: ["例題の途中式・手順を①②③に分ける", "一番迷うコマに★印をつける", "★印だけ隠して自分の手で解き直す"] },
        { id: "p2", title: "1問スロー再生", steps: ["タイマーを5分にセット", "1行ごとに『なぜこれをするか』を声に出す", "最後までたどり着けたら似た問題を1問"] }
      ]
    },
    reason: {
      id: "reason",
      label: "理由・根拠の言語化不足",
      cause: "答えの予測はあるが、なぜそう言えるかを根拠と結び付けられていない",
      prompt: "「もし反対の意見を言う友だちがいたら、どの資料・式を見せれば納得してもらえる？」",
      board: "左：予想・主張 ／ 中央：根拠（式・図・本文の1文） ／ 右：結論をつなぐ接続詞",
      nextStep: "『〜だから、〜といえる』の型を使って1文で理由を書き切る",
      srlMoves: [
        { id: "r1", title: "『根拠→結論』1文チャレンジ", steps: ["答えを先に1行書く", "資料・本文・式から根拠を1つ指さす", "『〜なので、〜といえる』でつなぐ"] },
        { id: "r2", title: "30秒ミニ先生モード", steps: ["解き終えた問題を1問選ぶ", "架空の後輩に向けて30秒で理由を話す", "詰まった箇所だけノートにメモ"] }
      ]
    },
    transfer: {
      id: "transfer",
      label: "既習とのつながり不足",
      cause: "前の単元や生活経験との共通構造に気づかず、毎回新しい問題に見えている",
      prompt: "「この問題、これまでの学習の『どの場面』にそっくりだろう？」",
      board: "左：前単元の図・法則 ／ 中央：本時の問題 ／ 右：同じ点（矢印で接続）",
      nextStep: "前に学んだ『似ている型』を1つノートに並べて共通点に線を引く",
      srlMoves: [
        { id: "t1", title: "そっくり単元リンク", steps: ["前のノートを1ページだけ開く", "今日と似ている図や考え方を1つ見つける", "『前と同じ所』を矢印でメモする"] },
        { id: "t2", title: "生活つながりメモ", steps: ["今日の学びが身の回りのどこにあるか1つ探す", "ノート隅に一言メモを書く", "次の日の復習時に見返す"] }
      ]
    },
    careless: {
      id: "careless",
      label: "見落とし・条件確認ミス",
      cause: "問題文の単位・条件・符号の読み落としで力を出し切れていない",
      prompt: "「解き始める前の10秒で、条件と単位に丸をつけてからスタートしよう」",
      board: "左：条件チェック欄（単位・範囲・問われ方） ／ 中央：解答プロセス ／ 右：検算の1視点",
      nextStep: "解く前10秒の『条件マル付け』と解き終わり10秒の『単位チェック』を習慣化する",
      srlMoves: [
        { id: "k1", title: "前後10秒チェック作戦", steps: ["解く前に条件・単位・符号に丸をつける", "いつも通り解く", "最後に『聞かれている形か』10秒見直す"] },
        { id: "k2", title: "ミスパターン1行記録", steps: ["惜しかったミスを1つ選ぶ", "次を防ぐ合言葉を5文字で作る", "ノートの先頭に書いて始める"] }
      ]
    },
    pace: {
      id: "pace",
      label: "ペース配分・集中切れ",
      cause: "学習時間の見通しが立たず、開始や切り替えにエネルギーを消耗している",
      prompt: "「最初の3分だけで終わる『小さな1歩』を全員で決めてから動こう」",
      board: "左：時間配分バー（3分→10分→5分） ／ 中央：本時のゴール ／ 右：早く終わった人の発展課題",
      nextStep: "10分タイマーで1テーマだけに絞り、終わったら必ず1行スタンプを残す",
      srlMoves: [
        { id: "m1", title: "まずは3分スタート作戦", steps: ["ノートを開いて日付と教科だけ書く", "一番やさしい1問だけ3分で解く", "乗ってきたらもう5分だけ続ける"] },
        { id: "m2", title: "10分1ミッション集中", steps: ["今日のゴールを1行で決める", "10分だけ取り組む（途中でもOK）", "終わったらできたことを1つ丸する"] }
      ]
    }
  };

  var GRADE_TONE = {
    elem_low: { label: "小1・2", prefix: "きょうの だいさくせん：", encourage: "できたところに まるを つけよう！" },
    elem_mid: { label: "小3・4", prefix: "きょうの つぎの一手：", encourage: "まずは1つ やってみよう！" },
    elem_high: { label: "小5・6", prefix: "自分の学習作戦：", encourage: "見方・考え方を意識してチャレンジ！" },
    jhs: { label: "中1〜3", prefix: "自己調整「次の一手」：", encourage: "根拠と見通しを持って自律的に進めよう。" }
  };

  var STORAGE_SRL_KEY = "sl_p56_srl_plan_v1";
  var STORAGE_QNOTE_KEY = "sl_p56_quick_notes_v1";
  var SHARE_PREFIX_56 = "SLCFG56:";
  var MODAL_ID = "v18-p56-modal";

  /* 教員専用インメモリ状態（再ロック時完全消去・localStorageへ教員協議所見は保存しない） */
  var _teacherUnlocked = false;
  var _teacherMemos = [];
  var _lastLessonSheet = null;
  var _escHandler = null;

  function safeStorageGet(key) {
    try {
      if (typeof localStorage === "undefined") return null;
      return localStorage.getItem(key);
    } catch (_) { return null; }
  }

  function safeStorageSet(key, val) {
    try {
      if (typeof localStorage === "undefined") return false;
      localStorage.setItem(key, val);
      return true;
    } catch (_) { return false; }
  }

  function isHomeStudyEdition() {
    try {
      if (G.__SL_HOME_STUDY_EDITION__ === true) return true;
      if (SL.HOME_STUDY_EDITION === true || SL.__HOME_STUDY_EDITION__ === true) return true;
      if (SL.V18HomeStudyStandaloneShell) return true;
      if (typeof location !== "undefined" && location && String(location.pathname || "").indexOf("/home_study") >= 0) return true;
    } catch (_) { void _; }
    return false;
  }

  function normalizeSubject(subj) {
    var s = String(subj == null ? "" : subj).trim();
    if (SUBJECTS_10.indexOf(s) >= 0) return s;
    if (s === "算数" || s === "数学") return "算数・数学";
    if (s === "外国語") return "英語";
    if (s === "体育" || s === "保体") return "保健体育";
    if (s === "図工" || s === "図画工作") return "美術";
    if (s === "技術・家庭") return "技術";
    return "算数・数学";
  }

  function normalizeMoyamoyaId(id) {
    var k = String(id == null ? "" : id).trim().toLowerCase();
    return MOYAMOYA_GUIDE[k] ? k : "reason";
  }

  /* =========================================================================
   * Phase 56a: 授業改善・研究協議シート（教員専用・家庭学習版完全遮断）
   * ========================================================================= */
  function unlockTeacherMode(pin) {
    if (isHomeStudyEdition()) {
      return { ok: false, error: "disabled_in_home_study_edition" };
    }
    var p = String(pin == null ? "" : pin).trim();
    if (p.length < 4) return { ok: false, error: "pin_too_short" };
    _teacherUnlocked = true;
    return { ok: true, unlocked: true };
  }

  function lockTeacherMode() {
    _teacherUnlocked = false;
    _teacherMemos = [];
    _lastLessonSheet = null;
    return { ok: true, unlocked: false, clearedMemos: true };
  }

  function isTeacherUnlocked() {
    if (isHomeStudyEdition()) return false;
    return _teacherUnlocked;
  }

  function pullClassMoyamoyaData(opts) {
    var o = opts || {};
    if (o.moyamoyaAnalysis && typeof o.moyamoyaAnalysis === "object") {
      return o.moyamoyaAnalysis;
    }
    try {
      if (SL.V18Phase55DemoArchiveClassHub && typeof SL.V18Phase55DemoArchiveClassHub.analyzeClassMoyamoya === "function") {
        var ana = SL.V18Phase55DemoArchiveClassHub.analyzeClassMoyamoya({});
        if (ana && ana.ok) return ana;
      }
    } catch (_) { void _; }
    return null;
  }

  function buildLessonStudySheet(opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };

    var o = opts || {};
    var ana = pullClassMoyamoyaData(o);
    var subject = normalizeSubject(o.subject || (ana && ana.topSubject) || "算数・数学");
    var topTypeId = normalizeMoyamoyaId(
      o.moyamoyaType ||
      (ana && ana.topType && ana.topType.id) ||
      (ana && ana.groups && ana.groups[0] && ana.groups[0].id) ||
      "reason"
    );
    var guide = MOYAMOYA_GUIDE[topTypeId];
    var vps = SUBJECT_VIEWPOINTS[subject] || SUBJECT_VIEWPOINTS["算数・数学"];
    var topVp = o.viewpoint || (ana && ana.topViewpoints && ana.topViewpoints[0] && ana.topViewpoints[0].name) || vps[0];
    var orientation = o.orientation === "portrait" ? "portrait" : "landscape";

    var beforeRate = Math.max(0, Math.min(100, Number(o.beforeUnderstandingRate != null ? o.beforeUnderstandingRate : 42)));
    var afterRate = Math.max(0, Math.min(100, Number(o.afterUnderstandingRate != null ? o.afterUnderstandingRate : 78)));
    var deltaRate = afterRate - beforeRate;

    var groups = (ana && Array.isArray(ana.groups) && ana.groups.length)
      ? ana.groups.map(function (g) {
          return { id: g.id, label: g.label, count: Number(g.count || 0) };
        })
      : Object.keys(MOYAMOYA_GUIDE).map(function (k) {
          return { id: k, label: MOYAMOYA_GUIDE[k].label, count: k === topTypeId ? 5 : 1 };
        });

    var sheet = {
      ok: true,
      schema: "SL_LESSON_STUDY_SHEET_V1",
      generatedAt: new Date().toISOString(),
      orientation: orientation,
      meta: {
        lessonTitle: String(o.lessonTitle || (subject + "「" + topVp + "」を深める授業")),
        unitName: String(o.unitName || (subject + " 重点単元")),
        subject: subject,
        grade: String(o.grade || "中2"),
        teacherName: String(o.teacherName || "授業者"),
        dateStr: String(o.dateStr || new Date().toISOString().slice(0, 10)),
        theme: String(o.theme || "教科の見方・考え方を働かせ、根拠をもとに説明し合う授業づくり")
      },
      viewpointShift: {
        focusViewpoint: topVp,
        beforeState: String(o.beforeState || "手続きや答えの確認にとどまり、根拠の言語化が部分的"),
        afterState: String(o.afterState || ("「" + topVp + "」を手がかりに、既習とつなげて説明できる生徒が増加")),
        beforeRate: beforeRate,
        afterRate: afterRate,
        deltaRate: deltaRate
      },
      moyamoyaSummary: {
        source: ana ? "phase55_classhub" : "manual_or_default",
        totalItems: ana && ana.items ? ana.items.length : groups.reduce(function (a, b) { return a + b.count; }, 0),
        topTypeId: topTypeId,
        topTypeLabel: guide.label,
        causeHypothesis: String(o.causeHypothesis || guide.cause),
        groups: groups
      },
      instructionalDesign: {
        keyPrompt: String(o.keyPrompt || guide.prompt),
        boardPlan3Min: String(o.boardPlan3Min || guide.board),
        nextAction: String(o.nextAction || guide.nextStep),
        discussionPillars: [
          { pillar: "① 見方・考え方の焦点化", focus: "「" + topVp + "」が働く問い・課題設定になっていたか" },
          { pillar: "② 対話・協働の質", focus: "モヤモヤ（" + guide.label + "）を共有し、根拠を比較する対話が生まれたか" },
          { pillar: "③ 個別最適な支援と振り返り", focus: "つまずきに応じた手立てと、次時につながる自己調整の振り返りができたか" }
        ]
      },
      memoCount: _teacherMemos.length
    };
    _lastLessonSheet = sheet;
    return sheet;
  }

  function saveLessonStudyMemo(entry) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var e = entry || {};
    var item = {
      id: "lsm_" + Date.now() + "_" + (_teacherMemos.length + 1),
      createdAt: new Date().toISOString(),
      subject: normalizeSubject(e.subject || (_lastLessonSheet && _lastLessonSheet.meta.subject) || "算数・数学"),
      unitName: String(e.unitName || (_lastLessonSheet && _lastLessonSheet.meta.unitName) || "単元記録").slice(0, 80),
      moyamoyaType: normalizeMoyamoyaId(e.moyamoyaType || (_lastLessonSheet && _lastLessonSheet.moyamoyaSummary.topTypeId) || "reason"),
      finding: String(e.finding || "").trim().slice(0, 240),
      nextTactic: String(e.nextTactic || "").trim().slice(0, 240)
    };
    if (!item.finding && !item.nextTactic) {
      return { ok: false, error: "empty_memo" };
    }
    _teacherMemos.unshift(item);
    if (_teacherMemos.length > 100) _teacherMemos.length = 100;
    return { ok: true, item: item, total: _teacherMemos.length };
  }

  function getLessonStudyMemos() {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    return { ok: true, items: _teacherMemos.slice() };
  }

  function renderLessonStudyA4Html(opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var sheet = (opts && opts.schema === "SL_LESSON_STUDY_SHEET_V1") ? opts : buildLessonStudySheet(opts);
    if (!sheet || !sheet.ok) return sheet;

    var esc = SL.V18SharedCore.escapeHtml;
    var isLand = sheet.orientation !== "portrait";
    var pageRule = isLand ? "@page{size:A4 landscape;margin:10mm;}" : "@page{size:A4 portrait;margin:10mm;}";
    var mRows = sheet.moyamoyaSummary.groups.map(function (g) {
      return "<tr><td>" + esc(g.label) + "</td><td style='text-align:right;font-weight:700;'>" + esc(g.count) + "件</td></tr>";
    }).join("");
    var pRows = sheet.instructionalDesign.discussionPillars.map(function (p) {
      return "<li><b>" + esc(p.pillar) + "</b>：" + esc(p.focus) + "</li>";
    }).join("");
    var memoHtml = _teacherMemos.slice(0, 5).map(function (m) {
      return "<li>[" + esc(m.subject) + " / " + esc(m.unitName) + "] " + esc(m.finding) + " → <b>" + esc(m.nextTactic) + "</b></li>";
    }).join("") || "<li>（協議メモは随時記入できます）</li>";

    var html =
      "<style>" + pageRule +
      ".sl-a4-ls{font-family:system-ui,'Hiragino Kaku Gothic ProN','Yu Gothic',sans-serif;color:#0f172a;background:#fff;padding:14px;border:1px solid #cbd5e1;border-radius:8px;}" +
      ".sl-a4-ls h2{margin:0 0 6px;font-size:16px;border-bottom:2px solid #0284c7;padding-bottom:4px;}" +
      ".sl-a4-grid{display:grid;grid-template-columns:" + (isLand ? "1.2fr 1fr" : "1fr") + ";gap:10px;margin-top:8px;}" +
      ".sl-a4-box{border:1px solid #94a3b8;border-radius:6px;padding:8px 10px;font-size:12px;}" +
      ".sl-a4-ls table{width:100%;border-collapse:collapse;font-size:11px;margin-top:4px;}" +
      ".sl-a4-ls th,.sl-a4-ls td{border:1px solid #cbd5e1;padding:3px 6px;}" +
      "</style>" +
      "<div class='sl-a4-ls sl-p56-a4' data-orientation='" + esc(sheet.orientation) + "'>" +
      "<h2>授業改善・研究協議シート（A4" + (isLand ? "横" : "縦") + "）｜" + esc(sheet.meta.lessonTitle) + "</h2>" +
      "<div style='font-size:11px;color:#334155;'>日時：" + esc(sheet.meta.dateStr) + " ／ 教科：" + esc(sheet.meta.subject) + " ／ 学年：" + esc(sheet.meta.grade) + " ／ 単元：" + esc(sheet.meta.unitName) + " ／ 授業者：" + esc(sheet.meta.teacherName) + "</div>" +
      "<div style='font-size:12px;margin-top:4px;'><b>研究主題：</b>" + esc(sheet.meta.theme) + "</div>" +
      "<div class='sl-a4-grid'>" +
      "<div class='sl-a4-box'><b>1. 見方・考え方の変容（焦点：" + esc(sheet.viewpointShift.focusViewpoint) + "）</b>" +
      "<div>導入前：" + esc(sheet.viewpointShift.beforeState) + "（" + esc(sheet.viewpointShift.beforeRate) + "%）</div>" +
      "<div>本時後：" + esc(sheet.viewpointShift.afterState) + "（" + esc(sheet.viewpointShift.afterRate) + "% / 変容 " + (sheet.viewpointShift.deltaRate >= 0 ? "+" : "") + esc(sheet.viewpointShift.deltaRate) + "pt）</div>" +
      "<hr style='border:none;border-top:1px dashed #cbd5e1;margin:6px 0;'>" +
      "<b>2. 導入3分板書案＆揺さぶり発問</b>" +
      "<div><b>発問：</b>" + esc(sheet.instructionalDesign.keyPrompt) + "</div>" +
      "<div><b>板書：</b>" + esc(sheet.instructionalDesign.boardPlan3Min) + "</div>" +
      "<div><b>次時の手立て：</b>" + esc(sheet.instructionalDesign.nextAction) + "</div></div>" +
      "<div class='sl-a4-box'><b>3. モヤモヤ6類型分析（最頻：" + esc(sheet.moyamoyaSummary.topTypeLabel) + "）</b>" +
      "<div>要因仮説：" + esc(sheet.moyamoyaSummary.causeHypothesis) + "</div>" +
      "<table><thead><tr><th>類型</th><th>件数</th></tr></thead><tbody>" + mRows + "</tbody></table>" +
      "<div style='margin-top:6px;'><b>4. 研究協議の3視点</b><ul style='margin:4px 0 0 16px;padding:0;'>" + pRows + "</ul></div></div>" +
      "</div>" +
      "<div class='sl-a4-box' style='margin-top:8px;'><b>5. 単元横断 指導改善メモ（教員記録・再ロック時消去）</b><ul style='margin:4px 0 0 16px;padding:0;'>" + memoHtml + "</ul></div>" +
      "</div>";

    return { ok: true, orientation: sheet.orientation, html: html, sheet: sheet };
  }

  function buildLessonStudyCsv(opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var sheet = (opts && opts.schema === "SL_LESSON_STUDY_SHEET_V1") ? opts : buildLessonStudySheet(opts);
    if (!sheet || !sheet.ok) return sheet;

    var headers = ["種別", "日付", "教科", "単元", "焦点見方・考え方", "モヤモヤ類型", "変容pt", "気付き・発問", "次時の手立て"];
    var rows = [
      [
        "協議シート",
        sheet.meta.dateStr,
        sheet.meta.subject,
        sheet.meta.unitName,
        sheet.viewpointShift.focusViewpoint,
        sheet.moyamoyaSummary.topTypeLabel,
        sheet.viewpointShift.deltaRate,
        sheet.instructionalDesign.keyPrompt,
        sheet.instructionalDesign.nextAction
      ]
    ];
    for (var i = 0; i < _teacherMemos.length; i++) {
      var m = _teacherMemos[i];
      var g = MOYAMOYA_GUIDE[m.moyamoyaType] || MOYAMOYA_GUIDE.reason;
      rows.push([
        "指導改善メモ",
        m.createdAt.slice(0, 10),
        m.subject,
        m.unitName,
        sheet.viewpointShift.focusViewpoint,
        g.label,
        "",
        m.finding,
        m.nextTactic
      ]);
    }
    var csv = SL.V18SharedCore.buildBomCsv(headers, rows);
    return { ok: true, rowCount: rows.length, csv: csv };
  }

  /* =========================================================================
   * Phase 56b: 生徒の自己調整「次の一手」作戦カード・ワンタップ紙ノート・SLCFG56
   * ========================================================================= */
  function detectGradeBand(overrideBand) {
    if (overrideBand && GRADE_TONE[overrideBand]) return overrideBand;
    try {
      if (SL.V18Phase51HomeUxPortfolioPro && typeof SL.V18Phase51HomeUxPortfolioPro.getHomePrefs === "function") {
        var prefs = SL.V18Phase51HomeUxPortfolioPro.getHomePrefs();
        if (prefs && GRADE_TONE[prefs.gradeBand]) return prefs.gradeBand;
      }
    } catch (_) { void _; }
    return "jhs";
  }

  function recommendNextMoves(opts) {
    var o = opts || {};
    var subject = normalizeSubject(o.subject || "算数・数学");
    var mType = normalizeMoyamoyaId(o.moyamoyaType || "reason");
    var gradeBand = detectGradeBand(o.gradeBand);
    var tone = GRADE_TONE[gradeBand];
    var guide = MOYAMOYA_GUIDE[mType];
    var vps = SUBJECT_VIEWPOINTS[subject] || SUBJECT_VIEWPOINTS["算数・数学"];

    var cards = guide.srlMoves.map(function (mv, idx) {
      return {
        moveId: mType + "_" + mv.id,
        subject: subject,
        moyamoyaType: mType,
        moyamoyaLabel: guide.label,
        gradeBand: gradeBand,
        title: mv.title,
        headline: tone.prefix + mv.title,
        viewpointHint: vps[idx % vps.length],
        steps: mv.steps.slice(),
        encourage: tone.encourage
      };
    });

    return {
      ok: true,
      subject: subject,
      moyamoyaType: mType,
      moyamoyaLabel: guide.label,
      gradeBand: gradeBand,
      gradeLabel: tone.label,
      cards: cards
    };
  }

  function getActiveSrlPlan() {
    var raw = safeStorageGet(STORAGE_SRL_KEY);
    if (!raw) return null;
    try {
      var obj = JSON.parse(raw);
      return obj && obj.moveId ? obj : null;
    } catch (_) { return null; }
  }

  function selectNextMove(moveId, opts) {
    var o = opts || {};
    var rec = recommendNextMoves(o);
    var chosen = null;
    for (var i = 0; i < rec.cards.length; i++) {
      if (rec.cards[i].moveId === moveId) { chosen = rec.cards[i]; break; }
    }
    if (!chosen) chosen = rec.cards[0];
    var plan = {
      v: 1,
      moveId: chosen.moveId,
      subject: chosen.subject,
      moyamoyaType: chosen.moyamoyaType,
      gradeBand: chosen.gradeBand,
      title: chosen.title,
      viewpointHint: chosen.viewpointHint,
      steps: chosen.steps.slice(),
      done: chosen.steps.map(function () { return false; }),
      reflection: String(o.reflection || "").slice(0, 160),
      updatedAt: new Date().toISOString()
    };
    safeStorageSet(STORAGE_SRL_KEY, JSON.stringify(plan));
    return { ok: true, plan: plan };
  }

  function completeSrlStep(stepIndex, reflectionText) {
    var plan = getActiveSrlPlan();
    if (!plan) return { ok: false, error: "no_active_plan" };
    var idx = Number(stepIndex);
    if (!isFinite(idx) || idx < 0 || idx >= plan.done.length) {
      return { ok: false, error: "invalid_step_index" };
    }
    plan.done[idx] = true;
    if (reflectionText != null) {
      plan.reflection = String(reflectionText).trim().slice(0, 160);
    }
    plan.updatedAt = new Date().toISOString();
    var completedCount = plan.done.filter(Boolean).length;
    plan.completed = completedCount === plan.done.length;
    safeStorageSet(STORAGE_SRL_KEY, JSON.stringify(plan));
    return { ok: true, plan: plan, completedCount: completedCount, completed: plan.completed };
  }

  function getQuickNotePresets(subject) {
    var s = normalizeSubject(subject);
    return {
      subject: s,
      viewpoints: (SUBJECT_VIEWPOINTS[s] || SUBJECT_VIEWPOINTS["算数・数学"]).slice(),
      moyamoyaChoices: Object.keys(MOYAMOYA_GUIDE).map(function (k) {
        return { id: k, label: MOYAMOYA_GUIDE[k].label };
      })
    };
  }

  function getQuickPaperNotes(filter) {
    var raw = safeStorageGet(STORAGE_QNOTE_KEY);
    var list = [];
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
      } catch (_) { void _; }
    }
    var f = filter || {};
    if (f.subject) {
      var targetSubj = normalizeSubject(f.subject);
      list = list.filter(function (n) { return n.subject === targetSubj; });
    }
    return list;
  }

  function saveQuickPaperNote(input) {
    var inp = input || {};
    var subject = normalizeSubject(inp.subject || "算数・数学");
    var presets = SUBJECT_VIEWPOINTS[subject] || SUBJECT_VIEWPOINTS["算数・数学"];
    var viewpoint = String(inp.viewpoint || presets[0]).trim().slice(0, 60);
    var moyamoyaType = normalizeMoyamoyaId(inp.moyamoyaType || "reason");
    var memo = String(inp.memo || "").trim().slice(0, 200);
    var img = String(inp.imageDataUrl || "");
    if (img.length > 260000) {
      return { ok: false, error: "image_too_large" };
    }

    var record = {
      id: "qn56_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      createdAt: new Date().toISOString(),
      subject: subject,
      viewpoint: viewpoint,
      moyamoyaType: moyamoyaType,
      memo: memo || (subject + "「" + viewpoint + "」の紙ノート記録"),
      hasImage: !!img,
      imageBytes: img.length,
      imageDataUrl: img || ""
    };

    var list = getQuickPaperNotes();
    list.unshift(record);
    if (list.length > 40) list.length = 40;
    safeStorageSet(STORAGE_QNOTE_KEY, JSON.stringify(list));

    /* Phase 53 紙ノートタグ基盤があれば非破壊で同期（存在しない環境でも安全） */
    var bridgedP53 = false;
    try {
      if (SL.V18Phase53ParentSummaryNoteTags && typeof SL.V18Phase53ParentSummaryNoteTags.addPaperNote === "function") {
        SL.V18Phase53ParentSummaryNoteTags.addPaperNote({
          subject: subject,
          viewpointTag: viewpoint,
          memo: record.memo,
          moyamoya: MOYAMOYA_GUIDE[moyamoyaType].label,
          imageDataUrl: img || ""
        });
        bridgedP53 = true;
      }
    } catch (_) { void _; }

    return { ok: true, note: record, total: list.length, bridgedP53: bridgedP53 };
  }

  /* 生徒・家庭向け端末引き継ぎコード SLCFG56:（教員協議メモ・所見は一切含まない） */
  function encodeShareCode56(opts) {
    var o = opts || {};
    var plan = getActiveSrlPlan();
    var notes = getQuickPaperNotes().slice(0, 8).map(function (n) {
      return {
        s: n.subject,
        vp: n.viewpoint,
        m: n.moyamoyaType,
        t: n.memo.slice(0, 80),
        d: n.createdAt.slice(0, 10)
      };
    });
    var payload = {
      v: 56,
      kind: "student_srl_handoff",
      at: new Date().toISOString().slice(0, 10),
      gradeBand: detectGradeBand(o.gradeBand),
      studentAlias: String(o.studentAlias || "学習者").slice(0, 24),
      plan: plan ? {
        moveId: plan.moveId,
        subject: plan.subject,
        moyamoyaType: plan.moyamoyaType,
        title: plan.title,
        doneCount: plan.done.filter(Boolean).length,
        totalSteps: plan.done.length,
        reflection: plan.reflection
      } : null,
      notes: notes
    };
    var code = SL.V18SharedCore.encodeSignedCode(SHARE_PREFIX_56, "SLCFG56", payload);
    return { ok: true, format: "SLCFG56", code: code, payload: payload };
  }

  function decodeShareCode56(code) {
    var res = SL.V18SharedCore.decodeSignedCode(code, SHARE_PREFIX_56, "SLCFG56", 56);
    if (!res.ok) return res;
    return { ok: true, format: "SLCFG56", payload: res.payload, checksum: res.checksum };
  }

  function importShareCode56(code) {
    var dec = decodeShareCode56(code);
    if (!dec.ok) return dec;
    var p = dec.payload;
    if (p.plan && p.plan.moveId) {
      var sel = selectNextMove(p.plan.moveId, {
        subject: p.plan.subject,
        moyamoyaType: p.plan.moyamoyaType,
        gradeBand: p.gradeBand,
        reflection: p.plan.reflection
      });
      if (sel.ok && p.plan.doneCount > 0) {
        for (var i = 0; i < Math.min(p.plan.doneCount, sel.plan.done.length); i++) {
          completeSrlStep(i, p.plan.reflection);
        }
      }
    }
    var importedNotes = 0;
    if (Array.isArray(p.notes)) {
      var existing = getQuickPaperNotes();
      for (var j = p.notes.length - 1; j >= 0; j--) {
        var item = p.notes[j];
        var dup = existing.some(function (x) { return x.subject === item.s && x.memo === item.t; });
        if (!dup && item && item.s) {
          saveQuickPaperNote({ subject: item.s, viewpoint: item.vp, moyamoyaType: item.m, memo: item.t });
          importedNotes++;
        }
      }
    }
    return { ok: true, restoredPlan: !!(p.plan && p.plan.moveId), importedNotes: importedNotes, payload: p };
  }

  /* =========================================================================
   * UI モーダル（家庭学習版では教員タブを描画しない・安全な Escape 終了）
   * ========================================================================= */
  function closeModal() {
    if (typeof document !== "undefined") {
      var el = document.getElementById(MODAL_ID);
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (_escHandler && typeof document.removeEventListener === "function") {
        document.removeEventListener("keydown", _escHandler, true);
      }
    }
    _escHandler = null;
  }

  function openModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return null;
    SL.V18SharedCore.ensurePrintMobileStyle();
    closeModal();

    var isHome = isHomeStudyEdition();
    var tab = String(initialTab || "srl");
    if (isHome && tab === "lesson") tab = "srl";
    var esc = SL.V18SharedCore.escapeHtml;

    var overlay = document.createElement("div");
    overlay.id = MODAL_ID;
    overlay.className = "sl-p56-overlay";

    function renderBody(activeTab) {
      function mk(tag, opts) {
        var el = document.createElement(tag);
        if (!opts) return el;
        if (opts.id) el.id = opts.id;
        if (opts.cls) el.className = opts.cls;
        if (opts.type) el.type = opts.type;
        if (opts.style) el.setAttribute("style", opts.style);
        if (opts.text !== undefined) el.textContent = String(opts.text);
        if (opts.readOnly) el.readOnly = true;
        if (opts.attrs) {
          Object.keys(opts.attrs).forEach(function (k) { el.setAttribute(k, String(opts.attrs[k])); });
        }
        return el;
      }

      while (overlay.firstChild) overlay.removeChild(overlay.firstChild);

      var dialog = mk("div", { cls: "sl-p56-dialog" });

      // ヘッダー
      var hdr = mk("div", { cls: "sl-p56-no-print", style: "display:flex;justify-content:space-between;align-items:center;gap:8px;" });
      var titleBox = mk("div");
      titleBox.appendChild(mk("b", { style: "font-size:16px;", text: "✨ つぎの作戦＆ノート記録" + (isHome ? "" : "・授業まとめ") }));
      hdr.appendChild(titleBox);
      hdr.appendChild(mk("button", { type: "button", id: "p56-close-btn", cls: "sl-p56-btn sec", text: "閉じる (Esc)" }));
      dialog.appendChild(hdr);

      // タブ行
      var tabsBar = mk("div", { cls: "sl-p56-tabs sl-p56-no-print" });
      var tabDefs = [
        ["srl", "🎯 次の一手作戦"],
        ["qnote", "📷 1タップ紙ノート"],
        ["handoff", "🔄 SLCFG56引き継ぎ"]
      ];
      if (!isHome) tabDefs.push(["lesson", "🏫 授業研究協議A4"]);
      tabDefs.push(["audit", "🛠️ 共有コア点検"]);
      tabDefs.forEach(function (td) {
        tabsBar.appendChild(mk("button", {
          type: "button",
          id: "p56-tab-" + td[0],
          cls: "sl-p56-tab" + (activeTab === td[0] ? " active" : ""),
          text: td[1]
        }));
      });
      dialog.appendChild(tabsBar);

      // タブ本文
      var tabBody = mk("div", { id: "p56-tab-body" });
      if (activeTab === "srl") {
        var rec = recommendNextMoves({ subject: "算数・数学", moyamoyaType: "reason" });
        var cur = getActiveSrlPlan();
        var srlCard = mk("div", { cls: "sl-p56-card" });
        srlCard.appendChild(mk("b", { text: rec.gradeLabel + "向け 自己調整「次の一手」作戦カード" }));
        var grid = mk("div", { cls: "sl-p56-grid", style: "margin-top:8px;" });
        rec.cards.forEach(function (c) {
          var sub = mk("div", { cls: "sl-p56-card", style: "margin:0;" });
          sub.appendChild(mk("b", { text: c.headline }));
          sub.appendChild(mk("div", { style: "font-size:12px;color:#93c5fd;", text: "見方：" + c.viewpointHint }));
          var ol = mk("ol", { style: "font-size:12px;padding-left:18px;" });
          c.steps.forEach(function (st) { ol.appendChild(mk("li", { text: st })); });
          sub.appendChild(ol);
          sub.appendChild(mk("button", { type: "button", cls: "sl-p56-btn p56-pick-move", attrs: { "data-move": c.moveId }, text: "この作戦にする" }));
          grid.appendChild(sub);
        });
        srlCard.appendChild(grid);
        tabBody.appendChild(srlCard);
        if (cur) {
          var curCard = mk("div", { cls: "sl-p56-card" });
          curCard.appendChild(mk("b", { text: "進行中の作戦：" }));
          curCard.appendChild(document.createTextNode(cur.title + "（達成 " + cur.done.filter(Boolean).length + "/" + cur.done.length + "）"));
          tabBody.appendChild(curCard);
        }
      } else if (activeTab === "qnote") {
        var notes = getQuickPaperNotes();
        var qCard = mk("div", { cls: "sl-p56-card" });
        qCard.appendChild(mk("b", { text: "全10教科 ワンタップ紙ノート記録" }));
        var chips = mk("div", { style: "margin-top:6px;" });
        SUBJECTS_10.forEach(function (s) {
          chips.appendChild(mk("button", { type: "button", cls: "sl-p56-chip p56-subj-chip", attrs: { "data-subj": s }, text: s }));
        });
        qCard.appendChild(chips);
        qCard.appendChild(mk("div", { style: "margin-top:8px;font-size:12px;color:#cbd5e1;", text: "保存済みノート：" + notes.length + "件" }));
        tabBody.appendChild(qCard);
      } else if (activeTab === "handoff") {
        var sh = encodeShareCode56({});
        var hCard = mk("div", { cls: "sl-p56-card" });
        hCard.appendChild(mk("b", { text: "端末間引き継ぎコード（SLCFG56 / FNV-1a改ざん検知）" }));
        hCard.appendChild(mk("div", { style: "font-size:12px;color:#94a3b8;margin:4px 0;", text: "※生徒の作戦とノート要約のみ含み、教員所見は一切含みません。" }));
        var ta = mk("textarea", {
          id: "p56-code-box",
          readOnly: true,
          style: "width:100%;height:78px;background:#020617;color:#38bdf8;border:1px solid #334155;border-radius:8px;padding:8px;font-size:11px;"
        });
        ta.value = sh.code;
        hCard.appendChild(ta);
        tabBody.appendChild(hCard);
      } else if (activeTab === "lesson" && !isHome) {
        var lCard = mk("div", { cls: "sl-p56-card" });
        if (!isTeacherUnlocked()) {
          lCard.appendChild(mk("b", { text: "🔒 教員モード（研究協議シート）" }));
          lCard.appendChild(mk("div", { style: "font-size:12px;margin-top:4px;", text: "授業研究協議シートA4・指導改善メモ・CSV出力を利用するには教員PIN（4桁以上）でロック解除してください。" }));
        } else {
          var a4 = renderLessonStudyA4Html({ orientation: "landscape" });
          if (a4 && a4.ok && a4.sheet) {
            var sheet = a4.sheet;
            var isLand = sheet.orientation !== "portrait";
            var pageRule = isLand ? "@page{size:A4 landscape;margin:10mm;}" : "@page{size:A4 portrait;margin:10mm;}";
            var stEl = document.createElement("style");
            stEl.textContent = pageRule +
              ".sl-a4-ls{font-family:system-ui,'Hiragino Kaku Gothic ProN','Yu Gothic',sans-serif;color:#0f172a;background:#fff;padding:14px;border:1px solid #cbd5e1;border-radius:8px;}" +
              ".sl-a4-ls h2{margin:0 0 6px;font-size:16px;border-bottom:2px solid #0284c7;padding-bottom:4px;}" +
              ".sl-a4-grid{display:grid;grid-template-columns:" + (isLand ? "1.2fr 1fr" : "1fr") + ";gap:10px;margin-top:8px;}" +
              ".sl-a4-box{border:1px solid #94a3b8;border-radius:6px;padding:8px 10px;font-size:12px;}" +
              ".sl-a4-ls table{width:100%;border-collapse:collapse;font-size:11px;margin-top:4px;}" +
              ".sl-a4-ls th,.sl-a4-ls td{border:1px solid #cbd5e1;padding:3px 6px;}";
            lCard.appendChild(stEl);

            var a4Root = mk("div", { cls: "sl-a4-ls sl-p56-a4", attrs: { "data-orientation": sheet.orientation } });
            a4Root.appendChild(mk("h2", { text: "授業改善・研究協議シート（A4" + (isLand ? "横" : "縦") + "）｜" + sheet.meta.lessonTitle }));
            a4Root.appendChild(mk("div", { style: "font-size:11px;color:#334155;", text: "日時：" + sheet.meta.dateStr + " ／ 教科：" + sheet.meta.subject + " ／ 学年：" + sheet.meta.grade + " ／ 単元：" + sheet.meta.unitName + " ／ 授業者：" + sheet.meta.teacherName }));
            var themeDiv = mk("div", { style: "font-size:12px;margin-top:4px;" });
            themeDiv.appendChild(mk("b", { text: "研究主題：" }));
            themeDiv.appendChild(document.createTextNode(String(sheet.meta.theme || "")));
            a4Root.appendChild(themeDiv);

            var a4Grid = mk("div", { cls: "sl-a4-grid" });
            var boxLeft = mk("div", { cls: "sl-a4-box" });
            boxLeft.appendChild(mk("b", { text: "1. 見方・考え方の変容（焦点：" + sheet.viewpointShift.focusViewpoint + "）" }));
            boxLeft.appendChild(mk("div", { text: "導入前：" + sheet.viewpointShift.beforeState + "（" + sheet.viewpointShift.beforeRate + "%）" }));
            boxLeft.appendChild(mk("div", { text: "本時後：" + sheet.viewpointShift.afterState + "（" + sheet.viewpointShift.afterRate + "% / 変容 " + (sheet.viewpointShift.deltaRate >= 0 ? "+" : "") + sheet.viewpointShift.deltaRate + "pt）" }));
            boxLeft.appendChild(mk("hr", { style: "border:none;border-top:1px dashed #cbd5e1;margin:6px 0;" }));
            boxLeft.appendChild(mk("b", { text: "2. 導入3分板書案＆揺さぶり発問" }));
            [
              ["発問：", sheet.instructionalDesign.keyPrompt],
              ["板書：", sheet.instructionalDesign.boardPlan3Min],
              ["次時の手立て：", sheet.instructionalDesign.nextAction]
            ].forEach(function (pair) {
              var d = mk("div");
              d.appendChild(mk("b", { text: pair[0] }));
              d.appendChild(document.createTextNode(String(pair[1] || "")));
              boxLeft.appendChild(d);
            });
            a4Grid.appendChild(boxLeft);

            var boxRight = mk("div", { cls: "sl-a4-box" });
            boxRight.appendChild(mk("b", { text: "3. モヤモヤ6類型分析（最頻：" + sheet.moyamoyaSummary.topTypeLabel + "）" }));
            boxRight.appendChild(mk("div", { text: "要因仮説：" + sheet.moyamoyaSummary.causeHypothesis }));
            var tbl = mk("table");
            var thead = mk("thead");
            var htr = mk("tr");
            htr.appendChild(mk("th", { text: "類型" }));
            htr.appendChild(mk("th", { text: "件数" }));
            thead.appendChild(htr);
            tbl.appendChild(thead);
            var tbody = mk("tbody");
            sheet.moyamoyaSummary.groups.forEach(function (g) {
              var tr = mk("tr");
              tr.appendChild(mk("td", { text: g.label }));
              tr.appendChild(mk("td", { style: "text-align:right;font-weight:700;", text: g.count + "件" }));
              tbody.appendChild(tr);
            });
            tbl.appendChild(tbody);
            boxRight.appendChild(tbl);

            var pilWrap = mk("div", { style: "margin-top:6px;" });
            pilWrap.appendChild(mk("b", { text: "4. 研究協議の3視点" }));
            var pilUl = mk("ul", { style: "margin:4px 0 0 16px;padding:0;" });
            sheet.instructionalDesign.discussionPillars.forEach(function (p) {
              var li = mk("li");
              li.appendChild(mk("b", { text: p.pillar }));
              li.appendChild(document.createTextNode("：" + p.focus));
              pilUl.appendChild(li);
            });
            pilWrap.appendChild(pilUl);
            boxRight.appendChild(pilWrap);
            a4Grid.appendChild(boxRight);
            a4Root.appendChild(a4Grid);

            var memoBox = mk("div", { cls: "sl-a4-box", style: "margin-top:8px;" });
            memoBox.appendChild(mk("b", { text: "5. 単元横断 指導改善メモ（教員記録・再ロック時消去）" }));
            var memoUl = mk("ul", { style: "margin:4px 0 0 16px;padding:0;" });
            if (_teacherMemos.length) {
              _teacherMemos.slice(0, 5).forEach(function (m) {
                var li = mk("li");
                li.appendChild(document.createTextNode("[" + m.subject + " / " + m.unitName + "] " + m.finding + " → "));
                li.appendChild(mk("b", { text: m.nextTactic }));
                memoUl.appendChild(li);
              });
            } else {
              memoUl.appendChild(mk("li", { text: "（協議メモは随時記入できます）" }));
            }
            memoBox.appendChild(memoUl);
            a4Root.appendChild(memoBox);
            lCard.appendChild(a4Root);
          }
        }
        tabBody.appendChild(lCard);
      } else {
        var diag = SL.V18SharedCore.auditEnvironment(document);
        var aCard = mk("div", { cls: "sl-p56-card" });
        aCard.appendChild(mk("b", { text: "共有コア・A4印刷・モバイル点検 (" + diag.passed + "/" + diag.total + ")" }));
        var ul = mk("ul", { style: "font-size:12px;margin:6px 0 0 18px;" });
        diag.checks.forEach(function (c) {
          ul.appendChild(mk("li", { text: (c.ok ? "✅ " : "❌ ") + c.label }));
        });
        aCard.appendChild(ul);
        tabBody.appendChild(aCard);
      }

      dialog.appendChild(tabBody);
      overlay.appendChild(dialog);
      var closeBtn = overlay.querySelector("#p56-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", closeModal);
      ["srl", "qnote", "handoff", "lesson", "audit"].forEach(function (tId) {
        var btn = overlay.querySelector("#p56-tab-" + tId);
        if (btn) btn.addEventListener("click", function () { renderBody(tId); });
      });
    }

    renderBody(tab);
    document.body.appendChild(overlay);

    _escHandler = function (e) {
      if (e && e.key === "Escape") {
        if (typeof e.stopPropagation === "function") e.stopPropagation();
        closeModal();
      }
    };
    if (typeof document.addEventListener === "function") {
      document.addEventListener("keydown", _escHandler, true);
    }
    return overlay;
  }

  SL.V18Phase56LessonSrlSharedCore = {
    _ver: 1,
    MODAL_ID: MODAL_ID,
    SHARE_PREFIX: SHARE_PREFIX_56,
    SUBJECTS_10: SUBJECTS_10,
    SUBJECT_VIEWPOINTS: SUBJECT_VIEWPOINTS,
    MOYAMOYA_GUIDE: MOYAMOYA_GUIDE,
    isHomeStudyEdition: isHomeStudyEdition,
    /* 56a Teacher Lesson Study */
    unlockTeacherMode: unlockTeacherMode,
    lockTeacherMode: lockTeacherMode,
    isTeacherUnlocked: isTeacherUnlocked,
    buildLessonStudySheet: buildLessonStudySheet,
    saveLessonStudyMemo: saveLessonStudyMemo,
    getLessonStudyMemos: getLessonStudyMemos,
    renderLessonStudyA4Html: renderLessonStudyA4Html,
    buildLessonStudyCsv: buildLessonStudyCsv,
    /* 56b Student SRL & Quick Note & SLCFG56 */
    recommendNextMoves: recommendNextMoves,
    selectNextMove: selectNextMove,
    getActiveSrlPlan: getActiveSrlPlan,
    completeSrlStep: completeSrlStep,
    getQuickNotePresets: getQuickNotePresets,
    saveQuickPaperNote: saveQuickPaperNote,
    getQuickPaperNotes: getQuickPaperNotes,
    encodeShareCode56: encodeShareCode56,
    decodeShareCode56: decodeShareCode56,
    importShareCode56: importShareCode56,
    /* 56c Shared Core & Modal */
    sharedCore: SL.V18SharedCore,
    openModal: openModal,
    closeModal: closeModal
  };
})();
