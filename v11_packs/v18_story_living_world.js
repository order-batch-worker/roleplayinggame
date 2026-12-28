/* Star Lineage Edu - Story Field Living World Environmental Animations v2 (Balanced Density) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18StoryLiving && SL.V18StoryLiving._ver >= 2) return;

  var RE_INDOOR = /house|home|inn|shop|room|castle_in|school|church|library|宿|家|店内|道具屋|武器屋|教会|学校|城内|室内|民家/i;
  var RE_DARK   = /cave|dungeon|crypt|abyss|labyrinth|mine|tower|shrine|ruin|洞窟|迷宮|深淵|塔|祠|遺跡|地下|神殿|闇/i;
  var RE_SNOW   = /snow|ice|frost|glacier|winter|雪|氷|銀世界|吹雪/i;
  var RE_RAIN   = /rain|storm|swamp|marsh|wet|雨|嵐|沼|湿原/i;
  var RE_SAKURA = /sakura|spring|bloom|garden|petal|桜|春|花|庭園/i;
  var RE_SAND   = /desert|sand|dune|oasis|砂漠|砂丘|オアシス/i;
  var RE_STAR   = /star|sky|heaven|akashic|cosmos|astral|星|蒼穹|天空|真理|宇宙/i;
  var RE_TOWN   = /town|village|port|city|harbor|村|町|街|港|都/i;

  function hash2(a, b) {
    var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function classifyMap(mapObj) {
    var id = String((mapObj && mapObj.id) || "");
    var name = String((mapObj && mapObj.name) || "");
    var bgm = String((mapObj && mapObj.bgm) || "");
    var txt = id + " " + name + " " + bgm;
    var isIndoor = RE_INDOOR.test(txt);
    var isDark = RE_DARK.test(txt) || bgm === "shrine" || bgm === "dungeon" || bgm === "boss";
    var isTown = RE_TOWN.test(txt) || bgm === "town";
    var biome = "meadow";
    if (RE_SNOW.test(txt)) biome = "snow";
    else if (RE_SAND.test(txt)) biome = "desert";
    else if (RE_STAR.test(txt)) biome = "starlight";
    else if (RE_SAKURA.test(txt)) biome = "sakura";
    else if (RE_RAIN.test(txt)) biome = "rain";
    else if (isDark) biome = "mystic";
    return { isIndoor: isIndoor, isDark: isDark, isTown: isTown, biome: biome, text: txt };
  }

  function resolvePhase(info) {
    if (info.isIndoor) return "day";
    try {
      if (SL.View3D && typeof SL.View3D.getEffectiveTimePhase === "function") {
        return SL.View3D.getEffectiveTimePhase() || "day";
      }
    } catch (e) { void e; }
    var hr = new Date().getHours();
    if (hr >= 5 && hr < 9) return "morning";
    if (hr >= 16 && hr < 19) return "evening";
    if (hr >= 19 || hr < 5) return "night";
    return "day";
  }

  function resolveWeather(mapObj, info) {
    if (info.isIndoor) return "clear";
    try {
      if (SL.View3D && typeof SL.View3D.resolveMapWeather === "function") {
        var w3 = SL.View3D.resolveMapWeather(mapObj);
        if (w3) return w3;
      }
    } catch (e) { void e; }
    if (info.biome === "snow") return "snow";
    if (info.biome === "rain") return "rain";
    if (info.biome === "sakura") return "sakura";
    if (info.biome === "starlight") return "starlight";
    return "clear";
  }

  function drawTileMicroFx2D(ctx, w, h, mapObj, camX, camY, tileSz, tNow, phase) {
    if (!mapObj || !mapObj.grid || !SL.Maps || !SL.Maps.TILE_LEGEND) return;
    var legend = SL.Maps.TILE_LEGEND;
    var grid = mapObj.grid;
    var y0 = Math.max(0, Math.floor(camY / tileSz) - 1);
    var y1 = Math.min(grid.length - 1, Math.ceil((camY + h) / tileSz) + 1);
    var x0 = Math.max(0, Math.floor(camX / tileSz) - 1);

    for (var ty = y0; ty <= y1; ty++) {
      var row = grid[ty];
      if (!row) continue;
      var x1 = Math.min(row.length - 1, Math.ceil((camX + w) / tileSz) + 1);
      for (var tx = x0; tx <= x1; tx++) {
        var inf = legend[row[tx]];
        if (!inf) continue;
        var nm = inf.name || "";
        var sx = tx * tileSz - camX;
        var sy = ty * tileSz - camY;
        var seed = hash2(tx, ty);

        if (nm === "water" || nm === "water2" || nm === "sea" || nm === "river") {
          if (seed > 0.48) {
            var wOff = Math.sin(tNow * 1.45 + tx * 0.7 + ty * 0.5) * 1.6;
            ctx.strokeStyle = phase === "night" ? "rgba(186,230,253,0.28)" : "rgba(255,255,255,0.38)";
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(sx + 3 + wOff, sy + tileSz * 0.56);
            ctx.quadraticCurveTo(sx + tileSz * 0.5 + wOff, sy + tileSz * 0.42, sx + tileSz - 3 + wOff, sy + tileSz * 0.56);
            ctx.stroke();
          }
          if (seed > 0.86) {
            var sp = 0.25 + 0.75 * Math.abs(Math.sin(tNow * 2.0 + seed * 12));
            ctx.fillStyle = "rgba(255,255,255," + (sp * 0.46).toFixed(2) + ")";
            ctx.beginPath();
            ctx.arc(sx + tileSz * (0.3 + seed * 0.4), sy + tileSz * 0.34, 1.0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (nm === "grass" || nm === "meadow" || nm === "forest" || nm === "tree") {
          if (seed > 0.83) {
            var bend = Math.sin(tNow * 1.55 + tx * 0.4 + ty * 0.25) * 1.5;
            ctx.strokeStyle = (nm === "forest" || nm === "tree") ? "rgba(134,239,172,0.34)" : "rgba(187,247,208,0.36)";
            ctx.lineWidth = 0.9;
            var gx = sx + tileSz * (0.3 + (seed - 0.83) * 2.2);
            var gy = sy + tileSz * 0.82;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.quadraticCurveTo(gx + bend * 0.5, gy - 2.4, gx + bend, gy - 4.4);
            ctx.stroke();
          }
        } else if (nm === "flower" || nm === "garden") {
          if (seed > 0.52) {
            var fb = Math.sin(tNow * 1.9 + seed * 10) * 1.1;
            ctx.fillStyle = seed > 0.76 ? "rgba(249,168,212,0.68)" : "rgba(254,240,138,0.68)";
            ctx.beginPath();
            ctx.arc(sx + tileSz * 0.5 + fb, sy + tileSz * 0.45, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (nm === "torch" || nm === "lamp" || nm === "crystal" || nm === "portal" || nm === "altar") {
          var pulse = 0.84 + 0.16 * Math.sin(tNow * 3.8 + seed * 9);
          var gGlow = ctx.createRadialGradient(sx + tileSz * 0.5, sy + tileSz * 0.5, 1, sx + tileSz * 0.5, sy + tileSz * 0.5, tileSz * 0.95 * pulse);
          gGlow.addColorStop(0, nm === "crystal" || nm === "portal" ? "rgba(125,211,252,0.40)" : "rgba(253,224,71,0.40)");
          gGlow.addColorStop(1, "rgba(253,224,71,0)");
          ctx.fillStyle = gGlow;
          ctx.beginPath();
          ctx.arc(sx + tileSz * 0.5, sy + tileSz * 0.5, tileSz * 0.95 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawAtmosphere(ctx, w, h, info, phase, weather, tNow, is3D) {
    var sc = Math.max(0.75, Math.min(1.8, w / 390));
    var isOutdoor = !info.isIndoor && !info.isDark;

    if (isOutdoor && phase !== "night" && weather !== "rain") {
      ctx.fillStyle = "rgba(15, 23, 42, " + (is3D ? "0.035" : "0.045") + ")";
      var cx = ((tNow * 9 * sc) % (w + 180 * sc)) - 90 * sc;
      var cy = h * (is3D ? 0.52 : 0.34);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 50 * sc, 14 * sc, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = phase === "evening" ? "rgba(67,20,7,0.38)" : "rgba(15,23,42,0.34)";
      ctx.lineWidth = Math.max(0.95, 1.0 * sc);
      var birdCnt = is3D ? 2 : 1;
      for (var b = 0; b < birdCnt; b++) {
        var bx = ((tNow * (15 + b * 3) * sc + b * 145 * sc) % (w + 90 * sc)) - 45 * sc;
        var by = h * (is3D ? (0.11 + b * 0.06) : (0.13 + b * 0.09)) + Math.sin(tNow * 1.6 + b * 2) * 3.5 * sc;
        var flp = Math.sin(tNow * 5.8 + b * 1.8) * 2.0 * sc;
        ctx.beginPath();
        ctx.moveTo(bx - 3.6 * sc, by + flp);
        ctx.quadraticCurveTo(bx - 1.5 * sc, by - 2.1 * sc, bx, by);
        ctx.quadraticCurveTo(bx + 1.5 * sc, by - 2.1 * sc, bx + 3.6 * sc, by + flp);
        ctx.stroke();
      }
    }

    if (isOutdoor && weather !== "rain") {
      var leafCol = weather === "sakura" ? "rgba(249,168,212,0.72)"
        : (weather === "snow" ? "rgba(241,245,249,0.72)"
        : (info.biome === "desert" ? "rgba(253,224,71,0.40)" : "rgba(134,239,172,0.58)"));
      var leafCnt = is3D ? 6 : 4;
      ctx.fillStyle = leafCol;
      for (var lf = 0; lf < leafCnt; lf++) {
        var lx = ((lf * 97 * sc + tNow * (11 + (lf % 3) * 3.5) * sc + Math.sin(tNow * 1.2 + lf) * 12 * sc) % (w + 30)) - 15;
        var ly = ((lf * 59 * sc + tNow * (8.5 + (lf % 4) * 2.4) * sc) % (h + 20)) - 10;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(tNow * 1.25 + lf);
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.2 * sc, 1.05 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (isOutdoor && weather !== "rain" && weather !== "snow") {
      if (phase === "night" || phase === "evening") {
        var ffCnt = is3D ? 6 : 4;
        for (var ff = 0; ff < ffCnt; ff++) {
          var fx = (hash2(ff, 2.7) * w + Math.sin(tNow * 0.6 + ff * 2.1) * 14 * sc + w) % w;
          var fy = h * (is3D ? 0.36 : 0.18) + hash2(ff, 7.3) * h * (is3D ? 0.54 : 0.68) + Math.cos(tNow * 0.75 + ff) * 8 * sc;
          var gl = 0.25 + 0.75 * Math.abs(Math.sin(tNow * 1.6 + ff * 1.7));
          ctx.fillStyle = "rgba(190,242,100," + (gl * 0.24).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(fx, fy, 3.8 * sc, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(254,240,138," + (gl * 0.85).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(fx, fy, 1.2 * sc, 0, Math.PI * 2); ctx.fill();
        }
      } else if (info.biome !== "desert") {
        var btCnt = is3D ? 2 : 1;
        for (var bt = 0; bt < btCnt; bt++) {
          var btx = ((bt * 165 * sc + tNow * 10 * sc + Math.sin(tNow * 1.2 + bt * 2) * 18 * sc) % (w + 40)) - 20;
          var bty = h * (is3D ? 0.42 : 0.28) + (hash2(bt, 5.1) * h * 0.42) + Math.sin(tNow * 3.1 + bt) * 6 * sc;
          var wg = Math.max(0.9, Math.abs(Math.sin(tNow * 6.5 + bt)) * 2.4 * sc);
          ctx.fillStyle = bt % 2 === 0 ? "rgba(254,240,138,0.82)" : "rgba(249,168,212,0.82)";
          ctx.beginPath();
          ctx.ellipse(btx - 1.5 * sc, bty, wg, 1.7 * sc, -0.3, 0, Math.PI * 2);
          ctx.ellipse(btx + 1.5 * sc, bty, wg, 1.7 * sc, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (info.isDark || info.biome === "starlight" || weather === "starlight") {
      var orbCnt = is3D ? 6 : 4;
      for (var ob = 0; ob < orbCnt; ob++) {
        var ox = (hash2(ob, 4.1) * w + Math.sin(tNow * 0.5 + ob * 1.9) * 10 * sc + w) % w;
        var oy = ((hash2(ob, 9.2) * h - tNow * (5.5 + (ob % 3) * 2.2) * sc) % h + h) % h;
        var og = 0.26 + 0.74 * Math.abs(Math.sin(tNow * 1.3 + ob));
        ctx.fillStyle = (ob % 2 === 0 ? "rgba(125,211,252," : "rgba(196,181,253,") + (og * 0.26).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(ox, oy, 3.6 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255," + (og * 0.72).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(ox, oy, 1.1 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (isOutdoor && phase === "night") {
      var mc = (tNow * 0.22) % 5.6;
      if (mc < 0.65) {
        var mp = mc / 0.65;
        var mx = w * 0.82 - mp * w * 0.34;
        var my = h * 0.08 + mp * h * (is3D ? 0.16 : 0.22);
        ctx.strokeStyle = "rgba(254,240,138," + (1 - mp).toFixed(2) + ")";
        ctx.lineWidth = Math.max(1.1, 1.4 * sc);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 20 * sc, my - 9 * sc); ctx.stroke();
      }
    }

    if (!is3D && isOutdoor) {
      if (weather === "rain") {
        ctx.strokeStyle = "rgba(186,230,253,0.48)";
        ctx.lineWidth = 0.95;
        for (var rn = 0; rn < 14; rn++) {
          var rx = ((rn * 53 + tNow * 55) % (w + 20)) - 10;
          var ry = ((rn * 41 + tNow * 185) % (h + 20)) - 10;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2.5, ry + 8); ctx.stroke();
        }
      } else if (weather === "snow") {
        ctx.fillStyle = "rgba(255,255,255,0.78)";
        for (var sn = 0; sn < 12; sn++) {
          var sx2 = ((sn * 67 + tNow * 10 + Math.sin(tNow * 1.1 + sn) * 8) % w + w) % w;
          var sy2 = ((sn * 47 + tNow * 24) % h);
          ctx.beginPath(); ctx.arc(sx2, sy2, 1.35, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (phase === "morning") {
        ctx.fillStyle = "rgba(254,243,199,0.06)"; ctx.fillRect(0, 0, w, h);
      } else if (phase === "evening") {
        ctx.fillStyle = "rgba(234,88,12,0.11)"; ctx.fillRect(0, 0, w, h);
      } else if (phase === "night") {
        ctx.fillStyle = "rgba(15,23,42,0.22)"; ctx.fillRect(0, 0, w, h);
      }
    }
  }

  function draw2D(ctx, w, h, st, mapObj, camX, camY, tileSz, animTick) {
    if (!ctx || !mapObj) return;
    var info = classifyMap(mapObj);
    var phase = resolvePhase(info);
    var weather = resolveWeather(mapObj, info);
    var tNow = (typeof animTick === "number" && animTick > 0) ? (animTick / 60) : (Date.now() * 0.001);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    drawTileMicroFx2D(ctx, w, h, mapObj, camX, camY, tileSz || 16, tNow, phase);
    drawAtmosphere(ctx, w, h, info, phase, weather, tNow, false);
    if (SL.V18StoryPro && typeof SL.V18StoryPro.drawFieldOverlay2D === "function") {
      SL.V18StoryPro.drawFieldOverlay2D(ctx, w, h, st, mapObj, camX, camY, tileSz || 16, tNow, info);
    }
    ctx.restore();
  }

  function draw3D(ctx, w, h, mapObj, phase, weather, tNow) {
    if (!ctx || !mapObj) return;
    var info = classifyMap(mapObj);
    var ph = phase || resolvePhase(info);
    var wt = weather || resolveWeather(mapObj, info);
    var tm = (typeof tNow === "number") ? tNow : (Date.now() * 0.001);
    ctx.save();
    drawAtmosphere(ctx, w, h, info, ph, wt, tm, true);
    ctx.restore();
  }

  SL.V18StoryLiving = {
    _ver: 2,
    classifyMap: classifyMap,
    resolvePhase: resolvePhase,
    resolveWeather: resolveWeather,
    draw2D: draw2D,
    draw3D: draw3D
  };
})();
