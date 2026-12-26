import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const V14_INQ_PATH = path.join(ROOT, "v11_packs/v14_study_inquiry100.js");
const V14_PARK_PATH = path.join(ROOT, "v11_packs/v14_park_core.js");
const V23_PATH = path.join(ROOT, "v11_packs/v23_home_study_multipage_report_pdf.js");

const failures = [];
function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 166: 9学年×15教科 表現強化・かんたんまとめ・A4印刷/1P PDF 保護者/教員レイアウト検証 ===");

const v14Src = fs.readFileSync(V14_PARK_PATH, "utf8");
const v23Src = fs.readFileSync(V23_PATH, "utf8");

assert(!/<\/(script|body|html)>/i.test(v14Src), "v14_park_core: 禁止リテラル閉じタグ 0件");
assert(!/<\/(script|body|html)>/i.test(v23Src), "v23: 禁止リテラル閉じタグ 0件");

// 共有DOM・ストレージモック
const storageMap = new Map();
const mockStorage = {
  getItem: (k) => (storageMap.has(String(k)) ? storageMap.get(String(k)) : null),
  setItem: (k, v) => storageMap.set(String(k), String(v)),
  removeItem: (k) => storageMap.delete(String(k))
};

function makeNode(tag) {
  return {
    tagName: String(tag || "DIV").toUpperCase(),
    id: "",
    className: "",
    type: "",
    value: "",
    textContent: "",
    innerHTML: "",
    style: { cssText: "" },
    attributes: {},
    dataset: {},
    children: [],
    parentNode: null,
    classList: { _s: new Set(), add(c){this._s.add(c);}, remove(c){this._s.delete(c);}, contains(c){return this._s.has(c);}, toggle(){} },
    get firstChild() { return this.children[0] || null; },
    appendChild(ch) { if (ch) { ch.parentNode = this; this.children.push(ch); } return ch; },
    removeChild(ch) { const i = this.children.indexOf(ch); if (i >= 0) { this.children.splice(i, 1); ch.parentNode = null; } return ch; },
    remove() { if (this.parentNode) this.parentNode.removeChild(this); },
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "id") this.id = String(v); },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    closest() { return null; },
    querySelector(sel) {
      if (sel === ".v14-pk-body") return this._pkBody || (this._pkBody = makeNode("div"));
      return null;
    },
    querySelectorAll() { return []; }
  };
}

globalThis.window = globalThis;
globalThis.localStorage = mockStorage;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.document = {
  readyState: "complete",
  head: makeNode("head"),
  body: makeNode("body"),
  documentElement: makeNode("html"),
  createElement: (t) => makeNode(t),
  createTextNode: (txt) => ({ tagName: "#TEXT", textContent: String(txt || ""), parentNode: null, children: [] }),
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {}
};
globalThis.SL = { getState: () => ({ hero: { name: "テスト" }, party: [], flags: {} }) };

require(V14_INQ_PATH);
require(V14_PARK_PATH);
require(V23_PATH);

globalThis.SL.V14StudyPark.open("note");
const sumApi = globalThis.SL.V14SimpleSummary;
const bridge = globalThis.SL.V14ParkEvalBridge;
const v23Api = globalThis.SL.V23HomeStudyMultiPageReportPdf;

assert(!!sumApi && typeof sumApi.getSubjectLens === "function" && typeof sumApi.buildGradeSubjectGuidesP166 === "function", "SL.V14SimpleSummary に Phase 166 ガイドAPIが公開されている");

// 1. 全15教科の固有レンズ確認（フォールバック文言へ落ちないこと）
const ALL_15 = ["国語", "算数", "数学", "理科", "社会", "外国語", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合"];
const fallbackTxt = "今日の学習で大切なポイントと理由のつながり";
const missingLens = ALL_15.filter((s) => sumApi.getSubjectLens(s, "high") === fallbackTxt);
assert(missingLens.length === 0, `全15教科すべてに固有の見方・考え方レンズが定義済み (欠落=${missingLens.length})`);

// 2. 全9学年（小1〜中3）の段階別トーン・声かけヒント差別化確認
const tones9 = new Set();
for (let g = 1; g <= 9; g++) {
  const gd = sumApi.buildGradeSubjectGuidesP166(g, g <= 6 ? "算数" : "数学", { audience: "family" });
  tones9.add(gd.gradeStepTone);
}
assert(tones9.size === 9, `全9学年（小1〜中3）すべてに固有の学年別ステップ文言が定義済み (一意数=${tones9.size}/9)`);

// 3. かんたんまとめ（保護者向け・教員向け）生成＆HTML出力確認
const famSum = sumApi.buildSimpleSummaryData({
  sig: { d1: 420, d2: 520, d3: 480, d4: 450, d5: 380, facts: ["図や式で整理"] },
  learnType: "drill",
  subject: "図画工作",
  gradeInfo: { gradeNum: 4, tier: "mid", label: "小4" },
  audience: "family"
});
assert(famSum.audience === "family" && !!famSum.guardianGuide && !famSum.teacherGuide, "かんたんまとめ(family): 保護者声かけあり・教員メモなし");
const famHtml = sumApi.buildSimpleSummaryTabHtml(famSum);
assert(famHtml.includes('data-p166-simple-section="family"') && !famHtml.includes('data-p166-simple-section="teacher"'), "かんたんまとめHTML(family): 保護者向け声かけ＆サイン欄が出力され、教員欄は出ない");

const tchSum = sumApi.buildSimpleSummaryData({
  sig: { d1: 520, d2: 600, d3: 580, d4: 540, d5: 460, facts: ["根拠を比較"] },
  learnType: "inquiry",
  subject: "情報",
  gradeInfo: { gradeNum: 8, tier: "jh", label: "中2" },
  audience: "teacher",
  rank: 62
});
assert(tchSum.audience === "teacher" && !!tchSum.teacherGuide && tchSum.teacherGuide.note.includes("中2"), "かんたんまとめ(teacher): 通常版で教員向け到達規準＆指導メモが生成される");
const tchHtml = sumApi.buildSimpleSummaryTabHtml(tchSum);
assert(tchHtml.includes('data-p166-simple-section="teacher"'), "かんたんまとめHTML(teacher): 教員向け所見・指導メモセクションが出力される");

// 4. A4単票印刷HTML（family / teacher / standard）および余白3.5mm維持確認
const sampleEvalRes = {
  subject: "英語",
  gradeNum: 7,
  gradeLabel: "中1",
  rank: 48,
  domain5Total: 2400,
  attainmentLevel: "L3",
  stageNo: 3,
  stageTitleDisplay: "自律の探求者",
  stageLv: 2,
  evidenceItems: [
    { area: "① めあて・課題えらび", score: 500, maxScore: 1000, criterionBody: "目標明確", nextStepBody: "次も継続" }
  ],
  improveAdvice: "音読とセットで書こう",
  challengeAdvice: "自分の例文を1文つくろう",
  _p74Meta: { subject: "英語", grade: "中1", createdAt: "2026/12/26 21:00", printedAt: "2026/12/26 21:05" }
};
const prFam = bridge.buildPrintableEvalHtml(sampleEvalRes, null, { layoutMode: "family" });
const prTch = bridge.buildPrintableEvalHtml(sampleEvalRes, null, { layoutMode: "teacher" });
const prStd = bridge.buildPrintableEvalHtml(sampleEvalRes, null, { layoutMode: "standard" });
assert(prFam.includes("margin:3.5mm;") && prFam.includes('data-p166-print-mode="family"') && prFam.includes("おうちの方への声かけヒント"), "A4単票印刷(family): 余白3.5mm維持＋保護者向け声かけ＆サイン帯出力");
assert(prTch.includes('data-p166-print-mode="teacher"') && prTch.includes("教員確認・指導メモ"), "A4単票印刷(teacher): 教員向け到達規準＆確認印帯出力");
assert(!prStd.includes("data-p166-print-mode="), "A4単票印刷(standard): 追加帯なしのシンプル印刷");

// 5. v23 複数ページ印刷＆レイアウトモード状態管理確認
assert(v23Api.setPrintLayoutMode("teacher") === "teacher" && v23Api.getPrintLayoutMode() === "teacher", "v23: 通常版で印刷レイアウトモード切替＆永続化が動作する");
const mpHtml = v23Api.buildMultiPagePrintHtml({
  pages: [{ pageNo: 1, serialNo: 1, subject: "英語", fileName: "eigo.pdf", evalResult: sampleEvalRes }],
  evaluatedCount: 1,
  meta: { grade: "中1", subject: "英語" }
}, sampleEvalRes, { layoutMode: "family" });
assert(mpHtml.includes('data-p166-print-mode="family"'), "v23: 複数ページ印刷HTMLに保護者向け帯が反映される");

// 6. 家庭学習単独版ガード（教員モード強制遮断＝ゼロリーク確認）
globalThis.SL.V18HomeStudyStandalone = { _ver: 2 };
assert(sumApi.resolveAudienceModeP166("teacher") === "family", "家庭学習単独版ガード: resolveAudienceModeP166('teacher') が自動で 'family' へ安全フォールバックする");
assert(v23Api.setPrintLayoutMode("teacher") === "family", "家庭学習単独版ガード: v23.setPrintLayoutMode('teacher') が 'family' へ安全フォールバックする");
const guardedSum = sumApi.buildSimpleSummaryData({
  sig: { d1: 400, d2: 400, d3: 400, d4: 400, d5: 400, facts: [] },
  learnType: "review",
  subject: "数学",
  gradeInfo: { gradeNum: 9, tier: "jh", label: "中3" },
  audience: "teacher"
});
assert(guardedSum.audience === "family" && guardedSum.teacherGuide === null, "家庭学習単独版ガード: 教員向け所見オブジェクトが一切生成されない（漏洩ゼロ）");
const guardedPrint = bridge.buildPrintableEvalHtml(sampleEvalRes, null, { layoutMode: "teacher" });
assert(guardedPrint.includes('data-p166-print-mode="family"') && !guardedPrint.includes("教員確認・指導メモ"), "家庭学習単独版ガード: A4印刷HTMLに教員メモが一切露出しない");

if (failures.length > 0) {
  console.error(`\n[PHASE 166 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 166 PASSED] 9学年×15教科 表現強化・かんたんまとめ・A4印刷/1P PDF レイアウト 全項目合格");
process.exit(0);
