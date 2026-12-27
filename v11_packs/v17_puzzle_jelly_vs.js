/* V17_PUZZLE_JELLY_VS_START - 6x12 Falling 2-Cell Chain Battle with Learning Fever */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Hub = SL.V17MegaHub;
  if (!Hub || !Hub.registerTitle) return;
  if (SL.V17PuzzleJelly && SL.V17PuzzleJelly._ver >= 1) return;

  var COLS = 6;
  var ROWS = 12;
  // 0=空, 1=赤, 2=青, 3=緑, 4=黄, 9=おじゃま星岩
  var COLORS = {
    1: { fill: "#ef4444", hi: "#fca5a5", icon: "🔴" },
    2: { fill: "#3b82f6", hi: "#93c5fd", icon: "🔵" },
    3: { fill: "#22c55e", hi: "#86efac", icon: "🟢" },
    4: { fill: "#eab308", hi: "#fef08a", icon: "🟡" },
    9: { fill: "#94a3b8", hi: "#e2e8f0", icon: "🪨" }
  };

  var DIFFS = [
    { id: "easy",   name: "初級ライバル", cpuHp: 400, cpuRate: 0.22, dropMs: 680 },
    { id: "normal", name: "中級ライバル", cpuHp: 650, cpuRate: 0.34, dropMs: 520 },
    { id: "hard",   name: "上級マスター", cpuHp: 950, cpuRate: 0.48, dropMs: 390 }
  ];

  // 回転オフセット: 0=上, 1=右, 2=下, 3=左
  var ROT_OFF = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  function makeEmptyGrid() {
    var g = [];
    for (var r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(0));
    return g;
  }

  function randColor() { return 1 + Math.floor(Math.random() * 4); }
  function makePair() { return { a: randColor(), b: randColor() }; }

  function inBounds(r, c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS; }

  function getPieceCells(pc) {
    var off = ROT_OFF[pc.rot & 3];
    return [
      { r: pc.r, c: pc.c, col: pc.a },
      { r: pc.r + off[1], c: pc.c + off[0], col: pc.b }
    ];
  }

  function canPlace(grid, pc) {
    var cells = getPieceCells(pc);
    for (var i = 0; i < cells.length; i++) {
      var cr = cells[i].r, cc = cells[i].c;
      if (cc < 0 || cc >= COLS || cr >= ROWS) return false;
      if (cr >= 0 && grid[cr][cc] !== 0) return false;
    }
    return true;
  }

  function rotatePiece(grid, pc, dir) {
    var nextRot = (pc.rot + (dir > 0 ? 1 : 3)) & 3;
    var kicks = [[0, 0], [-1, 0], [1, 0], [0, -1]];
    for (var i = 0; i < kicks.length; i++) {
      var cand = { r: pc.r + kicks[i][1], c: pc.c + kicks[i][0], rot: nextRot, a: pc.a, b: pc.b };
      if (canPlace(grid, cand)) {
        pc.r = cand.r; pc.c = cand.c; pc.rot = cand.rot;
        return true;
      }
    }
    return false;
  }

  function applyGravity(grid) {
    var moved = false;
    for (var c = 0; c < COLS; c++) {
      var writeR = ROWS - 1;
      for (var r = ROWS - 1; r >= 0; r--) {
        if (grid[r][c] !== 0) {
          if (writeR !== r) {
            grid[writeR][c] = grid[r][c];
            grid[r][c] = 0;
            moved = true;
          }
          writeR--;
        }
      }
    }
    return moved;
  }

  function findPopGroups(grid) {
    var vis = [];
    for (var r = 0; r < ROWS; r++) vis.push(new Array(COLS).fill(false));
    var groups = [];
    for (var r0 = 0; r0 < ROWS; r0++) {
      for (var c0 = 0; c0 < COLS; c0++) {
        var col = grid[r0][c0];
        if (col < 1 || col > 4 || vis[r0][c0]) continue;
        var q = [[r0, c0]], cells = [];
        vis[r0][c0] = true;
        while (q.length) {
          var cur = q.shift();
          cells.push(cur);
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
            var nr = cur[0] + d[0], nc = cur[1] + d[1];
            if (inBounds(nr, nc) && !vis[nr][nc] && grid[nr][nc] === col) {
              vis[nr][nc] = true;
              q.push([nr, nc]);
            }
          });
        }
        if (cells.length >= 4) groups.push({ col: col, cells: cells });
      }
    }
    return groups;
  }

  // 多段連鎖と隣接おじゃま星岩の巻き込み消去を一括解決
  function resolveChains(grid) {
    var chain = 0;
    var totalPopped = 0;
    var totalRocks = 0;
    var totalPower = 0;
    applyGravity(grid);
    while (chain < 16) {
      var groups = findPopGroups(grid);
      if (!groups.length) break;
      chain++;
      var poppedThis = 0;
      var rockSet = {};
      for (var g = 0; g < groups.length; g++) {
        var cells = groups[g].cells;
        for (var i = 0; i < cells.length; i++) {
          var r = cells[i][0], c = cells[i][1];
          grid[r][c] = 0;
          poppedThis++;
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
            var nr = r + d[0], nc = c + d[1];
            if (inBounds(nr, nc) && grid[nr][nc] === 9) rockSet[nr + "," + nc] = [nr, nc];
          });
        }
      }
      Object.keys(rockSet).forEach(function (k) {
        var rc = rockSet[k];
        grid[rc[0]][rc[1]] = 0;
        totalRocks++;
      });
      var chainBonus = chain === 1 ? 1 : (chain === 2 ? 3 : (chain === 3 ? 6 : chain * 4));
      totalPopped += poppedThis;
      totalPower += poppedThis * 12 * chainBonus;
      applyGravity(grid);
    }
    return { chain: chain, popped: totalPopped, rocksCleared: totalRocks, power: totalPower };
  }

  function dropGarbageRocks(grid, count) {
    var n = Math.max(0, Math.min(18, Math.floor(count)));
    for (var i = 0; i < n; i++) {
      var col = i % COLS;
      for (var r = ROWS - 1; r >= 0; r--) {
        if (grid[r][col] === 0) { grid[r][col] = 9; break; }
      }
    }
    applyGravity(grid);
  }

  // 学習フィーバー：即発火できる3連鎖の種盤面を安全構築
  function injectFeverChainSeed(grid) {
    // 列0へ赤ピースを落とすだけで1→2→3→4連鎖が確定発動する純正階段積み
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) grid[r][c] = 0;
    // 1連鎖目(1:赤) 3個
    grid[10][0] = 1; grid[11][0] = 1; grid[11][1] = 1;
    // 2連鎖目(2:青) 列1に3個 + 列2最下段に1個(初期非隣接)
    grid[8][1] = 2; grid[9][1] = 2; grid[10][1] = 2; grid[11][2] = 2;
    // 3連鎖目(3:緑) 列2に3個 + 列3最下段に1個(初期非隣接)
    grid[8][2] = 3; grid[9][2] = 3; grid[10][2] = 3; grid[11][3] = 3;
    // 4連鎖目(4:黄) 列3に3個 + 列4最下段に1個(初期非隣接)
    grid[8][3] = 4; grid[9][3] = 4; grid[10][3] = 4; grid[11][4] = 4;
  }

  function createState(diffId) {
    var d = DIFFS.find(function (x) { return x.id === diffId; }) || DIFFS[1];
    var q0 = makePair();
    return {
      diff: d,
      grid: makeEmptyGrid(),
      piece: { r: 1, c: 2, rot: 0, a: q0.a, b: q0.b },
      next1: makePair(),
      next2: makePair(),
      cpuHp: d.cpuHp,
      cpuMaxHp: d.cpuHp,
      incomingRocks: 0,
      feverGauge: 2,
      feverMax: 4,
      score: 0,
      maxChain: 0,
      quizOk: 0,
      paused: false,
      ended: false,
      won: false,
      msg: "同色4つ以上つなげて大連鎖！おじゃま星岩は連鎖で相殺、ピンチ時は『💡学習フィーバー』発動！"
    };
  }

  function lockPieceAndResolve(st) {
    if (st.ended) return null;
    var cells = getPieceCells(st.piece);
    for (var i = 0; i < cells.length; i++) {
      if (inBounds(cells[i].r, cells[i].c)) {
        st.grid[cells[i].r][cells[i].c] = cells[i].col;
      }
    }
    var res = resolveChains(st.grid);
    if (res.chain > st.maxChain) st.maxChain = res.chain;
    st.score += res.power * 3;

    if (res.chain > 0) {
      st.feverGauge = Math.min(st.feverMax, st.feverGauge + 1);
      // まず予告おじゃまを相殺
      var sentRocks = Math.floor(res.power / 45);
      if (st.incomingRocks > 0) {
        var offset = Math.min(st.incomingRocks, Math.max(1, sentRocks));
        st.incomingRocks -= offset;
        sentRocks = Math.max(0, sentRocks - offset);
      }
      var dmg = res.power;
      st.cpuHp = Math.max(0, st.cpuHp - dmg);
      Hub.playSE(res.chain >= 2 ? "spark" : "cursor");
      st.msg = "✨ " + res.chain + "連鎖！（" + res.popped + "個消去・" + dmg + "ダメージ" + (sentRocks > 0 ? "・おじゃま" + sentRocks + "個送信！" : "") + "）";
      if (st.cpuHp <= 0) {
        st.ended = true; st.won = true;
        var rk = st.maxChain >= 4 ? "S" : (st.maxChain >= 2 ? "A" : "B");
        var rw = Hub.awardReward("puzzle_jelly_vs", { pts: 55 + st.quizOk * 10, gold: 260 + st.maxChain * 45, score: st.score, rank: rk });
        st.msg = "🏆 CPUライバル撃破！ランク" + rk + "（最大" + st.maxChain + "連鎖）／ 報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
        return res;
      }
    } else {
      // 連鎖しなかったターンに予告おじゃまが降る
      if (st.incomingRocks > 0) {
        var fall = Math.min(6, st.incomingRocks);
        dropGarbageRocks(st.grid, fall);
        st.incomingRocks -= fall;
        Hub.playSE("wrong");
        st.msg = "🪨 おじゃま星岩が " + fall + "個 降ってきた！隣接ゼリーを消して砕こう！";
      } else if (Math.random() < st.diff.cpuRate) {
        st.incomingRocks += 2 + Math.floor(Math.random() * 3);
        st.msg = "⚠ ライバルが連鎖攻撃！予告おじゃま星岩 " + st.incomingRocks + "個！連鎖か学習フィーバーで相殺せよ！";
      }
    }

    // 窒息チェック（3列目最上部）
    if (st.grid[0][2] !== 0 || st.grid[1][2] !== 0) {
      st.ended = true; st.won = false;
      Hub.playSE("wrong");
      st.msg = "💥 盤面がいっぱいになった！リトライして学習フィーバーで大逆転を狙おう！";
      return res;
    }

    // 次ピース出現
    st.piece = { r: 1, c: 2, rot: 0, a: st.next1.a, b: st.next1.b };
    st.next1 = st.next2;
    st.next2 = makePair();
    return res;
  }

  function applyLearningFever(st) {
    st.quizOk++;
    st.feverGauge = 0;
    st.incomingRocks = 0;
    injectFeverChainSeed(st.grid);
    st.piece = { r: 1, c: 0, rot: 0, a: 1, b: 1 };
    st.msg = "🌟 学習フィーバー発動！予告星岩を全相殺＆左端に赤ゼリーを落とせば即4連鎖が炸裂するぞ！";
  }

  function drawJellyCanvas(cv, st) {
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    if (!ctx) return;
    var nowSec = Date.now() * 0.001;
    var cw = cv.width / COLS, ch = cv.height / ROWS;
    var bg = ctx.createLinearGradient(0, 0, 0, cv.height);
    bg.addColorStop(0, "#0f172a"); bg.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "rgba(148,163,184,0.14)"; ctx.lineWidth = 1;
    for (var c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, cv.height); ctx.stroke(); }
    for (var r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * ch); ctx.lineTo(cv.width, r * ch); ctx.stroke(); }
    ctx.font = "bold 16px sans-serif"; ctx.fillStyle = "rgba(248,113,113,0.82)";
    ctx.fillText("✕", 2 * cw + cw * 0.34, ch * 0.72);

    function drawCell(rr, cc, val, alpha, checkLinks) {
      var info = COLORS[val];
      if (!info) return;
      var x = cc * cw + cw / 2, y = rr * ch + ch / 2, rad = Math.min(cw, ch) * 0.44;
      var wob = Math.sin(nowSec * 4.2 + rr + cc) * 0.04;
      ctx.save();
      ctx.globalAlpha = alpha || 1;
      // 隣接同色ゼリーを柔らかく連結
      if (checkLinks && val !== 9) {
        ctx.fillStyle = info.fill;
        if (cc + 1 < COLS && st.grid[rr][cc + 1] === val) ctx.fillRect(x, y - rad * 0.58, cw, rad * 1.16);
        if (rr + 1 < ROWS && st.grid[rr + 1][cc] === val) ctx.fillRect(x - rad * 0.58, y, rad * 1.16, ch);
      }
      var g = ctx.createRadialGradient(x - rad * 0.32, y - rad * 0.35, rad * 0.12, x, y, rad);
      g.addColorStop(0, info.hi || "#ffffff"); g.addColorStop(0.55, info.fill); g.addColorStop(1, "#0f172a");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, rad * (1 + wob), rad * (1 - wob), 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(15,23,42,0.72)"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.beginPath(); ctx.ellipse(x - rad * 0.32, y - rad * 0.36, rad * 0.24, rad * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();
      if (val === 9) {
        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.strokeRect(x - 5, y - 5, 10, 10);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(x - rad * 0.28, y - rad * 0.04, rad * 0.20, 0, Math.PI * 2); ctx.arc(x + rad * 0.28, y - rad * 0.04, rad * 0.20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(x - rad * 0.24, y, rad * 0.11, 0, Math.PI * 2); ctx.arc(x + rad * 0.24, y, rad * 0.11, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    for (var r2 = 0; r2 < ROWS; r2++) {
      for (var c2 = 0; c2 < COLS; c2++) {
        if (st.grid[r2][c2] !== 0) drawCell(r2, c2, st.grid[r2][c2], 1, true);
      }
    }
    if (!st.ended && st.piece) {
      var cells = getPieceCells(st.piece);
      for (var i = 0; i < cells.length; i++) {
        if (cells[i].r >= 0) drawCell(cells[i].r, cells[i].c, cells[i].col, 0.96, false);
      }
    }
  }
  function renderJellyGame(stageEl) {
    var st = createState("normal");
    var dropIv = 0;
    var destroyed = false;

    function stopLoop() { if (dropIv) { clearInterval(dropIv); dropIv = 0; } }

    function movePiece(dc, dr) {
      if (st.paused || st.ended) return false;
      var cand = { r: st.piece.r + dr, c: st.piece.c + dc, rot: st.piece.rot, a: st.piece.a, b: st.piece.b };
      if (canPlace(st.grid, cand)) {
        st.piece.r = cand.r; st.piece.c = cand.c;
        return true;
      }
      return false;
    }

    function hardDrop() {
      if (st.paused || st.ended) return;
      while (movePiece(0, 1)) {}
      lockPieceAndResolve(st);
      updateView();
    }

    function startLoop() {
      stopLoop();
      dropIv = setInterval(function () {
        if (destroyed || st.paused || st.ended) return;
        if (!movePiece(0, 1)) {
          lockPieceAndResolve(st);
        }
        updateView();
      }, st.diff.dropMs);
      if (dropIv && dropIv.unref) dropIv.unref();
    }

    function updateView() {
      if (destroyed) return;
      var cv = stageEl.querySelector("#v17-jl-cv");
      drawJellyCanvas(cv, st);
      var hud = stageEl.querySelector("#v17-jl-hud");
      if (hud) hud.textContent = "🏆 " + st.score + "点 ｜ 最大" + st.maxChain + "連鎖 ｜ 予告🪨×" + st.incomingRocks;
      var chp = stageEl.querySelector("#v17-jl-chp");
      if (chp) chp.textContent = st.cpuHp + " / " + st.cpuMaxHp;
      var cbar = stageEl.querySelector("#v17-jl-cbar");
      if (cbar) cbar.style.width = Math.round((st.cpuHp / Math.max(1, st.cpuMaxHp)) * 100) + "%";
      var nx = stageEl.querySelector("#v17-jl-next");
      if (nx) nx.textContent = COLORS[st.next1.b].icon + COLORS[st.next1.a].icon + " → " + COLORS[st.next2.b].icon + COLORS[st.next2.a].icon;
      var fv = stageEl.querySelector("#v17-jl-fever");
      if (fv) {
        var ready = !st.ended && (st.feverGauge >= st.feverMax || st.incomingRocks >= 2);
        fv.disabled = !ready;
        fv.textContent = ready ? "🌟 学習フィーバー発動！(クイズで4連鎖の種)" : ("💡 フィーバー準備 " + st.feverGauge + "/" + st.feverMax);
      }
      var msg = stageEl.querySelector("#v17-jl-msg");
      if (msg) msg.textContent = st.msg;
    }

    function buildUI() {
      while (stageEl.firstChild) stageEl.removeChild(stageEl.firstChild);
      var mkJl = function (tag, props, text) {
        var el = document.createElement(tag);
        if (props) {
          for (var k in props) {
            if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
            if (k === "style") el.style.cssText = props[k];
            else if (k === "className") el.className = props[k];
            else el.setAttribute(k, String(props[k]));
          }
        }
        if (text !== undefined) el.textContent = String(text);
        return el;
      };
      var head = mkJl("div", { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;" });
      head.appendChild(mkJl("strong", { style: "color:#fde047;" }, "🫧 ぷるぷる星ゼリー連鎖バトル"));
      head.appendChild(mkJl("span", { id: "v17-jl-hud", className: "v17-mh-pill" }));
      var diffRow = mkJl("div", { style: "display:flex;gap:4px;" });
      DIFFS.forEach(function (d) {
        diffRow.appendChild(mkJl("button", {
          type: "button",
          className: "v17-mh-btn sec " + (st.diff.id === d.id ? "active" : ""),
          style: "font-size:10.5px;padding:3px 7px;",
          "data-jdiff": d.id
        }, String(d.name || "")));
      });
      head.appendChild(diffRow);
      stageEl.appendChild(head);

      var main = mkJl("div", { style: "display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-start;" });
      main.appendChild(mkJl("canvas", { id: "v17-jl-cv", width: 216, height: 432, style: "width:216px;height:432px;max-width:62vw;border-radius:10px;border:2px solid #38bdf8;background:#020617;" }));

      var side = mkJl("div", { style: "flex:1 1 240px;max-width:340px;display:flex;flex-direction:column;gap:8px;" });
      var cpuBox = mkJl("div", { style: "padding:9px 11px;border-radius:10px;background:rgba(15,23,42,0.9);border:1.5px solid #f87171;" });
      var cpuTop = mkJl("div", { style: "display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;" });
      cpuTop.appendChild(mkJl("span", null, "🤖 " + String(st.diff.name || "")));
      cpuTop.appendChild(mkJl("span", { id: "v17-jl-chp" }));
      cpuBox.appendChild(cpuTop);
      var cpuBarWrap = mkJl("div", { style: "height:8px;border-radius:999px;background:#334155;overflow:hidden;margin-top:4px;" });
      cpuBarWrap.appendChild(mkJl("div", { id: "v17-jl-cbar", style: "height:100%;width:100%;background:#ef4444;" }));
      cpuBox.appendChild(cpuBarWrap);
      side.appendChild(cpuBox);

      var nextBox = mkJl("div", { style: "padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid #38bdf8;font-size:12.5px;" });
      nextBox.appendChild(document.createTextNode("NEXT："));
      nextBox.appendChild(mkJl("strong", { id: "v17-jl-next" }));
      side.appendChild(nextBox);

      side.appendChild(mkJl("button", { type: "button", id: "v17-jl-fever", className: "v17-mh-btn", style: "padding:9px;font-size:12px;" }));

      var grid = mkJl("div", { style: "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;" });
      [
        ["sec", "rotL", "min-height:42px;", "↺ 左回転"],
        ["sec", "drop", "min-height:42px;", "⬇ 即落とし"],
        ["sec", "rotR", "min-height:42px;", "↻ 右回転"],
        ["pri", "left", "min-height:44px;", "◀ 左"],
        ["sec", "down", "min-height:44px;", "▼ 落下"],
        ["pri", "right", "min-height:44px;", "右 ▶"]
      ].forEach(function (b) {
        grid.appendChild(mkJl("button", { type: "button", className: "v17-mh-btn " + b[0], "data-jact": b[1], style: b[2] }, b[3]));
      });
      side.appendChild(grid);
      side.appendChild(mkJl("div", { style: "font-size:11px;color:#93c5fd;" }, "PC操作：←→移動 / Z・X・↑回転 / ↓落下 / Space即落とし"));
      side.appendChild(mkJl("button", { type: "button", id: "v17-jl-retry", className: "v17-mh-btn sec" }, "🔄 リトライ"));

      main.appendChild(side);
      stageEl.appendChild(main);
      stageEl.appendChild(mkJl("div", { id: "v17-jl-msg", style: "margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.45);font-size:12px;color:#fef08a;text-align:center;" }));

      stageEl.querySelectorAll("[data-jdiff]").forEach(function (b) {
        b.addEventListener("click", function () {
          st = createState(b.getAttribute("data-jdiff"));
          buildUI(); startLoop();
        });
      });
      stageEl.querySelectorAll("[data-jact]").forEach(function (b) {
        b.addEventListener("click", function () {
          var a = b.getAttribute("data-jact");
          if (a === "left") movePiece(-1, 0);
          else if (a === "right") movePiece(1, 0);
          else if (a === "down") { if (!movePiece(0, 1)) lockPieceAndResolve(st); }
          else if (a === "rotL") rotatePiece(st.grid, st.piece, -1);
          else if (a === "rotR") rotatePiece(st.grid, st.piece, 1);
          else if (a === "drop") hardDrop();
          updateView();
        });
      });
      var fvB = stageEl.querySelector("#v17-jl-fever");
      if (fvB) fvB.addEventListener("click", function () {
        if (st.paused || st.ended) return;
        st.paused = true;
        Hub.openQuizOverlay(stageEl, { title: "🌟 学習フィーバー！クイズ正解でおじゃま相殺＆4連鎖の種を出現！" }, function (res) {
          st.paused = false;
          if (res && res.ok) applyLearningFever(st);
          else st.msg = "惜しい！フィーバー失敗…次のチャンスで決めよう！";
          updateView();
        });
      });
      var rb = stageEl.querySelector("#v17-jl-retry");
      if (rb) rb.addEventListener("click", function () { st = createState(st.diff.id); buildUI(); startLoop(); });
      updateView();
    }

    var onKey = function (ev) {
      if (destroyed || st.paused || st.ended) return;
      if (ev.code === "ArrowLeft" || ev.code === "KeyA") { movePiece(-1, 0); ev.preventDefault(); updateView(); }
      else if (ev.code === "ArrowRight" || ev.code === "KeyD") { movePiece(1, 0); ev.preventDefault(); updateView(); }
      else if (ev.code === "ArrowDown" || ev.code === "KeyS") { if (!movePiece(0, 1)) lockPieceAndResolve(st); ev.preventDefault(); updateView(); }
      else if (ev.code === "ArrowUp" || ev.code === "KeyX") { rotatePiece(st.grid, st.piece, 1); ev.preventDefault(); updateView(); }
      else if (ev.code === "KeyZ") { rotatePiece(st.grid, st.piece, -1); ev.preventDefault(); updateView(); }
      else if (ev.code === "Space") { ev.preventDefault(); hardDrop(); }
    };
    if (window.addEventListener) window.addEventListener("keydown", onKey);

    Hub.setCleanup(function () {
      destroyed = true;
      stopLoop();
      if (window.removeEventListener) window.removeEventListener("keydown", onKey);
    });
    buildUI();
    startLoop();
  }

  Hub.registerTitle("puzzle_jelly_vs", {
    cat: "puzzle",
    icon: "🫧",
    name: "ぷるぷる星ゼリー連鎖バトル",
    badge: "落ち物対戦",
    desc: "同色4連結で大連鎖＆おじゃま星岩相殺！クイズ正解の学習フィーバーで4連鎖の種を一気発動！",
    render: renderJellyGame
  });

  SL.V17PuzzleJelly = {
    _ver: 1,
    COLS: COLS,
    ROWS: ROWS,
    DIFFS: DIFFS,
    makeEmptyGrid: makeEmptyGrid,
    rotatePiece: rotatePiece,
    applyGravity: applyGravity,
    resolveChains: resolveChains,
    dropGarbageRocks: dropGarbageRocks,
    injectFeverChainSeed: injectFeverChainSeed,
    createState: createState,
    lockPieceAndResolve: lockPieceAndResolve,
    applyLearningFever: applyLearningFever
  };
})();
/* V17_PUZZLE_JELLY_VS_END */
