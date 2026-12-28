/* V16_GROUP_GATHER_CHAT_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16GroupChat && SL.V16GroupChat._ver === 1) return;

  var CHAT_PASS = "pass123";
  var STYLE_ID = "v16-grp-style";
  var DOCK_ID = "v16-field-group-dock";
  var MODAL_ID = "v16-grp-modal";
  var REQ_MODAL_ID = "v16-gather-req-modal";
  var PASS_MODAL_ID = "v16-chat-pass-modal";
  var WARN_MODAL_ID = "v16-chat-warn-modal";
  var CHAT_MODAL_ID = "v16-chat-modal";

  var STORE_GROUP_KEY = "sl_v16_group_meta_v1";
  var STORE_CHAT_MSG_KEY = "sl_v16_chat_messages_v1";
  var STORE_SUBMIT_LOG_KEY = "sl_v16_teacher_submitted_log_v1";
  var STORE_AGREE_KEY = "sl_v16_chat_responsibility_agreed_v1";
  var STORE_CHAT_GAS_KEY = "sl_v16_teacher_chat_gas_url_v1";

  var WARN_TEXT =
    "ここでのコメントのやり取りは、安全上の理由等から、やり取りをした時間や内容など、すべての情報が投稿した瞬間に先生に提出されます。削除しても先生への提出は取り消せません。";

  var state = {
    groupName: "",
    groupCode: "",
    leaderId: "",
    leaderName: "",
    selectedMemberIds: {},
    chatUnlocked: false,
    chatAgreed: false,
    chatScope: "intra", // intra(グループ内) | inter(グループ間)
    titleTapCount: 0,
    titleTapLastAt: 0,
    statusMsg: "",
    boundTransport: false,
    bc: null
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function safeCall(fn, fb) {
    try { return typeof fn === "function" ? fn() : fb; } catch (_) { return fb; }
  }

  function toast(msg) {
    try { if (SL.UI && SL.UI.showToast) SL.UI.showToast(msg); } catch (e) { void e; }
  }

  function playSE(name) {
    try { if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE(name); } catch (e) { void e; }
  }

  function getT() { return (SL.MP && SL.MP.Transport) || null; }
  function getF() { return (SL.MP && SL.MP.Field) || null; }

  function getLocalInfo() {
    var T = getT();
    var ts = T && T.getState ? T.getState() : {};
    var gs = safeCall(function () { return SL.State && SL.State.get(); }, null) || {};
    var heroName = safeCall(function () { return SL.State && SL.State.getHeroName(); }, "") ||
      (gs.party && gs.party[0] && gs.party[0].name) || ts.playerName || "プレイヤー";
    var cid = ts.clientId || "local_self";
    return {
      clientId: cid,
      name: ts.playerName || heroName,
      grade: gs.playerGrade || "",
      online: !!(T && T.isOnline && T.isOnline()),
      isHost: !!(T && T.isHost && T.isHost()),
      roomCode: ts.roomCode || state.groupCode || "",
      hostId: ts.hostId || cid,
      mapId: gs.mapId || "manabia_town",
      x: typeof gs.x === "number" ? gs.x : 7,
      y: typeof gs.y === "number" ? gs.y : 7,
      dir: gs.dir || "down"
    };
  }

  function getMapLabel(mapId) {
    try {
      if (SL.Maps && SL.Maps.get) {
        var m = SL.Maps.get(mapId);
        if (m && m.name) return m.name;
      }
    } catch (e) { void e; }
    return mapId || "現在の場所";
  }

  function getMembers() {
    var me = getLocalInfo();
    var T = getT();
    var list = [];
    var seen = Object.create(null);

    function addMember(cid, name, isSelf, isHost) {
      if (!cid || seen[cid]) return;
      seen[cid] = true;
      list.push({
        clientId: cid,
        name: name || ("メンバー" + (list.length + 1)),
        isSelf: !!isSelf,
        isHost: !!isHost
      });
    }

    addMember(me.clientId, me.name, true, me.isHost || !me.online);
    if (T && typeof T.getPeers === "function") {
      var peers = T.getPeers() || [];
      for (var i = 0; i < peers.length; i++) {
        var p = peers[i];
        if (!p || !p.clientId) continue;
        addMember(p.clientId, p.name || p.playerName || p.clientId.slice(0, 8), p.clientId === me.clientId, p.clientId === me.hostId);
      }
    }
    return list;
  }

  function getLeaderInfo() {
    var members = getMembers();
    var F = getF();
    var fLeader = F && F.getLeaderClientId ? F.getLeaderClientId() : "";
    var lid = state.leaderId || fLeader || (members[0] ? members[0].clientId : "");
    var found = members.find(function (m) { return m.clientId === lid; }) || members[0];
    if (found) {
      state.leaderId = found.clientId;
      state.leaderName = found.name;
      return found;
    }
    return { clientId: "", name: "未設定", isSelf: true };
  }

  function loadPersisted() {
    try {
      if (typeof localStorage === "undefined") return;
      var gm = localStorage.getItem(STORE_GROUP_KEY);
      if (gm) {
        var pg = JSON.parse(gm);
        if (pg && typeof pg === "object") {
          state.groupName = pg.groupName || "";
          state.groupCode = pg.groupCode || "";
          state.leaderId = pg.leaderId || "";
          state.leaderName = pg.leaderName || "";
        }
      }
      state.chatAgreed = localStorage.getItem(STORE_AGREE_KEY) === "1";
    } catch (e) { void e; }
  }

  function saveGroupMeta() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORE_GROUP_KEY, JSON.stringify({
          groupName: state.groupName,
          groupCode: state.groupCode,
          leaderId: state.leaderId,
          leaderName: state.leaderName
        }));
      }
    } catch (e) { void e; }
  }

  function loadChatMessages() {
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(STORE_CHAT_MSG_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveChatMessages(list) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORE_CHAT_MSG_KEY, JSON.stringify(list.slice(-150)));
      }
    } catch (e) { void e; }
  }

  function loadSubmittedAuditLog() {
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(STORE_SUBMIT_LOG_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function appendSubmittedAuditLog(record) {
    // 削除機能からは一切消去できない不変の先生提出ログ
    var log = loadSubmittedAuditLog();
    log.push(record);
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORE_SUBMIT_LOG_KEY, JSON.stringify(log.slice(-500)));
      }
    } catch (e) { void e; }
  }

  function getTeacherEndpoint() {
    try {
      if (typeof localStorage !== "undefined") {
        var custom = localStorage.getItem(STORE_CHAT_GAS_KEY);
        if (custom && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(custom.trim())) return custom.trim();
      }
      if (SL.V14StudyInquiry100 && typeof SL.V14StudyInquiry100.getSheetEndpoint === "function") {
        var ep = SL.V14StudyInquiry100.getSheetEndpoint();
        if (ep && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/i.test(String(ep).trim())) return String(ep).trim();
      }
    } catch (e) { void e; }
    return "";
  }

  function submitChatToTeacherImmediately(record) {
    appendSubmittedAuditLog(record);
    var endpoint = getTeacherEndpoint();
    if (!endpoint || typeof fetch !== "function") {
      return { sentRemote: false, savedAudit: true };
    }
    var _nowP150 = Date.now();
    submitChatToTeacherImmediately._ts = (submitChatToTeacherImmediately._ts || []).filter(function (t) { return _nowP150 - t < 60000; });
    if (submitChatToTeacherImmediately._ts.length >= 20) {
      return { sentRemote: false, savedAudit: true, rateLimited: true };
    }
    submitChatToTeacherImmediately._ts.push(_nowP150);
    try {
      var _chatCtrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var _chatTimer = _chatCtrl ? setTimeout(function () { try { _chatCtrl.abort(); } catch (e) { void e; } }, 10000) : null;
      var _chatOpts = {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          recordType: "group_chat_submission",
          submittedAt: record.submittedAt,
          groupCode: record.groupCode,
          groupName: record.groupName,
          scope: record.scope,
          senderId: record.senderId,
          senderName: record.senderName,
          grade: record.grade,
          text: record.text,
          messageId: record.id,
          irrevocable: true
        })
      };
      if (_chatCtrl) _chatOpts.signal = _chatCtrl.signal;
      fetch(endpoint, _chatOpts)
        .then(function () { if (_chatTimer) clearTimeout(_chatTimer); })
        .catch(function () { if (_chatTimer) clearTimeout(_chatTimer); });
      return { sentRemote: true, savedAudit: true };
    } catch (_) {
      return { sentRemote: false, savedAudit: true };
    }
  }

  // ============================================================
  // ネットワーク送受信（既存 SL.MP.Transport + BroadcastChannel 無料構成）
  // ============================================================
  function dispatchPacket(type, payload, targetIds) {
    var T = getT();
    var me = getLocalInfo();
    var packet = Object.assign({
      fromId: me.clientId,
      fromName: me.name,
      groupCode: me.roomCode || state.groupCode || "LOCAL",
      groupName: state.groupName || (me.roomCode ? ("グループ " + me.roomCode) : "マイグループ"),
      at: Date.now()
    }, payload || {});

    if (T && T.isOnline && T.isOnline()) {
      if (T.isHost && T.isHost()) {
        if (Array.isArray(targetIds)) {
          targetIds.forEach(function (cid) {
            if (cid && cid !== me.clientId && T.sendToClient) T.sendToClient(cid, type, packet);
          });
        } else if (T.broadcast) {
          T.broadcast(type, packet);
        }
      } else if (T.sendToHost) {
        T.sendToHost("v16_grp_relay", { subType: type, targetIds: targetIds || "ALL", payload: packet });
      }
    }

    // 同一ブラウザ別タブやグループ間通信の無料フォールバック(BroadcastChannel)
    try {
      if (state.bc && typeof state.bc.postMessage === "function") {
        state.bc.postMessage({ type: type, targetIds: targetIds || "ALL", payload: packet });
      }
    } catch (e) { void e; }
  }

  function applyLocalWarp(dest) {
    if (!dest || !dest.mapId) return false;
    var x = typeof dest.x === "number" ? dest.x : 7;
    var y = typeof dest.y === "number" ? dest.y : 7;
    var dir = dest.dir || "down";
    try {
      if (SL.Engine && typeof SL.Engine.warpTo === "function") {
        SL.Engine.warpTo(dest.mapId, x, y, dir);
      } else if (SL.State && typeof SL.State.get === "function") {
        var gs = SL.State.get();
        if (gs) { gs.mapId = dest.mapId; gs.x = x; gs.y = y; gs.dir = dir; }
      }
      var F = getF();
      if (F && typeof F.updateLocalPosition === "function") {
        F.updateLocalPosition({ mapId: dest.mapId, x: x, y: y, dir: dir }, { force: true });
      }
      playSE("zoom");
      return true;
    } catch (_) { return false; }
  }

  function showOptionalGatherConfirm(req) {
    if (typeof document === "undefined" || !document.body) return;
    closeById(REQ_MODAL_ID);
    ensureStyles();

    var ov = document.createElement("div");
    ov.id = REQ_MODAL_ID;
    ov.className = "v16-grp-ov";
    _setContent(ov, _el("div", { className: "v16-grp-card", style: "max-width:440px;" }, [
      _el("div", { className: "v16-grp-head" }, [_el("strong", null, "📍 メンバー集合のお知らせ（任意）")]),
      _el("div", { style: "font-size:13.5px;line-height:1.7;margin:8px 0 12px;color:#f1f5f9;" }, [
        _el("strong", null, req.fromName || "リーダー"),
        " さんから集合のお誘いが届きました。",
        _el("br"),
        "集合場所：",
        _el("strong", { style: "color:#fde047;" }, req.mapName || getMapLabel(req.mapId))
      ]),
      _el("div", { style: "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;" }, [
        _el("button", { type: "button", id: "v16-greq-yes", className: "v16-grp-btn primary" }, "✅ 集合する"),
        _el("button", { type: "button", id: "v16-greq-no", className: "v16-grp-btn sec" }, "✕ いまはやめておく")
      ])
    ]));
    document.body.appendChild(ov);

    var bYes = ov.querySelector("#v16-greq-yes");
    var bNo = ov.querySelector("#v16-greq-no");
    if (bYes) bYes.addEventListener("click", function () {
      closeById(REQ_MODAL_ID);
      applyLocalWarp(req);
      toast("📍 " + (req.mapName || getMapLabel(req.mapId)) + " に集合しました！");
      dispatchPacket("v16_gather_reply", { accepted: true, requestId: req.requestId || "" }, [req.fromId]);
    });
    if (bNo) bNo.addEventListener("click", function () {
      closeById(REQ_MODAL_ID);
      toast("集合リクエストを見送りました");
      dispatchPacket("v16_gather_reply", { accepted: false, requestId: req.requestId || "" }, [req.fromId]);
    });
  }

  function handleIncomingPacket(type, pl) {
    if (!type || !pl) return;
    var me = getLocalInfo();

    // ホストの中継処理（ゲストリーダーからの送信を他メンバーへ転送）
    if (type === "v16_grp_relay") {
      var T = getT();
      if (T && T.isHost && T.isHost() && pl.subType && pl.payload) {
        var sub = pl.subType, inner = pl.payload, tids = pl.targetIds;
        if (Array.isArray(tids)) {
          tids.forEach(function (cid) {
            if (cid === me.clientId) handleIncomingPacket(sub, inner);
            else if (cid !== inner.fromId && T.sendToClient) T.sendToClient(cid, sub, inner);
          });
        } else {
          if (inner.fromId !== me.clientId) handleIncomingPacket(sub, inner);
          if (T.broadcast) T.broadcast(sub, inner);
        }
      }
      return;
    }

    if (pl.fromId && pl.fromId === me.clientId) return;

    if (type === "v16_gather_cmd") {
      var targets = pl.targetIds;
      var isTarget = (targets === "ALL") || (Array.isArray(targets) && targets.indexOf(me.clientId) !== -1);
      if (!isTarget) return;
      if (pl.force) {
        applyLocalWarp(pl);
        toast("📍 " + (pl.fromName || "リーダー") + " により " + (pl.mapName || getMapLabel(pl.mapId)) + " へ集合しました！");
      } else {
        showOptionalGatherConfirm(pl);
      }
      return;
    }

    if (type === "v16_gather_reply") {
      toast((pl.fromName || "メンバー") + (pl.accepted ? " が集合しました！" : " は集合を見送りました"));
      return;
    }

    if (type === "v16_leader_set") {
      if (pl.leaderId) {
        state.leaderId = pl.leaderId;
        state.leaderName = pl.leaderName || "";
        if (pl.groupName) state.groupName = pl.groupName;
        saveGroupMeta();
        toast("👑 グループリーダーが「" + (state.leaderName || "新リーダー") + "」に決まりました！");
        refreshOpenModal();
      }
      return;
    }

    if (type === "v16_chat_msg") {
      var list = loadChatMessages();
      if (!list.some(function (m) { return m.id === pl.id; })) {
        list.push(pl);
        saveChatMessages(list);
      }
      if (document.getElementById(CHAT_MODAL_ID)) renderChatModal();
      return;
    }

    if (type === "v16_chat_del") {
      var msgs = loadChatMessages();
      var changed = false;
      for (var i = 0; i < msgs.length; i++) {
        if (msgs[i].id === pl.id) { msgs[i].deletedInView = true; changed = true; }
      }
      if (changed) {
        saveChatMessages(msgs);
        if (document.getElementById(CHAT_MODAL_ID)) renderChatModal();
      }
    }
  }

  function bindNetwork() {
    if (!state.boundTransport) {
      var T = getT();
      if (T && typeof T.on === "function") {
        state.boundTransport = true;
        T.on("message", function (pkt) {
          if (!pkt) return;
          var pl = pkt.payload || pkt.data || {};
          if (pl && typeof pl === "object" && !pl.fromId && pkt.from) {
            pl = Object.assign({ fromId: pkt.from }, pl);
          }
          handleIncomingPacket(pkt.type, pl);
        });
        T.on("peers", function () { refreshOpenModal(); });
        T.on("status", function () { refreshOpenModal(); });
      }
    }
    if (!state.bc && typeof BroadcastChannel === "function") {
      try {
        state.bc = new BroadcastChannel("sl_v16_group_gather_chat_v1");
        state.bc.onmessage = function (ev) { // Phase 154
          var d = ev && ev.data;
          if (!d || typeof d !== "object" || typeof d.type !== "string" || !d.type || d.type.length > 64) return;
          if (d.type === "__proto__" || d.type === "constructor" || d.type === "prototype") return;
          var payload = d.payload;
          var sec = (typeof window !== "undefined" && window.SL && window.SL.V24SecurityDefense) ? window.SL.V24SecurityDefense : null;
          if (payload && typeof payload === "object" && sec && typeof sec.stripForbiddenKeys === "function") {
            payload = sec.stripForbiddenKeys(payload);
          }
          handleIncomingPacket(d.type, payload);
        };
      } catch (e) { void e; }
    }
  }

  // ============================================================
  // 公開アクション（グループ作成 / 参加 / リーダー決定 / 集合4パターン）
  // ============================================================
  function createGroup(groupNameInput) {
    var me = getLocalInfo();
    var T = getT();
    var gName = String(groupNameInput || "").trim() || (me.name + "のグループ");
    state.groupName = gName;

    if (T && typeof T.createRoom === "function") {
      try {
        var fbCfg = (typeof T.getSavedFirebaseConfig === "function") ? T.getSavedFirebaseConfig() : null;
        var useMode = fbCfg ? "firebase" : "peer";
        var taskC = T.createRoom({ playerName: me.name, mode: useMode, firebaseConfig: fbCfg });
        var code = (T.getState && T.getState().roomCode) || (taskC && taskC.roomCode) || ("GRP" + String(Math.floor(1000 + Math.random() * 9000)));
        state.groupCode = code;
        if (taskC && typeof taskC.then === "function") {
          taskC.then(function () {
            var stNow = T.getState && T.getState();
            if (stNow && stNow.roomCode) { state.groupCode = stNow.roomCode; saveGroupMeta(); }
            state.statusMsg = "✅ グループ『" + state.groupName + "』に接続完了！（コード：" + state.groupCode + "）";
            refreshOpenModal();
          }).catch(function (err) {
            state.statusMsg = "⚠️ ルーム作成エラー：" + (err && err.message ? err.message : "接続失敗");
            refreshOpenModal();
          });
        }
      } catch (_) {
        state.groupCode = "GRP" + String(Math.floor(1000 + Math.random() * 9000));
      }
    } else {
      state.groupCode = "GRP" + String(Math.floor(1000 + Math.random() * 9000));
    }

    state.leaderId = me.clientId;
    state.leaderName = me.name;
    saveGroupMeta();
    state.statusMsg = "✅ グループ『" + state.groupName + "』を作成しました！（コード：" + state.groupCode + "）";
    playSE("fanfare");
    toast(state.statusMsg);
    return { ok: true, groupName: state.groupName, groupCode: state.groupCode, leaderId: state.leaderId };
  }

  function joinGroup(roomCodeInput) {
    var T = getT();
    var raw = String(roomCodeInput || "").trim().toUpperCase();
    var code = (T && typeof T.sanitizeRoomCode === "function") ? T.sanitizeRoomCode(raw) : raw;
    if (!code || code.length < 4) {
      state.statusMsg = "⚠️ 参加するグループコード（4文字以上）を入力してください。";
      return { ok: false, msg: state.statusMsg };
    }
    var me = getLocalInfo();
    state.groupCode = code;
    if (!state.groupName) state.groupName = "グループ " + code;
    if (T && typeof T.joinRoom === "function") {
      try {
        var fbCfg = (typeof T.getSavedFirebaseConfig === "function") ? T.getSavedFirebaseConfig() : null;
        var useMode = fbCfg ? "firebase" : "peer";
        var taskJ = T.joinRoom({ roomCode: code, playerName: me.name, mode: useMode, firebaseConfig: fbCfg });
        if (taskJ && typeof taskJ.then === "function") {
          taskJ.then(function () {
            state.statusMsg = "✅ グループ『" + code + "』に参加しました！";
            refreshOpenModal();
          }).catch(function (err) {
            state.statusMsg = "⚠️ 参加エラー：" + (err && err.message ? err.message : "接続失敗");
            refreshOpenModal();
          });
        }
      } catch (e) { void e; }
    }
    saveGroupMeta();
    state.statusMsg = "🔗 グループ『" + code + "』への参加を開始しました！";
    playSE("confirm");
    toast(state.statusMsg);
    return { ok: true, groupCode: code };
  }

  function setLeader(clientId) {
    var members = getMembers();
    var tgt = members.find(function (m) { return m.clientId === clientId; });
    if (!tgt) return { ok: false, msg: "対象メンバーが見つかりません。" };
    state.leaderId = tgt.clientId;
    state.leaderName = tgt.name;
    saveGroupMeta();
    dispatchPacket("v16_leader_set", {
      leaderId: tgt.clientId,
      leaderName: tgt.name,
      groupName: state.groupName
    }, "ALL");
    state.statusMsg = "👑 リーダーを「" + tgt.name + "」に決定しました！";
    playSE("spark");
    toast(state.statusMsg);
    return { ok: true, leader: tgt };
  }

  function gatherMembers(opts) {
    opts = opts || {};
    var force = !!opts.force;
    var mode = opts.mode === "selected" ? "selected" : "all";
    var me = getLocalInfo();
    var F = getF();

    // 集合地点：自分の現在位置（または指定位置）
    var loc = (F && F.getLocalPosition && F.getLocalPosition()) || {};
    var mapId = opts.mapId || loc.mapId || me.mapId;
    var x = typeof opts.x === "number" ? opts.x : (typeof loc.x === "number" ? loc.x : me.x);
    var y = typeof opts.y === "number" ? opts.y : (typeof loc.y === "number" ? loc.y : me.y);
    var dir = opts.dir || loc.dir || me.dir || "down";
    var mapName = getMapLabel(mapId);

    var targetIds = "ALL";
    if (mode === "selected") {
      var picked = Array.isArray(opts.targetIds)
        ? opts.targetIds.slice()
        : Object.keys(state.selectedMemberIds).filter(function (k) { return !!state.selectedMemberIds[k]; });
      if (!picked.length) {
        state.statusMsg = "⚠️ 集合させるメンバーにチェックを入れてください。";
        playSE("wrong");
        return { ok: false, msg: state.statusMsg };
      }
      targetIds = picked;
    }

    var reqId = "g_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    var payload = {
      requestId: reqId,
      force: force,
      mode: mode,
      targetIds: targetIds,
      mapId: mapId,
      mapName: mapName,
      x: x,
      y: y,
      dir: dir
    };

    // 既存 SL.MP.Field.summonAllToMe とも併用可能な場合は通知（全員集合時）
    dispatchPacket("v16_gather_cmd", payload, targetIds);

    var modeLabel = (mode === "all" ? "全員" : ("指定メンバー(" + targetIds.length + "名)")) +
      (force ? "を【強制】で" : "へ【任意】の");
    state.statusMsg = "📍 " + modeLabel + "集合コマンドを送信しました（集合先：" + mapName + "）";
    playSE(force ? "zoom" : "confirm");
    toast(state.statusMsg);
    return { ok: true, payload: payload };
  }

  // ============================================================
  // チャット機能（通常は非表示・pass123 で解放・初回同意必須・即時先生提出）
  // ============================================================
  function verifyChatPassword(inputPw) {
    if (String(inputPw || "") === CHAT_PASS) {
      state.chatUnlocked = true;
      return true;
    }
    return false;
  }

  function lockChat() {
    state.chatUnlocked = false;
    closeById(CHAT_MODAL_ID);
    closeById(WARN_MODAL_ID);
    closeById(PASS_MODAL_ID);
    refreshOpenModal();
  }

  function postChatMessage(text, scope) {
    if (!state.chatUnlocked) return { ok: false, msg: "パスワード認証が必要です。" };
    if (!state.chatAgreed) return { ok: false, msg: "「責任をもって投稿します」への同意が必要です。" };
    var body = String(text || "").trim();
    if (!body) return { ok: false, msg: "メッセージを入力してください。" };
    if (body.length > 400) body = body.slice(0, 400);

    var me = getLocalInfo();
    var sc = scope === "inter" ? "inter" : "intra";
    var nowIso = new Date().toISOString();
    var nowLocal = new Date().toLocaleString("ja-JP");
    var rec = {
      id: "cm_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      scope: sc,
      groupCode: me.roomCode || state.groupCode || "SOLO",
      groupName: state.groupName || "マイグループ",
      senderId: me.clientId,
      senderName: me.name,
      grade: me.grade,
      text: body,
      submittedAt: nowIso,
      displayTime: nowLocal,
      deletedInView: false
    };

    // 投稿した瞬間に先生へ即時提出（削除しても取り消せない）
    var subRes = submitChatToTeacherImmediately(rec);

    var list = loadChatMessages();
    list.push(rec);
    saveChatMessages(list);
    dispatchPacket("v16_chat_msg", rec, "ALL");
    playSE("confirm");
    return { ok: true, record: rec, submission: subRes };
  }

  function deleteChatMessageFromView(msgId) {
    var list = loadChatMessages();
    var found = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === msgId) {
        list[i].deletedInView = true;
        found = true;
      }
    }
    if (found) {
      saveChatMessages(list);
      dispatchPacket("v16_chat_del", { id: msgId }, "ALL");
      toast("画面から削除しました（※先生への提出記録は取り消されません）");
    }
    return found;
  }

  // ============================================================
  // UI スタイル・モーダル描画
  // ============================================================
  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + DOCK_ID + "{position:absolute;top:6px;left:6px;z-index:26;display:flex;gap:5px;flex-wrap:wrap;pointer-events:auto;}",
      "#" + DOCK_ID + ".hidden{display:none !important;}",
      ".v16-dock-btn{padding:5px 9px;border-radius:9px;border:1.5px solid #38bdf8;background:rgba(15,23,42,.86);color:#f8fafc;font-size:11.5px;font-weight:800;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.45);backdrop-filter:blur(2px);}",
      ".v16-dock-btn.gather{border-color:#fde047;color:#fef08a;}",
      ".v16-dock-btn:hover{filter:brightness(1.15);}",
      ".v16-grp-ov{position:fixed;inset:0;z-index:2147482900;background:rgba(2,6,23,.82);display:flex;align-items:center;justify-content:center;padding:12px;backdrop-filter:blur(3px);font-family:system-ui,-apple-system,sans-serif;}",
      ".v16-grp-card{width:min(640px,96vw);max-height:92dvh;overflow-y:auto;border-radius:16px;border:2px solid #38bdf8;background:linear-gradient(165deg,#0f172a,#1e293b);color:#f8fafc;padding:15px 16px;box-shadow:0 18px 50px rgba(0,0,0,.68);}",
      ".v16-grp-head{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid rgba(148,163,184,.32);padding-bottom:8px;margin-bottom:10px;}",
      ".v16-grp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;}",
      ".v16-grp-tab{padding:6px 12px;border-radius:999px;border:1.5px solid #475569;background:#1e293b;color:#cbd5e1;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v16-grp-tab.active{border-color:#fde047;background:#0369a1;color:#fff;}",
      ".v16-grp-box{background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.3);border-radius:12px;padding:10px 12px;margin-bottom:10px;}",
      ".v16-grp-btn{padding:8px 12px;border-radius:9px;border:1.5px solid #38bdf8;background:#0284c7;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;}",
      ".v16-grp-btn.primary{border-color:#4ade80;background:#15803d;}",
      ".v16-grp-btn.warn{border-color:#f97316;background:#c2410c;}",
      ".v16-grp-btn.gold{border-color:#fde047;background:linear-gradient(135deg,#d97706,#b45309);}",
      ".v16-grp-btn.sec{border-color:#64748b;background:#334155;color:#e2e8f0;}",
      ".v16-grp-in{width:100%;padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#020617;color:#f8fafc;font-size:13px;}",
      ".v16-mem-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(30,41,59,.75);border:1px solid rgba(148,163,184,.25);margin-bottom:6px;flex-wrap:wrap;}",
      ".v16-gather-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:8px;}",
      ".v16-chat-log{height:240px;overflow-y:auto;background:#020617;border:1px solid #334155;border-radius:10px;padding:8px;margin-bottom:8px;}",
      ".v16-chat-item{padding:6px 8px;border-radius:8px;background:rgba(30,41,59,.85);border:1px solid rgba(148,163,184,.25);margin-bottom:6px;font-size:12.5px;}",
      "@media (max-width:600px){.v16-dock-btn{font-size:10.5px;padding:4px 7px;}.v16-grp-card{padding:12px;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function closeById(id) {
    if (typeof document === "undefined") return;
    var el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  var currentModalTab = "group"; // group | gather | leader

  function refreshOpenModal() {
    if (typeof document !== "undefined" && document.getElementById(MODAL_ID)) {
      openMainModal(currentModalTab);
    }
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

  function openMainModal(tab) {
    if (typeof document === "undefined" || !document.body) return false;
    bindNetwork();
    ensureStyles();
    if (tab) currentModalTab = tab;
    closeById(MODAL_ID);

    var me = getLocalInfo();
    var members = getMembers();
    var leader = getLeaderInfo();
    var mapName = getMapLabel(me.mapId);

    function buildMemberRows() {
      return members.map(function (m) {
        var isL = m.clientId === leader.clientId;
        var checked = !!state.selectedMemberIds[m.clientId];
        return _el("div", { className: "v16-mem-row" }, [
          _el("label", { style: "display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;" }, [
            _el("input", { type: "checkbox", className: "v16-mem-chk", "data-cid": m.clientId, checked: checked, disabled: !!m.isSelf }),
            _el("span", null, [
              _el("strong", null, m.name || ""),
              m.isSelf ? "（自分）" : null,
              isL ? " " : null,
              isL ? _el("span", { style: "color:#fde047;" }, "👑リーダー") : null
            ])
          ]),
          _el("button", { type: "button", className: "v16-grp-btn gold", style: "padding:4px 9px;font-size:11.5px;", "data-set-leader": m.clientId, disabled: isL }, isL ? "👑 現リーダー" : "👑 リーダーにする")
        ]);
      });
    }

    var bodyNodes = [];
    if (currentModalTab === "group") {
      bodyNodes = [
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "font-weight:800;color:#fde047;margin-bottom:6px;" }, "🆕 グループを作成する"),
          _el("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" }, [
            _el("input", { id: "v16-grp-name-in", className: "v16-grp-in", style: "flex:1;min-width:170px;", value: state.groupName || "", placeholder: "グループ名（例：1班・星チーム）" }),
            _el("button", { type: "button", id: "v16-btn-create-grp", className: "v16-grp-btn primary" }, "👥 グループを作成")
          ]),
          me.roomCode ? _el("div", { style: "margin-top:6px;font-size:12px;color:#7dd3fc;" }, [
            "現在のグループコード：",
            _el("strong", { style: "color:#fef08a;font-size:14px;" }, me.roomCode),
            "（オンライン：" + (me.online ? "接続中" : "待機中") + "）"
          ]) : null
        ]),
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "font-weight:800;color:#93c5fd;margin-bottom:6px;" }, "🔗 グループに参加する（コード入力）"),
          _el("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" }, [
            _el("input", { id: "v16-grp-code-in", className: "v16-grp-in", style: "flex:1;min-width:150px;", value: "", placeholder: "グループコードを入力" }),
            _el("button", { type: "button", id: "v16-btn-join-grp", className: "v16-grp-btn" }, "🔗 参加する")
          ])
        ]),
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;" }, [
            _el("strong", { style: "color:#fde047;" }, "👑 現在のリーダー：" + (leader.name || "") + "（メンバー " + members.length + "名）"),
            _el("button", { type: "button", id: "v16-go-leader-tab", className: "v16-grp-btn gold", style: "padding:5px 10px;font-size:12px;" }, "👑 リーダーを決める")
          ]),
          buildMemberRows()
        ])
      ];
    } else if (currentModalTab === "gather") {
      bodyNodes = [
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "font-size:12.5px;color:#bae6fd;margin-bottom:6px;" }, [
            "集合先：",
            _el("strong", null, mapName),
            "（現在地） ／ リーダー：",
            _el("strong", { style: "color:#fde047;" }, leader.name || "")
          ]),
          _el("div", { className: "v16-gather-grid" }, [
            _el("button", { type: "button", id: "v16-g-all-force", className: "v16-grp-btn warn" }, "⚡ 全員を強制的に集合させる"),
            _el("button", { type: "button", id: "v16-g-sel-force", className: "v16-grp-btn warn" }, "🎯 指定メンバーを強制的に集合"),
            _el("button", { type: "button", id: "v16-g-all-opt", className: "v16-grp-btn primary" }, "🔔 全員に任意で集合を呼びかける"),
            _el("button", { type: "button", id: "v16-g-sel-opt", className: "v16-grp-btn" }, "✉️ 指定メンバーに任意で集合を呼ぶ")
          ]),
          _el("div", { style: "margin-top:8px;display:flex;justify-content:center;" }, [
            _el("button", { type: "button", id: "v16-g-leader-btn", className: "v16-grp-btn gold" }, "👑 リーダーを決める")
          ])
        ]),
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "font-size:12px;font-weight:800;color:#fde047;margin-bottom:6px;" }, "☑️ 指定集合するメンバーを選択（チェックを入れて上の「指定メンバー」ボタンを押す）"),
          buildMemberRows()
        ])
      ];
    } else {
      bodyNodes = [
        _el("div", { className: "v16-grp-box" }, [
          _el("div", { style: "font-weight:800;color:#fde047;margin-bottom:6px;" }, "👑 グループリーダーを決める"),
          _el("div", { style: "font-size:12px;color:#cbd5e1;margin-bottom:8px;" }, [
            "現在のリーダー：",
            _el("strong", null, leader.name || ""),
            _el("br"),
            "メンバー右側の「リーダーにする」ボタンを押すと全メンバーへ反映されます。"
          ]),
          buildMemberRows()
        ])
      ];
    }

    var unlockedChatBtn = state.chatUnlocked
      ? _el("button", { type: "button", id: "v16-open-unlocked-chat", className: "v16-grp-btn", style: "padding:5px 10px;font-size:11.5px;" }, "💬 チャットを開く")
      : null;

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.className = "v16-grp-ov";
    _setContent(ov, _el("div", { className: "v16-grp-card" }, [
      _el("div", { className: "v16-grp-head" }, [
        _el("strong", { id: "v16-grp-modal-title", style: "font-size:16px;color:#fef08a;cursor:default;" }, "👥 グループ作成・メンバー集合"),
        _el("div", { style: "display:flex;gap:6px;align-items:center;" }, [
          unlockedChatBtn,
          _el("button", { type: "button", id: "v16-grp-close", className: "v16-grp-btn sec" }, "✕ とじる")
        ])
      ]),
      _el("div", { className: "v16-grp-tabs" }, [
        _el("button", { type: "button", className: "v16-grp-tab" + (currentModalTab === "group" ? " active" : ""), "data-gtab": "group" }, "👥 グループ作成・参加"),
        _el("button", { type: "button", className: "v16-grp-tab" + (currentModalTab === "gather" ? " active" : ""), "data-gtab": "gather" }, "📍 メンバー集合"),
        _el("button", { type: "button", className: "v16-grp-tab" + (currentModalTab === "leader" ? " active" : ""), "data-gtab": "leader" }, "👑 リーダー決定")
      ]),
      state.statusMsg ? _el("div", { style: "padding:7px 10px;border-radius:9px;background:rgba(14,116,144,.32);border:1px solid #38bdf8;color:#fef08a;font-size:12px;font-weight:700;margin-bottom:8px;" }, state.statusMsg) : null,
      bodyNodes
    ]));

    document.body.appendChild(ov);

    var closeB = ov.querySelector("#v16-grp-close");
    if (closeB) closeB.addEventListener("click", function () { closeById(MODAL_ID); });

    // 非表示チャット解放トリガー（タイトル5連タップ）
    var ttl = ov.querySelector("#v16-grp-modal-title");
    if (ttl) ttl.addEventListener("click", function () {
      var now = Date.now();
      if (now - state.titleTapLastAt > 1800) state.titleTapCount = 0;
      state.titleTapLastAt = now;
      state.titleTapCount++;
      if (state.titleTapCount >= 5) {
        state.titleTapCount = 0;
        openChatEntry();
      }
    });

    var chatBtn = ov.querySelector("#v16-open-unlocked-chat");
    if (chatBtn) chatBtn.addEventListener("click", function () { openChatEntry(); });

    ov.querySelectorAll("[data-gtab]").forEach(function (b) {
      b.addEventListener("click", function () {
        playSE("cursor");
        openMainModal(b.getAttribute("data-gtab"));
      });
    });

    var cBtn = ov.querySelector("#v16-btn-create-grp");
    if (cBtn) cBtn.addEventListener("click", function () {
      var inp = ov.querySelector("#v16-grp-name-in");
      createGroup(inp ? inp.value : "");
      openMainModal("group");
    });

    var jBtn = ov.querySelector("#v16-btn-join-grp");
    if (jBtn) jBtn.addEventListener("click", function () {
      var inp = ov.querySelector("#v16-grp-code-in");
      joinGroup(inp ? inp.value : "");
      openMainModal("group");
    });

    var goL1 = ov.querySelector("#v16-go-leader-tab");
    if (goL1) goL1.addEventListener("click", function () { openMainModal("leader"); });
    var goL2 = ov.querySelector("#v16-g-leader-btn");
    if (goL2) goL2.addEventListener("click", function () { openMainModal("leader"); });

    ov.querySelectorAll(".v16-mem-chk").forEach(function (chk) {
      chk.addEventListener("change", function () {
        var cid = chk.getAttribute("data-cid");
        state.selectedMemberIds[cid] = !!chk.checked;
      });
    });

    ov.querySelectorAll("[data-set-leader]").forEach(function (b) {
      b.addEventListener("click", function () {
        setLeader(b.getAttribute("data-set-leader"));
        openMainModal(currentModalTab);
      });
    });

    var gAF = ov.querySelector("#v16-g-all-force");
    if (gAF) gAF.addEventListener("click", function () { gatherMembers({ mode: "all", force: true }); openMainModal("gather"); });
    var gSF = ov.querySelector("#v16-g-sel-force");
    if (gSF) gSF.addEventListener("click", function () { gatherMembers({ mode: "selected", force: true }); openMainModal("gather"); });
    var gAO = ov.querySelector("#v16-g-all-opt");
    if (gAO) gAO.addEventListener("click", function () { gatherMembers({ mode: "all", force: false }); openMainModal("gather"); });
    var gSO = ov.querySelector("#v16-g-sel-opt");
    if (gSO) gSO.addEventListener("click", function () { gatherMembers({ mode: "selected", force: false }); openMainModal("gather"); });

    return true;
  }

  // --- チャット解放フロー：パスワード(pass123) → 初回警告ポップアップ → チャット本体 ---
  function openChatEntry() {
    if (!state.chatUnlocked) {
      openPasswordModal();
      return;
    }
    if (!state.chatAgreed) {
      openResponsibilityWarningModal();
      return;
    }
    renderChatModal();
  }

  function openPasswordModal() {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    closeById(PASS_MODAL_ID);
    var ov = document.createElement("div");
    ov.id = PASS_MODAL_ID;
    ov.className = "v16-grp-ov";
    _setContent(ov, _el("div", { className: "v16-grp-card", style: "max-width:380px;" }, [
      _el("div", { className: "v16-grp-head" }, [
        _el("strong", null, "🔒 チャット機能パスワード認証"),
        _el("button", { type: "button", id: "v16-pw-close", className: "v16-grp-btn sec" }, "✕")
      ]),
      _el("div", { style: "font-size:12.5px;color:#cbd5e1;margin-bottom:8px;" }, "チャット機能を利用するにはパスワードを入力してください。"),
      _el("input", { id: "v16-pw-in", type: "password", className: "v16-grp-in", placeholder: "パスワードを入力" }),
      _el("div", { id: "v16-pw-err", style: "font-size:12px;color:#fca5a5;margin-top:6px;min-height:16px;" }),
      _el("div", { style: "display:flex;gap:8px;justify-content:flex-end;margin-top:8px;" }, [
        _el("button", { type: "button", id: "v16-pw-ok", className: "v16-grp-btn primary" }, "認証して開く")
      ])
    ]));
    document.body.appendChild(ov);

    var cl = ov.querySelector("#v16-pw-close");
    if (cl) cl.addEventListener("click", function () { closeById(PASS_MODAL_ID); });
    var okB = ov.querySelector("#v16-pw-ok");
    if (okB) okB.addEventListener("click", function () {
      var inp = ov.querySelector("#v16-pw-in");
      var errEl = ov.querySelector("#v16-pw-err");
      if (verifyChatPassword(inp ? inp.value : "")) {
        closeById(PASS_MODAL_ID);
        openChatEntry();
      } else {
        playSE("wrong");
        if (errEl) errEl.textContent = "パスワードが違います。";
      }
    });
    return true;
  }

  function openResponsibilityWarningModal() {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    closeById(WARN_MODAL_ID);
    var ov = document.createElement("div");
    ov.id = WARN_MODAL_ID;
    ov.className = "v16-grp-ov";
    _setContent(ov, _el("div", { className: "v16-grp-card", style: "max-width:480px;border-color:#f97316;" }, [
      _el("div", { className: "v16-grp-head" }, [_el("strong", { style: "color:#fde047;" }, "⚠️ チャット利用前の大切な確認")]),
      _el("div", { id: "v16-chat-warn-body", style: "font-size:14px;line-height:1.8;color:#fff;background:rgba(124,45,18,.45);border:1px solid #fb923c;border-radius:10px;padding:12px;margin-bottom:14px;" }, WARN_TEXT),
      _el("div", { style: "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;" }, [
        _el("button", { type: "button", id: "v16-warn-agree", className: "v16-grp-btn primary" }, "責任をもって投稿します"),
        _el("button", { type: "button", id: "v16-warn-cancel", className: "v16-grp-btn sec" }, "やめる")
      ])
    ]));
    document.body.appendChild(ov);

    var agreeB = ov.querySelector("#v16-warn-agree");
    if (agreeB) agreeB.addEventListener("click", function () {
      state.chatAgreed = true;
      try { if (typeof localStorage !== "undefined") localStorage.setItem(STORE_AGREE_KEY, "1"); } catch (e) { void e; }
      closeById(WARN_MODAL_ID);
      renderChatModal();
    });
    var canB = ov.querySelector("#v16-warn-cancel");
    if (canB) canB.addEventListener("click", function () { closeById(WARN_MODAL_ID); });
    return true;
  }

  function renderChatModal() {
    if (typeof document === "undefined" || !document.body) return false;
    if (!state.chatUnlocked) { openPasswordModal(); return false; }
    if (!state.chatAgreed) { openResponsibilityWarningModal(); return false; }
    ensureStyles();
    closeById(CHAT_MODAL_ID);

    var me = getLocalInfo();
    var allMsgs = loadChatMessages();
    var filtered = allMsgs.filter(function (m) {
      if (m.deletedInView) return false;
      if (state.chatScope === "intra") return m.scope === "intra" && (!me.roomCode || !m.groupCode || m.groupCode === me.roomCode || m.groupCode === state.groupCode || m.groupCode === "SOLO");
      return m.scope === "inter";
    });
    var endpoint = getTeacherEndpoint();
    var auditCount = loadSubmittedAuditLog().length;

    var msgNodes = filtered.length
      ? filtered.map(function (m) {
          var canDel = m.senderId === me.clientId;
          return _el("div", { className: "v16-chat-item" }, [
            _el("div", { style: "display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#93c5fd;margin-bottom:2px;" }, [
              _el("span", null, [
                _el("strong", null, m.senderName || ""),
                m.scope === "inter" ? " [" + String(m.groupName || m.groupCode || "") + "]" : null,
                " ／ " + String(m.displayTime || m.submittedAt || "")
              ]),
              canDel ? _el("button", { type: "button", "data-del-msg": m.id, style: "background:none;border:none;color:#fca5a5;cursor:pointer;font-size:11px;" }, "削除") : null
            ]),
            _el("div", { style: "color:#f8fafc;white-space:pre-wrap;word-break:break-word;" }, m.text || "")
          ]);
        })
      : [_el("div", { style: "text-align:center;color:#94a3b8;padding:30px 8px;font-size:12.5px;" }, "まだコメントはありません。")];

    var ov = document.createElement("div");
    ov.id = CHAT_MODAL_ID;
    ov.className = "v16-grp-ov";
    _setContent(ov, _el("div", { className: "v16-grp-card" }, [
      _el("div", { className: "v16-grp-head" }, [
        _el("strong", { style: "color:#fef08a;" }, "💬 グループチャット（提出記録：" + String(auditCount) + "件）"),
        _el("div", { style: "display:flex;gap:6px;" }, [
          _el("button", { type: "button", id: "v16-chat-lock", className: "v16-grp-btn sec" }, "🔒 非表示に戻す"),
          _el("button", { type: "button", id: "v16-chat-close", className: "v16-grp-btn sec" }, "✕")
        ])
      ]),
      _el("div", { className: "v16-grp-tabs" }, [
        _el("button", { type: "button", className: "v16-grp-tab" + (state.chatScope === "intra" ? " active" : ""), "data-cscope": "intra" }, "👥 グループ内チャット"),
        _el("button", { type: "button", className: "v16-grp-tab" + (state.chatScope === "inter" ? " active" : ""), "data-cscope": "inter" }, "🌐 グループ間チャット")
      ]),
      _el("div", { style: "font-size:11px;color:#fde68a;margin-bottom:6px;" }, "※すべての投稿は送信した瞬間に先生へ自動提出されます（シート連携：" + (endpoint ? "接続済" : "ローカル監査保存中") + "）。"),
      _el("div", { className: "v16-chat-log", id: "v16-chat-log" }, msgNodes),
      _el("div", { style: "display:flex;gap:6px;" }, [
        _el("input", { id: "v16-chat-in", className: "v16-grp-in", placeholder: "メッセージを入力…" }),
        _el("button", { type: "button", id: "v16-chat-send", className: "v16-grp-btn primary", style: "white-space:nowrap;" }, "送信")
      ])
    ]));
    document.body.appendChild(ov);

    var cl = ov.querySelector("#v16-chat-close");
    if (cl) cl.addEventListener("click", function () { closeById(CHAT_MODAL_ID); });
    var lk = ov.querySelector("#v16-chat-lock");
    if (lk) lk.addEventListener("click", function () { lockChat(); });

    ov.querySelectorAll("[data-cscope]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.chatScope = b.getAttribute("data-cscope");
        renderChatModal();
      });
    });

    ov.querySelectorAll("[data-del-msg]").forEach(function (b) {
      b.addEventListener("click", function () {
        deleteChatMessageFromView(b.getAttribute("data-del-msg"));
        renderChatModal();
      });
    });

    var sendB = ov.querySelector("#v16-chat-send");
    if (sendB) sendB.addEventListener("click", function () {
      var inp = ov.querySelector("#v16-chat-in");
      var r = postChatMessage(inp ? inp.value : "", state.chatScope);
      if (r.ok) renderChatModal();
      else toast(r.msg);
    });
    return true;
  }

  // ============================================================
  // フィールド画面の常設ボタン配置（「グループ作成」「メンバー集合」のみ表示）
  // ============================================================
  function shouldShowFieldDock() {
    if (typeof document === "undefined") return false;
    var titleOv = document.getElementById("title-overlay");
    if (titleOv && !titleOv.classList.contains("hidden") && titleOv.style.display !== "none") return false;
    var battleOv = document.getElementById("battle-overlay");
    if (battleOv && battleOv.classList && battleOv.classList.contains("open")) return false;
    var endOv = document.getElementById("ending-overlay");
    if (endOv && endOv.classList && endOv.classList.contains("open")) return false;
    if (SL.V16Epilogue && SL.V16Epilogue.isOpen && SL.V16Epilogue.isOpen()) return false;
    return true;
  }

  function syncDockVisibility() {
    var dock = document.getElementById(DOCK_ID);
    if (!dock || !dock.classList) return;
    var shouldHide = !shouldShowFieldDock();
    if (shouldHide && !dock.classList.contains("hidden")) dock.classList.add("hidden");
    else if (!shouldHide && dock.classList.contains("hidden")) dock.classList.remove("hidden");
  }

  function mountFieldDock() {
    if (typeof document === "undefined" || !document.body) return;
    ensureStyles();
    if (!document.getElementById(DOCK_ID)) {
      var host = document.querySelector(".stage-wrap") || document.body;
      var dock = document.createElement("div");
      dock.id = DOCK_ID;
      _setContent(dock, [
        _el("button", { type: "button", id: "v16-btn-field-group", className: "v16-dock-btn", title: "グループ作成・参加・リーダー設定" }, "👥 グループ作成"),
        _el("button", { type: "button", id: "v16-btn-field-gather", className: "v16-dock-btn gather", title: "メンバーを1か所に集める（強制／任意／リーダー決定）" }, "📍 メンバー集合")
      ]);
      host.appendChild(dock);

      var bGrp = dock.querySelector("#v16-btn-field-group");
      var bGat = dock.querySelector("#v16-btn-field-gather");
      if (bGrp) bGrp.addEventListener("click", function () { playSE("cursor"); openMainModal("group"); });
      if (bGat) bGat.addEventListener("click", function () { playSE("cursor"); openMainModal("gather"); });
    }
    syncDockVisibility();
  }

  function installHiddenShortcut() {
    if (typeof window === "undefined" || !window.addEventListener) return;
    window.addEventListener("keydown", function (e) {
      if (!e) return;
      // Alt + Shift + C で非表示チャット（パスワード入力）を呼び出し
      if (e.altKey && e.shiftKey && (e.key === "C" || e.key === "c" || e.code === "KeyC")) {
        e.preventDefault();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        openChatEntry();
      }
    }, true);
  }

  function init() {
    loadPersisted();
    bindNetwork();
    mountFieldDock();
    installHiddenShortcut();
    if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.body) {
      var dockSyncTimer = null;
      var dockSyncBusy = false;
      var mo = null;
      function runDockSync() {
        dockSyncTimer = null;
        if (dockSyncBusy) return;
        dockSyncBusy = true;
        try {
          mountFieldDock();
        } finally {
          if (mo && typeof mo.takeRecords === "function") {
            try { mo.takeRecords(); } catch (e) { void e; }
          }
          dockSyncBusy = false;
        }
      }
      mo = new MutationObserver(function () {
        if (dockSyncBusy || dockSyncTimer) return;
        dockSyncTimer = setTimeout(runDockSync, 30);
      });
      mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else setTimeout(init, 40);
  }

  SL.V16GroupChat = {
    _ver: 1,
    WARN_TEXT: WARN_TEXT,
    openGroupModal: function () { return openMainModal("group"); },
    openGatherModal: function () { return openMainModal("gather"); },
    openLeaderModal: function () { return openMainModal("leader"); },
    createGroup: createGroup,
    joinGroup: joinGroup,
    setLeader: setLeader,
    getLeaderInfo: getLeaderInfo,
    gatherMembers: gatherMembers,
    openChatWithPassword: openChatEntry,
    verifyChatPassword: verifyChatPassword,
    lockChat: lockChat,
    postChatMessage: postChatMessage,
    deleteChatMessageFromView: deleteChatMessageFromView,
    getSubmittedAuditLog: loadSubmittedAuditLog,
    _handleIncomingPacket: handleIncomingPacket,
    isChatUnlocked: function () { return !!state.chatUnlocked; }
  };
})();
/* V16_GROUP_GATHER_CHAT_END */
