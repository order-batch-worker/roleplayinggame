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
  var sl = { size: 3, board: makeSlideBoard(3), moves: 0, solved: false, paid: false, msg: "数字を1から順番に並べよう！（参加パス5ptでスター報酬／無料練習もOK）" };

  P.registerGame("slide", {
    icon: "🧩", name: "星くずスライド",
    render: function renderSlide(el) {
      var cells = sl.board.map(function (v, idx) {
        return '<button type="button" data-si="' + idx + '" style="padding:' + (sl.size === 3 ? "16px" : "11px") + ' 0;border-radius:9px;font-size:18px;font-weight:800;border:2px solid ' + (v === 0 ? "#1e293b" : (v === idx + 1 ? "#4ade80" : "#38bdf8")) + ';background:' + (v === 0 ? "rgba(15,23,42,.3)" : "#0f172a") + ';color:#f8fafc;cursor:pointer;">' + (v === 0 ? "" : v) + '</button>';
      }).join("");
      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">' +
        '    <strong>🧩 星くずスライドパズル（手数：' + sl.moves + '）</strong>' +
        '    <div><button type="button" class="v14-pk-btn ' + (sl.size === 3 ? "" : "sec") + '" data-ssz="3">3×3</button> <button type="button" class="v14-pk-btn ' + (sl.size === 4 ? "" : "sec") + '" data-ssz="4">4×4</button></div>' +
        '  </div>' +
        '  <div style="display:grid;grid-template-columns:repeat(' + sl.size + ',1fr);gap:6px;max-width:300px;margin:12px auto;">' + cells + '</div>' +
        '  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '    <button type="button" id="v14-sl-pay" class="v14-pk-btn">🌟 チャレンジ開始（5pt → クリア報酬' + (sl.size === 3 ? 25 : 65) + 'pt）</button>' +
        '    <button type="button" id="v14-sl-free" class="v14-pk-btn sec">🔄 無料練習シャッフル</button>' +
        '  </div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(sl.msg) + '</div>' +
        '</div>';

      el.querySelectorAll("[data-ssz]").forEach(function (b) {
        b.addEventListener("click", function () {
          sl.size = Number(b.getAttribute("data-ssz"));
          sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = false;
          P.playSE("cursor"); renderSlide(el);
        });
      });
      el.querySelector("#v14-sl-pay").addEventListener("click", function () {
        if (!P.spendPoints(5)) { sl.msg = "スターポイントが5pt足りません。無料練習またはノート提出で貯めよう！"; P.playSE("wrong"); renderSlide(el); return; }
        sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = true;
        sl.msg = "チャレンジ開始！1から順に並べてクリアしよう！";
        P.playSE("cursor"); renderSlide(el);
      });
      el.querySelector("#v14-sl-free").addEventListener("click", function () {
        sl.board = makeSlideBoard(sl.size); sl.moves = 0; sl.solved = false; sl.paid = false;
        sl.msg = "無料練習モードでシャッフルしました！";
        P.playSE("cursor"); renderSlide(el);
      });
      el.querySelectorAll("[data-si]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (sl.solved) return;
          var idx = Number(b.getAttribute("data-si")), blank = sl.board.indexOf(0);
          var r1 = Math.floor(idx / sl.size), c1 = idx % sl.size, r2 = Math.floor(blank / sl.size), c2 = blank % sl.size;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
          sl.board[blank] = sl.board[idx]; sl.board[idx] = 0; sl.moves++;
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
  var mem = { pairs: 6, cards: makeMemCards(6), picks: [], turns: 0, combo: 0, lock: false, msg: "同じ星の絵柄を2枚見つけよう！連続正解でコンボボーナス！" };

  P.registerGame("memory", {
    icon: "🃏", name: "記憶の星めぐり",
    render: function renderMem(el) {
      var cols = mem.pairs === 6 ? 4 : 5;
      var htmlCards = mem.cards.map(function (c, i) {
        var show = c.open || c.done;
        return '<button type="button" data-mi="' + i + '" style="padding:12px 0;border-radius:9px;font-size:22px;border:2px solid ' + (c.done ? "#4ade80" : (c.open ? "#facc15" : "#475569")) + ';background:' + (show ? "#1e293b" : "#0f172a") + ';cursor:pointer;">' + (show ? c.ic : "✦") + '</button>';
      }).join("");
      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">' +
        '    <strong>🃏 記憶の星めぐり（めくり回数：' + mem.turns + '／コンボ：' + mem.combo + '）</strong>' +
        '    <div><button type="button" class="v14-pk-btn ' + (mem.pairs === 6 ? "" : "sec") + '" data-mp="6">12枚</button> <button type="button" class="v14-pk-btn ' + (mem.pairs === 8 ? "" : "sec") + '" data-mp="8">16枚</button> <button type="button" class="v14-pk-btn ' + (mem.pairs === 10 ? "" : "sec") + '" data-mp="10">20枚</button></div>' +
        '  </div>' +
        '  <div style="display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:6px;max-width:380px;margin:12px auto;">' + htmlCards + '</div>' +
        '  <div style="text-align:center;"><button type="button" id="v14-mem-new" class="v14-pk-btn sec">🔄 新しいカードで遊ぶ</button></div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(mem.msg) + '</div>' +
        '</div>';

      el.querySelectorAll("[data-mp]").forEach(function (b) {
        b.addEventListener("click", function () {
          mem.pairs = Number(b.getAttribute("data-mp")); mem.cards = makeMemCards(mem.pairs); mem.picks = []; mem.turns = 0; mem.combo = 0; mem.lock = false;
          renderMem(el);
        });
      });
      el.querySelector("#v14-mem-new").addEventListener("click", function () {
        mem.cards = makeMemCards(mem.pairs); mem.picks = []; mem.turns = 0; mem.combo = 0; mem.lock = false; mem.msg = "スタート！同じ絵柄を見つけよう！";
        renderMem(el);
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
                mem.msg = "✨ ペア発見！（" + mem.combo + "連続コンボ）"; P.playSE("spark");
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
  var lg = { size: 3, board: makeLightsBoard(3), moves: 0, solved: false, msg: "押したマスと上下左右が反転します。すべての星ライトを消そう！" };

  P.registerGame("lights", {
    icon: "💡", name: "ライトアウト",
    render: function renderLights(el) {
      var cells = lg.board.map(function (v, idx) {
        return '<button type="button" data-li="' + idx + '" style="padding:18px 0;border-radius:10px;font-size:20px;border:2px solid ' + (v ? "#facc15" : "#334155") + ';background:' + (v ? "rgba(250,204,21,.3)" : "#0f172a") + ';cursor:pointer;">' + (v ? "💡" : "🌑") + '</button>';
      }).join("");
      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">' +
        '    <strong>💡 きらめきライトアウト（手数：' + lg.moves + '）</strong>' +
        '    <div><button type="button" class="v14-pk-btn ' + (lg.size === 3 ? "" : "sec") + '" data-lsz="3">3×3</button> <button type="button" class="v14-pk-btn ' + (lg.size === 4 ? "" : "sec") + '" data-lsz="4">4×4</button></div>' +
        '  </div>' +
        '  <div style="display:grid;grid-template-columns:repeat(' + lg.size + ',1fr);gap:8px;max-width:290px;margin:12px auto;">' + cells + '</div>' +
        '  <div style="text-align:center;"><button type="button" id="v14-lg-new" class="v14-pk-btn sec">🔄 新しい問題を作る</button></div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(lg.msg) + '</div>' +
        '</div>';

      el.querySelectorAll("[data-lsz]").forEach(function (b) {
        b.addEventListener("click", function () { lg.size = Number(b.getAttribute("data-lsz")); lg.board = makeLightsBoard(lg.size); lg.moves = 0; lg.solved = false; renderLights(el); });
      });
      el.querySelector("#v14-lg-new").addEventListener("click", function () { lg.board = makeLightsBoard(lg.size); lg.moves = 0; lg.solved = false; lg.msg = "全消灯を目指そう！"; renderLights(el); });
      el.querySelectorAll("[data-li]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (lg.solved) return;
          toggleLights(lg.board, lg.size, Number(b.getAttribute("data-li")));
          lg.moves++;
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
  var cd = { len: 3, secret: makeSecret(3), guess: ["🔴", "🔵", "🟢"], logs: [], done: false, msg: "色の並びを推理しよう！🎯ヒット＝位置も色も正解／✨ブロー＝色だけ正解" };

  P.registerGame("code", {
    icon: "🔍", name: "カラー推理",
    render: function renderCode(el) {
      var d = P.getData();
      var guessHtml = cd.guess.map(function (c, i) {
        return '<button type="button" data-cg="' + i + '" style="padding:10px 14px;font-size:24px;border-radius:10px;border:2px solid #38bdf8;background:#0f172a;cursor:pointer;">' + c + '</button>';
      }).join(" ");
      var logHtml = cd.logs.length ? cd.logs.map(function (lgRow, idx) {
        return '<div style="font-size:13px;padding:4px 8px;background:rgba(15,23,42,.6);border-radius:6px;margin-bottom:4px;">' + (idx + 1) + '回目：' + lgRow.g.join(" ") + ' → <strong>🎯ヒット ' + lgRow.h + ' ／ ✨ブロー ' + lgRow.b + '</strong></div>';
      }).join("") : '<div style="font-size:12px;color:#94a3b8;">色ボタンをタップして切り替え、「推理する！」を押そう。</div>';

      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">' +
        '    <strong>🔍 星読みカラー推理（残り挑戦：' + Math.max(0, 8 - cd.logs.length) + '回）</strong>' +
        '    <div><button type="button" class="v14-pk-btn ' + (cd.len === 3 ? "" : "sec") + '" data-clen="3">3色</button> <button type="button" class="v14-pk-btn ' + (cd.len === 4 ? "" : "sec") + '" data-clen="4">4色</button></div>' +
        '  </div>' +
        '  <div style="text-align:center;margin:12px 0;">' + guessHtml + '</div>' +
        '  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;">' +
        '    <button type="button" id="v14-cd-try" class="v14-pk-btn"' + (cd.done ? " disabled" : "") + '>🔍 推理する！</button>' +
        ((d.gifts.hintTicket || 0) > 0 && !cd.done ? '<button type="button" id="v14-cd-hint" class="v14-pk-btn sec">🎁 ヒント券(残り' + d.gifts.hintTicket + ')</button>' : '') +
        '    <button type="button" id="v14-cd-new" class="v14-pk-btn sec">🔄 新しい暗号</button>' +
        '  </div>' +
        '  <div style="max-width:420px;margin:0 auto;">' + logHtml + '</div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(cd.msg) + '</div>' +
        '</div>';

      el.querySelectorAll("[data-clen]").forEach(function (b) {
        b.addEventListener("click", function () {
          cd.len = Number(b.getAttribute("data-clen")); cd.secret = makeSecret(cd.len);
          cd.guess = COLORS.slice(0, cd.len); cd.logs = []; cd.done = false; renderCode(el);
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
      el.querySelector("#v14-cd-new").addEventListener("click", function () {
        cd.secret = makeSecret(cd.len); cd.guess = COLORS.slice(0, cd.len); cd.logs = []; cd.done = false; cd.msg = "新しい暗号を推理しよう！";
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
