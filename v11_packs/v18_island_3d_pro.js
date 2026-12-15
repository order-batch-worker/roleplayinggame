/* Star Lineage Edu - Hoshizora Island EX All-Curved 3D & 2D Renderer v7 (Cozy Close-Up, Calm Sway, 4-Dir Hero) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});

  var SKY_THEMES = {
    morning: { top: "#38bdf8", mid: "#7dd3fc", bot: "#fef3c7", cloud: "#ffffff", sun: "#fde047", grassA: "#52d985", grassB: "#4cd07e", grassTri: "#86efac", tint: "rgba(254,243,199,0.06)" },
    day:     { top: "#2563eb", mid: "#60a5fa", bot: "#bae6fd", cloud: "#ffffff", sun: "#fef08a", grassA: "#52d985", grassB: "#4cd07e", grassTri: "#86efac", tint: "rgba(255,255,255,0)" },
    evening: { top: "#4c1d95", mid: "#ea580c", bot: "#fde68a", cloud: "#fed7aa", sun: "#fb923c", grassA: "#6da822", grassB: "#659d1f", grassTri: "#a3e635", tint: "rgba(249,115,22,0.12)" },
    night:   { top: "#020617", mid: "#1e1b4b", bot: "#312e81", cloud: "#475569", sun: "#fef9c3", grassA: "#1c6f3b", grassB: "#186535", grassTri: "#34d399", tint: "rgba(15,23,42,0.20)" }
  };

  // 強い市松チカチカを排した穏やかな自然トーン（2色差を最小限に）
  var SEASON_GRASS = {
    spring: { a: "#57de8a", b: "#50d582", tri: "#86efac" },
    summer: { a: "#39c96d", b: "#34bf66", tri: "#6ee7b7" },
    autumn: { a: "#e3b52a", b: "#d9ab24", tri: "#fde047" },
    winter: { a: "#e2e8f0", b: "#dbe4ef", tri: "#ffffff" }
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

  // 呼び出し元の tNow (Date.now()*0.003) を穏やかな実時間そよ風へ正規化
  function calmTime(tNow) {
    return (typeof tNow === "number" ? tNow : (Date.now() * 0.003)) * 0.30;
  }

  function sampleWind(tx, ty, sec) {
    var gust = 0.65 + 0.35 * Math.sin(sec * 0.32);
    var wave = Math.sin(sec * 0.95 + tx * 0.35 + ty * 0.20) + 0.25 * Math.sin(sec * 1.6 + tx * 0.6 - ty * 0.35);
    return wave * gust * 0.55;
  }

  function traceSmoothRect(ctx, x, y, w, h, rTL, rTR, rBR, rBL) {
    var maxR = Math.min(w, h) * 0.5;
    var tl = Math.min(maxR, Math.max(0, rTL || 0));
    var tr = Math.min(maxR, Math.max(0, rTR || 0));
    var br = Math.min(maxR, Math.max(0, rBR || 0));
    var bl = Math.min(maxR, Math.max(0, rBL || 0));
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function drawWaveCurve(ctx, x, y, len, amp) {
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.quadraticCurveTo(x - len * 0.25, y - amp, x, y);
    ctx.quadraticCurveTo(x + len * 0.25, y + amp, x + len * 0.5, y);
    ctx.stroke();
  }

  function tileAt(map, w, h, tx, ty) {
    if (!map || ty < 0 || ty >= h || tx < 0 || tx >= w) return "W";
    var row = map[ty];
    return (row && row[tx]) ? row[tx] : "W";
  }

  function fillOrganicTile(ctx, cx, cy, tw, th, sameT, sameR, sameB, sameL, pad) {
    var p = pad || 0.08;
    var w = tw * (1 + p), h = th * (1 + p);
    var r = Math.min(w, h) * 0.44;
    var tl = (!sameT && !sameL) ? r : 0;
    var tr = (!sameT && !sameR) ? r : 0;
    var br = (!sameB && !sameR) ? r : 0;
    var bl = (!sameB && !sameL) ? r : 0;
    traceSmoothRect(ctx, cx - w * 0.5, cy - h * 0.5, w, h, tl, tr, br, bl);
    ctx.fill();
  }

  function drawTree3D(ctx, cx, cy, s, kind, sec, seed, season, wind) {
    var wv = (typeof wind === "number") ? wind : Math.sin(sec * 0.85 + seed * 3.1) * 0.55;
    var sway = wv * s * 0.042;
    var flutter = Math.sin(sec * 1.45 + seed * 4.3) * s * 0.010;

    ctx.fillStyle = "rgba(15, 23, 42, 0.20)";
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.06 + sway * 0.25, cy + s * 0.06, s * 0.62, s * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === "palm") {
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = Math.max(4, s * 0.20);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + s * 0.14 + sway * 0.4, cy - s * 0.72, cx + sway * 0.9, cy - s * 1.38);
      ctx.stroke();
      var tx = cx + sway * 0.9, ty = cy - s * 1.38;
      for (var i = 0; i < 6; i++) {
        var leafSway = Math.sin(sec * 1.1 + seed + i * 1.1) * 0.06;
        var ang = -Math.PI * 0.95 + i * 0.38 + leafSway;
        var ex = tx + Math.cos(ang) * s * 0.86, ey = ty + Math.sin(ang) * s * 0.42 + s * 0.18;
        ctx.fillStyle = (i % 2 === 0) ? "#16a34a" : "#22c55e";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo((tx + ex) * 0.5, ty - s * 0.22, ex, ey);
        ctx.quadraticCurveTo((tx + ex) * 0.5, ty + s * 0.06, tx, ty);
        ctx.fill();
      }
      return;
    }

    var trunkW = s * 0.34, trunkH = s * 0.64;
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.52, cy + s * 0.02);
    ctx.quadraticCurveTo(cx - trunkW * 0.34, cy - trunkH * 0.45, cx - trunkW * 0.38 + sway * 0.24, cy - trunkH);
    ctx.quadraticCurveTo(cx + sway * 0.24, cy - trunkH - s * 0.08, cx + trunkW * 0.38 + sway * 0.24, cy - trunkH);
    ctx.quadraticCurveTo(cx + trunkW * 0.34, cy - trunkH * 0.45, cx + trunkW * 0.52, cy + s * 0.02);
    ctx.quadraticCurveTo(cx, cy + s * 0.09, cx - trunkW * 0.52, cy + s * 0.02);
    ctx.fill();

    if (kind === "pine") {
      var cBase = season === "winter" ? "#94a3b8" : "#15803d";
      var cTop  = season === "winter" ? "#e2e8f0" : "#22c55e";
      for (var lv = 0; lv < 3; lv++) {
        var yBase = cy - s * (0.44 + lv * 0.36);
        var rad = s * (0.74 - lv * 0.16);
        var lvSway = sway * (0.4 + lv * 0.3) + Math.sin(sec * 1.2 + seed + lv) * s * 0.008;
        ctx.fillStyle = lv === 2 ? cTop : cBase;
        ctx.beginPath();
        ctx.moveTo(cx + lvSway, yBase - s * 0.56);
        ctx.quadraticCurveTo(cx - rad * 0.65 + lvSway * 0.6, yBase - s * 0.26, cx - rad + lvSway * 0.3, yBase);
        ctx.quadraticCurveTo(cx - rad * 0.4, yBase + s * 0.14, cx + lvSway * 0.2, yBase + s * 0.06);
        ctx.quadraticCurveTo(cx + rad * 0.4, yBase + s * 0.14, cx + rad + lvSway * 0.3, yBase);
        ctx.quadraticCurveTo(cx + rad * 0.65 + lvSway * 0.6, yBase - s * 0.26, cx + lvSway, yBase - s * 0.56);
        ctx.closePath(); ctx.fill();
      }
      return;
    }

    var topY = cy - s * 0.96;
    var cDark  = kind === "sakura" ? "#db2777" : (season === "autumn" ? "#c2410c" : (season === "winter" ? "#94a3b8" : "#15803d"));
    var cMid   = kind === "sakura" ? "#f472b6" : (season === "autumn" ? "#ea580c" : (season === "winter" ? "#cbd5e1" : "#22c55e"));
    var cLight = kind === "sakura" ? "#fbcfe8" : (season === "autumn" ? "#f59e0b" : (season === "winter" ? "#f8fafc" : "#4ade80"));
    var puffs = [
      { ox: -0.44, oy:  0.08, r: 0.45, c: cDark,  mul: 0.72, ph: 0.0 },
      { ox:  0.44, oy:  0.08, r: 0.45, c: cDark,  mul: 0.72, ph: 1.5 },
      { ox:  0.00, oy:  0.14, r: 0.50, c: cDark,  mul: 0.62, ph: 0.8 },
      { ox: -0.28, oy: -0.18, r: 0.46, c: cMid,   mul: 0.92, ph: 2.2 },
      { ox:  0.28, oy: -0.18, r: 0.46, c: cMid,   mul: 0.92, ph: 3.1 },
      { ox:  0.00, oy: -0.34, r: 0.47, c: cLight, mul: 1.05, ph: 4.0 }
    ];
    for (var p = 0; p < puffs.length; p++) {
      var pf = puffs[p];
      var px = cx + pf.ox * s + sway * pf.mul + Math.sin(sec * 1.15 + seed * 2.1 + pf.ph) * s * 0.012;
      var py = topY + pf.oy * s + Math.cos(sec * 0.95 + seed + pf.ph) * s * 0.006;
      var pr = pf.r * s * (1 + Math.sin(sec * 0.9 + seed + pf.ph) * 0.012);
      ctx.fillStyle = pf.c;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === "fruit") {
      var fCol = (seed % 3 === 0) ? "#f97316" : ((seed % 3 === 1) ? "#f43f5e" : "#facc15");
      var fruits = [{ ox: -0.3, oy: -0.05 }, { ox: 0.25, oy: 0.05 }, { ox: 0.02, oy: -0.32 }];
      for (var f = 0; f < fruits.length; f++) {
        var fx = cx + fruits[f].ox * s + sway * 0.9 + flutter * 0.5;
        var fy = topY + fruits[f].oy * s + Math.sin(sec * 1.1 + seed + f) * s * 0.008;
        ctx.fillStyle = fCol; ctx.beginPath(); ctx.arc(fx, fy, s * 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.beginPath(); ctx.arc(fx - s * 0.03, fy - s * 0.03, s * 0.04, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawBuilding3D(ctx, cx, cy, s, zoneId, sec, phase) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.14, s * 1.25, s * 0.40, 0, 0, Math.PI * 2); ctx.fill();
    var isNight = (phase === "night" || phase === "evening");
    var winCol = isNight ? "#fef08a" : "#38bdf8";

    if (zoneId === "camp") {
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.92, cy + s * 0.06);
      ctx.quadraticCurveTo(cx - s * 0.45, cy - s * 1.02, cx, cy - s * 1.06);
      ctx.quadraticCurveTo(cx + s * 0.45, cy - s * 1.02, cx + s * 0.92, cy + s * 0.06);
      ctx.quadraticCurveTo(cx, cy + s * 0.16, cx - s * 0.92, cy + s * 0.06);
      ctx.fill();
      ctx.fillStyle = "#7c2d12";
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.28, cy + s * 0.08);
      ctx.quadraticCurveTo(cx, cy - s * 0.62, cx + s * 0.28, cy + s * 0.08);
      ctx.fill();
      var fx = cx + s * 1.12, fy = cy + s * 0.06, flk = Math.sin(sec * 3.2) * s * 0.025;
      ctx.fillStyle = "#78350f"; ctx.beginPath(); ctx.ellipse(fx, fy + s * 0.06, s * 0.22, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.ellipse(fx, fy - s * 0.06, s * 0.14 + flk, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.ellipse(fx, fy - s * 0.02, s * 0.08, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      return;
    }

    if (zoneId === "shop") {
      ctx.fillStyle = "#fef3c7";
      traceSmoothRect(ctx, cx - s * 0.92, cy - s * 0.72, s * 1.84, s * 0.80, s * 0.16, s * 0.16, s * 0.14, s * 0.14); ctx.fill();
      ctx.fillStyle = "#92400e";
      traceSmoothRect(ctx, cx - s * 0.98, cy - s * 0.24, s * 1.96, s * 0.30, s * 0.12, s * 0.12, s * 0.14, s * 0.14); ctx.fill();
      for (var st = 0; st < 6; st++) {
        var aw = s * 0.34, ax = cx - s * 1.02 + st * aw, waveA = Math.sin(sec * 1.1 + st) * s * 0.008;
        ctx.fillStyle = (st % 2 === 0) ? "#ef4444" : "#ffffff";
        traceSmoothRect(ctx, ax, cy - s * 1.06 + waveA, aw, s * 0.38, s * 0.12, s * 0.12, s * 0.16, s * 0.16); ctx.fill();
      }
      return;
    }

    var bw = s * 1.92, bh = s * 0.98;
    var wallCol = zoneId === "museum" ? "#f1f5f9" : (zoneId === "home" ? "#fef3c7" : "#fef9c3");
    var roofCol = zoneId === "museum" ? "#334155" : (zoneId === "home" ? "#f43f5e" : "#4f46e5");

    if (zoneId === "home") {
      var chx = cx + bw * 0.28, chy = cy - bh - s * 0.62;
      ctx.fillStyle = "#b91c1c";
      traceSmoothRect(ctx, chx - s * 0.13, chy, s * 0.26, s * 0.45, s * 0.08, s * 0.08, 0, 0); ctx.fill();
      for (var sm = 0; sm < 2; sm++) {
        var sp = (sec * 0.28 + sm * 0.5) % 1;
        ctx.fillStyle = "rgba(255,255,255," + ((1 - sp) * 0.5).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(chx + Math.sin(sec * 0.9 + sm * 2) * s * 0.10 + sp * s * 0.16, chy - sp * s * 0.72, s * (0.08 + sp * 0.12), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = wallCol;
    traceSmoothRect(ctx, cx - bw * 0.5, cy - bh, bw, bh, s * 0.18, s * 0.18, s * 0.16, s * 0.16); ctx.fill();
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.60, cy - bh + s * 0.10);
    ctx.quadraticCurveTo(cx - bw * 0.44, cy - bh - s * 0.74, cx, cy - bh - s * 0.80);
    ctx.quadraticCurveTo(cx + bw * 0.44, cy - bh - s * 0.74, cx + bw * 0.60, cy - bh + s * 0.10);
    ctx.quadraticCurveTo(cx, cy - bh + s * 0.24, cx - bw * 0.60, cy - bh + s * 0.10);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#78350f";
    traceSmoothRect(ctx, cx - s * 0.24, cy - s * 0.56, s * 0.48, s * 0.56, s * 0.24, s * 0.24, s * 0.06, s * 0.06); ctx.fill();
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(cx + s * 0.12, cy - s * 0.26, s * 0.05, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = winCol;
    ctx.beginPath(); ctx.arc(cx - bw * 0.30, cy - bh * 0.46, s * 0.17, 0, Math.PI * 2); ctx.arc(cx + bw * 0.30, cy - bh * 0.46, s * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.2, s * 0.05);
    ctx.beginPath(); ctx.arc(cx - bw * 0.30, cy - bh * 0.46, s * 0.17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + bw * 0.30, cy - bh * 0.46, s * 0.17, 0, Math.PI * 2); ctx.stroke();

    if (zoneId === "plaza") {
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(cx, cy - bh - s * 0.22, s * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1e293b"; ctx.lineWidth = Math.max(1.2, s * 0.05); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx, cy - bh - s * 0.22); ctx.lineTo(cx, cy - bh - s * 0.36);
      ctx.moveTo(cx, cy - bh - s * 0.22); ctx.lineTo(cx + Math.cos(sec * 0.12) * s * 0.12, cy - bh - s * 0.22 + Math.sin(sec * 0.12) * s * 0.12); ctx.stroke();
    }
  }

  function drawFlower3D(ctx, cx, cy, s, col, sec, seed, wind) {
    var sw = ((typeof wind === "number" ? wind : Math.sin(sec * 0.9 + seed) * 0.5) * s * 0.045);
    ctx.strokeStyle = "#15803d"; ctx.lineWidth = Math.max(1.4, s * 0.07); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + sw * 0.5, cy - s * 0.16, cx + sw, cy - s * 0.30); ctx.stroke();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.ellipse(cx - s * 0.09, cy - s * 0.12, s * 0.10, s * 0.05, -0.45, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.09, cy - s * 0.12, s * 0.10, s * 0.05, 0.45, 0, Math.PI * 2); ctx.fill();
    var fx = cx + sw, fy = cy - s * 0.33;
    ctx.fillStyle = col || "#f43f5e";
    for (var p = 0; p < 5; p++) {
      var a = (p / 5) * Math.PI * 2 + Math.sin(sec * 0.7 + seed) * 0.06;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * s * 0.09, fy + Math.sin(a) * s * 0.09, s * 0.075, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(fx, fy, s * 0.065, 0, Math.PI * 2); ctx.fill();
  }

  // 上下左右4方向対応・近接ズームスケール連動の主人公アバター
  function drawHeroAvatar3D(ctx, cx, cy, dir, walkPhase, isDashing, heroName, toolId, scaleMul) {
    var sc = Math.max(0.85, Math.min(1.65, scaleMul || 1.18));
    var isMoving = (typeof walkPhase === "number" && Math.abs(walkPhase) > 0.001);
    var bob = isMoving ? Math.abs(Math.sin(walkPhase)) * (isDashing ? 4.2 : 2.2) : 0;
    var leg = isMoving ? Math.sin(walkPhase) * (isDashing ? 5.2 : 3.2) : 0;
    var faceDir = (dir === "up" || dir === "left" || dir === "right") ? dir : "down";
    var sideSign = faceDir === "left" ? -1 : (faceDir === "right" ? 1 : 0);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);

    // 接地影
    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.beginPath(); ctx.ellipse(0, 4, 14, 6, 0, 0, Math.PI * 2); ctx.fill();

    // 足（横向きは前後ステップ、前後向きは左右ステップ）
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    if (sideSign !== 0) {
      ctx.ellipse(-leg * 0.9, -2, 4.8, 5.4, 0, 0, Math.PI * 2);
      ctx.ellipse(leg * 0.9, -2, 4.8, 5.4, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(-5, -2 + leg * 0.45, 4.6, 5.4, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -2 - leg * 0.45, 4.6, 5.4, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // 胴体
    ctx.fillStyle = "#0ea5e9";
    var bodyW = sideSign !== 0 ? 16 : 20;
    traceSmoothRect(ctx, -bodyW * 0.5, -23 - bob, bodyW, 18, 8, 8, 7, 7); ctx.fill();

    // 後ろ向き時は星リュック、正面時は星ベルト、横向き時は腕スイング
    if (faceDir === "up") {
      ctx.fillStyle = "#b45309";
      traceSmoothRect(ctx, -7, -21 - bob, 14, 13, 5, 5, 5, 5); ctx.fill();
      ctx.fillStyle = "#facc15";
      traceSmoothRect(ctx, -4, -18 - bob, 8, 3.2, 1.5, 1.5, 1.5, 1.5); ctx.fill();
    } else if (sideSign !== 0) {
      ctx.fillStyle = "#b45309";
      traceSmoothRect(ctx, -sideSign * 9.5 - 3, -21 - bob, 6, 12, 3, 3, 3, 3); ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(sideSign * 2 + leg * 0.7, -14 - bob, 3.8, 6.2, sideSign * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#facc15";
      traceSmoothRect(ctx, -6, -17 - bob, 12, 4.2, 2.1, 2.1, 2.1, 2.1); ctx.fill();
    }

    // 頭部
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(0, -33 - bob, 12.6, 0, Math.PI * 2); ctx.fill();

    // 髪（後ろ向き・横向きで立体感）
    if (faceDir === "up") {
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(0, -32 - bob, 12.2, 0, Math.PI); ctx.fill();
    } else if (sideSign !== 0) {
      ctx.fillStyle = "#78350f";
      ctx.beginPath(); ctx.arc(-sideSign * 4, -33 - bob, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(sideSign * 2.2, -32.5 - bob, 10.6, 0, Math.PI * 2); ctx.fill();
    }

    // 帽子＋つば（向きに応じてつばが伸びる）
    ctx.fillStyle = "#2563eb";
    ctx.beginPath(); ctx.arc(0, -37 - bob, 12.8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#38bdf8";
    if (sideSign !== 0) {
      ctx.beginPath(); ctx.ellipse(sideSign * 5.5, -36.8 - bob, 12.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, -37 - bob, 14.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 顔（正面／横向き／後ろ向きで切替）
    if (faceDir === "down") {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-4.2, -32 - bob, 1.8, 0, Math.PI * 2);
      ctx.arc(4.2, -32 - bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251,113,133,0.75)";
      ctx.beginPath();
      ctx.arc(-7.4, -29.5 - bob, 2.0, 0, Math.PI * 2);
      ctx.arc(7.4, -29.5 - bob, 2.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (sideSign !== 0) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(sideSign * 6.4, -32 - bob, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251,113,133,0.78)";
      ctx.beginPath();
      ctx.arc(sideSign * 4.2, -29.2 - bob, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 道具アイコン（向きに合わせて左右配置）
    var toolEmoji = { rod: "🎣", net: "🦋", shovel: "⛏️", water: "🚿", dive: "🤿", terra: "👷" }[toolId] || "";
    if (toolEmoji) {
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      var txOff = sideSign === -1 ? -15 : 15;
      ctx.fillText(toolEmoji, txOff, -15 - bob);
    }

    // 名前プレート
    if (heroName) {
      ctx.font = "bold 10.5px system-ui,sans-serif"; ctx.textAlign = "center";
      var tw = ctx.measureText(heroName).width + 14;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      traceSmoothRect(ctx, -tw * 0.5, -60 - bob, tw, 16, 8, 8, 8, 8); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.fillText(heroName, 0, -48.5 - bob);
    }
    ctx.restore();
  }

  function drawResident3D(ctx, cx, cy, s, r, sec) {
    var seed = (r && r.name ? r.name.charCodeAt(0) : 1);
    var hop = Math.abs(Math.sin(sec * 1.1 + seed)) * Math.max(1.5, s * 0.05);
    ctx.fillStyle = "rgba(15,23,42,0.22)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 3, s * 0.34, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = (r && r.shirt) || "#f472b6";
    traceSmoothRect(ctx, cx - s * 0.25, cy - s * 0.56 - hop, s * 0.5, s * 0.44, s * 0.2, s * 0.2, s * 0.16, s * 0.16); ctx.fill();
    var hy = cy - s * 0.78 - hop;
    ctx.fillStyle = (r && r.ear) || "#a855f7";
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.22, hy - s * 0.2, s * 0.1, s * 0.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.22, hy - s * 0.2, s * 0.1, s * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = (r && r.fur) || "#fde68a";
    ctx.beginPath(); ctx.arc(cx, hy, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(cx - s * 0.1, hy - s * 0.02, Math.max(1.5, s * 0.045), 0, Math.PI * 2);
    ctx.arc(cx + s * 0.1, hy - s * 0.02, Math.max(1.5, s * 0.045), 0, Math.PI * 2); ctx.fill();
    if (r && r.name) {
      ctx.font = "bold 10px system-ui,sans-serif"; ctx.textAlign = "center";
      var nw = ctx.measureText(r.name).width + 10;
      ctx.fillStyle = "rgba(15,23,42,0.72)";
      traceSmoothRect(ctx, cx - nw * 0.5, hy - s * 0.62, nw, 14, 7, 7, 7, 7); ctx.fill();
      ctx.fillStyle = "#f8fafc"; ctx.fillText(r.name, cx, hy - s * 0.44);
    }
  }

  function renderPro3D(ctx, w, h, env, pal, tNow, state) {
    if (!ctx || w <= 0 || h <= 0) return false;
    var sec = calmTime(tNow);
    var phase = getTimePhase(env), season = (env && env.season) || "spring";
    var sky = SKY_THEMES[phase] || SKY_THEMES.day;
    var sGrass = SEASON_GRASS[season] || SEASON_GRASS.spring;
    var gA = phase === "night" ? sky.grassA : sGrass.a;
    var gB = phase === "night" ? sky.grassB : sGrass.b;
    var gT = phase === "night" ? sky.grassTri : sGrass.tri;

    // 近接箱庭アングル：空は上部にスッキリ収め、島フィールドを大きく立体表示
    var horizonY = Math.round(h * 0.17);
    var skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, sky.top); skyGrad.addColorStop(0.65, sky.mid); skyGrad.addColorStop(1, sky.bot);
    ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, w, horizonY + 14);

    if (phase === "night") {
      for (var st = 0; st < 28; st++) {
        var sx = (st * 97 + 19) % w, sy = (st * 31 + 7) % Math.max(24, horizonY - 10);
        var twk = 0.45 + 0.55 * Math.sin(sec * 1.4 + st);
        ctx.fillStyle = "rgba(255,255,240," + twk.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(sx, sy, (st % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2); ctx.fill();
      }
      var mCycle = (sec * 0.18) % 5.5;
      if (mCycle < 0.7) {
        var mp = mCycle / 0.7, mx0 = w * 0.78 - mp * w * 0.34, my0 = horizonY * 0.14 + mp * horizonY * 0.56;
        ctx.strokeStyle = "rgba(254,240,138," + (1 - mp).toFixed(2) + ")"; ctx.lineWidth = 2.0; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(mx0, my0); ctx.quadraticCurveTo(mx0 + 18, my0 - 9, mx0 + 36, my0 - 16); ctx.stroke();
      }
    }

    var sunX = w * 0.85, sunY = Math.max(20, horizonY * 0.45);
    ctx.fillStyle = phase === "night" ? "rgba(254,249,195,0.14)" : "rgba(253,224,71,0.20)";
    ctx.beginPath(); ctx.arc(sunX, sunY, 32 + Math.sin(sec * 0.8) * 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sky.sun; ctx.beginPath(); ctx.arc(sunX, sunY, 18, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = sky.cloud;
    var cloudCount = Math.max(3, Math.round(w / 320));
    for (var c = 0; c < cloudCount; c++) {
      var cxCloud = ((c * 290 + sec * (7 + (c % 3) * 2)) % (w + 180)) - 90, cyCloud = horizonY * (0.34 + (c % 2) * 0.24);
      ctx.beginPath();
      ctx.arc(cxCloud, cyCloud, 15, 0, Math.PI * 2);
      ctx.arc(cxCloud + 17, cyCloud - 5, 19, 0, Math.PI * 2);
      ctx.arc(cxCloud + 35, cyCloud, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    if (phase !== "night") {
      ctx.strokeStyle = "rgba(15,23,42,0.42)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      for (var bd = 0; bd < 2; bd++) {
        var bx = ((sec * 16 + bd * 260) % (w + 120)) - 60, by = horizonY * (0.44 + bd * 0.16) + Math.sin(sec * 1.4 + bd) * 4;
        var flap = Math.sin(sec * 4.2 + bd * 2) * 3;
        ctx.beginPath(); ctx.moveTo(bx - 6, by + flap); ctx.quadraticCurveTo(bx - 2.5, by - 3.5, bx, by); ctx.quadraticCurveTo(bx + 2.5, by - 3.5, bx + 6, by + flap); ctx.stroke();
      }
    }

    // 緩やかな丸い水平線（海ベース）
    var seaGrad = ctx.createLinearGradient(0, horizonY - 10, 0, h);
    if (phase === "night") { seaGrad.addColorStop(0, "#1e3a8a"); seaGrad.addColorStop(1, "#0f172a"); }
    else if (phase === "evening") { seaGrad.addColorStop(0, "#2563eb"); seaGrad.addColorStop(1, "#1e3a8a"); }
    else { seaGrad.addColorStop(0, "#38bdf8"); seaGrad.addColorStop(1, "#0284c7"); }
    ctx.fillStyle = seaGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 10);
    ctx.quadraticCurveTo(w * 0.5, horizonY - 12, w, horizonY + 10);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    // 36x24マップは維持したまま、箱庭スローライフ並みにグッと近接アップ！
    var map = state && state.map;
    var mapW = (state && state.mapW) || 36, mapH = (state && state.mapH) || 24;
    var px = (state && typeof state.px === "number") ? state.px : 17.5;
    var py = (state && typeof state.py === "number") ? state.py : 12.5;
    var yaw = (state && typeof state.camYaw === "number") ? state.camYaw : 0;
    var cosY = Math.cos(-yaw), sinY = Math.sin(-yaw);
    var aspect = w / Math.max(1, h);
    var HALF_Y = 3.7;
    var HALF_X = Math.max(4.6, Math.min(7.8, HALF_Y * aspect * 0.85));
    var topY = horizonY, botY = h * 0.99;

    function project(wx, wy, elev) {
      var dx = wx - px, dy = wy - py, rx = dx * cosY - dy * sinY, ry = dx * sinY + dy * cosY;
      var t = (ry + HALF_Y) / (HALF_Y * 2);
      if (t < -0.22 || t > 1.32) return null;
      var persp = 0.68 + t * 0.58;
      var tileW = (w * 1.02 / (HALF_X * 2 + 1)) * persp;
      var tileH = ((botY - topY) / (HALF_Y * 2 + 1)) * (0.72 + t * 0.50);
      var curveDrop = Math.pow(Math.max(0, 1 - t), 2.15) * h * 0.085;
      var sy = topY + Math.pow(Math.max(0, t), 1.10) * (botY - topY) + curveDrop - (elev || 0) * tileH * 0.52;
      return { sx: w * 0.5 + rx * tileW, sy: sy, tw: tileW, th: tileH, s: (tileW + tileH) * 0.5, z: ry, t: t };
    }

    var spanX = Math.ceil(HALF_X) + 3, spanY = Math.ceil(HALF_Y) + 3;
    var minTx = Math.max(0, Math.floor(px - spanX)), maxTx = Math.min(mapW - 1, Math.ceil(px + spanX));
    var minTy = Math.max(0, Math.floor(py - spanY)), maxTy = Math.min(mapH - 1, Math.ceil(py + spanY));
    var objs = [];

    for (var ty = minTy; ty <= maxTy; ty++) {
      for (var tx = minTx; tx <= maxTx; tx++) {
        var ch = tileAt(map, mapW, mapH, tx, ty);
        var p = project(tx + 0.5, ty + 0.5, ch === "C" ? 1 : 0);
        if (!p || p.sx < -140 || p.sx > w + 140) continue;
        var tw = p.tw, th = p.th, windHere = sampleWind(tx, ty, sec);
        var nT = tileAt(map, mapW, mapH, tx, ty - 1), nB = tileAt(map, mapW, mapH, tx, ty + 1);
        var nL = tileAt(map, mapW, mapH, tx - 1, ty), nR = tileAt(map, mapW, mapH, tx + 1, ty);
        var hVal = hash2(tx * 1.3, ty * 1.7);

        if (ch === "W") {
          if (((tx + ty) & 1) === 0) {
            ctx.strokeStyle = "rgba(255,255,255,0.38)"; ctx.lineWidth = Math.max(1.2, tw * 0.028); ctx.lineCap = "round";
            drawWaveCurve(ctx, p.sx + Math.sin(sec * 1.0 + tx * 0.6 + ty * 0.5) * 3, p.sy, tw * 0.44, th * 0.09);
          }
          if (((tx * 7 + ty * 13) % 23) === 0) {
            ctx.fillStyle = "rgba(15,23,42,0.24)";
            ctx.beginPath(); ctx.ellipse(p.sx + Math.sin(sec * 0.6 + tx) * tw * 0.14, p.sy + Math.cos(sec * 0.5 + ty) * th * 0.10, tw * 0.16, th * 0.08, 0.25, 0, Math.PI * 2); ctx.fill();
          }
        } else if (ch === "S") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#fde68a" : "#fae07e";
          fillOrganicTile(ctx, p.sx, p.sy, tw, th, nT !== "W", nR !== "W", nB !== "W", nL !== "W", 0.14);
          if (nT === "W" || nB === "W" || nL === "W" || nR === "W") {
            ctx.strokeStyle = "rgba(255,255,255," + (0.30 + 0.18 * Math.sin(sec * 1.2 + tx * 0.6)).toFixed(2) + ")";
            ctx.lineWidth = 1.8; ctx.lineCap = "round";
            drawWaveCurve(ctx, p.sx, p.sy + th * 0.22, tw * 0.68, th * 0.06);
          }
          if (hash2(tx, ty) > 0.93 && (ty <= 3 || ty >= mapH - 4)) objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s, kind: "tree", sub: "palm", seed: tx + ty, wind: windHere });
        } else if (ch === "P" || ch === "D" || ch === "K") {
          ctx.fillStyle = gA;
          fillOrganicTile(ctx, p.sx, p.sy, tw, th, true, true, true, true, 0.12);
          ctx.fillStyle = ch === "P" ? "#e2e8f0" : (ch === "K" ? "#d97706" : "#d6b88d");
          fillOrganicTile(ctx, p.sx, p.sy, tw * 0.94, th * 0.94, nT === ch, nR === ch, nB === ch, nL === ch, 0.08);
          if (ch === "P") {
            ctx.fillStyle = "rgba(255,255,255,0.40)";
            ctx.beginPath(); ctx.ellipse(p.sx - tw * 0.14, p.sy - th * 0.08, tw * 0.15, th * 0.10, 0, 0, Math.PI * 2); ctx.fill();
          }
        } else if (ch === "B" || ch === "R") {
          ctx.fillStyle = "#b45309";
          traceSmoothRect(ctx, p.sx - tw * 0.54, p.sy - th * 0.52, tw * 1.08, th * 1.04, tw * 0.18, tw * 0.18, tw * 0.18, tw * 0.18); ctx.fill();
          ctx.strokeStyle = "rgba(254,243,199,0.38)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
          drawWaveCurve(ctx, p.sx, p.sy - th * 0.12, tw * 0.74, th * 0.05);
          drawWaveCurve(ctx, p.sx, p.sy + th * 0.16, tw * 0.74, th * 0.05);
        } else {
          if (ch === "C") {
            ctx.fillStyle = "#92400e";
            traceSmoothRect(ctx, p.sx - tw * 0.56, p.sy + th * 0.08, tw * 1.12, th * 0.82, 0, 0, tw * 0.3, tw * 0.3); ctx.fill();
          }
          var sameLand = function (t) { return t !== "W" && t !== "S"; };
          ctx.fillStyle = ((tx + ty) & 1) ? gA : gB;
          fillOrganicTile(ctx, p.sx, p.sy, tw, th, sameLand(nT), sameLand(nR), sameLand(nB), sameLand(nL), 0.16);
          // 視覚ノイズを防ぐため草穂は約20%のタイルにのみ控えめに配置
          if (hVal > 0.72 && hVal <= 0.91) {
            ctx.strokeStyle = gT; ctx.lineWidth = Math.max(1.2, tw * 0.032); ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p.sx - tw * 0.05, p.sy + th * 0.08);
            ctx.quadraticCurveTo(p.sx - tw * 0.08 + windHere * tw * 0.04, p.sy - th * 0.03, p.sx - tw * 0.10 + windHere * tw * 0.05, p.sy - th * 0.10);
            ctx.moveTo(p.sx + tw * 0.05, p.sy + th * 0.08);
            ctx.quadraticCurveTo(p.sx + tw * 0.08 + windHere * tw * 0.04, p.sy - th * 0.02, p.sx + tw * 0.10 + windHere * tw * 0.05, p.sy - th * 0.08);
            ctx.stroke();
          }
          if (ch === "G" && hVal > 0.922 && Math.abs(tx - 18) > 2) {
            var tKind = season === "spring" && hVal > 0.962 ? "sakura" : (hVal > 0.952 ? "fruit" : (ty < 8 ? "pine" : "leaf"));
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s * 0.86, kind: "tree", sub: tKind, seed: tx * 7 + ty, wind: windHere });
          } else if (ch === "G" && hVal < 0.052) {
            var fCols = ["#ef4444", "#facc15", "#f472b6", "#ffffff"];
            objs.push({ z: p.z, sx: p.sx, sy: p.sy, s: p.s * 0.82, kind: "flower", col: fCols[(tx + ty) % 4], seed: tx + ty, wind: windHere });
          }
        }
      }
    }

    var zones = (state && state.zones) || [];
    for (var zi = 0; zi < zones.length; zi++) {
      var zn = zones[zi];
      if (zn.id === "plaza" || zn.id === "home" || zn.id === "museum" || zn.id === "shop" || zn.id === "camp") {
        var pz = project(zn.x + 0.5, zn.y - 0.8, 0);
        if (pz) objs.push({ z: pz.z, sx: pz.sx, sy: pz.sy, s: pz.s * 0.92, kind: "building", sub: zn.id });
      }
    }
    var flowers = (state && state.flowers) || [];
    for (var fi = 0; fi < flowers.length; fi++) {
      var fl = flowers[fi], pf = project((fl.x || 14) + 0.5, (fl.y || 16) + 0.5, 0);
      if (pf) objs.push({ z: pf.z, sx: pf.sx, sy: pf.sy, s: pf.s * 0.85, kind: "flower", col: fl.color || "#f43f5e", seed: fi, wind: sampleWind(fl.x || 14, fl.y || 16, sec) });
    }
    var residents = (state && state.residents) || [];
    for (var ri = 0; ri < residents.length; ri++) {
      var res = residents[ri], pr = project((res.x || 16) + 0.5, (res.y || 12) + 0.5, 0);
      if (pr) objs.push({ z: pr.z, sx: pr.sx, sy: pr.sy, s: pr.s * 0.86, kind: "resident", data: res });
    }
    var pHero = project(px, py, 0);
    if (pHero) objs.push({ z: pHero.z + 0.02, sx: pHero.sx, sy: pHero.sy, s: pHero.s, kind: "hero" });

    objs.sort(function (a, b) { return a.z - b.z; });
    var hName = (state && state.heroName) || "アルト";
    var hDir = (state && (state.dir || state.facingDir)) || "down";
    var hWalk = (state && typeof state.walkPhase === "number") ? state.walkPhase : 0;
    for (var oi = 0; oi < objs.length; oi++) {
      var o = objs[oi];
      if (o.kind === "tree") drawTree3D(ctx, o.sx, o.sy, o.s, o.sub, sec, o.seed, season, o.wind);
      else if (o.kind === "building") drawBuilding3D(ctx, o.sx, o.sy, o.s, o.sub, sec, phase);
      else if (o.kind === "flower") drawFlower3D(ctx, o.sx, o.sy, o.s, o.col, sec, o.seed, o.wind);
      else if (o.kind === "resident") drawResident3D(ctx, o.sx, o.sy, o.s, o.data, sec);
      else if (o.kind === "hero") {
        var heroSc = Math.max(1.05, Math.min(1.60, o.s / 54));
        drawHeroAvatar3D(ctx, o.sx, o.sy, hDir, hWalk, !!(state && state.dash), hName, state && state.tool, heroSc);
      }
    }

    var weather = (env && env.weather) || "sunny";
    if (weather === "rain" || weather === "snow") {
      ctx.strokeStyle = "rgba(186,230,253,0.62)"; ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.lineCap = "round"; ctx.lineWidth = 1.5;
      for (var wp = 0; wp < 28; wp++) {
        var wxp = ((wp * 83 + sec * (weather === "rain" ? 45 : 16) + Math.sin(sec + wp) * 10) % w + w) % w;
        var wyp = (wp * 59 + sec * (weather === "rain" ? 210 : 42)) % h;
        if (weather === "rain") { ctx.beginPath(); ctx.moveTo(wxp, wyp); ctx.lineTo(wxp - 3, wyp + 10); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(wxp, wyp, 2.2, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    // 舞い落ちる葉/花びらを控えめ6枚＆ゆったり速度へ
    ctx.fillStyle = season === "spring" ? "rgba(249,168,212,0.78)" : (season === "autumn" ? "rgba(249,115,22,0.75)" : (season === "winter" ? "rgba(226,232,240,0.68)" : "rgba(134,239,172,0.62)"));
    for (var lf = 0; lf < 6; lf++) {
      var lx = ((lf * 167 + sec * (12 + (lf % 3) * 3) + Math.sin(sec * 0.9 + lf) * 18) % (w + 40)) - 20;
      var ly = horizonY + ((lf * 83 + sec * (10 + (lf % 3) * 3)) % Math.max(120, h - horizonY));
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(sec * 0.9 + lf);
      ctx.beginPath(); ctx.ellipse(0, 0, 3.8, 1.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    if (phase === "night" && (season === "summer" || season === "spring")) {
      for (var ff = 0; ff < 5; ff++) {
        var fx0 = (hash2(ff, 3.1) * w + Math.sin(sec * 0.5 + ff * 2) * 24 + w) % w;
        var fy0 = horizonY + 30 + (hash2(ff, 8.7) * Math.max(80, h - horizonY - 60)) + Math.cos(sec * 0.6 + ff) * 14;
        var glow = 0.25 + 0.75 * Math.abs(Math.sin(sec * 1.2 + ff * 1.7));
        ctx.fillStyle = "rgba(190,242,100," + (glow * 0.28).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(fx0, fy0, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(254,240,138," + glow.toFixed(2) + ")"; ctx.beginPath(); ctx.arc(fx0, fy0, 2.0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (phase !== "night" && season !== "winter") {
      for (var bt = 0; bt < 2; bt++) {
        var btx = ((bt * 340 + sec * 11 + Math.sin(sec * 0.9 + bt * 2) * 28) % (w + 60)) - 30;
        var bty = horizonY + 60 + ((bt * 110) % Math.max(100, h - horizonY - 90)) + Math.sin(sec * 2.2 + bt) * 8;
        var wing = Math.max(1.4, Math.abs(Math.sin(sec * 5.2 + bt)) * 4.2);
        ctx.fillStyle = bt % 2 === 0 ? "#fde047" : "#f472b6";
        ctx.beginPath(); ctx.ellipse(btx - 2.6, bty, wing, 2.8, -0.3, 0, Math.PI * 2); ctx.ellipse(btx + 2.6, bty, wing, 2.8, 0.3, 0, Math.PI * 2); ctx.fill();
      }
    }

    if (sky.tint && sky.tint !== "rgba(255,255,255,0)") { ctx.fillStyle = sky.tint; ctx.fillRect(0, 0, w, h); }
    return true;
  }

  // 2D視点も近接ズーム（1.42倍）＋穏やかな揺れ＋4方向主人公＋すっきり芝生
  function renderCurved2D(ctx, w, h, env, pal, tNow, state) {
    if (!ctx || !state || !state.map) return false;
    var sec = calmTime(tNow);
    var map = state.map, mapW = state.mapW || 36, mapH = state.mapH || 24;
    var ts = state.tileSz || 44;
    var zoom = 1.42;
    var pxW = (typeof state.px === "number") ? state.px : (17.5 * ts);
    var pyW = (typeof state.py === "number") ? state.py : (12.5 * ts);
    var viewW = w / zoom, viewH = h / zoom;
    var camX = Math.max(0, Math.min(mapW * ts - viewW, pxW - viewW * 0.5));
    var camY = Math.max(0, Math.min(mapH * ts - viewH, pyW - viewH * 0.5));
    var phase = getTimePhase(env), season = (env && env.season) || "spring";
    var sGrass = SEASON_GRASS[season] || SEASON_GRASS.spring;
    var gA = phase === "night" ? "#1c6f3b" : sGrass.a, gB = phase === "night" ? "#186535" : sGrass.b, gT = phase === "night" ? "#34d399" : sGrass.tri;

    var seaG = ctx.createLinearGradient(0, 0, 0, h);
    if (phase === "night") { seaG.addColorStop(0, "#1e3a8a"); seaG.addColorStop(1, "#0f172a"); }
    else { seaG.addColorStop(0, (pal && pal.W) || "#38bdf8"); seaG.addColorStop(1, "#0284c7"); }
    ctx.fillStyle = seaG; ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-Math.round(camX), -Math.round(camY));
    var startX = Math.max(0, Math.floor(camX / ts) - 1), endX = Math.min(mapW - 1, Math.ceil((camX + viewW) / ts) + 1);
    var startY = Math.max(0, Math.floor(camY / ts) - 1), endY = Math.min(mapH - 1, Math.ceil((camY + viewH) / ts) + 1);
    var trees2D = [];

    for (var ty = startY; ty <= endY; ty++) {
      for (var tx = startX; tx <= endX; tx++) {
        var ch = tileAt(map, mapW, mapH, tx, ty);
        var cx = tx * ts + ts * 0.5, cy = ty * ts + ts * 0.5, windHere = sampleWind(tx, ty, sec);
        var nT = tileAt(map, mapW, mapH, tx, ty - 1), nB = tileAt(map, mapW, mapH, tx, ty + 1);
        var nL = tileAt(map, mapW, mapH, tx - 1, ty), nR = tileAt(map, mapW, mapH, tx + 1, ty);
        var hv = hash2(tx * 1.3, ty * 1.7);

        if (ch === "W") {
          if (((tx + ty) & 1) === 0) {
            ctx.strokeStyle = "rgba(255,255,255,0.36)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
            drawWaveCurve(ctx, cx + Math.sin(sec * 1.0 + tx + ty) * 3, cy, ts * 0.48, 2.6);
          }
        } else if (ch === "S") {
          ctx.fillStyle = ((tx + ty) & 1) ? "#fde68a" : "#fae07e";
          fillOrganicTile(ctx, cx, cy, ts, ts, nT !== "W", nR !== "W", nB !== "W", nL !== "W", 0.12);
          if (nT === "W" || nB === "W" || nL === "W" || nR === "W") {
            ctx.strokeStyle = "rgba(255,255,255,0.40)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
            drawWaveCurve(ctx, cx, cy + ts * 0.25, ts * 0.65, 2.0);
          }
          if (hash2(tx, ty) > 0.93 && (ty <= 3 || ty >= mapH - 4)) trees2D.push({ x: cx, y: cy + ts * 0.2, kind: "palm", seed: tx + ty, wind: windHere });
        } else if (ch === "P" || ch === "D" || ch === "K") {
          ctx.fillStyle = gA;
          fillOrganicTile(ctx, cx, cy, ts, ts, true, true, true, true, 0.1);
          ctx.fillStyle = ch === "P" ? "#cbd5e1" : (ch === "K" ? "#d97706" : "#d6b88d");
          fillOrganicTile(ctx, cx, cy, ts * 0.92, ts * 0.92, nT === ch, nR === ch, nB === ch, nL === ch, 0.08);
        } else if (ch === "B" || ch === "R") {
          ctx.fillStyle = ch === "B" ? "#92400e" : "#64748b";
          traceSmoothRect(ctx, cx - ts * 0.48, cy - ts * 0.48, ts * 0.96, ts * 0.96, 9, 9, 9, 9); ctx.fill();
          ctx.strokeStyle = "rgba(254,243,199,0.45)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
          drawWaveCurve(ctx, cx, cy - 8, ts * 0.7, 1.4); drawWaveCurve(ctx, cx, cy + 8, ts * 0.7, 1.4);
        } else {
          if (ch === "C") {
            ctx.fillStyle = "#92400e";
            traceSmoothRect(ctx, cx - ts * 0.52, cy - ts * 0.2, ts * 1.04, ts * 0.78, 0, 0, 12, 12); ctx.fill();
          }
          var isLand = function (t) { return t !== "W" && t !== "S"; };
          ctx.fillStyle = ((tx + ty) & 1) ? gA : gB;
          fillOrganicTile(ctx, cx, cy, ts, ts, isLand(nT), isLand(nR), isLand(nB), isLand(nL), 0.14);
          if (hv > 0.74 && hv <= 0.91) {
            ctx.strokeStyle = gT; ctx.lineWidth = 1.3; ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(cx - 3, cy + 4); ctx.quadraticCurveTo(cx - 4 + windHere * 2, cy - 1, cx - 5 + windHere * 3, cy - 4);
            ctx.moveTo(cx + 3, cy + 4); ctx.quadraticCurveTo(cx + 4 + windHere * 2, cy - 1, cx + 5 + windHere * 3, cy - 4);
            ctx.stroke();
          }
          if (ch === "G" && hv > 0.925 && Math.abs(tx - 18) > 2) {
            var tk = season === "spring" && hv > 0.962 ? "sakura" : (hv > 0.952 ? "fruit" : (ty < 8 ? "pine" : "leaf"));
            trees2D.push({ x: cx, y: cy + ts * 0.22, kind: tk, seed: tx * 7 + ty, wind: windHere });
          } else if (ch === "G" && hv < 0.050) {
            drawFlower3D(ctx, cx, cy + 6, ts * 0.62, ["#ef4444", "#facc15", "#f472b6", "#ffffff"][(tx + ty) % 4], sec, tx + ty, windHere);
          }
        }
      }
    }

    var zones = state.zones || [];
    ctx.textAlign = "center";
    for (var zi = 0; zi < zones.length; zi++) {
      var z = zones[zi], zx = z.x * ts + ts * 0.5, zy = z.y * ts + ts * 0.5;
      if (z.id === "plaza" || z.id === "home" || z.id === "museum" || z.id === "shop" || z.id === "camp") {
        drawBuilding3D(ctx, zx, zy - 4, ts * 0.72, z.id, sec, phase);
      } else {
        ctx.fillStyle = "rgba(15,23,42,0.52)"; ctx.beginPath(); ctx.arc(zx, zy, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.font = "17px sans-serif"; ctx.fillText(z.icon || "✨", zx, zy + 6);
      }
      var lbl = z.name || "";
      if (lbl) {
        ctx.font = "bold 9.5px system-ui,sans-serif";
        var lw = ctx.measureText(lbl).width + 10;
        ctx.fillStyle = "rgba(15,23,42,0.75)";
        traceSmoothRect(ctx, zx - lw * 0.5, zy + 8, lw, 14, 7, 7, 7, 7); ctx.fill();
        ctx.fillStyle = "#fef9c3"; ctx.fillText(lbl, zx, zy + 18.5);
      }
    }

    for (var ti = 0; ti < trees2D.length; ti++) {
      var tr = trees2D[ti];
      drawTree3D(ctx, tr.x, tr.y, ts * 0.60, tr.kind, sec, tr.seed, season, tr.wind);
    }
    (state.flowers || []).forEach(function (fl, idx) {
      drawFlower3D(ctx, fl.x * ts + ts * 0.5, fl.y * ts + ts * 0.65, ts * 0.80, fl.colHex || "#f43f5e", sec, idx, sampleWind(fl.x, fl.y, sec));
      if (fl.watered) {
        ctx.strokeStyle = "rgba(56,189,248,0.78)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(fl.x * ts + ts * 0.5, fl.y * ts + ts * 0.5, 12, 0, Math.PI * 2); ctx.stroke();
      }
    });
    (state.outdoorPlaced || []).forEach(function (op) {
      var ox = op.x * ts + ts * 0.5, oy = op.y * ts + ts * 0.5;
      ctx.fillStyle = "rgba(15,23,42,0.48)"; ctx.beginPath(); ctx.arc(ox, oy, 14, 0, Math.PI * 2); ctx.fill();
      ctx.font = "18px sans-serif"; ctx.fillText(op.icon || "🪑", ox, oy + 6);
    });
    (state.residents || []).forEach(function (res) {
      drawResident3D(ctx, res.x, res.y, ts * 0.82, res, sec);
    });
    if (state.facing) {
      var pulse = 1 + Math.sin(sec * 2.2) * 0.04;
      ctx.strokeStyle = state.tool === "terra" ? "#facc15" : "rgba(255,255,255,0.65)";
      ctx.lineWidth = state.tool === "terra" ? 2.4 : 1.5;
      traceSmoothRect(ctx, state.facing.tx * ts + 3, state.facing.ty * ts + 3, (ts - 6) * pulse, (ts - 6) * pulse, 10, 10, 10, 10);
      ctx.stroke();
    }
    var hDir2 = state.dir || state.facingDir || "down";
    var hWalk2 = (typeof state.walkPhase === "number") ? state.walkPhase : 0;
    drawHeroAvatar3D(ctx, pxW, pyW + 10, hDir2, hWalk2, !!state.dash, state.heroName || "アルト", state.tool, 0.96);
    ctx.restore();

    if (phase === "morning") { ctx.fillStyle = "rgba(253,224,71,0.07)"; ctx.fillRect(0, 0, w, h); }
    else if (phase === "evening") { ctx.fillStyle = "rgba(234,88,12,0.14)"; ctx.fillRect(0, 0, w, h); }
    else if (phase === "night") { ctx.fillStyle = "rgba(15,23,42,0.28)"; ctx.fillRect(0, 0, w, h); }
    ctx.fillStyle = season === "spring" ? "rgba(249,168,212,0.75)" : (season === "autumn" ? "rgba(249,115,22,0.72)" : "rgba(134,239,172,0.58)");
    for (var lf2 = 0; lf2 < 5; lf2++) {
      var lx2 = ((lf2 * 167 + sec * 12 + Math.sin(sec * 0.9 + lf2) * 16) % (w + 30)) - 15;
      var ly2 = (lf2 * 89 + sec * 10) % h;
      ctx.save(); ctx.translate(lx2, ly2); ctx.rotate(sec * 0.9 + lf2);
      ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    if (env && env.weather === "rain") {
      ctx.strokeStyle = "rgba(186,230,253,0.52)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      for (var ri2 = 0; ri2 < 18; ri2++) {
        var rx2 = (ri2 * 89 + sec * 52) % w, ry2 = (ri2 * 67 + sec * 175) % h;
        ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 3, ry2 + 10); ctx.stroke();
      }
    }
    return true;
  }

  SL.V18Island3D = { _ver: 7, renderPro3D: renderPro3D, renderCurved2D: renderCurved2D, drawHeroAvatar3D: drawHeroAvatar3D };
})();
