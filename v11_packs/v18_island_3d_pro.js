/* Star Lineage Edu - Phase 28: Hoshizora Island EX Rolling-Horizon 3D Slow-Life Engine */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});

  var SKY_THEMES = {
    morning: { top: "#38bdf8", mid: "#7dd3fc", bot: "#fef3c7", cloud: "#ffffff", sun: "#fde047", grassA: "#4ade80", grassB: "#22c55e", grassTri: "#86efac" },
    day:     { top: "#2563eb", mid: "#60a5fa", bot: "#bae6fd", cloud: "#ffffff", sun: "#fef08a", grassA: "#4ade80", grassB: "#22c55e", grassTri: "#86efac" },
    evening: { top: "#7c3aed", mid: "#f97316", bot: "#fde68a", cloud: "#fed7aa", sun: "#fb923c", grassA: "#65a30d", grassB: "#4d7c0f", grassTri: "#a3e635" },
    night:   { top: "#0f172a", mid: "#1e3a8a", bot: "#312e81", cloud: "#64748b", sun: "#fef9c3", grassA: "#166534", grassB: "#14532d", grassTri: "#22c55e" }
  };

  function getTimePhase(env) {
    var h = (env && typeof env.hour === "number") ? env.hour : new Date().getHours();
    if (h >= 5 && h < 9) return "morning";
    if (h >= 9 && h < 16) return "day";
    if (h >= 16 && h < 19) return "evening";
    return "night";
  }

  function hash2(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // 丸くこんもりした立体3D樹木（赤い果実付き・桜・針葉樹・ヤシ）
  function drawTree3D(ctx, cx, cy, s, kind, tNow, seed) {
    var sway = Math.sin(tNow * 1.8 + seed * 5.0) * s * 0.04;
    // 地面の柔らかい丸影
    ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.08, cy + s * 0.05, s * 0.62, s * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === "palm") {
      // 砂浜のヤシの木
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = Math.max(3, s * 0.16);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + s * 0.12, cy - s * 0.7, cx + sway, cy - s * 1.35);
      ctx.stroke();
      var tx = cx + sway, ty = cy - s * 1.35;
      for (var i = 0; i < 5; i++) {
        var ang = -Math.PI * 0.9 + i * 0.45;
        ctx.fillStyle = i % 2 === 0 ? "#22c55e" : "#16a34a";
        ctx.beginPath();
        ctx.ellipse(tx + Math.cos(ang) * s * 0.42, ty + Math.sin(ang) * s * 0.18, s * 0.44, s * 0.13, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    // 太い幹
    var trunkW = s * 0.28, trunkH = s * 0.68;
    var gTrunk = ctx.createLinearGradient(cx - trunkW, cy - trunkH, cx + trunkW, cy);
    gTrunk.addColorStop(0, "#d97706");
    gTrunk.addColorStop(0.55, "#b45309");
    gTrunk.addColorStop(1, "#78350f");
    ctx.fillStyle = gTrunk;
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.65, cy);
    ctx.lineTo(cx - trunkW * 0.45, cy - trunkH);
    ctx.lineTo(cx + trunkW * 0.45, cy - trunkH);
    ctx.lineTo(cx + trunkW * 0.65, cy);
    ctx.closePath();
    ctx.fill();

    if (kind === "pine") {
      // 針葉樹（3段の立体円錐）
      for (var lv = 0; lv < 3; lv++) {
        var yBase = cy - s * (0.55 + lv * 0.36);
        var rad = s * (0.66 - lv * 0.15);
        ctx.fillStyle = lv === 0 ? "#14532d" : (lv === 1 ? "#166534" : "#15803d");
        ctx.beginPath();
        ctx.moveTo(cx + sway * (lv + 1) * 0.4, yBase - s * 0.52);
        ctx.lineTo(cx - rad, yBase);
        ctx.lineTo(cx + rad, yBase);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    // 広葉樹（丸い葉の塊を3つ重ねたスローライフ風シルエット）
    var isSakura = (kind === "sakura");
    var cDark = isSakura ? "#db2777" : "#15803d";
    var cMid  = isSakura ? "#f472b6" : "#22c55e";
    var cHi   = isSakura ? "#fbcfe8" : "#86efac";
    var topY = cy - s * 1.12;
    var puffs = [
      { ox: -0.36, oy: 0.16, r: 0.44 },
      { ox:  0.36, oy: 0.16, r: 0.44 },
      { ox:  0.00, oy: -0.14, r: 0.52 }
    ];
    for (var p = 0; p < puffs.length; p++) {
      var pf = puffs[p];
      var px = cx + pf.ox * s + sway;
      var py = topY + pf.oy * s;
      var pr = pf.r * s;
      var gLeaf = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.3, pr * 0.1, px, py, pr);
      gLeaf.addColorStop(0, cHi);
      gLeaf.addColorStop(0.5, cMid);
      gLeaf.addColorStop(1, cDark);
      ctx.fillStyle = gLeaf;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 果実（赤いリンゴ）
    if (kind === "fruit") {
      var fruits = [
        { ox: -0.32, oy: 0.12 },
        { ox:  0.28, oy: 0.18 },
        { ox:  0.02, oy: -0.16 }
      ];
      for (var f = 0; f < fruits.length; f++) {
        var fx = cx + fruits[f].ox * s + sway;
        var fy = topY + fruits[f].oy * s;
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(fx, fy, s * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fecaca";
        ctx.beginPath();
        ctx.arc(fx - s * 0.03, fy - s * 0.04, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 立体的な建物（時計台付き案内所・マイホーム・テント・博物館・マルシェ露店）
  function drawBuilding3D(ctx, cx, cy, s, zoneId) {
    ctx.fillStyle = "rgba(15,23,42,0.22)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.08, s * 1.15, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    if (zoneId === "camp") {
      // 黄色い三角キャンプテント
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 1.15);
      ctx.lineTo(cx - s * 0.95, cy + s * 0.05);
      ctx.lineTo(cx + s * 0.95, cy + s * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ca8a04";
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 1.15);
      ctx.lineTo(cx + s * 0.95, cy + s * 0.05);
      ctx.lineTo(cx + s * 0.22, cy + s * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#451a03";
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.18, cy + s * 0.05);
      ctx.lineTo(cx, cy - s * 0.55);
      ctx.lineTo(cx + s * 0.18, cy + s * 0.05);
      ctx.closePath();
      ctx.fill();
      return;
    }

    if (zoneId === "shop") {
      // パラソル付きマルシェ露店
      ctx.fillStyle = "#92400e";
      ctx.fillRect(cx - s * 0.72, cy - s * 0.38, s * 1.44, s * 0.42);
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(cx - s * 0.64, cy - s * 0.32, s * 1.28, s * 0.12);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = Math.max(2, s * 0.08);
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.38);
      ctx.lineTo(cx, cy - s * 1.12);
      ctx.stroke();
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.92, s * 0.78, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.92, s * 0.38, Math.PI, 0);
      ctx.fill();
      return;
    }

    // 案内所・マイホーム・博物館（立体屋根＋壁＋ドア＋窓）
    var wB = s * 1.65, hB = s * 0.92;
    var wallCol = zoneId === "museum" ? "#f1f5f9" : (zoneId === "plaza" ? "#fef3c7" : "#fff7ed");
    var roofCol = zoneId === "museum" ? "#334155" : (zoneId === "plaza" ? "#6366f1" : "#ef4444");

    ctx.fillStyle = wallCol;
    ctx.fillRect(cx - wB * 0.5, cy - hB, wB, hB);
    ctx.strokeStyle = "rgba(15,23,42,0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - wB * 0.5, cy - hB, wB, hB);

    // 屋根
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(cx - wB * 0.62, cy - hB + s * 0.05);
    ctx.lineTo(cx, cy - hB - s * 0.68);
    ctx.lineTo(cx + wB * 0.62, cy - hB + s * 0.05);
    ctx.closePath();
    ctx.fill();

    // ドアと窓
    ctx.fillStyle = "#78350f";
    ctx.fillRect(cx - s * 0.22, cy - s * 0.52, s * 0.44, s * 0.52);
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(cx - s * 0.62, cy - s * 0.62, s * 0.26, s * 0.26);
    ctx.fillRect(cx + s * 0.36, cy - s * 0.62, s * 0.26, s * 0.26);

    // 案内所には時計台シンボル
    if (zoneId === "plaza") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy - hB - s * 0.26, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - hB - s * 0.26);
      ctx.lineTo(cx, cy - hB - s * 0.38);
      ctx.moveTo(cx, cy - hB - s * 0.26);
      ctx.lineTo(cx + s * 0.1, cy - hB - s * 0.26);
      ctx.stroke();
    }
  }

  // 色とりどりの立体花壇
  function drawFlower3D(ctx, cx, cy, s, col, tNow, seed) {
    var bob = Math.sin(tNow * 3 + seed * 6) * s * 0.03;
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 0.24, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    var petal = col || "#f43f5e";
    var pts = [[-0.12, -0.14], [0.12, -0.12], [0, -0.22]];
    for (var i = 0; i < pts.length; i++) {
      ctx.fillStyle = petal;
      ctx.beginPath();
      ctx.arc(cx + pts[i][0] * s, cy + pts[i][1] * s + bob, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(cx + pts[i][0] * s, cy + pts[i][1] * s + bob, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 常時表示・立体3頭身プレイヤーアバター（向き＆歩行＆装備ツール対応）
  function drawHeroAvatar3D(ctx, cx, cy, dir, walkPhase, isDashing, heroName, toolId) {
    var scale = 1.18;
    var swing = Math.sin(walkPhase) * 5.5 * scale;
    var bob = Math.abs(Math.sin(walkPhase)) * (isDashing ? 4.5 : 2.5);

    ctx.save();
    // 足元の丸い影
    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 15 * scale, 6.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    var y = cy - bob;

    // 足（靴）
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.ellipse(cx - 5 * scale, y + 1 + swing * 0.35, 4.2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 5 * scale, y + 1 - swing * 0.35, 4.2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // ズボン
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(cx - 8 * scale, y - 9 * scale, 16 * scale, 9 * scale);

    // 胴体（明るいスローライフ風シャツ＋ベスト）
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(cx - 9.5 * scale, y - 22 * scale, 19 * scale, 15 * scale, 5 * scale);
    ctx.fill();
    // 襟
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx - 4 * scale, y - 22 * scale);
    ctx.lineTo(cx, y - 18 * scale);
    ctx.lineTo(cx + 4 * scale, y - 22 * scale);
    ctx.closePath();
    ctx.fill();

    // 両腕（丸い手）
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(cx - 11.5 * scale, y - 13 * scale - swing * 0.45, 3.6 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 11.5 * scale, y - 13 * scale + swing * 0.45, 3.6 * scale, 0, Math.PI * 2);
    ctx.fill();

    // 大きめの丸い頭（3頭身バランス）
    var headY = y - 34 * scale;
    var headR = 13.5 * scale;
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath();
    ctx.arc(cx, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    // 髪と帽子
    ctx.fillStyle = "#78350f";
    if (dir === "up") {
      // 後ろ姿
      ctx.beginPath();
      ctx.arc(cx, headY - 1 * scale, headR + 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 前髪
      ctx.beginPath();
      ctx.arc(cx, headY - 2 * scale, headR + 0.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      // 顔パーツ（正面・左右）
      var eyeOff = dir === "left" ? -3.5 * scale : (dir === "right" ? 3.5 * scale : 0);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(cx - 4.2 * scale + eyeOff, headY + 1.5 * scale, 2.1 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 4.2 * scale + eyeOff, headY + 1.5 * scale, 2.1 * scale, 0, Math.PI * 2);
      ctx.fill();
      // 目のハイライト
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - 4.8 * scale + eyeOff, headY + 0.8 * scale, 0.8 * scale, 0, Math.PI * 2);
      ctx.arc(cx + 3.6 * scale + eyeOff, headY + 0.8 * scale, 0.8 * scale, 0, Math.PI * 2);
      ctx.fill();
      // ほっぺの赤み
      ctx.fillStyle = "rgba(244, 63, 94, 0.38)";
      ctx.beginPath();
      ctx.ellipse(cx - 7 * scale + eyeOff, headY + 4.5 * scale, 2.5 * scale, 1.4 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 7 * scale + eyeOff, headY + 4.5 * scale, 2.5 * scale, 1.4 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      // にっこり口
      ctx.strokeStyle = "#9a3412";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx + eyeOff, headY + 4.5 * scale, 2.4 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // 麦わら帽子 / 探検キャップ
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(cx, headY - 9 * scale, headR * 1.18, 4.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(cx, headY - 9.5 * scale, headR * 0.78, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(cx - headR * 0.76, headY - 11.5 * scale, headR * 1.52, 2.8 * scale);

    // 装備ツール表示
    if (toolId === "net" || toolId === "rod") {
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + 12 * scale, y - 12 * scale);
      ctx.lineTo(cx + 22 * scale, y - 34 * scale);
      ctx.stroke();
      if (toolId === "net") {
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx + 25 * scale, y - 38 * scale, 7 * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // プレイヤー名プレート
    if (heroName) {
      ctx.font = "bold 11px sans-serif";
      var tw = ctx.measureText(heroName).width + 12;
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, headY - 29 * scale, tw, 16, 8);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.textAlign = "center";
      ctx.fillText(heroName, cx, headY - 17 * scale);
    }
    ctx.restore();
  }

  // 立体3頭身のどうぶつ住民アバター
  function drawResident3D(ctx, cx, cy, s, r, tNow) {
    var bob = Math.abs(Math.sin(tNow * 2.6 + (r.x || 0))) * 2.2;
    ctx.save();
    ctx.fillStyle = "rgba(15,23,42,0.26)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, s * 0.34, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    var y = cy - bob;
    // 体（服）
    ctx.fillStyle = r.shirt || "#fb7185";
    ctx.beginPath();
    ctx.roundRect(cx - s * 0.22, y - s * 0.52, s * 0.44, s * 0.44, s * 0.12);
    ctx.fill();
    // 頭
    ctx.fillStyle = r.fur || "#fff1f5";
    ctx.beginPath();
    ctx.arc(cx, y - s * 0.78, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // 耳
    ctx.fillStyle = r.ear || "#f472b6";
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.18, y - s * 1.06, s * 0.09, s * 0.18, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.18, y - s * 1.06, s * 0.09, s * 0.18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // 目
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(cx - s * 0.1, y - s * 0.78, Math.max(1.5, s * 0.05), 0, Math.PI * 2);
    ctx.arc(cx + s * 0.1, y - s * 0.78, Math.max(1.5, s * 0.05), 0, Math.PI * 2);
    ctx.fill();
    // 名前
    if (r.name) {
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillRect(cx - 22, y - s * 1.35, 44, 13);
      ctx.fillStyle = "#0f172a";
      ctx.fillText(r.name, cx, y - s * 1.25 + 1);
    }
    ctx.restore();
  }

  function renderPro3D(ctx, w, h, env, pal, tNow, state) {
    var phase = getTimePhase(env);
    var sky = SKY_THEMES[phase] || SKY_THEMES.day;

    // 1. 青空・入道雲・丸い地平線背景
    var horizonY = h * 0.24;
    var gSky = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
    gSky.addColorStop(0, sky.top);
    gSky.addColorStop(0.65, sky.mid);
    gSky.addColorStop(1, sky.bot);
    ctx.fillStyle = gSky;
    ctx.fillRect(0, 0, w, h);

    // 太陽 or 月
    ctx.fillStyle = sky.sun;
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.1, 22, 0, Math.PI * 2);
    ctx.fill();

    // ふわふわ流れる白い雲
    ctx.fillStyle = sky.cloud;
    for (var c = 0; c < 4; c++) {
      var cxCloud = ((c * 240 + tNow * (8 + c * 2)) % (w + 160)) - 80;
      var cyCloud = h * (0.07 + (c % 2) * 0.06);
      ctx.beginPath();
      ctx.arc(cxCloud, cyCloud, 18, 0, Math.PI * 2);
      ctx.arc(cxCloud + 18, cyCloud - 6, 22, 0, Math.PI * 2);
      ctx.arc(cxCloud + 38, cyCloud, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    // 遠くの水平線（海と丸い島のシルエット）
    ctx.fillStyle = phase === "night" ? "#1e3a8a" : "#0ea5e9";
    ctx.fillRect(0, horizonY - 4, w, h - horizonY + 4);

    // 2. 丸みのある地平線（ローリングログ曲率）3D投影
    var map = state && state.map;
    var mapW = (state && state.mapW) || 36;
    var mapH = (state && state.mapH) || 24;
    var px = (state && typeof state.px === "number") ? state.px : 17.5;
    var py = (state && typeof state.py === "number") ? state.py : 12.5;
    var yaw = (state && typeof state.camYaw === "number") ? state.camYaw : 0;
    var cosY = Math.cos(-yaw), sinY = Math.sin(-yaw);

    var HALF_X = 8;
    var HALF_Y = 6;
    var topY = horizonY;
    var botY = h * 0.96;

    function project(wx, wy, elev) {
      var dx = wx - px;
      var dy = wy - py;
      var rx = dx * cosY - dy * sinY;
      var ry = dx * sinY + dy * cosY;
      var t = (ry + HALF_Y) / (HALF_Y * 2);
      if (t < -0.18 || t > 1.28) return null;
      var persp = 0.62 + t * 0.62;
      var tileW = (w * 0.96 / (HALF_X * 2 + 1)) * persp;
      var tileH = ((botY - topY) / (HALF_Y * 2 + 1)) * (0.68 + t * 0.56);
      // ローリング曲率：奥へ行くほど丸く沈み込む
      var curveDrop = Math.pow(Math.max(0, 1 - t), 2.1) * h * 0.09;
      var sy = topY + Math.pow(Math.max(0, t), 1.12) * (botY - topY) + curveDrop - (elev || 0) * tileH * 0.55;
      var sx = w * 0.5 + rx * tileW;
      return { sx: sx, sy: sy, tw: tileW, th: tileH, s: (tileW + tileH) * 0.5, z: ry, t: t };
    }

    var minTx = Math.max(0, Math.floor(px - 10));
    var maxTx = Math.min(mapW - 1, Math.ceil(px + 10));
    var minTy = Math.max(0, Math.floor(py - 8));
    var maxTy = Math.min(mapH - 1, Math.ceil(py + 8));

    var objs = [];

    // 3. 地面タイル描画（奥→手前）
    for (var ty = minTy; ty <= maxTy; ty++) {
      var row = map && map[ty];
      for (var tx = minTx; tx <= maxTx; tx++) {
        var ch = row ? row[tx] : "G";
        var elev = (ch === "C") ? 1 : 0;
        var p = project(tx + 0.5, ty + 0.5, elev);
        if (!p || p.sx < -90 || p.sx > w + 90) continue;
        var tw = p.tw * 1.06, th = p.th * 1.12;

        if (ch === "W") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#38bdf8" : "#0ea5e9";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          // 輝く白波
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          var wave = Math.sin(tNow * 2.6 + tx * 0.8 + ty) * 3;
          ctx.fillRect(p.sx - tw * 0.24 + wave, p.sy - 1, tw * 0.48, 2.2);
        } else if (ch === "S") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#fde68a" : "#fcd34d";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          if (hash2(tx, ty) > 0.92 && (ty <= 3 || ty >= mapH - 4)) {
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "tree", sub: "palm", seed: tx + ty });
          }
        } else if (ch === "P" || ch === "D" || ch === "K") {
          ctx.fillStyle = ch === "P" ? "#e2e8f0" : (ch === "K" ? "#d97706" : "#d6b88d");
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          if (ch === "P") {
            ctx.strokeStyle = "rgba(148,163,184,0.45)";
            ctx.strokeRect(p.sx - tw / 2 + 1, p.sy - th / 2 + 1, tw - 2, th - 2);
          }
        } else if (ch === "B" || ch === "R") {
          ctx.fillStyle = "#b45309";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          ctx.fillStyle = "#92400e";
          ctx.fillRect(p.sx - tw / 2, p.sy - th * 0.1, tw, 2);
        } else {
          // 草原・崖高台（立体側面＋三角芝生模様）
          if (ch === "C") {
            ctx.fillStyle = "#92400e";
            ctx.fillRect(p.sx - tw / 2, p.sy + th * 0.25, tw, th * 0.65);
          }
          ctx.fillStyle = ((tx + ty) & 1) ? sky.grassA : sky.grassB;
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          // 淡い三角芝生パターン
          ctx.fillStyle = sky.grassTri;
          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy - th * 0.16);
          ctx.lineTo(p.sx - tw * 0.14, p.sy + th * 0.12);
          ctx.lineTo(p.sx + tw * 0.14, p.sy + th * 0.12);
          ctx.closePath();
          ctx.fill();

          // 自然の木・花をほどよく配置（ゾーンや道を塞がない位置）
          var hVal = hash2(tx * 1.3, ty * 1.7);
          if (ch === "G" && hVal > 0.91 && Math.abs(tx - 18) > 2) {
            var season = (env && env.season) || "spring";
            var tKind = season === "spring" && hVal > 0.96 ? "sakura" : (hVal > 0.95 ? "fruit" : (ty < 8 ? "pine" : "leaf"));
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "tree", sub: tKind, seed: tx * 7 + ty });
          } else if (ch === "G" && hVal < 0.07) {
            var fCols = ["#ef4444", "#facc15", "#f472b6", "#ffffff"];
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "flower", col: fCols[(tx + ty) % 4], seed: tx + ty });
          }
        }
      }
    }

    // 4. ランドマーク建物・花壇・住民・プレイヤーをZソートへ登録
    var zones = (state && state.zones) || [];
    for (var zi = 0; zi < zones.length; zi++) {
      var zn = zones[zi];
      if (zn.id === "plaza" || zn.id === "home" || zn.id === "museum" || zn.id === "shop" || zn.id === "camp") {
        var pz = project(zn.x + 0.5, zn.y - 0.8, 0);
        if (pz) objs.push({ z: pz.z, sx: pz.sx, sy: pz.sy, s: pz.s, kind: "building", sub: zn.id });
      }
    }

    var flowers = (state && state.flowers) || [];
    for (var fi = 0; fi < flowers.length; fi++) {
      var fl = flowers[fi];
      var pf = project((fl.x || 14) + 0.5, (fl.y || 16) + 0.5, 0);
      if (pf) objs.push({ z: pf.z, sx: pf.sx, sy: pf.sy, s: pf.s, kind: "flower", col: fl.color || "#f43f5e", seed: fi });
    }

    var residents = (state && state.residents) || [];
    for (var ri = 0; ri < residents.length; ri++) {
      var res = residents[ri];
      var pr = project((res.x || 16) + 0.5, (res.y || 12) + 0.5, 0);
      if (pr) objs.push({ z: pr.z, sx: pr.sx, sy: pr.sy, s: pr.s, kind: "resident", data: res });
    }

    var pHero = project(px, py, 0);
    if (pHero) {
      objs.push({ z: pHero.z + 0.02, sx: pHero.sx, sy: pHero.sy, s: pHero.s, kind: "hero" });
    }

    // 5. Zソートして奥から手前へ立体描画
    objs.sort(function (a, b) { return a.z - b.z; });
    var hName = (state && state.heroName) || "主人公";
    for (var oi = 0; oi < objs.length; oi++) {
      var o = objs[oi];
      if (o.kind === "tree") drawTree3D(ctx, o.sx, o.sy, o.s, o.sub, tNow, o.seed);
      else if (o.kind === "building") drawBuilding3D(ctx, o.sx, o.sy, o.s, o.sub);
      else if (o.kind === "flower") drawFlower3D(ctx, o.sx, o.sy, o.s, o.col, tNow, o.seed);
      else if (o.kind === "resident") drawResident3D(ctx, o.sx, o.sy, o.s, o.data, tNow);
      else if (o.kind === "hero") {
        drawHeroAvatar3D(ctx, o.sx, o.sy, (state && state.dir) || "down", (state && state.walkPhase) || tNow * 6, !!(state && state.dash), hName, state && state.tool);
      }
    }

    // 6. 季節・天候パーティクル（雨・雪・桜吹雪）
    var weather = (env && env.weather) || "sunny";
    if (weather === "rain" || weather === "snow") {
      ctx.fillStyle = weather === "rain" ? "rgba(186,230,253,0.7)" : "rgba(255,255,255,0.88)";
      for (var wp = 0; wp < 40; wp++) {
        var wxp = ((wp * 53 + tNow * 40) % w);
        var wyp = ((wp * 37 + tNow * (weather === "rain" ? 260 : 65)) % h);
        if (weather === "rain") ctx.fillRect(wxp, wyp, 1.5, 11);
        else { ctx.beginPath(); ctx.arc(wxp, wyp, 2.5, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    // HUDバッジ
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.beginPath();
    ctx.roundRect(10, 10, 272, 24, 12);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🏝️ 3Dスローライフ島（Q/E視点回転・アバター表示）", 20, 26);
    return true;
  }

  SL.V18Island3D = {
    _ver: 4,
    renderPro3D: renderPro3D,
    drawHeroAvatar3D: drawHeroAvatar3D
  };
})();
