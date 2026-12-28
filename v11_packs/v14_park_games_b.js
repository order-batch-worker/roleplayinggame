/* V14_PARK_GAMES_B_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var P = SL.V14StudyPark;
  if (!P) return;

  // =========================================================================
  // 5) 星音メモリー（光る星の順番を覚えて再現するワーキングメモリゲーム）
  // =========================================================================
  var SM_PADS = [
    { id: 0, label: "🌟 赤星", bg: "#dc2626" },
    { id: 1, label: "💫 青星", bg: "#2563eb" },
    { id: 2, label: "🍀 緑星", bg: "#16a34a" },
    { id: 3, label: "🌙 黄星", bg: "#ca8a04" }
  ];
  var sm = { seq: [], step: 0, showing: false, lit: -1, active: false, hintLv: 0, msg: "光った星の順番を覚えて、同じ順番でタップしよう！" };

  P.registerGame("simon", {
    icon: "🎵", name: "星音メモリー",
    render: function renderSimon(el) {
      var best = P.getData().stats.simonBest || 0;
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🎵 星音メモリー（現在：" + sm.seq.length + "連鎖）";
      var pill = document.createElement("span"); pill.className = "v14-pk-pill"; pill.textContent = "最高記録：" + best + " 連鎖";
      hd.appendChild(stEl); hd.appendChild(pill); card.appendChild(hd);
      var gr = document.createElement("div"); gr.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:10px;max-width:320px;margin:14px auto;";
      SM_PADS.forEach(function (p) {
        var glow = sm.lit === p.id;
        var pb = document.createElement("button"); pb.type = "button"; pb.setAttribute("data-sp", String(p.id));
        pb.style.cssText = "padding:22px 10px;border-radius:12px;font-size:16px;font-weight:800;color:#fff;border:3px solid " + (glow ? "#fef08a" : "#334155") + ";background:" + p.bg + ";opacity:" + (glow ? "1" : "0.68") + ";transform:" + (glow ? "scale(1.04)" : "scale(1)") + ";cursor:pointer;";
        pb.textContent = p.label; gr.appendChild(pb);
      });
      card.appendChild(gr);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
      var bSt = document.createElement("button"); bSt.type = "button"; bSt.id = "v14-sm-start"; bSt.className = "v14-pk-btn"; bSt.disabled = !!sm.showing; bSt.textContent = "▶ チャレンジ開始";
      var bHt = document.createElement("button"); bHt.type = "button"; bHt.id = "v14-sm-hint"; bHt.className = "v14-pk-btn sec"; bHt.disabled = !sm.active || !!sm.showing; bHt.textContent = "💡 ヒント(" + Math.min(4, sm.hintLv + 1) + "/4)";
      acts.appendChild(bSt); acts.appendChild(bHt); card.appendChild(acts);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(sm.msg || "");
      card.appendChild(msg); el.appendChild(card);

      function playSequence() {
        sm.showing = true; sm.step = 0; sm.msg = "よく見て順番を覚えよう…"; renderSimon(el);
        var i = 0;
        function nextFlash() {
          if (i >= sm.seq.length) { sm.lit = -1; sm.showing = false; sm.msg = "さあ、同じ順番でタップしよう！"; renderSimon(el); return; }
          sm.lit = sm.seq[i]; P.playSE("cursor"); renderSimon(el);
          setTimeout(function () { sm.lit = -1; renderSimon(el); i++; setTimeout(nextFlash, 180); }, 420);
        }
        setTimeout(nextFlash, 280);
      }

      el.querySelector("#v14-sm-start").addEventListener("click", function () {
        sm.seq = [Math.floor(Math.random() * 4)]; sm.active = true; sm.hintLv = 0; playSequence();
      });
      var smHintB = el.querySelector("#v14-sm-hint");
      if (smHintB) smHintB.addEventListener("click", function () {
        if (!sm.active || sm.showing || sm.step >= sm.seq.length) {
          sm.msg = "💡 まずは「スタート」を押して、星が光り終わってからヒントを使ってね！";
          renderSimon(el); return;
        }
        sm.hintLv = Math.min(4, sm.hintLv + 1);
        var nextId = sm.seq[sm.step];
        var nextPad = SM_PADS[nextId];
        var rowLbl = nextId < 2 ? "上の段" : "下の段";
        var colLbl = (nextId % 2 === 0) ? "左側" : "右側";
        if (sm.hintLv === 1) {
          sm.msg = "💡 ヒント1/4（方向性）：いま" + (sm.step + 1) + "番目（残り" + (sm.seq.length - sm.step) + "回）だよ！場所とリズムをセットで思い出そう！";
        } else if (sm.hintLv === 2) {
          sm.msg = "💡 ヒント2/4（注目ポイント）：次にタップする星は【" + rowLbl + "】にあるよ！";
        } else if (sm.hintLv === 3) {
          sm.msg = "💡 ヒント3/4（絞り込み）：【" + rowLbl + "】の【" + colLbl + "】にある星をタップしよう！";
        } else {
          sm.msg = "💡 ヒント4/4（次の一手）：ズバリ次にタップするのは【" + nextPad.label + "】だよ！";
        }
        P.playSE("spark"); renderSimon(el);
      });
      el.querySelectorAll("[data-sp]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!sm.active || sm.showing) return;
          var id = Number(b.getAttribute("data-sp"));
          if (id === sm.seq[sm.step]) {
            sm.step++; sm.hintLv = 0; P.playSE("spark");
            if (sm.step >= sm.seq.length) {
              var len = sm.seq.length;
              var r = P.addPoints(len * 4, { fromGame: true, gameId: "simon", exp: 6, statKey: "simonBest", statMode: "max", statVal: len });
              sm.msg = "✨ " + len + "連鎖クリア！＋" + r.actualDelta + " pt！次へ進みます！";
              sm.seq.push(Math.floor(Math.random() * 4));
              playSequence();
            } else { renderSimon(el); }
          } else {
            sm.active = false;
            sm.msg = "おしい！" + (sm.seq.length - 1) + "連鎖まで達成！また挑戦しよう！";
            P.playSE("wrong"); renderSimon(el);
          }
        });
      });
    }
  });

  // =========================================================================
  // 6) メイク10数理パズル（4つの数字を1回ずつ使って10を作る）
  // =========================================================================
  var MAKE10_BANK = [
    { nums: [1, 2, 3, 4], hints: ["使う記号は「＋（たし算）」だけで作れるよ！", "4つの数字をそのまま全部足してみるといくつかな？", "1+2+3 は 6 だね。ここに残りの 4 を足すと…？", "答えの例： 1+2+3+4"] },
    { nums: [2, 3, 4, 5], hints: ["「＋（たし算）」と「−（ひき算）」だけで10が作れるよ！", "大きい3つの数（5・4・3）をまず全部足してみよう！", "5+3+4 は 12 だね。ここから残りの 2 をどうする？", "答えの例： 5+3+4-2"] },
    { nums: [1, 3, 4, 8], hints: ["「＋（たし算）」と「−（ひき算）」だけで10が作れるよ！", "まず大きい 8 と 4 を足して 12 を作ってみよう！", "8+4=12。残りの 3 と 1 で 2 だけ減らすには（-3+1）…？", "答えの例： 8+4-3+1"] },
    { nums: [2, 2, 4, 6], hints: ["「＋」と「−」だけで作れるよ！ちょうど10になるペアを探そう！", "6+4 でちょうど10になるね！残りの 2 と 2 はどうする？", "残りの 2 と 2 を「+2-2」にすると 0 になって10のまま保てるよ！", "答えの例： 6+4+2-2"] },
    { nums: [3, 4, 5, 6], hints: ["「＋（たし算）」と「−（ひき算）」だけで10が作れるよ！", "6・5・3 の3つをまず全部足してみよう！", "6+5+3 は 14 だね。ここから残りの 4 を引くと…？", "答えの例： 6+5+3-4"] },
    { nums: [1, 2, 5, 8], hints: ["「＋（たし算）」と「−（ひき算）」だけで10が作れるよ！", "まず大きい 8 と 5 を足してみよう！10よりどれだけ多いかな？", "8+5 は 13 だね。ここから残りの 2 と 1 をどちらも引くと…？", "答えの例： 8+5-2-1"] },
    { nums: [2, 4, 6, 8], hints: ["「( ) カッコ」と「×（かけ算）」と「＋（たし算）」を使ってみよう！", "まず 8−6 で小さい数「2」を作ってみよう！", "(8-6) は 2。これに 4 をかけて 8 にし、残りの 2 を足すと…？", "答えの例： (8-6)*4+2"] },
    { nums: [1, 5, 5, 9], hints: ["「＋」と「−」だけで作れるよ！ちょうど10になるペアを探そう！", "9+1 でちょうど10になるね！残りの 5 と 5 はどうする？", "5−5=0 だから、9+1 に +5 と -5 をつけてみよう！", "答えの例： 9+1+5-5"] },
    { nums: [3, 3, 5, 8], hints: ["「×（かけ算）」と「＋（たし算）」と「−（ひき算）」を組み合わせて10を作ろう！", "まず 3×5 で 15 を作ってみよう！", "3×5=15 から 8 を引くと 7。ここに残りの 3 を足すと…？", "答えの例： 3*5-8+3"] },
    { nums: [2, 5, 6, 7], hints: ["「＋（たし算）」と「−（ひき算）」だけで10が作れるよ！", "まず大きい 6 と 7 を足して 13 を作ってみよう！", "6+7=13 から 5 を引くと 8。ここに残りの 2 を足すと…？", "答えの例： 6+7-5+2"] }
  ];
  var mt = { idx: 0, expr: "", hintLv: 0, msg: "4つの数字を1回ずつ＋ − × ÷ ( ) でつないで答えを「10」にしよう！" };

  function evalSafeExpr(expr, targetNums) {
    var clean = String(expr || "").replace(/×/g, "*").replace(/÷/g, "/").replace(/＋/g, "+").replace(/－/g, "-").replace(/\s+/g, "");
    if (!/^[0-9+\-*/().]+$/.test(clean)) return { ok: false, reason: "数字と + - * / ( ) だけを使ってね。" };
    var used = (clean.match(/\d+/g) || []).map(Number).sort(function (a, b) { return a - b; });
    var exp = targetNums.slice().sort(function (a, b) { return a - b; });
    if (used.length !== exp.length || used.some(function (v, i) { return v !== exp[i]; })) {
      return { ok: false, reason: "表示された4つの数字 [" + targetNums.join(", ") + "] を1回ずつ使おう！" };
    }
    function parseArithmetic(s) {
      var pos = 0;
      function parseExpr() {
        var v = parseTerm();
        while (pos < s.length && (s[pos] === "+" || s[pos] === "-")) {
          var op = s[pos++];
          var r = parseTerm();
          v = op === "+" ? v + r : v - r;
        }
        return v;
      }
      function parseTerm() {
        var v = parseFactor();
        while (pos < s.length && (s[pos] === "*" || s[pos] === "/")) {
          var op = s[pos++];
          var r = parseFactor();
          v = op === "*" ? v * r : v / r;
        }
        return v;
      }
      function parseFactor() {
        if (s[pos] === "+") { pos++; return parseFactor(); }
        if (s[pos] === "-") { pos++; return -parseFactor(); }
        if (s[pos] === "(") {
          pos++;
          var v = parseExpr();
          if (s[pos] !== ")") throw new Error("Unclosed paren");
          pos++;
          return v;
        }
        var start = pos;
        var hasDot = false;
        while (pos < s.length && ((s[pos] >= "0" && s[pos] <= "9") || (s[pos] === "." && !hasDot))) {
          if (s[pos] === ".") hasDot = true;
          pos++;
        }
        if (pos === start || (pos === start + 1 && s[start] === ".")) throw new Error("Expected number");
        return Number(s.slice(start, pos));
      }
      var res = parseExpr();
      if (pos !== s.length) throw new Error("Unexpected token");
      return res;
    }
    try {
      var val = parseArithmetic(clean);
      if (typeof val === "number" && isFinite(val) && Math.abs(val - 10) < 1e-6) return { ok: true, val: val };
      return { ok: false, reason: "計算結果は " + (Math.round(val * 100) / 100) + " でした。10を目指そう！" };
    } catch (_) {
      return { ok: false, reason: "式の書き方を確認してね（かっこや記号の抜けなど）。" };
    }
  }

  P.registerGame("math", {
    icon: "🔢", name: "メイク10数理",
    render: function renderMath(el) {
      var q = MAKE10_BANK[mt.idx % MAKE10_BANK.length];
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var stEl = document.createElement("strong"); stEl.textContent = "🔢 メイク10 数理チャレンジ"; card.appendChild(stEl);
      var nRow = document.createElement("div"); nRow.style.cssText = "display:flex;justify-content:center;gap:12px;margin:14px 0;";
      q.nums.forEach(function (n) { var sp = document.createElement("span"); sp.style.cssText = "padding:10px 18px;border-radius:10px;background:#0f172a;border:2px solid #38bdf8;font-size:22px;font-weight:800;"; sp.textContent = String(n); nRow.appendChild(sp); });
      card.appendChild(nRow);
      var inRow = document.createElement("div"); inRow.style.cssText = "max-width:420px;margin:0 auto;display:flex;gap:6px;";
      var inp = document.createElement("input"); inp.id = "v14-mt-in"; inp.className = "v14-pk-input"; inp.value = String(mt.expr || ""); inp.placeholder = "例: 1+2+3+4 や (6-4)*5";
      var bGo = document.createElement("button"); bGo.type = "button"; bGo.id = "v14-mt-go"; bGo.className = "v14-pk-btn"; bGo.style.whiteSpace = "nowrap"; bGo.textContent = "判定！";
      inRow.appendChild(inp); inRow.appendChild(bGo); card.appendChild(inRow);
      var acts = document.createElement("div"); acts.style.cssText = "display:flex;gap:8px;justify-content:center;margin-top:8px;";
      var bHt = document.createElement("button"); bHt.type = "button"; bHt.id = "v14-mt-hint"; bHt.className = "v14-pk-btn sec"; bHt.textContent = "💡 ヒント(" + Math.min(4, mt.hintLv + 1) + "/4)";
      var bNx = document.createElement("button"); bNx.type = "button"; bNx.id = "v14-mt-next"; bNx.className = "v14-pk-btn sec"; bNx.textContent = "🔄 別の問題へ";
      acts.appendChild(bHt); acts.appendChild(bNx); card.appendChild(acts);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:8px;font-size:13px;color:#fef08a;"; msg.textContent = String(mt.msg || "");
      card.appendChild(msg); el.appendChild(card);

      el.querySelector("#v14-mt-go").addEventListener("click", function () {
        mt.expr = el.querySelector("#v14-mt-in").value;
        var res = evalSafeExpr(mt.expr, q.nums);
        if (res.ok) {
          var r = P.addPoints(22, { fromGame: true, gameId: "math", exp: 14, statKey: "mathClears" });
          mt.msg = "🎉 大正解！答えは10！＋" + r.actualDelta + " pt 獲得！次の問題へ進もう！";
          mt.idx = (mt.idx + 1) % MAKE10_BANK.length; mt.expr = ""; mt.hintLv = 0;
          P.playSE("fanfare");
        } else {
          mt.msg = "💡 " + res.reason; P.playSE("wrong");
        }
        renderMath(el);
      });
      var mtHintB = el.querySelector("#v14-mt-hint");
      if (mtHintB) mtHintB.addEventListener("click", function () {
        mt.hintLv = Math.min(4, mt.hintLv + 1);
        var hArr = q.hints || ["たし算・ひき算・かけ算・わり算を組み合わせてみよう！"];
        var tag = ["方向性", "注目ポイント", "考え方", "答えの例"][mt.hintLv - 1] || "ヒント";
        mt.msg = "💡 ヒント" + mt.hintLv + "/4（" + tag + "）：" + hArr[Math.min(hArr.length - 1, mt.hintLv - 1)];
        P.playSE("spark"); renderMath(el);
      });
      el.querySelector("#v14-mt-next").addEventListener("click", function () {
        mt.idx = (mt.idx + 1) % MAKE10_BANK.length; mt.expr = ""; mt.hintLv = 0; mt.msg = "新しい4つの数字で10を作ろう！";
        renderMath(el);
      });
    }
  });

  // =========================================================================
  // 7) 星のお庭づくり（箱庭育成・3年間コレクション）
  // =========================================================================
  var DECO_SHOP = [
    { ic: "🌱", name: "星の芽", cost: 0 },
    { ic: "🌸", name: "夜桜", cost: 0 },
    { ic: "⭐", name: "星ランプ", cost: 0 },
    { ic: "🌲", name: "星杉の木", cost: 40 },
    { ic: "🌻", name: "太陽花", cost: 50 },
    { ic: "🍄", name: "光るキノコ", cost: 60 },
    { ic: "🦋", name: "銀河チョウ", cost: 90 },
    { ic: "⛲", name: "星の泉", cost: 140 },
    { ic: "🔭", name: "天体望遠鏡", cost: 200 },
    { ic: "🏯", name: "学びの書庫", cost: 300 },
    { ic: "🐉", name: "星竜の像", cost: 450 },
    { ic: "🌈", name: "虹のアーチ", cost: 600 }
  ];
  var gd = { selected: "⭐", hintLv: 0, msg: "お気に入りの飾りを選んで、6×4の星空ガーデンに配置しよう！（星のたねでレア飾り解放）" };

  P.registerGame("garden", {
    icon: "🌿", name: "星のお庭づくり",
    render: function renderGarden(el) {
      var d = P.getData();
      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🌿 自分だけの星のお庭（配置数：" + d.garden.filter(Boolean).length + "/24）"; hd.appendChild(stEl);
      if ((d.gifts.starSeed || 0) > 0) { var bs = document.createElement("button"); bs.type = "button"; bs.id = "v14-gd-seed"; bs.className = "v14-pk-btn"; bs.style.cssText = "padding:3px 9px;font-size:11.5px;"; bs.textContent = "🌱 星のたねを使う(残り" + d.gifts.starSeed + "・未所持飾り1つ解放)"; hd.appendChild(bs); }
      card.appendChild(hd);
      var pal = document.createElement("div"); pal.style.cssText = "display:flex;flex-wrap:wrap;gap:5px;margin:8px 0;";
      DECO_SHOP.forEach(function (it) {
        var owned = !!d.ownedDecos[it.ic], sel = gd.selected === it.ic;
        var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-gd", it.ic); b.className = "v14-pk-btn " + (sel ? "" : "sec"); b.style.cssText = "padding:5px 8px;font-size:12px;";
        b.textContent = it.ic + " " + it.name + (owned ? "" : (" (" + it.cost + "pt)")); pal.appendChild(b);
      });
      var bClr = document.createElement("button"); bClr.type = "button"; bClr.setAttribute("data-gd", ""); bClr.className = "v14-pk-btn " + (gd.selected === "" ? "" : "sec"); bClr.style.cssText = "padding:5px 8px;font-size:12px;"; bClr.textContent = "🧹 消す"; pal.appendChild(bClr);
      card.appendChild(pal);
      var gr = document.createElement("div"); gr.style.cssText = "display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-width:440px;margin:10px auto;";
      d.garden.forEach(function (ic, i) {
        var cb = document.createElement("button"); cb.type = "button"; cb.setAttribute("data-gcell", String(i)); cb.style.cssText = "height:46px;border-radius:8px;border:1px solid #334155;background:rgba(15,23,42,.68);font-size:22px;cursor:pointer;"; cb.textContent = ic || "·"; gr.appendChild(cb);
      });
      card.appendChild(gr);
      var hRow = document.createElement("div"); hRow.style.cssText = "text-align:center;margin-top:6px;";
      var bHt = document.createElement("button"); bHt.type = "button"; bHt.id = "v14-gd-hint"; bHt.className = "v14-pk-btn sec"; bHt.textContent = "💡 お庭づくりのヒント(" + ((gd.hintLv % 4) + 1) + "/4)"; hRow.appendChild(bHt); card.appendChild(hRow);
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:6px;font-size:13px;color:#fef08a;"; msg.textContent = String(gd.msg || ""); card.appendChild(msg);
      el.appendChild(card);

      var gdHintB = el.querySelector("#v14-gd-hint");
      if (gdHintB) gdHintB.addEventListener("click", function () {
        gd.hintLv = (gd.hintLv % 4) + 1;
        var locked = DECO_SHOP.filter(function (x) { return !d.ownedDecos[x.ic]; });
        var nextDeco = locked.length ? locked[0] : null;
        var nextGuide = nextDeco
          ? ("次の目標は『" + nextDeco.ic + " " + nextDeco.name + "（" + nextDeco.cost + "pt）』！ノート提出やパズルで貯めよう！")
          : "すべての飾りを解放済み！お気に入りを自由に組み合わせて飾ろう！";
        var tips = [
          "💡 ヒント1/4（基本操作）：上のパレットから飾りを選んで、下の6×4のマスをタップすると自由に配置できるよ！（「けす」で撤去もOK）",
          "💡 ヒント2/4（飾りの解放）：" + nextGuide,
          "💡 ヒント3/4（おトク機能）：『🌟 星のたね』を使うとポイントなしでレア飾りを1つ解放！配置数を増やすと実績ボーナスももらえるよ！",
          "💡 ヒント4/4（おすすめ配置）：中央に『⛲ 星の泉』や『🌈 虹のアーチ』、四隅に『🌸 夜桜』や『⭐ 星ランプ』を置くと星空ガーデンらしくなるよ！"
        ];
        gd.msg = tips[gd.hintLv - 1]; P.playSE("spark"); renderGarden(el);
      });
      var seedBtn = el.querySelector("#v14-gd-seed");
      if (seedBtn) seedBtn.addEventListener("click", function () {
        var locked = DECO_SHOP.filter(function (x) { return !d.ownedDecos[x.ic]; });
        if (!locked.length) { gd.msg = "すべての飾りをコンプリート済みです！"; renderGarden(el); return; }
        if (P.consumeGift("starSeed")) {
          var pick = locked[Math.floor(Math.random() * locked.length)];
          d.ownedDecos[pick.ic] = true; gd.selected = pick.ic; P.saveData();
          gd.msg = "🌱 星のたねから『" + pick.ic + " " + pick.name + "』が芽生えました！";
          P.playSE("fanfare"); renderGarden(el);
        }
      });

      el.querySelectorAll("[data-gd]").forEach(function (b) {
        b.addEventListener("click", function () {
          var ic = b.getAttribute("data-gd");
          if (!ic) { gd.selected = ""; renderGarden(el); return; }
          var item = DECO_SHOP.find(function (x) { return x.ic === ic; });
          if (item && !d.ownedDecos[ic]) {
            if (!P.spendPoints(item.cost)) { gd.msg = "スターポイントが足りません！ノート提出やパズルで貯めよう！"; P.playSE("wrong"); renderGarden(el); return; }
            d.ownedDecos[ic] = true; gd.msg = "✨ 『" + item.name + "』を手に入れました！庭に置いてみよう！"; P.playSE("fanfare");
          }
          gd.selected = ic; P.saveData(); renderGarden(el);
        });
      });

      el.querySelectorAll("[data-gcell]").forEach(function (b) {
        b.addEventListener("click", function () {
          var idx = Number(b.getAttribute("data-gcell"));
          d.garden[idx] = gd.selected;
          var placed = d.garden.filter(Boolean).length;
          P.addPoints(0, { exp: 2, statKey: "gardenItems", statMode: "max", statVal: placed });
          P.playSE("cursor"); renderGarden(el);
        });
      });
    }
  });

  // =========================================================================
  // 8) デイリー知恵チャレンジ（毎日1回無料・日替わり知育3問）
  // =========================================================================
  var DAILY_QS = [
    { q: "1から10までの数字をぜんぶ足すといくつ？", opts: ["45", "55", "60", "50"], ans: 1 },
    { q: "三角形の3つの内角をたすと何度？", opts: ["90度", "180度", "270度", "360度"], ans: 1 },
    { q: "四角形の4つの内角の和は何度？", opts: ["180度", "270度", "360度", "540度"], ans: 2 },
    { q: "1日は何時間？", opts: ["12時間", "20時間", "24時間", "36時間"], ans: 2 },
    { q: "太陽がのぼる方角はどっち？", opts: ["東", "西", "南", "北"], ans: 0 },
    { q: "水がこおって氷になる温度（1気圧）は？", opts: ["10℃", "0℃", "-10℃", "100℃"], ans: 1 },
    { q: "「温故知新」の『故』の意味に近いのは？", opts: ["新しいこと", "古いこと", "遠いこと", "速いこと"], ans: 1 },
    { q: "5×(4+6) の答えはいくつ？", opts: ["26", "34", "50", "60"], ans: 2 },
    { q: "英語で「水曜日」はどれ？", opts: ["Tuesday", "Wednesday", "Thursday", "Friday"], ans: 1 }
  ];
  var DAILY_HINTS = [
    ["順番に全部足さなくても、ペアを作るとカンタンに計算できるよ！", "1+10=11、2+9=11…のように最初と最後を足すと全部11になるよ！", "11のペアが5組できるから、11×5 を計算してみよう！", "答えは「55」だよ！（11×5=55）"],
    ["三角形の3つの角をちぎって並べると、ある決まった形になるよ！", "3つの角を合わせると、まっすぐな直線と同じ角度になるよ！", "直角（90度）が2つ分集まった角度はいくつかな？", "答えは「180度」だよ！"],
    ["四角形にナナメの線（対角線）を1本ひいて分けて考えよう！", "四角形は、三角形がちょうど2つ分集まってできているよ！", "三角形1つが180度だから、180度×2 を計算してみよう！", "答えは「360度」だよ！（180×2=360）"],
    ["1日を『午前』と『午後』の2つに分けて考えてみよう！", "時計の短い針は、1日のあいだに文字盤を2周するよ！", "12時間×2（午前12時間＋午後12時間）はいくつかな？", "答えは「24時間」だよ！"],
    ["朝、太陽がのぼる方角を思い出してみよう！", "日本はむかし『日出ずる国』と呼ばれていたよ。地図の右側の方角だよ！", "夕方にしずむ『西』とちょうど反対側の方角だよ！", "答えは「東」だよ！"],
    ["水が氷に変わる、とてもつめたいさかい目の温度だよ！", "100℃は水がふっとうする温度。氷になるのはそれよりずっと低いよ！", "これより低くなると『マイナス（氷点下）』になる基準の温度だよ！", "答えは「0℃」だよ！"],
    ["『温故知新』は、むかしから新しい知恵を学ぶという意味の言葉だよ！", "『新（新しいこと）』とペアになっている反対の意味の漢字だよ！", "『故郷（こきょう）』や『故事（こじ）』の『故』と同じ漢字だよ！", "答えは「古いこと」だよ！"],
    ["計算の順番のルールを思い出してみよう！どこから先に計算する？", "かけ算より先に『カッコの中（4+6）』を計算するのがルールだよ！", "4+6=10 だから、残りは 5×10 を計算するだけだよ！", "答えは「50」だよ！（5×10=50）"],
    ["1週間の英語の曜日を月曜日から順番に並べてみよう！", "月(Mon)→火(Tue)→水(？)→木(Thu)→金(Fri)の3番目だよ！", "頭文字が「W」から始まる英語の単語だよ！", "答えは「Wednesday」だよ！"]
  ];
  DAILY_QS.forEach(function (q, idx) { q.hints = DAILY_HINTS[idx] || ["よく問題文を読んで考えてみよう！"]; });
  var dy = { active: false, step: 0, score: 0, list: [], hintLv: 0, msg: "毎日1回無料で参加できる日替わり知恵チャレンジ！3問正解でボーナススター！" };

  P.registerGame("daily", {
    icon: "🏅", name: "デイリー知恵挑戦",
    render: function renderDaily(el) {
      var st = P.getData().stats;
      var today = new Date().toISOString().slice(0, 10);
      var doneToday = st.dailyLastDate === today;

      while (el.firstChild) el.removeChild(el.firstChild);
      var card = document.createElement("div"); card.className = "v14-pk-card";
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:10px;";
      var stEl = document.createElement("strong"); stEl.textContent = "🏅 デイリー知恵チャレンジ（全3問）";
      var pill = document.createElement("span"); pill.className = "v14-pk-pill"; pill.textContent = "累計達成：" + (st.dailyClears || 0) + "日 ／ 最高：" + (st.dailyBestScore || 0) + "点";
      hd.appendChild(stEl); hd.appendChild(pill); card.appendChild(hd);
      var bd = document.createElement("div"); bd.style.textAlign = "center";
      if (!dy.active) {
        var bGo = document.createElement("button"); bGo.type = "button"; bGo.id = "v14-dy-go"; bGo.className = "v14-pk-btn"; bGo.textContent = doneToday ? "🏅 練習モードでもう一度挑戦" : "🏅 本日の知恵チャレンジ開始！（無料）"; bd.appendChild(bGo);
      } else {
        var q = dy.list[dy.step];
        var qt = document.createElement("div"); qt.style.cssText = "font-size:15px;font-weight:700;margin-bottom:10px;"; qt.textContent = "第" + (dy.step + 1) + "問：" + String(q.q || ""); bd.appendChild(qt);
        var og = document.createElement("div"); og.className = "v14-pk-grid2";
        q.opts.forEach(function (op, i) { var ob = document.createElement("button"); ob.type = "button"; ob.className = "v14-pk-btn sec"; ob.setAttribute("data-da", String(i)); ob.textContent = String(op); og.appendChild(ob); });
        bd.appendChild(og);
      }
      card.appendChild(bd);
      if (dy.active) {
        var hRow = document.createElement("div"); hRow.style.cssText = "text-align:center;margin-top:8px;";
        var bHt = document.createElement("button"); bHt.type = "button"; bHt.id = "v14-dy-hint"; bHt.className = "v14-pk-btn sec"; bHt.textContent = "💡 ヒント(" + Math.min(4, dy.hintLv + 1) + "/4)"; hRow.appendChild(bHt); card.appendChild(hRow);
      }
      var msg = document.createElement("div"); msg.style.cssText = "text-align:center;margin-top:10px;font-size:13px;color:#fef08a;"; msg.textContent = String(dy.msg || ""); card.appendChild(msg);
      el.appendChild(card);

      var goB = el.querySelector("#v14-dy-go");
      if (goB) goB.addEventListener("click", function () {
        var seed = new Date().getDate() % DAILY_QS.length;
        dy.list = [DAILY_QS[seed % DAILY_QS.length], DAILY_QS[(seed + 3) % DAILY_QS.length], DAILY_QS[(seed + 6) % DAILY_QS.length]];
        dy.step = 0; dy.score = 0; dy.active = true; dy.hintLv = 0; dy.msg = "よく考えて選ぼう！";
        P.playSE("cursor"); renderDaily(el);
      });

      var dyHintB = el.querySelector("#v14-dy-hint");
      if (dyHintB) dyHintB.addEventListener("click", function () {
        if (!dy.active || !dy.list[dy.step]) return;
        dy.hintLv = Math.min(4, dy.hintLv + 1);
        var hArr = dy.list[dy.step].hints || ["よく考えて選ぼう！"];
        var tag = ["方向性", "法則・コツ", "あと一歩", "答え"][dy.hintLv - 1] || "ヒント";
        dy.msg = "💡 ヒント" + dy.hintLv + "/4（" + tag + "）：" + hArr[Math.min(hArr.length - 1, dy.hintLv - 1)];
        P.playSE("spark"); renderDaily(el);
      });
      el.querySelectorAll("[data-da]").forEach(function (b) {
        b.addEventListener("click", function () {
          var pick = Number(b.getAttribute("data-da")), q = dy.list[dy.step];
          if (pick === q.ans) { dy.score += 100; P.playSE("spark"); dy.msg = "⭕ 正解！"; }
          else { P.playSE("wrong"); dy.msg = "惜しい！正解は「" + q.opts[q.ans] + "」でした。"; }
          dy.step++; dy.hintLv = 0;
          if (dy.step >= 3) {
            dy.active = false;
            if (dy.score > (st.dailyBestScore || 0)) st.dailyBestScore = dy.score;
            if (!doneToday) {
              st.dailyLastDate = today;
              var prize = 20 + Math.round(dy.score / 4);
              var r = P.addPoints(prize, { fromGame: true, exp: 20, statKey: "dailyClears" });
              dy.msg = "🎉 本日のチャレンジ完了！（" + dy.score + "点）＋" + r.actualDelta + " pt 獲得！";
              P.playSE("fanfare");
            } else {
              dy.msg = "練習完了！（" + dy.score + "点／本日の本戦報酬は受取済み）";
            }
          }
          renderDaily(el);
        });
      });
    }
  });
})();
/* V14_PARK_GAMES_B_END */
