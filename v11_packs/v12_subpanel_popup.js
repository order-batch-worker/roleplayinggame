(function () {
  window.SL = window.SL || {};
  if (window.SL._v12SubpanelPopupLoaded) return;
  window.SL._v12SubpanelPopupLoaded = true;

  var config = {
    enabled: true,
    hiramekiOnly: false,
    escToBack: true,
    inlineAdvance: true,
    gateRecruitPopup: true
  };

  var isSyncing = false;
  var wasOpen = false;
  var openedWithClass = false;
  var inlineMode = "";          // "" | "advance" | "recruit-wait"
  var inlineLastKey = "";
  var inlineShownAt = 0;
  var recruitActive = false;
  var recruitSig = "";
  var recruitUnlocked = false;

  var subObserver = null;
  var ovObserver = null;
  var bodyObserver = null;
  var logObserver = null;
  var observedLogEl = null;
  var paddedFrameEl = null;
  var rafId = 0;

  function injectStyle() {
    if (document.getElementById("v13-subpanel-popup-style")) return;
    var st = document.createElement("style");
    st.id = "v13-subpanel-popup-style";
    st.textContent = [
      "@keyframes v13SubBgIn{0%{opacity:0;}100%{opacity:1;}}",
      "@keyframes v13SubPopIn{0%{opacity:0;transform:translate(-50%,calc(-50% + 12px)) scale(0.93);}100%{opacity:1;transform:translate(-50%,-50%) scale(1);}}",
      "@keyframes v13AdvBlink{0%,52%{opacity:1;transform:translateY(0);}53%,100%{opacity:0.35;transform:translateY(1px);}}",

      "#battle-overlay.v13-has-subpopup:not(.shake-hit){transform:none!important;}",
      "#battle-overlay.v13-has-subpopup .battle-bottom{position:relative!important;z-index:500!important;}",

      "#battle-subpanel.v13-subpanel-docked-hidden{display:none!important;visibility:hidden!important;pointer-events:none!important;}",

      "#v13-inline-advance-btn{position:fixed!important;z-index:9210!important;display:none;align-items:center;gap:5px;min-height:30px;padding:4px 12px;margin:0;border-radius:8px;border:1.5px solid rgba(250,204,21,0.72);background:linear-gradient(180deg,rgba(30,41,59,0.94),rgba(15,23,42,0.97));color:#fde047;font-size:clamp(12px,1.5vw,14.5px);font-weight:800;line-height:1.25;letter-spacing:0.02em;white-space:nowrap;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.45),0 0 10px rgba(250,204,21,0.18);touch-action:manipulation;box-sizing:border-box;transition:filter 0.12s ease,transform 0.1s ease;}",
      "#v13-inline-advance-btn.open{display:inline-flex!important;}",
      "#v13-inline-advance-btn .v13-inline-adv-arrow{display:inline-block;font-size:0.9em;animation:v13AdvBlink 1.05s infinite;}",
      "@media (hover:hover){#v13-inline-advance-btn:hover{filter:brightness(1.16);border-color:#fde047;box-shadow:0 0 0 2px rgba(250,204,21,0.35),0 4px 14px rgba(0,0,0,0.55);}}",
      "#v13-inline-advance-btn:active{transform:scale(0.97);}",
      "@media (max-width:600px){#v13-inline-advance-btn{min-height:28px;padding:3px 9px;font-size:11.5px;}}",

      "#v13-subpanel-backdrop{position:fixed!important;inset:0!important;z-index:9190!important;background:rgba(2,6,23,0.76)!important;backdrop-filter:blur(4px)!important;-webkit-backdrop-filter:blur(4px)!important;display:none!important;pointer-events:none!important;}",
      "#v13-subpanel-backdrop.open{display:block!important;pointer-events:auto!important;animation:v13SubBgIn 0.16s ease-out both!important;}",

      "html #battle-overlay #battle-subpanel.v13-popup-open,#battle-subpanel.v13-popup-open{position:fixed!important;top:50%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%)!important;z-index:9200!important;width:min(95vw,980px)!important;max-width:980px!important;min-height:0!important;max-height:min(90dvh,90vh)!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important;margin:0!important;padding:18px 20px 16px!important;box-sizing:border-box!important;border-radius:18px!important;border:2.5px solid #38bdf8!important;background:linear-gradient(180deg,rgba(15,23,42,0.985),rgba(6,10,22,0.99))!important;box-shadow:0 0 28px rgba(56,189,248,0.28),0 22px 60px rgba(0,0,0,0.85)!important;display:flex!important;flex-direction:column!important;gap:8px!important;font-size:15px!important;line-height:1.4!important;}",
      "html #battle-overlay #battle-subpanel.v13-popup-open.v19-spell-popup,#battle-subpanel.v13-popup-open.v19-spell-popup{width:min(96vw,1160px)!important;max-width:1160px!important;max-height:min(93dvh,93vh)!important;padding:14px 18px 14px!important;gap:8px!important;}",
      "#battle-subpanel.v13-popup-open .v19-spell-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;width:100%!important;align-items:stretch!important;}",
      "#battle-subpanel.v13-popup-open.v19-spell-popup .v19-spell-grid button{min-height:42px!important;padding:8px 12px!important;font-size:clamp(12.5px,1.35vw,14.5px)!important;line-height:1.34!important;border-radius:10px!important;}",
      "@media (max-width:720px){#battle-subpanel.v13-popup-open .v19-spell-grid{grid-template-columns:1fr!important;gap:6px!important;}}",
      "#battle-subpanel.v13-popup-open.v13-pop-selfgrid{display:grid!important;gap:10px!important;}",
      "#battle-subpanel.v13-popup-open.is-hirameki{border:3px solid #facc15!important;box-shadow:0 0 34px rgba(250,204,21,0.34),0 0 0 1px rgba(254,240,138,0.26) inset,0 22px 60px rgba(0,0,0,0.88)!important;}",
      "#battle-subpanel.v13-popup-open.v13-popup-anim{animation:v13SubPopIn 0.18s cubic-bezier(0.2,0.85,0.3,1) both!important;}",

      "#battle-subpanel.v13-popup-open > div{gap:10px!important;}",

      "#battle-subpanel.v13-popup-open .v13-pop-head{font-size:clamp(16.5px,2.3vw,21px)!important;font-weight:900!important;line-height:1.45!important;letter-spacing:0.02em!important;margin:0!important;padding:0!important;}",
      "#battle-subpanel.v13-popup-open.is-hirameki .v13-pop-head{text-shadow:0 1px 8px rgba(250,204,21,0.25)!important;}",
      "#battle-subpanel.v13-popup-open .v13-pop-subhead{font-size:clamp(14px,1.9vw,17px)!important;font-weight:800!important;line-height:1.4!important;margin:0!important;padding:0!important;}",
      "#battle-subpanel.v13-popup-open .v13-pop-head-end{padding-bottom:10px!important;margin-bottom:4px!important;border-bottom:1.5px solid rgba(56,189,248,0.35)!important;}",
      "#battle-subpanel.v13-popup-open.is-hirameki .v13-pop-head-end{border-bottom-color:rgba(250,204,21,0.45)!important;}",
      "#battle-subpanel.v13-popup-open .v13-pop-head *{font-size:inherit!important;line-height:inherit!important;}",

      "#battle-subpanel.v13-popup-open button{flex:0 0 auto!important;flex-shrink:0!important;height:auto!important;min-height:48px!important;max-width:100%!important;padding:12px 16px!important;font-size:clamp(14px,1.85vw,16.5px)!important;font-weight:800!important;line-height:1.45!important;border-radius:12px!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important;overflow:visible!important;text-align:left!important;box-sizing:border-box!important;cursor:pointer!important;transition:transform 0.12s ease,box-shadow 0.14s ease,filter 0.14s ease!important;touch-action:manipulation!important;}",
      "#battle-subpanel.v13-popup-open button.v13-pop-btn-dark{background:linear-gradient(180deg,rgba(30,41,59,0.96),rgba(15,23,42,0.98))!important;border-top:1.5px solid rgba(148,163,184,0.62)!important;border-right:1.5px solid rgba(148,163,184,0.62)!important;border-bottom:1.5px solid rgba(148,163,184,0.62)!important;box-shadow:0 4px 14px rgba(0,0,0,0.38)!important;}",
      "#battle-subpanel.v13-popup-open button.v13-pop-btn-accent{border-left:5px solid #38bdf8!important;}",
      "#battle-subpanel.v13-popup-open.is-hirameki button.v13-pop-btn-accent{border-left:5px solid #facc15!important;}",
      "#battle-subpanel.v13-popup-open button span,#battle-subpanel.v13-popup-open button strong,#battle-subpanel.v13-popup-open button b{font-size:clamp(14px,1.9vw,17.5px)!important;line-height:1.35!important;}",
      "#battle-subpanel.v13-popup-open button small,#battle-subpanel.v13-popup-open button .sub,#battle-subpanel.v13-popup-open button .desc{font-size:clamp(12px,1.5vw,14px)!important;opacity:0.92!important;}",
      "#battle-subpanel.v13-popup-open button .badge{font-size:clamp(11.5px,1.4vw,13.5px)!important;padding:2px 8px!important;}",
      "#battle-subpanel.v13-popup-open button:disabled{opacity:0.46!important;cursor:not-allowed!important;filter:grayscale(0.25)!important;}",

      "@media (hover:hover){",
      "  #battle-subpanel.v13-popup-open button:not(:disabled):hover{transform:translateY(-1px)!important;filter:brightness(1.12)!important;box-shadow:0 0 0 2px rgba(56,189,248,0.85),0 8px 22px rgba(0,0,0,0.48)!important;}",
      "  #battle-subpanel.v13-popup-open.is-hirameki button:not(:disabled):not(.v13-pop-back):hover{box-shadow:0 0 0 2.5px rgba(250,204,21,0.92),0 8px 24px rgba(0,0,0,0.52)!important;}",
      "}",
      "#battle-subpanel.v13-popup-open button:not(:disabled):active{transform:scale(0.985)!important;}",

      "#battle-subpanel.v13-popup-open button.v13-pop-back{flex:0 0 auto!important;height:auto!important;min-height:44px!important;text-align:center!important;padding:10px 16px!important;font-size:clamp(13.5px,1.7vw,15.5px)!important;font-weight:700!important;background:rgba(15,23,42,0.9)!important;border:1.5px solid rgba(148,163,184,0.45)!important;color:#cbd5e1!important;margin-top:4px!important;box-shadow:none!important;}",
      "#battle-subpanel.v13-popup-open button.v13-pop-back span{font-size:inherit!important;}",

      "#battle-subpanel.v13-popup-open .v13-pop-note{font-size:clamp(12.5px,1.6vw,14px)!important;line-height:1.5!important;color:#cbd5e1!important;background:rgba(30,41,59,0.58)!important;border:1px solid rgba(148,163,184,0.3)!important;border-radius:10px!important;padding:9px 13px!important;margin:2px 0!important;}",

      "@media (max-width:600px),(max-height:580px){",
      "  html #battle-overlay #battle-subpanel.v13-popup-open,#battle-subpanel.v13-popup-open{width:96vw!important;max-height:92dvh!important;padding:12px 12px 12px!important;border-radius:14px!important;gap:7px!important;}",
      "  #battle-subpanel.v13-popup-open .v13-pop-head{font-size:16px!important;}",
      "  #battle-subpanel.v13-popup-open .v13-pop-subhead{font-size:13.5px!important;}",
      "  #battle-subpanel.v13-popup-open button{flex:0 0 auto!important;height:auto!important;min-height:44px!important;padding:10px 12px!important;font-size:13.5px!important;line-height:1.42!important;}",
      "  #battle-subpanel.v13-popup-open button span,#battle-subpanel.v13-popup-open button strong,#battle-subpanel.v13-popup-open button b{font-size:14px!important;}",
      "  #battle-subpanel.v13-popup-open button.v13-pop-back{min-height:40px!important;padding:8px 12px!important;font-size:13.5px!important;}",
      "  #battle-subpanel.v13-popup-open .v13-pop-note{font-size:12px!important;padding:7px 10px!important;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureBackdrop(subPanel) {
    if (!subPanel || !subPanel.parentNode) return null;
    var bd = document.getElementById("v13-subpanel-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "v13-subpanel-backdrop";
      bd.setAttribute("aria-hidden", "true");
    }
    if (bd.parentNode !== subPanel.parentNode || bd.nextSibling !== subPanel) {
      subPanel.parentNode.insertBefore(bd, subPanel);
    }
    return bd;
  }

  function ensureInlineBtn() {
    var btn = document.getElementById("v13-inline-advance-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "v13-inline-advance-btn";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        triggerInlineAction();
      });
      document.body.appendChild(btn);
    }
    return btn;
  }

  function restoreFramePadding() {
    if (!paddedFrameEl) return;
    if (paddedFrameEl.dataset && paddedFrameEl.dataset.v13OrigPb !== undefined) {
      paddedFrameEl.style.paddingBottom = paddedFrameEl.dataset.v13OrigPb;
      delete paddedFrameEl.dataset.v13OrigPb;
      delete paddedFrameEl.dataset.v13BasePb;
    }
    paddedFrameEl = null;
  }

  function hideInlineBtn() {
    var btn = document.getElementById("v13-inline-advance-btn");
    if (btn) {
      btn.classList.remove("open");
      btn.style.visibility = "";
    }
    restoreFramePadding();
    inlineMode = "";
    inlineLastKey = "";
  }

  function setInlineBtnLabel(btn, textWithoutArrow) {
    var clean = String(textWithoutArrow || "").replace(/^[▼▽▸▶]\s*/, "").trim();
    if (btn.dataset.v13Label === clean) return;
    btn.dataset.v13Label = clean;
    while (btn.firstChild) btn.removeChild(btn.firstChild);
    var ar = document.createElement("span");
    ar.className = "v13-inline-adv-arrow";
    ar.setAttribute("aria-hidden", "true");
    ar.textContent = "▼";
    var lb = document.createElement("span");
    lb.textContent = clean;
    btn.appendChild(ar);
    btn.appendChild(lb);
  }

  function formatAdvanceLabel(rawText) {
    var t = String(rawText || "").replace(/\s+/g, " ").trim();
    t = t.replace(/^[▼▽▸▶]\s*/, "");
    if (!/A\s*\/\s*Enter/i.test(t)) {
      t = t + "（A/Enter）";
    }
    return t;
  }

  function detectAdvanceButton(subPanel) {
    if (!subPanel) return null;
    var btns = subPanel.querySelectorAll("button");
    if (btns.length !== 1) return null;
    var btn = btns[0];
    var bt = (btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!/(つづきをよむ|つぎへすすむ)/.test(bt)) return null;
    var allTxt = (subPanel.textContent || "").replace(/\s+/g, " ").trim();
    if (allTxt.length > bt.length + 14) return null;
    return btn;
  }

  function isRecruitPrompt(subPanel) {
    if (!subPanel) return false;
    var txt = (subPanel.textContent || "").replace(/\s+/g, " ").trim();
    if (!/なかまにしますか/.test(txt)) return false;
    return subPanel.querySelectorAll("button").length >= 2;
  }

  function findBattleLogEl() {
    var ov = document.getElementById("battle-overlay");
    var root = ov || document;
    var direct = root.querySelector(
      "#battle-log, #btl-log, #battle-msg, #battle-message, #battle-text, .battle-log, .battle-msg, .battle-message"
    );
    if (direct && !direct.closest("#battle-subpanel")) {
      var dr = direct.getBoundingClientRect();
      if (dr.width > 80 && dr.height > 20) return direct;
    }
    var cands = root.querySelectorAll("div, p, pre");
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el.id === "battle-subpanel" || el.id === "v13-subpanel-backdrop") continue;
      if (el.closest("#battle-subpanel")) continue;
      if (el.querySelector("#battle-subpanel, button, canvas")) continue;
      var txt = (el.textContent || "").trim();
      if (!txt) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 180 || r.height < 36 || r.height > window.innerHeight * 0.55) continue;
      var cs = window.getComputedStyle(el);
      var hasBorder = (parseFloat(cs.borderTopWidth) || 0) >= 1 && (parseFloat(cs.borderBottomWidth) || 0) >= 1;
      var score = r.width + (hasBorder ? 400 : 0) + (r.top > window.innerHeight * 0.35 ? 150 : 0);
      if (/(やっつけた|けいけんち|てにいれた|おとしていった|おきあがり|なかま|レベル|どうする|ダメージ|勝利)/.test(txt)) {
        score += 500;
      }
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  function getFrameEl(logEl) {
    if (!logEl) return null;
    var cs = window.getComputedStyle(logEl);
    var bw = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    if (bw >= 1.5) return logEl;
    var p = logEl.parentElement;
    if (p && p.id !== "battle-overlay" && !p.querySelector("#battle-subpanel")) {
      var pcs = window.getComputedStyle(p);
      var pbw = (parseFloat(pcs.borderTopWidth) || 0) + (parseFloat(pcs.borderBottomWidth) || 0);
      var pr = p.getBoundingClientRect();
      var lr = logEl.getBoundingClientRect();
      if (pbw >= 1.5 && pr.height <= Math.max(lr.height * 2.4, 280)) return p;
    }
    return logEl;
  }

  function getLastTextEndRect(el) {
    if (!el || !document.createTreeWalker || !document.createRange) return null;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    var lastNode = null;
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.replace(/\s+/g, "").length > 0) {
        lastNode = node;
      }
    }
    if (!lastNode) return null;
    var val = lastNode.nodeValue;
    var endIdx = val.length;
    while (endIdx > 0 && /\s/.test(val.charAt(endIdx - 1))) {
      endIdx--;
    }
    if (endIdx <= 0) return null;
    var range = document.createRange();
    range.setStart(lastNode, Math.max(0, endIdx - 1));
    range.setEnd(lastNode, endIdx);
    var rects = range.getClientRects();
    if (rects && rects.length > 0) {
      return rects[rects.length - 1];
    }
    var br = range.getBoundingClientRect();
    return (br && (br.width > 0 || br.height > 0)) ? br : null;
  }

  function watchLogEl(logEl) {
    if (typeof MutationObserver !== "function") return;
    if (observedLogEl === logEl) return;
    if (logObserver) {
      logObserver.disconnect();
      logObserver = null;
    }
    observedLogEl = logEl || null;
    if (!logEl) return;
    logObserver = new MutationObserver(function () {
      if (inlineMode) scheduleReposition();
    });
    logObserver.observe(logEl, { childList: true, subtree: true, characterData: true });
  }

  function positionInlineBtn() {
    if (!inlineMode) return;
    var btn = document.getElementById("v13-inline-advance-btn");
    if (!btn || !btn.classList.contains("open")) return;

    var logEl = findBattleLogEl();
    watchLogEl(logEl);

    btn.style.transform = "none";
    btn.style.right = "auto";
    btn.style.bottom = "auto";

    var bw = btn.offsetWidth;
    var bh = btn.offsetHeight;
    if (!bw || !bh) return;

    if (!logEl) {
      restoreFramePadding();
      btn.style.left = Math.max(8, Math.round((window.innerWidth - bw) / 2)) + "px";
      btn.style.top = Math.max(8, Math.round(window.innerHeight - bh - 18)) + "px";
      btn.style.visibility = "visible";
      return;
    }

    var frameEl = getFrameEl(logEl);
    var frameRect = frameEl.getBoundingClientRect();
    var lastRect = getLastTextEndRect(logEl);
    var padRight = 14;
    var gapX = 14;
    var left, top;

    if (lastRect && (lastRect.right + gapX + bw <= frameRect.right - padRight)) {
      if (paddedFrameEl === frameEl) {
        restoreFramePadding();
        frameRect = frameEl.getBoundingClientRect();
        lastRect = getLastTextEndRect(logEl) || lastRect;
      }
      left = Math.round(lastRect.right + gapX);
      top = Math.round(lastRect.top + (lastRect.height - bh) / 2);
      var minTop = Math.round(frameRect.top + 6);
      var maxTop = Math.round(frameRect.bottom - bh - 6);
      if (top < minTop) top = minTop;
      if (top > maxTop) top = maxTop;
    } else if (lastRect) {
      var curExtra = 0;
      if (paddedFrameEl === frameEl && frameEl.dataset.v13BasePb !== undefined) {
        curExtra = Math.max(0, (parseFloat(frameEl.style.paddingBottom) || 0) - (parseFloat(frameEl.dataset.v13BasePb) || 0));
      }
      var naturalBottom = frameRect.bottom - curExtra;
      if (naturalBottom - lastRect.bottom >= bh + 12) {
        if (paddedFrameEl === frameEl) {
          restoreFramePadding();
          frameRect = frameEl.getBoundingClientRect();
          lastRect = getLastTextEndRect(logEl) || lastRect;
        }
        left = Math.round(frameRect.right - bw - padRight);
        top = Math.round(Math.min(frameRect.bottom - bh - 8, lastRect.bottom + 6));
      } else {
        if (paddedFrameEl && paddedFrameEl !== frameEl) restoreFramePadding();
        if (frameEl.dataset.v13OrigPb === undefined) {
          frameEl.dataset.v13OrigPb = frameEl.style.paddingBottom || "";
          frameEl.dataset.v13BasePb = String(parseFloat(window.getComputedStyle(frameEl).paddingBottom) || 0);
        }
        var basePb = parseFloat(frameEl.dataset.v13BasePb) || 0;
        frameEl.style.paddingBottom = Math.ceil(basePb + bh + 14) + "px";
        paddedFrameEl = frameEl;
        frameRect = frameEl.getBoundingClientRect();
        left = Math.round(frameRect.right - bw - padRight);
        top = Math.round(frameRect.bottom - bh - 8);
      }
    } else {
      restoreFramePadding();
      left = Math.round(frameRect.right - bw - padRight);
      top = Math.round(frameRect.bottom - bh - 8);
    }

    var minLeft = Math.max(6, Math.round(frameRect.left + 8));
    var maxLeft = Math.min(window.innerWidth - bw - 6, Math.round(frameRect.right - bw - 8));
    if (left < minLeft) left = minLeft;
    if (left > maxLeft) left = Math.max(6, maxLeft);
    if (top > window.innerHeight - bh - 6) top = window.innerHeight - bh - 6;
    if (top < 6) top = 6;

    btn.style.left = left + "px";
    btn.style.top = top + "px";
    btn.style.visibility = "visible";
  }

  function scheduleReposition() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(function () {
      rafId = 0;
      positionInlineBtn();
    });
  }

  function showInlineBtn(mode, labelText, keyId) {
    var btn = ensureInlineBtn();
    var isNew = (inlineMode !== mode || inlineLastKey !== keyId);
    inlineMode = mode;
    inlineLastKey = keyId;
    if (isNew) {
      inlineShownAt = Date.now();
      btn.style.visibility = "hidden";
    }
    setInlineBtnLabel(btn, labelText);
    btn.classList.add("open");
    positionInlineBtn();
    if (isNew) {
      scheduleReposition();
      setTimeout(positionInlineBtn, 50);
      setTimeout(positionInlineBtn, 160);
    }
  }

  function triggerInlineAction() {
    if (!inlineMode) return;
    if (inlineMode === "recruit-wait") {
      recruitUnlocked = true;
      hideInlineBtn();
      sync();
      return;
    }
    if (inlineMode === "advance") {
      var sp = document.getElementById("battle-subpanel");
      var orig = detectAdvanceButton(sp);
      if (orig && !orig.disabled) {
        orig.click();
        setTimeout(sync, 0);
        setTimeout(sync, 60);
      }
    }
  }

  function hasActiveQuizModal(subPanel) {
    var hq = document.querySelector("[data-hq]");
    if (hq && (!subPanel || !subPanel.contains(hq))) return true;
    var mpQ = document.querySelector("#sl-mp-quiz-backdrop.open");
    return !!mpQ;
  }

  function hasOtherModalOpen() {
    return !!document.querySelector("#sl-quicksave-modal, #sl-wagon-modal, #sl-zoom-modal");
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!el.isContentEditable;
  }

  function isBackButton(btn) {
    var t = (btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!t) return false;
    return /^([←◀↩×✕]\s*)?(もどる|戻る|キャンセル|やめる|閉じる|とじる)$/.test(t) ||
      /にもどる|へもどる|に戻る|へ戻る|コマンドへ|もどる$/.test(t);
  }

  function isDarkOrNeutralBg(btn) {
    var cs = window.getComputedStyle(btn);
    var bg = cs.backgroundColor || "";
    var m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return true;
    var r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
    var a = (m[4] === undefined) ? 1 : Number(m[4]);
    if (a < 0.25) return true;
    var mx = Math.max(r, g, b);
    var mn = Math.min(r, g, b);
    return (mx < 72 && (mx - mn) < 38);
  }

  function decorateChildren(subPanel) {
    var kids = subPanel.children;
    var headerEls = [];
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (!el || el.nodeType !== 1) continue;
      if (el.tagName === "BUTTON" || el.querySelector("button")) break;
      var txt = (el.textContent || "").trim();
      if (!txt || txt.indexOf("※") === 0) break;
      headerEls.push(el);
    }
    for (var h = 0; h < headerEls.length; h++) {
      headerEls[h].classList.add(h === 0 ? "v13-pop-head" : "v13-pop-subhead");
      if (h === headerEls.length - 1) headerEls[h].classList.add("v13-pop-head-end");
    }

    var allDivs = subPanel.querySelectorAll("div, p, small");
    for (var d = 0; d < allDivs.length; d++) {
      var de = allDivs[d];
      if (de.tagName === "BUTTON" || de.closest("button") || de.querySelector("button")) continue;
      if (de.children.length > 0 && de.querySelector("div, p")) continue;
      var dt = (de.textContent || "").trim();
      if (dt.indexOf("※") === 0) de.classList.add("v13-pop-note");
    }

    var btns = subPanel.querySelectorAll("button");
    for (var j = 0; j < btns.length; j++) {
      var btn = btns[j];
      if (btn.classList.contains("v13-pop-styled")) continue;
      if (isBackButton(btn)) {
        btn.classList.add("v13-pop-back", "v13-pop-styled");
        continue;
      }
      var inlineBgImg = (btn.style && btn.style.backgroundImage) || "";
      var inlineBg = (btn.style && btn.style.background) || "";
      var hasGradient = /gradient/i.test(inlineBgImg) || /gradient/i.test(inlineBg);
      if (!hasGradient && isDarkOrNeutralBg(btn)) {
        btn.classList.add("v13-pop-btn-dark");
        var blw = parseFloat(window.getComputedStyle(btn).borderLeftWidth) || 0;
        if (blw < 2.5) btn.classList.add("v13-pop-btn-accent");
      }
      btn.classList.add("v13-pop-styled");
    }
  }

  function flushObservers() {
    if (subObserver) subObserver.takeRecords();
    if (ovObserver) ovObserver.takeRecords();
    if (bodyObserver) bodyObserver.takeRecords();
  }

  function closePopupVisuals(subPanel, bd, ov) {
    if (wasOpen || subPanel.classList.contains("v13-popup-open")) {
      subPanel.classList.remove("v13-popup-open", "is-hirameki", "v13-pop-selfgrid", "v13-popup-anim", "v19-spell-popup");
    }
    if (bd) bd.classList.remove("open");
    if (ov) ov.classList.remove("v13-has-subpopup");
    wasOpen = false;
  }

  function sync() {
    if (isSyncing) return;
    var subPanel = document.getElementById("battle-subpanel");
    if (!subPanel) return;

    isSyncing = true;
    try {
      injectStyle();
      var bd = ensureBackdrop(subPanel);
      var ov = document.getElementById("battle-overlay");
      var inBattle = !ov || ov.classList.contains("open");

      if (subPanel.classList.contains("v13-subpanel-docked-hidden")) {
        subPanel.classList.remove("v13-subpanel-docked-hidden");
      }

      var text = (subPanel.textContent || "").trim();
      var hasContent = text.length > 0 && subPanel.children.length > 0;
      var isHiddenInline = subPanel.hidden || subPanel.style.display === "none";
      var isHirameki = /ひらめき/.test(text);
      var quizOpen = hasActiveQuizModal(subPanel);

      var isVisibleInFlow = false;
      var selfGrid = false;
      if (config.enabled && inBattle && hasContent && !isHiddenInline && !quizOpen) {
        if (wasOpen) {
          isVisibleInFlow = !openedWithClass || subPanel.classList.contains("open");
          selfGrid = subPanel.classList.contains("v13-pop-selfgrid");
        } else {
          var rawDisp = window.getComputedStyle(subPanel).display;
          if (rawDisp !== "none") {
            isVisibleInFlow = true;
            openedWithClass = subPanel.classList.contains("open");
            selfGrid = (rawDisp === "grid");
          }
        }
      }

      var advBtn = isVisibleInFlow ? detectAdvanceButton(subPanel) : null;
      var isRecruit = isVisibleInFlow && !advBtn && isRecruitPrompt(subPanel);

      if (!isRecruit) {
        recruitActive = false;
        recruitSig = "";
        recruitUnlocked = false;
      } else {
        var sig = text.replace(/\s+/g, " ");
        if (!recruitActive || recruitSig !== sig) {
          recruitActive = true;
          recruitSig = sig;
          recruitUnlocked = !config.gateRecruitPopup;
        }
      }

      // 1. 「つづきをよむ」「つぎへすすむ」はメッセージ枠内にインライン表示
      if (isVisibleInFlow && config.inlineAdvance && advBtn) {
        closePopupVisuals(subPanel, bd, ov);
        subPanel.classList.add("v13-subpanel-docked-hidden");
        var advRaw = (advBtn.textContent || "").replace(/\s+/g, " ").trim();
        showInlineBtn("advance", formatAdvanceLabel(advRaw), "adv:" + advRaw);
        flushObservers();
        return;
      }

      // 2. 仲間勧誘ポップアップは「つぎへすすむ（A/Enter）」を押すまで待機
      if (isVisibleInFlow && isRecruit && !recruitUnlocked) {
        closePopupVisuals(subPanel, bd, ov);
        subPanel.classList.add("v13-subpanel-docked-hidden");
        showInlineBtn("recruit-wait", "つぎへすすむ（A/Enter）", "rec:" + recruitSig);
        flushObservers();
        return;
      }

      // 3. 通常のポップアップ表示（ひらめき・呪文・道具・解禁後の仲間勧誘など）
      hideInlineBtn();

      var shouldOpen = isVisibleInFlow && (!config.hiramekiOnly || isHirameki);
      if (shouldOpen) {
        decorateChildren(subPanel);
        subPanel.classList.add("v13-popup-open");
        subPanel.classList.toggle("v19-spell-popup", !!subPanel.querySelector(".v19-spell-grid"));
        subPanel.classList.toggle("is-hirameki", isHirameki);
        subPanel.classList.toggle("v13-pop-selfgrid", selfGrid);
        if (!wasOpen) {
          subPanel.classList.add("v13-popup-anim");
          subPanel.scrollTop = 0;
        }
        if (bd) bd.classList.add("open");
        if (ov) ov.classList.add("v13-has-subpopup");
        wasOpen = true;
      } else {
        closePopupVisuals(subPanel, bd, ov);
        openedWithClass = false;
      }
      flushObservers();
    } finally {
      isSyncing = false;
    }
  }

  function init() {
    var subPanel = document.getElementById("battle-subpanel");
    if (!subPanel) return;
    injectStyle();
    ensureBackdrop(subPanel);

    if (typeof MutationObserver === "function") {
      subObserver = new MutationObserver(sync);
      subObserver.observe(subPanel, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "style", "hidden"]
      });

      var ov = document.getElementById("battle-overlay");
      if (ov) {
        ovObserver = new MutationObserver(sync);
        ovObserver.observe(ov, { attributes: true, attributeFilter: ["class", "style"] });
      }

      bodyObserver = new MutationObserver(function () {
        if (wasOpen || inlineMode) sync();
      });
      bodyObserver.observe(document.body, { childList: true });
    }

    subPanel.addEventListener("click", function () {
      setTimeout(sync, 0);
      setTimeout(sync, 60);
    }, true);

    // インライン表示中の A / Enter / Space / Z キー処理（誤連打・裏ボタン発火防止）
    document.addEventListener("keydown", function (ev) {
      if (!inlineMode) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (isTypingTarget(ev.target) || hasOtherModalOpen()) return;
      var k = ev.key;
      var isConfirm = (k === "Enter" || k === "a" || k === "A" || k === " " || k === "z" || k === "Z");
      if (!isConfirm) return;

      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (ev.repeat) return;
      if (Date.now() - inlineShownAt < 140) return;
      triggerInlineAction();
    }, true);

    document.addEventListener("keydown", function (ev) {
      if (!config.escToBack || !wasOpen || ev.key !== "Escape") return;
      var sp = document.getElementById("battle-subpanel");
      if (!sp || !sp.classList.contains("v13-popup-open")) return;
      var backBtn = sp.querySelector("button.v13-pop-back:not(:disabled)");
      if (backBtn) {
        ev.preventDefault();
        backBtn.click();
      }
    });

    window.addEventListener("resize", scheduleReposition);
    window.addEventListener("scroll", scheduleReposition, true);
    sync();
  }

  window.SL.SubpanelPopup = {
    version: "v13-subpanel-popup-2.0",
    config: config,
    sync: sync,
    reposition: positionInlineBtn,
    unlockRecruit: function () {
      if (inlineMode === "recruit-wait") triggerInlineAction();
    },
    setEnabled: function (flag) {
      config.enabled = !!flag;
      sync();
      return config.enabled;
    },
    setHiramekiOnly: function (flag) {
      config.hiramekiOnly = !!flag;
      sync();
      return config.hiramekiOnly;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", sync);
})();
