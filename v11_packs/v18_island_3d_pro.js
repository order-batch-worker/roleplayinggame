/* Star Lineage Edu - Hoshizora Island EX 3D Pro Renderer v5 (Living Dynamic World) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});

  var SKY_THEMES = {
    morning: { top: "#38bdf8", mid: "#7dd3fc", bot: "#fef3c7", cloud: "#ffffff", sun: "#fde047", grassA: "#4ade80", grassB: "#22c55e", grassTri: "#86efac", tint: "rgba(254,243,199,0.08)" },
    day:     { top: "#2563eb", mid: "#60a5fa", bot: "#bae6fd", cloud: "#ffffff", sun: "#fef08a", grassA: "#4ade80", grassB: "#22c55e", grassTri: "#86efac", tint: "rgba(255,255,255,0)" },
    evening: { top: "#4c1d95", mid: "#ea580c", bot: "#fde68a", cloud: "#fed7aa", sun: "#fb923c", grassA: "#65a30d", grassB: "#4d7c0f", grassTri: "#a3e635", tint: "rgba(249,115,22,0.14)" },
    night:   { top: "#020617", mid: "#1e1b4b", bot: "#312e81", cloud: "#475569", sun: "#fef9c3", grassA: "#166534", grassB: "#14532d", grassTri: "#22c55e", tint: "rgba(15,23,42,0.22)" }
  };

  var SEASON_GRASS = {
    spring: { a: "#4ade80", b: "#22c55e", tri: "#86efac" },
    summer: { a: "#22c55e", b: "#16a34a", tri: "#4ade80" },
    autumn: { a: "#eab308", b: "#ca8a04", tri: "#fde047" },
    winter: { a: "#e2e8f0", b: "#cbd5e1", tri: "#ffffff" }
  };

  function getTimePhase(env) {
    if (!env || !env.time) return "day";
    if (env.time === "morning" || env.time === "evening" || env.time === "night") return env.time;
    return "day";
  }

  function hash2(x, y) {
    var v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function sampleWind(tx, ty, tNow) {
    var gust = 0.65 + 0.35 * Math.sin(tNow * 0.45);
    var wave = Math.sin(tNow * 2.1 + tx * 0.45 + ty * 0.25) + 0.4 * Math.sin(tNow * 4.3 + tx * 0.9 - ty * 0.5);
    return wave * gust;
  }

  function drawTree3D(ctx, cx, cy, s, kind, tNow, seed, season, wind) {
    var wv = (typeof wind === "number") ? wind : Math.sin(tNow * 2.0 + seed * 5.0);
    var sway = wv * s * 0.085;
    var flutter = Math.sin(tNow * 5.2 + seed * 7.3) * s * 0.025;

    ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.08 + sway * 0.25, cy + s * 0.05, s * 0.64, s * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === "palm") {
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = Math.max(3, s * 0.16);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + s * 0.12 + sway * 0.4, cy - s * 0.7, cx + sway * 1.15, cy - s * 1.36);
      ctx.stroke();
      var tx = cx + sway * 1.15, ty = cy - s * 1.36;
      for (var i = 0; i < 6; i++) {
        var leafSway = Math.sin(tNow * 3.1 + seed + i * 1.1) * 0.14;
        var ang = -Math.PI * 0.95 + i * 0.38 + leafSway;
        ctx.fillStyle = i % 2 === 0 ? "#22c55e" : "#16a34a";
        ctx.beginPath();
        ctx.ellipse(tx + Math.cos(ang) * s * 0.44, ty + Math.sin(ang) * s * 0.2, s * 0.46, s * 0.12, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    var trunkW = s * 0.28, trunkH = s * 0.68;
    var gTrunk = ctx.createLinearGradient(cx - trunkW, cy - trunkH, cx + trunkW, cy);
    gTrunk.addColorStop(0, "#d97706");
    gTrunk.addColorStop(0.55, "#b45309");
    gTrunk.addColorStop(1, "#78350f");
    ctx.fillStyle = gTrunk;
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.65, cy);
    ctx.lineTo(cx - trunkW * 0.42 + sway * 0.28, cy - trunkH);
    ctx.lineTo(cx + trunkW * 0.42 + sway * 0.28, cy - trunkH);
    ctx.lineTo(cx + trunkW * 0.65, cy);
    ctx.closePath();
    ctx.fill();

    if (kind === "pine") {
      for (var lv = 0; lv < 3; lv++) {
        var yBase = cy - s * (0.55 + lv * 0.36);
        var rad = s * (0.68 - lv * 0.15);
        var lvSway = sway * (0.45 + lv * 0.35) + Math.sin(tNow * 3.8 + seed + lv) * s * 0.018;
        ctx.fillStyle = season === "winter"
          ? (lv === 0 ? "#1e3a2f" : (lv === 1 ? "#334155" : "#e2e8f0"))
          : (lv === 0 ? "#14532d" : (lv === 1 ? "#166534" : "#15803d"));
        ctx.beginPath();
        ctx.moveTo(cx + lvSway, yBase - s * 0.54);
        ctx.lineTo(cx - rad + lvSway * 0.35, yBase);
        ctx.lineTo(cx + rad + lvSway * 0.35, yBase);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }

    var isSakura = (kind === "sakura");
    var cDark = isSakura ? "#db2777" : (season === "autumn" ? "#b45309" : (season === "winter" ? "#64748b" : "#15803d"));
    var cMid  = isSakura ? "#f472b6" : (season === "autumn" ? "#ea580c" : (season === "winter" ? "#94a3b8" : "#22c55e"));
    var cHi   = isSakura ? "#fbcfe8" : (season === "autumn" ? "#fde047" : (season === "winter" ? "#f8fafc" : "#86efac"));
    var topY = cy - s * 1.12;
    var puffs = [
      { ox: -0.36, oy: 0.16, r: 0.44, ph: 0.0, mul: 0.85 },
      { ox:  0.36, oy: 0.16, r: 0.44, ph: 1.7, mul: 0.92 },
      { ox:  0.00, oy: -0.14, r: 0.52, ph: 3.1, mul: 1.15 }
    ];
    for (var p = 0; p < puffs.length; p++) {
      var pf = puffs[p];
      var subX = Math.sin(tNow * 3.4 + seed * 3.1 + pf.ph) * s * 0.032;
      var subY = Math.cos(tNow * 2.9 + seed * 2.3 + pf.ph) * s * 0.022;
      var px = cx + pf.ox * s + sway * pf.mul + subX;
      var py = topY + pf.oy * s + subY;
      var pr = pf.r * s * (1 + Math.sin(tNow * 2.6 + seed + pf.ph) * 0.025);
      var gLeaf = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.3, pr * 0.1, px, py, pr);
      gLeaf.addColorStop(0, cHi);
      gLeaf.addColorStop(0.5, cMid);
      gLeaf.addColorStop(1, cDark);
      ctx.fillStyle = gLeaf;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    if (kind === "fruit") {
      var fruits = [{ ox: -0.32, oy: 0.12 }, { ox: 0.28, oy: 0.18 }, { ox: 0.02, oy: -0.16 }];
      for (var f = 0; f < fruits.length; f++) {
        var fx = cx + fruits[f].ox * s + sway * 1.05 + flutter * 0.6;
        var fy = topY + fruits[f].oy * s + Math.sin(tNow * 3.0 + seed + f) * s * 0.015;
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(fx, fy, s * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawBuilding3D(ctx, cx, cy, s, zoneId, tNow, phase) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.15, s * 1.25, s * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    if (zoneId === "camp") {
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 1.3);
      ctx.lineTo(cx - s * 0.95, cy + s * 0.1);
      ctx.lineTo(cx + s * 0.95, cy + s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.9);
      ctx.lineTo(cx - s * 0.32, cy + s * 0.1);
      ctx.lineTo(cx + s * 0.32, cy + s * 0.1);
      ctx.closePath();
      ctx.fill();
      var fx = cx + s * 1.15, fy = cy + s * 0.05;
      var flk = Math.sin(tNow * 9) * s * 0.04;
      ctx.fillStyle = "#78350f";
      ctx.fillRect(fx - s * 0.22, fy, s * 0.44, s * 0.09);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(fx, fy - s * 0.36 + flk);
      ctx.lineTo(fx - s * 0.18, fy + s * 0.02);
      ctx.lineTo(fx + s * 0.18, fy + s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(fx, fy - s * 0.1, s * 0.1 + flk * 0.3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (zoneId === "shop") {
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(cx - s * 0.9, cy - s * 0.78, s * 1.8, s * 0.88);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(cx - s * 0.95, cy - s * 0.2, s * 1.9, s * 0.3);
      for (var st = 0; st < 6; st++) {
        var aw = s * 0.34;
        var waveA = Math.sin(tNow * 3 + st) * s * 0.015;
        ctx.fillStyle = st % 2 === 0 ? "#ef4444" : "#ffffff";
        ctx.fillRect(cx - s * 1.02 + st * aw, cy - s * 1.12 + waveA, aw, s * 0.38);
      }
      return;
    }

    var bw = s * 1.75, bh = s * 1.05;
    ctx.fillStyle = zoneId === "museum" ? "#f1f5f9" : "#fef3c7";
    ctx.fillRect(cx - bw / 2, cy - bh, bw, bh);
    ctx.strokeStyle = "rgba(15,23,42,0.22)";
    ctx.strokeRect(cx - bw / 2, cy - bh, bw, bh);

    if (zoneId === "home" || zoneId === "plaza") {
      var chx = cx + bw * 0.28, chy = cy - bh - s * 0.55;
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(chx - s * 0.12, chy, s * 0.24, s * 0.4);
      for (var sm = 0; sm < 3; sm++) {
        var sp = (tNow * 0.45 + sm * 0.33) % 1;
        ctx.fillStyle = "rgba(255,255,255," + (0.55 * (1 - sp)).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(chx + Math.sin(tNow * 2 + sm * 2) * s * 0.14 + sp * s * 0.22, chy - sp * s * 0.85, s * (0.09 + sp * 0.14), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = zoneId === "museum" ? "#334155" : (zoneId === "plaza" ? "#4f46e5" : "#ef4444");
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.62, cy - bh + 2);
    ctx.lineTo(cx, cy - bh - s * 0.66);
    ctx.lineTo(cx + bw * 0.62, cy - bh + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#78350f";
    ctx.fillRect(cx - s * 0.2, cy - s * 0.56, s * 0.4, s * 0.56);

    ctx.fillStyle = (phase === "night" || phase === "evening") ? "#fde047" : "#38bdf8";
    ctx.fillRect(cx - s * 0.62, cy - s * 0.62, s * 0.26, s * 0.26);
    ctx.fillRect(cx + s * 0.36, cy - s * 0.62, s * 0.26, s * 0.26);

    if (zoneId === "plaza") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy - bh - s * 0.18, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = Math.max(1.2, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(cx, cy - bh - s * 0.18);
      ctx.lineTo(cx + Math.cos(tNow * 0.3) * s * 0.12, cy - bh - s * 0.18 + Math.sin(tNow * 0.3) * s * 0.12);
      ctx.stroke();
    }
  }

  function drawFlower3D(ctx, cx, cy, s, col, tNow, seed, wind) {
    var sw = ((typeof wind === "number" ? wind : Math.sin(tNow * 2.5 + seed)) * s * 0.08);
    ctx.strokeStyle = "#15803d";
    ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + sw * 0.4, cy - s * 0.15, cx + sw, cy - s * 0.28);
    ctx.stroke();
    var fx = cx + sw, fy = cy - s * 0.3;
    ctx.fillStyle = col || "#f472b6";
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI * 0.5 + tNow * 0.25;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * s * 0.09, fy + Math.sin(a) * s * 0.09, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(fx, fy, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHeroAvatar3D(ctx, cx, cy, dir, walkPhase, isDashing, heroName, toolId) {
    var bob = Math.abs(Math.sin(walkPhase)) * (isDashing ? 4.5 : 2.2);
    var leg = Math.sin(walkPhase) * (isDashing ? 5.5 : 3.2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy - 2 + leg * 0.4, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 5, cy - 2 - leg * 0.4, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath(); ctx.roundRect(cx - 10, cy - 23 - bob, 20, 18, 8); ctx.fill();
    ctx.fillStyle = "#facc15"; ctx.fillRect(cx - 6, cy - 17 - bob, 12, 4);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(cx, cy - 33 - bob, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2563eb";
    ctx.beginPath(); ctx.arc(cx, cy - 37 - bob, 12.8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(cx - 14, cy - 38 - bob, 28, 3.5);
    if (dir !== "up") {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(cx - 4.2, cy - 32 - bob, 1.8, 0, Math.PI * 2);
      ctx.arc(cx + 4.2, cy - 32 - bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    var toolEmoji = { rod: "🎣", net: "🦋", shovel: "⛏️", water: "🚿", dive: "🤿", terra: "👷" }[toolId] || "";
    if (toolEmoji) { ctx.font = "15px sans-serif"; ctx.textAlign = "left"; ctx.fillText(toolEmoji, cx + 12, cy - 16 - bob); }
    if (heroName) {
      ctx.font = "bold 11px system-ui,sans-serif"; ctx.textAlign = "center";
      var tw = ctx.measureText(heroName).width + 12;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 61 - bob, tw, 17, 8); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.fillText(heroName, cx, cy - 49 - bob);
    }
  }

  function drawResident3D(ctx, cx, cy, s, r, tNow) {
    var seed = (r && r.name ? r.name.charCodeAt(0) : 1);
    var hop = Math.abs(Math.sin(tNow * 2.4 + seed)) * Math.max(2, s * 0.08);
    ctx.fillStyle = "rgba(15,23,42,0.25)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 3, s * 0.34, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = (r && r.shirt) || "#f472b6";
    ctx.beginPath(); ctx.roundRect(cx - s * 0.25, cy - s * 0.56 - hop, s * 0.5, s * 0.44, s * 0.16); ctx.fill();
    var hy = cy - s * 0.78 - hop;
    ctx.fillStyle = (r && r.ear) || "#a855f7";
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.22, hy - s * 0.2, s * 0.1, s * 0.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.22, hy - s * 0.2, s * 0.1, s * 0.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = (r && r.fur) || "#fef3c7";
    ctx.beginPath(); ctx.arc(cx, hy, s * 0.29, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx - s * 0.09, hy, Math.max(1.3, s * 0.045), 0, Math.PI * 2);
    ctx.arc(cx + s * 0.09, hy, Math.max(1.3, s * 0.045), 0, Math.PI * 2);
    ctx.fill();
    if (Math.sin(tNow * 0.65 + seed * 1.9) > 0.62) {
      var emotes = ["♪", "🌸", "✨", "💬"];
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath(); ctx.arc(cx + s * 0.36, hy - s * 0.34, Math.max(7, s * 0.22), 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold " + Math.max(9, Math.round(s * 0.25)) + "px sans-serif";
      ctx.fillStyle = "#0f172a"; ctx.textAlign = "center";
      ctx.fillText(emotes[seed % emotes.length], cx + s * 0.36, hy - s * 0.26);
    }
    if (r && r.name) {
      ctx.font = "bold " + Math.max(9, Math.min(12, Math.round(s * 0.28))) + "px system-ui,sans-serif";
      ctx.textAlign = "center"; ctx.fillStyle = "rgba(15,23,42,0.72)";
      var nw = ctx.measureText(r.name).width + 8;
      ctx.fillRect(cx - nw / 2, hy - s * 0.56, nw, 14);
      ctx.fillStyle = "#ffffff"; ctx.fillText(r.name, cx, hy - s * 0.56 + 11);
    }
  }

  function renderPro3D(ctx, w, h, env, pal, tNow, state) {
    var phase = getTimePhase(env);
    var season = (env && env.season) || "spring";
    var sky = SKY_THEMES[phase] || SKY_THEMES.day;
    var sGrass = SEASON_GRASS[season] || SEASON_GRASS.spring;
    var gA = phase === "night" ? sky.grassA : sGrass.a;
    var gB = phase === "night" ? sky.grassB : sGrass.b;
    var gT = phase === "night" ? sky.grassTri : sGrass.tri;

    var horizonY = h * 0.22;
    var gSky = ctx.createLinearGradient(0, 0, 0, horizonY + 42);
    gSky.addColorStop(0, sky.top);
    gSky.addColorStop(0.65, sky.mid);
    gSky.addColorStop(1, sky.bot);
    ctx.fillStyle = gSky;
    ctx.fillRect(0, 0, w, h);

    if (phase === "night") {
      for (var st = 0; st < 42; st++) {
        var sxStar = hash2(st, 1.3) * w;
        var syStar = hash2(st, 7.9) * horizonY * 0.92;
        var twk = 0.35 + 0.65 * Math.abs(Math.sin(tNow * (1.2 + (st % 4) * 0.5) + st));
        ctx.fillStyle = "rgba(254,249,195," + twk.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(sxStar, syStar, (st % 5 === 0) ? 2.1 : 1.2, 0, Math.PI * 2); ctx.fill();
      }
      if (season === "winter") {
        ctx.save();
        ctx.globalAlpha = 0.26;
        var gAur = ctx.createLinearGradient(0, 10, w, horizonY);
        gAur.addColorStop(0, "#22d3ee"); gAur.addColorStop(0.5, "#34d399"); gAur.addColorStop(1, "#a855f7");
        ctx.fillStyle = gAur;
        ctx.beginPath(); ctx.moveTo(0, horizonY * 0.55);
        for (var ax = 0; ax <= w; ax += 40) ctx.lineTo(ax, horizonY * 0.35 + Math.sin(ax * 0.012 + tNow * 0.8) * 18);
        ctx.lineTo(w, horizonY * 0.85); ctx.lineTo(0, horizonY * 0.85); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      var mCycle = (tNow * 0.28) % 3.5;
      if (mCycle < 0.7) {
        var mp = mCycle / 0.7;
        var mx0 = w * 0.78 - mp * w * 0.34, my0 = horizonY * 0.14 + mp * horizonY * 0.56;
        ctx.strokeStyle = "rgba(254,240,138," + (1 - mp).toFixed(2) + ")";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(mx0, my0); ctx.lineTo(mx0 + 36, my0 - 16); ctx.stroke();
      }
    }

    var sunX = w * 0.84, sunY = Math.max(24, horizonY * 0.44);
    ctx.fillStyle = phase === "night" ? "rgba(254,249,195,0.16)" : "rgba(253,224,71,0.22)";
    ctx.beginPath(); ctx.arc(sunX, sunY, 38 + Math.sin(tNow * 1.4) * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.sun;
    ctx.beginPath(); ctx.arc(sunX, sunY, 21, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = sky.cloud;
    var cloudCount = Math.max(4, Math.round(w / 240));
    for (var c = 0; c < cloudCount; c++) {
      var cxCloud = ((c * 240 + tNow * (9 + (c % 3) * 3)) % (w + 180)) - 90;
      var cyCloud = horizonY * (0.3 + (c % 2) * 0.28);
      ctx.beginPath();
      ctx.arc(cxCloud, cyCloud, 18, 0, Math.PI * 2);
      ctx.arc(cxCloud + 19, cyCloud - 6, 23, 0, Math.PI * 2);
      ctx.arc(cxCloud + 40, cyCloud, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    if (phase !== "night") {
      ctx.strokeStyle = "rgba(15,23,42,0.55)"; ctx.lineWidth = 1.6;
      for (var bd = 0; bd < 3; bd++) {
        var bx = ((tNow * 24 + bd * 190) % (w + 120)) - 60;
        var by = horizonY * (0.42 + bd * 0.14) + Math.sin(tNow * 2.5 + bd) * 6;
        var flap = Math.sin(tNow * 8 + bd * 2) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 7, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
        ctx.stroke();
      }
    }

    ctx.fillStyle = phase === "night" ? "#0f172a" : (phase === "evening" ? "#1d4ed8" : "#0ea5e9");
    ctx.fillRect(0, horizonY - 3, w, h - horizonY + 3);

    var map = state && state.map;
    var mapW = (state && state.mapW) || 36, mapH = (state && state.mapH) || 24;
    var px = (state && typeof state.px === "number") ? state.px : 17.5;
    var py = (state && typeof state.py === "number") ? state.py : 12.5;
    var yaw = (state && typeof state.camYaw === "number") ? state.camYaw : 0;
    var cosY = Math.cos(-yaw), sinY = Math.sin(-yaw);
    var aspect = w / Math.max(1, h);
    var HALF_Y = 6.5, HALF_X = Math.max(7.5, Math.min(13.5, HALF_Y * aspect * 0.88));
    var topY = horizonY, botY = h * 0.97;

    function project(wx, wy, elev) {
      var dx = wx - px, dy = wy - py;
      var rx = dx * cosY - dy * sinY, ry = dx * sinY + dy * cosY;
      var t = (ry + HALF_Y) / (HALF_Y * 2);
      if (t < -0.18 || t > 1.28) return null;
      var persp = 0.62 + t * 0.64;
      var tileW = (w * 0.98 / (HALF_X * 2 + 1)) * persp;
      var tileH = ((botY - topY) / (HALF_Y * 2 + 1)) * (0.68 + t * 0.56);
      var curveDrop = Math.pow(Math.max(0, 1 - t), 2.1) * h * 0.085;
      var sy = topY + Math.pow(Math.max(0, t), 1.12) * (botY - topY) + curveDrop - (elev || 0) * tileH * 0.55;
      return { sx: w * 0.5 + rx * tileW, sy: sy, tw: tileW, th: tileH, s: (tileW + tileH) * 0.5, z: ry, t: t };
    }

    var spanX = Math.ceil(HALF_X) + 3, spanY = Math.ceil(HALF_Y) + 3;
    var minTx = Math.max(0, Math.floor(px - spanX)), maxTx = Math.min(mapW - 1, Math.ceil(px + spanX));
    var minTy = Math.max(0, Math.floor(py - spanY)), maxTy = Math.min(mapH - 1, Math.ceil(py + spanY));
    var objs = [];

    for (var ty = minTy; ty <= maxTy; ty++) {
      var row = map && map[ty];
      for (var tx = minTx; tx <= maxTx; tx++) {
        var ch = row ? row[tx] : "G";
        var p = project(tx + 0.5, ty + 0.5, ch === "C" ? 1 : 0);
        if (!p || p.sx < -100 || p.sx > w + 100) continue;
        var tw = p.tw * 1.06, th = p.th * 1.12, windHere = sampleWind(tx, ty, tNow);

        if (ch === "W") {
          ctx.fillStyle = phase === "night" ? (((tx + ty) & 1) ? "#1e3a8a" : "#172554") : (((tx + ty) & 1) ? "#38bdf8" : "#0ea5e9");
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          ctx.fillStyle = "rgba(255,255,255,0.58)";
          ctx.fillRect(p.sx - tw * 0.26 + Math.sin(tNow * 2.8 + tx * 0.8 + ty * 0.6) * 4, p.sy - 1.5, tw * 0.52, 2.2);
          if (((tx * 7 + ty * 13) % 19) === 0) {
            ctx.fillStyle = "rgba(15,23,42,0.34)";
            ctx.beginPath(); ctx.ellipse(p.sx + Math.sin(tNow + tx) * tw * 0.16, p.sy + Math.cos(tNow + ty) * th * 0.12, tw * 0.19, th * 0.09, 0.2, 0, Math.PI * 2); ctx.fill();
            var rip = (tNow * 0.7 + tx) % 1;
            ctx.strokeStyle = "rgba(255,255,255," + (0.45 * (1 - rip)).toFixed(2) + ")"; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.ellipse(p.sx, p.sy, tw * (0.1 + rip * 0.3), th * (0.06 + rip * 0.18), 0, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (ch === "S") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#fde68a" : "#fcd34d";
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          if (ty >= mapH - 4 || ty <= 3) {
            ctx.fillStyle = "rgba(255,255,255," + (0.25 + 0.25 * Math.sin(tNow * 2.4 + tx * 0.7)).toFixed(2) + ")";
            ctx.fillRect(p.sx - tw * 0.45, p.sy + th * 0.24, tw * 0.9, 2.5);
          }
          if (hash2(tx, ty) > 0.92 && (ty <= 3 || ty >= mapH - 4)) objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "tree", sub: "palm", seed: tx + ty, wind: windHere });
        } else if (ch === "P" || ch === "D" || ch === "K") {
          ctx.fillStyle = ch === "P" ? "#e2e8f0" : (ch === "K" ? "#d97706" : "#d6b88d");
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
        } else if (ch === "B" || ch === "R") {
          ctx.fillStyle = "#b45309"; ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
        } else {
          if (ch === "C") { ctx.fillStyle = "#92400e"; ctx.fillRect(p.sx - tw / 2, p.sy + th * 0.25, tw, th * 0.65); }
          ctx.fillStyle = ((tx + ty) & 1) ? gA : gB;
          ctx.fillRect(p.sx - tw / 2, p.sy - th / 2, tw, th);
          ctx.fillStyle = gT;
          ctx.beginPath(); ctx.moveTo(p.sx + windHere * tw * 0.06, p.sy - th * 0.17); ctx.lineTo(p.sx - tw * 0.14, p.sy + th * 0.12); ctx.lineTo(p.sx + tw * 0.14, p.sy + th * 0.12); ctx.closePath(); ctx.fill();
          var hVal = hash2(tx * 1.3, ty * 1.7);
          if (ch === "G" && hVal > 0.905 && Math.abs(tx - 18) > 2) {
            var tKind = season === "spring" && hVal > 0.955 ? "sakura" : (hVal > 0.945 ? "fruit" : (ty < 8 ? "pine" : "leaf"));
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "tree", sub: tKind, seed: tx * 7 + ty, wind: windHere });
          } else if (ch === "G" && hVal < 0.075) {
            var fCols = ["#ef4444", "#facc15", "#f472b6", "#ffffff"];
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "flower", col: fCols[(tx + ty) % 4], seed: tx + ty, wind: windHere });
          }
        }
      }
    }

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
      var fl = flowers[fi], pf = project((fl.x || 14) + 0.5, (fl.y || 16) + 0.5, 0);
      if (pf) objs.push({ z: pf.z, sx: pf.sx, sy: pf.sy, s: pf.s, kind: "flower", col: fl.color || "#f43f5e", seed: fi, wind: sampleWind(fl.x || 14, fl.y || 16, tNow) });
    }
    var residents = (state && state.residents) || [];
    for (var ri = 0; ri < residents.length; ri++) {
      var res = residents[ri], pr = project((res.x || 16) + 0.5, (res.y || 12) + 0.5, 0);
      if (pr) objs.push({ z: pr.z, sx: pr.sx, sy: pr.sy, s: pr.s, kind: "resident", data: res });
    }
    var pHero = project(px, py, 0);
    if (pHero) objs.push({ z: pHero.z + 0.02, sx: pHero.sx, sy: pHero.sy, s: pHero.s, kind: "hero" });

    objs.sort(function (a, b) { return a.z - b.z; });
    var hName = (state && state.heroName) || "主人公";
    for (var oi = 0; oi < objs.length; oi++) {
      var o = objs[oi];
      if (o.kind === "tree") drawTree3D(ctx, o.sx, o.sy, o.s, o.sub, tNow, o.seed, season, o.wind);
      else if (o.kind === "building") drawBuilding3D(ctx, o.sx, o.sy, o.s, o.sub, tNow, phase);
      else if (o.kind === "flower") drawFlower3D(ctx, o.sx, o.sy, o.s, o.col, tNow, o.seed, o.wind);
      else if (o.kind === "resident") drawResident3D(ctx, o.sx, o.sy, o.s, o.data, tNow);
      else if (o.kind === "hero") drawHeroAvatar3D(ctx, o.sx, o.sy, (state && state.dir) || "down", (state && state.walkPhase) || tNow * 6, !!(state && state.dash), hName, state && state.tool);
    }

    var weather = (env && env.weather) || "sunny";
    if (weather === "rain" || weather === "snow") {
      ctx.fillStyle = weather === "rain" ? "rgba(186,230,253,0.72)" : "rgba(255,255,255,0.9)";
      for (var wp = 0; wp < 54; wp++) {
        var wxp = ((wp * 67 + tNow * (weather === "rain" ? 55 : 22) + Math.sin(tNow + wp) * 14) % w + w) % w;
        var wyp = (wp * 43 + tNow * (weather === "rain" ? 280 : 62)) % h;
        if (weather === "rain") ctx.fillRect(wxp, wyp, 1.5, 12);
        else { ctx.beginPath(); ctx.arc(wxp, wyp, 2.5, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    ctx.fillStyle = season === "spring" ? "rgba(249,168,212,0.88)" : (season === "autumn" ? "rgba(249,115,22,0.86)" : (season === "winter" ? "rgba(226,232,240,0.78)" : "rgba(134,239,172,0.72)"));
    for (var lf = 0; lf < 18; lf++) {
      var lx = ((lf * 97 + tNow * (24 + (lf % 4) * 5) + Math.sin(tNow * 2 + lf) * 28) % (w + 40)) - 20;
      var ly = horizonY + ((lf * 61 + tNow * (18 + (lf % 3) * 6)) % Math.max(120, h - horizonY));
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(tNow * 2.2 + lf);
      ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 2.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    if (phase === "night" && (season === "summer" || season === "spring")) {
      for (var ff = 0; ff < 12; ff++) {
        var fx0 = (hash2(ff, 3.1) * w + Math.sin(tNow * 0.9 + ff * 2) * 32 + w) % w;
        var fy0 = horizonY + 30 + (hash2(ff, 8.7) * Math.max(80, h - horizonY - 60)) + Math.cos(tNow * 1.1 + ff) * 18;
        var glow = 0.25 + 0.75 * Math.abs(Math.sin(tNow * 2.2 + ff * 1.7));
        ctx.fillStyle = "rgba(190,242,100," + (glow * 0.32).toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(fx0, fy0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(254,240,138," + glow.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(fx0, fy0, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (phase !== "night" && season !== "winter") {
      for (var bt = 0; bt < 5; bt++) {
        var btx = ((bt * 210 + tNow * 18 + Math.sin(tNow * 1.6 + bt * 2) * 38) % (w + 60)) - 30;
        var bty = horizonY + 55 + ((bt * 93) % Math.max(100, h - horizonY - 90)) + Math.sin(tNow * 4.5 + bt) * 12;
        var wing = Math.max(1.5, Math.abs(Math.sin(tNow * 12 + bt)) * 5);
        ctx.fillStyle = bt % 2 === 0 ? "#fde047" : "#f472b6";
        ctx.beginPath(); ctx.ellipse(btx - 3, bty, wing, 3.2, -0.3, 0, Math.PI * 2); ctx.ellipse(btx + 3, bty, wing, 3.2, 0.3, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (sky.tint && sky.tint !== "rgba(255,255,255,0)") { ctx.fillStyle = sky.tint; ctx.fillRect(0, 0, w, h); }
    return true;
  }

  SL.V18Island3D = { _ver: 5, renderPro3D: renderPro3D, drawHeroAvatar3D: drawHeroAvatar3D };
})();
