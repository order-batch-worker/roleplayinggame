/* V16_ANIMAL_ISLAND_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16Island && SL.V16Island._ver === 2) return;

  var STORE_KEY = "sl_v16_animal_island_v1";
  var STYLE_ID = "v16-isl-style";
  var MODAL_ID = "v16-island-modal";

  // どうぶつ住民（完全オリジナル10体：固有デザイン・口調・突然プレゼント演出つき）
  var RESIDENTS = [
    { id: "momo", icon: "🐰", name: "モモ", type: "うさぎ", color: "#fbcfe8", fur: "#fff1f5", ear: "#f472b6", shirt: "#fb7185", cheek: "#fda4af", shape: "rabbit", starter: true, fav: "スイーツ",
      lines: ["きょうのお空、とってもきれいだね！海風が気持ちいいよ〜", "お庭にピンクのお花を植えてほしいな🌷 いい香りがしそう！", "いっしょに海辺でお茶会しよっか🍰"],
      giftLine: "フフッ、いつも遊んでくれるお礼に、とっておきのプレゼントだよ！",
      request: { text: "お花に水をあげてほしいな！", kind: "water", goal: 2, rewardGems: 2, rewardPts: 25 } },
    { id: "milk", icon: "🐱", name: "ミルク", type: "ねこ", color: "#e0f2fe", fur: "#f8fafc", ear: "#93c5fd", shirt: "#60a5fa", cheek: "#fda4af", shape: "cat", starter: true, fav: "おしゃれ",
      lines: ["マイルームの客室コーデ、すっごく楽しみだにゃ！", "きょうのコーデ、すごく似合ってるよ🎀", "桟橋から見える海って、ずっと眺めていられるね〜"],
      giftLine: "にゃふふ、突然のプレゼントに驚いた？ こういうのも、いいでしょ！",
      request: { text: "お庭かお部屋に家具を2コ置いてみて！", kind: "place", goal: 2, rewardGems: 2, rewardPts: 25 } },
    { id: "honey", icon: "🐻", name: "ハニー", type: "こぐま", color: "#fef08a", fur: "#fcd34d", ear: "#d97706", shirt: "#34d399", cheek: "#fb923c", shape: "bear", starter: true, fav: "フルーツ",
      lines: ["リンゴの木をゆすると、あまいフルーツが落ちてくるよ🍎", "ほしぞらアイランドって、のんびりできて最高だね〜", "切り株の作業台でDIYに挑戦してみようよ🔨"],
      giftLine: "もぐもぐ…あっ、これキミにもおすそわけ！どうぞっ！",
      request: { text: "フルーツかちょうちょを1回ゲットしよう！", kind: "gather", goal: 1, rewardGems: 2, rewardPts: 25 } },
    { id: "komugi", icon: "🐶", name: "こむぎ", type: "しばいぬ", color: "#fed7aa", fur: "#fbbf24", ear: "#b45309", shirt: "#f97316", cheek: "#fca5a5", shape: "dog", starter: false, costPts: 60, fav: "さんぽ",
      lines: ["砂浜を走りまわるの大好きワン！", "桟橋の先でレアなお魚を釣ってみよう🎣", "いつも遊びにきてくれてありがとう！"],
      giftLine: "ワンッ！おさんぽ中にステキなものを拾ったよ、あげるワン！",
      request: { text: "星つりに1回チャレンジしてね！", kind: "fish", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "mint", icon: "🦉", name: "ミント", type: "ふくろう", color: "#bbf7d0", fur: "#a7f3d0", ear: "#059669", shirt: "#0f766e", cheek: "#fde047", shape: "owl", starter: false, costPts: 90, fav: "どくしょ",
      lines: ["静かな海辺で図鑑をひらく時間が好きです。", "いきものや家具が少しずつ増えていくのって素敵ですね📖", "学びと癒やしのリゾート島にしましょう。"],
      giftLine: "ホウホウ、日ごろの探究に敬意を表して、ささやかな贈り物をどうぞ。",
      request: { text: "DIYでアイテムを1つ作ってみましょう！", kind: "diy", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "berry", icon: "🐿️", name: "ベリー", type: "りす", color: "#fecdd3", fur: "#fef3c7", ear: "#d97706", shirt: "#ec4899", cheek: "#fb7185", shape: "squirrel", starter: false, costPts: 140, fav: "マカロン",
      lines: ["焼きたてマカロン、どうぞめしあがれ🧁", "カフェ風の広場にしたら、みんな集まってきそうだね！", "スイーツをプレゼントしてくれたら大喜びだよ！"],
      giftLine: "フフフ、突然のプレゼントに驚いた？ でも、たまには…こういうのもいいだろ✨",
      request: { text: "スイーツをだれかにプレゼントしてね！", kind: "gift", goal: 1, rewardGems: 3, rewardPts: 35 } },
    { id: "latte", icon: "🦙", name: "ラテ", type: "アルパカ", color: "#fde68a", fur: "#fffbeb", ear: "#f59e0b", shirt: "#a855f7", cheek: "#fda4af", shape: "alpaca", starter: false, costPts: 160, fav: "ざっか",
      lines: ["ふわもこリゾートライフ、最高だよね〜", "着せ替えコーデ、毎日変えるのも楽しいよ👗", "のんびりマイペースで島づくりを楽しもうね。"],
      giftLine: "ふわぁ〜、キミにぴったりな贈りものを用意しておいたよ〜！",
      request: { text: "きせかえでコーデを1回変えてみて！", kind: "dress", goal: 1, rewardGems: 3, rewardPts: 30 } },
    { id: "sora", icon: "🐧", name: "ソラ", type: "ペンギン", color: "#bae6fd", fur: "#38bdf8", ear: "#0284c7", shirt: "#fef08a", cheek: "#fda4af", shape: "penguin", starter: false, costPts: 180, fav: "つり",
      lines: ["きらきら桟橋の下で大きな魚影を見つけたよ！", "タイミングよくタップするのが釣りのコツだよ🎣", "クリスタルフィッシュやウミガメを狙おう！"],
      giftLine: "おっ、いい波がきてるね！大漁記念にキミにもプレゼントだ！",
      request: { text: "星つりで2匹つってみよう！", kind: "fish", goal: 2, rewardGems: 4, rewardPts: 40 } },
    { id: "luna", icon: "🦄", name: "ルナ", type: "ユニコーン", color: "#e9d5ff", fur: "#f5f3ff", ear: "#c084fc", shirt: "#ec4899", cheek: "#f9a8d4", shape: "unicorn", starter: false, gachaOnly: true, fav: "ほしぞら",
      lines: ["ゆめかわな星くずが舞う素敵な島ね✨", "虹色のバラをいっしょに咲かせましょう🌈", "あなたのセンス、とってもきらめいてるわ！"],
      giftLine: "星々のきらめきを込めて…あなたへ特別な贈りものを届けるわ✨",
      request: { text: "お花に3回お水をあげてみよう！", kind: "water", goal: 3, rewardGems: 5, rewardPts: 50 } },
    { id: "stella", icon: "🦊", name: "ステラ", type: "星キツネ", color: "#ddd6fe", fur: "#fde68a", ear: "#7c3aed", shirt: "#6366f1", cheek: "#fda4af", shape: "fox", starter: false, gachaOnly: true, fav: "カフェ",
      lines: ["満天の星空の下でティータイムを🫖", "今日はどんな物語を島に描こうかしら。", "星のかけらは努力のあかしだよ💎"],
      giftLine: "ふふっ、よくがんばっているあなたへ。私からの小さなごほうびよ。",
      request: { text: "家具を3つ飾って模様替えを楽しもう！", kind: "place", goal: 3, rewardGems: 5, rewardPts: 50 } }
  ];

  // 屋外・マイルーム家具＆お花カタログ（既存30種完全維持＋キャンプ＆リゾート系9種追加＝39種）
  var CATALOG = [
    { id: "f_tulip", area: "out", icon: "🌷", name: "チューリップの芽", flower: true, cost: 0, starter: true },
    { id: "f_daisy", area: "out", icon: "🌼", name: "デイジーの花", flower: true, cost: 0, starter: true },
    { id: "f_apple_tree", area: "out", icon: "🍎", name: "リンゴの木", fruit: true, cost: 0, starter: true },
    { id: "f_peach_tree", area: "out", icon: "🍑", name: "モモの木", fruit: true, cost: 30 },
    { id: "f_pink_tulip", area: "out", icon: "🌺", name: "ピンクハイビスカス", flower: true, cost: 35 },
    { id: "f_sunflower", area: "out", icon: "🌻", name: "おひさまヒマワリ", flower: true, cost: 35 },
    { id: "f_rose_pink", area: "out", icon: "🌹", name: "ピンクローズ", flower: true, rare: true, cost: 70 },
    { id: "f_rainbow_flower", area: "out", icon: "💐", name: "虹色ブーケ花壇", flower: true, rare: true, cost: 120 },
    { id: "f_white_bench", area: "out", icon: "🪑", name: "白いガーデンベンチ", cost: 25, starter: true },
    { id: "f_yellow_tent", area: "out", icon: "⛺", name: "さんかくキャンプテント", cost: 0, starter: true },
    { id: "f_campfire", area: "out", icon: "🔥", name: "たきびセット", cost: 20, starter: true },
    { id: "f_postbox", area: "out", icon: "📮", name: "あかいポスト", cost: 25 },
    { id: "f_diy_stump", area: "out", icon: "🪵", name: "きりかぶDIY作業台", cost: 20 },
    { id: "f_beach_parasol", area: "out", icon: "⛱️", name: "しましまビーチパラソル", cost: 45 },
    { id: "f_hammock", area: "out", icon: "🏝️", name: "しおかぜハンモック", cost: 55 },
    { id: "f_sakura_tree", area: "out", icon: "🌸", name: "しだれ夜桜の木", cost: 60 },
    { id: "f_star_lamp", area: "out", icon: "🏮", name: "ほしあかりランタン", cost: 45 },
    { id: "f_tea_table", area: "out", icon: "🫖", name: "アフタヌーンティー", cost: 80 },
    { id: "f_macaron_cafe", area: "out", icon: "🧁", name: "マカロンカフェ屋台", cost: 130 },
    { id: "f_ice_stand", area: "out", icon: "🍨", name: "パフェ＆アイス屋さん", cost: 110 },
    { id: "f_mini_carousel", area: "out", icon: "🎠", name: "星空メリーゴーランド", cost: 220 },
    { id: "f_crystal_fountain", area: "out", icon: "⛲", name: "クリスタル星の噴水", cost: 260 },
    { id: "f_rainbow_arch", area: "out", icon: "🌈", name: "にじいろ花のアーチ", cost: 300 },
    { id: "f_telescope", area: "out", icon: "🔭", name: "星よみ天体望遠鏡", cost: 150 },
    // マイルーム＆リゾート客室家具
    { id: "r_bed", area: "room", icon: "🛏️", name: "パステルベッド", cost: 0, starter: true },
    { id: "r_table", area: "room", icon: "🍰", name: "スイーツテーブル", cost: 0, starter: true },
    { id: "r_potted_plant", area: "room", icon: "🪴", name: "観葉植物ポット", cost: 0, starter: true },
    { id: "r_heart_cushion", area: "room", icon: "💖", name: "ハートクッション", cost: 30 },
    { id: "r_star_rug", area: "room", icon: "⭐", name: "ほしぞらラグマット", cost: 40 },
    { id: "r_resort_sofa", area: "room", icon: "🛋️", name: "リゾートラタンソファ", cost: 55 },
    { id: "r_shell_lamp", area: "room", icon: "🐚", name: "かいがらテーブルランプ", cost: 50 },
    { id: "r_sea_window", area: "room", icon: "🪟", name: "オーシャンビュー窓", cost: 85 },
    { id: "r_bear_plush", area: "room", icon: "🧸", name: "おおきなくまぬいぐるみ", cost: 65 },
    { id: "r_pastel_shelf", area: "room", icon: "📚", name: "パステル絵本棚", cost: 75 },
    { id: "r_ribbon_dresser", area: "room", icon: "🪞", name: "リボンドレッサー", cost: 120 },
    { id: "r_white_piano", area: "room", icon: "🎹", name: "ホワイトグランドピアノ", cost: 180 },
    { id: "r_princess_bed", area: "room", icon: "👑", name: "星空の天蓋ベッド", cost: 260 },
    { id: "r_aquarium", area: "room", icon: "🐠", name: "きらきらアクアリウム", cost: 140 },
    { id: "r_music_box", area: "room", icon: "🎵", name: "星くずオルゴール", cost: 95 }
  ];

  // DIYレシピ（既存8種維持＋キャンプ＆リゾート系4種追加）
  var DIY_RECIPES = [
    { id: "diy_campfire", outId: "f_campfire", name: "たきびセット", icon: "🔥", need: { wood: 2, petal: 0, star: 0 } },
    { id: "diy_bench", outId: "f_white_bench", name: "白いガーデンベンチ", icon: "🪑", need: { wood: 3, petal: 1, star: 0 } },
    { id: "diy_parasol", outId: "f_beach_parasol", name: "しましまビーチパラソル", icon: "⛱️", need: { wood: 2, petal: 2, star: 1 } },
    { id: "diy_lamp", outId: "f_star_lamp", name: "ほしあかりランタン", icon: "🏮", need: { wood: 2, petal: 1, star: 2 } },
    { id: "diy_cushion", outId: "r_heart_cushion", name: "ハートクッション", icon: "💖", need: { wood: 0, petal: 4, star: 1 } },
    { id: "diy_resort_sofa", outId: "r_resort_sofa", name: "リゾートラタンソファ", icon: "🛋️", need: { wood: 4, petal: 2, star: 1 } },
    { id: "diy_tea", outId: "f_tea_table", name: "アフタヌーンティー", icon: "🫖", need: { wood: 3, petal: 3, star: 2 } },
    { id: "diy_bear", outId: "r_bear_plush", name: "おおきなくまぬいぐるみ", icon: "🧸", need: { wood: 1, petal: 5, star: 2 } },
    { id: "diy_dresser", outId: "r_ribbon_dresser", name: "リボンドレッサー", icon: "🪞", need: { wood: 5, petal: 4, star: 4 } },
    { id: "diy_cafe", outId: "f_macaron_cafe", name: "マカロンカフェ屋台", icon: "🧁", need: { wood: 6, petal: 5, star: 4 } },
    { id: "diy_crown", outfitId: "o_flower_crown", name: "花かんむりコーデ", icon: "💐", need: { wood: 0, petal: 6, star: 2 } },
    { id: "diy_camp_hat", outfitId: "o_camp_hat", name: "ぼうけん麦わらコーデ", icon: "👒", need: { wood: 2, petal: 3, star: 1 } }
  ];

  // おしゃれきせかえアイテム（既存9種＋リゾート＆ぼうけん2種）
  var OUTFITS = [
    { id: "o_default", icon: "🎀", face: "👧", hat: "#fb7185", top: "#f472b6", name: "星わたりリボンコーデ", bg: "linear-gradient(135deg,#f472b6,#a855f7)", starter: true },
    { id: "o_casual", icon: "🌼", face: "👧", hat: "#f59e0b", top: "#fbbf24", name: "ふんわりチュニック", bg: "linear-gradient(135deg,#fbbf24,#f97316)", starter: true },
    { id: "o_camp_hat", icon: "👒", face: "🧒", hat: "#fde047", top: "#38bdf8", name: "ぼうけん麦わらコーデ", bg: "linear-gradient(135deg,#38bdf8,#34d399)" },
    { id: "o_resort_aloha", icon: "🌺", face: "👧", hat: "#34d399", top: "#fb7185", name: "しおかぜリゾートコーデ", bg: "linear-gradient(135deg,#2dd4bf,#f472b6)" },
    { id: "o_pink_ribbon", icon: "🩷", face: "👧", hat: "#f43f5e", top: "#fb7185", name: "おおきめピンクリボン", bg: "linear-gradient(135deg,#fb7185,#f472b6)" },
    { id: "o_flower_crown", icon: "💐", face: "👧", hat: "#10b981", top: "#34d399", name: "花かんむりナチュラル", bg: "linear-gradient(135deg,#34d399,#10b981)" },
    { id: "o_marine_sailor", icon: "⚓", face: "👧", hat: "#1d4ed8", top: "#38bdf8", name: "マリンセーラー", bg: "linear-gradient(135deg,#38bdf8,#2563eb)" },
    { id: "o_pastel_onepiece", icon: "👗", face: "👧", hat: "#c084fc", top: "#f9a8d4", name: "パステルリボンワンピ", bg: "linear-gradient(135deg,#f9a8d4,#c084fc)" },
    { id: "o_artist_beret", icon: "🎨", face: "👧", hat: "#6366f1", top: "#818cf8", name: "ほしぞらベレーコーデ", bg: "linear-gradient(135deg,#818cf8,#ec4899)" },
    { id: "o_cat_hoodie", icon: "🐱", face: "👧", hat: "#22d3ee", top: "#67e8f9", name: "ねこみみパステルパーカー", bg: "linear-gradient(135deg,#67e8f9,#a78bfa)" },
    { id: "o_star_princess", icon: "👑", face: "👸", hat: "#fde047", top: "#f472b6", name: "スタープリンセスドレス", bg: "linear-gradient(135deg,#fde047,#f472b6,#6366f1)" }
  ];

  // 空＆お部屋テーマ（島キャンバス配色パレット付き）
  var SKY_THEMES = [
    { id: "pastel_day", name: "☀️ 南の島あおぞら", bg: "linear-gradient(180deg,#7dd3fc,#bbf7d0)", sky0: "#289ef8", sky1: "#8ee3ff", sea0: "#1eb8e8", sea1: "#38d9c8", grass0: "#63c946", grass1: "#4eb536", sand: "#f9e3a8", stars: false },
    { id: "sakura", name: "🌸 さくら春風", bg: "linear-gradient(180deg,#fce7f3,#fbcfe8)", sky0: "#f497c6", sky1: "#fde2f3", sea0: "#54b8e8", sea1: "#7fd7e8", grass0: "#7cd15a", grass1: "#62b943", sand: "#fbe9c4", stars: false },
    { id: "sunset", name: "🌇 ゆうやけビーチ", bg: "linear-gradient(180deg,#fdba74,#f9a8d4)", sky0: "#e9665e", sky1: "#ffd184", sea0: "#d86b7a", sea1: "#f6a96b", grass0: "#77b547", grass1: "#5e9835", sand: "#f4c98b", stars: false },
    { id: "starry", name: "🌌 満天のほしぞら", bg: "linear-gradient(180deg,#1e1b4b,#312e81)", sky0: "#0f173f", sky1: "#2d2a78", sea0: "#173c7a", sea1: "#1f5a96", grass0: "#2e7a4f", grass1: "#215c3d", sand: "#b7a685", stars: true },
    { id: "snow", name: "❄️ きらきら雪の島", bg: "linear-gradient(180deg,#e0f2fe,#f1f5f9)", sky0: "#70b6eb", sky1: "#dff4ff", sea0: "#3a9ad9", sea1: "#6bc4ea", grass0: "#e6f5ff", grass1: "#cce6f8", sand: "#f1efe5", stars: false }
  ];
  var ROOM_THEMES = [
    { id: "resort_wood", name: "🏝️ リゾート海辺ホテル壁", bg: "linear-gradient(180deg,#e0f7fa,#fef3c7)" },
    { id: "strawberry", name: "🍓 いちごミルク壁", bg: "linear-gradient(180deg,#fdf2f8,#fce7f3)" },
    { id: "mint", name: "🌿 ミントカフェ壁", bg: "linear-gradient(180deg,#ecfdf5,#d1fae5)" },
    { id: "lavender", name: "💜 ラベンダー夢壁", bg: "linear-gradient(180deg,#f5f3ff,#ede9fe)" },
    { id: "cream", name: "🧁 バニラ木目壁", bg: "linear-gradient(180deg,#fffbeb,#fef3c7)" },
    { id: "night_room", name: "🌙 ほしぞらプラネタリウム", bg: "linear-gradient(180deg,#1e1b4b,#3b0764)" }
  ];

  // いきもの図鑑（既存9種＋海辺＆森の3種）
  var CRITTERS = [
    { id: "c_goldfish", kind: "fish", icon: "🐠", name: "パステル金魚", rarity: 1, pts: 12 },
    { id: "c_clownfish", kind: "fish", icon: "🐡", name: "しましまサンゴ魚", rarity: 1, pts: 15 },
    { id: "c_jelly", kind: "fish", icon: "🪼", name: "ほしぞらクラゲ", rarity: 2, pts: 20 },
    { id: "c_ribbonfish", kind: "fish", icon: "🐟", name: "リボンフィッシュ", rarity: 2, pts: 22 },
    { id: "c_shell", kind: "fish", icon: "🐚", name: "真珠のほし貝", rarity: 2, pts: 25 },
    { id: "c_seaturtle", kind: "fish", icon: "🐢", name: "のんびりウミガメ", rarity: 3, pts: 40, gems: 2 },
    { id: "c_crystal", kind: "fish", icon: "💎", name: "クリスタルフィッシュ", rarity: 3, pts: 45, gems: 2 },
    { id: "c_blue_bf", kind: "bug", icon: "🦋", name: "るりいろモルフォ", rarity: 1, pts: 12 },
    { id: "c_sakura_bf", kind: "bug", icon: "🌸", name: "さくらアゲハ", rarity: 2, pts: 20 },
    { id: "c_bee", kind: "bug", icon: "🐝", name: "はちみつミツバチ", rarity: 1, pts: 14 },
    { id: "c_kabuto", kind: "bug", icon: "🪲", name: "ほしぞらカブト", rarity: 2, pts: 26 },
    { id: "c_star_bf", kind: "bug", icon: "✨", name: "ほしくずパピヨン", rarity: 3, pts: 40, gems: 2 }
  ];

  // きょうの島マイル（毎日遊びたくなる日替わりプチ目標）
  var DAILY_MILES = [
    { id: "m_talk", kind: "talk", icon: "💬", title: "どうぶつ住民と1回はなそう", goal: 1, pts: 15, gems: 1 },
    { id: "m_gather", kind: "gather", icon: "🍎", title: "木ゆすり・虫あみで2回収穫しよう", goal: 2, pts: 20, gems: 2 },
    { id: "m_fish", kind: "fish", icon: "🎣", title: "海辺・桟橋で1匹釣ってみよう", goal: 1, pts: 20, gems: 2 },
    { id: "m_diy", kind: "diy", icon: "🔨", title: "切り株の作業台でDIYを1つ作ろう", goal: 1, pts: 25, gems: 2 },
    { id: "m_place", kind: "place", icon: "🎀", title: "島やお部屋に家具を2つ飾ろう", goal: 2, pts: 18, gems: 1 }
  ];

  function defaultIsland() {
    var ownedFurn = {}, ownedOutfits = {}, unlockedRes = {}, hearts = {};
    CATALOG.forEach(function (c) { if (c.starter) ownedFurn[c.id] = true; });
    OUTFITS.forEach(function (o) { if (o.starter) ownedOutfits[o.id] = true; });
    RESIDENTS.forEach(function (r) { if (r.starter) { unlockedRes[r.id] = true; hearts[r.id] = 1; } });

    var outGrid = new Array(60).fill("");
    outGrid[2] = "f_apple_tree"; outGrid[7] = "f_apple_tree";
    outGrid[13] = "f_tulip"; outGrid[14] = "f_daisy"; outGrid[25] = "f_white_bench";
    outGrid[21] = "f_yellow_tent"; outGrid[22] = "f_campfire";

    var roomGrid = new Array(48).fill("");
    roomGrid[9] = "r_bed"; roomGrid[13] = "r_table"; roomGrid[15] = "r_potted_plant";

    return {
      islandName: "ほしぞら島",
      skyTheme: "pastel_day",
      roomTheme: "resort_wood",
      outGrid: outGrid,
      roomGrid: roomGrid,
      watered: {},
      ownedFurn: ownedFurn,
      ownedOutfits: ownedOutfits,
      currentOutfit: "o_default",
      unlockedRes: unlockedRes,
      hearts: hearts,
      talkedToday: {},
      giftFromResToday: {},
      mats: { wood: 6, petal: 6, star: 4 },
      sweets: 2,
      rareSeeds: 1,
      dexCritters: {},
      dexFlowers: { "f_tulip": 1, "f_daisy": 1 },
      reqProgress: {},
      reqDoneToday: {},
      mileProgress: {},
      mileClaimed: {},
      diyCount: 0,
      treeShakesToday: 0,
      lastDay: ""
    };
  }

  var isl = defaultIsland();
  var ui = {
    tab: "out", // out | room | residents | play | diy | dex
    tool: "place", // place | water | erase
    selectedFurn: "f_tulip",
    hintStep: 0,
    showEditGrid: true,
    msg: "ようこそ『ほしぞらアイランド』へ！島キャンバス上の住民・リンゴの木・切り株DIY・海辺の魚影をタップして遊ぼう✨",
    speech: null,     // { res, text, giftNote } クリーム吹き出し会話
    diyBanner: null,  // { icon, name } 「〇〇が できた！」掲げ演出
    treeShakeAt: 0,   // 木ゆすりアニメーション時刻
    treeShakeIdx: -1,
    fishPos: 50,
    fishDir: 1,
    fishTimer: 0,
    fishRunning: false,
    handTool: "auto", // auto | rod | net | water
    player: { x: 372, y: 294, tx: null, ty: null, dir: 1, moving: false, walkPhase: 0, pendingKind: null, pendingObj: null },
    islandBugs: [
      { id: "b1", x: 260, y: 268, vx: 0.75, vy: 0.35, icon: "🦋", caughtUntil: 0 },
      { id: "b2", x: 540, y: 295, vx: -0.65, vy: 0.42, icon: "✨", caughtUntil: 0 }
    ],
    beachItems: [
      { id: "s1", x: 245, y: 196, icon: "🐚", kind: "shell", pickedUntil: 0 },
      { id: "s2", x: 505, y: 192, icon: "⭐", kind: "starfrag", pickedUntil: 0 },
      { id: "s3", x: 705, y: 198, icon: "🐚", kind: "shell", pickedUntil: 0 }
    ],
    nearTarget: null,
    actionFx: null
  };

  var animRaf = 0;
  var animCanvas = null;
  var animHotspots = [];
  var walkState = null;
  var islandKeys = Object.create(null);
  var islandKeyBound = false;
  var activeIslandCtx = null;
  function clearIslandKeys() { islandKeys = Object.create(null); }
  function isIslandModalOpen() {
    if (typeof document === "undefined") return false;
    var cv = document.getElementById("v16-island-canvas");
    return !!(cv && ui.tab === "out");
  }
  function bindIslandKeyboard() {
    if (islandKeyBound || typeof window === "undefined" || !window.addEventListener) return;
    islandKeyBound = true;
    window.addEventListener("keydown", function (ev) {
      if (!isIslandModalOpen()) return;
      var k = String(ev.key || "").toLowerCase();
      if (k === "arrowup" || k === "w") { islandKeys.up = true; ui.player.tx = null; ev.preventDefault(); }
      else if (k === "arrowdown" || k === "s") { islandKeys.down = true; ui.player.tx = null; ev.preventDefault(); }
      else if (k === "arrowleft" || k === "a") { islandKeys.left = true; ui.player.tx = null; ev.preventDefault(); }
      else if (k === "arrowright" || k === "d") { islandKeys.right = true; ui.player.tx = null; ev.preventDefault(); }
      else if (k === " " || k === "enter" || k === "z") {
        if (activeIslandCtx && triggerNearestAction(activeIslandCtx.container, activeIslandCtx.isStandalone)) {
          ev.preventDefault();
        }
      }
    });
    window.addEventListener("keyup", function (ev) {
      var k = String(ev.key || "").toLowerCase();
      if (k === "arrowup" || k === "w") islandKeys.up = false;
      else if (k === "arrowdown" || k === "s") islandKeys.down = false;
      else if (k === "arrowleft" || k === "a") islandKeys.left = false;
      else if (k === "arrowright" || k === "d") islandKeys.right = false;
    });
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function loadIsland() {
    var def = defaultIsland();
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORE_KEY) : null;
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") {
          isl = Object.assign(def, p);
          isl.ownedFurn = Object.assign(def.ownedFurn, p.ownedFurn || {});
          isl.ownedOutfits = Object.assign(def.ownedOutfits, p.ownedOutfits || {});
          isl.unlockedRes = Object.assign(def.unlockedRes, p.unlockedRes || {});
          isl.hearts = Object.assign(def.hearts, p.hearts || {});
          isl.mats = Object.assign(def.mats, p.mats || {});
          isl.dexCritters = Object.assign({}, p.dexCritters || {});
          isl.dexFlowers = Object.assign(def.dexFlowers, p.dexFlowers || {});
          isl.watered = Object.assign({}, p.watered || {});
          isl.talkedToday = Object.assign({}, p.talkedToday || {});
          isl.giftFromResToday = Object.assign({}, p.giftFromResToday || {});
          isl.reqProgress = Object.assign({}, p.reqProgress || {});
          isl.reqDoneToday = Object.assign({}, p.reqDoneToday || {});
          isl.mileProgress = Object.assign({}, p.mileProgress || {});
          isl.mileClaimed = Object.assign({}, p.mileClaimed || {});
          if (!Array.isArray(isl.outGrid) || isl.outGrid.length !== 60) isl.outGrid = def.outGrid;
          if (!Array.isArray(isl.roomGrid) || isl.roomGrid.length !== 48) isl.roomGrid = def.roomGrid;
        }
      }
    } catch (_) { isl = def; }

    var td = todayKey();
    if (isl.lastDay !== td) {
      isl.lastDay = td;
      isl.talkedToday = {};
      isl.giftFromResToday = {};
      isl.reqProgress = {};
      isl.reqDoneToday = {};
      isl.mileProgress = {};
      isl.mileClaimed = {};
      isl.treeShakesToday = 0;
      saveIsland();
    }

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
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function se(name) {
    try { if (SL.V14StudyPark && SL.V14StudyPark.playSE) SL.V14StudyPark.playSE(name); } catch (_) {}
  }
  function addPts(n) {
    try { if (SL.V14StudyPark && SL.V14StudyPark.addPoints && n > 0) SL.V14StudyPark.addPoints(n, { fromGame: true, gameId: "island", exp: Math.max(4, Math.round(n / 2)) }); } catch (_) {}
  }
  function addGems(n) {
    try { if (SL.V16LoginGacha && SL.V16LoginGacha.addGems && n > 0) SL.V16LoginGacha.addGems(n, true); } catch (_) {}
  }

  function calcIslandRank() {
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; }).length;
    var placedOut = (isl.outGrid || []).filter(Boolean).length;
    var placedRoom = (isl.roomGrid || []).filter(Boolean).length;
    var dexCnt = Object.keys(isl.dexCritters || {}).length;
    var score = activeRes * 12 + placedOut * 4 + placedRoom * 4 + dexCnt * 6 + (isl.diyCount || 0) * 8;
    var rank = score >= 210 ? 5 : (score >= 150 ? 4 : (score >= 100 ? 3 : (score >= 60 ? 2 : 1)));
    var labels = ["", "はじまりのキャンプ島", "にぎやか自然アイランド", "はなやか海辺コテージ島", "あこがれリゾート島", "星降る5つ星パラダイス"];
    return { rank: rank, score: score, label: labels[rank] };
  }

  function bumpRequest(kind) {
    // 島マイルの進捗も連動更新
    isl.mileProgress = isl.mileProgress || {};
    isl.mileProgress[kind] = (isl.mileProgress[kind] || 0) + 1;

    RESIDENTS.forEach(function (r) {
      if (!isl.unlockedRes[r.id] || isl.reqDoneToday[r.id]) return;
      if (r.request && r.request.kind === kind) {
        isl.reqProgress[r.id] = (isl.reqProgress[r.id] || 0) + 1;
        if (isl.reqProgress[r.id] >= r.request.goal) {
          isl.reqDoneToday[r.id] = true;
          isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
          addPts(r.request.rewardPts);
          addGems(r.request.rewardGems);
          ui.msg = "🎉 " + r.icon + r.name + "のおねがい達成！✨+" + r.request.rewardPts + "pt ＆ 💎星のかけら+" + r.request.rewardGems + "！";
          se("fanfare");
        }
      }
    });
  }

  function grantReward(kind, targetId, amount) {
    var amt = Math.max(1, Number(amount) || 1);
    if (kind === "resident") {
      isl.unlockedRes[targetId] = true;
      isl.hearts[targetId] = Math.max(1, isl.hearts[targetId] || 1);
    } else if (kind === "furniture") {
      isl.ownedFurn[targetId] = true;
    } else if (kind === "outfit") {
      isl.ownedOutfits[targetId] = true;
    } else if (kind === "item") {
      if (targetId === "sweets_3") isl.sweets += 3 * amt;
      else if (targetId === "rare_seed_2") isl.rareSeeds += 2 * amt;
      else if (targetId === "mat_pack") { isl.mats.wood += 4 * amt; isl.mats.petal += 4 * amt; isl.mats.star += 2 * amt; }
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

  function stopFishTimer() {
    if (ui.fishTimer) { clearInterval(ui.fishTimer); ui.fishTimer = 0; }
    ui.fishRunning = false;
  }

  function stopIslandAnim() {
    if (animRaf && typeof cancelAnimationFrame === "function") {
      try { cancelAnimationFrame(animRaf); } catch (_) {}
    }
    animRaf = 0;
    animCanvas = null;
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".v16-isl-ov{position:fixed;inset:0;z-index:2147482200;background:rgba(12,35,64,.78);display:flex;align-items:center;justify-content:center;padding:8px;backdrop-filter:blur(3px);}" +
      ".v16-isl-shell{width:min(1060px,98vw);max-height:95vh;display:flex;flex-direction:column;border-radius:24px;border:4px solid #fef3c7;background:linear-gradient(180deg,#e0f7ff,#f0fdf4 55%,#fefce8);color:#1e293b;box-shadow:0 22px 54px rgba(0,0,0,.48);overflow:hidden;font-family:'Hiragino Maru Gothic ProN','Yu Gothic UI',sans-serif;}" +
      ".v16-isl-top{padding:10px 14px;background:linear-gradient(135deg,#0ea5e9,#10b981 55%,#f59e0b);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;}" +
      ".v16-isl-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:#fffbeb;border-bottom:2px solid #fde68a;}" +
      ".v16-isl-tab{padding:6px 13px;border-radius:999px;border:2px solid #86efac;background:#fff;color:#166534;font-weight:800;font-size:12.5px;cursor:pointer;transition:transform .12s,background .15s;}" +
      ".v16-isl-tab:hover{transform:translateY(-1px);}" +
      ".v16-isl-tab.active{background:linear-gradient(135deg,#10b981,#0ea5e9);color:#fff;border-color:#fef08a;box-shadow:0 3px 10px rgba(14,165,233,.32);}" +
      ".v16-isl-body{padding:12px 14px;overflow-y:auto;flex:1;}" +
      ".v16-isl-card{background:rgba(255,255,255,.94);border:2px solid #bbf7d0;border-radius:18px;padding:12px;margin-bottom:10px;box-shadow:0 5px 16px rgba(16,185,129,.10);}" +
      ".v16-isl-btn{padding:6px 12px;border-radius:999px;border:2px solid #fb7185;background:linear-gradient(135deg,#fb7185,#f43f5e);color:#fff;font-weight:800;font-size:12px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.14);}" +
      ".v16-isl-btn:hover{filter:brightness(1.06);transform:translateY(-1px);}" +
      ".v16-isl-btn.mint{border-color:#34d399;background:linear-gradient(135deg,#10b981,#06b6d4);}" +
      ".v16-isl-btn.sun{border-color:#fde047;background:linear-gradient(135deg,#f59e0b,#ea580c);}" +
      ".v16-isl-btn.sec{border-color:#cbd5e1;background:#f8fafc;color:#334155;box-shadow:none;}" +
      ".v16-isl-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;background:#fff;border:1.5px solid #bae6fd;font-size:11.5px;font-weight:800;color:#0f172a;}" +
      ".v16-isl-canvas-wrap{position:relative;border-radius:18px;overflow:hidden;border:3px solid #fde68a;box-shadow:0 8px 22px rgba(14,116,144,.22);background:#38bdf8;margin-bottom:10px;}" +
      ".v16-isl-canvas{display:block;width:100%;height:auto;cursor:pointer;touch-action:manipulation;}" +
      ".v16-isl-float-bar{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;pointer-events:none;flex-wrap:wrap;}" +
      ".v16-isl-rank-badge{pointer-events:auto;padding:4px 11px;border-radius:999px;background:rgba(255,251,235,.94);border:2px solid #f59e0b;color:#92400e;font-weight:900;font-size:12px;box-shadow:0 3px 8px rgba(0,0,0,.18);}" +
      ".v16-isl-quick-acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:8px 0 6px;}" +
      ".v16-cream-bubble{position:relative;margin:8px auto 10px;max-width:680px;padding:16px 20px 14px;border-radius:30px 30px 26px 26px / 24px 24px 22px 22px;background:#fff9e6;border:3px solid #f5deb3;color:#5c4033;box-shadow:0 8px 20px rgba(92,64,51,.18);}" +
      ".v16-cream-tag{position:absolute;top:-14px;left:22px;padding:3px 14px;border-radius:999px;font-weight:900;font-size:12.5px;color:#fff;box-shadow:0 3px 6px rgba(0,0,0,.18);}" +
      ".v16-diy-banner{margin:8px auto 10px;max-width:540px;padding:14px 18px;border-radius:26px;background:#fff9e6;border:3px solid #fbbf24;color:#5c4033;text-align:center;box-shadow:0 10px 26px rgba(245,158,11,.28);animation:v16PopIn .35s cubic-bezier(.2,1.35,.4,1);}" +
      "@keyframes v16PopIn{0%{transform:scale(.6);opacity:0;}100%{transform:scale(1);opacity:1;}}" +
      ".v16-isl-grid-out{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:10px;border-radius:14px;border:2px solid #86efac;}" +
      ".v16-isl-grid-room{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;padding:12px;border-radius:14px;border:2px solid #fcd34d;max-width:660px;margin:0 auto;}" +
      ".v16-cell{height:44px;border-radius:10px;border:1.5px dashed rgba(100,116,139,.45);background:rgba(255,255,255,.58);display:flex;align-items:center;justify-content:center;font-size:21px;cursor:pointer;position:relative;transition:transform .12s;}" +
      ".v16-cell:hover{transform:scale(1.07);border-color:#10b981;background:rgba(255,255,255,.88);}" +
      ".v16-cell-badge{position:absolute;bottom:1px;right:2px;font-size:10px;}" +
      ".v16-res-card{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:16px;border:2px solid #fde68a;margin-bottom:8px;}" +
      ".v16-msg-bar{padding:9px 14px;border-radius:16px;background:#fffbeb;border:2px solid #fcd34d;color:#78350f;font-size:13px;font-weight:800;margin-bottom:10px;}" +
      ".v16-mile-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px;margin-top:6px;}" +
      ".v16-mile-card{padding:8px 10px;border-radius:12px;background:#f0fdf4;border:1.5px solid #86efac;font-size:11.5px;display:flex;flex-direction:column;gap:4px;}" +
      ".v16-mile-card.done{background:#fefce8;border-color:#facc15;}" +
      ".v16-fish-bar{position:relative;height:30px;border-radius:999px;background:linear-gradient(90deg,#bae6fd,#38bdf8,#bae6fd);border:2px solid #0284c7;overflow:hidden;margin:10px auto;max-width:440px;}" +
      ".v16-fish-zone{position:absolute;top:0;bottom:0;left:40%;width:20%;background:rgba(52,211,153,.62);border-left:2px solid #059669;border-right:2px solid #059669;}" +
      ".v16-fish-mark{position:absolute;top:2px;width:26px;height:26px;margin-left:-13px;text-align:center;line-height:26px;font-size:19px;}";
    document.head.appendChild(st);
  }

  // オリジナル動物キャラの丸みある可愛らしいデフォルメ描画（キャンバス用）
  function drawCuteResident(ctx, r, x, y, scale, bob, facing) {
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale * (facing < 0 ? -1 : 1), scale);

    // 地面の柔らかい落ち影
    ctx.fillStyle = "rgba(20,60,30,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 服（まるっこい体）
    ctx.fillStyle = r.shirt || "#fb7185";
    ctx.beginPath();
    ctx.ellipse(0, 10, 12, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(60,40,30,0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 手
    ctx.fillStyle = r.fur || "#fff";
    ctx.beginPath();
    ctx.arc(-12, 9, 4.2, 0, Math.PI * 2);
    ctx.arc(12, 9, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 耳（動物タイプ別オリジナル形状）
    ctx.fillStyle = r.fur || "#fff";
    if (r.shape === "rabbit") {
      ctx.beginPath(); ctx.ellipse(-7, -23, 4.5, 11, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, -23, 4.5, 11, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r.ear || "#f472b6";
      ctx.beginPath(); ctx.ellipse(-7, -22, 2.2, 7, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, -22, 2.2, 7, 0.15, 0, Math.PI * 2); ctx.fill();
    } else if (r.shape === "cat" || r.shape === "fox" || r.shape === "dog") {
      ctx.beginPath(); ctx.moveTo(-13, -10); ctx.lineTo(-10, -24); ctx.lineTo(-2, -16); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(13, -10); ctx.lineTo(10, -24); ctx.lineTo(2, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = r.ear || "#fb7185";
      ctx.beginPath(); ctx.moveTo(-11, -12); ctx.lineTo(-9.5, -20); ctx.lineTo(-4.5, -15); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(11, -12); ctx.lineTo(9.5, -20); ctx.lineTo(4.5, -15); ctx.closePath(); ctx.fill();
    } else if (r.shape === "unicorn") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(-3.5, -15); ctx.lineTo(0, -29); ctx.lineTo(3.5, -15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = r.fur || "#f5f3ff";
      ctx.beginPath(); ctx.arc(-11, -16, 4.5, 0, Math.PI * 2); ctx.arc(11, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-11, -16, 5.5, 0, Math.PI * 2); ctx.arc(11, -16, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r.ear || "#f59e0b";
      ctx.beginPath(); ctx.arc(-11, -16, 3, 0, Math.PI * 2); ctx.arc(11, -16, 3, 0, Math.PI * 2); ctx.fill();
    }

    // 顔（2頭身の丸みある頭部）
    ctx.fillStyle = r.fur || "#fff";
    ctx.beginPath();
    ctx.arc(0, -6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(60,40,30,0.32)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // ほっぺ
    ctx.fillStyle = r.cheek || "#fda4af";
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(-8.5, -2.5, 3.6, 2.3, 0, 0, Math.PI * 2);
    ctx.ellipse(8.5, -2.5, 3.6, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // つぶらな瞳とハイライト
    ctx.fillStyle = "#292524";
    ctx.beginPath(); ctx.arc(-5.5, -7, 2.5, 0, Math.PI * 2); ctx.arc(5.5, -7, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(-4.7, -7.8, 0.9, 0, Math.PI * 2); ctx.arc(6.3, -7.8, 0.9, 0, Math.PI * 2); ctx.fill();

    // にっこり口
    ctx.strokeStyle = "#5c4033";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -3.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();

    // 名前プレート（読みやすく）
    ctx.save();
    ctx.font = "bold 11px sans-serif";
    var nw = ctx.measureText ? ctx.measureText(r.name).width : 36;
    ctx.fillStyle = "rgba(255,251,235,0.92)";
    ctx.beginPath();
    ctx.ellipse(x, y + 32, Math.max(22, nw * 0.6 + 8), 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c4033";
    ctx.textAlign = "center";
    ctx.fillText(r.name, x, y + 35.5);
    ctx.restore();
  }

  // プレイヤーキャラ（現在のきせかえコーデ連動）
  function drawPlayerAvatar(ctx, outfit, x, y, bob) {
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = "rgba(20,60,30,0.24)";
    ctx.beginPath(); ctx.ellipse(0, 22, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    // 体
    ctx.fillStyle = outfit.top || "#f472b6";
    ctx.beginPath(); ctx.ellipse(0, 10, 11.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
    // 顔
    ctx.fillStyle = "#fde6cd";
    ctx.beginPath(); ctx.arc(0, -6, 14, 0, Math.PI * 2); ctx.fill();
    // 髪・帽子
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(0, -9, 14.3, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = outfit.hat || "#fb7185";
    ctx.beginPath(); ctx.ellipse(0, -17, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    // 瞳＆ほっぺ
    ctx.fillStyle = "#1f2937";
    ctx.beginPath(); ctx.arc(-4.8, -6, 2.2, 0, Math.PI * 2); ctx.arc(4.8, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fda4af";
    ctx.beginPath(); ctx.arc(-8.5, -2.5, 2.4, 0, Math.PI * 2); ctx.arc(8.5, -2.5, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 島ランク連動の建物（桟橋コテージ / リゾートホテル）
  function drawPierLodge(ctx, rank, x, y) {
    ctx.save();
    // 木の桟橋
    ctx.fillStyle = "#c28b52";
    ctx.fillRect(x - 66, y + 26, 132, 22);
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 1.5;
    for (var px = x - 60; px <= x + 60; px += 12) {
      ctx.beginPath(); ctx.moveTo(px, y + 26); ctx.lineTo(px, y + 48); ctx.stroke();
    }
    // 杭と浮き輪
    ctx.fillStyle = "#92400e";
    ctx.fillRect(x - 64, y + 22, 6, 30);
    ctx.fillRect(x + 58, y + 22, 6, 30);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 36, y + 46, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#f97316";
    ctx.beginPath(); ctx.arc(x + 36, y + 46, 6, 0, Math.PI * 2); ctx.stroke();

    if (rank >= 3) {
      // リゾートホテル風コテージ（白木壁＋青い屋根＋オーニング）
      ctx.fillStyle = "#fffdf5";
      ctx.fillRect(x - 44, y - 24, 88, 52);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 44, y - 24, 88, 52);
      // 屋根
      ctx.fillStyle = rank >= 5 ? "#f59e0b" : "#2563eb";
      ctx.beginPath(); ctx.moveTo(x - 52, y - 22); ctx.lineTo(x, y - 50); ctx.lineTo(x + 52, y - 22); ctx.closePath(); ctx.fill();
      // 看板＆オーニング
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(x - 24, y - 4, 48, 11);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(rank >= 4 ? "RESORT" : "LODGE", x, y + 4.5);
      // ドア＆窓
      ctx.fillStyle = "#92400e";
      ctx.fillRect(x - 10, y + 8, 20, 20);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(x - 35, y - 14, 14, 12);
      ctx.fillRect(x + 21, y - 14, 14, 12);
    } else {
      // ランク1〜2：あたたかい海辺の木のロッジ
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(x - 34, y - 14, 68, 42);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(x - 40, y - 13); ctx.lineTo(x, y - 38); ctx.lineTo(x + 40, y - 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(x - 8, y + 9, 16, 19);
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(x - 26, y - 4, 12, 11);
      ctx.fillRect(x + 14, y - 4, 12, 11);
    }
    ctx.restore();
  }

  // 丸い果樹（リンゴ・モモの実つき＆木ゆすり対応）
  function drawFruitTree(ctx, x, y, fruitCol, shakeAmp) {
    ctx.save();
    ctx.translate(x + shakeAmp, y);
    ctx.fillStyle = "rgba(20,60,30,0.22)";
    ctx.beginPath(); ctx.ellipse(0, 26, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
    // 幹
    ctx.fillStyle = "#9a5b2c";
    ctx.fillRect(-7, -2, 14, 28);
    // 3房の丸い葉
    ctx.fillStyle = "#22a83c";
    ctx.beginPath(); ctx.arc(-16, -12, 19, 0, Math.PI * 2); ctx.arc(16, -12, 19, 0, Math.PI * 2); ctx.arc(0, -24, 22, 0, Math.PI * 2); ctx.fill();
    // 明るいハイライト葉
    ctx.fillStyle = "#52d44e";
    ctx.beginPath(); ctx.arc(-8, -24, 13, 0, Math.PI * 2); ctx.arc(10, -18, 12, 0, Math.PI * 2); ctx.fill();
    // フルーツ3つ
    ctx.fillStyle = fruitCol;
    [[-12, -16], [9, -22], [11, -8]].forEach(function (pt) {
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath(); ctx.arc(pt[0] - 1.8, pt[1] - 1.8, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fruitCol;
    });
    ctx.restore();
  }

  // 三角キャンプテント
  function drawCampTent(ctx, x, y, col, stripeCol) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(20,60,30,0.20)";
    ctx.beginPath(); ctx.ellipse(0, 18, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-26, 16); ctx.lineTo(0, -22); ctx.lineTo(26, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripeCol;
    ctx.beginPath(); ctx.moveTo(-10, 16); ctx.lineTo(0, -22); ctx.lineTo(10, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3b2314";
    ctx.beginPath(); ctx.moveTo(-7, 16); ctx.lineTo(0, -2); ctx.lineTo(7, 16); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 切り株のDIY作業台
  function drawDiyStump(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(20,60,30,0.22)";
    ctx.beginPath(); ctx.ellipse(0, 16, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#92400e";
    ctx.fillRect(-19, -4, 38, 20);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.ellipse(0, -4, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, -4, 12, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    // トンカチ＆DIYプレート
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🔨", 0, -9);
    ctx.fillStyle = "rgba(255,251,235,0.92)";
    ctx.fillRect(-24, 18, 48, 14);
    ctx.fillStyle = "#78350f";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText("DIY作業台", 0, 28.5);
    ctx.restore();
  }


  function directCatchFish(container, isStandalone) {
    var fishes = CRITTERS.filter(function (c) { return c.kind === "fish"; });
    var bonus = (ui.handTool === "rod") ? 0.25 : 0;
    var rare = Math.random() < (0.35 + bonus);
    var pick = rare
      ? fishes[Math.min(fishes.length - 1, Math.floor(Math.random() * 4) + 3)]
      : fishes[Math.floor(Math.random() * 3)];
    isl.dexCritters[pick.id] = (isl.dexCritters[pick.id] || 0) + 1;
    isl.mats.star += rare ? 2 : 1;
    addPts(pick.pts);
    if (pick.gems) addGems(pick.gems);
    ui.actionFx = { icon: pick.icon, text: pick.name + "を釣った！", x: ui.player.x, y: ui.player.y - 34, until: Date.now() + 1400 };
    ui.msg = "🎣 " + pick.icon + "『" + pick.name + "』を直接釣り上げた！（✨+" + pick.pts + "pt・星粉+" + (rare ? 2 : 1) + (pick.gems ? "・💎+" + pick.gems : "") + "）";
    bumpRequest("fish");
    saveIsland(); se(rare ? "fanfare" : "spark");
    renderInto(container, isStandalone);
  }

  function directCatchBug(bugObj, container, isStandalone) {
    var bugs = CRITTERS.filter(function (c) { return c.kind === "bug"; });
    var pick = bugs[Math.floor(Math.random() * bugs.length)];
    if (bugObj) bugObj.caughtUntil = Date.now() + 8500;
    isl.dexCritters[pick.id] = (isl.dexCritters[pick.id] || 0) + 1;
    isl.mats.wood += 1; isl.mats.petal += 2;
    addPts(pick.pts);
    if (pick.gems) addGems(pick.gems);
    ui.actionFx = { icon: pick.icon, text: pick.name + "をキャッチ！", x: ui.player.x, y: ui.player.y - 34, until: Date.now() + 1400 };
    ui.msg = "🦋 " + pick.icon + "『" + pick.name + "』を虫あみでキャッチ！（🌸花びら+2・🪵木+1・✨+" + pick.pts + "pt）";
    bumpRequest("gather");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function directPickBeach(itemObj, container, isStandalone) {
    if (itemObj) itemObj.pickedUntil = Date.now() + 10000;
    var isStar = itemObj && itemObj.kind === "starfrag";
    if (isStar) {
      isl.mats.star += 2;
      addPts(12);
      ui.msg = "⭐ 砂浜で『星のかけら』を拾った！（✨星粉+2・+12pt）";
    } else {
      isl.mats.wood += 1; isl.mats.petal += 1;
      addPts(8);
      ui.msg = "🐚 砂浜で『きれいな貝殻』を拾った！（🪵木+1・🌸花びら+1・+8pt）";
    }
    ui.actionFx = { icon: isStar ? "⭐" : "🐚", text: "ひろった！", x: ui.player.x, y: ui.player.y - 32, until: Date.now() + 1200 };
    bumpRequest("gather");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function directWaterFlowers(container, isStandalone) {
    isl.mats.petal += 2;
    addPts(8);
    ui.actionFx = { icon: "💧", text: "キラキラ水やり！", x: ui.player.x, y: ui.player.y - 32, until: Date.now() + 1200 };
    ui.msg = "🚿 お花畑に水をあげてキラキラ咲いた！（🌸花びら+2・✨+8pt）";
    bumpRequest("water");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function executeIslandHotspot(hs, container, isStandalone) {
    if (!hs) return false;
    if (hs.kind === "resident") { talkWithResident(hs.res, container, isStandalone); return true; }
    if (hs.kind === "tree") { shakeFruitTree(hs.treeIdx, container, isStandalone); return true; }
    if (hs.kind === "fish") { directCatchFish(container, isStandalone); return true; }
    if (hs.kind === "bug") { directCatchBug(hs.bug, container, isStandalone); return true; }
    if (hs.kind === "beach") { directPickBeach(hs.item, container, isStandalone); return true; }
    if (hs.kind === "flowerbed") { directWaterFlowers(container, isStandalone); return true; }
    if (hs.kind === "diy") { ui.tab = "diy"; se("cursor"); renderInto(container, isStandalone); return true; }
    if (hs.kind === "room") { ui.tab = "room"; se("cursor"); renderInto(container, isStandalone); return true; }
    if (hs.kind === "post") { if (SL.V16LoginGacha && SL.V16LoginGacha.openLoginModal) SL.V16LoginGacha.openLoginModal(); return true; }
    return false;
  }

  function triggerNearestAction(container, isStandalone) {
    var hs = ui.nearTarget;
    if (hs) return executeIslandHotspot(hs, container, isStandalone);
    if (ui.handTool === "water") { directWaterFlowers(container, isStandalone); return true; }
    ui.msg = "💡 住民・果樹・魚影・チョウ・貝殻・花壇・切り株の近くへ歩いて [A] を押そう！";
    se("cursor");
    renderInto(container, isStandalone);
    return false;
  }

  // ライブ島キャンバスの描画とアニメーション開始
  function startIslandCanvas(canvas, container, isStandalone) {
    stopIslandAnim();
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    animCanvas = canvas;
    activeIslandCtx = { container: container, isStandalone: isStandalone };
    bindIslandKeyboard();

    var W = canvas.width || 900;
    var H = canvas.height || 360;
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; }).slice(0, 6);
    var rankInfo = calcIslandRank();
    var skyTh = SKY_THEMES.find(function (x) { return x.id === isl.skyTheme; }) || SKY_THEMES[0];
    var curOut = findOutfit(isl.currentOutfit);

    // 住民の歩行ステートを初期化／継続
    if (!walkState || walkState.ids !== activeRes.map(function (r) { return r.id; }).join(",")) {
      walkState = {
        ids: activeRes.map(function (r) { return r.id; }).join(","),
        actors: activeRes.map(function (r, idx) {
          var baseX = 165 + idx * 108;
          return {
            res: r,
            x: baseX,
            y: 235 + (idx % 2) * 38,
            minX: Math.max(95, baseX - 55),
            maxX: Math.min(W - 95, baseX + 55),
            vx: (idx % 2 === 0 ? 1 : -1) * (0.28 + (idx % 3) * 0.08),
            phase: idx * 1.4
          };
        })
      };
    }

    function drawFrame(nowMs) {
      if (animCanvas !== canvas) return;
      var t = (nowMs || Date.now()) / 1000;
      animHotspots = [];

      // 1. 明るい空のグラデーション
      var sg = ctx.createLinearGradient(0, 0, 0, 128);
      sg.addColorStop(0, skyTh.sky0);
      sg.addColorStop(1, skyTh.sky1);
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, 128);

      // 星またはふわふわ雲
      if (skyTh.stars) {
        ctx.fillStyle = "#fef9c3";
        for (var si = 0; si < 28; si++) {
          var sx = ((si * 97) % (W - 20)) + 10;
          var sy = ((si * 43) % 90) + 10;
          ctx.globalAlpha = 0.5 + 0.45 * Math.sin(t * 2 + si);
          ctx.beginPath(); ctx.arc(sx, sy, (si % 3 === 0 ? 2.2 : 1.3), 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        for (var ci = 0; ci < 5; ci++) {
          var cx = ((ci * 210 + t * 8) % (W + 140)) - 70;
          var cy = 34 + (ci % 2) * 20;
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.arc(cx + 18, cy - 5, 22, 0, Math.PI * 2);
          ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. 水平線＆青い海（きらめき波つき）
      var seaG = ctx.createLinearGradient(0, 118, 0, 200);
      seaG.addColorStop(0, skyTh.sea0);
      seaG.addColorStop(1, skyTh.sea1);
      ctx.fillStyle = seaG;
      ctx.fillRect(0, 118, W, 86);

      // 遠くの島シルエット
      ctx.fillStyle = "rgba(56,142,168,0.45)";
      ctx.beginPath(); ctx.ellipse(760, 122, 58, 15, 0, Math.PI, Math.PI * 2); ctx.fill();

      // 波のきらめき＆魚影
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      for (var wi = 0; wi < 8; wi++) {
        var wx = ((wi * 125 + Math.sin(t + wi) * 16) % (W - 40)) + 20;
        var wy = 135 + (wi % 3) * 18;
        ctx.beginPath(); ctx.moveTo(wx - 14, wy); ctx.lineTo(wx + 14, wy); ctx.stroke();
      }
      // 桟橋横の魚影（タップで釣りへ！）
      var fishX = 765 + Math.sin(t * 1.4) * 14;
      var fishY = 166 + Math.cos(t * 1.8) * 4;
      ctx.fillStyle = "rgba(8,47,73,0.42)";
      ctx.beginPath(); ctx.ellipse(fishX, fishY, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath(); ctx.arc(fishX, fishY, 11 + (t * 12) % 10, 0, Math.PI * 2); ctx.stroke();
      animHotspots.push({ kind: "fish", x: fishX, y: fishY, r: 34 });

      // 3. 砂浜カーブ
      ctx.fillStyle = skyTh.sand;
      ctx.beginPath();
      ctx.moveTo(0, 185);
      ctx.quadraticCurveTo(W * 0.45, 168, W, 192);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 白波ライン
      ctx.strokeStyle = "rgba(255,255,255,0.78)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 185 + Math.sin(t * 2) * 2.5);
      ctx.quadraticCurveTo(W * 0.45, 168 + Math.sin(t * 2 + 1) * 2.5, W, 192 + Math.sin(t * 2 + 2) * 2.5);
      ctx.stroke();

      // 4. 桟橋＆リゾートコテージ（タップでマイルームへ）
      drawPierLodge(ctx, rankInfo.rank, 620, 134);
      animHotspots.push({ kind: "room", x: 620, y: 136, r: 54 });

      // 5. 鮮やかな芝生エリア＆三角模様（あつ森風テイスト）
      var gg = ctx.createLinearGradient(0, 200, 0, H);
      gg.addColorStop(0, skyTh.grass0);
      gg.addColorStop(1, skyTh.grass1);
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(0, 212);
      ctx.quadraticCurveTo(W * 0.35, 195, W * 0.72, 214);
      ctx.quadraticCurveTo(W * 0.88, 224, W, 208);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 芝生の三角アクセント模様
      ctx.fillStyle = "rgba(255,255,255,0.13)";
      for (var gx = 32; gx < W - 20; gx += 54) {
        for (var gy = 226; gy < H - 14; gy += 36) {
          var ox = gx + ((gy % 72 === 0) ? 22 : 0);
          ctx.beginPath();
          ctx.moveTo(ox, gy);
          ctx.lineTo(ox + 9, gy);
          ctx.lineTo(ox + 4.5, gy + 8);
          ctx.closePath();
          ctx.fill();
        }
      }

      // やわらかな小道
      ctx.strokeStyle = "#f2d6a2";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(120, 345);
      ctx.quadraticCurveTo(360, 275, 580, 210);
      ctx.stroke();

      // 6. キャンプテント・果樹・切り株DIY・ポスト
      drawCampTent(ctx, 118, 226, "#facc15", "#eab308");
      animHotspots.push({ kind: "room", x: 118, y: 226, r: 34 });

      // 赤いポスト（タップでログボ＆島マイル案内）
      ctx.fillStyle = "#78350f"; ctx.fillRect(166, 232, 4, 16);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(158, 220, 19, 13);
      ctx.fillStyle = "#fff"; ctx.fillRect(161, 224, 13, 3);
      animHotspots.push({ kind: "post", x: 167, y: 228, r: 22 });

      // 果樹2本（タップで木ゆすり収穫！）
      var shakeElapsed = Date.now() - (ui.treeShakeAt || 0);
      var shake0 = (shakeElapsed < 420 && ui.treeShakeIdx === 0) ? Math.sin(shakeElapsed * 0.08) * 6 : 0;
      var shake1 = (shakeElapsed < 420 && ui.treeShakeIdx === 1) ? Math.sin(shakeElapsed * 0.08) * 6 : 0;
      drawFruitTree(ctx, 74, 194, "#ef4444", shake0);
      drawFruitTree(ctx, 825, 222, "#fb923c", shake1);
      animHotspots.push({ kind: "tree", treeIdx: 0, x: 74, y: 194, r: 36 });
      animHotspots.push({ kind: "tree", treeIdx: 1, x: 825, y: 222, r: 36 });

      // 切り株のDIY作業台（タップでDIY工房へ）
      drawDiyStump(ctx, 452, 314);
      animHotspots.push({ kind: "diy", x: 452, y: 314, r: 32 });

      // 配置済み屋外家具から最大8個を芝生上へ表示
      var placedIcons = [];
      for (var gi = 0; gi < isl.outGrid.length && placedIcons.length < 8; gi++) {
        var fid = isl.outGrid[gi];
        if (!fid || fid === "f_apple_tree" || fid === "f_yellow_tent") continue;
        var fObj = findFurn(fid);
        if (fObj) placedIcons.push(fObj);
      }
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      placedIcons.forEach(function (fObj, idx) {
        var fx = 215 + idx * 78;
        var fy = 218 + (idx % 2) * 105;
        ctx.fillStyle = "rgba(255,255,255,0.42)";
        ctx.beginPath(); ctx.ellipse(fx, fy + 6, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(fObj.icon, fx, fy + 4);
      });

      // 6.5. お花畑・砂浜の貝殻＆星のかけら・飛び回るチョウ/ホタル
      var nowT = Date.now();
      // 芝生のお花畑（水やりスポット）
      ctx.font = "18px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🌷🌼🌸", 285, 326);
      animHotspots.push({ kind: "flowerbed", label: "💧 水やり [A]", x: 285, y: 318, r: 34 });
      // 砂浜の貝殻・星のかけら
      for (var bi = 0; bi < ui.beachItems.length; bi++) {
        var bit = ui.beachItems[bi];
        if (nowT < (bit.pickedUntil || 0)) continue;
        var bGlow = 0.65 + 0.35 * Math.sin(t * 3.5 + bi);
        ctx.globalAlpha = bGlow;
        ctx.font = "18px sans-serif";
        ctx.fillText(bit.icon, bit.x, bit.y + Math.sin(t * 2 + bi) * 2);
        ctx.globalAlpha = 1;
        animHotspots.push({ kind: "beach", item: bit, label: (bit.kind === "starfrag" ? "⭐ ひろう [A]" : "🐚 ひろう [A]"), x: bit.x, y: bit.y, r: 28 });
      }
      // 島を飛び回るチョウ・ホタル
      for (var bui = 0; bui < ui.islandBugs.length; bui++) {
        var bg = ui.islandBugs[bui];
        if (nowT < (bg.caughtUntil || 0)) continue;
        bg.x += bg.vx; bg.y += bg.vy + Math.sin(t * 4 + bui) * 0.35;
        if (bg.x < 120 || bg.x > W - 120) bg.vx *= -1;
        if (bg.y < 215 || bg.y > H - 30) bg.vy *= -1;
        ctx.font = "18px sans-serif";
        ctx.fillText(bg.icon, bg.x, bg.y);
        animHotspots.push({ kind: "bug", bug: bg, label: "🦋 とる [A]", x: bg.x, y: bg.y, r: 30 });
      }

      // 7. プレイヤーの自由歩行更新（キーボード／ボタン／タップ目標）
      var pl = ui.player;
      var spd = 3.1, dx = 0, dy = 0;
      if (islandKeys.left) dx -= 1;
      if (islandKeys.right) dx += 1;
      if (islandKeys.up) dy -= 1;
      if (islandKeys.down) dy += 1;
      if (dx !== 0 || dy !== 0) {
        var len = Math.hypot(dx, dy) || 1;
        pl.x += (dx / len) * spd; pl.y += (dy / len) * spd;
        if (dx !== 0) pl.dir = dx > 0 ? 1 : -1;
        pl.moving = true; pl.walkPhase += 0.28;
      } else if (pl.tx !== null && pl.ty !== null) {
        var tdx = pl.tx - pl.x, tdy = pl.ty - pl.y, dist = Math.hypot(tdx, tdy);
        if (dist <= 6) {
          pl.x = pl.tx; pl.y = pl.ty; pl.tx = null; pl.ty = null; pl.moving = false;
          if (pl.pendingObj) {
            var pObj = pl.pendingObj; pl.pendingObj = null;
            executeIslandHotspot(pObj, container, isStandalone);
            return;
          }
        } else {
          pl.x += (tdx / dist) * spd; pl.y += (tdy / dist) * spd;
          if (Math.abs(tdx) > 1) pl.dir = tdx > 0 ? 1 : -1;
          pl.moving = true; pl.walkPhase += 0.28;
          ctx.strokeStyle = "rgba(56,189,248,0.75)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(pl.tx, pl.ty, 7 + Math.sin(t * 8) * 2.5, 0, Math.PI * 2); ctx.stroke();
        }
      } else {
        pl.moving = false;
      }
      pl.x = Math.max(46, Math.min(W - 46, pl.x));
      pl.y = Math.max(182, Math.min(H - 22, pl.y));
      var pBob = pl.moving ? Math.abs(Math.sin(pl.walkPhase)) * -5.2 : Math.sin(t * 4.2) * 1.8;
      drawPlayerAvatar(ctx, curOut, pl.x, pl.y, pBob);
      var toolIconMap = { rod: "🎣", net: "🦋", water: "🚿" };
      if (toolIconMap[ui.handTool]) {
        ctx.font = "16px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(toolIconMap[ui.handTool], pl.x + (pl.dir >= 0 ? 18 : -18), pl.y - 6 + pBob);
      }

      walkState.actors.forEach(function (a) {
        a.x += a.vx;
        if (a.x < a.minX) { a.x = a.minX; a.vx = Math.abs(a.vx); }
        if (a.x > a.maxX) { a.x = a.maxX; a.vx = -Math.abs(a.vx); }
        var bob = Math.abs(Math.sin(t * 4.5 + a.phase)) * -4.2;
        drawCuteResident(ctx, a.res, a.x, a.y, 1.0, bob, a.vx >= 0 ? 1 : -1);
        animHotspots.push({ kind: "resident", res: a.res, x: a.x, y: a.y, r: 28 });
      });

      // 最寄りインタラクト対象の自動検出＆頭上ガイド吹き出し
      var bestHs = null, bestD = 76;
      for (var hi = 0; hi < animHotspots.length; hi++) {
        var cand = animHotspots[hi];
        var dd = Math.hypot(ui.player.x - cand.x, ui.player.y - cand.y);
        var lim = (cand.kind === "fish" || cand.kind === "room") ? 96 : 74;
        if (dd < lim && dd < bestD) { bestD = dd; bestHs = cand; }
      }
      ui.nearTarget = bestHs;
      if (bestHs) {
        var lbl = bestHs.label || (bestHs.kind === "resident" ? ("💬 " + bestHs.res.name + " [A]") : (bestHs.kind === "tree" ? "🍎 ゆする [A]" : (bestHs.kind === "fish" ? "🎣 つる [A]" : (bestHs.kind === "diy" ? "🔨 DIY [A]" : (bestHs.kind === "room" ? "🏠 お部屋 [A]" : "📮 ポスト [A]")))));
        ctx.save();
        ctx.font = "bold 11.5px sans-serif"; ctx.textAlign = "center";
        var tw = Math.max(76, lbl.length * 10 + 16);
        var bx = Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, bestHs.x));
        var by = Math.max(24, bestHs.y - 36);
        ctx.fillStyle = "rgba(15,23,42,0.88)";
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - tw / 2, by - 14, tw, 22, 10) : ctx.fillRect(bx - tw / 2, by - 14, tw, 22); ctx.fill();
        ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#fef08a"; ctx.fillText(lbl, bx, by + 1);
        ctx.restore();
      }
      if (ui.actionFx && Date.now() < ui.actionFx.until) {
        ctx.save();
        ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#fef08a";
        ctx.fillText(ui.actionFx.icon + " " + ui.actionFx.text, ui.actionFx.x, ui.actionFx.y);
        ctx.restore();
      }
      var actMainBtn = container.querySelector("#v16-act-nearest");
      if (actMainBtn) {
        var bTxt = bestHs ? ("✨ " + (bestHs.label || "しらべる").replace(" [A]", "")) : "✨ まわりをしらべる (A)";
        if (actMainBtn.textContent !== bTxt) actMainBtn.textContent = bTxt;
      }

      if (typeof requestAnimationFrame === "function") {
        animRaf = requestAnimationFrame(drawFrame);
      }
    }

    drawFrame(Date.now());

    // キャンバス上のタップ判定（近ければ即実行／遠ければ歩いて実行／地面タップで自由歩行）
    canvas.onclick = function (ev) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H };
      var cx = ((ev.clientX || 0) - rect.left) * (W / Math.max(1, rect.width || W));
      var cy = ((ev.clientY || 0) - rect.top) * (H / Math.max(1, rect.height || H));
      for (var i = animHotspots.length - 1; i >= 0; i--) {
        var hs = animHotspots[i];
        var dx = cx - hs.x, dy = cy - hs.y;
        if (dx * dx + dy * dy <= hs.r * hs.r) {
          var dist = Math.hypot(ui.player.x - hs.x, ui.player.y - hs.y);
          if (dist <= 95) {
            executeIslandHotspot(hs, container, isStandalone);
          } else {
            ui.player.tx = Math.max(46, Math.min(W - 46, hs.x));
            ui.player.ty = Math.max(182, Math.min(H - 22, hs.y + 16));
            ui.player.pendingObj = hs;
          }
          return;
        }
      }
      ui.player.tx = Math.max(46, Math.min(W - 46, cx));
      ui.player.ty = Math.max(182, Math.min(H - 22, cy));
      ui.player.pendingObj = null;
    };
  }

  function talkWithResident(r, container, isStandalone) {
    if (!r) return;
    var line = r.lines[Math.floor(Math.random() * r.lines.length)];
    var giftNote = "";
    bumpRequest("talk");
    if (!isl.talkedToday[r.id]) {
      isl.talkedToday[r.id] = true;
      isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
      addPts(10);
      se("spark");
    } else {
      se("cursor");
    }
    // 1日1回、住民から突然のプレゼントイベント！
    if (!isl.giftFromResToday[r.id]) {
      isl.giftFromResToday[r.id] = true;
      line = r.giftLine || line;
      var roll = Math.random();
      if (roll < 0.34) { isl.sweets += 1; giftNote = "🎁 突然のプレゼント！🍰 スイーツ×1 をもらったよ！"; }
      else if (roll < 0.68) { isl.mats.wood += 2; isl.mats.petal += 2; giftNote = "🎁 突然のプレゼント！🪵木+2・🌸花びら+2 をもらったよ！"; }
      else { isl.mats.star += 1; addGems(1); giftNote = "🎁 突然のプレゼント！✨星粉+1・💎星のかけら+1 をもらったよ！"; }
      se("fanfare");
    }
    ui.speech = { res: r, text: line, giftNote: giftNote };
    ui.msg = r.icon + r.name + "とおしゃべりしたよ！（❤️なかよしLv." + (isl.hearts[r.id] || 1) + "）";
    saveIsland();
    renderInto(container, isStandalone);
  }

  function shakeFruitTree(treeIdx, container, isStandalone) {
    ui.treeShakeAt = Date.now();
    ui.treeShakeIdx = treeIdx;
    isl.treeShakesToday = (isl.treeShakesToday || 0) + 1;
    isl.mats.wood += 2;
    var gotSweet = (isl.treeShakesToday % 2 === 1);
    if (gotSweet) isl.sweets += 1;
    else isl.mats.petal += 2;
    bumpRequest("gather");
    addPts(8);
    ui.msg = gotSweet
      ? "🍎 木をゆすってフルーツ収穫！🪵もくざい+2・🍰スイーツ+1・✨+8pt！"
      : "🍑 木をゆすって素材ゲット！🪵もくざい+2・🌸はなびら+2・✨+8pt！";
    saveIsland();
    se("spark");
    renderInto(container, isStandalone);
  }

  function renderInto(container, isStandalone) {
    loadIsland();
    ensureStyles();
    stopIslandAnim();
    if (!container) return;

    var curOut = findOutfit(isl.currentOutfit);
    var pkPts = (SL.V14StudyPark && SL.V14StudyPark.getData) ? (SL.V14StudyPark.getData().points || 0) : 0;
    var gems = (SL.V16LoginGacha && SL.V16LoginGacha.getData) ? (SL.V16LoginGacha.getData().gems || 0) : 0;
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; });
    var rankInfo = calcIslandRank();

    var avatarChip =
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '  <div style="width:42px;height:42px;border-radius:50%;background:' + curOut.bg + ';display:flex;align-items:center;justify-content:center;font-size:22px;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.18);">' + curOut.face + '</div>' +
      '  <div><div style="font-weight:900;font-size:15px;">🏝️ ' + esc(isl.islandName) + ' ' + curOut.icon + ' <span style="font-size:11.5px;background:rgba(255,255,255,.24);padding:2px 8px;border-radius:999px;">' + "★".repeat(rankInfo.rank) + ' ' + esc(rankInfo.label) + '</span></div>' +
      '  <div style="font-size:11px;opacity:.96;">コーデ：' + esc(curOut.name) + ' ／ 住民：' + activeRes.length + '人</div></div>' +
      '</div>';

    var statusPills =
      '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;align-items:center;">' +
      '  <span class="v16-isl-pill">✨ ' + pkPts + ' pt</span>' +
      '  <span class="v16-isl-pill">💎 かけら:' + gems + '</span>' +
      '  <span class="v16-isl-pill">🪵 木:' + isl.mats.wood + ' 🌸 花:' + isl.mats.petal + ' ✨ 星粉:' + isl.mats.star + '</span>' +
      '  <span class="v16-isl-pill">🍰 スイーツ:' + isl.sweets + ' 🌷 レア種:' + isl.rareSeeds + '</span>' +
      '  <button type="button" id="v16-isl-hint" class="v16-isl-btn sec" style="padding:3px 10px;">💡 ガイド(' + ((ui.hintStep % 4) + 1) + '/4)</button>' +
      '  <button type="button" id="v16-isl-gacha" class="v16-isl-btn" style="padding:3px 10px;">💎 星ガチャへ</button>' +
      '</div>';

    var tabs = [
      { id: "out", lbl: "🏝️ そとの島" },
      { id: "room", lbl: "🏨 リゾート客室＆お部屋" },
      { id: "residents", lbl: "🐾 どうぶつ住民(" + activeRes.length + ")" },
      { id: "play", lbl: "🎣 つり・むし・花" },
      { id: "diy", lbl: "🔨 DIY＆きせかえ" },
      { id: "dex", lbl: "📖 ずかん" }
    ];
    var tabHtml = tabs.map(function (t) {
      return '<button type="button" class="v16-isl-tab' + (ui.tab === t.id ? ' active' : '') + '" data-itab="' + t.id + '">' + t.lbl + '</button>';
    }).join("");

    // クリーム吹き出し（住民会話・突然のプレゼント演出）
    var speechHtml = "";
    if (ui.speech && ui.speech.res) {
      var sr = ui.speech.res;
      speechHtml =
        '<div id="v16-speech-box" class="v16-cream-bubble">' +
        '  <div class="v16-cream-tag" style="background:' + (sr.shirt || "#10b981") + ';">' + sr.icon + ' ' + esc(sr.name) + '（❤️Lv.' + (isl.hearts[sr.id] || 1) + '）</div>' +
        '  <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
        '    <div style="width:52px;height:52px;border-radius:50%;background:' + sr.color + ';border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:28px;flex:0 0 auto;">' + sr.icon + '</div>' +
        '    <div style="flex:1;min-width:190px;font-size:14px;font-weight:800;line-height:1.6;">' +
        '      <div>「' + esc(ui.speech.text) + '」</div>' +
        (ui.speech.giftNote ? '<div style="margin-top:4px;color:#be123c;font-size:13px;">' + esc(ui.speech.giftNote) + '</div>' : '') +
        '    </div>' +
        '    <button type="button" id="v16-speech-close" class="v16-isl-btn mint">✨ ありがとう！</button>' +
        '  </div>' +
        '</div>';
    }

    // DIY完成「〇〇が できた！」掲げ演出バナー
    var diyBannerHtml = "";
    if (ui.diyBanner) {
      diyBannerHtml =
        '<div id="v16-diy-banner" class="v16-diy-banner">' +
        '  <div style="font-size:34px;line-height:1.1;">🙌 ' + ui.diyBanner.icon + ' ✨</div>' +
        '  <div style="font-size:16px;font-weight:900;color:#0284c7;margin-top:4px;">『' + esc(ui.diyBanner.name) + '』が できた！</div>' +
        '  <div style="font-size:12px;color:#78350f;margin-top:2px;">パレット・きせかえに即時追加されたよ！</div>' +
        '</div>';
    }

    var mainHtml = "";

    // --- 1 & 2. そとの島 / リゾート客室＆マイルーム ---
    if (ui.tab === "out" || ui.tab === "room") {
      var isOut = ui.tab === "out";
      var grid = isOut ? isl.outGrid : isl.roomGrid;
      var themes = isOut ? SKY_THEMES : ROOM_THEMES;
      var curThId = isOut ? isl.skyTheme : isl.roomTheme;
      var curTh = themes.find(function (x) { return x.id === curThId; }) || themes[0];
      var areaItems = CATALOG.filter(function (c) { return c.area === (isOut ? "out" : "room"); });
      if (!areaItems.some(function (c) { return c.id === ui.selectedFurn; })) ui.selectedFurn = areaItems[0].id;

      // 島マイル（きょうの日替わり目標）
      var mileHtml = "";
      if (isOut) {
        var mCards = DAILY_MILES.map(function (m) {
          var prog = isl.mileProgress[m.kind] || 0;
          var claimed = !!isl.mileClaimed[m.id];
          var ready = prog >= m.goal && !claimed;
          return '<div class="v16-mile-card' + (ready ? ' done' : '') + '">' +
            '<div style="font-weight:800;">' + m.icon + ' ' + esc(m.title) + '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
            '  <span style="color:#475569;">' + Math.min(prog, m.goal) + '/' + m.goal + '（✨' + m.pts + 'pt・💎' + m.gems + '）</span>' +
            (claimed
              ? '<span style="color:#16a34a;font-weight:900;">✅済</span>'
              : (ready ? '<button type="button" class="v16-isl-btn sun" style="padding:2px 8px;font-size:11px;" data-mile="' + m.id + '">🎁 受取</button>' : '')) +
            '</div></div>';
        }).join("");
        mileHtml =
          '<div class="v16-isl-card" style="padding:10px 12px;">' +
          '  <div style="font-weight:900;color:#0f766e;font-size:13px;">🎫 きょうの島マイル（達成で✨pt＆💎星のかけら！）</div>' +
          '  <div class="v16-mile-grid">' + mCards + '</div>' +
          '</div>';
      }

      // ライブ島ビュー（そとの島タブ上部に表示）
      var liveSceneHtml = "";
      if (isOut) {
        liveSceneHtml =
          '<div class="v16-isl-canvas-wrap">' +
          '  <canvas id="v16-island-canvas" class="v16-isl-canvas" width="900" height="360"></canvas>' +
          '  <div class="v16-isl-float-bar">' +
          '    <span class="v16-isl-rank-badge">🌟 島ひょうばん ' + "★".repeat(rankInfo.rank) + '（' + esc(rankInfo.label) + '）</span>' +
          '    <span class="v16-isl-rank-badge" style="border-color:#38bdf8;color:#0369a1;">🚶 地面タップ / 矢印・WASDで自由に歩ける！ [A/Space]で直接アクション</span>' +
          '  </div>' +
          '</div>' +
          '<div class="v16-isl-quick-acts" style="align-items:center;">' +
          '  <div style="display:inline-flex;gap:3px;align-items:center;background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:10px;padding:3px 6px;">' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 7px;" data-iwalk="left">◀</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 7px;" data-iwalk="up">▲</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 7px;" data-iwalk="down">▼</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 7px;" data-iwalk="right">▶</button>' +
          '  </div>' +
          '  <button type="button" id="v16-act-nearest" class="v16-isl-btn sun">✨ まわりをしらべる (A)</button>' +
          '  <div style="display:inline-flex;gap:3px;flex-wrap:wrap;">' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "auto" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="auto">✋てぶら</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "rod" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="rod">🎣つりざお</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "net" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="net">🦋むしあみ</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "water" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="water">🚿じょうろ</button>' +
          '  </div>' +
          '  <button type="button" id="v16-toggle-grid" class="v16-isl-btn sec">' + (ui.showEditGrid ? '▲ 模様替えマスをたたむ' : '▼ 島を模様替えする') + '</button>' +
          '</div>';
      }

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
        return '<button type="button" data-ifurn="' + c.id + '" class="v16-isl-btn ' + (sel ? "" : "sec") + '" style="font-size:11.5px;padding:4px 9px;">' +
          c.icon + ' ' + esc(c.name) + (owned ? "" : " (" + c.cost + "pt)") + '</button>';
      }).join(" ");

      var themeHtml = themes.map(function (t) {
        return '<button type="button" data-ith="' + t.id + '" class="v16-isl-btn ' + (curThId === t.id ? "mint" : "sec") + '" style="font-size:11px;padding:4px 8px;">' + esc(t.name) + '</button>';
      }).join(" ");

      var editorHtml = (!isOut || ui.showEditGrid)
        ? ('<div class="v16-isl-card">' +
           '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
           '    <div style="display:flex;gap:5px;flex-wrap:wrap;">' +
           '      <button type="button" data-itool="place" class="v16-isl-btn ' + (ui.tool === "place" ? "" : "sec") + '">🎀 かざる／話す</button>' +
           (isOut ? '<button type="button" data-itool="water" class="v16-isl-btn ' + (ui.tool === "water" ? "mint" : "sec") + '">💧 水やり・収穫</button>' : '') +
           '      <button type="button" data-itool="erase" class="v16-isl-btn ' + (ui.tool === "erase" ? "" : "sec") + '">🧹 しまう</button>' +
           '    </div>' +
           '    <div style="display:flex;gap:4px;flex-wrap:wrap;">' + themeHtml + '</div>' +
           '  </div>' +
           '  <div class="' + (isOut ? "v16-isl-grid-out" : "v16-isl-grid-room") + '" style="background:' + curTh.bg + ';">' + cellsHtml + '</div>' +
           '  <div style="margin-top:10px;font-size:12px;font-weight:800;color:#0f766e;">🛋️ コーディネートパレット（未所持はスターptで解放・DIYやガチャでも入手！）</div>' +
           '  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">' + palHtml + '</div>' +
           '</div>')
        : '';

      mainHtml = liveSceneHtml + speechHtml + mileHtml + editorHtml;
    }

    // --- 3. どうぶつ住民 ---
    else if (ui.tab === "residents") {
      var rRows = RESIDENTS.map(function (r) {
        var unlocked = !!isl.unlockedRes[r.id];
        var lv = isl.hearts[r.id] || 0;
        var prog = isl.reqProgress[r.id] || 0;
        var done = !!isl.reqDoneToday[r.id];
        return '<div class="v16-res-card" style="background:' + (unlocked ? "#fff" : "#f8fafc") + ';opacity:' + (unlocked ? "1" : ".72") + ';">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '  <div style="width:46px;height:46px;border-radius:50%;background:' + r.color + ';display:flex;align-items:center;justify-content:center;font-size:25px;border:2px solid #fff;">' + r.icon + '</div>' +
          '  <div>' +
          '    <div style="font-weight:900;font-size:14px;">' + esc(r.name) + '（' + esc(r.type) + '）' + (unlocked ? ' <span style="color:#e11d48;font-size:12px;">❤️Lv.' + lv + '</span>' : '') + '</div>' +
          '    <div style="font-size:11.5px;color:#475569;">' + (unlocked ? ('おねがい：' + esc(r.request.text) + '（' + (done ? '✅達成済！' : (prog + '/' + r.request.goal)) + '）') : (r.gachaOnly ? '✨ 星ガチャで招待できる特別な住民！' : ('招待コスト：✨' + r.costPts + ' pt'))) + '</div>' +
          '  </div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          (unlocked
            ? '<button type="button" class="v16-isl-btn mint" data-rtalk="' + r.id + '">💬 はなす</button><button type="button" class="v16-isl-btn" data-rgift="' + r.id + '">🍰 スイーツ贈る</button>'
            : (r.gachaOnly ? '<button type="button" class="v16-isl-btn" data-rgacha="1">💎 ガチャへ</button>' : '<button type="button" class="v16-isl-btn sun" data-rinv="' + r.id + '">💌 島に招待(' + r.costPts + 'pt)</button>')) +
          '</div></div>';
      }).join("");
      mainHtml = speechHtml + '<div class="v16-isl-card"><div style="font-weight:900;color:#0f766e;margin-bottom:8px;">🐾 どうぶつ住民と仲良くなろう！（毎日話しかけると突然のプレゼントがもらえることも！）</div>' + rRows + '</div>';
    }

    // --- 4. あそび（星つり・ちょうちょ・お花交配） ---
    else if (ui.tab === "play") {
      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="font-weight:900;color:#0369a1;font-size:15px;">🎣 桟橋のきらきら星つり（緑ゾーンでストップ！）</div>' +
        '  <div class="v16-fish-bar"><div class="v16-fish-zone"></div><div id="v16-fish-mark" class="v16-fish-mark" style="left:' + ui.fishPos + '%;">🐠</div></div>' +
        '  <div style="text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '    <button type="button" id="v16-fish-btn" class="v16-isl-btn mint">' + (ui.fishRunning ? '🎯 いま釣る！' : '🎣 釣りざおを投げる！') + '</button>' +
        '  </div>' +
        '</div>' +
        '<div class="v16-isl-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' +
        '  <div style="padding:10px;border-radius:14px;background:#fdf2f8;border:1.5px solid #f9a8d4;text-align:center;">' +
        '    <div style="font-size:32px;">🦋🌸🪲</div>' +
        '    <div style="font-weight:800;margin:4px 0;">むしとり＆DIY素材あつめ</div>' +
        '    <div style="font-size:11.5px;color:#64748b;margin-bottom:8px;">お花畑や森でちょうちょ・カブトとDIY素材を見つけよう！</div>' +
        '    <button type="button" id="v16-bug-btn" class="v16-isl-btn">🦋 虫あみをふる！</button>' +
        '  </div>' +
        '  <div style="padding:10px;border-radius:14px;background:#ecfdf5;border:1.5px solid #6ee7b7;text-align:center;">' +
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
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:#fff;border:1.5px solid #bbf7d0;margin-bottom:6px;">' +
          '<div><strong>' + rc.icon + ' ' + esc(rc.name) + '</strong> <span style="font-size:11px;color:#64748b;">（🪵木' + rc.need.wood + '・🌸花' + rc.need.petal + '・✨星粉' + rc.need.star + '）</span></div>' +
          '<button type="button" class="v16-isl-btn ' + (can && !owned ? "mint" : "sec") + '" data-diy="' + rc.id + '"' + (owned ? " disabled" : "") + '>' + (owned ? "✅ 作成済" : "🔨 DIYする！") + '</button>' +
        '</div>';
      }).join("");

      var outRows = OUTFITS.map(function (o) {
        var owned = !!isl.ownedOutfits[o.id];
        var wearing = isl.currentOutfit === o.id;
        return '<div style="padding:10px;border-radius:14px;border:2px solid ' + (wearing ? "#10b981" : "#e2e8f0") + ';background:#fff;text-align:center;opacity:' + (owned ? "1" : ".55") + ';">' +
          '<div style="width:44px;height:44px;margin:0 auto;border-radius:50%;background:' + o.bg + ';display:flex;align-items:center;justify-content:center;font-size:22px;">' + o.face + '</div>' +
          '<div style="font-size:12px;font-weight:800;margin-top:4px;">' + o.icon + ' ' + esc(o.name) + '</div>' +
          '<button type="button" class="v16-isl-btn ' + (wearing ? "mint" : (owned ? "" : "sec")) + '" style="margin-top:6px;width:100%;" data-wear="' + o.id + '"' + (!owned || wearing ? " disabled" : "") + '>' + (wearing ? "✨ 着用中" : (owned ? "👗 着替える" : "🔒 ガチャ/DIY")) + '</button>' +
        '</div>';
      }).join("");

      mainHtml =
        diyBannerHtml +
        '<div class="v16-isl-card"><div style="font-weight:900;color:#0f766e;margin-bottom:8px;">🔨 切り株DIYクラフト工房（素材で無料手作り！累計 ' + (isl.diyCount || 0) + ' 回）</div>' + diyRows + '</div>' +
        '<div class="v16-isl-card"><div style="font-weight:900;color:#be185d;margin-bottom:8px;">👗 おしゃれアバターきせかえ</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:8px;">' + outRows + '</div></div>';
    }

    // --- 6. ずかん ---
    else if (ui.tab === "dex") {
      var cFound = Object.keys(isl.dexCritters || {}).length;
      var fOwned = Object.keys(isl.ownedFurn || {}).length;
      var cCards = CRITTERS.map(function (c) {
        var cnt = isl.dexCritters[c.id] || 0;
        return '<div style="padding:8px;border-radius:12px;border:1.5px solid #bae6fd;background:#fff;text-align:center;opacity:' + (cnt ? "1" : ".48") + ';">' +
          '<div style="font-size:24px;">' + (cnt ? c.icon : "❓") + '</div>' +
          '<div style="font-size:11.5px;font-weight:800;">' + esc(cnt ? c.name : "未発見") + '</div>' +
          '<div style="font-size:10px;color:#64748b;">' + (cnt ? (cnt + "匹発見") : (c.kind === "fish" ? "🎣 星つり" : "🦋 虫あみ")) + '</div>' +
        '</div>';
      }).join("");
      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="font-weight:900;color:#0f766e;margin-bottom:8px;">📖 いきもの図鑑（' + cFound + ' / ' + CRITTERS.length + '） ／ 家具コレクション（' + fOwned + ' / ' + CATALOG.length + '）</div>' +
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
        '<div class="v16-isl-card" style="background:linear-gradient(135deg,#0ea5e9,#10b981 55%,#f59e0b);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        avatarChip +
        '<button type="button" id="v16-isl-expand" class="v16-isl-btn sec">🖥️ ひろい画面で遊ぶ</button>' +
        '</div>' +
        '<div class="v16-isl-tabs" style="border-radius:12px;margin-bottom:8px;">' + tabHtml + '</div>' +
        bodyInner;
    }

    // ライブ島キャンバス起動
    if (ui.tab === "out") {
      var cv = container.querySelector("#v16-island-canvas");
      if (cv) startIslandCanvas(cv, container, isStandalone);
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

    var spClose = container.querySelector("#v16-speech-close");
    if (spClose) spClose.addEventListener("click", function () { ui.speech = null; se("cursor"); renderInto(container, isStandalone); });

    // あつ森風・直接アクション＆移動パッド＆どうぐ持ち替え
    var actNear = container.querySelector("#v16-act-nearest");
    if (actNear) actNear.addEventListener("click", function () { triggerNearestAction(container, isStandalone); });
    container.querySelectorAll("[data-htool]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.handTool = b.getAttribute("data-htool") || "auto";
        se("cursor"); renderInto(container, isStandalone);
      });
    });
    container.querySelectorAll("[data-iwalk]").forEach(function (b) {
      var dir = b.getAttribute("data-iwalk");
      var onDown = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); islandKeys[dir] = true; ui.player.tx = null; };
      var onUp = function () { islandKeys[dir] = false; };
      b.addEventListener("pointerdown", onDown);
      b.addEventListener("pointerup", onUp);
      b.addEventListener("pointerleave", onUp);
      b.addEventListener("pointercancel", onUp);
      b.addEventListener("click", function () {
        var step = 28;
        if (dir === "left") { ui.player.x = Math.max(46, ui.player.x - step); ui.player.dir = -1; }
        else if (dir === "right") { ui.player.x = Math.min(854, ui.player.x + step); ui.player.dir = 1; }
        else if (dir === "up") ui.player.y = Math.max(182, ui.player.y - step);
        else if (dir === "down") ui.player.y = Math.min(338, ui.player.y + step);
      });
    });
    var actShake = container.querySelector("#v16-act-shake");
    if (actShake) actShake.addEventListener("click", function () { shakeFruitTree((isl.treeShakesToday || 0) % 2, container, isStandalone); });
    var actTalk = container.querySelector("#v16-act-talk");
    if (actTalk) actTalk.addEventListener("click", function () {
      var pickR = activeRes[Math.floor(Math.random() * activeRes.length)] || RESIDENTS[0];
      talkWithResident(pickR, container, isStandalone);
    });
    var actDiy = container.querySelector("#v16-act-diy");
    if (actDiy) actDiy.addEventListener("click", function () { ui.tab = "diy"; se("cursor"); renderInto(container, isStandalone); });
    var actFish = container.querySelector("#v16-act-fish");
    if (actFish) actFish.addEventListener("click", function () { ui.tab = "play"; se("cursor"); renderInto(container, isStandalone); });
    var togGrid = container.querySelector("#v16-toggle-grid");
    if (togGrid) togGrid.addEventListener("click", function () { ui.showEditGrid = !ui.showEditGrid; se("cursor"); renderInto(container, isStandalone); });

    // 島マイル報酬受取
    container.querySelectorAll("[data-mile]").forEach(function (b) {
      b.addEventListener("click", function () {
        var mid = b.getAttribute("data-mile");
        var m = DAILY_MILES.find(function (x) { return x.id === mid; });
        if (!m || isl.mileClaimed[mid]) return;
        if ((isl.mileProgress[m.kind] || 0) < m.goal) return;
        isl.mileClaimed[mid] = true;
        addPts(m.pts);
        addGems(m.gems);
        ui.msg = "🎫 島マイル達成『" + m.title + "』！✨+" + m.pts + "pt ＆ 💎星のかけら+" + m.gems + " ゲット！";
        saveIsland(); se("fanfare"); renderInto(container, isStandalone);
      });
    });

    var hintB = container.querySelector("#v16-isl-hint");
    if (hintB) hintB.addEventListener("click", function () {
      ui.hintStep++;
      var tips = [
        "💡 ヒント1/4：島の上を歩く住民をタップしておしゃべりしよう！1日1回「突然のプレゼント」がもらえるよ！",
        "💡 ヒント2/4：リンゴの木をゆすったり、桟橋で星つりをするとDIY素材と『きょうの島マイル』がどんどん貯まるよ！",
        "💡 ヒント3/4：切り株DIY工房で家具を手作りして島やお部屋に飾ると『島ひょうばん（★1→★5）』がアップ！桟橋のコテージがリゾートホテルへ進化するよ！",
        "💡 ヒント4/4：💎星のかけらが5個貯まったら『星ガチャ』へ！特別な住民や豪華な家具を島に迎えよう！"
      ];
      ui.msg = tips[(ui.hintStep - 1) % tips.length];
      se("spark"); renderInto(container, isStandalone);
    });

    container.querySelectorAll("[data-itab]").forEach(function (b) {
      b.addEventListener("click", function () {
        stopFishTimer();
        ui.diyBanner = null;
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
            ui.msg = "スターポイントが" + item.cost + "pt足りません！木ゆすり・星つり・島マイル・ガチャでも集まるよ！";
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

    // 住民タブアクション
    container.querySelectorAll("[data-rtalk]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rtalk"); });
        talkWithResident(r, container, isStandalone);
      });
    });
    container.querySelectorAll("[data-rgift]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rgift"); });
        if (!r) return;
        if (isl.sweets < 1) { ui.msg = "🍰 スイーツがありません！木ゆすり収穫やログボ・ガチャで手に入れよう！"; se("wrong"); renderInto(container, isStandalone); return; }
        isl.sweets -= 1;
        isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
        isl.mats.star += 1;
        ui.speech = { res: r, text: "わぁっ！大好きなスイーツありがとう！お返しに✨星粉をどうぞ！", giftNote: "❤️なかよしLv." + isl.hearts[r.id] + " ／ ✨星粉+1！" };
        ui.msg = "🎁 " + r.icon + r.name + "にスイーツをプレゼント！（❤️Lv." + isl.hearts[r.id] + "）";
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
          ? fishes[Math.min(fishes.length - 1, Math.floor(Math.random() * 4) + 3)]
          : fishes[Math.floor(Math.random() * 3)];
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

    // DIY＆きせかえ（「〇〇が できた！」掲げ演出付き）
    container.querySelectorAll("[data-diy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var rc = DIY_RECIPES.find(function (x) { return x.id === b.getAttribute("data-diy"); });
        if (!rc) return;
        if (isl.mats.wood < rc.need.wood || isl.mats.petal < rc.need.petal || isl.mats.star < rc.need.star) {
          ui.msg = "素材が足りません！木ゆすり・星つり・虫あみ・水やりで集めよう！"; se("wrong"); renderInto(container, isStandalone); return;
        }
        isl.mats.wood -= rc.need.wood; isl.mats.petal -= rc.need.petal; isl.mats.star -= rc.need.star;
        if (rc.outfitId) isl.ownedOutfits[rc.outfitId] = true;
        else isl.ownedFurn[rc.outId] = true;
        isl.diyCount = (isl.diyCount || 0) + 1;
        ui.diyBanner = { icon: rc.icon, name: rc.name };
        ui.msg = "🔨✨ DIY完成！『" + rc.icon + " " + rc.name + "』が できた！";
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
    clearIslandKeys();
    activeIslandCtx = null;
    stopFishTimer();
    stopIslandAnim();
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
      b.style.cssText = "border-color:#86efac;color:#dcfce7;background:linear-gradient(135deg,rgba(14,165,233,.32),rgba(16,185,129,.32));";
      b.textContent = "🏝️ ほしぞらアイランド（リゾート島＆DIY）";
      b.addEventListener("click", function () { open("out"); });
      titleMini.parentElement.insertBefore(b, titleMini);
    }
    var topMini = document.getElementById("btn-top-minigames");
    if (topMini && topMini.parentElement && !document.getElementById("btn-top-island")) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.id = "btn-top-island";
      tb.className = "top-btn";
      tb.style.cssText = "background:linear-gradient(135deg,#0ea5e9,#10b981);color:#fff;border-color:#fde68a;";
      tb.textContent = "🏝️ アイランド";
      tb.addEventListener("click", function () { open("out"); });
      topMini.parentElement.insertBefore(tb, topMini);
    }
  }

  // ミニゲーム広場の「星のお庭づくり(garden)」枠へそのまま登録（既存互換）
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
    _ver: 3,
    getUiState: function () { return ui; },
    triggerNearestAction: triggerNearestAction,
    RESIDENTS: RESIDENTS,
    CATALOG: CATALOG,
    OUTFITS: OUTFITS,
    DIY_RECIPES: DIY_RECIPES,
    DAILY_MILES: DAILY_MILES,
    calcIslandRank: calcIslandRank,
    getData: function () { return loadIsland(); },
    grantReward: grantReward,
    open: open,
    close: close
  };
})();
/* V16_ANIMAL_ISLAND_END */
