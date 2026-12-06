// v12 Annual Curriculum Schedule Module (一般的な年間指導計画に基づく履修月推定・判定)
// Maps all 1,027 units (小1〜中3) onto standard Japanese academic-year months (4月〜3月, skipping Aug).
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12CurriculumScheduleLoaded) return;
  window.SL._v12CurriculumScheduleLoaded = true;

  var ALL_GRADES = ["小1","小2","小3","小4","小5","小6","中1","中2","中3"];
  var ACAD_MONTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  // 夏休み(8月)・学年末まとめ中心の3月を除いた標準10か月配当
  var TEACH_MONTHS = [4, 5, 6, 7, 9, 10, 11, 12, 1, 2];

  var _cache = null;
  var _cacheTotal = -1;
  var _overrideMonth = null; // 動作確認用（1〜12、通常はnullで端末の現在月を使用）

  function toAcadIndex(month) {
    var m = Number(month);
    if (!(m >= 1 && m <= 12)) m = 4;
    return m >= 4 ? (m - 4) : (m + 8);
  }

  function fromAcadIndex(idx) {
    var k = ((Math.floor(Number(idx) || 0) % 12) + 12) % 12;
    return ACAD_MONTHS[k];
  }

  function gradeToIndex(grade) {
    if (typeof grade === "number") {
      return Math.max(0, Math.min(ALL_GRADES.length - 1, Math.floor(grade)));
    }
    var i = ALL_GRADES.indexOf(String(grade || ""));
    return i === -1 ? -1 : i;
  }

  function monthToTerm(month) {
    var m = Number(month);
    if (m >= 4 && m <= 8) return 1;
    if (m >= 9 && m <= 12) return 2;
    return 3;
  }

  function toAbsMonth(gradeOrIdx, month) {
    var gi = gradeToIndex(gradeOrIdx);
    if (gi < 0) gi = 0;
    return gi * 12 + toAcadIndex(month);
  }

  function fromAbsMonth(abs) {
    var maxAbs = ALL_GRADES.length * 12 - 1; // 107 = 中3・3月
    var v = Math.max(0, Math.min(maxAbs, Math.floor(Number(abs) || 0)));
    var gi = Math.floor(v / 12);
    var ai = v % 12;
    var g = ALL_GRADES[gi];
    var m = ACAD_MONTHS[ai];
    return {
      absMonth: v,
      gradeIdx: gi,
      grade: g,
      acadIdx: ai,
      month: m,
      term: monthToTerm(m),
      label: g + "・" + m + "月"
    };
  }

  function getCurrentCalendarMonth() {
    if (_overrideMonth !== null && _overrideMonth >= 1 && _overrideMonth <= 12) {
      return _overrideMonth;
    }
    try { return (new Date()).getMonth() + 1; } catch (e) { return 4; }
  }

  function setOverrideMonth(m) {
    if (m == null || m === "") { _overrideMonth = null; return null; }
    var n = Math.floor(Number(m));
    if (n >= 1 && n <= 12) _overrideMonth = n;
    return _overrideMonth;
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

  // 「やさしい(easy)」「ふつう(normal)」「むずかしい(hard)」のみ差し替えボタン許可
  function isAllowedDifficulty(st) {
    var d = getDifficultyId(st);
    return d === "easy" || d === "normal" || d === "hard";
  }

  // 基準学年を決定（「先生・大人」等の場合は出題選択学年の最高学年）
  function getReferenceGrade(st) {
    var s = getStateSafe(st);
    if (s && ALL_GRADES.indexOf(s.playerGrade) !== -1) {
      return s.playerGrade;
    }
    if (s && Array.isArray(s.quizGrades) && s.quizGrades.length > 0) {
      var best = -1;
      for (var i = 0; i < s.quizGrades.length; i++) {
        var gi = ALL_GRADES.indexOf(s.quizGrades[i]);
        if (gi > best) best = gi;
      }
      if (best >= 0) return ALL_GRADES[best];
    }
    return "中1";
  }

  // プレイ中の月の「1つ前の月」を既習基準として算出
  // 例: 小5・12月 -> 小5・11月 / 中1・4月 -> 小6・3月 / 小1・4月 -> 小1・4月(下限)
  function getDefaultCutoff(st, opts) {
    opts = opts || {};
    var refGrade = (opts.grade && ALL_GRADES.indexOf(opts.grade) !== -1)
      ? opts.grade
      : getReferenceGrade(st);
    var curMonth = (opts.month >= 1 && opts.month <= 12)
      ? Math.floor(opts.month)
      : getCurrentCalendarMonth();
    var nowAbs = toAbsMonth(refGrade, curMonth);
    var targetAbs = nowAbs - 1;
    var clampedMin = false;
    if (targetAbs < 0) { targetAbs = 0; clampedMin = true; }
    var info = fromAbsMonth(targetAbs);
    info.nowAbs = nowAbs;
    info.nowGrade = refGrade;
    info.nowMonth = curMonth;
    info.clampedMin = clampedMin;
    info.isSummer = (info.month === 8);
    info.displayLabel = info.isSummer
      ? (info.grade + "・8月（実質7月まで）")
      : (info.label + "まで");
    return info;
  }

  // もう1つ前の月へ後退（夏休み8月に重なった場合は実質同一範囲になるのを防ぐため自動スキップ）
  function stepBackCutoff(currentAbs, opts) {
    opts = opts || {};
    var cur = Math.max(0, Math.floor(Number(currentAbs) || 0));
    if (cur <= 0) {
      var minInfo = fromAbsMonth(0);
      minInfo.reachedMin = true;
      minInfo.skippedSummer = false;
      minInfo.displayLabel = minInfo.label + "（これ以上前なし）";
      return minInfo;
    }
    var curInfo = fromAbsMonth(cur);
    var next = cur - 1;
    var skippedSummer = false;
    if (opts.skipAugust !== false) {
      if (curInfo.month === 8 && next > 0) {
        next = next - 1;
        skippedSummer = true;
      } else if (fromAbsMonth(next).month === 8 && next > 0) {
        next = next - 1;
        skippedSummer = true;
      }
    }
    if (next < 0) next = 0;
    var out = fromAbsMonth(next);
    out.reachedMin = (next === 0);
    out.skippedSummer = skippedSummer;
    out.displayLabel = out.label + "まで" + (skippedSummer ? "（夏休み除く）" : "");
    return out;
  }

  function distribute(idx, total, months) {
    var arr = months || TEACH_MONTHS;
    if (total <= 1) return arr[0];
    var pos = Math.round((idx / (total - 1)) * (arr.length - 1));
    return arr[Math.max(0, Math.min(arr.length - 1, pos))];
  }

  function applySeasonalOverride(u, g, m) {
    var sub = u.subject || "";
    var itm = String(u.item || "");

    if (sub === "体育・保健体育") {
      if (/水に慣れる|浮く・もぐる|浮く・泳ぐ|クロール|平泳ぎ|背泳ぎ|バタフライ|着衣泳|安全確保につながる運動/.test(itm)) {
        return { g: g, m: (/安全確保|着衣泳|バタフライ|背泳ぎ/.test(itm) ? 7 : 6), reason: "season" };
      }
      if (itm.indexOf("体ほぐし") !== -1) return { g: g, m: 4, reason: "season" };
      if (/かけっこ|短距離走/.test(itm)) return { g: g, m: 5, reason: "season" };
      if (/表現遊び|リズム遊び|表現・リズムダンス/.test(itm)) return { g: g, m: 9, reason: "season" };
      if (/持久走|長距離走/.test(itm)) return { g: g, m: 12, reason: "season" };
    } else if (sub === "音楽") {
      if (/『さんぽ』|『春がきた』|『春の小川』|『さくらさくら』|『おぼろ月夜』|『花』|『花の街』|『春に』|より「春」/.test(itm)) {
        return { g: g, m: 4, reason: "season" };
      }
      if (/『こいのぼり』|『ひらいたひらいた』/.test(itm)) return { g: g, m: 5, reason: "season" };
      if (itm.indexOf("『かたつむり』") !== -1) return { g: g, m: 6, reason: "season" };
      if (/『うみ』|『われは海の子』|『浜辺の歌』|『夏の思い出』/.test(itm)) return { g: g, m: 7, reason: "season" };
      if (/『虫のこえ』|『赤とんぼ』/.test(itm)) return { g: g, m: 9, reason: "season" };
      if (itm.indexOf("『もみじ』") !== -1) return { g: g, m: 10, reason: "season" };
      if (/『冬げしき』|『春の海』|『スキーの歌』/.test(itm)) return { g: g, m: 1, reason: "season" };
      if (/『早春賦』|『旅立ちの日に』|『大地讃頌』/.test(itm)) return { g: g, m: 2, reason: "season" };
    } else if (sub === "生活") {
      if (/がっこう だいすき|1ねんせいを あんない/.test(itm)) return { g: g, m: 4, reason: "season" };
      if (itm.indexOf("がっこう たんけん") !== -1) return { g: g, m: 5, reason: "season" };
      if (/あさがおを そだてよう|やさいを そだてよう/.test(itm)) return { g: g, m: 6, reason: "season" };
      if (/なつが やってきた|なつを たのしもう/.test(itm)) return { g: g, m: 7, reason: "season" };
      if (itm.indexOf("あきを みつけよう") !== -1) return { g: g, m: 10, reason: "season" };
      if (/あきのおもちゃ|あきまつり/.test(itm)) return { g: g, m: 11, reason: "season" };
      if (/ふゆを たのしもう|むかしあそび/.test(itm)) return { g: g, m: 1, reason: "season" };
      if (/もうすぐ 2ねんせい|あしたへ ジャンプ/.test(itm)) return { g: g, m: 2, reason: "season" };
    } else if (sub === "国語") {
      var kmap = [
        ["『どうぞ よろしく』", 4], ["『はなのみち』", 5], ["『くちばし』", 6],
        ["『おおきなかぶ』", 6], ["『うみのかくれんぼ』", 9], ["『くじらぐも』", 10],
        ["『じどう車くらべ』", 11], ["『たぬきの糸車』", 1], ["『ずうっと、ずっと、大すきだよ』", 2],
        ["『ふきのとう』", 4], ["『スイミー』", 6], ["『お手紙』", 10], ["『スーホの白い馬』", 2],
        ["『ちいちゃんのかげおくり』", 10], ["『もちもちの木』", 1],
        ["『春のうた』", 4], ["『一つの花』", 6], ["『ごんぎつね』", 10],
        ["『注文の多い料理店』", 11], ["『大造じいさんとガン』", 1],
        ["『帰り道』", 4], ["『やまなし』", 10], ["『海の命』", 2],
        ["『少年の日の思い出』", 2], ["『盆土産』", 9], ["『走れメロス』", 1],
        ["『春に』", 4], ["『握手』", 5], ["『故郷』", 11]
      ];
      for (var i = 0; i < kmap.length; i++) {
        if (itm.indexOf(kmap[i][0]) !== -1) return { g: g, m: kmap[i][1], reason: "textbook" };
      }
    }
    return { g: g, m: m, reason: "order" };
  }

  function ensureCache() {
    var DB = window.SL.DB;
    if (!DB || !DB.total || !DB.getByIndex) return {};
    var total = DB.total();
    if (_cache && _cacheTotal === total) return _cache;

    var map = {};
    var groups = {};
    var keys = [];
    for (var i = 0; i < total; i++) {
      var u = DB.getByIndex(i);
      if (!u) continue;
      var gk = u.subject + "||" + u.grade;
      if (!groups[gk]) { groups[gk] = []; keys.push(gk); }
      groups[gk].push(u);
    }

    function put(u, g, m, baseReason) {
      var ov = applySeasonalOverride(u, g, m);
      var gi = gradeToIndex(ov.g);
      if (gi < 0) gi = 0;
      map[u.id] = {
        id: u.id,
        subject: u.subject,
        rawGrade: u.grade,
        grade: ALL_GRADES[gi],
        gradeIdx: gi,
        month: ov.m,
        acadIdx: toAcadIndex(ov.m),
        term: monthToTerm(ov.m),
        absMonth: gi * 12 + toAcadIndex(ov.m),
        label: ALL_GRADES[gi] + "・" + ov.m + "月",
        reason: ov.reason === "order" ? (baseReason || "order") : ov.reason
      };
    }

    function assignList(list, g, months, reason) {
      for (var j = 0; j < list.length; j++) {
        put(list[j], g, distribute(j, list.length, months), reason);
      }
    }

    for (var k = 0; k < keys.length; k++) {
      var ulist = groups[keys[k]];
      ulist.sort(function(a, b) { return a.id - b.id; });
      var grd = ulist[0].grade;

      if (ALL_GRADES.indexOf(grd) !== -1) {
        assignList(ulist, grd, TEACH_MONTHS, "annual");
      } else if (grd === "中・地理") {
        assignList(ulist.filter(function(x) { return x.id <= 419; }), "中1", TEACH_MONTHS, "jhs_geo");
        assignList(ulist.filter(function(x) { return x.id >= 420; }), "中2", TEACH_MONTHS, "jhs_geo");
      } else if (grd === "中・歴史") {
        assignList(ulist.filter(function(x) { return x.id <= 436; }), "中1", TEACH_MONTHS, "jhs_his");
        assignList(ulist.filter(function(x) { return x.id >= 437 && x.id <= 447; }), "中2", TEACH_MONTHS, "jhs_his");
        assignList(ulist.filter(function(x) { return x.id >= 448; }), "中3", [4, 5, 6, 6, 7], "jhs_his");
      } else if (grd === "中・公民") {
        assignList(ulist, "中3", [7, 9, 10, 11, 12, 1, 2], "jhs_civ");
      } else if (grd === "中・保健") {
        assignList(ulist.filter(function(x) { return x.id <= 868; }), "中1", [5, 7, 10, 1], "jhs_hlt");
        assignList(ulist.filter(function(x) { return x.id >= 869 && x.id <= 877; }), "中2", TEACH_MONTHS, "jhs_hlt");
        assignList(ulist.filter(function(x) { return x.id >= 878; }), "中3", [5, 7, 9, 10, 11, 1], "jhs_hlt");
      } else if (grd === "中・情報・技術") {
        assignList(ulist.filter(function(x) { return x.id <= 920; }), "中1", TEACH_MONTHS, "jhs_tech");
        assignList(ulist.filter(function(x) { return x.id >= 921 && x.id <= 923; }), "中1", [9, 11, 1], "jhs_tech");
        assignList(ulist.filter(function(x) { return x.id >= 924 && x.id <= 927; }), "中2", [4, 5, 6, 7], "jhs_tech");
        assignList(ulist.filter(function(x) { return x.id >= 928 && x.id <= 936; }), "中2", [6, 7, 9, 10, 11, 12, 1, 2], "jhs_tech");
        assignList(ulist.filter(function(x) { return x.id >= 937 && x.id <= 1023; }), "中3", [4, 5, 6, 7, 9, 10, 11, 12], "jhs_tech");
        assignList(ulist.filter(function(x) { return x.id >= 1024; }), "中3", [12, 1, 1, 2], "jhs_tech");
      } else if (grd === "中・食生活" || grd === "中・衣生活") {
        var half1 = Math.floor(ulist.length / 2);
        assignList(ulist.slice(0, half1), "中1", TEACH_MONTHS, "jhs_home");
        assignList(ulist.slice(half1), "中2", TEACH_MONTHS, "jhs_home");
      } else if (grd === "中・住生活") {
        var half2 = Math.floor(ulist.length / 2);
        assignList(ulist.slice(0, half2), "中2", TEACH_MONTHS, "jhs_home");
        assignList(ulist.slice(half2), "中3", TEACH_MONTHS, "jhs_home");
      } else if (grd === "中・消費環境") {
        assignList(ulist, "中3", TEACH_MONTHS, "jhs_home");
      } else {
        var b1 = [], b2 = [], b3 = [], rem = [];
        for (var j = 0; j < ulist.length; j++) {
          var txt = (ulist[j].domain || "") + " " + (ulist[j].item || "");
          if (/1年共通教材|（1年）/.test(txt)) b1.push(ulist[j]);
          else if (/2年共通教材|（2年）/.test(txt)) b2.push(ulist[j]);
          else if (/3年共通教材|（3年）|3年間の総合/.test(txt)) b3.push(ulist[j]);
          else rem.push(ulist[j]);
        }
        var nr = Math.max(1, rem.length);
        for (var r = 0; r < rem.length; r++) {
          var tier = Math.floor((r * 3) / nr);
          if (tier === 0) b1.push(rem[r]);
          else if (tier === 1) b2.push(rem[r]);
          else b3.push(rem[r]);
        }
        assignList(b1, "中1", TEACH_MONTHS, "jhs_multi");
        assignList(b2, "中2", TEACH_MONTHS, "jhs_multi");
        assignList(b3, "中3", TEACH_MONTHS, "jhs_multi");
      }
    }

    _cache = map;
    _cacheTotal = total;
    return _cache;
  }

  function getUnitSchedule(unitOrId) {
    var uid = (unitOrId && typeof unitOrId === "object") ? Number(unitOrId.id) : Number(unitOrId);
    if (!uid) return null;
    return ensureCache()[uid] || null;
  }

  function isLearned(unitOrId, cutoffAbs) {
    var sc = getUnitSchedule(unitOrId);
    if (!sc) return true;
    return sc.absMonth <= Number(cutoffAbs);
  }

  function isLikelyUnlearned(unitOrId, st, opts) {
    var sc = getUnitSchedule(unitOrId);
    if (!sc) return false;
    return sc.absMonth > getDefaultCutoff(st, opts).absMonth;
  }

  // 指定cutoffAbs以下の既習単元候補を返す（段階フォールバック付き）
  function findLearnedUnits(opts) {
    opts = opts || {};
    var DB = window.SL.DB;
    if (!DB || !DB.filter) return { units: [], scope: "none", cutoff: fromAbsMonth(0) };

    var st = getStateSafe(opts.state);
    var cutoffAbs = (typeof opts.cutoffAbs === "number")
      ? Math.max(0, Math.floor(opts.cutoffAbs))
      : getDefaultCutoff(st).absMonth;
    var subject = opts.subject || null;
    var selectedGrades = Array.isArray(opts.selectedGrades)
      ? opts.selectedGrades
      : (st && Array.isArray(st.quizGrades) ? st.quizGrades : null);
    var exclude = {};
    if (Array.isArray(opts.excludeIds)) {
      for (var e = 0; e < opts.excludeIds.length; e++) exclude[Number(opts.excludeIds[e])] = true;
    }

    var map = ensureCache();
    var allSubj = subject ? DB.filter({ subject: subject }) : DB.filter({});

    function filterBy(pool, checkGrades, checkExclude) {
      var out = [];
      for (var i = 0; i < pool.length; i++) {
        var u = pool[i];
        var sc = map[u.id];
        if (!sc || sc.absMonth > cutoffAbs) continue;
        if (checkExclude && exclude[u.id]) continue;
        if (checkGrades && selectedGrades && selectedGrades.length > 0) {
          if (selectedGrades.indexOf(sc.grade) === -1) continue;
        }
        out.push(u);
      }
      out.sort(function(a, b) { return map[b.id].absMonth - map[a.id].absMonth; });
      return out;
    }

    var res = filterBy(allSubj, true, true);
    if (res.length > 0) return { units: res, scope: "same_subject_grade", cutoff: fromAbsMonth(cutoffAbs) };

    res = filterBy(allSubj, false, true);
    if (res.length > 0) return { units: res, scope: "same_subject_prev_grade", cutoff: fromAbsMonth(cutoffAbs) };

    if (subject) {
      res = filterBy(DB.filter({}), false, true);
      if (res.length > 0) return { units: res, scope: "all_subjects_prev_grade", cutoff: fromAbsMonth(cutoffAbs) };
    }

    res = filterBy(allSubj, true, false);
    if (res.length > 0) return { units: res, scope: "same_subject_grade_reuse", cutoff: fromAbsMonth(cutoffAbs) };

    res = filterBy(allSubj, false, false);
    if (res.length > 0) return { units: res, scope: "same_subject_prev_grade_reuse", cutoff: fromAbsMonth(cutoffAbs) };

    var fb = allSubj.length > 0 ? allSubj.slice() : DB.filter({});
    fb.sort(function(a, b) {
      return (map[a.id] ? map[a.id].absMonth : 999) - (map[b.id] ? map[b.id].absMonth : 999);
    });
    return { units: fb.slice(0, 3), scope: "earliest_fallback", cutoff: fromAbsMonth(cutoffAbs) };
  }

  function getSummary() {
    var map = ensureCache();
    var ids = Object.keys(map);
    var byGrade = {}, byMonth = {};
    for (var i = 0; i < ids.length; i++) {
      var sc = map[ids[i]];
      byGrade[sc.grade] = (byGrade[sc.grade] || 0) + 1;
      byMonth[sc.month] = (byMonth[sc.month] || 0) + 1;
    }
    return { total: ids.length, byGrade: byGrade, byMonth: byMonth, nowMonth: getCurrentCalendarMonth() };
  }

  window.SL.CurriculumSchedule = {
    version: "v12-curriculum-schedule-1.0",
    ALL_GRADES: ALL_GRADES,
    ACAD_MONTHS: ACAD_MONTHS,
    TEACH_MONTHS: TEACH_MONTHS,
    toAcadIndex: toAcadIndex,
    fromAcadIndex: fromAcadIndex,
    toAbsMonth: toAbsMonth,
    fromAbsMonth: fromAbsMonth,
    monthToTerm: monthToTerm,
    getCurrentCalendarMonth: getCurrentCalendarMonth,
    setOverrideMonth: setOverrideMonth,
    getDifficultyId: getDifficultyId,
    isAllowedDifficulty: isAllowedDifficulty,
    getReferenceGrade: getReferenceGrade,
    getDefaultCutoff: getDefaultCutoff,
    stepBackCutoff: stepBackCutoff,
    getUnitSchedule: getUnitSchedule,
    isLearned: isLearned,
    isLikelyUnlearned: isLikelyUnlearned,
    findLearnedUnits: findLearnedUnits,
    getSummary: getSummary,
    rebuildCache: function() { _cache = null; _cacheTotal = -1; return ensureCache(); }
  };
})();
