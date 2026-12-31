/* MP_STEP8D_PATCHED */
function slEnsureChoicesShuffled(arr) {
  if (!Array.isArray(arr) || arr.length <= 1) return arr;
  var hasCorrect = arr.some(function(x) { return x && typeof x === "object" && x.correct === true; });
  var items = hasCorrect ? arr.slice() : arr.map(function(x, idx) {
    if (x && typeof x === "object" && "text" in x) return { text: x.text, correct: !!x.correct };
    return { text: String(x), correct: idx === 0 };
  });
  for (var i = items.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = items[i]; items[i] = items[j]; items[j] = t;
  }
  return items;
}

// v11.0 Core Engine (全単元×4要素①②③④各5問・20,540問対応＆無停止分割ロード版)
(function() {
  function v11Clear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function v11HasContent(el) {
    if (!el) return false;
    if (el.childNodes && el.childNodes.length > 0) return true;
    if (el.children && el.children.length > 0) return true;
    return String(el.textContent || "").trim() !== "";
  }
  function v11DecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v11AppendText(parent, txt) {
    if (!parent || !txt) return;
    if (typeof document.createTextNode === "function") {
      parent.appendChild(document.createTextNode(txt));
    } else {
      var sp = document.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v11AppendSafeHtml(root, htmlStr) {
    if (!root) return;
    var ALLOWED_TAGS = {
      div: 1, span: 1, small: 1, strong: 1, b: 1, i: 1, em: 1, br: 1, hr: 1, p: 1,
      button: 1, canvas: 1, input: 1, label: 1, ul: 1, ol: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1,
      table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1, img: 1, code: 1, pre: 1
    };
    var VOID_TAGS = { br: 1, hr: 1, img: 1, input: 1 };
    var ALLOWED_ATTRS = {
      id: 1, "class": 1, style: 1, type: 1, name: 1, value: 1, placeholder: 1, title: 1,
      disabled: 1, checked: 1, readonly: 1, width: 1, height: 1, src: 1, alt: 1, role: 1, tabindex: 1
    };
    var BOOL_ATTRS = { disabled: 1, checked: 1, readonly: 1 };
    var s = String(htmlStr == null ? "" : htmlStr);
    var stack = [root];
    var tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
    var attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    var lastIdx = 0;
    var m;
    while ((m = tagRe.exec(s)) !== null) {
      if (m.index > lastIdx) {
        v11AppendText(stack[stack.length - 1], v11DecodeEntities(s.slice(lastIdx, m.index)));
      }
      lastIdx = tagRe.lastIndex;
      var full = m[0];
      var tag = m[1].toLowerCase();
      var rawAttrs = m[2] || "";
      if (full.charAt(1) === "/") {
        if (ALLOWED_TAGS[tag] && !VOID_TAGS[tag] && stack.length > 1) {
          for (var si = stack.length - 1; si >= 1; si--) {
            if (stack[si].tagName && stack[si].tagName.toLowerCase() === tag) {
              stack.length = si;
              break;
            }
          }
        }
        continue;
      }
      if (!ALLOWED_TAGS[tag]) continue;
      var el = document.createElement(tag);
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1].toLowerCase();
        var avRaw = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ""));
        var av = v11DecodeEntities(avRaw);
        if (an.indexOf("on") === 0) continue;
        var okAttr = !!ALLOWED_ATTRS[an] || an.indexOf("data-") === 0 || an.indexOf("aria-") === 0;
        if (!okAttr) continue;
        if (an === "style") {
          var lowSt = av.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          if (lowSt.indexOf("expression(") !== -1 || lowSt.indexOf("url(") !== -1) continue;
          if (el.style) el.style.cssText = av;
          if (typeof el.setAttribute === "function") el.setAttribute("style", av);
        } else if (an === "class") {
          el.className = av;
          if (typeof el.setAttribute === "function") el.setAttribute("class", av);
        } else if (an === "src") {
          var lowSrc = av.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          var cPos = lowSrc.indexOf(":");
          if (cPos !== -1 && lowSrc.indexOf("data:image/") !== 0 && lowSrc.indexOf("blob:") !== 0 && lowSrc.indexOf("http://") !== 0 && lowSrc.indexOf("https://") !== 0) continue;
          if (typeof el.setAttribute === "function") el.setAttribute("src", av);
          el.src = av;
        } else if (BOOL_ATTRS[an]) {
          el[an === "readonly" ? "readOnly" : an] = true;
          if (typeof el.setAttribute === "function") el.setAttribute(an, "");
        } else {
          if (typeof el.setAttribute === "function") el.setAttribute(an, av);
          if (an === "id") el.id = av;
          else if (an === "type") el.type = av;
          else if (an === "value") el.value = av;
          else if (an === "placeholder") el.placeholder = av;
          else if (an === "title") el.title = av;
          else if (tag === "canvas" && (an === "width" || an === "height")) {
            var numVal = Number(av);
            if (!isNaN(numVal)) el[an] = numVal;
          }
        }
      }
      stack[stack.length - 1].appendChild(el);
      if (!VOID_TAGS[tag] && !/\/\s*>$/.test(full)) {
        stack.push(el);
      }
    }
    if (lastIdx < s.length) {
      v11AppendText(stack[stack.length - 1], v11DecodeEntities(s.slice(lastIdx)));
    }
  }
  function v11SetSafeHtml(el, htmlStr) {
    v11Clear(el);
    v11AppendSafeHtml(el, htmlStr);
  }

  window.SL = window.SL || {};

  var ALL_GRADES = ["小1","小2","小3","小4","小5","小6","中1","中2","中3"];
  var PLAYER_GRADE_OPTIONS = ["小1","小2","小3","小4","小5","小6","中1","中2","中3","先生・大人"];
  var SUBJECTS = (window.SL.DB && window.SL.DB.SUBJECTS) ? window.SL.DB.SUBJECTS : [
    "国語","算数・数学","外国語・英語","社会","理科","図画工作・美術",
    "音楽","体育・保健体育","生活","情報・技術","家庭","情報（小・探究）"
  ];

  // ①→②→③→④ の順に攻撃力・消費ひらめきP・解放レベルが上昇
  var HIRAMEKI_TIERS = [
    { tier: 1, field: "k1", name: "① 個別の知識や技能", shortName: "①個別知技", unlockLv: 1, ipCost: 0, powerMult: 1.00 },
    { tier: 2, field: "k2", name: "② 知識及び技能に関する統合的な理解", shortName: "②統合理解", unlockLv: 3, ipCost: 0, powerMult: 1.45 },
    { tier: 3, field: "t1", name: "③ 個別の思考力、判断力、表現力等", shortName: "③個別思判表", unlockLv: 6, ipCost: 0, powerMult: 2.00 },
    { tier: 4, field: "t2", name: "④ 思考力、判断力、表現力等の総合的な発揮", shortName: "④総合発揮", unlockLv: 10, ipCost: 0, powerMult: 2.70 }
  ];

  var DIFF_LABELS = { 1: "かんたん", 2: "ふつう", 3: "むずかしい", 4: "ちょうむず" };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shorten(str, maxLen) {
    var s = String(str || "").replace(/\s+/g, " ").trim();
    return s.length > maxLen ? s.slice(0, maxLen) + "…" : s;
  }

  // ---- 分割クイズパック（V11_PACKS: 4段階①②③④各5問 ＋ QUIZ_PACKS: v10既存2,072問）集約 ----
  var QUIZ_BY_UNIT = {};
  var QUIZ_BY_UNIT_TIER = {};
  var V11_UNITS_COVERED = {};
  var TOTAL_CONCRETE_QUIZZES = 0;
  var _indexedSig = "";

  
function slShuffleArray(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function slBuildChoices(rawChoices, ansIdx) {
  if (!Array.isArray(rawChoices)) return [];
  var idx = (typeof ansIdx === "number" && ansIdx >= 0) ? ansIdx : 0;
  var items = [];
  for (var i = 0; i < rawChoices.length; i++) {
    var item = rawChoices[i];
    if (item && typeof item === "object" && "text" in item) {
      items.push({ text: String(item.text), correct: !!item.correct });
    } else {
      items.push({ text: String(item), correct: i === idx });
    }
  }
  return slShuffleArray(items);
}

function rebuildQuizIndex(force) {
    var v11Packs = window.SL.V11_PACKS || [];
    var legacyPacks = window.SL.QUIZ_PACKS || [];
    var sig = "v11:" + v11Packs.length + ":";
    for (var s1 = 0; s1 < v11Packs.length; s1++) sig += (Array.isArray(v11Packs[s1]) ? v11Packs[s1].length : 0) + ",";
    sig += "|v10:" + legacyPacks.length + ":";
    for (var s2 = 0; s2 < legacyPacks.length; s2++) sig += (Array.isArray(legacyPacks[s2]) ? legacyPacks[s2].length : 0) + ",";
    if (!force && sig === _indexedSig && TOTAL_CONCRETE_QUIZZES > 0) return;
    _indexedSig = sig;

    QUIZ_BY_UNIT = {};
    QUIZ_BY_UNIT_TIER = {};
    V11_UNITS_COVERED = {};
    TOTAL_CONCRETE_QUIZZES = 0;

    // 1) v11 4要素①②③④専用パック ([unitId, tier, question, choices, explain])
    for (var p1 = 0; p1 < v11Packs.length; p1++) {
      var arr1 = v11Packs[p1];
      if (!Array.isArray(arr1)) continue;
      for (var i1 = 0; i1 < arr1.length; i1++) {
        var row = arr1[i1];
        if (!Array.isArray(row) || row.length < 5) continue;
        var uid = row[0], tier = row[1] || 1;
        var qObj = { u: uid, t: tier, d: tier, q: row[2], c: row[3], a: (typeof row[5] === 'number' ? row[5] : 0), e: row[4] };
        /*V14_QFLT1*/ if (window.SL && window.SL.V14Quiz) { if (window.SL.V14Quiz.isTeacherRow(qObj.q, qObj.c, qObj.e)) continue; qObj = window.SL.V14Quiz.sanitizeObj(qObj); }
        var tk = uid + "_" + tier;
        if (!QUIZ_BY_UNIT_TIER[tk]) QUIZ_BY_UNIT_TIER[tk] = [];
        QUIZ_BY_UNIT_TIER[tk].push(qObj);
        if (!QUIZ_BY_UNIT[uid]) QUIZ_BY_UNIT[uid] = [];
        QUIZ_BY_UNIT[uid].push(qObj);
        V11_UNITS_COVERED[uid] = true;
        TOTAL_CONCRETE_QUIZZES++;
      }
    }

    // 2) v10 既存パック（未移行単元のフォールバック＆互換用）
    for (var p2 = 0; p2 < legacyPacks.length; p2++) {
      var arr2 = legacyPacks[p2];
      if (!Array.isArray(arr2)) continue;
      for (var i2 = 0; i2 < arr2.length; i2++) {
        var q2 = arr2[i2];
        if (!q2 || !q2.u) continue;
        if (V11_UNITS_COVERED[q2.u]) continue;
        /*V14_QFLT2*/ if (window.SL && window.SL.V14Quiz) { if (window.SL.V14Quiz.isTeacherRow(q2.q, q2.c, q2.e)) continue; q2 = window.SL.V14Quiz.sanitizeObj(q2); }
        if (!QUIZ_BY_UNIT[q2.u]) QUIZ_BY_UNIT[q2.u] = [];
        QUIZ_BY_UNIT[q2.u].push(q2);
        TOTAL_CONCRETE_QUIZZES++;
      }
    }
  }
  rebuildQuizIndex();

  // ---- 全1,027単元の学年マッピング（Phase 146: 中学校分野別274単元を中1・中2・中3へ厳密分離）----
  var JH_UNIT_GRADE_MAP_146 = {"411":"中1","412":"中1","413":"中1","414":"中1","415":"中1","416":"中1","417":"中1","418":"中1","419":"中1","420":"中2","421":"中2","422":"中2","423":"中2","424":"中2","425":"中2","426":"中2","427":"中2","428":"中2","429":"中2","430":"中1","431":"中1","432":"中1","433":"中1","434":"中1","435":"中1","436":"中1","437":"中2","438":"中2","439":"中2","440":"中2","441":"中2","442":"中2","443":"中2","444":"中2","445":"中2","446":"中2","447":"中2","448":"中3","449":"中3","450":"中3","451":"中3","452":"中3","453":"中3","454":"中3","455":"中3","456":"中3","457":"中3","458":"中3","459":"中3","460":"中3","461":"中3","462":"中3","463":"中3","464":"中3","465":"中3","466":"中3","467":"中3","468":"中3","602":"中1","603":"中1","604":"中2","605":"中1","606":"中2","607":"中2","608":"中3","609":"中3","610":"中2","611":"中3","612":"中1","613":"中2","614":"中3","615":"中2","616":"中3","617":"中1","618":"中1","619":"中2","620":"中2","621":"中2","622":"中3","623":"中3","624":"中3","625":"中1","626":"中2","627":"中3","628":"中3","629":"中2","630":"中1","631":"中2","632":"中1","633":"中2","634":"中2","635":"中1","636":"中1","637":"中3","638":"中1","639":"中2","640":"中2","641":"中3","642":"中3","643":"中2","644":"中3","645":"中3","706":"中1","707":"中1","708":"中2","709":"中2","710":"中3","711":"中3","712":"中3","713":"中1","714":"中2","715":"中3","716":"中3","717":"中1","718":"中1","719":"中2","720":"中1","721":"中2","722":"中3","723":"中3","724":"中1","725":"中1","726":"中2","727":"中2","728":"中3","729":"中3","730":"中1","731":"中2","732":"中1","733":"中3","734":"中2","735":"中3","736":"中3","737":"中1","738":"中2","739":"中1","740":"中2","741":"中1","742":"中2","743":"中2","744":"中2","745":"中3","746":"中3","747":"中3","748":"中1","749":"中3","832":"中1","833":"中2","834":"中1","835":"中1","836":"中2","837":"中2","838":"中1","839":"中2","840":"中2","841":"中1","842":"中3","843":"中1","844":"中2","845":"中2","846":"中3","847":"中3","848":"中1","849":"中2","850":"中3","851":"中1","852":"中2","853":"中2","854":"中3","855":"中3","856":"中1","857":"中2","858":"中3","859":"中3","860":"中1","861":"中2","862":"中1","863":"中2","864":"中3","865":"中1","866":"中1","867":"中1","868":"中1","869":"中2","870":"中2","871":"中2","872":"中2","873":"中2","874":"中2","875":"中2","876":"中2","877":"中2","878":"中3","879":"中3","880":"中3","881":"中3","882":"中3","883":"中3","911":"中1","912":"中2","913":"中2","914":"中1","915":"中2","916":"中1","917":"中2","918":"中1","919":"中3","920":"中3","921":"中1","922":"中1","923":"中2","924":"中3","925":"中2","926":"中1","927":"中3","928":"中2","929":"中2","930":"中2","931":"中2","932":"中2","933":"中3","934":"中3","935":"中3","936":"中3","937":"中1","938":"中2","939":"中1","940":"中2","941":"中3","942":"中2","943":"中3","944":"中3","945":"中3","946":"中3","972":"中1","973":"中2","974":"中2","975":"中3","976":"中3","977":"中3","978":"中1","979":"中1","980":"中2","981":"中1","982":"中1","983":"中2","984":"中2","985":"中2","986":"中3","987":"中3","988":"中1","989":"中1","990":"中1","991":"中1","992":"中2","993":"中2","994":"中3","995":"中3","996":"中1","997":"中2","998":"中2","999":"中3","1000":"中1","1001":"中3","1002":"中2","1003":"中2","1004":"中3","1005":"中3","1006":"中3","1007":"中3","1024":"中3","1025":"中3","1026":"中3","1027":"中3"};

  function getUnitGrades(u) {
    if (!u) return [];
    var g = u.grade || "";
    if (ALL_GRADES.indexOf(g) !== -1) return [g];
    if (u.id && JH_UNIT_GRADE_MAP_146[u.id]) return [JH_UNIT_GRADE_MAP_146[u.id]];
    if (g === "中・公民") return ["中3"];
    var txt = (u.domain || "") + " " + (u.item || "");
    if (/1年共通教材|（1年）/.test(txt)) return ["中1"];
    if (/2年共通教材|（2年）/.test(txt)) return ["中2"];
    if (/3年共通教材|（3年）/.test(txt)) return ["中3"];
    if (g === "中・地理") return ["中1"];
    if (g === "中・歴史") return ["中2"];
    if (g.indexOf("中・") === 0 || u.school === "中学校") return ["中2"];
    return ALL_GRADES.slice();
  }

  function unitMatchesGrades(u, selectedGrades) {
    if (!selectedGrades || selectedGrades.length === 0) return true;
    var uGrades = getUnitGrades(u);
    for (var i = 0; i < uGrades.length; i++) {
      if (selectedGrades.indexOf(uGrades[i]) !== -1) return true;
    }
    return false;
  }

  function getUnitDifficultyRank(u) {
    var ug = getUnitGrades(u);
    var g = (ug && ug[0]) || (u && u.grade) || "";
    var idx = ALL_GRADES.indexOf(g);
    if (idx !== -1) {
      if (idx <= 1) return 1; // 小1・小2
      if (idx <= 3) return 2; // 小3・小4
      if (idx <= 5) return 3; // 小5・小6
      return 4;               // 中1・中2・中3
    }
    return 4;
  }

  // Phase 146: 9学年×全教科の公的資料基準（学習指導要領・解説／指導と評価の一体化／次期素案まとめ）を解説用ガイドとして取得
  function getPublicCriterionGuideForQuiz(unit, tierObj) {
    var ug = getUnitGrades(unit);
    var gLbl = (ug && ug[0]) || (unit && unit.grade) || "中1";
    var subj = (unit && unit.subject) || "各教科";
    var tNum = (tierObj && tierObj.tier) ? Number(tierObj.tier) : 1;
    var iq = window.SL && window.SL.V14StudyInquiry100;
    var std = (iq && typeof iq.getGradeSubjectStandard === "function")
      ? iq.getGradeSubjectStandard(gLbl, subj)
      : null;
    var gNum = (ALL_GRADES.indexOf(gLbl) >= 0) ? (ALL_GRADES.indexOf(gLbl) + 1) : 7;
    var tTag = gNum <= 2
      ? (tNum === 1 ? "きほんのちしき" : tNum === 2 ? "つながりのりかい" : tNum === 3 ? "かんがえてつたえる力" : "せいかつにいかす力")
      : (tNum === 1 ? "基礎の知識・技能" : tNum === 2 ? "つながりの統合的理解" : tNum === 3 ? "根拠ある思考・判断・表現" : "実生活・未知場面への総合的発揮");
    var body = std
      ? std.subjectCriterion
      : (gLbl + "・" + subj + "で大切にしたい「" + tTag + "」のポイントを確認しよう。");
    if (iq && typeof iq.toGradeReadableText === "function" && gNum <= 4) {
      body = iq.toGradeReadableText(body, gNum);
    }
    return {
      gradeLabel: gLbl,
      subject: subj,
      tierLabel: tTag,
      text: body
    };
  }

  // 単元名と節名を分かりやすく分離表示用に変換
  function formatUnitAndSection(u) {
    var domain = String(u.domain || "").trim();
    var item = String(u.item || "").trim();
    var unitLabel = domain || u.subject;
    var sectionLabel = item || ("No." + u.id);
    // "数と式｜1章 正の数・負の数" のように「｜」を含む場合はそのまま単元として見やすく
    return {
      gradeLabel: u.grade + (ALL_GRADES.indexOf(u.grade) === -1 ? ("（" + getUnitGrades(u).join("・") + "）") : ""),
      subject: u.subject,
      unitLabel: unitLabel,
      sectionLabel: sectionLabel
    };
  }

  // 選択した希望学年に含まれる全単元一覧を取得
  function getUnitsForSelection(selectedGrades, subjectName) {
    if (!window.SL.DB || !window.SL.DB.filter) return [];
    var all = subjectName ? window.SL.DB.filter({ subject: subjectName }) : window.SL.DB.filter({});
    var out = [];
    for (var i = 0; i < all.length; i++) {
      if (unitMatchesGrades(all[i], selectedGrades)) out.push(all[i]);
    }
    return out;
  }

  // ---- 状態管理（所属学年・希望出題学年［複数］・ひP・全単元走破履歴）----
  function calcBaseMaxIp(lv) {
    return 8 + Math.max(0, (lv || 1) - 1) * 2;
  }

  function ensureUnitIp(u) {
    if (!u) return;
    var expected = calcBaseMaxIp(u.lv || 1);
    if (typeof u.maxIp !== "number" || isNaN(u.maxIp) || u.maxIp < 6) u.maxIp = expected;
    if (typeof u.ip !== "number" || isNaN(u.ip)) u.ip = u.maxIp;
    u.ip = Math.max(0, Math.min(u.maxIp, u.ip));
  }

  function sanitizeQuizGrades(arr, fallbackPlayerGrade) {
    var clean = [];
    if (Array.isArray(arr)) {
      for (var i = 0; i < ALL_GRADES.length; i++) {
        if (arr.indexOf(ALL_GRADES[i]) !== -1) clean.push(ALL_GRADES[i]);
      }
    }
    if (clean.length === 0) {
      if (fallbackPlayerGrade && ALL_GRADES.indexOf(fallbackPlayerGrade) !== -1) {
        clean = [fallbackPlayerGrade];
      } else {
        clean = ALL_GRADES.slice();
      }
    }
    return clean;
  }

  function ensureStateV9() {
    if (!window.SL.State) return;
    var st = window.SL.State.get();
    if (!st) return;
    if (!st.playerGrade) st.playerGrade = "中1";
    st.quizGrades = sanitizeQuizGrades(st.quizGrades, st.playerGrade);
    if (!st.subjCorrect || typeof st.subjCorrect !== "object") st.subjCorrect = {};
    if (!st.askedUnitId || typeof st.askedUnitId !== "object") st.askedUnitId = {};
    if (!st.unitDecks || typeof st.unitDecks !== "object") st.unitDecks = {};
    if (!st.unitQQueues || typeof st.unitQQueues !== "object") st.unitQQueues = {};
    if (!st.unitTierQueues || typeof st.unitTierQueues !== "object") st.unitTierQueues = {};
    if (!st.solvedUnitIds || typeof st.solvedUnitIds !== "object") st.solvedUnitIds = {};
    if (!Array.isArray(st.acquiredCompetencies)) st.acquiredCompetencies = [];
    var all = (st.party || []).concat(st.wagon || []);
    for (var i = 0; i < all.length; i++) ensureUnitIp(all[i]);
  }

  function formatGradesSummary(grades) {
    if (!grades || grades.length === 0) return "全学年";
    if (grades.length === ALL_GRADES.length) return "全学年(小1〜中3)";
    if (grades.length === 6 && grades[0] === "小1" && grades[5] === "小6") return "小学校すべて";
    if (grades.length === 3 && grades[0] === "中1" && grades[2] === "中3") return "中学校すべて";
    if (grades.length <= 3) return grades.join("・");
    return grades[0] + "〜" + grades[grades.length - 1] + "(" + grades.length + "学年)";
  }

  function updateGradeTopButton() {
    var btn = document.getElementById("btn-grade");
    if (!btn || !window.SL.State) return;
    ensureStateV9();
    var st = window.SL.State.get();
    var gs = st.quizGrades || ALL_GRADES;
    var shortTxt = gs.length === ALL_GRADES.length
      ? "全学年"
      : (gs.length === 1 ? gs[0] : (gs[0] + "他" + (gs.length - 1)));
    btn.textContent = "学年:" + shortTxt;
  }

  // ---- 全単元・全節から漏れなく出題するクイズ選出エンジン ----
  // 正解数が増えるほど難しい単元・問題へステップアップしつつ、
  // 選択した学年の全教科・全単元・全節を漏れなく走破するデッキを構築
/* === PHASE206_QUIZ_START === */
  var P206_LEAD = [
    "",
    "【確認】",
    "【思考チャレンジ】",
    "【要点チェック】",
    "【ひらめき問題】",
    "【じっくり見極め】"
  ];
  var P206_ANGLE = [
    "",
    "（根拠を思い浮かべて選ぼう）",
    "（条件の違いに注目しよう）",
    "（授業の学びとつなげて考えよう）",
    "（消去法も使いながら見極めよう）",
    "（理由まで説明できる答えを選ぼう）"
  ];
  var P206_EXP_TAIL = [
    "次の問題でも同じ見方を活かしてみよう。",
    "なぜ他の選択肢が違うかも1つ確かめると定着が深まります。",
    "授業のノートや教科書とも結びつけて覚えておこう。",
    "自分の言葉で10秒説明できるか心の中で試してみよう。",
    "似た問題に出会ったときの合言葉として頭に残しておこう。",
    "条件が変わったときにどうなるかもイメージすると応用力が伸びます。"
  ];
  var P206_CUR_MAP = {};
  var P206_COPRIME_STEP = 1301;

  function p206Factorial(n) {
    var r = 1;
    for (var i = 2; i <= n; i++) r *= i;
    return r;
  }

  function p206PermuteByIndex(arr, permIdx) {
    var pool = arr.slice();
    var out = [];
    var k = Math.max(0, Math.floor(Number(permIdx) || 0));
    for (var n = pool.length; n >= 1; n--) {
      var f = p206Factorial(n - 1);
      var pick = Math.floor(k / f) % pool.length;
      k = k % f;
      out.push(pool.splice(pick, 1)[0]);
    }
    return out;
  }

  function p206Hash(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function p206PerQuestionSpace(choiceCount) {
    var c = Math.max(1, Math.min(6, Number(choiceCount) || 4));
    return P206_LEAD.length * P206_ANGLE.length * p206Factorial(c) * P206_EXP_TAIL.length;
  }

  function p206RenderQuizByIndex(baseObj, index) {
    if (!baseObj || !Array.isArray(baseObj.choices) || !baseObj.choices.length) return baseObj;
    var cLen = Math.min(6, baseObj.choices.length);
    var permCount = p206Factorial(cLen);
    var total = P206_LEAD.length * P206_ANGLE.length * permCount * P206_EXP_TAIL.length;
    var n = ((Number(index) || 0) % total + total) % total;
    var tailIdx = n % P206_EXP_TAIL.length; n = Math.floor(n / P206_EXP_TAIL.length);
    var permIdx = n % permCount; n = Math.floor(n / permCount);
    var angleIdx = n % P206_ANGLE.length; n = Math.floor(n / P206_ANGLE.length);
    var leadIdx = n % P206_LEAD.length;

    var baseChoices = baseObj.choices.slice().sort(function (a, b) {
      return String(a.text || "").localeCompare(String(b.text || ""), "ja");
    });
    var orderedChoices = cLen === baseChoices.length
      ? p206PermuteByIndex(baseChoices, permIdx)
      : p206PermuteByIndex(baseChoices.slice(0, cLen), permIdx).concat(baseChoices.slice(cLen));

    var ld = P206_LEAD[leadIdx];
    var ag = P206_ANGLE[angleIdx];
    var qBase = String(baseObj.question || "");
    var qText = (ld ? (ld + " ") : "") + qBase + (ag ? (" " + ag) : "");
    var eBase = String(baseObj.explain || "");
    var eText = (eBase ? (eBase + " ") : "") + P206_EXP_TAIL[tailIdx];

    return Object.assign({}, baseObj, {
      question: qText,
      explain: eText,
      choices: orderedChoices,
      p206VariantIndex: ((Number(index) || 0) % total + total) % total,
      p206VariantSpace: total
    });
  }

  function p206ApplyBijectiveQuiz(res, qSeedKey) {
    if (!res || !Array.isArray(res.choices) || res.choices.length < 2) return res;
    var total = p206PerQuestionSpace(res.choices.length);
    var key = String(qSeedKey || (res.unit && res.unit.id) || "q") + "|" + p206Hash(res.question);
    var cur = P206_CUR_MAP[key];
    if (typeof cur !== "number") {
      cur = p206Hash(key) % total;
    } else {
      cur = (cur + P206_COPRIME_STEP) % total;
    }
    P206_CUR_MAP[key] = cur;
    var keys = Object.keys(P206_CUR_MAP);
    if (keys.length > 2000) {
      for (var d = 0; d < 500; d++) delete P206_CUR_MAP[keys[d]];
    }
    return p206RenderQuizByIndex(res, cur);
  }

  try {
    if (typeof window !== "undefined") {
      window.SL = window.SL || {};
      window.SL.V11P206QuizBijective = {
        perQuestionSpace: p206PerQuestionSpace,
        renderByIndex: p206RenderQuizByIndex,
        apply: p206ApplyBijectiveQuiz
      };
    }
  } catch (err) { void err; }
/* === PHASE206_QUIZ_END === */
  function pickQuizByUnit(unitOrId, tierObj) {
    ensureStateV9();
    rebuildQuizIndex();
    var st = window.SL.State.get();
    var unit = (unitOrId && typeof unitOrId === "object")
      ? unitOrId
      : (window.SL.DB && window.SL.DB.getById ? window.SL.DB.getById(Number(unitOrId)) : null);
    if (!unit) return null;
    var reqTier = (tierObj && tierObj.tier) ? tierObj.tier : (typeof tierObj === "number" ? tierObj : 1);
    var meta = formatUnitAndSection(unit);
    meta.unitId = unit.id;


    // 1) v11 4段階専用プール（①個別知技 / ②統合理解 / ③個別思判表 / ④総合発揮 各5問）を最優先で出題！
    var tierKey = unit.id + "_" + reqTier;
    var tierList = QUIZ_BY_UNIT_TIER[tierKey];
    if (tierList && tierList.length > 0) {
      var tQueue = st.unitTierQueues[tierKey];
      if (!Array.isArray(tQueue) || tQueue.length === 0) {
        tQueue = [];
        for (var tqi = 0; tqi < tierList.length; tqi++) tQueue.push(tqi);
        for (var tqs = tQueue.length - 1; tqs > 0; tqs--) {
          var tqr = Math.floor(Math.random() * (tqs + 1));
          var tqt = tQueue[tqs]; tQueue[tqs] = tQueue[tqr]; tQueue[tqr] = tqt;
        }
        st.unitTierQueues[tierKey] = tQueue;
      }
      var tqIdx = tQueue.shift();
      var pickedTQ = tierList[tqIdx] || tierList[0];
      var tChoices = [];
      for (var tc = 0; tc < pickedTQ.c.length; tc++) {
        tChoices.push({ text: pickedTQ.c[tc], correct: tc === (pickedTQ.a || 0) });
      }
      for (var tm = tChoices.length - 1; tm > 0; tm--) {
        var trr = Math.floor(Math.random() * (tm + 1));
        var ttt = tChoices[tm]; tChoices[tm] = tChoices[trr]; tChoices[trr] = ttt;
      }
      return p206ApplyBijectiveQuiz({
        unit: unit,
        meta: meta,
        isConcrete: true,
        isTierMatched: true,
        diff: reqTier,
        question: pickedTQ.q,
        explain: pickedTQ.e,
        choices: tChoices
      }, tierKey + "_" + tqIdx);
    }

    // 2) 未移行単元は既存クイズパック（v10 2,072問）から重複なく出題
    var concreteList = QUIZ_BY_UNIT[unit.id];
    if (concreteList && concreteList.length > 0) {
      var qQueue = st.unitQQueues[unit.id];
      if (!Array.isArray(qQueue) || qQueue.length === 0) {
        qQueue = [];
        for (var qi = 0; qi < concreteList.length; qi++) qQueue.push(qi);
        for (var qs = qQueue.length - 1; qs > 0; qs--) {
          var qr = Math.floor(Math.random() * (qs + 1));
          var qt = qQueue[qs]; qQueue[qs] = qQueue[qr]; qQueue[qr] = qt;
        }
        st.unitQQueues[unit.id] = qQueue;
      }
      var qIdx = qQueue.shift();
      var pickedQ = concreteList[qIdx] || concreteList[0];
      var choices = [];
      for (var c = 0; c < pickedQ.c.length; c++) {
        choices.push({ text: pickedQ.c[c], correct: c === pickedQ.a });
      }
      for (var m = choices.length - 1; m > 0; m--) {
        var rr = Math.floor(Math.random() * (m + 1));
        var tt = choices[m]; choices[m] = choices[rr]; choices[rr] = tt;
      }
      return p206ApplyBijectiveQuiz({
        unit: unit,
        meta: meta,
        isConcrete: true,
        diff: pickedQ.d || getUnitDifficultyRank(unit),
        question: pickedQ.q,
        explain: pickedQ.e,
        choices: choices
      }, String(unit.id) + "_" + qIdx);
    }

    // 2) Part 2〜5 未反映の単元に対する安全フォールバック（絶対に止まらず全1,027単元が動作）
    //    k1（学習内容のキーワード）から具体的な学習ポイントを問う4択を生成
    /*V14_QFB*/ if (window.SL && window.SL.V14Quiz && window.SL.V14Quiz.pickFallbackConcrete) { var _v14fb = window.SL.V14Quiz.pickFallbackConcrete(unit, reqTier, meta); if (_v14fb) return _v14fb; }
    var k1Points = String(unit.k1 || "").split(/\n+/).map(function(x) {
      return x.replace(/^[・\-\s]+/, "").trim();
    }).filter(function(x) { return x.length > 4; });
    var rightPoint = k1Points.length > 0 ? shorten(k1Points[0], 54) : shorten(unit.k2 || unit.item, 54);

    // 同教科の他単元から誤答候補を3つ収集
    var sameSubjUnits = window.SL.DB.filter({ subject: unit.subject });
    var distractors = [];
    var guard = 0;
    while (distractors.length < 3 && guard < 120) {
      guard++;
      var cand = sameSubjUnits[Math.floor(Math.random() * sameSubjUnits.length)];
      if (!cand || cand.id === unit.id) continue;
      var cpList = String(cand.k1 || "").split(/\n+/).map(function(x) {
        return x.replace(/^[・\-\s]+/, "").trim();
      }).filter(function(x) { return x.length > 4; });
      var candTxt = cpList.length > 0 ? shorten(cpList[0], 54) : shorten(cand.k2 || cand.item, 54);
      if (candTxt === rightPoint) continue;
      var dup = false;
      for (var d = 0; d < distractors.length; d++) {
        if (distractors[d].text === candTxt) dup = true;
      }
      if (!dup) distractors.push({ text: candTxt, correct: false });
    }
    var fbChoices = [{ text: rightPoint, correct: true }].concat(distractors);
    for (var f = fbChoices.length - 1; f > 0; f--) {
      var rf = Math.floor(Math.random() * (f + 1));
      var tf = fbChoices[f]; fbChoices[f] = fbChoices[rf]; fbChoices[rf] = tf;
    }

    return {
      unit: unit,
      meta: meta,
      isConcrete: false,
      diff: getUnitDifficultyRank(unit),
      question: "『" + shorten(unit.item, 36) + "』を学ぶときに、中心として身に付ける具体的な知識・技能・ポイントはどれ？",
      explain: "この節（" + unit.item + "）の重要ポイントです。",
      choices: fbChoices
    };
  }

  function pickNextUnitQuiz(subjectName, tierObj) {
    ensureStateV9();
    rebuildQuizIndex();
    var st = window.SL.State.get();
    var grades = st.quizGrades;
    var units = getUnitsForSelection(grades, subjectName);
    if (units.length === 0) return null;
    var reqTier = (tierObj && tierObj.tier) ? tierObj.tier : 1;

    var deckKey = subjectName + "|t" + reqTier + "|" + grades.join(",");
    var deck = st.unitDecks[deckKey];

    if (!Array.isArray(deck) || deck.length === 0) {
      // 全単元を「やさしい（低学年・前半単元）→むずかしい（高学年・後半単元）」の4段階グループに分け、
      // 各グループ内はシャッフルして並べることで：
      // 1) 最初は簡単な単元から始まる
      // 2) 正解を重ねるほど難しい単元へ進む
      // 3) 選択学年の全単元・全節が重複なく100%出題される！
      var buckets = [[], [], [], []];
      var sorted = units.slice().sort(function(a, b) { return a.id - b.id; });
      for (var i = 0; i < sorted.length; i++) {
        var bIdx = Math.min(3, Math.floor((i * 4) / sorted.length));
        buckets[bIdx].push(sorted[i].id);
      }
      deck = [];
      for (var b = 0; b < 4; b++) {
        var arr = buckets[b];
        for (var s = arr.length - 1; s > 0; s--) {
          var r = Math.floor(Math.random() * (s + 1));
          var tmp = arr[s]; arr[s] = arr[r]; arr[r] = tmp;
        }
        for (var k = 0; k < arr.length; k++) deck.push(arr[k]);
      }
      // 前回最後の単元と先頭が被らないように調整
      var lastId = st.askedUnitId[subjectName];
      if (deck.length > 1 && deck[0] === lastId) {
        var swap = deck[0]; deck[0] = deck[1]; deck[1] = swap;
      }
      st.unitDecks[deckKey] = deck;
    }

    // 正解数に応じて、序盤は先頭側（簡単）、後半は後ろ側（難）へ自然に進む（shiftで順番消費）
    var unitId = deck.shift();
    st.askedUnitId[subjectName] = unitId;
    var unit = window.SL.DB.getById(unitId) || units[0];
    return pickQuizByUnit(unit, tierObj);
  }

  // 正解時にその単元の資質・能力をプレーヤーに習得させる
  function acquireCompetency(quizObj, tierObj) {
    ensureStateV9();
    var st = window.SL.State.get();
    var unit = quizObj.unit;
    var compText = unit ? (unit[tierObj.field] || unit.k2 || "") : quizObj.explain;
    var unitTitle = unit ? (unit.grade + "｜" + unit.subject + "｜" + unit.item) : "";
    var unitId = unit ? unit.id : 0;

    st.solvedUnitIds[unitId] = true;
    var isNewUnitMaster = false;
    if (unitId && window.SL.State.master) {
      isNewUnitMaster = window.SL.State.master(unitId);
    }

    var compKey = unitId + "_" + tierObj.tier;
    var exists = false;
    for (var i = 0; i < st.acquiredCompetencies.length; i++) {
      if (st.acquiredCompetencies[i].key === compKey) { exists = true; break; }
    }
    var statBonusMsg = "";
    if (!exists) {
      st.acquiredCompetencies.push({
        key: compKey,
        unitId: unitId,
        grade: unit ? ((getUnitGrades(unit)[0]) || unit.grade) : "",
        subject: unit ? unit.subject : "",
        domain: unit ? unit.domain : "",
        section: unit ? unit.item : "",
        unitTitle: unitTitle,
        tier: tierObj.tier,
        tierName: tierObj.name,
        text: compText
      });
      if (st.acquiredCompetencies.length % 3 === 0 && st.party && st.party[0]) {
        st.party[0].wis = (st.party[0].wis || 10) + 1;
        statBonusMsg = "（資質・能力の蓄積で " + st.party[0].name + " の『ちえ』が +1 あがった！）";
      }
      window.SL.State.markDirty();
    }
    return {
      isNew: !exists,
      isNewUnitMaster: isNewUnitMaster,
      unitTitle: unitTitle,
      text: compText,
      statBonusMsg: statBonusMsg
    };
  }

  // ---- 所属学年 ＆ クイズ出題希望学年（複数学年選択）設定モーダル ----
  function openGradeSetupModal(mode, onConfirm, opts) {
    var modalOverlay = document.getElementById("modal-overlay");
    if (!modalOverlay) return;
    opts = opts || {};
    ensureStateV9();
    var st = window.SL.State.get();
    var isNew = mode === "new";

    var tempPlayerGrade = opts.initialPlayerGrade || st.playerGrade || "中1";
    var tempQuizGrades = sanitizeQuizGrades(
      opts.initialQuizGrades || (isNew ? [ALL_GRADES.indexOf(tempPlayerGrade) !== -1 ? tempPlayerGrade : "中1"] : st.quizGrades),
      tempPlayerGrade
    );

    // UI側の modalOpen フラグと整合させるため、既存モーダル開閉を利用
    modalOverlay.classList.add("open");

    function render() {
      var targetUnits = getUnitsForSelection(tempQuizGrades, null);
      var subjSet = {};
      for (var i = 0; i < targetUnits.length; i++) subjSet[targetUnits[i].subject] = true;
      var subjCount = Object.keys(subjSet).length;

      var pBtns = "";
      for (var p = 0; p < PLAYER_GRADE_OPTIONS.length; p++) {
        var pg = PLAYER_GRADE_OPTIONS[p];
        var sel = (pg === tempPlayerGrade);
        pBtns += '<button type="button" class="grade-chip' + (sel ? ' selected' : '') + '" data-pgrade="' + esc(pg) + '">' +
          (sel ? '✔ ' : '') + esc(pg) + '</button>';
      }

      var qBtns = "";
      for (var q = 0; q < ALL_GRADES.length; q++) {
        var qg = ALL_GRADES[q];
        var on = (tempQuizGrades.indexOf(qg) !== -1);
        qBtns += '<button type="button" class="grade-chip' + (on ? ' multi-on' : '') + '" data-qgrade="' + esc(qg) + '">' +
          (on ? '☑ ' : '☐ ') + esc(qg) + '</button>';
      }

      var heroBadge = (isNew && opts.heroName) ? ("（" + esc(opts.heroName) + "）") : "";
      v11SetSafeHtml(modalOverlay, '<div class="menu-head">' +
          '<h2>' + (isNew ? ('学年を選ぼう' + heroBadge) : '🎓 学年の設定') + '</h2>' +
          '<button type="button" class="menu-close" id="grade-modal-close">' + (isNew ? '← 名前へもどる' : '✕ とじる') + '</button>' +
        '</div>' +
        '<div class="modal-body">' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#5eead4;margin-bottom:4px;">① 自分の学年</div>' +
            '<div class="grade-grid">' + pBtns + '</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde047;margin-bottom:4px;">② クイズに出す学年（複数えらべます）</div>' +
            '<div class="grade-preset-row">' +
              '<button type="button" class="grade-preset-btn" data-preset="mine">自分の学年</button>' +
              '<button type="button" class="grade-preset-btn" data-preset="upto">これまで習った学年</button>' +
              '<button type="button" class="grade-preset-btn" data-preset="elem">小学校</button>' +
              '<button type="button" class="grade-preset-btn" data-preset="jh">中学校</button>' +
              '<button type="button" class="grade-preset-btn" data-preset="all">ぜんぶ</button>' +
            '</div>' +
            '<div class="grade-grid">' + qBtns + '</div>' +
            '<div style="margin-top:6px;padding:5px 8px;background:#0b1326;border:1px solid #3b82f6;border-radius:5px;font-size:11px;color:#93c5fd;">' +
              '📚 クイズに出す学年：<strong>' + esc(formatGradesSummary(tempQuizGrades)) + '</strong>' +
            '</div>' +
            '<div id="grade-err" style="color:#f87171;font-size:11px;margin-top:4px;"></div>' +
          '</div>' +
          '<button type="button" class="action-btn gold" id="grade-modal-ok" style="width:100%;padding:9px;font-size:13px;">' +
            (isNew ? '▶ つぎへ（むずかしさを選ぶ）' : '✔ この設定で保存する') +
          '</button>' +
        '</div>');

      document.getElementById("grade-modal-close").addEventListener("click", function() {
        modalOverlay.classList.remove("open");
        v11Clear(modalOverlay);
        window.SL.Audio.playSE("cancel");
        if (opts.onBack) opts.onBack();
      });

      // 所属学年クリック
      var pEls = modalOverlay.querySelectorAll("[data-pgrade]");
      for (var a = 0; a < pEls.length; a++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var picked = btn.getAttribute("data-pgrade");
            tempPlayerGrade = picked;
            // 新規開始時は、選んだ所属学年を自動的に希望学年の基本に合わせる（複数追加はその後自由に可能）
            if (isNew) {
              if (ALL_GRADES.indexOf(picked) !== -1) tempQuizGrades = [picked];
              else tempQuizGrades = ALL_GRADES.slice();
            } else if (ALL_GRADES.indexOf(picked) !== -1 && tempQuizGrades.indexOf(picked) === -1) {
              tempQuizGrades.push(picked);
              tempQuizGrades = sanitizeQuizGrades(tempQuizGrades, picked);
            }
            window.SL.Audio.playSE("cursor");
            render();
          });
        })(pEls[a]);
      }

      // 出題希望学年トグル（複数選択）
      var qEls = modalOverlay.querySelectorAll("[data-qgrade]");
      for (var b = 0; b < qEls.length; b++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var g = btn.getAttribute("data-qgrade");
            var idx = tempQuizGrades.indexOf(g);
            if (idx !== -1) {
              tempQuizGrades.splice(idx, 1);
            } else {
              tempQuizGrades.push(g);
              tempQuizGrades = sanitizeQuizGrades(tempQuizGrades, tempPlayerGrade);
            }
            window.SL.Audio.playSE("cursor");
            render();
          });
        })(qEls[b]);
      }

      // プリセットボタン
      var prEls = modalOverlay.querySelectorAll("[data-preset]");
      for (var c = 0; c < prEls.length; c++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var pr = btn.getAttribute("data-preset");
            var pIdx = ALL_GRADES.indexOf(tempPlayerGrade);
            if (pr === "mine") {
              tempQuizGrades = pIdx !== -1 ? [tempPlayerGrade] : ALL_GRADES.slice();
            } else if (pr === "upto") {
              tempQuizGrades = pIdx !== -1 ? ALL_GRADES.slice(0, pIdx + 1) : ALL_GRADES.slice();
            } else if (pr === "elem") {
              tempQuizGrades = ["小1","小2","小3","小4","小5","小6"];
            } else if (pr === "jh") {
              tempQuizGrades = ["中1","中2","中3"];
            } else if (pr === "all") {
              tempQuizGrades = ALL_GRADES.slice();
            }
            window.SL.Audio.playSE("cursor");
            render();
          });
        })(prEls[c]);
      }

      // 決定ボタン
      document.getElementById("grade-modal-ok").addEventListener("click", function() {
        if (tempQuizGrades.length === 0) {
          window.SL.Audio.playSE("wrong");
          document.getElementById("grade-err").textContent = "※ クイズ出題希望の学年を1つ以上選んでください！";
          return;
        }
        tempQuizGrades = sanitizeQuizGrades(tempQuizGrades, tempPlayerGrade);
        modalOverlay.classList.remove("open");
        v11Clear(modalOverlay);
        window.SL.Audio.playSE("confirm");

        if (isNew) {
          if (onConfirm) onConfirm(tempPlayerGrade, tempQuizGrades);
        } else {
          st.playerGrade = tempPlayerGrade;
          st.quizGrades = tempQuizGrades;
          window.SL.State.markDirty();
          updateGradeTopButton();
          if (window.SL.UI) {
            window.SL.UI.updateHUD();
            window.SL.UI.showToast("学年設定を更新しました（" + formatGradesSummary(tempQuizGrades) + "）");
          }
          if (onConfirm) onConfirm(tempPlayerGrade, tempQuizGrades);
        }
      });
    }

    render();
  }

  // ---- window.SL.State パッチ（ひP・レベルアップ解放・学年保持）----
  (function patchState() {
    var S = window.SL.State;
    if (!S || S._v9Patched) return;
    S._v9Patched = true;

    if (S.ITEM_DEFS) {
      if (S.ITEM_DEFS["ちえのしずく"]) S.ITEM_DEFS["ちえのしずく"].desc = "味方1人のMPを25・ひらめきPを8回復する。";
      if (S.ITEM_DEFS["星くずの霊薬"]) S.ITEM_DEFS["星くずの霊薬"].desc = "味方全員のHP・MP・ひらめきPを大きく回復する。";
    }

    var origHealAll = S.healAll;
    S.healAll = function(opts) {
      var res = origHealAll.apply(this, arguments);
      ensureStateV9();
      var st = S.get();
      var all = (st.party || []).concat(st.wagon || []);
      for (var i = 0; i < all.length; i++) {
        if (all[i].hp > 0) all[i].ip = all[i].maxIp;
      }
      return res;
    };

    var origGrantExpAll = S.grantExpAll;
    S.grantExpAll = function(expGain) {
      ensureStateV9();
      var st = S.get();
      var all = (st.party || []).concat(st.wagon || []);
      var prevLvs = [];
      for (var i = 0; i < all.length; i++) prevLvs.push({ u: all[i], lv: all[i].lv || 1 });
      var logs = origGrantExpAll.apply(this, arguments) || [];
      for (var j = 0; j < prevLvs.length; j++) {
        var u = prevLvs[j].u;
        var oldLv = prevLvs[j].lv;
        ensureUnitIp(u);
        if ((u.lv || 1) > oldLv) {
          var newMax = calcBaseMaxIp(u.lv);
          var gain = Math.max(2, newMax - u.maxIp);
          u.maxIp = Math.max(newMax, u.maxIp + gain);
          u.ip = u.maxIp;
          /* ひらめきP撤廃：上限ログ非表示 */
          for (var t = 0; t < HIRAMEKI_TIERS.length; t++) {
            var tier = HIRAMEKI_TIERS[t];
            if (oldLv < tier.unlockLv && u.lv >= tier.unlockLv) {
              logs.push("★ " + u.name + " は 新たなひらめき『" + tier.name + "』を おぼえた！");
            }
          }
        }
      }
      return logs;
    };

    ["reset", "loadFromSlot", "load", "importJSON", "addCustomAlly", "recruitMonster"].forEach(function(fnName) {
      if (typeof S[fnName] === "function") {
        var orig = S[fnName];
        S[fnName] = function() {
          var res = orig.apply(this, arguments);
          ensureStateV9();
          updateGradeTopButton();
          return res;
        };
      }
    });

    ensureStateV9();
  })();

  // ---- 新規ゲーム開始フローに「STEP 2/3 所属学年＆出題学年選択」を組み込み ----
  function patchNewGameFlow() {
    var oldBtn = document.getElementById("btn-new-game");
    if (!oldBtn || oldBtn._v9Bound) return;

    // 既存リスナーをクリーンに差し替え
    var newBtn = oldBtn.cloneNode(true);
    newBtn._v9Bound = true;
    oldBtn.parentNode.replaceChild(newBtn, oldBtn);

    function startV9NewGame(initName, initPlayerGrade, initQuizGrades) {
      window.SL.Audio.unlock();
      window.SL.UI.openNameModal("new", function(pickedName) {
        openGradeSetupModal("new", function(pGrade, qGrades) {
          window.SL.UI.openDifficultyModal("new", function(pickedDiff) {
            window.SL.State.reset(pickedName || "アルト");
            var st = window.SL.State.get();
            st.playerGrade = pGrade;
            st.quizGrades = sanitizeQuizGrades(qGrades, pGrade);
            window.SL.State.setDifficulty(pickedDiff || "normal");
            ensureStateV9();
            updateGradeTopButton();

            var dObj = window.SL.State.getDifficulty();
            var hName = window.SL.State.getHeroName();
            var slotNo = window.SL.State.getActiveSlot();
            var totUnits = getUnitsForSelection(st.quizGrades, null).length;

            // タイトル画面を閉じてゲーム開始
            var tOv = document.getElementById("title-overlay");
            if (tOv) tOv.classList.add("hidden");
            var exBtn = document.getElementById("btn-exit");
            if (exBtn) exBtn.classList.remove("hidden");

            // Engine内部の inTitle を解除するため enterLoadedGame と同等経路で開始
            // （reset済みstateを一時スロット化せずに安全遷移）
            if (window.SL.Engine && window.SL.Engine.enterLoadedGame) {
              // enterLoadedGame は inTitle=false, BGM開始, HUD更新を行う
              window.SL.Engine.enterLoadedGame(slotNo, "新規冒険");
            }
            window.SL.UI.say("母", [
              "かつて全ての学びが響き合っていた『マナビアの世界』——。\nだが今、知識を切り離すラスボス『分断の魔王』の闇が世界を覆い、各地に魔物が現れるようになってしまった。",
              hName + "よ、あなたは学びの知恵を結び直す『星渡りの継承者』。\nあなたの最終目的は、各地の試練を乗り越えて力をつけ、最奥に待つ『分断の魔王』を倒して世界に光を取り戻すことだ！",
              "【まずこれから具体的にすること】\n① 家を出たら、村の人たちに話しかけて冒険のルールを聞いたり、南の『はじまりの草原』で魔物と戦ってレベルを上げ、仲間を集めよう！",
              "② 疲れたら家の『お母さん（セラ）』に話しかけて全回復し、十分に力がついたら東の橋の先・北東にある『知恵の祠』のボスに挑もう！",
              "③【ミニゲーム広場と家庭学習】\n自分が行った家庭学習を、内容の入力やノート写真で提出すると、ミニゲーム広場で使えるスターポイントがもらえるぞ！ 丁寧で質の高い良い家庭学習ほど、もらえるポイントがぐんと増えるんだ。",
              "貯めたポイントで100種類のミニゲームや大型学習ゲーム館で遊んだり、冒険に役立つアイテムを購入できる。中には『家庭学習ポイントでしか手に入らない特別なアイテム』もあり、中盤以降の強敵ボスを倒すための大切な鍵になるぞ！"
            ], null, { ttsRate: 1.15 });
          }, {
            heroName: pickedName + "・" + pGrade,
            onBack: function() { startV9NewGame(pickedName, pGrade, qGrades); }
          });
        }, {
          heroName: pickedName,
          initialPlayerGrade: initPlayerGrade,
          initialQuizGrades: initQuizGrades,
          onBack: function() { startV9NewGame(pickedName, initPlayerGrade, initQuizGrades); }
        });
      }, initName || "アルト");
    }

    newBtn.addEventListener("click", function() { startV9NewGame("アルト"); });
  }

  // ---- 上部バーに「学年:〇〇」ボタンを追加 ----
  function installGradeTopButton() {
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl || document.getElementById("btn-grade")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-grade";
    btn.className = "top-btn grade-btn";
    btn.textContent = "学年:中1";
    ctrl.insertBefore(btn, ctrl.firstChild);

    btn.addEventListener("click", function() {
      window.SL.Audio.unlock();
      if (window.SL.Battle && window.SL.Battle.isActive()) {
        window.SL.UI.showToast("バトル終了後に学年設定を変更できます！");
        return;
      }
      openGradeSetupModal("change");
    });
    updateGradeTopButton();
  }

  // ---- window.SL.Battle をv9全単元・全節対応へアップグレード ----
  (function upgradeBattleV9() {
    var overlay, partyRow, enemyPill, enemyHpFill, enemyCanvas, logBox, cmdBox, subPanel;
    var active = false;
    var enemy = null;
    var enemies = [];
    var targetIdx = 0;
    var onBattleEnd = null;
    function getAliveEnemies() {
      var arr = [];
      for (var i = 0; i < enemies.length; i++) if (enemies[i] && enemies[i].hp > 0) arr.push(enemies[i]);
      return arr;
    }
    function syncTargetEnemy() {
      if (!enemies.length) return;
      if (!enemies[targetIdx] || enemies[targetIdx].hp <= 0) {
        for (var i = 0; i < enemies.length; i++) {
          if (enemies[i] && enemies[i].hp > 0) { targetIdx = i; break; }
        }
      }
      enemy = enemies[targetIdx] || enemies[0];
      try {
        if (enemy && enemy.species && enemyCanvas && window.SL.Monsters && window.SL.Monsters.drawMonster) {
          window.SL.Monsters.drawMonster(enemyCanvas, enemy.species);
        }
      } catch (_) { void _; }
    }
    function selectEnemyTarget(idx) {
      if (!active || !enemies[idx] || enemies[idx].hp <= 0) return;
      targetIdx = idx;
      syncTargetEnemy();
      try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("cursor"); } catch (_) { void _; }
      renderEnemy();
    }
    var actingIdx = 0;
    var turnLocked = false;
    var atkBuff = 1.0;
    var defBuff = 1.0;
    var wisBuff = 1.0;
    var mdefMult = 1.0;
    var spdCritBonus = 0.0;
    var enemyAtkMult = 1.0;
    var enemyDefMult = 1.0;
    var enemySleepTurns = 0;
    var enemyBlindTurns = 0;
    var enemySealTurns = 0;
    var sparkBonus = 0;
    var zoneType = "field";
    var roundCount = 0;
    var escapeAttempts = 0;
    var battleTookDamage = false;
    var battleUsedHirameki = false;
    var battleSessionId = 0;
    var pendingTimer = null;
    var lastBattleActionAt = 0;

    function clearBattleTimer() {
      if (pendingTimer !== null) {
        clearTimeout(pendingTimer);
        pendingTimer = null;
      }
    }
    function delayMs(base) {
      var spd = window.SL.State.get().battleSpeed || 1;
      return Math.max(90, Math.floor(base / spd));
    }
    function wait(ms, fn) {
      clearBattleTimer();
      var sid = battleSessionId;
      lastBattleActionAt = Date.now();
      pendingTimer = setTimeout(function() {
        pendingTimer = null;
        if (!active || sid !== battleSessionId) return;
        lastBattleActionAt = Date.now();
        try {
          fn();
        } catch (e) {
          console.error("Battle timer callback error:", e);
          recoverTurn();
        }
      }, delayMs(ms));
    }
    function recoverTurn() {
      if (!active) return;
      clearBattleTimer();
      try {
        if (!enemy || enemy.hp <= 0) {
          showContinueBtn("victory");
          return;
        }
        if (allPartyDead()) {
          handleDefeat();
          return;
        }
        if (typeof startNewRoundP214 === "function") {
          startNewRoundP214();
          return;
        }
        var nextIdx = findNextAlive(0);
        if (nextIdx === -1) {
          handleDefeat();
          return;
        }
        actingIdx = nextIdx;
        showCommands();
      } catch (e) {
        console.error("Battle recoverTurn fallback:", e);
        endBattle("escaped");
      }
    }
    function setLog(msg) { /*V14_LOGNOTE*/ if(window.__slV14LogNote){msg=String(msg||'')+'\n'+window.__slV14LogNote;window.__slV14LogNote='';}
      if (window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.onBattleLog) { window.SL.MP.Bridge.onBattleLog(msg); }
      logBox.textContent = msg;
      logBox.scrollTop = 0;
    }

    // 敵の教科属性を「選択中の希望学年に存在する教科」の中から確実に決定
    function pickValidEnemyAttr(preferredSubj) {
      ensureStateV9();
      var grades = window.SL.State.get().quizGrades;
      if (preferredSubj && getUnitsForSelection(grades, preferredSubj).length > 0) {
        return preferredSubj;
      }
      var avail = [];
      for (var i = 0; i < SUBJECTS.length; i++) {
        if (getUnitsForSelection(grades, SUBJECTS[i]).length > 0) avail.push(SUBJECTS[i]);
      }
      return avail.length > 0 ? avail[Math.floor(Math.random() * avail.length)] : (preferredSubj || SUBJECTS[0]);
    }

    function renderParty() {
      ensureStateV9();
      var st = window.SL.State.get();
      if (window.SL.PartyUI && window.SL.PartyUI.renderRow) {
        window.SL.PartyUI.renderRow(partyRow, st, actingIdx, turnLocked, esc, ensureUnitIp);
        if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.syncBattleVisuals) window.SL.V19PoisonChain.syncBattleVisuals(enemies, st);
      if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.syncBattleVisuals) window.SL.V19StatusTactics.syncBattleVisuals(enemies, st);
        return;
      }
      var html = "";
      var _mpSlots = Math.max(4, Math.min(6, st.party.length));
      for (var i = 0; i < _mpSlots; i++) {
        var u = st.party[i];
        if (!u) {
          html += '<div class="bp-card" style="opacity:0.25;"><div class="bp-name">---</div><div class="bp-nums"><span>HP --/--</span><span>MP --/--</span></div></div>';
          continue;
        }
        ensureUnitIp(u);
        var cls = "bp-card";
        if (!turnLocked && i === actingIdx) cls += " active-turn";
        if (u.hp <= 0) cls += " dead";
        else if (u.hp <= u.maxHp * 0.3) cls += " low-hp";
        html += '<div class="' + cls + '">' +
          '<div class="bp-name">' + esc(u.name) + ' <span style="font-size:10px;color:#93c5fd;">Lv' + u.lv + '</span></div>' +
          '<div class="bp-nums"><span>HP ' + u.hp + '/' + u.maxHp + '</span><span>MP ' + u.mp + '/' + u.maxMp + '</span></div>' +
          '' +
        '</div>';
      }
      v11SetSafeHtml(partyRow, html);
    }

    function renderEnemy() {
      if (!enemy) return;
      var attrSubj = enemy.attrSubject || enemy.subject || "国語";
      var col = (window.SL.DB && window.SL.DB.SUBJECT_COLORS && window.SL.DB.SUBJECT_COLORS[attrSubj]) || "#3b82f6";
      var dObj = window.SL.State.getDifficulty();
      var diffBadge = dObj.id !== "normal"
        ? '<span class="badge" style="background:' + dObj.color + ';font-size:9px;">' + esc(dObj.shortName) + '</span>'
        : '';
      var aliveCnt = getAliveEnemies().length;
      var groupTag = enemies.length > 1
        ? '<span class="badge" style="background:#7c3aed;font-size:9.5px;">残' + aliveCnt + '/' + enemies.length + '体</span>'
        : '';
      v11SetSafeHtml(enemyPill, '<span class="badge" style="background:' + col + '">属性:' + esc(attrSubj) + '</span>' +
        '<span>' + (enemies.length > 1 ? '🎯 ' : '') + esc(enemy.name) + '</span>' +
        groupTag +
        '<span style="color:#fde047;font-size:9.5px;">⚡2倍</span>' +
        diffBadge +
        (sparkBonus > 0 ? '<span style="color:#4ade80;font-size:9.5px;">★勧誘UP</span>' : ''));
      var pct = Math.max(0, Math.min(100, Math.round((enemy.hp / Math.max(1, enemy.maxHp)) * 100)));
      enemyHpFill.style.width = pct + "%";
      if (window.SL.EnemyUI && window.SL.EnemyUI.update) window.SL.EnemyUI.update(enemy, enemyHpFill);
      if (window.SL.V18MultiBattle && window.SL.V18MultiBattle.renderArena) {
        window.SL.V18MultiBattle.renderArena(overlay, enemies, targetIdx, selectEnemyTarget);
      }
      if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.syncBattleVisuals) window.SL.V19PoisonChain.syncBattleVisuals(enemies, window.SL.State.get());
      if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.syncBattleVisuals) window.SL.V19StatusTactics.syncBattleVisuals(enemies, window.SL.State.get());
      if (window.SL.V19CompanionSynergy && window.SL.V19CompanionSynergy.syncBattleAffinityBadge) window.SL.V19CompanionSynergy.syncBattleAffinityBadge(enemy);
    }

    function flashEnemy(allHit) {
      if (enemyCanvas) {
        enemyCanvas.classList.add("hit");
        setTimeout(function() { if (enemyCanvas) enemyCanvas.classList.remove("hit"); }, 140);
      }
      if (window.SL.V18MultiBattle && window.SL.V18MultiBattle.flashTarget) {
        window.SL.V18MultiBattle.flashTarget(overlay, targetIdx, !!allHit);
      }
    }

    function findNextAlive(startIdx) {
      var party = window.SL.State.get().party;
      for (var i = startIdx; i < party.length; i++) {
        if (party[i].hp > 0) return i;
      }
      return -1;
    }
    function allPartyDead() { return findNextAlive(0) === -1; }

    function calcBossGiveUpPenalty(rawGold) {
      var cur = Math.max(0, Math.floor(Number(rawGold) || 0));
      var loss = cur > 0 ? Math.max(1, Math.floor(cur * 0.10)) : 0;
      return { before: cur, loss: loss, after: Math.max(0, cur - loss) };
    }

    function openBossGiveUpConfirm(bossEnemy, penalty, onConfirm, onCancel) {
      if (typeof document === "undefined" || !document.body) {
        if (typeof onConfirm === "function") onConfirm();
        return null;
      }
      var old = document.getElementById("v16-giveup-confirm-overlay");
      if (old && old.parentNode) old.parentNode.removeChild(old);

      var ov = document.createElement("div");
      ov.id = "v16-giveup-confirm-overlay";
      ov.style.cssText = "position:fixed;inset:0;z-index:2147483100;background:rgba(2,6,23,0.82);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;";
      var bossName = (bossEnemy && bossEnemy.name) ? String(bossEnemy.name) : "ボス";
      var p = penalty || calcBossGiveUpPenalty(0);
      var goldNote = p.loss > 0
        ? ("所持ゴールドの1割（<strong style=\"color:#fca5a5;\">" + p.loss + "G</strong>）が減ります。<br><span style=\"color:#fde68a;\">現在 " + p.before + "G → 撤退後 " + p.after + "G</span>")
        : "現在の所持ゴールドは 0G のため、ゴールドの減少はありません。";

      v11SetSafeHtml(ov, '<div role="dialog" aria-modal="true" style="width:min(420px,94vw);background:linear-gradient(180deg,#1e293b,#0f172a);border:2px solid #f87171;border-radius:14px;padding:16px 18px;color:#f8fafc;box-shadow:0 18px 42px rgba(0,0,0,0.72);font-family:system-ui,sans-serif;">' +
          '<div style="font-size:16px;font-weight:900;color:#fecaca;margin-bottom:8px;">🏳 ボス戦をあきらめますか？</div>' +
          '<div style="font-size:13.5px;line-height:1.65;color:#e2e8f0;margin-bottom:14px;">' +
            '『' + bossName.replace(/[<>&"]/g, "") + '』との戦いから撤退すると、<br>' + goldNote + '<br>本当によろしいですか？' +
          '</div>' +
          '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;">' +
            '<button type="button" id="v16-giveup-cancel-btn" style="flex:1 1 130px;min-height:42px;padding:8px 12px;border-radius:9px;border:1.5px solid #38bdf8;background:#1d4ed8;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">⚔ 戦いつづける</button>' +
            '<button type="button" id="v16-giveup-ok-btn" style="flex:1 1 150px;min-height:42px;padding:8px 12px;border-radius:9px;border:1.5px solid #f87171;background:#991b1b;color:#fef2f2;font-size:13px;font-weight:800;cursor:pointer;">🏳 あきらめる' + (p.loss > 0 ? '（-' + p.loss + 'G）' : '') + '</button>' +
          '</div>' +
        '</div>');

      var closed = false;
      function cleanup() {
        if (closed) return;
        closed = true;
        if (window.removeEventListener) window.removeEventListener("keydown", onKey, true);
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      }
      function doCancel() {
        cleanup();
        try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("cancel"); } catch (_) { void _; }
        if (typeof onCancel === "function") onCancel();
      }
      function doConfirm() {
        cleanup();
        try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("confirm"); } catch (_) { void _; }
        if (typeof onConfirm === "function") onConfirm();
      }
      function onKey(ev) {
        if (!ev) return;
        if (ev.key === "Escape" || ev.key === "x" || ev.key === "X") {
          ev.preventDefault();
          if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
          doCancel();
        }
      }
      ov.addEventListener("click", function (ev) { if (ev.target === ov) doCancel(); });
      document.body.appendChild(ov);
      if (window.addEventListener) window.addEventListener("keydown", onKey, true);
      var btnCancel = ov.querySelector("#v16-giveup-cancel-btn");
      var btnOk = ov.querySelector("#v16-giveup-ok-btn");
      if (btnCancel) {
        btnCancel.addEventListener("click", doCancel);
        try { btnCancel.focus({ preventScroll: true }); } catch (_) { try { btnCancel.focus(); } catch (__) { void __; } }
      }
      if (btnOk) btnOk.addEventListener("click", doConfirm);
      return ov;
    }

    window.SL.V16BossGiveUp = {
      calcPenalty: calcBossGiveUpPenalty,
      openConfirm: openBossGiveUpConfirm
    };

    function showCommands() { try{window.SL&&window.SL.V14QuizBGM&&window.SL.V14QuizBGM.notifyQuizEnd(false);}catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      ensureStateV9();
      var st = window.SL.State.get();
      var u = st.party[actingIdx];
      if (!u || u.hp <= 0) { advanceTurn(); return; }
      ensureUnitIp(u);
      if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.checkActorBeforeTurn) {
        var _stPreU = window.SL.V19StatusTactics.checkActorBeforeTurn(u, false);
        if (_stPreU && _stPreU.skip) {
          turnLocked = true; hideCommands(); renderParty();
          setLog(_stPreU.msg);
          wait(720, advanceTurn);
          return;
        }
        if (_stPreU && _stPreU.wakeMsg) u._v122PreMsg = _stPreU.wakeMsg;
      }
      turnLocked = false;
      lastBattleActionAt = Date.now();
      if (overlay && overlay.classList) overlay.classList.remove("v14-btl-ended", "v14-btl-victory");
      if (window.SL && window.SL.V14BattleEndLock && typeof window.SL.V14BattleEndLock.unlockAll === "function") {
        try { window.SL.V14BattleEndLock.unlockAll(); } catch (_) { void _; }
      }
      subPanel.classList.remove("open", "hirameki-mode");
      v11Clear(subPanel);
      cmdBox.style.display = "grid";
      cmdBox.style.pointerEvents = "auto";
      if (window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.onTurnShowCommands) {
        window.SL.MP.Bridge.onTurnShowCommands(actingIdx, st, enemy);
      }
      renderParty();
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, true); } catch (_) { void _; }
      setLog((u._v122PreMsg ? (u._v122PreMsg + "\n") : "") + "▶ " + u.name + " は どうする？"); u._v122PreMsg = "";

      v11SetSafeHtml(cmdBox, '<button type="button" class="bcmd-btn" data-act="attack">⚔ たたかう</button>' +
        '<button type="button" class="bcmd-btn spark" data-act="spark">★ ひらめき<br><small style="font-size:9.5px;color:#fde68a;">何回でもOK</small></button>' +
        '<button type="button" class="bcmd-btn" data-act="magic">✨ じゅもん</button>' +
        '<button type="button" class="bcmd-btn" data-act="item">🎒 どうぐ</button>' +
        '<button type="button" class="bcmd-btn" data-act="defend">🛡 ぼうぎょ</button>' +
        ((enemy && (enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss)) ? '<button type="button" class="bcmd-btn" data-act="giveup" style="border-color:#f87171;color:#fecaca;">🏳 あきらめる</button>' : '<button type="button" class="bcmd-btn" data-act="run">💨 にげる</button>'));

      var btns = cmdBox.querySelectorAll(".bcmd-btn");
      window.SL._mpCoreRunCmd = function(cmd) {
        if (!cmd || !active) return;
        var a = cmd.act;
        if (a === 'hirameki') {
          var d = cmd.data || {};
          var sub = d.subject || '国語';
          var tIdx = Math.max(0, Math.min(HIRAMEKI_TIERS.length - 1, Number(d.tier || 1) - 1));
          openHiramekiQuiz(st.party[actingIdx], sub, HIRAMEKI_TIERS[tIdx]);
          return;
        }
        if (a === 'skill') { handleCommand('magic', cmd.data || {}); return; }
        handleCommand(a, cmd.data || { remote: true });
      };
      window.SL._mpCoreShowCmds = showCommands;
      window.SL._mpCoreRenderParty = renderParty;
      for (var i = 0; i < btns.length; i++) {
        (function(btn) {
          btn.disabled = false;
          btn.removeAttribute("aria-disabled");
          btn.removeAttribute("data-v14-btl-end-locked");
          btn.style.pointerEvents = "auto";
          btn.addEventListener("click", function() {
            if (!active || !enemy || enemy.hp <= 0) return;
            if (turnLocked) {
              if (cmdBox && cmdBox.style.display !== "none" && (!subPanel || !subPanel.classList.contains("open")) && pendingTimer === null) {
                turnLocked = false;
              } else { return; }
            }
            lastBattleActionAt = Date.now();
            window.SL.Audio.playSE("confirm");
            try {
              handleCommand(btn.getAttribute("data-act"));
            } catch (err) {
              console.error("Battle handleCommand error:", err);
              turnLocked = false;
              showCommands();
            }
          });
        })(btns[i]);
      }
      var atkBtn = cmdBox.querySelector('.bcmd-btn[data-act="attack"]') || btns[0];
      for (var j = 0; j < btns.length; j++) {
        btns[j].classList.remove("selected", "sl-hover", "v14-knav-active");
      }
      if (atkBtn) {
        atkBtn.classList.add("v14-knav-active");
        try { atkBtn.focus({ preventScroll: true }); } catch (_) { try { atkBtn.focus(); } catch (__) { void __; } }
      }
      if (window.SL && window.SL.V14BattleCmdKeyNav && typeof window.SL.V14BattleCmdKeyNav.resetToPrimary === "function") {
        try { window.SL.V14BattleCmdKeyNav.resetToPrimary(true); } catch (_) { void _; }
      }
    }

    function hideCommands() {
      turnLocked = true;
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (_) { void _; }
      if (cmdBox) {
        cmdBox.style.display = "none";
        try { cmdBox.querySelectorAll("button").forEach(function (b) { b.disabled = true; }); } catch (_) { void _; }
        if (!active || !enemy || enemy.hp <= 0) v11Clear(cmdBox);
      }
      if (subPanel) subPanel.classList.remove("open", "hirameki-mode");
      if (active) renderParty();
    }

    function handleCommand(act, _mpRemoteData) {
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      if (turnLocked && !_mpRemoteData) return;
      if (!_mpRemoteData && window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.onLocalCommand) {
        var _mpChk = window.SL.MP.Bridge.onLocalCommand(act);
        if (_mpChk && _mpChk.handled && !_mpChk.allowLocal) return;
      }
      var st = window.SL.State.get();
      var u = st.party[actingIdx];
      ensureUnitIp(u);
      var eff = window.SL.State.getEffectiveStats(u);

      if (act === "attack") {
        hideCommands();
        var baseDmg = Math.max(1, Math.floor((eff.atk * atkBuff * 1.18) - (enemy.def * enemyDefMult) * 0.45));
        var _synCrit = (window.SL && window.SL.StudySynergy && window.SL.StudySynergy.getRpgCritBonus) ? Number(window.SL.StudySynergy.getRpgCritBonus() || 0) : 0;
        var _chainCrit = (window.SL && window.SL.V14Balance && typeof window.SL.V14Balance.getChainBonus === "function") ? Number(window.SL.V14Balance.getChainBonus().critBonus || 0) : 0;
        var _dqCrit = ((window.SL && typeof window.SL.DQ_CRIT_RATE === "number") ? window.SL.DQ_CRIT_RATE : (1 / 32)) + spdCritBonus + _synCrit + _chainCrit;
        var crit = Math.random() < _dqCrit;
        var dmg = crit ? Math.floor(baseDmg * 1.8) + 4 : Math.max(1, baseDmg + Math.floor(Math.random() * 5) - 2);
        var applyNormalAtk = function (finishBoost) {
          var finalDmg = finishBoost ? Math.max(enemy.hp, Math.floor(dmg * 2.2) + 15) : dmg;
          var _metalNote = "";
          if (enemy && enemy.species && enemy.species.isMetal) {
            var _w = u.weapon || "";
            var _isMK = (_w === "メタルキラーの剣");
            var _isMS = (_w === "星銀の穿槍");
            var _sealed = !!enemy._metalSealed;
            if (_isMS && Math.random() < 0.55) {
              crit = true; finalDmg = Math.max(enemy.hp, 24); _metalNote = "\n⚡ 星銀の穿槍が銀の装甲を貫いた！！";
            } else if (_isMK) {
              if (Math.random() < 0.35) { crit = true; finalDmg = Math.max(enemy.hp, 18); _metalNote = "\n⚡ メタルキラーの剣が急所を貫いた！！"; }
              else { finalDmg = 2 + Math.floor(Math.random() * 3) + (_sealed ? 2 : 0); _metalNote = "\n⚔ メタルキラーの剣で確実にダメージ！"; }
            } else if (crit) {
              finalDmg = Math.max(enemy.hp, 16); _metalNote = "\n⚡ こんしんの一撃が硬い装甲を砕いた！！";
            } else if (Math.random() < (_sealed ? 0.20 : 0.55)) {
              finalDmg = 0; _metalNote = "\n……しかし 硬い銀の装甲にはじかれた！（0ダメージ）";
            } else {
              finalDmg = _sealed ? 3 : 1; _metalNote = _sealed ? "\n🔔 封じのすずの効果でダメージが通った！" : "\n（装甲が硬く わずかしか効かない！）";
            }
          }
          if (window.SL && window.SL.getMissingStudyItemForBoss && enemy && enemy.id) {
            var _missReq = window.SL.getMissingStudyItemForBoss(enemy.id);
            if (_missReq) { finalDmg = 0; _metalNote = "\n🛡 絶対結界に阻まれた！『" + _missReq.item + "』（家庭学習" + _missReq.cost + "pt限定）がないと倒せない！"; }
          }
          /*V14_BAL_N*/ if(window.SL&&window.SL.V14Balance){var _vr=window.SL.V14Balance.adjustPlayerDmg(finalDmg,u,enemy);finalDmg=_vr.dmg;window.__slV14LogNote=_vr.note||'';}
          var _wDefP = (window.SL.State && window.SL.State.ITEM_DEFS && u.weapon) ? window.SL.State.ITEM_DEFS[u.weapon] : null;
          var _wPoisonNote = "";
          if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.getBurnAtkMult) {
            var _bMultN = window.SL.V19StatusTactics.getBurnAtkMult(u);
            if (_bMultN < 1) finalDmg = Math.max(1, Math.round(finalDmg * _bMultN));
          }
          if (_wDefP && _wDefP.elem === "poison" && window.SL.V19PoisonChain && window.SL.V19PoisonChain.calcPoisonElemMult) {
            var _wpm = window.SL.V19PoisonChain.calcPoisonElemMult(enemy, true);
            if (_wpm.mult !== 1) finalDmg = Math.max(1, Math.round(finalDmg * _wpm.mult));
            if (_wpm.note) _wPoisonNote += "\n" + _wpm.note;
          }
          if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.calcTacticMult) {
            var _wtm = window.SL.V19StatusTactics.calcTacticMult(_wDefP, enemy, { isNormalAtk: true, isEnemyTarget: true });
            if (_wtm.mult !== 1) finalDmg = Math.max(1, Math.round(finalDmg * _wtm.mult));
            if (_wtm.notes && _wtm.notes.length) _wPoisonNote += "\n" + _wtm.notes.slice(0, 2).join(" ");
          }
          var _atkEnemy = enemy, _atkIdx = targetIdx, _atkActorIdx = actingIdx;
          var _commitNormalAtk = function () {
            _atkEnemy.hp = Math.max(0, _atkEnemy.hp - finalDmg);
            if (_atkEnemy.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.onUnitDamaged) {
              var _wkN = window.SL.V19StatusTactics.onUnitDamaged(_atkEnemy, true);
              if (_wkN.woke && _wkN.msg) _wPoisonNote += "\n" + _wkN.msg;
            }
            if (_wDefP && _wDefP.poisonChance && _atkEnemy.hp > 0 && window.SL.V19PoisonChain && window.SL.V19PoisonChain.tryInflictPoison) {
              var _wpr = window.SL.V19PoisonChain.tryInflictPoison(_atkEnemy, { isEnemy: true, chance: _wDefP.poisonChance });
              if (_wpr.applied) _wPoisonNote += "\n" + _wpr.msg;
            }
            if (_wDefP && _wDefP.statusKind && _wDefP.statusChance && _atkEnemy.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) {
              var _wsr = window.SL.V19StatusTactics.tryInflictStatus(_atkEnemy, _wDefP.statusKind, { isEnemy: true, chance: _wDefP.statusChance });
              if (_wsr.applied && _wsr.msg) _wPoisonNote += "\n" + _wsr.msg;
            }
            if(window.SL&&window.SL.V14Balance)window.SL.V14Balance.guardEnemyHp(_atkEnemy);
            /*V14_BAL_FIN*/ if (finishBoost && _atkEnemy.hp <= 0) { _atkEnemy.gold = Math.floor((_atkEnemy.gold || 10) * 1.3); _atkEnemy.exp = Math.floor((_atkEnemy.exp || 10) * 1.25); }
            var gainedIp = (u.ip < u.maxIp) ? 1 : 0; u.ip = Math.min(u.maxIp, u.ip + (finishBoost ? 2 : 1));
            if (window.SL.V18BattlePro && window.SL.V18BattlePro.suppressLegacy) window.SL.V18BattlePro.suppressLegacy(900);
            if (window.SL.Audio.playAttackSE) { window.SL.Audio.playAttackSE({ kind: "normal", unit: u, enemy: _atkEnemy, crit: crit, finish: finishBoost, dmg: finalDmg }); } else { window.SL.Audio.playSE((crit || finishBoost) ? "crit" : "hit"); }
            if (window.SL.V18BattlePro && window.SL.V18BattlePro.triggerEnemyHit) window.SL.V18BattlePro.triggerEnemyHit(_atkIdx, finalDmg, !!(crit || finishBoost), false); else flashEnemy(false);
            renderEnemy(); renderParty();
            setLog(u.name + " の こうげき！" + (finishBoost ? "\n⚔️ とどめの一撃クイズ炸裂！！" : (crit ? "\nこんしんの いちげき！！" : "")) + "\n" + _atkEnemy.name + " に " + finalDmg + " のダメージ！" + (_metalNote || "") + (_wPoisonNote || "") + (gainedIp ? "（ひP+1）" : ""));
            wait(620, checkAfterPlayerAction);
          };
          if (window.SL.V18BattlePro && typeof window.SL.V18BattlePro.playAllyMelee === "function") {
            setLog(u.name + " の こうげき！");
            var _meleeMs = window.SL.V18BattlePro.playAllyMelee({ actorIdx: _atkActorIdx, unit: u, targetIdx: _atkIdx, enemy: _atkEnemy, dmg: finalDmg, crit: !!(crit || finishBoost), speed: window.SL.State.get().battleSpeed || 1 });
            wait(_meleeMs || 320, _commitNormalAtk);
          } else { _commitNormalAtk(); }
        };
        if (window.SL.V12 && window.SL.V12.maybeFinishingBlowQuiz) {
          window.SL.V12.maybeFinishingBlowQuiz(enemy, dmg, applyNormalAtk);
        } else {
          applyNormalAtk(false);
        }
      } else if (act === "spark") {
        openHiramekiSubjectSelect(u);
      } else if (act === "magic") {
        openSkillMenu(u);
      } else if (act === "item") {
        openItemMenu(u);
      } else if (act === "defend") {
        hideCommands();
        u._defending = true;
        var defGain = Math.min(2, u.maxIp - u.ip);
        u.ip = Math.min(u.maxIp, u.ip + 2);
        renderParty();
        setLog(u.name + " は みをまもり 集中した！");
        wait(650, checkAfterPlayerAction);
      } else if (act === "giveup" || (act === "run" && enemy && (enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss))) {
        if (turnLocked) return;
        var _stGuPre = window.SL.State && window.SL.State.get ? window.SL.State.get() : null;
        var _guPenalty = calcBossGiveUpPenalty(_stGuPre ? _stGuPre.gold : 0);
        var _executeGiveUp = function () {
          if (!active || turnLocked) return;
          turnLocked = true;
          hideCommands();
          try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("escape"); } catch (_) { void _; }
          var _guEnemy = enemy;
          var _guMapId = (window.SL.State && window.SL.State.get && window.SL.State.get().mapId) || "";
          var _stGu = window.SL.State && window.SL.State.get ? window.SL.State.get() : null;
          var _appliedLoss = 0;
          if (_stGu) {
            var _pNow = calcBossGiveUpPenalty(_stGu.gold);
            _appliedLoss = _pNow.loss;
            _stGu.gold = _pNow.after;
            if (window.SL.State && typeof window.SL.State.markDirty === "function") {
              try { window.SL.State.markDirty(); } catch (_) { void _; }
            }
            if (window.SL.UI && typeof window.SL.UI.updateHUD === "function") {
              try { window.SL.UI.updateHUD(); } catch (_) { void _; }
            }
            if (Array.isArray(_stGu.party)) {
              var _anyAlive = _stGu.party.some(function(_m){ return _m && (_m.hp || 0) > 0; });
              if (!_anyAlive && _stGu.party[0]) _stGu.party[0].hp = 1;
            }
          }
          setLog("パーティは 戦いを あきらめた…" + (_appliedLoss > 0 ? "（所持Gを " + _appliedLoss + "G 失った）" : "") + "\n無理せず態勢を立て直して、戦う直前の場所へ もどった！");
          setTimeout(function () {
            try { endBattle("giveup"); } catch (_) {
              try { var _bo = document.getElementById("battle-overlay"); if (_bo) _bo.classList.add("hidden"); } catch (__) { void __; }
              active = false;
              turnLocked = false;
            }
            setTimeout(function () {
              try {
                if (window.SL && window.SL.V14BossHint && typeof window.SL.V14BossHint.showGiveUpHint === "function") {
                  window.SL.V14BossHint.showGiveUpHint(_guEnemy, _guMapId);
                }
              } catch (_) { void _; }
            }, 120);
          }, 750);
        };
        if (_mpRemoteData && _mpRemoteData.confirmedGiveUp) {
          _executeGiveUp();
        } else {
          openBossGiveUpConfirm(enemy, _guPenalty, _executeGiveUp, function () {
            if (active && !turnLocked) showCommands();
          });
        }
      } else if (act === "run") {
        if (enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss) return;
        hideCommands();
        escapeAttempts++;
        var escInfo = (window.SL.V14Balance && window.SL.V14Balance.calcEscapeResult)
          ? window.SL.V14Balance.calcEscapeResult(enemy, escapeAttempts, window.SL.State.get().party)
          : { canRun: true, chance: escapeAttempts >= 4 ? 1.0 : (escapeAttempts === 3 ? 0.75 : 0.50), guaranteed: escapeAttempts >= 4 };
        if (escInfo.canRun && (escInfo.guaranteed || Math.random() < escInfo.chance)) {
          window.SL.Audio.playSE("run");
          var _lostChainEsc = (window.SL.V14Balance && typeof window.SL.V14Balance.resetChain === "function") ? window.SL.V14Balance.resetChain(window.SL.State.get()) : 0;
          setLog("パーティは うまく にげきった！" + (_lostChainEsc >= 2 ? "\n（🔥星火チェイン " + _lostChainEsc + "連勝が 途切れた）" : ""));
          wait(700, function() { endBattle("escaped"); });
        } else {
          window.SL.Audio.playSE("escape_fail");
          setLog("パーティは にげだした！\nしかし まわりこまれてしまった！（" + escapeAttempts + "回目）");
          wait(750, enemyTurn);
        }
      }
    }

    // Step 1: 教科選択（選択学年の全単元数＆済カウンターを表示）
    function openHiramekiSubjectSelect(u) { try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (_) { void _; } /*V14_QBGM_SUBJ*/ try{window.SL&&window.SL.V14QuizBGM&&window.SL.V14QuizBGM.notifyQuizEnd(false);}catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      cmdBox.style.display = "none";
      var st = window.SL.State.get();
      var grades = st.quizGrades;
      var enemyAttr = enemy.attrSubject || enemy.subject;

      var html =
        '<div class="bquiz-prompt">★ひらめき【1/3 教科選択】 対象：' + esc(formatGradesSummary(grades)) + '（何回でも使えます）\n' +
        '敵の属性：【' + esc(enemyAttr) + '】→ 一致する教科で攻撃力２倍！</div>' +
        '<div class="hirameki-subj-grid">';

      for (var i = 0; i < SUBJECTS.length; i++) {
        var sName = SUBJECTS[i];
        var sUnits = getUnitsForSelection(grades, sName);
        var tot = sUnits.length;
        var solved = 0;
        for (var k = 0; k < sUnits.length; k++) {
          if (st.solvedUnitIds && st.solvedUnitIds[sUnits[k].id]) solved++;
        }
        var isWeak = (sName === enemyAttr && tot > 0);
        html += '<button type="button" class="hsubj-btn' + (isWeak ? ' weak-match' : '') + '" data-hsubj="' + esc(sName) + '"' + (tot === 0 ? ' disabled' : '') + '>' +
          (isWeak ? '⚡' : '') + esc(sName) +
          '<br><span style="font-size:8.5px;opacity:0.92;">' +
            (tot === 0 ? '該当なし' : ('済' + solved + '/' + tot + '単元' + (isWeak ? ' 2倍' : ''))) +
          '</span></button>';
      }
      html += '</div><button type="button" class="bcmd-btn" id="hsubj-cancel" style="width:100%;">← もどる</button>';
      v11SetSafeHtml(subPanel, html);
      subPanel.classList.add("open", "hirameki-mode");

      document.getElementById("hsubj-cancel").addEventListener("click", function() {
        window.SL.Audio.playSE("cancel");
        showCommands();
      });

      var sBtns = subPanel.querySelectorAll("[data-hsubj]");
      for (var j = 0; j < sBtns.length; j++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            if (btn.disabled) return;
            window.SL.Audio.playSE("confirm");
            openHiramekiTierSelect(u, btn.getAttribute("data-hsubj"));
          });
        })(sBtns[j]);
      }
    }

    // Step 2: レベル解放済みの ひらめき段階（①〜④）選択
    function openHiramekiTierSelect(u, chosenSubject) { try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (_) { void _; } /*V14_QBGM_TIER*/ try{window.SL&&window.SL.V14QuizBGM&&window.SL.V14QuizBGM.notifyQuizEnd(false);}catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      var lv = u.lv || 1;
      var enemyAttr = enemy.attrSubject || enemy.subject;
      var isWeak = (chosenSubject === enemyAttr);
      var unlocked = [];
      var nextLockedLv = null;
      for (var i = 0; i < HIRAMEKI_TIERS.length; i++) {
        if (lv >= HIRAMEKI_TIERS[i].unlockLv) unlocked.push(HIRAMEKI_TIERS[i]);
        else if (nextLockedLv === null) nextLockedLv = HIRAMEKI_TIERS[i].unlockLv;
      }

      var html =
        '<div class="bquiz-prompt">★ひらめき【2/3 技の選択】 ' + esc(chosenSubject) +
        (isWeak ? ' ⚡属性一致(攻撃力2倍！)' : '') +
        '\n現在Lv.' + lv + '（ポイント消費なし・何回でもOK）</div>';

      for (var k = 0; k < unlocked.length; k++) {
        var t = unlocked[k];
        html += '<button type="button" class="htier-btn tier-' + t.tier + '" data-htier="' + t.tier + '">' +
          '<span>' + esc(t.name) + ' <span style="color:#fde68a;font-size:10px;">（威力×' + t.powerMult.toFixed(2) + '）</span></span>' +
          '<span class="htier-cost">消費なし</span>' +
        '</button>';
      }
      if (nextLockedLv !== null) {
        html += '<div style="font-size:10px;color:#94a3b8;margin:3px 0 6px;">※ 経験値を貯めて Lv.' + nextLockedLv + ' に上がると、さらに強力な「ひらめき」が解放されます。</div>';
      }
      html += '<button type="button" class="bcmd-btn" id="htier-back" style="width:100%;">← 教科を選び直す</button>';
      v11SetSafeHtml(subPanel, html);
      subPanel.classList.add("open", "hirameki-mode");

      document.getElementById("htier-back").addEventListener("click", function() {
        window.SL.Audio.playSE("cancel");
        openHiramekiSubjectSelect(u);
      });

      var tBtns = subPanel.querySelectorAll("[data-htier]");
      var tierChosen = false;
      for (var m = 0; m < tBtns.length; m++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            if (tierChosen) return;
            var tNum = parseInt(btn.getAttribute("data-htier"), 10);
            var tierObj = HIRAMEKI_TIERS[tNum - 1];
            if (!tierObj) return;
            tierChosen = true;
            window.SL.State.markDirty();
            renderParty();
            window.SL.Audio.playSE("confirm");
            openHiramekiQuiz(u, chosenSubject, tierObj);
          });
        })(tBtns[m]);
      }
    }

    // Step 3: 学年・教科・単元・節を明示した4択クイズ出題
    function openHiramekiQuiz(u, chosenSubject, tierObj, _swapPreset) { try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (_) { void _; } /*V14_QBGM_HIRA*/ try{window.SL&&window.SL.V14QuizBGM&&window.SL.V14QuizBGM.notifyQuizStart('hirameki');}catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      var _mpQuizRecorded = false;
      var _p169StartAt = Date.now();
      var _p169ElapsedMs = 0;
      var quiz = (_swapPreset && _swapPreset.quiz) ? _swapPreset.quiz : pickNextUnitQuiz(chosenSubject, tierObj);
      if (!quiz) { showCommands(); return; }
      var _swapSession = (_swapPreset && _swapPreset.session)
        ? _swapPreset.session
        : ((window.SL.QuizSwap && window.SL.QuizSwap.isAllowed && window.SL.QuizSwap.isAllowed())
            ? window.SL.QuizSwap.createSession(quiz, { subject: chosenSubject, tierObj: tierObj })
            : null);
      var eff = window.SL.State.getEffectiveStats(u);
      var enemyAttr = enemy.attrSubject || enemy.subject;
      var isWeak = (chosenSubject === enemyAttr);
      var m = quiz.meta;

      hideCommands();

      var prevModal = document.getElementById("sl-battle-quiz-modal");
      if (prevModal) prevModal.remove();

      var modal = document.createElement("div");
      modal.id = "sl-battle-quiz-modal";
      modal.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:99999",
        "background:rgba(4,8,20,0.94)",
        "display:flex",
        "align-items:flex-start",
        "justify-content:center",
        "padding:14px",
        "box-sizing:border-box",
        "overflow-y:auto"
      ].join(";");

      if (quiz && Array.isArray(quiz.choices)) { quiz.choices = slEnsureChoicesShuffled(quiz.choices); }
var choicesHtml = "";
      for (var i = 0; i < quiz.choices.length; i++) {
        choicesHtml +=
          '<button type="button" class="choice-btn" data-hq="' + i + '" style="' +
            'display:block;width:100%;min-height:56px;margin:10px 0;padding:14px 18px;' +
            'font-size:clamp(17px,2.1vw,21px);font-weight:700;line-height:1.5;' +
            'text-align:left;border-radius:12px;cursor:pointer;' +
          '">' + (i + 1) + '. ' + esc(quiz.choices[i].text) + '</button>';
      }

      v11SetSafeHtml(modal, '<div style="' +
          'width:min(860px,97vw);margin:auto;max-height:none;' +
          'background:#0f172a;color:#f8fafc;border:2.5px solid #60a5fa;' +
          'border-radius:16px;padding:22px 24px;box-shadow:0 24px 60px rgba(0,0,0,0.75);' +
        '">' +
          '<div class="quiz-meta-box" style="padding:10px 12px;margin-bottom:14px;font-size:clamp(14px,1.7vw,16px);">' +
            '<div class="quiz-meta-row" style="gap:8px;flex-wrap:wrap;">' +
              '<span class="qm-tag qm-grade" style="font-size:14px;padding:4px 9px;">学年：' + esc(m.gradeLabel) + '</span>' +
              '<span class="qm-tag qm-subj" style="font-size:14px;padding:4px 9px;">教科：' + esc(m.subject) + '</span>' +
              '<span class="qm-tag qm-tier" style="font-size:14px;padding:4px 9px;">' + esc(tierObj.shortName) + '</span>' +
              (isWeak ? '<span class="qm-tag qm-weak" style="font-size:14px;padding:4px 9px;">⚡属性一致2倍</span>' : '') +
              ((window.SL.QuizSwap && window.SL.QuizSwap.renderBadgeHtml) ? window.SL.QuizSwap.renderBadgeHtml(quiz, { large: true }) : '') +
            '</div>' +
            '<div style="margin-top:6px;"><span class="qm-unit">【単元】</span>' + esc(m.unitLabel) + '</div>' +
            '<div style="margin-top:2px;"><span class="qm-sec">【節】</span>' + esc(m.sectionLabel) + '</div>' +
          '</div>' +
          '<div class="bquiz-prompt" style="font-size:clamp(19px,2.4vw,24px);line-height:1.7;margin-bottom:16px;color:#fef08a;">' +
            esc(quiz.question) +
          '</div>' +
          '<div id="sl-bq-swap-host" style="display:none;"></div>' +
          '<div id="sl-bq-choices">' + choicesHtml + '</div>' +
          '<div id="sl-bq-feedback" style="display:none;margin-top:16px;padding:16px 18px;background:#172554;border:2px solid #38bdf8;border-radius:12px;"></div>' +
        '</div>');

      document.body.appendChild(modal);
      if (_swapSession && window.SL.QuizSwap && window.SL.QuizSwap.mountBar) {
        window.SL.QuizSwap.mountBar(modal.querySelector("#sl-bq-swap-host"), _swapSession, function(res, sess) {
          openHiramekiQuiz(u, chosenSubject, tierObj, { quiz: res.quiz, session: sess });
        });
      }

      var qBtns = modal.querySelectorAll("[data-hq]");
      try {
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        for (var _bi = 0; _bi < qBtns.length; _bi++) { qBtns[_bi].classList.remove("selected", "sl-hover", "v14-knav-active"); }
      } catch (_) { void _; }
      var quizAnswered = false;
      for (var j = 0; j < qBtns.length; j++) {
        (function(idx) {
          qBtns[idx].addEventListener("click", function() {
            if (quizAnswered) return;
            quizAnswered = true;
            _p169ElapsedMs = Math.max(0, Date.now() - _p169StartAt);
            if (window.SL.QuizSwap && window.SL.QuizSwap.disableIn) window.SL.QuizSwap.disableIn(modal);

            var picked = quiz.choices[idx];
            var rightChoice = quiz.choices[0];
            for (var r = 0; r < quiz.choices.length; r++) {
              if (quiz.choices[r].correct) { rightChoice = quiz.choices[r]; break; }
            }

            for (var b = 0; b < qBtns.length; b++) {
              qBtns[b].disabled = true;
              if (quiz.choices[b].correct) {
                qBtns[b].style.background = "#14532d";
                qBtns[b].style.borderColor = "#4ade80";
                qBtns[b].style.color = "#dcfce7";
              } else if (b === idx) {
                qBtns[b].style.background = "#7f1d1d";
                qBtns[b].style.borderColor = "#f87171";
                qBtns[b].style.color = "#fee2e2";
              } else {
                qBtns[b].style.opacity = "0.5";
              }
            }

            if (picked.correct) {
              window.SL.Audio.playSE("spark");
            } else {
              window.SL.Audio.playSE("wrong");
            }

            var fb = document.getElementById("sl-bq-feedback");
            fb.style.display = "block";
            v11SetSafeHtml(fb, '<div style="font-size:clamp(20px,2.5vw,25px);font-weight:800;margin-bottom:8px;color:' + (picked.correct ? '#86efac' : '#fca5a5') + ';">' +
                (picked.correct ? '⭕ 大正解！！' : '❌ 不正解… 正解は「' + esc(rightChoice.text) + '」') +
              '</div>' +
              '<div style="font-size:clamp(16px,2vw,19px);line-height:1.7;color:#e0f2fe;margin-bottom:10px;">' +
                '📘 <strong>解説：</strong>' + esc(quiz.explain || "考え方の筋道を確認しよう。") +
              '</div>' +
              (function () {
                var _cg = getPublicCriterionGuideForQuiz(quiz.unit, tierObj);
                return '<div class="sl-bq-std-guide" style="font-size:clamp(13px,1.5vw,15px);line-height:1.55;color:#fde68a;background:rgba(30,41,59,0.75);border-left:4px solid #f59e0b;border-radius:6px;padding:7px 10px;margin-bottom:12px;">' +
                  '🎯 <strong>' + esc(_cg.gradeLabel) + '・' + esc(_cg.tierLabel) + 'の学びポイント：</strong>' + esc(_cg.text) +
                '</div>';
              })() +
              '<button type="button" id="sl-bq-next" style="' +
                'display:block;width:100%;min-height:54px;padding:12px 18px;' +
                'font-size:clamp(18px,2.1vw,21px);font-weight:800;' +
                'background:#2563eb;color:#ffffff;border:2px solid #93c5fd;border-radius:12px;cursor:pointer;' +
              '">つぎへ ▶（戦闘に戻る）</button>');

            document.getElementById("sl-bq-next").addEventListener("click", function() {
              modal.remove();
              var st = window.SL.State.get();
              if (!_mpQuizRecorded && window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.recordQuizOutcomeDirect) {
                _mpQuizRecorded = true;
                window.SL.MP.Bridge.recordQuizOutcomeDirect(u, !!picked.correct, null, { subject: chosenSubject, tier: tierObj && tierObj.name });
              }

              if (window.SL && window.SL.V19QuizSrsLoop && typeof window.SL.V19QuizSrsLoop.registerActiveQuiz === "function" && quiz && quiz.unit && quiz.unit.id) {
                window.SL.V19QuizSrsLoop.registerActiveQuiz({ unitId: quiz.unit.id, unitObj: quiz.unit, subject: chosenSubject || quiz.unit.subject, tier: (tierObj && tierObj.tier) || quiz.diff || 2, source: "hirameki_battle", mode: "hirameki", startedAt: Date.now() - Math.min(_p169ElapsedMs, 240000) });
              }
              if (picked.correct) {
                battleUsedHirameki = true;
                st.subjCorrect[chosenSubject] = (st.subjCorrect[chosenSubject] || 0) + 1;
                var compRes = acquireCompetency(quiz, tierObj);
                sparkBonus = Math.min(0.45, sparkBonus + 0.35);

                var lvScale = 1.0 + Math.max(0, (u.lv || 1) - 1) * 0.08;
                var isGen3 = (st.generation || 1) >= 3;
                var genBonus = isGen3 ? 1.15 : 1.0;
                var dObj = window.SL.State.getDifficulty();
                var rawPow = (eff.atk * 0.72 + eff.wis * 0.92) * atkBuff * lvScale * tierObj.powerMult * genBonus * (dObj.sparkBonusMult || 1.0);
                var defCut = enemy.def * (dObj.id === "master" ? 0.14 : 0.24);
                var weakMult = isWeak ? 2.0 : 1.0;
                var dmg = Math.max(4, Math.floor(Math.max(3, rawPow - defCut) * weakMult));

                /*V14_BAL_H*/ if(window.SL&&window.SL.V14Balance){var _vr=window.SL.V14Balance.adjustPlayerDmg(dmg,u,enemy);dmg=_vr.dmg;window.__slV14LogNote=_vr.note||'';}
            if (enemy && enemy.species && enemy.species.isMetal) {
  var _hw = u.weapon || "";
  var _hb = (_hw === "メタルキラーの剣" || _hw === "星銀の穿槍") ? 4 : 0;
  dmg = (enemy._metalSealed ? 4 : 2) + _hb;
}
if (window.SL && window.SL.getMissingStudyItemForBoss && enemy && enemy.id && window.SL.getMissingStudyItemForBoss(enemy.id)) { dmg = 0; }
enemy.hp = Math.max(0, enemy.hp - dmg);
            if(window.SL&&window.SL.V14Balance)window.SL.V14Balance.guardEnemyHp(enemy);
                if (isGen3) {
                  var pList = st.party;
                  for (var h = 0; h < pList.length; h++) {
                    if (pList[h].hp > 0) pList[h].hp = Math.min(pList[h].maxHp, pList[h].hp + 18);
                  }
                }

                if (window.SL.Audio && window.SL.Audio.playAttackSE) { window.SL.Audio.playAttackSE({ kind: "hirameki", tier: tierObj.tier, subject: chosenSubject, weak: isWeak, dmg: dmg, unit: u, enemy: enemy }); }
                flashEnemy();
                renderEnemy();
                renderParty();
                if (window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.onBattleStateTick) { window.SL.MP.Bridge.onBattleStateTick(enemy, st, null, "animating"); }

                var logLines = [
                  "★ 正解！『" + tierObj.name + "』が ひらめいた！",
                  "（" + m.gradeLabel + "／" + m.subject + "／" + shorten(m.sectionLabel, 28) + "）",
                  (isWeak ? "⚡ 敵の弱点属性【" + chosenSubject + "】を突いた！ 攻撃力２倍！！" : ""),
                  enemy.name + " に " + dmg + " のダメージ！" + (isGen3 ? "（三代の光：全員HP+18）" : ""),
                  "📘 資質・能力が身についた！：" + shorten(compRes.text, 56) + (compRes.statBonusMsg ? "\n" + compRes.statBonusMsg : "")
                ].filter(function(l) { return l; });

                setLog(logLines.join("\n"));
                wait(1200, checkAfterPlayerAction);
              } else {
                if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("atk_miss");
                if (quiz && quiz.unit && quiz.unit.id && window.SL.State && window.SL.State.discover) { window.SL.State.discover(quiz.unit.id); }
                setLog(
                  "✕ 不正解… ミス！ " + enemy.name + " に ダメージを与えられなかった！（0ダメージ）\n" +
                  "（正解：「" + rightChoice.text + "」／" + quiz.explain + "）"
                );
                wait(1200, checkAfterPlayerAction);
              }
            });
          });
        })(j);
      }
    
      /* MP_STEP12C_QUIZ_SYNC */
      try {
        var _mpSlQ = window.SL;
        var _mpBrQ = _mpSlQ && _mpSlQ.MP && _mpSlQ.MP.Bridge;
        var _mpBatQ = _mpSlQ && _mpSlQ.MP && _mpSlQ.MP.Battle;
        if (_mpSlQ && typeof _mpSlQ._mpCleanupQuizModal === "function") {
          try { _mpSlQ._mpCleanupQuizModal(); } catch (_eC) { void _eC; }
        }
        if (_mpBrQ && _mpBrQ.isHost && _mpBrQ.isHost() && _mpBrQ.isBattleOnline && _mpBrQ.isBattleOnline()) {
          var _mpSel = "[data-hq]";
          var _mpGetChoiceBtns = function () {
            var nl = _mpSel ? modal.querySelectorAll(_mpSel) : [];
            if (!nl || nl.length < 2) {
              nl = modal.querySelectorAll("button[data-idx],button[data-choice],button[data-i]");
            }
            return Array.prototype.slice.call(nl || []);
          };
          var _mpSwapSel = "#sl-bq-swap-host";
          var _mpFindSwapBtn = function () {
            if (_mpSwapSel) {
              var b0 = modal.querySelector(_mpSwapSel);
              if (b0) return b0;
            }
            return modal.querySelector('#sl-bq-swap,[data-quiz-swap],button[id*="swap"],button[class*="swap"]');
          };
          var _mpRawCh = quiz.choices;
          var _mpChoiceTexts = [];
          var _mpAnsIdx = 0;
          if (Array.isArray(_mpRawCh) && _mpRawCh.length >= 2) {
            for (var _ci = 0; _ci < _mpRawCh.length; _ci++) {
              var _ch = _mpRawCh[_ci];
              if (_ch && typeof _ch === "object") {
                var _ct = _ch.text !== undefined ? _ch.text : (_ch.label !== undefined ? _ch.label : "");
                _mpChoiceTexts.push(String(_ct));
                if (_ch.correct === true) _mpAnsIdx = _ci;
              } else {
                _mpChoiceTexts.push(String(_ch));
              }
            }
            if (!_mpRawCh[0] || typeof _mpRawCh[0] !== "object") {
              if (typeof quiz.ansIdx === "number") _mpAnsIdx = quiz.ansIdx;
              else if (typeof quiz.ans === "number") _mpAnsIdx = quiz.ans;
            }
          }
          var _mpBtns0 = _mpGetChoiceBtns();
          if (_mpChoiceTexts.length < 2 && _mpBtns0.length >= 2) {
            _mpChoiceTexts = _mpBtns0.map(function (b) { return String(b.textContent || "").trim(); });
          }
          if (_mpChoiceTexts.length >= 2) {
            var _mpAnswered = false;
            var _mpLocalClick = false;
            var _mpFromRemote = false;
            var _mpFromRemoteSwap = false;
            var _mpAutoNextTimer = null;
            var _mpQuizId = null;

            var _mpBanner = document.createElement("div");
            _mpBanner.id = "sl-mp-quiz-banner";
            _mpBanner.style.cssText = [
              "position:fixed", "left:50%", "bottom:10px", "transform:translateX(-50%)",
              "z-index:100001", "display:flex", "align-items:center", "justify-content:space-between",
              "gap:8px", "flex-wrap:wrap", "width:min(95vw,640px)", "padding:9px 12px",
              "border-radius:12px", "background:rgba(15,23,42,0.96)",
              "border:2px solid #38bdf8", "color:#f8fafc",
              "font:700 12px/1.35 system-ui,sans-serif", "box-shadow:0 8px 26px rgba(0,0,0,0.65)"
            ].join(";");
            var _mpMsgEl = document.createElement("span");
            var _mpActWrap = document.createElement("span");
            _mpActWrap.style.cssText = "display:inline-flex;gap:6px;flex-wrap:wrap;";
            _mpBanner.appendChild(_mpMsgEl);
            _mpBanner.appendChild(_mpActWrap);
            modal.appendChild(_mpBanner);

            var _mpCycleBtn = document.createElement("button");
            _mpCycleBtn.type = "button";
            _mpCycleBtn.textContent = "🎮 魔物担当交代";
            _mpCycleBtn.style.cssText =
              "padding:6px 10px;border-radius:8px;border:1px solid #fde047;" +
              "background:#a16207;color:#fef9c3;font:700 11px system-ui,sans-serif;cursor:pointer;";
            _mpCycleBtn.addEventListener("click", function (ev) {
              ev.stopPropagation();
              if (_mpSlQ.MP.Party && _mpSlQ.MP.Party.cycleMonsterController) {
                _mpSlQ.MP.Party.cycleMonsterController();
              }
            });

            var _mpTakeBtn = document.createElement("button");
            _mpTakeBtn.type = "button";
            _mpTakeBtn.textContent = "⚡ ホストが代行";
            _mpTakeBtn.style.cssText =
              "padding:6px 10px;border-radius:8px;border:1px solid #f87171;" +
              "background:#991b1b;color:#fee2e2;font:700 11px system-ui,sans-serif;cursor:pointer;";
            _mpTakeBtn.addEventListener("click", function (ev) {
              ev.stopPropagation();
              if (_mpBatQ && _mpBatQ.forceTakeoverTurn) {
                _mpBatQ.forceTakeoverTurn(null, "ホストがクイズ操作を代行しました");
              }
            });

            var _mpSyncBanner = function (doneMsg) {
              if (!_mpBanner || !_mpBanner.parentNode) return;
              v11Clear(_mpActWrap);
              if (doneMsg) {
                _mpBanner.style.borderColor = "#4ade80";
                _mpMsgEl.textContent = doneMsg;
                return;
              }
              var ti = _mpBatQ && _mpBatQ.getTurnInfo ? _mpBatQ.getTurnInfo() : null;
              var canAct = !ti || !!ti.canLocalAct;
              var isMon = !!(ti && ti.isMonsterTurn);
              var cName = (ti && ti.controllerName) ? ti.controllerName : "友達";
              var curBtns = _mpGetChoiceBtns();
              for (var bi = 0; bi < curBtns.length; bi++) {
                curBtns[bi].style.opacity = canAct ? "" : "0.65";
              }
              if (canAct) {
                _mpBanner.style.borderColor = "#fde047";
                _mpMsgEl.textContent = isMon
                  ? "★ あなたの回答ターン（魔物: " + (u && u.name ? u.name : "") + "）"
                  : "★ あなたの回答ターン（全員に問題共有中）";
                if (isMon) _mpActWrap.appendChild(_mpCycleBtn);
              } else {
                _mpBanner.style.borderColor = "#38bdf8";
                _mpMsgEl.textContent = "👀 観戦中：" + cName + " の回答を待っています…";
                if (isMon) _mpActWrap.appendChild(_mpCycleBtn);
                _mpActWrap.appendChild(_mpTakeBtn);
              }
            };

            var _mpUnsubs = [];
            var _mpCleanup = function () {
              if (_mpAutoNextTimer) { clearTimeout(_mpAutoNextTimer); _mpAutoNextTimer = null; }
              for (var ui = 0; ui < _mpUnsubs.length; ui++) {
                try { _mpUnsubs[ui](); } catch (_eU) { void _eU; }
              }
              _mpUnsubs = [];
              if (_mpSlQ && _mpSlQ._mpCleanupQuizModal === _mpCleanup) {
                _mpSlQ._mpCleanupQuizModal = null;
              }
            };
            _mpSlQ._mpCleanupQuizModal = _mpCleanup;

            if (_mpBatQ && _mpBatQ.on) {
              _mpUnsubs.push(_mpBatQ.on("controller_changed", function () { _mpSyncBanner(); }));
              _mpUnsubs.push(_mpBatQ.on("turn_takeover", function () { _mpSyncBanner(); }));
              _mpUnsubs.push(_mpBatQ.on("battle_end", _mpCleanup));
            }

            var _mpHasSess = (typeof _swapSession !== "undefined" && !!_swapSession);
            var _mpSwapFn = null;
            if (_mpFindSwapBtn() || _mpHasSess) {
              _mpSwapFn = function () {
                if (_mpAnswered || !document.body.contains(modal)) return;
                var sb = _mpFindSwapBtn();
                if (sb && !sb.disabled) {
                  _mpFromRemoteSwap = true;
                  try { sb.click(); } finally { _mpFromRemoteSwap = false; }
                  return;
                }
                var nextCnt = ((_swapPreset && _swapPreset.swappedCount) || 0) + 1;
                if (_mpHasSess && typeof _swapSession.swap === "function") {
                  var nq = _swapSession.swap();
                  if (nq) {
                    _mpCleanup();
                    openHiramekiQuiz(u, chosenSubject, tierObj, {
                      quiz: nq, session: _swapSession, swappedCount: nextCnt
                    });
                    return;
                  }
                }
                _mpCleanup();
                openHiramekiQuiz(u, chosenSubject, tierObj, { swappedCount: nextCnt });
              };
            }

            var _mpOpenRes = _mpBrQ.onQuizOpen(u, {
              subject: chosenSubject || (m && m.subject) || "",
              tierLabel: (tierObj && tierObj.name) || "",
              unitLabel: (m && (m.sectionLabel || m.unitLabel || m.unit)) || "",
              grade: (m && m.gradeLabel) || "",
              question: String(quiz.q || quiz.question || quiz.prompt || quiz.text || ""),
              choices: _mpChoiceTexts,
              ansIdx: _mpAnsIdx,
              explanation: String(quiz.explain || quiz.explanation || "")
            }, {
              subject: chosenSubject,
              tier: (tierObj && tierObj.name) || "",
              swappedCount: (_swapPreset && _swapPreset.swappedCount) || 0,
              onSwap: _mpSwapFn,
              onFinish: function (isCorrect, cIdx, resObj) {
                if (_mpLocalClick || _mpAnswered) return;
                if (!document.body.contains(modal)) { _mpCleanup(); return; }
                _mpAnswered = true;
                _mpQuizRecorded = true;
                var curBtns = _mpGetChoiceBtns();
                var targetBtn = curBtns[cIdx] || curBtns[0];
                if (targetBtn) {
                  _mpFromRemote = true;
                  try { targetBtn.click(); } finally { _mpFromRemote = false; }
                }
                var who = (resObj && resObj.answeredByName) ? resObj.answeredByName : "友達";
                _mpSyncBanner((isCorrect ? "⭕ " : "❌ ") + who + " が回答しました（自動で戦闘へ戻ります…）");
                _mpAutoNextTimer = setTimeout(function () {
                  _mpAutoNextTimer = null;
                  if (!document.body.contains(modal)) { _mpCleanup(); return; }
                  var nxtBtn = document.getElementById("sl-bq-next");
                  _mpCleanup();
                  if (nxtBtn) nxtBtn.click();
                }, 1600);
              }
            });

            if (_mpOpenRes && _mpOpenRes.quizId) _mpQuizId = _mpOpenRes.quizId;
            _mpSyncBanner();

            modal.addEventListener("click", function (ev) {
              var t = ev.target;
              if (!t) return;
              if (_mpBanner && (_mpBanner === t || _mpBanner.contains(t))) return;
              var nxt = document.getElementById("sl-bq-next");
              if (nxt && (nxt === t || nxt.contains(t))) { _mpCleanup(); return; }

              var sb = _mpFindSwapBtn();
              if (sb && (sb === t || sb.contains(t))) {
                if (_mpFromRemoteSwap) return;
                if (_mpBatQ && _mpBatQ.isActive && _mpBatQ.isActive() && !_mpBatQ.canLocalAct()) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
                  if (_mpSlQ.MP.UI) _mpSlQ.MP.UI.showToast("操作担当プレイヤーのみ問題を入替できます", "warn");
                }
                return;
              }

              var curBtns = _mpGetChoiceBtns();
              var hitIdx = -1;
              for (var i = 0; i < curBtns.length; i++) {
                if (curBtns[i] === t || curBtns[i].contains(t)) { hitIdx = i; break; }
              }
              if (hitIdx === -1) return;
              if (_mpFromRemote) return;
              if (_mpBatQ && _mpBatQ.isActive && _mpBatQ.isActive() && !_mpBatQ.canLocalAct()) {
                ev.preventDefault();
                ev.stopPropagation();
                if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
                var ti2 = _mpBatQ.getTurnInfo ? _mpBatQ.getTurnInfo() : {};
                if (_mpSlQ.MP.UI) {
                  _mpSlQ.MP.UI.showToast(
                    "現在は " + (ti2.controllerName || "友達") + " の回答ターンです（下の「⚡代行」で操作可）",
                    "warn"
                  );
                }
                return;
              }
              if (!_mpAnswered && _mpQuizId) {
                _mpAnswered = true;
                _mpLocalClick = true;
                try {
                  var aRes = _mpBrQ.onLocalQuizAnswer(hitIdx, _mpQuizId);
                  if (aRes && aRes.ok) _mpQuizRecorded = true;
                } finally {
                  _mpLocalClick = false;
                }
                _mpSyncBanner("回答を全員に共有しました。「つぎへ ▶」で戦闘に戻ります。");
              }
            }, true);
          }
        }
      } catch (_mpQuizErr) {
        if (window.console && console.error) console.error("[MP.QuizSync]", _mpQuizErr);
      }
}

    function openSkillMenu(u) {
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, true); } catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      cmdBox.style.display = "none";
      if (window.SL && window.SL.DQCatalog && window.SL.DQCatalog.syncHeroSpells) window.SL.DQCatalog.syncHeroSpells(u);
      var entries = (window.SL && window.SL.DQCatalog && window.SL.DQCatalog.getUnitSpellEntries)
        ? window.SL.DQCatalog.getUnitSpellEntries(u)
        : (u.skills || []).map(function (n) { return { name: n, def: window.SL.Monsters.SKILLS[n], unlocked: true, learnLv: 1 }; }).filter(function (x) { return !!x.def; });
      var unlCnt = entries.filter(function (x) { return x.unlocked; }).length;
      var html = '<div style="font-size:13px;color:#93c5fd;font-weight:800;margin-bottom:4px;">' + esc(u.name) + '（Lv.' + (u.lv || 1) + '）の じゅもん・とくぎ（解放 ' + unlCnt + '/' + entries.length + ' ｜ MP: ' + u.mp + '/' + u.maxMp + '）</div>';
      html += '<div class="v19-spell-grid">';
      for (var i = 0; i < entries.length; i++) {
        var ent = entries[i], sName = ent.name, sk = ent.def;
        if (!sk) continue;
        var locked = !ent.unlocked;
        var can = !locked && (u.mp >= sk.mp) && !sk.fieldOnly;
        var _scInfo = (sk.type === "magic" || sk.type === "phys") && window.SL.V18MultiBattle && window.SL.V18MultiBattle.getSpellScope
          ? window.SL.V18MultiBattle.getSpellScope(sName, sk)
          : null;
        var _scTag = _scInfo ? ('【' + _scInfo.label + '】') : '';
        var tag = locked ? ('🔒 Lv.' + ent.learnLv + '解放 ') : (sk.cat ? ('[' + sk.cat + '] ') : '');
        var costTxt = sk.fieldOnly ? '【移動専用】' : ('（MP' + sk.mp + '）');
        var cleanDesc = String(sk.desc || "").replace(/[（(]\s*MP\s*\d+\s*[）)]\s*$/i, "");
        html += '<button type="button" class="choice-btn" data-sk="' + esc(sName) + '"' + (can ? '' : ' disabled style="opacity:' + (locked ? '0.38' : '0.52') + ';"') + '>' +
          esc(tag + _scTag + sName) + costTxt + ' — ' + esc(cleanDesc) + '</button>';
      }
      html += '</div>';
      html += '<button type="button" class="bcmd-btn" id="sk-cancel" style="width:100%;margin-top:4px;">← もどる</button>';
      v11SetSafeHtml(subPanel, html);
      subPanel.classList.add("open", "v19-spell-popup");
      document.getElementById("sk-cancel").addEventListener("click", function() { window.SL.Audio.playSE("cancel"); showCommands(); });
      var sBtns = subPanel.querySelectorAll("[data-sk]");
      var skPicked = false;
      for (var j = 0; j < sBtns.length; j++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            if (skPicked) return;
            var sName = btn.getAttribute("data-sk");
            var sk = window.SL.Monsters.SKILLS[sName];
            if (!sk || sk.fieldOnly || u.mp < sk.mp) return;
            skPicked = true;
            hideCommands();
            u.mp -= sk.mp;
            executeSkill(u, sName, sk);
          });
        })(sBtns[j]);
      }
    }

    function executeSkill(u, sName, sk) {
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      var party = window.SL.State.get().party;
      var eff = window.SL.State.getEffectiveStats(u);
      var _skTargetIdx = targetIdx, _skActorIdx = actingIdx;
      var _skRes = (sk.type === "magic" || sk.type === "phys") && window.SL.V18MultiBattle && typeof window.SL.V18MultiBattle.resolveEnemyTargets === "function"
        ? window.SL.V18MultiBattle.resolveEnemyTargets(enemies, _skTargetIdx, sName, sk)
        : null;
      var _skTargetIndices = (_skRes && _skRes.indices && _skRes.indices.length) ? _skRes.indices : [_skTargetIdx];
      var _skIsAoe = _skTargetIndices.length > 1;
      function _commitExecuteSkill() {
      if (!active) return;
      if (window.SL.V18BattlePro && window.SL.V18BattlePro.suppressLegacy) window.SL.V18BattlePro.suppressLegacy(950);
      if (sk.type === "cure_status_one") {
        var csTgt = party.find(function (m) { return m && m.hp > 0 && ((window.SL.V19StatusTactics && window.SL.V19StatusTactics.hasAnyStatus(m, true)) || m._poisoned); }) || u;
        var csHeal = Number(sk.power || 28) + Math.floor(eff.wis * 0.35);
        var csRes = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.cureUnitStatus)
          ? window.SL.V19StatusTactics.cureUnitStatus(csTgt, sk.cureKinds || "all", csHeal)
          : { cured: [], healed: 0 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", target:csTgt, targetIdx:party.indexOf(csTgt), all:false });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n✨ " + csTgt.name + " の状態異常を浄化" + (csRes.cured.length ? ("（" + csRes.cured.join("・") + "回復）") : "") + (csRes.healed > 0 ? ("＆HP " + csRes.healed + " 回復！") : "した！"));
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "cure_status_all") {
        var csaHeal = Number(sk.power || 60) + Math.floor(eff.wis * 0.45);
        var csaRes = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.curePartyStatus)
          ? window.SL.V19StatusTactics.curePartyStatus(window.SL.State.get(), { kinds: sk.cureKinds || "all", healHp: csaHeal, wardTurns: sk.wardTurns || 3 })
          : { curedCount: 0, wardTurns: 3 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n🌟 味方全員の状態異常と毒を浄化しHP回復！さらに " + (csaRes.wardTurns || 3) + "ターン星護のベールを展開！");
        wait(850, checkAfterPlayerAction);
      } else if (sk.type === "status_ward") {
        var swRes = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.castStatusWard)
          ? window.SL.V19StatusTactics.castStatusWard(window.SL.State.get(), { wardTurns: sk.wardTurns || 5 })
          : { wardTurns: 5 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n🛡️ 味方全員に " + (swRes.wardTurns || 5) + "ターン全状態異常を完全回避する星護のベールを張った！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "cure_poison_one") {
        var cpTgt = party.find(function (m) { return m && m.hp > 0 && m._poisoned; }) || u;
        var cpHeal = Number(sk.power || 22) + Math.floor(eff.wis * 0.35);
        var cpRes = (window.SL.V19PoisonChain && window.SL.V19PoisonChain.cureUnitPoison)
          ? window.SL.V19PoisonChain.cureUnitPoison(cpTgt, cpHeal)
          : { cured: !!cpTgt._poisoned, healed: 0 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", target:cpTgt, targetIdx:party.indexOf(cpTgt), all:false });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n" + cpTgt.name + " の毒が浄化され" + (cpRes.healed > 0 ? (" HPも " + cpRes.healed + " 回復した！") : "た！"));
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "cure_poison_all") {
        var caHeal = Number(sk.power || 45) + Math.floor(eff.wis * 0.4);
        var caRes = (window.SL.V19PoisonChain && window.SL.V19PoisonChain.curePartyPoison)
          ? window.SL.V19PoisonChain.curePartyPoison(window.SL.State.get(), { healHp: caHeal, wardTurns: sk.poisonWardTurns || 4 })
          : { curedCount: 0, wardTurns: 4 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n味方全員の毒を浄化しHPを回復！さらに " + (caRes.wardTurns || 4) + "ターン 毒回避バリアを張った！");
        wait(850, checkAfterPlayerAction);
      } else if (sk.type === "poison_ward") {
        var pwRes = (window.SL.V19PoisonChain && window.SL.V19PoisonChain.castPoisonWard)
          ? window.SL.V19PoisonChain.castPoisonWard(window.SL.State.get(), { fieldSteps: sk.fieldSteps || 35, battleTurns: sk.poisonWardTurns || 5 })
          : { battleTurns: 5 };
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true });
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n🛡️ 味方全員に " + (pwRes.battleTurns || 5) + "ターン毒を完全回避する浄化バリアを張った！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "heal_one") {
        var target = u, minRatio = 2;
        for (var i = 0; i < party.length; i++) {
          if (party[i].hp > 0 && (party[i].hp / party[i].maxHp) < minRatio) { minRatio = party[i].hp / party[i].maxHp; target = party[i]; }
        }
        var amt = sk.power + Math.floor(eff.wis * 0.6);
        target.hp = Math.min(target.maxHp, target.hp + amt);
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", target:target, targetIdx:party.indexOf(target), all:false }); } else { window.SL.Audio.playSE("heal"); } renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n" + target.name + " のHPが " + amt + " かいふくした！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "heal_all") {
        var amtA = sk.power + Math.floor(eff.wis * 0.5);
        for (var j = 0; j < party.length; j++) if (party[j].hp > 0) party[j].hp = Math.min(party[j].maxHp, party[j].hp + amtA);
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", all:true }); } else { window.SL.Audio.playSE("heal"); } renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n味方全員のHPが " + amtA + " かいふくした！");
        wait(850, checkAfterPlayerAction);
      } else if (sk.type === "heal_full_all") {
        for (var jf = 0; jf < party.length; jf++) if (party[jf].hp > 0) party[jf].hp = party[jf].maxHp;
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", all:true }); } else { window.SL.Audio.playSE("heal"); } renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n生きている味方全員のHPが 完全回復した！");
        wait(850, checkAfterPlayerAction);
      } else if (sk.type === "heal_revive_all") {
        for (var jr = 0; jr < party.length; jr++) party[jr].hp = party[jr].maxHp;
        if (window.SL.EventFX && window.SL.EventFX.playRevive) window.SL.EventFX.playRevive({ label: "🌟 " + sName + "！ 倒れた仲間が よみがえった！" }); else window.SL.Audio.playSE("revive");
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", all:true }); } renderParty();
        setLog(u.name + " は " + sName + " を ささげた！\n倒れた仲間もよみがえり、全員のHPが完全回復した！");
        wait(900, checkAfterPlayerAction);
      } else if (sk.type === "revive") {
        var deadAlly = null;
        for (var d = 0; d < party.length; d++) if (party[d].hp <= 0) { deadAlly = party[d]; break; }
        if (deadAlly) {
          var rChance = (typeof sk.chance === "number") ? sk.chance : 1.0;
          if (Math.random() < rChance) {
            deadAlly.hp = Math.max(1, Math.floor(deadAlly.maxHp * (sk.power || 0.5)));
            if (window.SL.EventFX && window.SL.EventFX.playRevive) window.SL.EventFX.playRevive({ name: deadAlly.name }); else window.SL.Audio.playSE("revive");
            if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", target:deadAlly, targetIdx:party.indexOf(deadAlly), all:false }); } renderParty();
            setLog(u.name + " は " + sName + " を となえた！\n" + deadAlly.name + " が いきかえった！" + (sk.power >= 1 ? "（HP全快）" : "（HP半分で復帰）"));
          } else {
            window.SL.Audio.playSE("wrong"); renderParty();
            setLog(u.name + " は " + sName + " を となえた！\n……しかし " + deadAlly.name + " は いきかえらなかった！");
          }
        } else {
          setLog(u.name + " は " + sName + " を となえたが、たおれている仲間はいなかった！");
        }
        wait(850, checkAfterPlayerAction);
      } else if (sk.type === "heal_full_one") {
        var tOne = u, minR1 = 2;
        for (var i1 = 0; i1 < party.length; i1++) if (party[i1].hp > 0 && (party[i1].hp / party[i1].maxHp) < minR1) { minR1 = party[i1].hp / party[i1].maxHp; tOne = party[i1]; }
        tOne.hp = tOne.maxHp;
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", target:tOne, targetIdx:party.indexOf(tOne), all:false }); } else { window.SL.Audio.playSE("heal"); } renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n" + tOne.name + " のHPが 完全回復した！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "buff_wis") {
        wisBuff = Math.min(2.0, wisBuff * (sk.power || 1.5));
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true }); else window.SL.Audio.playSE("buff_atk");
        setLog(u.name + " は " + sName + " を となえた！\n味方全員の じゅもん威力が 大きくあがった！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "buff_mdef") {
        mdefMult = Math.max(0.45, mdefMult * (sk.power || 0.72));
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true }); else window.SL.Audio.playSE("buff_def");
        setLog(u.name + " は " + sName + " を となえた！\n味方全員に 魔力の防壁が はられた！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "buff_spd") {
        spdCritBonus = Math.min(0.12, spdCritBonus + 0.04);
        defBuff = Math.min(2.0, defBuff * 1.12);
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"party", all:true }); else window.SL.Audio.playSE("buff_def");
        setLog(u.name + " は " + sName + " を となえた！\n味方全員の動きが 素早くなり 会心＆回避力が あがった！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "regen_mp") {
        var mpAdd = Math.max(12, Math.floor((sk.power || 24) + eff.wis * 0.25));
        u.mp = Math.min(u.maxMp, u.mp + mpAdd);
        u.ip = Math.min(u.maxIp, (u.ip || 0) + 4);
        window.SL.Audio.playSE("heal"); renderParty();
        setLog(u.name + " は " + sName + " を となえた！\nMPが " + mpAdd + "・ひPが 4 かいふくした！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "debuff_def") {
        enemyDefMult = Math.max(0.35, enemyDefMult * (sk.power || 0.72));
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"enemy" }); else window.SL.Audio.playSE("magic");
        setLog(u.name + " は " + sName + " を となえた！\n" + enemy.name + " の しゅび力が 下がった！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "debuff_atk") {
        enemyAtkMult = Math.max(0.50, enemyAtkMult * (sk.power || 0.75));
        if (window.SL.FX && window.SL.FX.playSpellFX) window.SL.FX.playSpellFX(sName, { side:"enemy" }); else window.SL.Audio.playSE("magic");
        setLog(u.name + " は " + sName + " を となえた！\n" + enemy.name + " の こうげき力が 下がった！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "status_sleep" || sk.type === "status_blind" || sk.type === "status_seal") {
        var sCh = (typeof sk.chance === "number" ? sk.chance : 0.6) * (enemy.isBoss ? 0.55 : 1.0);
        if (Math.random() < sCh) {
          if (sk.type === "status_sleep") {
            enemySleepTurns = Math.max(enemySleepTurns, 2);
            if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) window.SL.V19StatusTactics.tryInflictStatus(enemy, "sleep", { isEnemy: true, force: true, turns: 2 });
          }
          else if (sk.type === "status_blind") enemyBlindTurns = Math.max(enemyBlindTurns, 3);
          else enemySealTurns = Math.max(enemySealTurns, 3);
          window.SL.Audio.playSE("spark");
          var sTxt = sk.type === "status_sleep" ? "ぐっすり 眠ってしまった！" : (sk.type === "status_blind" ? "幻影に包まれ 視界がくらんだ！" : "特技・呪文が 封じられた！");
          setLog(u.name + " は " + sName + " を となえた！\n" + enemy.name + " は " + sTxt);
        } else {
          window.SL.Audio.playSE("wrong");
          setLog(u.name + " は " + sName + " を となえた！\n……しかし " + enemy.name + " には 効かなかった！");
        }
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "magic") {
        var resM = _skRes || { scope: "single", label: "単体", targets: [enemy], indices: [_skTargetIdx], matchedAttrs: [] };
        var targetsM = (resM.targets || []).filter(function (x) { return x && x.hp > 0; });
        if (!targetsM.length && enemy && enemy.hp > 0) targetsM = [enemy];
        var isMultiM = targetsM.length > 1;
        var scopeScaleM = resM.scope === "all" ? 0.84 : (resM.scope === "multi_attr" ? 0.87 : (resM.scope === "same_attr" ? 0.90 : (resM.scope === "same_species" ? 0.92 : 1.0)));
        if (!isMultiM) scopeScaleM = 1.0;
        var mHits = [], mPoisonNotes = [];
        for (var mi = 0; mi < targetsM.length; mi++) {
          var teM = targetsM[mi];
          var dmgM = Math.max(5, Math.floor(((sk.power + eff.wis * 0.95) * wisBuff - (teM.def * enemyDefMult) * 0.2) * scopeScaleM));
          if (sk.elem === "poison" && window.SL.V19PoisonChain && window.SL.V19PoisonChain.calcPoisonElemMult) {
            var _pmM = window.SL.V19PoisonChain.calcPoisonElemMult(teM, true);
            if (_pmM.mult !== 1) dmgM = Math.max(1, Math.round(dmgM * _pmM.mult));
            if (_pmM.note && mPoisonNotes.indexOf(_pmM.note) === -1) mPoisonNotes.push(_pmM.note);
          }
          if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.calcTacticMult) {
            var _tmM = window.SL.V19StatusTactics.calcTacticMult(sk, teM, { isEnemyTarget: true });
            if (_tmM.mult !== 1) dmgM = Math.max(1, Math.round(dmgM * _tmM.mult));
            if (_tmM.notes) _tmM.notes.forEach(function (nt) { if (mPoisonNotes.indexOf(nt) === -1) mPoisonNotes.push(nt); });
          }
          /*V14_BAL_SM*/ if(window.SL&&window.SL.V14Balance){var _vr=window.SL.V14Balance.adjustPlayerDmg(dmgM,u,teM);dmgM=_vr.dmg;window.__slV14LogNote=_vr.note||'';}
          if (teM && teM.species && teM.species.isMetal) { dmgM = sk.lv1000Only ? Math.max(12, Math.floor(teM.maxHp * 0.5)) : (teM._metalSealed ? 2 : 0); }
          if (window.SL && window.SL.getMissingStudyItemForBoss && teM && teM.id && window.SL.getMissingStudyItemForBoss(teM.id)) { dmgM = 0; }
          teM.hp = Math.max(0, teM.hp - dmgM);
          if(window.SL&&window.SL.V14Balance)window.SL.V14Balance.guardEnemyHp(teM);
          if (teM.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.onUnitDamaged) {
            var _wkM = window.SL.V19StatusTactics.onUnitDamaged(teM, false);
            if (_wkM.woke && _wkM.msg) mPoisonNotes.push(_wkM.msg);
          }
          if (sk.poisonChance && teM.hp > 0 && window.SL.V19PoisonChain && window.SL.V19PoisonChain.tryInflictPoison) {
            var _pInfM = window.SL.V19PoisonChain.tryInflictPoison(teM, { isEnemy: true, chance: sk.poisonChance, heavy: !!sk.poisonHeavy });
            if (_pInfM.msg) mPoisonNotes.push(_pInfM.msg);
          }
          if (sk.statusKind && sk.statusChance && teM.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) {
            var _sInfM = window.SL.V19StatusTactics.tryInflictStatus(teM, sk.statusKind, { isEnemy: true, chance: sk.statusChance });
            if (_sInfM.applied && _sInfM.msg) mPoisonNotes.push(_sInfM.msg);
          }
          mHits.push(teM.name + "に" + dmgM); teM._lastSkillDmg = dmgM;
        }
        if (sk.lv1000Only) {
          for (var lh = 0; lh < party.length; lh++) {
            if (party[lh] && party[lh].hp > 0) {
              party[lh].hp = Math.min(party[lh].maxHp, party[lh].hp + Math.max(50, Math.round(party[lh].maxHp * 0.30)));
            }
          }
          renderParty();
        }
        var _mScopeHead = resM.scope === "same_species" ? "同じ種類の敵全員にヒット！"
          : (resM.scope === "same_attr" ? ("【" + (resM.matchedAttrs[0] || enemy.attrSubject || "") + "】属性の敵全員にヒット！")
          : (resM.scope === "multi_attr" ? ("複数属性【" + (resM.matchedAttrs.join("・") || enemy.attrSubject || "") + "】の敵全員にヒット！")
          : "敵全員にヒット！"));
        if (window.SL.Audio.playAttackSE) { window.SL.Audio.playAttackSE({ kind: "magic", skill: sName, power: sk.power, dmg: mHits.length, unit: u, enemy: enemy }); } else { window.SL.Audio.playSE("magic"); } if (window.SL.V18BattlePro && window.SL.V18BattlePro.triggerEnemyHit) { var _mList = []; for (var _mi2 = 0; _mi2 < targetsM.length; _mi2++) _mList.push({ idx: enemies.indexOf(targetsM[_mi2]), dmg: targetsM[_mi2]._lastSkillDmg || 0 }); window.SL.V18BattlePro.triggerEnemyHit(_skTargetIdx, isMultiM ? _mList : (_mList[0] ? _mList[0].dmg : 0), (sk.power || 0) >= 120, isMultiM); } else { flashEnemy(isMultiM); } renderEnemy();
        setLog(u.name + " の " + sName + "！" + (isMultiM ? ("\n" + _mScopeHead + "（" + mHits.join(" / ") + " ダメージ！）") : ("\n" + targetsM[0].name + " に " + (targetsM[0]._lastSkillDmg || 0) + " のダメージ！")) + (mPoisonNotes.length ? ("\n" + mPoisonNotes.slice(0, 2).join(" ")) : ""));
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "phys") {
        var resP = _skRes || { scope: "single", label: "単体", targets: [enemy], indices: [_skTargetIdx], matchedAttrs: [] };
        var targetsP = (resP.targets || []).filter(function (x) { return x && x.hp > 0; });
        if (!targetsP.length && enemy && enemy.hp > 0) targetsP = [enemy];
        var isMultiP = targetsP.length > 1;
        var scopeScaleP = isMultiP ? 0.86 : 1.0;
        var pHits = [], pPoisonNotes = [];
        for (var pi = 0; pi < targetsP.length; pi++) {
          var teP = targetsP[pi];
          var dmgP = Math.max(4, Math.floor(((eff.atk * atkBuff * sk.mult) - (teP.def * enemyDefMult) * 0.35) * scopeScaleP));
          if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.getBurnAtkMult) {
            var _bMultP = window.SL.V19StatusTactics.getBurnAtkMult(u);
            if (_bMultP < 1) dmgP = Math.max(1, Math.round(dmgP * _bMultP));
          }
          if (sk.elem === "poison" && window.SL.V19PoisonChain && window.SL.V19PoisonChain.calcPoisonElemMult) {
            var _pmP = window.SL.V19PoisonChain.calcPoisonElemMult(teP, true);
            if (_pmP.mult !== 1) dmgP = Math.max(1, Math.round(dmgP * _pmP.mult));
            if (_pmP.note && pPoisonNotes.indexOf(_pmP.note) === -1) pPoisonNotes.push(_pmP.note);
          }
          if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.calcTacticMult) {
            var _tmP = window.SL.V19StatusTactics.calcTacticMult(sk, teP, { isEnemyTarget: true });
            if (_tmP.mult !== 1) dmgP = Math.max(1, Math.round(dmgP * _tmP.mult));
            if (_tmP.notes) _tmP.notes.forEach(function (nt) { if (pPoisonNotes.indexOf(nt) === -1) pPoisonNotes.push(nt); });
          }
          /*V14_BAL_SP*/ if(window.SL&&window.SL.V14Balance){var _vr=window.SL.V14Balance.adjustPlayerDmg(dmgP,u,teP);dmgP=_vr.dmg;window.__slV14LogNote=_vr.note||'';}
          if (teP && teP.species && teP.species.isMetal) {
            if (sk.metalCrit && Math.random() < sk.metalCrit) { dmgP = Math.max(teP.hp, 24); }
            else if (sk.hits && sk.hits >= 2) { dmgP = (u.weapon === "メタルキラーの剣" || u.weapon === "星銀の穿槍") ? 6 : 2; }
            else { dmgP = (u.weapon === "メタルキラーの剣" || u.weapon === "星銀の穿槍") ? 4 : (teP._metalSealed ? 2 : 1); }
          }
          if (window.SL && window.SL.getMissingStudyItemForBoss && teP && teP.id && window.SL.getMissingStudyItemForBoss(teP.id)) { dmgP = 0; }
          teP.hp = Math.max(0, teP.hp - dmgP);
          if(window.SL&&window.SL.V14Balance)window.SL.V14Balance.guardEnemyHp(teP);
          if (teP.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.onUnitDamaged) {
            var _wkP = window.SL.V19StatusTactics.onUnitDamaged(teP, true);
            if (_wkP.woke && _wkP.msg) pPoisonNotes.push(_wkP.msg);
          }
          if (sk.poisonChance && teP.hp > 0 && window.SL.V19PoisonChain && window.SL.V19PoisonChain.tryInflictPoison) {
            var _pInfP = window.SL.V19PoisonChain.tryInflictPoison(teP, { isEnemy: true, chance: sk.poisonChance, heavy: !!sk.poisonHeavy });
            if (_pInfP.msg) pPoisonNotes.push(_pInfP.msg);
          }
          if (sk.statusKind && sk.statusChance && teP.hp > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) {
            var _sInfP = window.SL.V19StatusTactics.tryInflictStatus(teP, sk.statusKind, { isEnemy: true, chance: sk.statusChance });
            if (_sInfP.applied && _sInfP.msg) pPoisonNotes.push(_sInfP.msg);
          }
          pHits.push(teP.name + "に" + dmgP); teP._lastSkillDmg = dmgP;
        }
        if (window.SL.Audio.playAttackSE) { window.SL.Audio.playAttackSE({ kind: "phys", skill: sName, mult: sk.mult, dmg: pHits.length, unit: u, enemy: enemy }); } else { window.SL.Audio.playSE("crit"); } if (window.SL.V18BattlePro && window.SL.V18BattlePro.triggerEnemyHit) { var _pList = []; for (var _pi2 = 0; _pi2 < targetsP.length; _pi2++) _pList.push({ idx: enemies.indexOf(targetsP[_pi2]), dmg: targetsP[_pi2]._lastSkillDmg || 0 }); window.SL.V18BattlePro.triggerEnemyHit(_skTargetIdx, isMultiP ? _pList : (_pList[0] ? _pList[0].dmg : 0), (sk.mult || 1) >= 2.1, isMultiP); } else { flashEnemy(isMultiP); } renderEnemy();
        setLog(u.name + " の とくぎ「" + sName + "」！" + (isMultiP ? ("\n" + resP.label + "にヒット！（" + pHits.join(" / ") + " ダメージ！）") : ("\n" + targetsP[0].name + " に " + (targetsP[0]._lastSkillDmg || 0) + " のダメージ！")) + (pPoisonNotes.length ? ("\n" + pPoisonNotes.slice(0, 2).join(" ")) : ""));
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "buff_atk") {
        atkBuff = Math.min(1.8, atkBuff * sk.power);
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", all:true }); } else { window.SL.Audio.playSE("buff_atk"); }
        setLog(u.name + " は " + sName + " を となえた！\n味方全員の こうげき力が あがった！");
        wait(800, checkAfterPlayerAction);
      } else if (sk.type === "buff_def") {
        defBuff = Math.min(1.8, defBuff * sk.power);
        if (window.SL.FX && window.SL.FX.playSpellFX) { window.SL.FX.playSpellFX(sName, { side:"party", all:true }); } else { window.SL.Audio.playSE("buff_def"); }
        setLog(u.name + " は " + sName + " を となえた！\n味方全員の しゅび力が あがった！");
        wait(800, checkAfterPlayerAction);
      } else {
        setLog(u.name + " は " + sName + " を となえた！");
        wait(650, checkAfterPlayerAction);
      }
      }
      if (window.SL.V18BattlePro && typeof window.SL.V18BattlePro.playSkillSequence === "function") {
        setLog(u.name + " は 「" + sName + "」 を " + (sk.type === "phys" ? "くりだした！" : "となえた！"));
        var _skMs = window.SL.V18BattlePro.playSkillSequence({ side: "ally", actorIdx: _skActorIdx, unit: u, skillName: sName, skillDef: sk, targetEnemyIdx: _skTargetIdx, targetEnemyIndices: _skTargetIndices, allEnemies: _skIsAoe, enemy: enemy, party: party, speed: window.SL.State.get().battleSpeed || 1 });
        wait(_skMs || 720, _commitExecuteSkill);
      } else { _commitExecuteSkill(); }
    }

    function openItemMenu(u) {
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, true); } catch (_) { void _; }
      if (!active || !enemy || enemy.hp <= 0) { hideCommands(); return; }
      cmdBox.style.display = "none";
      var st = window.SL.State.get();
      var defs = window.SL.State.ITEM_DEFS;
      var usable = [];
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        if (defs[it.name] && defs[it.name].usableBattle && it.qty > 0) usable.push(it);
      }
      var html = '<div style="font-size:11px;color:#93c5fd;margin-bottom:5px;">つかう どうぐを えらぼう</div>';
      if (usable.length === 0) {
        html += '<div style="font-size:11.5px;color:#94a3b8;padding:6px;">戦闘中につかえる どうぐがない！</div>';
      } else {
        for (var j = 0; j < usable.length; j++) {
          html += '<button type="button" class="choice-btn" data-bi="' + esc(usable[j].name) + '">' +
            esc(usable[j].name) + '（残り' + usable[j].qty + '）— ' + esc(defs[usable[j].name].desc) + '</button>';
        }
      }
      html += '<button type="button" class="bcmd-btn" id="bi-cancel" style="width:100%;margin-top:4px;">← もどる</button>';
      v11SetSafeHtml(subPanel, html);
      subPanel.classList.add("open");
      document.getElementById("bi-cancel").addEventListener("click", function() { window.SL.Audio.playSE("cancel"); showCommands(); });
      var bBtns = subPanel.querySelectorAll("[data-bi]");
      var itemUsed = false;
      for (var k = 0; k < bBtns.length; k++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            if (itemUsed) return;
            var name = btn.getAttribute("data-bi");
            var def = defs[name];
            if (!def || !window.SL.State.consumeItem(name)) return;
            itemUsed = true;
            hideCommands();
            var party = st.party;
            if (def.type === "heal_hp") {
              var tgt = u, minR = 2;
              for (var p = 0; p < party.length; p++) {
                if (party[p].hp > 0 && party[p].hp / party[p].maxHp < minR) { minR = party[p].hp / party[p].maxHp; tgt = party[p]; }
              }
              tgt.hp = Math.min(tgt.maxHp, tgt.hp + def.power);
              window.SL.Audio.playSE("heal"); renderParty();
              setLog(u.name + " は " + name + " を つかった！\n" + tgt.name + " のHPが " + def.power + " かいふくした！");
            } else if (def.type === "heal_mp") {
              u.mp = Math.min(u.maxMp, u.mp + def.power);
              u.ip = Math.min(u.maxIp, u.ip + 8);
              window.SL.Audio.playSE("heal"); renderParty();
              setLog(u.name + " は " + name + " を つかった！\n" + u.name + " のMPが " + def.power + "・ひらめきPが 8 かいふくした！");
            } else if (def.type === "elixir_all") {
              for (var ep = 0; ep < party.length; ep++) {
                if (party[ep].hp > 0) {
                  party[ep].hp = Math.min(party[ep].maxHp, party[ep].hp + def.power);
                  party[ep].mp = Math.min(party[ep].maxMp, party[ep].mp + 40);
                  party[ep].ip = Math.min(party[ep].maxIp, party[ep].ip + 12);
                }
              }
              window.SL.Audio.playSE("heal"); renderParty();
              setLog(u.name + " は " + name + " を つかった！\n味方全員のHP・MP・ひらめきPが大きく回復した！");
            } else if (def.type === "metal_seal") {
              if (enemy && enemy.species && enemy.species.isMetal) {
                enemy._metalSealed = true;
                window.SL.Audio.playSE("spark");
                setLog(u.name + " は " + name + " を 鳴らした！\n" + enemy.name + " の動きを封じた！ もう逃げられない＆ダメージが通りやすくなった！");
              } else {
                window.SL.Audio.playSE("heal");
                setLog(u.name + " は " + name + " を 鳴らした！\n（メタル系の魔物に使うと逃走を完全に封じられる！）");
              }
            } else if (def.type === "metal_damage") {
              var _mdmg = (enemy && enemy.species && enemy.species.isMetal) ? (6 + Math.floor(Math.random() * 5)) : (def.power || 25);
              if (window.SL && window.SL.getMissingStudyItemForBoss && enemy && enemy.id && window.SL.getMissingStudyItemForBoss(enemy.id)) _mdmg = 0;
              enemy.hp = Math.max(0, enemy.hp - _mdmg);
              window.SL.Audio.playSE("spark"); flashEnemy(); renderEnemy();
              setLog(u.name + " は " + name + " を 投げつけた！\n銀の星砂が装甲を貫き、" + enemy.name + " に " + _mdmg + " の確定ダメージ！");
            } else if (def.type === "heal_all_hp") {
              for (var ah = 0; ah < party.length; ah++) if (party[ah].hp > 0) party[ah].hp = Math.min(party[ah].maxHp, party[ah].hp + (def.power || 85));
              window.SL.Audio.playSE("heal"); renderParty();
              setLog(u.name + " は " + name + " を つかった！\n生きている味方全員のHPが " + (def.power >= 9000 ? "完全回復" : (def.power + " 回復")) + " した！（ひP+1）");
            } else if (def.type === "cure_poison") {
              var cpU = party.find(function (m) { return m && m.hp > 0 && m._poisoned; }) || u;
              if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.cureUnitPoison) window.SL.V19PoisonChain.cureUnitPoison(cpU, Number(def.power || 10));
              else { cpU._poisoned = false; cpU._poisonHeavy = false; cpU.hp = Math.min(cpU.maxHp, cpU.hp + Number(def.power || 10)); window.SL.Audio.playSE("heal"); }
              renderParty();
              setLog(u.name + " は " + name + " を つかった！\n🧪 " + cpU.name + " の毒がすっきり消えた！（HP+" + Number(def.power || 10) + "）");
            } else if (def.type === "cure_poison_all") {
              if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.curePartyPoison) window.SL.V19PoisonChain.curePartyPoison(st, { healHp: Number(def.power || 45), wardTurns: Number(def.wardTurns || 2) });
              else { for (var pa = 0; pa < party.length; pa++) if (party[pa] && party[pa].hp > 0) { party[pa]._poisoned = false; party[pa].hp = Math.min(party[pa].maxHp, party[pa].hp + Number(def.power || 45)); } window.SL.Audio.playSE("heal"); }
              renderParty();
              setLog(u.name + " は " + name + " を つかった！\n💧 味方全員の毒が浄化されHP回復＆2ターン毒回避バリア展開！");
            } else if (def.type === "cure_status") {
              var _ck = def.cureKinds || "all";
              var csU = party.find(function (m) {
                if (!m || m.hp <= 0) return false;
                if (!window.SL.V19StatusTactics) return false;
                if (Array.isArray(_ck)) return _ck.some(function (k) { return window.SL.V19StatusTactics.hasStatus(m, k); });
                return window.SL.V19StatusTactics.hasAnyStatus(m, true);
              }) || u;
              var _csr = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.cureUnitStatus)
                ? window.SL.V19StatusTactics.cureUnitStatus(csU, _ck, Number(def.power || 15))
                : { cured: [], healed: 0 };
              renderParty();
              setLog(u.name + " は " + name + " を つかった！\n✨ " + csU.name + " の状態異常がすっきり治った！（HP+" + Number(def.power || 15) + "）");
            } else if (def.type === "cure_status_all") {
              if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.curePartyStatus) window.SL.V19StatusTactics.curePartyStatus(st, { kinds: "all", healHp: Number(def.power || 60), wardTurns: Number(def.wardTurns || 3) });
              else window.SL.Audio.playSE("heal");
              renderParty();
              setLog(u.name + " は " + name + " を つかった！\n🌟 味方全員の全状態異常＆毒が浄化されHP回復＋" + Number(def.wardTurns || 3) + "T星護ベール展開！");
            } else if (def.type === "revive") {
              var deadA = null;
              for (var d = 0; d < party.length; d++) if (party[d].hp <= 0) { deadA = party[d]; break; }
              if (deadA) {
                deadA.hp = deadA.maxHp; if (window.SL.EventFX && window.SL.EventFX.playRevive) window.SL.EventFX.playRevive({ name: deadA.name }); else window.SL.Audio.playSE("revive"); renderParty();
                setLog(u.name + " は " + name + " を つかった！\n" + deadA.name + " が 全快で いきかえった！（ひP+1）");
              } else {
                window.SL.State.addItem(name, 1);
                setLog("たおれている 仲間はいなかった！（消費しなかった）");
              }
            } else if (def.type === "revive_all") {
              var rCnt = 0;
              for (var da = 0; da < party.length; da++) if (party[da].hp <= 0) { party[da].hp = Math.max(1, Math.floor(party[da].maxHp * 0.6)); rCnt++; }
              if (rCnt > 0) {
                if (window.SL.EventFX && window.SL.EventFX.playRevive) window.SL.EventFX.playRevive({ label: "🌟 倒れていた仲間全員が いきかえった！" }); else window.SL.Audio.playSE("revive"); renderParty();
                setLog(u.name + " は " + name + " を 掲げた！\n倒れていた仲間 " + rCnt + "人全員が いきかえった！");
              } else {
                window.SL.State.addItem(name, 1);
                setLog("たおれている 仲間はいなかった！（消費しなかった）");
              }
            } else if (def.type === "exp_candy" || def.type === "level_up_candy") {
              var _mLvC = (window.SL.V14Exp && window.SL.V14Exp.MAX_LV) || 1000;
              if (Number(u.lv || 1) >= _mLvC) {
                window.SL.State.addItem(name, 1);
                setLog(u.name + " は すでに Lv." + _mLvC + " MAXだ！（消費しなかった）");
              } else {
                var _cGain = def.type === "level_up_candy" ? Math.max(1, Math.ceil(Number(u.nextExp || 20) - Number(u.exp || 0))) : Math.max(1, Number(def.power || 150));
                var _cMsgs = (window.SL.State && window.SL.State.grantExpToUnit) ? window.SL.State.grantExpToUnit(u, _cGain) : [];
                window.SL.Audio.playSE(_cMsgs.length ? "fanfare" : "heal");
                renderParty();
                setLog(u.name + " は " + name + " を 食べた！\n" + (_cMsgs.length ? _cMsgs.slice(0, 2).join("\n") : ("経験値が +" + _cGain + " ふえた！")));
              }
            } else if (def.type === "item_buff_atk") {
              atkBuff = Math.min(2.0, atkBuff * (def.power || 1.45));
              window.SL.Audio.playSE("buff_atk");
              setLog(u.name + " は " + name + " を 鳴らした！\n味方全員の こうげき力が 大幅アップ！（ひP+1）");
            } else if (def.type === "item_buff_def") {
              defBuff = Math.min(2.0, defBuff * (def.power || 1.45));
              window.SL.Audio.playSE("buff_def");
              setLog(u.name + " は " + name + " を かざした！\n味方全員の しゅび力が 大幅アップ！（ひP+1）");
            } else if (def.type === "item_buff_wis") {
              wisBuff = Math.min(2.0, wisBuff * (def.power || 1.50));
              window.SL.Audio.playSE("buff_atk");
              setLog(u.name + " は " + name + " を 使った！\n味方全員の じゅもん威力が 大幅アップ！（ひP+1）");
            } else if (def.type === "item_debuff_def") {
              enemyDefMult = Math.max(0.35, enemyDefMult * (def.power || 0.65));
              window.SL.Audio.playSE("spark");
              setLog(u.name + " は " + name + " を 打ち込んだ！\n" + enemy.name + " の しゅび力が 大きく下がった！");
            } else if (def.type === "item_debuff_atk") {
              enemyAtkMult = Math.max(0.50, enemyAtkMult * (def.power || 0.72));
              window.SL.Audio.playSE("spark");
              setLog(u.name + " は " + name + " を 吹き鳴らした！\n" + enemy.name + " の こうげき力が 下がった！");
            } else if (def.type === "item_sleep" || def.type === "item_blind") {
              var ic = (def.chance || 0.72) * (enemy.isBoss ? 0.60 : 1.0);
              if (Math.random() < ic) {
                if (def.type === "item_sleep") {
                  enemySleepTurns = Math.max(enemySleepTurns, 2);
                  if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) window.SL.V19StatusTactics.tryInflictStatus(enemy, "sleep", { isEnemy: true, force: true, turns: 2 });
                }
                else enemyBlindTurns = Math.max(enemyBlindTurns, 3);
                window.SL.Audio.playSE("spark");
                setLog(u.name + " は " + name + " を 使った！\n" + enemy.name + (def.type === "item_sleep" ? " は ぐっすり眠ってしまった！" : " は 視界がくらんだ！"));
              } else {
                window.SL.Audio.playSE("wrong");
                setLog(u.name + " は " + name + " を 使ったが、" + enemy.name + " は 踏みとどまった！");
              }
            } else if (def.type === "item_dmg") {
              var isAoeI = enemies.length > 1 && window.SL.V18MultiBattle && window.SL.V18MultiBattle.isAoeItem(name, def);
              var targetsI = isAoeI ? getAliveEnemies() : [enemy];
              var iHits = [];
              for (var ii = 0; ii < targetsI.length; ii++) {
                var teI = targetsI[ii];
                var idmg = Math.max(10, Math.round((def.power || 65) * (teI && teI.species && teI.species.isMetal ? 0.05 : 1.0) * (isAoeI ? 0.85 : 1)));
                if (window.SL && window.SL.getMissingStudyItemForBoss && teI && teI.id && window.SL.getMissingStudyItemForBoss(teI.id)) idmg = 0;
                teI.hp = Math.max(0, teI.hp - idmg);
                iHits.push(teI.name + "に" + idmg);
              }
              window.SL.Audio.playSE("magic"); flashEnemy(isAoeI); renderEnemy();
              setLog(u.name + " は " + name + " を 投げつけた！" + (isAoeI ? "\n敵全体にヒット！（" + iHits.join(" / ") + " ダメージ！）" : "\n" + enemy.name + " に " + iHits[0].split("に")[1] + " のダメージ！"));
            }
            if (u && u.hp > 0 && u.maxIp) u.ip = Math.min(u.maxIp, (u.ip || 0) + 1);
            renderParty();
            wait(750, checkAfterPlayerAction);
          });
        })(bBtns[k]);
      }
    }

    function checkAfterPlayerAction() {
      if (!active || !enemies.length) { hideCommands(); return; }
      var newlyDead = [];
      for (var i = 0; i < enemies.length; i++) {
        if (enemies[i] && enemies[i].hp <= 0 && !enemies[i]._countedDead) {
          enemies[i]._countedDead = true;
          newlyDead.push(enemies[i].name);
        }
      }
      var alive = getAliveEnemies();
      if (alive.length === 0) { hideCommands(); handleVictory(); return; }
      if (newlyDead.length > 0) {
        syncTargetEnemy();
        renderEnemy();
        setLog(newlyDead.join("・") + " を たおした！\n（のこり " + alive.length + "体！ 次のターゲット：" + enemy.name + "）");
        wait(620, advanceTurn);
        return;
      }
      syncTargetEnemy();
      advanceTurn();
    }
    // Phase 214: 敵味方混在の素早さ順行動キュー＆リーダー一撃致死時の先制救済
    var p214TurnQueue = [];
    var p214RoundSleep = false;
    var p214RoundBlind = false;
    var p214RoundSeal = false;
    var p214DefQuizUsed = false;

    function finishBattleRoundP214() {
      var party = window.SL.State.get().party;
      for (var k = 0; k < party.length; k++) if (party[k]) party[k]._defending = false;
      var _pTick = (window.SL.V19PoisonChain && window.SL.V19PoisonChain.processBattlePoisonTick)
        ? window.SL.V19PoisonChain.processBattlePoisonTick(party, enemies, window.SL.State.get())
        : { logs: [], anyHit: false };
      var _bTick = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.processBurnTick)
        ? window.SL.V19StatusTactics.processBurnTick(party, enemies, window.SL.State.get())
        : { logs: [], anyHit: false };
      if (_bTick.logs && _bTick.logs.length) _pTick.logs = (_pTick.logs || []).concat(_bTick.logs);
      var _proceedAfterTick = function () {
        if (!active) return;
        if (allPartyDead()) handleDefeat();
        else if (getAliveEnemies().length === 0) handleVictory();
        else { syncTargetEnemy(); renderEnemy(); renderParty(); startNewRoundP214(); }
      };
      if (_pTick.logs && _pTick.logs.length) {
        renderEnemy(); renderParty();
        setLog(_pTick.logs.slice(0, 3).join("\n"));
        wait(850, _proceedAfterTick);
      } else {
        _proceedAfterTick();
      }
    }

    function startNewRoundP214() {
      if (!active) return;
      if (allPartyDead()) { handleDefeat(); return; }
      if (getAliveEnemies().length === 0) { handleVictory(); return; }
      syncTargetEnemy();
      roundCount++;
      p214RoundSleep = enemySleepTurns > 0; if (p214RoundSleep) enemySleepTurns--;
      p214RoundBlind = enemyBlindTurns > 0; if (p214RoundBlind) enemyBlindTurns--;
      p214RoundSeal = enemySealTurns > 0; if (p214RoundSeal) enemySealTurns--;
      p214DefQuizUsed = false;
      var party = window.SL.State.get().party;
      if (window.SL.V19P214DQ && typeof window.SL.V19P214DQ.buildRoundTurnQueue === "function") {
        var resQ = window.SL.V19P214DQ.buildRoundTurnQueue(party, enemies, {
          enemyAtkMult: enemyAtkMult,
          defBuff: defBuff,
          mdefMult: mdefMult
        });
        p214TurnQueue = resQ.queue || [];
      } else {
        p214TurnQueue = [];
        for (var pi = 0; pi < party.length; pi++) if (party[pi] && party[pi].hp > 0) p214TurnQueue.push({ side: "ally", idx: pi, unit: party[pi], spd: Number(party[pi].spd || 8) });
        for (var ei = 0; ei < enemies.length; ei++) if (enemies[ei] && enemies[ei].hp > 0 && !enemies[ei]._fled) p214TurnQueue.push({ side: "enemy", idx: ei, enemy: enemies[ei], spd: Number(enemies[ei].spd || 8) });
        p214TurnQueue.sort(function (a, b) { return b.spd - a.spd; });
      }
      dispatchNextTurnP214();
    }

    function dispatchNextTurnP214() {
      if (!active) return;
      if (allPartyDead()) { handleDefeat(); return; }
      var aliveEnemiesNow = getAliveEnemies();
      if (aliveEnemiesNow.length === 0) {
        var anyKilled = enemies.some(function (e) { return e && !e._fled; });
        if (anyKilled) handleVictory();
        else endBattle(false);
        return;
      }
      syncTargetEnemy();
      var party = window.SL.State.get().party;
      while (p214TurnQueue.length > 0) {
        var nextItem = p214TurnQueue.shift();
        if (nextItem.side === "ally") {
          var au = party[nextItem.idx];
          if (!au || au.hp <= 0) continue;
          actingIdx = nextItem.idx;
          showCommands();
          return;
        } else if (nextItem.side === "enemy") {
          var en = nextItem.enemy;
          if (!en || en.hp <= 0 || en._fled) continue;
          hideCommands();
          executeSingleEnemyActionP214(en, dispatchNextTurnP214);
          return;
        }
      }
      hideCommands();
      finishBattleRoundP214();
    }

    function advanceTurn() {
      if (!active) { hideCommands(); return; }
      if (getAliveEnemies().length === 0) {
        hideCommands();
        var anyKilledA = enemies.some(function (e) { return e && !e._fled; });
        if (anyKilledA) handleVictory();
        else endBattle(false);
        return;
      }
      syncTargetEnemy();
      dispatchNextTurnP214();
    }

    function triggerScreenShake() {
      var shell = document.getElementById("app") || document.querySelector(".game-shell") || document.body;
      var ov = document.getElementById("battle-overlay");
      [shell, ov].forEach(function(el) {
        if (!el) return;
        el.classList.remove("screen-shake");
        el.classList.remove("shake-hit");
      });
      try { void (shell ? shell.offsetWidth : 0); } catch (_) { void _; }
      if (shell) {
        shell.classList.add("screen-shake");
        setTimeout(function() { if (shell) shell.classList.remove("screen-shake"); }, 400);
      }
      if (ov) {
        ov.classList.add("shake-hit");
        setTimeout(function() { if (ov) ov.classList.remove("shake-hit"); }, 400);
      }
    }

    function executeSingleEnemyActionP214(curE, onDone) {
      if (!active || !curE || curE.hp <= 0 || curE._fled) { if (onDone) onDone(); return; }
      if (allPartyDead()) { handleDefeat(); return; }
      if (window.SL && window.SL.MP && window.SL.MP.Bridge && window.SL.MP.Bridge.onBattleStateTick) { window.SL.MP.Bridge.onBattleStateTick(curE, window.SL.State.get(), null, 'enemy'); }
      var party = window.SL.State.get().party;
      var dObj = window.SL.State.getDifficulty();
      var sleepThisRound = p214RoundSleep;
      var blindThisRound = p214RoundBlind;
      var sealThisRound = p214RoundSeal;
      var aliveEnemies = getAliveEnemies();
      var defQuizUsedThisRound = p214DefQuizUsed;

      function stepActor() {
        if (!active) return;
        if (allPartyDead()) { handleDefeat(); return; }
        if (!curE || curE.hp <= 0) { if (onDone) onDone(); return; }

        if (curE.species && curE.species.isMetal && !curE._metalSealed) {
          var _fleeRate = typeof curE.species.fleeRate === "number" ? curE.species.fleeRate : 0.375;
          if (Math.random() < _fleeRate) {
            try { window.SL.Audio && window.SL.Audio.playSE && window.SL.Audio.playSE("escape"); } catch (errF) { void errF; }
            curE.hp = 0; curE._countedDead = true; curE._fled = true;
            renderEnemy();
            setLog(curE.name + " は 素早く身をひるがえして 逃げ出してしまった！\n（ヒント：素早さの高い仲間や『メタル封じのすず』で逃走前に仕留めよう！）");
            if (getAliveEnemies().length === 0) {
              var anyDefeated = enemies.some(function (x) { return x && !x._fled; });
              wait(950, function () { if (anyDefeated) handleVictory(); else endBattle(false); });
              return;
            }
            wait(820, function () { if (onDone) onDone(); });
            return;
          }
        }

        var aliveParty = [];
        for (var i = 0; i < party.length; i++) if (party[i].hp > 0) aliveParty.push(party[i]);
        if (aliveParty.length === 0) { handleDefeat(); return; }

        if (sleepThisRound) {
          setLog("💤 " + curE.name + " は ぐっすり 眠っている…！");
          wait(680, function(){ if (onDone) onDone(); });
          return;
        }
        if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.checkActorBeforeTurn) {
          var _stPreE = window.SL.V19StatusTactics.checkActorBeforeTurn(curE, true);
          if (_stPreE && _stPreE.skip) {
            renderEnemy();
            setLog(_stPreE.msg);
            wait(680, function(){ if (onDone) onDone(); });
            return;
          }
        }
        if (blindThisRound && Math.random() < 0.48) {
          window.SL.Audio.playSE("cancel");
          setLog(curE.name + " の こうげき！\n……しかし 幻影に惑わされ 空を切った！（ミス！）");
          wait(680, function(){ if (onDone) onDone(); });
          return;
        }

        var tgt = aliveParty[Math.floor(Math.random() * aliveParty.length)];
        var effTgt = window.SL.State.getEffectiveStats(tgt);
        var eLv = (typeof curE.lv === "number" && curE.lv > 0)
          ? curE.lv
          : Math.max(1, Math.min(55, Math.round(Math.sqrt(Math.max(1, Number(curE.exp || 8))) * 2.1 + (curE.isBoss ? 10 : 0) + ((curE.isLastBoss || curE.isSuperBoss) ? 22 : 0))));
        var eMaxScope = eLv >= 42 ? "all" : (eLv >= 33 ? "multi_attr" : (eLv >= 21 ? "same_attr" : (eLv >= 11 ? "same_species" : "single")));
        var _eRole = (curE.species && curE.species.role) || "";
        var _baseSkRate = curE.isBoss ? dObj.skillRateBoss : dObj.skillRateNormal;
        if (_eRole === "caster") _baseSkRate = Math.min(0.85, _baseSkRate + 0.18);
        else if (_eRole === "trickster" || _eRole === "support") _baseSkRate = Math.min(0.80, _baseSkRate + 0.12);
        else if (_eRole === "tank") _baseSkRate = Math.max(0.12, _baseSkRate - 0.08);
        var useSkill = !sealThisRound && curE.skills && curE.skills.length > 0 && Math.random() < _baseSkRate;
        var dmg = 0, msg = "", usedSkillName = "", wasDefending = !!tgt._defending;
        var enemyHitPlan = null, enemyScopeRes = null;
        var _enemyPoisonSpec = (!sealThisRound && window.SL.V19PoisonChain && window.SL.V19PoisonChain.maybePickEnemyPoisonSkill)
          ? window.SL.V19PoisonChain.maybePickEnemyPoisonSkill(curE, curE.stageNo || 1)
          : null;
        var _enemyStatusSpec = (!sealThisRound && !_enemyPoisonSpec && window.SL.V19StatusTactics && window.SL.V19StatusTactics.maybePickEnemyStatusSkill)
          ? window.SL.V19StatusTactics.maybePickEnemyStatusSkill(curE, curE.stageNo || 1)
          : null;
        if (_enemyPoisonSpec || _enemyStatusSpec) useSkill = true;
        if (useSkill) {
          var ePool = curE.skills.slice();
          var progPool = [];
          if (eLv >= 11) progPool.push("同種共鳴波");
          if (eLv >= 21) progPool.push("属性共鳴波");
          if (eLv >= 33) progPool.push("クロス属性波");
          if (eLv >= 42) progPool.push("オールスター波");
          var sName = _enemyPoisonSpec
            ? _enemyPoisonSpec.name
            : (_enemyStatusSpec
                ? _enemyStatusSpec.name
                : ((progPool.length && Math.random() < 0.45)
                ? progPool[Math.floor(Math.random() * progPool.length)]
                : ePool[Math.floor(Math.random() * ePool.length)]));
          usedSkillName = sName;
          var eSkObj = (window.SL.Monsters && window.SL.Monsters.SKILLS && window.SL.Monsters.SKILLS[sName]) || null;
          var isOffMagic = !eSkObj || eSkObj.type === "magic" || eSkObj.type === "phys";
          if (((_enemyPoisonSpec && _enemyPoisonSpec.scope === "all") || (_enemyStatusSpec && _enemyStatusSpec.scope === "all")) && aliveParty.length > 1) {
            var _allPIdx = [];
            for (var _ap = 0; _ap < party.length; _ap++) if (party[_ap] && party[_ap].hp > 0) _allPIdx.push(_ap);
            enemyScopeRes = { scope: "all", targets: aliveParty.slice(), indices: _allPIdx, matchedAttrs: [] };
          } else if (isOffMagic && aliveParty.length > 1 && window.SL.V18MultiBattle && typeof window.SL.V18MultiBattle.resolveAllyTargets === "function") {
            enemyScopeRes = window.SL.V18MultiBattle.resolveAllyTargets(party, party.indexOf(tgt), sName, eSkObj, eMaxScope);
          }
          if (enemyScopeRes && enemyScopeRes.targets.length > 1) {
            var eMultS = enemyScopeRes.scope === "all" ? 0.76 : (enemyScopeRes.scope === "multi_attr" ? 0.80 : (enemyScopeRes.scope === "same_attr" ? 0.84 : 0.88));
            enemyHitPlan = [];
            var eHitTxts = [];
            for (var eh = 0; eh < enemyScopeRes.targets.length; eh++) {
              var aTgt = enemyScopeRes.targets[eh], aIdx = enemyScopeRes.indices[eh];
              var aEff = window.SL.State.getEffectiveStats(aTgt);
              var _eBurnM1 = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.getBurnAtkMult) ? window.SL.V19StatusTactics.getBurnAtkMult(curE) : 1.0;
              var aDmg = Math.max(2, Math.floor(((curE.atk * enemyAtkMult * _eBurnM1 * 1.22) - (aEff.def * defBuff * 0.48)) * mdefMult * eMultS));
              if (aTgt._defending) aDmg = Math.max(1, Math.floor(aDmg * 0.5));
              if (window.SL && window.SL.V14Balance) { aDmg = window.SL.V14Balance.adjustEnemyDmg(aDmg, aTgt, curE).dmg; }
              enemyHitPlan.push({ unit: aTgt, idx: aIdx, dmg: aDmg, defending: !!aTgt._defending });
              eHitTxts.push(aTgt.name + "に" + aDmg);
            }
            dmg = enemyHitPlan[0] ? enemyHitPlan[0].dmg : 2;
            var eScHead = enemyScopeRes.scope === "same_species" ? "同じ仲間の味方全員にヒット！"
              : (enemyScopeRes.scope === "same_attr" ? ("【" + (enemyScopeRes.matchedAttrs[0] || tgt.subject || "国語") + "】属性の味方全員にヒット！")
              : (enemyScopeRes.scope === "multi_attr" ? ("複数属性【" + (enemyScopeRes.matchedAttrs.join("・") || tgt.subject || "国語") + "】の味方全員にヒット！")
              : "味方全員にヒット！"));
            msg = curE.name + " の 「" + sName + "」！\n" + eScHead + "（" + eHitTxts.join(" / ") + " ダメージ！）";
          } else {
            var _eBurnM2 = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.getBurnAtkMult) ? window.SL.V19StatusTactics.getBurnAtkMult(curE) : 1.0;
            dmg = Math.max(2, Math.floor(((curE.atk * enemyAtkMult * _eBurnM2 * 1.25) - (effTgt.def * defBuff * 0.48)) * mdefMult));
            if (tgt._defending) dmg = Math.max(1, Math.floor(dmg * 0.5));
            msg = curE.name + " の 「" + sName + "」！\n" + tgt.name + " は " + dmg + " のダメージをうけた！";
          }
        } else {
          var _eBurnM3 = (window.SL.V19StatusTactics && window.SL.V19StatusTactics.getBurnAtkMult) ? window.SL.V19StatusTactics.getBurnAtkMult(curE) : 1.0;
          dmg = Math.max(1, Math.floor((curE.atk * enemyAtkMult * _eBurnM3 * 1.05) - (effTgt.def * defBuff * 0.52)) + Math.floor(Math.random() * 3) - 1);
          if (tgt._defending) dmg = Math.max(1, Math.floor(dmg * 0.5));
          msg = curE.name + " の こうげき！\n" + tgt.name + " は " + dmg + " のダメージをうけた！";
        }
        /*V14_BAL_E*/ if(!enemyHitPlan && window.SL&&window.SL.V14Balance){var _rE=dmg,_vE=window.SL.V14Balance.adjustEnemyDmg(dmg,tgt,curE);dmg=_vE.dmg;msg=msg.replace(' は '+_rE+' のダメージ',' は '+dmg+' のダメージ');if(_vE.note)msg+='\n'+_vE.note;}

        var resolveEnemyHit = function (actualDmg, blocked) {
          var _eGroupIdx = enemies.indexOf(curE), _tgtPartyIdx = party.indexOf(tgt);
          var _isEnemyMagic = !!(usedSkillName && !blocked && !/たいあたり|かみつき|ひっかく|体当たり|噛みつき|突進|なぐる|たたく/.test(usedSkillName));
          var _allyIdxList = enemyHitPlan ? enemyHitPlan.map(function (hp) { return hp.idx; }) : [_tgtPartyIdx >= 0 ? _tgtPartyIdx : 0];
          var _commitEnemyHit = function () {
            if (!active) return;
            if (blocked) msg = curE.name + " の こうげき！\n🛡️ クイズ正解！ひらめき障壁でダメージを完全無効化した！";
            if (window.SL.V18BattlePro && window.SL.V18BattlePro.suppressLegacy) window.SL.V18BattlePro.suppressLegacy(950);
            if (enemyHitPlan && enemyHitPlan.length > 1) {
              var anyDmg = false, anyKo = false;
              for (var ep = 0; ep < enemyHitPlan.length; ep++) {
                var item = enemyHitPlan[ep];
                var dApply = blocked ? 0 : item.dmg;
                item.unit.hp = Math.max(0, item.unit.hp - dApply);
                if (dApply > 0) anyDmg = true;
                if (!blocked && item.unit.hp <= 0) { anyKo = true; msg += "\n" + item.unit.name + " は ちからつきた…！"; }
                if (window.SL.V18BattlePro && window.SL.V18BattlePro.triggerAllyHit) window.SL.V18BattlePro.triggerAllyHit(item.idx, dApply, !!blocked);
              }
              if (window.SL.Audio.playDamageSE) { window.SL.Audio.playDamageSE(Object.assign({ enemy: curE, target: tgt, dmg: blocked ? 0 : actualDmg, blocked: !!blocked, defending: wasDefending, skill: usedSkillName, ko: anyKo }, { _v12EnemyDmg:1, targetIdx:_tgtPartyIdx, skill:usedSkillName, isMagic:_isEnemyMagic })); } else { window.SL.Audio.playSE(blocked ? "spark" : "damage"); }
              if (!blocked && anyDmg) { battleTookDamage = true; triggerScreenShake(); }
              if (!blocked && _enemyPoisonSpec && window.SL.V19PoisonChain && window.SL.V19PoisonChain.tryInflictPoison) {
                var _epNotes = [];
                for (var _ep2 = 0; _ep2 < enemyHitPlan.length; _ep2++) {
                  var _pu = enemyHitPlan[_ep2].unit;
                  if (_pu && _pu.hp > 0) {
                    var _prA = window.SL.V19PoisonChain.tryInflictPoison(_pu, { isEnemy: false, chance: _enemyPoisonSpec.poisonChance, heavy: _enemyPoisonSpec.heavy, state: window.SL.State.get() });
                    if (_prA.msg) _epNotes.push(_prA.msg);
                  }
                }
                if (_epNotes.length) msg += "\n" + _epNotes.slice(0, 2).join(" ");
              }
              if (!blocked && _enemyStatusSpec && window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) {
                var _esNotes = [];
                for (var _es2 = 0; _es2 < enemyHitPlan.length; _es2++) {
                  var _su = enemyHitPlan[_es2].unit;
                  if (_su && _su.hp > 0) {
                    var _srA = window.SL.V19StatusTactics.tryInflictStatus(_su, _enemyStatusSpec.statusKind, { isEnemy: false, chance: _enemyStatusSpec.statusChance, state: window.SL.State.get() });
                    if (_srA.msg) _esNotes.push(_srA.msg);
                  }
                }
                if (_esNotes.length) msg += "\n" + _esNotes.slice(0, 2).join(" ");
              }
            } else {
              tgt.hp = Math.max(0, tgt.hp - actualDmg);
              if (window.SL.Audio.playDamageSE) { window.SL.Audio.playDamageSE(Object.assign({ enemy: curE, target: tgt, dmg: actualDmg, blocked: !!blocked, defending: wasDefending, skill: usedSkillName, ko: (!blocked && tgt.hp <= 0) }, { _v12EnemyDmg:1, targetIdx:_tgtPartyIdx, skill:usedSkillName, isMagic:_isEnemyMagic })); } else { window.SL.Audio.playSE(blocked ? "spark" : "damage"); }
              if (window.SL.V18BattlePro && window.SL.V18BattlePro.triggerAllyHit) window.SL.V18BattlePro.triggerAllyHit(_tgtPartyIdx, actualDmg, !!blocked);
              if (!blocked && actualDmg > 0) { battleTookDamage = true; triggerScreenShake(); }
              if (!blocked && tgt.hp <= 0) msg += "\n" + tgt.name + " は ちからつきた…！";
              else if (!blocked && _enemyPoisonSpec && window.SL.V19PoisonChain && window.SL.V19PoisonChain.tryInflictPoison) {
                var _prS = window.SL.V19PoisonChain.tryInflictPoison(tgt, { isEnemy: false, chance: _enemyPoisonSpec.poisonChance, heavy: _enemyPoisonSpec.heavy, state: window.SL.State.get() });
                if (_prS.msg) msg += "\n" + _prS.msg;
              }
              else if (!blocked && _enemyStatusSpec && window.SL.V19StatusTactics && window.SL.V19StatusTactics.tryInflictStatus) {
                var _srS = window.SL.V19StatusTactics.tryInflictStatus(tgt, _enemyStatusSpec.statusKind, { isEnemy: false, chance: _enemyStatusSpec.statusChance, state: window.SL.State.get() });
                if (_srS.msg) msg += "\n" + _srS.msg;
              }
              if (!blocked && tgt.hp > 0 && actualDmg > 0 && window.SL.V19StatusTactics && window.SL.V19StatusTactics.onUnitDamaged) {
                var _wkU = window.SL.V19StatusTactics.onUnitDamaged(tgt, !_isEnemyMagic);
                if (_wkU.woke && _wkU.msg) msg += "\n" + _wkU.msg;
              }
            }
            if (curE.allSubjects && roundCount % 2 === 0) { var nextAttr = pickValidEnemyAttr(null); curE.attrSubject = nextAttr; renderEnemy(); msg += "\n⚡ " + curE.name + " の教科属性が【" + nextAttr + "】に変化した！"; }
            renderParty(); setLog(msg);
            wait(aliveEnemies.length > 1 ? 700 : 840, function() { if (onDone) onDone(); });
          };
          if (!blocked && window.SL.V18BattlePro && typeof window.SL.V18BattlePro.playEnemyAction === "function") {
            setLog(curE.name + (_isEnemyMagic ? (" は 「" + usedSkillName + "」 を となえた！") : (" の " + (usedSkillName ? "「" + usedSkillName + "」！" : "こうげき！"))));
            var _eMs = window.SL.V18BattlePro.playEnemyAction({ enemyIdx: _eGroupIdx >= 0 ? _eGroupIdx : 0, enemy: curE, targetAllyIdx: _tgtPartyIdx >= 0 ? _tgtPartyIdx : 0, targetAllyIndices: _allyIdxList, targetUnit: tgt, skillName: usedSkillName, isMagic: _isEnemyMagic, dmg: actualDmg, speed: window.SL.State.get().battleSpeed || 1 });
            wait(_eMs || (_isEnemyMagic ? 760 : 280), _commitEnemyHit);
          } else { _commitEnemyHit(); }
        };

        if (!defQuizUsedThisRound && window.SL.V12 && window.SL.V12.maybeEnemyDefenseQuiz) {
          p214DefQuizUsed = true;
          window.SL.V12.maybeEnemyDefenseQuiz(curE, tgt, dmg, roundCount, resolveEnemyHit);
        } else {
          resolveEnemyHit(dmg, false);
        }
      }

      stepActor();
    }

    function enemyTurn() {
      dispatchNextTurnP214();
    }

    function handleVictory() {
      if (!active || !enemy || enemy._v16Settled) return;
      for (var si = 0; si < enemies.length; si++) if (enemies[si]) enemies[si]._v16Settled = true;
      enemy._v16Settled = true;
      hideCommands();
      if (enemyCanvas) enemyCanvas.classList.add("defeated");
      if (window.SL.Audio.playVictorySequence) { window.SL.Audio.playVictorySequence(enemy); } else { window.SL.Audio.playSE("fanfare"); }
      var st = window.SL.State.get();
      st.battlesWon = (st.battlesWon || 0) + 1;
      if (enemy.isBoss && window.SL.State.getDifficultyId() === "master") st.masterBossWins = (st.masterBossWins || 0) + 1;
      var totalExp = 0, totalGold = 0, killedCount = 0;
      for (var vi = 0; vi < enemies.length; vi++) {
        var ve = enemies[vi];
        if (ve && !ve._fled) {
          totalExp += Number(ve.exp || 0);
          totalGold += Number(ve.gold || 0);
          killedCount++;
        }
      }
      if (killedCount === 0) { totalExp = Number(enemy.exp || 0); totalGold = Number(enemy.gold || 0); killedCount = 1; }
      var _shinyCnt = 0;
      for (var _scI = 0; _scI < enemies.length; _scI++) {
        if (enemies[_scI] && !enemies[_scI]._fled && enemies[_scI]._isShiny) _shinyCnt++;
      }
      var _h0 = st.party && st.party[0];
      var _hRatio = (_h0 && _h0.maxHp > 0) ? (_h0.hp / _h0.maxHp) : 1;
      var _flowRes = (window.SL.V14Balance && typeof window.SL.V14Balance.calcVictoryFlowBonus === "function")
        ? window.SL.V14Balance.calcVictoryFlowBonus(st, {
            baseExp: totalExp,
            baseGold: totalGold,
            tookDamage: battleTookDamage,
            usedHirameki: battleUsedHirameki,
            shinyCount: _shinyCnt,
            heroHpRatio: _hRatio,
            isBoss: !!(enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss)
          })
        : null;
      if (_flowRes) {
        totalExp = _flowRes.exp;
        totalGold = _flowRes.gold;
      }
      window.SL.State.addGold(totalGold);
      var lvLogs = window.SL.State.grantExpAll(totalExp);
      var _goalHintAfter = (window.SL.V14Balance && typeof window.SL.V14Balance.buildNextGoalHint === "function")
        ? window.SL.V14Balance.buildNextGoalHint(st, totalExp, totalGold)
        : "";
      var _synSn = (window.SL && window.SL.StudySynergy && window.SL.StudySynergy.getSnapshot) ? window.SL.StudySynergy.getSnapshot() : null;
      var _synTag = (_synSn && (_synSn.rpgExpMult > 1.005 || _synSn.rpgGoldMult > 1.005)) ? ("🌟 学び連動ボーナス発動中！（EXP×" + _synSn.rpgExpMult.toFixed(2) + "・G×" + _synSn.rpgGoldMult.toFixed(2) + "）") : "";
      var winTitle = killedCount > 1 ? (enemies[0]._baseName + "たち（全" + killedCount + "体）を やっつけた！") : (enemy.name + " を やっつけた！");
      var bonusNote = (_flowRes && (_flowRes.bonusExp > 0 || _flowRes.bonusGold > 0)) ? ("（ボーナス +" + _flowRes.bonusExp + "EXP / +" + _flowRes.bonusGold + "G）") : "";
      var lines = [winTitle, totalExp + " の けいけんち と " + totalGold + "G を てにいれた！" + bonusNote];
      if (_flowRes && _flowRes.tags && _flowRes.tags.length) lines.push(_flowRes.tags.join(" ／ "));
      if (_synTag) lines.push(_synTag);
      for (var i = 0; i < lvLogs.length; i++) lines.push(lvLogs[i]);
      if (_goalHintAfter) lines.push(_goalHintAfter);
      var _stNoDrop = Number(enemy.stageNo || (enemy.species && enemy.species.stageNo) || 1);
      if (_stNoDrop >= 31 && _stNoDrop <= 40) {
        for (var _h4 = 0; _h4 < st.party.length; _h4++) {
          if (st.party[_h4] && st.party[_h4].hp > 0) st.party[_h4].hp = Math.min(st.party[_h4].maxHp, st.party[_h4].hp + Math.max(15, Math.round(st.party[_h4].maxHp * 0.08)));
        }
      }
      if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.onVictoryFx) window.SL.V19PoisonChain.onVictoryFx(_flowRes, enemies, st);
      var _dropRate = Math.min(0.85, 0.28 + (_flowRes ? Number(_flowRes.dropBonus || 0) : 0));
      if (Math.random() < _dropRate) {
        var dropName = enemy.maxHp >= 60 ? "特上かいふく草" : (Math.random() < 0.30 ? "どくけし草" : "かいふく草");
        if (Math.random() < 0.35) {
          dropName = _stNoDrop >= 35 ? "星雲ビッグドロップXL" : (_stNoDrop >= 18 ? "銀河きらめきドロップL" : (_stNoDrop >= 8 ? "星あかりドロップM" : "星くずドロップS"));
        } else if (_stNoDrop >= 15) {
          dropName = "星界の秘薬";
        }
        window.SL.State.addItem(dropName, 1);
        lines.push(enemy.name + " は 「" + dropName + "」を おとしていった！");
      }
      renderParty();
      var pages = [];
      for (var pIdx = 0; pIdx < lines.length; pIdx += 4) {
        pages.push(lines.slice(pIdx, pIdx + 4).join("\n"));
      }
      var curPage = 0;
      function finishVictoryFlow() {
        var sp = enemy.species;
        var totalAllies = st.party.length + st.wagon.length;
        var dObjV = window.SL.State.getDifficulty();
        var recInfo = (window.SL.V14Balance && window.SL.V14Balance.calcRecruitRate)
          ? window.SL.V14Balance.calcRecruitRate(sp, { sparkBonus: sparkBonus, diffBonus: dObjV.recruitBonus || 0 })
          : { rate: Math.min(0.25, (sp.recruitRate || 0) * 0.4), canRecruit: !enemy.isBoss };
        if (!enemy.isBoss && !enemy.isSuperBoss && !enemy.isLastBoss && !(sp && sp.noRecruit) && !enemy.noRecruit && recInfo.canRecruit && totalAllies < 12 && Math.random() < recInfo.rate) askRecruit(sp);
        else showContinueBtn("victory");
      }
      function showVictoryPage() {
        setLog(pages[curPage]);
        if (curPage < pages.length - 1) {
          var nextClicked = false;
          v11SetSafeHtml(subPanel, '<button type="button" class="bcmd-btn spark" id="btl-log-next-btn" style="width:100%;">' +
            '▼ つづきをよむ（' + (curPage + 1) + '/' + pages.length + '）</button>');
          subPanel.classList.add("open");
          document.getElementById("btl-log-next-btn").addEventListener("click", function() {
            if (nextClicked) return;
            nextClicked = true;
            window.SL.Audio.playSE("confirm");
            curPage += 1;
            showVictoryPage();
          });
        } else {
          subPanel.classList.remove("open");
          v11Clear(subPanel);
          wait(900, finishVictoryFlow);
        }
      }
      showVictoryPage();
    }

    function askRecruit(sp) {
      window.SL.Audio.playSE("recruit");
      enemyCanvas.classList.remove("defeated");
      setLog("なんと！ " + sp.name + "（属性:" + sp.subject + "）が 目をかがやかせて\nいっしょに旅をしたそうに こちらをみている！");
      v11SetSafeHtml(subPanel, '<div style="font-size:12px;color:#fde68a;font-weight:700;margin-bottom:6px;">' + esc(sp.name) + '（愛称：' + esc(sp.nick) + '）を なかまにしますか？</div>' +
        '<button type="button" class="choice-btn selected" id="rec-yes">▶ はい、なかまにする！</button>' +
        '<button type="button" class="choice-btn" id="rec-no">　 いいえ、みおくる</button>');
      subPanel.classList.add("open");
      var recDone = false;
      document.getElementById("rec-yes").addEventListener("click", function() {
        if (recDone) return;
        recDone = true;
        var res = window.SL.State.recruitMonster(sp);
        subPanel.classList.remove("open"); window.SL.Audio.playSE("chest"); renderParty();
        setLog(res.ok ? (sp.nick + "（" + sp.name + "）が " + (res.where === "party" ? "戦闘パーティに 加わった！" : "馬車（控え枠）へ 向かった！")) : "馬車がいっぱいだった…！");
        wait(1100, function() { endBattle("victory"); });
      });
      document.getElementById("rec-no").addEventListener("click", function() {
        if (recDone) return;
        recDone = true;
        subPanel.classList.remove("open"); window.SL.Audio.playSE("cancel");
        setLog(sp.name + " は さみしそうに さっていった…。");
        wait(850, function() { endBattle("victory"); });
      });
    }

    function showContinueBtn(result) {
      var contClicked = false;
      v11SetSafeHtml(subPanel, '<button type="button" class="bcmd-btn spark" id="btl-done-btn" style="width:100%;">▼ つぎへすすむ（A / Enter）</button>');
      subPanel.classList.add("open");
      document.getElementById("btl-done-btn").addEventListener("click", function() {
        if (contClicked) return;
        contClicked = true;
        window.SL.Audio.playSE("confirm");
        endBattle(result);
      });
    }

    function handleDefeat() { /*V14_BHINT*/ try{window.SL&&window.SL.V14BossHint&&window.SL.V14BossHint.markDefeat();}catch (_) { void _; }
      if (!active) return;
      hideCommands();
      if (window.SL.EventFX && window.SL.EventFX.playDefeatFade) window.SL.EventFX.playDefeatFade({ label: "パーティは ぜんめつしてしまった……" }); else window.SL.Audio.playSE("defeat");
      var st = window.SL.State.get();
      if (window.SL.V14Balance && typeof window.SL.V14Balance.resetChain === "function") window.SL.V14Balance.resetChain(st);
      var homeToAltar = st.visitedZooms && st.visitedZooms.indexOf("star_altar") !== -1;
      var homeToTogo = st.visitedZooms && st.visitedZooms.indexOf("togo_city") !== -1;
      var dObjD = window.SL.State.getDifficulty();
      var lossRate = dObjD.defeatGoldLoss !== undefined ? dObjD.defeatGoldLoss : 0.5;
      var goldNote = lossRate <= 0 ? "（難易度やさしい特典：所持金は減らなかった！）" : "（所持金が半分になった）";
      var destMsg = homeToAltar ? "星の祭壇の巫女の祈りにみちびかれ もどった。" : (homeToTogo ? "統合の都トーゴの宿へ はこばれた。" : "母セラの祈りにみちびかれ マナビアの自宅へ もどった。");
      setLog("パーティは ぜんめつしてしまった…！\n" + destMsg + goldNote);
      if (lossRate > 0) st.gold = Math.floor(st.gold * (1 - lossRate));
      window.SL.State.healAll({ allowRevive: true });
      if (homeToAltar) { st.mapId = "star_altar"; st.x = 7; st.y = 10; st.dir = "up"; }
      else if (homeToTogo) { st.mapId = "togo_city"; st.x = 8; st.y = 13; st.dir = "up"; }
      else { st.mapId = "manabia_home"; st.x = 6; st.y = 4; st.dir = "up"; }
      wait(1300, function() { showContinueBtn("defeat"); });
    }

    function endBattle(result) {
      battleSessionId++;
      clearBattleTimer();
      active = false;
      turnLocked = true;
      if (cmdBox) { cmdBox.style.display = "none"; v11Clear(cmdBox); }
      overlay.classList.remove("open", "v14-btl-ended", "v14-btl-victory");
      if (window.SL.V18MultiBattle && window.SL.V18MultiBattle.clearArena) window.SL.V18MultiBattle.clearArena(overlay);
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (_) { void _; }
      enemies = []; targetIdx = 0;
      subPanel.classList.remove("open", "hirameki-mode");
      v11Clear(subPanel);
      try {
        if (window.SL.Audio) {
          if (typeof window.SL.Audio.stopBattleAudio === "function") window.SL.Audio.stopBattleAudio();
          else if (typeof window.SL.Audio.stopBGM === "function") window.SL.Audio.stopBGM();
        }
      } catch (_) { void _; }
      try { if (window.SL.V14QuizBGM && window.SL.V14QuizBGM.stopAllForField) window.SL.V14QuizBGM.stopAllForField(); } catch (_) { void _; }
      try { if (window.SL.V14QuizTTS && window.SL.V14QuizTTS.stop) window.SL.V14QuizTTS.stop(); } catch (_) { void _; }
      try { if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.onBattleEnd) window.SL.V19PoisonChain.onBattleEnd(window.SL.State.get()); } catch (_) { void _; }
      try { if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.onBattleEnd) window.SL.V19StatusTactics.onBattleEnd(window.SL.State.get()); } catch (_) { void _; }
      try { if (window.SL.V14BattleEndLock && window.SL.V14BattleEndLock.unlockAll) window.SL.V14BattleEndLock.unlockAll(); } catch (_) { void _; }
      var st = window.SL.State.get();
      var m = window.SL.Maps.get(st.mapId);
      if (m && (m.id || m.bgm)) window.SL.Audio.playBGM(m.id || m.bgm);
      try { if (window.SL.V16LoginGacha && window.SL.V16LoginGacha.syncBattleGuard) window.SL.V16LoginGacha.syncBattleGuard(); } catch (_) { void _; }
      if (window.SL.Ach) try { window.SL.Ach.checkAll(); } catch (e) { void e; }
      try { window.SL.UI.updateHUD(); } catch (e) { void e; }
      if (window.SL.Engine && window.SL.Engine.clearAllInputs) window.SL.Engine.clearAllInputs();
      var cb = onBattleEnd; onBattleEnd = null;
      if (cb) {
        try { cb(result); } catch (e) { console.error("onBattleEnd callback error:", e); }
      }
    }

    function start(species, bgType, callback) {
      ensureStateV9();
      battleSessionId++;
      clearBattleTimer();
      lastBattleActionAt = Date.now();
      active = true;
      if (subPanel) { subPanel.classList.remove("open", "hirameki-mode"); v11Clear(subPanel); }
      try { if (window.SL.V16LoginGacha) { window.SL.V16LoginGacha.closeAll(); if (window.SL.V16LoginGacha.syncBattleGuard) window.SL.V16LoginGacha.syncBattleGuard(); } } catch (_) { void _; }
      try { if (window.SL.V14BattleEndLock && window.SL.V14BattleEndLock.unlockAll) window.SL.V14BattleEndLock.unlockAll(); } catch (_) { void _; }
      zoneType = (typeof bgType === "string" && bgType) ? bgType : "field";
      if (window.SL.V18MultiBattle && typeof window.SL.V18MultiBattle.buildGroup === "function") {
        enemies = window.SL.V18MultiBattle.buildGroup(species, zoneType, pickValidEnemyAttr);
      } else {
        var single = window.SL.Monsters.createEnemy(species);
        single.attrSubject = pickValidEnemyAttr(single.subject);
        single._baseName = single.name;
        if (window.SL.V14Balance && typeof window.SL.V14Balance.applyShinyVariant === "function") {
          try { window.SL.V14Balance.applyShinyVariant(single); } catch (_) { void _; }
        }
        enemies = [single];
      }
      targetIdx = 0;
      enemy = enemies[0];
      onBattleEnd = callback || null;
      atkBuff = 1.0; defBuff = 1.0; wisBuff = 1.0; mdefMult = 1.0; spdCritBonus = 0.0; enemyAtkMult = 1.0; enemyDefMult = 1.0; enemySleepTurns = 0; enemyBlindTurns = 0; enemySealTurns = 0; sparkBonus = 0; roundCount = 0; escapeAttempts = 0; battleTookDamage = false; battleUsedHirameki = false;

      overlay.className = "open";
      if (enemy.isSuperBoss) overlay.classList.add("bg-superboss");
      else if (enemy.isLastBoss) overlay.classList.add("bg-lastboss");
      else if (enemy.isBoss) overlay.classList.add("bg-boss");
      else if (zoneType === "hidden_dungeon_1") overlay.classList.add("bg-hidden1");
      else if (zoneType === "hidden_dungeon_2") overlay.classList.add("bg-hidden2");
      else if (zoneType === "hidden_dungeon_3") overlay.classList.add("bg-hidden3");
      else if (zoneType === "demon_castle_1f") overlay.classList.add("bg-castle");
      else if (zoneType === "shrine_wisdom" || String(zoneType).indexOf("tower_") === 0) overlay.classList.add("bg-shrine");

      enemyCanvas.classList.remove("hit", "defeated");
      window.SL.Monsters.drawMonster(enemyCanvas, species);
      renderEnemy();
      actingIdx = findNextAlive(0);
      renderParty();

      if (window.SL.Audio.playBattleBGM) { window.SL.Audio.playBattleBGM(enemy); } else { window.SL.Audio.playBGM(enemy.isSuperBoss ? "superboss" : (enemy.isLastBoss ? "lastboss" : (enemy.isBoss ? "boss" : "battle"))); }
      hideCommands();
      /*V14_BAL_ST*/ window.__slV14LogNote="";var _v14bn=(window.SL&&window.SL.V14Balance?window.SL.V14Balance.battleBanner(enemy):"");
      if (window.SL.V19PoisonChain && window.SL.V19PoisonChain.onBattleStart) window.SL.V19PoisonChain.onBattleStart(enemies, window.SL.State.get());
      if (window.SL.V19StatusTactics && window.SL.V19StatusTactics.onBattleStart) window.SL.V19StatusTactics.onBattleStart(enemies, window.SL.State.get());
      if (window.SL.V19P214DQ && window.SL.V19P214DQ.onRareBattleStart) window.SL.V19P214DQ.onRareBattleStart(enemy, overlay);
      setLog((window.SL.V18MultiBattle && window.SL.V18MultiBattle.formatAppearanceLog) ? window.SL.V18MultiBattle.formatAppearanceLog(enemies, _v14bn) : ((enemy.isBoss ? "【ボス出現！】" : "") + enemy.name + "（属性：" + enemy.attrSubject + "）が あらわれた！" + (_v14bn ? "\n" + _v14bn : "")));
      try { window.SL.V18MultiBattle && window.SL.V18MultiBattle.setTargetSelectMode && window.SL.V18MultiBattle.setTargetSelectMode(overlay, false); } catch (errTs) { void errTs; }
      wait(850, startNewRoundP214);
    }

    // 戦闘フリーズ自動検知ウォッチドッグ（コマンドもサブパネルも閉じたまま待機タイマー無しの異常を自動復旧）
    setInterval(function() {
      if (!active || !cmdBox || !subPanel) return;
      if (window.SL.V12 && window.SL.V12.isOpen && window.SL.V12.isOpen()) { lastBattleActionAt = Date.now(); return; }
      var cmdVisible = cmdBox.style.display !== "none" && v11HasContent(cmdBox);
      var subVisible = subPanel.classList.contains("open") && v11HasContent(subPanel);
      var qModal = document.getElementById("sl-battle-quiz-modal");
      var qOpen = !!(qModal && qModal.classList && qModal.classList.contains("open"));
      if (qOpen) { lastBattleActionAt = Date.now(); return; }
      if (cmdVisible && !subVisible && pendingTimer === null && enemy && enemy.hp > 0 && !enemy._v16Settled) {
        var cBtns = cmdBox.querySelectorAll(".bcmd-btn");
        var allDisabled = cBtns.length > 0 && Array.prototype.every.call(cBtns, function (b) { return !!b.disabled || b.getAttribute("data-v14-btl-end-locked") === "1"; });
        if (allDisabled || turnLocked) {
          if (Date.now() - lastBattleActionAt > 1800) {
            console.warn("Battle watchdog unlocked frozen command buttons.");
            turnLocked = false;
            if (overlay && overlay.classList) overlay.classList.remove("v14-btl-ended", "v14-btl-victory");
            if (window.SL.V14BattleEndLock && window.SL.V14BattleEndLock.unlockAll) window.SL.V14BattleEndLock.unlockAll();
            for (var bi = 0; bi < cBtns.length; bi++) { cBtns[bi].disabled = false; cBtns[bi].removeAttribute("aria-disabled"); cBtns[bi].removeAttribute("data-v14-btl-end-locked"); cBtns[bi].style.pointerEvents = "auto"; }
            lastBattleActionAt = Date.now();
          }
        }
      }
      if (!cmdVisible && !subVisible && pendingTimer === null) {
        if (Date.now() - lastBattleActionAt > 2500) {
          console.warn("Battle watchdog triggered auto-recovery.");
          recoverTurn();
        }
      }
    }, 1500);

    window.SL.Battle = {
      isCommandPhase: function() {
        return !!(active && enemy && enemy.hp > 0 && !enemy._v16Settled && !turnLocked && cmdBox && cmdBox.style.display !== "none" && cmdBox.querySelector && cmdBox.querySelector(".bcmd-btn"));
      },
      getEnemyHp: function() { return enemy ? Number(enemy.hp || 0) : 0; },
      getEnemies: function() { return enemies.slice(); },
      getAliveEnemies: getAliveEnemies,
      getTargetIndex: function() { return targetIdx; },
      getActingIndex: function() { return actingIdx; },
      selectTarget: selectEnemyTarget,
      isSettled: function() { return !!(enemy && enemy._v16Settled); },
      init: function() {
        overlay = document.getElementById("battle-overlay");
        partyRow = document.getElementById("battle-party-row");
        enemyPill = document.getElementById("enemy-info-pill");
        enemyHpFill = document.getElementById("enemy-hp-fill");
        enemyCanvas = document.getElementById("enemy-canvas");
        logBox = document.getElementById("battle-log");
        cmdBox = document.getElementById("battle-cmd-grid");
        subPanel = document.getElementById("battle-subpanel");
      },
      isActive: function() { return active; },
      getEnemy: function() { return enemy; },
      start: start,
      recoverTurn: recoverTurn,
      triggerConfirmKey: function() {
        if (!active) return;
        var bqNext = document.getElementById("sl-bq-next");
        if (bqNext) { bqNext.click(); return; }
        var logNext = document.getElementById("btl-log-next-btn");
        if (logNext) { logNext.click(); return; }
        var doneBtn = document.getElementById("btl-done-btn");
        if (doneBtn) { doneBtn.click(); return; }
        var recYes = document.getElementById("rec-yes");
        if (recYes) { recYes.click(); return; }
      }
    };
  })();

  // ---- MENU「つよさ」「きろく」に学年設定＆資質・能力カードを追加 ----
  function decorateMenu() {
    var body = document.getElementById("menu-body");
    var tabs = document.getElementById("menu-tabs");
    if (!body || !tabs) return;
    var activeTabEl = tabs.querySelector(".menu-tab.active");
    if (!activeTabEl) return;
    var tid = activeTabEl.getAttribute("data-tab");

    ensureStateV9();
    var st = window.SL.State.get();

    if (tid === "status" && !body.querySelector("#v9-status-card")) {
      var h = st.party[0];
      var lv = h.lv || 1;
      var unlockedNames = [];
      for (var i = 0; i < HIRAMEKI_TIERS.length; i++) {
        if (lv >= HIRAMEKI_TIERS[i].unlockLv) unlockedNames.push(HIRAMEKI_TIERS[i].shortName);
      }
      var targetUnits = getUnitsForSelection(st.quizGrades, null);
      var solvedInRange = 0;
      for (var u = 0; u < targetUnits.length; u++) {
        if (st.solvedUnitIds && st.solvedUnitIds[targetUnits[u].id]) solvedInRange++;
      }
      var comps = st.acquiredCompetencies || [];

      var card = document.createElement("div");
      card.id = "v9-status-card";
      card.className = "stat-card";
      var html =
        '<div class="stat-row"><span class="stat-label">自分の学年</span><span class="stat-val" style="color:#5eead4;">' + esc(st.playerGrade) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">クイズの学年</span><span class="stat-val" style="color:#fde047;">' + esc(formatGradesSummary(st.quizGrades)) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">クリアした単元</span><span class="stat-val" style="color:#93c5fd;">' + solvedInRange + ' / ' + targetUnits.length + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">ひらめきポイント（ひP）</span><span class="stat-val" style="color:#38bdf8;">' + h.ip + ' / ' + h.maxIp + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">使えるひらめき</span><span class="stat-val" style="color:#fde047;">' + esc(unlockedNames.join(" → ")) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">身につけた力</span><span class="stat-val" style="color:#4ade80;">' + comps.length + ' 件</span></div>' +
        '<button type="button" class="action-btn" id="btn-status-grade" style="width:100%;margin-top:4px;">🎓 学年を変更する</button>';

      if (comps.length > 0) {
        var recent = comps.slice(-5).reverse();
        for (var c = 0; c < recent.length; c++) {
          var r = recent[c];
          html += '<div class="comp-card-item">' +
            '<strong style="color:#fde68a;">[' + esc(r.grade) + '｜' + esc(r.subject) + '] ' + esc(r.tierName) + '</strong><br>' +
            '<span style="color:#93c5fd;font-size:10px;">' + esc(r.domain) + ' ／ ' + esc(r.section) + '</span><br>' +
            esc(shorten(r.text, 75)) +
          '</div>';
        }
      }
      v11SetSafeHtml(card, html);
      body.appendChild(card);
      document.getElementById("btn-status-grade").addEventListener("click", function() {
        openGradeSetupModal("change", function() {
          var oldCard = document.getElementById("v9-status-card");
          if (oldCard) oldCard.remove();
          decorateMenu();
        });
      });
    } else if (tid === "save" && !body.querySelector("#btn-save-grade")) {
      var gBtn = document.createElement("button");
      gBtn.type = "button";
      gBtn.id = "btn-save-grade";
      gBtn.className = "action-btn";
      gBtn.style.width = "100%";
      gBtn.style.marginTop = "0";
      gBtn.style.marginBottom = "8px";
      gBtn.textContent = "🎓 学年を変更（" + st.playerGrade + " ／ クイズ：" + formatGradesSummary(st.quizGrades) + "）";
      gBtn.addEventListener("click", function() {
        openGradeSetupModal("change", function() {
          gBtn.textContent = "🎓 学年を変更（" + st.playerGrade + " ／ クイズ：" + formatGradesSummary(st.quizGrades) + "）";
        });
      });
      body.insertBefore(gBtn, body.firstChild);
    }
  }

  document.addEventListener("click", function(ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("[data-use]") : null;
    if (!btn) return;
    var name = btn.getAttribute("data-use");
    if (name === "ちえのしずく" || name === "星くずの霊薬") {
      ensureStateV9();
      var st = window.SL.State.get();
      if (name === "ちえのしずく" && st.party && st.party[0]) {
        st.party[0].ip = Math.min(st.party[0].maxIp, st.party[0].ip + 8);
      } else if (name === "星くずの霊薬" && st.party) {
        for (var i = 0; i < st.party.length; i++) {
          if (st.party[i].hp > 0) st.party[i].ip = Math.min(st.party[i].maxIp, st.party[i].ip + 12);
        }
      }
    }
  }, true);

  function bootV9() {
    if (window.SL.UI && !window.SL.UI._v9ModalPatched) {
      window.SL.UI._v9ModalPatched = true;
      var origIsModal = window.SL.UI.isModalOpen;
      window.SL.UI.isModalOpen = function() {
        var mo = document.getElementById("modal-overlay");
        return (origIsModal && origIsModal()) || !!(mo && mo.classList.contains("open"));
      };
      var origIsBusy = window.SL.UI.isBusy;
      window.SL.UI.isBusy = function() {
        var mo = document.getElementById("modal-overlay");
        return (origIsBusy && origIsBusy()) || !!(mo && mo.classList.contains("open"));
      };
      var origCloseModal = window.SL.UI.closeModal;
      window.SL.UI.closeModal = function() {
        if (origCloseModal) origCloseModal();
        var mo = document.getElementById("modal-overlay");
        if (mo && mo.classList.contains("open")) {
          mo.classList.remove("open");
          v11Clear(mo);
        }
      };
    }
    installGradeTopButton();
    patchNewGameFlow();
    if (window.SL.Battle && window.SL.Battle.init) window.SL.Battle.init();
    var body = document.getElementById("menu-body");
    if (body && typeof MutationObserver !== "undefined") {
      var obs = new MutationObserver(function() { decorateMenu(); });
      obs.observe(body, { childList: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootV9);
  } else {
    bootV9();
  }

  window.SL.HiramekiV9 = {
    ALL_GRADES: ALL_GRADES,
    TIERS: HIRAMEKI_TIERS,
    getUnitGrades: getUnitGrades,
    getPublicCriterionGuideForQuiz: getPublicCriterionGuideForQuiz,
    JH_UNIT_GRADE_MAP_146: JH_UNIT_GRADE_MAP_146,
    getUnitsForSelection: getUnitsForSelection,
    openGradeSetupModal: openGradeSetupModal,
    pickNextUnitQuiz: pickNextUnitQuiz,
    pickQuizByUnit: pickQuizByUnit,
    rebuildQuizIndex: rebuildQuizIndex,
    getConcreteUnitCount: function() { return Object.keys(QUIZ_BY_UNIT).length; },
    getV11CompleteUnitCount: function() { return Object.keys(V11_UNITS_COVERED).length; },
    getTotalQuestionCount: function() {
      rebuildQuizIndex();
      return TOTAL_CONCRETE_QUIZZES;
    }
  };
})();

