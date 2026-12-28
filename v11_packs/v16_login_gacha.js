/* V16_LOGIN_GACHA_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16LoginGacha && SL.V16LoginGacha._ver === 1) return;

  var STORE_KEY = "sl_v16_login_gacha_v1";
  var STYLE_ID = "v16-lg-style";
  var LOGIN_MODAL_ID = "v16-login-modal";
  var GACHA_MODAL_ID = "v16-gacha-modal";

  // ガチャ排出カタログ（全36種：★6=6種, ★5=10種, ★4=10種, ★3=10種）
  // kind: "resident" | "furniture" | "outfit" | "item"
  var GACHA_POOL = [
    // ★6 ダイヤ虹（超レア 6%）
    { id: "g6_luna", rarity: 6, kind: "resident", targetId: "luna", icon: "🦄", name: "ゆめかわユニコーン・ルナ", desc: "島に特別なユニコーン住民『ルナ』を招待できる！" },
    { id: "g6_stella", rarity: 6, kind: "resident", targetId: "stella", icon: "🦊", name: "星よみキツネ・ステラ", desc: "星空カフェが大好きな『ステラ』を島に招待！" },
    { id: "g6_castle_fountain", rarity: 6, kind: "furniture", targetId: "f_crystal_fountain", icon: "⛲", name: "クリスタル星の噴水", desc: "虹色にきらめく憧れの大型噴水オブジェ。" },
    { id: "g6_canopy_bed", rarity: 6, kind: "furniture", targetId: "r_princess_bed", icon: "🛏️", name: "星空の天蓋ベッド", desc: "マイハウスが一気に夢のお城になる天蓋ベッド。" },
    { id: "g6_tiara_dress", rarity: 6, kind: "outfit", targetId: "o_star_princess", icon: "👑", name: "スタープリンセスドレス", desc: "きらめく星のティアラ付きプリンセスコーデ。" },
    { id: "g6_rainbow_arch", rarity: 6, kind: "furniture", targetId: "f_rainbow_arch", icon: "🌈", name: "にじいろ花のアーチ", desc: "くぐると幸せになれる伝説の虹アーチ。" },

    // ★5 ダイヤ（レア 16%）
    { id: "g5_berry", rarity: 5, kind: "resident", targetId: "berry", icon: "🐿️", name: "パティシエリス・ベリー", desc: "マカロン作りが得意な『ベリー』を島に招待！" },
    { id: "g5_latte", rarity: 5, kind: "resident", targetId: "latte", icon: "🦙", name: "ふわもこアルパカ・ラテ", desc: "おしゃれ雑貨好きの『ラテ』を島に招待！" },
    { id: "g5_sora", rarity: 5, kind: "resident", targetId: "sora", icon: "🐧", name: "星つりペンギン・ソラ", desc: "釣り名人の『ソラ』を島に招待！" },
    { id: "g5_macaron_cafe", rarity: 5, kind: "furniture", targetId: "f_macaron_cafe", icon: "🧁", name: "マカロンカフェ屋台", desc: "島のみんなが集まる甘い香りのカフェ。" },
    { id: "g5_grand_piano", rarity: 5, kind: "furniture", targetId: "r_white_piano", icon: "🎹", name: "ホワイトグランドピアノ", desc: "マイハウスに置ける優雅な白いピアノ。" },
    { id: "g5_ferris", rarity: 5, kind: "furniture", targetId: "f_mini_carousel", icon: "🎠", name: "星空メリーゴーランド", desc: "ゆめかわ遊園地が作れるきらきらオブジェ。" },
    { id: "g5_dresser", rarity: 5, kind: "furniture", targetId: "r_ribbon_dresser", icon: "🪞", name: "リボンドレッサー", desc: "毎朝のおしゃれが楽しくなるピンクの鏡台。" },
    { id: "g5_pastel_dress", rarity: 5, kind: "outfit", targetId: "o_pastel_onepiece", icon: "👗", name: "パステルリボンワンピ", desc: "春風みたいにふんわり可愛いワンピース。" },
    { id: "g5_beret", rarity: 5, kind: "outfit", targetId: "o_artist_beret", icon: "🎨", name: "ほしぞらベレーコーデ", desc: "カフェ巡りにぴったりのベレー帽＆コーデ。" },
    { id: "g5_cat_ear", rarity: 5, kind: "outfit", targetId: "o_cat_hoodie", icon: "🐱", name: "ねこみみパステルパーカー", desc: "ゆるかわ大人気のねこみみパーカーコーデ。" },

    // ★4 金タマゴ（33%）
    { id: "g4_mint", rarity: 4, kind: "resident", targetId: "mint", icon: "🦉", name: "図書委員フクロウ・ミント", desc: "本と紅茶が好きな『ミント』を島に招待！" },
    { id: "g4_sakura_tree", rarity: 4, kind: "furniture", targetId: "f_sakura_tree", icon: "🌸", name: "しだれ夜桜の木", desc: "花びらが舞うおしゃれな桜の木。" },
    { id: "g4_gazebo", rarity: 4, kind: "furniture", targetId: "f_tea_table", icon: "🫖", name: "アフタヌーンティーセット", desc: "住民とお茶会ができるガーデンテーブル。" },
    { id: "g4_plush_bear", rarity: 4, kind: "furniture", targetId: "r_bear_plush", icon: "🧸", name: "おおきなくまぬいぐるみ", desc: "マイハウスに飾れるふわもこぬいぐるみ。" },
    { id: "g4_star_lamp", rarity: 4, kind: "furniture", targetId: "f_star_lamp", icon: "🏮", name: "ほしあかりランタン", desc: "夜の島をロマンチックに照らすランタン。" },
    { id: "g4_bookshelf", rarity: 4, kind: "furniture", targetId: "r_pastel_shelf", icon: "📚", name: "パステル絵本棚", desc: "お気に入りの本や小物を並べる本棚。" },
    { id: "g4_flower_crown", rarity: 4, kind: "outfit", targetId: "o_flower_crown", icon: "💐", name: "花かんむりナチュラルコーデ", desc: "お花畑にぴったりのナチュラル衣装。" },
    { id: "g4_sailor", rarity: 4, kind: "outfit", targetId: "o_marine_sailor", icon: "⚓", name: "マリンセーラーコーデ", desc: "海辺の散歩に映えるさわやかセーラー。" },
    { id: "g4_sweets_box", rarity: 4, kind: "item", targetId: "sweets_3", icon: "🍰", name: "特選スイーツギフト×3", desc: "どうぶつ住民が大喜びするプレゼント用ケーキ。" },
    { id: "g4_rare_seed", rarity: 4, kind: "item", targetId: "rare_seed_2", icon: "🌷", name: "レア花のタネ×2", desc: "島に植えると特別な色の花が咲きやすいタネ。" },

    // ★3 銀タマゴ（45%）
    { id: "g3_tulip_pink", rarity: 3, kind: "furniture", targetId: "f_pink_tulip", icon: "🌷", name: "ピンクチューリップ", desc: "島を明るく彩るかわいいチューリップ。" },
    { id: "g3_sunflower", rarity: 3, kind: "furniture", targetId: "f_sunflower", icon: "🌻", name: "おひさまヒマワリ", desc: "元気がわいてくる太陽の花。" },
    { id: "g3_bench", rarity: 3, kind: "furniture", targetId: "f_white_bench", icon: "🪑", name: "白いガーデンベンチ", desc: "お花見や休憩にぴったりのベンチ。" },
    { id: "g3_cushion", rarity: 3, kind: "furniture", targetId: "r_heart_cushion", icon: "💖", name: "ハートクッション", desc: "お部屋に置くと可愛いピンクのクッション。" },
    { id: "g3_plant", rarity: 3, kind: "furniture", targetId: "r_potted_plant", icon: "🪴", name: "観葉植物ポット", desc: "癒やしのグリーンをお部屋にプラス。" },
    { id: "g3_ribbon", rarity: 3, kind: "outfit", targetId: "o_pink_ribbon", icon: "🎀", name: "おおきめピンクリボン", desc: "どんなコーデにも合う定番リボン。" },
    { id: "g3_wood_pack", rarity: 3, kind: "item", targetId: "mat_pack", icon: "🪵", name: "DIY素材おまとめパック", desc: "もくざい×4・はなびら×4・ほしの粉×3。" },
    { id: "g3_sweets_1", rarity: 3, kind: "item", targetId: "sweets_1", icon: "🧁", name: "カップケーキ×2", desc: "住民との仲良し度がぐんと上がるお菓子。" },
    { id: "g3_herb", rarity: 3, kind: "item", targetId: "rpg_heal", icon: "🍀", name: "星のお守り＆スター+35pt", desc: "RPG本編でも役立つ癒やし＆スターポイント。" },
    { id: "g3_star_rug", rarity: 3, kind: "furniture", targetId: "r_star_rug", icon: "⭐", name: "ほしぞらラグマット", desc: "お部屋の中央に敷きたい星柄マット。" }
  ];

  function todayStr(offsetDays) {
    var d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function defaultData() {
    return {
      gems: 15,            // 💎 星のかけら（初回お試し3回分プレゼント）
      diaTickets: 0,       // 🌈 ★5以上確定ダイヤチケット
      streak: 0,           // 連続ログイン日数
      bestStreak: 0,
      totalDays: 0,        // 累計ログイン日数
      lastLoginDate: "",
      pityCount: 0,        // 天井カウント（15で★6確定）
      totalPulls: 0,
      owned: {},           // { gachaId: count }
      pointRemainder: 0,   // ポイント→星のかけら変換端数
      claimedMilestones: {} // 累計ログイン報酬受取済み
    };
  }

  var data = defaultData();

  function loadData() {
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORE_KEY) : null;
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") {
          data = Object.assign(defaultData(), p);
          data.owned = Object.assign({}, p.owned || {});
          data.claimedMilestones = Object.assign({}, p.claimedMilestones || {});
        }
      }
    } catch (_) { void _; }
    return data;
  }

  function saveData() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_) { void _; }
    syncBadges();
    var bo = document.getElementById("battle-overlay");
    if (bo && typeof MutationObserver === "function" && !bo._v16GachaBattleObs) {
      bo._v16GachaBattleObs = true;
      new MutationObserver(syncBattleGuard).observe(bo, { attributes: true, attributeFilter: ["class", "style"] });
    }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function playGachaSound(rarity) {
    try {
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return;
      var ac = (typeof SL._getSharedAudioCtx === "function") ? SL._getSharedAudioCtx() : null;
      if (!ac) {
        if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE(rarity >= 5 ? "fanfare" : "spark");
        return;
      }
      var t0 = ac.currentTime + 0.02;
      var notes = rarity >= 6
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        : (rarity === 5 ? [523.25, 659.25, 783.99, 1046.5] : (rarity === 4 ? [440, 554.37, 659.25] : [392, 523.25]));
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = rarity >= 5 ? "triangle" : "sine";
        o.frequency.setValueAtTime(notes[i], t0 + i * 0.075);
        g.gain.setValueAtTime(0.0001, t0 + i * 0.075);
        g.gain.linearRampToValueAtTime(0.18, t0 + i * 0.075 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + i * 0.075 + 0.24);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + i * 0.075); o.stop(t0 + i * 0.075 + 0.26);
      }
    } catch (_) { void _; }
  }

  function addParkPts(pts) {
    try {
      if (SL.V14StudyPark && typeof SL.V14StudyPark.addPoints === "function" && pts > 0) {
        SL.V14StudyPark.addPoints(pts, { fromGacha: true, noGemHook: true });
      }
    } catch (_) { void _; }
  }

  function grantToIsland(kind, targetId, amount) {
    try {
      if (SL.V16Island && typeof SL.V16Island.grantReward === "function") {
        SL.V16Island.grantReward(kind, targetId, amount || 1);
      } else {
        // 島モジュール読み込み前でも受け取れるよう保留キューへ積む
        SL._v16PendingIslandRewards = SL._v16PendingIslandRewards || [];
        SL._v16PendingIslandRewards.push({ kind: kind, targetId: targetId, amount: amount || 1 });
      }
    } catch (_) { void _; }
  }

  function addGems(n, silent) {
    var add = Math.max(0, Math.floor(Number(n) || 0));
    if (!add) return 0;
    data.gems += add;
    saveData();
    if (!silent) {
      try { if (SL.UI && SL.UI.showToast) SL.UI.showToast("💎 星のかけら ＋" + add + " 獲得！（合計 " + data.gems + "）"); } catch (_) { void _; }
    }
    return add;
  }

  // 連続ログイン日数の段階ティア（連続数が一定ラインを超えるごとにボーナスの種類が変化！）
  function getStreakRewardTier(streak) {
    if (streak >= 30) {
      return {
        tier: 5,
        badge: "🌈 30日以上連続・マスターティア",
        title: "★5以上確定ダイヤガチャチケット ＋ 💎星のかけら×10",
        color: "#f472b6",
        apply: function () {
          data.diaTickets += 1;
          data.gems += 10;
          grantToIsland("item", "sweets_3", 1);
          return ["🌈 ★5以上確定ダイヤチケット ×1", "💎 星のかけら ×10", "🍰 特選スイーツ ×3"];
        }
      };
    }
    if (streak >= 14) {
      return {
        tier: 4,
        badge: "👑 14〜29日連続・プレミアムティア",
        title: "限定おしゃれ家具/衣装 ＋ 💎星のかけら×6",
        color: "#c084fc",
        apply: function () {
          data.gems += 6;
          var specials = GACHA_POOL.filter(function (g) { return (g.kind === "furniture" || g.kind === "outfit") && g.rarity >= 4 && !data.owned[g.id]; });
          var pick = specials.length ? specials[Math.floor(Math.random() * specials.length)] : GACHA_POOL[14];
          data.owned[pick.id] = (data.owned[pick.id] || 0) + 1;
          grantToIsland(pick.kind, pick.targetId, 1);
          return ["🎁 限定ギフト：" + pick.icon + " " + pick.name, "💎 星のかけら ×6"];
        }
      };
    }
    if (streak >= 7) {
      return {
        tier: 3,
        badge: "🌷 7〜13日連続・フラワー＆スイーツティア",
        title: "💎星のかけら×5 ＋ レア花のタネ×2 ＋ 住民スイーツ×2",
        color: "#38bdf8",
        apply: function () {
          data.gems += 5;
          grantToIsland("item", "rare_seed_2", 1);
          grantToIsland("item", "sweets_1", 1);
          return ["💎 星のかけら ×5", "🌷 レア花のタネ ×2", "🧁 住民スイーツ ×2"];
        }
      };
    }
    if (streak >= 3) {
      return {
        tier: 2,
        badge: "💎 3〜6日連続・星のかけら＆DIYティア",
        title: "💎星のかけら×3 ＋ DIY素材パック",
        color: "#fbbf24",
        apply: function () {
          data.gems += 3;
          grantToIsland("item", "mat_pack", 1);
          return ["💎 星のかけら ×3", "🪵 DIY素材セット（木×4・花びら×4・星の粉×3）"];
        }
      };
    }
    return {
      tier: 1,
      badge: "✨ 1〜2日連続・スタースタートティア",
      title: "✨スターポイント＋40pt ＋ 💎星のかけら×2",
      color: "#4ade80",
      apply: function () {
        addParkPts(40);
        data.gems += 2;
        return ["✨ スターポイント ＋40 pt", "💎 星のかけら ×2"];
      }
    };
  }

  // 累計ログイン節目ボーナス（連続が途切れても嬉しい設計）
  var TOTAL_MILESTONES = {
    3: { label: "累計3日記念：💎星のかけら×5", apply: function () { data.gems += 5; } },
    7: { label: "累計7日記念：🌈★5以上確定ダイヤチケット×1", apply: function () { data.diaTickets += 1; } },
    15: { label: "累計15日記念：💎星のかけら×10", apply: function () { data.gems += 10; } },
    30: { label: "累計30日記念：🌈★5以上確定ダイヤチケット×2", apply: function () { data.diaTickets += 2; } },
    50: { label: "累計50日記念：💎星のかけら×20", apply: function () { data.gems += 20; } },
    100: { label: "累計100日記念：🌈ダイヤチケット×3＆💎×25", apply: function () { data.diaTickets += 3; data.gems += 25; } }
  };

  function checkAndClaimDailyLogin(customTodayStr) {
    loadData();
    var today = customTodayStr || todayStr(0);
    if (data.lastLoginDate === today) {
      return { claimed: false, alreadyToday: true, data: data };
    }
    var yest;
    if (customTodayStr) {
      var dt = new Date(customTodayStr + "T00:00:00");
      dt.setDate(dt.getDate() - 1);
      yest = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
    } else {
      yest = todayStr(-1);
    }

    if (data.lastLoginDate === yest) data.streak = (data.streak || 0) + 1;
    else data.streak = 1;
    if (data.streak > (data.bestStreak || 0)) data.bestStreak = data.streak;
    data.totalDays = (data.totalDays || 0) + 1;
    data.lastLoginDate = today;

    var tierObj = getStreakRewardTier(data.streak);
    var rewardLines = tierObj.apply();
    var milestoneMsg = "";
    var ms = TOTAL_MILESTONES[data.totalDays];
    if (ms && !data.claimedMilestones[String(data.totalDays)]) {
      data.claimedMilestones[String(data.totalDays)] = true;
      ms.apply();
      milestoneMsg = ms.label;
    }
    saveData();
    return {
      claimed: true,
      streak: data.streak,
      totalDays: data.totalDays,
      tier: tierObj,
      rewardLines: rewardLines,
      milestoneMsg: milestoneMsg,
      data: data
    };
  }

  function pickOneFromPool(minRarity) {
    data.pityCount = (data.pityCount || 0) + 1;
    data.totalPulls = (data.totalPulls || 0) + 1;
    var r = 3;
    if (data.pityCount >= 15) {
      r = 6;
      data.pityCount = 0;
    } else {
      var rnd = Math.random() * 100;
      if (minRarity >= 5) {
        r = rnd < 28 ? 6 : 5;
      } else {
        if (rnd < 6) r = 6;
        else if (rnd < 22) r = 5;
        else if (rnd < 55) r = 4;
        else r = 3;
      }
      if (r === 6) data.pityCount = 0;
    }
    var cands = GACHA_POOL.filter(function (x) { return x.rarity === r; });
    // 未所持を少し出やすくする優しさ補正（65%の確率で未所持優先）
    var unowned = cands.filter(function (x) { return !data.owned[x.id]; });
    var list = (unowned.length && Math.random() < 0.65) ? unowned : cands;
    var item = list[Math.floor(Math.random() * list.length)] || GACHA_POOL[0];
    var isNew = !data.owned[item.id];
    data.owned[item.id] = (data.owned[item.id] || 0) + 1;

    var dupeBonus = "";
    if (isNew || item.kind === "item") {
      grantToIsland(item.kind, item.targetId, 1);
      if (item.targetId === "rpg_heal") addParkPts(35);
    } else {
      // 被り自動還元（無駄ゼロ）
      var ptBack = item.rarity >= 6 ? 300 : (item.rarity === 5 ? 150 : (item.rarity === 4 ? 60 : 25));
      addParkPts(ptBack);
      grantToIsland("item", "mat_pack", 1);
      if (item.rarity >= 6) { data.gems += 2; dupeBonus = "被り還元：＋" + ptBack + "pt＆DIY素材＆💎2！"; }
      else dupeBonus = "被り還元：＋" + ptBack + "pt＆DIY素材！";
    }
    return { item: item, isNew: isNew, dupeBonus: dupeBonus };
  }

  function isInBattle() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    } catch (_) { void _; }
    if (typeof document !== "undefined") {
      var bo = document.getElementById("battle-overlay");
      if (bo && bo.classList && bo.classList.contains("open")) return true;
    }
    return false;
  }

  function notifyBattleBlocked() {
    var msg = "⚔️ 戦闘中はガチャを利用できません。戦闘終了後にご利用ください！";
    try { if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE("cancel"); } catch (_) { void _; }
    try { if (SL.UI && SL.UI.showToast) SL.UI.showToast(msg); } catch (_) { void _; }
    return msg;
  }

  function playCapsuleSE(kind, rarity) {
    try {
      if (SL.Audio && typeof SL.Audio.isEnabled === "function" && !SL.Audio.isEnabled()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = SL._sharedAudioCtx || (SL._sharedAudioCtx = new AC());
      if (ac.state === "suspended" && ac.resume) ac.resume();
      var t0 = ac.currentTime + 0.01;
      var beep = function (freq, startOff, dur, type, vol) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type || "triangle";
        o.frequency.setValueAtTime(freq, t0 + startOff);
        g.gain.setValueAtTime(0.0001, t0 + startOff);
        g.gain.linearRampToValueAtTime(vol || 0.14, t0 + startOff + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + startOff + dur);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + startOff); o.stop(t0 + startOff + dur + 0.02);
      };
      if (kind === "crank") {
        beep(260, 0.00, 0.06, "square", 0.07);
        beep(340, 0.09, 0.06, "square", 0.07);
        beep(440, 0.18, 0.08, "triangle", 0.10);
      } else if (kind === "drop") {
        beep(520, 0.00, 0.08, "sine", 0.12);
        beep(390, 0.09, 0.10, "sine", 0.13);
        beep(460, 0.20, 0.09, "triangle", 0.10);
      } else if (kind === "upgrade") {
        [523, 659, 784, 1046, 1318].forEach(function (fr, idx) { beep(fr, idx * 0.055, 0.22, "triangle", 0.14); });
      } else if (kind === "open") {
        var r = rarity || 3;
        if (r >= 6) {
          [523, 659, 784, 1046, 1318, 1568, 2093].forEach(function (fr, idx) { beep(fr, idx * 0.05, 0.35, "triangle", 0.16); });
        } else if (r === 5) {
          [587, 740, 880, 1175, 1480].forEach(function (fr, idx) { beep(fr, idx * 0.055, 0.28, "triangle", 0.15); });
        } else if (r === 4) {
          [523, 659, 784, 1046].forEach(function (fr, idx) { beep(fr, idx * 0.06, 0.22, "triangle", 0.14); });
        } else {
          beep(523, 0.00, 0.14, "sine", 0.12);
          beep(659, 0.07, 0.18, "sine", 0.13);
        }
      }
    } catch (_) { void _; }
  }

  function pullGacha(mode) {
    if (isInBattle()) return { ok: false, blockedByBattle: true, msg: notifyBattleBlocked() };
    loadData();
    var results = [];
    if (mode === "ticket") {
      if ((data.diaTickets || 0) < 1) return { ok: false, msg: "🌈 ダイヤガチャチケットがありません（連続・累計ログインで獲得！）" };
      data.diaTickets -= 1;
      results.push(pickOneFromPool(5));
    } else if (mode === "multi5") {
      if ((data.gems || 0) < 25) return { ok: false, msg: "💎 星のかけらが25個必要です（現在 " + data.gems + "個）" };
      data.gems -= 25;
      for (var i = 0; i < 4; i++) results.push(pickOneFromPool(3));
      results.push(pickOneFromPool(5)); // 5枠目は★5以上確定！
    } else {
      if ((data.gems || 0) < 5) return { ok: false, msg: "💎 星のかけらが5個必要です（現在 " + data.gems + "個）" };
      data.gems -= 5;
      results.push(pickOneFromPool(3));
    }
    saveData();
    var maxR = results.reduce(function (m, x) { return Math.max(m, x.item.rarity); }, 3);
    playGachaSound(maxR);
    return { ok: true, results: results, maxRarity: maxR };
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".v16-lg-ov{position:fixed;inset:0;z-index:2147482600;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(4px);}" +
      ".v16-lg-box{width:min(760px,96vw);max-height:92vh;overflow-y:auto;border-radius:18px;border:2px solid #f472b6;background:linear-gradient(160deg,#1e1b4b,#0f172a 55%,#31103f);color:#f8fafc;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.65);font-family:system-ui,-apple-system,sans-serif;}" +
      ".v16-lg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid rgba(244,114,182,.35);padding-bottom:10px;margin-bottom:12px;}" +
      ".v16-lg-btn{padding:9px 14px;border-radius:11px;border:1px solid #f9a8d4;background:linear-gradient(135deg,#ec4899,#a855f7);color:#fff;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 4px 12px rgba(236,72,153,.35);}" +
      ".v16-lg-btn:hover{filter:brightness(1.1);transform:translateY(-1px);}" +
      ".v16-lg-btn.gold{border-color:#fde047;background:linear-gradient(135deg,#f59e0b,#ea580c);}" +
      ".v16-lg-btn.dia{border-color:#67e8f9;background:linear-gradient(135deg,#06b6d4,#6366f1,#ec4899);}" +
      ".v16-lg-btn.sec{border-color:#64748b;background:#334155;box-shadow:none;}" +
      ".v16-lg-pill{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;background:rgba(15,23,42,.78);border:1px solid rgba(244,114,182,.5);font-size:12px;font-weight:700;color:#fef08a;}" +
      ".v16-egg{display:inline-flex;align-items:center;justify-content:center;width:54px;height:66px;border-radius:50% 50% 45% 45%;font-size:26px;font-weight:900;box-shadow:0 6px 18px rgba(0,0,0,.45);animation:v16EggPop .45s ease;}" +
      ".v16-egg.r3{background:radial-gradient(circle at 35% 30%,#f8fafc,#94a3b8);border:2px solid #cbd5e1;}" +
      ".v16-egg.r4{background:radial-gradient(circle at 35% 30%,#fef08a,#d97706);border:2px solid #fde047;}" +
      ".v16-egg.r5{background:radial-gradient(circle at 35% 30%,#e0f2fe,#38bdf8,#a855f7);border:2px solid #67e8f9;}" +
      ".v16-egg.r6{background:conic-gradient(from 0deg,#f472b6,#fde047,#34d399,#38bdf8,#c084fc,#f472b6);border:3px solid #fff;box-shadow:0 0 22px rgba(244,114,182,.85);}" +
      "@keyframes v16EggPop{0%{transform:scale(.4) rotate(-12deg);opacity:0;}60%{transform:scale(1.12) rotate(6deg);opacity:1;}100%{transform:scale(1) rotate(0);}}" +
      ".v16-lg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:10px;}" +
      ".v16-lg-card{border-radius:12px;padding:10px 8px;text-align:center;background:rgba(15,23,42,.75);border:2px solid #475569;}" +
      ".v16-lg-card.r4{border-color:#facc15;}.v16-lg-card.r5{border-color:#38bdf8;background:rgba(30,58,138,.45);}.v16-lg-card.r6{border-color:#f472b6;background:linear-gradient(145deg,rgba(157,23,77,.5),rgba(88,28,135,.55));}" +
      ".v16-tier-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;margin:10px 0;}" +
      ".v16-tier-chip{padding:8px;border-radius:10px;border:1px solid rgba(148,163,184,.35);background:rgba(15,23,42,.65);font-size:11.5px;}" +
      ".v16-tier-chip.active{border:2px solid #fde047;background:rgba(131,24,67,.55);}" +
      "#btn-top-gacha.v16-battle-locked{opacity:.42!important;filter:grayscale(.65)!important;cursor:not-allowed!important;}" +
      ".v16-cap-stage{position:relative;overflow:hidden;margin:10px 0;padding:18px 12px 16px;border-radius:16px;text-align:center;background:radial-gradient(circle at 50% 35%,rgba(56,189,248,.22),rgba(15,23,42,.92) 72%);border:2px solid #f472b6;min-height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;}" +
      ".v16-cap-stage.r4{background:radial-gradient(circle at 50% 40%,rgba(250,204,21,.34),rgba(120,53,15,.45) 45%,rgba(15,23,42,.95) 78%);border-color:#fde047;box-shadow:inset 0 0 38px rgba(250,204,21,.25);}" +
      ".v16-cap-stage.r5{background:radial-gradient(circle at 50% 40%,rgba(56,189,248,.42),rgba(139,92,246,.38) 46%,rgba(15,23,42,.95) 78%);border-color:#67e8f9;box-shadow:inset 0 0 46px rgba(56,189,248,.32);}" +
      ".v16-cap-stage.r6{background:radial-gradient(circle at 50% 40%,rgba(244,114,182,.45),rgba(250,204,21,.30) 32%,rgba(56,189,248,.34) 56%,rgba(15,23,42,.96) 82%);border-color:#fff;box-shadow:0 0 28px rgba(244,114,182,.65),inset 0 0 56px rgba(254,240,138,.35);}" +
      ".v16-machine{position:relative;width:136px;height:112px;border-radius:18px 18px 12px 12px;background:linear-gradient(180deg,#ec4899,#9333ea 58%,#3b0764);border:3px solid #fbcfe8;box-shadow:0 8px 20px rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px;}" +
      ".v16-machine-dome{width:96px;height:44px;border-radius:48px 48px 12px 12px;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.78),rgba(186,230,253,.32) 60%,rgba(15,23,42,.35));border:2px solid rgba(255,255,255,.65);display:flex;align-items:center;justify-content:center;gap:4px;font-size:15px;}" +
      ".v16-machine-knob{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fef08a,#d97706);border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:900;color:#78350f;box-shadow:0 2px 8px rgba(0,0,0,.4);}" +
      ".v16-machine.cranking .v16-machine-knob{animation:v16KnobSpin .55s ease-in-out 2;}" +
      ".v16-machine.cranking{animation:v16MachShake .28s ease-in-out 3;}" +
      ".v16-cap-row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:14px;min-height:142px;position:relative;z-index:2;}" +
      ".v16-cap-wrap{position:relative;width:112px;min-height:136px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;}" +
      ".v16-cap-aura{position:absolute;inset:-10px;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .35s;}" +
      ".v16-cap-wrap.r4 .v16-cap-aura{opacity:.9;background:radial-gradient(circle,rgba(250,204,21,.58),transparent 68%);animation:v16AuraPulse 1.1s ease-in-out infinite;}" +
      ".v16-cap-wrap.r5 .v16-cap-aura{opacity:.95;background:conic-gradient(from 0deg,rgba(56,189,248,.65),rgba(192,132,252,.65),rgba(103,232,249,.65),rgba(56,189,248,.65));filter:blur(8px);animation:v16AuraSpin 2.4s linear infinite;}" +
      ".v16-cap-wrap.r6 .v16-cap-aura{opacity:1;background:conic-gradient(from 0deg,#f472b6,#fde047,#34d399,#38bdf8,#c084fc,#f472b6);filter:blur(9px);animation:v16AuraSpin 1.6s linear infinite;}" +
      ".v16-capsule{position:relative;width:82px;height:82px;border-radius:50%;animation:v16CapDrop .75s cubic-bezier(.22,1.28,.45,1) both;}" +
      ".v16-cap-top{position:absolute;left:0;right:0;top:0;height:50%;border-radius:82px 82px 0 0;border:2.5px solid rgba(255,255,255,.85);border-bottom:none;transform-origin:15% 100%;transition:transform .48s cubic-bezier(.2,1.35,.4,1),opacity .45s;overflow:hidden;}" +
      ".v16-cap-top::after{content:'';position:absolute;top:7px;left:13px;width:24px;height:12px;border-radius:50%;background:rgba(255,255,255,.55);transform:rotate(-22deg);}" +
      ".v16-cap-bot{position:absolute;left:0;right:0;bottom:0;height:50%;border-radius:0 0 82px 82px;background:radial-gradient(circle at 65% 75%,#ffffff,#cbd5e1);border:2.5px solid rgba(255,255,255,.85);border-top:none;transition:transform .48s ease,opacity .45s;}" +
      ".v16-cap-band{position:absolute;left:-2px;right:-2px;top:calc(50% - 4px);height:8px;background:linear-gradient(90deg,#94a3b8,#f8fafc,#64748b);border-radius:4px;z-index:2;transition:opacity .35s,transform .35s;}" +
      ".v16-cap-band::after{content:'';position:absolute;left:50%;top:50%;width:16px;height:16px;transform:translate(-50%,-50%);border-radius:50%;background:#fff;border:3px solid #475569;box-shadow:0 0 6px rgba(255,255,255,.8);}" +
      ".v16-cap-wrap.r3 .v16-cap-top{background:linear-gradient(135deg,#e2e8f0,#60a5fa 60%,#3b82f6);}" +
      ".v16-cap-wrap.r4 .v16-cap-top{background:linear-gradient(135deg,#fef9c3,#facc15 48%,#b45309);box-shadow:0 0 18px rgba(250,204,21,.75);}" +
      ".v16-cap-wrap.r4 .v16-cap-band{background:linear-gradient(90deg,#b45309,#fef08a,#b45309);}" +
      ".v16-cap-wrap.r5 .v16-cap-top{background:linear-gradient(135deg,#e0f2fe,#38bdf8 40%,#818cf8 75%,#a855f7);box-shadow:0 0 24px rgba(56,189,248,.9);}" +
      ".v16-cap-wrap.r5 .v16-cap-band{background:linear-gradient(90deg,#0284c7,#e0f2fe,#7c3aed);}" +
      ".v16-cap-wrap.r6 .v16-cap-top{background:conic-gradient(from 0deg,#f472b6,#fde047,#34d399,#38bdf8,#c084fc,#f472b6);box-shadow:0 0 32px rgba(244,114,182,.95);}" +
      ".v16-cap-wrap.r6 .v16-cap-band{background:linear-gradient(90deg,#f472b6,#fef08a,#38bdf8,#c084fc);}" +
      ".v16-cap-wrap.upgrading .v16-capsule{animation:v16UpgradeFlash .52s ease-in-out;}" +
      ".v16-cap-wrap.shaking .v16-capsule{animation:v16CapWobble .38s ease-in-out 2;}" +
      ".v16-cap-flash{position:absolute;inset:-8px;border-radius:50%;background:radial-gradient(circle,#fff 15%,rgba(254,240,138,.85) 48%,transparent 72%);opacity:0;pointer-events:none;z-index:4;}" +
      ".v16-cap-wrap.opening .v16-cap-flash{animation:v16BurstFlash .55s ease-out forwards;}" +
      ".v16-cap-wrap.opening .v16-cap-top,.v16-cap-wrap.opened .v16-cap-top{transform:translate(-14px,-34px) rotate(-52deg);opacity:0;}" +
      ".v16-cap-wrap.opening .v16-cap-bot,.v16-cap-wrap.opened .v16-cap-bot{transform:translateY(26px) scale(.86);opacity:0;}" +
      ".v16-cap-wrap.opening .v16-cap-band,.v16-cap-wrap.opened .v16-cap-band{opacity:0;transform:scale(1.35);}" +
      ".v16-cap-reveal{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transform:scale(.25) translateY(18px);transition:transform .46s cubic-bezier(.18,1.38,.36,1),opacity .35s;z-index:5;pointer-events:none;}" +
      ".v16-cap-wrap.opened .v16-cap-reveal{opacity:1;transform:scale(1) translateY(0);}" +
      ".v16-cap-rare-tag{font-size:10.5px;font-weight:900;padding:2px 8px;border-radius:999px;margin-top:6px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.35);color:#fef08a;}" +
      "@keyframes v16KnobSpin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}" +
      "@keyframes v16MachShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-4px) rotate(-2deg);}75%{transform:translateX(4px) rotate(2deg);}}" +
      "@keyframes v16CapDrop{0%{transform:translateY(-85px) scale(.45) rotate(-28deg);opacity:0;}55%{transform:translateY(8px) scale(1.06) rotate(8deg);opacity:1;}78%{transform:translateY(-10px) scale(.96) rotate(-4deg);}100%{transform:translateY(0) scale(1) rotate(0deg);opacity:1;}}" +
      "@keyframes v16CapWobble{0%,100%{transform:rotate(0deg);}25%{transform:rotate(-13deg) scale(1.04);}75%{transform:rotate(13deg) scale(1.04);}}" +
      "@keyframes v16UpgradeFlash{0%{transform:scale(1);filter:brightness(1);}50%{transform:scale(1.24);filter:brightness(2.3) drop-shadow(0 0 18px #fff);}100%{transform:scale(1);filter:brightness(1);}}" +
      "@keyframes v16BurstFlash{0%{opacity:0;transform:scale(.4);}35%{opacity:1;transform:scale(1.45);}100%{opacity:0;transform:scale(2.1);}}" +
      "@keyframes v16AuraPulse{0%,100%{transform:scale(.95);opacity:.65;}50%{transform:scale(1.14);opacity:1;}}" +
      "@keyframes v16AuraSpin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}";
    document.head.appendChild(st);
  }

  function closeModal(id) {
    if (typeof document === "undefined") return;
    var el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function openLoginModal(claimInfo) {
    if (typeof document === "undefined" || !document.body) return false;
    if (isInBattle()) { notifyBattleBlocked(); return false; }
    loadData();
    ensureStyles();
    closeModal(LOGIN_MODAL_ID);
    var res = claimInfo || checkAndClaimDailyLogin();
    var curTier = getStreakRewardTier(Math.max(1, data.streak || 1));

    var tiers = [
      { n: 1, rng: "1〜2日連続", desc: "✨スターpt＋💎×2" },
      { n: 2, rng: "3〜6日連続", desc: "💎×3＋DIY素材" },
      { n: 3, rng: "7〜13日連続", desc: "💎×5＋レア花＆スイーツ" },
      { n: 4, rng: "14〜29日連続", desc: "🎁限定家具/衣装＋💎×6" },
      { n: 5, rng: "30日〜連続", desc: "🌈★5確定チケ＋💎×10" }
    ];
    var ov = document.createElement("div");
    ov.id = LOGIN_MODAL_ID; ov.className = "v16-lg-ov";
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var box = mkDiv("v16-lg-box");
    var hd = mkDiv("v16-lg-head");
    var hdL = mkDiv(""); var hdS = document.createElement("strong"); hdS.style.cssText = "font-size:17px;color:#fef08a;"; hdS.textContent = "🎁 毎日＆連続ログインボーナス"; hdL.appendChild(hdS);
    var bCl = document.createElement("button"); bCl.type = "button"; bCl.id = "v16-lg-close"; bCl.className = "v16-lg-btn sec"; bCl.textContent = "✕ とじる";
    hd.appendChild(hdL); hd.appendChild(bCl); box.appendChild(hd);
    var pRow = mkDiv("", "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;");
    ["🔥 連続ログイン：" + (data.streak || 0) + "日", "📅 累計ログイン：" + (data.totalDays || 0) + "日", "💎 星のかけら：" + (data.gems || 0) + "個", "🌈 ダイヤチケ：" + (data.diaTickets || 0) + "枚"].forEach(function (pt) {
      var sp = document.createElement("span"); sp.className = "v16-lg-pill"; sp.textContent = pt; pRow.appendChild(sp);
    });
    box.appendChild(pRow);
    if (res && res.claimed) {
      var bn = mkDiv("", "background:linear-gradient(135deg,rgba(236,72,153,.28),rgba(56,189,248,.22));border:2px solid #fde047;border-radius:14px;padding:12px;margin-bottom:10px;text-align:center;");
      bn.appendChild(mkDiv("", "font-size:13px;font-weight:800;color:#f9a8d4;", res.tier.badge));
      bn.appendChild(mkDiv("", "font-size:18px;font-weight:900;color:#fef08a;margin:4px 0;", "🎉 本日のログインボーナス獲得！"));
      var rl = mkDiv("", "font-size:14px;font-weight:700;color:#fff;line-height:1.7;");
      res.rewardLines.forEach(function (ln, idx) { if (idx > 0) rl.appendChild(document.createElement("br")); rl.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(String(ln))); });
      bn.appendChild(rl);
      if (res.milestoneMsg) bn.appendChild(mkDiv("", "margin-top:6px;padding:5px 10px;display:inline-block;border-radius:999px;background:#831843;border:1px solid #f472b6;color:#fef08a;font-size:12px;font-weight:800;", "🏆 " + String(res.milestoneMsg)));
      box.appendChild(bn);
    } else {
      box.appendChild(mkDiv("", "background:rgba(30,41,59,.75);border:1px solid #475569;border-radius:12px;padding:10px;margin-bottom:10px;text-align:center;font-size:13px;color:#cbd5e1;", "本日のログインボーナスは受取済みです！明日また来て連続記録を伸ばそう✨"));
    }
    box.appendChild(mkDiv("", "font-size:12.5px;font-weight:800;color:#bae6fd;", "✨ 連続ログイン日数でボーナスの種類がパワーアップ！"));
    var tRow = mkDiv("v16-tier-row");
    tiers.forEach(function (t) {
      var tc = mkDiv("v16-tier-chip" + (curTier.tier === t.n ? " active" : ""));
      tc.appendChild(mkDiv("", "font-weight:800;color:#fde047;", t.rng));
      tc.appendChild(mkDiv("", "color:#e2e8f0;margin-top:2px;", t.desc));
      tRow.appendChild(tc);
    });
    box.appendChild(tRow);
    var fRow = mkDiv("", "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;");
    var bG = document.createElement("button"); bG.type = "button"; bG.id = "v16-go-gacha"; bG.className = "v16-lg-btn"; bG.textContent = "💎 星ドラガチャをひく！";
    var bI = document.createElement("button"); bI.type = "button"; bI.id = "v16-go-island"; bI.className = "v16-lg-btn dia"; bI.textContent = "🏝️ ほしぞらアイランドへ";
    fRow.appendChild(bG); fRow.appendChild(bI); box.appendChild(fRow); ov.appendChild(box);
    document.body.appendChild(ov);
    var cl = ov.querySelector("#v16-lg-close"); if (cl) cl.addEventListener("click", function () { closeModal(LOGIN_MODAL_ID); });
    var gg = ov.querySelector("#v16-go-gacha"); if (gg) gg.addEventListener("click", function () { closeModal(LOGIN_MODAL_ID); openGachaModal(); });
    var gi = ov.querySelector("#v16-go-island"); if (gi) gi.addEventListener("click", function () { closeModal(LOGIN_MODAL_ID); if (SL.V16Island && SL.V16Island.open) SL.V16Island.open(); });
    return true;
  }

  function openGachaModal(lastPullRes, viewTab) {
    if (typeof document === "undefined" || !document.body) return false;
    if (isInBattle()) { notifyBattleBlocked(); return false; }
    loadData();
    ensureStyles();
    closeModal(GACHA_MODAL_ID);

    var tab = viewTab || "pull";
    var ownedCnt = Object.keys(data.owned || {}).length;
    var remainPity = Math.max(1, 15 - (data.pityCount || 0));

    var ov = document.createElement("div");
    ov.id = GACHA_MODAL_ID; ov.className = "v16-lg-ov";
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var mkBtn = function (id, cls, txt) { var b = document.createElement("button"); b.type = "button"; b.id = id; b.className = cls; b.textContent = txt; return b; };
    var box = mkDiv("v16-lg-box");
    var hd = mkDiv("v16-lg-head");
    var hdL = mkDiv(""); var hdS = document.createElement("strong"); hdS.style.cssText = "font-size:17px;color:#fef08a;"; hdS.textContent = "💎 ゆめかわ星ドラガチャ"; hdL.appendChild(hdS);
    var hdR = mkDiv("", "display:flex;gap:6px;flex-wrap:wrap;");
    hdR.appendChild(mkBtn("v16-tab-pull", "v16-lg-btn " + (tab === "pull" ? "" : "sec"), "🐲 ガチャ"));
    hdR.appendChild(mkBtn("v16-tab-dex", "v16-lg-btn " + (tab === "dex" ? "" : "sec"), "📖 図鑑(" + ownedCnt + "/" + GACHA_POOL.length + ")"));
    hdR.appendChild(mkBtn("v16-tab-login", "v16-lg-btn sec", "🎁 ログボ"));
    hdR.appendChild(mkBtn("v16-gc-close", "v16-lg-btn sec", "✕"));
    hd.appendChild(hdL); hd.appendChild(hdR); box.appendChild(hd);
    var pRow = mkDiv("", "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;");
    ["💎 星のかけら：" + (data.gems || 0) + "個", "🌈 ダイヤチケ：" + (data.diaTickets || 0) + "枚", "✨ 累計ガチャ：" + (data.totalPulls || 0) + "回"].forEach(function (pt) {
      var sp = document.createElement("span"); sp.className = "v16-lg-pill"; sp.textContent = pt; pRow.appendChild(sp);
    });
    box.appendChild(pRow);
    if (tab === "dex") {
      var dc = mkDiv("", "font-size:13px;color:#bae6fd;"); dc.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("コレクション達成："));
      var ds = document.createElement("strong"); ds.textContent = ownedCnt + " / " + GACHA_POOL.length + " 種"; dc.appendChild(ds); box.appendChild(dc);
      var grid = mkDiv("v16-lg-grid");
      GACHA_POOL.forEach(function (it) {
        var cnt = data.owned[it.id] || 0;
        var c = mkDiv("v16-lg-card r" + it.rarity, "opacity:" + (cnt ? "1" : ".42") + ";");
        c.appendChild(mkDiv("", "font-size:11px;font-weight:800;color:" + (it.rarity >= 6 ? "#f472b6" : (it.rarity === 5 ? "#67e8f9" : "#fde047")) + ";", "★".repeat(it.rarity)));
        c.appendChild(mkDiv("", "font-size:28px;margin:4px 0;", cnt ? it.icon : "❓"));
        c.appendChild(mkDiv("", "font-size:11.5px;font-weight:700;", cnt ? it.name : "未入手"));
        if (cnt) c.appendChild(mkDiv("", "font-size:10px;color:#cbd5e1;margin-top:2px;", "所持×" + cnt));
        grid.appendChild(c);
      });
      box.appendChild(grid);
    } else {
      var hero = mkDiv("", "text-align:center;padding:12px;border-radius:14px;background:linear-gradient(145deg,rgba(236,72,153,.2),rgba(99,102,241,.22));border:1px solid rgba(244,114,182,.45);");
      hero.appendChild(mkDiv("", "font-size:44px;", "🐲✨"));
      hero.appendChild(mkDiv("", "font-size:17px;font-weight:900;color:#fef08a;", "ゆめかわ星ドラガチャ（完全無料・学習で貯まる！）"));
      var sub = mkDiv("", "font-size:12px;color:#e2e8f0;margin-top:4px;");
      sub.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("かわいいどうぶつ住民・プリンセス家具・おしゃれ衣装が当たる！")); sub.appendChild(document.createElement("br"));
      sub.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("あと ")); var ps = document.createElement("strong"); ps.textContent = remainPity + "回"; sub.appendChild(ps);
      sub.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" で 🌈★6ダイヤ虹タマゴ確定！")); hero.appendChild(sub);
      var bRow = mkDiv("", "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;");
      bRow.appendChild(mkBtn("v16-pull-1", "v16-lg-btn", "💎 1回ひく（星のかけら 5個）"));
      bRow.appendChild(mkBtn("v16-pull-5", "v16-lg-btn gold", "🌟 5連ガチャ（25個・★5以上1枠確定！）"));
      if ((data.diaTickets || 0) > 0) bRow.appendChild(mkBtn("v16-pull-tk", "v16-lg-btn dia", "🌈 ダイヤチケでひく（★5以上確定・残" + data.diaTickets + "）"));
      hero.appendChild(bRow);
      hero.appendChild(mkDiv("", "font-size:11px;color:#cbd5e1;margin-top:8px;", "💡 星のかけらの貯め方：毎日ログイン・家庭学習ノート提出・クイズ・ほしぞらアイランドのおつかい！"));
      box.appendChild(hero);
      if (lastPullRes && lastPullRes.ok) {
        var rw = mkDiv("", "margin:10px 0;padding:10px;border-radius:14px;background:rgba(2,6,23,.55);border:1px solid rgba(244,114,182,.45);");
        rw.appendChild(mkDiv("", "text-align:center;font-weight:900;color:#fef08a;font-size:15px;", "✨ ガチャ結果！（どうぶつ村・マイハウスに即時反映）"));
        var rg = mkDiv("v16-lg-grid");
        lastPullRes.results.forEach(function (r) {
          var it = r.item, eggLbl = it.rarity >= 6 ? "🌈虹ダイヤ" : (it.rarity === 5 ? "💎ダイヤ" : (it.rarity === 4 ? "🥇金" : "🥈銀"));
          var rc = mkDiv("v16-lg-card r" + it.rarity);
          rc.appendChild(mkDiv("v16-egg r" + it.rarity, "", it.icon));
          rc.appendChild(mkDiv("", "font-size:11px;font-weight:800;margin-top:4px;color:#fef08a;", eggLbl + " " + "★".repeat(it.rarity)));
          rc.appendChild(mkDiv("", "font-size:12px;font-weight:800;margin-top:2px;", it.name));
          rc.appendChild(r.isNew ? mkDiv("", "font-size:10.5px;color:#4ade80;font-weight:800;", "✨ NEW!") : mkDiv("", "font-size:10px;color:#f9a8d4;", r.dupeBonus || "アイテム獲得！"));
          rc.appendChild(mkDiv("", "font-size:10px;color:#cbd5e1;margin-top:2px;", it.desc));
          rg.appendChild(rc);
        });
        rw.appendChild(rg); box.appendChild(rw);
      } else if (lastPullRes && !lastPullRes.ok) {
        box.appendChild(mkDiv("", "margin:10px 0;padding:10px;border-radius:10px;background:rgba(127,29,29,.45);border:1px solid #f87171;color:#fecaca;text-align:center;font-weight:700;", lastPullRes.msg));
      }
    }
    ov.appendChild(box);
    document.body.appendChild(ov);

    var cl = ov.querySelector("#v16-gc-close"); if (cl) cl.addEventListener("click", function () { closeModal(GACHA_MODAL_ID); });
    var tp = ov.querySelector("#v16-tab-pull"); if (tp) tp.addEventListener("click", function () { openGachaModal(null, "pull"); });
    var td = ov.querySelector("#v16-tab-dex"); if (td) td.addEventListener("click", function () { openGachaModal(null, "dex"); });
    var tl = ov.querySelector("#v16-tab-login"); if (tl) tl.addEventListener("click", function () { closeModal(GACHA_MODAL_ID); openLoginModal(); });
    var isAnimating = false;
    function startAnimatedPull(mode) {
      if (isAnimating) return;
      if (isInBattle()) { closeModal(GACHA_MODAL_ID); notifyBattleBlocked(); return; }
      var res = pullGacha(mode);
      if (!res || !res.ok) { openGachaModal(res, "pull"); return; }
      isAnimating = true;
      playGachaCapsuleStage(ov, res);
    }
    var p1 = ov.querySelector("#v16-pull-1"); if (p1) p1.addEventListener("click", function () { startAnimatedPull("single"); });
    var p5 = ov.querySelector("#v16-pull-5"); if (p5) p5.addEventListener("click", function () { startAnimatedPull("multi5"); });
    var pt = ov.querySelector("#v16-pull-tk"); if (pt) pt.addEventListener("click", function () { startAnimatedPull("ticket"); });
    return true;
  }

  function rarityCapLabel(r) {
    if (r >= 6) return "🌈 虹ダイヤカプセル (★6神レア!)";
    if (r === 5) return "💎 クリスタルカプセル (★5超レア!)";
    if (r === 4) return "🥇 ゴールドカプセル (★4レア!)";
    return "🥈 ブルーカプセル (★3)";
  }

  function playGachaCapsuleStage(ov, res) {
    if (!ov || !res || !res.results) { openGachaModal(res, "pull"); return; }
    var box = ov.querySelector(".v16-lg-box");
    if (!box) { openGachaModal(res, "pull"); return; }
    var maxR = res.maxRarity || 3;
    var timers = [];
    var finished = false;
    function sched(fn, ms) {
      var id = setTimeout(function () {
        if (finished || !ov.isConnected) { finished = true; return; }
        fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function finishToResults() {
      if (finished) return;
      finished = true;
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      if (ov.isConnected) openGachaModal(res, "pull");
    }

    var stage = document.createElement("div");
    stage.className = "v16-cap-stage";
    stage.id = "v16-cap-stage";
    var _cm = document.createElement("div"); _cm.id = "v16-cap-msg"; _cm.style.cssText = "font-size:15px;font-weight:900;color:#fef08a;text-shadow:0 2px 8px rgba(0,0,0,.6);"; _cm.textContent = "🎰 ハンドルを回しています…！"; stage.appendChild(_cm);
    var _mc = document.createElement("div"); _mc.id = "v16-machine"; _mc.className = "v16-machine cranking";
    var _dm = document.createElement("div"); _dm.className = "v16-machine-dome";
    ["🔮","🟡","🌈","🔵"].forEach(function (ic) { var sp = document.createElement("span"); sp.textContent = ic; _dm.appendChild(sp); });
    var _kn = document.createElement("div"); _kn.className = "v16-machine-knob"; _kn.textContent = "⟳";
    _mc.appendChild(_dm); _mc.appendChild(_kn); stage.appendChild(_mc);
    var _cr = document.createElement("div"); _cr.id = "v16-cap-row"; _cr.className = "v16-cap-row"; _cr.style.display = "none"; stage.appendChild(_cr);
    var _ca = document.createElement("div"); _ca.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:4px;position:relative;z-index:6;";
    var _bo = document.createElement("button"); _bo.type = "button"; _bo.id = "v16-cap-open-all"; _bo.className = "v16-lg-btn gold"; _bo.style.display = "none"; _bo.textContent = "✨ カプセルをあける！";
    var _bs = document.createElement("button"); _bs.type = "button"; _bs.id = "v16-cap-skip"; _bs.className = "v16-lg-btn sec"; _bs.textContent = "⏭ 結果を見る";
    _ca.appendChild(_bo); _ca.appendChild(_bs); stage.appendChild(_ca);

    while (box.children.length > 2) box.removeChild(box.lastChild);
    box.appendChild(stage);
    playCapsuleSE("crank", maxR);

    var msgEl = stage.querySelector("#v16-cap-msg");
    var machEl = stage.querySelector("#v16-machine");
    var rowEl = stage.querySelector("#v16-cap-row");
    var openBtn = stage.querySelector("#v16-cap-open-all");
    var skipBtn = stage.querySelector("#v16-cap-skip");
    if (skipBtn) skipBtn.addEventListener("click", finishToResults);

    var capWraps = res.results.map(function (entry, idx) {
      var it = entry.item;
      var finalR = it.rarity || 3;
      var initR = (finalR >= 5) ? 4 : finalR;
      var w = document.createElement("div");
      w.className = "v16-cap-wrap r" + initR;
      w.setAttribute("data-final-r", String(finalR));
      w.setAttribute("data-cap-idx", String(idx));
      var mkD = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
      w.appendChild(mkD("v16-cap-aura")); w.appendChild(mkD("v16-cap-flash"));
      var cap = mkD("v16-capsule", "animation-delay:" + (idx * 0.12) + "s;");
      cap.appendChild(mkD("v16-cap-top")); cap.appendChild(mkD("v16-cap-band")); cap.appendChild(mkD("v16-cap-bot")); w.appendChild(cap);
      var rev = mkD("v16-cap-reveal");
      rev.appendChild(mkD("", "font-size:38px;line-height:1;filter:drop-shadow(0 0 10px rgba(255,255,255,.75));", it.icon));
      rev.appendChild(mkD("", "font-size:10.5px;font-weight:900;color:#fef08a;margin-top:3px;", "★".repeat(finalR)));
      rev.appendChild(mkD("", "font-size:10.5px;font-weight:800;color:#fff;max-width:108px;line-height:1.25;", it.name));
      if (entry.isNew) rev.appendChild(mkD("", "font-size:10px;font-weight:900;color:#4ade80;", "✨ NEW!"));
      w.appendChild(rev);
      w.appendChild(mkD("v16-cap-rare-tag", "", initR >= 4 ? "🥇 レア予感…" : "🥈 カプセル"));
      rowEl.appendChild(w);
      return { el: w, entry: entry, finalR: finalR, opened: false };
    });

    function openOneCapsule(cObj) {
      if (!cObj || cObj.opened) return;
      cObj.opened = true;
      cObj.el.classList.remove("shaking", "upgrading");
      cObj.el.classList.add("opening");
      playCapsuleSE("open", cObj.finalR);
      var tag = cObj.el.querySelector(".v16-cap-rare-tag");
      if (tag) tag.style.display = "none";
      sched(function () {
        cObj.el.classList.remove("opening");
        cObj.el.classList.add("opened");
      }, 260);
    }

    var openSequenceStarted = false;
    function runOpenSequence() {
      if (openSequenceStarted) return;
      openSequenceStarted = true;
      if (openBtn) openBtn.style.display = "none";
      if (msgEl) msgEl.textContent = "✨ パカッ！カプセルが開いてアイテムが出現！！";
      capWraps.forEach(function (cObj, i) {
        sched(function () {
          cObj.el.classList.add("shaking");
          sched(function () { openOneCapsule(cObj); }, 280);
        }, i * 320);
      });
      var totalMs = capWraps.length * 320 + 1350;
      sched(function () {
        if (msgEl) msgEl.textContent = "🎉 獲得完了！「結果を見る」で詳細＆図鑑をチェック！";
        if (skipBtn) { skipBtn.textContent = "✨ 結果一覧へすすむ"; skipBtn.className = "v16-lg-btn"; }
      }, totalMs - 200);
    }

    capWraps.forEach(function (cObj) {
      cObj.el.addEventListener("click", function () {
        if (!openSequenceStarted) runOpenSequence();
      });
    });
    if (openBtn) openBtn.addEventListener("click", runOpenSequence);

    sched(function () {
      if (machEl) machEl.style.display = "none";
      if (rowEl) rowEl.style.display = "flex";
      playCapsuleSE("drop", maxR);
      if (maxR >= 4) stage.classList.add("r4");
      if (msgEl) msgEl.textContent = maxR >= 4 ? "✨ おっ！？キラキラ輝く高級カプセルが出てきた！！" : "🎉 カプセルが出てきた！";

      var hasUpgrade = capWraps.some(function (c) { return c.finalR >= 5; });
      if (hasUpgrade) {
        sched(function () {
          playCapsuleSE("upgrade", maxR);
          stage.classList.remove("r4");
          stage.classList.add("r" + maxR);
          capWraps.forEach(function (c) {
            if (c.finalR >= 5) {
              c.el.classList.remove("r3", "r4");
              c.el.classList.add("r" + c.finalR, "upgrading");
            }
            var tag = c.el.querySelector(".v16-cap-rare-tag");
            if (tag) tag.textContent = rarityCapLabel(c.finalR);
          });
          if (msgEl) msgEl.textContent = maxR >= 6 ? "🌈 昇格！！超高級レインボーダイヤカプセルに変化した！！" : "💎 昇格！！輝くクリスタルカプセルに変化した！！";
          if (openBtn) openBtn.style.display = "inline-flex";
          sched(runOpenSequence, 780);
        }, 620);
      } else {
        capWraps.forEach(function (c) {
          var tag = c.el.querySelector(".v16-cap-rare-tag");
          if (tag) tag.textContent = rarityCapLabel(c.finalR);
        });
        if (openBtn) openBtn.style.display = "inline-flex";
        sched(runOpenSequence, 750);
      }
    }, 680);
  }

  function syncBattleGuard() {
    if (typeof document === "undefined") return;
    var inB = isInBattle();
    var topB = document.getElementById("btn-top-gacha");
    if (topB) {
      topB.disabled = inB;
      topB.classList.toggle("v16-battle-locked", inB);
      topB.title = inB ? "戦闘中はガチャを利用できません" : "ゆめかわ星ドラガチャを開く";
    }
    if (inB) {
      closeModal(GACHA_MODAL_ID);
      closeModal(LOGIN_MODAL_ID);
    }
  }

  function syncBadges() {
    if (typeof document === "undefined") return;
    var tb = document.getElementById("btn-title-gacha");
    if (tb) { tb.textContent = "💎 星ガチャ（かけら " + (data.gems || 0) + "）"; if (SL.V18OnboardingUX && SL.V18OnboardingUX.organizeTitleMenu) SL.V18OnboardingUX.organizeTitleMenu(); }
    var topB = document.getElementById("btn-top-gacha");
    if (topB) topB.textContent = "💎 ガチャ(" + (data.gems || 0) + ")";
    syncBattleGuard();
  }

  // 家庭学習・クイズ・ミニゲームのポイント獲得に連動して💎星のかけらを自動付与
  function hookParkPoints() {
    var P = SL.V14StudyPark;
    if (!P || P._v16GemHooked || typeof P.addPoints !== "function") return;
    P._v16GemHooked = true;
    var origAdd = P.addPoints;
    P.addPoints = function (delta, meta) {
      var res = origAdd.apply(this, arguments);
      try {
        if (delta > 0 && !(meta && meta.noGemHook)) {
          if (meta && meta.fromNote) {
            addGems(Math.max(3, Math.min(10, Math.round(delta / 15))), true);
          } else {
            data.pointRemainder = (data.pointRemainder || 0) + delta;
            var earn = Math.floor(data.pointRemainder / 20);
            if (earn > 0) {
              data.pointRemainder -= earn * 20;
              addGems(earn, true);
            } else {
              saveData();
            }
          }
        }
      } catch (_) { void _; }
      return res;
    };
  }

  function mountButtons() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    // タイトル画面へ直行ボタン追加（初期直書きDOMにも対応）
    var exGachaBtn = document.getElementById("btn-title-gacha");
    if (exGachaBtn && !exGachaBtn._v18GachaTitleBound) {
      exGachaBtn._v18GachaTitleBound = true;
      exGachaBtn.addEventListener("click", function () { openGachaModal(); });
      syncBadges();
    }
    var titleMini = document.getElementById("btn-title-minigames");
    if (titleMini && titleMini.parentElement && !document.getElementById("btn-title-gacha")) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "btn-title-gacha";
      b.className = "title-btn";
      b.style.cssText = "border-color:#f472b6;color:#fbcfe8;";
      b.textContent = "💎 星ガチャ（かけら " + (data.gems || 0) + "）";
      b.addEventListener("click", function () { openGachaModal(); });
      titleMini.parentElement.appendChild(b);
    }
    // 上部バーへ直行ボタン追加
    var topMini = document.getElementById("btn-top-minigames");
    if (topMini && topMini.parentElement && !document.getElementById("btn-top-gacha")) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.id = "btn-top-gacha";
      tb.className = "top-btn";
      tb.style.cssText = "background:linear-gradient(135deg,#db2777,#9333ea);color:#fff;border-color:#f9a8d4;";
      tb.textContent = "💎 ガチャ(" + (data.gems || 0) + ")";
      tb.addEventListener("click", function () { openGachaModal(); });
      topMini.parentElement.insertBefore(tb, topMini.nextSibling);
    }
    syncBadges();
  }

  function autoDailyPopup() {
    if (typeof document === "undefined" || !document.body) return;
    var bo = document.getElementById("battle-overlay");
    if (bo && bo.classList && bo.classList.contains("open")) return;
    var res = checkAndClaimDailyLogin();
    if (res && res.claimed) {
      openLoginModal(res);
    }
  }

  loadData();
  hookParkPoints();
  if (typeof document !== "undefined") {
    var initFn = function () {
      hookParkPoints();
      mountButtons();
      setTimeout(autoDailyPopup, 900);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initFn);
    else setTimeout(initFn, 50);
  }

  SL.V16LoginGacha = {
    _ver: 1,
    GACHA_POOL: GACHA_POOL,
    getData: function () { return loadData(); },
    addGems: addGems,
    getStreakRewardTier: getStreakRewardTier,
    checkAndClaimDailyLogin: checkAndClaimDailyLogin,
    pullGacha: pullGacha,
    openLoginModal: openLoginModal,
    openGachaModal: openGachaModal,
    isInBattle: isInBattle,
    syncBattleGuard: syncBattleGuard,
    closeAll: function () { closeModal(LOGIN_MODAL_ID); closeModal(GACHA_MODAL_ID); }
  };
})();
/* V16_LOGIN_GACHA_END */
