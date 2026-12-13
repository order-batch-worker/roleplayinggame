/* Star Lineage Edu - Hoshizora Island EX Cozy Slow-Life Action Dock */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18IslandCozy && SL.V18IslandCozy._ver >= 1) return;

  var STORE_KEY = "sl_v16_animal_island_v1";
  var DOCK_ID = "v18-island-cozy-dock";

  function loadIsland() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveIsland(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function ensureCozyBag(st) {
    st.cozyBag = st.cozyBag || { wood: 0, stone: 0, fruit: 0, fish: 0, diyCrafted: 0, watered: 0, npcTalks: 0 };
    return st.cozyBag;
  }

  function runAction(kind) {
    var st = loadIsland();
    var bag = ensureCozyBag(st);
    var msg = "";
    if (kind === "chop") {
      bag.wood += 2;
      bag.fruit += 1;
      st.pts = (st.pts || 0) + 5;
      msg = "🪵 木をトントン採集！ もくざい+2・赤いくだもの+1（所持: 木" + bag.wood + "）";
    } else if (kind === "camp") {
      bag.npcTalks += 1;
      st.pts = (st.pts || 0) + 8;
      var lines = [
        "⛺ モモ「たき火のそばでおしゃべりすると落ち着くね♪」",
        "⛺ ミント「星空ミュージアムに新しい展示が増えたらしいよ！」",
        "⛺ ポコタ「島の自然を大切にすると、珍しい生き物が集まるんだ！」"
      ];
      msg = lines[bag.npcTalks % lines.length] + "（なかよし度UP!）";
    } else if (kind === "shop") {
      if (bag.fruit >= 1) {
        bag.fruit -= 1;
        st.pts = (st.pts || 0) + 25;
        msg = "🛍️ 旬のマルシェでくだものを出荷！ +25ポイント（現在 " + st.pts + "pt）";
      } else {
        msg = "🛍️ 旬のマルシェ：まずは「🪵木を切る」でくだものを集めて出荷しよう！";
      }
    } else if (kind === "diy") {
      if (bag.wood >= 2) {
        bag.wood -= 2;
        bag.diyCrafted += 1;
        st.pts = (st.pts || 0) + 20;
        var items = ["まるたベンチ", "ほしぞらランタン", "つりざおDX", "フラワーアーチ"];
        msg = "🔨 作業台DIY成功！『" + items[bag.diyCrafted % items.length] + "』を作成（累計" + bag.diyCrafted + "個）";
      } else {
        msg = "🔨 作業台DIY：もくざいが2個必要です（現在 " + bag.wood + "個）。";
      }
    } else if (kind === "fish") {
      bag.fish += 1;
      st.pts = (st.pts || 0) + 12;
      var catches = ["きらめきメダカ", "ほしぞらアユ", "にじいろタイ", "すいせいスズキ"];
      msg = "🎣 川・桟橋でヒット！『" + catches[bag.fish % catches.length] + "』を釣り上げた！（累計" + bag.fish + "匹）";
    } else if (kind === "water") {
      bag.watered += 1;
      st.pts = (st.pts || 0) + 6;
      msg = "💧 お花にじょうろで水やり！ キラキラ潤って交配率UP（累計" + bag.watered + "回）";
    }
    saveIsland(st);
    return { ok: true, msg: msg, bag: bag };
  }

  function mountDock() {
    var modal = document.getElementById("v16-island-modal") || document.querySelector(".v16-isl-ov");
    if (!modal || modal.style.display === "none") return;
    if (document.getElementById(DOCK_ID)) return;

    var dock = document.createElement("div");
    dock.id = DOCK_ID;
    dock.style.cssText = "position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:2147482500;background:rgba(15,23,42,0.88);border:2px solid #4ade80;border-radius:14px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;gap:5px;max-width:96vw;box-shadow:0 8px 24px rgba(0,0,0,0.45);font-family:sans-serif;";
    dock.innerHTML =
      '<div id="v18-cozy-toast" style="font-size:11px;color:#fef08a;min-height:15px;text-align:center;">🌿 スローライフ生活バー：ワンクリックで採集・交流・DIY・釣り・水やり！</div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">' +
        '<button type="button" data-cozy="chop"  style="background:#15803d;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">🪵木を切る</button>' +
        '<button type="button" data-cozy="camp"  style="background:#b45309;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">⛺キャンプ交流</button>' +
        '<button type="button" data-cozy="shop"  style="background:#0369a1;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">🛍️マルシェ出荷</button>' +
        '<button type="button" data-cozy="diy"   style="background:#7c3aed;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">🔨作業台DIY</button>' +
        '<button type="button" data-cozy="fish"  style="background:#0284c7;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">🎣川・桟橋釣り</button>' +
        '<button type="button" data-cozy="water" style="background:#db2777;color:#fff;border:none;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;cursor:pointer;">💧お花水やり</button>' +
      '</div>';
    modal.appendChild(dock);

    var toast = dock.querySelector("#v18-cozy-toast");
    dock.querySelectorAll("button[data-cozy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var res = runAction(btn.getAttribute("data-cozy"));
        if (toast) toast.textContent = res.msg;
      });
    });
  }

  if (typeof document !== "undefined") {
    setInterval(mountDock, 800);
  }

  SL.V18IslandCozy = {
    _ver: 1,
    runAction: runAction,
    mountDock: mountDock
  };
})();
