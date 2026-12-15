/* Star Lineage Edu - Story Field Living World Environmental Animations v1 (2D & 3D) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18StoryLiving && SL.V18StoryLiving._ver >= 1) return;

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
    } catch (e) {}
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
    } catch (e) {}
    if (info.biome === "snow") return "snow";
    if (info.biome === "rain") return "rain";
    if (info.biome === "sakura") return "sakura";
    if (info.biome === "starlight") return "starlight";
    return "clear";
  }

  // 2D画面上の水・草・森・花・灯りタイルに密着した環境アニメ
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
          // 滑らかな曲線さざ波＆光きらめき
          var wOff = Math.sin(tNow * 2.4 + tx * 0.8 + ty * 0.6) * 2.2;
          ctx.strokeStyle = phase === "night" ? "rgba(186,230,253,0.34)" : "rgba(255,255,255,0.46)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(sx + 2 + wOff, sy + tileSz * 0.55);
          ctx.quadraticCurveTo(sx + tileSz * 0.5 + wOff, sy + tileSz * 0.36, sx + tileSz - 2 + wOff, sy + tileSz * 0.55);
          ctx.stroke();
          if (seed > 0.72) {
            var sp = 0.25 + 0.75 * Math.abs(Math.sin(tNow * 3.1 + seed * 12));
            ctx.fillStyle = "rgba(255,255,255," + (sp * 0.58).toFixed(2) + ")";
            ctx.beginPath();
            ctx.arc(sx + tileSz * (0.25 + seed * 0.5), sy + tileSz * 0.32, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (nm === "grass" || nm === "meadow" || nm === "forest" || nm === "tree") {
          // 風波になびく草穂・木漏れ日
          if (seed > 0.62) {
            var bend = Math.sin(tNow * 2.8 + tx * 0.45 + ty * 0.3) * 2.6;
            ctx.strokeStyle = (nm === "forest" || nm === "tree") ? "rgba(134,239,172,0.42)" : "rgba(187,247,208,0.45)";
            ctx.lineWidth = 1.0;
            var gx = sx + tileSz * (0.25 + (seed - 0.62) * 1.4);
            var gy = sy + tileSz * 0.82;
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.quadraticCurveTo(gx + bend * 0.5, gy - 3, gx + bend, gy - 5.5);
            ctx.stroke();
          }
        } else if (nm === "flower" || nm === "garden") {
          // 風に揺れる小さな花びらきらめき
          var fb = Math.sin(tNow * 3.2 + seed * 10) * 1.6;
          ctx.fillStyle = seed > 0.5 ? "rgba(249,168,212,0.75)" : "rgba(254,240,138,0.75)";
          ctx.beginPath();
          ctx.arc(sx + tileSz * 0.5 + fb, sy + tileSz * 0.45, 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (nm === "torch" || nm === "lamp" || nm === "crystal" || nm === "portal" || nm === "altar") {
          // 灯り・結晶の柔らかい脈動光輪
          var pulse = 0.78 + 0.22 * Math.sin(tNow * 6.2 + seed * 9);
          var gGlow = ctx.createRadialGradient(sx + tileSz * 0.5, sy + tileSz * 0.5, 1, sx + tileSz * 0.5, sy + tileSz * 0.5, tileSz * 1.05 * pulse);
          gGlow.addColorStop(0, nm === "crystal" || nm === "portal" ? "rgba(125,211,252,0.48)" : "rgba(253,224,71,0.48)");
          gGlow.addColorStop(1, "rgba(253,224,71,0)");
          ctx.fillStyle = gGlow;
          ctx.beginPath();
          ctx.arc(sx + tileSz * 0.5, sy + tileSz * 0.5, tileSz * 1.05 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawAtmosphere(ctx, w, h, info, phase, weather, tNow, is3D) {
    var sc = Math.max(0.75, Math.min(1.9, w / 380));
    var isOutdoor = !info.isIndoor && !info.isDark;

    // 1. 屋外：ゆっくり流れる淡い雲影と空の小鳥（朝・昼・夕）
    if (isOutdoor && phase !== "night" && weather !== "rain") {
      ctx.fillStyle = "rgba(15, 23, 42, " + (is3D ? "0.045" : "0.065") + ")";
      for (var c = 0; c < 2; c++) {
        var cx = ((c * w * 0.62 + tNow * 13 * sc) % (w + 180 * sc)) - 90 * sc;
        var cy = h * (is3D ? (0.48 + c * 0.24) : (0.28 + c * 0.42));
        ctx.beginPath();
        ctx.ellipse(cx, cy, 56 * sc, 16 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = phase === "evening" ? "rgba(67,20,7,0.48)" : "rgba(15,23,42,0.42)";
      ctx.lineWidth = Math.max(1.0, 1.1 * sc);
      for (var b = 0; b < 3; b++) {
        var bx = ((tNow * (22 + b * 4) * sc + b * 110 * sc) % (w + 70 * sc)) - 35 * sc;
        var by = h * (is3D ? (0.10 + b * 0.05) : (0.12 + b * 0.08)) + Math.sin(tNow * 2.4 + b * 2) * 5 * sc;
        var flp = Math.sin(tNow * 9 + b * 1.8) * 2.6 * sc;
        ctx.beginPath();
        ctx.moveTo(bx - 4.2 * sc, by + flp);
        ctx.quadraticCurveTo(bx - 1.8 * sc, by - 2.6 * sc, bx, by);
        ctx.quadraticCurveTo(bx + 1.8 * sc, by - 2.6 * sc, bx + 4.2 * sc, by + flp);
        ctx.stroke();
      }
    }

    // 2. 屋外：風に舞う木の葉・桜花びら・砂塵（2D/3D共通の空気感）
    if (isOutdoor && weather !== "rain") {
      var leafCol = weather === "sakura" ? "rgba(249,168,212,0.85)"
        : (weather === "snow" ? "rgba(241,245,249,0.82)"
        : (info.biome === "desert" ? "rgba(253,224,71,0.48)" : "rgba(134,239,172,0.72)"));
      var leafCnt = is3D ? 14 : 10;
      ctx.fillStyle = leafCol;
      for (var lf = 0; lf < leafCnt; lf++) {
        var lx = ((lf * 67 * sc + tNow * (18 + (lf % 3) * 6) * sc + Math.sin(tNow * 1.9 + lf) * 18 * sc) % (w + 30)) - 15;
        var ly = ((lf * 41 * sc + tNow * (14 + (lf % 4) * 4) * sc) % (h + 20)) - 10;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(tNow * 2.1 + lf);
        ctx.beginPath();
        ctx.ellipse(0, 0, 2.8 * sc, 1.35 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3. 屋外：昼の蝶々／夕・夜のホタル
    if (isOutdoor && weather !== "rain" && weather !== "snow") {
      if (phase === "night" || phase === "evening") {
        var ffCnt = is3D ? 14 : 9;
        for (var ff = 0; ff < ffCnt; ff++) {
          var fx = (hash2(ff, 2.7) * w + Math.sin(tNow * 0.9 + ff * 2.1) * 18 * sc + w) % w;
          var fy = h * (is3D ? 0.34 : 0.14) + hash2(ff, 7.3) * h * (is3D ? 0.56 : 0.76) + Math.cos(tNow * 1.1 + ff) * 10 * sc;
          var gl = 0.25 + 0.75 * Math.abs(Math.sin(tNow * 2.4 + ff * 1.7));
          ctx.fillStyle = "rgba(190,242,100," + (gl * 0.28).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(fx, fy, 4.6 * sc, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(254,240,138," + gl.toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(fx, fy, 1.4 * sc, 0, Math.PI * 2); ctx.fill();
        }
      } else if (info.biome !== "desert") {
        var btCnt = is3D ? 5 : 3;
        for (var bt = 0; bt < btCnt; bt++) {
          var btx = ((bt * 130 * sc + tNow * 14 * sc + Math.sin(tNow * 1.7 + bt * 2) * 24 * sc) % (w + 40)) - 20;
          var bty = h * (is3D ? 0.38 : 0.22) + (hash2(bt, 5.1) * h * 0.48) + Math.sin(tNow * 4.6 + bt) * 8 * sc;
          var wg = Math.max(1.0, Math.abs(Math.sin(tNow * 11 + bt)) * 3.0 * sc);
          ctx.fillStyle = bt % 2 === 0 ? "rgba(254,240,138,0.88)" : "rgba(249,168,212,0.88)";
          ctx.beginPath();
          ctx.ellipse(btx - 1.8 * sc, bty, wg, 2.0 * sc, -0.3, 0, Math.PI * 2);
          ctx.ellipse(btx + 1.8 * sc, bty, wg, 2.0 * sc, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. 祠・塔・洞窟・星域：神秘的な浮遊オーブ＆光塵
    if (info.isDark || info.biome === "starlight" || weather === "starlight") {
      var orbCnt = is3D ? 14 : 10;
      for (var ob = 0; ob < orbCnt; ob++) {
        var ox = (hash2(ob, 4.1) * w + Math.sin(tNow * 0.7 + ob * 1.9) * 14 * sc + w) % w;
        var oy = ((hash2(ob, 9.2) * h - tNow * (8 + (ob % 3) * 4) * sc) % h + h) % h;
        var og = 0.28 + 0.72 * Math.abs(Math.sin(tNow * 1.9 + ob));
        ctx.fillStyle = (ob % 2 === 0 ? "rgba(125,211,252," : "rgba(196,181,253,") + (og * 0.32).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(ox, oy, 4.2 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255," + (og * 0.85).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(ox, oy, 1.3 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 5. 夜の流れ星（屋外・夜）
    if (isOutdoor && phase === "night") {
      var mc = (tNow * 0.26) % 4.2;
      if (mc < 0.65) {
        var mp = mc / 0.65;
        var mx = w * 0.82 - mp * w * 0.36;
        var my = h * 0.08 + mp * h * (is3D ? 0.16 : 0.24);
        ctx.strokeStyle = "rgba(254,240,138," + (1 - mp).toFixed(2) + ")";
        ctx.lineWidth = Math.max(1.2, 1.5 * sc);
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 22 * sc, my - 10 * sc); ctx.stroke();
      }
    }

    // 6. 2D専用：雨・雪パーティクル＆時間帯空気色オーバーレイ（3Dは既存照明と重複させない）
    if (!is3D && isOutdoor) {
      if (weather === "rain") {
        ctx.strokeStyle = "rgba(186,230,253,0.58)";
        ctx.lineWidth = 1.0;
        for (var rn = 0; rn < 26; rn++) {
          var rx = ((rn * 37 + tNow * 65) % (w + 20)) - 10;
          var ry = ((rn * 29 + tNow * 210) % (h + 20)) - 10;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 9); ctx.stroke();
        }
      } else if (weather === "snow") {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (var sn = 0; sn < 24; sn++) {
          var sx2 = ((sn * 43 + tNow * 14 + Math.sin(tNow * 1.5 + sn) * 10) % w + w) % w;
          var sy2 = ((sn * 31 + tNow * 34) % h);
          ctx.beginPath(); ctx.arc(sx2, sy2, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (phase === "morning") {
        ctx.fillStyle = "rgba(254,243,199,0.07)"; ctx.fillRect(0, 0, w, h);
      } else if (phase === "evening") {
        ctx.fillStyle = "rgba(234,88,12,0.13)"; ctx.fillRect(0, 0, w, h);
      } else if (phase === "night") {
        ctx.fillStyle = "rgba(15,23,42,0.24)"; ctx.fillRect(0, 0, w, h);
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
    _ver: 1,
    classifyMap: classifyMap,
    resolvePhase: resolvePhase,
    resolveWeather: resolveWeather,
    draw2D: draw2D,
    draw3D: draw3D
  };
})();
