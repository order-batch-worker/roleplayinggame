#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const files = [
  "v11_packs/v19_home_study_pdf_multipage_growth.js",
  "v11_packs/v14_park_core.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(s), "Forbidden literal closing tag in " + f);
}
console.log("PASS [1]: 禁止リテラル閉じタグゼロ");

const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
assert(!v19Src.includes('subjSel.value="複数教科"'), "v19でSTEP 2選択教科の自動上書きが除去されている");
assert(!v19Src.includes("new TextDetector()"), "v19で添付時TextDetector OCRが停止されている");
console.log("PASS [2]: v19 教科上書き＆OCR自動判別停止を確認");

const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert(!v23Src.includes("startHandwrittenSubjectAutoDetect"), "v23バックグラウンドOCR自動判別が停止されている");
assert(!v23Src.includes("data-v23-p140-ocr-bar"), "OCR自動判別バーが除去されている");

const noop = () => {};
const mockEl = () => ({
  style: {},
  dataset: {},
  setAttribute: noop,
  getAttribute: () => null,
  removeAttribute: noop,
  appendChild: noop,
  remove: noop,
  addEventListener: noop,
  removeEventListener: noop,
  querySelector: () => null,
  querySelectorAll: () => []
});

const sandbox = {
  window: { SL: {}, addEventListener: noop, removeEventListener: noop },
  document: {
    head: mockEl(),
    body: mockEl(),
    documentElement: mockEl(),
    createElement: mockEl,
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: noop,
    removeEventListener: noop
  },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  console, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error, Promise, setTimeout, clearTimeout, setInterval: () => ({ unref: noop }), clearInterval: noop
};
sandbox.window.window = sandbox.window;
sandbox.window.document = sandbox.document;

vm.runInNewContext(fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8"), sandbox);
vm.runInNewContext(v19Src, sandbox);
vm.runInNewContext(v23Src, sandbox);

const iq = sandbox.window.SL.V14StudyInquiry100;
const v19 = sandbox.window.SL.V19HomeStudyPdfMultiGrowth;
const v23 = sandbox.window.SL.V23HomeStudyMultiPageReportPdf;

v19.state.stagedPages = [
  { pageNo: 1, fileName: "自主学習.pdf (P1/2)", kind: "pdf", extractedText: "This is an English sentence with many words.", dataUrl: "data:image/jpeg;base64,/9j/4AAQ" },
  { pageNo: 2, fileName: "自主学習.pdf (P2/2)", kind: "pdf", extractedText: "", dataUrl: "data:image/jpeg;base64,/9j/4AAQ" }
];
v19.state.evalMode = "per_page";

// ケースA：STEP 2 で「数学」を選択して提出 → 全ページ「数学」になり、リストにも「数学」が選択表示される
iq.evaluateStudyNote({ submitMode: "attach", subject: "数学", grade: "中1" });
const bMath = v23.state.lastBundle;
assert.strictEqual(bMath.pages.length, 2);
assert.strictEqual(bMath.pages[0].subject, "数学", "P1が自動判別で英語に上書きされず数学のまま");
assert.strictEqual(bMath.pages[1].subject, "", "Phase 148: 複数ページ時は2ページ目以降は空欄で各自選択");
assert.strictEqual(bMath.pages[0].needsSubjectConfirm, false);
assert.strictEqual(bMath.pages[1].needsSubjectConfirm, true);
const htmlMath = v23.buildScrollReportHtml(bMath, "test-scope");
assert(htmlMath.includes('<option value="数学" selected>数学</option>'), "教科変更リストに数学が選択表示される");
assert(!htmlMath.includes("自動判別："), "自動判別ラベルが出ない");
console.log("PASS [3]: STEP 2で「数学」選択時は全ページ「数学」のままリストに選択表示される");

// ケースB：STEP 2 が未選択（空欄）→ 自動判別せず全ページ空欄（── 教科を選択 ──）のまま
iq.evaluateStudyNote({ submitMode: "attach", subject: "", grade: "中1" });
const bBlank = v23.state.lastBundle;
assert.strictEqual(bBlank.pages[0].subject, "", "未選択時は自動判別されず空欄のまま");
assert.strictEqual(bBlank.pages[1].subject, "", "未選択時は情報にもならず空欄のまま");
assert.strictEqual(bBlank.pages[0].needsSubjectConfirm, true);
const htmlBlank = v23.buildScrollReportHtml(bBlank, "test-scope2");
assert(htmlBlank.includes('<option value="" selected>── 教科を選択 ──</option>'), "未選択時は空欄オプションが選択される");
assert(!htmlBlank.includes("情報・総合・その他"), "未選択時に情報・総合・その他が表示されない");
console.log("PASS [4]: STEP 2未選択時は自動判別せず空欄（── 教科を選択 ──）のまま維持される");

console.log("\nALL_PHASE141_PASSED 4/4");
