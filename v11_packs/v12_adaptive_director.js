// v12.0 Adaptive Director & All-100 Mechanics Engine
// プレーヤー状況（HP/ひP/敵残HP/歩数/連勝/復習在庫/テンポ設定）に応じて最適な仕掛けのみを発動
(function () {

function slV12ShuffleCopy(arr) {
  var a = Array.isArray(arr) ? arr.slice() : [];
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
function slV12NormalizeAndShuffleChoices(rawChoices, ansIdx) {
  if (!Array.isArray(rawChoices)) return [];
  var idx = (typeof ansIdx === "number" && ansIdx >= 0) ? ansIdx : 0;
  var mapped = rawChoices.map(function(item, i) {
    if (item && typeof item === "object" && ("text" in item || "label" in item)) {
      var txt = ("text" in item) ? item.text : item.label;
      var ok = ("correct" in item) ? !!item.correct : (i === idx);
      return { text: String(txt), correct: ok };
    }
    return { text: String(item), correct: i === idx };
  });
  return slV12ShuffleCopy(mapped);
}

  window.SL = window.SL || {};

  var TEMPO_PRESETS = {
    fast:     { label: "サクサク", cooldownMs: 22000, exploreSteps: 28, battleRate: 0.22 },
    balanced: { label: "バランス", cooldownMs: 10000, exploreSteps: 18, battleRate: 0.42 },
    rich:     { label: "たっぷり", cooldownMs: 4000,  exploreSteps: 11, battleRate: 0.72 }
  };

  var TV_RANKS = [
    "👑 一流の冒険者",
    "⭐ 普通の実力者",
    "📘 二流チャレンジャー",
    "🌀 三流みならい",
    "💧 映す価値なし（スライム姿）"
  ];

  var CHICO_LINES = [
    "ボーッと冒険してんじゃねーよ！ 解説を1行読めば次はバッチリだぞ！",
    "おっとうっかり！ 今ここで覚え直せば本番で無双できるチャンス！",
    "惜しいっ！ 弱点リベンジリストに登録したぞ。次こそ仕留めよう！"
  ];

  var CATALOG_100 = [
    { id: 1,  cat: "戦闘", name: "会心の一撃確定チャンス", ctx: "battle_attack", tier: 1 },
    { id: 2,  cat: "戦闘", name: "見方・考え方4段階チャージ必殺", ctx: "battle_spark", tier: 2 },
    { id: 3,  cat: "戦闘", name: "属性弱点スキャン分析", ctx: "battle_start", tier: 1 },
    { id: 4,  cat: "戦闘", name: "ひP緊急リチャージ", ctx: "battle_low_ip", tier: 1 },
    { id: 5,  cat: "戦闘", name: "状態異常の自力解除", ctx: "battle_enemy", tier: 2 },
    { id: 6,  cat: "戦闘", name: "かばう・庇護の盾", ctx: "battle_enemy_pinch", tier: 2 },
    { id: 7,  cat: "戦闘", name: "先制攻撃の権利争い", ctx: "battle_start", tier: 1 },
    { id: 8,  cat: "戦闘", name: "逃走成功率アップの機転", ctx: "battle_run", tier: 1 },
    { id: 9,  cat: "戦闘", name: "追い打ち連撃コンボ", ctx: "battle_attack", tier: 2 },
    { id: 10, cat: "戦闘", name: "敵の回復・強化阻止", ctx: "battle_enemy", tier: 2 },
    { id: 11, cat: "戦闘", name: "呪文の詠唱短縮・威力増幅", ctx: "battle_magic", tier: 2 },
    { id: 12, cat: "戦闘", name: "ぬすむ・レアドロップ追加", ctx: "battle_victory", tier: 2 },
    { id: 13, cat: "戦闘", name: "ボス形態変化の弱点看破", ctx: "battle_boss", tier: 3 },
    { id: 14, cat: "戦闘", name: "HP1で踏ん張る根性判定", ctx: "battle_enemy_pinch", tier: 2 },
    { id: 15, cat: "戦闘", name: "節一致ダメージボーナス", ctx: "battle_spark", tier: 2 },
    { id: 16, cat: "戦闘", name: "誤答ヒント付き学び直し再挑戦", ctx: "battle_retry", tier: 1 },
    { id: 17, cat: "戦闘", name: "難問突破・経験値ブースト演出", ctx: "battle_spark", tier: 3 },
    { id: 18, cat: "戦闘", name: "トドメの一撃＆連鎖フィニッシュ", ctx: "battle_finish", tier: 2 },
    { id: 19, cat: "探索", name: "封印の扉・結界解除", ctx: "explore_dungeon", tier: 2 },
    { id: 20, cat: "探索", name: "崩れる床・落とし穴回避", ctx: "explore_dungeon", tier: 1 },
    { id: 21, cat: "探索", name: "闇の洞窟の灯り点灯", ctx: "explore_dungeon", tier: 1 },
    { id: 22, cat: "探索", name: "ワープポイント行き先指定", ctx: "explore_dungeon", tier: 2 },
    { id: 23, cat: "探索", name: "毒沼・ダメージ床の無効化", ctx: "explore_field", tier: 1 },
    { id: 24, cat: "探索", name: "隠し通路・隠し部屋の出現", ctx: "explore_dungeon", tier: 2 },
    { id: 25, cat: "探索", name: "水位操作・跳ね橋の架け替え", ctx: "explore_field", tier: 2 },
    { id: 26, cat: "探索", name: "天候・時間帯の切り替え祭壇", ctx: "explore_field", tier: 2 },
    { id: 27, cat: "探索", name: "巨岩破壊・倒木粉砕の一撃", ctx: "explore_field", tier: 1 },
    { id: 28, cat: "探索", name: "宝箱トラップ解除＆2倍獲得", ctx: "chest_open", tier: 1 },
    { id: 29, cat: "探索", name: "もう一歩のスタミナ・HP回復", ctx: "explore_pinch", tier: 1 },
    { id: 30, cat: "探索", name: "最短ルート案内コンパス", ctx: "explore_dungeon", tier: 1 },
    { id: 31, cat: "探索", name: "採掘・採取ポイント品質アップ", ctx: "explore_field", tier: 1 },
    { id: 32, cat: "探索", name: "魔物の警戒心ダウン先制準備", ctx: "explore_field", tier: 2 },
    { id: 33, cat: "探索", name: "封印された祠のステータス加護", ctx: "explore_field", tier: 2 },
    { id: 34, cat: "探索", name: "時限ギミックの制限時間解除", ctx: "explore_dungeon", tier: 2 },
    { id: 35, cat: "探索", name: "森の精霊の安全な抜け道案内", ctx: "explore_field", tier: 1 },
    { id: 36, cat: "探索", name: "ボス部屋前の覚悟の門・全回復", ctx: "explore_dungeon", tier: 3 },
    { id: 37, cat: "街・店", name: "宿屋VIPルーム全回復＆バフ", ctx: "npc_heal", tier: 1 },
    { id: 38, cat: "街・店", name: "武器防具屋の値引き交渉20%OFF", ctx: "shop_buy", tier: 2 },
    { id: 39, cat: "街・店", name: "道具屋のおまけ・福引き券", ctx: "shop_buy", tier: 1 },
    { id: 40, cat: "街・店", name: "村人・酒場の有力つぶやき解放", ctx: "npc_talk", tier: 1 },
    { id: 41, cat: "街・店", name: "図書館・古文書の解読ボーナス", ctx: "npc_scholar", tier: 2 },
    { id: 42, cat: "街・店", name: "カジノ・ミニゲーム賞金増量", ctx: "tv_hub", tier: 2 },
    { id: 43, cat: "街・店", name: "預かり所・売却額2倍の特別査定", ctx: "shop_sell", tier: 2 },
    { id: 44, cat: "街・店", name: "井戸・噴水の願い事ご利益", ctx: "explore_town", tier: 1 },
    { id: 45, cat: "街・店", name: "関所・警備兵の教養テスト", ctx: "npc_talk", tier: 2 },
    { id: 46, cat: "街・店", name: "屋台の隠し味レシピ回復強化", ctx: "explore_town", tier: 1 },
    { id: 47, cat: "街・店", name: "占い師の今日のラッキー教科", ctx: "npc_talk", tier: 1 },
    { id: 48, cat: "街・店", name: "長老・賢者のレア秘宝試練", ctx: "rare_trial", tier: 3 },
    { id: 49, cat: "街・店", name: "行商人の限定入荷連続クイズ", ctx: "rare_trial", tier: 3 },
    { id: 50, cat: "街・店", name: "子ども・動物とのなかよしクイズ", ctx: "npc_talk", tier: 1 },
    { id: 51, cat: "街・店", name: "掲示板クエスト追加ゴールド報酬", ctx: "explore_town", tier: 2 },
    { id: 52, cat: "街・店", name: "教会・神官の自動復活お守り", ctx: "npc_heal", tier: 2 },
    { id: 53, cat: "街・店", name: "鍛冶屋の銘入れ・属性強化", ctx: "shop_buy", tier: 2 },
    { id: 54, cat: "街・店", name: "町の復興・施設グレードアップ", ctx: "explore_town", tier: 2 },
    { id: 55, cat: "仲間・育成", name: "世代継承・教え合いスキル強化", ctx: "battle_victory", tier: 2 },
    { id: 56, cat: "仲間・育成", name: "馬車控えメンバー経験値シェア", ctx: "battle_victory", tier: 1 },
    { id: 57, cat: "仲間・育成", name: "仲間との絆・連携技ブースト", ctx: "npc_talk", tier: 2 },
    { id: 58, cat: "仲間・育成", name: "クラス適性試験ステータス加点", ctx: "rare_trial", tier: 2 },
    { id: 59, cat: "仲間・育成", name: "主人公の称号・二つ名獲得", ctx: "milestone", tier: 1 },
    { id: 60, cat: "仲間・育成", name: "成長タイプ伸びしろボーナス", ctx: "battle_victory", tier: 2 },
    { id: 61, cat: "仲間・育成", name: "回想・記憶の断片の復元", ctx: "explore_field", tier: 2 },
    { id: 62, cat: "仲間・育成", name: "ライバルとの知恵比べ対決", ctx: "battle_start", tier: 2 },
    { id: 63, cat: "仲間・育成", name: "仲間モンスター加入・進化条件", ctx: "battle_victory", tier: 2 },
    { id: 64, cat: "仲間・育成", name: "冒険日誌の穴埋め振り返り", ctx: "tv_hub", tier: 1 },
    { id: 65, cat: "仲間・育成", name: "パーティ陣形ボーナス発動", ctx: "battle_start", tier: 2 },
    { id: 66, cat: "仲間・育成", name: "真のルート・隠しご褒美開放", ctx: "rare_trial", tier: 3 },
    { id: 67, cat: "仲間・育成", name: "キャンプ焚き火の復習バフ", ctx: "explore_pinch", tier: 1 },
    { id: 68, cat: "仲間・育成", name: "師匠の卒業試験・奥義獲得", ctx: "rare_trial", tier: 4 },
    { id: 69, cat: "仲間・育成", name: "家族・故郷からの差し入れ開封", ctx: "explore_town", tier: 1 },
    { id: 70, cat: "仲間・育成", name: "見方・考え方4段階制覇バッジ", ctx: "milestone", tier: 3 },
    { id: 71, cat: "テレビ番組", name: "早押しタイムアタック倍率", ctx: "tv_speed", tier: 1 },
    { id: 72, cat: "テレビ番組", name: "ライフライン（50:50/観客/電話）", ctx: "tv_millionaire", tier: 2 },
    { id: 73, cat: "テレビ番組", name: "賞金倍増＆ドロップアウト挑戦", ctx: "tv_millionaire", tier: 2 },
    { id: 74, cat: "テレビ番組", name: "ファイナルアンサー確認演出", ctx: "tv_millionaire", tier: 3 },
    { id: 75, cat: "テレビ番組", name: "芸能人格付けチェック風ランク", ctx: "tv_kakuzuke", tier: 2 },
    { id: 76, cat: "テレビ番組", name: "クイズ番組風ステップ選択", ctx: "tv_hub", tier: 2 },
    { id: 77, cat: "テレビ番組", name: "東大王風・見極めハイ難度戦", ctx: "tv_hub", tier: 3 },
    { id: 78, cat: "テレビ番組", name: "アタック25風パネル陣取り", ctx: "tv_panel", tier: 2 },
    { id: 79, cat: "テレビ番組", name: "99人の壁・連勝サバイバル", ctx: "tv_streak", tier: 2 },
    { id: 80, cat: "テレビ番組", name: "ヘキサゴン風お助け救済チャンス", ctx: "battle_retry", tier: 1 },
    { id: 81, cat: "テレビ番組", name: "ピンチランナー風ハラハラ追走", ctx: "explore_dungeon", tier: 2 },
    { id: 82, cat: "テレビ番組", name: "逃走中風ハンター回避ミッション", ctx: "tv_tosochu", tier: 2 },
    { id: 83, cat: "テレビ番組", name: "0円開拓風・素材クラフト獲得", ctx: "explore_field", tier: 1 },
    { id: 84, cat: "テレビ番組", name: "ポツンと一軒家・秘境のご褒美", ctx: "explore_field", tier: 2 },
    { id: 85, cat: "テレビ番組", name: "チコちゃん風コミカルツッコミ", ctx: "wrong_feedback", tier: 1 },
    { id: 86, cat: "テレビ番組", name: "教科テーマ別スペシャル回", ctx: "tv_hub", tier: 2 },
    { id: 87, cat: "テレビ番組", name: "朝昼夜の日替わりユルお題", ctx: "explore_town", tier: 1 },
    { id: 88, cat: "テレビ番組", name: "グランドフィナーレ総決算問題", ctx: "battle_boss", tier: 4 },
    { id: 89, cat: "やり込み", name: "節マスター王冠マーク獲得", ctx: "milestone", tier: 2 },
    { id: 90, cat: "やり込み", name: "図鑑の生態・裏話解放クイズ", ctx: "npc_scholar", tier: 1 },
    { id: 91, cat: "やり込み", name: "苦手・誤答の弱点リベンジ", ctx: "review_quest", tier: 1 },
    { id: 92, cat: "やり込み", name: "今日のミッション目標ボーナス", ctx: "daily_goal", tier: 1 },
    { id: 93, cat: "やり込み", name: "スキマ時間1問クイック閃き", ctx: "quick_1q", tier: 1 },
    { id: 94, cat: "やり込み", name: "全節制覇＆4段階到達メーター", ctx: "milestone", tier: 2 },
    { id: 95, cat: "やり込み", name: "解説しっかり確認ボーナス", ctx: "explain_read", tier: 1 },
    { id: 96, cat: "やり込み", name: "出題者からの腕試し挑戦状", ctx: "rare_trial", tier: 3 },
    { id: 97, cat: "やり込み", name: "時間差再出題・完全定着判定", ctx: "review_quest", tier: 2 },
    { id: 98, cat: "やり込み", name: "ノーヒント自力クリアの証", ctx: "milestone", tier: 2 },
    { id: 99, cat: "やり込み", name: "連続正解シールド（連勝保護）", ctx: "milestone", tier: 1 },
    { id: 100, cat: "やり込み", name: "次エリア・次節パスポート解放", ctx: "explore_dungeon", tier: 2 }
  ];

  var activeModalEl = null;
  var activeBannerEl = null;
  var bannerTimer = null;

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getSt() {
    return (window.SL.State && window.SL.State.get) ? window.SL.State.get() : null;
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function ensureV12() {
    var st = getSt();
    if (!st) return null;
    if (!st.v12) {
      var subjs = (window.SL.DB && window.SL.DB.SUBJECTS) ? window.SL.DB.SUBJECTS : ["国語", "算数・数学", "理科", "社会", "外国語・英語"];
      st.v12 = {
        tempo: "balanced",
        streak: 0,
        maxStreak: 0,
        shieldCharges: 1,
        tierGauge: 0,
        noHintCount: 0,
        expReadBonus: 0,
        lifelines: { f50: 2, aud: 2, phn: 2 },
        tvRankIdx: 0,
        tvPrizePool: 100,
        titles: ["学びの旅人"],
        activeTitle: "学びの旅人",
        daily: { date: todayKey(), target: 5, solved: 0, claimed: false },
        reviewQueue: [],
        masteredReviews: 0,
        seenIds: {},
        recentLog: [],
        luckySubject: subjs[Math.floor(Math.random() * subjs.length)],
        panelBoard: [0,0,0,0,0,0,0,0,0],
        lastTriggerAt: 0,
        lastExploreStep: 0
      };
    }
    if (!st.v12.daily || st.v12.daily.date !== todayKey()) {
      st.v12.daily = { date: todayKey(), target: 5, solved: 0, claimed: false };
    }
    return st.v12;
  }

  function markSeen(id, reason) {
    var v = ensureV12();
    if (!v || !id) return;
    v.seenIds[id] = (v.seenIds[id] || 0) + 1;
    var item = null;
    for (var i = 0; i < CATALOG_100.length; i++) {
      if (CATALOG_100[i].id === id) { item = CATALOG_100[i]; break; }
    }
    if (item) {
      v.recentLog.unshift({ id: id, name: item.name, reason: reason || "", at: Date.now() });
      if (v.recentLog.length > 25) v.recentLog.pop();
    }
    if (window.SL.State && window.SL.State.markDirty) window.SL.State.markDirty();
  }

  function getPartyHpRatio() {
    var st = getSt();
    if (!st || !st.party || !st.party.length) return 1;
    var hp = 0, mhp = 0;
    for (var i = 0; i < st.party.length; i++) {
      hp += Math.max(0, st.party[i].hp || 0);
      mhp += Math.max(1, st.party[i].maxHp || 1);
    }
    return mhp > 0 ? hp / mhp : 1;
  }

  function pickQuestion(preferredSubj, tierNum, useReview) {
    var v = ensureV12();
    if (useReview && v && v.reviewQueue.length > 0) {
      var rev = v.reviewQueue[0];
      return {
        isReview: true,
        question: rev.question,
        choices: rev.choices,
        explain: rev.explain,
        unit: rev.unit || null,
        meta: rev.meta
      };
    }
    var h9 = window.SL.HiramekiV9;
    var st = getSt();
    if (h9 && h9.pickNextUnitQuiz && st) {
      var tIdx = Math.max(0, Math.min(3, (tierNum || 1) - 1));
      var tierObj = (h9.TIERS && h9.TIERS[tIdx]) ? h9.TIERS[tIdx] : { tier: 1, shortName: "①個別知技", field: "k1" };
      var subjs = (window.SL.DB && window.SL.DB.SUBJECTS) ? window.SL.DB.SUBJECTS.slice() : ["国語", "算数・数学", "理科", "社会"];
      var tryOrder = preferredSubj ? [preferredSubj].concat(subjs) : subjs;
      for (var i = tryOrder.length - 1; i > (preferredSubj ? 1 : 0); i--) {
        var j = (preferredSubj ? 1 : 0) + Math.floor(Math.random() * (i - (preferredSubj ? 1 : 0) + 1));
        var tmp = tryOrder[i]; tryOrder[i] = tryOrder[j]; tryOrder[j] = tmp;
      }
      for (var k = 0; k < tryOrder.length; k++) {
        var q = h9.pickNextUnitQuiz(tryOrder[k], tierObj);
        if (q) return q;
      }
    }
    return null;
  }

  function recordAnswer(quiz, ok, usedHint) {
    var v = ensureV12();
    if (!v) return;
    if (ok) {
      v.streak += 1;
      if (v.streak > v.maxStreak) v.maxStreak = v.streak;
      v.tierGauge = Math.min(100, v.tierGauge + 25);
      v.daily.solved += 1;
      if (v.tvRankIdx > 0) v.tvRankIdx -= 1;
      if (!usedHint) {
        v.noHintCount += 1;
        markSeen(98, "ノーヒント正解");
      }
      if (quiz && quiz.isReview && v.reviewQueue.length > 0) {
        v.reviewQueue.shift();
        v.masteredReviews += 1;
        markSeen(97, "時間差リベンジ完全定着");
      }
      if (v.streak === 3 && v.titles.indexOf("連続正解の使い手") === -1) {
        v.titles.push("連続正解の使い手"); v.activeTitle = "連続正解の使い手"; markSeen(59, "3連勝称号");
      }
      if (v.streak === 7 && v.titles.indexOf("ひらめきの賢者") === -1) {
        v.titles.push("ひらめきの賢者"); v.activeTitle = "ひらめきの賢者"; markSeen(59, "7連勝称号");
      }
    } else {
      if (v.shieldCharges > 0 && v.streak > 0) {
        v.shieldCharges -= 1;
        markSeen(99, "連続正解シールド発動");
      } else {
        v.streak = 0;
      }
      if (v.tvRankIdx < TV_RANKS.length - 1) v.tvRankIdx += 1;
      if (quiz && !quiz.isReview) {
        v.reviewQueue.push({
          question: quiz.question,
          choices: quiz.choices,
          explain: quiz.explain,
          unit: quiz.unit || null,
          meta: quiz.meta
        });
        if (v.reviewQueue.length > 25) v.reviewQueue.shift();
        markSeen(91, "弱点リベンジ登録");
      }
    }
    if (window.SL.State && window.SL.State.markDirty) window.SL.State.markDirty();
  }

  function runQuizChallenge(opts, onComplete) {
    opts = opts || {};
    var totalQ = Math.max(1, opts.questionCount || 1);
    var curIdx = 0;
    var correctCount = 0;
    var fastBonus = false;
    var v = ensureV12();
    if (v) v.lastTriggerAt = Date.now();
    if (opts.mechanicId) markSeen(opts.mechanicId, opts.reason || opts.title);

    function showOne(_swapPreset) {
      var tierNow = Math.min(4, (opts.tier || 1) + (curIdx > 0 ? 1 : 0));
      var quiz = (_swapPreset && _swapPreset.quiz) ? _swapPreset.quiz : pickQuestion(opts.subject, tierNow, !!opts.useReview);
      if (!quiz) {
        if (onComplete) onComplete({ ok: true, passed: false, correctCount: totalQ, totalQ: totalQ });
        return;
      }

      if (activeModalEl) activeModalEl.remove();
      var wrap = document.createElement("div");
      wrap.id = "v12-modal-overlay";
      wrap.style.cssText = "position:fixed;inset:0;z-index:9990;background:rgba(4,8,22,0.88);display:flex;align-items:center;justify-content:center;padding:10px;";

      var _tlInfo = (opts.timeLimitSec && opts.timeLimitSec > 0 && window.SL && window.SL.calcQuizTimeLimit)
        ? window.SL.calcQuizTimeLimit(quiz, opts, tierNow)
        : { sec: (opts.timeLimitSec && opts.timeLimitSec > 0 ? Math.max(15, opts.timeLimitSec) : 0), label: "" };
      var totalTimeSec = _tlInfo.sec;
      var timeLeft = totalTimeSec;
      var timeMetaLabel = _tlInfo.label;
      var startedAt = Date.now();
      var usedHint = false;
      var pendingChoiceIdx = null;
      var m = quiz.meta || { gradeLabel: "総合", subject: "総合", unitLabel: "単元", sectionLabel: "節" };
      var _h9 = window.SL && window.SL.HiramekiV9;
      var _tierObj = (_h9 && _h9.TIERS && _h9.TIERS[Math.max(0, Math.min(3, tierNow - 1))])
        ? _h9.TIERS[Math.max(0, Math.min(3, tierNow - 1))]
        : { tier: tierNow, shortName: "段階" + tierNow, field: "k1" };
      var _swapSession = (_swapPreset && _swapPreset.session)
        ? _swapPreset.session
        : ((window.SL.QuizSwap && window.SL.QuizSwap.isAllowed && window.SL.QuizSwap.isAllowed())
            ? window.SL.QuizSwap.createSession(quiz, { subject: opts.subject || (quiz.unit && quiz.unit.subject) || null, tierObj: _tierObj, tier: tierNow })
            : null);

      var card = document.createElement("div");
      card.style.cssText = "width:100%;max-width:460px;max-height:92vh;overflow-y:auto;background:#0f172a;border:2px solid #38bdf8;border-radius:10px;padding:12px;color:#f8fafc;box-shadow:0 12px 32px rgba(0,0,0,0.7);font-size:12.5px;";

      var choiceHtml = "";
      for (var i = 0; i < quiz.choices.length; i++) {
        choiceHtml += '<button type="button" class="choice-btn" data-v12c="' + i + '" style="width:100%;text-align:left;margin:4px 0;">' + (i + 1) + '. ' + esc(quiz.choices[i].text) + '</button>';
      }

      var ll = v ? v.lifelines : { f50: 1, aud: 1, phn: 1 };
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
          '<div style="font-weight:700;color:#fde68a;">' + esc(opts.title || "⚡ 状況連動ひらめき") + (totalQ > 1 ? '（' + (curIdx + 1) + '/' + totalQ + '問目）' : '') + '</div>' +
          (timeLeft > 0 ? '<span id="v12-tm" style="color:#7dd3fc;font-weight:800;white-space:nowrap;">⏱ ' + timeLeft + '秒' + (timeMetaLabel ? ' <small style="font-size:0.7em;color:#cbd5e1;font-weight:600;">(' + esc(timeMetaLabel) + ')</small>' : '') + '</span>' : '<span style="color:#93c5fd;font-size:10.5px;">' + esc(opts.badge || "テンポ最適化") + '</span>') +
        '</div>' +
        (timeLeft > 0 ? '<div style="width:100%;height:7px;background:#1e293b;border-radius:999px;overflow:hidden;margin:2px 0 8px;border:1px solid #334155;"><div id="v12-tm-bar" style="width:100%;height:100%;background:linear-gradient(90deg,#38bdf8,#22c55e);transition:width 0.9s linear,background 0.3s;"></div></div>' : '') +
        '<div style="display:none;">' +
        '</div>' +
        (opts.subtitle ? '<div style="font-size:11px;color:#7dd3fc;margin-bottom:6px;">' + esc(opts.subtitle) + '</div>' : '') +
        '<div class="quiz-meta-box" style="margin-bottom:6px;">' +
          '<div class="quiz-meta-row">' +
            '<span class="qm-tag qm-grade">' + esc(m.gradeLabel) + '</span>' +
            '<span class="qm-tag qm-subj">' + esc(m.subject) + '</span>' +
            '<span class="qm-tag qm-tier">段階' + tierNow + '</span>' +
            (quiz.isReview ? '<span class="qm-tag qm-weak">🔁弱点リベンジ</span>' : '') +
            ((window.SL.QuizSwap && window.SL.QuizSwap.renderBadgeHtml) ? window.SL.QuizSwap.renderBadgeHtml(quiz) : '') +
          '</div>' +
          '<div style="margin-top:2px;font-size:10.5px;color:#cbd5e1;">【単元】' + esc(m.unitLabel) + ' ／ 【節】' + esc(m.sectionLabel) + '</div>' +
        '</div>' +
        '<div style="font-weight:700;line-height:1.5;margin-bottom:6px;color:#fff;">' + esc(quiz.question) + '</div>' +
        '<div id="v12-hint-line" style="display:none;margin-bottom:6px;padding:6px 8px;background:#1e1b4b;border:1px solid #6366f1;border-radius:6px;font-size:11px;color:#e0e7ff;"></div>' +
        '<div id="v12-qswap-host" style="display:none;"></div>' +
        '<div id="v12-choices">' + choiceHtml + '</div>' +
        '<div id="v12-fa-box" style="display:none;margin:6px 0;padding:8px;background:#451a03;border:1px solid #f59e0b;border-radius:6px;text-align:center;">' +
          '<div style="font-weight:700;color:#fde68a;margin-bottom:5px;">🎙 ファイナルアンサー？（これで決定しますか？）</div>' +
          '<button type="button" id="v12-fa-yes" class="top-btn active" style="margin-right:6px;">ファイナルアンサー！</button>' +
          '<button type="button" id="v12-fa-no" class="top-btn">選び直す</button>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:space-between;margin-top:7px;">' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
            '<button type="button" id="v12-ll-50" class="top-btn"' + (ll.f50 > 0 ? '' : ' disabled') + '>50:50(' + ll.f50 + ')</button>' +
            '<button type="button" id="v12-ll-aud" class="top-btn"' + (ll.aud > 0 ? '' : ' disabled') + '>観客(' + ll.aud + ')</button>' +
            '<button type="button" id="v12-ll-phn" class="top-btn"' + (ll.phn > 0 ? '' : ' disabled') + '>仲間(' + ll.phn + ')</button>' +
          '</div>' +
          (opts.allowPass !== false ? '<button type="button" id="v12-pass" class="top-btn" style="background:#334155;">' + esc(opts.passLabel || "今回は見送る") + '</button>' : '') +
        '</div>' +
        '<div id="v12-res" style="display:none;margin-top:8px;padding:8px;background:#172554;border-radius:6px;line-height:1.45;"></div>';

      wrap.appendChild(card);
      document.body.appendChild(wrap);
      activeModalEl = wrap;

      var answered = false;
      var tick = null;
      if (timeLeft > 0) {
        tick = setInterval(function () {
          var faEl = document.getElementById("v12-fa-box");
          if (faEl && faEl.style.display && faEl.style.display !== "none") return;
          timeLeft -= 1;
          var rem = Math.max(0, timeLeft);
          var pct = totalTimeSec > 0 ? Math.max(0, Math.round((rem / totalTimeSec) * 100)) : 0;
          var el = document.getElementById("v12-tm");
          if (el) {
            el.innerHTML = '⏱ ' + rem + '秒' + (timeMetaLabel ? ' <small style="font-size:0.7em;color:#cbd5e1;font-weight:600;">(' + esc(timeMetaLabel) + ')</small>' : '');
            el.style.color = rem <= 5 ? "#fb7185" : (pct <= 45 ? "#fde047" : "#7dd3fc");
          }
          var bar = document.getElementById("v12-tm-bar");
          if (bar) {
            bar.style.width = pct + "%";
            bar.style.background = rem <= 5 ? "linear-gradient(90deg,#ef4444,#fb7185)" : (pct <= 45 ? "linear-gradient(90deg,#f59e0b,#fde047)" : "linear-gradient(90deg,#38bdf8,#22c55e)");
          }
          if (rem > 0 && rem <= 5 && window.SL.Audio && window.SL.Audio.playSE) {
            window.SL.Audio.playSE("timer_tick");
          }
          if (timeLeft <= 0) { clearInterval(tick); settle(false, false); }
        }, 1000);
      }

      function settle(ok, passed) {
        if (answered) return;
        answered = true;
        if (tick) clearInterval(tick);
        if (window.SL.QuizSwap && window.SL.QuizSwap.disableIn) window.SL.QuizSwap.disableIn(wrap);
        if (passed) {
          wrap.remove(); activeModalEl = null;
          if (onComplete) onComplete({ ok: false, passed: true, correctCount: correctCount, totalQ: totalQ });
          return;
        }
        var _fastMs = totalTimeSec > 0 ? Math.max(6000, Math.round(totalTimeSec * 0.4) * 1000) : 8000;
        if (Date.now() - startedAt <= _fastMs && ok) fastBonus = true;
        recordAnswer(quiz, ok, usedHint);
        if (ok) {
          correctCount++;
          if (window.SL.Audio) window.SL.Audio.playSE("correct");
        } else {
          if (window.SL.Audio) window.SL.Audio.playSE("wrong");
          markSeen(85, "コミカルツッコミ演出");
        }

        var rightTxt = "";
        for (var r = 0; r < quiz.choices.length; r++) {
          if (quiz.choices[r].correct) { rightTxt = quiz.choices[r].text; break; }
        }
        var chico = CHICO_LINES[Math.floor(Math.random() * CHICO_LINES.length)];
        var resEl = document.getElementById("v12-res");
        resEl.style.display = "block";
        resEl.innerHTML =
          '<div style="font-weight:700;color:' + (ok ? '#86efac' : '#fca5a5') + ';margin-bottom:3px;">' +
            (ok ? ('⭕ 正解！' + (fastBonus ? ' ⚡早押しボーナス！' : '')) : ('❌ 不正解… 正解は「' + esc(rightTxt) + '」')) +
          '</div>' +
          (!ok ? '<div style="color:#fde68a;font-size:11px;margin-bottom:4px;">💬 ' + esc(chico) + '</div>' : '') +
          '<div style="font-size:11.5px;color:#dbeafe;">📘 ' + esc(quiz.explain || "考え方の筋道を確認しておこう。") + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">' +
            '<button type="button" id="v12-exp-ok" class="top-btn active">📘 理解した！（ヒント+1）</button>' +
            '<button type="button" id="v12-go-next" class="top-btn" style="background:#2563eb;color:#fff;">つぎへ ▶</button>' +
          '</div>';

        var expBtn = document.getElementById("v12-exp-ok");
        expBtn.addEventListener("click", function () {
          expBtn.disabled = true;
          if (v) {
            v.expReadBonus += 1;
            if (v.expReadBonus % 3 === 0) v.lifelines.f50 += 1;
            markSeen(95, "解説確認ボーナス");
          }
          expBtn.textContent = "✅ 理解度UP！";
        });
        document.getElementById("v12-go-next").addEventListener("click", function () {
          wrap.remove(); activeModalEl = null;
          curIdx++;
          if (ok && curIdx < totalQ) {
            showOne();
          } else {
            if (onComplete) onComplete({
              ok: (correctCount === totalQ),
              passed: false,
              correctCount: correctCount,
              totalQ: totalQ,
              fastBonus: fastBonus
            });
          }
        });
      }

      var cBtns = card.querySelectorAll("[data-v12c]");
      for (var c = 0; c < cBtns.length; c++) {
        (function (idx) {
          cBtns[idx].addEventListener("click", function () {
            if (answered) return;
            if (opts.finalAnswer) {
              pendingChoiceIdx = idx;
              document.getElementById("v12-fa-box").style.display = "block";
              markSeen(74, "ファイナルアンサー演出");
            } else {
              settle(!!quiz.choices[idx].correct, false);
            }
          });
        })(c);
      }

      var faYes = document.getElementById("v12-fa-yes");
      var faNo = document.getElementById("v12-fa-no");
      if (faYes) faYes.addEventListener("click", function () {
        if (pendingChoiceIdx !== null) settle(!!quiz.choices[pendingChoiceIdx].correct, false);
      });
      if (faNo) faNo.addEventListener("click", function () {
        pendingChoiceIdx = null;
        document.getElementById("v12-fa-box").style.display = "none";
      });

      var b50 = document.getElementById("v12-ll-50");
      var bAud = document.getElementById("v12-ll-aud");
      var bPhn = document.getElementById("v12-ll-phn");
      var hLine = document.getElementById("v12-hint-line");

      if (b50) b50.addEventListener("click", function () {
        if (!v || v.lifelines.f50 <= 0) return;
        v.lifelines.f50--; usedHint = true; b50.disabled = true; markSeen(72, "50:50使用");
        var cut = 0;
        for (var k = 0; k < quiz.choices.length && cut < 2; k++) {
          if (!quiz.choices[k].correct) {
            var btn = card.querySelector('[data-v12c="' + k + '"]');
            if (btn) { btn.disabled = true; btn.style.opacity = "0.25"; cut++; }
          }
        }
      });
      if (bAud) bAud.addEventListener("click", function () {
        if (!v || v.lifelines.aud <= 0) return;
        v.lifelines.aud--; usedHint = true; bAud.disabled = true; markSeen(72, "オーディエンス使用");
        var rightIdx = 0;
        for (var k = 0; k < quiz.choices.length; k++) if (quiz.choices[k].correct) rightIdx = k;
        hLine.style.display = "block";
        hLine.textContent = "👥 村人オーディエンス投票：『" + (rightIdx + 1) + "番』が 68% で最多支持！";
      });
      if (bPhn) bPhn.addEventListener("click", function () {
        if (!v || v.lifelines.phn <= 0) return;
        v.lifelines.phn--; usedHint = true; bPhn.disabled = true; markSeen(72, "仲間テレフォン使用");
        hLine.style.display = "block";
        hLine.textContent = "📞 仲間の助言：「" + (quiz.explain ? quiz.explain.slice(0, 26) + "…がヒントだよ！" : "単元のキーワードに注目しよう！") + "」";
      });

      var pBtn = document.getElementById("v12-pass");
      if (pBtn) pBtn.addEventListener("click", function () { settle(false, true); });
      if (_swapSession && window.SL.QuizSwap && window.SL.QuizSwap.mountBar) {
        window.SL.QuizSwap.mountBar(card.querySelector("#v12-qswap-host"), _swapSession, function (res, sess) {
          if (answered) return;
          if (tick) { clearInterval(tick); tick = null; }
          showOne({ quiz: res.quiz, session: sess });
        });
      }
    }

    showOne();
  }

  function canTriggerNow(force) {
    var v = ensureV12();
    if (!v) return false;
    if (force) return true;
    var preset = TEMPO_PRESETS[v.tempo] || TEMPO_PRESETS.balanced;
    return (Date.now() - (v.lastTriggerAt || 0)) >= preset.cooldownMs;
  }

  function onFieldStep(mapObj) {
    var st = getSt();
    var v = ensureV12();
    if (!st || !v || !mapObj || activeModalEl || activeBannerEl) return;
    var preset = TEMPO_PRESETS[v.tempo] || TEMPO_PRESETS.balanced;
    if ((st.steps - (v.lastExploreStep || 0)) < preset.exploreSteps) return;
    if (!canTriggerNow(false)) return;

    v.lastExploreStep = st.steps;
    var hpRatio = getPartyHpRatio();
    var isTown = !mapObj.encounterZone;
    var isDungeon = mapObj.encounterZone && mapObj.encounterZone !== "field_start";

    var pickId = hpRatio < 0.5 ? 29 : (isTown ? 44 : (isDungeon ? 24 : 31));
    var labels = {
      29: { title: "🔥 焚き火・スタミナ回復チャンス", reward: "全員HP+35＆ひP+4" },
      44: { title: "⛲ 街の噴水ご利益クイズ", reward: "50G＆運気アップ" },
      24: { title: "🗝️ 隠し通路＆秘宝スポット発見！", reward: "特上かいふく草＆80G" },
      31: { title: "⛏️ キラキラ採掘ポイント発見！", reward: "上質アイテム＆60G" }
    };
    var info = labels[pickId];

    var bar = document.createElement("div");
    bar.style.cssText = "position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:8500;background:rgba(15,23,42,0.95);border:1.5px solid #38bdf8;border-radius:999px;padding:6px 12px;display:flex;align-items:center;gap:8px;color:#f8fafc;font-size:11.5px;box-shadow:0 6px 20px rgba(0,0,0,0.5);max-width:94vw;";
    bar.innerHTML =
      '<span>' + esc(info.title) + '（' + esc(info.reward) + '）</span>' +
      '<button type="button" id="v12-bn-go" class="top-btn active">挑戦</button>' +
      '<button type="button" id="v12-bn-x" class="top-btn">×</button>';
    document.body.appendChild(bar);
    activeBannerEl = bar;

    function closeBanner() {
      if (bannerTimer) clearTimeout(bannerTimer);
      if (activeBannerEl) { activeBannerEl.remove(); activeBannerEl = null; }
    }
    bannerTimer = setTimeout(closeBanner, 15000);

    document.getElementById("v12-bn-x").addEventListener("click", closeBanner);
    document.getElementById("v12-bn-go").addEventListener("click", function () {
      closeBanner();
      runQuizChallenge({
        mechanicId: pickId,
        title: info.title,
        subtitle: "正解報酬：" + info.reward,
        tier: isDungeon ? 2 : 1
      }, function (res) {
        if (!res.ok) return;
        if (pickId === 29) {
          for (var i = 0; i < st.party.length; i++) {
            if (st.party[i].hp > 0) {
              st.party[i].hp = Math.min(st.party[i].maxHp, st.party[i].hp + 35);
              st.party[i].ip = Math.min(st.party[i].maxIp || 10, (st.party[i].ip || 0) + 4);
            }
          }
        } else if (pickId === 44) {
          window.SL.State.addGold(50);
        } else if (pickId === 24) {
          window.SL.State.addItem("特上かいふく草", 1);
          window.SL.State.addGold(80);
        } else {
          window.SL.State.addItem("かいふく草", 1);
          window.SL.State.addGold(60);
        }
        if (window.SL.UI) {
          window.SL.UI.updateHUD();
          window.SL.UI.showToast("✨ " + info.reward + " を獲得！");
        }
      });
    });
  }

  function openHubModal(defaultTab) {
    var v = ensureV12();
    var st = getSt();
    if (!v || !st) return;
    if (activeModalEl) activeModalEl.remove();

    var tab = defaultTab || "overview";
    var wrap = document.createElement("div");
    wrap.id = "v12-modal-overlay";
    wrap.style.cssText = "position:fixed;inset:0;z-index:9990;background:rgba(4,8,22,0.88);display:flex;align-items:center;justify-content:center;padding:10px;";

    var card = document.createElement("div");
    card.style.cssText = "width:100%;max-width:500px;max-height:92vh;overflow-y:auto;background:#0f172a;border:2px solid #f59e0b;border-radius:10px;padding:12px;color:#f8fafc;font-size:12px;";
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    activeModalEl = wrap;

    function closeHub() {
      wrap.remove();
      activeModalEl = null;
    }

    function renderHub() {
      var seenCount = Object.keys(v.seenIds || {}).length;
      var rankName = TV_RANKS[v.tvRankIdx] || TV_RANKS[0];
      var html =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<div style="font-weight:700;color:#fde68a;font-size:13.5px;">⚡ 100仕掛け＆テレビ番組ハブ（状況連動）</div>' +
          '<button type="button" id="v12-hub-close" class="menu-close">閉じる</button>' +
        '</div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<button type="button" class="menu-tab' + (tab === "overview" ? " active" : "") + '" data-htab="overview">状況・テンポ</button>' +
          '<button type="button" class="menu-tab' + (tab === "tv" ? " active" : "") + '" data-htab="tv">📺 テレビ番組</button>' +
          '<button type="button" class="menu-tab' + (tab === "rare" ? " active" : "") + '" data-htab="rare">💎 レア試練・復習</button>' +
          '<button type="button" class="menu-tab' + (tab === "list100" ? " active" : "") + '" data-htab="list100">📖 100仕掛け図鑑(' + seenCount + '/100)</button>' +
        '</div>';

      if (tab === "overview") {
        html +=
          '<div class="stat-card">' +
            '<div class="stat-row"><span class="stat-label">現在の称号</span><span class="stat-val" style="color:#fde047;">' + esc(v.activeTitle) + '</span></div>' +
            '<div class="stat-row"><span class="stat-label">連勝 / 最高連勝 / シールド</span><span class="stat-val" style="color:#86efac;">' + v.streak + '連勝 / 最高' + v.maxStreak + ' / 🛡️' + v.shieldCharges + '</span></div>' +
            '<div class="stat-row"><span class="stat-label">テレビ格付けランク</span><span class="stat-val" style="color:#38bdf8;">' + esc(rankName) + '</span></div>' +
            '<div class="stat-row"><span class="stat-label">今日の目標達成</span><span class="stat-val" style="color:#fde68a;">' + v.daily.solved + ' / ' + v.daily.target + ' 問</span></div>' +
            '<div class="stat-row"><span class="stat-label">弱点リベンジ在庫 / ノーヒント</span><span class="stat-val">' + v.reviewQueue.length + '問 / ' + v.noHintCount + '回</span></div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#93c5fd;margin-bottom:5px;">⏱ 出題テンポ設定（必要なときだけ自動判定）</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="top-btn' + (v.tempo === "fast" ? " active" : "") + '" data-tempo="fast">サクサク（控えめ）</button>' +
              '<button type="button" class="top-btn' + (v.tempo === "balanced" ? " active" : "") + '" data-tempo="balanced">バランス（標準）</button>' +
              '<button type="button" class="top-btn' + (v.tempo === "rich" ? " active" : "") + '" data-tempo="rich">たっぷり（積極）</button>' +
            '</div>' +
          '</div>' +
          '<div class="stat-card">' +
            '<button type="button" id="v12-quick-1q" class="action-btn" style="width:100%;margin-top:0;">⚡ スキマ時間1問クイック閃き（＋30G＆ひP回復）</button>' +
          '</div>';
      } else if (tab === "tv") {
        html +=
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">📺 クイズ・ミリオネア風 賞金倍増＆ファイナルアンサー</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">現在プール：' + v.tvPrizePool + 'G ／ ライフライン（50:50・観客・仲間）使用可能</div>' +
            '<button type="button" id="v12-tv-mil" class="top-btn active">挑戦する（成功で賞金獲得）</button>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">👑 芸能人格付けチェック風 ランク昇格戦</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">現在：' + esc(rankName) + '（正解でランクUP＆高級アイテム）</div>' +
            '<button type="button" id="v12-tv-kaku" class="top-btn active">格付け問題に挑む</button>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">🏃 逃走中＆99人の壁 タイムアタック2連戦</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">制限時間15秒〜(学年・文字数で自動調整)×2問連続突破でハンター回避ボーナス150G！</div>' +
            '<button type="button" id="v12-tv-run" class="top-btn active">ミッション開始</button>' +
          '</div>';
      } else if (tab === "rare") {
        html +=
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">💎 賢者のレア秘宝試練（難易度連動・連続出題）</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">段階②→③の連続2問突破で「星くずの霊薬」＋「ひらめきの種」を獲得！</div>' +
            '<button type="button" id="v12-rare-go" class="top-btn active">レア試練に挑む（2問連続）</button>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#86efac;margin-bottom:4px;">🔁 弱点リベンジ克服クエスト（在庫：' + v.reviewQueue.length + '問）</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">過去に間違えた問題に再挑戦し、克服すると完全定着＆40G！</div>' +
            '<button type="button" id="v12-rev-go" class="top-btn active"' + (v.reviewQueue.length > 0 ? '' : ' disabled') + '>リベンジ開始</button>' +
          '</div>';
      } else if (tab === "list100") {
        html += '<div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">タップした仕掛けをその場で体験テストできます（全100種収録）</div>';
        for (var i = 0; i < CATALOG_100.length; i++) {
          var it = CATALOG_100[i];
          var cnt = v.seenIds[it.id] || 0;
          html += '<div class="stat-card" style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;">' +
            '<div>' +
              '<span style="color:#38bdf8;font-weight:700;">#' + it.id + '</span> [' + esc(it.cat) + '] ' +
              '<strong style="color:#fde68a;">' + esc(it.name) + '</strong>' +
              (cnt > 0 ? ' <span style="color:#86efac;font-size:10px;">(発動' + cnt + '回)</span>' : '') +
            '</div>' +
            '<button type="button" class="top-btn" data-try100="' + it.id + '">試す</button>' +
          '</div>';
        }
      }

      card.innerHTML = html;
      document.getElementById("v12-hub-close").addEventListener("click", closeHub);

      var tBtns = card.querySelectorAll("[data-htab]");
      for (var t = 0; t < tBtns.length; t++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            tab = btn.getAttribute("data-htab");
            renderHub();
          });
        })(tBtns[t]);
      }

      var tpBtns = card.querySelectorAll("[data-tempo]");
      for (var p = 0; p < tpBtns.length; p++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            v.tempo = btn.getAttribute("data-tempo");
            if (window.SL.State && window.SL.State.markDirty) window.SL.State.markDirty();
            renderHub();
          });
        })(tpBtns[p]);
      }

      var q1 = document.getElementById("v12-quick-1q");
      if (q1) q1.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 93,
          title: "⚡ スキマ時間1問クイック閃き",
          subtitle: "正解で30G＋パーティ全員のひP+2！",
          tier: 1
        }, function (res) {
          if (res.ok) {
            window.SL.State.addGold(30);
            for (var i = 0; i < st.party.length; i++) {
              st.party[i].ip = Math.min(st.party[i].maxIp || 10, (st.party[i].ip || 0) + 2);
            }
            if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("⚡ クイック閃き成功！30G＆ひP+2！"); }
          }
        });
      });

      var tvMil = document.getElementById("v12-tv-mil");
      if (tvMil) tvMil.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 73,
          title: "📺 ミリオネア賞金倍増チャレンジ",
          subtitle: "ファイナルアンサー突破で " + v.tvPrizePool + "G 獲得！",
          tier: 2,
          finalAnswer: true
        }, function (res) {
          if (res.ok) {
            window.SL.State.addGold(v.tvPrizePool);
            v.tvPrizePool = Math.min(2000, Math.floor(v.tvPrizePool * 1.5));
            if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("🎉 ファイナルアンサー正解！賞金獲得！"); }
          }
        });
      });

      var tvKaku = document.getElementById("v12-tv-kaku");
      if (tvKaku) tvKaku.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 75,
          title: "👑 格付けチェック風ランク判定",
          subtitle: "一流の冒険者を目指して見極めよ！",
          tier: 2
        }, function (res) {
          if (res.ok) {
            window.SL.State.addItem("特上かいふく草", 1);
            if (window.SL.UI) window.SL.UI.showToast("👑 格付けランクUP！特上かいふく草を獲得！");
          }
        });
      });

      var tvRun = document.getElementById("v12-tv-run");
      if (tvRun) tvRun.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 82,
          title: "🏃 逃走中＆99人の壁 2連戦",
          subtitle: "制限時間15秒〜(学年・文字数で自動調整)×2問連続正解で150G！",
          questionCount: 2,
          timeLimitSec: 15,
          tier: 2
        }, function (res) {
          if (res.ok) {
            window.SL.State.addGold(150);
            if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("🏃 ミッション成功！150G獲得！"); }
          }
        });
      });

      var rareGo = document.getElementById("v12-rare-go");
      if (rareGo) rareGo.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 48,
          title: "💎 賢者のレア秘宝試練（連続2問）",
          subtitle: "段階②→③連続突破で星くずの霊薬＋ひらめきの種！",
          questionCount: 2,
          tier: 2,
          finalAnswer: true
        }, function (res) {
          if (res.ok) {
            window.SL.State.addItem("星くずの霊薬", 1);
            window.SL.State.addItem("ひらめきの種", 1);
            if (window.SL.UI) window.SL.UI.showToast("💎 レア秘宝2種を獲得した！");
          }
        });
      });

      var revGo = document.getElementById("v12-rev-go");
      if (revGo) revGo.addEventListener("click", function () {
        closeHub();
        runQuizChallenge({
          mechanicId: 91,
          title: "🔁 弱点リベンジ克服クエスト",
          subtitle: "過去の誤答を克服して完全定着させよう！",
          useReview: true,
          tier: 1
        }, function (res) {
          if (res.ok) {
            window.SL.State.addGold(40);
            if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("🔁 弱点克服！40G獲得！"); }
          }
        });
      });

      var tryBtns = card.querySelectorAll("[data-try100]");
      for (var k = 0; k < tryBtns.length; k++) {
        (function (btn) {
          btn.addEventListener("click", function () {
            var idNum = parseInt(btn.getAttribute("data-try100"), 10);
            var found = null;
            for (var x = 0; x < CATALOG_100.length; x++) {
              if (CATALOG_100[x].id === idNum) { found = CATALOG_100[x]; break; }
            }
            closeHub();
            runQuizChallenge({
              mechanicId: idNum,
              title: "✨ #" + idNum + " " + (found ? found.name : "仕掛け体験"),
              subtitle: "正解するとボーナス25G＆ひP+1！",
              tier: found ? found.tier : 1
            }, function (res) {
              if (res.ok) {
                window.SL.State.addGold(25);
                if (st.party && st.party[0]) st.party[0].ip = Math.min(st.party[0].maxIp || 10, (st.party[0].ip || 0) + 1);
                if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("✨ #" + idNum + " 発動成功！25G＆ひP+1！"); }
              }
            });
          });
        })(tryBtns[k]);
      }
    }

    renderHub();
  }

  function installTopHubButton() {
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl || document.getElementById("btn-v12-hub")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-v12-hub";
    btn.className = "top-btn";
    btn.style.borderColor = "#f59e0b";
    btn.style.color = "#fde68a";
    btn.textContent = "⚡100仕掛け";
    ctrl.insertBefore(btn, ctrl.firstChild);
    btn.addEventListener("click", function () {
      if (window.SL.Audio) window.SL.Audio.unlock();
      if (window.SL.Engine && window.SL.Engine.isInTitle && window.SL.Engine.isInTitle()) {
        if (window.SL.UI) window.SL.UI.showToast("ゲーム開始後に『⚡100仕掛け』ハブを開けます！");
        return;
      }
      openHubModal("overview");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installTopHubButton);
  } else {
    installTopHubButton();
  }

  window.SL.V12 = {
    CATALOG_100: CATALOG_100,
    TV_RANKS: TV_RANKS,
    ensureState: ensureV12,
    isOpen: function () { return !!activeModalEl; },
    openHub: openHubModal,
    onFieldStep: onFieldStep,
    runQuiz: runQuizChallenge,

    offerChestDouble: function (ch, doneCb) {
      var isRare = !!(ch && (ch.gold >= 100 || (ch.item && (ch.item.indexOf("種") !== -1 || ch.item.indexOf("霊薬") !== -1 || ch.item.indexOf("聖") !== -1))));
      runQuizChallenge({
        mechanicId: 28,
        title: isRare ? "💎 レア宝箱・2倍獲得チャレンジ！" : "🎁 宝箱アイテム2倍チャンス！",
        subtitle: "正解すると中身（" + (ch.item || "") + (ch.gold ? "＋" + ch.gold + "G" : "") + "）がもう1セット手に入る！",
        questionCount: isRare ? 2 : 1,
        tier: isRare ? 2 : 1,
        passLabel: "そのまま受け取る"
      }, function (res) {
        if (res.ok) {
          if (ch.item) window.SL.State.addItem(ch.item, 1);
          if (ch.gold) window.SL.State.addGold(ch.gold);
          if (window.SL.UI) window.SL.UI.showToast("🎁 正解！宝箱の中身が2倍になった！");
        }
        if (window.SL.UI) window.SL.UI.updateHUD();
        if (doneCb) doneCb(res);
      });
    },

    offerSellDouble: function (itemName, basePrice, doneCb) {
      runQuizChallenge({
        mechanicId: 43,
        title: "💰 売却額2倍の査定クイズ！",
        subtitle: itemName + " を通常 " + basePrice + "G → 正解で " + (basePrice * 2) + "G にアップ！",
        tier: 2,
        passLabel: "通常価格(" + basePrice + "G)で売る"
      }, function (res) {
        var payout = res.ok ? basePrice * 2 : basePrice;
        if (doneCb) doneCb(payout, res.ok);
      });
    },

    maybeEnemyDefenseQuiz: function (enemy, tgt, rawDmg, roundCount, doneCb) {
      var v = ensureV12();
      var preset = TEMPO_PRESETS[(v && v.tempo) || "balanced"];
      var hpRatio = getPartyHpRatio();
      var lethal = (tgt.hp - rawDmg) <= 0;
      var heavy = rawDmg >= Math.max(8, Math.floor((tgt.maxHp || 30) * 0.28));
      var shouldAsk = lethal || (hpRatio < 0.45 && canTriggerNow(false)) || (roundCount % 3 === 0 && canTriggerNow(false) && Math.random() < preset.battleRate + 0.2) || (heavy && canTriggerNow(false) && Math.random() < preset.battleRate);

      if (!shouldAsk) { doneCb(rawDmg, false); return; }

      runQuizChallenge({
        mechanicId: lethal ? 14 : 6,
        title: lethal ? "🛡️ 絶体絶命！攻撃無効化＆根性ガード！" : "🛡️ 敵の攻撃をクイズで無効化せよ！",
        subtitle: enemy.name + " の攻撃（予測 " + rawDmg + " ダメージ）→ 正解で完全無効化！",
        subject: enemy.attrSubject || enemy.subject,
        timeLimitSec: 15,
        tier: enemy.isBoss ? 2 : 1,
        passLabel: "そのまま受ける"
      }, function (res) {
        doneCb(res.ok ? 0 : rawDmg, res.ok);
      });
    },

    maybeFinishingBlowQuiz: function (enemy, dmg, doneCb) {
      var remainAfter = enemy.hp - dmg;
      var lowZone = enemy.hp <= Math.max(12, Math.floor(enemy.maxHp * 0.28)) || remainAfter <= 0;
      if (!lowZone || !canTriggerNow(enemy.isBoss)) { doneCb(false); return; }

      runQuizChallenge({
        mechanicId: 18,
        title: "⚔️ とどめの一撃クイズ！",
        subtitle: "正解で " + enemy.name + " を一撃撃破＆獲得ゴールド・経験値ボーナス！",
        subject: enemy.attrSubject || enemy.subject,
        timeLimitSec: 15,
        tier: enemy.isBoss ? 3 : 2,
        finalAnswer: !!enemy.isBoss,
        passLabel: "通常攻撃で決める"
      }, function (res) {
        doneCb(res.ok);
      });
    },

    maybeNpcSecretQuiz: function (npc, doneCb) {
      var v = ensureV12();
      var preset = TEMPO_PRESETS[(v && v.tempo) || "balanced"];
      if (!canTriggerNow(false) || Math.random() > preset.battleRate + 0.15) {
        if (doneCb) doneCb(false);
        return;
      }
      runQuizChallenge({
        mechanicId: 40,
        title: "💬 " + (npc.name || "村人") + " の『有力なつぶやき』を詳しく聞く！",
        subtitle: "正解すると攻略の秘話＋ちょっとした差し入れがもらえる！",
        tier: 1,
        passLabel: "今は聞かずに進む"
      }, function (res) {
        if (res.ok) {
          window.SL.State.addGold(35);
          if (window.SL.UI) {
            window.SL.UI.updateHUD();
            window.SL.UI.say(npc.name + "（有力情報）", [
              "よく答えてくれたな！ ここだけの話、敵の『教科属性』と一致する『★ひらめき』を当てると2倍ダメージ＆仲間になりやすくなるぞ！",
              "さらに画面上の『⚡100仕掛け』からレア秘宝試練やテレビ番組チャレンジにも挑めるから試してみてくれ！（35Gをもらった！）"
            ]);
          }
        }
        if (doneCb) doneCb(res.ok);
      });
    }
  };
})();

/* V14_BANNER_FX_START */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14BannerFX && SL.V14BannerFX._ver === 4) return;

  var STYLE_ID = "v14-banner-fx-style";
  var EXCL_SEL = "#battle-overlay,#menu-overlay,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#sl-wagon-modal,[id^='sl-mp-'],#topbar,header,nav,#hud,.top-bar,#title-screen,#gamepad,#dialog-box,#dialogue-box,#choice-box,#choices-box,.v14-td-wrap,.v14-td-host";
  var MINING_RE = /キラキラ|採掘|採取|採集|鉱脈|お宝/;
  var EVENT_RE = /キラキラ|採掘|採取|採集|発見|秘境|お宝|宝箱|トラップ|チャンス|焚き火|井戸|噴水|屋台|差し入れ|掲示板|抜け道|祭壇|巨岩|倒木|隠し|精霊|祠|ご褒美|開拓|クエスト|試練|お題/;
  var MODAL_NG_RE = /正解報酬|まだ習ってない|【単元】|【節】|【かいせつ】/;
  var BTN_EXACT_RE = /^(?:▶\s*)?(?:挑戦|ちょうせん|チャレンジ|挑む)$/;
  var lastChimeAt = 0;
  var scanTimer = 0;
  var isApplying = false;
  var lastInBattle = false;
  var fxCtx = null;

  function isBattleActive() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    } catch (_) {}
    try {
      if (document.body && document.body.classList && document.body.classList.contains("v14-in-battle")) return true;
    } catch (_) {}
    var b = document.getElementById("battle-overlay");
    if (!b || b.hidden) return false;
    if (b.classList && b.classList.contains("open")) return true;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
      return !!(cs && cs.display !== "none" && cs.visibility !== "hidden");
    } catch (_) {
      return false;
    }
  }

  function isAudioAllowed() {
    try {
      var A = SL.Audio;
      if (!A) return true;
      if (typeof A.isMuted === "function" && A.isMuted()) return false;
      if (typeof A.isEnabled === "function" && !A.isEnabled()) return false;
      if (A.muted === true || A.enabled === false) return false;
    } catch (_) {}
    return true;
  }

  function renderSparkleNotes(ctx, isMining) {
    if (!ctx || ctx.state !== "running" || isBattleActive()) return;
    var vol = 0.16;
    try {
      if (SL.Audio && typeof SL.Audio.getVolume === "function") {
        var gv = Number(SL.Audio.getVolume());
        if (isFinite(gv) && gv >= 0) vol = Math.min(0.24, Math.max(0.05, gv * 0.2));
      }
    } catch (_) {}
    var notes = isMining
      ? [1318.51, 1661.22, 1975.53, 2637.02, 3322.44]
      : [1174.66, 1479.98, 1760.00, 2349.32];
    var base = ctx.currentTime + 0.01;
    for (var i = 0; i < notes.length; i++) {
      var t0 = base + i * 0.052;
      var last = (i === notes.length - 1);
      var dur = last ? 0.34 : 0.16;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = last ? "sine" : "triangle";
      o.frequency.setValueAtTime(notes[i], t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol * (last ? 1.1 : 0.85), t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    }
  }

  function playSparkleSE(isMining) {
    if (isBattleActive()) return;
    var now = Date.now();
    if (now - lastChimeAt < 2500) return;
    lastChimeAt = now;
    if (!isAudioAllowed()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!fxCtx) fxCtx = new AC();
      if (fxCtx.state === "suspended") {
        var p = fxCtx.resume();
        if (p && typeof p.then === "function") {
          p.then(function () { renderSparkleNotes(fxCtx, isMining); }).catch(function () {});
        }
        return;
      }
      renderSparkleNotes(fxCtx, isMining);
    } catch (_) {}
  }

  function injectStyle() {
    var old = document.getElementById(STYLE_ID);
    if (old && old.dataset && old.dataset.ver === "4") return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var st = document.createElement("style");
    st.id = STYLE_ID;
    if (st.dataset) st.dataset.ver = "4";
    st.textContent = [
      "@keyframes v14BfxFadeIn{0%{opacity:0;}100%{opacity:1;}}",
      ".v14-bfx-banner{position:fixed!important;top:clamp(56px,10vh,88px)!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translateX(-50%)!important;z-index:8400!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;flex-wrap:nowrap!important;width:auto!important;max-width:min(94vw,760px)!important;min-height:52px!important;margin:0!important;padding:10px 15px!important;border-radius:16px!important;border:3px solid #7dd3fc!important;background:linear-gradient(135deg,rgba(12,74,110,0.97) 0%,rgba(29,78,216,0.95) 55%,rgba(15,23,42,0.98) 100%)!important;color:#f0f9ff!important;font-size:clamp(13.5px,1.75vw,17px)!important;font-weight:900!important;line-height:1.32!important;letter-spacing:0.015em!important;text-shadow:0 1px 3px rgba(0,0,0,0.85)!important;box-shadow:0 0 0 2px rgba(186,230,253,0.45),0 8px 22px rgba(0,0,0,0.65)!important;box-sizing:border-box!important;overflow:hidden!important;contain:layout style!important;animation:v14BfxFadeIn 0.2s ease-out both!important;}",
      ".v14-bfx-banner.is-mining{border-color:#fde047!important;background:linear-gradient(135deg,rgba(92,38,6,0.98) 0%,rgba(180,83,9,0.97) 50%,rgba(69,26,3,0.98) 100%)!important;color:#fefce8!important;box-shadow:0 0 0 3px rgba(254,240,138,0.65),0 0 20px rgba(250,204,21,0.55),0 10px 26px rgba(0,0,0,0.72)!important;}",
      ".v14-bfx-banner .v14-bfx-text{font-size:inherit!important;font-weight:900!important;color:inherit!important;line-height:1.32!important;word-break:keep-all!important;overflow-wrap:anywhere!important;}",
      ".v14-bfx-tag{flex-shrink:0!important;padding:2px 9px!important;border-radius:999px!important;background:linear-gradient(90deg,#38bdf8,#22d3ee)!important;color:#082f49!important;font-size:11px!important;font-weight:900!important;line-height:1.25!important;border:1.5px solid #e0f2fe!important;text-shadow:none!important;white-space:nowrap!important;}",
      ".v14-bfx-banner.is-mining .v14-bfx-tag{background:linear-gradient(90deg,#fef08a,#facc15)!important;color:#1c1917!important;border-color:#fffbeb!important;}",
      ".v14-bfx-banner .v14-bfx-go{flex-shrink:0!important;white-space:nowrap!important;min-height:38px!important;padding:6px 15px!important;border-radius:11px!important;border:2px solid #ffffff!important;background:linear-gradient(180deg,#fef08a 0%,#facc15 55%,#eab308 100%)!important;color:#1c1917!important;font-size:clamp(13.5px,1.7vw,16.5px)!important;font-weight:900!important;text-shadow:none!important;box-shadow:0 2px 8px rgba(0,0,0,0.4)!important;cursor:pointer!important;touch-action:manipulation!important;}",
      ".v14-bfx-banner .v14-bfx-go::before{content:'\\25B6 '!important;font-size:0.86em!important;}",
      ".v14-bfx-banner .v14-bfx-go:hover{filter:brightness(1.08)!important;}",
      ".v14-bfx-banner .v14-bfx-go:active{filter:brightness(0.95)!important;}",
      ".v14-bfx-banner .v14-bfx-close{flex-shrink:0!important;min-width:34px!important;min-height:34px!important;padding:4px 9px!important;border-radius:999px!important;border:1.5px solid rgba(254,243,199,0.55)!important;background:rgba(15,23,42,0.72)!important;color:#f8fafc!important;font-size:14px!important;font-weight:800!important;text-shadow:none!important;cursor:pointer!important;touch-action:manipulation!important;}",
      "body.v14-in-battle .v14-bfx-banner,.v14-bfx-dismissed{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;}",
      "@media (max-width:640px){",
      "  .v14-bfx-banner{top:clamp(50px,9vh,74px)!important;flex-wrap:wrap!important;padding:9px 11px!important;gap:6px 8px!important;font-size:13.5px!important;border-radius:13px!important;}",
      "  .v14-bfx-banner .v14-bfx-text{word-break:normal!important;}",
      "  .v14-bfx-banner .v14-bfx-go{min-height:36px!important;padding:6px 13px!important;font-size:13.5px!important;}",
      "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function isLayoutVisible(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return false;
    if (el.classList && el.classList.contains("v14-bfx-dismissed")) return false;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden")) return false;
    } catch (_) {}
    return true;
  }

  function findBannerFromButton(btn) {
    if (!btn || (btn.closest && btn.closest(EXCL_SEL))) return null;
    var bt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!BTN_EXACT_RE.test(bt)) return null;
    var cur = btn.parentElement;
    for (var depth = 0; depth < 3 && cur && cur !== document.body && cur !== document.documentElement; depth++) {
      if (cur.closest && cur.closest(EXCL_SEL)) return null;
      if (cur.classList && cur.classList.contains("v14-bfx-dismissed")) return null;
      if (cur.querySelector && cur.querySelector("input,textarea,select,.v12-qswap-bar,canvas,#game-canvas")) return null;
      var btns = cur.querySelectorAll ? cur.querySelectorAll("button") : [];
      if (btns.length > 3) break;
      var txt = String(cur.textContent || "").replace(/\s+/g, " ").trim();
      if (txt.length > 150 || MODAL_NG_RE.test(txt)) break;
      var pos = "";
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        pos = cs ? cs.position : "";
      } catch (_) {}
      if (pos !== "fixed" && pos !== "absolute") {
        cur = cur.parentElement;
        continue;
      }
      if (typeof cur.getBoundingClientRect === "function") {
        var r = cur.getBoundingClientRect();
        if (r.height > 150 || r.width > 820) { cur = cur.parentElement; continue; }
      }
      if (txt.length >= 6 && EVENT_RE.test(txt)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function dismissBannerEl(el) {
    if (!el || el.nodeType !== 1) return false;
    var already = !!(el.classList && el.classList.contains("v14-bfx-dismissed"));
    if (el.classList) el.classList.add("v14-bfx-dismissed");
    if (el.style && typeof el.style.setProperty === "function") {
      el.style.setProperty("display", "none", "important");
      el.style.setProperty("visibility", "hidden", "important");
      el.style.setProperty("pointer-events", "none", "important");
    } else if (el.style) {
      el.style.display = "none";
    }
    if (!already) {
      try {
        var cb = el.querySelector && el.querySelector(".v14-bfx-close");
        if (!cb && el.querySelectorAll) {
          var bs = el.querySelectorAll("button");
          for (var i = 0; i < bs.length; i++) {
            var bt = String(bs[i].textContent || "").replace(/\s+/g, "").trim();
            if (/^[×xX✕✖閉]$/.test(bt) || bt === "とじる" || bt === "閉じる") { cb = bs[i]; break; }
          }
        }
        if (cb && typeof cb.click === "function" && (!el.dataset || el.dataset.v14BfxClosing !== "1")) {
          if (el.dataset) el.dataset.v14BfxClosing = "1";
          cb.click();
        }
      } catch (_) {}
    }
    return !already;
  }

  function dismissBannersForBattle() {
    if (!document.body) return 0;
    var closed = 0;
    var list = document.querySelectorAll(".v14-bfx-banner");
    for (var i = 0; i < list.length; i++) {
      if (dismissBannerEl(list[i])) closed++;
    }
    var btns = document.querySelectorAll("button");
    for (var j = 0; j < btns.length; j++) {
      var bn = findBannerFromButton(btns[j]);
      if (bn && dismissBannerEl(bn)) closed++;
    }
    return closed;
  }

  function syncBattleState() {
    if (!document.body || isApplying) return false;
    isApplying = true;
    try {
      var inB = isBattleActive();
      if (inB !== lastInBattle) {
        lastInBattle = inB;
        if (document.body.classList) document.body.classList.toggle("v14-in-battle", inB);
      }
      if (inB) dismissBannersForBattle();
      return inB;
    } finally {
      isApplying = false;
    }
  }

  function decorate(el) {
    if (!el || isBattleActive() || !isLayoutVisible(el)) return false;
    var txt = String(el.textContent || "").replace(/\s+/g, " ").trim();
    var isMining = MINING_RE.test(txt);
    if (el.dataset && el.dataset.v14Bfx === "4" && el.querySelector(".v14-bfx-tag")) {
      el.classList.toggle("is-mining", isMining);
      return false;
    }
    injectStyle();
    if (el.dataset) el.dataset.v14Bfx = "4";
    el.classList.add("v14-bfx-banner");
    el.classList.toggle("is-mining", isMining);

    var btns = el.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var bt = String(b.textContent || "").replace(/\s+/g, " ").trim();
      if (BTN_EXACT_RE.test(bt)) {
        b.classList.add("v14-bfx-go");
      } else if (/^[×xX✕✖閉]$/.test(bt) || bt === "とじる" || bt === "閉じる") {
        b.classList.add("v14-bfx-close");
      }
    }

    var kids = el.children || [];
    for (var k = 0; k < kids.length; k++) {
      var kd = kids[k];
      if ((kd.tagName === "SPAN" || kd.tagName === "DIV" || kd.tagName === "P") && !kd.classList.contains("v14-bfx-tag")) {
        if (!kd.querySelector("button") && String(kd.textContent || "").trim().length >= 4) {
          kd.classList.add("v14-bfx-text");
        }
      }
    }

    if (!el.querySelector(".v14-bfx-tag")) {
      var tag = document.createElement("span");
      tag.className = "v14-bfx-tag";
      tag.setAttribute("aria-hidden", "true");
      tag.textContent = isMining ? "\u2728 レア採掘" : "\u2728 発見";
      el.insertBefore(tag, el.firstChild);
    }

    if (!el.dataset || !el.dataset.v14BfxSe) {
      if (el.dataset) el.dataset.v14BfxSe = "1";
      playSparkleSE(isMining);
    }
    return true;
  }

  function scan() {
    if (isApplying || !document.body) return 0;
    isApplying = true;
    var count = 0;
    try {
      var inB = isBattleActive();
      if (inB !== lastInBattle && document.body.classList) {
        lastInBattle = inB;
        document.body.classList.toggle("v14-in-battle", inB);
      }
      if (inB) {
        dismissBannersForBattle();
        return 0;
      }
      var btns = document.querySelectorAll("button");
      var seen = [];
      for (var i = 0; i < btns.length; i++) {
        var bn = findBannerFromButton(btns[i]);
        if (bn && seen.indexOf(bn) === -1) {
          seen.push(bn);
          if (decorate(bn)) count++;
        }
      }
    } finally {
      isApplying = false;
    }
    return count;
  }

  function schedScan() {
    if (scanTimer || isApplying) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      scan();
    }, 100);
  }

  function hookBattleStart() {
    var B = SL.Battle;
    if (!B || B._v14BfxHooked) return;
    B._v14BfxHooked = true;
    ["start", "startBattle", "begin", "open", "enter"].forEach(function (fn) {
      if (typeof B[fn] === "function") {
        var o = B[fn];
        B[fn] = function () {
          try {
            lastInBattle = true;
            if (document.body && document.body.classList) document.body.classList.add("v14-in-battle");
            if (!isApplying) { isApplying = true; try { dismissBannersForBattle(); } finally { isApplying = false; } }
          } catch (_) {}
          var r = o.apply(this, arguments);
          setTimeout(syncBattleState, 0);
          return r;
        };
      }
    });
  }

  function init() {
    injectStyle();
    hookBattleStart();
    scan();
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function (muts) {
        if (isApplying) return;
        for (var i = 0; i < muts.length; i++) {
          var t = muts[i].target;
          if (t && t.id === "battle-overlay") { syncBattleState(); return; }
          if (t && t.closest && t.closest(".v14-bfx-banner,.v14-td-host,.v14-td-wrap,#v14-tts-pill,#v14-tts-hud")) continue;
          schedScan();
          break;
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });

      var btl = document.getElementById("battle-overlay");
      if (btl) {
        var bmo = new MutationObserver(function () { syncBattleState(); });
        bmo.observe(btl, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
      }
    }
    setInterval(function () {
      if (isApplying) return;
      hookBattleStart();
      var inB = isBattleActive();
      if (inB !== lastInBattle || (inB && document.querySelector(".v14-bfx-banner:not(.v14-bfx-dismissed)"))) {
        syncBattleState();
      }
    }, 250);
  }

  SL.V14BannerFX = {
    _ver: 4,
    scan: scan,
    decorate: decorate,
    playSparkleSE: playSparkleSE,
    syncBattleState: syncBattleState,
    dismissBannersForBattle: dismissBannersForBattle,
    isBattleActive: isBattleActive
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_BANNER_FX_END */

/* V14_ADAPTIVE_QBGM_START */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14AdaptiveQBGM && SL.V14AdaptiveQBGM._ver === 3) return;

  var isPlayingEvQuiz = false;
  var scanTimer = 0;
  var EXCL_SEL = "#battle-overlay,#menu-overlay,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#sl-wagon-modal,[id^='sl-mp-'],.v14-bfx-banner";
  var QUIZ_SIG_RE = /正解報酬|まだ習ってない|【単元】|【節】|ファイナルアンサー|ライフライン|早押し|格付け|99人の壁|パネル|ハンター|採掘ポイント|腕試し|弱点リベンジ|今日のミッション|クイック閃き|解説しっかり/;
  var ANSWERED_RE = /(?:⭕\s*せいかい|❌\s*おしい|❌\s*ざんねん|正解！|大正解|不正解|【かいせつ】|【解説】|報酬を獲得|を手に入れた|手に入れた！|を獲得！|G入手|ボーナス獲得|ボーッと冒険してんじゃねーよ|弱点リベンジリストに登録)/;
  var NON_CHOICE_RE = /^(?:とじる|閉じる|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|やめる|もどる|戻る|キャンセル|×|x|X|✕|✖|ヒント|50:50|オーディエンス|観客|テレフォン|電話|ドロップアウト|ファイナルアンサー|🎙️\s*声|✏️\s*メモ|🔊|🐢|👀|🙈)/;

  function isBattleOpen() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    } catch (_) {}
    var b = document.getElementById("battle-overlay");
    if (!b || b.hidden) return false;
    if (b.classList && b.classList.contains("open")) return true;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
      return !!(cs && cs.display !== "none" && cs.visibility !== "hidden");
    } catch (_) {
      return false;
    }
  }

  function isModalAnswered(el, txt) {
    if (!el) return true;
    if (el.querySelector && el.querySelector(".v14-td-fb.ok, .v14-td-fb.ng, .v14-td-wrap[data-v14-td-locked='1']")) return true;
    var tdWrap = el.querySelector ? el.querySelector(".v14-td-wrap") : null;
    if (tdWrap) return false;
    if (ANSWERED_RE.test(txt)) return true;
    var btns = el.querySelectorAll ? el.querySelectorAll("button") : [];
    var choiceTotal = 0;
    var choiceEnabled = 0;
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.closest && b.closest(".v12-qswap-bar,.v14-td-bar")) continue;
      var bt = String(b.textContent || "").replace(/\s+/g, " ").trim();
      if (!bt || NON_CHOICE_RE.test(bt) || /^(?:まだ習ってない|小1・4月の別の問題|🔄)/.test(bt)) continue;
      choiceTotal++;
      if (!b.disabled) choiceEnabled++;
    }
    if (choiceTotal > 0 && choiceEnabled === 0) return true;
    if (choiceTotal === 0) return true;
    return false;
  }

  function hasActiveEventQuizModal() {
    if (!document.body || isBattleOpen()) return false;
    var kids = document.body.children || [];
    for (var i = kids.length - 1; i >= 0; i--) {
      var el = kids[i];
      if (!el || el.nodeType !== 1 || el.hidden) continue;
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "CANVAS") continue;
      if (el.matches && el.matches(EXCL_SEL)) continue;
      if (el.querySelector && el.querySelector("#game-canvas")) continue;
      var txt = String(el.textContent || "");
      if (txt.length < 18 || txt.length > 3500) continue;
      if (!QUIZ_SIG_RE.test(txt)) continue;
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
        if (cs && (cs.display === "none" || cs.visibility === "hidden")) continue;
      } catch (_) {}
      if (isModalAnswered(el, txt)) continue;
      return true;
    }
    /*V14_QBGM_NESTED_FB*/
    var bars = document.querySelectorAll ? document.querySelectorAll(".v12-qswap-bar, [role='dialog'], dialog") : [];
    for (var j = 0; j < bars.length; j++) {
      var node = bars[j];
      if (!node || (node.closest && node.closest(EXCL_SEL))) continue;
      var box = node.classList && node.classList.contains("v12-qswap-bar") ? (node.parentElement && node.parentElement.parentElement || node.parentElement) : node;
      if (!box || box === document.body || box.hidden) continue;
      try {
        var bcs = window.getComputedStyle ? window.getComputedStyle(box) : null;
        if (bcs && (bcs.display === "none" || bcs.visibility === "hidden")) continue;
      } catch (_) {}
      var bt = String(box.textContent || "");
      if (bt.length >= 18 && bt.length <= 3500 && QUIZ_SIG_RE.test(bt) && !isModalAnswered(box, bt)) return true;
    }
    return false;
  }

  function sync() {
    var qbgm = SL.V14QuizBGM;
    if (!qbgm) return;
    if (isBattleOpen()) {
      if (isPlayingEvQuiz) { isPlayingEvQuiz = false; qbgm._evHold = false; }
      return;
    }
    var active = hasActiveEventQuizModal();
    if (active && !isPlayingEvQuiz) {
      isPlayingEvQuiz = true;
      if (typeof qbgm.startHiramekiEvent === "function") qbgm.startHiramekiEvent();
      else if (typeof qbgm.start === "function") qbgm.start("hirameki");
    } else if (!active && isPlayingEvQuiz) {
      isPlayingEvQuiz = false;
      if (typeof qbgm.stopHiramekiEvent === "function") qbgm.stopHiramekiEvent();
      else if (typeof qbgm.stop === "function") qbgm.stop();
    }
  }

  function schedSync(ms) {
    if (scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      sync();
    }, typeof ms === "number" ? ms : 140);
  }

  function init() {
    sync();
    document.addEventListener("pointerdown", function (ev) {
      var t = ev && ev.target;
      var btn = t && t.closest ? t.closest("button") : null;
      if (!btn) return;
      var bt = String(btn.textContent || "").replace(/\s+/g, "");
      if (btn.classList.contains("v14-bfx-go") || /^(?:▶)?(?:挑戦|ちょうせん|チャレンジ|挑む)$/.test(bt)) {
        if (SL.V14QuizBGM) {
          if (typeof SL.V14QuizBGM.clearCooldown === "function") SL.V14QuizBGM.clearCooldown();
          if (typeof SL.V14QuizBGM.primeAudio === "function") SL.V14QuizBGM.primeAudio();
        }
        setTimeout(sync, 40);
        setTimeout(sync, 200);
      }
    }, true);

    document.addEventListener("click", function () {
      if (isPlayingEvQuiz) {
        setTimeout(sync, 50);
        setTimeout(sync, 220);
      }
    }, true);

    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function () { schedSync(140); });
      mo.observe(document.body, { childList: true });
      var btl = document.getElementById("battle-overlay");
      if (btl) {
        var bmo = new MutationObserver(function () { schedSync(40); });
        bmo.observe(btl, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
      }
    }
  }

  SL.V14AdaptiveQBGM = {
    _ver: 3,
    sync: sync,
    isPlaying: function () { return isPlayingEvQuiz; },
    stopNow: function () {
      isPlayingEvQuiz = false;
      if (SL.V14QuizBGM && typeof SL.V14QuizBGM.stopHiramekiEvent === "function") {
        SL.V14QuizBGM.stopHiramekiEvent();
      }
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_ADAPTIVE_QBGM_END */
