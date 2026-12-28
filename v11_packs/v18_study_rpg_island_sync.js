/* v18_study_rpg_island_sync.js - Phase 41 (v1): Home Study L1-L4 x RPG Titles/Buffs & Hoshizora Island EX Rewards/Deco Sync (Non-Destructive) */
(function () {
  "use strict";
  var SL = (typeof window !== "undefined" ? (window.SL = window.SL || {}) : (globalThis.SL = globalThis.SL || {}));
  if (SL.V18StudyRpgIslandSync && SL.V18StudyRpgIslandSync._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var SYNC_KEY = "sl_v18_inquiry_sync_v1";
  var STYLE_ID = "v18-p41-sync-style";
  var CARD_ID = "v18-p41-sync-card";
  var TOP_TITLE_ID = "v18-p41-top-title-badge";

  var MISSIONS = [
    {
      id: "inq_l2_first",
      icon: "🌱",
      name: "構造化のめばえ",
      desc: "家庭学習で到達段階 L2（構造化・関連付け）以上に到達しよう",
      check: function (m) { return m.l2PlusCount >= 1; },
      prog: function (m) { return Math.min(1, m.l2PlusCount) + " / 1"; },
      title: "🌱 構造化のめばえ",
      deco: { id: "deco_l2_stele", icon: "🪨", name: "構造化の星碑" },
      rpg: { gold: 400, items: [["特上かいふく草", 2]] },
      island: { bells: 1200, miles: 150 }
    },
    {
      id: "inq_l3_first",
      icon: "🔭",
      name: "探究の旅人",
      desc: "家庭学習で到達段階 L3（探究・自己調整）以上に到達しよう",
      check: function (m) { return m.l3PlusCount >= 1; },
      prog: function (m) { return Math.min(1, m.l3PlusCount) + " / 1"; },
      title: "🔭 探究の旅人",
      deco: { id: "deco_l3_scope", icon: "🔭", name: "探究の望遠鏡" },
      rpg: { gold: 800, items: [["星精の霊水", 2]] },
      island: { bells: 2500, miles: 300 }
    },
    {
      id: "inq_l4_first",
      icon: "👑",
      name: "総合発揮の賢者",
      desc: "家庭学習で最高到達段階 L4（総合的発揮）を達成しよう",
      check: function (m) { return m.l4Count >= 1; },
      prog: function (m) { return Math.min(1, m.l4Count) + " / 1"; },
      title: "👑 総合発揮の賢者",
      deco: { id: "deco_l4_monument", icon: "🏛️", name: "黄金の知恵モニュメント" },
      rpg: { gold: 1500, items: [["めぶきの葉", 2]] },
      island: { bells: 5000, miles: 500 }
    },
    {
      id: "inq_growth_2",
      icon: "📈",
      name: "のびゆく挑戦者",
      desc: "前回より成長（グロース加点）を合計2回達成しよう",
      check: function (m) { return m.growthCount >= 2; },
      prog: function (m) { return Math.min(2, m.growthCount) + " / 2"; },
      title: "📈 のびゆく挑戦者",
      deco: { id: "deco_growth_tree", icon: "🌳", name: "成長の若木プランター" },
      rpg: { gold: 600, items: [["特上かいふく草", 3]] },
      island: { bells: 1800, miles: 200 }
    },
    {
      id: "inq_reason_2",
      icon: "🔗",
      name: "根拠をつなぐ者",
      desc: "理由や根拠をつなげた論証チェーンを合計2回達成しよう",
      check: function (m) { return m.reasoningCount >= 2; },
      prog: function (m) { return Math.min(2, m.reasoningCount) + " / 2"; },
      title: "🔗 根拠をつなぐ者",
      deco: { id: "deco_reason_scale", icon: "⚖️", name: "論証の天秤オブジェ" },
      rpg: { gold: 900, items: [["星精の霊水", 2]] },
      island: { bells: 2400, miles: 250 }
    },
    {
      id: "inq_subjects_3",
      icon: "🌈",
      name: "多教科の探究者",
      desc: "3教科以上で家庭学習ノートを提出しよう",
      check: function (m) { return m.uniqueSubjects >= 3; },
      prog: function (m) { return Math.min(3, m.uniqueSubjects) + " / 3教科"; },
      title: "🌈 多教科の探究者",
      deco: { id: "deco_rainbow_arch", icon: "🌈", name: "七色の学びアーチ" },
      rpg: { gold: 1000, items: [["めぶきの葉", 1]] },
      island: { bells: 3000, miles: 300 }
    },
    {
      id: "inq_seed_use_1",
      icon: "✨",
      name: "問いの種をまく人",
      desc: "「1行ヒント」または「問いの種」を1回以上コピーして次へ生かそう",
      check: function (m) { return m.seedCopyCount >= 1; },
      prog: function (m) { return Math.min(1, m.seedCopyCount) + " / 1"; },
      title: "✨ 問いの種をまく人",
      deco: { id: "deco_seed_lantern", icon: "🏮", name: "問いの種のランタン" },
      rpg: { gold: 500, items: [["特上かいふく草", 2]] },
      island: { bells: 1500, miles: 180 }
    },
    {
      id: "inq_l3_streak_3",
      icon: "🌟",
      name: "星渡りの知恵継承者",
      desc: "到達段階 L3 以上を合計3回達成しよう",
      check: function (m) { return m.l3PlusCount >= 3; },
      prog: function (m) { return Math.min(3, m.l3PlusCount) + " / 3"; },
      title: "🌟 星渡りの知恵継承者",
      deco: { id: "deco_star_observatory", icon: "🌠", name: "星渡りの大天文台ミニチュア" },
      rpg: { gold: 2200, items: [["めぶきの葉", 3], ["星精の霊水", 3]] },
      island: { bells: 7000, miles: 700 }
    }
  ];

  var isMutating = false;
  var scheduledTimer = null;
  var rootObserver = null;
  var lastCardSig = "";
  var lastStatusMsg = "";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function playSE(name) {
    try {
      if (SL.Audio && typeof SL.Audio.se === "function") SL.Audio.se(name);
      else if (SL.V14StudyPark && typeof SL.V14StudyPark.playSE === "function") SL.V14StudyPark.playSE(name);
    } catch (e) { void e; }
  }

  function toReadable(text, gradeNum) {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.toGradeReadableText === "function") {
      try { return iq.toGradeReadableText(String(text || ""), gradeNum || 5); } catch (e) { void e; }
    }
    return String(text || "");
  }

  function defaultStore() {
    return {
      claimed: {},
      unlockedTitles: [],
      equippedTitle: "",
      unlockedDecos: [],
      seedCopyCount: 0,
      updatedAt: 0
    };
  }

  function loadStore() {
    var base = defaultStore();
    try {
      if (typeof localStorage === "undefined") return base;
      var raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;
      return {
        claimed: parsed.claimed && typeof parsed.claimed === "object" ? parsed.claimed : {},
        unlockedTitles: Array.isArray(parsed.unlockedTitles) ? parsed.unlockedTitles : [],
        equippedTitle: typeof parsed.equippedTitle === "string" ? parsed.equippedTitle : "",
        unlockedDecos: Array.isArray(parsed.unlockedDecos) ? parsed.unlockedDecos : [],
        seedCopyCount: Number(parsed.seedCopyCount || 0) || 0,
        updatedAt: Number(parsed.updatedAt || 0) || 0
      };
    } catch (e) {
      return base;
    }
  }

  function saveStore(st) {
    try {
      if (typeof localStorage === "undefined") return false;
      st.updatedAt = Date.now();
      localStorage.setItem(SYNC_KEY, JSON.stringify(st));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadPortfolioRecords() {
    if (SL.V18StudyPortfolioTeacherPro && typeof SL.V18StudyPortfolioTeacherPro.loadRecords === "function") {
      try {
        var r = SL.V18StudyPortfolioTeacherPro.loadRecords();
        if (Array.isArray(r)) return r;
      } catch (e) { void e; }
    }
    try {
      if (typeof localStorage === "undefined") return [];
      var raw = localStorage.getItem(PORTFOLIO_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function levelNum(lv) {
    var k = String(lv || "L1").toUpperCase().trim();
    if (k === "L4") return 4;
    if (k === "L3") return 3;
    if (k === "L2") return 2;
    return 1;
  }

  function collectInquiryMetrics() {
    var recs = loadPortfolioRecords();
    var st = loadStore();
    var l2Plus = 0, l3Plus = 0, l4 = 0, growth = 0, reason = 0;
    var subMap = {};
    var latestGrade = 5;

    recs.forEach(function (r) {
      if (!r || typeof r !== "object") return;
      var n = levelNum(r.attainmentLevel);
      if (n >= 2) l2Plus++;
      if (n >= 3) l3Plus++;
      if (n >= 4) l4++;
      if (Number(r.growthBonus || 0) > 0) growth++;
      if (r.reasoningChain) reason++;
      if (r.subject) subMap[String(r.subject)] = true;
      if (r.gradeNum) latestGrade = Number(r.gradeNum) || 5;
    });

    return {
      totalNotes: recs.length,
      l2PlusCount: l2Plus,
      l3PlusCount: l3Plus,
      l4Count: l4,
      growthCount: growth,
      reasoningCount: reason,
      uniqueSubjects: Object.keys(subMap).length,
      seedCopyCount: st.seedCopyCount,
      gradeNum: latestGrade
    };
  }

  function getSnapshot() {
    var m = collectInquiryMetrics();
    var st = loadStore();
    var claimableCount = 0;
    var claimedCount = 0;

    var missions = MISSIONS.map(function (ms) {
      var done = !!ms.check(m);
      var claimed = !!(st.claimed && st.claimed[ms.id]);
      if (done && !claimed) claimableCount++;
      if (claimed) claimedCount++;
      return {
        id: ms.id,
        icon: ms.icon,
        name: ms.name,
        desc: ms.desc,
        prog: ms.prog(m),
        done: done,
        claimed: claimed,
        title: ms.title,
        deco: ms.deco,
        rpg: ms.rpg,
        island: ms.island
      };
    });

    var bonusPct = Math.min(12, claimedCount * 1.5);
    var bonusMult = Number((1 + bonusPct / 100).toFixed(3));

    return {
      metrics: m,
      missions: missions,
      claimableCount: claimableCount,
      claimedCount: claimedCount,
      bonusPct: bonusPct,
      bonusMult: bonusMult,
      unlockedTitles: st.unlockedTitles.slice(),
      equippedTitle: st.equippedTitle,
      unlockedDecos: st.unlockedDecos.slice()
    };
  }

  function recordSeedCopy() {
    var st = loadStore();
    st.seedCopyCount = (Number(st.seedCopyCount || 0) || 0) + 1;
    saveStore(st);
    scheduleSync();
    return st.seedCopyCount;
  }

  function equipTitle(titleStr) {
    var st = loadStore();
    var t = String(titleStr || "");
    if (t && st.unlockedTitles.indexOf(t) < 0) return false;
    st.equippedTitle = t;
    saveStore(st);
    syncTopBadges();
    scheduleSync();
    return true;
  }

  function grantIslandRewards(bells, miles) {
    var granted = [];
    try {
      if (SL.V16Island) {
        if (bells > 0 && typeof SL.V16Island.grantReward === "function") {
          SL.V16Island.grantReward("bells", bells);
          granted.push("🔔" + bells + "ほしベル");
        }
        var idata = typeof SL.V16Island.getData === "function" ? SL.V16Island.getData() : null;
        if (idata && miles > 0) {
          idata.miles = (Number(idata.miles || 0) || 0) + miles;
          if (typeof SL.V16Island.grantReward === "function") {
            // trigger save cleanly with 0 bells if needed
            SL.V16Island.grantReward("bells", 0);
          }
          granted.push("🎫" + miles + "マイル");
        }
      }
    } catch (e) { void e; }
    return granted;
  }

  function claimMission(id) {
    var ms = null;
    for (var i = 0; i < MISSIONS.length; i++) {
      if (MISSIONS[i].id === id) { ms = MISSIONS[i]; break; }
    }
    if (!ms) return { ok: false, msg: "対象ミッションが見つかりません。" };
    var st = loadStore();
    if (st.claimed[id]) return { ok: false, msg: "すでに受け取り済みです。" };
    var m = collectInquiryMetrics();
    if (!ms.check(m)) return { ok: false, msg: "まだ達成条件を満たしていません。" };

    st.claimed[id] = Date.now();
    if (ms.title && st.unlockedTitles.indexOf(ms.title) < 0) {
      st.unlockedTitles.push(ms.title);
      if (!st.equippedTitle) st.equippedTitle = ms.title;
    }
    if (ms.deco && !st.unlockedDecos.some(function (d) { return d && d.id === ms.deco.id; })) {
      st.unlockedDecos.push({ id: ms.deco.id, icon: ms.deco.icon, name: ms.deco.name, at: Date.now() });
    }
    saveStore(st);

    var notes = [];
    try {
      if (SL.State) {
        if (ms.rpg && ms.rpg.gold && typeof SL.State.addGold === "function") {
          SL.State.addGold(ms.rpg.gold);
          notes.push("💰" + ms.rpg.gold + "G");
        }
        if (ms.rpg && Array.isArray(ms.rpg.items) && typeof SL.State.addItem === "function") {
          ms.rpg.items.forEach(function (pair) {
            SL.State.addItem(pair[0], pair[1]);
            notes.push("🎒" + pair[0] + "×" + pair[1]);
          });
        }
      }
    } catch (e) { void e; }

    if (ms.island) {
      var islNotes = grantIslandRewards(ms.island.bells || 0, ms.island.miles || 0);
      notes = notes.concat(islNotes);
    }
    if (ms.title) notes.push("🏅称号「" + ms.title + "」");
    if (ms.deco) notes.push("🏝️記念デコ「" + ms.deco.name + "」");

    playSE("ok");
    lastStatusMsg = "🎉 『" + ms.name + "』達成報酬を獲得！ " + notes.join(" / ");
    syncTopBadges();
    scheduleSync();
    return { ok: true, msg: lastStatusMsg, rewards: notes };
  }

  function claimAllReady() {
    var snap = getSnapshot();
    var count = 0;
    snap.missions.forEach(function (ms) {
      if (ms.done && !ms.claimed) {
        var r = claimMission(ms.id);
        if (r.ok) count++;
      }
    });
    if (count > 0) {
      lastStatusMsg = "🎉 未受取の探究連動ミッション " + count + "件をまとめて受け取りました！";
    } else {
      lastStatusMsg = "受け取り可能なミッションはありません。";
    }
    return { ok: count > 0, count: count, msg: lastStatusMsg };
  }

  function installSynergyMultHook() {
    try {
      if (SL.StudySynergy && typeof SL.StudySynergy.getRpgRewardMult === "function" && !SL.StudySynergy._p41Wrapped) {
        var orig = SL.StudySynergy.getRpgRewardMult;
        SL.StudySynergy.getRpgRewardMult = function () {
          var base = orig.apply(SL.StudySynergy, arguments) || { expMult: 1, goldMult: 1 };
          var snap = getSnapshot();
          var extra = snap.bonusPct / 100;
          return {
            expMult: Number(Math.min(1.65, (Number(base.expMult || 1) + extra)).toFixed(3)),
            goldMult: Number(Math.min(1.60, (Number(base.goldMult || 1) + extra)).toFixed(3))
          };
        };
        SL.StudySynergy._p41Wrapped = true;
      }
    } catch (e) { void e; }
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v18-p41-card{margin-top:10px;padding:12px;border-radius:12px;background:linear-gradient(135deg,rgba(30,41,59,.94),rgba(49,46,129,.82));border:1px solid rgba(250,204,21,.45);color:#f8fafc;}",
      ".v18-p41-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;}",
      ".v18-p41-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin-top:8px;}",
      ".v18-p41-item{padding:8px 10px;border-radius:9px;background:rgba(15,23,42,.72);border:1px solid rgba(148,163,184,.3);display:flex;flex-direction:column;gap:4px;}",
      ".v18-p41-item.ready{border-color:#facc15;box-shadow:0 0 10px rgba(250,204,21,.22);}",
      ".v18-p41-item.claimed{border-color:rgba(74,222,128,.45);opacity:.86;}",
      ".v18-p41-btn{appearance:none;border:none;border-radius:7px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;background:#ca8a04;color:#fff;}",
      ".v18-p41-btn.sec{background:#334155;color:#f8fafc;}",
      ".v18-p41-btn:disabled{opacity:.45;cursor:not-allowed;}",
      ".v18-p41-pills{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;}",
      ".v18-p41-pill{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,.7);border:1px solid rgba(148,163,184,.4);color:#e2e8f0;}",
      ".v18-p41-top-title{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:rgba(202,138,4,.24);border:1px solid rgba(250,204,21,.6);color:#fef08a;font-size:11px;font-weight:700;margin-left:6px;white-space:nowrap;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function syncTopBadges() {
    if (typeof document === "undefined") return;
    var snap = getSnapshot();
    var synBtn = document.getElementById("btn-top-synergy");
    if (synBtn) {
      var baseText = "🌟 学び連動";
      synBtn.textContent = snap.claimableCount > 0 ? (baseText + " (" + snap.claimableCount + ")") : baseText;
    }
    if (synBtn && synBtn.parentElement) {
      var badge = document.getElementById(TOP_TITLE_ID);
      if (snap.equippedTitle) {
        ensureStyles();
        if (!badge) {
          badge = document.createElement("span");
          badge.id = TOP_TITLE_ID;
          badge.className = "v18-p41-top-title";
          synBtn.parentElement.insertBefore(badge, synBtn.nextSibling);
        }
        badge.textContent = snap.equippedTitle;
      } else if (badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
      }
    }
  }

  function syncPortfolioSyncCard(body) {
    if (!body) return;
    var gotoBtn = body.querySelector("[data-p39-goto-note]");
    if (!gotoBtn) {
      lastCardSig = "";
      return;
    }
    var firstCard = gotoBtn.closest ? gotoBtn.closest(".v18-p39-card") : gotoBtn.parentNode;
    var pfRoot = firstCard && firstCard.parentNode ? firstCard.parentNode : body;
    if (!pfRoot) return;

    var snap = getSnapshot();
    var sig = [
      snap.metrics.totalNotes,
      snap.metrics.seedCopyCount,
      snap.claimedCount,
      snap.claimableCount,
      snap.equippedTitle,
      lastStatusMsg
    ].join("|");

    var existing = pfRoot.querySelector("#" + CARD_ID);
    if (existing && sig === lastCardSig) return;

    ensureStyles();
    isMutating = true;
    try {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var card = document.createElement("div");
      card.id = CARD_ID;
      card.className = "v18-p41-card";
      var gNum = snap.metrics.gradeNum || 5;

      var mkEl = function (tag, cls, css, text) {
        var el = document.createElement(tag);
        if (cls) el.className = cls;
        if (css) el.style.cssText = css;
        if (text !== undefined && text !== null) el.textContent = String(text);
        return el;
      };
      var head = mkEl("div", "v18-p41-head");
      var headLeft = mkEl("div");
      headLeft.appendChild(mkEl("strong", "", "font-size:14px;color:#fde047;", "🌟 " + toReadable("本編RPG・ほしぞら島 探究連動ミッション", gNum)));
      headLeft.appendChild(mkEl("div", "", "font-size:11px;color:#cbd5e1;margin-top:2px;", "達成数：" + snap.claimedCount + " / " + snap.missions.length + "（RPG EXP・G 連動ボーナス：+" + snap.bonusPct + "%）"));
      head.appendChild(headLeft);

      var headRight = mkEl("div", "", "display:flex;align-items:center;gap:6px;flex-wrap:wrap;");
      headRight.appendChild(mkEl("span", "", "font-size:11px;color:#fde047;", "装備称号："));
      if (snap.unlockedTitles.length) {
        var sel = mkEl("select", "", "background:#0f172a;color:#fef08a;border:1px solid rgba(250,204,21,.5);border-radius:7px;padding:4px 8px;font-size:11.5px;");
        sel.id = "v18-p41-title-sel";
        var emptyOpt = mkEl("option", "", "", "称号なし");
        emptyOpt.value = "";
        sel.appendChild(emptyOpt);
        snap.unlockedTitles.forEach(function (t) {
          var opt = mkEl("option", "", "", t);
          opt.value = t;
          if (t === snap.equippedTitle) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", function () { equipTitle(sel.value); });
        headRight.appendChild(sel);
      } else {
        headRight.appendChild(mkEl("span", "", "font-size:11px;color:#94a3b8;", "ミッション達成で称号解放"));
      }
      var allBtn = mkEl("button", "v18-p41-btn", "", "🎁 未受取 " + snap.claimableCount + "件を一括受取");
      allBtn.type = "button";
      allBtn.id = "v18-p41-claim-all";
      if (snap.claimableCount === 0) allBtn.disabled = true;
      allBtn.addEventListener("click", function () {
        claimAllReady();
        lastCardSig = "";
        syncPortfolioSyncCard(body);
      });
      headRight.appendChild(allBtn);
      head.appendChild(headRight);
      card.appendChild(head);

      if (lastStatusMsg) {
        card.appendChild(mkEl("div", "", "font-size:11.5px;color:#4ade80;margin-bottom:6px;", lastStatusMsg));
      }

      var grid = mkEl("div", "v18-p41-grid");
      snap.missions.forEach(function (ms) {
        var cls = ms.claimed ? "claimed" : (ms.done ? "ready" : "");
        var item = mkEl("div", cls ? ("v18-p41-item " + cls) : "v18-p41-item");
        var row = mkEl("div", "", "display:flex;justify-content:space-between;align-items:center;gap:6px;");
        row.appendChild(mkEl("strong", "", "font-size:12.5px;color:#fde047;", ms.icon + " " + ms.name));
        if (ms.claimed) {
          row.appendChild(mkEl("span", "", "font-size:11px;color:#4ade80;font-weight:700;", "✅ 受取済"));
        } else if (ms.done) {
          var cBtn = mkEl("button", "v18-p41-btn", "", "🎁 報酬を受け取る");
          cBtn.type = "button";
          cBtn.setAttribute("data-p41-claim", String(ms.id));
          cBtn.addEventListener("click", function () {
            claimMission(ms.id);
            lastCardSig = "";
            syncPortfolioSyncCard(body);
          });
          row.appendChild(cBtn);
        } else {
          row.appendChild(mkEl("span", "", "font-size:11px;color:#94a3b8;", "進行中：" + ms.prog));
        }
        item.appendChild(row);
        item.appendChild(mkEl("div", "", "font-size:11px;color:#cbd5e1;", toReadable(ms.desc, gNum)));
        item.appendChild(mkEl("div", "", "font-size:10.5px;color:#7dd3fc;", "報酬：RPG " + ms.rpg.gold + "G / 島 " + ms.island.bells + "ベル・" + ms.island.miles + "マイル / " + ms.deco.icon + ms.deco.name));
        grid.appendChild(item);
      });
      card.appendChild(grid);

      var decoWrap = mkEl("div", "", "margin-top:8px;font-size:11.5px;color:#cbd5e1;");
      decoWrap.appendChild(mkEl("strong", "", "", "🏝️ 解放済み ほしぞら島 記念デコ："));
      var pills = mkEl("div", "v18-p41-pills");
      if (snap.unlockedDecos.length) {
        snap.unlockedDecos.forEach(function (d) {
          pills.appendChild(mkEl("span", "v18-p41-pill", "", d.icon + " " + d.name));
        });
      } else {
        pills.appendChild(mkEl("span", "", "font-size:11px;color:#94a3b8;", "まだ解放されていません"));
      }
      decoWrap.appendChild(pills);
      card.appendChild(decoWrap);
      pfRoot.appendChild(card);

      lastCardSig = sig;
    } finally {
      isMutating = false;
    }
  }

  function syncNow() {
    if (isMutating || typeof document === "undefined") return;
    installSynergyMultHook();
    syncTopBadges();
    var modal = document.getElementById("v14-study-park-modal");
    if (!modal) return;
    var body = modal.querySelector(".v14-pk-body");
    if (body) {
      if (!body._p41Observed && typeof MutationObserver !== "undefined") {
        body._p41Observed = true;
        new MutationObserver(function () { if (!isMutating) scheduleSync(); }).observe(body, { childList: true, subtree: true });
      }
      syncPortfolioSyncCard(body);
    }
  }

  function scheduleSync() {
    if (isMutating) return;
    if (scheduledTimer) clearTimeout(scheduledTimer);
    scheduledTimer = setTimeout(function () {
      scheduledTimer = null;
      syncNow();
    }, 60);
  }

  function installHooks() {
    installSynergyMultHook();
    if (typeof document !== "undefined" && document.body && !document._p41CopyBound) {
      document.addEventListener("click", function (ev) {
        var t = ev && ev.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-p39-copy]") || t.closest("[data-p38-copy]")) {
          recordSeedCopy();
        }
      }, true);
      document._p41CopyBound = true;
    }
    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body && !rootObserver) {
      rootObserver = new MutationObserver(function () {
        if (!isMutating) scheduleSync();
      });
      rootObserver.observe(document.body, { childList: true, subtree: false });
    }
    syncNow();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", installHooks);
    } else {
      installHooks();
    }
  } else {
    installHooks();
  }

  SL.V18StudyRpgIslandSync = {
    _ver: 1,
    SYNC_KEY: SYNC_KEY,
    MISSIONS: MISSIONS,
    loadStore: loadStore,
    collectInquiryMetrics: collectInquiryMetrics,
    getSnapshot: getSnapshot,
    recordSeedCopy: recordSeedCopy,
    equipTitle: equipTitle,
    claimMission: claimMission,
    claimAllReady: claimAllReady,
    syncNow: syncNow,
    installHooks: installHooks
  };
})();
/* V18_STUDY_RPG_ISLAND_SYNC_END */
