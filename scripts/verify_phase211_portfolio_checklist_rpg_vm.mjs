import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";

// [1] 自己AST監査（新規スクリプトの違反0件を確認）
const auditRes = spawnSync(process.execPath, ["scripts/sec_ast_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const audit = JSON.parse(auditRes.stdout);
const selfHits = audit.findings.filter(
  (x) => x.file === "scripts/verify_phase211_portfolio_checklist_rpg_vm.mjs"
);
assert.equal(selfHits.length, 0, `Phase 211 VM script has AST findings: ${JSON.stringify(selfHits)}`);

function createMiniDoc() {
  function mkEl(tag) {
    return {
      tagName: String(tag || "div").toUpperCase(),
      id: "",
      className: "",
      textContent: "",
      value: "",
      style: {},
      attrs: {},
      children: [],
      parentNode: null,
      get firstChild() { return this.children[0] || null; },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
      appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
      removeChild(c) {
        const i = this.children.indexOf(c);
        if (i >= 0) { this.children.splice(i, 1); c.parentNode = null; }
        return c;
      },
      addEventListener() {},
      removeEventListener() {},
    };
  }
  return {
    head: mkEl("head"),
    body: mkEl("body"),
    readyState: "complete",
    addEventListener() {},
    removeEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement: mkEl,
  };
}

const store = new Map();
const rpgState = { gold: 100, party: [{ name: "勇者", exp: 50 }], items: [], dirty: false };

globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(String(k), String(v)); },
  removeItem: (k) => { store.delete(k); },
  clear: () => { store.clear(); },
};
globalThis.document = createMiniDoc();
globalThis.SL = {
  State: {
    get: () => rpgState,
    addGold: (g) => { rpgState.gold += g; },
    addExp: (e) => { rpgState.party[0].exp += e; },
    addItem: (name, n) => { rpgState.items.push({ name, n }); },
    markDirty: () => { rpgState.dirty = true; },
  },
};

const _si = globalThis.setInterval;
const _st = globalThis.setTimeout;
globalThis.setInterval = () => 0;
globalThis.setTimeout = () => 0;
const req = createRequire(import.meta.url);
req("../v11_packs/v23_home_study_multipage_report_pdf.js");
req("../v11_packs/v19_explore_growth.js");
globalThis.setInterval = _si;
globalThis.setTimeout = _st;

const g = globalThis.SL.V23P207SubmissionGuard;
const hub = globalThis.SL.V23P211PortfolioHub;
const link = globalThis.SL.V19P211StudyLinkage;
assert.ok(g && hub && link, "Phase 211 exports must exist");

// [2] 提出台帳データを3日連続・3教科・氏名付きで投入
globalThis.localStorage.setItem("sl_p207_submit_ledger_v1", JSON.stringify([
  { id: "r1", fp: "fp1", serialNo: 1, pageNo: 1, subject: "国語", authorName: "山田太郎", rank: 52, level: "L2", ymd: "2026-12-28", jpShort: "12/28 18:00", jpFull: "2026年12月28日 18:00" },
  { id: "r2", fp: "fp2", serialNo: 2, pageNo: 1, subject: "算数・数学", authorName: "山田太郎", rank: 68, level: "L3", ymd: "2026-12-29", jpShort: "12/29 19:00", jpFull: "2026年12月29日 19:00" },
  { id: "r3", fp: "fp3", serialNo: 3, pageNo: 1, subject: "理科", authorName: "鈴木花子", rank: 78, level: "L4", ymd: "2026-12-30", jpShort: "12/30 20:00", jpFull: "2026年12月30日 20:00" },
]));
globalThis.localStorage.setItem("sl_p135_srl_history_v1", JSON.stringify({
  records: [{ serialNo: 1, total: 2600 }, { serialNo: 2, total: 3400 }, { serialNo: 3, total: 3900 }],
  maruCount: 2,
}));

// 領域C: 注釈（お気に入り・要確認・振り返りメモ）＋数式インジェクション防御テスト
hub.setAnnotation(1, { needsReview: true, memo: "=SUM(A1:A2) 漢字を見直す" });
hub.setAnnotation(3, { favorite: true, memo: "実験の予想と結果が整理できた" });
assert.equal(hub.getAnnotation(1).needsReview, true);
assert.equal(hub.getAnnotation(3).favorite, true);

// 領域A: ポートフォリオ集計・CSV・A4縦/横印刷DOM
const summary = hub.computePortfolioSummary();
assert.equal(summary.totalCount, 3);
assert.equal(summary.avgRank, 66);
assert.equal(summary.maxRank, 78);
assert.equal(summary.currentStreak, 3);
assert.equal(summary.longestStreak, 3);
assert.equal(summary.coveredSubjects, 3);
assert.equal(summary.missingSubjects.length, 7);
assert.equal(summary.favCount, 1);
assert.equal(summary.reviewCount, 1);
assert.equal(summary.memoCount, 2);
assert.ok(summary.growthDelta > 0, "後半ランク上昇を検知できること");

const portCsv = hub.buildPortfolioCsv(summary);
assert.equal(portCsv.charCodeAt(0), 0xFEFF, "Portfolio CSV must start with UTF-8 BOM");
assert.ok(portCsv.includes("算数・数学"), "Portfolio CSV includes subject rows");

const pDocPort = createMiniDoc();
hub.buildPortfolioPrintDom(pDocPort, summary, "portrait");
assert.ok(pDocPort.head.children[0].textContent.includes("size:A4 portrait"));
const pDocLand = createMiniDoc();
hub.buildPortfolioPrintDom(pDocLand, summary, "landscape");
assert.ok(pDocLand.head.children[0].textContent.includes("size:A4 landscape"));

// 領域B: 教員・保護者向け提出チェック＆再挑戦一覧フィルタ・CSV・A4印刷DOM
const chkAll = hub.filterCheckRecords({ period: "all", subject: "all", authorQuery: "", flag: "all" });
assert.equal(chkAll.records.length, 3);
assert.equal(chkAll.retryList.length, 1, "R52/要確認のNO1のみ再挑戦推奨");
assert.equal(chkAll.missingSubjects.length, 7);

const chkByAuthor = hub.filterCheckRecords({ period: "all", subject: "all", authorQuery: "山田", flag: "all" });
assert.equal(chkByAuthor.records.length, 2);
const chkRetry = hub.filterCheckRecords({ period: "custom", fromYmd: "2026-12-28", toYmd: "2026-12-29", subject: "国語", authorQuery: "", flag: "retry" });
assert.equal(chkRetry.records.length, 1);
assert.equal(chkRetry.records[0].serialNo, 1);

const chkCsv = hub.buildCheckListCsv(chkAll, "全期間");
assert.equal(chkCsv.charCodeAt(0), 0xFEFF, "Checklist CSV must start with UTF-8 BOM");
assert.ok(chkCsv.includes("'=SUM(A1:A2)"), "Excel formula injection must be neutralized");

const cDocLand = createMiniDoc();
hub.buildCheckListPrintDom(cDocLand, chkAll, "テスト条件", "landscape");
assert.ok(cDocLand.head.children[0].textContent.includes("size:A4 landscape"));

// 領域D: RPG本編×家庭学習 称号・報酬・特別クエスト連動
const prog = link.getProgress();
assert.ok(prog.titles.find((t) => t.id === "p211_t_first").unlocked);
assert.ok(prog.titles.find((t) => t.id === "p211_t_streak3").unlocked);
assert.ok(prog.titles.find((t) => t.id === "p211_t_rank75").unlocked);
assert.ok(prog.quests.find((q) => q.id === "p211_q_multi3").completed);
assert.ok(prog.quests.find((q) => q.id === "p211_q_memo").completed);

const goldBefore = rpgState.gold;
const expBefore = rpgState.party[0].exp;
const cTitle = link.claimTitleReward("p211_t_first");
assert.equal(cTitle.ok, true);
assert.equal(rpgState.gold, goldBefore + 150);
assert.equal(rpgState.party[0].exp, expBefore + 60);
assert.equal(link.claimTitleReward("p211_t_first").ok, false, "二重受取は拒否");

const cQuest = link.claimQuestReward("p211_q_multi3");
assert.equal(cQuest.ok, true);
assert.equal(rpgState.items.length, 1);
assert.equal(rpgState.items[0].name, "やくそう");
assert.equal(link.claimQuestReward("p211_q_multi3").ok, false, "クエスト二重受取は拒否");

const eqRes = link.equipTitle("p211_t_streak3");
assert.equal(eqRes.ok, true);
assert.equal(link.getProgress().equippedTitle.id, "p211_t_streak3");

// [3] 独立版家庭学習での安全ガード検証（報酬付与が抑止されること）
globalThis.SL.V18HomeStudyStandalone = { active: true };
const stClaim = link.claimTitleReward("p211_t_streak3");
assert.equal(stClaim.ok, false);
assert.equal(stClaim.reason, "no_rpg_state");

console.log("PHASE 211 VM VERIFICATION (Portfolio / Checklist / Annotations / RPG Linkage): ALL PASSED");
