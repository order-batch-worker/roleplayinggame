// v12 Stage Hint Plugin (段階的ヒント機能: Lv.1 気づき -> Lv.4 くわしい道案内)
(function () {
  window.SL = window.SL || {};
  if (window.SL._v12StageHintLoaded) return;
  window.SL._v12StageHintLoaded = true;

  var HINT_DATA = {"maps": {"manabia_home": {"id": "manabia_home", "name": "主人公の家（マナビア）", "order": 0, "kind": "home", "warps": [{"x": 5, "y": 7, "to": "manabia_town", "reqFlags": []}, {"x": 6, "y": 7, "to": "manabia_town", "reqFlags": []}], "npcs": [{"id": "mother", "name": "母 セラ", "x": 6, "y": 3, "role": "mother", "isBoss": false, "isGuide": true, "setsFlags": []}], "chests": [{"id": "home_herb", "name": "かいふく草", "x": 1, "y": 6, "isKey": false, "setsFlags": []}]}, "manabia_town": {"id": "manabia_town", "name": "学びの村 マナビア", "order": 1, "kind": "town", "warps": [{"x": 5, "y": 3, "to": "manabia_home", "reqFlags": []}, {"x": 13, "y": 3, "to": "manabia_school", "reqFlags": []}, {"x": 8, "y": 13, "to": "field_start", "reqFlags": []}, {"x": 9, "y": 13, "to": "field_start", "reqFlags": []}], "npcs": [{"id": "father", "name": "父 エルド", "x": 8, "y": 6, "role": "father", "isBoss": false, "isGuide": true, "setsFlags": []}, {"id": "lina", "name": "幼馴染 リナ", "x": 5, "y": 8, "role": "girl", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "villager1", "name": "馬車屋の親方", "x": 12, "y": 8, "role": "villager", "isBoss": false, "isGuide": false, "setsFlags": []}], "chests": [{"id": "town_seed", "name": "ひらめきの種", "x": 16, "y": 1, "isKey": false, "setsFlags": []}]}, "manabia_school": {"id": "manabia_school", "name": "マナビア学舎（カリキュラム研究所）", "order": 2, "kind": "school", "warps": [{"x": 5, "y": 7, "to": "manabia_town", "reqFlags": []}, {"x": 6, "y": 7, "to": "manabia_town", "reqFlags": []}], "npcs": [{"id": "sage_main", "name": "大賢者ソフィア", "x": 5, "y": 3, "role": "sage", "isBoss": false, "isGuide": true, "setsFlags": []}], "chests": []}, "field_start": {"id": "field_start", "name": "はじまりの草原（第1部フィールド）", "order": 3, "kind": "field", "warps": [{"x": 6, "y": 10, "to": "manabia_town", "reqFlags": []}, {"x": 20, "y": 2, "to": "shrine_wisdom", "reqFlags": []}], "npcs": [{"id": "traveler", "name": "旅のモンスター博士", "x": 11, "y": 6, "role": "villager", "isBoss": false, "isGuide": true, "setsFlags": []}], "chests": [{"id": "field_chest1", "name": "ちえのしずく", "x": 18, "y": 12, "isKey": false, "setsFlags": []}]}, "shrine_wisdom": {"id": "shrine_wisdom", "name": "知恵の祠（試練と修行の場）", "order": 4, "kind": "shrine", "warps": [{"x": 7, "y": 12, "to": "field_start", "reqFlags": []}], "npcs": [{"id": "guardian", "name": "試練の守護者", "x": 7, "y": 2, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "shrine_orb", "name": "統合のオーブの欠片", "x": 12, "y": 2, "isKey": true, "setsFlags": []}]}, "continent_main": {"id": "continent_main", "name": "統合の大陸（第2部ワールドマップ）", "order": 5, "kind": "field", "warps": [{"x": 8, "y": 8, "to": "togo_city", "reqFlags": []}, {"x": 7, "y": 1, "to": "tower_parallel", "reqFlags": []}, {"x": 21, "y": 1, "to": "tower_serial", "reqFlags": []}, {"x": 22, "y": 15, "to": "tower_unique", "reqFlags": []}], "npcs": [{"id": "cont_guide", "name": "大陸の案内人", "x": 10, "y": 9, "role": "villager", "isBoss": false, "isGuide": true, "setsFlags": []}], "chests": [{"id": "cont_chest_sw", "name": "特上かいふく草", "x": 2, "y": 15, "isKey": false, "setsFlags": []}, {"id": "cont_chest_ne", "name": "めぶきの葉", "x": 25, "y": 6, "isKey": false, "setsFlags": []}]}, "togo_city": {"id": "togo_city", "name": "統合の都 トーゴ", "order": 6, "kind": "town", "warps": [{"x": 8, "y": 14, "to": "continent_main", "reqFlags": []}, {"x": 9, "y": 14, "to": "continent_main", "reqFlags": []}], "npcs": [{"id": "togo_king", "name": "トーゴ学長 アルカ", "x": 10, "y": 12, "role": "king", "isBoss": false, "isGuide": true, "setsFlags": []}, {"id": "togo_inn", "name": "宿屋の女将", "x": 3, "y": 7, "role": "innkeeper", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "togo_weapon", "name": "武器・防具屋", "x": 13, "y": 7, "role": "merchant", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "togo_item", "name": "道具屋", "x": 3, "y": 9, "role": "merchant", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "togo_priest", "name": "誓いの神官", "x": 8, "y": 3, "role": "priest", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "cand_lina", "name": "リナ（並行パターン）", "x": 6, "y": 3, "role": "girl", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "cand_clara", "name": "クララ（並列パターン）", "x": 10, "y": 3, "role": "clara", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "cand_hinata", "name": "ヒナタ（独自パターン）", "x": 12, "y": 3, "role": "hinata", "isBoss": false, "isGuide": false, "setsFlags": []}], "chests": [{"id": "togo_chest_nw", "name": "ひらめきの種", "x": 1, "y": 2, "isKey": false, "setsFlags": []}]}, "tower_parallel": {"id": "tower_parallel", "name": "青の塔『表現の塔』（並行パターン）", "order": 7, "kind": "dungeon", "warps": [{"x": 7, "y": 12, "to": "continent_main", "reqFlags": []}], "npcs": [{"id": "boss_p_npc", "name": "ハクシの幻影", "x": 7, "y": 2, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "tp_chest", "name": "知恵のタクト", "x": 2, "y": 2, "isKey": false, "setsFlags": []}]}, "tower_serial": {"id": "tower_serial", "name": "緑の塔『探究の塔』（並列パターン）", "order": 8, "kind": "dungeon", "warps": [{"x": 7, "y": 12, "to": "continent_main", "reqFlags": []}], "npcs": [{"id": "boss_s_npc", "name": "ムジュン機神", "x": 7, "y": 2, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "ts_chest", "name": "学者のローブ", "x": 12, "y": 2, "isKey": false, "setsFlags": []}]}, "tower_unique": {"id": "tower_unique", "name": "黄の塔『実践の塔』（独自パターン）", "order": 9, "kind": "dungeon", "warps": [{"x": 7, "y": 12, "to": "continent_main", "reqFlags": []}], "npcs": [{"id": "boss_u_npc", "name": "タイダ巨人", "x": 7, "y": 2, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "tu_chest", "name": "鋼の剣", "x": 2, "y": 2, "isKey": false, "setsFlags": []}]}, "star_altar": {"id": "star_altar", "name": "星の祭壇（第3部・三代継承の聖地）", "order": 10, "kind": "other", "warps": [{"x": 7, "y": 11, "to": "continent_main", "reqFlags": []}, {"x": 7, "y": 0, "to": "demon_castle_1f", "reqFlags": []}], "npcs": [{"id": "altar_eldo", "name": "祖父 エルド（第1世代）", "x": 6, "y": 3, "role": "father", "isBoss": false, "isGuide": true, "setsFlags": []}, {"id": "altar_sophia", "name": "大賢者ソフィア", "x": 8, "y": 3, "role": "sage", "isBoss": false, "isGuide": true, "setsFlags": []}, {"id": "altar_sora", "name": "ソラ（第3世代・勇者）", "x": 5, "y": 5, "role": "sora", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "altar_mirai", "name": "ミライ（第3世代・賢者）", "x": 9, "y": 5, "role": "mirai", "isBoss": false, "isGuide": true, "setsFlags": []}, {"id": "altar_smith", "name": "伝説の星鍛冶", "x": 3, "y": 8, "role": "merchant", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "altar_healer", "name": "星の巫女（無料全回復＆記録）", "x": 11, "y": 8, "role": "priest", "isBoss": false, "isGuide": false, "setsFlags": []}, {"id": "altar_dim_guide", "name": "次元の番人（隠しダンジョン3種）", "x": 11, "y": 5, "role": "spirit", "isBoss": true, "isGuide": false, "setsFlags": []}, {"id": "altar_arena_master", "name": "闘技場の賢者（連続ひらめき試練）", "x": 3, "y": 5, "role": "guardian", "isBoss": true, "isGuide": true, "setsFlags": []}], "chests": [{"id": "altar_elixir", "name": "星くずの霊薬", "x": 1, "y": 5, "isKey": false, "setsFlags": []}]}, "demon_castle_1f": {"id": "demon_castle_1f", "name": "分断の魔城 1F（三封印の回廊）", "order": 11, "kind": "dungeon", "warps": [{"x": 8, "y": 13, "to": "star_altar", "reqFlags": []}], "npcs": [{"id": "seal_p_npc", "name": "暗記の魔将（青の封印）", "x": 3, "y": 6, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}, {"id": "seal_s_npc", "name": "孤立の魔将（緑の封印）", "x": 13, "y": 6, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}, {"id": "seal_u_npc", "name": "受動の魔将（黄の封印）", "x": 6, "y": 9, "role": "guardian", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "castle_chest_l", "name": "統合の聖鎧", "x": 1, "y": 1, "isKey": false, "setsFlags": []}, {"id": "castle_chest_r", "name": "星くずの霊薬", "x": 15, "y": 1, "isKey": false, "setsFlags": []}]}, "demon_throne": {"id": "demon_throne", "name": "分断の魔城・最奥 玉座の間", "order": 12, "kind": "dungeon", "warps": [{"x": 6, "y": 11, "to": "demon_castle_1f", "reqFlags": []}], "npcs": [{"id": "xeno_boss_npc", "name": "分断の魔王 ゼノ・ブンダン", "x": 6, "y": 2, "role": "demon_lord", "isBoss": true, "isGuide": true, "setsFlags": []}], "chests": []}, "hidden_dungeon_1": {"id": "hidden_dungeon_1", "name": "【裏①】無限書庫・蒼穹の迷宮（並行極限）", "order": 13, "kind": "dungeon", "warps": [{"x": 7, "y": 12, "to": "star_altar", "reqFlags": []}], "npcs": [{"id": "sboss_1_npc", "name": "蒼穹の言霊神 アカシック", "x": 7, "y": 2, "role": "super_boss", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "hd1_chest1", "name": "星くずの霊薬", "x": 1, "y": 1, "isKey": false, "setsFlags": []}, {"id": "hd1_chest2", "name": "めぶきの葉", "x": 13, "y": 1, "isKey": false, "setsFlags": []}]}, "hidden_dungeon_2": {"id": "hidden_dungeon_2", "name": "【裏②】真理の深淵・理の回廊（並列極限）", "order": 14, "kind": "dungeon", "warps": [{"x": 7, "y": 12, "to": "star_altar", "reqFlags": []}], "npcs": [{"id": "sboss_2_npc", "name": "真理機神 エウレーカ", "x": 7, "y": 2, "role": "super_boss", "isBoss": true, "isGuide": false, "setsFlags": []}], "chests": [{"id": "hd2_chest1", "name": "星くずの霊薬", "x": 1, "y": 1, "isKey": false, "setsFlags": []}, {"id": "hd2_chest2", "name": "ひらめきの種", "x": 13, "y": 1, "isKey": false, "setsFlags": []}]}, "hidden_dungeon_3": {"id": "hidden_dungeon_3", "name": "【裏③】星海の大闘技場・創造の神殿（真・裏ボス）", "order": 15, "kind": "shrine", "warps": [{"x": 7, "y": 12, "to": "star_altar", "reqFlags": []}], "npcs": [{"id": "sboss_3_npc", "name": "創世の星龍 アルカディア", "x": 7, "y": 2, "role": "super_boss", "isBoss": true, "isGuide": false, "setsFlags": []}, {"id": "hd3_arena_npc", "name": "星海の審判者（連勝闘技場）", "x": 10, "y": 10, "role": "spirit", "isBoss": false, "isGuide": false, "setsFlags": []}], "chests": [{"id": "hd3_chest1", "name": "星くずの霊薬", "x": 1, "y": 1, "isKey": false, "setsFlags": []}, {"id": "hd3_chest2", "name": "めぶきの葉", "x": 13, "y": 1, "isKey": false, "setsFlags": []}]}}, "mapOrder": ["manabia_home", "manabia_town", "manabia_school", "field_start", "shrine_wisdom", "continent_main", "togo_city", "tower_parallel", "tower_serial", "tower_unique", "star_altar", "demon_castle_1f", "demon_throne", "hidden_dungeon_1", "hidden_dungeon_2", "hidden_dungeon_3"]};
  var STORAGE_KEY = "sl_v13_stage_hint_progress_v1";

  var currentLevel = 1;
  var lastContextSig = "";
  var isOpen = false;
  var visitedMaps = {};
  var talkedNpcs = {};
  var lastRecordedMap = "";
  var wasDialogOpen = false;
  var customRules = [];

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.visited && typeof parsed.visited === "object") visitedMaps = parsed.visited;
        if (parsed.talked && typeof parsed.talked === "object") talkedNpcs = parsed.talked;
      }
    } catch (_) { void _; }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        visited: visitedMaps,
        talked: talkedNpcs
      }));
    } catch (_) { void _; }
  }

  function getState() {
    try {
      if (window.SL && window.SL.State && typeof window.SL.State.get === "function") {
        return window.SL.State.get();
      }
    } catch (_) { void _; }
    return null;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getMapInfo(mapId) {
    if (!mapId) return null;
    if (HINT_DATA && HINT_DATA.maps && HINT_DATA.maps[mapId]) {
      return HINT_DATA.maps[mapId];
    }
    var rt = window.SL && (window.SL.Maps || window.SL.MAPS);
    var rtMap = rt && (typeof rt.get === "function" ? rt.get(mapId) : rt[mapId]);
    if (rtMap) {
      var m = rtMap;
      return {
        id: mapId,
        name: m.name || m.title || mapId,
        order: 999,
        kind: guessKind(mapId, m.name || ""),
        warps: Array.isArray(m.warps) ? m.warps : [],
        npcs: Array.isArray(m.npcs) ? m.npcs : [],
        chests: Array.isArray(m.chests) ? m.chests : []
      };
    }
    return null;
  }

  function guessKind(id, name) {
    var s = String(id || "") + " " + String(name || "");
    if (/home|house|inn|room|家|宿|部屋/.test(s)) return "home";
    if (/school|lab|guild|academy|学舎|学校|研究/.test(s)) return "school";
    if (/town|village|city|port|町|村|都|港/.test(s)) return "town";
    if (/shrine|temple|sanctuary|祠|ほこら|神殿|聖域/.test(s)) return "shrine";
    if (/cave|dungeon|tower|castle|ruin|fort|volcano|森|洞|塔|城|遺跡|迷宮|砦/.test(s)) return "dungeon";
    if (/field|continent|world|plain|sea|草原|大陸|ワールド|街道|原野/.test(s)) return "field";
    return "other";
  }

  function isNewGameState(st) {
    if (!st || st.mapId !== "manabia_home") return false;
    var p = Array.isArray(st.party) ? st.party : [];
    if (p.length !== 1) return false;
    var u = p[0] || {};
    var lv = Number(u.lv || 1);
    var exp = Number(u.exp || 0);
    var flagCount = 0;
    if (st.flags && typeof st.flags === "object") {
      for (var k in st.flags) {
        if (st.flags[k]) flagCount++;
      }
    }
    return lv <= 1 && exp === 0 && flagCount === 0;
  }

  function isVisited(st, mapId) {
    if (!mapId) return false;
    if (st && st.mapId === mapId) return true;
    if (visitedMaps[mapId]) return true;
    if (st && Array.isArray(st.visitedZooms) && st.visitedZooms.indexOf(mapId) !== -1) return true;
    if (st && Array.isArray(st.visitedMaps) && st.visitedMaps.indexOf(mapId) !== -1) return true;
    return false;
  }

  function hasFlag(st, flagName) {
    if (!flagName || !st || !st.flags) return false;
    return !!st.flags[flagName];
  }

  function isChestOpened(st, cid) {
    if (!st || !cid) return false;
    if (hasFlag(st, cid)) return true;
    var pools = [st.chests, st.openedChests, st.gotChests, st.opened];
    for (var i = 0; i < pools.length; i++) {
      var p = pools[i];
      if (!p) continue;
      if (Array.isArray(p) && p.indexOf(cid) !== -1) return true;
      if (typeof p === "object" && p[cid]) return true;
    }
    return false;
  }

  function npcKey(mapId, npc) {
    return mapId + ":" + (npc.id || npc.name || (npc.x + "_" + npc.y));
  }

  function isDialogVisible() {
    var el = document.querySelector("#dialog-box, #talk-box, #message-box, #msg-box, #dialogue-box, .v13-dlg-box");
    if (!el) return false;
    if (el.closest("#battle-overlay")) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 80 && r.height > 24 && (el.textContent || "").trim().length > 0;
  }

  function trackLiveState() {
    var st = getState();
    if (!st || !st.mapId) return;

    if (isNewGameState(st) && Object.keys(visitedMaps).length > 2) {
      visitedMaps = {};
      talkedNpcs = {};
      visitedMaps[st.mapId] = true;
      saveProgress();
    }

    var dirty = false;
    if (!visitedMaps[st.mapId]) {
      visitedMaps[st.mapId] = true;
      dirty = true;
    }
    if (st.mapId !== lastRecordedMap) {
      lastRecordedMap = st.mapId;
    }

    var dlgNow = isDialogVisible();
    if (dlgNow && !wasDialogOpen) {
      var curMap = getMapInfo(st.mapId);
      if (curMap && Array.isArray(curMap.npcs)) {
        for (var i = 0; i < curMap.npcs.length; i++) {
          var n = curMap.npcs[i];
          var dist = Math.abs((n.x || 0) - (st.x || 0)) + Math.abs((n.y || 0) - (st.y || 0));
          if (dist <= 1) {
            var k = npcKey(st.mapId, n);
            if (!talkedNpcs[k]) {
              talkedNpcs[k] = true;
              dirty = true;
            }
          }
        }
      }
    }
    wasDialogOpen = dlgNow;

    if (dirty) saveProgress();

    var sig = buildContextSig(st);
    if (lastContextSig && sig !== lastContextSig) {
      currentLevel = 1;
      if (isOpen) renderModal();
    }
    lastContextSig = sig;
  }

  function buildContextSig(st) {
    if (!st) return "";
    var activeFlags = [];
    if (st.flags && typeof st.flags === "object") {
      for (var k in st.flags) {
        if (st.flags[k]) activeFlags.push(k);
      }
      activeFlags.sort();
    }
    return String(st.mapId || "") + "|" + activeFlags.join(",");
  }

  function softCompass(dx, dy) {
    if (dx === 0 && dy === 0) return "いま立っているすぐ近く";
    var ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax >= ay * 2) return dx > 0 ? "東（右）のほう" : "西（左）のほう";
    if (ay >= ax * 2) return dy > 0 ? "南（下）のほう" : "北（上）のほう";
    var ns = dy < 0 ? "北" : "南";
    var ew = dx > 0 ? "東" : "西";
    var ud = dy < 0 ? "上" : "下";
    var lr = dx > 0 ? "右" : "左";
    return ns + ew + "（" + ud + "・" + lr + "）あたり";
  }

  function stepGuide(dx, dy) {
    if (dx === 0 && dy === 0) return "いま立っているすぐ足もと";
    var parts = [];
    if (dx !== 0) parts.push((dx > 0 ? "右（東）" : "左（西）") + "へ " + Math.abs(dx) + "マス");
    if (dy !== 0) parts.push((dy > 0 ? "下（南）" : "上（北）") + "へ " + Math.abs(dy) + "マス");
    return "いまの位置から " + parts.join("・") + " あたり";
  }

  function nearestWarpTo(mapInfo, targetId, sx, sy) {
    if (!mapInfo || !Array.isArray(mapInfo.warps)) return null;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < mapInfo.warps.length; i++) {
      var w = mapInfo.warps[i];
      if (w.to !== targetId) continue;
      var d = Math.abs((w.x || 0) - sx) + Math.abs((w.y || 0) - sy);
      if (d < bestDist) {
        bestDist = d;
        best = w;
      }
    }
    return best;
  }

  function missingReqFlags(st, reqFlags) {
    if (!Array.isArray(reqFlags) || !reqFlags.length) return [];
    var out = [];
    for (var i = 0; i < reqFlags.length; i++) {
      if (!hasFlag(st, reqFlags[i])) out.push(reqFlags[i]);
    }
    return out;
  }

  function hasUnclearedSetsFlag(st, setsFlags) {
    if (!Array.isArray(setsFlags) || !setsFlags.length) return false;
    for (var i = 0; i < setsFlags.length; i++) {
      if (!hasFlag(st, setsFlags[i])) return true;
    }
    return false;
  }

  function isNpcPendingBossOrEvent(st, mapId, npc) {
    if (!npc) return false;
    if (hasUnclearedSetsFlag(st, npc.setsFlags)) return true;
    if (npc.isBoss) {
      if (hasFlag(st, mapId + "_boss_clear") || hasFlag(st, mapId + "_clear")) return false;
      if (mapId === "shrine_wisdom" && (hasFlag(st, "shrine_boss_clear") || hasFlag(st, "shrine_clear"))) return false;
      return true;
    }
    return false;
  }

  function isKeyChest(chest) {
    if (!chest) return false;
    if (chest.isKey) return true;
    if (Array.isArray(chest.setsFlags) && chest.setsFlags.length > 0) return true;
    var s = String(chest.id || "") + " " + String(chest.name || "");
    return /orb|key|crest|seal|emblem|オーブ|カギ|鍵|証|紋章|宝玉|結晶/.test(s);
  }

  function isGuideNpc(npc) {
    if (!npc) return false;
    if (npc.isGuide) return true;
    var s = String(npc.id || "") + " " + String(npc.name || "") + " " + String(npc.role || "");
    return /sage|elder|king|teacher|chief|parent|father|mother|hero|博士|賢者|長老|村長|先生|王|父|母|エルド|ミライ|案内|学者|師/.test(s);
  }

  function findRoute(st, startId, predicate, allowLocked) {
    var q = [{ id: startId, path: [startId], firstTo: null }];
    var seen = {};
    seen[startId] = true;
    while (q.length > 0) {
      var cur = q.shift();
      if (cur.id !== startId && predicate(cur.id)) {
        return cur;
      }
      var m = getMapInfo(cur.id);
      if (!m || !Array.isArray(m.warps)) continue;
      for (var i = 0; i < m.warps.length; i++) {
        var w = m.warps[i];
        if (!w.to || seen[w.to]) continue;
        if (!allowLocked && missingReqFlags(st, w.reqFlags).length > 0) continue;
        seen[w.to] = true;
        q.push({
          id: w.to,
          path: cur.path.concat([w.to]),
          firstTo: cur.firstTo || w.to
        });
      }
    }
    return null;
  }

  function formatRouteNames(pathIds) {
    var names = [];
    for (var i = 0; i < pathIds.length; i++) {
      var info = getMapInfo(pathIds[i]);
      names.push(info ? info.name : pathIds[i]);
    }
    return names.join(" → ");
  }

  function mapHasFlagSetter(mapId, flagName) {
    var m = getMapInfo(mapId);
    if (!m) return false;
    var npcs = m.npcs || [];
    for (var i = 0; i < npcs.length; i++) {
      if (Array.isArray(npcs[i].setsFlags) && npcs[i].setsFlags.indexOf(flagName) !== -1) return true;
    }
    var chests = m.chests || [];
    for (var j = 0; j < chests.length; j++) {
      if (Array.isArray(chests[j].setsFlags) && chests[j].setsFlags.indexOf(flagName) !== -1) return true;
    }
    return false;
  }

  function mapHasPendingEvent(st, mapId) {
    var m = getMapInfo(mapId);
    if (!m) return false;
    var npcs = m.npcs || [];
    for (var i = 0; i < npcs.length; i++) {
      if (isNpcPendingBossOrEvent(st, mapId, npcs[i])) return true;
    }
    var chests = m.chests || [];
    for (var j = 0; j < chests.length; j++) {
      if (!isChestOpened(st, chests[j].id) && isKeyChest(chests[j])) return true;
    }
    return false;
  }

  function getLowHpAdvice(st) {
    if (!st || !Array.isArray(st.party) || !st.party.length) return "";
    var low = 0;
    for (var i = 0; i < st.party.length; i++) {
      var u = st.party[i];
      if (!u) continue;
      var maxHp = Math.max(1, Number(u.maxHp || u.mhp || 1));
      var hp = Number(u.hp == null ? maxHp : u.hp);
      if (hp <= maxHp * 0.4) low++;
    }
    if (low > 0) {
      return "※ HPが減っている仲間がいます。先に「かいふく草」・回復呪文・主人公の家などで休んでおくと安心です。";
    }
    return "";
  }

  function buildHints(st) {
    // カスタムルールが登録されていれば優先チェック
    for (var cr = 0; cr < customRules.length; cr++) {
      try {
        var res = customRules[cr](st, { isVisited: isVisited, hasFlag: hasFlag, getMapInfo: getMapInfo });
        if (res && Array.isArray(res.steps) && res.steps.length >= 4) return res;
      } catch (_) { void _; }
    }

    var mapId = st && st.mapId ? st.mapId : "";
    var curMap = getMapInfo(mapId);
    var sx = st ? Number(st.x || 0) : 0;
    var sy = st ? Number(st.y || 0) : 0;
    var locName = (curMap && curMap.name) || (document.getElementById("hud-loc") && document.getElementById("hud-loc").textContent.trim()) || "いまの場所";
    var lowHp = getLowHpAdvice(st);

    if (!curMap) {
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "まずは今いるエリアのまわりを歩き回り、話しかけられる人や目立つ場所がないか探してみましょう。" },
          { tag: "ヒント2・手がかり", text: "道の先や建物の入り口、色のちがう床・階段は別の場所へつながっていることが多いです。" },
          { tag: "ヒント3・もうすこし詳しく", text: "町や建物にいる人に話を聞くと、次に向かう場所や必要な準備の手がかりが得られます。" },
          { tag: "ヒント4・くわしい道案内", text: "人や宝箱に近づいて A / Enter（またはタップ）で調べましょう。迷ったら MENU や「ほしとび」でマナビアに戻って話を聞き直すのもおすすめです。" }
        ]
      };
    }

    var npcs = Array.isArray(curMap.npcs) ? curMap.npcs : [];
    var chests = Array.isArray(curMap.chests) ? curMap.chests : [];
    var warps = Array.isArray(curMap.warps) ? curMap.warps : [];

    var unopenedChests = [];
    var keyChests = [];
    for (var ci = 0; ci < chests.length; ci++) {
      if (!isChestOpened(st, chests[ci].id)) {
        unopenedChests.push(chests[ci]);
        if (isKeyChest(chests[ci])) keyChests.push(chests[ci]);
      }
    }
    var bonusChestNote = "";
    if (unopenedChests.length > 0 && keyChests.length === 0) {
      var bc = unopenedChests[0];
      bonusChestNote = "（寄り道：まだ開けていない宝箱が " + softCompass(bc.x - sx, bc.y - sy) + " にあります）";
    }

    // 1. 現在マップの未達成ボス／イベントNPC
    for (var bi = 0; bi < npcs.length; bi++) {
      var bn = npcs[bi];
      if (isNpcPendingBossOrEvent(st, mapId, bn)) {
        var bdx = bn.x - sx, bdy = bn.y - sy;
        var bLabel = bn.name || "試練を守る存在";
        return {
          locName: locName,
          warning: lowHp,
          steps: [
            { tag: "ヒント1・気づき", text: "この場所には、まだ達成していない大切な出来事（または試練）が残っていそうです。奥まで様子を確かめてみましょう。" },
            { tag: "ヒント2・手がかり", text: softCompass(bdx, bdy) + " に、先へ進むカギをにぎる人物・存在がいそうです。準備を整えて近づいてみましょう。" },
            { tag: "ヒント3・もうすこし詳しく", text: "「" + bLabel + "」のもとへ向かいましょう。もし手強そうなら、まわりの敵でレベルを上げてから挑むのも作戦です。" },
            { tag: "ヒント4・くわしい道案内", text: stepGuide(bdx, bdy) + " にいる「" + bLabel + "」に近づき、A / Enter（またはタップ）で話しかけましょう。" + (bonusChestNote ? "\n" + bonusChestNote : "") }
          ]
        };
      }
    }

    // 2. 現在マップの重要宝箱（オーブ・カギなど）
    if (keyChests.length > 0) {
      var kc = keyChests[0];
      var kdx = kc.x - sx, kdy = kc.y - sy;
      var kName = kc.name || "大切な宝箱";
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "この場所には、まだ手に入れていない重要なアイテムが残っているようです。すみずみまで見渡してみましょう。" },
          { tag: "ヒント2・手がかり", text: softCompass(kdx, kdy) + " に、光るものや宝箱がないか探してみてください。" },
          { tag: "ヒント3・もうすこし詳しく", text: "「" + kName + "」を回収しましょう。手に入れることで次の道が開けそうです。" },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(kdx, kdy) + " にある「" + kName + "」の前で A / Enter（またはタップ）を押して調べましょう。" }
        ]
      };
    }

    // 3. 室内・学舎・町でまだ話していない重要NPC
    var untalkedNpc = null;
    if (curMap.kind === "home" || curMap.kind === "school") {
      for (var ni = 0; ni < npcs.length; ni++) {
        if (!talkedNpcs[npcKey(mapId, npcs[ni])]) {
          untalkedNpc = npcs[ni];
          break;
        }
      }
    } else if (curMap.kind === "town") {
      for (var ti = 0; ti < npcs.length; ti++) {
        if (isGuideNpc(npcs[ti]) && !talkedNpcs[npcKey(mapId, npcs[ti])]) {
          untalkedNpc = npcs[ti];
          break;
        }
      }
    }
    if (untalkedNpc) {
      var ndx = untalkedNpc.x - sx, ndy = untalkedNpc.y - sy;
      var nName = untalkedNpc.name || "近くの人";
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "先へ進む前に、この場にいる人から情報を集めてみませんか？まだ声をかけていない人がいそうです。" },
          { tag: "ヒント2・手がかり", text: softCompass(ndx, ndy) + " にいる人に話しかけると、旅の手がかりや大事な話が聞けそうです。" },
          { tag: "ヒント3・もうすこし詳しく", text: "「" + nName + "」に話しかけてみましょう。" + (bonusChestNote ? "\n" + bonusChestNote : "") },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(ndx, ndy) + " にいる「" + nName + "」の前で、A / Enter（またはタップ）を押して話を聞きましょう。" }
        ]
      };
    }

    // 4. 現在マップから直接つながる未訪問マップ（ロックなしを優先、定義順が早い＝物語順を優先）
    var seenDest = {};
    var directUnvisited = [];
    var lockedWarps = [];
    for (var wi = 0; wi < warps.length; wi++) {
      var w = warps[wi];
      if (!w.to || seenDest[w.to]) continue;
      seenDest[w.to] = true;
      var miss = missingReqFlags(st, w.reqFlags);
      if (miss.length > 0) {
        lockedWarps.push({ warp: w, missing: miss });
        continue;
      }
      if (!isVisited(st, w.to)) {
        var destInfo = getMapInfo(w.to);
        directUnvisited.push({
          to: w.to,
          order: destInfo ? destInfo.order : 999,
          info: destInfo
        });
      }
    }
    directUnvisited.sort(function (a, b) { return a.order - b.order; });

    if (directUnvisited.length > 0) {
      var pick = directUnvisited[0];
      var nw = nearestWarpTo(curMap, pick.to, sx, sy);
      var wdx = nw.x - sx, wdy = nw.y - sy;
      var destName = (pick.info && pick.info.name) || pick.to;
      var exitWord = (curMap.kind === "home" || curMap.kind === "school") ? "出口" : "入口・道";
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "この場所での確認はひと段落したようです。まだ足を踏み入れていない場所がないか、あたりを見渡してみましょう。" },
          { tag: "ヒント2・手がかり", text: softCompass(wdx, wdy) + " に、まだ訪れていない場所へつながる" + exitWord + "がありそうです。" },
          { tag: "ヒント3・もうすこし詳しく", text: "次は「" + destName + "」へ向かってみましょう。" + (bonusChestNote ? "\n" + bonusChestNote : "") },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(wdx, wdy) + " にある" + exitWord + "から「" + destName + "」へ移動できます。" }
        ]
      };
    }

    // 5. ロックされた出口がある場合、そのフラグを立てる場所へ誘導
    if (lockedWarps.length > 0) {
      var lw = lockedWarps[0];
      var needFlag = lw.missing[0];
      var unlockRoute = findRoute(st, mapId, function (mid) { return mapHasFlagSetter(mid, needFlag); }, false);
      if (unlockRoute && unlockRoute.firstTo) {
        var uw = nearestWarpTo(curMap, unlockRoute.firstTo, sx, sy);
        var udx = uw.x - sx, udy = uw.y - sy;
        var uGoal = getMapInfo(unlockRoute.id);
        var uNext = getMapInfo(unlockRoute.firstTo);
        var lDest = getMapInfo(lw.warp.to);
        return {
          locName: locName,
          warning: lowHp,
          steps: [
            { tag: "ヒント1・気づき", text: "まだ先に進めない道があるようです。別の場所で条件や試練をクリアする必要があるかもしれません。" },
            { tag: "ヒント2・手がかり", text: "いったん " + softCompass(udx, udy) + " の道から別のエリアへ行き、カギとなる出来事を探してみましょう。" },
            { tag: "ヒント3・もうすこし詳しく", text: "「" + ((lDest && lDest.name) || lw.warp.to) + "」へ進む前に、「" + ((uGoal && uGoal.name) || unlockRoute.id) + "」での出来事を達成するのが良さそうです。" },
            { tag: "ヒント4・くわしい道案内", text: stepGuide(udx, udy) + " からまず「" + ((uNext && uNext.name) || unlockRoute.firstTo) + "」へ移動しましょう。\nルート：" + formatRouteNames(unlockRoute.path) }
          ]
        };
      }
    }

    // 6. 他マップにある未達成イベント／ボスへの最短ルート
    var eventRoute = findRoute(st, mapId, function (mid) { return mapHasPendingEvent(st, mid); }, false);
    if (eventRoute && eventRoute.firstTo) {
      var ew = nearestWarpTo(curMap, eventRoute.firstTo, sx, sy);
      var edx = ew.x - sx, edy = ew.y - sy;
      var eGoal = getMapInfo(eventRoute.id);
      var eNext = getMapInfo(eventRoute.firstTo);
      var eGoalName = (eGoal && eGoal.name) || eventRoute.id;
      var eNextName = (eNext && eNext.name) || eventRoute.firstTo;
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "ここ以外の場所に、まだ達成していない試練や大切な出来事が残っていそうです。広い視野で思い出してみましょう。" },
          { tag: "ヒント2・手がかり", text: "まずは " + softCompass(edx, edy) + " の出口から、別のエリアへ移動してみましょう。" },
          { tag: "ヒント3・もうすこし詳しく", text: "目標は「" + eGoalName + "」です。まずは隣の「" + eNextName + "」を目指しましょう。" },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(edx, edy) + " から「" + eNextName + "」へ進みましょう。\nルート：" + formatRouteNames(eventRoute.path) }
        ]
      };
    }

    // 7. 他マップにある未訪問エリアへの最短ルート
    var unvisRoute = findRoute(st, mapId, function (mid) { return !isVisited(st, mid); }, false);
    if (unvisRoute && unvisRoute.firstTo) {
      var vw = nearestWarpTo(curMap, unvisRoute.firstTo, sx, sy);
      var vdx = vw.x - sx, vdy = vw.y - sy;
      var vGoal = getMapInfo(unvisRoute.id);
      var vNext = getMapInfo(unvisRoute.firstTo);
      var vGoalName = (vGoal && vGoal.name) || unvisRoute.id;
      var vNextName = (vNext && vNext.name) || unvisRoute.firstTo;
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "このエリアの先に、まだ訪れたことのない場所が残っています。別の道から探索を広げてみませんか？" },
          { tag: "ヒント2・手がかり", text: softCompass(vdx, vdy) + " にある出口・道を通って、別のエリアへ向かってみましょう。" },
          { tag: "ヒント3・もうすこし詳しく", text: "まだ行っていない「" + vGoalName + "」を目指しましょう。まずは「" + vNextName + "」へ移動します。" },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(vdx, vdy) + " から「" + vNextName + "」へ出ましょう。\nルート：" + formatRouteNames(unvisRoute.path) }
        ]
      };
    }

    // 8. 現在マップの未開封宝箱
    if (unopenedChests.length > 0) {
      var oc = unopenedChests[0];
      var odx = oc.x - sx, ody = oc.y - sy;
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "この場所には、まだ調べていない見落としがありそうです。端のほうも確認してみましょう。" },
          { tag: "ヒント2・手がかり", text: softCompass(odx, ody) + " に、まだ開けていない宝箱が置かれています。" },
          { tag: "ヒント3・もうすこし詳しく", text: "「" + (oc.name || "宝箱") + "」を開けてアイテムを手に入れましょう。" },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(odx, ody) + " にある宝箱の前で A / Enter（またはタップ）を押しましょう。" }
        ]
      };
    }

    // 9. フォールバック：まだ先のマップがある or 自由探索
    var fwdWarp = null;
    for (var fi = 0; fi < warps.length; fi++) {
      var fw = warps[fi];
      var fInfo = getMapInfo(fw.to);
      if (fInfo && fInfo.order > curMap.order && missingReqFlags(st, fw.reqFlags).length === 0) {
        fwdWarp = nearestWarpTo(curMap, fw.to, sx, sy);
        break;
      }
    }
    if (fwdWarp) {
      var fInfo2 = getMapInfo(fwdWarp.to);
      var fdx = fwdWarp.x - sx, fdy = fwdWarp.y - sy;
      var fName = (fInfo2 && fInfo2.name) || fwdWarp.to;
      return {
        locName: locName,
        warning: lowHp,
        steps: [
          { tag: "ヒント1・気づき", text: "このあたりの探索は十分できています。さらに先のエリアへ足を伸ばしてみませんか？" },
          { tag: "ヒント2・手がかり", text: softCompass(fdx, fdy) + " にある道から次のエリアへ進めます。" },
          { tag: "ヒント3・もうすこし詳しく", text: "「" + fName + "」へ向かって、まだ話していない人や強い敵に挑んでみましょう。" },
          { tag: "ヒント4・くわしい道案内", text: stepGuide(fdx, fdy) + " から「" + fName + "」へ移動できます。別の町へ戻りたいときは「ほしとび」も便利です。" }
        ]
      };
    }

    return {
      locName: locName,
      warning: lowHp,
      steps: [
        { tag: "ヒント1・気づき", text: "主な場所はひと通りめぐれているようです！まだ達成していない学習単元や、仲間にしたいモンスターを探してみませんか？" },
        { tag: "ヒント2・手がかり", text: "画面上の ★（走破数）を増やしたり、各地の人に話しかけ直すと新しい発見があるかもしれません。" },
        { tag: "ヒント3・もうすこし詳しく", text: "MENU の図鑑・なかま・記録を確認したり、学舎（研究所）や各地のほこらを再訪してみましょう。" },
        { tag: "ヒント4・くわしい道案内", text: "「ほしとび」を使うと、訪れたことのある町やフィールドへすぐ移動できます。仲間を育てながら全単元コンプリートを目指しましょう！" }
      ]
    };
  }

  function injectStyle() {
    if (document.getElementById("v13-stage-hint-style")) return;
    var st = document.createElement("style");
    st.id = "v13-stage-hint-style";
    st.textContent = [
      "@keyframes v13HintPop{0%{opacity:0;transform:translate(-50%,calc(-50% + 10px)) scale(0.95);}100%{opacity:1;transform:translate(-50%,-50%) scale(1);}}",
      "@keyframes v13HintCardIn{0%{opacity:0;transform:translateY(6px);}100%{opacity:1;transform:translateY(0);}}",

      "#v13-hint-btn{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;border:1.5px solid rgba(250,204,21,0.75);background:linear-gradient(180deg,rgba(30,41,59,0.95),rgba(15,23,42,0.98));color:#fef08a;font-size:12px;font-weight:800;line-height:1.25;letter-spacing:0.02em;cursor:pointer;white-space:nowrap;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,0.35);transition:filter 0.12s ease,transform 0.1s ease;touch-action:manipulation;}",
      "#v13-hint-btn.v13-hint-inline{margin-left:6px;vertical-align:middle;}",
      "#v13-hint-btn.v13-hint-floating{position:fixed;top:46px;right:10px;z-index:8100;padding:5px 12px;font-size:12.5px;}",
      "#v13-hint-btn.v13-hint-hidden{display:none!important;}",
      "@media (hover:hover){#v13-hint-btn:hover{filter:brightness(1.16);border-color:#fde047;}}",
      "#v13-hint-btn:active{transform:scale(0.96);}",

      "#v13-hint-backdrop{position:fixed;inset:0;z-index:9400;background:rgba(2,6,23,0.76);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:none;}",
      "#v13-hint-backdrop.open{display:block;}",

      "#v13-hint-modal{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9410;width:min(92vw,560px);max-height:min(84vh,640px);display:none;flex-direction:column;border-radius:16px;border:2.5px solid #facc15;background:linear-gradient(180deg,rgba(15,23,42,0.985),rgba(6,10,22,0.995));color:#f1f5f9;box-shadow:0 0 30px rgba(250,204,21,0.24),0 20px 54px rgba(0,0,0,0.85);box-sizing:border-box;overflow:hidden;}",
      "#v13-hint-modal.open{display:flex;animation:v13HintPop 0.16s ease-out both;}",

      ".v13-hint-header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 18px 11px;border-bottom:1.5px solid rgba(250,204,21,0.32);background:rgba(30,41,59,0.5);}",
      ".v13-hint-title-wrap{display:flex;flex-direction:column;gap:3px;min-width:0;}",
      ".v13-hint-title{font-size:clamp(16px,2.2vw,19px);font-weight:900;color:#fef08a;margin:0;line-height:1.3;}",
      ".v13-hint-loc{font-size:12px;font-weight:700;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".v13-hint-close{min-height:34px;padding:4px 11px;border-radius:8px;border:1px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.85);color:#cbd5e1;font-size:13px;font-weight:700;cursor:pointer;flex-shrink:0;}",
      ".v13-hint-close:hover{filter:brightness(1.18);}",

      ".v13-hint-meter{display:flex;align-items:center;gap:6px;padding:9px 18px 4px;font-size:12px;font-weight:700;color:#cbd5e1;}",
      ".v13-hint-dots{display:inline-flex;gap:5px;margin-left:auto;}",
      ".v13-hint-dot{width:22px;height:6px;border-radius:999px;background:rgba(148,163,184,0.28);transition:background 0.2s;}",
      ".v13-hint-dot.on{background:#facc15;box-shadow:0 0 8px rgba(250,204,21,0.55);}",

      ".v13-hint-body{padding:10px 18px 12px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:9px;}",
      ".v13-hint-card{padding:11px 14px;border-radius:11px;border:1px solid rgba(148,163,184,0.34);border-left:4px solid #38bdf8;background:rgba(30,41,59,0.72);animation:v13HintCardIn 0.18s ease-out both;}",
      ".v13-hint-card.is-latest{border-color:rgba(250,204,21,0.58);border-left:4px solid #facc15;background:rgba(30,41,59,0.95);}",
      ".v13-hint-tag{font-size:11.5px;font-weight:800;color:#7dd3fc;margin-bottom:4px;letter-spacing:0.03em;}",
      ".v13-hint-card.is-latest .v13-hint-tag{color:#fde047;}",
      ".v13-hint-text{font-size:clamp(14px,1.9vw,16px);font-weight:700;line-height:1.6;color:#f8fafc;white-space:pre-line;word-break:break-word;}",
      ".v13-hint-warn{padding:8px 12px;border-radius:9px;border:1px solid rgba(251,191,36,0.45);background:rgba(120,53,15,0.32);color:#fde68a;font-size:12.5px;font-weight:700;line-height:1.48;}",

      ".v13-hint-footer{display:flex;flex-wrap:wrap;gap:8px;padding:11px 18px 14px;border-top:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.85);}",
      ".v13-hint-more{flex:1 1 220px;min-height:44px;padding:9px 14px;border-radius:10px;border:1.5px solid #fde047;background:linear-gradient(180deg,#ca8a04,#a16207);color:#fefce8;font-size:clamp(13.5px,1.8vw,15.5px);font-weight:900;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,0.35);}",
      ".v13-hint-more:hover:not(:disabled){filter:brightness(1.12);}",
      ".v13-hint-more:disabled{opacity:0.5;cursor:default;background:rgba(51,65,85,0.8);border-color:rgba(148,163,184,0.4);color:#cbd5e1;box-shadow:none;}",
      ".v13-hint-reset{min-height:44px;padding:9px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.45);background:rgba(30,41,59,0.9);color:#cbd5e1;font-size:13px;font-weight:700;cursor:pointer;}",
      ".v13-hint-reset:hover{filter:brightness(1.15);}",

      "@media (max-width:600px){",
      "  #v13-hint-btn{font-size:11px;padding:2px 8px;}",
      "  #v13-hint-modal{width:95vw;max-height:86vh;border-radius:13px;}",
      "  .v13-hint-header,.v13-hint-body,.v13-hint-footer{padding-left:13px;padding-right:13px;}",
      "  .v13-hint-meter{padding-left:13px;padding-right:13px;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureModal() {
    var bd = document.getElementById("v13-hint-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "v13-hint-backdrop";
      bd.addEventListener("click", closeModal);
      document.body.appendChild(bd);
    }
    var modal = document.getElementById("v13-hint-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "v13-hint-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "冒険のヒント");
      var _hd = document.createElement("div"); _hd.className = "v13-hint-header";
      var _tw = document.createElement("div"); _tw.className = "v13-hint-title-wrap";
      var _h3 = document.createElement("h3"); _h3.className = "v13-hint-title"; _h3.textContent = "💡 冒険のヒント";
      var _lc = document.createElement("div"); _lc.className = "v13-hint-loc"; _lc.id = "v13-hint-loc";
      _tw.appendChild(_h3); _tw.appendChild(_lc);
      var _cb = document.createElement("button"); _cb.type = "button"; _cb.className = "v13-hint-close"; _cb.id = "v13-hint-close-btn"; _cb.textContent = "✕ とじる";
      _hd.appendChild(_tw); _hd.appendChild(_cb); modal.appendChild(_hd);
      var _mt = document.createElement("div"); _mt.className = "v13-hint-meter";
      var _sl = document.createElement("span"); _sl.id = "v13-hint-step-label"; _sl.textContent = "ヒント 1 / 4";
      var _dt = document.createElement("span"); _dt.className = "v13-hint-dots"; _dt.id = "v13-hint-dots";
      _mt.appendChild(_sl); _mt.appendChild(_dt); modal.appendChild(_mt);
      var _bd = document.createElement("div"); _bd.className = "v13-hint-body"; _bd.id = "v13-hint-body"; modal.appendChild(_bd);
      var _ft = document.createElement("div"); _ft.className = "v13-hint-footer";
      var _mb = document.createElement("button"); _mb.type = "button"; _mb.className = "v13-hint-more"; _mb.id = "v13-hint-more-btn";
      var _rb = document.createElement("button"); _rb.type = "button"; _rb.className = "v13-hint-reset"; _rb.id = "v13-hint-reset-btn"; _rb.textContent = "↻ 最初から";
      _ft.appendChild(_mb); _ft.appendChild(_rb); modal.appendChild(_ft);
      document.body.appendChild(modal);

      modal.querySelector("#v13-hint-close-btn").addEventListener("click", closeModal);
      modal.querySelector("#v13-hint-more-btn").addEventListener("click", function () {
        if (currentLevel < 4) {
          currentLevel += 1;
          renderModal();
        }
      });
      modal.querySelector("#v13-hint-reset-btn").addEventListener("click", function () {
        currentLevel = 1;
        renderModal();
      });
    }
    return { bd: bd, modal: modal };
  }

  function renderModal() {
    var els = ensureModal();
    var st = getState();
    var res = buildHints(st);
    var total = res.steps.length;
    if (currentLevel < 1) currentLevel = 1;
    if (currentLevel > total) currentLevel = total;

    els.modal.querySelector("#v13-hint-loc").textContent = "現在地：" + res.locName;
    els.modal.querySelector("#v13-hint-step-label").textContent = "ヒント " + currentLevel + " / " + total + (currentLevel < total ? "（わからなければ次を押そう）" : "（すべて表示中）");

    var dotsEl = els.modal.querySelector("#v13-hint-dots");
    while (dotsEl.firstChild) dotsEl.removeChild(dotsEl.firstChild);
    for (var d = 1; d <= total; d++) {
      var dot = document.createElement("span");
      dot.className = "v13-hint-dot" + (d <= currentLevel ? " on" : "");
      dotsEl.appendChild(dot);
    }

    var bodyEl = els.modal.querySelector("#v13-hint-body");
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
    for (var i = 0; i < currentLevel; i++) {
      var item = res.steps[i];
      var card = document.createElement("div"); card.className = "v13-hint-card" + (i === currentLevel - 1 ? " is-latest" : "");
      var tag = document.createElement("div"); tag.className = "v13-hint-tag"; tag.textContent = String(item.tag || "");
      var txt = document.createElement("div"); txt.className = "v13-hint-text"; txt.textContent = String(item.text || "");
      card.appendChild(tag); card.appendChild(txt); bodyEl.appendChild(card);
    }
    if (res.warning) {
      var wn = document.createElement("div"); wn.className = "v13-hint-warn"; wn.textContent = String(res.warning); bodyEl.appendChild(wn);
    }
    bodyEl.scrollTop = bodyEl.scrollHeight;

    var moreBtn = els.modal.querySelector("#v13-hint-more-btn");
    if (currentLevel < total) {
      moreBtn.disabled = false;
      moreBtn.textContent = "もうすこし詳しいヒントを見る（" + (currentLevel + 1) + "/" + total + "）";
    } else {
      moreBtn.disabled = true;
      moreBtn.textContent = "これがいちばん詳しいヒントです（" + total + "/" + total + "）";
    }
    var resetBtn = els.modal.querySelector("#v13-hint-reset-btn");
    resetBtn.style.display = currentLevel > 1 ? "" : "none";
  }

  function openModal() {
    injectStyle();
    trackLiveState();
    var els = ensureModal();
    isOpen = true;
    renderModal();
    els.bd.classList.add("open");
    els.modal.classList.add("open");
  }

  function closeModal() {
    isOpen = false;
    var bd = document.getElementById("v13-hint-backdrop");
    var modal = document.getElementById("v13-hint-modal");
    if (bd) bd.classList.remove("open");
    if (modal) modal.classList.remove("open");
  }

  function ensureButton() {
    var btn = document.getElementById("v13-hint-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "v13-hint-btn";
      btn.title = "次の進み方のヒントを見る（Hキー）";
      btn.textContent = "💡 ヒント";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (isOpen) closeModal();
        else openModal();
      });
    }
    var hudStat = document.getElementById("hud-stat");
    if (hudStat && hudStat.parentElement) {
      if (btn.parentElement !== hudStat.parentElement) {
        btn.classList.remove("v13-hint-floating");
        btn.classList.add("v13-hint-inline");
        if (hudStat.nextSibling) hudStat.parentElement.insertBefore(btn, hudStat.nextSibling);
        else hudStat.parentElement.appendChild(btn);
      }
    } else if (!btn.parentElement) {
      btn.classList.remove("v13-hint-inline");
      btn.classList.add("v13-hint-floating");
      document.body.appendChild(btn);
    }
    return btn;
  }

  function shouldHideButton() {
    var st = getState();
    if (!st || !st.mapId) return true;
    var hudLoc = document.getElementById("hud-loc");
    if (hudLoc && /タイトル/.test(hudLoc.textContent || "")) return true;
    var titleEl = document.querySelector("#title-screen, #title-overlay, #start-screen");
    if (titleEl) {
      var tcs = window.getComputedStyle(titleEl);
      if (titleEl.classList.contains("open") || (tcs.display !== "none" && titleEl.getBoundingClientRect().height > 120)) {
        return true;
      }
    }
    var btl = document.getElementById("battle-overlay");
    if (btl && (btl.classList.contains("open") || window.getComputedStyle(btl).display !== "none")) return true;
    if (document.querySelector("[data-hq], #sl-mp-quiz-backdrop.open")) return true;
    return false;
  }

  function syncUi() {
    trackLiveState();
    var btn = ensureButton();
    var hide = shouldHideButton();
    btn.classList.toggle("v13-hint-hidden", hide);
    if (hide && isOpen) closeModal();
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var t = el.tagName;
    return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || !!el.isContentEditable;
  }

  function init() {
    loadProgress();
    injectStyle();
    ensureButton();
    syncUi();

    document.addEventListener("keydown", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (isTypingTarget(ev.target)) return;
      if (ev.key === "Escape" && isOpen) {
        ev.preventDefault();
        ev.stopPropagation();
        closeModal();
        return;
      }
      if ((ev.key === "h" || ev.key === "H") && !ev.repeat) {
        if (shouldHideButton()) return;
        var menu = document.getElementById("menu-overlay");
        if (menu && (menu.classList.contains("open") || window.getComputedStyle(menu).display !== "none")) return;
        ev.preventDefault();
        if (isOpen) closeModal();
        else openModal();
      }
    }, true);

    setInterval(syncUi, 450);
  }

  window.SL.StageHint = {
    version: "v13-stage-hint-1.0",
    data: HINT_DATA,
    open: openModal,
    close: closeModal,
    nextLevel: function () { if (currentLevel < 4) currentLevel++; if (isOpen) renderModal(); return currentLevel; },
    resetLevel: function () { currentLevel = 1; if (isOpen) renderModal(); },
    clearHistory: function () { visitedMaps = {}; talkedNpcs = {}; saveProgress(); currentLevel = 1; },
    getHints: function () { return buildHints(getState()); },
    addCustomRule: function (fn) { if (typeof fn === "function") customRules.push(fn); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", syncUi);
})();
