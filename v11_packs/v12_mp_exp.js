/* Star Lineage Online Multiplayer EXP Distributor v1.0
 * - Distributes total battle EXP strictly to active battle participants (wagon/standby = 0)
 * - Ratio based on each participant's correct quiz count in the battle
 * - Default monster quiz attribution: "monster" (credits the monster itself & shares EXP to it)
 * - Remainder allocation: Largest Remainder Method (sum always equals totalExp)
 * - Fallback when total correct count is 0: equal split among active participants
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var DEFAULT_ATTRIBUTION = "monster"; // "monster" | "controller"

  function clean(val) {
    if (val === undefined) return null;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return null; }
  }

  function toNonNegInt(v) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return 0;
    return Math.floor(n);
  }

  function getT() {
    return MP.Transport || null;
  }

  function getP() {
    return MP.Party || null;
  }

  function resolveUnitId(u, fallbackIdx) {
    if (!u) return "unknown:" + (fallbackIdx || 0);
    if (typeof u === "string") return u;
    if (u.mpId) return String(u.mpId);
    if (u._mpId) return String(u._mpId);
    if (u.ownerId && (u.kind === "player" || u._mpKind === "player")) {
      return "player:" + String(u.ownerId);
    }
    return "unit:" + String(u.name || "member") + ":" + (fallbackIdx !== undefined ? fallbackIdx : 0);
  }

  function isMonsterUnit(u) {
    if (!u || typeof u !== "object") return false;
    return u.kind === "monster" || u._mpKind === "monster" || u.isMonster === true;
  }

  function makeParticipantEntry(u, idx) {
    var id = resolveUnitId(u, idx);
    var isMon = isMonsterUnit(u);
    return {
      mpId: id,
      name: String((u && u.name) || (isMon ? "モンスター" : "プレイヤー")).slice(0, 14),
      kind: isMon ? "monster" : "player",
      ownerId: String((u && (u.ownerId || u._mpOwnerId)) || ""),
      order: idx,
      alive: !u || Number(u.hp === undefined ? 1 : u.hp) > 0,
      lvBefore: Math.max(1, Math.floor(Number((u && u.lv) || 1)))
    };
  }

  var S = {
    attributionMode: DEFAULT_ATTRIBUTION,
    excludeDead: false,
    activeBattleId: null,
    startedAt: 0,
    participants: [],     // normalized battle-slot roster
    records: {},          // { [mpId]: { correct, wrong, attempts, assistedBy: { [clientId]: count } } }
    playerAnswers: {},    // { [clientId]: { ownCorrect, monsterCorrect, totalCorrect, attempts } }
    log: [],              // recent quiz events for debugging/UI
    lastResult: null,
    listeners: {},
    transportBound: false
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

  function emit(ev, payload) {
    var arr = S.listeners[ev];
    if (!arr || !arr.length) return;
    var copy = arr.slice();
    for (var i = 0; i < copy.length; i++) {
      try { copy[i](payload); } catch (e) {
        if (global.console && console.error) console.error("[MP.Exp]", ev, e);
      }
    }
  }

  function ensureRecord(mpId) {
    if (!S.records[mpId]) {
      S.records[mpId] = { correct: 0, wrong: 0, attempts: 0, assistedBy: {} };
    }
    return S.records[mpId];
  }

  function ensurePlayerStat(clientId) {
    var cid = String(clientId || "unknown");
    if (!S.playerAnswers[cid]) {
      S.playerAnswers[cid] = { ownCorrect: 0, monsterCorrect: 0, totalCorrect: 0, attempts: 0 };
    }
    return S.playerAnswers[cid];
  }

  function setAttributionMode(mode) {
    S.attributionMode = mode === "controller" ? "controller" : "monster";
    emit("config", { attributionMode: S.attributionMode, excludeDead: S.excludeDead });
    return S.attributionMode;
  }

  function setExcludeDead(flag) {
    S.excludeDead = !!flag;
    emit("config", { attributionMode: S.attributionMode, excludeDead: S.excludeDead });
    return S.excludeDead;
  }

  function normalizeRoster(list) {
    var src = Array.isArray(list) ? list : null;
    if (!src) {
      var P = getP();
      src = (P && P.getBattleParticipants) ? P.getBattleParticipants() : [];
    }
    var out = [];
    var seen = {};
    for (var i = 0; i < src.length; i++) {
      var u = src[i];
      if (!u) continue;
      var entry = makeParticipantEntry(u, out.length);
      if (seen[entry.mpId]) continue;
      seen[entry.mpId] = true;
      out.push(entry);
    }
    return out;
  }

  function getStateSnapshot() {
    return clean({
      battleId: S.activeBattleId,
      startedAt: S.startedAt,
      attributionMode: S.attributionMode,
      excludeDead: S.excludeDead,
      participants: S.participants,
      records: S.records,
      playerAnswers: S.playerAnswers
    });
  }

  function broadcastState() {
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_exp_state", getStateSnapshot());
    }
  }

  /**
   * Initialize quiz tracking for a new battle.
   */
  function startBattle(battleId, participants, opts) {
    opts = opts || {};
    S.activeBattleId = String(battleId || ("b_" + Date.now().toString(36)));
    S.startedAt = Date.now();
    S.participants = normalizeRoster(participants);
    S.records = {};
    S.playerAnswers = {};
    S.log = [];
    for (var i = 0; i < S.participants.length; i++) {
      ensureRecord(S.participants[i].mpId);
    }
    if (opts.broadcast !== false) broadcastState();
    var snap = getStateSnapshot();
    emit("battle_start", snap);
    return snap;
  }

  /**
   * Update active battle roster (e.g., if order changed or member swapped/fainted).
   */
  function syncParticipants(participants, opts) {
    opts = opts || {};
    S.participants = normalizeRoster(participants);
    for (var i = 0; i < S.participants.length; i++) {
      ensureRecord(S.participants[i].mpId);
    }
    if (opts.broadcast) broadcastState();
    emit("change", getStateSnapshot());
    return clean(S.participants);
  }

  function resetBattle() {
    S.activeBattleId = null;
    S.startedAt = 0;
    S.participants = [];
    S.records = {};
    S.playerAnswers = {};
    S.log = [];
    emit("reset", {});
  }

  function findParticipant(mpId) {
    for (var i = 0; i < S.participants.length; i++) {
      if (S.participants[i].mpId === mpId) return S.participants[i];
    }
    return null;
  }

  /**
   * Record one quiz result during battle.
   * params:
   *  - actingMpId / actingUnit: the unit taking the turn (player or monster)
   *  - answeredByClientId: the human clientId who actually answered the quiz
   *  - correct: boolean
   *  - weight: optional integer >= 1 (default 1)
   *  - subject / tier: optional metadata for UI/history
   */
  function recordQuizResult(params) {
    params = params || {};
    var actingUnit = params.actingUnit || null;
    var actingMpId = params.actingMpId ? String(params.actingMpId) : resolveUnitId(actingUnit, 0);
    var pEntry = findParticipant(actingMpId);
    var isMon = actingUnit
      ? isMonsterUnit(actingUnit)
      : (pEntry ? pEntry.kind === "monster" : actingMpId.indexOf("mon:") === 0);

    var answeredBy = params.answeredByClientId
      ? String(params.answeredByClientId)
      : (pEntry && pEntry.kind === "player" ? pEntry.ownerId : "");

    var creditMpId = actingMpId;
    var mode = params.attributionMode || S.attributionMode || DEFAULT_ATTRIBUTION;
    if (isMon && mode === "controller" && answeredBy) {
      var controllerPlayerId = "player:" + answeredBy;
      if (findParticipant(controllerPlayerId)) {
        creditMpId = controllerPlayerId;
      }
    }

    var isCorrect = !!params.correct;
    var weight = Math.max(1, Math.floor(Number(params.weight || 1)));
    var rec = ensureRecord(creditMpId);
    rec.attempts += 1;
    if (isCorrect) {
      rec.correct += weight;
      if (isMon && answeredBy) {
        rec.assistedBy[answeredBy] = (rec.assistedBy[answeredBy] || 0) + weight;
      }
    } else {
      rec.wrong += 1;
    }

    if (answeredBy) {
      var ps = ensurePlayerStat(answeredBy);
      ps.attempts += 1;
      if (isCorrect) {
        ps.totalCorrect += weight;
        if (isMon) ps.monsterCorrect += weight;
        else ps.ownCorrect += weight;
      }
    }

    var ev = {
      ts: Date.now(),
      battleId: S.activeBattleId,
      actingMpId: actingMpId,
      creditMpId: creditMpId,
      isMonsterAction: isMon,
      answeredByClientId: answeredBy || null,
      correct: isCorrect,
      weight: weight,
      subject: params.subject ? String(params.subject) : null,
      tier: params.tier ? String(params.tier) : null
    };
    S.log.push(ev);
    if (S.log.length > 200) S.log.shift();

    if (params.broadcast !== false) broadcastState();
    emit("quiz_recorded", { event: clean(ev), state: getStateSnapshot() });
    return clean(ev);
  }

  /**
   * Pure calculation: Largest Remainder Method (Hamilton).
   * Strictly limits allocation to `activeUnits` (battle participants only).
   * Standby/wagon units receive 0 and are excluded from the denominator.
   */
  function computeDistribution(totalExp, activeUnits, opts) {
    opts = opts || {};
    var E = toNonNegInt(totalExp);
    var roster = normalizeRoster(activeUnits !== undefined ? activeUnits : S.participants);
    var recMap = opts.records || S.records || {};
    var excludeDead = opts.excludeDead !== undefined ? !!opts.excludeDead : S.excludeDead;
    var standbyUnits = Array.isArray(opts.standbyUnits) ? opts.standbyUnits : [];

    var eligible = [];
    var ineligible = [];
    var i, entry, rec, c;

    for (i = 0; i < roster.length; i++) {
      entry = roster[i];
      rec = recMap[entry.mpId] || { correct: 0, wrong: 0, attempts: 0, assistedBy: {} };
      if (excludeDead && !entry.alive) {
        ineligible.push({
          entry: entry,
          rec: rec,
          reason: "fainted"
        });
      } else {
        eligible.push({
          entry: entry,
          rec: rec,
          correct: toNonNegInt(rec.correct)
        });
      }
    }

    // If everyone marked dead under excludeDead, fall back to all battle participants
    if (eligible.length === 0 && ineligible.length > 0) {
      for (i = 0; i < ineligible.length; i++) {
        eligible.push({
          entry: ineligible[i].entry,
          rec: ineligible[i].rec,
          correct: toNonNegInt(ineligible[i].rec.correct)
        });
      }
      ineligible = [];
    }

    var totalCorrect = 0;
    for (i = 0; i < eligible.length; i++) totalCorrect += eligible[i].correct;

    var method = "ratio";
    var shares = [];

    if (eligible.length === 0 || E === 0) {
      method = E === 0 ? "zero_exp" : "no_participants";
      for (i = 0; i < eligible.length; i++) {
        shares.push({ idx: i, floor: 0, rem: 0, final: 0, ratio: 0 });
      }
    } else if (totalCorrect === 0) {
      // No correct quizzes -> equal split among active battle participants
      method = "equal_fallback";
      var base = Math.floor(E / eligible.length);
      var left = E - base * eligible.length;
      for (i = 0; i < eligible.length; i++) {
        var extra = i < left ? 1 : 0;
        shares.push({
          idx: i,
          floor: base,
          rem: extra,
          final: base + extra,
          ratio: 1 / eligible.length
        });
      }
    } else {
      // Proportional allocation via Largest Remainder Method
      var sumFloor = 0;
      for (i = 0; i < eligible.length; i++) {
        c = eligible[i].correct;
        var numer = E * c;
        var fl = Math.floor(numer / totalCorrect);
        var remNumer = numer - fl * totalCorrect; // exact integer remainder (avoids float drift)
        sumFloor += fl;
        shares.push({
          idx: i,
          floor: fl,
          remNumer: remNumer,
          final: fl,
          ratio: c / totalCorrect
        });
      }
      var remainder = E - sumFloor;
      if (remainder > 0) {
        var ranked = shares.slice().sort(function (a, b) {
          if (b.remNumer !== a.remNumer) return b.remNumer - a.remNumer;
          var cb = eligible[b.idx].correct;
          var ca = eligible[a.idx].correct;
          if (cb !== ca) return cb - ca;
          return eligible[a.idx].entry.order - eligible[b.idx].entry.order;
        });
        for (i = 0; i < remainder; i++) {
          ranked[i].final += 1;
        }
      }
    }

    var rows = [];
    var byId = {};
    var sumDistributed = 0;

    for (i = 0; i < eligible.length; i++) {
      var el = eligible[i];
      var sh = shares[i];
      var pct = Math.round(sh.ratio * 1000) / 10;
      var row = {
        mpId: el.entry.mpId,
        name: el.entry.name,
        kind: el.entry.kind,
        ownerId: el.entry.ownerId,
        order: el.entry.order,
        inBattle: true,
        eligible: true,
        alive: el.entry.alive,
        correct: el.correct,
        wrong: toNonNegInt(el.rec.wrong),
        attempts: toNonNegInt(el.rec.attempts),
        assistedBy: clean(el.rec.assistedBy || {}),
        ratio: sh.ratio,
        percent: pct,
        exp: sh.final,
        lvBefore: el.entry.lvBefore,
        lvAfter: el.entry.lvBefore,
        levelUps: 0
      };
      rows.push(row);
      byId[row.mpId] = row;
      sumDistributed += row.exp;
    }

    for (i = 0; i < ineligible.length; i++) {
      var inel = ineligible[i];
      var iRow = {
        mpId: inel.entry.mpId,
        name: inel.entry.name,
        kind: inel.entry.kind,
        ownerId: inel.entry.ownerId,
        order: inel.entry.order,
        inBattle: true,
        eligible: false,
        reason: inel.reason,
        alive: inel.entry.alive,
        correct: toNonNegInt(inel.rec.correct),
        wrong: toNonNegInt(inel.rec.wrong),
        attempts: toNonNegInt(inel.rec.attempts),
        assistedBy: clean(inel.rec.assistedBy || {}),
        ratio: 0,
        percent: 0,
        exp: 0,
        lvBefore: inel.entry.lvBefore,
        lvAfter: inel.entry.lvBefore,
        levelUps: 0
      };
      rows.push(iRow);
      byId[iRow.mpId] = iRow;
    }

    rows.sort(function (a, b) { return a.order - b.order; });

    var standbyRows = [];
    for (i = 0; i < standbyUnits.length; i++) {
      var su = standbyUnits[i];
      if (!su) continue;
      var sid = resolveUnitId(su, 100 + i);
      if (byId[sid]) continue;
      var sEntry = makeParticipantEntry(su, 100 + i);
      standbyRows.push({
        mpId: sEntry.mpId,
        name: sEntry.name,
        kind: sEntry.kind,
        ownerId: sEntry.ownerId,
        inBattle: false,
        eligible: false,
        reason: "standby",
        exp: 0
      });
    }

    return {
      battleId: opts.battleId || S.activeBattleId,
      ts: Date.now(),
      attributionMode: opts.attributionMode || S.attributionMode,
      method: method,
      totalExp: E,
      distributedExp: sumDistributed,
      totalCorrect: totalCorrect,
      participantCount: roster.length,
      eligibleCount: eligible.length,
      rows: rows,
      standby: standbyRows,
      byId: byId,
      playerAnswers: clean(opts.playerAnswers || S.playerAnswers || {})
    };
  }

  /**
   * Apply computed EXP shares to battle party unit objects ONLY (never touches wagon).
   */
  function applyDistribution(partyUnits, distResult, opts) {
    opts = opts || {};
    if (!Array.isArray(partyUnits) || !distResult || !distResult.byId) return distResult;
    var levelUpFn = typeof opts.levelUpFn === "function"
      ? opts.levelUpFn
      : (typeof global.levelUpUnit === "function" ? global.levelUpUnit : null);

    var levelUpLogs = [];
    for (var i = 0; i < partyUnits.length; i++) {
      var u = partyUnits[i];
      if (!u) continue;
      var id = resolveUnitId(u, i);
      var row = distResult.byId[id];
      if (!row || !row.inBattle) continue;

      var beforeLv = Math.max(1, Math.floor(Number(u.lv || 1)));
      row.lvBefore = beforeLv;

      if (row.exp > 0) {
        u.exp = toNonNegInt(u.exp) + row.exp;
        if (levelUpFn) {
          var guard = 0;
          while (guard < 30) {
            guard++;
            var prevLv = Number(u.lv || 1);
            var prevExp = Number(u.exp || 0);
            var nextNeed = Number(u.nextExp);
            if (isFinite(nextNeed) && nextNeed > 0 && prevExp < nextNeed) break;
            try {
              var ret = levelUpFn(u);
              var curLv = Number(u.lv || 1);
              if (curLv <= prevLv && ret !== true) break;
            } catch (e) {
              if (global.console && console.error) console.error("[MP.Exp] levelUpFn error:", e);
              break;
            }
          }
        }
      }

      var afterLv = Math.max(beforeLv, Math.floor(Number(u.lv || beforeLv)));
      row.lvAfter = afterLv;
      row.levelUps = afterLv - beforeLv;
      if (row.levelUps > 0) {
        levelUpLogs.push(row.name + "は Lv." + afterLv + " に上がった！");
      }
    }
    distResult.levelUpLogs = levelUpLogs;
    return distResult;
  }

  /**
   * End-to-end host helper: compute, apply to battle party (never wagon),
   * sync stats to MP.Party, and broadcast result summary to all clients.
   */
  function finalizeAndDistribute(totalExp, gameState, opts) {
    opts = opts || {};
    var partyArr = (gameState && Array.isArray(gameState.party)) ? gameState.party : [];
    var wagonArr = (gameState && Array.isArray(gameState.wagon)) ? gameState.wagon : [];
    var res = computeDistribution(totalExp, partyArr, Object.assign({
      standbyUnits: wagonArr
    }, opts));

    if (opts.apply !== false) {
      applyDistribution(partyArr, res, opts);
      var P = getP();
      if (P && P.syncStatsFromGameState && gameState && opts.syncParty !== false) {
        P.syncStatsFromGameState(gameState, {
          reason: "battle_exp",
          broadcast: opts.broadcast !== false
        });
      }
    }

    S.lastResult = clean(res);
    if (opts.broadcast !== false) {
      var T = getT();
      if (T && T.isHost && T.isHost()) {
        T.broadcast("mp_exp_result", S.lastResult);
      }
    }
    emit("distributed", clean(res));
    return res;
  }

  function formatSummaryText(res) {
    if (!res) return "";
    var head = "総EXP " + res.totalExp + " を分配";
    if (res.method === "equal_fallback") {
      head += "（正解0問のため戦闘参加者で均等割）";
    } else if (res.method === "ratio") {
      head += "（総正解 " + res.totalCorrect + " 問の比率）";
    }
    var parts = [];
    var rows = res.rows || [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var tag = r.kind === "monster" ? "[魔]" : "";
      var line = tag + r.name + ": +" + r.exp + "EXP";
      if (res.method === "ratio") {
        line += "(" + r.correct + "問/" + r.percent + "%)";
      }
      if (r.levelUps > 0) line += " ★Lv" + r.lvAfter;
      parts.push(line);
    }
    var text = head + " — " + parts.join(" / ");
    if (res.standby && res.standby.length > 0) {
      text += "（待機" + res.standby.length + "体は0EXP）";
    }
    return text;
  }

  function getProgressList() {
    var total = 0;
    var i;
    for (i = 0; i < S.participants.length; i++) {
      var r0 = S.records[S.participants[i].mpId];
      total += r0 ? toNonNegInt(r0.correct) : 0;
    }
    var out = [];
    for (i = 0; i < S.participants.length; i++) {
      var p = S.participants[i];
      var r = S.records[p.mpId] || { correct: 0, wrong: 0, attempts: 0, assistedBy: {} };
      var c = toNonNegInt(r.correct);
      var pct = total > 0
        ? Math.round((c / total) * 1000) / 10
        : (S.participants.length > 0 ? Math.round((1000 / S.participants.length)) / 10 : 0);
      out.push({
        mpId: p.mpId,
        name: p.name,
        kind: p.kind,
        ownerId: p.ownerId,
        correct: c,
        wrong: toNonNegInt(r.wrong),
        attempts: toNonNegInt(r.attempts),
        assistedBy: clean(r.assistedBy || {}),
        estimatedPercent: pct
      });
    }
    return {
      battleId: S.activeBattleId,
      totalCorrect: total,
      attributionMode: S.attributionMode,
      items: out
    };
  }

  function bindTransport() {
    var T = getT();
    if (!T || S.transportBound) return;
    S.transportBound = true;

    T.on("message", function (pkt) {
      if (!pkt || typeof pkt.type !== "string") return;
      if (T.isGuest && T.isGuest()) {
        if (pkt.type === "mp_exp_state" && pkt.payload) {
          var st = clean(pkt.payload);
          S.activeBattleId = st.battleId || null;
          S.startedAt = st.startedAt || 0;
          S.attributionMode = st.attributionMode === "controller" ? "controller" : "monster";
          S.excludeDead = !!st.excludeDead;
          S.participants = Array.isArray(st.participants) ? st.participants : [];
          S.records = (st.records && typeof st.records === "object") ? st.records : {};
          S.playerAnswers = (st.playerAnswers && typeof st.playerAnswers === "object") ? st.playerAnswers : {};
          emit("change", getStateSnapshot());
        } else if (pkt.type === "mp_exp_result" && pkt.payload) {
          S.lastResult = clean(pkt.payload);
          emit("distributed", clean(S.lastResult));
        }
      }
    });
  }

  bindTransport();

  MP.Exp = {
    DEFAULT_ATTRIBUTION: DEFAULT_ATTRIBUTION,
    bindTransport: bindTransport,
    on: on,
    off: off,
    setAttributionMode: setAttributionMode,
    getAttributionMode: function () { return S.attributionMode; },
    setExcludeDead: setExcludeDead,
    startBattle: startBattle,
    syncParticipants: syncParticipants,
    resetBattle: resetBattle,
    recordQuizResult: recordQuizResult,
    computeDistribution: computeDistribution,
    applyDistribution: applyDistribution,
    finalizeAndDistribute: finalizeAndDistribute,
    formatSummaryText: formatSummaryText,
    getProgressList: getProgressList,
    getState: getStateSnapshot,
    getLastResult: function () { return clean(S.lastResult); },
    getLog: function () { return clean(S.log); }
  };
})(window);
