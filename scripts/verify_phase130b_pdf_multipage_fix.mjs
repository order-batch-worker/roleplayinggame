import fs from "fs";
import vm from "vm";
import zlib from "zlib";
import assert from "assert";

const v19Code = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v21Code = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");

function toAB(buf) {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

const slRoot = {};
const ctx = {
  SL: slRoot,
  StarLineage: slRoot,
  console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Promise,
  Uint8Array, ArrayBuffer, TextDecoder, DecompressionStream, Response, Blob,
  setTimeout, clearTimeout, setInterval, clearInterval
};
ctx.window = ctx;
ctx.globalThis = ctx;
ctx.self = ctx;
vm.runInNewContext(v19Code, ctx, { filename: "v19_home_study_pdf_multipage_growth.js" });

const V19 = ctx.SL.V19HomeStudyPdfMultiGrowth || ctx.StarLineage.V19HomeStudyPdfMultiGrowth;
let passed = 0;
function ok(msg) { passed++; console.log("PASS [" + passed + "]: " + msg); }

// 1. 禁止閉じタグゼロ & 公開API確認
const forbidden = /<\/(?:script|body|html)>/i;
assert.strictEqual(forbidden.test(v19Code), false, "v19 forbidden closing tag");
assert.strictEqual(forbidden.test(v21Code), false, "v21 forbidden closing tag");
assert.strictEqual(typeof V19.countPdfPagesFromBuffer, "function");
assert.strictEqual(typeof V19.countPdfPages, "function");
ok("Zero forbidden closing tags & V19 PDF page counter exports");

// 2. 標準PDF (/Type /Pages /Count 53)
const stdPdf = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Pages /Count 53 /Kids [] >>\nendobj\n%%EOF", "latin1");
assert.strictEqual(await V19.countPdfPagesFromBuffer(toAB(stdPdf)), 53);
ok("Standard PDF /Type /Pages /Count 53 detected");

// 3. Linearized PDF (/Linearized 1 /N 53)
const linPdf = Buffer.from("%PDF-1.6\n1 0 obj\n<< /Linearized 1 /L 10000 /N 53 /T 9000 >>\nendobj\n%%EOF", "latin1");
assert.strictEqual(await V19.countPdfPagesFromBuffer(toAB(linPdf)), 53);
ok("Linearized PDF /N 53 detected");

// 4. 圧縮ObjStm PDF (PDF 1.5+ FlateDecode)
const inner = zlib.deflateSync(Buffer.from("10 0 20 35 << /Type /Pages /Count 53 /Kids [] >>", "latin1"));
const objStmPdf = Buffer.concat([
  Buffer.from("%PDF-1.5\n5 0 obj\n<< /Type /ObjStm /Filter /FlateDecode /N 2 /First 10 >>\nstream\n", "latin1"),
  inner,
  Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
]);
assert.strictEqual(await V19.countPdfPagesFromBuffer(toAB(objStmPdf)), 53);
ok("Compressed /ObjStm PDF 53 pages detected via DecompressionStream");

// 5. ingestFiles による53ページ展開確認
const mockFile = {
  name: "自主学習.pdf",
  type: "application/pdf",
  size: 530000,
  arrayBuffer: async () => toAB(stdPdf)
};
const staged = await V19.ingestFiles([mockFile], false);
assert.strictEqual(staged.length, 53);
assert.strictEqual(staged[0].pdfPageNo, 1);
assert.strictEqual(staged[52].pdfPageNo, 53);
assert.strictEqual(staged[52].pdfTotalPages, 53);
assert.strictEqual(staged[0].kind, "pdf");
ok("ingestFiles expands 53-page PDF into 53 stagedPages");

// 6. v21 次の一歩バー ダークテーマ配色確認
const stripFn = v21Code.slice(v21Code.indexOf("function injectPanelNextStepStrip"), v21Code.indexOf("function injectUI"));
assert.ok(!stripFn.includes("background:#eff6ff;"), "old light strip style still in injectPanelNextStepStrip");
assert.ok(!stripFn.includes("panel.appendChild(strip)") && stripFn.includes("v21-p129-nextstep-strip"), "Phase 139 pre-eval strip removal missing");
ok("v21 pre-eval next-step strip safely suppressed (Phase 139)");

console.log("\nALL PHASE 130B PDF MULTIPAGE CHECKS PASSED: " + passed + "/6");
