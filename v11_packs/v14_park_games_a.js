/* V14_PARK_GAMES_A_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var P = SL.V14StudyPark;
  if (!P) return;

  // =========================================================================
  // 1) 星くずスライドパズル（3×3／4×4 空間認識・見通しパズル）
  // =========================================================================
  function makeSlideBoard(size) {
    var total = size * size, arr = [];
    for (var i = 1; i < total; i++) arr.push(i);
    arr.push(0);
    // 必ず解ける配置にするため、完成形から合法手をランダムに動かす
    var blank = total - 1, steps = size === 3 ? 35 : 70;
    for (var s = 0; s < steps; s++) {
      var r = Math.floor(blank / size), c = blank % size, nbrs = [];
      if (r > 0) nbrs.push(blank - size);
      if (r < size - 1) nbrs.push(blank + size);
      if (c > 0) nbrs.push(blank - 1);
      if (c < size - 1) nbrs.push(blank + 1);
      var pick = nbrs[Math.floor(Math.random() * nbrs.length)];
      arr[blank] = arr[pick]; arr[pick] = 0; blank = pick;
    }
    return arr;
  }
  function isSlideSolved(arr) {
    for (var i = 0; i < arr.length - 1; i++) if (arr[i] !== i + 1) return false;
    return arr[arr.length - 1] === 0;
  }
  var sl = { size: 3, board: makeSlideBoard(3), moves: 0, solved: false, paid: false, hintLv: 0, lastBlank: -1, msg: "数字を1から順番に並べよう！（参加パス5ptでスター報酬／無料練習もOK）" };

  P.registerGame("slide", {
    icon: "🧩", name: "星くずスライド",
    render: function renderSlide(el) {
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🧩 星くずスライドパズル（手数：" + sl.moves + "）"; hd.appendChild(stEl);
      var szBox = document.createElement("div");
      [3, 4].forEach(function (sz, i) {
        if (i > 0) szBox.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var b = document.createElement("button"); b.type = "button"; b.className = "v14-pk-btn " + (sl.size === sz ? "" : "sec"); b.setAttribute("data-ssz", String(sz)); b.textContent = sz + "×" + sz; szBox.appendChild(b);
      });
      hd.appendChild(szBox); card.appendChild(hd);
      var gr = document.createElement("div"); gr.style.cssText = "display:grid;grid-template-columns:repeat(" + sl.size + ",1fr);gap:6px;max-width:300px;margin:12px auto;";
      sl.board.forEach(function (v, idx) {
        var cb = document.createElement("button"); cb.type = "button"; cb.setAttribute("data-si", String(idx));
        cb.style.cssText = "padding:" + (sl.size === 3 ? "16px" : "11px") + " 0;border-radius:9px;font-size:18px;font-weight:800;border:2px solid " + (v === 0 ? "#1e293b" : (v === idx + 1 ? "#4ade80" : "#38bdf8")) + ";background:" + (v === 0 ? "rgba(15,23,42,.3)" : "#0f172a") + ";color:#f8fafc;cursor:pointer;";
        cb.textContent = v === 0 ? "" : String(v); gr.appendChild(cb);
      });
      card.appendChild(gr);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
      var mkB = function (id, cls, txt) { var b = document.createElement("button"); b.type = "button"; b.id = id; b.className = cls; b.textContent = txt; return b; };
      acts.appendChild(mkB("v14-sl-pay", "v14-pk-btn", "🌟 チャレンジ開始（5pt → クリア報酬" + (sl.size === 3 ? 25 : 65) + "pt）"));
      acts.appendChild(mkB("v14-sl-free", "v14-pk-btn sec", "🔄 無料練習シャッフル"));
      acts.appendChild(mkB("v14-sl-hint", "v14-pk-btn sec", "💡 ヒント(" + Math.min(4, sl.hintLv + 1) + "/4)"));
      card.appendChild(acts);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(sl.msg || "");
      card.appendChild(msg); el.appendChild(card);

      el.querySelectorAll("[data-ssz]").forEach(function (b) {
        b.addEventListener("click", function () {
          sl.size = Number(b.getAttribute("data-ssz"));
          sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = false; sl.hintLv = 0; sl.lastBlank = -1;
          P.playSE("cursor"); renderSlide(el);
        });
      });
      el.querySelector("#v14-sl-pay").addEventListener("click", function () {
        if (!P.spendPoints(5)) { sl.msg = "スターポイントが5pt足りません。無料練習またはノート提出で貯めよう！"; P.playSE("wrong"); renderSlide(el); return; }
        sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = true; sl.hintLv = 0; sl.lastBlank = -1;
        sl.msg = "チャレンジ開始！1から順に並べてクリアしよう！";
        P.playSE("cursor"); renderSlide(el);
      });
      el.querySelector("#v14-sl-free").addEventListener("click", function () {
        sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = false; sl.hintLv = 0; sl.lastBlank = -1;
        sl.msg = "無料練習モードでシャッフルしました！";
        P.playSE("cursor"); renderSlide(el);
      });
      var slHintB = el.querySelector("#v14-sl-hint");
      if (slHintB) slHintB.addEventListener("click", function () {
        if (sl.solved) { sl.msg = "すでにクリア済みです！新しい問題に挑戦しよう！"; renderSlide(el); return; }
        sl.hintLv = Math.min(4, sl.hintLv + 1);
        var targetNum = 1;
        for (var ti = 0; ti < sl.board.length - 1; ti++) { if (sl.board[ti] !== ti + 1) { targetNum = ti + 1; break; } }
        var curIdx = sl.board.indexOf(targetNum), goalIdx = targetNum - 1;
        var cr = Math.floor(curIdx / sl.size), cc = curIdx % sl.size, gr = Math.floor(goalIdx / sl.size), gc = goalIdx % sl.size;
        if (sl.hintLv === 1) {
          sl.msg = "💡 ヒント1/4（方向性）：上の段から順番にそろえるのがコツ！次は数字【" + targetNum + "】を定位置へ運ぼう！";
        } else if (sl.hintLv === 2) {
          sl.msg = "💡 ヒント2/4（注目ポイント）：数字【" + targetNum + "】のゴールは「上から" + (gr + 1) + "段目・左から" + (gc + 1) + "番目」だよ！（今は" + (cr + 1) + "段目・左から" + (cc + 1) + "番目）";
        } else if (sl.hintLv === 3) {
          var dir = (cr > gr ? "上" : (cr < gr ? "下" : "")) + (cc > gc ? "左" : (cc < gc ? "右" : ""));
          sl.msg = "💡 ヒント3/4（考え方）：数字【" + targetNum + "】を「" + (dir || "ゴール方向") + "」へ動かすため、まず空きマスを【" + targetNum + "】の隣へ寄せよう！";
        } else {
          var blk = sl.board.indexOf(0), br = Math.floor(blk / sl.size), bc = blk % sl.size, nbrs = [];
          if (br > 0) nbrs.push(blk - sl.size); if (br < sl.size - 1) nbrs.push(blk + sl.size);
          if (bc > 0) nbrs.push(blk - 1); if (bc < sl.size - 1) nbrs.push(blk + 1);
          var best = nbrs[0], bestSc = 1e9;
          nbrs.forEach(function (ni) {
            var nb = sl.board.slice(); nb[blk] = nb[ni]; nb[ni] = 0;
            var sc = 0;
            for (var k = 0; k < nb.length; k++) {
              var v = nb[k]; if (!v) continue;
              var weight = (v === targetNum) ? 2 : 1;
              sc += weight * (Math.abs(Math.floor(k / sl.size) - Math.floor((v - 1) / sl.size)) + Math.abs((k % sl.size) - ((v - 1) % sl.size)));
            }
            if (ni === sl.lastBlank) sc += 4;
            if (sc < bestSc) { bestSc = sc; best = ni; }
          });
          sl.msg = "💡 ヒント4/4（次の一手）：いまは空きマスの隣にある数字【" + sl.board[best] + "】をタップしてみよう！";
        }
        P.playSE("spark"); renderSlide(el);
      });
      el.querySelectorAll("[data-si]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (sl.solved) return;
          var idx = Number(b.getAttribute("data-si")), blank = sl.board.indexOf(0);
          var r1 = Math.floor(idx / sl.size), c1 = idx % sl.size, r2 = Math.floor(blank / sl.size), c2 = blank % sl.size;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
          sl.lastBlank = blank; sl.board[blank] = sl.board[idx]; sl.board[idx] = 0; sl.moves++; sl.hintLv = 0;
          if (isSlideSolved(sl.board)) {
            sl.solved = true;
            var baseReward = sl.paid ? (sl.size === 3 ? 25 : 65) : (sl.size === 3 ? 6 : 14);
            var speedBonus = sl.moves <= (sl.size === 3 ? 35 : 85) ? 10 : 0;
            var r = P.addPoints(baseReward + speedBonus, { fromGame: true, gameId: "slide", exp: 14, statKey: "slideClears" });
            sl.msg = "🎉 クリア！（" + sl.moves + "手）＋" + r.actualDelta + " pt 獲得！";
            sl.paid = false;
            P.playSE("fanfare");
          } else {
            P.playSE("cursor");
          }
          renderSlide(el);
        });
      });
    }
  });

  // =========================================================================
  // 2) 記憶の星めぐり（神経衰弱・ペアマッチ）
  // =========================================================================
  var MEM_ICONS = ["🌟", "🌙", "🪐", "☄️", "🌈", "🔭", "📚", "🧭", "🦋", "🍀"];
  function makeMemCards(pairCnt) {
    var arr = [];
    for (var i = 0; i < pairCnt; i++) { arr.push(MEM_ICONS[i], MEM_ICONS[i]); }
    for (var j = arr.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = arr[j]; arr[j] = arr[k]; arr[k] = t; }
    return arr.map(function (ic) { return { ic: ic, open: false, done: false }; });
  }
  var mem = { pairs: 6, cards: makeMemCards(6), picks: [], turns: 0, combo: 0, lock: false, hintLv: 0, msg: "同じ星の絵柄を2枚見つけよう！連続正解でコンボボーナス！" };

  P.registerGame("memory", {
    icon: "🃏", name: "記憶の星めぐり",
    render: function renderMem(el) {
      var cols = mem.pairs === 6 ? 4 : 5;
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🃏 記憶の星めぐり（めくり回数：" + mem.turns + "／コンボ：" + mem.combo + "）"; hd.appendChild(stEl);
      var pBox = document.createElement("div");
      [[6,"12枚"],[8,"16枚"],[10,"20枚"]].forEach(function (pair, i) {
        if (i > 0) pBox.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var b = document.createElement("button"); b.type = "button"; b.className = "v14-pk-btn " + (mem.pairs === pair[0] ? "" : "sec"); b.setAttribute("data-mp", String(pair[0])); b.textContent = pair[1]; pBox.appendChild(b);
      });
      hd.appendChild(pBox); card.appendChild(hd);
      var gr = document.createElement("div"); gr.style.cssText = "display:grid;grid-template-columns:repeat(" + cols + ",1fr);gap:6px;max-width:380px;margin:12px auto;";
      mem.cards.forEach(function (c, i) {
        var show = c.open || c.done;
        var cb = document.createElement("button"); cb.type = "button"; cb.setAttribute("data-mi", String(i));
        cb.style.cssText = "padding:12px 0;border-radius:9px;font-size:22px;border:2px solid " + (c.done ? "#4ade80" : (c.open ? "#facc15" : "#475569")) + ";background:" + (show ? "#1e293b" : "#0f172a") + ";cursor:pointer;";
        cb.textContent = show ? c.ic : "✦"; gr.appendChild(cb);
      });
      card.appendChild(gr);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
      var bNew = document.createElement("button"); bNew.type = "button"; bNew.id = "v14-mem-new"; bNew.className = "v14-pk-btn sec"; bNew.textContent = "🔄 新しいカードで遊ぶ";
      var bHint = document.createElement("button"); bHint.type = "button"; bHint.id = "v14-mem-hint"; bHint.className = "v14-pk-btn sec"; bHint.textContent = "💡 ヒント(" + Math.min(4, mem.hintLv + 1) + "/4)";
      acts.appendChild(bNew); acts.appendChild(bHint); card.appendChild(acts);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(mem.msg || "");
      card.appendChild(msg); el.appendChild(card);

      el.querySelectorAll("[data-mp]").forEach(function (b) {
        b.addEventListener("click", function () {
          mem.pairs = Number(b.getAttribute("data-mp")); mem.cards = makeMemCards(mem.pairs); mem.picks = []; mem.turns = 0; mem.combo = 0; mem.lock = false;
          renderMem(el);
        });
      });
      el.querySelector("#v14-mem-new").addEventListener("click", function () {
        mem.cards = makeMemCards(mem.pairs); mem.picks = []; mem.turns = 0; mem.combo = 0; mem.lock = false; mem.hintLv = 0; mem.msg = "スタート！同じ絵柄を見つけよう！";
        renderMem(el);
      });
      var memHintB = el.querySelector("#v14-mem-hint");
      if (memHintB) memHintB.addEventListener("click", function () {
        var idx1 = -1, idx2 = -1;
        if (mem.picks && mem.picks.length === 1 && mem.cards[mem.picks[0]] && !mem.cards[mem.picks[0]].done) {
          idx1 = mem.picks[0];
          for (var j0 = 0; j0 < mem.cards.length; j0++) {
            if (j0 !== idx1 && !mem.cards[j0].done && mem.cards[j0].ic === mem.cards[idx1].ic) { idx2 = j0; break; }
          }
        }
        if (idx1 < 0 || idx2 < 0) {
          for (var i = 0; i < mem.cards.length; i++) {
            if (!mem.cards[i].done) {
              idx1 = i;
              for (var j = i + 1; j < mem.cards.length; j++) { if (!mem.cards[j].done && mem.cards[j].ic === mem.cards[i].ic) { idx2 = j; break; } }
              break;
            }
          }
        }
        if (idx1 < 0 || idx2 < 0) { mem.msg = "すべて揃っています！新しいカードで遊ぼう！"; renderMem(el); return; }
        mem.hintLv = Math.min(4, mem.hintLv + 1);
        var r1 = Math.floor(idx1 / cols) + 1, c1 = (idx1 % cols) + 1, r2 = Math.floor(idx2 / cols) + 1, c2 = (idx2 % cols) + 1;
        var ic = mem.cards[idx1].ic;
        if (mem.hintLv === 1) {
          mem.msg = "💡 ヒント1/4（方向性）：まだ揃っていない【" + ic + "】を探そう！「上から" + r1 + "段目」に1枚あるよ！";
        } else if (mem.hintLv === 2) {
          mem.msg = "💡 ヒント2/4（注目ポイント）：「" + r1 + "段目の左から" + c1 + "番目」をめくると【" + ic + "】が出るよ！";
        } else if (mem.hintLv === 3) {
          mem.msg = "💡 ヒント3/4（絞り込み）：もう1枚の【" + ic + "】は「上から" + r2 + "段目」のどこかに隠れているよ！";
        } else {
          mem.msg = "💡 ヒント4/4（ズバリ）：【" + ic + "】のペアは「" + r1 + "段目・左から" + c1 + "番目」と「" + r2 + "段目・左から" + c2 + "番目」だよ！";
        }
        P.playSE("spark"); renderMem(el);
      });
      el.querySelectorAll("[data-mi]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (mem.lock) return;
          var i = Number(b.getAttribute("data-mi")), c = mem.cards[i];
          if (c.open || c.done) return;
          c.open = true; mem.picks.push(i); P.playSE("cursor");
          if (mem.picks.length === 2) {
            mem.turns++;
            var a = mem.cards[mem.picks[0]], b2 = mem.cards[mem.picks[1]];
            if (a.ic === b2.ic) {
              a.done = true; b2.done = true; mem.picks = []; mem.combo++;
              if (mem.cards.every(function (x) { return x.done; })) {
                var reward = mem.pairs * 3 + Math.max(0, (mem.pairs * 2 - mem.turns) * 2) + mem.combo * 2;
                var r = P.addPoints(reward, { fromGame: true, gameId: "memory", exp: 14, statKey: "memoryClears" });
                mem.msg = "🎉 全ペア完成！（" + mem.turns + "回）＋" + r.actualDelta + " pt 獲得！";
                P.playSE("fanfare");
              } else {
                mem.hintLv = 0; mem.msg = "✨ ペア発見！（" + mem.combo + "連続コンボ）"; P.playSE("spark");
              }
            } else {
              mem.combo = 0; mem.lock = true; mem.msg = "おしい！場所を覚えて次へ！";
              setTimeout(function () { a.open = false; b2.open = false; mem.picks = []; mem.lock = false; renderMem(el); }, 550);
            }
          }
          renderMem(el);
        });
      });
    }
  });

  // =========================================================================
  // 3) きらめきライトアウト（論理パズル：押すと上下左右が反転、全消灯でクリア）
  // =========================================================================
  function toggleLights(board, size, idx) {
    var r = Math.floor(idx / size), c = idx % size;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
      if (p[0] >= 0 && p[0] < size && p[1] >= 0 && p[1] < size) {
        var k = p[0] * size + p[1];
        board[k] = board[k] ? 0 : 1;
      }
    });
  }
  function makeLightsBoard(size) {
    var b = new Array(size * size).fill(0);
    var clicks = size === 3 ? 5 : 8;
    for (var i = 0; i < clicks; i++) toggleLights(b, size, Math.floor(Math.random() * b.length));
    if (b.every(function (v) { return v === 0; })) toggleLights(b, size, 0);
    return b;
  }
  function solveLightsStep(board, size) {
    var n = size * size, mat = [];
    for (var i = 0; i < n; i++) {
      var row = new Array(n + 1).fill(0);
      var r = Math.floor(i / size), c = i % size;
      [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) {
        if (p[0] >= 0 && p[0] < size && p[1] >= 0 && p[1] < size) row[p[0] * size + p[1]] = 1;
      });
      row[n] = board[i] ? 1 : 0;
      mat.push(row);
    }
    var piv = 0;
    for (var col = 0; col < n && piv < n; col++) {
      var sel = -1;
      for (var r2 = piv; r2 < n; r2++) { if (mat[r2][col]) { sel = r2; break; } }
      if (sel < 0) continue;
      var tmp = mat[piv]; mat[piv] = mat[sel]; mat[sel] = tmp;
      for (var r3 = 0; r3 < n; r3++) {
        if (r3 !== piv && mat[r3][col]) { for (var c2 = col; c2 <= n; c2++) mat[r3][c2] ^= mat[piv][c2]; }
      }
      piv++;
    }
    for (var i2 = 0; i2 < n; i2++) { if (mat[i2][i2] && mat[i2][n]) return i2; }
    return board.indexOf(1);
  }
  var lg = { size: 3, board: makeLightsBoard(3), moves: 0, solved: false, hintLv: 0, msg: "押したマスと上下左右が反転します。すべての星ライトを消そう！" };

  P.registerGame("lights", {
    icon: "💡", name: "ライトアウト",
    render: function renderLights(el) {
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "💡 きらめきライトアウト（手数：" + lg.moves + "）"; hd.appendChild(stEl);
      var szBox = document.createElement("div");
      [3, 4].forEach(function (sz, i) {
        if (i > 0) szBox.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var b = document.createElement("button"); b.type = "button"; b.className = "v14-pk-btn " + (lg.size === sz ? "" : "sec"); b.setAttribute("data-lsz", String(sz)); b.textContent = sz + "×" + sz; szBox.appendChild(b);
      });
      hd.appendChild(szBox); card.appendChild(hd);
      var gr = document.createElement("div"); gr.style.cssText = "display:grid;grid-template-columns:repeat(" + lg.size + ",1fr);gap:8px;max-width:290px;margin:12px auto;";
      lg.board.forEach(function (v, idx) {
        var cb = document.createElement("button"); cb.type = "button"; cb.setAttribute("data-li", String(idx));
        cb.style.cssText = "padding:18px 0;border-radius:10px;font-size:20px;border:2px solid " + (v ? "#facc15" : "#334155") + ";background:" + (v ? "rgba(250,204,21,.3)" : "#0f172a") + ";cursor:pointer;";
        cb.textContent = v ? "💡" : "🌑"; gr.appendChild(cb);
      });
      card.appendChild(gr);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
      var bNew = document.createElement("button"); bNew.type = "button"; bNew.id = "v14-lg-new"; bNew.className = "v14-pk-btn sec"; bNew.textContent = "🔄 新しい問題を作る";
      var bHint = document.createElement("button"); bHint.type = "button"; bHint.id = "v14-lg-hint"; bHint.className = "v14-pk-btn sec"; bHint.textContent = "💡 ヒント(" + Math.min(4, lg.hintLv + 1) + "/4)";
      acts.appendChild(bNew); acts.appendChild(bHint); card.appendChild(acts);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(lg.msg || "");
      card.appendChild(msg); el.appendChild(card);

      el.querySelectorAll("[data-lsz]").forEach(function (b) {
        b.addEventListener("click", function () { lg.size = Number(b.getAttribute("data-lsz")); lg.board = makeLightsBoard(lg.size); lg.moves = 0; lg.solved = false; renderLights(el); });
      });
      el.querySelector("#v14-lg-new").addEventListener("click", function () { lg.board = makeLightsBoard(lg.size); lg.moves = 0; lg.solved = false; lg.msg = "全消灯を目指そう！"; renderLights(el); });
      var lgHintB = el.querySelector("#v14-lg-hint");
      if (lgHintB) lgHintB.addEventListener("click", function () {
        if (lg.solved) { lg.msg = "全消灯クリア済みです！新しい問題に挑戦しよう！"; renderLights(el); return; }
        lg.hintLv = Math.min(4, lg.hintLv + 1);
        var idx = solveLightsStep(lg.board, lg.size);
        var rr = Math.floor(idx / lg.size) + 1, cc = (idx % lg.size) + 1;
        if (lg.hintLv === 1) {
          lg.msg = "💡 ヒント1/4（方向性）：上の段から順番に、光っているマスの『1つ下のマス』を押して消していくのがコツだよ！";
        } else if (lg.hintLv === 2) {
          lg.msg = "💡 ヒント2/4（注目ポイント）：いまの盤面では「上から" + rr + "段目」のどこかのマスを押すと全消灯に近づくよ！";
        } else if (lg.hintLv === 3) {
          lg.msg = "💡 ヒント3/4（絞り込み）：タテの列は「左から" + cc + "番目」の列に注目！（そのマスと上下左右が反転するよ）";
        } else {
          lg.msg = "💡 ヒント4/4（次の一手）：ズバリ「上から" + rr + "段目・左から" + cc + "番目」のマスを押してみよう！";
        }
        P.playSE("spark"); renderLights(el);
      });
      el.querySelectorAll("[data-li]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (lg.solved) return;
          toggleLights(lg.board, lg.size, Number(b.getAttribute("data-li")));
          lg.moves++; lg.hintLv = 0;
          if (lg.board.every(function (v) { return v === 0; })) {
            lg.solved = true;
            var r = P.addPoints(lg.size === 3 ? 18 : 42, { fromGame: true, gameId: "lights", exp: 14, statKey: "lightsClears" });
            lg.msg = "🎉 全消灯クリア！（" + lg.moves + "手）＋" + r.actualDelta + " pt 獲得！";
            P.playSE("fanfare");
          } else { P.playSE("cursor"); }
          renderLights(el);
        });
      });
    }
  });

  // =========================================================================
  // 4) 星読みカラー推理（ヒット＆ブロー：論理推理パズル）
  // =========================================================================
  var COLORS = ["🔴", "🔵", "🟢", "🟡", "🟣", "⚪"];
  function makeSecret(len) {
    var pool = COLORS.slice(), res = [];
    for (var i = 0; i < len; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      res.push(pool.splice(idx, 1)[0]);
    }
    return res;
  }
  var cd = { len: 3, secret: makeSecret(3), guess: ["🔴", "🔵", "🟢"], logs: [], done: false, hintLv: 0, msg: "色の並びを推理しよう！🎯ヒット＝位置も色も正解／✨ブロー＝色だけ正解" };

  P.registerGame("code", {
    icon: "🔍", name: "カラー推理",
    render: function renderCode(el) {
      var d = P.getData();
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🔍 星読みカラー推理（残り挑戦：" + Math.max(0, 8 - cd.logs.length) + "回）"; hd.appendChild(stEl);
      var lenBox = document.createElement("div");
      [3, 4].forEach(function (ln, i) {
        if (i > 0) lenBox.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var b = document.createElement("button"); b.type = "button"; b.className = "v14-pk-btn " + (cd.len === ln ? "" : "sec"); b.setAttribute("data-clen", String(ln)); b.textContent = ln + "色"; lenBox.appendChild(b);
      });
      hd.appendChild(lenBox); card.appendChild(hd);
      var gWrap = document.createElement("div"); gWrap.style.cssText = "text-align:center;margin:12px 0;";
      cd.guess.forEach(function (c, i) {
        if (i > 0) gWrap.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })(" "));
        var gb = document.createElement("button"); gb.type = "button"; gb.setAttribute("data-cg", String(i));
        gb.style.cssText = "padding:10px 14px;font-size:24px;border-radius:10px;border:2px solid #38bdf8;background:#0f172a;cursor:pointer;";
        gb.textContent = String(c); gWrap.appendChild(gb);
      });
      card.appendChild(gWrap);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;";
      var bTry = document.createElement("button"); bTry.type = "button"; bTry.id = "v14-cd-try"; bTry.className = "v14-pk-btn"; bTry.disabled = !!cd.done; bTry.textContent = "🔍 推理する！"; acts.appendChild(bTry);
      if ((d.gifts.hintTicket || 0) > 0 && !cd.done) { var bTk = document.createElement("button"); bTk.type = "button"; bTk.id = "v14-cd-hint"; bTk.className = "v14-pk-btn sec"; bTk.textContent = "🎁 ヒント券(残り" + d.gifts.hintTicket + ")"; acts.appendChild(bTk); }
      if (!cd.done) { var bSh = document.createElement("button"); bSh.type = "button"; bSh.id = "v14-cd-stephint"; bSh.className = "v14-pk-btn sec"; bSh.textContent = "💡 ヒント(" + Math.min(4, cd.hintLv + 1) + "/4)"; acts.appendChild(bSh); }
      var bNew = document.createElement("button"); bNew.type = "button"; bNew.id = "v14-cd-new"; bNew.className = "v14-pk-btn sec"; bNew.textContent = "🔄 新しい暗号"; acts.appendChild(bNew);
      card.appendChild(acts);
      var lWrap = document.createElement("div"); lWrap.style.cssText = "max-width:420px;margin:0 auto;";
      if (cd.logs.length) {
        cd.logs.forEach(function (lgRow, idx) {
          var r = document.createElement("div"); r.style.cssText = "font-size:13px;padding:4px 8px;background:rgba(15,23,42,.6);border-radius:6px;margin-bottom:4px;";
          r.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })((idx + 1) + "回目：" + lgRow.g.join(" ") + " → "));
          var sb = document.createElement("strong"); sb.textContent = "🎯ヒット " + lgRow.h + " ／ ✨ブロー " + lgRow.b; r.appendChild(sb);
          lWrap.appendChild(r);
        });
      } else {
        var em = document.createElement("div"); em.style.cssText = "font-size:12px;color:#94a3b8;"; em.textContent = "色ボタンをタップして切り替え、「推理する！」を押そう。"; lWrap.appendChild(em);
      }
      card.appendChild(lWrap);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(cd.msg || "");
      card.appendChild(msg); el.appendChild(card);

      el.querySelectorAll("[data-clen]").forEach(function (b) {
        b.addEventListener("click", function () {
          cd.len = Number(b.getAttribute("data-clen")); cd.secret = makeSecret(cd.len);
          cd.guess = COLORS.slice(0, cd.len); cd.logs = []; cd.done = false; cd.hintLv = 0; renderCode(el);
        });
      });
      el.querySelectorAll("[data-cg]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (cd.done) return;
          var idx = Number(b.getAttribute("data-cg"));
          cd.guess[idx] = COLORS[(COLORS.indexOf(cd.guess[idx]) + 1) % COLORS.length];
          P.playSE("cursor"); renderCode(el);
        });
      });
      var hintB = el.querySelector("#v14-cd-hint");
      if (hintB) hintB.addEventListener("click", function () {
        if (P.consumeGift("hintTicket")) { cd.msg = "🎁 ヒント：左から1番目の色は【" + cd.secret[0] + "】です！"; P.playSE("spark"); renderCode(el); }
      });
      var cdStepHint = el.querySelector("#v14-cd-stephint");
      if (cdStepHint) cdStepHint.addEventListener("click", function () {
        if (cd.done) return;
        cd.hintLv = Math.min(4, cd.hintLv + 1);
        if (cd.hintLv === 1) {
          cd.msg = "💡 ヒント1/4（方向性）：正解の中には【" + cd.secret[cd.len - 1] + "】が含まれているよ！（位置はヒットとブローから推理しよう）";
        } else if (cd.hintLv === 2) {
          cd.msg = "💡 ヒント2/4（注目ポイント）：左から1番目の色は【" + cd.secret[0] + "】だよ！";
        } else if (cd.hintLv === 3) {
          cd.msg = "💡 ヒント3/4（絞り込み）：左から2番目の色は【" + cd.secret[1] + "】だよ！（1番目と合わせて整理しよう）";
        } else {
          var extra4 = cd.len >= 4 ? "（4番目は残りの色のうち、ヒント1の【" + cd.secret[cd.len - 1] + "】だよ！）" : "（これで3色すべて確定！並べて推理を押そう！）";
          cd.msg = "💡 ヒント4/4（核心ガイド）：左から3番目の色は【" + cd.secret[2] + "】だよ！" + extra4;
        }
        P.playSE("spark"); renderCode(el);
      });
      el.querySelector("#v14-cd-new").addEventListener("click", function () {
        cd.secret = makeSecret(cd.len); cd.guess = COLORS.slice(0, cd.len); cd.logs = []; cd.done = false; cd.hintLv = 0; cd.msg = "新しい暗号を推理しよう！";
        renderCode(el);
      });
      el.querySelector("#v14-cd-try").addEventListener("click", function () {
        var h = 0, b = 0;
        for (var i = 0; i < cd.len; i++) {
          if (cd.guess[i] === cd.secret[i]) h++;
          else if (cd.secret.indexOf(cd.guess[i]) !== -1) b++;
        }
        cd.logs.push({ g: cd.guess.slice(), h: h, b: b });
        if (h === cd.len) {
          cd.done = true;
          var reward = (cd.len === 3 ? 22 : 45) + Math.max(0, (8 - cd.logs.length) * 4);
          var r = P.addPoints(reward, { fromGame: true, gameId: "code", exp: 16, statKey: "codeClears" });
          cd.msg = "🎉 見事に解読！（" + cd.logs.length + "回目）＋" + r.actualDelta + " pt 獲得！";
          P.playSE("fanfare");
        } else if (cd.logs.length >= 8) {
          cd.done = true;
          cd.msg = "正解は " + cd.secret.join(" ") + " でした！新しい暗号で再挑戦しよう！";
          P.playSE("wrong");
        } else {
          cd.msg = "ヒット " + h + " ／ ブロー " + b + "！ヒントを手がかりに絞り込もう！";
          P.playSE("cursor");
        }
        renderCode(el);
      });
    }
  });
})();
/* V14_PARK_GAMES_A_END */
