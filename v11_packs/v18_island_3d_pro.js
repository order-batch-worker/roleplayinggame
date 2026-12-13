/* Star Lineage Edu - Phase 26: Hoshizora Island EX HD-2D Diorama 3D Engine */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});

  var SKY_THEMES = {
    morning: { top: "#38bdf8", bot: "#fde68a", tint: "rgba(253,230,138,0.08)" },
    day:     { top: "#38bdf8", bot: "#bae6fd", tint: "rgba(255,255,255,0)" },
    evening: { top: "#7c2d12", bot: "#fdba74", tint: "rgba(251,146,60,0.16)" },
    night:   { top: "#020617", bot: "#1e293b", tint: "rgba(15,23,42,0.34)" }
  };

  function getTimePhase(env) {
    if (env && env.timeBand && SKY_THEMES[env.timeBand]) return env.timeBand;
    var h = new Date().getHours();
    if (h >= 5 && h < 9) return "morning";
    if (h >= 9 && h < 16) return "day";
    if (h >= 16 && h < 19) return "evening";
    return "night";
  }

  // 本編HD-2D準拠の丸みと影のある3D樹木（緑・桜）
  function drawDioramaTree(ctx, sx, sy, s, isSakura) {
    var r = Math.max(7, s * 0.48);
    // 接地影
    ctx.fillStyle = "rgba(15,23,42,0.28)";
    ctx.beginPath();
    ctx.ellipse(sx + r * 0.15, sy + r * 0.12, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // 幹
    ctx.fillStyle = "#92400e";
    ctx.fillRect(sx - r * 0.22, sy - r * 0.45, r * 0.44, r * 0.58);
    // 葉の丸み（陰影2層＋ハイライト）
    ctx.fillStyle = isSakura ? "#db2777" : "#15803d";
    ctx.beginPath();
    ctx.arc(sx, sy - r * 0.85, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isSakura ? "#f472b6" : "#22c55e";
    ctx.beginPath();
    ctx.arc(sx - r * 0.12, sy - r * 0.98, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isSakura ? "#fbcfe8" : "#86efac";
    ctx.beginPath();
    ctx.arc(sx - r * 0.28, sy - r * 1.18, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }

  // 本編HD-2D準拠の立体岩山（白雪頂点付き）
  function drawDioramaCliff(ctx, sx, sy, s) {
    var hw = s * 0.58;
    var hh = s * 0.92;
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(sx - hw, sy + s * 0.22);
    ctx.lineTo(sx, sy - hh);
    ctx.lineTo(sx + hw, sy + s * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(sx - hw, sy + s * 0.22);
    ctx.lineTo(sx, sy - hh);
    ctx.lineTo(sx + hw * 0.15, sy + s * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(sx - hw * 0.36, sy - hh * 0.42);
    ctx.lineTo(sx, sy - hh);
    ctx.lineTo(sx + hw * 0.36, sy - hh * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  // 本編HD-2D準拠のドット絵主人公（足元イエローリング＋くっきり黒枠）
  function drawHeroAvatar3D(ctx, cx, cy, dir, walkPhase, isDashing, heroName) {
    var bob = Math.abs(Math.sin(walkPhase)) * (isDashing ? 3.5 : 2.0);
    ctx.save();
    ctx.translate(cx, cy);

    // 足元の操作中イエローリング＆影
    ctx.fillStyle = "rgba(15,23,42,0.34)";
    ctx.beginPath(); ctx.ellipse(0, 4, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 4, 15, 6.5, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.translate(0, -bob);

    // 黒枠ドットシルエット
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-11, -30, 22, 32);

    // 髪（こげ茶）
    ctx.fillStyle = "#451a03";
    ctx.fillRect(-9, -28, 18, 10);

    // 顔（下向き時は目あり）
    if (dir === "down") {
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(-8, -20, 16, 6);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-5, -18, 2, 3);
      ctx.fillRect(3, -18, 2, 3);
    } else {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-9, -20, 18, 6);
    }

    // 青い勇者チュニック＆白帯
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(-9, -14, 18, 11);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(-9, -10, 18, 3);

    // ブーツ
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-8, -3, 6, 4);
    ctx.fillRect(2, -3, 6, 4);

    // 白いピル型ネームプレート（本編統一デザイン）
    if (heroName) {
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      var tw = Math.max(54, ctx.measureText(heroName).width + 18);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-tw / 2, -52, tw, 17, 8);
      else ctx.fillRect(-tw / 2, -52, tw, 17);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.fillText(heroName, 0, -40);
    }
    ctx.restore();
  }

  function renderPro3D(ctx, w, h, env, pal, tNow, state) {
    var phase = getTimePhase(env);
    var sky = SKY_THEMES[phase] || SKY_THEMES.day;

    // 1. 明るい青空グラデーション背景（本編HD-2Dジオラマ風）
    var gSky = ctx.createLinearGradient(0, 0, 0, h);
    gSky.addColorStop(0, sky.top);
    gSky.addColorStop(0.55, sky.bot);
    gSky.addColorStop(1, "#dcfce7");
    ctx.fillStyle = gSky;
    ctx.fillRect(0, 0, w, h);

    // 2. 台形パース投影（本編HD-2Dと同等の見下ろし角度・視認性）
    var map = state && state.map;
    var mapW = (state && state.mapW) || 144;
    var mapH = (state && state.mapH) || 96;
    var px = (state && typeof state.px === "number") ? state.px : 72;
    var py = (state && typeof state.py === "number") ? state.py : 48;
    var yaw = (state && typeof state.camYaw === "number") ? state.camYaw : 0;
    var cosY = Math.cos(-yaw), sinY = Math.sin(-yaw);

    var HALF_X = 9;
    var HALF_Y = 6;
    var topY = h * 0.11;
    var botY = h * 0.94;

    function project(wx, wy) {
      var dx = wx - px;
      var dy = wy - py;
      var rx = dx * cosY - dy * sinY;
      var ry = dx * sinY + dy * cosY;
      // ry: -HALF_Y(奥) 〜 +HALF_Y(手前) -> t: 0 〜 1
      var t = (ry + HALF_Y) / (HALF_Y * 2);
      if (t < -0.15 || t > 1.25) return null;
      var persp = 0.72 + t * 0.42; // 台形広がり係数
      var tileW = (w * 0.88 / (HALF_X * 2 + 1)) * persp;
      var tileH = ((botY - topY) / (HALF_Y * 2 + 1)) * (0.82 + t * 0.36);
      var sy = topY + Math.pow(Math.max(0, t), 1.08) * (botY - topY);
      var sx = w * 0.5 + rx * tileW;
      return { sx: sx, sy: sy, tw: tileW, th: tileH, s: (tileW + tileH) * 0.5, z: ry };
    }

    var minTx = Math.max(0, Math.floor(px - 11));
    var maxTx = Math.min(mapW - 1, Math.ceil(px + 11));
    var minTy = Math.max(0, Math.floor(py - 8));
    var maxTy = Math.min(mapH - 1, Math.ceil(py + 8));

    var objs = [];
    // 奥から手前へタイルを描画（台形チェッカー芝生・白波の水・砂道・橋）
    for (var ty = minTy; ty <= maxTy; ty++) {
      var row = map && map[ty];
      for (var tx = minTx; tx <= maxTx; tx++) {
        var ch = row ? row[tx] : "G";
        var p = project(tx + 0.5, ty + 0.5);
        if (!p || p.sx < -80 || p.sx > w + 80) continue;
        var tw = p.tw * 1.04, th = p.th * 1.08;

        if (ch === "W") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#38bdf8" : "#0ea5e9";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          // 水面の白波ライン
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          var waveOff = Math.sin(tNow * 2.5 + tx + ty) * 2.5;
          ctx.fillRect(p.sx - tw * 0.22 + waveOff, p.sy - 1, tw * 0.44, 2);
        } else if (ch === "S" || ch === "P" || ch === "D") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#fde68a" : "#fcd34d";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
        } else if (ch === "B") {
          ctx.fillStyle = "#b45309";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          ctx.fillStyle = "#d97706";
          ctx.fillRect(p.sx - tw / 2 + 2, p.sy - th / 2 + 2, tw - 4, th - 4);
        } else {
          // 鮮やかなチェッカー芝生（本編HD-2D準拠）
          ctx.fillStyle = ((tx + ty) & 1) ? "#4ade80" : "#22c55e";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          if (ch === "C") {
            objs.push({ type: "cliff", sx: p.sx, sy: p.sy, s: p.s, z: p.z });
          } else if (((tx * 17 + ty * 31) % 19) === 0 && (Math.abs(tx - px) > 1.4 || Math.abs(ty - py) > 1.4)) {
            objs.push({ type: "tree", sx: p.sx, sy: p.sy, s: p.s, z: p.z, sakura: ((tx + ty) % 3 === 0) });
          } else if (((tx * 13 + ty * 29) % 23) === 0) {
            // 地面の小さな花ドット
            ctx.fillStyle = (tx & 1) ? "#f472b6" : "#facc15";
            ctx.beginPath(); ctx.arc(p.sx - 3, p.sy, 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(p.sx + 4, p.sy + 2, 2.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }

    // 施設・住民・主人公をZソートへ追加
    var spots = (state && state.spots) || [];
    for (var i = 0; i < spots.length; i++) {
      var sp = spots[i];
      var ps = project(sp.x, sp.y);
      if (ps && ps.sx > -90 && ps.sx < w + 90) {
        objs.push({ type: "spot", sx: ps.sx, sy: ps.sy, s: ps.s, z: ps.z, sp: sp });
      }
    }
    var residents = (state && state.residents) || [];
    for (var r = 0; r < residents.length; r++) {
      var res = residents[r];
      var pr = project(res.x, res.y);
      if (pr && pr.sx > -70 && pr.sx < w + 70) {
        objs.push({ type: "resident", sx: pr.sx, sy: pr.sy, s: pr.s, z: pr.z, res: res });
      }
    }
    var pHero = project(px, py);
    if (pHero) {
      objs.push({ type: "hero", sx: pHero.sx, sy: pHero.sy, s: pHero.s, z: pHero.z + 0.05 });
    }

    // 奥から手前（Z昇順）に描画
    objs.sort(function (a, b) { return a.z - b.z; });
    for (var k = 0; k < objs.length; k++) {
      var o = objs[k];
      if (o.type === "cliff") {
        drawDioramaCliff(ctx, o.sx, o.sy, o.s);
      } else if (o.type === "tree") {
        drawDioramaTree(ctx, o.sx, o.sy, o.s, o.sakura);
      } else if (o.type === "spot") {
        var bw = Math.max(30, o.s * 1.45), bh = Math.max(22, o.s * 1.05);
        ctx.fillStyle = "rgba(15,23,42,0.28)";
        ctx.fillRect(o.sx - bw * 0.54, o.sy - 2, bw * 1.08, 8);
        ctx.fillStyle = o.sp.col || "#0f766e";
        ctx.fillRect(o.sx - bw / 2, o.sy - bh, bw, bh);
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath();
        ctx.moveTo(o.sx - bw * 0.58, o.sy - bh);
        ctx.lineTo(o.sx, o.sy - bh * 1.48);
        ctx.lineTo(o.sx + bw * 0.58, o.sy - bh);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        var lbl = (o.sp.icon || "") + " " + (o.sp.label || "");
        var lw = Math.max(54, ctx.measureText(lbl).width + 14);
        ctx.fillRect(o.sx - lw / 2, o.sy - bh * 1.5 - 18, lw, 16);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(lbl, o.sx, o.sy - bh * 1.5 - 6);
      } else if (o.type === "resident") {
        ctx.fillStyle = "rgba(15,23,42,0.3)";
        ctx.beginPath(); ctx.ellipse(o.sx, o.sy + 3, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = o.res.color || "#fde68a";
        ctx.beginPath(); ctx.arc(o.sx, o.sy - 10, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = "14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(o.res.icon || "🐾", o.sx, o.sy - 5);
        if (o.res.name) {
          ctx.font = "bold 10px sans-serif";
          var nw = Math.max(40, ctx.measureText(o.res.name).width + 12);
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(o.sx - nw / 2, o.sy - 36, nw, 14);
          ctx.fillStyle = "#0f172a";
          ctx.fillText(o.res.name, o.sx, o.sy - 26);
        }
      } else if (o.type === "hero") {
        var hName = (SL.State && SL.State.get && SL.State.get().heroName) || "主人公";
        drawHeroAvatar3D(ctx, o.sx, o.sy, (state && state.dir) || "up", (state && state.walkPhase) || tNow * 6, !!(state && state.dash), hName);
      }
    }

    // 3. 天候パーティクル（桜・雨・雪・星屑）
    var season = (env && env.season) || "spring";
    var weather = (env && env.weather) || "";
    var wMode = /rain|雨|嵐/.test(weather) ? "rain" : ((/snow|雪/.test(weather) || season === "winter") ? "snow" : (phase === "night" ? "starlight" : "sakura"));
    var cnt = wMode === "rain" ? 38 : 24;
    for (var pp = 0; pp < cnt; pp++) {
      var sd = pp * 73.13;
      if (wMode === "rain") {
        var rx2 = ((sd * 19 + tNow * 95) % (w + 40)) - 20;
        var ry2 = ((sd * 31 + tNow * 420) % (h + 30)) - 15;
        ctx.strokeStyle = "rgba(186,230,253,0.55)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 4, ry2 + 14); ctx.stroke();
      } else if (wMode === "snow") {
        var sx2 = ((sd * 23 + Math.sin(tNow * 1.4 + pp) * 26 + tNow * 16) % w + w) % w;
        var sy2 = ((sd * 17 + tNow * 54) % h + h) % h;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath(); ctx.arc(sx2, sy2, (pp % 3) + 1.5, 0, Math.PI * 2); ctx.fill();
      } else if (wMode === "sakura") {
        var px2 = ((sd * 29 + tNow * 38 + Math.sin(tNow * 2 + pp) * 22) % w + w) % w;
        var py2 = ((sd * 19 + tNow * 42) % h + h) % h;
        ctx.fillStyle = (pp & 1) ? "rgba(251,207,232,0.9)" : "rgba(244,114,182,0.8)";
        ctx.beginPath(); ctx.ellipse(px2, py2, 4, 2, tNow * 2 + pp, 0, Math.PI * 2); ctx.fill();
      } else {
        var tx2 = ((sd * 37 + Math.sin(tNow + pp) * 12) % w + w) % w;
        var ty2 = ((sd * 23 + Math.cos(tNow * 0.8 + pp) * 10) % (h * 0.85) + h * 0.85) % (h * 0.85);
        ctx.fillStyle = "rgba(254,240,138,0.8)";
        ctx.fillRect(tx2, ty2, 2.5, 2.5);
      }
    }

    if (sky.tint && sky.tint !== "rgba(255,255,255,0)") {
      ctx.fillStyle = sky.tint;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.fillStyle = "rgba(15,23,42,0.72)";
    ctx.fillRect(10, 10, 278, 24);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🌐 HD-2D ジオラマ3D（Q/E回転・主人公表示）", 16, 26);
    return true;
  }

  SL.V18Island3D = {
    _v: 3,
    renderPro3D: renderPro3D,
    drawHeroAvatar3D: drawHeroAvatar3D
  };
})();
