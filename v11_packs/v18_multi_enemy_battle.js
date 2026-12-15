/* Star Lineage Edu - Phase 35: Multi-Enemy Battle System (1-4 Enemies, Target Select, AOE & Group Turn) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18MultiBattle && SL.V18MultiBattle._ver >= 1) return;

  var STYLE_ID = "v18-p35-multi-enemy-style";
  var AOE_NAME_RE = /全体|オール|嵐|吹雪|メテオ|ノヴァ|閃光|星雨|流星|大爆発|イオ|ギガ|ベギラ|バギ|ヒャダ|デイン|クロス|バースト|サンダー|ブリザード|トルネード|スターライト|フレア|クエイク|ウェーブ|シャワー/;

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#v18-multi-enemy-row { display: none; flex-wrap: nowrap; align-items: flex-end; justify-content: center; gap: 8px; width: 100%; max-width: 100%; padding: 4px 6px 2px; box-sizing: border-box; overflow-x: auto; }",
      "#v18-multi-enemy-row.active { display: flex; }",
      ".battle-arena.v18-multi-mode #enemy-canvas { display: none !important; }",
      ".v18-me-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 82px; max-width: 132px; flex: 1 1 0; padding: 6px 6px 5px; border-radius: 10px; border: 2px solid rgba(148,163,184,0.45); background: rgba(15,23,42,0.72); color: #f8fafc; cursor: pointer; transition: transform .15s ease, border-color .15s ease, box-shadow .15s ease, opacity .25s ease; user-select: none; }",
      ".v18-me-card:hover:not(.dead) { border-color: #7dd3fc; transform: translateY(-2px); }",
      ".v18-me-card.selected:not(.dead) { border-color: #facc15; background: rgba(30,41,59,0.92); box-shadow: 0 0 14px rgba(250,204,21,0.45); transform: translateY(-3px); }",
      ".v18-me-card.dead { opacity: 0.24; filter: grayscale(1); pointer-events: none; transform: scale(0.92); }",
      ".v18-me-card.hit { animation: v18MeHit .18s ease; }",
      "@keyframes v18MeHit { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px);filter:brightness(1.8)} 75%{transform:translateX(6px)} }",
      ".v18-me-tgt { position: absolute; top: -9px; left: 50%; transform: translateX(-50%); background: #facc15; color: #0f172a; font-size: 9.5px; font-weight: 900; padding: 1px 6px; border-radius: 999px; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,.45); display: none; }",
      ".v18-me-card.selected:not(.dead) .v18-me-tgt { display: inline-block; }",
      ".v18-me-cv { width: 64px; height: 64px; image-rendering: pixelated; }",
      ".v18-me-name { font-size: 11px; font-weight: 800; color: #fef9c3; text-align: center; line-height: 1.2; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".v18-me-attr { font-size: 9.5px; font-weight: 700; padding: 1px 5px; border-radius: 999px; color: #fff; }",
      ".v18-me-hpbar { width: 100%; height: 7px; border-radius: 999px; background: rgba(15,23,42,0.95); border: 1px solid rgba(148,163,184,0.4); overflow: hidden; }",
      ".v18-me-hpfill { height: 100%; background: linear-gradient(90deg, #ef4444, #facc15, #22c55e); transition: width .22s ease; }",
      ".v18-me-hptxt { font-size: 9.5px; color: #cbd5e1; font-weight: 700; }",
      ".v18-me-hint { font-size: 10.5px; color: #fde047; font-weight: 700; text-align: center; margin-top: 2px; }",
      "@media (max-width: 640px) { .v18-me-card { min-width: 70px; padding: 4px; } .v18-me-cv { width: 48px; height: 48px; } .v18-me-name { font-size: 10px; } }"
    ].join("\n");
    (document.head || document.documentElement || document.body).appendChild(st);
  }

  function isBossLike(sp) {
    return !!(sp && (sp.isBoss || sp.isSuperBoss || sp.isLastBoss));
  }

  function isAoeSkill(skillName, sk) {
    if (sk && (sk.aoe || sk.all || sk.allEnemies || sk.target === "all")) return true;
    return AOE_NAME_RE.test(String(skillName || ""));
  }

  function isAoeItem(itemName, def) {
    if (def && (def.aoe || def.all || def.allEnemies)) return true;
    return /全体|ばくだん|爆弾|星石|星雨|流星|嵐|吹雪|光玉/.test(String(itemName || ""));
  }

  function decideGroupSize(primarySpecies, zoneType, opts) {
    if (opts && typeof opts.forceCount === "number") {
      return Math.max(1, Math.min(4, Math.floor(opts.forceCount)));
    }
    if (!primarySpecies || isBossLike(primarySpecies)) return 1;
    if (primarySpecies.isMetal) {
      return Math.random() < 0.7 ? 1 : 2;
    }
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
    if (party.length <= 1 && avgLv < 3 && !isLateZone) {
      return r < 0.52 ? 1 : 2;
    }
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
    en._sleepTurns = 0;
    en._blindTurns = 0;
    en._sealTurns = 0;
    en._countedDead = false;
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
          } catch (_) {}
        }
        list.push(createSingleEnemy(sp, pickAttrFn));
      }
      // 複数体時のバランス調整（HP/ATKを気持ちよく戦える水準へスケーリング）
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
      // 同名モンスターに A / B / C / D ラベル付与
      var nameCounts = {};
      for (var k = 0; k < list.length; k++) {
        var bn = list[k]._baseName || list[k].name;
        nameCounts[bn] = (nameCounts[bn] || 0) + 1;
      }
      var seen = {};
      var letters = ["A", "B", "C", "D"];
      for (var m = 0; m < list.length; m++) {
        var bn2 = list[m]._baseName || list[m].name;
        if (nameCounts[bn2] > 1) {
          var idx = seen[bn2] || 0;
          seen[bn2] = idx + 1;
          list[m].name = bn2 + letters[idx % letters.length];
        }
        list[m]._groupIdx = m;
      }
    } else {
      list[0]._groupIdx = 0;
    }
    return list;
  }

  function formatAppearanceLog(enemies, bannerNote) {
    if (!enemies || !enemies.length) return "";
    if (enemies.length === 1) {
      var e = enemies[0];
      return (e.isBoss ? "【ボス出現！】" : "") + e.name + "（属性：" + e.attrSubject + "）が あらわれた！" + (bannerNote ? "\n" + bannerNote : "");
    }
    var names = enemies.map(function (x) { return x.name; }).join("・");
    return "敵が " + enemies.length + "体 あらわれた！\n【" + names + "】" + (bannerNote ? "\n" + bannerNote : "\n（敵をタップすると狙う相手を切り替えられます）");
  }

  function renderArena(overlay, enemies, targetIdx, onSelect) {
    ensureStyles();
    if (typeof document === "undefined" || !overlay) return;
    var arena = overlay.querySelector ? overlay.querySelector(".battle-arena") : null;
    if (!arena) return;
    var row = arena.querySelector("#v18-multi-enemy-row");
    if (!row) {
      row = document.createElement("div");
      row.id = "v18-multi-enemy-row";
      arena.appendChild(row);
    }

    if (!enemies || enemies.length <= 1) {
      arena.classList.remove("v18-multi-mode");
      row.classList.remove("active");
      row.innerHTML = "";
      return;
    }

    arena.classList.add("v18-multi-mode");
    row.classList.add("active");
    row.innerHTML = "";

    var subjCols = (SL.DB && SL.DB.SUBJECT_COLORS) || {};
    for (var i = 0; i < enemies.length; i++) {
      (function (idx, en) {
        var dead = en.hp <= 0;
        var card = document.createElement("div");
        card.className = "v18-me-card" + (idx === targetIdx && !dead ? " selected" : "") + (dead ? " dead" : "");
        card.setAttribute("data-me-idx", String(idx));

        var tgt = document.createElement("div");
        tgt.className = "v18-me-tgt";
        tgt.textContent = "🎯 ターゲット";
        card.appendChild(tgt);

        var cv = document.createElement("canvas");
        cv.className = "v18-me-cv";
        cv.width = 32;
        cv.height = 32;
        try {
          if (SL.Monsters && typeof SL.Monsters.drawMonster === "function" && en.species) {
            SL.Monsters.drawMonster(cv, en.species);
          }
        } catch (_) {}
        card.appendChild(cv);

        var nm = document.createElement("div");
        nm.className = "v18-me-name";
        nm.textContent = en.name;
        card.appendChild(nm);

        var attr = document.createElement("div");
        attr.className = "v18-me-attr";
        attr.style.background = subjCols[en.attrSubject] || "#2563eb";
        attr.textContent = en.attrSubject || "国語";
        card.appendChild(attr);

        var bar = document.createElement("div");
        bar.className = "v18-me-hpbar";
        var fill = document.createElement("div");
        fill.className = "v18-me-hpfill";
        var pct = Math.max(0, Math.min(100, Math.round((Math.max(0, en.hp) / Math.max(1, en.maxHp)) * 100)));
        fill.style.width = pct + "%";
        bar.appendChild(fill);
        card.appendChild(bar);

        var hpt = document.createElement("div");
        hpt.className = "v18-me-hptxt";
        hpt.textContent = dead ? "撃破！" : ("HP " + Math.max(0, en.hp) + "/" + en.maxHp);
        card.appendChild(hpt);

        if (!dead && typeof onSelect === "function") {
          card.addEventListener("click", function () { onSelect(idx); });
        }
        row.appendChild(card);
      })(i, enemies[i]);
    }
  }

  function flashTarget(overlay, targetIdx, allHit) {
    if (!overlay || !overlay.querySelectorAll) return;
    var cards = overlay.querySelectorAll(".v18-me-card");
    if (!cards || !cards.length) return;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var idx = parseInt(c.getAttribute("data-me-idx"), 10);
      if (allHit || idx === targetIdx) {
        if (!c.classList.contains("dead")) {
          c.classList.remove("hit");
          try { void c.offsetWidth; } catch (_) {}
          c.classList.add("hit");
          (function (el) { setTimeout(function () { el.classList.remove("hit"); }, 180); })(c);
        }
      }
    }
  }

  function clearArena(overlay) {
    if (!overlay || !overlay.querySelector) return;
    var arena = overlay.querySelector(".battle-arena");
    if (arena) arena.classList.remove("v18-multi-mode");
    var row = overlay.querySelector("#v18-multi-enemy-row");
    if (row) {
      row.classList.remove("active");
      row.innerHTML = "";
    }
  }

  SL.V18MultiBattle = {
    _ver: 1,
    isBossLike: isBossLike,
    isAoeSkill: isAoeSkill,
    isAoeItem: isAoeItem,
    decideGroupSize: decideGroupSize,
    buildGroup: buildGroup,
    formatAppearanceLog: formatAppearanceLog,
    renderArena: renderArena,
    flashTarget: flashTarget,
    clearArena: clearArena
  };
})();
