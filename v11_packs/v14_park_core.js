/* V14_PARK_CORE_START */
(function () {
  "use strict";
  function v14Clear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    if (Array.isArray(el.children) && el.children.length) el.children.length = 0;
    el.textContent = "";
  }
  function v14DecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v14AppendText(parent, txt, docRef) {
    if (!parent || !txt) return;
    var d = docRef || (parent && parent.ownerDocument) || document;
    if (d && typeof d.createTextNode === "function") {
      parent.appendChild(d.createTextNode(txt));
    } else {
      var sp = d.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v14AppendSafeHtml(root, htmlStr) {
    if (!root) return;
    var d = (root && root.ownerDocument) ? root.ownerDocument : document;
    var ALLOWED_TAGS = {
      div: 1, span: 1, small: 1, strong: 1, b: 1, i: 1, em: 1, br: 1, hr: 1, p: 1,
      button: 1, canvas: 1, input: 1, label: 1, select: 1, option: 1, optgroup: 1, textarea: 1,
      ul: 1, ol: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1, section: 1, header: 1,
      details: 1, summary: 1, table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1,
      img: 1, code: 1, pre: 1
    };
    var VOID_TAGS = { br: 1, hr: 1, img: 1, input: 1 };
    var ALLOWED_ATTRS = {
      id: 1, "class": 1, style: 1, type: 1, name: 1, value: 1, placeholder: 1, title: 1,
      "for": 1, accept: 1, rows: 1, cols: 1, maxlength: 1, min: 1, max: 1, step: 1,
      colspan: 1, rowspan: 1, autocomplete: 1,
      disabled: 1, checked: 1, readonly: 1, selected: 1, multiple: 1, required: 1, open: 1,
      width: 1, height: 1, src: 1, alt: 1, role: 1, tabindex: 1
    };
    var BOOL_ATTRS = { disabled: 1, checked: 1, readonly: 1, selected: 1, multiple: 1, required: 1, open: 1 };
    var s = String(htmlStr == null ? "" : htmlStr);
    var stack = [root];
    var tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
    var attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    var lastIdx = 0;
    var m;
    while ((m = tagRe.exec(s)) !== null) {
      if (m.index > lastIdx) {
        v14AppendText(stack[stack.length - 1], v14DecodeEntities(s.slice(lastIdx, m.index)), d);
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
      var el = d.createElement(tag);
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1].toLowerCase();
        var avRaw = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ""));
        var av = v14DecodeEntities(avRaw);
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
          if (an === "readonly") el.readOnly = true;
          else if (an === "selected") { el.selected = true; el.defaultSelected = true; }
          else el[an] = true;
          if (typeof el.setAttribute === "function") el.setAttribute(an, "");
        } else {
          if (typeof el.setAttribute === "function") el.setAttribute(an, av);
          if (an === "id") el.id = av;
          else if (an === "type") el.type = av;
          else if (an === "name") el.name = av;
          else if (an === "value") el.value = av;
          else if (an === "placeholder") el.placeholder = av;
          else if (an === "title") el.title = av;
          else if (an === "for") el.htmlFor = av;
          else if (an === "alt") el.alt = av;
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
      v14AppendText(stack[stack.length - 1], v14DecodeEntities(s.slice(lastIdx)), d);
    }
  }
  function v14SetSafeHtml(el, htmlStr) {
    v14Clear(el);
    v14AppendSafeHtml(el, htmlStr);
  }

  function v14PopulateDocument(targetDoc, fullHtml) {
    if (!targetDoc) return;
    var clean = String(fullHtml == null ? "" : fullHtml)
      .replace(new RegExp("<script\\b[\\s\\S]*?<" + "/script>", "gi"), "");
    var docEl = targetDoc.documentElement;
    if (docEl && typeof docEl.setAttribute === "function") docEl.setAttribute("lang", "ja");
    var head = targetDoc.head;
    if (!head && docEl && typeof targetDoc.createElement === "function") {
      head = targetDoc.createElement("head");
      docEl.appendChild(head);
    }
    var body = targetDoc.body;
    if (!body && docEl && typeof targetDoc.createElement === "function") {
      body = targetDoc.createElement("body");
      docEl.appendChild(body);
    }
    if (head) {
      v14Clear(head);
      var mCharset = targetDoc.createElement("meta");
      mCharset.setAttribute("charset", "utf-8");
      head.appendChild(mCharset);
      var mVp = targetDoc.createElement("meta");
      mVp.setAttribute("name", "viewport");
      mVp.setAttribute("content", "width=device-width,initial-scale=1");
      head.appendChild(mVp);
      var tMatch = clean.match(new RegExp("<title\\b[^>]*>([\\s\\S]*?)<" + "/title>", "i"));
      if (tMatch) targetDoc.title = v14DecodeEntities(tMatch[1]);
      var stRe = new RegExp("<style\\b[^>]*>([\\s\\S]*?)<" + "/style>", "gi");
      var sm;
      while ((sm = stRe.exec(clean)) !== null) {
        var stEl = targetDoc.createElement("style");
        stEl.textContent = sm[1] || "";
        head.appendChild(stEl);
      }
    }
    if (body) {
      var bMatch = clean.match(new RegExp("<body\\b[^>]*>([\\s\\S]*?)<" + "/body>", "i"));
      var bodyInner = bMatch ? bMatch[1] : clean;
      v14SetSafeHtml(body, bodyInner);
    }
  }

  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14StudyPark && SL.V14StudyPark._ver === 1) return;

  var STORE_KEY = "sl_v14_study_park_v1";
  var STYLE_ID = "v14-study-park-style";
  var BTN_ID = "v14-study-park-btn";
  var MODAL_ID = "v14-study-park-modal";

  // 曜日別ごほうびデー（0=日..6=土）
  var DAY_BONUSES = [
    { day: 0, title: "日曜：パーク経験値2倍デー", expMult: 2, ptMult: 1.0 },
    { day: 1, title: "月曜：スライドパズルごほうびデー", expMult: 1, ptMult: 1.2, game: "slide" },
    { day: 2, title: "火曜：記憶の星めぐりごほうびデー", expMult: 1, ptMult: 1.2, game: "memory" },
    { day: 3, title: "水曜：ライトアウトごほうびデー", expMult: 1, ptMult: 1.2, game: "lights" },
    { day: 4, title: "木曜：カラー推理ごほうびデー", expMult: 1, ptMult: 1.2, game: "code" },
    { day: 5, title: "金曜：星音メモリー＆数理デー", expMult: 1, ptMult: 1.2, game: "simon" },
    { day: 6, title: "土曜：お庭づくり＆全種目+10%デー", expMult: 1.5, ptMult: 1.1 }
  ];

  // 12ヶ月季節イベント
  var SEASON_EVENTS = [
    { m: 1, name: "初星の学びフェスタ", icon: "🎍" },
    { m: 2, name: "星霜の知恵カーニバル", icon: "❄️" },
    { m: 3, name: "旅立ちの星座祭", icon: "🌸" },
    { m: 4, name: "桜舞う星見パーク", icon: "🌺" },
    { m: 5, name: "新緑の探究グランプリ", icon: "🌿" },
    { m: 6, name: "雨音と虹のクリスタル広場", icon: "🌈" },
    { m: 7, name: "七夕・銀河の星祭", icon: "🎋" },
    { m: 8, name: "真夏の流星観察フェス", icon: "🎆" },
    { m: 9, name: "星月夜のハーベスト祭", icon: "🌕" },
    { m: 10, name: "星影オータム・ナイト", icon: "🎃" },
    { m: 11, name: "深秋の大図書館フェア", icon: "🍁" },
    { m: 12, name: "聖夜グランド・スター祭", icon: "🎄" }
  ];

  var PARK_AREAS = [
    { no: 1, minLv: 1, name: "エリア1：星見の広場" },
    { no: 2, minLv: 4, name: "エリア2：ひらめき回廊" },
    { no: 3, minLv: 8, name: "エリア3：星樹の庭園" },
    { no: 4, minLv: 13, name: "エリア4：銀河の天文台" },
    { no: 5, minLv: 18, name: "エリア5：星王の天蓋" }
  ];

  var PARK_THEMES = [
    { id: "star_navy", name: "星空の夜空テーマ", cost: 0, bg: "linear-gradient(145deg,#0f172a,#1e293b)" },
    { id: "forest_mint", name: "新緑の星森テーマ", cost: 300, bg: "linear-gradient(145deg,#064e3b,#065f46)" },
    { id: "sakura_sky", name: "春風の桜星テーマ", cost: 500, bg: "linear-gradient(145deg,#4a044e,#831843)" },
    { id: "ocean_blue", name: "深海プラネタリウム", cost: 700, bg: "linear-gradient(145deg,#082f49,#155e75)" },
    { id: "amber_lib", name: "黄金の大図書館", cost: 900, bg: "linear-gradient(145deg,#451a03,#78350f)" },
    { id: "aurora_glow", name: "極光オーロラ広場", cost: 1200, bg: "linear-gradient(145deg,#0f172a,#115e59)" },
    { id: "nebula_dream", name: "星雲ドリームテーマ", cost: 1600, bg: "linear-gradient(145deg,#2e1065,#4c1d95)" },
    { id: "sunset_hill", name: "夕焼けの星見丘", cost: 2000, bg: "linear-gradient(145deg,#7c2d12,#9a3412)" },
    { id: "lunar_silver", name: "白銀の満月庭園", cost: 2500, bg: "linear-gradient(145deg,#1e293b,#475569)" },
    { id: "crystal_ice", name: "氷晶の星座ドーム", cost: 3200, bg: "linear-gradient(145deg,#172554,#1d4ed8)" },
    { id: "rainbow_neb", name: "虹色スターリウム", cost: 4000, bg: "linear-gradient(145deg,#312e81,#0f766e)" },
    { id: "star_king", name: "星王の天蓋・極", cost: 5500, bg: "linear-gradient(145deg,#1e1b4b,#713f12)", minLv: 10 }
  ];

  // 100の健全なチャレンジ実績（10分野×各10段階＝100種）
  function build100Achievements() {
    var list = [], idNo = 1;
    var defs = [
      { cat: "スライドパズル", key: "slideClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "スライドクリア" },
      { cat: "記憶の星めぐり", key: "memoryClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "ペアマッチ達成" },
      { cat: "ライトアウト", key: "lightsClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "全消灯クリア" },
      { cat: "カラー推理", key: "codeClears", unit: "回", targets: [1, 3, 8, 18, 35, 60, 100, 160, 240, 365], label: "推理成功" },
      { cat: "星音メモリー", key: "simonBest", unit: "連鎖", targets: [3, 5, 7, 9, 11, 13, 15, 18, 22, 26], label: "記憶記録" },
      { cat: "メイク10数理", key: "mathClears", unit: "問", targets: [1, 5, 12, 25, 50, 90, 150, 230, 350, 500], label: "数理パズル正解" },
      { cat: "星のお庭づくり", key: "gardenItems", unit: "個", targets: [1, 3, 6, 10, 15, 20, 24, 32, 42, 60], label: "お庭デコ設置" },
      { cat: "デイリー挑戦", key: "dailyClears", unit: "日", targets: [1, 3, 7, 14, 30, 60, 100, 180, 270, 365], label: "デイリー達成" },
      { cat: "累計スター", key: "totalEarned", unit: "pt", targets: [150, 600, 1800, 5000, 12000, 30000, 70000, 150000, 300000, 500000], label: "累計獲得スター" },
      { cat: "探究ノート提出", key: "noteCount", unit: "回", targets: [1, 3, 7, 15, 30, 60, 100, 180, 300, 500], label: "探究ノート提出" }
    ];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      for (var t = 0; t < d.targets.length; t++) {
        list.push({
          id: "pach_" + ("000" + idNo).slice(-3),
          no: idNo,
          cat: d.cat,
          key: d.key,
          target: d.targets[t],
          reward: 25 + t * 35,
          name: d.label + " " + d.targets[t] + d.unit
        });
        idNo++;
      }
    }
    return list;
  }
  var ACHIEVEMENTS_100 = build100Achievements();

  function defaultParkData() {
    return {
      points: 0,
      parkExp: 0,
      gifts: { hintTicket: 1, starSeed: 1, goldenBadge: 0 },
      stats: {
        slideClears: 0, memoryClears: 0, lightsClears: 0, codeClears: 0,
        simonBest: 0, mathClears: 0, gardenItems: 0, dailyClears: 0,
        totalEarned: 0, noteCount: 0, bestNoteRank: 0, dailyBestScore: 0, dailyLastDate: "",
        clearedGames: {}
      },
      garden: new Array(24).fill(""),
      ownedDecos: { "🌱": true, "🌸": true, "⭐": true },
      unlockedAch: {},
      ownedThemes: { star_navy: true },
      activeTheme: "star_navy",
      seasonVisited: {}
    };
  }

  var parkData = defaultParkData();

  function loadParkData() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v14StudyPark && typeof st.v14StudyPark === "object") {
        parkData = Object.assign(defaultParkData(), st.v14StudyPark);
        parkData.gifts = Object.assign(defaultParkData().gifts, st.v14StudyPark.gifts || {});
        parkData.stats = Object.assign(defaultParkData().stats, st.v14StudyPark.stats || {});
        parkData.stats.clearedGames = Object.assign({}, (st.v14StudyPark.stats && st.v14StudyPark.stats.clearedGames) || {});
        if (!Array.isArray(parkData.garden) || parkData.garden.length !== 24) parkData.garden = new Array(24).fill("");
        return parkData;
      }
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          parkData = Object.assign(defaultParkData(), parsed);
          parkData.gifts = Object.assign(defaultParkData().gifts, parsed.gifts || {});
          parkData.stats = Object.assign(defaultParkData().stats, parsed.stats || {});
          parkData.stats.clearedGames = Object.assign({}, (parsed.stats && parsed.stats.clearedGames) || {});
          if (!Array.isArray(parkData.garden) || parkData.garden.length !== 24) parkData.garden = new Array(24).fill("");
        }
      }
    } catch (_) { void _; }
    return parkData;
  }

  function saveParkData() {
    // 家庭学習の個人情報・内容・根拠は一切ここへ保存しない
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) {
        st.v14StudyPark = JSON.parse(JSON.stringify(parkData));
        if (SL.State.markDirty) SL.State.markDirty();
      }
    } catch (_) { void _; }
    try { if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(parkData)); } catch (_) { void _; }
  }

  function getParkLevel() {
    var exp = Math.max(0, Number(parkData.parkExp) || 0);
    var lv = 1, need = 0;
    for (var i = 2; i <= 20; i++) {
      need += Math.round(100 * Math.pow(i - 1, 1.3));
      if (exp >= need) lv = i; else break;
    }
    return lv;
  }

  function getCurrentArea() {
    var lv = getParkLevel(), area = PARK_AREAS[0];
    for (var i = 0; i < PARK_AREAS.length; i++) if (lv >= PARK_AREAS[i].minLv) area = PARK_AREAS[i];
    return area;
  }

  function getTodayBonus() { return DAY_BONUSES[new Date().getDay()] || DAY_BONUSES[0]; }
  function getSeasonEvent() { return SEASON_EVENTS[new Date().getMonth()] || SEASON_EVENTS[0]; }
  function playSE(name) { try { if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name); } catch (_) { void _; } }

  function checkAchievements() {
    var newly = [];
    for (var i = 0; i < ACHIEVEMENTS_100.length; i++) {
      var a = ACHIEVEMENTS_100[i];
      if (parkData.unlockedAch[a.id]) continue;
      if (Number(parkData.stats[a.key] || 0) >= a.target) {
        parkData.unlockedAch[a.id] = Date.now();
        parkData.points += a.reward;
        newly.push(a);
      }
    }
    if (newly.length) saveParkData();
    return newly;
  }

  function addPoints(delta, opts) {
    var o = opts || {};
    var bonus = getTodayBonus();
    var mult = (o.gameId && bonus.game === o.gameId) ? bonus.ptMult : (bonus.game ? 1.0 : bonus.ptMult);
    var synPtMult = (o.fromGame && SL.StudySynergy && SL.StudySynergy.getParkPtMult) ? SL.StudySynergy.getParkPtMult() : 1;
    var synExpMult = (SL.StudySynergy && SL.StudySynergy.getParkExpMult) ? SL.StudySynergy.getParkExpMult() : 1;
    var d = Math.round((Number(delta) || 0) * (o.fromGame ? (mult * synPtMult) : 1));
    parkData.points = Math.max(0, parkData.points + d);
    if (d > 0) parkData.stats.totalEarned = (parkData.stats.totalEarned || 0) + d;
    if (o.exp && o.exp > 0) parkData.parkExp = (parkData.parkExp || 0) + Math.round(o.exp * (bonus.expMult || 1) * synExpMult);
    var trackGameId = o.gameId || (o.statKey === "dailyClears" ? "daily" : (o.statKey === "gardenItems" ? "garden" : ""));
    if (trackGameId) {
      parkData.stats.clearedGames = parkData.stats.clearedGames || {};
      parkData.stats.clearedGames[trackGameId] = (parkData.stats.clearedGames[trackGameId] || 0) + 1;
    }
    if (o.statKey) {
      if (o.statMode === "max") parkData.stats[o.statKey] = Math.max(Number(parkData.stats[o.statKey] || 0), Number(o.statVal || 0));
      else parkData.stats[o.statKey] = (parkData.stats[o.statKey] || 0) + (o.statInc || 1);
    }
    var newly = checkAchievements();
    saveParkData();
    refreshHeader();
    return { points: parkData.points, actualDelta: d, newly: newly };
  }

  function spendPoints(cost) {
    var c = Math.max(0, Math.round(Number(cost) || 0));
    if (c <= 0) return true;
    if (parkData.points < c) return false;
    parkData.points -= c;
    saveParkData();
    refreshHeader();
    return true;
  }

  function addGifts(gObj) {
    if (!gObj) return;
    Object.keys(gObj).forEach(function (k) {
      var v = Math.round(Number(gObj[k]) || 0);
      if (v > 0) parkData.gifts[k] = (parkData.gifts[k] || 0) + v;
    });
    saveParkData();
  }

  function consumeGift(key) {
    if ((parkData.gifts[key] || 0) <= 0) return false;
    parkData.gifts[key]--;
    saveParkData();
    refreshHeader();
    return true;
  }

  var STUDY_EXCLUSIVE_PRIZES = [
    { id: "study_ex_1", kind: "study_key", itemName: "まなびの灯火", name: "🔑 結界秘宝：まなびの灯火", desc: "青の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ1,200Gどれでも入手可）", cost: 180 },
    { id: "study_ex_2", kind: "study_key", itemName: "思考の羅針盤", name: "🔑 結界秘宝：思考の羅針盤", desc: "緑の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ2,400Gどれでも入手可）", cost: 360 },
    { id: "study_ex_3", kind: "study_key", itemName: "実践の星印", name: "🔑 結界秘宝：実践の星印", desc: "黄の塔ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ4,200Gどれでも入手可）", cost: 580 },
    { id: "study_ex_4", kind: "study_key", itemName: "統合の星冠", name: "🔑 結界秘宝：統合の星冠", desc: "魔王ゼノ結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ9,000Gどれでも入手可）", cost: 900 },
    { id: "study_ex_5", kind: "study_key", itemName: "蒼穹の真理鍵", name: "🔑 結界秘宝：蒼穹の真理鍵", desc: "S10・S13ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ24,000Gどれでも入手可）", cost: 1350 },
    { id: "study_ex_6", kind: "study_key", itemName: "星界の極光石", name: "🔑 結界秘宝：星界の極光石", desc: "S16・S18ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ120,000Gどれでも入手可）", cost: 2000 },
    { id: "study_ex_7", kind: "study_key", itemName: "創星の天啓書", name: "🔑 結界秘宝：創星の天啓書", desc: "S20真ボス結界を破る秘宝（ゲーム内スターpt・家庭学習pt・ショップ320,000Gどれでも入手可）", cost: 2800 },
    { id: "metal_bell", kind: "item", itemName: "メタル封じのすず", name: "🔔 メタル封じのすず", desc: "メタル系モンスターの逃走を完全阻止＆装甲を弱める！", cost: 80 },
    { id: "metal_sand", kind: "item", itemName: "銀砕きの星砂", name: "✨ 銀砕きの星砂", desc: "メタル系に6〜10の確定貫通ダメージを与える星砂！", cost: 110 },
    { id: "metal_sword", kind: "item", itemName: "メタルキラーの剣", name: "⚔ メタルキラーの剣", desc: "攻+36。メタル系に確実ヒット＆会心率35%の対メタル武器！", cost: 420 },
    { id: "metal_spear", kind: "item", itemName: "星銀の穿槍", name: "🔱 星銀の穿槍", desc: "攻+54。メタル系に55%で会心貫通を放つ上位対メタル武器！", cost: 750 }
  ];
  function hasGameItem(name) {
    try {
      var st = SL.State && SL.State.get && SL.State.get();
      if (!st || !Array.isArray(st.items)) return false;
      return st.items.some(function (it) { return it && it.name === name && (it.qty || 0) > 0; });
    } catch (_) { return false; }
  }
  function buildPrizeCatalog() {
    var prizes = STUDY_EXCLUSIVE_PRIZES.slice().concat([
      { id: "gold_500", kind: "gold", name: "冒険資金 500G", desc: "ゲーム本編の所持金が500G増える", cost: 160, amount: 500 },
      { id: "gold_2500", kind: "gold", name: "冒険資金 2,500G", desc: "ゲーム本編の所持金が2,500G増える", cost: 720, amount: 2500 },
      { id: "gold_10000", kind: "gold", name: "冒険資金 10,000G", desc: "ゲーム本編の所持金が10,000G増える（後半装備向け）", cost: 2600, amount: 10000 }
    ]);
    try {
      var defs = SL.State && SL.State.ITEM_DEFS ? SL.State.ITEM_DEFS : null;
      if (defs) {
        var keys = Object.keys(defs), added = 0;
        for (var i = 0; i < keys.length && added < 14; i++) {
          var nm = keys[i], d = defs[nm];
          if (!d || d.type === "key" || /オーブ|証/.test(nm)) continue;
          var base = Number(d.price || d.buy || 0);
          var cost = base > 0 ? Math.max(60, Math.round(base * 0.4)) : (d.type === "elixir_all" ? 380 : 150);
          prizes.push({ id: "item_" + i, kind: "item", itemName: nm, name: nm, desc: d.desc || "冒険で役立つアイテム", cost: cost });
          added++;
        }
      }
    } catch (_) { void _; }
    if (prizes.length <= 2) {
      prizes.push(
        { id: "item_herb", kind: "item", itemName: "特上かいふく草", desc: "HPを大きく回復する", cost: 140 },
        { id: "item_elixir", kind: "item", itemName: "星のしずく", desc: "パーティを癒やす秘薬", cost: 360 }
      );
    }
    return prizes;
  }

  function exchangePrize(prize) {
    if (!prize) return { ok: false, msg: "景品が選ばれていません。" };
    if (prize.kind === "theme") {
      if (parkData.ownedThemes[prize.id]) {
        parkData.activeTheme = prize.id; saveParkData(); applyActiveTheme();
        return { ok: true, msg: "テーマを『" + prize.name + "』に変更しました！" };
      }
      if (prize.minLv && getParkLevel() < prize.minLv) return { ok: false, msg: "パークLv." + prize.minLv + "以上で解放されます。" };
      if (!spendPoints(prize.cost)) return { ok: false, msg: "スターポイントが足りません（ミニゲーム・島・家庭学習で貯めよう！）。" };
      parkData.ownedThemes[prize.id] = true; parkData.activeTheme = prize.id; saveParkData(); applyActiveTheme();
      playSE("fanfare");
      return { ok: true, msg: "『" + prize.name + "』を獲得して適用しました！" };
    }
    if (prize.kind === "study_key" && hasGameItem(prize.itemName || prize.name)) {
      return { ok: false, msg: "『" + (prize.itemName || prize.name) + "』はすでに所持しています！" };
    }
    if (!spendPoints(prize.cost)) return { ok: false, msg: "スターポイントが足りません（ミニゲーム・実績・家庭学習で貯めるか、ショップでG購入できます）。" };
    try {
      if (prize.kind === "gold") {
        if (SL.State && typeof SL.State.addGold === "function") SL.State.addGold(prize.amount);
        else if (SL.State && typeof SL.State.get === "function") { var st = SL.State.get(); if (st) st.gold = (st.gold || 0) + prize.amount; }
      } else if (prize.kind === "item" || prize.kind === "study_key") {
        if (SL.State && typeof SL.State.addItem === "function") SL.State.addItem(prize.itemName || prize.name, 1);
      }
      if (SL.State && SL.State.markDirty) SL.State.markDirty();
      if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
    } catch (_) { void _; }
    playSE("fanfare");
    return { ok: true, msg: "『" + prize.name + "』と交換しました！" };
  }

  var registeredGames = {};
  function registerGame(id, def) { registeredGames[id] = def; }

  var modalEl = null, currentTab = "note", currentGameId = "slide";
  var lastMetrics = null, lastAttachment = null, lastNoticeResult = null, noteSubmitMode = "attach", parkCatFilter = "all", parkSearchKw = "", parkOnlyUncleared = false;
  var HOME_STUDY_PREFS_KEY = "sl_v14_home_study_select_prefs_v1";
  var profileCache = { grade: "", school: "", cls: "", num: "", name: "", elemSchool: "", jrHighSchool: "", _manualSubject: false, _manualGrade: false, _prefsLoaded: false };
  var noteDraft = { subject: "", body: "", reflection: "", mins: "30", tags: [] };

  function loadHomeStudyPrefs() {
    if (profileCache._prefsLoaded) return;
    profileCache._prefsLoaded = true;
    try {
      if (typeof localStorage === "undefined") return;
      var raw = localStorage.getItem(HOME_STUDY_PREFS_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== "object") return;
      if (Object.prototype.hasOwnProperty.call(obj, "grade")) { profileCache.grade = String(obj.grade || ""); profileCache._hasSavedGrade = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "cls")) { profileCache.cls = String(obj.cls || ""); profileCache._hasSavedCls = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "num")) { profileCache.num = String(obj.num || ""); profileCache._hasSavedNum = true; }
      if (Object.prototype.hasOwnProperty.call(obj, "name")) profileCache.name = String(obj.name || "");
      if (Object.prototype.hasOwnProperty.call(obj, "school")) profileCache.school = String(obj.school || "");
      if (Object.prototype.hasOwnProperty.call(obj, "mins")) { noteDraft.mins = String(obj.mins == null ? "" : obj.mins); profileCache._hasSavedMins = true; }
      if (obj.submitMode === "attach" || obj.submitMode === "text" || obj.submitMode === "both") noteSubmitMode = obj.submitMode;
    } catch (_) { void _; }
    // 「教科」は毎回空欄にしてユーザーに選択してもらう
    noteDraft.subject = "";
    profileCache._manualSubject = false;
  }

  function saveHomeStudyPrefs() {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(HOME_STUDY_PREFS_KEY, JSON.stringify({
        grade: profileCache.grade,
        cls: profileCache.cls,
        num: profileCache.num,
        name: profileCache.name,
        school: profileCache.school,
        mins: noteDraft.mins,
        submitMode: noteSubmitMode
      }));
    } catch (_) { void _; }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + BTN_ID + "{position:fixed;bottom:14px;right:14px;z-index:2147480500;padding:8px 14px;border-radius:999px;" +
      "border:2px solid #38bdf8;background:linear-gradient(135deg,#0f172a,#1d4ed8);color:#fef08a;font-weight:700;" +
      "font-size:13px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.45);display:flex;align-items:center;gap:6px;}" +
      "#" + BTN_ID + ":hover{transform:translateY(-1px);filter:brightness(1.1);}" +
      "#" + BTN_ID + ":not(.v14-battle-hidden){display:inline-flex!important;align-items:center;gap:6px;}" +
      "#" + BTN_ID + ".v14-locked{opacity:.42;pointer-events:none;}" +
      "#" + BTN_ID + ".v14-battle-hidden{display:none!important;}" +
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147481500;background:rgba(2,6,23,.84);display:none;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;}" +
      "#" + MODAL_ID + ".open{display:flex;}" +
      ".v14-pk-box{width:min(980px,98vw);max-height:94vh;display:flex;flex-direction:column;border-radius:16px;border:2px solid #38bdf8;color:#f8fafc;overflow:hidden;box-shadow:0 16px 50px rgba(0,0,0,.65);font-family:system-ui,-apple-system,sans-serif;}" +
      ".v14-pk-head{padding:10px 14px;background:rgba(15,23,42,.92);border-bottom:1px solid rgba(56,189,248,.35);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}" +
      ".v14-pk-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:rgba(15,23,42,.75);border-bottom:1px solid rgba(148,163,184,.25);}" +
      ".v14-pk-tab{padding:6px 12px;border-radius:8px;border:1px solid rgba(148,163,184,.4);background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12.5px;font-weight:700;}" +
      ".v14-pk-tab.active{background:linear-gradient(135deg,#0284c7,#38bdf8);color:#0f172a;border-color:#bae6fd;}" +
      ".v14-pk-body{padding:12px 14px;overflow-y:auto;flex:1;}" +
      ".v14-pk-card{background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.28);border-radius:12px;padding:12px;margin-bottom:10px;}" +
      ".v14-pk-btn{padding:7px 12px;border-radius:8px;border:1px solid #38bdf8;background:linear-gradient(135deg,#0369a1,#0284c7);color:#fff;font-weight:700;cursor:pointer;font-size:13px;}" +
      ".v14-pk-btn:disabled{opacity:.45;cursor:not-allowed;}" +
      ".v14-pk-btn.sec{background:#1e293b;border-color:#64748b;color:#e2e8f0;}" +
      ".v14-pk-input,.v14-pk-select,.v14-pk-textarea{width:100%;box-sizing:border-box;padding:7px 9px;border-radius:7px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:13px;}" +
      ".v14-pk-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;}" +
      ".v14-pk-grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;}" +
      ".v14-pk-pill{display:inline-block;padding:3px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(56,189,248,.18);color:#bae6fd;border:1px solid rgba(56,189,248,.45);}" +
      ".v14-pk-bar-bg{height:8px;border-radius:99px;background:#334155;overflow:hidden;margin-top:4px;}" +
      ".v14-pk-bar-fg{height:100%;background:linear-gradient(90deg,#38bdf8,#4ade80);}" +
      ".v14-pk-ev-box{background:rgba(30,58,138,.42);border:2px solid #60a5fa;border-radius:12px;padding:12px;margin-top:10px;}" +
      ".v14-pk-adv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-top:10px;}" +
      ".v14-pk-adv1{padding:9px 11px;border-radius:9px;background:rgba(250,204,21,.15);border:1px solid rgba(250,204,21,.5);font-size:12.5px;color:#fef9c3;line-height:1.5;}" +
      ".v14-pk-adv2{padding:9px 11px;border-radius:9px;background:rgba(74,222,128,.15);border:1px solid rgba(74,222,128,.5);font-size:12.5px;color:#dcfce7;line-height:1.5;}" +
      ".v14-pk-game-nav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}" +
      ".v18-hs-wrap{background:linear-gradient(180deg,#162544,#0f1b33);border:2px solid #60a5fa;border-radius:14px;padding:16px;margin-bottom:12px;color:#f8fafc;}" +
      ".v18-hs-step{background:rgba(30,41,59,.88);border:1.5px solid rgba(125,211,252,.45);border-radius:12px;padding:14px;margin-bottom:12px;}" +
      ".v18-hs-step-title{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;color:#fef08a;margin-bottom:10px;}" +
      ".v18-hs-step-badge{display:inline-flex;align-items:center;justify-content:center;padding:2px 9px;border-radius:999px;background:#0284c7;color:#fff;font-size:11.5px;font-weight:900;}" +
      ".v18-hs-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;}" +
      ".v18-hs-mode-btn{padding:11px 12px;border-radius:10px;border:2px solid #475569;background:#1e293b;color:#e2e8f0;font-size:13.5px;font-weight:800;cursor:pointer;text-align:left;line-height:1.35;transition:all .15s;}" +
      ".v18-hs-mode-btn small{display:block;font-size:11.5px;font-weight:600;color:#cbd5e1;margin-top:2px;}" +
      ".v18-hs-mode-btn.active{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#fde047;color:#fff;box-shadow:0 0 0 2px rgba(250,204,21,.32);}" +
      ".v18-hs-mode-btn.active small{color:#e0f2fe;}" +
      ".v18-hs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;}" +
      ".v18-hs-lbl{display:block;font-size:12.5px;font-weight:800;color:#bae6fd;margin-bottom:4px;}" +
      ".v18-hs-field{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:14.5px;font-weight:600;min-height:42px;}" +
      ".v18-hs-field:focus{border-color:#0284c7;outline:none;box-shadow:0 0 0 3px rgba(56,189,248,.35);}" +
      ".v18-hs-textarea{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:10px;border:2px solid #64748b;background:#f8fafc;color:#0f172a;font-size:15px;line-height:1.6;resize:vertical;}" +
      ".v18-hs-textarea:focus{border-color:#0284c7;outline:none;box-shadow:0 0 0 3px rgba(56,189,248,.35);}" +
      ".v18-hs-drop{padding:12px;border-radius:10px;border:2px dashed #38bdf8;background:rgba(14,165,233,.14);}" +
      ".v18-hs-auto-box{margin-top:8px;padding:9px 11px;border-radius:9px;background:rgba(20,83,45,.62);border:1.5px solid #4ade80;color:#dcfce7;font-size:12.5px;line-height:1.55;}" +
      ".v18-hs-submit-btn{padding:12px 22px;border-radius:10px;border:2px solid #fde047;background:linear-gradient(135deg,#0284c7,#16a34a);color:#fff;font-size:15.5px;font-weight:900;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35);}" +
      ".v18-hs-submit-btn:hover{filter:brightness(1.08);}" +
      ".v18-hs-wrap{font-size:16px !important;line-height:1.6;}" +
      ".v18-hs-step{padding:16px 18px !important;}" +
      ".v18-hs-step-title{font-size:18px !important;margin-bottom:12px !important;}" +
      ".v18-hs-step-badge{font-size:13.5px !important;padding:3px 11px !important;}" +
      ".v18-hs-mode-btn{font-size:16px !important;padding:13px 14px !important;}" +
      ".v18-hs-mode-btn small{font-size:13.5px !important;margin-top:4px !important;}" +
      ".v18-hs-basic-row{display:grid;grid-template-columns:1.15fr 0.8fr 0.85fr 0.8fr 1.15fr 1.45fr;gap:10px;align-items:end;}" +
      "@media (max-width:860px){.v18-hs-basic-row{grid-template-columns:repeat(2,minmax(0,1fr));}}" +
      ".v18-hs-lbl{font-size:15px !important;margin-bottom:5px !important;}" +
      ".v18-hs-field{font-size:16px !important;min-height:46px !important;padding:9px 11px !important;}" +
      ".v18-hs-textarea{font-size:16.5px !important;line-height:1.65 !important;}" +
      ".v18-hs-auto-box{font-size:15px !important;padding:11px 13px !important;}" +
      ".v18-hs-submit-btn{font-size:18px !important;padding:14px 26px !important;}" +
      "#v14-n-imgstat,#v14-n-charstat,#v14-n-rstat,#v14-n-msg{font-size:15px !important;}" +
      "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{font-size:15.5px !important;}" +
      "#v14-p74-eval-popup .v18-p38-ribbon,#v14-p75-inline-result-wrap .v18-p38-ribbon{font-size:15.5px !important;}" +
      "#v14-p74-eval-popup .v18-p38-action-grid,#v14-p75-inline-result-wrap .v18-p38-action-grid{font-size:16px !important;line-height:1.65 !important;}" +
      "#v14-p74-eval-popup .v18-p38-teacher-bar,#v14-p75-inline-result-wrap .v18-p38-teacher-bar{font-size:15px !important;}";
    (document.head || document.documentElement || document.body).appendChild(st);
  }

  function applyActiveTheme() {
    if (!modalEl) return;
    var box = modalEl.querySelector(".v14-pk-box");
    if (!box) return;
    var th = PARK_THEMES.find(function (x) { return x.id === parkData.activeTheme; }) || PARK_THEMES[0];
    box.style.background = th.bg;
  }

  function refreshHeader() {
    if (!modalEl) return;
    var ptEl = modalEl.querySelector("#v14-pk-hdr-pt");
    var lvEl = modalEl.querySelector("#v14-pk-hdr-lv");
    if (ptEl) ptEl.textContent = "⭐ " + parkData.points.toLocaleString() + " pt";
    if (lvEl) lvEl.textContent = "パーク Lv." + getParkLevel() + " (" + getCurrentArea().name + ")";
  }

  function renderNoteTab(container) {
    loadHomeStudyPrefs();
    var iq = SL.V14StudyInquiry100;
    var defaultGrade = profileCache._hasSavedGrade ? profileCache.grade : (profileCache.grade || (iq ? iq.gradeNumToLabel(iq.parseGradeNum("")) : "小5"));
    var connected = iq && iq.isSheetConnected();
    var giftNames = { hintTicket: "ひらめきヒント券", starSeed: "星のお庭のたね", goldenBadge: "星王のあかし" };
    var defaultSubjList = ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
    var baseSubjects = defaultSubjList.slice();
    if (baseSubjects.indexOf("複数教科") < 0) baseSubjects.push("複数教科");
    var subjects = baseSubjects;
    var curSubj = (profileCache._manualSubject && noteDraft.subject && subjects.indexOf(noteDraft.subject) >= 0) ? noteDraft.subject : "";

    var gradeList = ["小1", "小2", "小3", "小4", "小5", "小6", "中1", "中2", "中3"];
    var gradeOpts = gradeList.map(function (g) {
      return '<option value="' + g + '"' + (g === defaultGrade ? " selected" : "") + '>' + g + '</option>';
    });
    gradeOpts.push('<option value=""' + (defaultGrade === "" ? " selected" : "") + '></option>');

    var classOpts = [];
    for (var ci = 1; ci <= 12; ci++) {
      var cl = ci + "組";
      classOpts.push('<option value="' + cl + '"' + (profileCache.cls === cl ? " selected" : "") + '>' + cl + '</option>');
    }
    classOpts.push('<option value=""' + (!profileCache.cls ? " selected" : "") + '></option>');

    var numOpts = [];
    for (var ni = 1; ni <= 45; ni++) {
      var ns = String(ni);
      numOpts.push('<option value="' + ns + '"' + (String(profileCache.num) === ns ? " selected" : "") + '>' + ns + '番</option>');
    }
    numOpts.push('<option value=""' + (!profileCache.num ? " selected" : "") + '></option>');

    var showAttach = (noteSubmitMode === "attach" || noteSubmitMode === "both");
    var showText = (noteSubmitMode === "text" || noteSubmitMode === "both");

    function buildLoadedProfileSummary(att) {
      if (!att || !att.profile) return "";
      var p = att.profile;
      var items = [];
      if (p.subject) items.push("教科：" + p.subject);
      if (p.grade) items.push("学年：" + p.grade);
      if (p.cls) items.push("クラス：" + p.cls);
      if (p.num) items.push("番号：" + p.num + "番");
      if (p.name) items.push("氏名：" + p.name);
      if (p.school) items.push("現在の学校名：" + p.school);
      if (!items.length) return "";
      return '<div class="v18-hs-auto-box">📄 <strong>添付資料から自動読み込みしました（入力済みの項目は手入力を優先）：</strong><br>' + esc(items.join(" ／ ")) + '</div>';
    }

    var html =
      '<div class="v18-hs-wrap">' +
      '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">' +
      '    <strong style="font-size:21px;color:#fef08a;">📓 家庭学習ノート</strong>' +
      '    <span class="v14-pk-pill" style="font-size:14px;padding:5px 12px;">' + (connected ? "📊 スプレッドシート保存: ON" : "🔒 スプレッドシート未接続（記録は保存しません）") + '</span>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 1</span> 提出方法を選ぶ</div>' +
      '    <div class="v18-hs-modes">' +
      '      <button type="button" id="v14-n-mode-attach" class="v18-hs-mode-btn ' + (noteSubmitMode === "attach" ? "active" : "") + '">📎 「添付資料」のみ提出（基本）<small>ノート写真・Word・PDF・テキストを添付して提出</small></button>' +
      '      <button type="button" id="v14-n-mode-text" class="v18-hs-mode-btn ' + (noteSubmitMode === "text" ? "active" : "") + '">⌨️ 「入力」のみ提出<small>カメラや資料がなくてもPC・タブレット入力で提出</small></button>' +
      '      <button type="button" id="v14-n-mode-both" class="v18-hs-mode-btn ' + (noteSubmitMode === "both" ? "active" : "") + '">📎＋⌨️ 「添付資料＋入力」を提出<small>資料添付と学習内容入力の両方をまとめて提出</small></button>' +
      '    </div>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 2</span> 基本情報（添付資料に書かれていれば自動反映・事前入力を優先）</div>' +
      '    <div class="v18-hs-basic-row">' +
      '      <div><label class="v18-hs-lbl" for="v14-n-subj">教科（複数ページ時は1ページ目）</label><select id="v14-n-subj" class="v18-hs-field">' +
      subjects.map(function (sb) { return '<option value="' + esc(sb) + '"' + (sb === curSubj ? " selected" : "") + '>' + esc(sb) + '</option>'; }).join("") +
      '<option value=""' + (curSubj === "" ? " selected" : "") + '></option>' +
      '      </select><div id="v14-n-subj-multi-hint" style="font-size:11.5px;color:#fde68a;margin-top:3px;line-height:1.35;">※ 複数ページ時は1ページ目の教科を選択（2ページ目からは評価画面で自分で選択）</div></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-grade">学年</label><select id="v14-n-grade" class="v18-hs-field">' +
      gradeOpts.join("") +
      '      </select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-cls">クラス</label><select id="v14-n-cls" class="v18-hs-field">' + classOpts.join("") + '</select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-num">番号</label><select id="v14-n-num" class="v18-hs-field">' + numOpts.join("") + '</select></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-name">氏名</label><input id="v14-n-name" class="v18-hs-field" value="' + esc(profileCache.name) + '" placeholder="例：星渡 太郎"></div>' +
      '      <div><label class="v18-hs-lbl" for="v14-n-school">現在の学校名</label><input id="v14-n-school" class="v18-hs-field" value="' + esc(profileCache.school) + '" placeholder="例：〇〇中学校"></div>' +
      '    </div>' +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 3</span> ' +
      (noteSubmitMode === "attach" ? "添付資料を選ぶ" : (noteSubmitMode === "text" ? "取り組んだ家庭学習の内容を入力する" : "添付資料を選び、家庭学習の内容を入力する")) +
      '</div>' +
      (showAttach
        ? (
          '    <div class="v18-hs-drop" style="' + (showText ? 'margin-bottom:12px;' : '') + '">' +
          '      <label class="v18-hs-lbl" for="v14-n-file" style="color:#fef08a;">📎 添付資料（写真・Word .docx・Excel .xlsx・PowerPoint .pptx・テキスト・CSV・HTML・PDF）</label>' +
          '      <input type="file" id="v14-n-file" accept="image/*,.txt,.csv,.tsv,.md,.json,.html,.htm,.xml,.docx,.xlsx,.pptx,.pdf" class="v18-hs-field" style="padding:7px;">' +
          '      <div id="v14-n-imgstat" style="font-size:12.5px;color:#e0f2fe;margin-top:6px;line-height:1.5;">' +
          (lastAttachment ? ("✅ 読み込み済み：" + esc(lastAttachment.metaText)) : "資料に「教科・学年・クラス・番号・氏名・現在の学校名」が書かれていると、未入力の欄へ自動で反映します（先に手入力した項目は入力値が優先されます）。") +
          '      </div>' +
          '      <div id="v14-n-autoprof">' + buildLoadedProfileSummary(lastAttachment) + '</div>' +
          '    </div>'
        ) : "") +
      (showText
        ? (
          '    <div>' +
          '      <label class="v18-hs-lbl" for="v14-n-body" style="color:#fef08a;">⌨️ 今日取り組んだ家庭学習の内容（15文字以上）</label>' +
          '      <textarea id="v14-n-body" rows="4" class="v18-hs-textarea" placeholder="例：数学の連立方程式を8問解いた。加減法と代入法を比べると、係数が1のときは代入法の方が速く解けると分かった。">' + esc(noteDraft.body) + '</textarea>' +
          '      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px;font-size:13px;color:#e2e8f0;">' +
          '        <span>⏱ 学習時間：</span>' +
          '        <select id="v14-n-mins" class="v18-hs-field" style="width:auto;min-height:34px;padding:4px 10px;font-size:13px;">' +
          '          <option value="15"' + (noteDraft.mins === "15" ? " selected" : "") + '>約15分</option>' +
          '          <option value="30"' + (noteDraft.mins === "30" ? " selected" : "") + '>約30分</option>' +
          '          <option value="45"' + (noteDraft.mins === "45" ? " selected" : "") + '>約45分</option>' +
          '          <option value="60"' + (noteDraft.mins === "60" ? " selected" : "") + '>60分以上</option>' +
          '          <option value=""' + (noteDraft.mins === "" ? " selected" : "") + '></option>' +
          '        </select>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="自分の言葉で要約"' + (noteDraft.tags.indexOf("自分の言葉で要約") >= 0 ? " checked" : "") + '> 自分の言葉で要約</label>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="例・式・図で整理"' + (noteDraft.tags.indexOf("例・式・図で整理") >= 0 ? " checked" : "") + '> 例・式・図で整理</label>' +
          '        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" class="v14-n-tag" value="まちがい直し"' + (noteDraft.tags.indexOf("まちがい直し") >= 0 ? " checked" : "") + '> まちがい直し</label>' +
          '      </div>' +
          '      <div id="v14-n-charstat" style="font-size:12.5px;color:#bae6fd;margin-top:5px;">入力文字数：' + noteDraft.body.trim().length + '文字（15文字以上から提出できます）</div>' +
          '    </div>'
        ) : "") +
      '  </div>' +

      '  <div class="v18-hs-step">' +
      '    <div class="v18-hs-step-title"><span class="v18-hs-step-badge">STEP 4</span> 振り返り・次の一手</div>' +
      '    <label class="v18-hs-lbl" for="v14-n-r">添付した資料（ノート写真など）に書いてある場合は空欄のままでOK！まだ書いていないときは、1文だけ書いてみると今日の学びがぐっと頭に残るよ</label>' +
      (showAttach ? (
        '    <label style="display:flex;align-items:center;gap:6px;margin:4px 0 8px;padding:7px 10px;border-radius:8px;background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.35);font-size:12.5px;color:#e0f2fe;cursor:pointer;">' +
        '      <input type="checkbox" id="v14-n-att-refl"' + (noteDraft.attHasRefl ? ' checked' : '') + '> 📎 添付した資料（写真・ファイル）の中に「振り返り・次の一手」を書いている（資料の内容をもとに評価します）' +
        '    </label>'
      ) : '') +
      '    <textarea id="v14-n-r" rows="6" class="v18-hs-textarea" style="min-height:155px;" placeholder="資料に書いていないとき、書けそうなら1文からためしてみよう！ 例：最初は難しいと思ったけれど、図をかいて比べたら理由まで納得できた。次は別の解き方や似た問題にもチャレンジしてみたい！">' + esc(noteDraft.reflection) + '</textarea>' +
      '    <div id="v14-n-rstat" style="font-size:12.5px;color:#bae6fd;margin-top:5px;">振り返り文字数：' + noteDraft.reflection.trim().length + '文字（資料に書いてある場合は資料をもとに評価／1文あると次の勉強やテスト前の見直しがぐっとラクになるよ！）</div>' +
      '  </div>' +

      '  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
      '    <button type="button" id="v14-n-submit" class="v18-hs-submit-btn">✨ 家庭学習を提出して判定＆スターポイントをうけとる！</button>' +
      '    <span id="v14-n-msg" style="font-size:13px;font-weight:700;color:#fca5a5;"></span>' +
      '  </div>' +
      '</div>';

    function ensureP75PopupStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var old = document.getElementById("v14-p75-popup-style");
      if (old && old.getAttribute("data-ver") === "76") return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var st = document.createElement("style");
      st.id = "v14-p75-popup-style";
      st.setAttribute("data-ver", "76");
      st.textContent =
        "#v14-p74-eval-popup{position:fixed !important;inset:0 !important;z-index:2147483600 !important;background:rgba(2,6,23,.95) !important;backdrop-filter:none !important;display:flex !important;align-items:center !important;justify-content:center !important;padding:8px !important;box-sizing:border-box !important;pointer-events:auto !important;}" +
        "#v14-p74-eval-popup .v14-p75-panel{width:calc(100vw - 16px) !important;max-width:none !important;height:calc(100vh - 16px) !important;max-height:calc(100vh - 16px) !important;overflow:auto;background:#0f172a;border:1.5px solid rgba(56,189,248,.68);border-radius:14px;padding:18px 22px;box-shadow:none;contain:layout style;color:#f8fafc;box-sizing:border-box;font-family:'Hiragino Kaku Gothic ProN','Yu Gothic','Meiryo',sans-serif;}" +
        "#v14-p74-eval-popup .v14-pk-ev-box,#v14-p75-inline-result-wrap .v14-pk-ev-box{background:rgba(15,23,42,.58);border:1px solid rgba(148,163,184,.38);border-radius:12px;padding:14px 16px;margin-top:6px;}" +
        "#v14-p74-eval-popup .v14-pk-grid2,#v14-p75-inline-result-wrap .v14-pk-grid2{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:10px;}" +
        "@media (max-width:1360px){#v14-p74-eval-popup .v14-pk-grid2,#v14-p75-inline-result-wrap .v14-pk-grid2{grid-template-columns:repeat(auto-fit,minmax(290px,1fr));}}" +
        "#v14-p74-eval-popup .v14-pk-bar-bg,#v14-p75-inline-result-wrap .v14-pk-bar-bg{height:8px;background:rgba(148,163,184,.25);border-radius:999px;overflow:hidden;margin-top:6px;}" +
        "#v14-p74-eval-popup .v14-pk-bar-fg,#v14-p75-inline-result-wrap .v14-pk-bar-fg{height:100%;background:linear-gradient(90deg,#38bdf8,#34d399);border-radius:999px;}" +
        "#v14-p74-eval-popup .v14-pk-btn{cursor:pointer;border-radius:8px;border:1px solid rgba(125,211,252,.55);background:rgba(30,41,59,.92);color:#f8fafc;font-weight:700;}" +
        "#v14-p74-eval-popup .v14-pk-btn:hover{filter:brightness(1.12);}" +
        "#v14-p74-eval-popup .v14-pk-pill{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(56,189,248,.18);border:1px solid rgba(56,189,248,.4);font-size:13.5px;color:#e0f2fe;}" +
        "#v14-p74-eval-popup .v14-pk-adv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:12px;}" +
        "#v14-p74-eval-popup .v14-pk-adv1,#v14-p74-eval-popup .v14-pk-adv2{padding:12px;border-radius:10px;background:rgba(15,23,42,.75);border:1px solid rgba(148,163,184,.35);line-height:1.6;font-size:14.5px !important;}" +
        "#v14-p74-eval-popup .v18-p38-ribbon,#v14-p75-inline-result-wrap .v18-p38-ribbon{font-size:14px !important;}" +
        "#v14-p74-eval-popup .v18-p38-action-grid,#v14-p75-inline-result-wrap .v18-p38-action-grid{font-size:14.5px !important;line-height:1.6 !important;}" +
        "#v14-p74-eval-popup .v18-p38-action-grid *,#v14-p75-inline-result-wrap .v18-p38-action-grid *{font-size:max(14px,1em);}" +
        "#v14-p74-eval-popup .v18-p38-teacher-bar,#v14-p75-inline-result-wrap .v18-p38-teacher-bar{font-size:13.5px !important;}";
      document.head.appendChild(st);
    }

    function ensureP199UdReportStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var old = document.getElementById("sl-phase199-ud-report-style");
      if (old && old.getAttribute("data-ver") === "199") return;
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var st = document.createElement("style");
      st.id = "sl-phase199-ud-report-style";
      st.setAttribute("data-ver", "199");
      st.textContent = [
        "html[data-sl-p136-tab-root='1'],html[data-sl-p136-tab-root='1'] body{background:#fffbeb !important;color:#1e293b !important;font-family:\"BIZ UDPGothic\",\"Hiragino Kaku Gothic ProN\",\"Yu Gothic UI\",\"Meiryo\",sans-serif !important;line-height:1.75 !important;}",
        "html body #v14-p74-eval-popup{background:rgba(255,251,235,0.97) !important;padding:12px !important;}",
        "html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup,html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup[data-v14-p136-tab='1']{background:#fffbeb !important;padding:16px 14px 44px !important;}",
        "html body #v14-p74-eval-popup .v14-p75-panel,html body #v14-p75-inline-result-wrap{background:#fffbeb !important;color:#1e293b !important;border:2.5px solid #f59e0b !important;border-radius:18px !important;box-shadow:0 8px 28px rgba(180,83,9,0.12) !important;font-family:\"BIZ UDPGothic\",\"Hiragino Kaku Gothic ProN\",\"Yu Gothic UI\",\"Meiryo\",sans-serif !important;line-height:1.75 !important;}",
        "html body #v14-p74-eval-popup .v14-p75-panel{width:min(1160px,calc(100vw - 24px)) !important;max-width:1160px !important;padding:18px 20px 28px !important;}",
        "#v14-p74-eval-popup .v14-p139-top-sticky{background:#ffffff !important;border:2.5px solid #f59e0b !important;border-radius:16px !important;padding:12px 16px !important;margin-bottom:14px !important;box-shadow:0 4px 12px rgba(245,158,11,0.12) !important;color:#1e293b !important;}",
        "#v14-p74-eval-popup .v14-p139-top-sticky>div:first-child{color:#b45309 !important;font-size:clamp(19px,2.4vw,24px) !important;}",
        "#v14-p74-eval-popup .v14-p139-top-sticky>div:first-child span{color:#475569 !important;}",
        "#v14-p74-eval-popup .v23-p131-multipage-report,#v14-p75-inline-result-wrap .v23-p131-multipage-report{background:transparent !important;border:none !important;padding:0 !important;color:#1e293b !important;}",
        "#v14-p74-eval-popup .v23-p139-sticky-deck,#v14-p75-inline-result-wrap .v23-p139-sticky-deck{background:#ffffff !important;border:2.5px solid #f59e0b !important;border-radius:16px !important;padding:14px 16px !important;margin-bottom:16px !important;box-shadow:0 4px 12px rgba(245,158,11,0.12) !important;color:#1e293b !important;}",
        "#v14-p74-eval-popup .v23-p139-sticky-deck>div:first-child>div:first-child>div:first-child{color:#b45309 !important;}",
        "#v14-p74-eval-popup [data-v23-p165-rank-summary],#v14-p74-eval-popup [data-v23-breakdown],#v14-p74-eval-popup [data-v23-p137-status]{color:#475569 !important;}",
        "#v14-p74-eval-popup [data-v23-p137-toolbar='1'],#v14-p74-eval-popup [data-v23-p139-mprint-bar='1']{background:#f8fafc !important;border:1.5px solid #cbd5e1 !important;border-radius:12px !important;color:#1e293b !important;}",
        "#v14-p74-eval-popup [data-v23-p137-toolbar='1'] span,#v14-p74-eval-popup [data-v23-p139-mprint-bar='1'] span{color:#334155 !important;}",
        "#v14-p74-eval-popup [data-v23-p137-toolbar='1'] select,#v14-p74-eval-popup [data-v23-p137-toolbar='1'] input,#v14-p74-eval-popup [data-v23-p139-mprint-bar='1'] input{background:#ffffff !important;color:#0f172a !important;border:1.5px solid #94a3b8 !important;border-radius:8px !important;}",
        "#v14-p74-eval-popup [data-v23-p137-toolbar='1'] button,#v14-p74-eval-popup [data-v23-p139-mprint-bar='1'] button,#v14-p74-eval-popup [data-v23-p139-toggle-deck='1']{background:#ffffff !important;color:#1e293b !important;border:1.5px solid #94a3b8 !important;border-radius:9px !important;}",
        "#v14-p74-eval-popup [data-v23-p137-focus-bar='1']{background:#e0f2fe !important;border:2px solid #0284c7 !important;color:#0c4a6e !important;border-radius:12px !important;}",
        "#v14-p74-eval-popup [data-v23-p137-focus-label='1']{color:#0369a1 !important;}",
        "#v14-p74-eval-popup [data-v23-p137-focus-bar='1'] button{background:#ffffff !important;border:1.5px solid #0284c7 !important;color:#0369a1 !important;}",
        "#v14-p74-eval-popup [data-v23-p137-back-list='1']{background:#0284c7 !important;border-color:#0369a1 !important;color:#ffffff !important;}",
        "#v14-p74-eval-popup .v23-p132-chip{background:#ffffff !important;border:1.5px solid #93c5fd !important;color:#1e3a8a !important;}",
        "#v14-p74-eval-popup .v23-p132-chip:hover{background:#e0f2fe !important;border-color:#0284c7 !important;}",
        "#v14-p74-eval-popup [data-v23-pdf-progress='1']{background:#e0f2fe !important;color:#0369a1 !important;border:1.5px solid #38bdf8 !important;}",
        "html body #v14-p74-eval-popup .v23-p132-page-sheet,html body #v14-p75-inline-result-wrap .v23-p132-page-sheet{background:#ffffff !important;border:2px solid #fbbf24 !important;border-radius:18px !important;padding:18px 20px !important;margin-top:16px !important;box-shadow:0 4px 14px rgba(15,23,42,0.06) !important;color:#1e293b !important;}",
        "html body .v23-p132-page-hd{background:#ffffff !important;border-bottom:2px dashed #fde68a !important;padding-bottom:12px !important;margin-bottom:14px !important;gap:10px !important;}",
        "html body .v23-p132-page-hd>div:first-child>span:first-child{color:#b45309 !important;font-size:clamp(18px,2.2vw,22px) !important;}",
        "html body .v23-p137-no-badge{background:#f59e0b !important;color:#ffffff !important;border-radius:8px !important;padding:2px 10px !important;}",
        "html body .v23-p132-subj-badge{background:#fffbeb !important;border:1.5px solid #f59e0b !important;color:#92400e !important;font-weight:800 !important;}",
        "html body .v23-p132-page-hd label{background:#fffbeb !important;border:2px solid #f59e0b !important;color:#92400e !important;border-radius:10px !important;padding:5px 11px !important;}",
        "#v14-p74-print-btn,#v14-p75-inline-print-btn,#v14-p74-eval-popup [data-v23-print-one],#v14-p74-eval-popup [data-v23-print-current],#v14-p74-eval-popup [data-v23-print-all],#v14-p74-eval-popup [data-v23-print-selected]{background:#e0f2fe !important;border:2px solid #0284c7 !important;color:#0369a1 !important;border-radius:11px !important;font-weight:900 !important;}",
        "#v14-p74-eval-popup [data-v23-pdf-one],#v14-p74-eval-popup [data-v23-pdf-current],#v14-p74-eval-popup [data-v23-pdf-all],#v14-p74-eval-popup [data-v23-pdf-selected]{background:#dcfce7 !important;border:2px solid #16a34a !important;color:#166534 !important;border-radius:11px !important;font-weight:900 !important;}",
        "#v14-p74-close-btn,#v14-p74-eval-popup [data-v23-card-back]{background:#f1f5f9 !important;border:2px solid #94a3b8 !important;color:#334155 !important;border-radius:11px !important;font-weight:900 !important;}",
        "#v14-p74-eval-popup .v14-pk-btn{background:#f0f9ff !important;border:2px solid #0284c7 !important;color:#0369a1 !important;border-radius:11px !important;font-weight:900 !important;}",
        "#v14-p74-eval-popup .v14-pk-btn:hover{filter:brightness(0.96) !important;}",
        "html body .sl-p135-top-band{gap:16px !important;margin:0 0 14px !important;}",
        "html body .sl-p135-top-band-photo{max-width:340px !important;}",
        "html body .v23-p132-thumb,html body .sl-p135-top-thumb{background:#ffffff !important;border:2px solid #93c5fd !important;border-radius:16px !important;padding:12px 14px !important;box-shadow:0 3px 10px rgba(59,130,246,0.08) !important;color:#1e293b !important;}",
        "html body .sl-p135-top-band-photo .v23-p132-thumb>div:first-child,html body .sl-p135-top-thumb-title{color:#1d4ed8 !important;font-size:14px !important;font-weight:900 !important;margin-bottom:8px !important;}",
        "html body .sl-p135-top-band-photo img,html body .v23-p132-thumb img{max-width:300px !important;max-height:260px !important;border:1.5px solid #cbd5e1 !important;border-radius:10px !important;background:#f8fafc !important;}",
        "html body .v23-p132-thumb button,html body .sl-p135-top-thumb button{background:#f0f9ff !important;border:1.5px solid #38bdf8 !important;color:#0369a1 !important;border-radius:9px !important;font-weight:800 !important;padding:5px 10px !important;font-size:12.5px !important;}",
        "html body .v23-p132-thumb button:hover,html body .sl-p135-top-thumb button:hover{background:#e0f2fe !important;}",
        "html body .sl-p135-top-band-right{gap:12px !important;}",
        "html body #v14-p74-eval-popup .sl-p135-meta-compact,html body .v23-p132-page-sheet .sl-p135-meta-compact,html body #v14-p75-inline-result-wrap .sl-p135-meta-compact{background:#ffffff !important;border:2px solid #cbd5e1 !important;border-radius:14px !important;padding:12px 16px !important;color:#1e293b !important;font-size:14px !important;line-height:1.65 !important;gap:6px 14px !important;box-shadow:0 2px 8px rgba(15,23,42,0.04) !important;}",
        "html body .sl-p135-meta-compact span[style*='#7dd3fc'],html body #v14-p74-eval-popup span[style*='#7dd3fc']{color:#0369a1 !important;}",
        "html body .sl-p135-meta-compact .v14-p132m-print-count{color:#b45309 !important;}",
        "html body .sl-p135-meta-compact [data-v14-print-history-btn]{background:#f0f9ff !important;border:1.5px solid #0284c7 !important;color:#0369a1 !important;}",
        "html body .sl-p135-meta-compact input{background:#ffffff !important;border:1.5px solid #94a3b8 !important;color:#0f172a !important;border-radius:8px !important;padding:5px 10px !important;}",
        "html body .sl-p135-meta-compact>div:nth-child(4){background:#fffbeb !important;border:1.5px solid #fcd34d !important;border-radius:10px !important;padding:8px 12px !important;}",
        "html body .sl-p135-meta-compact label{color:#92400e !important;}",
        "html body .sl-p135-meta-compact select{background:#ffffff !important;border:2px solid #f59e0b !important;color:#0f172a !important;border-radius:8px !important;font-weight:800 !important;padding:5px 10px !important;}",
        "html body .sl-p135-meta-compact .v14-p132n-subj-note{color:#b45309 !important;}",
        "html body .sl-p135-hero-type{background:#fffdf5 !important;border:2px solid #fbbf24 !important;border-radius:14px !important;padding:12px 16px !important;gap:9px !important;color:#1e293b !important;box-shadow:0 3px 10px rgba(245,158,11,0.08) !important;}",
        "html body .sl-p135-hero-type-row .sl-p135-card-name{color:#92400e !important;font-size:15.5px !important;}",
        "html body .sl-p135-hero-type-row>span:last-child{color:#475569 !important;font-weight:800 !important;font-size:13.5px !important;}",
        "html body .sl-p135-type-btn{background:#ffffff !important;border:1.5px solid #cbd5e1 !important;color:#334155 !important;padding:5px 13px !important;font-size:13.5px !important;font-weight:800 !important;border-radius:999px !important;}",
        "html body .sl-p135-type-btn.is-active{background:#0284c7 !important;border-color:#0284c7 !important;color:#ffffff !important;}",
        "html body .sl-p135-growth-banner{background:#f0fdf4 !important;border:1.5px solid #6ee7b7 !important;border-left:6px solid #10b981 !important;border-radius:11px !important;padding:10px 14px !important;color:#14532d !important;font-size:14.5px !important;font-weight:700 !important;line-height:1.65 !important;}",
        "html body .sl-p147-simple-bar{background:#fffbeb !important;border:2px solid #f59e0b !important;border-radius:12px !important;padding:10px 14px !important;}",
        "html body .sl-p147-simple-bar>span{color:#78350f !important;font-size:14px !important;font-weight:800 !important;}",
        "html body .sl-p147-simple-btn{background-color:#b45309 !important;background-image:linear-gradient(135deg,#d97706,#b45309) !important;border:2px solid #92400e !important;color:#ffffff !important;border-radius:11px !important;font-size:14.5px !important;font-weight:900 !important;padding:8px 16px !important;box-shadow:0 2px 6px rgba(180,83,9,0.22) !important;}",
        "html body #v14-p74-eval-popup .v19-p127-purge-status,html body #v14-p75-inline-result-wrap .v19-p127-purge-status{background:#f0fdf4 !important;border:1.5px solid #86efac !important;border-radius:10px !important;padding:8px 12px !important;color:#166534 !important;font-weight:800 !important;}",
        "html body #v14-p74-eval-popup .v18-p38-ribbon,html body #v14-p75-inline-result-wrap .v18-p38-ribbon{background:#ffffff !important;border:2px solid #93c5fd !important;border-radius:14px !important;padding:10px 14px !important;color:#1e293b !important;}",
        "html body #v14-p74-eval-popup .v18-p38-ribbon span,html body #v14-p75-inline-result-wrap .v18-p38-ribbon span{color:#334155 !important;}",
        "html body #v14-p74-eval-popup .v18-p38-badge,html body #v14-p75-inline-result-wrap .v18-p38-badge{background:#dcfce7 !important;border:1.5px solid #16a34a !important;color:#166534 !important;font-weight:900 !important;padding:3px 10px !important;border-radius:999px !important;}",
        "html body #v14-p74-eval-popup .v18-p38-desc,html body #v14-p75-inline-result-wrap .v18-p38-desc{color:#334155 !important;font-weight:700 !important;}",
        "html body #v14-p74-eval-popup .v18-p38-kw,html body #v14-p75-inline-result-wrap .v18-p38-kw{background:#fef3c7 !important;border:1.5px solid #f59e0b !important;color:#92400e !important;font-weight:800 !important;padding:2px 9px !important;border-radius:999px !important;}",
        "html body #v14-p74-eval-popup .v18-p38-step,html body #v14-p75-inline-result-wrap .v18-p38-step{background:#f1f5f9 !important;border:1.5px solid #cbd5e1 !important;color:#334155 !important;font-weight:800 !important;}",
        "html body #v14-p74-eval-popup .v18-p38-step.on,html body #v14-p74-eval-popup .v18-p38-step.active,html body #v14-p75-inline-result-wrap .v18-p38-step.on,html body #v14-p75-inline-result-wrap .v18-p38-step.active{background:#e0f2fe !important;border-color:#0284c7 !important;color:#0369a1 !important;}",
        "html body #v14-p74-eval-popup .v14-pk-ev-box,html body #v14-p75-inline-result-wrap .v14-pk-ev-box{background:transparent !important;border:none !important;padding:6px 0 0 !important;color:#1e293b !important;}",
        "html body .v14-pk-ev-box>div:first-child{background:#fffdf5 !important;border:2px solid #fbbf24 !important;border-radius:14px !important;padding:12px 16px !important;margin-bottom:14px !important;box-shadow:0 3px 10px rgba(245,158,11,0.08) !important;}",
        "html body .v14-pk-ev-box>div:first-child>div:first-child{color:#b45309 !important;font-size:clamp(18px,2.2vw,23px) !important;}",
        "html body .v14-pk-ev-box>div:first-child span[style*='#4ade80']{color:#15803d !important;background:#dcfce7 !important;border:1.5px solid #86efac !important;padding:4px 12px !important;border-radius:999px !important;font-size:15.5px !important;}",
        "html body .v14-pk-ev-box .v14-n-speak-res-btn{background:#e0f2fe !important;border:2px solid #0284c7 !important;color:#0369a1 !important;border-radius:11px !important;padding:8px 15px !important;font-size:14.5px !important;font-weight:900 !important;}",
        "html body #v14-p74-eval-popup .v14-pk-pill,html body #v14-p75-inline-result-wrap .v14-pk-pill{background:#eff6ff !important;border:1.5px solid #93c5fd !important;color:#1d4ed8 !important;font-weight:800 !important;}",
        "html body .sl-p135-srl-wrap{gap:14px !important;margin-top:8px !important;font-size:15px !important;}",
        "html body .sl-p135-phase-hdr{background:#eff6ff !important;border:2px solid #93c5fd !important;border-left:7px solid #0284c7 !important;border-radius:13px !important;padding:10px 15px !important;color:#0369a1 !important;font-size:16.5px !important;font-weight:900 !important;line-height:1.5 !important;margin-top:6px !important;}",
        "html body .sl-p135-phase-hdr.sl-p199-ph-during{background:#f0fdf4 !important;border-color:#6ee7b7 !important;border-left-color:#10b981 !important;color:#047857 !important;}",
        "html body .sl-p135-phase-hdr.sl-p199-ph-after{background:#fffbeb !important;border-color:#fcd34d !important;border-left-color:#f59e0b !important;color:#b45309 !important;}",
        "html body .sl-p139-phase-ref{display:block !important;margin-left:0 !important;margin-top:3px !important;font-size:12px !important;font-weight:700 !important;color:#475569 !important;}",
        "html body .sl-p135-grid,html body .sl-p135-grid-4{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:14px !important;align-items:stretch !important;}",
        "html body .sl-p135-wide-body{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:10px 14px !important;margin-top:4px !important;}",
        "@media (max-width:820px){html body .sl-p135-grid,html body .sl-p135-grid-4,html body .sl-p135-wide-body{grid-template-columns:1fr !important;}}",
        "html body .sl-p135-card{background:#ffffff !important;border:2px solid #93c5fd !important;border-left:7px solid #0284c7 !important;border-radius:15px !important;padding:14px 16px !important;gap:10px !important;font-size:15px !important;line-height:1.75 !important;color:#1e293b !important;box-shadow:0 3px 10px rgba(15,23,42,0.06) !important;}",
        "html body .sl-p135-grid-4 .sl-p135-card:not(.is-rest){border-color:#6ee7b7 !important;border-left-color:#10b981 !important;}",
        "html body .sl-p135-grid .sl-p135-card:not(.is-rest){border-color:#fde68a !important;border-left-color:#f59e0b !important;}",
        "html body .sl-p135-card.is-rest{opacity:1 !important;background:#f8fafc !important;border:2px dashed #cbd5e1 !important;border-left:7px solid #94a3b8 !important;color:#334155 !important;box-shadow:none !important;}",
        "html body .sl-p135-card-top{border-bottom:2px dashed #e2e8f0 !important;padding-bottom:8px !important;margin-bottom:2px !important;gap:8px !important;}",
        "html body .sl-p135-card-name{font-size:16.5px !important;font-weight:900 !important;color:#0f172a !important;}",
        "html body .sl-p139-teacher-ref{font-size:12px !important;color:#475569 !important;margin-top:4px !important;line-height:1.45 !important;}",
        "html body .sl-p135-badge{padding:4px 12px !important;font-size:13px !important;font-weight:900 !important;border-radius:999px !important;border-width:1.5px !important;}",
        "html body .sl-p135-b-lv{background:#e0f2fe !important;border-color:#0284c7 !important;color:#0369a1 !important;}",
        "html body .sl-p135-b-maru{background:#dcfce7 !important;border-color:#16a34a !important;color:#166534 !important;}",
        "html body .sl-p135-b-rest{background:#f1f5f9 !important;border-color:#94a3b8 !important;color:#475569 !important;}",
        "html body .sl-p135-b-noscore{background:#f1f5f9 !important;border-color:#94a3b8 !important;color:#475569 !important;}",
        "html body .sl-p139-badge-sub{font-size:11px !important;color:#475569 !important;opacity:1 !important;}",
        "html body .sl-p135-sec,html body .sl-p135-wide-body .sl-p135-sec{background:#f8fafc !important;border:1.5px solid #e2e8f0 !important;border-radius:11px !important;padding:10px 13px !important;color:#1e293b !important;font-size:15px !important;line-height:1.75 !important;}",
        "html body .sl-p135-sec:has(.sl-p135-c-cheer){background:#fffdf5 !important;border-color:#fde68a !important;}",
        "html body .sl-p135-sec:has(.sl-p135-c-basis){background:#f0f9ff !important;border-color:#bae6fd !important;}",
        "html body .sl-p135-sec:has(.sl-p135-c-keep){background:#f0fdf4 !important;border-color:#bbf7d0 !important;}",
        "html body .sl-p135-sec:has(.sl-p135-c-next){background:#fff7ed !important;border-color:#fed7aa !important;}",
        "html body .sl-p135-lbl{font-size:14px !important;font-weight:900 !important;margin-bottom:4px !important;}",
        "html body .sl-p135-c-cheer{color:#b45309 !important;}",
        "html body .sl-p135-c-basis{color:#0369a1 !important;}",
        "html body .sl-p135-c-keep{color:#15803d !important;}",
        "html body .sl-p135-c-next{color:#c2410c !important;}",
        "html body .sl-p135-teacher-box{background:#eff6ff !important;border:2px solid #3b82f6 !important;border-radius:15px !important;padding:12px 16px !important;color:#1e293b !important;font-size:14.5px !important;margin-top:6px !important;}",
        "html body .sl-p135-teacher-box>summary{color:#1e3a8a !important;font-size:15.5px !important;font-weight:900 !important;}",
        "html body .sl-p135-teacher-grid{gap:10px !important;margin-top:10px !important;}",
        "html body .sl-p135-teacher-card{background:#ffffff !important;border:1.5px solid #93c5fd !important;border-radius:11px !important;padding:10px 13px !important;color:#1e293b !important;font-size:14px !important;line-height:1.65 !important;}",
        "html body .sl-p135-teacher-card b{color:#1d4ed8 !important;font-size:14px !important;margin-bottom:4px !important;}",
        "html body .sl-p135-teacher-box>div[style*='rgba(15,23,42']{background:#fffbeb !important;border:1.5px solid #fcd34d !important;color:#78350f !important;font-size:14.5px !important;padding:10px 13px !important;}",
        "html body .sl-p135-copy-btn{background:#0284c7 !important;color:#ffffff !important;border-radius:9px !important;padding:7px 14px !important;font-size:13.5px !important;font-weight:800 !important;}",
        "html body .sl-p135-collapsed{background:#ffffff !important;border:1.5px solid #cbd5e1 !important;border-radius:12px !important;padding:8px 12px !important;color:#1e293b !important;}",
        "html body .sl-p135-collapsed>summary{color:#0369a1 !important;font-size:14px !important;}",
        "html body #v14-p74-eval-popup [style*='color:#94a3b8'],html body #v14-p74-eval-popup [style*='color:#cbd5e1'],html body #v14-p75-inline-result-wrap [style*='color:#94a3b8']{color:#475569 !important;}",
        "html body #v14-p74-eval-popup .v14-pk-adv1,html body #v14-p74-eval-popup .v14-pk-adv2{background:#ffffff !important;border:2px solid #93c5fd !important;color:#1e293b !important;}",
        "html body #v14-p74-eval-popup .v14-pk-grid2>div{background:#ffffff !important;border:2px solid #cbd5e1 !important;color:#1e293b !important;}",
        "html body .sl-p200-overall-cheer{background:#fffdf5 !important;border:2.5px solid #f59e0b !important;border-left:8px solid #d97706 !important;border-radius:16px !important;padding:14px 18px !important;color:#1e293b !important;box-shadow:0 4px 12px rgba(245,158,11,0.12) !important;}",
        "html body .sl-p200-overall-cheer-ttl{font-size:16.5px !important;font-weight:900 !important;color:#b45309 !important;margin-bottom:5px !important;display:flex !important;align-items:center !important;justify-content:space-between !important;flex-wrap:wrap !important;gap:6px !important;}",
        "html body .sl-p200-overall-cheer-body{font-size:15.5px !important;font-weight:700 !important;color:#1e293b !important;line-height:1.8 !important;}",
        "html body .sl-p135-wide-body.sl-p200-cols-3{grid-template-columns:repeat(3,minmax(0,1fr)) !important;}",
        "@media (max-width:900px){html body .sl-p135-wide-body.sl-p200-cols-3{grid-template-columns:1fr !important;}}",
        "html body .sl-p135-sec.sl-p200-t-fact{background:#f0f9ff !important;border-color:#bae6fd !important;}",
        "html body .sl-p135-sec.sl-p200-t-check{background:#faf5ff !important;border-color:#e9d5ff !important;}",
        "html body .sl-p135-sec.sl-p200-t-keep{background:#f0fdf4 !important;border-color:#bbf7d0 !important;}",
        "html body .sl-p135-sec.sl-p200-t-next{background:#fff7ed !important;border-color:#fed7aa !important;}",
        "html body .sl-p135-sec.sl-p200-t-bridge{background:#ecfeff !important;border-color:#a5f3fc !important;}",
        "html body .sl-p135-sec.sl-p200-t-role{background:#f8fafc !important;border-color:#cbd5e1 !important;}",
        "html body .sl-p200-lbl-fact{color:#0369a1 !important;}",
        "html body .sl-p200-lbl-check{color:#7e22ce !important;}",
        "html body .sl-p200-lbl-keep{color:#15803d !important;}",
        "html body .sl-p200-lbl-next{color:#c2410c !important;}",
        "html body .sl-p200-lbl-bridge{color:#0e7490 !important;}",
        "html body .sl-p200-lbl-role{color:#475569 !important;}",
        "html body .sl-p200-cnt-chip{display:inline-block !important;margin-left:6px !important;padding:1px 8px !important;border-radius:999px !important;background:#f1f5f9 !important;border:1px solid #cbd5e1 !important;color:#475569 !important;font-size:11.5px !important;font-weight:800 !important;vertical-align:middle !important;}",
        /* === PHASE203_CSS_START === */
        "html body .sl-p135-srl-wrap,html body .v14-pk-ev-box{font-family:'BIZ UDPGothic','UD Digi Kyokasho N-R','Hiragino Maru Gothic ProN','Yu Gothic UI','Meiryo',sans-serif !important;letter-spacing:0.02em !important;}",
        "html body .sl-p200-overall-cheer{background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%) !important;border:3px solid #d97706 !important;border-left:11px solid #b45309 !important;border-radius:18px !important;padding:16px 20px !important;box-shadow:0 6px 18px rgba(180,83,9,0.16) !important;}",
        "html body .sl-p200-overall-cheer-ttl{font-size:20px !important;font-weight:900 !important;color:#92400e !important;margin-bottom:8px !important;padding-bottom:6px !important;border-bottom:2px solid rgba(217,119,6,0.35) !important;}",
        "html body .sl-p200-overall-cheer-body{font-size:16.5px !important;font-weight:700 !important;color:#1e293b !important;line-height:1.85 !important;}",
        "html body .sl-p135-phase-hdr{font-size:19px !important;font-weight:900 !important;padding:12px 18px !important;border-radius:14px !important;border-width:2.5px !important;border-left-width:10px !important;box-shadow:0 3px 8px rgba(15,23,42,0.07) !important;margin-top:10px !important;}",
        "html body .sl-p135-card{border-width:2.5px !important;border-left-width:9px !important;border-radius:16px !important;padding:16px 18px !important;box-shadow:0 4px 14px rgba(15,23,42,0.08) !important;}",
        "html body .sl-p135-card-name{font-size:18.5px !important;font-weight:900 !important;color:#0f172a !important;letter-spacing:0.03em !important;line-height:1.4 !important;}",
        "html body .sl-p135-badge{font-size:14px !important;padding:5px 14px !important;font-weight:900 !important;box-shadow:0 2px 5px rgba(15,23,42,0.08) !important;}",
        "html body .sl-p135-sec,html body .sl-p135-wide-body .sl-p135-sec{padding:12px 15px !important;border-width:2px !important;border-radius:13px !important;font-size:15.5px !important;line-height:1.82 !important;}",
        "html body .sl-p135-lbl{display:inline-block !important;font-size:15.5px !important;font-weight:900 !important;padding:3px 11px !important;border-radius:999px !important;margin-bottom:7px !important;letter-spacing:0.02em !important;}",
        "html body .sl-p200-lbl-fact{background:#dbeafe !important;color:#1e40af !important;border:1.5px solid #60a5fa !important;}",
        "html body .sl-p200-lbl-check{background:#f3e8ff !important;color:#6b21a8 !important;border:1.5px solid #c084fc !important;}",
        "html body .sl-p200-lbl-keep{background:#dcfce7 !important;color:#166534 !important;border:1.5px solid #4ade80 !important;}",
        "html body .sl-p200-lbl-next{background:#ffedd5 !important;color:#9a3412 !important;border:1.5px solid #fb923c !important;}",
        "html body .sl-p200-lbl-bridge{background:#cffafe !important;color:#155e75 !important;border:1.5px solid #22d3ee !important;}",
        "html body .sl-p200-lbl-role{background:#e2e8f0 !important;color:#334155 !important;border:1.5px solid #94a3b8 !important;}",
        "html body .sl-p200-sec-body{font-size:15.5px !important;font-weight:600 !important;color:#1e293b !important;line-height:1.85 !important;}",
/* === PHASE203_CSS_END === */
        "@media print{html[data-sl-p136-tab-root='1'],html[data-sl-p136-tab-root='1'] body,#v14-p74-eval-popup,#v14-p74-eval-popup .v14-p75-panel{background:#ffffff !important;box-shadow:none !important;border:none !important;}}"
      ].join("");
      document.head.appendChild(st);
    }

    function fmtP74DateTime(d) {
      var dt = d instanceof Date ? d : new Date();
      var y = dt.getFullYear();
      var mo = ("0" + (dt.getMonth() + 1)).slice(-2);
      var da = ("0" + dt.getDate()).slice(-2);
      var hh = ("0" + dt.getHours()).slice(-2);
      var mm = ("0" + dt.getMinutes()).slice(-2);
      return y + "年" + mo + "月" + da + "日 " + hh + ":" + mm;
    }

    function buildP74MetaFields(r) {
      var m = (r && r._p74Meta) || {};
      var authorParts = [];
      if (m.school) authorParts.push(m.school);
      var classTag = [m.grade || r.gradeLabel || "", m.cls || "", m.num ? (m.num + "番") : ""].filter(Boolean).join(" ");
      if (classTag) authorParts.push(classTag);
      authorParts.push(m.name ? m.name : "氏名未入力");
      var authorText = authorParts.join(" ／ ");

      var resolvedSubjRaw = (m.subject !== undefined && m.subject !== null) ? String(m.subject) : String(r.subject || "");
      if (resolvedSubjRaw === "情報・総合・その他" && (r._subjectUnconfirmed || r._v23NeedsSubjectConfirm || !r._v23AutoSubject)) {
        resolvedSubjRaw = "";
      }
      var studyParts = [];
      studyParts.push("教科：" + (resolvedSubjRaw || "未選択（上のリストから選択可）"));
      if (m.submitModeLabel) studyParts.push("提出：" + m.submitModeLabel);
      if (m.studyMinutes > 0) studyParts.push("学習時間：約" + m.studyMinutes + "分");
      if (Array.isArray(m.effortTags) && m.effortTags.length) studyParts.push("工夫：" + m.effortTags.join("・"));
      if (m.attachedFileName) studyParts.push("添付：" + m.attachedFileName + (m.attachedMeta ? ("（" + m.attachedMeta + "）") : ""));
      var headLine = studyParts.join(" ／ ");
      var detailLines = [];
      if (m.bodySummary) detailLines.push("学習内容：" + m.bodySummary);
      if (m.reflSummary) detailLines.push("振り返り：" + m.reflSummary);
      var overviewText = headLine + (detailLines.length ? ("\n" + detailLines.join(" ／ ")) : "");

      var phList = getPrintHistory();
      var latestPrint = phList.length ? phList[phList.length - 1].printedAt : "";
      var effectivePrintedAt = m.printedAt || latestPrint || "未印刷（印刷時に日時が入ります）";
      return {
        createdAt: m.createdAt || fmtP74DateTime(new Date()),
        printedAt: effectivePrintedAt,
        printCount: phList.length,
        subject: resolvedSubjRaw,
        authorText: authorText,
        hasName: !!m.name,
        overviewText: overviewText
      };
    }

    var PRINT_HISTORY_KEY = "sl_v14_home_study_print_history_v1";
    function getPrintHistory() {
      try {
        if (typeof localStorage === "undefined") return [];
        var raw = localStorage.getItem(PRINT_HISTORY_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) { return []; }
    }
    function recordPrintHistory(info) {
      var o = info || {};
      var now = new Date();
      var printedAt = o.printedAt || fmtP74DateTime(now);
      var arr = getPrintHistory();
      var entry = {
        seq: arr.length + 1,
        printedAt: printedAt,
        iso: now.toISOString(),
        subject: String(o.subject || ""),
        fileName: String(o.fileName || ""),
        pageLabel: String(o.pageLabel || "1ページ"),
        mode: String(o.mode || "単票印刷")
      };
      arr.push(entry);
      if (arr.length > 500) arr = arr.slice(arr.length - 500);
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(PRINT_HISTORY_KEY, JSON.stringify(arr));
      } catch (_) { void _; }
      refreshPrintHistoryDom(printedAt, arr.length);
      return { entry: entry, totalCount: arr.length, latestPrintedAt: printedAt };
    }
    function refreshPrintHistoryDom(latestPrintedAt, totalCount) {
      if (typeof document === "undefined") return;
      var ph = (typeof totalCount === "number") ? null : getPrintHistory();
      var cnt = (typeof totalCount === "number") ? totalCount : (ph ? ph.length : 0);
      var lastDt = latestPrintedAt || (ph && ph.length ? ph[ph.length - 1].printedAt : "未印刷（印刷時に日時が入ります）");
      var pNodes = document.querySelectorAll(".v14-p75-printed-at");
      for (var i = 0; i < pNodes.length; i++) pNodes[i].textContent = lastDt;
      var cNodes = document.querySelectorAll(".v14-p132m-print-count");
      for (var j = 0; j < cNodes.length; j++) cNodes[j].textContent = "（印刷回数：" + cnt + "回）";
      var bNodes = document.querySelectorAll("[data-v14-print-history-btn='1']");
      for (var k = 0; k < bNodes.length; k++) bNodes[k].textContent = "📋 印刷履歴（" + cnt + "回）";
    }
    function filterPrintHistory(list, opts) {
      var src = Array.isArray(list) ? list : getPrintHistory();
      var o = opts && typeof opts === "object" ? opts : {};
      var subj = String(o.subject || "").trim();
      var mode = String(o.mode || "").trim();
      var q = String(o.query || "").trim().toLowerCase();
      var desc = !!o.desc;
      var indexed = src.map(function (item, idx) {
        return { no: idx + 1, item: item || {} };
      });
      var filtered = indexed.filter(function (row) {
        var it = row.item;
        if (subj && String(it.subject || "") !== subj) return false;
        if (mode && String(it.mode || "印刷") !== mode) return false;
        if (q) {
          var blob = [it.printedAt || "", it.subject || "", it.pageLabel || "", it.fileName || "", it.mode || ""].join(" ").toLowerCase();
          if (blob.indexOf(q) === -1) return false;
        }
        return true;
      });
      if (desc) filtered.reverse();
      return filtered;
    }
    function sanitizePrintHistCsvCell(val) {
      var s = String(val == null ? "" : val).replace(/\r?\n/g, " ");
      var v24 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
      if (v24 && typeof v24.sanitizeCsvCell === "function") {
        s = String(v24.sanitizeCsvCell(s));
      } else if (/^[=+\-@\t\r]/.test(s)) {
        s = "'" + s;
      }
      return '"' + s.replace(/"/g, '""') + '"';
    }
    function buildPrintHistoryCsv(rows) {
      var list = Array.isArray(rows) ? rows : filterPrintHistory(getPrintHistory(), {});
      var lines = [["回数", "印刷日時", "種別", "教科", "ページ", "ファイル名"].map(sanitizePrintHistCsvCell).join(",")];
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        var it = r && r.item ? r.item : (r || {});
        var no = (r && typeof r.no === "number") ? r.no : (i + 1);
        lines.push([
          "第" + no + "回",
          it.printedAt || "",
          it.mode || "印刷",
          it.subject || "",
          it.pageLabel || "",
          it.fileName || ""
        ].map(sanitizePrintHistCsvCell).join(","));
      }
      return "\uFEFF" + lines.join("\r\n");
    }
    function openPrintHistoryModal() {
      if (typeof document === "undefined" || !document.body) return;
      var exist = document.getElementById("v14-p132m-print-history-modal");
      if (exist && exist.parentNode) exist.parentNode.removeChild(exist);
      var sortDesc = false;
      var filterSubj = "";
      var filterMode = "";
      var searchWord = "";
      var ov = document.createElement("div");
      ov.id = "v14-p132m-print-history-modal";
      ov.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:rgba(2,6,23,.84);display:flex;align-items:center;justify-content:center;padding:16px;";
      function closeHist() {
        if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
        document.removeEventListener("keydown", onEsc, true);
      }
      function onEsc(ev) {
        if (ev && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); closeHist(); }
      }
      document.addEventListener("keydown", onEsc, true);
      ov.addEventListener("click", function (ev) { if (ev.target === ov) closeHist(); });

      var listInit = getPrintHistory();
      var totalInit = listInit.length;
      var latestInit = totalInit ? listInit[totalInit - 1].printedAt : "未印刷";

      var box = document.createElement("div");
      box.style.cssText = "width:min(860px,96vw);max-height:88vh;display:flex;flex-direction:column;background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;padding:18px 20px;box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.6);";

      // Header
      var hdr = document.createElement("div");
      hdr.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,.35);";
      var titleWrap = document.createElement("div");
      var titleEl = document.createElement("strong");
      titleEl.style.cssText = "font-size:20px;color:#fef08a;";
      titleEl.textContent = "🖨️ 印刷履歴一覧（時系列）";
      var statEl = document.createElement("div");
      statEl.style.cssText = "margin-top:4px;font-size:15px;color:#bae6fd;font-weight:700;";
      statEl.appendChild(document.createTextNode("印刷合計回数："));
      var cntSpan = document.createElement("span");
      cntSpan.style.cssText = "color:#4ade80;font-size:18px;font-weight:900;";
      cntSpan.textContent = totalInit + "回";
      statEl.appendChild(cntSpan);
      statEl.appendChild(document.createTextNode(" ／ 直近の印刷日時：" + String(latestInit || "未印刷")));
      titleWrap.appendChild(titleEl);
      titleWrap.appendChild(statEl);

      var closeTopBtn = document.createElement("button");
      closeTopBtn.type = "button";
      closeTopBtn.id = "v14-p132m-hist-close-top";
      closeTopBtn.style.cssText = "padding:8px 16px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;";
      closeTopBtn.textContent = "✕ 閉じる";
      closeTopBtn.onclick = closeHist;
      hdr.appendChild(titleWrap);
      hdr.appendChild(closeTopBtn);
      box.appendChild(hdr);

      // Filter & controls bar (Phase 165)
      var ctrlBar = document.createElement("div");
      ctrlBar.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 6px;";

      var orderLabel = document.createElement("span");
      orderLabel.style.cssText = "font-size:13px;color:#cbd5e1;font-weight:700;";
      var sortBtn = document.createElement("button");
      sortBtn.type = "button";
      sortBtn.id = "v14-p132m-hist-sort";
      sortBtn.style.cssText = "padding:5px 11px;border-radius:7px;border:1px solid #38bdf8;background:#1e293b;color:#e0f2fe;font-size:12.5px;font-weight:700;cursor:pointer;";

      var subjSel = document.createElement("select");
      subjSel.id = "v14-p165-hist-subj";
      subjSel.style.cssText = "padding:5px 9px;border-radius:7px;border:1px solid #38bdf8;background:#fffbeb;color:#1e293b;font-size:12.5px;font-weight:700;";
      var subjOptAll = document.createElement("option");
      subjOptAll.value = "";
      subjOptAll.textContent = "教科：すべて";
      subjSel.appendChild(subjOptAll);
      var subjSet = {};
      listInit.forEach(function (it) { if (it && it.subject) subjSet[it.subject] = true; });
      Object.keys(subjSet).sort().forEach(function (s) {
        var o = document.createElement("option");
        o.value = s;
        o.textContent = s;
        subjSel.appendChild(o);
      });

      var modeSel = document.createElement("select");
      modeSel.id = "v14-p165-hist-mode";
      modeSel.style.cssText = "padding:5px 9px;border-radius:7px;border:1px solid #38bdf8;background:#020617;color:#f8fafc;font-size:12.5px;font-weight:700;";
      var modeOptAll = document.createElement("option");
      modeOptAll.value = "";
      modeOptAll.textContent = "種別：すべて";
      modeSel.appendChild(modeOptAll);
      var modeSet = {};
      listInit.forEach(function (it) { var m = (it && it.mode) || "印刷"; modeSet[m] = true; });
      Object.keys(modeSet).sort().forEach(function (m) {
        var o = document.createElement("option");
        o.value = m;
        o.textContent = m;
        modeSel.appendChild(o);
      });

      var qInp = document.createElement("input");
      qInp.type = "search";
      qInp.id = "v14-p165-hist-q";
      qInp.placeholder = "🔍 教科・ページ・ファイル名";
      qInp.style.cssText = "flex:1 1 170px;min-width:140px;padding:5px 9px;border-radius:7px;border:1px solid #64748b;background:#020617;color:#f8fafc;font-size:12.5px;";

      var resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.id = "v14-p165-hist-reset";
      resetBtn.style.cssText = "padding:5px 10px;border-radius:7px;border:1px solid #94a3b8;background:#334155;color:#f8fafc;font-size:12px;font-weight:700;cursor:pointer;";
      resetBtn.textContent = "↺ 解除";

      var csvBtn = document.createElement("button");
      csvBtn.type = "button";
      csvBtn.id = "v14-p165-hist-csv";
      csvBtn.style.cssText = "padding:5px 11px;border-radius:7px;border:1px solid #6ee7b7;background:#047857;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;";
      csvBtn.textContent = "📥 CSV保存";

      ctrlBar.appendChild(orderLabel);
      ctrlBar.appendChild(sortBtn);
      ctrlBar.appendChild(subjSel);
      ctrlBar.appendChild(modeSel);
      ctrlBar.appendChild(qInp);
      ctrlBar.appendChild(resetBtn);
      ctrlBar.appendChild(csvBtn);
      box.appendChild(ctrlBar);

      // Summary bar
      var sumBar = document.createElement("div");
      sumBar.id = "v14-p165-hist-summary";
      sumBar.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;font-size:12.5px;color:#cbd5e1;";
      box.appendChild(sumBar);

      // Table
      var tblWrap = document.createElement("div");
      tblWrap.style.cssText = "flex:1;overflow:auto;border:1px solid rgba(148,163,184,.3);border-radius:8px;background:rgba(15,23,42,.65);";
      var tbl = document.createElement("table");
      tbl.style.cssText = "width:100%;border-collapse:collapse;font-size:14.5px;text-align:left;";
      var thead = document.createElement("thead");
      var hTr = document.createElement("tr");
      hTr.style.cssText = "background:#1e293b;color:#7dd3fc;position:sticky;top:0;";
      [
        ["回数", "padding:8px 10px;white-space:nowrap;"],
        ["印刷日時", "padding:8px 10px;white-space:nowrap;"],
        ["種別", "padding:8px 10px;white-space:nowrap;"],
        ["対象（教科・ページ・ファイル）", "padding:8px 10px;"]
      ].forEach(function (col) {
        var th = document.createElement("th");
        th.style.cssText = col[1];
        th.textContent = col[0];
        hTr.appendChild(th);
      });
      thead.appendChild(hTr);
      var tbody = document.createElement("tbody");
      tbl.appendChild(thead);
      tbl.appendChild(tbody);
      tblWrap.appendChild(tbl);
      box.appendChild(tblWrap);

      // Footer
      var ftr = document.createElement("div");
      ftr.style.cssText = "display:flex;justify-content:flex-end;margin-top:12px;";
      var closeBtmBtn = document.createElement("button");
      closeBtmBtn.type = "button";
      closeBtmBtn.id = "v14-p132m-hist-close-btm";
      closeBtmBtn.style.cssText = "padding:8px 18px;border-radius:8px;border:1.5px solid #fca5a5;background:#dc2626;color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;";
      closeBtmBtn.textContent = "✕ 閉じる";
      closeBtmBtn.onclick = closeHist;
      ftr.appendChild(closeBtmBtn);
      box.appendChild(ftr);
      ov.appendChild(box);

      function renderRows() {
        var allList = getPrintHistory();
        var view = filterPrintHistory(allList, {
          subject: filterSubj,
          mode: filterMode,
          query: searchWord,
          desc: sortDesc
        });
        orderLabel.textContent = "表示順：" + (sortDesc ? "新しい順（降順）" : "時系列順（古い順・第1回〜最新）");
        sortBtn.textContent = "⇅ " + (sortDesc ? "古い順（時系列）に切替" : "新しい順に切替");

        while (sumBar.firstChild) sumBar.removeChild(sumBar.firstChild);
        var sumCount = document.createElement("span");
        sumCount.style.cssText = "font-weight:800;color:#e0f2fe;";
        sumCount.textContent = "表示中：" + view.length + "件 / 全" + allList.length + "件";
        sumBar.appendChild(sumCount);
        var bySubj = {};
        view.forEach(function (r) {
          var s = (r.item && r.item.subject) || "未設定";
          bySubj[s] = (bySubj[s] || 0) + 1;
        });
        Object.keys(bySubj).slice(0, 8).forEach(function (s) {
          var pill = document.createElement("span");
          pill.style.cssText = "padding:2px 8px;border-radius:999px;background:rgba(30,41,59,.9);border:1px solid rgba(56,189,248,.45);color:#bae6fd;font-size:11.5px;font-weight:700;";
          pill.textContent = s + "：" + bySubj[s] + "回";
          sumBar.appendChild(pill);
        });

        while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
        if (!view.length) {
          var empTr = document.createElement("tr");
          var empTd = document.createElement("td");
          empTd.colSpan = 4;
          empTd.style.cssText = "padding:22px;text-align:center;color:#cbd5e1;";
          empTd.textContent = allList.length
            ? "条件に一致する印刷履歴がありません。「↺ 解除」で全件表示に戻ります。"
            : "まだ印刷履歴はありません。印刷を実行すると日時と回数が時系列で記録されます。";
          empTr.appendChild(empTd);
          tbody.appendChild(empTr);
          return;
        }
        for (var i = 0; i < view.length; i++) {
          var row = view[i];
          var item = row.item;
          var subTxt = [item.subject, item.pageLabel, item.fileName].filter(Boolean).join(" ／ ") || "家庭学習 評価結果シート";
          var tr = document.createElement("tr");
          tr.style.cssText = "border-bottom:1px solid rgba(148,163,184,.25);";

          var td1 = document.createElement("td");
          td1.style.cssText = "padding:8px 10px;font-weight:800;color:#fef08a;white-space:nowrap;";
          td1.textContent = "第" + row.no + "回";

          var td2 = document.createElement("td");
          td2.style.cssText = "padding:8px 10px;font-weight:700;color:#f8fafc;white-space:nowrap;";
          td2.textContent = String(item.printedAt || "");

          var td3 = document.createElement("td");
          td3.style.cssText = "padding:8px 10px;color:#bae6fd;font-size:13.5px;";
          td3.textContent = String(item.mode || "印刷");

          var td4 = document.createElement("td");
          td4.style.cssText = "padding:8px 10px;color:#e2e8f0;font-size:13.5px;word-break:break-all;";
          td4.textContent = subTxt;

          tr.appendChild(td1);
          tr.appendChild(td2);
          tr.appendChild(td3);
          tr.appendChild(td4);
          tbody.appendChild(tr);
        }
      }

      sortBtn.onclick = function () { sortDesc = !sortDesc; renderRows(); };
      subjSel.onchange = function () { filterSubj = subjSel.value || ""; renderRows(); };
      modeSel.onchange = function () { filterMode = modeSel.value || ""; renderRows(); };
      qInp.oninput = function () { searchWord = qInp.value || ""; renderRows(); };
      resetBtn.onclick = function () {
        filterSubj = "";
        filterMode = "";
        searchWord = "";
        subjSel.value = "";
        modeSel.value = "";
        qInp.value = "";
        renderRows();
      };
      csvBtn.onclick = function () {
        var rows = filterPrintHistory(getPrintHistory(), {
          subject: filterSubj,
          mode: filterMode,
          query: searchWord,
          desc: sortDesc
        });
        var csv = buildPrintHistoryCsv(rows);
        if (typeof Blob !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
          var blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          var dt = new Date();
          var ymd = String(dt.getFullYear()) + String(dt.getMonth() + 1).padStart(2, "0") + String(dt.getDate()).padStart(2, "0");
          a.href = url;
          a.download = "home_study_print_history_" + ymd + ".csv";
          document.body.appendChild(a);
          a.click();
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        }
      };

      renderRows();
      document.body.appendChild(ov);
    }
    if (typeof document !== "undefined" && !SL.__SL_V14_P132M_HIST_DELEGATE__) {
      SL.__SL_V14_P132M_HIST_DELEGATE__ = true;
      document.addEventListener("click", function (ev) {
        var t = ev && ev.target && ev.target.closest ? ev.target.closest("[data-v14-print-history-btn='1']") : null;
        if (!t) return;
        ev.preventDefault();
        openPrintHistoryModal();
      });
    }

    function buildMetaCardHtml(meta, idPrefix) {
      var pCnt = typeof meta.printCount === "number" ? meta.printCount : getPrintHistory().length;
      return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 16px;margin-bottom:12px;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,.78);border:1px solid rgba(148,163,184,.36);font-size:16px;line-height:1.65;">' +
        '<div><span style="color:#7dd3fc;font-weight:800;">🗓 作成日時：</span><span>' + esc(meta.createdAt) + '</span></div>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">' +
          '<span style="color:#7dd3fc;font-weight:800;">🖨 印刷日時：</span>' +
          '<span class="v14-p75-printed-at" id="' + idPrefix + '-printed-at">' + esc(meta.printedAt) + '</span>' +
          '<span class="v14-p132m-print-count" style="color:#fef08a;font-weight:800;font-size:14.5px;">（印刷回数：' + pCnt + '回）</span>' +
          '<button type="button" data-v14-print-history-btn="1" style="padding:3px 10px;border-radius:999px;border:1.5px solid #38bdf8;background:#1e293b;color:#e0f2fe;font-size:13px;font-weight:800;cursor:pointer;">📋 印刷履歴（' + pCnt + '回）</button>' +
        '</div>' +
        '<div style="grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
          '<span style="color:#7dd3fc;font-weight:800;">👤 作成者：</span>' +
          '<span class="v14-p75-author-text" id="' + idPrefix + '-author-text">' + esc(meta.authorText) + '</span>' +
          (!meta.hasName
            ? '<input class="v14-p75-name-quick" id="' + idPrefix + '-name-quick" type="text" placeholder="印刷用に氏名を入力（任意）" style="padding:4px 10px;border-radius:6px;border:1px solid rgba(125,211,252,.55);background:rgba(15,23,42,.92);color:#f8fafc;font-size:14px;width:230px;">'
            : '') +
        '</div>' +
        (function () {
          var normMetaSubj = (function (s) {
            var v = String(s || "").trim();
            if (!v || v === "情報・総合・その他" || v === "複数教科") return "";
            if (v === "英語・外国語" || v === "外国語") return "英語";
            if (v === "図画工作・美術" || v === "美術・図工") return "美術";
            if (v === "算数・数学") return (/中/.test(String(meta.grade || "")) ? "数学" : "算数");
            return subjects.indexOf(v) >= 0 ? v : "";
          })(meta.subject);
          var validSubj = !!normMetaSubj;
          if (validSubj) meta.subject = normMetaSubj;
          return '<div style="grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 10px;border-radius:8px;background:rgba(30,41,59,.78);border:1px solid ' + (validSubj ? 'rgba(56,189,248,.45)' : 'rgba(250,204,21,.85)') + ';">' +
            '<label for="' + idPrefix + '-subj-select" style="color:#fef08a;font-weight:800;">📚 教科を選択：</label>' +
            '<select class="v14-p132n-main-subj-select" id="' + idPrefix + '-subj-select" style="padding:4px 10px;border-radius:6px;border:1.5px solid ' + (validSubj ? '#38bdf8' : '#facc15') + ';background:#0f172a;color:#f8fafc;font-size:15px;font-weight:800;min-width:170px;cursor:pointer;">' +
              '<option value=""' + (!validSubj ? ' selected' : '') + '>── 教科を選択 ──</option>' +
              subjects.filter(function (sb) { return sb && sb !== "複数教科"; }).map(function (sb) {
                return '<option value="' + esc(sb) + '"' + (meta.subject === sb ? ' selected' : '') + '>' + esc(sb) + '</option>';
              }).join("") +
            '</select>' +
            '<span class="v14-p132n-subj-note" style="font-size:13.5px;color:' + (validSubj ? '#bae6fd' : '#fde047') + ';font-weight:700;">' + (validSubj ? '※ 教科を変更すると自動で再評価します' : '⚠️ 教科を選択するとその教科で再評価します') + '</span>' +
          '</div>';
        })() +
        '<div style="grid-column:1 / -1;white-space:pre-line;"><span style="color:#7dd3fc;font-weight:800;">📝 家庭学習の内容（概要）：</span><span class="v14-p132n-overview-text">' + esc(meta.overviewText) + '</span></div>' +
      '</div>';
    }

    function syncAllMetaDisplays(r) {
      if (typeof document === "undefined") return;
      var meta = buildP74MetaFields(r);
      refreshPrintHistoryDom(meta.printedAt, meta.printCount);
      var aNodes = document.querySelectorAll(".v14-p75-author-text");
      for (var j = 0; j < aNodes.length; j++) aNodes[j].textContent = meta.authorText;
      var validSubj = !!(meta.subject && subjects.indexOf(meta.subject) >= 0 && meta.subject !== "複数教科");
      var _metaDocs = [document];
      try {
        var _rtw = window.__SL_REPORT_TAB_WIN;
        if (_rtw && !_rtw.closed && _rtw.document && _rtw.document.body) _metaDocs.push(_rtw.document);
      } catch (_) { void _; }
      for (var _di = 0; _di < _metaDocs.length; _di++) {
        var _md = _metaDocs[_di];
        var oNodes = _md.querySelectorAll(".v14-p132n-overview-text");
        for (var o = 0; o < oNodes.length; o++) {
          if (oNodes[o].closest && oNodes[o].closest(".v23-p132-page-sheet")) continue;
          oNodes[o].textContent = meta.overviewText;
        }
        var sNodes = _md.querySelectorAll(".v14-p132n-main-subj-select");
        for (var s = 0; s < sNodes.length; s++) {
          if (sNodes[s].closest && sNodes[s].closest(".v23-p132-page-sheet")) continue;
          var targetVal = validSubj ? meta.subject : "";
          if (sNodes[s].value !== targetVal) sNodes[s].value = targetVal;
        }
        var nNodes = _md.querySelectorAll(".v14-p132n-subj-note");
        for (var n = 0; n < nNodes.length; n++) {
          if (nNodes[n].closest && nNodes[n].closest(".v23-p132-page-sheet")) continue;
          nNodes[n].textContent = validSubj ? "✅ " + meta.subject + " で再評価しました（変更すると自動再評価）" : "⚠️ 教科を選択するとその教科で再評価します";
          nNodes[n].style.color = validSubj ? "#86efac" : "#fde047";
        }
        var nameSpans = _md.querySelectorAll(".v14-p74-name-disp");
        for (var ns = 0; ns < nameSpans.length; ns++) {
          nameSpans[ns].textContent = meta.name || "氏名未入力";
        }
        var liteSubj = _md.getElementById("v14-p136-lite-subj");
        if (liteSubj) liteSubj.textContent = meta.subject || "未選択";
      }
    }

    function reevaluateMainResultBySubject(r, newSubject) {
      if (!r || !iq || typeof iq.evaluateStudyNote !== "function") return r;
      var nextSubj = String(newSubject || "");
      var baseParams = r._p132nEvalParams ? Object.assign({}, r._p132nEvalParams) : {
        submitMode: (r._p74Meta && r._p74Meta.submitMode) || noteSubmitMode || "attach",
        grade: (r._p74Meta && r._p74Meta.grade) || r.grade || defaultGrade || "小5",
        studyBody: (r._p74Meta && r._p74Meta.bodySummary) || "",
        attachedText: "",
        attachmentKind: "",
        attachmentHasReflection: false,
        studyMinutes: (r._p74Meta && r._p74Meta.studyMinutes) || 0,
        effortTags: (r._p74Meta && r._p74Meta.effortTags) || [],
        question: "",
        discovery: "",
        reflection: (r._p74Meta && r._p74Meta.reflSummary) || "",
        imageMetrics: r.imageMetrics || null
      };
      baseParams.subject = nextSubj;
      var rawEval = iq._v23OrigEvaluateStudyNote || iq.evaluateStudyNote;
      var updated = rawEval(baseParams);
      var keepMeta = Object.assign({}, r._p74Meta || {}, { subject: nextSubj });
      var keepShot = r._p132ShotDataUrl;
      var keepMp = r._v23MultiPage;
      var keepParams = baseParams;
      Object.keys(updated).forEach(function (k) { r[k] = updated[k]; });
      r.subject = nextSubj;
      r._p74Meta = keepMeta;
      r._p132ShotDataUrl = keepShot;
      r._v23MultiPage = keepMp;
      r._p132nEvalParams = keepParams;
      syncAllMetaDisplays(r);
      var _rtDoc = null;
      try {
        var _rtw2 = window.__SL_REPORT_TAB_WIN;
        if (_rtw2 && !_rtw2.closed && _rtw2.document && _rtw2.document.body) _rtDoc = _rtw2.document;
      } catch (_) { void _; }
      var popDoc = (_rtDoc && _rtDoc.getElementById("v14-p74-popup-body")) ? _rtDoc : document;
      var popBody = popDoc.getElementById("v14-p74-popup-body");
      if (popBody) {
        var oldMainEv = null;
        var allEv = popBody.querySelectorAll(".v14-pk-ev-box");
        for (var ei = 0; ei < allEv.length; ei++) {
          if (!allEv[ei].closest(".v23-p131-multipage-report")) { oldMainEv = allEv[ei]; break; }
        }
        var tmpPop = popDoc.createElement("div");
        v14SetSafeHtml(tmpPop, buildEvalResultBoxHtml(r, { inline: false }));
        var newMainEv = tmpPop.querySelector(".v14-pk-ev-box");
        if (newMainEv) {
          if (oldMainEv && oldMainEv.parentNode) oldMainEv.parentNode.replaceChild(newMainEv, oldMainEv);
          else popBody.insertBefore(newMainEv, popBody.firstChild);
          enhancePopupResultBox(newMainEv, r);
          var sp = newMainEv.querySelector(".v14-n-speak-res-btn");
          if (sp) sp.addEventListener("click", function () { if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) SL.V18UniversalTTS.speakStudyEvaluation(r); });
        }
        var popRoot = popDoc.getElementById("v14-p74-eval-popup");
        if (popRoot) {
          popRoot.removeAttribute("data-sl-p135-sig");
          popRoot.querySelectorAll(".sl-p135-srl-wrap").forEach(function (w) {
            if (!w.closest(".v23-p132-page-sheet")) w.removeAttribute("data-sl-p135-key");
          });
        }
      }
      if (typeof window !== "undefined" && typeof window.__slPhase135RunAll === "function") {
        setTimeout(window.__slPhase135RunAll, 40);
      }
      var inlWrap = document.getElementById("v14-p75-inline-result-wrap");
      if (inlWrap) {
        var oldEv = inlWrap.querySelector(".v14-pk-ev-box");
        if (oldEv) {
          var tmp = document.createElement("div");
          v14SetSafeHtml(tmp, buildEvalResultBoxHtml(r, { inline: true }));
          var newEv = tmp.querySelector(".v14-pk-ev-box");
          if (newEv && oldEv.parentNode) {
            oldEv.parentNode.replaceChild(newEv, oldEv);
            enhancePopupResultBox(newEv, r);
          }
        }
      }
      try {
        if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.refreshInjectedReports === "function") {
          SL.V23HomeStudyMultiPageReportPdf.refreshInjectedReports();
        }
      } catch (_) { void _; }
      return r;
    }

    function buildEvalResultBoxHtml(r, opts) {
      var o = opts || {};
      var gBadges = Object.keys(r.gifts || {}).map(function (k) {
        return '<span class="v14-pk-pill">🎁 ' + esc(iq.toGradeReadableText(giftNames[k] || k, r.gradeNum)) + ' ×' + r.gifts[k] + '</span>';
      }).join(" ");
      var tPoints = iq.toGradeReadableText("獲得ポイント", r.gradeNum);
      var tEv = iq.toGradeReadableText("このランクになった具体的な根拠", r.gradeNum);
      var tAdv1 = iq.toGradeReadableText("もっとこうすればよい", r.gradeNum);
      var tAdv2 = iq.toGradeReadableText("次はこんなことにチャレンジしよう", r.gradeNum);

      var conv = (typeof window !== "undefined" && typeof window.__SL_TO_5DOMAIN_EVIDENCE__ === "function")
        ? window.__SL_TO_5DOMAIN_EVIDENCE__
        : null;
      var items = conv ? conv(r) : (r.evidenceItems || []);

      var extraBtns = o.inline
        ? ('<button type="button" id="v14-p74-reopen-btn" class="v14-pk-btn" style="padding:7px 14px;font-size:14px;font-weight:800;">📋 ポップアップで開く</button>' +
           '<button type="button" id="v14-p75-inline-print-btn" class="v14-pk-btn" data-action-kind="print" style="padding:7px 14px;font-size:14px;font-weight:900;background:#1d4ed8;border:2px solid #93c5fd;color:#fff;">🖨️ 印刷（A4横・ブラウザ）<////button>')
        : '';

      return '<div class="v14-pk-ev-box">' +
        '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
        '    <div style="font-size:22px;font-weight:900;color:#fef08a;line-height:1.35;">🌟 ランク ' + r.rank + ' ／ 100（ステージ ' + r.stageNo + '：' + esc(r.stageTitleDisplay) + ' Lv.' + r.stageLv + '）</div>' +
        '    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">' +
        '      <span style="font-size:18px;font-weight:800;color:#4ade80;">⭐ ' + esc(tPoints) + '：＋' + r.points + ' pt ' + gBadges + '</span>' +
        '      <button type="button" class="v14-pk-btn v14-n-speak-res-btn" style="padding:7px 14px;font-size:14px;">🔊 評価を読み上げる</button>' +
        extraBtns +
        '    </div>' +
        '  </div>' +
        '  <div style="font-size:15.5px;font-weight:800;color:#bae6fd;margin:12px 0 8px;"><div>【' + esc(tEv) + '】</div>' + (r.domain5Total != null ? ('<div style="font-size:14.5px;color:#fde68a;font-weight:700;margin-top:3px;">5領域合計 ' + r.domain5Total + ' / 5000 ÷ 50 ＝ ランク ' + r.rank + ' / 100</div>') : '') + '</div>' +
        '  <div class="v14-pk-grid2">' +
        items.map(function (ev) {
          var maxSc = Number(ev.maxScore || 1000);
          var pct = Math.max(0, Math.min(100, Math.round((Number(ev.score || 0) / maxSc) * 100)));
          var domainGuideHtml = (!ev.reflGuide && ev.domainGuide && ev.domainGuide.example)
            ? ('<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(56,189,248,.13);border:1px solid rgba(56,189,248,.36);font-size:13.8px;color:#e0f2fe;line-height:1.6;">' +
                 '<div style="font-weight:800;color:#7dd3fc;font-size:14px;">✏️ 今日の学習ならこう書けるよ</div>' +
                 '<div style="margin-top:3px;">' + esc(ev.domainGuide.example) + '</div>' +
               '</div>')
            : '';
          return '<div style="background:rgba(15,23,42,.8);border:1px solid rgba(148,163,184,.38);border-radius:10px;padding:12px 13px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:15.5px;font-weight:800;"><span style="min-width:0;line-height:1.35;">' + esc(ev.area) + '</span><span style="white-space:nowrap;flex-shrink:0;">' + ev.score + ' / ' + maxSc + '</span></div>' +
            '<div class="v14-pk-bar-bg"><div class="v14-pk-bar-fg" style="width:' + pct + '%;"></div></div>' +
            (ev.criterionBody && ev.nextStepBody
            ? ('<div style="margin-top:8px;"><span style="display:inline-block;padding:2px 10px;border-radius:999px;background:rgba(56,189,248,.2);border:1px solid rgba(56,189,248,.5);color:#bae6fd;font-size:13.5px;font-weight:800;">' + esc(ev.stepCode || ("Lv." + ev.score + " / " + maxSc)) + '</span></div>' +
               '<div style="font-size:15px;color:#f8fafc;margin-top:7px;line-height:1.6;font-weight:700;">' + esc(ev.criterionBody) + '</div>' +
               (ev.reflGuide
                 ? ('<div style="font-size:14px;color:#cbd5e1;margin-top:7px;line-height:1.6;">' + esc(ev.reflGuide.invite) + '</div>' +
                    '<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(56,189,248,.13);border:1px solid rgba(56,189,248,.36);font-size:13.8px;color:#e0f2fe;line-height:1.6;">' +
                      '<div style="font-weight:800;color:#7dd3fc;font-size:14px;">✏️ 今日の学習ならこう書けるよ</div>' +
                      '<div style="margin-top:3px;">' + esc(ev.reflGuide.example) + '</div>' +
                    '</div>' +
                    '<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.36);font-size:13.8px;color:#d1fae5;line-height:1.6;">' +
                      '<div style="font-weight:800;color:#6ee7b7;font-size:14px;">✨ ふり返りを書くとこんなプラス！</div>' +
                      '<div style="margin-top:3px;">' + esc(ev.reflGuide.benefit) + '</div>' +
                    '</div>')
                 : (((Array.isArray(ev.goodEvidences) && ev.goodEvidences.length) || (Array.isArray(ev.reflEvidences) && ev.reflEvidences.length))
                     ? ('<div style="margin-top:9px;padding:8px 10px;border-radius:8px;background:rgba(52,211,153,.12);border:1px solid rgba(52,211,153,.38);font-size:13.8px;color:#d1fae5;line-height:1.6;">' +
                          '<div style="font-weight:800;color:#6ee7b7;font-size:14px;margin-bottom:5px;">👍 よかったところ（記述のこんきょ）</div>' +
                          ((Array.isArray(ev.goodEvidences) && ev.goodEvidences.length) ? ev.goodEvidences : ev.reflEvidences).map(function (item) {
                            return '<div style="margin-top:6px;">' +
                              '<div style="border-left:3px solid #34d399;padding:4px 8px;background:rgba(15,23,42,.42);border-radius:0 6px 6px 0;color:#f8fafc;font-size:13.5px;line-height:1.55;">' +
                                (item.sourceLabel ? ('<span style="display:inline-block;margin-right:6px;padding:1px 6px;border-radius:4px;background:rgba(56,189,248,.24);color:#bae6fd;font-size:12px;font-weight:800;">' + esc(item.sourceLabel) + '</span>') : '') +
                                '「' + esc(item.quote) + '」' +
                              '</div>' +
                              '<div style="margin-top:4px;color:#d1fae5;font-size:13.8px;">' + esc(item.comment) + '</div>' +
                            '</div>';
                          }).join('') +
                        '</div>')
                     : (ev.obs ? ('<div style="font-size:14px;color:#cbd5e1;margin-top:7px;line-height:1.6;">' + esc(ev.obs) + '</div>') : ''))) +
               domainGuideHtml +
               '<div style="font-size:14px;color:#fde68a;margin-top:10px;padding-top:8px;border-top:1px dashed rgba(148,163,184,.35);line-height:1.55;">' +
                 '<div style="font-weight:800;">▶ ' + esc(ev.nextStepLabel || "つぎの＋1点") + '</div>' +
                 '<div style="margin-top:3px;">' + esc(ev.nextStepBody) + '</div>' +
               '</div>')
            : ('<div style="font-size:14.5px;color:#f1f5f9;margin-top:7px;line-height:1.6;white-space:pre-line;">' + esc(ev.text) + '</div>')) + '</div>';
        }).join("") +
        '  </div>' +
        '  <div class="v14-pk-adv-grid">' +
        '    <div class="v14-pk-adv1" style="font-size:14.5px;">🔧 <strong>' + esc(tAdv1) + '：</strong><br>' + esc(r.improveAdvice) + '</div>' +
        '    <div class="v14-pk-adv2" style="font-size:14.5px;">🚀 <strong>' + esc(tAdv2) + '：</strong><br>' + esc(r.challengeAdvice) + '</div>' +
        '  </div>' +
        '  <div style="margin-top:10px;font-size:13.5px;color:#cbd5e1;">' +
        (r._sheetSaved ? "📊 Googleスプレッドシートへテキスト評価記録を保存しました（写真データは破棄済み）。" : "🔒 Googleスプレッドシート未接続のため、学習記録は保存されていません（スターポイントはパークで使えます）。") +
        '  </div>' +
        '</div>';
    }

    function enhancePopupResultBox(evBox, r) {
      if (!evBox || !r) return;
      var proUi = null;
      if (SL) {
        var keys = Object.keys(SL);
        for (var i = 0; i < keys.length; i++) {
          var mod = SL[keys[i]];
          if (mod && typeof mod.enhanceResultBox === "function") { proUi = mod; break; }
        }
      }
      if (proUi) {
        try { proUi.enhanceResultBox(evBox, r); } catch (_) { void _; }
      }
    }

    function buildPrintableEvalHtml(r, liveEvBox, opts) {
      var meta = buildP74MetaFields(r);
      var conv = (typeof window !== "undefined" && typeof window.__SL_TO_5DOMAIN_EVIDENCE__ === "function")
        ? window.__SL_TO_5DOMAIN_EVIDENCE__
        : null;
      var items = conv ? conv(r) : (r.evidenceItems || []);
      var tAdv1 = iq.toGradeReadableText("もっとこうすればよい", r.gradeNum);
      var tAdv2 = iq.toGradeReadableText("次はこんなことにチャレンジしよう", r.gradeNum);

      var oneLineHint = r.scaffoldTemplate || "";
      var questionSeed = r.nextQuestionSeed || r.questionSeed || "";
      if (liveEvBox) {
        var hintEl = liveEvBox.querySelector(".v18-rp-copy-src, .v18-rp-hint-text");
        if (hintEl && hintEl.textContent) oneLineHint = hintEl.textContent.trim();
        var seedEl = liveEvBox.querySelector(".v18-rp-seed-text");
        if (seedEl && seedEl.textContent) questionSeed = seedEl.textContent.trim();
      }
      if (!oneLineHint && r.improveAdvice) oneLineHint = r.improveAdvice;
      if (!questionSeed && r.challengeAdvice) questionSeed = r.challengeAdvice;

      var cardsHtml = items.map(function (ev) {
        var maxSc = Number(ev.maxScore || 1000);
        var pct = Math.max(0, Math.min(100, Math.round((Number(ev.score || 0) / maxSc) * 100)));
        var evs = (Array.isArray(ev.goodEvidences) && ev.goodEvidences.length)
          ? ev.goodEvidences
          : (Array.isArray(ev.reflEvidences) ? ev.reflEvidences : []);
        var bodyParts = [];
        if (ev.criterionBody) {
          bodyParts.push('<div class="p-crit">' + esc(ev.criterionBody) + '</div>');
        }
        if (ev.reflGuide) {
          bodyParts.push('<div class="p-note">' + esc(ev.reflGuide.invite) + '</div>');
          bodyParts.push('<div class="p-box p-blue"><div class="p-box-t">✏️ 今日の学習ならこう書けるよ</div><div>' + esc(ev.reflGuide.example) + '</div></div>');
          bodyParts.push('<div class="p-box p-green"><div class="p-box-t">✨ ふり返りを書くとこんなプラス！</div><div>' + esc(ev.reflGuide.benefit) + '</div></div>');
        } else {
          if (evs.length) {
            bodyParts.push('<div class="p-box p-green"><div class="p-box-t">👍 よかったところ（記述のこんきょ）</div>' +
              evs.map(function (it) {
                return '<div class="p-quote">' + (it.sourceLabel ? ('<b>[' + esc(it.sourceLabel) + ']</b> ') : '') + '「' + esc(it.quote) + '」</div><div class="p-qcom">' + esc(it.comment) + '</div>';
              }).join("") + '</div>');
          } else if (ev.obs) {
            bodyParts.push('<div class="p-note">' + esc(ev.obs) + '</div>');
          }
          if (ev.domainGuide && ev.domainGuide.example) {
            bodyParts.push('<div class="p-box p-blue"><div class="p-box-t">✏️ 今日の学習ならこう書けるよ</div><div>' + esc(ev.domainGuide.example) + '</div></div>');
          }
        }
        if (ev.nextStepBody) {
          bodyParts.push('<div class="p-next"><b>▶ ' + esc(ev.nextStepLabel || "つぎの＋1点") + '</b><div>' + esc(ev.nextStepBody) + '</div></div>');
        }
        return '<div class="p-card">' +
          '<div class="p-card-hd"><span>' + esc(ev.area) + '</span><span>' + ev.score + ' / ' + maxSc + '</span></div>' +
          '<div class="p-bar"><div class="p-bar-in" style="width:' + pct + '%;"></div></div>' +
          '<div class="p-lv">' + esc(ev.stepCode || ("Lv." + ev.score + " / " + maxSc)) + '</div>' +
          bodyParts.join("") +
        '</div>';
      }).join("");

      var shotUrl = (r && r._p132ShotDataUrl) || "";
      if (!shotUrl && SL.V19HomeStudyPdfMultiGrowth && SL.V19HomeStudyPdfMultiGrowth.state) {
        var v19s = SL.V19HomeStudyPdfMultiGrowth.state;
        if (v19s.activeEvalShots && v19s.activeEvalShots[0] && v19s.activeEvalShots[0].dataUrl) shotUrl = v19s.activeEvalShots[0].dataUrl;
        else if (v19s.stagedPages && v19s.stagedPages[0] && v19s.stagedPages[0].dataUrl) shotUrl = v19s.stagedPages[0].dataUrl;
      }
      var hasShot = !!shotUrl;
      var printCss =
        '@page{size:A4 landscape;margin:3.5mm;}' +
        'html,body{margin:0;padding:0;width:100%;background:#fff;}' +
        'body{font-family:"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif;color:#0f172a;font-size:10.5px;line-height:1.38;-webkit-print-color-adjust:exact;print-color-adjust:exact;}' +
        '.p-head{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:2px solid #1e3a8a;padding-bottom:3px;margin-bottom:4px;}' +
        '.p-title{font-size:14px;font-weight:900;color:#1e3a8a;line-height:1.2;}' +
        '.p-rank{font-size:12.5px;font-weight:900;color:#b45309;white-space:nowrap;}' +
        '.p-meta{width:100%;border-collapse:collapse;margin-bottom:4px;font-size:9.6px;}' +
        '.p-meta th,.p-meta td{border:1px solid #cbd5e1;padding:2px 5px;text-align:left;vertical-align:top;}' +
        '.p-meta th{background:#f1f5f9;color:#1e293b;width:13%;white-space:nowrap;font-weight:800;}' +
        '.p-meta td{white-space:pre-line;}' +
        '.p-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-bottom:4px;}' +
        '.p-grid>.p-card:nth-child(5){grid-column:1 / -1;}' +
        '.p-card{border:1px solid #94a3b8;border-radius:4px;padding:4px 6px;background:#fff;break-inside:avoid;}' +
        '.p-card-hd{display:flex;justify-content:space-between;gap:4px;font-weight:800;font-size:10.2px;color:#0f172a;}' +
        '.p-bar{height:4px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:2px 0;}' +
        '.p-bar-in{height:100%;background:#0284c7;}' +
        '.p-lv{display:inline-block;padding:0.5px 5px;border-radius:999px;background:#e0f2fe;border:1px solid #7dd3fc;color:#0369a1;font-weight:800;font-size:9px;margin-bottom:2px;}' +
        '.p-crit{font-weight:700;font-size:9.8px;margin-bottom:2px;line-height:1.3;}' +
        '.p-note{color:#334155;font-size:9.2px;margin-bottom:2px;line-height:1.28;}' +
        '.p-box{border-radius:3px;padding:2px 5px;margin-top:2px;font-size:9px;line-height:1.28;}' +
        '.p-blue{background:#f0f9ff;border:1px solid #7dd3fc;color:#0c4a6e;}' +
        '.p-green{background:#ecfdf5;border:1px solid #6ee7b7;color:#064e3b;}' +
        '.p-box-t{font-weight:800;margin-bottom:1px;}' +
        '.p-quote{border-left:2px solid #10b981;padding-left:4px;margin:1px 0;background:#fff;font-size:8.8px;}' +
        '.p-qcom{margin-bottom:1px;}' +
        '.p-next{margin-top:2px;padding-top:2px;border-top:1px dashed #94a3b8;font-size:9.2px;color:#92400e;line-height:1.28;}' +
        '.p-foot{display:grid;grid-template-columns:1fr 1fr;gap:4px;}' +
        '.p-adv{border:1px solid #cbd5e1;border-radius:4px;padding:4px 6px;background:#f8fafc;font-size:9.5px;line-height:1.32;}' +
        '.p-onepage-split{display:grid;grid-template-columns:44% 56%;gap:3.5mm;align-items:stretch;width:100%;height:201mm;overflow:hidden;box-sizing:border-box;}' +
        '.p-shot-pane{border:1px solid #94a3b8;border-radius:4px;padding:2.5mm;background:#f8fafc;height:201mm;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;}' +
        '.p-shot-cap{width:100%;font-size:9.2px;font-weight:800;color:#1e3a8a;border-bottom:1px solid #cbd5e1;padding-bottom:1.5px;margin-bottom:2px;text-align:left;flex-shrink:0;}' +
        '.p-shot-pane img{width:100%;height:calc(100% - 17px);max-width:100%;max-height:191mm;object-fit:contain;display:block;margin:auto;}' +
        '.p-eval-pane{min-width:0;height:201mm;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;box-sizing:border-box;}' +
        '.p-eval-pane .p-grid{flex:1;grid-template-columns:repeat(2,1fr);gap:3.5px;margin-bottom:3.5px;align-content:stretch;}' +
        '.p-eval-pane .p-grid>.p-card:nth-child(5){grid-column:1 / -1;}' +
        '.p-eval-pane .p-card{padding:3.5px 5.5px;font-size:9.4px;line-height:1.28;overflow:hidden;}' +
        '.p-eval-pane .p-card-hd{font-size:10px;}' +
        '.p-eval-pane .p-crit{font-size:9.5px;}' +
        '.p-eval-pane .p-box,.p-eval-pane .p-quote,.p-eval-pane .p-next,.p-eval-pane .p-note{font-size:8.9px;line-height:1.26;}' +
        '.p-eval-pane .p-meta{font-size:9.2px;margin-bottom:3.5px;}' +
        '.p-eval-pane .p-adv{font-size:9.3px;padding:4px 6px;}' +
        '.p-p166-band{margin-top:3px;border:1px solid #94a3b8;border-radius:4px;padding:3px 6px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:8.9px;line-height:1.25;}' +
        '.p-p166-band.is-family{background:#fffbeb;border-color:#f59e0b;color:#78350f;}' +
        '.p-p166-band.is-teacher{background:#eff6ff;border-color:#3b82f6;color:#1e3a8a;}' +
        '.p-p166-sign{white-space:nowrap;border:1px dashed #94a3b8;border-radius:3px;padding:2px 7px;background:#fff;color:#334155;font-weight:800;}';

      var p166SumApi = (typeof window !== "undefined" && window.SL && window.SL.V14SimpleSummary) ? window.SL.V14SimpleSummary : null;
      var reqLayoutMode = (opts && opts.layoutMode) || (r && r._p166LayoutMode) || ((typeof window !== "undefined" && window.SL && window.SL.V23HomeStudyMultiPageReportPdf && typeof window.SL.V23HomeStudyMultiPageReportPdf.getPrintLayoutMode === "function") ? window.SL.V23HomeStudyMultiPageReportPdf.getPrintLayoutMode() : "family");
      var resolvedLayoutMode = (p166SumApi && typeof p166SumApi.resolveAudienceModeP166 === "function")
        ? p166SumApi.resolveAudienceModeP166(reqLayoutMode)
        : (reqLayoutMode === "standard" ? "standard" : "family");
      var p166BandHtml = "";
      if (resolvedLayoutMode === "family" || resolvedLayoutMode === "teacher") {
        var gNumPrint = Number(r && r.gradeNum) || (iq && typeof iq.parseGradeNum === "function" ? iq.parseGradeNum((meta && meta.grade) || (r && r.gradeLabel) || "") : 5) || 5;
        var subjPrint = (r && r._p74Meta && r._p74Meta.subject) || (r && r.subject) || "";
        var guidePrint = (p166SumApi && typeof p166SumApi.buildGradeSubjectGuidesP166 === "function")
          ? p166SumApi.buildGradeSubjectGuidesP166(gNumPrint, subjPrint, { audience: resolvedLayoutMode, rank: Number(r && r.rank) || 0 })
          : null;
        if (resolvedLayoutMode === "family") {
          var famTip = (guidePrint && guidePrint.guardianHint) || "「最後まで取り組めたね。どこが一番工夫できた？」と具体的に認める声かけが効果的です。";
          p166BandHtml =
            '<div class="p-p166-band is-family" data-p166-print-mode="family">' +
              '<div><b>🏠 おうちの方への声かけヒント：</b>' + esc(famTip) + '</div>' +
              '<div class="p-p166-sign">おうちの人確認・サイン：＿＿＿＿＿＿</div>' +
            '</div>';
        } else if (resolvedLayoutMode === "teacher") {
          var tchTip = (guidePrint && guidePrint.teacherNote) || "到達規準を踏まえ、次時導入で本人の気づきや工夫を価値づけてつなぐ。";
          p166BandHtml =
            '<div class="p-p166-band is-teacher" data-p166-print-mode="teacher">' +
              '<div><b>🏫 教員確認・指導メモ：</b>' + esc(tchTip) + '</div>' +
              '<div class="p-p166-sign">確認印／所見メモ：＿＿＿＿＿＿</div>' +
            '</div>';
        }
      }

      var evalCoreHtml =
        '<div class="p-head">' +
          '<div><div class="p-title">📓 家庭学習 評価結果シート</div><div style="font-size:9.5px;color:#475569;">5領域合計 ' + (r.domain5Total != null ? r.domain5Total : "-") + ' / 5000 ÷ 50 ＝ ランク ' + r.rank + ' / 100（到達度：' + esc(r.attainmentLevel || "L1") + '）</div></div>' +
          '<div class="p-rank">🌟 ランク ' + r.rank + ' ／ 100（ステージ ' + r.stageNo + '：' + esc(r.stageTitleDisplay) + ' Lv.' + r.stageLv + '）</div>' +
        '</div>' +
        '<table class="p-meta">' +
          '<tr><th>作成日時</th><td>' + esc(meta.createdAt) + '</td><th>印刷日時</th><td>' + esc(meta.printedAt) + '</td></tr>' +
          '<tr><th>作成者</th><td colspan="3">' + esc(meta.authorText) + '</td></tr>' +
          '<tr><th>家庭学習の内容<br>（概要）</th><td colspan="3">' + esc(meta.overviewText) + '</td></tr>' +
        '</table>' +
        '<div class="p-grid">' + cardsHtml + '</div>' +
        '<div class="p-foot">' +
          '<div class="p-adv"><b>✏️ ' + esc(tAdv1) + '・1行ヒント：</b><br>' + esc(oneLineHint) + '</div>' +
          '<div class="p-adv"><b>🌱 ' + esc(tAdv2) + '・問いの種：</b><br>' + esc(questionSeed) + '</div>' +
        '</div>' +
        p166BandHtml;

      var bodyInner = hasShot
        ? ('<div class="p-onepage-split">' +
             '<div class="p-shot-pane"><div class="p-shot-cap">📎 提出資料（スキャン・写真）</div><img src="' + esc(shotUrl) + '" alt="提出資料"></div>' +
             '<div class="p-eval-pane">' + evalCoreHtml + '</div>' +
           '</div>')
        : evalCoreHtml;

      return '<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><title>家庭学習 評価結果シート</title><style>' + printCss + '</style></head><body>' +
        bodyInner +
      '<' + '/body><' + '/html>';
    }

    function printEvalResultSheet(r, liveEvBox) {
      if (!r || typeof document === "undefined") return;
      if (!r._p74Meta) r._p74Meta = {};
      var nowPrinted = fmtP74DateTime(new Date());
      r._p74Meta.printedAt = nowPrinted;
      if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.printMultiPageSheets === "function") {
        var mp = r._v23MultiPage || (SL.V23HomeStudyMultiPageReportPdf.state && SL.V23HomeStudyMultiPageReportPdf.state.lastBundle);
        if (mp && Array.isArray(mp.pages) && mp.pages.length >= 2 && (!liveEvBox || !liveEvBox.getAttribute || !liveEvBox.getAttribute("data-v23-single-print"))) {
          if (SL.V23HomeStudyMultiPageReportPdf.printMultiPageSheets(mp, r)) return;
        }
      }
      recordPrintHistory({
        printedAt: nowPrinted,
        subject: (r._p74Meta && r._p74Meta.subject) || r.subject || "",
        fileName: (r._p74Meta && r._p74Meta.attachedFileName) || "",
        pageLabel: "1ページ",
        mode: "単票印刷"
      });
      syncAllMetaDisplays(r);

      var printHtml = buildPrintableEvalHtml(r, liveEvBox);

      // 1) ポップアップブロックの影響を受けない隠しiframe同期印刷を最優先
      try {
        var prevFrame = document.getElementById("v14-p75-print-iframe");
        if (prevFrame && prevFrame.parentNode) prevFrame.parentNode.removeChild(prevFrame);
        var iframe = document.createElement("iframe");
        iframe.id = "v14-p75-print-iframe";
        iframe.setAttribute("aria-hidden", "true");
        iframe.setAttribute("sandbox", "allow-same-origin allow-modals"); // Phase 154
        iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";
        document.body.appendChild(iframe);
        var idoc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
        if (idoc && iframe.contentWindow && typeof iframe.contentWindow.print === "function") {
          v14PopulateDocument(idoc, printHtml); // Phase 154 / Phase 189 DOM builder
          var purgedAfterPrint = false;
          function triggerPurgeAfterPrint() {
            if (purgedAfterPrint) return;
            purgedAfterPrint = true;
            if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled()) {
              return;
            }
            if (r && r._p132ShotDataUrl) r._p132ShotDataUrl = "";
            if (SL.V19HomeStudyPdfMultiGrowth && typeof SL.V19HomeStudyPdfMultiGrowth.purgeScreenshots === "function") {
              SL.V19HomeStudyPdfMultiGrowth.purgeScreenshots("印刷完了", { includeStaged: true });
            }
          }
          try { iframe.contentWindow.onafterprint = triggerPurgeAfterPrint; } catch (_) { void _; }
          try { iframe.contentWindow.focus(); } catch (_) { void _; }
          iframe.contentWindow.print();
          setTimeout(triggerPurgeAfterPrint, 1200);
          setTimeout(function () {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 60000);
          return;
        }
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      } catch (_) { void _; }

      // 2) 別窓印刷フォールバック
      var _v24P156 = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
      if (_v24P156 && typeof _v24P156.openSafePrintWindow === "function") {
        var win = _v24P156.openSafePrintWindow(printHtml, {
          features: "width=1120,height=780",
          focus: true,
          autoPrint: true
        }); // Phase 156
        if (win) return;
      }

      // 3) 同一ウィンドウ印刷フォールバック（スタイル込み）
      var oldStyle = document.getElementById("v14-p74-print-fb-style");
      var oldArea = document.getElementById("v14-p74-print-fb-area");
      if (oldStyle && oldStyle.parentNode) oldStyle.parentNode.removeChild(oldStyle);
      if (oldArea && oldArea.parentNode) oldArea.parentNode.removeChild(oldArea);
      var st = document.createElement("style");
      st.id = "v14-p74-print-fb-style";
      var styleMatch = printHtml.match(/<style>([\s\S]*?)<\/style>/);
      st.textContent = (styleMatch ? styleMatch[1] : "") +
        "@media print{body>*:not(#v14-p74-print-fb-area){display:none !important;}#v14-p74-print-fb-area{display:block !important;position:static !important;width:100% !important;background:#fff !important;color:#000 !important;}}@media screen{#v14-p74-print-fb-area{display:none;}}";
      var dv = document.createElement("div");
      dv.id = "v14-p74-print-fb-area";
      var bodyStart = printHtml.indexOf("<body>");
      var bodyEnd = printHtml.indexOf("<" + "/body>");
      var _p153Fb = (bodyStart >= 0 && bodyEnd > bodyStart) ? printHtml.slice(bodyStart + 6, bodyEnd) : printHtml; v14SetSafeHtml(dv, String(_p153Fb || "").replace(new RegExp("<script\\b[\\s\\S]*?<" + "/script>", "gi"), "")); // Phase 153
      document.head.appendChild(st);
      document.body.appendChild(dv);
      try { window.print(); } catch (_) { void _; }
      setTimeout(function () {
        if (st.parentNode) st.parentNode.removeChild(st);
        if (dv.parentNode) dv.parentNode.removeChild(dv);
      }, 2000);
    }

    function canUseSeparateReportTab(w) {
      try {
        return !!(w && !w.closed && w.document && typeof w.document.createElement === "function" && typeof w.document.open === "function");
      } catch (_) {
        return false;
      }
    }

    function releaseReportTabMemory(tabWin) {
      try {
        if (!tabWin || tabWin.closed || !tabWin.document) return;
        var d = tabWin.document;
        if (typeof d._slP135Cleanup === "function") {
          try { d._slP135Cleanup(); } catch (_) { void _; }
          d._slP135Cleanup = null;
        }
        if (d.body) {
          var imgs = d.body.querySelectorAll("img");
          for (var i = 0; i < imgs.length; i++) {
            try { imgs[i].removeAttribute("src"); } catch (_) { void _; }
          }
          v14Clear(d.body);
        }
      } catch (_) { void _; }
    }

    function preOpenEvalReportTab() {
      try {
        if (typeof window === "undefined" || typeof window.open !== "function") return null;
        var existing = window.__SL_REPORT_TAB_WIN;
        if (canUseSeparateReportTab(existing)) {
          try { existing.focus(); } catch (_) { void _; }
          return existing;
        }
        var w = window.open("", "sl_home_study_report_tab");
        if (!canUseSeparateReportTab(w)) return null;
        try { w.opener = null; } catch (_) { void _; } // Phase 152
        window.__SL_REPORT_TAB_WIN = w;
        var d = w.document;
        v14PopulateDocument(d,
          '<!doctype html><html lang="ja"><head><meta charset="utf-8">' +
          '<meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>📋 家庭学習 評価結果レポート</title>' +
          '<style>html,body{margin:0;padding:0;min-height:100vh;background:#020617;color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Kaku Gothic ProN","Yu Gothic UI","Meiryo",sans-serif;display:flex;align-items:center;justify-content:center;}' +
          '.sl-p136-wait{padding:24px 32px;border-radius:16px;border:2.5px solid #f59e0b;background:#ffffff;text-align:center;max-width:460px;box-shadow:0 6px 20px rgba(180,83,9,0.12);}' +
          '<' + '/style><' + '/head><body>' +
          '<div class="sl-p136-wait"><div style="font-size:20px;font-weight:900;color:#b45309;margin-bottom:8px;">📊 評価レポートを作成中です…</div>' +
          '<div style="font-size:14px;color:#475569;">まもなく表示されます。このタブを閉じると元の画面に戻ります。</div></div>' +
          '<' + '/body><' + '/html>'
        );
        return w;
      } catch (_) {
        return null;
      }
    }

    function syncStylesToReportTab(targetDoc) {
      if (!targetDoc || !targetDoc.head) return;
      ensureP199UdReportStyles();
      try {
        if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.ensureP132Styles === "function") {
          SL.V23HomeStudyMultiPageReportPdf.ensureP132Styles();
        }
      } catch (_) { void _; }
      var srcStyles = document.querySelectorAll("style");
      for (var i = 0; i < srcStyles.length; i++) {
        var st = srcStyles[i];
        var txt = st.textContent || "";
        var sid = st.id || "";
        var relevant = (
          sid === "v14-p75-popup-style" ||
          sid === "v14-p132-style" ||
          sid === "v23-p132-style" ||
          sid === "sl-phase135-srl-style" ||
          sid === "sl-phase199-ud-report-style" ||
          /v14-p75|v14-pk-|v18-p38|v23-p13|sl-p135/.test(txt)
        );
        if (!relevant) continue;
        var cloneId = sid || ("sl-p136-copied-st-" + i);
        var existingSt = targetDoc.getElementById(cloneId);
        if (existingSt) {
          if (existingSt.textContent !== txt) existingSt.textContent = txt;
        } else {
          var newSt = targetDoc.createElement("style");
          newSt.id = cloneId;
          newSt.textContent = txt;
          targetDoc.head.appendChild(newSt);
        }
      }
      var tabStId = "sl-p136-report-tab-style";
      var tabSt = targetDoc.getElementById(tabStId);
      if (!tabSt) {
        tabSt = targetDoc.createElement("style");
        tabSt.id = tabStId;
        targetDoc.head.appendChild(tabSt);
      }
      if (targetDoc.documentElement) {
        targetDoc.documentElement.setAttribute("data-sl-p136-tab-root", "1");
        targetDoc.documentElement.style.overflowX = "hidden";
        targetDoc.documentElement.style.overflowY = "auto";
        targetDoc.documentElement.style.height = "auto";
        targetDoc.documentElement.style.maxHeight = "none";
        targetDoc.documentElement.style.position = "static";
        targetDoc.documentElement.style.touchAction = "pan-y pinch-zoom";
      }
      if (targetDoc.body) {
        targetDoc.body.setAttribute("data-sl-p136-tab-root", "1");
        targetDoc.body.style.overflowX = "hidden";
        targetDoc.body.style.overflowY = "auto";
        targetDoc.body.style.height = "auto";
        targetDoc.body.style.maxHeight = "none";
        targetDoc.body.style.position = "static";
        targetDoc.body.style.display = "block";
        targetDoc.body.style.touchAction = "pan-y pinch-zoom";
      }
      tabSt.textContent =
        "html[data-sl-p136-tab-root='1'],html[data-sl-p136-tab-root='1'] body{margin:0 !important;padding:0 !important;position:static !important;inset:auto !important;display:block !important;width:auto !important;min-width:0 !important;height:auto !important;min-height:100vh !important;max-height:none !important;overflow-x:hidden !important;overflow-y:auto !important;touch-action:pan-y pinch-zoom !important;-webkit-overflow-scrolling:touch !important;overscroll-behavior-y:auto !important;background:#020617 !important;color:#f8fafc !important;font-family:-apple-system,BlinkMacSystemFont,'Hiragino Kaku Gothic ProN','Yu Gothic UI','Meiryo',sans-serif;}" +
        "*{box-sizing:border-box;}" +
        "html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup,html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup[data-v14-p136-tab='1']{position:static !important;inset:auto !important;display:block !important;width:100% !important;height:auto !important;min-height:100vh !important;max-height:none !important;padding:10px 14px 56px !important;background:#020617 !important;overflow:visible !important;z-index:auto !important;}" +
        "html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup .v14-p75-panel,html[data-sl-p136-tab-root='1'] #v14-p74-popup-body,html[data-sl-p136-tab-root='1'] .v23-p131-multipage-report,html[data-sl-p136-tab-root='1'] .v23-p131-scroll-list{position:static !important;width:100% !important;max-width:1480px !important;margin-left:auto !important;margin-right:auto !important;height:auto !important;max-height:none !important;overflow:visible !important;}" +
        "html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup .v14-p75-panel{border-radius:12px !important;}" +
        "@media (max-width:720px){html[data-sl-p136-tab-root='1'] #v14-p74-eval-popup{padding:6px 8px 40px !important;}}" +
        "@media print{#v14-p74-close-btn,#v14-p74-print-btn,[data-v23-more-bar='1']{display:none !important;}}";
      var p135St = targetDoc.getElementById("sl-phase135-srl-style");
      if (p135St) targetDoc.head.appendChild(p135St);
      targetDoc.head.appendChild(tabSt);
      var p199St = targetDoc.getElementById("sl-phase199-ud-report-style");
      if (p199St) targetDoc.head.appendChild(p199St);
    }

    function openEvalResultPopup(r) {
      if (!r || typeof document === "undefined" || !document.body) return;
      ensureP75PopupStyles();
      ensureP199UdReportStyles();
      var prev = document.getElementById("v14-p74-eval-popup");
      if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

      var tabWin = null;
      if (typeof window !== "undefined") {
        if (canUseSeparateReportTab(window.__SL_REPORT_TAB_WIN)) {
          tabWin = window.__SL_REPORT_TAB_WIN;
        } else {
          tabWin = preOpenEvalReportTab();
        }
      }
      var useTab = canUseSeparateReportTab(tabWin);
      var targetDoc = document;
      if (useTab) {
        try {
          releaseReportTabMemory(tabWin);
          var d = tabWin.document;
          v14PopulateDocument(d,
            '<!doctype html><html lang="ja"><head><meta charset="utf-8">' +
            '<meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>📋 家庭学習 評価結果レポート</title>' +
            '<' + '/head><body><' + '/body><' + '/html>'
          );
          syncStylesToReportTab(d);
          targetDoc = d;
          window.__SL_REPORT_TAB_WIN = tabWin;
        } catch (_) {
          useTab = false;
          tabWin = null;
          targetDoc = document;
        }
      }

      var meta = buildP74MetaFields(r);
      var ov = targetDoc.createElement("div");
      ov.id = "v14-p74-eval-popup";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", useTab ? "false" : "true");
      if (useTab) ov.setAttribute("data-v14-p136-tab", "1");

      var panel = targetDoc.createElement("div");
      panel.className = "v14-p75-panel";

      v14SetSafeHtml(panel, '<div class="v14-p139-top-sticky v14-p74-hdr-keep" style="position:sticky;top:0;z-index:90;background:rgba(2,6,23,.97);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px 10px;border-bottom:1.5px solid rgba(56,189,248,.48);margin-bottom:10px;">' +
          '<div style="font-size:20px;font-weight:900;color:#fef08a;">📋 家庭学習 評価結果レポート' + (useTab ? '<span style="margin-left:8px;font-size:12.5px;font-weight:700;color:#7dd3fc;">（別タブ・省メモリ表示）</span>' : '') + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
            '<button type="button" id="v14-p74-print-btn" class="v14-pk-btn" data-action-kind="print" style="padding:8px 18px;font-size:15px;font-weight:900;background:#1d4ed8;border:2px solid #93c5fd;color:#fff;">🖨️ 印刷（A4横・ブラウザ）<' + '/button>' +
            '<button type="button" id="v14-p74-close-btn" class="v14-pk-btn" style="padding:8px 16px;font-size:15px;font-weight:900;background:#334155;border:2px solid #cbd5e1;color:#fff;">' + (useTab ? '← 戻る（元の画面へ）' : '← 戻る（閉じる）') + '<' + '/button>' +
          '<' + '/div>' +
        '<' + '/div>' +
        buildMetaCardHtml(meta, "v14-p74") +
        (r._p132ShotDataUrl && !(r._v23MultiPage && r._v23MultiPage.pages && r._v23MultiPage.pages.length >= 2)
          ? '<div class="v23-p132-thumb" data-p132-shot-wrap="1" style="margin:0 0 12px;padding:10px;border-radius:10px;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.4);text-align:center;"><div style="font-size:13.5px;font-weight:800;color:#bae6fd;margin-bottom:6px;">📎 添付資料（' + ((SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled()) ? '端末アルバムに自動保存・画面を閉じても残ります' : '印刷・PDF保存・画面を閉じると自動削除されます') + '）<' + '/div><img data-p132-shot-img="1" src="' + esc(r._p132ShotDataUrl) + '" alt="添付資料" style="max-width:100%;max-height:320px;border-radius:6px;object-fit:contain;"><' + '/div>'
          : '') +
        '<div id="v14-p74-popup-body">' + buildEvalResultBoxHtml(r, { inline: false }) + '<' + '/div>');

      ov.appendChild(panel);
      targetDoc.body.appendChild(ov);
      syncHomeStudyBgmMute();

      var evBoxEl = panel.querySelector(".v14-pk-ev-box");
      enhancePopupResultBox(evBoxEl, r);

      var mainSubjSel = panel.querySelector("#v14-p74-subj-select");
      if (mainSubjSel) {
        mainSubjSel.addEventListener("change", function () {
          reevaluateMainResultBySubject(r, mainSubjSel.value);
        });
      }

      function stopTtsSafe() {
        try {
          if (SL.V18UniversalTTS && typeof SL.V18UniversalTTS.stop === "function") SL.V18UniversalTTS.stop();
          if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
            window.speechSynthesis.cancel();
          }
        } catch (_) { void _; }
      }

      var closedOnce = false;
      function closePopup() {
        if (closedOnce) return;
        closedOnce = true;
        stopTtsSafe();
        try { targetDoc.removeEventListener("keydown", onKeyDown, true); } catch (_) { void _; }
        if (useTab && tabWin) {
          releaseReportTabMemory(tabWin);
          if (window.__SL_REPORT_TAB_WIN === tabWin) window.__SL_REPORT_TAB_WIN = null;
          syncHomeStudyBgmMute();
          try { if (window && typeof window.focus === "function") window.focus(); } catch (_) { void _; }
          try { if (!tabWin.closed) tabWin.close(); } catch (_) { void _; }
        } else {
          if (ov.parentNode) ov.parentNode.removeChild(ov);
          syncHomeStudyBgmMute();
        }
      }

      function onKeyDown(e) {
        if (e && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closePopup();
        }
      }
      targetDoc.addEventListener("keydown", onKeyDown, true);

      if (useTab && tabWin) {
        var onTabUnload = function () {
          if (closedOnce) return;
          closedOnce = true;
          stopTtsSafe();
          releaseReportTabMemory(tabWin);
          if (window.__SL_REPORT_TAB_WIN === tabWin) window.__SL_REPORT_TAB_WIN = null;
          syncHomeStudyBgmMute();
          try { if (window && typeof window.focus === "function") window.focus(); } catch (_) { void _; }
        };
        try {
          tabWin.addEventListener("pagehide", onTabUnload);
          tabWin.addEventListener("beforeunload", onTabUnload);
        } catch (_) { void _; }
      } else {
        ov.addEventListener("click", function (e) {
          if (e.target === ov) closePopup();
        });
      }

      var closeBtn = panel.querySelector("#v14-p74-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", closePopup);

      var quickName = panel.querySelector("#v14-p74-name-quick");
      if (quickName) {
        quickName.addEventListener("input", function () {
          if (!r._p74Meta) r._p74Meta = {};
          r._p74Meta.name = quickName.value.trim();
          profileCache.name = r._p74Meta.name;
          var inlQuick = document.getElementById("v14-p75-inline-name-quick");
          if (inlQuick && inlQuick.value !== quickName.value) inlQuick.value = quickName.value;
          syncAllMetaDisplays(r);
        });
      }

      var printBtn = panel.querySelector("#v14-p74-print-btn");
      if (printBtn) {
        printBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          printEvalResultSheet(r, evBoxEl);
        });
      }

      var speakBtnInPopup = panel.querySelector(".v14-n-speak-res-btn");
      if (speakBtnInPopup) {
        speakBtnInPopup.addEventListener("click", function () {
          if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(r);
          }
        });
      }

      if (useTab && tabWin) {
        try {
          if (typeof window.__slPhase135BindDoc === "function") window.__slPhase135BindDoc(targetDoc);
        } catch (_) { void _; }
        try {
          if (typeof window.__slV23TickInject === "function") window.__slV23TickInject();
        } catch (_) { void _; }
        try {
          if (typeof window.__slPhase135RunAll === "function") setTimeout(window.__slPhase135RunAll, 20);
        } catch (_) { void _; }
        try { tabWin.scrollTo(0, 0); tabWin.focus(); } catch (_) { void _; }
      }
    }

    if (lastNoticeResult) {
      ensureP75PopupStyles();
      var rLast = lastNoticeResult;
      var mLast = buildP74MetaFields(rLast);
      var mpPagesLen = (rLast._v23MultiPage && Array.isArray(rLast._v23MultiPage.pages)) ? rLast._v23MultiPage.pages.length : 0;
      var liteRank = rLast.rank || 0;
      var liteStage = rLast.stageName || rLast.stageLabel || "";
      var litePts = rLast.totalPoints || rLast.points || 0;
      html +=
        '<div id="v14-p75-inline-result-wrap" data-v14-p136-lite="1" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:rgba(15,23,42,.86);border:1.5px solid rgba(56,189,248,.5);">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div>' +
              '<div style="font-size:16px;font-weight:900;color:#fef08a;">📋 評価完了（省メモリ・別タブ表示モード）<' + '/div>' +
              '<div style="font-size:13.5px;color:#cbd5e1;margin-top:4px;line-height:1.55;">' +
                'ランク <strong style="color:#fde047;">' + esc(String(liteRank)) + ' / 100<' + '/strong>' +
                (liteStage ? '（' + esc(liteStage) + '）' : '') +
                ' ｜ 教科：<strong id="v14-p136-lite-subj" style="color:#7dd3fc;">' + esc(mLast.subject || "未選択") + '<' + '/strong>' +
                (mpPagesLen >= 2 ? ' ｜ <strong style="color:#86efac;">全' + mpPagesLen + 'ページ<' + '/strong>' : '') +
                (litePts ? ' ｜ ★ +' + esc(String(litePts)) + ' pt' : '') +
                ' ｜ 作成：' + esc(mLast.createdAt || "") +
              '<' + '/div>' +
              '<div style="font-size:12px;color:#94a3b8;margin-top:2px;">※ 元の画面の動作を軽く保つため、評価レポート本体は別タブで表示します（別タブを閉じると元の画面に戻ります）。<' + '/div>' +
            '<' + '/div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
              '<button type="button" id="v14-p74-reopen-btn" class="v14-pk-btn" style="padding:10px 18px;font-size:15px;font-weight:900;background:linear-gradient(135deg,#0284c7,#2563eb);border:2px solid #7dd3fc;color:#fff;cursor:pointer;">📄 評価レポートを別タブで開く<' + '/button>' +
              '<button type="button" id="v14-p75-inline-print-btn" class="v14-pk-btn" style="padding:8px 14px;font-size:13.5px;font-weight:800;background:#1e3a8a;border:1.5px solid #93c5fd;color:#fff;cursor:pointer;">🖨️ 印刷<' + '/button>' +
              '<button type="button" class="v14-pk-btn v14-n-speak-res-btn" style="padding:8px 14px;font-size:13.5px;font-weight:800;background:#334155;border:1.5px solid #94a3b8;color:#f8fafc;cursor:pointer;">🔊 読み上げ<' + '/button>' +
            '<' + '/div>' +
          '<' + '/div>' +
        '<' + '/div>';
    }

    v14SetSafeHtml(container, html);

    if (lastNoticeResult) {
      var inlineWrap = container.querySelector("#v14-p75-inline-result-wrap");
      var inlineEvBox = inlineWrap ? inlineWrap.querySelector(".v14-pk-ev-box") : null;
      if (inlineEvBox) enhancePopupResultBox(inlineEvBox, lastNoticeResult);
      var inlineSubjSel = inlineWrap ? inlineWrap.querySelector("#v14-p75-inline-subj-select") : null;
      if (inlineSubjSel) {
        inlineSubjSel.addEventListener("change", function () {
          reevaluateMainResultBySubject(lastNoticeResult, inlineSubjSel.value);
        });
      }

      var reopenBtn = container.querySelector("#v14-p74-reopen-btn");
      if (reopenBtn) {
        reopenBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          openEvalResultPopup(lastNoticeResult);
        });
      }
      var inlinePrintBtn = container.querySelector("#v14-p75-inline-print-btn");
      if (inlinePrintBtn) {
        inlinePrintBtn.addEventListener("click", function (e) {
          if (e && typeof e.stopPropagation === "function") e.stopPropagation();
          printEvalResultSheet(lastNoticeResult, inlineEvBox);
        });
      }
      var inlineSpeakBtn = inlineWrap ? inlineWrap.querySelector(".v14-n-speak-res-btn") : null;
      if (inlineSpeakBtn) {
        inlineSpeakBtn.addEventListener("click", function () {
          if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(lastNoticeResult);
          }
        });
      }
      var inlineQuickName = container.querySelector("#v14-p75-inline-name-quick");
      if (inlineQuickName) {
        inlineQuickName.addEventListener("input", function () {
          if (!lastNoticeResult._p74Meta) lastNoticeResult._p74Meta = {};
          lastNoticeResult._p74Meta.name = inlineQuickName.value.trim();
          profileCache.name = lastNoticeResult._p74Meta.name;
          syncAllMetaDisplays(lastNoticeResult);
        });
      }
    }

    var subjEl = container.querySelector("#v14-n-subj");
    var gradeEl = container.querySelector("#v14-n-grade");
    var clsEl = container.querySelector("#v14-n-cls");
    var numEl = container.querySelector("#v14-n-num");
    var nameEl = container.querySelector("#v14-n-name");
    var schoolEl = container.querySelector("#v14-n-school");
    var bodyEl = container.querySelector("#v14-n-body");
    var minsEl = container.querySelector("#v14-n-mins");
    var reflEl = container.querySelector("#v14-n-r");
    var fileInp = container.querySelector("#v14-n-file");
    var statEl = container.querySelector("#v14-n-imgstat");
    var autoProfEl = container.querySelector("#v14-n-autoprof");
    var msgEl = container.querySelector("#v14-n-msg");

    function snapshotFormToDraft() {
      if (subjEl) noteDraft.subject = subjEl.value;
      if (gradeEl) profileCache.grade = gradeEl.value;
      if (clsEl) profileCache.cls = clsEl.value;
      if (numEl) profileCache.num = numEl.value;
      if (nameEl) profileCache.name = (nameEl.value || "").trim();
      if (schoolEl) profileCache.school = (schoolEl.value || "").trim();
      if (bodyEl) noteDraft.body = bodyEl.value || "";
      if (minsEl) noteDraft.mins = minsEl.value;
      if (reflEl) noteDraft.reflection = reflEl.value || "";
      if (showText) {
        var ts = [];
        container.querySelectorAll(".v14-n-tag:checked").forEach(function (ck) { ts.push(ck.value); });
        noteDraft.tags = ts;
      }
    }

    function applyExtractedProfile(prof) {
      if (!prof) return;
      // 「教科」は毎回空欄にしてユーザーに選択してもらう仕様のため自動上書きしない
      if (prof.grade && gradeEl && !profileCache._manualGrade) {
        gradeEl.value = prof.grade;
        profileCache.grade = prof.grade;
      }
      if (prof.cls && clsEl && !(clsEl.value || "").trim()) {
        clsEl.value = prof.cls;
        profileCache.cls = prof.cls;
      }
      if (prof.num && numEl && !(numEl.value || "").trim()) {
        numEl.value = prof.num;
        profileCache.num = prof.num;
      }
      if (prof.name && nameEl && !(nameEl.value || "").trim()) {
        nameEl.value = prof.name;
        profileCache.name = prof.name;
      }
      var extractedSchool = prof.school || prof.jrHighSchool || prof.elemSchool || "";
      if (extractedSchool && schoolEl && !(schoolEl.value || "").trim()) {
        schoolEl.value = extractedSchool;
        profileCache.school = extractedSchool;
      }
    }
    if (subjEl) subjEl.addEventListener("change", function () { profileCache._manualSubject = true; subjEl.dataset.slP135UserPicked = "1"; noteDraft.subject = subjEl.value; });
    if (gradeEl) gradeEl.addEventListener("change", function () { profileCache._manualGrade = true; profileCache._hasSavedGrade = true; profileCache.grade = gradeEl.value; saveHomeStudyPrefs(); });
    if (clsEl) clsEl.addEventListener("change", function () { profileCache._hasSavedCls = true; profileCache.cls = clsEl.value; saveHomeStudyPrefs(); });
    if (numEl) numEl.addEventListener("change", function () { profileCache._hasSavedNum = true; profileCache.num = numEl.value; saveHomeStudyPrefs(); });
    if (minsEl) minsEl.addEventListener("change", function () { profileCache._hasSavedMins = true; noteDraft.mins = minsEl.value; saveHomeStudyPrefs(); });
    if (nameEl) nameEl.addEventListener("input", function () { profileCache.name = (nameEl.value || "").trim(); saveHomeStudyPrefs(); });
    if (schoolEl) schoolEl.addEventListener("input", function () { profileCache.school = (schoolEl.value || "").trim(); saveHomeStudyPrefs(); });

    SL.V14ParkEvalBridge = {
      buildP74MetaFields: buildP74MetaFields,
      buildMetaCardHtml: buildMetaCardHtml,
      buildEvalResultBoxHtml: buildEvalResultBoxHtml,
      enhancePopupResultBox: enhancePopupResultBox,
      buildPrintableEvalHtml: buildPrintableEvalHtml,
      printEvalResultSheet: printEvalResultSheet,
      fmtP74DateTime: fmtP74DateTime,
      applyExtractedProfile: applyExtractedProfile,
      getPrintHistory: getPrintHistory,
      recordPrintHistory: recordPrintHistory,
      refreshPrintHistoryDom: refreshPrintHistoryDom,
      filterPrintHistory: filterPrintHistory,
      buildPrintHistoryCsv: buildPrintHistoryCsv,
      openPrintHistoryModal: openPrintHistoryModal,
      getSubjects: function () { return subjects.slice(); }
    };

    var btnAttach = container.querySelector("#v14-n-mode-attach");
    var btnText = container.querySelector("#v14-n-mode-text");
    var btnBoth = container.querySelector("#v14-n-mode-both");
    if (btnAttach) btnAttach.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "attach"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });
    if (btnText) btnText.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "text"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });
    if (btnBoth) btnBoth.addEventListener("click", function () { snapshotFormToDraft(); noteSubmitMode = "both"; saveHomeStudyPrefs(); playSE("cursor"); renderNoteTab(container); });

    var charStatEl = container.querySelector("#v14-n-charstat");
    if (bodyEl && charStatEl) {
      bodyEl.addEventListener("input", function () {
        noteDraft.body = bodyEl.value || "";
        var len = noteDraft.body.trim().length;
        charStatEl.textContent = "入力文字数：" + len + "文字" + (len >= 15 ? " ✅ 提出できます！" : "（15文字以上から提出できます）");
      });
    }
    var rStatEl = container.querySelector("#v14-n-rstat");
    if (reflEl && rStatEl) {
      reflEl.addEventListener("input", function () {
        noteDraft.reflection = reflEl.value || "";
        rStatEl.textContent = "振り返り文字数：" + noteDraft.reflection.trim().length + "文字（具体的に書くほど探究ランクが上がります！）";
      });
    }

    if (fileInp) {
      fileInp.addEventListener("change", function () {
        var f = fileInp.files && fileInp.files[0];
        if (!f) { lastMetrics = null; lastAttachment = null; if (autoProfEl) v14Clear(autoProfEl); return; }
        if (statEl) statEl.textContent = "添付資料を解析中…（個人情報の自動読み込み・内容確認を行っています）";
        var analyzer = (iq && typeof iq.analyzeAttachedFile === "function") ? iq.analyzeAttachedFile : iq.analyzeImageFile;
        analyzer(f).then(function (att) {
          if (att && att.imageMetrics) {
            lastAttachment = att;
            lastMetrics = att.imageMetrics;
          } else {
            lastAttachment = { kind: "image", fileName: f.name || "", extractedText: "", profile: {}, imageMetrics: att, hash: att.hash, metaText: att.metaText };
            lastMetrics = att;
          }
          applyExtractedProfile(lastAttachment.profile);
          if (statEl) statEl.textContent = "✅ 解析完了：" + lastAttachment.metaText + (lastMetrics && lastMetrics.isBlank ? " ⚠内容が少なめです" : "");
          if (autoProfEl) v14SetSafeHtml(autoProfEl, buildLoadedProfileSummary(lastAttachment));
          if (msgEl) msgEl.textContent = "";
          // 添付ファイル画面ではデフォルト自動音声読み上げを行わない
        }).catch(function (err) {
          lastMetrics = null;
          lastAttachment = null;
          if (statEl) statEl.textContent = "⚠ " + (err && err.message ? err.message : "添付資料の解析に失敗しました");
          if (autoProfEl) v14Clear(autoProfEl);
        });
      });
    }

    var speakResBtn = container.querySelector("#v14-n-speak-res");
    if (speakResBtn && lastNoticeResult) {
      speakResBtn.addEventListener("click", function () {
        if (SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
          SL.V18UniversalTTS.speakStudyEvaluation(lastNoticeResult);
        }
      });
    }

    var subBtn = container.querySelector("#v14-n-submit");
    if (subBtn) {
      subBtn.addEventListener("click", function () {
        snapshotFormToDraft();
        var rVal = (noteDraft.reflection || "").trim();
        var bodyVal = showText ? (noteDraft.body || "").trim() : "";

        if ((noteSubmitMode === "attach" || noteSubmitMode === "both") && !lastMetrics) {
          if (msgEl) msgEl.textContent = "先に STEP 3 で添付資料を選んでください。（資料がない場合は上の「⌨️ 入力のみ提出」を選べます）";
          playSE("wrong");
          return;
        }
        if ((noteSubmitMode === "attach" || noteSubmitMode === "both") && lastMetrics && iq.isDuplicateInSession(lastMetrics.hash)) {
          if (msgEl) msgEl.textContent = "同じ添付資料はすでに提出済みです。別の資料で挑戦しよう！";
          playSE("wrong");
          return;
        }
        if (noteSubmitMode === "text" || noteSubmitMode === "both") {
          var totalChars = (bodyVal + rVal).length;
          if (bodyVal.length < 15 && totalChars < 20) {
            if (msgEl) msgEl.textContent = "STEP 3 の家庭学習の内容を15文字以上入力してから提出ボタンを押してください。";
            playSE("wrong");
            return;
          }
        }

        preOpenEvalReportTab();
        var attReflEl = document.getElementById("v14-n-att-refl");
        if (attReflEl) noteDraft.attHasRefl = !!attReflEl.checked;
        var evalParamsObj = {
          submitMode: noteSubmitMode,
          subject: subjEl ? subjEl.value : curSubj,
          grade: gradeEl ? gradeEl.value : defaultGrade,
          studyBody: bodyVal,
          attachedText: (showAttach && lastAttachment && lastAttachment.extractedText) ? lastAttachment.extractedText : "",
          attachmentKind: (showAttach && lastAttachment && lastAttachment.kind) ? lastAttachment.kind : "",
          attachmentHasReflection: !!(showAttach && ((attReflEl && attReflEl.checked) || noteDraft.attHasRefl)),
          studyMinutes: showText ? parseInt(noteDraft.mins || "0", 10) : 0,
          effortTags: showText ? noteDraft.tags : [],
          question: "",
          discovery: "",
          reflection: rVal,
          imageMetrics: showAttach ? lastMetrics : null
        };
        var res = iq.evaluateStudyNote(evalParamsObj);
        var _step2PickedSubj = (evalParamsObj.subject && evalParamsObj.subject !== "複数教科" && evalParamsObj.subject !== "情報・総合・その他") ? evalParamsObj.subject : "";
        if (res && typeof res === "object") {
          res._p132nEvalParams = evalParamsObj;
          if (_step2PickedSubj) {
            res.subject = _step2PickedSubj;
            res._subjectUnconfirmed = false;
            res._v23NeedsSubjectConfirm = false;
          } else {
            res.subject = "";
            res._subjectUnconfirmed = true;
            res._v23NeedsSubjectConfirm = true;
          }
        }

        if (noteSubmitMode === "text" && iq.isDuplicateInSession(res.hash)) {
          if (msgEl) msgEl.textContent = "同じ学習内容はすでに提出済みです。別の学習内容を入力して挑戦しよう！";
          playSE("wrong");
          return;
        }

        iq.markSubmittedInSession(res.hash);
        addPoints(res.points, { exp: Math.round(res.rank * 1.4), statKey: "noteCount", statInc: 1 });
        if (res.rank > (parkData.stats.bestNoteRank || 0)) { parkData.stats.bestNoteRank = res.rank; saveParkData(); }
        addGifts(res.gifts);
        playSE("fanfare");

        var today = new Date();
        var ymd = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2);
        iq.sendRecordToSheetIfConnected({
          date: ymd,
          school: profileCache.school || "未設定",
          elemSchool: "",
          jrHighSchool: "",
          grade: res.gradeLabel,
          cls: profileCache.cls,
          num: profileCache.num,
          name: profileCache.name || "匿名",
          submitMode: noteSubmitMode,
          attachedFileName: (showAttach && lastAttachment) ? lastAttachment.fileName : "",
          subject: res.subject,
          content: res.contentCombined,
          rank: res.rank,
          stage: res.stageLabel,
          points: res.points,
          s1: res.scores.s1,
          s2: res.scores.s2,
          s3: res.scores.s3,
          s4: res.scores.s4,
          evidence: res.evidenceSummary,
          imgMeta: res.imgMeta,
          hash: res.hash
        }).then(function (sRes) {
          res._sheetSaved = !!(sRes && sRes.saved);
          var submitModeLabel = noteSubmitMode === "attach"
            ? "添付資料のみ"
            : (noteSubmitMode === "text" ? "入力のみ" : "添付資料＋入力");
          var _attClean = (showAttach && lastAttachment && lastAttachment.extractedText) ? ((iq && typeof iq.sanitizeExtractedText === "function") ? iq.sanitizeExtractedText(lastAttachment.extractedText) : lastAttachment.extractedText) : "";
          var rawBodyForSummary = bodyVal || _attClean || (showAttach ? "（手書きノート画像から解析）" : "");
          var cleanBodySum = String(rawBodyForSummary || "").replace(/\s+/g, " ").trim();
          if (cleanBodySum.length > 90) cleanBodySum = cleanBodySum.slice(0, 89) + "…";
          var cleanReflSum = String(rVal || "").replace(/\s+/g, " ").trim();
          if (cleanReflSum.length > 70) cleanReflSum = cleanReflSum.slice(0, 69) + "…";
          if (!cleanReflSum) {
            cleanReflSum = (res.reflectionSource === "attachment_text" || res.reflectionSource === "attachment_photo")
              ? "（添付資料内に記載）"
              : "（未記入）";
          }
          res._p74Meta = {
            createdAt: fmtP74DateTime(today),
            printedAt: "",
            school: profileCache.school || "",
            elemSchool: "",
            jrHighSchool: "",
            grade: res.gradeLabel || profileCache.grade || "",
            cls: profileCache.cls || "",
            num: profileCache.num || "",
            name: profileCache.name || "",
            subject: _step2PickedSubj || (res._subjectUnconfirmed ? "" : (res.subject || "")),
            submitModeLabel: submitModeLabel,
            studyMinutes: showText ? parseInt(noteDraft.mins || "30", 10) : 0,
            effortTags: showText && Array.isArray(noteDraft.tags) ? noteDraft.tags.slice() : [],
            attachedFileName: (showAttach && lastAttachment && lastAttachment.fileName) ? lastAttachment.fileName : "",
            attachedMeta: (showAttach && lastAttachment && lastAttachment.metaText) ? lastAttachment.metaText : "",
            bodySummary: cleanBodySum,
            reflSummary: cleanReflSum
          };
          if (showAttach && SL.V19HomeStudyPdfMultiGrowth && SL.V19HomeStudyPdfMultiGrowth.state) {
            var st19 = SL.V19HomeStudyPdfMultiGrowth.state;
            if (st19.stagedPages && st19.stagedPages[0] && st19.stagedPages[0].dataUrl) {
              res._p132ShotDataUrl = st19.stagedPages[0].dataUrl;
            }
          }
          lastNoticeResult = res;
          lastMetrics = null;
          lastAttachment = null;
          noteDraft.subject = "";
          profileCache._manualSubject = false;
          noteDraft.body = "";
          noteDraft.reflection = "";
          saveHomeStudyPrefs();
          renderCurrentTab();
          openEvalResultPopup(res);
          var isAttachScreen = (noteSubmitMode === "attach" || noteSubmitMode === "both" || !!(res && (res._p132ShotDataUrl || res._v23MultiPage || (res._p74Meta && res._p74Meta.attachedFileName))));
          if (!isAttachScreen && SL.V18UniversalTTS && SL.V18UniversalTTS.speakStudyEvaluation) {
            SL.V18UniversalTTS.speakStudyEvaluation(res);
          }
        });
      });
    }
  }

  function getGameCategory(id, g) {
    if (g && g.cat) return g.cat;
    if (id === "slide" || id === "lights" || id === "code" || id === "sudoku4" || id === "hanoi" || id === "maze") return "puzzle";
    if (id === "math" || id === "clock" || id === "fraction" || id === "pattern") return "math";
    if (id === "wordchain" || id === "kanjibuild" || id === "typing" || id === "daily") return "lang";
    return "action";
  }

  function renderParkTab(container) {
    try { if (SL.V17Park100 && SL.V17Park100.clearActiveTimers) SL.V17Park100.clearActiveTimers(); } catch (_) { void _; }
    var bonus = getTodayBonus(), season = getSeasonEvent();
    var baseOrder = ["slide", "memory", "lights", "code", "simon", "math", "garden", "daily"];
    var allKeys = baseOrder.filter(function (id) { return !!registeredGames[id]; });
    Object.keys(registeredGames).forEach(function (id) { if (allKeys.indexOf(id) < 0) allKeys.push(id); });
    var clearedMap = (parkData && parkData.stats && parkData.stats.clearedGames) || {};
    var clearedCount = allKeys.filter(function (id) { return (clearedMap[id] || 0) > 0; }).length;
    var kw = String(parkSearchKw || "").trim().toLowerCase();

    var filtered = allKeys.filter(function (id) {
      var g = registeredGames[id];
      if (!g) return false;
      if (parkCatFilter !== "all" && getGameCategory(id, g) !== parkCatFilter) return false;
      if (parkOnlyUncleared && (clearedMap[id] || 0) > 0) return false;
      if (kw) {
        var hay = (String(g.name || "") + " " + String(g.desc || "") + " " + String(id)).toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
    if (filtered.length && filtered.indexOf(currentGameId) < 0) currentGameId = filtered[0];

    var countByCat = function (cid) {
      return allKeys.filter(function (id) { return getGameCategory(id, registeredGames[id]) === cid; }).length;
    };
    var cats = [
      { id: "all", label: "🎡 すべて(" + allKeys.length + ")" },
      { id: "tv", label: "📺 TVクイズ風(" + countByCat("tv") + ")" },
      { id: "tube", label: "🎬 動画企画風(" + countByCat("tube") + ")" },
      { id: "net", label: "🌐 ネット思考(" + countByCat("net") + ")" },
      { id: "arcade", label: "🕹️ アーケード(" + countByCat("arcade") + ")" },
      { id: "puzzle", label: "🧩 パズル(" + countByCat("puzzle") + ")" },
      { id: "math", label: "🔢 算数(" + countByCat("math") + ")" },
      { id: "lang", label: "🔤 ことば(" + countByCat("lang") + ")" },
      { id: "action", label: "✨ 感覚(" + countByCat("action") + ")" }
    ];
    var catHtml = '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;">' + cats.map(function (c) {
      return '<button type="button" class="v14-pk-tab ' + (parkCatFilter === c.id ? "active" : "") + '" style="font-size:11px;padding:4px 8px;" data-pcat="' + c.id + '">' + esc(c.label) + '</button>';
    }).join("") + '</div>';

    var toolRow =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:7px;">' +
      '  <input type="text" id="v14-pk-search" class="v14-pk-input" style="flex:1 1 180px;max-width:280px;padding:5px 9px;font-size:12px;" placeholder="🔍 ゲーム名・キーワード検索…" value="' + esc(parkSearchKw) + '">' +
      '  <button type="button" id="v14-pk-uncleared" class="v14-pk-tab ' + (parkOnlyUncleared ? "active" : "") + '" style="font-size:11.5px;padding:4px 9px;">' + (parkOnlyUncleared ? "⭐ 未クリアのみ:ON" : "⭐ 未クリアのみ") + '</button>' +
      '  <button type="button" id="v14-pk-rand" class="v14-pk-btn" style="font-size:11.5px;padding:4px 10px;">🎲 おまかせ1種目</button>' +
      '  <span class="v14-pk-pill">🏆 制覇 ' + clearedCount + ' / ' + allKeys.length + '種</span>' +
      '</div>';

    var navHtml = filtered.length
      ? filtered.map(function (id) {
          var g = registeredGames[id];
          if (!g) return "";
          var doneMark = (clearedMap[id] || 0) > 0 ? " ✅" : "";
          return '<button type="button" class="v14-pk-tab ' + (currentGameId === id ? "active" : "") + '" style="font-size:11.5px;padding:4px 8px;" data-gid="' + id + '">' + esc(g.icon + " " + g.name + doneMark) + '</button>';
        }).join("")
      : '<div style="font-size:12px;color:#94a3b8;padding:6px;">条件に一致するミニゲームがありません。検索や絞込を解除してください。</div>';

    var gf = parkData.gifts;
    var bar =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-size:11.5px;">' +
      '<span class="v14-pk-pill">' + esc(season.icon + " " + season.name) + '</span>' +
      '<span class="v14-pk-pill">✨ ' + esc(bonus.title) + '</span>' +
      '<span class="v14-pk-pill">🎁 ヒント券:' + (gf.hintTicket || 0) + ' ／ 星のたね:' + (gf.starSeed || 0) + ' ／ 星王のあかし:' + (gf.goldenBadge || 0) + '</span>' +
      '</div>';

    var _curGameObj = registeredGames[currentGameId];
    var _pkPickerOpen = (typeof SL.V14StudyPark._pkPickerOpen === "boolean") ? SL.V14StudyPark._pkPickerOpen : false;
    var _pkTopBar =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;padding:5px 10px;border-radius:9px;background:rgba(15,23,42,.9);border:1px solid rgba(56,189,248,.45);">' +
      '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '    <strong style="color:#fef08a;font-size:13.5px;">' + (_curGameObj ? esc(_curGameObj.icon + " " + _curGameObj.name) : "ミニゲーム広場") + '</strong>' +
      '    <span class="v14-pk-pill">🏆 制覇 ' + clearedCount + ' / ' + allKeys.length + '種</span>' +
      '  </div>' +
      '  <button type="button" id="v14-pk-toggle-list" class="v14-pk-btn ' + (_pkPickerOpen ? 'sec' : '') + '" style="font-size:11.5px;padding:4px 10px;">' + (_pkPickerOpen ? '▲ いちらんをとじる' : '📋 ほかのゲームをえらぶ') + '</button>' +
      '</div>';
    var _pkPickerHtml =
      '<div id="v14-pk-picker-wrap" style="display:' + (_pkPickerOpen ? 'block' : 'none') + ';margin-bottom:6px;">' +
      bar + catHtml + toolRow +
      '<div class="v14-pk-game-nav" style="max-height:160px;overflow-y:auto;padding:6px;border-radius:10px;background:rgba(2,6,23,0.45);border:1px solid rgba(148,163,184,0.22);">' + navHtml + '</div>' +
      '</div>';
    v14SetSafeHtml(container, _pkTopBar + _pkPickerHtml + '<div id="v14-pk-game-stage"></div>');

    container.querySelectorAll("[data-pcat]").forEach(function (b) {
      b.addEventListener("click", function () { parkCatFilter = b.getAttribute("data-pcat"); playSE("cursor"); renderParkTab(container); });
    });
    var tglListBtn = container.querySelector("#v14-pk-toggle-list");
    if (tglListBtn) tglListBtn.addEventListener("click", function () { SL.V14StudyPark._pkPickerOpen = !SL.V14StudyPark._pkPickerOpen; playSE("cursor"); renderParkTab(container); });
    container.querySelectorAll("[data-gid]").forEach(function (b) {
      b.addEventListener("click", function () { currentGameId = b.getAttribute("data-gid"); SL.V14StudyPark._pkPickerOpen = false; playSE("cursor"); renderParkTab(container); });
    });
    var sInp = container.querySelector("#v14-pk-search");
    if (sInp) sInp.addEventListener("input", function () { parkSearchKw = sInp.value || ""; renderParkTab(container); });
    var uncBtn = container.querySelector("#v14-pk-uncleared");
    if (uncBtn) uncBtn.addEventListener("click", function () { parkOnlyUncleared = !parkOnlyUncleared; playSE("cursor"); renderParkTab(container); });
    var rndBtn = container.querySelector("#v14-pk-rand");
    if (rndBtn) rndBtn.addEventListener("click", function () {
      var pool = filtered.length ? filtered : allKeys;
      if (pool.length) { currentGameId = pool[Math.floor(Math.random() * pool.length)]; playSE("spark"); renderParkTab(container); }
    });
    var stage = container.querySelector("#v14-pk-game-stage");
    var game = registeredGames[currentGameId];
    if (game && typeof game.render === "function") game.render(stage, SL.V14StudyPark);
    else v14SetSafeHtml(stage, '<div class="v14-pk-card">ゲームを読み込み中です…</div>');
  }

  function renderPrizesTab(container) {
    var prizes = buildPrizeCatalog();
    var html = '<div class="v14-pk-card"><strong style="color:#fde047;">🎁 ごほうび交換所（RPG本編へ即時反映）</strong><div id="v14-pz-msg" style="font-size:12.5px;color:#4ade80;margin-top:4px;"></div><div class="v14-pk-grid2" style="margin-top:8px;">';
    prizes.forEach(function (p, idx) {
      var _isStudyKey = (p.kind === "study_key");
      var _ownedKey = _isStudyKey && hasGameItem(p.itemName || p.name);
      var _brd = _isStudyKey ? "rgba(250,204,21,.75)" : "#475569";
      html += '<div style="background:rgba(30,41,59,.82);border:1px solid ' + _brd + ';border-radius:10px;padding:9px;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div><div style="font-weight:700;font-size:13px;">' + esc(p.name) + '</div><div style="font-size:11.5px;color:#cbd5e1;">' + esc(p.desc) + '</div></div>' +
        '<button type="button" class="v14-pk-btn' + (_ownedKey ? ' sec' : '') + '" data-pidx="' + idx + '"' + (_ownedKey ? ' disabled' : '') + '>' + (_ownedKey ? '✅ 所持済' : (p.cost + ' pt')) + '</button></div>';
    });
    html += '</div></div><div class="v14-pk-card"><strong style="color:#fde047;">🎨 パーク背景テーマ（全12種コレクション）</strong><div class="v14-pk-grid4" style="margin-top:8px;">';
    PARK_THEMES.forEach(function (th, idx) {
      var owned = !!parkData.ownedThemes[th.id], active = parkData.activeTheme === th.id;
      html += '<div style="border-radius:10px;padding:9px;border:2px solid ' + (active ? "#38bdf8" : "#475569") + ';background:' + th.bg + ';">' +
        '<div style="font-weight:700;font-size:12px;">' + esc(th.name) + '</div>' +
        '<button type="button" class="v14-pk-btn ' + (owned ? "sec" : "") + '" style="margin-top:6px;width:100%;font-size:11.5px;" data-tidx="' + idx + '">' +
        (active ? "使用中" : (owned ? "着せ替える" : (th.cost + " pt"))) + '</button></div>';
    });
    html += '</div></div>';
    v14SetSafeHtml(container, html);
    var msgEl = container.querySelector("#v14-pz-msg");
    container.querySelectorAll("[data-pidx]").forEach(function (b) {
      b.addEventListener("click", function () { var r = exchangePrize(prizes[Number(b.getAttribute("data-pidx"))]); msgEl.style.color = r.ok ? "#4ade80" : "#fca5a5"; msgEl.textContent = r.msg; });
    });
    container.querySelectorAll("[data-tidx]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = exchangePrize(Object.assign({ kind: "theme" }, PARK_THEMES[Number(b.getAttribute("data-tidx"))]));
        msgEl.style.color = r.ok ? "#4ade80" : "#fca5a5"; msgEl.textContent = r.msg;
        if (r.ok) renderPrizesTab(container);
      });
    });
  }

  function renderAchTab(container) {
    var unlocked = Object.keys(parkData.unlockedAch || {}).length, st = parkData.stats;
    var html =
      '<div class="v14-pk-card"><strong style="color:#fde047;">🏆 学習＆パーク実績（' + unlocked + ' / ' + ACHIEVEMENTS_100.length + ' 達成）</strong>' +
      '<div class="v14-pk-grid4" style="margin-top:8px;font-size:12px;">' +
      '<div>パークLv：<strong>Lv.' + getParkLevel() + ' / 20</strong></div>' +
      '<div>最高ノートランク：<strong>Rank ' + (st.bestNoteRank || 0) + '</strong></div>' +
      '<div>累計獲得スター：<strong>' + (st.totalEarned || 0).toLocaleString() + ' pt</strong></div>' +
      '<div>デイリー最高：<strong>' + (st.dailyBestScore || 0) + ' 点</strong></div></div></div>' +
      '<div class="v14-pk-card"><div class="v14-pk-grid4">';
    ACHIEVEMENTS_100.forEach(function (a) {
      var done = !!parkData.unlockedAch[a.id], cur = Number(st[a.key] || 0);
      html += '<div style="padding:7px;border-radius:8px;border:1px solid ' + (done ? "#4ade80" : "#334155") + ';background:' + (done ? "rgba(74,222,128,.15)" : "rgba(15,23,42,.55)") + ';font-size:11.5px;">' +
        '<div style="color:#93c5fd;font-size:10.5px;">#' + a.no + ' ' + esc(a.cat) + '</div>' +
        '<div style="font-weight:700;">' + (done ? "🏆 " : "🔒 ") + esc(a.name) + '</div>' +
        '<div style="color:#cbd5e1;">進捗: ' + Math.min(cur, a.target) + '/' + a.target + '（+' + a.reward + 'pt）</div></div>';
    });
    html += '</div></div>';
    v14SetSafeHtml(container, html);
  }

  function renderSheetTab(container) {
    var iq = SL.V14StudyInquiry100;
    var curUrl = iq ? iq.getSheetEndpoint() : "", connected = iq && iq.isSheetConnected();
    v14SetSafeHtml(container, '<div class="v14-pk-card"><strong style="color:#fde047;">📊 Googleスプレッドシート連携設定（任意）</strong>' +
      '<p style="font-size:12.5px;color:#cbd5e1;line-height:1.6;">スプレッドシートを作成して GAS ウェブアプリURLを登録するまでは、家庭学習の記録（年月日・学校名・氏名・内容・根拠など）は<strong>一切保存されません</strong>。<br>準備ができたら URL を貼り付けて保存してください。</p>' +
      '<div style="margin:8px 0;">現在状態：<strong style="color:' + (connected ? "#4ade80" : "#fbbf24") + ';">' + (connected ? "接続済み（提出時に自動送信・保存）" : "未接続（学習記録の保存停止中）") + '</strong></div>' +
      '<input id="v14-sh-url" class="v14-pk-input" value="' + esc(curUrl) + '" placeholder="https://script.google.com/macros/s/....../exec">' +
      '<div style="display:flex;gap:8px;margin-top:8px;"><button type="button" id="v14-sh-save" class="v14-pk-btn">URLを保存して連携ON</button><button type="button" id="v14-sh-clear" class="v14-pk-btn sec">連携を解除（保存しない）</button></div>' +
      '<div id="v14-sh-msg" style="font-size:12px;margin-top:8px;color:#93c5fd;"></div></div>');
    var msg = container.querySelector("#v14-sh-msg");
    container.querySelector("#v14-sh-save").addEventListener("click", function () {
      var r = iq.setSheetEndpoint((container.querySelector("#v14-sh-url") ? container.querySelector("#v14-sh-url").value : ""));
      msg.style.color = r.ok ? "#4ade80" : "#fca5a5"; msg.textContent = r.message;
      if (r.ok) renderSheetTab(container);
    });
    container.querySelector("#v14-sh-clear").addEventListener("click", function () {
      var r = iq.setSheetEndpoint(""); msg.style.color = "#fbbf24"; msg.textContent = r.message;
      renderSheetTab(container);
    });
  }

  function syncHomeStudyBgmMute() {
    try {
      var isNoteOpen = !!(modalEl && modalEl.classList && modalEl.classList.contains("open") && currentTab === "note");
      var isEvalPopOpen = !!(typeof document !== "undefined" && document.getElementById("v14-p74-eval-popup"));
      var shouldMute = isNoteOpen || isEvalPopOpen;
      if (SL.Audio && typeof SL.Audio.setBGMSuppressed === "function") {
        SL.Audio.setBGMSuppressed(shouldMute, "home_study");
      }
      if (shouldMute && SL.V14QuizBGM && typeof SL.V14QuizBGM.stopAllForField === "function") {
        SL.V14QuizBGM.stopAllForField();
      }
    } catch (_) { void _; }
  }

  function renderCurrentTab() {
    if (!modalEl) return;
    syncHomeStudyBgmMute();
    refreshHeader(); applyActiveTheme();
    modalEl.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-tab") === currentTab); });
    var body = modalEl.querySelector(".v14-pk-body");
    if (!body) return;
    if (currentTab === "note") renderNoteTab(body);
    else if (currentTab === "park") renderParkTab(body);
    else if (currentTab === "prizes") renderPrizesTab(body);
    else if (currentTab === "ach") renderAchTab(body);
    else if (currentTab === "megahub") {
      if (SL.V17MegaHub && SL.V17MegaHub.renderInto) SL.V17MegaHub.renderInto(body, false);
      else v14SetSafeHtml(body, '<div class="v14-pk-card">大型学習ゲーム館を読み込み中です…</div>');
    }
    else if (currentTab === "synergy") {
      if (SL.StudySynergy && SL.StudySynergy.renderInto) SL.StudySynergy.renderInto(body);
      else v14SetSafeHtml(body, '<div class="v14-pk-card">学び連動モジュールを読み込み中です…</div>');
    }
    else if (currentTab === "sheet") renderSheetTab(body);
  }

  function ensureModal() {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = MODAL_ID;
      v14SetSafeHtml(modalEl, '<div class="v14-pk-box">' +
        '  <div class="v14-pk-head">' +
        '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><button type="button" id="v14-pk-back" class="v14-pk-btn sec" style="padding:5px 12px;font-weight:900;border:1.5px solid #93c5fd;background:#1e3a8a;color:#fff;">← 戻る</button><strong style="font-size:16px;color:#fef08a;">✨ ミニゲーム広場 ＆ 家庭学習ノート評価</strong> <span id="v14-pk-hdr-lv" class="v14-pk-pill"></span></div>' +
        '    <div style="display:flex;align-items:center;gap:8px;"><span id="v14-pk-hdr-pt" style="font-size:15px;font-weight:800;color:#4ade80;"></span><button type="button" id="v14-pk-close" class="v14-pk-btn sec">✕ とじる</button></div>' +
        '  </div>' +
        '  <div class="v14-pk-tabs">' +
        '    <button type="button" class="v14-pk-tab" data-tab="note">📓 家庭学習ノート</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="park">🎡 ミニゲーム広場</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="megahub">🎮 大型ゲーム館</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="prizes">🎁 ごほうび交換＆テーマ</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="ach">🏆 戦績＆100実績</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="synergy">🌟 学び連動</button>' +
        '    <button type="button" class="v14-pk-tab" data-tab="sheet">📊 シート連携設定</button>' +
        '  </div>' +
        '  <div class="v14-pk-body"></div>' +
        '</div>');
      document.body.appendChild(modalEl);
      modalEl.addEventListener("click", function (ev) {
        var tabEl = ev && ev.target && ev.target.closest ? ev.target.closest(".v14-pk-tab[data-tab]") : null;
        if (!tabEl) return;
        var nextT = tabEl.getAttribute("data-tab");
        if (nextT && nextT !== currentTab) {
          SL._v14TabHistory = SL._v14TabHistory || [];
          SL._v14TabHistory.push(currentTab);
          if (SL._v14TabHistory.length > 20) SL._v14TabHistory.shift();
        }
      }, true);
      var _pkBackBtn = modalEl.querySelector("#v14-pk-back");
      if (_pkBackBtn) {
        _pkBackBtn.addEventListener("click", function () {
          if (Array.isArray(SL._v14TabHistory) && SL._v14TabHistory.length > 0) {
            var prevTab = SL._v14TabHistory.pop();
            if (prevTab && prevTab !== currentTab) {
              currentTab = prevTab;
              renderCurrentTab();
              return;
            }
          }
          if (currentTab !== "note") {
            currentTab = "note";
            renderCurrentTab();
            return;
          }
          var closeBtn = modalEl.querySelector("#v14-pk-close");
          if (closeBtn) closeBtn.click();
        });
      }
      var _pkCl = modalEl.querySelector("#v14-pk-close"); if (_pkCl) _pkCl.addEventListener("click", close);
      modalEl.querySelectorAll(".v14-pk-tabs .v14-pk-tab").forEach(function (b) {
        b.addEventListener("click", function () { currentTab = b.getAttribute("data-tab"); playSE("cursor"); renderCurrentTab(); });
      });
      if (typeof MutationObserver === "function") {
        try {
          var _bgmMo = new MutationObserver(function () { syncHomeStudyBgmMute(); });
          _bgmMo.observe(modalEl, { attributes: true, attributeFilter: ["class"] });
        } catch (_) { void _; }
      }
    }
    return modalEl;
  }

  function isBlockedByGame() {
    try {
      if (SL.V18FullscreenPro || SL.V18HomeStudyRestore) return false;
      var bo = document.getElementById("battle-overlay");
      if (bo && bo.classList && bo.classList.contains("open")) return true;
    } catch (_) { void _; }
    return false;
  }

  function open(tab) {
    if (isBlockedByGame()) return false;
    loadParkData();
    loadHomeStudyPrefs();
    var m = ensureModal();
    if (!m) return false;
    if (tab) currentTab = tab;
    if (currentTab === "note") {
      noteDraft.subject = "";
      profileCache._manualSubject = false;
    }
    parkData.seasonVisited[String(new Date().getMonth() + 1)] = true;
    saveParkData();
    m.classList.add("open");
    renderCurrentTab();
    syncHomeStudyBgmMute();
    return true;
  }

  function close() {
    if (modalEl) modalEl.classList.remove("open");
    syncHomeStudyBgmMute();
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
  }

  function mountLauncherButton() {
    if (typeof document === "undefined" || !document.body || document.getElementById(BTN_ID)) return;
    ensureStyles();
    var btn = document.createElement("button");
    btn.type = "button"; btn.id = BTN_ID; btn.textContent = "🎡 ミニゲーム広場";
    btn.title = "ミニゲーム広場と家庭学習ノートを開きます";
    btn.addEventListener("click", function () { open("park"); });
    document.body.appendChild(btn);
    function syncParkBtnVis() {
      var b = document.getElementById(BTN_ID);
      if (!b) return;
      var inBattle = isBlockedByGame();
      b.classList.toggle("v14-battle-hidden", inBattle);
      b.classList.remove("v14-locked");
    }
    syncParkBtnVis();
    var iv = setInterval(syncParkBtnVis, 800);
    if (iv && iv.unref) iv.unref();
  }

  loadParkData();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLauncherButton);
    else mountLauncherButton();
  }

  SL.V14StudyPark = {
    _ver: 1,
    ACHIEVEMENTS_100: ACHIEVEMENTS_100,
    PARK_THEMES: PARK_THEMES,
    PARK_AREAS: PARK_AREAS,
    getData: function () { return parkData; },
    saveData: saveParkData,
    getParkLevel: getParkLevel,
    getCurrentArea: getCurrentArea,
    getTodayBonus: getTodayBonus,
    getSeasonEvent: getSeasonEvent,
    addPoints: addPoints,
    spendPoints: spendPoints,
    addGifts: addGifts,
    consumeGift: consumeGift,
    playSE: playSE,
    esc: esc,
    registerGame: registerGame,
    getRegisteredGames: function () { return Object.keys(registeredGames); },
    getGameCategory: getGameCategory,
    buildPrizeCatalog: buildPrizeCatalog,
    exchangePrize: exchangePrize,
    open: open,
    close: close
  };
  SL.V14Park = SL.V14StudyPark;
})();
/* V14_PARK_CORE_END */

/* === PHASE135D_FONT105PT_LAYOUT === */
(function phase135BrowserMain() {
  function v14p2Clear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    if (Array.isArray(el.children) && el.children.length) el.children.length = 0;
    el.textContent = "";
  }
  function v14p2DecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v14p2AppendText(parent, txt, docRef) {
    if (!parent || !txt) return;
    var d = docRef || (parent && parent.ownerDocument) || document;
    if (d && typeof d.createTextNode === "function") {
      parent.appendChild(d.createTextNode(txt));
    } else {
      var sp = d.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v14p2AppendSafeHtml(root, htmlStr) {
    if (!root) return;
    var d = (root && root.ownerDocument) ? root.ownerDocument : document;
    var ALLOWED_TAGS = {
      div: 1, span: 1, small: 1, strong: 1, b: 1, i: 1, em: 1, br: 1, hr: 1, p: 1,
      button: 1, canvas: 1, input: 1, label: 1, select: 1, option: 1, optgroup: 1, textarea: 1,
      ul: 1, ol: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1, section: 1, header: 1,
      details: 1, summary: 1, table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1,
      img: 1, code: 1, pre: 1
    };
    var VOID_TAGS = { br: 1, hr: 1, img: 1, input: 1 };
    var ALLOWED_ATTRS = {
      id: 1, "class": 1, style: 1, type: 1, name: 1, value: 1, placeholder: 1, title: 1,
      "for": 1, accept: 1, rows: 1, cols: 1, maxlength: 1, min: 1, max: 1, step: 1,
      colspan: 1, rowspan: 1, autocomplete: 1,
      disabled: 1, checked: 1, readonly: 1, selected: 1, multiple: 1, required: 1, open: 1,
      width: 1, height: 1, src: 1, alt: 1, role: 1, tabindex: 1
    };
    var BOOL_ATTRS = { disabled: 1, checked: 1, readonly: 1, selected: 1, multiple: 1, required: 1, open: 1 };
    var s = String(htmlStr == null ? "" : htmlStr);
    var stack = [root];
    var tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
    var attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    var lastIdx = 0;
    var m;
    while ((m = tagRe.exec(s)) !== null) {
      if (m.index > lastIdx) {
        v14p2AppendText(stack[stack.length - 1], v14p2DecodeEntities(s.slice(lastIdx, m.index)), d);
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
      var el = d.createElement(tag);
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1].toLowerCase();
        var avRaw = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : ""));
        var av = v14p2DecodeEntities(avRaw);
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
          if (an === "readonly") el.readOnly = true;
          else if (an === "selected") { el.selected = true; el.defaultSelected = true; }
          else el[an] = true;
          if (typeof el.setAttribute === "function") el.setAttribute(an, "");
        } else {
          if (typeof el.setAttribute === "function") el.setAttribute(an, av);
          if (an === "id") el.id = av;
          else if (an === "type") el.type = av;
          else if (an === "name") el.name = av;
          else if (an === "value") el.value = av;
          else if (an === "placeholder") el.placeholder = av;
          else if (an === "title") el.title = av;
          else if (an === "for") el.htmlFor = av;
          else if (an === "alt") el.alt = av;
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
      v14p2AppendText(stack[stack.length - 1], v14p2DecodeEntities(s.slice(lastIdx)), d);
    }
  }
  function v14p2SetSafeHtml(el, htmlStr) {
    v14p2Clear(el);
    v14p2AppendSafeHtml(el, htmlStr);
  }

  if (typeof document === "undefined" || window.__slPhase135Srl) return;
  window.__slPhase135Srl = true;

  var HIST_KEY = "sl_p135_srl_history_v1";
  var STYLE_ID = "sl-phase135-srl-style";

  if (!document.getElementById(STYLE_ID)) {
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "[data-sl-p135-overlay='1']{display:flex!important;align-items:flex-start!important;justify-content:center!important;padding:10px!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain!important;box-sizing:border-box!important;}",
      "[data-sl-p135-modal='1']{position:relative!important;top:0!important;margin:0 auto!important;max-height:none!important;overflow:visible!important;transform:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;box-sizing:border-box!important;}",
      "#v14-p74-popup-body,.v23-p131-multipage-report,.v23-p132-pages{overflow:visible!important;max-height:none!important;transform:none!important;}",
      "html body #v14-p74-eval-popup .v14-p75-panel{width:min(1440px,calc(100vw - 16px))!important;max-width:1440px!important;margin:0 auto!important;padding:10px 12px!important;height:auto!important;min-height:0!important;box-sizing:border-box!important;}",
      "html body .v23-p131-multipage-report{margin-top:8px!important;padding:8px 10px!important;width:100%!important;box-sizing:border-box!important;}",
      "html body .v23-p132-page-sheet{contain:style!important;content-visibility:visible!important;box-shadow:none!important;margin-top:8px!important;padding:8px 10px!important;width:100%!important;box-sizing:border-box!important;}",
      "html body .v23-p132-page-hd{padding-bottom:5px!important;margin-bottom:6px!important;gap:6px!important;}",
      "html body .v14-pk-ev-box{width:100%!important;max-width:100%!important;box-sizing:border-box!important;margin-top:4px!important;padding:8px 10px!important;}",
      ".sl-p135-split{display:block!important;width:100%!important;box-sizing:border-box!important;}",
      ".sl-p135-left-col,[data-sl-p135-left-meta='1']{display:none!important;}",
      "html body .v23-p132-split-view{display:block!important;width:100%!important;box-sizing:border-box!important;}",
      "html body [data-v23-eval-body]{display:block!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;}",
      ".sl-p135-top-band{display:flex!important;flex-direction:row!important;align-items:flex-start!important;justify-content:flex-start!important;gap:8px!important;width:100%!important;margin:0 0 6px!important;box-sizing:border-box!important;}",
      "@media (max-width:860px){.sl-p135-top-band{flex-direction:column!important;align-items:flex-start!important;}}",
      ".sl-p135-top-band-photo{flex:0 0 auto!important;display:flex!important;align-items:flex-start!important;justify-content:flex-start!important;width:fit-content!important;max-width:290px!important;margin:0!important;}",
      "@media (max-width:860px){.sl-p135-top-band-photo{max-width:100%!important;width:fit-content!important;justify-content:flex-start!important;}}",
      ".sl-p135-top-band-photo .v23-p132-thumb,.sl-p135-top-band-photo .sl-p135-top-thumb{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;text-align:left!important;gap:3px!important;width:fit-content!important;margin:0!important;padding:5px 6px!important;border-radius:8px!important;background:rgba(15,23,42,.9)!important;border:1px solid rgba(148,163,184,.38)!important;box-sizing:border-box!important;}",
      ".sl-p135-top-band-photo .v23-p132-thumb>div:first-child,.sl-p135-top-thumb-title{text-align:left!important;font-size:9pt!important;font-weight:800!important;color:#bae6fd!important;margin:0!important;white-space:nowrap!important;max-width:265px!important;overflow:hidden!important;text-overflow:ellipsis!important;}",
      ".sl-p135-top-band-photo img{width:auto!important;max-width:265px!important;height:auto!important;max-height:210px!important;object-fit:contain!important;border-radius:5px!important;background:#fff!important;display:block!important;margin:0!important;border:1px solid rgba(148,163,184,.3)!important;cursor:zoom-in!important;}",
      ".sl-p135-top-band-right{flex:1 1 0!important;min-width:0!important;width:100%!important;display:flex!important;flex-direction:column!important;gap:6px!important;justify-content:flex-start!important;}",
      ".sl-p135-meta-compact{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 12px!important;margin:0!important;padding:6px 9px!important;font-size:10pt!important;line-height:1.4!important;box-sizing:border-box!important;width:100%!important;}",
      ".sl-p135-meta-compact>div{margin:0!important;padding:2px 0!important;grid-column:auto!important;}",
      ".sl-p135-meta-compact>div:nth-child(4){flex:1 1 100%!important;padding:4px 8px!important;}",
      ".sl-p135-meta-compact>div:nth-child(5){flex:1 1 100%!important;}",
      ".sl-p135-hero-type{background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.4);border-radius:8px;padding:6px 9px;display:flex;flex-direction:column;gap:5px;min-width:0;box-sizing:border-box;}",
      ".sl-p135-hero-type-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px 8px;}",
      ".sl-p135-badge{display:inline-block;padding:1px 7px;border-radius:999px;font-size:9pt;font-weight:800;border:1px solid rgba(148,163,184,.4);}",
      ".sl-p135-b-noscore{background:rgba(30,41,59,.92);color:#cbd5e1;}",
      ".sl-p135-b-maru{background:rgba(6,95,70,.88);color:#a7f3d0;border-color:#34d399;}",
      ".sl-p135-b-rest{background:rgba(51,65,85,.88);color:#cbd5e1;}",
      ".sl-p135-b-lv{background:rgba(29,78,216,.8);color:#dbeafe;border-color:#60a5fa;}",
      ".sl-p135-srl-wrap{margin-top:4px;display:flex;flex-direction:column;gap:6px;font-size:10pt;width:100%;box-sizing:border-box;}",
      ".sl-p135-type-btns{display:flex;flex-wrap:wrap;gap:5px;}",
      ".sl-p135-type-btn{padding:3px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.48);background:#1e293b;color:#cbd5e1;font-size:9.5pt;font-weight:700;cursor:pointer;}",
      ".sl-p135-type-btn.is-active{background:#0284c7;color:#fff;border-color:#7dd3fc;}",
      ".sl-p135-growth-banner{padding:5px 8px;border-radius:6px;background:rgba(20,83,45,.5);border:1px solid rgba(74,222,128,.48);font-size:9.8pt;color:#dcfce7;line-height:1.4;}",
      ".sl-p135-phase-hdr{font-size:10.5pt;font-weight:800;color:#fde047;margin:0;padding-left:7px;border-left:4px solid #38bdf8;line-height:1.3;}",
      ".sl-p135-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-items:stretch;width:100%;}",
      ".sl-p135-grid-4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-items:stretch;width:100%;}",
      "@media (min-width:1180px){.sl-p135-grid-4{grid-template-columns:repeat(4,minmax(0,1fr));}}",
      "@media (max-width:740px){.sl-p135-grid,.sl-p135-grid-4{grid-template-columns:1fr;}}",
      ".sl-p135-card{background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.38);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:4px;font-size:10pt;line-height:1.42;color:#e2e8f0;min-width:0;overflow-wrap:anywhere;}",
      ".sl-p135-card.is-rest{opacity:.85;border-style:dashed;border-color:rgba(148,163,184,.38);background:rgba(15,23,42,.58);}",
      ".sl-p135-card-top{display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;border-bottom:1px solid rgba(148,163,184,.25);padding-bottom:3px;}",
      ".sl-p135-card-name{font-weight:800;font-size:10.5pt;color:#f8fafc;}",
      ".sl-p135-wide-body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px;}",
      "@media (min-width:1100px){.sl-p135-wide-body{grid-template-columns:repeat(4,minmax(0,1fr));}}",
      "@media (max-width:740px){.sl-p135-wide-body{grid-template-columns:1fr;}}",
      ".sl-p135-wide-body .sl-p135-sec{border-top:none;padding-top:0;border-left:1px dashed rgba(148,163,184,.22);padding-left:8px;}",
      ".sl-p135-wide-body .sl-p135-sec:first-child{border-left:none;padding-left:0;}",
      ".sl-p135-sec{padding-top:3px;border-top:1px dashed rgba(148,163,184,.22);}",
      ".sl-p135-sec:first-of-type{border-top:none;padding-top:0;}",
      ".sl-p135-lbl{display:block;font-size:9.3pt;font-weight:800;margin-bottom:1px;}",
      ".sl-p135-c-cheer{color:#fde047;}.sl-p135-c-basis{color:#7dd3fc;}.sl-p135-c-keep{color:#86efac;}.sl-p135-c-next{color:#fdba74;}",
      ".sl-p135-teacher-box{margin-top:0;border:1px solid rgba(251,191,36,.48);border-radius:8px;background:rgba(30,27,18,.82);padding:6px 9px;color:#fef3c7;font-size:10pt;line-height:1.45;}",
      ".sl-p135-teacher-box>summary{cursor:pointer;font-weight:800;color:#fcd34d;font-size:10.5pt;}",
      ".sl-p135-teacher-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:6px;}",
      "@media (min-width:1180px){.sl-p135-teacher-grid{grid-template-columns:repeat(4,minmax(0,1fr));}}",
      "@media (max-width:740px){.sl-p135-teacher-grid{grid-template-columns:1fr;}}",
      ".sl-p135-teacher-card{background:rgba(15,23,42,.78);border:1px solid rgba(251,191,36,.32);border-radius:7px;padding:6px 8px;color:#e2e8f0;font-size:10pt;line-height:1.42;}",
      ".sl-p135-teacher-card b{color:#fde68a;display:block;margin-bottom:2px;font-size:10pt;}",
      ".sl-p135-copy-btn{margin-top:6px;padding:4px 10px;border-radius:6px;background:#b45309;color:#fff;font-size:9.5pt;font-weight:700;border:none;cursor:pointer;}",
      ".sl-p135-collapsed{margin-top:6px;border:1px solid rgba(148,163,184,.32);border-radius:8px;background:rgba(15,23,42,.68);padding:5px 8px;}",
      ".sl-p135-collapsed>summary{cursor:pointer;font-size:10pt;font-weight:700;color:#93c5fd;list-style:none;}",
      ".sl-p135-nav-btn{margin-left:6px;padding:6px 10px;border-radius:7px;color:#fff;font-weight:700;font-size:10pt;cursor:pointer;border:1px solid rgba(148,163,184,.45);}",
      "#sl-p135-img-zoom-ov{position:fixed;inset:0;z-index:2147483640;background:rgba(2,6,23,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;cursor:zoom-out;box-sizing:border-box;}",
      "#sl-p135-img-zoom-ov img{max-width:95vw;max-height:88vh;object-fit:contain;border-radius:8px;background:#fff;border:2px solid #38bdf8;}",
      "[data-sl-p135-mp-hidden='1']{display:none!important;}",
      ".sl-p135-has-multipage .v23-p131-multipage-report{margin-top:0!important;}",
      ".sl-p135-has-multipage>.v14-p74-hdr-keep{margin-bottom:6px!important;padding-bottom:6px!important;}",
      ".sl-p139-teacher-ref{display:block;margin-top:2px;font-size:8.5pt;font-weight:700;color:#93c5fd;line-height:1.35;}",
      ".sl-p139-phase-ref{display:inline-block;margin-left:8px;font-size:8.5pt;font-weight:700;color:#bae6fd;}",
      ".sl-p139-badge-sub{display:block;font-size:7.6pt;font-weight:700;opacity:.92;margin-top:1px;}",
      ".sl-p135-badge{text-align:right;line-height:1.25!important;}",
      "@media print{.v14-p139-top-sticky{position:static!important;}}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }

  var applying = false;
  var moTimer = null;

  function toHalf(s) {
    return String(s || "").replace(/[０-９]/g, function(ch){ return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); });
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(HIST_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj === "object") return obj;
      }
    } catch (_) { void _; }
    return { records: [], maruCount: 0, foundationChecks: { time: false, place: false, amount: false, prep: false } };
  }

  function saveHistory(h) {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); } catch (_) { void _; }
  }

  function detectAttachedMonth(root) {
    var text = toHalf((root && root.textContent) || (document.body && document.body.textContent) || "");
    var dm = text.match(/作成日時[：:]\s*\d{4}年\s*(\d{1,2})月/);
    if (dm) {
      var mm = parseInt(dm[1], 10);
      if (isFinite(mm) && mm >= 1 && mm <= 12) return mm;
    }
    var dm2 = text.match(/20\d{2}年\s*(\d{1,2})月\s*\d{1,2}日/);
    if (dm2) {
      var mm2 = parseInt(dm2[1], 10);
      if (isFinite(mm2) && mm2 >= 1 && mm2 <= 12) return mm2;
    }
    try { return (new Date()).getMonth() + 1; } catch (_) { return 12; }
  }

  function detectGradeTier(root) {
    var text = toHalf((root && root.textContent) || (document.body && document.body.textContent) || "");
    var month = detectAttachedMonth(root);
    var m = text.match(/作成者[：:]\s*([^\n／/]{1,20})/);
    var target = m ? m[1] : text.slice(0, 800);
    var jm = target.match(/中\s*([1-3])/);
    if (jm) return { tier: "jh", label: "中" + jm[1], gradeNum: 6 + Number(jm[1]), month: month };
    var em = target.match(/小\s*([1-6])/);
    if (em) {
      var n = Number(em[1]);
      return { tier: n <= 2 ? "low" : (n <= 4 ? "mid" : "high"), label: "小" + n, gradeNum: n, month: month };
    }
    return { tier: "high", label: "小5", gradeNum: 5, month: month };
  }

  function normalizeSubject(raw) {
    var s = String(raw || "").trim();
    if (!s || /未選択|選択してください|教科を選択|教科[：:]?えらび待ち|えらび待ち/.test(s)) return "";
    if (/国語/.test(s)) return "国語";
    if (/数学/.test(s)) return "数学";
    if (/算数/.test(s)) return "算数";
    if (/理科/.test(s)) return "理科";
    if (/社会/.test(s)) return "社会";
    if (/英語|外国語/.test(s)) return "英語";
    if (/音楽/.test(s)) return "音楽";
    if (/図画工作|図工/.test(s)) return "図画工作";
    if (/美術/.test(s)) return "美術";
    if (/体育|保健/.test(s)) return "保健体育";
    if (/技術/.test(s)) return "技術";
    if (/家庭/.test(s)) return "家庭";
    if (s === "情報") return "情報";
    if (s === "総合") return "総合";
    if (s === "その他") return "その他";
    if (/情報・総合・その他/.test(s)) return "";
    return s;
  }

  function detectSubject(root) {
    var scope = root || document;
    var primarySels = scope.querySelectorAll(".v14-p132n-main-subj-select");
    for (var p = 0; p < primarySels.length; p++) {
      var ps = primarySels[p];
      if (!isBelongingToRoot(ps, scope)) continue;
      if (ps.value) {
        var pn = normalizeSubject(ps.value);
        if (pn) return pn;
      }
    }
    var sels = scope.querySelectorAll("select");
    for (var i = 0; i < sels.length; i++) {
      var sel = sels[i];
      if (!isBelongingToRoot(sel, scope)) continue;
      var near = (sel.parentElement && sel.parentElement.textContent) || "";
      if (/教科/.test(near) || /subject|kyoka/i.test((sel.id || "") + " " + (sel.name || "")) || sel.hasAttribute("data-v23-page-subj")) {
        if (!sel.value) continue;
        var norm = normalizeSubject(sel.value);
        if (norm) return norm;
      }
    }
    var ovEl = null;
    scope.querySelectorAll(".v14-p132n-overview-text").forEach(function(el) {
      if (!ovEl && isBelongingToRoot(el, scope)) ovEl = el;
    });
    var ovTxt = ovEl ? (ovEl.textContent || "") : (scope.textContent || "");
    var m = ovTxt.match(/教科[：:]\s*([^\s／/（）()]+)/);
    return m ? normalizeSubject(m[1]) : "";
  }

  function getSubjectLens(subject, tier) {
    var lo = tier === "low", md = tier === "mid", jh = tier === "jh";
    var map = {
      "国語": lo ? "ことばの つかい方 や わけ" : md ? "言葉の工夫や 理由とのつながり" : jh ? "叙述の根拠・構成・表現効果のつながり" : "言葉の働き・表現の工夫と根拠のつながり",
      "算数": lo ? "かずや かたちの きまり" : md ? "数や図形のきまり・計算の理由" : "数量や図形の関係・きまりを筋道立てて考える見方",
      "数学": "数量や図形の関係・性質を文字や式・根拠を用いて筋道立てて考える見方",
      "理科": lo ? "くらべた ことや わけ" : md ? "予想と結果・ちがいの理由" : jh ? "条件制御・規則性・因果関係を根拠で説明する見方" : "予想と結果・原因と仕組みを条件をそろえて比べる見方",
      "社会": lo ? "くらしの くふうや つながり" : md ? "場所や時代のくふう・くらしとのつながり" : jh ? "時期・空間・多角的な視点から現代社会の課題をとらえる見方" : "時期・場所・人々の工夫と現代社会とのつながり",
      "外国語": lo ? "つたえたい ことばと 音" : md ? "相手や場面に合ったことばと音のつながり" : "目的・場面・状況に応じた表現と語順・文化のつながり",
      "英語": lo ? "つたえたい えいごの 音と ならび" : md ? "声に出して伝わる英語の語順と意味" : jh ? "語順・文法構造と場面に応じた伝え方の工夫" : "場面や相手に伝わる英語の表現・語順の工夫",
      "英語・外国語": lo ? "つたえたい ことばの つかい方" : "場面や相手に伝わる表現・語順の工夫",
      "音楽": lo ? "おとの かんじや リズム" : md ? "音色・リズム・強弱と曲の感じ方" : "音色・リズム・構成の工夫と曲想・表現意図のつながり",
      "図画工作": lo ? "いろや かたち・ざいりょうの くふう" : md ? "色・形・材料の工夫と表したい思い" : "色・形・材料や構図の工夫と自分の表したい主題のつながり",
      "美術": lo ? "いろや かたちの くふう" : md ? "色や形・かまえ方の工夫とよさ" : "形・色彩・構図・素材の働きと表現意図・鑑賞の視点",
      "美術・図工": lo ? "いろや かたちの くふう" : "色・形・材料の工夫と自分の表したい思い",
      "保健体育": lo ? "うごきの コツや 元気なくらし" : md ? "動きのコツ・ルールと元気なくらし" : "動きの仕組み・作戦と健康で安全な生活の科学的つながり",
      "技術": lo ? "ものづくりの くふう" : md ? "道具や仕組みの工夫と安全" : "材料・エネルギー・情報・設計の最適化と安全で持続可能な社会とのつながり",
      "家庭": lo ? "くらしの くふう" : md ? "家族のくらしを助ける手順の工夫" : "生活課題の解決・手順や資源の工夫と自立した暮らしへの生かし方",
      "情報": lo ? "しらべた ことの せいり" : md ? "集めた情報の整理と伝わるまとめ方" : "情報の比較・根拠と出典の確かめ・モデル化と表現の工夫",
      "総合": lo ? "ぎもんを しらべて まとめる くふう" : md ? "自分の問いを調べてつなぐ工夫" : "課題設定・情報収集・整理分析と地域や社会への発信のつながり",
      "情報・総合・その他": lo ? "しらべた ことの せいり" : md ? "調べた情報の整理と 自分のぎもん" : "情報の比較・事実と意見の区別・根拠の確かめ"
    };
    return map[subject] || (lo ? "きょうの べんきょうの だいじな ところ" : "今日の学習で大切なポイントと理由のつながり");
  }

  function isHomeStudyStandaloneP166() {
    try {
      if (typeof window !== "undefined" && window.SL) {
        if (window.SL.V18HomeStudyStandalone) return true;
        if (window.SL.V18HomeStudyRestore && window.SL.V18HomeStudyRestore._hsGuarded) return true;
      }
      if (typeof document !== "undefined" && document.querySelector) {
        var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
        var tag = meta ? String(meta.getAttribute("data-sl-csp") || "") : "";
        if (tag.indexOf("home-study") === 0) return true;
      }
    } catch (err) {
      void err;
    }
    return false;
  }

  function resolveAudienceModeP166(requested) {
    var mode = String(requested || "family").trim().toLowerCase();
    if (mode !== "family" && mode !== "teacher" && mode !== "standard") mode = "family";
    if (mode === "teacher" && isHomeStudyStandaloneP166()) return "family";
    return mode;
  }

  function buildGradeSubjectGuidesP166(gradeNum, subject, opts) {
    var gNum = Math.max(1, Math.min(9, Math.floor(Number(gradeNum) || 5)));
    var tier = gNum <= 2 ? "low" : (gNum <= 4 ? "mid" : (gNum <= 6 ? "high" : "jh"));
    var gLabel = gNum <= 6 ? ("小" + gNum) : ("中" + (gNum - 6));
    var gradeInfo = { gradeNum: gNum, tier: tier, label: gLabel };
    var subj = String(subject || "").trim();
    var subjDisp = subj || (tier === "low" ? "きょうの べんきょう" : "今日の家庭学習");
    var lens = getSubjectLens(subj, tier);
    var crit = getGradeCurriculumCriterion(gradeInfo, subj);
    var o = opts && typeof opts === "object" ? opts : {};
    var audience = resolveAudienceModeP166(o.audience || "family");
    var rankVal = Number(o.rank) || 0;

    var SUBJ_ACTIONS = {
      "国語": tier === "low" ? "ことばの 意味や わけを 1ぶん たしかめる" : "本文の根拠となる言葉に線を引き、理由とつなげてまとめる",
      "算数": tier === "low" ? "図や さくらんぼ計算で 考え方を かく" : "式だけでなく図や言葉で『なぜその計算になるか』を1行添える",
      "数学": "途中式と使った性質・公式を横にメモし、別解や検算まで確認する",
      "理科": tier === "low" ? "よそうと けっかを ならべて くらべる" : "予想・実験条件・結果・考察を分けて書き、ちがいの理由を説明する",
      "社会": tier === "low" ? "くらしの くふうを 絵や 矢印で つなぐ" : "資料や地図から読み取った事実と『なぜそう工夫したか』を結び付ける",
      "外国語": tier === "low" ? "声に だして 3回 読んでから 書く" : "声に出して発音と意味を確かめ、自分の身の回りの例に言い換えてみる",
      "英語": tier === "low" ? "えいごの 音を まねして 3回 読む" : "音読しながら語順のまとまりを意識し、自分用の例文を1文つくってみる",
      "音楽": tier === "low" ? "リズムや 強弱を しるしで かく" : "曲の特徴（強弱・速さ・音色）と感じたイメージをセットで言葉にする",
      "図画工作": tier === "low" ? "いろや かたちの くふうを ひとこと 書く" : "工夫した色・形・材料と『一番表したかった思い』を1文で残す",
      "美術": "構図・色彩・質感の工夫と、鑑賞・制作で狙った表現意図を関連づけて言語化する",
      "保健体育": tier === "low" ? "うごきの コツを 矢印や 絵で かく" : "動きのポイントや健康習慣の理由を図解し、次の練習・生活での目標を決める",
      "技術": "仕組み・構造の利点と安全面・効率化の改善案を図や箇条書きで整理する",
      "家庭": tier === "low" ? "おうちで ためした くふうを 書く" : "手順の工夫や時間・資源の節約ポイントをまとめ、家庭生活での実践につなげる",
      "情報": tier === "low" ? "わかった ことを じゅんばんに ならべる" : "集めた情報の出典・事実・自分の考えを分けて比較整理する",
      "総合": tier === "low" ? "みつけた ぎもんと しらべた ことを 書く" : "立てた問い・調べた事実・次のアクションを1本の流れでつなげる"
    };
    var subjAction = SUBJ_ACTIONS[subj] || (tier === "low" ? "だいじな ところに しるしを つけて 1ぶん まとめる" : "大切なポイントを自分の言葉と具体例で1行まとめる");

    var GRADE_STEP_TONE = {
      1: "まいにち 1ページ・1もじでも ていねいに かけたら はなまる！",
      2: "わかった ことを じぶんの ことばで 1ぶん のこせると ぐんと のびるよ！",
      3: "『なぜかな？』と思ったことを 1つ書きそえると 学びが楽しくなるよ！",
      4: "表や矢印で整理してから 気づきを書くと、あとで見返しやすいノートになるよ！",
      5: "『理由』と『具体例』をセットにすると、授業でも発表しやすいノートになるよ！",
      6: "前に学んだ内容とつなげてまとめると、中学校につながる確かな力になるよ！",
      7: "『解けた根拠』と『つまずいた原因』を短く言語化すると、定期テスト対策に直結するよ！",
      8: "複数の視点や解法を比較して共通点を抜き出すと、応用問題への対応力が一段上がるよ！",
      9: "自分の弱点分析から次の演習メニューまで自己設計できると、入試本番で揺るがない力になるよ！"
    }[gNum] || "自分の言葉でポイントと次の一歩を残すと定着が深まります。";

    var guardianHint = "";
    if (gNum <= 2) {
      guardianHint = "まず「さいごまで がんばったね！」と取り組みを認め、「どの問題（言葉）が一番お気に入り？」と聞いてあげてください（" + subjDisp + "・" + gLabel + "）。";
    } else if (gNum <= 4) {
      guardianHint = "点数よりも「ここを見やすく工夫したね」とノートの跡をほめ、「次はどうやってみたい？」と1つ尋ねると意欲が続きます（" + subjDisp + "・" + gLabel + "）。";
    } else if (gNum <= 6) {
      guardianHint = "「" + lens + "」に触れながら「自分の言葉で説明するとどういうこと？」と聴き役になっていただくと理解が定着します（" + subjDisp + "・" + gLabel + "）。";
    } else {
      guardianHint = "管理や指摘より「自分で計画して振り返れているね」と自己調整の姿勢を認め、苦労した工夫を労う声かけが効果的です（" + subjDisp + "・" + gLabel + "）。";
    }

    var teacherNote = "";
    if (audience === "teacher") {
      teacherNote = "[" + gLabel + "・" + subjDisp + (rankVal ? ("・R" + rankVal) : "") + "] 到達規準：" + crit.goal + " ／ 次時支援：" + subjAction + "よう価値づけて導入へ接続。";
    }

    return {
      gradeNum: gNum,
      gradeLabel: gLabel,
      tier: tier,
      subject: subjDisp,
      subjectLens: lens,
      subjectAction: filterStudentText(subjAction, gradeInfo),
      gradeStepTone: filterStudentText(GRADE_STEP_TONE, gradeInfo),
      audience: audience,
      guardianHint: guardianHint,
      teacherNote: teacherNote,
      curriculumGoal: audience === "teacher" ? crit.goal : ""
    };
  }

  var LEGACY_DEFS = [
    { key: "d1", re: /①\s*めあて・課題えらび/ },
    { key: "d2", re: /②\s*学び方・ノートの工夫/ },
    { key: "d3", re: /③\s*自分の言葉で説明・理解/ },
    { key: "d4", re: /④\s*授業・仲間・生活とつなぐ/ },
    { key: "d5", re: /⑤\s*ふり返り・次の一手/ }
  ];

  function countLegacyDomains(txt) {
    var cnt = 0;
    for (var i = 0; i < LEGACY_DEFS.length; i++) {
      if (LEGACY_DEFS[i].re.test(txt)) cnt++;
    }
    return cnt;
  }

  function isBelongingToRoot(el, root) {
    var sheet = el.closest(".v23-p132-page-sheet");
    if (sheet && sheet !== root) return false;
    if (root && root.classList && !root.classList.contains("v23-p132-page-sheet") && !root.classList.contains("v23-p131-multipage-report")) {
      var multi = el.closest(".v23-p131-multipage-report");
      if (multi && multi !== root) return false;
    }
    return true;
  }

  function extractLegacySignals(root) {
    var s = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0, facts: [] };
    var cards = [];
    var seenKeys = {};
    var all = root.querySelectorAll("div,section,article");

    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest("[data-sl-p135-own='1']")) continue;
      if (!isBelongingToRoot(el, root)) continue;
      var t = el.textContent || "";
      if (countLegacyDomains(t) !== 1) continue;

      var matchedDef = null;
      for (var d = 0; d < LEGACY_DEFS.length; d++) {
        if (LEGACY_DEFS[d].re.test(t)) { matchedDef = LEGACY_DEFS[d]; break; }
      }
      if (!matchedDef || seenKeys[matchedDef.key]) continue;

      var cardEl = el;
      while (cardEl.parentElement && cardEl.parentElement !== root) {
        var pt = cardEl.parentElement.textContent || "";
        if (countLegacyDomains(pt) > 1 || /ランク\s*\d+|作成日時|家庭学習の内容（概要）/.test(pt)) break;
        cardEl = cardEl.parentElement;
      }

      var ct = cardEl.textContent || "";
      var sm = ct.match(/(\d+)\s*\/\s*1000/) || ct.match(/Lv\.?\s*(\d+)/);
      s[matchedDef.key] = sm ? Number(sm[1]) : 0;
      seenKeys[matchedDef.key] = true;
      if (cards.indexOf(cardEl) === -1) cards.push(cardEl);
    }

    var full = (root.textContent || "").replace(/\s+/g, " ");
    var mDen = full.match(/書き込み密度\s*\d+/);
    if (mDen) s.facts.push(mDen[0]);
    if (/未記入/.test(full) && /振り返り/.test(full)) s.facts.push("振り返り欄は未記入");
    if (/手書きノート画像から評価/.test(full)) s.facts.push("手書きノート画像から読み取り");

    if (cards.length >= 2) {
      try { root.setAttribute("data-sl-p135-sig", JSON.stringify(s)); } catch (_) { void _; }
      return { signals: s, legacyCards: cards, fromCache: false };
    }

    var cached = root.getAttribute("data-sl-p135-sig");
    if (cached) {
      try {
        var parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object") {
          return { signals: parsed, legacyCards: [], fromCache: true };
        }
      } catch (_) { void _; }
    }
    return { signals: s, legacyCards: [], fromCache: false };
  }

  function isProtectedContainer(el) {
    if (!el || el === document.body || el === document.documentElement) return true;
    if (el.getAttribute("data-sl-p135-own") === "1") return true;
    if (el.querySelector("[data-sl-p135-own='1'],input[type='file'],select,img")) return true;
    var t = el.textContent || "";
    if (/作成日時|家庭学習の内容（概要）|ページ表示中|出力・履歴などを見るツール|Googleスプレッドシート|スターポイント|ステージ\s*\d|かくとくポイント|評価を読み上げる|教員向け見取りバトン/.test(t)) {
      return true;
    }
    return false;
  }

  function safePurgeBox(startEl, root, tagKey) {
    if (!startEl || !startEl.parentElement) return;
    if (startEl.getAttribute("data-sl-p135-purged") === "1" || (startEl.closest && startEl.closest("[data-sl-p135-purged='1']"))) return;
    if (isProtectedContainer(startEl)) return;

    var cur = startEl;
    while (cur.parentElement && cur.parentElement !== root && !isProtectedContainer(cur.parentElement)) {
      cur = cur.parentElement;
    }

    root.__slP135PurgeLog = root.__slP135PurgeLog || {};
    var rec = root.__slP135PurgeLog[tagKey] || { cnt: 0, ts: 0 };
    var now = Date.now();
    if (now - rec.ts > 2000) { rec.cnt = 0; rec.ts = now; }
    rec.cnt++;
    root.__slP135PurgeLog[tagKey] = rec;

    if (rec.cnt >= 3) {
      cur.style.setProperty("display", "none", "important");
      cur.setAttribute("aria-hidden", "true");
      cur.setAttribute("data-sl-p135-purged", "1");
    } else {
      cur.remove();
    }
  }

  function purgeLegacyFeedbackNodes(root) {
    if (!root) return;
    var nodes = Array.prototype.slice.call(root.querySelectorAll("div,section,article,p,details,summary,button,span"));
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.parentElement) continue;
      if (el.closest("[data-sl-p135-own='1'],[data-sl-p135-purged='1']")) continue;
      if (!isBelongingToRoot(el, root)) continue;
      if (isProtectedContainer(el)) continue;

      var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) continue;

      if (countLegacyDomains(txt) >= 1 && !/ステージ\s*\d|かくとくポイント/.test(txt)) {
        safePurgeBox(el, root, "legacy5");
        continue;
      }
      if (/家庭学習5領域ローカル伴走フィードバック|自主学習診断ローカルAI先生フィードバック|従来の総合ローカルAI詳細|教員向け専門見取り（5領域|①課題設定と自律的選択/.test(txt)) {
        safePurgeBox(el, root, "p52fb");
        continue;
      }
      if (/先生・保護者向け\s*見取りメモ/.test(txt)) {
        safePurgeBox(el, root, "legacyMemo");
        continue;
      }
      if (/ノートにそのまま書ける[12１２]行ヒント|次につながる[「【]問いの種[」】]|もっとこうすればよい[！：:]?|次はこんなことにチャレンジしよう[！：:]?|[12１２]行ヒントをコピー/.test(txt)) {
        safePurgeBox(el, root, "legacyHint");
        continue;
      }
      if (/5領域合計|このランクになった具体的なこんきょ|L1〜L3で解説|ノート構造\s*公平評価/.test(txt)) {
        safePurgeBox(el, root, "legacyHeader");
        continue;
      }
    }

    var empties = Array.prototype.slice.call(root.querySelectorAll("div,section"));
    for (var j = 0; j < empties.length; j++) {
      var e = empties[j];
      if (!e.parentElement || e.closest("[data-sl-p135-own='1']") || !isBelongingToRoot(e, root)) continue;
      if (e.children.length === 0 && (e.textContent || "").trim() === "" && !e.className) {
        e.remove();
      }
    }
  }

  function getEntryContextForRoot(root) {
    try {
      var v23 = window.SL && window.SL.V23HomeStudyMultiPageReportPdf;
      var bundle = v23 && v23.state && v23.state.lastBundle;
      if (bundle && Array.isArray(bundle.pages) && root && root.getAttribute) {
        var pnoAttr = root.getAttribute("data-v23-page-card");
        if (pnoAttr) {
          var pno = Number(pnoAttr);
          var hit = bundle.pages.filter(function (e) { return Number(e.pageNo) === pno; })[0];
          if (hit) return hit;
        }
      }
    } catch (_) { void _; }
    return null;
  }

  function extractOverviewBodyText(root) {
    if (!root || !root.querySelectorAll) return "";
    var ov = null;
    var list = root.querySelectorAll(".v14-p132n-overview-text");
    for (var i = 0; i < list.length; i++) {
      if (isBelongingToRoot(list[i], root)) { ov = list[i]; break; }
    }
    if (!ov) return "";
    var raw = String(ov.textContent || "");
    var mBody = raw.match(/学習内容[：:]\s*([^\n／/]+)/);
    var mRefl = raw.match(/振り返り[：:]\s*([^\n]+)/);
    var b = mBody ? mBody[1].replace(/（手書きノート画像から解析）|（未記入）/g, "").trim() : "";
    var rf = mRefl ? mRefl[1].replace(/（未記入）|（添付資料内に記載）/g, "").trim() : "";
    return (b + " " + rf).trim();
  }

  function detectLearningType(sig, root) {
    var ent = getEntryContextForRoot(root);
    // Phase 142: ファイル名やアプリ自身の評価文言を拾わず、実学習本文・振り返りのみで判定
    var txt = ent
      ? ([ent.extractedText || "", ent.ocrText || ""].join(" ").trim())
      : extractOverviewBodyText(root);
    var r = ent && ent.evalResult ? ent.evalResult : null;
    var rank = Number(r && r.rank) || 0;
    var metrics = (ent && ent.imageMetrics) || (r && r._metrics) || null;
    var densityScore = Number(metrics && metrics.densityScore) || 0;
    var structScore = Number(metrics && metrics.structScore) || 0;
    var colorTypes = Number(metrics && metrics.colorTypes) || 0;
    var hasRefl = (sig.d5 >= 140) || !!(r && (r.reflectionSource === "text" || r.reflectionSource === "attachment_text" || r.reflectionSource === "attachment_photo"));

    var inqHits = (txt.match(/なぜ|どうして|疑問|仮説|予想|比較|比べ|考察|調べ|探究|原因|理由|仕組み|ちがい|共通点|証明|発見|課題設定|自分の考え|もし.{1,10}なら/g) || []).length;
    var revHits = (txt.match(/まとめ|要点|ポイント|復習|授業|板書|公式|定理|定義|図解|表に|グラフ|年表|地図|重要|特徴|手順|解説|例題|ノートまとめ|意味調べ/g) || []).length;
    var drlHits = (txt.match(/計算|ドリル|問題集|ワーク|練習|漢字練習|単語練習|反復|確認問題|問\s*[0-9０-９]|[（(][0-9０-９]+[）)]|[①-⑩]|[0-9０-９]+\s*[+＋\-−×÷=＝]\s*[0-9０-９a-zA-Z]/g) || []).length;

    // 1. テキスト（本文・OCR）が十分にある場合は内容の比重で正確に判定
    if (txt.length >= 12) {
      if (inqHits >= 2 && inqHits >= drlHits && inqHits >= revHits) return "inquiry";
      if (inqHits >= 1 && sig.d4 >= 260 && sig.d3 >= 220 && drlHits <= inqHits) return "inquiry";
      if (drlHits >= 2 && drlHits > revHits && drlHits > inqHits) return "drill";
      if ((revHits >= 2 && revHits >= drlHits) || (revHits >= 1 && drlHits === 0)) return "review";
      if (drlHits >= 1) return "drill";
      if (sig.d4 >= 320 && sig.d3 >= 260 && hasRefl) return "inquiry";
      if (sig.d2 >= 240 && structScore >= 65) return "review";
      return "drill";
    }

    // 2. 手書きノート画像のみ（テキスト未取得）の場合は 0-1000 スケールと画像構造で保守的に判定
    //    ※ 計算・問題練習ノート（色数1〜2・振り返り未記入等）を勝手に「探究型」へ誤判定しない
    if (hasRefl && sig.d4 >= 320 && sig.d3 >= 260 && colorTypes >= 3 && structScore >= 75 && rank >= 60) {
      return "inquiry";
    }
    var botInkP201 = Number(metrics && metrics.bottomInkRatio) || 0;
    var edgeScP201 = Number(metrics && metrics.edgeScore) || 0;
    if ((colorTypes >= 3 && structScore >= 62 && densityScore >= 32) ||
        (colorTypes >= 2 && botInkP201 >= 10 && edgeScP201 >= 34) ||
        (hasRefl && structScore >= 68 && densityScore >= 45) ||
        (sig.d2 >= 280 && structScore >= 72)) {
      return "review";
    }
    return "drill";
  }

  function filterStudentText(txt, gradeInfo) {
    var s = String(txt || "");
    var iq = window.SL && window.SL.V14StudyInquiry100;
    if (!iq || typeof iq.toGradeReadableText !== "function") return s;
    var gNum = gradeInfo && gradeInfo.gradeNum ? gradeInfo.gradeNum : iq.parseGradeNum((gradeInfo && gradeInfo.label) || "小5");
    var mNum = (gradeInfo && Number(gradeInfo.month) >= 1 && Number(gradeInfo.month) <= 12) ? Number(gradeInfo.month) : undefined;
    return iq.toGradeReadableText(s, gNum, mNum);
  }

  function scoreToStage(val, tier, gradeInfo) {
    var f = function (s) { return filterStudentText(s, gradeInfo); };
    if (val >= 280) return { lv: 4, name: f(tier === "low" ? "ステップ4 はかせ！" : "ステップ4 つかいこなし！"), teacherRef: "目安：十分満足(A+)・活用" };
    if (val >= 140) return { lv: 3, name: f(tier === "low" ? "ステップ3 じぶんで できた！" : "ステップ3 自分でできた！"), teacherRef: "目安：十分満足(A)水準" };
    if (val >= 45)  return { lv: 2, name: f(tier === "low" ? "ステップ2 できてきた！" : "ステップ2 できてきた！"), teacherRef: "目安：おおむね満足(B)水準" };
    return { lv: 1, name: f(tier === "low" ? "ステップ1 はじめの いっぽ" : "ステップ1 はじめの一歩"), teacherRef: "目安：B水準へ向けた芽生え" };
  }

  function getGradeCurriculumCriterion(gradeInfo, subject) {
    var gNum = (gradeInfo && Number(gradeInfo.gradeNum)) || (gradeInfo && gradeInfo.tier === "low" ? 2 : gradeInfo && gradeInfo.tier === "mid" ? 4 : gradeInfo && gradeInfo.tier === "jh" ? 7 : 5);
    gNum = Math.max(1, Math.min(9, Math.floor(gNum)));
    var t = gNum <= 2 ? "low" : (gNum <= 4 ? "mid" : (gNum <= 6 ? "high" : "jh"));
    var gLbl = (gradeInfo && gradeInfo.label) || (gNum <= 6 ? ("小" + gNum) : ("中" + (gNum - 6)));
    var subj = subject || "各教科";

    // 全9学年別の達成しきい値（小1〜中3すべて段階的に分離）
    var thr9 = {
      1: { s1: 26, s2: 70,  s3: 80  },
      2: { s1: 32, s2: 85,  s3: 95  },
      3: { s1: 36, s2: 96,  s3: 112 },
      4: { s1: 41, s2: 108, s3: 126 },
      5: { s1: 45, s2: 120, s3: 140 },
      6: { s1: 50, s2: 130, s3: 152 },
      7: { s1: 54, s2: 138, s3: 162 },
      8: { s1: 60, s2: 150, s3: 176 },
      9: { s1: 66, s2: 162, s3: 190 }
    }[gNum] || { s1: 45, s2: 120, s3: 140 };

    var iq = window.SL && window.SL.V14StudyInquiry100;
    var std = (iq && typeof iq.getGradeSubjectStandard === "function")
      ? iq.getGradeSubjectStandard(gNum, subject)
      : null;

    return {
      gradeNum: gNum,
      gradeLabel: gLbl,
      tier: t,
      stage: std ? std.stageLabel : (gLbl + "段階"),
      s1: thr9.s1,
      s2: thr9.s2,
      s3: thr9.s3,
      goal: std ? std.subjectCriterion : (gLbl + "・" + subj + "の学習指導要領・解説に基づく到達規準"),
      unify: std ? std.unificationFocus : ("指導と評価の一体化（" + gLbl + "）：見通しと振り返りによる学習調整"),
      nextC: std ? std.nextCurricFocus : ("次期学習指導要領素案まとめ（" + gLbl + "）：統合的理解と総合的発揮")
    };
  }

  function buildPageProfileP201(sig, pageCtx) {
    var pc = pageCtx || {};
    var m = pc.metrics || null;
    var pageNo = Math.max(0, Number(pc.pageNo) || 0);
    var totalPages = Math.max(1, Number(pc.totalPages) || 1);
    var isMulti = totalPages >= 2 && pageNo >= 1;
    var pageTag = isMulti ? (pageNo + "ページ目") : "このノート";

    var inkRatio = m && isFinite(Number(m.inkRatio)) ? Number(m.inkRatio) : 0;
    var densityScore = m && isFinite(Number(m.densityScore)) ? Number(m.densityScore) : 0;
    var structScore = m && isFinite(Number(m.structScore)) ? Number(m.structScore) : 0;
    var colorTypes = m && isFinite(Number(m.colorTypes)) ? Number(m.colorTypes) : 0;
    var colorNames = (m && Array.isArray(m.colorNames)) ? m.colorNames : [];
    var redRatio = m && isFinite(Number(m.redRatio)) ? Number(m.redRatio) : 0;
    var topInkRatio = m && isFinite(Number(m.topInkRatio)) ? Number(m.topInkRatio) : 0;
    var midInkRatio = m && isFinite(Number(m.midInkRatio)) ? Number(m.midInkRatio) : 0;
    var bottomInkRatio = m && isFinite(Number(m.bottomInkRatio)) ? Number(m.bottomInkRatio) : 0;
    var edgeScore = m && isFinite(Number(m.edgeScore)) ? Number(m.edgeScore) : 0;
    var activeBlocks = m && isFinite(Number(m.activeBlocks)) ? Number(m.activeBlocks) : 0;
    var leftRightDiff = m && isFinite(Number(m.leftRightDiff)) ? Number(m.leftRightDiff) : 0;
    var hasMetrics = !!(m && !m.isTextMode && (inkRatio > 0 || densityScore > 0 || activeBlocks > 0));

    var densityBand = (inkRatio >= 18 || densityScore >= 62) ? "high" : ((inkRatio >= 8 || densityScore >= 34) ? "mid" : "low");
    var hasTopGoal = hasMetrics && topInkRatio >= 8;
    var hasRedMarks = hasMetrics && redRatio >= 0.35;
    var hasMultiColor = hasMetrics && colorTypes >= 2;
    var hasRichDiagram = hasMetrics && (edgeScore >= 36 || (colorTypes >= 2 && structScore >= 66));
    var hasBottomRefl = hasMetrics && bottomInkRatio >= 9;
    var hasMarginBalance = hasMetrics && leftRightDiff >= 18 && activeBlocks >= 6;

    var rawText = String(pc.pageText || "").replace(/\s+/g, " ").trim();
    var kwList = [];
    if (rawText.length >= 4) {
      var kMatches = rawText.match(/[一-龥ぁ-んァ-ヶA-Za-z0-9]{2,10}/g) || [];
      for (var ki = 0; ki < kMatches.length && kwList.length < 3; ki++) {
        var kw = kMatches[ki];
        if (/^(?:です|ます|した|して|ある|いる|こと|もの|これ|それ|ページ|ノート|家庭学習|自主学習)$/.test(kw)) continue;
        if (kwList.indexOf(kw) === -1) kwList.push(kw);
      }
    }

    var prevM = pc.prevMetrics || null;
    var deltaNote = "";
    if (isMulti && prevM && hasMetrics) {
      var prevInk = Number(prevM.inkRatio) || 0;
      var prevRed = Number(prevM.redRatio) || 0;
      var prevCols = Number(prevM.colorTypes) || 0;
      var prevBot = Number(prevM.bottomInkRatio) || 0;
      if (colorTypes > prevCols && colorTypes >= 2) {
        deltaNote = "前ページより色分けが増え（" + prevCols + "色→" + colorTypes + "色）、見返しやすさが高まっています。";
      } else if (redRatio >= prevRed + 0.35 && hasRedMarks) {
        deltaNote = "前ページより赤ペンの丸付け・確かめ跡が増えており、やり直しへの意識が高まっています。";
      } else if (bottomInkRatio >= prevBot + 4 && hasBottomRefl) {
        deltaNote = "前ページより紙面下段の記入が増えており、まとめやふり返りの意識が育っています。";
      } else if (inkRatio >= prevInk + 3) {
        deltaNote = "前ページより書き込み量が増え（" + Math.round(prevInk) + "%→" + Math.round(inkRatio) + "%）、粘り強く取り組めています。";
      } else if (prevInk >= inkRatio + 3) {
        deltaNote = "前ページより余白を生かしたスッキリした配置（書き込み率 " + Math.round(inkRatio) + "%）になっています。";
      } else {
        deltaNote = "前ページから続けて取り組めており、ページごとの積み上げが安定しています。";
      }
    }

    var pageFacts = [];
    if (isMulti) pageFacts.push(pageNo + "/" + totalPages + "ページ目");
    if (hasMetrics) {
      pageFacts.push("書き込み率 " + Math.round(inkRatio) + "%（広がり " + activeBlocks + "/16区画）");
      if (hasRedMarks) pageFacts.push("赤ペン跡あり（丸付け・強調 " + redRatio.toFixed(1) + "%）");
      if (colorTypes >= 2) pageFacts.push("色分け " + colorTypes + "色" + (colorNames.length ? ("（" + colorNames.join("・") + "）") : ""));
      if (hasTopGoal) pageFacts.push("紙面上段にめあて・見出し跡");
      if (hasBottomRefl) pageFacts.push("紙面下段にまとめ・ふり返り欄の記入跡");
      if (hasRichDiagram) pageFacts.push("図・表・途中式の線構造あり");
    }
    if (kwList.length) pageFacts.push("ページ内キーワード「" + kwList.slice(0, 2).join("・") + "」");
    if (!pageFacts.length && sig && Array.isArray(sig.facts) && sig.facts.length) {
      pageFacts = sig.facts.slice();
    }

    return {
      isMulti: isMulti,
      pageNo: pageNo,
      totalPages: totalPages,
      pageTag: pageTag,
      hasMetrics: hasMetrics,
      inkRatio: inkRatio,
      densityScore: densityScore,
      structScore: structScore,
      colorTypes: colorTypes,
      colorNames: colorNames,
      redRatio: redRatio,
      topInkRatio: topInkRatio,
      midInkRatio: midInkRatio,
      bottomInkRatio: bottomInkRatio,
      edgeScore: edgeScore,
      activeBlocks: activeBlocks,
      densityBand: densityBand,
      hasTopGoal: hasTopGoal,
      hasRedMarks: hasRedMarks,
      hasMultiColor: hasMultiColor,
      hasRichDiagram: hasRichDiagram,
      hasBottomRefl: hasBottomRefl,
      hasMarginBalance: hasMarginBalance,
      kwList: kwList,
      deltaNote: deltaNote,
      pageFacts: pageFacts
    };
  }

/* === PHASE203_ENGINE_START === */
  var P203_RING_KEY = "sl_p203_used_comment_ring_v1";
  var P203_MEM_RING = {};

  function p203Hash32(str, seed) {
    var h = (seed >>> 0) || 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 13;
    h = Math.imul(h, 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  function p203NormSubject(raw) {
    var s = String(raw || "").trim();
    if (/国語|こくご/.test(s)) return "kokugo";
    if (/社会|しゃかい|地理|歴史|公民/.test(s)) return "shakai";
    if (/算数|数学|さんすう|すうがく/.test(s)) return "sugaku";
    if (/理科|りか/.test(s)) return "rika";
    if (/英語|外国語|えいご/.test(s)) return "eigo";
    if (/音楽|おんがく/.test(s)) return "ongaku";
    if (/美術|図工|図画工作|びじゅつ/.test(s)) return "bijutsu";
    if (/保健|体育|ほけん|たいいく/.test(s)) return "hotai";
    if (/技術|ぎじゅつ/.test(s)) return "gijutsu";
    if (/家庭|かてい/.test(s)) return "katei";
    return "general";
  }

  var P203_SUBJ_BANK = {
    kokugo: {
      name: "国語",
      lenses: [
        "言葉のつながりや筆者の言い換えに目を向ける読み方",
        "登場人物の行動と気持ちのズレを本文の言葉からたどる視点",
        "主張と具体例・理由の関係を線で結んで確かめる見方",
        "漢字の部首や成り立ちを仲間分けして意味をつかむ学び方",
        "読み手に伝わる語順や接続語を選び直す表現の工夫",
        "同じテーマでも別の言い回しで要約して核をつかむ見方"
      ],
      actions: [
        "気になった一文に波線を引き、なぜそう思ったかを余白にひとこと添えてみよう",
        "新出漢字は書く回数だけでなく、短い例文を1つ自作して使い方まで押さえよう",
        "段落ごとの中心文を15字以内で見出しにすると、文章全体の骨組みが一気に見えてくるよ",
        "接続語（しかし・つまり等）を丸で囲むと、筆者が一番言いたい場所を迷わず見つけられるよ",
        "音読して引っかかった言葉に印をつけ、前後の文から意味を予想してから辞書を引いてみよう",
        "問いの答えを書いたあと、根拠にした本文の行に矢印を引く癖をつけると記述がぶれなくなるよ"
      ],
      bridges: [
        "明日の授業で友達の意見と比べる場面が楽しみになるね",
        "この言葉への敏感さは、他の教科の問題文を正確に読む力にも直結するよ",
        "自分の言葉で言い換える経験が、そのまま思考を深める土台になっていくよ",
        "文章の根拠をつかむ力は、テストの記述でも話し合いでも大きな武器になるね",
        "読み取ったことを普段の会話や読書にもつなげられると、言葉の世界がもっと広がるよ",
        "授業のまとめと今日のノートを並べて見返すと、自分の読みの成長がはっきり分かるよ"
      ]
    },
    shakai: {
      name: "社会",
      lenses: [
        "場所・地形・気候などの空間的なつながりから背景を読む見方",
        "出来事の前後関係や原因・結果を時間軸でたどる考え方",
        "当時の人々の立場や暮らしの変化に寄り添って考える視点",
        "資料・グラフ・地図の数値から特徴や偏りを読み解く見方",
        "地域の課題と自分たちの生活の接点を探す公民的な視点",
        "複数の時代や地域を比べて共通点と違いを浮かび上がらせる考え方"
      ],
      actions: [
        "用語を覚える横に「なぜ起きたか」「その後どう変わったか」を矢印1本でつないでおこう",
        "地図や年表のキーワードを3つだけ選び、1本のストーリーとして声に出して説明してみよう",
        "グラフや表を見たら、一番大きい所・急に変わった所を丸で囲んで理由を一言メモしよう",
        "歴史の出来事は「誰が得をして誰が困ったか」の2方向から書くと記憶に深く残るよ",
        "地理の特色は気候・地形・産業を三角形の矢印で結ぶと、丸暗記しなくても答えが導けるよ",
        "今日の単元に関係するニュースや身近な施設を1つだけ余白にメモしておこう"
      ],
      bridges: [
        "用語の暗記から一歩抜けて、社会の仕組みを自分の頭で読み解く力へ育っているね",
        "因果関係をつなぐ練習は、資料読み取り問題や論述問題でそのまま活きてくるよ",
        "今の暮らしと昔や世界の出来事を結べるようになると、社会の学びがぐっと面白くなるよ",
        "次の授業で地図帳や資料集を開くとき、今日立てた見方がきっと助けになるよ",
        "自分なりの疑問を1つ持って授業に臨むと、先生の解説や資料の聞こえ方が変わるよ",
        "複数の視点から物事を見る姿勢は、将来社会で判断する力そのものにつながっているね"
      ]
    },
    sugaku: {
      name: "数学・算数",
      lenses: [
        "数量や図形に潜むきまり・変化のパターンを見つけ出す見方",
        "式・表・グラフ・図を行き来して同じ関係を別の姿で捉える考え方",
        "条件が変わったとき何が変わり何が変わらないかを確かめる視点",
        "既習の計算や図形の性質に帰着させて見通しを立てる考え方",
        "答えの妥当性をおよその見積もりや逆算で検算する視点",
        "特別な場合から一般のルールへ広げて説明する数学的な考え方"
      ],
      actions: [
        "計算ミスが出た行は消しゴムで消さず、つまずいた1行に赤枠をつけて原因を3語で書こう",
        "文章題は立式の前に、分かっている数と求めるものを線分図や簡単な絵にしてみよう",
        "1問解けたら「別のやり方でも同じ答えになるか」を1行だけ試すと応用力が跳ね上がるよ",
        "公式を使う問題では、なぜその式になるのかを友達に教えるつもりで余白に1文書いてみよう",
        "似た問題が続くときは、最初の1問で「この単元の合言葉」を上段にメモしてから解こう",
        "答えが出たら単位や符号、大きさが現実と合うかを最後に3秒だけ見直す習慣をつけよう"
      ],
      bridges: [
        "途中の考えを紙に残す癖がつくと、学年が上がって式が複雑になっても崩れにくくなるよ",
        "「なぜそうなるか」を言葉にできた問題は、数週間後のテストでも自力で再現できるよ",
        "ミスした箇所を宝物として残せているのは、自分で学びを調整できる人の証拠だね",
        "次の授業で似た単元が出てきたとき、今日のノートが心強い味方になってくれるよ",
        "速く解くだけでなく筋道を確かめる姿勢が、確かな思考力の土台をつくっているよ",
        "グラフや図と言葉を往復する力は、理科やデータ活用の学びにもそのまま広がるね"
      ]
    },
    rika: {
      name: "理科",
      lenses: [
        "条件を1つだけ変えて他をそろえる対照実験の考え方",
        "目に見えない粒子・エネルギー・力の働きをモデルで描く見方",
        "観察した事実とそこから考えた考察をはっきり分けて書く視点",
        "規則性や関係性を表・グラフの傾きや増減から見抜く見方",
        "生物や自然のつくりと働きを環境との関わりで捉える視点",
        "予想と結果のズレから新しい疑問を生み出す探究的な考え方"
      ],
      actions: [
        "実験や観察のまとめでは「見えた事実」と「分かった考察」を上下や線でくっきり分けてみよう",
        "図やイラストを描くときは、力の向きや変化の前後を矢印と短いラベルで書き込もう",
        "条件制御の問題は「変えた条件・そろえた条件・調べる結果」の3点セットで整理すると迷わないよ",
        "用語の横に「身近な例（台所・天気・体など）」を1つ添えると意味が立体的に頭に入るよ",
        "予想と違う結果になった箇所ほど印をつけて、「なぜだろう？」と1行だけ問いを残しておこう",
        "グラフや数値を扱ったら、横軸が増えると縦軸がどう変わるかを自分の1文に言い換えてみよう"
      ],
      bridges: [
        "事実と考察を切り分ける力は、科学的根拠をもとに判断する一生ものの力になるよ",
        "次の実験や観察の授業で、今日の予想や整理の視点がそのまま活きてくるね",
        "身の回りの現象に「なぜ？」と目を向ける姿勢が、理科の楽しさを何倍にも広げてくれるよ",
        "自分の図解で仕組みを説明できるようになると、初見の資料問題にも落ち着いて向き合えるよ",
        "データから規則性を読み取る練習は、探究活動やグラフ解釈の確かな土台になるね",
        "疑問を放置せず言葉にして残せる人は、授業での気づきもどんどん深まっていくよ"
      ]
    },
    eigo: {
      name: "英語",
      lenses: [
        "誰が・どうする・何をの語順の型で意味のかたまりをつかむ見方",
        "場面や相手に合わせて伝わる表現を選び直すコミュニケーションの視点",
        "音とつづりのつながりを声に出しながら結びつける学び方",
        "時制や人称など文のサインを見逃さず意味の違いを聞き分ける視点",
        "知っている単語や表現を組み替えて自分の思いを伝える工夫",
        "日本語の直訳に頼らず英語の語順のまま前から理解する読み方"
      ],
      actions: [
        "単語を並べ書きするだけでなく、主語や場面を変えた自分のオリジナル例文を1文つくってみよう",
        "英文を書いたら声に出して2回読み、つっかえた箇所に下線を引いておくと定着がぐっと速くなるよ",
        "文の骨格（だれが／どうする）にスラッシュや丸を入れると、長い文もすっきり見えてくるよ",
        "間違えたつづりは単語全体ではなく、抜けた1文字や順番が逆になった箇所だけを赤で囲もう",
        "会話表現は「いつ・誰に使う言葉か」のシチュエーションを横に一言添えておくと実践で使えるよ",
        "新出文法は肯定・否定・疑問の3文セットを1回だけ並べて書くと、ルールの違いが一目で分かるよ"
      ],
      bridges: [
        "書く作業に声と場面のイメージが加わると、英語がテスト記号から生きた言葉へ変わっていくよ",
        "自分のことを英語1文で表現する積み重ねが、スピーキングや英作文の自信につながるね",
        "語順の感覚が身についてくると、長文読解やリスニングも驚くほど楽に聞こえてくるよ",
        "次の授業のペアワークや音読で、今日練習した表現をぜひ1回使ってみよう",
        "小さなつづりや語順のクセに自分で気づけたのは、大きな前進だよ",
        "毎日少しずつ英語に触れるリズム自体が、確かなコミュニケーション力の土台になっているね"
      ]
    },
    ongaku: {
      name: "音楽",
      lenses: [
        "リズム・旋律・強弱・速度など音楽を形づくる要素から聴き取る見方",
        "歌詞の意味や曲の背景と音の表現を結びつけて味わう視点",
        "曲の構成や反復・変化に気づいて表現の工夫を考える見方",
        "響きや重なりを意識して自分の声や演奏を調整する感性",
        "記号や用語を単なる暗記でなく実際の音のイメージと結ぶ学び方",
        "聴き手に届けたい情景を思い浮かべて表現意図を言葉にする視点"
      ],
      actions: [
        "音楽記号や用語の横に「どんな気持ち・どんな音色か」を自分なりの擬音や一言で書き添えよう",
        "曲の鑑賞や練習では、一番心が動いた小節やフレーズの理由を要素（強弱・速度など）で1文書いてみよう",
        "リズムや音階は手拍子やハミングで確かめてからノートに図示すると感覚と知識がつながるよ",
        "歌詞の大切な言葉に印をつけ、どう歌うと伝わるかを余白にメモしておこう",
        "作曲家や時代背景は、曲の雰囲気と結びつけて1フレーズでまとめると忘れにくくなるよ",
        "次に歌う・演奏するときに試したい小さな工夫を1つだけ決めておこう"
      ],
      bridges: [
        "感じたことを音楽の要素の言葉で表せるようになると、表現の引き出しがぐっと増えるよ",
        "次の音楽の授業で音を聴くとき、今日の気づきが耳の解像度を上げてくれるね",
        "音のイメージを言葉や図に外化する工夫は、鑑賞にも実技にもそのまま活きてくるよ",
        "自分の感性を大切にしながら根拠を持って語れるのは、豊かな学びの証だね",
        "日常で耳にする音楽にも同じ見方を向けてみると、さらに面白い発見があるよ",
        "知識と感覚を行き来する学び方が、音楽を一生楽しむ力につながっていくね"
      ]
    },
    bijutsu: {
      name: "美術・図工",
      lenses: [
        "形・色・光・空間・質感などの造形要素から印象を読み解く見方",
        "作者の意図や工夫を構図・視線誘導・配色のバランスから探る視点",
        "自分が表したいテーマに合う材料や技法を選び直す創造的な考え方",
        "対象をよく観察し、思い込みを外してありのままの形や陰影を捉える目",
        "生活や社会の中のデザインに込められた機能と美しさを結ぶ視点",
        "試行錯誤のスケッチを比べてより伝わる表現へ練り上げる工夫"
      ],
      actions: [
        "スケッチやアイデアの横に「どんな印象にしたいか」「工夫した色や形」を2行ほど添えてみよう",
        "鑑賞ノートでは「好き・すごい」の一歩先へ進み、どの色や構図がそう感じさせたかを書き出そう",
        "陰影や遠近法は小さなサムネイル案を2つ描いて見比べると、一番映える構図が見つかりやすいよ",
        "配色を考えるときはメインの色・引き立て役・アクセントの3色メモを残すとまとまりが出るよ",
        "身の回りのポスターや日用品から「いいな」と思った工夫を1つ切り取って記録してみよう",
        "制作で迷った箇所こそ余白にメモしておくと、次の授業で先生や仲間と相談しやすくなるよ"
      ],
      bridges: [
        "見えたままを観察し言葉と絵の両方で確かめる力が、表現の説得力を高めてくれるよ",
        "アイデアを紙に出して比べるプロセスそのものが、創造力を磨く大切な時間だね",
        "形や色の意味に気づける目は、プレゼン資料やノートづくりなど日常のあらゆる場面で活きるよ",
        "次の制作の時間に、今日のメモやラフスケッチがきっと強い手がかりになるね",
        "自分の感性を客観的に見つめ直せるのは、表現者としてとても頼もしい姿勢だよ",
        "試行錯誤の跡を残せるノートは、作品と同じくらい価値のある学びの記録だね"
      ]
    },
    hotai: {
      name: "保健体育",
      lenses: [
        "体の動きのコツ・タイミング・力加減を言語化して捉える見方",
        "ルールや作戦を仲間との連携・空間の使い方から考える視点",
        "健康・安全・生活習慣を科学的な根拠と自分の暮らしに結ぶ見方",
        "昨日の自分と今日の自分の動きや記録の変化を比べる自己調整の視点",
        "けがの予防やコンディショニングを体全体の仕組みから理解する考え方",
        "誰もが楽しく安全に参加できる工夫を多面的に考える視点"
      ],
      actions: [
        "種目のコツは「準備・動く瞬間・終わった姿勢」の3コマに分解して一言ずつメモしてみよう",
        "保健の内容は教科書用語の横に「自分の毎日の生活でできる1アクション」を書き添えよう",
        "作戦図やフォーメーションは矢印で人の動きを描くと、頭の中のイメージがはっきり整理されるよ",
        "うまくいった動き・いかなかった動きの差を「視線・足の位置・タイミング」のどれかで振り返ろう",
        "ストレッチや体づくりは回数だけでなく、どの部位に効いているかを意識して記録すると効果的だよ",
        "次の実技の授業で最初に意識する合言葉を1つだけ太字で決めておこう"
      ],
      bridges: [
        "動きの感覚を言葉や図にできると、頭と体がつながって上達スピードがぐっと上がるよ",
        "自分の健康や生活習慣を客観的に見つめる力は、一生元気に生きる土台になるね",
        "次の体育の授業で今日のポイントを1つ試してみると、手応えの違いがすぐ分かるよ",
        "データや記録をもとに作戦を立て直す姿勢は、スポーツでも日常の課題解決でも活きてくるね",
        "安全と挑戦のバランスを考えられるのは、自立した学習者としての素晴らしい感覚だよ",
        "毎日の小さな体の変化に気づける記録は、最高のコンディションノートになるね"
      ]
    },
    gijutsu: {
      name: "技術",
      lenses: [
        "材料の性質・構造の強さ・安全性を科学的な根拠から選ぶ見方",
        "手順を分解し、無駄やミスが起きない工程へ最適化する考え方",
        "目的に対してコスト・使いやすさ・環境負荷のバランスを測る視点",
        "入力・処理・出力の流れで仕組みやプログラムを捉える論理的な見方",
        "うまく動かない原因を1箇所ずつ切り分けて検証するトラブルシュートの視点",
        "生活の困りごとをものづくりや情報技術の工夫で解決する探究心"
      ],
      actions: [
        "設計や手順のメモには「なぜこの材料・構造にしたか」の理由を1行だけ添えてみよう",
        "作業やプログラムでつまずいたら、原因の仮説と試した結果を箇条書きで残すと解決が速くなるよ",
        "道具の使い方や安全上の注意は、危ない場面を想像して赤ペンでワンポイント警告を入れよう",
        "仕組みの理解は「入力→処理→出力」の3つの箱に矢印で整理すると一目で頭に入るよ",
        "試作品やコードは一度で完璧を狙わず、改良前と改良後の違いを並べて記録しておこう",
        "身の回りの便利な製品を見て「どんな技術が使われているか」を1つメモしてみよう"
      ],
      bridges: [
        "条件を整理してよりよい解決策を探る力は、社会に出てもずっと頼りになる力だよ",
        "試行錯誤のログを残せる人は、ものづくりでもプログラミングでも確実に腕が上がっていくね",
        "安全性と使いやすさの両面から考えられる視点がとても頼もしいよ",
        "次の実習や情報活用の授業で、今日の設計メモがそのまま活躍してくれるね",
        "「なぜ動くのか・どうすれば良くなるか」を突き詰める姿勢が本物の技術力につながるよ",
        "日常の小さな不便に気づく目が、これからの新しい工夫を生み出す種になるね"
      ]
    },
    katei: {
      name: "家庭",
      lenses: [
        "栄養バランス・調理手順・衛生を毎日の健康な暮らしに結ぶ見方",
        "家族や地域の人との関わり・役割を思いやりと自立の両面から考える視点",
        "資源・お金・時間を計画的に使い持続可能な生活をつくる考え方",
        "衣食住の工夫を安全性・快適さ・環境への配慮のバランスで捉える見方",
        "学んだ知識をそのまま家の実践に移し、結果から見直す生活実践の視点",
        "自分の今の暮らしを客観的に見つめ、よりよく整える自立的な考え方"
      ],
      actions: [
        "学んだ知識の横に「今日の家で1つ試せること」を書いて実践マークをつけてみよう",
        "調理や製作の手順は、同時進行できる段取りや安全ポイントを色分けしておくと本番で迷わないよ",
        "栄養や家計の学習は、自分の1日の食事や持ち物と照らし合わせて気づきを1文メモしよう",
        "ラベルや表示（食品・洗濯など）を実際に家で1つ見てノートに写すと生きた知識になるよ",
        "うまくいった工夫だけでなく「次はこう変えたい」を1行残すと生活力がぐっと伸びるよ",
        "家族に喜ばれたことや役立った発見もひとこと記録しておこう"
      ],
      bridges: [
        "教科書の学びを自分の暮らしへつなげられるのが、家庭科の一番の魅力だね",
        "生活を整える力は、勉強に集中する土台づくりや将来の自立にも直結しているよ",
        "次の実習や家庭での実践で、今日のメモがきっと役に立つね",
        "環境や家族への目配りを持ちながら考えられる視点がとても温かくて頼もしいよ",
        "小さな段取りの工夫を重ねるほど、毎日の暮らしがぐっと快適になっていくよ",
        "「知っている」を「できる」に変える行動力が、確かな生活力へ育っているね"
      ]
    },
    general: {
      name: "自主学習",
      lenses: [
        "今の自分に一番必要な課題を選び取って取り組む自己調整の見方",
        "調べたことや解いたことを自分の言葉や図で再構成する考え方",
        "やりっ放しにせず確かめ・直しまでを一つの流れにする学び方",
        "授業で学んだ内容と自分の疑問や日常をつなげて広げる視点",
        "時間の使い方や紙面のレイアウトを工夫して見返しやすく整える力",
        "うまくいった手順とつまずいた理由を次回の作戦へ活かすメタ認知の視点"
      ],
      actions: [
        "ノートを閉じる前に「今日いちばん分かったこと」を1文だけ一番下に残してみよう",
        "教科を選択しておくと、その教科ならではの考え方や次の一手までぐっと具体的に返せるよ",
        "取り組み始める前に「今日はこれができるようになる」と小さなゴールを1行書いてみよう",
        "赤ペンや色ペンは「自分が間違えやすいサイン」を目立たせる目的で使うと見直しが楽になるよ",
        "1ページ終えたら「明日の授業で確認したいこと」を1つだけ星印でメモしておこう",
        "時間と分量がちょうどよかったかを○△で記録しておくと、次回の計画が立てやすくなるよ"
      ],
      bridges: [
        "自分でテーマを決めて机に向かう習慣そのものが、自立した学習者の大きな土台になっているよ",
        "小さな工夫を毎日積み重ねる力は、どの教科にも共通する最強の学び方だね",
        "授業と家庭学習を行き来するリズムができてくると、分かる楽しさがどんどん増えていくよ",
        "自分の学びを自分で振り返る姿勢が、これから先の大きな伸びを支えてくれるよ",
        "今日の1ページの積み上げが、確実に次の自分への自信になっていくね",
        "やり方を少しずつアップデートしていける柔軟さが、これからの学びをぐっと強くしてくれるよ"
      ]
    }
  };

  // 自然な先生の語り口プール（AI定型語尾を排除した独立文構成）
  var P203_POOLS = {
    cheerLeadHigh: [
      "ノートの端から端まで、自分の手を止めずにじっくり向き合った跡がしっかり伝わってきます。",
      "紙面を開いた瞬間に、集中して机に向かっていた時間が目の前に浮かぶような充実ぶりですね。",
      "1ページの中にたくさんの思考と試行錯誤が詰まっていて、見ごたえのあるノートに仕上がっています。",
      "最後まで投げ出さずに書き切った粘り強さが、紙面のすみずみから自然とにじみ出ていますよ。",
      "ただ埋めるだけでなく、自分の頭を動かしながら書き進めた手応えがはっきり残っていますね。",
      "今日の1ページには、自分で学びを前に進めようとする前向きなエネルギーがしっかり宿っています。",
      "丁寧に手を動かし続けた時間がそのまま紙面に表れていて、頼もしい取り組みぶりです。",
      "自分のペースを保ちながら、ぎゅっと密度の濃い家庭学習をやり遂げましたね。",
      "見た目の量以上に、一つひとつを確かめながら進めた丁寧さが伝わってくるノートです。",
      "机に向かって集中スイッチを入れ、最後まで走り抜けた姿勢に思わず拍手を送りたくなります。"
    ],
    cheerLeadMid: [
      "無理のない分量の中で、自分のペースを大切にしながら落ち着いて取り組めましたね。",
      "今日やるべきことを見極めて、すっきり整理しながら書き進められたのが好印象です。",
      "ノートを開いて自分から学びに向かったその一歩に、確かな継続の力を感じますよ。",
      "ぎゅうぎゅうに詰め込みすぎず、見返しやすさも意識しながら進められたバランスがいいですね。",
      "一つひとつの記述に丁寧さがあり、落ち着いて内容と向き合った様子が伝わってきます。",
      "日々の積み上げとしてちょうどいいリズムで、自分の課題にしっかり手を伸ばせていますね。",
      "派手さはなくても、着実に力になる地道な取り組みを自分で選べているのが頼もしいです。",
      "今日の自分のコンディションに合わせて、無理なくやり切れる形を作れていますね。",
      "要点に絞って手を動かせており、あとから見直したときに頭に入りやすいノートになっています。",
      "自分のタイミングで学習をスタートさせ、きちんと1ページに形を残せたのが大きな前進です。"
    ],
    cheerLeadLow: [
      "まずはノートを開き、自分の手で最初の一歩を書き出せたことが何よりのスタートです。",
      "忙しい日や気が乗らない日でも、ゼロにせず机に向かえた行動力をまず大切にしたいですね。",
      "短い時間や少ない量からでも、自分で学びのスイッチを入れられたことに大きな価値があります。",
      "いきなり完璧を目指さず、今の自分が踏み出せる範囲から着手できたのがいい判断ですよ。",
      "ノートに向き合った小さな一歩は、次にもっと大きく進むための大事な助走になりますね。",
      "まずは書き始めてみる——その一番エネルギーがいる関門を、自分の力でしっかり越えましたね。",
      "今日の取り組みがきっかけになって、次はもう少し踏み込んでみようと思える土台ができました。",
      "少しでも手を動かして紙面に残したことで、自分の現在地が見えるようになったのが収穫です。",
      "毎日100点満点でなくても、学びの糸を切らさずにつなげた姿勢がとても大切ですよ。",
      "ここをスタートラインにして、次の1ページでどんな工夫を足せるかが楽しみになってきました。"
    ],
    cheerLeadLowGrade: [
      "じぶんで ノートを ひらいて、さいごまで てを うごかせたね！とても りっぱだよ。",
      "きょうも じぶんで べんきょうの スイッチを いれられたね。その チャレンジが すてきだよ。",
      "ていねいに ノートへ むきあった ようすが、しっかり つたわってくるよ。",
      "コツコツ つみあげる ちからが、きょうの 1ページで また ぐんと そだったね。",
      "だれかに いわれる まえに じぶんで かきすすめられた ところが、すごく たのもしいよ。",
      "きょうの ノートには、じぶんで かんがえながら がんばった あしあとが のこっているね。",
      "あきらめずに さいごまで とりくめた じぶんに、おおきな はなまるを あげよう。",
      "まいにちの ちいさな がんばりが、あとで おおきな じしんに かわっていくよ。"
    ],
    cheerFeatureRed: [
      "赤ペンで丸付けや確かめを入れている点に、やりっ放しにしない誠実な姿勢が出ています。",
      "自分で答えを突き合わせて赤を入れた跡を見ると、間違いから学ぼうとする強さを感じますね。",
      "赤ペンでズレを見える化できているので、次に同じ問題へ出会ったときの強さが違ってきます。",
      "解くだけで終わらせず、赤ペンで確かめまでセットにしている習慣が本当に頼もしいですよ。",
      "赤の印が残っている場所こそ、今日の勉強で一番伸びたポイントだと胸を張っていいところです。",
      "自分の答えを客観的にチェックする目線が育っていて、学習の質が一段上がっていますね。"
    ],
    cheerFeatureColor: [
      "複数の色を使い分けて整理してあるため、パッと見返したときに要点が目に飛び込んできますね。",
      "色分けの工夫から、あとで自分が復習するときのことまで考えている丁寧さが伝わります。",
      "色の使い方にメリハリがあり、大事なポイントと普段の記述がすっきり区別できていますよ。",
      "色を味方につけて紙面を組み立てる工夫は、自分の頭の中を整理するうえでも効果抜群です。",
      "ただ書くだけでなく、見やすく伝わりやすく整えようとする美意識と工夫が感じられますね。",
      "色分けによって情報の優先順位が浮かび上がっており、自分専用の参考書のような仕上がりです。"
    ],
    cheerFeatureDiag: [
      "文字だけでなく図や式・表を交えて整理しているので、考えの筋道が立体的に見えてきますね。",
      "頭の中のイメージを紙の上に図や構造として取り出せている点が、理解を深める強い武器です。",
      "図やレイアウトの工夫のおかげで、複雑な内容も自分の手で噛み砕こうとしている様子が分かります。",
      "式や図解を使って「見える形」にできているのは、応用力につながるとてもよい学び方ですね。",
      "言葉と図を行き来しながらまとめようとする工夫に、思考を深めようとする意欲を感じますよ。",
      "紙面の空間を活かして図や囲みを入れているため、情報のつながりがすっきり整理されています。"
    ],
    cheerFeatureRefl: [
      "ページの下段までしっかり振り返りやまとめを書き切っており、学びを自分の言葉で締めくくれていますね。",
      "最後に立ち止まって振り返るひと手間を入れていることで、今日の学びが記憶にぐっと定着しますよ。",
      "やり終えたあとに自分の学びを見つめ直す姿勢こそ、自立した学習者へ近づく確かな一歩です。",
      "下段のまとめまで丁寧に整えてあるため、1ページ全体がひとつのストーリーとして完結していますね。",
      "「やって終わり」にせず振り返りで締めくくる流れが、次の家庭学習の質を自然と引き上げてくれます。",
      "自分の言葉で最後をまとめる習慣は、分かったこととまだ曖昧なことを切り分ける最良のトレーニングです。"
    ],
    cheerFeatureTop: [
      "ページの上段から順序立てて書き始めており、迷わずに学習へ入るリズムができていますね。",
      "冒頭の見出しや導入が整っているので、何を目指して取り組んだページなのかがスッと伝わってきます。",
      "最初の一行から整えてスタートできている点は、見通しを持って学ぶための大切な土台ですよ。",
      "上の段からリズムよく書き出せているため、紙面全体に落ち着いたまとまりが生まれていますね。",
      "始め方を整えることで集中に入りやすくなり、結果としてページ全体の質も高まっています。",
      "最初の入り口を丁寧に作れているので、あとからノートを見返すときも探しやすいですね。"
    ],
    cheerFeatureBase: [
      "今日の1ページに残った手の動き一つひとつが、明日の授業での「あ、これ知ってる！」につながっていきます。",
      "自分なりに試しながら書き進めた痕跡があり、ここから工夫を重ねるほど伸びしろが広がっていきますよ。",
      "派手に飾らなくても、自分のペースで書き進めた実直な姿勢に確かな成長の種を感じます。",
      "まずは形にしてみせたことで、次にどこをどう工夫するとさらに良くなるかが見えてきましたね。",
      "今日のノートを土台にして、次回はもう1つだけ自分なりのアレンジを加えてみるのも楽しそうです。",
      "自分で机に向かい続けるそのリズムこそが、どんな参考書よりも確かな力になっていきますよ。"
    ],

    // ① 予見・めあて
    s1FactTop: [
      "ページ上段から見出しや課題を据えて書き始めており、何に取り組むかを見通して着手できています。",
      "最初の導入部分が整っているため、勢い任せではなく目的を持ってスタートできたことが読み取れます。",
      "上段から順を追って紙面を使えており、学習の入り口を自分でデザインできているのが強みですね。",
      "書き出しの位置とまとまりがすっきりしていて、迷わず本題に入れた集中力の高さがうかがえます。",
      "冒頭でテーマを据えてから進められているため、ページ全体の軸がぶれずにまとまっていますね。",
      "上段の書き出しに落ち着きがあり、自分で今日のメニューを決めて動けた主体性が表れています。"
    ],
    s1FactMid: [
      "自分から課題を選んでノートに向かい、取り組む内容を紙面上にしっかり形にできていますね。",
      "誰かに細かく指示されなくても、今日のやるべきことを自分で決めて始められた行動力が頼もしいです。",
      "ノート全体から取り組んだテーマのまとまりが見えており、自分なりの狙いを持って進めていますね。",
      "学習のスタートを自分で切れている点は、家庭学習を長く続けていくうえで一番大きな武器になります。",
      "やることを絞って着手できており、限られた時間の中で手際よく取り組み始められた様子が分かります。",
      "自分で課題を引き寄せて書き進めた跡がはっきりあり、受け身ではない学び方が育ってきていますね。"
    ],
    s1FactStart: [
      "まずは机に向かって自分からスタートを切れた行動力を、最初の大きな強みとして押さえたいですね。",
      "書き出しのハードルを自分で越えられたことで、ここから見通しを整える土台がしっかりできました。",
      "まだ冒頭のめあて欄はこれから磨ける余地がありますが、自力で着手できた一歩はとても大切です。",
      "取り組みの入り口を自分の手で作れた段階なので、次は始め方の型を1つ足すだけで一気に安定します。",
      "まずは手を動かして紙面に残せたことが収穫です。ここから「何のためにやるか」を上に添えていけます。",
      "スタートラインに自分で立てた今だからこそ、最初の1行の書き方を整えるだけで学びの密度が変わりますよ。"
    ],
    s1CheckHigh: [
      "紙面の書き込みが充実している分、最初に「一番大事な問題から先に片づける」順番決めをすると時間切れを防げます。",
      "しっかり量をこなせているので、予定時間どおりに終われたかを振り返っておくと負荷調整の感覚が磨かれます。",
      "集中してたくさん書けている今こそ、難度が高い箇所に時間を厚く配分できているか見直してみましょう。",
      "これだけの分量をこなす力があるなら、開始前に「目安○分」と時計を見てから入るとペース配分がプロ級になります。",
      "書き応えのある量なので、終わったあとに「ちょうどいい／少し多い」を自分で判定しておくと次回に活きますよ。",
      "十分な演習量を確保できているからこそ、量だけでなく「この単元の核心に届いているか」を点検するとさらに伸びます。"
    ],
    s1CheckMid: [
      "学年の学習内容に対してちょうどよい分量で進められています。開始時の目安時間を添えると予見の精度が上がります。",
      "無理なくやり切れるボリューム感をつかめていますね。「なぜ今日この範囲を選んだか」を1語添えると狙いが澄んできます。",
      "集中が途切れにくいちょうどいい分量です。易しすぎる問題ばかりになっていないかも時々点検してみましょう。",
      "バランスのよいペース配分ができています。スタート前に「ここだけは絶対わかるようにする」と1点絞ると効き目が倍増します。",
      "継続しやすい心地よい分量ですね。次は「予定時間 vs 実際にかかった時間」を比べてみると時間感覚がぐっと育ちます。",
      "ほどよい余白と書き込みのバランスです。授業で少し引っかかった箇所を1問だけ混ぜると、成長角度がさらに上がりますよ。"
    ],
    s1CheckLow: [
      "まずは軽めの分量からリズムを作れている段階です。「15分で5問」のように時間と量をセットにすると動きやすくなります。",
      "負担を抑えて着手できたのはよい工夫です。次回は「ここだけは自力で解く」という小さな目標を1つ決めてみましょう。",
      "短時間でも集中できる設計にするのがコツです。タイマーを10〜15分にセットすると、ゲーム感覚で密度が上がりますよ。",
      "今は習慣づくりの大事な時期です。簡単すぎる問題と少し背伸びする問題を半々にすると、手応えが一気に変わります。",
      "量に圧倒されず始められたのが正解です。次は「今日のゴールはこれ」と1行だけ書いてから鉛筆を動かしてみましょう。",
      "小さな一歩を確実に積み上げるためにも、始める前に「終わりどき（ここまでやったら終了）」を決めておくと達成感が増します。"
    ],
    s1Next: [
      "次回はページ最上段に「今日のゴール（○分）」を1行だけ書いてから始めてみましょう。それだけで集中スピードが変わります。",
      "スタート前の30秒で「なぜこの範囲を選んだか」をひとこと書き添えると、授業と家庭学習が一本の線でつながりますよ。",
      "見出しの横に予定時間と実際にかかった時間を並べてメモしておくと、テスト前の計画づくりにもそのまま役立ちます。",
      "「全部やる」ではなく「今日はこの1パターンの攻略」とテーマを絞って書き出すと、終わったあとの手応えが段違いです。",
      "最初にチェックボックスを3つ書いて、終わった順に塗りつぶしていく小さな計画術もモチベーションが続いておすすめですよ。",
      "前回の授業ノートを30秒だけ見返してから「今日の1行めあて」を決めると、復習の狙い撃ちができるようになります。"
    ],

    // ② 基礎の定着と解き直し
    s2Fact: [
      "基礎を固めるために地道に手を動かし抜いた跡が、紙面の密度と筆跡からしっかり確認できます。",
      "頭の中だけで済ませず、紙に書いて確かめながら基礎を積み上げている堅実な取り組みぶりです。",
      "基本事項を疎かにせず丁寧に書き込めている点は、応用問題へ進むための揺るぎない土台になりますね。",
      "一つひとつの問題や語句と誠実に向き合って書き進めた様子が、ノート全体から素直に伝わってきます。",
      "地道な反復や確認を自分の手でやり切った事実こそ、学力を底支えする一番確かな力ですよ。",
      "基礎・基本を自分のものにするための粘り強い作業が、紙面上にきちんと形として残っていますね。"
    ],
    s2CheckRed: [
      "赤ペンが入った箇所を「知識不足」「うっかり読み落とし」「途中手順のミス」のどれかで分類しておくと、同じ失点が激減します。",
      "丸付けができている今こそ、×がついた問題の横に「どこでズレたか」を3〜5文字で残すひと手間が効いてきます。",
      "赤で直した答えを見て納得した直後に、答えを隠してもう1回だけ自力で書き切れるかを試すと本物の定着になりますよ。",
      "間違いを赤で浮かび上がらせたのは大正解です。次は「なぜ自分はそう考えたのか」を1語メモしておくと弱点が宝物に変わります。",
      "赤ペンの跡は伸びしろの地図です。似たミスが2回続いたパターンに星印をつけると、テスト直前の最強チェックリストになります。",
      "答え合わせまで丁寧に終えられていますね。直した問題を翌日にもう1問だけ解き直すと、記憶が長期保存に切り替わります。"
    ],
    s2CheckNoRed: [
      "解いて終わりにせず赤ペンで答え合わせを入れるだけで、自分の「分かったつもり」を一瞬で見抜けるようになります。",
      "今はまず自力で書き進めた段階です。丸付けを加えて「合っていた安心」と「ズレの発見」を紙面に残していきましょう。",
      "答え合わせのとき、間違えた元の答えを消しゴムで消さずに残しておくと、自分のクセが見えて次から防ぎやすくなりますよ。",
      "取り組んだ直後に3分だけ丸付けの時間を確保すると、記憶が新鮮なうちに正しい手順へ上書きできて効率が抜群です。",
      "自信がない問題に「？」マークをつけてから答え合わせをすると、勘で当たった問題も見逃さずに定着させられますね。",
      "自力で解いた努力を100%力に変える最後のカギが「丸付け＋1問解き直し」です。次回はぜひ赤ペンを隣に置いて始めよう。"
    ],
    s2Keep: [
      "誤答を消さずに残し、解答を閉じて自力で○に変える流れまで仕上げると、次の小テストでも迷わず再現できます。",
      "「写して直した」と「何も見ずに解き直して○にした」は別物です。自力再現の○を1個増やすごとに確かな自信になりますよ。",
      "基礎の定着はスピードよりも「理由つきで再現できるか」が勝負です。合っていた問題も自信度をつけておくと磐石ですね。",
      "間違えた問題だけを翌日にもう一度トライする「1日おきの解き直し」を回すと、驚くほど頭に残り続けます。",
      "岡山県の家庭学習スタンダードでも重視される「やり直しの跡」を誇らしく残せるノートへ、着実に育っていますね。",
      "一度つまずいて自力で乗り越えた1問は、最初から簡単に解けた10問よりもずっと大きな力になってくれますよ。"
    ],
    s2Next: [
      "次は赤が入った問題の横に「ミスの正体（計算・語句・読み落とし等）」を1語書き、答えを隠して自力で○に変えてみよう。",
      "解き終えたら最後に1問だけ「今日の要注意問題」を選び、何も見ずに再現できるか30秒チェックを入れてみてね。",
      "赤ペンで直した箇所にチェックボックスを1つ置き、次の日に自力で解けたらチェックを入れる仕組みを作ると忘れませんよ。",
      "丸付けをしたら「なぜ正解がこれになるのか」を心の中で3秒つぶやくだけで、ただの赤写しから深い定着へ変わります。",
      "間違いを恥ずかしがらず大きく印をつけて残すほど、数週間後のテスト勉強が楽になる「自分専用の問題集」に化けますよ。",
      "次回のスタート最初の2分を使って、前回赤がついた問題だけ1問リベンジしてから新しい単元に入ってみよう。"
    ],

    // ③ 学び方の工夫・調整
    s3Fact: [
      "色や余白、見出しの配置など、自分にとって分かりやすい形を探りながら紙面を組み立てている工夫が見えます。",
      "言われた型をそのままなぞるだけでなく、自分が理解しやすいやり方へ寄せようとする試行錯誤が伝わってきますね。",
      "紙面の使い方に自分なりのリズムがあり、見返したときに頭が整理されやすいレイアウトへ育っています。",
      "書き方やツールの選び方に意識が向いており、「どう学べば自分に合うか」を探る自己調整の芽がしっかり見えますよ。",
      "内容に応じてスペースの取り方や強調の仕方を変えようとする工夫が、ノートの読みやすさを支えていますね。",
      "自分専用の学びのスタイルを少しずつ形にしていこうとする前向きな工夫が、紙面のあちこちに表れています。"
    ],
    s3Check: [
      "色分けや囲みを使うときは「大事な用語＝青」「間違い・注意＝赤」のようにルールを2〜3色に絞ると、判断が一瞬になります。",
      "今のやり方で「以前より覚えやすくなったか・理解が深まったか」を時々点検すると、自分に合う最強の学び方が見つかりますよ。",
      "見た目をきれいに整えること自体が目的にならず、「あとで5秒で見返せるか」を基準にすると時間効率もぐっと上がります。",
      "暗記したい日は隠せる配置に、考えたい日は余白を広めにと、内容に合わせてノートの型を2種類使い分けるとさらに洗練されます。",
      "詰まって手が止まったとき「教科書を見る／例題に戻る／図を描く」など、自分なりの脱出ルートを1つ決めておくと安心です。",
      "今の工夫がうまく機能しているか、次の授業や小テストでの思い出しやすさと照らし合わせてチューニングしてみましょう。"
    ],
    s3Next: [
      "次回はページ右端に3cmほどのメモ帯をつくり、「気づき・疑問・ポイント」を書き込む二段構成を一度試してみませんか。",
      "使う色の役割を2色だけ自分ルールで固定してみると、書くスピードも復習のスピードも両方上がって一石二鳥ですよ。",
      "「書く」だけでなく、最後に大事な3行だけ声に出して読む・手で隠して言ってみるなど別の感覚を1つ混ぜてみよう。",
      "次回は「時間を半分で同じ効果を出すならどこを工夫する？」という視点で、自分の学び方を1ミリだけアップデートしてみてね。",
      "うまくいったノートのページに付箋を1枚貼っておくと、自分だけの「勝ちパターン見本帳」になって迷ったとき助かります。",
      "内容が難しい単元ほど、文字を小さく詰めずに1行あけて書くと、あとから授業の補足や気づきを書き足せて便利ですよ。"
    ],

    // ④ 自分の言葉・図で整理・表現
    s4Fact: [
      "教科書やワークの丸写しに留まらず、自分の頭を通して紙面へ整理し出そうとする働きかけが見て取れます。",
      "思考の途中や要点のつながりを紙の上に外化できているため、どこまで分かってどこが曖昧かが自分でつかみやすいですね。",
      "情報を並べるだけでなく、まとまりや関係性を意識して表現しようとする丁寧な姿勢が紙面から伝わります。",
      "自分の手で図・式・言葉に落とし込むプロセスを踏んでいることで、記憶が単なる暗記から理解へ変わっていますよ。",
      "考えを頭の中に閉じ込めず紙の上へ取り出せている点は、思考をさらに一歩深めるための大きな強みです。",
      "他人が見ても流れが追えるように整理しようとする意識が、結果として自分の理解を一番確かにしてくれていますね。"
    ],
    s4Next: [
      "まとめた内容の最後に、友達へ30秒で説明するつもりで「つまり一言でいうと〜」と自分の1文を添えてみよう。",
      "似た言葉や対になる概念が出てきたら、簡単な2列の表にして「同じ所・違う所」を並べると理解が一気に深まりますよ。",
      "図や式を書いたら、その横になぜそうなるかの矢印と5〜10文字の短い理由を添えるだけで思考の解像度が跳ね上がります。",
      "教科書を閉じた状態で、今日学んだ大事な流れを白紙にラフスケッチしてみる「思い出し出力」を1分だけ試してみてね。",
      "箇条書きの項目どうしを線で結んだり番号を振ったりして、「どれが原因でどれが結果か」の構造を1つ入れてみよう。",
      "言葉で説明しにくい場所ほど、簡単なイラストや矢印の図に置き換えてみると、自分でも驚くほどスッキリ頭に入りますよ。"
    ],

    // ⑤ 教科の見方・考え方
    s5Intro: [
      "この教科で本当に伸ばしたいのは、単なる答え合わせの先の「見方・考え方」を働かせる瞬間です。",
      "学習指導要領が大切にする「教科ならではの視点」を家庭学習に持ち込めると、1ページの価値が何倍にも膨らみます。",
      "知識をバラバラに覚えるのではなく、教科特有のレンズを通してつなげて捉えることで、初見の問題にも動じなくなりますよ。",
      "今日の取り組みを土台に、もう一歩だけ教科の本質的な問いへ踏み込んでみると、学びの手応えがぐっと変わってきます。",
      "目の前の1問から「この教科ではどんな見方をしているのかな」と一歩引いて眺める癖がつくと、応用力が一気に開けます。",
      "覚えた知識を「使える知恵」へ引き上げるカギは、この教科ならではの考え方を自分のノートで試してみることです。"
    ],

    // ⑥ 振り返り・原因分析
    s6FactRich: [
      "ページの締めくくりに自分の学びを振り返るスペースを確保しており、「やって終わり」にしない姿勢が育っていますね。",
      "最後に立ち止まって自分の手応えを確かめている点が、自己調整学習における大切な「省察」の力を伸ばしています。",
      "取り組んだあとに自分の学びを見つめ直すひと手間が、次回の成長スピードを確実に引き上げてくれますよ。",
      "学習の終わりに振り返りの跡を残せているのは、自分を客観的に見つめるメタ認知の力が動き出している証拠です。",
      "まとめや振り返りまでやり切るリズムが身についてきており、1回ごとの家庭学習が点ではなく線につながっています。",
      "やり終えた達成感だけで閉じず、今日の学びを言語化して締めくくろうとする落ち着きがとても頼もしいですね。"
    ],
    s6FactNeed: [
      "今は本編の学習をやり切ることに力を注いだ段階です。最後に1行だけ振り返りを足すと、伸び方が劇的に変わります。",
      "取り組み自体はしっかり残っています。ノートを閉じる前の30秒だけ「今日の自分への一言メモ」を足す習慣を作ってみよう。",
      "振り返り欄はまだこれからの伸びしろです。長文を書く必要はなく、「分かったこと1つ・モヤっと1つ」の短いメモからで十分ですよ。",
      "せっかく頑張った取り組みを次の力へつなぐ橋渡しが「最後の1行」です。まずは手応えを○△と一言だけで残してみましょう。",
      "本編に集中できたからこそ、終わりの1分で「どのやり方が効いたか」をメモしておくと、努力が積み上がる実感が湧きます。",
      "振り返りは反省文ではなく「次を楽にするメモ」です。気が向いた1行から気軽に書き添えるところから始めてみよう。"
    ],
    s6Check: [
      "振り返りでは「頑張った／難しかった」の感想から一歩進んで、「〇〇のやり方を変えたら解けた」と原因と方法に目を向けてみよう。",
      "うまくいった理由もつまずいた理由も「能力のせい」にせず「やり方・手順のせい」として捉え直すと、すぐ次で修正できますよ。",
      "「今日はここまでは確実にできる」「ここはまだヒントが必要」と現在地を正直に線引きできるほど、次の作戦が的確になります。",
      "もし手が止まった場面があったら、どの1ステップで迷ったのかを特定して書き残しておくと、先生や友達にも的確に質問できますね。",
      "「前より速く解けた」「図にしたら見えた」など、自分の工夫と結果の因果関係を1文で結べると、学びの達人にぐっと近づきます。",
      "感想に「だから次は〜する」を1フレーズ足すだけで、振り返りが単なる日記から未来を動かす設計図へ進化しますよ。"
    ],
    s6Next: [
      "次回はページ一番下に「①今日わかったこと ②つまずいた理由（やり方）」の2行だけテンプレを決めて書いてみよう。",
      "ノートを閉じる前に「今日のやり方は10点満点で何点？あと1点上げるなら？」と自分に聞いて1行残してみてね。",
      "うまくいった方法こそ忘れがちなので、「今日効いた勉強法」を星印つきで1フレーズ書き留めておくと一生の財産になりますよ。",
      "「まだ少し曖昧なこと」を正直に1つ書けたら大成功！それがそのまま明日の授業で一番集中して聞くポイントになります。",
      "友達に「今日の勉強で一番の発見はね」と話しかけるつもりで、20文字くらいの短い振り返りを添えてみよう。",
      "振り返りを書く負担を減らすため、「できた◎／あと少し△」の記号＋理由7文字くらいから気軽に続けるのが長続きのコツです。"
    ],

    // ⑦ 次の作戦・授業との往還
    s7Fact: [
      "今日の1ページには、次の学習へバトンを渡すための手がかりがしっかり詰まっていますね。",
      "今回の取り組みで分かった自分の強みと伸びしろをもとに、次の一手を具体的に描ける状態まで来ています。",
      "日々の家庭学習をその場限りで終わらせず、次回の学びや明日の授業へつなぐ視点がこれからさらに活きてきますよ。",
      "1回ごとの積み上げが履歴としてつながることで、自分の成長カーブを自分の目で確かめられるようになっていきます。",
      "今日の取り組みの中で見つけた小さな気づきを、明日の授業や次のノートへ持ち込むことで学びが立体的に広がりますね。",
      "「次はこうしてみよう」と自分で学びを微調整し続ける力こそ、国や県が目指す自立した学習者そのものですよ。"
    ],
    s7Next: [
      "次は「いつ・どの問題を・どんな工夫でやるか」を1つだけ絞って決めておくと、迷わずスタートできて達成感が跳ね上がります。",
      "明日の授業で「今日ノートに書いた内容と同じ言葉が出たら印をつける」小さなミッションを持って教室に入ってみよう。",
      "次回の家庭学習は、今日のノートを最初の30秒だけ見返してから始めると、前回の自分からスムーズにバトンを受け取れますよ。",
      "作戦は欲張って3つ立てるより、確実に実行できる小さな1つに絞ってやり切るほうが、自信も実力も着実に積み上がります。",
      "もし今日モヤっとした疑問が1つでも残っていたら、付箋を貼って明日の授業や休み時間に確かめる「問いの持ち込み」をしてみよう。",
      "次のノートで「前回よりここを1つ変えてみたよ」と自分で言える小さな実験を1個だけ仕込んでみるのがおすすめですよ。"
    ]
  };

  function p203ReadRing() {
    var obj = P203_MEM_RING;
    try {
      if (typeof localStorage !== "undefined") {
        var raw = localStorage.getItem(P203_RING_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            Object.keys(parsed).forEach(function (k) {
              if (Array.isArray(parsed[k])) obj[k] = parsed[k];
            });
          }
        }
      }
    } catch (_e) { void _e; }
    return obj;
  }

  function p203WriteRing(ring) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(P203_RING_KEY, JSON.stringify(ring));
      }
    } catch (_e) { void _e; }
  }

  function p203PickUniqueText(slotKey, baseSeed, builderFn, ring, noPersist) {
    if (!ring[slotKey]) ring[slotKey] = [];
    var usedList = ring[slotKey];
    var usedSet = {};
    for (var u = 0; u < usedList.length; u++) usedSet[usedList[u]] = true;

    var chosen = "";
    var chosenSig = "";
    for (var attempt = 0; attempt < 96; attempt++) {
      var h1 = p203Hash32(slotKey + "|" + attempt + "|" + baseSeed, 0x9e3779b1 ^ (attempt * 2654435761));
      var h2 = p203Hash32("b|" + attempt + "|" + h1 + "|" + baseSeed, 0x85ebca6b ^ (attempt * 2246822519));
      var h3 = p203Hash32("c|" + attempt + "|" + h2 + "|" + baseSeed, 0xc2b2ae35 ^ (attempt * 3266489917));
      var h4 = p203Hash32("d|" + attempt + "|" + h3 + "|" + baseSeed, 0x27d4eb2f ^ (attempt * 668265263));
      var cand = builderFn(h1, h2, h3, h4, attempt);
      var sigKey = p203Hash32(cand, 0x165667b1).toString(36) + "_" + cand.length;
      if (!usedSet[sigKey]) {
        chosen = cand;
        chosenSig = sigKey;
        break;
      }
    }
    if (!chosen) {
      var fh1 = p203Hash32(slotKey + "|fb|" + usedList.length + "|" + baseSeed, 0x9e3779b1);
      var fh2 = p203Hash32("fb2|" + fh1 + "|" + usedList.length, 0x85ebca6b);
      var fh3 = p203Hash32("fb3|" + fh2 + "|" + baseSeed, 0xc2b2ae35);
      var fh4 = p203Hash32("fb4|" + fh3 + "|" + usedList.length, 0x27d4eb2f);
      chosen = builderFn(fh1, fh2, fh3, fh4, usedList.length + 97);
      chosenSig = p203Hash32(chosen, 0x165667b1).toString(36) + "_" + chosen.length;
    }
    if (!noPersist) {
      usedList.push(chosenSig);
      if (usedList.length > 1300) ring[slotKey] = usedList.slice(-1300);
    }
    return chosen;
  }

  function p203Pick(arr, h) {
    if (!arr || !arr.length) return "";
    return arr[(h >>> 0) % arr.length];
  }

  var P203_VOICE_OPEN = [
    "",
    "ノートを見ていて感じたのは、",
    "今日の紙面から伝わってきたのは、",
    "いいところに目が向いていますね。",
    "一歩ずつ確かな手応えが出ています。",
    "落ち着いて取り組めた様子が見えます。",
    "ここ、とても大事なポイントです。",
    "自分のペースで進められましたね。",
    "丁寧な積み上げが形になっています。",
    "次へつながるヒントが見えています。"
  ];

  var P203_VOICE_CLOSE = [
    "次のノートでもこの調子で試してみましょう。",
    "明日の授業で気づきとつながる瞬間が楽しみですね。",
    "自分の言葉で確かめるほど、理解はぐっと揺るぎなくなりますよ。",
    "小さな調整を1つ足すだけで、学びの質が一段上がります。",
    "今日の工夫を次回のスタートにも活かしてみてくださいね。",
    "「なぜそうなるか」を1行残す習慣が確かな力になります。",
    "やり方を微調整しながら進められるのが、自立した学びの強みです。",
    "うまくいった感覚を忘れずに、次の1ページへつなげましょう。",
    "あとで見返した自分が喜ぶノートへ、着実に育っていますよ。",
    "焦らず1つずつ、自分なりの勝ちパターンを増やしていこう。",
    "授業と家庭学習を行き来するリズムが、しっかり身についてきますね。",
    "「できた理由」を言葉にできると、テスト本番でも迷わなくなります。",
    "疑問をそのままにせずメモへ残す姿勢が、深い学びの扉を開きます。",
    "今の自分に合うやり方を選び直す力が、これから大きな武器になりますよ。"
  ];

  var P203_STYLE_CONNECT = [
    " ",
    " さらに、",
    " とくに、",
    " ここから、",
    " あわせて、",
    " そのうえで、"
  ];

  function p203ComposeNatural(parts, hStyle, hTail, useTail) {
    var clean = parts.filter(function (x) { return !!(x && String(x).trim()); });
    if (!clean.length) return "";
    var op = p203Pick(P203_VOICE_OPEN, hStyle >>> 2);
    var out = clean[0];
    if (op) {
      if (op.slice(-1) === "、") {
        if (!/^[「（]/.test(out)) out = op + out;
      } else {
        out = op + " " + out;
      }
    }
    for (var i = 1; i < clean.length; i++) {
      var prev = out;
      var cur = clean[i];
      var conn = (i === 1 && (hStyle % 3 === 0)) ? p203Pick(P203_STYLE_CONNECT, hStyle) : " ";
      if (/^[「（]/.test(cur) || /[！？!?)]$/.test(prev)) conn = " ";
      out = prev + conn + cur;
    }
    var cl = p203Pick(P203_VOICE_CLOSE, hTail);
    if (cl && (useTail || ((hTail >>> 4) % 5 !== 0))) {
      out += " " + cl;
    }
    return out.replace(/s{2,}/g, " ").trim();
  }

  function p203ComputePatternSpace() {
    var subjCount = Object.keys(P203_SUBJ_BANK).length; // 11
    var perSlotPerSubj = 6 * 6 * P203_VOICE_OPEN.length * P203_VOICE_CLOSE.length * 2; // 10,080
    var slotCount = 21; // 総合おうえん + ①〜⑦計20視点
    return {
      subjects: subjCount,
      perSlotPerSubject: perSlotPerSubj,
      theoreticalTotal: subjCount * slotCount * perSlotPerSubj
    };
  }

  function buildSevenItems(sig, learnType, subject, gradeInfo, hist, pageCtx) {
    var t = gradeInfo.tier;
    var gCrit = getGradeCurriculumCriterion(gradeInfo, subject);
    var subjKey = p203NormSubject(subject);
    var sb = P203_SUBJ_BANK[subjKey] || P203_SUBJ_BANK.general;
    var subj = subject || (t === "low" ? "きょうの べんきょう" : sb.name);
    var lens = getSubjectLens(subject, t);
    var pf = buildPageProfileP201(sig, pageCtx);
    var prevRec = hist && hist.records && hist.records.length ? hist.records[hist.records.length - 1] : null;
    var prevNextHint = prevRec && prevRec.nextStep ? prevRec.nextStep : "";

    var focusMap = {
      drill:   { 1: true, 2: true, 3: true, 4: false, 5: false, 6: true, 7: true },
      review:  { 1: true, 2: true, 3: true, 4: true,  5: true,  6: true, 7: true },
      inquiry: { 1: true, 2: false, 3: true, 4: true, 5: true,  6: true, 7: true }
    };
    var focus = focusMap[learnType] || focusMap.review;

    var scores = {
      1: sig.d1 + (pf.hasTopGoal ? 25 : 0),
      2: Math.round(sig.d2 * 0.75 + sig.d3 * 0.25) + (pf.hasRedMarks ? 30 : 0),
      3: sig.d2 + (pf.hasMultiColor ? 25 : 0),
      4: sig.d3 + (pf.hasRichDiagram ? 25 : 0),
      5: Math.round(sig.d3 * 0.65 + sig.d4 * 0.35),
      6: sig.d5 + (pf.hasBottomRefl ? 20 : 0),
      7: Math.round(sig.d5 * 0.7 + sig.d1 * 0.3) + (pf.hasBottomRefl ? 15 : 0)
    };

    var f = function (str) { return filterStudentText(str, gradeInfo); };
    var mkSec = function (tone, label, body) {
      return { tone: tone, label: f(label), body: f(body) };
    };

    var rawOcr = (pageCtx && (pageCtx.ocrText || pageCtx.extractedText || pageCtx.text)) || "";
    var rawFile = (pageCtx && pageCtx.fileName) || "";
    var serialSeed = (pageCtx && (pageCtx.serialNo || pageCtx.pageNo)) || (hist && hist.records ? hist.records.length : 0);
    var seedSource = [
      subjKey, String(subject || ""), String(learnType || ""), String(gradeInfo.label || ""), String(gradeInfo.month || ""),
      String(rawOcr), String(rawFile), String(serialSeed), String(pf.pageTag || ""),
      String(pf.inkRatio || 0), String(pf.activeBlocks || 0), String(pf.redRatio || 0),
      String(pf.colorTypes || 0), String(pf.hasTopGoal ? 1 : 0), String(pf.hasBottomRefl ? 1 : 0),
      String(pf.hasRichDiagram ? 1 : 0), String(pf.kwList ? pf.kwList.join(",") : ""),
      String(sig.d1) + ":" + String(sig.d2) + ":" + String(sig.d3) + ":" + String(sig.d4) + ":" + String(sig.d5)
    ].join("#");
    var baseSeed = p203Hash32(seedSource, 0x517cc1b7) + "_" + p203Hash32(seedSource + "|" + rawOcr.length, 0x2f6e2b1);
    var ring = p203ReadRing();
    var noPersist = !!(pageCtx && pageCtx._p203DryRun);

    var kwPhrase = pf.kwList && pf.kwList.length ? ("「" + pf.kwList.slice(0, 2).join("・") + "」") : "";
    var kwHint = kwPhrase ? (kwPhrase + "の内容に向き合っている点が紙面から読み取れます。") : "";
    var colorPhrase = pf.colorNames && pf.colorNames.length ? (pf.colorTypes + "色（" + pf.colorNames.join("・") + "）") : (pf.colorTypes + "色");
    var factInline = pf.pageFacts && pf.pageFacts.length ? ("〔紙面メモ：" + pf.pageFacts.slice(0, 2).join("／") + "〕") : "";

    var leadPool = t === "low" ? P203_POOLS.cheerLeadLowGrade
      : (pf.densityBand === "high" ? P203_POOLS.cheerLeadHigh
      : (pf.densityBand === "mid" ? P203_POOLS.cheerLeadMid : P203_POOLS.cheerLeadLow));
    var featPool = pf.hasRedMarks ? P203_POOLS.cheerFeatureRed
      : pf.hasMultiColor ? P203_POOLS.cheerFeatureColor
      : pf.hasRichDiagram ? P203_POOLS.cheerFeatureDiag
      : pf.hasBottomRefl ? P203_POOLS.cheerFeatureRefl
      : pf.hasTopGoal ? P203_POOLS.cheerFeatureTop
      : P203_POOLS.cheerFeatureBase;

    var overallCheerTitle = f(
      t === "low" ? "🌟 せんせいからの そうごうおうえん" + (pf.isMulti ? ("（" + pf.pageTag + "）") : "")
      : "🌟 先生からの総合おうえん" + (pf.isMulti ? ("（" + pf.pageTag + "・" + subj + "）") : ("（" + subj + "）"))
    );

    var overallCheerBody = f(p203PickUniqueText("overall_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var s1 = p203Pick(leadPool, h1);
      var s2 = p203Pick(featPool, h2);
      var s3 = p203Pick(sb.bridges, h3);
      var extra = pf.deltaNote ? pf.deltaNote : (kwHint || (prevNextHint && (h4 % 3 === 0) ? ("前回の作戦「" + prevNextHint + "」とのつながりも確かめてみましょう。") : ""));
      var order = (h4 + att) % 3;
      var seq = order === 0 ? [s1, s2, extra, s3] : (order === 1 ? [s2, s1, s3, extra] : [s1, extra, s3, s2]);
      return p203ComposeNatural(seq, h4, h1 ^ h3, att >= 6);
    }, ring, noPersist));

    // ① 今日のめあてと計画（3視点）
    var s1FactPool = pf.hasTopGoal ? P203_POOLS.s1FactTop : (scores[1] >= gCrit.s1 ? P203_POOLS.s1FactMid : P203_POOLS.s1FactStart);
    var s1CheckPool = pf.densityBand === "high" ? P203_POOLS.s1CheckHigh : (pf.densityBand === "mid" ? P203_POOLS.s1CheckMid : P203_POOLS.s1CheckLow);
    var sec1Fact = p203PickUniqueText("s1_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(s1FactPool, h1);
      var p2 = sb.name + "の学びとして、" + p203Pick(sb.lenses, h2) + "につなげる入口が作れています。";
      var p3 = kwHint || (pf.hasTopGoal ? "紙面上段から順序よく始められているのが頼もしいですね。" : "まずは手を動かして書き出せた一歩を大事にしましょう。");
      var out = p203ComposeNatural((h4 % 2 === 0) ? [p1, p2, p3] : [p1, p3, p2], h3, h4, att >= 4);
      return out + (factInline ? (" " + factInline) : "");
    }, ring, noPersist);
    var sec1Check = p203PickUniqueText("s1_check_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(s1CheckPool, h1);
      var p2 = gCrit.gradeLabel + "の" + sb.name + "では、量だけでなく難しさと時間の見通しを合わせると安定します。";
      var p3 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p1, p3], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec1Next = p203PickUniqueText("s1_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s1Next, h1);
      var p2 = sb.name + "では「" + p203Pick(sb.lenses, h2) + "」を1つ意識すると見通しがぐっと明確になります。";
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec1 = [
      mkSec("fact", t === "low" ? "🔍 1. ノートから わかったこと" : "🔍 1. ノートから見えた事実（強みと現在地）", sec1Fact),
      mkSec("check", t === "low" ? "⏱ 2. りょうと じかんの たしかめ" : "⏱ 2. 見通しの点検（学習量・難度と時間）", sec1Check),
      mkSec("next", t === "low" ? "🚀 3. つぎの はじめかたの さくせん" : "🚀 3. 次の「見通し（予見）」の作戦", sec1Next)
    ];

    // ② 基礎を身につけ・やり直す力（4視点）
    var sec2Fact = p203PickUniqueText("s2_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s2Fact, h1);
      var p2 = pf.hasRedMarks ? p203Pick(P203_POOLS.cheerFeatureRed, h2) : (scores[2] >= gCrit.s2 ? (gCrit.gradeLabel + "の基礎定着基準に届く粘り強い演習量が確認できます。") : (pf.hasMetrics ? ("書き込み率" + Math.round(pf.inkRatio) + "%・" + pf.activeBlocks + "/16区画まで手を動かせています。") : (gCrit.gradeLabel + "の基礎固めへ粘り強く取り組めています。")));
      var p3 = p203Pick(sb.bridges, h3);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1, p3], h4, h2 ^ h3, att >= 4);
    }, ring, noPersist);
    var sec2Check = p203PickUniqueText("s2_check_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(pf.hasRedMarks ? P203_POOLS.s2CheckRed : P203_POOLS.s2CheckNoRed, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec2Keep = p203PickUniqueText("s2_keep_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s2Keep, h1);
      var p2 = p203Pick(sb.bridges, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec2Next = p203PickUniqueText("s2_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s2Next, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec2 = [
      mkSec("fact", t === "low" ? "🔍 1. がんばった ところと いまの ちから" : "🔍 1. ノートから見えた事実（基礎の積み上げ）", sec2Fact),
      mkSec("check", t === "low" ? "🔎 2. まちがえた わけの たしかめ" : "🔎 2. つまずき要因の切り分け", sec2Check),
      mkSec("keep", t === "low" ? "✅ 3. つづけたい やりなおしの かた" : "✅ 3. 定着を確かにする「解き直し」の型", sec2Keep),
      mkSec("next", t === "low" ? "🚀 4. つぎの やりなおし さくせん" : "🚀 4. 次の基礎定着・自力再現の作戦", sec2Next)
    ];

    // ③ 自分に合った学び方を選ぶ・工夫する力（3視点）
    var sec3Fact = p203PickUniqueText("s3_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s3Fact, h1);
      var p2 = pf.hasMultiColor ? (colorPhrase + "の色分けを活かして見やすく整えています。") : (scores[3] >= gCrit.s3 ? (gCrit.gradeLabel + "の基準に合う自分なりの学び方の工夫が育っています。") : p203Pick(P203_POOLS.cheerFeatureBase, h2));
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec3Check = p203PickUniqueText("s3_check_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s3Check, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec3Next = p203PickUniqueText("s3_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s3Next, h1);
      var p2 = p203Pick(sb.bridges, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec3 = [
      mkSec("fact", t === "low" ? "🔍 1. じぶんなりの くふう" : "🔍 1. ノートに見えた学び方の工夫", sec3Fact),
      mkSec("check", t === "low" ? "⚙️ 2. もっと やりやすくする ポイント" : "⚙️ 2. 学び方の調整・効果点検", sec3Check),
      mkSec("next", t === "low" ? "🚀 3. つぎに ためしたい くふう" : "🚀 3. 次に試す「自分仕様」の工夫", sec3Next)
    ];

    // ④ 自分の言葉や図で整理・伝える力（2視点）
    var sec4Fact = p203PickUniqueText("s4_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s4Fact, h1);
      var p2 = pf.hasRichDiagram ? p203Pick(P203_POOLS.cheerFeatureDiag, h2) : (sb.name + "の内容を紙面に外化して確かめられています。");
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec4Next = p203PickUniqueText("s4_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s4Next, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec4 = [
      mkSec("fact", t === "low" ? "🔍 1. じぶんの ことば・ずでの せいり" : "🔍 1. 思考の見える化・整理の現在地", sec4Fact),
      mkSec("next", t === "low" ? "🚀 2. つぎの つたえかた・まとめかた" : "🚀 2. 理解を深める外化・表現の次の一手", sec4Next)
    ];

    // ⑤ 教科の「見方・考え方」で深く考える力（2視点）
    var sec5Lens = p203PickUniqueText("s5_lens_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s5Intro, h1);
      var p2 = sb.name + "では「" + p203Pick(sb.lenses, h2) + "」を働かせることが核心になります。";
      var p3 = "（" + gCrit.gradeLabel + "の到達目安：" + lens + "）";
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2, p3] : [p2, p1, p3], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec5Next = p203PickUniqueText("s5_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(sb.actions, h1);
      var p2 = p203Pick(sb.bridges, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec5 = [
      mkSec("bridge", t === "low" ? "🧭 1. きょうかの みかた・かんがえかた" : "🧭 1. " + sb.name + "の「見方・考え方」の焦点", sec5Lens),
      mkSec("next", t === "low" ? "🚀 2. ふかく かんがえる つぎの チャレンジ" : "🚀 2. 教科の見方をノートで働かせる次の一手", sec5Next)
    ];

    // ⑥ 学びをふり返り・うまくいく理由を見つける力（3視点）
    var sec6Fact = p203PickUniqueText("s6_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(pf.hasBottomRefl ? P203_POOLS.s6FactRich : P203_POOLS.s6FactNeed, h1);
      var p2 = p203Pick(sb.bridges, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec6Check = p203PickUniqueText("s6_check_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s6Check, h1);
      var p2 = "「" + p203Pick(sb.lenses, h2) + "」ができたかを自分で確かめると省察がぐっと深まります。";
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec6Next = p203PickUniqueText("s6_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s6Next, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec6 = [
      mkSec("fact", t === "low" ? "🔍 1. ふりかえりの いまの すがた" : "🔍 1. ふり返り（省察）の現在地", sec6Fact),
      mkSec("check", t === "low" ? "🔎 2. うまくいく わけの みつけかた" : "🔎 2. やり方への原因分析（メタ認知）", sec6Check),
      mkSec("next", t === "low" ? "🚀 3. つぎの ふりかえり 1ぎょうメモ" : "🚀 3. 次のふり返りを深める書き方ヒント", sec6Next)
    ];

    // ⑦ 次の学びの作戦を立てる力（3視点）
    var sec7Fact = p203PickUniqueText("s7_fact_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s7Fact, h1);
      var p2 = p203Pick(sb.bridges, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec7Next = p203PickUniqueText("s7_next_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(P203_POOLS.s7Next, h1);
      var p2 = p203Pick(sb.actions, h2);
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec7Bridge = p203PickUniqueText("s7_bridge_" + subjKey, baseSeed, function (h1, h2, h3, h4, att) {
      var p1 = p203Pick(sb.bridges, h1);
      var p2 = "授業で学ぶ「" + p203Pick(sb.lenses, h2) + "」と今日の家庭学習を結びつけていこう。";
      return p203ComposeNatural((h4 % 2 === 0) ? [p1, p2] : [p2, p1], h3, h4, att >= 4);
    }, ring, noPersist);
    var sec7 = [
      mkSec("fact", t === "low" ? "🔍 1. つぎへ つながる いまの つよみ" : "🔍 1. 次回へ引き継ぐ強みと現在地", sec7Fact),
      mkSec("next", t === "low" ? "🚀 2. つぎの 1ページの さくせん" : "🚀 2. 次回の家庭学習の具体的な一手", sec7Next),
      mkSec("bridge", t === "low" ? "🌉 3. じゅぎょうとの つながり" : "🌉 3. 授業⇔家庭学習の往還ポイント", sec7Bridge)
    ];

    if (!noPersist) p203WriteRing(ring);

    var specs = [
      {
        id: 1, phase: "forethought",
        title: f(t === "low" ? "① きょうの めあてと けいかく" : "① 今日のめあてと計画"),
        teacherRef: "国：指導と評価の一体化「自らの学習を調整（見通し）」・中教審「自己調整学習：予見」／県：家庭学習のスタンダード（計画的な取組）",
        sections: sec1, cheer: sec1[0].body, basis: sec1[1].body, keep: sec1[0].body, next: sec1[2].body
      },
      {
        id: 2, phase: "performance",
        title: f(t === "low" ? "② きそを みにつけ・やりなおす力" : "② 基礎を身につけ・やり直す力"),
        teacherRef: "国：学習指導要領「知識・技能」／県：岡山県『家庭学習のスタンダード』（基礎・基本の定着と解き直し）",
        sections: sec2, cheer: sec2[0].body, basis: sec2[1].body, keep: sec2[2].body, next: sec2[3].body
      },
      {
        id: 3, phase: "performance",
        title: f(t === "low" ? "③ じぶんに あった まなびかたを えらぶ・くふうする力" : "③ 自分に合った学び方を選ぶ・工夫する力"),
        teacherRef: "国：指導と評価の一体化「自らの学習を調整」・中教審「個別最適な学び」／県：岡山型学習指導のスタンダード（学び方の選択・調整）",
        sections: sec3, cheer: sec3[0].body, basis: sec3[1].body, keep: sec3[0].body, next: sec3[2].body
      },
      {
        id: 4, phase: "performance",
        title: f(t === "low" ? "④ じぶんの ことばや 図で せいり・つたえる力" : "④ 自分の言葉や図で整理・伝える力"),
        teacherRef: "国：学習指導要領「思考・判断・表現」／県：岡山県 授業改善・主体的・対話的で深い学び（思考の可視化・表現）",
        sections: sec4, cheer: sec4[0].body, basis: sec4[0].body, keep: sec4[0].body, next: sec4[sec4.length - 1].body
      },
      {
        id: 5, phase: "performance",
        title: f(t === "low" ? "⑤ きょうかの「みかた・かんがえかた」で ふかく かんがえる力" : "⑤ 教科の「見方・考え方」で深く考える力"),
        teacherRef: "国：学習指導要領「各教科等の見方・考え方」／県：岡山県「教科の見方・考え方を働かせる授業づくり」",
        sections: sec5, cheer: sec5[0].body, basis: sec5[0].body, keep: sec5[0].body, next: sec5[sec5.length - 1].body
      },
      {
        id: 6, phase: "reflection",
        title: f(t === "low" ? "⑥ まなびを ふりかえり・うまくいく わけを みつける力" : "⑥ 学びをふり返り・うまくいく理由を見つける力"),
        teacherRef: "国：指導と評価の一体化「自らの学習を調整（振り返り）」・中教審「自己調整学習：省察」／県：岡山県「自立した学習者」の育成",
        sections: sec6, cheer: sec6[0].body, basis: sec6[1].body, keep: sec6[0].body, next: sec6[2].body
      },
      {
        id: 7, phase: "reflection",
        title: f(t === "low" ? "⑦ つぎの まなびの さくせんを たてる力" : "⑦ 次の学びの作戦を立てる力"),
        teacherRef: "国：学習指導要領「学びに向かう力（粘り強い取組・調整）」／県：岡山県「家庭学習のスタンダード」（授業⇔家庭学習の往還）",
        sections: sec7, cheer: sec7[0].body, basis: sec7[2].body, keep: sec7[0].body, next: sec7[1].body
      }
    ];

    return {
      overallCheer: { title: overallCheerTitle, body: overallCheerBody },
      pageProfile: pf,
      p203Meta: p203ComputePatternSpace(),
      labels: [f("🔍 ノートから見えた事実"), f("🔎 点検・分析"), f("✅ 続ける強み"), f("🚀 次の方略")],
      items: specs.map(function (sp) {
        var isFocus = !!focus[sp.id];
        var stg = scoreToStage(scores[sp.id], t, gradeInfo);
        return {
          id: sp.id, phase: sp.phase, title: sp.title, teacherRef: sp.teacherRef, isFocus: isFocus,
          stage: stg, sections: sp.sections, sectionCount: sp.sections.length,
          cheer: sp.cheer, basis: sp.basis, keep: sp.keep, next: sp.next
        };
      })
    };
  }

  try {
    if (typeof window !== "undefined") {
      window.SL = window.SL || {};
      window.SL.V14P203CommentEngine = {
        buildSevenItems: buildSevenItems,
        computePatternSpace: p203ComputePatternSpace,
        resetRing: function () { P203_MEM_RING = {}; try { if (typeof localStorage !== "undefined") localStorage.removeItem(P203_RING_KEY); } catch (_e) { void _e; } }
      };
    }
  } catch (_e) { void _e; }
/* === PHASE203_ENGINE_END === */

  function buildTeacherBaton(sig, learnType, subject, gradeInfo, hist) {
    var subj = subject || "未指定教科";
    var gCrit = getGradeCurriculumCriterion(gradeInfo, subject);
    var lens = getSubjectLens(subject, gradeInfo.tier);
    var chk = hist.foundationChecks || {};
    var checkedCount = [chk.time, chk.place, chk.amount, chk.prep].filter(Boolean).length;
    var sosMsg = checkedCount === 0
      ? "土台チェック（非評価）は未入力。無理に責めず、提出間隔の急変や生活・学習環境の困り感がないか日常の表情とあわせて見守り。"
      : "土台チェック " + checkedCount + "/4 件を本人が自己確認済み（点数化せず努力の支えとして口頭で承認）。";

    var gradeBasisPrefix = "【" + gCrit.gradeLabel + "・" + subj + " 評価規準（" + gCrit.stage + "）】" + gCrit.goal + "。 ";
    var verifyMsg = gradeBasisPrefix + (learnType === "drill"
      ? "【②基礎の定着】紙面の解き直しが『自力で解ける状態』になっているか、翌日の授業冒頭小テスト（類題1問）で確認。"
      : learnType === "inquiry"
      ? "【④⑤外化・情報吟味】調べた記述がAI・ネットの丸写しでないか、机間指導で『自分の言葉で30秒説明』を促して確認。"
      : "【②④理解の真偽】" + subj + "の『" + lens + "』が意味理解を伴っているか、授業の発問やペア対話で確認。");

    var maruMsg = "⑧つながり継続ログ：累計 " + hist.maruCount + " 回（3回以上で単元・学期の『継続的な発揮（◯）』候補）。" +
      (hist.records.length >= 2
        ? " 前回提出からの変容を1点だけ具体的な言葉で本人に返すと個人内評価が機能します。"
        : " 初回記録として保存済み。次回以降、前回からの変化（個人内評価）を自動比較します。");

    var improveMsg = sig.d5 === 0
      ? "振り返り・次の一手が未記入の傾向。生徒の怠慢とせず、『やり方への原因帰属（どの手順で止まったか）』の書き方モデルを授業終末で1分示すと改善しやすい。"
      : "授業の『めあて・まとめ』と家庭学習がつながっているか点検し、課題の量・難易度が過負荷になっていないか見直す材料に。";

    var shokenDraft = gCrit.gradeLabel + "・" + subj + "の家庭学習では、" + gCrit.stage + "で求められる見方・考え方（" + lens + "）を意識しながら自己の課題に応じて取り組みを進め（累計記録" + Math.max(1, hist.records.length) + "回）、" +
      (hist.maruCount >= 3 ? "既習や生活とのつながりを踏まえた統合的な理解・継続的な発揮の姿が見られた。" : "解き直しや学び方の工夫を積み重ねながら、自らの学習を調整しようとする姿が見られる。");

    return { verifyMsg: verifyMsg, sosMsg: sosMsg, maruMsg: maruMsg, improveMsg: improveMsg, shokenDraft: shokenDraft };
  }

  function resolveFirstAttachmentSrc() {
    try {
      var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
      var st = v19 && v19.state;
      var list = (st && Array.isArray(st.stagedPages) && st.stagedPages.length) ? st.stagedPages
               : (st && Array.isArray(st.activeEvalShots) && st.activeEvalShots.length) ? st.activeEvalShots : [];
      if (list.length) {
        var p0 = list[0];
        if (typeof p0 === "string" && /^(data:image|blob:|https?:)/.test(p0)) return p0;
        if (p0 && typeof p0 === "object") {
          var cand = p0.dataUrl || p0.thumbDataUrl || p0.previewDataUrl || p0.previewUrl || p0.imageDataUrl || p0.imageUrl || p0.imgUrl || p0.url || p0.src;
          if (cand) return cand;
        }
      }
    } catch (_) { void _; }
    var imgs = document.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].getAttribute("src") || "";
      if (/^(data:image|blob:)/.test(src) && imgs[i].naturalWidth > 60) return src;
    }
    var inputs = document.querySelectorAll("input[type='file']");
    for (var j = 0; j < inputs.length; j++) {
      var f = inputs[j].files && inputs[j].files[0];
      if (f && /^image\//.test(f.type || "")) {
        if (window.__slP135FileKey !== (f.name + ":" + f.size)) {
          if (window.__slP135ObjUrl) { try { URL.revokeObjectURL(window.__slP135ObjUrl); } catch (_) { void _; } }
          window.__slP135FileKey = f.name + ":" + f.size;
          window.__slP135ObjUrl = URL.createObjectURL(f);
        }
        return window.__slP135ObjUrl;
      }
    }
    return "";
  }

  // ===== Phase 147: 負担を減らしてメタ認知・価値づけを促す「かんたんまとめ（別タブ）」 =====
  function escSimpleP147(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildSimpleSummaryData(ctx) {
    var c = ctx || {};
    var sig = c.sig || { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0, facts: [] };
    var learnType = c.learnType || "review";
    var subject = c.subject || "";
    var gradeInfo = c.gradeInfo || { tier: "high", label: "小5", gradeNum: 5 };
    var hist = c.hist || { records: [], maruCount: 0 };
    var t = gradeInfo.tier || "high";
    var gCrit = getGradeCurriculumCriterion(gradeInfo, subject);
    var lens = getSubjectLens(subject, t);
    var p166Audience = resolveAudienceModeP166(c.audience || "family");
    var p166Guide = buildGradeSubjectGuidesP166(gCrit.gradeNum, subject, { audience: p166Audience, rank: Number(c.rank) || 0 });
    var f = function (s) { return filterStudentText(s, gradeInfo); };
    var subjDisp = subject ? subject : (t === "low" ? "きょうの べんきょう" : "今日の家庭学習");
    var facts = Array.isArray(sig.facts) ? sig.facts.filter(Boolean) : [];
    var factPick = function (rx, fallback) {
      for (var i = 0; i < facts.length; i++) {
        if (rx.test(facts[i])) return facts[i];
      }
      return fallback || "";
    };
    var factLen = factPick(/文字|字|行|書き込|密度|量/, "");
    var factColor = factPick(/色|図|表|整理|構成|構造|工夫/, "");
    var factCheck = factPick(/丸|解き直|練習|問題|計算|漢字|英単語/, "");
    var factReason = factPick(/理由|なぜ|比較|きまり|関係|根拠|問い/, "");
    var factRefl = factPick(/振り返り|気づき|次|めあて|わかった/, "");
    var topFact = facts.length ? facts[0] : "";

    var scores = {
      plan: Number(sig.d1 || 0),
      drill: Math.round(Number(sig.d2 || 0) * 0.75 + Number(sig.d3 || 0) * 0.25),
      craft: Number(sig.d2 || 0),
      own: Number(sig.d3 || 0),
      lens: Math.round(Number(sig.d3 || 0) * 0.65 + Number(sig.d4 || 0) * 0.35),
      refl: Number(sig.d5 || 0),
      growth: (c.prevTotal !== null && c.prevTotal !== undefined && c.prevNo > 0) ? (Number(sig.d1 || 0) + Number(sig.d2 || 0) + Number(sig.d3 || 0) + Number(sig.d4 || 0) + Number(sig.d5 || 0)) : 0
    };

    var rPlan  = scores.plan  / Math.max(1, gCrit.s1);
    var rDrill = scores.drill / Math.max(1, gCrit.s2);
    var rCraft = scores.craft / Math.max(1, gCrit.s3);
    var rOwn   = scores.own   / Math.max(1, gCrit.s1 * 1.15);
    var rLens  = scores.lens  / Math.max(1, gCrit.s1 * 1.25);
    var rRefl  = scores.refl  / Math.max(1, gCrit.s1 * 0.9);
    var rGrow  = (c.prevNo > 0 && c.prevTotal !== null && c.prevTotal !== undefined)
      ? ((scores.growth >= c.prevTotal) ? 1.18 : 0.88)
      : (hist.records && hist.records.length >= 2 ? 0.82 : 0.0);

    var candidates = [
      {
        key: "drill",
        rankScore: rDrill + (learnType === "drill" ? 0.22 : 0) + (factCheck ? 0.12 : 0),
        tag: t === "low" ? "コツコツ がんばった！" : "基礎の積み上げ",
        shortReason: t === "low" ? "さいごまで てを うごかして やりきったこと" : (subjDisp + "の基礎を最後まで手を動かしてやり抜いたこと"),
        text: f(
          factCheck
            ? (t === "low"
                ? subjDisp + "で「" + factCheck + "」まで さいごまで コツコツ てを うごかして やりきったのが とても すごいよ！"
                : subjDisp + "で「" + factCheck + "」のあとがしっかり残っており、基礎を身につけようと最後まで手を動かしてやり抜けています。")
            : (rDrill >= 0.85
                ? (t === "low"
                    ? subjDisp + "の ノートに たくさん かきこんで、さいごまで あきらめずに やりきれたのが はなまるだよ！"
                    : subjDisp + "のノートにたっぷり書き込みがあり、基礎を固めようと最後まで集中してやり切れているのが素晴らしいです。")
                : (t === "low"
                    ? "じぶんの 力で " + subjDisp + "の もんだいに とりくんで、てを うごかせたのが すてきだよ！"
                    : "自分の力で" + subjDisp + "の学習に向き合い、手を動かして取り組めたことが確かな土台になっています。"))
        )
      },
      {
        key: "craft",
        rankScore: rCraft + (factColor ? 0.16 : 0) + (factLen ? 0.08 : 0),
        tag: t === "low" ? "みやすく かく くふう！" : "見やすいノートづくり",
        shortReason: t === "low" ? "あとで みて わかるように ていねいに かけたこと" : "あとで見返して分かりやすいように工夫して書けたこと",
        text: f(
          factColor
            ? (t === "low"
                ? "「" + factColor + "」のように、あとで みかえしても わかりやすい くふうが できていて すごいね！"
                : "「" + factColor + "」など、あとで見返したときにすぐ分かるノートの工夫ができているのが光っています。")
            : (factLen
                ? (t === "low"
                    ? "「" + factLen + "」と ていねいに かきとめていて、じぶんの べんきょうを だいじに しているのが つたわるよ！"
                    : "「" + factLen + "」と丁寧に整理して書き留められており、復習にも役立つノートづくりができています。")
                : (t === "low"
                    ? "ノートに じぶんの てで ていねいに かけたのが、とても いい ところだよ！"
                    : "教科書や授業の内容を手元に置いて、自分の手で丁寧に書き出せているのがよい所です。"))
        )
      },
      {
        key: "own",
        rankScore: rOwn + (learnType === "review" ? 0.15 : 0) + (learnType === "inquiry" ? 0.18 : 0),
        tag: t === "low" ? "じぶんの ことばで まとめた！" : "自分の言葉での整理",
        shortReason: t === "low" ? "わかった ことを じぶんの ことばや 図で あらわせたこと" : "丸写しでなく自分の言葉や図でポイントを整理できたこと",
        text: f(
          rOwn >= 0.8
            ? (t === "low"
                ? "こたえを うつすだけでなく、わかった ことを じぶんの ことばや 図で あらわそうとしていて とても えらいよ！"
                : "答えをそのまま写すのではなく、大事なポイントを自分の言葉や図で整理して理解を確かめられています。")
            : (t === "low"
                ? "きょう べんきょうした たいせつな ことを、じぶんの あたまで かんがえながら かけていたよ！"
                : "今日学んだ大切なところを、自分の頭で確かめながらノートに残せています。")
        )
      },
      {
        key: "lens",
        rankScore: rLens + (learnType === "inquiry" ? 0.20 : 0) + (factReason ? 0.18 : 0),
        tag: t === "low" ? "「なぜ？」を かんがえた！" : (subjDisp + "の深い見方"),
        shortReason: t === "low" ? "「" + lens + "」に めを むけて わけを かんがえたこと" : ("「" + lens + "」に注目して理由や仕組みを考えたこと"),
        text: f(
          factReason
            ? (t === "low"
                ? "「" + factReason + "」と、" + subjDisp + "の「" + lens + "」に めを むけて かんがえられたのが すばらしいよ！"
                : "「" + factReason + "」のように、" + subjDisp + "ならではの視点（" + lens + "）を使って深く考えられています。")
            : (t === "low"
                ? subjDisp + "の「" + lens + "」を いしきして、「どうしてかな？」と かんがえる めが そだっているよ！"
                : subjDisp + "の大切な見方（" + lens + "）を意識しながら、理由やつながりを確かめようとしている点がとても良いです。")
        )
      },
      {
        key: "plan",
        rankScore: rPlan + (topFact ? 0.06 : 0),
        tag: t === "low" ? "じぶんで スタートできた！" : "自分からの取り組み",
        shortReason: t === "low" ? "じぶんで やることを きめて ノートを ひらけたこと" : "自分でやる内容を決めて主体的に学習を始められたこと",
        text: f(
          rPlan >= 0.85
            ? (t === "low"
                ? "きょう やる テーマを じぶんで きめて、しっかり ノートを ひらいて スタートできたのが すばらしいよ！"
                : "今日取り組むテーマやねらいをはっきりさせて、自分から主体的に学習をスタートできた行動力が素晴らしいです。")
            : (t === "low"
                ? "だれかに いわれる まえに、じぶんから " + subjDisp + "の べんきょうを はじめられたのが えらいね！"
                : "自分から机に向かって" + subjDisp + "の家庭学習を始められたこと自体が、大きな一歩になっています。")
        )
      },
      {
        key: "refl",
        rankScore: scores.refl > 0 ? (rRefl + 0.25 + (factRefl ? 0.15 : 0)) : -1,
        tag: t === "low" ? "ふりかえりが かけた！" : "振り返りと気づき",
        shortReason: t === "low" ? "べんきょうの あとに じぶんの きづきを かけたこと" : "学習後に自分の気づきや次への見通しを振り返れたこと",
        text: f(
          factRefl
            ? (t === "low"
                ? "さいごに「" + factRefl + "」と じぶんの きづきや つぎの めあてまで かけたのが とても すごいよ！"
                : "最後に「" + factRefl + "」と自分の気づきや次の工夫まで振り返れており、学びを自分で伸ばす力が育っています。")
            : (t === "low"
                ? "べんきょうの あとに じぶんの きもちや わかった ことを ふりかえって かけたのが すばらしいよ！"
                : "学習の終わりに自分の取り組みを振り返って言葉にできており、次の学習につながるよい習慣ができています。")
        )
      },
      {
        key: "growth",
        rankScore: rGrow,
        tag: t === "low" ? "つづけて のびている！" : "前の自分からの成長",
        shortReason: t === "low" ? "まえの じぶんから つづけて がんばっていること" : ("前の自分（NO" + (c.prevNo || 1) + "）から続けて積み上げていること"),
        text: f(
          (c.prevNo > 0 && c.prevTotal !== null && c.prevTotal !== undefined)
            ? (t === "low"
                ? "まえの じぶん（NO" + c.prevNo + "）から つづけて とりくめていて すごいよ！" + (scores.growth >= c.prevTotal ? "まえより もっと しっかり かけているよ！" : "いろいろな べんきょうに チャレンジできていて かっこいいよ！")
                : "前の自分（NO" + c.prevNo + "）から続けて取り組めています。" + (scores.growth >= c.prevTotal ? "前回よりさらに充実した内容になっており、着実な伸びが見えます！" : "これまで" + (hist.records ? hist.records.length : 1) + "回の積み上げが確かな学習習慣になっています。"))
            : (t === "low"
                ? "まいにちの つみかさねが じぶんの 大きな ちからに なっているよ！"
                : "継続して家庭学習を積み上げていること自体が、確かな自信と力につながっています。")
        )
      }
    ];

    // 良かった順に並べ替え、上位3〜5文（有効スコアが十分なら4〜5文、最低でも3文）を選出
    var sorted = candidates.filter(function (x) { return x.rankScore >= 0; }).sort(function (a, b) {
      return b.rankScore - a.rankScore;
    });
    var strongCnt = sorted.filter(function (x) { return x.rankScore >= 0.72; }).length;
    var pickCount = Math.max(3, Math.min(5, Math.max(4, strongCnt)));
    if (sorted.length < pickCount) pickCount = sorted.length;
    var goodPoints = sorted.slice(0, pickCount);
    var bestItem = goodPoints[0] || candidates[0];

    // この家庭学習に合わせた「振り返りの書き方例」アドバイス（メタ認知＆価値づけ）
    var shortExample = "";
    var stepUpExample = "";
    var fillTemplate = [];
    var valueWhy = "";

    if (learnType === "drill") {
      if (t === "low") {
        shortExample = "きょうは " + subjDisp + "の れんしゅうを さいごまで がんばったよ。まえより すらすら できて うれしかった。あしたも もう1かい やってみたい！";
        stepUpExample = "きょうは " + subjDisp + "の もんだいを さいごまで といたよ。まちがえた ところを もう1かい やりなおしたら わかって じしんが ついたよ。つぎは さいしょに れいだいを みてから といてみよう！";
      } else if (t === "jh") {
        shortExample = "今日は" + subjDisp + "の基礎練習を最後までやり切った。解いてみて「" + lens + "」を意識するとミスが減ると気づいたので、次回は" + p166Guide.subjectAction + "ようにしたい。";
        stepUpExample = "今日の" + subjDisp + "の練習では、" + bestItem.shortReason + "がうまくいった。" + p166Guide.gradeStepTone + " 次はテスト前にすぐ見返せる印（★や？）をつけて復習したい。";
      } else {
        shortExample = "今日は" + subjDisp + "の練習を最後までやり切れたよ。やり直してみたらコツが分かってうれしかった。次は" + p166Guide.subjectAction + "ようにしたい！";
        stepUpExample = "今日の" + subjDisp + "では、" + bestItem.shortReason + "が自分のよい所だった。「" + lens + "」に気をつけると間違いが減ると気づいたので、" + p166Guide.gradeStepTone;
      }
    } else if (learnType === "inquiry") {
      if (t === "low") {
        shortExample = "きょうは " + subjDisp + "の しらべべんきょうで、あたらしい ことを みつけたよ。じぶんで しらべて わかって たのしかった。つぎは べつの ことも しらべてみたいな！";
        stepUpExample = "きょうは " + subjDisp + "で「どうしてかな？」と おもった ことを しらべて まとめたよ。まえに ならった ことと くらべたら よく わかったよ。つぎは ともだちにも せつめいできるように 1ぶん かいてみたい！";
      } else if (t === "jh") {
        shortExample = "今日は" + subjDisp + "について自分で疑問を立てて調べ、「" + lens + "」の視点から理由を整理できた。次は調べた事実と自分の考えを分けてまとめ、別の見方も比べてみたい。";
        stepUpExample = "今日の" + subjDisp + "の探究では、" + bestItem.shortReason + "が自分の強みだった。分かったことを自分の言葉でまとめ直すと理解がぐっと深まると実感できたので、次は生活や他単元とのつながりも1行書き添えたい。";
      } else {
        shortExample = "今日は" + subjDisp + "で気になったことを調べてまとめられたよ。理由が分かってなるほどと思った！次は『分かった事実』と『自分の考え』を分けて書いてみたい。";
        stepUpExample = "今日の" + subjDisp + "では、" + bestItem.shortReason + "がうまくできたよ。「" + lens + "」で考えるとつながりが見えておもしろかったので、明日は図や矢印も1つ足して分かりやすくまとめよう！";
      }
    } else {
      if (t === "low") {
        shortExample = "きょうは " + subjDisp + "の だいじな ところを じぶんの ことばで まとめたよ。ノートに かいたら よく わかったよ。あしたの じゅぎょうでも つかってみたいな！";
        stepUpExample = "きょうは " + subjDisp + "の ふくしゅうを がんばって、" + bestItem.shortReason + "が できたよ。だいじな ところに しるしを つけたら みやすくなったから、つぎも つづけたいな！";
      } else if (t === "jh") {
        shortExample = "今日は" + subjDisp + "の授業内容を自分の言葉で整理できた。「" + lens + "」を意識してまとめると頭に入りやすいと分かった。次は覚えたポイントを隠して30秒で説明できるか確かめたい。";
        stepUpExample = "今日の" + subjDisp + "の復習では、" + bestItem.shortReason + "が効果的だった。ただ写すより自分の言葉や図でまとめ直す方が理解の穴に気づけると分かったので、次は教科書ページ番号と疑問メモ（？）も残して授業につなげたい。";
      } else {
        shortExample = "今日は" + subjDisp + "の大切なところをノートにまとめられたよ。書き出してみたら前より分かりやすくなった！次は大事なところに★マークをつけて見直しやすくしよう。";
        stepUpExample = "今日の" + subjDisp + "では、" + bestItem.shortReason + "がうまくいったよ。「" + lens + "」に注目してまとめると仕組みがよく分かったので、明日は友達に説明するつもりで1文付け足してみたい！";
      }
    }

    fillTemplate = t === "low"
      ? [
          { step: "① できたこと（じぶんを ほめる）", prompt: "きょうは『＿＿＿＿』を がんばって、『＿＿＿＿』が できたよ！" },
          { step: "② きづき・コツ（うまくいった わけ）", prompt: "『＿＿＿＿』してみたら、わかりやすく なったよ！" },
          { step: "③ つぎの ひとくふう（あしたへ）", prompt: "つぎは『＿＿＿＿』を もう1かい やってみよう！" }
        ]
      : [
          { step: "① できたこと・がんばったこと（自分の努力の価値づけ）", prompt: "今日は『＿＿＿＿』に取り組み、『＿＿＿＿』ができるようになった（分かった）！" },
          { step: "② うまくいったやり方・気づき（自分の学びを知る＝メタ認知）", prompt: "『＿＿＿＿』してみたら分かりやすかった／『＿＿＿＿』が大事なポイントだと気づいた！" },
          { step: "③ 次のひと工夫（明日へつなぐ作戦）", prompt: "次は『＿＿＿＿』をもう1つ試して、さらに力をつけたい！" }
        ];

    valueWhy = f(
      t === "low"
        ? "「じぶんで できた こと」と「うまく いった やりかた」を 1ぶんだけでも かいておくと、じぶんの がんばりに じしんが ついて、つぎの べんきょうが もっと らくに なるよ！"
        : t === "jh"
        ? "「何ができたか（価値づけ）」と「どのやり方が効いたか（メタ認知）」を1〜2文で言葉にしておくと、ただ解いて終わるより記憶に定着しやすく、次のテスト勉強や授業にもそのまま活かせます。"
        : "「自分でできたこと（価値づけ）」と「うまくいったコツ（メタ認知）」を短く言葉にしておくと、自分の成長に気づけて自信がつき、次の勉強もグッと進めやすくなるよ！"
    );

    return {
      title: f(t === "low" ? "✨ きょうの べんきょう かんたんまとめ" : "✨ 今日の家庭学習 かんたんまとめ"),
      subtitle: f((gradeInfo.label || "") + "／" + subjDisp + (c.curSerialNo ? ("（NO" + c.curSerialNo + "）") : "")),
      subject: subjDisp,
      gradeLabel: gradeInfo.label || gCrit.gradeLabel || "",
      gradeNum: gCrit.gradeNum,
      tier: t,
      audience: p166Audience,
      subjectLens: f(lens),
      subjectAction: p166Guide.subjectAction,
      gradeStepTone: p166Guide.gradeStepTone,
      guardianGuide: {
        hint: p166Guide.guardianHint,
        signLabel: t === "low" ? "おうちの 人の サイン・ひとこと" : "保護者の方の確認サイン・ひと言"
      },
      teacherGuide: p166Audience === "teacher" ? {
        note: p166Guide.teacherNote,
        curriculumGoal: p166Guide.curriculumGoal
      } : null,
      serialNo: c.curSerialNo || 0,
      imageSrc: c.imageSrc || "",
      noteSnippet: c.noteSnippet || "",
      goodPoints: goodPoints,
      reflectionGuide: {
        shortExample: f(shortExample),
        stepUpExample: f(stepUpExample),
        fillTemplate: fillTemplate.map(function (it) { return { step: f(it.step), prompt: f(it.prompt) }; }),
        valueWhy: valueWhy,
        bestHighlight: f(bestItem.shortReason)
      }
    };
  }

  function sanitizeImgSrcP149(raw) {
    var str = String(raw == null ? "" : raw).trim();
    if (!str) return "";
    if (/^data:image\/(?:png|jpe?g|webp|gif|bmp|avif);base64,[A-Za-z0-9+\/=\s]+$/i.test(str)) return str;
    if (/^blob:/i.test(str) && !/[\s"'<>]/.test(str)) return str;
    return "";
  }

  function buildSimpleSummaryTabHtml(data) {
    var d = data || {};
    var _safeImgP149 = sanitizeImgSrcP149(d.imageSrc);
    var isLow = d.tier === "low";
    var medals = ["🥇", "🥈", "🥉", "🌟", "✨"];
    var goodHtml = (d.goodPoints || []).map(function (gp, idx) {
      return (
        '<li class="good-item">' +
          '<div class="good-rank">' + (medals[idx] || "✨") + ' よかったところ ' + (idx + 1) + '</div>' +
          '<div class="good-text">' + escSimpleP147(gp.text) + '</div>' +
        '</li>'
      );
    }).join("");

    var rg = d.reflectionGuide || {};
    var tplHtml = (rg.fillTemplate || []).map(function (tp) {
      return (
        '<div class="tpl-row">' +
          '<div class="tpl-step">' + escSimpleP147(tp.step) + '</div>' +
          '<div class="tpl-prompt">' + escSimpleP147(tp.prompt) + '</div>' +
        '</div>'
      );
    }).join("");

    var imgBlock = _safeImgP149
      ? (
          '<section class="card photo-card">' +
            '<h2 class="sec-h">' + escSimpleP147(isLow ? "📷 がんばった ノート" : "📷 取り組んだ家庭学習") + '</h2>' +
            '<div class="photo-wrap"><img id="p147-note-img" src="' + escSimpleP147(_safeImgP149) + '" alt="取り組んだ家庭学習の画像"></div>' +
          '</section>'
        )
      : (
          '<section class="card photo-card">' +
            '<h2 class="sec-h">' + escSimpleP147(isLow ? "📝 きょうの べんきょう" : "📝 取り組んだ家庭学習の記録") + '</h2>' +
            '<div class="no-img-box">' + escSimpleP147(d.noteSnippet || (d.subject + "の家庭学習に取り組みました（画像添付なし）")) + '</div>' +
          '</section>'
        );

    var speechLines = [d.title + "。"];
    (d.goodPoints || []).forEach(function (gp, idx) {
      speechLines.push("よかったところ " + (idx + 1) + "。" + gp.text);
    });
    if (rg.shortExample) {
      speechLines.push((isLow ? "ふりかえりの かきかたれい。" : "振り返りの書き方例。") + rg.shortExample);
    }
    var speechPayload = JSON.stringify(speechLines.join(" ")).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

    var headEnd = '<' + '/head>';
    var bodyEnd = '<' + '/body>';
    var htmlEnd = '<' + '/html>';
    var scriptOpen = '<' + 'script>';
    var scriptEnd = '<' + '/script>';

    return (
      '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + escSimpleP147(d.title + " - " + d.subtitle) + '</title>' +
      '<style>' +
        '*{box-sizing:border-box;}' +
        'body{margin:0;padding:18px 16px 40px;background:#fffbeb;color:#1e293b;font-family:"BIZ UDPGothic","Hiragino Kaku Gothic ProN","Meiryo",sans-serif;line-height:1.8;}' +
        '.wrap{max-width:1080px;margin:0 auto;}' +
        '.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#ffffff;border:2.5px solid #f59e0b;border-radius:16px;padding:14px 18px;margin-bottom:18px;box-shadow:0 4px 14px rgba(245,158,11,0.12);}' +
        '.title{margin:0;font-size:clamp(20px,2.8vw,27px);font-weight:900;color:#b45309;}' +
        '.sub{font-size:15px;font-weight:800;color:#475569;margin-top:2px;}' +
        '.actions{display:flex;gap:8px;flex-wrap:wrap;}' +
        '.btn{padding:10px 16px;border-radius:11px;border:2px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:15px;font-weight:900;cursor:pointer;}' +
        '.btn-speak{background:#e0f2fe;border-color:#0284c7;color:#0369a1;}' +
        '.btn-print{background:#dcfce7;border-color:#16a34a;color:#166534;}' +
        '.btn-close{background:#f1f5f9;border-color:#94a3b8;color:#334155;}' +
        '.grid-top{display:grid;grid-template-columns:minmax(260px,42%) 1fr;gap:18px;align-items:start;margin-bottom:18px;}' +
        '@media(max-width:820px){.grid-top{grid-template-columns:1fr;}}' +
        '.card{background:#ffffff;border:2px solid #e2e8f0;border-radius:16px;padding:18px 20px;box-shadow:0 3px 10px rgba(15,23,42,0.06);}' +
        '.photo-card{border-color:#93c5fd;}' +
        '.good-card{border-color:#fbbf24;background:#fffdf5;}' +
        '.refl-card{border-color:#34d399;background:#f0fdf4;}' +
        '.sec-h{margin:0 0 12px;font-size:clamp(18px,2.2vw,22px);font-weight:900;color:#0f172a;border-bottom:2px dashed #e2e8f0;padding-bottom:6px;}' +
        '.photo-wrap{text-align:center;background:#f8fafc;border-radius:12px;padding:8px;border:1.5px solid #cbd5e1;}' +
        '.photo-wrap img{max-width:100%;max-height:540px;object-fit:contain;border-radius:8px;display:block;margin:0 auto;}' +
        '.no-img-box{padding:18px;border-radius:12px;background:#f8fafc;border:1.5px dashed #94a3b8;font-size:17px;color:#334155;}' +
        '.good-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;}' +
        '.good-item{background:#ffffff;border:2px solid #fde68a;border-left:7px solid #f59e0b;border-radius:12px;padding:12px 15px;}' +
        '.good-rank{font-size:14px;font-weight:900;color:#b45309;margin-bottom:4px;}' +
        '.good-text{font-size:clamp(17px,2vw,19.5px);font-weight:700;color:#1e293b;line-height:1.75;}' +
        '.ex-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;}' +
        '@media(max-width:760px){.ex-grid{grid-template-columns:1fr;}}' +
        '.ex-box{background:#ffffff;border:2px solid #6ee7b7;border-radius:13px;padding:14px 16px;}' +
        '.ex-badge{display:inline-block;padding:3px 11px;border-radius:999px;font-size:13.5px;font-weight:900;background:#10b981;color:#ffffff;margin-bottom:8px;}' +
        '.ex-badge.alt{background:#0284c7;}' +
        '.ex-body{font-size:clamp(17px,2vw,19px);font-weight:700;color:#0f172a;line-height:1.8;}' +
        '.tpl-wrap{background:#ffffff;border:2px dashed #34d399;border-radius:13px;padding:13px 16px;margin-bottom:12px;}' +
        '.tpl-title{font-size:15.5px;font-weight:900;color:#047857;margin-bottom:8px;}' +
        '.tpl-row{margin-bottom:8px;}' +
        '.tpl-row:last-child{margin-bottom:0;}' +
        '.tpl-step{font-size:14px;font-weight:900;color:#0f766e;}' +
        '.tpl-prompt{font-size:17px;font-weight:700;color:#1e293b;padding-left:8px;}' +
        '.why-box{background:#ecfeff;border:1.5px solid #67e8f9;border-radius:12px;padding:12px 15px;font-size:16px;font-weight:700;color:#155e75;}' +
        '.guardian-card{margin-top:16px;border-color:#f59e0b;background:#fffbeb;}' +
        '.guardian-grid{display:grid;grid-template-columns:1fr 240px;gap:12px;align-items:stretch;}' +
        '@media(max-width:720px){.guardian-grid{grid-template-columns:1fr;}}' +
        '.guardian-hint{background:#ffffff;border:1.5px solid #fcd34d;border-radius:11px;padding:11px 14px;font-size:16px;font-weight:700;color:#78350f;line-height:1.7;}' +
        '.guardian-sign{background:#ffffff;border:2px dashed #f59e0b;border-radius:11px;padding:10px 12px;display:flex;flex-direction:column;justify-content:space-between;min-height:76px;font-size:13.5px;font-weight:800;color:#92400e;}' +
        '.teacher-card{margin-top:14px;border-color:#3b82f6;background:#eff6ff;}' +
        '.teacher-body{background:#ffffff;border:1.5px solid #93c5fd;border-radius:11px;padding:11px 14px;font-size:15px;font-weight:700;color:#1e3a8a;line-height:1.65;}' +
        '@media print{body{background:#fff;padding:5mm;}.actions{display:none!important;}.card,.topbar{box-shadow:none;break-inside:avoid;}.grid-top{grid-template-columns:38% 1fr;gap:10px;}.photo-wrap img{max-height:105mm;}.guardian-card,.teacher-card{margin-top:8px;padding:10px 12px;}}' +
      '</style>' + headEnd +
      '<body><div class="wrap">' +
        '<header class="topbar">' +
          '<div><h1 class="title">' + escSimpleP147(d.title) + '</h1><div class="sub">' + escSimpleP147(d.subtitle) + '</div></div>' +
          '<div class="actions">' +
            '<button type="button" class="btn btn-speak" id="p147-btn-speak">🔊 声でよみあげる</button>' +
            '<button type="button" class="btn btn-print" id="p147-btn-print">🖨️ 印刷する</button>' +
            '<button type="button" class="btn btn-close" id="p147-btn-close">✕ このタブをとじる</button>' +
          '</div>' +
        '</header>' +
        '<div class="grid-top">' +
          imgBlock +
          '<section class="card good-card">' +
            '<h2 class="sec-h">' + escSimpleP147(isLow ? "🌟 きょうの よかったところ（よかったじゅん）" : "🌟 今日のよかったところ（よかった順に " + (d.goodPoints || []).length + "つ）") + '</h2>' +
            '<ol class="good-list">' + goodHtml + '</ol>' +
          '</section>' +
        '</div>' +
        '<section class="card refl-card">' +
          '<h2 class="sec-h">' + escSimpleP147(isLow ? "✍️ この べんきょうの「ふりかえり」かきかたれい" : "✍️ この家庭学習の「振り返り」書き方アドバイス") + '</h2>' +
          '<div class="ex-grid">' +
            '<div class="ex-box"><span class="ex-badge">' + escSimpleP147(isLow ? "まずは ここから！（みじかめ例）" : "まずはここから！（そのまま書ける例）") + '</span><div class="ex-body">' + escSimpleP147(rg.shortExample || "") + '</div></div>' +
            '<div class="ex-box"><span class="ex-badge alt">' + escSimpleP147(isLow ? "もうすこし かけるとき（ステップアップ例）" : "もう一歩レベルアップ例") + '</span><div class="ex-body">' + escSimpleP147(rg.stepUpExample || "") + '</div></div>' +
          '</div>' +
          '<div class="tpl-wrap">' +
            '<div class="tpl-title">' + escSimpleP147(isLow ? "🧩 じぶんの ことばに する ヒント（あなうめ）" : "🧩 自分の言葉で振り返るための3ステップ（穴うめヒント）") + '</div>' +
            tplHtml +
          '</div>' +
          '<div class="why-box">💡 <strong>' + escSimpleP147(isLow ? "どうして ふりかえりを かくと いいの？：" : "どうして振り返りを書くと自分の力になるの？（メタ認知・価値づけ）：") + '</strong>' + escSimpleP147(rg.valueWhy || "") + '</div>' +
        '</section>' +
        (d.guardianGuide && d.guardianGuide.hint
          ? (
              '<section class="card guardian-card" data-p166-simple-section="family">' +
                '<h2 class="sec-h">' + escSimpleP147(isLow ? "🏠 おうちの 人への ひとこと・サイン" : "🏠 保護者・おうちの方への声かけヒント＆確認欄") + '</h2>' +
                '<div class="guardian-grid">' +
                  '<div class="guardian-hint">💬 ' + escSimpleP147(d.guardianGuide.hint) + '</div>' +
                  '<div class="guardian-sign"><span>' + escSimpleP147(d.guardianGuide.signLabel || "保護者サイン・ひと言") + '</span><span style="text-align:right;color:#94a3b8;">日付： ／  印・サイン</span></div>' +
                '</div>' +
              '</section>'
            )
          : '') +
        (d.teacherGuide && d.teacherGuide.note && !isHomeStudyStandaloneP166()
          ? (
              '<section class="card teacher-card" data-p166-simple-section="teacher">' +
                '<h2 class="sec-h">🏫 教員・学校提出向け 到達規準＆指導メモ</h2>' +
                '<div class="teacher-body">' + escSimpleP147(d.teacherGuide.note) + '</div>' +
              '</section>'
            )
          : '') +
      '</div>' +
      scriptOpen +
        '(function(){' +
          'var txt=' + speechPayload + ';' +
          'var sb=document.getElementById("p147-btn-speak");' +
          'if(sb){sb.onclick=function(){try{if(!window.speechSynthesis)return;if(window.speechSynthesis.speaking){window.speechSynthesis.cancel();sb.textContent="🔊 声でよみあげる";return;}var u=new SpeechSynthesisUtterance(txt);u.lang="ja-JP";u.rate=0.95;u.onend=function(){sb.textContent="🔊 声でよみあげる";};sb.textContent="⏹️ よみあげをとめる";window.speechSynthesis.speak(u);}catch (e) { void e; }};}' +
          'var pb=document.getElementById("p147-btn-print");if(pb){pb.onclick=function(){window.print();};}' +
          'var cb=document.getElementById("p147-btn-close");if(cb){cb.onclick=function(){window.close();};}' +
        '})();' +
      scriptEnd +
      bodyEnd + htmlEnd
    );
  }

  function showSimpleSummaryOverlayFallback(data, html, hostWin) {
    try {
      var w = hostWin || window;
      var doc = (w && w.document) || document;
      if (!doc || !doc.body) return false;
      var old = doc.getElementById("sl-p148-simple-overlay");
      if (old) old.remove();
      var ov = doc.createElement("div");
      ov.id = "sl-p148-simple-overlay";
      ov.setAttribute("data-sl-p135-own", "1");
      ov.style.cssText = "position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,0.82);display:flex;flex-direction:column;padding:12px;";
      var bar = doc.createElement("div");
      bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#1e293b;border:2px solid #f59e0b;border-radius:12px 12px 0 0;color:#fef3c7;font-weight:900;font-size:15px;";
      v14p2SetSafeHtml(bar, '<span>✨ かんたんまとめ（ポップアップ制限のためこの画面に表示しています）</span><div style="display:flex;gap:8px;"><button type="button" data-p148-ov-tab="1" style="padding:6px 12px;border-radius:8px;border:1.5px solid #fde047;background:#d97706;color:#0f172a;font-weight:900;cursor:pointer;">↗ 別タブで開く</button><button type="button" data-p148-ov-close="1" style="padding:6px 14px;border-radius:8px;border:1.5px solid #cbd5e1;background:#334155;color:#fff;font-weight:900;cursor:pointer;">✕ とじる</button></div>');
      var ifr = doc.createElement("iframe");
      ifr.style.cssText = "flex:1;width:100%;border:2px solid #f59e0b;border-top:none;border-radius:0 0 12px 12px;background:#fffbeb;";
      ifr.setAttribute("sandbox", "allow-scripts allow-modals");
      ifr.setAttribute("srcdoc", html);
      ov.appendChild(bar);
      ov.appendChild(ifr);
      doc.body.appendChild(ov);
      var cBtn = bar.querySelector("[data-p148-ov-close='1']");
      if (cBtn) cBtn.onclick = function () { ov.remove(); };
      var tBtn = bar.querySelector("[data-p148-ov-tab='1']");
      if (tBtn) {
        tBtn.onclick = function () {
          try {
            var b = new Blob([html], { type: "text/html;charset=utf-8" });
            var u = URL.createObjectURL(b);
            var w2 = w.open(u, "_blank", "noopener,noreferrer");
            if (w2) { try { w2.opener = null; w2.focus(); } catch (_) { void _; } ov.remove(); }
            setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) { void _; } }, 60000);
          } catch (_) { void _; }
        };
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function openSimpleSummaryTab(ctx, targetWin) {
    var data = buildSimpleSummaryData(ctx);
    var html = buildSimpleSummaryTabHtml(data);
    var hostWin = targetWin || (typeof window !== "undefined" ? window : null);
    var win = null;
    // 1) クリック発生元のウィンドウ（別タブ内の場合はそのタブの window）から開く
    var _v24Tab = typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense;
    if (_v24Tab && typeof _v24Tab.openSafePrintWindow === "function") {
      win = _v24Tab.openSafePrintWindow(html, { hostWin: hostWin, allowScript: true, focus: true }); // Phase 156: 音声読み上げ用<script>のみ正当許可
      if (win) return { ok: true, mode: "tab", data: data };
    } else if (hostWin && typeof hostWin.open === "function") {
      try { win = hostWin.open("", "_blank"); } catch (_) { win = null; }
      try { if (win) win.opener = null; } catch (_) { void _; } // Phase 153
      if (win && win.document) {
        try {
          win.document.open();
          win.document.write(html);
          win.document.close();
          try { win.opener = null; win.focus(); } catch (_) { void _; }
          return { ok: true, mode: "tab", data: data };
        } catch (_) { void _; }
      }
    }
    // 2) Blob URL で別タブを試行（クリック元ウィンドウ優先）
    try {
      if (typeof Blob !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        var blob = new Blob([html], { type: "text/html;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var wBlob = null;
        try { if (hostWin && typeof hostWin.open === "function") wBlob = hostWin.open(url, "_blank"); } catch (_) { void _; }
        if (wBlob) {
          try { wBlob.opener = null; } catch (_) { void _; } // Phase 153
          try { wBlob.focus(); } catch (_) { void _; }
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) { void _; } }, 60000);
          return { ok: true, mode: "blob_tab", data: data };
        }
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) { void _; } }, 10000);
      }
    } catch (_) { void _; }
    // 3) 端末ポリシー等でポップアップ完全禁止の場合でも確実に表示するオーバーレイフォールバック
    if (showSimpleSummaryOverlayFallback(data, html, hostWin)) {
      return { ok: true, mode: "overlay", data: data };
    }
    return { ok: false, mode: "blocked", data: data };
  }

  window.SL = window.SL || {};
  window.SL.V14SimpleSummary = {
    buildSimpleSummaryData: buildSimpleSummaryData,
    buildSimpleSummaryTabHtml: buildSimpleSummaryTabHtml,
    openSimpleSummaryTab: openSimpleSummaryTab,
    getSubjectLens: getSubjectLens,
    isHomeStudyStandaloneP166: isHomeStudyStandaloneP166,
    resolveAudienceModeP166: resolveAudienceModeP166,
    buildGradeSubjectGuidesP166: buildGradeSubjectGuidesP166,
    buildSevenItemsP200: buildSevenItems
  };

  function renderSrlSuite(root) {
    if (!root) return;
    var extracted = extractLegacySignals(root);
    if (extracted.legacyCards.length < 2 && !extracted.fromCache) {
      purgeLegacyFeedbackNodes(root);
      return;
    }

    var sig = extracted.signals;
    var gradeInfo = detectGradeTier(root);
    var subject = detectSubject(root);
    var learnType = root.getAttribute("data-sl-p135-type") || detectLearningType(sig, root);
    root.setAttribute("data-sl-p135-resolved-type", learnType);
    var hist = loadHistory();

    var curEntForNo = getEntryContextForRoot(root);
    var curSerialNo = 0;
    if (curEntForNo) {
      curSerialNo = Number(curEntForNo.serialNo) || Number(curEntForNo.evalResult && curEntForNo.evalResult._v23SerialNo) || 0;
    }
    if (!curSerialNo && root) {
      var serBadge = root.querySelector && root.querySelector(".v23-p137-serial-badge");
      var serTxt = serBadge ? (serBadge.textContent || "") : ((root.textContent || "").slice(0, 260));
      var serM = serTxt.match(/NO\s*(\d+)/i);
      if (serM) curSerialNo = Number(serM[1]) || 0;
    }
    if (!curSerialNo) {
      try {
        var rawSer = localStorage.getItem("sl_v23_home_study_serial_counter_v1");
        var parsedSer = parseInt(rawSer, 10);
        if (isFinite(parsedSer) && parsedSer > 0) curSerialNo = parsedSer;
      } catch (_) { void _; }
      if (!curSerialNo) curSerialNo = (hist.records ? hist.records.length : 0) + 1;
    }

    var recSig = [curSerialNo, subject, sig.d1, sig.d2, sig.d3, sig.d4, sig.d5].join(":");
    if (root.getAttribute("data-sl-p135-logged") !== recSig) {
      root.setAttribute("data-sl-p135-logged", recSig);
      if (sig.d4 >= 140) hist.maruCount = (hist.maruCount || 0) + 1;
      var newRecObj = {
        serialNo: curSerialNo,
        at: new Date().toISOString().slice(0, 10),
        subject: subject || "未選択",
        total: sig.d1 + sig.d2 + sig.d3 + sig.d4 + sig.d5,
        nextStep: sig.d5 > 0 ? "振り返り・改善メモあり" : "やり方の原因を1文書く"
      };
      var sameIdx = -1;
      for (var ri = hist.records.length - 1; ri >= 0; ri--) {
        if (curSerialNo > 0 && Number(hist.records[ri] && hist.records[ri].serialNo) === curSerialNo) {
          sameIdx = ri;
          break;
        }
      }
      if (sameIdx >= 0) hist.records[sameIdx] = newRecObj;
      else hist.records.push(newRecObj);
      if (hist.records.length > 100) hist.records = hist.records.slice(-100);
      saveHistory(hist);
    }

    var isPageSheet = !!(root.classList && root.classList.contains("v23-p132-page-sheet"));
    var topImgSrc = isPageSheet ? "" : resolveFirstAttachmentSrc();
    var p201PageCtx = (function () {
      var ent = curEntForNo || null;
      var m = (ent && (ent.imageMetrics || (ent.evalResult && ent.evalResult._metrics))) || null;
      var pno = Number(ent && (ent.pageNo || (ent.evalResult && ent.evalResult._pageNo))) || 0;
      var tot = Number(ent && (ent.totalPages || (ent.evalResult && ent.evalResult._totalPages))) || 1;
      var pTxt = ent ? [ent.extractedText || "", ent.ocrText || "", (ent.evalResult && ent.evalResult._pageText) || ""].filter(Boolean).join(" ") : "";
      var prevM = null;
      try {
        var v23m = window.SL && window.SL.V23HomeStudyMultiPageReportPdf;
        var bPgs2 = v23m && v23m.state && v23m.state.lastBundle && v23m.state.lastBundle.pages;
        if (pno >= 2 && Array.isArray(bPgs2)) {
          for (var pi2 = 0; pi2 < bPgs2.length; pi2++) {
            if (Number(bPgs2[pi2] && bPgs2[pi2].pageNo) === pno - 1) {
              prevM = bPgs2[pi2].imageMetrics || (bPgs2[pi2].evalResult && bPgs2[pi2].evalResult._metrics) || null;
              break;
            }
          }
        }
      } catch (_) { void _; }
      return { pageNo: pno, totalPages: tot, serialNo: curSerialNo, metrics: m, prevMetrics: prevM, pageText: pTxt };
    })();
    var p201MSig = p201PageCtx.metrics
      ? [p201PageCtx.pageNo, p201PageCtx.serialNo, Math.round(p201PageCtx.metrics.inkRatio || 0), p201PageCtx.metrics.colorTypes || 0, Math.round((p201PageCtx.metrics.redRatio || 0) * 10), Math.round(p201PageCtx.metrics.topInkRatio || 0), Math.round(p201PageCtx.metrics.bottomInkRatio || 0), p201PageCtx.metrics.edgeScore || 0].join(",")
      : ("p" + p201PageCtx.pageNo + "_s" + p201PageCtx.serialNo);
    var renderKey = [gradeInfo.tier, gradeInfo.month || 0, subject, learnType, recSig, hist.maruCount, topImgSrc ? "img1" : "img0", p201MSig, "p201a"].join("|");
    var existingWrap = null;
    var wraps = root.querySelectorAll(".sl-p135-srl-wrap");
    for (var w = 0; w < wraps.length; w++) {
      if (isBelongingToRoot(wraps[w], root)) { existingWrap = wraps[w]; break; }
    }

    if (existingWrap && existingWrap.getAttribute("data-sl-p135-key") === renderKey && extracted.legacyCards.length === 0) {
      purgeLegacyFeedbackNodes(root);
      return;
    }

    var legacyGridParent = extracted.legacyCards.length ? extracted.legacyCards[0].parentElement : null;

    var rankAnchor = null;
    var evBoxes = root.querySelectorAll(".v14-pk-ev-box");
    for (var bi = 0; bi < evBoxes.length; bi++) {
      var bx = evBoxes[bi];
      if (bx.closest("[data-sl-p135-own='1']") || !isBelongingToRoot(bx, root)) continue;
      rankAnchor = bx;
      break;
    }
    if (!rankAnchor) {
      var candidates = root.querySelectorAll("div,section");
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        if (el.id === "v14-p74-popup-body" || el.id === "v14-p75-inline-result-wrap") continue;
        if (el.classList && (el.classList.contains("v23-p131-multipage-report") || el.classList.contains("v23-p132-page-sheet") || el.classList.contains("v23-p132-split-view"))) continue;
        if (el.closest("[data-sl-p135-own='1']") || !isBelongingToRoot(el, root)) continue;
        var t = el.textContent || "";
        if (t.indexOf("ランク") !== -1 && (countLegacyDomains(t) >= 2 || el.querySelector(".sl-p135-srl-wrap")) && t.indexOf("家庭学習の内容（概要）") === -1) {
          rankAnchor = el;
          break;
        }
      }
    }

    if (!existingWrap) {
      existingWrap = document.createElement("div");
      existingWrap.className = "sl-p135-srl-wrap";
      existingWrap.setAttribute("data-sl-p135-own", "1");
      if (legacyGridParent && legacyGridParent.parentElement) {
        legacyGridParent.parentElement.insertBefore(existingWrap, legacyGridParent);
      } else if (rankAnchor) {
        rankAnchor.appendChild(existingWrap);
      } else {
        root.appendChild(existingWrap);
      }
    }

    if (legacyGridParent && legacyGridParent !== root && !legacyGridParent.querySelector("[data-sl-p135-own='1']")) {
      legacyGridParent.remove();
    } else {
      extracted.legacyCards.forEach(function(c) {
        if (c && c.parentElement) c.remove();
      });
    }

    root.querySelectorAll(".sl-p135-left-col,[data-sl-p135-left-meta='1']").forEach(function(el) {
      if (isBelongingToRoot(el, root) && el.parentElement) el.remove();
    });

    function resolveSafeZoomSrc(imgEl, fallbackUrl) {
      try {
        if (imgEl && imgEl.getAttribute) {
          var pnoAttr = imgEl.getAttribute("data-p132-shot-img") || imgEl.getAttribute("data-v23-shot-pno");
          var v23 = window.SL && window.SL.V23HomeStudyMultiPageReportPdf;
          var b = v23 && v23.state && v23.state.lastBundle;
          if (pnoAttr && b && Array.isArray(b.pages)) {
            var hit = b.pages.filter(function (e) { return String(e.pageNo) === String(pnoAttr); })[0];
            if (hit && hit.dataUrl && /^data:image\//.test(hit.dataUrl)) return hit.dataUrl;
          }
          var rawAttr = imgEl.getAttribute("data-orig-dataurl");
          if (rawAttr && /^data:image\//.test(rawAttr)) return rawAttr;
        }
        var curSrc = (imgEl && (imgEl.currentSrc || imgEl.src)) || fallbackUrl || "";
        if (/^data:image\//.test(curSrc)) return curSrc;
        // blob: URL は別タブで失効・参照失敗しやすいため、描画済み img から canvas 変換して確実な dataURL 化
        if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          var zDoc0 = (imgEl.ownerDocument || document);
          var cv = zDoc0.createElement("canvas");
          cv.width = imgEl.naturalWidth;
          cv.height = imgEl.naturalHeight;
          var cx = cv.getContext("2d");
          if (cx) {
            cx.drawImage(imgEl, 0, 0);
            var durl = cv.toDataURL("image/jpeg", 0.92);
            if (durl && durl.length > 64) return durl;
          }
        }
        return curSrc;
      } catch (_) {
        return (imgEl && imgEl.src) || fallbackUrl || "";
      }
    }

    function openImgZoom(srcUrl, altTxt, imgEl) {
      var safeSrc = resolveSafeZoomSrc(imgEl, srcUrl);
      if (!safeSrc) return;
      var zDoc = (imgEl && imgEl.ownerDocument) || (root && root.ownerDocument) || document;
      var old = zDoc.getElementById("sl-p135-img-zoom-ov");
      if (old) old.remove();
      var ov = zDoc.createElement("div");
      ov.id = "sl-p135-img-zoom-ov";
      ov.setAttribute("data-sl-p135-own", "1");
      v14p2SetSafeHtml(ov, '<div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;color:#e0f2fe;font-size:11.5pt;font-weight:800;">' +
          '<span>🔍 添付資料 拡大表示（画面クリックで閉じる）</span>' +
          '<button type="button" data-sl-zoom-close="1" style="padding:5px 14px;border-radius:8px;border:1.5px solid #93c5fd;background:#1e3a8a;color:#fff;font-size:10.5pt;font-weight:900;cursor:pointer;">← 戻る（閉じる）</button>' +
        '<' + '/div><img alt="拡大画像" style="max-width:95vw;max-height:86vh;object-fit:contain;border-radius:8px;background:#fff;border:2px solid #38bdf8;">');
      var im = ov.querySelector("img");
      im.alt = altTxt || "添付資料";
      im.onerror = function () {
        if (imgEl && imgEl.src && im.src !== imgEl.src) im.src = imgEl.src;
      };
      im.src = safeSrc;
      ov.addEventListener("click", function() { ov.remove(); });
      if (zDoc.body) zDoc.body.appendChild(ov);
    }

    function bindImgZoom(imgEl) {
      if (!imgEl || imgEl.dataset.slP135ZoomBound === "1") return;
      imgEl.dataset.slP135ZoomBound = "1";
      imgEl.title = "クリックで拡大表示";
      imgEl.addEventListener("click", function(ev) {
        ev.stopPropagation();
        openImgZoom(imgEl.src, imgEl.alt, imgEl);
      });
    }

    var metaCard = null;
    var subjSels = root.querySelectorAll(".v14-p132n-main-subj-select");
    for (var si = 0; si < subjSels.length; si++) {
      if (!isBelongingToRoot(subjSels[si], root)) continue;
      var sRow = subjSels[si].parentElement;
      if (sRow && sRow.parentElement && isBelongingToRoot(sRow.parentElement, root)) {
        if ((sRow.parentElement.textContent || "").indexOf("作成日時") !== -1) {
          metaCard = sRow.parentElement;
          break;
        }
      }
    }

    var topBand = null;
    root.querySelectorAll(".sl-p135-top-band").forEach(function(el) {
      if (isBelongingToRoot(el, root) && !topBand) topBand = el;
    });
    if (!topBand && (metaCard || rankAnchor)) {
      var anchorTarget = metaCard || rankAnchor;
      if (anchorTarget && anchorTarget.parentElement) {
        topBand = document.createElement("div");
        topBand.className = "sl-p135-top-band";
        var photoSlot = document.createElement("div");
        photoSlot.className = "sl-p135-top-band-photo";
        var rightSlot = document.createElement("div");
        rightSlot.className = "sl-p135-top-band-right";
        topBand.appendChild(photoSlot);
        topBand.appendChild(rightSlot);
        anchorTarget.parentElement.insertBefore(topBand, anchorTarget);
      }
    }

    var heroTypeEl = null;
    if (topBand) {
      var photoSlot = topBand.querySelector(".sl-p135-top-band-photo");
      var rightSlot = topBand.querySelector(".sl-p135-top-band-right");

      var nativeThumb = null;
      root.querySelectorAll(".v23-p132-thumb").forEach(function(el) {
        if (isBelongingToRoot(el, root) && !nativeThumb) nativeThumb = el;
      });
      var customThumb = null;
      root.querySelectorAll(".sl-p135-top-thumb").forEach(function(el) {
        if (isBelongingToRoot(el, root) && !customThumb) customThumb = el;
      });

      if (nativeThumb) {
        if (customThumb && customThumb.parentElement) customThumb.remove();
        if (nativeThumb.parentElement !== photoSlot) photoSlot.appendChild(nativeThumb);
        var nImg = nativeThumb.querySelector("img");
        if (nImg) bindImgZoom(nImg);
        photoSlot.style.removeProperty("display");
      } else if (!isPageSheet && topImgSrc) {
        if (!customThumb) {
          customThumb = document.createElement("div");
          customThumb.className = "sl-p135-top-thumb";
          customThumb.setAttribute("data-sl-p135-own", "1");
          v14p2SetSafeHtml(customThumb, '<div class="sl-p135-top-thumb-title">📎 添付資料 P1（クリックで拡大）</div><img alt="P1">');
        }
        if (customThumb.parentElement !== photoSlot) photoSlot.appendChild(customThumb);
        var cImg = customThumb.querySelector("img");
        if (cImg) {
          if (cImg.src !== topImgSrc) cImg.src = topImgSrc;
          bindImgZoom(cImg);
        }
        photoSlot.style.removeProperty("display");
      } else {
        if (customThumb && customThumb.parentElement) customThumb.remove();
        photoSlot.style.setProperty("display", "none", "important");
      }

      if (metaCard) {
        metaCard.classList.add("sl-p135-meta-compact");
        if (metaCard.parentElement !== rightSlot) {
          rightSlot.insertBefore(metaCard, rightSlot.firstChild);
        }
      }

      heroTypeEl = rightSlot.querySelector(".sl-p135-hero-type");
      if (!heroTypeEl) {
        heroTypeEl = document.createElement("div");
        heroTypeEl.className = "sl-p135-hero-type";
        heroTypeEl.setAttribute("data-sl-p135-own", "1");
        rightSlot.appendChild(heroTypeEl);
      }
    }

    if (rankAnchor && rankAnchor.parentElement) {
      var sib = rankAnchor.nextElementSibling;
      while (sib) {
        var nextSib = sib.nextElementSibling;
        var stxt = sib.textContent || "";
        if (!sib.classList.contains("sl-p135-collapsed") &&
            !sib.classList.contains("v23-p131-multipage-report") &&
            /出力・履歴などを見るツール/.test(stxt) &&
            stxt.indexOf("ページ表示中") === -1) {
          var det = document.createElement("details");
          det.className = "sl-p135-collapsed";
          det.setAttribute("data-sl-p135-own", "1");
          var sum = document.createElement("summary");
          sum.textContent = "▶ 出力・履歴などを見るツール（タップで展開）";
          det.appendChild(sum);
          sib.parentElement.insertBefore(det, sib);
          det.appendChild(sib);
        }
        sib = nextSib;
      }
    }

    purgeLegacyFeedbackNodes(root);

    var built = buildSevenItems(sig, learnType, subject, gradeInfo, hist, p201PageCtx);
    var baton = buildTeacherBaton(sig, learnType, subject, gradeInfo, hist);

    existingWrap.setAttribute("data-sl-p135-key", renderKey);

    var prevRec = null;
    var prevNo = 0;
    for (var pi = hist.records.length - 1; pi >= 0; pi--) {
      var candRec = hist.records[pi];
      if (!candRec) continue;
      var candNo = Number(candRec.serialNo) || 0;
      if (curSerialNo > 0 && candNo > 0) {
        if (candNo < curSerialNo) {
          if (!prevRec || candNo > prevNo) { prevRec = candRec; prevNo = candNo; }
        }
      } else if (pi < hist.records.length - 1 && !prevRec) {
        prevRec = candRec;
        prevNo = candNo || (curSerialNo > 1 ? (curSerialNo - 1) : (pi + 1));
      }
    }
    // 同バンドル内の直前ページ（例: NO320 なら NO319）がより近い場合はそちらを比較元にする
    try {
      var v23b = window.SL && window.SL.V23HomeStudyMultiPageReportPdf;
      var bPgs = v23b && v23b.state && v23b.state.lastBundle && v23b.state.lastBundle.pages;
      if (curSerialNo > 1 && Array.isArray(bPgs)) {
        for (var bi = 0; bi < bPgs.length; bi++) {
          var bp = bPgs[bi];
          var bNo = Number(bp && (bp.serialNo || (bp.evalResult && bp.evalResult._v23SerialNo))) || 0;
          if (bNo > 0 && bNo < curSerialNo && bNo > prevNo) {
            var bTot = Number(bp.evalResult && bp.evalResult.domain5Total) || Number(bp.evalResult && bp.evalResult.rank) || 0;
            prevRec = { serialNo: bNo, total: bTot };
            prevNo = bNo;
          }
        }
      }
    } catch (_) { void _; }
    if (prevRec && !prevNo) {
      prevNo = curSerialNo > 1 ? (curSerialNo - 1) : Math.max(1, hist.records.length - 1);
    }
    var prevTotal = prevRec ? Number(prevRec.total) : null;
    var curTotal = sig.d1 + sig.d2 + sig.d3 + sig.d4 + sig.d5;
    var _fStu = function (s) { return filterStudentText(s, gradeInfo); };
    var growthMsg = (prevTotal !== null && prevNo > 0)
      ? ("📈 前の自分（NO" + prevNo + "）と比べて：" + _fStu("続けて取り組めていてすごいよ！（" + (curTotal >= prevTotal ? "前よりさらにしっかり書けているよ！" : "今回はべつの学び方にチャレンジできたね。毎日の積み上げが力になっているよ！") + " これまで " + hist.records.length + " 回目）") + '<span class="sl-p139-phase-ref">〔教員：個人内評価・継続ログ〕</span>')
      : ("🌱 前の自分（NO" + Math.max(1, curSerialNo) + "）と比べて：" + _fStu("今日の取り組みを1回目（NO" + Math.max(1, curSerialNo) + "）として記録したよ。次からは前の自分（NO" + Math.max(1, curSerialNo) + "）と比べた成長を伝えるね！") + '<span class="sl-p139-phase-ref">〔教員：個人内評価の基準記録〕</span>');

    function renderSingleCard(it, isWide) {
      var refTag = it.teacherRef ? ('<span class="sl-p139-teacher-ref">📘 ' + it.teacherRef + '</span>') : '';
      var secs = Array.isArray(it.sections) && it.sections.length ? it.sections : [
        { tone: "fact", label: built.labels[0], body: it.basis },
        { tone: "keep", label: built.labels[2], body: it.keep },
        { tone: "next", label: built.labels[3], body: it.next }
      ];
      var bodyHtml = secs.map(function (sc) {
        var tn = sc.tone || "fact";
        return '<div class="sl-p135-sec sl-p200-t-' + tn + '" data-p200-sec="1">' +
          '<span class="sl-p135-lbl sl-p200-lbl-' + tn + '">' + sc.label + '</span>' +
          '<div class="sl-p200-sec-body">' + sc.body + '</div>' +
        '</div>';
      }).join("");
      var cntChip = '<span class="sl-p200-cnt-chip">' + _fStu(secs.length + "つの視点") + '</span>';
      if (!it.isFocus) {
        return '<div class="sl-p135-card is-rest" data-p200-item="' + it.id + '" data-p200-sec-cnt="' + secs.length + '">' +
          '<div class="sl-p135-card-top">' +
            '<div><span class="sl-p135-card-name">' + it.title + cntChip + '</span>' + refTag + '</div>' +
            '<span class="sl-p135-badge sl-p135-b-rest">' + _fStu("きょうは べつの力が主役") + '<span class="sl-p139-badge-sub">教員：本取組の焦点外（減点なし）</span></span>' +
          '</div>' +
          bodyHtml +
        '</div>';
      }
      var wideCls = isWide ? ('sl-p135-wide-body' + (secs.length === 3 ? ' sl-p200-cols-3' : '')) : '';
      return '<div class="sl-p135-card" data-p200-item="' + it.id + '" data-p200-sec-cnt="' + secs.length + '">' +
        '<div class="sl-p135-card-top">' +
          '<div><span class="sl-p135-card-name">' + it.title + cntChip + '</span>' + refTag + '</div>' +
          '<span class="sl-p135-badge sl-p135-b-lv">' + it.stage.name + (it.stage.teacherRef ? ('<span class="sl-p139-badge-sub">' + it.stage.teacherRef + '</span>') : '') + '</span>' +
        '</div>' +
        (isWide ? ('<div class="' + wideCls + '">' + bodyHtml + '</div>') : bodyHtml) +
      '</div>';
    }

    function renderPhaseCards(phaseKey) {
      return built.items.filter(function(it){ return it.phase === phaseKey; }).map(function(it){ return renderSingleCard(it, false); }).join("");
    }

    var item1 = built.items.find(function(it){ return it.id === 1; });

    var typeHtml =
      '<div class="sl-p135-hero-type-row">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<span class="sl-p135-card-name">🧭 今日の学習タイプ</span>' +
          '<div class="sl-p135-type-btns">' +
            '<button type="button" class="sl-p135-type-btn' + (learnType === "drill" ? " is-active" : "") + '" data-p135-set-type="drill">基礎トレーニング型</button>' +
            '<button type="button" class="sl-p135-type-btn' + (learnType === "review" ? " is-active" : "") + '" data-p135-set-type="review">授業復習・まとめ型</button>' +
            '<button type="button" class="sl-p135-type-btn' + (learnType === "inquiry" ? " is-active" : "") + '" data-p135-set-type="inquiry">探究・自主学習2型</button>' +
          '</div>' +
        '</div>' +
        '<span style="font-size:9.5pt;color:#94a3b8;">' + gradeInfo.label + '／' + (subject || "教科自動") + '</span>' +
      '</div>' +
      '<div class="sl-p135-growth-banner">' + growthMsg + '</div>' +
      '<div class="sl-p147-simple-bar" data-sl-p135-own="1" style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:7px 11px;border-radius:10px;background:rgba(254,243,199,0.14);border:1.5px solid rgba(251,191,36,0.7);">' +
        '<span style="font-size:9.5pt;color:#fef3c7;font-weight:700;">' + _fStu("💡 よかったところ3〜5文と、ふりかえりの書き方例だけをスッキリ見たいとき") + '</span>' +
        '<button type="button" class="sl-p147-simple-btn" data-p147-simple-open="1" style="padding:7px 14px;border-radius:9px;border:2px solid #fde047;background:linear-gradient(135deg,#f59e0b,#d97706);color:#0f172a;font-size:10.5pt;font-weight:900;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.28);">✨ かんたんまとめ（別タブで開く）</button>' +
      '</div>';

    if (heroTypeEl) {
      v14p2SetSafeHtml(heroTypeEl, typeHtml);
    }

    var overallCheerHtml = (built.overallCheer && built.overallCheer.body)
      ? ('<div class="sl-p200-overall-cheer" data-p200-overall-cheer="1">' +
          '<div class="sl-p200-overall-cheer-ttl"><span>' + built.overallCheer.title + '</span><span class="sl-p139-phase-ref" style="margin:0 !important;">〔全体1枠：学習全体の粘り強さ・姿勢への承認／' + gradeInfo.label + '・' + (gradeInfo.month || "") + '月基準〕</span></div>' +
          '<div class="sl-p200-overall-cheer-body">' + built.overallCheer.body + '</div>' +
        '</div>')
      : "";
    v14p2SetSafeHtml(existingWrap, (!heroTypeEl ? ('<div class="sl-p135-hero-type">' + typeHtml + '</div>') : "") +
      overallCheerHtml +
      '<div class="sl-p135-phase-hdr sl-p199-ph-before">' + _fStu("【学ぶまえ】めあてと計画を立てる（①）") + '<span class="sl-p139-phase-ref">〔国：指導と評価の一体化「自らの学習を調整（見通し）」・中教審「自己調整学習：予見」／県：家庭学習のスタンダード〕</span></div>' +
      (item1 ? renderSingleCard(item1, true) : "") +
      '<div class="sl-p135-phase-hdr sl-p199-ph-during">' + _fStu("【学ぶとき】基礎をかためて、工夫して考える（②〜⑤）") + '<span class="sl-p139-phase-ref">〔国：学習指導要領「知識・技能」「思考・判断・表現」「教科の見方・考え方」／県：岡山型学習指導のスタンダード〕</span></div>' +
      '<div class="sl-p135-grid-4">' + renderPhaseCards("performance") + '</div>' +
      '<div class="sl-p135-phase-hdr sl-p199-ph-after">' + _fStu("【学んだあと】ふり返って次の作戦を立てる（⑥〜⑦）") + '<span class="sl-p139-phase-ref">〔国：学習指導要領「学びに向かう力」・指導と評価の一体化「振り返り」／県：岡山県「自立した学習者」の育成〕</span></div>' +
      '<div class="sl-p135-grid">' + renderPhaseCards("reflection") + '</div>' +
      '<details class="sl-p135-teacher-box">' +
        '<summary>👩‍🏫 教員向け見取りバトン（AIの即時見取り → 先生の授業確認・支援・授業改善へ）</summary>' +
        '<div class="sl-p135-teacher-grid">' +
          '<div class="sl-p135-teacher-card"><b>1. 授業・小テストで確認（AI非依存の真の理解）</b>' + baton.verifyMsg + '</div>' +
          '<div class="sl-p135-teacher-card"><b>2. 生活・環境の気づき／SOSサイン（非評価）</b>' + baton.sosMsg + '</div>' +
          '<div class="sl-p135-teacher-card"><b>3. 継続的な発揮「◯」・個人内評価ログ</b>' + baton.maruMsg + '</div>' +
          '<div class="sl-p135-teacher-card"><b>4. 教員自身の授業・課題設計の改善ヒント</b>' + baton.improveMsg + '</div>' +
        '</div>' +
        '<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(15,23,42,.7);font-size:10.5pt;color:#fde68a;line-height:1.5;">' +
          '<strong>📝 所見・声かけたたき台：</strong><span data-p135-shoken="1">' + baton.shokenDraft + '</span>' +
        '</div>' +
        '<button type="button" class="sl-p135-copy-btn" data-p135-copy-shoken="1">📋 所見たたき台をコピー</button>' +
      '</details>');

    var typeHost = heroTypeEl || existingWrap;
    typeHost.querySelectorAll("[data-p135-set-type]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        root.setAttribute("data-sl-p135-type", btn.getAttribute("data-p135-set-type"));
        existingWrap.removeAttribute("data-sl-p135-key");
        renderSrlSuite(root);
      });
    });

    var simpleBtn = typeHost.querySelector("[data-p147-simple-open='1']");
    if (simpleBtn) {
      simpleBtn.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        var clickWin = (simpleBtn.ownerDocument && simpleBtn.ownerDocument.defaultView) || (root && root.ownerDocument && root.ownerDocument.defaultView) || window;
        var imgEl = null;
        if (topBand) {
          imgEl = topBand.querySelector(".v23-p132-thumb img") || topBand.querySelector(".sl-p135-top-thumb img") || topBand.querySelector("img");
        }
        if (!imgEl && root) {
          imgEl = root.querySelector(".v23-p132-thumb img") || root.querySelector("img[data-p132-shot-img]");
        }
        var safeImg = imgEl ? resolveSafeZoomSrc(imgEl, topImgSrc) : (topImgSrc || "");
        if (!safeImg && curEntForNo && curEntForNo.dataUrl && /^data:image\//.test(curEntForNo.dataUrl)) {
          safeImg = curEntForNo.dataUrl;
        }
        var noteSnip = "";
        if (curEntForNo && curEntForNo.extractedText) noteSnip = String(curEntForNo.extractedText).trim().slice(0, 180);
        else if (curEntForNo && curEntForNo.text) noteSnip = String(curEntForNo.text).trim().slice(0, 180);
        openSimpleSummaryTab({
          sig: sig,
          learnType: learnType,
          subject: subject,
          gradeInfo: gradeInfo,
          hist: hist,
          curSerialNo: curSerialNo,
          prevNo: prevNo,
          prevTotal: prevTotal,
          imageSrc: safeImg,
          noteSnippet: noteSnip
        }, clickWin);
      };
    }

    var cp = existingWrap.querySelector("[data-p135-copy-shoken='1']");
    if (cp) {
      cp.addEventListener("click", function() {
        var sp = existingWrap.querySelector("[data-p135-shoken='1']");
        var txt = sp ? sp.textContent : "";
        if (navigator.clipboard && txt) {
          navigator.clipboard.writeText(txt).then(function(){ cp.textContent = "✅ コピーしました"; }).catch(function (e) { void e; });
        }
      });
    }
  }

  function fixOverlayTopAndScroll(root) {
    if (!root) return;
    if (root.ownerDocument && root.ownerDocument !== document) return;
    var cur = root, overlay = null, modal = root;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      var cs = window.getComputedStyle ? getComputedStyle(cur) : null;
      if (cs && cs.position === "fixed") { overlay = cur; break; }
      modal = cur;
      cur = cur.parentElement;
    }
    if (overlay) {
      overlay.setAttribute("data-sl-p135-overlay", "1");
      if (modal && modal !== overlay) modal.setAttribute("data-sl-p135-modal", "1");
      if (overlay.getAttribute("data-sl-p135-opened") !== "1") {
        overlay.setAttribute("data-sl-p135-opened", "1");
        overlay.scrollTop = 0;
        if (modal) modal.scrollTop = 0;
      }
    }
  }

  function fixPageNavigationBars(targetDoc) {
    var doc = targetDoc || document;
    doc.querySelectorAll("[data-v23-clean-bar]").forEach(function(el){ el.remove(); });
    doc.querySelectorAll("button").forEach(function(btn) {
      if (btn.getAttribute("data-sl-p135-bar-btn") === "1") return;
      var t = (btn.textContent || "").trim();
      if (/^次の3ページを(生成|表示)/.test(t)) {
        var bar = btn.parentElement;
        if (bar && (bar.textContent || "").indexOf("ページ表示中") === -1) bar.remove();
      }
    });

    var btns = doc.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.getAttribute("data-sl-p135-bar-btn") === "1") continue;
      if ((b.textContent || "").indexOf("次の1ページを表示") === -1) continue;
      var nativeBar = b.parentElement;
      if (!nativeBar || nativeBar.querySelector("[data-sl-p135-bar-btn='1']")) continue;

      var next3 = doc.createElement("button");
      next3.type = "button";
      next3.className = "sl-p135-nav-btn";
      next3.style.background = "#1d4ed8";
      next3.setAttribute("data-sl-p135-bar-btn", "1");
      next3.setAttribute("data-sl-p135-own", "1");
      next3.textContent = "▼ 次の3ページを表示";
      next3.addEventListener("click", function() {
        var steps = 0;
        (function tick() {
          if (steps >= 3) return;
          var nb = Array.prototype.find.call(nativeBar.querySelectorAll("button"), function(x){
            return x.getAttribute("data-sl-p135-bar-btn") !== "1" && (x.textContent || "").indexOf("次の1ページを表示") !== -1;
          });
          if (!nb || nb.disabled) return;
          steps++;
          nb.click();
          setTimeout(tick, 120);
        })();
      });

      var backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "sl-p135-nav-btn";
      backBtn.style.background = "#334155";
      backBtn.setAttribute("data-sl-p135-bar-btn", "1");
      backBtn.setAttribute("data-sl-p135-own", "1");
      backBtn.textContent = "▲ 前のページに戻る";
      backBtn.addEventListener("click", function() {
        var sheets = Array.prototype.slice.call(document.querySelectorAll(".v23-p132-page-sheet,[data-page-index],.sl-p135-split"));
        var target = null;
        for (var s = sheets.length - 1; s >= 0; s--) {
          if (sheets[s].getBoundingClientRect().top < -20) { target = sheets[s]; break; }
        }
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        else {
          var ov = nativeBar.closest("[data-sl-p135-overlay='1']");
          if (ov) ov.scrollTo({ top: 0, behavior: "smooth" });
          else window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });

      var topBtn = document.createElement("button");
      topBtn.type = "button";
      topBtn.className = "sl-p135-nav-btn";
      topBtn.style.background = "#0f766e";
      topBtn.setAttribute("data-sl-p135-bar-btn", "1");
      topBtn.setAttribute("data-sl-p135-own", "1");
      topBtn.textContent = "⏫ 1ページ目へ戻る";
      topBtn.addEventListener("click", function() {
        var ov = nativeBar.closest("[data-sl-p135-overlay='1']");
        if (ov) ov.scrollTo({ top: 0, behavior: "smooth" });
        else window.scrollTo({ top: 0, behavior: "smooth" });
      });

      nativeBar.appendChild(next3);
      nativeBar.appendChild(backBtn);
      nativeBar.appendChild(topBtn);
    }
  }

  function hasAnyAttachment() {
    var inputs = document.querySelectorAll("input[type='file']");
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].files && inputs[i].files.length > 0) return true;
    }
    var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
    return !!(v19 && v19.state && Array.isArray(v19.state.stagedPages) && v19.state.stagedPages.length > 0);
  }

  function guardEmptyAttachmentAndDefaultSubject() {
    var hasFile = hasAnyAttachment();
    if (!hasFile) {
      try {
        var v19 = window.SL && window.SL.V19HomeStudyPdfMultiGrowth;
        if (v19 && v19.state) { v19.state.stagedPages = []; v19.state.activeEvalShots = []; }
        [localStorage, sessionStorage].forEach(function(store) {
          if (!store) return;
          Object.keys(store).forEach(function(k) {
            if (k !== HIST_KEY && /v19|v21|staged|nextstep|eval_cache|last_eval/i.test(k)) store.removeItem(k);
          });
        });
      } catch (_) { void _; }

      document.querySelectorAll(".v21-next-step-strip,[data-v21-next-step],[data-v19-next-step]").forEach(function(el) {
        if (el.closest("[data-sl-p135-overlay='1']")) return;
        el.setAttribute("data-sl-p135-hidden-empty", "1");
        el.style.setProperty("display", "none", "important");
      });
      document.querySelectorAll("button,a").forEach(function(el) {
        if (el.closest("[data-sl-p135-overlay='1']")) return;
        var t = (el.textContent || "").trim();
        if (t.indexOf("を復習する") !== -1 && (t.indexOf("重要単元") !== -1 || t.indexOf("情報・総合") !== -1)) {
          var box = el.parentElement;
          while (box && box !== document.body && (box.textContent || "").indexOf("次の一歩：") === -1) box = box.parentElement;
          var target = (box && box !== document.body && box.querySelectorAll("input[type='file']").length === 0) ? box : el.parentElement;
          if (target && target.querySelectorAll("input[type='file']").length === 0) {
            target.setAttribute("data-sl-p135-hidden-empty", "1");
            target.style.setProperty("display", "none", "important");
          }
        }
      });

      document.querySelectorAll("select").forEach(function(sel) {
        if (sel.closest("[data-sl-p135-overlay='1'],#v14-p74-eval-popup,#v14-p75-inline-result-wrap,.v23-p131-multipage-report,.v23-p132-page-sheet") || sel.dataset.slP135UserPicked === "1") return;
        var near = (sel.parentElement && sel.parentElement.textContent) || "";
        var optTxt = sel.options && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].text : sel.value;
        if ((/教科/.test(near) || /subject|kyoka/i.test((sel.id || "") + " " + (sel.name || ""))) && /情報/.test(optTxt || sel.value || "")) {
          var emptyOpt = Array.prototype.find.call(sel.options || [], function(o){ return o.value === ""; });
          if (!emptyOpt) {
            emptyOpt = document.createElement("option");
            emptyOpt.value = "";
            emptyOpt.textContent = "教科を選択（未選択・自動判定）";
            sel.insertBefore(emptyOpt, sel.firstChild);
          }
          sel.value = "";
        }
      });
    } else {
      document.querySelectorAll("[data-sl-p135-hidden-empty='1']").forEach(function(el) {
        if (el.id === "v21-p129-nextstep-strip") return;
        el.removeAttribute("data-sl-p135-hidden-empty");
        el.style.removeProperty("display");
      });
    }
    var _preStrip = document.getElementById("v21-p129-nextstep-strip");
    if (_preStrip && _preStrip.parentNode) _preStrip.parentNode.removeChild(_preStrip);
  }

  function getPhase135ReportTabDoc() {
    try {
      var w = window.__SL_REPORT_TAB_WIN;
      if (w && !w.closed && w.document && w.document.body) return w.document;
    } catch (_) { void _; }
    return null;
  }

  function findEvalRootsInDoc(doc) {
    var roots = [];
    if (!doc) return roots;
    var pop = doc.getElementById("v14-p74-eval-popup");
    var sheets = Array.prototype.slice.call(doc.querySelectorAll(".v23-p132-page-sheet"));
    if (pop) {
      fixOverlayTopAndScroll(pop);
      roots.push(pop);
    }
    sheets.forEach(function(sh) {
      if (roots.indexOf(sh) === -1) roots.push(sh);
    });
    doc.querySelectorAll(".sl-p135-srl-wrap").forEach(function(w) {
      var host = w.closest(".v23-p132-page-sheet,#v14-p74-eval-popup,.v23-p131-multipage-report") || w.parentElement;
      if (host && roots.indexOf(host) === -1) roots.push(host);
    });
    if (!roots.length) {
      var multi = doc.querySelectorAll(".v23-p131-multipage-report");
      multi.forEach(function(m) { roots.push(m); });
    }
    if (!roots.length && doc === document) {
      var all = doc.querySelectorAll("div,section");
      for (var i = 0; i < all.length; i++) {
        var t = all[i].textContent || "";
        if (t.indexOf("作成日時") !== -1 && (countLegacyDomains(t) >= 2 || all[i].getAttribute("data-sl-p135-sig"))) {
          if (getComputedStyle(all[i]).position === "fixed" || all[i].id) { roots.push(all[i]); break; }
        }
      }
    }
    return roots;
  }

  function findEvalRoots() {
    var rTabDoc = getPhase135ReportTabDoc();
    var out = [];
    if (rTabDoc) out = out.concat(findEvalRootsInDoc(rTabDoc));
    var mainRoots = findEvalRootsInDoc(document);
    for (var i = 0; i < mainRoots.length; i++) {
      if (out.indexOf(mainRoots[i]) === -1) out.push(mainRoots[i]);
    }
    return out;
  }

  function runAll() {
    if (applying) return;
    var rTabDoc = getPhase135ReportTabDoc();
    var act = document.activeElement;
    var tabAct = rTabDoc ? rTabDoc.activeElement : null;
    if ((act && act.tagName === "SELECT") || (tabAct && tabAct.tagName === "SELECT")) {
      scheduleRun();
      return;
    }
    applying = true;
    try {
      var stEl = document.getElementById(STYLE_ID);
      if (stEl && document.head && document.head.lastElementChild !== stEl) {
        document.head.appendChild(stEl);
      }
      if (rTabDoc && rTabDoc.head && stEl) {
        var tabSt = rTabDoc.getElementById(STYLE_ID);
        if (!tabSt) {
          tabSt = rTabDoc.createElement("style");
          tabSt.id = STYLE_ID;
          tabSt.textContent = stEl.textContent;
          rTabDoc.head.appendChild(tabSt);
        } else if (tabSt.textContent !== stEl.textContent) {
          tabSt.textContent = stEl.textContent;
        }
        var p136TabSt = rTabDoc.getElementById("sl-p136-report-tab-style");
        if (p136TabSt && rTabDoc.head.lastElementChild !== p136TabSt) {
          rTabDoc.head.appendChild(p136TabSt);
        }
      }
      guardEmptyAttachmentAndDefaultSubject();
      fixPageNavigationBars(document);
      if (rTabDoc) fixPageNavigationBars(rTabDoc);
      findEvalRoots().forEach(function(r) {
        fixOverlayTopAndScroll(r);
        renderSrlSuite(r);
        purgeLegacyFeedbackNodes(r);
      });
      (function syncMultipageTopDedupe() {
        var docs = rTabDoc ? [rTabDoc, document] : [document];
        for (var di = 0; di < docs.length; di++) {
          var hosts = docs[di].querySelectorAll("#v14-p74-eval-popup .v14-p75-panel, #v14-p75-inline-result-wrap");
          for (var hi = 0; hi < hosts.length; hi++) {
            var host = hosts[hi];
            if (host.getAttribute("data-v14-p136-lite") === "1") continue;
            var mp = host.querySelector(".v23-p131-multipage-report");
            var hasPages = !!(mp && mp.querySelector(".v23-p132-page-sheet, [data-v23-page-card]"));
            if (!hasPages) {
              host.classList.remove("sl-p135-has-multipage");
              host.querySelectorAll("[data-sl-p135-mp-hidden='1']").forEach(function(el) {
                el.removeAttribute("data-sl-p135-mp-hidden");
              });
              continue;
            }
            host.classList.add("sl-p135-has-multipage");
            var keepChain = [];
            var cur = mp;
            while (cur && cur !== host) {
              keepChain.push(cur);
              cur = cur.parentElement;
            }
            var containers = [host].concat(keepChain.slice(1));
            for (var ci = 0; ci < containers.length; ci++) {
              var c = containers[ci];
              var kids = c.children || [];
              for (var ki = 0; ki < kids.length; ki++) {
                var ch = kids[ki];
                if (ch === mp || keepChain.indexOf(ch) !== -1) {
                  ch.removeAttribute("data-sl-p135-mp-hidden");
                  continue;
                }
                var isTopTitleBar = (c === host) && (
                  !!ch.querySelector("#v14-p74-close-btn, #v14-p74-reopen-btn") ||
                  ((ch.textContent || "").indexOf("家庭学習 評価結果レポート") !== -1 && (ch.textContent || "").indexOf("作成日時") === -1)
                );
                if (isTopTitleBar) {
                  ch.removeAttribute("data-sl-p135-mp-hidden");
                  ch.classList.add("v14-p74-hdr-keep");
                } else {
                  ch.setAttribute("data-sl-p135-mp-hidden", "1");
                }
              }
            }
          }
        }
      })();
    } finally { applying = false; }
  }

  function scheduleRun() {
    if (applying) return;
    if (moTimer) clearTimeout(moTimer);
    moTimer = setTimeout(runAll, 140);
  }

  window.__slPhase135RunAll = function() {
    if (applying) { scheduleRun(); return; }
    var prevAct = document.activeElement;
    if (prevAct && prevAct.tagName === "SELECT") { try { prevAct.blur(); } catch (_) { void _; } }
    var rTabDoc = getPhase135ReportTabDoc();
    if (rTabDoc && rTabDoc.activeElement && rTabDoc.activeElement.tagName === "SELECT") {
      try { rTabDoc.activeElement.blur(); } catch (_) { void _; }
    }
    runAll();
  };

  window.__slPhase135BindDoc = function(doc) {
    if (!doc || doc === document || doc._slP135Bound) return;
    doc._slP135Bound = true;
    var onChange = function(ev) {
      var t = ev && ev.target;
      if (!t || t.tagName !== "SELECT") return;
      t.dataset.slP135UserPicked = "1";
      var near = (t.parentElement && t.parentElement.textContent) || "";
      if (/教科/.test(near) || /subject|kyoka/i.test((t.id || "") + " " + (t.name || "")) || t.classList.contains("v14-p132n-main-subj-select") || t.hasAttribute("data-v23-page-subj")) {
        var hostRoot = t.closest(".v23-p132-page-sheet,#v14-p74-eval-popup");
        if (hostRoot) {
          hostRoot.removeAttribute("data-sl-p135-sig");
          hostRoot.querySelectorAll(".sl-p135-srl-wrap").forEach(function(w) {
            if (isBelongingToRoot(w, hostRoot)) w.removeAttribute("data-sl-p135-key");
          });
        }
        setTimeout(function() {
          if (doc.activeElement === t) { try { t.blur(); } catch (_) { void _; } }
          runAll();
        }, 80);
      }
    };
    var onClick = function(ev) {
      var t = ev && ev.target;
      if (!t) return;
      if (t.closest && t.closest("[data-sl-p135-own='1'],[data-v23-p137-ui='1'],select,option,input,textarea,label")) return;
      scheduleRun();
    };
    doc.addEventListener("change", onChange, true);
    doc.addEventListener("click", onClick, true);
    var tabMo = null;
    if (typeof MutationObserver !== "undefined" && doc.body) {
      tabMo = new MutationObserver(function(muts) {
        if (applying) return;
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].target && muts[i].target.closest && muts[i].target.closest("[data-sl-p135-own='1']")) continue;
          scheduleRun();
          return;
        }
      });
      tabMo.observe(doc.body, { childList: true, subtree: true });
    }
    doc._slP135Cleanup = function() {
      try { doc.removeEventListener("change", onChange, true); } catch (_) { void _; }
      try { doc.removeEventListener("click", onClick, true); } catch (_) { void _; }
      if (tabMo) { try { tabMo.disconnect(); } catch (_) { void _; } tabMo = null; }
      doc._slP135Bound = false;
    };
  };

  document.addEventListener("change", function(ev) {
    var t = ev && ev.target;
    if (!t) return;
    if (t.type === "file") { setTimeout(runAll, 80); return; }
    if (t.tagName === "SELECT") {
      t.dataset.slP135UserPicked = "1";
      var near = (t.parentElement && t.parentElement.textContent) || "";
      if (/教科/.test(near) || /subject|kyoka/i.test((t.id || "") + " " + (t.name || "")) || t.classList.contains("v14-p132n-main-subj-select") || t.hasAttribute("data-v23-page-subj")) {
        var hostRoot = t.closest(".v23-p132-page-sheet,#v14-p74-eval-popup,#v14-p75-inline-result-wrap");
        if (hostRoot) {
          hostRoot.removeAttribute("data-sl-p135-sig");
          hostRoot.querySelectorAll(".sl-p135-srl-wrap").forEach(function(w) {
            if (isBelongingToRoot(w, hostRoot)) w.removeAttribute("data-sl-p135-key");
          });
        }
        setTimeout(function() {
          if (document.activeElement === t) { try { t.blur(); } catch (_) { void _; } }
          runAll();
        }, 80);
      }
    }
  }, true);

  document.addEventListener("click", function(ev) {
    var t = ev && ev.target;
    if (!t) return;
    if (t.closest && t.closest("[data-sl-p135-own='1'],[data-v23-p137-ui='1'],select,option,input,textarea,label")) return;
    scheduleRun();
  }, true);

  if (typeof MutationObserver !== "undefined") {
    var mo = new MutationObserver(function(muts) {
      if (applying) return;
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].target && muts[i].target.closest && muts[i].target.closest("[data-sl-p135-own='1']")) continue;
        scheduleRun(); return;
      }
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    else document.addEventListener("DOMContentLoaded", function() {
      if (document.body) mo.observe(document.body, { childList: true, subtree: true });
      runAll();
    }, { once: true });
  }
  setTimeout(runAll, 160);
})();
