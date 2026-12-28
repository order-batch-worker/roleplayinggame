/* Star Lineage Edu - Phase 36: Multi-Enemy Battle System v2 (No-Clip Target Slot, Large Avatars, Individual Hit/Act FX) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18MultiBattle && SL.V18MultiBattle._ver >= 2) return;

  var STYLE_ID = "v18-p35-multi-enemy-style";
  var targetSelectActive = false;
  var lockFlashIdx = -1;
  var lockFlashUntil = 0;
  var lockFlashTimer = null;
  var AOE_NAME_RE = /全体|オール|嵐|吹雪|メテオ|ノヴァ|閃光|星雨|流星|大爆発|イオ|ギガ|ベギラ|バギ|ヒャダ|デイン|クロス|バースト|サンダー|ブリザード|トルネード|スターライト|フレア|クエイク|ウェーブ|シャワー/;

  function ensureStyles() {
    if (typeof document === "undefined") return;
    var old = document.getElementById(STYLE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#v18-multi-enemy-row { display: none; flex-wrap: nowrap; align-items: stretch; justify-content: center; gap: clamp(6px, 1.4vw, 16px); width: 100%; max-width: min(980px, 100%); margin: 0 auto; padding: 6px 8px 4px; box-sizing: border-box; overflow: visible !important; }",
      "#v18-multi-enemy-row.active { display: flex; }",
      ".battle-arena.v18-multi-mode #enemy-canvas { display: none !important; }",
      ".battle-arena.v18-multi-mode > .enemy-hp-track, .battle-arena.v18-multi-mode > .v12-ehp-wrap, .battle-arena.v18-multi-mode .v12-ehp-wrap { display: none !important; }",
      ".v18-me-card { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 3px; min-width: 0; flex: 1 1 0; max-width: 210px; padding: 6px 8px 7px; border-radius: 12px; border: 2px solid transparent; background: transparent; box-shadow: none; color: #f8fafc; cursor: default; transition: transform .16s ease, border-color .16s ease, background .16s ease, box-shadow .16s ease, opacity .25s ease; user-select: none; box-sizing: border-box; overflow: visible; }",
      "#v18-multi-enemy-row[data-count='2'] .v18-me-card { max-width: 230px; }",
      "#v18-multi-enemy-row[data-count='3'] .v18-me-card { max-width: 196px; }",
      "#v18-multi-enemy-row[data-count='4'] .v18-me-card { max-width: 168px; padding: 5px 5px 6px; }",
      "#v18-multi-enemy-row.v18-me-targetable .v18-me-card:not(.dead) { cursor: pointer; }",
      "#v18-multi-enemy-row.v18-me-targetable .v18-me-card:not(.dead):hover, #v18-multi-enemy-row.v18-me-targetable .v18-me-card:not(.dead):focus-visible { border-color: #facc15; background: linear-gradient(180deg, rgba(30,41,59,0.78), rgba(15,23,42,0.62)); box-shadow: 0 0 18px rgba(250,204,21,0.48), inset 0 0 12px rgba(250,204,21,0.14); transform: translateY(-2px); outline: none; }",
      ".v18-me-card.dead { opacity: 0.22; filter: grayscale(1); pointer-events: none; transform: scale(0.92); }",
      ".v18-me-tgt-slot { width: 100%; min-height: 20px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".v18-me-tgt { display: inline-flex; align-items: center; justify-content: center; gap: 2px; background: linear-gradient(90deg, #fde047, #facc15); color: #0f172a; font-size: 10.5px; font-weight: 900; line-height: 1.15; padding: 2px 9px; border-radius: 999px; white-space: nowrap; box-shadow: 0 2px 8px rgba(250,204,21,0.45); visibility: hidden; opacity: 0; transition: opacity .14s ease; }",
      "#v18-multi-enemy-row.v18-me-targetable .v18-me-card:not(.dead):hover .v18-me-tgt, #v18-multi-enemy-row.v18-me-targetable .v18-me-card:not(.dead):focus-visible .v18-me-tgt { visibility: visible; opacity: 1; }",
      ".v18-me-card.v18-me-lock-flash:not(.dead) { z-index: 9; animation: v18MeLockFlash .42s ease-out both; }",
      ".v18-me-card.v18-me-lock-flash:not(.dead) .v18-me-tgt { visibility: visible; opacity: 1; }",
      ".v18-me-cv-wrap { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; padding: 2px 0; }",
      ".v18-me-cv { width: clamp(78px, 14.5dvh, 136px); height: clamp(78px, 14.5dvh, 136px); image-rendering: pixelated; image-rendering: crisp-edges; transition: transform .16s ease, filter .16s ease; }",
      "#v18-multi-enemy-row[data-count='3'] .v18-me-cv { width: clamp(72px, 13.5dvh, 122px); height: clamp(72px, 13.5dvh, 122px); }",
      "#v18-multi-enemy-row[data-count='4'] .v18-me-cv { width: clamp(60px, 11.5dvh, 102px); height: clamp(60px, 11.5dvh, 102px); }",
      ".v18-me-name { font-size: clamp(11px, 1.35vw, 13.5px); font-weight: 800; color: #fef9c3; text-align: center; line-height: 1.2; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".v18-me-attr { font-size: clamp(9.5px, 1.1vw, 11px); font-weight: 700; padding: 1px 7px; border-radius: 999px; color: #fff; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }",
      ".v18-me-hpbar { width: 100%; height: 8px; border-radius: 999px; background: rgba(15,23,42,0.95); border: 1px solid rgba(148,163,184,0.45); overflow: hidden; }",
      ".v18-me-hpfill { height: 100%; background: linear-gradient(90deg, #ef4444, #facc15, #22c55e); transition: width .24s ease; }",
      ".v18-me-hptxt { font-size: clamp(10px, 1.15vw, 11.5px); color: #e2e8f0; font-weight: 800; font-variant-numeric: tabular-nums; }",
      ".v18-me-card.hit, .v18-me-card.v18-me-hit-strong { z-index: 6; animation: v18MeHitStrong .48s cubic-bezier(.22,.9,.32,1) both; }",
      ".v18-me-card.v18-me-hit-strong .v18-me-cv { animation: v18MeSpriteRecoil .48s ease-out both; }",
      ".v18-me-card.v18-me-acting { z-index: 30; animation: v18MeActLunge .46s ease-out both; }",
      ".v18-me-card.v18-me-acting .v18-me-cv { filter: drop-shadow(0 0 12px rgba(192,132,252,0.85)); }",
            ".v18-me-card.v18-me-casting { z-index: 8; animation: v18MeCastGlow .82s ease-in-out both; }",
      ".v18-me-card.v18-me-acting, .v18-me-card.v18-me-casting { border-color: transparent !important; background: transparent !important; box-shadow: none !important; }",
      ".v18-me-card.v18-me-acting .v18-me-tgt-slot, /* v18-p90-me-cast-hide */ .v18-me-card.v18-me-casting .v18-me-name,.v18-me-card.v18-me-casting .v18-me-attr,.v18-me-card.v18-me-casting .v18-me-hpbar,.v18-me-card.v18-me-casting .v18-me-hptxt,.v18-me-card.v18-me-casting .v18-me-tgt-slot,.v18-me-card.v18-me-acting .v18-me-name, .v18-me-card.v18-me-acting .v18-me-attr, .v18-me-card.v18-me-acting .v18-me-hpbar, .v18-me-card.v18-me-acting .v18-me-hptxt, .v18-me-card.v18-me-casting .v18-me-tgt-slot, .v18-me-card.v18-me-casting .v18-me-name, .v18-me-card.v18-me-casting .v18-me-attr, .v18-me-card.v18-me-casting .v18-me-hpbar, .v18-me-card.v18-me-casting .v18-me-hptxt { opacity: 0 !important; visibility: hidden !important; }",
      ".v18-me-card.v18-me-casting .v18-me-cv { animation: v18MeCastFloat .82s ease-in-out both; }",
      "@keyframes v18MeHitStrong { 0%{transform:translate(0,0) scale(1)} 14%{transform:translate(-10px,-8px) scale(0.93) rotate(-3deg);filter:brightness(2.2)} 32%{transform:translate(11px,-5px) scale(0.95) rotate(3deg);filter:brightness(1.75)} 52%{transform:translate(-7px,-2px) scale(0.97) rotate(-2deg);filter:brightness(1.35)} 74%{transform:translate(5px,0) scale(0.99)} 100%{transform:translate(0,0) scale(1);filter:none} }",
      "@keyframes v18MeSpriteRecoil { 0%{transform:scale(1);filter:brightness(2.8) saturate(0.2)} 25%{transform:translateY(-10px) scale(1.08,0.86);filter:brightness(2.1) drop-shadow(0 0 14px #fb7185)} 60%{transform:translateY(-4px) scale(0.95,1.05)} 100%{transform:scale(1);filter:none} }",
      "@keyframes v18MeActLunge { 0%{transform:translate3d(0,0,0) scale(1)} 20%{transform:translate3d(calc(var(--v13-elx,0px)*-0.14),calc(var(--v13-ely,92px)*-0.14),0) scale(0.96)} 56%{transform:translate3d(var(--v13-elx,0px),var(--v13-ely,92px),0) scale(1.18)} 100%{transform:translate3d(0,0,0) scale(1)} }",
      "@keyframes v18MeCastGlow { 0%{transform:translateY(0) scale(1)} 40%{transform:translateY(-10px) scale(1.09)} 75%{transform:translateY(-7px) scale(1.06)} 100%{transform:translateY(0) scale(1)} }",
      "@keyframes v18MeCastFloat { 0%{transform:translateY(0) scale(1)} 45%{transform:translateY(-12px) scale(1.22);filter:brightness(1.6) drop-shadow(0 0 18px #38bdf8)} 80%{transform:translateY(-8px) scale(1.15);filter:brightness(1.35) drop-shadow(0 0 12px #facc15)} 100%{transform:translateY(0) scale(1);filter:none} }",
      "@keyframes v18MeLockFlash { 0%{border-color:#fef08a;background:linear-gradient(180deg,rgba(250,204,21,0.34),rgba(30,41,59,0.72));box-shadow:0 0 28px rgba(254,240,138,0.95),inset 0 0 18px rgba(254,240,138,0.42);transform:translateY(-3px) scale(1.03)} 42%{border-color:#facc15;background:linear-gradient(180deg,rgba(30,41,59,0.75),rgba(15,23,42,0.58));box-shadow:0 0 20px rgba(250,204,21,0.68),inset 0 0 12px rgba(250,204,21,0.2);transform:translateY(-2px) scale(1.01)} 100%{border-color:transparent;background:transparent;box-shadow:none;transform:translateY(0) scale(1)} }",
      "@media (max-width: 720px) { #v18-multi-enemy-row { gap: 5px; padding: 4px 4px 2px; } .v18-me-card { padding: 4px 4px 5px; gap: 2px; border-radius: 9px; } .v18-me-tgt-slot { min-height: 17px; } .v18-me-tgt { font-size: 9.5px; padding: 1px 6px; } .v18-me-cv { width: clamp(58px, 15vw, 84px) !important; height: clamp(58px, 15vw, 84px) !important; } #v18-multi-enemy-row[data-count='4'] .v18-me-cv { width: clamp(46px, 12vw, 66px) !important; height: clamp(46px, 12vw, 66px) !important; } .v18-me-name { font-size: 10px; } .v18-me-attr { font-size: 8.5px; padding: 1px 4px; } .v18-me-hptxt { font-size: 9px; } }",
      "@media (max-height: 620px) { .v18-me-cv { width: clamp(54px, 13dvh, 88px) !important; height: clamp(54px, 13dvh, 88px) !important; } .v18-me-card { padding: 3px 5px 4px; gap: 2px; } .v18-me-tgt-slot { min-height: 16px; } }"
    ].join("\n");
    (document.head || document.documentElement || document.body).appendChild(st);
  }

  function isBossLike(sp) { return !!(sp && (sp.isBoss || sp.isSuperBoss || sp.isLastBoss)); }
  var SCOPE_RANK = { single: 0, same_species: 1, same_attr: 2, multi_attr: 3, all: 4 };
  var SCOPE_LABELS = {
    single: "単体",
    same_species: "同種全員",
    same_attr: "同属性全員",
    multi_attr: "複数属性全員",
    all: "全員"
  };

  function getSpellScope(skillName, sk) {
    var s = sk && sk.targetScope ? String(sk.targetScope) : "";
    if (!s) {
      if (sk && (sk.aoe || sk.all || sk.allEnemies || sk.target === "all")) s = "all";
      else if (sk && sk.type === "magic") {
        var lv = Number(sk.learnLv || 1);
        if (lv >= 42) s = "all";
        else if (lv >= 33) s = "multi_attr";
        else if (lv >= 21) s = "same_attr";
        else if (lv >= 11) s = "same_species";
        else s = "single";
      } else {
        s = AOE_NAME_RE.test(String(skillName || "")) && !(sk && Number(sk.learnLv || 99) < 11) ? "all" : "single";
      }
    }
    if (!Object.prototype.hasOwnProperty.call(SCOPE_RANK, s)) s = "single";
    return {
      scope: s,
      rank: SCOPE_RANK[s],
      label: SCOPE_LABELS[s] || "単体",
      multiAttrs: (sk && Array.isArray(sk.multiAttrs)) ? sk.multiAttrs.slice() : null
    };
  }

  function clampScope(scope, maxScope) {
    var r = SCOPE_RANK[scope] || 0;
    var mr = (maxScope && Object.prototype.hasOwnProperty.call(SCOPE_RANK, maxScope)) ? SCOPE_RANK[maxScope] : 4;
    if (r <= mr) return scope;
    return maxScope;
  }

  function getEnemySpeciesKey(e) {
    if (!e) return "";
    if (e.species && e.species.id) return String(e.species.id);
    if (e.id) return String(e.id);
    return String(e._baseName || e.name || "").replace(/[A-D]$/, "");
  }

  function getAllySpeciesKey(u) {
    if (!u) return "";
    if (u.isHero) return "hero";
    return String(u.speciesId || u.monsterId || u.pattern || u.title || u.name || "");
  }

  function resolveTargetsGeneric(list, primaryIdx, scope, multiAttrs, getSpeciesFn, getAttrFn) {
    var alive = [];
    for (var i = 0; i < (list || []).length; i++) {
      if (list[i] && Number(list[i].hp || 0) > 0) alive.push({ idx: i, unit: list[i] });
    }
    if (!alive.length) return { scope: "single", label: SCOPE_LABELS.single, targets: [], indices: [], matchedAttrs: [] };
    var primary = null;
    for (var p = 0; p < alive.length; p++) {
      if (alive[p].idx === primaryIdx) { primary = alive[p]; break; }
    }
    if (!primary) primary = alive[0];
    var pSp = getSpeciesFn(primary.unit);
    var pAttr = getAttrFn(primary.unit);
    var picked = [];
    var matchedAttrs = [];

    if (scope === "all") {
      picked = alive.slice();
    } else if (scope === "same_species") {
      for (var s = 0; s < alive.length; s++) {
        if (alive[s].idx === primary.idx || (pSp && getSpeciesFn(alive[s].unit) === pSp)) picked.push(alive[s]);
      }
    } else if (scope === "same_attr") {
      for (var a = 0; a < alive.length; a++) {
        if (alive[a].idx === primary.idx || (pAttr && getAttrFn(alive[a].unit) === pAttr)) picked.push(alive[a]);
      }
      if (pAttr) matchedAttrs.push(pAttr);
    } else if (scope === "multi_attr") {
      var attrSet = {};
      if (pAttr) attrSet[pAttr] = true;
      if (Array.isArray(multiAttrs) && multiAttrs.length > 0 && multiAttrs[0] !== "auto2") {
        for (var m = 0; m < multiAttrs.length; m++) attrSet[multiAttrs[m]] = true;
      } else {
        for (var a2 = 0; a2 < alive.length; a2++) {
          var candAttr = getAttrFn(alive[a2].unit);
          if (candAttr && !attrSet[candAttr]) { attrSet[candAttr] = true; break; }
        }
      }
      for (var k = 0; k < alive.length; k++) {
        var ua = getAttrFn(alive[k].unit);
        if (alive[k].idx === primary.idx || (ua && attrSet[ua])) {
          picked.push(alive[k]);
          if (ua && matchedAttrs.indexOf(ua) === -1) matchedAttrs.push(ua);
        }
      }
    } else {
      picked = [primary];
    }
    if (!picked.length) picked = [primary];
    return {
      scope: scope,
      label: SCOPE_LABELS[scope] || "単体",
      targets: picked.map(function (x) { return x.unit; }),
      indices: picked.map(function (x) { return x.idx; }),
      matchedAttrs: matchedAttrs
    };
  }

  function resolveEnemyTargets(enemies, targetIdx, skillName, sk, maxScope) {
    var info = getSpellScope(skillName, sk);
    var effScope = clampScope(info.scope, maxScope);
    return resolveTargetsGeneric(
      enemies, targetIdx, effScope, info.multiAttrs,
      getEnemySpeciesKey,
      function (e) { return String((e && (e.attrSubject || e.subject)) || ""); }
    );
  }

  function resolveAllyTargets(party, targetIdx, skillName, sk, maxScope) {
    var info = getSpellScope(skillName, sk);
    var effScope = clampScope(info.scope, maxScope);
    return resolveTargetsGeneric(
      party, targetIdx, effScope, info.multiAttrs,
      getAllySpeciesKey,
      function (u) { return String((u && u.subject) || "国語"); }
    );
  }

  function isAoeSkill(skillName, sk) {
    return getSpellScope(skillName, sk).scope !== "single";
  }
  function isAoeItem(itemName, def) {
    if (def && (def.aoe || def.all || def.allEnemies)) return true;
    return /全体|ばくだん|爆弾|星石|星雨|流星|嵐|吹雪|光玉/.test(String(itemName || ""));
  }
  function decideGroupSize(primarySpecies, zoneType, opts) {
    if (opts && typeof opts.forceCount === "number") return Math.max(1, Math.min(4, Math.floor(opts.forceCount)));
    if (!primarySpecies || isBossLike(primarySpecies)) return 1;
    if (primarySpecies.isMetal) return Math.random() < 0.7 ? 1 : 2;
    var st = SL.State && SL.State.get ? SL.State.get() : null;
    var party = (st && Array.isArray(st.party)) ? st.party : [];
    var avgLv = 1;
    if (party.length > 0) {
      var sumLv = 0;
      for (var i = 0; i < party.length; i++) sumLv += Number(party[i].lv || 1);
      avgLv = sumLv / party.length;
    }
    var r = Math.random();
    var isLateZone = /demon_|hidden_|tower_|star_|stage_|s(9|1[0-9]|20)/i.test(String(zoneType || ""));
    if (party.length <= 1 && avgLv < 2 && !isLateZone) return 1;
    if (party.length <= 1 && avgLv < 4 && !isLateZone) return r < 0.78 ? 1 : 2;
    if (isLateZone || avgLv >= 14) {
      if (r < 0.16) return 1;
      if (r < 0.52) return 2;
      if (r < 0.86) return 3;
      return 4;
    }
    if (r < 0.25) return 1;
    if (r < 0.70) return 2;
    return 3;
  }
  function createSingleEnemy(sp, pickAttrFn) {
    var en = SL.Monsters && typeof SL.Monsters.createEnemy === "function"
      ? SL.Monsters.createEnemy(sp)
      : Object.assign({ name: (sp && sp.name) || "モンスター", hp: 20, maxHp: 20, atk: 6, def: 3, exp: 10, gold: 10, skills: [] }, sp || {});
    en.species = en.species || sp;
    if (typeof pickAttrFn === "function") en.attrSubject = pickAttrFn(en.subject);
    else en.attrSubject = en.attrSubject || en.subject || "国語";
    en._baseName = en.name;
    if (SL.V14Balance && typeof SL.V14Balance.applyShinyVariant === "function") {
      try { SL.V14Balance.applyShinyVariant(en); } catch (_) { void _; }
    }
    en._sleepTurns = 0; en._blindTurns = 0; en._sealTurns = 0; en._countedDead = false;
    return en;
  }
  function buildGroup(primarySpecies, zoneType, pickAttrFn, opts) {
    ensureStyles();
    var count = decideGroupSize(primarySpecies, zoneType, opts);
    var list = [createSingleEnemy(primarySpecies, pickAttrFn)];
    if (count > 1) {
      for (var i = 1; i < count; i++) {
        var sp = primarySpecies;
        if (Math.random() < 0.45 && SL.Monsters && typeof SL.Monsters.pickForZone === "function" && zoneType) {
          try {
            var cand = SL.Monsters.pickForZone(zoneType);
            if (cand && !isBossLike(cand) && !cand.isMetal) sp = cand;
          } catch (_) { void _; }
        }
        list.push(createSingleEnemy(sp, pickAttrFn));
      }
      var hpScale = count === 2 ? 0.85 : (count === 3 ? 0.74 : 0.66);
      var atkScale = count === 2 ? 0.86 : (count === 3 ? 0.76 : 0.68);
      for (var j = 0; j < list.length; j++) {
        var e = list[j];
        if (!e.species || !e.species.isMetal) {
          e.maxHp = Math.max(8, Math.round((e.maxHp || e.hp || 10) * hpScale));
          e.hp = e.maxHp;
        }
        e.atk = Math.max(2, Math.round((e.atk || 5) * atkScale));
        e._groupAtkScale = atkScale;
      }
      var nameCounts = {};
      for (var k = 0; k < list.length; k++) {
        var bn = list[k]._baseName || list[k].name;
        nameCounts[bn] = (nameCounts[bn] || 0) + 1;
      }
      var seen = {}, letters = ["A", "B", "C", "D"];
      for (var m = 0; m < list.length; m++) {
        var bn2 = list[m]._baseName || list[m].name;
        if (nameCounts[bn2] > 1) {
          var idx = seen[bn2] || 0;
          seen[bn2] = idx + 1;
          list[m].name = bn2 + letters[idx % letters.length];
        }
        list[m]._groupIdx = m;
      }
    } else { list[0]._groupIdx = 0; }
    return list;
  }
  function formatAppearanceLog(enemies, bannerNote) {
    if (!enemies || !enemies.length) return "";
    var hasShiny = enemies.some(function (x) { return !!(x && x._isShiny); });
    var shinyTip = hasShiny ? "\n✨ きらめく個体が出現！倒すと経験値2倍＆ゴールド2.2倍の大チャンス！" : "";
    if (enemies.length === 1) {
      var e = enemies[0];
      return (e.isBoss ? "【ボス出現！】" : "") + e.name + "（属性：" + e.attrSubject + "）が あらわれた！" + shinyTip + (bannerNote ? "\n" + bannerNote : "");
    }
    var names = enemies.map(function (x) { return x.name; }).join("・");
    return "敵が " + enemies.length + "体 あらわれた！\n【" + names + "】" + shinyTip + (bannerNote ? "\n" + bannerNote : "\n（敵をタップすると狙う相手を切り替えられます）");
  }
  function clearTargetLockFlash(overlay) {
    lockFlashIdx = -1;
    lockFlashUntil = 0;
    if (lockFlashTimer) { clearTimeout(lockFlashTimer); lockFlashTimer = null; }
    if (typeof document === "undefined") return;
    var root = overlay || document.getElementById("battle-overlay");
    if (!root || !root.querySelectorAll) return;
    var cards = root.querySelectorAll(".v18-me-card.v18-me-lock-flash");
    for (var i = 0; i < cards.length; i++) cards[i].classList.remove("v18-me-lock-flash");
  }
  function flashTargetLock(overlay, idx, durMs) {
    var ms = typeof durMs === "number" && durMs > 0 ? durMs : 420;
    clearTargetLockFlash(overlay);
    lockFlashIdx = idx;
    lockFlashUntil = Date.now() + ms;
    if (typeof document !== "undefined") {
      var root = overlay || document.getElementById("battle-overlay");
      if (root && root.querySelector) {
        var c = root.querySelector('.v18-me-card[data-me-idx="' + idx + '"]');
        if (c && !c.classList.contains("dead")) {
          c.classList.remove("v18-me-lock-flash");
          try { void c.offsetWidth; } catch (_) { void _; }
          c.classList.add("v18-me-lock-flash");
        }
      }
    }
    lockFlashTimer = setTimeout(function () { clearTargetLockFlash(overlay); }, ms);
  }
  function setTargetSelectMode(overlay, enabled) {
    targetSelectActive = !!enabled;
    if (!targetSelectActive) clearTargetLockFlash(overlay);
    if (typeof document === "undefined") return;
    var root = overlay || document.getElementById("battle-overlay");
    if (!root || !root.querySelector) return;
    var row = root.querySelector("#v18-multi-enemy-row");
    if (!row || !row.classList) return;
    if (targetSelectActive) row.classList.add("v18-me-targetable");
    else row.classList.remove("v18-me-targetable");
  }
  function isTargetSelectMode() { return !!targetSelectActive; }
  function renderArena(overlay, enemies, targetIdx, onSelect) {
    ensureStyles();
    if (typeof document === "undefined" || !overlay) return;
    var arena = overlay.querySelector ? overlay.querySelector(".battle-arena") : null;
    if (!arena) return;
    var row = arena.querySelector("#v18-multi-enemy-row");
    if (!row) {
      row = document.createElement("div");
      row.id = "v18-multi-enemy-row";
      var allyStage = arena.querySelector("#v13-ally-stage");
      if (allyStage && allyStage.parentNode === arena) arena.insertBefore(row, allyStage);
      else arena.appendChild(row);
    }
    if (!enemies || enemies.length <= 1) {
      arena.classList.remove("v18-multi-mode");
      row.classList.remove("active", "v18-me-targetable");
      row.removeAttribute("data-count");
      while (row.firstChild) row.removeChild(row.firstChild);
      return;
    }
    arena.classList.add("v18-multi-mode");
    row.classList.add("active");
    if (targetSelectActive) row.classList.add("v18-me-targetable");
    else row.classList.remove("v18-me-targetable");
    row.setAttribute("data-count", String(enemies.length));
    while (row.firstChild) row.removeChild(row.firstChild);
    var subjCols = (SL.DB && SL.DB.SUBJECT_COLORS) || {};
    for (var i = 0; i < enemies.length; i++) {
      (function (idx, en) {
        var dead = en.hp <= 0;
        var card = document.createElement("div");
        var isLockFlashing = (!dead && idx === lockFlashIdx && Date.now() < lockFlashUntil);
        card.className = "v18-me-card" + (idx === targetIdx && !dead ? " selected" : "") + (isLockFlashing ? " v18-me-lock-flash" : "") + (dead ? " dead" : "");
        card.setAttribute("data-me-idx", String(idx));
        var tgtSlot = document.createElement("div"); tgtSlot.className = "v18-me-tgt-slot";
        var tgt = document.createElement("div"); tgt.className = "v18-me-tgt"; tgt.textContent = "🎯 ターゲット";
        tgtSlot.appendChild(tgt); card.appendChild(tgtSlot);
        var cvWrap = document.createElement("div"); cvWrap.className = "v18-me-cv-wrap";
        var cv = document.createElement("canvas"); cv.className = "v18-me-cv"; cv.width = 32; cv.height = 32;
        try { if (SL.Monsters && typeof SL.Monsters.drawMonster === "function" && en.species) SL.Monsters.drawMonster(cv, en.species); } catch (_) { void _; }
        cvWrap.appendChild(cv); card.appendChild(cvWrap);
        var nm = document.createElement("div"); nm.className = "v18-me-name"; nm.textContent = en.name; card.appendChild(nm);
        var attr = document.createElement("div"); attr.className = "v18-me-attr"; attr.style.background = subjCols[en.attrSubject] || "#2563eb"; attr.textContent = en.attrSubject || "国語"; card.appendChild(attr);
        var bar = document.createElement("div"); bar.className = "v18-me-hpbar";
        var fill = document.createElement("div"); fill.className = "v18-me-hpfill";
        fill.style.width = Math.max(0, Math.min(100, Math.round((Math.max(0, en.hp) / Math.max(1, en.maxHp)) * 100))) + "%";
        bar.appendChild(fill); card.appendChild(bar);
        var hpt = document.createElement("div"); hpt.className = "v18-me-hptxt";
        hpt.textContent = dead ? "撃破！" : ("HP " + Math.max(0, en.hp) + "/" + en.maxHp);
        card.appendChild(hpt);
        if (!dead && typeof onSelect === "function") card.addEventListener("click", function () { if (!targetSelectActive) return; flashTargetLock(overlay, idx, 420); onSelect(idx); });
        row.appendChild(card);
      })(i, enemies[i]);
    }
  }
  function flashTarget(overlay, targetIdx, allHit) {
    if (!overlay || !overlay.querySelectorAll) return;
    var cards = overlay.querySelectorAll(".v18-me-card");
    var idxList = Array.isArray(allHit) ? allHit : null;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], idx = parseInt(c.getAttribute("data-me-idx"), 10);
      var hitOk = idxList ? (idxList.indexOf(idx) !== -1) : (allHit || idx === targetIdx);
      if (hitOk && !c.classList.contains("dead")) {
        c.classList.remove("hit", "v18-me-hit-strong");
        try { void c.offsetWidth; } catch (_) { void _; }
        c.classList.add("v18-me-hit-strong");
        (function (el) { setTimeout(function () { el.classList.remove("hit", "v18-me-hit-strong"); }, 500); })(c);
      }
    }
  }
  function pulseEnemyActor(overlay, enemyIdx, mode, durMs) {
    if (!overlay || !overlay.querySelector) return;
    var card = overlay.querySelector('.v18-me-card[data-me-idx="' + enemyIdx + '"]');
    if (!card || card.classList.contains("dead")) return;
    var cls = mode === "cast" ? "v18-me-casting" : "v18-me-acting";
    card.classList.remove("v18-me-acting", "v18-me-casting");
    try { void card.offsetWidth; } catch (_) { void _; }
    card.classList.add(cls);
    setTimeout(function () { card.classList.remove(cls); }, durMs || (mode === "cast" ? 860 : 480));
  }
  function clearArena(overlay) {
    if (!overlay || !overlay.querySelector) return;
    var arena = overlay.querySelector(".battle-arena");
    if (arena) arena.classList.remove("v18-multi-mode");
    var row = overlay.querySelector("#v18-multi-enemy-row");
    if (row) { row.classList.remove("active"); row.removeAttribute("data-count"); while (row.firstChild) row.removeChild(row.firstChild); }
  }

  SL.V18MultiBattle = {
    _ver: 2, isBossLike: isBossLike, isAoeSkill: isAoeSkill, isAoeItem: isAoeItem,
    getSpellScope: getSpellScope, resolveEnemyTargets: resolveEnemyTargets, resolveAllyTargets: resolveAllyTargets, SCOPE_LABELS: SCOPE_LABELS,
    decideGroupSize: decideGroupSize, buildGroup: buildGroup, formatAppearanceLog: formatAppearanceLog,
    renderArena: renderArena, setTargetSelectMode: setTargetSelectMode, isTargetSelectMode: isTargetSelectMode, flashTargetLock: flashTargetLock, flashTarget: flashTarget, pulseEnemyActor: pulseEnemyActor, clearArena: clearArena
  };

  try { if (typeof document !== "undefined" && document.head && !document.getElementById("v18-p89-me-hide-style")) { var _st = document.createElement("style"); _st.id = "v18-p89-me-hide-style"; _st.textContent = "/* v18-p89-me-hide */ /* v18-p90-me-cast-hide */ .v18-me-card.v18-me-casting .v18-me-name,.v18-me-card.v18-me-casting .v18-me-attr,.v18-me-card.v18-me-casting .v18-me-hpbar,.v18-me-card.v18-me-casting .v18-me-hptxt,.v18-me-card.v18-me-casting .v18-me-tgt-slot,.v18-me-card.v18-me-acting .v18-me-name,.v18-me-card.v18-me-acting .v18-me-attr,.v18-me-card.v18-me-acting .v18-me-hpbar,.v18-me-card.v18-me-acting .v18-me-hptxt,.v18-me-card.v18-me-acting .v18-me-tgt-slot{opacity:0!important;visibility:hidden!important;}"; document.head.appendChild(_st); } } catch (_) { void _; }
})();
