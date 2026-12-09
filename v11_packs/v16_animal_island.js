/* V16_ANIMAL_ISLAND_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16Island && SL.V16Island._ver === 1) return;

  var STORE_KEY = "sl_v16_animal_island_v1";
  var STYLE_ID = "v16-isl-style";
  var MODAL_ID = "v16-island-modal";

  // どうぶつ住民（全12種：初期3人 + お招き/ガチャ9人）
  var RESIDENTS = [
    { id: "momo", icon: "🐰", name: "モモ", type: "うさぎ", color: "#fbcfe8", starter: true, fav: "スイーツ",
      lines: ["きょうのお空、とってもきれいだね！", "お庭にピンクのお花を植えてほしいな🌷", "いっしょにお茶会しよっか🍰"],
      request: { text: "お花に水をあげてほしいな！", kind: "water", goal: 2, rewardGems: 2, rewardPts: 25 } },
    { id: "milk", icon: "🐱", name: "ミルク", type: "ねこ", color: "#e0f2fe", starter: true, fav: "おしゃれ",
      lines: ["マイルームの模様替え、すっごく楽しみ！", "きょうのコーデ、すごく似合ってるよ🎀", "ふわふわのクッションがほしいにゃ〜"],
      request: { text: "お庭かお部屋に家具を2コ置いてみて！", kind: "place", goal: 2, rewardGems: 2, rewardPts: 25 } },
    { id: "honey", icon: "🐻", name: "ハニー", type: "こぐま", color: "#fef08a", starter: true, fav: "フルーツ",
      lines: ["あまいフルーツを収穫してみたいな🍎", "ほしぞらアイランドって落ち着くね〜", "DIYで新しい家具を作ってみようよ🔨"],
      request: { text: "フルーツかちょうちょを1回ゲットしよう！", kind: "gather", goal: 1, rewardGems: 2, rewardPts: 25 } },
    { id: "komugi", icon: "🐶", name: "こむぎ", type: "しばいぬ", color: "#fed7aa", starter: false, costPts: 60, fav: "さんぽ",
      lines: ["島を走りまわるの大好きワン！", "星つりでレアなお魚を釣ってみよう🎣", "いつも遊びにきてくれてありがとう！"],
      request: { text: "星つりに1回チャレンジしてね！", kind: "fish", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "mint", icon: "🦉", name: "ミント", type: "ふくろう", color: "#bbf7d0", starter: false, costPts: 90, fav: "どくしょ",
      lines: ["静かな夜に星をながめるのが好きです。", "図鑑が埋まっていくのって素敵ですね📖", "学びと癒やしの島にしましょう。"],
      request: { text: "DIYでアイテムを1つ作ってみましょう！", kind: "diy", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "berry", icon: "🐿️", name: "ベリー", type: "りす", color: "#fecdd3", starter: false, costPts: 140, fav: "マカロン",
      lines: ["焼きたてマカロン、どうぞめしあがれ🧁", "カフェ風の島にしたら映えるよね！", "スイーツをプレゼントしてくれたら大喜びだよ！"],
      request: { text: "スイーツをだれかにプレゼントしてね！", kind: "gift", goal: 1, rewardGems: 3, rewardPts: 35 } },
    { id: "latte", icon: "🦙", name: "ラテ", type: "アルパカ", color: "#fde68a", starter: false, costPts: 160, fav: "ざっか",
      lines: ["ふわもこライフ、最高だよね〜", "着せ替えコーデ、毎日変えるのも楽しいよ👗", "のんびりマイペースでいこうね。"],
      request: { text: "きせかえでコーデを1回変えてみて！", kind: "dress", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "sora", icon: "🐧", name: "ソラ", type: "ペンギン", color: "#bae6fd", starter: false, costPts: 180, fav: "つり",
      lines: ["きらきら星池で魚影を見つけたよ！", "タイミングよくタップするのがコツだよ🎣", "クリスタルフィッシュを狙おう！"],
      request: { text: "星つりで2匹つってみよう！", kind: "fish", goal: 2, rewardGems: 4, rewardPts: 40 } },
    { id: "luna", icon: "🦄", name: "ルナ", type: "ユニコーン", color: "#e9d5ff", starter: false, gachaOnly: true, fav: "ほしぞら",
      lines: ["ゆめかわな星くずが舞う素敵な島ね✨", "虹色のバラをいっしょに咲かせましょう🌈", "あなたのセンス、とってもきらめいてるわ！"],
      request: { text: "お花に3回お水をあげてみよう！", kind: "water", goal: 3, rewardGems: 5, rewardPts: 50 } },
    { id: "stella", icon: "🦊", name: "ステラ", type: "星キツネ", color: "#ddd6fe", starter: false, gachaOnly: true, fav: "カフェ",
      lines: ["満天の星空の下でティータイムを🫖", "今日はどんな物語を島に描こうかしら。", "星のかけらは努力のあかしだよ💎"],
      request: { text: "家具を3つ飾って模様替えを楽しもう！", kind: "place", goal: 3, rewardGems: 5, rewardPts: 50 } }
  ];

  // 屋外・マイルーム家具＆お花カタログ（36種）
  var CATALOG = [
    // 屋外・自然・お花（初期解放＋購入/DIY/ガチャ）
    { id: "f_tulip", area: "out", icon: "🌷", name: "チューリップの芽", flower: true, cost: 0, starter: true },
    { id: "f_daisy", area: "out", icon: "🌼", name: "デイジーの花", flower: true, cost: 0, starter: true },
    { id: "f_apple_tree", area: "out", icon: "🍎", name: "リンゴの木", fruit: true, cost: 0, starter: true },
    { id: "f_peach_tree", area: "out", icon: "🍑", name: "モモの木", fruit: true, cost: 30 },
    { id: "f_pink_tulip", area: "out", icon: "🌺", name: "ピンクハイビスカス", flower: true, cost: 35 },
    { id: "f_sunflower", area: "out", icon: "🌻", name: "おひさまヒマワリ", flower: true, cost: 35 },
    { id: "f_rose_pink", area: "out", icon: "🌹", name: "ピンクローズ", flower: true, rare: true, cost: 70 },
    { id: "f_rainbow_flower", area: "out", icon: "💐", name: "虹色ブーケ花壇", flower: true, rare: true, cost: 120 },
    { id: "f_white_bench", area: "out", icon: "🪑", name: "白いガーデンベンチ", cost: 25, starter: true },
    { id: "f_sakura_tree", area: "out", icon: "🌸", name: "しだれ夜桜の木", cost: 60 },
    { id: "f_star_lamp", area: "out", icon: "🏮", name: "ほしあかりランタン", cost: 45 },
    { id: "f_tea_table", area: "out", icon: "🫖", name: "アフタヌーンティー", cost: 80 },
    { id: "f_macaron_cafe", area: "out", icon: "🧁", name: "マカロンカフェ屋台", cost: 130 },
    { id: "f_ice_stand", area: "out", icon: "🍨", name: "パフェ＆アイス屋さん", cost: 110 },
    { id: "f_mini_carousel", area: "out", icon: "🎠", name: "星空メリーゴーランド", cost: 220 },
    { id: "f_crystal_fountain", area: "out", icon: "⛲", name: "クリスタル星の噴水", cost: 260 },
    { id: "f_rainbow_arch", area: "out", icon: "🌈", name: "にじいろ花のアーチ", cost: 300 },
    { id: "f_telescope", area: "out", icon: "🔭", name: "星よみ天体望遠鏡", cost: 150 },
    // マイルーム家具（部屋づくり）
    { id: "r_bed", area: "room", icon: "🛏️", name: "パステルベッド", cost: 0, starter: true },
    { id: "r_table", area: "room", icon: "🍰", name: "スイーツテーブル", cost: 0, starter: true },
    { id: "r_potted_plant", area: "room", icon: "🪴", name: "観葉植物ポット", cost: 0, starter: true },
    { id: "r_heart_cushion", area: "room", icon: "💖", name: "ハートクッション", cost: 30 },
    { id: "r_star_rug", area: "room", icon: "⭐", name: "ほしぞらラグマット", cost: 40 },
    { id: "r_bear_plush", area: "room", icon: "🧸", name: "おおきなくまぬいぐるみ", cost: 65 },
    { id: "r_pastel_shelf", area: "room", icon: "📚", name: "パステル絵本棚", cost: 75 },
    { id: "r_ribbon_dresser", area: "room", icon: "🪞", name: "リボンドレッサー", cost: 120 },
    { id: "r_white_piano", area: "room", icon: "🎹", name: "ホワイトグランドピアノ", cost: 180 },
    { id: "r_princess_bed", area: "room", icon: "👑", name: "星空の天蓋ベッド", cost: 260 },
    { id: "r_aquarium", area: "room", icon: "🐠", name: "きらきらアクアリウム", cost: 140 },
    { id: "r_music_box", area: "room", icon: "🎵", name: "星くずオルゴール", cost: 95 }
  ];

  // DIYレシピ（集めた素材で無料クラフト！）
  var DIY_RECIPES = [
    { id: "diy_bench", outId: "f_white_bench", name: "白いガーデンベンチ", icon: "🪑", need: { wood: 3, petal: 1, star: 0 } },
    { id: "diy_lamp", outId: "f_star_lamp", name: "ほしあかりランタン", icon: "🏮", need: { wood: 2, petal: 1, star: 2 } },
    { id: "diy_cushion", outId: "r_heart_cushion", name: "ハートクッション", icon: "💖", need: { wood: 0, petal: 4, star: 1 } },
    { id: "diy_tea", outId: "f_tea_table", name: "アフタヌーンティー", icon: "🫖", need: { wood: 3, petal: 3, star: 2 } },
    { id: "diy_bear", outId: "r_bear_plush", name: "おおきなくまぬいぐるみ", icon: "🧸", need: { wood: 1, petal: 5, star: 2 } },
    { id: "diy_dresser", outId: "r_ribbon_dresser", name: "リボンドレッサー", icon: "🪞", need: { wood: 5, petal: 4, star: 4 } },
    { id: "diy_cafe", outId: "f_macaron_cafe", name: "マカロンカフェ屋台", icon: "🧁", need: { wood: 6, petal: 5, star: 4 } },
    { id: "diy_crown", outfitId: "o_flower_crown", name: "花かんむりコーデ", icon: "💐", need: { wood: 0, petal: 6, star: 2 } }
  ];

  // おしゃれきせかえアイテム
  var OUTFITS = [
    { id: "o_default", icon: "🎀", face: "👧", name: "星わたりリボンコーデ", bg: "linear-gradient(135deg,#f472b6,#a855f7)", starter: true },
    { id: "o_casual", icon: "🌼", face: "👧", name: "ふんわりチュニック", bg: "linear-gradient(135deg,#fbbf24,#f97316)", starter: true },
    { id: "o_pink_ribbon", icon: "🩷", face: "👧", name: "おおきめピンクリボン", bg: "linear-gradient(135deg,#fb7185,#f472b6)" },
    { id: "o_flower_crown", icon: "💐", face: "👧", name: "花かんむりナチュラル", bg: "linear-gradient(135deg,#34d399,#10b981)" },
    { id: "o_marine_sailor", icon: "⚓", face: "👧", name: "マリンセーラー", bg: "linear-gradient(135deg,#38bdf8,#2563eb)" },
    { id: "o_pastel_onepiece", icon: "👗", face: "👧", name: "パステルリボンワンピ", bg: "linear-gradient(135deg,#f9a8d4,#c084fc)" },
    { id: "o_artist_beret", icon: "🎨", face: "👧", name: "ほしぞらベレーコーデ", bg: "linear-gradient(135deg,#818cf8,#ec4899)" },
    { id: "o_cat_hoodie", icon: "🐱", face: "👧", name: "ねこみみパステルパーカー", bg: "linear-gradient(135deg,#67e8f9,#a78bfa)" },
    { id: "o_star_princess", icon: "👑", face: "👸", name: "スタープリンセスドレス", bg: "linear-gradient(135deg,#fde047,#f472b6,#6366f1)" }
  ];

  // 空＆お部屋テーマ
  var SKY_THEMES = [
    { id: "pastel_day", name: "☀️ パステル青空", bg: "linear-gradient(180deg,#bae6fd,#dcfce7)" },
    { id: "sakura", name: "🌸 さくら春風", bg: "linear-gradient(180deg,#fce7f3,#fbcfe8)" },
    { id: "sunset", name: "🌇 ゆめかわ夕焼け", bg: "linear-gradient(180deg,#fdba74,#f9a8d4)" },
    { id: "starry", name: "🌌 満天の星空", bg: "linear-gradient(180deg,#1e1b4b,#312e81)" },
    { id: "snow", name: "❄️ キラキラ雪空", bg: "linear-gradient(180deg,#e0f2fe,#f1f5f9)" }
  ];
  var ROOM_THEMES = [
    { id: "strawberry", name: "🍓 いちごミルク壁", bg: "linear-gradient(180deg,#fdf2f8,#fce7f3)" },
    { id: "mint", name: "🌿 ミントカフェ壁", bg: "linear-gradient(180deg,#ecfdf5,#d1fae5)" },
    { id: "lavender", name: "💜 ラベンダー夢壁", bg: "linear-gradient(180deg,#f5f3ff,#ede9fe)" },
    { id: "cream", name: "🧁 バニラ木目壁", bg: "linear-gradient(180deg,#fffbeb,#fef3c7)" },
    { id: "night_room", name: "🌙 ほしぞらプラネタリウム", bg: "linear-gradient(180deg,#1e1b4b,#3b0764)" }
  ];

  // いきもの図鑑（星つり魚＆ちょうちょ）
  var CRITTERS = [
    { id: "c_goldfish", kind: "fish", icon: "🐠", name: "パステル金魚", rarity: 1, pts: 12 },
    { id: "c_jelly", kind: "fish", icon: "🪼", name: "ほしぞらクラゲ", rarity: 2, pts: 20 },
    { id: "c_ribbonfish", kind: "fish", icon: "🐟", name: "リボンフィッシュ", rarity: 2, pts: 22 },
    { id: "c_shell", kind: "fish", icon: "🐚", name: "真珠のほし貝", rarity: 2, pts: 25 },
    { id: "c_crystal", kind: "fish", icon: "💎", name: "クリスタルフィッシュ", rarity: 3, pts: 45, gems: 2 },
    { id: "c_blue_bf", kind: "bug", icon: "🦋", name: "るりいろモルフォ", rarity: 1, pts: 12 },
    { id: "c_sakura_bf", kind: "bug", icon: "🌸", name: "さくらアゲハ", rarity: 2, pts: 20 },
    { id: "c_bee", kind: "bug", icon: "🐝", name: "はちみつミツバチ", rarity: 1, pts: 14 },
    { id: "c_star_bf", kind: "bug", icon: "✨", name: "ほしくずパピヨン", rarity: 3, pts: 40, gems: 2 }
  ];

  function defaultIsland() {
    var ownedFurn = {}, ownedOutfits = {}, unlockedRes = {}, hearts = {};
    CATALOG.forEach(function (c) { if (c.starter) ownedFurn[c.id] = true; });
    OUTFITS.forEach(function (o) { if (o.starter) ownedOutfits[o.id] = true; });
    RESIDENTS.forEach(function (r) { if (r.starter) { unlockedRes[r.id] = true; hearts[r.id] = 1; } });

    var outGrid = new Array(60).fill(""); // 10x6
    outGrid[2] = "f_apple_tree"; outGrid[7] = "f_apple_tree";
    outGrid[13] = "f_tulip"; outGrid[14] = "f_daisy"; outGrid[25] = "f_white_bench";

    var roomGrid = new Array(48).fill(""); // 8x6
    roomGrid[9] = "r_bed"; roomGrid[13] = "r_table"; roomGrid[15] = "r_potted_plant";

    return {
      islandName: "ほしぞら島",
      skyTheme: "pastel_day",
      roomTheme: "strawberry",
      outGrid: outGrid,
      roomGrid: roomGrid,
      watered: {}, // { cellIdx: growthLevel(0..3) }
      ownedFurn: ownedFurn,
      ownedOutfits: ownedOutfits,
      currentOutfit: "o_default",
      unlockedRes: unlockedRes,
      hearts: hearts, // { resId: 1..10 }
      talkedToday: {},
      mats: { wood: 5, petal: 5, star: 3 },
      sweets: 2,
      rareSeeds: 1,
      dexCritters: {}, // { critterId: count }
      dexFlowers: { "f_tulip": 1, "f_daisy": 1 },
      reqProgress: {}, // { resId: count }
      reqDoneToday: {},
      lastDay: ""
    };
  }

  var isl = defaultIsland();
  var ui = {
    tab: "out", // out | room | residents | play | diy | dex
    tool: "place", // place | water | erase
    selectedFurn: "f_tulip",
    hintStep: 0,
    msg: "ようこそ『ほしぞらアイランド』へ！お花を育てたり、お部屋を飾ったり、どうぶつたちと仲良くなろう✨",
    fishPos: 50,
    fishDir: 1,
    fishTimer: 0,
    fishRunning: false
  };

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function loadIsland() {
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORE_KEY) : null;
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") {
          var def = defaultIsland();
          isl = Object.assign(def, p);
          isl.ownedFurn = Object.assign(def.ownedFurn, p.ownedFurn || {});
          isl.ownedOutfits = Object.assign(def.ownedOutfits, p.ownedOutfits || {});
          isl.unlockedRes = Object.assign(def.unlockedRes, p.unlockedRes || {});
          isl.hearts = Object.assign(def.hearts, p.hearts || {});
          isl.mats = Object.assign(def.mats, p.mats || {});
          if (!Array.isArray(isl.outGrid) || isl.outGrid.length !== 60) isl.outGrid = def.outGrid;
          if (!Array.isArray(isl.roomGrid) || isl.roomGrid.length !== 48) isl.roomGrid = def.roomGrid;
        }
      }
    } catch (_) {}
    var tk = todayKey();
    if (isl.lastDay !== tk) {
      isl.lastDay = tk;
      isl.talkedToday = {};
      isl.reqProgress = {};
      isl.reqDoneToday = {};
      saveIsland();
    }
    // 保留されていたガチャ/ログボ報酬を反映
    if (Array.isArray(SL._v16PendingIslandRewards) && SL._v16PendingIslandRewards.length) {
      var q = SL._v16PendingIslandRewards.splice(0);
      q.forEach(function (rw) { grantReward(rw.kind, rw.targetId, rw.amount); });
    }
    return isl;
  }

  function saveIsland() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(isl));
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function se(name) {
    try { if (SL.V14StudyPark && SL.V14StudyPark.playSE) SL.V14StudyPark.playSE(name); } catch (_) {}
  }

  function addPts(n) {
    try { if (SL.V14StudyPark && SL.V14StudyPark.addPoints && n > 0) SL.V14StudyPark.addPoints(n, { fromGame: true, gameId: "island", exp: 4 }); } catch (_) {}
  }

  function addGems(n) {
    try { if (SL.V16LoginGacha && SL.V16LoginGacha.addGems && n > 0) SL.V16LoginGacha.addGems(n, true); } catch (_) {}
  }

  function bumpRequest(kind) {
    RESIDENTS.forEach(function (r) {
      if (!isl.unlockedRes[r.id] || isl.reqDoneToday[r.id]) return;
      if (r.request && r.request.kind === kind) {
        isl.reqProgress[r.id] = (isl.reqProgress[r.id] || 0) + 1;
        if (isl.reqProgress[r.id] >= r.request.goal) {
          isl.reqDoneToday[r.id] = true;
          isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
          addGems(r.request.rewardGems);
          addPts(r.request.rewardPts);
          ui.msg = "🎉 " + r.icon + r.name + "のおねがい達成！❤️なかよしLv." + isl.hearts[r.id] + "＆💎+" + r.request.rewardGems + "＆✨+" + r.request.rewardPts + "pt！";
          se("fanfare");
        }
      }
    });
  }

  function grantReward(kind, targetId, amount) {
    loadIsland();
    if (kind === "resident") {
      isl.unlockedRes[targetId] = true;
      isl.hearts[targetId] = Math.max(1, isl.hearts[targetId] || 1);
    } else if (kind === "furniture") {
      isl.ownedFurn[targetId] = true;
    } else if (kind === "outfit") {
      isl.ownedOutfits[targetId] = true;
    } else if (kind === "item") {
      if (targetId === "sweets_3") isl.sweets += 3 * (amount || 1);
      else if (targetId === "sweets_1") isl.sweets += 2 * (amount || 1);
      else if (targetId === "rare_seed_2") isl.rareSeeds += 2 * (amount || 1);
      else if (targetId === "mat_pack") { isl.mats.wood += 4; isl.mats.petal += 4; isl.mats.star += 3; }
    }
    saveIsland();
  }

  function findFurn(id) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i];
    return null;
  }

  function findOutfit(id) {
    for (var i = 0; i < OUTFITS.length; i++) if (OUTFITS[i].id === id) return OUTFITS[i];
    return OUTFITS[0];
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".v16-isl-ov{position:fixed;inset:0;z-index:2147482200;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:10px;backdrop-filter:blur(4px);}" +
      ".v16-isl-shell{width:min(1040px,98vw);max-height:95vh;display:flex;flex-direction:column;border-radius:20px;border:3px solid #f9a8d4;background:linear-gradient(160deg,#fdf2f8,#eff6ff 50%,#ecfdf5);color:#1e293b;box-shadow:0 20px 60px rgba(0,0,0,.55);overflow:hidden;font-family:system-ui,-apple-system,sans-serif;}" +
      ".v16-isl-top{padding:10px 14px;background:linear-gradient(135deg,#f472b6,#a855f7,#38bdf8);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;}" +
      ".v16-isl-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:rgba(255,255,255,.88);border-bottom:1px solid #fbcfe8;}" +
      ".v16-isl-tab{padding:6px 12px;border-radius:999px;border:2px solid #f9a8d4;background:#fff;color:#9d174d;font-weight:800;font-size:12.5px;cursor:pointer;}" +
      ".v16-isl-tab.active{background:linear-gradient(135deg,#ec4899,#a855f7);color:#fff;border-color:#fce7f3;}" +
      ".v16-isl-body{padding:12px 14px;overflow-y:auto;flex:1;}" +
      ".v16-isl-card{background:rgba(255,255,255,.92);border:2px solid #fbcfe8;border-radius:16px;padding:12px;margin-bottom:10px;box-shadow:0 4px 14px rgba(244,114,182,.12);}" +
      ".v16-isl-btn{padding:6px 12px;border-radius:10px;border:1px solid #f472b6;background:linear-gradient(135deg,#ec4899,#d946ef);color:#fff;font-weight:800;font-size:12px;cursor:pointer;}" +
      ".v16-isl-btn.mint{border-color:#34d399;background:linear-gradient(135deg,#10b981,#06b6d4);}" +
      ".v16-isl-btn.sec{border-color:#cbd5e1;background:#f1f5f9;color:#334155;}" +
      ".v16-isl-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid #f9a8d4;color:#831843;font-size:11.5px;font-weight:800;}" +
      ".v16-isl-grid-out{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:10px;border-radius:14px;border:2px solid #86efac;}" +
      ".v16-isl-grid-room{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;padding:12px;border-radius:14px;border:2px solid #f9a8d4;max-width:620px;margin:0 auto;}" +
      ".v16-cell{height:46px;border-radius:9px;border:1px dashed rgba(148,163,184,.55);background:rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;font-size:22px;cursor:pointer;position:relative;transition:transform .12s;}" +
      ".v16-cell:hover{transform:scale(1.06);border-color:#ec4899;background:rgba(255,255,255,.75);}" +
      ".v16-cell-badge{position:absolute;bottom:1px;right:2px;font-size:10px;}" +
      ".v16-res-card{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px;border-radius:14px;border:2px solid #fbcfe8;background:#fff;margin-bottom:8px;}" +
      ".v16-msg-bar{padding:9px 12px;border-radius:12px;background:linear-gradient(135deg,#fdf2f8,#fef9c3);border:2px solid #f9a8d4;color:#831843;font-weight:800;font-size:13px;margin-bottom:10px;}" +
      ".v16-fish-bar{position:relative;height:28px;border-radius:999px;background:#e0f2fe;border:2px solid #38bdf8;overflow:hidden;margin:10px auto;max-width:420px;}" +
      ".v16-fish-zone{position:absolute;top:0;bottom:0;left:40%;width:20%;background:rgba(52,211,153,.55);border-left:2px solid #059669;border-right:2px solid #059669;}" +
      ".v16-fish-mark{position:absolute;top:2px;width:24px;height:24px;margin-left:-12px;text-align:center;line-height:24px;font-size:18px;}";
    document.head.appendChild(st);
  }

  function stopFishTimer() {
    if (ui.fishTimer) { clearInterval(ui.fishTimer); ui.fishTimer = 0; }
    ui.fishRunning = false;
  }

  function renderInto(container, isStandalone) {
    loadIsland();
    ensureStyles();
    if (!container) return;

    var curOut = findOutfit(isl.currentOutfit);
    var pkPts = (SL.V14StudyPark && SL.V14StudyPark.getData) ? (SL.V14StudyPark.getData().points || 0) : 0;
    var gems = (SL.V16LoginGacha && SL.V16LoginGacha.getData) ? (SL.V16LoginGacha.getData().gems || 0) : 0;
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; });

    var avatarChip =
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '  <div style="width:40px;height:40px;border-radius:50%;background:' + curOut.bg + ';display:flex;align-items:center;justify-content:center;font-size:22px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.2);">' + curOut.face + '</div>' +
      '  <div><div style="font-weight:900;font-size:15px;">🏝️ ' + esc(isl.islandName) + ' ' + curOut.icon + '</div>' +
      '  <div style="font-size:11px;opacity:.95;">コーデ：' + esc(curOut.name) + ' ／ 住民：' + activeRes.length + '人</div></div>' +
      '</div>';

    var statusPills =
      '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;">' +
      '  <span class="v16-isl-pill">✨ ' + pkPts + ' pt</span>' +
      '  <span class="v16-isl-pill">💎 かけら:' + gems + '</span>' +
      '  <span class="v16-isl-pill">🪵 木:' + isl.mats.wood + ' 🌸 花:' + isl.mats.petal + ' ✨ 星粉:' + isl.mats.star + '</span>' +
      '  <span class="v16-isl-pill">🍰 スイーツ:' + isl.sweets + ' 🌷 レア種:' + isl.rareSeeds + '</span>' +
      '  <button type="button" id="v16-isl-hint" class="v16-isl-btn sec" style="padding:3px 9px;">💡 つぎのおすすめ(' + ((ui.hintStep % 4) + 1) + '/4)</button>' +
      '  <button type="button" id="v16-isl-gacha" class="v16-isl-btn" style="padding:3px 9px;">💎 星ガチャへ</button>' +
      '</div>';

    var tabs = [
      { id: "out", lbl: "🏝️ そとの島" },
      { id: "room", lbl: "🏠 マイルーム" },
      { id: "residents", lbl: "🐾 どうぶつ住民(" + activeRes.length + ")" },
      { id: "play", lbl: "🎣 つり・むし・花" },
      { id: "diy", lbl: "🔨 DIY＆きせかえ" },
      { id: "dex", lbl: "📖 ずかん" }
    ];
    var tabHtml = tabs.map(function (t) {
      return '<button type="button" class="v16-isl-tab' + (ui.tab === t.id ? ' active' : '') + '" data-itab="' + t.id + '">' + t.lbl + '</button>';
    }).join("");

    var mainHtml = "";

    // --- 1 & 2. そとの島 / マイルーム ---
    if (ui.tab === "out" || ui.tab === "room") {
      var isOut = ui.tab === "out";
      var grid = isOut ? isl.outGrid : isl.roomGrid;
      var themes = isOut ? SKY_THEMES : ROOM_THEMES;
      var curThId = isOut ? isl.skyTheme : isl.roomTheme;
      var curTh = themes.find(function (x) { return x.id === curThId; }) || themes[0];
      var areaItems = CATALOG.filter(function (c) { return c.area === (isOut ? "out" : "room"); });
      if (!areaItems.some(function (c) { return c.id === ui.selectedFurn; })) ui.selectedFurn = areaItems[0].id;

      // どうぶつ住民を島のランダム風の固定座標に配置して歩く演出
      var resPos = {};
      if (isOut) {
        activeRes.slice(0, 5).forEach(function (r, idx) {
          var pos = ((idx * 13 + (new Date().getMinutes() % 7)) % 50) + 5;
          if (!grid[pos]) resPos[pos] = r;
        });
      }

      var cellsHtml = grid.map(function (fid, i) {
        var f = fid ? findFurn(fid) : null;
        var resHere = resPos[i];
        var wLv = isOut ? (isl.watered[String(i)] || 0) : 0;
        var icon = resHere ? resHere.icon : (f ? f.icon : "");
        var badge = resHere ? "💬" : (f && f.flower ? (wLv >= 2 ? "✨" : (wLv === 1 ? "💧" : "")) : (f && f.fruit ? "🧺" : ""));
        var ttl = resHere ? (resHere.name + "に話しかける") : (f ? f.name : "タップで置く");
        return '<button type="button" class="v16-cell" data-icell="' + i + '" title="' + esc(ttl) + '">' + icon + (badge ? '<span class="v16-cell-badge">' + badge + '</span>' : '') + '</button>';
      }).join("");

      var palHtml = areaItems.map(function (c) {
        var owned = !!isl.ownedFurn[c.id];
        var sel = ui.selectedFurn === c.id && ui.tool === "place";
        return '<button type="button" data-ifurn="' + c.id + '" class="v16-isl-btn ' + (sel ? "" : "sec") + '" style="font-size:11px;padding:4px 8px;">' +
          c.icon + ' ' + esc(c.name) + (owned ? "" : " (" + c.cost + "pt)") + '</button>';
      }).join(" ");

      var themeHtml = themes.map(function (t) {
        return '<button type="button" data-ith="' + t.id + '" class="v16-isl-btn ' + (curThId === t.id ? "mint" : "sec") + '" style="font-size:11px;padding:4px 8px;">' + esc(t.name) + '</button>';
      }).join(" ");

      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
        '    <div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '      <button type="button" data-itool="place" class="v16-isl-btn ' + (ui.tool === "place" ? "" : "sec") + '">🎀 かざる／話す</button>' +
        (isOut ? '<button type="button" data-itool="water" class="v16-isl-btn ' + (ui.tool === "water" ? "mint" : "sec") + '">💧 水やり・収穫</button>' : '') +
        '      <button type="button" data-itool="erase" class="v16-isl-btn ' + (ui.tool === "erase" ? "" : "sec") + '">🧹 しまう</button>' +
        '    </div>' +
        '    <div style="display:flex;gap:4px;flex-wrap:wrap;">' + themeHtml + '</div>' +
        '  </div>' +
        '  <div class="' + (isOut ? "v16-isl-grid-out" : "v16-isl-grid-room") + '" style="background:' + curTh.bg + ';">' + cellsHtml + '</div>' +
        '  <div style="margin-top:10px;font-size:12px;font-weight:800;color:#9d174d;">🛋️ アイテムパレット（未所持はスターptで解放・ガチャやDIYでも入手！）</div>' +
        '  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">' + palHtml + '</div>' +
        '</div>';
    }

    // --- 3. どうぶつ住民 ---
    else if (ui.tab === "residents") {
      var rRows = RESIDENTS.map(function (r) {
        var unlocked = !!isl.unlockedRes[r.id];
        var lv = isl.hearts[r.id] || 0;
        var prog = isl.reqProgress[r.id] || 0;
        var done = !!isl.reqDoneToday[r.id];
        return '<div class="v16-res-card" style="background:' + (unlocked ? "#fff" : "#f8fafc") + ';opacity:' + (unlocked ? "1" : ".85") + ';">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '  <div style="width:46px;height:46px;border-radius:50%;background:' + r.color + ';display:flex;align-items:center;justify-content:center;font-size:26px;">' + r.icon + '</div>' +
          '  <div>' +
          '    <div style="font-weight:900;font-size:14px;">' + esc(r.name) + '（' + esc(r.type) + '）' + (unlocked ? ' <span style="color:#ec4899;">' + "❤️".repeat(Math.min(5, Math.ceil(lv / 2))) + ' Lv.' + lv + '</span>' : '') + '</div>' +
          '    <div style="font-size:11.5px;color:#475569;">' + (unlocked ? ('おねがい：' + esc(r.request.text) + '（' + (done ? '✅達成済！' : (prog + '/' + r.request.goal)) + '）') : (r.gachaOnly ? '💎 ゆめかわ星ドラガチャで招待できる特別な住民！' : '✨ ' + r.costPts + 'pt で島にお招きできるよ！')) + '</div>' +
          '  </div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (unlocked
            ? '<button type="button" class="v16-isl-btn mint" data-rtalk="' + r.id + '">💬 はなす</button><button type="button" class="v16-isl-btn" data-rgift="' + r.id + '">🍰 スイーツ(' + isl.sweets + ')</button>'
            : (r.gachaOnly ? '<button type="button" class="v16-isl-btn" data-rgacha="1">💎 ガチャへ</button>' : '<button type="button" class="v16-isl-btn" data-rinv="' + r.id + '">💌 招待(' + r.costPts + 'pt)</button>')) +
          '</div></div>';
      }).join("");
      mainHtml = '<div class="v16-isl-card"><div style="font-weight:900;color:#9d174d;margin-bottom:8px;">🐾 どうぶつ住民と仲良くなろう！（おねがい達成で💎星のかけら獲得）</div>' + rRows + '</div>';
    }

    // --- 4. あそび（星つり・ちょうちょ・お花交配） ---
    else if (ui.tab === "play") {
      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="font-weight:900;color:#0369a1;font-size:15px;">🎣 きらきら星つり（緑ゾーンでストップ！）</div>' +
        '  <div class="v16-fish-bar"><div class="v16-fish-zone"></div><div id="v16-fish-mark" class="v16-fish-mark" style="left:' + ui.fishPos + '%;">🐟</div></div>' +
        '  <div style="text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '    <button type="button" id="v16-fish-btn" class="v16-isl-btn mint">' + (ui.fishRunning ? '🎯 いま釣る！' : '🎣 釣りざおを投げる！') + '</button>' +
        '  </div>' +
        '</div>' +
        '<div class="v16-isl-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' +
        '  <div style="padding:10px;border-radius:12px;background:#fdf2f8;border:1px solid #f9a8d4;text-align:center;">' +
        '    <div style="font-size:32px;">🦋🌸</div>' +
        '    <div style="font-weight:800;margin:4px 0;">ちょうちょ＆素材あつめ</div>' +
        '    <div style="font-size:11.5px;color:#64748b;margin-bottom:8px;">お花畑でちょうちょとDIY素材を見つけよう！</div>' +
        '    <button type="button" id="v16-bug-btn" class="v16-isl-btn">🦋 虫あみをふる！</button>' +
        '  </div>' +
        '  <div style="padding:10px;border-radius:12px;background:#ecfdf5;border:1px solid #6ee7b7;text-align:center;">' +
        '    <div style="font-size:32px;">🌷✨🌹</div>' +
        '    <div style="font-weight:800;margin:4px 0;">レア花こうはいラボ（レア種：' + isl.rareSeeds + '）</div>' +
        '    <div style="font-size:11.5px;color:#64748b;margin-bottom:8px;">レア花のタネでお花を交配してピンクローズや虹花を咲かせよう！</div>' +
        '    <button type="button" id="v16-breed-btn" class="v16-isl-btn mint">🌱 レア花を咲かせる！</button>' +
        '  </div>' +
        '</div>';
    }

    // --- 5. DIY＆きせかえ ---
    else if (ui.tab === "diy") {
      var diyRows = DIY_RECIPES.map(function (rc) {
        var owned = rc.outfitId ? !!isl.ownedOutfits[rc.outfitId] : !!isl.ownedFurn[rc.outId];
        var can = isl.mats.wood >= rc.need.wood && isl.mats.petal >= rc.need.petal && isl.mats.star >= rc.need.star;
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border-radius:10px;background:#fff;border:1px solid #e2e8f0;margin-bottom:6px;flex-wrap:wrap;">' +
          '<div><strong>' + rc.icon + ' ' + esc(rc.name) + '</strong> <span style="font-size:11px;color:#64748b;">（木' + rc.need.wood + '・花' + rc.need.petal + '・星粉' + rc.need.star + '）</span></div>' +
          '<button type="button" class="v16-isl-btn ' + (can && !owned ? "mint" : "sec") + '" data-diy="' + rc.id + '"' + (owned ? " disabled" : "") + '>' + (owned ? "✅ 作成済" : "🔨 DIYする") + '</button>' +
        '</div>';
      }).join("");

      var outRows = OUTFITS.map(function (o) {
        var owned = !!isl.ownedOutfits[o.id];
        var wearing = isl.currentOutfit === o.id;
        return '<div style="padding:10px;border-radius:12px;border:2px solid ' + (wearing ? "#ec4899" : "#e2e8f0") + ';background:#fff;text-align:center;opacity:' + (owned ? "1" : ".55") + ';">' +
          '<div style="width:44px;height:44px;margin:0 auto;border-radius:50%;background:' + o.bg + ';display:flex;align-items:center;justify-content:center;font-size:24px;">' + o.face + '</div>' +
          '<div style="font-size:12px;font-weight:800;margin-top:4px;">' + o.icon + ' ' + esc(o.name) + '</div>' +
          '<button type="button" class="v16-isl-btn ' + (wearing ? "mint" : (owned ? "" : "sec")) + '" style="margin-top:6px;width:100%;" data-wear="' + o.id + '"' + (!owned ? " disabled" : "") + '>' + (wearing ? "✨ 着用中" : (owned ? "👗 着替える" : "🔒 ガチャ/DIY")) + '</button>' +
        '</div>';
      }).join("");

      mainHtml =
        '<div class="v16-isl-card"><div style="font-weight:900;color:#9d174d;margin-bottom:8px;">👗 おしゃれアバターきせかえ</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;">' + outRows + '</div></div>' +
        '<div class="v16-isl-card"><div style="font-weight:900;color:#0f766e;margin-bottom:8px;">🔨 DIYクラフト工房（素材で無料手作り！）</div>' + diyRows + '</div>';
    }

    // --- 6. ずかん ---
    else if (ui.tab === "dex") {
      var cFound = Object.keys(isl.dexCritters || {}).length;
      var fOwned = Object.keys(isl.ownedFurn || {}).length;
      var cCards = CRITTERS.map(function (c) {
        var cnt = isl.dexCritters[c.id] || 0;
        return '<div style="padding:8px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;text-align:center;opacity:' + (cnt ? "1" : ".45") + ';">' +
          '<div style="font-size:24px;">' + (cnt ? c.icon : "❓") + '</div>' +
          '<div style="font-size:11.5px;font-weight:800;">' + esc(cnt ? c.name : "未発見") + '</div>' +
          '<div style="font-size:10px;color:#64748b;">' + (cnt ? (cnt + "匹発見") : (c.kind === "fish" ? "🎣 星つり" : "🦋 虫あみ")) + '</div>' +
        '</div>';
      }).join("");
      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="font-weight:900;color:#9d174d;margin-bottom:8px;">📖 いきもの図鑑（' + cFound + ' / ' + CRITTERS.length + '） ／ 家具コレクション（' + fOwned + ' / ' + CATALOG.length + '）</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;">' + cCards + '</div>' +
        '</div>';
    }

    var bodyInner =
      statusPills +
      '<div class="v16-msg-bar">' + esc(ui.msg) + '</div>' +
      mainHtml;

    if (isStandalone) {
      container.innerHTML =
        '<div class="v16-isl-shell">' +
        '  <div class="v16-isl-top">' + avatarChip +
        '    <div style="display:flex;gap:6px;"><button type="button" id="v16-isl-login" class="v16-isl-btn sec">🎁 ログボ</button><button type="button" id="v16-isl-close" class="v16-isl-btn sec">✕ とじる</button></div>' +
        '  </div>' +
        '  <div class="v16-isl-tabs">' + tabHtml + '</div>' +
        '  <div class="v16-isl-body">' + bodyInner + '</div>' +
        '</div>';
    } else {
      container.innerHTML =
        '<div class="v16-isl-card" style="background:linear-gradient(135deg,#f472b6,#a855f7,#38bdf8);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        avatarChip +
        '<button type="button" id="v16-isl-expand" class="v16-isl-btn sec">🖥️ ひろい画面で遊ぶ</button>' +
        '</div>' +
        '<div class="v16-isl-tabs" style="border-radius:12px;margin-bottom:8px;">' + tabHtml + '</div>' +
        bodyInner;
    }

    // イベント結線
    var closeB = container.querySelector("#v16-isl-close");
    if (closeB) closeB.addEventListener("click", function () { close(); });
    var loginB = container.querySelector("#v16-isl-login");
    if (loginB) loginB.addEventListener("click", function () { if (SL.V16LoginGacha) SL.V16LoginGacha.openLoginModal(); });
    var expB = container.querySelector("#v16-isl-expand");
    if (expB) expB.addEventListener("click", function () { open(); });
    var gachaB = container.querySelector("#v16-isl-gacha");
    if (gachaB) gachaB.addEventListener("click", function () { if (SL.V16LoginGacha) SL.V16LoginGacha.openGachaModal(); });

    var hintB = container.querySelector("#v16-isl-hint");
    if (hintB) hintB.addEventListener("click", function () {
      ui.hintStep++;
      var tips = [
        "💡 ヒント1/4：『🐾 どうぶつ住民』タブで住民のおねがいをチェック！達成すると💎星のかけらがもらえるよ！",
        "💡 ヒント2/4：『🎣 つり・むし・花』で星つりや虫あみをすると、DIY素材や図鑑＆スターptがどんどん貯まるよ！",
        "💡 ヒント3/4：『🔨 DIY＆きせかえ』で集めた素材から可愛い家具を手作りしたり、コーデを着替えよう！",
        "💡 ヒント4/4：💎星のかけらが5個貯まったら『星ガチャ』へ！レアなユニコーン住民やプリンセス家具が当たるかも！"
      ];
      ui.msg = tips[(ui.hintStep - 1) % tips.length];
      se("spark"); renderInto(container, isStandalone);
    });

    container.querySelectorAll("[data-itab]").forEach(function (b) {
      b.addEventListener("click", function () {
        stopFishTimer();
        ui.tab = b.getAttribute("data-itab");
        se("cursor"); renderInto(container, isStandalone);
      });
    });

    container.querySelectorAll("[data-itool]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.tool = b.getAttribute("data-itool");
        se("cursor"); renderInto(container, isStandalone);
      });
    });

    container.querySelectorAll("[data-ith]").forEach(function (b) {
      b.addEventListener("click", function () {
        var tid = b.getAttribute("data-ith");
        if (ui.tab === "out") isl.skyTheme = tid; else isl.roomTheme = tid;
        saveIsland(); se("cursor"); renderInto(container, isStandalone);
      });
    });

    container.querySelectorAll("[data-ifurn]").forEach(function (b) {
      b.addEventListener("click", function () {
        var fid = b.getAttribute("data-ifurn");
        var item = findFurn(fid);
        if (!item) return;
        if (!isl.ownedFurn[fid]) {
          if (SL.V14StudyPark && SL.V14StudyPark.spendPoints && SL.V14StudyPark.spendPoints(item.cost)) {
            isl.ownedFurn[fid] = true;
            ui.msg = "✨ 『" + item.icon + " " + item.name + "』を解放しました！マスをタップして飾ろう！";
            se("fanfare");
          } else {
            ui.msg = "スターポイントが" + item.cost + "pt足りません！釣り・おつかい・DIY・ガチャでも集まるよ！";
            se("wrong"); renderInto(container, isStandalone); return;
          }
        }
        ui.selectedFurn = fid; ui.tool = "place";
        saveIsland(); se("cursor"); renderInto(container, isStandalone);
      });
    });

    container.querySelectorAll("[data-icell]").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = Number(b.getAttribute("data-icell"));
        var isOut = ui.tab === "out";
        var grid = isOut ? isl.outGrid : isl.roomGrid;
        var curFid = grid[idx];
        var curF = curFid ? findFurn(curFid) : null;

        if (ui.tool === "erase") {
          grid[idx] = "";
          if (isOut) delete isl.watered[String(idx)];
          ui.msg = "🧹 マスを片付けました！";
          saveIsland(); se("cursor"); renderInto(container, isStandalone); return;
        }
        if (ui.tool === "water" && isOut) {
          if (curF && curF.flower) {
            var lv = Math.min(2, (isl.watered[String(idx)] || 0) + 1);
            isl.watered[String(idx)] = lv;
            isl.mats.petal += 1;
            ui.msg = lv >= 2 ? ("✨ " + curF.name + "がキラキラ満開になったよ！（🌸花びら+1）") : ("💧 " + curF.name + "にお水をあげたよ！（🌸花びら+1）");
            bumpRequest("water");
            addPts(4); saveIsland(); se("spark"); renderInto(container, isStandalone); return;
          }
          if (curF && curF.fruit) {
            isl.mats.wood += 2; isl.sweets += 1;
            ui.msg = "🧺 " + curF.name + "からフルーツを収穫！🪵木+2・🍰スイーツ+1！";
            bumpRequest("gather");
            addPts(8); saveIsland(); se("spark"); renderInto(container, isStandalone); return;
          }
          ui.msg = "💧 お花かフルーツの木をタップしてね！";
          renderInto(container, isStandalone); return;
        }
        // place モード
        if (isl.ownedFurn[ui.selectedFurn]) {
          grid[idx] = ui.selectedFurn;
          var placedItem = findFurn(ui.selectedFurn);
          if (placedItem && placedItem.flower) isl.dexFlowers[placedItem.id] = 1;
          ui.msg = "🎀 『" + (placedItem ? placedItem.name : "アイテム") + "』を飾りました！";
          bumpRequest("place");
          addPts(2); saveIsland(); se("cursor"); renderInto(container, isStandalone);
        }
      });
    });

    // 住民アクション
    container.querySelectorAll("[data-rtalk]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rtalk"); });
        if (!r) return;
        var line = r.lines[Math.floor(Math.random() * r.lines.length)];
        if (!isl.talkedToday[r.id]) {
          isl.talkedToday[r.id] = true;
          isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
          addPts(10);
          ui.msg = r.icon + r.name + "「" + line + "」（❤️なかよしLv." + isl.hearts[r.id] + "＆✨+10pt！）";
          se("spark");
        } else {
          ui.msg = r.icon + r.name + "「" + line + "」";
          se("cursor");
        }
        saveIsland(); renderInto(container, isStandalone);
      });
    });
    container.querySelectorAll("[data-rgift]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rgift"); });
        if (!r) return;
        if (isl.sweets < 1) { ui.msg = "🍰 スイーツがありません！フルーツ収穫やログボ・ガチャで手に入れよう！"; se("wrong"); renderInto(container, isStandalone); return; }
        isl.sweets -= 1;
        isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
        isl.mats.star += 1;
        ui.msg = "🎁 " + r.icon + r.name + "にスイーツをプレゼント！大喜びして✨星粉+1くれたよ（❤️Lv." + isl.hearts[r.id] + "）！";
        bumpRequest("gift");
        addPts(12); saveIsland(); se("fanfare"); renderInto(container, isStandalone);
      });
    });
    container.querySelectorAll("[data-rinv]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rinv"); });
        if (!r) return;
        if (SL.V14StudyPark && SL.V14StudyPark.spendPoints && SL.V14StudyPark.spendPoints(r.costPts)) {
          isl.unlockedRes[r.id] = true; isl.hearts[r.id] = 1;
          ui.msg = "🎉 " + r.icon + r.name + "がほしぞらアイランドに引っ越してきたよ！";
          saveIsland(); se("fanfare"); renderInto(container, isStandalone);
        } else {
          ui.msg = "スターポイントが" + r.costPts + "pt足りません！"; se("wrong"); renderInto(container, isStandalone);
        }
      });
    });
    container.querySelectorAll("[data-rgacha]").forEach(function (b) {
      b.addEventListener("click", function () { if (SL.V16LoginGacha) SL.V16LoginGacha.openGachaModal(); });
    });

    // 星つり・ちょうちょ・交配
    var fishB = container.querySelector("#v16-fish-btn");
    if (fishB) fishB.addEventListener("click", function () {
      if (!ui.fishRunning) {
        ui.fishRunning = true; ui.fishPos = 10; ui.fishDir = 1;
        fishB.textContent = "🎯 いま釣る！";
        ui.fishTimer = setInterval(function () {
          ui.fishPos += ui.fishDir * 6;
          if (ui.fishPos >= 94) { ui.fishPos = 94; ui.fishDir = -1; }
          if (ui.fishPos <= 6) { ui.fishPos = 6; ui.fishDir = 1; }
          var mk = container.querySelector("#v16-fish-mark");
          if (mk) mk.style.left = ui.fishPos + "%";
        }, 55);
      } else {
        stopFishTimer();
        var fishes = CRITTERS.filter(function (c) { return c.kind === "fish"; });
        var perfect = ui.fishPos >= 38 && ui.fishPos <= 62;
        var pick = perfect
          ? fishes[Math.min(fishes.length - 1, Math.floor(Math.random() * 3) + 2)]
          : fishes[Math.floor(Math.random() * 2)];
        isl.dexCritters[pick.id] = (isl.dexCritters[pick.id] || 0) + 1;
        isl.mats.star += perfect ? 2 : 1;
        addPts(pick.pts);
        if (pick.gems) addGems(pick.gems);
        ui.msg = (perfect ? "🎯 パーフェクトヒット！" : "🎣 ") + pick.icon + "『" + pick.name + "』を釣り上げた！（✨+" + pick.pts + "pt" + (pick.gems ? "・💎+" + pick.gems : "") + "）";
        bumpRequest("fish");
        saveIsland(); se(perfect ? "fanfare" : "spark"); renderInto(container, isStandalone);
      }
    });

    var bugB = container.querySelector("#v16-bug-btn");
    if (bugB) bugB.addEventListener("click", function () {
      var bugs = CRITTERS.filter(function (c) { return c.kind === "bug"; });
      var pick = bugs[Math.floor(Math.random() * bugs.length)];
      isl.dexCritters[pick.id] = (isl.dexCritters[pick.id] || 0) + 1;
      isl.mats.wood += 2; isl.mats.petal += 2;
      addPts(pick.pts);
      if (pick.gems) addGems(pick.gems);
      ui.msg = "🦋 " + pick.icon + "『" + pick.name + "』をキャッチ！🪵木+2・🌸花びら+2・✨+" + pick.pts + "pt！";
      bumpRequest("gather");
      saveIsland(); se("spark"); renderInto(container, isStandalone);
    });

    var breedB = container.querySelector("#v16-breed-btn");
    if (breedB) breedB.addEventListener("click", function () {
      if (isl.rareSeeds < 1) { ui.msg = "🌷 レア花のタネがありません！ログインボーナスやガチャで手に入れよう！"; se("wrong"); renderInto(container, isStandalone); return; }
      isl.rareSeeds -= 1;
      var rareId = Math.random() < 0.45 ? "f_rainbow_flower" : "f_rose_pink";
      var fObj = findFurn(rareId);
      isl.ownedFurn[rareId] = true;
      isl.dexFlowers[rareId] = 1;
      ui.msg = "🌷✨ 交配大成功！レア花『" + fObj.icon + " " + fObj.name + "』が咲いてパレットに追加されたよ！";
      addPts(20); saveIsland(); se("fanfare"); renderInto(container, isStandalone);
    });

    // DIY＆きせかえ
    container.querySelectorAll("[data-diy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var rc = DIY_RECIPES.find(function (x) { return x.id === b.getAttribute("data-diy"); });
        if (!rc) return;
        if (isl.mats.wood < rc.need.wood || isl.mats.petal < rc.need.petal || isl.mats.star < rc.need.star) {
          ui.msg = "素材が足りません！星つり・ちょうちょ・水やり・収穫で集めよう！"; se("wrong"); renderInto(container, isStandalone); return;
        }
        isl.mats.wood -= rc.need.wood; isl.mats.petal -= rc.need.petal; isl.mats.star -= rc.need.star;
        if (rc.outfitId) isl.ownedOutfits[rc.outfitId] = true;
        else isl.ownedFurn[rc.outId] = true;
        ui.msg = "🔨✨ DIY完成！『" + rc.icon + " " + rc.name + "』を手作りしたよ！";
        bumpRequest("diy");
        addPts(18); saveIsland(); se("fanfare"); renderInto(container, isStandalone);
      });
    });

    container.querySelectorAll("[data-wear]").forEach(function (b) {
      b.addEventListener("click", function () {
        var oid = b.getAttribute("data-wear");
        if (!isl.ownedOutfits[oid]) return;
        isl.currentOutfit = oid;
        var o = findOutfit(oid);
        ui.msg = "👗 『" + o.icon + " " + o.name + "』にお着替えしたよ！かわいい✨";
        bumpRequest("dress");
        saveIsland(); se("spark"); renderInto(container, isStandalone);
      });
    });
  }

  function open(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    var bo = document.getElementById("battle-overlay");
    if (bo && bo.classList && bo.classList.contains("open")) return false;
    if (initialTab) ui.tab = initialTab;
    close();
    ensureStyles();
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.className = "v16-isl-ov";
    document.body.appendChild(ov);
    renderInto(ov, true);
    return true;
  }

  function close() {
    stopFishTimer();
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) {}
  }

  function mountDirectButtons() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var titleMini = document.getElementById("btn-title-minigames");
    if (titleMini && titleMini.parentElement && !document.getElementById("btn-title-island")) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "btn-title-island";
      b.className = "title-btn";
      b.style.cssText = "border-color:#86efac;color:#dcfce7;background:linear-gradient(135deg,rgba(236,72,153,.28),rgba(16,185,129,.28));";
      b.textContent = "🏝️ ほしぞらアイランド（どうぶつ村＆お庭）";
      b.addEventListener("click", function () { open("out"); });
      titleMini.parentElement.insertBefore(b, titleMini);
    }
    var topMini = document.getElementById("btn-top-minigames");
    if (topMini && topMini.parentElement && !document.getElementById("btn-top-island")) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.id = "btn-top-island";
      tb.className = "top-btn";
      tb.style.cssText = "background:linear-gradient(135deg,#ec4899,#10b981);color:#fff;border-color:#fbcfe8;";
      tb.textContent = "🏝️ アイランド";
      tb.addEventListener("click", function () { open("out"); });
      topMini.parentElement.insertBefore(tb, topMini);
    }
  }

  // ミニゲーム広場の「星のお庭づくり(garden)」枠をほしぞらアイランドへアップグレード登録
  if (SL.V14StudyPark && typeof SL.V14StudyPark.registerGame === "function") {
    SL.V14StudyPark.registerGame("garden", {
      icon: "🏝️",
      name: "ほしぞらアイランド",
      render: function (el) { renderInto(el, false); }
    });
  }

  loadIsland();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountDirectButtons);
    else setTimeout(mountDirectButtons, 60);
  }

  SL.V16Island = {
    _ver: 1,
    RESIDENTS: RESIDENTS,
    CATALOG: CATALOG,
    OUTFITS: OUTFITS,
    DIY_RECIPES: DIY_RECIPES,
    getData: function () { return loadIsland(); },
    grantReward: grantReward,
    open: open,
    close: close
  };
})();
/* V16_ANIMAL_ISLAND_END */
