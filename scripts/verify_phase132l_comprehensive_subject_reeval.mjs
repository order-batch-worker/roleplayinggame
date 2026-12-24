import fs from "node:fs";
import vm from "node:vm";

function assert(cond, msg) {
  if (!cond) {
    console.error("[FAIL]", msg);
    process.exit(1);
  }
  console.log("[PASS]", msg);
}

const sandbox = {
  window: {},
  globalThis: null,
  console,
  Date,
  Math,
  JSON,
  Array,
  Object,
  String,
  Number,
  Boolean,
  RegExp,
  Promise,
  setTimeout,
  clearTimeout,
  setInterval: () => 0,
  clearInterval: () => {}
};
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
sandbox.window.SL = {};
sandbox.SL = sandbox.window.SL;

for (const f of [
  "v11_packs/v14_study_inquiry100.js",
  "v11_packs/v18_phase52_home_eval_feedback_pro.js",
  "v11_packs/v19_home_study_pdf_multipage_growth.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
]) {
  const code = fs.readFileSync(f, "utf8");
  assert(!code.includes("</" + "body>"), `禁止閉じbodyタグなし: ${f}`);
  vm.runInNewContext(code, sandbox, { filename: f });
}

const iq = sandbox.SL.V14StudyInquiry100;
const v23 = sandbox.SL.V23HomeStudyMultiPageReportPdf;

// 1. Phase 141: 教科自動判別を停止し、STEP 2で選択された教科をそのまま維持
const r1 = v23.resolvePageSubject("数学", {
  extractedText: "",
  ocrText: "English grammar past tense irregular verbs 英単語の復習",
  fileName: "自主学習.pdf (P1/5)"
}, "");
assert(r1.subject === "数学" && r1.autoDetected === false && r1.needsSubjectConfirm === false, "STEP 2選択教科をそのまま維持（OCRで上書きしない）");

// 2. 複数教科時は自動判別せず空欄・要確認（前ページ教科も伝染しない）
const r2 = v23.resolvePageSubject("複数教科", {
  extractedText: "鎌倉幕府 源頼朝 承久の乱 歴史年表まとめ",
  fileName: "自主学習.pdf (P2/5)"
}, r1.subject);
assert(r2.subject === "" && r2.autoDetected === false && r2.needsSubjectConfirm === true, "複数教科時は自動判別せず空欄・要確認");

const r3 = v23.resolvePageSubject("複数教科", {
  extractedText: "",
  ocrText: "",
  fileName: "自主学習.pdf (P3/5)"
}, r2.subject);
assert(r3.subject !== "社会" && r3.needsSubjectConfirm === true, "P3(テキスト空の手書き)へ前ページ社会が伝染せず要確認になる");

// 3. 総合判定の視覚補助（多色スケッチ画像）
const r4 = iq.detectSubjectComprehensive({
  extractedText: "",
  ocrText: "",
  fileName: "自主学習.pdf (P4/5)",
  imageMetrics: { isBlank: false, colorTypes: 4, densityScore: 55, structScore: 38 }
});
assert(r4.subject === "美術" && r4.needsSubjectConfirm === true, "多色低構造画像は図画工作・美術候補(要確認)として補助判定");

// 4. buildScrollReportHtml に教科内訳ターゲットとプルダウンが含まれる
const dummyBundle = {
  evalMode: "per_page",
  modeLabel: "1ページずつ評価",
  selectedSubject: "複数教科",
  isMultiSubject: true,
  evaluatedCount: 2,
  totalStagedPages: 2,
  avgRank: 50,
  maxRank: 60,
  minRank: 40,
  subjectBreakdown: [{ subject: "英語", count: 1 }, { subject: "社会", count: 1 }],
  meta: { subject: "複数教科" },
  pages: [
    { pageNo: 1, subject: "英語", autoDetected: true, needsSubjectConfirm: false, evalResult: { subject: "英語", rank: 60, attainmentLevel: "L2" } },
    { pageNo: 2, subject: "情報・総合・その他", autoDetected: false, needsSubjectConfirm: true, evalResult: { subject: "情報・総合・その他", rank: 40, attainmentLevel: "L1" } }
  ]
};
const html = v23.buildScrollReportHtml(dummyBundle, "test-scope", { initialLimit: 2 });
assert(html.includes('data-v23-breakdown="1"'), "上部サマリーにdata-v23-breakdown=1が存在する");
assert(html.includes('data-v23-page-subj="1"') && html.includes('data-v23-page-subj="2"'), "各ページカードに教科変更セレクトが存在する");
assert(html.includes("教科：えらび待ち"), "要確認ページに案内バッジが表示される");

console.log("PHASE132L_RESULT: ALL PASSED");
