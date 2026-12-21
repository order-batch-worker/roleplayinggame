import fs from "fs";
import vm from "vm";
import assert from "assert";

const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log("PASS:", name);
}

const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON
};
sb.window = sb; sb.globalThis = sb; sb.SL = {};
vm.createContext(sb);
vm.runInContext(iqSrc, sb, { filename: "v14_study_inquiry100.js" });
vm.runInContext(v19Src, sb, { filename: "v19.js" });
vm.runInContext(v23Src, sb, { filename: "v23.js" });

const iq = sb.SL.V14StudyInquiry100;
const v19 = sb.SL.V19HomeStudyPdfMultiGrowth;

await test("1. デフォルト評価モードが「1ページずつ評価(per_page)」になっている", () => {
  assert.strictEqual(v19.state.evalMode, "per_page");
  assert.ok(!v19Src.includes('evalMode: "combined"'));
  assert.ok(v23Src.includes('var mode = st.evalMode || "per_page";'));
});

await test("2. 複数ページのスキャンPDFで各ページ画像を個別解析し、ページごとに異なるメトリクス・ランクが出る", async () => {
  // 密度・情報量が異なる3つの疑似JPEGページを作成（軽量ページ / 標準ページ / 高密度ページ）
  const lowBytes = Buffer.alloc(1200, 0x20);
  const midBytes = Buffer.alloc(18000);
  for (let i = 0; i < midBytes.length; i++) midBytes[i] = (i * 13 + 7) % 90 + 32;
  const highBytes = Buffer.alloc(120000);
  for (let i = 0; i < highBytes.length; i++) highBytes[i] = (i * 37 + 19) % 251;

  const mkJpeg = (body) => Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), body, Buffer.from([0xFF, 0xD9])]);
  const j1 = mkJpeg(lowBytes), j2 = mkJpeg(midBytes), j3 = mkJpeg(highBytes);
  const pdfBuf = Buffer.concat([
    Buffer.from("%PDF-1.4\n1 0 obj << /Type /Pages /Count 3 /Kids [2 0 R 3 0 R 4 0 R] >> endobj\n5 0 obj << /Type /XObject /Subtype /Image /Filter /DCTDecode /Length " + j1.length + " >>\nstream\n"),
    j1,
    Buffer.from("\nendstream\nendobj\n6 0 obj << /Type /XObject /Subtype /Image /Filter /DCTDecode /Length " + j2.length + " >>\nstream\n"),
    j2,
    Buffer.from("\nendstream\nendobj\n7 0 obj << /Type /XObject /Subtype /Image /Filter /DCTDecode /Length " + j3.length + " >>\nstream\n"),
    j3,
    Buffer.from("\nendstream\nendobj\n%%EOF")
  ]);
  const ab = pdfBuf.buffer.slice(pdfBuf.byteOffset, pdfBuf.byteOffset + pdfBuf.byteLength);

  const staged = await v19.ingestFiles([{
    name: "handwritten_3p.pdf",
    type: "application/pdf",
    size: pdfBuf.length,
    arrayBuffer: async () => ab
  }], false);

  assert.strictEqual(staged.length, 3);
  const m1 = staged[0].imageMetrics, m2 = staged[1].imageMetrics, m3 = staged[2].imageMetrics;
  assert.notStrictEqual(m1.densityScore, m3.densityScore, "page metrics must differ between low and high pages");
  assert.notStrictEqual(m1.structScore, m3.structScore, "structScore must differ");

  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "算数・数学", grade: "中2" });
  const pages = res._v23MultiPage.pages;
  assert.strictEqual(pages.length, 3);
  const ranks = pages.map(p => p.evalResult.rank);
  const uniqueRanks = new Set(ranks);
  assert.ok(uniqueRanks.size >= 2, "ranks across distinct pages must not all be identical: " + JSON.stringify(ranks));
  assert.ok(ranks[2] > ranks[0], "denser/richer page should score higher than sparse page: " + JSON.stringify(ranks));
  console.log("   -> per-page ranks:", ranks.join(" / "), "metrics density:", [m1.densityScore, m2.densityScore, m3.densityScore].join(" / "));
});

console.log(`ALL_PHASE132E_PASSED ${passed}/2`);
