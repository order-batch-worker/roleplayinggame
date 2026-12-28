/* Star Lineage Online Multiplayer Transport v1.0
 * Multi-device online play (max 6 players, host-authoritative)
 * Modes: "peer" (PeerJS WebRTC P2P, default) / "firebase" (Firebase RTDB)
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var MAX_PLAYERS = 6;
  var CODE_CHARS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  var PEER_PREFIX = "sl-rpg-v13-";
  var LS_CLIENT_ID = "sl_mp_client_id_v1";
  var LS_PLAYER_NAME = "sl_mp_player_name_v1";
  var LS_FB_CFG = "sl_mp_firebase_cfg_v1";
  var LS_ICE_CFG = "sl_mp_ice_cfg_v1";
  var SS_SESSION = "sl_mp_session_v1";

  var PING_MS = 5000;
  var AWAY_MS = 15000;
  var OFFLINE_MS = 120000;
  var CONNECT_TIMEOUT_MS = 14000;
  var MAX_RECONNECT = 10;

  var PEERJS_URLS = [
    "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js",
    "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"
  ];
  var FB_APP_URLS = [
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"
  ];
  var FB_DB_URLS = [
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"
  ];
  var DEFAULT_ICE = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" }
  ];

  var scriptPromises = {};

  function now() { return Date.now(); }

  function safeGetStore(store, key, fallback) {
    try {
      if (!store) return fallback;
      var v = store.getItem(key);
      return v === null || v === undefined ? fallback : v;
    } catch (_) { return fallback; }
  }

  function safeSetStore(store, key, val) {
    try {
      if (!store) return;
      if (val === null || val === undefined) store.removeItem(key);
      else store.setItem(key, String(val));
    } catch (_) { void _; }
  }

  function randStr(len, chars) {
    var out = "";
    var pool = chars || CODE_CHARS;
    var cryptoObj = global.crypto;
    if (cryptoObj && cryptoObj.getRandomValues) {
      var arr = new Uint32Array(len);
      cryptoObj.getRandomValues(arr);
      for (var i = 0; i < len; i++) out += pool[arr[i] % pool.length];
      return out;
    }
    for (var j = 0; j < len; j++) {
      out += pool[Math.floor(Math.random() * pool.length)];
    }
    return out;
  }

  function getOrCreateClientId() {
    var ls = global.localStorage;
    var cur = safeGetStore(ls, LS_CLIENT_ID, "");
    if (cur && /^[a-zA-Z0-9_-]{8,40}$/.test(cur)) return cur;
    var id = "p_" + now().toString(36) + "_" + randStr(8, "abcdefghjkmnpqrstuvwxyz23456789");
    safeSetStore(ls, LS_CLIENT_ID, id);
    return id;
  }

  function sanitizeRoomCode(raw) {
    return String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 10);
  }

  function generateRoomCode() {
    return randStr(6, CODE_CHARS);
  }

  function cleanJson(val) {
    if (val === undefined) return null;
    try {
      return JSON.parse(JSON.stringify(val));
    } catch (_) {
      return null;
    }
  }

  function b64UrlEncode(str) {
    var utf8 = unescape(encodeURIComponent(String(str || "")));
    return global.btoa(utf8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64UrlDecode(str) {
    var s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return decodeURIComponent(escape(global.atob(s)));
  }

  function validateFirebaseConfig(input) {
    if (!input) return null;
    var obj = null;
    if (typeof input === "string") {
      var t = input.trim();
      if (!t || t.length > 4096) return null;
      if (t.indexOf("https://") === 0 && t.indexOf("{") === -1) {
        obj = { databaseURL: t };
      } else {
        try {
          var _v24 = global && global.SL && global.SL.V24SecurityDefense;
          if (_v24 && typeof _v24.safeJsonParse === "function") {
            var _pr = _v24.safeJsonParse(t, { maxBytes: 4096 });
            if (!_pr || !_pr.ok) return null;
            obj = _pr.value;
          } else {
            obj = JSON.parse(t);
          }
        } catch (_) { return null; }
      }
    } else if (typeof input === "object" && !Array.isArray(input)) {
      obj = input;
    }
    if (!obj || typeof obj !== "object" || typeof obj.databaseURL !== "string") return null;
    var url = obj.databaseURL.trim().replace(/\/+$/, "");
    if (url.length > 256) return null;
    var re = /^https:\/\/[a-zA-Z0-9._-]+(\.firebaseio\.com|\.firebasedatabase\.app)$/;
    if (!re.test(url)) return null;
    var out = { databaseURL: url };
    var keys = ["apiKey", "authDomain", "projectId", "appId"];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === "string") {
        var val = obj[k].trim();
        if (val && val.length <= 256 && !/[\u0000-\u001F\u007F]/.test(val)) out[k] = val;
      }
    }
    return out;
  }

  var SCRIPT_SRI_MAP = {
    "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js": "sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR",
    "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js": "sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR",
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js": "sha384-AQ3POAMqIhwS81FrUH95ekxqBZHeP5tG2JfEL3+7GuTtfRLWnrRh32UxwzM+//A9",
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js": "sha384-1/m+A1jVWbD3yiK3/vtFvm1+LjK1WLpSoDY+Kaxppwn/yP9BVSgdHTNQVOjrzUO5"
  };

  function loadScriptOnce(cacheKey, urls, checkFn) {
    if (checkFn()) return Promise.resolve();
    if (scriptPromises[cacheKey]) return scriptPromises[cacheKey];
    var doc = global.document;
    if (!doc || !doc.createElement) {
      return Promise.reject(new Error("ブラウザ環境が必要です"));
    }
    var idx = 0;
    var p = new Promise(function (resolve, reject) {
      function tryNext() {
        if (checkFn()) { resolve(); return; }
        if (idx >= urls.length) {
          delete scriptPromises[cacheKey];
          reject(new Error("外部通信ライブラリの読み込みに失敗しました (" + cacheKey + ")"));
          return;
        }
        var url = urls[idx++];
        var el = doc.createElement("script");
        var done = false;
        var timer = setTimeout(function () {
          if (done) return;
          done = true;
          try { el.remove(); } catch (_) { void _; }
          tryNext();
        }, 12000);
        el.src = url;
        el.async = true;
        if (SCRIPT_SRI_MAP[url]) el.integrity = SCRIPT_SRI_MAP[url];
        el.crossOrigin = "anonymous";
        el.referrerPolicy = "no-referrer";
        el.onload = function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          if (checkFn()) resolve();
          else tryNext();
        };
        el.onerror = function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          try { el.remove(); } catch (_) { void _; }
          tryNext();
        };
        (doc.head || doc.documentElement).appendChild(el);
      }
      tryNext();
    });
    scriptPromises[cacheKey] = p;
    return p;
  }

  function ensurePeerJs() {
    return loadScriptOnce("peerjs", PEERJS_URLS, function () {
      return typeof global.Peer === "function";
    });
  }

  function ensureFirebaseSdk() {
    return loadScriptOnce("fb_app", FB_APP_URLS, function () {
      return !!(global.firebase && typeof global.firebase.initializeApp === "function");
    }).then(function () {
      return loadScriptOnce("fb_db", FB_DB_URLS, function () {
        return !!(global.firebase && typeof global.firebase.database === "function");
      });
    });
  }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h).toString(36);
  }

  function getSavedFirebaseConfig() {
    var raw = safeGetStore(global.localStorage, LS_FB_CFG, "");
    return validateFirebaseConfig(raw);
  }

  function saveFirebaseConfig(cfg) {
    var valid = validateFirebaseConfig(cfg);
    if (!valid) return null;
    safeSetStore(global.localStorage, LS_FB_CFG, JSON.stringify(valid));
    return valid;
  }

  function clearFirebaseConfig() {
    safeSetStore(global.localStorage, LS_FB_CFG, null);
  }

  function getSavedIceServers() {
    var raw = safeGetStore(global.localStorage, LS_ICE_CFG, "");
    if (!raw) return DEFAULT_ICE.slice();
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_) { void _; }
    return DEFAULT_ICE.slice();
  }

  function saveIceServers(list) {
    if (!Array.isArray(list) || list.length === 0) {
      safeSetStore(global.localStorage, LS_ICE_CFG, null);
      return DEFAULT_ICE.slice();
    }
    safeSetStore(global.localStorage, LS_ICE_CFG, JSON.stringify(list));
    return list;
  }

  function getSavedPlayerName() {
    return safeGetStore(global.localStorage, LS_PLAYER_NAME, "ゆうしゃ").slice(0, 12);
  }

  function savePlayerName(name) {
    var n = String(name || "").trim().slice(0, 12) || "ゆうしゃ";
    safeSetStore(global.localStorage, LS_PLAYER_NAME, n);
    S.playerName = n;
    return n;
  }

  var S = {
    status: "idle",
    statusMsg: "",
    mode: "peer",
    role: null,
    roomCode: "",
    clientId: getOrCreateClientId(),
    playerName: safeGetStore(global.localStorage, LS_PLAYER_NAME, "ゆうしゃ").slice(0, 12),
    profile: null,
    hostId: "",
    peers: {},
    listeners: {},
    pingTimer: null,
    watchTimer: null,
    reconnectTimer: null,
    reconnectCount: 0,
    manualLeave: false,
    lastOpts: null,
    // PeerJS handles
    peer: null,
    conns: {},
    hostConn: null,
    // Firebase handles
    fbDb: null,
    fbCfg: null,
    fbUnsubs: [],
    fbSeen: {},
    fbSeenQueue: [],
    fbJoinTs: 0,
    fbBcastCount: 0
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
        if (global.console && console.error) console.error("[MP.Transport]", ev, e);
      }
    }
  }

  function setStatus(status, msg) {
    S.status = status;
    S.statusMsg = msg || "";
    emit("status", {
      status: S.status,
      message: S.statusMsg,
      mode: S.mode,
      role: S.role,
      roomCode: S.roomCode,
      clientId: S.clientId,
      hostId: S.hostId
    });
  }

  function emitError(code, message, detail) {
    emit("error", { code: code, message: message, detail: detail || null });
  }

  function getPeersArray() {
    var list = [];
    var keys = Object.keys(S.peers);
    for (var i = 0; i < keys.length; i++) list.push(cleanJson(S.peers[keys[i]]));
    list.sort(function (a, b) {
      if (a.role === "host" && b.role !== "host") return -1;
      if (b.role === "host" && a.role !== "host") return 1;
      return (a.joinedAt || 0) - (b.joinedAt || 0);
    });
    return list;
  }

  function emitPeers() {
    emit("peers", { peers: getPeersArray(), hostId: S.hostId });
  }

  function upsertPeer(info) {
    var cid = info.clientId;
    var prev = S.peers[cid];
    var ts = now();
    S.peers[cid] = {
      clientId: cid,
      name: String(info.name || (prev && prev.name) || "プレイヤー").slice(0, 12),
      role: info.role || (prev && prev.role) || "guest",
      status: info.status || "online",
      joinedAt: (prev && prev.joinedAt) || info.joinedAt || ts,
      lastSeen: ts,
      profile: info.profile !== undefined ? cleanJson(info.profile) : (prev ? prev.profile : null)
    };
    return S.peers[cid];
  }

  function saveSession() {
    if (!S.roomCode || !S.role) return;
    safeSetStore(global.sessionStorage, SS_SESSION, JSON.stringify({
      mode: S.mode,
      role: S.role,
      roomCode: S.roomCode,
      playerName: S.playerName,
      ts: now()
    }));
  }

  function getLastSession() {
    var raw = safeGetStore(global.sessionStorage, SS_SESSION, "");
    if (!raw) return null;
    try {
      var obj = JSON.parse(raw);
      if (obj && obj.roomCode && obj.role) return obj;
    } catch (_) { void _; }
    return null;
  }

  function clearLastSession() {
    safeSetStore(global.sessionStorage, SS_SESSION, null);
  }

  function dispatchLocal(from, type, payload) {
    var pkt = { from: from, type: type, payload: cleanJson(payload), ts: now() };
    setTimeout(function () { emit("message", pkt); }, 0);
  }

  function stopTimers() {
    if (S.pingTimer) { clearInterval(S.pingTimer); S.pingTimer = null; }
    if (S.watchTimer) { clearInterval(S.watchTimer); S.watchTimer = null; }
    if (S.reconnectTimer) { clearTimeout(S.reconnectTimer); S.reconnectTimer = null; }
  }

  function cleanupAdapters() {
    stopTimers();
    // PeerJS cleanup
    var cids = Object.keys(S.conns);
    for (var i = 0; i < cids.length; i++) {
      try { S.conns[cids[i]].close(); } catch (_) { void _; }
    }
    S.conns = {};
    if (S.hostConn) {
      try { S.hostConn.close(); } catch (_) { void _; }
      S.hostConn = null;
    }
    if (S.peer) {
      try { S.peer.destroy(); } catch (_) { void _; }
      S.peer = null;
    }
    // Firebase cleanup
    for (var j = 0; j < S.fbUnsubs.length; j++) {
      try { S.fbUnsubs[j](); } catch (_) { void _; }
    }
    S.fbUnsubs = [];
    S.fbSeen = {};
    S.fbSeenQueue = [];
    S.fbBcastCount = 0;
  }

  function markFbSeen(id) {
    if (S.fbSeen[id]) return false;
    S.fbSeen[id] = 1;
    S.fbSeenQueue.push(id);
    if (S.fbSeenQueue.length > 300) {
      var old = S.fbSeenQueue.shift();
      delete S.fbSeen[old];
    }
    return true;
  }

  // ---- Raw low-level send ----
  function rawSendToClient(cid, type, payload) {
    var pkt = cleanJson({ from: S.clientId, type: type, payload: payload, ts: now() });
    if (S.mode === "peer") {
      var c = S.conns[cid];
      if (c && c.open) {
        try { c.send(pkt); return true; } catch (_) { void _; }
      }
      return false;
    }
    if (S.mode === "firebase" && S.fbDb && S.roomCode) {
      try {
        S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/inbox/" + cid).push(pkt);
        return true;
      } catch (_) { void _; }
    }
    return false;
  }

  function rawSendToHost(type, payload) {
    var pkt = cleanJson({ from: S.clientId, type: type, payload: payload, ts: now() });
    if (S.mode === "peer") {
      if (S.hostConn && S.hostConn.open) {
        try { S.hostConn.send(pkt); return true; } catch (_) { void _; }
      }
      return false;
    }
    if (S.mode === "firebase" && S.fbDb && S.roomCode && S.hostId) {
      try {
        S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/inbox/" + S.hostId).push(pkt);
        return true;
      } catch (_) { void _; }
    }
    return false;
  }

  function rawBroadcast(type, payload, excludeCid) {
    var pkt = cleanJson({
      from: S.clientId,
      type: type,
      payload: payload,
      exclude: excludeCid || null,
      ts: now()
    });
    if (S.mode === "peer") {
      var ids = Object.keys(S.conns);
      for (var i = 0; i < ids.length; i++) {
        var cid = ids[i];
        if (excludeCid && cid === excludeCid) continue;
        var c = S.conns[cid];
        if (c && c.open) {
          try { c.send(pkt); } catch (_) { void _; }
        }
      }
      return;
    }
    if (S.mode === "firebase" && S.fbDb && S.roomCode) {
      var ref = S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/bcast");
      try { ref.push(pkt); } catch (_) { void _; }
      S.fbBcastCount++;
      if (S.fbBcastCount >= 15) {
        S.fbBcastCount = 0;
        trimFbBcast(ref);
      }
    }
  }

  function trimFbBcast(ref) {
    try {
      ref.once("value", function (snap) {
        var val = snap.val();
        if (!val) return;
        var keys = Object.keys(val);
        if (keys.length <= 40) return;
        keys.sort(function (a, b) {
          return (val[a].ts || 0) - (val[b].ts || 0);
        });
        var drop = keys.length - 30;
        var updates = {};
        for (var i = 0; i < drop; i++) updates[keys[i]] = null;
        ref.update(updates);
      });
    } catch (_) { void _; }
  }

  function hostBroadcastPeers() {
    var list = getPeersArray();
    rawBroadcast("__mp_peers", { hostId: S.hostId, peers: list }, null);
    emitPeers();
    if (S.mode === "firebase" && S.fbDb && S.roomCode) {
      try {
        S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/meta/updatedAt").set(now());
      } catch (_) { void _; }
    }
  }

  function hostHandleHello(cid, data, peerConn) {
    if (!cid || cid === S.clientId) return;
    var existing = !!S.peers[cid];
    var total = Object.keys(S.peers).length;
    if (!existing && total >= MAX_PLAYERS) {
      var rej = { code: "ROOM_FULL", message: "満員です（最大" + MAX_PLAYERS + "人まで）" };
      if (S.mode === "peer" && peerConn && peerConn.open) {
        try {
          peerConn.send({ from: S.clientId, type: "__mp_reject", payload: rej, ts: now() });
        } catch (_) { void _; }
        setTimeout(function () { try { peerConn.close(); } catch (_) { void _; } }, 250);
      } else {
        rawSendToClient(cid, "__mp_reject", rej);
      }
      return;
    }
    if (S.mode === "peer" && peerConn) {
      var prevConn = S.conns[cid];
      if (prevConn && prevConn !== peerConn) {
        try { prevConn.close(); } catch (_) { void _; }
      }
      S.conns[cid] = peerConn;
    }
    var peerMeta = upsertPeer({
      clientId: cid,
      name: data && data.name,
      role: "guest",
      status: "online",
      profile: data && data.profile
    });
    if (S.mode === "firebase" && S.fbDb && S.roomCode) {
      try {
        S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/peers/" + cid).set(cleanJson(peerMeta));
      } catch (_) { void _; }
    }
    rawSendToClient(cid, "__mp_hello_ack", {
      ok: true,
      hostId: S.clientId,
      roomCode: S.roomCode,
      reconnected: existing,
      peers: getPeersArray()
    });
    hostBroadcastPeers();
    emit("peer_join", { peer: cleanJson(peerMeta), reconnected: existing });
  }

  var _mpPktRatesP151 = {};
  function validateIncomingPacketP151(from, pkt) {
    if (!pkt || typeof pkt !== "object" || typeof pkt.type !== "string") return false;
    if (!/^[a-zA-Z0-9_.:-]{1,48}$/.test(pkt.type)) return false;
    var sender = String(from || "anon").slice(0, 64);
    var tNow = now();
    var arr = (_mpPktRatesP151[sender] || []).filter(function (ts) { return tNow - ts < 1000; });
    if (arr.length >= 30) { _mpPktRatesP151[sender] = arr; return false; }
    arr.push(tNow); _mpPktRatesP151[sender] = arr;
    try {
      var raw = JSON.stringify(pkt);
      if (raw.length > 32768) return false;
      if (/"(?:__proto__|constructor|prototype)"\s*:/i.test(raw)) return false;
    } catch (_) { return false; }
    return true;
  }

  function handlePacket(from, pkt, onAck, onReject) {
    if (!validateIncomingPacketP151(from, pkt)) return;
    var t = pkt.type;
    var pl = pkt.payload;
    if (S.peers[from]) S.peers[from].lastSeen = now();

    if (t === "__mp_ping") {
      if (S.role === "host") {
        if (S.peers[from] && S.peers[from].status !== "online") {
          S.peers[from].status = "online";
          hostBroadcastPeers();
          emit("peer_join", { peer: cleanJson(S.peers[from]), reconnected: true });
        }
        rawSendToClient(from, "__mp_pong", { t: pl && pl.t });
      } else {
        rawSendToHost("__mp_pong", { t: pl && pl.t });
      }
      return;
    }
    if (t === "__mp_pong") {
      if (S.peers[from]) S.peers[from].lastSeen = now();
      return;
    }
    if (t === "__mp_profile" && S.role === "host") {
      if (!S.peers[from]) return;
      upsertPeer({
        clientId: from,
        name: pl && pl.name,
        profile: pl && pl.profile,
        status: "online"
      });
      hostBroadcastPeers();
      return;
    }
    if (t === "__mp_leave" && S.role === "host") {
      var leaving = S.peers[from];
      if (!leaving) return;
      if (S.conns[from]) {
        try { S.conns[from].close(); } catch (_) { void _; }
        delete S.conns[from];
      }
      delete S.peers[from];
      if (S.mode === "firebase" && S.fbDb && S.roomCode) {
        try { S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/peers/" + from).remove(); } catch (_) { void _; }
      }
      emit("peer_leave", { clientId: from, peer: cleanJson(leaving), temporary: false });
      hostBroadcastPeers();
      return;
    }
    if (t === "__mp_peers" && S.role === "guest") {
      if (pl && Array.isArray(pl.peers)) {
        var next = {};
        for (var i = 0; i < pl.peers.length; i++) {
          var m = pl.peers[i];
          if (m && m.clientId) next[m.clientId] = m;
        }
        S.peers = next;
        if (pl.hostId) S.hostId = pl.hostId;
        emitPeers();
      }
      return;
    }
    if (t === "__mp_hello_ack" && S.role === "guest") {
      if (onAck) onAck(pl);
      return;
    }
    if (t === "__mp_reject" && S.role === "guest") {
      if (onReject) onReject(pl);
      return;
    }
    if ((t === "__mp_kick" || t === "__mp_host_close") && S.role === "guest") {
      S.manualLeave = true;
      var msg = (pl && pl.reason) || (t === "__mp_kick"
        ? "ホストからルーム退出されました"
        : "ホストがルームを閉じました");
      cleanupAdapters();
      clearLastSession();
      S.role = null;
      S.roomCode = "";
      S.peers = {};
      emitError(t === "__mp_kick" ? "KICKED" : "HOST_CLOSED", msg);
      setStatus("disconnected", msg);
      emitPeers();
      return;
    }
    emit("message", { from: from, type: t, payload: pl, ts: pkt.ts || now() });
  }

  function startHeartbeat() {
    stopTimers();
    S.pingTimer = setInterval(function () {
      if (S.status !== "connected") return;
      var ts = now();
      if (S.role === "host") {
        if (S.peers[S.clientId]) S.peers[S.clientId].lastSeen = ts;
        var ids = Object.keys(S.peers);
        for (var i = 0; i < ids.length; i++) {
          if (ids[i] === S.clientId) continue;
          if (S.mode === "peer") rawSendToClient(ids[i], "__mp_ping", { t: ts });
        }
      } else if (S.role === "guest") {
        rawSendToHost("__mp_ping", { t: ts });
      }
    }, PING_MS);

    S.watchTimer = setInterval(function () {
      if (S.status !== "connected") return;
      var ts = now();
      if (S.role === "host") {
        var changed = false;
        var ids = Object.keys(S.peers);
        for (var i = 0; i < ids.length; i++) {
          var cid = ids[i];
          if (cid === S.clientId) continue;
          var p = S.peers[cid];
          var diff = ts - (p.lastSeen || ts);
          if (p.status === "online" && diff > AWAY_MS) {
            p.status = "away";
            changed = true;
            emit("peer_leave", { clientId: cid, peer: cleanJson(p), temporary: true });
          } else if (p.status === "away" && diff > OFFLINE_MS) {
            p.status = "offline";
            changed = true;
          }
        }
        if (changed) hostBroadcastPeers();
      } else if (S.role === "guest" && S.hostId && S.peers[S.hostId]) {
        var hdiff = ts - (S.peers[S.hostId].lastSeen || ts);
        if (hdiff > AWAY_MS + 5000 && !S.manualLeave) {
          scheduleReconnect("ホストの応答がありません。再接続を試みます...");
        }
      }
    }, 3000);
  }

  function scheduleReconnect(reason) {
    if (S.manualLeave || !S.lastOpts) return;
    if (S.reconnectTimer) return;
    if (S.reconnectCount >= MAX_RECONNECT) {
      setStatus("error", "再接続に失敗しました。手動で再接続してください");
      emitError("RECONNECT_FAILED", "再接続の上限に達しました");
      return;
    }
    S.reconnectCount++;
    var delay = Math.min(10000, 1500 * Math.pow(1.6, S.reconnectCount - 1));
    setStatus("reconnecting", (reason || "再接続中...") + " (" + S.reconnectCount + "/" + MAX_RECONNECT + ")");
    S.reconnectTimer = setTimeout(function () {
      S.reconnectTimer = null;
      if (S.manualLeave || !S.lastOpts) return;
      var opts = cleanJson(S.lastOpts);
      opts._isReconnect = true;
      var fn = opts._role === "host" ? createRoom : joinRoom;
      fn(opts).catch(function () {
        if (!S.manualLeave) scheduleReconnect("再接続待機中...");
      });
    }, Math.round(delay));
  }

  // ---- PeerJS Adapter ----
  function mapPeerError(err) {
    var t = (err && err.type) || "";
    if (t === "unavailable-id") {
      return "同じルームコードが使用中です。別コードで作り直してください";
    }
    if (t === "peer-unavailable") {
      return "ルームが見つかりません。コードとホストの起動状態を確認してください";
    }
    if (t === "network" || t === "server-error" || t === "socket-error") {
      return "通信サーバーに接続できません。回線を確認するかFirebase方式へ切替えてください";
    }
    return "P2P通信エラー: " + ((err && err.message) || t || "不明");
  }

  function peerCreateHost(code) {
    return ensurePeerJs().then(function () {
      return new Promise(function (resolve, reject) {
        var settled = false;
        var hostPeerId = PEER_PREFIX + code + "-host";
        var peer = new global.Peer(hostPeerId, {
          debug: 0,
          config: { iceServers: getSavedIceServers() }
        });
        S.peer = peer;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          reject(new Error("ルーム作成がタイムアウトしました"));
        }, CONNECT_TIMEOUT_MS);

        peer.on("open", function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          S.hostId = S.clientId;
          upsertPeer({
            clientId: S.clientId,
            name: S.playerName,
            role: "host",
            status: "online",
            profile: S.profile
          });
          S.reconnectCount = 0;
          saveSession();
          setStatus("connected", "ルーム作成完了（コード: " + code + "）");
          emitPeers();
          startHeartbeat();
          resolve({
            mode: "peer",
            role: "host",
            roomCode: code,
            hostId: S.clientId,
            inviteUrl: buildInviteUrl()
          });
        });

        peer.on("connection", function (conn) {
          var boundCid = null;
          conn.on("data", function (pkt) {
            if (!pkt || typeof pkt.type !== "string") return;
            if (pkt.type === "__mp_hello") {
              var cid = (pkt.payload && pkt.payload.clientId) || pkt.from;
              boundCid = cid;
              hostHandleHello(cid, pkt.payload || {}, conn);
              return;
            }
            if (!boundCid) return;
            handlePacket(boundCid, pkt);
          });
          conn.on("close", function () {
            if (!boundCid) return;
            if (S.conns[boundCid] === conn) {
              delete S.conns[boundCid];
              if (S.peers[boundCid]) {
                S.peers[boundCid].status = "away";
                emit("peer_leave", {
                  clientId: boundCid,
                  peer: cleanJson(S.peers[boundCid]),
                  temporary: true
                });
                hostBroadcastPeers();
              }
            }
          });
        });

        peer.on("disconnected", function () {
          if (S.manualLeave || !S.peer) return;
          try { S.peer.reconnect(); } catch (_) { void _; }
        });

        peer.on("error", function (err) {
          var msg = mapPeerError(err);
          emitError((err && err.type) || "PEER_ERR", msg, err);
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(new Error(msg));
          }
        });
      });
    });
  }

  function peerJoinGuest(code) {
    return ensurePeerJs().then(function () {
      return new Promise(function (resolve, reject) {
        var settled = false;
        var hostPeerId = PEER_PREFIX + code + "-host";
        var guestPeerId = PEER_PREFIX + code + "-g-" + randStr(6, "abcdefghjkmnpqrstuvwxyz23456789");
        var peer = new global.Peer(guestPeerId, {
          debug: 0,
          config: { iceServers: getSavedIceServers() }
        });
        S.peer = peer;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          reject(new Error("ホストへの接続がタイムアウトしました（厳しいWi-Fi/携帯回線の場合はFirebase方式をお試しください）"));
        }, CONNECT_TIMEOUT_MS);

        function onAck(pl) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          S.hostId = (pl && pl.hostId) || "";
          S.peers = {};
          var list = (pl && pl.peers) || [];
          for (var i = 0; i < list.length; i++) {
            if (list[i] && list[i].clientId) S.peers[list[i].clientId] = list[i];
          }
          if (S.hostId && S.peers[S.hostId]) S.peers[S.hostId].lastSeen = now();
          S.reconnectCount = 0;
          saveSession();
          setStatus("connected", "ルームに参加しました（コード: " + code + "）");
          emitPeers();
          startHeartbeat();
          resolve({
            mode: "peer",
            role: "guest",
            roomCode: code,
            hostId: S.hostId,
            reconnected: !!(pl && pl.reconnected)
          });
        }

        function onReject(pl) {
          var msg = (pl && pl.message) || "参加が拒否されました";
          S.manualLeave = true;
          cleanupAdapters();
          emitError((pl && pl.code) || "REJECTED", msg);
          setStatus("idle", msg);
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(new Error(msg));
          }
        }

        peer.on("open", function () {
          var conn = peer.connect(hostPeerId, { reliable: true, serialization: "json" });
          S.hostConn = conn;
          conn.on("open", function () {
            rawSendToHost("__mp_hello", {
              clientId: S.clientId,
              name: S.playerName,
              profile: S.profile
            });
          });
          conn.on("data", function (pkt) {
            var from = (pkt && pkt.from) || S.hostId || "host";
            handlePacket(from, pkt, onAck, onReject);
          });
          conn.on("close", function () {
            if (!settled) return;
            if (!S.manualLeave) scheduleReconnect("ホストとの接続が切れました");
          });
          conn.on("error", function () {
            if (!settled) return;
            if (!S.manualLeave) scheduleReconnect("通信エラーが発生しました");
          });
        });

        peer.on("disconnected", function () {
          if (S.manualLeave || !S.peer) return;
          try { S.peer.reconnect(); } catch (_) { void _; }
        });

        peer.on("error", function (err) {
          var msg = mapPeerError(err);
          emitError((err && err.type) || "PEER_ERR", msg, err);
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            reject(new Error(msg));
          }
        });
      });
    });
  }

  // ---- Firebase RTDB Adapter ----
  function getFirebaseDb(cfg) {
    var valid = validateFirebaseConfig(cfg || getSavedFirebaseConfig());
    if (!valid) {
      return Promise.reject(new Error("Firebase設定（databaseURL）が未設定または不正です"));
    }
    S.fbCfg = valid;
    saveFirebaseConfig(valid);
    return ensureFirebaseSdk().then(function () {
      var appName = "sl-mp-" + hashStr(valid.databaseURL);
      var app = null;
      var apps = global.firebase.apps || [];
      for (var i = 0; i < apps.length; i++) {
        if (apps[i].name === appName) { app = apps[i]; break; }
      }
      if (!app) app = global.firebase.initializeApp(valid, appName);
      S.fbDb = app.database();
      return S.fbDb;
    });
  }

  function fbListen(ref, ev, cb) {
    ref.on(ev, cb);
    S.fbUnsubs.push(function () { ref.off(ev, cb); });
  }

  function fbCreateHost(code, cfg, isReconnect) {
    return getFirebaseDb(cfg).then(function (db) {
      var base = db.ref("sl_mp_rooms/" + code);
      S.hostId = S.clientId;
      var hostPeer = upsertPeer({
        clientId: S.clientId,
        name: S.playerName,
        role: "host",
        status: "online",
        profile: S.profile
      });
      var initTask;
      if (isReconnect) {
        initTask = base.child("meta").update({
          hostId: S.clientId,
          hostName: S.playerName,
          active: true,
          updatedAt: now()
        });
      } else {
        var peersInit = {};
        peersInit[S.clientId] = cleanJson(hostPeer);
        initTask = base.set({
          meta: {
            hostId: S.clientId,
            hostName: S.playerName,
            maxPlayers: MAX_PLAYERS,
            active: true,
            createdAt: now(),
            updatedAt: now()
          },
          peers: peersInit
        });
      }
      return initTask.then(function () {
        var myPeerRef = base.child("peers/" + S.clientId);
        try {
          myPeerRef.onDisconnect().update({ status: "away", lastSeen: now() });
        } catch (_) { void _; }

        var inboxRef = base.child("inbox/" + S.clientId);
        fbListen(inboxRef, "child_added", function (snap) {
          var key = snap.key;
          var pkt = snap.val();
          try { snap.ref.remove(); } catch (_) { void _; }
          if (!pkt || !markFbSeen("in:" + key)) return;
          if (pkt.type === "__mp_hello") {
            var cid = (pkt.payload && pkt.payload.clientId) || pkt.from;
            hostHandleHello(cid, pkt.payload || {}, null);
            return;
          }
          handlePacket(pkt.from, pkt);
        });

        fbListen(base.child("peers"), "child_changed", function (snap) {
          var cid = snap.key;
          var val = snap.val();
          if (!cid || cid === S.clientId || !S.peers[cid] || !val) return;
          if (val.status === "away" && S.peers[cid].status === "online") {
            S.peers[cid].status = "away";
            emit("peer_leave", {
              clientId: cid,
              peer: cleanJson(S.peers[cid]),
              temporary: true
            });
            hostBroadcastPeers();
          }
        });

        S.reconnectCount = 0;
        saveSession();
        setStatus("connected", "Firebaseルーム作成完了（コード: " + code + "）");
        emitPeers();
        startHeartbeat();
        return {
          mode: "firebase",
          role: "host",
          roomCode: code,
          hostId: S.clientId,
          inviteUrl: buildInviteUrl()
        };
      });
    });
  }

  function fbJoinGuest(code, cfg) {
    return getFirebaseDb(cfg).then(function (db) {
      var base = db.ref("sl_mp_rooms/" + code);
      return base.child("meta").once("value").then(function (snap) {
        var meta = snap.val();
        if (!meta || !meta.active || !meta.hostId) {
          throw new Error("ルームが見つかりません。コードを確認してください");
        }
        S.hostId = meta.hostId;
        S.fbJoinTs = now();

        return new Promise(function (resolve, reject) {
          var settled = false;
          var timer = setTimeout(function () {
            if (settled) return;
            settled = true;
            reject(new Error("ホストからの応答がタイムアウトしました"));
          }, CONNECT_TIMEOUT_MS);

          function onAck(pl) {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            S.hostId = (pl && pl.hostId) || meta.hostId;
            S.peers = {};
            var list = (pl && pl.peers) || [];
            for (var i = 0; i < list.length; i++) {
              if (list[i] && list[i].clientId) S.peers[list[i].clientId] = list[i];
            }
            if (S.hostId && S.peers[S.hostId]) S.peers[S.hostId].lastSeen = now();
            try {
              base.child("peers/" + S.clientId).onDisconnect().update({ status: "away" });
            } catch (_) { void _; }
            S.reconnectCount = 0;
            saveSession();
            setStatus("connected", "Firebaseルームに参加しました（コード: " + code + "）");
            emitPeers();
            startHeartbeat();
            resolve({
              mode: "firebase",
              role: "guest",
              roomCode: code,
              hostId: S.hostId,
              reconnected: !!(pl && pl.reconnected)
            });
          }

          function onReject(pl) {
            var msg = (pl && pl.message) || "参加が拒否されました";
            S.manualLeave = true;
            cleanupAdapters();
            emitError((pl && pl.code) || "REJECTED", msg);
            setStatus("idle", msg);
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              reject(new Error(msg));
            }
          }

          var inboxRef = base.child("inbox/" + S.clientId);
          fbListen(inboxRef, "child_added", function (s) {
            var key = s.key;
            var pkt = s.val();
            try { s.ref.remove(); } catch (_) { void _; }
            if (!pkt || !markFbSeen("in:" + key)) return;
            handlePacket(pkt.from || S.hostId, pkt, onAck, onReject);
          });

          var bcastRef = base.child("bcast").limitToLast(25);
          fbListen(bcastRef, "child_added", function (s) {
            var key = s.key;
            var pkt = s.val();
            if (!pkt || !markFbSeen("bc:" + key)) return;
            if (pkt.ts && pkt.ts < S.fbJoinTs - 2000) return;
            if (pkt.exclude && pkt.exclude === S.clientId) return;
            handlePacket(pkt.from || S.hostId, pkt, onAck, onReject);
          });

          var connRef = db.ref(".info/connected");
          fbListen(connRef, "value", function (s) {
            if (s.val() === true && settled && !S.manualLeave) {
              try {
                base.child("peers/" + S.clientId).onDisconnect().update({ status: "away" });
              } catch (_) { void _; }
              rawSendToHost("__mp_ping", { t: now() });
            }
          });

          rawSendToHost("__mp_hello", {
            clientId: S.clientId,
            name: S.playerName,
            profile: S.profile
          });
        });
      });
    });
  }

  // ---- Public lifecycle ----
  function createRoom(opts) {
    opts = opts || {};
    var isRec = !!opts._isReconnect;
    cleanupAdapters();
    S.manualLeave = false;
    S.mode = opts.mode === "firebase" ? "firebase" : "peer";
    S.role = "host";
    S.roomCode = sanitizeRoomCode(opts.roomCode) || generateRoomCode();
    if (opts.playerName) savePlayerName(opts.playerName);
    if (opts.profile !== undefined) S.profile = cleanJson(opts.profile);
    if (!isRec) S.peers = {};
    S.lastOpts = cleanJson({
      _role: "host",
      mode: S.mode,
      roomCode: S.roomCode,
      playerName: S.playerName,
      profile: S.profile,
      firebaseConfig: opts.firebaseConfig || S.fbCfg || null
    });
    setStatus("connecting", "ルームを作成しています...");
    var task = S.mode === "firebase"
      ? fbCreateHost(S.roomCode, opts.firebaseConfig, isRec)
      : peerCreateHost(S.roomCode);
    return task.catch(function (err) {
      cleanupAdapters();
      if (!isRec) setStatus("error", err.message || "ルーム作成に失敗しました");
      throw err;
    });
  }

  function joinRoom(opts) {
    opts = opts || {};
    var code = sanitizeRoomCode(opts.roomCode);
    if (!code || code.length < 4) {
      return Promise.reject(new Error("ルームコードを入力してください（4文字以上）"));
    }
    var isRec = !!opts._isReconnect;
    cleanupAdapters();
    S.manualLeave = false;
    S.mode = opts.mode === "firebase" ? "firebase" : "peer";
    S.role = "guest";
    S.roomCode = code;
    if (opts.playerName) savePlayerName(opts.playerName);
    if (opts.profile !== undefined) S.profile = cleanJson(opts.profile);
    S.lastOpts = cleanJson({
      _role: "guest",
      mode: S.mode,
      roomCode: S.roomCode,
      playerName: S.playerName,
      profile: S.profile,
      firebaseConfig: opts.firebaseConfig || S.fbCfg || null
    });
    setStatus("connecting", "ルーム " + code + " に接続しています...");
    var task = S.mode === "firebase"
      ? fbJoinGuest(code, opts.firebaseConfig)
      : peerJoinGuest(code);
    return task.catch(function (err) {
      cleanupAdapters();
      if (!isRec) setStatus("error", err.message || "ルーム参加に失敗しました");
      throw err;
    });
  }

  function leaveRoom(reason) {
    S.manualLeave = true;
    var msg = reason || "ルームから退出しました";
    if (S.role === "host" && S.roomCode) {
      rawBroadcast("__mp_host_close", { reason: "ホストがルームを閉じました" }, null);
      if (S.mode === "firebase" && S.fbDb) {
        try {
          S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/meta/active").set(false);
        } catch (_) { void _; }
      }
    } else if (S.role === "guest" && S.roomCode) {
      rawSendToHost("__mp_leave", { clientId: S.clientId, reason: msg });
    }
    setTimeout(cleanupAdapters, 120);
    clearLastSession();
    S.role = null;
    S.roomCode = "";
    S.hostId = "";
    S.peers = {};
    S.lastOpts = null;
    S.reconnectCount = 0;
    setStatus("idle", msg);
    emitPeers();
  }

  function kickPeer(clientId, reason) {
    if (S.role !== "host" || !clientId || clientId === S.clientId) return false;
    var p = S.peers[clientId];
    if (!p) return false;
    rawSendToClient(clientId, "__mp_kick", { reason: reason || "ホストにより退出されました" });
    var conn = S.conns[clientId];
    if (conn) {
      setTimeout(function () { try { conn.close(); } catch (_) { void _; } }, 150);
      delete S.conns[clientId];
    }
    delete S.peers[clientId];
    if (S.mode === "firebase" && S.fbDb && S.roomCode) {
      try {
        S.fbDb.ref("sl_mp_rooms/" + S.roomCode + "/peers/" + clientId).remove();
      } catch (_) { void _; }
    }
    emit("peer_leave", { clientId: clientId, peer: cleanJson(p), temporary: false });
    hostBroadcastPeers();
    return true;
  }

  function updateProfile(patch) {
    patch = patch || {};
    if (patch.name) savePlayerName(patch.name);
    if (patch.profile !== undefined) S.profile = cleanJson(patch.profile);
    if (S.status !== "connected") return;
    if (S.role === "host") {
      upsertPeer({
        clientId: S.clientId,
        name: S.playerName,
        role: "host",
        status: "online",
        profile: S.profile
      });
      hostBroadcastPeers();
    } else if (S.role === "guest") {
      rawSendToHost("__mp_profile", { name: S.playerName, profile: S.profile });
    }
  }

  function sendToHost(type, payload) {
    if (S.status !== "connected") return false;
    if (S.role === "host") {
      dispatchLocal(S.clientId, type, payload);
      return true;
    }
    return rawSendToHost(type, payload);
  }

  function sendToClient(clientId, type, payload) {
    if (S.status !== "connected" || S.role !== "host") return false;
    if (clientId === S.clientId) {
      dispatchLocal(S.clientId, type, payload);
      return true;
    }
    return rawSendToClient(clientId, type, payload);
  }

  function broadcast(type, payload, opts) {
    if (S.status !== "connected" || S.role !== "host") return false;
    opts = opts || {};
    rawBroadcast(type, payload, opts.excludeClientId || null);
    if (opts.includeSelf) dispatchLocal(S.clientId, type, payload);
    return true;
  }

  function buildInviteUrl(opts) {
    opts = opts || {};
    var code = sanitizeRoomCode(opts.roomCode || S.roomCode);
    var mode = opts.mode || S.mode || "peer";
    var loc = global.location;
    var base = loc ? (loc.origin + loc.pathname) : "https://example.com/";
    var params = [];
    if (code) params.push("mp_room=" + encodeURIComponent(code));
    params.push("mp_mode=" + encodeURIComponent(mode));
    if (mode === "firebase") {
      var cfg = validateFirebaseConfig(opts.firebaseConfig || S.fbCfg || getSavedFirebaseConfig());
      if (cfg) {
        try {
          params.push("mp_fb=" + encodeURIComponent(b64UrlEncode(JSON.stringify(cfg))));
        } catch (_) { void _; }
      }
    }
    return base + "#" + params.join("&");
  }

  function parseInviteFromUrl(searchStr) {
    var rawLoc = searchStr !== undefined ? String(searchStr) : (((global.location && global.location.hash) || "") || ((global.location && global.location.search) || ""));
    var qs = rawLoc.replace(/^[#?]/, "");
    if (!qs || qs.indexOf("mp_room=") === -1) return null;
    try {
      var sp = new URLSearchParams(qs);
      var code = sanitizeRoomCode(sp.get("mp_room"));
      if (!code) return null;
      var mode = sp.get("mp_mode") === "firebase" ? "firebase" : "peer";
      var fbCfg = null;
      var fbRaw = sp.get("mp_fb");
      if (fbRaw && fbRaw.length <= 4096) {
        try { fbCfg = validateFirebaseConfig(b64UrlDecode(fbRaw)); } catch (_) { void _; }
      }
      return { roomCode: code, mode: mode, firebaseConfig: fbCfg };
    } catch (_) { return null; }
  }

  function reconnectNow() {
    if (!S.lastOpts) return Promise.reject(new Error("再接続先のセッションがありません"));
    S.manualLeave = false;
    S.reconnectCount = 0;
    if (S.reconnectTimer) { clearTimeout(S.reconnectTimer); S.reconnectTimer = null; }
    var opts = cleanJson(S.lastOpts);
    opts._isReconnect = true;
    return opts._role === "host" ? createRoom(opts) : joinRoom(opts);
  }

  function wakeCheck() {
    if (S.manualLeave || !S.role || !S.roomCode) return;
    if (S.status === "connected") {
      if (S.mode === "peer" && S.peer && S.peer.disconnected) {
        try { S.peer.reconnect(); } catch (_) { void _; }
      }
      if (S.role === "guest") {
        if (S.mode === "peer" && (!S.hostConn || !S.hostConn.open)) {
          scheduleReconnect("スリープ復帰のため再接続中...");
        } else {
          rawSendToHost("__mp_ping", { t: now() });
        }
      }
    } else if (S.status === "reconnecting" || S.status === "error") {
      reconnectNow().catch(function (e) { void e; });
    }
  }

  if (global.document && global.document.addEventListener) {
    global.document.addEventListener("visibilitychange", function () {
      if (global.document.visibilityState === "visible") wakeCheck();
    });
  }
  if (global.addEventListener) {
    global.addEventListener("online", wakeCheck);
  }

  MP.MAX_PLAYERS = MAX_PLAYERS;
  MP.Transport = {
    MAX_PLAYERS: MAX_PLAYERS,
    createRoom: createRoom,
    joinRoom: joinRoom,
    leaveRoom: leaveRoom,
    kickPeer: kickPeer,
    updateProfile: updateProfile,
    sendToHost: sendToHost,
    sendToClient: sendToClient,
    broadcast: broadcast,
    on: on,
    off: off,
    getPeers: getPeersArray,
    getState: function () {
      return {
        status: S.status,
        message: S.statusMsg,
        mode: S.mode,
        role: S.role,
        roomCode: S.roomCode,
        clientId: S.clientId,
        hostId: S.hostId,
        playerName: S.playerName,
        peers: getPeersArray()
      };
    },
    isOnline: function () { return S.status === "connected" && !!S.roomCode; },
    isHost: function () { return S.status === "connected" && S.role === "host"; },
    isGuest: function () { return S.status === "connected" && S.role === "guest"; },
    generateRoomCode: generateRoomCode,
    sanitizeRoomCode: sanitizeRoomCode,
    buildInviteUrl: buildInviteUrl,
    parseInviteFromUrl: parseInviteFromUrl,
    getSavedFirebaseConfig: getSavedFirebaseConfig,
    saveFirebaseConfig: saveFirebaseConfig,
    clearFirebaseConfig: clearFirebaseConfig,
    validateFirebaseConfig: validateFirebaseConfig,
    getSavedIceServers: getSavedIceServers,
    saveIceServers: saveIceServers,
    getSavedPlayerName: getSavedPlayerName,
    savePlayerName: savePlayerName,
    getLastSession: getLastSession,
    clearLastSession: clearLastSession,
    reconnectNow: reconnectNow
  };
})(window);
