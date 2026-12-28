/* V16_PARK_GAMES_C_START - 12 Additional Educational Minigames (Total 20) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var P = SL.V14StudyPark;
  if (!P || !P.registerGame) return;

  function esc(s) { return P.esc ? P.esc(s) : String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m]; }); }
  function playSE(k) { try { P.playSE && P.playSE(k); } catch (e) { void e; } }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pkcClr(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function pkcDecodeEnt(str) {
    return String(str || "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, function (_, k) {
      return ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[k] || "";
    });
  }
  function pkcTxt(str) {
    if (typeof document.createTextNode === "function") return document.createTextNode(String(str || ""));
    var sp = document.createElement("span");
    sp.textContent = String(str || "");
    return sp;
  }
  function pkcSetMarkup(rootEl, markup) {
    pkcClr(rootEl);
    var ALLOWED_HTML = {"div":1,"span":1,"strong":1,"br":1,"button":1,"input":1};
    var ALLOWED_SVG = {"svg":1,"circle":1,"line":1,"text":1};
    var VOID_TAGS = { br: 1, hr: 1, input: 1 };
    var ALLOWED_ATTR = {"id":1,"class":1,"style":1,"type":1,"value":1,"placeholder":1,"disabled":1,"width":1,"height":1,"viewbox":1,"cx":1,"cy":1,"r":1,"x":1,"y":1,"x1":1,"y1":1,"x2":1,"y2":1,"fill":1,"stroke":1,"stroke-width":1,"stroke-linecap":1,"text-anchor":1,"font-size":1,"font-weight":1};
    var SVG_NS = "http://www.w3.org/2000/svg";
    var stack = [{ el: rootEl, tag: "", svg: false }];
    var skipTag = "";
    var re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?)>|([^<]+|<)/g;
    var attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
    var m;
    while ((m = re.exec(String(markup || ""))) !== null) {
      if (m[4] != null) {
        if (!skipTag) stack[stack.length - 1].el.appendChild(pkcTxt(pkcDecodeEnt(m[4])));
        continue;
      }
      if (!m[1]) continue;
      var tag = m[1].toLowerCase();
      var isClose = m[0].charAt(1) === "/";
      var selfClose = !!m[3] || !!VOID_TAGS[tag];
      if (isClose) {
        if (skipTag) { if (tag === skipTag) skipTag = ""; continue; }
        for (var si = stack.length - 1; si > 0; si--) {
          if (stack[si].tag === tag) { stack.length = si; break; }
        }
        continue;
      }
      if (skipTag) continue;
      if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object" || tag === "embed") {
        if (!selfClose) skipTag = tag;
        continue;
      }
      var parent = stack[stack.length - 1];
      var inSvg = (tag === "svg") || (parent.svg && !!ALLOWED_SVG[tag]);
      if (!inSvg && !ALLOWED_HTML[tag]) continue;
      var node = (inSvg && typeof document.createElementNS === "function")
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
      var rawAttrs = m[2] || "";
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1], anLow = an.toLowerCase();
        var isData = /^data-[a-z0-9-]+$/.test(anLow);
        if (!isData && !ALLOWED_ATTR[anLow]) continue;
        var hasVal = am[2] != null || am[3] != null || am[4] != null;
        var av = hasVal ? pkcDecodeEnt(am[2] != null ? am[2] : (am[3] != null ? am[3] : am[4])) : "";
        if (anLow === "style" && /expression\s*\(|url\s*\(\s*['"]?\s*javascript:/i.test(av)) continue;
        if (anLow === "disabled") {
          node.disabled = true;
          node.setAttribute("disabled", "");
          continue;
        }
        node.setAttribute(inSvg && anLow === "viewbox" ? "viewBox" : an, av);
        if (anLow === "value" && tag === "input") node.value = av;
      }
      parent.el.appendChild(node);
      if (!selfClose) stack.push({ el: node, tag: tag, svg: inSvg });
    }
  }

  // 共通：4段階ヒントUI＆参加パス/クリア報酬ヘルパー
  function renderHintArea(state, hints) {
    var lv = state.hintLv || 0;
    var out = '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;">';
    out += '<button type="button" class="v14-pk-btn sec" data-c-hint="1">💡 ヒント(' + lv + '/4)</button>';
    out += '<button type="button" class="v14-pk-btn sec" data-c-pass="1">' + (state.paid ? "🎫 参加パス有効(報酬UP)" : "🎫 参加パス(5ptで報酬3倍)") + '</button>';
    out += '<button type="button" class="v14-pk-btn sec" data-c-reset="1">🔄 あたらしい問題</button>';
    out += '</div>';
    if (lv > 0) {
      var idx = Math.min(hints.length - 1, lv - 1);
      out += '<div style="margin-top:6px;padding:7px 10px;border-radius:8px;background:rgba(250,204,21,0.14);border:1px solid rgba(250,204,21,0.45);font-size:12px;color:#fef08a;">💡 ヒント' + lv + '/4：' + esc(hints[idx]) + '</div>';
    }
    return out;
  }

  function bindCommonBtns(el, state, onReset, rerender) {
    var hb = el.querySelector("[data-c-hint]");
    if (hb) hb.addEventListener("click", function () { state.hintLv = ((state.hintLv || 0) % 4) + 1; playSE("cursor"); rerender(); });
    var pb = el.querySelector("[data-c-pass]");
    if (pb) pb.addEventListener("click", function () {
      if (state.paid) return;
      if (P.spendPoints && P.spendPoints(5)) { state.paid = true; state.msg = "🎫 参加パスON！クリア報酬が3倍になります！"; playSE("confirm"); }
      else { state.msg = "スターポイントが5pt足りません（無料練習でもクリア報酬がもらえます！）"; playSE("wrong"); }
      rerender();
    });
    var rb = el.querySelector("[data-c-reset]");
    if (rb) rb.addEventListener("click", function () { state.hintLv = 0; playSE("cursor"); onReset(); rerender(); });
  }

  function awardGameClear(state, basePt, expAmt, gameId) {
    var mult = state.paid ? 3 : 1;
    var pts = Math.round(basePt * mult);
    state.paid = false;
    var actual = pts;
    if (P.addPoints) {
      var r = P.addPoints(pts, { fromGame: true, gameId: gameId || "", exp: expAmt || 14, statKey: "gamesWon", statInc: 1 });
      if (r && typeof r.actualDelta === "number" && r.actualDelta > 0) actual = r.actualDelta;
    }
    playSE("fanfare");
    return actual;
  }

  // =========================================================================
  // 9) 🔲 4×4 星数独（論理パズル）
  // =========================================================================
  var SUDOKU_BANK = [
    { sol: [1,2,3,4, 3,4,1,2, 2,1,4,3, 4,3,2,1], givens: [0,2,5,6,9,10,13,15] },
    { sol: [2,1,4,3, 4,3,2,1, 1,2,3,4, 3,4,1,2], givens: [0,3,4,7,8,11,12,14] },
    { sol: [3,4,1,2, 1,2,3,4, 4,3,2,1, 2,1,4,3], givens: [1,2,4,6,9,11,12,15] },
    { sol: [4,1,2,3, 2,3,4,1, 3,4,1,2, 1,2,3,4], givens: [0,1,6,7,8,10,13,14] }
  ];
  function newSudoku() {
    var p = SUDOKU_BANK[randInt(0, SUDOKU_BANK.length - 1)];
    var board = p.sol.map(function (v, i) { return p.givens.indexOf(i) >= 0 ? v : 0; });
    return { sol: p.sol.slice(), fixed: p.givens.slice(), board: board, sel: -1, solved: false, paid: false, hintLv: 0, msg: "縦・横・2×2ブロックに 1〜4 が1つずつ入るように埋めよう！" };
  }
  var gSudoku = newSudoku();
  P.registerGame("sudoku4", {
    icon: "🔲", name: "4×4星数独", cat: "puzzle",
    render: function renderSudoku(el) {
      var firstEmpty = -1;
      for (var k = 0; k < 16; k++) if (gSudoku.board[k] === 0 || gSudoku.board[k] !== gSudoku.sol[k]) { firstEmpty = k; break; }
      var hints = [
        "まず数字が3つ埋まっている行・列・2×2ブロックから探そう！",
        "同じ横の列・縦の列・2×2の枠の中に同じ数字は入れられないよ。",
        firstEmpty >= 0 ? ("左上から数えて " + (Math.floor(firstEmpty / 4) + 1) + "行目・" + ((firstEmpty % 4) + 1) + "列目に注目しよう！") : "もうすぐ完成！",
        firstEmpty >= 0 ? ("こたえヒント：" + (Math.floor(firstEmpty / 4) + 1) + "行" + ((firstEmpty % 4) + 1) + "列は『" + gSudoku.sol[firstEmpty] + "』だよ！") : "全部正解だよ！"
      ];
      var cells = gSudoku.board.map(function (v, idx) {
        var isFix = gSudoku.fixed.indexOf(idx) >= 0;
        var r = Math.floor(idx / 4), c = idx % 4;
        var bRight = c === 1 ? "3px solid #facc15" : "1px solid #475569";
        var bBot = r === 1 ? "3px solid #facc15" : "1px solid #475569";
        var bg = isFix ? "rgba(30,64,175,0.45)" : (gSudoku.sel === idx ? "rgba(250,204,21,0.28)" : "#0f172a");
        return '<button type="button" data-sdk="' + idx + '" style="padding:12px 0;font-size:18px;font-weight:900;color:' + (isFix ? "#93c5fd" : "#fef08a") + ';background:' + bg + ';border:1px solid #475569;border-right:' + bRight + ';border-bottom:' + bBot + ';border-radius:6px;cursor:' + (isFix ? "default" : "pointer") + ';">' + (v || "・") + '</button>';
      }).join("");
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🔲 4×4 星数独パズル</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gSudoku.msg) + '</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:250px;margin:0 auto 10px;">' + cells + '</div>' +
        '  <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">' +
        [1,2,3,4,0].map(function (n) { return '<button type="button" class="v14-pk-btn" data-sdk-num="' + n + '">' + (n ? n : "消す") + '</button>'; }).join("") +
        '  </div>' + renderHintArea(gSudoku, hints) + '</div>');
      el.querySelectorAll("[data-sdk]").forEach(function (b) {
        b.addEventListener("click", function () {
          var idx = parseInt(b.getAttribute("data-sdk"), 10);
          if (gSudoku.fixed.indexOf(idx) >= 0 || gSudoku.solved) return;
          gSudoku.sel = idx; playSE("cursor"); renderSudoku(el);
        });
      });
      el.querySelectorAll("[data-sdk-num]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gSudoku.sel < 0 || gSudoku.solved) return;
          var n = parseInt(b.getAttribute("data-sdk-num"), 10);
          gSudoku.board[gSudoku.sel] = n; playSE("confirm");
          var ok = gSudoku.board.every(function (v, i) { return v === gSudoku.sol[i]; });
          if (ok) { gSudoku.solved = true; var pts = awardGameClear(gSudoku, 18, 18, "sudoku4"); gSudoku.msg = "🎉 4×4星数独クリア！ ⭐+" + pts + "pt 獲得！"; }
          renderSudoku(el);
        });
      });
      bindCommonBtns(el, gSudoku, function () { gSudoku = newSudoku(); }, function () { renderSudoku(el); });
    }
  });

  // =========================================================================
  // 10) 🗼 星のハノイ塔（再帰・手順パズル）
  // =========================================================================
  function newHanoi(n) {
    var discs = []; for (var i = n; i >= 1; i--) discs.push(i);
    return { n: n, pegs: [discs, [], []], from: -1, moves: 0, solved: false, paid: false, hintLv: 0, msg: "左の円盤をすべて右の柱へ移そう！（大きい円盤を小さい円盤の上には置けないよ）" };
  }
  var gHanoi = newHanoi(3);
  P.registerGame("hanoi", {
    icon: "🗼", name: "星のハノイ塔", cat: "puzzle",
    render: function renderHanoi(el) {
      var minMoves = Math.pow(2, gHanoi.n) - 1;
      var hints = [
        "一番小さい円盤(1)を動かす先を決めると手順が見えてくるよ！",
        "まず一番大きい円盤を右の柱へ移すために、上の円盤を真ん中の柱へ集めよう。",
        "最小手数は " + minMoves + " 手だよ（" + gHanoi.n + "枚＝2の" + gHanoi.n + "乗−1）。",
        gHanoi.n === 3 ? "3枚の序盤：1を右→2を中→1を中→3を右、と動かしてみよう！" : "4枚の序盤：1を中→2を右→1を右→3を中、と進めるとスムーズだよ！"
      ];
      var cols = gHanoi.pegs.map(function (peg, pi) {
        var stack = peg.slice().reverse().map(function (d) {
          var w = 32 + d * 24;
          var colors = ["#38bdf8", "#4ade80", "#facc15", "#f472b6"];
          return '<div style="width:' + w + 'px;height:20px;margin:2px auto;border-radius:999px;background:' + colors[(d - 1) % 4] + ';color:#0f172a;font-size:12px;font-weight:900;line-height:20px;text-align:center;">' + d + '</div>';
        }).join("");
        var act = gHanoi.from === pi;
        return '<button type="button" data-hn-peg="' + pi + '" style="min-height:118px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:8px;border-radius:10px;border:2px solid ' + (act ? "#facc15" : "#475569") + ';background:' + (act ? "rgba(250,204,21,0.16)" : "rgba(15,23,42,0.75)") + ';cursor:pointer;">' + (stack || '<div style="font-size:11px;color:#64748b;margin-bottom:24px;">から</div>') + '<div style="font-size:11px;color:#cbd5e1;margin-top:6px;">' + ["左の柱", "中の柱", "右の柱(ゴール)"][pi] + '</div></button>';
      }).join("");
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><strong>🗼 星のハノイ塔（手数：' + gHanoi.moves + '／最小' + minMoves + '）</strong><div><button type="button" class="v14-pk-btn ' + (gHanoi.n === 3 ? "" : "sec") + '" data-hn-n="3">3枚</button> <button type="button" class="v14-pk-btn ' + (gHanoi.n === 4 ? "" : "sec") + '" data-hn-n="4">4枚</button></div></div>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:5px 0 8px;">' + esc(gHanoi.msg) + '</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' + cols + '</div>' +
        renderHintArea(gHanoi, hints) + '</div>');
      el.querySelectorAll("[data-hn-n]").forEach(function (b) {
        b.addEventListener("click", function () { gHanoi = newHanoi(parseInt(b.getAttribute("data-hn-n"), 10)); playSE("cursor"); renderHanoi(el); });
      });
      el.querySelectorAll("[data-hn-peg]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gHanoi.solved) return;
          var pi = parseInt(b.getAttribute("data-hn-peg"), 10);
          if (gHanoi.from < 0) {
            if (!gHanoi.pegs[pi].length) return;
            gHanoi.from = pi; playSE("cursor");
          } else if (gHanoi.from === pi) {
            gHanoi.from = -1; playSE("cancel");
          } else {
            var src = gHanoi.pegs[gHanoi.from], dst = gHanoi.pegs[pi];
            var disc = src[src.length - 1], top = dst.length ? dst[dst.length - 1] : 99;
            if (disc < top) {
              dst.push(src.pop()); gHanoi.moves++; gHanoi.from = -1; playSE("confirm");
              if (gHanoi.pegs[2].length === gHanoi.n) {
                gHanoi.solved = true;
                var pts = awardGameClear(gHanoi, gHanoi.n === 4 ? 26 : 16, 18, "hanoi");
                gHanoi.msg = "🎉 ハノイ塔クリア（" + gHanoi.moves + "手）！ ⭐+" + pts + "pt 獲得！";
              }
            } else { gHanoi.msg = "⚠ 大きい円盤は小さい円盤の上に乗せられないよ！"; gHanoi.from = -1; playSE("wrong"); }
          }
          renderHanoi(el);
        });
      });
      bindCommonBtns(el, gHanoi, function () { gHanoi = newHanoi(gHanoi.n); }, function () { renderHanoi(el); });
    }
  });

  // =========================================================================
  // 11) 🔤 言葉しりとり連鎖（語彙・国語）
  // =========================================================================
  var SHIRI_WORDS = [
    ["さくら","らっぱ","ぱんだ","だいち","ちきゅう","うみ"],
    ["ほしぞら","らいおん","りす","すいか","かぶとむし","しんりん"],
    ["たいよう","うさぎ","ぎんが","がっこう","うちゅう","うろこ"],
    ["かがく","くも","もみじ","じしゃく","くじら","らっこ"]
  ];
  var SHIRI_POOL = [
    { w: "りんご", s: "り", e: "ご" }, { w: "ごりら", s: "ご", e: "ら" }, { w: "らっぱ", s: "ら", e: "ぱ" },
    { w: "ぱんだ", s: "ぱ", e: "だ" }, { w: "だいち", s: "だ", e: "ち" }, { w: "ちきゅう", s: "ち", e: "う" },
    { w: "うちゅう", s: "う", e: "う" }, { w: "うみ", s: "う", e: "み" }, { w: "みらい", s: "み", e: "い" },
    { w: "いなずま", s: "い", e: "ま" }, { w: "まなび", s: "ま", e: "び" }, { w: "びじゅつ", s: "び", e: "つ" },
    { w: "つき", s: "つ", e: "き" }, { w: "きせつ", s: "き", e: "つ" }, { w: "つばさ", s: "つ", e: "さ" },
    { w: "さくら", s: "さ", e: "ら" }, { w: "らっこ", s: "ら", e: "こ" }, { w: "こころ", s: "こ", e: "ろ" },
    { w: "ろけっと", s: "ろ", e: "と" }, { w: "ともだち", s: "と", e: "ち" }, { w: "ちず", s: "ち", e: "ず" },
    { w: "ずかん", s: "ず", e: "ん" }
  ];
  function buildShiriChoices(curEnd, used) {
    var good = SHIRI_POOL.filter(function (x) { return x.s === curEnd && x.e !== "ん" && used.indexOf(x.w) < 0; });
    var pickGood = good.length ? good[randInt(0, good.length - 1)] : { w: curEnd + "のほし", s: curEnd, e: "し" };
    var bad = shuffle(SHIRI_POOL.filter(function (x) { return x.s !== curEnd || x.e === "ん"; })).slice(0, 3);
    return shuffle([pickGood].concat(bad));
  }
  function newShiri() {
    var start = SHIRI_POOL[randInt(0, 8)];
    var used = [start.w];
    return { chain: [start], choices: buildShiriChoices(start.e, used), target: 5, solved: false, paid: false, hintLv: 0, msg: "最後の文字につながる言葉を選んで 5連鎖をめざそう！（「ん」で終わるのはNG）" };
  }
  var gShiri = newShiri();
  P.registerGame("wordchain", {
    icon: "🔤", name: "言葉しりとり連鎖", cat: "lang",
    render: function renderShiri(el) {
      var last = gShiri.chain[gShiri.chain.length - 1];
      var ans = gShiri.choices.find(function (c) { return c.s === last.e && c.e !== "ん"; }) || gShiri.choices[0];
      var hints = [
        "いまの言葉『" + last.w + "』の最後の文字をよく見よう！",
        "『" + last.e + "』から始まる言葉を探してね（「ん」で終わらないもの）。",
        "正解の言葉は " + ans.w.length + " 文字だよ。",
        "こたえヒント：『" + ans.w + "』を選ぼう！"
      ];
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🔤 言葉しりとり連鎖（' + (gShiri.chain.length - 1) + ' / ' + gShiri.target + ' 連鎖）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gShiri.msg) + '</div>' +
        '  <div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.75);text-align:center;font-size:15px;font-weight:800;color:#fde047;margin-bottom:10px;">' +
        gShiri.chain.map(function (c) { return esc(c.w); }).join(" → ") + ' → <span style="color:#38bdf8;">「' + esc(last.e) + '」からはじまる言葉</span></div>' +
        '  <div class="v14-pk-grid2">' +
        gShiri.choices.map(function (c, i) { return '<button type="button" class="v14-pk-btn sec" data-sh-i="' + i + '">' + esc(c.w) + '</button>'; }).join("") +
        '  </div>' + renderHintArea(gShiri, hints) + '</div>');
      el.querySelectorAll("[data-sh-i]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gShiri.solved) return;
          var pick = gShiri.choices[parseInt(b.getAttribute("data-sh-i"), 10)];
          if (pick && pick.s === last.e && pick.e !== "ん") {
            gShiri.chain.push(pick); gShiri.hintLv = 0; playSE("correct");
            if (gShiri.chain.length - 1 >= gShiri.target) {
              gShiri.solved = true; var pts = awardGameClear(gShiri, 16, 14, "wordchain"); gShiri.msg = "🎉 5連鎖達成！ ⭐+" + pts + "pt 獲得！";
            } else {
              var used = gShiri.chain.map(function (x) { return x.w; });
              gShiri.choices = buildShiriChoices(pick.e, used);
              gShiri.msg = "ナイス！ つぎは『" + pick.e + "』から始まる言葉を選ぼう！";
            }
          } else { playSE("wrong"); gShiri.msg = pick && pick.e === "ん" ? "あっ！『ん』で終わってしまった！" : "『" + last.e + "』から始まる言葉を選ぼう！"; }
          renderShiri(el);
        });
      });
      bindCommonBtns(el, gShiri, function () { gShiri = newShiri(); }, function () { renderShiri(el); });
    }
  });

  // =========================================================================
  // 12) 🕰️ 時計よみ＆時間算（算数）
  // =========================================================================
  function fmtTime(h, m) { var hh = ((h - 1 + 12) % 12) + 1; return hh + "時" + (m < 10 ? "0" + m : m) + "分"; }
  function newClockQ() {
    var h = randInt(1, 12), m = randInt(0, 11) * 5, add = [0, 15, 20, 25, 30, 40, 45][randInt(0, 6)];
    var tot = (h % 12) * 60 + m + add;
    var ah = Math.floor(tot / 60) % 12 || 12, am = tot % 60;
    var ans = fmtTime(ah, am);
    var opts = [ans];
    while (opts.length < 4) {
      var dt = tot + [5, -5, 10, -10, 15, 60, -60][randInt(0, 6)];
      if (dt < 0) dt += 720;
      var cand = fmtTime(Math.floor(dt / 60) % 12 || 12, dt % 60);
      if (opts.indexOf(cand) < 0) opts.push(cand);
    }
    return { h: h, m: m, add: add, ans: ans, opts: shuffle(opts), streak: 0, solved: false, paid: false, hintLv: 0, msg: "時計を見て正しい時刻を選ぼう！（3問連続正解でクリア）" };
  }
  var gClock = newClockQ();
  P.registerGame("clock", {
    icon: "🕰️", name: "時計よみ＆時間算", cat: "math",
    render: function renderClock(el) {
      var curStr = fmtTime(gClock.h, gClock.m);
      var hints = [
        "短い針が『時』、長い針が『分』（1目盛り5分）を表すよ！",
        "いま時計が指している時刻は『" + curStr + "』だよ。",
        gClock.add ? (curStr + " に " + gClock.add + "分 たしてみよう（60分で1時間くり上がり）。") : ("そのまま " + curStr + " を選ぼう！"),
        "こたえヒント：正解は『" + gClock.ans + "』だよ！"
      ];
      var hAng = ((gClock.h % 12) + gClock.m / 60) * 30 - 90;
      var mAng = gClock.m * 6 - 90;
      var hx = 70 + Math.cos(hAng * Math.PI / 180) * 34, hy = 70 + Math.sin(hAng * Math.PI / 180) * 34;
      var mx = 70 + Math.cos(mAng * Math.PI / 180) * 48, my = 70 + Math.sin(mAng * Math.PI / 180) * 48;
      var nums = "";
      for (var n = 1; n <= 12; n++) {
        var a = (n * 30 - 90) * Math.PI / 180;
        nums += '<text x="' + (70 + Math.cos(a) * 54).toFixed(1) + '" y="' + (74 + Math.sin(a) * 54).toFixed(1) + '" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">' + n + '</text>';
      }
      var qPrompt = gClock.add ? ("この時計の " + gClock.add + "分後 は何時何分？") : "この時計が指している時刻は？";
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🕰️ 時計よみ＆時間算（連続正解：' + gClock.streak + ' / 3）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0;">' + esc(gClock.msg) + '</div>' +
        '  <div style="text-align:center;margin:8px 0;"><svg width="140" height="140" viewBox="0 0 140 140"><circle cx="70" cy="70" r="64" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>' + nums + '<line x1="70" y1="70" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#facc15" stroke-width="5" stroke-linecap="round"/><line x1="70" y1="70" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="70" r="4" fill="#fff"/></svg></div>' +
        '  <div style="text-align:center;font-weight:800;color:#fef08a;margin-bottom:8px;">' + esc(qPrompt) + '</div>' +
        '  <div class="v14-pk-grid2">' + gClock.opts.map(function (o, i) { return '<button type="button" class="v14-pk-btn sec" data-clk-i="' + i + '">' + esc(o) + '</button>'; }).join("") + '</div>' +
        renderHintArea(gClock, hints) + '</div>');
      el.querySelectorAll("[data-clk-i]").forEach(function (b) {
        b.addEventListener("click", function () {
          var pick = gClock.opts[parseInt(b.getAttribute("data-clk-i"), 10)];
          if (pick === gClock.ans) {
            gClock.streak++; playSE("correct");
            if (gClock.streak >= 3) {
              var pts = awardGameClear(gClock, 18, 16, "clock");
              var keepPaid = false; gClock = newClockQ(); gClock.paid = keepPaid; gClock.msg = "🎉 3問連続クリア！ ⭐+" + pts + "pt 獲得！ 次の問題に挑戦しよう！";
            } else {
              var st = gClock.streak, pd = gClock.paid; gClock = newClockQ(); gClock.streak = st; gClock.paid = pd; gClock.msg = "✅ 正解！ あと " + (3 - st) + " 問！";
            }
          } else { gClock.streak = 0; playSE("wrong"); gClock.msg = "おしい！ もう一度よく見てみよう。"; }
          renderClock(el);
        });
      });
      bindCommonBtns(el, gClock, function () { gClock = newClockQ(); }, function () { renderClock(el); });
    }
  });

  // =========================================================================
  // 13) 🍕 分数バランス天秤（算数・割合）
  // =========================================================================
  var FRAC_LIST = [[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[3,8],[5,8],[7,8],[2,4],[4,6],[2,6],[3,6]];
  function newFracQ() {
    var a = FRAC_LIST[randInt(0, FRAC_LIST.length - 1)], b = FRAC_LIST[randInt(0, FRAC_LIST.length - 1)];
    var va = a[0] / a[1], vb = b[0] / b[1];
    var ans = Math.abs(va - vb) < 1e-6 ? "=" : (va > vb ? ">" : "<");
    return { a: a, b: b, ans: ans, streak: 0, paid: false, hintLv: 0, msg: "左右の分数の大きさを比べて（＞・＝・＜）を選ぼう！（4問連続でクリア）" };
  }
  var gFrac = newFracQ();
  P.registerGame("fraction", {
    icon: "🍕", name: "分数バランス天秤", cat: "math",
    render: function renderFrac(el) {
      var a = gFrac.a, b = gFrac.b;
      var lcm = a[1] * b[1];
      var hints = [
        "分母が違うときは『通分』するか、小数に直して比べてみよう！",
        "分母を " + lcm + " にそろえると、左は " + (a[0] * b[1]) + "/" + lcm + "、右は " + (b[0] * a[1]) + "/" + lcm + " だよ。",
        "小数にすると、左は約 " + (a[0] / a[1]).toFixed(2) + "、右は約 " + (b[0] / b[1]).toFixed(2) + " だね。",
        "こたえヒント：正解の記号は『 " + gFrac.ans + " 』だよ！"
      ];
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🍕 分数バランス天秤（連続正解：' + gFrac.streak + ' / 4）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 10px;">' + esc(gFrac.msg) + '</div>' +
        '  <div style="display:flex;justify-content:center;align-items:center;gap:18px;font-size:24px;font-weight:900;color:#fef08a;padding:12px;background:rgba(15,23,42,0.72);border-radius:12px;margin-bottom:10px;">' +
        '    <span>' + a[0] + '/' + a[1] + '</span><span style="color:#38bdf8;">？</span><span>' + b[0] + '/' + b[1] + '</span>' +
        '  </div>' +
        '  <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">' +
        ['>', '=', '<'].map(function (op) { return '<button type="button" class="v14-pk-btn" style="min-width:86px;font-size:18px;" data-fr-op="' + esc(op) + '">' + esc(op) + '</button>'; }).join("") +
        '  </div>' + renderHintArea(gFrac, hints) + '</div>');
      el.querySelectorAll("[data-fr-op]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var op = btn.getAttribute("data-fr-op");
          if (op === gFrac.ans) {
            gFrac.streak++; playSE("correct");
            if (gFrac.streak >= 4) {
              var pts = awardGameClear(gFrac, 20, 16, "fraction");
              gFrac = newFracQ(); gFrac.msg = "🎉 4問連続クリア！ ⭐+" + pts + "pt 獲得！";
            } else {
              var st = gFrac.streak, pd = gFrac.paid; gFrac = newFracQ(); gFrac.streak = st; gFrac.paid = pd; gFrac.msg = "✅ 正解！ あと " + (4 - st) + " 問！";
            }
          } else { gFrac.streak = 0; playSE("wrong"); gFrac.msg = "おしい！ 通分して比べてみよう。"; }
          renderFrac(el);
        });
      });
      bindCommonBtns(el, gFrac, function () { gFrac = newFracQ(); }, function () { renderFrac(el); });
    }
  });

  // =========================================================================
  // 14) ✍️ 漢字へん・つくり合成（国語）
  // =========================================================================
  var KANJI_Q = [
    { left: "氵(さんずい)", right: "青", ans: "清", opts: ["清","晴","精","情"], read: "せい・きよい" },
    { left: "日(ひへん)", right: "青", ans: "晴", opts: ["晴","清","静","請"], read: "せい・はれ" },
    { left: "木(きへん)", right: "交", ans: "校", opts: ["校","効","絞","郊"], read: "こう（学校）" },
    { left: "言(ごんべん)", right: "吾", ans: "語", opts: ["語","悟","誤","護"], read: "ご・かたる" },
    { left: "亻(にんべん)", right: "本", ans: "体", opts: ["体","休","作","住"], read: "たい・からだ" },
    { left: "氵(さんずい)", right: "毎", ans: "海", opts: ["海","梅","悔","敏"], read: "かい・うみ" },
    { left: "火(ひへん)", right: "丁", ans: "灯", opts: ["灯","打","町","頂"], read: "とう・ひ" },
    { left: "糸(いとへん)", right: "冬", ans: "終", opts: ["終","絵","細","組"], read: "しゅう・おわる" }
  ];
  function newKanji() {
    var q = KANJI_Q[randInt(0, KANJI_Q.length - 1)];
    return { q: q, opts: shuffle(q.opts), streak: 0, paid: false, hintLv: 0, msg: "偏（へん）と旁（つくり）を合わせるとどの漢字になる？（3問連続でクリア）" };
  }
  var gKanji = newKanji();
  P.registerGame("kanjibuild", {
    icon: "✍️", name: "漢字へん・つくり合成", cat: "lang",
    render: function renderKanji(el) {
      var q = gKanji.q;
      var hints = [
        "左の部首『" + q.left + "』の意味を思い浮かべよう！",
        "右側には『" + q.right + "』の形が入る漢字だよ。",
        "読み方のヒント：『" + q.read + "』と読む漢字だよ！",
        "こたえヒント：正解は『" + q.ans + "』！"
      ];
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>✍️ 漢字へん・つくり合成（連続正解：' + gKanji.streak + ' / 3）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gKanji.msg) + '</div>' +
        '  <div style="text-align:center;padding:14px;border-radius:12px;background:rgba(15,23,42,0.75);font-size:20px;font-weight:900;color:#fef08a;margin-bottom:10px;">' + esc(q.left) + ' ＋ ' + esc(q.right) + ' ＝ ？</div>' +
        '  <div class="v14-pk-grid4">' + gKanji.opts.map(function (o) { return '<button type="button" class="v14-pk-btn sec" style="font-size:22px;padding:12px;" data-kj-o="' + esc(o) + '">' + esc(o) + '</button>'; }).join("") + '</div>' +
        renderHintArea(gKanji, hints) + '</div>');
      el.querySelectorAll("[data-kj-o]").forEach(function (b) {
        b.addEventListener("click", function () {
          var pick = b.getAttribute("data-kj-o");
          if (pick === gKanji.q.ans) {
            gKanji.streak++; playSE("correct");
            if (gKanji.streak >= 3) { var pts = awardGameClear(gKanji, 18, 15, "kanjibuild"); gKanji = newKanji(); gKanji.msg = "🎉 漢字合成3連勝クリア！ ⭐+" + pts + "pt 獲得！"; }
            else { var st = gKanji.streak, pd = gKanji.paid; gKanji = newKanji(); gKanji.streak = st; gKanji.paid = pd; gKanji.msg = "✅ 正解！ あと " + (3 - st) + " 問！"; }
          } else { gKanji.streak = 0; playSE("wrong"); gKanji.msg = "おしい！ 部首をよく見て選ぼう。"; }
          renderKanji(el);
        });
      });
      bindCommonBtns(el, gKanji, function () { gKanji = newKanji(); }, function () { renderKanji(el); });
    }
  });

  // =========================================================================
  // 15) ⌨️ ローマ字・英単語スピード（英語・情報）
  // =========================================================================
  var WORD_BANK = [
    { jp: "ほし（星）", en: "star" }, { jp: "りんご", en: "apple" }, { jp: "みず（水）", en: "water" },
    { jp: "もり（森）", en: "forest" }, { jp: "ともだち", en: "friend" }, { jp: "かがく（科学）", en: "science" },
    { jp: "おんがく", en: "music" }, { jp: "ちきゅう", en: "earth" }, { jp: "みらい", en: "future" }
  ];
  function newTyping() {
    var w = WORD_BANK[randInt(0, WORD_BANK.length - 1)];
    return { word: w, typed: "", streak: 0, paid: false, hintLv: 0, msg: "日本語に合う英単語を入力（または文字ボタンをタップ）しよう！（3問クリア）" };
  }
  var gTyp = newTyping();
  P.registerGame("typing", {
    icon: "⌨️", name: "英単語スピード入力", cat: "lang",
    render: function renderTyp(el) {
      var w = gTyp.word;
      var nextCh = w.en.charAt(gTyp.typed.length) || "";
      var hints = [
        "全部で " + w.en.length + " 文字の英単語だよ。",
        "最初の文字は『" + w.en.charAt(0).toUpperCase() + "』だよ！",
        "いま次に入力する文字は『" + (nextCh || w.en.charAt(0)).toUpperCase() + "』だよ。",
        "こたえヒント：スペルは『" + w.en + "』だよ！"
      ];
      var pool = shuffle((w.en + "aeiostnr").split("").slice(0, Math.max(8, w.en.length + 2)));
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>⌨️ 英単語スピード入力（連続クリア：' + gTyp.streak + ' / 3）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gTyp.msg) + '</div>' +
        '  <div style="text-align:center;padding:12px;border-radius:12px;background:rgba(15,23,42,0.75);margin-bottom:8px;">' +
        '    <div style="font-size:18px;font-weight:900;color:#fef08a;">' + esc(w.jp) + '</div>' +
        '    <div style="font-size:22px;letter-spacing:0.18em;color:#38bdf8;font-weight:900;margin-top:6px;">' + esc(gTyp.typed || "＿".repeat(w.en.length)) + '</div>' +
        '  </div>' +
        '  <div style="display:flex;gap:6px;margin-bottom:8px;"><input id="v16-typ-inp" class="v14-pk-input" value="' + esc(gTyp.typed) + '" placeholder="ここに英単語を入力"><button type="button" id="v16-typ-go" class="v14-pk-btn">判定</button></div>' +
        '  <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;">' +
        pool.map(function (ch) { return '<button type="button" class="v14-pk-btn sec" style="min-width:36px;padding:6px 10px;" data-typ-ch="' + ch + '">' + ch + '</button>'; }).join("") +
        '    <button type="button" class="v14-pk-btn sec" data-typ-bs="1">⌫</button>' +
        '  </div>' + renderHintArea(gTyp, hints) + '</div>');
      function checkTyp(val) {
        var v = String(val || "").trim().toLowerCase();
        if (v === gTyp.word.en) {
          gTyp.streak++; playSE("correct");
          if (gTyp.streak >= 3) { var pts = awardGameClear(gTyp, 20, 16, "typing"); gTyp = newTyping(); gTyp.msg = "🎉 3単語連続クリア！ ⭐+" + pts + "pt 獲得！"; }
          else { var st = gTyp.streak, pd = gTyp.paid; gTyp = newTyping(); gTyp.streak = st; gTyp.paid = pd; gTyp.msg = "✅ 正解！ あと " + (3 - st) + " 問！"; }
        } else { playSE("wrong"); gTyp.msg = "スペルが違うよ！ ヒントも使ってみてね。"; }
        renderTyp(el);
      }
      var inp = el.querySelector("#v16-typ-inp");
      var go = el.querySelector("#v16-typ-go");
      if (go) go.addEventListener("click", function () { checkTyp(inp ? inp.value : gTyp.typed); });
      if (inp) inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") checkTyp(inp.value); });
      el.querySelectorAll("[data-typ-ch]").forEach(function (b) {
        b.addEventListener("click", function () { gTyp.typed += b.getAttribute("data-typ-ch"); playSE("cursor"); if (gTyp.typed === gTyp.word.en) checkTyp(gTyp.typed); else renderTyp(el); });
      });
      var bs = el.querySelector("[data-typ-bs]");
      if (bs) bs.addEventListener("click", function () { gTyp.typed = gTyp.typed.slice(0, -1); playSE("cancel"); renderTyp(el); });
      bindCommonBtns(el, gTyp, function () { gTyp = newTyping(); }, function () { renderTyp(el); });
    }
  });

  // =========================================================================
  // 16) 🧭 星の迷路ナビ（空間認識パズル）
  // =========================================================================
  var MAZES = [
    ["S..#...","##.#.#.","...#.#.",".###.#.",".....#G"],
    ["S#.....",".#.###.",".#...#.","###..#.","...#..G"],
    ["S....#.","###..#.","...#...",".#.###.",".#....G"]
  ];
  function newMaze() {
    var g = MAZES[randInt(0, MAZES.length - 1)];
    return { grid: g, x: 0, y: 0, steps: 0, solved: false, paid: false, hintLv: 0, msg: "スタート(🚀)からゴール(🌟)まで進もう！" };
  }
  var gMaze = newMaze();
  P.registerGame("maze", {
    icon: "🧭", name: "星の迷路ナビ", cat: "puzzle",
    render: function renderMaze(el) {
      var h = gMaze.grid.length, w = gMaze.grid[0].length;
      var gx = w - 1, gy = h - 1;
      var hints = [
        "ゴール(🌟)は右下のマスにあるよ！",
        "行き止まりに入ったら、分かれ道まで戻って別の通路を選ぼう。",
        "いまの現在地は（横 " + (gMaze.x + 1) + ", 縦 " + (gMaze.y + 1) + "）だよ。",
        "右・下方向を基本に、壁(#)の切れ目を探して進もう！"
      ];
      var cells = "";
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var ch = gMaze.grid[y].charAt(x);
          var isMe = x === gMaze.x && y === gMaze.y;
          var icon = isMe ? "🚀" : (ch === "#" ? "🧱" : (ch === "G" ? "🌟" : "・"));
          var bg = isMe ? "#0284c7" : (ch === "#" ? "#1e293b" : (ch === "G" ? "rgba(250,204,21,0.28)" : "rgba(15,23,42,0.5)"));
          cells += '<div style="height:34px;display:flex;align-items:center;justify-content:center;border-radius:6px;background:' + bg + ';font-size:16px;">' + icon + '</div>';
        }
      }
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🧭 星の迷路ナビ（歩数：' + gMaze.steps + '）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gMaze.msg) + '</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(' + w + ',1fr);gap:4px;max-width:290px;margin:0 auto 10px;">' + cells + '</div>' +
        '  <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">' +
        '    <button type="button" class="v14-pk-btn" data-mz="0,-1">⬆ 上</button>' +
        '    <button type="button" class="v14-pk-btn" data-mz="-1,0">⬅ 左</button>' +
        '    <button type="button" class="v14-pk-btn" data-mz="1,0">➡ 右</button>' +
        '    <button type="button" class="v14-pk-btn" data-mz="0,1">⬇ 下</button>' +
        '  </div>' + renderHintArea(gMaze, hints) + '</div>');
      el.querySelectorAll("[data-mz]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gMaze.solved) return;
          var d = b.getAttribute("data-mz").split(",");
          var nx = gMaze.x + parseInt(d[0], 10), ny = gMaze.y + parseInt(d[1], 10);
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || gMaze.grid[ny].charAt(nx) === "#") { playSE("wrong"); return; }
          gMaze.x = nx; gMaze.y = ny; gMaze.steps++; playSE("cursor");
          if (nx === gx && ny === gy) {
            gMaze.solved = true; var pts = awardGameClear(gMaze, 18, 15, "maze"); gMaze.msg = "🎉 星の迷路ゴール（" + gMaze.steps + "歩）！ ⭐+" + pts + "pt 獲得！";
          }
          renderMaze(el);
        });
      });
      bindCommonBtns(el, gMaze, function () { gMaze = newMaze(); }, function () { renderMaze(el); });
    }
  });

  // =========================================================================
  // 17) 🔷 数列・法則ファインダー（数学的思考）
  // =========================================================================
  var SEQ_BANK = [
    { seq: [2, 5, 8, 11], ans: 14, rule: "毎回 +3 ずつ増えるきまり" },
    { seq: [3, 6, 12, 24], ans: 48, rule: "毎回 ×2 倍になるきまり" },
    { seq: [1, 4, 9, 16], ans: 25, rule: "1×1, 2×2, 3×3, 4×4…の平方数" },
    { seq: [1, 1, 2, 3, 5], ans: 8, rule: "前の2つの数をたすフィボナッチ数列" },
    { seq: [20, 17, 14, 11], ans: 8, rule: "毎回 −3 ずつ減るきまり" },
    { seq: [2, 6, 12, 20], ans: 30, rule: "増え方が +4, +6, +8, +10 と増えるきまり" }
  ];
  function newSeq() {
    var q = SEQ_BANK[randInt(0, SEQ_BANK.length - 1)];
    var opts = [q.ans];
    while (opts.length < 4) { var c = Math.max(1, q.ans + randInt(-6, 8)); if (opts.indexOf(c) < 0) opts.push(c); }
    return { q: q, opts: shuffle(opts), streak: 0, paid: false, hintLv: 0, msg: "数のならびの法則を見つけて『？』に入る数を選ぼう！（3問連続でクリア）" };
  }
  var gSeq = newSeq();
  P.registerGame("pattern", {
    icon: "🔷", name: "数列・法則ファインダー", cat: "math",
    render: function renderSeq(el) {
      var q = gSeq.q;
      var hints = [
        "隣どうしの『差』や『何倍か』をメモして比べてみよう！",
        "1つ目と2つ目の差は " + (q.seq[1] - q.seq[0]) + "、2つ目と3つ目の差は " + (q.seq[2] - q.seq[1]) + " だよ。",
        "法則のヒント：" + q.rule + "！",
        "こたえヒント：『？』に入る数は " + q.ans + " だよ！"
      ];
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🔷 数列・法則ファインダー（連続正解：' + gSeq.streak + ' / 3）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gSeq.msg) + '</div>' +
        '  <div style="text-align:center;padding:12px;border-radius:12px;background:rgba(15,23,42,0.75);font-size:20px;font-weight:900;color:#fef08a;margin-bottom:10px;">' + q.seq.join(" , ") + ' , <span style="color:#38bdf8;">？</span></div>' +
        '  <div class="v14-pk-grid4">' + gSeq.opts.map(function (o) { return '<button type="button" class="v14-pk-btn sec" style="font-size:18px;" data-sq-o="' + o + '">' + o + '</button>'; }).join("") + '</div>' +
        renderHintArea(gSeq, hints) + '</div>');
      el.querySelectorAll("[data-sq-o]").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = parseInt(b.getAttribute("data-sq-o"), 10);
          if (v === gSeq.q.ans) {
            gSeq.streak++; playSE("correct");
            if (gSeq.streak >= 3) { var pts = awardGameClear(gSeq, 20, 18, "pattern"); gSeq = newSeq(); gSeq.msg = "🎉 法則発見3連勝！ ⭐+" + pts + "pt 獲得！"; }
            else { var st = gSeq.streak, pd = gSeq.paid; gSeq = newSeq(); gSeq.streak = st; gSeq.paid = pd; gSeq.msg = "✅ 正解！ あと " + (3 - st) + " 問！"; }
          } else { gSeq.streak = 0; playSE("wrong"); gSeq.msg = "おしい！ 隣どうしの関係をもう一度見よう。"; }
          renderSeq(el);
        });
      });
      bindCommonBtns(el, gSeq, function () { gSeq = newSeq(); }, function () { renderSeq(el); });
    }
  });

  // =========================================================================
  // 18) ⚡ ほしぞら反射スター（集中・反応アクション）
  // =========================================================================
  function newReflex() {
    return { starIdx: randInt(0, 8), trapIdx: -1, score: 0, goal: 8, solved: false, paid: false, hintLv: 0, msg: "光る流れ星(⭐)だけを 8回タップしよう！（⚡トゲは避けてね）" };
  }
  var gRef = newReflex();
  function nextRefPos() {
    gRef.starIdx = randInt(0, 8);
    var t = randInt(0, 8); gRef.trapIdx = (t === gRef.starIdx) ? ((t + 1) % 9) : t;
  }
  nextRefPos();
  P.registerGame("reflex", {
    icon: "⚡", name: "ほしぞら反射スター", cat: "action",
    render: function renderRef(el) {
      var hints = [
        "3×3のマス全体を見渡すと流れ星(⭐)をすぐ見つけられるよ！",
        "⚡トラップを押すとスコアが1減るので、焦らず⭐だけを狙おう。",
        "いまの⭐は上から " + (Math.floor(gRef.starIdx / 3) + 1) + " 段目にあるよ！",
        "こたえヒント：" + (Math.floor(gRef.starIdx / 3) + 1) + "行" + ((gRef.starIdx % 3) + 1) + "列の⭐をタップ！"
      ];
      var cells = "";
      for (var i = 0; i < 9; i++) {
        var isS = i === gRef.starIdx, isT = i === gRef.trapIdx;
        cells += '<button type="button" data-rf="' + i + '" style="min-height:56px;font-size:24px;border-radius:10px;border:2px solid ' + (isS ? "#facc15" : (isT ? "#ef4444" : "#334155")) + ';background:' + (isS ? "rgba(250,204,21,0.22)" : "rgba(15,23,42,0.75)") + ';cursor:pointer;">' + (isS ? "⭐" : (isT ? "⚡" : "・")) + '</button>';
      }
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>⚡ ほしぞら反射スター（キャッチ：' + gRef.score + ' / ' + gRef.goal + '）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gRef.msg) + '</div>' +
        '  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:260px;margin:0 auto 8px;">' + cells + '</div>' +
        renderHintArea(gRef, hints) + '</div>');
      el.querySelectorAll("[data-rf]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gRef.solved) return;
          var idx = parseInt(b.getAttribute("data-rf"), 10);
          if (idx === gRef.starIdx) {
            gRef.score++; playSE("coin");
            if (gRef.score >= gRef.goal) { gRef.solved = true; var pts = awardGameClear(gRef, 16, 12, "reflex"); gRef.msg = "🎉 流れ星8個キャッチクリア！ ⭐+" + pts + "pt 獲得！"; }
            else { nextRefPos(); gRef.msg = "ナイスキャッチ！ あと " + (gRef.goal - gRef.score) + " 個！"; }
          } else if (idx === gRef.trapIdx) {
            gRef.score = Math.max(0, gRef.score - 1); playSE("wrong"); nextRefPos(); gRef.msg = "⚡ビリッ！ トラップに当たってしまった！";
          }
          renderRef(el);
        });
      });
      bindCommonBtns(el, gRef, function () { gRef = newReflex(); nextRefPos(); }, function () { renderRef(el); });
    }
  });

  // =========================================================================
  // 19) 🥁 リズム拍子ビート（音楽・拍感）
  // =========================================================================
  var BEAT_PATTERNS = [
    { name: "4拍子基本", pat: [1, 0, 1, 0, 1, 0, 1, 0] },
    { name: "スキップ拍子", pat: [1, 1, 0, 1, 1, 1, 0, 1] },
    { name: "シンコペーション", pat: [1, 0, 1, 1, 0, 1, 0, 1] }
  ];
  function newRhythm() {
    var bp = BEAT_PATTERNS[randInt(0, BEAT_PATTERNS.length - 1)];
    return { bp: bp, input: [], solved: false, paid: false, hintLv: 0, msg: "お手本リズム（●＝たた / ・＝休）と同じ8拍を順番に入力しよう！" };
  }
  var gRhy = newRhythm();
  P.registerGame("rhythm", {
    icon: "🥁", name: "リズム拍子ビート", cat: "action",
    render: function renderRhy(el) {
      var idx = gRhy.input.length;
      var nextBit = gRhy.bp.pat[idx];
      var hints = [
        "8つのマスを左から1拍ずつ『●たたく』か『・休む』で入れよう！",
        "お手本は『" + gRhy.bp.name + "』のリズムだよ。",
        "いま " + (idx + 1) + " 拍目の入力待ちだよ。",
        idx < 8 ? ("こたえヒント：" + (idx + 1) + "拍目は『" + (nextBit ? "🥁 たたく(●)" : "🤫 休符(・)") + "』だよ！") : "完成！"
      ];
      var scoreLine = gRhy.bp.pat.map(function (v, i) {
        var done = i < gRhy.input.length;
        return '<span style="display:inline-block;width:28px;height:28px;line-height:28px;text-align:center;border-radius:6px;margin:2px;background:' + (done ? "#15803d" : "rgba(30,41,59,0.9)") + ';border:1px solid #475569;font-weight:900;">' + (v ? "●" : "・") + '</span>';
      }).join("");
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🥁 リズム拍子ビート（' + esc(gRhy.bp.name) + '：' + gRhy.input.length + '/8拍）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gRhy.msg) + '</div>' +
        '  <div style="text-align:center;margin-bottom:10px;">' + scoreLine + '</div>' +
        '  <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">' +
        '    <button type="button" class="v14-pk-btn" data-rh="1">🥁 たたく（●）</button>' +
        '    <button type="button" class="v14-pk-btn sec" data-rh="0">🤫 休符（・）</button>' +
        '  </div>' + renderHintArea(gRhy, hints) + '</div>');
      el.querySelectorAll("[data-rh]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gRhy.solved) return;
          var v = parseInt(b.getAttribute("data-rh"), 10);
          var need = gRhy.bp.pat[gRhy.input.length];
          if (v === need) {
            gRhy.input.push(v); playSE(v ? "confirm" : "cursor");
            if (gRhy.input.length >= 8) { gRhy.solved = true; var pts = awardGameClear(gRhy, 16, 14, "rhythm"); gRhy.msg = "🎉 完璧なリズム演奏！ ⭐+" + pts + "pt 獲得！"; }
          } else { gRhy.input = []; playSE("wrong"); gRhy.msg = "リズムがずれた！ 1拍目からやり直そう。"; }
          renderRhy(el);
        });
      });
      bindCommonBtns(el, gRhy, function () { gRhy = newRhythm(); }, function () { renderRhy(el); });
    }
  });

  // =========================================================================
  // 20) 🌌 星座むすびパズル（理科・天体）
  // =========================================================================
  var CONSTELLATIONS = [
    { name: "カシオペア座（Wの形）", pts: [[24,42],[72,96],[120,62],[168,100],[216,44]] },
    { name: "北斗七星（ひしゃくの形）", pts: [[22,40],[62,48],[102,62],[140,78],[148,118],[204,116],[210,74]] },
    { name: "夏の大三角", pts: [[48,36],[202,48],[122,126]] },
    { name: "南十字座（クロス）", pts: [[120,24],[120,126],[64,74],[176,74]] }
  ];
  function newConst() {
    var c = CONSTELLATIONS[randInt(0, CONSTELLATIONS.length - 1)];
    return { c: c, step: 0, solved: false, paid: false, hintLv: 0, msg: "星を『1番』から順番にタップして星座を完成させよう！" };
  }
  var gConst = newConst();
  P.registerGame("constellation", {
    icon: "🌌", name: "星座むすびパズル", cat: "action",
    render: function renderConst(el) {
      var c = gConst.c;
      var nextNo = gConst.step + 1;
      var hints = [
        "星に書かれた番号を 1 → 2 → 3 … と順番に結ぼう！",
        "いま作る星座は『" + c.name + "』だよ。",
        "次は『" + nextNo + "番』の星を探してタップしよう！",
        nextNo <= c.pts.length ? ("位置ヒント：" + nextNo + "番の星は " + (c.pts[nextNo - 1][0] < 120 ? "左側" : "右側") + " にあるよ！") : "完成！"
      ];
      var lines = "";
      for (var i = 1; i < gConst.step; i++) {
        lines += '<line x1="' + c.pts[i - 1][0] + '" y1="' + c.pts[i - 1][1] + '" x2="' + c.pts[i][0] + '" y2="' + c.pts[i][1] + '" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>';
      }
      var dots = c.pts.map(function (pt, idx) {
        var done = idx < gConst.step;
        return '<button type="button" data-cs-i="' + idx + '" style="position:absolute;left:' + (pt[0] - 16) + 'px;top:' + (pt[1] - 16) + 'px;width:32px;height:32px;border-radius:50%;border:2px solid ' + (done ? "#4ade80" : "#facc15") + ';background:' + (done ? "#166534" : "#1e293b") + ';color:#fef08a;font-size:13px;font-weight:900;cursor:pointer;">' + (idx + 1) + '</button>';
      }).join("");
      pkcSetMarkup(el, '<div class="v14-pk-card">' +
        '  <strong>🌌 星座むすびパズル：' + esc(c.name) + '（' + gConst.step + '/' + c.pts.length + '）</strong>' +
        '  <div style="font-size:12px;color:#cbd5e1;margin:4px 0 8px;">' + esc(gConst.msg) + '</div>' +
        '  <div style="position:relative;width:240px;height:150px;margin:0 auto 10px;border-radius:12px;background:radial-gradient(circle at 50% 40%,#1e1b4b,#020617);border:2px solid #38bdf8;overflow:hidden;">' +
        '    <svg width="240" height="150" viewBox="0 0 240 150" style="position:absolute;inset:0;pointer-events:none;">' + lines + '</svg>' + dots +
        '  </div>' + renderHintArea(gConst, hints) + '</div>');
      el.querySelectorAll("[data-cs-i]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (gConst.solved) return;
          var idx = parseInt(b.getAttribute("data-cs-i"), 10);
          if (idx === gConst.step) {
            gConst.step++; playSE("coin");
            if (gConst.step >= c.pts.length) { gConst.solved = true; var pts = awardGameClear(gConst, 18, 16, "constellation"); gConst.msg = "🎉『" + c.name + "』が完成！ ⭐+" + pts + "pt 獲得！"; }
          } else { playSE("wrong"); gConst.msg = "次は『" + (gConst.step + 1) + "番』の星だよ！"; }
          renderConst(el);
        });
      });
      bindCommonBtns(el, gConst, function () { gConst = newConst(); }, function () { renderConst(el); });
    }
  });
})();
/* V16_PARK_GAMES_C_END */
