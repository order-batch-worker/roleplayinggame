/* v19_explore_growth.js - Phase 123: Healing Spring, Hidden Chests, Elite Symbols & Growth Navigator */
(function () {
  if (typeof window === "undefined") return;
  window.SL = window.SL || {};
  var SL = window.SL;
  if (SL.V19ExploreGrowth && SL.V19ExploreGrowth._ver >= 2) return;

  var STYLE_ID = "v19-p123-explore-style";
  var BTN_ID = "v19-p123-nav-btn";
  var MODAL_ID = "v19-p123-nav-modal";

  // 1. 隠し宝箱（序盤〜中盤 7箇所）
  var HIDDEN_CHESTS = {
    field_start: [
      { id: "p123_hc_field_flower", x: 4,  y: 3,  hint: "北西の花畑の奥",       item: "めざまし草",     gold: 60,  text: "✨ 花畑の足元がきらめいていた！ 隠し宝箱から「めざまし草」と 60G をみつけた！" },
      { id: "p123_hc_field_swamp",  x: 20, y: 14, hint: "南東・毒沼のさらに奥", item: "どくけし草",     gold: 120, text: "✨ 草むらの奥に隠し宝箱を発見！「どくけし草」と 120G を手に入れた！" }
    ],
    shrine_wisdom: [
      { id: "p123_hc_shrine_nw",    x: 1,  y: 1,  hint: "北西の石壁の隅",       item: "星露の解毒薬",   gold: 140, text: "✨ 祠の隅に隠された星箱を発見！「星露の解毒薬」と 140G を手に入れた！" },
      { id: "p123_hc_shrine_se",    x: 13, y: 11, hint: "南東の柱のかげ",       item: "ひんやり軟膏",   gold: 110, text: "✨ 柱のかげに隠し宝箱を発見！「ひんやり軟膏」と 110G を手に入れた！" }
    ],
    continent_main: [
      { id: "p123_hc_cont_nw",      x: 3,  y: 5,  hint: "北西の花畑",           item: "しびれ消し草",   gold: 200, text: "✨ 大陸北西の花畑から隠し宝箱を発見！「しびれ消し草」と 200G を手に入れた！" },
      { id: "p123_hc_cont_mid",     x: 15, y: 14, hint: "中央南・毒沼の東抜け道", item: "ちえのしずく", gold: 250, text: "✨ 毒沼の先に隠し宝箱を発見！「ちえのしずく」と 250G を手に入れた！" },
      { id: "p123_hc_cont_se",      x: 25, y: 16, hint: "南東・黄の塔のさらに奥", item: "星輝の万能薬", gold: 350, text: "✨ 大陸南東の果てに星箱を発見！「星輝の万能薬」と 350G を手に入れた！" }
    ],
    tower_parallel: [
      { id: "p124_hc_tp_nw", x: 1,  y: 1,  hint: "青の塔・北西の氷角", item: "星輝の万能薬", gold: 280, text: "✨ 青の塔の北西に隠し星箱を発見！「星輝の万能薬」と 280G を手に入れた！" },
      { id: "p124_hc_tp_se", x: 13, y: 11, hint: "青の塔・南東の壁際", item: "ちえのしずく", gold: 260, text: "✨ 青の塔の南東から隠し宝箱を発見！「ちえのしずく」と 260G を手に入れた！" }
    ],
    tower_serial: [
      { id: "p124_hc_ts_nw", x: 1,  y: 1,  hint: "緑の塔・北西の隅",   item: "しびれ消し草", gold: 320, text: "✨ 緑の塔の北西に隠し星箱を発見！「しびれ消し草」と 320G を手に入れた！" },
      { id: "p124_hc_ts_se", x: 13, y: 11, hint: "緑の塔・南東の隅",   item: "まほうの聖水", gold: 340, text: "✨ 緑の塔の南東から隠し宝箱を発見！「まほうの聖水」と 340G を手に入れた！" }
    ],
    tower_unique: [
      { id: "p124_hc_tu_ne", x: 13, y: 1,  hint: "黄の塔・北東の隅",   item: "ひんやり軟膏", gold: 360, text: "✨ 黄の塔の北東に隠し星箱を発見！「ひんやり軟膏」と 360G を手に入れた！" },
      { id: "p124_hc_tu_sw", x: 1,  y: 11, hint: "黄の塔・南西の隅",   item: "いやしの風草", gold: 380, text: "✨ 黄の塔の南西から隠し宝箱を発見！「いやしの風草」と 380G を手に入れた！" }
    ],
    demon_castle_1f: [
      { id: "p124_hc_dc_sw", x: 1,  y: 12, hint: "魔城1F・南西の暗がり", item: "星輝の万能薬", gold: 550, text: "✨ 魔城南西の暗がりに隠し星箱を発見！「星輝の万能薬」と 550G を手に入れた！" },
      { id: "p124_hc_dc_se", x: 15, y: 12, hint: "魔城1F・南東の暗がり", item: "星くずの霊薬", gold: 600, text: "✨ 魔城南東の暗がりから隠し星箱を発見！「星くずの霊薬」と 600G を手に入れた！" }
    ]
  };

  // 2. 回復の泉スポット（マップタイル "h" と座標同期）
  var HEALING_SPRINGS = {
    field_start:     [{ id: "spring_field_east", x: 16, y: 6,  name: "草原の星露の泉",   hint: "東の橋を渡ってすぐ南" }],
    continent_main:  [{ id: "spring_cont_mid",   x: 15, y: 9,  name: "統合の癒やしの泉", hint: "中央街道の東わき" }],
    tower_parallel:  [{ id: "spring_tp_east",    x: 12, y: 7,  name: "青の塔・星氷の泉", hint: "中層・東回廊" }],
    tower_serial:    [{ id: "spring_ts_west",    x: 3,  y: 7,  name: "緑の塔・探究の泉", hint: "中層・西回廊" }],
    tower_unique:    [{ id: "spring_tu_east",    x: 12, y: 7,  name: "黄の塔・実践の泉", hint: "中層・東回廊" }],
    demon_castle_1f: [{ id: "spring_dc_south",   x: 10, y: 11, name: "魔城・星光の癒やし泉", hint: "南側・中央回廊の東わき" }]
  };

  // 3. 強敵シンボル（Phase 143: 全10探索マップ・計50体・全員個別キャラ付け＋徘徊/追跡/3回かわし逃げ切り対応）
  var ELITE_SYMBOLS = {
    "field_start": [
      {
        "id": "p123_elite_wolf",
        "flag": "p123_elite_wolf_clear",
        "x": 21,
        "y": 9,
        "recLv": 4,
        "stageNo": 1,
        "name": "👹 草原の孤狼・アルファ",
        "persona": "誇り高き孤高の狼",
        "baseId": "sporty_wolf",
        "hint": "東草原の南寄り",
        "hpMult": 1.75,
        "atkMult": 1.25,
        "defMult": 1.15,
        "expMult": 3,
        "goldMult": 3.5,
        "rewardItem": "ヴェノムダガー",
        "rewardGold": 160,
        "intro": "「ガルル……群れず、媚びず、ただ強者のみを待つ。草原の主『アルファ』に挑む覚悟はあるか！」",
        "winQuote": "「見事な牙だ……！ 旅人よ、その鋭き知恵をこれからも研ぎ澄ませ！」",
        "visual": {
          "shape": "wolf",
          "body": "#7f1d1d",
          "accent": "#fca5a5",
          "eye": "#fde047",
          "aura": "220,38,38"
        },
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e02",
        "flag": "p143_e02_clear",
        "recLv": 3,
        "stageNo": 1,
        "name": "🦊 暗算ギツネ・コンタ",
        "persona": "早口な暗算マニア",
        "baseId": "kazu_bomb",
        "hpMult": 1.55,
        "atkMult": 1.15,
        "defMult": 1.1,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "ひらめきの種",
        "rewardGold": 120,
        "intro": "「コンコンッ！ 3×7は21、21+19は40！ ぼくの暗算スピードに追いつけるかなっ！？」",
        "winQuote": "「きゅーん！ 計算負けしちゃったコン！ ひらめきの種あげるからまた勝負だコン！」",
        "visual": {
          "shape": "wolf",
          "body": "#c2410c",
          "accent": "#fed7aa",
          "eye": "#fef08a",
          "aura": "249,115,22"
        },
        "x": 1,
        "y": 14,
        "hint": "南西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e03",
        "flag": "p143_e03_clear",
        "recLv": 4,
        "stageNo": 1,
        "name": "🦉 語源フクロウ・ホー",
        "persona": "博識ぶる夜更かし先生",
        "baseId": "kotoba_maru",
        "hpMult": 1.6,
        "atkMult": 1.18,
        "defMult": 1.12,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "ちえのしずく",
        "rewardGold": 150,
        "intro": "「ホーホッホ、言葉の成り立ちを知らぬとは惜しいのう。わしが直々に一問授けようぞ！」",
        "winQuote": "「おお、見事な語彙力じゃ！ 眠気が吹き飛んだわい、ホーホッホ！」",
        "visual": {
          "shape": "wing",
          "body": "#5b21b6",
          "accent": "#ddd6fe",
          "eye": "#fde047",
          "aura": "139,92,246"
        },
        "x": 9,
        "y": 1,
        "hint": "北エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e04",
        "flag": "p143_e04_clear",
        "recLv": 5,
        "stageNo": 1,
        "name": "🐸 韻踏みガエル・ケロ韻",
        "persona": "ラップ口調の陽気なカエル",
        "baseId": "mebae_koro",
        "hpMult": 1.65,
        "atkMult": 1.18,
        "defMult": 1.14,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "特上かいふく草",
        "rewardGold": 180,
        "intro": "「チェケラッ！ 草原ビートで問題ヒット、きみの知恵見せてよグッドフィット！ ケロッ！」",
        "winQuote": "「イェーイ、完全ノックアウト！ 最高のライム＆知恵に拍手だケロ！」",
        "visual": {
          "shape": "slime",
          "body": "#15803d",
          "accent": "#86efac",
          "eye": "#fef08a",
          "aura": "34,197,94"
        },
        "x": 11,
        "y": 12,
        "hint": "南エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e05",
        "flag": "p143_e05_clear",
        "recLv": 6,
        "stageNo": 1,
        "name": "🦔 定規ハリネズミ・ミリ助",
        "persona": "1ミリも許さぬ几帳面",
        "baseId": "kazu_bomb",
        "hpMult": 1.68,
        "atkMult": 1.2,
        "defMult": 1.18,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "青銅の剣",
        "rewardGold": 200,
        "intro": "「ちょっと待った！ 君の立ち位置が中心から2ミリずれているぞ！ きっちり測り直す！」",
        "winQuote": "「うむ、誤差0.0ミリの完璧な一撃だった……認めよう、お見事だ！」",
        "visual": {
          "shape": "horn",
          "body": "#78350f",
          "accent": "#fde68a",
          "eye": "#f8fafc",
          "aura": "217,119,6"
        },
        "x": 16,
        "y": 4,
        "hint": "北東エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e06",
        "flag": "p143_e06_clear",
        "recLv": 7,
        "stageNo": 1,
        "name": "🐝 音符ミツバチ・フォルテ",
        "persona": "気合十分の指揮者ハチ",
        "baseId": "melody_bird",
        "hpMult": 1.7,
        "atkMult": 1.22,
        "defMult": 1.14,
        "expMult": 2.9,
        "goldMult": 3.3,
        "rewardItem": "旅人の服",
        "rewardGold": 220,
        "intro": "「ブーン！ フォルテッシモで行くぞっ！ 音の強弱とリズム、体で覚えているかーっ！」",
        "winQuote": "「ブラボー！ まさにフィナーレにふさわしい華麗な演奏だったブーン！」",
        "visual": {
          "shape": "wing",
          "body": "#a16207",
          "accent": "#fef08a",
          "eye": "#111827",
          "aura": "234,179,8"
        },
        "x": 4,
        "y": 7,
        "hint": "中央西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      }
    ],
    "shrine_wisdom": [
      {
        "id": "p123_elite_knight",
        "flag": "p123_elite_knight_clear",
        "x": 2,
        "y": 7,
        "recLv": 9,
        "stageNo": 2,
        "name": "👹 祠の重装番人・ギアロード",
        "persona": "律儀で堅物な古の騎士",
        "baseId": "gear_knight",
        "hint": "祠の西エリア",
        "hpMult": 1.7,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "目覚めの頭巾",
        "rewardGold": 280,
        "intro": "「止まれ。礼節と規律を重んじる祠の番人『ギアロード』、汝の実力を検分いたす！」",
        "winQuote": "「見事なる鍛錬なり。礼を失わぬ勇者に、この宝を託そう。」",
        "visual": {
          "shape": "golem",
          "body": "#374151",
          "accent": "#fbbf24",
          "eye": "#38bdf8",
          "aura": "234,179,8"
        },
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e08",
        "flag": "p143_e08_clear",
        "recLv": 8,
        "stageNo": 2,
        "name": "🕯️ 古文書ゴースト・ヨミ丸",
        "persona": "ささやき声の読書オタク",
        "baseId": "alpha_bat",
        "hpMult": 1.62,
        "atkMult": 1.18,
        "defMult": 1.12,
        "expMult": 2.7,
        "goldMult": 3,
        "rewardItem": "ちえのしずく",
        "rewardGold": 250,
        "intro": "「ひそひそ……そのページ、ちゃんと隅々まで読んだぁ……？ 読み落としは許さないよぉ……」",
        "winQuote": "「ふふっ、行間までしっかり読めてるね……いい読者さんだぁ……」",
        "visual": {
          "shape": "ghost",
          "body": "#312e81",
          "accent": "#a5b4fc",
          "eye": "#f472b6",
          "aura": "99,102,241"
        },
        "x": 13,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e09",
        "flag": "p143_e09_clear",
        "recLv": 10,
        "stageNo": 2,
        "name": "🧪 実験ウサギ・ビーカー",
        "persona": "すぐ混ぜたがる好奇心塊",
        "baseId": "flask_spirit",
        "hpMult": 1.66,
        "atkMult": 1.2,
        "defMult": 1.15,
        "expMult": 2.8,
        "goldMult": 3.1,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 310,
        "intro": "「ぴょんっ！ これとこれを混ぜたらどうなるかな！？ 予想を立ててから勝負だぴょん！」",
        "winQuote": "「大成功ーっ！ 仮説どおりのすごい結果が出たぴょん、メモメモ！」",
        "visual": {
          "shape": "slime",
          "body": "#0f766e",
          "accent": "#5eead4",
          "eye": "#fef08a",
          "aura": "20,184,166"
        },
        "x": 10,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e10",
        "flag": "p143_e10_clear",
        "recLv": 11,
        "stageNo": 2,
        "name": "🗿 歴史石像・ネンピョウ",
        "persona": "年号語呂合わせ大好き",
        "baseId": "chizu_golem",
        "hpMult": 1.72,
        "atkMult": 1.2,
        "defMult": 1.22,
        "expMult": 2.9,
        "goldMult": 3.2,
        "rewardItem": "学者のローブ",
        "rewardGold": 340,
        "intro": "「ゴゴゴ……いい国つくろう、鳴くよウグイス！ 時代の流れを語呂で刻み込めい！」",
        "winQuote": "「ゴゴッ……歴史の因果まで見通すとは、なかなかの歴史博士じゃな！」",
        "visual": {
          "shape": "golem",
          "body": "#57534e",
          "accent": "#d6d3d1",
          "eye": "#facc15",
          "aura": "168,162,158"
        },
        "x": 8,
        "y": 5,
        "hint": "中央エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "continent_main": [
      {
        "id": "p123_elite_dragon",
        "flag": "p123_elite_dragon_clear",
        "x": 25,
        "y": 10,
        "recLv": 16,
        "stageNo": 3,
        "name": "👹 大陸の蒼竜・エルダードラゴン",
        "persona": "威厳あふれる古の覇者",
        "baseId": "kotodama_dragon",
        "hint": "東大陸の奥地",
        "hpMult": 1.65,
        "atkMult": 1.22,
        "defMult": 1.18,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "フレイムエッジ",
        "rewardGold": 520,
        "intro": "「グオオオ……数多の時代を見届けし蒼竜『エルダードラゴン』。小さき者よ、翼に抗えるか！」",
        "winQuote": "「ほう……新しき世代の知恵は、古き竜の鱗すら貫くか。見事なり！」",
        "visual": {
          "shape": "dragon",
          "body": "#1d4ed8",
          "accent": "#93c5fd",
          "eye": "#fde047",
          "aura": "59,130,246"
        },
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e12",
        "flag": "p143_e12_clear",
        "recLv": 12,
        "stageNo": 3,
        "name": "🦅 英語ワシ・グラマー卿",
        "persona": "英語まじりのキザ紳士",
        "baseId": "global_griffin",
        "hpMult": 1.58,
        "atkMult": 1.18,
        "defMult": 1.14,
        "expMult": 2.6,
        "goldMult": 2.9,
        "rewardItem": "鋼の剣",
        "rewardGold": 360,
        "intro": "「ヘイ、チャレンジャー！ 君のボキャブラリーとスピーキング、トゥギャザーでテストしようぜ！」",
        "winQuote": "「ワンダフル＆エクセレント！ 君の英語センス、まさにファンタスティックだぜ！」",
        "visual": {
          "shape": "wing",
          "body": "#0369a1",
          "accent": "#bae6fd",
          "eye": "#fde047",
          "aura": "14,165,233"
        },
        "x": 1,
        "y": 3,
        "hint": "北西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e13",
        "flag": "p143_e13_clear",
        "recLv": 13,
        "stageNo": 3,
        "name": "🐢 地図ガメ・イードン",
        "persona": "マイペースな地理マニア",
        "baseId": "chizu_golem",
        "hpMult": 1.64,
        "atkMult": 1.15,
        "defMult": 1.24,
        "expMult": 2.6,
        "goldMult": 2.9,
        "rewardItem": "鉄の胸当て",
        "rewardGold": 390,
        "intro": "「のそのそ……北緯と東経、気候と特産品……急がずゆっくり地図を読み解こうじゃないかぁ。」",
        "winQuote": "「ほぅ……山も川も産業もつながって見えているんだねぇ。立派な旅人じゃ。」",
        "visual": {
          "shape": "golem",
          "body": "#166534",
          "accent": "#bbf7d0",
          "eye": "#fef08a",
          "aura": "22,163,74"
        },
        "x": 10,
        "y": 17,
        "hint": "南エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e14",
        "flag": "p143_e14_clear",
        "recLv": 14,
        "stageNo": 3,
        "name": "🎨 彩りスライム・パレっち",
        "persona": "おしゃれ命の芸術家気取り",
        "baseId": "palette_mimic",
        "hpMult": 1.6,
        "atkMult": 1.18,
        "defMult": 1.14,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "知恵のタクト",
        "rewardGold": 420,
        "intro": "「あらヤダ、色が足りなくってよ！ 補色と構図のセンス、わたくしがチェックしてあげるわ！」",
        "winQuote": "「マーベラスッ！ あなたの表現力、美術館に飾りたくなるほどステキよ！」",
        "visual": {
          "shape": "slime",
          "body": "#be185d",
          "accent": "#fbcfe8",
          "eye": "#fef08a",
          "aura": "236,72,153"
        },
        "x": 16,
        "y": 1,
        "hint": "北エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e15",
        "flag": "p143_e15_clear",
        "recLv": 14,
        "stageNo": 3,
        "name": "🍳 鉄鍋コック・ダシ王",
        "persona": "家庭科愛あふれる熱血料理人",
        "baseId": "apron_mage",
        "hpMult": 1.62,
        "atkMult": 1.2,
        "defMult": 1.16,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "特上かいふく草",
        "rewardGold": 440,
        "intro": "「へいらっしゃい！ 栄養バランスと火加減は命だぜ！ 段取りの良さを勝負で証明してみな！」",
        "winQuote": "「うまいっ！ 見事な手際だ！ これぞ五つ星の生活力ってもんだぜ！」",
        "visual": {
          "shape": "crown",
          "body": "#b45309",
          "accent": "#fef3c7",
          "eye": "#fef08a",
          "aura": "245,158,11"
        },
        "x": 5,
        "y": 11,
        "hint": "中央西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e16",
        "flag": "p143_e16_clear",
        "recLv": 15,
        "stageNo": 3,
        "name": "⚡ 回路ネコ・ワット",
        "persona": "ツンデレ気味の電気ネコ",
        "baseId": "bit_pipo",
        "hpMult": 1.62,
        "atkMult": 1.22,
        "defMult": 1.14,
        "expMult": 2.7,
        "goldMult": 3,
        "rewardItem": "ひらめきの種",
        "rewardGold": 470,
        "intro": "「べ、別にアンタと戦いたいわけじゃないニャ！ 直列と並列の違い、ちゃんと説明できるのニャ！？」",
        "winQuote": "「ふ、ふーん……まあ合格点あげてもいいニャ。ほら、これ持っていきニャ！」",
        "visual": {
          "shape": "wolf",
          "body": "#ca8a04",
          "accent": "#fef08a",
          "eye": "#38bdf8",
          "aura": "250,204,21"
        },
        "x": 18,
        "y": 14,
        "hint": "南エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e17",
        "flag": "p143_e17_clear",
        "recLv": 16,
        "stageNo": 3,
        "name": "🦁 記録魔ライオン・ダッシュ",
        "persona": "タイム計測命のスポ根隊長",
        "baseId": "olympia_lion",
        "hpMult": 1.68,
        "atkMult": 1.24,
        "defMult": 1.16,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "光のマント",
        "rewardGold": 500,
        "intro": "「うおおお！ 昨日の自分より0.1秒速く！ 全力ダッシュで知恵と体力をぶつけ合おうぜ！」",
        "winQuote": "「ナイスファイト！ 新記録更新だ！ その粘り強さ、キャプテン級だぜ！」",
        "visual": {
          "shape": "horn",
          "body": "#9a3412",
          "accent": "#fdba74",
          "eye": "#fde047",
          "aura": "234,88,12"
        },
        "x": 9,
        "y": 5,
        "hint": "北西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e18",
        "flag": "p143_e18_clear",
        "recLv": 17,
        "stageNo": 3,
        "name": "🦋 仮説チョウ・ナゼナ",
        "persona": "「なんで？」連発の不思議ちゃん",
        "baseId": "flask_spirit",
        "hpMult": 1.64,
        "atkMult": 1.2,
        "defMult": 1.16,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 540,
        "intro": "「ねえねえ、なんで空は青いの？ なんで雲は浮かぶの？ きみの『なぜ』を聞かせてよ〜！」",
        "winQuote": "「わぁっ、そうやって調べるんだね！ なんだかもっと世界が不思議でおもしろくなったよ！」",
        "visual": {
          "shape": "wing",
          "body": "#7e22ce",
          "accent": "#f0abfc",
          "eye": "#fef08a",
          "aura": "192,132,252"
        },
        "x": 20,
        "y": 6,
        "hint": "北東エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e19",
        "flag": "p143_e19_clear",
        "recLv": 18,
        "stageNo": 3,
        "name": "🤖 配線ロボ・バグゼロ",
        "persona": "敬語だが融通ゼロの機械",
        "baseId": "cyber_golem",
        "hpMult": 1.68,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "めぶきの葉",
        "rewardGold": 580,
        "intro": "「ピピッ。手順ノ論理エラーヲ検知シマシタ。順次・分岐・反復デ最適解ヲ示シテクダサイ。」",
        "winQuote": "「バグ件数ゼロヲ確認。アナタノ思考アルゴリズムハ極メテ優秀デス。」",
        "visual": {
          "shape": "golem",
          "body": "#0e7490",
          "accent": "#67e8f9",
          "eye": "#f43f5e",
          "aura": "6,182,212"
        },
        "x": 1,
        "y": 16,
        "hint": "南西エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e20",
        "flag": "p143_e20_clear",
        "recLv": 19,
        "stageNo": 3,
        "name": "🐺 銀翼オオカミ・ブースト",
        "persona": "負けず嫌いのライバル気質",
        "baseId": "swift_bunbuku",
        "hpMult": 1.7,
        "atkMult": 1.24,
        "defMult": 1.18,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "メタルキラーの剣",
        "rewardGold": 620,
        "intro": "「おっと、ようやく追いついたな！ 俺より先に塔へ行くつもりなら、ここで俺を超えていけ！」",
        "winQuote": "「くっ……今回はお前の勝ちだ！ 次会うときまでに俺ももっと強くなっとくぜ！」",
        "visual": {
          "shape": "wolf",
          "body": "#475569",
          "accent": "#e2e8f0",
          "eye": "#38bdf8",
          "aura": "148,163,184"
        },
        "x": 24,
        "y": 17,
        "hint": "南東エリア",
        "detectRange": 5,
        "patrolRadius": 4,
        "evadeNeeded": 3
      }
    ],
    "tower_parallel": [
      {
        "id": "p124_elite_tp",
        "flag": "p124_elite_tp_clear",
        "x": 2,
        "y": 7,
        "recLv": 20,
        "stageNo": 4,
        "name": "👹 氷彩の怪鳥・クロマロード",
        "persona": "美意識高き氷の貴公子",
        "baseId": "chroma_phoenix",
        "hint": "青の塔・西回廊",
        "hpMult": 1.65,
        "atkMult": 1.2,
        "defMult": 1.15,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "絶縁の雷マント",
        "rewardGold": 680,
        "intro": "「フッ……氷晶の羽根に映るは表現の美。粗雑な答えでは私の羽根一枚すら揺らせぬよ。」",
        "winQuote": "「なんと澄み渡る感性……！ 美しき一撃に、このマントを捧げよう。」",
        "visual": {
          "shape": "wing",
          "body": "#0284c7",
          "accent": "#e0f2fe",
          "eye": "#fde047",
          "aura": "56,189,248"
        },
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e22",
        "flag": "p143_e22_clear",
        "recLv": 20,
        "stageNo": 4,
        "name": "🎻 旋律ミミズク・ビブラート",
        "persona": "芝居がかった歌劇団長",
        "baseId": "symphony_angel",
        "hpMult": 1.62,
        "atkMult": 1.2,
        "defMult": 1.15,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 660,
        "intro": "「さあ幕が上がるぞ！ 音色と物語が織りなす舞台、君の表現を客席へ響かせてみたまえ！」",
        "winQuote": "「スタンディングオベーションだ！ 観客全員が君の知恵に涙しているぞ！」",
        "visual": {
          "shape": "crown",
          "body": "#4338ca",
          "accent": "#c7d2fe",
          "eye": "#fde047",
          "aura": "99,102,241"
        },
        "x": 13,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e23",
        "flag": "p143_e23_clear",
        "recLv": 21,
        "stageNo": 4,
        "name": "🖌️ 水墨タヌキ・スミマル",
        "persona": "達観した江戸っ子絵師",
        "baseId": "palette_mimic",
        "hpMult": 1.64,
        "atkMult": 1.21,
        "defMult": 1.16,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "統合の杖",
        "rewardGold": 700,
        "intro": "「てやんでぃ！ 白と黒の濃淡だけで世界を描くのが粋ってもんだ。一筆勝負といこうぜ！」",
        "winQuote": "「へぇ〜、見事な筆さばきじゃねぇか！ あんた、筋がいいや！」",
        "visual": {
          "shape": "slime",
          "body": "#1e293b",
          "accent": "#cbd5e1",
          "eye": "#fbbf24",
          "aura": "100,116,139"
        },
        "x": 11,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e24",
        "flag": "p143_e24_clear",
        "recLv": 22,
        "stageNo": 4,
        "name": "🎭 朗読ファントム・セリフ",
        "persona": "感情移入しすぎの役者霊",
        "baseId": "kotoba_maru",
        "hpMult": 1.66,
        "atkMult": 1.22,
        "defMult": 1.16,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "ひらめきの種",
        "rewardGold": 740,
        "intro": "「ああっ、主人公の胸の痛みが伝わるか！？ 言葉の裏にある心情を、今ここで読み解けぇっ！」",
        "winQuote": "「ううっ……なんて深い読解だ……感動して成仏しそうだよぉっ！」",
        "visual": {
          "shape": "ghost",
          "body": "#6d28d9",
          "accent": "#e9d5ff",
          "eye": "#fde047",
          "aura": "168,85,247"
        },
        "x": 8,
        "y": 5,
        "hint": "中央エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "tower_serial": [
      {
        "id": "p124_elite_ts",
        "flag": "p124_elite_ts_clear",
        "x": 12,
        "y": 7,
        "recLv": 24,
        "stageNo": 5,
        "name": "👹 雷鳴の巨像・クロニクルΩ",
        "persona": "古代の理を告げる重厚機神",
        "baseId": "chronicle_titan",
        "hint": "緑の塔・東回廊",
        "hpMult": 1.65,
        "atkMult": 1.2,
        "defMult": 1.18,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "サンダーランス",
        "rewardGold": 850,
        "intro": "「ドォォン……電撃を帯びし理の巨像『クロニクルΩ』。原因と結果の鎖、見切れるか！」",
        "winQuote": "「見事……論理の雷を御したか。その槍を手に先へ進め。」",
        "visual": {
          "shape": "golem",
          "body": "#065f46",
          "accent": "#6ee7b7",
          "eye": "#facc15",
          "aura": "16,185,129"
        },
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e26",
        "flag": "p143_e26_clear",
        "recLv": 23,
        "stageNo": 5,
        "name": "📐 証明騎士・ユークリ",
        "persona": "「ゆえに！」が口癖の論理派",
        "baseId": "fractal_knight",
        "hpMult": 1.64,
        "atkMult": 1.2,
        "defMult": 1.18,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "星銀の穿槍",
        "rewardGold": 790,
        "intro": "「仮定より二辺とその間の角は等しい……ゆえに勝負は不可避！ 根拠なき勘は通じぬぞ！」",
        "winQuote": "「証明終了（Q.E.D.）！ 君の筋道立てた推論、一分の隙もなかったぞ！」",
        "visual": {
          "shape": "horn",
          "body": "#1e40af",
          "accent": "#93c5fd",
          "eye": "#fef08a",
          "aura": "59,130,246"
        },
        "x": 10,
        "y": 1,
        "hint": "北西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e27",
        "flag": "p143_e27_clear",
        "recLv": 25,
        "stageNo": 5,
        "name": "🔬 顕微スライム・ミクロン",
        "persona": "細かすぎる観察オタク",
        "baseId": "flask_spirit",
        "hpMult": 1.65,
        "atkMult": 1.2,
        "defMult": 1.18,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "めぶきの葉",
        "rewardGold": 880,
        "intro": "「むむっ、倍率400倍で観察中！ 細胞ひとつ、条件ひとつ揃わねば実験とは言えぬのだ！」",
        "winQuote": "「お見事っ！ 対照実験まで抜かりないとは、顕微鏡もびっくりだぁ！」",
        "visual": {
          "shape": "slime",
          "body": "#047857",
          "accent": "#a7f3d0",
          "eye": "#fef08a",
          "aura": "52,211,153"
        },
        "x": 3,
        "y": 12,
        "hint": "南西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e28",
        "flag": "p143_e28_clear",
        "recLv": 26,
        "stageNo": 5,
        "name": "🧭 統計フクロウ・ヘイキン",
        "persona": "すぐ確率で話す冷静参謀",
        "baseId": "net_owl",
        "hpMult": 1.66,
        "atkMult": 1.22,
        "defMult": 1.18,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "統合の聖鎧",
        "rewardGold": 920,
        "intro": "「データ分析完了。君が私に勝つ確率は37.4％……平均値だけでなく中央値も見抜けるかな？」",
        "winQuote": "「予想外の外れ値だ……いや、君の実力がデータの常識を塗り替えたのだな。」",
        "visual": {
          "shape": "wing",
          "body": "#115e59",
          "accent": "#99f6e4",
          "eye": "#fbbf24",
          "aura": "20,184,166"
        },
        "x": 6,
        "y": 5,
        "hint": "中央エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "tower_unique": [
      {
        "id": "p124_elite_tu",
        "flag": "p124_elite_tu_clear",
        "x": 2,
        "y": 7,
        "recLv": 28,
        "stageNo": 6,
        "name": "👹 灼熱機兵・サイバーカイザー",
        "persona": "熱血フルスロットルの炎機兵",
        "baseId": "cyber_golem",
        "hint": "黄の塔・西回廊",
        "hpMult": 1.65,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "耐熱の氷織衣",
        "rewardGold": 1050,
        "intro": "「炉心温度MAX！ 知識は使ってこそ燃えるんだ！ 実践の炎『サイバーカイザー』、いくぜーっ！」",
        "winQuote": "「熱いぜ……！ お前の実践力、俺の炉心を超えたな！ こいつを持ってけ！」",
        "visual": {
          "shape": "golem",
          "body": "#b91c1c",
          "accent": "#fde047",
          "eye": "#ffffff",
          "aura": "239,68,68"
        },
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e30",
        "flag": "p143_e30_clear",
        "recLv": 27,
        "stageNo": 6,
        "name": "🛠️ 発明ドワーフ・ネジ郎",
        "persona": "豪快な職人肌エンジニア",
        "baseId": "gear_knight",
        "hpMult": 1.64,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.6,
        "goldMult": 3,
        "rewardItem": "星渡りの剣",
        "rewardGold": 980,
        "intro": "「ガハハ！ 頭で考えるだけじゃ道具は作れねぇ！ 試作と改良の魂、ここで見せてみな！」",
        "winQuote": "「ガハハハ！ いい腕だ！ 失敗を直して強くする、まさに職人の鏡だな！」",
        "visual": {
          "shape": "horn",
          "body": "#92400e",
          "accent": "#fcd34d",
          "eye": "#fef08a",
          "aura": "217,119,6"
        },
        "x": 4,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e31",
        "flag": "p143_e31_clear",
        "recLv": 29,
        "stageNo": 6,
        "name": "💻 暗号キツネ・ハッシュ",
        "persona": "ニヤリと笑う凄腕ハッカー風",
        "baseId": "bit_pipo",
        "hpMult": 1.66,
        "atkMult": 1.22,
        "defMult": 1.18,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "ひらめきの種",
        "rewardGold": 1100,
        "intro": "「ニヤリ……情報モラルとセキュリティ、甘く見てない？ 僕の暗号トラップを解読してみなよ！」",
        "winQuote": "「うわ、完全に突破されたか……！ 君のデジタルリテラシー、鉄壁だね！」",
        "visual": {
          "shape": "wolf",
          "body": "#0f172a",
          "accent": "#22d3ee",
          "eye": "#4ade80",
          "aura": "34,211,238"
        },
        "x": 11,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e32",
        "flag": "p143_e32_clear",
        "recLv": 30,
        "stageNo": 6,
        "name": "🥗 栄養戦乙女・ビタミンV",
        "persona": "お節介な健康オタク姉御",
        "baseId": "gourmet_valkyrie",
        "hpMult": 1.68,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "総合発揮の杖",
        "rewardGold": 1150,
        "intro": "「あら、ちゃんと朝ごはん食べた？ 睡眠と運動、生活リズムが整ってこそ本番に強いのよ！」",
        "winQuote": "「素晴らしいコンディションね！ その調子で心も体も元気に突き進みなさい！」",
        "visual": {
          "shape": "crown",
          "body": "#15803d",
          "accent": "#fde047",
          "eye": "#ffffff",
          "aura": "74,222,128"
        },
        "x": 8,
        "y": 5,
        "hint": "中央エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "demon_castle_1f": [
      {
        "id": "p124_elite_dc",
        "flag": "p124_elite_dc_clear",
        "x": 14,
        "y": 8,
        "recLv": 34,
        "stageNo": 7,
        "name": "👹 魔城の守護竜・シナジーレクス",
        "persona": "誇り高き魔城の最終門番",
        "baseId": "synergy_dragon",
        "hint": "魔城1F・東回廊",
        "hpMult": 1.6,
        "atkMult": 1.22,
        "defMult": 1.18,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "星守護のティアラ鎧",
        "rewardGold": 1600,
        "intro": "「グオオオ！ 幾多の教科を束ねる者のみ通す！ 魔城の門番『シナジーレクス』、全力で来い！」",
        "winQuote": "「見事……！ 全ての学びを一つに結ぶ力、たしかに見届けたぞ！」",
        "visual": {
          "shape": "dragon",
          "body": "#581c87",
          "accent": "#f472b6",
          "eye": "#fde047",
          "aura": "168,85,247"
        },
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e34",
        "flag": "p143_e34_clear",
        "recLv": 32,
        "stageNo": 7,
        "name": "⚔️ 暗記斬り侍・丸暗鬼",
        "persona": "力押し一辺倒の武者",
        "baseId": "fractal_knight",
        "hpMult": 1.6,
        "atkMult": 1.22,
        "defMult": 1.18,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 1280,
        "intro": "「理由など不要！ ただ丸暗記あるのみ！ ……なに、仕組みで解くというのか！？ 斬り捨ててくれる！」",
        "winQuote": "「ばかな……意味を理解した一太刀は、丸暗記の百倍も鋭いというのか……！」",
        "visual": {
          "shape": "horn",
          "body": "#7f1d1d",
          "accent": "#f87171",
          "eye": "#fde047",
          "aura": "220,38,38"
        },
        "x": 2,
        "y": 2,
        "hint": "北西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e35",
        "flag": "p143_e35_clear",
        "recLv": 33,
        "stageNo": 7,
        "name": "🕷️ 分断グモ・バラバラ",
        "persona": "繋げるのを嫌う皮肉屋",
        "baseId": "alpha_bat",
        "hpMult": 1.6,
        "atkMult": 1.21,
        "defMult": 1.16,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "めぶきの葉",
        "rewardGold": 1350,
        "intro": "「ケケケ……国語は国語、数学は数学。バラバラのままの方がラクだろう？ 繋ぐなんてムダさ！」",
        "winQuote": "「ギィッ！ 知識どうしが繋がって強くなっただと！？ 糸が切られちまった！」",
        "visual": {
          "shape": "ghost",
          "body": "#3b0764",
          "accent": "#c084fc",
          "eye": "#f43f5e",
          "aura": "147,51,234"
        },
        "x": 5,
        "y": 13,
        "hint": "南西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e36",
        "flag": "p143_e36_clear",
        "recLv": 35,
        "stageNo": 7,
        "name": "🦇 言い訳コウモリ・ムリポ",
        "persona": "すぐ諦めるネガティブ魔",
        "baseId": "alpha_bat",
        "hpMult": 1.62,
        "atkMult": 1.2,
        "defMult": 1.18,
        "expMult": 2.7,
        "goldMult": 3.1,
        "rewardItem": "ひらめきの種",
        "rewardGold": 1480,
        "intro": "「どうせ難しいしムリだって〜。考えてもムダだって〜。キミも諦めちゃえば〜？」",
        "winQuote": "「えっ、間違えてもやり直せば解けるの！？ ぼくもちょっとやってみようかな……」",
        "visual": {
          "shape": "wing",
          "body": "#334155",
          "accent": "#94a3b8",
          "eye": "#fb7185",
          "aura": "100,116,139"
        },
        "x": 11,
        "y": 1,
        "hint": "北エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e37",
        "flag": "p143_e37_clear",
        "recLv": 36,
        "stageNo": 7,
        "name": "🔥 焦り魔導士・セッカチ",
        "persona": "早とちり連発のせっかち",
        "baseId": "apron_mage",
        "hpMult": 1.64,
        "atkMult": 1.24,
        "defMult": 1.15,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "三代継承の聖剣",
        "rewardGold": 1650,
        "intro": "「問題文なんて最後まで読むな！ パッと見てすぐ答えろ！ さあ早く早く早くぅっ！」",
        "winQuote": "「ぐわっ、落ち着いて条件を確かめられたら敵わない……深呼吸って大事なのね……」",
        "visual": {
          "shape": "ghost",
          "body": "#c2410c",
          "accent": "#fb923c",
          "eye": "#fef08a",
          "aura": "249,115,22"
        },
        "x": 7,
        "y": 6,
        "hint": "中央エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e38",
        "flag": "p143_e38_clear",
        "recLv": 38,
        "stageNo": 7,
        "name": "👑 傲慢将軍・ワガママ",
        "persona": "俺様気質のプライド高魔将",
        "baseId": "olympia_lion",
        "hpMult": 1.66,
        "atkMult": 1.24,
        "defMult": 1.2,
        "expMult": 2.8,
        "goldMult": 3.3,
        "rewardItem": "創世の星鎧",
        "rewardGold": 1800,
        "intro": "「フハハハ！ 他の意見など聞く耳持たぬ！ 俺様の考えだけが絶対正解なのだ！」",
        "winQuote": "「ぬうっ……異なる見方を合わせた方が強いだと……！？ 俺様も学び直すとするか！」",
        "visual": {
          "shape": "crown",
          "body": "#991b1b",
          "accent": "#fde047",
          "eye": "#ffffff",
          "aura": "239,68,68"
        },
        "x": 1,
        "y": 9,
        "hint": "中央西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "hidden_dungeon_1": [
      {
        "id": "p143_e39",
        "flag": "p143_e39_clear",
        "recLv": 42,
        "stageNo": 8,
        "name": "📖 無限司書・レキシコン",
        "persona": "静かに圧をかける大司書",
        "baseId": "kotodama_dragon",
        "hpMult": 1.68,
        "atkMult": 1.22,
        "defMult": 1.2,
        "expMult": 2.8,
        "goldMult": 3.2,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 2100,
        "intro": "「……お静かに。ここは無限書庫。言葉の重みを知らぬ者に貸し出せる書物はありません。」",
        "winQuote": "「お見事です。あなたには禁書庫の最上段を読む資格があります。」",
        "visual": {
          "shape": "ghost",
          "body": "#1e3a8a",
          "accent": "#93c5fd",
          "eye": "#fde047",
          "aura": "59,130,246"
        },
        "x": 1,
        "y": 12,
        "hint": "南西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e40",
        "flag": "p143_e40_clear",
        "recLv": 44,
        "stageNo": 8,
        "name": "🦢 蒼穹の詩聖・ソネット",
        "persona": "雅な古語を操る孤高の詩人",
        "baseId": "chroma_phoenix",
        "hpMult": 1.68,
        "atkMult": 1.23,
        "defMult": 1.18,
        "expMult": 2.8,
        "goldMult": 3.3,
        "rewardItem": "ひらめきの種",
        "rewardGold": 2300,
        "intro": "「いとをかしき旅人よ。蒼穹に響く言の葉の調べ、いざ返歌をもって示してみよ。」",
        "winQuote": "「あはれ、胸打つ見事なる一首なり。その心映え、末永く忘れまじ。」",
        "visual": {
          "shape": "wing",
          "body": "#0369a1",
          "accent": "#e0f2fe",
          "eye": "#fef08a",
          "aura": "56,189,248"
        },
        "x": 11,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e41",
        "flag": "p143_e41_clear",
        "recLv": 46,
        "stageNo": 8,
        "name": "🎼 交響天使・カデンツァ",
        "persona": "完璧な調和を求める音楽天使",
        "baseId": "symphony_angel",
        "hpMult": 1.7,
        "atkMult": 1.24,
        "defMult": 1.2,
        "expMult": 2.9,
        "goldMult": 3.3,
        "rewardItem": "めぶきの葉",
        "rewardGold": 2500,
        "intro": "「すべての音が響き合うとき、真理の和音が生まれます。あなたの旋律を聴かせてください。」",
        "winQuote": "「なんと美しいハーモニー……！ 天界の楽団にも引けを取らぬ輝きです。」",
        "visual": {
          "shape": "crown",
          "body": "#6d28d9",
          "accent": "#fde68a",
          "eye": "#ffffff",
          "aura": "167,139,250"
        },
        "x": 13,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e42",
        "flag": "p143_e42_clear",
        "recLv": 48,
        "stageNo": 8,
        "name": "🌈 虹彩鳳凰・プリズムΩ",
        "persona": "七色の閃きを試す幻鳥",
        "baseId": "chroma_phoenix",
        "hpMult": 1.72,
        "atkMult": 1.25,
        "defMult": 1.2,
        "expMult": 3,
        "goldMult": 3.4,
        "rewardItem": "真理の聖杖",
        "rewardGold": 2800,
        "intro": "「ピィィィ！ ひとつの色にとらわれるな！ 多角的な視点で七色の光を束ねてみせよ！」",
        "winQuote": "「まばゆい閃きだ！ その柔らかな発想があれば、どんな謎も照らせるだろう！」",
        "visual": {
          "shape": "dragon",
          "body": "#db2777",
          "accent": "#fde047",
          "eye": "#67e8f9",
          "aura": "236,72,153"
        },
        "x": 5,
        "y": 6,
        "hint": "中央西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "hidden_dungeon_2": [
      {
        "id": "p143_e43",
        "flag": "p143_e43_clear",
        "recLv": 52,
        "stageNo": 9,
        "name": "🧊 絶対零度卿・ケルビン",
        "persona": "氷のように冷徹な理の番人",
        "baseId": "quantum_wyrm",
        "hpMult": 1.7,
        "atkMult": 1.24,
        "defMult": 1.22,
        "expMult": 2.9,
        "goldMult": 3.3,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 3100,
        "intro": "「−273.15℃……一切の曖昧さを凍てつかせる真理の回廊。冷静な論理のみで応えてみよ。」",
        "winQuote": "「見事な熱量と冷静さの両立……私の氷壁を溶かすとはな。」",
        "visual": {
          "shape": "horn",
          "body": "#0c4a6e",
          "accent": "#7dd3fc",
          "eye": "#ffffff",
          "aura": "14,165,233"
        },
        "x": 1,
        "y": 12,
        "hint": "南西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e44",
        "flag": "p143_e44_clear",
        "recLv": 54,
        "stageNo": 9,
        "name": "🌀 幾何学魔人・フラクタル",
        "persona": "無限模様に魅せられた奇人",
        "baseId": "fractal_knight",
        "hpMult": 1.7,
        "atkMult": 1.25,
        "defMult": 1.2,
        "expMult": 2.9,
        "goldMult": 3.4,
        "rewardItem": "ひらめきの種",
        "rewardGold": 3400,
        "intro": "「ヒャッハハ！ 拡大しても拡大しても同じ模様！ 規則性の迷宮から抜け出せるかぁ！？」",
        "winQuote": "「あっぱれ！ 構造の本質を一瞬で見抜くとは、最高の数学センスだぜ！」",
        "visual": {
          "shape": "ghost",
          "body": "#4c1d95",
          "accent": "#38bdf8",
          "eye": "#fde047",
          "aura": "139,92,246"
        },
        "x": 11,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e45",
        "flag": "p143_e45_clear",
        "recLv": 56,
        "stageNo": 9,
        "name": "⚛️ 量子古竜・クォーク",
        "persona": "捉えどころのない飄々古竜",
        "baseId": "quantum_wyrm",
        "hpMult": 1.72,
        "atkMult": 1.25,
        "defMult": 1.22,
        "expMult": 3,
        "goldMult": 3.4,
        "rewardItem": "めぶきの葉",
        "rewardGold": 3700,
        "intro": "「おっと、ここに居るようで居ないかもよ？ 観測するまで決まらない世界の謎、解けるかな？」",
        "winQuote": "「まいったな〜！ きちんと確かめて核心を射抜かれちゃ、逃げ場がないや！」",
        "visual": {
          "shape": "dragon",
          "body": "#0f766e",
          "accent": "#5eead4",
          "eye": "#fde047",
          "aura": "20,184,166"
        },
        "x": 13,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e46",
        "flag": "p143_e46_clear",
        "recLv": 58,
        "stageNo": 9,
        "name": "⏳ 時空巨人・クロノス零",
        "persona": "悠久の時を見守る沈黙の巨人",
        "baseId": "chronicle_titan",
        "hpMult": 1.75,
        "atkMult": 1.26,
        "defMult": 1.24,
        "expMult": 3,
        "goldMult": 3.5,
        "rewardItem": "アカシックの宝剣",
        "rewardGold": 4000,
        "intro": "「……過去・現在・未来。学びの積み重ねが歴史を動かす。汝の歩み、ここで計らん。」",
        "winQuote": "「……見事なり。悠久の時を超えて輝く知恵、たしかに受け取った。」",
        "visual": {
          "shape": "golem",
          "body": "#334155",
          "accent": "#fde047",
          "eye": "#38bdf8",
          "aura": "250,204,21"
        },
        "x": 5,
        "y": 6,
        "hint": "中央西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ],
    "hidden_dungeon_3": [
      {
        "id": "p143_e47",
        "flag": "p143_e47_clear",
        "recLv": 62,
        "stageNo": 10,
        "name": "🌟 星海剣聖・アストラ",
        "persona": "清廉潔白な武人の中の武人",
        "baseId": "fractal_knight",
        "hpMult": 1.75,
        "atkMult": 1.26,
        "defMult": 1.22,
        "expMult": 3,
        "goldMult": 3.5,
        "rewardItem": "星くずの霊薬",
        "rewardGold": 4500,
        "intro": "「星海の闘技場へようこそ。技と心、知恵のすべてを懸け、正々堂々と立ち合おうぞ！」",
        "winQuote": "「清々しき一戦であった！ 汝のような強者と剣を交えられたこと、誇りに思う！」",
        "visual": {
          "shape": "crown",
          "body": "#1d4ed8",
          "accent": "#fef08a",
          "eye": "#ffffff",
          "aura": "59,130,246"
        },
        "x": 1,
        "y": 12,
        "hint": "南西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e48",
        "flag": "p143_e48_clear",
        "recLv": 66,
        "stageNo": 10,
        "name": "🐉 三代継承竜・レガシー",
        "persona": "親・子・孫の知恵を問う聖竜",
        "baseId": "synergy_dragon",
        "hpMult": 1.78,
        "atkMult": 1.26,
        "defMult": 1.24,
        "expMult": 3.1,
        "goldMult": 3.6,
        "rewardItem": "めぶきの葉",
        "rewardGold": 5000,
        "intro": "「受け継ぎ、鍛え、次代へ渡す……それが星渡りの系譜！ 三代の絆の力、見せてみよ！」",
        "winQuote": "「おお……！ 世代を超えて磨かれた知恵の光、まさに希望そのものよ！」",
        "visual": {
          "shape": "dragon",
          "body": "#7e22ce",
          "accent": "#fde047",
          "eye": "#67e8f9",
          "aura": "192,132,252"
        },
        "x": 11,
        "y": 1,
        "hint": "北東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e49",
        "flag": "p143_e49_clear",
        "recLv": 70,
        "stageNo": 10,
        "name": "⚡ 創造機神・オリジン",
        "persona": "世界の設計図を統べる機神",
        "baseId": "cyber_golem",
        "hpMult": 1.8,
        "atkMult": 1.28,
        "defMult": 1.24,
        "expMult": 3.2,
        "goldMult": 3.7,
        "rewardItem": "ひらめきの種",
        "rewardGold": 5800,
        "intro": "「『創造』トハ、既存ノ知恵ヲ新タニ結ビ直ス力。ソノ極致、我ガ身ヲ以テ試サン！」",
        "winQuote": "「計測不能ノ創造力ヲ確認……新タナ未来ヲ描ク資格、完全ニ認証シタ！」",
        "visual": {
          "shape": "golem",
          "body": "#0e7490",
          "accent": "#fde047",
          "eye": "#f43f5e",
          "aura": "34,211,238"
        },
        "x": 13,
        "y": 12,
        "hint": "南東エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      },
      {
        "id": "p143_e50",
        "flag": "p143_e50_clear",
        "recLv": 75,
        "stageNo": 10,
        "name": "👑 究極の知恵王・ソフィア影",
        "persona": "試練の頂に立つ伝説の影王",
        "baseId": "synergy_dragon",
        "hpMult": 1.85,
        "atkMult": 1.3,
        "defMult": 1.26,
        "expMult": 3.5,
        "goldMult": 4,
        "rewardItem": "創世の星鎧",
        "rewardGold": 7000,
        "intro": "「よくぞここまで辿り着きましたね。五十の強敵の頂点に立つ影の試練、あなたの学びの集大成を見せてください！」",
        "winQuote": "「素晴らしい……！ 知識も、思考も、挑み続ける心も、すべてが本物の星渡りの勇者です！」",
        "visual": {
          "shape": "crown",
          "body": "#312e81",
          "accent": "#fde047",
          "eye": "#67e8f9",
          "aura": "250,204,21"
        },
        "x": 5,
        "y": 6,
        "hint": "中央西エリア",
        "detectRange": 4,
        "patrolRadius": 3,
        "evadeNeeded": 3
      }
    ]
  };

  function getState() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }
  function isInBattle() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
      var ov = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
      return !!(ov && ov.classList && ov.classList.contains("open"));
    } catch (_) { return false; }
  }
  function isInTitle() {
    try {
      if (SL.Engine && typeof SL.Engine.isInTitle === "function" && SL.Engine.isInTitle()) return true;
      var ts = typeof document !== "undefined" ? document.getElementById("title-overlay") : null;
      return !!(ts && !ts.classList.contains("hidden"));
    } catch (_) { return false; }
  }
  function isChestOpened(id, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.isChestOpen === "function") return !!SL.State.isChestOpen(id);
    return !!(s && s.openedChests && s.openedChests[id]);
  }
  function markChestOpened(id, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.openChest === "function") SL.State.openChest(id);
    else if (s) { s.openedChests = s.openedChests || {}; s.openedChests[id] = true; }
  }
  function hasFlag(flag, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.hasFlag === "function") return !!SL.State.hasFlag(flag);
    return !!(s && s.flags && s.flags[flag]);
  }
  function setFlag(flag, val, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.setFlag === "function") SL.State.setFlag(flag, val);
    else if (s) { s.flags = s.flags || {}; s.flags[flag] = val; }
  }

  function playExploreSE(kind) {
    try {
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = (SL._getSharedAudioCtx && SL._getSharedAudioCtx()) || (SL._p121AudioCtx || (SL._p121AudioCtx = new AC()));
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume().catch(function (e) { void e; });
      var t0 = ctx.currentTime + 0.01;
      function tone(f, s, d, tp, g) {
        var o = ctx.createOscillator(), gn = ctx.createGain();
        o.type = tp || "sine"; o.frequency.setValueAtTime(f, t0 + s);
        gn.gain.setValueAtTime(0.0001, t0 + s);
        gn.gain.linearRampToValueAtTime(g || 0.11, t0 + s + 0.015);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
        o.connect(gn); gn.connect(ctx.destination);
        o.start(t0 + s); o.stop(t0 + s + d + 0.02);
      }
      if (kind === "spring") {
        [[523.25, 0], [659.25, 0.07], [783.99, 0.14], [1046.5, 0.22], [1318.5, 0.30]].forEach(function (n) {
          tone(n[0], n[1], 0.22, "sine", 0.10);
        });
      } else if (kind === "hidden") {
        [[783.99, 0], [987.77, 0.06], [1174.66, 0.12], [1567.98, 0.19]].forEach(function (n) {
          tone(n[0], n[1], 0.18, "triangle", 0.11);
        });
      } else if (kind === "elite") {
        tone(196, 0, 0.16, "sawtooth", 0.11);
        tone(146.83, 0.14, 0.24, "sawtooth", 0.12);
      } else if (kind === "ice") {
        tone(1174.66, 0, 0.08, "sine", 0.08);
        tone(1567.98, 0.05, 0.12, "triangle", 0.08);
      } else if (kind === "ember" || kind === "spark") {
        tone(kind === "spark" ? 880 : 280, 0, 0.09, "sawtooth", 0.09);
        tone(kind === "spark" ? 520 : 180, 0.06, 0.11, "triangle", 0.08);
      }
    } catch (_) { void _; }
  }

  // 回復の泉 発動処理
  function triggerHealingSpring(st, springObj, opts) {
    opts = opts || {};
    var s = st || getState();
    if (!s) return { healed: false };
    var stepNow = Number(s.steps || 0);
    if (!opts.manual && s._v123LastSpringStep === stepNow) return { healed: false, cooldown: true };
    s._v123LastSpringStep = stepNow;

    if (SL.State && typeof SL.State.healAll === "function") {
      SL.State.healAll({ allowRevive: false });
    } else if (Array.isArray(s.party)) {
      for (var i = 0; i < s.party.length; i++) {
        var u = s.party[i];
        if (u && u.hp > 0) { u.hp = u.maxHp; u.mp = u.maxMp; u._poisoned = false; u._poisonHeavy = false; }
      }
    }
    s._v123SpringBlessing = Math.max(Number(s._v123SpringBlessing || 0), 1);
    playExploreSE("spring");
    if (SL.Audio && SL.Audio.playSE) try { SL.Audio.playSE("heal"); } catch (_) { void _; }
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) { void _; }
    var msg = "💧 " + ((springObj && springObj.name) || "回復の泉") + " の清らかな光でHP・MP・毒＆状態異常が全回復！\n✨ さらに『泉の祝福（次戦 EXP+25%）』を授かった！";
    if (opts.manual && SL.UI && SL.UI.say) {
      SL.UI.say((springObj && springObj.name) || "回復の泉", [msg]);
    } else if (SL.UI && SL.UI.showToast) {
      SL.UI.showToast(msg, 3400);
    }
    return { healed: true, blessing: s._v123SpringBlessing, msg: msg };
  }

  // 隠し宝箱 取得処理
  function openHiddenChest(hc, st) {
    var s = st || getState();
    if (!hc || !s) return { opened: false };
    if (isChestOpened(hc.id, s)) return { opened: false, already: true };
    markChestOpened(hc.id, s);
    if (hc.item && SL.State && SL.State.addItem) SL.State.addItem(hc.item, 1);
    if (hc.gold && SL.State && SL.State.addGold) SL.State.addGold(hc.gold);
    else if (hc.gold) s.gold = Number(s.gold || 0) + Number(hc.gold);
    playExploreSE("hidden");
    if (SL.Audio && SL.Audio.playSE) try { SL.Audio.playSE("chest"); } catch (_) { void _; }
    if (SL.EventFX && SL.EventFX.playChestFlash) try { SL.EventFX.playChestFlash(); } catch (_) { void _; }
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) { void _; }
    if (SL.UI && SL.UI.say) SL.UI.say("✨ 隠し宝箱", [hc.text]);
    return { opened: true, item: hc.item, gold: hc.gold };
  }

  // 強敵シンボル用の強化 species 生成
  function buildEliteSpecies(el) {
    var base = (SL.Monsters && typeof SL.Monsters.get === "function") ? SL.Monsters.get(el.baseId) : null;
    var sp = Object.assign({}, base || { id: el.baseId, name: el.name, hp: 40, atk: 12, def: 6, exp: 12, gold: 20, subject: "算数", skills: [] });
    sp.id = el.id;
    sp.name = el.name;
    sp.hp = Math.max(25, Math.round(Number(sp.hp || 35) * (el.hpMult || 1.7)));
    sp.atk = Math.max(8, Math.round(Number(sp.atk || 10) * (el.atkMult || 1.25)));
    sp.def = Math.max(4, Math.round(Number(sp.def || 6) * (el.defMult || 1.15)));
    sp.exp = Math.max(15, Math.round(Number(sp.exp || 10) * (el.expMult || 2.8)));
    sp.gold = Math.max(40, Math.round(Number(sp.gold || 15) * (el.goldMult || 3.2)));
    sp.stageNo = el.stageNo || 1;
    sp.isElite = true;
    sp._eliteDefId = el.id;
    return sp;
  }

  // 強敵シンボル 撃破報酬付与
  function grantEliteVictoryReward(el, st) {
    var s = st || getState();
    if (!el || !s) return { first: false };
    var first = !hasFlag(el.flag, s);
    setFlag(el.flag, true, s);
    if (first) {
      if (el.rewardItem && SL.State && SL.State.addItem) SL.State.addItem(el.rewardItem, 1);
      if (el.rewardGold && SL.State && SL.State.addGold) SL.State.addGold(el.rewardGold);
      else if (el.rewardGold) s.gold = Number(s.gold || 0) + Number(el.rewardGold);
      if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) { void _; }
      return { first: true, item: el.rewardItem, gold: el.rewardGold };
    }
    return { first: false, item: null, gold: 0 };
  }

  // ===== Phase 143/213: 強敵シンボル50体（1マップ同時最大2体・撃破消滅＆マップ往復復活・徘徊追跡・3回かわし逃げ切りAI） =====
  var MAX_ACTIVE_ELITES_PER_MAP = 2;
  var _eliteRuntimeMap = {};
  var _mapVisitSeq = {};
  var _activeRuntimeMapId = "";
  var _mapEntryGraceTicks = 0;
  var _lastEliteEngageAt = 0;
  var _lastPlayerMoveDir = "";

  function isStaticTileBlockedForElite(mapObj, x, y, baseBlockedFn) {
    if (!mapObj || !Array.isArray(mapObj.grid)) return true;
    if (y < 1 || y >= mapObj.grid.length - 1) return true;
    var row = mapObj.grid[y];
    if (!row || x < 1 || x >= row.length - 1) return true;
    var ch = row[x];
    var tl = SL.Maps && SL.Maps.TILE_LEGEND;
    if (tl && (!tl[ch] || tl[ch].solid)) return true;
    if (ch === "h" || ch === "i" || ch === "m" || ch === "k" || ch === "X" || ch === "J") return true;
    if (Array.isArray(mapObj.warps) && mapObj.warps.some(function (w) { return w.x === x && w.y === y; })) return true;
    if (Array.isArray(mapObj.npcs) && mapObj.npcs.some(function (n) { return n.x === x && n.y === y; })) return true;
    if (Array.isArray(mapObj.chests) && mapObj.chests.some(function (c) { return c.x === x && c.y === y; })) return true;
    if (Array.isArray(mapObj.triggers) && mapObj.triggers.some(function (t) { return t.x === x && t.y === y; })) return true;
    if (typeof baseBlockedFn === "function") {
      // baseBlockedFn は isEliteBlocked を含むため、ここではマップ構造チェックで完結させる
    }
    return false;
  }

  function pickActiveElitesForMapP213(mapId) {
    var list = ELITE_SYMBOLS[mapId] || [];
    if (list.length <= MAX_ACTIVE_ELITES_PER_MAP) return list.slice();
    var visit = _mapVisitSeq[mapId] || 1;
    if (visit <= 1) return list.slice(0, MAX_ACTIVE_ELITES_PER_MAP);
    var st = getState();
    var unCleared = [];
    var cleared = [];
    for (var i = 0; i < list.length; i++) {
      if (st && hasFlag(list[i].flag, st)) cleared.push(list[i]);
      else unCleared.push(list[i]);
    }
    var ordered = unCleared.concat(cleared);
    var offset = ((visit - 1) * MAX_ACTIVE_ELITES_PER_MAP) % ordered.length;
    var picked = [];
    for (var k = 0; k < ordered.length && picked.length < MAX_ACTIVE_ELITES_PER_MAP; k++) {
      picked.push(ordered[(offset + k) % ordered.length]);
    }
    return picked;
  }

  function ensureEliteRuntime(mapObj) {
    var mapId = (mapObj && typeof mapObj === "object") ? mapObj.id : String(mapObj || "");
    if (!mapId) return [];
    if (_activeRuntimeMapId !== mapId) {
      if (_activeRuntimeMapId && _eliteRuntimeMap[_activeRuntimeMapId]) {
        delete _eliteRuntimeMap[_activeRuntimeMapId];
      }
      if (_eliteRuntimeMap[mapId]) {
        delete _eliteRuntimeMap[mapId];
      }
      _activeRuntimeMapId = mapId;
      _mapVisitSeq[mapId] = (_mapVisitSeq[mapId] || 0) + 1;
      _mapEntryGraceTicks = 45;
      _lastPlayerMoveDir = "";
    }
    function findRouteAnchorAndOffTileP214(mObj, el, idx, usedList) {
      var base = { routeX: el.x, routeY: el.y, offX: el.x, offY: el.y };
      if (!mObj || !Array.isArray(mObj.grid) || !mObj.grid.length) return base;
      var h = mObj.grid.length;
      var w = mObj.grid[0].length;
      var warps = Array.isArray(mObj.warps) ? mObj.warps : [];

      function nearWarp(x, y, minD) {
        for (var wi = 0; wi < warps.length; wi++) {
          if (Math.abs(warps[wi].x - x) + Math.abs(warps[wi].y - y) < minD) return true;
        }
        return false;
      }
      function usedTooClose(x, y) {
        for (var ui = 0; ui < usedList.length; ui++) {
          if (Math.abs(usedList[ui].x - x) + Math.abs(usedList[ui].y - y) < 3) return true;
        }
        return false;
      }
      function isRouteChar(ch) {
        return ch === "r" || ch === "B" || ch === "C";
      }

      // 導線（道タイル・橋・カーペット、または導線隣接）から最適な初期配置を選出
      var bestRoute = null;
      var bestScore = 1e9;
      for (var y = 1; y < h - 1; y++) {
        var row = mObj.grid[y];
        for (var x = 1; x < w - 1; x++) {
          if (isStaticTileBlockedForElite(mObj, x, y)) continue;
          if (nearWarp(x, y, 3)) continue;
          if (usedTooClose(x, y)) continue;
          var ch = row[x];
          var onRoad = isRouteChar(ch);
          var adjRoad = !onRoad && (
            isRouteChar((mObj.grid[y - 1] || "")[x]) ||
            isRouteChar((mObj.grid[y + 1] || "")[x]) ||
            isRouteChar(row[x - 1]) ||
            isRouteChar(row[x + 1])
          );
          if (!onRoad && !adjRoad) continue;
          var dOrig = Math.abs(x - el.x) + Math.abs(y - el.y);
          var sc = dOrig + (onRoad ? 0 : 1.4) + (idx * 0.15);
          if (sc < bestScore) {
            bestScore = sc;
            bestRoute = { x: x, y: y };
          }
        }
      }
      if (bestRoute) {
        base.routeX = bestRoute.x;
        base.routeY = bestRoute.y;
      }

      // 導線から2〜3マス外れた退避ポイント（offX, offY）を選出
      var bestOff = null;
      var bestOffScore = -1e9;
      for (var oy = Math.max(1, base.routeY - 3); oy <= Math.min(h - 2, base.routeY + 3); oy++) {
        for (var ox = Math.max(1, base.routeX - 3); ox <= Math.min(w - 2, base.routeX + 3); ox++) {
          var distR = Math.abs(ox - base.routeX) + Math.abs(oy - base.routeY);
          if (distR < 2 || distR > 3) continue;
          if (isStaticTileBlockedForElite(mObj, ox, oy)) continue;
          var och = mObj.grid[oy][ox];
          var offScore = (isRouteChar(och) ? -4 : 6) + (distR === 2 ? 2 : 1) - (usedTooClose(ox, oy) ? 5 : 0);
          if (offScore > bestOffScore) {
            bestOffScore = offScore;
            bestOff = { x: ox, y: oy };
          }
        }
      }
      if (bestOff) {
        base.offX = bestOff.x;
        base.offY = bestOff.y;
      }
      return base;
    }

    if (!_eliteRuntimeMap[mapId]) {
      var list = pickActiveElitesForMapP213(mapId);
      var usedAnchorsP214 = [];
      _eliteRuntimeMap[mapId] = list.map(function (el, idx) {
        var anc = findRouteAnchorAndOffTileP214(mapObj, el, idx, usedAnchorsP214);
        usedAnchorsP214.push({ x: anc.routeX, y: anc.routeY });
        return {
          el: el,
          x: anc.routeX,
          y: anc.routeY,
          homeX: anc.routeX,
          homeY: anc.routeY,
          routeX: anc.routeX,
          routeY: anc.routeY,
          offX: anc.offX,
          offY: anc.offY,
          patrolPhase: "on_route", // on_route -> leaving_route -> off_route -> returning_route
          phaseTicks: 115 + (idx * 35),
          fromX: anc.routeX,
          fromY: anc.routeY,
          toX: anc.routeX,
          toY: anc.routeY,
          moving: false,
          moveProg: 0,
          moveSpeed: 0.06,
          dir: "down",
          state: "patrol", // patrol | chase | retreat | defeated
          defeated: false,
          waitTicks: 18 + (idx * 15) % 30,
          alertTimer: 0,
          cooldown: 0,
          evadeCount: 0,
          lastEvadeTick: -999,
          dodgeFeedbackTimer: 0,
          escapedTimer: 0,
          stepTick: 0,
          alertSoundPlayed: false
        };
      });
    }
    return _eliteRuntimeMap[mapId];
  }

  function getEliteRuntimeAt(mapObj, x, y) {
    var rts = ensureEliteRuntime(mapObj);
    for (var i = 0; i < rts.length; i++) {
      var rt = rts[i];
      if (rt.defeated) continue;
      if ((rt.x === x && rt.y === y) || (rt.moving && rt.toX === x && rt.toY === y)) {
        return rt;
      }
    }
    return null;
  }

  function getEliteAt(mapObj, x, y) {
    var rt = getEliteRuntimeAt(mapObj, x, y);
    return rt ? rt.el : null;
  }

  function isEliteBlocked(mapObj, x, y) {
    return !!getEliteRuntimeAt(mapObj, x, y);
  }

  function resetAllElitesCalm(mapObj, cooldownTicks) {
    var rts = ensureEliteRuntime(mapObj);
    var cd = Number(cooldownTicks || 300);
    for (var i = 0; i < rts.length; i++) {
      var rt = rts[i];
      if (rt.defeated) continue;
      if (rt.state === "chase") rt.state = "retreat";
      rt.evadeCount = 0;
      rt.alertTimer = 0;
      if (rt.cooldown < cd) rt.cooldown = cd;
    }
  }

  function startEliteBattleNow(el, mapObj, rt) {
    var eliteSp = buildEliteSpecies(el);
    if (SL.Battle && SL.Battle.start) {
      SL.Battle.start(eliteSp, (mapObj && mapObj.id) || "field_start", function (res) {
        _lastEliteEngageAt = Date.now();
        if (rt) {
          rt.state = "retreat";
          rt.cooldown = 420;
          rt.evadeCount = 0;
          rt.moving = false;
          rt.moveProg = 0;
        }
        resetAllElitesCalm(mapObj, 180);
        if (res === "victory") {
          if (rt) {
            rt.defeated = true;
            rt.state = "defeated";
            rt.moving = false;
            rt.moveProg = 0;
            rt.alertTimer = 0;
            rt.evadeCount = 0;
          }
          var rw = grantEliteVictoryReward(el, getState());
          var lines = [];
          if (el.winQuote) lines.push(el.winQuote);
          if (rw.first) {
            lines.push("🏆 初回撃破報酬として『" + rw.item + "』と " + rw.gold + "G を手に入れた！");
          } else {
            lines.push("強敵との再戦に勝利し、たっぷりの経験値とゴールドを獲得した！");
          }
          if (SL.UI && SL.UI.say) SL.UI.say("🏆 " + el.name + " を撃破！", lines);
        }
      });
      return true;
    }
    return false;
  }

  function engageEliteSymbol(el, mapObj, st, opts) {
    if (!el) return false;
    var o = opts || {};
    var rt = o.rt || null;
    if (!rt && mapObj) {
      var rts = ensureEliteRuntime(mapObj);
      for (var i = 0; i < rts.length; i++) {
        if (rts[i].el.id === el.id) { rt = rts[i]; break; }
      }
    }
    var s = st || getState();
    var cleared = hasFlag(el.flag, s);
    var heroLv = (s && s.party && s.party[0]) ? Number(s.party[0].lv || 1) : 1;
    var personaTag = el.persona ? ("【" + el.persona + "】") : "";
    var warn = heroLv < el.recLv
      ? ("⚠️ 推奨 Lv." + el.recLv + "（現在 Lv." + heroLv + "）— 強敵だ！ 気を引き締めて挑もう！")
      : ("🔥 推奨 Lv." + el.recLv + "（現在 Lv." + heroLv + "）— 今の実力なら好勝負だ！");
    var rewardLine = cleared
      ? "（初回報酬は獲得済み。再戦で多めのEXPとGを稼げる！）"
      : ("🏆 初回撃破報酬：『" + el.rewardItem + "』＋ " + el.rewardGold + "G！");

    _lastEliteEngageAt = Date.now();
    if (rt) {
      rt.moving = false;
      rt.moveProg = 0;
      rt.alertTimer = 0;
      rt.evadeCount = 0;
      rt.cooldown = 360;
      rt.state = "retreat";
    }
    playExploreSE("elite");
    if (!SL.UI || !SL.UI.say) {
      return startEliteBattleNow(el, mapObj, rt);
    }
    // 接触・遭遇時はキャラクター台詞を表示してそのまま確実に戦闘開始！
    SL.UI.say(el.name + personaTag, [el.intro, warn + "\n" + rewardLine], function () {
      startEliteBattleNow(el, mapObj, rt);
    });
    return true;
  }

  function onBumpElite(mapObj, st, nx, ny) {
    if (!mapObj || !st) return false;
    if (isInBattle() || isInTitle()) return false;
    if (SL.UI && typeof SL.UI.isBusy === "function" && SL.UI.isBusy()) return false;
    var rt = getEliteRuntimeAt(mapObj, nx, ny);
    if (!rt) return false;
    if (Date.now() - _lastEliteEngageAt < 750) return true;
    return engageEliteSymbol(rt.el, mapObj, st, { rt: rt, trigger: "bump" });
  }

  // プレイヤーが1歩移動した際の「切り返し・かわし（3回で逃げ切り）」判定
  function onPlayerMoveStep(mapObj, st, prevX, prevY) {
    if (!mapObj || !st) return null;
    var rts = ensureEliteRuntime(mapObj);
    var curDir = st.dir || "";
    var turned = !!(_lastPlayerMoveDir && curDir && _lastPlayerMoveDir !== curDir);
    _lastPlayerMoveDir = curDir;

    var escapedList = [];
    for (var i = 0; i < rts.length; i++) {
      var rt = rts[i];
      if (rt.defeated || rt.state !== "chase") continue;
      var ex = rt.moving ? rt.toX : rt.x;
      var ey = rt.moving ? rt.toY : rt.y;
      var oldDist = Math.abs(ex - prevX) + Math.abs(ey - prevY);
      var newDist = Math.abs(ex - st.x) + Math.abs(ey - st.y);
      var detectR = Math.max(5, Number(rt.el.detectRange || 5));
      var needEvade = Number(rt.el.evadeNeeded || 3);

      // 接触をかわす行動：切り返し（方向転換して距離を縮めさせない）／至近距離すれ違い／大きく引き離す
      var isCutback = turned && newDist >= oldDist && oldDist <= (detectR + 1);
      var isCloseEvade = oldDist <= 2 && newDist >= oldDist && newDist > 0;
      var isOutrun = newDist >= (detectR + 2) && newDist > oldDist;

      if ((isCutback || isCloseEvade || isOutrun) && (rt.stepTick - rt.lastEvadeTick >= 6 || rt.lastEvadeTick < 0)) {
        rt.evadeCount = (rt.evadeCount || 0) + 1;
        rt.lastEvadeTick = rt.stepTick;
        rt.dodgeFeedbackTimer = 55;
        if (rt.evadeCount >= needEvade || newDist >= (detectR + 5)) {
          rt.state = "retreat";
          rt.cooldown = 480;
          rt.evadeCount = 0;
          rt.escapedTimer = 110;
          rt.alertTimer = 0;
          escapedList.push(rt.el.id);
          if (SL.UI && SL.UI.showToast) {
            SL.UI.showToast("💨 逃げ切り成功！ " + rt.el.name + " の追跡をかわした！", 2000);
          }
        } else if (SL.UI && SL.UI.showToast) {
          SL.UI.showToast("💨 切り返しでかわした！（" + rt.evadeCount + "/" + needEvade + "）", 900);
        }
      }
    }
    return { escaped: escapedList };
  }

  function isOccupiedByOtherElite(rts, selfRt, x, y) {
    for (var i = 0; i < rts.length; i++) {
      var o = rts[i];
      if (o === selfRt || o.defeated) continue;
      if ((o.x === x && o.y === y) || (o.moving && o.toX === x && o.toY === y)) return true;
    }
    return false;
  }

  function pickEliteStepTowards(mapObj, rts, rt, tx, ty, allowPlayerTile, st) {
    var curDist = Math.abs(tx - rt.x) + Math.abs(ty - rt.y);
    var dirs = [
      { dx: 1, dy: 0, dir: "right" },
      { dx: -1, dy: 0, dir: "left" },
      { dx: 0, dy: 1, dir: "down" },
      { dx: 0, dy: -1, dir: "up" }
    ];
    var best = null;
    var bestScore = 1e9;
    for (var i = 0; i < dirs.length; i++) {
      var c = dirs[i];
      var nx = rt.x + c.dx;
      var ny = rt.y + c.dy;
      if (allowPlayerTile && st && nx === st.x && ny === st.y) {
        return { x: nx, y: ny, dir: c.dir, hitPlayer: true };
      }
      if (isStaticTileBlockedForElite(mapObj, nx, ny)) continue;
      if (isOccupiedByOtherElite(rts, rt, nx, ny)) continue;
      if (st && nx === st.x && ny === st.y) continue;
      var nd = Math.abs(tx - nx) + Math.abs(ty - ny);
      var score = nd;
      if (rt.lastX === nx && rt.lastY === ny) score += 1.6;
      if (rt.dir === c.dir) score -= 0.15;
      if (nd >= curDist) score += 0.25;
      if (score < bestScore) {
        bestScore = score;
        best = { x: nx, y: ny, dir: c.dir, hitPlayer: false };
      }
    }
    return best;
  }

  // 毎フレーム更新：強敵シンボルの徘徊・接近検出・じわじわ追跡・接触バトル起動
  function updateElites(mapObj, st, dtScale) {
    if (!mapObj || !st) return false;
    if (isInBattle() || isInTitle()) return false;
    if (SL.UI && typeof SL.UI.isBusy === "function" && SL.UI.isBusy()) return false;
    var ds = (typeof dtScale === "number" && isFinite(dtScale)) ? Math.min(2.5, Math.max(0.2, dtScale)) : 1;
    var rts = ensureEliteRuntime(mapObj);
    if (!rts.length) return false;

    if (_mapEntryGraceTicks > 0) _mapEntryGraceTicks = Math.max(0, _mapEntryGraceTicks - ds);

    for (var i = 0; i < rts.length; i++) {
      var rt = rts[i];
      if (rt.defeated) continue;
      rt.stepTick += ds;
      if (rt.cooldown > 0) rt.cooldown = Math.max(0, rt.cooldown - ds);
      if (rt.alertTimer > 0) rt.alertTimer = Math.max(0, rt.alertTimer - ds);
      if (rt.dodgeFeedbackTimer > 0) rt.dodgeFeedbackTimer = Math.max(0, rt.dodgeFeedbackTimer - ds);
      if (rt.escapedTimer > 0) rt.escapedTimer = Math.max(0, rt.escapedTimer - ds);

      // 移動アニメーション進行
      if (rt.moving) {
        rt.moveProg += rt.moveSpeed * ds;
        if (rt.moveProg >= 1) {
          rt.moving = false;
          rt.moveProg = 0;
          rt.lastX = rt.x;
          rt.lastY = rt.y;
          rt.x = rt.toX;
          rt.y = rt.toY;
          // プレイヤー座標へ到達したら即戦闘開始
          if (rt.x === st.x && rt.y === st.y && rt.cooldown <= 0 && Date.now() - _lastEliteEngageAt >= 750) {
            engageEliteSymbol(rt.el, mapObj, st, { rt: rt, trigger: "caught" });
            return true;
          }
        }
        continue;
      }

      var dist = Math.abs(rt.x - st.x) + Math.abs(rt.y - st.y);
      var detectR = Math.max(5, Number(rt.el.detectRange || 5));
      var patrolR = Number(rt.el.patrolRadius || 3);

      // 既に同座標にいる場合（クールダウン明け）
      if (dist === 0 && rt.cooldown <= 0 && _mapEntryGraceTicks <= 0 && Date.now() - _lastEliteEngageAt >= 750) {
        engageEliteSymbol(rt.el, mapObj, st, { rt: rt, trigger: "overlap" });
        return true;
      }

      // 状態遷移：一定距離に入ったら接近追跡へ（導線から外れて待機中は索敵距離を短縮し、待ってすり抜ける駆け引きを成立させる）
      if (rt.state === "patrol") {
        var effDetectR = (rt.patrolPhase === "off_route") ? Math.min(2, detectR) : detectR;
        if (_mapEntryGraceTicks <= 0 && rt.cooldown <= 0 && dist <= effDetectR) {
          rt.state = "chase";
          rt.alertTimer = 14;
          rt.waitTicks = 6;
          rt.evadeCount = 0;
          rt.lastEvadeTick = -999;
          if (!rt.alertSoundPlayed) {
            rt.alertSoundPlayed = true;
            if (SL.Audio && SL.Audio.playSE) { try { SL.Audio.playSE("cursor"); } catch (_) { void _; } }
          }
          continue;
        }
      } else if (rt.state === "chase") {
        if (dist > detectR + 5) {
          rt.state = "retreat";
          rt.cooldown = 300;
          rt.evadeCount = 0;
          rt.escapedTimer = 80;
          continue;
        }
      } else if (rt.state === "retreat") {
        if (rt.cooldown <= 0 && Math.abs(rt.x - rt.homeX) + Math.abs(rt.y - rt.homeY) <= 1) {
          rt.state = "patrol";
          rt.alertSoundPlayed = false;
        }
      }

      if (rt.alertTimer > 0) continue;
      if (rt.waitTicks > 0) {
        rt.waitTicks -= ds;
        continue;
      }

      // 行動決定
      if (rt.state === "chase") {
        var step = pickEliteStepTowards(mapObj, rts, rt, st.x, st.y, true, st);
        if (step && step.hitPlayer) {
          rt.dir = step.dir;
          engageEliteSymbol(rt.el, mapObj, st, { rt: rt, trigger: "chase_contact" });
          return true;
        }
        if (step) {
          rt.moving = true;
          rt.fromX = rt.x; rt.fromY = rt.y;
          rt.toX = step.x; rt.toY = step.y;
          rt.dir = step.dir;
          rt.moveProg = 0;
          // プレイヤー移動速度(約0.079/frame)より常に少し遅い速度でじわじわ追跡
          rt.moveSpeed = dist <= 2 ? 0.068 : (dist === 3 ? 0.060 : 0.054);
          rt.waitTicks = dist <= 2 ? 3 : (dist === 3 ? 5 : 7);
        } else {
          rt.waitTicks = 12;
        }
      } else if (rt.state === "retreat") {
        if (rt.x === rt.homeX && rt.y === rt.homeY) {
          rt.waitTicks = 25;
        } else {
          var back = pickEliteStepTowards(mapObj, rts, rt, rt.homeX, rt.homeY, false, st);
          if (back) {
            rt.moving = true;
            rt.fromX = rt.x; rt.fromY = rt.y;
            rt.toX = back.x; rt.toY = back.y;
            rt.dir = back.dir;
            rt.moveProg = 0;
            rt.moveSpeed = 0.062;
            rt.waitTicks = 14;
          } else {
            rt._stuckTicks = (rt._stuckTicks || 0) + 1;
            if (rt._stuckTicks >= 6 && rt.cooldown <= 0) { rt.state = "patrol"; rt._stuckTicks = 0; }
            rt.waitTicks = 18;
          }
        }
      } else {
        // Phase 214: 導線パトロール周期（導線上待機 → 導線から外れる → すり抜け猶予待機 → 導線へ戻る）
        var rx = typeof rt.routeX === "number" ? rt.routeX : rt.homeX;
        var ry = typeof rt.routeY === "number" ? rt.routeY : rt.homeY;
        var ox = typeof rt.offX === "number" ? rt.offX : rt.homeX;
        var oy = typeof rt.offY === "number" ? rt.offY : rt.homeY;
        if (!rt.patrolPhase) rt.patrolPhase = "on_route";
        if (typeof rt.phaseTicks !== "number") rt.phaseTicks = 120;

        if (rt.patrolPhase === "on_route") {
          rt.phaseTicks -= Math.max(12, ds);
          if (rt.phaseTicks <= 0) {
            rt.patrolPhase = "leaving_route";
            rt.waitTicks = 6;
          } else {
            rt.waitTicks = 12;
          }
        } else if (rt.patrolPhase === "leaving_route") {
          if (rt.x === ox && rt.y === oy) {
            rt.patrolPhase = "off_route";
            rt.phaseTicks = 175;
            rt.waitTicks = 14;
          } else {
            var stepOff = pickEliteStepTowards(mapObj, rts, rt, ox, oy, false, st);
            if (stepOff) {
              rt.moving = true;
              rt.fromX = rt.x; rt.fromY = rt.y;
              rt.toX = stepOff.x; rt.toY = stepOff.y;
              rt.dir = stepOff.dir;
              rt.moveProg = 0;
              rt.moveSpeed = 0.048;
              rt.waitTicks = 10;
            } else {
              rt.patrolPhase = "off_route";
              rt.phaseTicks = 150;
              rt.waitTicks = 18;
            }
          }
        } else if (rt.patrolPhase === "off_route") {
          rt.phaseTicks -= Math.max(12, ds);
          if (rt.phaseTicks <= 0) {
            rt.patrolPhase = "returning_route";
            rt.waitTicks = 6;
          } else {
            rt.waitTicks = 12;
          }
        } else {
          if (rt.x === rx && rt.y === ry) {
            rt.patrolPhase = "on_route";
            rt.phaseTicks = 135;
            rt.waitTicks = 14;
          } else {
            var stepBack = pickEliteStepTowards(mapObj, rts, rt, rx, ry, false, st);
            if (stepBack) {
              rt.moving = true;
              rt.fromX = rt.x; rt.fromY = rt.y;
              rt.toX = stepBack.x; rt.toY = stepBack.y;
              rt.dir = stepBack.dir;
              rt.moveProg = 0;
              rt.moveSpeed = 0.048;
              rt.waitTicks = 10;
            } else {
              rt.patrolPhase = "on_route";
              rt.phaseTicks = 120;
              rt.waitTicks = 18;
            }
          }
        }
      }
    }
    return false;
  }

  // 属性床の耐性・無効化判定（装備 または 浄化の歩み）
  function hasFloorHazardImmunity(st, kind) {
    if (!st) return false;
    if (Number(st._v121PoisonFieldSteps || 0) > 0) return true;
    var party = Array.isArray(st.party) ? st.party : [];
    var fireImm = { "耐熱の氷織衣": 1, "水のはごろも": 1, "紅蓮の炎鎧": 1, "白銀の氷マント": 1, "星守護のティアラ鎧": 1 };
    var sparkImm = { "絶縁の雷マント": 1, "紅蓮の炎鎧": 1, "天空の聖衣": 1, "星守護のティアラ鎧": 1 };
    for (var i = 0; i < party.length; i++) {
      var u = party[i];
      if (!u || u.hp <= 0 || !u.armor) continue;
      if (kind === "ember" && fireImm[u.armor]) return true;
      if (kind === "spark" && sparkImm[u.armor]) return true;
    }
    return false;
  }

  function triggerFloorHazard(st, kind) {
    if (!st || !Array.isArray(st.party)) return null;
    var label = kind === "ember" ? "🔥 灼熱床" : "⚡ 帯電床";
    if (hasFloorHazardImmunity(st, kind)) {
      if (st._v124LastImmStep !== st.steps && SL.UI && SL.UI.showToast) {
        st._v124LastImmStep = st.steps;
        SL.UI.showToast("🛡️ 装備／浄化の歩みで " + label + " を完全無効化！", 1600);
      }
      return { hazard: kind, immune: true, totalDmg: 0 };
    }
    var totalDmg = 0;
    for (var i = 0; i < st.party.length; i++) {
      var u = st.party[i];
      if (!u || u.hp <= 0) continue;
      var dmg = Math.max(2, Math.round(Number(u.maxHp || 30) * 0.04));
      var before = u.hp;
      u.hp = Math.max(1, u.hp - dmg);
      totalDmg += Math.max(0, before - u.hp);
    }
    playExploreSE(kind);
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) { void _; }
    if (SL.UI && SL.UI.showToast) {
      var tip = kind === "ember" ? "（耐熱の氷織衣・浄化の歩みで無効化）" : "（絶縁の雷マント・浄化の歩みで無効化）";
      SL.UI.showToast(label + "の衝撃！ 味方に微ダメージ" + tip, 2000);
    }
    return { hazard: kind, immune: false, totalDmg: totalDmg };
  }

  function getIceSlideTarget(mapObj, st, isBlockedFn) {
    if (!mapObj || !st || !Array.isArray(mapObj.grid)) return null;
    var row = mapObj.grid[st.y];
    if (!row || row[st.x] !== "i") return null;
    var delta = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[st.dir || "down"];
    if (!delta) return null;
    var nx = st.x + delta[0], ny = st.y + delta[1];
    if (typeof isBlockedFn === "function" && isBlockedFn(mapObj, nx, ny)) return null;
    var nRow = mapObj.grid[ny];
    if (!nRow || !nRow[nx]) return null;
    // ワープ・宝箱・NPCへの強制突入は防止
    if (Array.isArray(mapObj.warps) && mapObj.warps.some(function (w) { return w.x === nx && w.y === ny; })) return null;
    if (Array.isArray(mapObj.npcs) && mapObj.npcs.some(function (n) { return n.x === nx && n.y === ny; })) return null;
    if (Array.isArray(mapObj.chests) && mapObj.chests.some(function (c) { return c.x === nx && c.y === ny; })) return null;
    playExploreSE("ice");
    return { x: nx, y: ny };
  }

  // 歩行ステップ時のフック（回復の泉 "h" / 炎床 "m" / 帯電床 "k" / 氷床 "i"）
  function onFieldStep(mapObj, st) {
    if (!mapObj || !st || !Array.isArray(mapObj.grid)) return null;
    var stepRt = getEliteRuntimeAt(mapObj, st.x, st.y);
    if (stepRt && stepRt.cooldown <= 0 && (Date.now() - _lastEliteEngageAt >= 750)) {
      engageEliteSymbol(stepRt.el, mapObj, st, { rt: stepRt, trigger: "step" });
      return { elite: stepRt.el.id, engaged: true };
    }
    var row = mapObj.grid[st.y];
    if (!row) return null;
    var ch = row[st.x];
    if (ch === "h") {
      var list = HEALING_SPRINGS[mapObj.id] || [];
      var sp = list.find(function (p) { return p.x === st.x && p.y === st.y; }) || { name: "回復の泉" };
      return triggerHealingSpring(st, sp, { manual: false });
    }
    if (ch === "m") return triggerFloorHazard(st, "ember");
    if (ch === "k") return triggerFloorHazard(st, "spark");
    if (ch === "i") return { hazard: "ice", slippery: true };
    return null;
  }

  // 調べる(interact)時のフック（目の前 or 足元の隠し宝箱・強敵・回復の泉）
  function onInteract(mapObj, st, fx, fy) {
    if (!mapObj || !st) return false;
    var mapId = mapObj.id;

    // 1) 強敵シンボル（動的現在位置の目の前、または隣接操作時の足元）
    var _isAdjInteract = (Math.abs(fx - st.x) + Math.abs(fy - st.y)) <= 1;
    var rtFront = getEliteRuntimeAt(mapObj, fx, fy) || (_isAdjInteract ? getEliteRuntimeAt(mapObj, st.x, st.y) : null);
    if (rtFront) {
      return engageEliteSymbol(rtFront.el, mapObj, st, { rt: rtFront, trigger: "interact" });
    }

    // 2) 隠し宝箱（目の前 または 足元）
    var hcs = HIDDEN_CHESTS[mapId] || [];
    for (var hi = 0; hi < hcs.length; hi++) {
      var hc = hcs[hi];
      if ((hc.x === fx && hc.y === fy) || (hc.x === st.x && hc.y === st.y)) {
        if (!isChestOpened(hc.id, st)) {
          openHiddenChest(hc, st);
          return true;
        }
      }
    }

    // 3) 回復の泉（目の前 または 足元）
    var sps = HEALING_SPRINGS[mapId] || [];
    for (var si = 0; si < sps.length; si++) {
      var sp = sps[si];
      if ((sp.x === fx && sp.y === fy) || (sp.x === st.x && sp.y === st.y)) {
        triggerHealingSpring(st, sp, { manual: true });
        return true;
      }
    }
    return false;
  }

  // 2Dマップ描画フック（隠し宝箱きらめき / 回復の泉波紋 / 強敵シンボルオーラ）
  function draw2D(ctx, viewW, viewH, st, m, camX, camY, tileSize, animTick) {
    if (!ctx || !m) return;
    var T = tileSize || 16;
    var t = Number(animTick || 0);
    var mapId = m.id;

    // 回復の泉の水面きらめき
    var sps = HEALING_SPRINGS[mapId] || [];
    for (var si = 0; si < sps.length; si++) {
      var sx = sps[si].x * T - camX + T * 0.5;
      var sy = sps[si].y * T - camY + T * 0.5;
      if (sx < -T || sy < -T || sx > viewW + T || sy > viewH + T) continue;
      var pulse = 0.45 + 0.4 * Math.sin(t * 0.10 + si);
      ctx.save();
      ctx.strokeStyle = "rgba(125,211,252," + pulse.toFixed(2) + ")";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + 2.5 * Math.sin(t * 0.08), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 隠し宝箱（未開封のみ星粒きらめき表示）
    var hcs = HIDDEN_CHESTS[mapId] || [];
    for (var hi = 0; hi < hcs.length; hi++) {
      var hc = hcs[hi];
      if (isChestOpened(hc.id, st)) continue;
      var hx = hc.x * T - camX + T * 0.5;
      var hy = hc.y * T - camY + T * 0.5;
      if (hx < -T || hy < -T || hx > viewW + T || hy > viewH + T) continue;
      var gl = 0.5 + 0.5 * Math.sin(t * 0.14 + hi * 1.7);
      ctx.save();
      ctx.fillStyle = "rgba(253,224,71," + (0.45 + 0.5 * gl).toFixed(2) + ")";
      var r = 2 + gl * 2.2;
      ctx.fillRect(hx - r, hy - 0.8, r * 2, 1.6);
      ctx.fillRect(hx - 0.8, hy - r, 1.6, r * 2);
      ctx.fillStyle = "rgba(255,255,255," + gl.toFixed(2) + ")";
      ctx.fillRect(hx - 1, hy - 1, 2, 2);
      ctx.restore();
    }

    // 強敵シンボル（Phase 143: 動的移動補間＋キャラ別造形＆カラー＋追跡『！』／かわし／見失い『💦』表示）
    var rts = ensureEliteRuntime(m);
    for (var ei = 0; ei < rts.length; ei++) {
      var rt = rts[ei];
      if (rt.defeated) continue;
      var el = rt.el;
      var wx = rt.moving ? (rt.fromX + (rt.toX - rt.fromX) * rt.moveProg) : rt.x;
      var wy = rt.moving ? (rt.fromY + (rt.toY - rt.fromY) * rt.moveProg) : rt.y;
      var ex = wx * T - camX;
      var ey = wy * T - camY;
      if (ex < -T * 1.5 || ey < -T * 1.5 || ex > viewW + T * 1.5 || ey > viewH + T * 1.5) continue;
      var cleared = hasFlag(el.flag, st);
      var isChasing = rt.state === "chase";
      var isRetreat = rt.state === "retreat";
      var vis = el.visual || { shape: "wolf", body: "#7f1d1d", accent: "#fca5a5", eye: "#fde047", aura: "220,38,38" };
      var bob = Math.round(Math.sin(t * (isChasing ? 0.22 : 0.11) + ei) * (rt.moving ? 1.8 : 1.1));
      var glow = (isChasing ? 0.62 : 0.42) + 0.30 * Math.sin(t * (isChasing ? 0.20 : 0.12) + ei);

      ctx.save();
      // オーラ（撃破済みは青系、追跡中は強い赤発光、通常はキャラ固有色）
      var auraRgb = isChasing ? "239,68,68" : (cleared ? "56,189,248" : (vis.aura || "220,38,38"));
      ctx.fillStyle = "rgba(" + auraRgb + "," + (cleared && !isChasing ? (glow * 0.48) : glow).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(ex + T * 0.5, ey + T * 0.62, T * (isChasing ? 0.52 : 0.45), 0, Math.PI * 2);
      ctx.fill();

      var sc = T / 16;
      var strideX = rt.moving ? (Math.sin(rt.moveProg * Math.PI * 2) * 0.8 * sc) : 0;
      var shScale = Math.max(0.72, 1 - bob * 0.08);
      if (typeof ctx.translate === "function" && typeof ctx.scale === "function") {
        ctx.save();
        ctx.translate(ex + strideX + T * 0.5, ey + T * 0.86);
        ctx.scale(1, 0.42);
        ctx.fillStyle = "rgba(15,23,42," + (cleared && !isChasing ? "0.26" : "0.42") + ")";
        ctx.beginPath();
        ctx.arc(0, 0, T * 0.42 * shScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (isChasing && typeof ctx.stroke === "function") {
          var pulseP202 = 0.5 + 0.5 * Math.sin(t * 0.28 + ei);
          ctx.save();
          ctx.translate(ex + strideX + T * 0.5, ey + T * 0.82);
          ctx.scale(1, 0.48);
          ctx.strokeStyle = "rgba(254,240,138," + (0.45 + 0.4 * pulseP202).toFixed(2) + ")";
          ctx.lineWidth = Math.max(1, 1.4 * sc);
          ctx.beginPath();
          ctx.arc(0, 0, T * (0.52 + 0.09 * pulseP202), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      var bodyCol = cleared ? "#0369a1" : vis.body;
      var accCol = cleared ? "#bae6fd" : vis.accent;
      var eyeCol = cleared ? "#e0f2fe" : vis.eye;
      var sh = vis.shape || "wolf";
      if (cleared && !isChasing) ctx.globalAlpha = 0.82;
      if (typeof ctx.translate === "function") { ctx.save(); ctx.translate(strideX, 0); }

      // キャラ造形別ドットシルエット
      ctx.fillStyle = bodyCol;
      if (sh === "slime") {
        ctx.fillRect(ex + 2, ey + 6 + bob, 12, 7);
        ctx.fillRect(ex + 4, ey + 4 + bob, 8, 3);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 5, ey + 5 + bob, 2, 2);
      } else if (sh === "wing") {
        ctx.fillRect(ex + 4, ey + 4 + bob, 8, 9);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 1, ey + 5 + bob, 3, 5);
        ctx.fillRect(ex + 12, ey + 5 + bob, 3, 5);
      } else if (sh === "dragon") {
        ctx.fillRect(ex + 3, ey + 3 + bob, 10, 10);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 1, ey + 4 + bob, 2, 6);
        ctx.fillRect(ex + 13, ey + 4 + bob, 2, 6);
        ctx.fillRect(ex + 4, ey + 1 + bob, 2, 2);
        ctx.fillRect(ex + 10, ey + 1 + bob, 2, 2);
      } else if (sh === "golem") {
        ctx.fillRect(ex + 2, ey + 2 + bob, 12, 11);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 2, ey + 2 + bob, 12, 2);
        ctx.fillRect(ex + 5, ey + 10 + bob, 6, 2);
      } else if (sh === "crown") {
        ctx.fillRect(ex + 3, ey + 4 + bob, 10, 9);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 3, ey + 1 + bob, 2, 3);
        ctx.fillRect(ex + 7, ey + 0 + bob, 2, 4);
        ctx.fillRect(ex + 11, ey + 1 + bob, 2, 3);
      } else if (sh === "ghost") {
        ctx.fillRect(ex + 3, ey + 2 + bob, 10, 9);
        ctx.fillRect(ex + 3, ey + 11 + bob, 2, 2);
        ctx.fillRect(ex + 7, ey + 11 + bob, 2, 2);
        ctx.fillRect(ex + 11, ey + 11 + bob, 2, 2);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 4, ey + 2 + bob, 8, 2);
      } else if (sh === "horn") {
        ctx.fillRect(ex + 3, ey + 4 + bob, 10, 9);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 2, ey + 1 + bob, 3, 3);
        ctx.fillRect(ex + 11, ey + 1 + bob, 3, 3);
      } else {
        // wolf
        ctx.fillRect(ex + 3, ey + 3 + bob, 10, 10);
        ctx.fillStyle = accCol;
        ctx.fillRect(ex + 4, ey + 1 + bob, 2, 2);
        ctx.fillRect(ex + 10, ey + 1 + bob, 2, 2);
      }

      // 向きに応じた目線
      var edx = rt.dir === "left" ? -1 : (rt.dir === "right" ? 1 : 0);
      var edy = rt.dir === "up" ? -1 : (rt.dir === "down" ? 1 : 0);
      ctx.fillStyle = eyeCol;
      ctx.fillRect(ex + 5 + edx, ey + 6 + bob + edy, 2, 2);
      ctx.fillRect(ex + 9 + edx, ey + 6 + bob + edy, 2, 2);
      if (typeof ctx.translate === "function") ctx.restore();
      ctx.globalAlpha = 1;
      if (cleared && !isChasing) {
        ctx.fillStyle = "#fde047";
        ctx.fillRect(ex + 12 * sc, ey + 1 * sc, 2 * sc, 2 * sc);
      }

      // 頭上状態インジケータ（追跡中：！＆かわし回数／逃げ切り直後：💦）
      if (isChasing) {
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(ex + 6, ey - 7 + bob, 4, 6);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(ex + 7, ey - 6 + bob, 2, 3);
        ctx.fillRect(ex + 7, ey - 2 + bob, 2, 1);
        if (rt.evadeCount > 0) {
          ctx.fillStyle = "#38bdf8";
          for (var evi = 0; evi < rt.evadeCount; evi++) {
            ctx.fillRect(ex + 2 + evi * 5, ey - 11 + bob, 3, 2);
          }
        }
      } else if (isRetreat && rt.escapedTimer > 0) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(ex + 12, ey - 5 + bob, 2, 4);
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(ex + 12, ey - 4 + bob, 1, 2);
      }
      ctx.restore();
    }
  }

  // ===== 育成導線データ生成（スキル習得予告 / おすすめ装備比較 / 探索進捗） =====
  function getUpcomingSkills(unit, limit) {
    var lim = limit || 5;
    if (!unit) return [];
    var lv = Math.max(1, Number(unit.lv || 1));
    var owned = Array.isArray(unit.skills) ? unit.skills : [];
    var catalog = (SL.DQCatalog && SL.DQCatalog.EXTRA_SKILLS) || (SL.Monsters && SL.Monsters.SKILLS) || {};
    var list = [];
    Object.keys(catalog).forEach(function (nm) {
      var sk = catalog[nm];
      if (!sk || sk.enemyOnly || sk.lv1000Only) return;
      var req = Number(sk.learnLv || 1);
      if (req > lv && owned.indexOf(nm) === -1) {
        list.push({ name: nm, learnLv: req, remainLv: req - lv, mp: Number(sk.mp || 0), cat: sk.cat || "特技", desc: sk.desc || "" });
      }
    });
    list.sort(function (a, b) { return a.learnLv - b.learnLv || a.mp - b.mp; });
    return list.slice(0, lim);
  }

  function getRecommendedUpgrades(st, limit) {
    var lim = limit || 4;
    var s = st || getState();
    if (!s || !Array.isArray(s.party) || !s.party[0]) return [];
    var hero = s.party[0];
    var defs = (SL.State && SL.State.ITEM_DEFS) || (SL.DQCatalog && SL.DQCatalog.CATALOG_ITEMS) || {};
    var reached = (SL.DQCatalog && SL.DQCatalog.getReachedStage) ? SL.DQCatalog.getReachedStage(s) : 1;
    var curWDef = hero.weapon ? defs[hero.weapon] : null;
    var curADef = hero.armor ? defs[hero.armor] : null;
    var curWScore = curWDef ? (Number(curWDef.atk || 0) + Number(curWDef.wis || 0) * 0.5) : 0;
    var curAScore = curADef ? (Number(curADef.def || 0) + Number(curADef.wis || 0) * 0.4) : 0;
    var gold = Number(s.gold || 0);
    var rec = [];

    Object.keys(defs).forEach(function (nm) {
      var d = defs[nm];
      if (!d || (d.type !== "weapon" && d.type !== "armor")) return;
      if (Number(d.stageReq || 1) > reached) return;
      var price = Number(d.price || 0);
      if (price <= 0) return;
      var score = d.type === "weapon"
        ? (Number(d.atk || 0) + Number(d.wis || 0) * 0.5)
        : (Number(d.def || 0) + Number(d.wis || 0) * 0.4);
      var baseScore = d.type === "weapon" ? curWScore : curAScore;
      var gain = Math.round((score - baseScore) * 10) / 10;
      var hasSpecial = !!(d.elem === "poison" || d.statusKind || d.poisonResist || d.sleepResist || d.paralyzeResist || d.burnResist || d.allStatusResist);
      if (gain <= 0 && !hasSpecial) return;
      if (hero.weapon === nm || hero.armor === nm) return;
      rec.push({
        name: nm, type: d.type, price: price, needGold: Math.max(0, price - gold),
        canBuyNow: gold >= price, stageReq: Number(d.stageReq || 1),
        atk: Number(d.atk || 0), def: Number(d.def || 0), wis: Number(d.wis || 0),
        gain: gain, special: hasSpecial, desc: d.desc || ""
      });
    });

    rec.sort(function (a, b) {
      if (a.canBuyNow !== b.canBuyNow) return a.canBuyNow ? -1 : 1;
      if (a.needGold !== b.needGold) return a.needGold - b.needGold;
      return b.gain - a.gain;
    });
    return rec.slice(0, lim);
  }

  function getMapExploreSummary(mapId, st) {
    var s = st || getState();
    var mId = mapId || (s && s.mapId) || "field_start";
    var mObj = (SL.Maps && typeof SL.Maps.get === "function") ? SL.Maps.get(mId) : null;
    var normalChests = (mObj && Array.isArray(mObj.chests)) ? mObj.chests : [];
    var hidden = HIDDEN_CHESTS[mId] || [];
    var springs = HEALING_SPRINGS[mId] || [];
    var elites = ELITE_SYMBOLS[mId] || [];
    return {
      mapId: mId,
      mapName: (mObj && mObj.name) || mId,
      normalTotal: normalChests.length,
      normalOpened: normalChests.filter(function (c) { return isChestOpened(c.id, s); }).length,
      hiddenTotal: hidden.length,
      hiddenOpened: hidden.filter(function (c) { return isChestOpened(c.id, s); }).length,
      hiddenUnopenedHints: hidden.filter(function (c) { return !isChestOpened(c.id, s); }).map(function (c) { return c.hint; }),
      springs: springs.map(function (sp) { return { name: sp.name, hint: sp.hint }; }),
      elites: elites.map(function (el) { var _p143St = getState();
    var _p143AllEl = Object.keys(ELITE_SYMBOLS).reduce(function (acc, k) { return acc.concat(ELITE_SYMBOLS[k] || []); }, []);
    var _p143ClrEl = _p143AllEl.filter(function (el) { return hasFlag(el.flag, _p143St); }).length;
    return {
      totalElitesCount: _p143AllEl.length,
      totalElitesCleared: _p143ClrEl, name: el.name, recLv: el.recLv, hint: el.hint, cleared: hasFlag(el.flag, s), rewardItem: el.rewardItem }; })
    };
  }

  // Phase 168: 探索コンパス（方位・歩数）＆ダンジョンギミック対策診断
  function calcCompassDirP168(px, py, tx, ty) {
    var dx = Number(tx || 0) - Number(px || 0);
    var dy = Number(ty || 0) - Number(py || 0);
    var steps = Math.abs(dx) + Math.abs(dy);
    if (steps === 0) return { dir: "ここ", steps: 0 };
    var ns = dy < -1 ? "北" : (dy > 1 ? "南" : "");
    var ew = dx < -1 ? "西" : (dx > 1 ? "東" : "");
    if (!ns && !ew) {
      ns = dy < 0 ? "北" : (dy > 0 ? "南" : "");
      ew = dx < 0 ? "西" : (dx > 0 ? "東" : "");
    }
    return { dir: (ns + ew) || "近く", steps: steps };
  }

  function getExploreCompassAndHazardsP168(mapId, st) {
    var s = st || getState() || {};
    var mId = mapId || s.mapId || "field_start";
    var mObj = (SL.Maps && typeof SL.Maps.get === "function") ? SL.Maps.get(mId) : null;
    var px = Number(s.x || 0);
    var py = Number(s.y || 0);
    var heroLv = Number((s.party && s.party[0] && s.party[0].lv) || 1);

    // 未発見隠し宝箱（最寄り）
    var hiddenList = (HIDDEN_CHESTS[mId] || []).filter(function (c) { return !isChestOpened(c.id, s); });
    var nearestChest = null;
    hiddenList.forEach(function (c) {
      var cp = calcCompassDirP168(px, py, c.x, c.y);
      if (!nearestChest || cp.steps < nearestChest.steps) {
        nearestChest = { id: c.id, hint: c.hint, dir: cp.dir, steps: cp.steps };
      }
    });

    // 未撃破強敵（最寄り）
    var eliteList = (ELITE_SYMBOLS[mId] || []).filter(function (el) { return !hasFlag(el.flag, s); });
    var nearestElite = null;
    eliteList.forEach(function (el) {
      var cp = calcCompassDirP168(px, py, el.x, el.y);
      var recLv = Number(el.recLv || 1);
      var diffLv = recLv - heroLv;
      var lvStatus = diffLv <= 0 ? "挑戦OK!" : ("推奨Lvまであと" + diffLv);
      if (!nearestElite || cp.steps < nearestElite.steps) {
        var _elSp = (SL.Monsters && typeof SL.Monsters.get === "function") ? SL.Monsters.get(el.baseId) : null;
        var _elSubj = (_elSp && _elSp.subject) ? String(_elSp.subject) : (el.subject || "総合");
        nearestElite = { name: el.name, baseId: el.baseId, subject: _elSubj, recLv: recLv, lvStatus: lvStatus, hint: el.hint, rewardItem: el.rewardItem, dir: cp.dir, steps: cp.steps };
      }
    });

    // マップのギミック床検出とパーティ対策状況
    var grid = (mObj && Array.isArray(mObj.grid)) ? mObj.grid : [];
    var hasIce = false, hasEmber = false, hasSpark = false, hasPoison = false;
    for (var gy = 0; gy < grid.length; gy++) {
      var rowStr = String(grid[gy] || "");
      if (!hasIce && rowStr.indexOf("i") >= 0) hasIce = true;
      if (!hasEmber && rowStr.indexOf("m") >= 0) hasEmber = true;
      if (!hasSpark && rowStr.indexOf("k") >= 0) hasSpark = true;
      if (!hasPoison && rowStr.indexOf("p") >= 0) hasPoison = true;
    }
    if (!grid.length) {
      if (mId === "tower_parallel") hasIce = true;
      if (mId === "tower_unique") hasEmber = true;
      if (mId === "tower_serial") hasSpark = true;
      if (mId === "field_start" || mId === "continent_main") hasPoison = true;
    }

    var hazards = [];
    if (hasEmber) {
      var emOk = hasFloorHazardImmunity(s, "ember");
      hazards.push({ kind: "ember", label: "🔥 灼熱床", ready: emOk, advice: emOk ? "対策OK（無効化中）" : "耐熱の氷織衣・水のはごろも・浄化の歩み推奨" });
    }
    if (hasSpark) {
      var spOk = hasFloorHazardImmunity(s, "spark");
      hazards.push({ kind: "spark", label: "⚡ 帯電床", ready: spOk, advice: spOk ? "対策OK（無効化中）" : "絶縁の雷マント・浄化の歩み推奨" });
    }
    if (hasPoison) {
      var poOk = !!(Number(s._v121PoisonFieldSteps || 0) > 0 || (SL.V19PoisonChain && typeof SL.V19PoisonChain.hasSwampImmunity === "function" && SL.V19PoisonChain.hasSwampImmunity(s)));
      hazards.push({ kind: "poison", label: "☠️ 毒沼", ready: poOk, advice: poOk ? "対策OK（無効化中）" : "どくけし草・浄化の歩み・毒無効防具推奨" });
    }
    if (hasIce) {
      hazards.push({ kind: "ice", label: "❄️ 氷床", ready: true, advice: "壁や通常床まで一直線に滑走（角度に注意）" });
    }

    var allEl = Object.keys(ELITE_SYMBOLS).reduce(function (acc, k) { return acc.concat(ELITE_SYMBOLS[k] || []); }, []);
    var clearedEl = allEl.filter(function (el) { return hasFlag(el.flag, s); }).length;

    return {
      mapId: mId,
      heroLv: heroLv,
      nearestChest: nearestChest,
      nearestElite: nearestElite,
      hazards: hazards,
      globalElitesCleared: clearedEl,
      globalElitesTotal: allEl.length
    };
  }

  function appendExploreCompassDomP168(cardEl, mapId, st) {
    if (!cardEl || typeof document === "undefined") return;
    var info = getExploreCompassAndHazardsP168(mapId, st);
    var sec = document.createElement("div");
    sec.className = "v19-p123-sec";
    sec.setAttribute("data-v19-p168-compass", "1");

    var head = document.createElement("div");
    head.style.cssText = "font-weight:900;font-size:13px;color:#38bdf8;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;";
    var hTitle = document.createElement("span");
    hTitle.textContent = "🧭 探索コンパス＆ギミック対策";
    var hCount = document.createElement("span");
    hCount.style.cssText = "font-size:11px;color:#fde68a;";
    hCount.textContent = "全強敵 " + info.globalElitesCleared + " / " + info.globalElitesTotal;
    head.appendChild(hTitle);
    head.appendChild(hCount);
    sec.appendChild(head);

    function addRow(leftText, badgeText, badgeBg) {
      var row = document.createElement("div");
      row.className = "v19-p123-row";
      var lSpan = document.createElement("span");
      lSpan.textContent = leftText;
      var rSpan = document.createElement("span");
      rSpan.className = "v19-p123-pill";
      rSpan.style.cssText = "background:" + badgeBg + ";color:#fff;";
      rSpan.textContent = badgeText;
      row.appendChild(lSpan);
      row.appendChild(rSpan);
      sec.appendChild(row);
    }

    if (info.nearestChest) {
      addRow("✨ 最寄り隠し宝箱：" + info.nearestChest.hint, info.nearestChest.dir + "・約" + info.nearestChest.steps + "歩", "#d97706");
    } else {
      addRow("✨ このマップの隠し宝箱", "全発見済", "#0284c7");
    }
    if (info.nearestElite) {
      addRow("👹 最寄り強敵：" + info.nearestElite.name + "（推奨Lv." + info.nearestElite.recLv + "）", info.nearestElite.dir + "約" + info.nearestElite.steps + "歩 / " + info.nearestElite.lvStatus, info.nearestElite.lvStatus === "挑戦OK!" ? "#16a34a" : "#b91c1c");
    } else {
      addRow("👹 このマップの強敵シンボル", "全撃破済", "#0284c7");
    }
    info.hazards.forEach(function (hz) {
      addRow(hz.label + "：" + hz.advice, hz.ready ? "対策OK" : "注意", hz.ready ? "#0f766e" : "#b45309");
    });

    if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.getUnifiedReviewQueue === "function" && typeof SL.V19QuizSrsLoop.openModal === "function") {
      var subjFocus = (info.nearestElite && info.nearestElite.subject && info.nearestElite.subject !== "総合") ? info.nearestElite.subject : "";
      var subjQueue = subjFocus ? SL.V19QuizSrsLoop.getUnifiedReviewQueue({ limit: 3, subject: subjFocus, onlyDue: true, strictGrade: false }) : [];
      var topQueue = subjQueue.length > 0 ? subjQueue : SL.V19QuizSrsLoop.getUnifiedReviewQueue({ limit: 2, onlyDue: true, strictGrade: false });
      var srsBox = document.createElement("div");
      srsBox.className = "v19-p123-sec";
      srsBox.setAttribute("data-v19-p170-srs", "1");
      var sHead = document.createElement("div");
      sHead.style.cssText = "font-weight:900;font-size:13px;color:#6ee7b7;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;";
      var sTitle = document.createElement("span");
      sTitle.textContent = subjFocus ? ("📚 強敵対策・弱点予習（" + subjFocus + "）") : "📚 9学年・弱点復習ループ";
      var sOpen = document.createElement("button");
      sOpen.type = "button";
      sOpen.className = "v19-p123-pill";
      sOpen.style.cssText = "background:#0284c7;color:#fff;border:none;cursor:pointer;padding:3px 9px;";
      sOpen.textContent = "復習キューを開く";
      sOpen.addEventListener("click", function () { closeNavModal(); SL.V19QuizSrsLoop.openModal("queue", "", { subject: subjFocus }); });
      sHead.appendChild(sTitle);
      sHead.appendChild(sOpen);
      srsBox.appendChild(sHead);
      if (topQueue.length > 0) {
        topQueue.slice(0, 2).forEach(function (qItem) {
          var qRow = document.createElement("div");
          qRow.className = "v19-p123-row";
          var qLbl = document.createElement("span");
          qLbl.textContent = "【" + qItem.grade + "・" + qItem.subject + "】" + qItem.unitName + (qItem.remedialTier ? ("（" + qItem.tierLabel + "）") : "");
          var qBtn = document.createElement("button");
          qBtn.type = "button";
          qBtn.className = "v19-p123-pill";
          qBtn.style.cssText = "background:#059669;color:#fff;border:none;cursor:pointer;padding:3px 9px;";
          qBtn.textContent = "今すぐ復習";
          qBtn.addEventListener("click", function () { closeNavModal(); SL.V19QuizSrsLoop.openModal("drill", qItem.unitId, { subject: qItem.subject }); });
          qRow.appendChild(qLbl);
          qRow.appendChild(qBtn);
          srsBox.appendChild(qRow);
        });
      } else {
        var emptyRow = document.createElement("div");
        emptyRow.className = "v19-p123-row";
        var emptyTxt = document.createElement("span");
        emptyTxt.textContent = subjFocus ? (subjFocus + " の要復習単元はクリア済み！おまかせ予習ができます。") : "現在、期限超過の要復習単元はありません。";
        var qTry = document.createElement("button");
        qTry.type = "button";
        qTry.className = "v19-p123-pill";
        qTry.style.cssText = "background:#059669;color:#fff;border:none;cursor:pointer;padding:3px 9px;";
        qTry.textContent = "1問予習する";
        qTry.addEventListener("click", function () { closeNavModal(); SL.V19QuizSrsLoop.openModal("drill", "", { subject: subjFocus }); });
        emptyRow.appendChild(emptyTxt);
        emptyRow.appendChild(qTry);
        srsBox.appendChild(emptyRow);
      }
      sec.appendChild(srsBox);
    }
    var firstSec = cardEl.querySelector(".v19-p123-sec");
    if (firstSec && firstSec.parentNode) {
      firstSec.parentNode.insertBefore(sec, firstSec.nextSibling);
    } else {
      cardEl.appendChild(sec);
    }
  }

  // ===== フィールドUI：探索＆育成ナビボタン＋モーダル =====
  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + BTN_ID + "{position:fixed;right:10px;top:86px;z-index:8800;padding:6px 11px;border-radius:999px;border:1.5px solid #38bdf8;background:linear-gradient(135deg,rgba(15,23,42,.92),rgba(30,58,138,.92));color:#f0f9ff;font-size:12px;font-weight:900;cursor:pointer;box-shadow:0 3px 12px rgba(14,165,233,.35);display:none;align-items:center;gap:5px;}",
      "#" + BTN_ID + ":hover{filter:brightness(1.12);}",
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:9920;background:rgba(2,6,23,.76);display:flex;align-items:center;justify-content:center;padding:12px;}",
      ".v19-p123-card{width:min(540px,96vw);max-height:86vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #38bdf8;border-radius:16px;padding:14px 16px;color:#f8fafc;box-shadow:0 12px 36px rgba(0,0,0,.6);font-family:inherit;}",
      ".v19-p123-sec{margin-top:10px;padding:9px 11px;border-radius:10px;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.25);}",
      ".v19-p123-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;border-bottom:1px dashed rgba(148,163,184,.2);font-size:12px;}",
      ".v19-p123-row:last-child{border-bottom:none;}",
      ".v19-p123-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function closeNavModal() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov) ov.remove();
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c];
    });
  }

  function openNavModal() {
    if (typeof document === "undefined") return;
    ensureStyles();
    closeNavModal();
    var st = getState();
    if (!st || !st.party || !st.party[0]) return;
    var hero = st.party[0];
    var sum = getMapExploreSummary(st.mapId, st);
    var nextSkills = getUpcomingSkills(hero, 5);
    var upgrades = getRecommendedUpgrades(st, 4);

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var card = mkDiv("v19-p123-card");
    var topRow = mkDiv("", "display:flex;justify-content:space-between;align-items:center;gap:8px;");
    topRow.appendChild(mkDiv("", "font-size:15px;font-weight:900;color:#7dd3fc;", "🧭 探索＆育成ナビ（Lv." + Number(hero.lv || 1) + " ／ " + Number(st.gold || 0) + "G）"));
    var clB = document.createElement("button"); clB.type = "button"; clB.id = "v19-p123-close"; clB.style.cssText = "background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer;"; clB.textContent = "閉じる";
    topRow.appendChild(clB); card.appendChild(topRow);
    if (Number(st._v123SpringBlessing || 0) > 0) card.appendChild(mkDiv("", "margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(14,165,233,.2);border:1px solid #38bdf8;font-size:12px;font-weight:800;color:#bae6fd;", "💧 泉の祝福 有効中：次の戦闘の獲得EXP +25%！"));
    var sec1 = mkDiv("v19-p123-sec");
    sec1.appendChild(mkDiv("", "font-weight:900;font-size:13px;color:#fde047;margin-bottom:4px;", "🗺️ " + String(sum.mapName || "") + " の探索状況"));
    var addKV = function (par, lTxt, rTxt, rTag, rCss) {
      var r = mkDiv("v19-p123-row"); var s1 = document.createElement("span"); s1.textContent = lTxt;
      var s2 = document.createElement(rTag || "strong"); if (rCss) s2.style.cssText = rCss; s2.textContent = rTxt;
      r.appendChild(s1); r.appendChild(s2); par.appendChild(r);
    };
    addKV(sec1, "📦 通常宝箱", sum.normalOpened + " / " + sum.normalTotal, "strong");
    addKV(sec1, "✨ 隠し宝箱（星きらめき）", sum.hiddenOpened + " / " + sum.hiddenTotal, "strong");
    if (sum.hiddenUnopenedHints.length) sec1.appendChild(mkDiv("", "font-size:11px;color:#fde68a;padding:3px 0;", "未発見ヒント：" + sum.hiddenUnopenedHints.join(" ／ ")));
    if (sum.springs.length) addKV(sec1, "💧 回復の泉", sum.springs.map(function (x) { return x.name + "（" + x.hint + "）"; }).join("・"), "span", "color:#7dd3fc;");
    sum.elites.forEach(function (el) {
      var r = mkDiv("v19-p123-row"); var s1 = document.createElement("span"); s1.textContent = String(el.name || "") + "（推奨Lv." + el.recLv + "・" + String(el.hint || "") + "）";
      var s2 = document.createElement("span"); s2.className = "v19-p123-pill"; s2.style.cssText = "background:" + (el.cleared ? "#0284c7" : "#b91c1c") + ";color:#fff;"; s2.textContent = el.cleared ? "撃破済" : ("報酬:" + String(el.rewardItem || ""));
      r.appendChild(s1); r.appendChild(s2); sec1.appendChild(r);
    });
    card.appendChild(sec1);
    var sec2 = mkDiv("v19-p123-sec");
    sec2.appendChild(mkDiv("", "font-weight:900;font-size:13px;color:#a5f3fc;margin-bottom:4px;", "✨ 次に覚えるスキル・呪文（主人公）"));
    if (!nextSkills.length) {
      sec2.appendChild(mkDiv("", "font-size:12px;color:#94a3b8;", "現在習得予定のスキルはすべて習得済みです！"));
    } else {
      nextSkills.forEach(function (sk) {
        var r = mkDiv("v19-p123-row"); var sp = document.createElement("span");
        var stB = document.createElement("strong"); stB.textContent = "Lv." + sk.learnLv; sp.appendChild(stB);
        sp.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("（あと" + sk.remainLv + "Lv）『" + String(sk.name || "") + "』"));
        var mt = document.createElement("span"); mt.style.cssText = "color:#94a3b8;font-size:11px;"; mt.textContent = " [" + String(sk.cat || "") + " MP" + sk.mp + "]"; sp.appendChild(mt);
        r.appendChild(sp); sec2.appendChild(r);
      });
    }
    card.appendChild(sec2);
    var sec3 = mkDiv("v19-p123-sec");
    sec3.appendChild(mkDiv("", "font-weight:900;font-size:13px;color:#86efac;margin-bottom:4px;", "🛡️ おすすめ装備アップグレード（現在：" + String(hero.weapon || "なし") + " ／ " + String(hero.armor || "なし") + "）"));
    if (!upgrades.length) {
      sec3.appendChild(mkDiv("", "font-size:12px;color:#94a3b8;", "現在到達エリアの最強クラスを装備中です！"));
    } else {
      upgrades.forEach(function (up) {
        var stat = up.type === "weapon" ? ("攻+" + up.atk + (up.wis ? (" 知+" + up.wis) : "")) : ("守+" + up.def + (up.wis ? (" 知+" + up.wis) : ""));
        var r = mkDiv("v19-p123-row"); var sL = document.createElement("span");
        var stB = document.createElement("strong"); stB.textContent = String(up.name || ""); sL.appendChild(stB); sL.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var sM = document.createElement("span"); sM.style.color = "#94a3b8"; sM.textContent = "(" + stat + " / " + up.price + "G)"; sL.appendChild(sM);
        var tg = document.createElement("span"); tg.className = "v19-p123-pill";
        tg.style.cssText = up.canBuyNow ? "background:#16a34a;color:#fff;" : "background:#475569;color:#e2e8f0;";
        tg.textContent = up.canBuyNow ? "今すぐ買える!" : ("あと" + up.needGold + "G");
        r.appendChild(sL); r.appendChild(tg); sec3.appendChild(r);
      });
    }
    card.appendChild(sec3);
    if (SL.V19CompanionSynergy && typeof SL.V19CompanionSynergy.appendNavSectionDom === "function") {
      SL.V19CompanionSynergy.appendNavSectionDom(card, st);
    }
    ov.appendChild(card);
    appendExploreCompassDomP168(card, st.mapId, st);

    ov.addEventListener("click", function (ev) { if (ev.target === ov) closeNavModal(); });
    document.body.appendChild(ov);
    var cBtn = ov.querySelector("#v19-p123-close");
    if (cBtn) cBtn.addEventListener("click", closeNavModal);
    if (SL.V19CompanionSynergy && typeof SL.V19CompanionSynergy.bindNavSectionEvents === "function") {
      SL.V19CompanionSynergy.bindNavSectionEvents(ov, openNavModal);
    }
  }

  function syncNavButton() {
    if (typeof document === "undefined") return;
    ensureStyles();
    var btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = BTN_ID;
      btn.type = "button";
      btn.addEventListener("click", openNavModal);
      document.body.appendChild(btn);
    }
    var hide = isInBattle() || isInTitle() || !getState();
    btn.style.display = hide ? "none" : "inline-flex";
    if (!hide) {
      var st = getState();
      var sum = getMapExploreSummary(st.mapId, st);
      var remH = sum.hiddenTotal - sum.hiddenOpened;
      btn.textContent = "🧭 探索＆育成" + (remH > 0 ? (" ✨" + remH) : "");
      var safeTop = 86;
      var hudEl = document.querySelector(".hud-bar");
      if (hudEl && hudEl.getBoundingClientRect) {
        var hr = hudEl.getBoundingClientRect();
        if (hr.height > 0 && hr.bottom > 0 && hr.bottom < 140) safeTop = Math.max(safeTop, Math.ceil(hr.bottom + 8));
      }
      var pswap = document.getElementById("v13-pswap-btn");
      if (pswap && pswap.getBoundingClientRect) {
        var pcs = window.getComputedStyle ? window.getComputedStyle(pswap) : null;
        if (!pcs || (pcs.display !== "none" && pcs.visibility !== "hidden")) {
          var pr = pswap.getBoundingClientRect();
          if (pr.width > 0 && pr.height > 0 && pr.bottom > 0 && pr.bottom < 180 && pr.right > ((window.innerWidth || 1024) - 240)) {
            safeTop = Math.max(safeTop, Math.ceil(pr.bottom + 8));
          }
        }
      }
      btn.style.top = safeTop + "px";
    }
  }

  if (typeof document !== "undefined") {
    var boot = function () { ensureStyles(); syncNavButton(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
    setInterval(function () { syncNavButton(); p211SyncLinkButton(); }, 1200);
    if (window.addEventListener) {
      window.addEventListener("keydown", function (ev) {
        if (ev && ev.key === "Escape" && document.getElementById(MODAL_ID)) {
          closeNavModal();
        }
      }, true);
    }
  }

/* === PHASE211_RPG_STUDY_LINKAGE_START === */
  var P211_LINK_KEY = "sl_p211_rpg_study_linkage_v1";
  var P211_LINK_BTN_ID = "v19-p211-study-link-btn";
  var P211_LINK_MODAL_ID = "v19-p211-linkage-modal";

  function p211IsStandaloneHomeStudy() {
    try {
      if (typeof window !== "undefined" && window.SL) {
        if (window.SL.V18HomeStudyStandalone) return true;
        if (window.SL.V18HomeStudyRestore && window.SL.V18HomeStudyRestore._hsGuarded) return true;
      }
      if (typeof document !== "undefined" && document.getElementById("v18-home-study-root")) return true;
    } catch (err) { void err; }
    return false;
  }

  function p211ReadLinkState() {
    try {
      if (typeof localStorage === "undefined") return { equippedTitleId: "", claimedTitles: {}, claimedQuests: {} };
      var raw = localStorage.getItem(P211_LINK_KEY);
      if (!raw) return { equippedTitleId: "", claimedTitles: {}, claimedQuests: {} };
      var obj = JSON.parse(raw);
      return {
        equippedTitleId: String((obj && obj.equippedTitleId) || ""),
        claimedTitles: (obj && obj.claimedTitles && typeof obj.claimedTitles === "object") ? obj.claimedTitles : {},
        claimedQuests: (obj && obj.claimedQuests && typeof obj.claimedQuests === "object") ? obj.claimedQuests : {}
      };
    } catch (err) {
      void err;
      return { equippedTitleId: "", claimedTitles: {}, claimedQuests: {} };
    }
  }

  function p211WriteLinkState(st) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(P211_LINK_KEY, JSON.stringify(st));
    } catch (err) { void err; }
  }

  function p211ReadStudyStatsFallback() {
    if (SL.V23P211PortfolioHub && typeof SL.V23P211PortfolioHub.computePortfolioSummary === "function") {
      try { return SL.V23P211PortfolioHub.computePortfolioSummary(); } catch (err) { void err; }
    }
    var ledger = [];
    var annots = {};
    try {
      if (typeof localStorage !== "undefined") {
        var rL = localStorage.getItem("sl_p207_submit_ledger_v1");
        if (rL) { var pL = JSON.parse(rL); if (Array.isArray(pL)) ledger = pL; }
        var rA = localStorage.getItem("sl_p211_page_annotations_v1");
        if (rA) { var pA = JSON.parse(rA); if (pA && typeof pA === "object") annots = pA; }
      }
    } catch (err) { void err; }
    var rankSum = 0, maxRank = 0, favCount = 0, reviewCount = 0, resolvedCount = 0, memoCount = 0;
    var subjSet = {}, daySet = {};
    for (var i = 0; i < ledger.length; i++) {
      var rec = ledger[i];
      if (!rec) continue;
      var rk = Number(rec.rank) || 0;
      rankSum += rk;
      if (rk > maxRank) maxRank = rk;
      var sb = String(rec.subject || "");
      if (sb && sb !== "未選択") subjSet[sb] = true;
      var ymd = String(rec.ymd || "").slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(ymd)) daySet[ymd] = true;
      var an = annots[String(Number(rec.serialNo) || 0)] || {};
      if (an.favorite) favCount += 1;
      if (an.needsReview) reviewCount += 1;
      if (an.resolved) resolvedCount += 1;
      if (an.memo) memoCount += 1;
    }
    var days = Object.keys(daySet).sort();
    var toNum = function (d) { var ps = d.split("-"); return Math.floor(Date.UTC(Number(ps[0]), Number(ps[1]) - 1, Number(ps[2])) / 86400000); };
    var curStreak = days.length ? 1 : 0;
    var maxStreak = days.length ? 1 : 0;
    var run = 1;
    for (var j = 1; j < days.length; j++) {
      if (toNum(days[j]) - toNum(days[j - 1]) === 1) { run += 1; if (run > maxStreak) maxStreak = run; }
      else run = 1;
    }
    for (var k = days.length - 1; k >= 1; k--) {
      if (toNum(days[k]) - toNum(days[k - 1]) === 1) curStreak += 1;
      else break;
    }
    return {
      totalCount: ledger.length,
      avgRank: ledger.length ? Math.round(rankSum / ledger.length) : 0,
      maxRank: maxRank,
      currentStreak: curStreak,
      longestStreak: maxStreak,
      coveredSubjects: Object.keys(subjSet).length,
      favCount: favCount,
      reviewCount: reviewCount,
      resolvedCount: resolvedCount,
      memoCount: memoCount
    };
  }

  var P211_TITLES = [
    { id: "p211_t_first", name: "はじめの一歩の探究者", condText: "家庭学習を1件以上提出", rewardGold: 150, rewardExp: 60, check: function (s) { return s.totalCount >= 1; } },
    { id: "p211_t_5", name: "ノート継続の旅人", condText: "家庭学習を5件以上提出", rewardGold: 400, rewardExp: 180, check: function (s) { return s.totalCount >= 5; } },
    { id: "p211_t_15", name: "知恵を継ぐ学徒", condText: "家庭学習を15件以上提出", rewardGold: 900, rewardExp: 420, check: function (s) { return s.totalCount >= 15; } },
    { id: "p211_t_30", name: "星渡りの大賢者", condText: "家庭学習を30件以上提出", rewardGold: 2000, rewardExp: 950, check: function (s) { return s.totalCount >= 30; } },
    { id: "p211_t_streak3", name: "三日坊主を超えし者", condText: "連続学習3日以上を達成", rewardGold: 350, rewardExp: 150, check: function (s) { return s.longestStreak >= 3; } },
    { id: "p211_t_streak7", name: "七つ星の継続王", condText: "連続学習7日以上を達成", rewardGold: 1200, rewardExp: 550, check: function (s) { return s.longestStreak >= 7; } },
    { id: "p211_t_subj5", name: "五教科の開拓者", condText: "5教科以上の家庭学習に挑戦", rewardGold: 700, rewardExp: 320, check: function (s) { return s.coveredSubjects >= 5; } },
    { id: "p211_t_rank75", name: "自己調整の極み", condText: "最高ランク75以上または平均R65以上", rewardGold: 1500, rewardExp: 700, check: function (s) { return s.maxRank >= 75 || (s.totalCount >= 3 && s.avgRank >= 65); } },
    { id: "p212_t_overcome", name: "壁を越えし探究者", condText: "要確認・やり直しを1件以上克服", rewardGold: 600, rewardExp: 280, check: function (s) { return (Number(s.resolvedCount) || 0) >= 1; } },
    { id: "p212_t_balance10", name: "十教科の星渡り", condText: "10教科すべての家庭学習に挑戦", rewardGold: 2500, rewardExp: 1200, check: function (s) { return s.coveredSubjects >= 10; } }
  ];

  var P211_QUESTS = [
    { id: "p211_q_multi3", name: "特別クエスト：3教科チャレンジ", condText: "異なる3教科以上のノートを提出しよう", rewardGold: 300, rewardExp: 120, rewardItem: "やくそう", check: function (s) { return s.coveredSubjects >= 3; } },
    { id: "p211_q_memo", name: "特別クエスト：ふりかえりの達人", condText: "1ページポップアップで振り返りメモを1件以上書こう", rewardGold: 250, rewardExp: 100, rewardItem: "まほうのせいすい", check: function (s) { return s.memoCount >= 1; } },
    { id: "p211_q_review", name: "特別クエスト：見直しチェック隊", condText: "お気に入り・要確認マークを1件以上つけよう", rewardGold: 250, rewardExp: 100, rewardItem: "", check: function (s) { return (s.favCount + s.reviewCount) >= 1; } },
    { id: "p211_q_streak2", name: "特別クエスト：2日連続ノート作戦", condText: "2日連続で家庭学習を提出しよう", rewardGold: 300, rewardExp: 140, rewardItem: "", check: function (s) { return s.longestStreak >= 2; } },
    { id: "p211_q_highrank", name: "特別クエスト：高ランク突破！", condText: "評価ランク65以上を達成しよう", rewardGold: 500, rewardExp: 240, rewardItem: "上やくそう", check: function (s) { return s.maxRank >= 65; } },
    { id: "p211_q_all8", name: "特別クエスト：全教科バランス制覇", condText: "8教科以上の家庭学習に挑戦しよう", rewardGold: 1800, rewardExp: 800, rewardItem: "せかいじゅのしずく", check: function (s) { return s.coveredSubjects >= 8; } },
    { id: "p212_q_overcome", name: "特別クエスト：やり直し克服チャレンジ", condText: "1ページポップアップで「やり直し完了（克服済）」を1件達成しよう", rewardGold: 450, rewardExp: 200, rewardItem: "上やくそう", check: function (s) { return (Number(s.resolvedCount) || 0) >= 1; } },
    { id: "p212_q_memo3", name: "特別クエスト：振り返りマイスター", condText: "振り返りメモを3件以上記録しよう", rewardGold: 550, rewardExp: 250, rewardItem: "まほうのせいすい", check: function (s) { return (Number(s.memoCount) || 0) >= 3; } }
  ];

  function p211GrantRpgReward(gold, exp, itemName) {
    if (p211IsStandaloneHomeStudy() || !SL.State) {
      return { ok: false, reason: "no_rpg_state", goldGranted: 0, expGranted: 0, itemGranted: "" };
    }
    var g = Number(gold) || 0;
    var e = Number(exp) || 0;
    var st = typeof SL.State.get === "function" ? SL.State.get() : null;
    if (g > 0) {
      if (typeof SL.State.addGold === "function") SL.State.addGold(g);
      else if (st) st.gold = (Number(st.gold) || 0) + g;
    }
    if (e > 0) {
      if (typeof SL.State.addExp === "function") {
        SL.State.addExp(e);
      } else if (st && Array.isArray(st.party)) {
        for (var i = 0; i < st.party.length; i++) {
          if (st.party[i]) st.party[i].exp = (Number(st.party[i].exp) || 0) + e;
        }
      }
    }
    var grantedItem = "";
    if (itemName && typeof SL.State.addItem === "function") {
      try {
        SL.State.addItem(itemName, 1);
        grantedItem = itemName;
      } catch (err) { void err; }
    }
    if (typeof SL.State.markDirty === "function") {
      try { SL.State.markDirty(); } catch (err) { void err; }
    }
    return { ok: true, goldGranted: g, expGranted: e, itemGranted: grantedItem };
  }

  function p211GetLinkProgress() {
    var stats = p211ReadStudyStatsFallback();
    var ls = p211ReadLinkState();
    var titles = (Array.isArray(P211_TITLES) ? P211_TITLES : []).map(function (t) {
      var unlocked = !!t.check(stats);
      return {
        id: t.id,
        name: t.name,
        condText: t.condText,
        rewardGold: t.rewardGold,
        rewardExp: t.rewardExp,
        unlocked: unlocked,
        claimed: !!ls.claimedTitles[t.id],
        equipped: ls.equippedTitleId === t.id
      };
    });
    var quests = (Array.isArray(P211_QUESTS) ? P211_QUESTS : []).map(function (q) {
      var completed = !!q.check(stats);
      return {
        id: q.id,
        name: q.name,
        condText: q.condText,
        rewardGold: q.rewardGold,
        rewardExp: q.rewardExp,
        rewardItem: q.rewardItem || "",
        completed: completed,
        claimed: !!ls.claimedQuests[q.id]
      };
    });
    var claimableCount = titles.filter(function (t) { return t.unlocked && !t.claimed; }).length +
                         quests.filter(function (q) { return q.completed && !q.claimed; }).length;
    var equippedObj = titles.filter(function (t) { return t.equipped; })[0] || null;
    return { stats: stats, titles: titles, quests: quests, claimableCount: claimableCount, equippedTitle: equippedObj };
  }

  function p211EquipTitle(titleId) {
    var prog = p211GetLinkProgress();
    var hit = prog.titles.filter(function (t) { return t.id === titleId && t.unlocked; })[0];
    if (!hit) return { ok: false, reason: "locked" };
    var ls = p211ReadLinkState();
    ls.equippedTitleId = hit.id;
    p211WriteLinkState(ls);
    p211SyncLinkButton();
    return { ok: true, equippedTitle: hit };
  }

  function p211ClaimTitleReward(titleId) {
    var prog = p211GetLinkProgress();
    var hit = prog.titles.filter(function (t) { return t.id === titleId; })[0];
    if (!hit || !hit.unlocked) return { ok: false, reason: "locked" };
    var ls = p211ReadLinkState();
    if (ls.claimedTitles[hit.id]) return { ok: false, reason: "already_claimed" };
    var gr = p211GrantRpgReward(hit.rewardGold, hit.rewardExp, "");
    if (!gr.ok) return gr;
    ls.claimedTitles[hit.id] = new Date().toISOString();
    if (!ls.equippedTitleId) ls.equippedTitleId = hit.id;
    p211WriteLinkState(ls);
    p211SyncLinkButton();
    return { ok: true, title: hit, reward: gr };
  }

  function p211ClaimQuestReward(questId) {
    var prog = p211GetLinkProgress();
    var hit = prog.quests.filter(function (q) { return q.id === questId; })[0];
    if (!hit || !hit.completed) return { ok: false, reason: "incomplete" };
    var ls = p211ReadLinkState();
    if (ls.claimedQuests[hit.id]) return { ok: false, reason: "already_claimed" };
    var gr = p211GrantRpgReward(hit.rewardGold, hit.rewardExp, hit.rewardItem);
    if (!gr.ok) return gr;
    ls.claimedQuests[hit.id] = new Date().toISOString();
    p211WriteLinkState(ls);
    p211SyncLinkButton();
    return { ok: true, quest: hit, reward: gr };
  }

  function p211CloseLinkModal() {
    if (typeof document === "undefined") return;
    var old = document.getElementById(P211_LINK_MODAL_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function p211OpenLinkModal() {
    if (typeof document === "undefined" || !document.body || p211IsStandaloneHomeStudy()) return;
    p211CloseLinkModal();
    var prog = p211GetLinkProgress();

    var ov = document.createElement("div");
    ov.id = P211_LINK_MODAL_ID;
    ov.setAttribute("data-v19-p211-linkage-modal", "1");
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:14px;font-family:'BIZ UDPGothic','Yu Gothic UI',sans-serif;";

    var box = document.createElement("div");
    box.style.cssText = "width:min(900px,95vw);height:min(86vh,740px);display:flex;flex-direction:column;background:#fffbeb;border:3px solid #d97706;border-radius:18px;overflow:hidden;color:#0f172a;box-shadow:0 20px 50px rgba(0,0,0,.45);";

    var hd = document.createElement("div");
    hd.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 18px;background:linear-gradient(90deg,#92400e,#d97706);color:#fff;";
    var ttl = document.createElement("div");
    ttl.style.cssText = "font-size:18.5px;font-weight:900;color:#fef08a;";
    ttl.textContent = "🏅 家庭学習連動：称号・ごほうび＆特別クエスト";
    var cls = document.createElement("button");
    cls.type = "button";
    cls.textContent = "✕ とじる";
    cls.style.cssText = "padding:7px 14px;border-radius:8px;border:2px solid #fecaca;background:#dc2626;color:#fff;font-size:14px;font-weight:900;cursor:pointer;";
    cls.onclick = p211CloseLinkModal;
    hd.appendChild(ttl);
    hd.appendChild(cls);

    var body = document.createElement("div");
    body.style.cssText = "flex:1;overflow-y:auto;padding:14px 18px;display:flex;flex-direction:column;gap:14px;";

    var statBar = document.createElement("div");
    statBar.style.cssText = "padding:10px 14px;border-radius:12px;background:#fef3c7;border:2px solid #f59e0b;font-size:13.5px;font-weight:900;color:#78350f;";
    statBar.textContent =
      "現在の家庭学習実績：累計 " + prog.stats.totalCount + "件 ／ 最高 R" + prog.stats.maxRank +
      " ／ 連続 " + prog.stats.longestStreak + "日 ／ " + prog.stats.coveredSubjects + "教科" +
      " ｜ 装備中称号：" + (prog.equippedTitle ? ("『" + prog.equippedTitle.name + "』") : "なし");
    body.appendChild(statBar);

    var tHead = document.createElement("div");
    tHead.style.cssText = "font-size:16px;font-weight:900;color:#92400e;";
    tHead.textContent = "👑 家庭学習 連動称号（全" + prog.titles.length + "種）";
    body.appendChild(tHead);

    prog.titles.forEach(function (t) {
      var row = document.createElement("div");
      row.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:#fff;border:2px solid " + (t.unlocked ? "#f59e0b" : "#cbd5e1") + ";";
      var info = document.createElement("div");
      var nm = document.createElement("div");
      nm.style.cssText = "font-size:14.5px;font-weight:900;color:" + (t.unlocked ? "#0f172a" : "#64748b") + ";";
      nm.textContent = (t.equipped ? "★装備中 " : "") + "『" + t.name + "』";
      var cd = document.createElement("div");
      cd.style.cssText = "font-size:12.5px;font-weight:700;color:#475569;";
      cd.textContent = "条件：" + t.condText + " ／ 報酬：" + t.rewardGold + "G ＋ 経験値" + t.rewardExp;
      info.appendChild(nm);
      info.appendChild(cd);

      var btns = document.createElement("div");
      btns.style.cssText = "display:flex;gap:6px;";
      if (t.unlocked && !t.claimed) {
        var bClaim = document.createElement("button");
        bClaim.type = "button";
        bClaim.setAttribute("data-v19-p211-claim-title", t.id);
        bClaim.textContent = "🎁 報酬を受け取る";
        bClaim.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #059669;background:#059669;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
        bClaim.onclick = function () { p211ClaimTitleReward(t.id); p211OpenLinkModal(); };
        btns.appendChild(bClaim);
      }
      if (t.unlocked && !t.equipped) {
        var bEq = document.createElement("button");
        bEq.type = "button";
        bEq.setAttribute("data-v19-p211-equip-title", t.id);
        bEq.textContent = "🏅 装備する";
        bEq.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #d97706;background:#f59e0b;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
        bEq.onclick = function () { p211EquipTitle(t.id); p211OpenLinkModal(); };
        btns.appendChild(bEq);
      } else if (!t.unlocked) {
        var lk = document.createElement("span");
        lk.style.cssText = "font-size:12.5px;font-weight:800;color:#94a3b8;";
        lk.textContent = "🔒 未解放";
        btns.appendChild(lk);
      }
      row.appendChild(info);
      row.appendChild(btns);
      body.appendChild(row);
    });

    var qHead = document.createElement("div");
    qHead.style.cssText = "font-size:16px;font-weight:900;color:#0f766e;margin-top:4px;";
    qHead.textContent = "⚔️ 家庭学習連動 特別クエスト（全" + prog.quests.length + "種）";
    body.appendChild(qHead);

    prog.quests.forEach(function (q) {
      var row = document.createElement("div");
      row.style.cssText = "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:#fff;border:2px solid " + (q.completed ? "#10b981" : "#cbd5e1") + ";";
      var info = document.createElement("div");
      var nm = document.createElement("div");
      nm.style.cssText = "font-size:14.5px;font-weight:900;color:#0f172a;";
      nm.textContent = q.name;
      var cd = document.createElement("div");
      cd.style.cssText = "font-size:12.5px;font-weight:700;color:#475569;";
      cd.textContent = "条件：" + q.condText + " ／ 報酬：" + q.rewardGold + "G ＋ 経験値" + q.rewardExp + (q.rewardItem ? (" ＋ " + q.rewardItem) : "");
      info.appendChild(nm);
      info.appendChild(cd);

      var act = document.createElement("div");
      if (q.completed && !q.claimed) {
        var bQ = document.createElement("button");
        bQ.type = "button";
        bQ.setAttribute("data-v19-p211-claim-quest", q.id);
        bQ.textContent = "✨ クリア報酬受取";
        bQ.style.cssText = "padding:6px 12px;border-radius:8px;border:2px solid #0284c7;background:#0284c7;color:#fff;font-size:13px;font-weight:900;cursor:pointer;";
        bQ.onclick = function () { p211ClaimQuestReward(q.id); p211OpenLinkModal(); };
        act.appendChild(bQ);
      } else {
        var sp = document.createElement("span");
        sp.style.cssText = "font-size:12.5px;font-weight:900;color:" + (q.claimed ? "#059669" : "#64748b") + ";";
        sp.textContent = q.claimed ? "✅ 受取済み" : "挑戦中";
        act.appendChild(sp);
      }
      row.appendChild(info);
      row.appendChild(act);
      body.appendChild(row);
    });

    box.appendChild(hd);
    box.appendChild(body);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function p211SyncLinkButton() {
    if (typeof document === "undefined" || !document.body || p211IsStandaloneHomeStudy()) return;
    var show = !isInTitle();
    var btn = document.getElementById(P211_LINK_BTN_ID);
    if (!show) {
      if (btn) btn.style.display = "none";
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = P211_LINK_BTN_ID;
      btn.setAttribute("data-v19-p211-study-link-btn", "1");
      btn.style.cssText = "position:fixed;right:12px;z-index:1199;padding:6px 11px;border-radius:999px;border:2px solid #fde047;background:linear-gradient(135deg,#92400e,#d97706);color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.3);";
      btn.onclick = p211OpenLinkModal;
      document.body.appendChild(btn);
    }
    btn.style.display = "inline-flex";
    var prog = p211GetLinkProgress();
    btn.textContent = prog.claimableCount > 0
      ? ("🏅 学習称号（受取" + prog.claimableCount + "）")
      : (prog.equippedTitle ? ("🏅 " + prog.equippedTitle.name) : "🏅 学習称号");
    var navBtn = document.getElementById(BTN_ID);
    var topPx = 112;
    if (navBtn && navBtn.getBoundingClientRect) {
      var nr = navBtn.getBoundingClientRect();
      if (nr.bottom > 0 && nr.bottom < 300) topPx = Math.ceil(nr.bottom + 6);
    }
    btn.style.top = topPx + "px";
  }

  SL.V19P211StudyLinkage = {
    getProgress: p211GetLinkProgress,
    equipTitle: p211EquipTitle,
    claimTitleReward: p211ClaimTitleReward,
    claimQuestReward: p211ClaimQuestReward,
    openModal: p211OpenLinkModal,
    closeModal: p211CloseLinkModal,
    syncButton: p211SyncLinkButton
  };
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", p211SyncLinkButton);
    else p211SyncLinkButton();
  }
/* === PHASE211_RPG_STUDY_LINKAGE_END === */

  SL.V19ExploreGrowth = {
    _ver: 2,
    hasFloorHazardImmunity: hasFloorHazardImmunity,
    triggerFloorHazard: triggerFloorHazard,
    getIceSlideTarget: getIceSlideTarget,
    HIDDEN_CHESTS: HIDDEN_CHESTS,
    HEALING_SPRINGS: HEALING_SPRINGS,
    ELITE_SYMBOLS: ELITE_SYMBOLS,
    triggerHealingSpring: triggerHealingSpring,
    openHiddenChest: openHiddenChest,
    buildEliteSpecies: buildEliteSpecies,
    grantEliteVictoryReward: grantEliteVictoryReward,
    onFieldStep: onFieldStep,
    onInteract: onInteract,
    getEliteAt: getEliteAt,
    isEliteBlocked: isEliteBlocked,
    onBumpElite: onBumpElite,
    onPlayerMoveStep: onPlayerMoveStep,
    updateElites: updateElites,
    ensureEliteRuntime: ensureEliteRuntime,
    draw2D: draw2D,
    getUpcomingSkills: getUpcomingSkills,
    getRecommendedUpgrades: getRecommendedUpgrades,
    getMapExploreSummary: getMapExploreSummary,
    getExploreCompassAndHazardsP168: getExploreCompassAndHazardsP168,
    openNavModal: openNavModal,
    closeNavModal: closeNavModal
  };
})();
