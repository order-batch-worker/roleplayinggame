/* V16_ANIMAL_ISLAND_START - Hoshizora Island EX (Slow-Life & Learning Edition) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16Island && SL.V16Island._ver >= 8) return;

  var STORE_KEY = "sl_v16_animal_island_v1";
  var STYLE_ID = "v16-isl-style";
  var MODAL_ID = "v16-island-modal";

  // タイル世界（36x24、1タイル44px = 1584x1056：元レイアウト復元＋3Dジオラマ対応）
  var GRID_W = 36;
  var GRID_H = 24;
  var TILE_SZ = 44;
  var WORLD_W = GRID_W * TILE_SZ;
  var WORLD_H = GRID_H * TILE_SZ;

  // タイル種別コード: W=水(海/川/湖), S=砂浜, G=草原, C=崖高台, D=土道, P=石畳, K=ウッドデッキ, B=橋, R=坂道
  var WALKABLE_TILES = { S: 1, G: 1, C: 1, D: 1, P: 1, K: 1, B: 1, R: 1 };

  var ISLAND_ZONES = [
    { id: "plaza",   icon: "🏢", name: "ほしぞら案内所前",   x: 18, y: 12 },
    { id: "home",    icon: "🏠", name: "マイホーム丘",       x: 11, y: 10 },
    { id: "museum",  icon: "🏛️", name: "星空ミュージアム",   x: 26, y: 8  },
    { id: "shop",    icon: "🌾", name: "旬のマルシェ＆農園", x: 24, y: 14 },
    { id: "camp",    icon: "⛺", name: "キャンプサイト",     x: 7,  y: 6  },
    { id: "garden",  icon: "🌷", name: "交配フラワー農園",   x: 14, y: 16 },
    { id: "cliff",   icon: "⛰️", name: "星見の高台",         x: 29, y: 5  },
    { id: "pier",    icon: "⚓", name: "美術商の桟橋",       x: 18, y: 20 },
    { id: "shrine",  icon: "🗿", name: "学びのクイズ石碑",   x: 18, y: 6  }
  ];

  // どうぶつ住民12体（完全オリジナル・性格＆会話深化）
  var RESIDENTS = [
    { id: "momo", icon: "🐰", name: "モモ", type: "うさぎ", pers: "元気", color: "#fbcfe8", fur: "#fff1f5", ear: "#f472b6", shirt: "#fb7185", starter: true, fav: "スイーツ",
      lines: {
        morning: "おはよう！朝露にぬれたお花に水をあげると、レア色が咲きやすいんだって！",
        day: "ねえねえ、きょうの旬のマルシェ需要グラフ見た？季節と天気を読むのって面白いよね！",
        evening: "夕焼けの砂浜ってロマンチック〜！今夜は流れ星が見られるかな？",
        night: "星あかりの下でティータイム、最高だよね！無理せずゆっくり過ごそうね♪",
        rain: "雨の日はお花が自動で潤うし、めずらしいお魚も釣れるらしいよ！"
      },
      giftLine: "いつも仲良くしてくれてありがとう！とっておきのお返しだよ♪",
      request: { text: "お花に2回お水をあげて交配をねらおう！", kind: "water", goal: 2, rewardGems: 2, rewardPts: 30 } },
    { id: "milk", icon: "🐱", name: "ミルク", type: "ねこ", pers: "おとな", color: "#e0f2fe", fur: "#f8fafc", ear: "#93c5fd", shirt: "#60a5fa", starter: true, fav: "インテリア",
      lines: {
        morning: "朝の光が差し込むお部屋って素敵ね。家具のテーマを揃えると評価が上がるわよ。",
        day: "島クリエイトで石畳の並木道を作ると、ぐっと洗練された雰囲気になるわ。",
        evening: "マイホームの増築、どこまで進んだかしら？書斎や展望室も夢が広がるわね。",
        night: "静かな夜はお部屋で読書。知的なインテリアは冒険の力にもなるそうよ。",
        rain: "雨音を聞きながら模様替えする時間、大人ならではの贅沢ね。"
      },
      giftLine: "あなたのセンス、とても気に入ってるの。これを受け取ってくれる？",
      request: { text: "お部屋か屋外に家具を2つ配置しよう！", kind: "place", goal: 2, rewardGems: 2, rewardPts: 30 } },
    { id: "honey", icon: "🐻", name: "ハニー", type: "こぐま", pers: "ぼんやり", color: "#fef08a", fur: "#fcd34d", ear: "#d97706", shirt: "#34d399", starter: true, fav: "料理",
      lines: {
        morning: "ふわぁ〜、焼きたてアップルパイの夢を見たよ〜。料理クラフト作ってみようよ！",
        day: "リンゴの木をゆすったり、畑でトマトや小麦を育てると美味しい料理が作れるんだ〜。",
        evening: "おなかすいたな〜。お魚を釣って海鮮パスタにするのもいいかも！",
        night: "満天の星って、なんだかコンペイトウみたいでおいしそうだね〜。",
        rain: "雨の日はおうちで温かいスープを飲むのがいちばんだよ〜。"
      },
      giftLine: "もぐもぐ…あっ、キミにもおすそわけ！どうぞっ！",
      request: { text: "料理かDIYを1回作ってみよう！", kind: "diy", goal: 1, rewardGems: 2, rewardPts: 30 } },
    { id: "komugi", icon: "🐶", name: "こむぎ", type: "しばいぬ", pers: "ハキハキ", color: "#fed7aa", fur: "#fbbf24", ear: "#b45309", shirt: "#f97316", starter: false, costPts: 60, fav: "つり",
      lines: {
        morning: "朝のランニング最高だワン！桟橋から海へダイブするのも気持ちいいぞ！",
        day: "川や海に大きな魚影が出たらチャンス！ウキが沈んだ瞬間に引き上げろ！",
        evening: "きょうもいっぱい体を動かしたな！岩を叩いて鉱石集めも筋トレになるぞ！",
        night: "夜限定のレア虫や大物魚を狙うなら、今からが本番だワン！",
        rain: "雨ニモマケズ！雨の日限定の幻の魚を釣り上げてみせるワン！"
      },
      giftLine: "ナイスファイト！おれからの感謝のプレゼントだワン！",
      request: { text: "魚つりか素潜りを1回成功させよう！", kind: "fish", goal: 1, rewardGems: 3, rewardPts: 35 } },
    { id: "mint", icon: "🦉", name: "ミント", type: "ふくろう", pers: "ふつう", color: "#bbf7d0", fur: "#a7f3d0", ear: "#059669", shirt: "#0f766e", starter: false, costPts: 90, fav: "博物館",
      lines: {
        morning: "おはようございます。ミュージアムの館長として、新発見を心待ちにしております。",
        day: "桟橋に美術商ゴロウが来ているときは要注意。史実や細部を観察して真贋を見抜きましょう。",
        evening: "化石・魚・虫・海の幸・名画の5部門が充実すると、島の文化評価が大きく上がります。",
        night: "フクロウにとって夜は学びの黄金時間。天体観測と図鑑整理がはかどりますね。",
        rain: "雨の湿度は古代の化石を守るのにも実は興味深い関係があるのですよ。"
      },
      giftLine: "素晴らしい探究心に敬意を表し、記念の品を贈呈いたします。",
      request: { text: "ミュージアムに1点以上寄贈しよう！", kind: "donate", goal: 1, rewardGems: 3, rewardPts: 40 } },
    { id: "berry", icon: "🐿️", name: "ベリー", type: "りす", pers: "元気", color: "#fecdd3", fur: "#fef3c7", ear: "#d97706", shirt: "#ec4899", starter: false, costPts: 130, fav: "旬の野菜",
      lines: {
        morning: "旬のマルシェの需要予測グラフが出たよ！季節に合う作物を育てて届けよう！",
        day: "アナリストのグラフクイズに正解すると、次の値動きのヒントが読めるんだよ！",
        evening: "夕方のマルシェは旬の野菜が人気！計画的に収穫してフードロスゼロをめざそう！",
        night: "稼いだほしベルでマイホームのローンをどーんと返しちゃおう！",
        rain: "雨の日こそマーケット研究日和！折れ線グラフの傾きに注目だよ！"
      },
      giftLine: "やったね！キミの経済センスに乾杯してプレゼントだよ！",
      request: { text: "旬のマルシェで出荷かSDGs循環農園の作業を1回しよう！", kind: "trade", goal: 1, rewardGems: 3, rewardPts: 40 } },
    { id: "latte", icon: "🦙", name: "ラテ", type: "アルパカ", pers: "キザ", color: "#fde68a", fur: "#fffbeb", ear: "#f59e0b", shirt: "#a855f7", starter: false, costPts: 150, fav: "島クリエイト",
      lines: {
        morning: "ボンジュール！島クリエイトで川を引き、橋を架ける…キミはまさに空間の芸術家だね。",
        day: "高台に坂道を作って展望広場を置けば、島の評判★5も夢じゃないよ。",
        evening: "夕日に照らされた石畳の通りを歩くと、まるで名画のワンシーンのようだね。",
        night: "ファッションも島づくりも、自分だけの美学を貫くのが一番かっこいいのさ。",
        rain: "雨に濡れたウッドデッキも風情があるだろう？傘をさして散歩しよう。"
      },
      giftLine: "キミの洗練されたセンスに敬意を込めて、特別なギフトを贈ろう。",
      request: { text: "島クリエイトで地形工事を2回行おう！", kind: "terra", goal: 2, rewardGems: 3, rewardPts: 40 } },
    { id: "sora", icon: "🐧", name: "ソラ", type: "ペンギン", pers: "ハキハキ", color: "#bae6fd", fur: "#38bdf8", ear: "#0284c7", shirt: "#fef08a", starter: false, costPts: 170, fav: "素潜り",
      lines: {
        morning: "マリンスーツに着替えて海へGO！泡の出ている場所を探して潜るんだ！",
        day: "海の幸は図鑑にも寄贈できるし、商店で高く売れるお宝もあるぞ！",
        evening: "海の生き物って生態が奥深いよな。図鑑の豆知識も読んでみてくれ！",
        night: "夜の海には光るクラゲやレアな深海魚が寄ってくるってウワサだぜ！",
        rain: "水の中に入っちゃえば雨も関係ないさ！レッツダイビング！"
      },
      giftLine: "大漁記念だ！海で見つけたお宝をキミにプレゼント！",
      request: { text: "魚または海の幸を2回ゲットしよう！", kind: "fish", goal: 2, rewardGems: 4, rewardPts: 45 } },
    { id: "luna", icon: "🦄", name: "ルナ", type: "ユニコーン", pers: "おとな", color: "#e9d5ff", fur: "#f5f3ff", ear: "#c084fc", shirt: "#ec4899", starter: false, gachaOnly: true, fav: "希少花",
      lines: {
        morning: "赤と白のバラからピンク、黒同士から黄金のバラ…遺伝の法則は魔法のようね。",
        day: "島評価が★5に届くと、崖の上に伝説の『すずらん』がひっそり咲くそうよ。",
        evening: "たそがれ時の花壇は息をのむ美しさ。今日も丁寧に水をあげましょう。",
        night: "流星群の夜に祈れば、翌朝砂浜に星のかけらが流れ着くわ。",
        rain: "雨粒が花びらで光る様子、まるで宝石みたいね。"
      },
      giftLine: "星々の祝福を込めて…あなたへ特別な贈り物を届けるわ✨",
      request: { text: "花に3回お水をあげて交配を進めよう！", kind: "water", goal: 3, rewardGems: 5, rewardPts: 55 } },
    { id: "stella", icon: "🦊", name: "ステラ", type: "星キツネ", pers: "キザ", color: "#ddd6fe", fur: "#fde68a", ear: "#7c3aed", shirt: "#6366f1", starter: false, gachaOnly: true, fav: "美術品",
      lines: {
        morning: "やあ、美術商ゴロウの目利き勝負にはもう挑んだかい？教養が試されるよ。",
        day: "本物の名画を飾ったギャラリーは、大人が見ても唸る空間になるはずさ。",
        evening: "歴史や科学の知識があると、ニセモノのわずかな違和感にすぐ気づけるんだ。",
        night: "星渡りの旅の学びと島の暮らし…どちらも響き合っているね。",
        rain: "雨の日に美術館を巡るのも乙なものさ。"
      },
      giftLine: "知性あふれるあなたへ、私からのささやかなご褒美だよ。",
      request: { text: "家具を3つ配置して島を彩ろう！", kind: "place", goal: 3, rewardGems: 5, rewardPts: 55 } },
    { id: "cobalt", icon: "🐬", name: "コバルト", type: "星イルカ", pers: "ハキハキ", color: "#bae6fd", fur: "#7dd3fc", ear: "#0284c7", shirt: "#0ea5e9", starter: false, costPts: 150, reqStage: 5, fav: "化石発掘",
      lines: {
        morning: "本編ステージ5到達おめでとう！今日も地面のひび割れを探して化石発掘だ！",
        day: "アンモナイトやティラノの頭骨まで、地層の歴史が眠ってるんだぜ！",
        evening: "発掘した化石を博物館に寄贈すると、島評価も図鑑達成率も一気に伸びるぞ！",
        night: "夜の海から見上げる星空は最高だ。キミの冒険も応援してるよ！",
        rain: "雨で土がやわらかくなると、化石が掘りやすい気がするな！"
      },
      giftLine: "キミの冒険パワーに感動したよ！海のお宝をどうぞ！",
      request: { text: "スコップで化石・岩を2回採掘しよう！", kind: "dig", goal: 2, rewardGems: 4, rewardPts: 50 } },
    { id: "aurora", icon: "🦢", name: "オーロラ", type: "星白鳥", pers: "おとな", color: "#ede9fe", fur: "#ffffff", ear: "#8b5cf6", shirt: "#6366f1", starter: false, costPts: 200, reqStage: 10, fav: "星空クイズ",
      lines: {
        morning: "ステージ10到達の輝きに導かれて参りました。今日も学びの石碑へ参りましょう。",
        day: "クイズ石碑で正解を重ねると、島に流れ星が降り、奨励金も届きますわ。",
        evening: "本編の旅と島づくり、どちらも豊かな知恵が実を結ぶ場ですね。",
        night: "オーロラが輝く夜空の下、あなたの島はきっと伝説の楽園になりますわ。",
        rain: "雨上がりの夜空こそ、最も星が澄んで見えるのですよ。"
      },
      giftLine: "努力を重ねるあなたへ、オーロラの祝福を贈ります✨",
      request: { text: "学びのクイズ石碑に1問正解しよう！", kind: "quiz", goal: 1, rewardGems: 5, rewardPts: 60 } }
  ];

  // キャンプサイト来訪候補（日替わりで出現・未移住の住民から選出）
  var HEART_MILESTONES = [
    { lv: 3,  icon: "💌", title: "なかよしのお手紙", rewardPts: 40,  rewardGems: 2 },
    { lv: 5,  icon: "🏅", title: "絆バッジ（RPG会心UP）", rewardPts: 80, rewardGems: 4, badge: true },
    { lv: 8,  icon: "🎁", title: "親友の特別ギフト", rewardPts: 140, rewardGems: 6 },
    { lv: 10, icon: "👑", title: "大親友の証（しゃしん）", rewardPts: 240, rewardGems: 10 }
  ];

  var DEX_MILESTONES = [
    { id: "dex_20",  pct: 20,  icon: "📖", title: "かけだし島ナチュラリスト", rewardPts: 80,  rewardGems: 3, bells: 3000 },
    { id: "dex_45",  pct: 45,  icon: "🏛️", title: "ほしぞら学芸員",           rewardPts: 160, rewardGems: 5, bells: 8000 },
    { id: "dex_75",  pct: 75,  icon: "🌟", title: "島博覧会プロデューサー",   rewardPts: 280, rewardGems: 8, bells: 20000 },
    { id: "dex_100", pct: 100, icon: "👑", title: "全50種コンプリート館長",   rewardPts: 500, rewardGems: 15, bells: 50000 }
  ];

  // 家具＆インテリアカタログ（テーマ分類・学習家具ボーナス付き）
  var CATALOG = [
    // 屋外・景観
    { id: "f_white_bench",     area: "both", theme: "natural",  icon: "🪑", name: "白いガーデンベンチ",     cost: 600,  starter: true },
    { id: "f_campfire",        area: "out",  theme: "natural",  icon: "🔥", name: "キャンプたきびセット",   cost: 500,  starter: true },
    { id: "f_star_lamp",       area: "both", theme: "dream",    icon: "🏮", name: "ほしあかりランタン",     cost: 900,  starter: true },
    { id: "f_postbox",         area: "out",  theme: "natural",  icon: "📮", name: "あかい手紙ポスト",       cost: 700 },
    { id: "f_beach_parasol",   area: "out",  theme: "resort",   icon: "⛱️", name: "しましまビーチパラソル", cost: 1200 },
    { id: "f_hammock",         area: "out",  theme: "resort",   icon: "🏝️", name: "しおかぜハンモック",     cost: 1500 },
    { id: "f_sakura_tree",     area: "out",  theme: "zen",      icon: "🌸", name: "しだれ夜桜モニュメント", cost: 2200 },
    { id: "f_zen_lantern",     area: "out",  theme: "zen",      icon: "🪨", name: "日本庭園の石灯籠",       cost: 1800 },
    { id: "f_tea_table",       area: "both", theme: "resort",   icon: "🫖", name: "アフタヌーンティー台",   cost: 2000 },
    { id: "f_macaron_cafe",    area: "out",  theme: "dream",    icon: "🧁", name: "マカロンカフェ屋台",     cost: 3400 },
    { id: "f_mini_carousel",   area: "out",  theme: "dream",    icon: "🎠", name: "星空メリーゴーランド",   cost: 6800 },
    { id: "f_crystal_fountain",area: "out",  theme: "dream",    icon: "⛲", name: "クリスタル星の噴水",     cost: 7500 },
    { id: "f_telescope",       area: "both", theme: "academic", icon: "🔭", name: "星よみ天体望遠鏡",       cost: 3800, studyBonus: 4, rpgBonus: 2 },
    { id: "f_sundial",         area: "out",  theme: "academic", icon: "🧭", name: "天文日時計モニュメント", cost: 4200, studyBonus: 4, rpgBonus: 2 },
    // 室内・マイホーム家具
    { id: "r_bed",             area: "room", theme: "natural",  icon: "🛏️", name: "ナチュラル木製ベッド",   cost: 800,  starter: true },
    { id: "r_table",           area: "room", theme: "natural",  icon: "🍰", name: "カフェダイニング卓",     cost: 900,  starter: true },
    { id: "r_potted_plant",    area: "both", theme: "natural",  icon: "🪴", name: "モンステラ観葉植物",     cost: 600,  starter: true },
    { id: "r_star_rug",        area: "room", theme: "dream",    icon: "⭐", name: "ほしぞらラグマット",     cost: 1200 },
    { id: "r_bookshelf",       area: "room", theme: "academic", icon: "📚", name: "星渡り大本棚",           cost: 2400, studyBonus: 5, rpgBonus: 2 },
    { id: "r_study_desk",      area: "room", theme: "academic", icon: "🖥️", name: "探究ワークデスク",       cost: 2800, studyBonus: 6, rpgBonus: 3 },
    { id: "r_globe",           area: "room", theme: "academic", icon: "🌍", name: "アンティーク地球儀",     cost: 2200, studyBonus: 5, rpgBonus: 2 },
    { id: "r_piano",           area: "room", theme: "zen",      icon: "🎹", name: "グランドピアノ",         cost: 6500, rpgBonus: 3 },
    { id: "r_bonsai",          area: "room", theme: "zen",      icon: "🌲", name: "松の盆栽コレクション",   cost: 3200, studyBonus: 3 },
    { id: "r_aquarium",        area: "room", theme: "resort",   icon: "🐠", name: "サンゴ礁アクアリウム",   cost: 4600, rpgBonus: 3 },
    // DIY・RPGステージ連動限定家具
    { id: "d_fossil_monument", area: "both", theme: "academic", icon: "🦴", name: "化石展示モニュメント",   cost: 0, diyOnly: true, reqStage: 3,  studyBonus: 5, rpgBonus: 3 },
    { id: "d_study_trophy",    area: "room", theme: "academic", icon: "🏆", name: "学びのトロフィー棚",     cost: 0, diyOnly: true, reqStage: 5,  studyBonus: 7, rpgBonus: 4 },
    { id: "d_grand_obs",       area: "out",  theme: "academic", icon: "🌠", name: "星渡り大天文台",         cost: 0, diyOnly: true, reqStage: 8,  studyBonus: 8, rpgBonus: 5 },
    { id: "d_hero_gate",       area: "out",  theme: "dream",    icon: "⛩️", name: "勇者の凱旋ゲート",       cost: 0, diyOnly: true, reqStage: 12, studyBonus: 6, rpgBonus: 6 },
    { id: "d_aurora_pillar",   area: "out",  theme: "dream",    icon: "🌌", name: "オーロラ光の柱",         cost: 0, diyOnly: true, reqStage: 16, studyBonus: 8, rpgBonus: 7 },
    { id: "d_star_clock",      area: "both", theme: "dream",    icon: "🕰️", name: "星のかけら掛け時計",     cost: 0, diyOnly: true, studyBonus: 4, rpgBonus: 3 },
    { id: "d_iron_kitchen",    area: "room", theme: "natural",  icon: "🍳", name: "アイアンウッドキッチン", cost: 0, diyOnly: true, rpgBonus: 2 },
    { id: "d_lily_of_valley",  area: "out",  theme: "natural",  icon: "🔔", name: "伝説のすずらん（★5証）", cost: 0, diyOnly: true, studyBonus: 10, rpgBonus: 8 }
  ];

  // DIYレシピ（木材・てっこうせき・ねんど・星のかけら）
  var DIY_RECIPES = [
    { id: "diy_bench",   outId: "f_white_bench",     icon: "🪑", name: "白いガーデンベンチ",     mat: { wood: 3 } },
    { id: "diy_lamp",    outId: "f_star_lamp",       icon: "🏮", name: "ほしあかりランタン",     mat: { wood: 2, iron: 1 } },
    { id: "diy_desk",    outId: "r_study_desk",      icon: "🖥️", name: "探究ワークデスク",       mat: { wood: 4, iron: 2 } },
    { id: "diy_kitchen", outId: "d_iron_kitchen",    icon: "🍳", name: "アイアンウッドキッチン", mat: { wood: 5, iron: 4 } },
    { id: "diy_clock",   outId: "d_star_clock",      icon: "🕰️", name: "星のかけら掛け時計",     mat: { wood: 2, starFrag: 2 } },
    { id: "diy_fossil",  outId: "d_fossil_monument", icon: "🦴", name: "化石展示モニュメント",   mat: { clay: 3, iron: 2 }, reqStage: 3 },
    { id: "diy_trophy",  outId: "d_study_trophy",    icon: "🏆", name: "学びのトロフィー棚",     mat: { wood: 4, iron: 3, starFrag: 1 }, reqStage: 5 },
    { id: "diy_obs",     outId: "d_grand_obs",       icon: "🌠", name: "星渡り大天文台",         mat: { iron: 5, clay: 4, starFrag: 3 }, reqStage: 8 },
    { id: "diy_gate",    outId: "d_hero_gate",       icon: "⛩️", name: "勇者の凱旋ゲート",       mat: { wood: 6, iron: 5, starFrag: 3 }, reqStage: 12 },
    { id: "diy_aurora",  outId: "d_aurora_pillar",   icon: "🌌", name: "オーロラ光の柱",         mat: { iron: 6, starFrag: 5 }, reqStage: 16 }
  ];

  // 料理レシピ（農園作物・フルーツ・魚から調理）
  var COOK_RECIPES = [
    { id: "ck_apple_pie", icon: "🥧", name: "焼きたてアップルパイ",   mat: { apple: 2, wheat: 1 }, sell: 1400, stamina: 3, desc: "甘酸っぱい香り！住民ギフトにも大人気" },
    { id: "ck_tomato_sp", icon: "🍲", name: "完熟トマトの星スープ",   mat: { tomato: 2 },          sell: 1200, stamina: 2, desc: "体の芯から温まる健康スープ" },
    { id: "ck_peach_tart",icon: "🧁", name: "白桃マカロンタルト",     mat: { peach: 2, wheat: 1 }, sell: 1800, stamina: 3, desc: "スイーツ好き住民のなかよし度が大幅UP！" },
    { id: "ck_seafood",   icon: "🍝", name: "大漁シーフードパスタ",   mat: { wheat: 1, fishMat: 1 }, sell: 2400, stamina: 4, desc: "釣ったお魚を活かした本格パスタ" },
    { id: "ck_star_cake", icon: "🎂", name: "ほしぞらパンケーキ",     mat: { wheat: 2, apple: 1, peach: 1 }, sell: 3200, stamina: 5, desc: "島じゅうが笑顔になる極上デザート！" }
  ];

  // 5部門・全50種の博物館図鑑（魚12・虫12・海の幸8・化石8・美術品10）
  var FISH_DEX = [
    { id: "fs_crucian", icon: "🐟", name: "フナ",           price: 300,  season: "all",    weather: "all",  fact: "日本の川や池に広くすむコイ科の淡水魚。" },
    { id: "fs_dace",    icon: "🐟", name: "ウグイ",         price: 380,  season: "all",    weather: "all",  fact: "きれいな川の上流から中流にすむ魚。" },
    { id: "fs_horse",   icon: "🐟", name: "アジ",           price: 450,  season: "all",    weather: "all",  fact: "体側にゼイゴという硬いうろこを持つ回遊魚。" },
    { id: "fs_salmon",  icon: "🐟", name: "サケ",           price: 1200, season: "autumn", weather: "all",  fact: "川で生まれ海で育ち、産卵のため母川へ戻る。" },
    { id: "fs_tai",     icon: "🐠", name: "タイ",           price: 2200, season: "all",    weather: "all",  fact: "鮮やかな赤色が美しい祝い魚。" },
    { id: "fs_clown",   icon: "🐠", name: "クマノミ",       price: 950,  season: "summer", weather: "all",  fact: "イソギンチャクと共生する熱帯の魚。" },
    { id: "fs_tuna",    icon: "🐟", name: "マグロ",         price: 4500, season: "winter", weather: "all",  fact: "泳ぎ続けることでえらに酸素を取り込む大型魚。" },
    { id: "fs_koi",     icon: "🎏", name: "ニシキゴイ",     price: 3600, season: "spring", weather: "all",  fact: "観賞用に品種改良された泳ぐ宝石。" },
    { id: "fs_shark",   icon: "🦈", name: "ジンベエザメ",   price: 7500, season: "summer", weather: "all",  fact: "世界最大の魚類だがプランクトンを食べる温厚なサメ。" },
    { id: "fs_oar",     icon: "🐉", name: "リュウグウノツカイ", price: 8200, season: "winter", weather: "all", fact: "銀色に輝く細長い深海魚。" },
    { id: "fs_coela",   icon: "🐡", name: "シーラカンス",   price: 12000,season: "all",    weather: "rain", fact: "約4億年前から姿を変えない『生きた化石』（雨の日限定！）" },
    { id: "fs_star",    icon: "✨", name: "ホシゾラアロワナ",price: 9800,season: "all",    weather: "meteor",fact: "流星群の夜にだけ姿を現す幻の淡水魚。" }
  ];

  var BUG_DEX = [
    { id: "bg_white",   icon: "🦋", name: "モンシロチョウ", price: 260,  season: "spring", fact: "アブラナ科の葉に卵を産む身近な蝶。" },
    { id: "bg_swallow", icon: "🦋", name: "アゲハチョウ",   price: 420,  season: "spring", fact: "柑橘類の葉を食べて育つ美しい大型の蝶。" },
    { id: "bg_lady",    icon: "🐞", name: "ナナホシテントウ",price: 320, season: "spring", fact: "アブラムシを食べてくれる益虫。" },
    { id: "bg_cicada",  icon: "🪲", name: "ミンミンゼミ",   price: 550,  season: "summer", fact: "幼虫期を土の中で数年過ごす夏の昆虫。" },
    { id: "bg_kabuto",  icon: "🪲", name: "カブトムシ",     price: 1800, season: "summer", fact: "立派な角を持ち樹液に集まる人気昆虫。" },
    { id: "bg_stag",    icon: "🪲", name: "オオクワガタ",   price: 4800, season: "summer", fact: "黒いツヤと太い大アゴが特徴の希少種。" },
    { id: "bg_dragon",  icon: "🪰", name: "オニヤンマ",     price: 2600, season: "autumn", fact: "日本最大級のトンボ。時速70km近くで飛ぶ。" },
    { id: "bg_cricket", icon: "🦗", name: "スズムシ",       price: 680,  season: "autumn", fact: "羽をこすり合わせて涼やかな音色を奏でる。" },
    { id: "bg_morpho",  icon: "🦋", name: "モルフォチョウ", price: 4200, season: "all",    fact: "構造色によって光沢のある青色に輝く蝶。" },
    { id: "bg_firefly", icon: "✨", name: "ゲンジボタル",   price: 1900, season: "summer", fact: "きれいな水辺でルシフェリン発光を行う。" },
    { id: "bg_atlas",   icon: "🪲", name: "ヘラクレスオオカブト", price: 9500, season: "summer", fact: "世界最大級の甲虫。湿度で羽の色が変わる。" },
    { id: "bg_gold",    icon: "🌟", name: "プラチナコガネ", price: 8800, season: "all",    fact: "金属鏡のように光を反射する希少な甲虫。" }
  ];

  var SEA_DEX = [
    { id: "sc_wakame",  icon: "🌿", name: "ワカメ",         price: 500,  fact: "光合成を行う褐藻類。ミネラル豊富。" },
    { id: "sc_urchin",  icon: "🦔", name: "ウニ",           price: 1400, fact: "棘皮動物の一種。5放射相称の体をもつ。" },
    { id: "sc_scallop", icon: "🐚", name: "ホタテ",         price: 1600, fact: "貝殻を開閉して水流で泳ぐ二枚貝。" },
    { id: "sc_octo",    icon: "🐙", name: "マダコ",         price: 1800, fact: "高い知能と3つの心臓を持つ頭足類。" },
    { id: "sc_lobster", icon: "🦞", name: "イセエビ",       price: 3800, fact: "長い触角を持つ岩礁域の甲殻類。" },
    { id: "sc_nautilus",icon: "🐚", name: "オウムガイ",     price: 4600, fact: "殻の気室で浮力を調整する生きた化石。" },
    { id: "sc_isopod",  icon: "🦐", name: "ダイオウグソクムシ", price: 6200, fact: "深海に生息する世界最大の等脚類。" },
    { id: "sc_pearl",   icon: "🦪", name: "アコヤ真珠貝",   price: 7800, fact: "異物を真珠層で包んで美しい真珠を作る。" }
  ];

  var FOSSILS = [
    { id: "fos_ammo",   icon: "🐚", name: "アンモナイト",     price: 1500, era: "中生代", fact: "渦巻き状の殻を持つ絶滅した頭足類。示準化石として有名。" },
    { id: "fos_trilo",  icon: "🪲", name: "三葉虫の化石",     price: 1600, era: "古生代", fact: "古生代の海に繁栄した節足動物。示準化石の代表。" },
    { id: "fos_amber",  icon: "🟠", name: "こはく（昆虫入）", price: 2400, era: "新生代", fact: "古代の樹液が化石化した宝石。" },
    { id: "fos_trex",   icon: "🦖", name: "ティラノの頭骨",   price: 5500, era: "白亜紀", fact: "強力な顎を持つ大型肉食恐竜の化石。" },
    { id: "fos_tricera",icon: "🦕", name: "トリケラトプス角", price: 4600, era: "白亜紀", fact: "3本の角と大きなフリルが特徴の草食恐竜。" },
    { id: "fos_ptera",  icon: "🦅", name: "プテラノドン翼",   price: 4200, era: "白亜紀", fact: "翼開長6mを超える中生代の翼竜。" },
    { id: "fos_mammoth",icon: "🐘", name: "マンモスの牙",     price: 4800, era: "氷河期", fact: "寒冷地に適応した長い毛と湾曲した牙を持つ象の仲間。" },
    { id: "fos_arch",   icon: "🪶", name: "始祖鳥の標本",     price: 6800, era: "ジュラ紀",fact: "恐竜と鳥類の中間的特徴（歯と羽毛）を示す重要化石。" }
  ];

  // 美術品10種（本物 vs 偽物を見抜く教養＆観察クイズ付き！）
  var ART_DEX = [
    { id: "art_mona",   icon: "🖼️", name: "微笑みの肖像画",     author: "レオナルド・ダ・ヴィンチ", price: 4980,
      q: "この名画の本物の特徴（ルネサンス期）として正しいのは？",
      real: "背景に遠近法（空気遠近法）の風景があり、穏やかな微笑みで眉毛がほとんど描かれていない",
      fake: "背景が真っ黒で、太く吊り上がった眉毛とサングラス風の影が描かれている" },
    { id: "art_wave",   icon: "🌊", name: "大波と霊峰の版画",   author: "葛飾北斎", price: 4980,
      q: "江戸時代の浮世絵『富嶽三十六景・神奈川沖浪裏』の本物の特徴は？",
      real: "大きな波の向こうに小さく富士山が見え、ベロ藍（プルシアンブルー）が使われている",
      fake: "富士山が波より巨大に描かれ、波の上に近代的な蒸気船が浮かんでいる" },
    { id: "art_star",   icon: "🌃", name: "うずまく星月夜",     author: "フィンセント・ファン・ゴッホ", price: 4980,
      q: "ポスト印象派ゴッホ『星月夜』の本物の特徴は？",
      real: "渦巻く夜空と三日月、手前にそびえる暗い糸杉が厚塗りの筆致で描かれている",
      fake: "空が定規で引いたような真っ直ぐな格子模様で、太陽が2つ描かれている" },
    { id: "art_pearl",  icon: "💎", name: "真珠の耳飾りの少女", author: "ヨハネス・フェルメール", price: 4980,
      q: "オランダ黄金時代フェルメール作品の本物の特徴は？",
      real: "青いターバンを巻き、耳元に光る真珠の耳飾りをつけている",
      fake: "赤いニット帽をかぶり、耳に大きな星形の金属ピアスをつけている" },
    { id: "art_wind",   icon: "⚡", name: "風神雷神の金屏風",   author: "俵屋宗達", price: 5400,
      q: "琳派の代表作『風神雷神図屏風』の本物の配置は？",
      real: "右隻に風袋を持つ風神、左隻に太鼓を背負う雷神が金箔地に描かれている",
      fake: "風神と雷神がどちらも傘をさして仲良く茶を飲んでいる" },
    { id: "art_sower",  icon: "🌾", name: "落穂拾いの田園画",   author: "ジャン＝フランソワ・ミレー", price: 4980,
      q: "バルビゾン派ミレー『落穂拾い』の本物の特徴は？",
      real: "収穫後の畑で3人の農婦が腰をかがめて麦の穂を拾う姿が静謐に描かれている",
      fake: "最新型の赤いトラクターの横で5人が手を振っている" },
    { id: "art_venus",  icon: "🗿", name: "美と調和の大理石像", author: "古代ギリシャ彫刻", price: 5600,
      q: "ヘレニズム期『ミロのヴィーナス』の本物の特徴は？",
      real: "両腕が失われているが、S字の優美なコントラポスト姿勢を保っている",
      fake: "両手に大きな剣と盾を持ち、足元に時計が刻まれている" },
    { id: "art_thinker",icon: "🤔", name: "思索するブロンズ像", author: "オーギュスト・ロダン", price: 5600,
      q: "近代彫刻ロダン『考える人』の本物のポーズは？",
      real: "右ひじを左ひざの上にのせ、あごに手を当てて深くうつむいている",
      fake: "両腕を高くバンザイして真上を見上げている" },
    { id: "art_dogu",   icon: "🏺", name: "遮光器土偶のレプリカ",author: "縄文時代晩期", price: 5200,
      q: "縄文時代の『遮光器土偶』の本物の特徴は？",
      real: "雪眼鏡（遮光器）のように大きく横線の入った目と緻密な縄文模様がある",
      fake: "目が完全にのっぺらぼうで、背中に大きな翼とアンテナが生えている" },
    { id: "art_rosetta",icon: "📜", name: "三体文字の古代石碑", author: "古代エジプト", price: 6000,
      q: "ヒエログリフ解読の鍵となった『ロゼッタ・ストーン』の本物の特徴は？",
      real: "ヒエログリフ・デモティック・古代ギリシャ文字の3種が同じ内容で刻まれている",
      fake: "英語のアルファベットとアラビア数字の九九表が刻まれている" }
  ];

  // 花の種類と交配（遺伝法則）
  var FLOWER_SPECIES = [
    { id: "tulip", name: "チューリップ", icon: "🌷" },
    { id: "rose",  name: "バラ",         icon: "🌹" },
    { id: "lily",  name: "ユリ",         icon: "🌺" }
  ];
  var FLOWER_COLORS = {
    red:    { label: "あか",     hex: "#ef4444", sell: 120 },
    white:  { label: "しろ",     hex: "#f8fafc", sell: 120 },
    yellow: { label: "きいろ",   hex: "#facc15", sell: 120 },
    pink:   { label: "ピンク",   hex: "#f472b6", sell: 450, hybrid: true },
    orange: { label: "オレンジ", hex: "#fb923c", sell: 450, hybrid: true },
    purple: { label: "むらさき", hex: "#a855f7", sell: 750, hybrid: true },
    black:  { label: "くろ",     hex: "#334155", sell: 900, hybrid: true },
    blue:   { label: "あお",     hex: "#3b82f6", sell: 2400, hybrid: true },
    gold:   { label: "きん",     hex: "#fbbf24", sell: 3500, hybrid: true }
  };
  var HYBRID_RULES = [
    { a: "red",    b: "white",  out: "pink",   note: "赤×白（不完全優性）→ ピンク！" },
    { a: "red",    b: "yellow", out: "orange", note: "赤×黄（混色表現）→ オレンジ！" },
    { a: "white",  b: "white",  out: "purple", note: "白×白（潜性遺伝子の結合）→ 紫！" },
    { a: "red",    b: "red",    out: "black",  note: "赤×赤（濃色素ホモ接合）→ 黒！" },
    { a: "purple", b: "orange", out: "blue",   note: "紫×オレンジ（複合交配）→ 希少な青！" },
    { a: "black",  b: "black",  out: "gold",   note: "黒×黒（極レア変異）→ 黄金の花！" }
  ];

  // マイホーム増築5段階
  var HOME_STAGES = [
    { lv: 0, name: "キャンプテント",     loan: 5000,   slots: 6,  rooms: 1, desc: "旅の始まりのテント生活。まずは5,000ほしベル返済！" },
    { lv: 1, name: "マイホーム（1室）",  loan: 15000,  slots: 12, rooms: 1, desc: "立派な屋根つきマイホーム！部屋コーデ評価が開放" },
    { lv: 2, name: "広々リビング",       loan: 40000,  slots: 18, rooms: 1, desc: "家具をたくさん飾れるゆとりの空間" },
    { lv: 3, name: "書斎つき2ルーム",    loan: 90000,  slots: 24, rooms: 2, desc: "学びの書斎を併設！学習家具ボーナス+20%" },
    { lv: 4, name: "2階展望ルーム付き",  loan: 180000, slots: 30, rooms: 3, desc: "星空を見渡せる2階を増築した憧れの邸宅" },
    { lv: 5, name: "地下ギャラリー豪邸", loan: 0,      slots: 36, rooms: 4, desc: "最終段階完済！美術館級のマイホームが完成" }
  ];

  // きせかえコーデ
  var OUTFITS = [
    { id: "o_casual", icon: "👕", name: "ほしぞらパーカー", color: "#38bdf8", hat: "#fbbf24", cost: 0, starter: true },
    { id: "o_garden", icon: "👒", name: "麦わら園芸コーデ", color: "#4ade80", hat: "#fde047", cost: 900 },
    { id: "o_cafe",   icon: "🎀", name: "マカロンカフェ制服",color: "#f472b6", hat: "#fbcfe8", cost: 1400 },
    { id: "o_marine", icon: "⚓", name: "潮風マリンセーラー",color: "#0284c7", hat: "#f8fafc", cost: 1800 },
    { id: "o_scholar",icon: "🎓", name: "星渡り学芸員コート",color: "#6366f1", hat: "#fde68a", cost: 2600 },
    { id: "o_royal",  icon: "👑", name: "星王リゾートドレス",color: "#a855f7", hat: "#facc15", cost: 4500 }
  ];

  // ほしぞらマイレージ（デイリー＆通算）
  var DAILY_MILES = [
    { id: "m_talk",  icon: "💬", text: "住民と2回お話しする",       goal: 2, rewardMiles: 150, rewardPts: 25 },
    { id: "m_fish",  icon: "🎣", text: "魚・海の幸を2回ゲットする", goal: 2, rewardMiles: 180, rewardPts: 30 },
    { id: "m_water", icon: "🚿", text: "花壇・作物に2回水やりする", goal: 2, rewardMiles: 150, rewardPts: 25 },
    { id: "m_terra", icon: "👷", text: "島クリエイトで1マス工事",   goal: 1, rewardMiles: 200, rewardPts: 30 },
    { id: "m_quiz",  icon: "📖", text: "島クイズ・真贋に1問正解",   goal: 1, rewardMiles: 220, rewardPts: 40 }
  ];

  var ROOM_THEMES = [
    { id: "natural",  name: "ナチュラル木目",   bg: "#2b2118", wall: "#4a3728", cost: 0 },
    { id: "resort",   name: "南国オーシャン",   bg: "#0c3547", wall: "#155e75", cost: 1200 },
    { id: "academic", name: "英国風大書斎",     bg: "#1e1b2e", wall: "#312e81", cost: 1800 },
    { id: "dream",    name: "ゆめかわ星空ドーム",bg: "#2e1065", wall: "#581c87", cost: 2400 },
    { id: "zen",      name: "和モダン畳テラス", bg: "#1c2e22", wall: "#2d4a36", cost: 2200 }
  ];

  var FALLBACK_QUIZZES = [
    { q: "【理科】植物が太陽の光を受けて養分と酸素をつくる働きは？", opts: ["蒸散", "光合成", "呼吸", "発芽"], ans: 1, exp: "葉緑体で水と二酸化炭素からデンプンと酸素をつくります。" },
    { q: "【社会】日本の面積のうち、森林が占める割合はおよそ？", opts: ["約1割", "約3割", "約7割", "約9割"], ans: 2, exp: "日本の国土の約3分の2（約67%）は森林です。" },
    { q: "【算数】100ほしベルの旬野菜が人気で145ほしベルになったとき、値上がり率は何％？", opts: ["15%", "30%", "45%", "55%"], ans: 2, exp: "(145-100)÷100 = 45% の上昇です。" },
    { q: "【理科】赤花と白花をかけ合わせてピンクの花が咲く現象は？", opts: ["不完全優性（中間雑種）", "光合成", "変態", "蒸発"], ans: 0, exp: "両親の形質が混ざり合って現れる遺伝のしくみです。" },
    { q: "【国語】「温故知新」の意味として正しいのは？", opts: ["古いことを学び新しい知恵を得る", "毎日あたたかく過ごす", "新しい道具ばかり使う", "旅に出る"], ans: 0, exp: "昔の知恵をたずねて新しい発見につなげるという意味です。" },
    { q: "【英語】英語で『博物館』を意味する単語は？", opts: ["library", "museum", "station", "island"], ans: 1, exp: "museum が博物館、island が島です。" }
  ];

  // ==========================================================================
  // 初期地形マップ生成（144x96 = 面積16倍、大河・湖・高台・砂浜・メイン通り・橋・坂つき）
  // ==========================================================================
  function createDefaultTiles() {
    var rows = [];
    for (var y = 0; y < GRID_H; y++) {
      var row = [];
      for (var x = 0; x < GRID_W; x++) {
        // 外周は海(W)
        if (x <= 1 || x >= GRID_W - 2 || y <= 1 || y >= GRID_H - 2) {
          row.push("W");
        } else if (x === 2 || x === GRID_W - 3 || y === 2 || y === GRID_H - 3) {
          row.push("S"); // 砂浜
        } else {
          row.push("G"); // 草原
        }
      }
      rows.push(row);
    }
    // 北東の高台（崖 C）と坂道（R）
    for (var cy = 3; cy <= 8; cy++) {
      for (var cx = 25; cx <= 32; cx++) rows[cy][cx] = "C";
    }
    rows[8][27] = "R"; rows[8][28] = "R";
    // 中央をゆるやかに流れる川（W）と橋（B）
    for (var ry = 3; ry <= 20; ry++) {
      var rx = ry < 10 ? 21 : (ry < 15 ? 20 : 19);
      rows[ry][rx] = "W";
      rows[ry][rx + 1] = "W";
    }
    // 2本の橋
    rows[12][20] = "B"; rows[12][21] = "B";
    rows[17][19] = "B"; rows[17][20] = "B";
    // 案内所前の石畳広場とメイン通り
    for (var px = 15; px <= 19; px++) {
      for (var py = 11; py <= 13; py++) rows[py][px] = "P";
    }
    for (var dx = 11; dx <= 25; dx++) {
      if (rows[12][dx] === "G") rows[12][dx] = "D";
    }
    // 南の桟橋（ウッドデッキ）
    for (var py2 = 20; py2 <= 22; py2++) {
      rows[py2][18] = "K"; rows[py2][17] = "K";
    }
    return rows.map(function (r) { return r.join(""); });
  }

  // ==========================================================================
  // ほしぞら旬のマルシェ＆SDGs循環農園（季節・天候グラフを読み解く教育的農園システム）
  // ==========================================================================
  var MARCHE_CROPS = [
    { id: "ichigo",  icon: "🍓", name: "ほしぞら苺",     bestSeason: "spring", basePrice: 160, seedCost: 50,  waterNeed: 1, tip: "春の晴れ日に甘みUP＆需要急上昇！" },
    { id: "tomato",  icon: "🍅", name: "たいようトマト", bestSeason: "summer", basePrice: 170, seedCost: 55,  waterNeed: 1, tip: "夏の太陽でリコピン豊富・人気No.1！" },
    { id: "imo",     icon: "🍠", name: "あまみつ薩摩芋", bestSeason: "autumn", basePrice: 180, seedCost: 60,  waterNeed: 1, tip: "秋の収穫祭シーズンに需要ピーク！" },
    { id: "daikon",  icon: "🥬", name: "ゆきどけ冬野菜", bestSeason: "winter", basePrice: 175, seedCost: 55,  waterNeed: 1, tip: "冬の鍋シーズンに安定した高需要！" },
    { id: "herb",    icon: "🌿", name: "めぐみハーブ",   bestSeason: "all",    bestWeather: "rain", basePrice: 150, seedCost: 45, waterNeed: 1, tip: "雨の日・くもり日に香り高く人気上昇！" }
  ];

  function generateMarcheWeek(season, weather) {
    var s = season || "spring";
    var w = weather || "sunny";
    var days = ["月", "火", "水", "木", "金", "土", "日"];
    var forecast = [];
    for (var i = 0; i < 7; i++) {
      var wCode = i === 0 ? w : ["sunny", "sunny", "cloudy", "rain", "sunny", "meteor", "sunny"][(i + Math.floor(Math.random() * 4)) % 7];
      var mult = 1.0 + Math.sin((i + 1) * 0.85) * 0.22;
      if (wCode === "sunny") mult += 0.14;
      else if (wCode === "rain") mult += 0.06;
      else if (wCode === "meteor") mult += 0.28;
      forecast.push({ day: days[i], weather: wCode, demandIndex: Math.round(mult * 100) });
    }
    return {
      dayIdx: 0,
      season: s,
      forecast: forecast,
      plots: [
        { cropId: "ichigo", stage: 1, composted: false },
        { cropId: "tomato", stage: 0, composted: false },
        { cropId: null,     stage: 0, composted: false },
        { cropId: null,     stage: 0, composted: false }
      ],
      harvest: { ichigo: 2, tomato: 1, imo: 0, daikon: 0, herb: 1 },
      compost: 2,
      sdgsScore: 20,
      shippedTotal: 0,
      analystHint: false
    };
  }

  function getMarcheCropPrice(cropId, mc) {
    var def = MARCHE_CROPS.find(function (c) { return c.id === cropId; }) || MARCHE_CROPS[0];
    var m = mc || isl.marche || generateMarcheWeek("spring", "sunny");
    var env = getEnvironment();
    var slot = m.forecast[Math.min(6, m.dayIdx || 0)] || { demandIndex: 100, weather: env.weather };
    var mult = (slot.demandIndex || 100) / 100;
    if (def.bestSeason === env.season) mult *= 1.35;
    if (def.bestWeather && (slot.weather === def.bestWeather || env.weather === def.bestWeather)) mult *= 1.25;
    var sdgsBonus = 1 + Math.min(0.30, (m.sdgsScore || 0) * 0.003);
    return Math.round(def.basePrice * mult * sdgsBonus);
  }

  function pickWeather(season) {
    var r = Math.random();
    if (r < 0.56) return "sunny";
    if (r < 0.74) return "cloudy";
    if (r < 0.89) return "rain";
    return "meteor";
  }

  function defaultIsland() {
    var owned = {};
    CATALOG.forEach(function (c) { if (c.starter) owned[c.id] = 1; });
    var ownedOutfits = {};
    OUTFITS.forEach(function (o) { if (o.starter) ownedOutfits[o.id] = true; });
    var residents = RESIDENTS.filter(function (r) { return r.starter; }).map(function (r) { return r.id; });
    var hearts = {};
    residents.forEach(function (id) { hearts[id] = 1; });

    return {
      _ver: 8,
      islandName: "ほしぞら島",
      dayCount: 1,
      bells: 2500,
      miles: 500,
      gems: 5,
      tiles: createDefaultTiles(),
      // 屋外配置家具: [{ id, x, y }]
      outdoorPlaced: [
        { id: "f_white_bench", x: 16, y: 11 },
        { id: "f_star_lamp",   x: 19, y: 11 },
        { id: "f_campfire",    x: 8,  y: 7  }
      ],
      // 花壇プロット（交配システム）: [{ x, y, sp, col, watered }]
      flowerPlots: [
        { x: 13, y: 15, sp: "tulip", col: "red",    watered: false },
        { x: 15, y: 15, sp: "tulip", col: "white",  watered: false },
        { x: 13, y: 17, sp: "rose",  col: "red",    watered: false },
        { x: 15, y: 17, sp: "rose",  col: "yellow", watered: false }
      ],
      // 作物・果樹ストック＆素材
      mats: { wood: 8, iron: 4, clay: 4, starFrag: 1, apple: 3, peach: 2, wheat: 3, tomato: 2, fishMat: 1 },
      dishes: {},
      owned: owned,
      homeLv: 0,
      homeLoanPaid: 0,
      roomTheme: "natural",
      ownedRoomThemes: { natural: true },
      roomPlaced: [
        { id: "r_bed", slot: 0 },
        { id: "r_table", slot: 1 },
        { id: "r_potted_plant", slot: 2 }
      ],
      roomLastScore: 0,
      marche: generateMarcheWeek("spring", "sunny"),
      // 5部門博物館図鑑 & 寄贈記録
      dex: { fish: {}, bug: {}, sea: {}, fossil: {}, art: {} },
      museum: { fish: {}, bug: {}, sea: {}, fossil: {}, art: {} },
      unassessedFossils: 0,
      // 美術商ゴロウの今日の出品
      artOffer: null,
      // 住民・キャンプ場
      residents: residents,
      hearts: hearts,
      resBadges: {},
      resMilestones: {},
      dexMilestones: {},
      campVisitor: "komugi",
      campWonToday: false,
      // コーデ・マイル・環境設定
      outfit: "o_casual",
      ownedOutfits: ownedOutfits,
      weather: "sunny",
      envOverride: { time: "auto", season: "auto" },
      dailyKey: "",
      dailyProg: { talk: 0, fish: 0, water: 0, terra: 0, quiz: 0 },
      dailyClaimed: {},
      reqProg: {},
      reqDone: {},
      talkedToday: {},
      diyUnlocked: { diy_bench: true, diy_lamp: true, diy_desk: true, diy_kitchen: true, diy_clock: true },
      quizCorrectTotal: 0,
      studyBoostUntil: 0,
      lilyAwarded: false
    };
  }

  var isl = defaultIsland();
  var _loadedOnce = false;

  // UI ランタイム状態
  var ui = {
    tab: "out", // out | home | marche | museum | craft | res | life
    tool: "hand", // hand | rod | net | shovel | water | dive | terra
    terraMode: "P", // P=石畳 D=土道 K=ウッド W=川掘 G=埋立 C=崖 B=橋 R=坂 F=家具置
    viewMode: "3d", // 3d | 2d（2D/3D切替対応）
    camYaw: 0,      // 3D視点回転角（ラジアン）
    dash: false,    // ダッシュ移動切替
    selFurn: "f_white_bench",
    selFlowerSp: "tulip",
    selFlowerCol: "red",
    selRoomFurn: "r_bed",
    selCropId: "ichigo",
    px: 17.5 * TILE_SZ,
    py: 12.5 * TILE_SZ,
    facing: "down",
    camX: 0,
    camY: 0,
    msg: "🏝️ ほしぞらアイランドへようこそ！島づくり・農園・マルシェ・美術館を楽しもう！",
    fishMini: null, // { active, biting, fish, timer }
    artQuiz: null,  // { art, flipped, resolved }
    studyQuiz: null,
    campQuiz: null,
    worldEntities: null
  };

  var islandKeys = Object.create(null);
  var animRaf = 0;
  var activeCanvasCtx = null;

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  function getIslandHeroName() {
    try {
      var stN = (typeof loadIsland === "function") ? loadIsland() : isl;
      if (stN && stN.heroName && String(stN.heroName).trim()) return String(stN.heroName).trim().slice(0, 8);
    } catch (_) { void _; }
    try {
      if (SL && SL.State && typeof SL.State.getHeroName === "function") {
        var rn = SL.State.getHeroName();
        if (rn && String(rn).trim()) return String(rn).trim().slice(0, 8);
      }
    } catch (_) { void _; }
    if (window.SL && window.SL.heroName && String(window.SL.heroName).trim()) return String(window.SL.heroName).trim().slice(0, 8);
    return "アルト";
  }
  function setIslandHeroName(rawName) {
    var clean = String(rawName == null ? "" : rawName).replace(/[<>"'&\r\n]/g, "").trim().slice(0, 8);
    if (!clean) return getIslandHeroName();
    try {
      var stN = (typeof loadIsland === "function") ? loadIsland() : isl;
      if (stN) { stN.heroName = clean; if (typeof saveIsland === "function") saveIsland(stN); }
    } catch (_) { void _; }
    try {
      if (SL && SL.State && typeof SL.State.setHeroName === "function") SL.State.setHeroName(clean);
      if (window.SL) window.SL.heroName = clean;
    } catch (_) { void _; }
    return clean;
  }
  function promptIslandHeroName() {
    var cur = getIslandHeroName();
    var next = (typeof window !== "undefined" && typeof window.prompt === "function")
      ? window.prompt("主人公の名前を入力してください（1〜8文字・本編とも連動します）", cur)
      : cur;
    if (next == null) return;
    var saved = setIslandHeroName(next);
    ui.msg = "✨ 主人公の名前を『" + saved + "』に変更しました！";
    se("correct");
    if (typeof renderAll === "function") renderAll();
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function se(name) {
    try {
      if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (_) { void _; }
  }
  function addPts(n) {
    var v = Math.round(Number(n) || 0);
    if (v <= 0) return;
    try { if (SL.V14StudyPark && SL.V14StudyPark.addPoints) SL.V14StudyPark.addPoints(v, { fromGame: false, exp: 6 }); } catch (_) { void _; }
  }
  function addGems(n) {
    var v = Math.round(Number(n) || 0);
    if (v === 0) return;
    isl.gems = Math.max(0, (isl.gems || 0) + v);
    saveIsland();
  }
  function addBells(n) {
    var v = Math.round(Number(n) || 0);
    isl.bells = Math.max(0, (isl.bells || 0) + v);
  }
  function addMiles(n) {
    var v = Math.round(Number(n) || 0);
    if (v > 0) isl.miles = (isl.miles || 0) + v;
  }

  // 旧セーブ（_ver 1〜5）から EX（_ver 6）への安全自動移行
  function migrateSave(raw) {
    var def = defaultIsland();
    if (!raw || typeof raw !== "object") return def;
    var out = Object.assign({}, def, raw);
    out._ver = 7;
    out.mats = Object.assign({}, def.mats, raw.mats || {});
    out.owned = Object.assign({}, def.owned, raw.owned || {});
    out.ownedOutfits = Object.assign({}, def.ownedOutfits, raw.ownedOutfits || {});
    out.ownedRoomThemes = Object.assign({}, def.ownedRoomThemes, raw.ownedRoomThemes || {});
    out.hearts = Object.assign({}, def.hearts, raw.hearts || {});
    out.resBadges = Object.assign({}, raw.resBadges || {});
    out.resMilestones = Object.assign({}, raw.resMilestones || {});
    out.dexMilestones = Object.assign({}, raw.dexMilestones || {});
    out.diyUnlocked = Object.assign({}, def.diyUnlocked, raw.diyUnlocked || {});
    out.envOverride = Object.assign({}, def.envOverride, raw.envOverride || {});
    out.dailyProg = Object.assign({}, def.dailyProg, raw.dailyProg || {});
    out.dailyClaimed = Object.assign({}, raw.dailyClaimed || {});
    out.reqProg = Object.assign({}, raw.reqProg || {});
    out.reqDone = Object.assign({}, raw.reqDone || {});
    out.talkedToday = Object.assign({}, raw.talkedToday || {});
    out.dishes = Object.assign({}, raw.dishes || {});

    var wasSmallMap = Array.isArray(out.tiles) && out.tiles.length === 24;
    if (!Array.isArray(out.tiles) || out.tiles.length !== GRID_H || (out.tiles[0] && out.tiles[0].length !== GRID_W)) {
      out.tiles = def.tiles;
    }
    if (!Array.isArray(out.outdoorPlaced)) out.outdoorPlaced = def.outdoorPlaced;
    if (!Array.isArray(out.flowerPlots)) out.flowerPlots = def.flowerPlots;
    if (!Array.isArray(out.roomPlaced)) out.roomPlaced = def.roomPlaced;
    if (!Array.isArray(out.residents) || !out.residents.length) out.residents = def.residents;
    if (wasSmallMap) {
      out.flowerPlots.forEach(function (fp) { fp.x = Math.max(3, Math.min(GRID_W - 4, Math.round((fp.x || 14) > 35 ? (fp.x || 14) * 0.25 : (fp.x || 14)))); fp.y = Math.max(3, Math.min(GRID_H - 4, Math.round((fp.y || 16) > 23 ? (fp.y || 16) * 0.25 : (fp.y || 16)))); });
      out.outdoorPlaced.forEach(function (op) { op.x = Math.max(3, Math.min(GRID_W - 4, Math.round((op.x || 18) > 35 ? (op.x || 18) * 0.25 : (op.x || 18)))); op.y = Math.max(3, Math.min(GRID_H - 4, Math.round((op.y || 12) > 23 ? (op.y || 12) * 0.25 : (op.y || 12)))); });
    }
    if (!out.marche || !Array.isArray(out.marche.forecast) || out.marche.forecast.length !== 7) {
      out.marche = generateMarcheWeek("spring", out.weather || "sunny");
    }
    if (out.turnips) delete out.turnips;

    // 図鑑5部門の移行（旧 dex/fossils/museum 互換）
    var oldDex = raw.dex || {};
    var oldMus = raw.museum || {};
    out.dex = {
      fish: Object.assign({}, oldDex.fish || {}),
      bug: Object.assign({}, oldDex.bug || {}),
      sea: Object.assign({}, oldDex.sea || {}),
      fossil: Object.assign({}, oldDex.fossil || raw.fossils || {}),
      art: Object.assign({}, oldDex.art || {})
    };
    out.museum = {
      fish: Object.assign({}, oldMus.fish || {}),
      bug: Object.assign({}, oldMus.bug || {}),
      sea: Object.assign({}, oldMus.sea || {}),
      fossil: Object.assign({}, oldMus.fossil || {}),
      art: Object.assign({}, oldMus.art || {})
    };
    if (typeof raw.bells !== "number") out.bells = 2500 + (Number(raw.gems) || 0) * 150;
    return out;
  }

  function loadIsland(force) {
    if (_loadedOnce && !force) return isl;
    _loadedOnce = true;
    var loaded = null;
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st && st.v16Island && typeof st.v16Island === "object") loaded = st.v16Island;
    } catch (_) { void _; }
    if (!loaded) {
      try {
        if (typeof localStorage !== "undefined") {
          var s = localStorage.getItem(STORE_KEY);
          if (s) loaded = JSON.parse(s);
        }
      } catch (_) { void _; }
    }
    isl = migrateSave(loaded);
    var tk = todayKey();
    if (isl.dailyKey !== tk) {
      isl.dailyKey = tk;
      isl.dailyProg = { talk: 0, fish: 0, water: 0, terra: 0, quiz: 0 };
      isl.dailyClaimed = {};
      isl.talkedToday = {};
      isl.campWonToday = false;
      refreshCampVisitor();
      refreshArtOffer();
    }
    if (!isl.artOffer) refreshArtOffer();
    return isl;
  }

  function saveIsland() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      if (st) st.v16Island = isl;
      if (SL.State && typeof SL.State.markDirty === "function") SL.State.markDirty();
    } catch (_) { void _; }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(isl));
    } catch (_) { void _; }
  }

  function getIslandReachedStage() {
    try {
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      if (SL.DQCatalog && typeof SL.DQCatalog.getReachedStage === "function") {
        return Math.max(1, Math.min(20, Number(SL.DQCatalog.getReachedStage(st)) || 1));
      }
    } catch (_) { void _; }
    return 1;
  }
  function isStageReqMet(reqStage) {
    if (!reqStage) return true;
    return getIslandReachedStage() >= Number(reqStage);
  }

  function getStudyLinkStatus() {
    var rareBonus = 0, studyLv = 1;
    try {
      if (SL.StudySynergy && SL.StudySynergy.getSnapshot) {
        var snap = SL.StudySynergy.getSnapshot();
        rareBonus = Number(snap.islandRareBonus || 0);
        studyLv = Math.min(5, 1 + Math.floor((snap.metrics.noteCount || 0) / 2) + Math.floor((snap.metrics.uniqueGames || 0) / 8));
      }
    } catch (_) { void _; }
    if (Date.now() < (isl.studyBoostUntil || 0)) rareBonus += 0.12;
    return { rareBonus: Number(rareBonus.toFixed(3)), studyLv: studyLv, reachedStage: getIslandReachedStage() };
  }

  // 環境（時刻・季節・天候）計算
  function getEnvironment() {
    var now = new Date();
    var h = now.getHours();
    var m = now.getMonth() + 1;
    var autoTime = (h >= 5 && h < 10) ? "morning" : (h >= 10 && h < 16) ? "day" : (h >= 16 && h < 19) ? "evening" : "night";
    var autoSeason = (m >= 3 && m <= 5) ? "spring" : (m >= 6 && m <= 8) ? "summer" : (m >= 9 && m <= 11) ? "autumn" : "winter";
    var time = (isl.envOverride && isl.envOverride.time && isl.envOverride.time !== "auto") ? isl.envOverride.time : autoTime;
    var season = (isl.envOverride && isl.envOverride.season && isl.envOverride.season !== "auto") ? isl.envOverride.season : autoSeason;
    var weather = isl.weather || "sunny";
    var timeLabels = { morning: "🌅 朝", day: "☀️ 昼", evening: "🌇 夕方", night: "🌌 夜" };
    var seasonLabels = { spring: "🌸 春", summer: "🌻 夏", autumn: "🍁 秋", winter: "❄️ 冬" };
    var weatherLabels = { sunny: "晴れ", cloudy: "くもり", rain: "☔ 雨", meteor: "🌠 流星群" };
    return {
      time: time, season: season, weather: weather,
      label: seasonLabels[season] + "・" + timeLabels[time] + "・" + weatherLabels[weather]
    };
  }

  // ==========================================================================
  // 共通連動API（StudySynergy / LoginGacha / Epilogue 完全互換）
  // ==========================================================================
  function getDexSummary() {
    var fDone = Object.keys(isl.dex.fish || {}).length;
    var bDone = Object.keys(isl.dex.bug || {}).length;
    var sDone = Object.keys(isl.dex.sea || {}).length;
    var oDone = Object.keys(isl.dex.fossil || {}).length;
    var aDone = Object.keys(isl.dex.art || {}).length;
    var totalDone = fDone + bDone + sDone + oDone + aDone;
    var totalAll = FISH_DEX.length + BUG_DEX.length + SEA_DEX.length + FOSSILS.length + ART_DEX.length;
    var totalPct = totalAll > 0 ? Math.min(100, Math.round((totalDone / totalAll) * 100)) : 0;
    return {
      fish: { done: fDone, total: FISH_DEX.length },
      bug: { done: bDone, total: BUG_DEX.length },
      sea: { done: sDone, total: SEA_DEX.length },
      fossil: { done: oDone, total: FOSSILS.length },
      art: { done: aDone, total: ART_DEX.length },
      totalDone: totalDone,
      totalAll: totalAll,
      totalPct: totalPct
    };
  }

  function findFurn(id) { return CATALOG.find(function (c) { return c.id === id; }) || null; }
  function findOutfit(id) { return OUTFITS.find(function (o) { return o.id === id; }) || OUTFITS[0]; }

  function evaluateRoom() {
    var placed = isl.roomPlaced || [];
    var themeCounts = {};
    var uniqueIds = {};
    var studySum = 0;
    var baseScore = (isl.homeLv || 0) * 1200;
    placed.forEach(function (p) {
      var f = findFurn(p.id);
      if (!f) return;
      baseScore += 450 + Math.round((f.cost || 1500) * 0.12);
      if (f.theme) themeCounts[f.theme] = (themeCounts[f.theme] || 0) + 1;
      uniqueIds[f.id] = true;
      if (f.studyBonus) studySum += f.studyBonus;
    });
    // テーマ統一ボーナス（壁床テーマと一致で大幅UP）
    var matchedTheme = themeCounts[isl.roomTheme] || 0;
    var themeBonus = matchedTheme * 650;
    var varietyBonus = Object.keys(uniqueIds).length * 280;
    var studyBonusScore = studySum * 240;
    var total = baseScore + themeBonus + varietyBonus + studyBonusScore;
    var grade = total >= 16000 ? "S" : (total >= 10000 ? "A" : (total >= 5500 ? "B" : "C"));
    isl.roomLastScore = total;
    return {
      score: total, grade: grade, placedCount: placed.length,
      matchedTheme: matchedTheme, themeBonus: themeBonus,
      varietyBonus: varietyBonus, studyBonusScore: studyBonusScore
    };
  }

  function calcDecorBonus() {
    var allPlaced = (isl.outdoorPlaced || []).concat(isl.roomPlaced || []);
    var rpg = 0, study = 0, studyCount = 0;
    var seen = {};
    allPlaced.forEach(function (p) {
      var f = findFurn(p.id);
      if (!f || seen[f.id]) return;
      seen[f.id] = true;
      if (f.rpgBonus) rpg += f.rpgBonus;
      if (f.studyBonus) { study += f.studyBonus; studyCount++; }
    });
    if ((isl.homeLv || 0) >= 3) study += 5;
    var rm = evaluateRoom();
    return {
      placedCount: allPlaced.length,
      studyDecorCount: studyCount,
      rpgBonusPct: Math.min(25, rpg),
      studyBonusPct: Math.min(30, study),
      roomScore: rm.score,
      roomGrade: rm.grade
    };
  }

  function calcIslandRank() {
    // 3軸評価（自然・景観・文化）
    var flowers = (isl.flowerPlots || []).length;
    var hybrids = (isl.flowerPlots || []).filter(function (fp) { return FLOWER_COLORS[fp.col] && FLOWER_COLORS[fp.col].hybrid; }).length;
    var natureScore = Math.min(100, flowers * 7 + hybrids * 12);

    var bridgesSlopes = 0, paths = 0;
    (isl.tiles || []).forEach(function (row) {
      for (var i = 0; i < row.length; i++) {
        if (row[i] === "B" || row[i] === "R") bridgesSlopes++;
        else if (row[i] === "P" || row[i] === "D" || row[i] === "K") paths++;
      }
    });
    var sceneryScore = Math.min(100, (isl.outdoorPlaced || []).length * 8 + Math.min(25, Math.floor(paths / 3)) + Math.min(30, bridgesSlopes * 5));

    var dex = getDexSummary();
    var cultureScore = Math.min(100, Math.round(dex.totalPct * 0.65) + (isl.homeLv || 0) * 9 + (isl.residents || []).length * 4);

    var totalScore = Math.round((natureScore + sceneryScore + cultureScore) / 3);
    var rank = totalScore >= 82 ? 5 : (totalScore >= 64 ? 4 : (totalScore >= 46 ? 3 : (totalScore >= 28 ? 2 : 1)));
    if (rank >= 5 && !isl.lilyAwarded) {
      isl.lilyAwarded = true;
      isl.owned.d_lily_of_valley = (isl.owned.d_lily_of_valley || 0) + 1;
      saveIsland();
    }
    return {
      rank: rank,
      score: totalScore,
      stars: "★".repeat(rank) + "☆".repeat(5 - rank),
      breakdown: { nature: natureScore, scenery: sceneryScore, culture: cultureScore }
    };
  }

  function checkResidentMilestones(r) {
    if (!r) return [];
    var lv = Number((isl.hearts && isl.hearts[r.id]) || 0);
    var unlocked = [];
    HEART_MILESTONES.forEach(function (ms) {
      var key = r.id + "_lv" + ms.lv;
      if (lv >= ms.lv && !isl.resMilestones[key]) {
        isl.resMilestones[key] = Date.now();
        addPts(ms.rewardPts);
        addGems(ms.rewardGems);
        if (ms.badge) isl.resBadges[r.id] = true;
        unlocked.push(ms);
      }
    });
    if (unlocked.length) saveIsland();
    return unlocked;
  }

  function claimDexMilestone(msId) {
    var ms = DEX_MILESTONES.find(function (x) { return x.id === msId; });
    if (!ms || isl.dexMilestones[msId]) return { ok: false, msg: "受取済みです" };
    var dex = getDexSummary();
    if (dex.totalPct < ms.pct) return { ok: false, msg: "図鑑達成率がまだ足りません" };
    isl.dexMilestones[msId] = Date.now();
    addPts(ms.rewardPts);
    addGems(ms.rewardGems);
    addBells(ms.bells || 0);
    saveIsland();
    se("fanfare");
    return { ok: true, msg: "🎉 『" + ms.title + "』報酬（+" + ms.bells + "ほしベル・+" + ms.rewardPts + "pt）を獲得！" };
  }

  function bumpDaily(kind, n) {
    var inc = Number(n) || 1;
    isl.dailyProg[kind] = (isl.dailyProg[kind] || 0) + inc;
    // 住民おつかい進捗も同時反映
    (isl.residents || []).forEach(function (rid) {
      var r = RESIDENTS.find(function (x) { return x.id === rid; });
      if (!r || !r.request || isl.reqDone[rid]) return;
      if (r.request.kind === kind) {
        isl.reqProg[rid] = (isl.reqProg[rid] || 0) + inc;
      }
    });
  }

  function grantReward(kind, targetId, amount) {
    loadIsland();
    var amt = Math.max(1, Number(amount) || 1);
    if (kind === "gems") { isl.gems = (isl.gems || 0) + amt; }
    else if (kind === "bells") { isl.bells = (isl.bells || 0) + amt; }
    else if (kind === "resident" && targetId) {
      if (isl.residents.indexOf(targetId) < 0) {
        isl.residents.push(targetId);
        isl.hearts[targetId] = Math.max(1, isl.hearts[targetId] || 1);
      }
    } else if (kind === "furn" && targetId) {
      isl.owned[targetId] = (isl.owned[targetId] || 0) + amt;
    } else if (kind === "outfit" && targetId) {
      isl.ownedOutfits[targetId] = true;
    } else {
      isl.gems = (isl.gems || 0) + amt;
      isl.bells = (isl.bells || 0) + amt * 200;
    }
    saveIsland();
    return true;
  }

  // ==========================================================================
  // 島クリエイト・花交配・1日進行・経済・真贋・料理・DIY コアロジック
  // ==========================================================================
  function getTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return "W";
    return (isl.tiles[ty] && isl.tiles[ty][tx]) || "W";
  }
  function setTile(tx, ty, ch) {
    if (tx <= 1 || ty <= 1 || tx >= GRID_W - 2 || ty >= GRID_H - 2) return false;
    var row = isl.tiles[ty];
    if (!row) return false;
    isl.tiles[ty] = row.slice(0, tx) + ch + row.slice(tx + 1);
    return true;
  }

  function getFacingTile() {
    var cx = Math.floor(ui.px / TILE_SZ);
    var cy = Math.floor(ui.py / TILE_SZ);
    var d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[ui.facing] || [0, 1];
    return { tx: Math.max(2, Math.min(GRID_W - 3, cx + d[0])), ty: Math.max(2, Math.min(GRID_H - 3, cy + d[1])) };
  }

  function terraformTile(tx, ty, mode) {
    if (tx <= 1 || ty <= 1 || tx >= GRID_W - 2 || ty >= GRID_H - 2) {
      return { ok: false, msg: "島のいちばん外側の海は工事できません。" };
    }
    var cur = getTile(tx, ty);
    if (mode === "F") {
      // 屋外家具の設置・撤去トグル
      var exIdx = (isl.outdoorPlaced || []).findIndex(function (p) { return p.x === tx && p.y === ty; });
      if (exIdx >= 0) {
        var rem = isl.outdoorPlaced.splice(exIdx, 1)[0];
        isl.owned[rem.id] = (isl.owned[rem.id] || 0) + 1;
        saveIsland();
        return { ok: true, msg: "📦 家具をポケットにしまいました。" };
      }
      if (!WALKABLE_TILES[cur]) return { ok: false, msg: "水の上には家具を置けません。" };
      var fid = ui.selFurn;
      if ((isl.owned[fid] || 0) <= 0) return { ok: false, msg: "選んだ家具の在庫がありません（商店やDIYで入手しよう！）" };
      isl.owned[fid]--;
      isl.outdoorPlaced.push({ id: fid, x: tx, y: ty });
      bumpDaily("place", 1);
      addMiles(20);
      saveIsland();
      return { ok: true, msg: "✨ 家具を設置しました！（もう1度押すと回収）" };
    }
    if (mode === "B" && cur !== "W") return { ok: false, msg: "橋は川や水辺のマスに向けて架けてね！" };
    if (mode === "R" && cur !== "C" && cur !== "G") return { ok: false, msg: "坂道は崖(高台)や草原の段差に作ろう！" };
    var cost = (mode === "B" || mode === "R") ? 800 : 0;
    if (cost > 0 && isl.bells < cost) return { ok: false, msg: "建設費（800ほしベル）が足りません。" };
    if (cost > 0) isl.bells -= cost;
    setTile(tx, ty, mode);
    bumpDaily("terra", 1);
    addMiles(25);
    saveIsland();
    var names = { P: "石だたみ", D: "けもの道", K: "ウッドデッキ", W: "川", G: "草原", C: "高台の崖", B: "木製の橋", R: "石段の坂" };
    return { ok: true, msg: "👷 タイル(" + tx + "," + ty + ")を『" + (names[mode] || mode) + "』へ工事しました！" };
  }

  function findHybridColor(c1, c2) {
    for (var i = 0; i < HYBRID_RULES.length; i++) {
      var r = HYBRID_RULES[i];
      if ((r.a === c1 && r.b === c2) || (r.a === c2 && r.b === c1)) return r;
    }
    return null;
  }

  function plantFlower(tx, ty, sp, col) {
    var cur = getTile(tx, ty);
    if (cur !== "G" && cur !== "C") return { ok: false, msg: "花は草原か高台に植えられます。" };
    if (isl.flowerPlots.some(function (f) { return f.x === tx && f.y === ty; })) {
      return { ok: false, msg: "そのマスにはすでに花が植わっています。" };
    }
    if (isl.bells < 120) return { ok: false, msg: "花のタネ代（120ほしベル）が足りません。" };
    isl.bells -= 120;
    isl.flowerPlots.push({ x: tx, y: ty, sp: sp || "tulip", col: col || "red", watered: isl.weather === "rain" });
    saveIsland();
    return { ok: true, msg: "🌱 花のタネを植えました！となりに別色を植えて水やりすると交配するよ！" };
  }

  function waterFlowerPlot(tx, ty) {
    var wateredAny = false;
    (isl.flowerPlots || []).forEach(function (fp) {
      if (Math.abs(fp.x - tx) <= 2 && Math.abs(fp.y - ty) <= 2) {
        fp.watered = true;
        wateredAny = true;
      }
    });
    if (!wateredAny && isl.flowerPlots.length) {
      isl.flowerPlots.forEach(function (fp) { fp.watered = true; });
      wateredAny = true;
    }
    if (wateredAny) {
      bumpDaily("water", 1);
      addMiles(15);
      saveIsland();
      return { ok: true, msg: "🚿 お花にたっぷり水をあげました！『次の日へ』進めると交配でレア色が咲くかも！" };
    }
    return { ok: false, msg: "近くに花壇がありません。まずは花のタネを植えよう！" };
  }

  function runFlowerCrossBreeding() {
    var spawned = [];
    var plots = isl.flowerPlots || [];
    var occ = {};
    plots.forEach(function (p) { occ[p.x + "," + p.y] = p; });
    var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (var i = 0; i < plots.length && spawned.length < 4; i++) {
      var p1 = plots[i];
      if (!p1.watered && isl.weather !== "rain") continue;
      for (var j = i + 1; j < plots.length; j++) {
        var p2 = plots[j];
        if (p1.sp !== p2.sp) continue;
        var dist = Math.abs(p1.x - p2.x) + Math.abs(p1.y - p2.y);
        if (dist > 2) continue;
        var rule = findHybridColor(p1.col, p2.col);
        if (!rule) continue;
        // 周囲の空きマスに新色を咲かせる
        for (var d = 0; d < dirs.length; d++) {
          var nx = p1.x + dirs[d][0], ny = p1.y + dirs[d][1];
          var k = nx + "," + ny;
          if (!occ[k] && (getTile(nx, ny) === "G" || getTile(nx, ny) === "C")) {
            var child = { x: nx, y: ny, sp: p1.sp, col: rule.out, watered: false };
            occ[k] = child;
            spawned.push({ plot: child, rule: rule });
            break;
          }
        }
        break;
      }
    }
    plots.forEach(function (p) { p.watered = false; });
    spawned.forEach(function (s) { plots.push(s.plot); });
    return spawned;
  }

  function refreshCampVisitor() {
    var notIn = RESIDENTS.filter(function (r) {
      return isl.residents.indexOf(r.id) < 0 && isStageReqMet(r.reqStage);
    });
    isl.campVisitor = notIn.length ? notIn[Math.floor(Math.random() * notIn.length)].id : null;
    isl.campWonToday = false;
  }

  function refreshArtOffer() {
    var unowned = ART_DEX.filter(function (a) { return !isl.dex.art[a.id]; });
    var pool = unowned.length ? unowned : ART_DEX;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    isl.artOffer = { id: pick.id, bought: false };
  }

  // 1日進める：旬のマルシェ需要更新・花交配・作物収穫・天候更新・キャンプ更新
  function advanceIslandDay() {
    var notes = [];
    isl.dayCount = (isl.dayCount || 1) + 1;
    // 流星群の翌朝は星のかけら回収
    if (isl.weather === "meteor") {
      isl.mats.starFrag = (isl.mats.starFrag || 0) + 2;
      notes.push("🌠 昨夜の流星群で『星のかけら×2』が砂浜に流れ着いた！");
    }
    // 花の交配チェック
    var hybrids = runFlowerCrossBreeding();
    if (hybrids.length) {
      notes.push("💐 花の交配成功！" + hybrids.map(function (h) { return FLOWER_COLORS[h.plot.col].label; }).join("・") + "が咲いた！");
    }
    // 農園フルーツ・作物実り
    isl.mats.apple = (isl.mats.apple || 0) + 2;
    isl.mats.peach = (isl.mats.peach || 0) + 1;
    isl.mats.wheat = (isl.mats.wheat || 0) + 2;
    isl.mats.tomato = (isl.mats.tomato || 0) + 2;
    notes.push("🌾 農園からリンゴ・モモ・小麦・トマトを収穫！");

    // 旬のマルシェ＆SDGs循環農園：作物の成長＆需要予測を1日進行
    var env = getEnvironment();
    isl.weather = pickWeather(env.season);
    var mc = isl.marche || generateMarcheWeek(env.season, isl.weather);
    isl.marche = mc;
    var grownCnt = 0;
    (mc.plots || []).forEach(function (pl) {
      if (pl && pl.cropId && pl.stage < 2) {
        pl.stage = Math.min(2, pl.stage + (pl.composted ? 2 : 1));
        grownCnt++;
      }
    });
    if (grownCnt > 0) notes.push("🌱 循環農園の作物がぐんぐん育った！（" + grownCnt + "区画）");
    if (mc.dayIdx + 1 < 7) {
      mc.dayIdx++;
    } else {
      isl.marche = Object.assign(generateMarcheWeek(env.season, isl.weather), {
        plots: mc.plots,
        harvest: mc.harvest,
        compost: (mc.compost || 0) + 1,
        sdgsScore: mc.sdgsScore || 20,
        shippedTotal: mc.shippedTotal || 0
      });
      notes.push("🧺 新しい週の『旬のマルシェ』需要予測グラフが更新されました！");
    }

    if (isl.weather === "rain") {
      (isl.flowerPlots || []).forEach(function (fp) { fp.watered = true; });
      notes.push("☔ 今日は雨！お花が自動で潤い、レア魚出現チャンス！");
    } else if (isl.weather === "meteor") {
      notes.push("🌠 今夜は流星群の予報！翌朝、星のかけらが見つかるよ！");
    }
    isl.talkedToday = {};
    refreshCampVisitor();
    refreshArtOffer();
    saveIsland();
    se("fanfare");
    return { ok: true, dayCount: isl.dayCount, hybrids: hybrids.length, msg: "🌅 " + isl.dayCount + "日目になりました！ " + notes.join(" ／ ") };
  }

  // 旬のマルシェ＆SDGs循環農園アクション
  function plantMarcheCrop(plotIdx, cropId) {
    var mc = isl.marche || generateMarcheWeek(getEnvironment().season, isl.weather);
    isl.marche = mc;
    var pl = mc.plots[plotIdx];
    if (!pl) return { ok: false, msg: "農園の区画が見つかりません。" };
    if (pl.cropId) return { ok: false, msg: "すでに作物が育っています（収穫してから植えよう）。" };
    var def = MARCHE_CROPS.find(function (c) { return c.id === cropId; }) || MARCHE_CROPS[0];
    if (isl.bells < def.seedCost) return { ok: false, msg: "ほしベルが足りません（種代：" + def.seedCost + "）" };
    isl.bells -= def.seedCost;
    pl.cropId = def.id;
    pl.stage = 0;
    pl.composted = false;
    bumpDaily("trade", 1);
    saveIsland();
    se("confirm");
    return { ok: true, msg: def.icon + " " + def.name + "の種をまきました！（-" + def.seedCost + "ほしベル）" };
  }

  function applyCompostToPlot(plotIdx) {
    var mc = isl.marche;
    var pl = mc && mc.plots[plotIdx];
    if (!pl || !pl.cropId) return { ok: false, msg: "先に種をまいてから有機堆肥を使おう！" };
    if ((mc.compost || 0) <= 0) return { ok: false, msg: "有機堆肥がありません（下の『堆肥リサイクル』で作れます）。" };
    mc.compost--;
    pl.composted = true;
    pl.stage = Math.min(2, pl.stage + 1);
    mc.sdgsScore = Math.min(100, (mc.sdgsScore || 0) + 5);
    saveIsland();
    se("spark");
    return { ok: true, msg: "♻️ 有機堆肥で土がふかふかに！成長が早まり、SDGs循環度 +5！" };
  }

  function harvestMarchePlot(plotIdx) {
    var mc = isl.marche;
    var pl = mc && mc.plots[plotIdx];
    if (!pl || !pl.cropId) return { ok: false, msg: "収穫できる作物がありません。" };
    if (pl.stage < 2) return { ok: false, msg: "まだ成長中です（『次の日へ』または有機堆肥で育てよう）。" };
    var def = MARCHE_CROPS.find(function (c) { return c.id === pl.cropId; }) || MARCHE_CROPS[0];
    var qty = pl.composted ? 3 : 2;
    mc.harvest[def.id] = (mc.harvest[def.id] || 0) + qty;
    mc.compost = (mc.compost || 0) + 1; // 葉や茎を堆肥化（フードロス0）
    mc.sdgsScore = Math.min(100, (mc.sdgsScore || 0) + 4);
    pl.cropId = null; pl.stage = 0; pl.composted = false;
    saveIsland();
    se("fanfare");
    return { ok: true, qty: qty, msg: def.icon + " " + def.name + "を " + qty + "個 収穫！葉っぱから有機堆肥×1もリサイクル！" };
  }

  function shipMarcheCrop(cropId, qty) {
    var mc = isl.marche;
    var have = (mc && mc.harvest && mc.harvest[cropId]) || 0;
    var n = qty === "all" ? have : Math.min(have, Math.max(1, Math.floor(Number(qty) || 1)));
    if (n <= 0) return { ok: false, msg: "出荷できる在庫がありません。" };
    var def = MARCHE_CROPS.find(function (c) { return c.id === cropId; }) || MARCHE_CROPS[0];
    var unitP = getMarcheCropPrice(cropId, mc);
    var gain = unitP * n;
    mc.harvest[cropId] -= n;
    mc.shippedTotal = (mc.shippedTotal || 0) + n;
    mc.sdgsScore = Math.min(100, (mc.sdgsScore || 0) + n * 2);
    isl.bells += gain;
    bumpDaily("trade", 1);
    var ptGain = Math.min(45, Math.max(8, Math.floor(gain / 40)));
    addPts(ptGain);
    saveIsland();
    se("fanfare");
    return { ok: true, gain: gain, ptGain: ptGain, msg: "🧺 " + def.icon + def.name + "×" + n + " を旬のマルシェへ出荷！（+" + gain + "ほしベル / +" + ptGain + "スターPt）" };
  }

  function recycleCompostAction() {
    var mc = isl.marche;
    if ((isl.mats.wood || 0) < 1) return { ok: false, msg: "落ち葉・木材が1つ必要です（島を探索して集めよう）。" };
    isl.mats.wood--;
    mc.compost = (mc.compost || 0) + 2;
    mc.sdgsScore = Math.min(100, (mc.sdgsScore || 0) + 6);
    bumpDaily("trade", 1);
    saveIsland();
    se("spark");
    return { ok: true, msg: "♻️ 落ち葉と木材から有機堆肥×2を作成！SDGs循環度 +6！" };
  }

  // 既存API互換ラッパー（内部は旬のマルシェへ安全接続）
  function buyTurnips(qty) { return plantMarcheCrop(0, ui.selCropId || "ichigo"); }
  function sellTurnips(qty) { return shipMarcheCrop(ui.selCropId || "ichigo", qty || 1); }
  function stepTurnipSlot() { return advanceIslandDay(); }

  // マイホームローン返済＆増築
  function payHomeLoan(amount) {
    var curStage = HOME_STAGES[Math.min(HOME_STAGES.length - 1, isl.homeLv || 0)];
    if (!curStage || curStage.loan <= 0) return { ok: false, msg: "マイホームはすでに最高段階（完済済み）です！" };
    var remain = Math.max(0, curStage.loan - (isl.homeLoanPaid || 0));
    var pay = Math.min(remain, Math.max(0, Math.floor(Number(amount) || remain)), isl.bells);
    if (pay <= 0) return { ok: false, msg: "返済できるほしベルが足りません。" };
    isl.bells -= pay;
    isl.homeLoanPaid = (isl.homeLoanPaid || 0) + pay;
    var upgraded = false;
    if (isl.homeLoanPaid >= curStage.loan && isl.homeLv < HOME_STAGES.length - 1) {
      isl.homeLv++;
      isl.homeLoanPaid = 0;
      upgraded = true;
      addPts(100);
      addMiles(300);
    }
    saveIsland();
    se(upgraded ? "fanfare" : "confirm");
    return {
      ok: true, upgraded: upgraded, homeLv: isl.homeLv,
      msg: upgraded
        ? ("🏠 ローン完済＆増築完了！『" + HOME_STAGES[isl.homeLv].name + "』にグレードアップ！（+100pt）")
        : ("💰 ローンを " + pay + "ほしベル返済！（残り " + Math.max(0, curStage.loan - isl.homeLoanPaid) + "ほしベル）")
    };
  }

  // 美術品真贋見抜き
  function judgeArtOffer(isRealPicked) {
    if (!isl.artOffer) refreshArtOffer();
    var art = ART_DEX.find(function (a) { return a.id === isl.artOffer.id; }) || ART_DEX[0];
    if (isl.artOffer.bought) return { ok: false, msg: "今回の出品はすでに鑑定済みです（次の日に新しい作品が入荷！）" };
    if (isl.bells < 1200) return { ok: false, msg: "鑑定購入費（1,200ほしベル）が足りません。" };
    isl.bells -= 1200;
    isl.artOffer.bought = true;
    if (isRealPicked) {
      isl.dex.art[art.id] = true;
      isl.museum.art[art.id] = true;
      bumpDaily("quiz", 1);
      bumpDaily("donate", 1);
      addPts(45);
      addMiles(200);
      saveIsland();
      se("fanfare");
      return { ok: true, genuine: true, msg: "🎨 お見事！本物の『" + art.name + "（" + art.author + "）』を見抜いてミュージアムに寄贈！（+45pt）" };
    } else {
      saveIsland();
      se("wrong");
      return { ok: true, genuine: false, msg: "🦊 残念、それは巧妙なニセモノだった…！本物の特徴を覚えて次回リベンジしよう！" };
    }
  }

  // 料理クラフト & DIY
  function cookRecipe(recipeId) {
    var rec = COOK_RECIPES.find(function (r) { return r.id === recipeId; });
    if (!rec) return { ok: false, msg: "レシピが見つかりません。" };
    var keys = Object.keys(rec.mat);
    for (var i = 0; i < keys.length; i++) {
      if ((isl.mats[keys[i]] || 0) < rec.mat[keys[i]]) return { ok: false, msg: "材料が足りません。" };
    }
    keys.forEach(function (k) { isl.mats[k] -= rec.mat[k]; });
    isl.dishes[rec.id] = (isl.dishes[rec.id] || 0) + 1;
    bumpDaily("diy", 1);
    addPts(22);
    addMiles(80);
    saveIsland();
    se("fanfare");
    return { ok: true, msg: "🍳 『" + rec.name + "』が完成！（売値 " + rec.sell + "ほしベル／住民プレゼントに最適）" };
  }

  function craftDiy(recipeId) {
    var rec = DIY_RECIPES.find(function (r) { return r.id === recipeId; });
    if (!rec) return { ok: false, msg: "DIYレシピが見つかりません。" };
    if (!isStageReqMet(rec.reqStage)) return { ok: false, msg: "RPG本編 ステージ" + rec.reqStage + "到達で解放されます！" };
    var keys = Object.keys(rec.mat);
    for (var i = 0; i < keys.length; i++) {
      if ((isl.mats[keys[i]] || 0) < rec.mat[keys[i]]) return { ok: false, msg: "DIY素材が足りません（木・岩・流星群で集めよう！）" };
    }
    keys.forEach(function (k) { isl.mats[k] -= rec.mat[k]; });
    isl.owned[rec.outId] = (isl.owned[rec.outId] || 0) + 1;
    bumpDaily("diy", 1);
    addPts(30);
    addMiles(100);
    saveIsland();
    se("fanfare");
    return { ok: true, msg: "🔨 DIYで『" + rec.name + "』を作成しました！屋外やマイホームに飾ろう！" };
  }

  // キャンプサイト来訪者のスカウト
  function scoutCampVisitor(wonQuiz) {
    if (!isl.campVisitor) return { ok: false, msg: "現在キャンプサイトに宿泊中の住民はいません。" };
    var r = RESIDENTS.find(function (x) { return x.id === isl.campVisitor; });
    if (!r) return { ok: false, msg: "対象住民が見つかりません。" };
    if (!wonQuiz) {
      se("wrong");
      return { ok: false, msg: "惜しい！もう一度クイズ勝負に挑戦して移住を誘おう！" };
    }
    if (isl.residents.indexOf(r.id) < 0) {
      isl.residents.push(r.id);
      isl.hearts[r.id] = 2;
    }
    isl.campWonToday = true;
    isl.campVisitor = null;
    addPts(60);
    addMiles(250);
    saveIsland();
    se("fanfare");
    return { ok: true, msg: "⛺ やったー！『" + r.name + "』がほしぞら島へ移住を決めてくれました！（+60pt）" };
  }

  // 採取・釣り・虫・素潜り・発掘・寄贈
  function catchFishAction() {
    var env = getEnvironment();
    var link = getStudyLinkStatus();
    var pool = FISH_DEX.filter(function (f) {
      if (f.weather === "rain" && env.weather !== "rain") return false;
      if (f.weather === "meteor" && env.weather !== "meteor") return false;
      return f.season === "all" || f.season === env.season || Math.random() < 0.25;
    });
    if (!pool.length) pool = FISH_DEX.slice(0, 6);
    var idx = Math.random() < (0.28 + link.rareBonus) ? Math.min(pool.length - 1, Math.floor(pool.length * 0.6) + Math.floor(Math.random() * Math.ceil(pool.length * 0.4))) : Math.floor(Math.random() * pool.length);
    var pick = pool[idx] || pool[0];
    var isNew = !isl.dex.fish[pick.id];
    isl.dex.fish[pick.id] = true;
    isl.mats.fishMat = (isl.mats.fishMat || 0) + 1;
    addBells(pick.price);
    bumpDaily("fish", 1);
    addPts(isNew ? 32 : 14);
    addMiles(isNew ? 120 : 40);
    saveIsland();
    se(isNew ? "fanfare" : "spark");
    return { ok: true, item: pick, isNew: isNew, msg: "🎣 『" + pick.name + "』を釣り上げた！" + (isNew ? "【新発見！】" : "") + " +" + pick.price + "ほしベル（豆知識：" + pick.fact + "）" };
  }

  function catchBugAction() {
    var env = getEnvironment();
    var link = getStudyLinkStatus();
    var pool = BUG_DEX.filter(function (b) { return b.season === "all" || b.season === env.season || Math.random() < 0.3; });
    if (!pool.length) pool = BUG_DEX.slice(0, 5);
    var pick = pool[Math.min(pool.length - 1, Math.floor(Math.random() * pool.length * (1 + link.rareBonus * 0.5)) % pool.length)];
    var isNew = !isl.dex.bug[pick.id];
    isl.dex.bug[pick.id] = true;
    addBells(pick.price);
    bumpDaily("gather", 1);
    addPts(isNew ? 30 : 12);
    addMiles(isNew ? 110 : 35);
    saveIsland();
    se(isNew ? "fanfare" : "spark");
    return { ok: true, item: pick, isNew: isNew, msg: "🦋 『" + pick.name + "』をキャッチ！" + (isNew ? "【新発見！】" : "") + " +" + pick.price + "ほしベル（" + pick.fact + "）" };
  }

  function diveSeaAction() {
    var link = getStudyLinkStatus();
    var pick = SEA_DEX[Math.min(SEA_DEX.length - 1, Math.floor((Math.random() + link.rareBonus * 0.4) * SEA_DEX.length) % SEA_DEX.length)];
    var isNew = !isl.dex.sea[pick.id];
    isl.dex.sea[pick.id] = true;
    addBells(pick.price);
    bumpDaily("fish", 1);
    addPts(isNew ? 35 : 15);
    addMiles(isNew ? 130 : 45);
    saveIsland();
    se(isNew ? "fanfare" : "spark");
    return { ok: true, item: pick, isNew: isNew, msg: "🤿 素潜りで『" + pick.name + "』を発見！" + (isNew ? "【新発見！】" : "") + " +" + pick.price + "ほしベル（" + pick.fact + "）" };
  }

  function directDigFossil() {
    var link = getStudyLinkStatus();
    var unfound = FOSSILS.filter(function (f) { return !isl.dex.fossil[f.id]; });
    var pick = (unfound.length && Math.random() < (0.65 + link.rareBonus)) ? unfound[Math.floor(Math.random() * unfound.length)] : FOSSILS[Math.floor(Math.random() * FOSSILS.length)];
    var isNew = !isl.dex.fossil[pick.id];
    isl.dex.fossil[pick.id] = true;
    isl.mats.iron = (isl.mats.iron || 0) + 1;
    isl.mats.clay = (isl.mats.clay || 0) + 1;
    isl.mats.wood = (isl.mats.wood || 0) + 1;
    addBells(pick.price);
    bumpDaily("dig", 1);
    addPts(isNew ? 35 : 14);
    saveIsland();
    se(isNew ? "fanfare" : "spark");
    return { ok: true, item: pick, isNew: isNew, msg: "⛏️ 化石『" + pick.name + "（" + pick.era + "）』を発掘！" + (isNew ? "【新発見！】" : "") + " DIY素材もゲット！" };
  }

  function directDonateMuseum() {
    var added = 0;
    ["fish", "bug", "sea", "fossil", "art"].forEach(function (k) {
      Object.keys(isl.dex[k] || {}).forEach(function (id) {
        if (!isl.museum[k][id]) {
          isl.museum[k][id] = true;
          added++;
        }
      });
    });
    if (added > 0) {
      bumpDaily("donate", added);
      addPts(added * 25);
      addMiles(added * 80);
      addBells(added * 400);
      saveIsland();
      se("fanfare");
      return { ok: true, added: added, msg: "🏛️ ミント館長へ " + added + "件 を一括寄贈！学芸員奨励金 +" + (added * 400) + "ほしベル＆+" + (added * 25) + "pt！" };
    }
    return { ok: false, added: 0, msg: "新しく寄贈できる発見はまだありません。釣り・虫取り・素潜り・発掘・真贋鑑定を楽しもう！" };
  }

  function fetchIslandQuiz() {
    try {
      if (SL.DB && typeof SL.DB.generateQuiz === "function") {
        var unit = SL.DB.random ? SL.DB.random() : null;
        var q = SL.DB.generateQuiz(unit, "normal");
        if (q && q.prompt && Array.isArray(q.choices) && q.choices.length >= 2) {
          var ansIdx = typeof q.answerIdx === "number" ? q.answerIdx : (typeof q.correct === "number" ? q.correct : 0);
          return {
            q: "【" + ((unit && unit.subject) || "総合") + "】" + q.prompt,
            opts: q.choices.map(function (c) { return typeof c === "string" ? c : (c && c.text ? c.text : String(c)); }),
            ans: ansIdx,
            exp: q.explanation || q.hint || "学びの知恵が島を豊かにするよ！"
          };
        }
      }
    } catch (_) { void _; }
    return FALLBACK_QUIZZES[Math.floor(Math.random() * FALLBACK_QUIZZES.length)];
  }

  function warpToIslandZone(zoneId, container, isStandalone) {
    var z = ISLAND_ZONES.find(function (x) { return x.id === zoneId; }) || ISLAND_ZONES[0];
    ui.px = (z.x + 0.5) * TILE_SZ;
    ui.py = (z.y + 0.5) * TILE_SZ;
    ui.msg = z.icon + " 『" + z.name + "』へ移動しました！";
    if (container) renderInto(container, isStandalone);
    return z;
  }

  function triggerNearestAction(container, isStandalone) {
    var ft = getFacingTile();
    var tile = getTile(ft.tx, ft.ty);
    var res = null;
    if (ui.tool === "terra") {
      res = terraformTile(ft.tx, ft.ty, ui.terraMode);
    } else if (ui.tool === "rod") {
      res = catchFishAction();
    } else if (ui.tool === "net") {
      res = catchBugAction();
    } else if (ui.tool === "shovel") {
      res = directDigFossil();
    } else if (ui.tool === "water") {
      res = waterFlowerPlot(ft.tx, ft.ty);
    } else if (ui.tool === "dive") {
      res = diveSeaAction();
    } else {
      // 素手：近くの施設・住民・自然に応じてスマート実行
      var gx = Math.floor(ui.px / TILE_SZ), gy = Math.floor(ui.py / TILE_SZ);
      if (Math.hypot(gx - 46, gy - 40) <= 4.0) { ui.tab = "home"; ui.msg = "🏠 マイホームへ入りました！"; }
      else if (Math.hypot(gx - 98, gy - 32) <= 4.0) { ui.tab = "museum"; ui.msg = "🏛️ 星空ミュージアムへ入りました！"; }
      else if (Math.hypot(gx - 94, gy - 54) <= 4.0) { ui.tab = "marche"; ui.msg = "🌾 ほしぞら旬のマルシェ＆SDGs循環農園へ入りました！"; }
      else if (Math.hypot(gx - 28, gy - 24) <= 4.0) { ui.tab = "res"; ui.msg = "⛺ キャンプサイトを確認します！"; }
      else if (Math.hypot(gx - 72, gy - 24) <= 4.0) { ui.studyQuiz = fetchIslandQuiz(); ui.msg = "🗿 学びのクイズ石碑が光り輝いた！"; }
      else if (Math.hypot(gx - 72, gy - 82) <= 4.2) { ui.tab = "museum"; ui.msg = "⚓ 美術商ゴロウの船に到着！真贋を見抜こう！"; }
      else if (tile === "W") { res = catchFishAction(); }
      else {
        // 木の実・木材採取
        isl.mats.wood = (isl.mats.wood || 0) + 2;
        isl.mats.apple = (isl.mats.apple || 0) + 1;
        addBells(180);
        saveIsland();
        se("spark");
        res = { ok: true, msg: "🍎 周囲を探索して木材×2・リンゴ×1・180ほしベルを見つけた！" };
      }
    }
    if (res && res.msg) ui.msg = res.msg;
    if (container) renderInto(container, isStandalone);
    return res;
  }

  // ==========================================================================
  // Canvas リアルタイム島レンダリング
  // ==========================================================================
  function stopIslandAnim() {
    if (animRaf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(animRaf);
    animRaf = 0;
  }

  function drawWorld(canvas) {
    if (window.SL && window.SL.V18IslandSlowlife && window.SL.V18IslandSlowlife.syncCanvasSize) {
      window.SL.V18IslandSlowlife.syncCanvasSize(canvas);
    }
    _drawWorldInner(canvas);
    if (canvas && canvas.getContext) {
      var _mmCtx = canvas.getContext("2d");
      if (_mmCtx) {
        if (window.SL && window.SL.V18IslandSlowlife && window.SL.V18IslandSlowlife.drawOverlayFx) {
          window.SL.V18IslandSlowlife.drawOverlayFx(_mmCtx, canvas.width, canvas.height, getEnvironment(), Date.now() * 0.003, {
            px: ui.px / TILE_SZ, py: ui.py / TILE_SZ, viewMode: ui.viewMode, tool: ui.tool, dir: ui.facing || ui.dir || "down", zones: ISLAND_ZONES, mapW: GRID_W, mapH: GRID_H
          });
        }
        drawMiniMap(_mmCtx, canvas.width, canvas.height);
      }
    }
  }
  function _drawWorldInner(canvas) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var w = canvas.width, h = canvas.height;
    var env = getEnvironment();
    var tNow = Date.now() * 0.003;
    if (typeof ui._prevPx !== "number") { ui._prevPx = ui.px; ui._prevPy = ui.py; ui.walkPhase = 0; }
    var _mdx = ui.px - ui._prevPx, _mdy = ui.py - ui._prevPy;
    if (Math.abs(_mdx) > 0.15 || Math.abs(_mdy) > 0.15) {
      if (Math.abs(_mdx) >= Math.abs(_mdy)) ui.facing = _mdx < 0 ? "left" : "right";
      else ui.facing = _mdy < 0 ? "up" : "down";
      ui.walkPhase = (ui.walkPhase || 0) + (ui.dash ? 0.30 : 0.20);
    } else {
      ui.walkPhase = 0;
    }
    ui.dir = ui.facing || "down";
    ui._prevPx = ui.px; ui._prevPy = ui.py;

    // カメラ追従
    var targetX = Math.max(0, Math.min(WORLD_W - w, ui.px - w / 2));
    var targetY = Math.max(0, Math.min(WORLD_H - h, ui.py - h / 2));
    ui.camX += (targetX - ui.camX) * 0.22;
    ui.camY += (targetY - ui.camY) * 0.22;

    // 季節ごとの地形パレット
    var pal = {
      spring: { G: "#4ade80", C: "#22c55e", S: "#fde68a", W: "#0ea5e9", tree: "#f9a8d4" },
      summer: { G: "#22c55e", C: "#15803d", S: "#fcd34d", W: "#0284c7", tree: "#16a34a" },
      autumn: { G: "#ca8a04", C: "#a16207", S: "#fde68a", W: "#0369a1", tree: "#ea580c" },
      winter: { G: "#e2e8f0", C: "#cbd5e1", S: "#f1f5f9", W: "#1d4ed8", tree: "#93c5fd" }
    }[env.season] || { G: "#4ade80", C: "#22c55e", S: "#fde68a", W: "#0ea5e9", tree: "#16a34a" };

    ctx.clearRect(0, 0, w, h);
    if (ui.viewMode === "3d") {
      drawWorld3D(ctx, w, h, env, pal, tNow);
      return;
    }
    if (window.SL && window.SL.V18Island3D && window.SL.V18Island3D.renderCurved2D) {
      try {
        var _st2 = loadIsland();
        var _res2 = (ui.npcPos && ui.npcPos.length) ? ui.npcPos : (_st2.residents || []).map(function (rid, idx) {
          var r = RESIDENTS.find(function (x) { return x.id === rid; });
          return r ? { name: r.name, x: (11 + (idx * 5) % 14) * TILE_SZ + Math.sin(tNow * 0.7 + idx) * 20, y: (8 + (idx * 3) % 8) * TILE_SZ + Math.cos(tNow * 0.6 + idx) * 14, fur: r.color || "#fde68a", ear: "#a855f7", shirt: "#f472b6" } : null;
        }).filter(Boolean);
        var _fl2 = (_st2.flowerPlots || []).map(function (fp) { var fc = FLOWER_COLORS[fp.col] || FLOWER_COLORS.red; return { x: fp.x, y: fp.y, colHex: fc.hex, watered: !!fp.watered }; });
        var _op2 = (_st2.outdoorPlaced || []).map(function (op) { var f = findFurn(op.id); return f ? { x: op.x, y: op.y, icon: f.icon } : null; }).filter(Boolean);
        if (window.SL.V18Island3D.renderCurved2D(ctx, w, h, env, pal, tNow, {
          map: _st2 && _st2.tiles ? _st2.tiles : null, mapW: GRID_W, mapH: GRID_H, tileSz: TILE_SZ,
          camX: ui.camX, camY: ui.camY, px: ui.px, py: ui.py, dir: ui.facing || ui.dir || "down", walkPhase: ui.walkPhase || 0, dash: !!ui.dash,
          heroName: getIslandHeroName(), tool: ui.tool || "hand", facing: getFacingTile(),
          zones: ISLAND_ZONES, flowers: _fl2, outdoorPlaced: _op2, residents: _res2
        })) return;
      } catch (_e2d) { if (typeof console !== "undefined" && console.warn) console.warn("[Island2D fallback]", _e2d); }
    }
    ctx.save();
    ctx.translate(-Math.round(ui.camX), -Math.round(ui.camY));

    var startX = Math.max(0, Math.floor(ui.camX / TILE_SZ) - 1);
    var endX = Math.min(GRID_W - 1, Math.ceil((ui.camX + w) / TILE_SZ) + 1);
    var startY = Math.max(0, Math.floor(ui.camY / TILE_SZ) - 1);
    var endY = Math.min(GRID_H - 1, Math.ceil((ui.camY + h) / TILE_SZ) + 1);

    for (var ty = startY; ty <= endY; ty++) {
      for (var tx = startX; tx <= endX; tx++) {
        var ch = getTile(tx, ty);
        var x = tx * TILE_SZ, y = ty * TILE_SZ;
        if (ch === "W") {
          ctx.fillStyle = pal.W;
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          ctx.fillStyle = "rgba(255,255,255,0.20)";
          ctx.fillRect(x + 6 + Math.sin(tNow + tx + ty) * 4, y + 18, 16, 3);
        } else if (ch === "S") {
          ctx.fillStyle = pal.S;
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
        } else if (ch === "C") {
          ctx.fillStyle = pal.C;
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          ctx.strokeStyle = "rgba(15,23,42,0.35)";
          ctx.strokeRect(x + 1, y + 1, TILE_SZ - 2, TILE_SZ - 2);
        } else if (ch === "P") {
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          ctx.strokeStyle = "#cbd5e1";
          ctx.strokeRect(x + 3, y + 3, TILE_SZ - 6, TILE_SZ - 6);
        } else if (ch === "D") {
          ctx.fillStyle = "#b45309";
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
        } else if (ch === "K" || ch === "B") {
          ctx.fillStyle = ch === "B" ? "#92400e" : "#a16207";
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.fillRect(x, y + 10, TILE_SZ, 2);
          ctx.fillRect(x, y + 26, TILE_SZ, 2);
        } else if (ch === "R") {
          ctx.fillStyle = "#64748b";
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          ctx.fillStyle = "#e2e8f0";
          for (var st = 0; st < 4; st++) ctx.fillRect(x + 4, y + 4 + st * 10, TILE_SZ - 8, 4);
        } else {
          ctx.fillStyle = pal.G;
          ctx.fillRect(x, y, TILE_SZ, TILE_SZ);
          if ((tx + ty) % 3 === 0) {
            ctx.fillStyle = "rgba(255,255,255,0.12)";
            ctx.fillRect(x + 14, y + 18, 4, 4);
          }
        }
      }
    }

    // ランドマーク施設描画（144x96対応）
    var spots = [
      { x: 72,  y: 48, icon: "🏢", label: "案内所",       col: "#1e3a8a" },
      { x: 46,  y: 40, icon: "🏠", label: "マイホーム",   col: "#b91c1c" },
      { x: 98,  y: 32, icon: "🏛️", label: "博物館",       col: "#0f766e" },
      { x: 94,  y: 54, icon: "🌾", label: "旬マルシェ",   col: "#b45309" },
      { x: 28,  y: 24, icon: "⛺", label: "キャンプ場",   col: "#15803d" },
      { x: 72,  y: 24, icon: "🗿", label: "クイズ石碑",   col: "#4338ca" },
      { x: 72,  y: 82, icon: "⛵", label: "美術商ゴロウ", col: "#7c2d12" },
      { x: 56,  y: 64, icon: "🌷", label: "花交配農園",   col: "#be185d" },
      { x: 118, y: 22, icon: "⛰️", label: "星見の高台",   col: "#475569" }
    ];
    ctx.textAlign = "center";
    spots.forEach(function (sp) {
      var bx = sp.x * TILE_SZ + TILE_SZ / 2, by = sp.y * TILE_SZ + TILE_SZ / 2;
      ctx.fillStyle = sp.col;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - 30, by - 26, 60, 44, 10) : ctx.fillRect(bx - 30, by - 26, 60, 44); ctx.fill();
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = "22px sans-serif"; ctx.fillText(sp.icon, bx, by + 2);
      ctx.font = "bold 10px sans-serif"; ctx.fillStyle = "#fef9c3"; ctx.fillText(sp.label, bx, by + 28);
    });

    // 花壇プロット描画
    (isl.flowerPlots || []).forEach(function (fp) {
      var fx = fp.x * TILE_SZ + TILE_SZ / 2, fy = fp.y * TILE_SZ + TILE_SZ / 2;
      var fc = FLOWER_COLORS[fp.col] || FLOWER_COLORS.red;
      ctx.fillStyle = fc.hex;
      ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = fp.watered ? "#38bdf8" : "#0f172a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = "12px sans-serif"; ctx.fillStyle = "#fff";
      var spObj = FLOWER_SPECIES.find(function (s) { return s.id === fp.sp; }) || FLOWER_SPECIES[0];
      ctx.fillText(spObj.icon, fx, fy + 4);
    });

    // 屋外配置家具描画
    (isl.outdoorPlaced || []).forEach(function (op) {
      var f = findFurn(op.id);
      if (!f) return;
      var fx = op.x * TILE_SZ + TILE_SZ / 2, fy = op.y * TILE_SZ + TILE_SZ / 2;
      ctx.fillStyle = "rgba(15,23,42,0.55)";
      ctx.beginPath(); ctx.arc(fx, fy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.font = "20px sans-serif"; ctx.fillText(f.icon, fx, fy + 7);
    });

    // 移住住民を島内散歩させる
    (isl.residents || []).forEach(function (rid, idx) {
      var r = RESIDENTS.find(function (x) { return x.id === rid; });
      if (!r) return;
      var rx = (56 + (idx * 7) % 36) * TILE_SZ + Math.sin(tNow * 0.7 + idx * 1.7) * 26;
      var ry = (38 + (idx * 5) % 24) * TILE_SZ + Math.cos(tNow * 0.6 + idx) * 18;
      ctx.fillStyle = r.color || "#fde68a";
      ctx.beginPath(); ctx.arc(rx, ry, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = "17px sans-serif"; ctx.fillText(r.icon, rx, ry + 6);
      ctx.font = "bold 10px sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(r.name, rx, ry + 24);
    });

    // 島クリエイト時のターゲット枠プレビュー
    var ft = getFacingTile();
    ctx.strokeStyle = ui.tool === "terra" ? "#facc15" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = ui.tool === "terra" ? 3 : 1.5;
    ctx.strokeRect(ft.tx * TILE_SZ + 2, ft.ty * TILE_SZ + 2, TILE_SZ - 4, TILE_SZ - 4);

    // プレイヤーアバター描画
    var outf = findOutfit(isl.outfit);
    ctx.fillStyle = outf.color || "#38bdf8";
    ctx.beginPath(); ctx.arc(ui.px, ui.py, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = "18px sans-serif"; ctx.fillText("🧑‍🌾", ui.px, ui.py + 6);
    ctx.restore();

    // 時刻オーバーレイ（朝/夕/夜）＆天候（雨/流星群）
    if (env.time === "morning") {
      ctx.fillStyle = "rgba(253, 224, 71, 0.10)"; ctx.fillRect(0, 0, w, h);
    } else if (env.time === "evening") {
      ctx.fillStyle = "rgba(234, 88, 12, 0.22)"; ctx.fillRect(0, 0, w, h);
    } else if (env.time === "night") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.42)"; ctx.fillRect(0, 0, w, h);
    }
    if (env.weather === "rain") {
      ctx.strokeStyle = "rgba(186, 230, 253, 0.55)"; ctx.lineWidth = 1.5;
      for (var ri = 0; ri < 28; ri++) {
        var rx2 = ((ri * 67 + Date.now() * 0.22) % w);
        var ry2 = ((ri * 53 + Date.now() * 0.55) % h);
        ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 4, ry2 + 12); ctx.stroke();
      }
    } else if (env.weather === "meteor") {
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
      var mx = (Date.now() * 0.35) % (w + 160) - 80;
      ctx.beginPath(); ctx.moveTo(mx, 20); ctx.lineTo(mx - 42, 46); ctx.stroke();
    }
  }

  function drawMiniMap(ctx, w, h) {
    var mw = 112, mh = 76;
    var mx = w - mw - 10, my = 10;
    ctx.save();
    ctx.fillStyle = "rgba(2,6,23,0.78)";
    ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 18);
    ctx.strokeStyle = "rgba(56,189,248,0.75)";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(mx - 3, my - 3, mw + 6, mh + 18);
    var stepX = 3, stepY = 3;
    for (var ty = 0; ty < GRID_H; ty += stepY) {
      for (var tx = 0; tx < GRID_W; tx += stepX) {
        var ch = getTile(tx, ty);
        ctx.fillStyle = ch === "W" ? "#0284c7" : (ch === "S" ? "#fde68a" : (ch === "C" ? "#15803d" : (ch === "P" || ch === "D" ? "#94a3b8" : "#22c55e")));
        ctx.fillRect(mx + Math.floor((tx / GRID_W) * mw), my + Math.floor((ty / GRID_H) * mh), 3, 3);
      }
    }
    var ptx = ui.px / TILE_SZ, pty = ui.py / TILE_SZ;
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(mx + (ptx / GRID_W) * mw, my + (pty / GRID_H) * mh, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 9px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(GRID_W + "x" + GRID_H + " (" + Math.floor(ptx) + "," + Math.floor(pty) + ")", mx + mw / 2, my + mh + 11);
    ctx.restore();
  }

  function drawWorld3D(ctx, w, h, env, pal, tNow) {
    if (window.SL && window.SL.V18Island3D && window.SL.V18Island3D.renderPro3D) {
      try {
        var st3 = loadIsland();
        var _p3dState = {
          map: st3 && st3.tiles ? st3.tiles : null,
          mapW: GRID_W,
          mapH: GRID_H,
          px: ui.px / TILE_SZ,
          py: ui.py / TILE_SZ,
          camYaw: ui.camYaw || 0,
          dir: ui.facing || ui.dir || "down",
          walkPhase: ui.walkPhase || 0,
          dash: !!ui.dash,
          zones: ISLAND_ZONES,
          residents: (ui.npcPos || []).map(function (n) { return { name: n.name, x: n.x / TILE_SZ, y: n.y / TILE_SZ, fur: n.fur, ear: n.ear, shirt: n.shirt }; }),
          flowers: (st3 && st3.flowerPlots) ? st3.flowerPlots : [],
          heroName: getIslandHeroName(),
          tool: ui.tool || "hand"
        };
        if (window.SL.V18Island3D.renderPro3D(ctx, w, h, env, pal, tNow, _p3dState)) return;
      } catch (_e3d) {
        if (typeof console !== "undefined" && console.warn) console.warn("[Island3D fallback]", _e3d);
      }
    }
    var horizon = Math.round(h * 0.34);
    var skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
    if (env.time === "night") { skyGrad.addColorStop(0, "#020617"); skyGrad.addColorStop(1, "#1e1b4b"); }
    else if (env.time === "evening") { skyGrad.addColorStop(0, "#312e81"); skyGrad.addColorStop(1, "#f97316"); }
    else if (env.time === "morning") { skyGrad.addColorStop(0, "#0284c7"); skyGrad.addColorStop(1, "#bae6fd"); }
    else { skyGrad.addColorStop(0, "#0369a1"); skyGrad.addColorStop(1, "#7dd3fc"); }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizon);

    ctx.fillStyle = env.time === "night" ? "#fef08a" : "#fde047";
    ctx.beginPath();
    ctx.arc(w * 0.22, horizon * 0.42, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.W;
    ctx.fillRect(0, horizon, w, h - horizon);

    var ptx = ui.px / TILE_SZ, pty = ui.py / TILE_SZ;
    var yaw = ui.camYaw || 0;
    var cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    var focal = w * 0.56;
    var camH = 5.4;

    function proj(wx, wy, wz) {
      var rx = wx - ptx, ry = wy - pty;
      var cx = rx * cosY - ry * sinY;
      var cz = rx * sinY + ry * cosY + 7.2;
      if (cz <= 0.6) return null;
      var sx = w * 0.5 + (cx * focal) / cz;
      var sy = horizon + ((camH - wz) * focal) / cz;
      return { x: sx, y: sy, z: cz, sc: focal / cz };
    }

    var spots3 = [
      { x: 18, y: 12, icon: "🏢", label: "案内所",     col: "#1e3a8a" },
      { x: 11, y: 10, icon: "🏠", label: "マイホーム", col: "#b91c1c" },
      { x: 26, y: 8,  icon: "🏛️", label: "博物館",     col: "#0f766e" },
      { x: 24, y: 14, icon: "🌾", label: "旬マルシェ", col: "#b45309" },
      { x: 7,  y: 6,  icon: "⛺", label: "キャンプ場", col: "#15803d" },
      { x: 18, y: 6,  icon: "🗿", label: "クイズ石碑", col: "#4338ca" },
      { x: 18, y: 20, icon: "⛵", label: "美術商",     col: "#7c2d12" },
      { x: 14, y: 16, icon: "🌷", label: "花農園",     col: "#be185d" },
      { x: 29, y: 5,  icon: "⛰️", label: "星見高台",   col: "#475569" }
    ];

    var rng = 12;
    var cells = [];
    for (var dy = -rng; dy <= rng; dy++) {
      for (var dx = -rng; dx <= rng; dx++) {
        var tx = Math.floor(ptx) + dx, ty = Math.floor(pty) + dy;
        if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) continue;
        var p = proj(tx + 0.5, ty + 0.5, 0);
        if (!p || p.z > 22) continue;
        cells.push({ tx: tx, ty: ty, z: p.z });
      }
    }
    cells.sort(function (a, b) { return b.z - a.z; });

    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var ch = getTile(c.tx, c.ty);
      var elev = ch === "C" ? 0.65 : (ch === "R" ? 0.32 : (ch === "W" ? -0.15 : 0));
      var p1 = proj(c.tx, c.ty, elev), p2 = proj(c.tx + 1, c.ty, elev);
      var p3 = proj(c.tx + 1, c.ty + 1, elev), p4 = proj(c.tx, c.ty + 1, elev);
      if (!p1 || !p2 || !p3 || !p4) continue;
      ctx.fillStyle = ch === "W" ? pal.W : (ch === "S" ? pal.S : (ch === "C" ? pal.C : (ch === "P" ? "#94a3b8" : (ch === "D" ? "#b45309" : (ch === "B" || ch === "K" ? "#92400e" : (ch === "R" ? "#64748b" : pal.G))))));
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
      if (ch === "C") {
        ctx.strokeStyle = "rgba(15,23,42,0.32)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (ch === "G" && ((c.tx * 17 + c.ty * 31) % 23 === 0)) {
        var pt = proj(c.tx + 0.5, c.ty + 0.5, elev);
        if (pt && pt.z < 18) {
          var tr = Math.max(4, pt.sc * 0.28);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(pt.x - tr * 0.22, pt.y - tr * 1.4, tr * 0.44, tr * 1.4);
          ctx.fillStyle = pal.tree;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y - tr * 1.7, tr * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    for (var si = 0; si < spots3.length; si++) {
      var sp = spots3[si];
      var pb = proj(sp.x + 0.5, sp.y + 0.5, 0);
      if (!pb || pb.z > 24) continue;
      var bw = Math.max(18, pb.sc * 1.15), bh = Math.max(16, pb.sc * 0.95);
      ctx.fillStyle = sp.col;
      ctx.fillRect(pb.x - bw / 2, pb.y - bh, bw, bh);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(pb.x - bw * 0.62, pb.y - bh);
      ctx.lineTo(pb.x, pb.y - bh * 1.45);
      ctx.lineTo(pb.x + bw * 0.62, pb.y - bh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold " + Math.max(10, Math.min(18, Math.round(pb.sc * 0.36))) + "px system-ui,sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(sp.icon + " " + sp.label, pb.x, pb.y - bh * 1.52);
    }

    var pp = proj(ptx, pty, 0);
    if (pp) {
      var pr = Math.max(10, pp.sc * 0.28);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.ellipse(pp.x, pp.y, pr * 0.9, pr * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(pp.x, pp.y - pr * 1.1, pr * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath(); ctx.arc(pp.x, pp.y - pr * 2.1, pr * 0.56, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "rgba(2,6,23,0.68)";
    ctx.fillRect(10, 10, 188, 24);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 11px system-ui,sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🌐 3D視点（Q/E回転）", 16, 26);
  }

  function stepMovement() {
    if (ui.viewMode === "3d") {
      if (islandKeys.KeyQ) ui.camYaw -= 0.045;
      if (islandKeys.KeyE) ui.camYaw += 0.045;
    }
    var dx = 0, dy = 0;
    if (islandKeys.ArrowLeft || islandKeys.KeyA) dx -= 1;
    if (islandKeys.ArrowRight || islandKeys.KeyD) dx += 1;
    if (islandKeys.ArrowUp || islandKeys.KeyW) dy -= 1;
    if (islandKeys.ArrowDown || islandKeys.KeyS) dy += 1;
    if (dx === 0 && dy === 0) return;
    if (Math.abs(dx) >= Math.abs(dy)) ui.facing = dx < 0 ? "left" : "right";
    else ui.facing = dy < 0 ? "up" : "down";
    var spd = 4.2;
    var nx = Math.max(TILE_SZ * 2, Math.min(WORLD_W - TILE_SZ * 2, ui.px + dx * (ui.dash ? spd * 1.9 : spd)));
    var ny = Math.max(TILE_SZ * 2, Math.min(WORLD_H - TILE_SZ * 2, ui.py + dy * (ui.dash ? spd * 1.9 : spd)));
    var nt = getTile(Math.floor(nx / TILE_SZ), Math.floor(ny / TILE_SZ));
    if (WALKABLE_TILES[nt] || ui.tool === "dive") {
      ui.px = nx; ui.py = ny;
    }
  }

  function startCanvasLoop(canvas) {
    stopIslandAnim();
    if (!canvas || typeof requestAnimationFrame !== "function") {
      drawWorld(canvas);
      return;
    }
    var loop = function () {
      if (!canvas.isConnected) { stopIslandAnim(); return; }
      stepMovement();
      drawWorld(canvas);
      animRaf = requestAnimationFrame(loop);
    };
    animRaf = requestAnimationFrame(loop);
  }

  // ==========================================================================
  // UIスタイル & 画面レンダリング
  // ==========================================================================
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v16-isl-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(2,6,23,.86);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;}",
      ".v16-isl-shell{width:min(1040px,98vw);max-height:95vh;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#0f172a,#1e293b);color:#f8fafc;border:2px solid #34d399;box-shadow:0 20px 52px rgba(0,0,0,.72);}",
      ".v16-isl-hd{padding:9px 14px;background:rgba(6,78,59,.92);border-bottom:1px solid rgba(52,211,153,.4);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;}",
      ".v16-isl-tabs{display:flex;flex-wrap:wrap;gap:5px;padding:7px 10px;background:rgba(15,23,42,.88);border-bottom:1px solid rgba(148,163,184,.25);}",
      ".v16-isl-tab{padding:5px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v16-isl-tab.active{background:linear-gradient(135deg,#059669,#10b981);color:#022c22;border-color:#a7f3d0;}",
      ".v16-isl-body{padding:10px 12px 76px;overflow-y:auto;overflow-x:hidden;flex:1;box-sizing:border-box;}",
      ".v16-isl-card{background:rgba(15,23,42,.78);border:1px solid rgba(148,163,184,.3);border-radius:12px;padding:10px 12px;margin-bottom:9px;}",
      ".v16-isl-btn{padding:6px 11px;border-radius:8px;border:1px solid #34d399;background:linear-gradient(135deg,#047857,#059669);color:#fff;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v16-isl-btn.sec{background:#1e293b;border-color:#64748b;color:#e2e8f0;}",
      ".v16-isl-btn.gold{background:linear-gradient(135deg,#b45309,#d97706);border-color:#fde047;color:#fff;}",
      ".v16-isl-btn:disabled{opacity:.45;cursor:not-allowed;}",
      ".v16-isl-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(16,185,129,.18);border:1px solid rgba(52,211,153,.45);color:#a7f3d0;}",
      ".v16-isl-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;}",
      ".v16-isl-grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function renderTurnipSvg() { return ""; }

  function _txt(v) {
    var str = String(v == null ? "" : v);
    if (typeof document.createTextNode === "function") return document.createTextNode(str);
    var sp = document.createElement("span");
    sp.textContent = str;
    return sp;
  }
  function _el(tag, cls, text, attrs) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
        if (k === "style") el.style.cssText = attrs[k];
        else if (k === "id") el.id = attrs[k];
        else if (k === "type") el.type = attrs[k];
        else if (k === "value") el.value = attrs[k];
        else if (k === "title") el.title = attrs[k];
        else if (k === "width") el.width = attrs[k];
        else if (k === "height") el.height = attrs[k];
        else if (k === "disabled") { el.disabled = !!attrs[k]; if (attrs[k]) el.setAttribute("disabled", ""); }
        else if (k === "selected") { el.selected = !!attrs[k]; if (attrs[k]) el.setAttribute("selected", ""); }
        else el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }
  function _svgEl(tag, attrs, text) {
    var SVG_NS = "http://www.w3.org/2000/svg";
    var el = typeof document.createElementNS === "function" ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
        el.setAttribute(k, String(attrs[k]));
      }
    }
    if (text != null) el.textContent = String(text);
    return el;
  }
  function _clear(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }

  function renderInto(container, isStandalone) {
    if (!container) return;
    loadIsland();
    ensureStyles();
    stopIslandAnim();

    var env = getEnvironment();
    var rank = calcIslandRank();
    var dex = getDexSummary();
    var rm = evaluateRoom();
    var homeSt = HOME_STAGES[Math.min(HOME_STAGES.length - 1, isl.homeLv || 0)];

    var tabs = [
      { id: "out",    label: "🗺️ 島・島クリエイト" },
      { id: "home",   label: "🏠 マイホーム(Lv" + isl.homeLv + ")" },
      { id: "marche", label: "🌾 旬のマルシェ＆農園" },
      { id: "museum", label: "🏛️ 博物館＆真贋(" + dex.totalPct + "%)" },
      { id: "craft",  label: "🌱 花交配・料理・DIY" },
      { id: "res",    label: "🐾 住民＆キャンプ(" + isl.residents.length + "/12)" },
      { id: "life",   label: "🏅 島評価・マイル・着替" }
    ];

    var bodyWrap = _el("div", "v16-isl-body");

    // --- TAB 1: 島を歩く・島クリエイト ---
    if (ui.tab === "out") {
      var tools = [
        { id: "hand",   lbl: "🖐️ 素手" },
        { id: "rod",    lbl: "🎣 つりざお" },
        { id: "net",    lbl: "🦋 あみ" },
        { id: "shovel", lbl: "⛏️ スコップ" },
        { id: "water",  lbl: "🚿 ジョウロ" },
        { id: "dive",   lbl: "🤿 素潜り" },
        { id: "terra",  lbl: "👷 島クリエイト" }
      ];
      if (ui.studyQuiz) {
        var qCard = _el("div", "v16-isl-card", null, { style: "border-color:#facc15;background:rgba(30,58,138,0.5);" });
        qCard.appendChild(_el("div", "", "🗿 学びのクイズ石碑（正解で奨励金+600ほしベル＆レア率UP＆流星チャンス！）", { style: "font-weight:900;color:#fef08a;margin-bottom:6px;" }));
        qCard.appendChild(_el("div", "", ui.studyQuiz.q, { style: "font-size:13.5px;margin-bottom:8px;" }));
        var qGrid = _el("div", "v16-isl-grid2");
        ui.studyQuiz.opts.forEach(function (op, i) {
          qGrid.appendChild(_el("button", "v16-isl-btn sec", op, { type: "button", "data-sqa": i }));
        });
        qCard.appendChild(qGrid);
        bodyWrap.appendChild(qCard);
      }

      var oCard = _el("div", "v16-isl-card");
      var topBar = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;" });
      var tbLeft = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;align-items:center;" });
      tbLeft.appendChild(_el("span", "v16-isl-pill", env.label));
      var tSel = _el("select", "", null, { id: "v16-ex-time", style: "background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;" });
      [["auto","時刻:実時間"],["morning","朝"],["day","昼"],["evening","夕方"],["night","夜"]].forEach(function (p) {
        tSel.appendChild(_el("option", "", p[1], { value: p[0], selected: isl.envOverride.time === p[0] }));
      });
      tSel.value = isl.envOverride.time;
      tbLeft.appendChild(tSel);
      var sSel = _el("select", "", null, { id: "v16-ex-season", style: "background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:2px 6px;font-size:11px;" });
      [["auto","季節:実季節"],["spring","🌸春"],["summer","🌻夏"],["autumn","🍁秋"],["winter","❄️冬"]].forEach(function (p) {
        sSel.appendChild(_el("option", "", p[1], { value: p[0], selected: isl.envOverride.season === p[0] }));
      });
      sSel.value = isl.envOverride.season;
      tbLeft.appendChild(sSel);
      topBar.appendChild(tbLeft);

      var tbRight = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;align-items:center;" });
      tbRight.appendChild(_el("button", "v16-isl-btn sec", "✏️ " + getIslandHeroName() + "（名前変更）", { type: "button", id: "v16-ex-rename", title: "主人公の名前を変更します" }));
      tbRight.appendChild(_el("button", "v16-isl-btn sec", ui.viewMode === "3d" ? "🌐 3D視点中（2Dへ切替）" : "🗺️ 2D視点中（3Dへ切替）", { type: "button", id: "v16-ex-view3d" }));
      if (ui.viewMode === "3d") {
        tbRight.appendChild(_el("button", "v16-isl-btn sec", "⟲ 左回転(Q)", { type: "button", id: "v16-ex-rotl" }));
        tbRight.appendChild(_el("button", "v16-isl-btn sec", "⟳ 右回転(E)", { type: "button", id: "v16-ex-rotr" }));
      }
      tbRight.appendChild(_el("button", "v16-isl-btn sec", ui.dash ? "🏃 ダッシュON" : "🚶 通常歩行", { type: "button", id: "v16-ex-dash" }));
      tbRight.appendChild(_el("button", "v16-isl-btn gold", "🌅 次の日へ進める（交配・農園・収穫）", { type: "button", id: "v16-ex-nextday" }));
      topBar.appendChild(tbRight);
      oCard.appendChild(topBar);

      var toolRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;" });
      tools.forEach(function (t) {
        toolRow.appendChild(_el("button", "v16-isl-tab " + (ui.tool === t.id ? "active" : ""), t.lbl, { type: "button", style: "font-size:11.5px;padding:4px 8px;", "data-tool": t.id }));
      });
      oCard.appendChild(toolRow);

      if (ui.tool === "terra") {
        var tModes = [
          { id: "P", l: "石畳" }, { id: "D", l: "土道" }, { id: "K", l: "ウッド" },
          { id: "W", l: "川を掘る" }, { id: "G", l: "埋立/草原" }, { id: "C", l: "崖を盛る" },
          { id: "B", l: "橋(800)" }, { id: "R", l: "坂(800)" }, { id: "F", l: "家具設置/回収" }
        ];
        var ownedOut = CATALOG.filter(function (c) { return (c.area === "out" || c.area === "both") && (isl.owned[c.id] || 0) > 0; });
        var terraBar = _el("div", "", null, { style: "margin-top:6px;padding:7px;border-radius:9px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.45);display:flex;flex-wrap:wrap;gap:5px;align-items:center;" });
        terraBar.appendChild(_el("strong", "", "工事モード：", { style: "font-size:11.5px;color:#fde047;" }));
        tModes.forEach(function (m) {
          terraBar.appendChild(_el("button", "v16-isl-tab " + (ui.terraMode === m.id ? "active" : ""), m.l, { type: "button", style: "font-size:11px;padding:3px 7px;", "data-tm": m.id }));
        });
        if (ui.terraMode === "F") {
          var fSel = _el("select", "", null, { id: "v16-ex-furn-sel", style: "background:#0f172a;color:#f8fafc;border:1px solid #64748b;border-radius:6px;padding:3px 6px;font-size:11.5px;" });
          if (ownedOut.length) {
            ownedOut.forEach(function (c) {
              fSel.appendChild(_el("option", "", c.icon + " " + c.name + " (在庫" + isl.owned[c.id] + ")", { value: c.id, selected: ui.selFurn === c.id }));
            });
            if (ui.selFurn) fSel.value = ui.selFurn;
          } else {
            fSel.appendChild(_el("option", "", "屋外家具なし（商店/DIYで入手）", { value: "" }));
          }
          terraBar.appendChild(fSel);
        }
        oCard.appendChild(terraBar);
      }

      var mainFlex = _el("div", "", null, { style: "margin-top:8px;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;" });
      mainFlex.appendChild(_el("canvas", "", null, { id: "v16-ex-canvas", width: 660, height: 330, style: "flex:1 1 520px;width:100%;max-width:660px;min-width:260px;height:auto;border-radius:10px;border:2px solid #38bdf8;background:#0284c7;cursor:pointer;touch-action:none;box-sizing:border-box;" }));
      var ctrlCol = _el("div", "", null, { style: "flex:1 1 240px;min-width:0;max-width:100%;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;" });
      ctrlCol.appendChild(_el("button", "v16-isl-btn", "✨ 目の前にアクション（Space / タップ）", { type: "button", id: "v16-ex-act", style: "font-size:13.5px;padding:9px;" }));
      var padGrid = _el("div", "", null, { style: "display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:150px;margin:0 auto;" });
      padGrid.appendChild(_el("div"));
      padGrid.appendChild(_el("button", "v16-isl-btn sec", "▲", { type: "button", "data-mv": "up" }));
      padGrid.appendChild(_el("div"));
      padGrid.appendChild(_el("button", "v16-isl-btn sec", "◀", { type: "button", "data-mv": "left" }));
      padGrid.appendChild(_el("button", "v16-isl-btn sec", "▼", { type: "button", "data-mv": "down" }));
      padGrid.appendChild(_el("button", "v16-isl-btn sec", "▶", { type: "button", "data-mv": "right" }));
      ctrlCol.appendChild(padGrid);
      ctrlCol.appendChild(_el("div", "", "🧭 エリアへクイック移動：", { style: "font-size:11px;color:#93c5fd;font-weight:700;" }));
      var zRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:4px;" });
      ISLAND_ZONES.forEach(function (z) {
        zRow.appendChild(_el("button", "v16-isl-btn sec", z.icon + " " + z.name, { type: "button", style: "font-size:11px;padding:3px 7px;", "data-wz": z.id }));
      });
      ctrlCol.appendChild(zRow);
      mainFlex.appendChild(ctrlCol);
      oCard.appendChild(mainFlex);
      bodyWrap.appendChild(oCard);
    }

    // --- TAB 2: マイホーム増築・ローン・部屋評価 ---
    else if (ui.tab === "home") {
      var remainLoan = Math.max(0, homeSt.loan - (isl.homeLoanPaid || 0));
      var pctLoan = homeSt.loan > 0 ? Math.min(100, Math.round(((isl.homeLoanPaid || 0) / homeSt.loan) * 100)) : 100;
      var roomCatalog = CATALOG.filter(function (c) { return c.area === "room" || c.area === "both"; });
      var ownedRoom = roomCatalog.filter(function (c) { return (isl.owned[c.id] || 0) > 0; });

      var g2 = _el("div", "v16-isl-grid2");
      var hCard = _el("div", "v16-isl-card");
      hCard.appendChild(_el("strong", "", "🏠 マイホーム段階：Lv." + isl.homeLv + "『" + homeSt.name + "』", { style: "color:#fde047;" }));
      hCard.appendChild(_el("div", "", homeSt.desc + "（家具枠 " + homeSt.slots + "／部屋数 " + homeSt.rooms + "）", { style: "font-size:12px;color:#cbd5e1;margin:4px 0;" }));
      if (homeSt.loan > 0) {
        var loanDiv = _el("div", "", null, { style: "font-size:12.5px;margin:6px 0;" });
        loanDiv.appendChild(_txt("増築ローン残高："));
        loanDiv.appendChild(_el("strong", "", remainLoan.toLocaleString() + " ほしベル", { style: "color:#fca5a5;" }));
        loanDiv.appendChild(_txt("（" + pctLoan + "%完済）"));
        hCard.appendChild(loanDiv);
        var lBar = _el("div", "", null, { style: "height:8px;background:#334155;border-radius:999px;overflow:hidden;margin-bottom:8px;" });
        lBar.appendChild(_el("div", "", null, { style: "height:100%;width:" + pctLoan + "%;background:linear-gradient(90deg,#38bdf8,#4ade80);" }));
        hCard.appendChild(lBar);
        var payRow = _el("div", "", null, { style: "display:flex;gap:6px;flex-wrap:wrap;" });
        payRow.appendChild(_el("button", "v16-isl-btn", "💰 1,000返済", { type: "button", "data-pay": "1000" }));
        payRow.appendChild(_el("button", "v16-isl-btn", "💰 5,000返済", { type: "button", "data-pay": "5000" }));
        payRow.appendChild(_el("button", "v16-isl-btn gold", "✨ まとめて返済", { type: "button", "data-pay": "all" }));
        hCard.appendChild(payRow);
      } else {
        hCard.appendChild(_el("div", "", "👑 全ローン完済！最高ランクのマイホームです！", { style: "color:#4ade80;font-weight:900;margin-top:6px;" }));
      }
      g2.appendChild(hCard);

      var rCard = _el("div", "v16-isl-card");
      rCard.appendChild(_el("strong", "", "🏅 ルームコーデ評価：ランク " + rm.grade + "（" + rm.score.toLocaleString() + "点）", { style: "color:#7dd3fc;" }));
      rCard.appendChild(_el("div", "", "配置数 " + rm.placedCount + " ／ テーマ一致ボーナス +" + rm.themeBonus + " ／ 学習家具ボーナス +" + rm.studyBonusScore, { style: "font-size:12px;color:#cbd5e1;margin-top:4px;" }));
      rCard.appendChild(_el("div", "", "🎨 壁紙＆床テーマ：", { style: "font-size:11.5px;color:#93c5fd;margin-top:6px;" }));
      var thRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;" });
      ROOM_THEMES.forEach(function (th) {
        var own = !!isl.ownedRoomThemes[th.id];
        thRow.appendChild(_el("button", "v16-isl-tab " + (isl.roomTheme === th.id ? "active" : ""), th.name + (own ? "" : " (" + th.cost + ")"), { type: "button", style: "font-size:11px;padding:3px 8px;", "data-rth": th.id }));
      });
      rCard.appendChild(thRow);
      g2.appendChild(rCard);
      bodyWrap.appendChild(g2);

      var layCard = _el("div", "v16-isl-card");
      var layHead = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;" });
      layHead.appendChild(_el("strong", "", "🛋️ お部屋レイアウト（マスをタップで設置／回収）"));
      var rfSel = _el("select", "", null, { id: "v16-ex-rfurn", style: "background:#0f172a;color:#f8fafc;border:1px solid #64748b;border-radius:6px;padding:4px 8px;font-size:12px;" });
      if (ownedRoom.length) {
        ownedRoom.forEach(function (c) {
          rfSel.appendChild(_el("option", "", c.icon + " " + c.name + " [" + c.theme + "] (在庫" + isl.owned[c.id] + ")", { value: c.id, selected: ui.selRoomFurn === c.id }));
        });
        if (ui.selRoomFurn) rfSel.value = ui.selRoomFurn;
      } else {
        rfSel.appendChild(_el("option", "", "室内家具在庫なし（下の商店で購入）", { value: "" }));
      }
      layHead.appendChild(rfSel);
      layCard.appendChild(layHead);
      var slotsGrid = _el("div", "", null, { style: "display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:8px;" });
      for (var sl = 0; sl < homeSt.slots; sl++) {
        var pl = (isl.roomPlaced || []).find(function (p) { return p.slot === sl; });
        var fu = pl ? findFurn(pl.id) : null;
        slotsGrid.appendChild(_el("button", "", fu ? fu.icon : "＋", {
          type: "button",
          "data-rslot": sl,
          title: fu ? fu.name : "空きスロット",
          style: "min-height:48px;border-radius:8px;border:1.5px solid " + (fu ? "#34d399" : "#475569") + ";background:" + (fu ? "rgba(16,185,129,0.22)" : "rgba(15,23,42,0.7)") + ";color:#fff;font-size:18px;cursor:pointer;"
        }));
      }
      layCard.appendChild(slotsGrid);
      bodyWrap.appendChild(layCard);

      var shopCard = _el("div", "v16-isl-card");
      shopCard.appendChild(_el("strong", "", "🏪 家具カタログショップ（ほしベルで購入）", { style: "color:#fde047;" }));
      var shopGrid = _el("div", "v16-isl-grid3", null, { style: "margin-top:7px;" });
      CATALOG.filter(function (c) { return !c.diyOnly && c.cost > 0; }).forEach(function (c) {
        var box = _el("div", "", null, { style: "padding:7px;border-radius:9px;background:rgba(30,41,59,0.85);border:1px solid #475569;display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        var info = _el("div", "", null, { style: "font-size:12px;" });
        info.appendChild(_el("strong", "", c.icon + " " + c.name));
        info.appendChild(_el("div", "", "テーマ:" + c.theme + (c.studyBonus ? " 学習+" + c.studyBonus + "%" : ""), { style: "font-size:10.5px;color:#93c5fd;" }));
        box.appendChild(info);
        box.appendChild(_el("button", "v16-isl-btn", String(c.cost), { type: "button", style: "font-size:11px;padding:4px 7px;", "data-buyf": c.id }));
        shopGrid.appendChild(box);
      });
      shopCard.appendChild(shopGrid);
      bodyWrap.appendChild(shopCard);
    }

    // --- TAB 3: ほしぞら旬のマルシェ＆SDGs循環農園 ---
    else if (ui.tab === "marche" || ui.tab === "turnip") {
      var mc = isl.marche || generateMarcheWeek(env.season, isl.weather);
      isl.marche = mc;
      var curSlot = mc.forecast[Math.min(6, mc.dayIdx || 0)] || { day: "月", weather: env.weather, demandIndex: 100 };
      var svgPts = mc.forecast.map(function (f, i) {
        var x = 44 + i * 58;
        var y = 112 - Math.round(((f.demandIndex - 70) / 80) * 78);
        return { x: x, y: Math.max(24, Math.min(112, y)), f: f, i: i };
      });
      var poly = svgPts.map(function (p) { return p.x + "," + p.y; }).join(" ");
      var mSvg = _svgEl("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 430 138", style: "width:100%;max-width:460px;height:auto;background:#0b1325;border-radius:10px;border:1px solid #334155;" });
      mSvg.appendChild(_svgEl("text", { x: 215, y: 17, fill: "#fde047", "font-size": "11.5", "font-weight": "800", "text-anchor": "middle" }, "📊 7日間の需要予測グラフ（季節×天候で旬の人気が変動）"));
      mSvg.appendChild(_svgEl("line", { x1: 34, y1: 112, x2: 404, y2: 112, stroke: "#475569", "stroke-width": "1.2" }));
      mSvg.appendChild(_svgEl("polyline", { points: poly, fill: "none", stroke: "#34d399", "stroke-width": "2.6" }));
      svgPts.forEach(function (p) {
        var isCur = p.i === (mc.dayIdx || 0);
        var wIcon = p.f.weather === "sunny" ? "☀️" : (p.f.weather === "rain" ? "☔" : (p.f.weather === "meteor" ? "🌠" : "☁️"));
        mSvg.appendChild(_svgEl("circle", { cx: p.x, cy: p.y, r: isCur ? 5.5 : 3.8, fill: isCur ? "#facc15" : "#38bdf8" }));
        mSvg.appendChild(_svgEl("text", { x: p.x, y: p.y - 8, fill: isCur ? "#fde047" : "#cbd5e1", "font-size": "9.5", "font-weight": "700", "text-anchor": "middle" }, p.f.demandIndex + "%"));
        mSvg.appendChild(_svgEl("text", { x: p.x, y: 128, fill: isCur ? "#fde047" : "#94a3b8", "font-size": "10", "font-weight": "700", "text-anchor": "middle" }, p.f.day + wIcon));
      });

      var mCard = _el("div", "v16-isl-card");
      var mHead = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;" });
      var mTitleDiv = _el("div");
      mTitleDiv.appendChild(_el("strong", "", "🌾 ほしぞら旬のマルシェ＆SDGs循環農園（" + curSlot.day + "曜・需要指数 " + curSlot.demandIndex + "%）", { style: "font-size:15px;color:#fde047;" }));
      var sdgsLine = _el("div", "", null, { style: "font-size:12px;color:#86efac;" });
      sdgsLine.appendChild(_txt("♻️ SDGs循環度："));
      sdgsLine.appendChild(_el("strong", "", (mc.sdgsScore || 0) + "/100"));
      sdgsLine.appendChild(_txt("（出荷ボーナス+" + Math.min(30, Math.round((mc.sdgsScore || 0) * 0.3)) + "%） ／ 有機堆肥："));
      sdgsLine.appendChild(_el("strong", "", String(mc.compost || 0)));
      sdgsLine.appendChild(_txt(" ／ 累計出荷：" + (mc.shippedTotal || 0) + "個"));
      mTitleDiv.appendChild(sdgsLine);
      mHead.appendChild(mTitleDiv);
      mHead.appendChild(_el("button", "v16-isl-btn sec", "♻️ 落ち葉・木材から有機堆肥を作る", { type: "button", id: "v16-ex-mc-compost" }));
      mCard.appendChild(mHead);

      var svgBox = _el("div", "", null, { style: "text-align:center;margin:6px 0;" });
      svgBox.appendChild(mSvg);
      mCard.appendChild(svgBox);

      mCard.appendChild(_el("div", "", "🌱 SDGs循環農園（4区画：植える→堆肥で育てる→収穫＆葉っぱを堆肥化）", { style: "margin-top:8px;font-size:12px;color:#bae6fd;font-weight:800;" }));
      var cropBtns = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 8px;" });
      MARCHE_CROPS.forEach(function (c) {
        cropBtns.appendChild(_el("button", "v16-isl-tab " + (ui.selCropId === c.id ? "active" : ""), c.icon + " " + c.name + "(種" + c.seedCost + ")", { type: "button", style: "font-size:11px;padding:3px 7px;", "data-mcsel": c.id }));
      });
      mCard.appendChild(cropBtns);

      var plotGrid = _el("div", "v16-isl-grid2");
      mc.plots.forEach(function (pl, idx) {
        var def = pl.cropId ? (MARCHE_CROPS.find(function (c) { return c.id === pl.cropId; }) || MARCHE_CROPS[0]) : null;
        var stTxt = !def ? "空き区画" : (pl.stage >= 2 ? "✨ 収穫OK！" : (pl.stage === 1 ? "🌿 成長中(あと1日)" : "🌱 芽が出た(あと2日)"));
        var pBox = _el("div", "", null, { style: "padding:8px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid #334155;" });
        pBox.appendChild(_el("div", "", "区画" + (idx + 1) + "：" + (def ? (def.icon + " " + def.name) : "空き") + (pl.composted ? " ♻️有機" : ""), { style: "font-weight:800;font-size:12.5px;" }));
        pBox.appendChild(_el("div", "", stTxt, { style: "font-size:11.5px;color:#93c5fd;margin:3px 0 6px;" }));
        if (!def) pBox.appendChild(_el("button", "v16-isl-btn", "🌱 選択中の種をまく", { type: "button", style: "font-size:11px;padding:4px 8px;", "data-mcplant": idx }));
        else if (pl.stage >= 2) pBox.appendChild(_el("button", "v16-isl-btn gold", "🧺 収穫＆堆肥化", { type: "button", style: "font-size:11px;padding:4px 8px;", "data-mcharv": idx }));
        else pBox.appendChild(_el("button", "v16-isl-btn sec", "♻️ 堆肥で促進", { type: "button", style: "font-size:11px;padding:4px 8px;", "data-mccomp": idx }));
        plotGrid.appendChild(pBox);
      });
      mCard.appendChild(plotGrid);

      mCard.appendChild(_el("div", "", "🧺 旬のマルシェ出荷カウンター（本日の買取り価格）", { style: "margin-top:10px;font-size:12px;color:#fde047;font-weight:800;" }));
      var shipRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:6px;margin-top:5px;" });
      MARCHE_CROPS.forEach(function (c) {
        var inv = (mc.harvest && mc.harvest[c.id]) || 0;
        var pr = getMarcheCropPrice(c.id, mc);
        var isSeason = c.bestSeason === env.season;
        shipRow.appendChild(_el("button", "v16-isl-btn " + (inv > 0 ? "gold" : "sec"), c.icon + " " + c.name + (isSeason ? "【旬】" : "") + " ×" + inv + " → @" + pr + "出荷", { type: "button", style: "font-size:11.5px;padding:5px 9px;", "data-mcship": c.id, disabled: inv <= 0 }));
      });
      mCard.appendChild(shipRow);
      bodyWrap.appendChild(mCard);
    }

    // --- TAB 4: 大型ミュージアム＆美術品真贋クイズ ---
    else if (ui.tab === "museum") {
      if (!isl.artOffer) refreshArtOffer();
      var art = ART_DEX.find(function (a) { return a.id === isl.artOffer.id; }) || ART_DEX[0];
      var artChoices = ((art.id.charCodeAt(4) + isl.dayCount) % 2 === 0)
        ? [{ t: art.real, real: true }, { t: art.fake, real: false }]
        : [{ t: art.fake, real: false }, { t: art.real, real: true }];

      var artCard = _el("div", "v16-isl-card", null, { style: "border-color:#f59e0b;background:rgba(120,53,15,0.28);" });
      var artHead = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;" });
      artHead.appendChild(_el("strong", "", "🦊 美術商ゴロウの真贋ギャラリー（鑑定購入 1,200ほしベル）", { style: "color:#fde047;" }));
      artHead.appendChild(_el("button", "v16-isl-btn", "🏛️ 発見済みを博物館へ一括寄贈", { type: "button", id: "v16-ex-donate" }));
      artCard.appendChild(artHead);
      if (isl.artOffer.bought) {
        artCard.appendChild(_el("div", "", "✅ 今日の美術品『" + art.name + "』は鑑定済みです！『次の日へ』で新たな名画が入荷します。", { style: "font-size:12.5px;color:#86efac;" }));
      } else {
        artCard.appendChild(_el("div", "", "本日の出品：" + art.icon + "『" + art.name + "』（作者：" + art.author + "）", { style: "font-size:13px;font-weight:800;margin-bottom:4px;" }));
        artCard.appendChild(_el("div", "", "🔎 " + art.q, { style: "font-size:12.5px;color:#fef9c3;margin-bottom:8px;" }));
        var artGrid = _el("div", "v16-isl-grid2");
        artChoices.forEach(function (ch, idx) {
          artGrid.appendChild(_el("button", "v16-isl-btn sec", "作品" + (idx === 0 ? "A" : "B") + "：" + ch.t, { type: "button", style: "text-align:left;line-height:1.45;", "data-artj": ch.real ? "1" : "0" }));
        });
        artCard.appendChild(artGrid);
      }
      bodyWrap.appendChild(artCard);

      var msCard = _el("div", "v16-isl-card");
      msCard.appendChild(_el("strong", "", "🎁 図鑑達成マイルストーン（総合 " + dex.totalDone + "/" + dex.totalAll + "種・" + dex.totalPct + "%）", { style: "color:#fde047;" }));
      var msRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;" });
      DEX_MILESTONES.forEach(function (ms) {
        var got = !!isl.dexMilestones[ms.id];
        var ready = dex.totalPct >= ms.pct && !got;
        msRow.appendChild(_el("button", "v16-isl-btn " + (ready ? "gold" : "sec"), ms.icon + " " + ms.pct + "% " + (got ? "✅済" : (ready ? "🎁受取" : "🔒")), { type: "button", "data-dexms": ms.id, disabled: !ready }));
      });
      msCard.appendChild(msRow);
      bodyWrap.appendChild(msCard);

      var appendDeptRow = function (title, list, doneMap) {
        var dc = _el("div", "v16-isl-card");
        dc.appendChild(_el("strong", "", title + "（" + Object.keys(doneMap).length + "/" + list.length + "）", { style: "color:#93c5fd;" }));
        var dRow = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;" });
        list.forEach(function (it) {
          var ok = !!doneMap[it.id];
          dRow.appendChild(_el("span", "v16-isl-pill", it.icon + " " + (ok ? it.name : "？？？"), ok ? null : { style: "opacity:0.42;background:rgba(30,41,59,0.7);border-color:#475569;color:#94a3b8;" }));
        });
        dc.appendChild(dRow);
        bodyWrap.appendChild(dc);
      };
      appendDeptRow("🐟 魚図鑑", FISH_DEX, isl.dex.fish);
      appendDeptRow("🦋 虫図鑑", BUG_DEX, isl.dex.bug);
      appendDeptRow("🤿 海の幸図鑑", SEA_DEX, isl.dex.sea);
      appendDeptRow("🦴 化石ギャラリー", FOSSILS, isl.dex.fossil);
      appendDeptRow("🖼️ 名画・彫刻ギャラリー", ART_DEX, isl.dex.art);
    }

    // --- TAB 5: 花交配・料理・DIY ---
    else if (ui.tab === "craft") {
      var m = isl.mats;
      var flCard = _el("div", "v16-isl-card");
      flCard.appendChild(_el("strong", "", "🌷 園芸＆花の交配ラボ（遺伝法則を活かしてレア色を咲かせよう！）", { style: "color:#f9a8d4;" }));
      var hyRow = _el("div", "", null, { style: "font-size:11.5px;color:#cbd5e1;margin:4px 0 8px;" });
      HYBRID_RULES.forEach(function (r) {
        hyRow.appendChild(_el("span", "v16-isl-pill", r.note, { style: "margin:2px;" }));
      });
      flCard.appendChild(hyRow);
      var flCtrl = _el("div", "", null, { style: "display:flex;flex-wrap:wrap;gap:6px;align-items:center;" });
      var fspSel = _el("select", "", null, { id: "v16-ex-fsp", style: "background:#0f172a;color:#fff;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-size:12px;" });
      FLOWER_SPECIES.forEach(function (sp) {
        fspSel.appendChild(_el("option", "", sp.icon + " " + sp.name, { value: sp.id, selected: ui.selFlowerSp === sp.id }));
      });
      fspSel.value = ui.selFlowerSp;
      flCtrl.appendChild(fspSel);
      var fcolSel = _el("select", "", null, { id: "v16-ex-fcol", style: "background:#0f172a;color:#fff;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-size:12px;" });
      ["red", "white", "yellow"].forEach(function (c) {
        fcolSel.appendChild(_el("option", "", FLOWER_COLORS[c].label + "のタネ(120)", { value: c, selected: ui.selFlowerCol === c }));
      });
      fcolSel.value = ui.selFlowerCol;
      flCtrl.appendChild(fcolSel);
      flCtrl.appendChild(_el("button", "v16-isl-btn", "🌱 農園へ植える", { type: "button", id: "v16-ex-plant" }));
      flCtrl.appendChild(_el("button", "v16-isl-btn sec", "🚿 すべての花に水やり", { type: "button", id: "v16-ex-waterall" }));
      flCtrl.appendChild(_el("span", "v16-isl-pill", "現在の花数：" + isl.flowerPlots.length + "株"));
      flCard.appendChild(flCtrl);
      bodyWrap.appendChild(flCard);

      var cookCard = _el("div", "v16-isl-card");
      cookCard.appendChild(_el("strong", "", "🍳 料理クラフト（素材：🍎" + (m.apple || 0) + " 🍑" + (m.peach || 0) + " 🌾" + (m.wheat || 0) + " 🍅" + (m.tomato || 0) + " 🐟" + (m.fishMat || 0) + "）", { style: "color:#fde047;" }));
      var cookGrid = _el("div", "v16-isl-grid2", null, { style: "margin-top:7px;" });
      COOK_RECIPES.forEach(function (rec) {
        var own = isl.dishes[rec.id] || 0;
        var row = _el("div", "", null, { style: "padding:8px;border-radius:9px;background:rgba(30,41,59,0.85);border:1px solid #475569;display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        var info = _el("div", "", null, { style: "font-size:12px;" });
        info.appendChild(_el("strong", "", rec.icon + " " + rec.name));
        info.appendChild(_txt(" (所持" + own + ")"));
        info.appendChild(_el("div", "", rec.desc, { style: "font-size:10.5px;color:#93c5fd;" }));
        row.appendChild(info);
        var bWrap = _el("div", "", null, { style: "display:flex;gap:4px;" });
        bWrap.appendChild(_el("button", "v16-isl-btn", "作る", { type: "button", style: "font-size:11px;", "data-cook": rec.id }));
        if (own > 0) bWrap.appendChild(_el("button", "v16-isl-btn gold", "売る(" + rec.sell + ")", { type: "button", style: "font-size:11px;", "data-scook": rec.id }));
        row.appendChild(bWrap);
        cookGrid.appendChild(row);
      });
      cookCard.appendChild(cookGrid);
      bodyWrap.appendChild(cookCard);

      var diyCard = _el("div", "v16-isl-card");
      diyCard.appendChild(_el("strong", "", "🔨 DIY作業台（素材：🪵木" + (m.wood || 0) + " ⛓️鉄" + (m.iron || 0) + " 🧱粘土" + (m.clay || 0) + " ✨星片" + (m.starFrag || 0) + "）", { style: "color:#7dd3fc;" }));
      var diyGrid = _el("div", "v16-isl-grid2", null, { style: "margin-top:7px;" });
      DIY_RECIPES.forEach(function (rec) {
        var okStage = isStageReqMet(rec.reqStage);
        var matTxt = Object.keys(rec.mat).map(function (k) { return k + "×" + rec.mat[k]; }).join(" ");
        var row = _el("div", "", null, { style: "padding:8px;border-radius:9px;background:rgba(30,41,59,0.85);border:1px solid " + (okStage ? "#38bdf8" : "#475569") + ";display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        var info = _el("div", "", null, { style: "font-size:12px;" });
        info.appendChild(_el("strong", "", rec.icon + " " + rec.name));
        info.appendChild(_el("div", "", "必要:" + matTxt + (rec.reqStage ? " / 本編S" + rec.reqStage : ""), { style: "font-size:10.5px;color:#cbd5e1;" }));
        row.appendChild(info);
        row.appendChild(_el("button", "v16-isl-btn", okStage ? "DIY作成" : ("🔒S" + rec.reqStage), { type: "button", style: "font-size:11px;", "data-diy": rec.id, disabled: !okStage }));
        diyGrid.appendChild(row);
      });
      diyCard.appendChild(diyGrid);
      bodyWrap.appendChild(diyCard);
    }

    // --- TAB 6: 住民＆キャンプ場 ---
    else if (ui.tab === "res") {
      var campR = isl.campVisitor ? RESIDENTS.find(function (x) { return x.id === isl.campVisitor; }) : null;
      var campCard = _el("div", "v16-isl-card", null, { style: "border-color:#34d399;background:rgba(6,78,59,0.4);" });
      campCard.appendChild(_el("strong", "", "⛺ 本日のキャンプサイト来訪者", { style: "color:#a7f3d0;" }));
      if (campR) {
        if (ui.campQuiz) {
          var cqDiv = _el("div", "", null, { style: "margin-top:6px;font-size:13px;" });
          cqDiv.appendChild(_txt(campR.icon + " " + campR.name + "との移住クイズ勝負！："));
          cqDiv.appendChild(_el("strong", "", ui.campQuiz.q));
          campCard.appendChild(cqDiv);
          var cqGrid = _el("div", "v16-isl-grid2", null, { style: "margin-top:6px;" });
          ui.campQuiz.opts.forEach(function (op, i) {
            cqGrid.appendChild(_el("button", "v16-isl-btn sec", op, { type: "button", "data-cqa": i }));
          });
          campCard.appendChild(cqGrid);
        } else {
          var cRow = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px;" });
          var cInfo = _el("div");
          cInfo.appendChild(_el("strong", "", campR.icon + " " + campR.name));
          cInfo.appendChild(_txt("（" + campR.type + "・" + campR.pers + "／好き：" + campR.fav + "）が遊びに来ています！"));
          cRow.appendChild(cInfo);
          cRow.appendChild(_el("button", "v16-isl-btn gold", "🏕️ クイズ勝負で移住スカウト！", { type: "button", id: "v16-ex-camp-start" }));
          campCard.appendChild(cRow);
        }
      } else {
        campCard.appendChild(_el("div", "", "本日の来訪者は移住済み、または全住民が島に暮らしています！（『次の日へ』で新しい来訪者が到着）", { style: "font-size:12px;color:#cbd5e1;margin-top:4px;" }));
      }
      bodyWrap.appendChild(campCard);

      var resGrid = _el("div", "v16-isl-grid2");
      RESIDENTS.forEach(function (r) {
        var joined = isl.residents.indexOf(r.id) >= 0;
        var lv = isl.hearts[r.id] || 0;
        var hasBadge = !!isl.resBadges[r.id];
        var line = (r.lines && (r.lines[env.weather === "rain" ? "rain" : env.time] || r.lines.day)) || "";
        var rc = _el("div", "v16-isl-card", null, { style: "border-color:" + (joined ? "#34d399" : "#475569") + ";" });
        var rTop = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;" });
        var rName = _el("strong");
        rName.appendChild(_txt(r.icon + " " + r.name + " "));
        rName.appendChild(_el("small", "", "(" + r.pers + ")", { style: "color:#93c5fd;" }));
        rTop.appendChild(rName);
        rTop.appendChild(_el("span", "v16-isl-pill", joined ? ("❤️Lv." + lv + (hasBadge ? " 🏅絆" : "")) : (r.reqStage ? "🔒本編S" + r.reqStage : "未移住")));
        rc.appendChild(rTop);
        rc.appendChild(_el("div", "", "「" + line + "」", { style: "font-size:11.5px;color:#e2e8f0;margin:6px 0;line-height:1.5;" }));
        if (joined) {
          var rAct = _el("div", "", null, { style: "display:flex;gap:5px;flex-wrap:wrap;" });
          rAct.appendChild(_el("button", "v16-isl-btn", "💬 お話し", { type: "button", style: "font-size:11px;", "data-rtalk": r.id }));
          rAct.appendChild(_el("button", "v16-isl-btn gold", "🎁 フルーツ/料理を贈る", { type: "button", style: "font-size:11px;", "data-rgift": r.id }));
          rc.appendChild(rAct);
        } else {
          var okSt = isStageReqMet(r.reqStage);
          rc.appendChild(_el("button", "v16-isl-btn sec", okSt ? "✉️ 島へ招待する(1,500ほしベル)" : ("🔒 本編S" + r.reqStage + "到達で解放"), { type: "button", style: "font-size:11px;", "data-rinv": r.id, disabled: !okSt }));
        }
        resGrid.appendChild(rc);
      });
      bodyWrap.appendChild(resGrid);
    }

    // --- TAB 7: 島評価・マイレージ・着せ替え ---
    else {
      var evCard = _el("div", "v16-isl-card", null, { style: "border-color:#fde047;" });
      evCard.appendChild(_el("strong", "", "🏝️ 島の総合評価：" + rank.stars + "（★" + rank.rank + " / スコア " + rank.score + "点）", { style: "font-size:15px;color:#fde047;" }));
      var bGrid = _el("div", "v16-isl-grid3", null, { style: "margin-top:8px;" });
      [
        ["🌿 自然（花・交配）：", rank.breakdown.nature + "/100"],
        ["🏗️ 景観（家具・道・橋）：", rank.breakdown.scenery + "/100"],
        ["🏛️ 文化（図鑑・家・住民）：", rank.breakdown.culture + "/100"]
      ].forEach(function (pair) {
        var b = _el("div", "", null, { style: "padding:7px;border-radius:8px;background:rgba(15,23,42,0.8);" });
        b.appendChild(_txt(pair[0]));
        b.appendChild(_el("strong", "", pair[1]));
        bGrid.appendChild(b);
      });
      evCard.appendChild(bGrid);
      evCard.appendChild(_el("div", "", "★5到達で伝説の『すずらん』を自動獲得！ RPG本編の仲間加入・レア出現率にも連動します。", { style: "font-size:11.5px;color:#86efac;margin-top:6px;" }));
      bodyWrap.appendChild(evCard);

      var mCard2 = _el("div", "v16-isl-card");
      mCard2.appendChild(_el("strong", "", "🎫 ほしぞらマイレージ（所持：" + (isl.miles || 0).toLocaleString() + " マイル）", { style: "color:#7dd3fc;" }));
      var mList = _el("div", "", null, { style: "display:flex;flex-direction:column;gap:6px;margin-top:7px;" });
      DAILY_MILES.forEach(function (dm) {
        var key = dm.id.replace("m_", "");
        var cur = isl.dailyProg[key] || 0;
        var done = cur >= dm.goal;
        var claimed = !!isl.dailyClaimed[dm.id];
        var row = _el("div", "", null, { style: "display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border-radius:8px;background:rgba(30,41,59,0.85);font-size:12px;" });
        row.appendChild(_el("span", "", dm.icon + " " + dm.text + "（" + Math.min(dm.goal, cur) + "/" + dm.goal + "）"));
        row.appendChild(_el("button", "v16-isl-btn " + (done && !claimed ? "gold" : "sec"), claimed ? "✅受取済" : (done ? "🎁受取(+" + dm.rewardMiles + "M)" : "進行中"), { type: "button", style: "font-size:11px;", "data-dm": dm.id, disabled: !done || claimed }));
        mList.appendChild(row);
      });
      mCard2.appendChild(mList);
      bodyWrap.appendChild(mCard2);

      var oCard2 = _el("div", "v16-isl-card");
      oCard2.appendChild(_el("strong", "", "👗 きせかえクローゼット", { style: "color:#f9a8d4;" }));
      var oGrid = _el("div", "v16-isl-grid3", null, { style: "margin-top:7px;" });
      OUTFITS.forEach(function (o) {
        var own = !!isl.ownedOutfits[o.id];
        var eq = isl.outfit === o.id;
        oGrid.appendChild(_el("button", "v16-isl-btn " + (eq ? "" : "sec"), o.icon + " " + o.name + " " + (eq ? "【着用中】" : (own ? "着る" : "(" + o.cost + ")")), { type: "button", "data-outf": o.id }));
      });
      oCard2.appendChild(oGrid);
      bodyWrap.appendChild(oCard2);
    }

    _clear(container);
    var shell = _el("div", "v16-isl-shell");
    var hd = _el("div", "v16-isl-hd");
    var hdLeft = _el("div");
    hdLeft.appendChild(_el("strong", "", "🏝️ ほしぞらアイランド", { style: "font-size:15.5px;color:#fef08a;" }));
    hdLeft.appendChild(_txt(" "));
    hdLeft.appendChild(_el("span", "v16-isl-pill", isl.dayCount + "日目"));
    hdLeft.appendChild(_txt(" "));
    hdLeft.appendChild(_el("span", "v16-isl-pill", rank.stars));
    hdLeft.appendChild(_txt(" "));
    hdLeft.appendChild(_el("span", "v16-isl-pill", "💰 " + (isl.bells || 0).toLocaleString() + " ほしベル"));
    hdLeft.appendChild(_txt(" "));
    hdLeft.appendChild(_el("span", "v16-isl-pill", "💎 " + (isl.gems || 0)));
    hd.appendChild(hdLeft);
    if (isStandalone) hd.appendChild(_el("button", "v16-isl-btn sec", "✕ とじる", { type: "button", id: "v16-ex-close" }));
    shell.appendChild(hd);

    var tabsBar = _el("div", "v16-isl-tabs");
    tabs.forEach(function (t) {
      tabsBar.appendChild(_el("button", "v16-isl-tab " + (ui.tab === t.id ? "active" : ""), t.label, { type: "button", "data-itab": t.id }));
    });
    shell.appendChild(tabsBar);
    shell.appendChild(_el("div", "", ui.msg, { style: "padding:6px 12px;background:rgba(2,6,23,0.65);border-bottom:1px solid rgba(56,189,248,0.28);font-size:12px;color:#fef08a;" }));
    shell.appendChild(bodyWrap);
    container.appendChild(shell);

    // イベント結線
    var cl = container.querySelector("#v16-ex-close");
    if (cl) cl.addEventListener("click", close);
    container.querySelectorAll("[data-itab]").forEach(function (b) {
      b.addEventListener("click", function () { ui.tab = b.getAttribute("data-itab"); se("cursor"); renderInto(container, isStandalone); });
    });

    if (ui.tab === "out") {
      var cv = container.querySelector("#v16-ex-canvas");
      if (cv) {
        startCanvasLoop(cv);
        cv.addEventListener("click", function (ev) {
          var rect = cv.getBoundingClientRect();
          if (ui.viewMode === "3d") {
            var rx = (ev.clientX - rect.left) / Math.max(1, rect.width);
            if (ui.tool === "terra") {
              var ft3 = getFacingTile();
              var tr3 = terraformTile(ft3.tx, ft3.ty, ui.terraMode);
              ui.msg = tr3.msg; se(tr3.ok ? "confirm" : "wrong");
              renderInto(container, isStandalone);
              return;
            }
            if (rx < 0.30) { ui.camYaw -= 0.35; }
            else if (rx > 0.70) { ui.camYaw += 0.35; }
            else {
              var step = TILE_SZ * (ui.dash ? 2 : 1);
              var nx3 = ui.px + Math.sin(ui.camYaw) * step;
              var ny3 = ui.py - Math.cos(ui.camYaw) * step;
              if (WALKABLE_TILES[getTile(Math.floor(nx3 / TILE_SZ), Math.floor(ny3 / TILE_SZ))] || ui.tool === "dive") {
                ui.px = nx3; ui.py = ny3;
              }
            }
            return;
          }
          var wx = (ev.clientX - rect.left) * (cv.width / Math.max(1, rect.width)) + ui.camX;
          var wy = (ev.clientY - rect.top) * (cv.height / Math.max(1, rect.height)) + ui.camY;
          var tx = Math.floor(wx / TILE_SZ), ty = Math.floor(wy / TILE_SZ);
          if (ui.tool === "terra") {
            var tr = terraformTile(tx, ty, ui.terraMode);
            ui.msg = tr.msg; se(tr.ok ? "confirm" : "wrong");
            renderInto(container, isStandalone);
          } else {
            var t = getTile(tx, ty);
            if (WALKABLE_TILES[t] || ui.tool === "dive") {
              ui.px = (tx + 0.5) * TILE_SZ; ui.py = (ty + 0.5) * TILE_SZ;
            }
          }
        });
      }
      var v3d = container.querySelector("#v16-ex-view3d");
      var vRen = container.querySelector("#v16-ex-rename");
    if (vRen) vRen.addEventListener("click", function () { promptIslandHeroName(); });
    if (v3d) v3d.addEventListener("click", function () { ui.viewMode = ui.viewMode === "3d" ? "2d" : "3d"; se("cursor"); renderInto(container, isStandalone); });
      var rotL = container.querySelector("#v16-ex-rotl");
      if (rotL) rotL.addEventListener("click", function () { ui.camYaw -= 0.45; });
      var rotR = container.querySelector("#v16-ex-rotr");
      if (rotR) rotR.addEventListener("click", function () { ui.camYaw += 0.45; });
      var dsh = container.querySelector("#v16-ex-dash");
      if (dsh) dsh.addEventListener("click", function () { ui.dash = !ui.dash; se("cursor"); renderInto(container, isStandalone); });
      var nd = container.querySelector("#v16-ex-nextday");
      if (nd) nd.addEventListener("click", function () { var r = advanceIslandDay(); ui.msg = r.msg; renderInto(container, isStandalone); });
      var act = container.querySelector("#v16-ex-act");
      if (act) act.addEventListener("click", function () { triggerNearestAction(container, isStandalone); });
      var tmSel = container.querySelector("#v16-ex-time");
      if (tmSel) tmSel.addEventListener("change", function () { isl.envOverride.time = tmSel.value; saveIsland(); renderInto(container, isStandalone); });
      var snSel = container.querySelector("#v16-ex-season");
      if (snSel) snSel.addEventListener("change", function () { isl.envOverride.season = snSel.value; saveIsland(); renderInto(container, isStandalone); });
      container.querySelectorAll("[data-tool]").forEach(function (b) {
        b.addEventListener("click", function () { ui.tool = b.getAttribute("data-tool"); se("cursor"); renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-tm]").forEach(function (b) {
        b.addEventListener("click", function () { ui.terraMode = b.getAttribute("data-tm"); se("cursor"); renderInto(container, isStandalone); });
      });
      var fSel = container.querySelector("#v16-ex-furn-sel");
      if (fSel) fSel.addEventListener("change", function () { ui.selFurn = fSel.value; });
      container.querySelectorAll("[data-wz]").forEach(function (b) {
        b.addEventListener("click", function () { warpToIslandZone(b.getAttribute("data-wz"), container, isStandalone); });
      });
      container.querySelectorAll("[data-mv]").forEach(function (b) {
        b.addEventListener("click", function () {
          var dir = b.getAttribute("data-mv");
          ui.facing = dir;
          var d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
          var nx = ui.px + d[0] * TILE_SZ, ny = ui.py + d[1] * TILE_SZ;
          if (WALKABLE_TILES[getTile(Math.floor(nx / TILE_SZ), Math.floor(ny / TILE_SZ))] || ui.tool === "dive") {
            ui.px = nx; ui.py = ny;
          }
        });
      });
      container.querySelectorAll("[data-sqa]").forEach(function (b) {
        b.addEventListener("click", function () {
          var pick = Number(b.getAttribute("data-sqa"));
          var q = ui.studyQuiz;
          ui.studyQuiz = null;
          if (q && pick === q.ans) {
            isl.quizCorrectTotal = (isl.quizCorrectTotal || 0) + 1;
            isl.studyBoostUntil = Date.now() + 10 * 60 * 1000;
            addBells(600); addPts(30); bumpDaily("quiz", 1);
            if (Math.random() < 0.35) isl.weather = "meteor";
            saveIsland(); se("fanfare");
            ui.msg = "⭕ クイズ正解！奨励金+600ほしベル＆+30pt＆レア率UP！（" + q.exp + "）";
          } else {
            se("wrong");
            ui.msg = "惜しい！解説：" + (q ? q.exp : "");
          }
          renderInto(container, isStandalone);
        });
      });
    } else if (ui.tab === "home") {
      container.querySelectorAll("[data-pay]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = b.getAttribute("data-pay");
          var r = payHomeLoan(v === "all" ? 9999999 : Number(v));
          ui.msg = r.msg; renderInto(container, isStandalone);
        });
      });
      var rfSel = container.querySelector("#v16-ex-rfurn");
      if (rfSel) rfSel.addEventListener("change", function () { ui.selRoomFurn = rfSel.value; });
      container.querySelectorAll("[data-rslot]").forEach(function (b) {
        b.addEventListener("click", function () {
          var slIdx = Number(b.getAttribute("data-rslot"));
          var ex = (isl.roomPlaced || []).findIndex(function (p) { return p.slot === slIdx; });
          if (ex >= 0) {
            var rem = isl.roomPlaced.splice(ex, 1)[0];
            isl.owned[rem.id] = (isl.owned[rem.id] || 0) + 1;
            ui.msg = "📦 室内家具を回収しました。";
          } else {
            var fid = ui.selRoomFurn;
            if (!fid || (isl.owned[fid] || 0) <= 0) { ui.msg = "配置できる家具在庫がありません。"; se("wrong"); renderInto(container, isStandalone); return; }
            isl.owned[fid]--;
            isl.roomPlaced.push({ id: fid, slot: slIdx });
            bumpDaily("place", 1);
            ui.msg = "✨ お部屋に家具を飾りました！コーデ評価が更新されたよ！";
          }
          saveIsland(); se("cursor"); renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-rth]").forEach(function (b) {
        b.addEventListener("click", function () {
          var tid = b.getAttribute("data-rth");
          var th = ROOM_THEMES.find(function (x) { return x.id === tid; });
          if (!th) return;
          if (!isl.ownedRoomThemes[tid]) {
            if (isl.bells < th.cost) { ui.msg = "ほしベルが足りません。"; se("wrong"); renderInto(container, isStandalone); return; }
            isl.bells -= th.cost; isl.ownedRoomThemes[tid] = true;
          }
          isl.roomTheme = tid; saveIsland(); se("confirm");
          ui.msg = "🎨 お部屋テーマを『" + th.name + "』に変更しました！";
          renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-buyf]").forEach(function (b) {
        b.addEventListener("click", function () {
          var c = findFurn(b.getAttribute("data-buyf"));
          if (!c) return;
          if (isl.bells < c.cost) { ui.msg = "ほしベルが足りません。"; se("wrong"); renderInto(container, isStandalone); return; }
          isl.bells -= c.cost;
          isl.owned[c.id] = (isl.owned[c.id] || 0) + 1;
          bumpDaily("trade", 1);
          saveIsland(); se("confirm");
          ui.msg = "🛍️ 『" + c.name + "』を購入しました！";
          renderInto(container, isStandalone);
        });
      });
    } else if (ui.tab === "marche" || ui.tab === "turnip") {
      container.querySelectorAll("[data-mcsel]").forEach(function (b) {
        b.addEventListener("click", function () { ui.selCropId = b.getAttribute("data-mcsel"); se("cursor"); renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-mcplant]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = plantMarcheCrop(Number(b.getAttribute("data-mcplant")), ui.selCropId).msg; renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-mccomp]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = applyCompostToPlot(Number(b.getAttribute("data-mccomp"))).msg; renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-mcharv]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = harvestMarchePlot(Number(b.getAttribute("data-mcharv"))).msg; renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-mcship]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = shipMarcheCrop(b.getAttribute("data-mcship"), "all").msg; renderInto(container, isStandalone); });
      });
      var cmpBtn = container.querySelector("#v16-ex-mc-compost");
      if (cmpBtn) cmpBtn.addEventListener("click", function () { ui.msg = recycleCompostAction().msg; renderInto(container, isStandalone); });
    } else if (ui.tab === "museum") {
      var dn = container.querySelector("#v16-ex-donate");
      if (dn) dn.addEventListener("click", function () { ui.msg = directDonateMuseum().msg; renderInto(container, isStandalone); });
      container.querySelectorAll("[data-artj]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = judgeArtOffer(b.getAttribute("data-artj") === "1").msg; renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-dexms]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = claimDexMilestone(b.getAttribute("data-dexms")).msg; renderInto(container, isStandalone); });
      });
    } else if (ui.tab === "craft") {
      var fsp = container.querySelector("#v16-ex-fsp");
      if (fsp) fsp.addEventListener("change", function () { ui.selFlowerSp = fsp.value; });
      var fcol = container.querySelector("#v16-ex-fcol");
      if (fcol) fcol.addEventListener("change", function () { ui.selFlowerCol = fcol.value; });
      var plB = container.querySelector("#v16-ex-plant");
      if (plB) plB.addEventListener("click", function () {
        // 農園付近の空きマスを自動探索して植える
        var placed = false;
        for (var fy = 14; fy <= 18 && !placed; fy++) {
          for (var fx = 11; fx <= 17 && !placed; fx++) {
            var r = plantFlower(fx, fy, ui.selFlowerSp, ui.selFlowerCol);
            if (r.ok) { ui.msg = r.msg; placed = true; se("confirm"); }
          }
        }
        if (!placed) { ui.msg = "農園がいっぱいか、ほしベルが足りません。"; se("wrong"); }
        renderInto(container, isStandalone);
      });
      var waB = container.querySelector("#v16-ex-waterall");
      if (waB) waB.addEventListener("click", function () { ui.msg = waterFlowerPlot(14, 16).msg; se("spark"); renderInto(container, isStandalone); });
      container.querySelectorAll("[data-cook]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = cookRecipe(b.getAttribute("data-cook")).msg; renderInto(container, isStandalone); });
      });
      container.querySelectorAll("[data-scook]").forEach(function (b) {
        b.addEventListener("click", function () {
          var rec = COOK_RECIPES.find(function (x) { return x.id === b.getAttribute("data-scook"); });
          if (rec && (isl.dishes[rec.id] || 0) > 0) {
            isl.dishes[rec.id]--; addBells(rec.sell); saveIsland(); se("confirm");
            ui.msg = "💰 『" + rec.name + "』を " + rec.sell + "ほしベルで売却しました！";
            renderInto(container, isStandalone);
          }
        });
      });
      container.querySelectorAll("[data-diy]").forEach(function (b) {
        b.addEventListener("click", function () { ui.msg = craftDiy(b.getAttribute("data-diy")).msg; renderInto(container, isStandalone); });
      });
    } else if (ui.tab === "res") {
      var cs = container.querySelector("#v16-ex-camp-start");
      if (cs) cs.addEventListener("click", function () { ui.campQuiz = fetchIslandQuiz(); se("cursor"); renderInto(container, isStandalone); });
      container.querySelectorAll("[data-cqa]").forEach(function (b) {
        b.addEventListener("click", function () {
          var ok = ui.campQuiz && Number(b.getAttribute("data-cqa")) === ui.campQuiz.ans;
          ui.campQuiz = null;
          ui.msg = scoutCampVisitor(!!ok).msg;
          renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-rtalk]").forEach(function (b) {
        b.addEventListener("click", function () {
          var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rtalk"); });
          if (!r) return;
          isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1);
          bumpDaily("talk", 1);
          var ms = checkResidentMilestones(r);
          saveIsland(); se("spark");
          ui.msg = r.icon + " " + r.name + "と楽しくお話しした！（❤️Lv." + isl.hearts[r.id] + (ms.length ? "／🎉マイルストーン達成！" : "") + "）";
          renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-rgift]").forEach(function (b) {
        b.addEventListener("click", function () {
          var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rgift"); });
          if (!r) return;
          var dishKey = Object.keys(isl.dishes || {}).find(function (k) { return isl.dishes[k] > 0; });
          if (dishKey) { isl.dishes[dishKey]--; isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 2); }
          else if ((isl.mats.apple || 0) > 0) { isl.mats.apple--; isl.hearts[r.id] = Math.min(10, (isl.hearts[r.id] || 1) + 1); }
          else { ui.msg = "贈れる料理やリンゴがありません（農園・料理タブで作ろう！）"; se("wrong"); renderInto(container, isStandalone); return; }
          checkResidentMilestones(r);
          saveIsland(); se("fanfare");
          ui.msg = r.icon + " " + r.name + "「" + r.giftLine + "」（❤️Lv." + isl.hearts[r.id] + "）";
          renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-rinv]").forEach(function (b) {
        b.addEventListener("click", function () {
          var r = RESIDENTS.find(function (x) { return x.id === b.getAttribute("data-rinv"); });
          if (!r || !isStageReqMet(r.reqStage)) return;
          if (isl.bells < 1500) { ui.msg = "移住準備費（1,500ほしベル）が足りません。"; se("wrong"); renderInto(container, isStandalone); return; }
          isl.bells -= 1500;
          if (isl.residents.indexOf(r.id) < 0) isl.residents.push(r.id);
          isl.hearts[r.id] = Math.max(1, isl.hearts[r.id] || 1);
          saveIsland(); se("fanfare");
          ui.msg = "🎉 『" + r.name + "』がほしぞら島へ引っ越してきました！";
          renderInto(container, isStandalone);
        });
      });
    } else {
      container.querySelectorAll("[data-dm]").forEach(function (b) {
        b.addEventListener("click", function () {
          var dm = DAILY_MILES.find(function (x) { return x.id === b.getAttribute("data-dm"); });
          if (!dm || isl.dailyClaimed[dm.id]) return;
          isl.dailyClaimed[dm.id] = true;
          addMiles(dm.rewardMiles); addPts(dm.rewardPts);
          saveIsland(); se("fanfare");
          ui.msg = "🎫 マイレージ達成！+" + dm.rewardMiles + "マイル＆+" + dm.rewardPts + "pt！";
          renderInto(container, isStandalone);
        });
      });
      container.querySelectorAll("[data-outf]").forEach(function (b) {
        b.addEventListener("click", function () {
          var o = findOutfit(b.getAttribute("data-outf"));
          if (!isl.ownedOutfits[o.id]) {
            if (isl.bells < o.cost) { ui.msg = "ほしベルが足りません。"; se("wrong"); renderInto(container, isStandalone); return; }
            isl.bells -= o.cost; isl.ownedOutfits[o.id] = true;
          }
          isl.outfit = o.id; saveIsland(); se("confirm");
          ui.msg = "👗 コーデを『" + o.name + "』に着替えました！";
          renderInto(container, isStandalone);
        });
      });
    }
  }

  function bindKeyboard() {
    if (typeof window === "undefined" || window._v16IslKeyBound) return;
    window._v16IslKeyBound = true;
    window.addEventListener("keydown", function (ev) {
    var _t = ev && ev.target;
    if (_t && (_t.tagName === "INPUT" || _t.tagName === "TEXTAREA" || _t.tagName === "SELECT" || _t.isContentEditable)) return;
    var _pm = typeof document !== "undefined" ? document.getElementById("v14-study-park-modal") : null;
    if (_pm && _pm.classList && _pm.classList.contains("open")) return;
      var ov = document.getElementById(MODAL_ID);
      if (!ov) return;
      if (ev.key === "Escape") { close(); return; }
      islandKeys[ev.code] = true;
      if (ev.code === "Space" && ui.tab === "out") {
        ev.preventDefault();
        triggerNearestAction(ov, true);
      }
    });
    window.addEventListener("keyup", function (ev) {
    var _t = ev && ev.target;
    if (_t && (_t.tagName === "INPUT" || _t.tagName === "TEXTAREA" || _t.tagName === "SELECT" || _t.isContentEditable)) return;
    var _pm = typeof document !== "undefined" ? document.getElementById("v14-study-park-modal") : null;
    if (_pm && _pm.classList && _pm.classList.contains("open")) return;
      delete islandKeys[ev.code];
    });
  }

  function open(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
    close();
    loadIsland();
    if (initialTab) ui.tab = initialTab;
    ensureStyles();
    bindKeyboard();
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.className = "v16-isl-ov";
    document.body.appendChild(ov);
    renderInto(ov, true);
    return true;
  }

  function close() {
    islandKeys = Object.create(null);
    stopIslandAnim();
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
  }

  function mountDirectButtons() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    var exIslandBtn = document.getElementById("btn-title-island");
    if (exIslandBtn && !exIslandBtn._v18IslandTitleBound) {
      exIslandBtn._v18IslandTitleBound = true;
      exIslandBtn.addEventListener("click", function () { open("out"); });
    }
    var titleMini = document.getElementById("btn-title-minigames");
    if (titleMini && titleMini.parentElement && !document.getElementById("btn-title-island")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "btn-title-island"; b.className = "title-btn";
      b.style.cssText = "border-color:#86efac;color:#dcfce7;background:linear-gradient(135deg,rgba(14,165,233,.32),rgba(16,185,129,.32));";
      b.textContent = "🏝️ ほしぞらアイランド";
      b.addEventListener("click", function () { open("out"); });
      titleMini.parentElement.insertBefore(b, titleMini);
    }
    var topMini = document.getElementById("btn-top-minigames");
    if (topMini && topMini.parentElement && !document.getElementById("btn-top-island")) {
      var tb = document.createElement("button");
      tb.type = "button"; tb.id = "btn-top-island"; tb.className = "top-btn";
      tb.style.cssText = "background:linear-gradient(135deg,#0ea5e9,#10b981);color:#fff;border-color:#fde68a;";
      tb.textContent = "🏝️ アイランド";
      tb.addEventListener("click", function () { open("out"); });
      topMini.parentElement.insertBefore(tb, topMini);
    }
  }

  if (SL.V14StudyPark && typeof SL.V14StudyPark.registerGame === "function") {
    SL.V14StudyPark.registerGame("garden", {
      icon: "🏝️",
      name: "ほしぞらアイランドEX",
      render: function (el) { renderInto(el, false); }
    });
  }

  loadIsland();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountDirectButtons);
    else setTimeout(mountDirectButtons, 60);
  }

  SL.V16Island = {
    _ver: 6,
    WORLD_W: WORLD_W,
    WORLD_H: WORLD_H,
    GRID_W: GRID_W,
    GRID_H: GRID_H,
    ISLAND_ZONES: ISLAND_ZONES,
    RESIDENTS: RESIDENTS,
    CATALOG: CATALOG,
    OUTFITS: OUTFITS,
    DIY_RECIPES: DIY_RECIPES,
    COOK_RECIPES: COOK_RECIPES,
    DAILY_MILES: DAILY_MILES,
    FOSSILS: FOSSILS,
    FISH_DEX: FISH_DEX,
    BUG_DEX: BUG_DEX,
    SEA_DEX: SEA_DEX,
    ART_DEX: ART_DEX,
    HOME_STAGES: HOME_STAGES,
    HYBRID_RULES: HYBRID_RULES,
    HEART_MILESTONES: HEART_MILESTONES,
    DEX_MILESTONES: DEX_MILESTONES,
    getData: function () { return loadIsland(); },
    peekData: function () { return isl; },
    getUiState: function () { return ui; },
    getEnvironment: getEnvironment,
    getStudyLinkStatus: getStudyLinkStatus,
    isStageReqMet: isStageReqMet,
    calcIslandRank: calcIslandRank,
    calcDecorBonus: calcDecorBonus,
    evaluateRoom: evaluateRoom,
    getDexSummary: getDexSummary,
    claimDexMilestone: claimDexMilestone,
    checkResidentMilestones: checkResidentMilestones,
    grantReward: grantReward,
    terraformTile: terraformTile,
    plantFlower: plantFlower,
    waterFlowerPlot: waterFlowerPlot,
    advanceIslandDay: advanceIslandDay,
    MARCHE_CROPS: MARCHE_CROPS,
    plantMarcheCrop: plantMarcheCrop,
    applyCompostToPlot: applyCompostToPlot,
    harvestMarchePlot: harvestMarchePlot,
    shipMarcheCrop: shipMarcheCrop,
    recycleCompostAction: recycleCompostAction,
    getMarcheCropPrice: getMarcheCropPrice,
    setViewMode: function (m) { ui.viewMode = m === "2d" ? "2d" : "3d"; return ui.viewMode; },
    getHeroName: getIslandHeroName,
    setHeroName: setIslandHeroName,
    drawWorld: drawWorld,
    buyTurnips: buyTurnips,
    sellTurnips: sellTurnips,
    stepTurnipSlot: stepTurnipSlot,
    payHomeLoan: payHomeLoan,
    judgeArtOffer: judgeArtOffer,
    cookRecipe: cookRecipe,
    craftDiy: craftDiy,
    scoutCampVisitor: scoutCampVisitor,
    catchFishAction: catchFishAction,
    catchBugAction: catchBugAction,
    diveSeaAction: diveSeaAction,
    directDigFossil: directDigFossil,
    directDonateMuseum: directDonateMuseum,
    warpToIslandZone: warpToIslandZone,
    triggerNearestAction: triggerNearestAction,
    getZones: function () { return ISLAND_ZONES; },
    setTab: function (t) { ui.tab = t; var m = document.getElementById("v16-island-modal"); if (m) renderInto(m, true); },
    setTool: function (t) { ui.tool = t; var m = document.getElementById("v16-island-modal"); if (m) renderInto(m, true); },
    rerender: function () { var m = document.getElementById("v16-island-modal"); if (m) renderInto(m, true); },
    open: open,
    close: close
  };
})();
/* V16_ANIMAL_ISLAND_END */
