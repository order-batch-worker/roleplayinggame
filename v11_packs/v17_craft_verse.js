/* V17_CRAFT_VERSE_START - Multi-World Plaza & UGC Course Creator with Learning Integration */
(function () {
  "use strict";
  function v17cvClear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function v17cvDecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v17cvAppendText(parent, txt) {
    if (!parent || !txt) return;
    if (typeof document.createTextNode === "function") {
      parent.appendChild(document.createTextNode(txt));
    } else {
      var sp = document.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v17cvAppendSafeHtml(root, htmlStr) {
    if (!root) return;
    var ALLOWED_TAGS = {
      div: 1, span: 1, small: 1, strong: 1, b: 1, i: 1, em: 1, br: 1, hr: 1, p: 1,
      button: 1, canvas: 1, input: 1, label: 1, ul: 1, ol: 1, li: 1, h1: 1, h2: 1, h3: 1, h4: 1,
      img: 1, code: 1, pre: 1
    };
    var VOID_TAGS = { br: 1, hr: 1, img: 1, input: 1 };
    var ALLOWED_ATTRS = {
      id: 1, "class": 1, style: 1, type: 1, name: 1, value: 1, placeholder: 1, title: 1,
      maxlength: 1, disabled: 1, checked: 1, readonly: 1, width: 1, height: 1, src: 1, alt: 1, role: 1, tabindex: 1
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
        v17cvAppendText(stack[stack.length - 1], v17cvDecodeEntities(s.slice(lastIdx, m.index)));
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
        var av = v17cvDecodeEntities(avRaw);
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
          else if (an === "maxlength") { var ml = Number(av); if (!isNaN(ml)) el.maxLength = ml; }
          else if (tag === "canvas" && (an === "width" || an === "height")) { var numVal = Number(av); if (!isNaN(numVal)) el[an] = numVal; }
        }
      }
      stack[stack.length - 1].appendChild(el);
      if (!VOID_TAGS[tag] && !/\/\s*>$/.test(full)) stack.push(el);
    }
    if (lastIdx < s.length) {
      v17cvAppendText(stack[stack.length - 1], v17cvDecodeEntities(s.slice(lastIdx)));
    }
  }
  function v17cvSetSafeHtml(el, htmlStr) {
    v17cvClear(el);
    v17cvAppendSafeHtml(el, htmlStr);
  }

  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Hub = SL.V17MegaHub;
  if (!Hub || !Hub.registerTitle) return;
  if (SL.V17CraftVerse && SL.V17CraftVerse._ver >= 1) return;

  var STORE_KEY = "sl_v17_craft_verse_v1";
  var UGC_COLS = 16;
  var UGC_ROWS = 10;
  var TILE = 36;
  var ALLOWED_TILES = { ".": 1, "#": 1, "S": 1, "G": 1, "^": 1, "J": 1, "Q": 1, "C": 1 };

  var AVATAR_HATS = ["🧢", "👑", "🎩", "🎀", "🎓", "🎧"];
  var AVATAR_BODIES = ["🧑‍🚀", "🧑‍🎨", "🧙", "🦸", "🥷", "🧑‍🏫"];
  var AVATAR_COLORS = ["#38bdf8", "#f472b6", "#4ade80", "#facc15", "#a78bfa", "#fb923c"];

  var PRESET_COURSES = [
    {
      id: "preset_tower",
      title: "天空アスレチック塔（公式）",
      grid: [
        "..............G.",
        ".............###",
        "......C..Q..##..",
        ".....#######....",
        "..C.............",
        ".###..J.........",
        ".....###..C..Q..",
        ".........######.",
        ".S...C..^...J...",
        "################"
      ]
    },
    {
      id: "preset_spring",
      title: "大跳躍バネ渓谷（公式）",
      grid: [
        ".............G..",
        "............###.",
        "........C.......",
        ".......###......",
        "...C.......Q....",
        "..###.....####..",
        ".......J........",
        "......###..C....",
        ".S..J..^^..###..",
        "#####..###.#####"
      ]
    },
    {
      id: "preset_quiz",
      title: "知恵の三連ゲート（公式）",
      grid: [
        "..............G.",
        "............####",
        ".......Q..C.....",
        "......######....",
        "..C..Q..........",
        ".#####..........",
        "........J..C....",
        ".......####.....",
        ".S..Q...^^...J..",
        "################"
      ]
    }
  ];

  var TYCOON_FACILITIES = [
    { id: "espr",   icon: "☕", name: "星くずエスプレッソ", baseCost: 50,   cps: 4 },
    { id: "terrace",icon: "📖", name: "読書オープンテラス", baseCost: 160,  cps: 12 },
    { id: "sweets", icon: "🧁", name: "満天スイーツ工房",   baseCost: 420,  cps: 30 },
    { id: "lounge", icon: "💻", name: "探究学習ラウンジ",   baseCost: 1000, cps: 72 },
    { id: "planet", icon: "🔭", name: "展望プラネタリウム", baseCost: 2400, cps: 170 },
    { id: "robo",   icon: "🤖", name: "全自動カフェロボ隊", baseCost: 5200, cps: 380 }
  ];

  function defaultData() {
    return {
      _ver: 1,
      avatar: { nick: "ほしびと", hat: "👑", body: "🧑‍🚀", col: "#38bdf8" },
      savedCourses: [],
      worldClears: { obby: 0, race: 0, tycoon: 0, tag: 0, ugc: 0 },
      craftCoins: 100
    };
  }
  var data = defaultData();
  var _loaded = false;

  function loadData(force) {
    if (_loaded && !force) return data;
    _loaded = true;
    var raw = null;
    try {
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      if (st && st.v17CraftVerse && typeof st.v17CraftVerse === "object") raw = st.v17CraftVerse;
    } catch (_) { void _; }
    if (!raw) {
      try {
        if (typeof localStorage !== "undefined") {
          var s = localStorage.getItem(STORE_KEY);
          if (s) raw = JSON.parse(s);
        }
      } catch (_) { void _; }
    }
    if (raw && typeof raw === "object") {
      data = Object.assign(defaultData(), raw);
      data.avatar = Object.assign({}, defaultData().avatar, raw.avatar || {});
      data.worldClears = Object.assign({}, defaultData().worldClears, raw.worldClears || {});
      if (!Array.isArray(data.savedCourses)) data.savedCourses = [];
    }
    return data;
  }

  function saveData() {
    try {
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      if (st) st.v17CraftVerse = data;
      if (SL.State && SL.State.markDirty) SL.State.markDirty();
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
  }

  function updateAvatar(patch) {
    loadData();
    if (!patch || typeof patch !== "object") return data.avatar;
    if (typeof patch.nick === "string") data.avatar.nick = patch.nick.trim().slice(0, 12) || "ほしびと";
    if (AVATAR_HATS.indexOf(patch.hat) >= 0) data.avatar.hat = patch.hat;
    if (AVATAR_BODIES.indexOf(patch.body) >= 0) data.avatar.body = patch.body;
    if (AVATAR_COLORS.indexOf(patch.col) >= 0) data.avatar.col = patch.col;
    saveData();
    return data.avatar;
  }

  // UTF-8 安全 Base64（ブラウザ＆Node VM 両対応）
  function toBase64(str) {
    if (typeof btoa === "function") {
      var utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (_, p1) {
        return String.fromCharCode(parseInt(p1, 16));
      });
      return btoa(utf8);
    }
    if (typeof Buffer !== "undefined") return Buffer.from(str, "utf8").toString("base64");
    throw new Error("Base64 not supported");
  }

  function fromBase64(b64) {
    if (typeof atob === "function") {
      var bin = atob(b64);
      var escStr = "";
      for (var i = 0; i < bin.length; i++) {
        escStr += "%" + ("00" + bin.charCodeAt(i).toString(16)).slice(-2);
      }
      return decodeURIComponent(escStr);
    }
    if (typeof Buffer !== "undefined") return Buffer.from(b64, "base64").toString("utf8");
    throw new Error("Base64 not supported");
  }

  function validateCourse(course) {
    if (!course || typeof course !== "object" || !Array.isArray(course.grid)) {
      return { ok: false, error: "コース形式が不正です。" };
    }
    if (course.grid.length !== UGC_ROWS) {
      return { ok: false, error: "行数が" + UGC_ROWS + "行ではありません。" };
    }
    var hasS = false, hasG = false;
    var cleanGrid = [];
    for (var r = 0; r < UGC_ROWS; r++) {
      var row = String(course.grid[r] || "");
      if (row.length !== UGC_COLS) return { ok: false, error: "列数が" + UGC_COLS + "列ではありません。" };
      for (var c = 0; c < UGC_COLS; c++) {
        var ch = row[c];
        if (!ALLOWED_TILES[ch]) return { ok: false, error: "未対応のタイル記号が含まれています。" };
        if (ch === "S") hasS = true;
        if (ch === "G") hasG = true;
      }
      cleanGrid.push(row);
    }
    if (!hasS || !hasG) return { ok: false, error: "スタート(S)とゴール(G)の両方を配置してください。" };
    var title = String(course.title || "自作コース").trim().slice(0, 24) || "自作コース";
    return { ok: true, course: { title: title, grid: cleanGrid } };
  }

  function encodeCourseCode(course) {
    var v = validateCourse(course);
    if (!v.ok) return { ok: false, error: v.error };
    var payload = JSON.stringify({ v: 1, t: v.course.title, g: v.course.grid });
    return { ok: true, code: "SLCV1:" + toBase64(payload) };
  }

  function decodeCourseCode(codeStr) {
    var s = String(codeStr || "").trim();
    if (s.indexOf("SLCV1:") !== 0) return { ok: false, error: "共有コードは SLCV1: で始まる必要があります。" };
    try {
      var jsonStr = fromBase64(s.slice(6));
      var obj = JSON.parse(jsonStr);
      if (!obj || obj.v !== 1) return { ok: false, error: "非対応のコードバージョンです。" };
      return validateCourse({ title: obj.t, grid: obj.g });
    } catch (_) {
      return { ok: false, error: "共有コードの読み取りに失敗しました（文字欠けがないか確認してください）。" };
    }
  }

  function saveLocalCourse(course) {
    loadData();
    var v = validateCourse(course);
    if (!v.ok) return v;
    var item = { id: "ugc_" + Date.now().toString(36), title: v.course.title, grid: v.course.grid.slice(), savedAt: Date.now() };
    data.savedCourses.unshift(item);
    if (data.savedCourses.length > 12) data.savedCourses = data.savedCourses.slice(0, 12);
    saveData();
    return { ok: true, item: item };
  }

  // ==========================================================================
  // 共通2Dコースランナー（ワールド1:天空アスレチック塔 ＆ UGCテストプレイ両用）
  // ==========================================================================
  function createCourseRunState(course, isUgc) {
    var v = validateCourse(course);
    var grid = v.ok ? v.course.grid.slice() : PRESET_COURSES[0].grid.slice();
    var sx = 1 * TILE + 6, sy = 8 * TILE + 6;
    for (var r = 0; r < UGC_ROWS; r++) {
      for (var c = 0; c < UGC_COLS; c++) {
        if (grid[r][c] === "S") { sx = c * TILE + 6; sy = r * TILE + 6; }
      }
    }
    return {
      title: v.ok ? v.course.title : "天空アスレチック塔",
      isUgc: !!isUgc,
      grid: grid,
      p: { x: sx, y: sy, w: 22, h: 26, vx: 0, vy: 0, onGround: false, coyote: 0 },
      spawnX: sx,
      spawnY: sy,
      unlockedGates: {},
      collectedCoins: {},
      coins: 0,
      quizOk: 0,
      score: 0,
      paused: false,
      ended: false,
      won: false,
      msg: "矢印/WASDまたは下のパッドで移動！🔑クイズゲートに近づいて正解し、頂上の🚩ゴールを目指せ！"
    };
  }

  function isSolidTile(st, r, c) {
    if (r < 0 || r >= UGC_ROWS || c < 0 || c >= UGC_COLS) return false;
    var ch = st.grid[r][c];
    if (ch === "#") return true;
    if (ch === "Q" && !st.unlockedGates[r + "," + c]) return true;
    return false;
  }

  function unlockCourseGate(st, key, ok) {
    if (ok) {
      st.unlockedGates[key] = true;
      st.quizOk++;
      st.score += 250;
      st.spawnX = st.p.x;
      st.spawnY = Math.max(8, st.p.y - 4);
      st.msg = "🔓 クイズ正解！ゲートが開き、チェックポイントを更新した！（+250点）";
      return true;
    }
    st.p.vx = -st.p.vx;
    st.msg = "惜しい！もう一度ゲートに触れてクイズに再挑戦しよう！";
    return false;
  }

  function stepCoursePhysics(st, keys, hooks) {
    if (!st || st.paused || st.ended) return;
    var p = st.p;
    if (keys.left) p.vx = Math.max(-3.8, p.vx - 0.75);
    else if (keys.right) p.vx = Math.min(3.8, p.vx + 0.75);
    else { p.vx *= 0.76; if (Math.abs(p.vx) < 0.1) p.vx = 0; }

    if (p.onGround) p.coyote = 6;
    else if (p.coyote > 0) p.coyote--;
    if (keys.jump && p.coyote > 0) {
      p.vy = -9.6;
      p.onGround = false;
      p.coyote = 0;
      if (hooks && hooks.onSound) hooks.onSound("cursor");
    }

    p.vy = Math.min(11, p.vy + 0.52);

    // 水平移動＆壁/ロック門判定
    var nx = Math.max(0, Math.min(UGC_COLS * TILE - p.w, p.x + p.vx));
    var rTop = Math.floor((p.y + 2) / TILE);
    var rBot = Math.floor((p.y + p.h - 2) / TILE);
    var checkCol = p.vx >= 0 ? Math.floor((nx + p.w) / TILE) : Math.floor(nx / TILE);
    var hitX = false;
    var hitGateKey = null;
    for (var rr = rTop; rr <= rBot; rr++) {
      if (isSolidTile(st, rr, checkCol)) {
        hitX = true;
        if (st.grid[rr] && st.grid[rr][checkCol] === "Q") hitGateKey = rr + "," + checkCol;
      }
    }
    if (!hitX) p.x = nx;
    else {
      p.vx = 0;
      if (hitGateKey && hooks && hooks.onQuizGate) { hooks.onQuizGate(hitGateKey); return; }
    }

    // 垂直移動＆床/天井判定
    var ny = p.y + p.vy;
    p.onGround = false;
    var cLeft = Math.floor((p.x + 2) / TILE);
    var cRight = Math.floor((p.x + p.w - 2) / TILE);
    if (p.vy >= 0) {
      var rFoot = Math.floor((ny + p.h) / TILE);
      var landed = false;
      for (var cc = cLeft; cc <= cRight; cc++) {
        if (isSolidTile(st, rFoot, cc)) landed = true;
      }
      if (landed) {
        p.y = rFoot * TILE - p.h;
        p.vy = 0;
        p.onGround = true;
      } else {
        p.y = ny;
      }
    } else {
      var rHead = Math.floor(ny / TILE);
      var bonked = false;
      for (var cc2 = cLeft; cc2 <= cRight; cc2++) {
        if (isSolidTile(st, rHead, cc2)) bonked = true;
      }
      if (bonked) {
        p.y = (rHead + 1) * TILE;
        p.vy = 0;
      } else {
        p.y = ny;
      }
    }

    // 落下復帰
    if (p.y > UGC_ROWS * TILE + 20) {
      p.x = st.spawnX; p.y = st.spawnY; p.vx = 0; p.vy = 0;
      st.msg = "⚠ 落下！チェックポイントからリトライ！";
      if (hooks && hooks.onSound) hooks.onSound("wrong");
      return;
    }

    // タイルギミック判定（中心点）
    var mc = Math.floor((p.x + p.w / 2) / TILE);
    var mr = Math.floor((p.y + p.h / 2) / TILE);
    if (mr >= 0 && mr < UGC_ROWS && mc >= 0 && mc < UGC_COLS) {
      var cell = st.grid[mr][mc];
      var key = mr + "," + mc;
      if (cell === "^") {
        p.x = st.spawnX; p.y = st.spawnY; p.vx = 0; p.vy = 0;
        st.msg = "💥 トゲに接触！チェックポイントから再挑戦！";
        if (hooks && hooks.onSound) hooks.onSound("wrong");
      } else if (cell === "J") {
        p.vy = -12.6;
        p.onGround = false;
        st.msg = "🌀 スプリング大ジャンプ！";
        if (hooks && hooks.onSound) hooks.onSound("spark");
      } else if (cell === "C" && !st.collectedCoins[key]) {
        st.collectedCoins[key] = true;
        st.coins++;
        st.score += 100;
        if (hooks && hooks.onSound) hooks.onSound("cursor");
      } else if (cell === "Q" && !st.unlockedGates[key]) {
        if (hooks && hooks.onQuizGate) hooks.onQuizGate(key);
      } else if (cell === "G") {
        st.ended = true; st.won = true;
        st.score += 600 + st.coins * 50;
        var wKey = st.isUgc ? "ugc" : "obby";
        data.worldClears[wKey] = (data.worldClears[wKey] || 0) + 1;
        data.craftCoins += 80;
        saveData();
        var rw = Hub.awardReward("craft_verse", { pts: 45 + st.quizOk * 8, gold: 220, score: st.score, rank: st.score >= 1100 ? "S" : "A" });
        st.msg = "🏆 コースクリア！（" + st.score + "点）／ 報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
        if (hooks && hooks.onWin) hooks.onWin(rw);
      }
    }
  }

  // ==========================================================================
  // ワールド2：クイズ障害物レース
  // ==========================================================================
  function createRaceState() {
    return {
      dist: 0,
      target: 1000,
      spd: 24,
      boostSec: 0,
      quizOk: 0,
      rivals: [
        { name: "AIランナー・カイ", icon: "🤖", dist: 0, baseSpd: 31 },
        { name: "AIランナー・ミナ", icon: "🦊", dist: 0, baseSpd: 26 }
      ],
      paused: false,
      ended: false,
      won: false,
      rankPos: 1,
      msg: "『🏃 ダッシュ』連打と『⚡ クイズ加速ゲート』でAIライバルを抜き去り1,000mゴールを目指せ！"
    };
  }

  function stepRace(rs, dtSec) {
    if (!rs || rs.paused || rs.ended) return;
    if (rs.boostSec > 0) rs.boostSec = Math.max(0, rs.boostSec - dtSec);
    var curSpd = rs.spd + (rs.boostSec > 0 ? 45 : 0);
    rs.dist = Math.min(rs.target, rs.dist + curSpd * dtSec);
    rs.rivals.forEach(function (rv, idx) {
      rv.dist = Math.min(rs.target, rv.dist + (rv.baseSpd + (idx === 0 ? 3 : 2) * Math.sin(rs.dist * 0.02)) * dtSec);
    });
    var pos = 1;
    rs.rivals.forEach(function (rv) { if (rv.dist > rs.dist) pos++; });
    rs.rankPos = pos;
    if (rs.dist >= rs.target) {
      rs.ended = true;
      rs.won = pos === 1;
      if (rs.won) {
        data.worldClears.race = (data.worldClears.race || 0) + 1;
        data.craftCoins += 90;
        saveData();
        var rw = Hub.awardReward("craft_verse", { pts: 50 + rs.quizOk * 8, gold: 240, score: 1200 + rs.quizOk * 150, rank: "S" });
        rs.msg = "🥇 1位ゴール優勝！報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
      } else {
        rs.msg = "🏁 " + pos + "位フィニッシュ！クイズ加速ゲートを活用して1位を狙おう！";
      }
    }
  }

  function applyRaceQuiz(rs, ok) {
    if (ok) {
      rs.quizOk++;
      rs.dist = Math.min(rs.target, rs.dist + 135);
      rs.boostSec = 4.5;
      rs.msg = "⚡ クイズ大正解！障害物を一気突破（+135m ＆ 4.5秒ターボ加速）！";
      stepRace(rs, 0.05);
    } else {
      rs.msg = "惜しい！障害物に少しつまずいた…連打ダッシュで巻き返そう！";
    }
  }

  // ==========================================================================
  // ワールド3：知恵カフェ経営タイクーン
  // ==========================================================================
  function createTycoonState() {
    var lv = {};
    TYCOON_FACILITIES.forEach(function (f) { lv[f.id] = 0; });
    return {
      coins: 80,
      totalEarned: 80,
      goalCoins: 3000,
      levels: lv,
      cps: 2,
      boostUntil: 0,
      quizOk: 0,
      cleared: false,
      msg: "設備を増設して星コインを自動生産！『💡 経営クイズ』正解で臨時ボーナス＆20秒間2倍フィーバー！"
    };
  }

  function facilityCost(ts, fid) {
    var f = TYCOON_FACILITIES.find(function (x) { return x.id === fid; });
    if (!f) return 999999;
    return Math.round(f.baseCost * Math.pow(1.42, ts.levels[fid] || 0));
  }

  function recalcTycoonCps(ts) {
    var sum = 2;
    TYCOON_FACILITIES.forEach(function (f) { sum += (ts.levels[f.id] || 0) * f.cps; });
    ts.cps = sum;
  }

  function buyFacility(ts, fid) {
    var f = TYCOON_FACILITIES.find(function (x) { return x.id === fid; });
    if (!f) return { ok: false, msg: "設備が見つかりません。" };
    var cost = facilityCost(ts, fid);
    if (ts.coins < cost) return { ok: false, msg: "星コインが足りません（必要：" + cost + "）" };
    ts.coins -= cost;
    ts.levels[fid] = (ts.levels[fid] || 0) + 1;
    recalcTycoonCps(ts);
    Hub.playSE("confirm");
    ts.msg = "🏪 『" + f.name + " Lv." + ts.levels[fid] + "』を開設！毎秒収益が " + ts.cps + "/秒 に上昇！";
    return { ok: true, level: ts.levels[fid], cps: ts.cps };
  }

  function applyTycoonQuizBoost(ts, ok) {
    if (ok) {
      ts.quizOk++;
      var bonus = Math.max(150, Math.round(ts.cps * 14));
      ts.coins += bonus;
      ts.totalEarned += bonus;
      ts.boostUntil = Date.now() + 20000;
      ts.msg = "📈 経営クイズ正解！特別助成金 +" + bonus + "コイン ＆ 20秒間収益2倍！";
    } else {
      ts.msg = "惜しい！市場調査をやり直して再挑戦しよう！";
    }
    checkTycoonGoal(ts);
  }

  function checkTycoonGoal(ts) {
    if (!ts.cleared && ts.totalEarned >= ts.goalCoins) {
      ts.cleared = true;
      data.worldClears.tycoon = (data.worldClears.tycoon || 0) + 1;
      data.craftCoins += 100;
      saveData();
      var rw = Hub.awardReward("craft_verse", { pts: 55 + ts.quizOk * 8, gold: 260, score: Math.round(ts.totalEarned), rank: "S" });
      ts.msg = "👑 知恵カフェ大繁盛（累計" + Math.round(ts.totalEarned) + "コイン達成）！報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
      return rw;
    }
    return null;
  }

  function tickTycoon(ts, dtSec) {
    var mult = Date.now() < (ts.boostUntil || 0) ? 2 : 1;
    var gain = ts.cps * mult * dtSec;
    ts.coins += gain;
    ts.totalEarned += gain;
    checkTycoonGoal(ts);
  }

  // ==========================================================================
  // ワールド4：星鬼ごっこサバイバル
  // ==========================================================================
  function createTagState() {
    return {
      w: 560, h: 300,
      p: { x: 60, y: 150, hp: 3, invuln: 0 },
      barrierUntil: 0,
      chasers: [
        { x: 460, y: 60, spd: 1.55, icon: "👾" },
        { x: 460, y: 240, spd: 1.35, icon: "👻" }
      ],
      orbs: [
        { x: 180, y: 55, got: false },
        { x: 310, y: 150, got: false },
        { x: 470, y: 150, got: false },
        { x: 200, y: 245, got: false },
        { x: 390, y: 65, got: false }
      ],
      quizOk: 0,
      paused: false,
      ended: false,
      won: false,
      msg: "チェイサーから逃げつつ5つの知恵オーブを集めよう！ピンチは『🛡️ クイズバリア』で敵を凍結！"
    };
  }

  function activateTagBarrier(tg, ok) {
    if (ok) {
      tg.quizOk++;
      tg.barrierUntil = Date.now() + 7000;
      tg.msg = "🛡️ クイズバリア発動！7秒間チェイサー凍結＆無敵！今だオーブを集めろ！";
    } else {
      tg.msg = "惜しい！バリア起動失敗…回避しながら再挑戦しよう！";
    }
  }

  function stepTag(tg, keys) {
    if (!tg || tg.paused || tg.ended) return;
    var p = tg.p;
    if (p.invuln > 0) p.invuln--;
    var spd = 3.4;
    if (keys.left) p.x = Math.max(16, p.x - spd);
    if (keys.right) p.x = Math.min(tg.w - 16, p.x + spd);
    if (keys.up) p.y = Math.max(16, p.y - spd);
    if (keys.down) p.y = Math.min(tg.h - 16, p.y + spd);

    var frozen = Date.now() < (tg.barrierUntil || 0);
    if (!frozen) {
      tg.chasers.forEach(function (ch) {
        var dx = p.x - ch.x, dy = p.y - ch.y;
        var d = Math.max(1, Math.hypot(dx, dy));
        ch.x += (dx / d) * ch.spd;
        ch.y += (dy / d) * ch.spd;
        if (d < 22 && p.invuln <= 0) {
          p.hp--;
          p.invuln = 65;
          ch.x = Math.max(20, Math.min(tg.w - 20, ch.x - (dx / d) * 70));
          ch.y = Math.max(20, Math.min(tg.h - 20, ch.y - (dy / d) * 70));
          Hub.playSE("wrong");
          if (p.hp <= 0) {
            tg.ended = true; tg.won = false;
            tg.msg = "💥 捕まってしまった！クイズバリアを使ってリトライしよう！";
          } else {
            tg.msg = "⚠ 接触！残りハート ❤️×" + p.hp;
          }
        }
      });
    }

    var gotCnt = 0;
    tg.orbs.forEach(function (ob) {
      if (!ob.got && Math.hypot(p.x - ob.x, p.y - ob.y) < 22) {
        ob.got = true;
        Hub.playSE("spark");
      }
      if (ob.got) gotCnt++;
    });
    if (gotCnt >= tg.orbs.length) {
      tg.ended = true; tg.won = true;
      data.worldClears.tag = (data.worldClears.tag || 0) + 1;
      data.craftCoins += 85;
      saveData();
      var rw = Hub.awardReward("craft_verse", { pts: 50 + tg.quizOk * 8, gold: 240, score: 1000 + p.hp * 200, rank: p.hp === 3 ? "S" : "A" });
      tg.msg = "🏆 全5オーブ回収＆完全生還！報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
    }
  }

  // ==========================================================================
  // メインUIレンダラー
  // ==========================================================================
  function renderCraftVerse(stageEl) {
    loadData();
    var mode = "lobby"; // lobby | obby | race | tycoon | tag | editor
    var editorCourse = { title: "マイ星アスレチック", grid: PRESET_COURSES[0].grid.slice() };
    var editorBrush = "#";
    var editorTesting = false;
    var shareNote = "";
    var activeTimers = [];
    var activeRaf = 0;
    var activeKeyHandlers = [];

    function stopSubLoop() {
      if (activeRaf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(activeRaf);
      activeRaf = 0;
      while (activeTimers.length) {
        try { clearInterval(activeTimers.pop()); } catch (_) { void _; }
      }
      while (activeKeyHandlers.length) {
        var h = activeKeyHandlers.pop();
        if (window.removeEventListener) window.removeEventListener(h.ev, h.fn);
      }
    }

    function addKey(ev, fn) {
      if (window.addEventListener) window.addEventListener(ev, fn);
      activeKeyHandlers.push({ ev: ev, fn: fn });
    }

    function drawCourseCanvas(cv, st) {
      if (!cv || !cv.getContext) return;
      var ctx = cv.getContext("2d");
      if (!ctx) return;
      var nowSec = Date.now() * 0.001;
      var bg = ctx.createLinearGradient(0, 0, 0, cv.height);
      bg.addColorStop(0, "#020617"); bg.addColorStop(0.55, "#1e1b4b"); bg.addColorStop(1, "#0f172a");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
      for (var sr = 0; sr < 18; sr++) {
        var sx = (sr * 67 + 19) % cv.width, sy = (sr * 29 + 11) % (cv.height * 0.7);
        ctx.fillStyle = "rgba(224,242,254," + (0.35 + 0.5 * Math.abs(Math.sin(nowSec * 2 + sr))).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      for (var r = 0; r < UGC_ROWS; r++) {
        for (var c = 0; c < UGC_COLS; c++) {
          var ch = st.grid[r][c];
          var x = c * TILE, y = r * TILE;
          var key = r + "," + c;
          if (ch === "#") {
            var tg = ctx.createLinearGradient(x, y, x, y + TILE);
            tg.addColorStop(0, "#334155"); tg.addColorStop(1, "#1e293b");
            ctx.fillStyle = tg; ctx.fillRect(x, y, TILE, TILE);
            ctx.fillStyle = "#38bdf8"; ctx.fillRect(x, y, TILE, 5);
            ctx.fillStyle = "#bae6fd"; ctx.fillRect(x, y, TILE, 2);
            ctx.strokeStyle = "rgba(15,23,42,0.55)"; ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
          } else if (ch === "^") {
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.moveTo(x + 4, y + TILE); ctx.lineTo(x + TILE * 0.5, y + 6); ctx.lineTo(x + TILE - 4, y + TILE); ctx.closePath(); ctx.fill();
          } else if (ch === "J") {
            ctx.fillStyle = "#16a34a"; ctx.fillRect(x + 3, y + 20, TILE - 6, 12);
            ctx.fillStyle = "#4ade80"; ctx.fillRect(x + 3, y + 18, TILE - 6, 4);
            ctx.font = "15px sans-serif"; ctx.fillText("🌀", x + 8, y + 17);
          } else if (ch === "Q" && !st.unlockedGates[key]) {
            ctx.fillStyle = "#eab308"; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = "#fef9c3"; ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
            ctx.font = "17px sans-serif"; ctx.fillText("🔑", x + 7, y + 23);
          } else if (ch === "C" && !st.collectedCoins[key]) {
            var cw = Math.max(3, 7 * Math.abs(Math.cos(nowSec * 5 + c)));
            ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.ellipse(x + TILE * 0.5, y + TILE * 0.5, cw, 8, 0, 0, Math.PI * 2); ctx.fill();
          } else if (ch === "G") {
            ctx.fillStyle = "#e2e8f0"; ctx.fillRect(x + 12, y + 4, 3, TILE - 4);
            ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.moveTo(x + 15, y + 5); ctx.lineTo(x + 30, y + 11); ctx.lineTo(x + 15, y + 18); ctx.closePath(); ctx.fill();
          } else if (ch === "S") {
            ctx.fillStyle = "rgba(56,189,248,0.22)"; ctx.fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
          }
        }
      }
      // 進行方向に応じて左右反転＆歩行アニメする立体カスタムアバター
      if (typeof st.p.vx === "number") {
        if (st.p.vx < -0.15) st.p.facing = -1;
        else if (st.p.vx > 0.15) st.p.facing = 1;
      }
      var dir = st.p.facing === -1 ? -1 : 1;
      var av = data.avatar;
      var pcx = st.p.x + st.p.w * 0.5, pcy = st.p.y + st.p.h;
      var spd = Math.abs(st.p.vx || 0);
      var leg = spd > 0.2 ? Math.sin(nowSec * 14) * 4 : 0;
      ctx.save();
      ctx.translate(pcx, pcy);
      ctx.scale(dir, 1);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(-5 - leg * 0.6, -7, 4.5, 7); ctx.fillRect(1 + leg * 0.6, -7, 4.5, 7);
      ctx.fillStyle = av.col || "#38bdf8";
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-8, -19, 16, 13, 4) : ctx.rect(-8, -19, 16, 13); ctx.fill();
      ctx.fillStyle = "#fed7aa"; ctx.beginPath(); ctx.arc(1, -24, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(4.5, -24.5, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(0.5, -26.5, 7.2, Math.PI, 0); ctx.fill();
      ctx.fillRect(2, -27, 8, 2.2);
      ctx.font = "12px sans-serif"; ctx.textAlign = "center"; ctx.fillText(av.hat || "", 0, -33);
      ctx.restore();
    }
    function mountCourseRunner(host, courseObj, isUgc) {
      var st = createCourseRunState(courseObj, isUgc);
      var keys = { left: false, right: false, jump: false };
      v17cvSetSafeHtml(host,
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
        '  <strong style="color:#fde047;">🗼 ' + Hub.esc(st.title) + '</strong>' +
        '  <span id="v17-cv-hud" class="v17-mh-pill">🪙0 ｜ 🏆0点</span>' +
        '  <div style="display:flex;gap:5px;">' +
        '    <button type="button" id="v17-cv-retry" class="v17-mh-btn sec" style="font-size:11px;">🔄 やり直し</button>' +
        (isUgc ? '<button type="button" id="v17-cv-backedit" class="v17-mh-btn" style="font-size:11px;">✏️ エディタへ戻る</button>' : '') +
        '  </div>' +
        '</div>' +
        '<canvas id="v17-cv-canvas" width="' + (UGC_COLS * TILE) + '" height="' + (UGC_ROWS * TILE) + '" style="width:100%;max-width:100%;height:auto;display:block;margin:0 auto;border-radius:10px;border:2px solid #38bdf8;"></canvas>' +
        '<div id="v17-cv-msg" style="margin-top:6px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,0.88);border:1px solid #facc15;font-size:12px;color:#fef08a;text-align:center;">' + Hub.esc(st.msg) + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:7px;">' +
        '  <div style="display:flex;gap:6px;">' +
        '    <button type="button" class="v17-mh-btn sec" data-cvk="left" style="min-width:56px;min-height:40px;">◀ 左</button>' +
        '    <button type="button" class="v17-mh-btn sec" data-cvk="right" style="min-width:56px;min-height:40px;">右 ▶</button>' +
        '  </div>' +
        '  <div style="font-size:11px;color:#93c5fd;">PC：←→移動 / Space・↑ジャンプ</div>' +
        '  <button type="button" class="v17-mh-btn pri" data-cvk="jump" style="min-width:86px;min-height:40px;">⬆ ジャンプ</button>' +
        '</div>');

      var cv = host.querySelector("#v17-cv-canvas");
      var updateHud = function () {
        var h = host.querySelector("#v17-cv-hud");
        if (h) h.textContent = "🪙" + st.coins + " ｜ 🏆" + st.score + "点";
        var m = host.querySelector("#v17-cv-msg");
        if (m) m.textContent = st.msg;
      };
      var hooks = {
        onSound: function (k) { Hub.playSE(k); },
        onQuizGate: function (gKey) {
          st.paused = true;
          keys.left = keys.right = keys.jump = false;
          Hub.openQuizOverlay(stageEl, { title: "🔑 クイズゲート解錠！正解で扉オープン＆チェックポイント更新！" }, function (res) {
            unlockCourseGate(st, gKey, !!(res && res.ok));
            st.paused = false;
            updateHud();
          });
        },
        onWin: function () { updateHud(); }
      };

      addKey("keydown", function (ev) {
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") { keys.left = true; ev.preventDefault(); }
        else if (ev.code === "ArrowRight" || ev.code === "KeyD") { keys.right = true; ev.preventDefault(); }
        else if (ev.code === "ArrowUp" || ev.code === "KeyW" || ev.code === "Space") { keys.jump = true; ev.preventDefault(); }
      });
      addKey("keyup", function (ev) {
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") keys.left = false;
        else if (ev.code === "ArrowRight" || ev.code === "KeyD") keys.right = false;
        else if (ev.code === "ArrowUp" || ev.code === "KeyW" || ev.code === "Space") keys.jump = false;
      });
      host.querySelectorAll("[data-cvk]").forEach(function (b) {
        var k = b.getAttribute("data-cvk");
        b.addEventListener("pointerdown", function (e) { if (e && e.preventDefault) e.preventDefault(); keys[k] = true; });
        var off = function () { keys[k] = false; };
        b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
      });
      var rb = host.querySelector("#v17-cv-retry");
      if (rb) rb.addEventListener("click", function () { stopSubLoop(); mountCourseRunner(host, courseObj, isUgc); });
      var be = host.querySelector("#v17-cv-backedit");
      if (be) be.addEventListener("click", function () { editorTesting = false; render(); });

      var loop = function () {
        stepCoursePhysics(st, keys, hooks);
        drawCourseCanvas(cv, st);
        updateHud();
        if (typeof requestAnimationFrame === "function") activeRaf = requestAnimationFrame(loop);
      };
      drawCourseCanvas(cv, st);
      if (typeof requestAnimationFrame === "function") activeRaf = requestAnimationFrame(loop);
    }

    function render() {
      stopSubLoop();
      var av = data.avatar;
      var navTabs = [
        { id: "lobby",  label: "🧑‍🚀 アバター＆広場" },
        { id: "obby",   label: "🗼 天空アスレチック塔" },
        { id: "race",   label: "🏁 クイズ障害物レース" },
        { id: "tycoon", label: "🏪 知恵カフェ経営" },
        { id: "tag",    label: "👻 星鬼ごっこ" },
        { id: "editor", label: "✏️ UGCコース創作" }
      ];

      v17cvSetSafeHtml(stageEl,
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        '  <strong style="color:#fde047;">🧱 クラフト・バース（マルチワールド＆UGCクリエイター広場）</strong>' +
        '  <span class="v17-mh-pill">' + av.hat + av.body + ' ' + Hub.esc(av.nick) + ' ｜ 🪙クラフトコイン ' + data.craftCoins + '</span>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">' +
        navTabs.map(function (t) {
          return '<button type="button" class="v17-mh-btn sec ' + (mode === t.id ? "active" : "") + '" style="font-size:11.5px;padding:4px 9px;" data-cvm="' + t.id + '">' + t.label + '</button>';
        }).join("") +
        '</div>' +
        '<div id="v17-cv-body"></div>');

      stageEl.querySelectorAll("[data-cvm]").forEach(function (b) {
        b.addEventListener("click", function () { mode = b.getAttribute("data-cvm"); editorTesting = false; Hub.playSE("cursor"); render(); });
      });

      var body = stageEl.querySelector("#v17-cv-body");
      if (!body) return;

      if (mode === "lobby") {
        var wc = data.worldClears;
        v17cvSetSafeHtml(body,
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">' +
          '  <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.88);border:1.5px solid ' + av.col + ';">' +
          '    <div style="font-weight:900;color:#fde047;margin-bottom:6px;">🧑‍🚀 アバターカスタマイズ</div>' +
          '    <div style="text-align:center;margin:8px 0;"><div style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:76px;height:76px;border-radius:16px;background:' + av.col + ';border:3px solid #fef08a;">' +
          '      <span style="font-size:18px;line-height:1;">' + av.hat + '</span><span style="font-size:32px;line-height:1;">' + av.body + '</span></div></div>' +
          '    <div style="margin-bottom:6px;"><input id="v17-cv-nick" value="' + Hub.esc(av.nick) + '" maxlength="12" style="width:100%;box-sizing:border-box;padding:5px 8px;border-radius:7px;background:#1e293b;color:#fff;border:1px solid #64748b;font-size:12px;" placeholder="アバター名"></div>' +
          '    <div style="font-size:11px;color:#93c5fd;margin-bottom:3px;">頭アクセ：' + AVATAR_HATS.map(function (h) { return '<button type="button" class="v17-mh-btn sec" style="padding:2px 6px;margin:2px;" data-avh="' + h + '">' + h + '</button>'; }).join("") + '</div>' +
          '    <div style="font-size:11px;color:#93c5fd;margin-bottom:3px;">スタイル：' + AVATAR_BODIES.map(function (b) { return '<button type="button" class="v17-mh-btn sec" style="padding:2px 6px;margin:2px;" data-avb="' + b + '">' + b + '</button>'; }).join("") + '</div>' +
          '    <div style="font-size:11px;color:#93c5fd;">オーラ色：' + AVATAR_COLORS.map(function (c) { return '<button type="button" style="width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:' + c + ';margin:2px;cursor:pointer;" data-avc="' + c + '"></button>'; }).join("") + '</div>' +
          '  </div>' +
          '  <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid #475569;">' +
          '    <div style="font-weight:900;color:#7dd3fc;margin-bottom:8px;">🌍 ワールドポータル（1タップで参加）</div>' +
          '    <div style="display:flex;flex-direction:column;gap:6px;">' +
          '      <button type="button" class="v17-mh-btn pri" data-cvm2="obby">🗼 天空アスレチック塔（クリア ' + wc.obby + '回）</button>' +
          '      <button type="button" class="v17-mh-btn pri" data-cvm2="race">🏁 クイズ障害物レース（優勝 ' + wc.race + '回）</button>' +
          '      <button type="button" class="v17-mh-btn pri" data-cvm2="tycoon">🏪 知恵カフェ経営タイクーン（達成 ' + wc.tycoon + '回）</button>' +
          '      <button type="button" class="v17-mh-btn pri" data-cvm2="tag">👻 星鬼ごっこサバイバル（生還 ' + wc.tag + '回）</button>' +
          '      <button type="button" class="v17-mh-btn" data-cvm2="editor">✏️ UGCコース創作＆共有コード（保存 ' + data.savedCourses.length + '作）</button>' +
          '    </div>' +
          '  </div>' +
          '</div>');
        var nInp = body.querySelector("#v17-cv-nick");
        if (nInp) nInp.addEventListener("change", function () { updateAvatar({ nick: nInp.value }); render(); });
        body.querySelectorAll("[data-avh]").forEach(function (b) { b.addEventListener("click", function () { updateAvatar({ hat: b.getAttribute("data-avh") }); render(); }); });
        body.querySelectorAll("[data-avb]").forEach(function (b) { b.addEventListener("click", function () { updateAvatar({ body: b.getAttribute("data-avb") }); render(); }); });
        body.querySelectorAll("[data-avc]").forEach(function (b) { b.addEventListener("click", function () { updateAvatar({ col: b.getAttribute("data-avc") }); render(); }); });
        body.querySelectorAll("[data-cvm2]").forEach(function (b) { b.addEventListener("click", function () { mode = b.getAttribute("data-cvm2"); Hub.playSE("cursor"); render(); }); });
      } else if (mode === "obby") {
        var obIdx = Math.max(0, Math.min(PRESET_COURSES.length - 1, Number(body._obbyIdx || 0)));
        v17cvSetSafeHtml(body,
          '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;padding:6px 8px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid #38bdf8;">' +
          '<strong style="font-size:11px;color:#fde047;width:100%;">🏔️ 公式アスレチック選択（全' + PRESET_COURSES.length + 'コース）：</strong>' +
          PRESET_COURSES.map(function (pr, idx) {
            return '<button type="button" class="v17-mh-btn ' + (idx === obIdx ? "active" : "sec") + '" style="font-size:10.5px;padding:3px 7px;" data-obc="' + idx + '">' + Hub.esc(pr.title) + '</button>';
          }).join("") +
          '</div><div id="v17-cv-obhost"></div>');
        var obHost = body.querySelector("#v17-cv-obhost");
        mountCourseRunner(obHost, PRESET_COURSES[obIdx], false);
        body.querySelectorAll("[data-obc]").forEach(function (b) {
          b.addEventListener("click", function () {
            body._obbyIdx = Number(b.getAttribute("data-obc"));
            Hub.playSE("cursor");
            render();
          });
        });
      } else if (mode === "race") {
        var rs = createRaceState();
        v17cvSetSafeHtml(body,
          '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.9);border:1.5px solid #38bdf8;">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '    <strong style="color:#fde047;">🏁 クイズ障害物レース（1,000m）</strong>' +
          '    <span id="v17-rc-pos" class="v17-mh-pill">現在 1位</span>' +
          '  </div>' +
          '  <div id="v17-rc-tracks" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;"></div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">' +
          '    <button type="button" id="v17-rc-dash" class="v17-mh-btn pri" style="padding:10px 18px;font-size:13.5px;">🏃 ダッシュ（連打で前進！）</button>' +
          '    <button type="button" id="v17-rc-quiz" class="v17-mh-btn" style="padding:10px 18px;font-size:13.5px;">⚡ クイズ加速ゲート(+135m＆ターボ)</button>' +
          '    <button type="button" id="v17-rc-retry" class="v17-mh-btn sec">🔄 リトライ</button>' +
          '  </div>' +
          '  <div id="v17-rc-msg" style="margin-top:8px;font-size:12px;color:#fef08a;text-align:center;"></div>' +
          '</div>');
        var paintRace = function () {
          var tr = body.querySelector("#v17-rc-tracks");
          if (tr) {
            var rows = [{ name: av.nick + "（あなた）", icon: av.body, dist: rs.dist, col: av.col }].concat(rs.rivals.map(function (r) { return { name: r.name, icon: r.icon, dist: r.dist, col: "#f87171" }; }));
            v17cvSetSafeHtml(tr, rows.map(function (x) {
              var pct = Math.min(100, Math.round((x.dist / rs.target) * 100));
              return '<div><div style="display:flex;justify-content:space-between;font-size:11.5px;"><span>' + x.icon + ' ' + Hub.esc(x.name) + '</span><span>' + Math.round(x.dist) + 'm / ' + rs.target + 'm</span></div>' +
                '<div style="height:12px;background:#1e293b;border-radius:999px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + x.col + ';"></div></div></div>';
            }).join(""));
          }
          var pEl = body.querySelector("#v17-rc-pos"); if (pEl) pEl.textContent = "現在 " + rs.rankPos + "位";
          var mEl = body.querySelector("#v17-rc-msg"); if (mEl) mEl.textContent = rs.msg;
        };
        var _cvEl = body.querySelector("#v17-rc-dash"); if (_cvEl) _cvEl.addEventListener("click", function () {
          if (rs.paused || rs.ended) return;
          rs.dist = Math.min(rs.target, rs.dist + 22);
          Hub.playSE("cursor");
          stepRace(rs, 0.05);
          paintRace();
        });
        var _cvEl = body.querySelector("#v17-rc-quiz"); if (_cvEl) _cvEl.addEventListener("click", function () {
          if (rs.paused || rs.ended) return;
          rs.paused = true;
          Hub.openQuizOverlay(stageEl, { title: "⚡ クイズ加速ゲート！正解で+135m＆ターボ発動！" }, function (res) {
            rs.paused = false;
            applyRaceQuiz(rs, !!(res && res.ok));
            paintRace();
          });
        });
        var _cvEl = body.querySelector("#v17-rc-retry"); if (_cvEl) _cvEl.addEventListener("click", function () { rs = createRaceState(); paintRace(); });
        var rIv = setInterval(function () { stepRace(rs, 0.2); paintRace(); }, 200);
        if (rIv && rIv.unref) rIv.unref();
        activeTimers.push(rIv);
        paintRace();
      } else if (mode === "tycoon") {
        var ts = createTycoonState();
        var paintTycoon = function () {
          var boosted = Date.now() < (ts.boostUntil || 0);
          var pct = Math.min(100, Math.round((ts.totalEarned / ts.goalCoins) * 100));
          v17cvSetSafeHtml(body,
            '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.9);border:1.5px solid #f59e0b;">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
            '    <strong style="color:#fde047;">🏪 知恵カフェ経営タイクーン（目標：累計' + ts.goalCoins + 'コイン）</strong>' +
            '    <span class="v17-mh-pill">🪙 ' + Math.floor(ts.coins) + ' ｜ 生産 +' + (ts.cps * (boosted ? 2 : 1)) + '/秒' + (boosted ? " 🔥2倍中!" : "") + '</span>' +
            '  </div>' +
            '  <div style="height:8px;background:#334155;border-radius:999px;overflow:hidden;margin-bottom:8px;"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#f59e0b,#4ade80);"></div></div>' +
            '  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">' +
            '    <button type="button" id="v17-ty-serve" class="v17-mh-btn pri">☕ 接客して稼ぐ(+15)</button>' +
            '    <button type="button" id="v17-ty-quiz" class="v17-mh-btn">💡 経営戦略クイズ（ボーナス＆2倍ブースト）</button>' +
            '  </div>' +
            '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;">' +
            TYCOON_FACILITIES.map(function (f) {
              var cost = facilityCost(ts, f.id);
              return '<div style="padding:7px 9px;border-radius:8px;background:rgba(30,41,59,0.88);border:1px solid #475569;display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<div style="font-size:11.5px;"><strong>' + f.icon + ' ' + Hub.esc(f.name) + '</strong> Lv.' + (ts.levels[f.id] || 0) + '<div style="color:#93c5fd;">+' + f.cps + '/秒</div></div>' +
                '<button type="button" class="v17-mh-btn ' + (ts.coins >= cost ? "" : "sec") + '" style="font-size:11px;" data-tyb="' + f.id + '"' + (ts.coins >= cost ? "" : " disabled") + '>投資 ' + cost + '</button></div>';
            }).join("") +
            '  </div>' +
            '  <div style="margin-top:8px;font-size:12px;color:#fef08a;text-align:center;">' + Hub.esc(ts.msg) + '</div>' +
            '</div>');
          var _cvEl = body.querySelector("#v17-ty-serve"); if (_cvEl) _cvEl.addEventListener("click", function () { ts.coins += 15; ts.totalEarned += 15; checkTycoonGoal(ts); Hub.playSE("cursor"); paintTycoon(); });
          var _cvEl = body.querySelector("#v17-ty-quiz"); if (_cvEl) _cvEl.addEventListener("click", function () {
            Hub.openQuizOverlay(stageEl, { title: "💡 経営戦略クイズ！正解で助成金＆20秒間収益2倍！" }, function (res) {
              applyTycoonQuizBoost(ts, !!(res && res.ok));
              paintTycoon();
            });
          });
          body.querySelectorAll("[data-tyb]").forEach(function (b) {
            b.addEventListener("click", function () { buyFacility(ts, b.getAttribute("data-tyb")); paintTycoon(); });
          });
        };
        var tIv = setInterval(function () { tickTycoon(ts, 0.5); paintTycoon(); }, 500);
        if (tIv && tIv.unref) tIv.unref();
        activeTimers.push(tIv);
        paintTycoon();
      } else if (mode === "tag") {
        var tg = createTagState();
        var tKeys = { left: false, right: false, up: false, down: false };
        v17cvSetSafeHtml(body,
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
          '  <strong style="color:#fde047;">👻 星鬼ごっこサバイバル（オーブ5個回収）</strong>' +
          '  <span id="v17-tg-hud" class="v17-mh-pill">❤️×3 ｜ 🔮0/5</span>' +
          '  <div style="display:flex;gap:5px;"><button type="button" id="v17-tg-bar" class="v17-mh-btn">🛡️ クイズバリア(敵凍結)</button><button type="button" id="v17-tg-re" class="v17-mh-btn sec">🔄</button></div>' +
          '</div>' +
          '<canvas id="v17-tg-cv" width="560" height="300" style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto;border-radius:10px;border:2px solid #a855f7;background:#020617;"></canvas>' +
          '<div id="v17-tg-msg" style="margin-top:6px;font-size:12px;color:#fef08a;text-align:center;">' + Hub.esc(tg.msg) + '</div>' +
          '<div style="display:flex;justify-content:center;gap:6px;margin-top:6px;">' +
          '  <button type="button" class="v17-mh-btn sec" data-tgk="left">◀</button><button type="button" class="v17-mh-btn sec" data-tgk="up">▲</button><button type="button" class="v17-mh-btn sec" data-tgk="down">▼</button><button type="button" class="v17-mh-btn sec" data-tgk="right">▶</button>' +
          '</div>');
        var cv2 = body.querySelector("#v17-tg-cv");
        addKey("keydown", function (ev) {
          if (ev.code === "ArrowLeft" || ev.code === "KeyA") { tKeys.left = true; ev.preventDefault(); }
          else if (ev.code === "ArrowRight" || ev.code === "KeyD") { tKeys.right = true; ev.preventDefault(); }
          else if (ev.code === "ArrowUp" || ev.code === "KeyW") { tKeys.up = true; ev.preventDefault(); }
          else if (ev.code === "ArrowDown" || ev.code === "KeyS") { tKeys.down = true; ev.preventDefault(); }
        });
        addKey("keyup", function (ev) {
          if (ev.code === "ArrowLeft" || ev.code === "KeyA") tKeys.left = false;
          else if (ev.code === "ArrowRight" || ev.code === "KeyD") tKeys.right = false;
          else if (ev.code === "ArrowUp" || ev.code === "KeyW") tKeys.up = false;
          else if (ev.code === "ArrowDown" || ev.code === "KeyS") tKeys.down = false;
        });
        body.querySelectorAll("[data-tgk]").forEach(function (b) {
          var k = b.getAttribute("data-tgk");
          b.addEventListener("pointerdown", function () { tKeys[k] = true; });
          var off = function () { tKeys[k] = false; };
          b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
        });
        var _cvEl = body.querySelector("#v17-tg-bar"); if (_cvEl) _cvEl.addEventListener("click", function () {
          if (tg.paused || tg.ended) return;
          tg.paused = true;
          Hub.openQuizOverlay(stageEl, { title: "🛡️ クイズバリア起動！正解で7秒間チェイサー凍結＆無敵！" }, function (res) {
            tg.paused = false;
            activateTagBarrier(tg, !!(res && res.ok));
          });
        });
        var _cvEl = body.querySelector("#v17-tg-re"); if (_cvEl) _cvEl.addEventListener("click", function () { tg = createTagState(); });
        var tagLoop = function () {
          stepTag(tg, tKeys);
          if (cv2 && cv2.getContext) {
            var ctx = cv2.getContext("2d");
            ctx.fillStyle = "#090d1f"; ctx.fillRect(0, 0, tg.w, tg.h);
            var frozen = Date.now() < (tg.barrierUntil || 0);
            tg.orbs.forEach(function (ob) { if (!ob.got) { ctx.font = "20px sans-serif"; ctx.fillText("🔮", ob.x - 10, ob.y + 7); } });
            tg.chasers.forEach(function (ch) { ctx.font = "22px sans-serif"; ctx.fillText(frozen ? "🧊" : ch.icon, ch.x - 11, ch.y + 8); });
            ctx.fillStyle = frozen ? "#facc15" : av.col;
            ctx.beginPath(); ctx.arc(tg.p.x, tg.p.y, 14, 0, Math.PI * 2); ctx.fill();
            ctx.font = "17px sans-serif"; ctx.fillText(av.body, tg.p.x - 9, tg.p.y + 6);
          }
          var gotN = tg.orbs.filter(function (o) { return o.got; }).length;
          var h = body.querySelector("#v17-tg-hud"); if (h) h.textContent = "❤️×" + tg.p.hp + " ｜ 🔮" + gotN + "/5";
          var m = body.querySelector("#v17-tg-msg"); if (m) m.textContent = tg.msg;
          if (typeof requestAnimationFrame === "function") activeRaf = requestAnimationFrame(tagLoop);
        };
        if (typeof requestAnimationFrame === "function") activeRaf = requestAnimationFrame(tagLoop);
      } else {
        // UGCコースエディタ＆テストプレイ＆共有コード
        if (editorTesting) {
          mountCourseRunner(body, editorCourse, true);
          return;
        }
        var brushes = [
          { ch: "#", l: "🧱床" }, { ch: ".", l: "🧹消す" }, { ch: "J", l: "🌀バネ" },
          { ch: "^", l: "▲トゲ" }, { ch: "Q", l: "🔑クイズ門" }, { ch: "C", l: "🪙コイン" },
          { ch: "S", l: "🚀開始" }, { ch: "G", l: "🚩ゴール" }
        ];
        var gridCells = "";
        for (var r = 0; r < UGC_ROWS; r++) {
          for (var c = 0; c < UGC_COLS; c++) {
            var ch = editorCourse.grid[r][c];
            var lbl = ({ "#": "🧱", ".": "", "J": "🌀", "^": "▲", "Q": "🔑", "C": "🪙", "S": "🚀", "G": "🚩" })[ch] || "";
            var bg = ch === "#" ? "#334155" : (ch === "Q" ? "#854d0e" : "#0f172a");
            gridCells += '<button type="button" data-ec="' + r + ',' + c + '" style="aspect-ratio:1/1;border:1px solid #334155;background:' + bg + ';color:#fff;font-size:13px;padding:0;cursor:pointer;">' + lbl + '</button>';
          }
        }
        v17cvSetSafeHtml(body,
          '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.9);border:1.5px solid #a78bfa;">' +
          '  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:7px;">' +
          '    <input id="v17-ed-title" value="' + Hub.esc(editorCourse.title) + '" maxlength="24" style="flex:1 1 160px;padding:5px 8px;border-radius:7px;background:#1e293b;color:#fff;border:1px solid #64748b;font-size:12px;">' +
          '    <button type="button" id="v17-ed-play" class="v17-mh-btn pri">▶ 即テストプレイ</button>' +
          '    <button type="button" id="v17-ed-save" class="v17-mh-btn">💾 ローカル保存</button>' +
          '  </div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px;">' +
          brushes.map(function (b) { return '<button type="button" class="v17-mh-btn sec ' + (editorBrush === b.ch ? "active" : "") + '" style="font-size:11px;padding:3px 7px;" data-eb="' + b.ch + '">' + b.l + '</button>'; }).join("") +
          PRESET_COURSES.map(function (pr, idx) { return '<button type="button" class="v17-mh-btn sec" style="font-size:10.5px;padding:3px 7px;" data-epr="' + idx + '">📋' + Hub.esc(pr.title.slice(0, 6)) + '</button>'; }).join("") +
          '  </div>' +
          '  <div style="display:grid;grid-template-columns:repeat(16,1fr);gap:2px;max-width:560px;margin:0 auto 9px;">' + gridCells + '</div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;">' +
          '    <button type="button" id="v17-ed-exp" class="v17-mh-btn sec" style="font-size:11px;">📤 共有コード出力</button>' +
          '    <input id="v17-ed-code" placeholder="共有コード（SLCV1:...）を貼り付けて読込" style="flex:1 1 200px;padding:5px 8px;border-radius:7px;background:#020617;color:#7dd3fc;border:1px solid #475569;font-size:11px;">' +
          '    <button type="button" id="v17-ed-imp" class="v17-mh-btn sec" style="font-size:11px;">📥 コード読込</button>' +
          '  </div>' +
          (data.savedCourses.length ? ('<div style="margin-top:7px;font-size:11px;color:#93c5fd;">保存済みマイコース：' + data.savedCourses.map(function (sc, idx) { return '<button type="button" class="v17-mh-btn sec" style="font-size:10.5px;padding:2px 7px;margin:2px;" data-eld="' + idx + '">📂 ' + Hub.esc(sc.title) + '</button>'; }).join("") + '</div>') : '') +
          (shareNote ? '<div style="margin-top:6px;font-size:11.5px;color:#fef08a;">' + Hub.esc(shareNote) + '</div>' : '') +
          '</div>');

        var tInp = body.querySelector("#v17-ed-title");
        if (tInp) tInp.addEventListener("input", function () { editorCourse.title = tInp.value; });
        body.querySelectorAll("[data-eb]").forEach(function (b) { b.addEventListener("click", function () { editorBrush = b.getAttribute("data-eb"); render(); }); });
        body.querySelectorAll("[data-epr]").forEach(function (b) {
          b.addEventListener("click", function () {
            var pr = PRESET_COURSES[Number(b.getAttribute("data-epr"))];
            editorCourse = { title: pr.title, grid: pr.grid.slice() };
            shareNote = "📋 テンプレート『" + pr.title + "』を読み込みました！";
            render();
          });
        });
        body.querySelectorAll("[data-ec]").forEach(function (b) {
          b.addEventListener("click", function () {
            var parts = b.getAttribute("data-ec").split(",");
            var rr = Number(parts[0]), cc = Number(parts[1]);
            // S と G はコースに1つだけ維持
            if (editorBrush === "S" || editorBrush === "G") {
              editorCourse.grid = editorCourse.grid.map(function (row) { return row.split(editorBrush).join("."); });
            }
            var rowStr = editorCourse.grid[rr];
            editorCourse.grid[rr] = rowStr.slice(0, cc) + editorBrush + rowStr.slice(cc + 1);
            Hub.playSE("cursor");
            render();
          });
        });
        var _cvEl = body.querySelector("#v17-ed-play"); if (_cvEl) _cvEl.addEventListener("click", function () {
          var v = validateCourse(editorCourse);
          if (!v.ok) { shareNote = "⚠ " + v.error; Hub.playSE("wrong"); render(); return; }
          editorTesting = true; Hub.playSE("spark"); render();
        });
        var _cvEl = body.querySelector("#v17-ed-save"); if (_cvEl) _cvEl.addEventListener("click", function () {
          var r = saveLocalCourse(editorCourse);
          shareNote = r.ok ? ("💾 『" + r.item.title + "』を保存しました！") : ("⚠ " + r.error);
          Hub.playSE(r.ok ? "confirm" : "wrong");
          render();
        });
        var _cvEl = body.querySelector("#v17-ed-exp"); if (_cvEl) _cvEl.addEventListener("click", function () {
          var r = encodeCourseCode(editorCourse);
          var cInp = body.querySelector("#v17-ed-code");
          if (r.ok && cInp) { cInp.value = r.code; shareNote = "📤 共有コードを生成しました！コピーして友だちと交換しよう！"; Hub.playSE("spark"); }
          else { shareNote = "⚠ " + r.error; Hub.playSE("wrong"); }
        });
        var _cvEl = body.querySelector("#v17-ed-imp"); if (_cvEl) _cvEl.addEventListener("click", function () {
          var cInp = body.querySelector("#v17-ed-code");
          var r = decodeCourseCode(cInp ? cInp.value : "");
          if (r.ok) { editorCourse = r.course; shareNote = "📥 コース『" + r.course.title + "』を読み込みました！"; Hub.playSE("fanfare"); }
          else { shareNote = "⚠ " + r.error; Hub.playSE("wrong"); }
          render();
        });
        body.querySelectorAll("[data-eld]").forEach(function (b) {
          b.addEventListener("click", function () {
            var sc = data.savedCourses[Number(b.getAttribute("data-eld"))];
            if (sc) { editorCourse = { title: sc.title, grid: sc.grid.slice() }; shareNote = "📂 『" + sc.title + "』を開きました！"; render(); }
          });
        });
      }
    }

    Hub.setCleanup(stopSubLoop);
    render();
  }

  Hub.registerTitle("craft_verse", {
    cat: "craft",
    icon: "🧱",
    name: "クラフト・バース",
    badge: "4ワールド＆UGC創作",
    desc: "アバター着せ替えロビー・天空アスレチック塔・障害物レース・カフェ経営・鬼ごっこ＋共有コード付き自作コースエディタ！",
    render: renderCraftVerse
  });

  SL.V17CraftVerse = {
    _ver: 2,
    UGC_COLS: UGC_COLS,
    UGC_ROWS: UGC_ROWS,
    AVATAR_HATS: AVATAR_HATS,
    AVATAR_BODIES: AVATAR_BODIES,
    AVATAR_COLORS: AVATAR_COLORS,
    PRESET_COURSES: PRESET_COURSES,
    TYCOON_FACILITIES: TYCOON_FACILITIES,
    getData: function () { return loadData(); },
    updateAvatar: updateAvatar,
    validateCourse: validateCourse,
    encodeCourseCode: encodeCourseCode,
    decodeCourseCode: decodeCourseCode,
    saveLocalCourse: saveLocalCourse,
    createCourseRunState: createCourseRunState,
    unlockCourseGate: unlockCourseGate,
    stepCoursePhysics: stepCoursePhysics,
    createRaceState: createRaceState,
    stepRace: stepRace,
    applyRaceQuiz: applyRaceQuiz,
    createTycoonState: createTycoonState,
    buyFacility: buyFacility,
    applyTycoonQuizBoost: applyTycoonQuizBoost,
    tickTycoon: tickTycoon,
    createTagState: createTagState,
    activateTagBarrier: activateTagBarrier,
    stepTag: stepTag
  };
})();
/* V17_CRAFT_VERSE_END */
