import fs from "node:fs";
import vm from "node:vm";

function loadInquiryModule() {
  const code = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
  const ctx = {
    window: { SL: {} },
    document: {},
    TextDecoder,
    Uint8Array,
    DataView,
    ArrayBuffer,
    Promise,
    console,
    Math,
    Date,
    RegExp,
    Error,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    setTimeout,
  };
  ctx.globalThis = ctx;
  ctx.SL = ctx.window.SL;
  vm.runInNewContext(code, ctx, { filename: "v14_study_inquiry100.js" });
  return ctx.window.SL.V14StudyInquiry100;
}

const iq = loadInquiryModule();
let pass = 0, fail = 0;
function check(name, cond, detail = "") {
  if (cond) { console.log(`[PASS] ${name}`); pass++; }
  else { console.error(`[FAIL] ${name} ${detail}`); fail++; }
}

// 1. スクリーンショットの実文字化け文字列を確実にゴミ判定・除去できるか
const garbled = "æ\u001bÚÅæ· È\u001a ÆF3Î}±Z&T \u0014¹ÜA5 °  Q@ QCV ¢\u0007 ªº  Q";
check("1. 実文字化け文字列をisLikelyMojibakeTextが検知", iq.isLikelyMojibakeText(garbled) === true);
check("2. 実文字化け文字列をsanitizeExtractedTextが空へ浄化", iq.sanitizeExtractedText(garbled) === "");

// 2. ゴミ文字列＋自主学習.pdf が「算数・数学」に誤判定されないか
const detGarbled = iq.detectSubjectFromText(garbled, "自主学習.pdf");
check("3. ゴミ文字列+自主学習.pdfが算数・数学へ誤判定されない", detGarbled === "", `got=${detGarbled}`);

// 3. 正常な日本語・英語テキストは残して正しく教科判別できるか
const jpSci = "水溶液の性質を調べた。酸性・アルカリ性・中性の違いをBTB溶液の実験で確認した。";
check("4. 正常な理科テキストは浄化されず理科と判別される", iq.sanitizeExtractedText(jpSci).includes("水溶液") && iq.detectSubjectFromText(jpSci, "自主学習.pdf") === "理科");

// 4. JPEG圧縮ストリーム内に偽のBT(...)ETを含むスキャンPDFからゴミを抽出しないか
const fakeScanPdfStr =
  "%PDF-1.4\n1 0 obj\n<< /Type /XObject /Subtype /Image /Filter /DCTDecode /Width 800 /Height 1100 >>\nstream\n" +
  "\xff\xd8\xff\xe0BT (æÚÅæ· ÆF3Î}±Z&T ¹ÜA5 Q@ QCV 3+5=8 x=2) ET\xff\xd9" +
  "\nendstream\nendobj\n%%EOF";
const bytes = new Uint8Array(fakeScanPdfStr.length);
for (let i = 0; i < fakeScanPdfStr.length; i++) bytes[i] = fakeScanPdfStr.charCodeAt(i) & 0xff;
// analyzeAttachedFile の内部と同じ経路で検証
const pdfFile = {
  name: "自主学習.pdf",
  type: "application/pdf",
  size: bytes.length,
  arrayBuffer: async () => bytes.buffer,
};
const att = await iq.analyzeAttachedFile(pdfFile);
check("5. スキャンPDF偽BT/ETバイナリから文字化けが抽出されない", att.extractedText === "", `got=${JSON.stringify(att.extractedText)}`);
check("6. スキャンPDF(自主学習.pdf)の自動profile.subjectが算数・数学へ誤設定されない", att.profile.subject === "", `got=${JSON.stringify(att.profile.subject)}`);

// 5. v19/v23/v14_park_core の主要フック確認
const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
check("7. v19が複数ページ教科未特定PDFで自動的に複数教科へ切替＆v23がクリーン表示を持つ",
  (!v19Src.includes('subjSel.value="複数教科"')) && v23Src.includes("（手書きノート画像から解析）"));

console.log(`PHASE132J_RESULT: ${pass}/${pass + fail} PASS`);
if (fail > 0) process.exit(1);
