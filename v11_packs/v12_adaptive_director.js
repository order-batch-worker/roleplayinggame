// v12.0 Adaptive Director & All-100 Mechanics Engine
// プレーヤー状況（HP/ひP/敵残HP/歩数/連勝/復習在庫/テンポ設定）に応じて最適な仕掛けのみを発動
(function () {
  function v12Clear(el) {
    if (!el) return;
    if (typeof el.removeChild === "function") {
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    el.textContent = "";
  }
  function v12DecodeEntities(s) {
    return String(s == null ? "" : s)
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }
  function v12AppendText(parent, txt) {
    if (!parent || !txt) return;
    if (typeof document.createTextNode === "function") {
      parent.appendChild(document.createTextNode(txt));
    } else {
      var sp = document.createElement("span");
      sp.textContent = txt;
      parent.appendChild(sp);
    }
  }
  function v12AppendSafeHtml(root, htmlStr) {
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
        v12AppendText(stack[stack.length - 1], v12DecodeEntities(s.slice(lastIdx, m.index)));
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
        var av = v12DecodeEntities(avRaw);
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
      v12AppendText(stack[stack.length - 1], v12DecodeEntities(s.slice(lastIdx)));
    }
  }
  function v12SetSafeHtml(el, htmlStr) {
    v12Clear(el);
    v12AppendSafeHtml(el, htmlStr);
  }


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
    "💧 修行中（しずく姿）"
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
    { id: 34, cat: "探索", name: "タイマー仕掛けの制限時間解除", ctx: "explore_dungeon", tier: 2 },
    { id: 35, cat: "探索", name: "森の精霊の安全な抜け道案内", ctx: "explore_field", tier: 1 },
    { id: 36, cat: "探索", name: "ボス部屋前の覚悟の門・全回復", ctx: "explore_dungeon", tier: 3 },
    { id: 37, cat: "街・店", name: "宿屋VIPルーム全回復＆バフ", ctx: "npc_heal", tier: 1 },
    { id: 38, cat: "街・店", name: "武器防具屋の値引き交渉20%OFF", ctx: "shop_buy", tier: 2 },
    { id: 39, cat: "街・店", name: "道具屋のおまけ・福引き券", ctx: "shop_buy", tier: 1 },
    { id: 40, cat: "街・店", name: "村人・憩いの広場の有力つぶやき解放", ctx: "npc_talk", tier: 1 },
    { id: 41, cat: "街・店", name: "図書館・古文書の解読ボーナス", ctx: "npc_scholar", tier: 2 },
    { id: 42, cat: "街・店", name: "学びパーク・ミニゲーム報酬アップ", ctx: "tv_hub", tier: 2 },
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
    { id: 72, cat: "クイズ番組風", name: "おたすけ機能（2択/みんなの予想/仲間相談）", ctx: "tv_millionaire", tier: 2 },
    { id: 73, cat: "テレビ番組", name: "賞金倍増＆ドロップアウト挑戦", ctx: "tv_millionaire", tier: 2 },
    { id: 74, cat: "クイズ番組風", name: "最終決定確認演出", ctx: "tv_millionaire", tier: 3 },
    { id: 75, cat: "テレビ番組", name: "芸能人格付けチェック風ランク", ctx: "tv_kakuzuke", tier: 2 },
    { id: 76, cat: "テレビ番組", name: "クイズ番組風ステップ選択", ctx: "tv_hub", tier: 2 },
    { id: 77, cat: "テレビ番組", name: "東大王風・見極めハイ難度戦", ctx: "tv_hub", tier: 3 },
    { id: 78, cat: "テレビ番組", name: "アタック25風パネル陣取り", ctx: "tv_panel", tier: 2 },
    { id: 79, cat: "クイズ番組風", name: "連勝サバイバル挑戦", ctx: "tv_streak", tier: 2 },
    { id: 80, cat: "テレビ番組", name: "ヘキサゴン風お助け救済チャンス", ctx: "battle_retry", tier: 1 },
    { id: 81, cat: "テレビ番組", name: "ピンチランナー風ハラハラ追走", ctx: "explore_dungeon", tier: 2 },
    { id: 82, cat: "クイズ番組風", name: "追跡者回避タイムアタック", ctx: "tv_tosochu", tier: 2 },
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
    var _p169Unit = quiz && quiz.unit ? quiz.unit : null;
    var _p169Uid = _p169Unit && _p169Unit.id !== undefined ? _p169Unit.id : (quiz && quiz.meta && quiz.meta.unitId);
    if (_p169Uid && window.SL && window.SL.V19QuizSrsLoop && typeof window.SL.V19QuizSrsLoop.recordQuizOutcome === "function") {
      window.SL.V19QuizSrsLoop.recordQuizOutcome({
        unitId: _p169Uid,
        unitObj: _p169Unit,
        unitName: (_p169Unit && _p169Unit.item) || (quiz && quiz.meta && quiz.meta.sectionLabel) || _p169Uid,
        subject: (_p169Unit && _p169Unit.subject) || (quiz && quiz.meta && quiz.meta.subject) || "総合",
        tier: (quiz && quiz.diff) || 2,
        correct: Boolean(ok),
        elapsedMs: Math.max(0, Number(elapsedMs) || 0),
        hintsUsed: usedHint ? 1 : 0,
        source: quiz && quiz.isReview ? "adaptive_review" : "adaptive_director"
      });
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
    if (useReview && window.SL && window.SL.V19QuizSrsLoop && typeof window.SL.V19QuizSrsLoop.getUnifiedReviewQueue === "function" && typeof window.SL.V19QuizSrsLoop.pickNextAdaptiveQuiz === "function") {
      var _p169Due = window.SL.V19QuizSrsLoop.getUnifiedReviewQueue({ limit: 1, subject: preferredSubj || "", onlyDue: true, strictGrade: true });
      if (_p169Due && _p169Due.length > 0) {
        var _p169Q = window.SL.V19QuizSrsLoop.pickNextAdaptiveQuiz({ unitId: _p169Due[0].unitId, subject: preferredSubj || "" });
        if (_p169Q && Array.isArray(_p169Q.choices) && _p169Q.choices.length >= 2) {
          var _p169U = _p169Q.target || null;
          var _p169M = _p169Q.remedialMeta || {};
          return {
            isReview: true,
            question: String(_p169Q.prompt || "").replace(/^【[^】]*】\n?/, ""),
            choices: _p169Q.choices.map(function (c) { return { text: c.text, correct: !!c.correct }; }),
            explain: _p169Q.explain || "",
            unit: _p169U,
            diff: tierNum || 2,
            meta: {
              unitId: _p169M.unitId || (_p169U && _p169U.id) || "",
              gradeLabel: _p169M.grade || (_p169U && _p169U.grade) || "総合",
              subject: _p169M.subject || (_p169U && _p169U.subject) || "総合",
              unitLabel: (_p169U && _p169U.domain) || "弱点復習",
              sectionLabel: (_p169U && _p169U.item) || _p169M.unitId || "復習単元"
            }
          };
        }
      }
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

  function recordAnswer(quiz, ok, usedHint, elapsedMs) {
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
      if (opts.isExploreBannerQuiz || (opts.title && /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/.test(String(opts.title)))) {
        wrap.setAttribute("data-sl-explore-quiz", "1");
      }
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
      v12SetSafeHtml(card,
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
          '<div style="font-weight:700;color:#fde68a;margin-bottom:5px;">🎙 最終確認！この答えで決定しますか？</div>' +
          '<button type="button" id="v12-fa-yes" class="top-btn active" style="margin-right:6px;">これで決定！</button>' +
          '<button type="button" id="v12-fa-no" class="top-btn">選び直す</button>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:space-between;margin-top:7px;">' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
            '<button type="button" id="v12-ll-50" class="top-btn"' + (ll.f50 > 0 ? '' : ' disabled') + '>2択にしぼる(' + ll.f50 + ')</button>' +
            '<button type="button" id="v12-ll-aud" class="top-btn"' + (ll.aud > 0 ? '' : ' disabled') + '>みんなの予想(' + ll.aud + ')</button>' +
            '<button type="button" id="v12-ll-phn" class="top-btn"' + (ll.phn > 0 ? '' : ' disabled') + '>仲間(' + ll.phn + ')</button>' +
          '</div>' +
          (opts.allowPass !== false ? '<button type="button" id="v12-pass" class="top-btn" style="background:#334155;">' + esc(opts.passLabel || "今回は見送る") + '</button>' : '') +
        '</div>' +
        '<div id="v12-res" style="display:none;margin-top:8px;padding:8px;background:#172554;border-radius:6px;line-height:1.45;"></div>');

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
            v12SetSafeHtml(el, '⏱ ' + rem + '秒' + (timeMetaLabel ? ' <small style="font-size:0.7em;color:#cbd5e1;font-weight:600;">(' + esc(timeMetaLabel) + ')</small>' : ''));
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
        recordAnswer(quiz, ok, usedHint, Math.max(0, Date.now() - startedAt));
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
        v12SetSafeHtml(resEl,
          '<div style="font-weight:700;color:' + (ok ? '#86efac' : '#fca5a5') + ';margin-bottom:3px;">' +
            (ok ? ('⭕ 正解！' + (fastBonus ? ' ⚡早押しボーナス！' : '')) : ('❌ 不正解… 正解は「' + esc(rightTxt) + '」')) +
          '</div>' +
          (!ok ? '<div style="color:#fde68a;font-size:11px;margin-bottom:4px;">💬 ' + esc(chico) + '</div>' : '') +
          '<div style="font-size:11.5px;color:#dbeafe;">📘 ' + esc(quiz.explain || "考え方の筋道を確認しておこう。") + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">' +
            '<button type="button" id="v12-exp-ok" class="top-btn active">📘 理解した！（ヒント+1）</button>' +
            '<button type="button" id="v12-go-next" class="top-btn" style="background:#2563eb;color:#fff;">つぎへ ▶</button>' +
          '</div>');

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
              markSeen(74, "最終決定演出");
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
        v.lifelines.f50--; usedHint = true; b50.disabled = true; markSeen(72, "2択にしぼる使用");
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
        v.lifelines.aud--; usedHint = true; bAud.disabled = true; markSeen(72, "みんなの予想使用");
        var rightIdx = 0;
        for (var k = 0; k < quiz.choices.length; k++) if (quiz.choices[k].correct) rightIdx = k;
        hLine.style.display = "block";
        hLine.textContent = "👥 村人みんなの予想投票：『" + (rightIdx + 1) + "番』が 68% で最多支持！";
      });
      if (bPhn) bPhn.addEventListener("click", function () {
        if (!v || v.lifelines.phn <= 0) return;
        v.lifelines.phn--; usedHint = true; bPhn.disabled = true; markSeen(72, "仲間に相談使用");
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
      29: { title: "🔥 焚き火・スタミナ回復チャンス", reward: "全員HP+35＆ひP+4", gold: 0, item: null, healAmt: 35 },
      44: { title: "⛲ 街の噴水ご利益クイズ", reward: "50G＆運気アップ", gold: 50, item: null, healAmt: 0 },
      24: { title: "🗝️ 隠し通路＆秘宝スポット発見！", reward: "特上かいふく草＆80G", gold: 80, item: "特上かいふく草", healAmt: 0 },
      31: { title: "⛏️ キラキラ採掘ポイント発見！", reward: "上質アイテム＆60G", gold: 60, item: "かいふく草", healAmt: 0 }
    };
    var info = (window.SL && window.SL.DQCatalog && window.SL.DQCatalog.calcExploreEventReward)
      ? window.SL.DQCatalog.calcExploreEventReward(pickId, st)
      : labels[pickId];

    var bar = document.createElement("div");
    bar.setAttribute("data-sl-explore-banner", "1");
    bar.setAttribute("data-sl-explore-id", String(pickId));
    bar.style.cssText = "position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:8500;background:rgba(15,23,42,0.95);border:1.5px solid #38bdf8;border-radius:999px;padding:6px 12px;display:flex;align-items:center;gap:8px;color:#f8fafc;font-size:11.5px;box-shadow:0 6px 20px rgba(0,0,0,0.5);max-width:94vw;";
    v12SetSafeHtml(bar,
      '<span>' + esc(info.title) + '（' + esc(info.reward) + '）</span>' +
      '<button type="button" id="v12-bn-go" class="top-btn active">挑戦</button>' +
      '<button type="button" id="v12-bn-x" class="top-btn">×</button>');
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
      try {
        if (window.SL && window.SL.V14MiningBgmDuck && typeof window.SL.V14MiningBgmDuck.boost === "function") window.SL.V14MiningBgmDuck.boost(3500);
        if (window.SL && window.SL.V14QuizBGM && typeof window.SL.V14QuizBGM.stop === "function") window.SL.V14QuizBGM.stop(true);
      } catch (_) { void _; }
      runQuizChallenge({
        mechanicId: pickId,
        isExploreBannerQuiz: true,
        title: info.title,
        subtitle: "正解報酬：" + info.reward,
        tier: isDungeon ? 2 : 1
      }, function (res) {
        if (!res.ok) return;
        if (pickId === 29) {
          var hAmt = info.healAmt || 35;
          for (var i = 0; i < st.party.length; i++) {
            if (st.party[i].hp > 0) {
              st.party[i].hp = Math.min(st.party[i].maxHp, st.party[i].hp + hAmt);
              st.party[i].ip = Math.min(st.party[i].maxIp || 10, (st.party[i].ip || 0) + 5);
            }
          }
        } else {
          if (info.item) window.SL.State.addItem(info.item, 1);
          if (info.gold > 0) window.SL.State.addGold(info.gold);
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
          '<div style="font-weight:700;color:#fde68a;font-size:13.5px;">⚡ お楽しみ＆番組ハブ</div>' +
          '<button type="button" id="v12-hub-close" class="menu-close">閉じる</button>' +
        '</div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<button type="button" class="menu-tab' + (tab === "overview" ? " active" : "") + '" data-htab="overview">状況・テンポ</button>' +
          '<button type="button" class="menu-tab' + (tab === "tv" ? " active" : "") + '" data-htab="tv">📺 テレビ番組</button>' +
          '<button type="button" class="menu-tab' + (tab === "rare" ? " active" : "") + '" data-htab="rare">💎 レア試練・復習</button>' +
          '<button type="button" class="menu-tab' + (tab === "list100" ? " active" : "") + '" data-htab="list100">📖 できたこと図鑑(' + seenCount + ')</button>' +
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
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">📺 スター・ドリーム賞金倍増＆最終決定クイズ</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">現在プール：' + v.tvPrizePool + 'G ／ おたすけ機能（2択・みんなの予想・仲間相談）使用可能</div>' +
            '<button type="button" id="v12-tv-mil" class="top-btn active">挑戦する（成功で賞金獲得）</button>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">👑 芸能人格付けチェック風 ランク昇格戦</div>' +
            '<div style="color:#cbd5e1;font-size:11px;margin-bottom:6px;">現在：' + esc(rankName) + '（正解でランクUP＆高級アイテム）</div>' +
            '<button type="button" id="v12-tv-kaku" class="top-btn active">格付け問題に挑む</button>' +
          '</div>' +
          '<div class="stat-card">' +
            '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">🏃 スターチェイス＆連勝サバイバル 2連戦</div>' +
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
        html += '<div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">タップしてその場で体験できます</div>';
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

      v12SetSafeHtml(card, html);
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
          title: "📺 スター・ドリーム賞金倍増チャレンジ",
          subtitle: "最終決定を突破して " + v.tvPrizePool + "G 獲得！",
          tier: 2,
          finalAnswer: true
        }, function (res) {
          if (res.ok) {
            window.SL.State.addGold(v.tvPrizePool);
            v.tvPrizePool = Math.min(2000, Math.floor(v.tvPrizePool * 1.5));
            if (window.SL.UI) { window.SL.UI.updateHUD(); window.SL.UI.showToast("🎉 最終決定で大正解！賞金獲得！"); }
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
          title: "🏃 スターチェイス＆連勝サバイバル 2連戦",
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
    btn.textContent = "⚡お楽しみ";
    ctrl.insertBefore(btn, ctrl.firstChild);
    btn.addEventListener("click", function () {
      if (window.SL.Audio) window.SL.Audio.unlock();
      if (window.SL.Engine && window.SL.Engine.isInTitle && window.SL.Engine.isInTitle()) {
        if (window.SL.UI) window.SL.UI.showToast("冒険をはじめると『⚡お楽しみ』を開けます！");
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
              "さらに画面上の『⚡お楽しみ』から秘宝チャレンジや番組クイズにも挑めるから試してみてくれ！（35Gをもらった！）"
            ]);
          }
        }
        if (doneCb) doneCb(res.ok);
      });
    }
  };
})();

/* V14_ADAPTIVE_QBGM_START */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14AdaptiveQBGM && SL.V14AdaptiveQBGM._ver === 3) return;

  var isPlayingEvQuiz = false;
  var scanTimer = 0;
  var EXCL_SEL = "#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#battle-overlay,#menu-overlay,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#sl-wagon-modal,[id^='sl-mp-'],.v14-bfx-banner";
  var QUIZ_SIG_RE = /正解報酬|まだ習ってない|【単元】|【節】|最終確認|最終決定|おたすけ|早押し|格付け|連勝サバイバル|スターチェイス|パネル|ハンター|採掘ポイント|腕試し|弱点リベンジ|今日のミッション|クイック閃き|解説しっかり/;
  var ANSWERED_RE = /(?:⭕\s*せいかい|❌\s*おしい|❌\s*ざんねん|正解！|大正解|不正解|【かいせつ】|【解説】|報酬を獲得|を手に入れた|手に入れた！|を獲得！|G入手|ボーナス獲得|ボーッと冒険してんじゃねーよ|弱点リベンジリストに登録)/;
  var NON_CHOICE_RE = /^(?:とじる|閉じる|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|やめる|もどる|戻る|キャンセル|×|x|X|✕|✖|ヒント|2択にしぼる|みんなの予想|観客|仲間に相談|電話|ドロップアウト|これで決定|最終決定|🎙️\s*声|✏️\s*メモ|🔊|🐢|👀|🙈)/;

  function isBattleOpen() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    } catch (_) { void _; }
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
      } catch (_) { void _; }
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
      } catch (_) { void _; }
      var bt = String(box.textContent || "");
      var cBtnCnt = box.querySelectorAll ? box.querySelectorAll("button.choice-btn,[data-v12c],[data-hq]").length : 0;
      if (cBtnCnt >= 3 && bt.length >= 18 && bt.length <= 3500 && QUIZ_SIG_RE.test(bt) && !isModalAnswered(box, bt)) return true;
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
    if (SL._isMiningPopupActive && SL._isMiningPopupActive()) { if (isPlayingEvQuiz) { isPlayingEvQuiz = false; if (typeof qbgm.stopHiramekiEvent === "function") qbgm.stopHiramekiEvent(); } return; }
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

/* V14_MINING_POPUP_10S_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14MiningPopup10s && SL.V14MiningPopup10s._ver === 4) return;

  var AUTO_HIDE_MS = 10000;
  var STYLE_ID = "v14-mining-10s-style";
  var EXCL_SEL = "#battle-overlay,#menu-overlay,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#sl-wagon-modal,[id^='sl-mp-'],#topbar,header,nav,#hud,.top-bar,#title-screen,#gamepad,#dialog-box,#dialogue-box,#choice-box,#choices-box,.v14-td-wrap,.v14-td-host,.v12-qswap-bar,#sl-battle-quiz-modal";
  var TARGET_RE = (window.SL && window.SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
  var CLOSE_BTN_RE = /^(?:[×xX✕✖閉]|とじる|閉じる)$/;

  var watched = [];    // { el, text, timer, onClick }
  var hiddenRecs = []; // { el, text, hiddenAt }
  var isUpdating = false;
  var scanTimer = 0;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = "[data-v14-m10s-hidden='1']{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;}";
    (document.head || document.documentElement).appendChild(st);
  }

  function normText(el) {
    return String((el && el.textContent) || "").replace(/\s+/g, " ").trim();
  }

  function isHostSelfHidden(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.classList && (el.classList.contains("hidden") || el.classList.contains("closed"))) return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden") return true;
      if (el.style.opacity !== "" && el.style.opacity != null && parseFloat(el.style.opacity) <= 0.01) return true;
    }
    return false;
  }

  function isTreeHostHidden(el) {
    if (!el || el.nodeType !== 1) return true;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return false;
      if (!cur.parentNode) return true;
      if (isHostSelfHidden(cur)) return true;
      cur = cur.parentElement;
    }
    return true;
  }

  function isTreeVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (isHostSelfHidden(cur)) return false;
      if (cur.getAttribute && (cur.getAttribute("data-v14-m10s-hidden") === "1" || cur.getAttribute("data-v14-bfx-dismissed") === "1")) return false;
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (cs) {
          var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
          if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return false;
        }
      } catch (_) { void _; }
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) { void _; }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function clearHiddenAt(idx) {
    var rec = hiddenRecs[idx];
    if (rec && rec.el && rec.el.removeAttribute) {
      rec.el.removeAttribute("data-v14-m10s-hidden");
    }
    hiddenRecs.splice(idx, 1);
  }

  function pruneHidden() {
    for (var i = hiddenRecs.length - 1; i >= 0; i--) {
      var rec = hiddenRecs[i];
      if (!rec.el || !rec.el.parentNode) {
        hiddenRecs.splice(i, 1);
        continue;
      }
      if (isTreeHostHidden(rec.el)) {
        clearHiddenAt(i);
        continue;
      }
      var ct = normText(rec.el);
      if (ct && rec.text && ct !== rec.text) {
        clearHiddenAt(i);
      }
    }
  }

  function countBtns(el) {
    return (el && el.querySelectorAll) ? el.querySelectorAll("button").length : 0;
  }

  function hasCloseBtn(el) {
    var btns = (el && el.querySelectorAll) ? el.querySelectorAll("button") : [];
    for (var i = 0; i < btns.length; i++) {
      var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
      if (CLOSE_BTN_RE.test(bt)) return true;
    }
    return false;
  }

  function shouldPreferInner(inner, outer) {
    var iClose = hasCloseBtn(inner);
    var oClose = hasCloseBtn(outer);
    if (oClose && !iClose) return false;
    if (iClose && !oClose) return true;
    var iBtns = countBtns(inner);
    var oBtns = countBtns(outer);
    if (oBtns > 0 && iBtns === 0) return false;
    if (oBtns === 0 && iBtns === 0 && inner.tagName === "SPAN" && outer.tagName !== "SPAN") return false;
    return true;
  }

  function isQuizModalContainer(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.id === "battle-overlay" || el.id === "menu-overlay") return false;
    if (el.querySelector && el.querySelector("#game-canvas")) return false;
    if (el.id === "sl-battle-quiz-modal") return true;
    var txt = String(el.textContent || "");
    if (txt.length > 4200) return false;
    if (el.querySelector && el.querySelector(".v12-qswap-bar,.v14-td-host,.v14-td-wrap")) return true;
    if (txt.length >= 40) {
      var qHits = 0;
      if (/【単元】|【節】/.test(txt)) qHits++;
      if (/正解報酬\s*[:：]/.test(txt)) qHits++;
      if (/テンポ最適化|今回は見送る|まだ習ってない/.test(txt)) qHits++;
      var bc = el.querySelectorAll ? el.querySelectorAll("button").length : 0;
      if (bc >= 4) qHits++;
      if (qHits >= 2) return true;
    }
    return false;
  }

  function isSmallToastBanner(el) {
    var cur = el;
    for (var d = 0; d < 3 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      var t = String(cur.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length > 180) break;
      if (/【単元】|【節】|正解報酬\s*[:：]|今回は見送る|テンポ最適化/.test(t)) return false;
      var btns = cur.querySelectorAll ? cur.querySelectorAll("button") : [];
      if (btns.length >= 1 && btns.length <= 3) {
        for (var i = 0; i < btns.length; i++) {
          var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
          if (/^(?:挑戦|ちょうせん|開く|ひらく|みる|見る)$/.test(bt)) return true;
        }
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function isInsideQuizModal(el) {
    if (!el || isSmallToastBanner(el)) return false;
    var cur = el;
    for (var d = 0; d < 7 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      if (isQuizModalContainer(cur)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function findPopupEls() {
    if (!document.body || !document.querySelectorAll) return [];
    var out = [];
    var all = document.querySelectorAll("div,section,aside,p,span");
    for (var i = 0; i < all.length; i++) {
      var node = all[i];
      if (!node || (node.closest && node.closest(EXCL_SEL))) continue;
      if (isInsideQuizModal(node)) continue;
      if (node.querySelector && node.querySelector("input,textarea,select,.v12-qswap-bar,canvas,#game-canvas")) continue;
      var txt = normText(node);
      if (!txt || txt.length > 200 || !TARGET_RE.test(txt)) continue;
      if (!isTreeVisible(node)) continue;

      var target = node;
      var cur = node;
      var foundWithBtn = false;
      for (var d = 0; d < 4 && cur && cur !== document.body && cur !== document.documentElement; d++) {
        if (cur.closest && cur.closest(EXCL_SEL)) break;
        if (isInsideQuizModal(cur)) break;
        if (cur.querySelector && cur.querySelector("input,textarea,select,.v12-qswap-bar,canvas,#game-canvas")) break;
        var ctxt = normText(cur);
        if (ctxt.length <= 220 && TARGET_RE.test(ctxt)) {
          var btns = cur.querySelectorAll ? cur.querySelectorAll("button") : [];
          if (btns.length >= 1 && btns.length <= 4) {
            if (!foundWithBtn) {
              target = cur;
              foundWithBtn = true;
              if (hasCloseBtn(cur)) break;
            } else if (!hasCloseBtn(target) && hasCloseBtn(cur)) {
              target = cur;
              break;
            }
          }
        }
        cur = cur.parentElement;
      }
      if (!isTreeVisible(target)) continue;

      var dup = false;
      for (var j = 0; j < out.length; j++) {
        if (out[j] === target) { dup = true; break; }
        if (isInside(target, out[j])) {
          if (shouldPreferInner(target, out[j])) out[j] = target;
          dup = true;
          break;
        }
        if (isInside(out[j], target)) {
          if (!shouldPreferInner(out[j], target)) out[j] = target;
          dup = true;
          break;
        }
      }
      if (!dup) out.push(target);
    }
    return out;
  }

  function closePopup(el, expectedText) {
    if (!el || el.nodeType !== 1 || !isTreeVisible(el)) return;
    if (expectedText && normText(el) !== expectedText) return;

    try {
      var btns = el.querySelectorAll ? el.querySelectorAll("button") : [];
      for (var i = 0; i < btns.length; i++) {
        var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
        if (CLOSE_BTN_RE.test(bt) && typeof btns[i].click === "function") {
          btns[i].click();
          break;
        }
      }
    } catch (_) { void _; }

    // 本体で閉じなかった場合のみ CSS 属性で非表示（インライン !important は書かない）
    var tid = setTimeout(function () {
      try {
        if (!el || !el.parentNode || !isTreeVisible(el)) return;
        var curTxt = normText(el);
        if (expectedText && curTxt && curTxt !== expectedText) return;
        var prev = isUpdating;
        isUpdating = true;
        try {
          injectStyle();
          if (el.setAttribute) el.setAttribute("data-v14-m10s-hidden", "1");
          var exists = false;
          for (var j = 0; j < hiddenRecs.length; j++) {
            if (hiddenRecs[j].el === el) {
              hiddenRecs[j].text = curTxt;
              hiddenRecs[j].hiddenAt = Date.now();
              exists = true;
              break;
            }
          }
          if (!exists) hiddenRecs.push({ el: el, text: curTxt, hiddenAt: Date.now() });
        } finally {
          isUpdating = prev;
        }
      } catch (_) { void _; }
    }, 80);
    if (tid && tid.unref) tid.unref();
  }

  function unwatchAt(idx) {
    var item = watched[idx];
    if (!item) return;
    if (item.timer) { clearTimeout(item.timer); item.timer = 0; }
    if (item.el && item.onClick && item.el.removeEventListener) {
      try { item.el.removeEventListener("click", item.onClick, true); } catch (_) { void _; }
    }
    watched.splice(idx, 1);
  }

  function cleanupWatched() {
    for (var i = watched.length - 1; i >= 0; i--) {
      var w = watched[i];
      if (!w.el || !w.el.parentNode || !isTreeVisible(w.el)) {
        unwatchAt(i);
      }
    }
  }

  function armPopup(el) {
    if (!el || el.nodeType !== 1) return;
    var txt = normText(el);
    for (var i = 0; i < watched.length; i++) {
      if (watched[i].el === el) {
        if (watched[i].text === txt) return;
        // 同じ要素が別メッセージに更新された場合は10秒タイマーをリセット
        unwatchAt(i);
        break;
      }
    }
    var rec = { el: el, text: txt, timer: 0, onClick: null };
    rec.onClick = function (ev) {
      var t = ev && ev.target;
      var btn = t && t.closest ? t.closest("button") : null;
      if (btn) {
        var idx = watched.indexOf(rec);
        if (idx !== -1) unwatchAt(idx);
      }
    };
    try {
      if (el.addEventListener) el.addEventListener("click", rec.onClick, true);
    } catch (_) { void _; }

    rec.timer = setTimeout(function () {
      var idx = watched.indexOf(rec);
      if (idx !== -1) watched.splice(idx, 1);
      if (rec.el && rec.onClick && rec.el.removeEventListener) {
        try { rec.el.removeEventListener("click", rec.onClick, true); } catch (_) { void _; }
      }
      closePopup(rec.el, rec.text);
    }, AUTO_HIDE_MS);
    if (rec.timer && rec.timer.unref) rec.timer.unref();

    watched.push(rec);
  }

  function scan() {
    if (isUpdating || !document.body) return 0;
    isUpdating = true;
    try {
      injectStyle();
      pruneHidden();
      cleanupWatched();
      var pops = findPopupEls();
      for (var i = 0; i < pops.length; i++) armPopup(pops[i]);
      return pops.length;
    } finally {
      isUpdating = false;
    }
  }

  function schedScan() {
    if (isUpdating || scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      scan();
    }, 60);
    if (scanTimer && scanTimer.unref) scanTimer.unref();
  }

  function handleExternalReopen(muts) {
    if (isUpdating || hiddenRecs.length === 0) return;
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (!m || m.type !== "attributes") continue;
      if (m.attributeName && m.attributeName.indexOf("data-v14-") === 0) continue;
      var t = m.target;
      for (var j = hiddenRecs.length - 1; j >= 0; j--) {
        var rec = hiddenRecs[j];
        if ((rec.el === t || isInside(rec.el, t)) && !isTreeHostHidden(rec.el) && (Date.now() - rec.hiddenAt) >= 200) {
          clearHiddenAt(j);
        }
      }
    }
  }

  function init() {
    injectStyle();
    scan();
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function (muts) {
        if (isUpdating) return;
        handleExternalReopen(muts);
        schedScan();
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden", "aria-hidden"]
      });
    }
    var iv = setInterval(function () {
      if (!isUpdating) {
        pruneHidden();
        cleanupWatched();
      }
    }, 1000);
    if (iv && iv.unref) iv.unref();
  }

  SL.V14MiningPopup10s = {
    _ver: 4,
    delayMs: AUTO_HIDE_MS,
    scan: scan,
    getWatchedCount: function () { return watched.length; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_MINING_POPUP_10S_END */

/* V14_BANNER_FX_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14BannerFX && SL.V14BannerFX._ver === 8) return;

  var STYLE_ID = "v14-banner-fx-safe-style";
  var TARGET_RE = (window.SL && window.SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
  var EXCL_SEL = "#battle-overlay,#menu-overlay,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#sl-wagon-modal,[id^='sl-mp-'],#topbar,header,nav,#hud,.top-bar,#title-screen,#gamepad,#dialog-box,#dialogue-box,#choice-box,#choices-box,.v14-td-wrap,.v14-td-host,.v12-qswap-bar,#sl-battle-quiz-modal";
  var BATTLE_TXT_RE = /(?:は\s*どうする|たたかう|ひらめき|じゅもん|たおした|倒した|けいけんち)/;
  var CLOSE_BTN_RE = /^(?:[×xX✕✖閉]|とじる|閉じる)$/;

  var prevInBattle = false;
  var isUpdating = false;
  var scanTimer = 0;
  var dismissedRecs = []; // { el, text, dismissedAt }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "[data-v14-bfx-static='1'],[data-v14-bfx-static='1'] *{animation:none!important;-webkit-animation:none!important;transition-property:opacity,background-color,border-color!important;}",
      "body.v14-bfx-battle-now [data-v14-bfx-banner='1'],[data-v14-bfx-dismissed='1']{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) { void _; }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isHostSelfHidden(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.classList && (el.classList.contains("hidden") || el.classList.contains("closed"))) return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden") return true;
      if (el.style.opacity !== "" && el.style.opacity != null && parseFloat(el.style.opacity) <= 0.01) return true;
    }
    return false;
  }

  function isTreeHostHidden(el) {
    if (!el || el.nodeType !== 1) return true;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return false;
      if (!cur.parentNode) return true;
      if (isHostSelfHidden(cur)) return true;
      cur = cur.parentElement;
    }
    return true;
  }

  function isTreeVisible(el, ignoreOwnHide) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    var first = true;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (isHostSelfHidden(cur)) return false;
      var hasOwn = cur.getAttribute && (
        cur.getAttribute("data-v14-bfx-dismissed") === "1" ||
        (cur.getAttribute("data-v14-bfx-banner") === "1" && document.body && document.body.classList && document.body.classList.contains("v14-bfx-battle-now"))
      );
      if (!ignoreOwnHide && hasOwn) return false;
      if (!(ignoreOwnHide && hasOwn)) {
        try {
          var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
          if (cs) {
            var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
            if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return false;
          }
        } catch (_) { void _; }
      }
      first = false;
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isBattleNow() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function") {
        return !!SL.Battle.isActive();
      }
    } catch (_) { void _; }

    var b = document.getElementById("battle-overlay");
    if (!b || isTreeHostHidden(b)) return false;

    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
      if (cs) {
        var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
        if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.05 || cs.pointerEvents === "none") {
          return false;
        }
      }
    } catch (_) { void _; }

    try {
      if (typeof b.getBoundingClientRect === "function") {
        var r = b.getBoundingClientRect();
        if (r && (r.width === 0 || r.height === 0)) return false;
        var iw = Number(window.innerWidth) || 0;
        var ih = Number(window.innerHeight) || 0;
        if (r && iw > 0 && ih > 0) {
          if (typeof r.right === "number" && r.right <= 0) return false;
          if (typeof r.bottom === "number" && r.bottom <= 0) return false;
          if (typeof r.left === "number" && r.left >= iw) return false;
          if (typeof r.top === "number" && r.top >= ih) return false;
        }
      }
    } catch (_) { void _; }

    if (b.classList && (b.classList.contains("open") || b.classList.contains("active") || b.classList.contains("show"))) {
      return true;
    }
    try {
      if (document.body && document.body.classList && document.body.classList.contains("v14-in-battle")) return true;
    } catch (_) { void _; }

    var btxt = String(b.textContent || "");
    return BATTLE_TXT_RE.test(btxt) && /(?:HP|MP|ひP)/.test(btxt);
  }

  function countBtns(el) {
    return (el && el.querySelectorAll) ? el.querySelectorAll("button").length : 0;
  }

  function hasCloseBtn(el) {
    var btns = (el && el.querySelectorAll) ? el.querySelectorAll("button") : [];
    for (var i = 0; i < btns.length; i++) {
      var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
      if (CLOSE_BTN_RE.test(bt)) return true;
    }
    return false;
  }

  function shouldPreferInner(inner, outer) {
    var iClose = hasCloseBtn(inner);
    var oClose = hasCloseBtn(outer);
    if (oClose && !iClose) return false;
    if (iClose && !oClose) return true;
    var iBtns = countBtns(inner);
    var oBtns = countBtns(outer);
    if (oBtns > 0 && iBtns === 0) return false;
    if (oBtns === 0 && iBtns === 0 && inner.tagName === "SPAN" && outer.tagName !== "SPAN") return false;
    return true;
  }

  function isQuizModalContainer(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.id === "battle-overlay" || el.id === "menu-overlay") return false;
    if (el.querySelector && el.querySelector("#game-canvas")) return false;
    if (el.id === "sl-battle-quiz-modal") return true;
    var txt = String(el.textContent || "");
    if (txt.length > 4200) return false;
    if (el.querySelector && el.querySelector(".v12-qswap-bar,.v14-td-host,.v14-td-wrap")) return true;
    if (txt.length >= 40) {
      var qHits = 0;
      if (/【単元】|【節】/.test(txt)) qHits++;
      if (/正解報酬\s*[:：]/.test(txt)) qHits++;
      if (/テンポ最適化|今回は見送る|まだ習ってない/.test(txt)) qHits++;
      var bc = el.querySelectorAll ? el.querySelectorAll("button").length : 0;
      if (bc >= 4) qHits++;
      if (qHits >= 2) return true;
    }
    return false;
  }

  function isSmallToastBanner(el) {
    var cur = el;
    for (var d = 0; d < 3 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      var t = String(cur.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length > 180) break;
      if (/【単元】|【節】|正解報酬\s*[:：]|今回は見送る|テンポ最適化/.test(t)) return false;
      var btns = cur.querySelectorAll ? cur.querySelectorAll("button") : [];
      if (btns.length >= 1 && btns.length <= 3) {
        for (var i = 0; i < btns.length; i++) {
          var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
          if (/^(?:挑戦|ちょうせん|開く|ひらく|みる|見る)$/.test(bt)) return true;
        }
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function isInsideQuizModal(el) {
    if (!el || isSmallToastBanner(el)) return false;
    var cur = el;
    for (var d = 0; d < 7 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      if (isQuizModalContainer(cur)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function findMiningBanners(includeOwnHidden) {
    if (!document.body || !document.querySelectorAll) return [];
    var out = [];
    var all = document.querySelectorAll("div,section,aside,p,span");
    for (var i = 0; i < all.length; i++) {
      var node = all[i];
      if (!node || (node.closest && node.closest(EXCL_SEL))) continue;
      if (isInsideQuizModal(node)) continue;
      if (node.querySelector && node.querySelector("input,textarea,select,.v12-qswap-bar,canvas,#game-canvas")) continue;
      var txt = String(node.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt || txt.length > 200 || !TARGET_RE.test(txt)) continue;
      if (!isTreeVisible(node, includeOwnHidden)) continue;

      var target = node;
      var cur = node;
      var foundWithBtn = false;
      for (var d = 0; d < 4 && cur && cur !== document.body && cur !== document.documentElement; d++) {
        if (cur.closest && cur.closest(EXCL_SEL)) break;
        if (isInsideQuizModal(cur)) break;
        if (cur.querySelector && cur.querySelector("input,textarea,select,.v12-qswap-bar,canvas,#game-canvas")) break;
        var ctxt = String(cur.textContent || "").replace(/\s+/g, " ").trim();
        if (ctxt.length <= 220 && TARGET_RE.test(ctxt)) {
          var btns = cur.querySelectorAll ? cur.querySelectorAll("button") : [];
          if (btns.length >= 1 && btns.length <= 4) {
            if (!foundWithBtn) {
              target = cur;
              foundWithBtn = true;
              if (hasCloseBtn(cur)) break;
            } else if (!hasCloseBtn(target) && hasCloseBtn(cur)) {
              target = cur;
              break;
            }
          }
        }
        cur = cur.parentElement;
      }
      if (!isTreeVisible(target, includeOwnHidden)) continue;

      var dup = false;
      for (var j = 0; j < out.length; j++) {
        if (out[j] === target) { dup = true; break; }
        if (isInside(target, out[j])) {
          if (shouldPreferInner(target, out[j])) out[j] = target;
          dup = true;
          break;
        }
        if (isInside(out[j], target)) {
          if (!shouldPreferInner(out[j], target)) out[j] = target;
          dup = true;
          break;
        }
      }
      if (!dup) out.push(target);
    }
    return out;
  }

  function setAttrIfDiff(el, k, v) {
    if (!el || !el.setAttribute) return false;
    if (el.getAttribute && el.getAttribute(k) === v) return false;
    el.setAttribute(k, v);
    return true;
  }

  function removeAttrIfHas(el, k) {
    if (!el || !el.removeAttribute) return false;
    if (el.getAttribute && el.getAttribute(k) === null) return false;
    el.removeAttribute(k);
    return true;
  }

  function recordDismissed(el) {
    var txt = String((el && el.textContent) || "").replace(/\s+/g, " ").trim();
    for (var i = 0; i < dismissedRecs.length; i++) {
      if (dismissedRecs[i].el === el) {
        dismissedRecs[i].text = txt;
        dismissedRecs[i].dismissedAt = Date.now();
        return;
      }
    }
    dismissedRecs.push({ el: el, text: txt, dismissedAt: Date.now() });
  }

  function clearDismissedFor(el) {
    removeAttrIfHas(el, "data-v14-bfx-dismissed");
    for (var i = dismissedRecs.length - 1; i >= 0; i--) {
      if (dismissedRecs[i].el === el) dismissedRecs.splice(i, 1);
    }
  }

  function pruneDismissed() {
    for (var i = dismissedRecs.length - 1; i >= 0; i--) {
      var rec = dismissedRecs[i];
      if (!rec.el || !rec.el.parentNode) {
        dismissedRecs.splice(i, 1);
        continue;
      }
      var curTxt = String(rec.el.textContent || "").replace(/\s+/g, " ").trim();
      if (curTxt && rec.text && curTxt !== rec.text) {
        removeAttrIfHas(rec.el, "data-v14-bfx-dismissed");
        dismissedRecs.splice(i, 1);
        continue;
      }
      if (isTreeHostHidden(rec.el)) {
        removeAttrIfHas(rec.el, "data-v14-bfx-dismissed");
        dismissedRecs.splice(i, 1);
      }
    }
  }

  function dismissOne(el) {
    if (!el || el.nodeType !== 1 || isTreeHostHidden(el)) return false;
    setAttrIfDiff(el, "data-v14-bfx-banner", "1");
    var clicked = false;
    try {
      var btns = el.querySelectorAll ? el.querySelectorAll("button") : [];
      for (var i = 0; i < btns.length; i++) {
        var bt = String(btns[i].textContent || "").replace(/\s+/g, "").trim();
        if (CLOSE_BTN_RE.test(bt) && typeof btns[i].click === "function") {
          btns[i].click();
          clicked = true;
          break;
        }
      }
    } catch (_) { void _; }

    var tid = setTimeout(function () {
      if (!el || !el.parentNode || !isBattleNow()) return;
      if (!isTreeHostHidden(el)) {
        var prev = isUpdating;
        isUpdating = true;
        try {
          setAttrIfDiff(el, "data-v14-bfx-dismissed", "1");
          recordDismissed(el);
        } finally {
          isUpdating = prev;
        }
      }
    }, 60);
    if (tid && tid.unref) tid.unref();
    return clicked;
  }

  function dismissBannersForBattle() {
    var list = findMiningBanners(true);
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute && list[i].getAttribute("data-v14-bfx-dismissed") === "1") continue;
      dismissOne(list[i]);
      count++;
    }
    return count;
  }

  function sync() {
    if (isUpdating || !document.body) return { inBattle: prevInBattle, banners: 0, dismissed: 0 };
    isUpdating = true;
    var dismissed = 0;
    var banners = [];
    try {
      injectStyle();
      pruneDismissed();
      var nowBattle = isBattleNow();

      if (document.body.classList) {
        if (nowBattle) {
          if (!document.body.classList.contains("v14-bfx-battle-now")) {
            document.body.classList.add("v14-bfx-battle-now");
          }
        } else if (document.body.classList.contains("v14-bfx-battle-now")) {
          document.body.classList.remove("v14-bfx-battle-now");
        }
      }

      banners = findMiningBanners(nowBattle);
      for (var i = 0; i < banners.length; i++) {
        var el = banners[i];
        setAttrIfDiff(el, "data-v14-bfx-banner", "1");
        setAttrIfDiff(el, "data-v14-bfx-static", "1");
      }

      if (nowBattle && (!prevInBattle || banners.length > 0)) {
        dismissed = dismissBannersForBattle();
      }
      prevInBattle = nowBattle;
      return { inBattle: nowBattle, banners: banners.length, dismissed: dismissed };
    } finally {
      isUpdating = false;
    }
  }

  function schedSync(ms) {
    if (isUpdating || scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      sync();
    }, typeof ms === "number" ? ms : 30);
    if (scanTimer && scanTimer.unref) scanTimer.unref();
  }

  function handleExternalReopen(muts) {
    if (isUpdating || isBattleNow() || dismissedRecs.length === 0) return;
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (!m || m.type !== "attributes") continue;
      if (m.attributeName && m.attributeName.indexOf("data-v14-") === 0) continue;
      var t = m.target;
      for (var j = dismissedRecs.length - 1; j >= 0; j--) {
        var rec = dismissedRecs[j];
        if ((rec.el === t || isInside(rec.el, t)) && !isTreeHostHidden(rec.el) && (Date.now() - rec.dismissedAt) >= 200) {
          clearDismissedFor(rec.el);
        }
      }
    }
  }

  function init() {
    injectStyle();
    sync();
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function (muts) {
        if (isUpdating) return;
        handleExternalReopen(muts);
        schedSync(30);
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden", "aria-hidden"]
      });
    }
  }

  SL.V14BannerFX = {
    _ver: 8,
    sync: sync,
    isBattleNow: isBattleNow,
    dismissBannersForBattle: dismissBannersForBattle,
    clearDismissed: clearDismissedFor
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_BANNER_FX_END */

/* === V15_MINING_POPUP_NO_EXTRA_BGM === */
(function(){
  if(typeof window==="undefined"||typeof document==="undefined")return;
  var SL=(window.SL=window.SL||{});
  if(SL._v15MiningNoBgmInstalled)return;
  SL._v15MiningNoBgmInstalled=true;
  var MINING_RE = (window.SL && window.SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
  function isMiningPopupVisible(){
    try{
      var nodes=document.querySelectorAll("div,section,aside,dialog,[role=dialog]");
      for(var i=0;i<nodes.length;i++){
        var el=nodes[i];
        if(!el||el===document.body||el===document.documentElement)continue;
        if(el.getAttribute&&el.getAttribute("data-v14-m10s-hidden")==="1")continue;
        var tx=String(el.textContent||"").replace(/\s+/g," ").trim();
        var _exRe=(window.SL&&window.SL.EXPLORE_BANNER_RE)||/(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
        var _byAttr=!!(el.getAttribute&&(el.getAttribute("data-sl-explore-banner")==="1"||el.getAttribute("data-sl-explore-quiz")==="1"));
        if(!_byAttr&&(!tx||tx.length>8000||!_exRe.test(tx)))continue;
        if(el.id==="battle-overlay"||el.id==="menu-overlay"||(el.querySelector&&el.querySelector("#game-canvas")))continue;
        var cs=window.getComputedStyle?window.getComputedStyle(el):null;
        if(cs&&(cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity||"1")<=0.01))continue;
        var r=el.getBoundingClientRect?el.getBoundingClientRect():null;
        if(r&&r.width>20&&r.height>20)return true;
      }
    }catch (_) { void _; }
    return false;
  }
  SL.EXPLORE_BANNER_RE=/(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
  SL._isMiningPopupActive=isMiningPopupVisible;
})();
