/* Star Lineage Edu - Phase 34: Story/Battle/Town Pro Enhancer, 20-Stage Main Flow & Topbar Fit */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18StoryPro && SL.V18StoryPro._ver >= 1) return;

  var STYLE_ID = "v18-p34-story-pro-style";
  var _lastMapId = "";
  var _bannerTimer = null;
  var _cinematicTimer = null;
  var _fxCanvas = null;
  var _fxParticles = [];
  var _fxRaf = 0;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "/* === Phase 34: Topbar Fullscreen & Wide-Screen Anti-Overflow (TTS Read Button Always Visible) === */",
      ".topbar { flex-wrap: wrap !important; row-gap: 4px !important; column-gap: 6px !important; align-items: center !important; padding: 4px 8px !important; max-width: 100vw !important; box-sizing: border-box !important; overflow: visible !important; }",
      ".topbar-title { flex: 0 1 auto !important; max-width: 100% !important; font-size: 13px !important; line-height: 1.25 !important; }",
      ".topbar-controls { display: flex !important; flex-wrap: wrap !important; align-items: center !important; justify-content: flex-start !important; gap: 4px !important; flex: 1 1 auto !important; min-width: 0 !important; max-width: 100% !important; overflow: visible !important; }",
      ".topbar-controls .top-btn, .topbar-controls button { padding: 3px 7px !important; font-size: 11px !important; line-height: 1.25 !important; border-radius: 6px !important; white-space: nowrap !important; flex-shrink: 0 !important; }",
      "@media (min-width: 820px) {",
      "  .topbar { flex-wrap: wrap !important; padding: 4px 10px !important; }",
      "  .topbar-title { font-size: 13.5px !important; }",
      "  .topbar-controls .top-btn, .topbar-controls button { padding: 3px 8px !important; font-size: 11.5px !important; }",
      "}",
      ":fullscreen .topbar, :-webkit-full-screen .topbar { flex-wrap: wrap !important; max-width: 100vw !important; padding: 4px 10px !important; }",
      ":fullscreen .topbar-controls, :-webkit-full-screen .topbar-controls { flex-wrap: wrap !important; max-width: 100% !important; }",
      "#btn-tts-toggle, #v14-tts-top-btn, button[id*='tts'], button[title*='読み上げ'] { order: -1 !important; border-color: #38bdf8 !important; }",

      "/* === Phase 34: Stage 20 Progress Pill in HUD === */",
      "#v18-stage20-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; margin-left: 6px; border-radius: 999px; background: linear-gradient(90deg, rgba(30,58,138,.9), rgba(88,28,135,.9)); border: 1px solid rgba(250,204,21,.65); color: #fef08a; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }",
      "#v18-stage20-pill:hover { filter: brightness(1.15); }",

      "/* === Phase 34: Area & Story Banner === */",
      "#v18-area-banner { position: absolute; top: 12px; left: 50%; transform: translateX(-50%) translateY(-10px); z-index: 65; pointer-events: none; opacity: 0; transition: opacity .35s ease, transform .35s ease; background: linear-gradient(90deg, rgba(15,23,42,.08), rgba(15,23,42,.92) 18%, rgba(30,27,75,.94) 50%, rgba(15,23,42,.92) 82%, rgba(15,23,42,.08)); border-top: 1.5px solid rgba(250,204,21,.7); border-bottom: 1.5px solid rgba(250,204,21,.7); padding: 6px 26px; text-align: center; min-width: 220px; max-width: 90%; }",
      "#v18-area-banner.show { opacity: 1; transform: translateX(-50%) translateY(0); }",
      "#v18-area-banner .v18-ab-sub { font-size: 10px; font-weight: 800; color: #7dd3fc; letter-spacing: .08em; }",
      "#v18-area-banner .v18-ab-main { font-size: 14px; font-weight: 900; color: #fef08a; text-shadow: 0 2px 6px rgba(0,0,0,.8); }",

      "/* === Phase 34: Cinematic Story Bars & Boss Intro === */",
      "#v18-cinema-top, #v18-cinema-bot { position: fixed; left: 0; right: 0; height: 0; background: #020617; z-index: 12500; pointer-events: none; transition: height .35s ease; }",
      "#v18-cinema-top { top: 0; border-bottom: 1px solid rgba(250,204,21,.45); }",
      "#v18-cinema-bot { bottom: 0; border-top: 1px solid rgba(250,204,21,.45); }",
      "body.v18-cinema-on #v18-cinema-top, body.v18-cinema-on #v18-cinema-bot { height: 28px; }",
      "#v18-boss-intro { position: fixed; inset: 0; z-index: 12600; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0; transition: opacity .3s ease; background: radial-gradient(circle, rgba(127,29,29,.25), rgba(2,6,23,.72)); }",
      "#v18-boss-intro.show { opacity: 1; }",
      "#v18-boss-intro .v18-bi-card { padding: 14px 28px; border-radius: 12px; border: 2px solid #facc15; background: linear-gradient(135deg, rgba(15,23,42,.95), rgba(88,28,135,.92)); box-shadow: 0 0 36px rgba(250,204,21,.45); text-align: center; }",
      "#v18-boss-intro .v18-bi-tag { font-size: 11px; font-weight: 900; color: #fda4af; letter-spacing: .16em; }",
      "#v18-boss-intro .v18-bi-name { font-size: 20px; font-weight: 900; color: #fef08a; margin-top: 2px; }",

      "/* === Phase 34: Battle FX Canvas & Shake === */",
      "#v18-battle-fx-cv { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 55; }",
      "@keyframes v18BattleShake { 0%,100%{transform:translate(0,0)} 25%{transform:translate(-5px,3px)} 50%{transform:translate(5px,-3px)} 75%{transform:translate(-3px,-2px)} }",
      ".v18-bshake { animation: v18BattleShake .28s ease; }"
    ].join("\n");
    document.head.appendChild(st);
  }

  function getStageProgress() {
    var st = SL.State && SL.State.get ? SL.State.get() : null;
    var list = (SL.V14Stages && SL.V14Stages.list) ? SL.V14Stages.list() : (SL.V14_STAGE_LIST || []);
    var cleared = 0;
    var curStage = null;
    var mapId = (st && st.mapId) || "";
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.id === mapId) curStage = s;
      if (SL.V14Stages && SL.V14Stages.isStageCleared && SL.V14Stages.isStageCleared(st, s)) cleared++;
    }
    var nextStage = null;
    for (var j = 0; j < list.length; j++) {
      if (!(SL.V14Stages && SL.V14Stages.isStageCleared && SL.V14Stages.isStageCleared(st, list[j]))) {
        nextStage = list[j];
        break;
      }
    }
    return { total: list.length || 20, cleared: cleared, current: curStage, next: nextStage };
  }

  function updateStage20Pill() {
    var hudRight = document.querySelector(".hud-right");
    if (!hudRight) return;
    var pill = document.getElementById("v18-stage20-pill");
    if (!pill) {
      pill = document.createElement("button");
      pill.type = "button";
      pill.id = "v18-stage20-pill";
      pill.title = "全20ステージ進捗＆転移メニューを開きます";
      pill.addEventListener("click", function () {
        if (SL.V14Stages && SL.V14Stages.openGateMenu) SL.V14Stages.openGateMenu(true);
      });
      hudRight.appendChild(pill);
    }
    var p = getStageProgress();
    var stNo = p.current ? p.current.no : (p.next ? p.next.no : p.total);
    pill.textContent = "🗺 S" + stNo + "/" + p.total + " (済" + p.cleared + ")";
  }

  function showAreaBanner(title, sub) {
    var wrap = document.querySelector(".stage-wrap");
    if (!wrap) return;
    var el = document.getElementById("v18-area-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "v18-area-banner";
      el.innerHTML = '<div class="v18-ab-sub"></div><div class="v18-ab-main"></div>';
      wrap.appendChild(el);
    }
    el.querySelector(".v18-ab-sub").textContent = sub || "STAR LINEAGE JOURNEY";
    el.querySelector(".v18-ab-main").textContent = title || "";
    el.classList.add("show");
    if (_bannerTimer) clearTimeout(_bannerTimer);
    _bannerTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  function pulseCinematic(ms) {
    if (!document.getElementById("v18-cinema-top")) {
      var t = document.createElement("div"); t.id = "v18-cinema-top";
      var b = document.createElement("div"); b.id = "v18-cinema-bot";
      document.body.appendChild(t); document.body.appendChild(b);
    }
    document.body.classList.add("v18-cinema-on");
    if (_cinematicTimer) clearTimeout(_cinematicTimer);
    _cinematicTimer = setTimeout(function () {
      document.body.classList.remove("v18-cinema-on");
    }, ms || 2400);
  }

  function showBossIntro(name, stageNo) {
    var el = document.getElementById("v18-boss-intro");
    if (!el) {
      el = document.createElement("div");
      el.id = "v18-boss-intro";
      el.innerHTML = '<div class="v18-bi-card"><div class="v18-bi-tag"></div><div class="v18-bi-name"></div></div>';
      document.body.appendChild(el);
    }
    var tag = stageNo === 20 ? "★ FINAL BOSS — STAGE 20/20 ★" : (stageNo ? "⚔ BOSS BATTLE — STAGE " + stageNo + "/20" : "⚔ BOSS BATTLE");
    el.querySelector(".v18-bi-tag").textContent = tag;
    el.querySelector(".v18-bi-name").textContent = name || "強敵出現！";
    pulseCinematic(1800);
    el.classList.add("show");
    setTimeout(function () { el.classList.remove("show"); }, 1650);
  }

  function ensureBattleFxCanvas() {
    var ov = document.getElementById("battle-overlay");
    if (!ov) return null;
    if (!_fxCanvas || !ov.contains(_fxCanvas)) {
      _fxCanvas = document.createElement("canvas");
      _fxCanvas.id = "v18-battle-fx-cv";
      ov.appendChild(_fxCanvas);
    }
    var r = ov.getBoundingClientRect();
    var w = Math.max(320, Math.round(r.width || 640));
    var h = Math.max(240, Math.round(r.height || 420));
    if (_fxCanvas.width !== w || _fxCanvas.height !== h) {
      _fxCanvas.width = w;
      _fxCanvas.height = h;
    }
    return _fxCanvas;
  }

  function spawnBattleBurst(kind, color) {
    var cv = ensureBattleFxCanvas();
    if (!cv) return;
    var cx = cv.width * 0.5;
    var cy = cv.height * 0.36;
    var col = color || (kind === "heal" ? "#4ade80" : (kind === "spell" ? "#38bdf8" : (kind === "crit" ? "#facc15" : "#fb7185")));
    var count = kind === "crit" ? 26 : 16;
    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      var spd = (kind === "crit" ? 3.5 : 2.2) + Math.random() * 4.2;
      _fxParticles.push({
        x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: 1, decay: 0.035 + Math.random() * 0.025, r: 3 + Math.random() * 4, col: col, kind: kind
      });
    }
    _fxParticles.push({ x: cx, y: cy, vx: 0, vy: 0, life: 1, decay: 0.055, r: 12, ring: true, col: col });

    if (kind === "hit" || kind === "crit" || kind === "enemy") {
      var ov = document.getElementById("battle-overlay");
      if (ov) {
        ov.classList.remove("v18-bshake");
        void ov.offsetWidth;
        ov.classList.add("v18-bshake");
      }
    }
    if (!_fxRaf) runBattleFxLoop();
  }

  function runBattleFxLoop() {
    var cv = _fxCanvas;
    if (!cv || !_fxParticles.length) { _fxRaf = 0; return; }
    var ctx = cv.getContext("2d");
    if (!ctx) { _fxRaf = 0; return; }
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = _fxParticles.length - 1; i >= 0; i--) {
      var p = _fxParticles[i];
      p.life -= p.decay;
      if (p.life <= 0) { _fxParticles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.ring) {
        p.r += 7;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 3 * p.life;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      } else {
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.94; p.vy *= 0.94;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    var rafFn = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    _fxRaf = rafFn(runBattleFxLoop);
  }

  var ROLE_BUBBLES = {
    merchant: "🛍", inn: "🌙", church: "✨", scholar: "📖",
    elder: "🌟", spirit: "💫", child: "🎵", villager: "💬",
    boss: "⚡", super_boss: "🔥"
  };

  function drawFieldOverlay2D(ctx, w, h, st, mapObj, camX, camY, tileSz, tNow, info) {
    if (!mapObj || !mapObj.npcs || !mapObj.npcs.length) return;
    if (mapObj.id && mapObj.id !== _lastMapId) {
      _lastMapId = mapObj.id;
      var sInfo = SL.V14Stages && SL.V14Stages.getByMap ? SL.V14Stages.getByMap(mapObj.id) : null;
      var subTxt = sInfo
        ? ("STAGE " + sInfo.no + " / 20" + (sInfo.reqLv ? "  推奨Lv." + sInfo.reqLv : ""))
        : (info && info.isTown ? "TOWN EXPLORATION" : "FIELD EXPLORATION");
      showAreaBanner(mapObj.name || mapObj.id, subTxt);
      updateStage20Pill();
    }

    var cycle = Math.floor(tNow / 3.2);
    var drawn = 0;
    for (var i = 0; i < mapObj.npcs.length && drawn < 2; i++) {
      var idx = (cycle + i * 2) % mapObj.npcs.length;
      var npc = mapObj.npcs[idx];
      if (!npc || typeof npc.x !== "number" || typeof npc.y !== "number") continue;
      var sx = npc.x * tileSz - camX + tileSz * 0.5;
      var sy = npc.y * tileSz - camY - 6;
      if (sx < 10 || sx > w - 10 || sy < 12 || sy > h - 10) continue;
      var bob = Math.sin(tNow * 3.0 + idx) * 1.4;
      var icon = ROLE_BUBBLES[npc.role] || (info && info.isTown ? "💬" : "");
      if (!icon) continue;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy + bob, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = "8px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fef9c3";
      ctx.fillText(icon, sx, sy + bob + 0.5);
      ctx.restore();
      drawn++;
    }
  }

  function hook20StageStoryAndBattle() {
    if (SL.Battle && typeof SL.Battle.start === "function" && !SL.Battle._v18ProHooked) {
      var origStart = SL.Battle.start;
      SL.Battle.start = function (enemy, zone, cb) {
        try {
          if (enemy && (enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss)) {
            showBossIntro(enemy.name, enemy.stageNo || (zone === "demon_throne" ? 8 : 0));
          }
        } catch (e) {}
        return origStart.call(this, enemy, zone, cb);
      };
      SL.Battle._v18ProHooked = true;
    }

    if (SL.Audio && typeof SL.Audio.playSE === "function" && !SL.Audio._v18ProHooked) {
      var origSE = SL.Audio.playSE;
      SL.Audio.playSE = function (name) {
        try {
          var inBattle = SL.Battle && SL.Battle.isActive && SL.Battle.isActive();
          if (inBattle) {
            if (name === "hit" || name === "attack") spawnBattleBurst("hit", "#fb7185");
            else if (name === "crit" || name === "spark") spawnBattleBurst("crit", "#facc15");
            else if (name === "spell" || name === "magic") spawnBattleBurst("spell", "#38bdf8");
            else if (name === "heal") spawnBattleBurst("heal", "#4ade80");
          }
        } catch (e) {}
        return origSE.apply(this, arguments);
      };
      SL.Audio._v18ProHooked = true;
    }

    if (SL.Part3 && typeof SL.Part3.startFinalBoss === "function" && !SL.Part3._v18Stage20Hooked) {
      SL.Part3._origStartFinalBoss = SL.Part3.startFinalBoss;
      SL.Part3.startFinalBoss = function () {
        var st = SL.State.get();
        var s8Done = !!(st.flags && st.flags.demon_throne_clear);
        var intro = s8Done
          ? [
              "分断の魔王 ゼノ・ブンダン「再び我が玉座へ挑むか、星渡りの継承者よ…！」",
              "「真の決着は星域12関門の果て、Stage 20『創星の終極殿』で待っている。だが今ここで力試しをしてやろう！」"
            ]
          : [
              "分断の魔王 ゼノ・ブンダン「よくぞStage 8『魔城・玉座の間』まで辿り着いた、三代の星渡りよ……。」",
              "ソラ「ここで分断の闇を断ち切ってみせる！」",
              "ゼノ・ブンダン「フハハ！ 我が魔城は序章にすぎぬ。この玉座を越え、星域の12ステージ（S9〜S20）の果てまで来られるかな！？」"
            ];
        pulseCinematic(2000);
        SL.UI.say("Stage 8/20 魔城決戦・ゼノ・ブンダン", intro, function () {
          SL.UI.showChoices("Stage 8/20 ボス戦", "分断の魔王 ゼノ・ブンダンに挑みますか？", [
            { label: "⚔ 挑む！（勝利で Stage 9〜20 星域開放）", yes: true },
            { label: "もう少し準備する", yes: false }
          ], function (pick) {
            if (!pick || !pick.yes) return;
            if (SL.checkStudyBossGate && !SL.checkStudyBossGate("boss_xeno_1", "分断の魔王 ゼノ・ブンダン")) return;
            var form1 = SL.Monsters.get("boss_xeno_1");
            SL.Battle.start(form1, "demon_throne", function (res1) {
              if (res1 !== "victory") return;
              SL.State.setFlag("demon_throne_clear", true);
              st.chapter = "星域遠征編：Stage 9〜20（真ラスボス『創星の終極殿』へ！）";
              SL.State.healAll();
              SL.State.markDirty();
              SL.UI.updateHUD();
              updateStage20Pill();
              pulseCinematic(2600);
              SL.UI.say("Stage 8/20 突破！ 星域への扉が開いた！", [
                "ゼノ・ブンダン「ぐおおっ……見事だ！ だが真の決戦はこれからだ！」",
                "「我が真の力は星域の12関門の彼方――Stage 20『創星の終極殿』で終極星神と共に待っている！」",
                "玉座の北に輝く『星域ポータル』が開いた！\n【全20ステージ進行：残り12ステージ（S9 蒼穹の迷宮 〜 S20 創星の終極殿）】",
                "（※北のポータル、または画面上の『🗺 S8/20』から星域ステージへ進軍できます！）"
              ]);
            });
          });
        });
      };
      SL.Part3._v18Stage20Hooked = true;
    }

    if (SL.Part3 && typeof SL.Part3.triggerGenerationCeremony === "function" && !SL.Part3._v18GenHooked) {
      var origGen = SL.Part3.triggerGenerationCeremony;
      SL.Part3.triggerGenerationCeremony = function () {
        pulseCinematic(3200);
        return origGen.apply(this, arguments);
      };
      SL.Part3._v18GenHooked = true;
    }
  }

  function init() {
    injectStyles();
    hook20StageStoryAndBattle();
    updateStage20Pill();
    setTimeout(function () {
      hook20StageStoryAndBattle();
      updateStage20Pill();
    }, 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  SL.V18StoryPro = {
    _ver: 1,
    getStageProgress: getStageProgress,
    updateStage20Pill: updateStage20Pill,
    showAreaBanner: showAreaBanner,
    showBossIntro: showBossIntro,
    pulseCinematic: pulseCinematic,
    spawnBattleBurst: spawnBattleBurst,
    drawFieldOverlay2D: drawFieldOverlay2D
  };
})();
