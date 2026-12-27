/* V17_PUZZLE_DROP_RPG_START - 6x5 Free-Drag Chain Matching RPG with Learning Skills */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Hub = SL.V17MegaHub;
  if (!Hub || !Hub.registerTitle) return;
  if (SL.V17PuzzleDrop && SL.V17PuzzleDrop._ver >= 1) return;

  var COLS = 6;
  var ROWS = 5;
  var ORBS = [
    { id: 0, key: "fire",  icon: "🔥", name: "火", col: "#ef4444", bg: "radial-gradient(circle at 35% 30%,#fca5a5,#dc2626)" },
    { id: 1, key: "water", icon: "💧", name: "水", col: "#3b82f6", bg: "radial-gradient(circle at 35% 30%,#93c5fd,#1d4ed8)" },
    { id: 2, key: "wood",  icon: "🌿", name: "木", col: "#22c55e", bg: "radial-gradient(circle at 35% 30%,#86efac,#15803d)" },
    { id: 3, key: "light", icon: "✨", name: "光", col: "#facc15", bg: "radial-gradient(circle at 35% 30%,#fef08a,#ca8a04)" },
    { id: 4, key: "dark",  icon: "🌙", name: "闇", col: "#a855f7", bg: "radial-gradient(circle at 35% 30%,#d8b4fe,#6b21a8)" },
    { id: 5, key: "heal",  icon: "💖", name: "回復", col: "#ec4899", bg: "radial-gradient(circle at 35% 30%,#fbcfe8,#be185d)" }
  ];

  var WAVES = [
    { name: "星くずスライム隊", icon: "🫧", attr: 2, hp: 520,  atk: 110, cd: 2 },
    { name: "蒼海の珊瑚ゴーレム", icon: "🦀", attr: 1, hp: 780,  atk: 145, cd: 2 },
    { name: "紅蓮の知恵ドラゴン", icon: "🐉", attr: 0, hp: 1080, atk: 180, cd: 2 },
    { name: "月影の賢者ナイト",   icon: "🦉", attr: 4, hp: 1420, atk: 215, cd: 2 },
    { name: "星輝の古代守護王",   icon: "👑", attr: 3, hp: 1950, atk: 260, cd: 2 }
  ];

  var SKILLS = [
    { id: "conv_fire", icon: "🔥", name: "業火変換",   subj: "理科", need: 3, desc: "木ドロップを火へ変換＆火攻撃1.6倍" },
    { id: "time_ext",  icon: "⏱️", name: "知恵の時延", subj: "算数", need: 3, desc: "操作時間+4秒＆全属性攻撃1.6倍" },
    { id: "star_heal", icon: "💖", name: "星癒しの波", subj: "国語", need: 4, desc: "HP全回復＆敵の行動ターン+1延長" },
    { id: "five_star", icon: "🌈", name: "五星の陣",   subj: "英語", need: 5, desc: "盤面を火・光・回復の超高コンボ陣に変換！" }
  ];

  function attrMult(atkAttr, defAttr) {
    if ((atkAttr === 0 && defAttr === 2) || (atkAttr === 2 && defAttr === 1) || (atkAttr === 1 && defAttr === 0)) return 1.8;
    if ((atkAttr === 2 && defAttr === 0) || (atkAttr === 1 && defAttr === 2) || (atkAttr === 0 && defAttr === 1)) return 0.65;
    if ((atkAttr === 3 && defAttr === 4) || (atkAttr === 4 && defAttr === 3)) return 1.8;
    return 1.0;
  }

  function findMatches(board) {
    var matched = new Array(COLS * ROWS).fill(false);
    var r, c;
    // 横3連結以上
    for (r = 0; r < ROWS; r++) {
      var run = 1;
      for (c = 1; c <= COLS; c++) {
        var cur = c < COLS ? board[r * COLS + c] : -99;
        var prev = board[r * COLS + (c - 1)];
        if (c < COLS && cur === prev && cur >= 0) {
          run++;
        } else {
          if (run >= 3 && prev >= 0) {
            for (var k = c - run; k < c; k++) matched[r * COLS + k] = true;
          }
          run = 1;
        }
      }
    }
    // 縦3連結以上
    for (c = 0; c < COLS; c++) {
      var runV = 1;
      for (r = 1; r <= ROWS; r++) {
        var curV = r < ROWS ? board[r * COLS + c] : -99;
        var prevV = board[(r - 1) * COLS + c];
        if (r < ROWS && curV === prevV && curV >= 0) {
          runV++;
        } else {
          if (runV >= 3 && prevV >= 0) {
            for (var kv = r - runV; kv < r; kv++) matched[kv * COLS + c] = true;
          }
          runV = 1;
        }
      }
    }
    // 同色の連結成分ごとにコンボグループ化
    var visited = new Array(COLS * ROWS).fill(false);
    var groups = [];
    for (var i = 0; i < COLS * ROWS; i++) {
      if (!matched[i] || visited[i]) continue;
      var color = board[i];
      var q = [i];
      var cells = [];
      visited[i] = true;
      while (q.length) {
        var u = q.shift();
        cells.push(u);
        var ur = Math.floor(u / COLS), uc = u % COLS;
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(function (d) {
          var nr = ur + d[0], nc = uc + d[1];
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;
          var ni = nr * COLS + nc;
          if (matched[ni] && !visited[ni] && board[ni] === color) {
            visited[ni] = true;
            q.push(ni);
          }
        });
      }
      groups.push({ color: color, cells: cells });
    }
    return groups;
  }

  function createCleanBoard() {
    var b = new Array(COLS * ROWS).fill(0);
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var tries = 0;
        var val = 0;
        do {
          val = Math.floor(Math.random() * 6);
          tries++;
        } while (
          tries < 15 && (
            (c >= 2 && b[r * COLS + c - 1] === val && b[r * COLS + c - 2] === val) ||
            (r >= 2 && b[(r - 1) * COLS + c] === val && b[(r - 2) * COLS + c] === val)
          )
        );
        b[r * COLS + c] = val;
      }
    }
    return b;
  }

  function collapseAndRefill(board) {
    for (var c = 0; c < COLS; c++) {
      var writeR = ROWS - 1;
      for (var r = ROWS - 1; r >= 0; r--) {
        var v = board[r * COLS + c];
        if (v >= 0) {
          board[writeR * COLS + c] = v;
          if (writeR !== r) board[r * COLS + c] = -1;
          writeR--;
        }
      }
      for (var fr = writeR; fr >= 0; fr--) {
        board[fr * COLS + c] = Math.floor(Math.random() * 6);
      }
    }
  }

  // 全連鎖（落ちコン含む）を一括解決して集計結果を返す
  function resolveAllCascades(board) {
    var totalCombos = 0;
    var cascades = 0;
    var attrCounts = [0, 0, 0, 0, 0, 0];
    while (cascades < 15) {
      var groups = findMatches(board);
      if (!groups.length) break;
      cascades++;
      for (var g = 0; g < groups.length; g++) {
        totalCombos++;
        var gr = groups[g];
        attrCounts[gr.color] += gr.cells.length;
        for (var ci = 0; ci < gr.cells.length; ci++) {
          board[gr.cells[ci]] = -1;
        }
      }
      collapseAndRefill(board);
    }
    return { combos: totalCombos, cascades: cascades, attrCounts: attrCounts };
  }

  function createState() {
    var w0 = WAVES[0];
    return {
      board: createCleanBoard(),
      wave: 0,
      enemy: { name: w0.name, icon: w0.icon, attr: w0.attr, hp: w0.hp, maxHp: w0.hp, atk: w0.atk, cd: w0.cd, maxCd: w0.cd },
      hp: 900,
      maxHp: 900,
      charge: 2,
      maxCharge: 6,
      score: 0,
      maxCombo: 0,
      quizOk: 0,
      buffAll: 1.0,
      buffFire: 1.0,
      moveSec: 6.0,
      draggingIdx: -1,
      dragStartAt: 0,
      selIdx: -1,
      ended: false,
      won: false,
      busy: false,
      msg: "ドロップをなぞって自由に入れ替えよう！（3つ以上揃えて多段コンボ＆学習スキルで全5ウェーブ撃破！）"
    };
  }

  function applySkillEffect(st, skillId) {
    var sk = SKILLS.find(function (s) { return s.id === skillId; });
    if (!sk) return false;
    st.charge = Math.max(0, st.charge - sk.need);
    st.quizOk++;
    if (skillId === "conv_fire") {
      for (var i = 0; i < st.board.length; i++) if (st.board[i] === 2) st.board[i] = 0;
      st.buffFire = 1.6;
      st.msg = "🔥 業火変換発動！木ドロップがすべて火になり火攻撃1.6倍！";
    } else if (skillId === "time_ext") {
      st.moveSec = 10.0;
      st.buffAll = 1.6;
      st.msg = "⏱️ 知恵の時延発動！このターンの操作時間が10秒になり全攻撃1.6倍！";
    } else if (skillId === "star_heal") {
      st.hp = st.maxHp;
      st.enemy.cd += 1;
      st.msg = "💖 星癒しの波発動！HP全回復＆敵の攻撃ターンを1延長！";
    } else if (skillId === "five_star") {
      var pat = [0, 3, 5];
      for (var j = 0; j < st.board.length; j++) st.board[j] = pat[(j + Math.floor(j / COLS)) % 3];
      st.buffAll = Math.max(st.buffAll, 1.4);
      st.msg = "🌈 五星の陣発動！火・光・回復だけの超高コンボ盤面へ変換！";
    } else if (typeof sk.effect === "function") {
      sk.effect(st);
    }
    return true;
  }

  function commitTurn(st) {
    if (st.ended) return { combos: 0, dmg: 0, heal: 0 };
    var res = resolveAllCascades(st.board);
    var combos = res.combos;
    if (combos > st.maxCombo) st.maxCombo = combos;
    var comboMult = combos > 0 ? (1 + (combos - 1) * 0.35) : 0;
    var totalDmg = 0;
    for (var a = 0; a < 5; a++) {
      if (res.attrCounts[a] <= 0) continue;
      var base = res.attrCounts[a] * 34;
      var mAttr = attrMult(a, st.enemy.attr);
      var mBuff = st.buffAll * (a === 0 ? st.buffFire : 1.0);
      totalDmg += Math.round(base * comboMult * mAttr * mBuff);
    }
    var healAmt = res.attrCounts[5] > 0 ? Math.round(res.attrCounts[5] * 42 * comboMult) : 0;
    if (healAmt > 0) st.hp = Math.min(st.maxHp, st.hp + healAmt);

    // ターン終了時バフリセット
    st.buffAll = 1.0;
    st.buffFire = 1.0;
    st.moveSec = 6.0;
    st.charge = Math.min(st.maxCharge, st.charge + (combos >= 3 ? 2 : 1));
    st.score += totalDmg + combos * 120;

    if (totalDmg > 0) {
      st.enemy.hp = Math.max(0, st.enemy.hp - totalDmg);
    }

    var notes = [];
    if (combos > 0) notes.push("✨ " + combos + "コンボ（" + res.cascades + "連鎖）！" + totalDmg + "ダメージ" + (healAmt > 0 ? "・HP+" + healAmt : ""));
    else notes.push("マッチなし…つぎは3つ以上つなげよう！");

    if (st.enemy.hp <= 0) {
      st.wave++;
      if (st.wave >= WAVES.length) {
        st.ended = true; st.won = true;
        st.score += 1000 + st.hp;
        var rk = st.maxCombo >= 6 ? "S" : (st.maxCombo >= 4 ? "A" : "B");
        var rw = Hub.awardReward("puzzle_drop_rpg", { pts: 55 + st.quizOk * 10, gold: 280 + st.maxCombo * 30, score: st.score, rank: rk });
        st.msg = "👑 全5ウェーブ完全制覇！ランク" + rk + "（最高" + st.maxCombo + "コンボ）／ 報酬：+" + rw.pts + "pt ＆ +" + rw.gold + "G！";
        return { combos: combos, dmg: totalDmg, heal: healAmt, won: true };
      } else {
        var nw = WAVES[st.wave];
        st.enemy = { name: nw.name, icon: nw.icon, attr: nw.attr, hp: nw.hp, maxHp: nw.hp, atk: nw.atk, cd: nw.cd, maxCd: nw.cd };
        notes.push("🎉 撃破！Wave " + (st.wave + 1) + "『" + nw.name + "』出現！");
        Hub.playSE("spark");
      }
    } else {
      st.enemy.cd--;
      if (st.enemy.cd <= 0) {
        st.hp = Math.max(0, st.hp - st.enemy.atk);
        st.enemy.cd = st.enemy.maxCd;
        notes.push("💥 " + st.enemy.name + "の攻撃！" + st.enemy.atk + "ダメージ！");
        Hub.playSE("wrong");
        if (st.hp <= 0) {
          st.ended = true; st.won = false;
          notes.push("力尽きた…リトライして学習スキルを活用しよう！");
        }
      } else {
        Hub.playSE(combos >= 3 ? "spark" : "cursor");
      }
    }
    st.msg = notes.join(" ／ ");
    return { combos: combos, dmg: totalDmg, heal: healAmt, won: false };
  }

  function renderDropGame(stageEl) {
    var st = createState();
    var timerIv = 0;
    var destroyed = false;

    function stopDragTimer() {
      if (timerIv) { clearInterval(timerIv); timerIv = 0; }
    }

    function finishDrag() {
      if (st.draggingIdx < 0) return;
      stopDragTimer();
      st.draggingIdx = -1;
      st.dragStartAt = 0;
      commitTurn(st);
      render();
    }

    function swapCells(a, b) {
      if (a === b || a < 0 || b < 0 || a >= COLS * ROWS || b >= COLS * ROWS) return;
      var tmp = st.board[a];
      st.board[a] = st.board[b];
      st.board[b] = tmp;
      Hub.playSE("cursor");
    }

    function render() {
      if (destroyed) return;
      var eAttr = ORBS[st.enemy.attr] || ORBS[0];
      var ePct = Math.round((st.enemy.hp / Math.max(1, st.enemy.maxHp)) * 100);
      var pPct = Math.round((st.hp / Math.max(1, st.maxHp)) * 100);

      while (stageEl.firstChild) stageEl.removeChild(stageEl.firstChild);
      var mkDr = function (tag, props, text) {
        var el = document.createElement(tag);
        if (props) {
          for (var k in props) {
            if (!Object.prototype.hasOwnProperty.call(props, k)) continue;
            if (k === "style" && el.style) el.style.cssText = props[k];
            else if (k === "className") el.className = props[k];
            else if (k === "disabled") el.disabled = !!props[k];
            else el.setAttribute(k, String(props[k]));
          }
        }
        if (text !== undefined) el.textContent = String(text);
        return el;
      };

      var topBar = mkDr("div", { style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;" });
      topBar.appendChild(mkDr("strong", { style: "color:#fde047;" }, "💎 星玉ドロップ・チェインRPG（Wave " + Math.min(WAVES.length, st.wave + 1) + "/" + WAVES.length + "）"));
      topBar.appendChild(mkDr("span", { className: "v17-mh-pill" }, "🏆 " + st.score + "点 ｜ 最大" + st.maxCombo + "連鎖 ｜ スキル⚡" + st.charge + "/" + st.maxCharge));
      topBar.appendChild(mkDr("button", { type: "button", id: "v17-dr-retry", className: "v17-mh-btn sec", style: "font-size:11px;padding:3px 9px;" }, "🔄 リトライ"));
      stageEl.appendChild(topBar);

      var mainGrid = mkDr("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:start;" });
      var leftCol = mkDr("div");

      var enemyBox = mkDr("div", { style: "padding:10px;border-radius:10px;background:rgba(15,23,42,0.9);border:1.5px solid " + eAttr.col + ";text-align:center;margin-bottom:8px;" });
      enemyBox.appendChild(mkDr("div", { style: "font-size:38px;line-height:1.1;" }, String(st.enemy.icon || "")));
      var eNameRow = mkDr("div", { style: "font-weight:900;font-size:14px;color:#fef08a;" });
      eNameRow.appendChild(document.createTextNode(String(st.enemy.name || "") + " "));
      eNameRow.appendChild(mkDr("span", { style: "font-size:11px;color:" + eAttr.col + ";" }, "[" + eAttr.icon + eAttr.name + "属性]"));
      enemyBox.appendChild(eNameRow);
      var eHpRow = mkDr("div", { style: "font-size:11.5px;color:#cbd5e1;" });
      eHpRow.appendChild(document.createTextNode("HP " + st.enemy.hp + "/" + st.enemy.maxHp + " ｜ 次の攻撃まで あと "));
      eHpRow.appendChild(mkDr("strong", { style: "color:#fca5a5;" }, String(st.enemy.cd)));
      eHpRow.appendChild(document.createTextNode(" ターン"));
      enemyBox.appendChild(eHpRow);
      var eBarWrap = mkDr("div", { style: "height:8px;border-radius:999px;background:#334155;overflow:hidden;margin-top:4px;" });
      eBarWrap.appendChild(mkDr("div", { style: "height:100%;width:" + ePct + "%;background:" + eAttr.col + ";" }));
      enemyBox.appendChild(eBarWrap);
      leftCol.appendChild(enemyBox);

      var partyBox = mkDr("div", { style: "padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid #34d399;margin-bottom:6px;" });
      var pRow = mkDr("div", { style: "display:flex;justify-content:space-between;font-size:12px;font-weight:800;" });
      pRow.appendChild(mkDr("span", null, "💚 パーティHP"));
      pRow.appendChild(mkDr("span", null, st.hp + " / " + st.maxHp));
      partyBox.appendChild(pRow);
      var pBarWrap = mkDr("div", { style: "height:8px;border-radius:999px;background:#334155;overflow:hidden;margin-top:3px;" });
      pBarWrap.appendChild(mkDr("div", { style: "height:100%;width:" + pPct + "%;background:#22c55e;" }));
      partyBox.appendChild(pBarWrap);
      partyBox.appendChild(mkDr("div", { style: "font-size:11px;color:#7dd3fc;margin-top:4px;" }, "属性相性：🔥火→🌿木→💧水→🔥火 ／ ✨光⇔🌙闇（弱点1.8倍）"));
      leftCol.appendChild(partyBox);

      var tLbl = mkDr("div", { style: "font-size:11.5px;color:#fde68a;margin-bottom:3px;" });
      tLbl.appendChild(document.createTextNode("⏱️ 操作時間バー（なぞり中 "));
      tLbl.appendChild(mkDr("span", { id: "v17-dr-tnum" }, st.moveSec.toFixed(1)));
      tLbl.appendChild(document.createTextNode("秒）"));
      leftCol.appendChild(tLbl);
      var tBarWrap = mkDr("div", { style: "height:7px;border-radius:999px;background:#334155;overflow:hidden;" });
      tBarWrap.appendChild(mkDr("div", { id: "v17-dr-tbar", style: "height:100%;width:100%;background:linear-gradient(90deg,#38bdf8,#facc15);" }));
      leftCol.appendChild(tBarWrap);
      mainGrid.appendChild(leftCol);

      var rightCol = mkDr("div");
      var gridEl = mkDr("div", { id: "v17-dr-grid", style: "display:grid;grid-template-columns:repeat(6,1fr);gap:5px;max-width:360px;margin:0 auto;user-select:none;touch-action:none;" });
      st.board.forEach(function (v, idx) {
        var orb = ORBS[v] || ORBS[0];
        var isAct = idx === st.draggingIdx || idx === st.selIdx;
        gridEl.appendChild(mkDr("div", {
          "data-dorb": idx,
          style: "aspect-ratio:1/1;border-radius:50%;background:" + orb.bg + ";border:2.5px solid " + (isAct ? "#fef08a" : "rgba(255,255,255,0.35)") + ";display:flex;align-items:center;justify-content:center;font-size:21px;cursor:grab;transform:" + (isAct ? "scale(1.12)" : "scale(1)") + ";box-shadow:" + (isAct ? "0 0 12px #facc15" : "inset 0 -3px 6px rgba(0,0,0,0.35)") + ";"
        }, String(orb.icon || "")));
      });
      rightCol.appendChild(gridEl);
      mainGrid.appendChild(rightCol);
      stageEl.appendChild(mainGrid);

      var skWrap = mkDr("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-top:8px;" });
      SKILLS.forEach(function (sk) {
        var ready = !st.ended && !st.busy && st.charge >= sk.need;
        var sb = mkDr("button", {
          type: "button",
          className: "v17-mh-btn " + (ready ? "" : "sec"),
          style: "font-size:11px;padding:6px 8px;text-align:left;",
          "data-dsk": sk.id,
          disabled: !ready
        });
        sb.appendChild(mkDr("strong", null, sk.icon + " " + String(sk.name || "")));
        sb.appendChild(document.createTextNode(" (" + sk.need + "pt)"));
        sb.appendChild(mkDr("br"));
        sb.appendChild(mkDr("span", { style: "font-size:10px;opacity:0.9;" }, String(sk.desc || "")));
        skWrap.appendChild(sb);
      });
      stageEl.appendChild(skWrap);

      stageEl.appendChild(mkDr("div", {
        style: "margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.45);font-size:12px;color:#fef08a;text-align:center;"
      }, String(st.msg || "")));

      var grid = stageEl.querySelector("#v17-dr-grid");
      if (grid && !st.ended && !st.busy) {
        var idxFromPoint = function (clientX, clientY) {
          var rect = grid.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return -1;
          var c = Math.floor(((clientX - rect.left) / rect.width) * COLS);
          var r = Math.floor(((clientY - rect.top) / rect.height) * ROWS);
          if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return -1;
          return r * COLS + c;
        };

        grid.addEventListener("pointerdown", function (ev) {
          if (st.ended || st.busy) return;
          var idx = idxFromPoint(ev.clientX, ev.clientY);
          if (idx < 0) return;
          if (ev.preventDefault) ev.preventDefault();
          st.draggingIdx = idx;
          st.selIdx = -1;
          st.dragStartAt = Date.now();
          stopDragTimer();
          timerIv = setInterval(function () {
            if (destroyed || st.draggingIdx < 0) { stopDragTimer(); return; }
            var elap = (Date.now() - st.dragStartAt) / 1000;
            var rem = Math.max(0, st.moveSec - elap);
            var tb = stageEl.querySelector("#v17-dr-tbar");
            var tn = stageEl.querySelector("#v17-dr-tnum");
            if (tb) tb.style.width = Math.round((rem / st.moveSec) * 100) + "%";
            if (tn) tn.textContent = rem.toFixed(1);
            if (rem <= 0) finishDrag();
          }, 50);
          if (timerIv && timerIv.unref) timerIv.unref();
          render();
        });

        grid.addEventListener("pointermove", function (ev) {
          if (st.draggingIdx < 0 || st.ended || st.busy) return;
          var idx = idxFromPoint(ev.clientX, ev.clientY);
          if (idx >= 0 && idx !== st.draggingIdx) {
            swapCells(st.draggingIdx, idx);
            st.draggingIdx = idx;
            // 軽量DOM更新（タイマーを維持したまま盤面を再描画）
            var nodes = grid.querySelectorAll("[data-dorb]");
            for (var n = 0; n < nodes.length; n++) {
              var orb = ORBS[st.board[n]] || ORBS[0];
              nodes[n].style.background = orb.bg;
              nodes[n].textContent = orb.icon;
              nodes[n].style.transform = (n === st.draggingIdx) ? "scale(1.12)" : "scale(1)";
              nodes[n].style.borderColor = (n === st.draggingIdx) ? "#fef08a" : "rgba(255,255,255,0.35)";
            }
          }
        });
      }

      stageEl.querySelectorAll("[data-dsk]").forEach(function (b) {
        b.addEventListener("click", function () {
          var sid = b.getAttribute("data-dsk");
          var sk = SKILLS.find(function (x) { return x.id === sid; });
          if (!sk || st.charge < sk.need || st.ended || st.busy) return;
          st.busy = true;
          Hub.openQuizOverlay(stageEl, { subj: sk.subj, title: sk.icon + " 学習スキル『" + sk.name + "』発動クイズ【" + sk.subj + "】" }, function (res) {
            st.busy = false;
            if (res && res.ok) {
              applySkillEffect(st, sid);
            } else {
              st.charge = Math.max(0, st.charge - 1);
              st.msg = "惜しい！スキル発動失敗（チャージ-1）。次のターンで再挑戦しよう！";
            }
            render();
          });
        });
      });

      var rb = stageEl.querySelector("#v17-dr-retry");
      if (rb) rb.addEventListener("click", function () { stopDragTimer(); st = createState(); render(); });
    }

    var onUp = function () { if (st.draggingIdx >= 0) finishDrag(); };
    if (window.addEventListener) window.addEventListener("pointerup", onUp);

    Hub.setCleanup(function () {
      destroyed = true;
      stopDragTimer();
      if (window.removeEventListener) window.removeEventListener("pointerup", onUp);
    });
    render();
  }

  Hub.registerTitle("puzzle_drop_rpg", {
    cat: "puzzle",
    icon: "💎",
    name: "星玉ドロップ・チェインRPG",
    badge: "なぞり連鎖RPG",
    desc: "6×5盤面を自由になぞって多段コンボ！クイズ正解で変換・時延べスキルを発動し5連戦を制覇せよ！",
    render: renderDropGame
  });

  SL.V17PuzzleDrop = {
    _ver: 1,
    COLS: COLS,
    ROWS: ROWS,
    ORBS: ORBS,
    WAVES: WAVES,
    SKILLS: SKILLS,
    attrMult: attrMult,
    findMatches: findMatches,
    createCleanBoard: createCleanBoard,
    resolveAllCascades: resolveAllCascades,
    createState: createState,
    applySkillEffect: applySkillEffect,
    commitTurn: commitTurn
  };
})();
/* V17_PUZZLE_DROP_RPG_END */
