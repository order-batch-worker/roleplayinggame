/* v19_explore_growth.js - Phase 123: Healing Spring, Hidden Chests, Elite Symbols & Growth Navigator */
(function () {
  if (typeof window === "undefined") return;
  window.SL = window.SL || {};
  var SL = window.SL;
  if (SL.V19ExploreGrowth && SL.V19ExploreGrowth._ver >= 1) return;

  var STYLE_ID = "v19-p123-explore-style";
  var BTN_ID = "v19-p123-nav-btn";
  var MODAL_ID = "v19-p123-nav-modal";

  // 1. 隠し宝箱（序盤〜中盤 7箇所）
  var HIDDEN_CHESTS = {
    field_start: [
      { id: "p123_hc_field_flower", x: 4,  y: 3,  hint: "北西の花畑の奥",       item: "めざまし草",     gold: 60,  text: "✨ 花畑の足元がきらめいていた！ 隠し宝箱から「めざまし草」と 60G をみつけた！" },
      { id: "p123_hc_field_swamp",  x: 20, y: 14, hint: "南東・毒沼のさらに奥", item: "どくけし草",     gold: 120, text: "✨ 草むらの奥に隠し宝箱を発見！「どくけし草」と 120G を手に入れた！" }
    ],
    shrine_wisdom: [
      { id: "p123_hc_shrine_nw",    x: 1,  y: 1,  hint: "北西の石壁の隅",       item: "星露の解毒薬",   gold: 140, text: "✨ 祠の隅に隠された星箱を発見！「星露の解毒薬」と 140G を手に入れた！" },
      { id: "p123_hc_shrine_se",    x: 13, y: 11, hint: "南東の柱のかげ",       item: "ひんやり軟膏",   gold: 110, text: "✨ 柱のかげに隠し宝箱を発見！「ひんやり軟膏」と 110G を手に入れた！" }
    ],
    continent_main: [
      { id: "p123_hc_cont_nw",      x: 3,  y: 5,  hint: "北西の花畑",           item: "しびれ消し草",   gold: 200, text: "✨ 大陸北西の花畑から隠し宝箱を発見！「しびれ消し草」と 200G を手に入れた！" },
      { id: "p123_hc_cont_mid",     x: 15, y: 14, hint: "中央南・毒沼の東抜け道", item: "ちえのしずく", gold: 250, text: "✨ 毒沼の先に隠し宝箱を発見！「ちえのしずく」と 250G を手に入れた！" },
      { id: "p123_hc_cont_se",      x: 25, y: 16, hint: "南東・黄の塔のさらに奥", item: "星輝の万能薬", gold: 350, text: "✨ 大陸南東の果てに星箱を発見！「星輝の万能薬」と 350G を手に入れた！" }
    ]
  };

  // 2. 回復の泉スポット（マップタイル "h" と座標同期）
  var HEALING_SPRINGS = {
    field_start:    [{ id: "spring_field_east", x: 16, y: 6,  name: "草原の星露の泉",   hint: "東の橋を渡ってすぐ南" }],
    continent_main: [{ id: "spring_cont_mid",   x: 15, y: 9,  name: "統合の癒やしの泉", hint: "中央街道の東わき" }]
  };

  // 3. 強敵シンボル（任意挑戦・初回撃破で対策装備＋高額G）
  var ELITE_SYMBOLS = {
    field_start: [
      {
        id: "p123_elite_wolf", flag: "p123_elite_wolf_clear", x: 21, y: 9, recLv: 4, stageNo: 1,
        name: "👹 草原の孤狼・アルファ", baseId: "sporty_wolf", hint: "東草原の南寄り",
        hpMult: 1.75, atkMult: 1.25, defMult: 1.15, expMult: 3.0, goldMult: 3.5,
        rewardItem: "ヴェノムダガー", rewardGold: 160,
        intro: "鋭いオーラを放つ草原の主『草原の孤狼・アルファ』が立ちはだかる！"
      }
    ],
    shrine_wisdom: [
      {
        id: "p123_elite_knight", flag: "p123_elite_knight_clear", x: 2, y: 7, recLv: 9, stageNo: 2,
        name: "👹 祠の重装番人・ギアロード", baseId: "gear_knight", hint: "祠の西エリア",
        hpMult: 1.70, atkMult: 1.22, defMult: 1.20, expMult: 2.8, goldMult: 3.2,
        rewardItem: "目覚めの頭巾", rewardGold: 280,
        intro: "黄金の歯車が唸る重装番人『ギアロード』が静かに戦意を向けている！"
      }
    ],
    continent_main: [
      {
        id: "p123_elite_dragon", flag: "p123_elite_dragon_clear", x: 25, y: 10, recLv: 16, stageNo: 3,
        name: "👹 大陸の蒼竜・エルダードラゴン", baseId: "kotodama_dragon", hint: "東大陸の奥地",
        hpMult: 1.65, atkMult: 1.22, defMult: 1.18, expMult: 2.6, goldMult: 3.0,
        rewardItem: "フレイムエッジ", rewardGold: 520,
        intro: "大地を震わせる古の強敵『エルダードラゴン』が鋭い眼光でこちらを見据えた！"
      }
    ]
  };

  function getState() {
    try { return SL.State && typeof SL.State.get === "function" ? SL.State.get() : null; } catch (_) { return null; }
  }
  function isInBattle() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
      var ov = typeof document !== "undefined" ? document.getElementById("battle-overlay") : null;
      return !!(ov && ov.classList && ov.classList.contains("open"));
    } catch (_) { return false; }
  }
  function isInTitle() {
    try {
      if (SL.Engine && typeof SL.Engine.isInTitle === "function" && SL.Engine.isInTitle()) return true;
      var ts = typeof document !== "undefined" ? document.getElementById("title-screen") : null;
      return !!(ts && ts.style && ts.style.display !== "none" && !ts.classList.contains("hidden"));
    } catch (_) { return false; }
  }
  function isChestOpened(id, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.isChestOpen === "function") return !!SL.State.isChestOpen(id);
    return !!(s && s.openedChests && s.openedChests[id]);
  }
  function markChestOpened(id, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.openChest === "function") SL.State.openChest(id);
    else if (s) { s.openedChests = s.openedChests || {}; s.openedChests[id] = true; }
  }
  function hasFlag(flag, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.hasFlag === "function") return !!SL.State.hasFlag(flag);
    return !!(s && s.flags && s.flags[flag]);
  }
  function setFlag(flag, val, st) {
    var s = st || getState();
    if (SL.State && typeof SL.State.setFlag === "function") SL.State.setFlag(flag, val);
    else if (s) { s.flags = s.flags || {}; s.flags[flag] = val; }
  }

  function playExploreSE(kind) {
    try {
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = (SL._getSharedAudioCtx && SL._getSharedAudioCtx()) || (SL._p121AudioCtx || (SL._p121AudioCtx = new AC()));
      if (!ctx) return;
      if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume().catch(function () {});
      var t0 = ctx.currentTime + 0.01;
      function tone(f, s, d, tp, g) {
        var o = ctx.createOscillator(), gn = ctx.createGain();
        o.type = tp || "sine"; o.frequency.setValueAtTime(f, t0 + s);
        gn.gain.setValueAtTime(0.0001, t0 + s);
        gn.gain.linearRampToValueAtTime(g || 0.11, t0 + s + 0.015);
        gn.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
        o.connect(gn); gn.connect(ctx.destination);
        o.start(t0 + s); o.stop(t0 + s + d + 0.02);
      }
      if (kind === "spring") {
        [[523.25, 0], [659.25, 0.07], [783.99, 0.14], [1046.5, 0.22], [1318.5, 0.30]].forEach(function (n) {
          tone(n[0], n[1], 0.22, "sine", 0.10);
        });
      } else if (kind === "hidden") {
        [[783.99, 0], [987.77, 0.06], [1174.66, 0.12], [1567.98, 0.19]].forEach(function (n) {
          tone(n[0], n[1], 0.18, "triangle", 0.11);
        });
      } else if (kind === "elite") {
        tone(196, 0, 0.16, "sawtooth", 0.11);
        tone(146.83, 0.14, 0.24, "sawtooth", 0.12);
      }
    } catch (_) {}
  }

  // 回復の泉 発動処理
  function triggerHealingSpring(st, springObj, opts) {
    opts = opts || {};
    var s = st || getState();
    if (!s) return { healed: false };
    var stepNow = Number(s.steps || 0);
    if (!opts.manual && s._v123LastSpringStep === stepNow) return { healed: false, cooldown: true };
    s._v123LastSpringStep = stepNow;

    if (SL.State && typeof SL.State.healAll === "function") {
      SL.State.healAll({ allowRevive: false });
    } else if (Array.isArray(s.party)) {
      for (var i = 0; i < s.party.length; i++) {
        var u = s.party[i];
        if (u && u.hp > 0) { u.hp = u.maxHp; u.mp = u.maxMp; u._poisoned = false; u._poisonHeavy = false; }
      }
    }
    s._v123SpringBlessing = Math.max(Number(s._v123SpringBlessing || 0), 1);
    playExploreSE("spring");
    if (SL.Audio && SL.Audio.playSE) try { SL.Audio.playSE("heal"); } catch (_) {}
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) {}
    var msg = "💧 " + ((springObj && springObj.name) || "回復の泉") + " の清らかな光でHP・MP・毒＆状態異常が全回復！\n✨ さらに『泉の祝福（次戦 EXP+25%）』を授かった！";
    if (opts.manual && SL.UI && SL.UI.say) {
      SL.UI.say((springObj && springObj.name) || "回復の泉", [msg]);
    } else if (SL.UI && SL.UI.showToast) {
      SL.UI.showToast(msg, 3400);
    }
    return { healed: true, blessing: s._v123SpringBlessing, msg: msg };
  }

  // 隠し宝箱 取得処理
  function openHiddenChest(hc, st) {
    var s = st || getState();
    if (!hc || !s) return { opened: false };
    if (isChestOpened(hc.id, s)) return { opened: false, already: true };
    markChestOpened(hc.id, s);
    if (hc.item && SL.State && SL.State.addItem) SL.State.addItem(hc.item, 1);
    if (hc.gold && SL.State && SL.State.addGold) SL.State.addGold(hc.gold);
    else if (hc.gold) s.gold = Number(s.gold || 0) + Number(hc.gold);
    playExploreSE("hidden");
    if (SL.Audio && SL.Audio.playSE) try { SL.Audio.playSE("chest"); } catch (_) {}
    if (SL.EventFX && SL.EventFX.playChestFlash) try { SL.EventFX.playChestFlash(); } catch (_) {}
    if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) {}
    if (SL.UI && SL.UI.say) SL.UI.say("✨ 隠し宝箱", [hc.text]);
    return { opened: true, item: hc.item, gold: hc.gold };
  }

  // 強敵シンボル用の強化 species 生成
  function buildEliteSpecies(el) {
    var base = (SL.Monsters && typeof SL.Monsters.get === "function") ? SL.Monsters.get(el.baseId) : null;
    var sp = Object.assign({}, base || { id: el.baseId, name: el.name, hp: 40, atk: 12, def: 6, exp: 12, gold: 20, subject: "算数", skills: [] });
    sp.id = el.id;
    sp.name = el.name;
    sp.hp = Math.max(25, Math.round(Number(sp.hp || 35) * (el.hpMult || 1.7)));
    sp.atk = Math.max(8, Math.round(Number(sp.atk || 10) * (el.atkMult || 1.25)));
    sp.def = Math.max(4, Math.round(Number(sp.def || 6) * (el.defMult || 1.15)));
    sp.exp = Math.max(15, Math.round(Number(sp.exp || 10) * (el.expMult || 2.8)));
    sp.gold = Math.max(40, Math.round(Number(sp.gold || 15) * (el.goldMult || 3.2)));
    sp.stageNo = el.stageNo || 1;
    sp.isElite = true;
    sp._eliteDefId = el.id;
    return sp;
  }

  // 強敵シンボル 撃破報酬付与
  function grantEliteVictoryReward(el, st) {
    var s = st || getState();
    if (!el || !s) return { first: false };
    var first = !hasFlag(el.flag, s);
    setFlag(el.flag, true, s);
    if (first) {
      if (el.rewardItem && SL.State && SL.State.addItem) SL.State.addItem(el.rewardItem, 1);
      if (el.rewardGold && SL.State && SL.State.addGold) SL.State.addGold(el.rewardGold);
      else if (el.rewardGold) s.gold = Number(s.gold || 0) + Number(el.rewardGold);
      if (SL.UI && SL.UI.updateHUD) try { SL.UI.updateHUD(); } catch (_) {}
      return { first: true, item: el.rewardItem, gold: el.rewardGold };
    }
    return { first: false, item: null, gold: 0 };
  }

  function engageEliteSymbol(el, mapObj, st) {
    var s = st || getState();
    var cleared = hasFlag(el.flag, s);
    var heroLv = (s && s.party && s.party[0]) ? Number(s.party[0].lv || 1) : 1;
    var warn = heroLv < el.recLv
      ? ("⚠️ 推奨 Lv." + el.recLv + "（現在 Lv." + heroLv + "）— 強敵だ！ 準備を整えて挑もう。")
      : ("🔥 推奨 Lv." + el.recLv + "（現在 Lv." + heroLv + "）— 今の実力なら好勝負だ！");
    var rewardLine = cleared
      ? "（初回報酬は獲得済み。再戦で多めのEXPとGを稼げる！）"
      : ("🏆 初回撃破報酬：『" + el.rewardItem + "』＋ " + el.rewardGold + "G！");
    playExploreSE("elite");
    if (!SL.UI || !SL.UI.say || !SL.UI.showChoices) return false;
    SL.UI.say(el.name, [el.intro, warn + "\n" + rewardLine], function () {
      SL.UI.showChoices(el.name, "強敵バトルに 挑戦する？", [
        { label: "⚔ 強敵に挑む！（推奨Lv." + el.recLv + "）", go: true },
        { label: "いまはやめておく", go: false }
      ], function (pick) {
        if (!pick || !pick.go) return;
        var eliteSp = buildEliteSpecies(el);
        if (SL.Battle && SL.Battle.start) {
          SL.Battle.start(eliteSp, (mapObj && mapObj.id) || "field_start", function (res) {
            if (res === "victory") {
              var rw = grantEliteVictoryReward(el, getState());
              if (rw.first && SL.UI && SL.UI.say) {
                SL.UI.say("🏆 強敵撃破！", [
                  el.name + " を見事打ち倒した！",
                  "初回撃破報酬として『" + rw.item + "』と " + rw.gold + "G を手に入れた！"
                ]);
              }
            }
          });
        }
      });
    });
    return true;
  }

  // 歩行ステップ時のフック（回復の泉タイル "h" を踏んだ時）
  function onFieldStep(mapObj, st) {
    if (!mapObj || !st || !Array.isArray(mapObj.grid)) return null;
    var row = mapObj.grid[st.y];
    if (!row || row[st.x] !== "h") return null;
    var list = HEALING_SPRINGS[mapObj.id] || [];
    var sp = list.find(function (p) { return p.x === st.x && p.y === st.y; }) || { name: "回復の泉" };
    return triggerHealingSpring(st, sp, { manual: false });
  }

  // 調べる(interact)時のフック（目の前 or 足元の隠し宝箱・強敵・回復の泉）
  function onInteract(mapObj, st, fx, fy) {
    if (!mapObj || !st) return false;
    var mapId = mapObj.id;

    // 1) 強敵シンボル（目の前）
    var elites = ELITE_SYMBOLS[mapId] || [];
    for (var ei = 0; ei < elites.length; ei++) {
      if (elites[ei].x === fx && elites[ei].y === fy) {
        return engageEliteSymbol(elites[ei], mapObj, st);
      }
    }

    // 2) 隠し宝箱（目の前 または 足元）
    var hcs = HIDDEN_CHESTS[mapId] || [];
    for (var hi = 0; hi < hcs.length; hi++) {
      var hc = hcs[hi];
      if ((hc.x === fx && hc.y === fy) || (hc.x === st.x && hc.y === st.y)) {
        if (!isChestOpened(hc.id, st)) {
          openHiddenChest(hc, st);
          return true;
        }
      }
    }

    // 3) 回復の泉（目の前 または 足元）
    var sps = HEALING_SPRINGS[mapId] || [];
    for (var si = 0; si < sps.length; si++) {
      var sp = sps[si];
      if ((sp.x === fx && sp.y === fy) || (sp.x === st.x && sp.y === st.y)) {
        triggerHealingSpring(st, sp, { manual: true });
        return true;
      }
    }
    return false;
  }

  // 2Dマップ描画フック（隠し宝箱きらめき / 回復の泉波紋 / 強敵シンボルオーラ）
  function draw2D(ctx, viewW, viewH, st, m, camX, camY, tileSize, animTick) {
    if (!ctx || !m) return;
    var T = tileSize || 16;
    var t = Number(animTick || 0);
    var mapId = m.id;

    // 回復の泉の水面きらめき
    var sps = HEALING_SPRINGS[mapId] || [];
    for (var si = 0; si < sps.length; si++) {
      var sx = sps[si].x * T - camX + T * 0.5;
      var sy = sps[si].y * T - camY + T * 0.5;
      if (sx < -T || sy < -T || sx > viewW + T || sy > viewH + T) continue;
      var pulse = 0.45 + 0.4 * Math.sin(t * 0.10 + si);
      ctx.save();
      ctx.strokeStyle = "rgba(125,211,252," + pulse.toFixed(2) + ")";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + 2.5 * Math.sin(t * 0.08), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 隠し宝箱（未開封のみ星粒きらめき表示）
    var hcs = HIDDEN_CHESTS[mapId] || [];
    for (var hi = 0; hi < hcs.length; hi++) {
      var hc = hcs[hi];
      if (isChestOpened(hc.id, st)) continue;
      var hx = hc.x * T - camX + T * 0.5;
      var hy = hc.y * T - camY + T * 0.5;
      if (hx < -T || hy < -T || hx > viewW + T || hy > viewH + T) continue;
      var gl = 0.5 + 0.5 * Math.sin(t * 0.14 + hi * 1.7);
      ctx.save();
      ctx.fillStyle = "rgba(253,224,71," + (0.45 + 0.5 * gl).toFixed(2) + ")";
      var r = 2 + gl * 2.2;
      ctx.fillRect(hx - r, hy - 0.8, r * 2, 1.6);
      ctx.fillRect(hx - 0.8, hy - r, 1.6, r * 2);
      ctx.fillStyle = "rgba(255,255,255," + gl.toFixed(2) + ")";
      ctx.fillRect(hx - 1, hy - 1, 2, 2);
      ctx.restore();
    }

    // 強敵シンボル（赤紫オーラ＋ドットシルエット＋頭上マーク）
    var els = ELITE_SYMBOLS[mapId] || [];
    for (var ei = 0; ei < els.length; ei++) {
      var el = els[ei];
      var ex = el.x * T - camX;
      var ey = el.y * T - camY;
      if (ex < -T || ey < -T || ex > viewW + T || ey > viewH + T) continue;
      var cleared = hasFlag(el.flag, st);
      var bob = Math.round(Math.sin(t * 0.10 + ei) * 1.4);
      var glow = 0.45 + 0.35 * Math.sin(t * 0.12);
      ctx.save();
      ctx.fillStyle = cleared ? ("rgba(56,189,248," + (glow * 0.5).toFixed(2) + ")") : ("rgba(220,38,38," + glow.toFixed(2) + ")");
      ctx.beginPath();
      ctx.arc(ex + T * 0.5, ey + T * 0.6, T * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cleared ? "#0369a1" : "#7f1d1d";
      ctx.fillRect(ex + 3, ey + 3 + bob, 10, 10);
      ctx.fillStyle = cleared ? "#7dd3fc" : "#fde047";
      ctx.fillRect(ex + 5, ey + 6 + bob, 2, 2);
      ctx.fillRect(ex + 9, ey + 6 + bob, 2, 2);
      ctx.fillStyle = cleared ? "#bae6fd" : "#fca5a5";
      ctx.fillRect(ex + 4, ey + 1 + bob, 2, 2);
      ctx.fillRect(ex + 10, ey + 1 + bob, 2, 2);
      ctx.restore();
    }
  }

  // ===== 育成導線データ生成（スキル習得予告 / おすすめ装備比較 / 探索進捗） =====
  function getUpcomingSkills(unit, limit) {
    var lim = limit || 5;
    if (!unit) return [];
    var lv = Math.max(1, Number(unit.lv || 1));
    var owned = Array.isArray(unit.skills) ? unit.skills : [];
    var catalog = (SL.DQCatalog && SL.DQCatalog.EXTRA_SKILLS) || (SL.Monsters && SL.Monsters.SKILLS) || {};
    var list = [];
    Object.keys(catalog).forEach(function (nm) {
      var sk = catalog[nm];
      if (!sk || sk.enemyOnly || sk.lv1000Only) return;
      var req = Number(sk.learnLv || 1);
      if (req > lv && owned.indexOf(nm) === -1) {
        list.push({ name: nm, learnLv: req, remainLv: req - lv, mp: Number(sk.mp || 0), cat: sk.cat || "特技", desc: sk.desc || "" });
      }
    });
    list.sort(function (a, b) { return a.learnLv - b.learnLv || a.mp - b.mp; });
    return list.slice(0, lim);
  }

  function getRecommendedUpgrades(st, limit) {
    var lim = limit || 4;
    var s = st || getState();
    if (!s || !Array.isArray(s.party) || !s.party[0]) return [];
    var hero = s.party[0];
    var defs = (SL.State && SL.State.ITEM_DEFS) || (SL.DQCatalog && SL.DQCatalog.CATALOG_ITEMS) || {};
    var reached = (SL.DQCatalog && SL.DQCatalog.getReachedStage) ? SL.DQCatalog.getReachedStage(s) : 1;
    var curWDef = hero.weapon ? defs[hero.weapon] : null;
    var curADef = hero.armor ? defs[hero.armor] : null;
    var curWScore = curWDef ? (Number(curWDef.atk || 0) + Number(curWDef.wis || 0) * 0.5) : 0;
    var curAScore = curADef ? (Number(curADef.def || 0) + Number(curADef.wis || 0) * 0.4) : 0;
    var gold = Number(s.gold || 0);
    var rec = [];

    Object.keys(defs).forEach(function (nm) {
      var d = defs[nm];
      if (!d || (d.type !== "weapon" && d.type !== "armor")) return;
      if (Number(d.stageReq || 1) > reached) return;
      var price = Number(d.price || 0);
      if (price <= 0) return;
      var score = d.type === "weapon"
        ? (Number(d.atk || 0) + Number(d.wis || 0) * 0.5)
        : (Number(d.def || 0) + Number(d.wis || 0) * 0.4);
      var baseScore = d.type === "weapon" ? curWScore : curAScore;
      var gain = Math.round((score - baseScore) * 10) / 10;
      var hasSpecial = !!(d.elem === "poison" || d.statusKind || d.poisonResist || d.sleepResist || d.paralyzeResist || d.burnResist || d.allStatusResist);
      if (gain <= 0 && !hasSpecial) return;
      if (hero.weapon === nm || hero.armor === nm) return;
      rec.push({
        name: nm, type: d.type, price: price, needGold: Math.max(0, price - gold),
        canBuyNow: gold >= price, stageReq: Number(d.stageReq || 1),
        atk: Number(d.atk || 0), def: Number(d.def || 0), wis: Number(d.wis || 0),
        gain: gain, special: hasSpecial, desc: d.desc || ""
      });
    });

    rec.sort(function (a, b) {
      if (a.canBuyNow !== b.canBuyNow) return a.canBuyNow ? -1 : 1;
      if (a.needGold !== b.needGold) return a.needGold - b.needGold;
      return b.gain - a.gain;
    });
    return rec.slice(0, lim);
  }

  function getMapExploreSummary(mapId, st) {
    var s = st || getState();
    var mId = mapId || (s && s.mapId) || "field_start";
    var mObj = (SL.Maps && typeof SL.Maps.get === "function") ? SL.Maps.get(mId) : null;
    var normalChests = (mObj && Array.isArray(mObj.chests)) ? mObj.chests : [];
    var hidden = HIDDEN_CHESTS[mId] || [];
    var springs = HEALING_SPRINGS[mId] || [];
    var elites = ELITE_SYMBOLS[mId] || [];
    return {
      mapId: mId,
      mapName: (mObj && mObj.name) || mId,
      normalTotal: normalChests.length,
      normalOpened: normalChests.filter(function (c) { return isChestOpened(c.id, s); }).length,
      hiddenTotal: hidden.length,
      hiddenOpened: hidden.filter(function (c) { return isChestOpened(c.id, s); }).length,
      hiddenUnopenedHints: hidden.filter(function (c) { return !isChestOpened(c.id, s); }).map(function (c) { return c.hint; }),
      springs: springs.map(function (sp) { return { name: sp.name, hint: sp.hint }; }),
      elites: elites.map(function (el) { return { name: el.name, recLv: el.recLv, hint: el.hint, cleared: hasFlag(el.flag, s), rewardItem: el.rewardItem }; })
    };
  }

  // ===== フィールドUI：探索＆育成ナビボタン＋モーダル =====
  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + BTN_ID + "{position:fixed;right:10px;top:54px;z-index:8800;padding:6px 11px;border-radius:999px;border:1.5px solid #38bdf8;background:linear-gradient(135deg,rgba(15,23,42,.92),rgba(30,58,138,.92));color:#f0f9ff;font-size:12px;font-weight:900;cursor:pointer;box-shadow:0 3px 12px rgba(14,165,233,.35);display:none;align-items:center;gap:5px;}",
      "#" + BTN_ID + ":hover{filter:brightness(1.12);}",
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:9920;background:rgba(2,6,23,.76);display:flex;align-items:center;justify-content:center;padding:12px;}",
      ".v19-p123-card{width:min(540px,96vw);max-height:86vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #38bdf8;border-radius:16px;padding:14px 16px;color:#f8fafc;box-shadow:0 12px 36px rgba(0,0,0,.6);font-family:inherit;}",
      ".v19-p123-sec{margin-top:10px;padding:9px 11px;border-radius:10px;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.25);}",
      ".v19-p123-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0;border-bottom:1px dashed rgba(148,163,184,.2);font-size:12px;}",
      ".v19-p123-row:last-child{border-bottom:none;}",
      ".v19-p123-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function closeNavModal() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov) ov.remove();
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c];
    });
  }

  function openNavModal() {
    if (typeof document === "undefined") return;
    ensureStyles();
    closeNavModal();
    var st = getState();
    if (!st || !st.party || !st.party[0]) return;
    var hero = st.party[0];
    var sum = getMapExploreSummary(st.mapId, st);
    var nextSkills = getUpcomingSkills(hero, 5);
    var upgrades = getRecommendedUpgrades(st, 4);

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    var html = [];
    html.push('<div class="v19-p123-card">');
    html.push('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">');
    html.push('<div style="font-size:15px;font-weight:900;color:#7dd3fc;">🧭 探索＆育成ナビ（Lv.' + Number(hero.lv || 1) + ' ／ ' + Number(st.gold || 0) + 'G）</div>');
    html.push('<button type="button" id="v19-p123-close" style="background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;padding:4px 10px;font-weight:800;cursor:pointer;">閉じる</button>');
    html.push('</div>');

    if (Number(st._v123SpringBlessing || 0) > 0) {
      html.push('<div style="margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(14,165,233,.2);border:1px solid #38bdf8;font-size:12px;font-weight:800;color:#bae6fd;">💧 泉の祝福 有効中：次の戦闘の獲得EXP +25%！</div>');
    }

    // 探索進捗
    html.push('<div class="v19-p123-sec">');
    html.push('<div style="font-weight:900;font-size:13px;color:#fde047;margin-bottom:4px;">🗺️ ' + escHtml(sum.mapName) + ' の探索状況</div>');
    html.push('<div class="v19-p123-row"><span>📦 通常宝箱</span><strong>' + sum.normalOpened + ' / ' + sum.normalTotal + '</strong></div>');
    html.push('<div class="v19-p123-row"><span>✨ 隠し宝箱（星きらめき）</span><strong>' + sum.hiddenOpened + ' / ' + sum.hiddenTotal + '</strong></div>');
    if (sum.hiddenUnopenedHints.length) {
      html.push('<div style="font-size:11px;color:#fde68a;padding:3px 0;">未発見ヒント：' + escHtml(sum.hiddenUnopenedHints.join(" ／ ")) + '</div>');
    }
    if (sum.springs.length) {
      html.push('<div class="v19-p123-row"><span>💧 回復の泉</span><span style="color:#7dd3fc;">' + escHtml(sum.springs.map(function (x) { return x.name + "（" + x.hint + "）"; }).join("・")) + '</span></div>');
    }
    sum.elites.forEach(function (el) {
      html.push('<div class="v19-p123-row"><span>' + escHtml(el.name) + '（推奨Lv.' + el.recLv + '・' + escHtml(el.hint) + '）</span><span class="v19-p123-pill" style="background:' + (el.cleared ? '#0284c7' : '#b91c1c') + ';color:#fff;">' + (el.cleared ? '撃破済' : ('報酬:' + escHtml(el.rewardItem))) + '</span></div>');
    });
    html.push('</div>');

    // スキル習得予告
    html.push('<div class="v19-p123-sec">');
    html.push('<div style="font-weight:900;font-size:13px;color:#a5f3fc;margin-bottom:4px;">✨ 次に覚えるスキル・呪文（主人公）</div>');
    if (!nextSkills.length) {
      html.push('<div style="font-size:12px;color:#94a3b8;">現在習得予定のスキルはすべて習得済みです！</div>');
    } else {
      nextSkills.forEach(function (sk) {
        html.push('<div class="v19-p123-row"><span><strong>Lv.' + sk.learnLv + '</strong>（あと' + sk.remainLv + 'Lv）『' + escHtml(sk.name) + '』<span style="color:#94a3b8;font-size:11px;"> [' + escHtml(sk.cat) + ' MP' + sk.mp + ']</span></span></div>');
      });
    }
    html.push('</div>');

    // 装備アップグレード導線
    html.push('<div class="v19-p123-sec">');
    html.push('<div style="font-weight:900;font-size:13px;color:#86efac;margin-bottom:4px;">🛡️ おすすめ装備アップグレード（現在：' + escHtml(hero.weapon || "なし") + ' ／ ' + escHtml(hero.armor || "なし") + '）</div>');
    if (!upgrades.length) {
      html.push('<div style="font-size:12px;color:#94a3b8;">現在到達エリアの最強クラスを装備中です！</div>');
    } else {
      upgrades.forEach(function (up) {
        var tag = up.canBuyNow ? '<span class="v19-p123-pill" style="background:#16a34a;color:#fff;">今すぐ買える!</span>' : ('<span class="v19-p123-pill" style="background:#475569;color:#e2e8f0;">あと' + up.needGold + 'G</span>');
        var stat = up.type === "weapon" ? ("攻+" + up.atk + (up.wis ? (" 知+" + up.wis) : "")) : ("守+" + up.def + (up.wis ? (" 知+" + up.wis) : ""));
        html.push('<div class="v19-p123-row"><span><strong>' + escHtml(up.name) + '</strong> <span style="color:#94a3b8;">(' + stat + ' / ' + up.price + 'G)</span></span>' + tag + '</div>');
      });
    }
    html.push('</div>');
    html.push('</div>');
    ov.innerHTML = html.join("");

    ov.addEventListener("click", function (ev) { if (ev.target === ov) closeNavModal(); });
    document.body.appendChild(ov);
    var cBtn = ov.querySelector("#v19-p123-close");
    if (cBtn) cBtn.addEventListener("click", closeNavModal);
  }

  function syncNavButton() {
    if (typeof document === "undefined") return;
    ensureStyles();
    var btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement("button");
      btn.id = BTN_ID;
      btn.type = "button";
      btn.addEventListener("click", openNavModal);
      document.body.appendChild(btn);
    }
    var hide = isInBattle() || isInTitle() || !getState();
    btn.style.display = hide ? "none" : "inline-flex";
    if (!hide) {
      var st = getState();
      var sum = getMapExploreSummary(st.mapId, st);
      var remH = sum.hiddenTotal - sum.hiddenOpened;
      btn.textContent = "🧭 探索＆育成" + (remH > 0 ? (" ✨" + remH) : "");
    }
  }

  if (typeof document !== "undefined") {
    var boot = function () { ensureStyles(); syncNavButton(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
    setInterval(syncNavButton, 1200);
    if (window.addEventListener) {
      window.addEventListener("keydown", function (ev) {
        if (ev && ev.key === "Escape" && document.getElementById(MODAL_ID)) {
          closeNavModal();
        }
      }, true);
    }
  }

  SL.V19ExploreGrowth = {
    _ver: 1,
    HIDDEN_CHESTS: HIDDEN_CHESTS,
    HEALING_SPRINGS: HEALING_SPRINGS,
    ELITE_SYMBOLS: ELITE_SYMBOLS,
    triggerHealingSpring: triggerHealingSpring,
    openHiddenChest: openHiddenChest,
    buildEliteSpecies: buildEliteSpecies,
    grantEliteVictoryReward: grantEliteVictoryReward,
    onFieldStep: onFieldStep,
    onInteract: onInteract,
    draw2D: draw2D,
    getUpcomingSkills: getUpcomingSkills,
    getRecommendedUpgrades: getRecommendedUpgrades,
    getMapExploreSummary: getMapExploreSummary,
    openNavModal: openNavModal,
    closeNavModal: closeNavModal
  };
})();
