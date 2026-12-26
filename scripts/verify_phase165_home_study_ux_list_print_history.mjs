import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const V23_PATH = path.join(ROOT, "v11_packs/v23_home_study_multipage_report_pdf.js");
const V14_PATH = path.join(ROOT, "v11_packs/v14_park_core.js");

const failures = [];
function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 165: 家庭学習 50P超一覧・教科一括再評価・印刷履歴UX検証 ===");

const v23Src = fs.readFileSync(V23_PATH, "utf8");
const v14Src = fs.readFileSync(V14_PATH, "utf8");

assert(!/<\/(script|body|html)>/i.test(v23Src), "v23: 禁止リテラル閉じタグ 0件");
assert(!/<\/(script|body|html)>/i.test(v14Src), "v14_park_core: 禁止リテラル閉じタグ 0件");
assert(v23Src.includes("data-v23-p165-subj-chips") && v23Src.includes("data-v23-p165-bulk-bar"), "v23: Phase 165 教科チップ＆一括再評価UIフックが存在する");
assert(v23Src.includes("data-v23-p165-next-need") && v23Src.includes("data-v23-p165-rank-summary"), "v23: 次のえらび待ち導線＆ライブランク集計フックが存在する");

const histFnMatch = v14Src.match(/function openPrintHistoryModal\(\)[\s\S]*?document\.body\.appendChild\(ov\);\s*\}/);
assert(!!histFnMatch && !/\.innerHTML\s*=/.test(histFnMatch[0]), "v14_park_core: openPrintHistoryModal が innerHTML 非使用の DOM API で構築されている");

// 共有ストレージモック
const storageMap = new Map();
const mockStorage = {
  getItem: (k) => (storageMap.has(String(k)) ? storageMap.get(String(k)) : null),
  setItem: (k, v) => storageMap.set(String(k), String(v)),
  removeItem: (k) => storageMap.delete(String(k)),
  clear: () => storageMap.clear()
};

globalThis.window = globalThis;
globalThis.localStorage = mockStorage;
globalThis.SL = {
  V14StudyInquiry100: {
    SUBJECTS: ["国語", "算数", "数学", "理科", "社会", "外国語", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合"],
    evaluateStudyNote(p) {
      const base = p.subject === "数学" ? 42 : p.subject === "理科" ? 36 : 20;
      return {
        subject: p.subject || "",
        rank: base,
        gradeLabel: p.grade || "中1",
        attainmentLevel: 3,
        totalPoints: base * 10,
        evaluations: [{ score: base * 12 }, { score: base * 10 }, { score: base * 9 }, { score: base * 8 }, { score: 450 }]
      };
    }
  }
};

// 1. v23 実ロード＆53P一括教科変更・再評価検証
require(V23_PATH);
const v23Api = globalThis.SL.V23HomeStudyMultiPageReportPdf;
assert(typeof v23Api.bulkApplySubject === "function", "v23: SL.V23HomeStudyMultiPageReportPdf.bulkApplySubject が公開されている");

const pages53 = [];
for (let i = 1; i <= 53; i++) {
  pages53.push({
    pageNo: i,
    serialNo: 100 + i,
    subject: i === 1 ? "国語" : "",
    needsSubjectConfirm: i > 1,
    extractedText: i % 5 === 0 ? "ふりかえり 分数 計算" : "",
    ocrText: "",
    evalResult: { subject: i === 1 ? "国語" : "", rank: 20, gradeLabel: "中1", evaluations: [] }
  });
}
const bundle53 = {
  pages: pages53,
  evaluatedCount: 53,
  avgRank: 20,
  maxRank: 20,
  minRank: 20,
  subjectBreakdown: [
    { subject: "国語", count: 1 },
    { subject: "教科：えらび待ち", count: 52 }
  ],
  meta: { grade: "中1" }
};

const html53 = v23Api.buildScrollReportHtml(bundle53, "v23-test");
assert(
  html53.includes('data-v23-p165-subj-chips="1"') &&
  html53.includes('data-v23-p165-bulk-bar="1"') &&
  html53.includes('data-v23-p165-next-need="1"') &&
  html53.includes('data-v23-p165-rank-summary="1"'),
  "v23: 53PレポートHTMLに Phase 165 UI要素がすべて出力される"
);

const bulkRes = v23Api.bulkApplySubject(bundle53, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], "数学");
assert(bulkRes.ok && bulkRes.updatedCount === 10, `v23: 10ページ一括教科変更＆再評価成功 (updated=${bulkRes.updatedCount})`);
assert(bundle53.pages[1].subject === "数学" && bundle53.pages[1].needsSubjectConfirm === false && bundle53.pages[1].evalResult.rank === 42, "v23: 一括再評価対象ページ(P2)の教科・要確認フラグ・ランクが更新されている");
assert(bundle53.pages[11].needsSubjectConfirm === true && bundle53.pages[11].subject === "", "v23: 対象外ページ(P12)は未変更のまま維持されている");
assert(bundle53.maxRank === 42 && bundle53.avgRank > 20, `v23: 一括再評価後に平均・最高ランクが再計算されている (avg=${bundle53.avgRank}, max=${bundle53.maxRank})`);
const mathBd = (bundle53.subjectBreakdown || []).find((x) => x.subject === "数学");
const needBd = (bundle53.subjectBreakdown || []).find((x) => x.subject === "教科：えらび待ち");
assert(mathBd && mathBd.count === 10 && needBd && needBd.count === 42, `v23: 教科内訳が即時更新されている (数学=${mathBd && mathBd.count}P, えらび待ち=${needBd && needBd.count}P)`);

const catAfter = v23Api.readNoCatalogP148();
assert(catAfter[102] && catAfter[102].subject === "数学" && catAfter[102].rank === 42, "v23: 一括再評価後に NOカタログ(NO102) も同期更新されている");

const badBulk = v23Api.bulkApplySubject(bundle53, [2], "存在しない教科");
assert(badBulk.ok === false && badBulk.updatedCount === 0, "v23: 不正教科名の一括適用を安全に拒否する");

// 2. v14_park_core.js 実ロード＆印刷履歴 絞り込み・CSV防御・DOM APIモーダル検証
function makeNode(tag) {
  const node = {
    tagName: String(tag || "DIV").toUpperCase(),
    id: "",
    className: "",
    type: "",
    value: "",
    placeholder: "",
    textContent: "",
    innerHTML: "",
    colSpan: 1,
    style: { cssText: "" },
    attributes: {},
    dataset: {},
    focus() {},
    children: [],
    parentNode: null,
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      contains(c) { return this._set.has(c); },
      toggle(c, f) { if (f === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); } else if (f) this._set.add(c); else this._set.delete(c); }
    },
    get firstChild() { return this.children[0] || null; },
    appendChild(ch) {
      if (!ch) return ch;
      if (ch.parentNode && ch.parentNode.removeChild) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      this.children.push(ch);
      return ch;
    },
    removeChild(ch) {
      const idx = this.children.indexOf(ch);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        ch.parentNode = null;
      }
      return ch;
    },
    remove() { if (this.parentNode) this.parentNode.removeChild(this); },
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "id") this.id = String(v); if (k === "class") this.className = String(v); },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    addEventListener() {},
    removeEventListener() {},
    closest() { return null; },
    click() { if (typeof this.onclick === "function") this.onclick({}); },
    querySelector(sel) {
      const hit = findAll(this, sel)[0];
      if (hit) return hit;
      if (sel === ".v14-pk-body") return this._pkBody || (this._pkBody = makeNode("div"));
      return null;
    },
    querySelectorAll(sel) { return findAll(this, sel); }
  };
  return node;
}

function matchSel(el, sel) {
  if (!el || el.tagName === "#TEXT") return false;
  if (sel.startsWith("#")) return el.id === sel.slice(1);
  if (sel.startsWith(".")) return String(el.className || "").split(/\s+/).includes(sel.slice(1));
  return el.tagName.toLowerCase() === sel.toLowerCase();
}

function findAll(root, sel) {
  const out = [];
  const walk = (n) => {
    for (const ch of n.children || []) {
      if (matchSel(ch, sel)) out.push(ch);
      walk(ch);
    }
  };
  walk(root);
  return out;
}

const mockDoc = {
  readyState: "complete",
  head: makeNode("head"),
  body: makeNode("body"),
  documentElement: makeNode("html"),
  createElement: (t) => makeNode(t),
  createTextNode: (txt) => ({ tagName: "#TEXT", textContent: String(txt || ""), parentNode: null, children: [] }),
  getElementById(id) { return findAll(this.body, "#" + id)[0] || findAll(this.head, "#" + id)[0] || null; },
  querySelector(sel) { return findAll(this.body, sel)[0] || null; },
  querySelectorAll(sel) { return findAll(this.body, sel); },
  addEventListener() {},
  removeEventListener() {}
};

globalThis.document = mockDoc;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.SL.getState = () => ({ hero: { name: "テスト" }, party: [], flags: {} });

delete globalThis.SL.V14StudyInquiry100;
require(path.join(ROOT, "v11_packs/v14_study_inquiry100.js"));
require(V14_PATH);
assert(globalThis.SL.V14StudyPark && typeof globalThis.SL.V14StudyPark.open === "function", "v14_park_core: SL.V14StudyPark.open がロードされている");

globalThis.SL.V14StudyPark.open("note");
const bridge = globalThis.SL.V14ParkEvalBridge;
assert(!!bridge && typeof bridge.filterPrintHistory === "function" && typeof bridge.buildPrintHistoryCsv === "function", "v14_park_core: V14ParkEvalBridge に filterPrintHistory / buildPrintHistoryCsv が公開されている");

const sampleHist = [
  { printedAt: "2026/12/20 18:00", subject: "算数", pageLabel: "P1", fileName: "note_a.pdf", mode: "単票印刷" },
  { printedAt: "2026/12/21 19:00", subject: "国語", pageLabel: "P1-3", fileName: "=CMD('calc')", mode: "全ページ一括印刷" },
  { printedAt: "2026/12/22 20:00", subject: "算数", pageLabel: "P4", fileName: "+SUM(A1:A2)", mode: "ページ別印刷" }
];
mockStorage.setItem("sl_v14_home_study_print_history_v1", JSON.stringify(sampleHist));

const mathOnly = bridge.filterPrintHistory(sampleHist, { subject: "算数", desc: true });
assert(mathOnly.length === 2 && mathOnly[0].no === 3 && mathOnly[1].no === 1, "v14: 教科絞り込み＋降順で元の連番(第3回→第1回)が保持される");

const modeOnly = bridge.filterPrintHistory(sampleHist, { mode: "全ページ一括印刷" });
assert(modeOnly.length === 1 && modeOnly[0].no === 2, "v14: 印刷種別フィルタが正常動作する");

const wordOnly = bridge.filterPrintHistory(sampleHist, { query: "note_a" });
assert(wordOnly.length === 1 && wordOnly[0].no === 1, "v14: ファイル名キーワード検索が正常動作する");

const csvOut = bridge.buildPrintHistoryCsv(bridge.filterPrintHistory(sampleHist, {}));
assert(csvOut.startsWith("\uFEFF"), "v14: 印刷履歴CSVに UTF-8 BOM が付与されている");
assert(csvOut.includes(`"'=CMD('calc')"`), "v14: CSV数式インジェクション(=CMD)がシングルクォート前置で無害化されている");
assert(csvOut.includes(`"'+SUM(A1:A2)"`), "v14: CSV数式インジェクション(+SUM)がシングルクォート前置で無害化されている");

// 実際に印刷履歴モーダルを開き、DOM API 構築＆フィルタ連動を検証
bridge.openPrintHistoryModal();
const histModal = mockDoc.getElementById("v14-p132m-print-history-modal");
assert(!!histModal, "v14: openPrintHistoryModal が DOM 上にモーダルを生成する");
const tbodyInit = histModal && histModal.querySelector("tbody");
assert(tbodyInit && tbodyInit.children.length === 3, `v14: 初期表示で全3件の履歴行が描画される (rows=${tbodyInit ? tbodyInit.children.length : 0})`);

const subjSel = histModal && histModal.querySelector("#v14-p165-hist-subj");
const qInp = histModal && histModal.querySelector("#v14-p165-hist-q");
const resetBtn = histModal && histModal.querySelector("#v14-p165-hist-reset");
assert(!!subjSel && !!qInp && !!resetBtn && !!histModal.querySelector("#v14-p165-hist-csv"), "v14: 印刷履歴モーダルに教科・検索・解除・CSV保存コントロールが存在する");

subjSel.value = "算数";
subjSel.onchange();
assert(tbodyInit.children.length === 2, `v14: モーダル内で教科「算数」選択時に2件へ絞り込まれる (rows=${tbodyInit.children.length})`);

resetBtn.click();
assert(tbodyInit.children.length === 3, `v14: 「↺ 解除」で全3件へ復帰する (rows=${tbodyInit.children.length})`);

if (failures.length > 0) {
  console.error(`\n[PHASE 165 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 165 PASSED] 家庭学習 50P超一覧・教科一括再評価・印刷履歴UX 全項目合格");
process.exit(0);
