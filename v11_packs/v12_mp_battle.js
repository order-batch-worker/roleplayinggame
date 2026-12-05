/* Star Lineage Online Multiplayer Battle Coordinator v1.0
 * - Host-authoritative turn, command, quiz, FX, and victory synchronization
 * - Live monster controller switching & party reorder tracking mid-battle
 * - Quiz answer verification on host (ansIdx never leaked to guests)
 * - Auto-records quiz results into SL.MP.Exp (monster actions credited to monster)
 * - Turn timeout & host takeover fallback to prevent stalls on mobile sleep
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var DEFAULT_CMD_TIMEOUT_MS = 45000;
  var DEFAULT_QUIZ_TIMEOUT_MS = 90000;
  var MAX_LOGS = 20;

  function now() { return Date.now(); }

  function clean(val) {
    if (val === undefined) return null;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return null; }
  }

  function ok(extra) {
    return Object.assign({ ok: true }, extra || {});
  }

  function fail(msg, code) {
    return { ok: false, code: code || "ERR", error: String(msg || "戦闘操作に失敗しました") };
  }

  function getT() { return MP.Transport || null; }
  function getP() { return MP.Party || null; }
  function getE() { return MP.Exp || null; }

  function getLocalClientId() {
    var T = getT();
    if (T && T.getState) return T.getState().clientId || "local";
    return "local";
  }

  function getHostClientId() {
    var T = getT();
    if (T && T.getState) {
      var st = T.getState();
      return st.hostId || st.clientId || "local";
    }
    return "local";
  }

  function isOnline() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline());
  }

  function isHostAuth() {
    if (!isOnline()) return true;
    var T = getT();
    return !!(T && T.isHost && T.isHost());
  }

  function isGuestMode() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline() && T.isGuest && T.isGuest());
  }

  function resolveUnitId(u, idx) {
    if (!u) return "";
    if (u.mpId) return String(u.mpId);
    if (u._mpId) return String(u._mpId);
    if (u.ownerId && (u.kind === "player" || u._mpKind === "player")) {
      return "player:" + String(u.ownerId);
    }
    return "unit:" + String(u.name || "m") + ":" + (idx || 0);
  }

  function isMonsterUnit(u) {
    if (!u || typeof u !== "object") return false;
    return u.kind === "monster" || u._mpKind === "monster" || u.isMonster === true;
  }

  function snapshotEnemy(enemy) {
    if (!enemy || typeof enemy !== "object") return null;
    var maxHp = Math.max(1, Math.floor(Number(enemy.maxHp || enemy.hp || 1)));
    var hp = Math.max(0, Math.min(maxHp, Math.floor(Number(enemy.hp !== undefined ? enemy.hp : maxHp))));
    return {
      id: enemy.id || enemy.species || enemy.name || "enemy",
      name: String(enemy.name || "モンスター").slice(0, 24),
      species: enemy.species || enemy.id || null,
      hp: hp,
      maxHp: maxHp,
      lv: Math.max(1, Math.floor(Number(enemy.lv || 1))),
      attr: enemy.attr || enemy.subject || enemy.weak || null,
      isBoss: !!(enemy.isBoss || enemy.boss),
      exp: Math.max(0, Math.floor(Number(enemy.exp || 0))),
      gold: Math.max(0, Math.floor(Number(enemy.gold || 0))),
      recruitable: enemy.recruitable !== false
    };
  }

  function snapshotUnit(u, idx) {
    if (!u || typeof u !== "object") return null;
    var maxHp = Math.max(1, Math.floor(Number(u.maxHp || u.hp || 1)));
    var maxMp = Math.max(0, Math.floor(Number(u.maxMp || u.mp || 0)));
    var maxIp = Math.max(1, Math.floor(Number(u.maxIp || u.ip || 4)));
    var isMon = isMonsterUnit(u);
    return {
      mpId: resolveUnitId(u, idx),
      name: String(u.name || (isMon ? "モンスター" : "プレイヤー")).slice(0, 14),
      kind: isMon ? "monster" : "player",
      isMonster: isMon,
      species: u.species || null,
      ownerId: String(u.ownerId || u._mpOwnerId || ""),
      status: isMon ? "online" : String(u.status || u._mpStatus || "online"),
      lv: Math.max(1, Math.floor(Number(u.lv || 1))),
      hp: Math.max(0, Math.min(maxHp, Math.floor(Number(u.hp !== undefined ? u.hp : maxHp)))),
      maxHp: maxHp,
      mp: Math.max(0, Math.min(maxMp, Math.floor(Number(u.mp !== undefined ? u.mp : maxMp)))),
      maxMp: maxMp,
      ip: Math.max(0, Math.min(maxIp, Math.floor(Number(u.ip !== undefined ? u.ip : maxIp)))),
      maxIp: maxIp,
      defending: !!u._defending,
      skills: Array.isArray(u.skills) ? u.skills.slice(0, 24) : []
    };
  }

  function findPlayerName(clientId) {
    if (!clientId) return "";
    var P = getP();
    if (P && P.getControllerSummary) {
      var sum = P.getControllerSummary();
      var cands = (sum && sum.candidates) || [];
      for (var i = 0; i < cands.length; i++) {
        if (cands[i].clientId === clientId) return cands[i].name;
      }
    }
    var T = getT();
    if (T && T.getPeers) {
      var peers = T.getPeers();
      for (var j = 0; j < peers.length; j++) {
        if (peers[j].clientId === clientId) return peers[j].name;
      }
    }
    for (var k = 0; k < S.party.length; k++) {
      if (S.party[k].kind === "player" && S.party[k].ownerId === clientId) {
        return S.party[k].name;
      }
    }
    return clientId === getHostClientId() ? "ホスト" : "プレイヤー";
  }

  var S = {
    active: false,
    battleId: null,
    version: 0,
    phase: "idle", // idle | command | quiz | animating | enemy | victory | defeat | escaped
    round: 1,
    turnSeq: 0,
    actingIdx: -1,
    actingMpId: null,
    actingName: "",
    isMonsterTurn: false,
    assignedControllerId: null,
    controllerClientId: null,
    controllerName: "",
    isTakeover: false,
    takeoverReason: "",
    turnStartedAt: 0,
    turnDeadlineAt: 0,
    enemy: null,
    party: [],
    logs: [],
    lastLog: "",
    // Public quiz view (safe to broadcast; no ansIdx)
    activeQuiz: null,
    lastQuizResult: null,
    // Host-only secret quiz verification info
    _hostQuizSecret: null,
    _cmdAcceptedSeq: -1,
    _seqCounter: 0,
    // Config
    timeoutEnabled: true,
    cmdTimeoutMs: DEFAULT_CMD_TIMEOUT_MS,
    quizTimeoutMs: DEFAULT_QUIZ_TIMEOUT_MS,
    // Internals
    _timeoutTimer: null,
    _hostHandlers: {},
    listeners: {},
    boundTransport: false,
    boundParty: false,
    lastEndSummary: null
  };

  function on(ev, fn) {
    if (typeof fn !== "function") return function () {};
    if (!S.listeners[ev]) S.listeners[ev] = [];
    S.listeners[ev].push(fn);
    return function () { off(ev, fn); };
  }

  function off(ev, fn) {
    var arr = S.listeners[ev];
    if (!arr) return;
    S.listeners[ev] = arr.filter(function (f) { return f !== fn; });
  }

  function emit(ev, data) {
    var arr = S.listeners[ev];
    if (!arr || !arr.length) return;
    var copy = arr.slice();
    for (var i = 0; i < copy.length; i++) {
      try { copy[i](data); } catch (e) {
        if (global.console && console.error) console.error("[MP.Battle]", ev, e);
      }
    }
  }

  function clearTurnTimer() {
    if (S._timeoutTimer) {
      clearTimeout(S._timeoutTimer);
      S._timeoutTimer = null;
    }
  }

  function getSnapshot() {
    return clean({
      active: S.active,
      battleId: S.battleId,
      version: S.version,
      phase: S.phase,
      round: S.round,
      turnSeq: S.turnSeq,
      actingIdx: S.actingIdx,
      actingMpId: S.actingMpId,
      actingName: S.actingName,
      isMonsterTurn: S.isMonsterTurn,
      assignedControllerId: S.assignedControllerId,
      controllerClientId: S.controllerClientId,
      controllerName: S.controllerName,
      isTakeover: S.isTakeover,
      takeoverReason: S.takeoverReason,
      turnStartedAt: S.turnStartedAt,
      turnDeadlineAt: S.turnDeadlineAt,
      enemy: S.enemy,
      party: S.party,
      logs: S.logs,
      lastLog: S.lastLog,
      activeQuiz: S.activeQuiz,
      lastQuizResult: S.lastQuizResult,
      timeoutEnabled: S.timeoutEnabled
    });
  }

  function broadcastState(reason) {
    S.version++;
    var snap = getSnapshot();
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_state", snap);
    }
    emit("state", { reason: reason || "update", state: snap });
    return snap;
  }

  function resolveControllerForUnit(u) {
    var hostId = getHostClientId();
    if (!u) {
      return { assigned: hostId, effective: hostId, fallback: false, reason: "" };
    }
    var P = getP();
    if (u.kind === "monster") {
      if (P && P.getEffectiveMonsterController) {
        var assigned = P.getEffectiveMonsterController(u.mpId, { requireOnline: false });
        var effective = P.getEffectiveMonsterController(u.mpId, { requireOnline: true });
        return {
          assigned: assigned || hostId,
          effective: effective || hostId,
          fallback: !!(assigned && effective && assigned !== effective),
          reason: (assigned && effective && assigned !== effective) ? "担当離席のため代行" : ""
        };
      }
      return { assigned: hostId, effective: hostId, fallback: false, reason: "" };
    }
    // Human unit
    var owner = u.ownerId || hostId;
    if (P && P.getUnitController) {
      var eff = P.getUnitController(u.mpId, { fallbackIfAway: true });
      return {
        assigned: owner,
        effective: eff || hostId,
        fallback: !!(eff && eff !== owner),
        reason: (eff && eff !== owner) ? "本人離席のため代行" : ""
      };
    }
    return { assigned: owner, effective: owner, fallback: false, reason: "" };
  }

  function armTurnTimer() {
    clearTurnTimer();
    if (!isHostAuth() || !S.active || !S.timeoutEnabled) {
      S.turnDeadlineAt = 0;
      return;
    }
    if (S.phase !== "command" && S.phase !== "quiz") {
      S.turnDeadlineAt = 0;
      return;
    }
    var dur = S.phase === "quiz" ? S.quizTimeoutMs : S.cmdTimeoutMs;
    if (!dur || dur <= 0) {
      S.turnDeadlineAt = 0;
      return;
    }
    S.turnStartedAt = now();
    S.turnDeadlineAt = S.turnStartedAt + dur;
    var expectedSeq = S.turnSeq;
    var expectedPhase = S.phase;
    var expectedQuizId = S.activeQuiz ? S.activeQuiz.quizId : null;

    S._timeoutTimer = setTimeout(function () {
      S._timeoutTimer = null;
      if (!S.active || S.turnSeq !== expectedSeq || S.phase !== expectedPhase) return;
      if (expectedPhase === "quiz" && (!S.activeQuiz || S.activeQuiz.quizId !== expectedQuizId)) return;
      handleTurnTimeout();
    }, dur);
  }

  function handleTurnTimeout() {
    if (!isHostAuth() || !S.active) return;
    var hostId = getHostClientId();
    var prevCid = S.controllerClientId;
    if (prevCid && prevCid !== hostId) {
      forceTakeoverTurn(hostId, "時間切れのためホストへ操作を委譲しました");
    }
    emit("timeout", {
      battleId: S.battleId,
      turnSeq: S.turnSeq,
      phase: S.phase,
      prevControllerId: prevCid,
      controllerClientId: S.controllerClientId
    });
    if (typeof S._hostHandlers.onTimeout === "function") {
      try {
        S._hostHandlers.onTimeout(getTurnInfo(), getSnapshot());
      } catch (e) {
        if (global.console && console.error) console.error("[MP.Battle] onTimeout", e);
      }
    }
  }

  function addLogInternal(msg, kind) {
    if (!msg) return;
    var text = String(msg);
    S.lastLog = text;
    S.logs.push({ ts: now(), text: text, kind: kind || "info" });
    if (S.logs.length > MAX_LOGS) S.logs.shift();
  }

  function findPartyIdxByMpId(mpId) {
    for (var i = 0; i < S.party.length; i++) {
      if (S.party[i] && S.party[i].mpId === mpId) return i;
    }
    return -1;
  }

  function refreshPartyFromSource(sourceUnits) {
    var list = Array.isArray(sourceUnits) ? sourceUnits : null;
    if (!list) {
      var P = getP();
      list = (P && P.getBattleParticipants) ? P.getBattleParticipants() : [];
    }
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var su = snapshotUnit(list[i], i);
      if (su) out.push(su);
    }
    S.party = out;
  }

  // ---- Host authority APIs ----
  function beginBattle(enemyObj, gameState, opts) {
    if (!isHostAuth()) return fail("戦闘開始はホストのみ実行できます", "FORBIDDEN");
    opts = opts || {};
    clearTurnTimer();
    S._seqCounter++;
    S.active = true;
    S.battleId = String(opts.battleId || ("bat_" + now().toString(36) + "_" + S._seqCounter));
    S.phase = opts.phase || "command";
    S.round = 1;
    S.turnSeq = 0;
    S._cmdAcceptedSeq = -1;
    S.actingIdx = -1;
    S.actingMpId = null;
    S.actingName = "";
    S.isMonsterTurn = false;
    S.assignedControllerId = null;
    S.controllerClientId = null;
    S.controllerName = "";
    S.isTakeover = false;
    S.takeoverReason = "";
    S.activeQuiz = null;
    S.lastQuizResult = null;
    S._hostQuizSecret = null;
    S.lastEndSummary = null;
    S.logs = [];
    S.lastLog = "";
    S.enemy = snapshotEnemy(enemyObj);

    var rawParty = (gameState && Array.isArray(gameState.party)) ? gameState.party : opts.party;
    refreshPartyFromSource(rawParty);

    var E = getE();
    if (E && E.startBattle) {
      E.startBattle(S.battleId, S.party, { broadcast: opts.broadcast !== false });
    }
    if (opts.openingLog) {
      addLogInternal(opts.openingLog, "system");
    } else if (S.enemy) {
      addLogInternal(S.enemy.name + " が あらわれた！", "system");
    }

    var snap = broadcastState("battle_start");
    var T = getT();
    if (opts.broadcast !== false && T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_start", { battleId: S.battleId, state: snap });
    }
    emit("battle_start", snap);
    return ok({ battleId: S.battleId, state: snap });
  }

  function setActiveTurn(actingIdx, opts) {
    if (!isHostAuth()) return fail("ターン更新はホストのみ可能です", "FORBIDDEN");
    if (!S.active) return fail("戦闘中ではありません");
    opts = opts || {};
    if (opts.party) refreshPartyFromSource(opts.party);
    if (opts.enemy) S.enemy = snapshotEnemy(opts.enemy);
    if (opts.round !== undefined) S.round = Math.max(1, Math.floor(Number(opts.round)));

    var idx = Number(actingIdx);
    if (!isFinite(idx) || idx < 0 || idx >= S.party.length) {
      return fail("行動インデックスが範囲外です");
    }
    var u = S.party[idx];
    var ctrl = resolveControllerForUnit(u);

    S.turnSeq++;
    S.phase = opts.phase || "command";
    S.actingIdx = idx;
    S.actingMpId = u.mpId;
    S.actingName = u.name;
    S.isMonsterTurn = u.kind === "monster";
    S.assignedControllerId = ctrl.assigned;
    S.controllerClientId = ctrl.effective;
    S.controllerName = findPlayerName(ctrl.effective);
    S.isTakeover = ctrl.fallback;
    S.takeoverReason = ctrl.reason;
    S.activeQuiz = null;
    S._hostQuizSecret = null;
    if (opts.log) addLogInternal(opts.log, "turn");

    armTurnTimer();
    var snap = broadcastState("turn_change");
    emit("turn_change", getTurnInfo());
    return ok({ turn: getTurnInfo(), state: snap });
  }

  function setPhase(phase, opts) {
    if (!isHostAuth()) return fail("フェーズ変更はホストのみ可能です", "FORBIDDEN");
    opts = opts || {};
    S.phase = String(phase || "animating");
    if (opts.enemy) S.enemy = snapshotEnemy(opts.enemy);
    if (opts.party) refreshPartyFromSource(opts.party);
    if (opts.log) addLogInternal(opts.log, opts.logKind || "info");
    if (S.phase !== "quiz") {
      S.activeQuiz = null;
      S._hostQuizSecret = null;
    }
    if (S.phase === "command" || S.phase === "quiz") armTurnTimer();
    else clearTurnTimer();
    var snap = broadcastState("phase_" + S.phase);
    return ok({ state: snap });
  }

  function syncSnapshot(patch) {
    if (!isHostAuth() || !S.active) return false;
    patch = patch || {};
    if (patch.enemy) S.enemy = snapshotEnemy(patch.enemy);
    if (patch.party) refreshPartyFromSource(patch.party);
    if (patch.round !== undefined) S.round = Math.max(1, Math.floor(Number(patch.round)));
    if (patch.phase) S.phase = String(patch.phase);
    if (patch.log) addLogInternal(patch.log, patch.logKind || "info");
    if (patch.actingIdx !== undefined && S.party[patch.actingIdx]) {
      S.actingIdx = patch.actingIdx;
      S.actingMpId = S.party[patch.actingIdx].mpId;
      S.actingName = S.party[patch.actingIdx].name;
      S.isMonsterTurn = S.party[patch.actingIdx].kind === "monster";
    }
    broadcastState(patch.reason || "sync");
    return true;
  }

  function pushLog(msg, kind) {
    if (!msg) return;
    addLogInternal(msg, kind || "info");
    if (isHostAuth() && S.active) {
      var T = getT();
      if (T && T.isHost && T.isHost()) {
        T.broadcast("mp_battle_log", { battleId: S.battleId, text: String(msg), kind: kind || "info", ts: now() });
      }
      emit("log", { text: String(msg), kind: kind || "info" });
    }
  }

  function broadcastFx(fx) {
    if (!isHostAuth() || !fx) return false;
    var payload = clean(Object.assign({ battleId: S.battleId, ts: now() }, fx));
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_fx", payload);
    }
    emit("fx", payload);
    return true;
  }

  /**
   * Re-evaluate active unit index & controller when party order or controller setting changes mid-battle.
   */
  function recalculateActiveController(reason) {
    if (!isHostAuth() || !S.active) return false;
    var P = getP();
    if (P && P.getBattleParticipants) {
      refreshPartyFromSource(P.getBattleParticipants());
      var E = getE();
      if (E && E.syncParticipants) E.syncParticipants(S.party, { broadcast: true });
    }
    if (!S.actingMpId) {
      broadcastState(reason || "party_change");
      return true;
    }
    var newIdx = findPartyIdxByMpId(S.actingMpId);
    if (newIdx !== -1) S.actingIdx = newIdx;
    var activeUnit = newIdx !== -1 ? S.party[newIdx] : null;
    var prevCtrl = S.controllerClientId;

    if (activeUnit) {
      var ctrl = resolveControllerForUnit(activeUnit);
      S.assignedControllerId = ctrl.assigned;
      // Do not overwrite manual timeout takeover unless this was an explicit controller change
      if (!S.isTakeover || reason === "set_controller" || reason === "cycle_controller" || reason === "set_mon_controller" || reason === "party_sync") {
        S.controllerClientId = ctrl.effective;
        S.controllerName = findPlayerName(ctrl.effective);
        S.isTakeover = ctrl.fallback;
        S.takeoverReason = ctrl.reason;
      }
      if (S.activeQuiz && S.activeQuiz.actingMpId === activeUnit.mpId) {
        S.activeQuiz.controllerClientId = S.controllerClientId;
        S.activeQuiz.controllerName = S.controllerName;
      }
    }

    if (prevCtrl !== S.controllerClientId && (S.phase === "command" || S.phase === "quiz")) {
      addLogInternal(
        S.actingName + " の操作担当が " + S.controllerName + " に切り替わりました",
        "controller"
      );
      armTurnTimer();
      emit("controller_changed", {
        actingMpId: S.actingMpId,
        actingName: S.actingName,
        prevControllerId: prevCtrl,
        controllerClientId: S.controllerClientId,
        controllerName: S.controllerName,
        reason: reason || "party_change"
      });
    }
    broadcastState(reason || "controller_recalc");
    return true;
  }

  function forceTakeoverTurn(targetClientId, reason) {
    if (!isHostAuth()) return fail("操作代行はホストのみ実行できます", "FORBIDDEN");
    if (!S.active) return fail("戦闘中ではありません");
    var cid = targetClientId || getHostClientId();
    var cname = findPlayerName(cid);
    var prev = S.controllerClientId;
    S.controllerClientId = cid;
    S.controllerName = cname;
    S.isTakeover = cid !== S.assignedControllerId;
    S.takeoverReason = reason || "ホストによる操作代行";
    if (S.activeQuiz) {
      S.activeQuiz.controllerClientId = cid;
      S.activeQuiz.controllerName = cname;
    }
    addLogInternal(S.takeoverReason + "（担当: " + cname + "）", "system");
    armTurnTimer();
    var snap = broadcastState("turn_takeover");
    emit("turn_takeover", {
      prevControllerId: prev,
      controllerClientId: cid,
      controllerName: cname,
      reason: S.takeoverReason
    });
    return ok({ controllerClientId: cid, state: snap });
  }

  // ---- Quiz start & host-side grading ----
  /**
   * Host calls this to broadcast a quiz to all devices (without revealing ansIdx).
   */
  function startQuiz(quizObj, opts) {
    if (!isHostAuth()) return fail("クイズ出題はホストのみ実行できます", "FORBIDDEN");
    if (!S.active) return fail("戦闘中ではありません");
    opts = opts || {};
    var choices = Array.isArray(quizObj && quizObj.choices) ? quizObj.choices.map(String) : [];
    if (choices.length < 2) return fail("選択肢が不足しています");

    var ansIdx = Math.floor(Number(quizObj.ansIdx !== undefined ? quizObj.ansIdx : quizObj.answerIndex));
    if (!isFinite(ansIdx) || ansIdx < 0 || ansIdx >= choices.length) ansIdx = 0;

    S._seqCounter++;
    var quizId = String(opts.quizId || ("q_" + S.turnSeq + "_" + S._seqCounter));
    var actingMpId = opts.actingMpId || S.actingMpId || "";
    var actingName = opts.actingName || S.actingName || "";
    var actingIsMon = opts.isMonsterTurn !== undefined ? !!opts.isMonsterTurn : S.isMonsterTurn;

    var publicQuiz = {
      quizId: quizId,
      battleId: S.battleId,
      turnSeq: S.turnSeq,
      actingMpId: actingMpId,
      actingName: actingName,
      isMonsterTurn: actingIsMon,
      controllerClientId: S.controllerClientId,
      controllerName: S.controllerName,
      subject: String(quizObj.subject || opts.subject || ""),
      tier: String(quizObj.tierLabel || quizObj.tier || opts.tier || ""),
      unitLabel: String(quizObj.unitLabel || quizObj.unit || ""),
      grade: String(quizObj.grade || ""),
      question: String(quizObj.question || quizObj.q || ""),
      choices: choices,
      canSwap: opts.canSwap !== false,
      swappedCount: Math.floor(Number(opts.swappedCount || 0)),
      startedAt: now()
    };

    S.phase = "quiz";
    S.activeQuiz = publicQuiz;
    S.lastQuizResult = null;
    S._hostQuizSecret = {
      quizId: quizId,
      ansIdx: ansIdx,
      explanation: String(quizObj.explanation || quizObj.exp || ""),
      weight: Math.max(1, Math.floor(Number(opts.weight || 1))),
      resolved: false,
      rawMeta: clean(opts.meta || null)
    };

    armTurnTimer();
    publicQuiz.deadlineAt = S.turnDeadlineAt;
    var snap = broadcastState("quiz_start");
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_quiz_start", clean(publicQuiz));
    }
    emit("quiz_start", clean(publicQuiz));
    return ok({ quizId: quizId, quiz: clean(publicQuiz), state: snap });
  }

  function processHostQuizAnswer(fromClientId, payload) {
    if (!S.active || S.phase !== "quiz" || !S.activeQuiz || !S._hostQuizSecret) {
      return fail("現在回答待ちのクイズはありません", "NO_QUIZ");
    }
    var pl = payload || {};
    var q = S.activeQuiz;
    var sec = S._hostQuizSecret;
    if (sec.resolved) return fail("このクイズはすでに回答済みです", "ALREADY_RESOLVED");
    if (pl.quizId && pl.quizId !== q.quizId) return fail("古いクイズへの回答です", "STALE_QUIZ");

    var isHostOverride = !!(pl.hostOverride && fromClientId === getHostClientId());
    if (fromClientId !== S.controllerClientId && !isHostOverride) {
      return fail("現在は " + S.controllerName + " の操作ターンです", "NOT_YOUR_TURN");
    }

    var choiceIdx = Math.floor(Number(pl.choiceIdx));
    if (!isFinite(choiceIdx) || choiceIdx < 0 || choiceIdx >= q.choices.length) {
      return fail("無効な選択肢です", "BAD_CHOICE");
    }

    sec.resolved = true;
    clearTurnTimer();
    var correct = choiceIdx === sec.ansIdx;
    var answererName = findPlayerName(fromClientId);

    // Record to SL.MP.Exp (default mode credits monster itself on monster turns)
    var expEv = null;
    var E = getE();
    if (E && E.recordQuizResult) {
      var actingUnit = null;
      var ai = findPartyIdxByMpId(q.actingMpId);
      if (ai !== -1) actingUnit = S.party[ai];
      expEv = E.recordQuizResult({
        actingMpId: q.actingMpId,
        actingUnit: actingUnit,
        answeredByClientId: fromClientId,
        correct: correct,
        weight: sec.weight,
        subject: q.subject,
        tier: q.tier,
        broadcast: true
      });
    }

    var result = {
      quizId: q.quizId,
      battleId: S.battleId,
      turnSeq: S.turnSeq,
      actingMpId: q.actingMpId,
      actingName: q.actingName,
      isMonsterTurn: q.isMonsterTurn,
      answeredByClientId: fromClientId,
      answeredByName: answererName,
      creditMpId: expEv ? expEv.creditMpId : q.actingMpId,
      choiceIdx: choiceIdx,
      ansIdx: sec.ansIdx,
      correct: correct,
      explanation: sec.explanation,
      subject: q.subject,
      tier: q.tier,
      ts: now()
    };

    S.lastQuizResult = clean(result);
    S.activeQuiz = null;
    S._hostQuizSecret = null;
    S.phase = "animating";

    var creditLabel = q.isMonsterTurn
      ? (q.actingName + "（操作: " + answererName + "）")
      : answererName;
    addLogInternal(
      creditLabel + " のクイズ：" + (correct ? "⭕ 正解！" : "❌ ざんねん…"),
      correct ? "quiz_ok" : "quiz_ng"
    );

    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_quiz_result", clean(result));
    }
    broadcastState("quiz_result");
    emit("quiz_result", clean(result));

    if (typeof S._hostHandlers.onQuizResolved === "function") {
      try {
        S._hostHandlers.onQuizResolved(clean(result), sec.rawMeta);
      } catch (e) {
        if (global.console && console.error) console.error("[MP.Battle] onQuizResolved", e);
      }
    }
    return ok({ result: clean(result) });
  }

  function processHostCommand(fromClientId, payload) {
    if (!S.active || S.phase !== "command") {
      return fail("現在はコマンド入力中ではありません", "WRONG_PHASE");
    }
    var pl = payload || {};
    if (pl.turnSeq !== undefined && Number(pl.turnSeq) !== S.turnSeq) {
      return fail("ターンがすでに進んでいます", "STALE_TURN");
    }
    if (S._cmdAcceptedSeq === S.turnSeq && !pl.allowRepeat) {
      return fail("このターンの行動はすでに受付済みです", "DUPLICATE_CMD");
    }
    var isHostOverride = !!(pl.hostOverride && fromClientId === getHostClientId());
    if (fromClientId !== S.controllerClientId && !isHostOverride) {
      return fail("現在は " + S.controllerName + " の操作ターンです", "NOT_YOUR_TURN");
    }

    var act = String(pl.act || "").trim();
    if (!act) return fail("コマンドが指定されていません", "BAD_CMD");

    // Lock this turn sequence against double submits (unless menu step keeps phase open)
    if (!pl.keepTurnOpen) {
      S._cmdAcceptedSeq = S.turnSeq;
      clearTurnTimer();
    }

    var cmdObj = clean({
      battleId: S.battleId,
      turnSeq: S.turnSeq,
      actingIdx: S.actingIdx,
      actingMpId: S.actingMpId,
      actingName: S.actingName,
      isMonsterTurn: S.isMonsterTurn,
      fromClientId: fromClientId,
      fromName: findPlayerName(fromClientId),
      act: act,
      data: pl.data || null,
      ts: now()
    });

    emit("command_accepted", cmdObj);
    if (typeof S._hostHandlers.onCommand === "function") {
      try {
        var ret = S._hostHandlers.onCommand(cmdObj);
        if (ret && ret.reopenTurn) {
          S._cmdAcceptedSeq = -1;
          armTurnTimer();
        }
      } catch (e) {
        S._cmdAcceptedSeq = -1;
        if (global.console && console.error) console.error("[MP.Battle] onCommand", e);
        return fail("コマンド実行中にエラーが発生しました");
      }
    }
    return ok({ command: cmdObj });
  }

  function processHostQuizSwap(fromClientId, payload) {
    if (!S.active || S.phase !== "quiz" || !S.activeQuiz) {
      return fail("クイズ中ではありません", "NO_QUIZ");
    }
    var pl = payload || {};
    var isHostOverride = !!(pl.hostOverride && fromClientId === getHostClientId());
    if (fromClientId !== S.controllerClientId && !isHostOverride) {
      return fail("操作担当プレイヤーのみ問題を入れ替えできます", "NOT_YOUR_TURN");
    }
    if (typeof S._hostHandlers.onQuizSwap === "function") {
      try {
        S._hostHandlers.onQuizSwap(clean({
          quizId: S.activeQuiz.quizId,
          fromClientId: fromClientId,
          opts: pl.opts || null
        }));
        return ok({ swapped: true });
      } catch (e) {
        if (global.console && console.error) console.error("[MP.Battle] onQuizSwap", e);
        return fail("問題入替に失敗しました");
      }
    }
    return fail("問題入替ハンドラが未登録です", "NO_HANDLER");
  }

  /**
   * Victory helper: distributes totalExp to active battle participants only (wagon=0)
   * according to quiz correct ratio (with monster answers credited to the monster).
   */
  function finalizeVictory(totalExp, gameState, opts) {
    if (!isHostAuth()) return fail("勝利処理はホストのみ実行できます", "FORBIDDEN");
    opts = opts || {};
    clearTurnTimer();
    var E = getE();
    var expResult = null;
    if (E && E.finalizeAndDistribute) {
      expResult = E.finalizeAndDistribute(totalExp, gameState, opts);
    }
    if (gameState && Array.isArray(gameState.party)) {
      refreshPartyFromSource(gameState.party);
    }
    if (S.enemy) S.enemy.hp = 0;
    var summaryText = (E && E.formatSummaryText && expResult) ? E.formatSummaryText(expResult) : "";
    if (summaryText) addLogInternal(summaryText, "victory");

    return endBattle("victory", {
      totalExp: totalExp,
      gold: Math.max(0, Math.floor(Number(opts.gold || (S.enemy && S.enemy.gold) || 0))),
      expResult: expResult,
      summaryText: summaryText,
      recruited: opts.recruited || null
    });
  }

  function endBattle(result, summary) {
    if (!isHostAuth()) return fail("戦闘終了はホストのみ実行できます", "FORBIDDEN");
    clearTurnTimer();
    var resCode = String(result || "victory");
    S.phase = resCode;
    S.activeQuiz = null;
    S._hostQuizSecret = null;
    var payload = clean({
      battleId: S.battleId,
      result: resCode,
      summary: summary || {},
      party: S.party,
      enemy: S.enemy,
      ts: now()
    });
    S.lastEndSummary = payload;
    S.active = false;

    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_battle_end", payload);
    }
    broadcastState("battle_end_" + resCode);
    emit("battle_end", payload);
    return ok(payload);
  }

  function resetLocal(reason) {
    clearTurnTimer();
    S.active = false;
    S.battleId = null;
    S.phase = "idle";
    S.actingIdx = -1;
    S.actingMpId = null;
    S.actingName = "";
    S.isMonsterTurn = false;
    S.assignedControllerId = null;
    S.controllerClientId = null;
    S.controllerName = "";
    S.isTakeover = false;
    S.takeoverReason = "";
    S.turnDeadlineAt = 0;
    S.enemy = null;
    S.party = [];
    S.activeQuiz = null;
    S._hostQuizSecret = null;
    S._cmdAcceptedSeq = -1;
    emit("state", { reason: reason || "reset", state: getSnapshot() });
  }

  // ---- Client / unified action submission APIs ----
  function canLocalAct() {
    if (!S.active) return false;
    if (S.phase !== "command" && S.phase !== "quiz") return false;
    return S.controllerClientId === getLocalClientId();
  }

  function getTurnInfo() {
    var localId = getLocalClientId();
    var remMs = S.turnDeadlineAt > 0 ? Math.max(0, S.turnDeadlineAt - now()) : 0;
    return {
      active: S.active,
      battleId: S.battleId,
      phase: S.phase,
      round: S.round,
      turnSeq: S.turnSeq,
      actingIdx: S.actingIdx,
      actingMpId: S.actingMpId,
      actingName: S.actingName,
      isMonsterTurn: S.isMonsterTurn,
      assignedControllerId: S.assignedControllerId,
      controllerClientId: S.controllerClientId,
      controllerName: S.controllerName,
      isTakeover: S.isTakeover,
      takeoverReason: S.takeoverReason,
      canLocalAct: canLocalAct(),
      isLocalHost: isHostAuth(),
      localClientId: localId,
      remainingSec: Math.ceil(remMs / 1000)
    };
  }

  function submitCommand(act, data, opts) {
    opts = opts || {};
    var payload = {
      battleId: S.battleId,
      turnSeq: S.turnSeq,
      act: act,
      data: data || null,
      keepTurnOpen: !!opts.keepTurnOpen,
      allowRepeat: !!opts.allowRepeat,
      hostOverride: !!opts.hostOverride
    };
    if (isGuestMode()) {
      if (!canLocalAct()) {
        return fail("現在は " + (S.controllerName || "他のプレイヤー") + " の操作ターンです", "NOT_YOUR_TURN");
      }
      var T = getT();
      T.sendToHost("mp_battle_cmd", payload);
      return ok({ pending: true });
    }
    return processHostCommand(getLocalClientId(), payload);
  }

  function submitQuizAnswer(choiceIdx, opts) {
    opts = opts || {};
    var qid = opts.quizId || (S.activeQuiz && S.activeQuiz.quizId) || null;
    var payload = {
      battleId: S.battleId,
      quizId: qid,
      choiceIdx: choiceIdx,
      hostOverride: !!opts.hostOverride
    };
    if (isGuestMode()) {
      if (!canLocalAct() || S.phase !== "quiz") {
        return fail("現在は " + (S.controllerName || "他のプレイヤー") + " の回答ターンです", "NOT_YOUR_TURN");
      }
      var T = getT();
      T.sendToHost("mp_battle_quiz_answer", payload);
      return ok({ pending: true });
    }
    return processHostQuizAnswer(getLocalClientId(), payload);
  }

  function requestQuizSwap(opts) {
    var payload = {
      battleId: S.battleId,
      quizId: S.activeQuiz ? S.activeQuiz.quizId : null,
      opts: opts || null
    };
    if (isGuestMode()) {
      if (!canLocalAct() || S.phase !== "quiz") {
        return fail("操作担当プレイヤーのみ問題を入れ替えできます", "NOT_YOUR_TURN");
      }
      var T = getT();
      T.sendToHost("mp_battle_quiz_swap", payload);
      return ok({ pending: true });
    }
    return processHostQuizSwap(getLocalClientId(), payload);
  }

  function requestSync() {
    var T = getT();
    if (T && T.isGuest && T.isGuest()) {
      return T.sendToHost("mp_battle_sync_req", { version: S.version });
    }
    if (T && T.isHost && T.isHost() && S.active) {
      T.broadcast("mp_battle_state", getSnapshot());
      return true;
    }
    return false;
  }

  function applyGuestSnapshot(snap, reason) {
    if (!snap || typeof snap !== "object") return false;
    var ver = Number(snap.version);
    if (isFinite(ver) && snap.battleId === S.battleId && ver < S.version && reason !== "force") {
      return false;
    }
    var prevTurnSeq = S.turnSeq;
    var prevCtrl = S.controllerClientId;
    var wasActive = S.active;

    S.active = !!snap.active;
    S.battleId = snap.battleId || null;
    S.version = isFinite(ver) ? ver : S.version + 1;
    S.phase = String(snap.phase || "idle");
    S.round = Math.max(1, Math.floor(Number(snap.round || 1)));
    S.turnSeq = Math.floor(Number(snap.turnSeq || 0));
    S.actingIdx = Number(snap.actingIdx !== undefined ? snap.actingIdx : -1);
    S.actingMpId = snap.actingMpId || null;
    S.actingName = String(snap.actingName || "");
    S.isMonsterTurn = !!snap.isMonsterTurn;
    S.assignedControllerId = snap.assignedControllerId || null;
    S.controllerClientId = snap.controllerClientId || null;
    S.controllerName = String(snap.controllerName || "");
    S.isTakeover = !!snap.isTakeover;
    S.takeoverReason = String(snap.takeoverReason || "");
    S.turnStartedAt = Number(snap.turnStartedAt || 0);
    S.turnDeadlineAt = Number(snap.turnDeadlineAt || 0);
    S.enemy = snap.enemy ? clean(snap.enemy) : null;
    S.party = Array.isArray(snap.party) ? clean(snap.party) : [];
    S.logs = Array.isArray(snap.logs) ? clean(snap.logs) : [];
    S.lastLog = String(snap.lastLog || "");
    S.activeQuiz = snap.activeQuiz ? clean(snap.activeQuiz) : null;
    S.lastQuizResult = snap.lastQuizResult ? clean(snap.lastQuizResult) : null;
    S.timeoutEnabled = snap.timeoutEnabled !== false;

    emit("state", { reason: reason || "host_sync", state: getSnapshot() });
    if (!wasActive && S.active) emit("battle_start", getSnapshot());
    if (S.active && S.turnSeq !== prevTurnSeq) emit("turn_change", getTurnInfo());
    if (S.active && prevCtrl !== S.controllerClientId) {
      emit("controller_changed", {
        actingMpId: S.actingMpId,
        actingName: S.actingName,
        prevControllerId: prevCtrl,
        controllerClientId: S.controllerClientId,
        controllerName: S.controllerName,
        reason: reason || "host_sync"
      });
    }
    return true;
  }

  function registerHostHandlers(handlers) {
    if (!handlers || typeof handlers !== "object") return;
    ["onCommand", "onQuizResolved", "onQuizSwap", "onTimeout"].forEach(function (k) {
      if (typeof handlers[k] === "function") S._hostHandlers[k] = handlers[k];
      else if (handlers[k] === null) delete S._hostHandlers[k];
    });
  }

  function setConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (cfg.timeoutEnabled !== undefined) S.timeoutEnabled = !!cfg.timeoutEnabled;
    if (cfg.cmdTimeoutMs !== undefined) {
      var cm = Number(cfg.cmdTimeoutMs);
      if (isFinite(cm) && cm >= 5000) S.cmdTimeoutMs = Math.floor(cm);
    }
    if (cfg.quizTimeoutMs !== undefined) {
      var qm = Number(cfg.quizTimeoutMs);
      if (isFinite(qm) && qm >= 10000) S.quizTimeoutMs = Math.floor(qm);
    }
  }

  // ---- Bind Transport & Party ----
  function bindTransport() {
    var T = getT();
    if (!T || S.boundTransport) return;
    S.boundTransport = true;

    T.on("message", function (pkt) {
      if (!pkt || typeof pkt.type !== "string") return;
      var t = pkt.type;
      var pl = pkt.payload;

      if (T.isGuest && T.isGuest()) {
        if (t === "mp_battle_state") {
          applyGuestSnapshot(pl, "host_sync");
        } else if (t === "mp_battle_start" && pl && pl.state) {
          applyGuestSnapshot(pl.state, "force");
        } else if (t === "mp_battle_quiz_start" && pl) {
          S.phase = "quiz";
          S.activeQuiz = clean(pl);
          S.lastQuizResult = null;
          emit("quiz_start", clean(pl));
        } else if (t === "mp_battle_quiz_result" && pl) {
          S.lastQuizResult = clean(pl);
          S.activeQuiz = null;
          emit("quiz_result", clean(pl));
        } else if (t === "mp_battle_fx" && pl) {
          emit("fx", clean(pl));
        } else if (t === "mp_battle_log" && pl && pl.text) {
          addLogInternal(pl.text, pl.kind);
          emit("log", clean(pl));
        } else if (t === "mp_battle_end" && pl) {
          S.active = false;
          S.phase = String(pl.result || "victory");
          S.activeQuiz = null;
          S.lastEndSummary = clean(pl);
          emit("battle_end", clean(pl));
        } else if (t === "mp_battle_err" && pl) {
          emit("error", clean(pl));
        }
        return;
      }

      if (!T.isHost || !T.isHost()) return;
      var res;
      if (t === "mp_battle_sync_req") {
        T.sendToClient(pkt.from, "mp_battle_state", getSnapshot());
        var E = getE();
        if (E && E.getState && S.active) {
          T.sendToClient(pkt.from, "mp_exp_state", E.getState());
        }
      } else if (t === "mp_battle_cmd") {
        res = processHostCommand(pkt.from, pl);
        if (!res.ok) T.sendToClient(pkt.from, "mp_battle_err", { code: res.code, error: res.error });
      } else if (t === "mp_battle_quiz_answer") {
        res = processHostQuizAnswer(pkt.from, pl);
        if (!res.ok) T.sendToClient(pkt.from, "mp_battle_err", { code: res.code, error: res.error });
      } else if (t === "mp_battle_quiz_swap") {
        res = processHostQuizSwap(pkt.from, pl);
        if (!res.ok) T.sendToClient(pkt.from, "mp_battle_err", { code: res.code, error: res.error });
      }
    });

    T.on("status", function (ev) {
      if (!ev) return;
      if (ev.status === "connected" && ev.role === "guest") {
        requestSync();
      } else if (ev.status === "idle" || ev.status === "disconnected") {
        resetLocal("session_ended");
      }
    });
  }

  function bindParty() {
    var P = getP();
    if (!P || S.boundParty) return;
    S.boundParty = true;
    P.on("change", function (ev) {
      if (!S.active || !isHostAuth()) return;
      var r = (ev && ev.reason) || "party_change";
      if (r === "battle_exp" || r === "stats_sync") return;
      recalculateActiveController(r);
    });
  }

  bindTransport();
  bindParty();

  MP.Battle = {
    DEFAULT_CMD_TIMEOUT_MS: DEFAULT_CMD_TIMEOUT_MS,
    DEFAULT_QUIZ_TIMEOUT_MS: DEFAULT_QUIZ_TIMEOUT_MS,
    bindTransport: bindTransport,
    bindParty: bindParty,
    on: on,
    off: off,
    setConfig: setConfig,
    registerHostHandlers: registerHostHandlers,
    // State queries
    isActive: function () { return !!S.active; },
    getState: getSnapshot,
    getTurnInfo: getTurnInfo,
    canLocalAct: canLocalAct,
    getActiveQuiz: function () { return clean(S.activeQuiz); },
    getLastQuizResult: function () { return clean(S.lastQuizResult); },
    getLastEndSummary: function () { return clean(S.lastEndSummary); },
    // Host orchestration
    beginBattle: beginBattle,
    setActiveTurn: setActiveTurn,
    setPhase: setPhase,
    syncSnapshot: syncSnapshot,
    pushLog: pushLog,
    broadcastFx: broadcastFx,
    recalculateActiveController: recalculateActiveController,
    forceTakeoverTurn: forceTakeoverTurn,
    startQuiz: startQuiz,
    finalizeVictory: finalizeVictory,
    endBattle: endBattle,
    resetLocal: resetLocal,
    // Unified player actions
    submitCommand: submitCommand,
    submitQuizAnswer: submitQuizAnswer,
    requestQuizSwap: requestQuizSwap,
    requestSync: requestSync,
    // Internal test hooks
    _processHostCommand: processHostCommand,
    _processHostQuizAnswer: processHostQuizAnswer
  };
})(window);
