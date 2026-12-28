// Star Lineage DX - Phase 46 RPG Memorial/Boss/Zukan & Unified UX Polish Pro
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var W = window;
  var SL = (W.SL = W.SL || {});
  if (SL.V18Phase46RpgUxPro && SL.V18Phase46RpgUxPro._ver >= 1) return;

  var RPG_KEY = "sl_v18_phase46_rpg_v1";
  var UX_KEY = "sl_v18_phase46_ux_v1";
  var STYLE_ID = "v18-p46-rpgux-style";
  var LAUNCHER_BTN_ID = "v18-p46-launcher-btn";
  var LAUNCHER_MODAL_ID = "v18-p46-launcher-modal";
  var RPG_MODAL_ID = "v18-p46-rpg-modal";
  var BOSS_HUD_ID = "v18-p46-boss-hud";

  var MEMORIAL_QUESTS = [
    { id: "mq_g1_spark", gen: 1, title: "第1代：旅立ちの星図", crestName: "初星の紋章", reqType: "srlCycles", target: 1, storyExcerpt: "最初の旅人は、ちがいを見つける目が世界をひらく鍵だと星図に刻んだ。" },
    { id: "mq_g1_bond", gen: 1, title: "第1代：対話の灯火", crestName: "共鳴の灯紋", reqType: "collabCards", target: 1, storyExcerpt: "ひとりのひらめきが仲間の視点と重なったとき、暗闇に道しるべが灯った。" },
    { id: "mq_g2_compass", gen: 2, title: "第2代：受け継ぐ羅針盤", crestName: "探究の羅針紋", reqType: "bossBreaks", target: 1, storyExcerpt: "親から託された羅針盤は、弱点を見抜く『見方・考え方』で真の光を放つ。" },
    { id: "mq_g2_bridge", gen: 2, title: "第2代：知恵の架け橋", crestName: "架け橋の輝紋", reqType: "maxChain", target: 3, storyExcerpt: "連続する思考の鎖が、ばらばらだった知識をひとつの橋へと結びつけた。" },
    { id: "mq_g3_crown", gen: 3, title: "第3代：未来を拓く星冠", crestName: "自己調整の星冠", reqType: "srlBadges", target: 2, storyExcerpt: "自ら計画し振り返る力を得た第3代は、未知の空へと帆を張り上げた。" },
    { id: "mq_all_lineage", gen: 3, title: "三代統合：星渡りの大継承", crestName: "星渡り大継承の証", reqType: "memorialsClaimed", target: 3, storyExcerpt: "三代にわたり紡がれた知恵が共鳴し、学びの星海に新たな星座が誕生した。" }
  ];

  var ZUKAN_CATALOG = [
    { id: "zk_01", gen: 1, category: "星獣", name: "ヒカリフクロウ", rarity: "星屑", aspect: "compare", unlock: "starter", lore: "二つの星を比べ、わずかな色のちがいを見抜く夜明けの案内鳥。" },
    { id: "zk_02", gen: 1, category: "秘宝", name: "始まりの星図板", rarity: "星屑", aspect: "model", unlock: "starter", lore: "旅人の思考を図と線に写し取る、第1代ゆかりの石板。" },
    { id: "zk_03", gen: 1, category: "星獣", name: "ツナギキツネ", rarity: "輝星", aspect: "relation", unlock: "srl:1", lore: "過去の記憶と今の疑問を光の糸で結ぶ知恵の狐。" },
    { id: "zk_04", gen: 1, category: "仲間", name: "語らいのランタン精", rarity: "輝星", aspect: "multiview", unlock: "collab:1", lore: "友だちの工夫を聞くと温かい金色に輝く小さな灯りの精。" },
    { id: "zk_05", gen: 2, category: "星獣", name: "ナゼナゼカメレオン", rarity: "輝星", aspect: "cause", unlock: "break:1", lore: "原因と結果のつながりを見つけた瞬間、体色が虹色に変化する。" },
    { id: "zk_06", gen: 2, category: "秘宝", name: "見極めの双眼鏡", rarity: "輝星", aspect: "compare", unlock: "chain:2", lore: "強敵の弱点観点を見破る第2代の観測具。" },
    { id: "zk_07", gen: 2, category: "星獣", name: "チェインフェニックス", rarity: "継承秘宝", aspect: "metacog", unlock: "chain:3", lore: "3連続思考チェインの輝きに応えて舞い降りる伝説の星鳥。" },
    { id: "zk_08", gen: 2, category: "秘宝", name: "協働の共鳴ベル", rarity: "輝星", aspect: "multiview", unlock: "collab:2", lore: "ちがう視点を合わせたとき澄んだ和音を奏でる銀の鈴。" },
    { id: "zk_09", gen: 3, category: "秘宝", name: "自己調整の砂時計", rarity: "継承秘宝", aspect: "metacog", unlock: "srl:2", lore: "計画・実行・振り返りのリズムを整える第3代の羅針砂時計。" },
    { id: "zk_10", gen: 3, category: "星獣", name: "アストラルリヴァイア", rarity: "継承秘宝", aspect: "relation", unlock: "break:2", lore: "教科を越えて知識が結びついた海に現れる大星竜。" },
    { id: "zk_11", gen: 3, category: "秘宝", name: "三代継承の星冠", rarity: "継承秘宝", aspect: "model", unlock: "memorial:2", lore: "三代の記憶が刻まれ、学びの歩みを照らし続ける王冠。" },
    { id: "zk_12", gen: 3, category: "星獣", name: "星渡りの守護獅子", rarity: "継承秘宝", aspect: "cause", unlock: "memorial:3", lore: "迷った旅人に『思考の盾』を授け、再挑戦を支える守護獣。" }
  ];

  var DEFAULT_RPG_STATE = { version: 1, claimedMemorials: [], totalBreaks: 0, maxChain: 0, defeatedBossAspects: {}, unlockedZukan: ["zk_01", "zk_02"], updatedAt: "" };
  var DEFAULT_UX_STATE = { version: 1, compactTopbar: true, lastLauncherTab: "study", updatedAt: "" };
  var obsTimer = null;

  function nowIso() { return new Date().toISOString(); }
  function esc(str) {
    return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeGet(k) { try { return W.localStorage ? W.localStorage.getItem(k) : null; } catch (_) { return null; } }
  function safeSet(k, v) { try { if (W.localStorage) W.localStorage.setItem(k, v); return true; } catch (_) { return false; } }
  function safeParse(raw, fb) {
    if (!raw || typeof raw !== "string") return JSON.parse(JSON.stringify(fb));
    try { var p = JSON.parse(raw); return p && typeof p === "object" ? p : JSON.parse(JSON.stringify(fb)); }
    catch (_) { return JSON.parse(JSON.stringify(fb)); }
  }
  function isReducedMotion() {
    try {
      if (SL.V18Phase45Pro && SL.V18Phase45Pro.loadUdPrefs && SL.V18Phase45Pro.loadUdPrefs().reducedMotion) return true;
      if (typeof document !== "undefined" && document.documentElement && document.documentElement.classList && document.documentElement.classList.contains("v18-p44-eco")) return true;
    } catch (_) { void _; }
    return false;
  }
  function loadRpgState() {
    var st = safeParse(safeGet(RPG_KEY), DEFAULT_RPG_STATE);
    return { version: 1, claimedMemorials: Array.isArray(st.claimedMemorials) ? Array.from(new Set(st.claimedMemorials)) : [], totalBreaks: Math.max(0, Number(st.totalBreaks) || 0), maxChain: Math.max(0, Number(st.maxChain) || 0), defeatedBossAspects: st.defeatedBossAspects && typeof st.defeatedBossAspects === "object" ? st.defeatedBossAspects : {}, unlockedZukan: Array.from(new Set(["zk_01", "zk_02"].concat(Array.isArray(st.unlockedZukan) ? st.unlockedZukan : []))), updatedAt: String(st.updatedAt || "") };
  }
  function saveRpgState(st) {
    var clean = { version: 1, claimedMemorials: Array.from(new Set(st.claimedMemorials || [])), totalBreaks: Math.max(0, Number(st.totalBreaks) || 0), maxChain: Math.max(0, Number(st.maxChain) || 0), defeatedBossAspects: st.defeatedBossAspects || {}, unlockedZukan: Array.from(new Set(["zk_01", "zk_02"].concat(st.unlockedZukan || []))), updatedAt: nowIso() };
    safeSet(RPG_KEY, JSON.stringify(clean)); return clean;
  }
  function mergeRpgState(a, b) {
    a = a || DEFAULT_RPG_STATE; b = b || DEFAULT_RPG_STATE;
    var aspects = Object.assign({}, a.defeatedBossAspects || {}), bAsp = b.defeatedBossAspects || {};
    for (var k in bAsp) if (Object.prototype.hasOwnProperty.call(bAsp, k)) aspects[k] = Math.max(Number(aspects[k]) || 0, Number(bAsp[k]) || 0);
    return { version: 1, claimedMemorials: Array.from(new Set([].concat(a.claimedMemorials || [], b.claimedMemorials || []))), totalBreaks: Math.max(Number(a.totalBreaks) || 0, Number(b.totalBreaks) || 0), maxChain: Math.max(Number(a.maxChain) || 0, Number(b.maxChain) || 0), defeatedBossAspects: aspects, unlockedZukan: Array.from(new Set(["zk_01", "zk_02"].concat(a.unlockedZukan || [], b.unlockedZukan || []))), updatedAt: nowIso() };
  }
  function loadUxPrefs() {
    var st = safeParse(safeGet(UX_KEY), DEFAULT_UX_STATE);
    return { version: 1, compactTopbar: st.compactTopbar !== false, lastLauncherTab: String(st.lastLauncherTab || "study"), updatedAt: String(st.updatedAt || "") };
  }
  function setUxPrefs(patch) {
    var next = Object.assign({}, loadUxPrefs(), patch || {}, { version: 1, updatedAt: nowIso() });
    safeSet(UX_KEY, JSON.stringify(next)); applyUxPrefs(next); return next;
  }
  function mergeUxState(a, b) {
    a = a || DEFAULT_UX_STATE; b = b || DEFAULT_UX_STATE;
    return (b.updatedAt || "") > (a.updatedAt || "") ? Object.assign({}, DEFAULT_UX_STATE, b) : Object.assign({}, DEFAULT_UX_STATE, a);
  }
  function applyUxPrefs(prefs) {
    var p = prefs || loadUxPrefs();
    if (typeof document !== "undefined" && document.documentElement && document.documentElement.classList) {
      document.documentElement.classList.toggle("v18-p46-compact-topbar", !!p.compactTopbar);
    }
    return p;
  }

  function collectRpgMetrics(override) {
    override = override || {};
    var rpg = loadRpgState(), srlSum = null;
    if (SL.V18Phase45Pro && SL.V18Phase45Pro.computeSrlSummary) { try { srlSum = SL.V18Phase45Pro.computeSrlSummary(); } catch (_) { void _; } }
    var col = SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro.loadCollabState ? SL.V18Phase46SchoolPro.loadCollabState() : { cards: [] };
    return {
      srlCycles: Number(override.srlCycles != null ? override.srlCycles : (srlSum && srlSum.totalCycles ? srlSum.totalCycles : 0)),
      srlBadges: Number(override.srlBadges != null ? override.srlBadges : (srlSum && srlSum.badgeCount ? srlSum.badgeCount : 0)),
      collabCards: Number(override.collabCards != null ? override.collabCards : (col.cards ? col.cards.length : 0)),
      bossBreaks: Number(override.bossBreaks != null ? override.bossBreaks : rpg.totalBreaks),
      maxChain: Number(override.maxChain != null ? override.maxChain : rpg.maxChain),
      memorialsClaimed: Number(override.memorialsClaimed != null ? override.memorialsClaimed : rpg.claimedMemorials.length)
    };
  }
  function evaluateMemorialQuests(metricsOverride) {
    var m = collectRpgMetrics(metricsOverride), rpg = loadRpgState();
    return MEMORIAL_QUESTS.map(function (q) {
      var cur = Number(m[q.reqType]) || 0;
      return { id: q.id, gen: q.gen, title: q.title, crestName: q.crestName, storyExcerpt: q.storyExcerpt, reqType: q.reqType, current: cur, target: q.target, ready: cur >= q.target, claimed: rpg.claimedMemorials.indexOf(q.id) >= 0 };
    });
  }
  function claimMemorialReward(questId, metricsOverride) {
    var list = evaluateMemorialQuests(metricsOverride), q = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === questId) { q = list[i]; break; }
    if (!q) return { ok: false, error: "クエストが見つかりません" };
    if (!q.ready) return { ok: false, error: "達成条件を満たしていません (" + q.current + "/" + q.target + ")" };
    var rpg = loadRpgState();
    if (rpg.claimedMemorials.indexOf(questId) < 0) rpg.claimedMemorials.push(questId);
    saveRpgState(rpg); evaluateZukanUnlocks(metricsOverride);
    return { ok: true, quest: q, crestName: q.crestName, storyExcerpt: q.storyExcerpt };
  }
  function createBossBreakSession(opts) {
    opts = opts || {};
    var maxShield = Math.max(2, Math.min(6, Number(opts.maxShield) || 3)), maxHp = Math.max(60, Number(opts.maxHp) || 120);
    return { bossId: String(opts.bossId || "boss_star_guardian"), bossName: String(opts.bossName || "星霧の試練王・アストラム"), weakAspect: String(opts.weakAspect || "compare"), maxShield: maxShield, shield: maxShield, maxHp: maxHp, bossHp: maxHp, chain: 0, broken: false, turns: 0, defeated: false };
  }
  function submitBossAnswer(session, answer) {
    if (!session || typeof session !== "object") return { ok: false, error: "セッションが不正です" };
    answer = answer || {}; session.turns = (Number(session.turns) || 0) + 1;
    var justBroken = false, shieldDmg = 0, hpDmg = 0, thinkingShield = false, hint = "";
    if (answer.correct) {
      session.chain = (Number(session.chain) || 0) + 1;
      var hitWeak = answer.aspect === session.weakAspect;
      shieldDmg = hitWeak ? 2 : 1;
      if (!session.broken) {
        session.shield = Math.max(0, session.shield - shieldDmg);
        if (session.shield === 0) { session.broken = true; justBroken = true; }
      }
      hpDmg = Math.round((session.broken ? 40 : 20) * (1 + Math.min(session.chain, 4) * 0.25) * (hitWeak ? 1.25 : 1));
      session.bossHp = Math.max(0, session.bossHp - hpDmg);
      if (session.bossHp === 0) session.defeated = true;
      var rpg = loadRpgState();
      if (justBroken) { rpg.totalBreaks += 1; rpg.defeatedBossAspects[session.weakAspect] = (Number(rpg.defeatedBossAspects[session.weakAspect]) || 0) + 1; }
      if (session.chain > rpg.maxChain) rpg.maxChain = session.chain;
      saveRpgState(rpg); evaluateZukanUnlocks();
      hint = justBroken ? "🌟 知恵ブレイク発動！大ダメージのチャンス！" : (hitWeak ? "✨ 弱点観点に命中！(x" + session.chain + ")" : "⚔️ 思考チェイン x" + session.chain);
    } else {
      session.chain = 0; thinkingShield = true;
      hint = "🛡️ 思考の盾が発動！『" + session.weakAspect + "』の視点で整理してみよう。";
    }
    return { ok: true, session: session, justBroken: justBroken, shieldDmg: shieldDmg, hpDmg: hpDmg, thinkingShield: thinkingShield, hint: hint };
  }
  function evaluateZukanUnlocks(metricsOverride) {
    var m = collectRpgMetrics(metricsOverride), rpg = loadRpgState(), set = {};
    rpg.unlockedZukan.forEach(function (id) { set[id] = true; });
    ZUKAN_CATALOG.forEach(function (z) {
      var ok = false;
      if (z.unlock === "starter") ok = true;
      else if (z.unlock.indexOf("srl:") === 0) ok = m.srlCycles >= Number(z.unlock.slice(4));
      else if (z.unlock.indexOf("collab:") === 0) ok = m.collabCards >= Number(z.unlock.slice(7));
      else if (z.unlock.indexOf("break:") === 0) ok = m.bossBreaks >= Number(z.unlock.slice(6));
      else if (z.unlock.indexOf("chain:") === 0) ok = m.maxChain >= Number(z.unlock.slice(6));
      else if (z.unlock.indexOf("memorial:") === 0) ok = m.memorialsClaimed >= Number(z.unlock.slice(9));
      if (ok) set[z.id] = true;
    });
    rpg.unlockedZukan = Object.keys(set); saveRpgState(rpg);
    return { unlockedIds: rpg.unlockedZukan, unlockedCount: rpg.unlockedZukan.length, total: ZUKAN_CATALOG.length, pct: Math.round((rpg.unlockedZukan.length / ZUKAN_CATALOG.length) * 100), reduceMotion: isReducedMotion(), entries: ZUKAN_CATALOG.map(function (item) { return Object.assign({}, item, { unlocked: !!set[item.id] }); }) };
  }

  function ensureStyles() {
    if (typeof document === "undefined" || !document.head || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style"); st.id = STYLE_ID;
    st.textContent = "html.v18-p46-compact-topbar .topbar-controls #v18-topbar-transfer-btn,html.v18-p46-compact-topbar .topbar-controls #v18-p45-ud-btn{display:none!important;}#v18-p46-launcher-btn{padding:6px 11px;border-radius:10px;border:1px solid #38bdf8;background:linear-gradient(135deg,#0284c7,#0f766e);color:#fff;font-weight:800;font-size:12px;cursor:pointer;white-space:nowrap;}.v18-p46-ux-bg{position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:10048;display:flex;align-items:center;justify-content:center;padding:12px;}.v18-p46-ux-box{width:min(760px,96vw);max-height:88dvh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;padding:14px 16px;}.v18-p46-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:8px;}.v18-p46-tile{padding:10px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#f8fafc;text-align:left;cursor:pointer;font-size:12.5px;}";
    document.head.appendChild(st);
  }
  function removeElById(id) {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(id);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return true; }
    return false;
  }
  function closeLauncherModal() { return removeElById(LAUNCHER_MODAL_ID); }
  function closeRpgModal() { return removeElById(RPG_MODAL_ID); }
  function closeAllPhase46Modals(exceptId) {
    if (exceptId !== LAUNCHER_MODAL_ID) closeLauncherModal();
    if (exceptId !== RPG_MODAL_ID) closeRpgModal();
    if (exceptId !== "v18-p46-family-collab-modal" && SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro.closeFamilyCollabModal) {
      try { SL.V18Phase46SchoolPro.closeFamilyCollabModal(); } catch (_) { void _; }
    }
    return true;
  }
  function ensureLauncherButton() {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles();
    if (document.getElementById(LAUNCHER_BTN_ID)) return true;
    var host = (document.querySelector && document.querySelector(".topbar-controls")) || document.body;
    var btn = document.createElement("button"); btn.id = LAUNCHER_BTN_ID; btn.type = "button"; btn.textContent = "🧭 総合メニュー";
    btn.setAttribute("aria-label", "Phase 46 統合クイックランチャー (Alt+L)");
    btn.addEventListener("click", function () { openLauncherModal(); });
    host.appendChild(btn); return true;
  }
  function openRpgModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles(); closeAllPhase46Modals(RPG_MODAL_ID); closeRpgModal();
    var tab = initialTab || "memorial", demoBoss = createBossBreakSession();
    var bg = document.createElement("div"); bg.id = RPG_MODAL_ID; bg.className = "v18-p46-ux-bg";
    var box = document.createElement("div"); box.className = "v18-p46-ux-box";
    function render() {
      var quests = evaluateMemorialQuests(), zukan = evaluateZukanUnlocks();
      while (box.firstChild) box.removeChild(box.firstChild);
      var mkTxt = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
      var mkBtn = function (id, txt) { var bt = document.createElement("button"); bt.type = "button"; bt.id = id; bt.textContent = txt; return bt; };
      var hd = document.createElement("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:8px;margin-bottom:8px;";
      var hdB = document.createElement("b"); hdB.textContent = "⚔️ 三代の系譜メモリアル・ブレイク道場・知恵図鑑";
      hd.appendChild(hdB); hd.appendChild(mkBtn("v18-p46-rpg-close", "✕ 閉じる")); box.appendChild(hd);
      var tabs = document.createElement("div"); tabs.style.cssText = "display:flex;gap:6px;margin-bottom:8px;";
      tabs.appendChild(mkBtn("v18-p46-rt-mem", "📜 メモリアル"));
      tabs.appendChild(mkBtn("v18-p46-rt-boss", "🛡️ ブレイク道場"));
      tabs.appendChild(mkBtn("v18-p46-rt-zukan", "📖 図鑑 (" + zukan.unlockedCount + "/" + zukan.total + ")"));
      box.appendChild(tabs);
      if (tab === "memorial") {
        for (var qi = 0; qi < quests.length; qi++) {
          var q = quests[qi];
          var qd = document.createElement("div"); qd.style.cssText = "padding:8px;margin:5px 0;border:1px solid #334155;border-radius:8px;";
          var qb = document.createElement("b"); qb.textContent = "第" + q.gen + "代 " + String(q.title || "");
          qd.appendChild(qb); qd.appendChild(mkTxt(" (" + q.current + "/" + q.target + ")"));
          var qs = document.createElement("div"); qs.textContent = String(q.storyExcerpt || ""); qd.appendChild(qs);
          box.appendChild(qd);
        }
      } else if (tab === "boss") {
        var bd = document.createElement("div");
        var bb = document.createElement("b"); bb.textContent = String(demoBoss.bossName || "");
        bd.appendChild(bb); bd.appendChild(mkTxt(" HP:" + demoBoss.bossHp + " 盾:" + demoBoss.shield + " 弱点:" + String(demoBoss.weakAspect || "")));
        var ba = document.createElement("div");
        ba.appendChild(mkBtn("v18-p46-boss-hit", "✨ 弱点正解")); ba.appendChild(mkBtn("v18-p46-boss-miss", "🛡️ 思考の盾"));
        var bl = document.createElement("div"); bl.id = "v18-p46-boss-log";
        bd.appendChild(ba); bd.appendChild(bl); box.appendChild(bd);
      } else {
        var zg = document.createElement("div"); zg.className = "v18-p46-grid";
        for (var zi = 0; zi < zukan.entries.length; zi++) {
          var ze = zukan.entries[zi];
          var zt = document.createElement("div"); zt.className = "v18-p46-tile";
          var zb = document.createElement("b"); zb.textContent = ze.unlocked ? String(ze.name || "") : "？？？";
          var zl = document.createElement("div"); zl.textContent = ze.unlocked ? String(ze.lore || "") : "条件達成で解放";
          zt.appendChild(zb); zt.appendChild(zl); zg.appendChild(zt);
        }
        box.appendChild(zg);
      }
      var cl = box.querySelector("#v18-p46-rpg-close"); if (cl) cl.addEventListener("click", closeRpgModal);
      var bM = box.querySelector("#v18-p46-rt-mem"); if (bM) bM.addEventListener("click", function () { tab = "memorial"; render(); });
      var bB = box.querySelector("#v18-p46-rt-boss"); if (bB) bB.addEventListener("click", function () { tab = "boss"; render(); });
      var bZ = box.querySelector("#v18-p46-rt-zukan"); if (bZ) bZ.addEventListener("click", function () { tab = "zukan"; render(); });
      var hit = box.querySelector("#v18-p46-boss-hit"); if (hit) hit.addEventListener("click", function () { var r = submitBossAnswer(demoBoss, { correct: true, aspect: demoBoss.weakAspect }); render(); var l = box.querySelector("#v18-p46-boss-log"); if (l) l.textContent = r.hint; });
      var miss = box.querySelector("#v18-p46-boss-miss"); if (miss) miss.addEventListener("click", function () { var r = submitBossAnswer(demoBoss, { correct: false }); render(); var l = box.querySelector("#v18-p46-boss-log"); if (l) l.textContent = r.hint; });
    }
    render(); bg.appendChild(box); document.body.appendChild(bg); return true;
  }
  function openLauncherModal(tab) {
    if (typeof document === "undefined" || !document.body) return false;
    ensureStyles(); closeAllPhase46Modals(LAUNCHER_MODAL_ID); closeLauncherModal();
    var ux = loadUxPrefs(), h = SL.V18Phase46SchoolPro ? SL.V18Phase46SchoolPro.inspectStorageHealth() : { usagePct: 0, status: "ok" };
    var bg = document.createElement("div"); bg.id = LAUNCHER_MODAL_ID; bg.className = "v18-p46-ux-bg";
    var box = document.createElement("div"); box.className = "v18-p46-ux-box";
    var mkTxt2 = function (s) { return typeof document.createTextNode === "function" ? document.createTextNode(String(s)) : (function () { var sp = document.createElement("span"); sp.textContent = String(s); return sp; })(); };
    var lHd = document.createElement("div"); lHd.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    var lTtl = document.createElement("b"); lTtl.textContent = "🧭 総合クイックランチャー (Alt+L)";
    var lCl = document.createElement("button"); lCl.type = "button"; lCl.id = "v18-p46-ln-close"; lCl.textContent = "✕ 閉じる";
    lHd.appendChild(lTtl); lHd.appendChild(lCl); box.appendChild(lHd);
    var lGrid = document.createElement("div"); lGrid.className = "v18-p46-grid";
    var mkTile = function (id, title, sub) {
      var bt = document.createElement("button"); bt.type = "button"; bt.className = "v18-p46-tile"; bt.id = id;
      var tb = document.createElement("b"); tb.textContent = title; bt.appendChild(tb); bt.appendChild(mkTxt2(sub)); return bt;
    };
    lGrid.appendChild(mkTile("v18-p46-go-fam", "🏠 家庭だより", "A4持ち帰り＆声かけ"));
    lGrid.appendChild(mkTile("v18-p46-go-col", "🤝 匿名協働", "SLC46共有＆SRL連動"));
    lGrid.appendChild(mkTile("v18-p46-go-rpg", "⚔️ 三代メモリアル", "ブレイク道場＆図鑑"));
    lGrid.appendChild(mkTile("v18-p46-go-ud", "♿ UD設定", "Alt+U"));
    lGrid.appendChild(mkTile("v18-p46-go-save", "💾 セーブ移行", "自動マージ"));
    lGrid.appendChild(mkTile("v18-p46-toggle-compact", "✨ トップバー整理: " + (ux.compactTopbar ? "ON" : "OFF"), "容量:" + String(h.usagePct) + "%"));
    box.appendChild(lGrid);
    var cl = box.querySelector("#v18-p46-ln-close"); if (cl) cl.addEventListener("click", closeLauncherModal);
    var gF = box.querySelector("#v18-p46-go-fam"); if (gF) gF.addEventListener("click", function () { if (SL.V18Phase46SchoolPro) SL.V18Phase46SchoolPro.openFamilyCollabModal("family"); });
    var gC = box.querySelector("#v18-p46-go-col"); if (gC) gC.addEventListener("click", function () { if (SL.V18Phase46SchoolPro) SL.V18Phase46SchoolPro.openFamilyCollabModal("collab"); });
    var gR = box.querySelector("#v18-p46-go-rpg"); if (gR) gR.addEventListener("click", function () { openRpgModal("memorial"); });
    var gU = box.querySelector("#v18-p46-go-ud"); if (gU) gU.addEventListener("click", function () { closeLauncherModal(); if (SL.V18Phase45Pro && SL.V18Phase45Pro.openUdModal) SL.V18Phase45Pro.openUdModal(); });
    var gS = box.querySelector("#v18-p46-go-save"); if (gS) gS.addEventListener("click", function () { closeLauncherModal(); if (SL.V18SaveTransfer && SL.V18SaveTransfer.openModal) SL.V18SaveTransfer.openModal(); });
    var tC = box.querySelector("#v18-p46-toggle-compact"); if (tC) tC.addEventListener("click", function () { setUxPrefs({ compactTopbar: !loadUxPrefs().compactTopbar }); openLauncherModal(tab); });
    bg.appendChild(box); document.body.appendChild(bg); return true;
  }
  function installSaveTransferHook() {
    if (!SL.V18SaveTransfer || typeof SL.V18SaveTransfer.importAllData !== "function") return false;
    if (SL.V18SaveTransfer._p46RpgUxMergeWrapped) return true;
    var orig = SL.V18SaveTransfer.importAllData;
    SL.V18SaveTransfer.importAllData = function (data, opts) {
      var prepared = data;
      if (!(opts && opts.overwrite) && data && data.localStorage && typeof data.localStorage === "object") {
        var nextLs = Object.assign({}, data.localStorage);
        if (nextLs[RPG_KEY]) nextLs[RPG_KEY] = JSON.stringify(mergeRpgState(loadRpgState(), safeParse(nextLs[RPG_KEY], DEFAULT_RPG_STATE)));
        if (nextLs[UX_KEY]) nextLs[UX_KEY] = JSON.stringify(mergeUxState(loadUxPrefs(), safeParse(nextLs[UX_KEY], DEFAULT_UX_STATE)));
        prepared = Object.assign({}, data, { localStorage: nextLs });
      }
      var res = orig.call(this, prepared, opts); applyUxPrefs(); return res;
    };
    SL.V18SaveTransfer._p46RpgUxMergeWrapped = true; return true;
  }
  function runPhase46SelfAudit() {
    var sa = SL.V18Phase46SchoolPro && SL.V18Phase46SchoolPro.runRuntimeSelfAudit ? SL.V18Phase46SchoolPro.runRuntimeSelfAudit() : { ok: false };
    var z = evaluateZukanUnlocks(), rpg = loadRpgState(), ux = loadUxPrefs();
    return { ok: !!SL.V18Phase46SchoolPro && !!sa.ok, schoolAudit: sa, zukanUnlocked: z.unlockedCount, zukanTotal: z.total, memorialClaimed: rpg.claimedMemorials.length, totalBreaks: rpg.totalBreaks, compactTopbar: ux.compactTopbar, reducedMotion: isReducedMotion() };
  }
  function installPerfDiagnosticsExtension() {
    if (!SL.V18PerfDiagnostics || typeof SL.V18PerfDiagnostics.collect !== "function") return false;
    if (SL.V18PerfDiagnostics._p46Extended) return true;
    var orig = SL.V18PerfDiagnostics.collect;
    SL.V18PerfDiagnostics.collect = function () { return Object.assign({}, orig.apply(this, arguments) || {}, { phase46: runPhase46SelfAudit() }); };
    SL.V18PerfDiagnostics._p46Extended = true; return true;
  }
  function handleKeyDown(ev) {
    if (!ev) return;
    if (ev.altKey && (ev.key === "l" || ev.key === "L")) {
      if (document.getElementById(LAUNCHER_MODAL_ID)) closeLauncherModal(); else openLauncherModal();
      if (ev.preventDefault) ev.preventDefault(); return;
    }
    if (ev.key !== "Escape") return;
    var t = ev.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    if (document.getElementById(RPG_MODAL_ID)) { closeRpgModal(); if (ev.stopPropagation) ev.stopPropagation(); }
    else if (document.getElementById(LAUNCHER_MODAL_ID)) { closeLauncherModal(); if (ev.stopPropagation) ev.stopPropagation(); }
  }
  function installHooks() {
    ensureStyles(); applyUxPrefs(); ensureLauncherButton(); installSaveTransferHook(); installPerfDiagnosticsExtension();
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("keydown", handleKeyDown, true);
    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body) {
      var obs = new MutationObserver(function () {
        if (document.hidden || obsTimer) return;
        obsTimer = setTimeout(function () { obsTimer = null; if (!document.getElementById(LAUNCHER_BTN_ID)) ensureLauncherButton(); }, 280);
      });
      try { obs.observe(document.body, { childList: true, subtree: false }); } catch (_) { void _; }
    }
  }

  SL.V18Phase46RpgUxPro = {
    _ver: 1, RPG_KEY: RPG_KEY, UX_KEY: UX_KEY, MEMORIAL_QUESTS: MEMORIAL_QUESTS, ZUKAN_CATALOG: ZUKAN_CATALOG, BOSS_HUD_ID: BOSS_HUD_ID,
    loadRpgState: loadRpgState, saveRpgState: saveRpgState, mergeRpgState: mergeRpgState,
    loadUxPrefs: loadUxPrefs, setUxPrefs: setUxPrefs, applyUxPrefs: applyUxPrefs, mergeUxState: mergeUxState,
    evaluateMemorialQuests: evaluateMemorialQuests, claimMemorialReward: claimMemorialReward,
    createBossBreakSession: createBossBreakSession, submitBossAnswer: submitBossAnswer, evaluateZukanUnlocks: evaluateZukanUnlocks,
    openLauncherModal: openLauncherModal, closeLauncherModal: closeLauncherModal, openRpgModal: openRpgModal, closeRpgModal: closeRpgModal,
    closeAllPhase46Modals: closeAllPhase46Modals, runPhase46SelfAudit: runPhase46SelfAudit,
    syncNow: function () { applyUxPrefs(); ensureLauncherButton(); installSaveTransferHook(); installPerfDiagnosticsExtension(); }
  };
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", installHooks, { once: true });
  else installHooks();
})();
