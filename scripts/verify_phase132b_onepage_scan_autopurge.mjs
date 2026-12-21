import fs from "fs";
import vm from "vm";
import assert from "assert";

const pkSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log("PASS:", name);
}

// 1. 禁止閉じタグゼロ＆主要フック存在確認
await test("1. 禁止閉じタグゼロ・1ページ合成CSS・印刷後/離脱時自動削除フック確認", () => {
  for (const s of [pkSrc, v19Src, v23Src]) {
    assert.ok(!/<\/(script|body|html)>/i.test(s), "forbidden closing tag");
  }
  assert.ok(pkSrc.includes("p-onepage-split"), "v14_park_core 1-page split missing");
  assert.ok(pkSrc.includes("triggerPurgeAfterPrint"), "v14_park_core afterprint purge missing");
  assert.ok(v23Src.includes("renderCombinedSingleA4Page"), "v23 combined single A4 PDF missing");
  assert.ok(v23Src.includes("purgeBundleAttachments"), "v23 purgeBundleAttachments missing");
  assert.ok(v23Src.includes("bindV23AutoPurgeGuards"), "v23 auto purge guards missing");
  assert.ok(!v19Src.includes("1P資料＋2P評価"), "old 2-page label remains in v19");
});

const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON
};
sb.window = sb;
sb.globalThis = sb;
sb.SL = {
  V14StudyInquiry100: {
    evaluateStudyNote(p) {
      return {
        rank: 68,
        domain5Total: 3400,
        attainmentLevel: "L3",
        subject: (p && p.subject) || "理科",
        gradeLabel: "中2",
        evidenceItems: [
          { area: "① めあて", score: 700, criterionBody: "根拠", nextStepBody: "次の一手" }
        ],
        improveAdvice: "改善",
        challengeAdvice: "挑戦"
      };
    }
  }
};
vm.createContext(sb);
vm.runInContext(v19Src, sb, { filename: "v19_home_study_pdf_multipage_growth.js" });
vm.runInContext(v23Src, sb, { filename: "v23_home_study_multipage_report_pdf.js" });

const v19 = sb.SL.V19HomeStudyPdfMultiGrowth;
const v23 = sb.SL.V23HomeStudyMultiPageReportPdf;
const iq = sb.SL.V14StudyInquiry100;

// 2. スキャンPDF（/DCTDecode JPEG内蔵2ページ）から各ページ画像を自動抽出
await test("2. スキャンPDF内の各ページJPEGを抽出してstagedPages.dataUrlへ格納", async () => {
  const fakeJpeg1 = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(600, 0x41), Buffer.from([0xFF, 0xD9])]);
  const fakeJpeg2 = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(600, 0x42), Buffer.from([0xFF, 0xD9])]);
  const pdfBuf = Buffer.concat([
    Buffer.from("%PDF-1.4\n1 0 obj << /Type /Pages /Count 2 /Kids [2 0 R 3 0 R] >> endobj\n4 0 obj << /Type /XObject /Subtype /Image /Filter /DCTDecode /Length 606 >>\nstream\n"),
    fakeJpeg1,
    Buffer.from("\nendstream\nendobj\n5 0 obj << /Type /XObject /Subtype /Image /Filter /DCTDecode /Length 606 >>\nstream\n"),
    fakeJpeg2,
    Buffer.from("\nendstream\nendobj\n%%EOF")
  ]);
  const ab = pdfBuf.buffer.slice(pdfBuf.byteOffset, pdfBuf.byteOffset + pdfBuf.byteLength);
  const imgs = v19.extractPdfPageImagesFromBuffer(ab, 2);
  assert.strictEqual(imgs.length, 2);
  assert.ok(imgs[0].startsWith("data:image/jpeg;base64,"));
  assert.ok(imgs[1].startsWith("data:image/jpeg;base64,"));
  assert.notStrictEqual(imgs[0], imgs[1]);

  const staged = await v19.ingestFiles([{
    name: "scan_2p.pdf",
    type: "application/pdf",
    size: pdfBuf.length,
    arrayBuffer: async () => ab
  }], false);
  assert.strictEqual(staged.length, 2);
  assert.ok(staged[0].dataUrl.startsWith("data:image/jpeg;base64,"));
  assert.ok(staged[1].dataUrl.startsWith("data:image/jpeg;base64,"));
});

// 3. 添付画像あり複数ページで「1ページに添付＋評価を統合」（別ページに分割しない）
await test("3. 添付画像ありでも印刷HTML・PDFともに1ページに添付＋評価を統合収容", async () => {
  v19.state.evalMode = "per_page";
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "理科" });
  const bundle = res._v23MultiPage;
  assert.strictEqual(bundle.pages.length, 2);
  assert.ok(bundle.pages[0].dataUrl.startsWith("data:image/jpeg;base64,"));

  const printHtml = v23.buildMultiPagePrintHtml(bundle, res);
  const sheets = printHtml.match(/class="v23-print-sheet"/g) || [];
  assert.strictEqual(sheets.length, 2, "must be 2 sheets (not 4)");
  assert.ok(printHtml.includes("p-onepage-split"), "split 1-page layout missing");
  assert.ok(printHtml.includes("data:image/jpeg;base64,"), "attached image missing in print HTML");

  // PDF保存：表紙1P + 統合ページ2P = 3P（別ページ化すると5Pになってしまう）
  const pdfOut = await v23.downloadCombinedMultiPagePdf(bundle);
  assert.strictEqual(pdfOut.ok, true);
  assert.strictEqual(pdfOut.pages, 3, "must be cover(1) + 2 combined pages = 3");
});

// 4. PDF保存完了後に全添付データ（v23 bundle・v19 staged/activeShots）が即時削除される
await test("4. PDF保存完了後にv23とv19の添付ファイルデータがすべて自動削除される", () => {
  assert.ok(v23.state.lastBundle.pages.every(p => !p.dataUrl), "v23 bundle dataUrl not purged after PDF save");
  assert.strictEqual(v19.state.activeEvalShots.length, 0, "v19 activeEvalShots not purged");
  assert.strictEqual(v19.state.stagedPages.length, 0, "v19 stagedPages not purged");
});

// 5. v19.purgeScreenshots（別画面移動・タブ非表示等）から v23 bundle 画像も連鎖削除される
await test("5. 画面移動・離脱(v19.purgeScreenshots)でv23の添付画像も確実に連鎖削除される", () => {
  v19.state.stagedPages = [
    { pageNo: 1, fileName: "a.jpg", kind: "image", dataUrl: "data:image/jpeg;base64,AAA", extractedText: "理科", imageMetrics: { hash: "h1" }, selected: true },
    { pageNo: 2, fileName: "b.jpg", kind: "image", dataUrl: "data:image/jpeg;base64,BBB", extractedText: "国語", imageMetrics: { hash: "h2" }, selected: true }
  ];
  v19.state.evalMode = "per_page";
  iq.evaluateStudyNote({ submitMode: "attach", subject: "理科" });
  assert.ok(v23.state.lastBundle.pages[0].dataUrl.length > 0);
  v19.purgeScreenshots("画面移動テスト", { includeStaged: true });
  assert.ok(v23.state.lastBundle.pages.every(p => !p.dataUrl), "v23 bundle dataUrl not purged by v19.purgeScreenshots");
  assert.strictEqual(v19.state.stagedPages.length, 0);
});

console.log(`ALL_PHASE132B_PASSED ${passed}/5`);
