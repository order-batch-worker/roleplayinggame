import fs from "fs";
import vm from "vm";
import assert from "assert";

const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
const idxHtml = fs.readFileSync("index.html", "utf8");
const origHtml = fs.readFileSync("star_lineage_edu_original-v12.html", "utf8");
const hsHtml = fs.readFileSync("home_study/index.html", "utf8");

let passed = 0;
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => {
    passed++;
    console.log("PASS:", name);
  });
}

const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON
};
sb.window = sb;
sb.globalThis = sb;
sb.SL = {
  V14StudyInquiry100: {
    evaluateStudyNote(p) {
      const txt = String((p && p.attachedText) || "");
      const m = txt.match(/P(\d+)/);
      const n = m ? Number(m[1]) : 1;
      return {
        rank: 50 + n,
        domain5Total: 2500 + n * 50,
        attainmentLevel: n >= 4 ? "L3" : "L2",
        subject: (p && p.subject) || "数学",
        gradeLabel: "中2",
        evidenceItems: [
          { area: "① めあて", score: 500 + n * 10, criterionBody: "本文" + n, nextStepBody: "次の一手" + n }
        ],
        improveAdvice: "改善" + n,
        challengeAdvice: "挑戦" + n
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

function seedPages(n) {
  v19.state.stagedPages = Array.from({ length: n }, (_, i) => ({
    pageNo: i + 1,
    fileName: `自主学習.pdf (P${i + 1}/${n})`,
    kind: "pdf",
    dataUrl: "",
    extractedText: `P${i + 1} の学習内容`,
    imageMetrics: { hash: `h_${i + 1}`, metaText: `P${i + 1}` },
    selected: true
  }));
}

await test("1. 禁止閉じタグゼロ", () => {
  assert.ok(!/<\/(script|body|html)>/i.test(v23Src));
});

await test("2. 3つのHTMLでv22の後にv23(?v=131)が読込まれる", () => {
  for (const h of [idxHtml, origHtml, hsHtml]) {
    const i22 = h.indexOf("v22_home_study_review_loop_backup_guard.js?v=130");
    const i23 = h.indexOf("v23_home_study_multipage_report_pdf.js?v=131");
    assert.ok(i22 > 0 && i23 > i22);
  }
});

await test("3. 1ページずつ評価(per_page)で1P目から昇順評価＆縦スクロールHTML生成", () => {
  seedPages(5);
  v19.state.evalMode = "per_page";
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "数学" });
  assert.strictEqual(res._v23MultiPage.evaluatedCount, 5);
  assert.deepStrictEqual(Array.from(res._v23MultiPage.pages, p => p.pageNo), [1, 2, 3, 4, 5]);
  const html = v23.buildScrollReportHtml(res._v23MultiPage, "test");
  assert.ok(html.includes("1ページ目") && html.includes("5ページ目"));
  assert.ok(html.indexOf("1ページ目") < html.indexOf("5ページ目"));
});

await test("4. 指定ページのみ(selected: 2,4-5)で指定ページだけ昇順評価", () => {
  seedPages(6);
  v19.state.evalMode = "selected";
  v19.state.rangeText = "2,4-5";
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "理科" });
  assert.deepStrictEqual(Array.from(res._v23MultiPage.pages, p => p.pageNo), [2, 4, 5]);
});

await test("5. すべて評価(combined)＆単一統合PDF生成(表紙1P+全5P=6P)", async () => {
  seedPages(5);
  v19.state.evalMode = "combined";
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "国語" });
  assert.strictEqual(res._v23MultiPage.evaluatedCount, 5);
  const out = await v19.downloadEvaluationPdf(res);
  assert.strictEqual(out.ok, true);
  assert.strictEqual(out.pages, 6);
  assert.ok(out.bytesLength > 200);
  assert.ok(out.filename.endsWith(".pdf"));
});

console.log(`ALL_PASSED ${passed}/5`);
