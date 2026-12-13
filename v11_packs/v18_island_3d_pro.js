/* Star Lineage Edu - Phase 26: Hoshizora Island EX Pro 3D Engine (TPS Avatar + 60fps Culling) */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18Island3D && SL.V18Island3D._v >= 1) return;

  var SKY_THEMES = {
    morning: { top: "#1e3a8a", mid: "#fb923c", bot: "#fde68a", fog: "rgba(253,230,138,0.22)", sun: "#fef08a" },
    day:     { top: "#0284c7", mid: "#38bdf8", bot: "#bae6fd", fog: "rgba(186,230,253,0.20)", sun: "#fef9c3" },
    evening: { top: "#311042", mid: "#c2410c", bot: "#fdba74", fog: "rgba(251,146,60,0.25)", sun: "#fb923c" },
    night:   { top: "#020617", mid: "#0f172a", bot: "#1e293b", fog: "rgba(15,23,42,0.35)",   sun: "#e2e8f0" }
  };

  function getTimePhase(env) {
    if (env && env.timeBand) {
      if (SKY_THEMES[env.timeBand]) return env.timeBand;
    }
    var h = new Date().getHours();
    if (h >= 5 && h < 9) return "morning";
    if (h >= 9 && h < 16) return "day";
    if (h >= 16 && h < 19) return "evening";
    return "night";
  }

  function drawHeroAvatar3D(ctx, cx, cy, dir, walkPhase, isDashing, heroName) {
    var bob = Math.abs(Math.sin(walkPhase)) * (isDashing ? 5.5 : 3.2);
    var legSwing = Math.sin(walkPhase) * 4.5;
    ctx.save();
    ctx.translate(cx, cy);

    // 接地影
    ctx.fillStyle = "rgba(2,6,23,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 6, 16, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // 脚（歩行アニメ）
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-7, -8 + legSwing * 0.5, 5, 11);
    ctx.fillRect(2, -8 - legSwing * 0.5, 5, 11);
    // ブーツ
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-8, 1 + legSwing * 0.5, 6, 4);
    ctx.fillRect(2, 1 - legSwing * 0.5, 6, 4);

    // マント（背後から見える冒険者マント）
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(13, -7 + Math.sin(walkPhase) * 1.5);
    ctx.lineTo(-13, -7 - Math.sin(walkPhase) * 1.5);
    ctx.closePath();
    ctx.fill();

    // 胴体（星渡りのチュニック）
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(-9, -25, 18, 18);
    // ベルト＆星の紋章
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-9, -13, 18, 3);
    ctx.fillRect(-2, -21, 4, 4);

    // 腕
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(-13, -24 - legSwing * 0.4, 4, 12);
    ctx.fillRect(9, -24 + legSwing * 0.4, 4, 12);

    // 頭部
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -34, 10, 0, Math.PI * 2);
    ctx.fill();

    // 髪＆帽子（冒険者の星帽子）
    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.arc(0, -36, 10.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.moveTo(-12, -39);
    ctx.lineTo(0, -52);
    ctx.lineTo(12, -39);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-12, -41, 24, 3);

    // 向きが正面（down）のときのみ目を描画
    if (dir === "down") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-4, -35, 2, 3);
      ctx.fillRect(2, -35, 2, 3);
    }

    // プレイヤー名プレート
    if (heroName) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      var tw = Math.max(48, ctx.measureText(heroName).width + 14);
      ctx.fillRect(-tw / 2, -68, tw, 15);
      ctx.fillStyle = "#fef08a";
      ctx.fillText(heroName, 0, -57);
    }
    ctx.restore();
  }

  function renderPro3D(ctx, w, h, env, pal, tNow, state) {
    var phase = getTimePhase(env);
    var sky = SKY_THEMES[phase] || SKY_THEMES.day;
    var horizonY = Math.round(h * 0.34);

    // 1. 空グラデーション
    var gSky = ctx.createLinearGradient(0, 0, 0, horizonY);
    gSky.addColorStop(0, sky.top);
    gSky.addColorStop(0.65, sky.mid);
    gSky.addColorStop(1, sky.bot);
    ctx.fillStyle = gSky;
    ctx.fillRect(0, 0, w, horizonY);

    // 太陽・月・星
    var yaw = (state && typeof state.camYaw === "number") ? state.camYaw : 0;
    var sunX = ((w * 0.72 - yaw * 140) % (w + 160) + (w + 160)) % (w + 160) - 80;
    ctx.fillStyle = sky.sun;
    ctx.beginPath();
    ctx.arc(sunX, horizonY * 0.38, phase === "night" ? 16 : 22, 0, Math.PI * 2);
    ctx.fill();

    if (phase === "night") {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (var s = 0; s < 28; s++) {
        var sx = ((s * 97 + Math.round(yaw * 90)) % w + w) % w;
        var sy = (s * 41) % (horizonY - 12);
        ctx.fillRect(sx, sy, (s % 3 === 0) ? 2 : 1, (s % 3 === 0) ? 2 : 1);
      }
    }

    // 遠景の山並み（パララックス）
    ctx.fillStyle = phase === "night" ? "#0f172a" : (phase === "evening" ? "#7c2d12" : "#0369a1");
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (var mx = 0; mx <= w + 60; mx += 60) {
      var mh = 18 + Math.sin(mx * 0.015 + yaw * 2.2) * 14 + Math.cos(mx * 0.032 - yaw) * 8;
      ctx.lineTo(mx, horizonY - mh);
    }
    ctx.lineTo(w, horizonY);
    ctx.closePath();
    ctx.fill();

    // 2. 地面ベース（海＆大地グラデーション）
    var gGround = ctx.createLinearGradient(0, horizonY, 0, h);
    gGround.addColorStop(0, pal && pal.W ? pal.W : "#0284c7");
    gGround.addColorStop(0.18, pal && pal.G ? pal.G : "#22c55e");
    gGround.addColorStop(1, "#14532d");
    ctx.fillStyle = gGround;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // 3. 視錐台カリング3Dタイル投影（60fps最適化：カメラ周辺のみ描画）
    var map = state && state.map;
    var mapW = (state && state.mapW) || 144;
    var mapH = (state && state.mapH) || 96;
    var px = (state && typeof state.px === "number") ? state.px : 72;
    var py = (state && typeof state.py === "number") ? state.py : 48;
    var cosY = Math.cos(-yaw), sinY = Math.sin(-yaw);
    var fov = w * 0.68;
    var camH = 3.2;
    var camBack = 3.4;

    function project(wx, wy, wz) {
      var dx = wx - px;
      var dy = wy - py;
      var rx = dx * cosY - dy * sinY;
      var rz = dx * sinY + dy * cosY + camBack;
      if (rz <= 0.45) return null;
      var scale = fov / (rz * 2.2);
      return {
        sx: w * 0.5 + rx * scale,
        sy: horizonY + (camH - (wz || 0)) * scale * 0.88,
        scale: scale,
        z: rz
      };
    }

    var RAD = 14;
    var minTx = Math.max(0, Math.floor(px - RAD));
    var maxTx = Math.min(mapW - 1, Math.ceil(px + RAD));
    var minTy = Math.max(0, Math.floor(py - RAD));
    var maxTy = Math.min(mapH - 1, Math.ceil(py + RAD));

    var billList = [];
    for (var ty = minTy; ty <= maxTy; ty++) {
      var row = map && map[ty];
      for (var tx = minTx; tx <= maxTx; tx++) {
        var ch = row ? row[tx] : "G";
        var p = project(tx + 0.5, ty + 0.5, 0);
        if (!p || p.z > 19 || p.sx < -60 || p.sx > w + 60) continue;
        var sz = Math.max(4, p.scale * 1.06);
        var sy = p.sy;
        if (sy < horizonY - 4 || sy > h + 40) continue;

        if (ch === "W") {
          ctx.fillStyle = (pal && pal.W) || "#0284c7";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.28, sz * 1.04, sz * 0.56);
          if (((tx + ty + Math.floor(tNow * 2)) & 3) === 0) {
            ctx.fillStyle = "rgba(255,255,255,0.28)";
            ctx.fillRect(p.sx - sz * 0.25, sy - 1, sz * 0.5, 2);
          }
        } else if (ch === "S") {
          ctx.fillStyle = (pal && pal.S) || "#fcd34d";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.28, sz * 1.04, sz * 0.56);
        } else if (ch === "P" || ch === "D") {
          ctx.fillStyle = "#cbd5e1";
          ctx.fillRect(p.sx - sz * 0.5, sy - sz * 0.26, sz, sz * 0.52);
        } else if (ch === "B") {
          ctx.fillStyle = "#92400e";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.28, sz * 1.04, sz * 0.56);
        } else if (ch === "C") {
          ctx.fillStyle = "#15803d";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.55, sz * 1.04, sz * 0.82);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.15, sz * 1.04, sz * 0.42);
        } else {
          ctx.fillStyle = ((tx + ty) & 1) ? ((pal && pal.G) || "#22c55e") : "#16a34a";
          ctx.fillRect(p.sx - sz * 0.52, sy - sz * 0.28, sz * 1.04, sz * 0.56);
          // 簡易樹木オブジェクトを自然な間隔で配置
          if (((tx * 17 + ty * 31) % 23) === 0 && (Math.abs(tx - px) > 1.5 || Math.abs(ty - py) > 1.5)) {
            billList.push({ type: "tree", sx: p.sx, sy: sy, scale: p.scale, z: p.z });
          }
        }
      }
    }

    // 施設・住民・主人公をZソートに追加
    var spots = (state && state.spots) || [];
    for (var i = 0; i < spots.length; i++) {
      var sp = spots[i];
      var ps = project(sp.x, sp.y, 0);
      if (ps && ps.z < 24 && ps.sx > -80 && ps.sx < w + 80) {
        billList.push({ type: "spot", sx: ps.sx, sy: ps.sy, scale: ps.scale, z: ps.z, sp: sp });
      }
    }
    var residents = (state && state.residents) || [];
    for (var r = 0; r < residents.length; r++) {
      var res = residents[r];
      var pr = project(res.x, res.y, 0);
      if (pr && pr.z < 20 && pr.sx > -60 && pr.sx < w + 60) {
        billList.push({ type: "resident", sx: pr.sx, sy: pr.sy, scale: pr.scale, z: pr.z, res: res });
      }
    }

    var pHero = project(px, py, 0);
    if (pHero) {
      billList.push({ type: "hero", sx: pHero.sx, sy: pHero.sy, scale: pHero.scale, z: pHero.z });
    }

    // 遠い順（Z降順）に描画
    billList.sort(function (a, b) { return b.z - a.z; });
    for (var b = 0; b < billList.length; b++) {
      var it = billList[b];
      if (it.type === "tree") {
        var tw = Math.max(8, it.scale * 0.85);
        var th = Math.max(14, it.scale * 1.45);
        ctx.fillStyle = "rgba(2,6,23,0.28)";
        ctx.beginPath(); ctx.ellipse(it.sx, it.sy, tw * 0.55, tw * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#78350f";
        ctx.fillRect(it.sx - tw * 0.14, it.sy - th * 0.48, tw * 0.28, th * 0.48);
        ctx.fillStyle = (pal && pal.tree) || "#15803d";
        ctx.beginPath(); ctx.arc(it.sx, it.sy - th * 0.68, tw * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4ade80";
        ctx.beginPath(); ctx.arc(it.sx - tw * 0.14, it.sy - th * 0.78, tw * 0.28, 0, Math.PI * 2); ctx.fill();
      } else if (it.type === "spot") {
        var bw = Math.max(22, it.scale * 1.7);
        var bh = Math.max(18, it.scale * 1.35);
        ctx.fillStyle = "rgba(2,6,23,0.35)";
        ctx.fillRect(it.sx - bw * 0.54, it.sy - 3, bw * 1.08, 8);
        ctx.fillStyle = it.sp.col || "#0f766e";
        ctx.fillRect(it.sx - bw * 0.5, it.sy - bh, bw, bh);
        // 屋根
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath();
        ctx.moveTo(it.sx - bw * 0.6, it.sy - bh);
        ctx.lineTo(it.sx, it.sy - bh * 1.45);
        ctx.lineTo(it.sx + bw * 0.6, it.sy - bh);
        ctx.closePath();
        ctx.fill();
        // 窓明かり
        ctx.fillStyle = phase === "night" ? "#fef08a" : "#bae6fd";
        ctx.fillRect(it.sx - bw * 0.26, it.sy - bh * 0.65, bw * 0.2, bh * 0.26);
        ctx.fillRect(it.sx + bw * 0.06, it.sy - bh * 0.65, bw * 0.2, bh * 0.26);
        ctx.font = "bold " + Math.max(10, Math.min(14, Math.round(it.scale * 0.34))) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fef9c3";
        ctx.fillText((it.sp.icon || "") + " " + (it.sp.label || ""), it.sx, it.sy - bh * 1.52);
      } else if (it.type === "resident") {
        var rr = Math.max(7, it.scale * 0.42);
        ctx.fillStyle = "rgba(2,6,23,0.35)";
        ctx.beginPath(); ctx.ellipse(it.sx, it.sy + 2, rr * 0.9, rr * 0.35, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = it.res.color || "#fde68a";
        ctx.beginPath(); ctx.arc(it.sx, it.sy - rr * 1.1, rr, 0, Math.PI * 2); ctx.fill();
        ctx.font = Math.max(11, Math.round(rr * 1.4)) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(it.res.icon || "🐾", it.sx, it.sy - rr * 0.7);
      } else if (it.type === "hero") {
        var hName = (SL.State && SL.State.get && SL.State.get().heroName) || "主人公";
        drawHeroAvatar3D(ctx, it.sx, it.sy, (state && state.dir) || "up", (state && state.walkPhase) || tNow * 6, !!(state && state.dash), hName);
      }
    }

    // 3.5 天候・季節パーティクル（桜吹雪・雨・雪・星屑 / GCゼロ60fps設計）
    (function renderWeatherParticles3D() {
      var season = (env && env.season) || "spring";
      var weather = (env && env.weather) || "";
      var mode = "sakura";
      if (/rain|雨|嵐/.test(weather)) mode = "rain";
      else if (/snow|雪/.test(weather) || season === "winter") mode = "snow";
      else if (phase === "night") mode = "starlight";
      else if (season === "spring") mode = "sakura";
      else mode = "starlight";
      var count = mode === "rain" ? 42 : 28;
      for (var p = 0; p < count; p++) {
        var seed = p * 73.13;
        if (mode === "rain") {
          var rx = ((seed * 19 + tNow * 95) % (w + 40)) - 20;
          var ry = ((seed * 31 + tNow * 420) % (h + 30)) - 15;
          ctx.strokeStyle = "rgba(186,230,253,0.55)";
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
        } else if (mode === "snow") {
          var sx = ((seed * 23 + Math.sin(tNow * 1.4 + p) * 28 + tNow * 18) % w + w) % w;
          var sy = ((seed * 17 + tNow * 58) % h + h) % h;
          ctx.fillStyle = "rgba(255,255,255,0.82)";
          ctx.beginPath(); ctx.arc(sx, sy, (p % 3) + 1.5, 0, Math.PI * 2); ctx.fill();
        } else if (mode === "sakura") {
          var px2 = ((seed * 29 + tNow * 42 + Math.sin(tNow * 2 + p) * 24) % w + w) % w;
          var py2 = ((seed * 19 + tNow * 46) % h + h) % h;
          ctx.fillStyle = (p & 1) ? "rgba(251,207,232,0.88)" : "rgba(244,114,182,0.78)";
          ctx.beginPath(); ctx.ellipse(px2, py2, 4.2, 2.2, tNow * 2 + p, 0, Math.PI * 2); ctx.fill();
        } else {
          var tx2 = ((seed * 37 + Math.sin(tNow + p) * 14) % w + w) % w;
          var ty2 = ((seed * 23 + Math.cos(tNow * 0.8 + p) * 12) % (h * 0.85) + h * 0.85) % (h * 0.85);
          var a2 = 0.35 + 0.55 * Math.abs(Math.sin(tNow * 2.5 + p));
          ctx.fillStyle = "rgba(254,240,138," + a2.toFixed(2) + ")";
          ctx.fillRect(tx2, ty2, 2.5, 2.5);
        }
      }
    })();

    // 4. 水平線フォグ＆HUDバッジ
    ctx.fillStyle = sky.fog;
    ctx.fillRect(0, horizonY - 12, w, 28);
    ctx.fillStyle = "rgba(15,23,42,0.72)";
    ctx.fillRect(10, 10, 265, 24);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🌐 PRO 3D視点（Q/E回転・主人公表示・60fps）", 16, 26);
    return true;
  }

  SL.V18Island3D = {
    _v: 1,
    renderPro3D: renderPro3D,
    drawHeroAvatar3D: drawHeroAvatar3D
  };
})();
