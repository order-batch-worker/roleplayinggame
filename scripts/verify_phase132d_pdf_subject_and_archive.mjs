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

await test("1. 禁止閉じタグゼロ＆IndexedDBアーカイブ・手動教科切替・パスワード保護の実装確認", () => {
  for (const s of [iqSrc, v19Src, v23Src]) {
    assert.ok(!/<\/(script|body|html)>/i.test(s), "forbidden closing tag");
  }
  assert.ok(iqSrc.includes("extractReadableTextFromPdf"), "clean PDF text extractor missing");
  assert.ok(v23Src.includes("sl_home_study_img_archive_v1"), "IndexedDB archive DB missing");
  assert.ok(v23Src.includes("data-v23-page-subj"), "per-page subject selector missing");
  assert.ok(v23Src.includes("requestDeletePassword"), "password modal missing");
  assert.ok(!v23Src.includes("zuruwadamedazo"), "password should be stored hashed, not plaintext");
});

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
const v23 = sb.SL.V23HomeStudyMultiPageReportPdf;

await test("2. 手書きスキャンPDFの内部英語構文(/DCTDecode, /MediaBox等)で英語誤判定されない", async () => {
  const rawScanPdf = Buffer.from(
    "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R /Creator (ScanSnap Manager) /Producer (PFU PDF Library) >> endobj\n" +
    "2 0 obj << /Type /Pages /Count 3 /Kids [3 0 R 4 0 R 5 0 R] >> endobj\n" +
    "3 0 obj << /Type /Page /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 6 0 R >> >> >> endobj\n" +
    "6 0 obj << /Type /XObject /Subtype /Image /Width 1600 /Height 2200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length 12 >>\nstream\n123456789012\nendstream\nendobj\n%%EOF"
  );
  const ab = rawScanPdf.buffer.slice(rawScanPdf.byteOffset, rawScanPdf.byteOffset + rawScanPdf.byteLength);
  assert.strictEqual(iq.extractReadableTextFromPdf(ab), "");
  assert.strictEqual(iq.detectSubjectFromText(rawScanPdf.toString("latin1"), "scan_20261221.pdf"), "");
  const att = await iq.analyzeAttachedFile({
    name: "scan_20261221.pdf", type: "application/pdf", size: rawScanPdf.length, arrayBuffer: async () => ab
  });
  assert.strictEqual(att.extractedText, "");
  assert.strictEqual(att.profile.subject, "");
});

await test("3. 実英文・英単語学習テキストは引き続き正しく英語・外国語と判別される", () => {
  assert.strictEqual(iq.detectSubjectFromText("I went to the park with my friends because we had a school event there.", "note.pdf"), "英語・外国語");
  assert.strictEqual(iq.detectSubjectFromText("不定詞と動名詞の使い分けを例文で整理した。", "eigo.pdf"), "英語・外国語");
});

await test("4. 複数教科＋手書きスキャンPDFで英語誤判定されず、各ページに教科切替セレクトが出る", () => {
  v19.state.stagedPages = [
    { pageNo: 1, fileName: "scan.pdf (P1/2)", kind: "pdf", dataUrl: "", extractedText: "", imageMetrics: { hash: "s1" }, selected: true },
    { pageNo: 2, fileName: "scan.pdf (P2/2)", kind: "pdf", dataUrl: "", extractedText: "", imageMetrics: { hash: "s2" }, selected: true }
  ];
  v19.state.evalMode = "per_page";
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "複数教科", grade: "中2" });
  const pages = res._v23MultiPage.pages;
  assert.ok(pages.every(p => p.subject !== "英語・外国語"));
  assert.ok(pages.every(p => p.needsSubjectConfirm === true));
  const html = v23.buildScrollReportHtml(res._v23MultiPage, "pop");
  assert.ok(html.includes("手書き（教科を選択可）"));
  assert.ok(html.includes('data-v23-page-subj="1"'));
});

await test("5. 個別削除・全削除パスワード(zuruwadamedazo)の照合と誤パスワード拒否", async () => {
  assert.strictEqual(v23.verifyDeletePassword("zuruwadamedazo"), true);
  assert.strictEqual(v23.verifyDeletePassword("ZURUWADAMEDAZO"), false);
  assert.strictEqual(v23.verifyDeletePassword("zuruwadamedazo "), false);
  assert.strictEqual(v23.verifyDeletePassword("wrong"), false);
  assert.strictEqual(v23.verifyDeletePassword(""), false);
  const ng1 = await v23.deleteArchiveRecord("arc_1", "wrong");
  assert.strictEqual(ng1.ok, false);
  assert.strictEqual(ng1.reason, "invalid_password");
  const ng2 = await v23.clearAllArchiveRecords("");
  assert.strictEqual(ng2.ok, false);
  assert.strictEqual(ng2.reason, "invalid_password");
});

await test("6. 変容レポート(v21)の記録個別削除ボタンにもパスワード保護が適用されている", () => {
  const v21Src = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");
  assert.ok(!/<\/(script|body|html)>/i.test(v21Src), "forbidden tag in v21");
  assert.ok(v21Src.includes("requestV21DeletePassword"), "v21 delete password guard missing");
  assert.ok(!v21Src.includes("zuruwadamedazo"), "v21 must not contain plaintext password");
});

console.log(`ALL_PHASE132D_PASSED ${passed}/6`);
