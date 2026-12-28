/* v19_companion_synergy.js - Phase 125: Companion Skill Paths, Battle Affinity Badges & Party Presets */
(function () {
  if (typeof window === "undefined") return;
  window.SL = window.SL || {};
  var SL = window.SL;
  if (SL.V19CompanionSynergy && SL.V19CompanionSynergy._ver >= 1) return;

  var STYLE_ID = "v19-p125-companion-style";
  var AFF_BAR_ID = "v19-p125-enemy-affinity";
  var LS_PRESET_KEY = "sl_v125_party_presets_v1";
  var MAX_PARTY = 4;

  // 教科別 仲間モンスター固有スキル習得ルート
  var SUBJECT_COMPANION_SKILLS = {
    "国語": [
      { name: "ことだま",     learnLv: 4 },
      { name: "まどろみの歌", learnLv: 8 },
      { name: "星眠の調べ",   learnLv: 15 }
    ],
    "算数": [
      { name: "わりあい斬り",     learnLv: 6 },
      { name: "スパークボルト",   learnLv: 11 },
      { name: "アルゴリズム斬り", learnLv: 26 }
    ],
    "理科": [
      { name: "どくのトゲ",     learnLv: 4 },
      { name: "ポイズンボルト", learnLv: 7 },
      { name: "ヴェノムミスト", learnLv: 14 }
    ],
    "社会": [
      { name: "よろい砕き",   learnLv: 8 },
      { name: "ちけい砕き",   learnLv: 14 },
      { name: "装甲崩壊",     learnLv: 28 }
    ],
    "英語": [
      { name: "しびれ斬り",   learnLv: 7 },
      { name: "めざめの鐘",   learnLv: 9 },
      { name: "疾風二連斬り", learnLv: 22 }
    ],
    "体育": [
      { name: "かえん斬り",     learnLv: 6 },
      { name: "れんぞくキック", learnLv: 16 },
      { name: "紅蓮の火柱",     learnLv: 18 }
    ],
    "音楽": [
      { name: "まどろみの歌",   learnLv: 7 },
      { name: "星護のベール",   learnLv: 11 },
      { name: "光のオーラ浄化", learnLv: 20 }
    ],
    "図工": [
      { name: "幻影の霧",     learnLv: 12 },
      { name: "星眠の調べ",   learnLv: 16 },
      { name: "閃光波",       learnLv: 24 }
    ],
    "技術": [
      { name: "しびれ斬り",     learnLv: 7 },
      { name: "スパークボルト", learnLv: 12 },
      { name: "毒針乱舞",       learnLv: 16 }
    ],
    "家庭": [
      { name: "きよめの光",   learnLv: 3 },
      { name: "浄化の歩み",   learnLv: 5 },
      { name: "めざめの鐘",   learnLv: 8 },
      { name: "聖域の浄化",   learnLv: 12 }
    ],
    "生活": [
      { name: "きよめの光",   learnLv: 3 },
      { name: "浄化の歩み",   learnLv: 5 },
      { name: "どくのトゲ",   learnLv: 6 },
      { name: "めざめの鐘",   learnLv: 9 }
    ]
  };

  function getState() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }
  function getMemberKey(u) {
    if (!u) return "";
    if (u.isHero) return "hero";
    return String(u.uid || u.id || u.monsterId || u.speciesId || u.name || "");
  }
  function getUnitSubject(u) {
    if (!u) return "国語";
    return String(u.subject || u.attrSubject || "国語");
  }

  // 仲間モンスター固有スキル同期（レベル条件達成で習得）
  function syncCompanionUniqueSkills(unit) {
    if (!unit || unit.isHero) return [];
    if (!Array.isArray(unit.skills)) unit.skills = [];
    var lv = Math.max(1, Number(unit.lv || 1));
    var subj = getUnitSubject(unit);
    var table = SUBJECT_COMPANION_SKILLS[subj] || SUBJECT_COMPANION_SKILLS["国語"];
    var allDefs = (SL.Monsters && SL.Monsters.SKILLS) || (SL.DQCatalog && SL.DQCatalog.EXTRA_SKILLS) || {};
    var newly = [];
    for (var i = 0; i < table.length; i++) {
      var e = table[i];
      if (lv >= e.learnLv && unit.skills.indexOf(e.name) === -1) {
        if (!Object.keys(allDefs).length || allDefs[e.name]) {
          unit.skills.push(e.name);
          newly.push(e.name);
        }
      }
    }
    return newly;
  }

  // 仲間モンスターの「次に覚える固有スキル」一覧
  function getCompanionUpcomingSkills(unit, limit) {
    var lim = limit || 3;
    if (!unit || unit.isHero) return [];
    var lv = Math.max(1, Number(unit.lv || 1));
    var owned = Array.isArray(unit.skills) ? unit.skills : [];
    var subj = getUnitSubject(unit);
    var table = SUBJECT_COMPANION_SKILLS[subj] || SUBJECT_COMPANION_SKILLS["国語"];
    var out = [];
    for (var i = 0; i < table.length; i++) {
      var e = table[i];
      if (e.learnLv > lv && owned.indexOf(e.name) === -1) {
        out.push({ name: e.name, learnLv: e.learnLv, remainLv: e.learnLv - lv, subject: subj, unique: true });
      }
    }
    out.sort(function (a, b) { return a.learnLv - b.learnLv; });
    return out.slice(0, lim);
  }

  // SL.DQCatalog.syncHeroSpells を非破壊ラップして仲間レベルアップ時に固有スキルも自動習得
  function hookCatalogSync() {
    if (!SL.DQCatalog || typeof SL.DQCatalog.syncHeroSpells !== "function" || SL.DQCatalog._v125CompWrapped) return;
    var orig = SL.DQCatalog.syncHeroSpells;
    SL.DQCatalog._v125CompWrapped = true;
    SL.DQCatalog.syncHeroSpells = function (unit) {
      var base = orig.apply(this, arguments) || [];
      if (unit && !unit.isHero) {
        var added = syncCompanionUniqueSkills(unit);
        for (var i = 0; i < added.length; i++) {
          if (base.indexOf(added[i]) === -1) base.push(added[i]);
        }
      }
      return base;
    };
  }

  // ===== 敵の属性＆状態異常相性解析 =====
  function analyzeEnemyAffinities(enemy) {
    if (!enemy) return { weak: [], resist: [], statusWeak: [], tip: "" };
    var nm = String(enemy.name || "") + " " + String(enemy.id || "");
    var weak = [];
    var resist = [];
    var statusWeak = [];

    if (/氷|雪|スライム|草|木|森|虫/.test(nm)) weak.push("🔥炎弱点");
    if (/炎|火|マグマ|フレイム/.test(nm)) resist.push("🔥炎耐性");
    if (/炎|火|マグマ|龍|ドラゴ/.test(nm)) weak.push("❄️氷弱点");
    if (/機械|ロボ|水|海|鳥|飛行|魚/.test(nm)) weak.push("⚡雷弱点");

    // 毒相性（Phase 121 連動）
    if (SL.V19PoisonChain && typeof SL.V19PoisonChain.calcPoisonElemMult === "function") {
      var pTest = SL.V19PoisonChain.calcPoisonElemMult(Object.assign({}, enemy, { _poisoned: false }), true);
      if (pTest && pTest.mult > 1.05) weak.push("☠️毒弱点");
      else if (pTest && pTest.mult < 0.95) resist.push("☠️毒耐性");
    }

    // 状態異常耐性（Phase 122 連動）
    if (SL.V19StatusTactics && typeof SL.V19StatusTactics.getEnemyStatusResist === "function") {
      var sList = [
        { k: "sleep",    ico: "💤ねむり" },
        { k: "paralyze", ico: "⚡まひ" },
        { k: "burn",     ico: "🔥やけど" }
      ];
      for (var i = 0; i < sList.length; i++) {
        var r = SL.V19StatusTactics.getEnemyStatusResist(enemy, sList[i].k);
        if (r >= 0.65) resist.push(sList[i].ico + "耐性");
        else if (r <= 0.35) statusWeak.push(sList[i].ico + "○");
      }
    }

    var tip = "";
    if (enemy._status && enemy._status.sleep > 0) tip = "💡 ねむり中！今の一撃が 1.35倍！";
    else if (enemy._status && enemy._status.burn > 0) tip = "💡 やけど中！❄️氷・🌪️風攻撃で 1.35倍！";
    else if (enemy._status && enemy._status.paralyze > 0) tip = "💡 まひ中！⚡雷・物理攻撃で 1.30倍！";
    else if (enemy._poisoned) tip = "💡 毒状態！☠️毒属性技で追撃 1.35倍！";
    else if (weak.length) tip = "💡 " + weak[0] + "を突こう！";
    else if (statusWeak.length) tip = "💡 " + statusWeak[0] + "が有効！";

    return { weak: weak, resist: resist, statusWeak: statusWeak, tip: tip };
  }

  // Phase 168: 敵の相性・状態異常と味方手持ちスキルを照合した「おすすめの一手」算出
  function inferSkillElemP168(skillName, skillDef) {
    if (skillDef && skillDef.elem) return String(skillDef.elem).toLowerCase();
    var s = String(skillName || "");
    if (/どく|毒|ヴェノム|ポイズン/.test(s)) return "poison";
    if (/こおり|氷|ブリザ|フリーズ/.test(s)) return "ice";
    if (/かぜ|風|エアロ|トルネード|ソニック/.test(s)) return "wind";
    if (/かみなり|雷|スパーク|サンダー|しびれ/.test(s)) return "thunder";
    if (/炎|火|かえん|メラ|フレア|紅蓮/.test(s)) return "fire";
    if (/斬|キック|剣|連撃/.test(s)) return "slash";
    return "";
  }

  function inferSkillStatusP168(skillName, skillDef) {
    if (skillDef && skillDef.inflictStatus) return String(skillDef.inflictStatus).toLowerCase();
    var s = String(skillName || "");
    if (/星眠|ラリホー|ねむり/.test(s)) return "sleep";
    if (/しびれ|スパーク/.test(s)) return "paralyze";
    if (/かえん|紅蓮|やけど/.test(s)) return "burn";
    return "";
  }

  function evaluatePartySynergyP171(stArg) {
    var st = stArg || getState();
    if (!st || !Array.isArray(st.party)) return { dmgMult: 1.0, uniqueSubjects: [], pairs: [], label: "", badges: [] };
    var active = st.party.slice(0, 4).filter(function (u) { return u && Number(u.hp || 0) > 0; });
    var subjCounts = {};
    var uniqueSubjects = [];
    active.forEach(function (u) {
      var subj = getUnitSubject(u);
      if (!subj || subj === "総合") return;
      if (!subjCounts[subj]) uniqueSubjects.push(subj);
      subjCounts[subj] = (subjCounts[subj] || 0) + 1;
    });
    var pairs = Object.keys(subjCounts).filter(function (k) { return subjCounts[k] >= 2; });
    var dmgMult = 1.0;
    var badges = [];
    if (uniqueSubjects.length >= 4) {
      dmgMult = 1.15;
      badges.push("🌟 4教科共鳴(攻+15%)");
    } else if (uniqueSubjects.length >= 3) {
      dmgMult = 1.08;
      badges.push("🌈 3教科リンク(攻+8%)");
    }
    if (pairs.length > 0) {
      dmgMult = Math.round(dmgMult * 1.05 * 100) / 100;
      badges.push("📘 " + pairs[0] + "ダブル共鳴");
    }
    return { dmgMult: dmgMult, uniqueSubjects: uniqueSubjects, pairs: pairs, label: badges.join(" ／ "), badges: badges };
  }

  function recommendBattleActionsP168(enemy, stArg) {
    var st = stArg || getState();
    if (!enemy || !st || !Array.isArray(st.party)) return [];
    var aff = analyzeEnemyAffinities(enemy);
    var catSkills = (SL.DQCatalog && SL.DQCatalog.SKILLS) ? SL.DQCatalog.SKILLS : {};
    var active = st.party.slice(0, 4).filter(function (u) { return u && Number(u.hp || 0) > 0; });
    var recs = [];
    var seen = {};

    active.forEach(function (u) {
      var list = Array.isArray(u.spells) ? u.spells : (Array.isArray(u.skills) ? u.skills : []);
      var curMp = Number(u.mp != null ? u.mp : 999);
      list.forEach(function (skName) {
        var def = catSkills[skName] || {};
        var mp = Number(def.mp || 0);
        if (mp > curMp) return;
        var t = String(def.type || "").toLowerCase();
        var isHealSkill = /^heal|^revive/.test(t) || /いやし|回復|ホイミ|ベホマ/.test(skName);
        var isCureSkill = /^cure|^ward/.test(t) || /きよめ|浄化|めざめ|星護/.test(skName);
        if (isHealSkill || isCureSkill) {
          var hasLowHp = active.some(function (m) { var mx = Math.max(1, Number(m.maxHp || 1)); return Number(m.hp || 0) / mx <= 0.35; });
          var hasBadSt = active.some(function (m) { return !!(m._poisoned || (m._status && (m._status.burn > 0 || m._status.sleep > 0 || m._status.paralyze > 0))); });
          if (isHealSkill && hasLowHp) {
            var hKey = String(u.name || "") + ":" + skName;
            if (!seen[hKey]) { seen[hKey] = true; recs.push({ unitName: u.name || "味方", skillName: skName, reason: "HPピンチ緊急回復", priority: 115, mpCost: mp }); }
          } else if (isCureSkill && hasBadSt) {
            var cKey = String(u.name || "") + ":" + skName;
            if (!seen[cKey]) { seen[cKey] = true; recs.push({ unitName: u.name || "味方", skillName: skName, reason: "状態異常を即浄化", priority: 110, mpCost: mp }); }
          }
          return;
        }
        if (/^buff/.test(t)) return;
        var elem = inferSkillElemP168(skName, def);
        var inflict = inferSkillStatusP168(skName, def);
        var prio = 0;
        var reason = "";

        if (enemy._status && enemy._status.burn > 0 && (elem === "ice" || elem === "water" || elem === "wind" || elem === "sonic")) {
          prio = 100;
          reason = elem === "ice" || elem === "water" ? "温度差1.35倍" : "烈風延焼1.35倍";
        } else if (enemy._status && enemy._status.sleep > 0 && (elem || t === "phys" || t === "mag" || t === "atk")) {
          prio = 96;
          reason = "不意打ち1.35倍";
        } else if (enemy._status && enemy._status.paralyze > 0 && (elem === "thunder" || elem === "slash" || elem === "combo" || t === "phys")) {
          prio = 94;
          reason = "感電追撃1.30倍";
        } else if (enemy._poisoned && elem === "poison") {
          prio = 95;
          reason = "毒追撃1.35倍";
        } else if (elem === "fire" && aff.weak.indexOf("🔥炎弱点") >= 0) {
          prio = 82;
          reason = "炎弱点1.25倍";
        } else if (elem === "ice" && aff.weak.indexOf("❄️氷弱点") >= 0) {
          prio = 82;
          reason = "氷弱点1.25倍";
        } else if (elem === "thunder" && aff.weak.indexOf("⚡雷弱点") >= 0) {
          prio = 82;
          reason = "雷弱点1.25倍";
        } else if (elem === "poison" && aff.weak.indexOf("☠️毒弱点") >= 0) {
          prio = 82;
          reason = "毒弱点1.35倍";
        } else if (inflict === "sleep" && !(enemy._status && enemy._status.sleep > 0) && aff.statusWeak.indexOf("💤ねむり○") >= 0) {
          prio = 72;
          reason = "ねむり有効";
        } else if (inflict === "paralyze" && !(enemy._status && enemy._status.paralyze > 0) && aff.statusWeak.indexOf("⚡まひ○") >= 0) {
          prio = 70;
          reason = "まひ有効";
        } else if (inflict === "burn" && !(enemy._status && enemy._status.burn > 0) && aff.statusWeak.indexOf("🔥やけど○") >= 0) {
          prio = 70;
          reason = "やけど有効";
        }

        if (prio > 0) {
          var key = String(u.name || "") + ":" + skName;
          if (!seen[key]) {
            seen[key] = true;
            recs.push({ unitName: u.name || "味方", skillName: skName, reason: reason, priority: prio, mpCost: mp });
          }
        }
      });
    });

    recs.sort(function (a, b) { return b.priority - a.priority || a.mpCost - b.mpCost; });
    return recs.slice(0, 3);
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + AFF_BAR_ID + "{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;margin:3px auto 0;padding:2px 8px;max-width:96%;font-size:10.5px;font-weight:800;line-height:1.25;}",
      ".v19-aff-pill{padding:1px 6px;border-radius:999px;border:1px solid rgba(255,255,255,.22);white-space:nowrap;}",
      ".v19-aff-weak{background:rgba(220,38,38,.82);color:#fef2f2;border-color:#fca5a5;}",
      ".v19-aff-st{background:rgba(37,99,235,.78);color:#eff6ff;border-color:#93c5fd;}",
      ".v19-aff-res{background:rgba(51,65,85,.82);color:#cbd5e1;border-color:#64748b;}",
      ".v19-aff-tip{background:rgba(161,98,7,.88);color:#fefce8;border-color:#fde047;}",
      ".v19-aff-combo{background:rgba(5,150,105,.90);color:#ecfdf5;border-color:#6ee7b7;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function syncBattleAffinityBadge(enemy) {
    if (typeof document === "undefined" || !enemy) return;
    ensureStyles();
    var pill = document.getElementById("enemy-info-pill") || document.getElementById("enemy-pill");
    if (!pill || !pill.parentNode) return;
    var bar = document.getElementById(AFF_BAR_ID);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = AFF_BAR_ID;
      pill.parentNode.insertBefore(bar, pill.nextSibling);
    }
    var aff = analyzeEnemyAffinities(enemy);
    var recs = recommendBattleActionsP168(enemy, getState());
    while (bar.firstChild) bar.removeChild(bar.firstChild);

    function addPill(cls, txt) {
      var sp = document.createElement("span");
      sp.className = "v19-aff-pill " + cls;
      sp.textContent = String(txt || "");
      bar.appendChild(sp);
    }
    aff.weak.slice(0, 2).forEach(function (w) { addPill("v19-aff-weak", w); });
    aff.statusWeak.slice(0, 2).forEach(function (sw) { addPill("v19-aff-st", sw); });
    aff.resist.slice(0, 2).forEach(function (r) { addPill("v19-aff-res", r); });
    if (aff.tip) addPill("v19-aff-tip", aff.tip);
    var syn = evaluatePartySynergyP171(getState());
    if (syn.badges && syn.badges.length) {
      addPill("v19-aff-st", syn.badges[0]);
    }
    if (recs.length) {
      var top = recs[0];
      addPill("v19-aff-combo", "🎯 おすすめ：" + top.unitName + "『" + top.skillName + "』(" + top.reason + ")");
    }
    bar.style.display = bar.children.length ? "flex" : "none";
  }

  // ===== パーティー編成プリセット（3枠＋自動編成） =====
  function ensurePresetStore(st) {
    var s = st || getState();
    if (!s) return [];
    if (!Array.isArray(s._v125PartyPresets)) {
      var loaded = null;
      try {
        if (typeof localStorage !== "undefined") {
          var raw = localStorage.getItem(LS_PRESET_KEY);
          if (raw) loaded = JSON.parse(raw);
        }
      } catch (err) { void err; }
      s._v125PartyPresets = Array.isArray(loaded) && loaded.length === 3
        ? loaded
        : [
            { name: "プリセット1（標準）", memberKeys: [], savedAt: 0 },
            { name: "プリセット2（異常戦術）", memberKeys: [], savedAt: 0 },
            { name: "プリセット3（ボス決戦）", memberKeys: [], savedAt: 0 }
          ];
    }
    while (s._v125PartyPresets.length < 3) {
      s._v125PartyPresets.push({ name: "プリセット" + (s._v125PartyPresets.length + 1), memberKeys: [], savedAt: 0 });
    }
    return s._v125PartyPresets;
  }

  function persistPresets(presets) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(LS_PRESET_KEY, JSON.stringify(presets));
    } catch (err) { void err; }
  }

  function getPresets(st) {
    return ensurePresetStore(st);
  }

  function savePreset(slotIdx, label, st) {
    var s = st || getState();
    if (!s || !Array.isArray(s.party)) return { ok: false };
    var idx = Math.max(0, Math.min(2, Number(slotIdx || 0)));
    var presets = ensurePresetStore(s);
    var keys = s.party.map(getMemberKey).filter(Boolean);
    presets[idx] = {
      name: (label && String(label).trim()) || presets[idx].name || ("プリセット" + (idx + 1)),
      memberKeys: keys,
      memberNames: s.party.map(function (u) { return u ? u.name : ""; }).filter(Boolean),
      savedAt: Date.now()
    };
    persistPresets(presets);
    if (SL.State && SL.State.markDirty) try { SL.State.markDirty(); } catch (err) { void err; }
    if (SL.UI && SL.UI.showToast) SL.UI.showToast("💾 " + presets[idx].name + " を保存した！", 2000);
    return { ok: true, preset: presets[idx] };
  }

  function rebuildPartyByOrder(s, orderedKeys) {
    var all = [].concat(Array.isArray(s.party) ? s.party : [], Array.isArray(s.wagon) ? s.wagon : []).filter(Boolean);
    if (!all.length) return { ok: false, count: 0 };
    var used = [];
    var nextParty = [];

    function takeByPredicate(fn) {
      for (var i = 0; i < all.length; i++) {
        if (used[i]) continue;
        if (fn(all[i])) {
          used[i] = true;
          return all[i];
        }
      }
      return null;
    }

    // 主人公は必ず先頭固定
    var hero = takeByPredicate(function (u) { return !!u.isHero; });
    if (hero) nextParty.push(hero);

    for (var k = 0; k < orderedKeys.length && nextParty.length < MAX_PARTY; k++) {
      var key = orderedKeys[k];
      if (!key || key === "hero") continue;
      var found = takeByPredicate(function (u) { return getMemberKey(u) === key; });
      if (found) nextParty.push(found);
    }

    // 枠が空いていれば残りメンバーを補充せず既存人数を維持しないよう、最低でも元の人数か上限まで詰める
    var targetSize = Math.min(MAX_PARTY, all.length);
    for (var r = 0; r < all.length && nextParty.length < targetSize; r++) {
      if (!used[r]) { used[r] = true; nextParty.push(all[r]); }
    }

    var nextWagon = [];
    for (var w = 0; w < all.length; w++) {
      if (!used[w]) nextWagon.push(all[w]);
    }
    s.party = nextParty;
    s.wagon = nextWagon;
    if (SL.State && SL.State.markDirty) try { SL.State.markDirty(); } catch (err) { void err; }
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (err) { void err; }
    if (SL.PartySwapUX && SL.PartySwapUX.refresh) try { SL.PartySwapUX.refresh(); } catch (err) { void err; }
    return { ok: true, count: nextParty.length, names: nextParty.map(function (u) { return u.name; }) };
  }

  function applyPreset(slotIdx, st) {
    var s = st || getState();
    if (!s) return { ok: false };
    var idx = Math.max(0, Math.min(2, Number(slotIdx || 0)));
    var presets = ensurePresetStore(s);
    var p = presets[idx];
    if (!p || !Array.isArray(p.memberKeys) || !p.memberKeys.length) {
      if (SL.UI && SL.UI.showToast) SL.UI.showToast("まだ保存されていないプリセットだ！", 1800);
      return { ok: false, empty: true };
    }
    var res = rebuildPartyByOrder(s, p.memberKeys);
    if (res.ok && SL.UI && SL.UI.showToast) {
      SL.UI.showToast("🔄 " + p.name + " に切替えた！（" + res.names.join("・") + "）", 2400);
    }
    return res;
  }

  // 自動おすすめ編成（"balanced" / "status" / "boss"）
  function autoBuildPreset(mode, st) {
    var s = st || getState();
    if (!s) return { ok: false };
    var pool = [].concat(Array.isArray(s.party) ? s.party : [], Array.isArray(s.wagon) ? s.wagon : [])
      .filter(function (u) { return u && !u.isHero; });
    var scored = pool.map(function (u) {
      var lv = Number(u.lv || 1);
      var atk = Number(u.atk || 10), wis = Number(u.wis || 10), hp = Number(u.maxHp || 30);
      var sks = Array.isArray(u.skills) ? u.skills : [];
      var hasHeal = sks.some(function (n) { return /いやし|きよめ|浄化|めざめ|星護/.test(n); });
      var hasStatus = sks.some(function (n) { return /どく|毒|ポイズン|ヴェノム|かえん|しびれ|スパーク|まどろみ|星眠|紅蓮/.test(n); });
      var score = lv * 5 + atk + wis + hp * 0.2;
      var eliteSubj = "";
      if (mode === "counter" && SL.V19ExploreGrowth && typeof SL.V19ExploreGrowth.getExploreCompassAndHazardsP168 === "function") {
        var comp = SL.V19ExploreGrowth.getExploreCompassAndHazardsP168(s.mapId, s);
        if (comp && comp.nearestElite && comp.nearestElite.subject) eliteSubj = String(comp.nearestElite.subject);
      }
      var uSubj = getUnitSubject(u);
      if (mode === "status") score += (hasStatus ? 180 : 0) + (hasHeal ? 50 : 0);
      else if (mode === "boss") score += (atk + wis) * 2.2 + hp * 0.5 + (hasHeal ? 90 : 0);
      else if (mode === "counter") score += (eliteSubj && uSubj === eliteSubj ? 260 : 0) + (hasHeal ? 130 : 0) + (hasStatus ? 75 : 0);
      else score += (hasHeal ? 120 : 0) + (hasStatus ? 60 : 0); // balanced
      return { key: getMemberKey(u), score: score };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    var res = rebuildPartyByOrder(s, scored.map(function (x) { return x.key; }));
    var label = mode === "status" ? "☠️ 状態異常特化" : (mode === "boss" ? "👑 ボス高火力" : (mode === "counter" ? "🛡️ 強敵対策" : "⚖️ バランス"));
    if (res.ok && SL.UI && SL.UI.showToast) {
      SL.UI.showToast("✨ " + label + "で自動編成した！（" + res.names.join("・") + "）", 2400);
    }
    return res;
  }

  // 探索＆育成ナビモーダル内に挿入するHTML断片生成
  function buildNavSectionHtml(st) {
    var s = st || getState();
    if (!s || !Array.isArray(s.party)) return "";
    var esc = function (v) { return String(v || "").replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]; }); };
    var comps = s.party.filter(function (u) { return u && !u.isHero; });
    var presets = ensurePresetStore(s);
    var out = [];

    // 仲間モンスター固有スキル予告
    out.push('<div class="v19-p123-sec">');
    out.push('<div style="font-weight:900;font-size:13px;color:#f9a8d4;margin-bottom:4px;">🤝 仲間モンスター育成＆固有スキル予告</div>');
    if (!comps.length) {
      out.push('<div style="font-size:12px;color:#94a3b8;">仲間が加わると、教科ごとの固有スキル習得予告がここに表示されます！</div>');
    } else {
      comps.forEach(function (u) {
        var subj = getUnitSubject(u);
        var ups = getCompanionUpcomingSkills(u, 2);
        var nextTxt = ups.length
          ? ups.map(function (x) { return "Lv." + x.learnLv + "『" + x.name + "』"; }).join(" → ")
          : "固有スキル全習得済！";
        out.push('<div class="v19-p123-row"><span><strong>' + esc(u.name) + '</strong> <span style="color:#93c5fd;">Lv.' + Number(u.lv || 1) + '【' + esc(subj) + '】</span></span><span style="color:#fde68a;font-size:11px;">' + esc(nextTxt) + '</span></div>');
      });
    }
    out.push('</div>');

    // パーティー編成プリセット
    out.push('<div class="v19-p123-sec">');
    out.push('<div style="font-weight:900;font-size:13px;color:#c4b5fd;margin-bottom:6px;">🧩 パーティー編成プリセット（ワンタップ切替）</div>');
    out.push('<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;">');
    out.push('<button type="button" data-p125-auto="balanced" style="padding:4px 8px;border-radius:8px;border:1px solid #38bdf8;background:#0f172a;color:#bae6fd;font-size:11px;font-weight:800;cursor:pointer;">⚖️ 自動:バランス</button>');
    out.push('<button type="button" data-p125-auto="status" style="padding:4px 8px;border-radius:8px;border:1px solid #c084fc;background:#0f172a;color:#f3e8ff;font-size:11px;font-weight:800;cursor:pointer;">☠️ 自動:状態異常</button>');
    out.push('<button type="button" data-p125-auto="boss" style="padding:4px 8px;border-radius:8px;border:1px solid #fbbf24;background:#0f172a;color:#fef3c7;font-size:11px;font-weight:800;cursor:pointer;">👑 自動:ボス火力</button>');
    out.push('<button type="button" data-p125-auto="counter" style="padding:4px 8px;border-radius:8px;border:1px solid #34d399;background:#0f172a;color:#d1fae5;font-size:11px;font-weight:800;cursor:pointer;">🛡️ 自動:強敵対策</button>');
    out.push('</div>');
    presets.forEach(function (pr, idx) {
      var info = (pr.memberNames && pr.memberNames.length) ? pr.memberNames.join("・") : "（未保存）";
      out.push('<div class="v19-p123-row">');
      out.push('<span style="font-size:11.5px;"><strong>' + esc(pr.name) + '</strong><br><span style="color:#94a3b8;font-size:10.5px;">' + esc(info) + '</span></span>');
      out.push('<span style="display:flex;gap:4px;flex-shrink:0;">');
      out.push('<button type="button" data-p125-save="' + idx + '" style="padding:3px 7px;border-radius:6px;border:1px solid #64748b;background:#1e293b;color:#f8fafc;font-size:10.5px;font-weight:800;cursor:pointer;">保存</button>');
      out.push('<button type="button" data-p125-load="' + idx + '" style="padding:3px 7px;border-radius:6px;border:1px solid #22c55e;background:#14532d;color:#dcfce7;font-size:10.5px;font-weight:800;cursor:pointer;">呼出</button>');
      out.push('</span></div>');
    });
    out.push('</div>');
    return out.join("");
  }

  function appendNavSectionDom(cardEl, st) {
    var s = st || getState();
    if (!cardEl || !s || !Array.isArray(s.party) || typeof document === "undefined") return;
    var comps = s.party.filter(function (u) { return u && !u.isHero; });
    var presets = ensurePresetStore(s);
    var mkDiv = function (cls, css, txt) { var d = document.createElement("div"); if (cls) d.className = cls; if (css) d.style.cssText = css; if (txt != null) d.textContent = String(txt); return d; };
    var sec1 = mkDiv("v19-p123-sec");
    sec1.appendChild(mkDiv("", "font-weight:900;font-size:13px;color:#f9a8d4;margin-bottom:4px;", "🤝 仲間モンスター育成＆固有スキル予告"));
    if (!comps.length) {
      sec1.appendChild(mkDiv("", "font-size:12px;color:#94a3b8;", "仲間が加わると、教科ごとの固有スキル習得予告がここに表示されます！"));
    } else {
      comps.forEach(function (u) {
        var subj = getUnitSubject(u), ups = getCompanionUpcomingSkills(u, 2);
        var nextTxt = ups.length ? ups.map(function (x) { return "Lv." + x.learnLv + "『" + x.name + "』"; }).join(" → ") : "固有スキル全習得済！";
        var r = mkDiv("v19-p123-row");
        var sL = document.createElement("span"); var stB = document.createElement("strong"); stB.textContent = String(u.name || "");
        var spLv = document.createElement("span"); spLv.style.color = "#93c5fd"; spLv.textContent = "Lv." + Number(u.lv || 1) + "【" + String(subj || "") + "】";
        sL.appendChild(stB); sL.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" ")); sL.appendChild(spLv);
        var sR = document.createElement("span"); sR.style.cssText = "color:#fde68a;font-size:11px;"; sR.textContent = nextTxt;
        r.appendChild(sL); r.appendChild(sR); sec1.appendChild(r);
      });
    }
    cardEl.appendChild(sec1);
    var sec2 = mkDiv("v19-p123-sec");
    sec2.appendChild(mkDiv("", "font-weight:900;font-size:13px;color:#c4b5fd;margin-bottom:6px;", "🧩 パーティー編成プリセット（ワンタップ切替）"));
    var aRow = mkDiv("", "display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;");
    [
      ["balanced", "#38bdf8", "#bae6fd", "⚖️ 自動:バランス"],
      ["status", "#c084fc", "#f3e8ff", "☠️ 自動:状態異常"],
      ["boss", "#fbbf24", "#fef3c7", "👑 自動:ボス火力"],
      ["counter", "#34d399", "#d1fae5", "🛡️ 自動:強敵対策"]
    ].forEach(function (it) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-p125-auto", it[0]);
      b.style.cssText = "padding:4px 8px;border-radius:8px;border:1px solid " + it[1] + ";background:#0f172a;color:" + it[2] + ";font-size:11px;font-weight:800;cursor:pointer;";
      b.textContent = it[3]; aRow.appendChild(b);
    });
    sec2.appendChild(aRow);
    presets.forEach(function (pr, idx) {
      var info = (pr.memberNames && pr.memberNames.length) ? pr.memberNames.join("・") : "（未保存）";
      var r = mkDiv("v19-p123-row");
      var sL = document.createElement("span"); sL.style.fontSize = "11.5px";
      var stB = document.createElement("strong"); stB.textContent = String(pr.name || "");
      var spI = document.createElement("span"); spI.style.cssText = "color:#94a3b8;font-size:10.5px;"; spI.textContent = info;
      sL.appendChild(stB); sL.appendChild(document.createElement("br")); sL.appendChild(spI);
      var sR = document.createElement("span"); sR.style.cssText = "display:flex;gap:4px;flex-shrink:0;";
      var bS = document.createElement("button"); bS.type = "button"; bS.setAttribute("data-p125-save", String(idx)); bS.style.cssText = "padding:3px 7px;border-radius:6px;border:1px solid #64748b;background:#1e293b;color:#f8fafc;font-size:10.5px;font-weight:800;cursor:pointer;"; bS.textContent = "保存";
      var bL = document.createElement("button"); bL.type = "button"; bL.setAttribute("data-p125-load", String(idx)); bL.style.cssText = "padding:3px 7px;border-radius:6px;border:1px solid #22c55e;background:#14532d;color:#dcfce7;font-size:10.5px;font-weight:800;cursor:pointer;"; bL.textContent = "呼出";
      sR.appendChild(bS); sR.appendChild(bL); r.appendChild(sL); r.appendChild(sR); sec2.appendChild(r);
    });
    cardEl.appendChild(sec2);
  }

  function bindNavSectionEvents(containerEl, onRefresh) {
    if (!containerEl) return;
    containerEl.querySelectorAll("[data-p125-save]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        savePreset(Number(btn.getAttribute("data-p125-save")), null, getState());
        if (typeof onRefresh === "function") onRefresh();
      });
    });
    containerEl.querySelectorAll("[data-p125-load]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPreset(Number(btn.getAttribute("data-p125-load")), getState());
        if (typeof onRefresh === "function") onRefresh();
      });
    });
    containerEl.querySelectorAll("[data-p125-auto]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        autoBuildPreset(btn.getAttribute("data-p125-auto"), getState());
        if (typeof onRefresh === "function") onRefresh();
      });
    });
  }

  hookCatalogSync();
  if (typeof document !== "undefined") {
    var boot = function () { ensureStyles(); hookCatalogSync(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  SL.V19CompanionSynergy = {
    _ver: 1,
    SUBJECT_COMPANION_SKILLS: SUBJECT_COMPANION_SKILLS,
    syncCompanionUniqueSkills: syncCompanionUniqueSkills,
    getCompanionUpcomingSkills: getCompanionUpcomingSkills,
    analyzeEnemyAffinities: analyzeEnemyAffinities,
    evaluatePartySynergyP171: evaluatePartySynergyP171,
    recommendBattleActionsP168: recommendBattleActionsP168,
    syncBattleAffinityBadge: syncBattleAffinityBadge,
    getPresets: getPresets,
    savePreset: savePreset,
    applyPreset: applyPreset,
    autoBuildPreset: autoBuildPreset,
    buildNavSectionHtml: buildNavSectionHtml,
    appendNavSectionDom: appendNavSectionDom,
    bindNavSectionEvents: bindNavSectionEvents
  };
})();
