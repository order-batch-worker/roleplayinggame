#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const files = [
  "v11_packs/v14_park_core.js",
  "v11_packs/v19_home_study_pdf_multipage_growth.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(s), "禁止閉じタグなし: " + f);
}
console.log("PASS [1]: 全3ファイルで禁止リテラル閉じタグゼロ");

const pcSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
assert(pcSrc.includes("v14-n-subj-multi-hint") && pcSrc.includes("2ページ目からは評価画面で自分で選択"), "STEP2 教科欄に複数ページ案内コメントあり");
assert(pcSrc.includes("showSimpleSummaryOverlayFallback") && pcSrc.includes("simpleBtn.ownerDocument && simpleBtn.ownerDocument.defaultView"), "クリック元ウィンドウ渡し＆オーバーレイフォールバック実装済み");

let childTabWritten = "";
let overlayAppended = false;
const noop = () => {};
const mockNode = () => ({
  style: {}, dataset: {},
  classList: { add: noop, remove: noop, contains: () => false },
  setAttribute: noop, getAttribute: () => null, removeAttribute: noop,
  appendChild: () => { overlayAppended = true; },
  remove: noop, addEventListener: noop, removeEventListener: noop,
  querySelector: () => ({ onclick: null }),
  querySelectorAll: () => []
});

const sb1 = {
  window: { SL: {}, addEventListener: noop, open: () => null },
  document: { readyState: "complete", head: mockNode(), body: mockNode(), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: mockNode, addEventListener: noop },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  navigator: {},
  MutationObserver: function () { return { observe: noop, disconnect: noop }; },
  setInterval: () => 0, clearInterval: noop, setTimeout: () => 0, clearTimeout: noop,
  console, Math, Number, String, Array, Object, Boolean, RegExp, Date, JSON, parseInt, isFinite
};
sb1.window.window = sb1.window;
vm.runInNewContext(iqSrc, sb1);
vm.runInNewContext(pcSrc, sb1);

const SS = sb1.window.SL.V14SimpleSummary;
const childWinMock = {
  open: () => ({
    document: { open: noop, write: (h) => { childTabWritten = h; }, close: noop },
    focus: noop
  }),
  document: sb1.document
};
const rTab = SS.openSimpleSummaryTab({ subject: "数学", gradeInfo: { tier: "jh", label: "中1", gradeNum: 7 }, sig: { d1: 50, d2: 140, d3: 80, d4: 60, d5: 30, facts: ["問題10問解き直し"] } }, childWinMock);
assert.strictEqual(rTab.ok, true);
assert.strictEqual(rTab.mode, "tab");
assert(childTabWritten.includes("よかったところ 1"), "クリック元別タブウィンドウから正常に開かれた");

overlayAppended = false;
const rOv = SS.openSimpleSummaryTab({ subject: "国語", gradeInfo: { tier: "low", label: "小2", gradeNum: 2 }, sig: { d1: 30, d2: 80, d3: 40, d4: 30, d5: 20, facts: [] } }, sb1.window);
assert.strictEqual(rOv.ok, true);
assert.strictEqual(rOv.mode, "overlay");
assert.strictEqual(overlayAppended, true, "ポップアップブロック時は同一画面オーバーレイで表示される");
console.log("PASS [2]: 「かんたんまとめ」クリック元ウィンドウ別タブ表示＆ブロック時オーバーレイ表示を確認");

const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert(v19Src.includes("1ページ目の教科") && v19Src.includes("2ページ目からは評価画面"), "v19複数ページパネルに案内コメントあり");

const store = { sl_v23_home_study_serial_counter_v1: "371" };
const sb2 = {
  window: { SL: {}, addEventListener: noop, removeEventListener: noop },
  document: { head: mockNode(), body: mockNode(), documentElement: mockNode(), createElement: mockNode, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, removeEventListener: noop },
  localStorage: {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  console, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error, Promise, setTimeout, clearTimeout, setInterval: () => ({ unref: noop }), clearInterval: noop
};
sb2.window.window = sb2.window;
sb2.window.document = sb2.document;

vm.runInNewContext(iqSrc, sb2);
vm.runInNewContext(v19Src, sb2);
vm.runInNewContext(v23Src, sb2);

const iq = sb2.window.SL.V14StudyInquiry100;
const v19 = sb2.window.SL.V19HomeStudyPdfMultiGrowth;
const v23 = sb2.window.SL.V23HomeStudyMultiPageReportPdf;

v19.state.stagedPages = [
  { pageNo: 1, fileName: "自主学習.pdf (P1/3)", kind: "pdf", extractedText: "", dataUrl: "data:image/jpeg;base64,/9j/4AAQ" },
  { pageNo: 2, fileName: "自主学習.pdf (P2/3)", kind: "pdf", extractedText: "", dataUrl: "data:image/jpeg;base64,/9j/4AAQ" },
  { pageNo: 3, fileName: "自主学習.pdf (P3/3)", kind: "pdf", extractedText: "", dataUrl: "data:image/jpeg;base64,/9j/4AAQ" }
];
v19.state.evalMode = "per_page";

iq.evaluateStudyNote({ submitMode: "attach", subject: "数学", grade: "中2" });
const b = v23.state.lastBundle;
assert.strictEqual(b.pages.length, 3);
assert.strictEqual(b.pages[0].serialNo, 372);
assert.strictEqual(b.pages[2].serialNo, 374);
assert.strictEqual(b.pages[0].subject, "数学", "1ページ目はSTEP2で選んだ数学が入る");
assert.strictEqual(b.pages[1].subject, "", "2ページ目は空欄で自分で選択");
assert.strictEqual(b.pages[2].subject, "", "3ページ目も空欄で自分で選択");
assert.strictEqual(b.pages[1].needsSubjectConfirm, true);
console.log("PASS [3]: 複数ページ時は1ページ目のみ選択教科、2ページ目以降は空欄（自分で選択）を確認");

const html = v23.buildScrollReportHtml(b, "p148-scope");
assert(html.includes('data-v23-jump-no="1"') && html.includes('data-v23-jump-no="371"') && html.includes('data-v23-jump-no="372"') && html.includes('data-v23-jump-no="374"'), "チップ一覧がNO1からNO374まですべて出力される");
const cardCount = (html.match(/data-v23-page-card="/g) || []).length;
assert.strictEqual(cardCount, 3, "初期詳細カードは今回添付分の3枚のみ: actual=" + cardCount);
assert(html.includes("NO指定で印刷・PDF保存") && html.includes("指定NOを複数印刷") && html.includes("指定NOをPDF保存"), "印刷・PDF保存がNO指定UIになっている");
assert(html.includes('data-v23-p148-view-no="1"') && html.includes("全NO表示（NO1〜374）") && html.includes("今回分のみ"), "表示するNO指定UI（範囲・全範囲・今回分のみ）が含まれる");
console.log("PASS [4]: チップ一覧NO1〜NO374全件表示・詳細カード今回分3枚のみ・NO指定印刷/PDF＆NO表示UIを確認");

assert.deepStrictEqual(Array.from(v23.parseNoSelectionP148("5", 374)), [5], "単独NO");
assert.deepStrictEqual(Array.from(v23.parseNoSelectionP148("1-3, 10, NO372〜374", 374)), [1, 2, 3, 10, 372, 373, 374], "範囲＋単独＋とびとび＋NO接頭辞");
assert.deepStrictEqual(Array.from(v23.parseNoSelectionP148("１－３、５", 374)), [1, 2, 3, 5], "全角数字・記号対応");
assert.strictEqual(v23.parseNoSelectionP148("全", 374).length, 374, "全範囲指定（NO1〜374）");
assert(!String(store.sl_v23_home_study_no_catalog_v1 || "").includes("data:image/"), "NOカタログにBase64画像が混入していない");
console.log("PASS [5]: NOパーサ（単独/範囲/とびとび/全範囲）＆Base64非混入カタログを確認");

console.log("\nALL_PHASE148_PASSED 5/5");
