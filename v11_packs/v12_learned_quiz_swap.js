// v12 Learned Quiz Swap Plugin (学習済みクイズ差し替えボタン)
// 対象難易度: easy(やさしい) / normal(ふつう) / hard(むずかしい) ※master(ちえの極み)は非表示
// プレイ月の1か月前までの推定既習単元へ差し替え、さらに押すと1か月ずつ前へ巻き戻す（8月自動スキップ・前学年接続）
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12LearnedQuizSwapLoaded) return;
  window.SL._v12LearnedQuizSwapLoaded = true;

  var ALLOWED_DIFFS = { easy: true, normal: true, hard: true };
  var swapDiag = [];
  function logSwapDiag(tag, err) {
    swapDiag.push(tag + ":" + String((err && err.message) || err));
    if (swapDiag.length > 20) swapDiag.shift();
  }
  function clearSwapNode(el) {
    if (el && typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getCS() {
    return window.SL && window.SL.CurriculumSchedule ? window.SL.CurriculumSchedule : null;
  }

  function getStateSafe(st) {
    if (st) return st;
    return (window.SL.State && window.SL.State.get) ? window.SL.State.get() : null;
  }

  function getDifficultyId(st) {
    if (window.SL.State && window.SL.State.getDifficultyId) {
      return String(window.SL.State.getDifficultyId() || "normal");
    }
    var s = getStateSafe(st);
    return String((s && s.difficulty) || "normal");
  }

  // やさしい(easy)・ふつう(normal)・むずかしい(hard)のみ許可
  function isAllowed(st) {
    return !!ALLOWED_DIFFS[getDifficultyId(st)];
  }

  function injectStyle() {
    if (document.getElementById("v12-quiz-swap-style")) return;
    var st = document.createElement("style");
    st.id = "v12-quiz-swap-style";
    st.textContent = [
      ".v12-qswap-badge{display:inline-flex;align-items:center;gap:3px;font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;line-height:1.2;white-space:nowrap;}",
      ".v12-qswap-badge.big{font-size:13.5px;padding:4px 9px;}",
      ".v12-qswap-badge.is-unlearned{background:rgba(51,65,85,0.72);color:#cbd5e1;border:1px solid rgba(148,163,184,0.38);}",
      ".v12-qswap-badge.is-learned{background:rgba(15,118,110,0.78);color:#ccfbf1;border:1px solid #2dd4bf;}",
      ".v12-qswap-badge.is-swapped{background:rgba(21,128,61,0.9);color:#dcfce7;border:1px solid #4ade80;}",
      ".v12-qswap-bar{margin:10px 0 12px;padding:9px 11px;border-radius:11px;background:rgba(30,41,59,0.92);border:1.5px solid rgba(56,189,248,0.48);display:flex;flex-direction:column;gap:6px;}",
      ".v12-qswap-bar.is-unlearned{background:rgba(30,41,59,0.65);border-color:rgba(100,116,139,0.42);}",
      ".v12-qswap-bar.is-disabled{opacity:0.45;pointer-events:none;}",
      ".v12-qswap-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}",
      ".v12-qswap-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:1 1 240px;min-height:44px;padding:8px 14px;border-radius:10px;border:1.5px solid #38bdf8;background:linear-gradient(180deg,#0369a1,#075985);color:#f0f9ff;font-size:clamp(13.5px,1.7vw,16px);font-weight:800;line-height:1.3;cursor:pointer;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,0.32);transition:transform 0.08s,filter 0.15s;}",
      ".v12-qswap-bar.is-unlearned .v12-qswap-btn{border-color:rgba(148,163,184,0.5);background:linear-gradient(180deg,#334155,#1e293b);color:#e2e8f0;}",
      ".v12-qswap-btn:hover:not(:disabled){filter:brightness(1.12);}",
      ".v12-qswap-btn:active:not(:disabled){transform:scale(0.985);}",
      ".v12-qswap-btn:disabled{opacity:0.5;cursor:not-allowed;filter:none;}",
      ".v12-qswap-sub{font-size:12px;line-height:1.45;color:#cbd5e1;font-weight:600;}",
      ".v12-qswap-bar.is-unlearned .v12-qswap-sub{color:#94a3b8;}",
      ".v12-qswap-note{font-size:12px;line-height:1.45;color:#86efac;font-weight:700;background:rgba(20,83,45,0.45);border:1px solid rgba(74,222,128,0.45);border-radius:7px;padding:5px 8px;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function resolveUnitId(quiz) {
    if (!quiz) return 0;
    if (quiz.unit && quiz.unit.id) return Number(quiz.unit.id);
    if (quiz.unitId) return Number(quiz.unitId);
    if (quiz.meta && quiz.meta.unitId) return Number(quiz.meta.unitId);
    return 0;
  }

  function getQuizSchedule(quiz) {
    var CS = getCS();
    if (!CS) return null;
    var uid = resolveUnitId(quiz);
    return uid ? CS.getUnitSchedule(uid) : null;
  }

  function pickPreferredUnit(units, CS) {
    if (!Array.isArray(units) || units.length === 0) return null;
    if (units.length === 1) return units[0];
    var topSc = CS.getUnitSchedule(units[0].id);
    var topAbs = topSc ? topSc.absMonth : -1;
    var band = [];
    for (var i = 0; i < units.length; i++) {
      var sc = CS.getUnitSchedule(units[i].id);
      if (sc && sc.absMonth >= topAbs - 1) band.push(units[i]);
      else break;
    }
    var pool = band.length > 0 ? band : units.slice(0, Math.min(4, units.length));
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function createSession(initialQuiz, opts) {
    opts = opts || {};
    var CS = getCS();
    var st = getStateSafe(opts.state);
    var def = CS ? CS.getDefaultCutoff(st) : null;
    var initUid = resolveUnitId(initialQuiz);

    var sess = {
      subject: opts.subject || (initialQuiz && initialQuiz.unit && initialQuiz.unit.subject) || (initialQuiz && initialQuiz.meta && initialQuiz.meta.subject) || null,
      tierObj: opts.tierObj || { tier: Number(opts.tier || (initialQuiz && initialQuiz.diff) || 1), shortName: "①個別知技", field: "k1" },
      excludeIds: initUid ? [initUid] : [],
      swapCount: 0,
      defaultCutoff: def,
      activeCutoffAbs: null,
      activeCutoffLabel: "",
      curQuiz: initialQuiz,
      lastMessage: "",
      lastScope: "",
      reachedMin: false
    };

    /*V14_PLAY_MONTH_FIX*/
    sess.getNextAction = function() {
      var cs = getCS();
      if (!cs) return null;
      var curSt = getStateSafe();
      var curSc = getQuizSchedule(sess.curQuiz);
      var GRADES = ["小1","小2","小3","小4","小5","小6","中1","中2","中3"];
      var hasPlayerGrade = !!(curSt && GRADES.indexOf(curSt.playerGrade) !== -1);
      var hasSingleQuizGrade = !!(curSt && Array.isArray(curSt.quizGrades) && curSt.quizGrades.length === 1 && GRADES.indexOf(curSt.quizGrades[0]) !== -1);
      var refOpt = (!hasPlayerGrade && !hasSingleQuizGrade && curSc && GRADES.indexOf(curSc.grade) !== -1)
        ? { grade: curSc.grade }
        : {};
      var baseDef = cs.getDefaultCutoff(curSt, refOpt);
      var playMonth = (typeof baseDef.nowMonth === "number" && baseDef.nowMonth >= 1 && baseDef.nowMonth <= 12)
        ? baseDef.nowMonth
        : ((new Date()).getMonth() + 1);
      sess.defaultCutoff = baseDef;
      if (sess.swapCount === 0) {
        var unlearned = curSc ? (curSc.absMonth > baseDef.absMonth) : true;
        if (baseDef.clampedMin) {
          return {
            mode: "at_min_alt",
            isUnlearned: unlearned,
            targetAbs: 0,
            targetInfo: baseDef,
            skippedSummer: false,
            atMin: true,
            btnText: "\uD83D\uDD04 小1・4月の別の問題に変更する",
            subText: "現在" + playMonth + "月プレイ中（基準：" + baseDef.nowGrade + "）／最も早い時期（小1・4月）の範囲です。同範囲の別問題に差し替えできます。"
          };
        }
        if (unlearned) {
          return {
            mode: "to_default",
            isUnlearned: true,
            targetAbs: baseDef.absMonth,
            targetInfo: baseDef,
            skippedSummer: false,
            atMin: (baseDef.absMonth === 0),
            btnText: "\uD83D\uDD04 まだ習ってない → 学習済みに変更（" + baseDef.displayLabel + "）",
            subText: "現在" + playMonth + "月プレイ中（基準：" + baseDef.nowGrade + "）／プレイ月の1つ前（" + baseDef.displayLabel + "）を目安に差し替えます。"
          };
        }
        return {
          mode: "to_default",
          isUnlearned: false,
          targetAbs: baseDef.absMonth,
          targetInfo: baseDef,
          skippedSummer: false,
          atMin: (baseDef.absMonth === 0),
          btnText: "\uD83D\uDD04 まだ習ってない → もう1つ前の月へ（" + baseDef.displayLabel + "）",
          subText: "現在" + playMonth + "月プレイ中（基準：" + baseDef.nowGrade + "）／1つ前の月（" + baseDef.displayLabel + "）の範囲に差し替えます" + (curSc ? "（この問題の目安：" + curSc.label + "）" : "") + "。さらに押すと1か月ずつ前へ戻せます。"
        };
      }
      var curCut = (typeof sess.activeCutoffAbs === "number") ? sess.activeCutoffAbs : baseDef.absMonth;
      if (curCut <= 0) {
        var minInfo = cs.fromAbsMonth(0);
        return {
          mode: "at_min_alt",
          isUnlearned: false,
          targetAbs: 0,
          targetInfo: minInfo,
          skippedSummer: false,
          atMin: true,
          btnText: "\uD83D\uDD04 小1・4月の別の問題に変更する（最古範囲）",
          subText: "これ以上前の月（小1・4月より前）はありません。同範囲の別問題を出題できます。"
        };
      }
      var back = cs.stepBackCutoff(curCut, { skipAugust: true });
      return {
        mode: "step_back",
        isUnlearned: false,
        targetAbs: back.absMonth,
        targetInfo: back,
        skippedSummer: !!back.skippedSummer,
        atMin: !!back.reachedMin,
        btnText: "\uD83D\uDD04 まだ習ってない → もう1つ前の月へ（" + back.label + "まで）",
        subText: "現在の範囲：" + sess.activeCutoffLabel + "（差替 " + sess.swapCount + "回目）" + (back.skippedSummer ? "／※夏休み8月は自動スキップ" : "")
      };
    };

    sess.swap = function() {
      var cs = getCS();
      var h9 = window.SL && window.SL.HiramekiV9;
      if (!cs || !h9 || !h9.pickQuizByUnit) return null;

      var act = sess.getNextAction();
      if (!act) return null;

      var curSt = getStateSafe();
      var found = cs.findLearnedUnits({
        state: curSt,
        subject: sess.subject,
        cutoffAbs: act.targetAbs,
        excludeIds: sess.excludeIds
      });

      var units = (found && Array.isArray(found.units)) ? found.units.slice() : [];
      if (units.length === 0) return null;

      var newQuiz = null;
      var chosenUnit = null;
      var tried = {};
      while (units.length > 0 && !newQuiz) {
        var pick = pickPreferredUnit(units, cs);
        if (!pick || tried[pick.id]) break;
        tried[pick.id] = true;
        units = units.filter(function(x) { return x.id !== pick.id; });
        var q = h9.pickQuizByUnit(pick, sess.tierObj);
        if (q) {
          newQuiz = q;
          chosenUnit = pick;
        }
      }
      if (!newQuiz || !chosenUnit) return null;

      if (typeof window.slEnsureChoicesShuffled === "function" && Array.isArray(newQuiz.choices)) {
        newQuiz.choices = window.slEnsureChoicesShuffled(newQuiz.choices);
      }
      newQuiz.isReview = false;
      newQuiz._v12Swapped = true;
      newQuiz._v12SwapCutoffLabel = act.targetInfo.label + "まで";

      if (sess.excludeIds.indexOf(chosenUnit.id) === -1) {
        sess.excludeIds.push(chosenUnit.id);
      }
      sess.swapCount += 1;
      sess.activeCutoffAbs = act.targetAbs;
      sess.activeCutoffLabel = act.targetInfo.label + "まで";
      sess.curQuiz = newQuiz;
      sess.lastScope = found.scope;
      sess.reachedMin = (act.targetAbs <= 0);

      var chosenSc = cs.getUnitSchedule(chosenUnit.id);
      var msg = "";
      if (act.mode === "to_default") {
        msg = "✅ 1か月前「" + act.targetInfo.label + "まで」の学習済みクイズに差し替えました";
      } else if (act.mode === "at_min_alt") {
        msg = "✅ 小1・4月（最古範囲）の別の問題に差し替えました";
      } else {
        msg = "✅ もう1つ前の月「" + act.targetInfo.label + "まで」に差し替えました" + (act.skippedSummer ? "（8月スキップ）" : "");
      }
      if (chosenSc) msg += "［出題目安：" + chosenSc.label + "］";
      if (found.scope === "same_subject_prev_grade" || found.scope === "same_subject_prev_grade_reuse") {
        msg += " ※選択学年に該当がないため前学年に広げました";
      } else if (found.scope === "all_subjects_prev_grade") {
        msg += " ※同教科に該当がないため他教科の既習単元に切り替えました";
      } else if (found.scope === "earliest_fallback") {
        msg += " ※最も早い時期の単元から出題しました";
      }
      sess.lastMessage = msg;

      return { quiz: newQuiz, unit: chosenUnit, scope: found.scope, action: act, message: msg };
    };

    return sess;
  }

  function renderBadgeHtml(quiz, opts) {
    opts = opts || {};
    if (!isAllowed()) return "";
    injectStyle();
    var CS = getCS();
    if (!CS) return "";
    var sc = getQuizSchedule(quiz);
    if (!sc) return "";
    var bigCls = opts.large ? " big" : "";
    if (quiz && quiz._v12Swapped) {
      return '<span class="v12-qswap-badge is-swapped' + bigCls + '">✅ 既習差替(' + esc(sc.label) + '目安)</span>';
    }
    var def = CS.getDefaultCutoff();
    if (sc.absMonth > def.absMonth) {
      return '<span class="v12-qswap-badge is-unlearned' + bigCls + '">⚠️ 未習かも(' + esc(sc.label) + '目安)</span>';
    }
    return '<span class="v12-qswap-badge is-learned' + bigCls + '">📅 目安:' + esc(sc.label) + '</span>';
  }

  function mountBar(container, session, onSwapped) {
    if (!container || !session) return null;
    if (!isAllowed()) {
      clearSwapNode(container);
      container.style.display = "none";
      return null;
    }
    var act = session.getNextAction();
    if (!act) {
      clearSwapNode(container);
      container.style.display = "none";
      return null;
    }
    injectStyle();
    container.style.display = "block";
    clearSwapNode(container);
    var bar = document.createElement("div");
    bar.className = "v12-qswap-bar" + (act.isUnlearned ? " is-unlearned" : "");
    if (session.lastMessage) {
      var noteEl = document.createElement("div");
      noteEl.className = "v12-qswap-note";
      noteEl.textContent = String(session.lastMessage);
      bar.appendChild(noteEl);
    }
    var topEl = document.createElement("div");
    topEl.className = "v12-qswap-top";
    var btnEl = document.createElement("button");
    btnEl.type = "button";
    btnEl.className = "v12-qswap-btn";
    btnEl.setAttribute("data-v12-qswap-btn", "1");
    btnEl.textContent = String(act.btnText || "");
    topEl.appendChild(btnEl);
    bar.appendChild(topEl);
    var subEl = document.createElement("div");
    subEl.className = "v12-qswap-sub";
    subEl.textContent = String(act.subText || "");
    bar.appendChild(subEl);
    container.appendChild(bar);

    var btn = container.querySelector('[data-v12-qswap-btn="1"]');
    if (btn) {
      btn.addEventListener("click", function() {
        if (btn.disabled) return;
        btn.disabled = true;
        var res = session.swap();
        if (!res) {
          btn.textContent = "これ以上差し替えできる問題がありません";
          if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("wrong");
          return;
        }
        if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("cursor");
        if (typeof onSwapped === "function") onSwapped(res, session);
      });
    }
    return btn;
  }

  function disableIn(rootEl) {
    if (!rootEl) return;
    var bars = rootEl.querySelectorAll(".v12-qswap-bar");
    for (var i = 0; i < bars.length; i++) bars[i].classList.add("is-disabled");
    var btns = rootEl.querySelectorAll("[data-v12-qswap-btn]");
    for (var j = 0; j < btns.length; j++) btns[j].disabled = true;
  }

  window.SL.QuizSwap = {
    version: "v12-learned-quiz-swap-1.0",
    ALLOWED_DIFFS: ["easy", "normal", "hard"],
    isAllowed: isAllowed,
    getQuizSchedule: getQuizSchedule,
    createSession: createSession,
    renderBadgeHtml: renderBadgeHtml,
    mountBar: mountBar,
    disableIn: disableIn
  };
})();

/* V14_QSWAP_BOTTOM_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14QSwapBottom && SL.V14QSwapBottom._ver === 1) return;

  var STYLE_ID = "v14-qswap-bottom-style";
  var SWAP_BTN_RE = /^(?:🔄\s*)?(?:まだ習ってない|小1・4月の別の問題)/;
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
  var isMoving = false;
  var syncTimer = 0;
  var crossMoved = []; // { moveEl, container, origParent }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "[data-v14-qswap-moved='1']{margin-top:12px!important;margin-bottom:4px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;}",
      "[data-v14-qswap-moved='1'][data-v14-qswap-flexcol='1']{order:999!important;}",
      "[data-v14-qswap-moved='1'][data-v14-qswap-grid='1']{grid-column:1 / -1!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (err) { logSwapDiag("dom", err); }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isConnectedNode(el) {
    if (!el) return false;
    if (typeof el.isConnected === "boolean") return el.isConnected;
    return isInside(el, document.body);
  }

  function isPartyWrapper(el) {
    if (!el) return false;
    var t = String(el.textContent || "");
    return /HP\s*\d+\s*\/\s*\d+/.test(t) && /MP\s*\d+\s*\/\s*\d+/.test(t) && /ひP/.test(t);
  }

  function isForbiddenContainer(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el === document.body || el === document.documentElement) return true;
    if (el.tagName === "BODY" || el.tagName === "HTML" || el.tagName === "HEADER" || el.tagName === "NAV") return true;
    if (el.id && FORBIDDEN_IDS[el.id]) return true;
    if (el.querySelector && el.querySelector("#game-canvas")) return true;
    if (isPartyWrapper(el)) return true;
    return false;
  }

  function countContentChildren(el) {
    var kids = (el && el.children) || [];
    var cnt = 0;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (!k || k.nodeType !== 1) continue;
      if (k.tagName === "STYLE" || k.tagName === "SCRIPT") continue;
      cnt++;
    }
    return cnt;
  }

  function isLastContentChild(container, node) {
    var kids = (container && container.children) || [];
    for (var i = kids.length - 1; i >= 0; i--) {
      var k = kids[i];
      if (!k || k.nodeType !== 1) continue;
      if (k.tagName === "STYLE" || k.tagName === "SCRIPT") continue;
      return k === node;
    }
    return false;
  }

  function hasChoicesOutside(container, excludeNode) {
    if (!container || !container.querySelectorAll) return false;
    var tdNodes = container.querySelectorAll(".v14-td-host, .v14-td-wrap");
    for (var i = 0; i < tdNodes.length; i++) {
      if (!isInside(tdNodes[i], excludeNode)) return true;
    }
    var btns = container.querySelectorAll("button");
    var cnt = 0;
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (!b || isInside(b, excludeNode)) continue;
      if (b.closest && b.closest(".v12-qswap-bar,#v14-tts-pill,#v14-tts-hud")) continue;
      var bt = String(b.textContent || "").replace(/\s+/g, " ").trim();
      if (!bt || /^[×xX✕✖]$/.test(bt) || SWAP_BTN_RE.test(bt)) continue;
      cnt++;
      if (cnt >= 2) return true;
    }
    return false;
  }

  function findSwapBars() {
    if (!document.body || !document.querySelectorAll) return [];
    var out = [];
    var direct = document.querySelectorAll(".v12-qswap-bar");
    for (var i = 0; i < direct.length; i++) {
      if (direct[i] && out.indexOf(direct[i]) === -1) out.push(direct[i]);
    }

    // クラス名が異なる場合のフォールバック検出
    var btns = document.querySelectorAll("button");
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (!b) continue;
      var already = false;
      for (var k = 0; k < out.length; k++) {
        if (isInside(b, out[k])) { already = true; break; }
      }
      if (already) continue;
      var bt = String(b.textContent || "").replace(/\s+/g, " ").trim();
      if (!SWAP_BTN_RE.test(bt)) continue;

      var box = b.parentElement;
      for (var d = 0; d < 2 && box && !isForbiddenContainer(box); d++) {
        if (box.querySelector && box.querySelector(".v14-td-host,.v14-td-wrap,input,textarea,select")) break;
        var bCount = box.querySelectorAll ? box.querySelectorAll("button").length : 0;
        var len = String(box.textContent || "").replace(/\s+/g, " ").trim().length;
        if (bCount > 2 || len > 260) break;
        var up = box.parentElement;
        if (up && !isForbiddenContainer(up)) {
          var upBtns = up.querySelectorAll ? up.querySelectorAll("button").length : 0;
          var upLen = String(up.textContent || "").replace(/\s+/g, " ").trim().length;
          if (upBtns <= 2 && upLen <= 260 && !(up.querySelector && up.querySelector(".v14-td-host,.v14-td-wrap,input,textarea,select"))) {
            box = up;
            continue;
          }
        }
        break;
      }
      if (box && !isForbiddenContainer(box) && out.indexOf(box) === -1) {
        out.push(box);
      }
    }
    return out;
  }

  function resolveMoveTarget(bar) {
    var parent = bar && bar.parentElement;
    if (!parent || isForbiddenContainer(parent)) return null;

    // 1) 同じ親に選択肢／タブドリUIがある（最も安全）
    if (hasChoicesOutside(parent, bar)) {
      return { container: parent, moveEl: bar, crossParent: false, origParent: parent };
    }

    // 2) bar が単一子要素のラッパー(slot)内にある場合はラッパーごと移動
    var sole = bar;
    for (var s = 0; s < 3; s++) {
      var sp = sole.parentElement;
      if (!sp || isForbiddenContainer(sp)) break;
      if (countContentChildren(sp) !== 1) break;
      var gp = sp.parentElement;
      if (!gp || isForbiddenContainer(gp)) break;
      sole = sp;
      if (hasChoicesOutside(gp, sole)) {
        return { container: gp, moveEl: sole, crossParent: false, origParent: gp };
      }
    }

    // 3) 問題文等と別ラッパーに同居している場合は共通親コンテナの末尾へ移動
    var cur = sole.parentElement;
    for (var d = 0; d < 3 && cur; d++) {
      var up = cur.parentElement;
      if (!up || isForbiddenContainer(up)) break;
      if (hasChoicesOutside(up, cur)) {
        return { container: up, moveEl: sole, crossParent: true, origParent: sole.parentElement };
      }
      cur = up;
    }
    return null;
  }

  function applyLayoutAttrs(container, moveEl) {
    if (!moveEl || !moveEl.setAttribute) return;
    moveEl.setAttribute("data-v14-qswap-moved", "1");
    var isFlexCol = false;
    var isGrid = false;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(container) : null;
      if (cs) {
        var disp = String(cs.display || "");
        var dir = String(cs.flexDirection || "");
        if ((disp === "flex" || disp === "inline-flex") && (dir === "column" || dir === "column-reverse")) {
          isFlexCol = (dir === "column");
        } else if (disp === "grid" || disp === "inline-grid") {
          isGrid = true;
        }
      }
    } catch (err) { logSwapDiag("dom", err); }
    if (isFlexCol) moveEl.setAttribute("data-v14-qswap-flexcol", "1");
    else if (moveEl.removeAttribute) moveEl.removeAttribute("data-v14-qswap-flexcol");
    if (isGrid) moveEl.setAttribute("data-v14-qswap-grid", "1");
    else if (moveEl.removeAttribute) moveEl.removeAttribute("data-v14-qswap-grid");
  }

  function cleanupOrphans() {
    for (var i = crossMoved.length - 1; i >= 0; i--) {
      var rec = crossMoved[i];
      if (!rec.moveEl || !isConnectedNode(rec.moveEl)) {
        crossMoved.splice(i, 1);
        continue;
      }
      if (rec.origParent && !isConnectedNode(rec.origParent)) {
        if (rec.moveEl.parentNode && rec.moveEl.parentNode.removeChild) {
          try { rec.moveEl.parentNode.removeChild(rec.moveEl); } catch (err) { logSwapDiag("dom", err); }
        }
        crossMoved.splice(i, 1);
      }
    }
  }

  function removeStaleCrossSibling(container, origParent, newMoveEl) {
    for (var i = crossMoved.length - 1; i >= 0; i--) {
      var rec = crossMoved[i];
      if (rec.container === container && rec.origParent === origParent && rec.moveEl !== newMoveEl) {
        if (rec.moveEl && rec.moveEl.parentNode && rec.moveEl.parentNode.removeChild) {
          try { rec.moveEl.parentNode.removeChild(rec.moveEl); } catch (err) { logSwapDiag("dom", err); }
        }
        crossMoved.splice(i, 1);
      }
    }
  }

  function sync() {
    if (isMoving || !document.body) return 0;
    isMoving = true;
    var moved = 0;
    try {
      injectStyle();
      cleanupOrphans();
      var bars = findSwapBars();
      for (var i = 0; i < bars.length; i++) {
        var bar = bars[i];
        if (!bar || !isConnectedNode(bar)) continue;
        var tgt = resolveMoveTarget(bar);
        if (!tgt || !tgt.container || !tgt.moveEl) continue;

        if (tgt.crossParent) {
          removeStaleCrossSibling(tgt.container, tgt.origParent, tgt.moveEl);
        }

        var needDomMove = (tgt.moveEl.parentElement !== tgt.container) || !isLastContentChild(tgt.container, tgt.moveEl);
        if (needDomMove) {
          tgt.container.appendChild(tgt.moveEl);
          moved++;
        }
        if (tgt.crossParent) {
          var exists = false;
          for (var m = 0; m < crossMoved.length; m++) {
            if (crossMoved[m].moveEl === tgt.moveEl) { exists = true; break; }
          }
          if (!exists) {
            crossMoved.push({ moveEl: tgt.moveEl, container: tgt.container, origParent: tgt.origParent });
          }
        }
        applyLayoutAttrs(tgt.container, tgt.moveEl);
      }
    } finally {
      isMoving = false;
    }
    return moved;
  }

  function schedSync(ms) {
    if (isMoving || syncTimer) return;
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
        if (!isMoving) schedSync(20);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if (document.addEventListener) {
      document.addEventListener("click", function (ev) {
        var t = ev && ev.target;
        var btn = t && t.closest ? t.closest("button") : null;
        if (!btn) return;
        var isSwap = (btn.classList && btn.classList.contains("v12-qswap-btn")) ||
          SWAP_BTN_RE.test(String(btn.textContent || "").replace(/\s+/g, " ").trim());
        if (isSwap) {
          var t1 = setTimeout(sync, 25);
          var t2 = setTimeout(sync, 120);
          if (t1 && t1.unref) t1.unref();
          if (t2 && t2.unref) t2.unref();
        }
      }, true);
    }
  }

  SL.V14QSwapBottom = {
    _ver: 1,
    sync: sync
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_QSWAP_BOTTOM_END */
