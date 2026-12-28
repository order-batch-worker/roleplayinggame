/* V16_EPILOGUE_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V16Epilogue && SL.V16Epilogue._ver === 1) return;

  var STYLE_ID = "v16-epilogue-style";
  var OVERLAY_ID = "v16-epilogue-overlay";
  var isOpen = false;
  var keyHandler = null;
  var autoTimer = 0;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function safeCall(fn, fallback) {
    try { return typeof fn === "function" ? fn() : fallback; } catch (_) { return fallback; }
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + OVERLAY_ID + "{position:fixed;inset:0;z-index:2147482800;background:radial-gradient(ellipse at 50% 20%,#1e1b4b 0%,#090d1f 55%,#020617 100%);color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:\"Hiragino Kaku Gothic ProN\",\"Yu Gothic\",system-ui,sans-serif;animation:v16EpiFadeIn .6s ease;}",
      "@keyframes v16EpiFadeIn{from{opacity:0;}to{opacity:1;}}",
      "@keyframes v16EpiStarTwinkle{0%,100%{opacity:.35;transform:scale(1);}50%{opacity:1;transform:scale(1.25);}}",
      "@keyframes v16EpiSlideUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}",
      ".v16-epi-stars{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0;}",
      ".v16-epi-star{position:absolute;color:#fef08a;font-size:12px;animation:v16EpiStarTwinkle 2.8s infinite ease-in-out;}",
      ".v16-epi-card{position:relative;z-index:1;width:min(700px,96vw);max-height:92dvh;overflow-y:auto;background:rgba(10,16,36,.90);border:2px solid #fde047;border-radius:18px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.72),inset 0 0 24px rgba(56,189,248,.16);animation:v16EpiSlideUp .45s ease;}",
      ".v16-epi-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;border-bottom:1px solid rgba(253,224,71,.35);padding-bottom:8px;}",
      ".v16-epi-chapter{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(250,204,21,.22),rgba(56,189,248,.22));border:1px solid #fde047;color:#fef08a;font-size:12px;font-weight:800;letter-spacing:.05em;}",
      ".v16-epi-step{font-size:11.5px;color:#93c5fd;font-weight:700;}",
      ".v16-epi-visual{text-align:center;font-size:44px;line-height:1.15;margin:6px 0 10px;filter:drop-shadow(0 0 12px rgba(253,224,71,.5));}",
      ".v16-epi-title{text-align:center;font-size:clamp(18px,4.5vw,24px);font-weight:900;color:#fef08a;margin:0 0 10px;letter-spacing:.06em;}",
      ".v16-epi-speaker{display:inline-block;padding:3px 10px;border-radius:6px;background:#1e293b;border:1px solid #38bdf8;color:#fde68a;font-size:12px;font-weight:800;margin-bottom:6px;}",
      ".v16-epi-text{font-size:14.5px;line-height:1.85;color:#f1f5f9;white-space:pre-wrap;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.32);border-radius:12px;padding:13px 15px;margin-bottom:12px;}",
      ".v16-epi-stats{background:rgba(15,23,42,.82);border:1px solid rgba(56,189,248,.45);border-radius:12px;padding:12px 14px;font-size:12.5px;line-height:1.75;color:#e2e8f0;margin-bottom:12px;}",
      ".v16-epi-stats strong{color:#fde047;}",
      ".v16-epi-credits{text-align:center;font-size:12px;line-height:1.8;color:#bae6fd;padding:10px;border-radius:12px;background:rgba(30,27,75,.55);border:1px solid rgba(192,132,252,.4);margin-bottom:12px;}",
      ".v16-epi-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px;}",
      ".v16-epi-btn{padding:9px 16px;border-radius:10px;border:2px solid #38bdf8;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;}",
      ".v16-epi-btn:hover{filter:brightness(1.12);}",
      ".v16-epi-btn.gold{border-color:#fde047;background:linear-gradient(135deg,#eab308,#ea580c);color:#fff;}",
      ".v16-epi-btn.sec{border-color:#64748b;background:#1e293b;color:#cbd5e1;font-size:12px;padding:7px 12px;}",
      ".v16-epi-dots{display:flex;gap:6px;align-items:center;}",
      ".v16-epi-dot{width:9px;height:9px;border-radius:50%;background:#334155;border:1px solid #64748b;}",
      ".v16-epi-dot.active{background:#fde047;border-color:#fff;transform:scale(1.2);}",
      "@media (max-width:600px){.v16-epi-card{padding:14px 12px;}.v16-epi-text{font-size:13.5px;line-height:1.75;padding:10px 12px;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function gatherStoryData(opts) {
    var st = safeCall(function () { return SL.State && SL.State.get(); }, null) || {};
    var heroName = safeCall(function () { return SL.State && SL.State.getHeroName(); }, "") ||
      (st.party && st.party[0] && st.party[0].name) || "アルト";
    var grade = st.playerGrade || (Array.isArray(st.quizGrades) && st.quizGrades[0]) || "";
    var party = Array.isArray(st.party) ? st.party : [];
    var wagon = Array.isArray(st.wagon) ? st.wagon : [];
    var allMembers = party.concat(wagon);
    var heroLv = (party[0] && party[0].lv) ? party[0].lv : 1;
    var diffObj = safeCall(function () { return SL.State && SL.State.getDifficulty(st.clearedDifficulty || st.difficulty); }, null);
    var diffLabel = (diffObj && diffObj.label) ? diffObj.label : "ふつう";
    var mastered = safeCall(function () { return SL.State && SL.State.countMastered(); }, 0);
    var discovered = safeCall(function () { return SL.State && SL.State.countDiscovered(); }, 0);
    var totalUnits = safeCall(function () { return SL.DB && SL.DB.total(); }, 0);
    var recruited = safeCall(function () { return SL.State && SL.State.countRecruited(); }, 0);
    var islData = safeCall(function () { return SL.V16Island && SL.V16Island.getData(); }, null);
    var islResCount = islData && islData.unlockedRes ? Object.keys(islData.unlockedRes).length : 0;
    var parkData = safeCall(function () { return SL.V14StudyPark && SL.V14StudyPark.getData(); }, null);
    var noteCount = (parkData && parkData.stats && parkData.stats.noteSubmits) ? parkData.stats.noteSubmits : 0;

    var partnerId = st.partnerId || "lina";
    var partnerMeta = {
      lina: {
        name: "リナ",
        title: "リナ（並行パターン）",
        epilogue: heroName + "とリナは、言葉・音楽・彩りあふれる新しい学舎『響き合いの学び舎』をマナビアに開いた。\n第3世代の双子・ソラとミライは世界中を旅しながら、人々の思いと表現をつなぐ物語の輪を広げ続けている。"
      },
      clara: {
        name: "クララ",
        title: "クララ（並列パターン）",
        epilogue: heroName + "とクララは、すべての教科の知恵を未来へ結ぶ『星渡り総合研究所』を築いた。\n第3世代の双子・ソラとミライは科学と論理の探究心を胸に、まだ誰も解いたことのない問いへと挑み続けている。"
      },
      hinata: {
        name: "ヒナタ",
        title: "ヒナタ（独自パターン）",
        epilogue: heroName + "とヒナタは、暮らしとものづくりの知恵を分かち合う『光の広場』を創った。\n第3世代の双子・ソラとミライは仲間モンスターと共に汗を流し、笑顔あふれる持続可能な未来を形にしている。"
      }
    };
    var partner = partnerMeta[partnerId] || partnerMeta.lina;
    var isStage20 = !!(opts && opts.mode === "stage20") || !!(st.flags && st.flags.boss_st20_clear);

    var memberNames = allMembers.map(function (m) {
      return (m && m.name ? m.name : "仲間") + "(Lv." + (m && m.lv ? m.lv : 1) + ")";
    });
    var topAllies = allMembers.slice(1, 5).map(function (m) { return m && m.name; }).filter(Boolean);

    return {
      st: st,
      heroName: heroName,
      grade: grade,
      heroLv: heroLv,
      diffLabel: diffLabel,
      battlesWon: st.battlesWon || 0,
      steps: st.steps || 0,
      mastered: mastered,
      discovered: discovered,
      totalUnits: totalUnits,
      recruited: recruited,
      allMembers: allMembers,
      memberNames: memberNames,
      topAllies: topAllies,
      partner: partner,
      islResCount: islResCount,
      noteCount: noteCount,
      isStage20: isStage20
    };
  }

  function buildScenes(d) {
    var allyLine = d.topAllies.length
      ? "旅を共にした " + d.topAllies.join("・") + " たちも、それぞれの得意な知恵を生かして街や自然を守っている。"
      : "道中で出会った魔物や街の人々も、学びの喜びを取り戻し、笑顔で手を振り合っている。";

    var scenes = [
      {
        chapter: "EPILOGUE I",
        title: "光の帰還 — 再び響き合う世界",
        visual: "🌅✨🌌",
        speaker: "ナレーション",
        text:
          (d.isStage20
            ? "全20ステージに及ぶ壮大な試練の果て、深淵の果てに潜んでいた闇はついに晴れ渡った。\n"
            : "知識を切り離し続けてきた『分断の魔王』は光へと還り、空を覆っていた暗雲は静かにほどけていった。\n") +
          "国語の言葉は歴史と結びつき、算数のひらめきは科学や音楽と共鳴し、暮らしの知恵が再びひとつの星空を描き出す。\n\n" +
          "かつて失われていた『マナビアの世界』の輝きが、今、" + d.heroName + "の手によって取り戻されたのだ。"
      },
      {
        chapter: "EPILOGUE II",
        title: "母（セラ）との再会",
        visual: "🏡💐🌟",
        speaker: "母（セラ）",
        text:
          "「おかえりなさい、" + d.heroName + "……！\n" +
          "あの日、小さな背中を見送ったときよりも、ずっと凛々しく、やさしい目になって帰ってきたのね。」\n\n" +
          "「学びとは、テストの点数を比べるためだけのものじゃない。バラバラに見える世界をつなぎ、誰かを助け、未来を自分で切り拓くための光——。\n" +
          "あなたがその『星渡りの知恵』を本当の意味で示してくれたこと、母として心から誇りに思うわ。」\n\n" +
          "「さあ、今日は旅の思い出をたくさん聞かせてちょうだい。温かいスープを用意して待っていたのよ。」"
      },
      {
        chapter: "EPILOGUE III",
        title: "三代の系譜と仲間たちの後日談",
        visual: "🤝📖🌠",
        speaker: "三代継承エピローグ",
        text:
          "第1世代・エルドが灯した学びの種は、第2世代・" + d.heroName + "と " + d.partner.title + " の手で統合され、\n" +
          "第3世代・双子ソラ＆ミライによって、未知の未来を切り拓く力として鮮やかに発揮された。\n\n" +
          d.partner.epilogue + "\n\n" +
          allyLine
      },
      {
        chapter: "EPILOGUE IV",
        title: d.isStage20 ? "真・完全制覇の記録" : "星渡りの冒険と学びの記録",
        visual: d.isStage20 ? "👑🏆✨" : "📜⭐🎓",
        speaker: "星渡りの書",
        text:
          "あなたが一歩ずつ考え抜き、挑み続けた軌跡は、マナビアの星空に永遠の星座として刻まれた。\n" +
          "これからも新しい問いと出会うたび、ここで培った『見方・考え方』がきっと道しるべになるだろう。",
        statsHtml:
          '<div class="v16-epi-stats">' +
          '  <div style="color:#fde68a;font-weight:900;margin-bottom:4px;">■ ' + esc(d.heroName) + ' の冒険と学びの証' + (d.grade ? '（' + esc(d.grade) + '）' : '') + '</div>' +
          '  ・クリア難易度：<strong>' + esc(d.diffLabel) + '</strong>' + (d.isStage20 ? ' ／ <strong style="color:#f472b6;">★全20ステージ完全制覇★</strong>' : '') + '<br>' +
          '  ・主人公レベル：<strong>Lv.' + d.heroLv + '</strong>（戦闘勝利 ' + d.battlesWon + ' 回 ／ 歩数 ' + d.steps + ' 歩）<br>' +
          '  ・知恵の図鑑：<strong>★習得 ' + d.mastered + (d.totalUnits ? ' / ' + d.totalUnits : '') + ' 単元</strong>（発見 ' + d.discovered + ' 単元）<br>' +
          '  ・仲間モンスター種：<strong>' + d.recruited + ' 種</strong>' +
            (d.noteCount > 0 ? ' ／ 家庭学習ノート提出：<strong>' + d.noteCount + ' 回</strong>' : '') +
            (d.islResCount > 0 ? ' ／ ほしぞらアイランド住民：<strong>' + d.islResCount + ' 人</strong>' : '') + '<br>' +
          (d.memberNames.length ? '  ・最終パーティ＆馬車（' + d.memberNames.length + '名）：<span style="color:#93c5fd;">' + esc(d.memberNames.join("、")) + '</span>' : '') +
          '</div>'
      },
      {
        chapter: "FIN",
        title: "星渡りの系譜 ～知恵を継ぐ三代の旅路～",
        visual: "🌠✨👑✨🌠",
        speaker: "そして、あなたの学びの旅はつづく",
        text:
          "『星渡りの系譜』を最後までプレイしてくれてありがとう！\n\n" +
          "物語はいったん幕を下ろすけれど、マナビアの世界にはまだ『隠しダンジョン＆真・裏ボス』『次元の門（全20ステージ）』『ミニゲーム広場』『ほしぞらアイランド』など、たくさんの冒険と発見が待っている。\n\n" +
          "さあ、クリアデータで新たな旅へ出かけよう！",
        isFinal: true,
        creditsHtml:
          '<div class="v16-epi-credits">' +
          '  <strong>★ CONGRATULATIONS! STORY CLEAR ★</strong><br>' +
          '  星渡りの系譜 ～知恵を継ぐ三代の旅路～<br>' +
          (d.totalUnits ? '  収録学習単元：全 ' + d.totalUnits + ' 単元 ／ 知恵の閃きと探究の冒険<br>' : '') +
          '  ★ クリア特典：『星の祭壇』の【次元の番人】から隠しダンジョン＆裏ボスへ挑戦可能！<br>' +
          '  ※このエピローグはクリア後、メニュー『きろく』からいつでも見返せます。' +
          '</div>'
      }
    ];
    return scenes;
  }

  function clearAuto() {
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = 0; }
  }

  function close(goToAltar) {
    clearAuto();
    isOpen = false;
    if (keyHandler && typeof window !== "undefined") {
      try { window.removeEventListener("keydown", keyHandler, true); } catch (_) { void _; }
      keyHandler = null;
    }
    if (typeof document !== "undefined") {
      var ov = document.getElementById(OVERLAY_ID);
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    }
    if (goToAltar) {
      try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("confirm"); } catch (_) { void _; }
      try {
        if (SL.Engine && typeof SL.Engine.warpTo === "function") {
          SL.Engine.warpTo("star_altar", 7, 10, "up");
        }
      } catch (_) { void _; }
      try { SL.UI && SL.UI.showToast && SL.UI.showToast("★クリアデータで冒険を続行できます！"); } catch (_) { void _; }
    } else {
      try {
        var st = SL.State && SL.State.get && SL.State.get();
        var mp = st && SL.Maps && SL.Maps.get && SL.Maps.get(st.mapId);
        if (mp && (mp.id || mp.bgm) && SL.Audio && SL.Audio.playBGM) SL.Audio.playBGM(mp.id || mp.bgm);
      } catch (_) { void _; }
    }
    try { if (SL.Engine && SL.Engine.clearAllInputs) SL.Engine.clearAllInputs(); } catch (_) { void _; }
    mountReplayButtons();
  }

  function play(opts) {
    opts = opts || {};
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    close(false);

    // 既存の簡易エンディングが開いていれば閉じて統合表示する
    var legacyOv = document.getElementById("ending-overlay");
    if (legacyOv) legacyOv.classList.remove("open");

    isOpen = true;
    try { if (SL.Audio && SL.Audio.playBGM) SL.Audio.playBGM("ending"); } catch (_) { void _; }
    try { if (SL.Audio && SL.Audio.playSE) SL.Audio.playSE("fanfare"); } catch (_) { void _; }

    var d = gatherStoryData(opts);
    var scenes = buildScenes(d);
    var cur = 0;
    var isReplay = !!opts.replay;

    var ov = document.createElement("div");
    ov.id = OVERLAY_ID;
    document.body.appendChild(ov);

    var starPos = [
        [8, 12, 0], [22, 28, .4], [78, 15, .8], [88, 34, 1.2], [15, 72, 1.6],
        [45, 9, 2.0], [65, 82, .6], [92, 76, 1.1], [32, 86, 1.8], [55, 22, .3]
      ];
      function mkStrong(txt, col) {
        var s = document.createElement("strong");
        if (col) s.style.color = col;
        s.textContent = String(txt);
        return s;
      }
      function buildStatsEl() {
        var stEl = document.createElement("div"); stEl.className = "v16-epi-stats";
        var h = document.createElement("div"); h.style.cssText = "color:#fde68a;font-weight:900;margin-bottom:4px;";
        h.textContent = "■ " + String(d.heroName || "") + " の冒険と学びの証" + (d.grade ? "（" + String(d.grade) + "）" : "");
        stEl.appendChild(h);
        stEl.appendChild(document.createTextNode("・クリア難易度：")); stEl.appendChild(mkStrong(d.diffLabel || ""));
        if (d.isStage20) { stEl.appendChild(document.createTextNode(" ／ ")); stEl.appendChild(mkStrong("★全20ステージ完全制覇★", "#f472b6")); }
        stEl.appendChild(document.createElement("br"));
        stEl.appendChild(document.createTextNode("・主人公レベル：")); stEl.appendChild(mkStrong("Lv." + d.heroLv));
        stEl.appendChild(document.createTextNode("（戦闘勝利 " + d.battlesWon + " 回 ／ 歩数 " + d.steps + " 歩）"));
        stEl.appendChild(document.createElement("br"));
        stEl.appendChild(document.createTextNode("・知恵の図鑑：")); stEl.appendChild(mkStrong("★習得 " + d.mastered + (d.totalUnits ? " / " + d.totalUnits : "") + " 単元"));
        stEl.appendChild(document.createTextNode("（発見 " + d.discovered + " 単元）"));
        stEl.appendChild(document.createElement("br"));
        stEl.appendChild(document.createTextNode("・仲間モンスター種：")); stEl.appendChild(mkStrong(d.recruited + " 種"));
        if (d.noteCount > 0) { stEl.appendChild(document.createTextNode(" ／ 家庭学習ノート提出：")); stEl.appendChild(mkStrong(d.noteCount + " 回")); }
        if (d.islResCount > 0) { stEl.appendChild(document.createTextNode(" ／ ほしぞらアイランド住民：")); stEl.appendChild(mkStrong(d.islResCount + " 人")); }
        stEl.appendChild(document.createElement("br"));
        if (d.memberNames.length) {
          stEl.appendChild(document.createTextNode("・最終パーティ＆馬車（" + d.memberNames.length + "名）："));
          var mSp = document.createElement("span"); mSp.style.color = "#93c5fd"; mSp.textContent = d.memberNames.join("、");
          stEl.appendChild(mSp);
        }
        return stEl;
      }
      function buildCreditsEl() {
        var cr = document.createElement("div"); cr.className = "v16-epi-credits";
        cr.appendChild(mkStrong("★ CONGRATULATIONS! STORY CLEAR ★"));
        cr.appendChild(document.createElement("br"));
        cr.appendChild(document.createTextNode("星渡りの系譜 ～知恵を継ぐ三代の旅路～"));
        cr.appendChild(document.createElement("br"));
        if (d.totalUnits) {
          cr.appendChild(document.createTextNode("収録学習単元：全 " + d.totalUnits + " 単元 ／ 知恵の閃きと探究の冒険"));
          cr.appendChild(document.createElement("br"));
        }
        cr.appendChild(document.createTextNode("★ クリア特典：『星の祭壇』の【次元の番人】から隠しダンジョン＆裏ボスへ挑戦可能！"));
        cr.appendChild(document.createElement("br"));
        cr.appendChild(document.createTextNode("※このエピローグはクリア後、メニュー『きろく』からいつでも見返せます。"));
        return cr;
      }
      function renderScene() {
        var sc = scenes[cur];
        while (ov.firstChild) ov.removeChild(ov.firstChild);
        var starsWrap = document.createElement("div"); starsWrap.className = "v16-epi-stars";
        for (var si = 0; si < starPos.length; si++) {
          var sp = document.createElement("span"); sp.className = "v16-epi-star";
          sp.style.cssText = "left:" + starPos[si][0] + "%;top:" + starPos[si][1] + "%;animation-delay:" + starPos[si][2] + "s;";
          sp.textContent = "✦"; starsWrap.appendChild(sp);
        }
        ov.appendChild(starsWrap);
        var card = document.createElement("div"); card.className = "v16-epi-card";
        var head = document.createElement("div"); head.className = "v16-epi-head";
        var chap = document.createElement("span"); chap.className = "v16-epi-chapter"; chap.textContent = "🌌 " + String(sc.chapter || "");
        var step = document.createElement("span"); step.className = "v16-epi-step"; step.textContent = "SCENE " + (cur + 1) + " / " + scenes.length;
        head.appendChild(chap); head.appendChild(step); card.appendChild(head);
        var vis = document.createElement("div"); vis.className = "v16-epi-visual"; vis.textContent = String(sc.visual || ""); card.appendChild(vis);
        var h2 = document.createElement("h2"); h2.className = "v16-epi-title"; h2.textContent = String(sc.title || ""); card.appendChild(h2);
        var spkWrap = document.createElement("div");
        var spk = document.createElement("span"); spk.className = "v16-epi-speaker"; spk.textContent = String(sc.speaker || "");
        spkWrap.appendChild(spk); card.appendChild(spkWrap);
        var txt = document.createElement("div"); txt.className = "v16-epi-text"; txt.textContent = String(sc.text || ""); card.appendChild(txt);
        if (sc.statsHtml) card.appendChild(buildStatsEl());
        if (sc.creditsHtml) card.appendChild(buildCreditsEl());
        var foot = document.createElement("div"); foot.className = "v16-epi-foot";
        var dotsEl = document.createElement("div"); dotsEl.className = "v16-epi-dots";
        for (var di = 0; di < scenes.length; di++) {
          var dt = document.createElement("span"); dt.className = "v16-epi-dot" + (di === cur ? " active" : ""); dotsEl.appendChild(dt);
        }
        foot.appendChild(dotsEl);
        var actWrap = document.createElement("div"); actWrap.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;";
        var mkAct = function (id, cls, label) {
          var bt = document.createElement("button"); bt.type = "button"; bt.id = id; bt.className = cls; bt.textContent = label; return bt;
        };
        if (sc.isFinal) {
          actWrap.appendChild(mkAct("v16-epi-again", "v16-epi-btn sec", "🔄 最初から見返す"));
          actWrap.appendChild(mkAct("v16-epi-finish", "v16-epi-btn gold", isReplay ? "✕ エピローグを閉じる" : "★ クリアデータで冒険を続ける！"));
        } else {
          if (cur > 0) actWrap.appendChild(mkAct("v16-epi-prev", "v16-epi-btn sec", "◀ まえへ"));
          actWrap.appendChild(mkAct("v16-epi-skip", "v16-epi-btn sec", "⏭ 記録へ"));
          actWrap.appendChild(mkAct("v16-epi-next", "v16-epi-btn", "つぎへすすむ ▶"));
        }
        foot.appendChild(actWrap); card.appendChild(foot); ov.appendChild(card);

      var bPrev = ov.querySelector("#v16-epi-prev");
      var bSkip = ov.querySelector("#v16-epi-skip");
      var bNext = ov.querySelector("#v16-epi-next");
      var bAgain = ov.querySelector("#v16-epi-again");
      var bFin = ov.querySelector("#v16-epi-finish");

      if (bPrev) bPrev.addEventListener("click", function () {
        if (cur > 0) { cur--; try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("cursor"); } catch (_) { void _; } renderScene(); }
      });
      if (bSkip) bSkip.addEventListener("click", function () {
        cur = scenes.length - 1; try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("cursor"); } catch (_) { void _; } renderScene();
      });
      if (bNext) bNext.addEventListener("click", function () {
        if (cur < scenes.length - 1) { cur++; try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("confirm"); } catch (_) { void _; } renderScene(); }
      });
      if (bAgain) bAgain.addEventListener("click", function () {
        cur = 0; try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("confirm"); } catch (_) { void _; } renderScene();
      });
      if (bFin) bFin.addEventListener("click", function () {
        close(!isReplay && !opts.noWarp);
      });
    }

    keyHandler = function (ev) {
      if (!isOpen || !ev) return;
      if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowRight") {
        ev.preventDefault();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        if (cur < scenes.length - 1) {
          cur++;
          try { SL.Audio && SL.Audio.playSE && SL.Audio.playSE("confirm"); } catch (_) { void _; }
          renderScene();
        } else {
          close(!isReplay && !opts.noWarp);
        }
      } else if (ev.key === "ArrowLeft") {
        if (cur > 0) {
          ev.preventDefault();
          cur--;
          renderScene();
        }
      } else if (ev.key === "Escape" && isReplay) {
        ev.preventDefault();
        close(false);
      }
    };
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("keydown", keyHandler, true);
    }

    renderScene();
    return true;
  }

  function isGameClearedNow() {
    var st = safeCall(function () { return SL.State && SL.State.get(); }, null);
    return !!(st && (st.gameCleared || (st.flags && st.flags.boss_st20_clear)));
  }

  function hookPart3() {
    if (!SL.Part3 || SL.Part3._v16EpilogueWrapped) return;
    SL.Part3._v16EpilogueWrapped = true;
    var origShow = SL.Part3.showEnding;
    var origIsOpen = SL.Part3.isEndingOpen;
    SL.Part3._origShowEnding = origShow;
    SL.Part3.showEnding = function (opts) {
      return play(opts || {});
    };
    SL.Part3.isEndingOpen = function () {
      if (isOpen) return true;
      return typeof origIsOpen === "function" ? !!origIsOpen.apply(this, arguments) : false;
    };
  }

  // ステージ20完全制覇時にも真・エピローグを自動起動（v14_stages20_builder.js を無改変で安全連携）
  function hookStage20Clear() {
    if (!SL.UI || SL.UI._v16Stage20EpiHooked || typeof SL.UI.say !== "function") return;
    SL.UI._v16Stage20EpiHooked = true;
    var origSay = SL.UI.say;
    SL.UI.say = function (speaker, lines, onDone, opts) {
      var joined = Array.isArray(lines) ? lines.join(" ") : String(lines || "");
      if (joined.indexOf("全20ステージ完全制覇おめでとう") !== -1) {
        var wrappedDone = function () {
          try { if (typeof onDone === "function") onDone(); } catch (_) { void _; }
          setTimeout(function () { play({ mode: "stage20", noWarp: true }); }, 250);
        };
        return origSay.call(this, speaker, lines, wrappedDone, opts);
      }
      return origSay.apply(this, arguments);
    };
  }

  // クリア後にいつでも見返せる「エピローグを見返す」ボタンをメニュー「きろく」へ差し込む
  function mountReplayButtons() {
    if (typeof document === "undefined") return;
    var cleared = isGameClearedNow();
    var menuBody = document.getElementById("menu-body");
    if (menuBody && cleared && !document.getElementById("v16-epi-replay-btn")) {
      var txt = String(menuBody.textContent || "");
      if (/きろく|冒険の記録|クリア|セーブ/.test(txt)) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "v16-epi-replay-btn";
        btn.className = "action-btn gold";
        btn.style.cssText = "width:100%;margin-top:8px;padding:9px;font-size:13px;";
        btn.textContent = "🌌 エピローグを見返す";
        btn.addEventListener("click", function () {
          play({ replay: true, noWarp: true });
        });
        menuBody.appendChild(btn);
      }
    }
  }

  function init() {
    ensureStyles();
    hookPart3();
    hookStage20Clear();
    if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.body) {
      var mo = new MutationObserver(function () {
        hookPart3();
        hookStage20Clear();
        mountReplayButtons();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else setTimeout(init, 30);
  }

  SL.V16Epilogue = {
    _ver: 1,
    play: play,
    close: close,
    isOpen: function () { return isOpen; },
    buildScenes: function (opts) { return buildScenes(gatherStoryData(opts || {})); }
  };
})();
/* V16_EPILOGUE_END */
