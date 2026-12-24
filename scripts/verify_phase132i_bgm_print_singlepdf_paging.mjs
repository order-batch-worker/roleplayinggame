import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const idxSrc = fs.readFileSync("index.html", "utf8");
const v14Src = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

// 1. 禁止閉じタグゼロ & BGM Lookahead スケジューラ導入確認
assert.ok(!v14Src.includes("</body>") && !v23Src.includes("</body>"), "forbidden literal closing body tag");
assert.ok(idxSrc.includes("BGM_LOOKAHEAD_SEC") && idxSrc.includes("pumpBgmLookahead"), "BGM lookahead scheduler missing in index.html");
console.log("PASS [1]: BGM Lookaheadスケジューラ導入 & 禁止閉じタグゼロ");

// 2. 印刷レイアウト最適化（余白3.5mm / 左44%右56% / 2列カード / 5番目全幅）
assert.ok(v14Src.includes("@page{size:A4 landscape;margin:3.5mm;}"), "v14 A4 compact margin missing");
assert.ok(v14Src.includes("grid-template-columns:44% 56%"), "v14 44/56 split missing");
assert.ok(v14Src.includes("grid-template-columns:repeat(2,1fr)"), "v14 2-col eval grid missing");
assert.ok(v23Src.includes("grid-template-columns:44% 56%"), "v23 44/56 print split missing");
assert.ok(v23Src.includes("leftW = 602"), "v23 enlarged PDF left pane missing");
console.log("PASS [2]: 印刷・PDFともに余白3.5mm & 左44%添付拡大 & 右56% 2列大文字配置");

// 3. Phase 137 全ページ表示・絞り込み「一覧に戻る」UI & 個別1ページPDF保存UI
assert.ok(!v23Src.includes("次の5ページを表示"), "old '次の5ページを表示' text still remains");
assert.ok(v23Src.includes("data-v23-p137-back-list"), "Phase 137 back-to-list button missing");
assert.ok(v23Src.includes("data-v23-pdf-current"), "top current-page single PDF save button missing");
assert.ok(v23Src.includes("data-v23-top-single-pdf"), "adjacent single PDF save button missing");
console.log("PASS [3]: Phase 137 全ページ表示・一覧に戻るUI & 上部単ページPDF保存UI確認");

// 4. 53ページ初期HTML & カウンタ・単ページPDF保存の動作検証
const sandbox = {
  window: {},
  SL: {
    V19HomeStudyPdfMultiGrowth: {
      state: { stagedPages: [], evalMode: "per_page", activeEvalResults: [], activeEvalShots: [] },
      buildPdfFromJpegPages: () => new Uint8Array([37, 80, 68, 70])
    }
  },
  console,
  setTimeout,
  clearTimeout,
  setInterval: () => ({ unref() {} }),
  clearInterval: () => {},
  Blob: class { constructor(parts) { this.parts = parts; } },
  URL: { createObjectURL: () => "blob:test", revokeObjectURL: () => {} },
  Uint8Array,
  Date,
  Math
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.runInNewContext(v23Src, sandbox);
const v23 = sandbox.SL.V23HomeStudyMultiPageReportPdf;
assert.ok(v23 && typeof v23.buildScrollReportHtml === "function", "v23 API missing");

const pages53 = Array.from({ length: 53 }, (_, i) => ({
  order: i + 1,
  pageNo: i + 1,
  totalPages: 53,
  fileName: `scan_p${i + 1}.jpg`,
  kind: "pdf",
  dataUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
  extractedText: "",
  subject: "数学",
  autoDetected: false,
  evalResult: {
    subject: "数学",
    rank: 50 + (i % 20),
    domain5Total: 2500,
    attainmentLevel: "L2",
    evidenceItems: []
  }
}));
const bundle53 = {
  createdAt: "2026-12-22 02:30",
  modeLabel: "1ページずつ評価",
  evaluatedCount: 53,
  avgRank: 60,
  maxRank: 69,
  minRank: 50,
  pages: pages53,
  meta: { subject: "数学" }
};

const htmlAll = v23.buildScrollReportHtml(bundle53, "pop");
const renderedCards = (htmlAll.match(/data-v23-page-card="/g) || []).length;
assert.equal(renderedCards, 53, "all 53 attached pages must be rendered initially, got " + renderedCards);
assert.ok(htmlAll.includes("今回の添付ファイル 全 53 ページ"), "all-53 status text missing");
assert.ok(htmlAll.includes("一覧に戻る（全53ページ）"), "back-to-list button missing");
assert.ok(htmlAll.includes("P1だけPDF保存（1家庭学習・1枚）"), "top single PDF button missing");
console.log("PASS [4]: 53P全ページ初期HTML（全53P表示・一覧に戻る・P1単体PDF保存）検証OK");

// 5. 単ページ（1家庭学習）PDF保存出力の検証（表紙なし1枚・個別ファイル名）
v23.state.lastBundle = bundle53;
const singleBundle = Object.assign({}, bundle53, { pages: [pages53[3]], evaluatedCount: 1 });
const singleRes = await v23.downloadCombinedMultiPagePdf(singleBundle, { onlyPageNo: 4 });
assert.equal(singleRes.ok, true, "single page PDF save failed");
assert.equal(singleRes.pages, 1, "single page PDF must be 1 page without cover");
assert.ok(singleRes.filename.includes("P4") && singleRes.filename.includes("数学"), `unexpected filename: ${singleRes.filename}`);
console.log(`PASS [5]: 1ページ＝1家庭学習PDF保存OK (pages=${singleRes.pages}, file=${singleRes.filename})`);

console.log("ALL_PHASE132I_PASSED 5/5");
