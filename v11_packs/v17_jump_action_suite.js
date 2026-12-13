/* V17_JUMP_ACTION_SUITE_START - 4 Side-Scrolling Educational Action Games */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Hub = SL.V17MegaHub;
  if (!Hub || !Hub.registerTitle) return;
  if (SL.V17JumpSuite && SL.V17JumpSuite._ver >= 1) return;

  var VIEW_W = 720;
  var VIEW_H = 340;
  var GRAV = 0.56;

  // 天空スピードラン用の高速2択ゲート問題（算数・英語・理科・地理）
  var GATE_PROMPTS = [
    { q: "7 × 8 = ?",        top: { t: "56", ok: true },      bot: { t: "54", ok: false } },
    { q: "12 × 6 = ?",       top: { t: "62", ok: false },     bot: { t: "72", ok: true } },
    { q: "三角形の内角の和",  top: { t: "180°", ok: true },    bot: { t: "360°", ok: false } },
    { q: "英語: library",    top: { t: "病院", ok: false },   bot: { t: "図書館", ok: true } },
    { q: "英語: science",    top: { t: "科学", ok: true },    bot: { t: "社会", ok: false } },
    { q: "水の化学式",       top: { t: "CO2", ok: false },    bot: { t: "H2O", ok: true } },
    { q: "日本最長の川",     top: { t: "信濃川", ok: true },  bot: { t: "石狩川", ok: false } },
    { q: "素数はどっち？",   top: { t: "15", ok: false },     bot: { t: "17", ok: true } },
    { q: "3/4 を小数で",     top: { t: "0.75", ok: true },    bot: { t: "0.34", ok: false } },
    { q: "光合成で出る気体", top: { t: "窒素", ok: false },   bot: { t: "酸素", ok: true } }
  ];

  // 4タイトルのステージマスター設計
  function buildStage(mode, stageLv) {
    var lv = Math.max(1, Math.min(5, Math.floor(Number(stageLv) || 1)));
    var worldW = (mode === "jump_sky" ? 3600 : (mode === "jump_starworld" ? 3100 : 2800)) + (lv - 1) * 320;
    var st = {
      mode: mode,
      stageLv: lv,
      worldW: worldW,
      theme: mode === "jump_castle" ? "castle" : (mode === "jump_sky" ? "sky" : (mode === "jump_starworld" ? "star" : "meadow")),
      p: { x: 64, y: 210, w: 26, h: 32, vx: 0, vy: 0, onGround: false, facing: 1, hp: 3, maxHp: 3, power: 0, invuln: 0, starUntil: 0, coyote: 0 },
      camX: 0,
      score: 0,
      coins: 0,
      quizOk: 0,
      combo: 0,
      timeLeft: (mode === "jump_sky" ? 55 : 120) + (lv - 1) * 8,
      paused: false,
      ended: false,
      won: false,
      msg: "",
      platforms: [],
      qBlocks: [],
      enemies: [],
      hazards: [],
      movers: [],
      fireballs: [],
      shots: [],
      coinItems: [],
      gates: [],
      stars: [],
      pipes: [],
      boss: null,
      goalX: worldW - 140
    };

    if (mode === "jump_adv") {
      // 1) 星跳びアドベンチャー：王道横スクロール＋？学習ブロック＋敵踏みつけ＋旗ゴール
      st.platforms = [
        { x: 0, y: 292, w: 720, h: 48 },
        { x: 800, y: 292, w: 620, h: 48 },
        { x: 1500, y: 292, w: 560, h: 48 },
        { x: 2140, y: 292, w: 660, h: 48 },
        { x: 260, y: 215, w: 120, h: 18 },
        { x: 520, y: 170, w: 110, h: 18 },
        { x: 960, y: 210, w: 140, h: 18 },
        { x: 1260, y: 165, w: 110, h: 18 },
        { x: 1680, y: 210, w: 130, h: 18 },
        { x: 1920, y: 155, w: 110, h: 18 },
        { x: 2280, y: 220, w: 110, h: 18 },
        { x: 2430, y: 175, w: 100, h: 18 }
      ];
      st.qBlocks = [
        { x: 305, y: 155, w: 32, h: 32, used: false, reward: "power" },
        { x: 1015, y: 145, w: 32, h: 32, used: false, reward: "fire" },
        { x: 1725, y: 145, w: 32, h: 32, used: false, reward: "star" },
        { x: 2320, y: 155, w: 32, h: 32, used: false, reward: "power" }
      ];
      st.enemies = [
        { x: 420, y: 264, w: 28, h: 28, vx: -1.3, minX: 220, maxX: 670, alive: true, icon: "👾" },
        { x: 1060, y: 264, w: 28, h: 28, vx: -1.5, minX: 830, maxX: 1380, alive: true, icon: "🐢" },
        { x: 1650, y: 264, w: 28, h: 28, vx: -1.7, minX: 1520, maxX: 2020, alive: true, icon: "👾" },
        { x: 2260, y: 264, w: 28, h: 28, vx: -1.6, minX: 2160, maxX: 2560, alive: true, icon: "🐢" }
      ];
      for (var c = 0; c < 18; c++) {
        st.coinItems.push({ x: 180 + c * 135, y: (c % 2 === 0 ? 245 : 135), got: false });
      }
      st.msg = "「？」ブロックを下から叩いて学習クイズ正解でパワーアップ！敵を踏みつけてゴール旗を目指せ！";
    } else if (mode === "jump_castle") {
      // 2) 溶岩城の知恵ランナー：動く床・火球・トゲ＋溶岩ガーディアン戦（知恵スイッチ3回正解で撃破）
      st.platforms = [
        { x: 0, y: 292, w: 420, h: 48 },
        { x: 580, y: 270, w: 260, h: 70 },
        { x: 1060, y: 280, w: 290, h: 60 },
        { x: 1580, y: 270, w: 260, h: 70 },
        { x: 2040, y: 284, w: 760, h: 56 },
        { x: 2150, y: 205, w: 120, h: 18 },
        { x: 2370, y: 180, w: 120, h: 18 }
      ];
      st.movers = [
        { x: 445, y: 250, w: 100, h: 16, baseX: 445, rangeX: 70, spd: 0.025, t: 0 },
        { x: 880, y: 230, w: 100, h: 16, baseX: 880, rangeX: 90, spd: 0.03, t: 1.5 },
        { x: 1400, y: 240, w: 110, h: 16, baseX: 1400, rangeX: 90, spd: 0.028, t: 0.7 },
        { x: 1875, y: 235, w: 110, h: 16, baseX: 1875, rangeX: 70, spd: 0.032, t: 2.1 }
      ];
      st.hazards = [
        { x: 675, y: 254, w: 48, h: 16, kind: "spike" },
        { x: 1185, y: 264, w: 48, h: 16, kind: "spike" },
        { x: 1690, y: 254, w: 48, h: 16, kind: "spike" }
      ];
      st.fireballs = [
        { x: 505, baseY: 318, y: 300, t: 0, spd: 0.045, amp: 145 },
        { x: 960, baseY: 318, y: 300, t: 1.8, spd: 0.05, amp: 155 },
        { x: 1480, baseY: 318, y: 300, t: 0.9, spd: 0.048, amp: 150 },
        { x: 1940, baseY: 318, y: 300, t: 2.5, spd: 0.052, amp: 145 }
      ];
      st.qBlocks = [
        { x: 695, y: 185, w: 32, h: 32, used: false, reward: "heal" },
        { x: 1675, y: 185, w: 32, h: 32, used: false, reward: "fire" },
        { x: 2200, y: 140, w: 36, h: 36, used: false, reward: "boss_switch", reusable: true }
      ];
      st.boss = { x: 2540, y: 210, w: 62, h: 74, hp: 3, maxHp: 3, vy: 0, t: 0, alive: true, name: "溶岩ガーディアン" };
      st.goalX = 2690;
      st.msg = "溶岩と火球を越えて最奥へ！ボス部屋の『知恵スイッチ（？）』でクイズ3回正解して溶岩橋を崩落させろ！";
    } else if (mode === "jump_sky") {
      // 3) 天空スピードラン：高速アスレチック＋上下2択の計算/英語ダッシュゲート
      st.platforms = [
        { x: 0, y: 286, w: 3600, h: 54 },
        { x: 420, y: 198, w: 160, h: 16 },
        { x: 920, y: 198, w: 160, h: 16 },
        { x: 1420, y: 198, w: 160, h: 16 },
        { x: 1920, y: 198, w: 160, h: 16 },
        { x: 2420, y: 198, w: 160, h: 16 },
        { x: 2920, y: 198, w: 160, h: 16 }
      ];
      for (var gi = 0; gi < 6; gi++) {
        var gp = GATE_PROMPTS[(gi + Math.floor(Math.random() * GATE_PROMPTS.length)) % GATE_PROMPTS.length];
        st.gates.push({
          x: 500 + gi * 500,
          q: gp.q,
          top: gp.top,
          bot: gp.bot,
          passed: false
        });
      }
      for (var sc = 0; sc < 20; sc++) {
        st.coinItems.push({ x: 220 + sc * 155, y: sc % 2 === 0 ? 250 : 162, got: false });
      }
      st.goalX = 3420;
      st.msg = "正解ゲート（上ジャンプ or 下ダッシュ）をくぐると加速＆時間+5秒！6ゲート連続突破でSランク！";
    } else {
      // 4) スター収集ワールド：上下2層・隠しブロック・土管ワープ・知恵スター5個回収
      st.platforms = [
        { x: 0, y: 292, w: 3100, h: 48 },
        { x: 240, y: 210, w: 180, h: 18 },
        { x: 520, y: 145, w: 220, h: 18 },
        { x: 920, y: 215, w: 220, h: 18 },
        { x: 1260, y: 140, w: 260, h: 18 },
        { x: 1700, y: 215, w: 200, h: 18 },
        { x: 2020, y: 145, w: 260, h: 18 },
        { x: 2460, y: 205, w: 220, h: 18 }
      ];
      st.pipes = [
        { x: 820, y: 244, w: 42, h: 48, toX: 1320, toY: 96, label: "ワープA" },
        { x: 1600, y: 244, w: 42, h: 48, toX: 2080, toY: 100, label: "ワープB" }
      ];
      st.qBlocks = [
        { x: 310, y: 150, w: 32, h: 32, used: false, reward: "power" },
        { x: 1800, y: 150, w: 32, h: 32, used: false, reward: "star" }
      ];
      st.stars = [
        { id: 1, x: 610,  y: 106, subj: "国語", got: false },
        { id: 2, x: 1030, y: 176, subj: "算数", got: false },
        { id: 3, x: 1440, y: 100, subj: "理科", got: false },
        { id: 4, x: 2180, y: 106, subj: "社会", got: false },
        { id: 5, x: 2580, y: 166, subj: "英語", got: false }
      ];
      st.enemies = [
        { x: 700, y: 264, w: 28, h: 28, vx: -1.4, minX: 420, maxX: 800, alive: true, icon: "👾" },
        { x: 1400, y: 264, w: 28, h: 28, vx: -1.5, minX: 1120, maxX: 1560, alive: true, icon: "🐢" },
        { x: 2300, y: 264, w: 28, h: 28, vx: -1.6, minX: 1960, maxX: 2740, alive: true, icon: "👾" }
      ];
      st.goalX = 2940;
      st.msg = "土管ワープ（↓キー/ボタン）も活用して5つの『知恵スター』を集めよう！3個以上でゴール解禁！";
    }
    return st;
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // 純粋シミュレーション1フレーム（テストでも直接呼び出し可能）
  function stepPhysics(st, keys, hooks) {
    if (!st || st.paused || st.ended) return;
    var p = st.p;
    if (p.invuln > 0) p.invuln--;
    var isStar = Date.now() < (p.starUntil || 0);

    // 移動床の更新
    for (var mi = 0; mi < st.movers.length; mi++) {
      var mv = st.movers[mi];
      var prevX = mv.x;
      mv.t += mv.spd;
      mv.x = mv.baseX + Math.sin(mv.t) * mv.rangeX;
      mv._dx = mv.x - prevX;
    }

    // 火球の更新
    for (var fi = 0; fi < st.fireballs.length; fi++) {
      var fb = st.fireballs[fi];
      fb.t += fb.spd;
      fb.y = fb.baseY - Math.abs(Math.sin(fb.t)) * fb.amp;
    }

    // プレイヤー水平移動
    var maxSpd = (st.mode === "jump_sky" ? 4.8 : 4.0) + (st.combo >= 2 ? 1.2 : 0) + (isStar ? 1.1 : 0);
    if (keys.left) { p.vx = Math.max(-maxSpd, p.vx - 0.8); p.facing = -1; }
    else if (keys.right) { p.vx = Math.min(maxSpd, p.vx + 0.8); p.facing = 1; }
    else { p.vx *= 0.78; if (Math.abs(p.vx) < 0.1) p.vx = 0; }

    // ジャンプ（コヨーテタイム対応）
    if (p.onGround) p.coyote = 6;
    else if (p.coyote > 0) p.coyote--;
    if (keys.jump && p.coyote > 0) {
      p.vy = -10.8;
      p.onGround = false;
      p.coyote = 0;
      if (hooks && hooks.onJump) hooks.onJump();
    }

    p.vy = Math.min(12, p.vy + GRAV);
    p.x = Math.max(0, Math.min(st.worldW - p.w, p.x + p.vx));

    var prevY = p.y;
    p.y += p.vy;
    p.onGround = false;

    // 足場＋移動床の着地判定
    var solids = st.platforms.concat(st.movers);
    for (var si = 0; si < solids.length; si++) {
      var pl = solids[si];
      if (p.x + p.w > pl.x + 2 && p.x < pl.x + pl.w - 2) {
        if (p.vy >= 0 && prevY + p.h <= pl.y + 8 && p.y + p.h >= pl.y) {
          p.y = pl.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (pl._dx) p.x += pl._dx;
        }
      }
    }

    // ？学習ブロックの下叩き判定
    for (var qi = 0; qi < st.qBlocks.length; qi++) {
      var qb = st.qBlocks[qi];
      if (qb.used && !qb.reusable) continue;
      if (aabb(p, qb)) {
        if (p.vy < 0 && prevY >= qb.y + qb.h - 10) {
          p.y = qb.y + qb.h;
          p.vy = 1.5;
          if (!qb.reusable) qb.used = true;
          if (hooks && hooks.onQBlock) hooks.onQBlock(qb);
        } else if (p.vy >= 0 && prevY + p.h <= qb.y + 8) {
          p.y = qb.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }
    }

    // 土管ワープ（↓押下）
    if (keys.down) {
      for (var pi = 0; pi < st.pipes.length; pi++) {
        var pp = st.pipes[pi];
        if (p.x + p.w > pp.x && p.x < pp.x + pp.w && Math.abs((p.y + p.h) - pp.y) < 18) {
          p.x = pp.toX; p.y = pp.toY; p.vy = -4;
          st.msg = "🟢 土管ワープ！上層エリアへ移動した！";
          if (hooks && hooks.onSound) hooks.onSound("spark");
        }
      }
    }

    // コイン回収
    for (var ci = 0; ci < st.coinItems.length; ci++) {
      var cn = st.coinItems[ci];
      if (!cn.got && Math.hypot((p.x + p.w / 2) - cn.x, (p.y + p.h / 2) - cn.y) < 24) {
        cn.got = true;
        st.coins++;
        st.score += 50;
        if (hooks && hooks.onSound) hooks.onSound("cursor");
      }
    }

    // 知恵スター回収（スター収集ワールド）
    for (var ti = 0; ti < st.stars.length; ti++) {
      var sr = st.stars[ti];
      if (!sr.got && Math.hypot((p.x + p.w / 2) - sr.x, (p.y + p.h / 2) - sr.y) < 26) {
        if (hooks && hooks.onStar) hooks.onStar(sr);
      }
    }

    // 天空ダッシュゲート判定
    for (var gi = 0; gi < st.gates.length; gi++) {
      var gt = st.gates[gi];
      if (!gt.passed && p.x + p.w / 2 >= gt.x) {
        gt.passed = true;
        var inTop = (p.y + p.h / 2) < 210;
        var picked = inTop ? gt.top : gt.bot;
        if (picked && picked.ok) {
          st.combo++;
          st.quizOk++;
          st.timeLeft += 5;
          st.score += 250 + st.combo * 80;
          p.vx = 7.5;
          st.msg = "⚡ 正解ゲート突破！『" + gt.q + " → " + picked.t + "』ターボ加速＆時間+5秒（" + st.combo + "連続！）";
          if (hooks && hooks.onSound) hooks.onSound("spark");
        } else {
          st.combo = 0;
          p.vx *= 0.4;
          st.msg = "⚠ 惜しい！『" + gt.q + "』の正解は逆レーンだった！";
          if (hooks && hooks.onSound) hooks.onSound("wrong");
        }
      }
    }

    // 星弾の更新
    for (var bi = st.shots.length - 1; bi >= 0; bi--) {
      var sh = st.shots[bi];
      sh.x += sh.vx;
      sh.life--;
      var hit = false;
      for (var ei = 0; ei < st.enemies.length; ei++) {
        var en = st.enemies[ei];
        if (en.alive && aabb({ x: sh.x - 6, y: sh.y - 6, w: 12, h: 12 }, en)) {
          en.alive = false; st.score += 180; hit = true;
          if (hooks && hooks.onSound) hooks.onSound("spark");
        }
      }
      if (hit || sh.life <= 0) st.shots.splice(bi, 1);
    }

    // 敵の移動＆踏みつけ／被弾判定
    function damagePlayer(reason) {
      if (p.invuln > 0 || isStar) return;
      p.hp--;
      p.invuln = 65;
      p.vy = -7;
      if (hooks && hooks.onSound) hooks.onSound("wrong");
      if (p.hp <= 0) {
        st.ended = true; st.won = false;
        st.msg = "💥 " + reason + "！『リトライ』で再挑戦しよう！";
        if (hooks && hooks.onEnd) hooks.onEnd(false);
      } else {
        st.msg = "⚠ " + reason + "！（残りハート ❤️×" + p.hp + "）";
      }
    }

    for (var e2 = 0; e2 < st.enemies.length; e2++) {
      var e = st.enemies[e2];
      if (!e.alive) continue;
      e.x += e.vx;
      if (e.x < e.minX || e.x > e.maxX) e.vx *= -1;
      if (aabb(p, e)) {
        if (isStar || (p.vy > 0 && prevY + p.h <= e.y + 12)) {
          e.alive = false;
          if (!isStar) p.vy = -8.2;
          st.score += 200;
          st.msg = "⭐ 敵を踏みつけて撃破！（+200点）";
          if (hooks && hooks.onSound) hooks.onSound("spark");
        } else {
          damagePlayer("魔物にぶつかった");
        }
      }
    }

    // トゲ＆火球＆溶岩ボス接触
    for (var hi = 0; hi < st.hazards.length; hi++) {
      if (aabb(p, st.hazards[hi])) damagePlayer("トゲに接触した");
    }
    for (var fi2 = 0; fi2 < st.fireballs.length; fi2++) {
      var fbb = st.fireballs[fi2];
      if (aabb(p, { x: fbb.x - 10, y: fbb.y - 10, w: 20, h: 20 })) damagePlayer("火球に当たった");
    }
    if (st.boss && st.boss.alive) {
      st.boss.t += 0.04;
      st.boss.y = 208 - Math.abs(Math.sin(st.boss.t)) * 34;
      if (aabb(p, st.boss)) damagePlayer("溶岩ガーディアンに弾かれた");
    }

    // 落下判定
    if (p.y > VIEW_H + 35) {
      p.hp--;
      if (p.hp <= 0) {
        st.ended = true; st.won = false;
        st.msg = "💥 谷へ落ちてしまった！リトライしてゴールを目指そう！";
        if (hooks && hooks.onEnd) hooks.onEnd(false);
      } else {
        p.x = Math.max(40, p.x - 120);
        p.y = 140; p.vx = 0; p.vy = 0; p.invuln = 65;
        st.msg = "⚠ 落下復帰！（残りハート ❤️×" + p.hp + "）";
      }
    }

    // ゴール到達判定
    if (p.x + p.w >= st.goalX) {
      if (st.mode === "jump_castle" && st.boss && st.boss.alive) {
        st.msg = "🔥 溶岩ガーディアンが道をふさいでいる！手前の『知恵スイッチ（？）』で撃破せよ！";
        p.x = st.goalX - p.w - 4;
      } else if (st.mode === "jump_starworld") {
        var gotStars = st.stars.filter(function (s) { return s.got; }).length;
        if (gotStars < 3) {
          st.msg = "⭐ 知恵スターを3個以上集めるとゴールが開くよ！（現在 " + gotStars + "/5個）";
          p.x = st.goalX - p.w - 4;
        } else {
          st.ended = true; st.won = true;
          st.score += gotStars * 400 + Math.round(st.timeLeft * 10);
          if (hooks && hooks.onEnd) hooks.onEnd(true);
        }
      } else {
        st.ended = true; st.won = true;
        var heightBonus = Math.max(100, Math.round((VIEW_H - p.y) * 3));
        st.score += heightBonus + Math.round(st.timeLeft * 12);
        if (hooks && hooks.onEnd) hooks.onEnd(true);
      }
    }

    // カメラ追従
    var targetCam = Math.max(0, Math.min(st.worldW - VIEW_W, p.x - VIEW_W * 0.36));
    st.camX += (targetCam - st.camX) * 0.16;
  }

  function applyQBlockReward(st, qb, ok) {
    if (!ok) {
      st.msg = "惜しい！でもコイン+1枚ゲット。次のブロックでリベンジしよう！";
      st.coins++;
      return;
    }
    st.quizOk++;
    st.score += 300;
    if (qb.reward === "boss_switch" && st.boss && st.boss.alive) {
      st.boss.hp = Math.max(0, st.boss.hp - 1);
      st.score += 450;
      if (st.boss.hp <= 0) {
        st.boss.alive = false;
        st.msg = "🌋 クイズ3連撃成功！溶岩橋が崩落し『溶岩ガーディアン』を撃破！奥のゴールへ進め！";
      } else {
        st.msg = "⚡ 知恵スイッチ命中！溶岩ガーディアンに大ダメージ！（残HP " + st.boss.hp + "/" + st.boss.maxHp + "）";
      }
    } else if (qb.reward === "fire") {
      st.p.power = 2;
      st.msg = "🔥 正解パワーアップ！『星弾ショット（F / 攻撃ボタン）』が使えるようになった！";
    } else if (qb.reward === "star") {
      st.p.starUntil = Date.now() + 9000;
      st.msg = "🌟 正解ボーナス！9秒間『レインボースター無敵＆高速化』発動！";
    } else if (qb.reward === "heal") {
      st.p.hp = Math.min(st.p.maxHp, st.p.hp + 1);
      st.msg = "💚 正解ボーナス！ハートが1回復した！";
    } else {
      st.p.power = Math.max(1, st.p.power);
      st.p.hp = Math.min(st.p.maxHp + 1, st.p.hp + 1);
      st.msg = "🍄 正解パワーアップ！星騎士モード強化＆ハート増加！";
    }
  }

  function drawStage(canvas, st) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 背景グラデーション
    var bgGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (st.theme === "castle") { bgGrad.addColorStop(0, "#1c0a0a"); bgGrad.addColorStop(1, "#7f1d1d"); }
    else if (st.theme === "sky") { bgGrad.addColorStop(0, "#0284c7"); bgGrad.addColorStop(1, "#bae6fd"); }
    else if (st.theme === "star") { bgGrad.addColorStop(0, "#0f172a"); bgGrad.addColorStop(1, "#312e81"); }
    else { bgGrad.addColorStop(0, "#0ea5e9"); bgGrad.addColorStop(1, "#bbf7d0"); }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // 溶岩海（溶岩城）
    if (st.theme === "castle") {
      ctx.fillStyle = "#ea580c";
      ctx.fillRect(0, 316, VIEW_W, 24);
    }

    ctx.save();
    ctx.translate(-Math.round(st.camX), 0);

    // 足場（8bitドットレンガ＆芝タイル）
    st.platforms.forEach(function (pl) {
      ctx.fillStyle = st.theme === "castle" ? "#334155" : (st.theme === "sky" ? "#e2e8f0" : "#92400e");
      ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = st.theme === "castle" ? "#1e293b" : (st.theme === "sky" ? "#cbd5e1" : "#78350f");
      for (var bx = pl.x; bx < pl.x + pl.w - 4; bx += 16) {
        ctx.fillRect(bx, pl.y + 8, 14, 2);
        ctx.fillRect(bx + 7, pl.y + 10, 2, Math.max(4, pl.h - 10));
      }
      ctx.fillStyle = st.theme === "castle" ? "#94a3b8" : (st.theme === "sky" ? "#38bdf8" : "#22c55e");
      ctx.fillRect(pl.x, pl.y, pl.w, 6);
      ctx.fillStyle = st.theme === "castle" ? "#cbd5e1" : (st.theme === "sky" ? "#bae6fd" : "#86efac");
      ctx.fillRect(pl.x, pl.y, pl.w, 2);
    });
    // 移動床
    st.movers.forEach(function (mv) {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(mv.x, mv.y, mv.w, mv.h);
      ctx.strokeStyle = "#fef08a"; ctx.strokeRect(mv.x, mv.y, mv.w, mv.h);
    });
    // トゲ
    st.hazards.forEach(function (hz) {
      ctx.fillStyle = "#f87171";
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      ctx.font = "14px sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("▲▲▲", hz.x + 2, hz.y + 13);
    });
    // 火球
    st.fireballs.forEach(function (fb) {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(fb.x, fb.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.font = "14px sans-serif"; ctx.fillText("🔥", fb.x - 8, fb.y + 5);
    });
    // 土管ワープ
    st.pipes.forEach(function (pp) {
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(pp.x, pp.y, pp.w, pp.h);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(pp.x - 4, pp.y, pp.w + 8, 10);
      ctx.font = "bold 10px sans-serif"; ctx.fillStyle = "#fef9c3"; ctx.fillText("↓" + pp.label, pp.x - 2, pp.y - 4);
    });
    // ？学習ブロック
    st.qBlocks.forEach(function (qb) {
      ctx.fillStyle = qb.used && !qb.reusable ? "#475569" : "#eab308";
      ctx.fillRect(qb.x, qb.y, qb.w, qb.h);
      ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 2; ctx.strokeRect(qb.x, qb.y, qb.w, qb.h);
      ctx.font = "bold 18px sans-serif"; ctx.fillStyle = "#0f172a";
      ctx.fillText(qb.used && !qb.reusable ? "✓" : "？", qb.x + 7, qb.y + 23);
    });
    // コイン（8bit回転ドットコイン）
    var _cSpin = Math.abs(Math.cos(Date.now() * 0.008));
    st.coinItems.forEach(function (cn) {
      if (cn.got) return;
      var cw = Math.max(4, Math.round(12 * _cSpin));
      ctx.fillStyle = "#b45309"; ctx.fillRect(cn.x - cw / 2 - 1, cn.y - 8, cw + 2, 16);
      ctx.fillStyle = "#facc15"; ctx.fillRect(cn.x - cw / 2, cn.y - 7, cw, 14);
      ctx.fillStyle = "#fef9c3"; ctx.fillRect(cn.x - cw / 4, cn.y - 5, Math.max(2, cw / 3), 10);
    });
    // 知恵スター
    st.stars.forEach(function (sr) {
      if (sr.got) return;
      ctx.font = "22px sans-serif"; ctx.fillText("⭐", sr.x - 11, sr.y + 8);
      ctx.font = "bold 10px sans-serif"; ctx.fillStyle = "#fef08a"; ctx.fillText(sr.subj, sr.x - 10, sr.y - 12);
    });
    // 天空2択ダッシュゲート
    st.gates.forEach(function (gt) {
      ctx.fillStyle = gt.passed ? "rgba(74,222,128,0.22)" : "rgba(15,23,42,0.75)";
      ctx.fillRect(gt.x - 14, 70, 82, 214);
      ctx.strokeStyle = "#facc15"; ctx.strokeRect(gt.x - 14, 70, 82, 214);
      ctx.font = "bold 11px sans-serif"; ctx.fillStyle = "#fde047";
      ctx.fillText(gt.q, gt.x - 10, 62);
      ctx.fillStyle = "#7dd3fc"; ctx.fillText("上:" + gt.top.t, gt.x - 6, 138);
      ctx.fillStyle = "#fda4af"; ctx.fillText("下:" + gt.bot.t, gt.x - 6, 252);
    });
    // 敵
    st.enemies.forEach(function (en) {
      if (!en.alive) return;
      ctx.font = "24px sans-serif"; ctx.fillText(en.icon, en.x, en.y + 24);
    });
    // 溶岩ボス
    if (st.boss && st.boss.alive) {
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(st.boss.x, st.boss.y, st.boss.w, st.boss.h);
      ctx.strokeStyle = "#fde047"; ctx.strokeRect(st.boss.x, st.boss.y, st.boss.w, st.boss.h);
      ctx.font = "34px sans-serif"; ctx.fillText("👹", st.boss.x + 12, st.boss.y + 46);
      ctx.font = "bold 11px sans-serif"; ctx.fillStyle = "#fef08a";
      ctx.fillText("HP " + st.boss.hp + "/" + st.boss.maxHp, st.boss.x + 8, st.boss.y - 6);
    }
    // 星弾
    st.shots.forEach(function (sh) {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 6, 0, Math.PI * 2); ctx.fill();
    });
    // ゴール旗
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(st.goalX, 82, 6, 210);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(st.goalX + 6, 86, 42, 26);
    ctx.font = "bold 12px sans-serif"; ctx.fillStyle = "#0f172a"; ctx.fillText("GOAL", st.goalX + 10, 104);

    // プレイヤー
    var p = st.p;
    var isStar = Date.now() < (p.starUntil || 0);
    if (p.invuln % 6 < 4) {
      ctx.fillStyle = isStar ? "#facc15" : (p.power >= 2 ? "#f97316" : (p.power >= 1 ? "#38bdf8" : "#2563eb"));
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.font = "20px sans-serif"; ctx.fillText("🏃", p.x + 2, p.y + 24);
    }
    ctx.restore();
  }

  function createJumpRenderer(def) {
    return function renderJumpGame(stageEl) {
      var curLv = (SL.V17JumpSuite && SL.V17JumpSuite._selectedStage && SL.V17JumpSuite._selectedStage[def.id]) || 1;
      var st = buildStage(def.id, curLv);
      var keys = { left: false, right: false, jump: false, down: false };
      var rafId = 0;
      var secTimer = 0;
      var destroyed = false;

      function calcRank() {
        if (st.score >= 2200 || (st.mode === "jump_sky" && st.combo >= 5)) return "S";
        if (st.score >= 1300) return "A";
        return "B";
      }

      function updateHud() {
        var el = stageEl.querySelector("#v17-ja-hud");
        if (el) {
          var starTxt = st.mode === "jump_starworld" ? (" ｜ ⭐スター " + st.stars.filter(function (s) { return s.got; }).length + "/5") : "";
          el.textContent = "❤️×" + st.p.hp + " ｜ 🪙" + st.coins + " ｜ 🏆" + st.score + "点 ｜ ⏱" + Math.max(0, Math.ceil(st.timeLeft)) + "秒" + starTxt;
        }
        var ms = stageEl.querySelector("#v17-ja-msg");
        if (ms) ms.textContent = st.msg;
      }

      function fireShot() {
        if (st.paused || st.ended || st.p.power < 2) return;
        st.shots.push({ x: st.p.x + (st.p.facing > 0 ? st.p.w + 4 : -4), y: st.p.y + 14, vx: st.p.facing * 8, life: 55 });
        Hub.playSE("cursor");
      }

      var hooks = {
        onJump: function () { Hub.playSE("cursor"); },
        onSound: function (k) { Hub.playSE(k); },
        onQBlock: function (qb) {
          st.paused = true;
          keys.left = keys.right = keys.jump = keys.down = false;
          Hub.openQuizOverlay(stageEl, { title: qb.reward === "boss_switch" ? "🔥 知恵スイッチ発動！クイズ正解でボスへ大ダメージ！" : "❓ ？学習ブロック！正解でパワーアップ！" }, function (res) {
            applyQBlockReward(st, qb, !!(res && res.ok));
            st.paused = false;
            updateHud();
          });
        },
        onStar: function (sr) {
          st.paused = true;
          keys.left = keys.right = keys.jump = keys.down = false;
          Hub.openQuizOverlay(stageEl, { subj: sr.subj, title: "⭐ 知恵スター【" + sr.subj + "】獲得クイズ！" }, function (res) {
            if (res && res.ok) {
              sr.got = true; st.quizOk++; st.score += 350;
              var cnt = st.stars.filter(function (s) { return s.got; }).length;
              st.msg = "⭐ 知恵スター獲得！（" + cnt + "/5個）";
            } else {
              st.p.x = Math.max(20, sr.x - 48);
              st.msg = "惜しい！もう一度スターに触れて再挑戦しよう！";
            }
            st.paused = false;
            updateHud();
          });
        },
        onEnd: function (won) {
          if (won) {
            var rk = calcRank();
            var rw = Hub.awardReward(def.id, { pts: 45 + st.quizOk * 8, gold: 220 + st.coins * 15, score: st.score, rank: rk });
            st.msg = "🎉 ステージクリア！ランク " + rk + "（" + st.score + "点）／ 報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
          }
          updateHud();
        }
      };

      stageEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
        '  <strong style="color:#fde047;">' + def.icon + ' ' + Hub.esc(def.name) + '</strong>' +
        '  <span id="v17-ja-hud" class="v17-mh-pill"></span>' +
        '  <button type="button" id="v17-ja-retry" class="v17-mh-btn sec" style="font-size:11px;padding:3px 9px;">🔄 リトライ</button>' +
        '</div>' +
        '<canvas id="v17-ja-cv" width="' + VIEW_W + '" height="' + VIEW_H + '" style="width:100%;max-width:720px;height:auto;display:block;margin:0 auto;border-radius:10px;border:2px solid #38bdf8;touch-action:none;"></canvas>' +
        '<div id="v17-ja-msg" style="margin-top:6px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,.85);border:1px solid rgba(250,204,21,.45);font-size:12px;color:#fef08a;text-align:center;">' + Hub.esc(st.msg) + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px;">' +
        '  <div style="display:flex;gap:6px;">' +
        '    <button type="button" class="v17-mh-btn sec" data-jk="left" style="min-width:54px;min-height:40px;">◀ 左</button>' +
        '    <button type="button" class="v17-mh-btn sec" data-jk="down" style="min-width:54px;min-height:40px;">▼ 潜る</button>' +
        '    <button type="button" class="v17-mh-btn sec" data-jk="right" style="min-width:54px;min-height:40px;">右 ▶</button>' +
        '  </div>' +
        '  <div style="font-size:11px;color:#93c5fd;">PC操作：←→移動 / ↑・Spaceジャンプ / ↓土管 / F星弾</div>' +
        '  <div style="display:flex;gap:6px;">' +
        '    <button type="button" class="v17-mh-btn" id="v17-ja-fire" style="min-height:40px;">🔥 星弾</button>' +
        '    <button type="button" class="v17-mh-btn pri" data-jk="jump" style="min-width:84px;min-height:40px;">⬆ ジャンプ</button>' +
        '  </div>' +
        '</div>';

      var cv = stageEl.querySelector("#v17-ja-cv");
      var onKeyDown = function (ev) {
        if (destroyed) return;
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") { keys.left = true; ev.preventDefault(); }
        else if (ev.code === "ArrowRight" || ev.code === "KeyD") { keys.right = true; ev.preventDefault(); }
        else if (ev.code === "ArrowUp" || ev.code === "KeyW" || ev.code === "Space") { keys.jump = true; ev.preventDefault(); }
        else if (ev.code === "ArrowDown" || ev.code === "KeyS") { keys.down = true; ev.preventDefault(); }
        else if (ev.code === "KeyF" || ev.code === "ShiftLeft" || ev.code === "ShiftRight") { fireShot(); }
      };
      var onKeyUp = function (ev) {
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") keys.left = false;
        else if (ev.code === "ArrowRight" || ev.code === "KeyD") keys.right = false;
        else if (ev.code === "ArrowUp" || ev.code === "KeyW" || ev.code === "Space") keys.jump = false;
        else if (ev.code === "ArrowDown" || ev.code === "KeyS") keys.down = false;
      };
      if (window.addEventListener) {
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);
      }

      stageEl.querySelectorAll("[data-jk]").forEach(function (b) {
        var k = b.getAttribute("data-jk");
        var on = function (e) { if (e && e.preventDefault) e.preventDefault(); keys[k] = true; };
        var off = function () { keys[k] = false; };
        b.addEventListener("pointerdown", on);
        b.addEventListener("pointerup", off);
        b.addEventListener("pointerleave", off);
        b.addEventListener("pointercancel", off);
      });
      var fBtn = stageEl.querySelector("#v17-ja-fire");
      if (fBtn) fBtn.addEventListener("click", fireShot);
      var rBtn = stageEl.querySelector("#v17-ja-retry");
      if (rBtn) rBtn.addEventListener("click", function () { cleanup(); renderJumpGame(stageEl); });

      secTimer = setInterval(function () {
        if (destroyed || st.paused || st.ended) return;
        st.timeLeft--;
        if (st.timeLeft <= 0) {
          st.ended = true; st.won = false;
          st.msg = "⏰ タイムアップ！正解ゲートやブロックを活用して再挑戦しよう！";
        }
        updateHud();
      }, 1000);
      if (secTimer && secTimer.unref) secTimer.unref();

      function tick() {
        if (destroyed) return;
        stepPhysics(st, keys, hooks);
        drawStage(cv, st);
        updateHud();
        if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(tick);
      }

      function cleanup() {
        destroyed = true;
        if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
        if (secTimer) clearInterval(secTimer);
        if (window.removeEventListener) {
          window.removeEventListener("keydown", onKeyDown);
          window.removeEventListener("keyup", onKeyUp);
        }
      }
      Hub.setCleanup(cleanup);
      drawStage(cv, st);
      updateHud();
      if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(tick);
    };
  }

  var JUMP_TITLES = [
    { id: "jump_adv",       cat: "action", icon: "🍄", name: "星跳びアドベンチャー",   badge: "王道アクション", desc: "？学習ブロックでパワーアップ！敵を踏みつけてゴール旗を目指す王道横スクロール" },
    { id: "jump_castle",    cat: "action", icon: "🌋", name: "溶岩城の知恵ランナー",   badge: "ボス戦",         desc: "動くリフトと火球を越え、知恵スイッチ3問正解で溶岩ガーディアンを撃破せよ！" },
    { id: "jump_sky",       cat: "action", icon: "☁️", name: "天空スピードラン",       badge: "タイムアタック", desc: "計算・英語ダッシュゲートの正解側をくぐってターボ加速＆時間延長！" },
    { id: "jump_starworld", cat: "action", icon: "⭐", name: "スター収集ワールド",     badge: "探索＆ワープ",   desc: "土管ワープと上下ルートを駆使し、全5教科の知恵スターを集めてゴール！" }
  ];

  JUMP_TITLES.forEach(function (def) {
    Hub.registerTitle(def.id, Object.assign({}, def, { render: createJumpRenderer(def) }));
  });

  var _selectedStage = Object.create(null);
  SL.V17JumpSuite = {
    _ver: 2,
    TITLES: JUMP_TITLES,
    GATE_PROMPTS: GATE_PROMPTS,
    _selectedStage: _selectedStage,
    setStageLv: function (id, lv) { _selectedStage[id] = Math.max(1, Math.min(5, Math.floor(Number(lv) || 1))); return _selectedStage[id]; },
    buildStage: buildStage,
    stepPhysics: stepPhysics,
    applyQBlockReward: applyQBlockReward
  };
})();
/* V17_JUMP_ACTION_SUITE_END */
