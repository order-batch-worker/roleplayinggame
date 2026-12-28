/* Star Lineage Edu - Phase 35: Universal TTS Voice Guide Across All Game Modes */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18UniversalTTS && SL.V18UniversalTTS._ver >= 1) return;

  var lastSpokenKey = "";
  var lastSpokenAt = 0;
  var lastBattleLogTxt = "";
  var lastDlgTxt = "";
  var lastChoiceTxt = "";
  var lastEndingTxt = "";
  var lastIslandMsg = "";
  var lastMhMsg = "";
  var lastParkMsg = "";
  var speakDebounceTimer = null;

  function getCore() {
    return SL.V14QuizTTS || null;
  }

  function isEnabled() {
    var Q = getCore();
    if (Q && Q.cfg && typeof Q.cfg.enabled === "boolean") return Q.cfg.enabled;
    return true;
  }

  function getRate() {
    var Q = getCore();
    if (Q && Q.cfg && Number(Q.cfg.rate) > 0) return Math.max(0.75, Math.min(1.6, Number(Q.cfg.rate)));
    return 1.15;
  }

  function isQuizSpeechActive() {
    var Q = getCore();
    if (!Q) return false;
    try {
      if (typeof Q.isSpeaking === "function" && Q.isSpeaking()) {
        var kind = typeof Q.getSpeechKind === "function" ? Q.getSpeechKind() : "";
        if (kind === "quiz") return true;
      }
    } catch (e) { void e; }
    if (typeof document !== "undefined") {
      var qm = document.getElementById("sl-battle-quiz-modal");
      if (qm && qm.classList && qm.classList.contains("open")) return true;
      var sp = document.getElementById("battle-subpanel");
      if (sp && sp.classList && sp.classList.contains("hirameki-mode") && sp.classList.contains("open")) return true;
    }
    return false;
  }

  function cleanForSpeech(raw) {
    var s = String(raw == null ? "" : raw);
    // 絵文字・記号装飾・余分なカッコを音声向けに整理
    s = s
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
      .replace(/[★☆◆◇■□▲△▼▽●○◎※━─═|｜]/g, " ")
      .replace(/（ひP\+\d+）/g, "")
      .replace(/\(ひP[^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (s.length > 260) s = s.slice(0, 260) + "。";
    return s;
  }

  function stopGuide(reason) {
    if (speakDebounceTimer) {
      clearTimeout(speakDebounceTimer);
      speakDebounceTimer = null;
    }
    var Q = getCore();
    try {
      if (Q && typeof Q.stopForSceneChange === "function" && !isQuizSpeechActive()) {
        Q.stopForSceneChange(reason || "guide_stop");
        return;
      }
    } catch (e) { void e; }
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && !isQuizSpeechActive()) {
        window.speechSynthesis.cancel();
      }
    } catch (e) { void e; }
  }

  function isBattleActiveNow() {
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
      if (typeof document !== "undefined") {
        var bo = document.getElementById("battle-overlay");
        if (bo && bo.classList && bo.classList.contains("open")) return true;
      }
    } catch (e) { void e; }
    return false;
  }

  function speak(text, opts) {
    opts = opts || {};
    if (isBattleActiveNow() && opts.kind !== "quiz" && opts.kind !== "study_result") return false;
    if (!opts.force && !isEnabled()) return false;
    if (!opts.allowDuringQuiz && isQuizSpeechActive()) return false;
    var cleaned = cleanForSpeech(text);
    if (!cleaned || cleaned.length < 2) return false;

    var now = Date.now();
    var dedupeMs = typeof opts.dedupeMs === "number" ? opts.dedupeMs : 1800;
    if (!opts.force && cleaned === lastSpokenKey && (now - lastSpokenAt) < dedupeMs) {
      return false;
    }
    lastSpokenKey = cleaned;
    lastSpokenAt = now;

    var Q = getCore();
    // 1) 既存の V14QuizTTS.speakDialogue を最優先で利用（速度・声質・ダッキング・ピル表示を統一）
    if (Q && typeof Q.speakDialogue === "function") {
      try {
        if (opts.force && typeof Q.allowManualRead === "function") Q.allowManualRead(6000);
        Q.speakDialogue(cleaned, opts.speaker || "", { force: !!opts.force, rate: opts.rate || getRate(), kind: opts.kind || "guide" });
        return true;
      } catch (e) { void e; }
    }

    // 2) フォールバック：Web Speech API 直接発話
    if (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
      try {
        if (!opts.queue) window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(cleaned);
        u.lang = "ja-JP";
        u.rate = opts.rate || getRate();
        if (Q && typeof Q._setTtsBgmDuck === "function") {
          try { Q._setTtsBgmDuck(true, 0.14); } catch (e) { void e; }
          u.onend = function () { try { Q._setTtsBgmDuck(false); } catch (e) { void e; } };
          u.onerror = function () { try { Q._setTtsBgmDuck(false); } catch (e) { void e; } };
        }
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { void e; }
    }
    return false;
  }

  function speakDebounced(text, opts, delay) {
    if (speakDebounceTimer) clearTimeout(speakDebounceTimer);
    speakDebounceTimer = setTimeout(function () {
      speakDebounceTimer = null;
      speak(text, opts);
    }, typeof delay === "number" ? delay : 140);
  }

  function syncModeTtsButton(btn) {
    if (!btn) return;
    var on = isEnabled();
    btn.textContent = on ? "🔊 読上ON" : "🔇 読上OFF";
    btn.style.background = on ? "linear-gradient(135deg,#0284c7,#0ea5e9)" : "#334155";
    btn.style.borderColor = on ? "#7dd3fc" : "#64748b";
    btn.style.color = "#fff";
  }

  function ensureModeTtsButtons() {
    if (typeof document === "undefined") return;
    var targets = [
      { modalId: "v16-island-modal", closeSel: "#v16-isl-close", btnId: "v18-tts-btn-island" },
      { modalId: "v17-megahub-modal", closeSel: "#v17-mh-close", btnId: "v18-tts-btn-megahub" },
      { modalId: "v14-study-park-modal", closeSel: "#v14-pk-close", btnId: "v18-tts-btn-park" }
    ];
    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      var m = document.getElementById(t.modalId);
      if (!m) continue;
      var btn = document.getElementById(t.btnId);
      if (!btn) {
        var closeEl = m.querySelector ? m.querySelector(t.closeSel) : null;
        if (closeEl && closeEl.parentNode) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.id = t.btnId;
          btn.title = "音声案内・読み上げのON/OFFを切り替えます";
          btn.style.cssText = "padding:5px 10px;border-radius:999px;border:1px solid #7dd3fc;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;";
          btn.addEventListener("click", function () {
            var Q = getCore();
            if (Q && typeof Q.toggleEnabled === "function") Q.toggleEnabled();
            else if (Q && Q.cfg) Q.cfg.enabled = !Q.cfg.enabled;
            refreshAllTtsButtons();
            if (isEnabled()) speak("音声案内をオンにしました。", { force: true });
          });
          closeEl.parentNode.insertBefore(btn, closeEl);
        }
      }
      if (btn) syncModeTtsButton(btn);
    }
  }

  function refreshAllTtsButtons() {
    ["v18-tts-btn-island", "v18-tts-btn-megahub", "v18-tts-btn-park"].forEach(function (id) {
      if (typeof document !== "undefined") syncModeTtsButton(document.getElementById(id));
    });
  }

  function hookGameApis() {
    // 1) 本編RPG 会話・選択肢・ストーリー演出
    if (SL.UI && typeof SL.UI.showChoices === "function" && !SL.UI._v18TtsChoiceHooked) {
      SL.UI._v18TtsChoiceHooked = true;
      var origChoices = SL.UI.showChoices;
      SL.UI.showChoices = function (title, promptText, choices, cb) {
        try {
          var speakTxt = [title || "", promptText || ""].filter(Boolean).join("。");
          if (speakTxt) speakDebounced(speakTxt, { kind: "choice" }, 120);
        } catch (e) { void e; }
        return origChoices.apply(this, arguments);
      };
    }

    if (SL.V18StoryPro && !SL.V18StoryPro._v18TtsHooked) {
      SL.V18StoryPro._v18TtsHooked = true;
      if (typeof SL.V18StoryPro.showAreaBanner === "function") {
        var origBanner = SL.V18StoryPro.showAreaBanner;
        SL.V18StoryPro.showAreaBanner = function (title, sub) {
          var r = origBanner.apply(this, arguments);
          if (title) speakDebounced(title + " に到着しました。", { kind: "area", dedupeMs: 3500 }, 200);
          return r;
        };
      }
      if (typeof SL.V18StoryPro.showBossIntro === "function") {
        var origBoss = SL.V18StoryPro.showBossIntro;
        SL.V18StoryPro.showBossIntro = function (name, stageNo) {
          var r = origBoss.apply(this, arguments);
          /* Phase 77: 戦闘中のクイズ以外読み上げなし（ボス登場も無音） */
          return r;
        };
      }
    }

    // 2) ほしぞらアイランド EX
    if (SL.V16Island && !SL.V16Island._v18TtsHooked) {
      SL.V16Island._v18TtsHooked = true;
      if (typeof SL.V16Island.open === "function") {
        var origIslOpen = SL.V16Island.open;
        SL.V16Island.open = function () {
          var r = origIslOpen.apply(this, arguments);
          setTimeout(ensureModeTtsButtons, 60);
          speakDebounced("ほしぞらアイランドへようこそ！住民と話したり、釣りやクラフトを楽しめます。", { kind: "island", dedupeMs: 4000 }, 220);
          return r;
        };
      }
      if (typeof SL.V16Island.close === "function") {
        var origIslClose = SL.V16Island.close;
        SL.V16Island.close = function () {
          stopGuide("island_close");
          return origIslClose.apply(this, arguments);
        };
      }
    }

    // 3) 大型学習ゲーム館（MegaHub）全8タイトル
    if (SL.V17MegaHub && !SL.V17MegaHub._v18TtsHooked) {
      SL.V17MegaHub._v18TtsHooked = true;
      if (typeof SL.V17MegaHub.open === "function") {
        var origMhOpen = SL.V17MegaHub.open;
        SL.V17MegaHub.open = function (initialId) {
          var r = origMhOpen.apply(this, arguments);
          setTimeout(ensureModeTtsButtons, 60);
          speakDebounced("大型学習ゲーム館へようこそ！好きなゲームを選んで挑戦しよう。", { kind: "megahub", dedupeMs: 4000 }, 220);
          return r;
        };
      }
      if (typeof SL.V17MegaHub.selectGame === "function") {
        var origSel = SL.V17MegaHub.selectGame;
        SL.V17MegaHub.selectGame = function (id) {
          var r = origSel.apply(this, arguments);
          try {
            var list = SL.V17MegaHub.GAMES || [];
            var g = list.find(function (x) { return x.id === id; });
            if (g) speakDebounced((g.title || g.name || "") + "。" + (g.desc || ""), { kind: "megahub_game", dedupeMs: 2500 }, 180);
          } catch (e) { void e; }
          return r;
        };
      }
      if (typeof SL.V17MegaHub.close === "function") {
        var origMhClose = SL.V17MegaHub.close;
        SL.V17MegaHub.close = function () {
          stopGuide("megahub_close");
          return origMhClose.apply(this, arguments);
        };
      }
    }

    // 4) ミニゲーム広場 & 家庭学習ノート提出
    var pk = SL.V14StudyPark || SL.V14Park;
    if (pk && !pk._v18TtsHooked) {
      pk._v18TtsHooked = true;
      if (typeof pk.open === "function") {
        var origPkOpen = pk.open;
        pk.open = function (tab) {
          var r = origPkOpen.apply(this, arguments);
          setTimeout(ensureModeTtsButtons, 60);
          var msg = tab === "park"
            ? "ミニゲーム広場へようこそ！遊んでスターポイントを集めよう。"
            : (tab === "note" ? "家庭学習ノート提出画面です。提出方法を選んで、学習の振り返りを提出しよう。" : "");
          if (msg) speakDebounced(msg, { kind: "park", dedupeMs: 3500 }, 220);
          return r;
        };
      }
      if (typeof pk.close === "function") {
        var origPkClose = pk.close;
        pk.close = function () {
          stopGuide("park_close");
          return origPkClose.apply(this, arguments);
        };
      }
    }
  }

  function scanUiTextChanges() {
    if (typeof document === "undefined" || !isEnabled() || isQuizSpeechActive()) return;
    ensureModeTtsButtons();
    if (isBattleActiveNow()) {
      if (speakDebounceTimer) { clearTimeout(speakDebounceTimer); speakDebounceTimer = null; }
      lastBattleLogTxt = "";
      return;
    }

    // A) 本編RPG 会話ボックス
    var dlgBox = document.getElementById("dialogue-box");
    if (dlgBox && dlgBox.classList && dlgBox.classList.contains("open")) {
      var dlgEl = document.getElementById("dlg-text");
      var spEl = document.getElementById("dlg-speaker");
      var dt = dlgEl ? (dlgEl.textContent || "").trim() : "";
      if (dt && dt !== lastDlgTxt) {
        lastDlgTxt = dt;
        speakDebounced(dt, { speaker: spEl ? (spEl.textContent || "").trim() : "", kind: "dialogue" }, 100);
        return;
      }
    } else {
      lastDlgTxt = "";
    }

    // B) 本編RPG 戦闘ログ
    var bo = document.getElementById("battle-overlay");
    if (bo && bo.classList && bo.classList.contains("open")) {
      var lb = document.getElementById("battle-log");
      var bt = lb ? (lb.textContent || "").trim() : "";
      if (bt && bt !== lastBattleLogTxt && !/どうする？$/.test(bt) && !/ようすを うかがっている/.test(bt)) {
        lastBattleLogTxt = bt;
        /* Phase 77: 戦闘ログの自動読み上げは無効 */
        return;
      }
    } else {
      lastBattleLogTxt = "";
    }

    // C) 本編RPG エンディング
    var endOv = document.getElementById("ending-overlay");
    if (endOv && endOv.classList && endOv.classList.contains("open")) {
      var et = (endOv.textContent || "").trim().slice(0, 220);
      if (et && et !== lastEndingTxt) {
        lastEndingTxt = et;
        speakDebounced(et, { kind: "ending", dedupeMs: 5000 }, 250);
        return;
      }
    } else {
      lastEndingTxt = "";
    }

    // D) ほしぞらアイランド EX 島内メッセージ・放送・会話
    var isl = document.getElementById("v16-island-modal");
    if (isl && (!isl.style || isl.style.display !== "none")) {
      var islNodes = isl.querySelectorAll("#v18-sl-broadcast .v18-sl-bc-body, .v16-isl-msg, .v16-isl-toast, .v16-isl-dlg");
      for (var i = 0; i < islNodes.length; i++) {
        var txt = (islNodes[i].textContent || "").trim();
        if (txt && txt.length >= 4 && txt !== lastIslandMsg) {
          lastIslandMsg = txt;
          speakDebounced(txt, { kind: "island_msg", dedupeMs: 2500 }, 160);
          return;
        }
      }
    } else {
      lastIslandMsg = "";
    }

    // E) 大型学習ゲーム館（MegaHub）ゲーム内メッセージ・結果
    var mh = document.getElementById("v17-megahub-modal");
    if (mh && (!mh.style || mh.style.display !== "none")) {
      var mhNodes = mh.querySelectorAll(".v17-hl-log, .v17-pdr-msg, .v17-pj-msg, .v17-cv-msg, .v17-ja-msg, [data-tts-msg]");
      for (var j = 0; j < mhNodes.length; j++) {
        var mt = (mhNodes[j].textContent || "").trim();
        if (mt && mt.length >= 4 && mt !== lastMhMsg) {
          lastMhMsg = mt;
          speakDebounced(mt, { kind: "megahub_msg", dedupeMs: 2000 }, 150);
          return;
        }
      }
    } else {
      lastMhMsg = "";
    }

    // F) ミニゲーム広場 結果・ガイド（家庭学習ノート／評価レポート画面では自動読み上げしない）
    var evalPopupOpen = !!document.getElementById("v14-p74-eval-popup");
    var pkModal = document.getElementById("v14-study-park-modal");
    var activeTabBtn = pkModal ? pkModal.querySelector(".v14-pk-tabs .v14-pk-tab.active") : null;
    var isHomeNoteTab = !!(activeTabBtn && activeTabBtn.getAttribute("data-tab") === "note");
    if (!evalPopupOpen && !isHomeNoteTab && pkModal && pkModal.classList && pkModal.classList.contains("open")) {
      var pkNodes = pkModal.querySelectorAll(".v17-p100-msg, .v14-pk-result, [data-tts-guide]");
      for (var k = 0; k < pkNodes.length; k++) {
        var pt = (pkNodes[k].textContent || "").trim();
        if (pt && pt.length >= 4 && pt !== lastParkMsg) {
          lastParkMsg = pt;
          speakDebounced(pt, { kind: "park_msg", dedupeMs: 2200 }, 150);
          return;
        }
      }
    } else {
      lastParkMsg = "";
    }
  }

  function speakStudyEvaluation(res) {
    if (!res) return false;
    var text = "家庭学習の評価結果です。ランクは100点満点中、" + res.rank + "点。" +
      (res.stageTitleDisplay || "") + "。スターポイントを" + res.points + "ポイント獲得しました。" +
      (res.improveAdvice ? "アドバイス。" + res.improveAdvice + "。" : "") +
      (res.challengeAdvice ? "次のチャレンジ。" + res.challengeAdvice : "");
    return speak(text, { kind: "study_result", force: true, dedupeMs: 1200 });
  }

  function boot() {
    hookGameApis();
    ensureModeTtsButtons();
    setTimeout(function () {
      hookGameApis();
      ensureModeTtsButtons();
    }, 500);
    var iv = setInterval(scanUiTextChanges, 360);
    if (iv && iv.unref) iv.unref();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else setTimeout(boot, 60);
  }

  SL.V18UniversalTTS = {
    _ver: 1,
    speak: speak,
    speakDebounced: speakDebounced,
    stopGuide: stopGuide,
    cleanForSpeech: cleanForSpeech,
    isEnabled: isEnabled,
    speakStudyEvaluation: speakStudyEvaluation,
    ensureModeTtsButtons: ensureModeTtsButtons,
    scanUiTextChanges: scanUiTextChanges
  };
})();
