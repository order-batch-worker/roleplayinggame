/* Star Lineage Edu - V15 3D Perspective / HD-2D & TPS View Engine (V3.3 2D-Matched Wide FOV) */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.View3D && SL.View3D._version >= 3.3) return;

  var STORE_MODE_KEY    = "sl_v15_3d_mode_v2";
  var STORE_ZOOM_KEY    = "sl_v15_3d_zoom_v2";
  var STORE_TIME_KEY    = "sl_v15_3d_time_v3";
  var STORE_WEATHER_KEY = "sl_v15_3d_weather_v3";
  var STORE_TUNING_KEY  = "sl_v15_3d_tuning_v31";

  var MODES = ["hd2d", "tps", "2d"];
  var MODE_LABEL = { hd2d: "HD-2D", tps: "背後3D", "2d": "2D" };

  var ZOOMS = ["mid", "near", "far"];
  var ZOOM_LABEL = { near: "近", mid: "2D同等", far: "広" };
  var ZOOM_MUL   = { near: 0.72, mid: 1.0, far: 1.25 };

  var TIME_MODES = ["auto", "morning", "day", "evening", "night"];
  var TIME_LABEL = { auto: "自動", morning: "朝", day: "昼", evening: "夕", night: "夜" };
  var TIME_ICON  = { auto: "🕒", morning: "🌅", day: "☀", evening: "🌆", night: "🌙" };

  var WEATHER_MODES = ["auto", "sakura", "rain", "snow", "starlight", "clear"];
  var WEATHER_LABEL = { auto: "自動", sakura: "桜", rain: "雨", snow: "雪", starlight: "星屑", clear: "晴" };
  var WEATHER_ICON  = { auto: "🌤", sakura: "🌸", rain: "🌧", snow: "❄", starlight: "✨", clear: "☀" };

  var TUNING_DEFAULT = {
    lightStrength: 1.0,
    glowStrength: 1.0,
    particleDensity: 1.0,
    weatherOpacity: 1.0,
    daySpeed: 1.0
  };
  var TUNING_PRESETS = {
    soft:   { label: "ひかえめ", lightStrength: 0.55, glowStrength: 0.75, particleDensity: 0.45, weatherOpacity: 0.65, daySpeed: 1.0 },
    normal: { label: "標準",     lightStrength: 1.00, glowStrength: 1.00, particleDensity: 1.00, weatherOpacity: 1.00, daySpeed: 1.0 },
    rich:   { label: "リッチ",   lightStrength: 1.30, glowStrength: 1.35, particleDensity: 1.45, weatherOpacity: 1.30, daySpeed: 1.0 }
  };

  var RE_INDOOR_EN = /(?:^|[^a-z])(?:inn|shop|house|room|hall|guild|school)(?=$|[^a-z])/i;
  var RE_INDOOR_JA = /(?:宿|道具|武器|防具|民家|学校|教室|館内|城内)/;
  var RE_DARK_EN   = /(?:^|[^a-z])(?:dungeons?|caves?|towers?|boss|castles?|shrines?|dark|abyss|ruins?|crypt)(?=$|[^a-z])/i;
  var RE_DARK_JA   = /(?:洞窟|塔|魔王|闇|遺跡|地下|神殿|試練)/;

  var RE_SNOW_EN   = /(?:^|[^a-z])(?:snow|ice|frost|winter|glacier|north|peak|freeze)(?=$|[^a-z])/i;
  var RE_SNOW_JA   = /(?:雪|氷|銀世界|冬|凍)/;
  var RE_RAIN_EN   = /(?:^|[^a-z])(?:rain|sea|ocean|lake|swamp|marsh|coast|port|harbor|waterfall|mist|fog|storm)(?=$|[^a-z])/i;
  var RE_RAIN_JA   = /(?:雨|海|港|沼|霧|嵐|湖|滝)/;
  var RE_STAR_EN   = /(?:^|[^a-z])(?:shrines?|stars?|starlight|cosmos|temples?|ruins?|towers?|abyss|astral|castles?|crystals?)(?=$|[^a-z])/i;
  var RE_STAR_JA   = /(?:星|神殿|聖域|遺跡|塔|宇宙|光)/;
  var RE_SAKURA_EN = /(?:^|[^a-z])(?:start|spring|flowers?|meadows?|bloom|sakura|villages?|towns?|manabia|plains?)(?=$|[^a-z])/i;
  var RE_SAKURA_JA = /(?:草原|春|花|桜|町|村|芽吹き|はじまり)/;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function sanitizeTuning(raw) {
    var src = raw || {};
    var spd = Number(src.daySpeed);
    if (spd !== 0.5 && spd !== 1.0 && spd !== 2.0) spd = TUNING_DEFAULT.daySpeed;
    return {
      lightStrength:   clamp(isFinite(Number(src.lightStrength))   ? Number(src.lightStrength)   : TUNING_DEFAULT.lightStrength,   0.0,  1.5),
      glowStrength:    clamp(isFinite(Number(src.glowStrength))    ? Number(src.glowStrength)    : TUNING_DEFAULT.glowStrength,    0.0,  1.5),
      particleDensity: clamp(isFinite(Number(src.particleDensity)) ? Number(src.particleDensity) : TUNING_DEFAULT.particleDensity, 0.25, 1.5),
      weatherOpacity:  clamp(isFinite(Number(src.weatherOpacity))  ? Number(src.weatherOpacity)  : TUNING_DEFAULT.weatherOpacity,  0.30, 1.5),
      daySpeed: spd
    };
  }

  var mode = "2d";
  var zoomPreset = "mid";
  var timeMode = "auto";
  var weatherMode = "auto";
  var tuning = sanitizeTuning(TUNING_DEFAULT);
  var panelOpen = false;
  var _perfResScale = 1.0;
  var _avgFrameMs = 16.7;
  var _perfTick = 0;
  var _cachedBaseCv = null;
  var _cachedRect = { width: 640, height: 480, ts: 0 };
  function refreshCanvasRect(force) {
    var now = Date.now();
    if (!force && _cachedRect.ts && (now - _cachedRect.ts) < 500) return _cachedRect;
    if (!_cachedBaseCv || !_cachedBaseCv.isConnected) {
      _cachedBaseCv = document.getElementById("game-canvas");
    }
    if (_cachedBaseCv && _cachedBaseCv.getBoundingClientRect) {
      var r = _cachedBaseCv.getBoundingClientRect();
      if (r && r.width > 40 && r.height > 40) {
        _cachedRect.width = r.width;
        _cachedRect.height = r.height;
      }
    }
    _cachedRect.ts = now;
    return _cachedRect;
  }
  var keydownBound = false;

  try {
    var savedM = window.localStorage && window.localStorage.getItem(STORE_MODE_KEY);
    if (MODES.indexOf(savedM) >= 0) mode = savedM;
    var savedZ = window.localStorage && window.localStorage.getItem(STORE_ZOOM_KEY);
    if (ZOOMS.indexOf(savedZ) >= 0) zoomPreset = savedZ;
    var savedT = window.localStorage && window.localStorage.getItem(STORE_TIME_KEY);
    if (TIME_MODES.indexOf(savedT) >= 0) timeMode = savedT;
    var savedW = window.localStorage && window.localStorage.getItem(STORE_WEATHER_KEY);
    if (WEATHER_MODES.indexOf(savedW) >= 0) weatherMode = savedW;
    var savedTu = window.localStorage && window.localStorage.getItem(STORE_TUNING_KEY);
    if (savedTu) tuning = sanitizeTuning(JSON.parse(savedTu));
  } catch (_) { void _; }

  var canvas3d = null;
  var ctx3d = null;
  var uiWrap = null;
  var tunePanel = null;
  var btnMode = null;
  var btnTune = null;
  var btnRotL = null;
  var btnRotR = null;

  var rafId = null;
  var lastTs = 0;
  var animTime = 0;
  var dayClock = 0.30;

  var smoothX = null;
  var smoothY = null;
  var lastTileX = null;
  var lastTileY = null;
  var lastMapId = null;
  var walkCycle = 0;
  var isMovingAnim = false;
  var trail = [];
  var allySmooth = [];

  var yaw = 0;
  var targetYaw = 0;
  var camDist = null;
  var camPitch = null;

  var outlinedCache = new Map();

  var MAX_PARTICLES = 96;
  var weatherParticles = [];
  for (var wi = 0; wi < MAX_PARTICLES; wi++) {
    weatherParticles.push({
      ox: ((Math.sin(wi * 12.9898) * 43758.5453) % 1),
      oz: ((Math.sin(wi * 78.233) * 19341.123) % 1),
      oy: Math.abs((Math.sin(wi * 37.719) * 9182.3) % 1),
      sp: 0.45 + (wi % 7) * 0.11,
      ph: wi * 0.73,
      sz: 0.7 + (wi % 5) * 0.22
    });
  }
  var nightStars = [];
  for (var si = 0; si < 48; si++) {
    nightStars.push({
      u: Math.abs((Math.sin(si * 91.7) * 43758.5453) % 1),
      v: 0.03 + Math.abs((Math.sin(si * 47.3) * 19341.123) % 1) * 0.34,
      r: 0.9 + (si % 3) * 0.55,
      ph: si * 1.37
    });
  }

  function tileHash(tx, tz) {
    var n = Math.sin(tx * 127.1 + tz * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function rgbaStr(r, g, b, a) {
    return "rgba(" + r + "," + g + "," + b + "," + clamp(a, 0, 0.98).toFixed(2) + ")";
  }

  function savePrefs() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORE_MODE_KEY, mode);
        window.localStorage.setItem(STORE_ZOOM_KEY, zoomPreset);
        window.localStorage.setItem(STORE_TIME_KEY, timeMode);
        window.localStorage.setItem(STORE_WEATHER_KEY, weatherMode);
        window.localStorage.setItem(STORE_TUNING_KEY, JSON.stringify(tuning));
      }
    } catch (_) { void _; }
  }

  function dirToYaw(dir) {
    if (dir === "up") return 0;
    if (dir === "right") return Math.PI * 0.5;
    if (dir === "down") return Math.PI;
    if (dir === "left") return -Math.PI * 0.5;
    return 0;
  }

  function shortestAngleDiff(from, to) {
    var d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function resolveViewDir(worldDir, camYaw) {
    var order = ["up", "right", "down", "left"];
    var idx = order.indexOf(worldDir || "down");
    if (idx < 0) idx = 2;
    var q = Math.round(camYaw / (Math.PI * 0.5));
    var outIdx = ((idx - q) % 4 + 4) % 4;
    return order[outIdx];
  }

  function getMapEnvFlags(mapObj) {
    var txt = String((mapObj && mapObj.id) || "") + " " + String((mapObj && mapObj.name) || "");
    var isIndoor = RE_INDOOR_EN.test(txt) || RE_INDOOR_JA.test(txt);
    var isDark   = RE_DARK_EN.test(txt) || RE_DARK_JA.test(txt);
    return { isIndoor: isIndoor, isDark: isDark, text: txt };
  }

  function getEffectiveTimePhase() {
    if (timeMode !== "auto") return timeMode;
    var c = ((dayClock % 1) + 1) % 1;
    if (c < 0.20) return "morning";
    if (c < 0.58) return "day";
    if (c < 0.76) return "evening";
    return "night";
  }

  function resolveMapWeather(mapObj) {
    var env = getMapEnvFlags(mapObj);
    if (env.isIndoor) return "clear";
    if (weatherMode !== "auto") return weatherMode;
    var t = env.text;
    if (RE_SNOW_EN.test(t) || RE_SNOW_JA.test(t)) return "snow";
    if (RE_RAIN_EN.test(t) || RE_RAIN_JA.test(t)) return "rain";
    if (RE_STAR_EN.test(t) || RE_STAR_JA.test(t)) return "starlight";
    if (RE_SAKURA_EN.test(t) || RE_SAKURA_JA.test(t)) return "sakura";
    return "clear";
  }

  function getTimePalette(phase, isDark, isIndoor) {
    var lMul = tuning.lightStrength;
    var gMul = tuning.glowStrength;
    if (isIndoor) {
      return {
        sky0: "#1c1917", sky1: "#292524", sky2: "#292524", sky3: "#1c1917",
        tint: lMul > 0.01 ? rgbaStr(255, 214, 153, 0.06 * lMul) : null,
        topFog: rgbaStr(28, 25, 23, 0.22 * clamp(lMul, 0.4, 1.3)),
        hill: "rgba(41,37,36,0.6)", sunCol: "rgba(253,224,71,0.3)",
        warmWindows: true, lanternAlpha: clamp(0.16 * gMul, 0, 0.75), starAlpha: 0, shadowAlpha: 0.28
      };
    }
    if (isDark) {
      return {
        sky0: "#050816", sky1: "#16123d", sky2: "#1e1b4b", sky3: "#0f172a",
        tint: lMul > 0.01 ? rgbaStr(30, 27, 75, clamp(0.22 * lMul, 0, 0.58)) : null,
        topFog: rgbaStr(30, 27, 75, clamp(0.36 * lMul, 0.05, 0.58)),
        hill: "rgba(30,27,75,0.78)", sunCol: "rgba(233,213,255,0.85)",
        warmWindows: true, lanternAlpha: clamp(0.34 * gMul, 0, 0.8), starAlpha: clamp(0.72 * gMul, 0, 0.98), shadowAlpha: 0.22
      };
    }
    if (phase === "morning") {
      return {
        sky0: "#2a96ef", sky1: "#7fd3ff", sky2: "#fce7f3", sky3: "#fef0a8",
        tint: lMul > 0.01 ? rgbaStr(255, 232, 185, clamp(0.09 * lMul, 0, 0.26)) : null,
        topFog: rgbaStr(254, 249, 215, clamp(0.22 * lMul, 0, 0.38)),
        hill: "rgba(92,168,148,0.48)", sunCol: "rgba(255,248,176,0.96)",
        warmWindows: false, lanternAlpha: clamp(0.05 * gMul, 0, 0.24), starAlpha: clamp(0.06 * gMul, 0, 0.28), shadowAlpha: 0.23
      };
    }
    if (phase === "evening") {
      return {
        sky0: "#3b1d60", sky1: "#c2410c", sky2: "#f97316", sky3: "#fde047",
        tint: lMul > 0.01 ? rgbaStr(234, 88, 12, clamp(0.21 * lMul, 0, 0.48)) : null,
        topFog: rgbaStr(251, 146, 60, clamp(0.28 * lMul, 0, 0.48)),
        hill: "rgba(124,45,18,0.58)", sunCol: "rgba(251,146,60,0.95)",
        warmWindows: true, lanternAlpha: clamp(0.22 * gMul, 0, 0.65), starAlpha: clamp(0.25 * gMul, 0, 0.7), shadowAlpha: 0.33
      };
    }
    if (phase === "night") {
      return {
        sky0: "#030712", sky1: "#0f172a", sky2: "#1e293b", sky3: "#0f2942",
        tint: lMul > 0.01 ? rgbaStr(15, 23, 58, clamp(0.36 * lMul, 0, 0.64)) : null,
        topFog: rgbaStr(15, 23, 42, clamp(0.40 * lMul, 0.05, 0.62)),
        hill: "rgba(15,23,42,0.78)", sunCol: "rgba(254,249,195,0.92)",
        warmWindows: true, lanternAlpha: clamp(0.42 * gMul, 0, 0.85), starAlpha: clamp(0.92 * gMul, 0, 0.98), shadowAlpha: 0.18
      };
    }
    return {
      sky0: "#198af0", sky1: "#62caff", sky2: "#d0f4ff", sky3: "#56c74a",
      tint: lMul > 0.01 ? rgbaStr(255, 251, 224, clamp(0.05 * lMul, 0, 0.14)) : null,
      topFog: rgbaStr(224, 247, 255, clamp(0.18 * lMul, 0, 0.34)),
      hill: "rgba(74,174,132,0.52)", sunCol: "rgba(255,253,230,0.98)",
      warmWindows: false, lanternAlpha: 0, starAlpha: 0, shadowAlpha: 0.23
    };
  }

  function get2DViewportTiles() {
    var baseCv = document.getElementById("game-canvas");
    var tSize = (SL.Sprites && Number(SL.Sprites.TILE_SIZE)) || 16;
    var cw = (baseCv && Number(baseCv.width)) || 320;
    var ch = (baseCv && Number(baseCv.height)) || 240;
    return {
      w: clamp(cw / tSize, 12, 28),
      h: clamp(ch / tSize, 9, 22)
    };
  }

  function buildCamera(cx, cz, W, H) {
    var isTps = (mode === "tps");
    var zMul = ZOOM_MUL[zoomPreset] || 1.0;
    var vp2d = get2DViewportTiles();
    var aspect = Math.max(0.6, (W || 640) / Math.max(1, H || 480));
    var fov = isTps ? 0.96 : 0.56;
    var tanHalf = Math.tan(fov * 0.5);
    var tPitch = isTps ? 0.42 : 0.88;
    // HD-2D標準(zMul=1.0)で2Dの横タイル数(20マス)と一致する距離を自動算出
    var targetSpanW = vp2d.w * (isTps ? 0.62 : 1.0) * zMul;
    var tDist = targetSpanW / (2 * aspect * tanHalf);

    if (camPitch === null || !isFinite(camPitch)) camPitch = tPitch;
    else camPitch += (tPitch - camPitch) * 0.16;
    if (camDist === null || !isFinite(camDist)) camDist = tDist;
    else camDist += (tDist - camDist) * 0.16;

    var lead = isTps ? 2.4 : 0.0;
    var lookX = cx + Math.sin(yaw) * lead;
    var lookY = isTps ? 0.68 : 0.20;
    var lookZ = cz - Math.cos(yaw) * lead;

    var horiz = Math.cos(camPitch) * camDist;
    var eyeX = cx - Math.sin(yaw) * horiz;
    var eyeY = Math.sin(camPitch) * camDist + (isTps ? 0.55 : 0.20);
    var eyeZ = cz + Math.cos(yaw) * horiz;

    var fx = lookX - eyeX, fy = lookY - eyeY, fz = lookZ - eyeZ;
    var fl = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;

    var rx = -fz, ry = 0, rz = fx;
    var rl = Math.sqrt(rx * rx + rz * rz) || 1;
    rx /= rl; rz /= rl;

    var ux = ry * fz - rz * fy;
    var uy = rz * fx - rx * fz;
    var uz = rx * fy - ry * fx;

    var focal = (H * 0.5) / tanHalf;

    return {
      W: W, H: H,
      eyeX: eyeX, eyeY: eyeY, eyeZ: eyeZ,
      fx: fx, fy: fy, fz: fz,
      rx: rx, ry: ry, rz: rz,
      ux: ux, uy: uy, uz: uz,
      focal: focal,
      halfW: W * 0.5,
      halfH: H * 0.5,
      isTps: isTps
    };
  }


  function project(cam, wx, wy, wz) {
    var dx = wx - cam.eyeX;
    var dy = wy - cam.eyeY;
    var dz = wz - cam.eyeZ;
    var pz = dx * cam.fx + dy * cam.fy + dz * cam.fz;
    if (pz <= 0.18) return null;
    var px = dx * cam.rx + dy * cam.ry + dz * cam.rz;
    var py = dx * cam.ux + dy * cam.uy + dz * cam.uz;
    var s = cam.focal / pz;
    return { x: cam.halfW + px * s, y: cam.halfH - py * s, z: pz, s: s };
  }

  function fillPoly(g, pts, fill, stroke, lineW) {
    if (!pts || pts.length < 3) return;
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineW || 0.75; g.stroke(); }
  }

  function pushQuad(list, cam, p0, p1, p2, p3, fill, stroke, zBias, lineW) {
    var a = project(cam, p0[0], p0[1], p0[2]); if (!a) return;
    var b = project(cam, p1[0], p1[1], p1[2]); if (!b) return;
    var c = project(cam, p2[0], p2[1], p2[2]); if (!c) return;
    var d = project(cam, p3[0], p3[1], p3[2]); if (!d) return;
    if ((a.x < -100 && b.x < -100 && c.x < -100 && d.x < -100) ||
        (a.x > cam.W + 100 && b.x > cam.W + 100 && c.x > cam.W + 100 && d.x > cam.W + 100) ||
        (a.y < -100 && b.y < -100 && c.y < -100 && d.y < -100) ||
        (a.y > cam.H + 100 && b.y > cam.H + 100 && c.y > cam.H + 100 && d.y > cam.H + 100)) return;
    var depth = (a.z + b.z + c.z + d.z) * 0.25 + (zBias || 0);
    list.push({ type: "poly", z: depth, pts: [a, b, c, d], fill: fill, stroke: stroke, lw: lineW || 0.7 });
  }

  function pushTri(list, cam, p0, p1, p2, fill, stroke, zBias) {
    var a = project(cam, p0[0], p0[1], p0[2]); if (!a) return;
    var b = project(cam, p1[0], p1[1], p1[2]); if (!b) return;
    var c = project(cam, p2[0], p2[1], p2[2]); if (!c) return;
    var depth = (a.z + b.z + c.z) / 3 + (zBias || 0);
    list.push({ type: "poly", z: depth, pts: [a, b, c], fill: fill, stroke: stroke, lw: 0.7 });
  }

  function pushLine(list, cam, p0, p1, stroke, lw, zBias) {
    var a = project(cam, p0[0], p0[1], p0[2]); if (!a) return;
    var b = project(cam, p1[0], p1[1], p1[2]); if (!b) return;
    list.push({ type: "line", z: (a.z + b.z) * 0.5 + (zBias || -0.02), a: a, b: b, stroke: stroke, lw: lw || 1.0 });
  }

  function pushBox(list, cam, x0, y0, z0, x1, y1, z1, cols, zBias) {
    var cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    if (cam.eyeY > y1 - 0.05 && cols.top) {
      pushQuad(list, cam, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], cols.top, cols.edge, zBias);
    }
    if (cam.eyeZ > cz && cols.south) {
      pushQuad(list, cam, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], cols.south, cols.edge, zBias);
    }
    if (cam.eyeZ < cz && cols.north) {
      pushQuad(list, cam, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], cols.north, cols.edge, zBias);
    }
    if (cam.eyeX > cx && cols.east) {
      pushQuad(list, cam, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], cols.east, cols.edge, zBias);
    }
    if (cam.eyeX < cx && cols.west) {
      pushQuad(list, cam, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], cols.west, cols.edge, zBias);
    }
  }

  function pushPyramid(list, cam, cx, y0, cz, rx, rz, h, cS, cE, cN, cW, edge, zBias) {
    var apex = [cx, y0 + h, cz];
    var nw = [cx - rx, y0, cz - rz], ne = [cx + rx, y0, cz - rz];
    var se = [cx + rx, y0, cz + rz], sw = [cx - rx, y0, cz + rz];
    pushTri(list, cam, sw, se, apex, cS, edge, zBias);
    pushTri(list, cam, se, ne, apex, cE, edge, zBias);
    pushTri(list, cam, ne, nw, apex, cN || cE, edge, zBias);
    pushTri(list, cam, nw, sw, apex, cW || cS, edge, zBias);
  }

  function pushOrb(list, cam, wx, wy, wz, rad, fill, shade, hi, zBias) {
    var p = project(cam, wx, wy, wz);
    if (!p) return;
    var rPx = p.s * rad;
    if (rPx < 1.2 || rPx > cam.H * 0.85) return;
    list.push({
      type: "orb",
      z: p.z + (zBias || 0),
      x: p.x, y: p.y, r: rPx,
      fill: fill, shade: shade || null, hi: hi || null
    });
  }
  function fillRoundedPill(g, x, y, w, h, r, fill, stroke, lw) {
    var rr = Math.min(r, w * 0.5, h * 0.5);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rr);
    g.lineTo(x + w, y + h - rr);
    g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    g.lineTo(x + rr, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rr);
    g.lineTo(x, y + rr);
    g.quadraticCurveTo(x, y, x + rr, y);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.2; g.stroke(); }
  }
  function pushFacadeDetails(list, cam, x0, y0, z0, x1, y1, z1, kind, isWarmGlow, glowList) {
    var cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    var faces = [];
    if (cam.eyeZ > cz + 0.1) faces.push("S");
    if (cam.eyeZ < cz - 0.1) faces.push("N");
    if (cam.eyeX > cx + 0.1) faces.push("E");
    if (cam.eyeX < cx - 0.1) faces.push("W");

    var eps = 0.014;
    for (var fi = 0; fi < faces.length; fi++) {
      var f = faces[fi];
      if (kind === "stone" || kind === "wood" || kind === "gold" || kind === "crystal") {
        var lineCol = kind === "stone" ? "rgba(15,23,42,0.34)"
                    : (kind === "gold" ? "rgba(146,64,14,0.38)"
                    : (kind === "crystal" ? "rgba(224,242,254,0.45)" : "rgba(58,32,12,0.34)"));
        for (var r = 1; r <= 3; r++) {
          var ly = y0 + (y1 - y0) * (r / 4);
          if (f === "S") pushLine(list, cam, [x0, ly, z1 + eps], [x1, ly, z1 + eps], lineCol, 0.85, -0.04);
          else if (f === "N") pushLine(list, cam, [x0, ly, z0 - eps], [x1, ly, z0 - eps], lineCol, 0.85, -0.04);
          else if (f === "E") pushLine(list, cam, [x1 + eps, ly, z0], [x1 + eps, ly, z1], lineCol, 0.85, -0.04);
          else pushLine(list, cam, [x0 - eps, ly, z0], [x0 - eps, ly, z1], lineCol, 0.85, -0.04);
        }
        if (kind === "wood") {
          var pCol = "rgba(69,36,14,0.48)";
          if (f === "S") {
            pushLine(list, cam, [x0 + 0.08, y0, z1 + eps], [x0 + 0.08, y1, z1 + eps], pCol, 1.3, -0.05);
            pushLine(list, cam, [x1 - 0.08, y0, z1 + eps], [x1 - 0.08, y1, z1 + eps], pCol, 1.3, -0.05);
          } else if (f === "E") {
            pushLine(list, cam, [x1 + eps, y0, z0 + 0.08], [x1 + eps, y1, z0 + 0.08], pCol, 1.3, -0.05);
            pushLine(list, cam, [x1 + eps, y0, z1 - 0.08], [x1 + eps, y1, z1 - 0.08], pCol, 1.3, -0.05);
          }
        }
      } else if (kind === "house") {
        var winCol = (isWarmGlow && tuning.glowStrength > 0.05) ? "#fef08a" : "#d6f4ff";
        var frameCol = "#854d1e";
        var wy0 = y0 + 0.36, wy1 = y0 + 0.72;
        if (f === "S") {
          pushQuad(list, cam, [x0, y0, z1 + eps], [x1, y0, z1 + eps], [x1, y0 + 0.20, z1 + eps], [x0, y0 + 0.20, z1 + eps], "#c29b70", null, -0.04);
          pushQuad(list, cam, [cx - 0.24, wy0, z1 + eps], [cx + 0.24, wy0, z1 + eps], [cx + 0.24, wy1, z1 + eps], [cx - 0.24, wy1, z1 + eps], winCol, frameCol, -0.05, 1.3);
          pushQuad(list, cam, [cx - 0.28, wy1, z1 + eps * 1.4], [cx + 0.28, wy1, z1 + eps * 1.4], [cx + 0.28, wy1 + 0.11, z1 + eps * 1.4], [cx - 0.28, wy1 + 0.11, z1 + eps * 1.4], "#2596ef", "#ffffff", -0.06, 0.9);
          pushLine(list, cam, [cx, wy0, z1 + eps * 1.6], [cx, wy1, z1 + eps * 1.6], frameCol, 1.0, -0.07);
          pushLine(list, cam, [cx - 0.24, (wy0 + wy1) * 0.5, z1 + eps * 1.6], [cx + 0.24, (wy0 + wy1) * 0.5, z1 + eps * 1.6], frameCol, 1.0, -0.07);
          if (isWarmGlow && glowList && tuning.glowStrength > 0.02) {
            var gp = project(cam, cx, (wy0 + wy1) * 0.5, z1 + 0.06);
            if (gp) glowList.push({ x: gp.x, y: gp.y, r: clamp(gp.s * 0.55 * (0.7 + tuning.glowStrength * 0.3), 8, 52) });
          }
        } else if (f === "N") {
          pushQuad(list, cam, [cx + 0.22, wy0, z0 - eps], [cx - 0.22, wy0, z0 - eps], [cx - 0.22, wy1, z0 - eps], [cx + 0.22, wy1, z0 - eps], winCol, frameCol, -0.05, 1.1);
        } else if (f === "E") {
          pushQuad(list, cam, [x1 + eps, y0, z0], [x1 + eps, y0, z1], [x1 + eps, y0 + 0.20, z1], [x1 + eps, y0 + 0.20, z0], "#a8835a", null, -0.04);
          pushQuad(list, cam, [x1 + eps, wy0, cz + 0.20], [x1 + eps, wy0, cz - 0.20], [x1 + eps, wy1, cz - 0.20], [x1 + eps, wy1, cz + 0.20], winCol, frameCol, -0.05, 1.2);
          if (isWarmGlow && glowList && tuning.glowStrength > 0.02) {
            var gp2 = project(cam, x1 + 0.06, (wy0 + wy1) * 0.5, cz);
            if (gp2) glowList.push({ x: gp2.x, y: gp2.y, r: clamp(gp2.s * 0.5 * (0.7 + tuning.glowStrength * 0.3), 8, 46) });
          }
        } else if (f === "W") {
          pushQuad(list, cam, [x0 - eps, wy0, cz - 0.20], [x0 - eps, wy0, cz + 0.20], [x0 - eps, wy1, cz + 0.20], [x0 - eps, wy1, cz - 0.20], winCol, frameCol, -0.05, 1.1);
        }
      }
    }
  }

  // ---- 全TILE_LEGEND対応 タイル配色 ----
  function tileColorPair(name, tx, tz, weather) {
    var alt = ((tx + tz) & 1) === 0;
    var h = tileHash(tx, tz);
    var isSnowy = (weather === "snow");
    switch (name) {
      case "grass":         return isSnowy ? (alt ? "#e6f5ff" : "#d4ebfb") : (h > 0.66 ? "#6cd64c" : (alt ? "#5fca42" : "#55be3a"));
      case "flower":        return isSnowy ? (alt ? "#eef8ff" : "#d9ecfa") : (alt ? "#74dc54" : "#65ce46");
      case "road":          return h > 0.6 ? "#f0dcb0" : (alt ? "#e6cf9d" : "#dcc28c");
      case "floor_wood":    return alt ? "#bd8a52" : "#ad7a44";
      case "floor_stone":   return alt ? "#8a96a6" : "#7b8798";
      case "floor_blue":    return alt ? "#2563eb" : "#1d4ed8";
      case "floor_green":   return alt ? "#16a34a" : "#15803d";
      case "floor_yellow":  return alt ? "#ca8a04" : "#a16207";
      case "floor_dark":    return alt ? "#334155" : "#1e293b";
      case "floor_crystal": return alt ? "#38bdf8" : "#0ea5e9";
      case "floor_abyss":   return alt ? "#3b0764" : "#1e1b4b";
      case "floor_gold":    return alt ? "#eab308" : "#ca8a04";
      case "star_floor":    return alt ? "#1e1b4b" : "#312e81";
      case "carpet":        return alt ? "#c81e1e" : "#a61b1b";
      case "stairs_down":   return "#475569";
      case "stairs_up":     return "#94a3b8";
      case "town_ent":      return "#c8ae78";
      case "shrine_ent":    return "#7c8ca3";
      case "castle_ent":    return "#94a3b8";
      case "portal":        return "#312e81";
      case "portal_gold":   return "#92400e";
      case "door":          return "#8f6136";
      case "bridge":        return "#a16207";
      case "water":         return "#22b8e6";
      case "lava":          return "#ea580c";
      case "bookshelf":     return "#8f6136";
      case "desk":          return "#9e6e40";
      case "counter":       return "#9e6e40";
      case "altar":         return "#7b8798";
      case "throne":        return "#b91c1c";
      case "monument_p":
      case "monument_l":
      case "monument_u":    return "#7c8ca3";
      default:              return alt ? "#68cf4a" : "#5cc340";
    }
  }

  // ---- 全TILE_LEGEND対応 3Dジオメトリ生成 ----
  function buildTileGeometry(groundList, objList, glowList, cam, name, tx, tz, distSq, pal, weather) {
    var x0 = tx - 0.5, x1 = tx + 0.5;
    var z0 = tz - 0.5, z1 = tz + 0.5;
    var highDetail = distSq <= 64;
    var hVal = tileHash(tx, tz);
    var isSnowy = (weather === "snow");

    if (name === "water") {
      var wave = Math.sin(animTime * 2.5 + tx * 0.95 + tz * 0.75) * 0.028;
      var wy = -0.22 + wave;
      var wCol = ((tx + tz) & 1) ? "#1db4e6" : "#28c7e4";
      pushQuad(groundList, cam, [x0, wy, z0], [x1, wy, z0], [x1, wy, z1], [x0, wy, z1], wCol, "rgba(255,255,255,0.26)", 0.25);
      if (highDetail && (((tx * 7 + tz * 11) & 1) === 0)) {
        var sw = 0.24 + Math.sin(animTime * 3.1 + tx * 1.3) * 0.08;
        pushQuad(groundList, cam, [tx - sw, wy + 0.014, tz - 0.035], [tx + sw, wy + 0.014, tz - 0.035],
          [tx + sw, wy + 0.014, tz + 0.035], [tx - sw, wy + 0.014, tz + 0.035], "rgba(255,255,255,0.68)", null, 0.2);
      }
      return;
    }

    if (name === "lava") {
      var lWave = Math.sin(animTime * 2.8 + tx * 1.1 + tz * 0.9) * 0.03;
      var ly = -0.18 + lWave;
      var lCol = ((tx + tz) & 1) ? "#dc2626" : "#ea580c";
      pushQuad(groundList, cam, [x0, ly, z0], [x1, ly, z0], [x1, ly, z1], [x0, ly, z1], lCol, "rgba(253,224,71,0.35)", 0.24);
      if (highDetail) {
        var br = 0.16 + Math.sin(animTime * 3.6 + tx * 2 + tz) * 0.06;
        pushQuad(groundList, cam, [tx - br, ly + 0.015, tz - br], [tx + br, ly + 0.015, tz - br],
          [tx + br, ly + 0.015, tz + br], [tx - br, ly + 0.015, tz + br], "rgba(254,240,138,0.65)", null, 0.2);
      }
      return;
    }

    if (name === "bridge") {
      pushQuad(groundList, cam, [x0, -0.22, z0], [x1, -0.22, z0], [x1, -0.22, z1], [x0, -0.22, z1], "#22b8e6", null, 0.26);
      pushBox(objList, cam, x0, -0.05, z0, x1, 0.07, z1, {
        top: "#c08238", south: "#7c4d1a", north: "#693e12", east: "#8f5920", west: "#9e6628", edge: "#5c3610"
      });
      pushBox(objList, cam, x0 + 0.04, 0.07, z0 + 0.04, x0 + 0.14, 0.40, z0 + 0.14, { top: "#dfa65a", south: "#7c4d1a", north: "#693e12", east: "#8f5920", west: "#9e6628" });
      pushBox(objList, cam, x1 - 0.14, 0.07, z1 - 0.14, x1 - 0.04, 0.40, z1 - 0.04, { top: "#dfa65a", south: "#7c4d1a", north: "#693e12", east: "#8f5920", west: "#9e6628" });
      if (highDetail) {
        pushLine(objList, cam, [x0 + 0.09, 0.32, z0 + 0.09], [x1 - 0.09, 0.32, z0 + 0.09], "#d99b4e", 1.6, -0.04);
        pushLine(objList, cam, [x0 + 0.09, 0.32, z1 - 0.09], [x1 - 0.09, 0.32, z1 - 0.09], "#d99b4e", 1.6, -0.04);
      }
      return;
    }

    var gCol = tileColorPair(name, tx, tz, weather);
    var gStroke = (name === "grass" || name === "flower" || name === "road") ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
    pushQuad(groundList, cam, [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], gCol, gStroke, 0.16);
    if (highDetail && !isSnowy && (name === "grass" || name === "flower")) {
      if (((tx + tz) & 1) === 0) {
        pushTri(groundList, cam, [tx - 0.13, 0.006, tz - 0.07], [tx + 0.13, 0.006, tz - 0.07], [tx, 0.006, tz + 0.14], "rgba(220,255,150,0.22)", null, 0.14);
      }
      if (name === "grass" && hVal > 0.74) {
        var gSw = Math.sin(animTime * 2.4 + tx * 1.3 + tz) * 0.025;
        pushTri(objList, cam, [tx - 0.16, 0, tz + 0.08], [tx - 0.06, 0, tz + 0.08], [tx - 0.11 + gSw, 0.19, tz + 0.08], "#2ca83c", null, -0.01);
        pushTri(objList, cam, [tx + 0.05, 0, tz - 0.10], [tx + 0.15, 0, tz - 0.10], [tx + 0.10 - gSw, 0.17, tz - 0.10], "#44c24a", null, -0.01);
      }
    }

    if (highDetail && name === "road" && hVal > 0.52) {
      pushQuad(groundList, cam, [tx - 0.22, 0.008, tz - 0.14], [tx + 0.08, 0.008, tz - 0.14],
        [tx + 0.08, 0.008, tz + 0.12], [tx - 0.22, 0.008, tz + 0.12], "rgba(255,247,225,0.22)", null, 0.13);
    } else if (highDetail && (name === "star_floor" || name === "floor_crystal" || name === "floor_gold")) {
      var spk = 0.09 + Math.sin(animTime * 3 + tx + tz) * 0.04;
      var spCol = name === "floor_gold" ? "rgba(254,249,195,0.55)" : (name === "floor_crystal" ? "rgba(224,242,254,0.6)" : "rgba(253,224,71,0.55)");
      pushQuad(groundList, cam, [tx - spk, 0.012, tz - spk], [tx + spk, 0.012, tz - spk],
        [tx + spk, 0.012, tz + spk], [tx - spk, 0.012, tz + spk], spCol, null, 0.12);
    }

    if (name === "flower") {
      var sway = Math.sin(animTime * 2.8 + tx + tz) * 0.035;
      var fCols = ["#fde047", "#fb7185", "#ffffff", "#c084fc", "#fb923c"];
      var fc1 = fCols[(tx * 3 + tz * 5) % fCols.length];
      var fc2 = fCols[(tx * 5 + tz * 3 + 2) % fCols.length];
      pushLine(objList, cam, [tx - 0.16, 0, tz - 0.12], [tx - 0.16 + sway, 0.19, tz - 0.12], "#1f9d3a", 2.0, 0);
      pushOrb(objList, cam, tx - 0.16 + sway, 0.21, tz - 0.12, 0.11, fc1, null, "#fef08a", -0.02);
      pushLine(objList, cam, [tx + 0.15, 0, tz + 0.14], [tx + 0.15 - sway, 0.21, tz + 0.14], "#1f9d3a", 2.0, 0);
      pushOrb(objList, cam, tx + 0.15 - sway, 0.23, tz + 0.14, 0.12, fc2, null, "#fef08a", -0.02);
      if (highDetail) {
        pushOrb(objList, cam, tx + 0.02 + sway * 0.6, 0.16, tz - 0.18, 0.09, fCols[(tx + tz + 1) % fCols.length], null, "#fff", -0.01);
      }
    } else if (name === "tree") {
      pushQuad(groundList, cam, [tx - 0.36, 0.01, tz - 0.38], [tx + 0.42, 0.01, tz - 0.38],
        [tx + 0.42, 0.01, tz + 0.36], [tx - 0.36, 0.01, tz + 0.36], "rgba(18,62,28," + pal.shadowAlpha + ")", null, 0.12);
      var scaleH = 0.90 + hVal * 0.28;
      var wind = Math.sin(animTime * 1.9 + tx * 0.7 + tz * 0.5) * 0.026;
      pushBox(objList, cam, tx - 0.14, 0, tz - 0.14, tx + 0.14, 0.24, tz + 0.14, { top: "#9e602e", south: "#a66430", north: "#6e3e19", east: "#8a5022", west: "#ba763c" });
      pushBox(objList, cam, tx - 0.10, 0.24, tz - 0.10, tx + 0.10, 0.64 * scaleH, tz + 0.10, { top: "#9e602e", south: "#b06d36", north: "#73411a", east: "#925525", west: "#c47f45" });
      var isSakuraTree = (weather === "sakura" && hVal > 0.55);
      var isPineTree = (!isSakuraTree && hVal >= 0.66);
      if (isPineTree) {
        var l1S = isSnowy ? "#2f7a58" : "#228b44", l1E = isSnowy ? "#235f44" : "#187035", l1N = "#125027", l1W = isSnowy ? "#3c946b" : "#30a653";
        var l2S = isSnowy ? "#dbeafe" : "#2ca64e", l2E = isSnowy ? "#bfdbfe" : "#1f853d", l2N = isSnowy ? "#93c5fd" : "#16682f", l2W = isSnowy ? "#ffffff" : "#3ec25f";
        var l3S = isSnowy ? "#ffffff" : "#44c95e", l3E = isSnowy ? "#e2e8f0" : "#30a64a", l3N = isSnowy ? "#cbd5e1" : "#228538", l3W = isSnowy ? "#ffffff" : "#62e074";
        pushPyramid(objList, cam, tx + wind * 0.6, 0.46 * scaleH, tz, 0.48, 0.48, 0.68 * scaleH, l1S, l1E, l1N, l1W, "rgba(0,0,0,0.09)");
        pushPyramid(objList, cam, tx + wind * 1.1, 0.84 * scaleH, tz, 0.37, 0.37, 0.58 * scaleH, l2S, l2E, l2N, l2W, "rgba(0,0,0,0.08)");
        if (highDetail) pushPyramid(objList, cam, tx + wind * 1.5, 1.18 * scaleH, tz, 0.24, 0.24, 0.44 * scaleH, l3S, l3E, l3N, l3W, null);
      } else {
        // 丸みのある広葉樹＆リンゴ/オレンジ果樹（添付資料テイスト）
        var cFill = isSakuraTree ? "#f9a8d4" : (isSnowy ? "#e2f2ff" : "#32bd44");
        var cShade = isSakuraTree ? "#db2777" : (isSnowy ? "#94b8d8" : "#167a2c");
        var cHi = isSakuraTree ? "#fdf2f8" : (isSnowy ? "#ffffff" : "#78ee63");
        var cyBase = 0.84 * scaleH;
        pushOrb(objList, cam, tx - 0.22 + wind * 0.8, cyBase, tz + 0.04, 0.34, cFill, cShade, cHi, 0.01);
        pushOrb(objList, cam, tx + 0.22 + wind * 0.8, cyBase, tz - 0.04, 0.34, cFill, cShade, cHi, 0.01);
        pushOrb(objList, cam, tx + wind * 1.1, cyBase + 0.26 * scaleH, tz, 0.39, cFill, cShade, cHi, -0.02);
        if (highDetail && !isSakuraTree && !isSnowy && hVal < 0.44) {
          var frCol = hVal < 0.28 ? "#ef4444" : "#fb923c";
          var frShade = hVal < 0.28 ? "#991b1b" : "#c2410c";
          pushOrb(objList, cam, tx - 0.20 + wind, cyBase + 0.08, tz + 0.26, 0.095, frCol, frShade, "#ffe4e6", -0.06);
          pushOrb(objList, cam, tx + 0.18 + wind, cyBase + 0.22, tz + 0.24, 0.095, frCol, frShade, "#ffe4e6", -0.06);
          pushOrb(objList, cam, tx + 0.02 + wind, cyBase - 0.02, tz + 0.30, 0.090, frCol, frShade, "#ffe4e6", -0.06);
        }
      }
    } else if (name === "mountain") {
      var mh = 1.42 + hVal * 0.48;
      var ox = (hVal - 0.5) * 0.14;
      pushPyramid(objList, cam, tx + ox, 0, tz, 0.55, 0.55, mh, "#8a817a", "#665f59", "#4a4541", "#9e948c", "rgba(0,0,0,0.20)");
      if (highDetail) {
        pushPyramid(objList, cam, tx - ox * 1.2 + (hVal > 0.5 ? 0.22 : -0.22), 0, tz + 0.16, 0.34, 0.34, mh * 0.64, "#756d67", "#57514c", "#403c38", "#877f78", "rgba(0,0,0,0.15)");
      }
      pushPyramid(objList, cam, tx + ox, mh * 0.68, tz, 0.21, 0.21, mh * 0.35, "#ffffff", "#e2e8f0", "#cbd5e1", "#f8fafc", null, -0.02);
    } else if (name === "wall_wood") {
      pushBox(objList, cam, x0, 0, z0, x1, 1.22, z1, { top: "#a8723e", south: "#be8850", north: "#7d4f25", east: "#9b6736", west: "#ca945b", edge: "rgba(35,20,8,0.32)" });
      if (highDetail) pushFacadeDetails(objList, cam, x0, 0, z0, x1, 1.22, z1, "wood", pal.warmWindows, null);
    } else if (name === "wall_stone" || name === "wall_dark" || name === "wall_crystal" || name === "wall_abyss" || name === "wall_gold") {
      var wPal = name === "wall_dark"    ? { top: "#475569", south: "#334155", north: "#1e293b", east: "#263244", west: "#3f4e63", edge: "#0f172a", cap: "#64748b", fk: "stone" }
               : name === "wall_crystal" ? { top: "#7dd3fc", south: "#38bdf8", north: "#0284c7", east: "#0ea5e9", west: "#bae6fd", edge: "#e0f2fe", cap: "#e0f2fe", fk: "crystal" }
               : name === "wall_abyss"   ? { top: "#581c87", south: "#3b0764", north: "#1e1b4b", east: "#2e1065", west: "#4c1d95", edge: "#a855f7", cap: "#7e22ce", fk: "stone" }
               : name === "wall_gold"    ? { top: "#fef08a", south: "#eab308", north: "#a16207", east: "#ca8a04", west: "#facc15", edge: "#713f12", cap: "#fef9c3", fk: "gold" }
               :                           { top: "#9aa8ba", south: "#718096", north: "#4a5568", east: "#5d6b80", west: "#8292a8", edge: "rgba(15,23,42,0.35)", cap: "#cbd5e1", fk: "stone" };
      pushBox(objList, cam, x0, 0, z0, x1, 1.32, z1, wPal);
      if (highDetail) {
        pushBox(objList, cam, x0 - 0.03, 1.26, z0 - 0.03, x1 + 0.03, 1.36, z1 + 0.03, {
          top: wPal.cap, south: wPal.top, north: wPal.north, east: wPal.east, west: wPal.west
        }, -0.02);
        pushFacadeDetails(objList, cam, x0, 0, z0, x1, 1.26, z1, wPal.fk, pal.warmWindows, null);
      }
    } else if (name === "roof_red" || name === "roof_blue" || name === "roof_gold") {
      var isRed = (name === "roof_red"), isGold = (name === "roof_gold");
      pushBox(objList, cam, x0 + 0.02, 0, z0 + 0.02, x1 - 0.02, 0.94, z1 - 0.02, {
        top: isGold ? "#d97706" : (isRed ? "#dc2626" : "#1d78d8"),
        south: isGold ? "#fef9c3" : "#fff9eb", north: isGold ? "#fde047" : "#e2d4bc",
        east: isGold ? "#fef08a" : "#f2e5ce", west: "#ffffff", edge: "rgba(92,64,51,0.22)"
      });
      if (highDetail) pushFacadeDetails(objList, cam, x0 + 0.02, 0, z0 + 0.02, x1 - 0.02, 0.94, z1 - 0.02, "house", pal.warmWindows, glowList);
      var rS = isSnowy && !isGold ? "#eef8ff" : (isGold ? "#f59e0b" : (isRed ? "#ef4444" : "#2596ef"));
      var rE = isSnowy && !isGold ? "#cfe6f8" : (isGold ? "#d97706" : (isRed ? "#dc2626" : "#1d78d8"));
      var rN = isSnowy && !isGold ? "#a5c8e8" : (isGold ? "#b45309" : (isRed ? "#b91c1c" : "#1e56a0"));
      var rW = isSnowy && !isGold ? "#ffffff" : (isGold ? "#fde047" : (isRed ? "#f87171" : "#52b6ff"));
      pushPyramid(objList, cam, tx, 0.91, tz, 0.60, 0.60, 0.74, rS, rE, rN, rW, "rgba(70,40,25,0.18)");
      if (highDetail) {
        var tileHL = isGold ? "rgba(254,249,195,0.68)" : (isRed ? "rgba(255,228,230,0.48)" : "rgba(224,242,254,0.52)");
        pushLine(objList, cam, [tx - 0.35, 1.22, tz + 0.35], [tx + 0.35, 1.22, tz + 0.35], tileHL, 1.2, -0.05);
        pushLine(objList, cam, [tx - 0.19, 1.44, tz + 0.19], [tx + 0.19, 1.44, tz + 0.19], tileHL, 1.0, -0.05);
        pushBox(objList, cam, tx - 0.08, 1.58, tz - 0.08, tx + 0.08, 1.68, tz + 0.08, { top: "#fef08a", south: "#f59e0b", north: "#b45309", east: "#d97706", west: "#fde047" });
        if (hVal > 0.58 && !isGold) {
          pushBox(objList, cam, tx + 0.18, 1.20, tz - 0.24, tx + 0.32, 1.64, tz - 0.10, { top: "#9a5b38", south: "#c27852", north: "#7c462a", east: "#a66341", west: "#d68c65" });
          var smY = 1.74 + ((animTime * 0.45 + hVal) % 0.65);
          var smX = tx + 0.25 + Math.sin(animTime * 2 + tx) * 0.08;
          pushOrb(objList, cam, smX, smY, tz - 0.17, 0.11, "rgba(255,255,255,0.72)", null, null, -0.05);
        }
      }
    } else if (name === "tower_b" || name === "tower_g" || name === "tower_y") {
      var tS = name === "tower_b" ? "#2563eb" : (name === "tower_g" ? "#16a34a" : "#eab308");
      var tE = name === "tower_b" ? "#1d4ed8" : (name === "tower_g" ? "#15803d" : "#ca8a04");
      var tN = name === "tower_b" ? "#1e3a8a" : (name === "tower_g" ? "#166534" : "#a16207");
      pushBox(objList, cam, x0 + 0.08, 0, z0 + 0.08, x1 - 0.08, 1.55, z1 - 0.08, { top: "#e2e8f0", south: "#cbd5e1", north: "#94a3b8", east: "#b0bac9", west: "#e2e8f0", edge: "#475569" });
      pushPyramid(objList, cam, tx, 1.55, tz, 0.48, 0.48, 0.85, tS, tE, tN, tS, "rgba(15,23,42,0.25)");
    } else if (name === "monument_p" || name === "monument_l" || name === "monument_u") {
      var mCol = name === "monument_p" ? "#f472b6" : (name === "monument_l" ? "#38bdf8" : "#c084fc");
      pushBox(objList, cam, tx - 0.34, 0, tz - 0.34, tx + 0.34, 0.28, tz + 0.34, { top: "#e2e8f0", south: "#94a3b8", north: "#64748b", east: "#7c8ca1", west: "#cbd5e1" });
      pushBox(objList, cam, tx - 0.20, 0.28, tz - 0.20, tx + 0.20, 1.15, tz + 0.20, { top: mCol, south: "#cbd5e1", north: "#64748b", east: "#94a3b8", west: "#e2e8f0", edge: mCol });
      var mBob = 1.24 + Math.sin(animTime * 2.8 + tx) * 0.08;
      pushPyramid(objList, cam, tx, mBob, tz, 0.18, 0.18, 0.34, mCol, mCol, "#ffffff", mCol, "#ffffff");
    } else if (name === "bookshelf") {
      pushBox(objList, cam, x0 + 0.06, 0, z0 + 0.14, x1 - 0.06, 1.12, z1 - 0.14, { top: "#92400e", south: "#78350f", north: "#5c280b", east: "#6b2f0d", west: "#a16207", edge: "#451a03" });
      if (highDetail) {
        pushLine(objList, cam, [x0 + 0.12, 0.38, z1 - 0.12], [x1 - 0.12, 0.38, z1 - 0.12], "#ef4444", 2.2, -0.05);
        pushLine(objList, cam, [x0 + 0.12, 0.68, z1 - 0.12], [x1 - 0.12, 0.68, z1 - 0.12], "#3b82f6", 2.2, -0.05);
        pushLine(objList, cam, [x0 + 0.12, 0.94, z1 - 0.12], [x1 - 0.12, 0.94, z1 - 0.12], "#22c55e", 2.2, -0.05);
      }
    } else if (name === "desk" || name === "counter") {
      var dh = name === "counter" ? 0.66 : 0.56;
      pushBox(objList, cam, x0 + 0.04, 0, z0 + 0.08, x1 - 0.04, dh, z1 - 0.08, { top: "#d99b4e", south: "#92400e", north: "#78350f", east: "#854d0e", west: "#b45309", edge: "#451a03" });
    } else if (name === "altar") {
      pushBox(objList, cam, x0 + 0.08, 0, z0 + 0.12, x1 - 0.08, 0.72, z1 - 0.12, { top: "#f8fafc", south: "#cbd5e1", north: "#64748b", east: "#94a3b8", west: "#e2e8f0", edge: "#eab308" });
      pushBox(objList, cam, tx - 0.14, 0.72, tz - 0.14, tx + 0.14, 0.88, tz + 0.14, { top: "#fde047", south: "#eab308", north: "#a16207", east: "#ca8a04", west: "#facc15" });
    } else if (name === "throne") {
      pushBox(objList, cam, tx - 0.34, 0, tz - 0.28, tx + 0.34, 0.48, tz + 0.28, { top: "#dc2626", south: "#eab308", north: "#a16207", east: "#ca8a04", west: "#facc15" });
      pushBox(objList, cam, tx - 0.34, 0.48, tz - 0.28, tx + 0.34, 1.32, tz - 0.10, { top: "#fef08a", south: "#b91c1c", north: "#a16207", east: "#ca8a04", west: "#facc15", edge: "#fde047" });
    } else if (name === "door") {
      pushBox(objList, cam, tx - 0.42, 0, tz - 0.11, tx + 0.42, 1.04, tz + 0.11, { top: "#cbd5e1", south: "#94a3b8", north: "#64748b", east: "#64748b", west: "#cbd5e1" });
      pushBox(objList, cam, tx - 0.31, 0, tz - 0.13, tx + 0.31, 0.94, tz + 0.13, { top: "#78350f", south: "#9a4a12", north: "#78350f", east: "#78350f", west: "#b45309", edge: "#451a03" }, -0.03);
      if (highDetail) pushBox(objList, cam, tx + 0.14, 0.42, tz + 0.12, tx + 0.22, 0.50, tz + 0.17, { top: "#fef08a", south: "#facc15", north: "#ca8a04", east: "#eab308", west: "#fef08a" }, -0.05);
    } else if (name === "gate") {
      pushBox(objList, cam, x0 + 0.03, 0, tz - 0.16, x0 + 0.26, 1.48, tz + 0.16, { top: "#cbd5e1", south: "#718096", north: "#4a5568", east: "#5d6b80", west: "#94a3b8" });
      pushBox(objList, cam, x1 - 0.26, 0, tz - 0.16, x1 - 0.03, 1.48, tz + 0.16, { top: "#cbd5e1", south: "#718096", north: "#4a5568", east: "#5d6b80", west: "#94a3b8" });
      pushBox(objList, cam, x0 - 0.04, 1.24, tz - 0.18, x1 + 0.04, 1.56, tz + 0.18, { top: "#e2e8f0", south: "#718096", north: "#4a5568", east: "#5d6b80", west: "#94a3b8", edge: "#334155" });
    } else if (name === "sign") {
      pushBox(objList, cam, tx - 0.06, 0, tz - 0.06, tx + 0.06, 0.48, tz + 0.06, { top: "#78350f", south: "#78350f", north: "#5c280b", east: "#6b2f0d", west: "#8a4215" });
      pushBox(objList, cam, tx - 0.34, 0.44, tz - 0.08, tx + 0.34, 0.84, tz + 0.08, { top: "#f59e0b", south: "#fbbf24", north: "#b45309", east: "#d97706", west: "#fcd34d", edge: "#78350f" });
    } else if (name === "bed") {
      pushBox(objList, cam, x0 + 0.08, 0, z0 + 0.06, x1 - 0.08, 0.34, z1 - 0.06, { top: "#ef4444", south: "#92400e", north: "#78350f", east: "#78350f", west: "#92400e" });
      pushBox(objList, cam, x0 + 0.15, 0.34, z0 + 0.10, x1 - 0.15, 0.46, z0 + 0.36, { top: "#ffffff", south: "#e2e8f0", north: "#cbd5e1", east: "#e2e8f0", west: "#ffffff" });
    } else if (name === "stairs_up" || name === "stairs_down") {
      for (var stp = 0; stp < 4; stp++) {
        var sh = (name === "stairs_up") ? (0.12 * (stp + 1)) : (0.12 * (4 - stp));
        var sz0 = z0 + stp * 0.25, sz1 = sz0 + 0.25;
        pushBox(objList, cam, x0 + 0.04, 0, sz0, x1 - 0.04, sh, sz1, { top: "#e2e8f0", south: "#64748b", north: "#475569", east: "#64748b", west: "#94a3b8" });
      }
    } else if (name === "town_ent" || name === "shrine_ent" || name === "castle_ent" || name === "portal" || name === "portal_gold") {
      var isPortal = (name === "portal" || name === "portal_gold");
      var isGoldP  = (name === "portal_gold" || name === "castle_ent");
      var glowCol  = name === "shrine_ent" ? "rgba(167,139,250,0.74)"
                   : name === "portal"     ? "rgba(56,189,248,0.78)"
                   :                         "rgba(251,191,36,0.76)";
      var rPulse = (isPortal ? 0.38 : 0.34) + Math.sin(animTime * 3.8) * 0.06;
      pushQuad(groundList, cam, [tx - rPulse, 0.03, tz - rPulse], [tx + rPulse, 0.03, tz - rPulse],
        [tx + rPulse, 0.03, tz + rPulse], [tx - rPulse, 0.03, tz + rPulse], glowCol, "#fef08a", 0.05);
      if (!isPortal) {
        var pH = name === "castle_ent" ? 1.38 : 1.05;
        pushBox(objList, cam, x0 + 0.04, 0, tz - 0.09, x0 + 0.19, pH, tz + 0.09, { top: "#f1f5f9", south: "#94a3b8", north: "#64748b", east: "#64748b", west: "#cbd5e1" });
        pushBox(objList, cam, x1 - 0.19, 0, tz - 0.09, x1 - 0.04, pH, tz + 0.09, { top: "#f1f5f9", south: "#94a3b8", north: "#64748b", east: "#64748b", west: "#cbd5e1" });
      }
      if (highDetail) {
        var cryY = (isPortal ? 0.48 : 1.05) + Math.sin(animTime * 3.2) * 0.10;
        pushPyramid(objList, cam, tx, cryY, tz, 0.17, 0.17, 0.32,
          isGoldP ? "#fde047" : (name === "portal" ? "#38bdf8" : "#c084fc"),
          isGoldP ? "#eab308" : (name === "portal" ? "#0284c7" : "#9333ea"),
          isGoldP ? "#ca8a04" : (name === "portal" ? "#0369a1" : "#7e22ce"),
          isGoldP ? "#fef08a" : (name === "portal" ? "#7dd3fc" : "#d8b4fe"), "#ffffff");
      }
    }
  }

  function getOutlinedSprite(srcCanvas, cacheKey, outlineHex) {
    if (!srcCanvas) return null;
    if (outlinedCache.has(cacheKey)) return outlinedCache.get(cacheKey);
    try {
      var sw = srcCanvas.width || 16;
      var sh = srcCanvas.height || 16;
      var out = document.createElement("canvas");
      out.width = sw + 2;
      out.height = sh + 2;
      var g = out.getContext && out.getContext("2d");
      if (!g || typeof g.drawImage !== "function") return srcCanvas;

      var tmp = document.createElement("canvas");
      tmp.width = sw; tmp.height = sh;
      var tg = tmp.getContext && tmp.getContext("2d");
      if (tg && typeof tg.drawImage === "function") {
        tg.drawImage(srcCanvas, 0, 0, sw, sh);
        tg.globalCompositeOperation = "source-in";
        tg.fillStyle = outlineHex || "rgba(15,23,42,0.88)";
        tg.fillRect(0, 0, sw, sh);
        var offs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
        for (var i = 0; i < offs.length; i++) g.drawImage(tmp, 1 + offs[i][0], 1 + offs[i][1]);
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(srcCanvas, 1, 1, sw, sh);
      if (outlinedCache.size > 240) outlinedCache.clear();
      outlinedCache.set(cacheKey, out);
      return out;
    } catch (_) {
      return srcCanvas;
    }
  }

  function resolveCharCanvas(candidates, dir, step, outlineHex) {
    if (!SL.Sprites || typeof SL.Sprites.getChar !== "function") return null;
    var viewDir = resolveViewDir(dir || "down", yaw);
    for (var i = 0; i < candidates.length; i++) {
      var k = candidates[i];
      if (!k) continue;
      try {
        var cv = SL.Sprites.getChar(k, viewDir, step || 0);
        if (cv && (cv.width > 0 || cv.tagName === "CANVAS")) {
          var ck = String(k) + "|" + viewDir + "|" + (step || 0) + "|" + (outlineHex || "");
          return getOutlinedSprite(cv, ck, outlineHex);
        }
      } catch (_) { void _; }
    }
    return null;
  }

  function pushBillboard(list, cam, wx, wy, wz, img, fallbackColor, label, scaleMul, bobY, isHero, isNpc) {
    if (!isFinite(wx) || !isFinite(wy) || !isFinite(wz)) return;
    var base = project(cam, wx, wy, wz);
    if (!base) return;
    var sizePx = base.s * (scaleMul || 1.18);
    if (sizePx < 5 || sizePx > cam.H * 1.45) return;
    list.push({
      type: "billboard",
      z: base.z - 0.10,
      x: base.x,
      y: base.y,
      size: sizePx,
      bob: (bobY || 0) * base.s,
      img: img,
      color: fallbackColor || "#38bdf8",
      label: label || "",
      isHero: !!isHero,
      isNpc: !!isNpc
    });
  }

  function drawSkyAndAtmosphere(g, W, H, pal, phase, env) {
    var grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal.sky0);
    grad.addColorStop(0.36, pal.sky1);
    grad.addColorStop(0.66, pal.sky2);
    grad.addColorStop(1, pal.sky3);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    if (env.isIndoor) return;

    if (pal.starAlpha > 0.05) {
      var starCount = Math.min(nightStars.length, Math.max(8, Math.round(40 * clamp(tuning.glowStrength, 0.25, 1.2))));
      for (var i = 0; i < starCount; i++) {
        var st = nightStars[i];
        var sx = ((st.u * W - yaw * W * 0.25) % W + W) % W;
        var sy = st.v * H;
        var tw = 0.55 + 0.45 * Math.sin(animTime * 2.6 + st.ph);
        g.fillStyle = rgbaStr(248, 250, 252, pal.starAlpha * tw);
        g.beginPath(); g.arc(sx, sy, st.r, 0, Math.PI * 2); g.fill();
      }
    }

    if (mode === "tps") {
      var horY = H * 0.42;
      var sunX = W * 0.5 + Math.sin(-yaw + 0.55) * W * 0.46;
      var sunY = (phase === "evening" || phase === "morning") ? H * 0.28 : H * 0.16;

      if (phase === "night" || env.isDark) {
        var mg = g.createRadialGradient(sunX, sunY, 3, sunX, sunY, H * 0.13);
        mg.addColorStop(0, pal.sunCol);
        mg.addColorStop(0.35, "rgba(226,232,240,0.32)");
        mg.addColorStop(1, "rgba(226,232,240,0)");
        g.fillStyle = mg;
        g.beginPath(); g.arc(sunX, sunY, H * 0.13, 0, Math.PI * 2); g.fill();
      } else {
        var sg = g.createRadialGradient(sunX, sunY, 2, sunX, sunY, H * 0.19);
        sg.addColorStop(0, pal.sunCol);
        sg.addColorStop(0.38, phase === "evening" ? "rgba(251,146,60,0.48)" : "rgba(253,224,71,0.44)");
        sg.addColorStop(1, "rgba(253,224,71,0)");
        g.fillStyle = sg;
        g.beginPath(); g.arc(sunX, sunY, H * 0.19, 0, Math.PI * 2); g.fill();

        g.fillStyle = phase === "evening" ? "rgba(254,220,185,0.68)" : "rgba(255,255,255,0.82)";
        for (var ci = 0; ci < 6; ci++) {
          var cxp = ((ci * 0.23 * W - yaw * W * 0.36 + animTime * 7) % (W + 200) + (W + 200)) % (W + 200) - 100;
          var cyp = H * (0.10 + (ci % 3) * 0.058);
          var cr = H * 0.030;
          g.beginPath();
          g.arc(cxp - cr * 1.15, cyp + cr * 0.15, cr * 0.82, 0, Math.PI * 2);
          g.arc(cxp, cyp - cr * 0.22, cr * 1.12, 0, Math.PI * 2);
          g.arc(cxp + cr * 1.15, cyp + cr * 0.12, cr * 0.86, 0, Math.PI * 2);
          g.fill();
        }
      }

      g.fillStyle = pal.hill;
      g.beginPath();
      g.moveTo(0, horY + H * 0.16);
      for (var hx = 0; hx <= W; hx += Math.max(16, W / 24)) {
        var ang = (hx / W) * 6.283 + yaw * 2.0;
        var peak = Math.sin(ang * 1.5) * H * 0.046 + Math.cos(ang * 3.1) * H * 0.025;
        g.lineTo(hx, horY - peak);
      }
      g.lineTo(W, horY + H * 0.16);
      g.closePath();
      g.fill();
    }
  }

  function drawWeatherAndLighting(g, cam, W, H, pal, weather, glowList, heroScreen) {
    var dMul = tuning.particleDensity;
    var oMul = tuning.weatherOpacity;
    var gMul = tuning.glowStrength;

    if (pal.tint) {
      g.fillStyle = pal.tint;
      g.fillRect(0, 0, W, H);
    }

    if (weather === "rain") {
      g.fillStyle = rgbaStr(30, 58, 95, 0.15 * oMul);
      g.fillRect(0, 0, W, H);
    } else if (weather === "snow") {
      g.fillStyle = rgbaStr(224, 242, 254, 0.08 * oMul);
      g.fillRect(0, 0, W, H);
    }

    if (pal.warmWindows && gMul > 0.02 && glowList.length > 0) {
      var wA0 = clamp(0.42 * gMul, 0, 0.85);
      var wA1 = clamp(0.16 * gMul, 0, 0.45);
      for (var gi = 0; gi < glowList.length; gi++) {
        var gl = glowList[gi];
        var wg = g.createRadialGradient(gl.x, gl.y, 1, gl.x, gl.y, gl.r);
        wg.addColorStop(0, rgbaStr(254, 240, 138, wA0));
        wg.addColorStop(0.5, rgbaStr(251, 191, 36, wA1));
        wg.addColorStop(1, "rgba(251,191,36,0)");
        g.fillStyle = wg;
        g.beginPath(); g.arc(gl.x, gl.y, gl.r, 0, Math.PI * 2); g.fill();
      }
    }
    if (pal.lanternAlpha > 0.02 && heroScreen) {
      var lr = clamp(heroScreen.s * 2.1 * (0.75 + gMul * 0.25), 44, Math.min(W, H) * 0.46);
      var lg = g.createRadialGradient(heroScreen.x, heroScreen.y - heroScreen.s * 0.3, 4, heroScreen.x, heroScreen.y, lr);
      lg.addColorStop(0, rgbaStr(254, 243, 199, pal.lanternAlpha));
      lg.addColorStop(0.45, rgbaStr(251, 191, 36, pal.lanternAlpha * 0.35));
      lg.addColorStop(1, "rgba(251,191,36,0)");
      g.fillStyle = lg;
      g.beginPath(); g.arc(heroScreen.x, heroScreen.y, lr, 0, Math.PI * 2); g.fill();
    }

    if (weather === "rain") {
      var rainCnt = Math.min(MAX_PARTICLES, Math.max(10, Math.round(64 * dMul)));
      g.strokeStyle = rgbaStr(186, 230, 253, 0.62 * oMul);
      g.lineWidth = clamp(1.15 * (0.85 + oMul * 0.2), 0.9, 1.9);
      g.beginPath();
      for (var ri = 0; ri < rainCnt; ri++) {
        var rp = weatherParticles[ri];
        var rx = (((rp.ox + 0.5) * W + animTime * 68) % W + W) % W;
        var ry = ((rp.oy * H + animTime * 540 * rp.sp) % H + H) % H;
        var len = 12 + rp.sz * 10;
        g.moveTo(rx, ry);
        g.lineTo(rx - 4, ry + len);
      }
      g.stroke();

      var splCnt = Math.min(20, Math.max(4, Math.round(12 * dMul)));
      g.strokeStyle = rgbaStr(224, 242, 254, 0.45 * oMul);
      g.lineWidth = 1.0;
      for (var rj = 0; rj < splCnt; rj++) {
        var spT = (animTime * 2.1 + rj * 0.37) % 1;
        var wx = smoothX + weatherParticles[rj].ox * 13;
        var wz = smoothY + weatherParticles[rj].oz * 13;
        var wp = project(cam, wx, 0.02, wz);
        if (wp && wp.x >= 0 && wp.x <= W && wp.y >= 0 && wp.y <= H) {
          var rr = spT * clamp(wp.s * 0.22, 4, 14);
          g.beginPath();
          g.ellipse(wp.x, wp.y, rr, rr * 0.42, 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
    } else if (weather === "snow") {
      var snowCnt = Math.min(MAX_PARTICLES, Math.max(10, Math.round(56 * dMul)));
      var snColA = rgbaStr(255, 255, 255, 0.86 * oMul);
      var snColB = rgbaStr(224, 242, 254, 0.72 * oMul);
      for (var si2 = 0; si2 < snowCnt; si2++) {
        var sp2 = weatherParticles[si2];
        var sx = smoothX + sp2.ox * 15 + Math.sin(animTime * 1.4 + sp2.ph) * 0.8;
        var sz = smoothY + sp2.oz * 15 + Math.cos(animTime * 1.1 + sp2.ph) * 0.6;
        var sy = 3.2 - ((sp2.oy * 3.2 + animTime * sp2.sp * 1.1) % 3.2);
        var p = project(cam, sx, sy, sz);
        if (p && p.x >= -10 && p.x <= W + 10 && p.y >= -10 && p.y <= H + 10) {
          var sr = clamp(p.s * 0.038 * sp2.sz, 1.4, 5.2);
          g.fillStyle = (si2 & 1) ? snColA : snColB;
          g.beginPath(); g.arc(p.x, p.y, sr, 0, Math.PI * 2); g.fill();
        }
      }
    } else if (weather === "sakura") {
      var sakCnt = Math.min(MAX_PARTICLES, Math.max(8, Math.round(44 * dMul)));
      var petalCols = [
        rgbaStr(251, 207, 232, 0.88 * oMul),
        rgbaStr(249, 168, 212, 0.84 * oMul),
        rgbaStr(255, 241, 242, 0.86 * oMul)
      ];
      for (var ki = 0; ki < sakCnt; ki++) {
        var kp = weatherParticles[ki];
        var kx = smoothX + kp.ox * 15 + Math.sin(animTime * 1.8 + kp.ph) * 1.1 + ((animTime * 0.45) % 4) - 2;
        var kz = smoothY + kp.oz * 15 + Math.cos(animTime * 1.5 + kp.ph) * 0.8;
        var ky = 3.0 - ((kp.oy * 3.0 + animTime * kp.sp * 0.95) % 3.0);
        var pp = project(cam, kx, ky, kz);
        if (pp && pp.x >= -12 && pp.x <= W + 12 && pp.y >= -12 && pp.y <= H + 12) {
          var pr = clamp(pp.s * 0.046 * kp.sz, 2.0, 6.2);
          g.save();
          g.translate(pp.x, pp.y);
          g.rotate(animTime * 2.2 + kp.ph);
          g.fillStyle = petalCols[ki % petalCols.length];
          g.beginPath();
          g.ellipse(0, 0, pr, pr * 0.52, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }
    } else if (weather === "starlight") {
      var stCnt = Math.min(MAX_PARTICLES, Math.max(8, Math.round(42 * dMul)));
      var stCols = [
        rgbaStr(254, 240, 138, 0.76 * oMul),
        rgbaStr(196, 181, 253, 0.74 * oMul),
        rgbaStr(125, 211, 252, 0.74 * oMul)
      ];
      for (var ti = 0; ti < stCnt; ti++) {
        var tp = weatherParticles[ti];
        var tx2 = smoothX + tp.ox * 15 + Math.sin(animTime * 1.2 + tp.ph) * 0.35;
        var tz2 = smoothY + tp.oz * 15;
        var ty2 = ((tp.oy * 2.8 + animTime * tp.sp * 0.55) % 2.8) + 0.1;
        var tpj = project(cam, tx2, ty2, tz2);
        if (tpj && tpj.x >= 0 && tpj.x <= W && tpj.y >= 0 && tpj.y <= H) {
          var tr = clamp(tpj.s * 0.036 * tp.sz, 1.5, 4.4);
          g.fillStyle = stCols[ti % stCols.length];
          g.beginPath(); g.arc(tpj.x, tpj.y, tr, 0, Math.PI * 2); g.fill();
        }
      }
    } else {
      var clrCnt = Math.min(64, Math.max(6, Math.round(24 * dMul)));
      g.fillStyle = rgbaStr(254, 249, 195, 0.44 * oMul);
      for (var mi = 0; mi < clrCnt; mi++) {
        var mp = weatherParticles[mi];
        var mx = smoothX + mp.ox * 14;
        var mz = smoothY + mp.oz * 14;
        var my = ((mp.oy * 2.4 + animTime * mp.sp * 0.22) % 2.4) + 0.18;
        var mpj = project(cam, mx, my, mz);
        if (mpj && mpj.x >= 0 && mpj.x <= W && mpj.y >= 0 && mpj.y <= H) {
          var mr = clamp(mpj.s * 0.028, 1.2, 3.4);
          g.beginPath(); g.arc(mpj.x, mpj.y, mr, 0, Math.PI * 2); g.fill();
        }
      }
    }

    var fogH = H * (mode === "tps" ? 0.28 : 0.14);
    var topFog = g.createLinearGradient(0, 0, 0, fogH);
    topFog.addColorStop(0, pal.topFog);
    topFog.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = topFog;
    g.fillRect(0, 0, W, fogH);

    var botVig = g.createLinearGradient(0, H * 0.84, 0, H);
    botVig.addColorStop(0, "rgba(15,23,42,0)");
    botVig.addColorStop(1, "rgba(15,23,42,0.26)");
    g.fillStyle = botVig;
    g.fillRect(0, H * 0.84, W, H * 0.16);
  }

  function isVisibleOverlay(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : el.style;
      return cs && cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity || "1") > 0;
    } catch (_) {
      return el.style && el.style.display !== "none" && el.style.display !== "";
    }
  }

  function isFieldActive() {
    if (SL.Engine && typeof SL.Engine.isInTitle === "function" && SL.Engine.isInTitle()) return false;
    if (isVisibleOverlay("title-overlay")) return false;
    if (isVisibleOverlay("battle-overlay")) return false;
    if (!SL.State || typeof SL.State.get !== "function" || !SL.Maps || typeof SL.Maps.get !== "function") return false;
    var st = SL.State.get();
    if (!st || !st.mapId) return false;
    return !!SL.Maps.get(st.mapId);
  }

  function syncBattle3DStyle() {
    var b = document.getElementById("battle-overlay");
    if (!b || !b.classList) return;
    b.classList.remove("sl-v15-time-evening", "sl-v15-time-night");
    if (mode !== "2d") {
      b.classList.add("sl-v15-3d-battle");
      if (tuning.lightStrength > 0.1) {
        var ph = getEffectiveTimePhase();
        if (ph === "evening") b.classList.add("sl-v15-time-evening");
        else if (ph === "night") b.classList.add("sl-v15-time-night");
      }
    } else {
      b.classList.remove("sl-v15-3d-battle");
    }
  }

  function renderFrame(dt) {
    if (!canvas3d || !ctx3d) return false;
    if (timeMode === "auto") {
      dayClock = (dayClock + (dt * tuning.daySpeed) / 160) % 1;
    }
    syncBattle3DStyle();

    var active = isFieldActive();
    if (uiWrap) uiWrap.style.display = (active && mode !== "2d") ? "flex" : "none";

    if (!active || mode === "2d") {
      canvas3d.style.display = "none";
      if (tunePanel) tunePanel.style.display = "none";
      return false;
    }

    if (tunePanel) tunePanel.style.display = panelOpen ? "block" : "none";
    canvas3d.style.display = "block";

    /* V15_3D_PERF_RES: リサイズキャッシュ + dpr上限1.5 + 動的解像度スケール */
    var rect = refreshCanvasRect(false);
    var dpr = Math.min(1.5, Number(window.devicePixelRatio) || 1) * _perfResScale;
    var targetW = Math.max(300, Math.min(840, Math.round((rect.width || 640) * dpr)));
    var targetH = Math.max(220, Math.min(630, Math.round((rect.height || 480) * dpr)));
    if (Math.abs(canvas3d.width - targetW) >= 8 || Math.abs(canvas3d.height - targetH) >= 8) {
      canvas3d.width = targetW;
      canvas3d.height = targetH;
    }

    var st = SL.State.get();
    var mapObj = SL.Maps.get(st.mapId);
    if (!mapObj || !Array.isArray(mapObj.grid) || !mapObj.grid.length) return false;

    var _mrs3d = window.SL && window.SL._moveRenderState;
    var rawX = (_mrs3d && typeof _mrs3d.worldX === "number") ? _mrs3d.worldX : Number(st.x);
    var rawY = (_mrs3d && typeof _mrs3d.worldY === "number") ? _mrs3d.worldY : Number(st.y);
    var gx = isFinite(rawX) ? rawX : 0;
    var gy = isFinite(rawY) ? rawY : 0;
    var curTileX = Math.round(Number(st.x) || 0);
    var curTileY = Math.round(Number(st.y) || 0);
    if (lastMapId !== st.mapId || !isFinite(smoothX) || !isFinite(smoothY) || smoothX === null || Math.abs(curTileX - lastTileX) + Math.abs(curTileY - lastTileY) > 2) {
      lastMapId = st.mapId;
      smoothX = gx; smoothY = gy;
      lastTileX = curTileX; lastTileY = curTileY;
      trail = [];
      allySmooth = [];
      for (var ti = 1; ti <= 6; ti++) {
        trail.push({ x: curTileX, y: curTileY, dir: st.dir || "down" });
        allySmooth.push({ x: curTileX, y: curTileY });
      }
    } else if (curTileX !== lastTileX || curTileY !== lastTileY) {
      trail.unshift({ x: lastTileX, y: lastTileY, dir: st.dir || "down" });
      if (trail.length > 6) trail.length = 6;
      lastTileX = curTileX;
      lastTileY = curTileY;
    }

    var distMove = Math.hypot(gx - smoothX, gy - smoothY);
    if (_mrs3d && typeof _mrs3d.worldX === "number" && distMove <= 1.5) {
      smoothX = gx;
      smoothY = gy;
      isMovingAnim = !!_mrs3d.moving || distMove > 0.004;
      if (isMovingAnim && typeof _mrs3d.walkCycle === "number") {
        walkCycle = _mrs3d.walkCycle * Math.PI;
      } else if (isMovingAnim) {
        walkCycle += dt * 9.5;
      }
    } else {
      var lerpK = Math.min(1, dt * 14);
      isMovingAnim = distMove > 0.025;
      smoothX += (gx - smoothX) * lerpK;
      smoothY += (gy - smoothY) * lerpK;
      if (isMovingAnim) walkCycle += dt * 9.5;
    }

    yaw += shortestAngleDiff(yaw, targetYaw) * Math.min(1, dt * 10);

    var env = getMapEnvFlags(mapObj);
    var phase = getEffectiveTimePhase();
    var weather = resolveMapWeather(mapObj);
    var pal = getTimePalette(phase, env.isDark, env.isIndoor);

    var W = canvas3d.width, H = canvas3d.height;
    var cam = buildCamera(smoothX, smoothY, W, H);
    drawSkyAndAtmosphere(ctx3d, W, H, pal, phase, env);

    var legend = (SL.Maps && SL.Maps.TILE_LEGEND) || {};
    var grid = mapObj.grid;
    var rows = grid.length;
    var cols = (grid[0] && grid[0].length) || 0;
    if (cols <= 0) return false;
    var zMulNow = ZOOM_MUL[zoomPreset] || 1.0;
    var vp2dNow = get2DViewportTiles();
    var radius = clamp(Math.ceil(vp2dNow.w * (mode === "tps" ? 0.78 : 0.82) * zMulNow) + 2, 12, 22);

    var minX = Math.max(0, Math.floor(smoothX - radius));
    var maxX = Math.min(cols - 1, Math.ceil(smoothX + radius));
    var minZ = Math.max(0, Math.floor(smoothY - radius));
    var maxZ = Math.min(rows - 1, Math.ceil(smoothY + radius));

    var groundList = [];
    var objList = [];
    var glowList = [];

    for (var tz = minZ; tz <= maxZ; tz++) {
      var rowStr = String(grid[tz] || "");
      for (var tx = minX; tx <= maxX; tx++) {
        var tileProj = project(cam, tx, 0, tz);
        if (!tileProj || tileProj.x < -tileProj.s * 1.8 || tileProj.x > W + tileProj.s * 1.8 || tileProj.y < -tileProj.s * 2.4 || tileProj.y > H + tileProj.s * 2.4) continue;
        var ch = rowStr.charAt(tx);
        var info = legend[ch];
        var tName = (info && info.name) ? info.name : "grass";
        var dsq = (tx - smoothX) * (tx - smoothX) + (tz - smoothY) * (tz - smoothY);
        buildTileGeometry(groundList, objList, glowList, cam, tName, tx, tz, dsq, pal, weather);
      }
    }

    var chests = Array.isArray(mapObj.chests) ? mapObj.chests : [];
    var opened = st.openedChests || st.chests || {};
    for (var ci2 = 0; ci2 < chests.length; ci2++) {
      var chObj = chests[ci2];
      if (!chObj || !isFinite(Number(chObj.x)) || !isFinite(Number(chObj.y))) continue;
      if (Math.abs(chObj.x - smoothX) > radius || Math.abs(chObj.y - smoothY) > radius) continue;
      var isOpen = !!(chObj.id && (opened[chObj.id] || (st.flags && st.flags[chObj.id])));
      pushBox(objList, cam, chObj.x - 0.30, 0, chObj.y - 0.22, chObj.x + 0.30, isOpen ? 0.24 : 0.45, chObj.y + 0.22, {
        top: isOpen ? "#451a03" : "#fbbf24",
        south: "#b45309", north: "#78350f", east: "#92400e", west: "#d97706", edge: "#fef08a"
      });
    }

    var npcs = Array.isArray(mapObj.npcs) ? mapObj.npcs : [];
    for (var ni = 0; ni < npcs.length; ni++) {
      var npc = npcs[ni];
      if (!npc || !isFinite(Number(npc.x)) || !isFinite(Number(npc.y))) continue;
      if (npc.hideFlag && st.flags && st.flags[npc.hideFlag]) continue;
      if (npc.reqFlag && !(st.flags && st.flags[npc.reqFlag])) continue;
      if (Math.abs(npc.x - smoothX) > radius || Math.abs(npc.y - smoothY) > radius) continue;
      var npcImg = resolveCharCanvas([npc.sprite, npc.charType, npc.type, "npc", "villager"], npc.dir || "down", 0, "rgba(58,38,24,0.82)");
      pushBillboard(objList, cam, Number(npc.x), 0, Number(npc.y), npcImg, "#f59e0b", npc.name || "", 1.15, Math.sin(animTime * 2.5 + ni) * 0.024, false, true);
    }

    var stepFrame = isMovingAnim ? (Math.floor(walkCycle) % 2) : 0;
    var bobHero = isMovingAnim ? Math.abs(Math.sin(walkCycle * Math.PI * 0.5)) * 0.10 : Math.sin(animTime * 2.6) * 0.022;
    var party = Array.isArray(st.party) && st.party.length ? st.party : [{ name: "アルト" }];
    var heroImg = resolveCharCanvas([party[0] && party[0].sprite, "hero", party[0] && party[0].id], st.dir || "down", stepFrame, "rgba(15,23,42,0.95)");
    var heroScreen = project(cam, smoothX, 0, smoothY);
    pushBillboard(objList, cam, smoothX, 0, smoothY, heroImg, "#38bdf8", "", 1.24, bobHero, true, false);

    var allyCols = ["#34d399", "#f472b6", "#a78bfa", "#fbbf24"];
    for (var pi = 1; pi < Math.min(party.length, 4); pi++) {
      var tr = trail[pi - 1] || { x: smoothX, y: smoothY, dir: st.dir || "down" };
      if (!allySmooth[pi - 1]) allySmooth[pi - 1] = { x: tr.x, y: tr.y };
      allySmooth[pi - 1].x += (tr.x - allySmooth[pi - 1].x) * lerpK;
      allySmooth[pi - 1].y += (tr.y - allySmooth[pi - 1].y) * lerpK;
      var allyImg = resolveCharCanvas([party[pi] && party[pi].sprite, party[pi] && party[pi].id, "ally", "hero"], tr.dir || "down", stepFrame, "rgba(58,38,24,0.82)");
      pushBillboard(objList, cam, allySmooth[pi - 1].x, 0, allySmooth[pi - 1].y, allyImg, allyCols[(pi - 1) % allyCols.length], "", 1.12, bobHero * 0.85, false, false);
    }

    if (Array.isArray(st.wagon) && st.wagon.length > 0) {
      var wIdx = Math.max(0, Math.min(party.length - 1, trail.length - 1));
      var wTgt = trail[wIdx] || { x: smoothX, y: smoothY };
      if (!allySmooth[4]) allySmooth[4] = { x: wTgt.x, y: wTgt.y };
      allySmooth[4].x += (wTgt.x - allySmooth[4].x) * lerpK;
      allySmooth[4].y += (wTgt.y - allySmooth[4].y) * lerpK;
      var wx = allySmooth[4].x, wz = allySmooth[4].y;
      var wBob = isMovingAnim ? Math.abs(Math.sin(walkCycle * Math.PI * 0.5)) * 0.035 : 0;
      pushBox(objList, cam, wx - 0.36, 0.14 + wBob, wz - 0.28, wx + 0.36, 0.42 + wBob, wz + 0.28, { top: "#b45309", south: "#92400e", north: "#78350f", east: "#78350f", west: "#b45309", edge: "#451a03" });
      pushBox(objList, cam, wx - 0.33, 0.42 + wBob, wz - 0.25, wx + 0.33, 0.72 + wBob, wz + 0.25, { top: "#fef9c3", south: "#fef3c7", north: "#e5e7eb", east: "#f3f4f6", west: "#ffffff", edge: "#d97706" });
      pushBox(objList, cam, wx - 0.24, 0.72 + wBob, wz - 0.19, wx + 0.24, 0.84 + wBob, wz + 0.19, { top: "#ffffff", south: "#fef3c7", north: "#e5e7eb", east: "#f3f4f6", west: "#ffffff" });
      var wOffs = [[-0.38, -0.18], [0.32, -0.18], [-0.38, 0.14], [0.32, 0.14]];
      for (var wi2 = 0; wi2 < wOffs.length; wi2++) {
        pushBox(objList, cam, wx + wOffs[wi2][0], 0.01, wz + wOffs[wi2][1], wx + wOffs[wi2][0] + 0.07, 0.24, wz + wOffs[wi2][1] + 0.08, {
          top: "#451a03", south: "#291002", north: "#291002", east: "#451a03", west: "#5c2407"
        });
      }
    }

    groundList.sort(function (a, b) { return b.z - a.z; });
    for (var gi = 0; gi < groundList.length; gi++) {
      var gItem = groundList[gi];
      fillPoly(ctx3d, gItem.pts, gItem.fill, gItem.stroke, 0.55);
    }

    objList.sort(function (a, b) { return b.z - a.z; });
    for (var oi = 0; oi < objList.length; oi++) {
      var item = objList[oi];
      if (item.type === "poly") {
        fillPoly(ctx3d, item.pts, item.fill, item.stroke, item.lw || 0.72);
      } else if (item.type === "line") {
        ctx3d.beginPath();
        ctx3d.moveTo(item.a.x, item.a.y);
        ctx3d.lineTo(item.b.x, item.b.y);
        ctx3d.strokeStyle = item.stroke;
        ctx3d.lineWidth = item.lw || 1.0;
        ctx3d.stroke();
      } else if (item.type === "orb") {
        var or = item.r;
        ctx3d.beginPath();
        ctx3d.arc(item.x, item.y, or, 0, Math.PI * 2);
        if (item.shade && or >= 4) {
          var og = ctx3d.createRadialGradient(item.x - or * 0.28, item.y - or * 0.30, or * 0.10, item.x, item.y, or);
          og.addColorStop(0, item.hi || item.fill);
          og.addColorStop(0.62, item.fill);
          og.addColorStop(1, item.shade);
          ctx3d.fillStyle = og;
        } else {
          ctx3d.fillStyle = item.fill;
        }
        ctx3d.fill();
        if (item.hi && or >= 3 && !item.shade) {
          ctx3d.fillStyle = item.hi;
          ctx3d.beginPath();
          ctx3d.arc(item.x - or * 0.26, item.y - or * 0.26, or * 0.28, 0, Math.PI * 2);
          ctx3d.fill();
        }
      } else if (item.type === "billboard") {
        ctx3d.fillStyle = "rgba(16,58,30,0.16)";
        ctx3d.beginPath();
        ctx3d.ellipse(item.x, item.y + 1.5, item.size * 0.44, item.size * 0.18, 0, 0, Math.PI * 2);
        ctx3d.fill();
        ctx3d.fillStyle = "rgba(16,58,30,0.34)";
        ctx3d.beginPath();
        ctx3d.ellipse(item.x, item.y, item.size * 0.29, item.size * 0.11, 0, 0, Math.PI * 2);
        ctx3d.fill();

        if (item.isHero) {
          ctx3d.strokeStyle = "rgba(254,240,138,0.68)";
          ctx3d.lineWidth = 1.8;
          ctx3d.beginPath();
          ctx3d.ellipse(item.x, item.y, item.size * 0.36, item.size * 0.14, 0, 0, Math.PI * 2);
          ctx3d.stroke();
        }

        var drawY = item.y - item.size - item.bob;
        if (item.img) {
          var prevSmooth = ctx3d.imageSmoothingEnabled;
          ctx3d.imageSmoothingEnabled = false;
          try { ctx3d.drawImage(item.img, item.x - item.size * 0.5, drawY, item.size, item.size); } catch (_) { void _; }
          ctx3d.imageSmoothingEnabled = prevSmooth;
        } else {
          ctx3d.fillStyle = item.color;
          ctx3d.fillRect(item.x - item.size * 0.24, drawY + item.size * 0.34, item.size * 0.48, item.size * 0.56);
          ctx3d.fillStyle = "#fde68a";
          ctx3d.beginPath();
          ctx3d.arc(item.x, drawY + item.size * 0.25, item.size * 0.2, 0, Math.PI * 2);
          ctx3d.fill();
        }

        if (item.label && item.size >= 14) {
          var fsz = Math.max(10, Math.min(14, Math.round(item.size * 0.19)));
          ctx3d.font = "bold " + fsz + "px sans-serif";
          ctx3d.textAlign = "center";
          var tw = ctx3d.measureText(item.label).width + 12;
          var th = fsz + 6;
          fillRoundedPill(ctx3d, item.x - tw * 0.5 - 3, drawY - th - 5, tw + 6, th + 2, (th + 2) * 0.5, "rgba(255,250,235,0.95)", "#f5b841", 1.6);
          ctx3d.fillStyle = "#5c4033";
          ctx3d.fillText(item.label, item.x, drawY - 8);
        }
      }
    }

    drawWeatherAndLighting(ctx3d, cam, W, H, pal, weather, glowList, heroScreen);
    if (SL.V18StoryLiving && SL.V18StoryLiving.draw3D) SL.V18StoryLiving.draw3D(ctx3d, W, H, mapObj, getEffectiveTimePhase(), weather, Date.now() * 0.001);
    return true;
  }

  function stopLoop() {
    if (rafId && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(rafId);
    }
    rafId = null;
    lastTs = 0;
  }

  function startLoop() {
    if (mode === "2d") {
      try { renderFrame(0.016); } catch (_) { void _; }
      stopLoop();
      return;
    }
    if (!rafId && typeof window.requestAnimationFrame === "function") {
      lastTs = 0;
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function loop(ts) {
    if (mode === "2d") {
      try { renderFrame(0.016); } catch (_) { void _; }
      rafId = null;
      return;
    }
    var now = ts || Date.now();
    var rawMs = lastTs ? (now - lastTs) : 16.7;
    var dt = lastTs ? Math.min(0.05, Math.max(0.008, rawMs / 1000)) : 0.016;
    lastTs = now;
    if (rawMs > 5 && rawMs < 150) {
      _avgFrameMs = _avgFrameMs * 0.90 + rawMs * 0.10;
      if ((++_perfTick % 30) === 0) {
        if (_avgFrameMs > 28 && _perfResScale > 0.74) _perfResScale = Math.max(0.72, Math.round((_perfResScale - 0.13) * 100) / 100);
        else if (_avgFrameMs < 19 && _perfResScale < 0.99) _perfResScale = Math.min(1.0, Math.round((_perfResScale + 0.08) * 100) / 100);
      }
    }
    animTime += dt;
    try { renderFrame(dt); } catch (_) { void _; }
    rafId = window.requestAnimationFrame(loop);
  }

  function syncTunePanelInputs() {
    if (!tunePanel) return;
    var elZ = document.getElementById("sl-v15-p-zoom");
    var elT = document.getElementById("sl-v15-p-time");
    var elW = document.getElementById("sl-v15-p-weather");
    if (elZ) elZ.textContent = "🔎 距離:" + (ZOOM_LABEL[zoomPreset] || "標準");
    if (elT) elT.textContent = (TIME_ICON[timeMode] || "🕒") + " " + (TIME_LABEL[timeMode] || "自動");
    if (elW) elW.textContent = (WEATHER_ICON[weatherMode] || "🌤") + " " + (WEATHER_LABEL[weatherMode] || "自動");

    var map = [
      ["sl-v15-rng-light", "sl-v15-val-light", Math.round(tuning.lightStrength * 100)],
      ["sl-v15-rng-glow",  "sl-v15-val-glow",  Math.round(tuning.glowStrength * 100)],
      ["sl-v15-rng-dens",  "sl-v15-val-dens",  Math.round(tuning.particleDensity * 100)],
      ["sl-v15-rng-opac",  "sl-v15-val-opac",  Math.round(tuning.weatherOpacity * 100)]
    ];
    for (var i = 0; i < map.length; i++) {
      var rng = document.getElementById(map[i][0]);
      var val = document.getElementById(map[i][1]);
      if (rng) rng.value = String(map[i][2]);
      if (val) val.textContent = map[i][2] + "%";
    }
    var spdBtn = document.getElementById("sl-v15-btn-speed");
    if (spdBtn) {
      var spText = tuning.daySpeed === 0.5 ? "ゆっくり" : (tuning.daySpeed === 2.0 ? "はやい" : "標準");
      spdBtn.textContent = "1日の速さ: " + spText;
    }
  }

  function updateUiLabels() {
    if (btnMode) btnMode.textContent = "🧊 " + (MODE_LABEL[mode] || "3D");
    var top3d = document.getElementById("btn-top-3dmode");
    if (top3d) {
      var tIcon = (mode === "2d") ? "🗺" : (mode === "hd2d" ? "🧊" : "🎮");
      top3d.textContent = tIcon + " " + (MODE_LABEL[mode] || "2D");
      top3d.classList.toggle("active", mode !== "2d");
      if (!top3d._v15Bound) {
        top3d._v15Bound = true;
        top3d.addEventListener("click", function () {
          cycleMode();
          try { SL.UI && SL.UI.showToast && SL.UI.showToast("表示モード: " + (MODE_LABEL[mode] || mode)); } catch (_) { void _; }
        });
      }
    }
    if (btnTune) btnTune.textContent = panelOpen ? "⚙ 閉" : "⚙ 演出";

    var showCtrl = (mode !== "2d");
    var ctrls = [btnRotL, btnRotR, btnTune];
    for (var i = 0; i < ctrls.length; i++) {
      if (ctrls[i]) ctrls[i].style.display = showCtrl ? "inline-flex" : "none";
    }
    if (!showCtrl) panelOpen = false;
    if (tunePanel) tunePanel.style.display = (showCtrl && panelOpen) ? "block" : "none";
    syncTunePanelInputs();
  }

  function setMode(nextMode) {
    if (MODES.indexOf(nextMode) < 0) return;
    mode = nextMode;
    savePrefs();
    if (mode === "2d") {
      try { renderFrame(0.016); } catch (_) { void _; }
      stopLoop();
    } else {
      refreshCanvasRect(true);
      if (typeof window.addEventListener === "function" && !window._slV15ResizeBound) {
      window._slV15ResizeBound = true;
      window.addEventListener("resize", function () { refreshCanvasRect(true); }, { passive: true });
    }
    startLoop();
    }
    if (mode === "tps" && SL.State && typeof SL.State.get === "function") {
      var st = SL.State.get();
      if (st && st.dir) targetYaw = dirToYaw(st.dir);
    } else if (mode === "hd2d") {
      targetYaw = 0;
    }
    updateUiLabels();
    syncBattle3DStyle();
    if (SL.UI && typeof SL.UI.showToast === "function") SL.UI.showToast("表示モード：" + MODE_LABEL[mode]);
  }
  function cycleMode() { setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length]); }

  function setZoom(nextZoom) {
    if (ZOOMS.indexOf(nextZoom) < 0) return;
    zoomPreset = nextZoom;
    savePrefs();
    updateUiLabels();
    if (SL.UI && typeof SL.UI.showToast === "function") SL.UI.showToast("カメラ距離：" + ZOOM_LABEL[zoomPreset]);
  }
  function cycleZoom() { setZoom(ZOOMS[(ZOOMS.indexOf(zoomPreset) + 1) % ZOOMS.length]); }

  function setTimeMode(nextTime) {
    if (TIME_MODES.indexOf(nextTime) < 0) return;
    timeMode = nextTime;
    savePrefs();
    updateUiLabels();
    syncBattle3DStyle();
    if (SL.UI && typeof SL.UI.showToast === "function") SL.UI.showToast("時間帯：" + TIME_LABEL[timeMode]);
  }
  function cycleTimeMode() { setTimeMode(TIME_MODES[(TIME_MODES.indexOf(timeMode) + 1) % TIME_MODES.length]); }

  function setWeatherMode(nextW) {
    if (WEATHER_MODES.indexOf(nextW) < 0) return;
    weatherMode = nextW;
    savePrefs();
    updateUiLabels();
    if (SL.UI && typeof SL.UI.showToast === "function") SL.UI.showToast("天候：" + WEATHER_LABEL[weatherMode]);
  }
  function cycleWeatherMode() { setWeatherMode(WEATHER_MODES[(WEATHER_MODES.indexOf(weatherMode) + 1) % WEATHER_MODES.length]); }

  function setTuning(partial) {
    var merged = {
      lightStrength:   (partial && partial.lightStrength !== undefined)   ? partial.lightStrength   : tuning.lightStrength,
      glowStrength:    (partial && partial.glowStrength !== undefined)    ? partial.glowStrength    : tuning.glowStrength,
      particleDensity: (partial && partial.particleDensity !== undefined) ? partial.particleDensity : tuning.particleDensity,
      weatherOpacity:  (partial && partial.weatherOpacity !== undefined)  ? partial.weatherOpacity  : tuning.weatherOpacity,
      daySpeed:        (partial && partial.daySpeed !== undefined)        ? partial.daySpeed        : tuning.daySpeed
    };
    tuning = sanitizeTuning(merged);
    savePrefs();
    syncTunePanelInputs();
    syncBattle3DStyle();
    return Object.assign({}, tuning);
  }

  function applyPreset(name) {
    var p = TUNING_PRESETS[name];
    if (!p) return false;
    setTuning(p);
    if (SL.UI && typeof SL.UI.showToast === "function") SL.UI.showToast("3D演出プリセット：" + p.label);
    return true;
  }

  function togglePanel(forceState) {
    panelOpen = (typeof forceState === "boolean") ? forceState : !panelOpen;
    updateUiLabels();
  }

  function rotateCamera(deltaRad) { targetYaw += deltaRad; }

  function injectStyle() {
    var old = document.getElementById("sl-v15-3d-style");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var st = document.createElement("style");
    st.id = "sl-v15-3d-style";
    st.textContent = [
      ".stage-wrap { position: relative; }",
      "#game-canvas-3d {",
      "  position: absolute; inset: 0; width: 100%; height: 100%;",
      "  pointer-events: none; z-index: 4; display: none; border-radius: inherit;",
      "}",
      "#sl-v15-3d-bar {",
      "  position: absolute; top: 6px; right: 6px; z-index: 12; max-width: calc(100% - 12px);",
      "  display: none; flex-wrap: nowrap; justify-content: flex-end; gap: 4px; align-items: center;",
      "}",
      ".sl-v15-3d-btn {",
      "  background: rgba(15,23,42,0.84); color: #f8fafc;",
      "  border: 1px solid rgba(148,163,184,0.68); border-radius: 7px;",
      "  padding: 3px 7px; font-size: 11px; font-weight: 700; cursor: pointer;",
      "  backdrop-filter: blur(4px); touch-action: manipulation; line-height: 1.25; white-space: nowrap;",
      "}",
      ".sl-v15-3d-btn:hover { background: rgba(30,41,59,0.96); border-color: #38bdf8; }",
      "#sl-v15-3d-panel {",
      "  position: absolute; top: 34px; right: 6px; z-index: 14; width: 232px; max-width: calc(100% - 12px);",
      "  max-height: calc(100% - 42px); overflow-y: auto;",
      "  background: rgba(15,23,42,0.93); color: #f8fafc;",
      "  border: 1px solid rgba(148,163,184,0.75); border-radius: 10px;",
      "  padding: 8px 10px; font-size: 11px; display: none; box-shadow: 0 8px 20px rgba(0,0,0,0.45);",
      "  backdrop-filter: blur(6px);",
      "}",
      ".sl-v15-p-row { display: flex; justify-content: space-between; align-items: center; margin-top: 5px; gap: 4px; }",
      ".sl-v15-p-rng { width: 100%; accent-color: #38bdf8; margin: 2px 0 3px; cursor: pointer; }",
      ".sl-v15-p-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 4px; margin-bottom: 6px; }",
      ".sl-v15-p-presets { display: flex; gap: 4px; margin-bottom: 4px; }",
      ".sl-v15-p-presets button { flex: 1; }",
      "#battle-overlay.sl-v15-3d-battle #enemy-canvas {",
      "  filter: drop-shadow(0 14px 10px rgba(0,0,0,0.72)) drop-shadow(0 0 6px rgba(253,224,71,0.22));",
      "  animation: slV15Float 2.3s ease-in-out infinite;",
      "  transform-origin: center bottom;",
      "}",
      "#battle-overlay.sl-v15-3d-battle.sl-v15-time-evening { box-shadow: inset 0 0 80px rgba(234,88,12,0.22); }",
      "#battle-overlay.sl-v15-3d-battle.sl-v15-time-night   { box-shadow: inset 0 0 90px rgba(30,58,138,0.34); }",
      "@keyframes slV15Float {",
      "  0%, 100% { transform: translateY(0px) scale(1); }",
      "  50% { transform: translateY(-6px) scale(1.04); }",
      "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function buildTunePanelDom(parent) {
    var oldP = document.getElementById("sl-v15-3d-panel");
    if (oldP && oldP.parentNode) oldP.parentNode.removeChild(oldP);

    tunePanel = document.createElement("div");
    tunePanel.id = "sl-v15-3d-panel";
    var mkBtn = function (id, txt, cssText) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sl-v15-3d-btn";
      b.id = id;
      if (cssText) b.style.cssText = cssText;
      b.textContent = txt;
      return b;
    };
    var hdr = document.createElement("div");
    hdr.style.cssText = "font-weight:700;color:#fde68a;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;";
    var hdrTtl = document.createElement("span");
    hdrTtl.textContent = "⚙ 3D視点・時間帯・天候";
    hdr.appendChild(hdrTtl);
    hdr.appendChild(mkBtn("sl-v15-btn-close-p", "✕", "padding:1px 6px;"));
    tunePanel.appendChild(hdr);

    var grid = document.createElement("div");
    grid.className = "sl-v15-p-grid";
    grid.appendChild(mkBtn("sl-v15-p-time", "🕒 自動"));
    grid.appendChild(mkBtn("sl-v15-p-weather", "🌤 自動"));
    grid.appendChild(mkBtn("sl-v15-p-zoom", "🔎 距離:標準"));
    grid.appendChild(mkBtn("sl-v15-p-north", "🧭 正面(北)"));
    tunePanel.appendChild(grid);

    var presets = document.createElement("div");
    presets.className = "sl-v15-p-presets";
    presets.appendChild(mkBtn("sl-v15-pre-soft", "ひかえめ"));
    presets.appendChild(mkBtn("sl-v15-pre-normal", "標準"));
    presets.appendChild(mkBtn("sl-v15-pre-rich", "リッチ"));
    tunePanel.appendChild(presets);

    var sliders = [
      ["時間帯の濃さ", "sl-v15-val-light", "sl-v15-rng-light", "0", "150", "5", "100"],
      ["窓・ランタン光", "sl-v15-val-glow", "sl-v15-rng-glow", "0", "150", "5", "100"],
      ["天候の粒子数", "sl-v15-val-dens", "sl-v15-rng-dens", "25", "150", "5", "100"],
      ["天候の濃さ", "sl-v15-val-opac", "sl-v15-rng-opac", "30", "150", "5", "100"]
    ];
    for (var si = 0; si < sliders.length; si++) {
      var sd = sliders[si];
      var row = document.createElement("div");
      row.className = "sl-v15-p-row";
      var lbl = document.createElement("span");
      lbl.textContent = sd[0];
      var val = document.createElement("strong");
      val.id = sd[1];
      val.textContent = "100%";
      row.appendChild(lbl);
      row.appendChild(val);
      tunePanel.appendChild(row);
      var rng = document.createElement("input");
      rng.type = "range";
      rng.className = "sl-v15-p-rng";
      rng.id = sd[2];
      rng.min = sd[3];
      rng.max = sd[4];
      rng.step = sd[5];
      rng.value = sd[6];
      tunePanel.appendChild(rng);
    }

    var foot = document.createElement("div");
    foot.className = "sl-v15-p-row";
    foot.style.marginTop = "6px";
    foot.appendChild(mkBtn("sl-v15-btn-speed", "1日の速さ: 標準", "flex:1;"));
    foot.appendChild(mkBtn("sl-v15-btn-reset-p", "戻す"));
    tunePanel.appendChild(foot);

    parent.appendChild(tunePanel);

    var bind = function (id, ev, fn) {
      var el = document.getElementById(id);
      if (el && el.addEventListener) el.addEventListener(ev, fn);
    };
    bind("sl-v15-btn-close-p", "click", function () { togglePanel(false); });
    bind("sl-v15-p-time",    "click", cycleTimeMode);
    bind("sl-v15-p-weather", "click", cycleWeatherMode);
    bind("sl-v15-p-zoom",    "click", cycleZoom);
    bind("sl-v15-p-north",   "click", function () { targetYaw = 0; });
    bind("sl-v15-pre-soft",   "click", function () { applyPreset("soft"); });
    bind("sl-v15-pre-normal", "click", function () { applyPreset("normal"); });
    bind("sl-v15-pre-rich",   "click", function () { applyPreset("rich"); });
    bind("sl-v15-btn-reset-p", "click", function () { applyPreset("normal"); });
    bind("sl-v15-btn-speed", "click", function () {
      var next = tuning.daySpeed === 1.0 ? 2.0 : (tuning.daySpeed === 2.0 ? 0.5 : 1.0);
      setTuning({ daySpeed: next });
    });

    var bindRange = function (id, key) {
      bind(id, "input", function (e) {
        var v = Number(e && e.target && e.target.value);
        if (!isNaN(v)) {
          var patch = {};
          patch[key] = v / 100;
          setTuning(patch);
        }
      });
    };
    bindRange("sl-v15-rng-light", "lightStrength");
    bindRange("sl-v15-rng-glow",  "glowStrength");
    bindRange("sl-v15-rng-dens",  "particleDensity");
    bindRange("sl-v15-rng-opac",  "weatherOpacity");
  }

  function bindGlobalKeysOnce() {
    if (keydownBound) return;
    keydownBound = true;
    window.addEventListener("keydown", function (ev) {
      if (!ev || mode === "2d" || !isFieldActive()) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.key === "q" || ev.key === "Q") rotateCamera(-Math.PI / 4);
      else if (ev.key === "e" || ev.key === "E") rotateCamera(Math.PI / 4);
      else if (ev.key === "z" || ev.key === "Z") cycleZoom();
      else if (ev.key === "t" || ev.key === "T") cycleTimeMode();
      else if (ev.key === "w" || ev.key === "W") cycleWeatherMode();
    });
  }

  function mountDom() {
    var baseCv = document.getElementById("game-canvas");
    if (!baseCv || !baseCv.parentNode) return false;
    injectStyle();

    var parent = baseCv.parentNode;
    canvas3d = document.getElementById("game-canvas-3d");
    if (!canvas3d) {
      canvas3d = document.createElement("canvas");
      canvas3d.id = "game-canvas-3d";
      canvas3d.width = 640;
      canvas3d.height = 480;
      parent.appendChild(canvas3d);
    }
    ctx3d = canvas3d.getContext("2d");

    var oldBar = document.getElementById("sl-v15-3d-bar");
    if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);

    // スマホ幅360pxでも1行に収まる4ボタン構成
    uiWrap = document.createElement("div");
    uiWrap.id = "sl-v15-3d-bar";

    btnRotL = document.createElement("button");
    btnRotL.type = "button"; btnRotL.className = "sl-v15-3d-btn"; btnRotL.textContent = "⟲";
    btnRotL.title = "カメラ左回転 (Q)";
    btnRotL.addEventListener("click", function () { rotateCamera(-Math.PI / 4); });

    btnRotR = document.createElement("button");
    btnRotR.type = "button"; btnRotR.className = "sl-v15-3d-btn"; btnRotR.textContent = "⟳";
    btnRotR.title = "カメラ右回転 (E)";
    btnRotR.addEventListener("click", function () { rotateCamera(Math.PI / 4); });

    btnTune = document.createElement("button");
    btnTune.type = "button"; btnTune.className = "sl-v15-3d-btn";
    btnTune.title = "距離・時間帯・天候・光量・粒子数を調整 (Z/T/W)";
    btnTune.addEventListener("click", function () { togglePanel(); });

    btnMode = document.createElement("button");
    btnMode.type = "button"; btnMode.className = "sl-v15-3d-btn";
    btnMode.title = "HD-2D / 背後3D / 2D を切替";
    btnMode.addEventListener("click", cycleMode);

    uiWrap.appendChild(btnRotL);
    uiWrap.appendChild(btnRotR);
    uiWrap.appendChild(btnTune);
    uiWrap.appendChild(btnMode);
    parent.appendChild(uiWrap);

    buildTunePanelDom(parent);
    updateUiLabels();
    syncBattle3DStyle();
    bindGlobalKeysOnce();

    startLoop();
    return true;
  }

  SL.View3D = {
    _installed: true,
    _version: 3.3,
    getMode: function () { return mode; },
    setMode: setMode,
    cycleMode: cycleMode,
    getZoom: function () { return zoomPreset; },
    setZoom: setZoom,
    cycleZoom: cycleZoom,
    getTimeMode: function () { return timeMode; },
    setTimeMode: setTimeMode,
    cycleTimeMode: cycleTimeMode,
    getEffectiveTimePhase: getEffectiveTimePhase,
    getWeatherMode: function () { return weatherMode; },
    setWeatherMode: setWeatherMode,
    cycleWeatherMode: cycleWeatherMode,
    resolveMapWeather: resolveMapWeather,
    getTuning: function () { return Object.assign({}, tuning); },
    setTuning: setTuning,
    applyPreset: applyPreset,
    togglePanel: togglePanel,
    rotateCamera: rotateCamera,
    getYaw: function () { return targetYaw; },
    resolveViewDir: resolveViewDir,
    renderOnce: function (dt) { return renderFrame(dt || 0.016); },
    get2DViewportTiles: get2DViewportTiles,
    _buildCamera: buildCamera,
    _project: project,
    mount: mountDom
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDom);
  } else {
    mountDom();
  }
})();
