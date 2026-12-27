/* v14_student_quiz.js */
(function(){
  var SL = window.SL = window.SL || {};
  var DROP_RX = /(学習指導要領|指導案|評価規準|観点別評価|ルーブリック|校内研修|保護者対応|学級経営|教員採用|教採|校務分掌|児童に理解させ|生徒に身に付けさせ|指導上の留意点|本単元の指導|発問の工夫|板書計画|単元\d+\s*を学んだあと|中心として身に付ける具体的な知識|教員向け|教師向け|先生向け|教員用|教師用)/;
  var DROP_EX = /(指導案|評価規準|校内研修|教員採用|保護者対応|指導上の留意点|学習指導要領|指導要領|資質・能力|見方・考え方|育成する)/;
  var EXTRA_TEACHER_RX = /(?:見方・考え方|資質・能力|学習指導要領|指導要領|活動を通して[、,]?どんなよさ|学習を通して身に付けた|育成する|指導上|評価規準|観点別評価|単元を通して|取り組みのねらい|とりくみのねらい|ねらいは(?:どれ|なん|何)|本単元|授業づくり|指導目標|教育課程|指導事項)/;
  var REPS = [
    [/この単元のねらい/g,"ここで身につく力"],[/単元のねらい/g,"学びのめあて"],
    [/統合的な理解/g,"つながりの理解"],[/総合的な発揮/g,"学びを生かす力"],
    [/知識・技能/g,"知識やわざ"],[/思考・判断・表現/g,"考えて伝える力"],
    [/主体的に学習に取り組む態度/g,"進んで学ぶ姿勢"],[/資質・能力/g,"大切な力"],
    [/協働的な学び/g,"みんなで助け合う学び"],[/個別最適な学び/g,"自分に合った学び"],
    [/主体的・対話的で深い学び/g,"進んで話し合い深める学び"],
    [/板書/g,"黒板のまとめ"],[/教職員/g,"学校の先生たち"],
    [/審議まとめ/g,"学びのガイド"],[/本単元/g,"この単元"]
  ];
  function cleanText(s){
    var t = String(s == null ? "" : s);
    for (var i = 0; i < REPS.length; i++) t = t.replace(REPS[i][0], REPS[i][1]);
    return t;
  }
  function cleanArr(a){
    var o = []; if (!Array.isArray(a)) return o;
    for (var i = 0; i < a.length; i++) o.push(cleanText(a[i]));
    return o;
  }
  function isTeacherRow(q, c, e){
    var qs = String(q || ""), es = String(e || ""), cs = Array.isArray(c) ? c.join(" ") : "";
    if (DROP_RX.test(qs) || EXTRA_TEACHER_RX.test(qs)) return true;
    if (DROP_EX.test(es) || EXTRA_TEACHER_RX.test(es)) return true;
    if (cs && (DROP_RX.test(cs) || EXTRA_TEACHER_RX.test(cs))) return true;
    return false;
  }
  function shuf(a){
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = b[i]; b[i] = b[j]; b[j] = tmp;
    }
    return b;
  }
  var _pool = null, _byS = null, _byP = null, _byU = null, _poolSig = "";
  function buildPool(force){
    if (SL.QuizPackLoader && typeof SL.QuizPackLoader.ensureAllLoadedSync === "function") {
      try { SL.QuizPackLoader.ensureAllLoadedSync(); } catch (_) { void _; }
    }
    var _v11Len = Array.isArray(SL.V11_PACKS) ? SL.V11_PACKS.length : 0;
    var _v10Len = Array.isArray(SL.QUIZ_PACKS) ? SL.QUIZ_PACKS.length : 0;
    var _sig = _v11Len + ":" + _v10Len;
    if (_pool && !force && _pool.length && _poolSig === _sig) return;
    _poolSig = _sig;
    _pool = []; _byS = {}; _byP = {}; _byU = {};
    function add(u, t, q, c, a, e){
      if (!q || !Array.isArray(c) || c.length < 2 || isTeacherRow(q, c, e)) return;
      var uo = (SL.DB && SL.DB.getById) ? SL.DB.getById(Number(u)) : null;
      var ai = (typeof a === "number" && a >= 0 && a < c.length) ? a : 0;
      var it = { u: Number(u), t: t || 1, q: cleanText(q), c: cleanArr(c), a: ai, e: cleanText(e || ""), uo: uo };
      _pool.push(it);
      (_byU[it.u] = _byU[it.u] || []).push(it);
      if (uo && uo.subject) (_byS[uo.subject] = _byS[uo.subject] || []).push(it);
      if (uo && uo.pattern) (_byP[uo.pattern] = _byP[uo.pattern] || []).push(it);
    }
    var v11 = SL.V11_PACKS || [], v10 = SL.QUIZ_PACKS || [];
    for (var p = 0; p < v11.length; p++) {
      var a1 = v11[p]; if (!Array.isArray(a1)) continue;
      for (var i = 0; i < a1.length; i++) {
        var r = a1[i]; if (Array.isArray(r) && r.length >= 5) add(r[0], r[1], r[2], r[3], (typeof r[5] === "number" ? r[5] : 0), r[4]);
      }
    }
    for (var p2 = 0; p2 < v10.length; p2++) {
      var a2 = v10[p2]; if (!Array.isArray(a2)) continue;
      for (var i2 = 0; i2 < a2.length; i2++) {
        var r2 = a2[i2]; if (r2 && r2.u && !_byU[r2.u]) add(r2.u, r2.d || 1, r2.q, r2.c, r2.a || 0, r2.e || "");
      }
    }
  }
  function gradeOk(uo){
    var st = SL.State && SL.State.get ? SL.State.get() : null;
    var gs = st && Array.isArray(st.quizGrades) ? st.quizGrades : null;
    if (!gs || !gs.length || !uo) return true;
    var h9 = SL.HiramekiV9;
    if (h9 && h9.getUnitGrades) {
      var ug = h9.getUnitGrades(uo) || [];
      for (var i = 0; i < ug.length; i++) if (gs.indexOf(ug[i]) !== -1) return true;
      return false;
    }
    return gs.indexOf(uo.grade) !== -1;
  }
  function pickFrom(list, reqT, chkG){
    if (!list || !list.length) return null;
    var cs = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (chkG && !gradeOk(it.uo)) continue;
      if (reqT && it.t !== reqT) continue;
      cs.push(it);
    }
    return cs.length ? cs[Math.floor(Math.random() * cs.length)] : null;
  }
  function pickConcrete(unit, reqT){
    buildPool(); if (!_pool.length) return null;
    var r = null;
    if (unit && unit.id) r = pickFrom(_byU[unit.id], reqT, false) || pickFrom(_byU[unit.id], 0, false);
    if (!r && unit && unit.subject) {
      var sl = _byS[unit.subject];
      r = pickFrom(sl, reqT, true) || pickFrom(sl, 0, true) || pickFrom(sl, reqT, false) || pickFrom(sl, 0, false);
    }
    if (!r && unit && unit.pattern) {
      var pl = _byP[unit.pattern];
      r = pickFrom(pl, reqT, true) || pickFrom(pl, 0, true) || pickFrom(pl, 0, false);
    }
    return r || pickFrom(_pool, reqT, true) || pickFrom(_pool, 0, true) || _pool[Math.floor(Math.random() * _pool.length)];
  }
  SL.V14Quiz = {
    cleanText: cleanText, cleanArr: cleanArr, isTeacherRow: isTeacherRow,
    sanitizeObj: function(o){
      return o ? { u: o.u, t: o.t || o.d || 1, d: o.d || o.t || 1, q: cleanText(o.q), c: cleanArr(o.c), a: Number(o.a || 0), e: cleanText(o.e || "") } : o;
    },
    pickFallbackConcrete: function(unit, reqT, meta){
      var r = pickConcrete(unit, reqT); if (!r) return null;
      var uo = r.uo || unit, ch = [], m = {};
      if (meta) for (var k in meta) if (meta.hasOwnProperty(k)) m[k] = meta[k];
      if (uo) { m.unitId = uo.id; m.subject = uo.subject; m.grade = uo.grade; m.section = uo.item; }
      for (var i = 0; i < r.c.length; i++) ch.push({ text: r.c[i], correct: i === r.a });
      return { unit: uo, meta: m, isConcrete: true, diff: r.t || 1, question: r.q, explain: r.e, choices: shuf(ch) };
    },
    generate: function(targetItem, diffOverride){
      var dId = diffOverride || (SL.State && SL.State.getDifficultyId ? SL.State.getDifficultyId() : "normal");
      var wt = dId === "easy" ? 1 : (dId === "normal" ? 2 : (dId === "hard" ? 3 : 4));
      var r = pickConcrete(targetItem, wt); if (!r) return null;
      var uo = r.uo || targetItem || (SL.DB && SL.DB.random ? SL.DB.random() : { id: r.u, subject: "学習", grade: "", item: "" });
      var nd = dId === "easy" ? 1 : (dId === "normal" ? 2 : 3);
      var rt = r.c[r.a] || r.c[0], ds = [];
      for (var i = 0; i < r.c.length; i++) if (i !== r.a) ds.push(r.c[i]);
      ds = shuf(ds).slice(0, nd);
      var strictG = (SL.HiramekiV9 && SL.HiramekiV9.getUnitGrades && uo) ? ((SL.HiramekiV9.getUnitGrades(uo)[0]) || uo.grade || "") : (uo && uo.grade || "");
      var stdLine = "";
      if (SL.HiramekiV9 && SL.HiramekiV9.getPublicCriterionGuideForQuiz && uo) {
        var cg = SL.HiramekiV9.getPublicCriterionGuideForQuiz(uo, { tier: r.t || wt || 1 });
        if (cg && cg.text) stdLine = "\n🎯【" + cg.gradeLabel + "の学び】" + cg.text;
      }
      var exp = (r.e || ("せいかいは「" + rt + "」だよ。")) + stdLine;
      var ch = [{ text: rt, full: rt + "\n【かいせつ】" + exp, correct: true, item: uo }];
      for (var d = 0; d < ds.length; d++) ch.push({ text: ds[d], full: ds[d], correct: false, item: uo });
      return {
        target: uo, mode: "student", diffId: dId,
        prompt: "【" + (uo.subject || "クイズ") + (strictG ? "／" + strictG : "") + "】\n" + r.q,
        explain: "【せいかい】" + rt + "\n" + exp, choices: shuf(ch)
      };
    },
    rebuild: function(){ buildPool(true); }
  };
  if (SL.HiramekiV9 && SL.HiramekiV9.rebuildQuizIndex) {
    try { SL.HiramekiV9.rebuildQuizIndex(true); } catch (e) { void e; }
  }
})();
