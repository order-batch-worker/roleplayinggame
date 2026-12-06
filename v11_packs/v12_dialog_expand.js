(function () {
  window.SL = window.SL || {};
  if (window.SL._v12DialogExpandLoaded) return;
  window.SL._v12DialogExpandLoaded = true;

  var isSyncing = false;
  var mo = null;

  function injectStyle() {
    if (document.getElementById("v13-dialog-expand-style")) return;
    var st = document.createElement("style");
    st.id = "v13-dialog-expand-style";
    st.textContent = [
      ".v13-dlg-box{height:auto!important;min-height:112px!important;max-height:min(52vh,420px)!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;box-sizing:border-box!important;}",
      ".v13-dlg-box *{max-width:100%!important;box-sizing:border-box!important;}",
      ".v13-dlg-speaker{font-size:clamp(14.5px,1.8vw,17.5px)!important;font-weight:800!important;line-height:1.35!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;-webkit-line-clamp:unset!important;-webkit-box-orient:horizontal!important;display:inline-block!important;}",
      ".v13-dlg-body{font-size:clamp(17px,2.2vw,21px)!important;font-weight:700!important;line-height:1.62!important;letter-spacing:0.015em!important;white-space:pre-line!important;word-break:break-word!important;overflow-wrap:anywhere!important;overflow:visible!important;text-overflow:clip!important;-webkit-line-clamp:unset!important;-webkit-box-orient:horizontal!important;max-height:none!important;height:auto!important;display:block!important;}",
      "@media (max-width:600px){",
      "  .v13-dlg-box{max-height:min(58vh,380px)!important;}",
      "  .v13-dlg-speaker{font-size:14px!important;}",
      "  .v13-dlg-body{font-size:16.5px!important;line-height:1.58!important;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function isBattleOverlayEl(el) {
    return !!(el && el.closest && el.closest("#battle-overlay, #battle-subpanel, [data-hq], #sl-mp-quiz-backdrop"));
  }

  function clearEllipsisProps(el) {
    if (!el || !el.style) return;
    el.style.textOverflow = "clip";
    el.style.webkitLineClamp = "unset";
    el.style.webkitBoxOrient = "horizontal";
    if (el.style.display === "-webkit-box") {
      el.style.display = "block";
    }
    if (el.style.whiteSpace === "nowrap") {
      el.style.whiteSpace = "normal";
    }
    if (el.style.overflow === "hidden" || el.style.overflow === "clip") {
      el.style.overflow = "visible";
    }
    if (el.style.maxHeight && el.style.maxHeight !== "none") {
      el.style.maxHeight = "none";
    }
  }

  function findDialogBox() {
    var byId = document.querySelector("#dialog-box, #talk-box, #message-box, #msg-box, #dialogue-box, #story-box, #event-dialog, #npc-dialog");
    if (byId && !isBattleOverlayEl(byId)) return byId;

    var byCls = document.querySelectorAll("[class*='dialog'], [class*='dialogue'], [class*='talk-box'], [class*='msg-box'], [class*='message-box']");
    for (var i = 0; i < byCls.length; i++) {
      var el = byCls[i];
      if (isBattleOverlayEl(el)) continue;
      if (el.querySelector("button, input, canvas")) continue;
      var r = el.getBoundingClientRect();
      if (r.width >= 260 && r.height >= 45 && r.top >= window.innerHeight * 0.45) {
        return el;
      }
    }

    var all = document.querySelectorAll("div, section, aside");
    var best = null;
    var bestScore = -1;
    for (var j = 0; j < all.length; j++) {
      var cand = all[j];
      if (isBattleOverlayEl(cand)) continue;
      if (cand.id === "game-canvas" || cand.querySelector("canvas, button, input")) continue;
      var rect = cand.getBoundingClientRect();
      if (rect.width < 320 || rect.height < 55 || rect.height > window.innerHeight * 0.65) continue;
      if (rect.bottom < window.innerHeight * 0.75) continue;
      var txt = (cand.textContent || "").trim();
      if (txt.length < 6 || txt.length > 600) continue;
      var cs = window.getComputedStyle(cand);
      var bg = cs.backgroundColor || "";
      var hasBg = bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent";
      var hasBorder = parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderWidth) > 0;
      if (!hasBg && !hasBorder) continue;
      var score = rect.width + (hasBg ? 200 : 0) + (hasBorder ? 150 : 0) - Math.abs(rect.bottom - window.innerHeight);
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  }

  function classifyChildren(box) {
    var kids = box.children;
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el || el.nodeType !== 1) continue;
      clearEllipsisProps(el);
      var txt = (el.textContent || "").trim();
      var r = el.getBoundingClientRect();
      var isShortBadge = txt.length > 0 && txt.length <= 20 && r.width > 0 && r.width < box.clientWidth * 0.45 && r.height <= 46;
      if (isShortBadge) {
        el.classList.add("v13-dlg-speaker");
        el.classList.remove("v13-dlg-body");
      } else if (txt.length > 0) {
        el.classList.add("v13-dlg-body");
        el.classList.remove("v13-dlg-speaker");
      }
      var desc = el.querySelectorAll("*");
      for (var k = 0; k < desc.length; k++) {
        clearEllipsisProps(desc[k]);
      }
    }
  }

  function sync() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      injectStyle();
      var box = findDialogBox();
      if (!box) return;
      box.classList.add("v13-dlg-box");
      clearEllipsisProps(box);
      classifyChildren(box);
      if (mo) mo.takeRecords();
    } finally {
      isSyncing = false;
    }
  }

  function init() {
    injectStyle();
    sync();
    if (typeof MutationObserver === "function") {
      mo = new MutationObserver(function () {
        setTimeout(sync, 0);
      });
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden"]
      });
    }
    window.addEventListener("resize", sync);
  }

  window.SL.DialogExpand = { sync: sync };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", sync);
})();
