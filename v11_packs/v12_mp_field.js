/* Star Lineage Online Multiplayer Field Synchronizer v1.0
 * - Multi-device field sync (up to 6 players): mapId, x, y, dir, step, status
 * - Throttled transmission for mobile/4G efficiency + smooth render interpolation
 * - Free exploration & party_lead follow modes + warp/summon helpers
 * - Shared encounter request relay with double-trigger cooldown protection
 * - Quick emote speech bubbles + retro pixel avatar Canvas renderer
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var SEND_INTERVAL_MS = 110;
  var ENCOUNTER_COOLDOWN_MS = 2500;
  var EMOTE_DURATION_MS = 3800;
  var STALE_AWAY_MS = 20000;
  var MAX_EMOTE_LEN = 24;
  var WARP_REQ_TIMEOUT_MS = 30000;

  var QUICK_EMOTES = [
    "よろしく！",
    "ここ来て！",
    "じゅんびOK！",
    "ナイス！",
    "かいふくして！",
    "つぎ行こう！",
    "ちょっとまって"
  ];

  // Distinct high-contrast colors for up to 6 players
  var PLAYER_COLORS = [
    { body: "#38bdf8", trim: "#0284c7", hair: "#1e293b", badge: "#0ea5e9" }, // sky
    { body: "#4ade80", trim: "#16a34a", hair: "#3f2a1d", badge: "#22c55e" }, // emerald
    { body: "#fb923c", trim: "#ea580c", hair: "#431407", badge: "#f97316" }, // orange
    { body: "#f472b6", trim: "#db2777", hair: "#4a044e", badge: "#ec4899" }, // pink
    { body: "#c084fc", trim: "#9333ea", hair: "#2e1065", badge: "#a855f7" }, // purple
    { body: "#facc15", trim: "#ca8a04", hair: "#422006", badge: "#eab308" }  // yellow
  ];

  function now() { return Date.now(); }

  function clean(val) {
    if (val === undefined) return null;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return null; }
  }

  function ok(extra) {
    return Object.assign({ ok: true }, extra || {});
  }

  function fail(msg, code) {
    return { ok: false, code: code || "ERR", error: String(msg || "フィールド同期エラー") };
  }

  function getT() { return MP.Transport || null; }
  function getP() { return MP.Party || null; }
  function getB() { return MP.Battle || null; }

  function getLocalClientId() {
    var T = getT();
    if (T && T.getState) return T.getState().clientId || "local";
    return "local";
  }

  function getLocalPlayerName() {
    var T = getT();
    if (T && T.getState) return T.getState().playerName || "ゆうしゃ";
    return "ゆうしゃ";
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

  function normDir(d) {
    var s = String(d || "down").toLowerCase();
    if (s === "up" || s === "u" || s === "n" || s === "0") return "up";
    if (s === "right" || s === "r" || s === "e" || s === "1") return "right";
    if (s === "left" || s === "l" || s === "w" || s === "3") return "left";
    return "down";
  }

  function normCoord(v, fallback) {
    var n = Number(v);
    if (!isFinite(n)) return fallback !== undefined ? fallback : 0;
    return Math.round(n * 100) / 100;
  }

  function normMapId(m) {
    if (m === undefined || m === null) return "";
    return String(m).slice(0, 48);
  }

  function colorIndexForClient(cid) {
    var P = getP();
    if (P && P.getControllerSummary) {
      var sum = P.getControllerSummary();
      var cands = (sum && sum.candidates) || [];
      for (var i = 0; i < cands.length; i++) {
        if (cands[i].clientId === cid) return i % PLAYER_COLORS.length;
      }
    }
    var T = getT();
    if (T && T.getPeers) {
      var peers = T.getPeers();
      for (var j = 0; j < peers.length; j++) {
        if (peers[j].clientId === cid) return j % PLAYER_COLORS.length;
      }
    }
    var h = 0;
    var str = String(cid || "");
    for (var k = 0; k < str.length; k++) h = ((h << 5) - h + str.charCodeAt(k)) | 0;
    return Math.abs(h) % PLAYER_COLORS.length;
  }

  function getPeerMeta(cid) {
    var T = getT();
    if (T && T.getPeers) {
      var peers = T.getPeers();
      for (var i = 0; i < peers.length; i++) {
        if (peers[i].clientId === cid) return peers[i];
      }
    }
    return null;
  }

  function getLeaderClientId() {
    var P = getP();
    if (P && P.getControllerSummary) {
      var sum = P.getControllerSummary();
      if (sum && sum.firstInOrderClientId) return sum.firstInOrderClientId;
    }
    return getHostClientId();
  }

  var S = {
    version: 0,
    followMode: "free",             // "free" | "party_lead"
    guestCanTriggerEncounter: true,
    syncMapOnHostWarp: true,
    positions: {},                  // { [clientId]: entry }
    renderPos: {},                  // { [clientId]: { x, y, mapId, updatedAt } }
    emotes: {},                     // { [clientId]: { text, ts, expiresAt } }
    local: {
      mapId: "",
      x: 0,
      y: 0,
      dir: "down",
      step: 0,
      moving: false,
      lv: 1,
      role: "hero",
      updatedAt: 0
    },
    lastSentAt: 0,
    lastSentSig: "",
    pendingTimer: null,
    lastEncounterAt: 0,
    encounterLocked: false,
    warpSeq: 0,
    pendingWarp: null,
    lastSummon: null,
    _hostHandlers: {},
    listeners: {},
    boundTransport: false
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
        if (global.console && console.error) console.error("[MP.Field]", ev, e);
      }
    }
  }

  function upsertPosition(cid, data) {
    if (!cid || !data || typeof data !== "object") return null;
    var prev = S.positions[cid];
    var peer = getPeerMeta(cid);
    var mapId = data.mapId !== undefined ? normMapId(data.mapId) : (prev ? prev.mapId : "");
    var x = normCoord(data.x, prev ? prev.x : 0);
    var y = normCoord(data.y, prev ? prev.y : 0);
    var dir = data.dir !== undefined ? normDir(data.dir) : (prev ? prev.dir : "down");
    var step = Math.floor(Number(data.step !== undefined ? data.step : (prev ? prev.step : 0))) & 7;
    var moving = data.moving !== undefined ? !!data.moving : !!(prev && (prev.x !== x || prev.y !== y));
    var name = String(
      data.name || (peer && peer.name) || (prev && prev.name) || "プレイヤー"
    ).slice(0, 12);
    var status = String(
      data.status || (peer && peer.status) || (prev && prev.status) || "online"
    );
    var lv = Math.max(1, Math.floor(Number(data.lv || (prev && prev.lv) || 1)));
    var role = String(data.role || (prev && prev.role) || "hero").slice(0, 16);
    var ts = now();

    var entry = {
      clientId: cid,
      name: name,
      mapId: mapId,
      x: x,
      y: y,
      dir: dir,
      step: step,
      moving: moving,
      lv: lv,
      role: role,
      status: status,
      colorIdx: colorIndexForClient(cid),
      ts: ts
    };
    S.positions[cid] = entry;

    var rp = S.renderPos[cid];
    var bigJump = !rp || rp.mapId !== mapId || (Math.abs(rp.x - x) + Math.abs(rp.y - y) > 4.5);
    if (bigJump) {
      S.renderPos[cid] = { x: x, y: y, mapId: mapId, updatedAt: ts };
    }
    return entry;
  }

  function removePosition(cid) {
    if (!cid) return;
    delete S.positions[cid];
    delete S.renderPos[cid];
    delete S.emotes[cid];
  }

  function buildFullSnapshot() {
    return clean({
      version: S.version,
      followMode: S.followMode,
      guestCanTriggerEncounter: S.guestCanTriggerEncounter,
      syncMapOnHostWarp: S.syncMapOnHostWarp,
      positions: S.positions,
      emotes: pruneEmotes()
    });
  }

  function pruneEmotes() {
    var ts = now();
    var out = {};
    var ids = Object.keys(S.emotes);
    for (var i = 0; i < ids.length; i++) {
      var cid = ids[i];
      var e = S.emotes[cid];
      if (e && e.expiresAt > ts) out[cid] = e;
      else delete S.emotes[cid];
    }
    return out;
  }

  function transmitLocalNow(entry) {
    var T = getT();
    if (!T || !T.isOnline || !T.isOnline()) return false;
    var pkt = {
      clientId: entry.clientId,
      name: entry.name,
      mapId: entry.mapId,
      x: entry.x,
      y: entry.y,
      dir: entry.dir,
      step: entry.step,
      moving: entry.moving,
      lv: entry.lv,
      role: entry.role
    };
    S.lastSentAt = now();
    S.lastSentSig = pkt.mapId + "|" + pkt.x + "|" + pkt.y + "|" + pkt.dir + "|" + pkt.step;
    if (T.isHost()) {
      T.broadcast("mp_field_pos", pkt);
    } else {
      T.sendToHost("mp_field_pos", pkt);
    }
    return true;
  }

  /**
   * Called by the game loop or movement hook whenever the local player moves / changes map.
   */
  function updateLocalPosition(pos, opts) {
    if (!pos || typeof pos !== "object") return false;
    opts = opts || {};
    var cid = getLocalClientId();
    var prevMap = S.local.mapId;
    var prevX = S.local.x;
    var prevY = S.local.y;

    var mapId = pos.mapId !== undefined ? normMapId(pos.mapId) : prevMap;
    var x = normCoord(pos.x, prevX);
    var y = normCoord(pos.y, prevY);
    var dir = pos.dir !== undefined ? normDir(pos.dir) : S.local.dir;
    var step = pos.step !== undefined ? (Math.floor(Number(pos.step)) & 7) : S.local.step;
    var moving = pos.moving !== undefined ? !!pos.moving : (x !== prevX || y !== prevY);
    var lv = pos.lv !== undefined ? Math.max(1, Math.floor(Number(pos.lv))) : S.local.lv;
    var role = pos.role !== undefined ? String(pos.role).slice(0, 16) : S.local.role;
    var name = pos.name ? String(pos.name).slice(0, 12) : getLocalPlayerName();

    S.local.mapId = mapId;
    S.local.x = x;
    S.local.y = y;
    S.local.dir = dir;
    S.local.step = step;
    S.local.moving = moving;
    S.local.lv = lv;
    S.local.role = role;
    S.local.updatedAt = now();

    var entry = upsertPosition(cid, {
      name: name,
      mapId: mapId,
      x: x,
      y: y,
      dir: dir,
      step: step,
      moving: moving,
      lv: lv,
      role: role,
      status: "online"
    });

    if (!isOnline()) return false;

    var mapChanged = !!(prevMap && mapId && prevMap !== mapId);
    var bigJump = Math.abs(x - prevX) + Math.abs(y - prevY) > 4;
    var sig = mapId + "|" + x + "|" + y + "|" + dir + "|" + step;
    if (!opts.force && !mapChanged && !bigJump && sig === S.lastSentSig) return false;

    var elapsed = now() - S.lastSentAt;
    if (opts.force || mapChanged || bigJump || elapsed >= SEND_INTERVAL_MS) {
      if (S.pendingTimer) { clearTimeout(S.pendingTimer); S.pendingTimer = null; }
      transmitLocalNow(entry);
      if (mapChanged && isHostAuth() && (S.followMode === "party_lead" || (S.syncMapOnHostWarp && opts.isWarp))) {
        broadcastMapWarp(mapId, x, y, dir, opts.reason || "host_map_change", { force: !!opts.force });
      }
      return true;
    }

    if (!S.pendingTimer) {
      var wait = Math.max(20, SEND_INTERVAL_MS - elapsed);
      S.pendingTimer = setTimeout(function () {
        S.pendingTimer = null;
        var cur = S.positions[getLocalClientId()];
        if (cur && isOnline()) transmitLocalNow(cur);
      }, wait);
    }
    return false;
  }

  function isAuthorizedSummoner(cid) {
    if (!cid) return false;
    return cid === getHostClientId() || cid === getLeaderClientId();
  }

  function canLocalSummon() {
    if (!isOnline()) return true;
    return isHostAuth() || getLocalClientId() === getLeaderClientId();
  }

  function nextWarpRequestId() {
    S.warpSeq = (S.warpSeq || 0) + 1;
    return "warp_" + now().toString(36) + "_" + S.warpSeq + "_" + getLocalClientId().slice(-4);
  }

  function buildWarpPayload(opts) {
    opts = opts || {};
    var ts = Number(opts.ts) || now();
    var fromCid = String(opts.fromClientId || getLocalClientId());
    return {
      requestId: String(opts.requestId || nextWarpRequestId()),
      kind: String(opts.kind || "summon"),
      mapId: normMapId(opts.mapId),
      x: normCoord(opts.x, 0),
      y: normCoord(opts.y, 0),
      dir: normDir(opts.dir || "down"),
      fromClientId: fromCid,
      fromName: String(opts.fromName || getLocalPlayerName()).slice(0, 12),
      fromIsLeader: fromCid === getLeaderClientId(),
      fromIsHost: fromCid === getHostClientId(),
      reason: String(opts.reason || "summon"),
      force: !!opts.force,
      isLocalPrompt: !!opts.isLocalPrompt,
      ts: ts,
      expiresAt: ts + WARP_REQ_TIMEOUT_MS
    };
  }

  function initLastSummon(payload) {
    S.lastSummon = {
      requestId: payload.requestId,
      mapId: payload.mapId,
      x: payload.x,
      y: payload.y,
      dir: payload.dir,
      reason: payload.reason,
      force: !!payload.force,
      fromClientId: payload.fromClientId,
      fromName: payload.fromName,
      ts: payload.ts,
      replies: {}
    };
  }

  function recordWarpReply(reply) {
    if (!reply || !reply.requestId || !reply.fromClientId) return;
    if (!S.lastSummon || S.lastSummon.requestId !== reply.requestId) return;
    S.lastSummon.replies[reply.fromClientId] = {
      clientId: reply.fromClientId,
      name: reply.fromName,
      status: reply.status,
      reason: reply.reason || "",
      ts: reply.ts || now()
    };
  }

  function sendWarpReply(req, status, reason) {
    if (!req || req.isLocalPrompt) return;
    var localId = getLocalClientId();
    if (!req.fromClientId || req.fromClientId === localId) return;
    var T = getT();
    if (!T || !T.isOnline || !T.isOnline()) return;
    var reply = {
      requestId: req.requestId,
      status: String(status || "declined"),
      reason: String(reason || "").slice(0, 40),
      fromClientId: localId,
      fromName: getLocalPlayerName(),
      callerClientId: req.fromClientId,
      ts: now()
    };
    if (T.isHost && T.isHost()) {
      T.sendToClient(req.fromClientId, "mp_field_warp_reply", reply);
    } else if (T.sendToHost) {
      T.sendToHost("mp_field_warp_reply", reply);
    }
  }

  function receiveWarpDirective(pl) {
    if (!pl || !pl.mapId) return false;
    var localId = getLocalClientId();
    if (pl.fromClientId && pl.fromClientId === localId) return false;
    var req = buildWarpPayload({
      requestId: pl.requestId,
      kind: pl.kind || "summon",
      mapId: pl.mapId,
      x: pl.x,
      y: pl.y,
      dir: pl.dir,
      fromClientId: pl.fromClientId || getHostClientId(),
      fromName: pl.fromName || "リーダー",
      reason: pl.reason || "summon_all",
      force: !!pl.force,
      isLocalPrompt: false,
      ts: now()
    });
    if (req.force) {
      S.pendingWarp = null;
      sendWarpReply(req, "forced", "");
      var forcedObj = clean(Object.assign({}, req, { accepted: true, force: true }));
      emit("warp_forced", forcedObj);
      emit("warp", forcedObj);
      return true;
    }
    S.pendingWarp = req;
    emit("warp_request", clean(req));
    return true;
  }

  function getPendingWarp() {
    if (!S.pendingWarp) return null;
    if (S.pendingWarp.expiresAt && now() > S.pendingWarp.expiresAt) {
      S.pendingWarp = null;
      return null;
    }
    return clean(S.pendingWarp);
  }

  function clearPendingWarp() {
    S.pendingWarp = null;
    emit("warp_responded", { status: "cleared" });
  }

  function respondToWarp(accept, opts) {
    opts = opts || {};
    var req = getPendingWarp();
    if (!req) return fail("応答待ちのワープ要求はありません", "NO_PENDING_WARP");
    if (opts.requestId && req.requestId !== opts.requestId) {
      return fail("古いワープ要求です", "STALE_WARP");
    }
    S.pendingWarp = null;
    if (accept) {
      sendWarpReply(req, "accepted", "");
      var acceptedObj = clean(Object.assign({}, req, { accepted: true }));
      emit("warp_responded", { requestId: req.requestId, status: "accepted", request: acceptedObj });
      emit("warp", acceptedObj);
      return ok({ accepted: true, declined: false, warp: acceptedObj });
    }
    var reason = opts.reason ? String(opts.reason).slice(0, 40) : "";
    sendWarpReply(req, "declined", reason);
    emit("warp_responded", { requestId: req.requestId, status: "declined", reason: reason, request: clean(req) });
    return ok({ accepted: false, declined: true, reason: reason, warp: clean(req) });
  }

  function acceptPendingWarp(requestId) {
    return respondToWarp(true, { requestId: requestId });
  }

  function declinePendingWarp(requestId, reason) {
    return respondToWarp(false, { requestId: requestId, reason: reason });
  }

  function getLastSummonStatus() {
    return clean(S.lastSummon);
  }

  /**
   * Broadcast a warp directive to all guests (rejectable by default; set opts.force=true to force).
   */
  function broadcastMapWarp(mapId, x, y, dir, reason, opts) {
    if (!isHostAuth()) return fail("全員ワープはホストのみ実行できます", "FORBIDDEN");
    var o = (typeof reason === "object" && reason !== null)
      ? reason
      : Object.assign({ reason: reason || "summon" }, opts || {});
    var payload = buildWarpPayload({
      requestId: o.requestId,
      kind: o.kind || "summon",
      mapId: mapId,
      x: x,
      y: y,
      dir: dir,
      fromClientId: getLocalClientId(),
      fromName: getLocalPlayerName(),
      reason: o.reason || "summon",
      force: !!o.force,
      isLocalPrompt: false
    });
    initLastSummon(payload);
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_field_warp", payload);
    }
    emit("warp_sent", clean(payload));
    return ok(clean(payload));
  }

  /**
   * Summon all members to caller's current position.
   * Allowed for Host OR Party Leader (first human player in battle order).
   * Pass { force: true } to force everyone to warp without declining.
   */
  function summonAllToMe(reasonOrOpts, maybeOpts) {
    if (!canLocalSummon()) {
      return fail("集合呼び出しはホストまたはリーダーのみ可能です", "FORBIDDEN");
    }
    var opts = (typeof reasonOrOpts === "object" && reasonOrOpts !== null)
      ? reasonOrOpts
      : Object.assign({ reason: reasonOrOpts || "summon_all" }, maybeOpts || {});
    var me = S.positions[getLocalClientId()] || S.local;
    if (!me || !me.mapId) return fail("現在マップ情報がありません");
    if (isHostAuth()) {
      return broadcastMapWarp(me.mapId, me.x, me.y, me.dir, opts.reason || "summon_all", {
        force: !!opts.force,
        kind: "summon"
      });
    }
    // Guest leader relays summon request via host
    var payload = buildWarpPayload({
      kind: "summon",
      mapId: me.mapId,
      x: me.x,
      y: me.y,
      dir: me.dir,
      fromClientId: getLocalClientId(),
      fromName: getLocalPlayerName(),
      reason: opts.reason || "summon_all",
      force: !!opts.force,
      isLocalPrompt: false
    });
    initLastSummon(payload);
    var T = getT();
    if (T && T.sendToHost) {
      T.sendToHost("mp_field_summon_req", payload);
    }
    emit("warp_sent", clean(payload));
    return ok(Object.assign({ pending: true }, clean(payload)));
  }

  /**
   * Warp to the party leader. Prompts confirmation (rejectable) unless { confirmed: true } or { force: true }.
   */
  function warpToLeader(opts) {
    opts = opts || {};
    var leaderId = getLeaderClientId();
    var target = S.positions[leaderId] || S.positions[getHostClientId()];
    if (!target || !target.mapId) return fail("リーダーの位置がまだ取得できていません");
    var payload = buildWarpPayload({
      kind: "warp_to_leader",
      mapId: target.mapId,
      x: target.x,
      y: target.y,
      dir: target.dir,
      fromClientId: target.clientId,
      fromName: target.name,
      reason: "warp_to_leader",
      force: !!(opts.force || opts.confirmed),
      isLocalPrompt: true
    });
    if (opts.confirmed || opts.force) {
      var immediate = clean(Object.assign({}, payload, { accepted: true }));
      emit("warp", immediate);
      return ok(Object.assign({ accepted: true, pending: false }, immediate));
    }
    S.pendingWarp = payload;
    emit("warp_request", clean(payload));
    return ok(Object.assign({ pending: true, needsConfirm: true }, clean(payload)));
  }

  /**
   * Warp to a specific player. Prompts confirmation (rejectable) unless { confirmed: true } or { force: true }.
   */
  function warpToPlayer(targetClientId, opts) {
    opts = opts || {};
    var target = S.positions[targetClientId];
    if (!target || !target.mapId) return fail("対象プレイヤーの位置が見つかりません");
    var payload = buildWarpPayload({
      kind: "warp_to_player",
      mapId: target.mapId,
      x: target.x,
      y: target.y,
      dir: target.dir,
      fromClientId: target.clientId,
      fromName: target.name,
      reason: "warp_to_player",
      force: !!(opts.force || opts.confirmed),
      isLocalPrompt: true
    });
    if (opts.confirmed || opts.force) {
      var immediate = clean(Object.assign({}, payload, { accepted: true }));
      emit("warp", immediate);
      return ok(Object.assign({ accepted: true, pending: false }, immediate));
    }
    S.pendingWarp = payload;
    emit("warp_request", clean(payload));
    return ok(Object.assign({ pending: true, needsConfirm: true }, clean(payload)));
  }

  function setConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return getConfig();
    if (isGuestMode()) return fail("フィールド設定はホストのみ変更できます", "FORBIDDEN");
    if (cfg.followMode === "free" || cfg.followMode === "party_lead") {
      S.followMode = cfg.followMode;
    }
    if (cfg.guestCanTriggerEncounter !== undefined) {
      S.guestCanTriggerEncounter = !!cfg.guestCanTriggerEncounter;
    }
    if (cfg.syncMapOnHostWarp !== undefined) {
      S.syncMapOnHostWarp = !!cfg.syncMapOnHostWarp;
    }
    S.version++;
    var c = getConfig();
    var T = getT();
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_field_config", c);
    }
    emit("config", c);
    return ok(c);
  }

  function getConfig() {
    return {
      version: S.version,
      followMode: S.followMode,
      guestCanTriggerEncounter: S.guestCanTriggerEncounter,
      syncMapOnHostWarp: S.syncMapOnHostWarp
    };
  }

  // ---- Shared encounter relay ----
  function handleHostEncounterReq(fromCid, payload) {
    var B = getB();
    if (B && B.isActive && B.isActive()) {
      return fail("すでに戦闘中です", "IN_BATTLE");
    }
    var hostId = getHostClientId();
    if (fromCid !== hostId && !S.guestCanTriggerEncounter) {
      return fail("現在はホストの遭遇のみ戦闘開始されます", "ENCOUNTER_DISABLED");
    }
    var ts = now();
    if (S.encounterLocked || (ts - S.lastEncounterAt < ENCOUNTER_COOLDOWN_MS)) {
      return fail("遭遇クールダウン中です", "COOLDOWN");
    }
    S.lastEncounterAt = ts;
    S.encounterLocked = true;
    setTimeout(function () { S.encounterLocked = false; }, ENCOUNTER_COOLDOWN_MS);

    var pPos = S.positions[fromCid];
    var req = clean({
      fromClientId: fromCid,
      fromName: (pPos && pPos.name) || (payload && payload.fromName) || "プレイヤー",
      mapId: (payload && payload.mapId) || (pPos && pPos.mapId) || S.local.mapId,
      x: payload && payload.x !== undefined ? normCoord(payload.x) : (pPos ? pPos.x : S.local.x),
      y: payload && payload.y !== undefined ? normCoord(payload.y) : (pPos ? pPos.y : S.local.y),
      enemyHint: (payload && payload.enemyHint) || null,
      isBoss: !!(payload && payload.isBoss),
      ts: ts
    });

    emit("encounter_request", req);
    if (typeof S._hostHandlers.onEncounterRequest === "function") {
      try { S._hostHandlers.onEncounterRequest(req); } catch (e) {
        if (global.console && console.error) console.error("[MP.Field] onEncounterRequest", e);
      }
    }
    return ok({ request: req });
  }

  function requestEncounter(enemyHint, opts) {
    opts = opts || {};
    var payload = {
      mapId: opts.mapId || S.local.mapId,
      x: opts.x !== undefined ? opts.x : S.local.x,
      y: opts.y !== undefined ? opts.y : S.local.y,
      fromName: getLocalPlayerName(),
      enemyHint: clean(enemyHint || null),
      isBoss: !!opts.isBoss
    };
    if (isGuestMode()) {
      if (!S.guestCanTriggerEncounter) {
        return fail("現在はホストの遭遇のみ戦闘開始されます", "ENCOUNTER_DISABLED");
      }
      var T = getT();
      T.sendToHost("mp_field_encounter_req", payload);
      return ok({ pending: true });
    }
    return handleHostEncounterReq(getLocalClientId(), payload);
  }

  function clearEncounterLock() {
    S.encounterLocked = false;
    S.lastEncounterAt = 0;
  }

  // ---- Emotes / short field bubbles ----
  function setEmoteLocal(cid, text, ts) {
    var t = String(text || "").trim().slice(0, MAX_EMOTE_LEN);
    if (!t) return null;
    var stamp = ts || now();
    var item = {
      clientId: cid,
      text: t,
      ts: stamp,
      expiresAt: stamp + EMOTE_DURATION_MS
    };
    S.emotes[cid] = item;
    var p = S.positions[cid];
    emit("emote", Object.assign({ name: (p && p.name) || "プレイヤー" }, clean(item)));
    return item;
  }

  function sendEmote(text) {
    var t = String(text || "").trim().slice(0, MAX_EMOTE_LEN);
    if (!t) return fail("メッセージが空です");
    var cid = getLocalClientId();
    var item = setEmoteLocal(cid, t, now());
    var T = getT();
    if (T && T.isOnline && T.isOnline()) {
      var pkt = { clientId: cid, text: t, ts: item.ts };
      if (T.isHost()) T.broadcast("mp_field_emote", pkt);
      else T.sendToHost("mp_field_emote", pkt);
    }
    return ok({ emote: clean(item) });
  }

  // ---- Interpolation & Queries ----
  function stepInterpolation(alpha) {
    var a = Number(alpha);
    if (!isFinite(a) || a <= 0) a = 0.28;
    if (a > 1) a = 1;
    var ts = now();
    var ids = Object.keys(S.positions);
    for (var i = 0; i < ids.length; i++) {
      var cid = ids[i];
      var target = S.positions[cid];
      var rp = S.renderPos[cid];
      if (!rp || rp.mapId !== target.mapId) {
        S.renderPos[cid] = { x: target.x, y: target.y, mapId: target.mapId, updatedAt: ts };
        continue;
      }
      var dx = target.x - rp.x;
      var dy = target.y - rp.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.015) {
        rp.x = target.x;
        rp.y = target.y;
      } else {
        rp.x += dx * a;
        rp.y += dy * a;
      }
      rp.updatedAt = ts;
    }
  }

  function getAllPlayers() {
    var ts = now();
    var localId = getLocalClientId();
    var hostId = getHostClientId();
    var P = getP();
    var ctrlId = (P && P.getEffectiveMonsterController)
      ? P.getEffectiveMonsterController(null, { requireOnline: true })
      : hostId;
    var emotes = pruneEmotes();
    var list = [];
    var ids = Object.keys(S.positions);
    for (var i = 0; i < ids.length; i++) {
      var cid = ids[i];
      var p = S.positions[cid];
      var rp = S.renderPos[cid] || p;
      var isAway = p.status !== "online" || (cid !== localId && (ts - p.ts > STALE_AWAY_MS));
      list.push({
        clientId: cid,
        name: p.name,
        mapId: p.mapId,
        x: p.x,
        y: p.y,
        renderX: rp.x,
        renderY: rp.y,
        dir: p.dir,
        step: p.step,
        moving: p.moving && !isAway,
        lv: p.lv,
        role: p.role,
        status: isAway ? "away" : "online",
        isLocal: cid === localId,
        isHost: cid === hostId,
        isMonsterController: cid === ctrlId,
        colorIdx: colorIndexForClient(cid),
        color: PLAYER_COLORS[colorIndexForClient(cid)],
        emote: emotes[cid] ? emotes[cid].text : null
      });
    }
    list.sort(function (a, b) {
      if (a.renderY !== b.renderY) return a.renderY - b.renderY;
      return a.clientId.localeCompare(b.clientId);
    });
    return list;
  }

  function getSameMapRemotes(mapId) {
    var targetMap = mapId !== undefined ? normMapId(mapId) : S.local.mapId;
    var all = getAllPlayers();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      if (all[i].isLocal) continue;
      if (targetMap && all[i].mapId !== targetMap) continue;
      out.push(all[i]);
    }
    return out;
  }

  // ---- Canvas renderer for remote players ----
  function fillRoundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawDefaultAvatar(ctx, px, py, size, player) {
    var col = player.color || PLAYER_COLORS[0];
    var bob = player.moving ? ((player.step % 2) === 0 ? -Math.max(1, size * 0.06) : 0) : 0;
    var cx = px + size * 0.5;
    var s = size / 16;

    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(cx, py + size * 0.88, size * 0.32, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    var y0 = py + bob;
    // Legs
    var legShift = player.moving ? ((player.step % 2) === 0 ? s : -s) : 0;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(px + 4.5 * s, y0 + 11.5 * s + (legShift > 0 ? -0.5 * s : 0), 2.5 * s, 3 * s);
    ctx.fillRect(px + 9 * s, y0 + 11.5 * s + (legShift < 0 ? -0.5 * s : 0), 2.5 * s, 3 * s);

    // Body / tunic
    ctx.fillStyle = col.trim;
    ctx.fillRect(px + 3 * s, y0 + 7 * s, 10 * s, 5 * s);
    ctx.fillStyle = col.body;
    ctx.fillRect(px + 4 * s, y0 + 7 * s, 8 * s, 4.5 * s);

    // Head
    ctx.fillStyle = "#fde6c4";
    ctx.fillRect(px + 4 * s, y0 + 2.2 * s, 8 * s, 5.2 * s);

    // Hair / cap
    ctx.fillStyle = col.hair;
    ctx.fillRect(px + 3.5 * s, y0 + 1.2 * s, 9 * s, 2.2 * s);
    ctx.fillStyle = col.body;
    ctx.fillRect(px + 4 * s, y0 + 0.8 * s, 8 * s, 1.4 * s);

    // Eyes based on facing direction
    ctx.fillStyle = "#0f172a";
    if (player.dir === "down") {
      ctx.fillRect(px + 5.3 * s, y0 + 4.5 * s, 1.3 * s, 1.5 * s);
      ctx.fillRect(px + 9.4 * s, y0 + 4.5 * s, 1.3 * s, 1.5 * s);
    } else if (player.dir === "left") {
      ctx.fillRect(px + 4.6 * s, y0 + 4.5 * s, 1.3 * s, 1.5 * s);
    } else if (player.dir === "right") {
      ctx.fillRect(px + 10.1 * s, y0 + 4.5 * s, 1.3 * s, 1.5 * s);
    } else {
      // Facing up -> back of hair
      ctx.fillStyle = col.hair;
      ctx.fillRect(px + 4 * s, y0 + 2.8 * s, 8 * s, 3.8 * s);
    }

    // Small host crown or monster-controller star
    if (player.isHost) {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(px + 5.5 * s, y0 - 0.8 * s, 5 * s, 1.3 * s);
      ctx.fillRect(px + 5.5 * s, y0 - 1.6 * s, 1.2 * s, 1 * s);
      ctx.fillRect(px + 7.4 * s, y0 - 1.8 * s, 1.2 * s, 1.2 * s);
      ctx.fillRect(px + 9.3 * s, y0 - 1.6 * s, 1.2 * s, 1 * s);
    }
  }

  /**
   * Draw all remote players on the same map onto the field 2D canvas.
   * opts:
   *  - mapId: current map id
   *  - tileSize: tile size in pixels (default 32)
   *  - camX / camY: camera top-left in pixels (or pass camTileX / camTileY)
   *  - offsetX / offsetY: optional canvas pixel offset
   *  - showLocalEmote: if true, also draws speech bubble for local player
   *  - spriteDrawer: optional fn(ctx, px, py, tileSize, player)
   *  - interpAlpha: smoothing factor (default 0.3)
   */
  function drawRemotePlayers(ctx, opts) {
    if (!ctx || !isOnline()) return 0;
    opts = opts || {};
    stepInterpolation(opts.interpAlpha !== undefined ? opts.interpAlpha : 0.3);

    var tile = Math.max(8, Number(opts.tileSize || 32));
    var camPxX = opts.camX !== undefined ? Number(opts.camX) : (Number(opts.camTileX || 0) * tile);
    var camPxY = opts.camY !== undefined ? Number(opts.camY) : (Number(opts.camTileY || 0) * tile);
    var offX = Number(opts.offsetX || 0);
    var offY = Number(opts.offsetY || 0);
    var cw = (ctx.canvas && ctx.canvas.width) || 4096;
    var ch = (ctx.canvas && ctx.canvas.height) || 4096;
    var remotes = getSameMapRemotes(opts.mapId);
    var drawn = 0;

    ctx.save();
    for (var i = 0; i < remotes.length; i++) {
      var p = remotes[i];
      var px = offX + p.renderX * tile - camPxX;
      var py = offY + p.renderY * tile - camPxY;
      if (px + tile * 2 < 0 || py + tile * 2 < 0 || px - tile * 2 > cw || py - tile * 2 > ch) {
        continue;
      }

      ctx.save();
      if (p.status === "away") ctx.globalAlpha = 0.55;
      if (typeof opts.spriteDrawer === "function") {
        opts.spriteDrawer(ctx, px, py, tile, p);
      } else {
        drawDefaultAvatar(ctx, px, py, tile, p);
      }

      // Name pill below/above avatar
      var tag = (p.status === "away" ? "💤" : "") + p.name + (p.isMonsterController ? "★" : "");
      var fontSize = Math.max(10, Math.min(13, Math.round(tile * 0.34)));
      ctx.font = "bold " + fontSize + "px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var tw = (ctx.measureText ? ctx.measureText(tag).width : tag.length * fontSize * 0.65);
      var pw = tw + 8;
      var ph = fontSize + 5;
      var bx = px + tile * 0.5 - pw * 0.5;
      var by = py - ph - 2;
      ctx.fillStyle = "rgba(15,23,42,0.78)";
      fillRoundRect(ctx, bx, by, pw, ph, 4);
      ctx.fillStyle = p.color ? p.color.body : "#e2e8f0";
      ctx.fillText(tag, px + tile * 0.5, by + ph * 0.5 + 0.5);

      // Emote speech bubble
      if (p.emote) {
        var ef = Math.max(10, Math.min(13, Math.round(tile * 0.36)));
        ctx.font = "bold " + ef + "px sans-serif";
        var ew = (ctx.measureText ? ctx.measureText(p.emote).width : p.emote.length * ef * 0.7) + 12;
        var eh = ef + 8;
        var ex = px + tile * 0.5 - ew * 0.5;
        var ey = by - eh - 4;
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = "#ffffff";
        fillRoundRect(ctx, ex, ey, ew, eh, 6);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(p.emote, px + tile * 0.5, ey + eh * 0.5 + 0.5);
      }
      ctx.restore();
      drawn++;
    }

    // Optional local player emote bubble
    if (opts.showLocalEmote) {
      var myId = getLocalClientId();
      var emotes = pruneEmotes();
      if (emotes[myId] && S.positions[myId]) {
        var me = S.positions[myId];
        var mx = offX + me.x * tile - camPxX;
        var my = offY + me.y * tile - camPxY;
        var mef = Math.max(10, Math.min(13, Math.round(tile * 0.36)));
        ctx.font = "bold " + mef + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var mew = (ctx.measureText ? ctx.measureText(emotes[myId].text).width : 64) + 12;
        var meh = mef + 8;
        ctx.fillStyle = "#fef9c3";
        fillRoundRect(ctx, mx + tile * 0.5 - mew * 0.5, my - meh - 18, mew, meh, 6);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(emotes[myId].text, mx + tile * 0.5, my - meh * 0.5 - 17.5);
      }
    }
    ctx.restore();
    return drawn;
  }

  function registerHostHandlers(handlers) {
    if (!handlers || typeof handlers !== "object") return;
    if (typeof handlers.onEncounterRequest === "function") {
      S._hostHandlers.onEncounterRequest = handlers.onEncounterRequest;
    } else if (handlers.onEncounterRequest === null) {
      delete S._hostHandlers.onEncounterRequest;
    }
  }

  function requestSync() {
    var T = getT();
    if (T && T.isGuest && T.isGuest()) {
      return T.sendToHost("mp_field_sync_req", { version: S.version });
    }
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_field_state", buildFullSnapshot());
      return true;
    }
    return false;
  }

  function resetAll() {
    if (S.pendingTimer) { clearTimeout(S.pendingTimer); S.pendingTimer = null; }
    S.positions = {};
    S.renderPos = {};
    S.emotes = {};
    S.lastSentAt = 0;
    S.lastSentSig = "";
    S.encounterLocked = false;
    S.pendingWarp = null;
    S.lastSummon = null;
    emit("change", { reason: "reset", players: [] });
  }

  // ---- Transport binding ----
  function bindTransport() {
    var T = getT();
    if (!T || S.boundTransport) return;
    S.boundTransport = true;

    T.on("peer_join", function (ev) {
      if (!T.isHost() || !ev || !ev.peer) return;
      T.sendToClient(ev.peer.clientId, "mp_field_state", buildFullSnapshot());
    });

    T.on("peer_leave", function (ev) {
      if (!ev || !ev.clientId) return;
      if (ev.temporary) {
        if (S.positions[ev.clientId]) {
          S.positions[ev.clientId].status = "away";
          S.positions[ev.clientId].moving = false;
          emit("change", { reason: "peer_away", clientId: ev.clientId });
        }
      } else {
        removePosition(ev.clientId);
        if (T.isHost()) T.broadcast("mp_field_remove", { clientId: ev.clientId });
        emit("change", { reason: "peer_leave", clientId: ev.clientId });
      }
    });

    T.on("message", function (pkt) {
      if (!pkt || typeof pkt.type !== "string") return;
      var t = pkt.type;
      var pl = pkt.payload;
      var localId = getLocalClientId();

      if (t === "mp_field_state" && T.isGuest && T.isGuest() && pl) {
        S.version = Number(pl.version || S.version);
        if (pl.followMode === "free" || pl.followMode === "party_lead") {
          S.followMode = pl.followMode;
        }
        if (pl.guestCanTriggerEncounter !== undefined) {
          S.guestCanTriggerEncounter = !!pl.guestCanTriggerEncounter;
        }
        if (pl.syncMapOnHostWarp !== undefined) {
          S.syncMapOnHostWarp = !!pl.syncMapOnHostWarp;
        }
        if (pl.positions && typeof pl.positions === "object") {
          var keys = Object.keys(pl.positions);
          for (var i = 0; i < keys.length; i++) {
            var cid = keys[i];
            if (cid === localId) continue;
            upsertPosition(cid, pl.positions[cid]);
          }
        }
        if (pl.emotes && typeof pl.emotes === "object") {
          var ekeys = Object.keys(pl.emotes);
          for (var j = 0; j < ekeys.length; j++) {
            var ecid = ekeys[j];
            if (pl.emotes[ecid] && pl.emotes[ecid].text) {
              setEmoteLocal(ecid, pl.emotes[ecid].text, pl.emotes[ecid].ts);
            }
          }
        }
        emit("change", { reason: "full_sync" });
        return;
      }

      if (t === "mp_field_config" && T.isGuest && T.isGuest() && pl) {
        if (pl.followMode === "free" || pl.followMode === "party_lead") S.followMode = pl.followMode;
        if (pl.guestCanTriggerEncounter !== undefined) S.guestCanTriggerEncounter = !!pl.guestCanTriggerEncounter;
        if (pl.syncMapOnHostWarp !== undefined) S.syncMapOnHostWarp = !!pl.syncMapOnHostWarp;
        emit("config", getConfig());
        return;
      }

      if (t === "mp_field_pos" && pl) {
        var sender = (T.isHost && T.isHost()) ? pkt.from : (pl.clientId || pkt.from);
        if (!sender || sender === localId) return;
        var updated = upsertPosition(sender, pl);
        if (T.isHost && T.isHost() && updated) {
          T.broadcast("mp_field_pos", {
            clientId: updated.clientId,
            name: updated.name,
            mapId: updated.mapId,
            x: updated.x,
            y: updated.y,
            dir: updated.dir,
            step: updated.step,
            moving: updated.moving,
            lv: updated.lv,
            role: updated.role,
            status: updated.status
          }, { excludeClientId: sender });
        }
        if (T.isGuest && T.isGuest() && S.followMode === "party_lead" && sender === getLeaderClientId()) {
          emit("leader_move", clean(updated));
        }
        emit("pos", clean(updated));
        return;
      }

      if (t === "mp_field_remove" && T.isGuest && T.isGuest() && pl && pl.clientId) {
        removePosition(pl.clientId);
        emit("change", { reason: "peer_leave", clientId: pl.clientId });
        return;
      }

      if (t === "mp_field_warp" && T.isGuest && T.isGuest() && pl && pl.mapId) {
        receiveWarpDirective(pl);
        return;
      }

      if (t === "mp_field_summon_req" && T.isHost && T.isHost() && pl && pl.mapId) {
        if (!isAuthorizedSummoner(pkt.from)) {
          T.sendToClient(pkt.from, "mp_field_err", {
            code: "FORBIDDEN",
            error: "集合呼び出しはホストまたはリーダーのみ可能です"
          });
          return;
        }
        var sMeta = getPeerMeta(pkt.from);
        var sPos = S.positions[pkt.from];
        var sPayload = buildWarpPayload({
          requestId: pl.requestId,
          kind: "summon",
          mapId: pl.mapId,
          x: pl.x,
          y: pl.y,
          dir: pl.dir,
          fromClientId: pkt.from,
          fromName: (sMeta && sMeta.name) || (sPos && sPos.name) || pl.fromName || "リーダー",
          reason: pl.reason || "summon_all",
          force: !!pl.force,
          isLocalPrompt: false
        });
        T.broadcast("mp_field_warp", sPayload, { excludeClientId: pkt.from });
        receiveWarpDirective(sPayload);
        return;
      }

      if (t === "mp_field_warp_reply" && pl && pl.requestId) {
        var rSender = (T.isHost && T.isHost()) ? pkt.from : (pl.fromClientId || pkt.from);
        var rPos = S.positions[rSender];
        var rMeta = getPeerMeta(rSender);
        var replyObj = clean({
          requestId: String(pl.requestId),
          status: String(pl.status || "declined"),
          reason: String(pl.reason || "").slice(0, 40),
          fromClientId: rSender,
          fromName: String(pl.fromName || (rMeta && rMeta.name) || (rPos && rPos.name) || "プレイヤー").slice(0, 12),
          callerClientId: pl.callerClientId ? String(pl.callerClientId) : "",
          ts: now()
        });
        recordWarpReply(replyObj);
        if (T.isHost && T.isHost() && replyObj.callerClientId && replyObj.callerClientId !== localId && replyObj.callerClientId !== rSender) {
          T.sendToClient(replyObj.callerClientId, "mp_field_warp_reply", replyObj);
        }
        emit("warp_reply", replyObj);
        return;
      }

      if (t === "mp_field_emote" && pl && pl.text) {
        var ec = (T.isHost && T.isHost()) ? pkt.from : (pl.clientId || pkt.from);
        if (!ec || ec === localId) return;
        var em = setEmoteLocal(ec, pl.text, now());
        if (T.isHost && T.isHost() && em) {
          T.broadcast("mp_field_emote", { clientId: ec, text: em.text, ts: em.ts }, { excludeClientId: ec });
        }
        return;
      }

      if (T.isHost && T.isHost()) {
        if (t === "mp_field_sync_req") {
          T.sendToClient(pkt.from, "mp_field_state", buildFullSnapshot());
        } else if (t === "mp_field_encounter_req") {
          var res = handleHostEncounterReq(pkt.from, pl);
          if (!res.ok) {
            T.sendToClient(pkt.from, "mp_field_err", { code: res.code, error: res.error });
          }
        }
      }
    });

    T.on("status", function (ev) {
      if (!ev) return;
      if (ev.status === "connected" && ev.role === "guest") {
        requestSync();
        if (S.local.mapId) updateLocalPosition(S.local, { force: true });
      } else if (ev.status === "connected" && ev.role === "host") {
        if (S.local.mapId) updateLocalPosition(S.local, { force: true });
      } else if (ev.status === "idle" || ev.status === "disconnected") {
        resetAll();
      }
    });
  }

  bindTransport();

  MP.Field = {
    QUICK_EMOTES: QUICK_EMOTES.slice(),
    PLAYER_COLORS: clean(PLAYER_COLORS),
    SEND_INTERVAL_MS: SEND_INTERVAL_MS,
    ENCOUNTER_COOLDOWN_MS: ENCOUNTER_COOLDOWN_MS,
    bindTransport: bindTransport,
    on: on,
    off: off,
    registerHostHandlers: registerHostHandlers,
    setConfig: setConfig,
    getConfig: getConfig,
    updateLocalPosition: updateLocalPosition,
    getLocalPosition: function () { return clean(S.local); },
    getAllPlayers: getAllPlayers,
    getSameMapRemotes: getSameMapRemotes,
    getLeaderClientId: getLeaderClientId,
    stepInterpolation: stepInterpolation,
    canLocalSummon: canLocalSummon,
    broadcastMapWarp: broadcastMapWarp,
    summonAllToMe: summonAllToMe,
    warpToLeader: warpToLeader,
    warpToPlayer: warpToPlayer,
    getPendingWarp: getPendingWarp,
    clearPendingWarp: clearPendingWarp,
    respondToWarp: respondToWarp,
    acceptPendingWarp: acceptPendingWarp,
    declinePendingWarp: declinePendingWarp,
    getLastSummonStatus: getLastSummonStatus,
    requestEncounter: requestEncounter,
    clearEncounterLock: clearEncounterLock,
    sendEmote: sendEmote,
    drawRemotePlayers: drawRemotePlayers,
    requestSync: requestSync,
    resetAll: resetAll
  };
})(window);
