/* Star Lineage Online Multiplayer Party Manager v1.0
 * - Mixed battle roster: human friends (up to 6) + recruited monsters
 * - Party/wagon ordering & 1-step swap
 * - Monster command controller: defaults to first human player in battle order,
 *   switchable via button (manual / cycle / auto_first / per-monster override)
 * - Automatic fallback when assigned controller is away/offline
 */
(function (global) {
  "use strict";

  var SL = (global.SL = global.SL || {});
  var MP = (SL.MP = SL.MP || {});

  var DEFAULT_MAX_BATTLE = 6;
  var MIN_BATTLE_LIMIT = 1;
  var MAX_BATTLE_LIMIT = 8;

  function clean(val) {
    if (val === undefined) return null;
    try { return JSON.parse(JSON.stringify(val)); } catch (_) { return null; }
  }

  function clamp(n, lo, hi) {
    var v = Number(n);
    if (!isFinite(v)) v = lo;
    return Math.max(lo, Math.min(hi, Math.floor(v)));
  }

  function normNum(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : fallback;
  }

  function ok(extra) {
    return Object.assign({ ok: true }, extra || {});
  }

  function fail(msg, code) {
    return { ok: false, code: code || "ERR", error: String(msg || "操作に失敗しました") };
  }

  function getT() {
    return MP.Transport || null;
  }

  function getLocalClientId() {
    var T = getT();
    if (T && T.getState) return T.getState().clientId || "local";
    return "local";
  }

  function isHostMode() {
    var T = getT();
    if (!T || !T.isOnline || !T.isOnline()) return true; // offline/local authority
    return !!T.isHost();
  }

  function isGuestMode() {
    var T = getT();
    return !!(T && T.isOnline && T.isOnline() && T.isGuest && T.isGuest());
  }

  function findIndexById(arr, mpId) {
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].mpId === mpId) return i;
    }
    return -1;
  }

  function detectIsMonster(u, opts) {
    opts = opts || {};
    if (opts.kind === "player") return false;
    if (opts.kind === "monster") return true;
    if (!u || typeof u !== "object") return false;
    if (u.kind === "player" || u._mpKind === "player" || u.isHero === true) return false;
    if (u.kind === "monster" || u._mpKind === "monster" || u.isMonster === true || u.type === "monster") return true;
    if (opts.isHeroSlot) return false;
    if (u.species && !u.isHuman && u.role !== "hero" && u.role !== "player") return true;
    if (u.monsterId && !u.isHuman && u.role !== "hero" && u.role !== "player") return true;
    return false;
  }

  var uidSeq = 1;
  function makeMonsterId(ownerId, raw, hintIdx) {
    var oid = String(ownerId || "host").replace(/[^a-zA-Z0-9_-]/g, "");
    if (raw && raw.mpId && String(raw.mpId).indexOf("mon:") === 0) return String(raw.mpId);
    if (raw && raw._mpId && String(raw._mpId).indexOf("mon:") === 0) return String(raw._mpId);
    var base = (raw && (raw.uid || raw.id || raw.monsterId || raw.species)) || ("m" + (hintIdx !== undefined ? hintIdx : 0));
    base = String(base).replace(/[^a-zA-Z0-9_\u3040-\u30ff\u4e00-\u9faf-]/g, "").slice(0, 24) || "m";
    return "mon:" + oid + ":" + base + "_" + (uidSeq++).toString(36);
  }

  function makePlayerId(clientId) {
    return "player:" + String(clientId || "local");
  }

  function copySafeFields(src) {
    var out = {};
    if (!src || typeof src !== "object") return out;
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.indexOf("__") === 0) continue;
      var v = src[k];
      if (typeof v === "function" || v === undefined) continue;
      if (v !== null && typeof v === "object") {
        var c = clean(v);
        if (c !== null) out[k] = c;
      } else {
        out[k] = v;
      }
    }
    return out;
  }

  function normalizeUnit(raw, opts) {
    opts = opts || {};
    var base = copySafeFields(raw);
    var isMon = detectIsMonster(raw, opts);
    var ownerId = String(opts.ownerId || base.ownerId || base._mpOwnerId || getLocalClientId());
    var mpId = opts.mpId
      ? String(opts.mpId)
      : (isMon ? makeMonsterId(ownerId, base, opts.hintIdx) : makePlayerId(ownerId));
    var lv = Math.max(1, Math.floor(normNum(base.lv, 1)));
    var maxHp = Math.max(1, Math.floor(normNum(base.maxHp, 30)));
    var hp = clamp(normNum(base.hp, maxHp), 0, maxHp);
    var maxMp = Math.max(0, Math.floor(normNum(base.maxMp, 10)));
    var mp = clamp(normNum(base.mp, maxMp), 0, maxMp);
    var maxIp = Math.max(1, Math.floor(normNum(base.maxIp, 4 + Math.floor(lv / 4))));
    var ip = clamp(normNum(base.ip, maxIp), 0, maxIp);
    var name = String(opts.name || base.name || (isMon ? (base.species || "モンスター") : "ゆうしゃ")).slice(0, 14);

    base.mpId = mpId;
    base.kind = isMon ? "monster" : "player";
    base.isMonster = isMon;
    base.ownerId = ownerId;
    base.ownerName = String(opts.ownerName || base.ownerName || (isMon ? "" : name)).slice(0, 12);
    base.status = isMon ? "online" : (opts.status || base.status || "online");
    base.name = name;
    base.lv = lv;
    base.hp = hp;
    base.maxHp = maxHp;
    base.mp = mp;
    base.maxMp = maxMp;
    base.ip = ip;
    base.maxIp = maxIp;
    base.atk = Math.max(1, Math.floor(normNum(base.atk, 10)));
    base.def = Math.max(0, Math.floor(normNum(base.def, 6)));
    base.spd = Math.max(1, Math.floor(normNum(base.spd, 8)));
    base.exp = Math.max(0, Math.floor(normNum(base.exp, 0)));
    if (base.nextExp !== undefined) base.nextExp = Math.max(1, Math.floor(normNum(base.nextExp, 20)));
    base.skills = Array.isArray(base.skills) ? base.skills.slice() : [];
    base._mpId = mpId;
    base._mpKind = base.kind;
    base._mpOwnerId = ownerId;
    base._mpStatus = base.status;
    return base;
  }

  function toLocalUnit(mpUnit) {
    var u = copySafeFields(mpUnit);
    u._mpId = mpUnit.mpId;
    u._mpKind = mpUnit.kind;
    u._mpOwnerId = mpUnit.ownerId;
    u._mpStatus = mpUnit.status;
    u.isMonster = mpUnit.kind === "monster";
    return u;
  }

  function makeDefaultPlayerUnit(clientId, name, profile) {
    var hero = (profile && profile.hero && typeof profile.hero === "object") ? profile.hero : null;
    if (hero) {
      return normalizeUnit(hero, {
        kind: "player",
        ownerId: clientId,
        mpId: makePlayerId(clientId),
        name: name || hero.name || "プレイヤー",
        status: "online"
      });
    }
    return normalizeUnit({
      name: name || "プレイヤー",
      role: "hero",
      lv: 1,
      hp: 36,
      maxHp: 36,
      mp: 12,
      maxMp: 12,
      ip: 4,
      maxIp: 4,
      atk: 12,
      def: 8,
      spd: 9,
      exp: 0,
      nextExp: 20,
      skills: []
    }, {
      kind: "player",
      ownerId: clientId,
      mpId: makePlayerId(clientId),
      status: "online"
    });
  }

  // ---- Canonical state ----
  var S = {
    version: 0,
    maxBattleSize: DEFAULT_MAX_BATTLE,
    party: [],
    wagon: [],
    controllerMode: "auto_first", // "auto_first" | "manual"
    manualControllerId: null,
    perMonsterControllers: {},    // { [monsterMpId]: clientId }
    allowGuestReorder: true,
    allowGuestControllerChange: true,
    soloSnapshot: null,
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
        if (global.console && console.error) console.error("[MP.Party]", ev, e);
      }
    }
  }

  function getSnapshot() {
    return clean({
      version: S.version,
      maxBattleSize: S.maxBattleSize,
      party: S.party,
      wagon: S.wagon,
      controllerMode: S.controllerMode,
      manualControllerId: S.manualControllerId,
      perMonsterControllers: S.perMonsterControllers,
      allowGuestReorder: S.allowGuestReorder,
      allowGuestControllerChange: S.allowGuestControllerChange
    });
  }

  function findUnit(mpId) {
    var i = findIndexById(S.party, mpId);
    if (i !== -1) return { unit: S.party[i], area: "party", index: i };
    var j = findIndexById(S.wagon, mpId);
    if (j !== -1) return { unit: S.wagon[j], area: "wagon", index: j };
    return null;
  }

  function getHumanUnits(opts) {
    opts = opts || {};
    var list = [];
    var seen = {};
    function scan(arr, area) {
      for (var i = 0; i < arr.length; i++) {
        var u = arr[i];
        if (!u || u.kind !== "player") continue;
        if (opts.onlyOnline && u.status !== "online") continue;
        if (opts.onlyAlive && u.hp <= 0) continue;
        if (seen[u.ownerId]) continue;
        seen[u.ownerId] = true;
        list.push({ unit: u, area: area, index: i });
      }
    }
    scan(S.party, "party");
    if (!opts.battleOnly) scan(S.wagon, "wagon");
    return list;
  }

  function hasHuman(clientId, onlyOnline) {
    if (!clientId) return false;
    var list = getHumanUnits({ onlyOnline: !!onlyOnline });
    for (var i = 0; i < list.length; i++) {
      if (list[i].unit.ownerId === clientId) return true;
    }
    return false;
  }

  function getHostIdFallback() {
    var T = getT();
    if (T && T.getState) {
      var st = T.getState();
      if (st.hostId) return st.hostId;
      if (st.clientId) return st.clientId;
    }
    var humans = getHumanUnits({});
    return humans.length ? humans[0].unit.ownerId : "local";
  }

  function findFirstHumanInOrder(opts) {
    opts = opts || {};
    var requireOnline = opts.requireOnline !== false;
    var preferAlive = !!opts.preferAlive;
    var i, u;
    if (preferAlive) {
      for (i = 0; i < S.party.length; i++) {
        u = S.party[i];
        if (u && u.kind === "player" && u.hp > 0 && (!requireOnline || u.status === "online")) {
          return u.ownerId;
        }
      }
    }
    for (i = 0; i < S.party.length; i++) {
      u = S.party[i];
      if (u && u.kind === "player" && (!requireOnline || u.status === "online")) {
        return u.ownerId;
      }
    }
    for (i = 0; i < S.wagon.length; i++) {
      u = S.wagon[i];
      if (u && u.kind === "player" && (!requireOnline || u.status === "online")) {
        return u.ownerId;
      }
    }
    if (requireOnline) {
      return findFirstHumanInOrder({ requireOnline: false, preferAlive: preferAlive });
    }
    return getHostIdFallback();
  }

  function sanitizeControllers() {
    if (S.manualControllerId && !hasHuman(S.manualControllerId, false)) {
      S.manualControllerId = null;
      S.controllerMode = "auto_first";
    }
    var nextPer = {};
    var keys = Object.keys(S.perMonsterControllers || {});
    for (var i = 0; i < keys.length; i++) {
      var mid = keys[i];
      var cid = S.perMonsterControllers[mid];
      var found = findUnit(mid);
      if (found && found.unit.kind === "monster" && hasHuman(cid, false)) {
        nextPer[mid] = cid;
      }
    }
    S.perMonsterControllers = nextPer;
  }

  /**
   * Returns clientId responsible for choosing/deciding attacks for a battle monster.
   * Priority:
   *  1. Per-monster override (if assigned and online when requireOnline !== false)
   *  2. Global manual controller (when controllerMode === "manual")
   *  3. First human player in battle party order (auto_first)
   *  4. Fallback to first online human player (so battle never freezes on disconnect)
   */
  function getEffectiveMonsterController(monsterMpId, opts) {
    opts = opts || {};
    var requireOnline = opts.requireOnline !== false;
    if (monsterMpId && S.perMonsterControllers[monsterMpId]) {
      var perCid = S.perMonsterControllers[monsterMpId];
      if (hasHuman(perCid, requireOnline)) return perCid;
    }
    if (S.controllerMode === "manual" && S.manualControllerId) {
      if (hasHuman(S.manualControllerId, requireOnline)) return S.manualControllerId;
    }
    return findFirstHumanInOrder({
      requireOnline: requireOnline,
      preferAlive: !!opts.preferAlive
    });
  }

  function getUnitController(mpId, opts) {
    opts = opts || {};
    var found = findUnit(mpId);
    if (!found) return getHostIdFallback();
    var u = found.unit;
    if (u.kind === "monster") {
      return getEffectiveMonsterController(u.mpId, opts);
    }
    if (opts.fallbackIfAway && u.status !== "online") {
      return findFirstHumanInOrder({ requireOnline: true });
    }
    return u.ownerId;
  }

  function canLocalControlUnit(mpId, opts) {
    return getUnitController(mpId, opts) === getLocalClientId();
  }

  function getControllerSummary() {
    var defaultId = findFirstHumanInOrder({ requireOnline: true });
    var effId = getEffectiveMonsterController(null, { requireOnline: true });
    var assignedId = S.controllerMode === "manual" ? S.manualControllerId : defaultId;
    var humans = getHumanUnits({});
    var nameMap = {};
    for (var i = 0; i < humans.length; i++) {
      nameMap[humans[i].unit.ownerId] = humans[i].unit.name;
    }
    return {
      mode: S.controllerMode,
      assignedClientId: assignedId,
      assignedName: nameMap[assignedId] || "",
      effectiveClientId: effId,
      effectiveName: nameMap[effId] || "",
      isFallback: !!(assignedId && effId && assignedId !== effId),
      firstInOrderClientId: defaultId,
      firstInOrderName: nameMap[defaultId] || "",
      perMonster: clean(S.perMonsterControllers),
      candidates: humans.map(function (h) {
        return {
          clientId: h.unit.ownerId,
          mpId: h.unit.mpId,
          name: h.unit.name,
          status: h.unit.status,
          area: h.area,
          index: h.index,
          isFirstInOrder: h.unit.ownerId === defaultId,
          isEffectiveController: h.unit.ownerId === effId
        };
      })
    };
  }

  function commit(reason, broadcast) {
    sanitizeControllers();
    S.version++;
    var snap = getSnapshot();
    if (broadcast !== false) {
      var T = getT();
      if (T && T.isHost && T.isHost()) {
        T.broadcast("mp_party_state", snap);
      }
    }
    emit("change", { reason: reason || "update", state: snap });
    return snap;
  }

  function applySnapshot(snap, reason) {
    if (!snap || typeof snap !== "object") return false;
    var ver = Number(snap.version);
    if (isFinite(ver) && ver < S.version && reason !== "force") return false;
    S.version = isFinite(ver) ? ver : S.version + 1;
    S.maxBattleSize = clamp(snap.maxBattleSize || DEFAULT_MAX_BATTLE, MIN_BATTLE_LIMIT, MAX_BATTLE_LIMIT);
    S.party = Array.isArray(snap.party) ? clean(snap.party) : [];
    S.wagon = Array.isArray(snap.wagon) ? clean(snap.wagon) : [];
    S.controllerMode = snap.controllerMode === "manual" ? "manual" : "auto_first";
    S.manualControllerId = snap.manualControllerId || null;
    S.perMonsterControllers = (snap.perMonsterControllers && typeof snap.perMonsterControllers === "object")
      ? clean(snap.perMonsterControllers)
      : {};
    S.allowGuestReorder = snap.allowGuestReorder !== false;
    S.allowGuestControllerChange = snap.allowGuestControllerChange !== false;
    sanitizeControllers();
    emit("change", { reason: reason || "sync", state: getSnapshot() });
    return true;
  }

  // ---- Host-side canonical mutations ----
  function checkPermission(actorId, category) {
    var localHost = getLocalClientId();
    if (!actorId || actorId === localHost) return true;
    var T = getT();
    if (T && T.getState && actorId === T.getState().hostId) return true;
    if (category === "reorder") return !!S.allowGuestReorder;
    if (category === "controller") return !!S.allowGuestControllerChange;
    if (category === "admin") return false;
    return false;
  }

  function executeHostAction(action, actorId) {
    if (!action || typeof action.op !== "string") return fail("不正な操作です");
    var op = action.op;
    var idx, dest, item, found;

    if (op === "move_up" || op === "move_down") {
      if (!checkPermission(actorId, "reorder")) return fail("並び替えはホストのみ許可されています", "FORBIDDEN");
      var areaArr = action.area === "wagon" ? S.wagon : S.party;
      idx = findIndexById(areaArr, action.mpId);
      if (idx === -1) return fail("対象メンバーが見つかりません");
      dest = op === "move_up" ? idx - 1 : idx + 1;
      if (dest < 0 || dest >= areaArr.length) return ok({ changed: false });
      item = areaArr[idx];
      areaArr[idx] = areaArr[dest];
      areaArr[dest] = item;
      commit(op);
      return ok({ changed: true, from: idx, to: dest });
    }

    if (op === "move_to") {
      if (!checkPermission(actorId, "reorder")) return fail("並び替えはホストのみ許可されています", "FORBIDDEN");
      var arr = action.area === "wagon" ? S.wagon : S.party;
      idx = findIndexById(arr, action.mpId);
      if (idx === -1) return fail("対象メンバーが見つかりません");
      dest = clamp(action.targetIdx, 0, arr.length - 1);
      if (idx === dest) return ok({ changed: false });
      item = arr.splice(idx, 1)[0];
      arr.splice(dest, 0, item);
      commit(op);
      return ok({ changed: true, from: idx, to: dest });
    }

    if (op === "swap") {
      if (!checkPermission(actorId, "reorder")) return fail("並び替えはホストのみ許可されています", "FORBIDDEN");
      var sArr = action.area === "wagon" ? S.wagon : S.party;
      var a = Number(action.idxA);
      var b = Number(action.idxB);
      if (!isFinite(a) || !isFinite(b) || a < 0 || b < 0 || a >= sArr.length || b >= sArr.length) {
        return fail("入替位置が範囲外です");
      }
      if (a === b) return ok({ changed: false });
      var tmp = sArr[a];
      sArr[a] = sArr[b];
      sArr[b] = tmp;
      commit(op);
      return ok({ changed: true });
    }

    if (op === "set_order") {
      if (!checkPermission(actorId, "reorder")) return fail("並び替えはホストのみ許可されています", "FORBIDDEN");
      var ids = Array.isArray(action.ids) ? action.ids : [];
      var targetArr = action.area === "wagon" ? S.wagon : S.party;
      var map = {};
      for (var i = 0; i < targetArr.length; i++) map[targetArr[i].mpId] = targetArr[i];
      var reordered = [];
      var used = {};
      for (var j = 0; j < ids.length; j++) {
        var id = ids[j];
        if (map[id] && !used[id]) {
          reordered.push(map[id]);
          used[id] = true;
        }
      }
      for (var k = 0; k < targetArr.length; k++) {
        if (!used[targetArr[k].mpId]) reordered.push(targetArr[k]);
      }
      if (action.area === "wagon") S.wagon = reordered;
      else S.party = reordered;
      commit(op);
      return ok({ changed: true });
    }

    if (op === "to_battle") {
      if (!checkPermission(actorId, "reorder")) return fail("編成変更はホストのみ許可されています", "FORBIDDEN");
      idx = findIndexById(S.wagon, action.mpId);
      if (idx === -1) return fail("待機メンバーに見つかりません");
      if (S.party.length >= S.maxBattleSize) {
        return fail("戦闘メンバーは最大" + S.maxBattleSize + "人までです（入替を使用してください）", "PARTY_FULL");
      }
      item = S.wagon.splice(idx, 1)[0];
      if (action.insertIdx !== undefined && action.insertIdx !== null) {
        var ins = clamp(action.insertIdx, 0, S.party.length);
        S.party.splice(ins, 0, item);
      } else {
        S.party.push(item);
      }
      commit(op);
      return ok({ changed: true });
    }

    if (op === "to_wagon") {
      if (!checkPermission(actorId, "reorder")) return fail("編成変更はホストのみ許可されています", "FORBIDDEN");
      idx = findIndexById(S.party, action.mpId);
      if (idx === -1) return fail("戦闘メンバーに見つかりません");
      if (S.party.length <= 1) return fail("戦闘メンバーは最低1人必要です", "MIN_PARTY");
      item = S.party.splice(idx, 1)[0];
      S.wagon.push(item);
      commit(op);
      return ok({ changed: true });
    }

    if (op === "swap_bw") {
      if (!checkPermission(actorId, "reorder")) return fail("編成変更はホストのみ許可されています", "FORBIDDEN");
      var bi = findIndexById(S.party, action.battleMpId);
      var wi = findIndexById(S.wagon, action.wagonMpId);
      if (bi === -1 || wi === -1) return fail("入替対象が見つかりません");
      var bUnit = S.party[bi];
      S.party[bi] = S.wagon[wi];
      S.wagon[wi] = bUnit;
      commit(op);
      return ok({ changed: true });
    }

    if (op === "set_controller") {
      if (!checkPermission(actorId, "controller")) return fail("操作担当の変更はホストのみ許可されています", "FORBIDDEN");
      var cid = action.clientId;
      if (!cid || cid === "auto") {
        S.controllerMode = "auto_first";
        S.manualControllerId = null;
        if (action.clearPerMonster) S.perMonsterControllers = {};
        commit(op);
        return ok({ changed: true, mode: "auto_first", effective: getEffectiveMonsterController(null) });
      }
      if (!hasHuman(cid, false)) return fail("指定されたプレイヤーが見つかりません");
      S.controllerMode = "manual";
      S.manualControllerId = cid;
      if (action.clearPerMonster) S.perMonsterControllers = {};
      commit(op);
      return ok({ changed: true, mode: "manual", effective: getEffectiveMonsterController(null) });
    }

    if (op === "cycle_controller") {
      if (!checkPermission(actorId, "controller")) return fail("操作担当の変更はホストのみ許可されています", "FORBIDDEN");
      var onlineHumans = getHumanUnits({ onlyOnline: true });
      var pool = onlineHumans.length ? onlineHumans : getHumanUnits({});
      if (!pool.length) return fail("担当可能なプレイヤーがいません");
      var cur = getEffectiveMonsterController(null, { requireOnline: onlineHumans.length > 0 });
      var curIdx = -1;
      for (var c = 0; c < pool.length; c++) {
        if (pool[c].unit.ownerId === cur) { curIdx = c; break; }
      }
      var next = pool[(curIdx + 1) % pool.length].unit.ownerId;
      S.controllerMode = "manual";
      S.manualControllerId = next;
      commit(op);
      return ok({ changed: true, mode: "manual", clientId: next, effective: getEffectiveMonsterController(null) });
    }

    if (op === "set_mon_controller") {
      if (!checkPermission(actorId, "controller")) return fail("操作担当の変更はホストのみ許可されています", "FORBIDDEN");
      found = findUnit(action.monsterMpId);
      if (!found || found.unit.kind !== "monster") return fail("対象モンスターが見つかりません");
      if (!action.clientId || action.clientId === "auto") {
        delete S.perMonsterControllers[action.monsterMpId];
      } else {
        if (!hasHuman(action.clientId, false)) return fail("指定されたプレイヤーが見つかりません");
        S.perMonsterControllers[action.monsterMpId] = action.clientId;
      }
      commit(op);
      return ok({ changed: true, effective: getEffectiveMonsterController(action.monsterMpId) });
    }

    if (op === "add_monster") {
      var owner = action.ownerId || actorId || getLocalClientId();
      if (owner !== actorId && !checkPermission(actorId, "admin")) {
        return fail("他プレイヤーのモンスターは追加できません", "FORBIDDEN");
      }
      var mon = normalizeUnit(action.unit || {}, {
        kind: "monster",
        ownerId: owner,
        ownerName: action.ownerName || ""
      });
      var existing = findUnit(mon.mpId);
      if (existing) {
        Object.assign(existing.unit, mon);
      } else if (action.preferBattle && S.party.length < S.maxBattleSize) {
        S.party.push(mon);
      } else {
        S.wagon.push(mon);
      }
      commit(op);
      return ok({ changed: true, mpId: mon.mpId, unit: clean(mon) });
    }

    if (op === "remove_monster") {
      found = findUnit(action.mpId);
      if (!found || found.unit.kind !== "monster") return fail("対象モンスターが見つかりません");
      if (found.unit.ownerId !== actorId && !checkPermission(actorId, "admin")) {
        return fail("このモンスターを外す権限がありません", "FORBIDDEN");
      }
      if (found.area === "party") {
        if (S.party.length <= 1) return fail("戦闘メンバーは最低1人必要です", "MIN_PARTY");
        S.party.splice(found.index, 1);
      } else {
        S.wagon.splice(found.index, 1);
      }
      delete S.perMonsterControllers[action.mpId];
      commit(op);
      return ok({ changed: true });
    }

    if (op === "set_max_size") {
      if (!checkPermission(actorId, "admin")) return fail("最大人数変更はホストのみ可能です", "FORBIDDEN");
      var nextMax = clamp(action.maxBattleSize, MIN_BATTLE_LIMIT, MAX_BATTLE_LIMIT);
      S.maxBattleSize = nextMax;
      while (S.party.length > S.maxBattleSize) {
        S.wagon.unshift(S.party.pop());
      }
      commit(op);
      return ok({ changed: true, maxBattleSize: S.maxBattleSize });
    }

    if (op === "set_settings") {
      if (!checkPermission(actorId, "admin")) return fail("設定変更はホストのみ可能です", "FORBIDDEN");
      if (action.allowGuestReorder !== undefined) S.allowGuestReorder = !!action.allowGuestReorder;
      if (action.allowGuestControllerChange !== undefined) {
        S.allowGuestControllerChange = !!action.allowGuestControllerChange;
      }
      commit(op);
      return ok({ changed: true });
    }

    return fail("未対応の操作です: " + op);
  }

  function dispatchAction(action) {
    if (isGuestMode()) {
      var T = getT();
      T.sendToHost("mp_party_action", action);
      return ok({ pending: true });
    }
    return executeHostAction(action, getLocalClientId());
  }

  // ---- Peer / GameState synchronization helpers ----
  function upsertPlayerPeer(peer, opts) {
    opts = opts || {};
    if (!peer || !peer.clientId) return null;
    var pid = makePlayerId(peer.clientId);
    var found = findUnit(pid);
    var stStr = peer.status || "online";
    if (found) {
      found.unit.status = stStr;
      found.unit._mpStatus = stStr;
      if (peer.name) {
        found.unit.name = String(peer.name).slice(0, 14);
        found.unit.ownerName = String(peer.name).slice(0, 12);
      }
      if (opts.overwriteStats && peer.profile && peer.profile.hero) {
        var upd = makeDefaultPlayerUnit(peer.clientId, peer.name, peer.profile);
        upd.status = stStr;
        upd._mpStatus = stStr;
        Object.assign(found.unit, upd);
      }
      return found.unit;
    }
    var created = makeDefaultPlayerUnit(peer.clientId, peer.name, peer.profile);
    created.status = stStr;
    created._mpStatus = stStr;
    if (S.party.length < S.maxBattleSize) S.party.push(created);
    else S.wagon.push(created);
    if (peer.profile && Array.isArray(peer.profile.monsters)) {
      var mons = peer.profile.monsters.slice(0, 6);
      for (var i = 0; i < mons.length; i++) {
        var m = normalizeUnit(mons[i], {
          kind: "monster",
          ownerId: peer.clientId,
          ownerName: created.name,
          hintIdx: i
        });
        if (!findUnit(m.mpId)) S.wagon.push(m);
      }
    }
    return created;
  }

  function removePlayerPeer(clientId, removeOwnedMonsters) {
    var pid = makePlayerId(clientId);
    var f = findUnit(pid);
    if (f) {
      if (f.area === "party") S.party.splice(f.index, 1);
      else S.wagon.splice(f.index, 1);
    }
    if (removeOwnedMonsters !== false) {
      S.party = S.party.filter(function (u) { return !(u.kind === "monster" && u.ownerId === clientId); });
      S.wagon = S.wagon.filter(function (u) { return !(u.kind === "monster" && u.ownerId === clientId); });
    }
    if (S.party.length === 0 && S.wagon.length > 0) {
      S.party.push(S.wagon.shift());
    }
  }

  function buildLocalProfileFromGameState(st, playerName) {
    if (!st || !Array.isArray(st.party)) return { hero: null, monsters: [] };
    var hero = st.party[0] ? copySafeFields(st.party[0]) : null;
    if (hero && playerName) hero.name = String(playerName).slice(0, 14);
    var mons = [];
    var i, u;
    for (i = 1; i < st.party.length; i++) {
      u = st.party[i];
      if (u && detectIsMonster(u, {})) mons.push(copySafeFields(u));
    }
    if (Array.isArray(st.wagon)) {
      for (i = 0; i < st.wagon.length; i++) {
        u = st.wagon[i];
        if (u && detectIsMonster(u, {})) mons.push(copySafeFields(u));
      }
    }
    return { hero: hero, monsters: mons.slice(0, 8) };
  }

  function saveSoloSnapshot(st) {
    if (!st) return false;
    if (S.soloSnapshot) return true; // already captured for current online session
    S.soloSnapshot = clean({
      party: Array.isArray(st.party) ? st.party : [],
      wagon: Array.isArray(st.wagon) ? st.wagon : [],
      savedAt: Date.now()
    });
    return true;
  }

  function restoreSoloSnapshot(st, opts) {
    opts = opts || {};
    if (!S.soloSnapshot) return false;
    var snap = clean(S.soloSnapshot);
    if (opts.mergeOwnProgress !== false && st) {
      var myCid = getLocalClientId();
      var myHero = findUnit(makePlayerId(myCid));
      if (myHero && snap.party[0]) {
        var keys = ["lv", "hp", "maxHp", "mp", "maxMp", "ip", "maxIp", "atk", "def", "spd", "exp", "nextExp", "skills"];
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          if (myHero.unit[k] !== undefined) snap.party[0][k] = clean(myHero.unit[k]);
        }
      }
      var allNow = S.party.concat(S.wagon);
      var myMonMap = {};
      for (var m = 0; m < allNow.length; m++) {
        var mu = allNow[m];
        if (mu && mu.kind === "monster" && mu.ownerId === myCid) {
          myMonMap[mu.name + "|" + (mu.species || "")] = mu;
        }
      }
      var updateMonList = function (arr) {
        for (var j = 0; j < arr.length; j++) {
          var orig = arr[j];
          if (!orig) continue;
          var hit = myMonMap[orig.name + "|" + (orig.species || "")];
          if (hit) {
            ["lv", "hp", "maxHp", "mp", "maxMp", "ip", "maxIp", "atk", "def", "spd", "exp", "nextExp", "skills"].forEach(function (k) {
              if (hit[k] !== undefined) orig[k] = clean(hit[k]);
            });
          }
        }
      };
      updateMonList(snap.party.slice(1));
      updateMonList(snap.wagon);
    }
    if (st) {
      st.party = snap.party;
      st.wagon = snap.wagon;
    }
    if (!opts.keepSnapshot) S.soloSnapshot = null;
    return true;
  }

  function initFromGameState(st, opts) {
    opts = opts || {};
    var hostId = opts.hostId || getLocalClientId();
    var hostName = opts.hostName || ((st && st.party && st.party[0] && st.party[0].name) || "ゆうしゃ");
    if (opts.saveSnapshot !== false && st) saveSoloSnapshot(st);
    S.maxBattleSize = clamp(opts.maxBattleSize || S.maxBattleSize || DEFAULT_MAX_BATTLE, MIN_BATTLE_LIMIT, MAX_BATTLE_LIMIT);
    S.party = [];
    S.wagon = [];
    S.controllerMode = "auto_first";
    S.manualControllerId = null;
    S.perMonsterControllers = {};

    var rawParty = (st && Array.isArray(st.party)) ? st.party : [];
    var rawWagon = (st && Array.isArray(st.wagon)) ? st.wagon : [];
    var hostAdded = false;
    for (var i = 0; i < rawParty.length; i++) {
      var u = rawParty[i];
      if (!u) continue;
      if (!hostAdded && !detectIsMonster(u, { isHeroSlot: i === 0 })) {
        S.party.push(normalizeUnit(u, {
          kind: "player",
          ownerId: hostId,
          mpId: makePlayerId(hostId),
          name: hostName,
          status: "online"
        }));
        hostAdded = true;
      } else {
        var mon = normalizeUnit(u, {
          kind: "monster",
          ownerId: hostId,
          ownerName: hostName,
          hintIdx: i
        });
        if (S.party.length < S.maxBattleSize) S.party.push(mon);
        else S.wagon.push(mon);
      }
    }
    if (!hostAdded) {
      S.party.unshift(makeDefaultPlayerUnit(hostId, hostName, null));
    }
    for (var j = 0; j < rawWagon.length; j++) {
      if (!rawWagon[j]) continue;
      S.wagon.push(normalizeUnit(rawWagon[j], {
        kind: "monster",
        ownerId: hostId,
        ownerName: hostName,
        hintIdx: 100 + j
      }));
    }
    return commit("init_from_game", opts.broadcast !== false);
  }

  function exportToGameState(st) {
    if (!st) return false;
    st.party = S.party.map(toLocalUnit);
    st.wagon = S.wagon.map(toLocalUnit);
    return true;
  }

  function syncStatsFromGameState(st, opts) {
    if (!st || !Array.isArray(st.party) || !isHostMode()) return false;
    opts = opts || {};
    var statKeys = ["lv", "hp", "maxHp", "mp", "maxMp", "ip", "maxIp", "atk", "def", "spd", "exp", "nextExp", "skills", "_defending"];
    var applyList = function (srcArr) {
      for (var i = 0; i < srcArr.length; i++) {
        var lu = srcArr[i];
        if (!lu || !lu._mpId) continue;
        var f = findUnit(lu._mpId);
        if (!f) continue;
        for (var k = 0; k < statKeys.length; k++) {
          var key = statKeys[k];
          if (lu[key] !== undefined) f.unit[key] = clean(lu[key]);
        }
      }
    };
    applyList(st.party);
    if (Array.isArray(st.wagon)) applyList(st.wagon);
    commit(opts.reason || "stats_sync", opts.broadcast !== false);
    return true;
  }

  function requestSync() {
    var T = getT();
    if (T && T.isGuest && T.isGuest()) {
      return T.sendToHost("mp_party_sync_req", { version: S.version });
    }
    if (T && T.isHost && T.isHost()) {
      T.broadcast("mp_party_state", getSnapshot());
      return true;
    }
    return false;
  }

  function sendMyUnitProfile(st, playerName) {
    var T = getT();
    var prof = buildLocalProfileFromGameState(st, playerName);
    if (!T || !T.isOnline || !T.isOnline()) return false;
    if (T.isGuest()) {
      return T.sendToHost("mp_party_register_unit", {
        name: playerName || T.getState().playerName,
        profile: prof
      });
    }
    upsertPlayerPeer({
      clientId: getLocalClientId(),
      name: playerName || T.getState().playerName,
      status: "online",
      profile: prof
    }, { overwriteStats: false });
    commit("host_profile");
    return true;
  }

  // ---- Transport binding ----
  function bindTransport() {
    var T = getT();
    if (!T || S.transportBound) return;
    S.transportBound = true;

    T.on("peer_join", function (ev) {
      if (!T.isHost() || !ev || !ev.peer) return;
      upsertPlayerPeer(ev.peer, { overwriteStats: false });
      commit(ev.reconnected ? "peer_reconnect" : "peer_join");
    });

    T.on("peer_leave", function (ev) {
      if (!T.isHost() || !ev || !ev.clientId) return;
      if (ev.temporary) {
        var f = findUnit(makePlayerId(ev.clientId));
        if (f) {
          f.unit.status = "away";
          f.unit._mpStatus = "away";
          commit("peer_away");
        }
      } else {
        removePlayerPeer(ev.clientId, true);
        commit("peer_leave");
      }
    });

    T.on("peers", function (ev) {
      if (!T.isHost() || !ev || !Array.isArray(ev.peers)) return;
      var changed = false;
      for (var i = 0; i < ev.peers.length; i++) {
        var p = ev.peers[i];
        var f = findUnit(makePlayerId(p.clientId));
        if (f) {
          if (f.unit.status !== p.status) {
            f.unit.status = p.status;
            f.unit._mpStatus = p.status;
            changed = true;
          }
          if (p.name && f.unit.name !== p.name) {
            f.unit.name = String(p.name).slice(0, 14);
            f.unit.ownerName = String(p.name).slice(0, 12);
            changed = true;
          }
        }
      }
      if (changed) commit("peers_status");
    });

    T.on("message", function (pkt) {
      if (!pkt || typeof pkt.type !== "string") return;
      if (pkt.type === "mp_party_state" && T.isGuest()) {
        applySnapshot(pkt.payload, "host_sync");
        return;
      }
      if (!T.isHost()) return;
      if (pkt.type === "mp_party_sync_req") {
        T.sendToClient(pkt.from, "mp_party_state", getSnapshot());
        return;
      }
      if (pkt.type === "mp_party_register_unit") {
        var pl = pkt.payload || {};
        upsertPlayerPeer({
          clientId: pkt.from,
          name: pl.name,
          status: "online",
          profile: pl.profile
        }, { overwriteStats: !!pl.overwriteStats });
        commit("register_unit");
        return;
      }
      if (pkt.type === "mp_party_action") {
        var res = executeHostAction(pkt.payload, pkt.from);
        if (!res.ok) {
          T.sendToClient(pkt.from, "mp_party_action_err", { error: res.error, code: res.code });
        }
      }
    });

    T.on("status", function (ev) {
      if (ev && ev.status === "connected" && ev.role === "guest") {
        requestSync();
      }
      if (ev && (ev.status === "idle" || ev.status === "disconnected")) {
        emit("session_ended", { status: ev.status });
      }
    });
  }

  bindTransport();

  MP.Party = {
    DEFAULT_MAX_BATTLE: DEFAULT_MAX_BATTLE,
    MIN_BATTLE_LIMIT: MIN_BATTLE_LIMIT,
    MAX_BATTLE_LIMIT: MAX_BATTLE_LIMIT,
    bindTransport: bindTransport,
    on: on,
    off: off,
    getSnapshot: getSnapshot,
    applySnapshot: applySnapshot,
    getParty: function () { return clean(S.party); },
    getWagon: function () { return clean(S.wagon); },
    getBattleParticipants: function () { return clean(S.party); },
    getBattleParticipantIds: function () { return S.party.map(function (u) { return u.mpId; }); },
    isInBattle: function (mpId) { return findIndexById(S.party, mpId) !== -1; },
    findUnit: function (mpId) {
      var f = findUnit(mpId);
      return f ? { unit: clean(f.unit), area: f.area, index: f.index } : null;
    },
    makePlayerId: makePlayerId,
    normalizeUnit: normalizeUnit,
    toLocalUnit: toLocalUnit,
    // Ordering & mixed roster actions
    moveUp: function (mpId, area) { return dispatchAction({ op: "move_up", mpId: mpId, area: area || "party" }); },
    moveDown: function (mpId, area) { return dispatchAction({ op: "move_down", mpId: mpId, area: area || "party" }); },
    moveTo: function (mpId, targetIdx, area) { return dispatchAction({ op: "move_to", mpId: mpId, targetIdx: targetIdx, area: area || "party" }); },
    swapBattle: function (idxA, idxB) { return dispatchAction({ op: "swap", idxA: idxA, idxB: idxB, area: "party" }); },
    setBattleOrder: function (ids) { return dispatchAction({ op: "set_order", ids: ids, area: "party" }); },
    moveToBattle: function (mpId, insertIdx) { return dispatchAction({ op: "to_battle", mpId: mpId, insertIdx: insertIdx }); },
    moveToWagon: function (mpId) { return dispatchAction({ op: "to_wagon", mpId: mpId }); },
    swapBattleAndWagon: function (battleMpId, wagonMpId) {
      return dispatchAction({ op: "swap_bw", battleMpId: battleMpId, wagonMpId: wagonMpId });
    },
    addMonster: function (unit, opts) {
      opts = opts || {};
      return dispatchAction({
        op: "add_monster",
        unit: unit,
        ownerId: opts.ownerId,
        ownerName: opts.ownerName,
        preferBattle: !!opts.preferBattle
      });
    },
    removeMonster: function (mpId) { return dispatchAction({ op: "remove_monster", mpId: mpId }); },
    setMaxBattleSize: function (n) { return dispatchAction({ op: "set_max_size", maxBattleSize: n }); },
    setSettings: function (cfg) { return dispatchAction(Object.assign({ op: "set_settings" }, cfg || {})); },
    // Monster command controller
    getEffectiveMonsterController: getEffectiveMonsterController,
    getUnitController: getUnitController,
    canLocalControlUnit: canLocalControlUnit,
    getControllerSummary: getControllerSummary,
    setMonsterController: function (clientId, opts) {
      opts = opts || {};
      return dispatchAction({
        op: "set_controller",
        clientId: clientId,
        clearPerMonster: !!opts.clearPerMonster
      });
    },
    resetMonsterControllerToAuto: function (clearPerMonster) {
      return dispatchAction({
        op: "set_controller",
        clientId: "auto",
        clearPerMonster: !!clearPerMonster
      });
    },
    cycleMonsterController: function () { return dispatchAction({ op: "cycle_controller" }); },
    setSingleMonsterController: function (monsterMpId, clientIdOrNull) {
      return dispatchAction({
        op: "set_mon_controller",
        monsterMpId: monsterMpId,
        clientId: clientIdOrNull || "auto"
      });
    },
    // Host/peer/gameState helpers
    upsertPlayerPeer: function (peer, opts) {
      if (!isHostMode()) return null;
      var u = upsertPlayerPeer(peer, opts);
      commit("upsert_peer", !(opts && opts.silent));
      return clean(u);
    },
    removePlayerPeer: function (clientId, removeOwnedMonsters) {
      if (!isHostMode()) return false;
      removePlayerPeer(clientId, removeOwnedMonsters);
      commit("remove_peer");
      return true;
    },
    buildLocalProfileFromGameState: buildLocalProfileFromGameState,
    saveSoloSnapshot: saveSoloSnapshot,
    restoreSoloSnapshot: restoreSoloSnapshot,
    hasSoloSnapshot: function () { return !!S.soloSnapshot; },
    initFromGameState: initFromGameState,
    exportToGameState: exportToGameState,
    syncStatsFromGameState: syncStatsFromGameState,
    requestSync: requestSync,
    sendMyUnitProfile: sendMyUnitProfile,
    _executeHostAction: executeHostAction
  };
})(window);
