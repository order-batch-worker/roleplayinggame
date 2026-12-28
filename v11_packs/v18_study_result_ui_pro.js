/* v18_study_result_ui_pro.js - Phase 38 (v1): Visual L1-L4 Attainment Ribbon, Growth/Skill Chips, 1-Line Notebook Scaffold Card & Inquiry Seed UI (Non-Destructive) */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18StudyResultUIPro && SL.V18StudyResultUIPro._ver >= 1) return;

  var STYLE_ID = "v18-p38-study-result-style";
  var RIBBON_CLASS = "v18-p38-ribbon";
  var ACTION_CLASS = "v18-p38-action-grid";
  var TEACHER_CLASS = "v18-p38-teacher-bar";

  var isPatching = false;
  var scheduledTimer = null;
  var bodyObserver = null;
  var rootObserver = null;
  var observedBodyEl = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toReadable(text, gradeNum) {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.toGradeReadableText === "function") {
      return iq.toGradeReadableText(String(text || ""), gradeNum || 5);
    }
    return String(text || "");
  }

  function ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      ".v18-p38-ribbon{margin:10px 0 10px;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(15,23,42,.88),rgba(30,58,138,.55));border:1.5px solid rgba(96,165,250,.55);box-shadow:0 4px 16px rgba(2,6,23,.35);}" +
      ".v18-p38-ribbon-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}" +
      ".v18-p38-badge{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font-weight:900;font-size:13.5px;letter-spacing:.02em;border:1.5px solid transparent;}" +
      ".v18-p38-badge.lv-L4{background:linear-gradient(135deg,#f59e0b,#fde047);color:#451a03;border-color:#fef08a;box-shadow:0 0 12px rgba(250,204,21,.45);}" +
      ".v18-p38-badge.lv-L3{background:linear-gradient(135deg,#10b981,#34d399);color:#022c22;border-color:#a7f3d0;box-shadow:0 0 10px rgba(52,211,153,.35);}" +
      ".v18-p38-badge.lv-L2{background:linear-gradient(135deg,#0284c7,#38bdf8);color:#082f49;border-color:#bae6fd;}" +
      ".v18-p38-badge.lv-L1{background:linear-gradient(135deg,#475569,#64748b);color:#f8fafc;border-color:#cbd5e1;}" +
      ".v18-p38-ladder{display:flex;align-items:center;gap:4px;flex-wrap:wrap;}" +
      ".v18-p38-step{padding:2px 8px;border-radius:6px;font-size:11px;font-weight:800;background:rgba(15,23,42,.65);color:#94a3b8;border:1px solid rgba(148,163,184,.3);}" +
      ".v18-p38-step.done{background:rgba(56,189,248,.22);color:#bae6fd;border-color:rgba(56,189,248,.55);}" +
      ".v18-p38-step.current{background:#fef08a;color:#1e293b;border-color:#facc15;transform:scale(1.04);}" +
      ".v18-p38-desc{margin-top:6px;font-size:12px;color:#e2e8f0;line-height:1.5;}" +
      ".v18-p38-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}" +
      ".v18-p38-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:800;border:1px solid rgba(148,163,184,.4);background:rgba(15,23,42,.72);color:#e2e8f0;}" +
      ".v18-p38-chip.growth{background:rgba(14,165,233,.28);border-color:#38bdf8;color:#e0f2fe;}" +
      ".v18-p38-chip.chain{background:rgba(16,185,129,.25);border-color:#34d399;color:#d1fae5;}" +
      ".v18-p38-chip.verify{background:rgba(168,85,247,.28);border-color:#c084fc;color:#f3e8ff;}" +
      ".v18-p38-chip.photo{background:rgba(59,130,246,.26);border-color:#60a5fa;color:#dbeafe;}" +
      ".v18-p38-chip.guard{background:rgba(245,158,11,.28);border-color:#fbbf24;color:#fef3c7;}" +
      ".v18-p38-kw-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:7px;padding-top:7px;border-top:1px dashed rgba(148,163,184,.3);font-size:11.5px;color:#cbd5e1;}" +
      ".v18-p38-kw{padding:2px 7px;border-radius:6px;background:rgba(52,211,153,.18);border:1px solid rgba(52,211,153,.45);color:#a7f3d0;font-weight:700;font-size:11px;}" +
      ".v18-p38-kw.srl{background:rgba(250,204,21,.16);border-color:rgba(250,204,21,.45);color:#fef08a;}" +
      ".v18-p38-action-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:10px;}" +
      ".v18-p38-card{border-radius:11px;padding:11px 12px;display:flex;flex-direction:column;gap:7px;}" +
      ".v18-p38-card.scaffold{background:linear-gradient(160deg,rgba(120,53,15,.42),rgba(30,41,59,.88));border:1.5px solid rgba(250,204,21,.62);}" +
      ".v18-p38-card.seed{background:linear-gradient(160deg,rgba(6,78,59,.45),rgba(30,41,59,.88));border:1.5px solid rgba(52,211,153,.62);}" +
      ".v18-p38-card-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;}" +
      ".v18-p38-card-title{font-size:13px;font-weight:900;}" +
      ".v18-p38-card.scaffold .v18-p38-card-title{color:#fde047;}" +
      ".v18-p38-card.seed .v18-p38-card-title{color:#6ee7b7;}" +
      ".v18-p38-mini-tag{padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:rgba(15,23,42,.65);color:#e2e8f0;border:1px solid rgba(148,163,184,.35);}" +
      ".v18-p38-note-quote{padding:9px 11px;border-radius:8px;background:rgba(15,23,42,.78);border-left:4px solid #facc15;color:#fef9c3;font-size:13px;font-weight:700;line-height:1.6;}" +
      ".v18-p38-seed-quote{padding:9px 11px;border-radius:8px;background:rgba(15,23,42,.78);border-left:4px solid #34d399;color:#dcfce7;font-size:13px;font-weight:700;line-height:1.6;}" +
      ".v18-p38-guard-note{font-size:11.5px;color:#fde68a;line-height:1.45;}" +
      ".v18-p38-card-foot{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:auto;}" +
      ".v18-p38-copy-btn{padding:4px 10px;border-radius:7px;border:1px solid #facc15;background:rgba(250,204,21,.18);color:#fef9c3;font-size:11.5px;font-weight:800;cursor:pointer;}" +
      ".v18-p38-copy-btn:hover{background:rgba(250,204,21,.32);}" +
      ".v18-p38-teacher-bar{margin-top:9px;padding:7px 10px;border-radius:9px;background:rgba(15,23,42,.68);border:1px solid rgba(148,163,184,.3);font-size:11.5px;color:#cbd5e1;}" +
      ".v18-p38-teacher-bar summary{cursor:pointer;font-weight:800;color:#93c5fd;outline:none;}" +
      ".v18-p38-teacher-body{margin-top:6px;line-height:1.55;color:#e2e8f0;}" +
      ".v14-pk-adv-grid.v18-p38-superseded{display:none !important;}";
    (document.head || document.documentElement).appendChild(st);
  }

  /* P67_5DOMAIN_RESULT_UI */
  function axisLabel(axisKey, tier) {
    var k = String(axisKey || "");
    if (k === "d1" || k === "s3") return "① めあて・課題えらび";
    if (k === "d2" || k === "s1") return "② 学び方・ノートの工夫";
    if (k === "d3" || k === "s2") return "③ 自分の言葉で説明・理解";
    if (k === "d4") return "④ 授業・仲間・生活とつなぐ";
    return "⑤ ふり返り・次の一手";
  }

  function extractDom5FromRes(res) {
    var r = res || {};
    if (Number(r.domain5Scale) === 1000) {
      if (r.domain5Scores && r.domain5Scores.d1 != null) {
        return {
          d1: Number(r.domain5Scores.d1 || 0),
          d2: Number(r.domain5Scores.d2 || 0),
          d3: Number(r.domain5Scores.d3 || 0),
          d4: Number(r.domain5Scores.d4 || 0),
          d5: Number(r.domain5Scores.d5 || 0)
        };
      }
      if (r.d1 != null && r.d5 != null) {
        return { d1: Number(r.d1 || 0), d2: Number(r.d2 || 0), d3: Number(r.d3 || 0), d4: Number(r.d4 || 0), d5: Number(r.d5 || 0) };
      }
    }
    var sc = r.scores || { s1: r.s1 || 0, s2: r.s2 || 0, s3: r.s3 || 0, s4: r.s4 || 0 };
    var s1 = Number(sc.s1 || 0), s2 = Number(sc.s2 || 0), s3 = Number(sc.s3 || 0), s4 = Number(sc.s4 || 0);
    return {
      d1: Math.max(0, Math.min(1000, Math.round(((s1 * 0.55 + s3 * 0.45) / 25) * 1000))),
      d2: Math.max(0, Math.min(1000, Math.round(((s1 * 0.65 + s4 * 0.35) / 25) * 1000))),
      d3: Math.max(0, Math.min(1000, Math.round(((s2 * 0.50 + s3 * 0.50) / 25) * 1000))),
      d4: Math.max(0, Math.min(1000, Math.round(((s2 * 0.55 + s4 * 0.45) / 25) * 1000))),
      d5: Math.max(0, Math.min(1000, Math.round((s4 / 25) * 1000)))
    };
  }

  function copyTextSafe(text) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
      }
    } catch (_) { void _; }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      if (typeof document === "undefined" || !document.body) return false;
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = typeof document.execCommand === "function" ? document.execCommand("copy") : false;
      document.body.removeChild(ta);
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  function buildRibbonHtml(res) {
    var p37 = SL.V18StudyInquiryNextCurriculum;
    var lv = res.attainmentLevel || "L1";
    var gradeNum = res.gradeNum || 5;
    var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));
    var lvOrder = ["L1", "L2", "L3", "L4"];
    var curIdx = Math.max(0, lvOrder.indexOf(lv));
    var lvMap = (p37 && p37.ATTAINMENT_LEVELS) || {};
    var lvMeta = lvMap[lv] || { code: lv, title: res.attainmentLabel || "", easyTitle: res.attainmentLabel || "", desc: "", easyDesc: "" };

    var iconMap = { L4: "🏆", L3: "🌟", L2: "✨", L1: "🌱" };
    var badgeLabel = res.attainmentLabelDisplay || toReadable(lv + "：" + (tier === "low" ? lvMeta.easyTitle : lvMeta.title), gradeNum);
    var descText = toReadable(tier === "low" ? (lvMeta.easyDesc || lvMeta.desc) : lvMeta.desc, gradeNum);

    var ladderHtml = lvOrder.map(function (code, idx) {
      var cls = idx === curIdx ? "v18-p38-step current" : (idx < curIdx ? "v18-p38-step done" : "v18-p38-step");
      return '<span class="' + cls + '">' + code + '</span>';
    }).join('<span style="color:#64748b;font-size:10px;">▶</span>');

    var chips = [];
    if ((res.growthBonus || 0) > 0) {
      chips.push('<span class="v18-p38-chip growth">🌱 ' + esc(toReadable(tier === "low" ? "まえより のびたよ！(＋3点)" : "前回比グロース ＋3点！", gradeNum)) + '</span>');
    }
    if (res.reasoningChain) {
      chips.push('<span class="v18-p38-chip chain">🔗 ' + esc(toReadable(tier === "low" ? "といと わけが つながったよ" : "論証チェーン成立", gradeNum)) + '</span>');
    }
    if (res.aiVerifyHits && res.aiVerifyHits.length > 0) {
      chips.push('<span class="v18-p38-chip verify">🔍 ' + esc(toReadable(tier === "low" ? "じぶんで たしかめられたよ" : "情報・AI検証スキル", gradeNum)) + '</span>');
    }
    if (res.photoFairnessAdjusted) {
      chips.push('<span class="v18-p38-chip photo">📸 ' + esc(toReadable(tier === "low" ? "ノートの くふうを しっかり 見たよ" : "ノート構造 公平評価ON", gradeNum)) + '</span>');
    }
    if (res.wordStuffingGuard) {
      chips.push('<span class="v18-p38-chip guard">📝 ' + esc(toReadable(tier === "low" ? "ことばを つなげて ぶんで かいてみよう" : "ことばをつなげて文で説明してみよう", gradeNum)) + '</span>');
    }

    var kwPills = [];
    var t2 = Array.isArray(res.tier2Hits) ? res.tier2Hits : [];
    for (var i = 0; i < Math.min(4, t2.length); i++) {
      kwPills.push('<span class="v18-p38-kw">◆ ' + esc(t2[i]) + '</span>');
    }
    var srl = res.srlLayerHits || {};
    var srlList = [].concat(srl.l3 || [], srl.l2 || [], srl.l4 || []);
    for (var j = 0; j < Math.min(3, srlList.length); j++) {
      kwPills.push('<span class="v18-p38-kw srl">★ ' + esc(srlList[j]) + '</span>');
    }

    var kwRowHtml = kwPills.length > 0
      ? '<div class="v18-p38-kw-row"><span>' + esc(toReadable(tier === "low" ? "みつけた いい ことば：" : "輝いていた概念・学び方：", gradeNum)) + '</span>' + kwPills.join("") + '</div>'
      : "";

    return (
      '<div class="v18-p38-ribbon-top">' +
      '  <span class="v18-p38-badge lv-' + esc(lv) + '">' + (iconMap[lv] || "⭐") + ' ' + esc(badgeLabel) + '</span>' +
      '  <div class="v18-p38-ladder" aria-label="到達段階ステップ">' + ladderHtml + '</div>' +
      '</div>' +
      (descText ? '<div class="v18-p38-desc">' + esc(descText) + '</div>' : '') +
      (chips.length ? '<div class="v18-p38-chips">' + chips.join("") + '</div>' : '') +
      kwRowHtml
    );
  }

  function buildActionGridHtml(res) {
    var gradeNum = res.gradeNum || 5;
    var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));
    var d5Map = extractDom5FromRes(res);
    var weakDomKey = res.weakestDomain5 || ["d1", "d2", "d3", "d4", "d5"].reduce(function (best, k) {
      return d5Map[k] < d5Map[best] ? k : best;
    }, "d1");
    var weakName = axisLabel(weakDomKey, tier);
    var scafTitle = toReadable(tier === "low" ? "✏️ ノートに かける 1ぎょうヒント" : "✏️ ノートにそのまま書ける1行ヒント", gradeNum);
    var weakTag = toReadable(tier === "low" ? "のびしろ：" + weakName : "伸びしろ：" + weakName, gradeNum);
    var seedTitle = toReadable(tier === "low" ? "💡 つぎに つながる「といの たね」" : "💡 次につながる「問いの種」", gradeNum);
    var copyLabel = toReadable(tier === "low" ? "📋 この 1ぎょうを コピーする" : "📋 1行ヒントをコピー", gradeNum);
    var scaffoldText = res.scaffoldTemplate || res.improveAdvice || "";
    var seedText = res.inquirySeed || res.challengeAdvice || "";
    var guardMsg = res.wordStuffingGuard
      ? '<div class="v18-p38-guard-note">' + esc(toReadable(tier === "low" ? "だいじな ことばを たくさん しっているね！つぎは したの ぶんを まねして つなげてみよう。" : "大事な言葉をたくさん知っていますね！次は下の1行を参考に、言葉をつなげて文にしてみよう。", gradeNum)) + '</div>'
      : "";

    return (
      '<div class="v18-p38-card scaffold">' +
      '  <div class="v18-p38-card-hd">' +
      '    <span class="v18-p38-card-title">' + esc(scafTitle) + '</span>' +
      '    <span class="v18-p38-mini-tag">' + esc(weakTag) + '</span>' +
      '  </div>' +
      guardMsg +
      '  <div class="v18-p38-note-quote">' + esc(scaffoldText) + '</div>' +
      '  <div class="v18-p38-card-foot">' +
      '    <button type="button" class="v18-p38-copy-btn" data-p38-copy="1">' + esc(copyLabel) + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="v18-p38-card seed">' +
      '  <div class="v18-p38-card-hd">' +
      '    <span class="v18-p38-card-title">' + esc(seedTitle) + '</span>' +
      '    <span class="v18-p38-mini-tag">' + esc(res.subject || "") + '</span>' +
      '  </div>' +
      '  <div class="v18-p38-seed-quote">' + esc(seedText) + '</div>' +
      '</div>'
    );
  }

  function buildTeacherBarHtml(res) {
    var d5 = extractDom5FromRes(res);
    var guards = (res.guardFlags && res.guardFlags.length) ? res.guardFlags.join(", ") : "なし";
    var t2Str = (res.tier2Hits && res.tier2Hits.length) ? res.tier2Hits.slice(0, 6).join("・") : "（未検出）";
    return (
      '<summary>👩‍🏫 先生・保護者向け 見取りメモ（タップで開閉）</summary>' +
      '<div class="v18-p38-teacher-body">' +
      '  <div><strong>見取りメモ：</strong>' + esc(res.teacherMemo || "") + '</div>' +
      '  <div><strong>詳細指標：</strong>到達 ' + esc(res.attainmentLevel || "L1") + '（' + esc(res.attainmentLabel || "") + '） ／ ①:' + d5.d1 + '・②:' + d5.d2 + '・③:' + d5.d3 + '・④:' + d5.d4 + '・⑤:' + d5.d5 + '（各1000点・合計' + (d5.d1 + d5.d2 + d5.d3 + d5.d4 + d5.d5) + '/5000÷50＝ランク） ／ 前回比成長: +' + (res.growthBonus || 0) + ' ／ ガード: ' + esc(guards) + '</div>' +
      '  <div><strong>検出中核概念(Tier2)：</strong>' + esc(t2Str) + '</div>' +
      '</div>'
    );
  }

  function fillRibbonDom(ribbon, res) {
    var p37 = SL.V18StudyInquiryNextCurriculum;
    var lv = res.attainmentLevel || "L1";
    var gradeNum = res.gradeNum || 5;
    var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));
    var lvOrder = ["L1", "L2", "L3", "L4"];
    var curIdx = Math.max(0, lvOrder.indexOf(lv));
    var lvMap = (p37 && p37.ATTAINMENT_LEVELS) || {};
    var lvMeta = lvMap[lv] || { code: lv, title: res.attainmentLabel || "", easyTitle: res.attainmentLabel || "", desc: "", easyDesc: "" };
    var iconMap = { L4: "🏆", L3: "🌟", L2: "✨", L1: "🌱" };
    var badgeLabel = res.attainmentLabelDisplay || toReadable(lv + "：" + (tier === "low" ? lvMeta.easyTitle : lvMeta.title), gradeNum);
    var descText = toReadable(tier === "low" ? (lvMeta.easyDesc || lvMeta.desc) : lvMeta.desc, gradeNum);
    var top = document.createElement("div"); top.className = "v18-p38-ribbon-top";
    var badge = document.createElement("span"); badge.className = "v18-p38-badge lv-" + String(lv); badge.textContent = (iconMap[lv] || "⭐") + " " + String(badgeLabel);
    var ladder = document.createElement("div"); ladder.className = "v18-p38-ladder"; ladder.setAttribute("aria-label", "到達段階ステップ");
    lvOrder.forEach(function (code, idx) {
      if (idx > 0) { var ar = document.createElement("span"); ar.style.cssText = "color:#64748b;font-size:10px;"; ar.textContent = "▶"; ladder.appendChild(ar); }
      var st = document.createElement("span"); st.className = idx === curIdx ? "v18-p38-step current" : (idx < curIdx ? "v18-p38-step done" : "v18-p38-step"); st.textContent = code; ladder.appendChild(st);
    });
    top.appendChild(badge); top.appendChild(ladder); ribbon.appendChild(top);
    if (descText) { var descEl = document.createElement("div"); descEl.className = "v18-p38-desc"; descEl.textContent = descText; ribbon.appendChild(descEl); }
    var chipDefs = [];
    if ((res.growthBonus || 0) > 0) chipDefs.push(["growth", "🌱 " + toReadable(tier === "low" ? "まえより のびたよ！(＋3点)" : "前回比グロース ＋3点！", gradeNum)]);
    if (res.reasoningChain) chipDefs.push(["chain", "🔗 " + toReadable(tier === "low" ? "といと わけが つながったよ" : "論証チェーン成立", gradeNum)]);
    if (res.aiVerifyHits && res.aiVerifyHits.length > 0) chipDefs.push(["verify", "🔍 " + toReadable(tier === "low" ? "じぶんで たしかめられたよ" : "情報・AI検証スキル", gradeNum)]);
    if (res.photoFairnessAdjusted) chipDefs.push(["photo", "📸 " + toReadable(tier === "low" ? "ノートの くふうを しっかり 見たよ" : "ノート構造 公平評価ON", gradeNum)]);
    if (res.wordStuffingGuard) chipDefs.push(["guard", "📝 " + toReadable(tier === "low" ? "ことばを つなげて ぶんで かいてみよう" : "ことばをつなげて文で説明してみよう", gradeNum)]);
    if (chipDefs.length) {
      var chipsEl = document.createElement("div"); chipsEl.className = "v18-p38-chips";
      chipDefs.forEach(function (cd) { var sp = document.createElement("span"); sp.className = "v18-p38-chip " + cd[0]; sp.textContent = cd[1]; chipsEl.appendChild(sp); });
      ribbon.appendChild(chipsEl);
    }
    var kwItems = [];
    var t2 = Array.isArray(res.tier2Hits) ? res.tier2Hits : [];
    for (var i = 0; i < Math.min(4, t2.length); i++) kwItems.push(["v18-p38-kw", "◆ " + String(t2[i])]);
    var srl = res.srlLayerHits || {};
    var srlList = [].concat(srl.l3 || [], srl.l2 || [], srl.l4 || []);
    for (var j = 0; j < Math.min(3, srlList.length); j++) kwItems.push(["v18-p38-kw srl", "★ " + String(srlList[j])]);
    if (kwItems.length > 0) {
      var kwRow = document.createElement("div"); kwRow.className = "v18-p38-kw-row";
      var kwLbl = document.createElement("span"); kwLbl.textContent = toReadable(tier === "low" ? "みつけた いい ことば：" : "輝いていた概念・学び方：", gradeNum); kwRow.appendChild(kwLbl);
      kwItems.forEach(function (ki) { var sp = document.createElement("span"); sp.className = ki[0]; sp.textContent = ki[1]; kwRow.appendChild(sp); });
      ribbon.appendChild(kwRow);
    }
  }

  function fillActionGridDom(actionGrid, res) {
    var gradeNum = res.gradeNum || 5;
    var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));
    var d5Map = extractDom5FromRes(res);
    var weakDomKey = res.weakestDomain5 || ["d1", "d2", "d3", "d4", "d5"].reduce(function (best, k) { return d5Map[k] < d5Map[best] ? k : best; }, "d1");
    var weakName = axisLabel(weakDomKey, tier);
    var scafTitle = toReadable(tier === "low" ? "✏️ ノートに かける 1ぎょうヒント" : "✏️ ノートにそのまま書ける1行ヒント", gradeNum);
    var weakTag = toReadable(tier === "low" ? "のびしろ：" + weakName : "伸びしろ：" + weakName, gradeNum);
    var seedTitle = toReadable(tier === "low" ? "💡 つぎに つながる「といの たね」" : "💡 次につながる「問いの種」", gradeNum);
    var copyLabel = toReadable(tier === "low" ? "📋 この 1ぎょうを コピーする" : "📋 1行ヒントをコピー", gradeNum);
    var scaffoldText = res.scaffoldTemplate || res.improveAdvice || "";
    var seedText = res.inquirySeed || res.challengeAdvice || "";
    var c1 = document.createElement("div"); c1.className = "v18-p38-card scaffold";
    var hd1 = document.createElement("div"); hd1.className = "v18-p38-card-hd";
    var t1 = document.createElement("span"); t1.className = "v18-p38-card-title"; t1.textContent = scafTitle;
    var m1 = document.createElement("span"); m1.className = "v18-p38-mini-tag"; m1.textContent = weakTag;
    hd1.appendChild(t1); hd1.appendChild(m1); c1.appendChild(hd1);
    if (res.wordStuffingGuard) {
      var gn = document.createElement("div"); gn.className = "v18-p38-guard-note";
      gn.textContent = toReadable(tier === "low" ? "だいじな ことばを たくさん しっているね！つぎは したの ぶんを まねして つなげてみよう。" : "大事な言葉をたくさん知っていますね！次は下の1行を参考に、言葉をつなげて文にしてみよう。", gradeNum);
      c1.appendChild(gn);
    }
    var nq = document.createElement("div"); nq.className = "v18-p38-note-quote"; nq.textContent = String(scaffoldText); c1.appendChild(nq);
    var ft1 = document.createElement("div"); ft1.className = "v18-p38-card-foot";
    var cp = document.createElement("button"); cp.type = "button"; cp.className = "v18-p38-copy-btn"; cp.setAttribute("data-p38-copy", "1"); cp.textContent = copyLabel;
    ft1.appendChild(cp); c1.appendChild(ft1); actionGrid.appendChild(c1);
    var c2 = document.createElement("div"); c2.className = "v18-p38-card seed";
    var hd2 = document.createElement("div"); hd2.className = "v18-p38-card-hd";
    var t2 = document.createElement("span"); t2.className = "v18-p38-card-title"; t2.textContent = seedTitle;
    var m2 = document.createElement("span"); m2.className = "v18-p38-mini-tag"; m2.textContent = String(res.subject || "");
    hd2.appendChild(t2); hd2.appendChild(m2); c2.appendChild(hd2);
    var sq = document.createElement("div"); sq.className = "v18-p38-seed-quote"; sq.textContent = String(seedText); c2.appendChild(sq);
    actionGrid.appendChild(c2);
  }

  function fillTeacherBarDom(teacherBar, res) {
    var d5 = extractDom5FromRes(res);
    var guards = (res.guardFlags && res.guardFlags.length) ? res.guardFlags.join(", ") : "なし";
    var t2Str = (res.tier2Hits && res.tier2Hits.length) ? res.tier2Hits.slice(0, 6).join("・") : "（未検出）";
    var sm = document.createElement("summary"); sm.textContent = "👩\u200d🏫 先生・保護者向け 見取りメモ（タップで開閉）"; teacherBar.appendChild(sm);
    var bd = document.createElement("div"); bd.className = "v18-p38-teacher-body";
    var addRow = function (lbl, val) {
      var d = document.createElement("div"); var s = document.createElement("strong"); s.textContent = lbl;
      d.appendChild(s); d.appendChild(document.createTextNode(String(val))); bd.appendChild(d);
    };
    addRow("見取りメモ：", res.teacherMemo || "");
    addRow("詳細指標：", "到達 " + String(res.attainmentLevel || "L1") + "（" + String(res.attainmentLabel || "") + "） ／ ①:" + d5.d1 + "・②:" + d5.d2 + "・③:" + d5.d3 + "・④:" + d5.d4 + "・⑤:" + d5.d5 + "（各1000点・合計" + (d5.d1 + d5.d2 + d5.d3 + d5.d4 + d5.d5) + "/5000÷50＝ランク） ／ 前回比成長: +" + (res.growthBonus || 0) + " ／ ガード: " + guards);
    addRow("検出中核概念(Tier2)：", t2Str);
    teacherBar.appendChild(bd);
  }

  function enhanceResultBox(evBox, res) {
    if (!evBox || !res || !res.attainmentLevel) return false;
    var renderKey = String(res.hash || "") + "|" + String(res.rank || 0) + "|" + String(res.attainmentLevel || "") + "|" + String(res.growthBonus || 0);
    if (evBox.getAttribute && evBox.getAttribute("data-p38-rendered") === renderKey) {
      return false;
    }

    ensureStyles();
    isPatching = true;
    try {
      var oldNodes = evBox.querySelectorAll("." + RIBBON_CLASS + ", ." + ACTION_CLASS + ", ." + TEACHER_CLASS);
      for (var i = 0; i < oldNodes.length; i++) {
        if (oldNodes[i] && oldNodes[i].parentNode) oldNodes[i].parentNode.removeChild(oldNodes[i]);
      }

      var ribbon = document.createElement("div");
      ribbon.className = RIBBON_CLASS;
      fillRibbonDom(ribbon, res);

      var grid2 = evBox.querySelector(".v14-pk-grid2");
      if (grid2 && grid2.parentNode === evBox) {
        evBox.insertBefore(ribbon, grid2);
      } else {
        evBox.appendChild(ribbon);
      }

      var actionGrid = document.createElement("div");
      actionGrid.className = ACTION_CLASS;
      fillActionGridDom(actionGrid, res);

      var copyBtn = actionGrid.querySelector('[data-p38-copy="1"]');
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          var txt = res.scaffoldTemplate || res.improveAdvice || "";
          copyTextSafe(txt).then(function (ok) {
            var doneLabel = toReadable((res.gradeNum || 5) <= 2 ? "✅ コピーしたよ！" : "✅ コピーしました！", res.gradeNum || 5);
            copyBtn.textContent = ok ? doneLabel : "📋 テキストを選択してコピーしてください";
          });
        });
      }

      var oldAdv = evBox.querySelector(".v14-pk-adv-grid");
      if (oldAdv) {
        if (oldAdv.classList) oldAdv.classList.add("v18-p38-superseded");
        if (oldAdv.parentNode === evBox) {
          evBox.insertBefore(actionGrid, oldAdv.nextSibling);
        } else {
          evBox.appendChild(actionGrid);
        }
      } else {
        evBox.appendChild(actionGrid);
      }

      var teacherBar = document.createElement("details");
      teacherBar.className = TEACHER_CLASS;
      fillTeacherBarDom(teacherBar, res);
      evBox.appendChild(teacherBar);

      if (evBox.setAttribute) evBox.setAttribute("data-p38-rendered", renderKey);
      return true;
    } finally {
      isPatching = false;
    }
  }

  function syncNow() {
    if (isPatching || typeof document === "undefined") return false;
    var p37 = SL.V18StudyInquiryNextCurriculum;
    var res = p37 && typeof p37.getLastEvaluation === "function" ? p37.getLastEvaluation() : null;
    if (!res) return false;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) return false;
    var evBox = modal.querySelector(".v14-pk-ev-box");
    if (!evBox) return false;
    return enhanceResultBox(evBox, res);
  }

  function scheduleSync() {
    if (isPatching) return;
    if (scheduledTimer) return;
    scheduledTimer = setTimeout(function () {
      scheduledTimer = null;
      attachBodyObserverIfReady();
      syncNow();
    }, 35);
  }

  function attachBodyObserverIfReady() {
    if (typeof document === "undefined" || typeof MutationObserver !== "function") return;
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) return;
    var body = modal.querySelector(".v14-pk-body");
    if (!body || body === observedBodyEl) return;
    if (bodyObserver) {
      try { bodyObserver.disconnect(); } catch (_) { void _; }
    }
    observedBodyEl = body;
    bodyObserver = new MutationObserver(function () {
      if (isPatching) return;
      scheduleSync();
    });
    bodyObserver.observe(body, { childList: true, subtree: false });
  }

  function installObserversAndHooks() {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.sendRecordToSheetIfConnected === "function" && !iq._p38ResultUiHooked) {
      var prevSend = iq.sendRecordToSheetIfConnected;
      iq.sendRecordToSheetIfConnected = function (payload) {
        var prom = prevSend(payload);
        if (prom && typeof prom.then === "function") {
          return prom.then(function (r) {
            scheduleSync();
            return r;
          });
        }
        scheduleSync();
        return prom;
      };
      iq._p38ResultUiHooked = true;
    }

    if (typeof document !== "undefined" && typeof MutationObserver === "function" && !rootObserver && document.body) {
      rootObserver = new MutationObserver(function () {
        if (isPatching) return;
        attachBodyObserverIfReady();
        if (document.getElementById("v14-study-park-modal")) scheduleSync();
      });
      rootObserver.observe(document.body, { childList: true, subtree: false });
    }
    attachBodyObserverIfReady();
    syncNow();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installObserversAndHooks);
    } else {
      installObserversAndHooks();
    }
  }

  SL.V18StudyResultUIPro = {
    _ver: 1,
    syncNow: syncNow,
    enhanceResultBox: enhanceResultBox,
    buildRibbonHtml: buildRibbonHtml,
    buildActionGridHtml: buildActionGridHtml,
    buildTeacherBarHtml: buildTeacherBarHtml,
    installObserversAndHooks: installObserversAndHooks
  };
})();
/* V18_STUDY_RESULT_UI_PRO_END */
