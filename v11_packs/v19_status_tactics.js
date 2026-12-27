/* v19_status_tactics.js - Phase 122: Sleep/Paralyze/Burn Status & Elemental Tactics System */
(function () {
  if (typeof window === "undefined") return;
  window.SL = window.SL || {};
  var SL = window.SL;
  if (SL.V19StatusTactics && SL.V19StatusTactics._ver >= 1) return;

  var STYLE_ID = "v19-p122-status-tactics-style";
  var WARD_PILL_ID = "v19-p122-status-ward-pill";

  var STATUS_META = {
    sleep:    { label: "ねむり", icon: "💤", badge: "💤ねむり", cls: "v19-st-sleep",    tagCls: "v19-st-tag-sleep" },
    paralyze: { label: "まひ",   icon: "⚡", badge: "⚡まひ",   cls: "v19-st-paralyze", tagCls: "v19-st-tag-paralyze" },
    burn:     { label: "やけど", icon: "🔥", badge: "🔥やけど", cls: "v19-st-burn",     tagCls: "v19-st-tag-burn" }
  };

  // 既存防具への自然な耐性マッピング（カタログ属性と合算・最大値採用）
  var ARMOR_RESIST_FALLBACK = {
    "目覚めの頭巾":       { sleep: 0.90 },
    "絶縁の雷マント":     { paralyze: 0.90 },
    "耐熱の氷織衣":       { burn: 0.90 },
    "星守護のティアラ鎧": { sleep: 0.85, paralyze: 0.85, burn: 0.85 },
    "水のはごろも":       { burn: 1.00 },
    "白銀の氷マント":     { burn: 0.85 },
    "紅蓮の炎鎧":         { burn: 1.00, paralyze: 0.85 },
    "天空の聖衣":         { sleep: 0.75, paralyze: 0.75, burn: 0.75 },
    "統合の聖鎧":         { sleep: 0.50, paralyze: 0.50, burn: 0.50 },
    "創世の星鎧":         { sleep: 0.70, paralyze: 0.70, burn: 0.70 }
  };

  function getState() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }
  function getItemDef(name) {
    try { return (SL.State && SL.State.ITEM_DEFS && name) ? SL.State.ITEM_DEFS[name] : null; } catch (_) { return null; }
  }
  function ensureStatusObj(u) {
    if (!u) return { sleep: 0, paralyze: 0, burn: 0 };
    if (!u._status || typeof u._status !== "object") u._status = { sleep: 0, paralyze: 0, burn: 0 };
    u._status.sleep = Math.max(0, Number(u._status.sleep || 0));
    u._status.paralyze = Math.max(0, Number(u._status.paralyze || 0));
    u._status.burn = Math.max(0, Number(u._status.burn || 0));
    return u._status;
  }
  function hasStatus(u, kind) {
    if (!u) return false;
    if (kind === "poison") return !!u._poisoned;
    var s = u._status;
    return !!(s && Number(s[kind] || 0) > 0);
  }
  function hasAnyStatus(u, includePoison) {
    if (!u) return false;
    if (includePoison && u._poisoned) return true;
    var s = u._status;
    return !!(s && (s.sleep > 0 || s.paralyze > 0 || s.burn > 0));
  }

  function playStatusSE(kind) {
    try {
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = (SL._getSharedAudioCtx && SL._getSharedAudioCtx()) || (SL._p121AudioCtx || (SL._p121AudioCtx = new AC()));
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume().catch(function (err) { void err; });
      var t0 = ctx.currentTime + 0.01;
      function tone(freq, start, dur, type, gainVal, endFreq) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || "triangle";
        o.frequency.setValueAtTime(freq, t0 + start);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + start + dur);
        g.gain.setValueAtTime(0.0001, t0 + start);
        g.gain.linearRampToValueAtTime(gainVal || 0.12, t0 + start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + start); o.stop(t0 + start + dur + 0.02);
      }
      if (kind === "sleep") {
        tone(523.25, 0, 0.18, "sine", 0.10, 392);
        tone(392.0, 0.14, 0.24, "sine", 0.09, 293.66);
      } else if (kind === "paralyze") {
        tone(980, 0, 0.06, "sawtooth", 0.10, 620);
        tone(1120, 0.07, 0.07, "square", 0.09, 540);
        tone(880, 0.15, 0.09, "sawtooth", 0.08, 420);
      } else if (kind === "burn") {
        tone(320, 0, 0.12, "sawtooth", 0.11, 520);
        tone(240, 0.09, 0.18, "triangle", 0.10, 140);
      } else if (kind === "synergy") {
        [[659.25, 0], [880, 0.05], [1174.66, 0.11], [1567.98, 0.17]].forEach(function (n) {
          tone(n[0], n[1], 0.16, "triangle", 0.11);
        });
      } else if (kind === "ward" || kind === "cure") {
        [[587.33, 0], [783.99, 0.06], [1046.5, 0.12], [1318.5, 0.18]].forEach(function (n) {
          tone(n[0], n[1], 0.18, "sine", 0.10);
        });
      }
    } catch (err) { void err; }
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "@keyframes v19SleepFloat{0%,100%{box-shadow:0 0 0 1px rgba(147,197,253,.7),0 0 12px rgba(59,130,246,.45);}50%{box-shadow:0 0 0 2px rgba(191,219,254,.95),0 0 18px rgba(96,165,250,.7);}}",
      "@keyframes v19ParaBuzz{0%,100%{box-shadow:0 0 0 1px rgba(250,204,21,.75),0 0 12px rgba(234,179,8,.55);}50%{box-shadow:0 0 0 2px rgba(254,240,138,.98),0 0 20px rgba(250,204,21,.8);}}",
      "@keyframes v19BurnGlow{0%,100%{box-shadow:0 0 0 1px rgba(251,146,60,.75),0 0 12px rgba(239,68,68,.55);}50%{box-shadow:0 0 0 2px rgba(254,215,170,.95),0 0 20px rgba(249,115,22,.82);}}",
      ".v19-st-sleep{animation:v19SleepFloat 1.8s ease-in-out infinite!important;}",
      ".v19-st-paralyze{animation:v19ParaBuzz 0.9s ease-in-out infinite!important;}",
      ".v19-st-burn{animation:v19BurnGlow 1.2s ease-in-out infinite!important;}",
      ".v19-st-tag{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:999px;color:#fff;font-size:10px;font-weight:900;margin-left:4px;vertical-align:middle;box-shadow:0 1px 4px rgba(0,0,0,.35);}",
      ".v19-st-tag-sleep{background:linear-gradient(135deg,#2563eb,#6366f1);}",
      ".v19-st-tag-paralyze{background:linear-gradient(135deg,#ca8a04,#eab308);color:#1e1b4b;}",
      ".v19-st-tag-burn{background:linear-gradient(135deg,#dc2626,#f97316);}",
      "#" + WARD_PILL_ID + "{position:fixed;top:clamp(76px,10dvh,96px);right:clamp(8px,1.6vw,18px);z-index:125;pointer-events:none;padding:3px 9px;border-radius:999px;font-weight:800;font-size:11px;color:#fefce8;border:1.5px solid #fde047;background:linear-gradient(135deg,rgba(161,98,7,.94),rgba(202,138,4,.94));box-shadow:0 2px 10px rgba(234,179,8,.38);}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function getUnitStatusResist(unit, kind, state) {
    if (!unit || !STATUS_META[kind]) return 0;
    var st = state || getState();
    if (st && Number(st._v122StatusWardTurns || 0) > 0) return 1.0;
    var res = 0.08;
    var aDef = getItemDef(unit.armor);
    var prop = kind + "Resist";
    if (aDef) {
      if (typeof aDef[prop] === "number") res = Math.max(res, aDef[prop]);
      if (typeof aDef.allStatusResist === "number") res = Math.max(res, aDef.allStatusResist);
    }
    var fb = unit.armor ? ARMOR_RESIST_FALLBACK[unit.armor] : null;
    if (fb && typeof fb[kind] === "number") res = Math.max(res, fb[kind]);
    var lv = Number(unit.lv || 1);
    res += Math.min(0.14, Math.floor(lv / 10) * 0.02);
    return Math.min(1.0, Math.max(0, res));
  }

  function getEnemyStatusResist(enemy, kind) {
    if (!enemy) return 0;
    var nm = String(enemy.name || "") + " " + String(enemy.id || "");
    var res = 0;
    if (enemy.species && enemy.species.isMetal) return 0.95;
    if (enemy.isLastBoss || enemy.isSuperBoss) res = 0.55;
    else if (enemy.isBoss) res = 0.35;
    if (kind === "burn" && /炎|火|フレイム|マグマ|龍|ドラゴ/.test(nm)) res = Math.max(res, 0.75);
    if (kind === "paralyze" && /雷|サンダー|機械|ロボ|ゴーレム/.test(nm)) res = Math.max(res, 0.65);
    if (kind === "sleep" && /ゴースト|幻影|霊|機械/.test(nm)) res = Math.max(res, 0.55);
    return Math.min(0.95, res);
  }

  function tryInflictStatus(target, kind, opts) {
    opts = opts || {};
    if (!target || target.hp <= 0 || !STATUS_META[kind]) return { applied: false, evaded: false, msg: "" };
    var meta = STATUS_META[kind];
    var isEnemy = !!opts.isEnemy;
    var st = opts.state || getState();
    var chance = typeof opts.chance === "number" ? opts.chance : 0.5;
    var turns = opts.turns || (kind === "burn" ? 3 : 2);
    var rng = typeof opts.rng === "function" ? opts.rng : Math.random;

    if (!opts.force) {
      if (!isEnemy) {
        if (st && Number(st._v122StatusWardTurns || 0) > 0) {
          playStatusSE("ward");
          return { applied: false, evaded: true, warded: true, msg: "🛡️ " + target.name + " は 星護のベールで " + meta.label + "を完全回避した！" };
        }
        var uRes = getUnitStatusResist(target, kind, st);
        if (uRes >= 1.0) {
          playStatusSE("ward");
          return { applied: false, evaded: true, immune: true, msg: "🛡️ " + target.name + " は 装備の加護で " + meta.label + "を無効化した！" };
        }
        if (rng() < uRes) {
          return { applied: false, evaded: true, natural: true, msg: "💨 " + target.name + " は " + meta.label + "を ひらりとかわした！" };
        }
        if (rng() >= chance) return { applied: false, evaded: false, msg: "" };
      } else {
        var eRes = getEnemyStatusResist(target, kind);
        var effChance = chance * (1 - eRes);
        if (rng() >= effChance) return { applied: false, evaded: false, msg: "" };
      }
    }

    var s = ensureStatusObj(target);
    s[kind] = Math.max(s[kind], turns);
    playStatusSE(kind);
    var suffix = kind === "sleep"
      ? " は ぐっすり 眠ってしまった！"
      : (kind === "paralyze" ? " は 体がしびれて まひ状態になった！" : " は 炎に包まれ やけど状態になった！（攻撃力↓＆継続ダメージ）");
    return { applied: true, evaded: false, kind: kind, turns: s[kind], msg: meta.icon + " " + target.name + suffix };
  }

  // 属性＆状態異常シナジー倍率計算
  function calcTacticMult(skillOrWeapon, target, opts) {
    opts = opts || {};
    if (!target) return { mult: 1.0, notes: [], synergy: false };
    var elem = String((skillOrWeapon && skillOrWeapon.elem) || opts.elem || "").toLowerCase();
    var kind = String((skillOrWeapon && skillOrWeapon.type) || opts.kind || "").toLowerCase();
    var mult = 1.0;
    var notes = [];
    var synergy = false;
    var s = target._status;

    if (s && s.sleep > 0) {
      mult *= 1.35;
      synergy = true;
      notes.push("💤 ねむり不意打ち！（1.35倍！）");
    }
    if (s && s.paralyze > 0 && (elem === "thunder" || elem === "slash" || elem === "combo" || kind === "phys" || opts.isNormalAtk)) {
      mult *= 1.30;
      synergy = true;
      notes.push("⚡ 感電追撃！（1.30倍！）");
    }
    if (s && s.burn > 0) {
      if (elem === "ice" || elem === "water") {
        mult *= 1.35;
        synergy = true;
        notes.push("❄️ 温度差ブレイク！（1.35倍！）");
      } else if (elem === "wind" || elem === "sonic") {
        mult *= 1.35;
        synergy = true;
        notes.push("🌪️ 烈風延焼コンボ！（1.35倍！）");
      } else if (elem === "fire") {
        s.burn = Math.min(5, s.burn + 1);
        notes.push("🔥 炎追撃で やけど延長！");
      }
    }

    // 敵の種族属性による炎/氷/雷の自然な弱点・耐性（±20%）
    if (opts.isEnemyTarget && (elem === "fire" || elem === "ice" || elem === "thunder")) {
      var nm = String(target.name || "") + " " + String(target.id || "");
      if (elem === "fire" && /氷|雪|スライム|草|木|森|虫/.test(nm)) {
        mult *= 1.25; notes.push("🔥 炎弱点ヒット！");
      } else if (elem === "fire" && /炎|火|マグマ|フレイム/.test(nm)) {
        mult *= 0.75; notes.push("炎に耐性がある…");
      } else if (elem === "ice" && /炎|火|マグマ|龍|ドラゴ/.test(nm)) {
        mult *= 1.25; notes.push("❄️ 氷弱点ヒット！");
      } else if (elem === "thunder" && /機械|ロボ|水|海|鳥|飛行|魚/.test(nm)) {
        mult *= 1.25; notes.push("⚡ 雷弱点ヒット！");
      }
    }

    if (synergy) {
      playStatusSE("synergy");
      if (SL.V18BattlePro && typeof SL.V18BattlePro.playComboCutinP168 === "function") {
        var cutTitle = notes[0] || "⚡ 状態異常コンボ！";
        var cutElem = (s && s.burn > 0) ? (elem === "wind" || elem === "sonic" ? "wind" : "ice") : ((s && s.paralyze > 0) ? "thunder" : "star");
        SL.V18BattlePro.playComboCutinP168(cutTitle, "コンボ倍率 " + (Math.round(mult * 100) / 100) + "倍！", cutElem);
      }
    }
    return { mult: Math.round(mult * 100) / 100, notes: notes, synergy: synergy };
  }

  function getBurnAtkMult(unit) {
    return (unit && hasStatus(unit, "burn")) ? 0.80 : 1.0;
  }

  // ターン開始時の行動可否判定（味方・敵共通）
  function checkActorBeforeTurn(unit, isEnemy, opts) {
    opts = opts || {};
    if (!unit || unit.hp <= 0) return { skip: false };
    var s = unit._status;
    if (!s) return { skip: false };
    var rng = typeof opts.rng === "function" ? opts.rng : Math.random;

    if (s.sleep > 0) {
      s.sleep--;
      var wakeProb = isEnemy ? 0.25 : 0.40;
      if (s.sleep <= 0 || rng() < wakeProb) {
        s.sleep = 0;
        return { skip: false, woke: true, wakeMsg: "☀️ " + unit.name + " は 目を覚ました！" };
      }
      return { skip: true, reason: "sleep", msg: "💤 " + unit.name + " は ぐっすり 眠っている…！" };
    }

    if (s.paralyze > 0) {
      s.paralyze--;
      if (s.paralyze <= 0) {
        return { skip: false, recovered: true, wakeMsg: "✨ " + unit.name + " の 体のしびれが とけた！" };
      }
      var lockProb = isEnemy ? 0.55 : 0.55;
      if (rng() < lockProb) {
        playStatusSE("paralyze");
        return { skip: true, reason: "paralyze", msg: "⚡ " + unit.name + " は 体がしびれて 動けない…！" };
      }
      return { skip: false, wakeMsg: "⚡ " + unit.name + " は しびれをこらえて 動き出した！" };
    }
    return { skip: false };
  }

  // 被弾時の眠り起床判定
  function onUnitDamaged(unit, isPhysical, opts) {
    opts = opts || {};
    if (!unit || unit.hp <= 0 || !hasStatus(unit, "sleep")) return { woke: false, msg: "" };
    var rng = typeof opts.rng === "function" ? opts.rng : Math.random;
    var wakeRate = isPhysical ? 0.55 : 0.25;
    if (rng() < wakeRate) {
      unit._status.sleep = 0;
      return { woke: true, msg: "☀️ 衝撃で " + unit.name + " は 目を覚ました！" };
    }
    return { woke: false, msg: "" };
  }

  // ラウンド終了時のやけどスリップ＆バリアターン更新
  function processBurnTick(party, enemies, state) {
    var logs = [];
    var st = state || getState();
    var i;
    if (Array.isArray(enemies)) {
      for (i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (!e || e.hp <= 0 || !hasStatus(e, "burn")) continue;
        var eRate = (e.isBoss || e.isLastBoss || e.isSuperBoss) ? 0.04 : 0.08;
        var eDmg = Math.max(3, Math.round(Number(e.maxHp || 30) * eRate));
        if (e.species && e.species.isMetal) eDmg = 1;
        e.hp = Math.max(0, e.hp - eDmg);
        e._status.burn = Math.max(0, e._status.burn - 1);
        logs.push("🔥 " + e.name + " は やけどで " + eDmg + " のダメージ！" + (e._status.burn <= 0 ? "（やけどが治った）" : ""));
      }
    }
    if (Array.isArray(party)) {
      for (i = 0; i < party.length; i++) {
        var u = party[i];
        if (!u || u.hp <= 0 || !hasStatus(u, "burn")) continue;
        var uDmg = Math.max(2, Math.round(Number(u.maxHp || 30) * 0.06));
        u.hp = Math.max(1, u.hp - uDmg);
        u._status.burn = Math.max(0, u._status.burn - 1);
        logs.push("🔥 " + u.name + " は やけどで " + uDmg + " のダメージ！" + (u._status.burn <= 0 ? "（やけどが治った）" : ""));
      }
    }
    if (st && Number(st._v122StatusWardTurns || 0) > 0) {
      st._v122StatusWardTurns = Math.max(0, st._v122StatusWardTurns - 1);
      if (st._v122StatusWardTurns === 0) logs.push("✨ 星護のベールの効果が切れた。");
    }
    if (logs.length) playStatusSE("burn");
    return { logs: logs, anyHit: logs.length > 0 };
  }

  function cureUnitStatus(unit, kinds, healHp) {
    if (!unit || unit.hp <= 0) return { cured: [], healed: 0 };
    var targetKinds = (kinds === "all" || !Array.isArray(kinds)) ? ["sleep", "paralyze", "burn", "poison"] : kinds;
    var cured = [];
    var s = ensureStatusObj(unit);
    for (var i = 0; i < targetKinds.length; i++) {
      var k = targetKinds[i];
      if (k === "poison") {
        if (unit._poisoned) {
          unit._poisoned = false;
          unit._poisonHeavy = false;
          cured.push("どく");
        }
      } else if (STATUS_META[k] && s[k] > 0) {
        s[k] = 0;
        cured.push(STATUS_META[k].label);
      }
    }
    var healed = 0;
    if (healHp > 0) {
      var before = unit.hp;
      unit.hp = Math.min(unit.maxHp, unit.hp + healHp);
      healed = unit.hp - before;
    }
    if (cured.length || healed > 0) playStatusSE("cure");
    if (SL.V19PoisonChain && SL.V19PoisonChain.syncFieldPoisonBar) SL.V19PoisonChain.syncFieldPoisonBar();
    return { cured: cured, healed: healed };
  }

  function curePartyStatus(state, opts) {
    opts = opts || {};
    var st = state || getState();
    var curedCount = 0;
    if (st && Array.isArray(st.party)) {
      for (var i = 0; i < st.party.length; i++) {
        var u = st.party[i];
        if (!u || u.hp <= 0) continue;
        var r = cureUnitStatus(u, opts.kinds || "all", Number(opts.healHp || 0));
        if (r.cured.length > 0) curedCount++;
      }
    }
    var wardTurns = Number(opts.wardTurns || 0);
    if (st && wardTurns > 0) {
      st._v122StatusWardTurns = Math.max(Number(st._v122StatusWardTurns || 0), wardTurns);
      if (opts.includePoisonWard !== false) {
        st._v121PoisonWardTurns = Math.max(Number(st._v121PoisonWardTurns || 0), wardTurns);
      }
    }
    playStatusSE("ward");
    return { curedCount: curedCount, wardTurns: st ? Number(st._v122StatusWardTurns || 0) : wardTurns };
  }

  function castStatusWard(state, opts) {
    opts = opts || {};
    var st = state || getState();
    var turns = Number(opts.wardTurns || 5);
    if (st) {
      st._v122StatusWardTurns = Math.max(Number(st._v122StatusWardTurns || 0), turns);
      st._v121PoisonWardTurns = Math.max(Number(st._v121PoisonWardTurns || 0), Math.min(turns, 5));
    }
    playStatusSE("ward");
    return { wardTurns: st ? Number(st._v122StatusWardTurns || 0) : turns };
  }

  function clearPartyBattleStatuses(state) {
    var st = state || getState();
    if (!st) return;
    st._v122StatusWardTurns = 0;
    if (Array.isArray(st.party)) {
      for (var i = 0; i < st.party.length; i++) {
        if (st.party[i] && st.party[i]._status) {
          st.party[i]._status.sleep = 0;
          st.party[i]._status.paralyze = 0;
          st.party[i]._status.burn = 0;
        }
      }
    }
  }

  // 敵の状態異常スキル選出（S1序盤は安全のため発動しない）
  function maybePickEnemyStatusSkill(enemy, stageNo, opts) {
    opts = opts || {};
    if (!enemy) return null;
    var sNo = Number(stageNo || enemy.stageNo || 1);
    if (sNo < 2 && !opts.forceStage) return null;
    var rng = typeof opts.rng === "function" ? opts.rng : Math.random;
    var nm = String(enemy.name || "") + " " + String(enemy.id || "");
    var baseRate = enemy.isBoss ? 0.24 : (sNo >= 4 ? 0.20 : 0.14);
    if (rng() >= baseRate) return null;

    if (/雷|サンダー|機械|ロボ|電気|プラズマ|嵐/.test(nm)) {
      return { name: "しびれ放電", statusKind: "paralyze", statusChance: sNo >= 4 ? 0.45 : 0.35, scope: sNo >= 5 ? "all" : "single", elem: "thunder" };
    }
    if (/炎|火|フレイム|マグマ|龍|ドラゴ|赤/.test(nm)) {
      return { name: "しゃくねつ炎", statusKind: "burn", statusChance: sNo >= 4 ? 0.50 : 0.38, scope: sNo >= 4 ? "all" : "single", elem: "fire" };
    }
    if (/幻|夢|歌|妖精|霊|霧|ゴースト|キノコ|花/.test(nm)) {
      return { name: "ねむりの粉", statusKind: "sleep", statusChance: 0.36, scope: sNo >= 5 ? "all" : "single", elem: "sonic" };
    }
    var pool = [
      { name: "ねむりの粉",   statusKind: "sleep",    statusChance: 0.32, scope: "single", elem: "sonic" },
      { name: "しびれ放電",   statusKind: "paralyze", statusChance: 0.34, scope: "single", elem: "thunder" },
      { name: "しゃくねつ炎", statusKind: "burn",     statusChance: 0.38, scope: sNo >= 4 ? "all" : "single", elem: "fire" }
    ];
    return pool[Math.floor(rng() * pool.length)];
  }

  function syncBattleVisuals(enemies, state) {
    if (typeof document === "undefined") return;
    ensureStyles();
    var st = state || getState();
    var i, k, keys = ["sleep", "paralyze", "burn"];

    // 味方カードのバッジ＆枠
    if (st && Array.isArray(st.party)) {
      var pCards = document.querySelectorAll("#battle-party-row .bp-card, #party-row .bp-card");
      for (i = 0; i < pCards.length; i++) {
        var u = st.party[i];
        var nmEl = pCards[i].querySelector(".bp-name");
        for (var ki = 0; ki < keys.length; ki++) {
          k = keys[ki];
          var activeK = !!(u && u.hp > 0 && hasStatus(u, k));
          pCards[i].classList.toggle(STATUS_META[k].cls, activeK);
          if (nmEl) {
            var oldT = nmEl.querySelector("." + STATUS_META[k].tagCls);
            if (activeK) {
              var remU = Number(u && u._status && u._status[k]) || 0;
              var badgeU = STATUS_META[k].badge + (remU > 0 ? (" " + remU + "T") : "");
              if (!oldT) {
                var tg = document.createElement("span");
                tg.className = "v19-st-tag " + STATUS_META[k].tagCls;
                tg.textContent = badgeU;
                nmEl.appendChild(tg);
              } else if (oldT.textContent !== badgeU) {
                oldT.textContent = badgeU;
              }
            } else if (oldT) {
              oldT.remove();
            }
          }
        }
      }
    }

    // 敵側の状態異常バッジ（単体・複数両対応・残りターン表示）
    if (Array.isArray(enemies)) {
      var eNameEl = document.getElementById("enemy-info-pill") || document.getElementById("enemy-name");
      if (eNameEl && enemies[0]) {
        for (var eki = 0; eki < keys.length; eki++) {
          k = keys[eki];
          var maxRemE = 0;
          for (var ei2 = 0; ei2 < enemies.length; ei2++) {
            var en2 = enemies[ei2];
            if (en2 && en2.hp > 0 && hasStatus(en2, k)) {
              maxRemE = Math.max(maxRemE, Number(en2._status && en2._status[k]) || 0);
            }
          }
          var anyE = maxRemE > 0;
          var oldET = eNameEl.querySelector("." + STATUS_META[k].tagCls);
          if (anyE) {
            var badgeE = STATUS_META[k].badge + " " + maxRemE + "T";
            if (!oldET) {
              var etg = document.createElement("span");
              etg.className = "v19-st-tag " + STATUS_META[k].tagCls;
              etg.textContent = badgeE;
              eNameEl.appendChild(etg);
            } else if (oldET.textContent !== badgeE) {
              oldET.textContent = badgeE;
            }
          } else if (oldET) {
            oldET.remove();
          }
        }
      }
    }

    // 星護のベールHUDピル（独立配置でチェインHUD再描画との競合を防止）
    var host = document.getElementById("battle-overlay") || document.body;
    if (host) {
      var pill = document.getElementById(WARD_PILL_ID);
      var wt = st ? Number(st._v122StatusWardTurns || 0) : 0;
      if (wt > 0) {
        if (!pill) {
          pill = document.createElement("span");
          pill.id = WARD_PILL_ID;
          host.appendChild(pill);
        }
        pill.textContent = "✨星護ベール " + wt + "T";
      } else if (pill) {
        pill.remove();
      }
    }
  }

  function onBattleStart(enemies, state) {
    ensureStyles();
    clearPartyBattleStatuses(state);
    if (Array.isArray(enemies)) {
      for (var i = 0; i < enemies.length; i++) {
        if (enemies[i]) enemies[i]._status = { sleep: 0, paralyze: 0, burn: 0 };
      }
    }
    syncBattleVisuals(enemies, state);
  }

  function onBattleEnd(state) {
    clearPartyBattleStatuses(state);
    if (typeof document !== "undefined") {
      var pill = document.getElementById(WARD_PILL_ID);
      if (pill) pill.remove();
    }
  }

  // SL.State.healAll ラップ（全回復時にねむり・まひ・やけども確実解除）
  function hookHealAll() {
    if (!SL.State || typeof SL.State.healAll !== "function" || SL.State._v122HealWrapped) return;
    var orig = SL.State.healAll;
    SL.State._v122HealWrapped = true;
    SL.State.healAll = function () {
      var res = orig.apply(this, arguments);
      clearPartyBattleStatuses(getState());
      return res;
    };
  }
  hookHealAll();
  if (typeof document !== "undefined") {
    var boot = function () { ensureStyles(); hookHealAll(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  SL.V19StatusTactics = {
    _ver: 1,
    STATUS_META: STATUS_META,
    ARMOR_RESIST_FALLBACK: ARMOR_RESIST_FALLBACK,
    ensureStatusObj: ensureStatusObj,
    hasStatus: hasStatus,
    hasAnyStatus: hasAnyStatus,
    getUnitStatusResist: getUnitStatusResist,
    getEnemyStatusResist: getEnemyStatusResist,
    tryInflictStatus: tryInflictStatus,
    calcTacticMult: calcTacticMult,
    getBurnAtkMult: getBurnAtkMult,
    checkActorBeforeTurn: checkActorBeforeTurn,
    onUnitDamaged: onUnitDamaged,
    processBurnTick: processBurnTick,
    cureUnitStatus: cureUnitStatus,
    curePartyStatus: curePartyStatus,
    castStatusWard: castStatusWard,
    clearPartyBattleStatuses: clearPartyBattleStatuses,
    maybePickEnemyStatusSkill: maybePickEnemyStatusSkill,
    syncBattleVisuals: syncBattleVisuals,
    onBattleStart: onBattleStart,
    onBattleEnd: onBattleEnd,
    playStatusSE: playStatusSE
  };
})();
