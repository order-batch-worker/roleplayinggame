// v12 Party & Wagon Follow + Quick Save Button + Fast-Travel Spell "ほしとび"
(function() {
  window.SL = window.SL || {};
  if (window.SL._v12PartySaveZoomLoaded) return;
  window.SL._v12PartySaveZoomLoaded = true;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function _txt(v) {
    var str = String(v == null ? "" : v);
    if (typeof document.createTextNode === "function") return document.createTextNode(str);
    var sp = document.createElement("span");
    sp.textContent = str;
    return sp;
  }
  function _el(tag, cls, text, attrs) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
        if (k === "style") el.style.cssText = attrs[k];
        else if (k === "id") el.id = attrs[k];
        else if (k === "type") el.type = attrs[k];
        else if (k === "width") el.width = attrs[k];
        else if (k === "height") el.height = attrs[k];
        else el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }
  function _clear(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }

  function makeOffscreen(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  // =========================================================================
  // 1. オリジナル移動呪文「ほしとび」（ファストトラベル機能・オリジナル仕様）
  // =========================================================================
  var EXTRA_ZOOM_POINTS = {
    manabia_home:   { name: "主人公の家（全回復・マナビア）", mapId: "manabia_home",   x: 6, y: 6,  dir: "up" },
    manabia_school: { name: "マナビア学舎（研究所）",           mapId: "manabia_school", x: 5, y: 6,  dir: "up" },
    field_start:    { name: "はじまりの草原（第1部フィールド）", mapId: "field_start",   x: 7, y: 10, dir: "right" },
    continent_main: { name: "統合の大陸（第2部ワールド）",       mapId: "continent_main",x: 9, y: 8,  dir: "right" }
  };

  var ZOOM_DISPLAY_ORDER = [
    "manabia_home", "manabia_town", "manabia_school", "field_start", "shrine_wisdom",
    "continent_main", "togo_city", "tower_parallel", "tower_serial", "tower_unique",
    "star_altar", "demon_castle_1f", "demon_throne",
    "hidden_dungeon_1", "hidden_dungeon_2", "hidden_dungeon_3",
    "stage_12", "stage_13", "stage_14", "stage_15", "stage_16",
    "stage_17", "stage_18", "stage_19", "stage_20"
  ];

  function registerHoshitobiSpellAndPoints() {
    if (window.SL.Monsters && window.SL.Monsters.SKILLS) {
      if (!window.SL.Monsters.SKILLS["ほしとび"]) {
        window.SL.Monsters.SKILLS["ほしとび"] = {
          mp: 0,
          type: "zoom",
          fieldOnly: true,
          desc: "一度訪れた村・都・祠・塔へ瞬時に移動する（移動専用・MP 0）"
        };
      }
    }
    if (window.SL.State && window.SL.State.ZOOM_POINTS) {
      var zp = window.SL.State.ZOOM_POINTS;
      Object.keys(EXTRA_ZOOM_POINTS).forEach(function(k) {
        if (!zp[k]) zp[k] = EXTRA_ZOOM_POINTS[k];
      });
    }
  }

  function ensureHeroHasHoshitobi() {
    registerHoshitobiSpellAndPoints();
    if (!window.SL.State || !window.SL.State.get) return;
    var st = window.SL.State.get();
    if (!st) return;
    if (st.party && st.party[0]) {
      if (!Array.isArray(st.party[0].skills)) st.party[0].skills = [];
      if (st.party[0].skills.indexOf("ほしとび") === -1) {
        st.party[0].skills.push("ほしとび");
      }
    }
    if (!Array.isArray(st.visitedZooms)) st.visitedZooms = ["manabia_home", "manabia_town"];
    if (st.visitedZooms.indexOf("manabia_home") === -1) st.visitedZooms.unshift("manabia_home");
    if (st.visitedZooms.indexOf("manabia_town") === -1) st.visitedZooms.push("manabia_town");
    if (st.mapId && window.SL.State.registerZoom) {
      window.SL.State.registerZoom(st.mapId);
    }
  }

  function hookStateLifecycle() {
    var S = window.SL.State;
    if (!S || S._v12PszHooked) return;
    S._v12PszHooked = true;
    /*V14_WG_EVT*/ if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("v14:wagonChanged", function () {
        updateWagonHud();
        if (typeof syncActionButtons === "function") syncActionButtons();
      });
    }
    ["reset", "loadFromSlot", "load", "importJSON", "moveToWagon", "moveToParty", "recruitMonster", "addCustomAlly", "releaseFromWagon"].forEach(function(fn) {
      if (typeof S[fn] === "function") {
        var orig = S[fn];
        S[fn] = function() {
          var res = orig.apply(this, arguments);
          ensureHeroHasHoshitobi();
          updateWagonHud();
          syncActionButtons();
          return res;
        };
      }
    });
    ["saveToSlot", "save", "markDirty", "clearDirty"].forEach(function(fn) {
      if (typeof S[fn] === "function") {
        var orig = S[fn];
        S[fn] = function() {
          var res = orig.apply(this, arguments);
          syncActionButtons();
          return res;
        };
      }
    });
  }

  function castHoshitobi(destId) {
    ensureHeroHasHoshitobi();
    var zPts = window.SL.State && window.SL.State.ZOOM_POINTS;
    if (!zPts || !zPts[destId]) return;
    var pt = zPts[destId];
    closeCustomModals();
    if (window.SL.UI && window.SL.UI.isMenu && window.SL.UI.isMenu()) {
      window.SL.UI.closeMenu();
    }
    if (window.SL.Engine && window.SL.Engine.clearAllInputs) {
      window.SL.Engine.clearAllInputs();
    }
    if (window.SL.Audio && window.SL.Audio.playSE) {
      window.SL.Audio.playSE("zoom");
    }

    var fx = document.createElement("div");
    fx.className = "sl-zoom-flash";
    document.body.appendChild(fx);
    setTimeout(function() {
      if (window.SL.Engine && window.SL.Engine.warpTo) {
        window.SL.Engine.warpTo(pt.mapId, pt.x, pt.y, pt.dir);
      }
      if (window.SL.UI && window.SL.UI.showToast) {
        window.SL.UI.showToast("🕊 ほしとび！ " + pt.name + " へ 移動した！");
      }
    }, 140);
    setTimeout(function() {
      if (fx && fx.parentNode) fx.remove();
    }, 460);
  }

  // =========================================================================
  // 2. 仲間＆馬車の追従エンジン（スプライト生成・隊列補間・クリック判定）
  // =========================================================================
  var trail = [];
  var lastMapId = null;
  var lastHeroX = -999;
  var lastHeroY = -999;
  var monsterSpriteCache = {};
  var wagonSpriteCache = {};
  var lastWagonHitbox = null;

  function resolveHumanRole(u) {
    if (!u) return "villager";
    if (u.isHero || u.id === "hero") return "hero";
    if (u.partnerKey === "lina" || u.id === "partner_lina") return "girl";
    if (u.partnerKey === "clara" || u.id === "partner_clara") return "clara";
    if (u.partnerKey === "hinata" || u.id === "partner_hinata") return "hinata";
    if (u.id === "child_sora" || u.name === "ソラ") return "sora";
    if (u.id === "child_mirai" || u.name === "ミライ") return "mirai";
    if (u.id === "ally_spirit_arca" || u.name === "アルカ") return "spirit";
    return "villager";
  }

  function getMonsterFollowerCanvas(monsterId) {
    if (!monsterId) return null;
    if (monsterSpriteCache[monsterId]) return monsterSpriteCache[monsterId];
    if (!window.SL.Monsters || !window.SL.Monsters.get || !window.SL.Monsters.drawMonster) return null;
    var sp = window.SL.Monsters.get(monsterId);
    if (!sp) return null;
    var c = makeOffscreen(32, 32);
    window.SL.Monsters.drawMonster(c, sp);
    monsterSpriteCache[monsterId] = c;
    return c;
  }

  // オリジナル・ドット絵「星渡りの幌馬車」(20x18)
  function getWagonCanvas(dir, step) {
    var orient = (dir === "left" || dir === "right") ? "side_" + dir : "vert_" + (dir || "down");
    var key = orient + "_" + (step ? 1 : 0);
    if (wagonSpriteCache[key]) return wagonSpriteCache[key];

    var c = makeOffscreen(20, 18);
    var g = c.getContext("2d");
    function r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }

    var bob = step ? 1 : 0;
    r(2, 15, 16, 3, "rgba(0,0,0,0.42)");

    if (dir === "left" || dir === "right") {
      var frontX = (dir === "right") ? 17 : 0;
      r(frontX, 11 + bob, 3, 2, "#b45309");
      r(frontX, 11 + bob, 3, 1, "#fde68a");
      r(3, 2 + bob, 14, 7, "#f8fafc");
      r(4, 1 + bob, 12, 2, "#e2e8f0");
      r(3, 4 + bob, 14, 2, "#1d4ed8");
      r(3, 6 + bob, 14, 1, "#fde047");
      r(9, 2 + bob, 2, 2, "#facc15");
      r(6, 2 + bob, 1, 7, "rgba(15,23,42,0.22)");
      r(13, 2 + bob, 1, 7, "rgba(15,23,42,0.22)");
      r(2, 9 + bob, 16, 4, "#92400e");
      r(3, 9 + bob, 14, 1, "#d97706");
      r(2, 12 + bob, 16, 1, "#451a03");
      r(8, 10 + bob, 4, 2, "#fef08a");
      var wx = [4, 13];
      for (var i = 0; i < 2; i++) {
        r(wx[i], 12, 4, 4, "#451a03");
        r(wx[i] + 1, 13, 2, 2, "#f59e0b");
        if (step) {
          r(wx[i] + 1, 12, 1, 4, "#fde68a");
        } else {
          r(wx[i], 13, 4, 1, "#fde68a");
        }
      }
    } else {
      r(3, 2 + bob, 14, 8, "#f8fafc");
      r(5, 1 + bob, 10, 2, "#e2e8f0");
      r(3, 5 + bob, 14, 2, "#1d4ed8");
      r(3, 7 + bob, 14, 1, "#fde047");
      if (dir === "up") {
        r(6, 4 + bob, 8, 5, "#1e293b");
        r(7, 5 + bob, 6, 3, "#fde68a");
        r(9, 4 + bob, 2, 5, "#3b82f6");
      } else {
        r(9, 2 + bob, 2, 2, "#facc15");
        r(7, 4 + bob, 6, 3, "#93c5fd");
      }
      r(3, 10 + bob, 14, 3, "#92400e");
      r(4, 10 + bob, 12, 1, "#d97706");
      r(3, 12 + bob, 14, 1, "#451a03");
      var wy = step ? 12 : 11;
      r(1, wy, 2, 5, "#451a03");
      r(1, wy + 1 + (step ? 0 : 1), 2, 1, "#fde68a");
      r(17, wy, 2, 5, "#451a03");
      r(17, wy + 1 + (step ? 1 : 0), 2, 1, "#fde68a");
    }

    wagonSpriteCache[key] = c;
    return c;
  }

  function isTileWalkable(mapObj, x, y) {
    if (!mapObj || !mapObj.grid) return false;
    if (y < 0 || y >= mapObj.grid.length) return false;
    var row = mapObj.grid[y];
    if (x < 0 || x >= row.length) return false;
    var legend = window.SL.Maps && window.SL.Maps.TILE_LEGEND;
    if (!legend) return true;
    var info = legend[row[x]];
    return !!(info && !info.solid);
  }

  function oppositeDelta(dir) {
    if (dir === "up") return { dx: 0, dy: 1 };
    if (dir === "down") return { dx: 0, dy: -1 };
    if (dir === "left") return { dx: 1, dy: 0 };
    if (dir === "right") return { dx: -1, dy: 0 };
    return { dx: 0, dy: 1 };
  }

  function dirBetween(fx, fy, tx, ty, fallback) {
    var dx = tx - fx;
    var dy = ty - fy;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
    if (Math.abs(dy) > 0) return dy > 0 ? "down" : "up";
    return fallback || "down";
  }

  function resetTrail(mapId, x, y, dir, mapObj) {
    lastMapId = mapId;
    lastHeroX = x;
    lastHeroY = y;
    var d = dir || "down";
    var opp = oppositeDelta(d);
    trail = [];
    var cx = x, cy = y;
    for (var i = 0; i < 6; i++) {
      var nx = cx + opp.dx;
      var ny = cy + opp.dy;
      if (mapObj && isTileWalkable(mapObj, nx, ny)) {
        cx = nx;
        cy = ny;
      }
      trail.push({ x: cx, y: cy, dir: d });
    }
  }

  function ensureTrailLength(needed, st, mapObj) {
    if (needed <= trail.length) return;
    var tail = trail.length > 0 ? trail[trail.length - 1] : { x: st.x, y: st.y, dir: st.dir || "down" };
    while (trail.length < needed) {
      var opp = oppositeDelta(tail.dir);
      var cands = [
        { x: tail.x + opp.dx, y: tail.y + opp.dy },
        { x: tail.x - opp.dy, y: tail.y + opp.dx },
        { x: tail.x + opp.dy, y: tail.y - opp.dx }
      ];
      var placed = null;
      for (var i = 0; i < cands.length; i++) {
        var cx = cands[i].x, cy = cands[i].y;
        if (!isTileWalkable(mapObj, cx, cy)) continue;
        var dup = (cx === st.x && cy === st.y);
        for (var j = 0; j < trail.length; j++) {
          if (trail[j].x === cx && trail[j].y === cy) { dup = true; break; }
        }
        if (!dup) {
          placed = { x: cx, y: cy, dir: dirBetween(cx, cy, tail.x, tail.y, tail.dir) };
          break;
        }
      }
      tail = placed || { x: tail.x, y: tail.y, dir: tail.dir };
      trail.push(tail);
    }
  }

  function recordStep(fromX, fromY, dir) {
    trail.unshift({ x: fromX, y: fromY, dir: dir || "down" });
    if (trail.length > 8) trail.length = 8;
  }

  function drawPartyAndWagon(ctx, st, mapObj, camX, camY, moving, moveFromX, moveFromY, moveToX, moveToY, moveProgress, animTick, TILE) {
    var sprites = window.SL.Sprites;
    if (!sprites || !st || !st.party || !st.party.length) return;

    var dist = Math.abs(st.x - lastHeroX) + Math.abs(st.y - lastHeroY);
    if (lastMapId !== st.mapId || dist > 1 || trail.length === 0) {
      resetTrail(st.mapId, st.x, st.y, st.dir, mapObj);
    }
    lastMapId = st.mapId;
    lastHeroX = st.x;
    lastHeroY = st.y;

    var party = (window.SL && window.SL.V18PartyCoffin && window.SL.V18PartyCoffin.getOrderedFieldParty) ? window.SL.V18PartyCoffin.getOrderedFieldParty(st.party) : st.party;
    var wagon = Array.isArray(st.wagon) ? st.wagon : [];
    var hasWagon = wagon.length > 0;
    var neededSlots = Math.max(0, party.length - 1) + (hasWagon ? 1 : 0);
    ensureTrailLength(neededSlots, st, mapObj);

    var _mrs = window.SL && window.SL._moveRenderState;
    var stepFrame = moving ? ((_mrs && typeof _mrs.walkCycle === "number") ? (Math.floor(_mrs.walkCycle) & 1) : (moveProgress > 0.5 ? 1 : 0)) : 0;
    var _stepBob = moving ? Math.round(Math.abs(Math.sin(moveProgress * Math.PI * 2)) * 1.4) : 0;
    var entities = [];

    var hx = moving ? (moveFromX + (moveToX - moveFromX) * moveProgress) * TILE : st.x * TILE;
    var hy = (moving ? (moveFromY + (moveToY - moveFromY) * moveProgress) * TILE : st.y * TILE) - _stepBob;
    entities.push({
      kind: "hero", order: 0, px: hx, py: hy,
      dir: st.dir || "down", step: stepFrame, unit: party[0]
    });

    for (var i = 1; i < party.length; i++) {
      var fromP = trail[i - 1] || { x: st.x, y: st.y, dir: st.dir };
      var toP = (i === 1) ? { x: moveFromX, y: moveFromY, dir: st.dir } : (trail[i - 2] || fromP);
      var fpx = moving ? (fromP.x + (toP.x - fromP.x) * moveProgress) * TILE : fromP.x * TILE;
      var fpy = moving ? (fromP.y + (toP.y - fromP.y) * moveProgress) * TILE : fromP.y * TILE;
      var movedThisStep = moving && (fromP.x !== toP.x || fromP.y !== toP.y);
      var fdir = movedThisStep ? dirBetween(fromP.x, fromP.y, toP.x, toP.y, fromP.dir) : (fromP.dir || st.dir || "down");
      var allyBob = movedThisStep ? Math.round(Math.abs(Math.sin((moveProgress + (i * 0.25)) * Math.PI * 2)) * 1.2) : 0;
      entities.push({
        kind: "ally", order: i, px: fpx, py: fpy - allyBob,
        dir: fdir, step: movedThisStep ? ((stepFrame + (i % 2)) % 2) : 0, unit: party[i]
      });
    }

    lastWagonHitbox = null;
    if (hasWagon) {
      var wi = party.length;
      var wFrom = trail[wi - 1] || { x: st.x, y: st.y, dir: st.dir };
      var wTo = (wi === 1) ? { x: moveFromX, y: moveFromY, dir: st.dir } : (trail[wi - 2] || wFrom);
      var wpx = moving ? (wFrom.x + (wTo.x - wFrom.x) * moveProgress) * TILE : wFrom.x * TILE;
      var wpy = moving ? (wFrom.y + (wTo.y - wFrom.y) * moveProgress) * TILE : wFrom.y * TILE;
      var wMoved = moving && (wFrom.x !== wTo.x || wFrom.y !== wTo.y);
      var wdir = wMoved ? dirBetween(wFrom.x, wFrom.y, wTo.x, wTo.y, wFrom.dir) : (wFrom.dir || st.dir || "down");
      entities.push({
        kind: "wagon", order: wi, px: wpx, py: wpy,
        dir: wdir, step: wMoved ? stepFrame : 0, count: wagon.length
      });
    }

    entities.sort(function(a, b) {
      if (Math.abs(a.py - b.py) > 0.5) return a.py - b.py;
      return b.order - a.order;
    });

    for (var e = 0; e < entities.length; e++) {
      var ent = entities[e];
      var sx = Math.round(ent.px - camX);
      var sy = Math.round(ent.py - camY);

      var _coffinCv = (ent.unit && (ent.unit.hp || 0) <= 0 && window.SL && window.SL.V18PartyCoffin && window.SL.V18PartyCoffin.getCoffinCanvas) ? window.SL.V18PartyCoffin.getCoffinCanvas() : null;
      if (_coffinCv && (ent.kind === "hero" || ent.kind === "ally")) {
        ctx.drawImage(_coffinCv, sx, sy);
      } else if (ent.kind === "hero") {
        var hu = ent.unit;
        var hMonCv = (hu && hu.monsterId) ? getMonsterFollowerCanvas(hu.monsterId) : null;
        if (hMonCv) {
          var hBounce = ent.step ? -1 : 0;
          if (ent.dir === "right") {
            ctx.save(); ctx.translate(sx + TILE, sy + hBounce); ctx.scale(-1, 1);
            ctx.drawImage(hMonCv, 0, 0, 32, 32, -1, -1, TILE + 2, TILE + 2); ctx.restore();
          } else {
            ctx.drawImage(hMonCv, 0, 0, 32, 32, sx - 1, sy - 1 + hBounce, TILE + 2, TILE + 2);
          }
        } else {
          ctx.drawImage(sprites.getChar((hu && !hu.isHero) ? resolveHumanRole(hu) : "hero", ent.dir, ent.step), sx, sy);
        }
      } else if (ent.kind === "ally") {
        var u = ent.unit;
        ctx.save();
        var monCv = (u && u.monsterId) ? getMonsterFollowerCanvas(u.monsterId) : null;
        if (monCv) {
          var bounce = ent.step ? -1 : 0;
          if (ent.dir === "right") {
            ctx.translate(sx + TILE, sy + bounce);
            ctx.scale(-1, 1);
            ctx.drawImage(monCv, 0, 0, 32, 32, -1, -1, TILE + 2, TILE + 2);
          } else {
            ctx.drawImage(monCv, 0, 0, 32, 32, sx - 1, sy - 1 + bounce, TILE + 2, TILE + 2);
          }
        } else {
          ctx.drawImage(sprites.getChar(resolveHumanRole(u), ent.dir, ent.step), sx, sy);
        }
        ctx.restore();
      } else if (ent.kind === "wagon") {
        var wCv = getWagonCanvas(ent.dir, ent.step);
        var drawX = sx - 2;
        var drawY = sy - 2;
        ctx.drawImage(wCv, drawX, drawY);

        var badgeTxt = String(ent.count);
        var bw = badgeTxt.length > 1 ? 13 : 9;
        var bh = 8;
        var bx = sx + Math.floor((TILE - bw) / 2);
        var by = drawY - 7;
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 7px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeTxt, bx + bw / 2, by + bh / 2 + 0.5);

        lastWagonHitbox = { x: drawX - 4, y: by - 3, w: 28, h: 28 };
      }
    }
  
    /* MP_STEP12B_FIELD_DRAW */
    try {
      var _mpSl = window.SL;
      var _mpBr = _mpSl && _mpSl.MP && _mpSl.MP.Bridge;
      if (_mpBr && _mpBr.isOnline && _mpBr.isOnline()) {
        var _mpMapId =
          (mapObj && (mapObj.id || mapObj.mapId || mapObj.key)) ||
          (st && (st.mapId || (typeof st.map === "string" ? st.map : ""))) ||
          "";
        var _mpTile = 32;
        var _mpMoving = (typeof moving !== "undefined") ? !!moving : false;
        if (_mpBr.onFieldPosition && st && _mpMapId) {
          var _mpX = (_mpMoving && typeof moveToX === "number")
            ? moveToX
            : (st.x !== undefined ? st.x : st.px);
          var _mpY = (_mpMoving && typeof moveToY === "number")
            ? moveToY
            : (st.y !== undefined ? st.y : st.py);
          var _mpLv = (st.party && st.party[0] && st.party[0].lv) || 1;
          var _mpStep = _mpMoving ? (Math.floor(Date.now() / 160) & 3) : 0;
          if (typeof _mpX === "number" && typeof _mpY === "number") {
            _mpBr.onFieldPosition({
              mapId: _mpMapId,
              x: _mpX,
              y: _mpY,
              dir: st.dir || "down",
              step: _mpStep,
              moving: _mpMoving,
              lv: _mpLv
            });
          }
        }
        if (_mpBr.onFieldDraw) {
          _mpBr.onFieldDraw(ctx, {
            mapId: _mpMapId,
            tileSize: _mpTile,
            camX: camX, camY: camY,
            showLocalEmote: true,
            interpAlpha: 0.3
          });
        }
      }
    } catch (_mpDrawErr) { void _mpDrawErr; }
}

  window.SL.PartyTrail = {
    reset: resetTrail,
    recordStep: recordStep,
    drawPartyAndWagon: drawPartyAndWagon,
    getWagonCanvas: getWagonCanvas,
    getMonsterFollowerCanvas: getMonsterFollowerCanvas,
    resolveHumanRole: resolveHumanRole
  };

  // =========================================================================
  // 3. カスタムモーダル管理（セーブ確認 / 馬車メンバー / ほしとび）
  // =========================================================================
  function hasOpenCustomModal() {
    return !!(
      document.getElementById("sl-quicksave-modal") ||
      document.getElementById("sl-wagon-modal") ||
      document.getElementById("sl-zoom-modal")
    );
  }

  function closeCustomModals() {
    ["sl-quicksave-modal", "sl-wagon-modal", "sl-zoom-modal"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
    syncActionButtons();
  }

  function hookUiBusy() {
    var UI = window.SL.UI;
    if (!UI || UI._v12PszBusyHooked) return;
    UI._v12PszBusyHooked = true;

    var origBusy = UI.isBusy;
    UI.isBusy = function() {
      return (origBusy && origBusy()) || hasOpenCustomModal();
    };
    var origModal = UI.isModalOpen;
    UI.isModalOpen = function() {
      return (origModal && origModal()) || hasOpenCustomModal();
    };
    var origClose = UI.closeModal;
    UI.closeModal = function() {
      if (hasOpenCustomModal()) {
        closeCustomModals();
        if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("cancel");
        return;
      }
      if (origClose) return origClose.apply(this, arguments);
    };
    var origHud = UI.updateHUD;
    UI.updateHUD = function() {
      var r = origHud ? origHud.apply(this, arguments) : undefined;
      updateWagonHud();
      syncActionButtons();
      return r;
    };
  }

  function getFieldActionLockReason() {
    if (window.SL.Engine && window.SL.Engine.isInTitle && window.SL.Engine.isInTitle()) {
      return "タイトル画面では使用できません";
    }
    var titleOv = document.getElementById("title-overlay");
    if (titleOv && !titleOv.classList.contains("hidden")) {
      return "タイトル画面では使用できません";
    }
    if ((window.SL.Battle && window.SL.Battle.isActive && window.SL.Battle.isActive()) ||
        (document.getElementById("battle-overlay") && document.getElementById("battle-overlay").classList.contains("open"))) {
      return "戦闘中は使用できません";
    }
    if (document.getElementById("sl-battle-quiz-modal") ||
        document.getElementById("v12-modal-overlay") ||
        (window.SL.V12 && window.SL.V12.isOpen && window.SL.V12.isOpen())) {
      return "クイズ・イベント中は使用できません";
    }
    if (window.SL.Part3 && window.SL.Part3.isEndingOpen && window.SL.Part3.isEndingOpen()) {
      return "エンディング中は使用できません";
    }
    if (window.SL.UI) {
      if (window.SL.UI.isDialogue && window.SL.UI.isDialogue()) return "会話・イベント中は使用できません";
      if (window.SL.UI.isChoice && window.SL.UI.isChoice()) return "選択肢イベント中は使用できません";
      if (window.SL.UI.isDiffOpen && window.SL.UI.isDiffOpen()) return "設定画面を閉じてから押してください";
      if (window.SL.UI.isMenu && window.SL.UI.isMenu()) return "メニューを閉じてから押してください";
      var mo = document.getElementById("modal-overlay");
      if (mo && mo.classList.contains("open")) return "画面を閉じてから押してください";
    }
    return null;
  }

  // ---- A) ワンクリック「保存しますか？」ポップアップ ----
  function openQuickSaveConfirm() {
    if (window.SL.Audio && window.SL.Audio.unlock) window.SL.Audio.unlock();
    if (document.getElementById("sl-quicksave-modal")) {
      closeCustomModals();
      return;
    }
    var lock = getFieldActionLockReason();
    if (lock) {
      if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("cancel");
      if (window.SL.UI && window.SL.UI.showToast) window.SL.UI.showToast("💾 " + lock.replace("使用", "セーブ"));
      return;
    }
    closeCustomModals();
    if (window.SL.Engine && window.SL.Engine.clearAllInputs) window.SL.Engine.clearAllInputs();
    if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("confirm");

    var st = window.SL.State.get();
    var m = window.SL.Maps && window.SL.Maps.get(st.mapId);
    var curSlot = window.SL.State.getActiveSlot ? window.SL.State.getActiveSlot() : 1;
    var dirty = window.SL.State.isDirty ? window.SL.State.isDirty() : false;
    var heroName = window.SL.State.getHeroName ? window.SL.State.getHeroName() : (st.party[0] ? st.party[0].name : "アルト");
    var wagonLen = (st.wagon && st.wagon.length) ? st.wagon.length : 0;

    var ov = document.createElement("div");
    ov.id = "sl-quicksave-modal";
    ov.className = "sl-psz-overlay";
    var qsCard = _el("div", "sl-psz-card sl-psz-save");
    var qsHead = _el("div", "sl-psz-head");
    qsHead.appendChild(_el("span", "", "💾 冒険のきろく"));
    qsHead.appendChild(_el("button", "sl-psz-x", "✕", { type: "button", id: "sl-qs-x" }));
    qsCard.appendChild(qsHead);
    qsCard.appendChild(_el("div", "sl-psz-question", "保存しますか？"));
    var qsInfo = _el("div", "sl-psz-info");
    var rHero = _el("div");
    rHero.appendChild(_txt("・主人公："));
    rHero.appendChild(_el("strong", "", heroName));
    rHero.appendChild(_txt("（Lv." + (st.party[0] ? st.party[0].lv : 1) + "）"));
    qsInfo.appendChild(rHero);
    qsInfo.appendChild(_el("div", "", "・現在地：" + (m ? m.name : st.mapId)));
    qsInfo.appendChild(_el("div", "", "・なかま：パーティ " + st.party.length + "人 ／ 馬車 " + wagonLen + "人"));
    var rSlot = _el("div");
    rSlot.appendChild(_txt("・保存先："));
    rSlot.appendChild(_el("strong", "", "スロット " + curSlot));
    rSlot.appendChild(_txt("（"));
    rSlot.appendChild(_el("span", "", dirty ? "未保存の変更あり" : "保存済み", { style: dirty ? "color:#fbbf24;font-weight:700;" : "color:#6ee7b7;font-weight:700;" }));
    rSlot.appendChild(_txt("）"));
    qsInfo.appendChild(rSlot);
    qsInfo.appendChild(_el("div", "sl-psz-note", "※上書き前のデータも自動で2つ前まで履歴保存されます。"));
    qsCard.appendChild(qsInfo);
    var qsAct = _el("div", "sl-psz-actions");
    qsAct.appendChild(_el("button", "sl-psz-btn primary", "💾 はい、スロット " + curSlot + " に保存する", { type: "button", id: "sl-qs-yes" }));
    qsAct.appendChild(_el("button", "sl-psz-btn secondary", "📂 別のスロット（1〜1500）を選んで保存", { type: "button", id: "sl-qs-pick" }));
    qsAct.appendChild(_el("button", "sl-psz-btn cancel", "いいえ（キャンセル）", { type: "button", id: "sl-qs-no" }));
    qsCard.appendChild(qsAct);
    ov.appendChild(qsCard);

    document.body.appendChild(ov);
    ov.addEventListener("click", function(e) {
      if (e.target === ov) {
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      }
    });
    document.getElementById("sl-qs-x").addEventListener("click", function() {
      if (window.SL.Audio) window.SL.Audio.playSE("cancel");
      closeCustomModals();
    });
    document.getElementById("sl-qs-no").addEventListener("click", function() {
      if (window.SL.Audio) window.SL.Audio.playSE("cancel");
      closeCustomModals();
    });
    document.getElementById("sl-qs-yes").addEventListener("click", function() {
      var res = window.SL.State.saveToSlot(curSlot);
      if (res && res.ok) {
        if (window.SL.Audio) window.SL.Audio.playSE("chest");
        closeCustomModals();
        if (window.SL.UI) {
          window.SL.UI.updateHUD();
          window.SL.UI.showToast("✅ スロット " + curSlot + " に保存しました！");
        }
      } else {
        if (window.SL.Audio) window.SL.Audio.playSE("wrong");
        if (window.SL.UI) window.SL.UI.showToast("⚠ 保存に失敗しました。別スロットをお試しください。");
      }
    });
    document.getElementById("sl-qs-pick").addEventListener("click", function() {
      if (window.SL.Audio) window.SL.Audio.playSE("cursor");
      closeCustomModals();
      if (window.SL.UI && window.SL.UI.openSlotModal) {
        window.SL.UI.openSlotModal("save", {
          onSaved: function(sNo) {
            if (window.SL.UI) {
              window.SL.UI.updateHUD();
              window.SL.UI.showToast("✅ スロット " + sNo + " に保存しました！");
            }
          }
        });
      }
    });
  }

  // ---- B) 馬車メンバー確認＆入替ポップアップ ----
  function renderPortraitInto(canvasEl, unit) {
    if (!canvasEl || !unit) return;
    var g = canvasEl.getContext("2d");
    g.clearRect(0, 0, 32, 32);
    g.imageSmoothingEnabled = false;
    if (unit.monsterId) {
      var mc = getMonsterFollowerCanvas(unit.monsterId);
      if (mc) { g.drawImage(mc, 0, 0, 32, 32); return; }
    }
    if (window.SL.Sprites && window.SL.Sprites.getChar) {
      g.drawImage(window.SL.Sprites.getChar(resolveHumanRole(unit), "down", 0), 0, 0, 16, 16, 0, 0, 32, 32);
    }
  }

  function openWagonModal() {
    if (window.SL.Audio && window.SL.Audio.unlock) window.SL.Audio.unlock();
    var lock = getFieldActionLockReason();
    if (lock) {
      if (window.SL.UI && window.SL.UI.showToast) window.SL.UI.showToast("🐴 " + lock);
      return;
    }
    closeCustomModals();
    if (window.SL.Engine && window.SL.Engine.clearAllInputs) window.SL.Engine.clearAllInputs();
    if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("confirm");

    var ov = document.createElement("div");
    ov.id = "sl-wagon-modal";
    ov.className = "sl-psz-overlay";
    document.body.appendChild(ov);
    /*V14_WSWAP_STATE*/ var swapWagonUnit = null;
    if (!document.getElementById("v14-wswap-css")) {
      var _ws = document.createElement("style"); _ws.id = "v14-wswap-css";
      _ws.textContent =
        ".v14-wswap-btn{white-space:normal!important;line-height:1.25!important;font-size:10px!important;padding:4px 6px!important;max-width:138px;text-align:center}"+
        ".v14-wswap-btn.is-sel{background:linear-gradient(180deg,#ca8a04,#a16207)!important;border-color:#fde047!important;color:#fff!important}"+
        ".sl-w-row.v14-swap-sel{border-color:#facc15!important;background:rgba(234,179,8,.18)!important;box-shadow:0 0 0 1px rgba(250,204,21,.45)}"+
        ".sl-w-row.v14-swap-tgt{border-color:#38bdf8!important;background:rgba(56,189,248,.14)!important;cursor:pointer}"+
        ".sl-w-row.v14-swap-tgt:hover{border-color:#fde047!important;background:rgba(250,204,21,.18)!important}"+
        ".v14-swap-guide{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0;padding:6px 10px;border-radius:8px;font-size:11px;color:#fef08a;background:rgba(202,138,4,.22);border:1px solid #facc15}"+
        ".v14-pswap-pick{background:linear-gradient(180deg,#0284c7,#0369a1)!important;border-color:#7dd3fc!important;color:#fff!important;white-space:nowrap}";
      document.head.appendChild(_ws);
    }

    function render() {
      var _pl = ov.querySelector(".sl-w-list"), _ps = _pl ? _pl.scrollTop : 0;
      var st = window.SL.State.get();
      var party = st.party || [];
      var wagon = st.wagon || [];

      _clear(ov);
      var wgCard = _el("div", "sl-psz-card sl-psz-wagon");
      var wgHead = _el("div", "sl-psz-head");
      wgHead.appendChild(_el("span", "", "🐴 馬車・隊列メンバー（合計 " + (party.length + wagon.length) + " / 12人）"));
      wgHead.appendChild(_el("button", "sl-psz-x", "✕", { type: "button", id: "sl-wg-x" }));
      wgCard.appendChild(wgHead);

      var wSecTitle = _el("div", "sl-w-sec-title");
      wSecTitle.appendChild(_txt("🐴 馬車に乗っている仲間（"));
      wSecTitle.appendChild(_el("strong", "", wagon.length + " / 8人"));
      wSecTitle.appendChild(_txt("）※経験値も獲得"));
      wgCard.appendChild(wSecTitle);

      var wList = _el("div", "sl-w-list");
      if (wagon.length === 0) {
        var wEmp = _el("div", "sl-w-empty");
        wEmp.appendChild(_txt("現在、馬車に乗っているメンバーはいません（0 / 8人）。"));
        wEmp.appendChild(_el("br"));
        wEmp.appendChild(_txt("仲間が5人以上になるか、「馬車へ」で控えにすると馬車がついてきます！"));
        wList.appendChild(wEmp);
      } else {
        for (var i = 0; i < wagon.length; i++) {
          var wu = wagon[i];
          /*V14_WSWAP_BTN*/ var _sw = (swapWagonUnit && swapWagonUnit === wu && party.length >= 2);
          var wRow = _el("div", "sl-w-row in-wagon" + (_sw ? " v14-swap-sel" : ""));
          wRow.appendChild(_el("canvas", "sl-w-icon", null, { width: 32, height: 32, "data-icon-w": i }));
          var wMeta = _el("div", "sl-w-meta");
          var wName = _el("div", "sl-w-name");
          wName.appendChild(_txt(String(wu.name || "") + " "));
          wName.appendChild(_el("small", "", "Lv." + wu.lv + "｜" + (wu.subject || "総合")));
          if (wu.hp <= 0) { wName.appendChild(_txt(" ")); wName.appendChild(_el("span", "sl-w-ko", "戦闘不能")); }
          wMeta.appendChild(wName);
          wMeta.appendChild(_el("div", "sl-w-stat", "HP " + wu.hp + "/" + wu.maxHp + " MP " + wu.mp + "/" + wu.maxMp + " " + (wu.title || "")));
          wRow.appendChild(wMeta);
          if (party.length < 4) {
            wRow.appendChild(_el("button", "top-btn active", "パーティへ", { type: "button", "data-win": i }));
          } else {
            wRow.appendChild(_el("button", "top-btn v14-wswap-btn" + (_sw ? " is-sel" : ""), _sw ? "選択中（やめる）" : "後ろを歩いているパーティーメンバーと入替", { type: "button", "data-wswap": i }));
          }
          wList.appendChild(wRow);
        }
      }
      wgCard.appendChild(wList);

      /*V14_WSWAP_PBTN*/ var _si = swapWagonUnit ? wagon.indexOf(swapWagonUnit) : -1;
      if (_si < 0 || party.length < 2) { swapWagonUnit = null; _si = -1; }
      /*V14_WSWAP_GUIDE*/ var pSecTitle = _el("div", "sl-w-sec-title", null, { style: "margin-top:10px;" });
      pSecTitle.appendChild(_txt("🚶 後ろを歩いているパーティ（"));
      pSecTitle.appendChild(_el("strong", "", party.length + " / 4人"));
      pSecTitle.appendChild(_txt("）"));
      wgCard.appendChild(pSecTitle);
      if (_si >= 0) {
        var sgEl = _el("div", "v14-swap-guide", null, { id: "v14-wg-swap-guide" });
        var sgSp = _el("span");
        sgSp.appendChild(_txt("⇄ "));
        sgSp.appendChild(_el("strong", "", wagon[_si].name));
        sgSp.appendChild(_txt(" と入替えるメンバーを選択"));
        sgEl.appendChild(sgSp);
        sgEl.appendChild(_el("button", "top-btn", "やめる", { type: "button", id: "v14-wg-swap-cancel" }));
        wgCard.appendChild(sgEl);
      }

      var pList = _el("div", "sl-w-list");
      for (var p = 0; p < party.length; p++) {
        var pu = party[p];
        var _pk = (_si >= 0 && p > 0);
        var pRow = _el("div", "sl-w-row" + (_pk ? " v14-swap-tgt" : ""), null, _pk ? { "data-pswap-row": p } : null);
        pRow.appendChild(_el("canvas", "sl-w-icon", null, { width: 32, height: 32, "data-icon-p": p }));
        var pMeta = _el("div", "sl-w-meta");
        var pName = _el("div", "sl-w-name");
        pName.appendChild(_txt((p + 1) + ". " + String(pu.name || "") + " "));
        pName.appendChild(_el("small", "", "Lv." + pu.lv + "｜" + (pu.subject || "総合")));
        if (pu.hp <= 0) { pName.appendChild(_txt(" ")); pName.appendChild(_el("span", "sl-w-ko", "戦闘不能")); }
        pMeta.appendChild(pName);
        pMeta.appendChild(_el("div", "sl-w-stat", "HP " + pu.hp + "/" + pu.maxHp + " MP " + pu.mp + "/" + pu.maxMp));
        pRow.appendChild(pMeta);
        if (p === 0) pRow.appendChild(_el("span", "sl-w-lead", "先頭"));
        else if (_pk) pRow.appendChild(_el("button", "top-btn active v14-pswap-pick", "この仲間と入替", { type: "button", "data-pswap-pick": p }));
        else if (wagon.length < 8) pRow.appendChild(_el("button", "top-btn", "馬車へ", { type: "button", "data-pout": p }));
        else pRow.appendChild(_el("span", "sl-w-lead", "満員"));
        pList.appendChild(pRow);
      }
      wgCard.appendChild(pList);

      var wgAct = _el("div", "sl-psz-actions", null, { style: "margin-top:10px;display:flex;flex-direction:row;gap:8px;" });
      wgAct.appendChild(_el("button", "sl-psz-btn secondary", "📋 なかま編成へ", { type: "button", id: "sl-wg-menu", style: "flex:1;" }));
      wgAct.appendChild(_el("button", "sl-psz-btn cancel", "とじる", { type: "button", id: "sl-wg-close", style: "flex:1;" }));
      wgCard.appendChild(wgAct);
      ov.appendChild(wgCard);

      var wCvs = ov.querySelectorAll("[data-icon-w]");
      for (var a = 0; a < wCvs.length; a++) {
        renderPortraitInto(wCvs[a], wagon[parseInt(wCvs[a].getAttribute("data-icon-w"), 10)]);
      }
      var pCvs = ov.querySelectorAll("[data-icon-p]");
      for (var b = 0; b < pCvs.length; b++) {
        renderPortraitInto(pCvs[b], party[parseInt(pCvs[b].getAttribute("data-icon-p"), 10)]);
      }

      document.getElementById("sl-wg-x").addEventListener("click", function() {
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      });
      document.getElementById("sl-wg-close").addEventListener("click", function() {
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      });
      document.getElementById("sl-wg-menu").addEventListener("click", function() {
        if (window.SL.Audio) window.SL.Audio.playSE("cursor");
        closeCustomModals();
        if (window.SL.UI && window.SL.UI.openMenu) window.SL.UI.openMenu("party");
      });

      var inBtns = ov.querySelectorAll("[data-win]");
      for (var c = 0; c < inBtns.length; c++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var idx = parseInt(btn.getAttribute("data-win"), 10);
            if (window.SL.State.moveToParty(idx)) {
              if (window.SL.Audio) window.SL.Audio.playSE("confirm");
              render();
            }
          });
        })(inBtns[c]);
      }
      var outBtns = ov.querySelectorAll("[data-pout]");
      for (var d = 0; d < outBtns.length; d++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var idx = parseInt(btn.getAttribute("data-pout"), 10);
            if (window.SL.State.moveToWagon(idx)) {
              if (window.SL.Audio) window.SL.Audio.playSE("confirm");
              render();
            }
          });
        })(outBtns[d]);
      }
      /*V14_WSWAP_EVT*/ var _nl = ov.querySelector(".sl-w-list"); if (_nl && _ps > 0) _nl.scrollTop = _ps;
      var swBtns = ov.querySelectorAll("[data-wswap]");
      for (var e = 0; e < swBtns.length; e++) {
        (function(btn) {
          btn.addEventListener("click", function() {
            var wi = parseInt(btn.getAttribute("data-wswap"), 10);
            var stN = window.SL.State.get(), u = stN && stN.wagon ? stN.wagon[wi] : null;
            swapWagonUnit = (u && swapWagonUnit !== u) ? u : null;
            if (window.SL.Audio) window.SL.Audio.playSE(swapWagonUnit ? "cursor" : "cancel");
            render();
            if (swapWagonUnit) { var g = document.getElementById("v14-wg-swap-guide"); if (g && g.scrollIntoView) g.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
          });
        })(swBtns[e]);
      }
      var _cb = document.getElementById("v14-wg-swap-cancel");
      if (_cb) _cb.addEventListener("click", function() { swapWagonUnit = null; if (window.SL.Audio) window.SL.Audio.playSE("cancel"); render(); });
      var _pr = ov.querySelectorAll("[data-pswap-row]");
      for (var k = 0; k < _pr.length; k++) {
        (function(row) {
          row.addEventListener("click", function() {
            var pi = parseInt(row.getAttribute("data-pswap-row"), 10), stN = window.SL.State.get();
            var wi = swapWagonUnit ? (stN.wagon || []).indexOf(swapWagonUnit) : -1;
            if (wi < 0 || pi < 1 || pi >= stN.party.length) { swapWagonUnit = null; render(); return; }
            var pu = stN.party[pi], wu = stN.wagon[wi];
            stN.party[pi] = wu; stN.wagon[wi] = pu; swapWagonUnit = null;
            window.SL.State.markDirty();
            if (window.SL.Audio) window.SL.Audio.playSE("confirm");
            if (window.SL.UI && window.SL.UI.updateHUD) window.SL.UI.updateHUD();
            if (window.SL.Engine && window.SL.Engine.render) window.SL.Engine.render();
            if (window.SL.UI && window.SL.UI.showToast) window.SL.UI.showToast(wu.name + ' と ' + pu.name + ' を入替えた！');
            updateWagonHud(); if (typeof syncActionButtons === "function") syncActionButtons(); render();
          });
        })(_pr[k]);
      }
      /*V14_WG_REL*/ if (window.SL && window.SL.V14Release && window.SL.V14Release.enhanceWagonModal) {
        window.SL.V14Release.enhanceWagonModal(ov, function () {
          updateWagonHud();
          if (typeof syncActionButtons === 'function') syncActionButtons();
          render();
        });
      }
    }

    ov.addEventListener("click", function(e) {
      if (e.target === ov) {
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      }
    });
    render();
  }

  // ---- C) 移動呪文「ほしとび」（ファストトラベル）ポップアップ ----
  function openHoshitobiModal() {
    if (window.SL.Audio && window.SL.Audio.unlock) window.SL.Audio.unlock();
    if (document.getElementById("sl-zoom-modal")) {
      closeCustomModals();
      return;
    }
    var lock = getFieldActionLockReason();
    if (lock) {
      if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("cancel");
      if (window.SL.UI && window.SL.UI.showToast) window.SL.UI.showToast("🕊 " + lock.replace("使用", "「ほしとび」は使用"));
      return;
    }
    ensureHeroHasHoshitobi();
    closeCustomModals();
    if (window.SL.Engine && window.SL.Engine.clearAllInputs) window.SL.Engine.clearAllInputs();
    if (window.SL.Audio && window.SL.Audio.playSE) window.SL.Audio.playSE("confirm");

    var st = window.SL.State.get();
    var zPts = window.SL.State.ZOOM_POINTS || {};
    var visited = st.visitedZooms || ["manabia_home", "manabia_town"];
    var visitedSet = {};
    for (var i = 0; i < visited.length; i++) visitedSet[visited[i]] = true;

    var ordered = [];
    for (var k = 0; k < ZOOM_DISPLAY_ORDER.length; k++) {
      var id = ZOOM_DISPLAY_ORDER[k];
      if (visitedSet[id] && zPts[id]) ordered.push(id);
    }
    visited.forEach(function(id) {
      if (ordered.indexOf(id) === -1 && zPts[id]) ordered.push(id);
    });

    var totalPts = Object.keys(zPts).length;
    var ov = document.createElement("div");
    ov.id = "sl-zoom-modal";
    ov.className = "sl-psz-overlay";
    var zmCard = _el("div", "sl-psz-card sl-psz-zoom");
    var zmHead = _el("div", "sl-psz-head");
    zmHead.appendChild(_el("span", "", "🕊 じゅもん「ほしとび」（" + ordered.length + " / " + totalPts + " か所）"));
    zmHead.appendChild(_el("button", "sl-psz-x", "✕", { type: "button", id: "sl-zm-x" }));
    zmCard.appendChild(zmHead);
    zmCard.appendChild(_el("div", "sl-psz-note", "一度訪れた場所へ、MP消費なしで一瞬で移動できます。", { style: "margin:0 0 8px;font-size:12px;" }));
    var zmList = _el("div", "sl-w-list", null, { style: "max-height:56vh;" });
    for (var j = 0; j < ordered.length; j++) {
      var zid = ordered[j];
      var pt = zPts[zid];
      var isHere = (st.mapId === pt.mapId);
      var zBtn = _el("button", "choice-btn sl-z-btn", null, { type: "button", "data-hz": zid });
      zBtn.appendChild(_el("span", "", "🕊 " + pt.name));
      zBtn.appendChild(_el("span", isHere ? "sl-z-here" : "sl-z-go", isHere ? "現在地" : "飛ぶ ▶"));
      zmList.appendChild(zBtn);
    }
    zmCard.appendChild(zmList);
    var zmAct = _el("div", "sl-psz-actions", null, { style: "margin-top:8px;" });
    zmAct.appendChild(_el("button", "sl-psz-btn cancel", "やめる", { type: "button", id: "sl-zm-cancel" }));
    zmCard.appendChild(zmAct);
    ov.appendChild(zmCard);

    document.body.appendChild(ov);
    ov.addEventListener("click", function(e) {
      if (e.target === ov) {
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      }
    });
    document.getElementById("sl-zm-x").addEventListener("click", function() {
      if (window.SL.Audio) window.SL.Audio.playSE("cancel");
      closeCustomModals();
    });
    document.getElementById("sl-zm-cancel").addEventListener("click", function() {
      if (window.SL.Audio) window.SL.Audio.playSE("cancel");
      closeCustomModals();
    });
    var zBtns = ov.querySelectorAll("[data-hz]");
    for (var m = 0; m < zBtns.length; m++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          castHoshitobi(btn.getAttribute("data-hz"));
        });
      })(zBtns[m]);
    }
  }

  // =========================================================================
  // 4. 常設UI配置（セーブボタン / ほしとびボタン / 馬車ステータスチップ）
  // =========================================================================
  function installTopbarButtons() {
    var ctrl = document.querySelector(".topbar-controls");
    if (!ctrl) return;
    var exitBtn = document.getElementById("btn-exit");

    if (!document.getElementById("btn-quick-zoom")) {
      var zBtn = document.createElement("button");
      zBtn.type = "button";
      zBtn.id = "btn-quick-zoom";
      zBtn.className = "top-btn sl-btn-zoom";
      zBtn.title = "じゅもん「ほしとび」（訪れた場所へ瞬間移動）";
      zBtn.textContent = "🕊 ほしとび";
      if (exitBtn && exitBtn.parentNode === ctrl) ctrl.insertBefore(zBtn, exitBtn);
      else ctrl.appendChild(zBtn);
      zBtn.addEventListener("click", openHoshitobiModal);
    }

    if (!document.getElementById("btn-quick-save")) {
      var sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.id = "btn-quick-save";
      sBtn.className = "top-btn sl-btn-save";
      sBtn.title = "現在の冒険をセーブ（戦闘・イベント以外でワンクリック保存）";
      sBtn.textContent = "💾 セーブ";
      if (exitBtn && exitBtn.parentNode === ctrl) ctrl.insertBefore(sBtn, exitBtn);
      else ctrl.appendChild(sBtn);
      sBtn.addEventListener("click", openQuickSaveConfirm);
    }
  }

  function installWagonHud() {
    var stage = document.querySelector(".stage-wrap");
    if (!stage || document.getElementById("sl-wagon-hud")) return;
    var chip = document.createElement("button");
    chip.type = "button";
    chip.id = "sl-wagon-hud";
    chip.className = "sl-wagon-hud hidden";
    chip.title = "クリックして馬車に乗っているメンバーを確認・入替";
    chip.addEventListener("click", openWagonModal);
    stage.appendChild(chip);
  }

  function updateWagonHud() {
    var chip = document.getElementById("sl-wagon-hud");
    if (!chip || !window.SL.State || !window.SL.State.get) return;
    var st = window.SL.State.get();
    if (!st) return;

    var lock = getFieldActionLockReason();
    var party = st.party || [];
    var wagon = st.wagon || [];

    if (lock || (wagon.length === 0 && party.length <= 1)) {
      if (chip._v12WagonSig !== "HIDDEN") {
        chip.classList.add("hidden");
        chip._v12WagonSig = "HIDDEN";
      }
      return;
    }

    var wNames = wagon.length > 0 ? wagon.map(function(u) { return u.name + (u.hp <= 0 ? "(休)" : ""); }) : [];
    var wPreview = wNames.length > 0 ? (wNames.slice(0, 4).join("・") + (wNames.length > 4 ? " 他" + (wNames.length - 4) + "人" : "")) : "";
    var wSig = wagon.length + "|" + party.length + "|" + wPreview;
    if (chip._v12WagonSig === wSig) return;
    chip._v12WagonSig = wSig;

    chip.classList.remove("hidden");
    _clear(chip);
    if (wagon.length > 0) {
      chip.classList.add("has-members");
      chip.appendChild(_el("span", "sl-wh-badge", "🐴 馬車 " + wagon.length + "/8人"));
      chip.appendChild(_el("span", "sl-wh-names", wPreview));
      chip.appendChild(_el("span", "sl-wh-hint", "詳細▼"));
    } else {
      chip.classList.remove("has-members");
      chip.appendChild(_el("span", "sl-wh-badge", "🐴 馬車 0/8人"));
      chip.appendChild(_el("span", "sl-wh-names", "控えなし（隊列 " + party.length + "人）"));
    }
  }

  function syncActionButtons() {
    var lock = getFieldActionLockReason();
    var dirty = (window.SL.State && window.SL.State.isDirty) ? window.SL.State.isDirty() : false;

    var sBtn = document.getElementById("btn-quick-save");
    if (sBtn) {
      sBtn.classList.toggle("sl-btn-locked", !!lock);
      sBtn.textContent = (!lock && dirty) ? "💾 セーブ*" : "💾 セーブ";
    }
    var zBtn = document.getElementById("btn-quick-zoom");
    if (zBtn) {
      zBtn.classList.toggle("sl-btn-locked", !!lock);
    }
  }

  function bindCanvasWagonTap() {
    var cv = document.getElementById("game-canvas");
    if (!cv || cv._v12WagonTapBound) return;
    cv._v12WagonTapBound = true;
    cv.addEventListener("click", function(ev) {
      if (!lastWagonHitbox) return;
      if (getFieldActionLockReason()) return;
      var rect = cv.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      var drawLeft = rect.left;
      var drawTop = rect.top;
      var drawW = rect.width;
      var drawH = rect.height;
      try {
        var fit = window.getComputedStyle(cv).objectFit;
        if (fit === "contain" && cv.width > 0 && cv.height > 0) {
          var scale = Math.min(rect.width / cv.width, rect.height / cv.height);
          drawW = cv.width * scale;
          drawH = cv.height * scale;
          drawLeft = rect.left + (rect.width - drawW) / 2;
          drawTop = rect.top + (rect.height - drawH) / 2;
        }
      } catch (e) { void e; }

      var cx = (ev.clientX - drawLeft) * (cv.width / drawW);
      var cy = (ev.clientY - drawTop) * (cv.height / drawH);
      var hb = lastWagonHitbox;
      if (cx >= hb.x && cx <= hb.x + hb.w && cy >= hb.y && cy <= hb.y + hb.h) {
        openWagonModal();
      }
    });
  }

  function boot() {
    ensureHeroHasHoshitobi();
    hookStateLifecycle();
    hookUiBusy();
    installTopbarButtons();
    installWagonHud();
    bindCanvasWagonTap();
    updateWagonHud();
    syncActionButtons();

    setInterval(function() {
      syncActionButtons();
      updateWagonHud();
    }, 350);

    window.addEventListener("keydown", function(ev) {
      if ((ev.key === "Escape" || ev.key === "x" || ev.key === "X") && hasOpenCustomModal()) {
        ev.preventDefault();
        if (window.SL.Audio) window.SL.Audio.playSE("cancel");
        closeCustomModals();
      }
    });
  }

  window.SL.QuickUI = {
    openSave: openQuickSaveConfirm,
    openWagon: openWagonModal,
    openHoshitobi: openHoshitobiModal,
    castHoshitobi: castHoshitobi,
    closeAll: closeCustomModals
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* V13_EXPOSE_SPRITE_HELPERS */
  if (typeof getMonsterFollowerCanvas === 'function') window.SL._getMonFollowerCv = getMonsterFollowerCanvas;
  if (typeof resolveHumanRole === 'function') window.SL._resolveHumanRole = resolveHumanRole;
})();
