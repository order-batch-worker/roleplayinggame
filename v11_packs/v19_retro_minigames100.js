/* v19_retro_minigames100.js - Phase 112: 100 Copyright-Safe Original FC/SFC Style Mini-Stages */
(function () {
  "use strict";
  function v19rClear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function v19rDecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v19rAppendText(parent, txt) {
    if (!parent || !txt) return;
    if (typeof document.createTextNode === "function") {
      parent.appendChild(document.createTextNode(txt));
    } else {
      var sp = document.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v19rAppendSafeHtml(root, htmlStr) {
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
        v19rAppendText(stack[stack.length - 1], v19rDecodeEntities(s.slice(lastIdx, m.index)));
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
        var av = v19rDecodeEntities(avRaw);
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
      v19rAppendText(stack[stack.length - 1], v19rDecodeEntities(s.slice(lastIdx)));
    }
  }
  function v19rSetSafeHtml(el, htmlStr) {
    v19rClear(el);
    v19rAppendSafeHtml(el, htmlStr);
  }

  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V19Retro100 && SL.V19Retro100._ver >= 1) return;

  var STORE_KEY = "sl_v19_retro100_v1";
  var STYLE_ID = "v19-retro100-style";
  var MODAL_ID = "v19-retro100-modal";

  // 10オリジナルジャンル定義（FC=8bit / SFC=16bit 描画テイスト対応）
  var CATEGORIES = [
    { id: "all",        label: "すべて(100)",       icon: "🕹️" },
    { id: "platformer", label: "星屑ラン＆ジャンプ", icon: "🏃" },
    { id: "shooter",    label: "銀河シューター",     icon: "🚀" },
    { id: "breaker",    label: "星盤ブレイク",       icon: "🧱" },
    { id: "maze",       label: "光珠ラビリンス",     icon: "🧭" },
    { id: "fallpuzzle", label: "彩星ドロップ",       icon: "💎" },
    { id: "racer",      label: "流星ハイウェイ",     icon: "🏎️" },
    { id: "defense",    label: "星核ディフェンス",   icon: "🛡️" },
    { id: "timing",     label: "閃光ジャスト",       icon: "⚡" },
    { id: "sports",     label: "星界アリーナ",       icon: "🏅" },
    { id: "logic",      label: "星陣ロジック",       icon: "🔮" }
  ];

  var PALETTES = [
    { bg1: "#090d1f", bg2: "#16213e", pri: "#38bdf8", sec: "#facc15", acc: "#f472b6", grd: "#1e3a5f" },
    { bg1: "#0b1913", bg2: "#153a2b", pri: "#4ade80", sec: "#fde047", acc: "#fb923c", grd: "#14532d" },
    { bg1: "#1c0b1e", bg2: "#3b1144", pri: "#e879f9", sec: "#38bdf8", acc: "#facc15", grd: "#4a1d6e" },
    { bg1: "#1f1108", bg2: "#422006", pri: "#fb923c", sec: "#fef08a", acc: "#f87171", grd: "#713f12" },
    { bg1: "#071a26", bg2: "#0c4a6e", pri: "#22d3ee", sec: "#a5f3fc", acc: "#fde047", grd: "#164e63" },
    { bg1: "#170b0b", bg2: "#450a0a", pri: "#f87171", sec: "#fde047", acc: "#60a5fa", grd: "#7f1d1d" },
    { bg1: "#0d1026", bg2: "#1e1b4b", pri: "#818cf8", sec: "#f9a8d4", acc: "#4ade80", grd: "#312e81" },
    { bg1: "#111827", bg2: "#1f2937", pri: "#fcd34d", sec: "#34d399", acc: "#fb7185", grd: "#374151" }
  ];

  // Phase 114: 主人公スキン16種カラー連動テーブル（v18_hero_skins_bonuses.js 準拠・フォールバック内蔵）
  var HERO_SKIN_FALLBACK = {
    default:          { id: "default",          name: "星渡りの旅装",         hair: "#3b2314", tunic: "#2563eb", cape: "#1d4ed8", accent: "#facc15", trim: "#93c5fd", crown: "none",   wing: "none",    aura: "none" },
    emerald_scout:    { id: "emerald_scout",    name: "若葉の探究者",         hair: "#2e401c", tunic: "#16a34a", cape: "#15803d", accent: "#fde047", trim: "#86efac", crown: "laurel", wing: "none",    aura: "none" },
    azure_voyager:    { id: "azure_voyager",    name: "蒼海の航海士",         hair: "#1e3a8a", tunic: "#0284c7", cape: "#0369a1", accent: "#38bdf8", trim: "#e0f2fe", crown: "none",   wing: "none",    aura: "frost" },
    crimson_advent:   { id: "crimson_advent",   name: "紅蓮の冒険服",         hair: "#451a03", tunic: "#dc2626", cape: "#991b1b", accent: "#fbbf24", trim: "#fca5a5", crown: "none",   wing: "none",    aura: "flame" },
    silver_paladin:   { id: "silver_paladin",   name: "白銀の聖騎士",         hair: "#cbd5e1", tunic: "#64748b", cape: "#1e40af", accent: "#fef08a", trim: "#f8fafc", crown: "tiara",  wing: "none",    aura: "frost" },
    jade_sage:        { id: "jade_sage",        name: "翠玉の賢者ローブ",     hair: "#064e3b", tunic: "#0d9488", cape: "#115e59", accent: "#facc15", trim: "#99f6e4", crown: "laurel", wing: "none",    aura: "frost" },
    golden_astro:     { id: "golden_astro",     name: "黄金の星詠み師",       hair: "#78350f", tunic: "#d97706", cape: "#92400e", accent: "#fef08a", trim: "#fde68a", crown: "gold",   wing: "none",    aura: "thunder" },
    violet_gale:      { id: "violet_gale",      name: "紫電の疾風装束",       hair: "#3b0764", tunic: "#7c3aed", cape: "#4c1d95", accent: "#38bdf8", trim: "#e9d5ff", crown: "tiara",  wing: "feather", aura: "thunder" },
    crystal_geo:      { id: "crystal_geo",      name: "幾何結晶の星鎧装",     hair: "#0c4a6e", tunic: "#0ea5e9", cape: "#1e3a8a", accent: "#fde047", trim: "#bae6fd", crown: "tiara",  wing: "crystal", aura: "frost" },
    symphony_maestro: { id: "symphony_maestro", name: "交響の奏者マント",     hair: "#831843", tunic: "#ec4899", cape: "#701a75", accent: "#fef08a", trim: "#fbcfe8", crown: "tiara",  wing: "feather", aura: "aurora" },
    quantum_cyber:    { id: "quantum_cyber",    name: "量子サイバーコート",   hair: "#0f172a", tunic: "#0f766e", cape: "#1e1b4b", accent: "#22d3ee", trim: "#f472b6", crown: "halo",   wing: "crystal", aura: "thunder" },
    galaxy_arbiter:   { id: "galaxy_arbiter",   name: "銀河の審判装束",       hair: "#e2e8f0", tunic: "#312e81", cape: "#1e1b4b", accent: "#facc15", trim: "#c7d2fe", crown: "gold",   wing: "crystal", aura: "aurora" },
    genesis_gold:     { id: "genesis_gold",     name: "創星神の黄金聖衣",     hair: "#fef08a", tunic: "#b45309", cape: "#78350f", accent: "#ffffff", trim: "#fde047", crown: "gold",   wing: "solar",   aura: "flame" },
    nebula_emperor:   { id: "nebula_emperor",   name: "星雲皇帝の無限マント", hair: "#f472b6", tunic: "#581c87", cape: "#1e1b4b", accent: "#38bdf8", trim: "#fde047", crown: "gold",   wing: "solar",   aura: "aurora" },
    millennium_aurora:{ id: "millennium_aurora",name: "千穹のオーロラ神装",   hair: "#ffffff", tunic: "#0f172a", cape: "#1d4ed8", accent: "#fde047", trim: "#38bdf8", crown: "halo",   wing: "solar",   aura: "aurora" },
    tri_lineage_crown:{ id: "tri_lineage_crown",name: "三代継承の星冠装束",   hair: "#fde047", tunic: "#1e3a8a", cape: "#4338ca", accent: "#fde047", trim: "#fef08a", crown: "gold",   wing: "solar",   aura: "aurora" }
  };

  function resolveHeroSkin() {
    var st = null;
    try { st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { void _; }
    try {
      if (SL.V18HeroSkins && typeof SL.V18HeroSkins.getCurrentSkin === "function") {
        var cur = SL.V18HeroSkins.getCurrentSkin(st);
        if (cur && cur.tunic) return cur;
      }
      if (SL.V18HeroSkins && Array.isArray(SL.V18HeroSkins.SKINS) && st && st.heroSkinId) {
        var found = SL.V18HeroSkins.SKINS.find(function (x) { return x && x.id === st.heroSkinId; });
        if (found && found.tunic) return found;
      }
    } catch (_) { void _; }
    var id = (st && st.heroSkinId) ? String(st.heroSkinId) : "default";
    return HERO_SKIN_FALLBACK[id] || HERO_SKIN_FALLBACK.default;
  }

  function getEffectiveSkin() {
    loadData();
    if (data.skinColorSync === false) return null;
    return resolveHeroSkin();
  }

  function setSkinColorSync(enabled) {
    loadData();
    data.skinColorSync = !!enabled;
    saveData();
    return data.skinColorSync;
  }

  function applySkinCssVars(el) {
    if (!el || !el.style || typeof el.style.setProperty !== "function") return;
    var sk = getEffectiveSkin();
    if (sk) {
      el.style.setProperty("--v19-sk-tunic", sk.tunic);
      el.style.setProperty("--v19-sk-accent", sk.accent);
      el.style.setProperty("--v19-sk-trim", sk.trim);
      el.style.setProperty("--v19-sk-cape", sk.cape);
    } else {
      el.style.removeProperty("--v19-sk-tunic");
      el.style.removeProperty("--v19-sk-accent");
      el.style.removeProperty("--v19-sk-trim");
      el.style.removeProperty("--v19-sk-cape");
    }
  }

  function openHeroSkinWardrobe() {
    try {
      var hs = SL.V18HeroSkins;
      if (!hs) return false;
      if (typeof hs.openModal === "function") { hs.openModal(); return true; }
      if (typeof hs.open === "function") { hs.open(); return true; }
      if (typeof hs.openWardrobe === "function") { hs.openWardrobe(); return true; }
    } catch (_) { void _; }
    return false;
  }

  function drawRetroHeroSprite(ctx, x, y, w, h, sk, t) {
    var pulse = Math.floor((t || 0) * 10) % 2;
    if (sk.aura && sk.aura !== "none") {
      var ac = sk.aura === "flame" ? "#fb923c" : (sk.aura === "frost" ? "#bae6fd" : (sk.aura === "thunder" ? "#fde047" : "#f472b6"));
      ctx.fillStyle = ac;
      ctx.fillRect(x - 4, y + 3 + pulse * 3, 3, 3);
      ctx.fillRect(x + w + 1, y + 7 - pulse * 3, 3, 3);
    }
    if (sk.wing && sk.wing !== "none") {
      ctx.fillStyle = sk.wing === "solar" ? sk.accent : (sk.wing === "crystal" ? "#bae6fd" : "#f8fafc");
      ctx.fillRect(x - 6, y + 7, 5, 9 - pulse);
      ctx.fillRect(x + w + 1, y + 7, 5, 9 - pulse);
    }
    ctx.fillStyle = sk.cape;
    ctx.fillRect(x - 4, y + 9, 6, h - 10);
    ctx.fillStyle = sk.trim;
    ctx.fillRect(x - 4, y + h - 3, 5, 2);
    ctx.fillStyle = sk.tunic;
    ctx.fillRect(x + 2, y + 9, w - 4, h - 11);
    ctx.fillStyle = sk.trim;
    ctx.fillRect(x + 1, y + 9, 4, 4);
    ctx.fillRect(x + w - 5, y + 9, 4, 4);
    ctx.fillStyle = sk.accent;
    ctx.fillRect(x + Math.floor(w / 2) - 2, y + 12, 4, 4);
    ctx.fillStyle = sk.hair;
    ctx.fillRect(x + 3, y, w - 6, 9);
    ctx.fillStyle = "#fde6c8";
    ctx.fillRect(x + 5, y + 3, w - 8, 6);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x + w - 7, y + 4, 2, 3);
    if (sk.crown && sk.crown !== "none") {
      ctx.fillStyle = sk.crown === "laurel" ? "#4ade80" : (sk.crown === "halo" ? "#fef08a" : (sk.crown === "tiara" ? sk.accent : "#facc15"));
      ctx.fillRect(x + 3, y - 3, w - 6, 3);
      if (sk.crown === "gold" || sk.crown === "tiara") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x + Math.floor(w / 2) - 1, y - 4, 2, 2);
      }
    }
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + 4, y + h - 3, 4, 3);
    ctx.fillRect(x + w - 8 + pulse, y + h - 3, 4, 3);
  }

  // 各ジャンル10ステージ＝合計100種の完全オリジナルミニステージ定義
  var RAW_DEFS = {
    platformer: [
      ["星見の丘ダッシュ", "FC", 1, "基本ジャンプで星粒を集めながら丘を駆け抜けよう", { speed: 2.3, grav: 0.45, jump: -8.6, doubleJump: true, obsRate: 0.015, target: 900, dur: 35 }],
      ["翠風の谷ステップ", "FC", 1, "段差とトゲを軽快に飛び越える草原ステージ", { speed: 2.6, grav: 0.46, jump: -8.8, doubleJump: true, obsRate: 0.018, target: 1050, dur: 35 }],
      ["蒼海桟橋ランナー", "FC", 2, "波しぶきの桟橋を2段ジャンプで渡り切れ", { speed: 2.9, grav: 0.48, jump: -9.0, doubleJump: true, obsRate: 0.020, target: 1200, dur: 38 }],
      ["夕焼け時計塔ホップ", "FC", 2, "高い足場の上を連続ジャンプで渡る空中コース", { speed: 3.1, grav: 0.44, jump: -9.2, doubleJump: true, obsRate: 0.021, target: 1300, dur: 38 }],
      ["氷晶回廊スライド", "FC", 3, "スピードアップする氷の回廊で星結晶を回収", { speed: 3.4, grav: 0.47, jump: -9.1, doubleJump: true, obsRate: 0.024, target: 1450, dur: 40 }],
      ["紅蓮マグマ跳躍路", "SFC", 3, "火の粉が舞う溶岩地帯をリズミカルに突破せよ", { speed: 3.6, grav: 0.50, jump: -9.5, doubleJump: true, obsRate: 0.026, target: 1600, dur: 40 }],
      ["浮遊遺跡の星橋", "SFC", 4, "低重力空間で大きく跳びながら高空の星を狙え", { speed: 3.5, grav: 0.34, jump: -8.2, doubleJump: true, obsRate: 0.027, target: 1750, dur: 42 }],
      ["雷雲スカイトレイル", "SFC", 4, "稲妻バリアをかわして雲上の星冠を目指せ", { speed: 3.9, grav: 0.49, jump: -9.6, doubleJump: true, obsRate: 0.029, target: 1900, dur: 42 }],
      ["量子回廊スプリント", "SFC", 5, "超高速の電脳レーンで連続ジャンプを決めろ", { speed: 4.3, grav: 0.52, jump: -9.9, doubleJump: true, obsRate: 0.032, target: 2100, dur: 45 }],
      ["千星回廊ラストラン", "SFC", 5, "三代の知恵を乗せて極光の果てまで疾走せよ", { speed: 4.6, grav: 0.50, jump: -10.0, doubleJump: true, obsRate: 0.034, target: 2350, dur: 45 }]
    ],
    shooter: [
      ["星屑パトロール隊", "FC", 1, "迫る小惑星と偵察機をビームで撃ち落とせ", { fireMs: 220, enemySpd: 1.5, spawnRate: 0.028, spread: 1, target: 1000, dur: 35 }],
      ["月影アステロイド", "FC", 1, "斜めに降る流星群の間を縫って迎撃せよ", { fireMs: 210, enemySpd: 1.8, spawnRate: 0.032, spread: 1, target: 1150, dur: 35 }],
      ["双子星編隊バトル", "FC", 2, "波状に揺れる星艦隊をツインショットで撃破", { fireMs: 200, enemySpd: 2.0, spawnRate: 0.036, spread: 2, target: 1300, dur: 38 }],
      ["彗星ベルト突破戦", "FC", 2, "高速隕石と追跡ドローンを連続撃墜しよう", { fireMs: 195, enemySpd: 2.3, spawnRate: 0.038, spread: 2, target: 1450, dur: 38 }],
      ["蒼穹コロニー防衛", "FC", 3, "耐久力の高い装甲艇を集中砲火で打ち砕け", { fireMs: 185, enemySpd: 2.4, spawnRate: 0.042, spread: 2, target: 1650, dur: 40 }],
      ["星雲サンダー翼", "SFC", 3, "3方向ワイドレーザーで星雲の敵編隊を一掃", { fireMs: 180, enemySpd: 2.6, spawnRate: 0.045, spread: 3, target: 1850, dur: 40 }],
      ["紅星要塞アプローチ", "SFC", 4, "要塞砲台の弾幕をかわしつつコアを破壊せよ", { fireMs: 170, enemySpd: 2.9, spawnRate: 0.048, spread: 3, target: 2050, dur: 42 }],
      ["極光スターストライク", "SFC", 4, "縦横無尽の高速編隊を連射と回避で制圧", { fireMs: 160, enemySpd: 3.1, spawnRate: 0.052, spread: 3, target: 2250, dur: 42 }],
      ["超新星フリート戦", "SFC", 5, "重装甲艦隊が押し寄せる白熱の銀河決戦", { fireMs: 150, enemySpd: 3.4, spawnRate: 0.056, spread: 3, target: 2500, dur: 45 }],
      ["終極星域エース翼", "SFC", 5, "全星域の精鋭編隊を突破する究極シューティング", { fireMs: 145, enemySpd: 3.7, spawnRate: 0.060, spread: 3, target: 2800, dur: 45 }]
    ],
    breaker: [
      ["はじまりの星盤", "FC", 1, "広いパドルで星ブロックを気持ちよく打ち崩せ", { rows: 4, cols: 7, padW: 78, ballSpd: 3.1, pattern: "full", target: 900, dur: 50 }],
      ["ツインアーチ崩し", "FC", 1, "左右に分かれたアーチ構造を角度反射で攻略", { rows: 5, cols: 7, padW: 74, ballSpd: 3.3, pattern: "arch", target: 1050, dur: 50 }],
      ["チェッカー星壁", "FC", 2, "市松模様の隙間を通して裏側から一気に連鎖", { rows: 5, cols: 8, padW: 70, ballSpd: 3.5, pattern: "checker", target: 1200, dur: 55 }],
      ["ピラミッド星壇", "FC", 2, "硬質ブロックを含む三角星壇を崩し尽くせ", { rows: 6, cols: 8, padW: 68, ballSpd: 3.7, pattern: "pyramid", target: 1350, dur: 55 }],
      ["双晶プリズム壁", "FC", 3, "2回当てて割る硬質クリスタルが並ぶ上級盤面", { rows: 5, cols: 9, padW: 66, ballSpd: 3.9, pattern: "diamond", target: 1550, dur: 55 }],
      ["極光バリア破壊", "SFC", 3, "高速反射で多層オーロラ壁を突き破れ", { rows: 6, cols: 9, padW: 64, ballSpd: 4.1, pattern: "stripes", target: 1700, dur: 60 }],
      ["星環リングブレイク", "SFC", 4, "中央コアを囲む環状ブロックをこじ開けろ", { rows: 6, cols: 9, padW: 62, ballSpd: 4.3, pattern: "ring", target: 1900, dur: 60 }],
      ["銀河クロス星陣", "SFC", 4, "十字型の高得点ブロック陣を精密コントロール", { rows: 6, cols: 10, padW: 60, ballSpd: 4.5, pattern: "cross", target: 2100, dur: 60 }],
      ["量子マトリクス壁", "SFC", 5, "超速ボールを捌き切る電脳ブロック要塞", { rows: 7, cols: 10, padW: 56, ballSpd: 4.8, pattern: "matrix", target: 2350, dur: 65 }],
      ["創星クリスタル殿", "SFC", 5, "全段硬質コアを砕く究極の星盤ブレイカー", { rows: 7, cols: 10, padW: 54, ballSpd: 5.0, pattern: "crown", target: 2600, dur: 65 }]
    ],
    maze: [
      ["星灯りの小迷宮", "FC", 1, "巡回ドローンを避けながら光珠をすべて集めよう", { seed: 1, enemies: 2, eSpd: 0.045, target: 900, dur: 45 }],
      ["古書庫の回廊", "FC", 1, "角をうまく使って追跡をかわす知恵の迷路", { seed: 2, enemies: 2, eSpd: 0.050, target: 1050, dur: 45 }],
      ["月光庭園ルート", "FC", 2, "パワー星を取れば逆転チャージで撃退可能", { seed: 3, enemies: 3, eSpd: 0.054, target: 1200, dur: 48 }],
      ["歯車時計の迷宮", "FC", 2, "3体の番人を誘導して一気に光珠を回収", { seed: 4, enemies: 3, eSpd: 0.058, target: 1350, dur: 48 }],
      ["氷結クリスタル迷路", "FC", 3, "素早い巡回兵を袋小路に入らずかわし切れ", { seed: 5, enemies: 3, eSpd: 0.063, target: 1500, dur: 50 }],
      ["深海サンゴ迷宮", "SFC", 3, "光る珊瑚の回廊でパワー星連鎖を狙おう", { seed: 6, enemies: 4, eSpd: 0.065, target: 1700, dur: 52 }],
      ["紅蓮ピラミッド迷路", "SFC", 4, "4体の番人が迫る緊張感満点のトレジャー回収", { seed: 7, enemies: 4, eSpd: 0.070, target: 1900, dur: 55 }],
      ["天球儀ラビリンス", "SFC", 4, "対称構造の星宮殿を最短ルートで駆け抜けろ", { seed: 8, enemies: 4, eSpd: 0.075, target: 2100, dur: 55 }],
      ["電脳グリッド脱出", "SFC", 5, "5体の高速セントリーを翻弄する上級迷宮", { seed: 9, enemies: 5, eSpd: 0.078, target: 2350, dur: 58 }],
      ["無限星殿の秘宝路", "SFC", 5, "全光珠回収と連続撃退を目指す最終迷宮", { seed: 10, enemies: 5, eSpd: 0.083, target: 2600, dur: 60 }]
    ],
    fallpuzzle: [
      ["三色スタードロップ", "FC", 1, "同色の星ジュエルを3つ繋げて消す入門パズル", { colors: 3, dropMs: 650, matchN: 3, target: 900, dur: 50 }],
      ["四彩プリズム連鎖", "FC", 1, "4色の彩星を積んで2連鎖コンボを狙おう", { colors: 4, dropMs: 600, matchN: 3, target: 1050, dur: 50 }],
      ["星屑タワー整列", "FC", 2, "回転を活かして縦横L字に素早く消去せよ", { colors: 4, dropMs: 540, matchN: 3, target: 1250, dur: 55 }],
      ["流星スピードドロップ", "FC", 2, "落下テンポが上がるスピード系ジュエル整理", { colors: 4, dropMs: 470, matchN: 3, target: 1400, dur: 55 }],
      ["五色スペクトル盤", "FC", 3, "5色の彩星を見極めて色分け整理する知略戦", { colors: 5, dropMs: 500, matchN: 3, target: 1600, dur: 58 }],
      ["極光カスケード", "SFC", 3, "大連鎖で高得点が跳ね上がるオーロラ盤面", { colors: 4, dropMs: 430, matchN: 3, target: 1800, dur: 60 }],
      ["星海グラビティ盤", "SFC", 4, "5色＆高速落下のスリリングな連鎖チャレンジ", { colors: 5, dropMs: 410, matchN: 3, target: 2000, dur: 60 }],
      ["四連クォーツ結晶", "SFC", 4, "4個以上連結で消えるじっくり連鎖設計モード", { colors: 4, dropMs: 480, matchN: 4, target: 2150, dur: 65 }],
      ["量子シンクロドロップ", "SFC", 5, "超高速の5色落下を瞬時にさばく達人ステージ", { colors: 5, dropMs: 340, matchN: 3, target: 2400, dur: 65 }],
      ["創星レインボー連鎖", "SFC", 5, "極限スピードで大連鎖を奏でる最終落ちもの盤", { colors: 5, dropMs: 300, matchN: 3, target: 2700, dur: 65 }]
    ],
    racer: [
      ["星見街道ドライブ", "FC", 1, "4車線の夜間ハイウェイを安全かつ爽快に走行", { lanes: 4, baseSpd: 3.4, obsRate: 0.024, target: 950, dur: 35 }],
      ["海風コーストライン", "FC", 1, "星ゲートを連続通過して加速ボーナスを獲得", { lanes: 4, baseSpd: 3.8, obsRate: 0.028, target: 1100, dur: 35 }],
      ["黄昏ブリッジ疾走", "FC", 2, "5車線を行き交う交通マシンを鮮やかにかわそう", { lanes: 5, baseSpd: 4.1, obsRate: 0.032, target: 1250, dur: 38 }],
      ["雪原アイスサーキット", "FC", 2, "高速レーンチェンジで連続チェックポイント突破", { lanes: 4, baseSpd: 4.5, obsRate: 0.035, target: 1400, dur: 38 }],
      ["砂塵キャニオンGP", "FC", 3, "狭い4車線をブースト全開で突き抜けるレース", { lanes: 4, baseSpd: 4.9, obsRate: 0.038, target: 1600, dur: 40 }],
      ["ネオン銀河ハイウェイ", "SFC", 3, "16bitネオン都市を5車線フルスロットル疾走", { lanes: 5, baseSpd: 5.2, obsRate: 0.042, target: 1800, dur: 40 }],
      ["流星群アウトバーン", "SFC", 4, "次々迫るライバル機を紙一重ですり抜けろ", { lanes: 5, baseSpd: 5.6, obsRate: 0.046, target: 2000, dur: 42 }],
      ["天空レールターボ", "SFC", 4, "雲海ハイウェイでブースト維持の限界に挑戦", { lanes: 5, baseSpd: 6.0, obsRate: 0.050, target: 2250, dur: 42 }],
      ["ワープトンネル超疾走", "SFC", 5, "亜光速レーンで反射神経の極限を試せ", { lanes: 5, baseSpd: 6.5, obsRate: 0.054, target: 2500, dur: 45 }],
      ["銀河グランプリ決勝", "SFC", 5, "星域最速の称号を懸けたラストチェッカー戦", { lanes: 5, baseSpd: 7.0, obsRate: 0.058, target: 2800, dur: 45 }]
    ],
    defense: [
      ["星核見張り台", "FC", 1, "照準を動かして迫る小隕石から星核を守り抜け", { mSpd: 1.0, spawnRate: 0.022, fireMs: 220, hp: 5, target: 900, dur: 35 }],
      ["流星雨の夜警", "FC", 1, "多方向から降り注ぐ流星を落ち着いて迎撃", { mSpd: 1.2, spawnRate: 0.026, fireMs: 210, hp: 5, target: 1050, dur: 35 }],
      ["月面ドーム防衛線", "FC", 2, "高速隕石と分裂コアを的確に打ち落とそう", { mSpd: 1.35, spawnRate: 0.030, fireMs: 195, hp: 5, target: 1250, dur: 38 }],
      ["軌道衛星シールド", "FC", 2, "360度近い角度から飛来する漂流物を迎撃", { mSpd: 1.5, spawnRate: 0.033, fireMs: 185, hp: 5, target: 1400, dur: 38 }],
      ["紅星イージス砲台", "FC", 3, "耐久2の大型隕石を連射砲で粉砕せよ", { mSpd: 1.6, spawnRate: 0.036, fireMs: 175, hp: 5, target: 1600, dur: 40 }],
      ["星域パルス防衛網", "SFC", 3, "連射キャノンで波状襲来ドローンを掃討せよ", { mSpd: 1.75, spawnRate: 0.040, fireMs: 165, hp: 5, target: 1800, dur: 40 }],
      ["極光プラズマ迎撃", "SFC", 4, "四方八方の高速ターゲットを精密エイムで撃破", { mSpd: 1.9, spawnRate: 0.044, fireMs: 155, hp: 4, target: 2000, dur: 42 }],
      ["重力嵐バリア戦", "SFC", 4, "嵐のように押し寄せる群れから中枢を死守", { mSpd: 2.05, spawnRate: 0.048, fireMs: 145, hp: 4, target: 2250, dur: 42 }],
      ["電脳ファイアウォール", "SFC", 5, "超高速侵入パケットを全弾迎撃する防衛戦", { mSpd: 2.25, spawnRate: 0.052, fireMs: 135, hp: 4, target: 2500, dur: 45 }],
      ["創星コア最終防衛", "SFC", 5, "三代の星核を守り抜く総力ディフェンスバトル", { mSpd: 2.45, spawnRate: 0.056, fireMs: 130, hp: 4, target: 2800, dur: 45 }]
    ],
    timing: [
      ["星鐘ジャスト打ち", "FC", 1, "光るカーソルが中央ゾーンに来た瞬間にAを押せ", { rounds: 10, barSpd: 2.6, zoneW: 54, jitter: false, target: 1100 }],
      ["鍛冶屋の星槌", "FC", 1, "テンポ良く星鉄を打ち鍛えて高コンボを刻め", { rounds: 10, barSpd: 3.1, zoneW: 48, jitter: false, target: 1200 }],
      ["木漏れ日ロープ跳び", "FC", 2, "往復リズムに合わせて連続ジャストを決めよう", { rounds: 12, barSpd: 3.5, zoneW: 44, jitter: false, target: 1450 }],
      ["星釣りフィッシング", "FC", 2, "動くターゲット枠に合わせて一気に釣り上げろ", { rounds: 12, barSpd: 3.8, zoneW: 40, jitter: true, target: 1550 }],
      ["居合・一閃の星刀", "FC", 3, "狭い閃光ゾーンを射抜く集中力チャレンジ", { rounds: 12, barSpd: 4.3, zoneW: 34, jitter: true, target: 1700 }],
      ["星奏ハーモニー拍", "SFC", 3, "加速するオーロラ拍子を14連続で打ち抜け", { rounds: 14, barSpd: 4.6, zoneW: 34, jitter: true, target: 1950 }],
      ["彗星スイング打法", "SFC", 4, "速度が変化する彗星ゲージをジャストミート", { rounds: 14, barSpd: 5.1, zoneW: 30, jitter: true, target: 2100 }],
      ["雷光クロスカウンター", "SFC", 4, "一瞬の好機を逃さずカウンターを決める達人技", { rounds: 15, barSpd: 5.6, zoneW: 28, jitter: true, target: 2300 }],
      ["量子クロック同期", "SFC", 5, "極細ターゲットに超高速カーソルを完全同期", { rounds: 16, barSpd: 6.2, zoneW: 24, jitter: true, target: 2550 }],
      ["千星共鳴フィナーレ", "SFC", 5, "18連ジャスト共鳴を目指す究極タイミング道場", { rounds: 18, barSpd: 6.7, zoneW: 22, jitter: true, target: 2900 }]
    ],
    sports: [
      ["星光エアホッケー", "FC", 1, "AIライバルと打ち合う王道レトロパドル対戦", { aiSpd: 2.2, puckSpd: 3.3, padW: 72, target: 900, dur: 40 }],
      ["流星スマッシュ卓球", "FC", 1, "角度をつけてコースを突くスピードラリー戦", { aiSpd: 2.5, puckSpd: 3.6, padW: 68, target: 1050, dur: 40 }],
      ["銀河ペナルティ対決", "FC", 2, "弾き返した瞬間A押しでパワーショット発動", { aiSpd: 2.8, puckSpd: 3.9, padW: 66, target: 1200, dur: 42 }],
      ["星雲コートダブルス", "FC", 2, "ラリーが続くほど加速する白熱の星界ラリー", { aiSpd: 3.1, puckSpd: 4.1, padW: 64, target: 1350, dur: 42 }],
      ["氷上スターカーリング", "FC", 3, "鋭い壁反射でAIの守備裏を抜くテクニック戦", { aiSpd: 3.4, puckSpd: 4.4, padW: 62, target: 1550, dur: 45 }],
      ["極光バーストホッケー", "SFC", 3, "高速パックをパワー返しで撃ち込む16bit決戦", { aiSpd: 3.7, puckSpd: 4.7, padW: 60, target: 1750, dur: 45 }],
      ["天空アリーナ決勝", "SFC", 4, "俊敏なAIエースと火花を散らす高速ラリー", { aiSpd: 4.1, puckSpd: 5.0, padW: 56, target: 1950, dur: 48 }],
      ["重力反転コート戦", "SFC", 4, "揺れる軌道変化球を読み切ってゴールを奪え", { aiSpd: 4.4, puckSpd: 5.3, padW: 54, target: 2150, dur: 48 }],
      ["電脳マスターズ杯", "SFC", 5, "超速ラリーと精密カウンターの頂上対決", { aiSpd: 4.8, puckSpd: 5.7, padW: 52, target: 2400, dur: 50 }],
      ["銀河星王カップ最終戦", "SFC", 5, "星界最強AIを破りチャンピオンに輝け", { aiSpd: 5.2, puckSpd: 6.0, padW: 50, target: 2700, dur: 50 }]
    ],
    logic: [
      ["星灯りメモリー3x3", "FC", 1, "光った星の順番を覚えて同じ順にタップしよう", { mode: "simon", grid: 3, startLen: 3, maxRound: 6, target: 900 }],
      ["星数オーダー1-9", "FC", 1, "1から9の星パネルを素早く順番に押し切れ", { mode: "order", grid: 3, rounds: 3, target: 1050 }],
      ["光と影の3x3星陣", "FC", 2, "十字反転で全パネルを星光に揃える論理盤", { mode: "lights", grid: 3, moves: 4, target: 1200 }],
      ["星座ペア神経衰弱", "FC", 2, "4x3の星紋カードから同じ模様のペアを発見", { mode: "memory", cols: 4, rows: 3, target: 1350 }],
      ["星詠みシーケンス", "FC", 3, "4x4盤面で伸びていく光のリズムを完全記憶", { mode: "simon", grid: 4, startLen: 3, maxRound: 7, target: 1550 }],
      ["高速オーダー4x4", "SFC", 3, "1から16の星数字をミスなく最速タップせよ", { mode: "order", grid: 4, rounds: 2, target: 1750 }],
      ["極光フリップ星陣", "SFC", 4, "5手構成の反転星陣を最小手数で全点灯せよ", { mode: "lights", grid: 3, moves: 6, target: 1950 }],
      ["大星図カード16枚", "SFC", 4, "4x4全8ペアの星紋を記憶力で一気に揃えろ", { mode: "memory", cols: 4, rows: 4, target: 2150 }],
      ["量子記憶マトリクス", "SFC", 5, "4x4高速発光パターンを8段階まで記憶突破", { mode: "simon", grid: 4, startLen: 4, maxRound: 8, target: 2400 }],
      ["三代知恵の完全星陣", "SFC", 5, "4x4反転星陣を解き明かす究極ロジックの試練", { mode: "lights", grid: 4, moves: 6, target: 2700 }]
    ]
  };

  var CAT_ORDER = ["platformer", "shooter", "breaker", "maze", "fallpuzzle", "racer", "defense", "timing", "sports", "logic"];
  var CAT_ICON = {};
  CATEGORIES.forEach(function (c) { CAT_ICON[c.id] = c.icon; });

  var CATALOG = [];
  var STAGE_BY_ID = Object.create(null);
  (function buildCatalog() {
    var num = 1;
    for (var ci = 0; ci < CAT_ORDER.length; ci++) {
      var cat = CAT_ORDER[ci];
      var list = RAW_DEFS[cat] || [];
      for (var i = 0; i < list.length; i++) {
        var d = list[i];
        var id = "r" + (num < 10 ? "00" : (num < 100 ? "0" : "")) + num;
        var stg = {
          id: id,
          no: num,
          cat: cat,
          era: d[1],
          diff: d[2],
          name: d[0],
          desc: d[3],
          icon: CAT_ICON[cat] || "🕹️",
          palette: PALETTES[(ci * 3 + i) % PALETTES.length],
          cfg: d[4]
        };
        CATALOG.push(stg);
        STAGE_BY_ID[id] = stg;
        num++;
      }
    }
  })();

  // 永続データ
  function defaultData() {
    return {
      _ver: 1,
      records: {}, // id -> { bestScore, bestRank, plays, clears, totalGold, totalExp }
      totalPlays: 0,
      totalClears: 0,
      totalGoldEarned: 0,
      totalExpEarned: 0,
      studyBoostCount: 0,
      crtScanline: true,
      skinColorSync: true
    };
  }
  var data = defaultData();
  var _loaded = false;

  function loadData(force) {
    if (_loaded && !force) return data;
    _loaded = true;
    var raw = null;
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v19Retro100 && typeof st.v19Retro100 === "object") raw = st.v19Retro100;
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
      data.records = Object.assign({}, raw.records || {});
    }
    return data;
  }

  function saveData() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) st.v19Retro100 = data;
      if (SL.State && typeof SL.State.markDirty === "function") SL.State.markDirty();
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // 軽量8bitピコピコSE（既存AudioContextと競合しない安全設計）
  var _beepCtx = null;
  function retroSE(type) {
    try {
      if (type === "fanfare" && SL.Audio && SL.Audio.playSE) { SL.Audio.playSE("fanfare"); return; }
      if (type === "cursor" && SL.Audio && SL.Audio.playSE) { SL.Audio.playSE("cursor"); return; }
    } catch (_) { void _; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_beepCtx) _beepCtx = new AC();
      if (_beepCtx.state === "suspended") _beepCtx.resume();
      var now = _beepCtx.currentTime;
      var osc = _beepCtx.createOscillator();
      var g = _beepCtx.createGain();
      osc.type = (type === "hit" || type === "miss") ? "sawtooth" : "square";
      var f1 = 520, f2 = 780, dur = 0.08;
      if (type === "jump") { f1 = 300; f2 = 640; dur = 0.09; }
      else if (type === "coin") { f1 = 880; f2 = 1320; dur = 0.09; }
      else if (type === "shoot") { f1 = 760; f2 = 320; dur = 0.06; }
      else if (type === "hit") { f1 = 220; f2 = 90; dur = 0.14; }
      else if (type === "clear") { f1 = 523; f2 = 1046; dur = 0.22; }
      else if (type === "perfect") { f1 = 988; f2 = 1568; dur = 0.12; }
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(_beepCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_) { void _; }
  }

  function getStats() {
    loadData();
    var uniqueClears = 0;
    var sRanks = 0;
    var fcClears = 0;
    var sfcClears = 0;
    var catClears = {};
    for (var i = 0; i < CATALOG.length; i++) {
      var stg = CATALOG[i];
      var r = data.records[stg.id];
      if (r && r.clears > 0) {
        uniqueClears++;
        if (stg.era === "FC") fcClears++; else sfcClears++;
        catClears[stg.cat] = (catClears[stg.cat] || 0) + 1;
        if (r.bestRank === "S") sRanks++;
      }
    }
    return {
      totalStages: CATALOG.length,
      uniqueClears: uniqueClears,
      sRanks: sRanks,
      fcClears: fcClears,
      sfcClears: sfcClears,
      catClears: catClears,
      totalPlays: data.totalPlays || 0,
      totalClears: data.totalClears || 0,
      totalGoldEarned: data.totalGoldEarned || 0,
      totalExpEarned: data.totalExpEarned || 0
    };
  }

  // レトロ100選 隠し特典連動定義
  var RETRO_SECRET_BONUSES = [
    {
      id: "retro_pioneer", cat: "レトロ100選連動", name: "レトロ100選の開拓者",
      hint: "レトロ100選ミニステージを10種以上クリア",
      atk: 12, def: 12, wis: 12, expM: 1.04, goldM: 1.04,
      checkStats: function (s) { return s.uniqueClears >= 10; }
    },
    {
      id: "retro_master", cat: "レトロ100選連動", name: "星屑アーケード覇者",
      hint: "レトロ100選で50種クリア または Sランク15種達成",
      atk: 35, def: 35, wis: 35, expM: 1.08, goldM: 1.08,
      checkStats: function (s) { return s.uniqueClears >= 50 || s.sRanks >= 15; }
    },
    {
      id: "retro_complete100", cat: "レトロ100選連動", name: "百星遊技の完全制覇者",
      hint: "レトロ100選の全100ステージをクリア",
      atk: 80, def: 80, wis: 80, expM: 1.12, goldM: 1.12,
      checkStats: function (s) { return s.uniqueClears >= 100; }
    }
  ];

  function getRetroActiveBonuses() {
    var s = getStats();
    var act = [];
    for (var i = 0; i < RETRO_SECRET_BONUSES.length; i++) {
      if (RETRO_SECRET_BONUSES[i].checkStats(s)) act.push(RETRO_SECRET_BONUSES[i]);
    }
    return act;
  }

  // Phase 111 (SL.V18HeroSkins) の evaluateSecretBonuses を非破壊ラップ
  function hookHeroSkinBonuses() {
    try {
      var hs = SL.V18HeroSkins;
      if (!hs || typeof hs.evaluateSecretBonuses !== "function" || hs._v19RetroHooked) return;
      var origEval = hs.evaluateSecretBonuses;
      hs._v19RetroHooked = true;
      hs.evaluateSecretBonuses = function (st) {
        var res = origEval.apply(this, arguments);
        if (!res || typeof res !== "object") return res;
        var extra = getRetroActiveBonuses();
        if (!extra.length) return res;
        var active = Array.isArray(res.active) ? res.active.slice() : [];
        var atk = res.atk || 0, def = res.def || 0, wis = res.wis || 0;
        var expM = res.expM || 1.0, goldM = res.goldM || 1.0;
        for (var i = 0; i < extra.length; i++) {
          var b = extra[i];
          if (!active.some(function (x) { return x && x.id === b.id; })) {
            active.push(b);
            atk += b.atk; def += b.def; wis += b.wis;
            expM *= b.expM; goldM *= b.goldM;
          }
        }
        return Object.assign({}, res, {
          active: active,
          atk: atk, def: def, wis: wis,
          expM: Math.min(2.2, expM),
          goldM: Math.min(2.2, goldM)
        });
      };
    } catch (_) { void _; }
  }

  function rankOrder(r) { return r === "S" ? 4 : (r === "A" ? 3 : (r === "B" ? 2 : (r === "C" ? 1 : 0))); }

  // スコア評価 → G / EXP / スターポイント / 島マイル 連動付与
  function completeStage(stageId, rawScore, opts) {
    loadData();
    opts = opts || {};
    var stg = STAGE_BY_ID[stageId];
    if (!stg) return { ok: false, msg: "不明なステージIDです" };

    var score = Math.max(0, Math.floor(Number(rawScore) || 0));
    var target = (stg.cfg && stg.cfg.target) ? stg.cfg.target : 1000;
    var rank = "C";
    if (score >= Math.floor(target * 1.45)) rank = "S";
    else if (score >= target) rank = "A";
    else if (score >= Math.floor(target * 0.55)) rank = "B";
    var cleared = (rank === "S" || rank === "A" || rank === "B");

    // 既存隠し特典の倍率を取得（安全フォールバック）
    var goldMul = 1.0, expMul = 1.0;
    try {
      if (SL.V18HeroSkins && typeof SL.V18HeroSkins.evaluateSecretBonuses === "function") {
        var bInfo = SL.V18HeroSkins.evaluateSecretBonuses();
        if (bInfo) {
          goldMul = Number(bInfo.goldM) || 1.0;
          expMul = Number(bInfo.expM) || 1.0;
        }
      }
    } catch (_) { void _; }

    var boostMul = opts.studyBoost ? 1.5 : 1.0;
    var rankMul = rank === "S" ? 1.8 : (rank === "A" ? 1.35 : (rank === "B" ? 1.0 : 0.45));
    var diffBase = 40 + stg.diff * 35;

    var rec = data.records[stageId] || { bestScore: 0, bestRank: "-", plays: 0, clears: 0, totalGold: 0, totalExp: 0 };
    var isFirstClear = cleared && rec.clears === 0;
    var firstBonus = isFirstClear ? 1.6 : 1.0;

    var goldGain = Math.max(10, Math.round((diffBase + Math.min(400, score * 0.08)) * rankMul * firstBonus * boostMul * goldMul));
    var expGain = Math.max(12, Math.round((diffBase * 1.25 + Math.min(500, score * 0.10)) * rankMul * firstBonus * boostMul * expMul));
    var parkPts = Math.max(5, Math.round((15 + stg.diff * 8) * rankMul * (isFirstClear ? 1.5 : 1.0) * boostMul));
    var islandMiles = opts.source === "island" ? Math.max(10, Math.round(parkPts * 0.8)) : 0;

    // RPG本体へ G / EXP 反映
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (SL.State && typeof SL.State.addGold === "function") SL.State.addGold(goldGain);
      else if (st) st.gold = (Number(st.gold) || 0) + goldGain;

      if (SL.State && typeof SL.State.addExp === "function") SL.State.addExp(expGain);
      else if (st && Array.isArray(st.party) && st.party[0]) {
        st.party[0].exp = (Number(st.party[0].exp) || 0) + expGain;
      }

      // ほしぞらアイランド連携（島マイル安全加算）
      if (islandMiles > 0 && st && st.v16Island && typeof st.v16Island === "object") {
        st.v16Island.miles = (Number(st.v16Island.miles) || 0) + islandMiles;
      }
      if (SL.UI && typeof SL.UI.updateHUD === "function") SL.UI.updateHUD();
    } catch (_) { void _; }

    // ミニゲーム広場スターポイント反映
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.addPoints === "function") {
        SL.V14StudyPark.addPoints(parkPts, "レトロ100選:" + stg.name);
      }
    } catch (_) { void _; }

    var isNewRecord = score > rec.bestScore;
    rec.plays += 1;
    if (cleared) rec.clears += 1;
    if (isNewRecord) rec.bestScore = score;
    if (rankOrder(rank) > rankOrder(rec.bestRank)) rec.bestRank = rank;
    rec.totalGold += goldGain;
    rec.totalExp += expGain;
    data.records[stageId] = rec;

    data.totalPlays = (data.totalPlays || 0) + 1;
    if (cleared) data.totalClears = (data.totalClears || 0) + 1;
    data.totalGoldEarned = (data.totalGoldEarned || 0) + goldGain;
    data.totalExpEarned = (data.totalExpEarned || 0) + expGain;
    if (opts.studyBoost) data.studyBoostCount = (data.studyBoostCount || 0) + 1;
    saveData();

    retroSE(cleared ? "clear" : "hit");

    var _resObj = {
      ok: true,
      stage: stg,
      score: score,
      rank: rank,
      cleared: cleared,
      isFirstClear: isFirstClear,
      isNewRecord: isNewRecord,
      goldGain: goldGain,
      expGain: expGain,
      parkPts: parkPts,
      islandMiles: islandMiles,
      goldMul: goldMul,
      expMul: expMul,
      studyBoost: !!opts.studyBoost,
      stats: getStats()
    };
    try { if (SL.V19Retro100 && typeof SL.V19Retro100._onComplete === "function") SL.V19Retro100._onComplete(_resObj, opts); } catch (_) { void _; }
    return _resObj;
  }

  // スタイル注入
  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:9950;background:rgba(2,6,23,.90);display:flex;align-items:center;justify-content:center;padding:8px;font-family:'Hiragino Sans','Yu Gothic',sans-serif;}" +
      ".v19-r-shell{width:min(1060px,98vw);max-height:95vh;display:flex;flex-direction:column;background:#0b1120;border:2px solid #facc15;border-radius:14px;overflow:hidden;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,.75);}" +
      ".v19-r-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 13px;background:linear-gradient(90deg,#1e1b4b,#0f172a,#312e81);border-bottom:1px solid rgba(250,204,21,.45);}" +
      ".v19-r-body{padding:10px 12px;overflow:auto;flex:1;}" +
      ".v19-r-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(30,41,59,.95);border:1px solid rgba(148,163,184,.45);color:#fef08a;}" +
      ".v19-r-btn{padding:6px 11px;border-radius:8px;border:1px solid #facc15;background:linear-gradient(135deg,#b45309,#d97706);color:#fff;font-size:12px;font-weight:800;cursor:pointer;}" +
      ".v19-r-btn.sec{background:#1e293b;border-color:#64748b;color:#e2e8f0;}" +
      ".v19-r-btn.pri{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:#7dd3fc;}" +
      ".v19-r-btn.ok{background:linear-gradient(135deg,#059669,#10b981);border-color:#6ee7b7;}" +
      ".v19-r-btn.active{background:linear-gradient(135deg,#eab308,#f59e0b);color:#0f172a;border-color:#fef08a;}" +
      ".v19-r-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin-top:8px;max-height:54vh;overflow:auto;padding-right:3px;}" +
      ".v19-r-card{padding:8px 9px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:linear-gradient(155deg,#111827,#1e293b);cursor:pointer;transition:transform .1s,border-color .1s;}" +
      ".v19-r-card:hover{transform:translateY(-2px);border-color:#facc15;}" +
      ".v19-r-card.cleared{border-color:rgba(74,222,128,.65);}" +
      ".v19-r-era{display:inline-block;padding:1px 6px;border-radius:5px;font-size:10px;font-weight:900;letter-spacing:.4px;}" +
      ".v19-r-era.FC{background:#991b1b;color:#fef08a;border:1px solid #f87171;}" +
      ".v19-r-era.SFC{background:#4338ca;color:#e0e7ff;border:1px solid #818cf8;}" +
      ".v19-r-stage-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;}" +
      ".v19-r-canvas{width:min(640px,100%);aspect-ratio:16/10;background:#020617;border:3px solid #facc15;border-radius:10px;image-rendering:pixelated;touch-action:none;display:block;}" +
      ".v19-r-pad{display:flex;align-items:center;justify-content:space-between;width:min(640px,100%);gap:10px;padding:6px 10px;background:#0f172a;border:1px solid #334155;border-radius:10px;user-select:none;}" +
      ".v19-r-dpad{display:grid;grid-template-columns:46px 46px 46px;grid-template-rows:38px 38px;gap:4px;}" +
      ".v19-r-k{border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-weight:900;font-size:14px;cursor:pointer;touch-action:none;}" +
      ".v19-r-k:active,.v19-r-k.down{background:#eab308;color:#0f172a;border-color:#fef08a;}" +
      ".v19-r-abtn{min-width:94px;height:66px;border-radius:14px;border:2px solid #fca5a5;background:linear-gradient(145deg,#dc2626,#991b1b);color:#fff;font-size:15px;font-weight:900;cursor:pointer;touch-action:none;}" +
      ".v19-r-abtn:active,.v19-r-abtn.down{background:#facc15;color:#0f172a;border-color:#fff;}" +
      ".v19-r-logic-grid{display:grid;gap:8px;width:min(420px,96%);margin:6px auto;}" +
      ".v19-r-tile{aspect-ratio:1/1;border-radius:10px;border:2px solid #475569;background:#1e293b;color:#f8fafc;font-size:20px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .08s,background .1s;}" +
      ".v19-r-tile.lit{background:#facc15;color:#0f172a;border-color:#fff;transform:scale(1.03);}" +
      ".v19-r-tile.done{background:#059669;color:#ecfdf5;border-color:#6ee7b7;}" +".v19-r-canvas{border-color:var(--v19-sk-accent,#facc15);}" +".v19-r-tile.lit{background:var(--v19-sk-accent,#facc15);border-color:var(--v19-sk-trim,#fff);}" +".v19-r-tile.done{background:var(--v19-sk-tunic,#059669);border-color:var(--v19-sk-trim,#6ee7b7);}";
    document.head.appendChild(st);
  }

  // アクティブゲームループの安全な停止管理
  var _activeCleanup = null;
  function stopActiveGame() {
    if (typeof _activeCleanup === "function") {
      try { _activeCleanup(); } catch (_) { void _; }
    }
    _activeCleanup = null;
  }

  // 共通FC/SFC背景描画
  function drawRetroBackdrop(ctx, W, H, stg, t) {
    var pal = stg.palette;
    if (stg.era === "SFC") {
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, pal.bg1);
      grad.addColorStop(1, pal.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // 16bit 多重パララックス星雲
      for (var i = 0; i < 28; i++) {
        var sx = ((i * 73 - t * (12 + (i % 3) * 14)) % W + W) % W;
        var sy = (i * 41) % (H - 30);
        ctx.fillStyle = (i % 3 === 0) ? pal.sec : "#cbd5e1";
        ctx.globalAlpha = 0.35 + (i % 4) * 0.16;
        ctx.fillRect(Math.floor(sx), Math.floor(sy), (i % 3 === 0 ? 3 : 2), (i % 3 === 0 ? 3 : 2));
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = pal.bg1;
      ctx.fillRect(0, 0, W, H);
      // 8bit ドット星屑
      ctx.fillStyle = "#94a3b8";
      for (var j = 0; j < 18; j++) {
        var fx = ((j * 97 - Math.floor(t * 20)) % W + W) % W;
        var fy = (j * 53) % (H - 36);
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }

  function drawScanlines(ctx, W, H) {
    if (!data.crtScanline) return;
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (var y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  }

  // =========================================================================
  // 10ジャンル別 実プレイエンジン（すべてCanvas/DOMで完結・クリーンアップ対応）
  // =========================================================================
  function mountStagePlayer(hostEl, stg, opts, onFinish) {
    stopActiveGame();
    var studyBoost = !!opts.studyBoost;

    // ロジック系（DOMインタラクティブ盤面）
    if (stg.cat === "logic") {
      mountLogicEngine(hostEl, stg, studyBoost, onFinish);
      return;
    }

    v19rSetSafeHtml(hostEl,
      '<div class="v19-r-stage-wrap">' +
      '  <div style="width:min(640px,100%);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px;">' +
      '    <div><span class="v19-r-era ' + stg.era + '">' + stg.era + '</span> <strong>#' + stg.no + ' ' + esc(stg.name) + '</strong> <span style="color:#94a3b8;">目標:' + stg.cfg.target + '</span></div>' +
      '    <div id="v19-r-hud" style="font-weight:900;color:#fef08a;">SCORE 0</div>' +
      '  </div>' +
      '  <canvas id="v19-r-cv" class="v19-r-canvas" width="480" height="300"></canvas>' +
      '  <div class="v19-r-pad">' +
      '    <div class="v19-r-dpad">' +
      '      <div></div><button type="button" class="v19-r-k" data-k="up">▲</button><div></div>' +
      '      <button type="button" class="v19-r-k" data-k="left">◀</button><button type="button" class="v19-r-k" data-k="down">▼</button><button type="button" class="v19-r-k" data-k="right">▶</button>' +
      '    </div>' +
      '    <div style="font-size:11px;color:#cbd5e1;line-height:1.45;flex:1;">' + esc(stg.desc) + '<br><span style="color:#93c5fd;">PC: 矢印/WASD + Space / タッチ: パッド＆A</span></div>' +
      '    <button type="button" class="v19-r-abtn" data-k="act">A<br><span style="font-size:10px;">ACTION</span></button>' +
      '  </div>' +
      '</div>');

    var cv = hostEl.querySelector("#v19-r-cv");
    var hud = hostEl.querySelector("#v19-r-hud");
    var ctx = cv.getContext("2d");
    var W = cv.width, H = cv.height;

    var keys = { left: false, right: false, up: false, down: false, act: false };
    var just = { left: false, right: false, up: false, down: false, act: false };
    function setKey(k, v) {
      if (v && !keys[k]) just[k] = true;
      keys[k] = v;
    }
    function mapCode(e) {
      var c = e.key || "";
      if (c === "ArrowLeft" || c === "a" || c === "A") return "left";
      if (c === "ArrowRight" || c === "d" || c === "D") return "right";
      if (c === "ArrowUp" || c === "w" || c === "W") return "up";
      if (c === "ArrowDown" || c === "s" || c === "S") return "down";
      if (c === " " || c === "Enter" || c === "z" || c === "Z") return "act";
      return "";
    }
    function onKD(e) {
      var k = mapCode(e);
      if (k) { e.preventDefault(); setKey(k, true); }
    }
    function onKU(e) {
      var k = mapCode(e);
      if (k) { e.preventDefault(); setKey(k, false); }
    }
    window.addEventListener("keydown", onKD);
    window.addEventListener("keyup", onKU);

    var padBtns = hostEl.querySelectorAll("[data-k]");
    padBtns.forEach(function (b) {
      var k = b.getAttribute("data-k");
      var dn = function (e) { e.preventDefault(); b.classList.add("down"); setKey(k, true); };
      var up = function (e) { e.preventDefault(); b.classList.remove("down"); setKey(k, false); };
      b.addEventListener("pointerdown", dn);
      b.addEventListener("pointerup", up);
      b.addEventListener("pointerleave", up);
      b.addEventListener("pointercancel", up);
    });

    // キャンバス直接タップはAボタン扱い（タイミング系等で快適）
    var onCvDown = function (e) { e.preventDefault(); setKey("act", true); };
    var onCvUp = function () { setKey("act", false); };
    cv.addEventListener("pointerdown", onCvDown);
    cv.addEventListener("pointerup", onCvUp);

    var finished = false;
    var rafId = 0;
    var lastTs = performance.now();
    var elapsed = 0;

    function endGame(finalScore) {
      if (finished) return;
      finished = true;
      stopActiveGame();
      onFinish(Math.max(0, Math.floor(finalScore)));
    }

    _activeCleanup = function () {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      window.removeEventListener("keydown", onKD);
      window.removeEventListener("keyup", onKU);
      cv.removeEventListener("pointerdown", onCvDown);
      cv.removeEventListener("pointerup", onCvUp);
    };

    var engine = createCanvasEngine(stg, W, H, endGame);

    function loop(now) {
      if (finished) return;
      var dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;
      engine.update(dt, elapsed, keys, just);
      just.left = just.right = just.up = just.down = just.act = false;
      drawRetroBackdrop(ctx, W, H, stg, elapsed);
      engine.draw(ctx, elapsed);
      drawScanlines(ctx, W, H);
      if (hud) hud.textContent = engine.hudText();
      if (!finished) rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function createCanvasEngine(stg, W, H, endGame) {
    var c = stg.cfg;
    var pal = stg.palette;
    var cat = stg.cat;
    var sk = getEffectiveSkin();

    // 1. PLATFORMER (星屑ラン＆ジャンプ)
    if (cat === "platformer") {
      var groundY = H - 44;
      var p = { x: 84, y: groundY - 24, vy: 0, w: 20, h: 24, jumps: 0, hp: 3, inv: 0 };
      var coins = [], obs = [], plats = [];
      var score = 0, timeLeft = c.dur || 35;
      return {
        update: function (dt, t, k, j) {
          timeLeft -= dt;
          if (timeLeft <= 0 || p.hp <= 0) { endGame(score + (p.hp > 0 ? 250 : 0)); return; }
          if (k.left) p.x = Math.max(24, p.x - 170 * dt);
          if (k.right) p.x = Math.min(W - 60, p.x + 170 * dt);
          if ((j.up || j.act) && p.jumps < (c.doubleJump ? 2 : 1)) {
            p.vy = c.jump;
            p.jumps++;
            retroSE("jump");
          }
          p.vy += c.grav * 60 * dt;
          p.y += p.vy * 60 * dt;
          var onFloor = false;
          if (p.y + p.h >= groundY) { p.y = groundY - p.h; p.vy = 0; p.jumps = 0; onFloor = true; }
          for (var pi = plats.length - 1; pi >= 0; pi--) {
            var pl = plats[pi];
            pl.x -= c.speed * 60 * dt;
            if (p.vy >= 0 && p.x + p.w > pl.x && p.x < pl.x + pl.w && p.y + p.h >= pl.y && p.y + p.h <= pl.y + 12) {
              p.y = pl.y - p.h; p.vy = 0; p.jumps = 0; onFloor = true;
            }
            if (pl.x + pl.w < 0) plats.splice(pi, 1);
          }
          if (Math.random() < 0.018) plats.push({ x: W + 20, y: groundY - 55 - Math.floor(Math.random() * 70), w: 72 });
          if (Math.random() < 0.045) coins.push({ x: W + 15, y: groundY - 25 - Math.floor(Math.random() * 110) });
          if (Math.random() < c.obsRate) obs.push({ x: W + 15, y: groundY - 20, w: 18, h: 20 });
          for (var ci = coins.length - 1; ci >= 0; ci--) {
            var cn = coins[ci]; cn.x -= c.speed * 60 * dt;
            if (Math.abs((p.x + 10) - cn.x) < 18 && Math.abs((p.y + 12) - cn.y) < 18) {
              score += 110; retroSE("coin"); coins.splice(ci, 1); continue;
            }
            if (cn.x < -20) coins.splice(ci, 1);
          }
          if (p.inv > 0) p.inv -= dt;
          for (var oi = obs.length - 1; oi >= 0; oi--) {
            var ob = obs[oi]; ob.x -= c.speed * 60 * dt;
            if (p.inv <= 0 && p.x < ob.x + ob.w - 3 && p.x + p.w > ob.x + 3 && p.y < ob.y + ob.h && p.y + p.h > ob.y + 4) {
              p.hp--; p.inv = 1.1; retroSE("hit");
            }
            if (ob.x + ob.w < -10) obs.splice(oi, 1);
          }
          score += dt * 22;
        },
        draw: function (ctx) {
          ctx.fillStyle = pal.grd; ctx.fillRect(0, groundY, W, H - groundY);
          ctx.fillStyle = pal.pri; ctx.fillRect(0, groundY, W, 4);
          plats.forEach(function (pl) { ctx.fillStyle = pal.pri; ctx.fillRect(pl.x, pl.y, pl.w, 8); });
          coins.forEach(function (cn) { ctx.fillStyle = pal.sec; ctx.fillRect(cn.x - 6, cn.y - 6, 12, 12); ctx.fillStyle = "#fff"; ctx.fillRect(cn.x - 2, cn.y - 2, 4, 4); });
          obs.forEach(function (ob) { ctx.fillStyle = pal.acc; ctx.beginPath(); ctx.moveTo(ob.x, ob.y + ob.h); ctx.lineTo(ob.x + ob.w / 2, ob.y); ctx.lineTo(ob.x + ob.w, ob.y + ob.h); ctx.closePath(); ctx.fill(); });
          if (p.inv <= 0 || Math.floor(p.inv * 14) % 2 === 0) {
            if (sk) { drawRetroHeroSprite(ctx, p.x, p.y, p.w, p.h, sk, timeLeft); }
            else {
              ctx.fillStyle = pal.sec; ctx.fillRect(p.x, p.y, p.w, p.h);
              ctx.fillStyle = pal.pri; ctx.fillRect(p.x + 3, p.y + 4, p.w - 6, 8);
              ctx.fillStyle = "#0f172a"; ctx.fillRect(p.x + 12, p.y + 6, 3, 3);
            }
          }
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | HP " + "♥".repeat(Math.max(0, p.hp)) + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 2. SHOOTER (銀河シューター)
    if (cat === "shooter") {
      var ship = { x: W / 2, y: H - 34, hp: 3, inv: 0 };
      var bullets = [], enemies = [];
      var score = 0, timeLeft = c.dur || 38, fireCd = 0;
      return {
        update: function (dt, t, k) {
          timeLeft -= dt;
          if (timeLeft <= 0 || ship.hp <= 0) { endGame(score + (ship.hp > 0 ? 250 : 0)); return; }
          if (k.left) ship.x = Math.max(18, ship.x - 240 * dt);
          if (k.right) ship.x = Math.min(W - 18, ship.x + 240 * dt);
          if (k.up) ship.y = Math.max(H * 0.45, ship.y - 180 * dt);
          if (k.down) ship.y = Math.min(H - 22, ship.y + 180 * dt);
          fireCd -= dt * 1000;
          if (fireCd <= 0) {
            fireCd = k.act ? Math.max(95, c.fireMs * 0.72) : c.fireMs;
            if (c.spread === 1) bullets.push({ x: ship.x, y: ship.y - 12, vx: 0, vy: -380 });
            else if (c.spread === 2) {
              bullets.push({ x: ship.x - 7, y: ship.y - 10, vx: -18, vy: -380 });
              bullets.push({ x: ship.x + 7, y: ship.y - 10, vx: 18, vy: -380 });
            } else {
              bullets.push({ x: ship.x, y: ship.y - 12, vx: 0, vy: -400 });
              bullets.push({ x: ship.x - 8, y: ship.y - 8, vx: -65, vy: -370 });
              bullets.push({ x: ship.x + 8, y: ship.y - 8, vx: 65, vy: -370 });
            }
            if (k.act) retroSE("shoot");
          }
          if (Math.random() < c.spawnRate) {
            var heavy = Math.random() < (0.12 + stg.diff * 0.05);
            enemies.push({ x: 24 + Math.random() * (W - 48), y: -16, vx: (Math.random() - 0.5) * 60, vy: (c.enemySpd * 48) + Math.random() * 35, hp: heavy ? 3 : 1, sz: heavy ? 18 : 12 });
          }
          for (var bi = bullets.length - 1; bi >= 0; bi--) {
            var b = bullets[bi]; b.x += b.vx * dt; b.y += b.vy * dt;
            if (b.y < -12) bullets.splice(bi, 1);
          }
          if (ship.inv > 0) ship.inv -= dt;
          for (var ei = enemies.length - 1; ei >= 0; ei--) {
            var en = enemies[ei];
            en.x += en.vx * dt; en.y += en.vy * dt;
            if (en.x < 14 || en.x > W - 14) en.vx *= -1;
            var dead = false;
            for (var bj = bullets.length - 1; bj >= 0; bj--) {
              var bb = bullets[bj];
              if (Math.abs(bb.x - en.x) < en.sz + 4 && Math.abs(bb.y - en.y) < en.sz + 4) {
                bullets.splice(bj, 1); en.hp--;
                if (en.hp <= 0) { score += (en.sz > 14 ? 190 : 100); retroSE("coin"); dead = true; break; }
              }
            }
            if (dead) { enemies.splice(ei, 1); continue; }
            if (ship.inv <= 0 && Math.abs(ship.x - en.x) < en.sz + 9 && Math.abs(ship.y - en.y) < en.sz + 9) {
              ship.hp--; ship.inv = 1.2; retroSE("hit"); enemies.splice(ei, 1); continue;
            }
            if (en.y > H + 20) enemies.splice(ei, 1);
          }
        },
        draw: function (ctx) {
          ctx.fillStyle = sk ? sk.accent : pal.sec;
          bullets.forEach(function (b) { ctx.fillRect(b.x - 2, b.y - 6, 4, 11); });
          enemies.forEach(function (en) {
            ctx.fillStyle = en.hp > 1 ? pal.acc : pal.pri;
            ctx.fillRect(en.x - en.sz, en.y - en.sz * 0.7, en.sz * 2, en.sz * 1.4);
            ctx.fillStyle = "#fff"; ctx.fillRect(en.x - 3, en.y - 2, 6, 4);
          });
          if (ship.inv <= 0 || Math.floor(ship.inv * 14) % 2 === 0) {
            ctx.fillStyle = sk ? sk.tunic : pal.sec;
            ctx.beginPath(); ctx.moveTo(ship.x, ship.y - 14); ctx.lineTo(ship.x - 13, ship.y + 11); ctx.lineTo(ship.x + 13, ship.y + 11); ctx.closePath(); ctx.fill();
            ctx.fillStyle = sk ? sk.accent : pal.pri; ctx.fillRect(ship.x - 4, ship.y - 2, 8, 8);
            if (sk) { ctx.fillStyle = sk.trim; ctx.fillRect(ship.x - 11, ship.y + 8, 22, 3); ctx.fillStyle = sk.cape; ctx.fillRect(ship.x - 3, ship.y + 11, 6, 4); }
          }
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | HP " + "♥".repeat(Math.max(0, ship.hp)) + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 3. BREAKER (星盤ブレイク)
    if (cat === "breaker") {
      var pad = { x: W / 2 - c.padW / 2, y: H - 26, w: c.padW, h: 10 };
      var ball = { x: W / 2, y: H - 44, vx: c.ballSpd * 48, vy: -c.ballSpd * 54, r: 6 };
      var bricks = [];
      var bw = (W - 48) / c.cols, bh = 16;
      for (var r = 0; r < c.rows; r++) {
        for (var col = 0; col < c.cols; col++) {
          var keep = true;
          if (c.pattern === "checker") keep = (r + col) % 2 === 0;
          else if (c.pattern === "pyramid") keep = Math.abs(col - (c.cols - 1) / 2) <= r + 1;
          else if (c.pattern === "arch") keep = r < 2 || col < 2 || col >= c.cols - 2;
          else if (c.pattern === "ring") keep = r === 0 || r === c.rows - 1 || col === 0 || col === c.cols - 1 || (r === Math.floor(c.rows / 2) && col === Math.floor(c.cols / 2));
          else if (c.pattern === "cross") keep = r === Math.floor(c.rows / 2) || col === Math.floor(c.cols / 2) || (r + col) % 3 === 0;
          if (keep) bricks.push({ x: 24 + col * bw + 2, y: 26 + r * (bh + 4), w: bw - 4, h: bh, hp: (r === 0 && stg.diff >= 3) ? 2 : 1 });
        }
      }
      var score = 0, lives = 3, timeLeft = c.dur || 55;
      return {
        update: function (dt, t, k) {
          timeLeft -= dt;
          if (timeLeft <= 0 || lives <= 0 || bricks.length === 0) {
            endGame(score + (bricks.length === 0 ? 500 + Math.floor(timeLeft * 10) : 0));
            return;
          }
          var pSpd = k.act ? 340 : 250;
          if (k.left) pad.x = Math.max(8, pad.x - pSpd * dt);
          if (k.right) pad.x = Math.min(W - pad.w - 8, pad.x + pSpd * dt);
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.x < ball.r || ball.x > W - ball.r) { ball.vx *= -1; ball.x = Math.max(ball.r, Math.min(W - ball.r, ball.x)); }
          if (ball.y < ball.r) { ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.x >= pad.x - 4 && ball.x <= pad.x + pad.w + 4 && ball.y + ball.r >= pad.y && ball.y <= pad.y + pad.h) {
            var rel = (ball.x - (pad.x + pad.w / 2)) / (pad.w / 2);
            ball.vx = rel * c.ballSpd * 72;
            ball.vy = -Math.abs(ball.vy);
            retroSE("jump");
          }
          for (var i = bricks.length - 1; i >= 0; i--) {
            var br = bricks[i];
            if (ball.x + ball.r > br.x && ball.x - ball.r < br.x + br.w && ball.y + ball.r > br.y && ball.y - ball.r < br.y + br.h) {
              ball.vy *= -1;
              br.hp--;
              score += br.hp <= 0 ? 110 : 50;
              retroSE("coin");
              if (br.hp <= 0) bricks.splice(i, 1);
              break;
            }
          }
          if (ball.y > H + 12) {
            lives--; retroSE("hit");
            ball.x = pad.x + pad.w / 2; ball.y = pad.y - 14; ball.vy = -c.ballSpd * 54;
          }
        },
        draw: function (ctx) {
          bricks.forEach(function (br, idx) {
            ctx.fillStyle = br.hp > 1 ? pal.acc : (idx % 2 === 0 ? pal.pri : pal.sec);
            ctx.fillRect(br.x, br.y, br.w, br.h);
            ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(br.x, br.y, br.w, 3);
          });
          ctx.fillStyle = sk ? sk.tunic : pal.sec; ctx.fillRect(pad.x, pad.y, pad.w, pad.h);
          if (sk) { ctx.fillStyle = sk.trim; ctx.fillRect(pad.x, pad.y, 8, pad.h); ctx.fillRect(pad.x + pad.w - 8, pad.y, 8, pad.h); ctx.fillStyle = sk.accent; ctx.fillRect(pad.x + 8, pad.y + 3, pad.w - 16, 4); }
          ctx.fillStyle = sk ? sk.accent : "#fff"; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | 残機 " + "●".repeat(Math.max(0, lives)) + " | 残" + bricks.length + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 4. MAZE (光珠ラビリンス)
    if (cat === "maze") {
      var cols = 15, rows = 9, cw = Math.floor(W / cols), ch = Math.floor(H / rows);
      var grid = [], dots = 0;
      for (var gy = 0; gy < rows; gy++) {
        grid[gy] = [];
        for (var gx = 0; gx < cols; gx++) {
          var wall = (gy === 0 || gy === rows - 1 || gx === 0 || gx === cols - 1) ||
            (gy % 2 === 0 && gx % 2 === 0 && ((gx * 7 + gy * 13 + c.seed * 5) % 5 !== 0));
          if (gx === 1 && gy === 1) wall = false;
          if (gx === cols - 2 && gy === rows - 2) wall = false;
          grid[gy][gx] = wall ? 1 : 2;
          if (!wall) dots++;
        }
      }
      grid[1][cols - 2] = 3; grid[rows - 2][1] = 3; // パワー星
      var pl = { x: 1, y: 1, cd: 0, hp: 3, pow: 0, inv: 0 };
      var ens = [];
      for (var e = 0; e < c.enemies; e++) {
        ens.push({ x: cols - 2 - (e % 2) * 2, y: rows - 2 - Math.floor(e / 2) * 2, dx: -1, dy: 0, cd: 0 });
      }
      var score = 0, timeLeft = c.dur || 50;
      return {
        update: function (dt, t, k) {
          timeLeft -= dt;
          if (timeLeft <= 0 || pl.hp <= 0 || dots <= 0) {
            endGame(score + (dots <= 0 ? 500 + Math.floor(timeLeft * 12) : 0));
            return;
          }
          if (pl.pow > 0) pl.pow -= dt;
          if (pl.inv > 0) pl.inv -= dt;
          pl.cd -= dt;
          if (pl.cd <= 0) {
            var nx = pl.x, ny = pl.y;
            if (k.left) nx--; else if (k.right) nx++; else if (k.up) ny--; else if (k.down) ny++;
            if ((nx !== pl.x || ny !== pl.y) && grid[ny] && grid[ny][nx] !== 1) {
              pl.x = nx; pl.y = ny; pl.cd = k.act ? 0.11 : 0.14;
              if (grid[ny][nx] === 2) { grid[ny][nx] = 0; dots--; score += 45; retroSE("coin"); }
              else if (grid[ny][nx] === 3) { grid[ny][nx] = 0; dots--; score += 150; pl.pow = 6.0; retroSE("perfect"); }
            }
          }
          for (var i = 0; i < ens.length; i++) {
            var en = ens[i]; en.cd -= dt;
            if (en.cd <= 0) {
              en.cd = Math.max(0.14, 0.34 - c.eSpd * 2.1);
              var dirs = [[1,0],[-1,0],[0,1],[0,-1]].filter(function (d) { return grid[en.y + d[1]] && grid[en.y + d[1]][en.x + d[0]] !== 1; });
              if (dirs.length) {
                var pick = dirs[Math.floor(Math.random() * dirs.length)];
                if (Math.random() < 0.55) {
                  dirs.sort(function (a, b) {
                    var da = Math.abs((en.x + a[0]) - pl.x) + Math.abs((en.y + a[1]) - pl.y);
                    var db = Math.abs((en.x + b[0]) - pl.x) + Math.abs((en.y + b[1]) - pl.y);
                    return pl.pow > 0 ? (db - da) : (da - db);
                  });
                  pick = dirs[0];
                }
                en.x += pick[0]; en.y += pick[1];
              }
            }
            if (en.x === pl.x && en.y === pl.y) {
              if (pl.pow > 0) {
                score += 260; retroSE("perfect"); en.x = cols - 2; en.y = rows - 2;
              } else if (pl.inv <= 0) {
                pl.hp--; pl.inv = 1.4; retroSE("hit");
              }
            }
          }
        },
        draw: function (ctx) {
          for (var y = 0; y < rows; y++) {
            for (var x = 0; x < cols; x++) {
              var v = grid[y][x];
              if (v === 1) { ctx.fillStyle = pal.grd; ctx.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2); ctx.strokeStyle = pal.pri; ctx.strokeRect(x * cw + 2, y * ch + 2, cw - 4, ch - 4); }
              else if (v === 2) { ctx.fillStyle = pal.sec; ctx.fillRect(x * cw + cw / 2 - 2, y * ch + ch / 2 - 2, 4, 4); }
              else if (v === 3) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x * cw + cw / 2, y * ch + ch / 2, 6, 0, Math.PI * 2); ctx.fill(); }
            }
          }
          ens.forEach(function (en) {
            ctx.fillStyle = pl.pow > 0 ? "#38bdf8" : pal.acc;
            ctx.fillRect(en.x * cw + 5, en.y * ch + 5, cw - 10, ch - 10);
          });
          ctx.fillStyle = pl.pow > 0 ? "#ffffff" : (sk ? sk.tunic : pal.sec);
          ctx.beginPath(); ctx.arc(pl.x * cw + cw / 2, pl.y * ch + ch / 2, Math.min(cw, ch) * 0.38, 0, Math.PI * 2); ctx.fill();
          if (sk && pl.pow <= 0) {
            ctx.strokeStyle = sk.trim; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
            ctx.fillStyle = sk.accent; ctx.fillRect(pl.x * cw + cw / 2 - 3, pl.y * ch + ch / 2 - 3, 6, 6);
          }
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | 光珠残" + dots + " | HP " + "♥".repeat(Math.max(0, pl.hp)) + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 5. FALLPUZZLE (彩星ドロップ)
    if (cat === "fallpuzzle") {
      var cols = 6, rows = 10, cs = 26, ox = Math.floor((W - cols * cs) / 2), oy = 20;
      var COLS = ["#38bdf8", "#facc15", "#f472b6", "#4ade80", "#fb923c"];
      var board = [];
      for (var r = 0; r < rows; r++) board.push(new Array(cols).fill(0));
      function newPair() {
        return { x: 2, y: 0, rot: 0, c1: 1 + Math.floor(Math.random() * c.colors), c2: 1 + Math.floor(Math.random() * c.colors) };
      }
      function secondPos(pr) {
        var dx = pr.rot === 1 ? 1 : (pr.rot === 3 ? -1 : 0);
        var dy = pr.rot === 0 ? -1 : (pr.rot === 2 ? 1 : 0);
        return { x: pr.x + dx, y: pr.y + dy };
      }
      function canPlace(x, y) { return x >= 0 && x < cols && y < rows && (y < 0 || board[y][x] === 0); }
      function settleAndMatch() {
        var chain = 0;
        while (true) {
          for (var x = 0; x < cols; x++) {
            for (var y = rows - 2; y >= 0; y--) {
              if (board[y][x] > 0) {
                var ty = y;
                while (ty + 1 < rows && board[ty + 1][x] === 0) { board[ty + 1][x] = board[ty][x]; board[ty][x] = 0; ty++; }
              }
            }
          }
          var vis = [], toClear = [];
          for (var vr = 0; vr < rows; vr++) vis.push(new Array(cols).fill(false));
          for (var ry = 0; ry < rows; ry++) {
            for (var rx = 0; rx < cols; rx++) {
              var colVal = board[ry][rx];
              if (!colVal || vis[ry][rx]) continue;
              var q = [[rx, ry]], grp = []; vis[ry][rx] = true;
              while (q.length) {
                var cur = q.shift(); grp.push(cur);
                [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
                  var nx = cur[0] + d[0], ny = cur[1] + d[1];
                  if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && !vis[ny][nx] && board[ny][nx] === colVal) {
                    vis[ny][nx] = true; q.push([nx, ny]);
                  }
                });
              }
              if (grp.length >= (c.matchN || 3)) toClear = toClear.concat(grp);
            }
          }
          if (!toClear.length) break;
          chain++;
          toClear.forEach(function (pt) { board[pt[1]][pt[0]] = 0; });
          score += toClear.length * 75 * chain;
          retroSE(chain >= 2 ? "perfect" : "coin");
        }
      }
      var cur = newPair(), dropAcc = 0, score = 0, timeLeft = c.dur || 55;
      return {
        update: function (dt, t, k, j) {
          timeLeft -= dt;
          if (timeLeft <= 0) { endGame(score + 200); return; }
          if (j.left) {
            var spL = secondPos({ x: cur.x - 1, y: cur.y, rot: cur.rot });
            if (canPlace(cur.x - 1, cur.y) && canPlace(spL.x, spL.y)) cur.x--;
          }
          if (j.right) {
            var spR = secondPos({ x: cur.x + 1, y: cur.y, rot: cur.rot });
            if (canPlace(cur.x + 1, cur.y) && canPlace(spR.x, spR.y)) cur.x++;
          }
          if (j.up || j.act) {
            var nr = (cur.rot + 1) % 4;
            var spRot = secondPos({ x: cur.x, y: cur.y, rot: nr });
            if (canPlace(spRot.x, spRot.y)) { cur.rot = nr; retroSE("jump"); }
          }
          dropAcc += dt * 1000 * (k.down ? 5.5 : 1);
          if (dropAcc >= c.dropMs) {
            dropAcc = 0;
            var spN = secondPos({ x: cur.x, y: cur.y + 1, rot: cur.rot });
            if (canPlace(cur.x, cur.y + 1) && canPlace(spN.x, spN.y)) {
              cur.y++;
            } else {
              var spC = secondPos(cur);
              if (cur.y >= 0) board[cur.y][cur.x] = cur.c1;
              if (spC.y >= 0) board[spC.y][spC.x] = cur.c2;
              settleAndMatch();
              if (board[0][2] > 0) { endGame(score); return; }
              cur = newPair();
            }
          }
        },
        draw: function (ctx) {
          ctx.fillStyle = "rgba(15,23,42,0.92)";
          ctx.fillRect(ox - 4, oy - 4, cols * cs + 8, rows * cs + 8);
          ctx.strokeStyle = sk ? sk.accent : pal.pri; ctx.lineWidth = sk ? 3 : 1; ctx.strokeRect(ox - 4, oy - 4, cols * cs + 8, rows * cs + 8); ctx.lineWidth = 1;
          for (var r = 0; r < rows; r++) {
            for (var col = 0; col < cols; col++) {
              if (board[r][col]) {
                ctx.fillStyle = COLS[board[r][col] - 1];
                ctx.fillRect(ox + col * cs + 2, oy + r * cs + 2, cs - 4, cs - 4);
              }
            }
          }
          var sp = secondPos(cur);
          if (cur.y >= 0) { ctx.fillStyle = COLS[cur.c1 - 1]; ctx.fillRect(ox + cur.x * cs + 2, oy + cur.y * cs + 2, cs - 4, cs - 4); }
          if (sp.y >= 0) { ctx.fillStyle = COLS[cur.c2 - 1]; ctx.fillRect(ox + sp.x * cs + 2, oy + sp.y * cs + 2, cs - 4, cs - 4); }
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | " + (c.matchN || 3) + "個連結消去 | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 6. RACER (流星ハイウェイ)
    if (cat === "racer") {
      var lanes = c.lanes || 4, roadW = 240, roadX = (W - roadW) / 2, lw = roadW / lanes;
      var lane = Math.floor(lanes / 2), hp = 3, inv = 0, score = 0, timeLeft = c.dur || 38;
      var objs = [];
      return {
        update: function (dt, t, k, j) {
          timeLeft -= dt;
          if (timeLeft <= 0 || hp <= 0) { endGame(score + (hp > 0 ? 250 : 0)); return; }
          if (j.left && lane > 0) { lane--; retroSE("jump"); }
          if (j.right && lane < lanes - 1) { lane++; retroSE("jump"); }
          var spd = (c.baseSpd * 52) * ((k.up || k.act) ? 1.45 : 1.0);
          score += dt * ((k.up || k.act) ? 62 : 34);
          if (Math.random() < c.obsRate) {
            var isStar = Math.random() < 0.34;
            objs.push({ lane: Math.floor(Math.random() * lanes), y: -24, star: isStar });
          }
          if (inv > 0) inv -= dt;
          var py = H - 46;
          for (var i = objs.length - 1; i >= 0; i--) {
            var o = objs[i]; o.y += spd * dt;
            if (o.lane === lane && Math.abs(o.y - py) < 24) {
              if (o.star) { score += 140; retroSE("coin"); objs.splice(i, 1); continue; }
              else if (inv <= 0) { hp--; inv = 1.1; retroSE("hit"); objs.splice(i, 1); continue; }
            }
            if (o.y > H + 30) objs.splice(i, 1);
          }
        },
        draw: function (ctx, t) {
          ctx.fillStyle = "#111827"; ctx.fillRect(roadX, 0, roadW, H);
          ctx.fillStyle = pal.pri; ctx.fillRect(roadX - 4, 0, 4, H); ctx.fillRect(roadX + roadW, 0, 4, H);
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          for (var l = 1; l < lanes; l++) {
            for (var dy = (Math.floor(t * 240) % 36) - 36; dy < H; dy += 36) ctx.fillRect(roadX + l * lw - 1, dy, 2, 18);
          }
          objs.forEach(function (o) {
            var cx = roadX + o.lane * lw + lw / 2;
            ctx.fillStyle = o.star ? pal.sec : pal.acc;
            ctx.fillRect(cx - 12, o.y - 12, 24, 24);
          });
          var px = roadX + lane * lw + lw / 2;
          if (inv <= 0 || Math.floor(inv * 14) % 2 === 0) {
            ctx.fillStyle = sk ? sk.tunic : pal.pri; ctx.fillRect(px - 12, H - 60, 24, 30);
            ctx.fillStyle = sk ? sk.accent : pal.sec; ctx.fillRect(px - 7, H - 54, 14, 10);
            if (sk) { ctx.fillStyle = sk.cape; ctx.fillRect(px - 14, H - 36, 28, 5); ctx.fillStyle = sk.trim; ctx.fillRect(px - 10, H - 60, 4, 4); ctx.fillRect(px + 6, H - 60, 4, 4); }
          }
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | HP " + "♥".repeat(Math.max(0, hp)) + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 7. DEFENSE (星核ディフェンス)
    if (cat === "defense") {
      var cx = W / 2, cy = H - 24, ang = -Math.PI / 2, hp = c.hp || 5, score = 0, timeLeft = c.dur || 38, fireCd = 0;
      var shots = [], meteors = [];
      return {
        update: function (dt, t, k) {
          timeLeft -= dt;
          if (timeLeft <= 0 || hp <= 0) { endGame(score + (hp > 0 ? 250 : 0)); return; }
          if (k.left) ang = Math.max(-Math.PI + 0.18, ang - 2.6 * dt);
          if (k.right) ang = Math.min(-0.18, ang + 2.6 * dt);
          fireCd -= dt * 1000;
          if (fireCd <= 0) {
            fireCd = k.act ? Math.max(85, c.fireMs * 0.7) : c.fireMs;
            shots.push({ x: cx + Math.cos(ang) * 18, y: cy + Math.sin(ang) * 18, vx: Math.cos(ang) * 340, vy: Math.sin(ang) * 340 });
          }
          if (Math.random() < c.spawnRate) {
            var sx = 20 + Math.random() * (W - 40), sy = -10;
            var dx = cx - sx, dy = cy - sy, dist = Math.hypot(dx, dy) || 1;
            var sp = c.mSpd * 52 + Math.random() * 25;
            meteors.push({ x: sx, y: sy, vx: (dx / dist) * sp, vy: (dy / dist) * sp, hp: (stg.diff >= 3 && Math.random() < 0.25) ? 2 : 1 });
          }
          for (var si = shots.length - 1; si >= 0; si--) {
            var s = shots[si]; s.x += s.vx * dt; s.y += s.vy * dt;
            if (s.x < 0 || s.x > W || s.y < 0) shots.splice(si, 1);
          }
          for (var mi = meteors.length - 1; mi >= 0; mi--) {
            var m = meteors[mi]; m.x += m.vx * dt; m.y += m.vy * dt;
            var hit = false;
            for (var sj = shots.length - 1; sj >= 0; sj--) {
              var ss = shots[sj];
              if (Math.hypot(ss.x - m.x, ss.y - m.y) < 16) {
                shots.splice(sj, 1); m.hp--;
                if (m.hp <= 0) { score += 115; retroSE("coin"); hit = true; break; }
              }
            }
            if (hit) { meteors.splice(mi, 1); continue; }
            if (Math.hypot(m.x - cx, m.y - cy) < 22) {
              hp--; retroSE("hit"); meteors.splice(mi, 1);
            }
          }
        },
        draw: function (ctx) {
          ctx.fillStyle = sk ? sk.tunic : pal.pri; ctx.beginPath(); ctx.arc(cx, cy, 18, Math.PI, 0); ctx.fill();
          if (sk) { ctx.strokeStyle = sk.trim; ctx.lineWidth = 2; ctx.stroke(); }
          ctx.strokeStyle = sk ? sk.accent : pal.sec; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * 28, cy + Math.sin(ang) * 28); ctx.stroke();
          ctx.lineWidth = 1;
          ctx.fillStyle = sk ? sk.accent : pal.sec; shots.forEach(function (s) { ctx.fillRect(s.x - 3, s.y - 3, 6, 6); });
          meteors.forEach(function (m) { ctx.fillStyle = m.hp > 1 ? pal.acc : "#f8fafc"; ctx.beginPath(); ctx.arc(m.x, m.y, m.hp > 1 ? 12 : 8, 0, Math.PI * 2); ctx.fill(); });
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | 星核HP " + "♥".repeat(Math.max(0, hp)) + " | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
      };
    }

    // 8. TIMING (閃光ジャスト)
    if (cat === "timing") {
      var barX = 48, barW = W - 96, pos = 0, dir = 1;
      var round = 0, totalRounds = c.rounds || 10, combo = 0, score = 0;
      var zoneX = W / 2 - c.zoneW / 2, msg = "中央ゾーンで A / Space / タップ！", msgT = 0;
      return {
        update: function (dt, t, k, j) {
          var spd = (c.barSpd * 75) * (1 + round * 0.04);
          pos += dir * spd * dt;
          if (pos >= barW) { pos = barW; dir = -1; }
          if (pos <= 0) { pos = 0; dir = 1; }
          if (msgT > 0) msgT -= dt;
          if (j.act || j.up) {
            var curX = barX + pos;
            var zCenter = zoneX + c.zoneW / 2;
            var dist = Math.abs(curX - zCenter);
            if (dist <= c.zoneW * 0.28) {
              combo++; score += 200 + combo * 25; msg = "PERFECT!! +" + (200 + combo * 25); retroSE("perfect");
            } else if (dist <= c.zoneW * 0.62) {
              combo++; score += 115 + combo * 10; msg = "GOOD! +" + (115 + combo * 10); retroSE("coin");
            } else {
              combo = 0; msg = "MISS..."; retroSE("hit");
            }
            msgT = 0.8;
            round++;
            if (round >= totalRounds) { endGame(score); return; }
            if (c.jitter) zoneX = barX + 35 + Math.random() * (barW - 70 - c.zoneW);
          }
        },
        draw: function (ctx) {
          ctx.fillStyle = "#1e293b"; ctx.fillRect(barX, H / 2 - 18, barW, 36);
          ctx.strokeStyle = sk ? sk.trim : pal.pri; ctx.strokeRect(barX, H / 2 - 18, barW, 36);
          ctx.fillStyle = sk ? sk.accent : pal.sec; ctx.fillRect(zoneX, H / 2 - 16, c.zoneW, 32);
          ctx.fillStyle = "#fff"; ctx.fillRect(zoneX + c.zoneW / 2 - 3, H / 2 - 16, 6, 32);
          ctx.fillStyle = sk ? sk.tunic : pal.acc; ctx.fillRect(barX + pos - 5, H / 2 - 28, 10, 56);
          ctx.fillStyle = "#fef08a"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(msg, W / 2, H / 2 - 52);
          ctx.fillStyle = "#93c5fd"; ctx.font = "bold 13px sans-serif";
          ctx.fillText("ROUND " + (round + 1) + " / " + totalRounds + "   COMBO " + combo, W / 2, H / 2 + 64);
        },
        hudText: function () { return "SCORE " + Math.floor(score) + " | ROUND " + Math.min(totalRounds, round + 1) + "/" + totalRounds + " | COMBO " + combo; }
      };
    }

    // 9. SPORTS (星界アリーナ・ホッケー対戦)
    var pX = W / 2 - c.padW / 2, aiX = W / 2 - c.padW / 2;
    var pk = { x: W / 2, y: H / 2, vx: c.puckSpd * 42, vy: c.puckSpd * 52, r: 7 };
    var pPts = 0, aiPts = 0, score = 0, timeLeft = c.dur || 42;
    return {
      update: function (dt, t, k) {
        timeLeft -= dt;
        if (timeLeft <= 0) { endGame(score + (pPts >= aiPts ? 350 : 0)); return; }
        if (k.left) pX = Math.max(10, pX - 280 * dt);
        if (k.right) pX = Math.min(W - c.padW - 10, pX + 280 * dt);
        var aiCenter = aiX + c.padW / 2;
        if (aiCenter < pk.x - 6) aiX = Math.min(W - c.padW - 10, aiX + c.aiSpd * 52 * dt);
        else if (aiCenter > pk.x + 6) aiX = Math.max(10, aiX - c.aiSpd * 52 * dt);
        pk.x += pk.vx * dt; pk.y += pk.vy * dt;
        if (pk.x < pk.r || pk.x > W - pk.r) { pk.vx *= -1; pk.x = Math.max(pk.r, Math.min(W - pk.r, pk.x)); }
        if (pk.vy > 0 && pk.y + pk.r >= H - 24 && pk.x >= pX - 4 && pk.x <= pX + c.padW + 4) {
          var rel = (pk.x - (pX + c.padW / 2)) / (c.padW / 2);
          var boost = k.act ? 1.18 : 1.03;
          pk.vx = rel * c.puckSpd * 68;
          pk.vy = -Math.min(390, Math.abs(pk.vy) * boost);
          score += 55; retroSE("jump");
        }
        if (pk.vy < 0 && pk.y - pk.r <= 24 && pk.x >= aiX - 4 && pk.x <= aiX + c.padW + 4) {
          pk.vy = Math.abs(pk.vy); retroSE("shoot");
        }
        if (pk.y < 0) { pPts++; score += 320; retroSE("perfect"); pk.x = W / 2; pk.y = H / 2; pk.vy = c.puckSpd * 52; }
        if (pk.y > H) { aiPts++; retroSE("hit"); pk.x = W / 2; pk.y = H / 2; pk.vy = -c.puckSpd * 52; }
      },
      draw: function (ctx) {
        ctx.strokeStyle = "rgba(148,163,184,0.3)"; ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
        ctx.fillStyle = pal.acc; ctx.fillRect(aiX, 14, c.padW, 10);
        ctx.fillStyle = sk ? sk.tunic : pal.sec; ctx.fillRect(pX, H - 24, c.padW, 10);
        if (sk) { ctx.fillStyle = sk.trim; ctx.fillRect(pX, H - 24, 7, 10); ctx.fillRect(pX + c.padW - 7, H - 24, 7, 10); ctx.fillStyle = sk.accent; ctx.fillRect(pX + 7, H - 21, c.padW - 14, 4); }
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2); ctx.fill();
      },
      hudText: function () { return "SCORE " + Math.floor(score) + " | YOU " + pPts + " - " + aiPts + " AI | " + Math.ceil(Math.max(0, timeLeft)) + "s"; }
    };
  }

  // 10. LOGIC (星陣ロジック 4サブモード: simon / order / lights / memory)
  function mountLogicEngine(hostEl, stg, studyBoost, onFinish) {
    var c = stg.cfg;
    var timers = [];
    function regT(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
    _activeCleanup = function () { timers.forEach(function (id) { clearTimeout(id); }); timers = []; };

    var score = 0;
    v19rSetSafeHtml(hostEl,
      '<div class="v19-r-stage-wrap">' +
      '  <div style="width:min(480px,100%);display:flex;justify-content:space-between;align-items:center;font-size:12px;">' +
      '    <div><span class="v19-r-era ' + stg.era + '">' + stg.era + '</span> <strong>#' + stg.no + ' ' + esc(stg.name) + '</strong></div>' +
      '    <div id="v19-l-hud" style="font-weight:900;color:#fef08a;">SCORE 0</div>' +
      '  </div>' +
      '  <div id="v19-l-msg" style="font-size:12.5px;color:#93c5fd;font-weight:700;">' + esc(stg.desc) + '</div>' +
      '  <div id="v19-l-board" class="v19-r-logic-grid"></div>' +
      '</div>');

    var hud = hostEl.querySelector("#v19-l-hud");
    var msg = hostEl.querySelector("#v19-l-msg");
    var board = hostEl.querySelector("#v19-l-board");

    if (c.mode === "simon") {
      var n = c.grid || 3, total = n * n;
      board.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
      var seq = [], inputIdx = 0, locked = true, round = 0;
      var btns = [];
      for (var i = 0; i < total; i++) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "v19-r-tile"; b.textContent = "★";
        (function (idx) { b.addEventListener("click", function () { handleTap(idx); }); })(i);
        board.appendChild(b); btns.push(b);
      }
      function flash(idx, ms) {
        btns[idx].classList.add("lit"); retroSE("coin");
        regT(function () { btns[idx].classList.remove("lit"); }, ms || 260);
      }
      function nextRound() {
        round++;
        if (round > (c.maxRound || 6)) { stopActiveGame(); onFinish(score + 400); return; }
        if (seq.length === 0) { for (var k = 0; k < (c.startLen || 3); k++) seq.push(Math.floor(Math.random() * total)); }
        else seq.push(Math.floor(Math.random() * total));
        inputIdx = 0; locked = true;
        msg.textContent = "ROUND " + round + "/" + c.maxRound + "：光の順番を覚えて…";
        seq.forEach(function (idx, step) {
          regT(function () { flash(idx, 240); }, 450 + step * 420);
        });
        regT(function () { locked = false; msg.textContent = "ROUND " + round + "：同じ順にタップ！"; }, 500 + seq.length * 420);
      }
      function handleTap(idx) {
        if (locked) return;
        flash(idx, 160);
        if (idx === seq[inputIdx]) {
          score += 90; inputIdx++;
          hud.textContent = "SCORE " + score + " | R" + round;
          if (inputIdx >= seq.length) {
            locked = true; score += 160 * round;
            hud.textContent = "SCORE " + score + " | CLEAR!";
            regT(nextRound, 550);
          }
        } else {
          retroSE("hit"); stopActiveGame(); onFinish(score);
        }
      }
      nextRound();
      return;
    }

    if (c.mode === "order") {
      var gn = c.grid || 3, cnt = gn * gn, curR = 1, maxR = c.rounds || 2;
      board.style.gridTemplateColumns = "repeat(" + gn + ",1fr)";
      var startMs = Date.now(), nextNum = 1;
      function buildOrderRound() {
        v19rClear(board); nextNum = 1;
        var nums = []; for (var k = 1; k <= cnt; k++) nums.push(k);
        for (var s = nums.length - 1; s > 0; s--) { var j = Math.floor(Math.random() * (s + 1)); var tmp = nums[s]; nums[s] = nums[j]; nums[j] = tmp; }
        msg.textContent = "ROUND " + curR + "/" + maxR + "：1〜" + cnt + "を順番にタップ！";
        nums.forEach(function (val) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "v19-r-tile"; b.textContent = String(val);
          b.addEventListener("click", function () {
            if (val === nextNum) {
              b.classList.add("done"); b.disabled = true; nextNum++; score += 55; retroSE("coin");
              hud.textContent = "SCORE " + score + " | 次:" + Math.min(cnt, nextNum);
              if (nextNum > cnt) {
                var sec = Math.max(1, (Date.now() - startMs) / 1000);
                score += Math.max(120, Math.floor(650 - sec * 18));
                if (curR < maxR) { curR++; startMs = Date.now(); buildOrderRound(); }
                else { stopActiveGame(); onFinish(score); }
              }
            } else {
              score = Math.max(0, score - 25); retroSE("hit");
            }
          });
          board.appendChild(b);
        });
      }
      buildOrderRound();
      return;
    }

    if (c.mode === "lights") {
      var ln = c.grid || 3, state = new Array(ln * ln).fill(true), movesDone = 0;
      board.style.gridTemplateColumns = "repeat(" + ln + ",1fr)";
      function toggleAt(idx) {
        var r = Math.floor(idx / ln), col = idx % ln;
        [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
          var nr = r + d[0], nc = col + d[1];
          if (nr >= 0 && nr < ln && nc >= 0 && nc < ln) state[nr * ln + nc] = !state[nr * ln + nc];
        });
      }
      for (var m = 0; m < (c.moves || 4); m++) toggleAt(Math.floor(Math.random() * state.length));
      if (state.every(Boolean)) toggleAt(Math.floor(state.length / 2));
      function renderLights() {
        v19rClear(board);
        state.forEach(function (on, idx) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "v19-r-tile " + (on ? "lit" : "");
          b.textContent = on ? "★" : "・";
          b.addEventListener("click", function () {
            toggleAt(idx); movesDone++; retroSE("jump");
            hud.textContent = "手数 " + movesDone + " | 目標:全点灯";
            if (state.every(Boolean)) {
              var pts = Math.max(700, c.target + Math.max(0, (16 - movesDone) * 95));
              stopActiveGame(); onFinish(pts); return;
            }
            renderLights();
          });
          board.appendChild(b);
        });
      }
      renderLights();
      return;
    }

    // memory (星座ペア神経衰弱)
    var mc = c.cols || 4, mr = c.rows || 3, pairs = (mc * mr) / 2;
    var syms = ["★", "☾", "☀", "☄", "✦", "❖", "◈", "❂", "✧", "✿"];
    var deck = [];
    for (var pi = 0; pi < pairs; pi++) { deck.push(syms[pi % syms.length]); deck.push(syms[pi % syms.length]); }
    for (var di = deck.length - 1; di > 0; di--) { var dj = Math.floor(Math.random() * (di + 1)); var dt = deck[di]; deck[di] = deck[dj]; deck[dj] = dt; }
    board.style.gridTemplateColumns = "repeat(" + mc + ",1fr)";
    var open = [], matched = new Array(deck.length).fill(false), turns = 0, lockMem = false;
    function renderMem() {
      v19rClear(board);
      deck.forEach(function (sym, idx) {
        var isShow = matched[idx] || open.indexOf(idx) !== -1;
        var b = document.createElement("button");
        b.type = "button"; b.className = "v19-r-tile " + (matched[idx] ? "done" : (isShow ? "lit" : ""));
        b.textContent = isShow ? sym : "？";
        b.addEventListener("click", function () {
          if (lockMem || matched[idx] || open.indexOf(idx) !== -1) return;
          open.push(idx); retroSE("jump"); renderMem();
          if (open.length === 2) {
            turns++;
            if (deck[open[0]] === deck[open[1]]) {
              matched[open[0]] = matched[open[1]] = true; open = []; score += 260; retroSE("perfect");
              hud.textContent = "SCORE " + score + " | 手数 " + turns;
              renderMem();
              if (matched.every(Boolean)) {
                score += Math.max(100, (pairs * 3 - turns) * 80);
                stopActiveGame(); onFinish(score);
              }
            } else {
              lockMem = true;
              regT(function () { open = []; lockMem = false; renderMem(); }, 520);
            }
          }
        });
        board.appendChild(b);
      });
    }
    renderMem();
  }

  // =========================================================================
  // UI レンダリング（単独モーダル・広場タブ・大型ゲーム館・島からの共通表示）
  // =========================================================================
  var uiState = { cat: "all", era: "ALL", search: "", activeStageId: "", source: "standalone", studyBoost: false, lastResult: null };

  function renderInto(container, opts) {
    if (!container) return;
    loadData();
    ensureStyles();
    opts = opts || {};
    if (opts.source) uiState.source = opts.source;
    if (opts.stageId && STAGE_BY_ID[opts.stageId]) {
      uiState.activeStageId = opts.stageId;
      uiState.lastResult = null;
    }

    applySkinCssVars(container);
    var stats = getStats();
    var activeBonuses = getRetroActiveBonuses();
    var curSkin = resolveHeroSkin();
    var skinOn = data.skinColorSync !== false;
    var activeStg = uiState.activeStageId ? STAGE_BY_ID[uiState.activeStageId] : null;

    var headerStats =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin-bottom:8px;padding:7px 10px;border-radius:10px;background:rgba(15,23,42,.92);border:1px solid rgba(250,204,21,.4);">' +
      '  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
      '    <strong style="color:#fef08a;font-size:14px;">🕹️ 星渡りレトロ100選 DX（完全オリジナルFC/SFC風）</strong>' +
      '    <span class="v19-r-pill">🏆 制覇 ' + stats.uniqueClears + '/100</span>' +
      '    <span class="v19-r-pill">⭐ Sランク ' + stats.sRanks + '</span>' +
      '    <span class="v19-r-pill">💰 累計 ' + stats.totalGoldEarned.toLocaleString() + 'G / ' + stats.totalExpEarned.toLocaleString() + 'EXP</span>' +
      (activeBonuses.length ? ('<span class="v19-r-pill" style="border-color:#4ade80;color:#86efac;">✨ 隠し特典発動 ' + activeBonuses.length + '/3</span>') : '') +
      '  </div>' +
      '  <div style="display:flex;gap:6px;align-items:center;">' +
      '    <span class="v19-r-pill" style="display:inline-flex;align-items:center;gap:4px;border-color:' + esc(curSkin.accent) + ';"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,' + esc(curSkin.tunic) + ',' + esc(curSkin.accent) + ');border:1px solid ' + esc(curSkin.trim) + ';"></span>' + esc(curSkin.name) + '</span>' +
      '    <button type="button" id="v19-r-skinsync" class="v19-r-btn ' + (skinOn ? 'ok' : 'sec') + '" style="font-size:11px;padding:4px 8px;">🎨 スキン色:' + (skinOn ? 'ON' : 'OFF') + '</button>' +
      (SL.V18HeroSkins ? '    <button type="button" id="v19-r-wardrobe" class="v19-r-btn sec" style="font-size:11px;padding:4px 8px;">👘 着せ替え</button>' : '') +
      '    <button type="button" id="v19-r-crt" class="v19-r-btn sec" style="font-size:11px;padding:4px 8px;">📺 走査線:' + (data.crtScanline ? 'ON' : 'OFF') + '</button>' +
      (activeStg ? '<button type="button" id="v19-r-back" class="v19-r-btn pri" style="font-size:11.5px;padding:4px 10px;">📋 100ステージ一覧へ戻る</button>' : '') +
      '  </div>' +
      '</div>';

    // リザルト画面
    if (activeStg && uiState.lastResult) {
      stopActiveGame();
      var r = uiState.lastResult;
      var nextNo = activeStg.no < CATALOG.length ? activeStg.no + 1 : 1;
      var nextStg = CATALOG[nextNo - 1];
      v19rSetSafeHtml(container,
        headerStats +
        '<div style="max-width:580px;margin:8px auto;padding:16px;border-radius:12px;background:linear-gradient(155deg,#1e1b4b,#0f172a);border:2px solid ' + (r.cleared ? '#4ade80' : '#f87171') + ';text-align:center;">' +
        '  <div style="font-size:12px;color:#93c5fd;">#' + activeStg.no + ' ' + esc(activeStg.name) + ' (' + activeStg.era + ')</div>' +
        '  <div style="font-size:28px;font-weight:900;color:#fef08a;margin:6px 0;">RANK ' + r.rank + ' / SCORE ' + r.score.toLocaleString() + '</div>' +
        (r.isFirstClear ? '<div style="color:#4ade80;font-weight:900;margin-bottom:6px;">🎉 初クリアボーナス（報酬1.6倍）達成！</div>' : '') +
        (r.isNewRecord ? '<div style="color:#fde047;font-size:12px;margin-bottom:6px;">✨ NEW RECORD 更新！</div>' : '') +
        '  <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0;">' +
        '    <span class="v19-r-pill">💰 +' + r.goldGain.toLocaleString() + ' G</span>' +
        '    <span class="v19-r-pill">✨ +' + r.expGain.toLocaleString() + ' EXP</span>' +
        '    <span class="v19-r-pill">⭐ +' + r.parkPts + ' スターP</span>' +
        (r.islandMiles > 0 ? '<span class="v19-r-pill">🏝️ +' + r.islandMiles + ' 島マイル</span>' : '') +
        '  </div>' +
        '  <div style="font-size:11px;color:#cbd5e1;margin-bottom:12px;">適用倍率：G×' + r.goldMul.toFixed(2) + ' / EXP×' + r.expMul.toFixed(2) + (r.studyBoost ? ' ＋ 💡学習ブースト×1.50' : '') + '</div>' +
        '  <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px;">' +
        '    <button type="button" id="v19-r-retry" class="v19-r-btn">🔁 もういちど遊ぶ</button>' +
        '    <button type="button" id="v19-r-next" class="v19-r-btn ok">▶ 次へ (#' + nextStg.no + ' ' + esc(nextStg.name) + ')</button>' +
        '    <button type="button" id="v19-r-list2" class="v19-r-btn sec">📋 一覧へ</button>' +
        '  </div>' +
        '</div>');
      bindCommonHeaderEvents(container, opts);
      var bRetry = container.querySelector("#v19-r-retry");
      if (bRetry) bRetry.addEventListener("click", function () { uiState.lastResult = null; renderInto(container, opts); });
      var bNext = container.querySelector("#v19-r-next");
      if (bNext) bNext.addEventListener("click", function () { uiState.activeStageId = nextStg.id; uiState.lastResult = null; renderInto(container, opts); });
      var bList2 = container.querySelector("#v19-r-list2");
      if (bList2) bList2.addEventListener("click", function () { uiState.activeStageId = ""; uiState.lastResult = null; renderInto(container, opts); });
      try { if (SL.V19Retro100 && typeof SL.V19Retro100._onRender === "function") SL.V19Retro100._onRender(container, { view: "result", stage: activeStg, result: r, opts: opts }); } catch (_) { void _; }
      return;
    }

    // 実プレイ画面
    if (activeStg) {
      v19rSetSafeHtml(container,
        headerStats +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
        '  <div style="font-size:11.5px;color:#cbd5e1;">難易度:' + "★".repeat(activeStg.diff) + ' / ベスト:' + ((data.records[activeStg.id] && data.records[activeStg.id].bestScore) || 0) + '</div>' +
        '  <div style="display:flex;gap:6px;">' +
        '    <button type="button" id="v19-r-qboost" class="v19-r-btn ' + (uiState.studyBoost ? 'ok' : 'sec') + '" style="font-size:11px;padding:4px 9px;">' + (uiState.studyBoost ? '💡 学習ブースト発動中(報酬1.5倍)' : '💡 クイズ1問正解で報酬1.5倍') + '</button>' +
        '    <button type="button" id="v19-r-giveup" class="v19-r-btn sec" style="font-size:11px;padding:4px 9px;">⏹ 終了してスコア確定</button>' +
        '  </div>' +
        '</div>' +
        '<div id="v19-r-play-host"></div>');
      bindCommonHeaderEvents(container, opts);

      var host = container.querySelector("#v19-r-play-host");
      var qb = container.querySelector("#v19-r-qboost");
      if (qb) qb.addEventListener("click", function () {
        if (uiState.studyBoost) return;
        if (SL.V17MegaHub && typeof SL.V17MegaHub.openQuizOverlay === "function") {
          SL.V17MegaHub.openQuizOverlay("💡 レトロ100選 学習ブースト（正解でG/EXP 1.5倍！）", null, function (ok) {
            if (ok) { uiState.studyBoost = true; retroSE("perfect"); }
            renderInto(container, opts);
          });
        } else {
          uiState.studyBoost = true;
          renderInto(container, opts);
        }
      });

      var finishNow = function (finalScore) {
        var res = completeStage(activeStg.id, finalScore, { source: uiState.source, studyBoost: uiState.studyBoost });
        uiState.studyBoost = false;
        uiState.lastResult = res;
        renderInto(container, opts);
      };
      var gu = container.querySelector("#v19-r-giveup");
      if (gu) gu.addEventListener("click", function () { finishNow(0); });

      mountStagePlayer(host, activeStg, { studyBoost: uiState.studyBoost }, finishNow);
      try { if (SL.V19Retro100 && typeof SL.V19Retro100._onRender === "function") SL.V19Retro100._onRender(container, { view: "play", stage: activeStg, opts: opts }); } catch (_) { void _; }
      return;
    }

    // 100ステージ一覧画面
    stopActiveGame();
    var filtered = CATALOG.filter(function (s) {
      if (uiState.cat !== "all" && s.cat !== uiState.cat) return false;
      if (uiState.era !== "ALL" && s.era !== uiState.era) return false;
      if (uiState.search && (s.name + " " + s.desc + " #" + s.no).toLowerCase().indexOf(uiState.search.toLowerCase()) === -1) return false;
      return true;
    });

    var catBtns = CATEGORIES.map(function (c) {
      return '<button type="button" class="v19-r-btn sec ' + (uiState.cat === c.id ? 'active' : '') + '" style="font-size:11px;padding:4px 8px;" data-rcat="' + c.id + '">' + c.icon + ' ' + esc(c.label) + '</button>';
    }).join("");

    var cards = filtered.map(function (s) {
      var rec = data.records[s.id];
      var cleared = !!(rec && rec.clears > 0);
      return '<div class="v19-r-card ' + (cleared ? 'cleared' : '') + '" data-rstg="' + s.id + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
        '  <span class="v19-r-era ' + s.era + '">' + s.era + ' #' + s.no + '</span>' +
        '  <span style="font-size:11px;color:#fde047;">' + (cleared ? ('★' + rec.bestRank + ' ' + rec.bestScore) : ('難度 ' + '★'.repeat(s.diff))) + '</span>' +
        '</div>' +
        '<div style="font-size:13px;font-weight:800;color:#f8fafc;margin-top:4px;">' + s.icon + ' ' + esc(s.name) + '</div>' +
        '<div style="font-size:11px;color:#94a3b8;margin-top:3px;line-height:1.35;">' + esc(s.desc) + '</div>' +
        '</div>';
    }).join("");

    v19rSetSafeHtml(container,
      headerStats +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px;">' +
      '  <input id="v19-r-search" type="text" value="' + esc(uiState.search) + '" placeholder="ステージ名・番号で検索..." style="padding:5px 9px;border-radius:7px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;width:190px;">' +
      '  <button type="button" class="v19-r-btn sec ' + (uiState.era === 'ALL' ? 'active' : '') + '" style="font-size:11px;padding:4px 8px;" data-rera="ALL">FC+SFC</button>' +
      '  <button type="button" class="v19-r-btn sec ' + (uiState.era === 'FC' ? 'active' : '') + '" style="font-size:11px;padding:4px 8px;" data-rera="FC">FC風(50)</button>' +
      '  <button type="button" class="v19-r-btn sec ' + (uiState.era === 'SFC' ? 'active' : '') + '" style="font-size:11px;padding:4px 8px;" data-rera="SFC">SFC風(50)</button>' +
      '  <button type="button" id="v19-r-rand" class="v19-r-btn ok" style="font-size:11.5px;padding:4px 10px;">🎲 おまかせ1本プレイ</button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + catBtns + '</div>' +
      '<div class="v19-r-grid">' + (cards || '<div style="color:#94a3b8;padding:12px;">該当ステージがありません。</div>') + '</div>');

    bindCommonHeaderEvents(container, opts);
    container.querySelectorAll("[data-rcat]").forEach(function (b) {
      b.addEventListener("click", function () { uiState.cat = b.getAttribute("data-rcat"); retroSE("cursor"); renderInto(container, opts); });
    });
    container.querySelectorAll("[data-rera]").forEach(function (b) {
      b.addEventListener("click", function () { uiState.era = b.getAttribute("data-rera"); retroSE("cursor"); renderInto(container, opts); });
    });
    var srch = container.querySelector("#v19-r-search");
    if (srch) srch.addEventListener("input", function () { uiState.search = srch.value; renderInto(container, opts); });
    var rnd = container.querySelector("#v19-r-rand");
    if (rnd) rnd.addEventListener("click", function () {
      var pool = filtered.length ? filtered : CATALOG;
      var pick = pool[Math.floor(Math.random() * pool.length)];
      uiState.activeStageId = pick.id; uiState.lastResult = null; retroSE("cursor"); renderInto(container, opts);
    });
    container.querySelectorAll("[data-rstg]").forEach(function (el) {
      el.addEventListener("click", function () {
        uiState.activeStageId = el.getAttribute("data-rstg");
        uiState.lastResult = null;
        retroSE("cursor");
        renderInto(container, opts);
      });
    });
    try { if (SL.V19Retro100 && typeof SL.V19Retro100._onRender === "function") SL.V19Retro100._onRender(container, { view: "list", stage: null, opts: opts }); } catch (_) { void _; }
  }

  function bindCommonHeaderEvents(container, opts) {
    var skBtn = container.querySelector("#v19-r-skinsync");
    if (skBtn) skBtn.addEventListener("click", function () {
      setSkinColorSync(data.skinColorSync === false); renderInto(container, opts);
    });
    var wdBtn = container.querySelector("#v19-r-wardrobe");
    if (wdBtn) wdBtn.addEventListener("click", function () { openHeroSkinWardrobe(); });
    var crt = container.querySelector("#v19-r-crt");
    if (crt) crt.addEventListener("click", function () {
      data.crtScanline = !data.crtScanline; saveData(); renderInto(container, opts);
    });
    var bk = container.querySelector("#v19-r-back");
    if (bk) bk.addEventListener("click", function () {
      stopActiveGame(); uiState.activeStageId = ""; uiState.lastResult = null; renderInto(container, opts);
    });
  }

  function open(stageId, opts) {
    if (typeof document === "undefined" || !document.body) return false;
    close();
    ensureStyles();
    loadData();
    opts = Object.assign({ source: "standalone" }, opts || {});
    if (stageId && STAGE_BY_ID[stageId]) uiState.activeStageId = stageId;
    else uiState.activeStageId = "";
    uiState.lastResult = null;

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    v19rSetSafeHtml(ov,
      '<div class="v19-r-shell">' +
      '  <div class="v19-r-hd">' +
      '    <div><strong style="font-size:15px;color:#fef08a;">🕹️ 星渡りレトロ100選 DX</strong> <span style="font-size:11px;color:#cbd5e1;">FC/SFC風オリジナルミニステージ全100種</span></div>' +
      '    <button type="button" id="v19-r-close" class="v19-r-btn sec">✕ とじる</button>' +
      '  </div>' +
      '  <div class="v19-r-body" id="v19-r-modal-body"></div>' +
      '</div>');
    document.body.appendChild(ov);
    var cl = ov.querySelector("#v19-r-close");
    if (cl) cl.addEventListener("click", close);
    renderInto(ov.querySelector("#v19-r-modal-body"), opts);
    return true;
  }

  function close() {
    stopActiveGame();
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    try { if (SL.V19Retro100 && typeof SL.V19Retro100._onClose === "function") SL.V19Retro100._onClose(); } catch (_) { void _; }
  }

  // =========================================================================
  // 既存3拠点（大型ゲーム館・ミニゲーム広場・ほしぞらアイランド）への非破壊連携
  // =========================================================================
  function hookIntegrations() {
    hookHeroSkinBonuses();

    // 1. 大型ゲーム館 (SL.V17MegaHub) へ公式タイトル登録
    try {
      if (SL.V17MegaHub && typeof SL.V17MegaHub.registerTitle === "function" && !SL.V17MegaHub._v19RetroRegistered) {
        SL.V17MegaHub._v19RetroRegistered = true;
        SL.V17MegaHub.registerTitle({
          id: "v19_retro100",
          cat: "action",
          icon: "🕹️",
          name: "星渡りレトロ100選 DX",
          badge: "FC/SFC 100本",
          desc: "著作権完全オリジナルのFC/SFC風ミニステージ100種を収録！スコアに応じてG・EXP・スターP＆隠し特典が連動。",
          render: function (stageEl, hub) {
            if (hub && typeof hub.setCleanup === "function") hub.setCleanup(stopActiveGame);
            renderInto(stageEl, { source: "megahub" });
          }
        });
      }
    } catch (_) { void _; }

    // 2. ミニゲーム広場 (SL.V14StudyPark) へ代表ランチャー登録＋タブバー非破壊注入
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.registerGame === "function" && !SL.V14StudyPark._v19RetroRegistered) {
        SL.V14StudyPark._v19RetroRegistered = true;
        SL.V14StudyPark.registerGame({
          id: "v19_retro100_arcade",
          name: "星渡りレトロ100選 DX（FC/SFC風100種）",
          icon: "🕹️",
          category: "アクション",
          desc: "オリジナルFC/SFC風ミニステージ100種を収録！スコア・G・EXP・スターP連動",
          render: function (el) { renderInto(el, { source: "park" }); }
        });
      }
      if (SL.V14StudyPark && typeof SL.V14StudyPark.open === "function" && !SL.V14StudyPark._v19TabHooked) {
        var origParkOpen = SL.V14StudyPark.open;
        SL.V14StudyPark._v19TabHooked = true;
        SL.V14StudyPark.open = function () {
          var res = origParkOpen.apply(this, arguments);
          setTimeout(injectParkTab, 30);
          return res;
        };
      }
    } catch (_) { void _; }

    // 3. ほしぞらアイランド モーダルへのショートカットボタン非破壊注入
    if (typeof document !== "undefined" && document.body && !window._v19DomObserver) {
      try {
        var _v19ObsBusy = false;
        var _v19ObsTimer = null;
        var obs = new MutationObserver(function () {
          if (_v19ObsBusy || _v19ObsTimer) return;
          _v19ObsTimer = setTimeout(function () {
            _v19ObsTimer = null;
            if (_v19ObsBusy) return;
            _v19ObsBusy = true;
            try {
              injectParkTab();
              injectIslandButton();
            } finally {
              try { if (typeof obs.takeRecords === "function") obs.takeRecords(); } catch (_) { void _; }
              _v19ObsBusy = false;
            }
          }, 40);
        });
        obs.observe(document.body, { childList: true, subtree: true });
        window._v19DomObserver = obs;
      } catch (_) { void _; }
    }
  }

  function injectParkTab() {
    if (typeof document === "undefined") return;
    var tabs = document.querySelector(".v14-pk-tabs");
    if (!tabs || tabs.querySelector('[data-tab="v19retro"]')) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v14-pk-tab";
    btn.setAttribute("data-tab", "v19retro");
    btn.textContent = "🕹️ レトロ100選";
    btn.addEventListener("click", function () {
      tabs.querySelectorAll(".v14-pk-tab").forEach(function (b) { b.classList.toggle("active", b === btn); });
      var body = tabs.parentElement && tabs.parentElement.querySelector(".v14-pk-body");
      if (body) renderInto(body, { source: "park" });
    });
    tabs.appendChild(btn);
  }

  function injectIslandButton() {
    if (typeof document === "undefined") return;
    var islTabs = document.querySelector(".v16-isl-tabs");
    if (!islTabs || islTabs.querySelector("#v19-isl-retro-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "v19-isl-retro-btn";
    btn.className = "v16-isl-tab";
    btn.style.cssText = "border-color:#fde047;color:#fef08a;background:linear-gradient(135deg,#7c2d12,#b45309);";
    btn.textContent = "🕹️ レトロ100選(マイル連動)";
    btn.addEventListener("click", function () { open(null, { source: "island" }); });
    islTabs.appendChild(btn);
  }

  loadData();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookIntegrations);
    else setTimeout(hookIntegrations, 40);
  } else {
    hookIntegrations();
  }

  SL.V19Retro100 = {
    _ver: 1,
    CATEGORIES: CATEGORIES,
    CATALOG: CATALOG,
    RETRO_SECRET_BONUSES: RETRO_SECRET_BONUSES,
    getCatalog: function () { return CATALOG.slice(); },
    getStage: function (id) { return STAGE_BY_ID[id] || null; },
    getStats: getStats,
    getRetroActiveBonuses: getRetroActiveBonuses,
    completeStage: completeStage,
    renderInto: renderInto,
    open: open,
    close: close,
    hookIntegrations: hookIntegrations,
    HERO_SKIN_FALLBACK: HERO_SKIN_FALLBACK,
    resolveHeroSkin: resolveHeroSkin,
    getEffectiveSkin: getEffectiveSkin,
    setSkinColorSync: setSkinColorSync,
    _createCanvasEngine: createCanvasEngine,
    getUiState: function () { return uiState; },
    launchStageIn: function (container, stageId, opts) {
      if (!STAGE_BY_ID[stageId]) return false;
      uiState.activeStageId = stageId;
      uiState.lastResult = null;
      renderInto(container, opts || {});
      return true;
    }
  };
})();
