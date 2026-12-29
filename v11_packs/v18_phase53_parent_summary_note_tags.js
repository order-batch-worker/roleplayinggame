/* ============================================================================
 * Star Lineage DX - Phase 53: Parent A4 Summary, SLCFG53 Share & Paper Note Tags
 * Local-only / Zero external API / Non-destructive hook / Teacher-data stripped
 * ============================================================================ */
(function () {
  "use strict";
  var g = typeof window !== "undefined" ? window : globalThis;
  var SL = g.SL = g.SL || {};
  if (SL.V18Phase53ParentSummaryNoteTags && SL.V18Phase53ParentSummaryNoteTags._ver >= 1) return;

  var P52_STORAGE_KEY = "sl_v18_p52_home_eval_v1";
  var P53_STORAGE_KEY = "sl_v18_p53_parent_note_tags_v1";
  var MODAL_ID = "v18-p53-modal";
  var SHARE_PREFIX = "SLCFG53:";

  var TEACHER_FORBIDDEN_KEYS = [
    "teacherSummary", "teacherMemo", "teacherNote", "teacherComment",
    "teacherEval", "staffMemo", "staffOnly", "shoken", "teacher_summary"
  ];

  var SUBJECT_VIEWPOINTS_10 = {
    "国語": [
      "言葉による見方・考え方（語彙・表現の効果）",
      "文章の構成や展開のつながりに着目",
      "筆者の主張と根拠の関係を整理",
      "自分の考えと他者の視点を比較"
    ],
    "社会": [
      "空間的・時間的な広がりや推移に着目",
      "資料や統計から多面的・多角的に考察",
      "出来事の背景・原因と結果のつながり",
      "現代社会の課題と自分の生活との関連"
    ],
    "数学": [
      "数量や図形の性質・関係に着目",
      "根拠を明らかにして筋道立てて説明",
      "条件を変えて一般化・統合的に考察",
      "表・式・グラフを相互に関連付けて表現"
    ],
    "理科": [
      "条件制御・比較しながら規則性を見いだす",
      "原因と結果（因果関係）を科学的に説明",
      "質的・実体的な視点やエネルギー・粒子の見方",
      "観察・実験の誤差や改善点を振り返る"
    ],
    "英語": [
      "目的・場面・状況に応じた表現の選択",
      "文の構造や語順のルールに着目",
      "相手意識をもって理由や具体例を添える",
      "既習表現を組み合わせて自分の言葉で発信"
    ],
    "音楽": [
      "音色・リズム・旋律・強弱の働きに着目",
      "音楽の構造と曲想の関わりを味わう",
      "表現の意図をもって工夫・試行錯誤"
    ],
    "美術": [
      "形や色彩・材料・光などの造形要素に着目",
      "主題や意図に合わせて構成を工夫",
      "作品のよさや表現の違いを多角的に鑑賞"
    ],
    "保健体育": [
      "体の動きのコツ・技能のポイントを言語化",
      "課題に応じた練習計画や安全面の工夫",
      "健康・生活習慣と心身のつながりを考察"
    ],
    "技術": [
      "生活や社会における技術的課題を発見",
      "安全性・効率性・環境負荷などの最適化",
      "設計・製作・プログラムの試行と改善"
    ],
    "家庭": [
      "家族・地域の生活課題と自立に向けた工夫",
      "栄養・資源・消費など持続可能な実践",
      "計画・実践・振り返りの生活改善サイクル"
    ]
  };

  var DOMAIN_LABELS = [
    { key: "d1", label: "計画・見通し" },
    { key: "d2", label: "学び方の工夫" },
    { key: "d3", label: "教科の見方・深まり" },
    { key: "d4", label: "粘り強さ・自己調整" },
    { key: "d5", label: "ふり返り・次への一歩" }
  ];

  var NONCOG_LABELS = {
    grit: "コツコツ粘り強さ",
    curiosity: "なぜ？と調べる探究心",
    metacog: "自分の学びを見つめる力",
    planning: "見通しを立てる計画力",
    flexibility: "やり方を変える柔軟さ",
    reflection: "言葉で振り返る力",
    autonomy: "自分で決めて動く主体性",
    resilience: "つまずきから立て直す力"
  };

  function isHomeStudyEdition() {
    return !!(g.__SL_HOME_STUDY_EDITION__ || (SL && SL.__HOME_STUDY_EDITION__));
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + dd;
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

  function normalizeSubject10(raw) {
    if (SL.V18Phase52HomeEvalFeedbackPro && typeof SL.V18Phase52HomeEvalFeedbackPro.normalizeSubject10 === "function") {
      try {
        var r = SL.V18Phase52HomeEvalFeedbackPro.normalizeSubject10(raw);
        if (SUBJECT_VIEWPOINTS_10[r]) return r;
      } catch (err) { void err; }
    }
    var s = String(raw || "").trim();
    if (SUBJECT_VIEWPOINTS_10[s]) return s;
    if (/算数|数学|math/i.test(s)) return "数学";
    if (/国語|漢字|読解|作文/.test(s)) return "国語";
    if (/社会|地理|歴史|公民|生活/.test(s)) return "社会";
    if (/理科|科学|実験/.test(s)) return "理科";
    if (/英語|外国語|english/i.test(s)) return "英語";
    if (/音楽/.test(s)) return "音楽";
    if (/美術|図工/.test(s)) return "美術";
    if (/保健|体育/.test(s)) return "保健体育";
    if (/技術|情報|プログラミング/.test(s)) return "技術";
    if (/家庭|調理|裁縫/.test(s)) return "家庭";
    return "数学";
  }

  function stripTeacherFields(obj) {
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(stripTeacherFields);
    var out = {};
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var lk = k.toLowerCase();
      if (TEACHER_FORBIDDEN_KEYS.indexOf(k) >= 0 || lk.indexOf("teacher") >= 0 || lk.indexOf("shoken") >= 0) {
        continue;
      }
      out[k] = stripTeacherFields(obj[k]);
    }
    return out;
  }

  function sanitizeParentText(text) {
    var s = String(text == null ? "" : text).trim();
    s = s.replace(/【5領域・個人内形成的見取り】[\s\S]*/g, "");
    s = s.replace(/教員所見[:：]?[\s\S]*/g, "");
    s = s.replace(/所見用[\s\S]*/g, "");
    return s.trim();
  }

  function defaultP53State() {
    return {
      ver: 1,
      noteTags: [],
      receivedShares: [],
      lastExportAt: ""
    };
  }

  function loadP53State() {
    try {
      if (typeof localStorage === "undefined") return defaultP53State();
      var raw = localStorage.getItem(P53_STORAGE_KEY);
      if (!raw) return defaultP53State();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaultP53State();
      if (!Array.isArray(parsed.noteTags)) parsed.noteTags = [];
      if (!Array.isArray(parsed.receivedShares)) parsed.receivedShares = [];
      return parsed;
    } catch (_) {
      return defaultP53State();
    }
  }

  function saveP53State(st) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(P53_STORAGE_KEY, JSON.stringify(st));
      }
    } catch (err) { void err; }
    return st;
  }

  function clearP53State() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(P53_STORAGE_KEY);
    } catch (err) { void err; }
  }

  function readP52StateReadOnly() {
    try {
      if (typeof localStorage === "undefined") return { logs: [], weeklyBoard: null };
      var raw = localStorage.getItem(P52_STORAGE_KEY);
      if (!raw) return { logs: [], weeklyBoard: null };
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return { logs: [], weeklyBoard: null };
      return stripTeacherFields(parsed);
    } catch (_) {
      return { logs: [], weeklyBoard: null };
    }
  }

  function toBase64Url(str) {
    var utf8 = unescape(encodeURIComponent(String(str || "")));
    var b64;
    if (typeof btoa === "function") {
      b64 = btoa(utf8);
    } else if (typeof Buffer !== "undefined") {
      b64 = Buffer.from(String(str || ""), "utf8").toString("base64");
    } else {
      throw new Error("base64_unavailable");
    }
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function fromBase64Url(b64url) {
    var b64 = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    if (typeof atob === "function") {
      return decodeURIComponent(escape(atob(b64)));
    }
    if (typeof Buffer !== "undefined") {
      return Buffer.from(b64, "base64").toString("utf8");
    }
    throw new Error("base64_unavailable");
  }

  /* --- 53b: Paper Note Photo Tagging API --- */
  function getViewpointPresets(subject) {
    var subj = normalizeSubject10(subject);
    return (SUBJECT_VIEWPOINTS_10[subj] || SUBJECT_VIEWPOINTS_10["数学"]).slice();
  }

  function upsertNoteTag(input) {
    var inp = input && typeof input === "object" ? input : {};
    var st = loadP53State();
    var id = String(inp.id || ("ntag_" + Date.now() + "_" + Math.floor(Math.random() * 10000)));
    var subj = normalizeSubject10(inp.subject || "数学");
    var rawTags = Array.isArray(inp.viewpointTags) ? inp.viewpointTags : (inp.viewpoint ? [inp.viewpoint] : []);
    var seen = {};
    var cleanTags = [];
    for (var i = 0; i < rawTags.length; i++) {
      var t = sanitizeParentText(rawTags[i]).slice(0, 60);
      if (t && !seen[t]) {
        seen[t] = true;
        cleanTags.push(t);
      }
    }
    var rec = {
      id: id,
      date: String(inp.date || todayKey()).slice(0, 16),
      subject: subj,
      unit: sanitizeParentText(inp.unit || "自由テーマ・復習").slice(0, 60),
      viewpointTags: cleanTags.length ? cleanTags : [getViewpointPresets(subj)[0]],
      oneLineMemo: sanitizeParentText(inp.oneLineMemo || "").slice(0, 140),
      photoAttached: inp.photoAttached !== false,
      photoLabel: sanitizeParentText(inp.photoLabel || (inp.photoAttached === false ? "記録のみ" : "紙ノート写真添付")).slice(0, 48),
      autoDraft: !!inp.autoDraft,
      updatedAt: todayKey()
    };
    var idx = -1;
    for (var j = 0; j < st.noteTags.length; j++) {
      if (st.noteTags[j].id === id) { idx = j; break; }
    }
    if (idx >= 0) st.noteTags[idx] = rec;
    else st.noteTags.unshift(rec);
    if (st.noteTags.length > 300) st.noteTags = st.noteTags.slice(0, 300);
    saveP53State(st);
    return rec;
  }

  function listNoteTags(filter) {
    var f = filter && typeof filter === "object" ? filter : {};
    var st = loadP53State();
    var subjFilter = f.subject && f.subject !== "ALL" ? normalizeSubject10(f.subject) : "";
    var kw = String(f.keyword || "").trim().toLowerCase();
    var vp = String(f.viewpoint || "").trim();
    var list = st.noteTags.filter(function (item) {
      if (subjFilter && item.subject !== subjFilter) return false;
      if (f.photoOnly && !item.photoAttached) return false;
      if (vp && (!Array.isArray(item.viewpointTags) || item.viewpointTags.indexOf(vp) < 0)) return false;
      if (kw) {
        var hay = (item.subject + " " + item.unit + " " + (item.viewpointTags || []).join(" ") + " " + item.oneLineMemo + " " + item.date).toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
    return list;
  }

  function deleteNoteTag(id) {
    var st = loadP53State();
    var before = st.noteTags.length;
    st.noteTags = st.noteTags.filter(function (x) { return x.id !== id; });
    saveP53State(st);
    return { ok: st.noteTags.length < before, remaining: st.noteTags.length };
  }

  function getNoteTagSummary() {
    var tags = listNoteTags({});
    var bySubject = {};
    var vpCounts = {};
    var photoCount = 0;
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      bySubject[t.subject] = (bySubject[t.subject] || 0) + 1;
      if (t.photoAttached) photoCount++;
      var vps = Array.isArray(t.viewpointTags) ? t.viewpointTags : [];
      for (var j = 0; j < vps.length; j++) {
        vpCounts[vps[j]] = (vpCounts[vps[j]] || 0) + 1;
      }
    }
    var topViewpoints = Object.keys(vpCounts).map(function (k) {
      return { tag: k, count: vpCounts[k] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 5);
    return {
      totalTags: tags.length,
      photoTaggedCount: photoCount,
      bySubject: bySubject,
      topViewpoints: topViewpoints,
      recentTags: tags.slice(0, 5)
    };
  }

  /* --- 53a: Read-Only Snapshot & Parent/Conference A4 Summary --- */
  function extractDomainScore(log, idx) {
    if (!log) return 0;
    if (Array.isArray(log.domains) && log.domains[idx]) {
      var d = log.domains[idx];
      if (typeof d.score === "number") return d.score;
      if (typeof d.microLevel === "number") return Math.round((d.microLevel / 15) * 100);
      if (typeof d.level === "number") return Math.round((d.level / 3) * 100);
    }
    if (log.domainScores && typeof log.domainScores[idx] === "number") return log.domainScores[idx];
    if (typeof log.totalScore === "number") return log.totalScore;
    return 60;
  }

  function scoreToSurfaceLv(score) {
    if (score >= 78) return { lv: 3, label: "Lv.3 自分で広げる・深める" };
    if (score >= 55) return { lv: 2, label: "Lv.2 工夫して進める" };
    return { lv: 1, label: "Lv.1 基本のリズムづくり" };
  }

  function buildParentHints(snapshot) {
    var hints = [];
    if (snapshot.photoFairCount > 0 || snapshot.noteTagSummary.photoTaggedCount > 0) {
      hints.push("紙ノートの工夫（図・色分け・自分の言葉）を1つ指さして「ここが分かりやすいね」と具体的に認めてあげてください。");
    } else {
      hints.push("点数よりも「今日も机に向かえたこと」「自分で選んだやり方」を最初に1つ言葉にして認めてあげてください。");
    }
    if (snapshot.topNonCog.length > 0) {
      hints.push("最近の強みは「" + snapshot.topNonCog[0].label + "」です。「どうやって工夫したの？」と作戦を尋ねると振り返りが深まります。");
    } else {
      hints.push("週末に5分だけ「今週うまくいったやり方」と「来週ちょっと試したいこと」を一緒に眺めると次の見通しが立ちます。");
    }
    if (snapshot.yutoriCount > 0) {
      hints.push("学習のリズムが安定してきたサインが出ています。ゆとりがある日に別の教科や「なぜ？」の一言メモへ広げると効果的です。");
    } else {
      hints.push("疲れている日は10分だけのミニチャレンジでも十分です。続けやすい時間帯を一緒に決めておくと習慣化しやすくなります。");
    }
    return hints;
  }

  function collectHomeStudySnapshot(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var maxLogs = Number(o.maxLogs) > 0 ? Number(o.maxLogs) : 30;
    var p52 = readP52StateReadOnly();
    var allLogs = Array.isArray(p52.logs) ? p52.logs : [];
    var recent = allLogs.slice(-maxLogs);

    var totalMinutes = 0;
    var photoFairCount = 0;
    var yutoriCount = 0;
    var subjCounts = {};
    var domSums = [0, 0, 0, 0, 0];
    var nonCogSums = {};

    for (var i = 0; i < recent.length; i++) {
      var l = stripTeacherFields(recent[i] || {});
      var mins = Number(l.minutes || l.durationMinutes || 15);
      if (isFinite(mins) && mins > 0) totalMinutes += mins;
      if (l.photoFairnessAdjusted) photoFairCount++;
      if (l.yutori && l.yutori.triggered) yutoriCount++;
      var s10 = normalizeSubject10(l.subject || "数学");
      subjCounts[s10] = (subjCounts[s10] || 0) + 1;
      for (var d = 0; d < 5; d++) {
        domSums[d] += extractDomainScore(l, d);
      }
      var nc = l.nonCog || l.nonCogScores || null;
      if (nc && typeof nc === "object") {
        var nk = Object.keys(nc);
        for (var j = 0; j < nk.length; j++) {
          var v = Number(nc[nk[j]]);
          if (isFinite(v)) nonCogSums[nk[j]] = (nonCogSums[nk[j]] || 0) + v;
        }
      }
    }

    var denom = recent.length || 1;
    var domainSummary = DOMAIN_LABELS.map(function (dl, idx) {
      var avg = recent.length ? Math.round(domSums[idx] / denom) : 0;
      var lvInfo = scoreToSurfaceLv(avg);
      return {
        key: dl.key,
        label: dl.label,
        avgScore: avg,
        level: recent.length ? lvInfo.lv : 0,
        levelLabel: recent.length ? lvInfo.label : "記録待ち"
      };
    });

    var topNonCog = Object.keys(nonCogSums).map(function (k) {
      return {
        key: k,
        label: NONCOG_LABELS[k] || k,
        avg: Math.round(nonCogSums[k] / denom)
      };
    }).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 3);

    var wb = p52.weeklyBoard && typeof p52.weeklyBoard === "object" ? stripTeacherFields(p52.weeklyBoard) : null;
    var weeklyGoal = wb ? sanitizeParentText(wb.weeklyGoal || wb.goal || "") : "";
    var weekendQuestion = wb ? sanitizeParentText(wb.weekendQuestion || "") : "";

    var noteTagSummary = getNoteTagSummary();
    var firstDate = recent.length ? String(recent[0].date || todayKey()) : todayKey();
    var lastDate = recent.length ? String(recent[recent.length - 1].date || todayKey()) : todayKey();

    var snapshot = {
      offlineLocalOnly: true,
      teacherDataStripped: true,
      generatedDate: todayKey(),
      periodLabel: recent.length ? (firstDate + " 〜 " + lastDate) : (todayKey() + "（記録準備中）"),
      logCount: recent.length,
      totalLogCount: allLogs.length,
      totalMinutes: totalMinutes,
      photoFairCount: photoFairCount,
      yutoriCount: yutoriCount,
      subjectCounts: subjCounts,
      domainSummary: domainSummary,
      topNonCog: topNonCog,
      weeklyGoal: weeklyGoal,
      weekendQuestion: weekendQuestion,
      noteTagSummary: noteTagSummary
    };
    snapshot.parentHints = buildParentHints(snapshot);
    return snapshot;
  }

  function buildParentA4Html(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var snap = o.snapshot || collectHomeStudySnapshot(o);
    var studentLabel = sanitizeParentText(o.studentName || "家庭学習の記録");
    var familyMsg = sanitizeParentText(o.familyMessage || "");

    var domRows = snap.domainSummary.map(function (d) {
      return "<tr><td>" + escHtml(d.label) + "</td><td style='text-align:center;'>" +
        escHtml(d.level ? ("Lv." + d.level) : "-") + "</td><td>" +
        escHtml(d.levelLabel) + "</td></tr>";
    }).join("");

    var ncItems = snap.topNonCog.length
      ? snap.topNonCog.map(function (n) { return "<li><b>" + escHtml(n.label) + "</b></li>"; }).join("")
      : "<li>家庭学習の記録が増えると、伸びている非認知の力（粘り強さ・工夫・振り返り等）が表示されます。</li>";

    var tagRows = snap.noteTagSummary.recentTags.length
      ? snap.noteTagSummary.recentTags.map(function (t) {
          return "<tr><td>" + escHtml(t.date) + "</td><td>" + escHtml(t.subject) +
            "</td><td>" + escHtml(t.unit) + "</td><td>" +
            escHtml((t.viewpointTags || []).join("／")) +
            (t.oneLineMemo ? ("<div style='color:#475569;font-size:11px;'>" + escHtml(t.oneLineMemo) + "</div>") : "") +
            "</td></tr>";
        }).join("")
      : "<tr><td colspan='4' style='color:#64748b;'>まだ紙ノート写真タグの登録はありません（ノートタグ画面から教科・見方タグを付けられます）。</td></tr>";

    var hintItems = snap.parentHints.map(function (h) {
      return "<li>" + escHtml(h) + "</li>";
    }).join("");

    var subjList = Object.keys(snap.subjectCounts).map(function (k) {
      return escHtml(k + " " + snap.subjectCounts[k] + "回");
    }).join(" ／ ") || "記録待ち";

    return "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'>" +
      "<title>家庭学習 保護者・三者面談 A4サマリー</title>" +
      "<style>" +
      "@page{size:A4 portrait;margin:12mm;}" +
      "body{font-family:'Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,sans-serif;color:#0f172a;margin:0;padding:16px;background:#fff;font-size:12px;line-height:1.5;}" +
      "h1{font-size:17px;margin:0 0 4px;color:#065f46;border-bottom:2px solid #10b981;padding-bottom:4px;}" +
      "h2{font-size:13px;margin:12px 0 4px;color:#0f766e;background:#ecfdf5;padding:3px 8px;border-left:4px solid #10b981;}" +
      ".meta{font-size:11px;color:#475569;margin-bottom:8px;}" +
      ".kpis{display:flex;gap:8px;margin:8px 0;}" +
      ".kpi{flex:1;border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;background:#f8fafc;}" +
      ".kpi b{display:block;font-size:15px;color:#0f172a;}" +
      "table{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:11px;}" +
      "th,td{border:1px solid #cbd5e1;padding:4px 6px;text-align:left;vertical-align:top;}" +
      "th{background:#f1f5f9;}" +
      ".box{border:1px solid #cbd5e1;border-radius:6px;padding:8px;min-height:46px;margin-top:4px;}" +
      ".foot{margin-top:10px;font-size:10px;color:#64748b;text-align:right;}" +
      "@media print{.no-print{display:none!important;}}" +
      "<" + "/style><" + "/head><body>" +
      "<div class='no-print' style='margin-bottom:10px;text-align:right;'><button type='button' data-sl-print-act='print' style='padding:6px 14px;background:#059669;color:#fff;border:0;border-radius:6px;cursor:pointer;'>🖨️ A4で印刷・PDF保存</button></div>" +
      "<h1>🌱 家庭学習 保護者・三者面談 A4サマリー（" + escHtml(studentLabel) + "）</h1>" +
      "<div class='meta'>対象期間：" + escHtml(snap.periodLabel) + " ／ 作成日：" + escHtml(snap.generatedDate) + " ／ 完全ローカル生成（教員所見は非表示）</div>" +
      "<div class='kpis'>" +
      "<div class='kpi'>取組回数<b>" + escHtml(snap.logCount) + " 回</b></div>" +
      "<div class='kpi'>累計学習時間<b>" + escHtml(snap.totalMinutes) + " 分</b></div>" +
      "<div class='kpi'>紙ノート記録<b>" + escHtml(snap.photoFairCount + snap.noteTagSummary.photoTaggedCount) + " 件</b></div>" +
      "<div class='kpi'>ゆとり拡張提案<b>" + escHtml(snap.yutoriCount) + " 回</b></div>" +
      "</div>" +
      "<div style='font-size:11px;margin-bottom:6px;'><b>教科バランス：</b>" + subjList + "</div>" +
      "<h2>1. 家庭学習5領域の成長バランス（個人内での伸び）</h2>" +
      "<table><thead><tr><th>領域</th><th style='width:64px;text-align:center;'>段階</th><th>現在のステップ</th></tr></thead><tbody>" + domRows + "</tbody></table>" +
      "<h2>2. キラリと光る非認知の力・週間作戦</h2>" +
      "<ul style='margin:4px 0 6px 18px;padding:0;'>" + ncItems + "</ul>" +
      (snap.weeklyGoal ? ("<div style='font-size:11px;'><b>週間作戦：</b>" + escHtml(snap.weeklyGoal) + "</div>") : "") +
      (snap.weekendQuestion ? ("<div style='font-size:11px;'><b>見つかった疑問・モヤモヤ：</b>" + escHtml(snap.weekendQuestion) + "</div>") : "") +
      "<h2>3. 紙ノート写真・見方考え方タグ ハイライト（直近5件）</h2>" +
      "<table><thead><tr><th style='width:74px;'>日付</th><th style='width:58px;'>教科</th><th style='width:120px;'>単元・テーマ</th><th>見方・考え方タグ＆一言</th></tr></thead><tbody>" + tagRows + "</tbody></table>" +
      "<h2>4. おうちでの声かけヒント＆三者面談メモ</h2>" +
      "<ul style='margin:4px 0 6px 18px;padding:0;'>" + hintItems + "</ul>" +
      (familyMsg ? ("<div style='font-size:11px;margin-bottom:6px;'><b>応援メッセージ：</b>" + escHtml(familyMsg) + "</div>") : "") +
      "<div class='box'><b>三者面談・家庭ふり返りメモ（よかった工夫／次の小さな一歩）：</b></div>" +
      "<div class='foot'>星渡りの系譜 家庭学習エディション（Phase 53 ローカル完結A4サマリー）</div>" +
      "<" + "/body><" + "/html>";
  }

  /* --- 53a: Verified Local Share Code (SLCFG53) --- */
  function encodeShareCode53(opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var snap = o.snapshot || collectHomeStudySnapshot(o);
    var payload = stripTeacherFields({
      v: 53,
      d: snap.generatedDate,
      p: snap.periodLabel,
      n: snap.logCount,
      m: snap.totalMinutes,
      ph: snap.photoFairCount + snap.noteTagSummary.photoTaggedCount,
      dl: snap.domainSummary.map(function (x) { return x.level; }),
      nc: snap.topNonCog.map(function (x) { return x.label; }).slice(0, 3),
      tg: snap.noteTagSummary.topViewpoints.map(function (x) { return x.tag; }).slice(0, 3),
      msg: sanitizeParentText(o.familyMessage || "").slice(0, 120)
    });
    var jsonStr = JSON.stringify(payload);
    var body = toBase64Url(jsonStr);
    var sig = fnv1aHex(body);
    return SHARE_PREFIX + body + "." + sig;
  }

  function decodeShareCode53(code) {
    var raw = String(code || "").trim();
    if (raw.indexOf(SHARE_PREFIX) !== 0) {
      return { ok: false, error: "invalid_prefix" };
    }
    var rest = raw.slice(SHARE_PREFIX.length);
    var dot = rest.lastIndexOf(".");
    if (dot <= 0) return { ok: false, error: "missing_checksum" };
    var body = rest.slice(0, dot);
    var sig = rest.slice(dot + 1);
    if (fnv1aHex(body) !== sig) {
      return { ok: false, error: "checksum_mismatch" };
    }
    try {
      var parsed = JSON.parse(fromBase64Url(body));
      if (!parsed || parsed.v !== 53) return { ok: false, error: "unsupported_version" };
      var clean = stripTeacherFields(parsed);
      clean.msg = sanitizeParentText(clean.msg || "");
      return { ok: true, data: clean };
    } catch (_) {
      return { ok: false, error: "malformed_payload" };
    }
  }

  function importParentShareCode(code) {
    var dec = decodeShareCode53(code);
    if (!dec.ok) return dec;
    var st = loadP53State();
    st.receivedShares.unshift({
      importedAt: todayKey(),
      date: dec.data.d || todayKey(),
      period: dec.data.p || "",
      logCount: Number(dec.data.n || 0),
      totalMinutes: Number(dec.data.m || 0),
      message: dec.data.msg || ""
    });
    if (st.receivedShares.length > 50) st.receivedShares = st.receivedShares.slice(0, 50);
    saveP53State(st);
    return { ok: true, data: dec.data, receivedCount: st.receivedShares.length };
  }

  /* --- Non-Destructive Hook to Phase 52 Paper Photo Flow --- */
  function hookPhase52PhotoFlow() {
    var p52 = SL.V18Phase52HomeEvalFeedbackPro;
    if (!p52 || typeof p52.evaluateLocal !== "function" || p52._p53Hooked) return false;
    var origEval = p52.evaluateLocal;
    p52.evaluateLocal = function (inp, baseRes) {
      var res = origEval.apply(this, arguments);
      try {
        var isPhoto = !!(res && res.photoFairnessAdjusted) ||
          !!(inp && (inp.photoFairnessAdjusted || (Array.isArray(inp.strategies) && inp.strategies.indexOf("paper_photo") >= 0)));
        if (isPhoto) {
          var subj = normalizeSubject10((res && res.subject) || (inp && inp.subject) || "数学");
          var unit = (inp && (inp.unit || inp.topic)) || "紙ノート学習";
          var memo = (inp && (inp.memoText || inp.reflection || "")) || "";
          var existing = listNoteTags({ subject: subj }).filter(function (x) {
            return x.date === todayKey() && x.unit === sanitizeParentText(unit).slice(0, 60);
          });
          if (existing.length === 0) {
            upsertNoteTag({
              date: todayKey(),
              subject: subj,
              unit: unit,
              viewpointTags: [getViewpointPresets(subj)[0]],
              oneLineMemo: memo.slice(0, 100),
              photoAttached: true,
              photoLabel: "紙ノート写真（自動下書き）",
              autoDraft: true
            });
          }
        }
      } catch (err) { void err; }
      return res;
    };
    p52._p53Hooked = true;
    return true;
  }

  /* --- Interactive Modal UI (3 Tabs: summary / notetags / share53) --- */
  var escHandler = null;

  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (escHandler && typeof document.removeEventListener === "function") {
      document.removeEventListener("keydown", escHandler, true);
      escHandler = null;
    }
  }

  function openPrintPreview(opts) {
    var html = buildParentA4Html(opts);
    var _v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
    if (_v24 && typeof _v24.openSafePrintWindow === "function") {
      _v24.openSafePrintWindow(html); // Phase 156
    }
    return { ok: true, html: html };
  }

  function renderModal(activeTab, stateUi) {
    if (typeof document === "undefined" || !document.body) return null;
    var ui = stateUi || {};
    var tab = activeTab || "summary";
    var wrap = document.getElementById(MODAL_ID);
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = MODAL_ID;
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.style.cssText = "position:fixed;inset:0;z-index:2147482000;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:12px;";
      document.body.appendChild(wrap);
    }

    var snap = collectHomeStudySnapshot({});
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    var mk53 = function (tag, props, text) {
      var el = document.createElement(tag);
      if (props) {
        for (var pk in props) {
          if (!Object.prototype.hasOwnProperty.call(props, pk)) continue;
          if (pk === "style") el.style.cssText = props[pk];
          else if (pk === "className") el.className = props[pk];
          else if (pk === "checked") el.checked = !!props[pk];
          else if (pk === "readOnly") el.readOnly = !!props[pk];
          else if (pk === "value") el.value = String(props[pk]);
          else if (typeof el.setAttribute === "function") el.setAttribute(pk, String(props[pk]));
        }
      }
      if (text !== undefined) el.textContent = String(text);
      return el;
    };
    var panel = mk53("div", { style: "width:min(760px,100%);max-height:90vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;padding:16px;font-family:sans-serif;" });
    var head = mk53("div", { style: "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;" });
    head.appendChild(mk53("b", { style: "font-size:16px;" }, "📄 おうちの人へのまとめ＆ノート記録"));
    head.appendChild(mk53("button", { type: "button", id: "p53-close-btn", style: "background:#334155;color:#f8fafc;border:0;border-radius:8px;padding:4px 10px;cursor:pointer;" }, "閉じる (Esc)"));
    panel.appendChild(head);

    var tabBar = mk53("div", { style: "display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;" });
    tabBar.appendChild(mk53("button", { type: "button", id: "p53-tab-summary", style: "padding:6px 12px;border-radius:8px;border:1px solid #475569;cursor:pointer;background:" + (tab === "summary" ? "#059669" : "#1e293b") + ";color:#fff;" }, "保護者A4サマリー"));
    tabBar.appendChild(mk53("button", { type: "button", id: "p53-tab-notetags", style: "padding:6px 12px;border-radius:8px;border:1px solid #475569;cursor:pointer;background:" + (tab === "notetags" ? "#0284c7" : "#1e293b") + ";color:#fff;" }, "紙ノート写真タグ"));
    tabBar.appendChild(mk53("button", { type: "button", id: "p53-tab-share53", style: "padding:6px 12px;border-radius:8px;border:1px solid #475569;cursor:pointer;background:" + (tab === "share53" ? "#d97706" : "#1e293b") + ";color:#fff;" }, "SLCFG53 共有"));
    panel.appendChild(tabBar);

    if (tab === "summary") {
      panel.appendChild(mk53("div", { style: "font-size:12px;color:#a7f3d0;margin-bottom:8px;" }, "完全ローカル集計・教員所見は自動除外（家庭・三者面談向け）"));
      var kpiGrid = mk53("div", { style: "display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;" });
      [
        ["取組回数", snap.logCount + "回"],
        ["学習時間", snap.totalMinutes + "分"],
        ["紙ノート", (snap.photoFairCount + snap.noteTagSummary.photoTaggedCount) + "件"],
        ["ゆとり提案", snap.yutoriCount + "回"]
      ].forEach(function (kv) {
        var box = mk53("div", { style: "background:#1e293b;padding:8px;border-radius:8px;" });
        box.appendChild(mk53("span", null, kv[0]));
        box.appendChild(document.createElement("br"));
        box.appendChild(mk53("b", { style: "font-size:16px;" }, kv[1]));
        kpiGrid.appendChild(box);
      });
      panel.appendChild(kpiGrid);

      var domCard = mk53("div", { style: "background:#1e293b;border-radius:8px;padding:8px;margin-bottom:10px;" });
      snap.domainSummary.forEach(function (d) {
        var row = mk53("div", { style: "display:flex;justify-content:space-between;padding:4px 8px;border-bottom:1px solid #334155;" });
        row.appendChild(mk53("span", null, d.label));
        row.appendChild(mk53("b", null, d.level ? ("Lv." + d.level + " " + d.levelLabel) : "記録待ち"));
        domCard.appendChild(row);
      });
      panel.appendChild(domCard);

      var hintCard = mk53("div", { style: "background:#1e293b;border-radius:8px;padding:8px;margin-bottom:10px;" });
      hintCard.appendChild(mk53("b", null, "おうちでの声かけヒント"));
      var ul = mk53("ul", { style: "margin:6px 0 0 18px;padding:0;font-size:12px;" });
      snap.parentHints.forEach(function (h) { ul.appendChild(mk53("li", { style: "margin:4px 0;" }, h)); });
      hintCard.appendChild(ul);
      panel.appendChild(hintCard);

      var foot = mk53("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" });
      foot.appendChild(mk53("input", { id: "p53-student-name", placeholder: "表示名（任意：例 2学期の記録）", style: "flex:1;min-width:160px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#f8fafc;" }));
      foot.appendChild(mk53("input", { id: "p53-family-msg", placeholder: "応援メッセージ（任意）", style: "flex:1;min-width:180px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#f8fafc;" }));
      foot.appendChild(mk53("button", { type: "button", id: "p53-open-a4", style: "padding:8px 14px;border:0;border-radius:8px;background:#10b981;color:#052e16;font-weight:700;cursor:pointer;" }, "🖨️ A4サマリーを開く"));
      panel.appendChild(foot);
    } else if (tab === "notetags") {
      var curSubj = normalizeSubject10(ui.subject || "数学");
      var formBox = mk53("div", { style: "background:#1e293b;padding:10px;border-radius:8px;margin-bottom:10px;" });
      var r1 = mk53("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px;" });
      var sSel = mk53("select", { id: "p53-tag-subj", style: "padding:6px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid #475569;" });
      Object.keys(SUBJECT_VIEWPOINTS_10).forEach(function (k) {
        var opt = mk53("option", { value: k }, k);
        if (k === curSubj) opt.selected = true;
        sSel.appendChild(opt);
      });
      r1.appendChild(sSel);
      r1.appendChild(mk53("input", { id: "p53-tag-unit", placeholder: "単元・ページ（例：一次関数 p.64）", style: "flex:1;min-width:160px;padding:6px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid #475569;" }));
      var photoLbl = mk53("label", { style: "display:inline-flex;align-items:center;gap:4px;font-size:12px;" });
      photoLbl.appendChild(mk53("input", { type: "checkbox", id: "p53-tag-photo", checked: true }));
      photoLbl.appendChild(mk53("span", null, " 紙ノート写真あり"));
      r1.appendChild(photoLbl);
      formBox.appendChild(r1);

      var r2 = mk53("div", { style: "margin-bottom:6px;" });
      getViewpointPresets(curSubj).forEach(function (p, idx) {
        var lbl = mk53("label", { style: "display:inline-flex;align-items:center;gap:4px;margin:2px 6px 2px 0;font-size:12px;" });
        lbl.appendChild(mk53("input", { type: "checkbox", className: "p53-vp-chk", value: p, checked: idx === 0 }));
        lbl.appendChild(mk53("span", null, p));
        r2.appendChild(lbl);
      });
      formBox.appendChild(r2);

      var r3 = mk53("div", { style: "display:flex;gap:8px;" });
      r3.appendChild(mk53("input", { id: "p53-tag-memo", placeholder: "ふり返り一言（工夫した点・気づき）", style: "flex:1;padding:6px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid #475569;" }));
      r3.appendChild(mk53("button", { type: "button", id: "p53-tag-save", style: "padding:6px 14px;border:0;border-radius:8px;background:#38bdf8;color:#082f49;font-weight:700;cursor:pointer;" }, "タグ保存"));
      formBox.appendChild(r3);
      panel.appendChild(formBox);

      var listBox = mk53("div", { style: "max-height:220px;overflow:auto;" });
      var list = listNoteTags({ subject: ui.filterSubj || "ALL", keyword: ui.filterKw || "" });
      if (!list.length) {
        listBox.appendChild(mk53("div", { style: "color:#94a3b8;font-size:12px;" }, "登録済みの紙ノートタグはありません。"));
      } else {
        list.slice(0, 12).forEach(function (item) {
          var row = mk53("div", { style: "background:#1e293b;padding:8px;border-radius:8px;margin-bottom:6px;font-size:12px;" });
          var top = mk53("div", { style: "display:flex;justify-content:space-between;" });
          top.appendChild(mk53("b", null, "[" + item.date + " / " + item.subject + "] " + item.unit));
          top.appendChild(mk53("button", { type: "button", "data-p53-del": item.id, style: "background:#334155;color:#fca5a5;border:0;border-radius:4px;padding:2px 6px;cursor:pointer;" }, "削除"));
          row.appendChild(top);
          row.appendChild(mk53("div", { style: "color:#93c5fd;margin-top:2px;" }, "タグ：" + (item.viewpointTags || []).join(" ／ ")));
          if (item.oneLineMemo) row.appendChild(mk53("div", { style: "color:#e2e8f0;margin-top:2px;" }, item.oneLineMemo));
          listBox.appendChild(row);
        });
      }
      panel.appendChild(listBox);
    } else {
      var codeOut = ui.generatedCode || encodeShareCode53({ familyMessage: ui.shareMsg || "" });
      panel.appendChild(mk53("div", { style: "font-size:12px;color:#cbd5e1;margin-bottom:8px;" }, "チェックサム検証付きのローカル共有コード（SLCFG53）です。教員所見は含まれません。"));
      var gRow = mk53("div", { style: "display:flex;gap:8px;margin-bottom:8px;" });
      gRow.appendChild(mk53("input", { id: "p53-share-msg", value: ui.shareMsg || "", placeholder: "保護者・家族からの応援メッセージ（任意）", style: "flex:1;padding:6px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid #475569;" }));
      gRow.appendChild(mk53("button", { type: "button", id: "p53-gen-code", style: "padding:6px 12px;border:0;border-radius:8px;background:#10b981;color:#052e16;font-weight:700;cursor:pointer;" }, "コード更新"));
      panel.appendChild(gRow);
      panel.appendChild(mk53("textarea", { id: "p53-code-out", readOnly: true, rows: 3, style: "width:100%;box-sizing:border-box;padding:8px;border-radius:6px;background:#0f172a;color:#a7f3d0;border:1px solid #334155;font-family:monospace;font-size:11px;" }, codeOut));
      var iRow = mk53("div", { style: "margin-top:10px;display:flex;gap:8px;" });
      iRow.appendChild(mk53("input", { id: "p53-code-in", placeholder: "受け取った SLCFG53:... コードを貼り付け", style: "flex:1;padding:6px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid #475569;" }));
      iRow.appendChild(mk53("button", { type: "button", id: "p53-import-code", style: "padding:6px 12px;border:0;border-radius:8px;background:#f59e0b;color:#451a03;font-weight:700;cursor:pointer;" }, "検証＆取込"));
      panel.appendChild(iRow);
      panel.appendChild(mk53("div", { id: "p53-import-status", style: "margin-top:6px;font-size:12px;color:#fde68a;" }, ui.importStatus || ""));
    }
    wrap.appendChild(panel);

    var bind = function (sel, fn) {
      var el = wrap.querySelector(sel);
      if (el) el.addEventListener("click", fn);
    };
    bind("#p53-close-btn", closeModal);
    bind("#p53-tab-summary", function () { renderModal("summary", ui); });
    bind("#p53-tab-notetags", function () { renderModal("notetags", ui); });
    bind("#p53-tab-share53", function () { renderModal("share53", ui); });

    bind("#p53-open-a4", function () {
      var nEl = wrap.querySelector("#p53-student-name");
      var mEl = wrap.querySelector("#p53-family-msg");
      openPrintPreview({
        studentName: nEl ? nEl.value : "",
        familyMessage: mEl ? mEl.value : ""
      });
    });

    var subjSel = wrap.querySelector("#p53-tag-subj");
    if (subjSel) {
      subjSel.addEventListener("change", function () {
        ui.subject = subjSel.value;
        renderModal("notetags", ui);
      });
    }
    bind("#p53-tag-save", function () {
      var sEl = wrap.querySelector("#p53-tag-subj");
      var uEl = wrap.querySelector("#p53-tag-unit");
      var mEl = wrap.querySelector("#p53-tag-memo");
      var pEl = wrap.querySelector("#p53-tag-photo");
      var chks = wrap.querySelectorAll(".p53-vp-chk");
      var chosen = [];
      for (var i = 0; i < chks.length; i++) {
        if (chks[i].checked) chosen.push(chks[i].value);
      }
      upsertNoteTag({
        subject: sEl ? sEl.value : "数学",
        unit: uEl ? uEl.value : "自主学習",
        viewpointTags: chosen,
        oneLineMemo: mEl ? mEl.value : "",
        photoAttached: pEl ? !!pEl.checked : true
      });
      renderModal("notetags", ui);
    });
    var delBtns = wrap.querySelectorAll("[data-p53-del]");
    for (var k = 0; k < delBtns.length; k++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          deleteNoteTag(btn.getAttribute("data-p53-del"));
          renderModal("notetags", ui);
        });
      })(delBtns[k]);
    }

    bind("#p53-gen-code", function () {
      var mEl = wrap.querySelector("#p53-share-msg");
      ui.shareMsg = mEl ? mEl.value : "";
      ui.generatedCode = encodeShareCode53({ familyMessage: ui.shareMsg });
      renderModal("share53", ui);
    });
    bind("#p53-import-code", function () {
      var inEl = wrap.querySelector("#p53-code-in");
      var r = importParentShareCode(inEl ? inEl.value : "");
      ui.importStatus = r.ok
        ? ("検証OK・取り込み完了（記録 " + r.data.n + "回 / " + r.data.m + "分）")
        : ("検証エラー：" + r.error);
      renderModal("share53", ui);
    });

    if (!escHandler && typeof document.addEventListener === "function") {
      escHandler = function (ev) {
        if (ev && (ev.key === "Escape" || ev.key === "Esc")) {
          if (typeof ev.stopPropagation === "function") ev.stopPropagation();
          closeModal();
        }
      };
      document.addEventListener("keydown", escHandler, true);
    }
    return wrap;
  }

  function openModal(initialTab) {
    hookPhase52PhotoFlow();
    return renderModal(initialTab || "summary", {});
  }

  hookPhase52PhotoFlow();

  SL.V18Phase53ParentSummaryNoteTags = {
    _ver: 1,
    offlineLocalOnly: true,
    STORAGE_KEY: P53_STORAGE_KEY,
    SUBJECT_VIEWPOINTS_10: SUBJECT_VIEWPOINTS_10,
    isHomeStudyEdition: isHomeStudyEdition,
    normalizeSubject10: normalizeSubject10,
    getViewpointPresets: getViewpointPresets,
    upsertNoteTag: upsertNoteTag,
    listNoteTags: listNoteTags,
    deleteNoteTag: deleteNoteTag,
    getNoteTagSummary: getNoteTagSummary,
    collectHomeStudySnapshot: collectHomeStudySnapshot,
    buildParentA4Html: buildParentA4Html,
    encodeShareCode53: encodeShareCode53,
    decodeShareCode53: decodeShareCode53,
    importParentShareCode: importParentShareCode,
    hookPhase52PhotoFlow: hookPhase52PhotoFlow,
    openPrintPreview: openPrintPreview,
    openModal: openModal,
    closeModal: closeModal,
    clearP53State: clearP53State
  };
})();
