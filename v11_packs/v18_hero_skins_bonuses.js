/* v18_hero_skins_bonuses.js - Phase 111: Gold-Tiered Hero Skins & Secret Synergy Bonuses */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18HeroSkins && SL.V18HeroSkins._ver === 1) return;

  // 16種の高品質主人公スキン（ティア1〜4 + 特別解放）
  var SKINS = [
    // Tier 1: 0G 〜 3,000G
    { id: "default",        tier: 1, name: "星渡りの旅装",       price: 0,        hair: "#3b2314", tunic: "#2563eb", cape: "#1d4ed8", accent: "#facc15", trim: "#93c5fd", crown: "none",   wing: "none",    aura: "none",    atk: 0,   def: 0,   wis: 0,   expM: 1.00, goldM: 1.00, desc: "旅立ちの定番装束。バランスの良い星渡りの基本スタイル。" },
    { id: "emerald_scout",  tier: 1, name: "若葉の探究者",       price: 500,      hair: "#2e401c", tunic: "#16a34a", cape: "#15803d", accent: "#fde047", trim: "#86efac", crown: "laurel", wing: "none",    aura: "none",    atk: 2,   def: 2,   wis: 3,   expM: 1.02, goldM: 1.00, desc: "草原に映える探究装束。攻+2 守+2 知+3 / 獲得EXP+2%。" },
    { id: "azure_voyager",  tier: 1, name: "蒼海の航海士",       price: 1500,     hair: "#1e3a8a", tunic: "#0284c7", cape: "#0369a1", accent: "#38bdf8", trim: "#e0f2fe", crown: "none",   wing: "none",    aura: "none",    atk: 3,   def: 4,   wis: 3,   expM: 1.02, goldM: 1.03, desc: "潮風を切る蒼きマント。攻+3 守+4 知+3 / EXP+2%・G+3%。" },
    { id: "crimson_advent", tier: 1, name: "紅蓮の冒険服",       price: 3000,     hair: "#451a03", tunic: "#dc2626", cape: "#991b1b", accent: "#fbbf24", trim: "#fca5a5", crown: "none",   wing: "none",    aura: "flame",   atk: 6,   def: 4,   wis: 2,   expM: 1.03, goldM: 1.03, desc: "情熱の紅マント。攻+6 守+4 知+2 / EXP+3%・G+3%。" },

    // Tier 2: 12,000G 〜 60,000G
    { id: "silver_paladin", tier: 2, name: "白銀の聖騎士",       price: 12000,    hair: "#cbd5e1", tunic: "#64748b", cape: "#1e40af", accent: "#fef08a", trim: "#f8fafc", crown: "tiara",  wing: "none",    aura: "frost",   atk: 12,  def: 16,  wis: 8,   expM: 1.04, goldM: 1.04, desc: "白銀の胸当てと聖騎士マント。攻+12 守+16 知+8 / EXP・G+4%。" },
    { id: "jade_sage",      tier: 2, name: "翠玉の賢者ローブ",   price: 25000,    hair: "#064e3b", tunic: "#0d9488", cape: "#115e59", accent: "#facc15", trim: "#99f6e4", crown: "tiara",  wing: "none",    aura: "star",    atk: 8,   def: 12,  wis: 22,  expM: 1.05, goldM: 1.04, desc: "知恵の輝きを宿す賢者衣。攻+8 守+12 知+22 / EXP+5%・G+4%。" },
    { id: "golden_astro",   tier: 2, name: "黄金の星詠み師",     price: 45000,    hair: "#78350f", tunic: "#d97706", cape: "#92400e", accent: "#fef08a", trim: "#fde68a", crown: "halo",   wing: "none",    aura: "star",    atk: 16,  def: 16,  wis: 24,  expM: 1.05, goldM: 1.06, desc: "星図を纏う黄金コート。攻+16 守+16 知+24 / EXP+5%・G+6%。" },
    { id: "violet_gale",    tier: 2, name: "紫電の疾風装束",     price: 60000,    hair: "#3b0764", tunic: "#7c3aed", cape: "#4c1d95", accent: "#38bdf8", trim: "#e9d5ff", crown: "none",   wing: "feather", aura: "thunder", atk: 24,  def: 18,  wis: 20,  expM: 1.06, goldM: 1.06, desc: "紫電の翼を背負う疾風衣。攻+24 守+18 知+20 / EXP・G+6%。" },

    // Tier 3: 180,000G 〜 800,000G
    { id: "crystal_geo",    tier: 3, name: "幾何結晶の星鎧装",   price: 180000,   hair: "#0c4a6e", tunic: "#0ea5e9", cape: "#1e3a8a", accent: "#fde047", trim: "#bae6fd", crown: "tiara",  wing: "crystal", aura: "frost",   atk: 42,  def: 46,  wis: 38,  expM: 1.07, goldM: 1.07, desc: "多面体結晶が輝く第3星域仕様。攻+42 守+46 知+38 / EXP・G+7%。" },
    { id: "symphony_maestro",tier: 3,name: "交響の奏者マント",   price: 350000,   hair: "#831843", tunic: "#ec4899", cape: "#701a75", accent: "#fef08a", trim: "#fbcfe8", crown: "laurel", wing: "feather", aura: "star",    atk: 55,  def: 52,  wis: 68,  expM: 1.08, goldM: 1.08, desc: "音律の翼が舞う第4星域仕様。攻+55 守+52 知+68 / EXP・G+8%。" },
    { id: "quantum_cyber",  tier: 3, name: "量子サイバーコート", price: 550000,   hair: "#0f172a", tunic: "#0f766e", cape: "#1e1b4b", accent: "#22d3ee", trim: "#f472b6", crown: "halo",   wing: "crystal", aura: "thunder", atk: 78,  def: 76,  wis: 84,  expM: 1.09, goldM: 1.09, desc: "光回路が脈打つ第5星域仕様。攻+78 守+76 知+84 / EXP・G+9%。" },
    { id: "galaxy_arbiter", tier: 3, name: "銀河の審判装束",     price: 800000,   hair: "#e2e8f0", tunic: "#312e81", cape: "#1e1b4b", accent: "#facc15", trim: "#c7d2fe", crown: "gold",   wing: "solar",   aura: "star",    atk: 105, def: 100, wis: 105, expM: 1.10, goldM: 1.10, desc: "銀河の王冠と星翼を纏う礼装。攻+105 守+100 知+105 / EXP・G+10%。" },

    // Tier 4: 2,000,000G 〜 10,000,000G
    { id: "genesis_gold",   tier: 4, name: "創星神の黄金聖衣",   price: 2000000,  hair: "#fef08a", tunic: "#b45309", cape: "#78350f", accent: "#ffffff", trim: "#fde047", crown: "gold",   wing: "solar",   aura: "flame",   atk: 160, def: 155, wis: 160, expM: 1.11, goldM: 1.12, desc: "眩い黄金の聖衣と太陽翼。攻+160 守+155 知+160 / EXP+11%・G+12%。" },
    { id: "nebula_emperor", tier: 4, name: "星雲皇帝の無限マント",price: 5000000, hair: "#f472b6", tunic: "#581c87", cape: "#1e1b4b", accent: "#38bdf8", trim: "#fde047", crown: "gold",   wing: "solar",   aura: "star",    atk: 230, def: 225, wis: 240, expM: 1.12, goldM: 1.14, desc: "星雲を織り込んだ皇帝装束。攻+230 守+225 知+240 / EXP+12%・G+14%。" },
    { id: "millennium_aurora",tier:4,name: "千穹のオーロラ神装", price: 10000000, hair: "#ffffff", tunic: "#0f172a", cape: "#1d4ed8", accent: "#fde047", trim: "#38bdf8", crown: "halo",   wing: "solar",   aura: "star",    atk: 320, def: 320, wis: 340, expM: 1.15, goldM: 1.15, desc: "至高の1000万G神装！オーロラの翼が輝く最高峰スキン。全ステ+320〜340 / EXP・G+15%。" },

    // Special Unlock (0G)
    { id: "tri_lineage_crown",tier:4,name: "三代継承の星冠装束", price: 0, special: true, hair: "#fde047", tunic: "#1e3a8a", cape: "#4338ca", accent: "#fde047", trim: "#ffffff", crown: "gold", wing: "solar", aura: "star", atk: 280, def: 280, wis: 300, expM: 1.15, goldM: 1.15, desc: "【特別解放】Stage 60真ラスボス撃破 または Lv.1000到達で解放される伝説の三代継承装束！" }
  ];

  var SKIN_BY_ID = {};
  for (var si = 0; si < SKINS.length; si++) SKIN_BY_ID[SKINS[si].id] = SKINS[si];

  // イベント・行動・道具・装備連動の隠し特典（全12種）
  var SECRET_BONUSES = [
    { id: "set_ice_fire", cat: "装備連動", name: "氷炎共鳴セット", hint: "『白銀の氷刃』と『紅蓮の炎鎧』を同時装備", atk: 15, def: 10, wis: 15, expM: 1.00, goldM: 1.00,
      check: function (st, h) { return h && h.weapon === "白銀の氷刃" && h.armor === "紅蓮の炎鎧"; } },
    { id: "set_chrono", cat: "装備連動", name: "時空加速セット", hint: "『嵐雷の双剣』と『時空の懐中鎧』を同時装備", atk: 25, def: 20, wis: 20, expM: 1.03, goldM: 1.00,
      check: function (st, h) { return h && h.weapon === "嵐雷の双剣" && h.armor === "時空の懐中鎧"; } },
    { id: "set_quantum", cat: "装備連動", name: "量子演算リンク", hint: "『量子光波ブレイド』と『電脳イージス装甲』を同時装備", atk: 90, def: 90, wis: 90, expM: 1.05, goldM: 1.05,
      check: function (st, h) { return h && h.weapon === "量子光波ブレイド" && h.armor === "電脳イージス装甲"; } },
    { id: "set_infinity", cat: "装備連動", name: "三代創星の極光", hint: "『創星終極剣インフィニティ』と最終防具（星帝鎧／王冠鎧）を同時装備", atk: 200, def: 200, wis: 200, expM: 1.10, goldM: 1.10,
      check: function (st, h) { return h && h.weapon === "創星終極剣インフィニティ" && (h.armor === "真・三代継承の星帝鎧" || h.armor === "千星到達の王冠鎧"); } },

    { id: "item_candy_collector", cat: "道具連動", name: "星あめソムリエ", hint: "経験値ドロップ系アイテムを3種類以上所持", atk: 0, def: 0, wis: 10, expM: 1.08, goldM: 1.00,
      check: function (st) {
        var names = ["星くずドロップS", "星あかりドロップM", "銀河きらめきドロップL", "星雲ビッグドロップXL", "みちびきの星粒"];
        var cnt = 0, items = (st && st.items) || [];
        for (var i = 0; i < names.length; i++) {
          if (items.some(function (x) { return x && x.name === names[i] && x.qty > 0; })) cnt++;
        }
        return cnt >= 3;
      } },
    { id: "item_herb_keeper", cat: "道具連動", name: "備えあれば憂いなし", hint: "回復系どうぐを合計15個以上所持", atk: 0, def: 12, wis: 5, expM: 1.00, goldM: 1.02,
      check: function (st) {
        var defs = (SL.State && SL.State.ITEM_DEFS) || {}, items = (st && st.items) || [], sum = 0;
        for (var i = 0; i < items.length; i++) {
          var d = defs[items[i].name];
          if (d && (d.type === "heal_hp" || d.type === "heal_all_hp" || d.type === "elixir_all")) sum += Number(items[i].qty || 0);
        }
        return sum >= 15;
      } },
    { id: "item_orbs_all", cat: "道具連動", name: "三オーブ共鳴", hint: "3つの統合オーブ（並行・並列・独自）をすべて獲得", atk: 12, def: 12, wis: 12, expM: 1.04, goldM: 1.04,
      check: function (st) { var o = (st && st.orbs) || {}; return !!(o.parallel && o.serial && o.unique); } },

    { id: "act_scholar", cat: "行動連動", name: "探究のまなざし", hint: "知恵の図鑑で30件以上を習得★にする", atk: 0, def: 5, wis: 15, expM: 1.05, goldM: 1.00,
      check: function (st) { return Object.keys((st && st.mastered) || {}).length >= 30; } },
    { id: "act_recruiter", cat: "行動連動", name: "星獣の絆", hint: "仲間モンスターを6種以上仲間にする", atk: 10, def: 10, wis: 5, expM: 1.03, goldM: 1.00,
      check: function (st) { return (SL.State && SL.State.countRecruited) ? SL.State.countRecruited() >= 6 : false; } },
    { id: "act_rich", cat: "行動連動", name: "星域の大富豪", hint: "所持金100,000G以上を達成", atk: 5, def: 5, wis: 5, expM: 1.00, goldM: 1.10,
      check: function (st) { return Number((st && st.gold) || 0) >= 100000; } },
    { id: "act_skin_lover", cat: "行動連動", name: "おしゃれ星渡り", hint: "主人公スキンを3着以上コレクションする", atk: 8, def: 8, wis: 8, expM: 1.03, goldM: 1.03,
      check: function (st) { return getOwnedSkinIds(st).length >= 3; } },
    { id: "act_legend", cat: "イベント連動", name: "伝説の星渡り", hint: "Stage 60真ラスボス撃破 または Lv.1000に到達", atk: 50, def: 50, wis: 50, expM: 1.15, goldM: 1.15,
      check: function (st, h) {
        var fl = (st && st.flags) || {};
        return !!(fl.stage_60_true_clear || fl.v14_stage_60_clear || (h && Number(h.lv || 1) >= 1000));
      } }
  ];

  function ensureSkinState(st) {
    st = st || (SL.State && SL.State.get ? SL.State.get() : null);
    if (!st) return { owned: ["default"], current: "default" };
    if (!Array.isArray(st.heroSkins)) st.heroSkins = ["default"];
    if (st.heroSkins.indexOf("default") === -1) st.heroSkins.unshift("default");
    var h = st.party && st.party[0];
    var fl = st.flags || {};
    if ((fl.stage_60_true_clear || fl.v14_stage_60_clear || (h && Number(h.lv || 1) >= 1000)) && st.heroSkins.indexOf("tri_lineage_crown") === -1) {
      st.heroSkins.push("tri_lineage_crown");
    }
    if (!st.heroSkinId || !SKIN_BY_ID[st.heroSkinId]) st.heroSkinId = "default";
    return { owned: st.heroSkins, current: st.heroSkinId };
  }

  function getOwnedSkinIds(st) { return ensureSkinState(st).owned; }
  function getCurrentSkin(st) {
    var cur = ensureSkinState(st).current;
    return SKIN_BY_ID[cur] || SKINS[0];
  }

  function getCollectionRank(count) {
    if (count >= 15) return { rank: "ミレニアム", color: "#fde047" };
    if (count >= 11) return { rank: "プラチナ",   color: "#38bdf8" };
    if (count >= 7)  return { rank: "ゴールド",   color: "#facc15" };
    if (count >= 4)  return { rank: "シルバー",   color: "#cbd5e1" };
    return { rank: "ブロンズ", color: "#fb923c" };
  }

  function evaluateSecretBonuses(st) {
    st = st || (SL.State && SL.State.get ? SL.State.get() : null);
    var h = (st && st.party && st.party[0]) || null;
    var active = [], atk = 0, def = 0, wis = 0, expM = 1.0, goldM = 1.0;
    var sk = getCurrentSkin(st);
    atk += sk.atk || 0; def += sk.def || 0; wis += sk.wis || 0;
    expM *= (sk.expM || 1.0); goldM *= (sk.goldM || 1.0);
    for (var i = 0; i < SECRET_BONUSES.length; i++) {
      var b = SECRET_BONUSES[i];
      var ok = false;
      try { ok = !!b.check(st, h); } catch (_) { void _; }
      if (ok) {
        active.push(b);
        atk += b.atk || 0; def += b.def || 0; wis += b.wis || 0;
        expM *= (b.expM || 1.0); goldM *= (b.goldM || 1.0);
      }
    }
    return { skin: sk, active: active, atk: atk, def: def, wis: wis, expM: Math.min(2.2, expM), goldM: Math.min(2.2, goldM) };
  }

  // 高品質スキン描画（16x16キャンバス互換で32x32相当の高精細ディテールを描画）
  var skinSpriteCache = Object.create(null);
  function drawHeroSkinCanvas(skin, dir, step) {
    skin = skin || SKINS[0];
    dir = dir || "down";
    step = step ? 1 : 0;
    var ck = skin.id + "_" + dir + "_" + step;
    if (skinSpriteCache[ck]) return skinSpriteCache[ck];
    if (typeof document === "undefined") return null;
    var c = document.createElement("canvas");
    c.width = 32; c.height = 32;
    var g = c.getContext("2d");
    if (!g) return c;
    g.imageSmoothingEnabled = false;
    function r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
    var leg = step ? 2 : 0;

    // 影
    r(8, 28, 16, 3, "rgba(0,0,0,0.42)");

    // オーラ（Tier 2〜4）
    if (skin.aura && skin.aura !== "none") {
      var ac = skin.aura === "flame" ? "#fb923c" : (skin.aura === "frost" ? "#bae6fd" : (skin.aura === "thunder" ? "#fde047" : "#f472b6"));
      r(3, 6 + leg, 2, 2, ac); r(27, 8 - leg, 2, 2, ac);
      r(4, 22 - leg, 2, 2, ac); r(26, 20 + leg, 2, 2, ac);
    }

    // 翼レイヤー（Tier 2上位〜4）
    if (skin.wing && skin.wing !== "none") {
      if (skin.wing === "feather") {
        r(1, 10, 6, 10, "#f8fafc"); r(25, 10, 6, 10, "#f8fafc");
        r(2, 12, 4, 6, skin.accent); r(26, 12, 4, 6, skin.accent);
      } else if (skin.wing === "crystal") {
        r(1, 8, 5, 12, "#bae6fd"); r(26, 8, 5, 12, "#bae6fd");
        r(2, 10, 3, 8, skin.accent); r(27, 10, 3, 8, skin.accent);
      } else if (skin.wing === "solar") {
        r(0, 7, 6, 14, skin.accent); r(26, 7, 6, 14, skin.accent);
        r(1, 9, 4, 10, "#ffffff"); r(27, 9, 4, 10, "#ffffff");
      }
    }

    // マント（背面）
    r(7, 14, 18, 12, skin.cape);
    r(6, 17, 20, 8, skin.cape);
    r(7, 24, 18, 2, skin.trim);

    // 頭部・髪
    r(10, 4, 12, 10, skin.hair);
    r(9, 6, 14, 6, skin.hair);
    if (dir !== "up") {
      r(11, 7, 10, 7, "#fde6c8"); // 顔
      if (dir === "down") {
        r(12, 9, 2, 3, "#0f172a"); r(18, 9, 2, 3, "#0f172a");
        r(12, 9, 1, 1, "#ffffff"); r(18, 9, 1, 1, "#ffffff");
      } else if (dir === "left") {
        r(11, 9, 2, 3, "#0f172a"); r(11, 9, 1, 1, "#ffffff");
      } else {
        r(19, 9, 2, 3, "#0f172a"); r(19, 9, 1, 1, "#ffffff");
      }
    }

    // 冠・ティアラ・光輪
    if (skin.crown === "gold") {
      r(10, 1, 12, 3, "#facc15"); r(11, 0, 2, 2, "#fef08a"); r(15, 0, 2, 2, "#ffffff"); r(19, 0, 2, 2, "#fef08a");
    } else if (skin.crown === "halo") {
      r(8, 0, 16, 2, "#fef08a"); r(10, 1, 12, 1, "#ffffff");
    } else if (skin.crown === "tiara") {
      r(10, 3, 12, 2, skin.accent); r(15, 1, 2, 3, "#38bdf8");
    } else if (skin.crown === "laurel") {
      r(9, 3, 4, 2, "#4ade80"); r(19, 3, 4, 2, "#4ade80"); r(13, 2, 6, 2, "#86efac");
    }

    // 胴体（チュニック＋肩当て＋胸紋章）
    r(9, 14, 14, 11, skin.tunic);
    r(7, 14, 4, 4, skin.trim); r(21, 14, 4, 4, skin.trim); // 肩当て
    r(14, 16, 4, 4, skin.accent); r(15, 17, 2, 2, "#ffffff"); // 胸紋章
    r(9, 22, 14, 2, skin.accent); // ベルト

    // 腕・脚
    r(6, 17 + leg, 3, 6, skin.tunic);
    r(23, 17 + (2 - leg), 3, 6, skin.tunic);
    r(10, 25, 5, 4 - Math.floor(leg / 2), "#1e293b");
    r(17, 25, 5, 4 - Math.floor((2 - leg) / 2), "#1e293b");

    skinSpriteCache[ck] = c;
    return c;
  }

  function buyOrEquipSkin(skinId) {
    var st = SL.State && SL.State.get ? SL.State.get() : null;
    if (!st) return { ok: false, msg: "セーブデータ未読込" };
    var sk = SKIN_BY_ID[skinId];
    if (!sk) return { ok: false, msg: "不明なスキンです" };
    var info = ensureSkinState(st);
    var owned = info.owned.indexOf(skinId) !== -1;
    if (!owned) {
      if (sk.special) return { ok: false, msg: "Stage 60真ラスボス撃破 または Lv.1000到達で解放されます！" };
      if (Number(st.gold || 0) < sk.price) return { ok: false, msg: "ゴールドが足りません（必要：" + sk.price.toLocaleString() + "G）" };
      st.gold -= sk.price;
      st.heroSkins.push(skinId);
      SL.Audio && SL.Audio.playSE && SL.Audio.playSE("fanfare");
    } else {
      SL.Audio && SL.Audio.playSE && SL.Audio.playSE("correct");
    }
    st.heroSkinId = skinId;
    SL.State.markDirty && SL.State.markDirty();
    SL.UI && SL.UI.updateHUD && SL.UI.updateHUD();
    return { ok: true, bought: !owned, skin: sk };
  }

  // フック1: SL.Sprites.getChar("hero", ...) を選択スキンへ切替
  function hookSprites() {
    if (!SL.Sprites || typeof SL.Sprites.getChar !== "function" || SL.Sprites._v18SkinHooked) return;
    var orig = SL.Sprites.getChar;
    SL.Sprites._v18SkinHooked = true;
    SL.Sprites.getChar = function (role, dir, step) {
      if (role === "hero") {
        var sk = getCurrentSkin();
        if (sk && sk.id !== "default") {
          var cv = drawHeroSkinCanvas(sk, dir, step);
          if (cv) return cv;
        }
      }
      return orig.apply(this, arguments);
    };
  }

  // フック2: SL.State.getEffectiveStats にスキン＆隠し特典ステータス加算
  function hookStats() {
    if (!SL.State || typeof SL.State.getEffectiveStats !== "function" || SL.State._v18SkinStatHooked) return;
    var orig = SL.State.getEffectiveStats;
    SL.State._v18SkinStatHooked = true;
    SL.State.getEffectiveStats = function (u) {
      var res = orig.apply(this, arguments);
      if (u && u.isHero && res) {
        var b = evaluateSecretBonuses();
        return {
          atk: (res.atk || 0) + b.atk,
          def: (res.def || 0) + b.def,
          wis: (res.wis || 0) + b.wis
        };
      }
      return res;
    };
  }

  // フック3: SL.V14Balance.calcDqReward にスキン＆隠し特典のEXP/G倍率を反映
  function hookRewards() {
    if (!SL.V14Balance || typeof SL.V14Balance.calcDqReward !== "function" || SL.V14Balance._v18SkinRewHooked) return;
    var orig = SL.V14Balance.calcDqReward;
    SL.V14Balance._v18SkinRewHooked = true;
    SL.V14Balance.calcDqReward = function () {
      var r = orig.apply(this, arguments);
      if (r) {
        var b = evaluateSecretBonuses();
        r.exp = Math.max(1, Math.round(r.exp * b.expM));
        r.gold = Math.max(1, Math.round(r.gold * b.goldM));
      }
      return r;
    };
  }

  // フック4: ステータス画面に「🎨 スキン＆隠し特典」カード＆ボタンを自動追加
  function hookStatusUI() {
    if (!SL.V14Exp || typeof SL.V14Exp.enhanceStatus !== "function" || SL.V14Exp._v18SkinUiHooked) return;
    var orig = SL.V14Exp.enhanceStatus;
    SL.V14Exp._v18SkinUiHooked = true;
    SL.V14Exp.enhanceStatus = function (mb, h) {
      orig.apply(this, arguments);
      if (!mb || typeof document === "undefined" || mb.querySelector("#v18-skin-status-card")) return;
      var st = SL.State && SL.State.get ? SL.State.get() : null;
      var b = evaluateSecretBonuses(st);
      var ownedCnt = getOwnedSkinIds(st).length;
      var rk = getCollectionRank(ownedCnt);
      var card = document.createElement("div");
      card.id = "v18-skin-status-card";
      card.className = "stat-card";
      var _r1 = document.createElement("div"); _r1.className = "stat-row"; _r1.style.alignItems = "center";
      var _l1 = document.createElement("span"); _l1.className = "stat-label"; _l1.textContent = "🎨 主人公スキン";
      var _v1 = document.createElement("span"); _v1.className = "stat-val"; _v1.style.color = "#fde047";
      _v1.appendChild(document.createTextNode(String(b.skin.name) + " (Tier " + b.skin.tier + ") "));
      var _ob = document.createElement("button"); _ob.type = "button"; _ob.className = "top-btn active"; _ob.id = "btn-open-hero-skins";
      _ob.style.cssText = "margin-left:4px;padding:2px 8px;font-size:10.5px;"; _ob.textContent = "✨ 着せ替え・特典";
      _v1.appendChild(_ob); _r1.appendChild(_l1); _r1.appendChild(_v1);
      var _r2 = document.createElement("div"); _r2.className = "stat-row";
      var _l2 = document.createElement("span"); _l2.className = "stat-label"; _l2.textContent = "スキン収集 / 隠し特典";
      var _v2 = document.createElement("span"); _v2.className = "stat-val";
      _v2.appendChild(document.createTextNode(ownedCnt + "/" + SKINS.length + "着 ["));
      var _rkSp = document.createElement("span"); _rkSp.style.color = rk.color; _rkSp.textContent = rk.rank;
      _v2.appendChild(_rkSp);
      _v2.appendChild(document.createTextNode("] ｜ 発動中 " + b.active.length + "/" + SECRET_BONUSES.length + "種 (EXP×" + b.expM.toFixed(2) + " G×" + b.goldM.toFixed(2) + ")"));
      _r2.appendChild(_l2); _r2.appendChild(_v2);
      card.appendChild(_r1); card.appendChild(_r2);
      mb.insertBefore(card, mb.firstChild);
      var btn = card.querySelector("#btn-open-hero-skins");
      if (btn) btn.addEventListener("click", function () { openModal("skins"); });
    };
  }

  // スキン＆隠し特典モーダルUI
  function openModal(initialTab) {
    if (typeof document === "undefined") return;
    var MODAL_ID = "v18-hero-skins-modal";
    var old = document.getElementById(MODAL_ID);
    if (old) old.remove();

    var tab = initialTab || "skins";
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.style.cssText = "position:fixed;inset:0;z-index:10050;background:rgba(2,6,23,.84);display:flex;align-items:center;justify-content:center;padding:12px;";
    var box = document.createElement("div");
    box.style.cssText = "width:min(760px,96vw);max-height:88vh;overflow:auto;background:linear-gradient(180deg,#0f172a,#1e1b4b);border:2px solid #facc15;border-radius:16px;padding:14px;color:#f8fafc;font-family:inherit;box-shadow:0 18px 48px rgba(0,0,0,.7);";
    ov.appendChild(box);
    document.body.appendChild(ov);

    function close() { ov.remove(); }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });

    function render() {
      var st = SL.State && SL.State.get ? SL.State.get() : { gold: 0 };
      var info = ensureSkinState(st);
      var b = evaluateSecretBonuses(st);
      var rk = getCollectionRank(info.owned.length);
      while (box.firstChild) box.removeChild(box.firstChild);
      var _hd = document.createElement("div");
      _hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;";
      var _hdL = document.createElement("div");
      var _ttl = document.createElement("div");
      _ttl.style.cssText = "font-size:16px;font-weight:800;color:#fde047;";
      _ttl.textContent = "🎨 主人公スキン＆隠し特典サロン";
      var _sub = document.createElement("div");
      _sub.style.cssText = "font-size:11.5px;color:#bae6fd;";
      _sub.appendChild(document.createTextNode("所持金: "));
      var _gB = document.createElement("b"); _gB.textContent = Number(st.gold || 0).toLocaleString() + "G"; _sub.appendChild(_gB);
      _sub.appendChild(document.createTextNode(" ｜ 収集: " + info.owned.length + "/" + SKINS.length + "着 ("));
      var _rSp = document.createElement("span"); _rSp.style.color = rk.color; _rSp.textContent = rk.rank; _sub.appendChild(_rSp);
      _sub.appendChild(document.createTextNode(") ｜ ボーナス: 攻+" + b.atk + " 守+" + b.def + " 知+" + b.wis));
      _hdL.appendChild(_ttl); _hdL.appendChild(_sub);
      var _hdR = document.createElement("div"); _hdR.style.cssText = "display:flex;gap:6px;";
      var _mkBtn = function (attrK, attrV, txt, css) {
        var bt = document.createElement("button"); bt.type = "button"; bt.setAttribute(attrK, attrV); bt.style.cssText = css; bt.textContent = txt; return bt;
      };
      _hdR.appendChild(_mkBtn("data-mtab", "skins", "🎨 スキン一覧", "padding:5px 10px;border-radius:8px;border:1px solid #38bdf8;background:" + (tab === "skins" ? "#0284c7" : "#1e293b") + ";color:#fff;font-weight:700;cursor:pointer;"));
      _hdR.appendChild(_mkBtn("data-mtab", "bonuses", "✨ 隠し特典(" + b.active.length + "/" + SECRET_BONUSES.length + ")", "padding:5px 10px;border-radius:8px;border:1px solid #a855f7;background:" + (tab === "bonuses" ? "#7c3aed" : "#1e293b") + ";color:#fff;font-weight:700;cursor:pointer;"));
      _hdR.appendChild(_mkBtn("data-mact", "rand", "🎲 ランダム", "padding:5px 10px;border-radius:8px;border:1px solid #facc15;background:#854d0e;color:#fef08a;font-weight:700;cursor:pointer;"));
      _hdR.appendChild(_mkBtn("data-mact", "close", "✕", "padding:5px 10px;border-radius:8px;border:1px solid #94a3b8;background:#334155;color:#fff;cursor:pointer;"));
      _hd.appendChild(_hdL); _hd.appendChild(_hdR); box.appendChild(_hd);
      if (tab === "skins") {
        var _grid = document.createElement("div");
        _grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;";
        for (var i = 0; i < SKINS.length; i++) {
          var sk = SKINS[i];
          var isOwned = info.owned.indexOf(sk.id) !== -1;
          var isEq = info.current === sk.id;
          var tierCol = sk.tier === 4 ? "#facc15" : (sk.tier === 3 ? "#f472b6" : (sk.tier === 2 ? "#38bdf8" : "#94a3b8"));
          var btnLabel = isEq ? "✅ 装着中" : (isOwned ? "着替える" : (sk.special ? "🔒 特別条件" : (sk.price.toLocaleString() + "Gで購入")));
          var _sc = document.createElement("div");
          _sc.style.cssText = "background:rgba(15,23,42,.88);border:2px solid " + (isEq ? "#facc15" : tierCol) + ";border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;";
          var _top = document.createElement("div"); _top.style.cssText = "display:flex;align-items:center;gap:8px;";
          var _cv = document.createElement("canvas"); _cv.setAttribute("data-skin-cv", sk.id); _cv.width = 32; _cv.height = 32;
          _cv.style.cssText = "width:48px;height:48px;image-rendering:pixelated;background:rgba(30,41,59,.9);border-radius:8px;border:1px solid " + tierCol + ";";
          var _meta = document.createElement("div");
          var _tDiv = document.createElement("div"); _tDiv.style.cssText = "font-size:10px;color:" + tierCol + ";font-weight:700;"; _tDiv.textContent = "TIER " + sk.tier + (sk.special ? " ★特別" : "");
          var _nDiv = document.createElement("div"); _nDiv.style.cssText = "font-size:12.5px;font-weight:800;color:#f8fafc;"; _nDiv.textContent = sk.name;
          _meta.appendChild(_tDiv); _meta.appendChild(_nDiv);
          _top.appendChild(_cv); _top.appendChild(_meta);
          var _desc = document.createElement("div"); _desc.style.cssText = "font-size:10.5px;color:#cbd5e1;line-height:1.4;min-height:30px;"; _desc.textContent = sk.desc;
          var _act = document.createElement("button"); _act.type = "button"; _act.setAttribute("data-skin-act", sk.id);
          if (isEq) _act.disabled = true;
          _act.style.cssText = "margin-top:auto;padding:6px;border-radius:8px;border:none;font-weight:700;cursor:" + (isEq ? "default" : "pointer") + ";background:" + (isEq ? "#334155" : (isOwned ? "#0284c7" : "#ca8a04")) + ";color:#fff;";
          _act.textContent = btnLabel;
          _sc.appendChild(_top); _sc.appendChild(_desc); _sc.appendChild(_act); _grid.appendChild(_sc);
        }
        box.appendChild(_grid);
      } else {
        var _bGrid = document.createElement("div");
        _bGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;";
        for (var j = 0; j < SECRET_BONUSES.length; j++) {
          var sb = SECRET_BONUSES[j];
          var isOn = b.active.some(function (x) { return x.id === sb.id; });
          var _bc = document.createElement("div");
          _bc.style.cssText = "background:" + (isOn ? "rgba(30,58,138,.55)" : "rgba(15,23,42,.75)") + ";border:1px solid " + (isOn ? "#facc15" : "#475569") + ";border-radius:10px;padding:9px;";
          var _b1 = document.createElement("div"); _b1.style.cssText = "font-size:10px;color:" + (isOn ? "#fde047" : "#94a3b8") + ";font-weight:700;"; _b1.textContent = (isOn ? "✨ 発動中" : "🔒 未発動") + " ／ " + sb.cat;
          var _b2 = document.createElement("div"); _b2.style.cssText = "font-size:12.5px;font-weight:800;color:#f8fafc;margin:2px 0;"; _b2.textContent = sb.name;
          var _b3 = document.createElement("div"); _b3.style.cssText = "font-size:10.5px;color:#cbd5e1;"; _b3.textContent = "条件: " + sb.hint;
          var _b4 = document.createElement("div"); _b4.style.cssText = "font-size:10.5px;color:#7dd3fc;margin-top:3px;";
          _b4.textContent = "効果: " + (sb.atk ? "攻+" + sb.atk + " " : "") + (sb.def ? "守+" + sb.def + " " : "") + (sb.wis ? "知+" + sb.wis + " " : "") + (sb.expM > 1 ? "EXP+" + Math.round((sb.expM - 1) * 100) + "% " : "") + (sb.goldM > 1 ? "G+" + Math.round((sb.goldM - 1) * 100) + "%" : "");
          _bc.appendChild(_b1); _bc.appendChild(_b2); _bc.appendChild(_b3); _bc.appendChild(_b4); _bGrid.appendChild(_bc);
        }
        box.appendChild(_bGrid);
      }

      // プレビューキャンバス描画
      var cvs = box.querySelectorAll("canvas[data-skin-cv]");
      for (var ci = 0; ci < cvs.length; ci++) {
        var sid = cvs[ci].getAttribute("data-skin-cv");
        var src = drawHeroSkinCanvas(SKIN_BY_ID[sid], "down", 0);
        var g = cvs[ci].getContext && cvs[ci].getContext("2d");
        if (g && src) { g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0); }
      }
      var tBtns = box.querySelectorAll("[data-mtab]");
      for (var ti = 0; ti < tBtns.length; ti++) {
        tBtns[ti].addEventListener("click", function () { tab = this.getAttribute("data-mtab"); render(); });
      }
      var closeBtn = box.querySelector('[data-mact="close"]');
      if (closeBtn) closeBtn.addEventListener("click", close);
      var randBtn = box.querySelector('[data-mact="rand"]');
      if (randBtn) randBtn.addEventListener("click", function () {
        var owned = getOwnedSkinIds();
        if (owned.length > 0) {
          var pick = owned[Math.floor(Math.random() * owned.length)];
          buyOrEquipSkin(pick);
          render();
        }
      });
      var actBtns = box.querySelectorAll("[data-skin-act]");
      for (var ai = 0; ai < actBtns.length; ai++) {
        actBtns[ai].addEventListener("click", function () {
          var res = buyOrEquipSkin(this.getAttribute("data-skin-act"));
          if (SL.UI && SL.UI.showToast) {
            SL.UI.showToast(res.ok ? (res.bought ? ("✨『" + res.skin.name + "』を購入して着替えた！") : ("🎨『" + res.skin.name + "』に着替えた！")) : res.msg);
          }
          render();
        });
      }
    }
    render();
  }

  function installAll() {
    hookSprites();
    hookStats();
    hookRewards();
    hookStatusUI();
  }

  SL.V18HeroSkins = {
    _ver: 1,
    SKINS: SKINS,
    SECRET_BONUSES: SECRET_BONUSES,
    getOwnedSkinIds: getOwnedSkinIds,
    getCurrentSkin: getCurrentSkin,
    getCollectionRank: getCollectionRank,
    evaluateSecretBonuses: evaluateSecretBonuses,
    buyOrEquipSkin: buyOrEquipSkin,
    drawHeroSkinCanvas: drawHeroSkinCanvas,
    openModal: openModal,
    installAll: installAll
  };

  installAll();
  if (typeof setTimeout === "function") {
    var t = setTimeout(installAll, 450);
    if (t && t.unref) t.unref();
  }
})();
