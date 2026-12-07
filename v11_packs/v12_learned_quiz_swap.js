// v12 Learned Quiz Swap Plugin (学習済みクイズ差し替えボタン)
// 対象難易度: easy(やさしい) / normal(ふつう) / hard(むずかしい) ※master(ちえの極み)は非表示
// プレイ月の1か月前までの推定既習単元へ差し替え、さらに押すと1か月ずつ前へ巻き戻す（8月自動スキップ・前学年接続）
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12LearnedQuizSwapLoaded) return;
  window.SL._v12LearnedQuizSwapLoaded = true;

  var ALLOWED_DIFFS = { easy: true, normal: true, hard: true };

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
      container.innerHTML = "";
      container.style.display = "none";
      return null;
    }
    var act = session.getNextAction();
    if (!act) {
      container.innerHTML = "";
      container.style.display = "none";
      return null;
    }
    injectStyle();
    container.style.display = "block";
    container.innerHTML =
      '<div class="v12-qswap-bar' + (act.isUnlearned ? ' is-unlearned' : '') + '">' +
        (session.lastMessage ? '<div class="v12-qswap-note">' + esc(session.lastMessage) + '</div>' : '') +
        '<div class="v12-qswap-top">' +
          '<button type="button" class="v12-qswap-btn" data-v12-qswap-btn="1">' + esc(act.btnText) + '</button>' +
        '</div>' +
        '<div class="v12-qswap-sub">' + esc(act.subText) + '</div>' +
      '</div>';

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
