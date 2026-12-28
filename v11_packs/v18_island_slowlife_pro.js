/* Star Lineage Edu - Hoshizora Island EX Slow-Life Pro UX & Events v1 */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18IslandSlowlife && SL.V18IslandSlowlife._ver >= 1) return;

  var STORE_KEY = "sl_v18_island_slowlife_v1";
  var STYLE_ID = "v18-island-slowlife-style";
  var MODAL_ID = "v16-island-modal";

  var DAILY_VISITORS = [
    {
      id: "marche_sun", dayOfWeek: 0, icon: "🧺", name: "カブキチ農園主", title: "日曜朝・旬のマルシェ特売市",
      zone: "shop", greeting: "おはよう！日曜限定の旬野菜とエコ堆肥を持ってきたよ！",
      actionLabel: "🥬 旬の特売エコBOXをもらう",
      tip: "旬の食べ物を地元で楽しむ『地産地消』は、輸送エネルギーを減らすSDGsの知恵だよ。",
      rewardBell: 450, rewardMile: 120
    },
    {
      id: "captain_mon", dayOfWeek: 1, icon: "⚓", name: "星海船長カモメ丸", title: "砂浜の羅針盤パーツ探し",
      zone: "south_beach", greeting: "おおっ、助かった！砂浜で通信パーツを落としてしまってな…手伝ってくれんか？",
      actionLabel: "🧭 砂浜でパーツを探して渡す",
      tip: "昔の船乗りは北極星や星座の高さを見て、広い海で自分の位置を測っていたんだぞ！",
      rewardBell: 500, rewardMile: 150
    },
    {
      id: "art_tue", dayOfWeek: 2, icon: "🎨", name: "旅の美術鑑定士ミレーヌ", title: "名画の観察眼ミニ鑑定",
      zone: "art_pier", greeting: "ようこそ！今日の掘り出し物アート、本物の特徴を見抜けるかしら？",
      actionLabel: "🖼️ 観察眼トレーニングに挑戦",
      tip: "絵画を鑑賞するときは、光の当たり方・遠近法・描かれた時代の背景に注目すると面白いよ。",
      rewardBell: 550, rewardMile: 150
    },
    {
      id: "bug_wed", dayOfWeek: 3, icon: "🦋", name: "昆虫研究家アゲハ博士", title: "生きもの観察＆標本ラボ",
      zone: "flower", greeting: "すばらしい！島の虫たちの生態を一緒に記録して標本モデルを作ろう！",
      actionLabel: "🔬 昆虫の観察ノートを提出",
      tip: "昆虫の体は『頭・胸・腹』の3つに分かれ、足は胸から6本生えているのが特徴だよ！",
      rewardBell: 480, rewardMile: 140
    },
    {
      id: "fish_thu", dayOfWeek: 4, icon: "🎣", name: "大物釣り名人シブキ親方", title: "3投チャレンジ釣り大会",
      zone: "river", greeting: "ガハハ！今日の川と海は絶好調だ！大物を狙って竿を振ってみな！",
      actionLabel: "🐟 釣り大会の記録を提出",
      tip: "川の上流と下流、そして海では水温や塩分が違うため、すんでいる魚の種類も変わるんだ。",
      rewardBell: 520, rewardMile: 160
    },
    {
      id: "astro_fri", dayOfWeek: 5, icon: "🔭", name: "天文案内人アストラ", title: "星空観測＆星座DIYレシピ",
      zone: "star_hill", greeting: "今夜は空気が澄んでいますね。流れ星に願いを込めて星座の話をしましょう。",
      actionLabel: "🌠 星座の豆知識とレシピを受け取る",
      tip: "星の色は表面温度で決まり、青白い星ほど高温で、赤い星ほど温度が低いんだよ。",
      rewardBell: 500, rewardMile: 180
    },
    {
      id: "music_sat", dayOfWeek: 6, icon: "🎸", name: "星空ミュージシャン・ソラ", title: "土曜夜の広場アコースティックライブ",
      zone: "plaza", greeting: "やあ、いい風だね。今夜は広場でみんなと星空ライブを開こう。",
      actionLabel: "🎵 星空ライブを聴いて記念曲をもらう",
      tip: "音の高さは空気の振動数（周波数）で決まり、速く振動するほど高い音になるんだ。",
      rewardBell: 600, rewardMile: 200
    }
  ];

  var SEASON_EVENTS = {
    spring: {
      id: "spring_festa", icon: "🌸", name: "さくら満開フェスタ＆たまご探し",
      desc: "春風が花びらを運ぶ季節！島じゅうに隠れたカラフルたまごを探して春限定のお祝いを楽しもう。",
      actionLabel: "🥚 たまご探し＆お花見に参加",
      rewardItem: "さくらランタン", rewardBell: 500, rewardMile: 150,
      fact: "ソメイヨシノは春の暖かさで休眠から目覚め、気温の積算（600度の法則など）で開花するよ。"
    },
    summer: {
      id: "summer_fireworks", icon: "🎆", name: "ほしぞら打ち上げ花火大会＆虫とり祭",
      desc: "夏の夜は島の空に大輪の花火が打ち上がる！花火ボタンでいつでもフィールドに花火を上げられるよ。",
      actionLabel: "🎇 打ち上げ花火をスタート＆参加",
      rewardItem: "ゆかた風はっぴ", rewardBell: 550, rewardMile: 160,
      fact: "花火の鮮やかな色は、炎色反応（銅は青緑、ストロンチウムは赤、ナトリウムは黄）の科学なんだ！"
    },
    autumn: {
      id: "autumn_harvest", icon: "🍁", name: "実りの収穫祭＆仮装ナイト",
      desc: "紅葉が美しい秋は、採れたて野菜のクッキング＆住民にお菓子を配る仮装ナイトを開催！",
      actionLabel: "🎃 収穫祭クッキング＆仮装パレード",
      rewardItem: "かぼちゃランタン", rewardBell: 520, rewardMile: 155,
      fact: "秋に葉が赤や黄色に色づくのは、緑色のクロロフィルが分解されて紅葉色素が現れるからだよ。"
    },
    winter: {
      id: "winter_aurora", icon: "❄️", name: "雪だるまづくり＆オーロラ聖夜祭",
      desc: "冬の夜空にはオーロラがきらめくよ！完璧なバランスの雪だるま作りとプレゼント配達に挑戦しよう。",
      actionLabel: "⛄ 雪だるまづくり＆聖夜配達に参加",
      rewardItem: "オーロラスノードーム", rewardBell: 600, rewardMile: 180,
      fact: "雪の結晶が六角形になるのは、水分子どうしが水素結合で規則正しく並ぶからなんだよ。"
    }
  };

  var GUIDE_STEPS = [
    { id: "g1_gather",  icon: "🪵", title: "1. 島を歩いて木を揺らす・採集しよう",  hint: "「🪵木を切る」や「🎈おたから」で素材を集めよう", zone: "plaza",     tool: "hand",   reward: 200 },
    { id: "g2_catch",   icon: "🎣", title: "2. 魚つり・虫とりに挑戦しよう",         hint: "道具を「🎣つりざお」や「🦋あみ」に変えてアクション！", zone: "river",     tool: "rod",    reward: 250 },
    { id: "g3_museum",  icon: "🏛️", title: "3. 星空ミュージアムへ寄贈しよう",       hint: "見つけた生きものや化石を博物館に飾ろう", zone: "museum",    tool: "shovel", reward: 300 },
    { id: "g4_diy",     icon: "🔨", title: "4. 作業台でDIYアイテムを作ろう",        hint: "集めた素材から家具や道具をクラフトしよう", zone: "plaza",     tool: "hand",   reward: 300 },
    { id: "g5_talk",    icon: "🐾", title: "5. 住民とおしゃべり＆おつかいしよう",   hint: "住民に近づいて話すか、スマホの「🤝おつかい」へ！", zone: "camp",      tool: "hand",   reward: 350 },
    { id: "g6_marche",  icon: "🌾", title: "6. お花水やり＆旬のマルシェで出荷",     hint: "お花に水やりしたり、農園の作物を出荷しよう", zone: "shop",      tool: "water",  reward: 400 },
    { id: "g7_create",  icon: "👷", title: "7. マイホーム増築または島クリエイト",   hint: "道を敷いたりマイホームを大きくしよう", zone: "home",      tool: "terra",  reward: 500 },
    { id: "g8_live",    icon: "🌟", title: "8. 季節イベント＆星空ライブを楽しもう", hint: "スマホの「🎪イベント」から季節祭や来訪者へ！", zone: "star_hill", tool: "hand",   reward: 800 }
  ];

  var DAILY_MILES = [
    { id: "m_tree",   icon: "🪵", name: "木を揺らす・採集する",       reward: 100 },
    { id: "m_fish",   icon: "🎣", name: "川や海で魚を釣る",           reward: 120 },
    { id: "m_water",  icon: "💧", name: "お花にジョウロで水やり",     reward: 100 },
    { id: "m_talk",   icon: "💬", name: "住民と仲良くおしゃべり",     reward: 120 },
    { id: "m_event",  icon: "🎪", name: "来訪者・おたから・イベント", reward: 150 }
  ];

  var ERRAND_POOL = [
    { id: "e_fruit",  npc: "モモ",   icon: "🍎", title: "赤いくだもののお届け",       desc: "おやつに甘いくだものが食べたいの！採集して届けてくれる？", rewardBell: 320, rewardMile: 90,  reply: "わぁ、みずみずしい！お礼にほしベルとマイルをどうぞ♪" },
    { id: "e_lost",   npc: "ポコタ", icon: "📔", title: "砂浜の落とし物ノート探し",   desc: "自然観察ノートをどこかに落としちゃったんだ…見つけてくれる？", rewardBell: 360, rewardMile: 110, reply: "あったー！大切な観察記録が戻ってきたよ、ありがとう！" },
    { id: "e_flower", npc: "ミント", icon: "💐", title: "花壇のお花に水やりお手伝い", desc: "交配フラワーに水をあげてほしいの。新しい色が咲くかも！", rewardBell: 340, rewardMile: 100, reply: "お花たちがキラキラ元気になったね！感謝するよ✨" },
    { id: "e_quiz",   npc: "アポロ", icon: "📚", title: "星空のなぞなぞ相談",         desc: "月の満ち欠けが起きる理由、太陽・地球・月の位置関係がカギだよね！", rewardBell: 380, rewardMile: 120, reply: "なるほど！太陽の光が当たる向きが変わって見えるんだな！" }
  ];

  var _state = null;
  var _fireworksUntil = 0;
  var _fireworkBursts = [];
  var _balloon = { active: true };
  var _phoneTab = "miles";
  var _broadcastOpen = false;
  var _drawerOpen = false;
  var _guideCollapsed = false;
  var _mo = null;
  var _moTimer = null;
  var _moBusy = false;
  var _lastDayBroadcast = -1;

  function todayStamp() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function getIslandDay() {
    try {
      var isl = SL.V16Island && SL.V16Island.getData ? SL.V16Island.getData() : null;
      return (isl && typeof isl.day === "number") ? isl.day : 1;
    } catch (e) { return 1; }
  }

  function defaultState() {
    return {
      dayKey: todayStamp() + "_d" + getIslandDay(),
      milesDone: {}, guideClaimed: {}, visitorDoneDay: "", seasonEventDoneDay: "",
      treasures: { balloon: false, bottle: false, glow: false, rock: false },
      errandDoneDay: "", milesTotal: 0,
      letters: [{
        id: "welcome_luna", from: "案内係ルナ", icon: "🌙",
        title: "ほしぞらアイランドへようこそ！",
        body: "今日からあなたの島くらしが始まります。左上の『島くらしナビ』や右下の『📱島スマホ』を開くと、毎日の楽しみ方や季節イベントがすぐ分かりますよ♪",
        giftBell: 300, claimed: false
      }],
      seenBroadcastKey: ""
    };
  }

  function loadState() {
    if (_state) { refreshDailyReset(_state); return _state; }
    try {
      var raw = localStorage.getItem(STORE_KEY);
      _state = raw ? JSON.parse(raw) : defaultState();
    } catch (e) { _state = defaultState(); }
    if (!_state.milesDone) _state.milesDone = {};
    if (!_state.guideClaimed) _state.guideClaimed = {};
    if (!_state.treasures) _state.treasures = { balloon: false, bottle: false, glow: false, rock: false };
    if (!Array.isArray(_state.letters)) _state.letters = defaultState().letters;
    refreshDailyReset(_state);
    return _state;
  }

  function saveState() {
    try { if (_state) localStorage.setItem(STORE_KEY, JSON.stringify(_state)); } catch (e) { void e; }
  }

  function refreshDailyReset(st) {
    var dk = todayStamp() + "_d" + getIslandDay();
    if (st.dayKey !== dk) {
      st.dayKey = dk;
      st.milesDone = {};
      st.treasures = { balloon: false, bottle: false, glow: false, rock: false };
      _balloon.active = true;
      var lid = "daily_" + dk;
      if (!st.letters.some(function (l) { return l.id === lid; })) {
        st.letters.unshift({
          id: lid, from: getTodayVisitor().name, icon: getTodayVisitor().icon,
          title: "今日の島だより（" + getIslandDay() + "日目）",
          body: getTodayVisitor().greeting + " よかったら『📱島スマホ』のイベント画面から遊びに来てね！",
          giftBell: 150, claimed: false
        });
        if (st.letters.length > 20) st.letters.length = 20;
      }
      saveState();
    }
  }

  function getEnvSafe() {
    try { if (SL.V16Island && SL.V16Island.getEnvironment) return SL.V16Island.getEnvironment(); } catch (e) { void e; }
    return { season: "spring", time: "day", weather: "sunny", label: "🌸春・☀️昼" };
  }

  function getTodayVisitor() {
    var idx = (new Date().getDay() + getIslandDay() - 1) % DAILY_VISITORS.length;
    return DAILY_VISITORS[idx < 0 ? 0 : idx];
  }

  function getSeasonEvent() {
    var env = getEnvSafe();
    return SEASON_EVENTS[env.season] || SEASON_EVENTS.spring;
  }

  function getTodayErrand() {
    return ERRAND_POOL[(getIslandDay() + new Date().getDate()) % ERRAND_POOL.length];
  }

  function addBellAndMile(bell, mile) {
    var st = loadState();
    if (mile > 0) st.milesTotal = (st.milesTotal || 0) + mile;
    try {
      if (bell > 0 && SL.V16Island && SL.V16Island.grantReward) {
        SL.V16Island.grantReward(bell, Math.round(mile / 10));
      } else if (bell > 0 && SL.V16Island && SL.V16Island.getData) {
        var isl = SL.V16Island.getData();
        isl.bells = (isl.bells || 0) + bell;
      }
    } catch (e) { void e; }
    saveState();
  }

  function completeMile(mileId) {
    var st = loadState();
    if (st.milesDone[mileId]) return false;
    var def = DAILY_MILES.find(function (m) { return m.id === mileId; });
    if (!def) return false;
    st.milesDone[mileId] = true;
    addBellAndMile(100, def.reward);
    saveState();
    showToast("🏅 ほしマイル達成！『" + def.name + "』 +" + def.reward + "マイル＆+100ほしベル");
    return true;
  }

  function evaluateGuideProgress() {
    var st = loadState(), isl = null, dex = null, rank = null;
    try { isl = SL.V16Island && SL.V16Island.getData ? SL.V16Island.getData() : null; } catch (e) { void e; }
    try { dex = SL.V16Island && SL.V16Island.getDexSummary ? SL.V16Island.getDexSummary() : null; } catch (e) { void e; }
    try { rank = SL.V16Island && SL.V16Island.calcIslandRank ? SL.V16Island.calcIslandRank() : null; } catch (e) { void e; }
    var bag = (isl && isl.cozyBag) || {};
    return {
      g1_gather: (bag.wood || 0) >= 1 || st.treasures.rock || st.treasures.balloon || !!st.milesDone.m_tree,
      g2_catch:  (bag.fish || 0) >= 1 || (dex && ((dex.fish || 0) + (dex.bug || 0) > 0)) || !!st.milesDone.m_fish,
      g3_museum: (dex && (dex.total || 0) >= 1) || (isl && isl.donated && Object.keys(isl.donated).length > 0),
      g4_diy:    (bag.diyCrafted || 0) >= 1 || (isl && (isl.diyCount || 0) >= 1),
      g5_talk:   (bag.npcTalks || 0) >= 1 || st.errandDoneDay === st.dayKey || !!st.milesDone.m_talk,
      g6_marche: (bag.watered || 0) >= 1 || !!st.milesDone.m_water,
      g7_create: (isl && (isl.homeLv || 0) >= 1) || (isl && (isl.terraformCount || 0) >= 1),
      g8_live:   st.seasonEventDoneDay === st.dayKey || st.visitorDoneDay === st.dayKey || (rank && (rank.stars || 0) >= 3)
    };
  }

  function getActiveGuideStep() {
    var st = loadState(), ready = evaluateGuideProgress();
    for (var i = 0; i < GUIDE_STEPS.length; i++) {
      var g = GUIDE_STEPS[i];
      if (!st.guideClaimed[g.id]) return { step: g, index: i, ready: !!ready[g.id], total: GUIDE_STEPS.length };
    }
    return { step: null, index: GUIDE_STEPS.length, ready: false, total: GUIDE_STEPS.length };
  }

  function claimGuideStep(stepId) {
    var st = loadState(), g = GUIDE_STEPS.find(function (x) { return x.id === stepId; });
    if (!g || st.guideClaimed[stepId]) return { ok: false, msg: "すでに達成済みです。" };
    st.guideClaimed[stepId] = true;
    addBellAndMile(g.reward, 150);
    saveState();
    var msg = "🎉 開拓ステップ達成！『" + g.title + "』報酬 +" + g.reward + "ほしベル＆+150マイル！";
    showToast(msg); refreshHud();
    return { ok: true, msg: msg };
  }

  function interactVisitor() {
    var st = loadState(), v = getTodayVisitor();
    if (st.visitorDoneDay === st.dayKey) return { ok: true, msg: v.icon + " " + v.name + "「今日はもう交流したよ！豆知識：" + v.tip + "」" };
    st.visitorDoneDay = st.dayKey;
    addBellAndMile(v.rewardBell, v.rewardMile);
    completeMile("m_event"); saveState();
    var msg = v.icon + " " + v.name + "と交流成功！ +" + v.rewardBell + "ほしベル＆+" + v.rewardMile + "マイル！ 💡" + v.tip;
    showToast(msg); refreshHud();
    return { ok: true, msg: msg };
  }

  function joinSeasonEvent() {
    var st = loadState(), ev = getSeasonEvent();
    if (ev.id === "summer_fireworks") startFireworks(18000);
    if (st.seasonEventDoneDay === st.dayKey) {
      var extra = ev.id === "summer_fireworks" ? " 🎇 夜空に花火をもう一度打ち上げたよ！" : "";
      showToast(ev.icon + " " + ev.name + "開催中！" + extra);
      return { ok: true, msg: ev.icon + " 今日はすでに参加済みです！" + extra + " 💡" + ev.fact };
    }
    st.seasonEventDoneDay = st.dayKey;
    addBellAndMile(ev.rewardBell, ev.rewardMile);
    completeMile("m_event"); saveState();
    var msg = ev.icon + " 『" + ev.name + "』に参加！記念品「" + ev.rewardItem + "」＆+" + ev.rewardBell + "ほしベル！ 💡" + ev.fact;
    showToast(msg); refreshHud();
    return { ok: true, msg: msg };
  }

  function completeErrand() {
    var st = loadState(), er = getTodayErrand();
    if (st.errandDoneDay === st.dayKey) return { ok: true, msg: er.icon + " " + er.npc + "「今日のおつかいはありがとう！また明日も頼むね♪」" };
    st.errandDoneDay = st.dayKey;
    addBellAndMile(er.rewardBell, er.rewardMile);
    completeMile("m_talk"); saveState();
    var msg = er.icon + " " + er.npc + "「" + er.reply + "」 +" + er.rewardBell + "ほしベル＆+" + er.rewardMile + "マイル！";
    showToast(msg); refreshHud();
    return { ok: true, msg: msg };
  }

  function collectTreasure(kind) {
    var st = loadState();
    if (st.treasures[kind]) return { ok: false, msg: "今日はすでに回収済みです（次の日にまた出現します）。" };
    st.treasures[kind] = true;
    var info = {
      balloon: { bell: 350, mile: 100, msg: "🎈 空飛ぶ風船プレゼントをキャッチ！特製家具＆+350ほしベル！" },
      bottle:  { bell: 280, mile: 120, msg: "🍾 砂浜のメッセージボトルを発見！新しいDIYのひらめき＆+280ほしベル！" },
      glow:    { bell: 500, mile: 100, msg: "✨ 光る地面をスコップで掘った！キラキラの500ほしベルを発見！" },
      rock:    { bell: 300, mile: 110, msg: "🪨 島の岩をリズミカルに叩いた！てっこうせき＆+300ほしベル！" }
    }[kind] || { bell: 200, mile: 80, msg: "✨ おたからを発見！ +200ほしベル！" };
    if (kind === "balloon") _balloon.active = false;
    addBellAndMile(info.bell, info.mile);
    if (kind === "rock") completeMile("m_tree"); else completeMile("m_event");
    saveState(); showToast(info.msg); refreshHud();
    return { ok: true, msg: info.msg };
  }

  function claimLetter(letterId) {
    var st = loadState(), lt = st.letters.find(function (x) { return x.id === letterId; });
    if (!lt || lt.claimed) return { ok: false, msg: "受け取り済みです。" };
    lt.claimed = true;
    if (lt.giftBell > 0) addBellAndMile(lt.giftBell, 50);
    saveState();
    var msg = "📬 プレゼントを開封！ +" + (lt.giftBell || 0) + "ほしベルを受け取りました！";
    showToast(msg); refreshHud();
    return { ok: true, msg: msg };
  }

  function startFireworks(durationMs) { _fireworksUntil = Date.now() + (durationMs || 16000); _fireworkBursts = []; }

  function syncCanvasSize(canvas) {
    if (!canvas || typeof canvas.getBoundingClientRect !== "function") return;
    var rect = canvas.getBoundingClientRect();
    if (!rect || rect.width < 120 || rect.height < 120) return;
    var scale = Math.min(1, 1440 / rect.width, 900 / rect.height);
    var targetW = Math.max(480, Math.round(rect.width * scale));
    var targetH = Math.max(280, Math.round(rect.height * scale));
    if (Math.abs(canvas.width - targetW) > 10 || Math.abs(canvas.height - targetH) > 10) {
      canvas.width = targetW; canvas.height = targetH;
    }
  }

  function getNearestHint(state) {
    if (!state) return null;
    var px = state.px || 17.5, py = state.py || 12.5, zones = state.zones || [], best = null, bestD = 3.4;
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i], d = Math.hypot((z.x || 0) - px, (z.y || 0) - py);
      if (d < bestD) { bestD = d; best = z; }
    }
    if (best) return "✨ " + best.icon + " " + best.name + "（Space / アクション）";
    return { hand: "🪵 木を揺らす・拾う", rod: "🎣 水辺で魚を釣る", net: "🦋 虫を捕まえる", shovel: "⛏️ 化石・光る地面を掘る", water: "🚿 お花に水やり", dive: "🤿 海で素潜り", terra: "👷 目の前を島クリエイト" }[state.tool || "hand"] || "✨ 目の前にアクション";
  }

  function drawOverlayFx(ctx, w, h, env, tNow, state) {
    if (!ctx) return;
    var st = loadState();
    ctx.save();
    if (!st.treasures.balloon && _balloon.active) {
      var bx = ((tNow * 19 + 140) % (w + 120)) - 60, by = Math.max(46, h * 0.16) + Math.sin(tNow * 2.3) * 10;
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, by + 13); ctx.lineTo(bx, by + 29); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.ellipse(bx, by, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15"; ctx.fillRect(bx - 7, by + 28, 14, 12);
      ctx.fillStyle = "#ef4444"; ctx.fillRect(bx - 1.5, by + 28, 3, 12); ctx.fillRect(bx - 7, by + 32.5, 14, 3);
    }
    if (Date.now() < _fireworksUntil || (env && env.season === "summer" && env.time === "night")) {
      if (_fireworkBursts.length < 4 && Math.random() < 0.05) {
        var cols = ["#f43f5e", "#facc15", "#38bdf8", "#a855f7", "#34d399", "#fb923c"];
        _fireworkBursts.push({ x: w * (0.18 + Math.random() * 0.64), y: h * (0.10 + Math.random() * 0.22), born: tNow, col: cols[Math.floor(Math.random() * cols.length)] });
      }
      for (var bi = _fireworkBursts.length - 1; bi >= 0; bi--) {
        var b = _fireworkBursts[bi], age = tNow - b.born;
        if (age > 2.2) { _fireworkBursts.splice(bi, 1); continue; }
        var prog = age / 2.2;
        ctx.fillStyle = b.col; ctx.globalAlpha = Math.max(0, 1 - prog);
        for (var sp = 0; sp < 14; sp++) {
          var ang = (sp / 14) * Math.PI * 2, rad = prog * 58;
          ctx.beginPath(); ctx.arc(b.x + Math.cos(ang) * rad, b.y + Math.sin(ang) * rad + prog * prog * 18, Math.max(1.5, 3.6 * (1 - prog)), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    var hint = getNearestHint(state);
    if (hint) {
      ctx.font = "bold 12px system-ui,sans-serif";
      var tw = ctx.measureText(hint).width + 24, hx = Math.max(12, Math.min(w - tw - 12, w * 0.5 - tw * 0.5)), hy = h - 34;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)"; ctx.beginPath(); ctx.roundRect(hx, hy, tw, 25, 12); ctx.fill();
      ctx.strokeStyle = "rgba(74, 222, 128, 0.75)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.fillText(hint, hx + tw * 0.5, hy + 16.5);
    }
    ctx.restore();
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* Phase 32: Hoshizora Island Full-Viewport Slow-Life Stage */",
      "#v16-island-modal.v18-sl-out-mode .v16-isl-hd{padding:5px 10px!important;gap:5px!important;}",
      "#v16-island-modal.v18-sl-out-mode .v16-isl-tabs{padding:4px 8px!important;gap:4px!important;}",
      "#v16-island-modal.v18-sl-out-mode .v16-isl-tab{padding:3px 8px!important;font-size:11px!important;}",
      "#v16-island-modal.v18-sl-out-mode .v16-isl-body{padding:4px 6px 62px!important;display:flex!important;flex-direction:column!important;overflow-y:auto!important;}",
      "#v16-island-modal.v18-sl-out-mode .v16-isl-body > .v16-isl-card:last-of-type{flex:1 1 auto!important;display:flex!important;flex-direction:column!important;padding:6px!important;margin:0!important;min-height:0!important;border-radius:10px!important;}",
      "#v16-island-modal.v18-sl-out-mode .v18-sl-stage-row{position:relative!important;flex:1 1 auto!important;display:flex!important;min-height:260px!important;margin-top:4px!important;overflow:hidden!important;border-radius:10px!important;}",
      "#v16-island-modal.v18-sl-out-mode #v16-ex-canvas{width:100%!important;height:100%!important;max-width:none!important;min-width:0!important;flex:1 1 100%!important;display:block!important;border-radius:10px!important;}",
      "#v16-island-modal.v18-sl-out-mode .v18-sl-side-drawer{position:absolute!important;top:8px!important;right:8px!important;width:min(280px,82vw)!important;max-height:calc(100% - 64px)!important;overflow-y:auto!important;background:rgba(15,23,42,0.92)!important;border:1.5px solid #38bdf8!important;border-radius:12px!important;padding:8px!important;z-index:25!important;box-shadow:0 10px 28px rgba(0,0,0,0.55)!important;backdrop-filter:blur(6px);}",
      "#v16-island-modal.v18-sl-out-mode .v18-sl-side-drawer.v18-sl-hidden{display:none!important;}",
      ".v18-sl-guide-card{position:absolute;top:8px;left:8px;z-index:22;max-width:min(310px,62vw);background:rgba(15,23,42,0.84);border:1.5px solid #4ade80;border-radius:12px;padding:6px 9px;color:#f8fafc;font-size:11px;box-shadow:0 6px 18px rgba(0,0,0,0.42);backdrop-filter:blur(4px);}",
      ".v18-sl-fab-br{position:absolute;right:10px;bottom:10px;z-index:23;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:60vw;}",
      ".v18-sl-fab-btn{border:1.5px solid rgba(255,255,255,0.45);border-radius:999px;padding:7px 12px;font-size:12px;font-weight:800;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,0.4);}",
      ".v18-sl-dpad-bl{position:absolute;left:10px;bottom:10px;z-index:23;display:grid;grid-template-columns:repeat(3,36px);grid-template-rows:repeat(2,34px);gap:4px;background:rgba(15,23,42,0.62);padding:5px;border-radius:12px;border:1px solid rgba(148,163,184,0.4);}",
      ".v18-sl-dpad-bl button{border:1px solid #64748b;background:rgba(30,41,59,0.9);color:#f8fafc;border-radius:8px;font-size:13px;font-weight:900;cursor:pointer;padding:0;}",
      ".v18-sl-toast{position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:2147482900;background:rgba(6,78,59,0.96);color:#fef08a;border:1.5px solid #4ade80;border-radius:999px;padding:7px 16px;font-size:12px;font-weight:800;box-shadow:0 8px 24px rgba(0,0,0,0.5);pointer-events:none;max-width:92vw;text-align:center;}",
      ".v18-sl-overlay{position:fixed;inset:0;z-index:2147482800;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;}",
      ".v18-sl-phone{width:min(680px,96vw);max-height:88dvh;display:flex;flex-direction:column;background:linear-gradient(180deg,#0f172a,#1e293b);color:#f8fafc;border:2px solid #4ade80;border-radius:20px;overflow:hidden;box-shadow:0 20px 52px rgba(0,0,0,0.72);}",
      ".v18-sl-phone-hd{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:linear-gradient(90deg,#065f46,#0f766e);border-bottom:1px solid rgba(167,243,208,0.35);}",
      ".v18-sl-phone-tabs{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px;background:rgba(15,23,42,0.9);border-bottom:1px solid rgba(148,163,184,0.25);}",
      ".v18-sl-phone-body{padding:12px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px;}",
      ".v18-sl-card{background:rgba(30,41,59,0.88);border:1px solid rgba(148,163,184,0.35);border-radius:12px;padding:10px 12px;}",
      "#v18-island-cozy-dock{bottom:4px!important;padding:4px 8px!important;gap:3px!important;border-radius:11px!important;}",
      "#v18-island-cozy-dock #v18-cozy-toast{font-size:10.5px!important;min-height:13px!important;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function showToast(msg) {
    if (typeof document === "undefined" || !document.body) return;
    var old = document.getElementById("v18-sl-toast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "v18-sl-toast";
    el.className = "v18-sl-toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 3600);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }

  function slClr(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function slMk(tag, opts, text) {
    var el = document.createElement(tag);
    if (opts) {
      if (opts.id) el.id = opts.id;
      if (opts.className) el.className = opts.className;
      if (opts.type) el.type = opts.type;
      if (opts.style) el.style.cssText = opts.style;
      if (opts.attrs) {
        Object.keys(opts.attrs).forEach(function (k) { el.setAttribute(k, opts.attrs[k]); });
      }
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  function renderGuideCard(stage) {
    var existing = stage.querySelector("#v18-sl-guide-card");
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "v18-sl-guide-card";
      existing.className = "v18-sl-guide-card";
      stage.appendChild(existing);
    }
    var gInfo = getActiveGuideStep(), st = loadState();
    var milesDoneCnt = Object.keys(st.milesDone || {}).length;
    var visNow = getTodayVisitor();
    var nextSig = [_guideCollapsed ? 1 : 0, gInfo.index, gInfo.total, gInfo.ready ? 1 : 0, gInfo.step ? gInfo.step.id : "done", milesDoneCnt, visNow ? visNow.name : ""].join("|");

    if (existing._lastHtml !== nextSig) {
      slClr(existing);
      if (_guideCollapsed) {
        var rowC = slMk("div", { style: "display:flex;align-items:center;gap:6px;" });
        rowC.appendChild(slMk("span", { style: "font-weight:800;color:#86efac;" }, "🧭 島くらしナビ (" + gInfo.index + "/" + gInfo.total + ")"));
        rowC.appendChild(slMk("button", { type: "button", id: "v18-sl-g-tog", className: "v16-isl-btn sec", style: "padding:1px 6px;font-size:10px;" }, "開く"));
        existing.appendChild(rowC);
      } else if (!gInfo.step) {
        var rowM = slMk("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        rowM.appendChild(slMk("strong", { style: "color:#fde047;" }, "🌟 島開拓マスター達成！"));
        rowM.appendChild(slMk("button", { type: "button", id: "v18-sl-g-tog", className: "v16-isl-btn sec", style: "padding:1px 6px;font-size:10px;" }, "閉じる"));
        existing.appendChild(rowM);
        existing.appendChild(slMk("div", { style: "color:#cbd5e1;margin-top:2px;" }, "今日の日課マイル：" + milesDoneCnt + "/5 ・ 来訪者：" + visNow.icon + visNow.name));
      } else {
        var gs = gInfo.step;
        var rowG = slMk("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:6px;" });
        rowG.appendChild(slMk("strong", { style: "color:#86efac;" }, "🧭 次の目標 (" + (gInfo.index + 1) + "/" + gInfo.total + ")"));
        rowG.appendChild(slMk("button", { type: "button", id: "v18-sl-g-tog", className: "v16-isl-btn sec", style: "padding:1px 6px;font-size:10px;" }, "最小化"));
        existing.appendChild(rowG);
        existing.appendChild(slMk("div", { style: "font-weight:800;color:#fef08a;margin-top:2px;" }, gs.icon + " " + gs.title));
        existing.appendChild(slMk("div", { style: "color:#cbd5e1;font-size:10.5px;margin-top:1px;" }, gs.hint));
        var actRow = slMk("div", { style: "display:flex;gap:5px;margin-top:5px;flex-wrap:wrap;" });
        if (gInfo.ready) {
          actRow.appendChild(slMk("button", { type: "button", id: "v18-sl-g-claim", className: "v16-isl-btn gold", style: "padding:3px 8px;font-size:11px;" }, "🎁 報酬受取 (+" + gs.reward + ")"));
        } else {
          actRow.appendChild(slMk("button", { type: "button", id: "v18-sl-g-go", className: "v16-isl-btn", style: "padding:3px 8px;font-size:11px;" }, "▶ 場所へ移動＆道具セット"));
        }
        actRow.appendChild(slMk("button", { type: "button", id: "v18-sl-g-cast", className: "v16-isl-btn sec", style: "padding:3px 7px;font-size:10.5px;" }, "📻 島内放送"));
        existing.appendChild(actRow);
      }
      existing._lastHtml = nextSig;
      var btog = existing.querySelector("#v18-sl-g-tog");
      if (btog) btog.onclick = function () { _guideCollapsed = !_guideCollapsed; renderGuideCard(stage); };
      var bclaim = existing.querySelector("#v18-sl-g-claim");
      if (bclaim && gInfo.step) bclaim.onclick = function () { claimGuideStep(gInfo.step.id); };
      var bgo = existing.querySelector("#v18-sl-g-go");
      if (bgo && gInfo.step) bgo.onclick = function () {
        try {
          if (SL.V16Island && SL.V16Island.warpToIslandZone) SL.V16Island.warpToIslandZone(gInfo.step.zone);
          if (SL.V16Island && SL.V16Island.setTool) SL.V16Island.setTool(gInfo.step.tool);
          showToast("🧭 " + gInfo.step.title + " の場所へ案内しました！");
        } catch (e) { void e; }
      };
      var bcast = existing.querySelector("#v18-sl-g-cast");
      if (bcast) bcast.onclick = function () { openBroadcastModal(); };
    }
  }

  function renderStageHud(modal) {
    if (!modal) return;
    var cv = modal.querySelector("#v16-ex-canvas"), isOutTab = !!cv;
    if (modal.classList.contains("v18-sl-out-mode") !== isOutTab) modal.classList.toggle("v18-sl-out-mode", isOutTab);
    if (!isOutTab) return;

    var stage = cv.parentElement;
    if (!stage) return;
    if (!stage.classList.contains("v18-sl-stage-row")) stage.classList.add("v18-sl-stage-row");

    var side = cv.nextElementSibling;
    if (side && !side.classList.contains("v18-sl-side-drawer")) side.classList.add("v18-sl-side-drawer");
    if (side) {
      var wantHidden = !_drawerOpen;
      if (side.classList.contains("v18-sl-hidden") !== wantHidden) side.classList.toggle("v18-sl-hidden", wantHidden);
    }

    renderGuideCard(stage);

    if (!stage.querySelector("#v18-sl-dpad")) {
      var dpad = document.createElement("div");
      dpad.id = "v18-sl-dpad"; dpad.className = "v18-sl-dpad-bl";
      [
        null, { mv: "up", lbl: "▲" }, null,
        { mv: "left", lbl: "◀" }, { mv: "down", lbl: "▼" }, { mv: "right", lbl: "▶" }
      ].forEach(function (it) {
        dpad.appendChild(it ? slMk("button", { type: "button", attrs: { "data-slmv": it.mv } }, it.lbl) : slMk("div"));
      });
      stage.appendChild(dpad);
      dpad.querySelectorAll("[data-slmv]").forEach(function (b) {
        b.onclick = function () {
          var orig = modal.querySelector('.v18-sl-side-drawer [data-mv="' + b.getAttribute("data-slmv") + '"]');
          if (orig) orig.click();
        };
      });
    }

    var fab = stage.querySelector("#v18-sl-fab");
    if (!fab) { fab = document.createElement("div"); fab.id = "v18-sl-fab"; fab.className = "v18-sl-fab-br"; stage.appendChild(fab); }
    var st = loadState(), unread = st.letters.filter(function (l) { return !l.claimed; }).length;
    var fabSig = unread + "|" + (_drawerOpen ? 1 : 0);

    if (fab._lastHtml !== fabSig) {
      slClr(fab);
      fab.appendChild(slMk("button", { type: "button", id: "v18-sl-btn-act", className: "v18-sl-fab-btn", style: "background:linear-gradient(135deg,#059669,#10b981);" }, "✨ アクション"));
      var phBtn = slMk("button", { type: "button", id: "v18-sl-btn-phone", className: "v18-sl-fab-btn", style: "background:linear-gradient(135deg,#0284c7,#6366f1);" });
      phBtn.appendChild(slMk("span", null, "📱 島スマホ"));
      if (unread > 0) phBtn.appendChild(slMk("span", { style: "background:#ef4444;color:#fff;border-radius:999px;padding:0 5px;font-size:10px;margin-left:4px;" }, String(unread)));
      fab.appendChild(phBtn);
      fab.appendChild(slMk("button", { type: "button", id: "v18-sl-btn-map", className: "v18-sl-fab-btn", style: "background:rgba(15,23,42,0.88);" }, "🧭 " + (_drawerOpen ? "マップ閉じる" : "エリア移動")));
      fab._lastHtml = fabSig;
      var bAct = fab.querySelector("#v18-sl-btn-act");
      if (bAct) bAct.onclick = function () { var orig = modal.querySelector("#v16-ex-act"); if (orig) orig.click(); completeMile("m_tree"); };
      var bPhone = fab.querySelector("#v18-sl-btn-phone");
      if (bPhone) bPhone.onclick = function () { openPhoneModal("miles"); };
      var bMap = fab.querySelector("#v18-sl-btn-map");
      if (bMap) bMap.onclick = function () { _drawerOpen = !_drawerOpen; renderStageHud(modal); };
    }

    syncCanvasSize(cv);

    var dk = st.dayKey;
    if (st.seenBroadcastKey !== dk && !_broadcastOpen && _lastDayBroadcast !== getIslandDay()) {
      _lastDayBroadcast = getIslandDay(); st.seenBroadcastKey = dk; saveState();
      setTimeout(function () { if (document.getElementById(MODAL_ID)) openBroadcastModal(); }, 250);
    }
  }

  function openBroadcastModal() {
    if (typeof document === "undefined" || !document.body) return;
    closeOverlays(); _broadcastOpen = true;
    var env = getEnvSafe(), vis = getTodayVisitor(), ev = getSeasonEvent(), er = getTodayErrand();
    var ov = document.createElement("div");
    ov.id = "v18-sl-broadcast-ov"; ov.className = "v18-sl-overlay";
    var bcBox = slMk("div", { className: "v18-sl-phone", style: "max-width:560px;" });
    var bcHd = slMk("div", { className: "v18-sl-phone-hd" });
    bcHd.appendChild(slMk("div", { style: "font-weight:900;font-size:15px;" }, "📻 ほしぞら島内放送（" + getIslandDay() + "日目）"));
    bcHd.appendChild(slMk("button", { type: "button", id: "v18-sl-bc-close", className: "v16-isl-btn sec" }, "✕ とじる"));
    bcBox.appendChild(bcHd);
    var bcBody = slMk("div", { className: "v18-sl-phone-body" });
    var c1 = slMk("div", { className: "v18-sl-card", style: "border-color:#4ade80;background:rgba(6,78,59,0.45);" });
    c1.appendChild(slMk("div", { style: "font-weight:900;color:#fef08a;font-size:14px;" }, "🌙 案内係ルナ「みなさん、こんにちは！ほしぞらアイランドの今日のニュースです♪」"));
    c1.appendChild(slMk("div", { style: "font-size:12px;color:#e2e8f0;margin-top:4px;" }, "現在の気候：" + (env.label || "")));
    bcBody.appendChild(c1);
    var c2 = slMk("div", { className: "v18-sl-card" });
    c2.appendChild(slMk("div", { style: "font-weight:800;color:#7dd3fc;" }, "✨ 今日の来訪者：" + vis.icon + " " + (vis.name || "")));
    c2.appendChild(slMk("div", { style: "font-size:12px;color:#cbd5e1;margin-top:2px;" }, (vis.title || "") + " — 「" + (vis.greeting || "") + "」"));
    bcBody.appendChild(c2);
    var c3 = slMk("div", { className: "v18-sl-card" });
    c3.appendChild(slMk("div", { style: "font-weight:800;color:#f9a8d4;" }, "🎪 開催中の季節イベント：" + ev.icon + " " + (ev.name || "")));
    c3.appendChild(slMk("div", { style: "font-size:12px;color:#cbd5e1;margin-top:2px;" }, ev.desc || ""));
    bcBody.appendChild(c3);
    var c4 = slMk("div", { className: "v18-sl-card" });
    c4.appendChild(slMk("div", { style: "font-weight:800;color:#fde047;" }, "🌱 今日のおすすめの過ごし方"));
    var ul = slMk("ul", { style: "margin:4px 0 0 18px;padding:0;font-size:12px;color:#e2e8f0;line-height:1.6;" });
    [
      "空を飛ぶ🎈風船・砂浜の🍾ボトル・✨光る地面を探そう",
      er.icon + " " + (er.npc || "") + "の頼み事『" + (er.title || "") + "』を手伝おう",
      "左上の「🧭 島くらしナビ」どおりに進めると遊び方がすぐ分かるよ！"
    ].forEach(function (txt) { ul.appendChild(slMk("li", null, txt)); });
    c4.appendChild(ul);
    bcBody.appendChild(c4);
    var bcFoot = slMk("div", { style: "display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;" });
    bcFoot.appendChild(slMk("button", { type: "button", id: "v18-sl-bc-phone", className: "v16-isl-btn" }, "📱 島スマホを開く"));
    bcFoot.appendChild(slMk("button", { type: "button", id: "v18-sl-bc-ok", className: "v16-isl-btn gold" }, "🏝️ 島くらしを始める！"));
    bcBody.appendChild(bcFoot);
    bcBox.appendChild(bcBody);
    ov.appendChild(bcBox);
    document.body.appendChild(ov);
    var _bc1 = ov.querySelector("#v18-sl-bc-close"); if (_bc1) _bc1.onclick = closeOverlays;
    var _bc2 = ov.querySelector("#v18-sl-bc-ok"); if (_bc2) _bc2.onclick = closeOverlays;
    var _bc3 = ov.querySelector("#v18-sl-bc-phone"); if (_bc3) _bc3.onclick = function () { openPhoneModal("events"); };
  }

  function openPhoneModal(tab) {
    if (typeof document === "undefined" || !document.body) return;
    closeOverlays();
    _phoneTab = tab || _phoneTab || "miles";
    var st = loadState(), ov = document.createElement("div");
    ov.id = "v18-sl-phone-ov"; ov.className = "v18-sl-overlay";
    var tabs = [
      { id: "miles", lbl: "🏅 今日のマイル" }, { id: "events", lbl: "🎪 イベント＆来訪者" },
      { id: "treasure", lbl: "🎈 おたから探索" }, { id: "errand", lbl: "🤝 住民おつかい" },
      { id: "post", lbl: "📬 ポスト" }, { id: "howto", lbl: "📖 遊び方図解" }
    ];
    var phBox = slMk("div", { className: "v18-sl-phone" });
    var phHd = slMk("div", { className: "v18-sl-phone-hd" });
    phHd.appendChild(slMk("div", { style: "font-weight:900;font-size:15px;" }, "📱 ほしぞら島スマホ"));
    phHd.appendChild(slMk("button", { type: "button", id: "v18-sl-ph-close", className: "v16-isl-btn sec" }, "✕ とじる"));
    phBox.appendChild(phHd);
    var phTabs = slMk("div", { className: "v18-sl-phone-tabs" });
    tabs.forEach(function (t) {
      phTabs.appendChild(slMk("button", { type: "button", className: "v16-isl-tab " + (_phoneTab === t.id ? "active" : ""), attrs: { "data-sl-pt": t.id } }, t.lbl));
    });
    phBox.appendChild(phTabs);
    var phBody = slMk("div", { className: "v18-sl-phone-body" });
    if (_phoneTab === "miles") {
      var mTop = slMk("div", { className: "v18-sl-card", style: "border-color:#fde047;" });
      mTop.appendChild(slMk("strong", null, "🏅 所持ほしマイル：" + (st.milesTotal || 0) + " マイル"));
      mTop.appendChild(slMk("span", null, "（日課をこなして毎日スタンプを集めよう！）"));
      phBody.appendChild(mTop);
      DAILY_MILES.forEach(function (m) {
        var done = !!st.milesDone[m.id];
        var card = slMk("div", { className: "v18-sl-card", style: "display:flex;justify-content:space-between;align-items:center;gap:8px;" });
        var left = slMk("div");
        left.appendChild(slMk("div", { style: "font-weight:800;" }, m.icon + " " + (m.name || "")));
        left.appendChild(slMk("div", { style: "font-size:11px;color:#94a3b8;" }, "報酬：+" + m.reward + "マイル＆+100ほしベル"));
        card.appendChild(left);
        if (done) card.appendChild(slMk("span", { style: "color:#4ade80;font-weight:900;font-size:12px;" }, "✅ 達成済"));
        else card.appendChild(slMk("button", { type: "button", className: "v16-isl-btn", attrs: { "data-sl-mile": m.id } }, "やってみる"));
        phBody.appendChild(card);
      });
    } else if (_phoneTab === "events") {
      var vis = getTodayVisitor(), ev = getSeasonEvent(), vDone = st.visitorDoneDay === st.dayKey, eDone = st.seasonEventDoneDay === st.dayKey;
      var vc = slMk("div", { className: "v18-sl-card", style: "border-color:#38bdf8;" });
      vc.appendChild(slMk("div", { style: "font-weight:900;color:#7dd3fc;font-size:14px;" }, vis.icon + " 今日の来訪者：" + (vis.name || "") + "（" + (vis.title || "") + "）"));
      vc.appendChild(slMk("div", { style: "font-size:12px;margin:4px 0;" }, "「" + (vis.greeting || "") + "」"));
      vc.appendChild(slMk("div", { style: "font-size:11px;color:#fef08a;margin-bottom:6px;" }, "💡 豆知識：" + (vis.tip || "")));
      vc.appendChild(slMk("button", { type: "button", id: "v18-sl-do-vis", className: "v16-isl-btn " + (vDone ? "sec" : "gold") }, vDone ? "✅ 今日は交流済み（もう一度聞く）" : vis.actionLabel));
      phBody.appendChild(vc);
      var ec = slMk("div", { className: "v18-sl-card", style: "border-color:#f472b6;" });
      ec.appendChild(slMk("div", { style: "font-weight:900;color:#f9a8d4;font-size:14px;" }, ev.icon + " 季節イベント：" + (ev.name || "")));
      ec.appendChild(slMk("div", { style: "font-size:12px;margin:4px 0;" }, ev.desc || ""));
      ec.appendChild(slMk("div", { style: "font-size:11px;color:#a7f3d0;margin-bottom:6px;" }, "💡 科学の豆知識：" + (ev.fact || "")));
      var eRow = slMk("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" });
      eRow.appendChild(slMk("button", { type: "button", id: "v18-sl-do-ev", className: "v16-isl-btn " + (eDone ? "sec" : "gold") }, eDone ? "✅ 参加済み（再体験）" : ev.actionLabel));
      eRow.appendChild(slMk("button", { type: "button", id: "v18-sl-do-fw", className: "v16-isl-btn" }, "🎇 島に花火を打ち上げる！"));
      ec.appendChild(eRow);
      phBody.appendChild(ec);
    } else if (_phoneTab === "treasure") {
      var list = [
        { id: "balloon", icon: "🎈", name: "空飛ぶ風船プレゼント", desc: "空を流れている赤い風船をキャッチして特製家具＆ほしベルをGET！" },
        { id: "bottle", icon: "🍾", name: "砂浜のメッセージボトル", desc: "波打ち際に流れ着いたボトルからDIYのひらめきを見つけよう！" },
        { id: "glow", icon: "✨", name: "キラキラ光る地面を掘る", desc: "島に1か所だけ現れる光る地面からほしベルの袋を掘り当てよう！" },
        { id: "rock", icon: "🪨", name: "島の岩をリズミカルに叩く", desc: "スコップで岩をコンコン叩いて鉱石とほしベルを集めよう！" }
      ];
      list.forEach(function (t) {
        var done = !!st.treasures[t.id];
        var card = slMk("div", { className: "v18-sl-card", style: "display:flex;justify-content:space-between;align-items:center;gap:8px;" });
        var left = slMk("div");
        left.appendChild(slMk("div", { style: "font-weight:800;" }, t.icon + " " + t.name));
        left.appendChild(slMk("div", { style: "font-size:11.5px;color:#cbd5e1;" }, t.desc));
        card.appendChild(left);
        if (done) card.appendChild(slMk("span", { style: "color:#4ade80;font-weight:900;font-size:12px;" }, "✅ 回収済"));
        else card.appendChild(slMk("button", { type: "button", className: "v16-isl-btn gold", attrs: { "data-sl-tr": t.id } }, "見つける！"));
        phBody.appendChild(card);
      });
    } else if (_phoneTab === "errand") {
      var er = getTodayErrand(), doneE = st.errandDoneDay === st.dayKey;
      var erCard = slMk("div", { className: "v18-sl-card", style: "border-color:#fde047;" });
      erCard.appendChild(slMk("div", { style: "font-weight:900;font-size:14px;color:#fef08a;" }, er.icon + " " + (er.npc || "") + "のお願い：" + (er.title || "")));
      erCard.appendChild(slMk("div", { style: "font-size:12.5px;margin:6px 0;" }, "「" + (er.desc || "") + "」"));
      erCard.appendChild(slMk("div", { style: "font-size:11.5px;color:#a7f3d0;margin-bottom:8px;" }, "お礼：+" + er.rewardBell + "ほしベル＆+" + er.rewardMile + "マイル"));
      erCard.appendChild(slMk("button", { type: "button", id: "v18-sl-do-er", className: "v16-isl-btn " + (doneE ? "sec" : "gold") }, doneE ? "✅ おつかい完了済み" : "🤝 おつかいを達成する！"));
      phBody.appendChild(erCard);
    } else if (_phoneTab === "post") {
      st.letters.forEach(function (l) {
        var lCard = slMk("div", { className: "v18-sl-card" });
        var lTop = slMk("div", { style: "display:flex;justify-content:space-between;align-items:center;" });
        lTop.appendChild(slMk("strong", null, l.icon + " " + (l.title || "")));
        lTop.appendChild(slMk("span", { style: "font-size:11px;color:#94a3b8;" }, "差出人：" + (l.from || "")));
        lCard.appendChild(lTop);
        lCard.appendChild(slMk("div", { style: "font-size:12px;color:#e2e8f0;margin:5px 0;" }, l.body || ""));
        if (l.claimed) lCard.appendChild(slMk("span", { style: "font-size:11px;color:#4ade80;" }, "✅ プレゼント受取済"));
        else lCard.appendChild(slMk("button", { type: "button", className: "v16-isl-btn gold", attrs: { "data-sl-lt": String(l.id) } }, "🎁 同封プレゼント受取 (+" + (l.giftBell || 0) + "ほしベル)"));
        phBody.appendChild(lCard);
      });
    } else {
      [
        { c: "#86efac", t: "ステップ1：島を歩いて集めよう", d: "画面タップ・十字ボタン・WASDで自由に散策！道具を切り替えて「✨アクション」または下のスローライフバーで採集・釣り・水やりができます。" },
        { c: "#7dd3fc", t: "ステップ2：寄贈・DIY・出荷で島を育てよう", d: "見つけた生きものや化石は「🏛️博物館」へ寄贈、素材は「🌱DIY」で家具づくり、農作物は「🌾旬のマルシェ」へ出荷してほしベルを貯めよう！" },
        { c: "#f9a8d4", t: "ステップ3：住民と仲良く＆季節イベント", d: "毎日変わる来訪者・季節イベント・おつかい・風船＆メッセージボトルを楽しもう！「🌅次の日へ進める」と新しい1日が始まります。" },
        { c: "#fde047", t: "ステップ4：マイホーム増築＆島クリエイト", d: "「👷島クリエイト」で道・川・橋・崖を自由にデザイン！島評価★3を目指そう！" }
      ].forEach(function (stItem) {
        var hc = slMk("div", { className: "v18-sl-card" });
        hc.appendChild(slMk("strong", { style: "color:" + stItem.c + ";" }, stItem.t));
        hc.appendChild(slMk("div", { style: "font-size:12px;margin-top:3px;" }, stItem.d));
        phBody.appendChild(hc);
      });
    }
    phBox.appendChild(phBody);
    ov.appendChild(phBox);
    document.body.appendChild(ov);
    var _ph1 = ov.querySelector("#v18-sl-ph-close"); if (_ph1) _ph1.onclick = closeOverlays;
    ov.querySelectorAll("[data-sl-pt]").forEach(function (b) { b.onclick = function () { openPhoneModal(b.getAttribute("data-sl-pt")); }; });
    ov.querySelectorAll("[data-sl-mile]").forEach(function (b) {
      b.onclick = function () {
        var mid = b.getAttribute("data-sl-mile");
        try {
          if (mid === "m_tree" && SL.V18IslandCozy) SL.V18IslandCozy.runAction("chop");
          else if (mid === "m_fish" && SL.V18IslandCozy) SL.V18IslandCozy.runAction("fish");
          else if (mid === "m_water" && SL.V18IslandCozy) SL.V18IslandCozy.runAction("water");
          else if (mid === "m_talk" && SL.V18IslandCozy) SL.V18IslandCozy.runAction("camp");
        } catch (e) { void e; }
        completeMile(mid); openPhoneModal("miles");
      };
    });
    var bVis = ov.querySelector("#v18-sl-do-vis"); if (bVis) bVis.onclick = function () { interactVisitor(); openPhoneModal("events"); };
    var bEv = ov.querySelector("#v18-sl-do-ev"); if (bEv) bEv.onclick = function () { joinSeasonEvent(); openPhoneModal("events"); };
    var bFw = ov.querySelector("#v18-sl-do-fw"); if (bFw) bFw.onclick = function () { startFireworks(20000); closeOverlays(); showToast("🎇 ほしぞら打ち上げ花火スタート！フィールドの夜空を見よう！"); };
    ov.querySelectorAll("[data-sl-tr]").forEach(function (b) { b.onclick = function () { collectTreasure(b.getAttribute("data-sl-tr")); openPhoneModal("treasure"); }; });
    var bEr = ov.querySelector("#v18-sl-do-er"); if (bEr) bEr.onclick = function () { completeErrand(); openPhoneModal("errand"); };
    ov.querySelectorAll("[data-sl-lt]").forEach(function (b) { b.onclick = function () { claimLetter(b.getAttribute("data-sl-lt")); openPhoneModal("post"); }; });
  }

  function closeOverlays() {
    _broadcastOpen = false;
    if (typeof document === "undefined") return;
    ["v18-sl-phone-ov", "v18-sl-broadcast-ov"].forEach(function (id) { var el = document.getElementById(id); if (el) el.remove(); });
  }

  function refreshHud() {
    if (typeof document === "undefined") return;
    var modal = document.getElementById(MODAL_ID);
    if (!modal || modal.style.display === "none") return;
    ensureStyles(); renderStageHud(modal);
  }

  function scheduleRefresh() {
    if (_moTimer) clearTimeout(_moTimer);
    _moTimer = setTimeout(function () {
      _moTimer = null; if (_moBusy) return; _moBusy = true;
      try { refreshHud(); if (_mo && _mo.takeRecords) _mo.takeRecords(); } finally { _moBusy = false; }
    }, 30);
  }

  function install() {
    if (typeof document === "undefined") return;
    ensureStyles();
    if (typeof MutationObserver === "function" && !_mo && document.body) {
      _mo = new MutationObserver(function () { if (!_moBusy) scheduleRefresh(); });
      _mo.observe(document.body, { childList: true, subtree: true });
    }
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", function () { var cv = document.getElementById("v16-ex-canvas"); if (cv) syncCanvasSize(cv); });
    }
    scheduleRefresh();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
    else install();
  }

  SL.V18IslandSlowlife = {
    _ver: 1, syncCanvasSize: syncCanvasSize, drawOverlayFx: drawOverlayFx,
    openBroadcastModal: openBroadcastModal, openPhoneModal: openPhoneModal, closeOverlays: closeOverlays,
    getTodayVisitor: getTodayVisitor, getSeasonEvent: getSeasonEvent, getTodayErrand: getTodayErrand,
    getActiveGuideStep: getActiveGuideStep, claimGuideStep: claimGuideStep, interactVisitor: interactVisitor,
    joinSeasonEvent: joinSeasonEvent, completeErrand: completeErrand, collectTreasure: collectTreasure,
    claimLetter: claimLetter, completeMile: completeMile, startFireworks: startFireworks,
    refreshHud: refreshHud, getState: loadState,
    DAILY_VISITORS: DAILY_VISITORS, SEASON_EVENTS: SEASON_EVENTS, GUIDE_STEPS: GUIDE_STEPS, DAILY_MILES: DAILY_MILES
  };
})();
