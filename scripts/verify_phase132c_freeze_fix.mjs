import fs from "fs";
import vm from "vm";
import assert from "assert";

const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log("PASS:", name);
}

await test("1. 二重描画停止・遅延画像読込・Blob URL解放・Phase137全ページ＆絞り込みUI確認", () => {
  assert.ok(!/<\/(script|body|html)>/i.test(v19Src) && !/<\/(script|body|html)>/i.test(v23Src));
  assert.ok(!v23Src.includes("enhanceCardsIncrementally"), "heavy enhanceCardsIncrementally still exists");
  assert.ok(v23Src.includes("dataUrlToBlobUrl"), "Blob URL conversion missing");
  assert.ok(v23Src.includes('loading="lazy" decoding="async"'), "lazy image decoding missing");
  assert.ok(v23Src.includes("data-v23-p137-focus-bar"), "Phase 137 focus/collapse bar missing");
  assert.ok(v23Src.includes("data-v23-p137-back-list"), "Phase 137 back-to-list button missing");
  assert.ok(v23Src.includes("data-v23-p137-toolbar"), "Phase 137 student multi-axis toolbar missing");
  assert.ok(v23Src.includes("state.tickBusy"), "tickInject reentrancy guard missing");
});

const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON
};
sb.window = sb; sb.globalThis = sb;
sb.SL = {
  V14StudyInquiry100: {
    evaluateStudyNote(p) {
      return {
        rank: 62, domain5Total: 3100, attainmentLevel: "L2",
        subject: (p && p.subject) || "国語", gradeLabel: "中2",
        evidenceItems: [{ area: "① めあて", score: 620, criterionBody: "本文", nextStepBody: "次の一手" }],
        improveAdvice: "改善", challengeAdvice: "挑戦"
      };
    }
  }
};
vm.createContext(sb);
vm.runInContext(v19Src, sb, { filename: "v19.js" });
vm.runInContext(v23Src, sb, { filename: "v23.js" });

const v19 = sb.SL.V19HomeStudyPdfMultiGrowth;
const v23 = sb.SL.V23HomeStudyMultiPageReportPdf;
const iq = sb.SL.V14StudyInquiry100;

await test("2. 53ページ・スキャンPDF相当の評価＆全ページHTML生成（NO1〜NO53・絞り込みUI）が高速完了", () => {
  const dummyImg = "data:image/jpeg;base64," + "A".repeat(40000);
  v19.state.stagedPages = Array.from({ length: 53 }, (_, i) => ({
    pageNo: i + 1,
    fileName: `自主学習53P.pdf (P${i + 1}/53)`,
    kind: "pdf",
    dataUrl: dummyImg,
    extractedText: `P${i + 1} の学習記録`,
    imageMetrics: { hash: `h_${i + 1}` },
    selected: true
  }));
  v19.state.evalMode = "per_page";

  const t0 = Date.now();
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "国語" });
  const html = v23.buildScrollReportHtml(res._v23MultiPage, "pop");
  const elapsed = Date.now() - t0;

  assert.strictEqual(res._v23MultiPage.evaluatedCount, 53);
  const cardCount = (html.match(/data-v23-page-card="/g) || []).length;
  assert.strictEqual(cardCount, 53, "all 53 attached pages must be rendered, got " + cardCount);
  assert.ok(html.includes('data-v23-serial-no="1"') && html.includes('data-v23-serial-no="53"'), "NO1..NO53 serial attrs missing");
  assert.ok(html.includes("一覧に戻る"), "back-to-list button missing");
  assert.ok(html.includes('data-v23-jump-pno="53"'), "jump chip to P53 missing");
  assert.ok(elapsed < 1500, "too slow: " + elapsed + "ms");
  console.log(`   -> 53P eval + all-53P render completed in ${elapsed}ms`);
});

console.log(`ALL_PHASE132C_PASSED ${passed}/2`);
