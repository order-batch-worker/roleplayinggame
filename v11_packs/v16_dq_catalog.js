/* v16_dq_catalog.js - Classic RPG-scale Spells (60), Equipment & Items (90+), Stage Lock & Unlock, Economy */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.DQCatalog && SL.DQCatalog._ver === 1) return;

  var EXTRA_SKILLS = {
    // Phase 108: 単体(Lv1-10) -> 同種全員(Lv11-20) -> 同属性全員(Lv21-32) -> 複数属性全員(Lv33-41) -> 全員(Lv42+)
    "ひばな":           { mp: 2,  type: "magic", elem: "fire",    targetScope: "single",       power: 18,  learnLv: 1,  stageReq: 1,  cat: "攻撃", desc: "敵1体に小さな火の玉を放つ初級炎呪文（MP2）" },
    "同種共鳴波":       { mp: 4,  type: "magic", elem: "flash",   targetScope: "same_species", power: 38,  learnLv: 11, stageReq: 3,  cat: "攻撃", desc: "同じ種類の敵全員に共鳴波を放つ呪文（MP4）" },
    "ほのお":           { mp: 5,  type: "magic", elem: "fire",    targetScope: "same_species", power: 45,  learnLv: 12, stageReq: 3,  cat: "攻撃", desc: "同じ種類の敵全員を激しい炎で焼き払う中級炎呪文（MP5）" },
    "属性共鳴波":       { mp: 7,  type: "magic", elem: "prism",   targetScope: "same_attr",    power: 72,  learnLv: 21, stageReq: 6,  cat: "攻撃", desc: "選んだ相手と同じ属性の敵全員を貫く共鳴呪文（MP7）" },
    "紅蓮炎":           { mp: 8,  type: "magic", elem: "fire",    targetScope: "same_attr",    power: 88,  learnLv: 22, stageReq: 7,  cat: "攻撃", desc: "同じ属性の敵全員を紅蓮の火柱で貫く上級炎呪文（MP8）" },
    "クロス属性波":     { mp: 11, type: "magic", elem: "prism",   targetScope: "multi_attr",   multiAttrs: ["auto2"], power: 118, learnLv: 33, stageReq: 10, cat: "攻撃", desc: "選んだ属性と別の属性（計2属性）の敵全員を貫く呪文（MP11）" },
    "灼熱閃":           { mp: 12, type: "magic", elem: "fire",    targetScope: "multi_attr",   multiAttrs: ["算数・数学", "理科", "情報・技術"], power: 135, learnLv: 35, stageReq: 11, cat: "攻撃", desc: "理数・技術系＋選択属性の敵全員を焼く極大炎呪文（MP12）" },
    "れんごく火球":     { mp: 18, type: "magic", elem: "fire",    targetScope: "multi_attr",   multiAttrs: ["理科", "社会", "体育・保健体育", "家庭", "生活"], power: 195, learnLv: 41, stageReq: 15, cat: "攻撃", desc: "自然・社会・生活系＋選択属性の敵全員を包む神域炎呪文（MP18）" },
    "オールスター波":   { mp: 17, type: "magic", elem: "nova",    targetScope: "all",          power: 175, learnLv: 42, stageReq: 15, cat: "攻撃", desc: "星々の輝きで敵全員をまとめて貫く全体呪文（MP17）" },
    "しゃくねつ太陽":   { mp: 26, type: "magic", elem: "fire",    targetScope: "all",          power: 260, learnLv: 48, stageReq: 18, cat: "攻撃", desc: "小さな太陽を落とし敵全員を焼き尽くす究極呪文（MP26）" },

    "こおりつぶ":       { mp: 3,  type: "magic", elem: "ice",     targetScope: "single",       power: 24,  learnLv: 5,  stageReq: 2,  cat: "攻撃", desc: "敵1体を鋭い氷の礫で貫く初級氷呪文（MP3）" },
    "氷柱の槍":         { mp: 6,  type: "magic", elem: "ice",     targetScope: "same_species", power: 56,  learnLv: 15, stageReq: 4,  cat: "攻撃", desc: "同じ種類の敵全員に巨大な氷柱を落とす中級氷呪文（MP6）" },
    "吹雪の舞":         { mp: 11, type: "magic", elem: "ice",     targetScope: "same_attr",    power: 108, learnLv: 27, stageReq: 9,  cat: "攻撃", desc: "同じ属性の敵全員を極寒の吹雪で凍らせる上級氷呪文（MP11）" },
    "絶対零度":         { mp: 20, type: "magic", elem: "ice",     targetScope: "all",          power: 205, learnLv: 42, stageReq: 16, cat: "攻撃", desc: "敵全員を凍てつかせる神域氷呪文（MP20）" },

    "そよかぜ刃":       { mp: 3,  type: "magic", elem: "wind",    targetScope: "single",       power: 26,  learnLv: 7,  stageReq: 2,  cat: "攻撃", desc: "敵1体を鋭い風の刃で切り裂く初級風呪文（MP3）" },
    "つむじ風":         { mp: 6,  type: "magic", elem: "wind",    targetScope: "same_species", power: 60,  learnLv: 17, stageReq: 5,  cat: "攻撃", desc: "同じ種類の敵全員を竜巻で巻き上げる中級風呪文（MP6）" },
    "暴風嵐":           { mp: 12, type: "magic", elem: "wind",    targetScope: "same_attr",    power: 116, learnLv: 30, stageReq: 10, cat: "攻撃", desc: "同じ属性の敵全員を嵐で切り刻む上級風呪文（MP12）" },
    "真空竜巻":         { mp: 22, type: "magic", elem: "wind",    targetScope: "all",          power: 215, learnLv: 43, stageReq: 16, cat: "攻撃", desc: "敵全員を空間ごと切り裂く神域風呪文（MP22）" },

    "せんこう":         { mp: 3,  type: "magic", elem: "flash",   targetScope: "single",       power: 30,  learnLv: 4,  stageReq: 1,  cat: "攻撃", desc: "敵1体にまばゆい閃光を放つ初級光呪文（MP3）" },
    "いろどり閃光":     { mp: 5,  type: "magic", elem: "prism",   targetScope: "same_species", power: 48,  learnLv: 13, stageReq: 3,  cat: "攻撃", desc: "同じ種類の敵全員を七色の光波で貫く中級光呪文（MP5）" },
    "閃光波":           { mp: 8,  type: "magic", elem: "flash",   targetScope: "same_attr",    power: 78,  learnLv: 24, stageReq: 6,  cat: "攻撃", desc: "同じ属性の敵全員に光の衝撃波を浴びせる呪文（MP8）" },
    "光輪ノヴァ":       { mp: 14, type: "magic", elem: "nova",    targetScope: "multi_attr",   multiAttrs: ["音楽", "図画工作・美術", "体育・保健体育", "家庭"], power: 145, learnLv: 36, stageReq: 12, cat: "攻撃", desc: "表現・実技系＋選択属性の敵全員に光輪を放つ上級呪文（MP14）" },
    "ビッグバン光":     { mp: 24, type: "magic", elem: "nova",    targetScope: "all",          power: 235, learnLv: 47, stageReq: 18, cat: "攻撃", desc: "星誕生の閃光で敵全員を照らし貫く神域光呪文（MP24）" },

    "でんりゅう":       { mp: 4,  type: "magic", elem: "thunder", targetScope: "single",       power: 38,  learnLv: 9,  stageReq: 3,  cat: "攻撃", desc: "敵1体に鋭い電撃を放つ初級雷呪文（MP4）" },
    "ほしづち":         { mp: 7,  type: "magic", elem: "thunder", targetScope: "same_species", power: 68,  learnLv: 18, stageReq: 5,  cat: "攻撃", desc: "同じ種類の敵全員に星渡りの雷撃を落とす中級雷呪文（MP7）" },
    "らいめい閃":       { mp: 12, type: "magic", elem: "thunder", targetScope: "same_attr",    power: 112, learnLv: 26, stageReq: 8,  cat: "攻撃", desc: "同じ属性の敵全員に大雷鳴を落とす上級雷呪文（MP12）" },
    "星雷の極み":       { mp: 16, type: "magic", elem: "thunder", targetScope: "multi_attr",   multiAttrs: ["算数・数学", "理科", "情報・技術", "外国語・英語"], power: 160, learnLv: 38, stageReq: 13, cat: "攻撃", desc: "理数・英語・情報系＋選択属性の敵全員を貫く究極雷撃（MP16）" },
    "ギガ星雷":         { mp: 28, type: "magic", elem: "thunder", targetScope: "all",          power: 275, learnLv: 50, stageReq: 19, cat: "攻撃", desc: "銀河の雷を束ね敵全員を撃ち抜く最終雷呪文（MP28）" },

    "ことだま":         { mp: 3,  type: "magic", elem: "sonic",   targetScope: "single",       power: 28,  learnLv: 6,  stageReq: 2,  cat: "攻撃", desc: "敵1体を言葉の波動で貫く呪文（MP3）" },
    "スピーチ波":       { mp: 5,  type: "magic", elem: "sonic",   targetScope: "same_species", power: 48,  learnLv: 20, stageReq: 4,  cat: "攻撃", desc: "同じ種類の敵全員に響く音声衝撃波（MP5）" },
    "統合の光":         { mp: 10, type: "magic", elem: "nova",    targetScope: "same_attr",    power: 92,  learnLv: 29, stageReq: 7,  cat: "攻撃", desc: "同じ属性の敵全員を知恵の光線で貫く呪文（MP10）" },
    "重力波":           { mp: 14, type: "magic", elem: "nova",    targetScope: "multi_attr",   multiAttrs: ["国語", "社会", "外国語・英語", "生活"], power: 135, learnLv: 36, stageReq: 11, cat: "攻撃", desc: "文系・英語・生活系＋選択属性の敵全員を押し潰す呪文（MP14）" },
    "星渡りの極光":     { mp: 18, type: "magic", elem: "prism",   targetScope: "multi_attr",   multiAttrs: ["国語", "算数・数学", "理科", "社会", "外国語・英語"], power: 180, learnLv: 40, stageReq: 14, cat: "攻撃", desc: "5教科属性＋選択属性の敵全員に放つ極光奥義（MP18）" },
    "アストラルノヴァ": { mp: 24, type: "magic", elem: "nova",    targetScope: "all",          power: 230, learnLv: 45, stageReq: 17, cat: "攻撃", desc: "星海の極限エネルギーで敵全員を貫く神域魔法（MP24）" },
    "ブラックホール":   { mp: 30, type: "magic", elem: "nova",    targetScope: "all",          power: 295, learnLv: 52, stageReq: 20, cat: "攻撃", desc: "敵全員を呑み込む終極の重力魔法（MP30）" },

    "いやし":           { mp: 3,  type: "heal_one",      elem: "heal", power: 35,  learnLv: 1,  stageReq: 1,  cat: "回復", desc: "味方1人のHPを約35以上回復（MP3）" },
    "中いやし":         { mp: 5,  type: "heal_one",      elem: "heal", power: 85,  learnLv: 14,  stageReq: 3,  cat: "回復", desc: "味方1人のHPを約85以上回復（MP5）" },
    "大いやし":         { mp: 7,  type: "heal_one",      elem: "heal", power: 170, learnLv: 24, stageReq: 6,  cat: "回復", desc: "味方1人のHPを約170以上回復（MP7）" },
    "完全回復":         { mp: 10, type: "heal_full_one", elem: "heal", power: 9999,learnLv: 33, stageReq: 10, cat: "回復", desc: "味方1人のHPを完全回復（MP10）" },
    "いやしの調べ":     { mp: 8,  type: "heal_all",      elem: "heal", power: 55,  learnLv: 19, stageReq: 4,  cat: "回復", desc: "生きている味方全員のHPを約55以上回復（MP8）" },
    "えいよう満点":     { mp: 12, type: "heal_all",      elem: "heal", power: 105, learnLv: 26, stageReq: 7,  cat: "回復", desc: "生きている味方全員のHPを約105以上回復（MP12）" },
    "全体いやし":       { mp: 16, type: "heal_all",      elem: "heal", power: 180, learnLv: 30, stageReq: 11, cat: "回復", desc: "生きている味方全員のHPを約180以上回復（MP16）" },
    "完全いやし":       { mp: 24, type: "heal_full_all", elem: "heal", power: 9999,learnLv: 38, stageReq: 15, cat: "回復", desc: "生きている味方全員のHPを完全回復（MP24）" },

    "めざめの光":       { mp: 10, type: "revive",          elem: "revive", power: 0.5, chance: 0.50, learnLv: 18, stageReq: 5,  cat: "蘇生", desc: "倒れた味方1人を約50%の確率でHP半分蘇生（MP10）" },
    "いのちの星光":     { mp: 18, type: "revive",          elem: "revive", power: 1.0, chance: 1.00, learnLv: 34, stageReq: 10, cat: "蘇生", desc: "倒れた味方1人を確実にHP全快蘇生（MP18）" },
    "星海の祈り":       { mp: 30, type: "heal_revive_all", elem: "revive", power: 9999,chance: 1.00, learnLv: 44, stageReq: 16, cat: "蘇生", desc: "倒れた仲間も確実に蘇生し全員のHPを全回復（MP30）" },

    "まもりアップ":     { mp: 3,  type: "buff_def",  elem: "buff_def", power: 1.35, learnLv: 7,  stageReq: 2,  cat: "補助", desc: "味方全員の守備力を上げる（MP3）" },
    "ちからアップ":     { mp: 4,  type: "buff_atk",  elem: "buff_atk", power: 1.40, learnLv: 12,  stageReq: 3,  cat: "補助", desc: "味方全員の攻撃力を上げる（MP4）" },
    "はやての風":       { mp: 4,  type: "buff_spd",  elem: "buff_def", power: 1.30, learnLv: 16,  stageReq: 4,  cat: "補助", desc: "味方全員の回避＆会心率を高める（MP4）" },
    "魔力の防壁":       { mp: 5,  type: "buff_mdef", elem: "buff_def", power: 0.72, learnLv: 22, stageReq: 6,  cat: "補助", desc: "敵の特技・魔法ダメージを軽減する（MP5）" },
    "魔力集中":         { mp: 6,  type: "buff_wis",  elem: "buff_atk", power: 1.50, learnLv: 28, stageReq: 8,  cat: "補助", desc: "味方全員の呪文威力を大きく高める（MP6）" },
    "剛力覚醒":         { mp: 8,  type: "buff_atk",  elem: "buff_atk", power: 1.75, learnLv: 31, stageReq: 9,  cat: "補助", desc: "味方全員の攻撃力を大幅強化（MP8）" },
    "鉄壁の守り":       { mp: 8,  type: "buff_def",  elem: "buff_def", power: 1.70, learnLv: 35, stageReq: 12, cat: "補助", desc: "味方全員の守備力を鉄壁にする上級補助（MP8）" },
    "いのりの泉":       { mp: 0,  type: "regen_mp",  elem: "heal",     power: 25,   learnLv: 25, stageReq: 6,  cat: "補助", desc: "精神を統一し自分のMPとひPを回復する（MP0）" },

    "よろい砕き":       { mp: 3,  type: "debuff_def", elem: "earth",  power: 0.72, learnLv: 10,  stageReq: 3,  cat: "弱体", desc: "敵の守備力を下げる（MP3）" },
    "やいば封じ":       { mp: 4,  type: "debuff_atk", elem: "sonic",  power: 0.75, learnLv: 19, stageReq: 5,  cat: "弱体", desc: "敵の攻撃力を下げる（MP4）" },
    "まどろみの歌":     { mp: 4,  type: "status_sleep",elem: "sonic", chance: 0.62, learnLv: 14, stageReq: 6,  cat: "弱体", desc: "敵を眠らせ1〜2ターン行動不能にする（MP4）" },
    "幻影の霧":         { mp: 4,  type: "status_blind",elem: "prism", chance: 0.68, learnLv: 20, stageReq: 6,  cat: "弱体", desc: "敵の目をくらませ攻撃ミスを誘う（MP4）" },
    "呪文封じ":         { mp: 5,  type: "status_seal", elem: "flash", chance: 0.65, learnLv: 25, stageReq: 8,  cat: "弱体", desc: "敵の強力な特技・魔法を封じる（MP5）" },
    "装甲崩壊":         { mp: 8,  type: "debuff_def", elem: "earth",  power: 0.50, learnLv: 34, stageReq: 12, cat: "弱体", desc: "敵の守備力を半減させる上級弱体（MP8）" },

    "わりあい斬り":     { mp: 3,  type: "phys", elem: "slash", mult: 1.65, learnLv: 8,  stageReq: 2,  cat: "特技", desc: "弱点の割合を突く強打（MP3）" },
    "ちけい砕き":       { mp: 4,  type: "phys", elem: "earth", mult: 1.80, learnLv: 15,  stageReq: 4,  cat: "特技", desc: "大地を揺らす渾身の一撃（MP4）" },
    "れんぞくキック":   { mp: 4,  type: "phys", elem: "combo", mult: 1.90, learnLv: 21, stageReq: 5,  cat: "特技", desc: "素早い連続蹴り（MP4）" },
    "疾風二連斬り":     { mp: 6,  type: "phys", elem: "slash", mult: 2.15, hits: 2, learnLv: 27, stageReq: 7, cat: "特技", desc: "電光石火の2連撃。メタル系にも有効（MP6）" },
    "アルゴリズム斬り": { mp: 7,  type: "phys", elem: "slash", mult: 2.25, learnLv: 32, stageReq: 9,  cat: "特技", desc: "最適解を導く精密斬撃（MP7）" },
    "渾身の一撃":       { mp: 10, type: "phys", elem: "slash", mult: 2.80, metalCrit: 0.45, learnLv: 37, stageReq: 12, cat: "特技", desc: "外れることもあるが当たれば会心級の剛撃。メタル系に高確率貫通（MP10）" },
    "星剣一閃":         { mp: 16, type: "phys", elem: "slash", mult: 3.15, learnLv: 46, stageReq: 17, cat: "特技", desc: "星光を刃に宿す究極剣技（MP16）" },

    "幾何星光波":       { mp: 34, type: "magic", elem: "prism",   targetScope: "all", power: 420,  learnLv: 120,  stageReq: 25, cat: "攻撃", desc: "【第3星域奥義】幾何学の光格子で敵全員を貫く上位全体呪文（MP34）" },
    "生命交響フレア":   { mp: 40, type: "magic", elem: "nova",    targetScope: "all", power: 640,  learnLv: 300,  stageReq: 35, cat: "攻撃", desc: "【第4星域奥義】生命の和音と星光で敵全員を包む大呪文（MP40）" },
    "量子超新星":       { mp: 46, type: "magic", elem: "thunder", targetScope: "all", power: 920,  learnLv: 520,  stageReq: 45, cat: "攻撃", desc: "【第5星域奥義】量子演算で超新星を収束し敵全員を撃ち抜く（MP46）" },
    "三代星域エクシード":{ mp: 52, type: "magic", elem: "nova",   targetScope: "all", power: 1280, learnLv: 800,  stageReq: 55, cat: "攻撃", desc: "【第6星域奥義】三代の知恵を束ね敵全員へ放つ終極星光（MP52）" },
    "千星創世ノヴァ":   { mp: 60, type: "magic", elem: "nova",    targetScope: "all", power: 2200, learnLv: 1000, stageReq: 60, lv1000Only: true, cat: "究極", desc: "【Lv.1000限定究極呪文】千の星々の知恵で敵全員を貫き、同時に味方全員のHPも30%回復する伝説奥義（MP60）" },

    "どくのトゲ":       { mp: 3,  type: "phys", elem: "poison", targetScope: "single", mult: 1.38, poisonChance: 0.58, learnLv: 4, stageReq: 1, cat: "毒技", desc: "【毒単体攻撃】毒属性の鋭い一撃で敵1体を攻撃し高確率で毒にする（MP3）" },
    "ポイズンボルト":   { mp: 4,  type: "magic", elem: "poison", targetScope: "single", power: 28, poisonChance: 0.68, learnLv: 6, stageReq: 2, cat: "毒呪", desc: "【毒単体呪文】敵1体に毒属性の光弾を放ち毒状態にする（毒中の敵に1.35倍・MP4）" },
    "ヴェノムミスト":   { mp: 8,  type: "magic", elem: "poison", targetScope: "all", power: 54, poisonChance: 0.62, learnLv: 14, stageReq: 3, cat: "毒呪", desc: "【毒全体呪文】敵全員を紫の毒霧で包み、毒属性ダメージ＆毒状態にする（MP8）" },
    "毒針乱舞":         { mp: 7,  type: "phys", elem: "poison", targetScope: "all", mult: 1.48, poisonChance: 0.52, learnLv: 15, stageReq: 3, cat: "毒技", desc: "【毒全体攻撃】無数の毒針で敵全員を切り裂き毒状態にする（MP7）" },
    "星毒の嵐":         { mp: 16, type: "magic", elem: "poison", targetScope: "all", power: 148, poisonChance: 0.78, poisonHeavy: true, learnLv: 32, stageReq: 10, cat: "毒呪", desc: "【上級毒全体呪文】敵全員に猛毒の嵐を浴びせる毒属性奥義（MP16）" },
    "きよめの光":       { mp: 2,  type: "cure_poison_one", elem: "heal", power: 22, learnLv: 3, stageReq: 1, fieldUsable: true, cat: "解毒", desc: "【毒回復呪文】味方1人の毒を浄化しHPも約22回復する（戦闘・フィールド両用・MP2）" },
    "浄化の歩み":       { mp: 3,  type: "poison_ward", elem: "buff", fieldSteps: 35, poisonWardTurns: 5, learnLv: 5, stageReq: 1, fieldUsable: true, cat: "対毒", desc: "【毒回避呪文】戦闘中は5ターン味方全員の毒を完全回避！フィールドでは35歩の間 毒の沼地を無効化（MP3）" },
    "聖域の浄化":       { mp: 6,  type: "cure_poison_all", elem: "heal", power: 45, poisonWardTurns: 4, learnLv: 12, stageReq: 3, fieldUsable: true, cat: "解毒", desc: "【全体毒回復呪文】味方全員の毒を浄化しHPを回復、さらに4ターン毒回避バリアを張る（MP6）" },
    "もうどくの霧":     { mp: 6,  type: "magic", elem: "poison", targetScope: "all", power: 38, poisonChance: 0.52, poisonHeavy: true, enemyOnly: true, learnLv: 999, stageReq: 3, cat: "敵毒", desc: "敵専用の全体毒ブレス" },
    "ヴェノムファング": { mp: 5,  type: "phys", elem: "poison", targetScope: "single", mult: 1.45, poisonChance: 0.65, poisonHeavy: true, enemyOnly: true, learnLv: 999, stageReq: 3, cat: "敵毒", desc: "敵専用の猛毒牙攻撃" },
    "かえん斬り":       { mp: 4,  type: "phys", elem: "fire", targetScope: "single", mult: 1.42, statusKind: "burn", statusChance: 0.62, learnLv: 6, stageReq: 2, cat: "異常", desc: "【炎＋やけど単体技】炎をまとった斬撃で攻撃し高確率でやけど（攻撃↓＆継続ダメ）にする（MP4）" },
    "しびれ斬り":       { mp: 4,  type: "phys", elem: "thunder", targetScope: "single", mult: 1.38, statusKind: "paralyze", statusChance: 0.52, learnLv: 7, stageReq: 2, cat: "異常", desc: "【雷＋まひ単体技】雷撃の一閃で敵1体を攻撃し、高確率でまひ状態にする（MP4）" },
    "スパークボルト":   { mp: 5,  type: "magic", elem: "thunder", targetScope: "single", power: 36, statusKind: "paralyze", statusChance: 0.58, learnLv: 11, stageReq: 3, cat: "異常", desc: "【雷＋まひ呪文】敵1体に電撃を放ちまひにする（まひ中の敵へ感電追撃1.3倍・MP5）" },
    "星眠の調べ":       { mp: 7,  type: "magic", elem: "sonic", targetScope: "all", power: 32, statusKind: "sleep", statusChance: 0.55, learnLv: 16, stageReq: 4, cat: "異常", desc: "【全体ねむり呪文】美しい星音で敵全員を攻撃しつつ眠らせる（眠る敵へ次撃1.35倍・MP7）" },
    "紅蓮の火柱":       { mp: 9,  type: "magic", elem: "fire", targetScope: "all", power: 62, statusKind: "burn", statusChance: 0.58, learnLv: 17, stageReq: 4, cat: "異常", desc: "【全体炎＋やけど呪文】敵全員を火柱で焼き払い、やけど状態にする（氷・風追撃で1.35倍・MP9）" },
    "めざめの鐘":       { mp: 3,  type: "cure_status_one", cureKinds: ["sleep","paralyze","burn","poison"], elem: "heal", power: 28, learnLv: 6, stageReq: 2, fieldUsable: true, cat: "浄化", desc: "【状態異常回復】味方1人のねむり・まひ・やけど・毒をすべて治しHPも回復する（MP3）" },
    "星護のベール":     { mp: 5,  type: "status_ward", elem: "buff", wardTurns: 5, learnLv: 10, stageReq: 3, cat: "護法", desc: "【異常回避バリア】5ターン味方全員のねむり・まひ・やけど・毒を完全回避する（MP5）" },
    "光のオーラ浄化":   { mp: 9,  type: "cure_status_all", cureKinds: "all", elem: "heal", power: 60, wardTurns: 3, learnLv: 20, stageReq: 5, fieldUsable: true, cat: "浄化", desc: "【全体状態異常回復】味方全員の全状態異常を浄化しHP回復＋3ターン星護のベールを展開（MP9）" },
    "ねむりの粉":       { mp: 4,  type: "magic", elem: "sonic", targetScope: "single", power: 18, statusKind: "sleep", statusChance: 0.36, enemyOnly: true, learnLv: 999, stageReq: 2, cat: "敵異常", desc: "敵専用の睡眠スキル" },
    "しびれ放電":       { mp: 5,  type: "magic", elem: "thunder", targetScope: "single", power: 26, statusKind: "paralyze", statusChance: 0.40, enemyOnly: true, learnLv: 999, stageReq: 2, cat: "敵異常", desc: "敵専用の麻痺スキル" },
    "しゃくねつ炎":     { mp: 6,  type: "magic", elem: "fire", targetScope: "all", power: 34, statusKind: "burn", statusChance: 0.44, enemyOnly: true, learnLv: 999, stageReq: 2, cat: "敵異常", desc: "敵専用の火傷ブレス" },

    "ほしとび":         { mp: 0,  type: "zoom", elem: "flash", fieldOnly: true, learnLv: 1, stageReq: 1, cat: "移動", desc: "一度訪れた村・都・ダンジョンへ瞬時に移動（MP0）" }
  };

  var SPELL_ORDER = Object.keys(EXTRA_SKILLS);

  var CATALOG_ITEMS = {
    "かいふく草":       { price: 10,    stageReq: 1,  type: "heal_hp",      power: 35,   usableField: true,  usableBattle: true, desc: "味方1人のHPを35回復（戦闘中はひP+1）" },
    "どくけし草":       { price: 12,    stageReq: 1,  type: "cure_poison",  power: 10,   usableField: true,  usableBattle: true, desc: "【毒回復アイテム】味方1人の毒状態をすっきり治しHPも10回復する。" },
    "星露の解毒薬":     { price: 75,    stageReq: 2,  type: "cure_poison_all", power: 45, wardTurns: 2, usableField: true, usableBattle: true, desc: "【全体毒回復アイテム】味方全員の毒を治しHPを45回復（戦闘中は2ターン毒回避バリア付）。" },
    "めざまし草":       { price: 16,    stageReq: 1,  type: "cure_status", cureKinds: ["sleep"], power: 12, usableField: false, usableBattle: true, desc: "【睡眠回復】味方1人のねむりを即座に覚ましHPを12回復する。" },
    "しびれ消し草":     { price: 20,    stageReq: 2,  type: "cure_status", cureKinds: ["paralyze"], power: 15, usableField: false, usableBattle: true, desc: "【麻痺回復】味方1人のまひを解きHPを15回復する。" },
    "ひんやり軟膏":     { price: 22,    stageReq: 2,  type: "cure_status", cureKinds: ["burn"], power: 18, usableField: false, usableBattle: true, desc: "【火傷回復】味方1人のやけどを冷やして治しHPを18回復する。" },
    "星輝の万能薬":     { price: 140,   stageReq: 3,  type: "cure_status_all", cureKinds: "all", power: 60, wardTurns: 3, usableField: true, usableBattle: true, desc: "【万能浄化アイテム】味方全員のねむり・まひ・やけど・毒を全解除＆HP60回復＆3T異常回避バリア！" },
    "上かいふく草":     { price: 40,    stageReq: 3,  type: "heal_hp",      power: 90,   usableField: true,  usableBattle: true, desc: "味方1人のHPを90回復" },
    "特上かいふく草":   { price: 120,   stageReq: 6,  type: "heal_hp",      power: 180,  usableField: true,  usableBattle: true, desc: "味方1人のHPを180回復" },
    "極上いやし草":     { price: 360,   stageReq: 10, type: "heal_hp",      power: 400,  usableField: true,  usableBattle: true, desc: "味方1人のHPを400回復する最高級薬草" },
    "いやしの風草":     { price: 180,   stageReq: 5,  type: "heal_all_hp",  power: 85,   usableField: true,  usableBattle: true, desc: "生きている味方全員のHPを85回復" },
    "世界樹のしずく":   { price: 2400,  stageReq: 12, type: "heal_all_hp",  power: 9999, usableField: true,  usableBattle: true, desc: "生きている味方全員のHPを完全回復する奇跡のしずく" },
    "ちえのしずく":     { price: 90,    stageReq: 2,  type: "heal_mp",      power: 28,   usableField: true,  usableBattle: true, desc: "味方1人のMPを28・ひPを8回復" },
    "まほうの聖水":     { price: 320,   stageReq: 7,  type: "heal_mp",      power: 75,   usableField: true,  usableBattle: true, desc: "味方1人のMPを75・ひPを12回復" },
    "星精の霊水":     { price: 1800,  stageReq: 12, type: "heal_mp",      power: 999,  usableField: true,  usableBattle: true, desc: "味方1人のMP・ひPを完全回復" },
    "星くずの霊薬":     { price: 950,   stageReq: 8,  type: "elixir_all",   power: 180,  usableField: true,  usableBattle: true, desc: "生きている味方全員のHP180・MP50・ひP12回復" },
    "星界の秘薬":       { price: 3200,  stageReq: 13, type: "elixir_all",   power: 450,  usableField: true,  usableBattle: true, desc: "生きている味方全員のHP450・MP120・ひP全回復" },
    "めぶきの葉":       { price: 3000,  stageReq: 6,  type: "revive",       power: 9999, usableField: true,  usableBattle: true, desc: "【希少蘇生】倒れた味方1人を確実にHP全快で蘇生" },
    "聖なる灰":         { price: 5500,  stageReq: 14, type: "revive_all",   power: 9999, usableField: true,  usableBattle: true, desc: "【至高蘇生】倒れた仲間全員をHP半分で蘇生する聖灰" },
    "戦いの太鼓":       { price: 240,   stageReq: 4,  type: "item_buff_atk",power: 1.45, usableField: false, usableBattle: true, desc: "【戦闘補助】味方全員の攻撃力を大幅UP！" },
    "守護の星結晶":     { price: 220,   stageReq: 4,  type: "item_buff_def",power: 1.45, usableField: false, usableBattle: true, desc: "【戦闘補助】味方全員の守備力を大幅UP！" },
    "賢者の星石":       { price: 480,   stageReq: 8,  type: "item_buff_wis",power: 1.50, usableField: false, usableBattle: true, desc: "【戦闘補助】味方全員の呪文威力を1.5倍にする" },
    "装甲砕きの楔":     { price: 200,   stageReq: 4,  type: "item_debuff_def",power: 0.65,usableField: false, usableBattle: true, desc: "【戦闘弱体】敵の守備力を大きく下げて物理ダメージUP！" },
    "威圧の角笛":       { price: 260,   stageReq: 5,  type: "item_debuff_atk",power: 0.72,usableField: false, usableBattle: true, desc: "【戦闘弱体】敵の攻撃力を下げて被ダメージを軽減！" },
    "ねむりの星粉":     { price: 160,   stageReq: 3,  type: "item_sleep",   chance: 0.72, usableField: false, usableBattle: true, desc: "【戦闘妨害】敵を高確率で眠らせ行動を止める！" },
    "幻惑の煙玉":       { price: 180,   stageReq: 4,  type: "item_blind",   chance: 0.78, usableField: false, usableBattle: true, desc: "【戦闘妨害】敵の視界を奪い攻撃ミスを誘発！" },
    "火炎の星結晶":     { price: 150,   stageReq: 3,  type: "item_dmg",     power: 65,   usableField: false, usableBattle: true, desc: "【戦闘攻撃】投げて敵に炎の65ダメージ！" },
    "星雷の魔石":       { price: 780,   stageReq: 9,  type: "item_dmg",     power: 210,  usableField: false, usableBattle: true, desc: "【戦闘攻撃】強大な雷撃で敵に210ダメージ！" },
    "メタル封じのすず": { price: 480,   stageReq: 4,  type: "metal_seal",   power: 1,    usableField: false, usableBattle: true, desc: "【対メタル】メタル系の逃走を完全阻止＆ダメージ通りやすくする！" },
    "銀砕きの星砂":     { price: 680,   stageReq: 5,  type: "metal_damage", power: 35,   usableField: false, usableBattle: true, desc: "【対メタル】メタル系にも6〜10の確定貫通ダメージ！" },
    "ひらめきの種":     { price: 0,     stageReq: 1,  type: "buff_wis",     power: 2,    usableField: true,  usableBattle: false, desc: "主人公のちえを永久に+2上げる。" },
    "星くずドロップS":  { price: 450,   stageReq: 1,  type: "exp_candy",    power: 150,  usableField: true,  usableBattle: true,  desc: "【経験値アイテム】味方1人の経験値を+150増やす星光のドロップ。" },
    "星あかりドロップM":{ price: 2800,  stageReq: 6,  type: "exp_candy",    power: 1200, usableField: true,  usableBattle: true,  desc: "【経験値アイテム】味方1人の経験値を+1,200増やす澄んだ星あめ。" },
    "銀河きらめきドロップL":{ price: 18000, stageReq: 15, type: "exp_candy", power: 12000, usableField: true, usableBattle: true, desc: "【経験値アイテム】味方1人の経験値を+12,000増やす大粒の星あめ。" },
    "星雲ビッグドロップXL":{ price: 120000, stageReq: 30, type: "exp_candy", power: 120000, usableField: true, usableBattle: true, desc: "【経験値アイテム】味方1人の経験値を+120,000増やす極上の星雲あめ。" },
    "みちびきの星粒":   { price: 250000, stageReq: 20, type: "level_up_candy", power: 1, usableField: true, usableBattle: true, desc: "【レベルアップ秘宝】味方1人のレベルを確実に+1上げる神秘の星粒（Lv.1000まで）。" },

    "ひのきの棒":       { price: 35,     stageReq: 1,  type: "weapon", atk: 4,   def: 0,  wis: 0,  desc: "【武器 S1】攻+4。旅立ちの素朴な木の棒。" },
    "こんぼう":         { price: 75,     stageReq: 1,  type: "weapon", atk: 7,   def: 0,  wis: 0,  desc: "【武器 S1】攻+7。ずっしり重い樫のこんぼう。" },
    "青銅の剣":         { price: 140,    stageReq: 1,  type: "weapon", atk: 10,  def: 0,  wis: 0,  desc: "【武器 S1】攻+10。扱いやすく堅実な剣。" },
    "知恵のタクト":     { price: 220,    stageReq: 2,  type: "weapon", atk: 8,   def: 0,  wis: 12, desc: "【武器 S2】攻+8 知+12。呪文威力を高める杖。" },
    "くさりがま":       { price: 320,    stageReq: 2,  type: "weapon", atk: 15,  def: 0,  wis: 2,  desc: "【武器 S2】攻+15 知+2。祠攻略に頼れる鉄武器。" },
    "鉄のやり":         { price: 520,    stageReq: 3,  type: "weapon", atk: 20,  def: 1,  wis: 2,  desc: "【武器 S3】攻+20 守+1 知+2。統合の大陸の定番槍。" },
    "鋼の剣":           { price: 720,    stageReq: 3,  type: "weapon", atk: 24,  def: 1,  wis: 2,  desc: "【武器 S3】攻+24 守+1 知+2。鍛え抜かれた鋼の名剣。" },
    "統合の杖":         { price: 960,    stageReq: 4,  type: "weapon", atk: 16,  def: 2,  wis: 24, desc: "【武器 S4】攻+16 守+2 知+24。青の塔向け魔道杖。" },
    "はじゃの剣":       { price: 1350,   stageReq: 4,  type: "weapon", atk: 31,  def: 2,  wis: 6,  desc: "【武器 S4】攻+31 守+2 知+6。邪気を払う白銀の剣。" },
    "バトルアックス":   { price: 2100,   stageReq: 5,  type: "weapon", atk: 38,  def: 2,  wis: 4,  desc: "【武器 S5】攻+38 守+2 知+4。緑の塔の重装甲を砕く戦斧。" },
    "賢者のロッド":     { price: 2400,   stageReq: 5,  type: "weapon", atk: 22,  def: 4,  wis: 34, desc: "【武器 S5】攻+22 守+4 知+34。探究の知恵が宿る杖。" },
    "ほのおの剣":       { price: 3400,   stageReq: 6,  type: "weapon", atk: 46,  def: 3,  wis: 10, desc: "【武器 S6】攻+46 守+3 知+10。炎を纏う名剣。" },
    "星渡りの剣":       { price: 4200,   stageReq: 6,  type: "weapon", atk: 50,  def: 4,  wis: 14, desc: "【武器 S6】攻+50 守+4 知+14。三代に伝わる星の剣。" },
    "メタルキラーの剣": { price: 3800,   stageReq: 5,  type: "weapon", atk: 42,  def: 4,  wis: 8,  desc: "【対メタル武器 S5】攻+42。メタル系に確実ダメージ＆会心率35%！" },
    "竜砕きの大剣":   { price: 5600,   stageReq: 7,  type: "weapon", atk: 58,  def: 5,  wis: 12, desc: "【武器 S7】攻+58 守+5 知+12。魔城の竜族を討つ大剣。" },
    "総合発揮の杖":     { price: 6800,   stageReq: 7,  type: "weapon", atk: 36,  def: 6,  wis: 48, desc: "【伝説武器 S7】攻+36 守+6 知+48。魔城戦の魔導要。" },
    "ふぶきの剣":       { price: 8200,   stageReq: 8,  type: "weapon", atk: 66,  def: 6,  wis: 18, desc: "【武器 S8】攻+66 守+6 知+18。吹雪を纏う氷剣。" },
    "三代継承の聖剣":   { price: 9800,   stageReq: 8,  type: "weapon", atk: 72,  def: 8,  wis: 24, desc: "【伝説武器 S8】攻+72 守+8 知+24。魔王決戦の聖剣。" },
    "星銀の穿槍":   { price: 11500,  stageReq: 8,  type: "weapon", atk: 68,  def: 6,  wis: 14, desc: "【対メタル上位 S8】攻+68。メタル系に55%で会心貫通！" },
    "疾風の星剣":   { price: 14500,  stageReq: 9,  type: "weapon", atk: 80,  def: 8,  wis: 26, desc: "【神域武器 S9】攻+80 守+8 知+26。蒼穹を裂く疾風剣。" },
    "アカシックの宝剣": { price: 16500,  stageReq: 9,  type: "weapon", atk: 84,  def: 10, wis: 34, desc: "【神域武器 S9】攻+84 守+10 知+34（裏①制覇またはS9解放）。" },
    "きせきの聖剣":     { price: 21000,  stageReq: 10, type: "weapon", atk: 90,  def: 12, wis: 36, desc: "【神域武器 S10】攻+90 守+12 知+36。真理の深淵向け聖剣。" },
    "真理の聖杖":       { price: 22500,  stageReq: 10, type: "weapon", atk: 60,  def: 12, wis: 74, desc: "【神域武器 S10】攻+60 守+12 知+74（裏②制覇またはS10解放）。" },
    "王者の星剣":       { price: 29500,  stageReq: 11, type: "weapon", atk: 98,  def: 14, wis: 42, desc: "【神域武器 S11】攻+98 守+14 知+42。星海の神殿を征す王剣。" },
    "白銀の氷刃":       { price: 36000,  stageReq: 12, type: "weapon", atk: 104, def: 15, wis: 46, desc: "【星域武器 S12】攻+104 守+15 知+46。S13ボスの炎壁を破る。" },
    "マグマブレイド":   { price: 49000,  stageReq: 13, type: "weapon", atk: 112, def: 16, wis: 50, desc: "【星域武器 S13】攻+112 守+16 知+50。紅蓮の溶岩刃。" },
    "嵐雷の双剣":       { price: 66000,  stageReq: 14, type: "weapon", atk: 118, def: 18, wis: 56, desc: "【星域武器 S14】攻+118 守+18 知+56。S15ボスの時空壁を破る。" },
    "クロノエッジ":     { price: 88000,  stageReq: 15, type: "weapon", atk: 124, def: 20, wis: 62, desc: "【星域武器 S15】攻+124 守+20 知+62。時空を断つ歯車剣。" },
    "共鳴の音叉杖":     { price: 118000, stageReq: 16, type: "weapon", atk: 114, def: 22, wis: 92, desc: "【星域武器 S16】攻+114 守+22 知+92。S16ボスの音壁を破る。" },
    "世界樹の大剣":     { price: 155000, stageReq: 17, type: "weapon", atk: 134, def: 24, wis: 74, desc: "【星域武器 S17】攻+134 守+24 知+74。生命の力を宿す聖剣。" },
    "量子の光剣":       { price: 205000, stageReq: 18, type: "weapon", atk: 142, def: 26, wis: 84, desc: "【星域武器 S18】攻+142 守+26 知+84。S18ボスの暗号装甲を貫く。" },
    "銀河の審判剣":     { price: 265000, stageReq: 19, type: "weapon", atk: 150, def: 28, wis: 92, desc: "【星域武器 S19】攻+150 守+28 知+92。星審の裁きを下す大剣。" },
    "創星剣オメガ":     { price: 340000, stageReq: 20, type: "weapon", atk: 162, def: 32, wis: 108,desc: "【究極武器 S20】攻+162 守+32 知+108。S20真ボスの結界を破る。" },
    "ロト星渡りの神剣": { price: 420000, stageReq: 20, type: "weapon", atk: 175, def: 36, wis: 116,desc: "【至高武器 S20】攻+175 守+36 知+116。第2星域最強の伝説神剣。" },
    "幾何結晶の星剣":   { price: 460000, stageReq: 22, type: "weapon", atk: 220, def: 45, wis: 140,desc: "【第3星域武器 S22】攻+220 守+45 知+140。多面体結界を断つ結晶剣。" },
    "時空羅針の大剣":   { price: 620000, stageReq: 27, type: "weapon", atk: 310, def: 65, wis: 200,desc: "【第3星域武器 S27】攻+310 守+65 知+200。時空潮流を操る大剣。" },
    "響鳴ハーモニー杖": { price: 860000, stageReq: 33, type: "weapon", atk: 390, def: 90, wis: 340,desc: "【第4星域武器 S33】攻+390 守+90 知+340。生命の和音が宿る聖杖。" },
    "生命創律の神剣":   { price: 1180000,stageReq: 40, type: "weapon", atk: 510, def: 120,wis: 360,desc: "【第4星域武器 S40】攻+510 守+120 知+360。第4星域を征す生命剣。" },
    "量子光波ブレイド": { price: 1480000,stageReq: 43, type: "weapon", atk: 660, def: 150,wis: 470,desc: "【第5星域武器 S43】攻+660 守+150 知+470。光速演算で装甲を貫く剣。" },
    "星間演算の聖槍":   { price: 2050000,stageReq: 50, type: "weapon", atk: 840, def: 190,wis: 610,desc: "【第5星域武器 S50】攻+840 守+190 知+610。第5星域制覇の量子槍。" },
    "天の川インフィニット剣":{ price: 2650000,stageReq: 54, type: "weapon", atk: 1040,def: 240,wis: 760,desc: "【第6星域武器 S54】攻+1040 守+240 知+760。銀河の光を束ねた神剣。" },
    "創星終極剣インフィニティ":{ price: 3800000,stageReq: 60, type: "weapon", atk: 1360,def: 340,wis: 1020,desc: "【真・最終武器 S60】攻+1360 守+340 知+1020。全60ステージ最強の神剣。" },

    "ぬのの服":         { price: 30,     stageReq: 1,  type: "armor", atk: 0,  def: 4,   wis: 0,  desc: "【防具 S1】守+4。動きやすい布の服。" },
    "ヴェノムダガー":   { price: 210,    stageReq: 2,  type: "weapon", atk: 14, def: 0, wis: 4, elem: "poison", poisonChance: 0.35, desc: "【毒属性武器 S2】攻+14 知+4。通常攻撃が毒属性になり35%で敵を毒状態にする。" },
    "旅人の服":         { price: 110,    stageReq: 1,  type: "armor", atk: 0,  def: 8,   wis: 2,  desc: "【防具 S1】守+8 知+2。丈夫な旅装束。" },
    "毒よけのマント":   { price: 180,    stageReq: 1,  type: "armor", atk: 0,  def: 10,  wis: 4,  poisonResist: 0.85, swampImmune: true, desc: "【毒対策防具 S1】守+10 知+4。毒回避率85%＆毒の沼地ダメージを完全無効化！" },
    "浄星の聖衣":       { price: 1650,   stageReq: 4,  type: "armor", atk: 2,  def: 32,  wis: 18, poisonResist: 1.0,  swampImmune: true, desc: "【毒無効防具 S4】攻+2 守+32 知+18。すべての毒付与と毒の沼地を100%無効化する聖衣！" },
    "フレイムエッジ":   { price: 420,    stageReq: 3,  type: "weapon", atk: 21, def: 0,  wis: 5,  elem: "fire", statusKind: "burn", statusChance: 0.35, desc: "【炎属性武器 S3】攻+21 知+5。通常攻撃が炎属性になり35%で敵をやけどにする！" },
    "星眠のフルート杖": { price: 520,    stageReq: 3,  type: "weapon", atk: 16, def: 0,  wis: 22, elem: "sonic", statusKind: "sleep", statusChance: 0.30, desc: "【睡眠武器 S3】攻+16 知+22。通常攻撃で30%の確率で敵を眠らせる音律杖。" },
    "サンダーランス":   { price: 980,    stageReq: 4,  type: "weapon", atk: 34, def: 0,  wis: 8,  elem: "thunder", statusKind: "paralyze", statusChance: 0.32, desc: "【雷属性武器 S4】攻+34 知+8。通常攻撃が雷属性になり32%で敵をまひさせる！" },
    "目覚めの頭巾":     { price: 260,    stageReq: 2,  type: "armor",  atk: 0,  def: 13, wis: 6,  sleepResist: 0.90, desc: "【睡眠対策防具 S2】守+13 知+6。ねむり回避率90%の清涼頭巾！" },
    "絶縁の雷マント":   { price: 620,    stageReq: 3,  type: "armor",  atk: 0,  def: 21, wis: 8,  paralyzeResist: 0.90, desc: "【麻痺対策防具 S3】守+21 知+8。まひ回避率90%の絶縁マント！" },
    "耐熱の氷織衣":     { price: 680,    stageReq: 3,  type: "armor",  atk: 0,  def: 22, wis: 10, burnResist: 0.90, desc: "【火傷対策防具 S3】守+22 知+10。やけど回避率90%の冷気織衣！" },
    "星守護のティアラ鎧":{ price: 3600,  stageReq: 6,  type: "armor",  atk: 4,  def: 46, wis: 20, allStatusResist: 0.85, poisonResist: 0.85, swampImmune: true, desc: "【全異常対策防具 S6】攻+4 守+46 知+20。ねむり・まひ・やけど・毒を85%回避＆毒沼無効！" },
    "皮のよろい":       { price: 240,    stageReq: 2,  type: "armor", atk: 0,  def: 13,  wis: 0,  desc: "【防具 S2】守+13。祠の敵の攻撃を和らげる革鎧。" },
    "学者のローブ":     { price: 340,    stageReq: 2,  type: "armor", atk: 0,  def: 12,  wis: 12, desc: "【防具 S2】守+12 知+12。魔法使いに最適なローブ。" },
    "くさりかたびら":   { price: 540,    stageReq: 3,  type: "armor", atk: 0,  def: 19,  wis: 2,  desc: "【防具 S3】守+19 知+2。統合の大陸の定番防具。" },
    "鉄の胸当て":       { price: 780,    stageReq: 3,  type: "armor", atk: 0,  def: 24,  wis: 2,  desc: "【防具 S3】守+24 知+2。頼もしい堅固な防具。" },
    "みかわしの服":     { price: 1150,   stageReq: 4,  type: "armor", atk: 2,  def: 28,  wis: 8,  desc: "【防具 S4】攻+2 守+28 知+8。軽やかで避けやすい服。" },
    "魔法の法衣":       { price: 1550,   stageReq: 4,  type: "armor", atk: 0,  def: 30,  wis: 18, desc: "【防具 S4】守+30 知+18。青の塔の魔法に強い法衣。" },
    "はがねの鎧":       { price: 2250,   stageReq: 5,  type: "armor", atk: 2,  def: 38,  wis: 4,  desc: "【防具 S5】攻+2 守+38 知+4。緑の塔に耐える鋼鉄鎧。" },
    "光のマント":       { price: 3200,   stageReq: 6,  type: "armor", atk: 2,  def: 44,  wis: 18, desc: "【防具 S6】攻+2 守+44 知+18。星光を宿すマント。" },
    "まほうのよろい":   { price: 3900,   stageReq: 6,  type: "armor", atk: 4,  def: 48,  wis: 14, desc: "【防具 S6】攻+4 守+48 知+14。魔力耐性に優れる騎士鎧。" },
    "竜鱗の重鎧":   { price: 5800,   stageReq: 7,  type: "armor", atk: 5,  def: 56,  wis: 16, desc: "【防具 S7】攻+5 守+56 知+16。竜鱗で鍛えた重鎧。" },
    "統合の聖鎧":       { price: 8400,   stageReq: 8,  type: "armor", atk: 8,  def: 66,  wis: 24, desc: "【伝説防具 S8】攻+8 守+66 知+24。魔王決戦の聖鎧。" },
    "水のはごろも":     { price: 10500,  stageReq: 8,  type: "armor", atk: 4,  def: 62,  wis: 38, desc: "【伝説防具 S8】攻+4 守+62 知+38。炎と氷を和らげる羽衣。" },
    "やいばの星鎧":     { price: 14000,  stageReq: 9,  type: "armor", atk: 12, def: 74,  wis: 26, desc: "【神域防具 S9】攻+12 守+74 知+26。反撃の刃を仕込んだ鎧。" },
    "神秘の星鎧":       { price: 19500,  stageReq: 10, type: "armor", atk: 14, def: 82,  wis: 34, desc: "【神域防具 S10】攻+14 守+82 知+34。真理の深淵向け神域鎧。" },
    "創世の星鎧":       { price: 27000,  stageReq: 11, type: "armor", atk: 18, def: 90,  wis: 42, desc: "【神域防具 S11】攻+18 守+90 知+42（裏③制覇またはS11解放）。" },
    "白銀の氷マント":   { price: 34000,  stageReq: 12, type: "armor", atk: 16, def: 96,  wis: 46, desc: "【星域防具 S12】攻+16 守+96 知+46。吹雪を弾く氷晶外套。" },
    "紅蓮の炎鎧":       { price: 47000,  stageReq: 13, type: "armor", atk: 20, def: 102, wis: 48, desc: "【星域防具 S13】攻+20 守+102 知+48。S14ボスの嵐雷を防ぐ。" },
    "天空の聖衣":       { price: 64000,  stageReq: 14, type: "armor", atk: 22, def: 108, wis: 56, desc: "【星域防具 S14】攻+22 守+108 知+56。天空の加護を宿す鎧。" },
    "時空の懐中鎧":     { price: 86000,  stageReq: 15, type: "armor", atk: 26, def: 114, wis: 62, desc: "【星域防具 S15】攻+26 守+114 知+62。S15以降の重撃を防ぐ。" },
    "音律の幻想ドレス": { price: 115000, stageReq: 16, type: "armor", atk: 24, def: 118, wis: 76, desc: "【星域防具 S16】攻+24 守+118 知+76。調和の音色が守る聖衣。" },
    "古樹の聖盾鎧":     { price: 150000, stageReq: 17, type: "armor", atk: 30, def: 126, wis: 74, desc: "【星域防具 S17】攻+30 守+126 知+74。S17ボスの毒霧を防ぐ。" },
    "電脳バリアスーツ": { price: 198000, stageReq: 18, type: "armor", atk: 34, def: 134, wis: 84, desc: "【星域防具 S18】攻+34 守+134 知+84。量子障壁を展開する鎧。" },
    "銀河の星衣":       { price: 255000, stageReq: 19, type: "armor", atk: 38, def: 142, wis: 92, desc: "【星域防具 S19】攻+38 守+142 知+92。S19ボスの裁きを防ぐ。" },
    "ひかりの創星鎧":   { price: 325000, stageReq: 20, type: "armor", atk: 44, def: 152, wis: 102,desc: "【究極防具 S20】攻+44 守+152 知+102。光り輝く創星の神鎧。" },
    "終極の星冠鎧":     { price: 390000, stageReq: 20, type: "armor", atk: 50, def: 164, wis: 112,desc: "【至高防具 S20】攻+50 守+164 知+112。第2星域最強の星冠鎧。" },
    "鏡面反射の星鎧":   { price: 490000, stageReq: 24, type: "armor", atk: 60, def: 210, wis: 135,desc: "【第3星域防具 S24】攻+60 守+210 知+135。時空波を跳ね返す鏡面鎧。" },
    "軌道環の守護鎧":   { price: 680000, stageReq: 30, type: "armor", atk: 85, def: 295, wis: 190,desc: "【第3星域防具 S30】攻+85 守+295 知+190。第3星域制覇の星環鎧。" },
    "翠玉の古樹聖鎧":   { price: 940000, stageReq: 36, type: "armor", atk: 115,def: 390, wis: 260,desc: "【第4星域防具 S36】攻+115 守+390 知+260。大樹海の加護を纏う鎧。" },
    "電脳イージス装甲": { price: 1620000,stageReq: 46, type: "armor", atk: 180,def: 640, wis: 440,desc: "【第5星域防具 S46】攻+180 守+640 知+440。論理障壁で重撃を防ぐ鎧。" },
    "星雲クロニクル聖鎧":{ price: 2850000,stageReq: 57, type: "armor", atk: 280,def: 980, wis: 720,desc: "【第6星域防具 S57】攻+280 守+980 知+720。三代の記憶を刻む星雲鎧。" },
    "真・三代継承の星帝鎧":{ price: 0,    stageReq: 60, type: "armor", atk: 420,def: 1320,wis: 980,desc: "【真・最終防具 S60】攻+420 守+1320 知+980。全60ステージ真ラスボス撃破の証。" },
    "千星到達の王冠鎧": { price: 0,      stageReq: 61, type: "armor", atk: 620,def: 1680,wis: 1280,desc: "【Lv.1000限定 EX防具】攻+620 守+1680 知+1280。千穹の無限星殿制覇の究極鎧。" },
    "銀星王の鎧": { price: 290000, stageReq: 19, type: "armor", atk: 30, def: 158, wis: 80, desc: "【伝説防具 S19】攻+30 守+158 知+80。鉄壁の銀光鎧。" },

    "まなびの灯火":     { price: 1200,   costPt: 180,  stageReq: 4,  type: "key", usableBattle: false, desc: "【結界秘宝 S4】青の塔ボス『ハクシの幻影』の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "思考の羅針盤":     { price: 2400,   costPt: 360,  stageReq: 5,  type: "key", usableBattle: false, desc: "【結界秘宝 S5】緑の塔ボス『ムジュン機神』の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "実践の星印":       { price: 4200,   costPt: 580,  stageReq: 6,  type: "key", usableBattle: false, desc: "【結界秘宝 S6】黄の塔ボス『タイダ巨人』の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "統合の星冠":       { price: 9000,   costPt: 900,  stageReq: 8,  type: "key", usableBattle: false, desc: "【結界秘宝 S8】魔王『ゼノ・ブンダン』の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "蒼穹の真理鍵":     { price: 24000,  costPt: 1350, stageReq: 10, type: "key", usableBattle: false, desc: "【結界秘宝 S10】S10エウレーカ・S13炎龍の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "星界の極光石":     { price: 120000, costPt: 2000, stageReq: 16, type: "key", usableBattle: false, desc: "【結界秘宝 S16】S16響王・S18量子機帝の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" },
    "創星の天啓書":     { price: 320000, costPt: 2800, stageReq: 20, type: "key", usableBattle: false, desc: "【結界秘宝 S20】S20真ボス『終極星神オメガ』の結界を破る。（ショップG／ゲーム内Pt／家庭学習Ptで購入可）" }
  };

  var ALL_WEAPON_NAMES = Object.keys(CATALOG_ITEMS).filter(function (k) { return CATALOG_ITEMS[k].type === "weapon"; });
  var ALL_ARMOR_NAMES  = Object.keys(CATALOG_ITEMS).filter(function (k) { return CATALOG_ITEMS[k].type === "armor"; });
  var ALL_ITEM_NAMES   = Object.keys(CATALOG_ITEMS).filter(function (k) {
    var t = CATALOG_ITEMS[k].type;
    return t !== "weapon" && t !== "armor" && t !== "key" && CATALOG_ITEMS[k].price > 0;
  });
  var ALL_KEY_SHOP_NAMES = ["まなびの灯火", "思考の羅針盤", "実践の星印", "統合の星冠", "蒼穹の真理鍵", "星界の極光石", "創星の天啓書"];

  function sortByStagePrice(arr) {
    return arr.slice().sort(function (a, b) {
      var da = CATALOG_ITEMS[a] || {}, db = CATALOG_ITEMS[b] || {};
      if ((da.stageReq || 1) !== (db.stageReq || 1)) return (da.stageReq || 1) - (db.stageReq || 1);
      return (da.price || 0) - (db.price || 0);
    });
  }
  var SHOP_EQUIP_CATALOG = sortByStagePrice(ALL_WEAPON_NAMES.concat(ALL_ARMOR_NAMES));
  var SHOP_ITEM_CATALOG  = sortByStagePrice(ALL_ITEM_NAMES.concat(ALL_KEY_SHOP_NAMES));
  var SHOP_ALL_CATALOG   = sortByStagePrice(ALL_WEAPON_NAMES.concat(ALL_ARMOR_NAMES, ALL_ITEM_NAMES, ALL_KEY_SHOP_NAMES));

  function getReachedStage(st) {
    st = st || (SL.State && SL.State.get ? SL.State.get() : null);
    if (!st) return 1;
    var best = 1;
    var mapToNo = {
      field_start: 1, shrine_wisdom: 2, continent_main: 3, togo_city: 3,
      tower_parallel: 4, tower_serial: 5, tower_unique: 6,
      star_altar: 7, demon_castle_1f: 7, demon_throne: 8,
      hidden_dungeon_1: 9, hidden_dungeon_2: 10, hidden_dungeon_3: 11
    };
    for (var n = 12; n <= 60; n++) mapToNo["stage_" + n] = n;
    mapToNo["stage_ex_1000"] = 61;
    function bump(m) { var no = mapToNo[m]; if (no && no > best) best = no; }
    bump(st.mapId);
    if (Array.isArray(st.visitedZooms)) {
      for (var i = 0; i < st.visitedZooms.length; i++) bump(st.visitedZooms[i]);
    }
    var fl = st.flags || {}, ob = st.orbs || {}, hc = st.hiddenClears || {};
    if (fl.shrine_clear || fl.shrine_boss_clear) best = Math.max(best, 3);
    if (ob.parallel) best = Math.max(best, 5);
    if (ob.serial)   best = Math.max(best, 6);
    if (ob.unique)   best = Math.max(best, 7);
    if (fl.seal_parallel && fl.seal_serial && fl.seal_unique) best = Math.max(best, 8);
    if (st.gameCleared) best = Math.max(best, 9);
    if (hc.d1) best = Math.max(best, 10);
    if (hc.d2) best = Math.max(best, 11);
    if (hc.d3) best = Math.max(best, 12);
    for (var s = 12; s <= 59; s++) if (fl["v14_stage_" + s + "_clear"]) best = Math.max(best, s + 1);
    if (fl.v14_stage_60_clear) best = Math.max(best, 60);
    var lv = (st.party && st.party[0]) ? Number(st.party[0].lv || 1) : 1;
    var stageList = SL.V14_STAGE_LIST || [];
    for (var j = 0; j < stageList.length; j++) {
      if (lv >= Number(stageList[j].reqLv || 99)) best = Math.max(best, Number(stageList[j].no || 1));
    }
    return Math.max(1, Math.min(60, best));
  }

  function isItemUnlocked(itemName, st) {
    var defs = (SL.State && SL.State.ITEM_DEFS) || CATALOG_ITEMS;
    var def = defs[itemName] || CATALOG_ITEMS[itemName];
    if (!def) return true;
    return getReachedStage(st) >= Number(def.stageReq || 1);
  }

  function syncHeroSpells(unit) {
    if (SL.State && SL.State.get) { try { migrateLegacyNames(SL.State.get()); } catch (_) { void _; } }
    if (!unit) return [];
    if (!Array.isArray(unit.skills)) unit.skills = [];
    var lv = Math.max(1, Number(unit.lv || 1));
    var newly = [];
    if (unit.isHero) {
      for (var i = 0; i < SPELL_ORDER.length; i++) {
        var nm = SPELL_ORDER[i], sk = EXTRA_SKILLS[nm];
        if (sk && !sk.enemyOnly && lv >= (sk.learnLv || 1)) {
          if (unit.skills.indexOf(nm) === -1) { unit.skills.push(nm); newly.push(nm); }
        }
      }
    } else {
      var compLearn = ["きよめの光", "同種共鳴波", "聖域の浄化", "中いやし", "ほしづち", "めざめの光", "属性共鳴波", "大いやし", "閃光波", "クロス属性波", "いのちの星光", "光輪ノヴァ", "オールスター波", "星海の祈り"];
      for (var ci = 0; ci < compLearn.length; ci++) {
        var cn = compLearn[ci], csk = EXTRA_SKILLS[cn];
        if (csk && lv >= (csk.learnLv || 10)) {
          if (unit.skills.indexOf(cn) === -1) { unit.skills.push(cn); newly.push(cn); }
        }
      }
    }
    return newly;
  }

  function getUnitSpellEntries(unit) {
    var lv = Math.max(1, Number((unit && unit.lv) || 1));
    var owned = (unit && Array.isArray(unit.skills)) ? unit.skills : [];
    var allDefs = (SL.Monsters && SL.Monsters.SKILLS) || EXTRA_SKILLS;
    var list = [], seen = Object.create(null);
    if (unit && unit.isHero) {
      for (var i = 0; i < SPELL_ORDER.length; i++) {
        var nm = SPELL_ORDER[i], sk = allDefs[nm] || EXTRA_SKILLS[nm];
        if (!sk) continue;
        seen[nm] = true;
        var reqLv = Number(sk.learnLv || 1);
        var unlocked = owned.indexOf(nm) !== -1 || lv >= reqLv;
        list.push({ name: nm, def: sk, unlocked: unlocked, learnLv: reqLv, stageReq: sk.stageReq || 1 });
      }
    } else {
      for (var j = 0; j < owned.length; j++) {
        var sn = owned[j], sd = allDefs[sn] || EXTRA_SKILLS[sn];
        if (!sd || seen[sn]) continue;
        seen[sn] = true;
        list.push({ name: sn, def: sd, unlocked: true, learnLv: sd.learnLv || 1, stageReq: sd.stageReq || 1 });
      }
      var companionPreview = ["同種共鳴波", "中いやし", "ほしづち", "めざめの光", "属性共鳴波", "大いやし", "閃光波", "クロス属性波", "いのちの星光", "光輪ノヴァ", "オールスター波", "星海の祈り", "ちからアップ", "まもりアップ", "よろい砕き"];
      for (var k = 0; k < companionPreview.length; k++) {
        var cn = companionPreview[k], cd = allDefs[cn] || EXTRA_SKILLS[cn];
        if (!cd || seen[cn]) continue;
        seen[cn] = true;
        var clv = Number(cd.learnLv || 10);
        if (lv >= clv && owned.indexOf(cn) === -1) owned.push(cn);
        list.push({ name: cn, def: cd, unlocked: lv >= clv || owned.indexOf(cn) !== -1, learnLv: clv, stageReq: cd.stageReq || 1 });
      }
    }
    list.sort(function (a, b) {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      if (a.learnLv !== b.learnLv) return a.learnLv - b.learnLv;
      return (a.def.mp || 0) - (b.def.mp || 0);
    });
    return list;
  }

  function calcExploreEventReward(pickId, st) {
    var stageNo = getReachedStage(st);
    var curve = (SL.DQ_STAGE_CURVE && SL.DQ_STAGE_CURVE[stageNo]) || [5, 6, 45, 65];
    var mobG = curve[1] || 6;
    var diff = (SL.State && SL.State.getDifficulty) ? SL.State.getDifficulty() : { goldMult: 1 };
    var gMult = Number(diff.goldMult || 1);
    var fountainG = Math.max(25, Math.round(mobG * 2.2 * gMult));
    var miningG   = Math.max(35, Math.round(mobG * 2.8 * gMult));
    var secretG   = Math.max(55, Math.round(mobG * 3.8 * gMult));
    var herbName  = stageNo >= 10 ? "極上いやし草" : (stageNo >= 6 ? "特上かいふく草" : (stageNo >= 3 ? "上かいふく草" : "かいふく草"));
    var rareItem  = stageNo >= 12 ? "星界の秘薬" : (stageNo >= 8 ? "星くずの霊薬" : (stageNo >= 5 ? "戦いの太鼓" : "特上かいふく草"));
    var healAmt   = Math.max(35, Math.round(35 + stageNo * 16));
    if (pickId === 29) return { title: "🔥 焚き火・スタミナ回復チャンス", reward: "生存全員HP+" + healAmt + "＆ひP+5", gold: 0, item: null, healAmt: healAmt };
    if (pickId === 44) return { title: "⛲ 街の噴水ご利益クイズ", reward: fountainG.toLocaleString() + "G＆運気アップ", gold: fountainG, item: null, healAmt: 0 };
    if (pickId === 24) return { title: "🗝️ 隠し通路＆秘宝スポット発見！", reward: rareItem + "＆" + secretG.toLocaleString() + "G", gold: secretG, item: rareItem, healAmt: 0 };
    return { title: "⛏️ キラキラ採掘ポイント発見！", reward: herbName + "＆" + miningG.toLocaleString() + "G", gold: miningG, item: herbName, healAmt: 0 };
  }

  function applyCatalogToGame() {
    if (SL.Monsters && SL.Monsters.SKILLS) {
      Object.keys(EXTRA_SKILLS).forEach(function (k) {
        SL.Monsters.SKILLS[k] = Object.assign({}, SL.Monsters.SKILLS[k] || {}, EXTRA_SKILLS[k]);
      });
    }
    if (SL.State && SL.State.ITEM_DEFS) {
      var defs = SL.State.ITEM_DEFS;
      Object.keys(CATALOG_ITEMS).forEach(function (k) {
        defs[k] = Object.assign({}, defs[k] || {}, CATALOG_ITEMS[k]);
        if (defs[k].studyOnly) defs[k].studyOnly = false;
      });
    }
    try {
      var st = SL.State && SL.State.get && SL.State.get();
      if (st && Array.isArray(st.party)) {
        for (var i = 0; i < st.party.length; i++) syncHeroSpells(st.party[i]);
      }
    } catch (_) { void _; }
  }

  function hookLifecycle() {
    var S = SL.State;
    if (!S || S._v16CatalogHooked) return;
    S._v16CatalogHooked = true;
    ["reset", "loadFromSlot", "load", "importJSON"].forEach(function (fn) {
      if (typeof S[fn] === "function") {
        var orig = S[fn];
        S[fn] = function () {
          var r = orig.apply(this, arguments);
          applyCatalogToGame();
          return r;
        };
      }
    });
  }

    var LEGACY_NAME_MAP = {
    "\u30a8\u30eb\u30d5\u306e\u970a\u6c34": "星精の霊水",
    "\u30e1\u30bf\u30eb\u30ad\u30f3\u30b0\u306e\u93a7": "銀星王の鎧",
    "\u306f\u3084\u3076\u3055\u4e8c\u9023\u65ac\u308a": "疾風二連斬り",
    "\u306f\u3084\u3076\u3055\u306e\u661f\u5263": "疾風の星剣",
    "\u307e\u3058\u3093\u306e\u4e00\u6483": "渾身の一撃",
    "\u661f\u9280\u306e\u307e\u3058\u3093\u69cd": "星銀の穿槍",
    "\u30c9\u30e9\u30b4\u30f3\u30ad\u30e9\u30fc": "竜砕きの大剣",
    "\u30c9\u30e9\u30b4\u30f3\u30e1\u30a4\u30eb": "竜鱗の重鎧",
    "閃光爆": "閃光波",
    "光輪爆発": "光輪ノヴァ",
    "火炎の爆弾石": "火炎の星結晶"
  };

  function migrateLegacyNames(st) {
    if (!st) return;
    if (st.inventory) {
      Object.keys(LEGACY_NAME_MAP).forEach(function (oldN) {
        var newN = LEGACY_NAME_MAP[oldN];
        if (st.inventory[oldN]) {
          st.inventory[newN] = (st.inventory[newN] || 0) + st.inventory[oldN];
          delete st.inventory[oldN];
        }
      });
    }
    if (Array.isArray(st.items)) {
      for (var ii = 0; ii < st.items.length; ii++) {
        var it0 = st.items[ii];
        if (it0 && LEGACY_NAME_MAP[it0.name]) {
          var newIn = LEGACY_NAME_MAP[it0.name];
          var exist = null;
          for (var ik = 0; ik < st.items.length; ik++) {
            if (ik !== ii && st.items[ik] && st.items[ik].name === newIn) { exist = st.items[ik]; break; }
          }
          if (exist) { exist.qty = (exist.qty || 0) + (it0.qty || 0); it0.qty = 0; }
          else { it0.name = newIn; }
        }
      }
    }
    var units = [].concat(st.party || [], st.wagon || []);
    units.forEach(function (u) {
      if (!u) return;
      if (u.equip) {
        if (u.equip.weapon && LEGACY_NAME_MAP[u.equip.weapon]) u.equip.weapon = LEGACY_NAME_MAP[u.equip.weapon];
        if (u.equip.armor && LEGACY_NAME_MAP[u.equip.armor]) u.equip.armor = LEGACY_NAME_MAP[u.equip.armor];
      }
      if (Array.isArray(u.skills)) {
        var mappedSkills = [];
        u.skills.forEach(function (s) {
          var ns = LEGACY_NAME_MAP[s] || s;
          if (mappedSkills.indexOf(ns) === -1) mappedSkills.push(ns);
        });
        u.skills = mappedSkills;
      }
      if (u.speciesId === "metal_hagure" && u.name === "\u306f\u3050\u308c\u30e1\u30bf\u30eb\u30f3") u.name = "はぐれ銀星獣";
      if (u.speciesId === "metal_king" && u.name === "\u30e1\u30bf\u30eb\u30ad\u30f3\u30b0\u30c0\u30e0") u.name = "銀星王メタリオン";
      if ((u.speciesId === "kazu_bomb" || u.id === "kazu_bomb") && u.name === "カズボム") u.name = "カズポン";
    });
  }

  SL.DQCatalog = {
    LEGACY_NAME_MAP: LEGACY_NAME_MAP,
    migrateLegacyNames: migrateLegacyNames,
    _ver: 1,
    EXTRA_SKILLS: EXTRA_SKILLS,
    SPELL_ORDER: SPELL_ORDER,
    CATALOG_ITEMS: CATALOG_ITEMS,
    SHOP_EQUIP_CATALOG: SHOP_EQUIP_CATALOG,
    SHOP_ITEM_CATALOG: SHOP_ITEM_CATALOG,
    SHOP_ALL_CATALOG: SHOP_ALL_CATALOG,
    ALL_WEAPON_NAMES: ALL_WEAPON_NAMES,
    ALL_ARMOR_NAMES: ALL_ARMOR_NAMES,
    ALL_ITEM_NAMES: ALL_ITEM_NAMES,
    ALL_KEY_SHOP_NAMES: ALL_KEY_SHOP_NAMES,
    getReachedStage: getReachedStage,
    isItemUnlocked: isItemUnlocked,
    syncHeroSpells: syncHeroSpells,
    getUnitSpellEntries: getUnitSpellEntries,
    calcExploreEventReward: calcExploreEventReward,
    applyCatalogToGame: applyCatalogToGame
  };

  applyCatalogToGame();
  hookLifecycle();
  if (typeof setTimeout === "function") {
    var t = setTimeout(function () { applyCatalogToGame(); hookLifecycle(); }, 450);
    if (t && t.unref) t.unref();
  }
})();
