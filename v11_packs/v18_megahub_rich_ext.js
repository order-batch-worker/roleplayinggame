/* v18_megahub_rich_ext.js - MegaHub 8-Title ~5x Content Expansion & Cross-Title Missions (Phase 23) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18MegaHubRichExt && SL.V18MegaHubRichExt._ver >= 1) return;

  var MISSION_STORE_KEY = "sl_v18_megahub_missions_v1";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pushUniqueBy(arr, items, key) {
    if (!Array.isArray(arr) || !Array.isArray(items)) return 0;
    var seen = Object.create(null);
    for (var i = 0; i < arr.length; i++) {
      var k = key ? (arr[i] && arr[i][key]) : arr[i];
      if (k != null) seen[String(k)] = true;
    }
    var added = 0;
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      var ik = key ? (it && it[key]) : it;
      if (ik == null || seen[String(ik)]) continue;
      seen[String(ik)] = true;
      arr.push(it);
      added++;
    }
    return added;
  }

  // ==========================================================================
  // 1. ジャンプアクション4作：高速2択ゲート40問追加（10 → 50問）
  // ==========================================================================
  var EXTRA_GATE_PROMPTS = [
    { q: "8 × 9 = ?",              top: { t: "72", ok: true },        bot: { t: "63", ok: false } },
    { q: "15 × 4 = ?",             top: { t: "56", ok: false },       bot: { t: "60", ok: true } },
    { q: "144 ÷ 12 = ?",           top: { t: "12", ok: true },        bot: { t: "14", ok: false } },
    { q: "四角形の内角の和",        top: { t: "180°", ok: false },     bot: { t: "360°", ok: true } },
    { q: "五角形の内角の和",        top: { t: "540°", ok: true },      bot: { t: "450°", ok: false } },
    { q: "2の5乗は？",             top: { t: "16", ok: false },       bot: { t: "32", ok: true } },
    { q: "√81 は？",               top: { t: "9", ok: true },         bot: { t: "8", ok: false } },
    { q: "1/5 を小数で",           top: { t: "0.5", ok: false },      bot: { t: "0.2", ok: true } },
    { q: "1/8 を小数で",           top: { t: "0.125", ok: true },     bot: { t: "0.18", ok: false } },
    { q: "素数はどっち？(21/23)",  top: { t: "21", ok: false },       bot: { t: "23", ok: true } },
    { q: "素数はどっち？(27/29)",  top: { t: "29", ok: true },        bot: { t: "27", ok: false } },
    { q: "1時間は何秒？",          top: { t: "600秒", ok: false },    bot: { t: "3600秒", ok: true } },
    { q: "円の面積の公式",         top: { t: "半径×半径×π", ok: true }, bot: { t: "直径×π", ok: false } },
    { q: "(-3) × (-4) = ?",        top: { t: "-12", ok: false },      bot: { t: "+12", ok: true } },
    { q: "二酸化炭素の化学式",     top: { t: "CO2", ok: true },       bot: { t: "O2", ok: false } },
    { q: "酸素の化学式",           top: { t: "H2", ok: false },       bot: { t: "O2", ok: true } },
    { q: "食塩の化学式",           top: { t: "NaCl", ok: true },      bot: { t: "HCl", ok: false } },
    { q: "電流の単位は？",         top: { t: "V(ボルト)", ok: false },bot: { t: "A(アンペア)", ok: true } },
    { q: "電圧の単位は？",         top: { t: "V(ボルト)", ok: true }, bot: { t: "Ω(オーム)", ok: false } },
    { q: "抵抗の単位は？",         top: { t: "W(ワット)", ok: false },bot: { t: "Ω(オーム)", ok: true } },
    { q: "植物が養分を作る働き",   top: { t: "光合成", ok: true },    bot: { t: "蒸散", ok: false } },
    { q: "示準化石の代表",         top: { t: "サンゴ", ok: false },   bot: { t: "アンモナイト", ok: true } },
    { q: "太陽に最も近い惑星",     top: { t: "水星", ok: true },      bot: { t: "金星", ok: false } },
    { q: "日本最大の湖は？",       top: { t: "霞ヶ浦", ok: false },   bot: { t: "琵琶湖", ok: true } },
    { q: "日本一高い山は？",       top: { t: "富士山", ok: true },    bot: { t: "北岳", ok: false } },
    { q: "日本の最南端の島",       top: { t: "与那国島", ok: false }, bot: { t: "沖ノ鳥島", ok: true } },
    { q: "日本の最東端の島",       top: { t: "南鳥島", ok: true },    bot: { t: "択捉島", ok: false } },
    { q: "国会の最高機関性",       top: { t: "行政機関", ok: false }, bot: { t: "国権の最高機関", ok: true } },
    { q: "法律をつくる機関",       top: { t: "国会", ok: true },      bot: { t: "裁判所", ok: false } },
    { q: "大化の改新は西暦何年",   top: { t: "710年", ok: false },    bot: { t: "645年", ok: true } },
    { q: "平安京遷都は何年？",     top: { t: "794年", ok: true },     bot: { t: "710年", ok: false } },
    { q: "関ヶ原の戦いは何年？",   top: { t: "1603年", ok: false },   bot: { t: "1600年", ok: true } },
    { q: "英語: museum",           top: { t: "博物館", ok: true },    bot: { t: "音楽室", ok: false } },
    { q: "英語: environment",      top: { t: "実験", ok: false },     bot: { t: "環境", ok: true } },
    { q: "英語: history",          top: { t: "歴史", ok: true },      bot: { t: "地理", ok: false } },
    { q: "英語: future",           top: { t: "過去", ok: false },     bot: { t: "未来", ok: true } },
    { q: "英語: mountain",         top: { t: "山", ok: true },        bot: { t: "川", ok: false } },
    { q: "英語: ocean",            top: { t: "島", ok: false },       bot: { t: "大洋・海", ok: true } },
    { q: "「温故知新」の意味",     top: { t: "古きを学び新しきを知る", ok: true }, bot: { t: "古い物を捨てる", ok: false } },
    { q: "「一期一会」の意味",     top: { t: "毎日同じことのくり返し", ok: false }, bot: { t: "一生に一度の出会いを大切に", ok: true } }
  ];

  // ==========================================================================
  // 2. 星玉ドロップ・チェインRPG：5ダンジョン（計25敵）＋新スキル8種（4 → 12種）
  // ==========================================================================
  var DROP_DUNGEONS = [
    {
      id: "dg_1_star",
      name: "① はじまりの星神殿（初級）",
      badge: "標準5連戦",
      waves: [
        { name: "星くずスライム隊", icon: "🫧", attr: 2, hp: 520,  atk: 110, cd: 2 },
        { name: "蒼海の珊瑚ゴーレム", icon: "🦀", attr: 1, hp: 780,  atk: 145, cd: 2 },
        { name: "紅蓮の知恵ドラゴン", icon: "🐉", attr: 0, hp: 1080, atk: 180, cd: 2 },
        { name: "月影の賢者ナイト",   icon: "🦉", attr: 4, hp: 1420, atk: 215, cd: 2 },
        { name: "星輝の古代守護王",   icon: "👑", attr: 3, hp: 1950, atk: 260, cd: 2 }
      ]
    },
    {
      id: "dg_2_ocean",
      name: "② 蒼海の深淵神殿（中級）",
      badge: "水・木中心",
      waves: [
        { name: "うず潮クラゲ群",   icon: "🪼", attr: 1, hp: 680,  atk: 130, cd: 2 },
        { name: "深海アンコウ衛兵", icon: "🐟", attr: 1, hp: 960,  atk: 165, cd: 2 },
        { name: "大樹の守り手",     icon: "🌳", attr: 2, hp: 1280, atk: 195, cd: 2 },
        { name: "蒼龍の氷牙",       icon: "🐉", attr: 1, hp: 1680, atk: 230, cd: 2 },
        { name: "海王リヴァイア",   icon: "🔱", attr: 1, hp: 2350, atk: 280, cd: 2 }
      ]
    },
    {
      id: "dg_3_volcano",
      name: "③ 紅蓮の溶岩要塞（上級）",
      badge: "火・闇中心",
      waves: [
        { name: "溶岩インプ隊",     icon: "🔥", attr: 0, hp: 820,  atk: 155, cd: 2 },
        { name: "黒曜の甲冑兵",     icon: "🛡️", attr: 4, hp: 1180, atk: 190, cd: 2 },
        { name: "業火の不死鳥",     icon: "🦅", attr: 0, hp: 1560, atk: 225, cd: 2 },
        { name: "冥炎の魔導師",     icon: "🧙", attr: 4, hp: 1980, atk: 260, cd: 2 },
        { name: "紅蓮覇王イグニス", icon: "🌋", attr: 0, hp: 2780, atk: 310, cd: 2 }
      ]
    },
    {
      id: "dg_4_sanctuary",
      name: "④ 天空の光闇聖域（超級）",
      badge: "光・闇激戦",
      waves: [
        { name: "星光ペガサス",     icon: "🦄", attr: 3, hp: 980,  atk: 175, cd: 2 },
        { name: "宵闇のクロウ",     icon: "🐦", attr: 4, hp: 1380, atk: 210, cd: 2 },
        { name: "白銀の聖騎士",     icon: "⚔️", attr: 3, hp: 1840, atk: 250, cd: 2 },
        { name: "常闇の星喰い",     icon: "🌑", attr: 4, hp: 2320, atk: 285, cd: 2 },
        { name: "双極の天秤神",     icon: "⚖️", attr: 3, hp: 3250, atk: 335, cd: 2 }
      ]
    },
    {
      id: "dg_5_galaxy",
      name: "⑤ 銀河創世の試練（星王級）",
      badge: "最高難度",
      waves: [
        { name: "彗星グリフォン",   icon: "☄️", attr: 2, hp: 1200, atk: 195, cd: 2 },
        { name: "超新星タイタン",   icon: "💥", attr: 0, hp: 1680, atk: 235, cd: 2 },
        { name: "星雲クラーケン",   icon: "🐙", attr: 1, hp: 2180, atk: 275, cd: 2 },
        { name: "時空の賢者ゼロ",   icon: "⏳", attr: 4, hp: 2780, atk: 315, cd: 2 },
        { name: "銀河創世龍アストラル", icon: "🌌", attr: 3, hp: 3900, atk: 365, cd: 2 }
      ]
    }
  ];

  var EXTRA_DROP_SKILLS = [
    { id: "conv_water", icon: "💧", name: "蒼海変換", subj: "社会", need: 3, desc: "火ドロップを水へ変換＆全攻撃1.45倍",
      effect: function (st) { for (var i = 0; i < st.board.length; i++) if (st.board[i] === 0) st.board[i] = 1; st.buffAll = Math.max(st.buffAll, 1.45); st.msg = "💧 蒼海変換発動！火ドロップが水になり全攻撃1.45倍！"; } },
    { id: "conv_wood",  icon: "🌿", name: "新緑変換", subj: "理科", need: 3, desc: "水ドロップを木へ変換＆HP220回復",
      effect: function (st) { for (var i = 0; i < st.board.length; i++) if (st.board[i] === 1) st.board[i] = 2; st.hp = Math.min(st.maxHp, st.hp + 220); st.msg = "🌿 新緑変換発動！水→木変換＆HP+220回復！"; } },
    { id: "conv_light", icon: "✨", name: "閃光変換", subj: "英語", need: 3, desc: "闇ドロップを光へ変換＆全攻撃1.5倍",
      effect: function (st) { for (var i = 0; i < st.board.length; i++) if (st.board[i] === 4) st.board[i] = 3; st.buffAll = Math.max(st.buffAll, 1.5); st.msg = "✨ 閃光変換発動！闇→光変換＆全攻撃1.5倍！"; } },
    { id: "conv_dark",  icon: "🌙", name: "月影変換", subj: "国語", need: 3, desc: "光ドロップを闇へ変換＆敵ターン+1",
      effect: function (st) { for (var i = 0; i < st.board.length; i++) if (st.board[i] === 3) st.board[i] = 4; st.enemy.cd += 1; st.msg = "🌙 月影変換発動！光→闇変換＆敵の行動ターン+1！"; } },
    { id: "star_laser", icon: "⚡", name: "知恵の固定砲", subj: "算数", need: 4, desc: "敵へ防御無視450ダメージ＆操作+2秒",
      effect: function (st) { st.enemy.hp = Math.max(1, st.enemy.hp - 450); st.moveSec = Math.max(st.moveSec, 8.0); st.msg = "⚡ 知恵の固定砲！敵へ450固定ダメージ＆操作時間8秒！"; } },
    { id: "board_tidy", icon: "🌀", name: "星雲リフレッシュ", subj: "理科", need: 4, desc: "盤面を3色陣（水・木・回復）へ整列！",
      effect: function (st) { var pat = [1, 2, 5]; for (var i = 0; i < st.board.length; i++) st.board[i] = pat[(i + Math.floor(i / 6)) % 3]; st.buffAll = Math.max(st.buffAll, 1.45); st.msg = "🌀 星雲リフレッシュ！水・木・回復の3色陣を展開！"; } },
    { id: "iron_guard", icon: "🛡️", name: "星盾の威嚇", subj: "社会", need: 4, desc: "敵の行動ターン+2延長＆HP350回復",
      effect: function (st) { st.enemy.cd += 2; st.hp = Math.min(st.maxHp, st.hp + 350); st.msg = "🛡️ 星盾の威嚇！敵の行動ターン+2延長＆HP+350回復！"; } },
    { id: "cosmic_burst", icon: "🌌", name: "銀河超覚醒", subj: "総合", need: 6, desc: "操作12秒＆全攻撃2.2倍＆HP全回復！",
      effect: function (st) { st.moveSec = 12.0; st.buffAll = 2.2; st.hp = st.maxHp; st.msg = "🌌 銀河超覚醒！操作12秒・全攻撃2.2倍・HP全回復！"; } }
  ];

  // ==========================================================================
  // 3. ぷるぷる星ゼリー連鎖バトル：個性派ライバル9体追加（3 → 12体）
  // ==========================================================================
  var EXTRA_JELLY_DIFFS = [
    { id: "rookie_momo",   name: "見習いウサギ・モモ",   cpuHp: 320,  cpuRate: 0.16, dropMs: 760 },
    { id: "aqua_kawa",     name: "蒼海のラッコル",       cpuHp: 480,  cpuRate: 0.25, dropMs: 620 },
    { id: "forest_pao",    name: "竹林のパンダ・パオ",   cpuHp: 560,  cpuRate: 0.29, dropMs: 580 },
    { id: "spark_raika",   name: "雷光のライカ",         cpuHp: 740,  cpuRate: 0.38, dropMs: 480 },
    { id: "wind_hayate",   name: "疾風のハヤテ",         cpuHp: 840,  cpuRate: 0.43, dropMs: 440 },
    { id: "sage_fuku",     name: "星詠の賢者フクスケ",   cpuHp: 1080, cpuRate: 0.52, dropMs: 360 },
    { id: "flame_homura",  name: "紅蓮師範ホムラ",       cpuHp: 1240, cpuRate: 0.56, dropMs: 330 },
    { id: "champ_astra",   name: "王者アストラ",         cpuHp: 1450, cpuRate: 0.62, dropMs: 300 },
    { id: "cosmic_master", name: "銀河連鎖マスターΩ",    cpuHp: 1750, cpuRate: 0.68, dropMs: 265 }
  ];

  // ==========================================================================
  // 4. ホシモン・リーグ：新技30種（15→45）、新種族72種（24→96）、新エリア10（5→15）、新道場8（8→16）
  // ==========================================================================
  var EXTRA_MOVES = {
    flame_dash:  { name: "フレイムダッシュ", type: "fire",  pow: 56, pp: 16, kind: "atk" },
    magma_burst: { name: "マグマバースト",   type: "fire",  pow: 88, pp: 6,  kind: "atk" },
    solar_blaze: { name: "ソーラーブレイズ", type: "fire",  pow: 96, pp: 5,  kind: "atk" },
    ember_guard: { name: "ほのおのまもり",   type: "fire",  pow: 0,  pp: 12, kind: "buff" },
    fire_spin2:  { name: "かえんうずしお",   type: "fire",  pow: 64, pp: 14, kind: "atk" },
    aqua_jet:    { name: "アクアジェット",   type: "water", pow: 54, pp: 18, kind: "atk" },
    coral_wave:  { name: "サンゴウェーブ",   type: "water", pow: 68, pp: 12, kind: "atk" },
    abyss_surge: { name: "しんかいサージ",   type: "water", pow: 90, pp: 6,  kind: "atk" },
    mist_heal:   { name: "しおかぜのいやし", type: "water", pow: 0,  pp: 10, kind: "heal" },
    ice_prism:   { name: "ひょうけつプリズム",type: "water",pow: 82, pp: 8,  kind: "atk" },
    vine_whip2:  { name: "つるのれんげき",   type: "grass", pow: 54, pp: 18, kind: "atk" },
    petal_dance: { name: "はなふぶきのまい", type: "grass", pow: 72, pp: 12, kind: "atk" },
    forest_roar: { name: "だいじゅのいぶき", type: "grass", pow: 90, pp: 6,  kind: "atk" },
    seed_bless:  { name: "めぐみのタネ",     type: "grass", pow: 0,  pp: 12, kind: "heal" },
    bamboo_edge: { name: "たけばやしエッジ", type: "grass", pow: 66, pp: 14, kind: "atk" },
    volt_dash:   { name: "ボルトダッシュ",   type: "volt",  pow: 56, pp: 18, kind: "atk" },
    plasma_arc:  { name: "プラズマアーク",   type: "volt",  pow: 72, pp: 12, kind: "atk" },
    ion_storm:   { name: "イオンストーム",   type: "volt",  pow: 92, pp: 6,  kind: "atk" },
    charge_up:   { name: "でんきチャージ",   type: "volt",  pow: 0,  pp: 14, kind: "buff" },
    magnet_ray:  { name: "じりょくビーム",   type: "volt",  pow: 64, pp: 14, kind: "atk" },
    aero_slash:  { name: "エアロスラッシュ", type: "wind",  pow: 56, pp: 18, kind: "atk" },
    sky_spiral:  { name: "スカイスパイラル", type: "wind",  pow: 72, pp: 12, kind: "atk" },
    cyclone_x:   { name: "サイクロンゼロ",   type: "wind",  pow: 90, pp: 6,  kind: "atk" },
    tailwind_b:  { name: "おいかぜブースト", type: "wind",  pow: 0,  pp: 14, kind: "buff" },
    feather_cut: { name: "フェザーカッター", type: "wind",  pow: 64, pp: 14, kind: "atk" },
    comet_shot:  { name: "コメットショット", type: "star",  pow: 62, pp: 14, kind: "atk" },
    nebula_ray:  { name: "ネビュラレイ",     type: "star",  pow: 78, pp: 10, kind: "atk" },
    quasar_nova: { name: "クエーサーノヴァ", type: "star",  pow: 96, pp: 5,  kind: "atk" },
    star_prayer: { name: "ほしぞらのいのり", type: "star",  pow: 0,  pp: 10, kind: "heal" },
    wisdom_aura: { name: "ちえのオーラ",     type: "star",  pow: 0,  pp: 12, kind: "buff" }
  };

  var EXTRA_SPECIES_RAW = [
    [25,"コヒノコ","🐥","fire",48,55,44,54,10,"hm_26",["tackle","ember","flame_dash","ember_guard"]],
    [26,"ホウオウマル","🔥","fire",82,92,72,84,0,null,["flame_dash","flare","magma_burst","ember_guard"]],
    [27,"カザンガメ","🐢","fire",58,52,60,36,12,"hm_28",["tackle","ember","fire_spin2","ember_guard"]],
    [28,"マグマドン","🌋","fire",94,86,90,56,0,null,["fire_spin2","magma_burst","solar_blaze","ember_guard"]],
    [29,"ヒバナネコ","🐱","fire",46,58,42,62,11,"hm_30",["tackle","ember","flame_dash","focus"]],
    [30,"シャクネツコ","🐆","fire",78,94,68,94,0,null,["flame_dash","flare","solar_blaze","focus"]],
    [31,"ランタンボ","🏮","fire",52,56,50,48,12,"hm_32",["tackle","ember","fire_spin2","starlight"]],
    [32,"ホシビダイオウ","☄️","fire",84,90,78,76,0,null,["fire_spin2","magma_burst","nebula_ray","wisdom_aura"]],
    [33,"アツアツリ","🐿️","fire",45,54,44,60,11,"hm_34",["tackle","ember","flame_dash","focus"]],
    [34,"ブレイズリス","🦊","fire",76,88,70,90,0,null,["flame_dash","flare","magma_burst","comet_shot"]],
    [35,"カエンバチ","🐝","fire",48,60,42,64,13,"hm_36",["tackle","ember","fire_spin2","aero_slash"]],
    [36,"イグニホーン","🐉","fire",88,96,76,86,0,null,["flare","magma_burst","solar_blaze","sky_spiral"]],
    [37,"シズクン","💧","water",52,48,50,52,10,"hm_38",["tackle","splash","aqua_jet","mist_heal"]],
    [38,"スプラッシュン","🐬","water",84,84,78,86,0,null,["aqua_jet","tidal","abyss_surge","mist_heal"]],
    [39,"ラッコポン","🦦","water",50,54,48,54,11,"hm_40",["tackle","splash","coral_wave","mist_heal"]],
    [40,"カイリュウオ","🐳","water",92,88,84,74,0,null,["coral_wave","tidal","abyss_surge","ice_prism"]],
    [41,"コオリペン","🐧","water",50,52,52,50,12,"hm_42",["tackle","splash","aqua_jet","ice_prism"]],
    [42,"ブリザペン","❄️","water",84,88,80,82,0,null,["aqua_jet","ice_prism","abyss_surge","focus"]],
    [43,"クラゲリン","🪼","water",54,50,54,46,11,"hm_44",["tackle","splash","coral_wave","mist_heal"]],
    [44,"オーシャンベル","🐚","water",88,82,88,70,0,null,["coral_wave","tidal","mist_heal","nebula_ray"]],
    [45,"ナミノリガモ","🦆","water",48,52,46,58,12,"hm_46",["tackle","splash","aqua_jet","aero_slash"]],
    [46,"セイルスワン","🦢","water",80,86,74,88,0,null,["aqua_jet","tidal","sky_spiral","mist_heal"]],
    [47,"マリンタツ","🐠","water",46,56,48,56,13,"hm_48",["tackle","splash","coral_wave","starlight"]],
    [48,"ポセイドンタツ","🐉","water",86,94,80,84,0,null,["coral_wave","abyss_surge","ice_prism","galaxy"]],
    [49,"タケノコッピ","🎋","grass",54,50,52,48,10,"hm_50",["tackle","leaf","bamboo_edge","seed_bless"]],
    [50,"バンブーパンダ","🐼","grass",90,86,86,70,0,null,["bamboo_edge","bloom","forest_roar","seed_bless"]],
    [51,"ツボミッチ","🌷","grass",48,52,48,54,11,"hm_52",["tackle","leaf","petal_dance","healwave"]],
    [52,"サクラヒメ","🌸","grass",82,88,78,86,0,null,["petal_dance","bloom","forest_roar","healwave"]],
    [53,"ドングリン","🌰","grass",56,48,58,40,12,"hm_54",["tackle","leaf","vine_whip2","seed_bless"]],
    [54,"オークタイタン","🌳","grass",96,88,92,58,0,null,["vine_whip2","bloom","forest_roar","seed_bless"]],
    [55,"ワカバガエル","🐸","grass",50,52,48,56,11,"hm_56",["tackle","leaf","vine_whip2","aqua_jet"]],
    [56,"スイレンガエル","🪷","grass",84,86,78,84,0,null,["vine_whip2","petal_dance","coral_wave","seed_bless"]],
    [57,"ハーブネコ","🐈","grass",48,54,46,60,12,"hm_58",["tackle","leaf","petal_dance","focus"]],
    [58,"ミントレオ","🦁","grass",82,90,74,88,0,null,["petal_dance","bloom","forest_roar","wisdom_aura"]],
    [59,"コケガメ","🐢","grass",58,48,60,36,13,"hm_60",["tackle","leaf","bamboo_edge","healwave"]],
    [60,"ガイアトータス","⛰️","grass",96,86,94,54,0,null,["bamboo_edge","forest_roar","healwave","quasar_nova"]],
    [61,"パチコギ","🐕","volt",46,56,44,62,10,"hm_62",["tackle","spark","volt_dash","charge_up"]],
    [62,"ライデンイヌ","🐺","volt",78,92,70,92,0,null,["volt_dash","thunder","ion_storm","charge_up"]],
    [63,"デンキウナ","🐍","volt",50,58,46,56,11,"hm_64",["tackle","spark","plasma_arc","aqua_jet"]],
    [64,"ボルトリバイア","⚡","volt",84,94,74,86,0,null,["plasma_arc","thunder","ion_storm","tidal"]],
    [65,"マグネロボ","🤖","volt",54,54,58,44,12,"hm_66",["tackle","spark","magnet_ray","charge_up"]],
    [66,"ギガマグネット","🧲","volt",88,90,88,68,0,null,["magnet_ray","plasma_arc","ion_storm","charge_up"]],
    [67,"ホタルン","✨","volt",44,54,42,64,11,"hm_68",["tackle","spark","volt_dash","star_prayer"]],
    [68,"ルミナスモス","🦋","volt",76,88,70,94,0,null,["plasma_arc","thunder","nebula_ray","star_prayer"]],
    [69,"カミナリザル","🐒","volt",48,58,46,62,12,"hm_70",["tackle","spark","volt_dash","focus"]],
    [70,"サンダーコング","🦍","volt",86,96,78,84,0,null,["volt_dash","thunder","ion_storm","focus"]],
    [71,"スパークペン","🐧","volt",48,54,48,58,13,"hm_72",["tackle","spark","magnet_ray","ice_prism"]],
    [72,"オーロラボルト","🌌","volt",84,94,76,92,0,null,["plasma_arc","ion_storm","ice_prism","quasar_nova"]],
    [73,"フワフワタ","☁️","wind",50,48,48,60,10,"hm_74",["tackle","gust","aero_slash","tailwind_b"]],
    [74,"セキランウン","🌩️","wind",84,86,78,88,0,null,["aero_slash","tempest","cyclone_x","tailwind_b"]],
    [75,"ツバメッコ","🐦","wind",44,54,42,68,11,"hm_76",["tackle","gust","feather_cut","tailwind_b"]],
    [76,"マッハファルコン","🦅","wind",76,92,68,98,0,null,["feather_cut","sky_spiral","cyclone_x","tailwind_b"]],
    [77,"モモンガゼ","🐿️","wind",46,52,44,64,12,"hm_78",["tackle","gust","aero_slash","focus"]],
    [78,"スカイグライダー","🦊","wind",80,88,72,94,0,null,["aero_slash","sky_spiral","tempest","comet_shot"]],
    [79,"タンポポリン","🌼","wind",48,50,48,58,11,"hm_80",["tackle","gust","feather_cut","seed_bless"]],
    [80,"フローラウィンド","🌬️","wind",82,84,76,90,0,null,["sky_spiral","cyclone_x","petal_dance","seed_bless"]],
    [81,"カゼトンボ","🪰","wind",46,56,44,66,12,"hm_82",["tackle","gust","aero_slash","volt_dash"]],
    [82,"ソニックヤンマ","🐉","wind",80,92,72,96,0,null,["aero_slash","sky_spiral","cyclone_x","plasma_arc"]],
    [83,"テンマッコ","🐴","wind",52,56,50,62,13,"hm_84",["tackle","gust","feather_cut","starlight"]],
    [84,"ペガサス王","🦄","wind",88,94,80,96,0,null,["sky_spiral","cyclone_x","nebula_ray","star_prayer"]],
    [85,"キラリン","🌟","star",50,54,50,56,10,"hm_86",["tackle","starlight","comet_shot","wisdom_aura"]],
    [86,"ステラナイト","⚔️","star",86,94,82,88,0,null,["comet_shot","nebula_ray","quasar_nova","wisdom_aura"]],
    [87,"スイセイウサ","🐰","star",48,56,46,62,11,"hm_88",["tackle","starlight","comet_shot","star_prayer"]],
    [88,"ルナプリンス","🌙","star",82,92,78,92,0,null,["comet_shot","nebula_ray","galaxy","star_prayer"]],
    [89,"ミカヅキフク","🦉","star",52,58,50,54,12,"hm_90",["tackle","starlight","nebula_ray","wisdom_aura"]],
    [90,"アストロ賢者","🧙","star",88,96,84,86,0,null,["nebula_ray","galaxy","quasar_nova","wisdom_aura"]],
    [91,"メテオガメ","🐢","star",58,52,60,42,12,"hm_92",["tackle","starlight","comet_shot","star_prayer"]],
    [92,"プラネットドン","🪐","star",96,90,94,66,0,null,["comet_shot","galaxy","quasar_nova","star_prayer"]],
    [93,"プリズムフォックス","🦊","star",48,58,46,64,13,"hm_94",["tackle","starlight","comet_shot","plasma_arc"]],
    [94,"オーロラキツネ","🌈","star",84,96,78,94,0,null,["nebula_ray","quasar_nova","ion_storm","wisdom_aura"]],
    [95,"ギンガベビー","🐉","star",54,60,54,58,15,"hm_96",["tackle","starlight","comet_shot","galaxy"]],
    [96,"オリオン創世龍","👑","star",98,99,90,94,0,null,["nebula_ray","galaxy","quasar_nova","star_prayer"]]
  ];

  var EXTRA_SPECIES = EXTRA_SPECIES_RAW.map(function (r) {
    return {
      id: "hm_" + r[0], no: r[0], name: r[1], icon: r[2], type: r[3],
      hp: r[4], atk: r[5], def: r[6], spd: r[7], evoLv: r[8], evoTo: r[9], moves: r[10]
    };
  });

  var EXTRA_WILD_AREAS = [
    { id: "bamboo_forest", name: "竹林のささやき森",     lvMin: 5,  lvMax: 9,  pool: ["hm_49","hm_51","hm_53","hm_73","hm_79"] },
    { id: "coral_reef",    name: "サンゴ礁の青海溝",     lvMin: 7,  lvMax: 11, pool: ["hm_37","hm_39","hm_43","hm_45","hm_47"] },
    { id: "lava_cave",     name: "マグマ結晶洞窟",       lvMin: 10, lvMax: 14, pool: ["hm_25","hm_27","hm_29","hm_31","hm_33"] },
    { id: "glacier_bay",   name: "氷河オーロラ湾",       lvMin: 12, lvMax: 16, pool: ["hm_41","hm_42","hm_71","hm_72","hm_85"] },
    { id: "thunder_spire", name: "プラズマ雷鳴塔",       lvMin: 14, lvMax: 18, pool: ["hm_61","hm_63","hm_65","hm_67","hm_69"] },
    { id: "wind_valley",   name: "大渓谷スカイロード",   lvMin: 15, lvMax: 19, pool: ["hm_75","hm_77","hm_81","hm_83","hm_76"] },
    { id: "ancient_woods", name: "古代樹の聖域",         lvMin: 16, lvMax: 21, pool: ["hm_50","hm_52","hm_54","hm_56","hm_58","hm_60"] },
    { id: "meteor_crater", name: "流星クレーター盆地",   lvMin: 18, lvMax: 23, pool: ["hm_35","hm_36","hm_87","hm_89","hm_91","hm_93"] },
    { id: "nebula_garden", name: "星雲プリズム庭園",     lvMin: 21, lvMax: 26, pool: ["hm_86","hm_88","hm_90","hm_92","hm_94","hm_95"] },
    { id: "origin_throne", name: "創世の銀河神殿(超レア)", lvMin: 24, lvMax: 30, pool: ["hm_26","hm_48","hm_60","hm_72","hm_84","hm_96"] }
  ];

  var EXTRA_DOJOS = [
    { id: "dojo_9",  badge: "🎋竹林バッジ",   name: "第9道場：竹林の師範パオ",     subj: "理科", type: "grass", team: [["hm_50", 21], ["hm_54", 22]] },
    { id: "dojo_10", badge: "🪸珊瑚バッジ",   name: "第10道場：深海の師範マリン",  subj: "社会", type: "water", team: [["hm_38", 22], ["hm_48", 23]] },
    { id: "dojo_11", badge: "🌋溶岩バッジ",   name: "第11道場：火山の師範マグマ",  subj: "算数", type: "fire",  team: [["hm_28", 23], ["hm_36", 24]] },
    { id: "dojo_12", badge: "🧲磁力バッジ",   name: "第12道場：電磁の師範ボルト",  subj: "理科", type: "volt",  team: [["hm_66", 24], ["hm_72", 25]] },
    { id: "dojo_13", badge: "🦅蒼天バッジ",   name: "第13道場：天空の師範ツバサ",  subj: "英語", type: "wind",  team: [["hm_76", 25], ["hm_84", 26]] },
    { id: "dojo_14", badge: "🌙月光バッジ",   name: "第14道場：月影の師範セレネ",  subj: "国語", type: "star",  team: [["hm_88", 26], ["hm_90", 27]] },
    { id: "dojo_15", badge: "🌈極光バッジ",   name: "第15道場：極光の師範オーロラ",subj: "総合", type: "star",  team: [["hm_92", 27], ["hm_94", 28]] },
    { id: "dojo_16", badge: "🪐創世バッジ",   name: "第16道場：創世の師範オリオン",subj: "総合", type: "star",  team: [["hm_86", 29], ["hm_96", 30]] }
  ];

  // ==========================================================================
  // 5. クラフト・バース：公式コース12追加（3→15）、施設18追加（6→24）、アバター各18追加（6→24）
  // ==========================================================================
  var EXTRA_COURSES = [
    { id: "preset_c04", title: "④ 星空ステップ基礎（公式）", grid: [
      "..............G.",".............###",".........C......","........###.....","....C...........","...###...Q......","........###..C..","............###.",".S..C...J.......","################"
    ]},
    { id: "preset_c05", title: "⑤ 二連ジャンプ渓谷（公式）", grid: [
      ".............G..","............####",".......C........","......####......","..C.......J.....",".####....####...","......C.........",".....###...Q....",".S..J..^..###...","#####..#..######"
    ]},
    { id: "preset_c06", title: "⑥ クイズ回廊タワー（公式）", grid: [
      "..G.............","####............",".....C..Q.......","....######......","...........C..Q.","..........######","....J..C........","...#####........",".S..Q....^...J..","################"
    ]},
    { id: "preset_c07", title: "⑦ バネ連跳びスカイ（公式）", grid: [
      "..............G.",".............###","..........J.....",".........###....",".....C..........","....###..J......","........###..C..","..J.........###.",".S..^..C..^.....","###..#####..####"
    ]},
    { id: "preset_c08", title: "⑧ ジグザグ登頂塔（公式）", grid: [
      ".G..............","###.............","....C...Q.......","...######.......","...........C....","..........####..","...C..J.........","..#####.........",".S.....^..C..J..","################"
    ]},
    { id: "preset_c09", title: "⑨ コイン満天ロード（公式）", grid: [
      "..............G.",".............###","..C..C..Q..C....",".############...","................","....C..J..C.....","...#########....","............J...",".S..C..C..^.....","################"
    ]},
    { id: "preset_c10", title: "⑩ 溶岩トゲ越え試練（公式）", grid: [
      "..............G.",".............###","........C..Q....",".......######...","..C.............",".####..J........","......###..C....","..........###...",".S..^..J..^^..J.","####..####..####"
    ]},
    { id: "preset_c11", title: "⑪ ダブルゲート神殿（公式）", grid: [
      ".............G..","............####",".....Q..C.......","....######......","...........Q..C.","..........######","...C..J.........","..#####..C......",".S...^..###..J..","################"
    ]},
    { id: "preset_c12", title: "⑫ 天空浮島ホップ（公式）", grid: [
      "..............G.",".............###",".......C........","......###..C....","..C.......###...",".###..J.........",".....###........",".........J..C...",".S..J...###.###.","####..###..#####"
    ]},
    { id: "preset_c13", title: "⑬ 賢者の四段試練（公式）", grid: [
      "..G.............","####............",".....Q...C......","....######......","..........Q..C..",".........######.","..C..J..........",".#####...Q......",".S...^..####.J..","################"
    ]},
    { id: "preset_c14", title: "⑭ 流星スピード塔（公式）", grid: [
      "..............G.",".............###","....C..J..C.....","...#########....","................",".C..Q..C........","########...J....","..........###...",".S..J..^....C...","#####..#########"
    ]},
    { id: "preset_c15", title: "⑮ 銀河王座アスレチック（公式）", grid: [
      "..............G.",".............###","..C..Q..C..Q....",".############...","................",".....J..C..J....","....########....",".C..............","###.S.^..J..^...","################"
    ]}
  ];

  var EXTRA_TYCOON = [
    { id: "tc_bakery",  icon: "🥐", name: "焼きたて星パン工房",       baseCost: 90,      cps: 7 },
    { id: "tc_tea",     icon: "🍵", name: "和モダン抹茶スタンド",     baseCost: 260,     cps: 18 },
    { id: "tc_library", icon: "📚", name: "こども探究ミニ図書館",     baseCost: 640,     cps: 45 },
    { id: "tc_music",   icon: "🎵", name: "星空アコースティック堂",   baseCost: 1450,    cps: 105 },
    { id: "tc_garden",  icon: "🌷", name: "四季の温室ボタニカル",     baseCost: 3400,    cps: 240 },
    { id: "tc_museum",  icon: "🦕", name: "化石＆宇宙ギャラリー",     baseCost: 7800,    cps: 520 },
    { id: "tc_solar",   icon: "☀️", name: "SDGsソーラー発電所",       baseCost: 12000,   cps: 820 },
    { id: "tc_aqua",    icon: "🐠", name: "サンゴ礁アクアリウム",     baseCost: 18500,   cps: 1250 },
    { id: "tc_cinema",  icon: "🎬", name: "学びの3Dシアター館",       baseCost: 28000,   cps: 1900 },
    { id: "tc_ferris",  icon: "🎡", name: "ほしぞら大観覧車",         baseCost: 42000,   cps: 2850 },
    { id: "tc_lab",     icon: "🔬", name: "未来科学実験ラボ",         baseCost: 64000,   cps: 4300 },
    { id: "tc_obs",     icon: "🔭", name: "銀河巨大天文ドーム",       baseCost: 96000,   cps: 6500 },
    { id: "tc_train",   icon: "🚂", name: "天空リニア観光列車",       baseCost: 140000,  cps: 9600 },
    { id: "tc_arena",   icon: "🏟️", name: "ホシモン国際アリーナ",     baseCost: 210000,  cps: 14500 },
    { id: "tc_eco",     icon: "♻️", name: "循環エコシティ中枢",       baseCost: 320000,  cps: 22000 },
    { id: "tc_station", icon: "🚀", name: "宇宙エレベーター港",       baseCost: 480000,  cps: 34000 },
    { id: "tc_univ",    icon: "🎓", name: "星渡り総合大学キャンパス", baseCost: 720000,  cps: 52000 },
    { id: "tc_citadel", icon: "🌌", name: "銀河創世ワンダーパーク",   baseCost: 1100000, cps: 82000 }
  ];

  var EXTRA_HATS = ["👒","⛑️","🪖","🧙","🌈","🌟","🌸","🍀","🔥","💧","⚡","🌙","🦊","🐱","🐰","🐼","🦉","🚀"];
  var EXTRA_BODIES = ["🧑‍🔬","🧑‍🍳","🧑‍🌾","🧑‍🎤","🧑‍✈️","🧑‍🚒","🧜","🧚","🧝","🤖","🦊","🐱","🐰","🐼","🦉","🦁","🐧","🐉"];
  var EXTRA_COLORS = ["#0ea5e9","#22c55e","#ef4444","#eab308","#ec4899","#8b5cf6","#14b8a6","#f97316","#6366f1","#84cc16","#06b6d4","#d946ef","#f43f5e","#10b981","#3b82f6","#f59e0b","#a855f7","#cbd5e1"];

  // ==========================================================================
  // 6. MegaHub 全8タイトル横断ミッション＆称号（12ミッション）
  // ==========================================================================
  var CROSS_MISSIONS = [
    { id: "cm_clear_1",  icon: "🌱", title: "はじめての大型ゲーム制覇",    desc: "いずれかの大型ゲームを1回クリア",    need: 1,  kind: "clears",  pts: 40,  gold: 200 },
    { id: "cm_clear_5",  icon: "⭐", title: "ゲーム館チャレンジャー",      desc: "大型ゲームを累計5回クリア",          need: 5,  kind: "clears",  pts: 80,  gold: 400 },
    { id: "cm_clear_15", icon: "🌟", title: "ゲーム館エース",              desc: "大型ゲームを累計15回クリア",         need: 15, kind: "clears",  pts: 150, gold: 800 },
    { id: "cm_clear_30", icon: "👑", title: "大型ゲーム館グランドマスター", desc: "大型ゲームを累計30回クリア",        need: 30, kind: "clears",  pts: 300, gold: 1500 },
    { id: "cm_quiz_5",   icon: "💡", title: "ひらめき学習者",              desc: "大型ゲーム内クイズに累計5問正解",    need: 5,  kind: "quiz",    pts: 50,  gold: 250 },
    { id: "cm_quiz_20",  icon: "📖", title: "知恵の探究者",                desc: "大型ゲーム内クイズに累計20問正解",   need: 20, kind: "quiz",    pts: 120, gold: 600 },
    { id: "cm_quiz_50",  icon: "🎓", title: "マナビア博学博士",            desc: "大型ゲーム内クイズに累計50問正解",   need: 50, kind: "quiz",    pts: 250, gold: 1200 },
    { id: "cm_var_3",    icon: "🎮", title: "マルチプレイヤー",            desc: "異なる3タイトルをクリア",            need: 3,  kind: "variety", pts: 100, gold: 500 },
    { id: "cm_var_6",    icon: "🏅", title: "オールラウンダー",            desc: "異なる6タイトルをクリア",            need: 6,  kind: "variety", pts: 200, gold: 1000 },
    { id: "cm_var_8",    icon: "🏆", title: "全8タイトル完全制覇王",       desc: "全8タイトルすべてを1回以上クリア",   need: 8,  kind: "variety", pts: 450, gold: 2500 },
    { id: "cm_srank_2",  icon: "✨", title: "Sランク職人",                 desc: "2タイトル以上でSランクを獲得",       need: 2,  kind: "srank",   pts: 140, gold: 700 },
    { id: "cm_srank_5",  icon: "🌌", title: "銀河レジェンド",              desc: "5タイトル以上でSランクを獲得",       need: 5,  kind: "srank",   pts: 380, gold: 2000 }
  ];

  var claimedMissions = Object.create(null);
  var mLoaded = false;

  function loadClaimed() {
    if (mLoaded) return claimedMissions;
    mLoaded = true;
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(MISSION_STORE_KEY) : null;
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") claimedMissions = p;
      }
    } catch (_) { void _; }
    return claimedMissions;
  }

  function saveClaimed() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(MISSION_STORE_KEY, JSON.stringify(claimedMissions));
    } catch (_) { void _; }
  }

  function getMissionProgress(m) {
    var hub = SL.V17MegaHub;
    var d = hub && hub.getData ? hub.getData() : { records: {}, totalClears: 0, totalQuizOk: 0 };
    var recs = d.records || {};
    var keys = Object.keys(recs);
    if (m.kind === "clears") return d.totalClears || 0;
    if (m.kind === "quiz") return d.totalQuizOk || 0;
    if (m.kind === "variety") return keys.filter(function (k) { return (recs[k] && recs[k].clears || 0) > 0; }).length;
    if (m.kind === "srank") return keys.filter(function (k) { return recs[k] && recs[k].bestRank === "S"; }).length;
    return 0;
  }

  function claimCrossMission(mId) {
    loadClaimed();
    var m = CROSS_MISSIONS.find(function (x) { return x.id === mId; });
    if (!m) return { ok: false, msg: "ミッションが見つかりません。" };
    if (claimedMissions[m.id]) return { ok: false, msg: "すでに受け取り済みです。" };
    var cur = getMissionProgress(m);
    if (cur < m.need) return { ok: false, msg: "まだ達成していません（現在 " + cur + "/" + m.need + "）" };
    claimedMissions[m.id] = true;
    saveClaimed();
    if (SL.V17MegaHub && SL.V17MegaHub.awardReward) {
      SL.V17MegaHub.awardReward("megahub_mission_" + m.id, { pts: m.pts, gold: m.gold, score: m.pts * 10, rank: "S" });
    }
    return { ok: true, mission: m, msg: "🎉 ミッション『" + m.title + "』達成報酬を獲得！（+" + m.pts + "スターPt / +" + m.gold + "G）" };
  }

  // ==========================================================================
  // 7. 各モジュールへの一括統合
  // ==========================================================================
  var applied = false;
  var activeDropDungeonId = "dg_1_star";

  function selectDropDungeon(dgId) {
    var dg = DROP_DUNGEONS.find(function (x) { return x.id === dgId; }) || DROP_DUNGEONS[0];
    activeDropDungeonId = dg.id;
    if (SL.V17PuzzleDrop && Array.isArray(SL.V17PuzzleDrop.WAVES)) {
      var W = SL.V17PuzzleDrop.WAVES;
      W.splice.apply(W, [0, W.length].concat(dg.waves.map(function (w) { return Object.assign({}, w); })));
    }
    return dg;
  }

  function applyAllExpansions() {
    if (applied) return true;
    if (SL.V17JumpSuite && Array.isArray(SL.V17JumpSuite.GATE_PROMPTS)) {
      pushUniqueBy(SL.V17JumpSuite.GATE_PROMPTS, EXTRA_GATE_PROMPTS, "q");
    }
    if (SL.V17PuzzleDrop) {
      if (Array.isArray(SL.V17PuzzleDrop.SKILLS)) pushUniqueBy(SL.V17PuzzleDrop.SKILLS, EXTRA_DROP_SKILLS, "id");
      SL.V17PuzzleDrop.DUNGEONS = DROP_DUNGEONS;
      SL.V17PuzzleDrop.selectDungeon = selectDropDungeon;
    }
    if (SL.V17PuzzleJelly && Array.isArray(SL.V17PuzzleJelly.DIFFS)) {
      pushUniqueBy(SL.V17PuzzleJelly.DIFFS, EXTRA_JELLY_DIFFS, "id");
    }
    if (SL.V17Hoshimon) {
      if (SL.V17Hoshimon.MOVES) Object.assign(SL.V17Hoshimon.MOVES, EXTRA_MOVES);
      if (Array.isArray(SL.V17Hoshimon.SPECIES)) pushUniqueBy(SL.V17Hoshimon.SPECIES, EXTRA_SPECIES, "id");
      if (Array.isArray(SL.V17Hoshimon.WILD_AREAS)) pushUniqueBy(SL.V17Hoshimon.WILD_AREAS, EXTRA_WILD_AREAS, "id");
      if (Array.isArray(SL.V17Hoshimon.DOJOS)) pushUniqueBy(SL.V17Hoshimon.DOJOS, EXTRA_DOJOS, "id");
    }
    if (SL.V17CraftVerse) {
      if (Array.isArray(SL.V17CraftVerse.PRESET_COURSES)) pushUniqueBy(SL.V17CraftVerse.PRESET_COURSES, EXTRA_COURSES, "id");
      if (Array.isArray(SL.V17CraftVerse.TYCOON_FACILITIES)) pushUniqueBy(SL.V17CraftVerse.TYCOON_FACILITIES, EXTRA_TYCOON, "id");
      if (Array.isArray(SL.V17CraftVerse.AVATAR_HATS)) pushUniqueBy(SL.V17CraftVerse.AVATAR_HATS, EXTRA_HATS, null);
      if (Array.isArray(SL.V17CraftVerse.AVATAR_BODIES)) pushUniqueBy(SL.V17CraftVerse.AVATAR_BODIES, EXTRA_BODIES, null);
      if (Array.isArray(SL.V17CraftVerse.AVATAR_COLORS)) pushUniqueBy(SL.V17CraftVerse.AVATAR_COLORS, EXTRA_COLORS, null);
    }
    applied = true;
    return true;
  }

  // ==========================================================================
  // 8. MegaHub UI へのステージ選択バー・ダンジョン選択バー・横断ミッション自動統合
  // ==========================================================================
  var missionOpen = false;

  function renderMissionPanel(modal) {
    loadClaimed();
    var host = modal.querySelector("#v18-mh-mission-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "v18-mh-mission-host";
      host.style.cssText = "margin-bottom:10px;";
      var body = modal.querySelector(".v17-mh-body");
      if (body) body.insertBefore(host, body.firstChild);
    }
    if (!missionOpen) { host.style.display = "none"; return; }
    host.style.display = "block";
    var doneCnt = CROSS_MISSIONS.filter(function (m) { return !!claimedMissions[m.id]; }).length;
    while (host.firstChild) host.removeChild(host.firstChild);
    var _box = document.createElement("div"); _box.style.cssText = "padding:10px;border-radius:11px;background:rgba(15,23,42,0.95);border:1.5px solid #facc15;";
    var _hd = document.createElement("div"); _hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;";
    var _st = document.createElement("strong"); _st.style.cssText = "color:#fde047;font-size:13.5px;"; _st.textContent = "🏅 8タイトル横断ミッション＆総合称号（達成受取 " + doneCnt + "/" + CROSS_MISSIONS.length + "）";
    var _cl = document.createElement("button"); _cl.type = "button"; _cl.className = "v17-mh-btn sec"; _cl.id = "v18-mh-mclose"; _cl.style.cssText = "font-size:11px;padding:3px 8px;"; _cl.textContent = "✕ 閉じる";
    _hd.appendChild(_st); _hd.appendChild(_cl); _box.appendChild(_hd);
    var _gr = document.createElement("div"); _gr.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;";
    CROSS_MISSIONS.forEach(function (m) {
      var cur = getMissionProgress(m), ok = cur >= m.need, cl = !!claimedMissions[m.id];
      var _c = document.createElement("div"); _c.style.cssText = "padding:7px 9px;border-radius:8px;background:rgba(30,41,59,0.85);border:1px solid " + (cl ? "#4ade80" : (ok ? "#facc15" : "#475569")) + ";font-size:11.5px;";
      var _t = document.createElement("div"); _t.style.cssText = "font-weight:800;color:#fef08a;"; _t.textContent = String(m.icon || "") + " " + String(m.title || "");
      var _d = document.createElement("div"); _d.style.cssText = "color:#cbd5e1;font-size:10.5px;margin:2px 0 4px;"; _d.textContent = String(m.desc || "") + "（" + Math.min(cur, m.need) + "/" + m.need + "）";
      _c.appendChild(_t); _c.appendChild(_d);
      if (cl) {
        var _sp = document.createElement("span"); _sp.style.cssText = "color:#86efac;font-weight:800;"; _sp.textContent = "✅ 受取済み"; _c.appendChild(_sp);
      } else {
        var _bt = document.createElement("button"); _bt.type = "button"; _bt.className = "v17-mh-btn " + (ok ? "" : "sec"); _bt.style.cssText = "font-size:10.5px;padding:3px 8px;"; _bt.setAttribute("data-v18m", m.id);
        if (!ok) _bt.disabled = true;
        _bt.textContent = "🎁 +" + m.pts + "Pt / +" + m.gold + "G"; _c.appendChild(_bt);
      }
      _gr.appendChild(_c);
    });
    var _mm = document.createElement("div"); _mm.id = "v18-mh-mmsg"; _mm.style.cssText = "margin-top:6px;font-size:11.5px;color:#86efac;font-weight:700;";
    _box.appendChild(_gr); _box.appendChild(_mm); host.appendChild(_box);

    var cbtn = host.querySelector("#v18-mh-mclose");
    if (cbtn) cbtn.addEventListener("click", function () { missionOpen = false; renderMissionPanel(modal); });
    host.querySelectorAll("[data-v18m]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = claimCrossMission(b.getAttribute("data-v18m"));
        renderMissionPanel(modal);
        var mm = host.querySelector("#v18-mh-mmsg");
        if (mm) mm.textContent = r.msg;
      });
    });
  }

  function enhanceMegaHubModal(modal) {
    if (!modal) return;
    applyAllExpansions();
    var hd = modal.querySelector(".v17-mh-hd");
    if (hd && !hd.querySelector("#v18-mh-mbtn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "v18-mh-mbtn";
      btn.className = "v17-mh-btn pri";
      btn.style.cssText = "font-size:11.5px;padding:4px 9px;";
      btn.textContent = "🏅 横断ミッションEX";
      btn.addEventListener("click", function () {
        missionOpen = !missionOpen;
        renderMissionPanel(modal);
      });
      var clBtn = hd.querySelector("#v17-mh-close");
      if (clBtn && clBtn.parentNode) clBtn.parentNode.insertBefore(btn, clBtn);
      else hd.appendChild(btn);
    }
    if (missionOpen) renderMissionPanel(modal);

    var activeCard = modal.querySelector(".v17-mh-card.active");
    var stageEl = modal.querySelector("#v17-mh-stage");
    if (!activeCard || !stageEl) return;
    var gid = activeCard.getAttribute("data-mhid") || "";

    if (/^jump_/.test(gid) && SL.V17JumpSuite && SL.V17JumpSuite.setStageLv) {
      if (!stageEl.querySelector("#v18-ja-stbar")) {
        var curLv = (SL.V17JumpSuite._selectedStage && SL.V17JumpSuite._selectedStage[gid]) || 1;
        var bar = document.createElement("div");
        bar.id = "v18-ja-stbar";
        bar.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:7px;padding:6px 8px;border-radius:8px;background:rgba(30,58,138,0.45);border:1px solid #38bdf8;";
        var _sl = document.createElement("strong"); _sl.style.cssText = "font-size:11.5px;color:#fde047;"; _sl.textContent = "🗺️ ステージ選択(全5面)："; bar.appendChild(_sl);
        [1, 2, 3, 4, 5].forEach(function (lv) {
          var lbl = ["1:草原基礎", "2:加速中級", "3:高難度", "4:達人級", "5:星王級"][lv - 1];
          var bt = document.createElement("button"); bt.type = "button"; bt.className = "v17-mh-btn " + (curLv === lv ? "active" : "sec");
          bt.style.cssText = "font-size:11px;padding:3px 8px;"; bt.setAttribute("data-v18jlv", String(lv)); bt.textContent = lbl; bar.appendChild(bt);
        });
        stageEl.insertBefore(bar, stageEl.firstChild);
        bar.querySelectorAll("[data-v18jlv]").forEach(function (b) {
          b.addEventListener("click", function () {
            SL.V17JumpSuite.setStageLv(gid, Number(b.getAttribute("data-v18jlv")));
            if (SL.V17MegaHub && SL.V17MegaHub.renderInto) SL.V17MegaHub.renderInto(modal, true);
          });
        });
      }
    } else if (gid === "puzzle_drop_rpg" && SL.V17PuzzleDrop) {
      if (!stageEl.querySelector("#v18-dr-dgbar")) {
        var dbar = document.createElement("div");
        dbar.id = "v18-dr-dgbar";
        dbar.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:7px;padding:6px 8px;border-radius:8px;background:rgba(88,28,135,0.4);border:1px solid #c084fc;";
        var _dl = document.createElement("strong"); _dl.style.cssText = "font-size:11.5px;color:#fde047;"; _dl.textContent = "🏰 ダンジョン選択(全5コース・25敵)："; dbar.appendChild(_dl);
        DROP_DUNGEONS.forEach(function (dg) {
          var bt = document.createElement("button"); bt.type = "button"; bt.className = "v17-mh-btn " + (activeDropDungeonId === dg.id ? "active" : "sec");
          bt.style.cssText = "font-size:10.5px;padding:3px 7px;"; bt.setAttribute("data-v18dg", String(dg.id)); bt.textContent = String(dg.name || ""); dbar.appendChild(bt);
        });
        stageEl.insertBefore(dbar, stageEl.firstChild);
        dbar.querySelectorAll("[data-v18dg]").forEach(function (b) {
          b.addEventListener("click", function () {
            selectDropDungeon(b.getAttribute("data-v18dg"));
            if (SL.V17MegaHub && SL.V17MegaHub.renderInto) SL.V17MegaHub.renderInto(modal, true);
          });
        });
      }
    }
  }

  function installObserver() {
    if (typeof document === "undefined" || !document.body || typeof MutationObserver !== "function") return;
    if (document._v18MegaHubExtBound) return;
    document._v18MegaHubExtBound = true;
    var mhTimer = null;
    var mhBusy = false;
    var mo = null;
    function runMegaHubEnhance() {
      mhTimer = null;
      if (mhBusy) return;
      mhBusy = true;
      try {
        var modal = document.getElementById("v17-megahub-modal");
        if (modal) enhanceMegaHubModal(modal);
      } finally {
        if (mo && typeof mo.takeRecords === "function") {
          try { mo.takeRecords(); } catch (_) { void _; }
        }
        mhBusy = false;
      }
    }
    mo = new MutationObserver(function () {
      if (mhBusy || mhTimer) return;
      if (!document.getElementById("v17-megahub-modal")) return;
      mhTimer = setTimeout(runMegaHubEnhance, 30);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  applyAllExpansions();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installObserver);
    else installObserver();
  }

  SL.V18MegaHubRichExt = {
    _ver: 1,
    EXTRA_GATE_PROMPTS: EXTRA_GATE_PROMPTS,
    DROP_DUNGEONS: DROP_DUNGEONS,
    EXTRA_DROP_SKILLS: EXTRA_DROP_SKILLS,
    EXTRA_JELLY_DIFFS: EXTRA_JELLY_DIFFS,
    EXTRA_MOVES: EXTRA_MOVES,
    EXTRA_SPECIES: EXTRA_SPECIES,
    EXTRA_WILD_AREAS: EXTRA_WILD_AREAS,
    EXTRA_DOJOS: EXTRA_DOJOS,
    EXTRA_COURSES: EXTRA_COURSES,
    EXTRA_TYCOON: EXTRA_TYCOON,
    CROSS_MISSIONS: CROSS_MISSIONS,
    applyAllExpansions: applyAllExpansions,
    selectDropDungeon: selectDropDungeon,
    getMissionProgress: getMissionProgress,
    claimCrossMission: claimCrossMission
  };
})();
