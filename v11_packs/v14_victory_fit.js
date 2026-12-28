/* V14_VICTORY_FIT_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14VictoryFit && SL.V14VictoryFit._ver === 3) return;

  var STYLE_ID = "v14-victory-fit-style";
  var LOG_SEL = "#battle-log,#battle-msg,#battle-message,#battle-text,#battle-dialogue,#battle-dialog,.battle-log,.battle-msg,.battle-message";
  var QUIZ_SEL = ".v14-td-wrap,.v14-td-host,.v12-qswap-bar,#sl-battle-quiz-modal";
  var VICTORY_RE = /(?:たおした|倒した|を\s*撃破|勝利|しょうり|に\s*かった|に\s*勝った|けいけんち|経験値|\bEXP\b[\s\S]{0,12}(?:獲得|かくとく|入手|\+)|(?:\d+\s*G|ゴールド)[\s\S]{0,10}(?:手に入れた|てにいれた|獲得|かくとく|入手)|レベルアップ|レベルが\s*\d|Lv\.?\s*\d+\s*に|つぎへすすむ|つづきをよむ|をおぼえた|を覚えた|なかまになりたそう|仲間になりたそう|仲間に加わった|なかまにくわわった)/;
  var QUIZ_TXT_RE = /正解報酬|【単元】|【節】|まだ習ってない|どれですか|どれ？/;
  var CMD_BTN_RE = /^(?:⚔️?|★|✨|🔮|💫|🎒|🛡️?|💨)?(?:たたかう|こうげき|攻撃|ひらめき|じゅもん|呪文|とくぎ|特技|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる)$/;
  var NEXT_BTN_RE = /^(?:▶\s*)?(?:つぎへすすむ|次へ進む|つぎへ|次へ|つづきをよむ|続きを読む|つづける|OK|とじる|閉じる)(?:\s*[\(（].*[\)）])?$/;

  var isUpdating = false;
  var rafTimer = 0;
  var activeApplied = false;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#battle-overlay.v14-btl-victory{overflow-x:hidden!important;max-height:100vh!important;max-height:100dvh!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vempty='1']{display:none!important;min-height:0!important;height:0!important;padding:0!important;margin:0!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vact='1']{flex:0 0 auto!important;min-height:0!important;height:auto!important;padding:4px 8px!important;margin-top:4px!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1']{flex:0 1 auto!important;flex-basis:auto!important;height:auto!important;min-height:0!important;max-height:var(--v14-vlog-maxh,56vh)!important;overflow-y:auto!important;padding:8px 12px!important;line-height:var(--v14-vlog-lh,1.38)!important;box-sizing:border-box!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1'][data-v14-vscaled='1']{font-size:var(--v14-vlog-fs,13px)!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1'][data-v14-vscaled='1'] p,#battle-overlay.v14-btl-victory [data-v14-vlog='1'][data-v14-vscaled='1'] div,#battle-overlay.v14-btl-victory [data-v14-vlog='1'][data-v14-vscaled='1'] li,#battle-overlay.v14-btl-victory [data-v14-vlog='1'][data-v14-vscaled='1'] span{font-size:inherit!important;line-height:inherit!important;margin-top:1px!important;margin-bottom:2px!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1'] p,#battle-overlay.v14-btl-victory [data-v14-vlog='1'] div{margin-top:2px!important;margin-bottom:2px!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1'] br{line-height:1.1!important;}",
      "#battle-overlay.v14-btl-victory [data-v14-vlog='1'] button{font-size:12.5px!important;line-height:1.2!important;min-height:30px!important;padding:4px 12px!important;margin-top:4px!important;}",
      "#battle-overlay.v14-btl-victory.v14-btl-vcompact{gap:4px!important;padding-top:4px!important;padding-bottom:6px!important;}",
      "#battle-overlay.v14-btl-victory.v14-btl-vcompact [data-v14-vparty='1']{padding:3px 6px!important;gap:4px!important;margin:0!important;}",
      "#battle-overlay.v14-btl-victory.v14-btl-vcompact [data-v14-vparty='1'] > *{padding:3px 6px!important;font-size:11px!important;line-height:1.18!important;}",
      "#battle-overlay.v14-btl-victory.v14-btl-vcompact [data-v14-vstage='1']{min-height:0!important;max-height:22vh!important;padding-top:2px!important;padding-bottom:2px!important;margin:0!important;flex:0 1 auto!important;}",
      "#battle-overlay.v14-btl-victory.v14-btl-vcompact [data-v14-vstage='1'] canvas,#battle-overlay.v14-btl-victory.v14-btl-vcompact [data-v14-vstage='1'] img{max-height:14vh!important;width:auto!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function isVisible(el, ignoreOwnEmpty) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (cur.hidden) return false;
      if (cur.getAttribute && cur.getAttribute("aria-hidden") === "true") return false;
      if (cur.classList && (cur.classList.contains("hidden") || cur.classList.contains("closed"))) return false;
      if (cur.style) {
        if (cur.style.display === "none" || cur.style.visibility === "hidden") return false;
        if (cur.style.opacity !== "" && cur.style.opacity != null && parseFloat(cur.style.opacity) <= 0.01) return false;
      }
      var skipCs = !!(ignoreOwnEmpty && cur.getAttribute && cur.getAttribute("data-v14-vempty") === "1");
      if (!skipCs) {
        try {
          var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
          if (cs) {
            var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
            if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return false;
          }
        } catch (_) { void _; }
      }
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isBattleOpen(ov) {
    if (!ov || ov.hidden) return false;
    if (ov.classList && ov.classList.contains("open")) return true;
    return isVisible(ov);
  }

  function hasActiveQuiz(ov) {
    var qn = document.querySelectorAll ? document.querySelectorAll(QUIZ_SEL) : [];
    for (var i = 0; i < qn.length; i++) {
      if (isVisible(qn[i])) return true;
    }
    var sub = document.getElementById("battle-subpanel");
    if (sub && isVisible(sub) && QUIZ_TXT_RE.test(String(sub.textContent || ""))) return true;
    return false;
  }

  function hasEnabledBattleCommands(ov) {
    var btns = ov.querySelectorAll ? ov.querySelectorAll("button") : [];
    var cnt = 0;
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!b || b.disabled || !isVisible(b, true)) continue;
      var bt = String(b.textContent || "").replace(/\s+/g, "").trim();
      if (CMD_BTN_RE.test(bt)) {
        cnt++;
        if (cnt >= 2) return true;
      }
    }
    return false;
  }

  function isPartyLike(el) {
    if (!el) return false;
    var idc = (String(el.id || "") + " " + String(el.className || "")).toLowerCase();
    if (idc.indexOf("party") !== -1) return true;
    var t = String(el.textContent || "");
    return /HP\s*\d+\s*\/\s*\d+/.test(t) && /MP\s*\d+\s*\/\s*\d+/.test(t) && /ひP/.test(t);
  }

  function findVictoryLogEl(ov) {
    var direct = ov.querySelectorAll ? ov.querySelectorAll(LOG_SEL) : [];
    for (var i = 0; i < direct.length; i++) {
      var el = direct[i];
      if (!isVisible(el) || isPartyLike(el)) continue;
      var dt = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (dt.length >= 6 && VICTORY_RE.test(dt)) return el;
    }

    // 汎用フォールバック: 勝利テキストを含む最も具体的なボックス
    var best = null;
    var bestScore = -1;
    var nodes = ov.querySelectorAll ? ov.querySelectorAll("div,section,article,p") : [];
    for (var j = 0; j < nodes.length; j++) {
      var n = nodes[j];
      if (!n || n === ov || !isVisible(n) || isPartyLike(n)) continue;
      if (n.closest && n.closest(QUIZ_SEL)) continue;
      if (n.querySelector && n.querySelector("#game-canvas")) continue;
      var txt = String(n.textContent || "").replace(/\s+/g, " ").trim();
      if (txt.length < 10 || txt.length > 3200) continue;
      if (!VICTORY_RE.test(txt)) continue;
      if (/HP\s*\d+\s*\/\s*\d+/.test(txt) && /MP\s*\d+\s*\/\s*\d+/.test(txt)) continue;

      var overflow = false;
      try { overflow = (n.scrollHeight > n.clientHeight + 2) && n.clientHeight >= 32; } catch (_) { void _; }
      var hasScrollStyle = false;
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(n) : null;
        if (cs && (cs.overflowY === "auto" || cs.overflowY === "scroll")) hasScrollStyle = true;
      } catch (_) { void _; }
      var hasNextBtn = false;
      var bs = n.querySelectorAll ? n.querySelectorAll("button") : [];
      for (var k = 0; k < bs.length; k++) {
        var bt = String(bs[k].textContent || "").replace(/\s+/g, " ").trim();
        if (NEXT_BTN_RE.test(bt)) { hasNextBtn = true; break; }
      }
      var sc = (overflow ? 40 : 0) + (hasScrollStyle ? 25 : 0) + (hasNextBtn ? 15 : 0) + Math.min(20, Math.floor(txt.length / 40));
      // 同じスコア帯ならより内側（子孫要素数が少ない方）を優先
      var childCnt = n.querySelectorAll ? n.querySelectorAll("div,section").length : 0;
      sc -= Math.min(30, childCnt * 2);
      if (sc > bestScore) {
        bestScore = sc;
        best = n;
      }
    }
    return best;
  }

  function clearMarkers(ov) {
    if (!ov) return;
    if (ov.classList) {
      ov.classList.remove("v14-btl-victory");
      ov.classList.remove("v14-btl-vcompact");
    }
    var attrs = ["data-v14-vlog", "data-v14-vscaled", "data-v14-vempty", "data-v14-vact", "data-v14-vparty", "data-v14-vstage"];
    var marked = ov.querySelectorAll ? ov.querySelectorAll("[data-v14-vlog],[data-v14-vempty],[data-v14-vact],[data-v14-vparty],[data-v14-vstage]") : [];
    for (var i = 0; i < marked.length; i++) {
      var m = marked[i];
      for (var a = 0; a < attrs.length; a++) {
        if (m.removeAttribute) m.removeAttribute(attrs[a]);
      }
      if (m.style && typeof m.style.removeProperty === "function") {
        m.style.removeProperty("--v14-vlog-fs");
        m.style.removeProperty("--v14-vlog-lh");
        m.style.removeProperty("--v14-vlog-maxh");
      }
    }
    activeApplied = false;
  }

  function markSiblings(ov, logEl) {
    var parent = logEl.parentElement || ov;
    var kids = parent.children || [];
    var actEl = null;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (!k || k === logEl || k.nodeType !== 1 || k.tagName === "STYLE" || k.tagName === "SCRIPT") continue;
      if (k.contains && k.contains(logEl)) continue;
      if (!isVisible(k)) continue;

      if (isPartyLike(k)) {
        k.setAttribute("data-v14-vparty", "1");
        continue;
      }

      var idc = (String(k.id || "") + " " + String(k.className || "")).toLowerCase();
      var txt = String(k.textContent || "").replace(/\s+/g, " ").trim();
      var btns = k.querySelectorAll ? k.querySelectorAll("button") : [];
      var visBtns = [];
      for (var b = 0; b < btns.length; b++) {
        if (isVisible(btns[b])) visBtns.push(btns[b]);
      }

      var hasVisibleText = false;
      if (txt.length > 0) {
        if (btns.length > 0 && visBtns.length === 0) {
          var rem = txt;
          for (var hb = 0; hb < btns.length; hb++) {
            var hbt = String(btns[hb].textContent || "").replace(/\s+/g, " ").trim();
            if (hbt) rem = rem.replace(hbt, "");
          }
          hasVisibleText = rem.replace(/\s+/g, "").length > 0;
        } else {
          hasVisibleText = true;
        }
      }
      if (visBtns.length === 0 && !hasVisibleText && !(k.querySelector && k.querySelector("canvas,img,svg"))) {
        k.setAttribute("data-v14-vempty", "1");
        continue;
      }

      if (visBtns.length >= 1 && visBtns.length <= 2) {
        var allNext = true;
        for (var v = 0; v < visBtns.length; v++) {
          var vt = String(visBtns[v].textContent || "").replace(/\s+/g, " ").trim();
          if (!NEXT_BTN_RE.test(vt)) { allNext = false; break; }
        }
        if (allNext && txt.length <= 60) {
          k.setAttribute("data-v14-vact", "1");
          actEl = k;
          continue;
        }
      }

      if (/enemy|monster|stage|scene|arena|field|sprite|avatar/.test(idc) || (k.querySelector && k.querySelector("canvas,img"))) {
        k.setAttribute("data-v14-vstage", "1");
      }
    }
    return actEl;
  }

  function calcMaxHeight(logEl, actEl) {
    var vh = Number(window.innerHeight) || 720;
    var top = 0;
    try {
      var r = logEl.getBoundingClientRect ? logEl.getBoundingClientRect() : null;
      if (r && isFinite(r.top) && r.top > 0) top = r.top;
    } catch (_) { void _; }
    var actH = 0;
    if (actEl) {
      try {
        var ar = actEl.getBoundingClientRect ? actEl.getBoundingClientRect() : null;
        if (ar && isFinite(ar.height) && ar.height > 0 && ar.top >= top) actH = ar.height + 8;
      } catch (_) { void _; }
    }
    var avail = Math.floor(vh - top - actH - 14);
    if (!isFinite(avail) || avail < 120) avail = Math.max(140, Math.floor(vh * 0.48));
    return Math.min(avail, Math.floor(vh * 0.78));
  }

  function isOverflowing(el) {
    try {
      return (Number(el.scrollHeight) || 0) > (Number(el.clientHeight) || 0) + 3;
    } catch (_) {
      return false;
    }
  }

  function applyVictoryFit(ov, logEl) {
    injectStyle();
    ov.classList.add("v14-btl-victory");
    logEl.setAttribute("data-v14-vlog", "1");
    var actEl = markSiblings(ov, logEl);

    // まず元の文字サイズのまま最大高さを広げて確認
    logEl.removeAttribute("data-v14-vscaled");
    if (logEl.style && logEl.style.removeProperty) {
      logEl.style.removeProperty("--v14-vlog-fs");
      logEl.style.setProperty("--v14-vlog-lh", "1.38");
      logEl.style.setProperty("--v14-vlog-maxh", calcMaxHeight(logEl, actEl) + "px");
    }

    if (isOverflowing(logEl)) {
      // 上部パーティ枠・中央ステージ枠の余白を圧縮して高さを再計算
      ov.classList.add("v14-btl-vcompact");
      if (logEl.style && logEl.style.setProperty) {
        logEl.style.setProperty("--v14-vlog-maxh", calcMaxHeight(logEl, actEl) + "px");
      }
    }

    if (isOverflowing(logEl)) {
      var baseFs = 15;
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(logEl) : null;
        var parsed = cs ? parseFloat(cs.fontSize) : NaN;
        if (isFinite(parsed) && parsed >= 12 && parsed <= 24) baseFs = parsed;
      } catch (_) { void _; }

      logEl.setAttribute("data-v14-vscaled", "1");
      var fs = Math.min(baseFs, 14.5);
      while (fs >= 11) {
        var lh = fs <= 12 ? 1.22 : (fs <= 13 ? 1.28 : 1.34);
        if (logEl.style && logEl.style.setProperty) {
          logEl.style.setProperty("--v14-vlog-fs", fs.toFixed(1) + "px");
          logEl.style.setProperty("--v14-vlog-lh", String(lh));
        }
        if (!isOverflowing(logEl)) break;
        fs -= 0.5;
      }
    }

    activeApplied = true;
    return true;
  }

  function sync() {
    if (isUpdating) return false;
    isUpdating = true;
    try {
      var ov = document.getElementById("battle-overlay");
      if (!ov || !isBattleOpen(ov) || hasActiveQuiz(ov) || hasEnabledBattleCommands(ov)) {
        if (activeApplied || (ov && ov.classList && ov.classList.contains("v14-btl-victory"))) {
          clearMarkers(ov);
        }
        return false;
      }

      var logEl = findVictoryLogEl(ov);
      if (!logEl) {
        if (activeApplied) clearMarkers(ov);
        return false;
      }

      // 前回別の要素に付与していた場合を掃除
      var prev = ov.querySelector ? ov.querySelector("[data-v14-vlog='1']") : null;
      if (prev && prev !== logEl) clearMarkers(ov);

      return applyVictoryFit(ov, logEl);
    } finally {
      isUpdating = false;
    }
  }

  function schedSync() {
    if (isUpdating || rafTimer) return;
    rafTimer = setTimeout(function () {
      rafTimer = 0;
      sync();
    }, 50);
    if (rafTimer && rafTimer.unref) rafTimer.unref();
  }

  function init() {
    injectStyle();
    sync();
    var ov = document.getElementById("battle-overlay");
    if (typeof MutationObserver === "function") {
      var target = ov || document.body;
      if (target) {
        var mo = new MutationObserver(function () {
          if (!isUpdating) schedSync();
        });
        mo.observe(target, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "hidden", "disabled"] });
      }
    }
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", schedSync);
    }
  }

  SL.V14VictoryFit = {
    _ver: 3,
    sync: sync,
    reset: function () {
      var ov = document.getElementById("battle-overlay");
      if (ov) clearMarkers(ov);
    },
    isActive: function () { return activeApplied; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_VICTORY_FIT_END */

/* V14_BTL_END_LOCK_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14BattleEndLock && SL.V14BattleEndLock._ver === 1) return;

  var STYLE_ID = "v14-btl-end-lock-style";
  var END_TEXT_RE = /(?:を\s*(?:やっつけた|たおした|倒した)|に\s*(?:しょうりした|勝利した)|けいけんち.*(?:獲得|てにいれた|手に入れた)|経験値.*(?:獲得|手に入れた)|ぜんめつ(?:した|してしまった)|全滅(?:した|してしまった)|目の前が真っ暗|うまく\s*(?:逃げ切れた|にげきった)|つづきをよむ|つぎへすすむ)/;
  var ALLOW_POST_RE = /^(?:つづきをよむ|つぎへすすむ|次へすすむ|次へ進む|次へ|つぎへ|OK|とじる|閉じる|仲間にする|なかまにする|見送る|みおくる|はい|いいえ)(?:[（(][^）)]{1,20}[）)])?$/i;
  var CMD_BTN_RE = /^(?:たたかう|こうげき|攻撃|ひらめき|ヒラメキ|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|さくせん|作戦|いれかえ|入れ替え|交代|こうたい)$/;

  var locked = false;
  var syncTimer = 0;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#battle-overlay.v14-btl-ended [data-v14-btl-end-locked='1'],",
      "[data-v14-btl-end-locked='1']{pointer-events:none!important;opacity:0.42!important;filter:grayscale(0.45)!important;cursor:not-allowed!important;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function stripDecor(s) {
    return String(s == null ? "" : s)
      .replace(/^[\s\u3000▼▽▶▷▸▹◆◇■□●○★☆⭐✨💡⚡⚔🛡️🎒🔮💫🌟🔄]+/, "")
      .replace(/[\s\u3000▼▽▶▷▸▹]+$/, "")
      .replace(/\s+/g, "")
      .trim();
  }

  function isSelfHidden(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.classList && (el.classList.contains("hidden") || el.classList.contains("closed"))) return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden") return true;
      if (el.style.opacity !== "" && el.style.opacity != null && parseFloat(el.style.opacity) <= 0.01) return true;
    }
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs) {
        var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
        if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function isTreeVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (isSelfHidden(cur)) return false;
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isBattleOverlayOpen() {
    var ov = document.getElementById("battle-overlay");
    if (!ov || !isTreeVisible(ov)) return false;
    if (ov.classList && (ov.classList.contains("open") || ov.classList.contains("active") || ov.classList.contains("show"))) {
      return true;
    }
    var txt = String(ov.textContent || "");
    return txt.trim().length > 0;
  }

  function isBattleEnded() {
    var ov = document.getElementById("battle-overlay");
    if (!ov || !isBattleOverlayOpen()) return false;
    var bApi = SL.Battle;
    if (bApi && typeof bApi.isCommandPhase === "function" && bApi.isCommandPhase()) {
      if (ov.classList) { ov.classList.remove("v14-btl-victory", "v14-btl-ended"); }
      return false;
    }
    var cmdGrid = document.getElementById("battle-cmd-grid");
    if (cmdGrid && isTreeVisible(cmdGrid) && cmdGrid.querySelector && cmdGrid.querySelector(".bcmd-btn")) {
      var enemyAlive = !(bApi && typeof bApi.getEnemyHp === "function" && bApi.getEnemyHp() <= 0);
      var settled = !!(bApi && typeof bApi.isSettled === "function" && bApi.isSettled());
      if (enemyAlive && !settled) {
        if (ov.classList) { ov.classList.remove("v14-btl-victory", "v14-btl-ended"); }
        return false;
      }
    }
    if (ov.classList && ov.classList.contains("v14-btl-victory")) return true;

    var logEl = document.getElementById("battle-log");
    var logTxt = logEl ? String(logEl.textContent || "") : "";
    if (logTxt && END_TEXT_RE.test(logTxt)) return true;

    var subEl = document.getElementById("battle-subpanel");
    var subTxt = (subEl && isTreeVisible(subEl)) ? String(subEl.textContent || "") : "";
    return !!(subTxt && END_TEXT_RE.test(subTxt));
  }

  function isPostBattleAllowedButton(btn) {
    if (!btn) return false;
    if (btn.closest && btn.closest("#battle-log,#v14-rel-ov,#v14-bh-ov")) return true;
    var clean = stripDecor(btn.textContent);
    if (!clean) return false;
    return ALLOW_POST_RE.test(clean);
  }

  function isBattleCommandButton(btn) {
    if (!btn || btn.nodeType !== 1) return false;
    var ov = document.getElementById("battle-overlay");
    if (!ov || (ov.contains && !ov.contains(btn))) return false;
    if (isPostBattleAllowedButton(btn)) return false;
    if (btn.closest && btn.closest("#battle-cmds,.battle-cmds,#battle-cmd-grid")) return true;
    var clean = stripDecor(btn.textContent);
    return CMD_BTN_RE.test(clean);
  }

  function lockButton(btn) {
    if (!btn) return;
    if (!btn.disabled) btn.disabled = true;
    if (btn.setAttribute) {
      if (btn.getAttribute("aria-disabled") !== "true") btn.setAttribute("aria-disabled", "true");
      if (btn.getAttribute("data-v14-btl-end-locked") !== "1") btn.setAttribute("data-v14-btl-end-locked", "1");
    }
  }

  function unlockButton(btn) {
    if (!btn) return;
    if (btn.getAttribute && btn.getAttribute("data-v14-btl-end-locked") === "1") {
      btn.disabled = false;
      btn.removeAttribute("aria-disabled");
      btn.removeAttribute("data-v14-btl-end-locked");
    }
  }

  function unlockAll() {
    var ov = document.getElementById("battle-overlay");
    if (ov && ov.classList && ov.classList.contains("v14-btl-ended")) {
      ov.classList.remove("v14-btl-ended");
    }
    var list = document.querySelectorAll ? document.querySelectorAll("[data-v14-btl-end-locked='1']") : [];
    for (var i = 0; i < list.length; i++) {
      unlockButton(list[i]);
    }
    locked = false;
  }

  function sync() {
    injectStyle();
    var ov = document.getElementById("battle-overlay");
    if (!ov || !isBattleEnded()) {
      if (locked || (ov && ov.classList && ov.classList.contains("v14-btl-ended")) ||
          (document.querySelector && document.querySelector("[data-v14-btl-end-locked='1']"))) {
        unlockAll();
      }
      return false;
    }

    locked = true;
    if (ov.classList && !ov.classList.contains("v14-btl-ended")) {
      ov.classList.add("v14-btl-ended");
    }
    var btns = ov.querySelectorAll ? ov.querySelectorAll("button") : [];
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (isBattleCommandButton(b)) {
        lockButton(b);
      } else {
        unlockButton(b);
      }
    }
    return true;
  }

  function schedSync() {
    if (syncTimer) return;
    syncTimer = setTimeout(function () {
      syncTimer = 0;
      sync();
    }, 20);
    if (syncTimer && syncTimer.unref) syncTimer.unref();
  }

  function guardInteraction(ev) {
    if (!isBattleEnded()) return;
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn) return;
    if (isBattleCommandButton(btn)) {
      lockButton(btn);
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
    }
  }

  function guardKeydown(ev) {
    if (!isBattleEnded()) return;
    var k = String((ev && ev.key) || "");
    if (k !== "Enter" && k !== " " && k !== "Spacebar") return;
    var active = document.activeElement;
    if (active && isBattleCommandButton(active)) {
      lockButton(active);
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
  }

  function init() {
    injectStyle();
    sync();
    if (document.addEventListener && !document._v14BtlEndLockBound) {
      document._v14BtlEndLockBound = true;
      document.addEventListener("pointerdown", guardInteraction, true);
      document.addEventListener("touchstart", guardInteraction, true);
      document.addEventListener("click", guardInteraction, true);
      document.addEventListener("keydown", guardKeydown, true);
    }
    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(schedSync);
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden", "disabled"]
      });
    }
  }

  SL.V14BattleEndLock = {
    _ver: 1,
    sync: sync,
    isBattleEnded: isBattleEnded,
    unlockAll: unlockAll
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_BTL_END_LOCK_END */

/* V14_ANYWHERE_NEXT_CLICK_START */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14AnywhereNextClick && SL.V14AnywhereNextClick._ver === 2) return;

  var NEXT_AE_RE = /(?:次へ|つぎへ|つづきをよむ|つづける|すすむ|進む|OK|とじる|閉じる)[^()（）]{0,10}\(\s*A\s*\/\s*Enter\s*\)/i;
  var NEXT_PLAIN_RE = /^(?:次へ|つぎへ)(?:すすむ|進む)$/;
  var VOICE_MODAL_SEL = "#v14-tts-voice-ov,#v14-human-tts-ov";
  var INTERACTIVE_SEL = "a[href],input,select,textarea,label,[contenteditable='true']";

  var dispatching = false;
  var lastFireAt = 0;
  var armed = null; // { btn, x, y, at, blocked }

  function normBtnText(s) {
    return String(s == null ? "" : s)
      .replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/^[\s\u3000▼▽▶▷▸▹◆◇■□●○★☆⭐✨💡⚡⚔🛡️🎒🔮💫🌟🔄→➡]+/, "")
      .replace(/[\s\u3000▼▽▶▷▸▹]+$/, "")
      .replace(/\s+/g, "")
      .trim();
  }

  function isSelfHidden(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.classList && (el.classList.contains("hidden") || el.classList.contains("closed"))) return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden") return true;
      if (el.style.opacity !== "" && el.style.opacity != null && parseFloat(el.style.opacity) <= 0.01) return true;
    }
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs) {
        var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
        if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function isTreeVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (isSelfHidden(cur)) return false;
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isElEnabled(el) {
    if (!el || el.disabled) return false;
    if (el.getAttribute) {
      if (el.getAttribute("aria-disabled") === "true") return false;
      if (el.getAttribute("data-v14-btl-end-locked") === "1") return false;
    }
    return true;
  }

  function isVoiceModalOpen() {
    var m = document.querySelector ? document.querySelector(VOICE_MODAL_SEL) : null;
    return !!(m && isTreeVisible(m));
  }

  function findNextButton() {
    if (!document.body || !document.querySelectorAll) return null;
    var btns = document.querySelectorAll("button,[role='button']");
    var hitAE = null;
    var hitPlain = null;
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!b || !isElEnabled(b) || !isTreeVisible(b)) continue;
      var t = normBtnText(b.textContent);
      if (!t || t.length > 40) continue;
      if (NEXT_AE_RE.test(t)) hitAE = b;
      else if (NEXT_PLAIN_RE.test(t)) hitPlain = b;
    }
    if (hitAE) return hitAE;
    if (hitPlain) return hitPlain;

    // ボタン以外のクリック可能ラベル（div/span/p/a）で「次へすすむ(A/Enter)」が出ている場合のフォールバック
    var cands = document.querySelectorAll("div,span,p,a");
    var hitLabel = null;
    for (var j = 0; j < cands.length; j++) {
      var el = cands[j];
      if (!el || !isElEnabled(el) || !isTreeVisible(el)) continue;
      if (el.querySelector && el.querySelector("button,[role='button']")) continue;
      var lt = normBtnText(el.textContent);
      if (!lt || lt.length > 32) continue;
      if (NEXT_AE_RE.test(lt)) hitLabel = el;
    }
    return hitLabel;
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) { void _; }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isOwnOrOtherInteractive(target, nextBtn) {
    if (!target) return false;
    var el = (target.nodeType === 1) ? target : target.parentElement;
    if (!el) return false;
    // 対象ボタン自身（または子要素）のクリックは本来のハンドラへ任せる（二重発火防止）
    if (nextBtn && isInside(el, nextBtn)) return true;

    // 他の有効なボタンやフォーム要素の操作は妨害しない（無効化ボタン上は画面クリック扱い）
    var btn = el.closest ? el.closest("button,[role='button']") : null;
    if (btn && isElEnabled(btn)) return true;

    if (el.closest && el.closest(INTERACTIVE_SEL)) return true;
    if (el.closest && el.closest(VOICE_MODAL_SEL)) return true;
    return false;
  }

  function hasTextSelection() {
    try {
      if (typeof window.getSelection === "function") {
        var sel = window.getSelection();
        if (sel && String(sel.toString() || "").trim().length > 0) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function onMouseDown(ev) {
    if (dispatching) return;
    if (!ev || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.altKey) {
      armed = { btn: null, x: 0, y: 0, at: Date.now(), blocked: true };
      return;
    }
    if (isVoiceModalOpen()) {
      armed = { btn: null, x: 0, y: 0, at: Date.now(), blocked: true };
      return;
    }
    var nextBtn = findNextButton();
    if (!nextBtn || isOwnOrOtherInteractive(ev.target, nextBtn)) {
      armed = { btn: null, x: 0, y: 0, at: Date.now(), blocked: true };
      return;
    }
    armed = {
      btn: nextBtn,
      x: Number(ev.clientX) || 0,
      y: Number(ev.clientY) || 0,
      at: Date.now(),
      blocked: false
    };
  }

  function onClick(ev) {
    if (dispatching || !ev) return;
    if (ev.isTrusted === false && !ev._v14Test) return;
    if (typeof ev.button === "number" && ev.button !== 0) return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (isVoiceModalOpen()) { armed = null; return; }

    var now = Date.now();
    var snap = armed;
    armed = null;

    var targetBtn = null;
    if (snap && (now - snap.at) <= 1500) {
      if (snap.blocked) return;
      var dx = (Number(ev.clientX) || 0) - snap.x;
      var dy = (Number(ev.clientY) || 0) - snap.y;
      if ((dx * dx + dy * dy) > 576 && hasTextSelection()) return;
      if (snap.btn && isElEnabled(snap.btn) && isTreeVisible(snap.btn)) {
        targetBtn = snap.btn;
      } else {
        targetBtn = findNextButton();
      }
    } else {
      targetBtn = findNextButton();
    }

    if (!targetBtn) return;
    if (isOwnOrOtherInteractive(ev.target, targetBtn)) return;
    if (now - lastFireAt < 80) return;

    lastFireAt = now;
    if (typeof ev.preventDefault === "function") ev.preventDefault();
    if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    if (typeof ev.stopPropagation === "function") ev.stopPropagation();

    if (SL.V14UnifiedTts && typeof SL.V14UnifiedTts.markQuizClosed === "function") {
      try { SL.V14UnifiedTts.markQuizClosed(2200); } catch (_) { void _; }
    }
    dispatching = true;
    try {
      if (typeof targetBtn.click === "function") {
        targetBtn.click();
      }
    } finally {
      dispatching = false;
    }
  }

  function init() {
    if (window.addEventListener && !window._v14AnywhereNextBound) {
      window._v14AnywhereNextBound = true;
      window.addEventListener("mousedown", onMouseDown, true);
      window.addEventListener("click", onClick, true);
    }
  }

  SL.V14AnywhereNextClick = {
    _ver: 2,
    findNextButton: findNextButton,
    isOwnOrOtherInteractive: isOwnOrOtherInteractive
  };

  init();
})();
/* V14_ANYWHERE_NEXT_CLICK_END */
/* V14_BTL_CMD_KEYNAV_START */
(function () {
  "use strict";
  var SL = window.SL = window.SL || {};
  if (SL.V14BattleCmdKeyNav && SL.V14BattleCmdKeyNav._ver >= 2) return;

  var ACTIVE_CLS = "v14-knav-active";
  var STYLE_ID = "v14-btl-cmd-keynav-style";
  var BLOCKING_IDS = [
    "sl-battle-quiz-modal",
    "battle-quiz-modal",
    "v14-tabdori-modal",
    "modal-overlay",
    "diff-overlay",
    "menu-overlay",
    "ending-overlay",
    "choice-box",
    "dialogue-box",
    "v16-giveup-confirm-overlay"
  ];

  var activeBtn = null;
  var syncTimer = null;
  var isMutating = false;
  var hoverGuardUntil = 0;
  var observers = [];
  var observedTargets = [];

  function ensureStyle() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#battle-cmd-grid .bcmd-btn.spark:not(." + ACTIVE_CLS + "):not(:hover) {",
      "  background: linear-gradient(180deg, #573316, #3b210d) !important;",
      "  border-color: rgba(251, 191, 36, 0.55) !important;",
      "  color: #fde68a !important;",
      "}",
      "#battle-cmd-grid .bcmd-btn." + ACTIVE_CLS + " {",
      "  background: linear-gradient(180deg, #2563eb, #1d4ed8) !important;",
      "  border-color: #fde047 !important;",
      "  color: #fef9c3 !important;",
      "  outline: 3px solid #ffe45e !important;",
      "  outline-offset: -2px !important;",
      "  box-shadow: 0 0 0 2px rgba(255,228,94,0.92), 0 0 14px rgba(56,189,248,0.65) !important;",
      "  filter: brightness(1.08);",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function isHidden(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.hidden) return true;
    if (typeof el.getAttribute === "function" && el.getAttribute("aria-hidden") === "true") return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden" || el.style.opacity === "0") return true;
    }
    try {
      if (typeof window.getComputedStyle === "function") {
        var cs = window.getComputedStyle(el);
        if (cs) {
          if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return true;
        }
      }
    } catch (_) { void _; }
    return false;
  }

  function isSubpanelBlocking() {
    var sub = document.getElementById("battle-subpanel");
    if (!sub || isHidden(sub)) return false;
    var cls = sub.classList;
    var hasShowCls = !!(cls && (cls.contains("show") || cls.contains("open") || cls.contains("active")));
    var hasChildren = !!(sub.children && sub.children.length > 0);
    var hasText = ((sub.textContent || "").trim().length > 0);
    return hasShowCls || hasChildren || hasText;
  }

  function isBattleCommandPhaseActive() {
    var ov = document.getElementById("battle-overlay");
    if (!ov || isHidden(ov)) return false;
    var grid = document.getElementById("battle-cmd-grid");
    if (!grid || isHidden(grid)) return false;
    if (isSubpanelBlocking()) return false;
    for (var i = 0; i < BLOCKING_IDS.length; i++) {
      var blk = document.getElementById(BLOCKING_IDS[i]);
      if (blk && !isHidden(blk)) return false;
    }
    return true;
  }

  function isButtonDisabled(btn) {
    if (!btn) return true;
    if (btn.disabled) return true;
    if (typeof btn.getAttribute === "function") {
      if (btn.getAttribute("disabled") !== null) return true;
      if (btn.getAttribute("aria-disabled") === "true") return true;
    }
    if (btn.classList && btn.classList.contains("disabled")) return true;
    return false;
  }

  function getAllGridButtons() {
    var grid = document.getElementById("battle-cmd-grid");
    if (!grid) return [];
    var list = grid.querySelectorAll(".bcmd-btn");
    if (!list || !list.length) list = grid.querySelectorAll("button");
    return Array.prototype.slice.call(list || []);
  }

  function getCommandButtons() {
    if (!isBattleCommandPhaseActive()) return [];
    var all = getAllGridButtons();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var b = all[i];
      if (!isHidden(b) && !isButtonDisabled(b)) out.push(b);
    }
    return out;
  }

  function drainObserverRecords() {
    for (var i = 0; i < observers.length; i++) {
      try {
        if (typeof observers[i].takeRecords === "function") observers[i].takeRecords();
      } catch (_) { void _; }
    }
  }

  function clearActive(exceptBtn) {
    isMutating = true;
    try {
      var all = getAllGridButtons();
      for (var i = 0; i < all.length; i++) {
        var b = all[i];
        if (b !== exceptBtn && b.classList && b.classList.contains(ACTIVE_CLS)) {
          b.classList.remove(ACTIVE_CLS);
        }
      }
      if (activeBtn && activeBtn !== exceptBtn && activeBtn.classList && activeBtn.classList.contains(ACTIVE_CLS)) {
        activeBtn.classList.remove(ACTIVE_CLS);
      }
      if (!exceptBtn) activeBtn = null;
    } finally {
      drainObserverRecords();
      isMutating = false;
    }
  }

  function setActive(btn, focusBtn) {
    if (!btn || isHidden(btn) || isButtonDisabled(btn)) {
      clearActive(null);
      return null;
    }
    isMutating = true;
    try {
      var all = getAllGridButtons();
      for (var i = 0; i < all.length; i++) {
        var b = all[i];
        if (b !== btn && b.classList && b.classList.contains(ACTIVE_CLS)) {
          b.classList.remove(ACTIVE_CLS);
        }
      }
      if (btn.classList && !btn.classList.contains(ACTIVE_CLS)) {
        btn.classList.add(ACTIVE_CLS);
      }
      activeBtn = btn;
    } finally {
      drainObserverRecords();
      isMutating = false;
    }
    if (focusBtn && typeof btn.focus === "function") {
      var _isQuizOpt = !!(btn && btn.matches && btn.matches("[data-hq],.choice-btn,.v14-td-c4btn,.v14-td-oxbtn,.sl-mp-quiz-choice"));
        if (!_isQuizOpt) { try { btn.focus({ preventScroll: true }); } catch (_) { try { btn.focus(); } catch (__) { void __; } } }
    }
    return activeBtn;
  }

  function pickPrimaryButton(btns) {
    if (!btns || !btns.length) return null;
    for (var i = 0; i < btns.length; i++) {
      if (btns[i] && btns[i].getAttribute && btns[i].getAttribute("data-act") === "attack") return btns[i];
    }
    return btns[0];
  }

  function resetToPrimary(focusBtn) {
    hoverGuardUntil = Date.now() + 160;
    try {
      var _qm = document.getElementById("sl-battle-quiz-modal");
      if (_qm && !_qm.classList.contains("hidden") && _qm.style.display !== "none") return null;
    } catch (_) { void _; }
    var all = getAllGridButtons();
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].classList) all[i].classList.remove("selected", "sl-hover", ACTIVE_CLS);
    }
    activeBtn = null;
    var btns = getCommandButtons();
    var target = pickPrimaryButton(btns);
    if (!target) return null;
    return setActive(target, focusBtn !== false);
  }

  function ensureInitialActive(focusBtn) {
      try {
        var _qm = document.getElementById("sl-battle-quiz-modal");
        if (_qm && !_qm.classList.contains("hidden") && _qm.style.display !== "none") return false;
      } catch (_) { void _; }
    var btns = getCommandButtons();
    if (!btns.length) {
      if (activeBtn) clearActive(null);
      return null;
    }
    if (activeBtn && btns.indexOf(activeBtn) >= 0) {
      if (activeBtn.classList && !activeBtn.classList.contains(ACTIVE_CLS)) {
        setActive(activeBtn, !!focusBtn);
      }
      return activeBtn;
    }
    return setActive(pickPrimaryButton(btns), !!focusBtn);
  }

  function buildGridLayout(allBtns, enabledBtns) {
    var rects = [];
    var hasRealLayout = false;
    var distinctPos = {};
    for (var i = 0; i < allBtns.length; i++) {
      var r = typeof allBtns[i].getBoundingClientRect === "function" ? allBtns[i].getBoundingClientRect() : null;
      rects.push(r);
      if (r && r.width > 0 && r.height > 0) {
        distinctPos[Math.round(r.left) + "," + Math.round(r.top)] = 1;
      }
    }
    if (Object.keys(distinctPos).length >= 2) hasRealLayout = true;

    var entries = [];
    if (hasRealLayout) {
      var rowBuckets = [];
      for (var j = 0; j < allBtns.length; j++) {
        var rj = rects[j];
        var top = rj ? rj.top : 0;
        var left = rj ? rj.left : j * 100;
        var foundRow = null;
        for (var k = 0; k < rowBuckets.length; k++) {
          if (Math.abs(rowBuckets[k].top - top) <= 14) {
            foundRow = rowBuckets[k];
            break;
          }
        }
        if (!foundRow) {
          foundRow = { top: top, items: [] };
          rowBuckets.push(foundRow);
        }
        foundRow.items.push({ btn: allBtns[j], left: left, enabled: enabledBtns.indexOf(allBtns[j]) >= 0 });
      }
      rowBuckets.sort(function (a, b) { return a.top - b.top; });
      for (var rIdx = 0; rIdx < rowBuckets.length; rIdx++) {
        rowBuckets[rIdx].items.sort(function (a, b) { return a.left - b.left; });
        for (var cIdx = 0; cIdx < rowBuckets[rIdx].items.length; cIdx++) {
          var it = rowBuckets[rIdx].items[cIdx];
          entries.push({ btn: it.btn, row: rIdx, col: cIdx, enabled: it.enabled });
        }
      }
    } else {
      var cols = allBtns.length <= 2 ? Math.max(1, allBtns.length) : 3;
      for (var n = 0; n < allBtns.length; n++) {
        entries.push({
          btn: allBtns[n],
          row: Math.floor(n / cols),
          col: n % cols,
          enabled: enabledBtns.indexOf(allBtns[n]) >= 0
        });
      }
    }
    return entries;
  }

  function normalizeDir(dir) {
    var d = String(dir || "").toLowerCase();
    if (d === "arrowleft" || d === "left") return "left";
    if (d === "arrowright" || d === "right") return "right";
    if (d === "arrowup" || d === "up") return "up";
    if (d === "arrowdown" || d === "down") return "down";
    return "";
  }

  function findNextButton(enabledBtns, cur, dir) {
    if (!enabledBtns.length) return null;
    var nd = normalizeDir(dir);
    if (!nd) return cur || enabledBtns[0];
    var allBtns = getAllGridButtons();
    var entries = buildGridLayout(allBtns, enabledBtns);
    var curEntry = null;
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].btn === cur) { curEntry = entries[i]; break; }
    }
    if (!curEntry) return enabledBtns[0];

    if (nd === "left" || nd === "right") {
      var rowEnabled = [];
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].row === curEntry.row && entries[j].enabled) rowEnabled.push(entries[j]);
      }
      rowEnabled.sort(function (a, b) { return a.col - b.col; });
      if (rowEnabled.length > 1) {
        var pos = -1;
        for (var k = 0; k < rowEnabled.length; k++) {
          if (rowEnabled[k].btn === cur) { pos = k; break; }
        }
        var step = nd === "right" ? 1 : -1;
        return rowEnabled[(pos + step + rowEnabled.length) % rowEnabled.length].btn;
      }
      var linIdx = enabledBtns.indexOf(cur);
      var lStep = nd === "right" ? 1 : -1;
      return enabledBtns[(linIdx + lStep + enabledBtns.length) % enabledBtns.length];
    }

    var rowSet = {};
    var validRows = [];
    for (var m = 0; m < entries.length; m++) {
      if (entries[m].enabled && !rowSet[entries[m].row]) {
        rowSet[entries[m].row] = 1;
        validRows.push(entries[m].row);
      }
    }
    validRows.sort(function (a, b) { return a - b; });
    if (validRows.length <= 1) return cur;
    var rPos = validRows.indexOf(curEntry.row);
    var rStep = nd === "down" ? 1 : -1;
    var targetRow = validRows[(rPos + rStep + validRows.length) % validRows.length];
    var best = null;
    var bestDist = Infinity;
    for (var p = 0; p < entries.length; p++) {
      var e = entries[p];
      if (e.row === targetRow && e.enabled) {
        var dist = Math.abs(e.col - curEntry.col);
        if (dist < bestDist) {
          bestDist = dist;
          best = e.btn;
        }
      }
    }
    return best || cur;
  }

  function isEditableFocused() {
    var ae = document.activeElement;
    if (!ae) return false;
    var tag = String(ae.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!ae.isContentEditable;
  }

  function onKeyDown(ev) {
    if (!ev || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (isEditableFocused()) return;
    if (!isBattleCommandPhaseActive()) return;

    var key = ev.key || "";
    var isDir = key === "ArrowLeft" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowDown";
    var isAct = key === "Enter" || key === " " || key === "Spacebar";
    if (!isDir && !isAct) return;

    var btns = getCommandButtons();
    if (!btns.length) return;

    ev.preventDefault();
    if (typeof ev.stopPropagation === "function") ev.stopPropagation();

    var cur = ensureInitialActive(false);
    if (!cur) return;

    if (isDir) {
      var next = findNextButton(btns, cur, key);
      if (next) setActive(next, true);
      return;
    }
    if (isAct && !isButtonDisabled(cur) && !isHidden(cur)) {
      if (typeof cur.click === "function") cur.click();
    }
  }

  function bindHoverSync() {
    document.addEventListener("pointerenter", function (ev) {
      /*V14_TOUCH_HOVER_GUARD*/if (ev && ev.pointerType === "touch") return;
      if (Date.now() < hoverGuardUntil) return;
      var t = ev && ev.target;
      if (!t || typeof t.closest !== "function") return;
      var btn = t.closest("#battle-cmd-grid .bcmd-btn");
      if (btn && isBattleCommandPhaseActive() && !isButtonDisabled(btn) && !isHidden(btn)) {
        setActive(btn, false);
      }
    }, true);
  }

  function scheduleSync(delayMs) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      syncTimer = null;
      if (isMutating) return;
      ensureInitialActive(false);
    }, typeof delayMs === "number" ? delayMs : 30);
  }

  function observeTarget(el, opts) {
    if (!el || typeof MutationObserver !== "function") return;
    var mo = new MutationObserver(function () {
      if (isMutating) return;
      scheduleSync(30);
    });
    mo.observe(el, opts);
    observers.push(mo);
    observedTargets.push({ target: el, options: opts });
  }

  function startObserver() {
    ensureStyle();
    var ov = document.getElementById("battle-overlay");
    var grid = document.getElementById("battle-cmd-grid");
    var sub = document.getElementById("battle-subpanel");
    if (ov) {
      observeTarget(ov, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    }
    if (grid) {
      observeTarget(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "disabled", "hidden"] });
    }
    if (sub) {
      observeTarget(sub, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
    }
    ensureInitialActive(false);
  }

  window.addEventListener("keydown", onKeyDown, true);
  bindHoverSync();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startObserver);
  } else {
    startObserver();
  }

  SL.V14BattleCmdKeyNav = {
    _ver: 3,
    resetToPrimary: resetToPrimary,
    pickPrimaryButton: pickPrimaryButton,
    sync: function () { return ensureInitialActive(false); },
    scheduleSync: scheduleSync,
    isActivePhase: isBattleCommandPhaseActive,
    getActiveButton: function () {
      if (activeBtn && !isHidden(activeBtn) && !isButtonDisabled(activeBtn)) return activeBtn;
      return null;
    },
    getCommandButtons: getCommandButtons,
    getObserverTargets: function () { return observedTargets.slice(); },
    move: function (dir) {
      var btns = getCommandButtons();
      var cur = ensureInitialActive(false);
      if (!cur) return null;
      var next = findNextButton(btns, cur, dir);
      if (next) setActive(next, true);
      return next;
    },
    activate: function () {
      var cur = ensureInitialActive(false);
      if (!cur || isButtonDisabled(cur) || isHidden(cur)) return false;
      if (typeof cur.click === "function") cur.click();
      return true;
    }
  };
})();
/* V14_BTL_CMD_KEYNAV_END */
