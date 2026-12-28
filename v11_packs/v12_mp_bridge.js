/* Star Lineage Online Multiplayer Engine Bridge v1.0
 * Connects SL.MP.{Transport,Party,Exp,Battle,Field,UI} to index.html & v11_core_engine.js
 * - In-place st.party / st.wagon syncing (preserves closure array references during battle)
 * - Host-side battle/quiz/swap/EXP hooks & remote-turn lock banner
 * - Guest-side synced battle screen (enemy HP, 1-6 mixed party cards, logs, commands/menus)
 * - Warp application hook respecting confirm/decline & forced leader summon
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var DEFAULT_SUBJECTS = [
    "国語", "算数・数学", "理科", "社会", "英語",
    "生活", "音楽", "図工・美術", "体育", "技術・家庭", "情報"
  ];
  var DEFAULT_TIERS = [
    { id: 1, label: "① 知識・技能", short: "やさしい" },
    { id: 2, label: "② 統合的理解", short: "ふつう" },
    { id: 3, label: "③ 思考・判断・表現", short: "むずかしい" },
    { id: 4, label: "④ 総合的発揮", short: "ちょうむず" }
  ];

  function getT() { return MP.Transport || null; }
  function getP() { return MP.Party || null; }
  function getE() { return MP.Exp || null; }
  function getB() { return MP.Battle || null; }
  function getF() { return MP.Field || null; }
  function getUI() { return MP.UI || null; }

  function byId(id) {
    return (global.document && global.document.getElementById)
      ? global.document.getElementById(id)
      : null;
  }

  function esc(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clean(val) {
    if (val === undefined) return null;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return null; }
  }

  function findAttrEl(el, attr) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.getAttribute && cur.getAttribute(attr) !== null) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function isOnline() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline());
  }

  function isHost() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline() && T.isHost && T.isHost());
  }

  function isGuest() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline() && T.isGuest && T.isGuest());
  }

  function isBattleOnline() {
    var B = getB();
    return !!(isOnline() && B && B.isActive && B.isActive());
  }

  var S = {
    initialized: false,
    bound: false,
    // Engine adapter callbacks (registered in Step 8-C)
    adapter: {
      getState: null,
      renderPartyTab: null,
      renderField: null,
      applyWarp: null,
      startEncounter: null,
      levelUpUnit: null,
      playSE: null,
      playSpellFX: null,
      getSubjects: null,
      getItems: null
    },
    // Active host battle context
    battleCtx: null,        // { enemy, st, cbs }
    pendingQuiz: null,      // { quizId, onFinish, onSwap, actingMpId, resolved }
    // Guest UI state
    guestSubMenu: null,     // null | "subject" | "tier" | "skill" | "item" | "custom"
    guestSelectedSubject: "",
    guestMinimized: false,
    guestCatalog: {
      subjects: DEFAULT_SUBJECTS.slice(),
      tiers: clean(DEFAULT_TIERS),
      items: []
    },
    guestCustomMenu: null,  // { title, act, options:[{ label, sub, value, disabled }] }
    lastHostSyncAt: 0
  };

  function getGameState() {
    if (typeof S.adapter.getState === "function") {
      try {
        var gs = S.adapter.getState();
        if (gs && typeof gs === "object") return gs;
      } catch (e) { void e; }
    }
    if (typeof SL.getState === "function") {
      try {
        var s2 = SL.getState();
        if (s2 && typeof s2 === "object") return s2;
      } catch (e) { void e; }
    }
    if (SL.state && Array.isArray(SL.state.party)) return SL.state;
    if (global.state && Array.isArray(global.state.party)) return global.state;
    return null;
  }

  function copyPropsOnto(target, src) {
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf("__") === 0) continue;
      var v = src[k];
      if (typeof v === "function" || v === undefined) continue;
      target[k] = (v !== null && typeof v === "object") ? clean(v) : v;
    }
    return target;
  }

  /**
   * Mutate gameState array IN PLACE to keep any closure-cached `var party = st.party` valid.
   */
  function syncArrayInPlace(targetArr, mpUnits) {
    if (!Array.isArray(targetArr) || !Array.isArray(mpUnits)) return false;
    var P = getP();
    var existingById = {};
    var i, u, id;
    for (i = 0; i < targetArr.length; i++) {
      u = targetArr[i];
      if (!u) continue;
      id = u._mpId || u.mpId;
      if (id) existingById[String(id)] = u;
    }
    var next = [];
    for (i = 0; i < mpUnits.length; i++) {
      var mu = mpUnits[i];
      if (!mu) continue;
      var mid = String(mu.mpId || mu._mpId || "");
      var localObj = mid && existingById[mid] ? existingById[mid] : null;
      var converted = (P && P.toLocalUnit) ? P.toLocalUnit(mu) : copyPropsOnto({}, mu);
      if (localObj) {
        copyPropsOnto(localObj, converted);
        next.push(localObj);
      } else {
        next.push(converted);
      }
    }
    targetArr.length = 0;
    for (i = 0; i < next.length; i++) targetArr.push(next[i]);
    return true;
  }

  function syncGameStateFromParty(st) {
    var gs = st || getGameState();
    var P = getP();
    if (!gs || !P || !P.getSnapshot) return false;
    var snap = P.getSnapshot();
    if (!Array.isArray(gs.party)) gs.party = [];
    if (!Array.isArray(gs.wagon)) gs.wagon = [];
    syncArrayInPlace(gs.party, snap.party || []);
    syncArrayInPlace(gs.wagon, snap.wagon || []);
    if (S.battleCtx && S.battleCtx.cbs && typeof S.battleCtx.cbs.renderParty === "function") {
      try { S.battleCtx.cbs.renderParty(); } catch (e) { void e; }
    }
    if (typeof S.adapter.renderPartyTab === "function") {
      try { S.adapter.renderPartyTab(); } catch (e) { void e; }
    }
    return true;
  }

  function resolveUnitId(u, idx) {
    if (!u) return "";
    if (u._mpId) return String(u._mpId);
    if (u.mpId) return String(u.mpId);
    if (u.ownerId && (u.kind === "player" || u._mpKind === "player")) {
      return "player:" + String(u.ownerId);
    }
    return "unit:" + String(u.name || "m") + ":" + (idx || 0);
  }

  // ---- Host Battle Hooks (called by v11_core_engine.js / index.html) ----
  function buildBattleCatalog(st) {
    var subjects = DEFAULT_SUBJECTS.slice();
    if (typeof S.adapter.getSubjects === "function") {
      try {
        var customS = S.adapter.getSubjects(st);
        if (Array.isArray(customS) && customS.length) subjects = customS.map(String);
      } catch (e) { void e; }
    }
    var items = [];
    if (typeof S.adapter.getItems === "function") {
      try {
        var customI = S.adapter.getItems(st);
        if (Array.isArray(customI)) items = clean(customI) || [];
      } catch (e) { void e; }
    } else if (st && st.items && typeof st.items === "object") {
      var ik = Object.keys(st.items);
      for (var i = 0; i < ik.length; i++) {
        var cnt = Number(st.items[ik[i]]);
        if (isFinite(cnt) && cnt > 0) items.push({ key: ik[i], name: ik[i], count: Math.floor(cnt) });
      }
    }
    return { subjects: subjects, tiers: clean(DEFAULT_TIERS), items: items };
  }

  function onBattleStart(enemy, st, cbs) {
    var gs = st || getGameState();
    S.battleCtx = { enemy: enemy || null, st: gs, cbs: cbs || {} };
    S.pendingQuiz = null;
    if (!isHost()) return { online: isOnline(), role: isGuest() ? "guest" : "solo" };

    var P = getP();
    var B = getB();
    var T = getT();
    if (P && P.getParty && gs) {
      if (P.getParty().length === 0) {
        P.initFromGameState(gs, {
          hostId: T.getState().clientId,
          hostName: T.getState().playerName,
          broadcast: true
        });
      }
      syncGameStateFromParty(gs);
    }
    var res = B && B.beginBattle
      ? B.beginBattle(enemy, gs, {
          openingLog: enemy && enemy.name ? (enemy.name + " が あらわれた！") : undefined
        })
      : { ok: false };

    if (T && T.broadcast) {
      T.broadcast("mp_battle_catalog", buildBattleCatalog(gs));
    }
    renderHostLockBanner();
    return { online: true, role: "host", result: res };
  }

  function onTurnShowCommands(actingIdx, st, enemy) {
    var gs = st || (S.battleCtx && S.battleCtx.st) || getGameState();
    if (S.battleCtx) {
      if (enemy) S.battleCtx.enemy = enemy;
      if (gs) S.battleCtx.st = gs;
    }
    if (!isOnline()) return { allowLocalUi: true, online: false };
    var B = getB();
    if (!B || !B.isActive || !B.isActive()) return { allowLocalUi: true, online: false };

    if (isHost()) {
      var targetIdx = Number(actingIdx);
      if (gs && Array.isArray(gs.party) && targetIdx >= 0 && targetIdx < gs.party.length) {
        B.setActiveTurn(targetIdx, {
          party: gs.party,
          enemy: enemy || (S.battleCtx && S.battleCtx.enemy) || null
        });
      }
      var info = B.getTurnInfo();
      renderHostLockBanner();
      return {
        online: true,
        allowLocalUi: !!info.canLocalAct,
        isRemoteTurn: !info.canLocalAct,
        turnInfo: info
      };
    }

    var gInfo = B.getTurnInfo();
    renderGuestBattleOverlay();
    return { online: true, allowLocalUi: !!gInfo.canLocalAct, turnInfo: gInfo };
  }

  function onLocalCommand(act, data, opts) {
    if (!isBattleOnline()) return { handled: false, allowLocal: true };
    var B = getB();
    var info = B.getTurnInfo();
    if (isGuest()) {
      var gr = B.submitCommand(act, data, opts);
      if (!gr.ok && getUI()) getUI().showToast(gr.error, "warn");
      return { handled: true, allowLocal: false, result: gr };
    }
    // Host side
    if (!info.canLocalAct && !(opts && opts.hostOverride)) {
      if (getUI()) {
        getUI().showToast("現在は " + (info.controllerName || "友達") + " の操作ターンです（⚡代行で操作可）", "warn");
      }
      return { handled: true, allowLocal: false, blocked: true };
    }
    return { handled: false, allowLocal: true, turnInfo: info };
  }

  /**
   * Called by host battle engine when a quiz opens.
   * Broadcasts quiz (without ansIdx) to all devices and stores engine's onFinish/onSwap callbacks.
   */
  function onQuizOpen(actingUnit, quizObj, opts) {
    opts = opts || {};
    if (!isHost() || !isBattleOnline()) return { online: false };
    var B = getB();
    var mpId = resolveUnitId(actingUnit, (S.battleCtx && B.getTurnInfo().actingIdx) || 0);
    var isMon = !!(actingUnit && (actingUnit.isMonster || actingUnit._mpKind === "monster" || actingUnit.kind === "monster"));
    var qRes = B.startQuiz(quizObj, {
      actingMpId: mpId,
      actingName: (actingUnit && actingUnit.name) || B.getTurnInfo().actingName,
      isMonsterTurn: isMon,
      subject: opts.subject || (quizObj && quizObj.subject) || "",
      tier: opts.tier || (quizObj && (quizObj.tierLabel || quizObj.tier)) || "",
      weight: opts.weight || 1,
      canSwap: typeof opts.onSwap === "function",
      swappedCount: opts.swappedCount || 0,
      meta: opts.meta || null
    });
    if (qRes && qRes.ok) {
      S.pendingQuiz = {
        quizId: qRes.quizId,
        actingMpId: mpId,
        onFinish: typeof opts.onFinish === "function" ? opts.onFinish : null,
        onSwap: typeof opts.onSwap === "function" ? opts.onSwap : null,
        resolved: false
      };
      renderHostLockBanner();
      return {
        online: true,
        quizId: qRes.quizId,
        isRemoteAnswerer: !B.canLocalAct(),
        quiz: qRes.quiz
      };
    }
    return { online: true, error: qRes && qRes.error };
  }

  /**
   * Called when local player selects a choice in the native quiz UI during online battle.
   */
  function onLocalQuizAnswer(choiceIdx, quizId) {
    if (!isBattleOnline()) return { handled: false };
    var B = getB();
    var res = B.submitQuizAnswer(choiceIdx, { quizId: quizId });
    if (!res.ok && getUI()) getUI().showToast(res.error, "warn");
    return { handled: true, ok: !!res.ok, result: res };
  }

  /**
   * Fallback direct recording if an engine path resolved a quiz without calling onLocalQuizAnswer.
   */
  function recordQuizOutcomeDirect(actingUnit, correct, answeredByClientId, meta) {
    if (!isHost() || !isBattleOnline()) return null;
    var E = getE();
    var B = getB();
    if (!E || !E.recordQuizResult) return null;
    var info = B ? B.getTurnInfo() : {};
    var answerer = answeredByClientId || info.controllerClientId || getT().getState().clientId;
    return E.recordQuizResult({
      actingUnit: actingUnit,
      actingMpId: actingUnit ? resolveUnitId(actingUnit, info.actingIdx) : info.actingMpId,
      answeredByClientId: answerer,
      correct: !!correct,
      subject: meta && meta.subject,
      tier: meta && meta.tier,
      broadcast: true
    });
  }

  function onBattleStateTick(enemy, st, logText, phase) {
    if (!isHost() || !isBattleOnline()) return false;
    var B = getB();
    var gs = st || (S.battleCtx && S.battleCtx.st) || getGameState();
    if (S.battleCtx && enemy) S.battleCtx.enemy = enemy;
    S.lastHostSyncAt = Date.now();
    B.syncSnapshot({
      enemy: enemy || (S.battleCtx && S.battleCtx.enemy) || null,
      party: gs && Array.isArray(gs.party) ? gs.party : undefined,
      log: logText || undefined,
      phase: phase || undefined,
      reason: "engine_tick"
    });
    renderHostLockBanner();
    return true;
  }

  function onBattleLog(msg, kind) {
    if (!isHost() || !isBattleOnline() || !msg) return false;
    var B = getB();
    B.pushLog(msg, kind || "info");
    return true;
  }

  function onFx(fx) {
    if (!isHost() || !isBattleOnline() || !fx) return false;
    return getB().broadcastFx(fx);
  }

  function pushChoiceMenu(menuObj) {
    if (!isHost() || !isBattleOnline() || !menuObj) return false;
    var T = getT();
    return T.broadcast("mp_battle_menu", clean(menuObj));
  }

  /**
   * Online replacement for grantExpAll(expGain).
   * Allocates totalExp ONLY to active battle participants (st.party) by quiz correct ratio.
   * Standby / wagon units (st.wagon) receive 0 EXP.
   */
  function onVictoryExp(totalExp, st, opts) {
    if (!isOnline()) return { handled: false };
    var gs = st || (S.battleCtx && S.battleCtx.st) || getGameState();
    if (isGuest()) {
      // Guest receives authoritative EXP & stats via host sync
      return { handled: true, role: "guest" };
    }
    opts = opts || {};
    var lvFn = opts.levelUpFn || S.adapter.levelUpUnit ||
      (S.battleCtx && S.battleCtx.cbs && S.battleCtx.cbs.levelUpUnit) ||
      (typeof global.levelUpUnit === "function" ? global.levelUpUnit : null);

    var B = getB();
    var E = getE();
    var expResult = null;
    var summaryText = "";

    if (B && B.isActive && B.isActive() && opts.keepBattleOpen !== true) {
      var vRes = B.finalizeVictory(totalExp, gs, {
        levelUpFn: lvFn,
        gold: opts.gold,
        recruited: opts.recruited
      });
      if (vRes && vRes.ok && vRes.summary) {
        expResult = vRes.summary.expResult;
        summaryText = vRes.summary.summaryText || "";
      }
    } else if (E && E.finalizeAndDistribute) {
      expResult = E.finalizeAndDistribute(totalExp, gs, { levelUpFn: lvFn });
      summaryText = E.formatSummaryText ? E.formatSummaryText(expResult) : "";
    }

    S.pendingQuiz = null;
    renderHostLockBanner();
    return {
      handled: true,
      role: "host",
      expResult: expResult,
      summaryText: summaryText
    };
  }

  function onBattleEnd(result, summary) {
    S.pendingQuiz = null;
    if (isHost()) {
      var B = getB();
      var P = getP();
      var gs = (S.battleCtx && S.battleCtx.st) || getGameState();
      if (P && P.syncStatsFromGameState && gs) {
        P.syncStatsFromGameState(gs, { reason: "stats_sync", broadcast: true });
      }
      if (B && B.isActive && B.isActive()) {
        B.endBattle(result || "escaped", summary || {});
      }
    }
    S.battleCtx = null;
    S.guestSubMenu = null;
    S.guestCustomMenu = null;
    renderHostLockBanner();
    renderGuestBattleOverlay();
    return true;
  }

  function onRecruitMonster(unit, st) {
    if (!isOnline() || !unit) return { handled: false };
    if (isGuest()) return { handled: true, role: "guest" };
    var P = getP();
    var T = getT();
    var gs = st || getGameState();
    var res = P.addMonster(unit, {
      ownerId: T.getState().clientId,
      ownerName: T.getState().playerName,
      preferBattle: P.getParty().length < P.getSnapshot().maxBattleSize
    });
    if (res && res.ok && gs) syncGameStateFromParty(gs);
    return { handled: true, ok: !!(res && res.ok), result: res };
  }

  // ---- Field hooks ----
  function onFieldPosition(pos, opts) {
    var F = getF();
    if (!F || !F.updateLocalPosition) return false;
    return F.updateLocalPosition(pos, opts);
  }

  function onFieldDraw(ctx, opts) {
    var F = getF();
    if (!F || !F.drawRemotePlayers || !isOnline()) return 0;
    return F.drawRemotePlayers(ctx, opts);
  }

  function onFieldEncounter(enemyHint, opts) {
    if (!isOnline()) return { handled: false, allowLocal: true };
    var B = getB();
    if (B && B.isActive && B.isActive()) {
      return { handled: true, allowLocal: false, reason: "IN_BATTLE" };
    }
    var F = getF();
    if (isGuest()) {
      var res = F.requestEncounter(enemyHint, opts);
      if (res && res.ok && getUI()) {
        getUI().showToast("敵を発見！ホストへ共有戦闘をリクエストしました", "info", 2200);
      }
      return { handled: true, allowLocal: false, result: res };
    }
    // Host enters battle directly while blocking duplicate guest requests briefly
    var hRes = F.requestEncounter(enemyHint, Object.assign({ _fromHostLocal: true }, opts || {}));
    return { handled: false, allowLocal: true, result: hRes };
  }

  function applyWarpToGame(warp) {
    if (!warp || !warp.mapId) return false;
    if (typeof S.adapter.applyWarp === "function") {
      try {
        S.adapter.applyWarp(warp);
        onFieldPosition({ mapId: warp.mapId, x: warp.x, y: warp.y, dir: warp.dir }, { force: true });
        return true;
      } catch (e) {
        if (global.console && console.error) console.error("[MP.Bridge] applyWarp", e);
      }
    }
    // Safe fallback: update common state fields if present
    var gs = getGameState();
    if (gs) {
      if ("mapId" in gs) gs.mapId = warp.mapId;
      else if ("map" in gs && typeof gs.map === "string") gs.map = warp.mapId;
      if ("x" in gs) gs.x = Math.round(warp.x);
      if ("y" in gs) gs.y = Math.round(warp.y);
      if ("px" in gs) gs.px = Math.round(warp.x);
      if ("py" in gs) gs.py = Math.round(warp.y);
      if ("dir" in gs && warp.dir) gs.dir = warp.dir;
      if (typeof S.adapter.renderField === "function") {
        try { S.adapter.renderField(); } catch (e) { void e; }
      }
      onFieldPosition({ mapId: warp.mapId, x: warp.x, y: warp.y, dir: warp.dir }, { force: true });
      return true;
    }
    return false;
  }

  // ---- DOM Overlays (Host Remote-Turn Lock + Guest Battle Mirror) ----
  function injectStyles() {
    var doc = global.document;
    if (!doc || !doc.createElement || byId("sl-mp-bridge-style")) return;
    var st = doc.createElement("style");
    st.id = "sl-mp-bridge-style";
    st.textContent = [
      "body.mp-wait-remote .cmd-grid,body.mp-wait-remote #battleCommands,body.mp-wait-remote .battle-commands{opacity:.42!important;pointer-events:none!important;}",
      "#sl-mp-host-lock{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9460;display:none;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;width:min(95vw,560px);padding:10px 14px;border-radius:14px;background:rgba(15,23,42,.95);border:2px solid #38bdf8;color:#f8fafc;font:700 13px/1.35 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);backdrop-filter:blur(6px);}",
      "#sl-mp-host-lock.open{display:flex;}",
      "#sl-mp-guest-battle{position:fixed;inset:0;z-index:9380;display:none;flex-direction:column;justify-content:space-between;padding:110px 10px 12px;box-sizing:border-box;background:radial-gradient(circle at 50% 25%,rgba(30,41,59,.96),rgba(2,6,23,.98));color:#f8fafc;font:600 13px/1.35 system-ui,sans-serif;overflow-y:auto;-webkit-overflow-scrolling:touch;}",
      "#sl-mp-guest-battle.open{display:flex;}",
      "#sl-mp-guest-battle.minimized{inset:auto 10px 12px 10px;padding:8px 12px;border-radius:12px;border:2px solid #fde047;background:rgba(15,23,42,.95);}",
      ".sl-mpb-wrap{width:min(100%,680px);margin:0 auto;display:flex;flex-direction:column;gap:8px;}",
      ".sl-mpb-enemy{padding:12px 14px;border-radius:14px;background:linear-gradient(180deg,rgba(88,28,135,.38),rgba(15,23,42,.92));border:2px solid rgba(192,132,252,.55);text-align:center;display:flex;flex-direction:column;gap:6px;}",
      ".sl-mpb-hpbar{width:100%;height:12px;border-radius:999px;background:#020617;border:1px solid rgba(148,163,184,.4);overflow:hidden;}",
      ".sl-mpb-hpfill{height:100%;background:linear-gradient(90deg,#ef4444,#f59e0b,#22c55e);transition:width .25s ease;}",
      ".sl-mpb-party{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}",
      "@media (max-width:600px){.sl-mpb-party{grid-template-columns:repeat(2,minmax(0,1fr));}}",
      ".sl-mpb-pcard{padding:7px 9px;border-radius:10px;background:rgba(30,41,59,.9);border:2px solid rgba(148,163,184,.4);display:flex;flex-direction:column;gap:3px;font-size:11px;}",
      ".sl-mpb-pcard.acting{border-color:#fde047;box-shadow:0 0 0 2px rgba(253,224,71,.35);background:rgba(66,32,6,.85);}",
      ".sl-mpb-pcard.dead{border-color:#ef4444;background:rgba(69,10,10,.85);opacity:.78;}",
      ".sl-mpb-pcard.mon{border-color:rgba(192,132,252,.65);}",
      ".sl-mpb-pcard.acting.mon{border-color:#fde047;}",
      ".sl-mpb-mbar{width:100%;height:5px;border-radius:999px;background:#020617;overflow:hidden;}",
      ".sl-mpb-mfill{height:100%;background:#22c55e;}",
      ".sl-mpb-mfill.mp{background:#38bdf8;}",
      ".sl-mpb-mfill.ip{background:#facc15;}",
      ".sl-mpb-log{padding:8px 10px;border-radius:10px;background:rgba(2,6,23,.88);border:1px solid rgba(148,163,184,.35);min-height:46px;max-height:84px;overflow-y:auto;font-size:12px;line-height:1.45;}",
      ".sl-mpb-cmdbox{padding:10px;border-radius:12px;background:rgba(15,23,42,.96);border:2px solid rgba(56,189,248,.6);display:flex;flex-direction:column;gap:8px;}",
      ".sl-mpb-cmdbox.my-turn{border-color:#fde047;}",
      ".sl-mpb-cmdgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}",
      ".sl-mpb-cmdbtn{padding:11px 6px;border-radius:10px;border:2px solid rgba(148,163,184,.45);background:#1e293b;color:#f8fafc;font:800 13px/1.2 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}",
      ".sl-mpb-cmdbtn:active{transform:scale(.97);}",
      ".sl-mpb-cmdbtn.spark{background:linear-gradient(180deg,#a16207,#713f12);border-color:#fde047;color:#fef9c3;}",
      ".sl-mpb-cmdbtn.atk{background:linear-gradient(180deg,#991b1b,#7f1d1d);border-color:#f87171;}",
      ".sl-mpb-cmdbtn.pri{background:#0284c7;border-color:#38bdf8;}",
      ".sl-mpb-subgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:190px;overflow-y:auto;}"
    ].join("\n");
    (doc.head || doc.documentElement || doc.body).appendChild(st);
  }

  function ensureDom() {
    var doc = global.document;
    if (!doc || !doc.body || !doc.createElement) return false;
    injectStyles();
    if (!byId("sl-mp-host-lock")) {
      var hl = doc.createElement("div");
      hl.id = "sl-mp-host-lock";
      doc.body.appendChild(hl);
    }
    if (!byId("sl-mp-guest-battle")) {
      var gb = doc.createElement("div");
      gb.id = "sl-mp-guest-battle";
      doc.body.appendChild(gb);
    }
    return true;
  }

  function renderHostLockBanner() {
    var doc = global.document;
    if (!ensureDom()) return;
    var hl = byId("sl-mp-host-lock");
    var B = getB();
    var active = !!(isHost() && B && B.isActive && B.isActive());
    var info = active ? B.getTurnInfo() : null;
    var waitRemote = !!(active && info && !info.canLocalAct && (info.phase === "command" || info.phase === "quiz"));
    if (doc.body && doc.body.classList) {
      doc.body.classList.toggle("mp-wait-remote", waitRemote);
    }
    if (!hl) return;
    if (!waitRemote) {
      hl.className = "";
      hl.textContent = "";
      return;
    }
    var actorText = info.isMonsterTurn
      ? ("🐾 " + String(info.actingName || "") + "（担当: " + String(info.controllerName || "") + "）")
      : String(info.controllerName || info.actingName || "");
    var phaseText = info.phase === "quiz" ? "クイズ回答中…" : "コマンド選択中…";
    hl.className = "open";
    hl.textContent = "";
    var infoDiv = document.createElement("div");
    infoDiv.appendChild(document.createTextNode("⏳ "));
    var actorB = document.createElement("b");
    actorB.textContent = actorText;
    infoDiv.appendChild(actorB);
    infoDiv.appendChild(document.createTextNode(" が" + phaseText));
    if (info.remainingSec > 0) {
      infoDiv.appendChild(document.createTextNode(" "));
      var secSpan = document.createElement("span");
      secSpan.className = "sl-mp-badge";
      secSpan.textContent = String(info.remainingSec) + "s";
      infoDiv.appendChild(secSpan);
    }
    var btnRow = document.createElement("div");
    btnRow.style.cssText = "display:flex;gap:5px;flex-wrap:wrap;";
    if (info.isMonsterTurn) {
      var cycBtn = document.createElement("button");
      cycBtn.type = "button";
      cycBtn.className = "sl-mp-btn sm gold";
      cycBtn.setAttribute("data-mpb-act", "cycle_ctrl");
      cycBtn.textContent = "🎮 担当交代";
      btnRow.appendChild(cycBtn);
    }
    var tkBtn = document.createElement("button");
    tkBtn.type = "button";
    tkBtn.className = "sl-mp-btn sm danger";
    tkBtn.setAttribute("data-mpb-act", "takeover");
    tkBtn.textContent = "⚡ ホストが代行";
    btnRow.appendChild(tkBtn);
    hl.appendChild(infoDiv);
    hl.appendChild(btnRow);
  }

  function _el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === "className") node.className = v;
        else if (k === "style") node.style.cssText = v;
        else if (k === "value") node.value = String(v);
        else if (k === "checked") node.checked = !!v;
        else if (k === "disabled") node.disabled = !!v;
        else if (k === "selected") node.selected = !!v;
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) {
        for (var i = 0; i < c.length; i++) add(c[i]);
      } else if (typeof c === "string" || typeof c === "number") {
        node.appendChild(document.createTextNode(String(c)));
      } else if (c.nodeType) {
        node.appendChild(c);
      }
    }
    add(children);
    return node;
  }
  function _setContent(el, children) {
    el.textContent = "";
    function add(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) {
        for (var i = 0; i < c.length; i++) add(c[i]);
      } else if (typeof c === "string" || typeof c === "number") {
        el.appendChild(document.createTextNode(String(c)));
      } else if (c.nodeType) {
        el.appendChild(c);
      }
    }
    add(children);
    return el;
  }

  function renderGuestCommandArea(bs, info) {
    if (!info.canLocalAct) {
      var wSpan;
      if (info.phase === "enemy") {
        wSpan = _el("span", null, "👾 敵のターン…");
      } else if (info.phase === "animating") {
        wSpan = _el("span", null, "⚔ アクション実行中…");
      } else {
        wSpan = _el("span", null, [
          "⏳ ",
          _el("b", null, info.controllerName || info.actingName || "友達"),
          " の操作を待っています…"
        ]);
      }
      return _el("div", { className: "sl-mpb-cmdbox" }, [
        _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" }, [
          wSpan,
          _el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mpb-act": "cycle_ctrl" }, "🎮 魔物担当交代")
        ])
      ]);
    }

    if (info.phase === "quiz") {
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
          _el("span", null, "✨ あなたのクイズ回答ターン！"),
          _el("button", { type: "button", className: "sl-mp-btn sm gold", "data-mpb-act": "open_quiz" }, "❓ クイズ画面を開く")
        ])
      ]);
    }

    var actingUnit = (bs.party && bs.party[bs.actingIdx]) || null;
    var turnHeader = _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" }, [
      _el("span", { style: "color:#fde047;font-weight:900;" }, "★ " + (info.isMonsterTurn ? "🐾 " + (info.actingName || "") + " のコマンド（あなたが操作）" : (info.actingName || "") + " のコマンド")),
      S.guestSubMenu ? _el("button", { type: "button", className: "sl-mp-btn sm", "data-mpb-act": "sub_back" }, "← もどる") : null
    ]);

    if (S.guestSubMenu === "custom" && S.guestCustomMenu) {
      var opts = (S.guestCustomMenu.options || []).map(function (o, i) {
        return _el("button", { type: "button", className: "sl-mpb-cmdbtn", "data-mpb-act": "custom_pick", "data-idx": String(i), disabled: !!o.disabled }, [
          o.label || "",
          o.sub ? _el("div", { style: "font-size:10px;color:#cbd5e1;" }, o.sub) : null
        ]);
      });
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        turnHeader,
        _el("div", { style: "font-size:12px;color:#7dd3fc;" }, S.guestCustomMenu.title || "選択してください"),
        _el("div", { className: "sl-mpb-subgrid" }, opts)
      ]);
    }

    if (S.guestSubMenu === "subject") {
      var subs = (S.guestCatalog.subjects || DEFAULT_SUBJECTS).slice();
      var sBtns = subs.map(function (sb) {
        return _el("button", { type: "button", className: "sl-mpb-cmdbtn pri", "data-mpb-act": "pick_subject", "data-val": sb }, sb);
      });
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        turnHeader,
        _el("div", { style: "font-size:12px;color:#fde047;" }, "✨ ひらめき：教科を選んでください"),
        _el("div", { className: "sl-mpb-subgrid" }, sBtns)
      ]);
    }

    if (S.guestSubMenu === "tier") {
      var tiers = S.guestCatalog.tiers || DEFAULT_TIERS;
      var tBtns = tiers.map(function (tr) {
        return _el("button", { type: "button", className: "sl-mpb-cmdbtn spark", "data-mpb-act": "pick_tier", "data-val": tr.id }, [
          tr.label || "",
          tr.short ? _el("div", { style: "font-size:10px;opacity:.85;" }, tr.short) : null
        ]);
      });
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        turnHeader,
        _el("div", { style: "font-size:12px;color:#fde047;" }, "✨ " + (S.guestSelectedSubject || "") + "：問題の区分を選択"),
        _el("div", { className: "sl-mpb-subgrid" }, tBtns)
      ]);
    }

    if (S.guestSubMenu === "skill") {
      var sks = (actingUnit && Array.isArray(actingUnit.skills)) ? actingUnit.skills : [];
      var skNode = sks.length === 0
        ? _el("div", { className: "sl-mp-muted" }, "使えるとくぎがありません。")
        : _el("div", { className: "sl-mpb-subgrid" }, sks.map(function (sn) {
            return _el("button", { type: "button", className: "sl-mpb-cmdbtn pri", "data-mpb-act": "pick_skill", "data-val": sn }, sn);
          }));
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        turnHeader,
        _el("div", { style: "font-size:12px;color:#7dd3fc;" }, "🪄 とくぎを選択"),
        skNode
      ]);
    }

    if (S.guestSubMenu === "item") {
      var its = S.guestCatalog.items || [];
      var itNode = its.length === 0
        ? _el("div", { className: "sl-mp-muted" }, "使えるどうぐがありません。")
        : _el("div", { className: "sl-mpb-subgrid" }, its.map(function (it) {
            var nm = typeof it === "string" ? it : (it.name || it.key);
            var key = typeof it === "string" ? it : (it.key || it.name);
            var cnt = (typeof it === "object" && it.count !== undefined) ? (" ×" + it.count) : "";
            return _el("button", { type: "button", className: "sl-mpb-cmdbtn", "data-mpb-act": "pick_item", "data-val": key }, nm + cnt);
          }));
      return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
        turnHeader,
        _el("div", { style: "font-size:12px;color:#7dd3fc;" }, "🎒 どうぐを選択"),
        itNode
      ]);
    }

    return _el("div", { className: "sl-mpb-cmdbox my-turn" }, [
      turnHeader,
      _el("div", { className: "sl-mpb-cmdgrid" }, [
        _el("button", { type: "button", className: "sl-mpb-cmdbtn spark", "data-mpb-act": "cmd_hirameki" }, "✨ ひらめき"),
        _el("button", { type: "button", className: "sl-mpb-cmdbtn atk", "data-mpb-act": "cmd", "data-act": "attack" }, "⚔ たたかう"),
        _el("button", { type: "button", className: "sl-mpb-cmdbtn pri", "data-mpb-act": "cmd_skill" }, "🪄 とくぎ"),
        _el("button", { type: "button", className: "sl-mpb-cmdbtn", "data-mpb-act": "cmd_item" }, "🎒 どうぐ"),
        _el("button", { type: "button", className: "sl-mpb-cmdbtn", "data-mpb-act": "cmd", "data-act": "defend" }, "🛡 ぼうぎょ"),
        _el("button", { type: "button", className: "sl-mpb-cmdbtn", "data-mpb-act": "cmd", "data-act": "run" }, "🏃 にげる")
      ])
    ]);
  }

  function renderGuestBattleOverlay() {
    if (!ensureDom()) return;
    var gb = byId("sl-mp-guest-battle");
    if (!gb) return;
    var B = getB();
    var P = getP();
    var show = !!(isGuest() && B && B.isActive && B.isActive());
    if (!show) {
      gb.className = "";
      gb.textContent = "";
      S.guestSubMenu = null;
      S.guestCustomMenu = null;
      S.guestMinimized = false;
      return;
    }

    var bs = B.getState();
    var info = B.getTurnInfo();
    if (!info.canLocalAct || info.phase !== "command") {
      S.guestSubMenu = null;
      S.guestCustomMenu = null;
    }

    if (S.guestMinimized) {
      gb.className = "open minimized";
      _setContent(gb, _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;" }, [
        _el("span", null, [
          "⚔ オンライン戦闘中: ",
          _el("b", null, (bs.enemy && bs.enemy.name) || "モンスター"),
          info.canLocalAct ? " " : null,
          info.canLocalAct ? _el("span", { className: "sl-mp-badge ctrl" }, "あなたの番！") : null
        ]),
        _el("button", { type: "button", className: "sl-mp-btn sm primary", "data-mpb-act": "toggle_min" }, "戦闘画面を開く")
      ]));
      return;
    }

    var en = bs.enemy || { name: "モンスター", lv: 1, hp: 1, maxHp: 1 };
    var enPct = Math.max(0, Math.min(100, Math.round((en.hp / Math.max(1, en.maxHp)) * 100)));
    var ctrlSum = (P && P.getControllerSummary) ? P.getControllerSummary() : null;
    var effCtrlId = ctrlSum ? ctrlSum.effectiveClientId : "";

    var partyCards = (bs.party || []).map(function (u, i) {
      var isMon = u.kind === "monster" || u.isMonster;
      var acting = i === bs.actingIdx && (info.phase === "command" || info.phase === "quiz");
      var dead = u.hp <= 0;
      var hpP = Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)));
      var mpP = u.maxMp > 0 ? Math.max(0, Math.min(100, Math.round((u.mp / u.maxMp) * 100))) : 0;
      var ipP = u.maxIp > 0 ? Math.max(0, Math.min(100, Math.round((u.ip / u.maxIp) * 100))) : 0;
      var cls = "sl-mpb-pcard" + (isMon ? " mon" : "") + (acting ? " acting" : "") + (dead ? " dead" : "");
      var badge = isMon
        ? _el("span", { className: "sl-mp-badge mon" }, "魔物")
        : ((u.ownerId && u.ownerId === effCtrlId) ? _el("span", { className: "sl-mp-badge ctrl" }, "🎮") : _el("span", { className: "sl-mp-badge human" }, "人"));
      return _el("div", { className: cls }, [
        _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:3px;" }, [
          _el("span", { style: "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" }, [
            _el("b", null, (i + 1) + "." + (u.name || ""))
          ]),
          badge
        ]),
        _el("div", { style: "display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;" }, [
          _el("span", null, "Lv." + String(u.lv)),
          _el("span", null, "HP " + String(u.hp) + "/" + String(u.maxHp))
        ]),
        _el("div", { className: "sl-mpb-mbar" }, [_el("div", { className: "sl-mpb-mfill", style: "width:" + hpP + "%;" })]),
        u.maxMp > 0 ? _el("div", { className: "sl-mpb-mbar" }, [_el("div", { className: "sl-mpb-mfill mp", style: "width:" + mpP + "%;" })]) : null,
        _el("div", { className: "sl-mpb-mbar" }, [_el("div", { className: "sl-mpb-mfill ip", style: "width:" + ipP + "%;" })])
      ]);
    });

    var logs = (bs.logs || []).slice(-4);
    var logNodes = logs.length
      ? logs.map(function (l) { return _el("div", null, l.text || ""); })
      : [_el("div", null, bs.lastLog || "戦闘開始！")];

    gb.className = "open";
    _setContent(gb, _el("div", { className: "sl-mpb-wrap" }, [
      _el("div", { className: "sl-mpb-enemy" }, [
        _el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
          _el("span", { className: "sl-mp-badge" }, (en.isBoss ? "👑 BOSS" : "⚔ 共有バトル") + " Lv." + String(en.lv)),
          en.attr ? _el("span", { className: "sl-mp-badge human" }, "属性: " + String(en.attr)) : _el("span"),
          _el("button", { type: "button", className: "sl-mp-mini-btn", "data-mpb-act": "toggle_min" }, "最小化")
        ]),
        _el("div", { style: "font-size:20px;font-weight:900;letter-spacing:1px;" }, en.name || ""),
        _el("div", { className: "sl-mpb-hpbar" }, [_el("div", { className: "sl-mpb-hpfill", style: "width:" + enPct + "%;" })]),
        _el("div", { style: "font-size:12px;font-weight:800;color:#fde047;" }, "残りHP: " + String(en.hp) + " / " + String(en.maxHp) + " (" + enPct + "%)")
      ]),
      _el("div", { className: "sl-mpb-party" }, partyCards),
      _el("div", { className: "sl-mpb-log" }, logNodes),
      renderGuestCommandArea(bs, info)
    ]));
  }

  function onDocClick(ev) {
    var btn = findAttrEl(ev.target, "data-mpb-act");
    if (!btn) return;
    var act = btn.getAttribute("data-mpb-act");
    var B = getB(), P = getP(), UI = getUI();

    if (act === "takeover" && B) {
      var r = B.forceTakeoverTurn(null, "ホストが操作を代行しました");
      if (r && r.ok) {
        if (UI) UI.showToast("⚡ 操作を引き継ぎました", "warn");
        renderHostLockBanner();
        if (S.battleCtx && S.battleCtx.cbs && typeof S.battleCtx.cbs.showCommands === "function" && B.getState().phase === "command") {
          try { S.battleCtx.cbs.showCommands(); } catch (e) { void e; }
        }
      }
    } else if (act === "cycle_ctrl" && P) {
      var cr = P.cycleMonsterController();
      if (cr && !cr.ok && UI) UI.showToast(cr.error, "err");
    } else if (act === "toggle_min") {
      S.guestMinimized = !S.guestMinimized;
      renderGuestBattleOverlay();
    } else if (act === "open_quiz" && B && UI) {
      var q = B.getActiveQuiz();
      if (q) UI.renderQuizOverlay(q, null);
    } else if (act === "sub_back") {
      if (S.guestSubMenu === "tier") S.guestSubMenu = "subject";
      else S.guestSubMenu = null;
      renderGuestBattleOverlay();
    } else if (act === "cmd_hirameki") {
      S.guestSubMenu = "subject";
      renderGuestBattleOverlay();
    } else if (act === "cmd_skill") {
      S.guestSubMenu = "skill";
      renderGuestBattleOverlay();
    } else if (act === "cmd_item") {
      S.guestSubMenu = "item";
      renderGuestBattleOverlay();
    } else if (act === "pick_subject") {
      S.guestSelectedSubject = btn.getAttribute("data-val") || "";
      S.guestSubMenu = "tier";
      renderGuestBattleOverlay();
    } else if (act === "pick_tier" && B) {
      var tierId = Number(btn.getAttribute("data-val") || 1);
      S.guestSubMenu = null;
      var hr = B.submitCommand("hirameki", { subject: S.guestSelectedSubject, tier: tierId });
      if (!hr.ok && UI) UI.showToast(hr.error, "err");
      renderGuestBattleOverlay();
    } else if (act === "pick_skill" && B) {
      var sn = btn.getAttribute("data-val") || "";
      S.guestSubMenu = null;
      var sr = B.submitCommand("skill", { skillName: sn });
      if (!sr.ok && UI) UI.showToast(sr.error, "err");
      renderGuestBattleOverlay();
    } else if (act === "pick_item" && B) {
      var ik = btn.getAttribute("data-val") || "";
      S.guestSubMenu = null;
      var ir = B.submitCommand("item", { itemKey: ik });
      if (!ir.ok && UI) UI.showToast(ir.error, "err");
      renderGuestBattleOverlay();
    } else if (act === "custom_pick" && B && S.guestCustomMenu) {
      var idx = Number(btn.getAttribute("data-idx"));
      var opt = S.guestCustomMenu.options && S.guestCustomMenu.options[idx];
      var mAct = S.guestCustomMenu.act || "custom";
      S.guestSubMenu = null;
      S.guestCustomMenu = null;
      if (opt) {
        var mr = B.submitCommand(mAct, { value: opt.value, label: opt.label });
        if (!mr.ok && UI) UI.showToast(mr.error, "err");
      }
      renderGuestBattleOverlay();
    } else if (act === "cmd" && B) {
      var cAct = btn.getAttribute("data-act");
      S.guestSubMenu = null;
      var br = B.submitCommand(cAct, null);
      if (!br.ok && UI) UI.showToast(br.error, "err");
      renderGuestBattleOverlay();
    }
  }

  // ---- Wire all SL.MP modules together ----
  function bindModules() {
    if (S.bound) return;
    S.bound = true;

    var doc = global.document;
    if (doc && doc.addEventListener) {
      doc.addEventListener("click", onDocClick);
    }

    var T = getT(), P = getP(), B = getB(), F = getF(), UI = getUI();

    if (UI) {
      if (UI.setGameStateProvider) UI.setGameStateProvider(getGameState);
      if (UI.setLifecycleCallbacks) {
        UI.setLifecycleCallbacks({
          onJoined: function () {
            var gs = getGameState();
            if (gs && P && isGuest()) {
              P.sendMyUnitProfile(gs, T.getState().playerName);
            }
          },
          onLeft: function () {
            S.battleCtx = null;
            S.pendingQuiz = null;
            renderHostLockBanner();
            renderGuestBattleOverlay();
            if (typeof S.adapter.renderPartyTab === "function") {
              try { S.adapter.renderPartyTab(); } catch (e) { void e; }
            }
          }
        });
      }
    }

    if (P && P.on) {
      P.on("change", function (ev) {
        var reason = (ev && ev.reason) || "";
        // Avoid overwriting fresh host combat stats during stats_sync/battle_exp
        if (isHost() && (reason === "stats_sync" || reason === "battle_exp")) return;
        if (isOnline()) syncGameStateFromParty();
        if (isGuest()) renderGuestBattleOverlay();
        if (isHost()) renderHostLockBanner();
      });
    }

    if (B) {
      if (B.registerHostHandlers) {
        B.registerHostHandlers({
          onCommand: function (cmd) {
            var cbs = S.battleCtx && S.battleCtx.cbs;
            if (cbs && typeof cbs.runCommand === "function") {
              return cbs.runCommand(cmd);
            }
            if (typeof global.handleCommand === "function") {
              global.handleCommand(cmd.act, cmd.data);
            }
          },
          onQuizResolved: function (result) {
            var pq = S.pendingQuiz;
            if (!pq || pq.resolved) return;
            if (result && result.quizId && pq.quizId && result.quizId !== pq.quizId) return;
            pq.resolved = true;
            var fn = pq.onFinish;
            S.pendingQuiz = null;
            renderHostLockBanner();
            if (typeof fn === "function") {
              fn(!!result.correct, result.choiceIdx, result);
            }
          },
          onQuizSwap: function (req) {
            var pq = S.pendingQuiz;
            if (!pq || pq.resolved || typeof pq.onSwap !== "function") return;
            pq.onSwap(req);
          },
          onTimeout: function () {
            renderHostLockBanner();
            if (UI) UI.showToast("⏱ タイムアウトのためホストへ操作を委譲しました", "warn", 3500);
          }
        });
      }
      if (B.on) {
        B.on("state", function () {
          if (isGuest()) renderGuestBattleOverlay();
          if (isHost()) renderHostLockBanner();
        });
        B.on("controller_changed", function () {
          if (isGuest()) renderGuestBattleOverlay();
          if (isHost()) renderHostLockBanner();
        });
        B.on("turn_takeover", function () {
          if (isGuest()) renderGuestBattleOverlay();
          if (isHost()) renderHostLockBanner();
        });
        B.on("log", function () {
          if (isGuest()) renderGuestBattleOverlay();
        });
        B.on("fx", function (fx) {
          if (!isGuest() || !fx) return;
          if (fx.se) {
            if (typeof S.adapter.playSE === "function") {
              try { S.adapter.playSE(fx.se); } catch (e) { void e; }
            } else if (SL.Audio && typeof SL.Audio.playSE === "function") {
              try { SL.Audio.playSE(fx.se); } catch (e) { void e; }
            }
          }
          if (fx.spell && typeof S.adapter.playSpellFX === "function") {
            try { S.adapter.playSpellFX(fx.spell, fx.opts || {}); } catch (e) { void e; }
          }
        });
        B.on("battle_end", function () {
          S.guestSubMenu = null;
          S.guestCustomMenu = null;
          renderHostLockBanner();
          renderGuestBattleOverlay();
        });
      }
    }

    if (T && T.on) {
      T.on("message", function (pkt) {
        if (!pkt || typeof pkt.type !== "string") return;
        if (isGuest()) {
          if (pkt.type === "mp_battle_catalog" && pkt.payload) {
            if (Array.isArray(pkt.payload.subjects) && pkt.payload.subjects.length) {
              S.guestCatalog.subjects = pkt.payload.subjects.map(String);
            }
            if (Array.isArray(pkt.payload.tiers) && pkt.payload.tiers.length) {
              S.guestCatalog.tiers = clean(pkt.payload.tiers);
            }
            if (Array.isArray(pkt.payload.items)) {
              S.guestCatalog.items = clean(pkt.payload.items);
            }
            renderGuestBattleOverlay();
          } else if (pkt.type === "mp_battle_menu" && pkt.payload) {
            S.guestCustomMenu = clean(pkt.payload);
            S.guestSubMenu = "custom";
            renderGuestBattleOverlay();
          }
        }
      });
      T.on("status", function (ev) {
        if (ev && (ev.status === "idle" || ev.status === "disconnected")) {
          S.battleCtx = null;
          S.pendingQuiz = null;
          renderHostLockBanner();
          renderGuestBattleOverlay();
        }
      });
    }

    if (F) {
      if (F.on) {
        // Fires ONLY when player ACCEPTED the warp confirm modal OR leader chose "強制する" (force:true)
        F.on("warp", function (warp) {
          applyWarpToGame(warp);
        });
        F.on("leader_move", function (pos) {
          if (!isGuest() || !pos || !pos.mapId) return;
          if (F.getConfig && F.getConfig().followMode !== "party_lead") return;
          var loc = F.getLocalPosition ? F.getLocalPosition() : null;
          if (loc && loc.mapId && loc.mapId !== pos.mapId) return; // map change goes through warp prompt/force
          applyWarpToGame({ mapId: pos.mapId, x: pos.x, y: pos.y, dir: pos.dir, reason: "party_lead_step" });
        });
      }
      if (F.registerHostHandlers) {
        F.registerHostHandlers({
          onEncounterRequest: function (req) {
            if (!isHost() || !req) return;
            if (req.fromClientId === T.getState().clientId) return; // host already starting locally
            if (typeof S.adapter.startEncounter === "function") {
              try {
                if (UI) UI.showToast("⚔ " + req.fromName + " が敵と遭遇！共有バトル開始", "warn", 2600);
                S.adapter.startEncounter(req);
              } catch (e) {
                if (global.console && console.error) console.error("[MP.Bridge] startEncounter", e);
              }
            }
          }
        });
      }
    }
  }

  function registerAdapter(patch) {
    if (!patch || typeof patch !== "object") return;
    var keys = Object.keys(S.adapter);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (typeof patch[k] === "function") S.adapter[k] = patch[k];
      else if (patch[k] === null) S.adapter[k] = null;
    }
  }

  function init() {
    if (S.initialized) return true;
    S.initialized = true;
    ensureDom();
    bindModules();
    return true;
  }

  if (global.document) {
    if (global.document.readyState === "loading" && global.document.addEventListener) {
      global.document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  } else {
    bindModules();
  }

  MP.Bridge = {
    DEFAULT_SUBJECTS: DEFAULT_SUBJECTS.slice(),
    DEFAULT_TIERS: clean(DEFAULT_TIERS),
    init: init,
    registerAdapter: registerAdapter,
    isOnline: isOnline,
    isHost: isHost,
    isGuest: isGuest,
    isBattleOnline: isBattleOnline,
    getGameState: getGameState,
    syncArrayInPlace: syncArrayInPlace,
    syncGameStateFromParty: syncGameStateFromParty,
    // Battle hooks
    onBattleStart: onBattleStart,
    onTurnShowCommands: onTurnShowCommands,
    onLocalCommand: onLocalCommand,
    onQuizOpen: onQuizOpen,
    onLocalQuizAnswer: onLocalQuizAnswer,
    recordQuizOutcomeDirect: recordQuizOutcomeDirect,
    onBattleStateTick: onBattleStateTick,
    onBattleLog: onBattleLog,
    onFx: onFx,
    pushChoiceMenu: pushChoiceMenu,
    onVictoryExp: onVictoryExp,
    onBattleEnd: onBattleEnd,
    onRecruitMonster: onRecruitMonster,
    // Field hooks
    onFieldPosition: onFieldPosition,
    onFieldDraw: onFieldDraw,
    onFieldEncounter: onFieldEncounter,
    applyWarpToGame: applyWarpToGame,
    // UI refresh
    renderHostLockBanner: renderHostLockBanner,
    renderGuestBattleOverlay: renderGuestBattleOverlay
  };
})(window);

/* MP_AUTOWIRE_V1 */
(function (global) {
  "use strict";
  function setupAutoWire() {
    var SL = global.SL;
    if (!SL || !SL.MP || !SL.MP.Bridge) return;
    var B = SL.MP.Bridge;

    B.registerAdapter({
      getState: function () {
        if (SL.State && typeof SL.State.get === "function") return SL.State.get();
        return global.state || null;
      },
      applyWarp: function (warp) {
        if (!warp || !warp.mapId) return;
        if (SL.Engine && typeof SL.Engine.warpTo === "function") {
          SL.Engine.warpTo(warp.mapId, Math.round(warp.x || 0), Math.round(warp.y || 0), warp.dir || "down");
          return;
        }
        var st = SL.State && SL.State.get ? SL.State.get() : null;
        if (st) {
          if ("mapId" in st) st.mapId = warp.mapId;
          if ("map" in st && typeof st.map === "string") st.map = warp.mapId;
          if ("x" in st) st.x = Math.round(warp.x || 0);
          if ("y" in st) st.y = Math.round(warp.y || 0);
          if ("dir" in st && warp.dir) st.dir = warp.dir;
        }
      },
      playSE: function (name) {
        if (SL.Audio && typeof SL.Audio.playSE === "function") SL.Audio.playSE(name);
      },
      playSpellFX: function (spell, opts) {
        if (SL.FX && typeof SL.FX.playSpellFX === "function") SL.FX.playSpellFX(spell, opts);
      },
      renderPartyTab: function () {
        if (SL.UI && typeof SL.UI.updateHUD === "function") SL.UI.updateHUD();
      }
    });

    // Wrap SL.Battle.start non-destructively to sync battle begin/end
    if (SL.Battle && typeof SL.Battle.start === "function" && !SL.Battle._mpWrapped) {
      var origStart = SL.Battle.start.bind(SL.Battle);
      SL.Battle.start = function () {
        var args = Array.prototype.slice.call(arguments);
        var enemy = args[0];
        var st = SL.State && SL.State.get ? SL.State.get() : null;
        for (var ai = 1; ai < args.length; ai++) {
          if (typeof args[ai] === "function") {
            (function (idx, origCb) {
              args[idx] = function () {
                try { B.onBattleEnd(arguments[0]); } catch (e) { void e; }
                return origCb.apply(this, arguments);
              };
            })(ai, args[ai]);
          }
        }
        if (B.isHost && B.isHost()) {
          try {
            B.onBattleStart(enemy, st, {
              runCommand: function (cmd) {
                if (typeof SL._mpCoreRunCmd === "function") SL._mpCoreRunCmd(cmd);
              },
              showCommands: function () {
                if (typeof SL._mpCoreShowCmds === "function") SL._mpCoreShowCmds();
              },
              renderParty: function () {
                if (typeof SL._mpCoreRenderParty === "function") SL._mpCoreRenderParty();
              }
            });
          } catch (e) { void e; }
        }
        return origStart.apply(SL.Battle, args);
      };
      SL.Battle._mpWrapped = true;
    }

    // Lightweight field position sync while online (250ms)
    if (!global._slMpPosTimer) {
      global._slMpPosTimer = setInterval(function () {
        if (!B.isOnline || !B.isOnline()) return;
        var st = SL.State && SL.State.get ? SL.State.get() : null;
        if (!st) return;
        var mapId = st.mapId || (typeof st.map === "string" ? st.map : "");
        var x = st.x !== undefined ? st.x : st.px;
        var y = st.y !== undefined ? st.y : st.py;
        if (mapId && x !== undefined && y !== undefined) {
          var lv = (st.party && st.party[0] && st.party[0].lv) || 1;
          B.onFieldPosition({ mapId: mapId, x: x, y: y, dir: st.dir || "down", lv: lv });
        }
      }, 250);
    }
  }

  if (global.document && global.document.readyState === "loading") {
    global.document.addEventListener("DOMContentLoaded", function () { setTimeout(setupAutoWire, 200); });
  } else {
    setTimeout(setupAutoWire, 200);
  }
})(window);

/* MP_STEP12C_CATALOG */
(function (global) {
  "use strict";
  function bindSubjectCatalog() {
    var SL = global.SL;
    if (!SL || !SL.MP || !SL.MP.Bridge || !SL.MP.Bridge.registerAdapter) return;
    SL.MP.Bridge.registerAdapter({
      getSubjects: function () {
        if (SL.DB && Array.isArray(SL.DB.SUBJECTS) && SL.DB.SUBJECTS.length) {
          return SL.DB.SUBJECTS.slice();
        }
        return SL.MP.Bridge.DEFAULT_SUBJECTS.slice();
      }
    });
  }
  if (global.document && global.document.readyState === "loading") {
    global.document.addEventListener("DOMContentLoaded", function () { setTimeout(bindSubjectCatalog, 260); });
  } else {
    setTimeout(bindSubjectCatalog, 260);
  }
})(window);
