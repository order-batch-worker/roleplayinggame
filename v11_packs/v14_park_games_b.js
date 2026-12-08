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
  var sm = { seq: [], step: 0, showing: false, lit: -1, active: false, msg: "光った星の順番を覚えて、同じ順番でタップしよう！" };

  P.registerGame("simon", {
    icon: "🎵", name: "星音メモリー",
    render: function renderSimon(el) {
      var best = P.getData().stats.simonBest || 0;
      var pads = SM_PADS.map(function (p) {
        var glow = sm.lit === p.id;
        return '<button type="button" data-sp="' + p.id + '" style="padding:22px 10px;border-radius:12px;font-size:16px;font-weight:800;color:#fff;border:3px solid ' + (glow ? "#fef08a" : "#334155") + ';background:' + p.bg + ';opacity:' + (glow ? "1" : "0.68") + ';transform:' + (glow ? "scale(1.04)" : "scale(1)") + ';cursor:pointer;">' + p.label + '</button>';
      }).join("");
      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><strong>🎵 星音メモリー（現在：' + sm.seq.length + '連鎖）</strong><span class="v14-pk-pill">最高記録：' + best + ' 連鎖</span></div>' +
        '  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;max-width:320px;margin:14px auto;">' + pads + '</div>' +
        '  <div style="text-align:center;"><button type="button" id="v14-sm-start" class="v14-pk-btn"' + (sm.showing ? " disabled" : "") + '>▶ チャレンジ開始</button></div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(sm.msg) + '</div>' +
        '</div>';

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
        sm.seq = [Math.floor(Math.random() * 4)]; sm.active = true; playSequence();
      });
      el.querySelectorAll("[data-sp]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!sm.active || sm.showing) return;
          var id = Number(b.getAttribute("data-sp"));
          if (id === sm.seq[sm.step]) {
            sm.step++; P.playSE("spark");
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
    { nums: [1, 2, 3, 4], hint: "全部たすと…？" },
    { nums: [2, 3, 4, 5], hint: "5×2 などをくふうしよう" },
    { nums: [1, 3, 4, 6], hint: "6÷(1-3÷4) や かっこを使おう" },
    { nums: [2, 2, 3, 5], hint: "5×2 に 3-3 はできるかな？" },
    { nums: [3, 4, 5, 6], hint: "6+4 に 5-5？ いや (6-4)×5！" },
    { nums: [1, 2, 5, 8], hint: "8+2 に 5÷5？ 8+(5-2-1)！" },
    { nums: [2, 4, 6, 8], hint: "8+6-4 など" },
    { nums: [1, 5, 5, 9], hint: "9+1 に 5-5！" },
    { nums: [3, 3, 5, 7], hint: "7+3 に 5-5 ではなく (7-5)×(3+2)…" },
    { nums: [2, 5, 6, 7], hint: "(7-5)×(6-1) ではなく 6+7-5+2！" }
  ];
  var mt = { idx: 0, expr: "", msg: "4つの数字を1回ずつ＋ − × ÷ ( ) でつないで答えを「10」にしよう！" };

  function evalSafeExpr(expr, targetNums) {
    var clean = String(expr || "").replace(/×/g, "*").replace(/÷/g, "/").replace(/＋/g, "+").replace(/－/g, "-").replace(/\s+/g, "");
    if (!/^[0-9+\-*/().]+$/.test(clean)) return { ok: false, reason: "数字と + - * / ( ) だけを使ってね。" };
    var used = (clean.match(/\d+/g) || []).map(Number).sort(function (a, b) { return a - b; });
    var exp = targetNums.slice().sort(function (a, b) { return a - b; });
    if (used.length !== exp.length || used.some(function (v, i) { return v !== exp[i]; })) {
      return { ok: false, reason: "表示された4つの数字 [" + targetNums.join(", ") + "] を1回ずつ使おう！" };
    }
    try {
      var val = Function('"use strict";return (' + clean + ');')();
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
      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <strong>🔢 メイク10 数理チャレンジ</strong>' +
        '  <div style="display:flex;justify-content:center;gap:12px;margin:14px 0;">' +
        q.nums.map(function (n) { return '<span style="padding:10px 18px;border-radius:10px;background:#0f172a;border:2px solid #38bdf8;font-size:22px;font-weight:800;">' + n + '</span>'; }).join("") +
        '  </div>' +
        '  <div style="max-width:420px;margin:0 auto;display:flex;gap:6px;">' +
        '    <input id="v14-mt-in" class="v14-pk-input" value="' + P.esc(mt.expr) + '" placeholder="例: 1+2+3+4 や (6-4)*5">' +
        '    <button type="button" id="v14-mt-go" class="v14-pk-btn" style="white-space:nowrap;">判定！</button>' +
        '  </div>' +
        '  <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;">' +
        '    <button type="button" id="v14-mt-next" class="v14-pk-btn sec">🔄 別の問題へ</button>' +
        '  </div>' +
        '  <div style="text-align:center;margin-top:8px;font-size:13px;color:#fef08a;">' + P.esc(mt.msg) + '</div>' +
        '</div>';

      el.querySelector("#v14-mt-go").addEventListener("click", function () {
        mt.expr = el.querySelector("#v14-mt-in").value;
        var res = evalSafeExpr(mt.expr, q.nums);
        if (res.ok) {
          var r = P.addPoints(22, { fromGame: true, gameId: "math", exp: 14, statKey: "mathClears" });
          mt.msg = "🎉 大正解！答えは10！＋" + r.actualDelta + " pt 獲得！次の問題へ進もう！";
          mt.idx = (mt.idx + 1) % MAKE10_BANK.length; mt.expr = "";
          P.playSE("fanfare");
        } else {
          mt.msg = "💡 " + res.reason; P.playSE("wrong");
        }
        renderMath(el);
      });
      el.querySelector("#v14-mt-next").addEventListener("click", function () {
        mt.idx = (mt.idx + 1) % MAKE10_BANK.length; mt.expr = ""; mt.msg = "新しい4つの数字で10を作ろう！";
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
  var gd = { selected: "⭐", msg: "お気に入りの飾りを選んで、6×4の星空ガーデンに配置しよう！（星のたねでレア飾り解放）" };

  P.registerGame("garden", {
    icon: "🌿", name: "星のお庭づくり",
    render: function renderGarden(el) {
      var d = P.getData();
      var palette = DECO_SHOP.map(function (it) {
        var owned = !!d.ownedDecos[it.ic];
        var sel = gd.selected === it.ic;
        return '<button type="button" data-gd="' + it.ic + '" class="v14-pk-btn ' + (sel ? "" : "sec") + '" style="padding:5px 8px;font-size:12px;">' + it.ic + " " + it.name + (owned ? "" : (" (" + it.cost + "pt)")) + '</button>';
      }).join(" ");

      var cells = d.garden.map(function (ic, i) {
        return '<button type="button" data-gcell="' + i + '" style="height:46px;border-radius:8px;border:1px solid #334155;background:rgba(15,23,42,.68);font-size:22px;cursor:pointer;">' + (ic || "·") + '</button>';
      }).join("");

      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><strong>🌿 自分だけの星のお庭（配置数：' + d.garden.filter(Boolean).length + '/24）</strong>' +
        ((d.gifts.starSeed || 0) > 0 ? '<button type="button" id="v14-gd-seed" class="v14-pk-btn" style="padding:3px 9px;font-size:11.5px;">🌱 星のたねを使う(残り' + d.gifts.starSeed + '・未所持飾り1つ解放)</button>' : '') +
        '  </div>' +
        '  <div style="display:flex;flex-wrap:wrap;gap:5px;margin:8px 0;">' + palette + ' <button type="button" data-gd="" class="v14-pk-btn ' + (gd.selected === "" ? "" : "sec") + '" style="padding:5px 8px;font-size:12px;">🧹 消す</button></div>' +
        '  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-width:440px;margin:10px auto;">' + cells + '</div>' +
        '  <div style="text-align:center;margin-top:6px;font-size:13px;color:#fef08a;">' + P.esc(gd.msg) + '</div>' +
        '</div>';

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
  var dy = { active: false, step: 0, score: 0, list: [], msg: "毎日1回無料で参加できる日替わり知恵チャレンジ！3問正解でボーナススター！" };

  P.registerGame("daily", {
    icon: "🏅", name: "デイリー知恵挑戦",
    render: function renderDaily(el) {
      var st = P.getData().stats;
      var today = new Date().toISOString().slice(0, 10);
      var doneToday = st.dailyLastDate === today;

      var bodyHtml = !dy.active
        ? '<button type="button" id="v14-dy-go" class="v14-pk-btn">' + (doneToday ? "🏅 練習モードでもう一度挑戦" : "🏅 本日の知恵チャレンジ開始！（無料）") + '</button>'
        : (function () {
            var q = dy.list[dy.step];
            return '<div style="font-size:15px;font-weight:700;margin-bottom:10px;">第' + (dy.step + 1) + '問：' + P.esc(q.q) + '</div>' +
              '<div class="v14-pk-grid2">' + q.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" data-da="' + i + '">' + P.esc(op) + '</button>'; }).join("") + '</div>';
          })();

      el.innerHTML =
        '<div class="v14-pk-card">' +
        '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
        '    <strong>🏅 デイリー知恵チャレンジ（全3問）</strong>' +
        '    <span class="v14-pk-pill">累計達成：' + (st.dailyClears || 0) + '日 ／ 最高：' + (st.dailyBestScore || 0) + '点</span>' +
        '  </div>' +
        '  <div style="text-align:center;">' + bodyHtml + '</div>' +
        '  <div style="text-align:center;margin-top:10px;font-size:13px;color:#fef08a;">' + P.esc(dy.msg) + '</div>' +
        '</div>';

      var goB = el.querySelector("#v14-dy-go");
      if (goB) goB.addEventListener("click", function () {
        var seed = new Date().getDate() % DAILY_QS.length;
        dy.list = [DAILY_QS[seed % DAILY_QS.length], DAILY_QS[(seed + 3) % DAILY_QS.length], DAILY_QS[(seed + 6) % DAILY_QS.length]];
        dy.step = 0; dy.score = 0; dy.active = true; dy.msg = "よく考えて選ぼう！";
        P.playSE("cursor"); renderDaily(el);
      });

      el.querySelectorAll("[data-da]").forEach(function (b) {
        b.addEventListener("click", function () {
          var pick = Number(b.getAttribute("data-da")), q = dy.list[dy.step];
          if (pick === q.ans) { dy.score += 100; P.playSE("spark"); dy.msg = "⭕ 正解！"; }
          else { P.playSE("wrong"); dy.msg = "惜しい！正解は「" + q.opts[q.ans] + "」でした。"; }
          dy.step++;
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
