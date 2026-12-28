/* ============================================================================
 * Star Lineage DX - Phase 55:
 *   55a: Safe Demo Sandbox Mode (Snapshot Backup/Restore) & 5-Min Intro Guide
 *   55b: Multi-Year Rollover Archive Viewer, Annual Growth A4 & SLCFG55 Share
 *   55c: Batch SLCFG51-55 Aggregator & 3-Min Lesson Moyamoya Board/Prompt Hub
 * Local-only / Zero external API / Non-destructive / Teacher-data strict guard
 * ============================================================================ */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = g.SL = g.SL || {};
  if (SL.V18Phase55DemoArchiveClassHub && SL.V18Phase55DemoArchiveClassHub._ver >= 1) return;

  var P51_STORAGE_KEY = "sl_v18_p51_home_ux_v1";
  var P52_STORAGE_KEY = "sl_v18_p52_home_eval_v1";
  var P53_STORAGE_KEY = "sl_v18_p53_parent_note_tags_v1";
  var P54_STORAGE_KEY = "sl_v18_p54_growth_gallery_v1";
  var P55_STORAGE_KEY = "sl_v18_p55_demo_archive_classhub_v1";
  var P55_DEMO_BACKUP_KEY = "sl_v18_p55_demo_backup_v1";
  var MODAL_ID = "v18-p55-modal";
  var SHARE_PREFIX = "SLCFG55:";
  var ROLLOVER_SCHEMA = "SL_ROLLOVER_BUNDLE_V1";
  var DEMO_BACKUP_SCHEMA = "SL_P55_DEMO_BACKUP_V1";
  var CLOSE_BODY_TAG = "<" + "/bo" + "dy>";
  var CLOSE_HTML_TAG = "<" + "/ht" + "ml>";

  var SUBJECTS_10 = [
    "国語", "社会", "数学", "理科", "音楽",
    "美術", "保健体育", "技術", "家庭", "英語"
  ];

  var NONCOG_KEYS = [
    "autonomy", "strategyFlex", "gritComeback", "resilience",
    "curiosity", "metaCalib", "externalization", "classBridge"
  ];

  var NONCOG_LABELS = {
    autonomy: "自分で計画して進める力",
    strategyFlex: "やり方を工夫・切り替えする力",
    gritComeback: "つまずいても立て直す力",
    resilience: "気持ちを落ち着けて続ける力",
    curiosity: "問いを広げて調べる力",
    metaCalib: "自分の理解を確かめる力",
    externalization: "図やことばで表す力",
    classBridge: "家庭学習と授業をつなぐ力"
  };

  var TEACHER_FORBIDDEN_KEYS = [
    "teacherSummary", "teacherMemo", "teacherNote", "teacherComment",
    "teacherEval", "staffMemo", "staffOnly", "shoken", "teacher_summary",
    "teacherShoken", "teacherDraft", "teacherCsv", "classBatch", "classMoyamoya"
  ];

  var MOYAMOYA_TYPES = [
    {
      id: "concept_gap",
      label: "概念・用語のあいまい",
      keywords: ["意味", "ちがい", "違い", "定義", "用語", "ことば", "仕組み", "しくみ", "概念", "何のこと"],
      openingQ: "まず『似ているけれど違う2つの言葉』を並べて、どこが違うか1分で話してみよう。",
      shakeQ: "もし条件を1つ変えても、同じ言葉で呼べるかな？",
      connectQ: "今日のまとめの最後にもう一度、自分の言葉で言い直してみよう。"
    },
    {
      id: "procedure_stuck",
      label: "手順・計算・操作の迷い",
      keywords: ["やり方", "手順", "計算", "式", "途中", "順番", "どこから", "操作", "プログラム", "手順が"],
      openingQ: "途中まで合っている解き方を黒板に出すよ。どの分かれ道で迷いやすいかな？",
      shakeQ: "別の順番でやると、どんな困りごとが起きるだろう？",
      connectQ: "『ここで一度チェックする』合言葉をクラスで決めよう。"
    },
    {
      id: "evidence_reason",
      label: "根拠・理由づけの不足",
      keywords: ["なぜ", "理由", "根拠", "どうして", "証明", "説明", "納得", "言える", "成り立つ"],
      openingQ: "『答えは出たけれど、なぜそう言えるかモヤモヤする』声が多いよ。根拠を1つ探そう。",
      shakeQ: "反対の例（反例）は本当に1つもないと言い切れるかな？",
      connectQ: "『〜だから、〜と言える』の型でペアに説明してみよう。"
    },
    {
      id: "compare_classify",
      label: "比較・分類・規則性の悩み",
      keywords: ["比べ", "くらべ", "共通", "規則", "パターン", "分類", "グループ", "特徴", "法則"],
      openingQ: "2つの例を並べて、共通点と相違点を1つずつ見つけるところから始めよう。",
      shakeQ: "新しい3つ目の例が来たら、どちらの仲間に入るだろう？",
      connectQ: "表や図に整理すると、見えてくる決まりに名前をつけよう。"
    },
    {
      id: "realworld_connect",
      label: "日常・活用との接続",
      keywords: ["生活", "日常", "使う", "役に立", "社会", "将来", "場面", "応用", "身近"],
      openingQ: "『これって普段の生活のどこで使うの？』という問いから今日の課題に入ろう。",
      shakeQ: "もしこの仕組みがなかったら、身の回りで何が困るかな？",
      connectQ: "今日の学びを1つだけ身近な場面に結びつけてノートに残そう。"
    },
    {
      id: "expression_wall",
      label: "図・ことばでの表現の壁",
      keywords: ["書け", "表し", "図", "グラフ", "まとめ", "伝え", "表現", "描く", "英語で"],
      openingQ: "頭の中では分かっているのに『どう表せばよいか迷う』メモを2つ見比べてみよう。",
      shakeQ: "図だけ・言葉だけだと伝わらない情報はどこかな？",
      connectQ: "キーワードを3つ選んで、30秒で伝わる表現に磨き上げよう。"
    }
  ];

  var _mem = {
    teacherUnlocked: false,
    classBatchEntries: [],
    lastAnalysis: null,
    lastCsv: "",
    escHandler: null
  };

  function isHomeStudyEdition() {
    if (SL && SL._HOME_STUDY_ONLY === true) return true;
    if (g && g.__SL_HOME_STUDY_EDITION__ === true) return true;
    try {
      if (typeof location !== "undefined" && location && String(location.pathname || "").indexOf("home_study") >= 0) {
        return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function csvSafeCell(v) {
    var s = String(v == null ? "" : v).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function fnv1aHex(str) {
    var h = 0x811c9dc5;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function utf8ToB64(str) {
    var bytes = encodeURIComponent(String(str || "")).replace(/%([0-9A-F]{2})/g, function (_, p1) {
      return String.fromCharCode(parseInt(p1, 16));
    });
    if (typeof btoa === "function") return btoa(bytes);
    if (typeof Buffer !== "undefined") return Buffer.from(bytes, "binary").toString("base64");
    return bytes;
  }

  function b64ToUtf8(b64) {
    var bin = typeof atob === "function"
      ? atob(String(b64 || ""))
      : (typeof Buffer !== "undefined" ? Buffer.from(String(b64 || ""), "base64").toString("binary") : String(b64 || ""));
    var esc = "";
    for (var i = 0; i < bin.length; i++) {
      esc += "%" + ("00" + bin.charCodeAt(i).toString(16)).slice(-2);
    }
    return decodeURIComponent(esc);
  }

  function stripTeacherFields(obj) {
    if (obj === null || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(stripTeacherFields);
    var out = {};
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var low = k.toLowerCase();
      var blocked = TEACHER_FORBIDDEN_KEYS.indexOf(k) >= 0 ||
        low.indexOf("teacher") >= 0 ||
        low.indexOf("shoken") >= 0 ||
        low.indexOf("staff") >= 0;
      if (!blocked) out[k] = stripTeacherFields(obj[k]);
    }
    return out;
  }

  function normalizeSubject10(raw) {
    var s = String(raw || "").trim();
    if (!s) return "数学";
    if (SUBJECTS_10.indexOf(s) >= 0) return s;
    if (/国語|現代文|古文|漢字/.test(s)) return "国語";
    if (/社会|地理|歴史|公民/.test(s)) return "社会";
    if (/数学|算数|関数|図形|方程式/.test(s)) return "数学";
    if (/理科|物理|化学|生物|地学/.test(s)) return "理科";
    if (/音楽|合唱|器楽/.test(s)) return "音楽";
    if (/美術|図工|デザイン|鑑賞/.test(s)) return "美術";
    if (/保健|体育|運動/.test(s)) return "保健体育";
    if (/技術|情報|プログラム|計測|制御|材料/.test(s)) return "技術";
    if (/家庭|調理|被服|衣食住|消費/.test(s)) return "家庭";
    if (/英語|外国語|English/i.test(s)) return "英語";
    return "数学";
  }

  function readJsonLS(key, fallback) {
    try {
      if (typeof localStorage === "undefined") return fallback;
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonLS(key, val) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, JSON.stringify(val));
        return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function listSlStorageKeys() {
    var out = [];
    try {
      if (typeof localStorage === "undefined") return out;
      if (typeof localStorage.length === "number" && typeof localStorage.key === "function") {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (typeof k === "string" && k.indexOf("sl_") === 0 && k !== P55_DEMO_BACKUP_KEY) {
            out.push(k);
          }
        }
      } else {
        var known = [P51_STORAGE_KEY, P52_STORAGE_KEY, P53_STORAGE_KEY, P54_STORAGE_KEY, P55_STORAGE_KEY];
        for (var j = 0; j < known.length; j++) {
          if (localStorage.getItem(known[j]) !== null) out.push(known[j]);
        }
      }
    } catch (_) { void _; }
    out.sort();
    return out;
  }

  function defaultP55State() {
    return {
      ver: 1,
      demoActive: false,
      demoStartedAt: "",
      demoLabel: "",
      readOnlyArchives: [],
      receivedShares55: []
    };
  }

  function loadP55State() {
    var st = readJsonLS(P55_STORAGE_KEY, null);
    var def = defaultP55State();
    if (!st || typeof st !== "object") return def;
    st.readOnlyArchives = Array.isArray(st.readOnlyArchives) ? st.readOnlyArchives : [];
    st.receivedShares55 = Array.isArray(st.receivedShares55) ? st.receivedShares55 : [];
    st.demoActive = !!st.demoActive;
    st.demoStartedAt = String(st.demoStartedAt || "");
    st.demoLabel = String(st.demoLabel || "");
    return st;
  }

  function saveP55State(st) {
    return writeJsonLS(P55_STORAGE_KEY, st);
  }

  /* ==========================================================================
   * 55a: Safe Demo Sandbox Mode (Snapshot Backup/Restore) & 5-Min Intro Guide
   * ========================================================================== */
  function isDemoActive() {
    var bk = readJsonLS(P55_DEMO_BACKUP_KEY, null);
    return !!(bk && bk.schema === DEMO_BACKUP_SCHEMA && bk.checksum);
  }

  function getDemoStatus() {
    var bk = readJsonLS(P55_DEMO_BACKUP_KEY, null);
    var active = !!(bk && bk.schema === DEMO_BACKUP_SCHEMA && bk.checksum);
    return {
      active: active,
      startedAt: active && bk.body ? bk.body.createdAt : "",
      demoLabel: active && bk.body ? bk.body.demoLabel : "",
      backedUpKeyCount: active && bk.body && bk.body.keys ? Object.keys(bk.body.keys).length : 0,
      homeStudyOnly: isHomeStudyEdition()
    };
  }

  function buildDemoFixtures(homeOnly) {
    var nowMs = Date.now();
    var isoDay = function (daysAgo) {
      return new Date(nowMs - daysAgo * 86400000).toISOString();
    };
    var subjectSamples = [
      { sub: "国語", unit: "説明文の論理構造", vp: ["言葉による見方・考え方", "主張と根拠の対応"], q: "筆者の主張と具体例の違いをどう見分けるのか？", sc: 68 },
      { sub: "社会", unit: "日本の産業と地域連携", vp: ["空間的・時間的な見方", "多面的・多角的な考察"], q: "地域の産業変化が生活にどう結びつくのか？", sc: 71 },
      { sub: "数学", unit: "多角形の内角の和", vp: ["既習の図形への帰着", "演繹的な理由づけ"], q: "なぜ三角形に分けるとどの多角形でも式が成り立つのか？", sc: 76 },
      { sub: "理科", unit: "化学変化と質量保存", vp: ["量的・関係的な見方", "条件制御と根拠"], q: "気体が発生すると軽くなるように見えるのはなぜ？", sc: 74 },
      { sub: "音楽", unit: "合唱の響きと強弱", vp: ["音色・強弱の知覚", "曲想と表現の工夫"], q: "強弱の記号をどう表現すると歌詞の思いが伝わるのか？", sc: 78 },
      { sub: "美術", unit: "光と影の構成表現", vp: ["造形的な視点", "意図と工夫の言語化"], q: "影の濃さを変えると主題の見え方がどう変わる？", sc: 77 },
      { sub: "保健体育", unit: "作戦を生かした球技", vp: ["動きの分析と修正", "仲間との協働"], q: "空いたスペースを見つける手順をどう図に表せばよい？", sc: 79 },
      { sub: "技術", unit: "計測と制御のプログラム", vp: ["条件分岐とアルゴリズム", "最適化と安全"], q: "なぜ繰り返し構文を使うと手順を短く整理できるのか？", sc: 82 },
      { sub: "家庭", unit: "栄養バランスと献立計画", vp: ["生活課題の発見", "資源・時間の見通し"], q: "限られた時間と予算で栄養の偏りをどう比べればよい？", sc: 81 },
      { sub: "英語", unit: "自分の地域の紹介スピーチ", vp: ["場面・目的に応じた表現", "相手意識と理由づけ"], q: "相手に伝わる理由を英語でどう順序立てて言えばよい？", sc: 85 }
    ];

    var logs = subjectSamples.map(function (it, idx) {
      var base = 60 + idx * 2;
      return {
        id: "demo_p55_log_" + (idx + 1),
        subject: it.sub,
        subject10: it.sub,
        unit: it.unit,
        minutes: 10 + (idx % 3) * 5,
        score: it.sc,
        totalScore: it.sc,
        viewpoints: it.vp.slice(),
        reflection: it.unit + "で" + it.vp[0] + "を使って整理できた。次は具体例を増やしたい。",
        questionText: it.q,
        moyamoya: it.q,
        nonCognitive: {
          autonomy: base + 4,
          strategyFlex: base + 2,
          gritComeback: base + 5,
          resilience: base + 3,
          curiosity: base + 8,
          metaCalib: base + 1,
          externalization: base + 6,
          classBridge: base + 7
        },
        createdAt: isoDay(30 - idx * 3)
      };
    });

    var noteTags = subjectSamples.map(function (it, idx) {
      return {
        id: "demo_p55_note_" + (idx + 1),
        subject: it.sub,
        unit: it.unit,
        viewpoints: it.vp.slice(),
        memo: it.sub + "ノート図解デモ（" + it.unit + "）",
        moyamoya: it.q,
        photoDataUrl: "",
        createdAt: isoDay(28 - idx * 2)
      };
    });

    var rolloverArchives = [
      {
        id: "demo_arch_2024",
        yearLabel: "2024年度（デモ）",
        archivedAt: "2025-03-24T09:00:00.000Z",
        totals: { logCount: 42, totalMinutes: 510, noteTagCount: 14, moyamoyaLinkCount: 8, archiveCount: 0 },
        stages: { entry: { count: 14, avgScore: 58 }, mid: { count: 14, avgScore: 63 }, exit: { count: 14, avgScore: 68 }, growthDelta: 10 },
        subjectCounts: { "国語": 5, "社会": 4, "数学": 6, "理科": 5, "音楽": 3, "美術": 3, "保健体育": 4, "技術": 4, "家庭": 4, "英語": 4 },
        topViewpoints: [{ name: "既習の図形への帰着", count: 6 }, { name: "言葉による見方・考え方", count: 5 }],
        nonCogScores: { autonomy: 62, strategyFlex: 59, gritComeback: 63, resilience: 61, curiosity: 66, metaCalib: 58, externalization: 60, classBridge: 62 }
      },
      {
        id: "demo_arch_2025",
        yearLabel: "2025年度（デモ）",
        archivedAt: "2026-03-24T09:00:00.000Z",
        totals: { logCount: 56, totalMinutes: 720, noteTagCount: 22, moyamoyaLinkCount: 12, archiveCount: 1 },
        stages: { entry: { count: 18, avgScore: 65 }, mid: { count: 19, avgScore: 71 }, exit: { count: 19, avgScore: 76 }, growthDelta: 11 },
        subjectCounts: { "国語": 6, "社会": 5, "数学": 8, "理科": 7, "音楽": 4, "美術": 4, "保健体育": 5, "技術": 6, "家庭": 5, "英語": 6 },
        topViewpoints: [{ name: "演繹的な理由づけ", count: 8 }, { name: "条件分岐とアルゴリズム", count: 6 }],
        nonCogScores: { autonomy: 70, strategyFlex: 68, gritComeback: 72, resilience: 69, curiosity: 75, metaCalib: 67, externalization: 71, classBridge: 73 }
      }
    ];

    var p52Data = { logs: logs, strategyBoard: { focusSubject: "数学", weeklyGoal: "毎日10分・根拠を1行書く" } };
    var p53Data = { noteTags: noteTags, receivedShares: [] };
    var p54Data = {
      moyamoyaLinks: subjectSamples.slice(0, 4).map(function (it, i) {
        return { id: "demo_ml_" + (i + 1), noteId: "demo_p55_note_" + (i + 1), subject: it.sub, text: it.q, createdAt: isoDay(5 - i) };
      }),
      receivedShares54: [],
      rolloverArchives: rolloverArchives,
      purgedImageMap: {},
      lastBackupAt: isoDay(1)
    };
    var p51Data = {
      gradeBand: "jhs",
      dailyGoalMins: 10,
      unitFocus: "多角形の内角の和",
      stamps: [
        { dateKey: "2026-12-16", unitName: "数学・内角の和", mins: 10, reflection: "三角形に分ける理由を説明できた" },
        { dateKey: "2026-12-17", unitName: "理科・質量保存", mins: 15, reflection: "反応前後の質量を図で表した" },
        { dateKey: "2026-12-18", unitName: "技術・制御", mins: 10, reflection: "条件分岐の流れを整理した" }
      ],
      parentComments: [{ dateKey: "2026-12-17", text: "毎日10分の積み重ねが素晴らしいですね！" }]
    };

    if (homeOnly) {
      p52Data = stripTeacherFields(p52Data);
      p53Data = stripTeacherFields(p53Data);
      p54Data = stripTeacherFields(p54Data);
      p51Data = stripTeacherFields(p51Data);
    }
    return {
      p51: p51Data,
      p52: p52Data,
      p53: p53Data,
      p54: p54Data
    };
  }

  function startDemoSession(opts) {
    if (isDemoActive()) {
      return { ok: false, error: "demo_already_active", status: getDemoStatus() };
    }
    var o = opts || {};
    var homeOnly = isHomeStudyEdition();
    var label = String(o.demoLabel || (homeOnly ? "家庭学習・保護者向け体験デモ" : "職員会議・校内導入5分デモ")).slice(0, 40);
    var keys = listSlStorageKeys();
    var snapshot = {};
    for (var i = 0; i < keys.length; i++) {
      try {
        snapshot[keys[i]] = localStorage.getItem(keys[i]);
      } catch (_) { void _; }
    }
    var body = {
      schema: DEMO_BACKUP_SCHEMA,
      createdAt: new Date().toISOString(),
      demoLabel: label,
      homeStudyOnly: homeOnly,
      keys: snapshot
    };
    var checksum = fnv1aHex(JSON.stringify(body));
    var backupObj = { schema: DEMO_BACKUP_SCHEMA, checksum: checksum, body: body };
    if (!writeJsonLS(P55_DEMO_BACKUP_KEY, backupObj)) {
      return { ok: false, error: "storage_unavailable" };
    }

    var fx = buildDemoFixtures(homeOnly);
    writeJsonLS(P51_STORAGE_KEY, fx.p51);
    writeJsonLS(P52_STORAGE_KEY, fx.p52);
    writeJsonLS(P53_STORAGE_KEY, fx.p53);
    writeJsonLS(P54_STORAGE_KEY, fx.p54);
    saveP55State({
      ver: 1,
      demoActive: true,
      demoStartedAt: body.createdAt,
      demoLabel: label,
      readOnlyArchives: [],
      receivedShares55: []
    });

    return {
      ok: true,
      demoLabel: label,
      homeStudyOnly: homeOnly,
      backedUpKeys: keys,
      seededSubjects: SUBJECTS_10.length,
      seededArchives: fx.p54.rolloverArchives.length
    };
  }

  function endDemoSession() {
    var bk = readJsonLS(P55_DEMO_BACKUP_KEY, null);
    if (!bk || bk.schema !== DEMO_BACKUP_SCHEMA || !bk.body || !bk.checksum) {
      return { ok: false, error: "no_active_demo" };
    }
    var expected = fnv1aHex(JSON.stringify(bk.body));
    if (expected !== bk.checksum) {
      return { ok: false, error: "backup_checksum_mismatch" };
    }
    var savedKeys = bk.body.keys || {};
    var currentKeys = listSlStorageKeys();
    var removedKeys = [];
    var restoredKeys = [];

    for (var i = 0; i < currentKeys.length; i++) {
      var ck = currentKeys[i];
      if (!Object.prototype.hasOwnProperty.call(savedKeys, ck)) {
        try { localStorage.removeItem(ck); } catch (_) { void _; }
        removedKeys.push(ck);
      }
    }
    var restoreList = Object.keys(savedKeys);
    for (var j = 0; j < restoreList.length; j++) {
      var rk = restoreList[j];
      try {
        if (savedKeys[rk] === null || typeof savedKeys[rk] === "undefined") {
          localStorage.removeItem(rk);
        } else {
          localStorage.setItem(rk, String(savedKeys[rk]));
        }
        restoredKeys.push(rk);
      } catch (_) { void _; }
    }
    try { localStorage.removeItem(P55_DEMO_BACKUP_KEY); } catch (_) { void _; }

    return {
      ok: true,
      restoredKeyCount: restoredKeys.length,
      removedDemoKeyCount: removedKeys.length,
      restoredKeys: restoredKeys,
      removedKeys: removedKeys
    };
  }

  function getFiveMinuteIntroGuide() {
    var homeOnly = isHomeStudyEdition();
    if (homeOnly) {
      return {
        edition: "home_study",
        title: "家庭学習エディション 3分体験ガイド（保護者・生徒向け）",
        steps: [
          { min: "0:00-1:00", title: "10分チャレンジと連続スタンプ", note: "学年帯ボタンでふりがな・目安時間を切り替え、日々の学習を可視化します。" },
          { min: "1:00-2:00", title: "10教科の紙ノート図鑑＆A4シート", note: "紙ノートの工夫と『教科の見方・考え方』をA4で振り返れます（教員所見は一切含まれません）。" },
          { min: "2:00-3:00", title: "年間成長推移と共有コード", note: "過年度アーカイブと現在の伸びを比較し、SLCFG共有コードで端末間同期できます。" }
        ]
      };
    }
    return {
      edition: "school_full",
      title: "職員会議・校内研修向け 5分実演ガイド（完全ローカル・オフライン動作）",
      steps: [
        { min: "0:00-1:00", title: "安全デモ開始（本番データ無傷）", note: "既存の端末データをチェックサム付きで退避し、全10教科と2年分の過年度サンプルを即座に展開します。" },
        { min: "1:00-2:00", title: "家庭学習10分チャレンジ＆5領域評価", note: "API不使用の完全ローカル評価で、生徒語フィードバックと紙ノート写真タグを確認します。" },
        { min: "2:00-3:00", title: "過年度アーカイブ＆年間成長推移A4", note: "年度またぎで『教科の見方・考え方』と非認知8軸の伸びをA4プレビューで確認します。" },
        { min: "3:00-4:30", title: "共有コード一括集約＆導入3分モヤモヤ板書案", note: "複数端末のSLCFG51〜55を一括集約し、6類型分析から次時の導入発問・板書案を生成します。" },
        { min: "4:30-5:00", title: "デモ終了＆100%復元確認", note: "ワンクリックでデモデータを完全消去し、元の本番データへ戻して実演を終了します。" }
      ]
    };
  }

  /* ==========================================================================
   * 55b: Multi-Year Rollover Archive Viewer, Annual Growth A4 & SLCFG55 Share
   * ========================================================================== */
  function computeCurrentYearSnapshot(yearLabel) {
    var p52 = stripTeacherFields(readJsonLS(P52_STORAGE_KEY, { logs: [] }) || { logs: [] });
    var p53 = stripTeacherFields(readJsonLS(P53_STORAGE_KEY, { noteTags: [] }) || { noteTags: [] });
    var logs = Array.isArray(p52.logs) ? p52.logs : [];
    var tags = Array.isArray(p53.noteTags) ? p53.noteTags : [];
    var subjectCounts = {};
    SUBJECTS_10.forEach(function (s) { subjectCounts[s] = 0; });
    var vpMap = {};
    var scoreSum = 0;
    var scoreN = 0;
    var totalMins = 0;
    var ncSum = {};
    var ncN = {};
    NONCOG_KEYS.forEach(function (k) { ncSum[k] = 0; ncN[k] = 0; });

    for (var i = 0; i < logs.length; i++) {
      var lg = logs[i] || {};
      var sub = normalizeSubject10(lg.subject || lg.subject10);
      subjectCounts[sub] = (subjectCounts[sub] || 0) + 1;
      totalMins += Math.max(0, Number(lg.minutes || lg.mins || 0));
      var sc = Number(lg.totalScore != null ? lg.totalScore : (lg.score != null ? lg.score : NaN));
      if (!isNaN(sc)) { scoreSum += sc; scoreN++; }
      var vps = Array.isArray(lg.viewpoints) ? lg.viewpoints : [];
      for (var v = 0; v < vps.length; v++) {
        var vn = String(vps[v] || "").trim();
        if (vn) vpMap[vn] = (vpMap[vn] || 0) + 1;
      }
      if (lg.nonCognitive && typeof lg.nonCognitive === "object") {
        NONCOG_KEYS.forEach(function (nk) {
          var val = Number(lg.nonCognitive[nk]);
          if (!isNaN(val)) { ncSum[nk] += val; ncN[nk]++; }
        });
      }
    }
    for (var t = 0; t < tags.length; t++) {
      var tg = tags[t] || {};
      var tvps = Array.isArray(tg.viewpoints) ? tg.viewpoints : [];
      for (var tv = 0; tv < tvps.length; tv++) {
        var tvn = String(tvps[tv] || "").trim();
        if (tvn) vpMap[tvn] = (vpMap[tvn] || 0) + 1;
      }
    }
    var avgScore = scoreN > 0 ? Math.round((scoreSum / scoreN) * 10) / 10 : 0;
    var nonCogScores = {};
    NONCOG_KEYS.forEach(function (nk) {
      nonCogScores[nk] = ncN[nk] > 0 ? Math.round((ncSum[nk] / ncN[nk]) * 10) / 10 : avgScore;
    });
    var topViewpoints = Object.keys(vpMap).map(function (name) {
      return { name: name, count: vpMap[name] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 6);

    return {
      id: "current_year",
      source: "current",
      yearLabel: String(yearLabel || (new Date().getFullYear() + "年度（現在）")),
      archivedAt: new Date().toISOString(),
      totals: { logCount: logs.length, totalMinutes: totalMins, noteTagCount: tags.length },
      avgScore: avgScore,
      growthDelta: 0,
      subjectCounts: subjectCounts,
      topViewpoints: topViewpoints,
      nonCogScores: nonCogScores
    };
  }

  function normalizeArchiveRecord(raw, sourceTag) {
    var a = stripTeacherFields(raw || {});
    var subj = {};
    SUBJECTS_10.forEach(function (s) {
      subj[s] = Number((a.subjectCounts && a.subjectCounts[s]) || 0);
    });
    var stages = a.stages || {};
    var exitAvg = Number((stages.exit && stages.exit.avgScore) || a.avgScore || 0);
    var entryAvg = Number((stages.entry && stages.entry.avgScore) || exitAvg || 0);
    var delta = typeof stages.growthDelta === "number" ? stages.growthDelta : Math.round((exitAvg - entryAvg) * 10) / 10;
    var nc = {};
    NONCOG_KEYS.forEach(function (k) {
      var val = a.nonCogScores && typeof a.nonCogScores[k] === "number" ? a.nonCogScores[k] : exitAvg;
      nc[k] = Math.round(Number(val || 0) * 10) / 10;
    });
    return {
      id: String(a.id || ("arch_" + fnv1aHex(JSON.stringify(a)))),
      source: sourceTag || "local_rollover",
      yearLabel: String(a.yearLabel || "過年度アーカイブ"),
      archivedAt: String(a.archivedAt || ""),
      totals: {
        logCount: Number((a.totals && a.totals.logCount) || 0),
        totalMinutes: Number((a.totals && a.totals.totalMinutes) || 0),
        noteTagCount: Number((a.totals && a.totals.noteTagCount) || 0)
      },
      avgScore: exitAvg,
      growthDelta: delta,
      subjectCounts: subj,
      topViewpoints: Array.isArray(a.topViewpoints) ? a.topViewpoints.slice(0, 6) : [],
      nonCogScores: nc
    };
  }

  function listRolloverArchives() {
    var p54 = readJsonLS(P54_STORAGE_KEY, { rolloverArchives: [] }) || {};
    var p55 = loadP55State();
    var seen = {};
    var list = [];
    var localList = Array.isArray(p54.rolloverArchives) ? p54.rolloverArchives : [];
    for (var i = 0; i < localList.length; i++) {
      var norm = normalizeArchiveRecord(localList[i], "local_rollover");
      if (!seen[norm.id]) { seen[norm.id] = true; list.push(norm); }
    }
    for (var j = 0; j < p55.readOnlyArchives.length; j++) {
      var ro = normalizeArchiveRecord(p55.readOnlyArchives[j], "imported_readonly");
      if (!seen[ro.id]) { seen[ro.id] = true; list.push(ro); }
    }
    list.sort(function (a, b) {
      return String(a.archivedAt || a.yearLabel).localeCompare(String(b.archivedAt || b.yearLabel));
    });
    return list;
  }

  function inspectRolloverArchive(archiveId) {
    var list = listRolloverArchives();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === archiveId) return { ok: true, readOnly: true, archive: list[i] };
    }
    return { ok: false, error: "archive_not_found" };
  }

  function importArchiveBundleReadOnly(bundleOrJson) {
    try {
      var obj = typeof bundleOrJson === "string" ? JSON.parse(bundleOrJson) : bundleOrJson;
      if (!obj || obj.schema !== ROLLOVER_SCHEMA || !obj.body || !obj.checksum) {
        return { ok: false, error: "invalid_schema" };
      }
      var expected = fnv1aHex(JSON.stringify(obj.body));
      if (expected !== obj.checksum) {
        return { ok: false, error: "checksum_mismatch" };
      }
      var recs = obj.body.records || {};
      var p54Rec = recs[P54_STORAGE_KEY] ? stripTeacherFields(recs[P54_STORAGE_KEY]) : null;
      var incoming = (p54Rec && Array.isArray(p54Rec.rolloverArchives)) ? p54Rec.rolloverArchives : [];
      var st = loadP55State();
      var exist = {};
      st.readOnlyArchives.forEach(function (x) { exist[x.id] = true; });
      var added = 0;
      for (var i = 0; i < incoming.length; i++) {
        var norm = normalizeArchiveRecord(incoming[i], "imported_readonly");
        if (!exist[norm.id]) {
          st.readOnlyArchives.push(norm);
          exist[norm.id] = true;
          added++;
        }
      }
      if (added === 0 && recs[P52_STORAGE_KEY]) {
        var p52In = stripTeacherFields(recs[P52_STORAGE_KEY]);
        var logsIn = Array.isArray(p52In.logs) ? p52In.logs : [];
        var subjMap = {};
        SUBJECTS_10.forEach(function (s) { subjMap[s] = 0; });
        var scSum = 0;
        logsIn.forEach(function (lg) {
          var sb = normalizeSubject10(lg.subject || lg.subject10);
          subjMap[sb] = (subjMap[sb] || 0) + 1;
          scSum += Number(lg.totalScore || lg.score || 70);
        });
        var synth = normalizeArchiveRecord({
          id: "ro_bundle_" + obj.checksum,
          yearLabel: (obj.body.gradeLabel ? obj.body.gradeLabel + "（読込専用）" : "外部アーカイブ（読込専用）"),
          archivedAt: obj.body.exportedAt || new Date().toISOString(),
          totals: { logCount: logsIn.length, totalMinutes: logsIn.length * 10, noteTagCount: 0 },
          avgScore: logsIn.length > 0 ? Math.round((scSum / logsIn.length) * 10) / 10 : 0,
          subjectCounts: subjMap,
          topViewpoints: []
        }, "imported_readonly");
        if (!exist[synth.id]) {
          st.readOnlyArchives.push(synth);
          added++;
        }
      }
      if (st.readOnlyArchives.length > 30) st.readOnlyArchives = st.readOnlyArchives.slice(-30);
      saveP55State(st);
      return { ok: true, readOnly: true, addedCount: added, totalReadOnlyArchives: st.readOnlyArchives.length };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }

  function buildAnnualGrowthReport(opts) {
    var o = opts || {};
    var archives = listRolloverArchives();
    var current = computeCurrentYearSnapshot(o.currentYearLabel);
    var timeline = archives.slice();
    if (o.includeCurrent !== false) timeline.push(current);

    var subjectTotals = {};
    SUBJECTS_10.forEach(function (s) { subjectTotals[s] = 0; });
    var vpAgg = {};
    var totalLogs = 0;
    var totalMins = 0;

    for (var i = 0; i < timeline.length; i++) {
      var item = timeline[i];
      totalLogs += Number((item.totals && item.totals.logCount) || 0);
      totalMins += Number((item.totals && item.totals.totalMinutes) || 0);
      SUBJECTS_10.forEach(function (s) {
        subjectTotals[s] += Number((item.subjectCounts && item.subjectCounts[s]) || 0);
      });
      (item.topViewpoints || []).forEach(function (vp) {
        if (vp && vp.name) vpAgg[vp.name] = (vpAgg[vp.name] || 0) + Number(vp.count || 1);
      });
    }

    var first = timeline[0] || current;
    var latest = timeline[timeline.length - 1] || current;
    var scoreDelta = Math.round(((latest.avgScore || 0) - (first.avgScore || 0)) * 10) / 10;

    var nonCogTrend = NONCOG_KEYS.map(function (k) {
      var startVal = Number((first.nonCogScores && first.nonCogScores[k]) || 0);
      var endVal = Number((latest.nonCogScores && latest.nonCogScores[k]) || 0);
      return {
        key: k,
        label: NONCOG_LABELS[k] || k,
        first: startVal,
        latest: endVal,
        delta: Math.round((endVal - startVal) * 10) / 10
      };
    });
    var sortedNc = nonCogTrend.slice().sort(function (a, b) { return b.latest - a.latest; });
    var topStrength = sortedNc[0] || { key: "curiosity", label: NONCOG_LABELS.curiosity, latest: 0, delta: 0 };
    var nextEdge = sortedNc[sortedNc.length - 1] || { key: "metaCalib", label: NONCOG_LABELS.metaCalib, latest: 0, delta: 0 };

    var topViewpoints = Object.keys(vpAgg).map(function (name) {
      return { name: name, count: vpAgg[name] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 8);

    var result = stripTeacherFields({
      schema: "SL_ANNUAL_GROWTH_REPORT_V1",
      generatedAt: new Date().toISOString(),
      archiveCount: archives.length,
      periodCount: timeline.length,
      timeline: timeline,
      totals: {
        logCount: totalLogs,
        totalMinutes: totalMins,
        coveredSubjects: SUBJECTS_10.filter(function (s) { return subjectTotals[s] > 0; }).length
      },
      multiYearScoreDelta: scoreDelta,
      subjectTotals: subjectTotals,
      topViewpoints: topViewpoints,
      nonCogTrend: nonCogTrend,
      topStrength: topStrength,
      nextEdge: nextEdge
    });
    result.teacherDataExcluded = true;
    return result;
  }

  function buildAnnualReportA4Html(opts) {
    var o = opts || {};
    var rep = buildAnnualGrowthReport(o);
    var studentLabel = escHtml(o.studentLabel || "学習者");
    var pts = rep.timeline.map(function (t, idx) {
      var x = rep.timeline.length <= 1 ? 260 : Math.round(45 + (idx * 440) / (rep.timeline.length - 1));
      var y = Math.max(18, Math.min(110, Math.round(115 - Number(t.avgScore || 0))));
      return { x: x, y: y, label: t.yearLabel, sc: t.avgScore };
    });
    var poly = pts.map(function (p) { return p.x + "," + p.y; }).join(" ");
    var svgDots = pts.map(function (p) {
      return "<circle cx='" + p.x + "' cy='" + p.y + "' r='5' fill='#0284c7'/>" +
        "<text x='" + p.x + "' y='" + (p.y - 8) + "' text-anchor='middle' font-size='10' fill='#0f172a'>" + p.sc + "pt</text>" +
        "<text x='" + p.x + "' y='132' text-anchor='middle' font-size='10' fill='#334155'>" + escHtml(p.label) + "</text>";
    }).join("");

    var subjRows = SUBJECTS_10.map(function (s) {
      return "<tr><td>" + escHtml(s) + "</td><td>" + Number(rep.subjectTotals[s] || 0) + "件</td></tr>";
    }).join("");
    var ncRows = rep.nonCogTrend.map(function (n) {
      return "<tr><td>" + escHtml(n.label) + "</td><td>" + n.first + "</td><td>" + n.latest + "</td><td>" + (n.delta >= 0 ? "+" : "") + n.delta + "</td></tr>";
    }).join("");

    return "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'><title>年間・過年度 成長推移レポート</title>" +
      "<style>@page{size:A4;margin:14mm;}body{font-family:'Hiragino Kaku Gothic ProN','Meiryo',sans-serif;color:#0f172a;font-size:12px;line-height:1.5;}" +
      "h1{font-size:18px;margin:0 0 6px;border-bottom:2px solid #0284c7;padding-bottom:4px;}h2{font-size:14px;margin:12px 0 4px;color:#0369a1;}" +
      "table{width:100%;border-collapse:collapse;margin-top:4px;}th,td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left;}th{background:#f1f5f9;}" +
      ".grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}.box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;}</style></head><body>" +
      "<h1>年間・過年度 成長推移レポート（本人・保護者用）</h1>" +
      "<div class='box'>対象: <b>" + studentLabel + "</b> ／ 集計期間数: <b>" + rep.periodCount + "期</b> ／ 累計記録: <b>" + rep.totals.logCount + "回（" + rep.totals.totalMinutes + "分）</b> ／ 実施教科: <b>" + rep.totals.coveredSubjects + "/10教科</b> ／ 通算変化: <b>" + (rep.multiYearScoreDelta >= 0 ? "+" : "") + rep.multiYearScoreDelta + "pt</b></div>" +
      "<h2>1. 年度・期間またぎの到達推移</h2>" +
      "<svg width='540' height='142' viewBox='0 0 540 142' role='img' aria-label='年間成長推移グラフ'>" +
      "<line x1='30' y1='115' x2='510' y2='115' stroke='#94a3b8' stroke-width='1'/>" +
      (pts.length >= 2 ? "<polyline fill='none' stroke='#0284c7' stroke-width='2.5' points='" + poly + "'/>" : "") +
      svgDots + "</svg>" +
      "<div class='grid'><div><h2>2. 全10教科の積み上げ（技術・家庭分離）</h2><table><thead><tr><th>教科</th><th>記録件数</th></tr></thead><tbody>" + subjRows + "</tbody></table></div>" +
      "<div><h2>3. 非認知8軸の推移</h2><table><thead><tr><th>力</th><th>初期</th><th>最新</th><th>変化</th></tr></thead><tbody>" + ncRows + "</tbody></table></div></div>" +
      "<p style='margin-top:10px;'><b>光っている力:</b> " + escHtml(rep.topStrength.label) + " ／ <b>次の伸びしろ:</b> " + escHtml(rep.nextEdge.label) + "（教員所見データは一切含まれません）</p>" +
      CLOSE_BODY_TAG + CLOSE_HTML_TAG;
  }

  function encodeShareCode55(opts) {
    var o = opts || {};
    var rep = buildAnnualGrowthReport(o);
    var p52 = stripTeacherFields(readJsonLS(P52_STORAGE_KEY, { logs: [] }) || { logs: [] });
    var recentMoya = [];
    (Array.isArray(p52.logs) ? p52.logs : []).slice(-4).forEach(function (lg) {
      var q = String((lg && (lg.questionText || lg.moyamoya)) || "").trim();
      if (q) {
        recentMoya.push({
          s: normalizeSubject10(lg.subject || lg.subject10),
          q: q.slice(0, 80),
          vp: (Array.isArray(lg.viewpoints) && lg.viewpoints[0]) ? String(lg.viewpoints[0]).slice(0, 30) : ""
        });
      }
    });
    var payload = stripTeacherFields({
      v: 55,
      d: new Date().toISOString().slice(0, 10),
      pc: rep.periodCount,
      lc: rep.totals.logCount,
      tm: rep.totals.totalMinutes,
      sc: rep.timeline.length ? rep.timeline[rep.timeline.length - 1].avgScore : 0,
      dl: rep.multiYearScoreDelta,
      st: rep.topStrength.key,
      nx: rep.nextEdge.key,
      sb: rep.subjectTotals,
      vp: rep.topViewpoints.slice(0, 4).map(function (x) { return x.name; }),
      mm: recentMoya,
      msg: String(o.familyMessage || "").slice(0, 100)
    });
    var b64 = utf8ToB64(JSON.stringify(payload));
    var sig = fnv1aHex(b64 + "|SLCFG55");
    return {
      ok: true,
      code: SHARE_PREFIX + b64 + "." + sig,
      payload: payload
    };
  }

  function decodeShareCode55(code) {
    var raw = String(code || "").trim();
    if (raw.indexOf(SHARE_PREFIX) !== 0) return { ok: false, error: "invalid_prefix" };
    var rest = raw.slice(SHARE_PREFIX.length);
    var dot = rest.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var b64 = rest.slice(0, dot);
    var sig = rest.slice(dot + 1);
    if (fnv1aHex(b64 + "|SLCFG55") !== sig) return { ok: false, error: "checksum_mismatch" };
    try {
      var parsed = stripTeacherFields(JSON.parse(b64ToUtf8(b64)));
      if (!parsed || parsed.v !== 55) return { ok: false, error: "invalid_version" };
      return { ok: true, format: "SLCFG55", payload: parsed };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }

  /* ==========================================================================
   * 55c: Batch SLCFG51-55 Aggregator & 3-Min Lesson Moyamoya Hub (Teacher Only)
   * ========================================================================== */
  function unlockTeacherMode(pin) {
    if (isHomeStudyEdition()) {
      return { ok: false, error: "disabled_in_home_study_edition" };
    }
    var p = String(pin == null ? "" : pin).trim();
    if (p.length < 4) return { ok: false, error: "pin_too_short" };
    _mem.teacherUnlocked = true;
    return { ok: true, unlocked: true };
  }

  function relockTeacherMode() {
    _mem.teacherUnlocked = false;
    _mem.classBatchEntries = [];
    _mem.lastAnalysis = null;
    _mem.lastCsv = "";
    return { ok: true, unlocked: false, clearedEntries: true };
  }

  function isTeacherUnlocked() {
    if (isHomeStudyEdition()) return false;
    return !!_mem.teacherUnlocked;
  }

  function decodeGenericPrefixedCode(raw, prefix, salt) {
    if (raw.indexOf(prefix) !== 0) return { ok: false, error: "invalid_prefix" };
    var rest = raw.slice(prefix.length);
    var dot = rest.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var b64 = rest.slice(0, dot);
    var sig = rest.slice(dot + 1);
    var okSig = (fnv1aHex(b64 + "|" + salt) === sig) || (fnv1aHex(b64) === sig);
    if (!okSig) return { ok: false, error: "checksum_mismatch" };
    try {
      var data = stripTeacherFields(JSON.parse(b64ToUtf8(b64)));
      return { ok: true, payload: data };
    } catch (_) {
      return { ok: false, error: "parse_error" };
    }
  }

  function parseUnifiedShareCode(rawLine) {
    var line = String(rawLine || "").trim();
    if (!line) return { ok: false, error: "empty" };
    var label = "";
    var code = line;
    var sepIdx = line.indexOf("|");
    if (sepIdx > 0 && line.indexOf("SLCFG") > sepIdx) {
      label = line.slice(0, sepIdx).trim().slice(0, 24);
      code = line.slice(sepIdx + 1).trim();
    }
    var res = null;
    var format = "";

    if (code.indexOf("SLCFG55:") === 0) {
      format = "SLCFG55";
      res = decodeShareCode55(code);
    } else if (code.indexOf("SLCFG54:") === 0) {
      format = "SLCFG54";
      var p54Mod = SL.V18Phase54GrowthGalleryRollover;
      if (p54Mod) {
        var decFn54 = p54Mod.decodeShareCode54 || p54Mod.decodeTermShareCode54 || p54Mod.decodeShare54;
        if (typeof decFn54 === "function") {
          var r54 = decFn54(code);
          res = r54 && r54.ok ? { ok: true, payload: r54.payload || r54.data } : { ok: false, error: (r54 && r54.error) || "invalid_54" };
        }
      }
      if (!res) res = decodeGenericPrefixedCode(code, "SLCFG54:", "SLCFG54");
    } else if (code.indexOf("SLCFG53:") === 0) {
      format = "SLCFG53";
      var p53Mod = SL.V18Phase53ParentSummaryNoteTags;
      if (p53Mod && typeof p53Mod.decodeShareCode53 === "function") {
        var r53 = p53Mod.decodeShareCode53(code);
        res = r53 && r53.ok ? { ok: true, payload: r53.data || r53.payload } : { ok: false, error: (r53 && r53.error) || "invalid_53" };
      } else {
        res = decodeGenericPrefixedCode(code, "SLCFG53:", "SLCFG53");
      }
    } else if (code.indexOf("SLCFG51-") === 0) {
      format = "SLCFG51";
      var p51Mod = SL.V18Phase51HomeUxPortfolioPro;
      if (p51Mod && typeof p51Mod.decodeHomeSyncCode51 === "function") {
        var r51 = p51Mod.decodeHomeSyncCode51(code);
        res = r51 && r51.ok ? { ok: true, payload: r51.payload || r51.data } : { ok: false, error: (r51 && r51.error) || "invalid_51" };
      } else {
        res = decodeGenericPrefixedCode(code, "SLCFG51-", "SLCFG51");
      }
    } else {
      return { ok: false, error: "unsupported_prefix" };
    }

    if (!res || !res.ok) return { ok: false, error: (res && res.error) || "decode_failed" };
    var p = res.payload || {};
    var moyamoyaItems = [];
    if (Array.isArray(p.mm)) {
      p.mm.forEach(function (m) {
        if (m && m.q) moyamoyaItems.push({ subject: normalizeSubject10(m.s), text: String(m.q), viewpoint: String(m.vp || "") });
      });
    }
    if (Array.isArray(p.stamps) || Array.isArray(p.st)) {
      (p.stamps || p.st).forEach(function (st) {
        var ref = String((st && (st.reflection || st.r)) || "").trim();
        if (ref) moyamoyaItems.push({ subject: normalizeSubject10(st.unitName || st.u || p.uf || ""), text: ref, viewpoint: "" });
      });
    }
    if (p.uf && moyamoyaItems.length === 0) {
      moyamoyaItems.push({ subject: normalizeSubject10(p.uf), text: String(p.uf) + "の進め方や理由を整理したい", viewpoint: "" });
    }
    if (p.msg && moyamoyaItems.length === 0) {
      moyamoyaItems.push({ subject: "数学", text: String(p.msg), viewpoint: "" });
    }
    if (Array.isArray(p.vp) && p.vp.length > 0 && moyamoyaItems.length === 0) {
      moyamoyaItems.push({ subject: "数学", text: String(p.vp[0]) + "の使い方を確かめたい", viewpoint: String(p.vp[0]) });
    }

    return {
      ok: true,
      format: format,
      codeHash: fnv1aHex(code),
      label: label || ("端末_" + fnv1aHex(code).slice(0, 4)),
      logCount: Number(p.lc || p.n || (Array.isArray(p.st) ? p.st.length : 0) || 0),
      totalMinutes: Number(p.tm || p.m || 0),
      avgScore: Number(p.sc || p.exitAvg || 0),
      viewpoints: Array.isArray(p.vp) ? p.vp.slice(0, 6) : (Array.isArray(p.tv) ? p.tv.slice(0, 6) : []),
      moyamoyaItems: moyamoyaItems,
      payload: p
    };
  }

  function ingestShareCodeBatch(rawInput, opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var o = opts || {};
    var lines = Array.isArray(rawInput)
      ? rawInput.slice()
      : String(rawInput || "").split(/\r?\n/);
    if (o.replace) _mem.classBatchEntries = [];

    var seen = {};
    _mem.classBatchEntries.forEach(function (e) { seen[e.codeHash] = true; });

    var accepted = 0;
    var duplicates = 0;
    var rejected = [];

    for (var i = 0; i < lines.length; i++) {
      var ln = String(lines[i] || "").trim();
      if (!ln || ln.indexOf("#") === 0) continue;
      var parsed = parseUnifiedShareCode(ln);
      if (!parsed.ok) {
        rejected.push({ line: i + 1, error: parsed.error });
        continue;
      }
      if (seen[parsed.codeHash]) {
        duplicates++;
        continue;
      }
      seen[parsed.codeHash] = true;
      _mem.classBatchEntries.push(parsed);
      accepted++;
    }
    return {
      ok: true,
      acceptedCount: accepted,
      duplicateCount: duplicates,
      rejectedCount: rejected.length,
      rejected: rejected,
      totalEntries: _mem.classBatchEntries.length
    };
  }

  function classifyMoyamoyaType(text) {
    var s = String(text || "");
    for (var i = 0; i < MOYAMOYA_TYPES.length; i++) {
      var tp = MOYAMOYA_TYPES[i];
      for (var k = 0; k < tp.keywords.length; k++) {
        if (s.indexOf(tp.keywords[k]) >= 0) return tp;
      }
    }
    return MOYAMOYA_TYPES[2];
  }

  function analyzeClassMoyamoya(opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var o = opts || {};
    var items = [];

    for (var i = 0; i < _mem.classBatchEntries.length; i++) {
      var ent = _mem.classBatchEntries[i];
      (ent.moyamoyaItems || []).forEach(function (m) {
        items.push({
          label: ent.label,
          format: ent.format,
          subject: normalizeSubject10(m.subject),
          viewpoint: String(m.viewpoint || (ent.viewpoints && ent.viewpoints[0]) || "教科の見方・考え方"),
          text: String(m.text || "").trim()
        });
      });
    }
    if (Array.isArray(o.extraItems)) {
      o.extraItems.forEach(function (ex, idx) {
        if (!ex || !ex.text) return;
        items.push({
          label: String(ex.label || ("追加入力_" + (idx + 1))),
          format: "MANUAL",
          subject: normalizeSubject10(ex.subject),
          viewpoint: String(ex.viewpoint || "教科の見方・考え方"),
          text: String(ex.text).trim()
        });
      });
    }

    var bySubject = {};
    SUBJECTS_10.forEach(function (s) { bySubject[s] = 0; });
    var byTypeMap = {};
    MOYAMOYA_TYPES.forEach(function (tp) {
      byTypeMap[tp.id] = { id: tp.id, label: tp.label, count: 0, samples: [], meta: tp };
    });
    var vpCount = {};

    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      bySubject[it.subject] = (bySubject[it.subject] || 0) + 1;
      var tp = classifyMoyamoyaType(it.text);
      byTypeMap[tp.id].count++;
      if (byTypeMap[tp.id].samples.length < 3) {
        byTypeMap[tp.id].samples.push(it.subject + ": " + it.text.slice(0, 60));
      }
      if (it.viewpoint) vpCount[it.viewpoint] = (vpCount[it.viewpoint] || 0) + 1;
    }

    var groups = MOYAMOYA_TYPES.map(function (tp) {
      var gItem = byTypeMap[tp.id];
      return { id: gItem.id, label: gItem.label, count: gItem.count, samples: gItem.samples };
    }).sort(function (a, b) { return b.count - a.count; });

    var topGroup = groups[0] || { id: "evidence_reason", label: "根拠・理由づけの不足", count: 0, samples: [] };
    var topMeta = MOYAMOYA_TYPES.filter(function (tp) { return tp.id === topGroup.id; })[0] || MOYAMOYA_TYPES[2];
    var topSubject = SUBJECTS_10.slice().sort(function (a, b) { return (bySubject[b] || 0) - (bySubject[a] || 0); })[0];
    var topViewpoints = Object.keys(vpCount).map(function (k) {
      return { name: k, count: vpCount[k] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 5);

    var boardPlan = {
      focusSubject: topSubject,
      focusType: topGroup.label,
      meate: "『" + topGroup.label + "』をみんなで解き明かし、自分の言葉で説明しよう",
      pickedMoyamoya: items.slice(0, 2).map(function (x) { return "[" + x.subject + "] " + x.text; }),
      timeline3Min: [
        "0:00-1:00 家庭学習から出た代表的なモヤモヤを2つ板書提示",
        "1:00-2:00 どこが引っかかりポイントかをペアで30秒共有",
        "2:00-3:00 今日のめあてと見方・考え方を確認して本時の追究へ"
      ],
      prompts: {
        openingQuestion: topMeta.openingQ,
        shakeQuestion: topMeta.shakeQ,
        connectQuestion: topMeta.connectQ
      }
    };

    var out = {
      ok: true,
      entryCount: _mem.classBatchEntries.length,
      moyamoyaCount: items.length,
      bySubject: bySubject,
      groups: groups,
      topViewpoints: topViewpoints,
      boardPlan: boardPlan,
      items: items
    };
    _mem.lastAnalysis = out;
    return out;
  }

  function buildClassMoyamoyaCsv(opts) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!isTeacherUnlocked()) return { ok: false, error: "teacher_locked" };
    var ana = analyzeClassMoyamoya(opts);
    if (!ana.ok) return ana;
    var rows = [["匿名ラベル", "共有形式", "教科", "モヤモヤ類型", "見方・考え方", "モヤモヤ内容"]];
    for (var i = 0; i < ana.items.length; i++) {
      var it = ana.items[i];
      var tp = classifyMoyamoyaType(it.text);
      rows.push([it.label, it.format, it.subject, tp.label, it.viewpoint, it.text]);
    }
    var csv = "\uFEFF" + rows.map(function (r) { return r.map(csvSafeCell).join(","); }).join("\r\n");
    _mem.lastCsv = csv;
    return { ok: true, rowCount: ana.items.length, csv: csv };
  }

  /* ==========================================================================
   * UI Modal (Safe Escape / Home-Study Zero Teacher Render)
   * ========================================================================== */
  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (_mem.escHandler) {
      try { document.removeEventListener("keydown", _mem.escHandler); } catch (_) { void _; }
      _mem.escHandler = null;
    }
  }

  function renderModal(tab) {
    if (typeof document === "undefined" || !document.body) return null;
    closeModal();
    var homeOnly = isHomeStudyEdition();
    var activeTab = tab || "annual";
    if (homeOnly && activeTab === "classhub") activeTab = "annual";

    var status = getDemoStatus();
    var guide = getFiveMinuteIntroGuide();
    var rep = buildAnnualGrowthReport({});
    var share55 = encodeShareCode55({});

    var mkBtn = function (id, txt, cssText, extraAttr) {
      var b = document.createElement("button");
      b.type = "button";
      if (id) b.id = id;
      if (cssText) b.style.cssText = cssText;
      if (extraAttr) b.setAttribute(extraAttr[0], extraAttr[1]);
      b.textContent = txt;
      return b;
    };
    var mkB = function (txt) {
      var el = document.createElement("b");
      el.textContent = txt;
      return el;
    };
    var bodyEl = document.createElement("div");
    bodyEl.style.cssText = "font-size:13px;line-height:1.6;";
    if (activeTab === "demo") {
      var pSt = document.createElement("p");
      pSt.appendChild(mkB("デモ状態:"));
      pSt.appendChild(document.createTextNode(" "));
      if (status.active) {
        var spAct = document.createElement("span");
        spAct.style.color = "#fde047";
        spAct.textContent = "実行中";
        pSt.appendChild(spAct);
        pSt.appendChild(document.createTextNode("（" + String(status.demoLabel || "") + " / 退避キー " + status.backedUpKeyCount + "件）"));
      } else {
        pSt.appendChild(document.createTextNode("通常モード（本番データ）"));
      }
      bodyEl.appendChild(pSt);
      var dActs = document.createElement("div");
      dActs.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;";
      dActs.appendChild(mkBtn("p55-btn-demo-start", "🚀 安全デモ開始（本番退避）", "padding:7px 12px;border-radius:8px;border:none;background:#059669;color:#fff;cursor:pointer;"));
      dActs.appendChild(mkBtn("p55-btn-demo-end", "↩️ デモ終了＆本番100%復元", "padding:7px 12px;border-radius:8px;border:none;background:#dc2626;color:#fff;cursor:pointer;"));
      bodyEl.appendChild(dActs);
      var gBox = document.createElement("div");
      gBox.style.cssText = "background:#1e293b;border:1px solid #334155;border-radius:8px;padding:10px;margin-top:8px;";
      gBox.appendChild(mkB(String(guide.title || "")));
      var ol = document.createElement("ol");
      ol.style.cssText = "margin:6px 0 0 18px;padding:0;";
      for (var gi = 0; gi < guide.steps.length; gi++) {
        var gs = guide.steps[gi];
        var li = document.createElement("li");
        li.appendChild(mkB("[" + String(gs.min || "") + "] " + String(gs.title || "") + ":"));
        li.appendChild(document.createTextNode(" " + String(gs.note || "")));
        ol.appendChild(li);
      }
      gBox.appendChild(ol);
      bodyEl.appendChild(gBox);
    } else if (activeTab === "annual") {
      var pRep1 = document.createElement("p");
      pRep1.appendChild(mkB("過年度アーカイブ:"));
      pRep1.appendChild(document.createTextNode(" " + rep.archiveCount + "件 ／ "));
      pRep1.appendChild(mkB("集計期間:"));
      pRep1.appendChild(document.createTextNode(" " + rep.periodCount + "期 ／ "));
      pRep1.appendChild(mkB("通算記録:"));
      pRep1.appendChild(document.createTextNode(" " + rep.totals.logCount + "回（" + rep.totals.totalMinutes + "分） ／ "));
      pRep1.appendChild(mkB("実施教科:"));
      pRep1.appendChild(document.createTextNode(" " + rep.totals.coveredSubjects + "/10"));
      bodyEl.appendChild(pRep1);
      var pRep2 = document.createElement("p");
      pRep2.appendChild(mkB("光っている力:"));
      pRep2.appendChild(document.createTextNode(" " + String(rep.topStrength.label || "") + " ／ "));
      pRep2.appendChild(mkB("次の伸びしろ:"));
      pRep2.appendChild(document.createTextNode(" " + String(rep.nextEdge.label || "")));
      bodyEl.appendChild(pRep2);
      var shWrap = document.createElement("div");
      shWrap.style.margin = "8px 0";
      var shLbl = document.createElement("label");
      shLbl.style.fontSize = "12px";
      shLbl.textContent = "SLCFG55 年間成長共有コード（教員所見遮断済）:";
      var shTa = document.createElement("textarea");
      shTa.id = "p55-share55-out";
      shTa.readOnly = true;
      shTa.style.cssText = "width:100%;height:56px;background:#0f172a;color:#a7f3d0;border:1px solid #475569;border-radius:6px;padding:6px;";
      shTa.value = String(share55.code || "");
      shTa.textContent = String(share55.code || "");
      shWrap.appendChild(shLbl);
      shWrap.appendChild(shTa);
      bodyEl.appendChild(shWrap);
      bodyEl.appendChild(mkBtn("p55-btn-annual-a4", "🖨️ 年間成長推移A4プレビュー", "padding:7px 12px;border-radius:8px;border:none;background:#0284c7;color:#fff;cursor:pointer;"));
    } else if (activeTab === "classhub" && !homeOnly) {
      var unlocked = isTeacherUnlocked();
      var pCh = document.createElement("p");
      pCh.appendChild(document.createTextNode("教員専用：複数端末の "));
      var codeEl = document.createElement("code");
      codeEl.textContent = "SLCFG51〜55";
      pCh.appendChild(codeEl);
      pCh.appendChild(document.createTextNode(" コードを完全ローカルで一括集約し、授業導入3分のモヤモヤ板書案・発問ヒントを生成します（家庭学習版では完全遮断）。"));
      bodyEl.appendChild(pCh);
      if (!unlocked) {
        var pinRow = document.createElement("div");
        pinRow.style.cssText = "display:flex;gap:8px;margin-bottom:8px;";
        var pinInp = document.createElement("input");
        pinInp.id = "p55-teacher-pin";
        pinInp.type = "password";
        pinInp.placeholder = "教員PIN（4文字以上）";
        pinInp.style.cssText = "padding:6px 8px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;";
        pinRow.appendChild(pinInp);
        pinRow.appendChild(mkBtn("p55-btn-unlock", "🔓 ロック解除", "padding:6px 12px;border-radius:8px;border:none;background:#be123c;color:#fff;cursor:pointer;"));
        bodyEl.appendChild(pinRow);
      } else {
        var inWrap = document.createElement("div");
        inWrap.style.marginBottom = "8px";
        var taIn = document.createElement("textarea");
        taIn.id = "p55-batch-in";
        taIn.rows = 4;
        taIn.placeholder = "1行1コードで SLCFG51-/53:/54:/55: を貼り付け";
        taIn.style.cssText = "width:100%;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:6px;";
        var actRow = document.createElement("div");
        actRow.style.cssText = "display:flex;gap:8px;margin-top:6px;";
        actRow.appendChild(mkBtn("p55-btn-ingest", "📥 一括検証＆モヤモヤ分析", "padding:6px 12px;border-radius:8px;border:none;background:#4f46e5;color:#fff;cursor:pointer;"));
        actRow.appendChild(mkBtn("p55-btn-relock", "🔒 再ロック＆メモリ消去", "padding:6px 12px;border-radius:8px;border:none;background:#475569;color:#fff;cursor:pointer;"));
        var preOut = document.createElement("pre");
        preOut.id = "p55-class-out";
        preOut.style.cssText = "margin-top:8px;max-height:150px;overflow:auto;background:#0f172a;padding:8px;border-radius:6px;font-size:11px;";
        inWrap.appendChild(taIn);
        inWrap.appendChild(actRow);
        inWrap.appendChild(preOut);
        bodyEl.appendChild(inWrap);
      }
    }

    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.style.cssText = "position:fixed;inset:0;z-index:2147482600;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:14px;";
    var panel = document.createElement("div");
    panel.style.cssText = "width:min(780px,100%);max-height:90vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;padding:16px;font-family:sans-serif;";
    var topRow = document.createElement("div");
    topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;";
    var h2 = document.createElement("h2");
    h2.style.cssText = "margin:0;font-size:17px;";
    h2.textContent = "🧭 1年の成長まとめ＆体験モード";
    topRow.appendChild(h2);
    topRow.appendChild(mkBtn("p55-close-btn", "閉じる", "padding:5px 10px;border-radius:8px;border:1px solid #64748b;background:#1e293b;color:#f8fafc;cursor:pointer;"));
    panel.appendChild(topRow);
    var tabsRow = document.createElement("div");
    tabsRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;";
    tabsRow.appendChild(mkBtn("p55-tab-annual", "📊 年間成長・過年度アーカイブ", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (activeTab === "annual" ? "#0284c7" : "#1e293b") + ";color:#fff;cursor:pointer;"));
    tabsRow.appendChild(mkBtn("p55-tab-demo", "🚀 安全デモ体験＆ガイド", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (activeTab === "demo" ? "#059669" : "#1e293b") + ";color:#fff;cursor:pointer;"));
    if (!homeOnly) {
      tabsRow.appendChild(mkBtn("p55-tab-classhub", "👩‍🏫 学級コード集約・導入3分分析", "padding:6px 10px;border-radius:8px;border:1px solid #475569;background:" + (activeTab === "classhub" ? "#be123c" : "#1e293b") + ";color:#fff;cursor:pointer;", ["data-v18-teacher-only", "1"]));
    }
    panel.appendChild(tabsRow);
    panel.appendChild(bodyEl);
    wrap.appendChild(panel);

    document.body.appendChild(wrap);
    var bind = function (sel, fn) {
      var b = wrap.querySelector(sel);
      if (b) b.addEventListener("click", fn);
    };
    bind("#p55-close-btn", closeModal);
    bind("#p55-tab-annual", function () { renderModal("annual"); });
    bind("#p55-tab-demo", function () { renderModal("demo"); });
    if (!homeOnly) bind("#p55-tab-classhub", function () { renderModal("classhub"); });
    bind("#p55-btn-demo-start", function () { startDemoSession({}); renderModal("demo"); });
    bind("#p55-btn-demo-end", function () { endDemoSession(); renderModal("demo"); });
    bind("#p55-btn-annual-a4", function () {
      var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
      if (_v24 && typeof _v24.openSafePrintWindow === "function") _v24.openSafePrintWindow(buildAnnualReportA4Html({})); // Phase 156
    });
    if (!homeOnly) {
      bind("#p55-btn-unlock", function () {
        var inp = wrap.querySelector("#p55-teacher-pin");
        unlockTeacherMode(inp ? inp.value : "");
        renderModal("classhub");
      });
      bind("#p55-btn-ingest", function () {
        var ta = wrap.querySelector("#p55-batch-in");
        var out = wrap.querySelector("#p55-class-out");
        var r = ingestShareCodeBatch(ta ? ta.value : "", { replace: true });
        var ana = analyzeClassMoyamoya({});
        if (out) out.textContent = JSON.stringify({ ingest: r, boardPlan: ana.boardPlan, groups: ana.groups }, null, 2);
      });
      bind("#p55-btn-relock", function () { relockTeacherMode(); renderModal("classhub"); });
    }

    _mem.escHandler = function (ev) {
      if (ev && ev.key === "Escape") {
        if (typeof ev.stopPropagation === "function") ev.stopPropagation();
        closeModal();
      }
    };
    try { document.addEventListener("keydown", _mem.escHandler); } catch (_) { void _; }
    return wrap;
  }

  function openModal(initialTab) {
    return renderModal(initialTab || "annual");
  }

  function clearP55State() {
    relockTeacherMode();
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(P55_STORAGE_KEY);
        localStorage.removeItem(P55_DEMO_BACKUP_KEY);
      }
    } catch (_) { void _; }
  }

  SL.V18Phase55DemoArchiveClassHub = {
    _ver: 1,
    offlineLocalOnly: true,
    STORAGE_KEY: P55_STORAGE_KEY,
    DEMO_BACKUP_KEY: P55_DEMO_BACKUP_KEY,
    SUBJECTS_10: SUBJECTS_10,
    MOYAMOYA_TYPES: MOYAMOYA_TYPES,
    isHomeStudyEdition: isHomeStudyEdition,
    isDemoActive: isDemoActive,
    getDemoStatus: getDemoStatus,
    startDemoSession: startDemoSession,
    endDemoSession: endDemoSession,
    getFiveMinuteIntroGuide: getFiveMinuteIntroGuide,
    listRolloverArchives: listRolloverArchives,
    inspectRolloverArchive: inspectRolloverArchive,
    importArchiveBundleReadOnly: importArchiveBundleReadOnly,
    buildAnnualGrowthReport: buildAnnualGrowthReport,
    buildAnnualReportA4Html: buildAnnualReportA4Html,
    encodeShareCode55: encodeShareCode55,
    decodeShareCode55: decodeShareCode55,
    unlockTeacherMode: unlockTeacherMode,
    relockTeacherMode: relockTeacherMode,
    isTeacherUnlocked: isTeacherUnlocked,
    parseUnifiedShareCode: parseUnifiedShareCode,
    ingestShareCodeBatch: ingestShareCodeBatch,
    analyzeClassMoyamoya: analyzeClassMoyamoya,
    buildClassMoyamoyaCsv: buildClassMoyamoyaCsv,
    openModal: openModal,
    closeModal: closeModal,
    clearP55State: clearP55State
  };
})();
