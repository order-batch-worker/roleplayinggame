/* V16_ANIMAL_ISLAND_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16Island && SL.V16Island._ver === 5) return;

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
      lines: ["マイハウスの客室コーデ、すっごく楽しみだにゃ！", "きょうのコーデ、すごく似合ってるよ🎀", "桟橋から見える海って、ずっと眺めていられるね〜"],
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
      request: { text: "家具を3つ飾って模様替えを楽しもう！", kind: "place", goal: 3, rewardGems: 5, rewardPts: 50 } },
    { id: "cobalt", icon: "🐬", name: "コバルト", type: "星イルカ", color: "#bae6fd", fur: "#7dd3fc", ear: "#0284c7", shirt: "#0ea5e9", cheek: "#fda4af", shape: "dolphin", starter: false, costPts: 150, reqStage: 5, fav: "化石発掘",
      lines: ["星うみの向こうから泳いできたよ！本編ステージ5突破おめでとう！", "スコップで古代の化石を掘り当ててミュージアムに飾ろう⛏️", "キミの冒険のうわさ、海の仲間にも広まってるよ🌊"],
      giftLine: "キミの冒険パワーに感動したよ！海で見つけた宝物をどうぞ！",
      request: { text: "スコップで化石・星石を1回発掘しよう！", kind: "dig", goal: 1, rewardGems: 4, rewardPts: 45 } },
    { id: "aurora", icon: "🦢", name: "オーロラ", type: "星白鳥", color: "#ede9fe", fur: "#ffffff", ear: "#8b5cf6", shirt: "#6366f1", cheek: "#fbcfe8", shape: "swan", starter: false, costPts: 200, reqStage: 10, fav: "星空クイズ",
      lines: ["ステージ10到達の輝きに導かれて舞い降りたわ✨", "学びのクイズ石碑に挑戦すると、島にも流れ星が降るそうよ🌠", "本編の旅も島づくりも、美しいハーモニーを奏でましょう♪"],
      giftLine: "努力を重ねるあなたへ、オーロラの祝福を贈るわ✨",
      request: { text: "学びのクイズ石碑に1問正解しよう！", kind: "quiz", goal: 1, rewardGems: 5, rewardPts: 55 } }
  ];

  // 屋外・マイハウス家具＆お花カタログ（既存30種完全維持＋キャンプ＆リゾート系9種追加＝39種）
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
    // マイハウス＆リゾート客室家具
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
    { id: "r_music_box", area: "room", icon: "🎵", name: "星くずオルゴール", cost: 95 },
    { id: "f_study_desk", area: "out", icon: "📚", name: "ほしぞら探究デスク", tag: "study", cost: 90 },
    { id: "f_fossil_pedestal", area: "out", icon: "🦴", name: "化石展示モニュメント", tag: "museum", reqStage: 3, cost: 130 },
    { id: "f_star_observatory", area: "out", icon: "🌠", name: "星渡り大天文台", tag: "study", reqStage: 8, cost: 240 },
    { id: "f_victory_arch", area: "out", icon: "🏆", name: "勇者の凱旋ゲート", tag: "rpg", reqStage: 12, cost: 280 },
    { id: "f_aurora_pillar", area: "out", icon: "🌌", name: "オーロラ光の柱", tag: "rpg", reqStage: 16, cost: 340 },
    { id: "r_study_globe", area: "room", icon: "🌍", name: "ほしぞら地球儀", tag: "study", cost: 85 },
    { id: "r_craft_shelf", area: "room", icon: "🧰", name: "星職人クラフト棚", tag: "craft", cost: 100 },
    { id: "r_trophy_case", area: "room", icon: "🏅", name: "学びのトロフィー棚", tag: "rpg", reqStage: 5, cost: 160 }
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
    { id: "diy_camp_hat", outfitId: "o_camp_hat", name: "ぼうけん麦わらコーデ", icon: "👒", need: { wood: 2, petal: 3, star: 1 } },
    { id: "diy_study_desk", outId: "f_study_desk", cat: "学び", name: "ほしぞら探究デスク", icon: "📚", need: { wood: 4, petal: 2, star: 3 } },
    { id: "diy_study_globe", outId: "r_study_globe", cat: "学び", name: "ほしぞら地球儀", icon: "🌍", need: { wood: 3, petal: 2, star: 3 } },
    { id: "diy_craft_shelf", outId: "r_craft_shelf", cat: "工房", name: "星職人クラフト棚", icon: "🧰", need: { wood: 5, petal: 1, star: 2 } },
    { id: "diy_fossil_pedestal", outId: "f_fossil_pedestal", cat: "記念", reqStage: 3, name: "化石展示モニュメント", icon: "🦴", need: { wood: 4, petal: 2, star: 4 } },
    { id: "diy_trophy_case", outId: "r_trophy_case", cat: "記念", reqStage: 5, name: "学びのトロフィー棚", icon: "🏅", need: { wood: 5, petal: 3, star: 5 } },
    { id: "diy_observatory", outId: "f_star_observatory", cat: "学び", reqStage: 8, name: "星渡り大天文台", icon: "🌠", need: { wood: 7, petal: 4, star: 7 } },
    { id: "diy_victory_arch", outId: "f_victory_arch", cat: "記念", reqStage: 12, name: "勇者の凱旋ゲート", icon: "🏆", need: { wood: 8, petal: 6, star: 8 } },
    { id: "diy_aurora_pillar", outId: "f_aurora_pillar", cat: "記念", reqStage: 16, name: "オーロラ光の柱", icon: "🌌", need: { wood: 6, petal: 8, star: 10 } }
  ];

  // 住民なかよし度マイルストーン（共通マスター）
  var HEART_MILESTONES = [
    { lv: 3,  tag: "friend",  label: "なかよし宣言",     pts: 25, gems: 1, mats: { wood: 2, petal: 2, star: 1 } },
    { lv: 5,  tag: "badge",   label: "住民記念バッジ",   pts: 45, gems: 2, grantBadge: true },
    { lv: 8,  tag: "cheer",   label: "RPG応援パートナー", pts: 60, gems: 3 },
    { lv: 10, tag: "bestie",  label: "星渡り大親友",     pts: 90, gems: 5 }
  ];

  // 星空ミュージアム総合図鑑マイルストーン（共通マスター）
  var DEX_MILESTONES = [
    { id: "dex_25",  pct: 25,  title: "図鑑ビギナー館長",   pts: 50,  gems: 2, rpgItem: ["特上かいふく草", 2] },
    { id: "dex_50",  pct: 50,  title: "図鑑エキスパート",   pts: 90,  gems: 3, rpgItem: ["星精の霊水", 2] },
    { id: "dex_75",  pct: 75,  title: "星空ミュージアム博士", pts: 140, gems: 5, rpgItem: ["めぶきの葉", 1] },
    { id: "dex_100", pct: 100, title: "完全図鑑マスター",   pts: 250, gems: 8, rpgItem: ["星精の霊水", 4] }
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

  // きょうの島スタンプ（毎日遊びたくなる日替わりプチ目標）
  // 超広大スクロールマップ定数（2880×1920：約16画面分のスローライフ島）
  var WORLD_W = 2880;
  var WORLD_H = 1920;

  // 島の9エリア定義（カメラ表示・エリア名・ショートカット案内用）
  var ISLAND_ZONES = [
    { id: "plaza",    name: "🏛️ ほしぞら中央広場",       x: 1440, y: 980,  badge: "中央" },
    { id: "museum",   name: "🦖 星空ミュージアム",         x: 620,  y: 440,  badge: "北西" },
    { id: "hill",     name: "🔭 星見が丘・展望台",         x: 1440, y: 310,  badge: "北高台" },
    { id: "study",    name: "🎡 学びのアトラクション広場", x: 2260, y: 450,  badge: "北東" },
    { id: "orchard",  name: "🍎 果樹園＆DIY工房",          x: 560,  y: 1020, badge: "西" },
    { id: "garden",   name: "🌷 フラワー＆キャンプ場",     x: 2320, y: 1040, badge: "東" },
    { id: "beach_w",  name: "🏖️ 西のサンセットビーチ",     x: 660,  y: 1620, badge: "南西" },
    { id: "lodge",    name: "🏡 リゾート桟橋＆マイハウス", x: 1860, y: 1580, badge: "南東" },
    { id: "cape",     name: "🗼 秘密の灯台みさき",         x: 2540, y: 1620, badge: "最東端" }
  ];

  // スコップで発掘できる化石＆星石コレクション（8種）
  var FOSSILS = [
    { id: "fs_ammo",   icon: "🐚", name: "ほしぞらアンモナイト", pts: 18, gems: 0, rarity: 1, trivia: "大昔の海にいた巻き貝の仲間。うずまき模様が星のように美しい！" },
    { id: "fs_trilo",  icon: "🪲", name: "古代の三葉虫化石",     pts: 20, gems: 0, rarity: 1, trivia: "約5億年前の海を泳いでいた古生代の生き物だよ。" },
    { id: "fs_amber",  icon: "🟠", name: "こはくの星しずく",     pts: 24, gems: 1, rarity: 2, trivia: "大昔の木のしずくが固まってできた宝石のような化石。" },
    { id: "fs_dino",   icon: "🦕", name: "ほし竜のあしあと石",   pts: 28, gems: 1, rarity: 2, trivia: "大きな草食恐竜が歩いたあとが岩になって残ったよ。" },
    { id: "fs_trex",   icon: "🦖", name: "星王竜のキバ化石",     pts: 36, gems: 1, rarity: 3, trivia: "鋭いキバの化石。ミュージアムの目玉展示になるぞ！" },
    { id: "fs_meteor", icon: "☄️", name: "きらめく星のかけら岩", pts: 30, gems: 1, rarity: 2, trivia: "夜空から落ちてきた小さな隕石。ほのかに光っている。" },
    { id: "fs_crystal",icon: "💎", name: "オーロラ水晶クラスター",pts: 40, gems: 2, rarity: 3, trivia: "七色に輝く透明な結晶。学びの力でさらに美しく光る！" },
    { id: "fs_crown",  icon: "👑", name: "古代星渡りの石板",     pts: 55, gems: 2, rarity: 4, trivia: "はるか昔にこの島へ渡った星渡り人の記録が刻まれた秘宝！" }
  ];

  // 島内の学び石碑ミニクイズ（教科横断・1問即決で島＆RPG同時ブースト）
  var ISLAND_STUDY_QUIZZES = [
    { q: "【理科】地球が太陽のまわりを1周するのにかかる時間はおよそ？", opts: ["約1日", "約1か月", "約1年（365日）", "約10年"], ans: 2, exp: "地球の公転は約365日（1年）です！" },
    { q: "【算数】三角形の3つの内角の和は何度？", opts: ["90度", "180度", "270度", "360度"], ans: 1, exp: "どんな三角形も内角の和は180度です！" },
    { q: "【国語】『温故知新』の意味に最も近いものは？", opts: ["古いことをたずねて新しい知識を得る", "新しいものだけを追いかける", "寒い日に体を温める", "友達と仲良くする"], ans: 0, exp: "昔のことを学び直して新しい考えを見つけるという意味です！" },
    { q: "【社会】日本の国土の面積のうち、森林が占める割合はおよそ？", opts: ["約1割", "約3割", "約7割", "約9割"], ans: 2, exp: "日本は国土の約3分の2（約67%）が森林の豊かな国です！" },
    { q: "【英語】『星（ほし）』を英語で正しく書いたものはどれ？", opts: ["star", "stir", "stay", "step"], ans: 0, exp: "star が『星』を意味します！" },
    { q: "【理科】植物が光を使ってでんぷんと酸素をつくるはたらきは？", opts: ["蒸散", "光合成", "呼吸", "発芽"], ans: 1, exp: "太陽の光・水・二酸化炭素から養分と酸素をつくるのが光合成です！" },
    { q: "【算数】1L（リットル）は何mL（ミリリットル）？", opts: ["10mL", "100mL", "1000mL", "10000mL"], ans: 2, exp: "1L ＝ 1000mL ＝ 10dL です！" },
    { q: "【音楽】『ド・レ・ミ・ファ・ソ・ラ・シ』を日本語（音名）で表すと最初の『ド』は？", opts: ["イ", "ロ", "ハ", "ニ"], ans: 2, exp: "ド＝ハ、レ＝ニ、ミ＝ホ、ファ＝ヘ、ソ＝ト、ラ＝イ、シ＝ロ です！" }
  ];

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
      dexFossils: {},
      museumDonated: {},
      studyQuizStreak: 0,
      studyQuizSolvedToday: 0,
      dexFlowers: { "f_tulip": 1, "f_daisy": 1 },
      reqProgress: {},
      reqDoneToday: {},
      mileProgress: {},
      mileClaimed: {},
      diyCount: 0,
      craftedRecipes: {},
      resBadges: {},
      heartMilestones: {},
      dexClaimed: {},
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
    handTool: "auto", // auto | rod | net | shovel | water
    dashMode: false,
    camX: 990,
    camY: 760,
    currentZoneName: "🏛️ ほしぞら中央広場",
    studyQuizModal: null,
    player: { x: 1440, y: 1020, tx: null, ty: null, dir: 1, moving: false, walkPhase: 0, pendingKind: null, pendingObj: null },
    islandBugs: [
      { id: "b1", x: 560,  y: 960,  vx: 0.85,  vy: 0.40,  icon: "🦋", caughtUntil: 0 },
      { id: "b2", x: 1360, y: 840,  vx: -0.75, vy: 0.50,  icon: "✨", caughtUntil: 0 },
      { id: "b3", x: 2240, y: 980,  vx: 0.90,  vy: -0.45, icon: "🦋", caughtUntil: 0 },
      { id: "b4", x: 1460, y: 360,  vx: -0.80, vy: 0.38,  icon: "🐞", caughtUntil: 0 },
      { id: "b5", x: 2360, y: 1180, vx: 0.70,  vy: 0.55,  icon: "🐝", caughtUntil: 0 },
      { id: "b6", x: 760,  y: 1220, vx: -0.85, vy: -0.42, icon: "✨", caughtUntil: 0 }
    ],
    beachItems: [
      { id: "s1", x: 380,  y: 1640, icon: "🐚", kind: "shell",    pickedUntil: 0 },
      { id: "s2", x: 820,  y: 1670, icon: "⭐", kind: "starfrag", pickedUntil: 0 },
      { id: "s3", x: 1240, y: 1650, icon: "🐚", kind: "shell",    pickedUntil: 0 },
      { id: "s4", x: 1660, y: 1675, icon: "⭐", kind: "starfrag", pickedUntil: 0 },
      { id: "s5", x: 2140, y: 1650, icon: "🐚", kind: "shell",    pickedUntil: 0 },
      { id: "s6", x: 2560, y: 1665, icon: "⭐", kind: "starfrag", pickedUntil: 0 }
    ],
    digSpots: [
      { id: "d1", x: 480,  y: 520,  dugUntil: 0 },
      { id: "d2", x: 1260, y: 360,  dugUntil: 0 },
      { id: "d3", x: 860,  y: 1140, dugUntil: 0 },
      { id: "d4", x: 2080, y: 1240, dugUntil: 0 },
      { id: "d5", x: 2480, y: 740,  dugUntil: 0 }
    ],
    rockSpots: [
      { id: "rk1", x: 420,  y: 860,  hitUntil: 0 },
      { id: "rk2", x: 1660, y: 340,  hitUntil: 0 },
      { id: "rk3", x: 2520, y: 1320, hitUntil: 0 }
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
      if (k === "shift") { islandKeys.shift = true; }
      else if (k === "arrowup" || k === "w") { islandKeys.up = true; ui.player.tx = null; ev.preventDefault(); }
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
      if (k === "shift") islandKeys.shift = false;
      else if (k === "arrowup" || k === "w") islandKeys.up = false;
      else if (k === "arrowdown" || k === "s") islandKeys.down = false;
      else if (k === "arrowleft" || k === "a") islandKeys.left = false;
      else if (k === "arrowright" || k === "d") islandKeys.right = false;
    });
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  var islLoaded = false;
  function loadIsland(force) {
    if (!islLoaded || force) {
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
          isl.dexFossils = Object.assign({}, p.dexFossils || {});
          isl.museumDonated = Object.assign({}, p.museumDonated || {});
          isl.dexFlowers = Object.assign(def.dexFlowers, p.dexFlowers || {});
          isl.watered = Object.assign({}, p.watered || {});
          isl.talkedToday = Object.assign({}, p.talkedToday || {});
          isl.giftFromResToday = Object.assign({}, p.giftFromResToday || {});
          isl.reqProgress = Object.assign({}, p.reqProgress || {});
          isl.reqDoneToday = Object.assign({}, p.reqDoneToday || {});
          isl.mileProgress = Object.assign({}, p.mileProgress || {});
          isl.mileClaimed = Object.assign({}, p.mileClaimed || {});
          isl.craftedRecipes = Object.assign({}, p.craftedRecipes || {});
          isl.resBadges = Object.assign({}, p.resBadges || {});
          isl.heartMilestones = Object.assign({}, p.heartMilestones || {});
          isl.dexClaimed = Object.assign({}, p.dexClaimed || {});
          if (!Array.isArray(isl.outGrid) || isl.outGrid.length !== 60) isl.outGrid = def.outGrid;
          if (!Array.isArray(isl.roomGrid) || isl.roomGrid.length !== 48) isl.roomGrid = def.roomGrid;
        }
      }
      } catch (_) { isl = def; }
      islLoaded = true;
    }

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
      isl.studyQuizSolvedToday = 0;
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

  function getIslandReachedStage() {
    try {
      if (SL.StudySynergy && typeof SL.StudySynergy.getReachedStage === "function") return SL.StudySynergy.getReachedStage();
      if (SL.DQCatalog && typeof SL.DQCatalog.getReachedStage === "function") return SL.DQCatalog.getReachedStage();
    } catch (_) {}
    return 1;
  }

  function isStageReqMet(reqStage) {
    if (!reqStage || reqStage <= 1) return true;
    return getIslandReachedStage() >= reqStage;
  }

  function checkResidentMilestones(r) {
    if (!r) return "";
    var lv = isl.hearts[r.id] || 1;
    isl.heartMilestones = isl.heartMilestones || {};
    isl.resBadges = isl.resBadges || {};
    var notes = [];
    HEART_MILESTONES.forEach(function (hm) {
      var key = r.id + "_" + hm.lv;
      if (lv >= hm.lv && !isl.heartMilestones[key]) {
        isl.heartMilestones[key] = Date.now();
        if (hm.mats) { isl.mats.wood += hm.mats.wood || 0; isl.mats.petal += hm.mats.petal || 0; isl.mats.star += hm.mats.star || 0; }
        if (hm.grantBadge) isl.resBadges[r.id] = { icon: r.icon, name: r.name + "の絆バッジ", at: Date.now() };
        addPts(hm.pts); addGems(hm.gems);
        notes.push("🏅Lv." + hm.lv + "『" + hm.label + "』達成！(✨+" + hm.pts + "pt・💎+" + hm.gems + ")");
      }
    });
    if (notes.length) saveIsland();
    return notes.join(" ");
  }

  function calcDecorBonus() {
    var all = (isl.outGrid || []).concat(isl.roomGrid || []).filter(Boolean);
    var seen = {}, studyCnt = 0, rpgCnt = 0, museumCnt = 0, craftCnt = 0, flowerCnt = 0;
    all.forEach(function (fid) {
      if (seen[fid]) return;
      seen[fid] = true;
      var item = findFurn(fid);
      if (!item) return;
      if (item.tag === "study") studyCnt++;
      if (item.tag === "rpg") rpgCnt++;
      if (item.tag === "museum") museumCnt++;
      if (item.tag === "craft") craftCnt++;
      if (item.flower) flowerCnt++;
    });
    var studyBonusPct = Math.min(18, studyCnt * 4 + museumCnt * 2);
    var rpgBonusPct = Math.min(16, rpgCnt * 4 + studyCnt * 2);
    var gatherRarePct = Math.min(15, flowerCnt * 2 + craftCnt * 3 + museumCnt * 3);
    return { uniquePlaced: Object.keys(seen).length, studyCnt: studyCnt, rpgCnt: rpgCnt, museumCnt: museumCnt, craftCnt: craftCnt, flowerCnt: flowerCnt, studyBonusPct: studyBonusPct, rpgBonusPct: rpgBonusPct, gatherRarePct: gatherRarePct };
  }

  function getDexSummary() {
    var fishAll = CRITTERS.filter(function (c) { return c.kind === "fish"; });
    var bugAll = CRITTERS.filter(function (c) { return c.kind === "bug"; });
    var flowerAll = CATALOG.filter(function (c) { return !!c.flower; });
    var fishFound = fishAll.filter(function (c) { return (isl.dexCritters && isl.dexCritters[c.id]) > 0; }).length;
    var bugFound = bugAll.filter(function (c) { return (isl.dexCritters && isl.dexCritters[c.id]) > 0; }).length;
    var fosFound = FOSSILS.filter(function (f) { return (isl.dexFossils && isl.dexFossils[f.id]) > 0; }).length;
    var flowerFound = flowerAll.filter(function (f) { return !!(isl.dexFlowers && isl.dexFlowers[f.id]) || !!(isl.ownedFurn && isl.ownedFurn[f.id]); }).length;
    var diyDone = DIY_RECIPES.filter(function (rc) {
      if (isl.craftedRecipes && isl.craftedRecipes[rc.id]) return true;
      return rc.outfitId ? !!(isl.ownedOutfits && isl.ownedOutfits[rc.outfitId]) : !!(isl.ownedFurn && isl.ownedFurn[rc.outId]);
    }).length;
    var totalFound = fishFound + bugFound + fosFound + flowerFound + diyDone;
    var totalMax = fishAll.length + bugAll.length + FOSSILS.length + flowerAll.length + DIY_RECIPES.length;
    var totalPct = totalMax ? Math.round((totalFound / totalMax) * 100) : 0;
    return {
      fishFound: fishFound, fishMax: fishAll.length,
      bugFound: bugFound, bugMax: bugAll.length,
      fosFound: fosFound, fosMax: FOSSILS.length,
      flowerFound: flowerFound, flowerMax: flowerAll.length,
      diyDone: diyDone, diyMax: DIY_RECIPES.length,
      totalFound: totalFound, totalMax: totalMax, totalPct: totalPct
    };
  }

  function claimDexMilestone(msId) {
    var ms = DEX_MILESTONES.find(function (x) { return x.id === msId; });
    if (!ms) return { ok: false, msg: "対象が見つかりません。" };
    isl.dexClaimed = isl.dexClaimed || {};
    if (isl.dexClaimed[msId]) return { ok: false, msg: "すでに受け取り済みです。" };
    var sum = getDexSummary();
    if (sum.totalPct < ms.pct) return { ok: false, msg: "総合図鑑達成率 " + ms.pct + "% が必要です（現在 " + sum.totalPct + "%）。" };
    isl.dexClaimed[msId] = Date.now();
    addPts(ms.pts); addGems(ms.gems);
    var extra = "";
    if (ms.rpgItem) {
      try { if (SL.State && SL.State.addItem) { SL.State.addItem(ms.rpgItem[0], ms.rpgItem[1]); extra = "・🎒" + ms.rpgItem[0] + "×" + ms.rpgItem[1]; } } catch (_) {}
    }
    saveIsland(); se("fanfare");
    return { ok: true, msg: "🏆 図鑑報酬『" + ms.title + "』獲得！（✨+" + ms.pts + "pt・💎+" + ms.gems + extra + "）" };
  }

  function recordCritterDiscovery(pick) {
    var isNew = !(isl.dexCritters && isl.dexCritters[pick.id]);
    isl.dexCritters[pick.id] = (isl.dexCritters[pick.id] || 0) + 1;
    if (isNew) addPts(15);
    return isNew;
  }

  function calcIslandRank() {
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; }).length;
    var placedOut = (isl.outGrid || []).filter(Boolean).length;
    var placedRoom = (isl.roomGrid || []).filter(Boolean).length;
    var dexCnt = Object.keys(isl.dexCritters || {}).length;
    var fosCnt = Object.keys(isl.dexFossils || {}).length;
    var musCnt = Object.keys(isl.museumDonated || {}).length;
    var badgeCnt = Object.keys(isl.resBadges || {}).length;
    var score = activeRes * 12 + placedOut * 4 + placedRoom * 4 + dexCnt * 6 + fosCnt * 7 + musCnt * 5 + badgeCnt * 10 + (isl.diyCount || 0) * 8;
    var rank = score >= 210 ? 5 : (score >= 150 ? 4 : (score >= 100 ? 3 : (score >= 60 ? 2 : 1)));
    var labels = ["", "はじまりのキャンプ島", "にぎやか自然アイランド", "はなやか海辺コテージ島", "あこがれリゾート島", "星降る5つ星パラダイス"];
    return { rank: rank, score: score, label: labels[rank] };
  }

  function bumpRequest(kind) {
    // 島スタンプの進捗も連動更新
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
    } else if (r.shape === "dolphin") {
      ctx.fillStyle = r.ear || "#0284c7";
      ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(3, -30, 8, -17); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-13, -6, 5, 2.8, -0.4, 0, Math.PI * 2); ctx.ellipse(13, -6, 5, 2.8, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (r.shape === "swan") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(-5, -19); ctx.lineTo(-2.5, -26); ctx.lineTo(0, -21); ctx.lineTo(2.5, -26); ctx.lineTo(5, -19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = r.ear || "#8b5cf6";
      ctx.beginPath(); ctx.ellipse(-14, 4, 6, 3.5, -0.5, 0, Math.PI * 2); ctx.ellipse(14, 4, 6, 3.5, 0.5, 0, Math.PI * 2); ctx.fill();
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


  // 学習連動ブースト算出（家庭学習提出数＋島内クイズ実績でレア出現＆流星群アップ）
  function getStudyLinkStatus() {
    var noteCount = 0;
    try {
      if (SL.V14StudyPark && SL.V14StudyPark.getData) {
        var pd = SL.V14StudyPark.getData();
        noteCount = (pd && pd.stats && pd.stats.noteCount) || 0;
      }
    } catch (_) {}
    var quizSolved = isl.studyQuizSolvedToday || 0;
    var lv = Math.min(5, Math.floor(noteCount / 2) + (quizSolved > 0 ? 1 : 0) + (quizSolved >= 3 ? 1 : 0));
    var decorRare = (calcDecorBonus().gatherRarePct || 0) / 100;
    var synRare = (SL.StudySynergy && SL.StudySynergy.getIslandRareBonus) ? SL.StudySynergy.getIslandRareBonus() : 0;
    var rareBonus = Math.min(0.45, lv * 0.06 + decorRare + synRare);
    return { level: lv, noteCount: noteCount, quizSolved: quizSolved, rareBonus: rareBonus, meteorActive: lv >= 1 || synRare >= 0.04 };
  }

  function detectZoneName(x, y) {
    var best = ISLAND_ZONES[0], bestD = 1e9;
    for (var i = 0; i < ISLAND_ZONES.length; i++) {
      var z = ISLAND_ZONES[i];
      var d = Math.hypot(x - z.x, y - z.y);
      if (d < bestD) { bestD = d; best = z; }
    }
    return best.name;
  }

  function warpToIslandZone(zoneId, container, isStandalone) {
    var z = ISLAND_ZONES.find(function (it) { return it.id === zoneId; }) || ISLAND_ZONES[0];
    ui.player.x = z.x;
    ui.player.y = Math.min(WORLD_H - 120, z.y + 42);
    ui.player.tx = null; ui.player.ty = null; ui.player.pendingObj = null;
    ui.currentZoneName = z.name;
    ui.msg = "🧭『" + z.name + "』へ移動したよ！ まわりを自由に歩いて探検しよう！";
    se("cursor");
    renderInto(container, isStandalone);
  }

  function directCatchFish(container, isStandalone) {
    var fishes = CRITTERS.filter(function (c) { return c.kind === "fish"; });
    var stLink = getStudyLinkStatus();
    var bonus = (ui.handTool === "rod" ? 0.25 : 0) + stLink.rareBonus;
    var rare = Math.random() < Math.min(0.85, 0.32 + bonus);
    var pick = rare
      ? fishes[Math.min(fishes.length - 1, Math.floor(Math.random() * 4) + 3)]
      : fishes[Math.floor(Math.random() * 3)];
    var isNewF = recordCritterDiscovery(pick);
    isl.mats.star += rare ? 2 : 1;
    addPts(pick.pts);
    if (pick.gems) addGems(pick.gems);
    ui.actionFx = { icon: pick.icon, text: (isNewF ? "NEW! " : "") + pick.name + "を釣った！", x: ui.player.x, y: ui.player.y - 38, until: Date.now() + 1500 };
    ui.msg = "🎣 " + pick.icon + "『" + pick.name + "』を釣り上げた！" + (isNewF ? "【図鑑初登録 +15pt！】" : "") + "（✨+" + pick.pts + "pt・星粉+" + (rare ? 2 : 1) + (pick.gems ? "・💎+" + pick.gems : "") + (stLink.meteorActive ? "・🌠学びブースト中" : "") + "）";
    bumpRequest("fish");
    saveIsland(); se(rare ? "fanfare" : "spark");
    renderInto(container, isStandalone);
  }

  function directCatchBug(bugObj, container, isStandalone) {
    var bugs = CRITTERS.filter(function (c) { return c.kind === "bug"; });
    var stLink = getStudyLinkStatus();
    var rarePick = (ui.handTool === "net" || stLink.meteorActive) && Math.random() < (0.4 + stLink.rareBonus);
    var pick = rarePick ? bugs[Math.min(bugs.length - 1, Math.floor(bugs.length / 2) + Math.floor(Math.random() * Math.ceil(bugs.length / 2)))] : bugs[Math.floor(Math.random() * bugs.length)];
    if (bugObj) bugObj.caughtUntil = Date.now() + 9000;
    var isNewB = recordCritterDiscovery(pick);
    isl.mats.wood += 1; isl.mats.petal += 2;
    addPts(pick.pts);
    if (pick.gems) addGems(pick.gems);
    ui.actionFx = { icon: pick.icon, text: (isNewB ? "NEW! " : "") + pick.name + "をキャッチ！", x: ui.player.x, y: ui.player.y - 38, until: Date.now() + 1500 };
    ui.msg = "🦋 " + pick.icon + "『" + pick.name + "』を虫あみでキャッチ！" + (isNewB ? "【図鑑初登録 +15pt！】" : "") + "（🌸花びら+2・🪵木+1・✨+" + pick.pts + "pt）";
    bumpRequest("gather");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function directDigFossil(spotObj, container, isStandalone) {
    if (spotObj) spotObj.dugUntil = Date.now() + 14000;
    var stLink = getStudyLinkStatus();
    var highRoll = Math.random() < ((ui.handTool === "shovel" ? 0.35 : 0.15) + stLink.rareBonus);
    var pool = highRoll ? FOSSILS.slice(2) : FOSSILS;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    var isNew = !isl.dexFossils[pick.id];
    isl.dexFossils[pick.id] = (isl.dexFossils[pick.id] || 0) + 1;
    isl.mats.star += (pick.rarity >= 3 ? 3 : 1);
    addPts(pick.pts + (isNew ? 15 : 0));
    if (pick.gems) addGems(pick.gems);
    ui.actionFx = { icon: pick.icon, text: (isNew ? "NEW! " : "") + pick.name + "発掘！", x: ui.player.x, y: ui.player.y - 40, until: Date.now() + 1700 };
    ui.msg = "⛏️ " + pick.icon + "『" + pick.name + "』を掘り当てた！" + (isNew ? "【初発見 +15pt！】" : "") + "（✨+" + pick.pts + "pt" + (pick.gems ? "・💎+" + pick.gems : "") + "） — " + pick.trivia;
    bumpRequest("gather"); bumpRequest("dig");
    saveIsland(); se(isNew || pick.rarity >= 3 ? "fanfare" : "spark");
    renderInto(container, isStandalone);
  }

  function directHitRock(rockObj, container, isStandalone) {
    if (rockObj) rockObj.hitUntil = Date.now() + 11000;
    var bonus = ui.handTool === "shovel" ? 2 : 1;
    isl.mats.star += bonus + 1;
    isl.mats.wood += 1;
    addPts(10 * bonus);
    ui.actionFx = { icon: "🪨", text: "星鉱石+" + (bonus + 1) + "！", x: ui.player.x, y: ui.player.y - 36, until: Date.now() + 1300 };
    ui.msg = "⛏️ 星の岩をたたいて鉱石ゲット！（✨星粉+" + (bonus + 1) + "・🪵木+1・✨+" + (10 * bonus) + "pt）";
    bumpRequest("gather");
    saveIsland(); se("confirm");
    renderInto(container, isStandalone);
  }

  function directDonateMuseum(container, isStandalone) {
    isl.museumDonated = isl.museumDonated || {};
    var added = 0;
    Object.keys(isl.dexCritters || {}).forEach(function (id) {
      if (isl.dexCritters[id] > 0 && !isl.museumDonated["c_" + id]) { isl.museumDonated["c_" + id] = true; added++; }
    });
    Object.keys(isl.dexFossils || {}).forEach(function (id) {
      if (isl.dexFossils[id] > 0 && !isl.museumDonated["f_" + id]) { isl.museumDonated["f_" + id] = true; added++; }
    });
    if (added > 0) {
      var pts = added * 16;
      var gems = Math.max(1, Math.floor(added / 2));
      addPts(pts); addGems(gems);
      ui.msg = "🏛️ 星空ミュージアムに新しく " + added + "点 寄贈した！（✨+" + pts + "pt・💎+" + gems + "・島ひょうばんUP！）";
      se("fanfare"); saveIsland();
    } else {
      ui.tab = "dex";
      ui.msg = "🏛️ 星空ミュージアム展示室を開いたよ！新しい魚・虫・化石を見つけたら寄贈しよう！";
      se("cursor");
    }
    renderInto(container, isStandalone);
  }

  function openIslandStudyQuiz(container, isStandalone) {
    var q = ISLAND_STUDY_QUIZZES[Math.floor(Math.random() * ISLAND_STUDY_QUIZZES.length)];
    ui.studyQuizModal = { q: q, answered: false, resultMsg: "" };
    se("spark");
    renderInto(container, isStandalone);
  }

  function directPickBeach(itemObj, container, isStandalone) {
    if (itemObj) itemObj.pickedUntil = Date.now() + 10000;
    var isStar = itemObj && itemObj.kind === "starfrag";
    if (isStar) {
      isl.mats.star += 2; addPts(12);
      ui.msg = "⭐ 砂浜で『星のかけら』を拾った！（✨星粉+2・+12pt）";
    } else {
      isl.mats.wood += 1; isl.mats.petal += 1; addPts(8);
      ui.msg = "🐚 砂浜で『きれいな貝殻』を拾った！（🪵木+1・🌸花びら+1・+8pt）";
    }
    ui.actionFx = { icon: isStar ? "⭐" : "🐚", text: "ひろった！", x: ui.player.x, y: ui.player.y - 34, until: Date.now() + 1200 };
    bumpRequest("gather");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function directWaterFlowers(container, isStandalone) {
    isl.mats.petal += 2;
    if (Math.random() < 0.28) isl.rareSeeds += 1;
    addPts(8);
    ui.actionFx = { icon: "💧", text: "キラキラ水やり！", x: ui.player.x, y: ui.player.y - 34, until: Date.now() + 1200 };
    ui.msg = "🚿 お花畑に水をあげてキラキラ咲いた！（🌸花びら+2・✨+8pt）";
    bumpRequest("water");
    saveIsland(); se("spark");
    renderInto(container, isStandalone);
  }

  function directRpgBlessingFountain(container, isStandalone) {
    var healed = false;
    try {
      if (SL.State && SL.State.healAll) { SL.State.healAll(); healed = true; }
      if (SL.UI && SL.UI.updateHUD) SL.UI.updateHUD();
    } catch (_) {}
    addPts(6);
    ui.actionFx = { icon: "⛲", text: "星見の祝福！", x: ui.player.x, y: ui.player.y - 38, until: Date.now() + 1400 };
    ui.msg = healed
      ? "⛲ 星見の泉の祝福！ RPG本編のパーティ全員（生存中）のHP・MPが全回復＆✨+6pt！"
      : "⛲ 星見の泉に願いをかけた！ 心が安らいで ✨+6pt ゲット！";
    se("heal");
    renderInto(container, isStandalone);
  }

  function executeIslandHotspot(hs, container, isStandalone) {
    if (!hs) return false;
    if (hs.kind === "resident") { talkWithResident(hs.res, container, isStandalone); return true; }
    if (hs.kind === "tree") { shakeFruitTree(hs.treeIdx, container, isStandalone); return true; }
    if (hs.kind === "fish") { directCatchFish(container, isStandalone); return true; }
    if (hs.kind === "bug") { directCatchBug(hs.bug, container, isStandalone); return true; }
    if (hs.kind === "dig") { directDigFossil(hs.spot, container, isStandalone); return true; }
    if (hs.kind === "rock") { directHitRock(hs.rock, container, isStandalone); return true; }
    if (hs.kind === "beach") { directPickBeach(hs.item, container, isStandalone); return true; }
    if (hs.kind === "flowerbed") { directWaterFlowers(container, isStandalone); return true; }
    if (hs.kind === "museum") { directDonateMuseum(container, isStandalone); return true; }
    if (hs.kind === "study_quiz") { openIslandStudyQuiz(container, isStandalone); return true; }
    if (hs.kind === "study_submit") {
      if (SL.V14StudyPark && SL.V14StudyPark.open) { close(); SL.V14StudyPark.open("note"); return true; }
      return false;
    }
    if (hs.kind === "minigame_gate") {
      if (SL.V14StudyPark && SL.V14StudyPark.open) { close(); SL.V14StudyPark.open("park"); return true; }
      return false;
    }
    if (hs.kind === "fountain") { directRpgBlessingFountain(container, isStandalone); return true; }
    if (hs.kind === "diy") { ui.tab = "diy"; se("cursor"); renderInto(container, isStandalone); return true; }
    if (hs.kind === "room") { ui.tab = "room"; se("cursor"); renderInto(container, isStandalone); return true; }
    if (hs.kind === "post") { if (SL.V16LoginGacha && SL.V16LoginGacha.openLoginModal) SL.V16LoginGacha.openLoginModal(); return true; }
    return false;
  }

  function triggerNearestAction(container, isStandalone) {
    var hs = ui.nearTarget;
    if (hs) return executeIslandHotspot(hs, container, isStandalone);
    if (ui.handTool === "water") { directWaterFlowers(container, isStandalone); return true; }
    ui.msg = "💡 住民・果樹・ひび割れ発掘・魚影・チョウ・ミュージアム・学び石碑の近くへ歩いて [A] を押そう！";
    se("cursor");
    renderInto(container, isStandalone);
    return false;
  }

  // 超広大2880×1920 ライブ島キャンバスの描画とカメラ追従アニメーション開始
  function startIslandCanvas(canvas, container, isStandalone) {
    stopIslandAnim();
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    animCanvas = canvas;
    activeIslandCtx = { container: container, isStandalone: isStandalone };
    bindIslandKeyboard();

    var VW = canvas.width || 900;
    var VH = canvas.height || 440;
    var activeRes = RESIDENTS.filter(function (r) { return !!isl.unlockedRes[r.id]; }).slice(0, 8);
    var rankInfo = calcIslandRank();
    var skyTh = SKY_THEMES.find(function (x) { return x.id === isl.skyTheme; }) || SKY_THEMES[0];
    var curOut = findOutfit(isl.currentOutfit);
    var stLink = getStudyLinkStatus();

    var resHomes = [
      [1320, 960], [1560, 1000], [640, 1020], [2240, 1020],
      [720, 560],  [2160, 560],  [1040, 1520], [1760, 1520]
    ];
    if (!walkState || walkState.ids !== activeRes.map(function (r) { return r.id; }).join(",") || !walkState.isWide) {
      walkState = {
        isWide: true,
        ids: activeRes.map(function (r) { return r.id; }).join(","),
        actors: activeRes.map(function (r, idx) {
          var home = resHomes[idx % resHomes.length];
          return {
            res: r,
            x: home[0], y: home[1],
            minX: Math.max(200, home[0] - 130), maxX: Math.min(WORLD_W - 200, home[0] + 130),
            minY: Math.max(240, home[1] - 75),  maxY: Math.min(WORLD_H - 220, home[1] + 75),
            vx: (idx % 2 === 0 ? 1 : -1) * (0.42 + (idx % 3) * 0.12),
            vy: (idx % 3 === 0 ? 0.22 : -0.18),
            phase: idx * 1.4
          };
        })
      };
    }

    var FRUIT_TREES = [
      { x: 340,  y: 960,  col: "#ef4444" },
      { x: 470,  y: 1090, col: "#fb923c" },
      { x: 640,  y: 920,  col: "#f472b6" },
      { x: 420,  y: 1210, col: "#facc15" },
      { x: 2040, y: 880,  col: "#ef4444" },
      { x: 2460, y: 920,  col: "#fb923c" }
    ];

    var FISH_SPOTS = [
      { id: "fs1", x: 1040, y: 830,  area: "川" },
      { id: "fs2", x: 1090, y: 1280, area: "川" },
      { id: "fs3", x: 960,  y: 1755, area: "海" },
      { id: "fs4", x: 2040, y: 1745, area: "桟橋海" }
    ];

    var FLOWER_BEDS = [
      { x: 2220, y: 1120, icons: "🌷🌼🌸" },
      { x: 2390, y: 1160, icons: "🌻🌺💐" },
      { x: 1280, y: 1140, icons: "🌸🌼🌷" }
    ];

    var MM_W = 168, MM_H = 112, MM_X = VW - MM_W - 12, MM_Y = 12;

    function drawBuilding(x, y, w, h, roofCol, wallCol, icon, title) {
      ctx.save();
      ctx.fillStyle = "rgba(15,23,42,0.22)";
      ctx.beginPath(); ctx.ellipse(x, y + h * 0.45, w * 0.56, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = wallCol;
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h * 0.35, w, h * 0.8, 10);
      else ctx.rect(x - w / 2, y - h * 0.35, w, h * 0.8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.58, y - h * 0.3);
      ctx.lineTo(x, y - h * 0.85);
      ctx.lineTo(x + w * 0.58, y - h * 0.3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(x - 14, y + h * 0.08, 28, h * 0.37);
      ctx.font = "28px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(icon, x, y - h * 0.02);
      ctx.font = "bold 12px sans-serif";
      ctx.fillStyle = "rgba(15,23,42,0.82)";
      var tw = Math.max(76, title.length * 11 + 14);
      ctx.fillRect(x - tw / 2, y + h * 0.48, tw, 19);
      ctx.fillStyle = "#fef08a";
      ctx.fillText(title, x, y + h * 0.48 + 14);
      ctx.restore();
    }

    function drawFrame(nowMs) {
      if (animCanvas !== canvas) return;
      var t = (nowMs || Date.now()) / 1000;
      var nowT = Date.now();
      animHotspots = [];

      var pl = ui.player;
      var isDash = !!(ui.dashMode || islandKeys.shift);
      var spd = isDash ? 6.4 : 4.2;
      var dx = 0, dy = 0;
      if (islandKeys.left) dx -= 1;
      if (islandKeys.right) dx += 1;
      if (islandKeys.up) dy -= 1;
      if (islandKeys.down) dy += 1;
      if (dx !== 0 || dy !== 0) {
        var len = Math.hypot(dx, dy) || 1;
        pl.x += (dx / len) * spd; pl.y += (dy / len) * spd;
        if (dx !== 0) pl.dir = dx > 0 ? 1 : -1;
        pl.moving = true; pl.walkPhase += isDash ? 0.38 : 0.28;
      } else if (pl.tx !== null && pl.ty !== null) {
        var tdx = pl.tx - pl.x, tdy = pl.ty - pl.y, dist = Math.hypot(tdx, tdy);
        if (dist <= 8) {
          pl.x = pl.tx; pl.y = pl.ty; pl.tx = null; pl.ty = null; pl.moving = false;
          if (pl.pendingObj) {
            var pObj = pl.pendingObj; pl.pendingObj = null;
            executeIslandHotspot(pObj, container, isStandalone);
            return;
          }
        } else {
          pl.x += (tdx / dist) * spd; pl.y += (tdy / dist) * spd;
          if (Math.abs(tdx) > 1) pl.dir = tdx > 0 ? 1 : -1;
          pl.moving = true; pl.walkPhase += isDash ? 0.38 : 0.28;
        }
      } else {
        pl.moving = false;
      }
      pl.x = Math.max(150, Math.min(WORLD_W - 150, pl.x));
      pl.y = Math.max(185, Math.min(WORLD_H - 145, pl.y));
      ui.currentZoneName = detectZoneName(pl.x, pl.y);

      var targetCamX = Math.max(0, Math.min(WORLD_W - VW, pl.x - VW * 0.5));
      var targetCamY = Math.max(0, Math.min(WORLD_H - VH, pl.y - VH * 0.52));
      ui.camX += (targetCamX - ui.camX) * 0.16;
      ui.camY += (targetCamY - ui.camY) * 0.16;
      var camX = ui.camX, camY = ui.camY;

      ctx.save();
      ctx.translate(-camX, -camY);

      ctx.fillStyle = skyTh.sea0;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.fillStyle = skyTh.sea1;
      ctx.fillRect(70, 70, WORLD_W - 140, WORLD_H - 140);

      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 2;
      for (var wx = Math.floor(camX / 160) * 160; wx < camX + VW + 160; wx += 160) {
        for (var wy = Math.floor(camY / 150) * 150; wy < camY + VH + 150; wy += 150) {
          if (wx > 180 && wx < WORLD_W - 180 && wy > 180 && wy < WORLD_H - 280) continue;
          var wox = wx + Math.sin(t * 1.4 + wy * 0.02) * 12;
          ctx.beginPath(); ctx.moveTo(wox - 16, wy); ctx.lineTo(wox + 16, wy); ctx.stroke();
        }
      }

      ctx.fillStyle = skyTh.sand;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(120, 120, WORLD_W - 240, WORLD_H - 220, 120);
      else ctx.rect(120, 120, WORLD_W - 240, WORLD_H - 220);
      ctx.fill();

      var gg = ctx.createLinearGradient(0, 180, 0, WORLD_H - 310);
      gg.addColorStop(0, skyTh.grass0);
      gg.addColorStop(1, skyTh.grass1);
      ctx.fillStyle = gg;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(210, 180, WORLD_W - 420, WORLD_H - 520, 95);
      else ctx.rect(210, 180, WORLD_W - 420, WORLD_H - 520);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.12)";
      var gx0 = Math.max(240, Math.floor(camX / 76) * 76);
      var gy0 = Math.max(210, Math.floor(camY / 62) * 62);
      for (var gx = gx0; gx < Math.min(WORLD_W - 240, camX + VW + 80); gx += 76) {
        for (var gy = gy0; gy < Math.min(WORLD_H - 360, camY + VH + 70); gy += 62) {
          var ox = gx + (((gy / 62) % 2 === 0) ? 24 : 0);
          ctx.beginPath(); ctx.arc(ox, gy, 4, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.fillStyle = "#84cc16";
      ctx.strokeStyle = "#65a30d"; ctx.lineWidth = 8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(1020, 195, 840, 260, 42);
      else ctx.rect(1020, 195, 840, 260);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#b45309";
      for (var stp = 0; stp < 6; stp++) ctx.fillRect(1400, 430 + stp * 11, 80, 8);

      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 68; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(1060, 175);
      ctx.bezierCurveTo(960, 620, 1180, 1140, 1020, WORLD_H - 120);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1055, 220);
      ctx.bezierCurveTo(965, 620, 1175, 1140, 1018, WORLD_H - 160);
      ctx.stroke();

      [680, 1160].forEach(function (by) {
        var bx = by < 900 ? 1020 : 1095;
        ctx.fillStyle = "#d97706";
        ctx.fillRect(bx - 56, by - 26, 112, 52);
        ctx.strokeStyle = "#78350f"; ctx.lineWidth = 3;
        ctx.strokeRect(bx - 56, by - 26, 112, 52);
        for (var plk = -40; plk <= 40; plk += 16) {
          ctx.beginPath(); ctx.moveTo(bx + plk, by - 24); ctx.lineTo(bx + plk, by + 24); ctx.stroke();
        }
      });

      ctx.fillStyle = "#fde68a";
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 4;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(1260, 840, 360, 250, 26);
      else ctx.rect(1260, 840, 360, 250);
      ctx.fill(); ctx.stroke();

      ctx.strokeStyle = "rgba(245, 214, 162, 0.9)"; ctx.lineWidth = 28; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(560, 1020); ctx.lineTo(1260, 980);
      ctx.moveTo(1620, 980); ctx.lineTo(2320, 1040);
      ctx.moveTo(1440, 480); ctx.lineTo(1440, 840);
      ctx.moveTo(1440, 1090); ctx.lineTo(1440, 1560);
      ctx.moveTo(620, 520); ctx.lineTo(1020, 680); ctx.lineTo(1440, 680);
      ctx.moveTo(1440, 680); ctx.lineTo(2260, 520);
      ctx.stroke();

      drawBuilding(620, 410, 150, 110, "#0284c7", "#f8fafc", "🏛️", "星空ミュージアム");
      animHotspots.push({ kind: "museum", label: "🏛️ ミュージアム寄贈 [A]", x: 620, y: 455, r: 62 });

      ctx.save();
      ctx.fillStyle = "#bae6fd"; ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(1440, 300, 56, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.fillText("⛲", 1440, 305);
      ctx.font = "bold 12px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText("星見の泉(RPG回復)", 1440, 350);
      ctx.restore();
      animHotspots.push({ kind: "fountain", label: "⛲ 星見の泉(RPG回復) [A]", x: 1440, y: 305, r: 54 });

      drawBuilding(2260, 410, 156, 110, "#7c3aed", "#faf5ff", "🎡", "ミニゲーム20種広場");
      animHotspots.push({ kind: "minigame_gate", label: "🎡 ミニゲーム20種へ [A]", x: 2260, y: 455, r: 62 });

      ctx.save();
      ctx.fillStyle = "#1e3a8a"; ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(2020, 445, 76, 62, 10) : ctx.rect(2020, 445, 76, 62); ctx.fill(); ctx.stroke();
      ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.fillText("📘", 2058, 486);
      ctx.font = "bold 11.5px sans-serif"; ctx.fillStyle = "#fef08a"; ctx.fillText("学びクイズ石碑", 2058, 524);
      ctx.restore();
      animHotspots.push({ kind: "study_quiz", label: "📘 学びクイズ挑戦 [A]", x: 2058, y: 478, r: 50 });

      ctx.save();
      ctx.fillStyle = "#0ea5e9"; ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(2430, 450, 74, 58, 10) : ctx.rect(2430, 450, 74, 58); ctx.fill(); ctx.stroke();
      ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.fillText("📓", 2467, 488);
      ctx.font = "bold 11.5px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText("家庭学習ポスト", 2467, 524);
      ctx.restore();
      animHotspots.push({ kind: "study_submit", label: "📓 家庭学習を提出 [A]", x: 2467, y: 482, r: 48 });

      drawBuilding(1440, 860, 146, 98, "#10b981", "#fefce8", "🏡", "ほしぞら案内所");
      animHotspots.push({ kind: "room", label: "🏨 マイハウス＆客室 [A]", x: 1440, y: 895, r: 56 });
      ctx.fillStyle = "#78350f"; ctx.fillRect(1544, 912, 6, 22);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(1534, 896, 26, 18);
      ctx.fillStyle = "#fff"; ctx.fillRect(1538, 902, 18, 4);
      animHotspots.push({ kind: "post", label: "📮 ログボ＆星ガチャ [A]", x: 1547, y: 906, r: 34 });

      drawDiyStump(ctx, 640, 1090);
      animHotspots.push({ kind: "diy", label: "🔨 切り株DIY工房 [A]", x: 640, y: 1090, r: 42 });

      drawCampTent(ctx, 2340, 960, "#facc15", "#eab308");
      animHotspots.push({ kind: "room", label: "⛺ キャンプ＆お部屋 [A]", x: 2340, y: 960, r: 46 });

      drawPierLodge(ctx, rankInfo.rank, 1860, 1550);
      animHotspots.push({ kind: "room", label: "🏨 リゾート客室 [A]", x: 1860, y: 1560, r: 62 });

      ctx.save();
      ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4;
      ctx.fillRect(2525, 1495, 34, 95); ctx.strokeRect(2525, 1495, 34, 95);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(2525, 1525, 34, 18); ctx.fillRect(2525, 1560, 34, 16);
      ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(2542, 1488, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      var shakeElapsed = nowT - (ui.treeShakeAt || 0);
      FRUIT_TREES.forEach(function (tr, idx) {
        var sh = (shakeElapsed < 420 && ui.treeShakeIdx === idx) ? Math.sin(shakeElapsed * 0.08) * 6 : 0;
        drawFruitTree(ctx, tr.x, tr.y, tr.col, sh);
        animHotspots.push({ kind: "tree", treeIdx: idx, label: "🍎 木をゆする [A]", x: tr.x, y: tr.y, r: 42 });
      });

      var placedIcons = [];
      for (var gi = 0; gi < isl.outGrid.length && placedIcons.length < 16; gi++) {
        var fid = isl.outGrid[gi];
        if (!fid || fid === "f_apple_tree" || fid === "f_yellow_tent") continue;
        var fObj = findFurn(fid);
        if (fObj) placedIcons.push(fObj);
      }
      ctx.font = "26px sans-serif"; ctx.textAlign = "center";
      placedIcons.forEach(function (fObj, idx) {
        var fx = 1220 + (idx % 4) * 145;
        var fy = 1220 + Math.floor(idx / 4) * 86;
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath(); ctx.ellipse(fx, fy + 8, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(fObj.icon, fx, fy + 5);
      });

      FLOWER_BEDS.forEach(function (fb) {
        ctx.font = "22px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(fb.icons, fb.x, fb.y);
        animHotspots.push({ kind: "flowerbed", label: "🚿 水やり [A]", x: fb.x, y: fb.y - 6, r: 42 });
      });

      FISH_SPOTS.forEach(function (fs, idx) {
        var fx = fs.x + Math.sin(t * 1.4 + idx) * 14;
        var fy = fs.y + Math.cos(t * 1.7 + idx) * 5;
        ctx.fillStyle = "rgba(8,47,73,0.48)";
        ctx.beginPath(); ctx.ellipse(fx, fy, 15, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.78)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(fx, fy, 12 + ((t * 12 + idx * 4) % 12), 0, Math.PI * 2); ctx.stroke();
        animHotspots.push({ kind: "fish", label: "🎣 " + fs.area + "でつる [A]", x: fx, y: fy, r: 46 });
      });

      for (var di = 0; di < ui.digSpots.length; di++) {
        var ds = ui.digSpots[di];
        if (nowT < (ds.dugUntil || 0)) continue;
        ctx.save();
        ctx.strokeStyle = "#78350f"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ds.x - 10, ds.y - 8); ctx.lineTo(ds.x + 10, ds.y + 8);
        ctx.moveTo(ds.x + 10, ds.y - 8); ctx.lineTo(ds.x - 10, ds.y + 8);
        ctx.moveTo(ds.x, ds.y - 12); ctx.lineTo(ds.x, ds.y + 12);
        ctx.stroke();
        ctx.fillStyle = "rgba(250,204,21," + (0.4 + 0.4 * Math.sin(t * 4 + di)) + ")";
        ctx.beginPath(); ctx.arc(ds.x, ds.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        animHotspots.push({ kind: "dig", spot: ds, label: "⛏️ 化石をほる [A]", x: ds.x, y: ds.y, r: 36 });
      }

      for (var rki = 0; rki < ui.rockSpots.length; rki++) {
        var rk = ui.rockSpots[rki];
        var ready = nowT >= (rk.hitUntil || 0);
        ctx.save();
        ctx.fillStyle = ready ? "#64748b" : "#94a3b8";
        ctx.beginPath(); ctx.ellipse(rk.x, rk.y, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#334155"; ctx.lineWidth = 2.5; ctx.stroke();
        if (ready) {
          ctx.fillStyle = "#fde047";
          ctx.beginPath(); ctx.arc(rk.x - 6, rk.y - 4, 3.5, 0, Math.PI * 2); ctx.arc(rk.x + 7, rk.y + 2, 3, 0, Math.PI * 2); ctx.fill();
          animHotspots.push({ kind: "rock", rock: rk, label: "⛏️ 岩をたたく [A]", x: rk.x, y: rk.y, r: 38 });
        }
        ctx.restore();
      }

      for (var bi = 0; bi < ui.beachItems.length; bi++) {
        var bit = ui.beachItems[bi];
        if (nowT < (bit.pickedUntil || 0)) continue;
        ctx.save();
        ctx.globalAlpha = 0.68 + 0.32 * Math.sin(t * 3.5 + bi);
        ctx.font = "22px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(bit.icon, bit.x, bit.y + Math.sin(t * 2 + bi) * 2.5);
        ctx.restore();
        animHotspots.push({ kind: "beach", item: bit, label: (bit.kind === "starfrag" ? "⭐ ひろう [A]" : "🐚 ひろう [A]"), x: bit.x, y: bit.y, r: 34 });
      }

      for (var bui = 0; bui < ui.islandBugs.length; bui++) {
        var bg = ui.islandBugs[bui];
        if (nowT < (bg.caughtUntil || 0)) continue;
        bg.x += bg.vx; bg.y += bg.vy + Math.sin(t * 4 + bui) * 0.4;
        if (bg.x < 260 || bg.x > WORLD_W - 260) bg.vx *= -1;
        if (bg.y < 240 || bg.y > WORLD_H - 360) bg.vy *= -1;
        ctx.font = "22px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(bg.icon, bg.x, bg.y);
        animHotspots.push({ kind: "bug", bug: bg, label: "🦋 むしあみ [A]", x: bg.x, y: bg.y, r: 36 });
      }

      if (pl.tx !== null && pl.ty !== null) {
        ctx.strokeStyle = "rgba(56,189,248,0.85)"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(pl.tx, pl.ty, 9 + Math.sin(t * 8) * 3, 0, Math.PI * 2); ctx.stroke();
      }

      walkState.actors.forEach(function (a) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < a.minX) { a.x = a.minX; a.vx = Math.abs(a.vx); }
        if (a.x > a.maxX) { a.x = a.maxX; a.vx = -Math.abs(a.vx); }
        if (a.y < a.minY) { a.y = a.minY; a.vy = Math.abs(a.vy); }
        if (a.y > a.maxY) { a.y = a.maxY; a.vy = -Math.abs(a.vy); }
        var bob = Math.abs(Math.sin(t * 4.5 + a.phase)) * -4.2;
        drawCuteResident(ctx, a.res, a.x, a.y, 1.05, bob, a.vx >= 0 ? 1 : -1);
        animHotspots.push({ kind: "resident", res: a.res, label: "💬 " + a.res.name + "と話す [A]", x: a.x, y: a.y, r: 34 });
      });

      var pBob = pl.moving ? Math.abs(Math.sin(pl.walkPhase)) * -5.8 : Math.sin(t * 4.2) * 1.8;
      drawPlayerAvatar(ctx, curOut, pl.x, pl.y, pBob);
      var toolIconMap = { rod: "🎣", net: "🦋", shovel: "⛏️", water: "🚿" };
      if (toolIconMap[ui.handTool]) {
        ctx.font = "19px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(toolIconMap[ui.handTool], pl.x + (pl.dir >= 0 ? 20 : -20), pl.y - 6 + pBob);
      }

      var bestHs = null, bestD = 92;
      for (var hi = 0; hi < animHotspots.length; hi++) {
        var cand = animHotspots[hi];
        var dd = Math.hypot(pl.x - cand.x, pl.y - cand.y);
        var lim = (cand.kind === "fish" || cand.kind === "room" || cand.kind === "museum" || cand.kind === "minigame_gate") ? 115 : 88;
        if (dd < lim && dd < bestD) { bestD = dd; bestHs = cand; }
      }
      ui.nearTarget = bestHs;
      if (bestHs) {
        var lbl = bestHs.label || "✨ しらべる [A]";
        ctx.save();
        ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
        var tw = Math.max(92, lbl.length * 10.5 + 16);
        var bx = bestHs.x, by = bestHs.y - 42;
        ctx.fillStyle = "rgba(15,23,42,0.9)";
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - tw / 2, by - 15, tw, 24, 11) : ctx.fillRect(bx - tw / 2, by - 15, tw, 24); ctx.fill();
        ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = "#fef08a"; ctx.fillText(lbl, bx, by + 1);
        ctx.restore();
      }
      if (ui.actionFx && nowT < ui.actionFx.until) {
        ctx.save();
        ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a"; ctx.fillText(ui.actionFx.icon + " " + ui.actionFx.text, ui.actionFx.x + 1, ui.actionFx.y + 1);
        ctx.fillStyle = "#fef08a"; ctx.fillText(ui.actionFx.icon + " " + ui.actionFx.text, ui.actionFx.x, ui.actionFx.y);
        ctx.restore();
      }

      ctx.restore();

      if (stLink.meteorActive) {
        ctx.save();
        ctx.strokeStyle = "rgba(254,240,138,0.85)"; ctx.lineWidth = 2;
        var mx = ((t * 210) % (VW + 180)) - 90;
        var my = 32 + ((Math.floor(t * 0.7) * 53) % 70);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 36, my - 12); ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = "rgba(15,23,42,0.82)";
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(12, 12, 238, 30, 14) : ctx.fillRect(12, 12, 238, 30); ctx.fill();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = "bold 12px sans-serif"; ctx.fillStyle = "#fef08a"; ctx.textAlign = "left";
      ctx.fillText(ui.currentZoneName + (isDash ? " 🏃" : ""), 22, 31);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "rgba(15,23,42,0.82)";
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(MM_X - 4, MM_Y - 4, MM_W + 8, MM_H + 22, 10) : ctx.fillRect(MM_X - 4, MM_Y - 4, MM_W + 8, MM_H + 22); ctx.fill();
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#0ea5e9"; ctx.fillRect(MM_X, MM_Y, MM_W, MM_H);
      ctx.fillStyle = "#4ade80"; ctx.fillRect(MM_X + 10, MM_Y + 8, MM_W - 20, MM_H - 22);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(MM_X + Math.round((1050 / WORLD_W) * MM_W), MM_Y + 8, 5, MM_H - 12);
      ctx.fillStyle = "#fde68a"; ctx.fillRect(MM_X + 10, MM_Y + MM_H - 15, MM_W - 20, 10);
      ISLAND_ZONES.forEach(function (z) {
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(MM_X + (z.x / WORLD_W) * MM_W - 2, MM_Y + (z.y / WORLD_H) * MM_H - 2, 4, 4);
      });
      walkState.actors.forEach(function (a) {
        ctx.fillStyle = "#f472b6";
        ctx.beginPath(); ctx.arc(MM_X + (a.x / WORLD_W) * MM_W, MM_Y + (a.y / WORLD_H) * MM_H, 2.5, 0, Math.PI * 2); ctx.fill();
      });
      var pxm = MM_X + (pl.x / WORLD_W) * MM_W, pym = MM_Y + (pl.y / WORLD_H) * MM_H;
      ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(pxm, pym, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "bold 10px sans-serif"; ctx.fillStyle = "#e2e8f0"; ctx.textAlign = "center";
      ctx.fillText("🗺️ 島マップ(タップ移動)", MM_X + MM_W / 2, MM_Y + MM_H + 13);
      ctx.restore();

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

    canvas.onclick = function (ev) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: VW, height: VH };
      var sx = ((ev.clientX || 0) - rect.left) * (VW / Math.max(1, rect.width || VW));
      var sy = ((ev.clientY || 0) - rect.top) * (VH / Math.max(1, rect.height || VH));

      if (sx >= MM_X - 4 && sx <= MM_X + MM_W + 4 && sy >= MM_Y - 4 && sy <= MM_Y + MM_H + 18) {
        var jx = Math.max(180, Math.min(WORLD_W - 180, ((sx - MM_X) / MM_W) * WORLD_W));
        var jy = Math.max(210, Math.min(WORLD_H - 160, ((sy - MM_Y) / MM_H) * WORLD_H));
        ui.player.x = jx; ui.player.y = jy; ui.player.tx = null; ui.player.ty = null; ui.player.pendingObj = null;
        ui.currentZoneName = detectZoneName(jx, jy);
        se("cursor");
        return;
      }

      var wx = sx + ui.camX;
      var wy = sy + ui.camY;
      for (var i = animHotspots.length - 1; i >= 0; i--) {
        var hs = animHotspots[i];
        var ddx = wx - hs.x, ddy = wy - hs.y;
        if (ddx * ddx + ddy * ddy <= hs.r * hs.r) {
          var dist = Math.hypot(ui.player.x - hs.x, ui.player.y - hs.y);
          if (dist <= 120) {
            executeIslandHotspot(hs, container, isStandalone);
          } else {
            ui.player.tx = Math.max(150, Math.min(WORLD_W - 150, hs.x));
            ui.player.ty = Math.max(185, Math.min(WORLD_H - 145, hs.y + 20));
            ui.player.pendingObj = hs;
          }
          return;
        }
      }
      ui.player.tx = Math.max(150, Math.min(WORLD_W - 150, wx));
      ui.player.ty = Math.max(185, Math.min(WORLD_H - 145, wy));
      ui.player.pendingObj = null;
    };
  }

  function talkWithResident(r, container, isStandalone) {
    if (!r) return;
    var line = r.lines[Math.floor(Math.random() * r.lines.length)];
    var giftNote = "";
    bumpRequest("talk");
    var msNote = "";
    if (!isl.talkedToday[r.id]) {
      isl.talkedToday[r.id] = true;
      isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
      addPts(10);
      msNote = checkResidentMilestones(r);
      se(msNote ? "fanfare" : "spark");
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
    ui.speech = { res: r, text: line, giftNote: [giftNote, msNote].filter(Boolean).join(" ／ ") };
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
      '  <button type="button" id="v16-isl-synergy" class="v16-isl-btn mint" style="padding:3px 10px;">🌟 学び連動ボード</button>' +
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

    // --- 1 & 2. そとの島 / リゾート客室＆マイハウス ---
    if (ui.tab === "out" || ui.tab === "room") {
      var isOut = ui.tab === "out";
      var grid = isOut ? isl.outGrid : isl.roomGrid;
      var themes = isOut ? SKY_THEMES : ROOM_THEMES;
      var curThId = isOut ? isl.skyTheme : isl.roomTheme;
      var curTh = themes.find(function (x) { return x.id === curThId; }) || themes[0];
      var areaItems = CATALOG.filter(function (c) { return c.area === (isOut ? "out" : "room"); });
      if (!areaItems.some(function (c) { return c.id === ui.selectedFurn; })) ui.selectedFurn = areaItems[0].id;

      // 島スタンプ（きょうの日替わり目標）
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
          '  <div style="font-weight:900;color:#0f766e;font-size:13px;">🎫 きょうの島スタンプ（達成で✨pt＆💎星のかけら！）</div>' +
          '  <div class="v16-mile-grid">' + mCards + '</div>' +
          '</div>';
      }

      // ライブ島ビュー（そとの島タブ上部に表示）
      var liveSceneHtml = "";
      if (isOut) {
        var stLinkNow = getStudyLinkStatus();
        var zoneBtns = ISLAND_ZONES.map(function (z) {
          return '<button type="button" class="v16-isl-btn sec" style="padding:3px 8px;font-size:11px;" data-izone="' + z.id + '">' + esc(z.name) + '</button>';
        }).join("");
        var quizBoxHtml = "";
        if (ui.studyQuizModal && ui.studyQuizModal.q) {
          var qm = ui.studyQuizModal.q;
          quizBoxHtml =
            '<div class="v16-isl-card" style="border:2px solid #38bdf8;background:linear-gradient(180deg,#eff6ff,#fff);">' +
            '  <div style="font-weight:900;color:#0369a1;margin-bottom:6px;">📘 学びのクイズ石碑（正解で島素材＋スターPt＋流星ブースト＆RPG回復！）</div>' +
            '  <div style="font-weight:800;font-size:13.5px;color:#0f172a;margin-bottom:8px;">' + esc(qm.q) + '</div>' +
            '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;">' +
            qm.opts.map(function (op, oi) {
              return '<button type="button" class="v16-isl-btn sec" data-iqans="' + oi + '"' + (ui.studyQuizModal.answered ? ' disabled' : '') + '>' + (oi + 1) + '. ' + esc(op) + '</button>';
            }).join("") +
            '  </div>' +
            (ui.studyQuizModal.resultMsg ? '<div style="margin-top:8px;font-weight:800;color:#0f766e;font-size:12.5px;">' + esc(ui.studyQuizModal.resultMsg) + '</div>' : '') +
            '  <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">' +
            '    <button type="button" id="v16-iq-next" class="v16-isl-btn sun">🔄 つぎの問題</button>' +
            '    <button type="button" id="v16-iq-close" class="v16-isl-btn sec">とじる</button>' +
            '  </div>' +
            '</div>';
        }
        liveSceneHtml =
          quizBoxHtml +
          '<div class="v16-isl-canvas-wrap">' +
          '  <canvas id="v16-island-canvas" class="v16-isl-canvas" width="900" height="440"></canvas>' +
          '  <div class="v16-isl-float-bar">' +
          '    <span class="v16-isl-rank-badge">🌟 島ひょうばん ' + "★".repeat(rankInfo.rank) + '（' + esc(rankInfo.label) + '）</span>' +
          '    <span class="v16-isl-rank-badge" style="border-color:#a855f7;color:#6b21a8;">🌠 学びブーストLv.' + stLinkNow.level + '（レア率+' + Math.round(stLinkNow.rareBonus * 100) + '%）</span>' +
          '  </div>' +
          '</div>' +
          '<div class="v16-isl-quick-acts" style="align-items:center;">' +
          '  <div style="display:inline-flex;gap:3px;align-items:center;background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:10px;padding:3px 6px;">' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 8px;" data-iwalk="left">◀</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 8px;" data-iwalk="up">▲</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 8px;" data-iwalk="down">▼</button>' +
          '    <button type="button" class="v16-isl-btn sec" style="padding:3px 8px;" data-iwalk="right">▶</button>' +
          '    <button type="button" id="v16-dash-toggle" class="v16-isl-btn ' + (ui.dashMode ? "sun" : "sec") + '" style="padding:3px 8px;font-size:11px;">🏃' + (ui.dashMode ? "ダッシュON" : "歩く") + '</button>' +
          '  </div>' +
          '  <button type="button" id="v16-act-nearest" class="v16-isl-btn sun">✨ まわりをしらべる (A)</button>' +
          '  <div style="display:inline-flex;gap:3px;flex-wrap:wrap;">' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "auto" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="auto">✋てぶら</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "rod" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="rod">🎣つりざお</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "net" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="net">🦋むしあみ</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "shovel" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="shovel">⛏️スコップ</button>' +
          '    <button type="button" class="v16-isl-btn ' + (ui.handTool === "water" ? "mint" : "sec") + '" style="padding:4px 8px;font-size:11.5px;" data-htool="water">🚿じょうろ</button>' +
          '  </div>' +
          '  <button type="button" id="v16-toggle-grid" class="v16-isl-btn sec">' + (ui.showEditGrid ? '▲ 模様替えマスをたたむ' : '▼ 島を模様替えする') + '</button>' +
          '</div>' +
          '<div class="v16-isl-card" style="padding:8px 10px;">' +
          '  <div style="font-size:11.5px;font-weight:800;color:#0f766e;margin-bottom:5px;">🧭 広大な島エリア案内（9エリア・歩きでもタップでも移動OK！）</div>' +
          '  <div style="display:flex;flex-wrap:wrap;gap:4px;">' + zoneBtns + '</div>' +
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
      var badgeCnt = Object.keys(isl.resBadges || {}).length;
      var rRows = RESIDENTS.map(function (r) {
        var unlocked = !!isl.unlockedRes[r.id];
        var lv = isl.hearts[r.id] || 0;
        var prog = isl.reqProgress[r.id] || 0;
        var done = !!isl.reqDoneToday[r.id];
        var hasBadge = !!(isl.resBadges && isl.resBadges[r.id]);
        var stOk = isStageReqMet(r.reqStage);
        var heartBar = unlocked ? ('<div style="width:120px;height:6px;background:#ffe4e6;border-radius:999px;overflow:hidden;margin-top:3px;"><div style="height:100%;width:' + Math.min(100, lv * 10) + '%;background:linear-gradient(90deg,#fb7185,#e11d48);"></div></div>') : "";
        var lockText = r.gachaOnly
          ? '✨ 星ガチャで招待できる特別な住民！'
          : (!stOk ? ('🔒 RPG本編 ステージ' + r.reqStage + '到達で招待解放（現在S' + getIslandReachedStage() + '）') : ('招待コスト：✨' + r.costPts + ' pt' + (r.reqStage ? '（S' + r.reqStage + '到達特典！）' : '')));
        var actionBtns = unlocked
          ? '<button type="button" class="v16-isl-btn mint" data-rtalk="' + r.id + '">💬 はなす</button><button type="button" class="v16-isl-btn" data-rgift="' + r.id + '">🍰 スイーツ贈る</button>'
          : (r.gachaOnly
              ? '<button type="button" class="v16-isl-btn" data-rgacha="1">💎 ガチャへ</button>'
              : (stOk ? '<button type="button" class="v16-isl-btn sun" data-rinv="' + r.id + '">💌 島に招待(' + r.costPts + 'pt)</button>' : '<button type="button" class="v16-isl-btn sec" disabled>🔒 S' + r.reqStage + '到達で解放</button>'));
        return '<div class="v16-res-card" style="background:' + (unlocked ? "#fff" : "#f8fafc") + ';opacity:' + (unlocked ? "1" : ".78") + ';">' +
          '<div style="display:flex;align-items:center;gap:10px;">' +
          '  <div style="width:46px;height:46px;border-radius:50%;background:' + r.color + ';display:flex;align-items:center;justify-content:center;font-size:25px;border:2px solid #fff;">' + r.icon + '</div>' +
          '  <div>' +
          '    <div style="font-weight:900;font-size:14px;">' + esc(r.name) + '（' + esc(r.type) + '）' + (unlocked ? ' <span style="color:#e11d48;font-size:12px;">❤️Lv.' + lv + '/10</span>' : '') + (hasBadge ? ' <span style="font-size:11px;background:#fef3c7;color:#b45309;padding:1px 6px;border-radius:999px;">🏅絆バッジ</span>' : '') + '</div>' +
          '    <div style="font-size:11px;color:#64748b;">好き：' + esc(r.fav || "のんびり") + ' ／ ' + (unlocked ? ('おねがい：' + esc(r.request.text) + '（' + (done ? '✅達成済！' : (prog + '/' + r.request.goal)) + '）') : lockText) + '</div>' +
          heartBar +
          '  </div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + actionBtns + '</div></div>';
      }).join("");
      mainHtml = speechHtml + '<div class="v16-isl-card"><div style="font-weight:900;color:#0f766e;margin-bottom:4px;">🐾 どうぶつ住民（全' + RESIDENTS.length + '体 ／ 🏅絆バッジ獲得 ' + badgeCnt + '個）</div><div style="font-size:11.5px;color:#475569;margin-bottom:8px;">❤️Lv.3素材ボーナス・Lv.5記念バッジ・Lv.8RPG本編応援UP・Lv.10大親友ボーナス！S5/S10到達で特別住民も登場！</div>' + rRows + '</div>';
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
      var dBonus = calcDecorBonus();
      var bonusBar = '<div style="padding:8px 10px;border-radius:11px;background:#ecfdf5;border:1.5px solid #6ee7b7;margin-bottom:8px;font-size:12px;color:#065f46;font-weight:700;">' +
        '✨ 設置済みインテリア常時ボーナス：ミニゲームPt +' + dBonus.studyBonusPct + '% ／ RPG経験値＆G +' + dBonus.rpgBonusPct + '% ／ 島レア発見 +' + dBonus.gatherRarePct + '%（島やお部屋に飾ると自動発動！）</div>';
      var diyRows = DIY_RECIPES.map(function (rc) {
        var owned = rc.outfitId ? !!isl.ownedOutfits[rc.outfitId] : !!isl.ownedFurn[rc.outId];
        var stOk = isStageReqMet(rc.reqStage);
        var can = stOk && isl.mats.wood >= rc.need.wood && isl.mats.petal >= rc.need.petal && isl.mats.star >= rc.need.star;
        var catTag = rc.cat ? ('<span style="font-size:10px;background:#e0f2fe;color:#0369a1;padding:1px 6px;border-radius:999px;margin-right:4px;">' + esc(rc.cat) + '</span>') : "";
        var stTag = rc.reqStage ? ('<span style="font-size:10px;background:' + (stOk ? '#dcfce7;color:#166534' : '#fef3c7;color:#b45309') + ';padding:1px 6px;border-radius:999px;margin-left:4px;">' + (stOk ? 'S' + rc.reqStage + '解放済' : '🔒S' + rc.reqStage + '到達') + '</span>') : "";
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:#fff;border:1.5px solid ' + (stOk ? '#bbf7d0' : '#fde68a') + ';margin-bottom:6px;opacity:' + (stOk ? '1' : '.78') + ';">' +
          '<div>' + catTag + '<strong>' + rc.icon + ' ' + esc(rc.name) + '</strong>' + stTag + ' <span style="font-size:11px;color:#64748b;">（🪵木' + rc.need.wood + '・🌸花' + rc.need.petal + '・✨星粉' + rc.need.star + '）</span></div>' +
          '<button type="button" class="v16-isl-btn ' + (can && !owned ? "mint" : "sec") + '" data-diy="' + rc.id + '"' + ((owned || !stOk) ? " disabled" : "") + '>' + (owned ? "✅ 作成済" : (!stOk ? ("🔒 S" + rc.reqStage + "到達") : "🔨 DIYする！")) + '</button>' +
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
        '<div class="v16-isl-card"><div style="font-weight:900;color:#0f766e;margin-bottom:6px;">🔨 切り株DIYクラフト工房（全' + DIY_RECIPES.length + '種・累計 ' + (isl.diyCount || 0) + ' 回）</div>' + bonusBar + diyRows + '</div>' +
        '<div class="v16-isl-card"><div style="font-weight:900;color:#be185d;margin-bottom:8px;">👗 おしゃれアバターきせかえ</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:8px;">' + outRows + '</div></div>';
    }

    // --- 6. ずかん（5カテゴリ総合ミュージアム＆段階報酬） ---
    else if (ui.tab === "dex") {
      var sum = getDexSummary();
      var fOwned = Object.keys(isl.ownedFurn || {}).length;
      var musCnt = Object.keys(isl.museumDonated || {}).length;
      var msCards = DEX_MILESTONES.map(function (ms) {
        var ok = sum.totalPct >= ms.pct;
        var cl = !!(isl.dexClaimed && isl.dexClaimed[ms.id]);
        return '<div style="padding:7px 9px;border-radius:11px;border:1.5px solid ' + (ok && !cl ? '#f59e0b' : '#cbd5e1') + ';background:' + (cl ? '#f1f5f9' : '#fff') + ';display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<div><div style="font-weight:800;font-size:12px;">🏆 ' + ms.pct + '% ' + esc(ms.title) + '</div><div style="font-size:10.5px;color:#64748b;">✨+' + ms.pts + 'pt・💎+' + ms.gems + (ms.rpgItem ? ('・🎒' + ms.rpgItem[0] + '×' + ms.rpgItem[1]) : '') + '</div></div>' +
          (cl ? '<span style="font-size:11px;color:#10b981;font-weight:800;">✅受取済</span>' : (ok ? '<button type="button" class="v16-isl-btn sun" data-dexclaim="' + ms.id + '">🎁 受取</button>' : '<span style="font-size:11px;color:#94a3b8;">🔒' + ms.pct + '%</span>')) +
        '</div>';
      }).join("");
      var cCards = CRITTERS.map(function (c) {
        var cnt = isl.dexCritters[c.id] || 0;
        var don = !!(isl.museumDonated && isl.museumDonated["c_" + c.id]);
        return '<div style="padding:8px;border-radius:12px;border:1.5px solid ' + (don ? "#facc15" : "#bae6fd") + ';background:#fff;text-align:center;opacity:' + (cnt ? "1" : ".48") + ';">' +
          '<div style="font-size:24px;">' + (cnt ? c.icon : "❓") + '</div>' +
          '<div style="font-size:11.5px;font-weight:800;">' + esc(cnt ? c.name : "未発見") + '</div>' +
          '<div style="font-size:10px;color:#f59e0b;">' + "★".repeat(c.rarity || 1) + '</div>' +
          '<div style="font-size:10px;color:#64748b;">' + (cnt ? (cnt + "匹" + (don ? "・🏛️寄贈済" : "")) : (c.kind === "fish" ? "🎣 星つり" : "🦋 虫あみ")) + '</div>' +
        '</div>';
      }).join("");
      var fCards = FOSSILS.map(function (fs) {
        var cnt = (isl.dexFossils && isl.dexFossils[fs.id]) || 0;
        var don = !!(isl.museumDonated && isl.museumDonated["f_" + fs.id]);
        return '<div style="padding:8px;border-radius:12px;border:1.5px solid ' + (don ? "#facc15" : "#bae6fd") + ';background:#fff;text-align:center;opacity:' + (cnt ? "1" : ".48") + ';" title="' + esc(cnt ? fs.trivia : "スコップで発掘") + '">' +
          '<div style="font-size:24px;">' + (cnt ? fs.icon : "❓") + '</div>' +
          '<div style="font-size:11.5px;font-weight:800;">' + esc(cnt ? fs.name : "未発掘") + '</div>' +
          '<div style="font-size:10px;color:#64748b;">' + (cnt ? (cnt + "個" + (don ? "・🏛️寄贈済" : "・未寄贈")) : "⛏️ スコップで発掘") + '</div>' +
          (cnt ? '<div style="font-size:9.5px;color:#0f766e;margin-top:2px;line-height:1.3;">' + esc(fs.trivia) + '</div>' : '') +
        '</div>';
      }).join("");
      var flCards = CATALOG.filter(function (c) { return !!c.flower; }).map(function (fl) {
        var got = !!(isl.dexFlowers && isl.dexFlowers[fl.id]) || !!(isl.ownedFurn && isl.ownedFurn[fl.id]);
        return '<div style="padding:7px;border-radius:11px;border:1.5px solid #f9a8d4;background:#fff;text-align:center;opacity:' + (got ? "1" : ".48") + ';">' +
          '<div style="font-size:22px;">' + (got ? fl.icon : "🌱") + '</div>' +
          '<div style="font-size:11px;font-weight:800;">' + esc(got ? fl.name : "未開花") + '</div>' +
        '</div>';
      }).join("");
      var diyCards = DIY_RECIPES.map(function (rc) {
        var got = !!(isl.craftedRecipes && isl.craftedRecipes[rc.id]) || (rc.outfitId ? !!isl.ownedOutfits[rc.outfitId] : !!isl.ownedFurn[rc.outId]);
        return '<div style="padding:7px;border-radius:11px;border:1.5px solid #a7f3d0;background:#fff;text-align:center;opacity:' + (got ? "1" : ".48") + ';">' +
          '<div style="font-size:20px;">' + (got ? rc.icon : "🔨") + '</div>' +
          '<div style="font-size:10.5px;font-weight:800;">' + esc(got ? rc.name : "未作成") + '</div>' +
        '</div>';
      }).join("");
      mainHtml =
        '<div class="v16-isl-card">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
        '    <div style="font-weight:900;color:#0f766e;">🏛️ 星空ミュージアム総合図鑑：' + sum.totalFound + ' / ' + sum.totalMax + '（' + sum.totalPct + '%） ／ 寄贈 ' + musCnt + '/' + (CRITTERS.length + FOSSILS.length) + '</div>' +
        '    <button type="button" id="v16-donate-all" class="v16-isl-btn sun">🏛️ まとめて寄贈する</button>' +
        '  </div>' +
        '  <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-bottom:8px;"><div style="height:100%;width:' + sum.totalPct + '%;background:linear-gradient(90deg,#10b981,#0ea5e9,#f59e0b);"></div></div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;margin-bottom:12px;">' + msCards + '</div>' +
        '  <div style="font-weight:900;color:#0f766e;margin-bottom:6px;">🦖 化石・星石図鑑（' + sum.fosFound + ' / ' + sum.fosMax + '）</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:8px;margin-bottom:12px;">' + fCards + '</div>' +
        '  <div style="font-weight:900;color:#0f766e;margin-bottom:6px;">🐠 いきもの図鑑（魚 ' + sum.fishFound + '/' + sum.fishMax + '・虫 ' + sum.bugFound + '/' + sum.bugMax + '） ／ 家具（' + fOwned + '/' + CATALOG.length + '）</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-bottom:12px;">' + cCards + '</div>' +
        '  <div style="font-weight:900;color:#be185d;margin-bottom:6px;">🌷 お花図鑑（' + sum.flowerFound + ' / ' + sum.flowerMax + '）</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-bottom:12px;">' + flCards + '</div>' +
        '  <div style="font-weight:900;color:#0369a1;margin-bottom:6px;">🔨 DIYレシピ図鑑（' + sum.diyDone + ' / ' + sum.diyMax + '）</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:6px;">' + diyCards + '</div>' +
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
    var synB = container.querySelector("#v16-isl-synergy");
    if (synB) synB.addEventListener("click", function () { if (SL.StudySynergy && SL.StudySynergy.openBoard) SL.StudySynergy.openBoard(); });
    container.querySelectorAll("[data-dexclaim]").forEach(function (db) {
      db.addEventListener("click", function () {
        var res = claimDexMilestone(db.getAttribute("data-dexclaim"));
        ui.msg = res.msg;
        renderInto(container, isStandalone);
      });
    });

    var spClose = container.querySelector("#v16-speech-close");
    if (spClose) spClose.addEventListener("click", function () { ui.speech = null; se("cursor"); renderInto(container, isStandalone); });

    // スローライフ島風・直接アクション＆移動パッド＆どうぐ持ち替え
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
        var step = ui.dashMode ? 68 : 44;
        if (dir === "left") { ui.player.x = Math.max(150, ui.player.x - step); ui.player.dir = -1; }
        else if (dir === "right") { ui.player.x = Math.min(WORLD_W - 150, ui.player.x + step); ui.player.dir = 1; }
        else if (dir === "up") ui.player.y = Math.max(185, ui.player.y - step);
        else if (dir === "down") ui.player.y = Math.min(WORLD_H - 145, ui.player.y + step);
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
    var dashBtn = container.querySelector("#v16-dash-toggle");
    if (dashBtn) dashBtn.addEventListener("click", function () { ui.dashMode = !ui.dashMode; se("cursor"); renderInto(container, isStandalone); });
    container.querySelectorAll("[data-izone]").forEach(function (zb) {
      zb.addEventListener("click", function () { warpToIslandZone(zb.getAttribute("data-izone"), container, isStandalone); });
    });
    var donBtn = container.querySelector("#v16-donate-all");
    if (donBtn) donBtn.addEventListener("click", function () { directDonateMuseum(container, isStandalone); });
    container.querySelectorAll("[data-iqans]").forEach(function (ab) {
      ab.addEventListener("click", function () {
        if (!ui.studyQuizModal || ui.studyQuizModal.answered) return;
        var pick = parseInt(ab.getAttribute("data-iqans"), 10);
        var qm = ui.studyQuizModal.q;
        ui.studyQuizModal.answered = true;
        if (pick === qm.ans) {
          isl.studyQuizSolvedToday = (isl.studyQuizSolvedToday || 0) + 1;
          isl.studyQuizStreak = (isl.studyQuizStreak || 0) + 1;
          isl.mats.wood += 2; isl.mats.petal += 2; isl.mats.star += 2;
          addPts(15); addGems(1);
          try { if (SL.State && SL.State.healAll) SL.State.healAll(); } catch (_) {}
          bumpRequest("quiz");
          ui.studyQuizModal.resultMsg = "🎉 大正解！ " + qm.exp + "（🪵木+2・🌸花+2・✨星粉+2・✨+15pt・💎+1・🌠流星ブーストUP！）";
          ui.msg = "📘 学びのクイズ石碑に正解！ 島とRPGの両方がパワーアップしたよ！";
          se("fanfare"); saveIsland();
        } else {
          isl.studyQuizStreak = 0;
          ui.studyQuizModal.resultMsg = "おしい！ 正解は「" + qm.opts[qm.ans] + "」。 " + qm.exp;
          se("wrong");
        }
        renderInto(container, isStandalone);
      });
    });
    var iqNext = container.querySelector("#v16-iq-next");
    if (iqNext) iqNext.addEventListener("click", function () { openIslandStudyQuiz(container, isStandalone); });
    var iqClose = container.querySelector("#v16-iq-close");
    if (iqClose) iqClose.addEventListener("click", function () { ui.studyQuizModal = null; se("cursor"); renderInto(container, isStandalone); });

    // 島スタンプ報酬受取
    container.querySelectorAll("[data-mile]").forEach(function (b) {
      b.addEventListener("click", function () {
        var mid = b.getAttribute("data-mile");
        var m = DAILY_MILES.find(function (x) { return x.id === mid; });
        if (!m || isl.mileClaimed[mid]) return;
        if ((isl.mileProgress[m.kind] || 0) < m.goal) return;
        isl.mileClaimed[mid] = true;
        addPts(m.pts);
        addGems(m.gems);
        ui.msg = "🎫 島スタンプ達成『" + m.title + "』！✨+" + m.pts + "pt ＆ 💎星のかけら+" + m.gems + " ゲット！";
        saveIsland(); se("fanfare"); renderInto(container, isStandalone);
      });
    });

    var hintB = container.querySelector("#v16-isl-hint");
    if (hintB) hintB.addEventListener("click", function () {
      ui.hintStep++;
      var tips = [
        "💡 ヒント1/4：島の上を歩く住民をタップしておしゃべりしよう！1日1回「突然のプレゼント」がもらえるよ！",
        "💡 ヒント2/4：リンゴの木をゆすったり、桟橋で星つりをするとDIY素材と『きょうの島スタンプ』がどんどん貯まるよ！",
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
          if (!isStageReqMet(item.reqStage)) { ui.msg = "🔒 RPG本編 ステージ" + item.reqStage + "到達で解放されます！"; se("wrong"); renderInto(container, isStandalone); return; }
          if (SL.V14StudyPark && SL.V14StudyPark.spendPoints && SL.V14StudyPark.spendPoints(item.cost)) {
            isl.ownedFurn[fid] = true;
            ui.msg = "✨ 『" + item.icon + " " + item.name + "』を解放しました！マスをタップして飾ろう！";
            se("fanfare");
          } else {
            ui.msg = "スターポイントが" + item.cost + "pt足りません！木ゆすり・星つり・島スタンプ・ガチャでも集まるよ！";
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
        var msG = checkResidentMilestones(r);
        ui.speech = { res: r, text: "わぁっ！大好きなスイーツありがとう！お返しに✨星粉をどうぞ！", giftNote: "❤️なかよしLv." + isl.hearts[r.id] + " ／ ✨星粉+1！" + (msG ? (" ／ " + msG) : "") };
        ui.msg = "🎁 " + r.icon + r.name + "にスイーツをプレゼント！（❤️Lv." + isl.hearts[r.id] + "）";
        bumpRequest("gift");
        addPts(12); saveIsland(); se("fanfare"); renderInto(container, isStandalone);
      });
    });
    container.querySelectorAll("[data-rinv]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rinv"); });
        if (!r) return;
        if (!isStageReqMet(r.reqStage)) { ui.msg = "🔒 RPG本編 ステージ" + r.reqStage + "到達で招待解放されます！"; se("wrong"); renderInto(container, isStandalone); return; }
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
        recordCritterDiscovery(pick);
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
      recordCritterDiscovery(pick);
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
        if (!isStageReqMet(rc.reqStage)) { ui.msg = "🔒 RPG本編 ステージ" + rc.reqStage + "到達でDIYレシピが解放されます！"; se("wrong"); renderInto(container, isStandalone); return; }
        if (isl.mats.wood < rc.need.wood || isl.mats.petal < rc.need.petal || isl.mats.star < rc.need.star) {
          ui.msg = "素材が足りません！木ゆすり・星つり・虫あみ・水やりで集めよう！"; se("wrong"); renderInto(container, isStandalone); return;
        }
        isl.mats.wood -= rc.need.wood; isl.mats.petal -= rc.need.petal; isl.mats.star -= rc.need.star;
        if (rc.outfitId) isl.ownedOutfits[rc.outfitId] = true;
        else isl.ownedFurn[rc.outId] = true;
        isl.diyCount = (isl.diyCount || 0) + 1;
        isl.craftedRecipes = isl.craftedRecipes || {};
        isl.craftedRecipes[rc.id] = true;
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
    _ver: 5,
    HEART_MILESTONES: HEART_MILESTONES,
    DEX_MILESTONES: DEX_MILESTONES,
    calcDecorBonus: calcDecorBonus,
    getDexSummary: getDexSummary,
    claimDexMilestone: claimDexMilestone,
    checkResidentMilestones: checkResidentMilestones,
    isStageReqMet: isStageReqMet,
    peekData: function () { return isl; },
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    ISLAND_ZONES: ISLAND_ZONES,
    FOSSILS: FOSSILS,
    getStudyLinkStatus: getStudyLinkStatus,
    warpToIslandZone: warpToIslandZone,
    directDigFossil: directDigFossil,
    directDonateMuseum: directDonateMuseum,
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
