import fs from "fs";
import vm from "vm";
import assert from "assert";

const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
const pkSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const v19Src = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v21Src = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log("PASS:", name);
}

// 1. 禁止閉じタグゼロ確認
await test("1. 変更5ファイルすべて禁止閉じタグゼロ", () => {
  for (const [name, src] of [
    ["v14_study_inquiry100.js", iqSrc],
    ["v14_park_core.js", pkSrc],
    ["v19", v19Src],
    ["v21", v21Src],
    ["v23", v23Src]
  ]) {
    assert.ok(!/<\/(script|body|html)>/i.test(src), "forbidden tag in " + name);
  }
});

// 2. 出身小学校・出身中学校の入力欄削除 & 基本情報1行化 & 複数教科 & 文字サイズ拡大
await test("2. 出身小・中削除、基本情報1行レイアウト、複数教科、文字拡大CSS", () => {
  assert.ok(!pkSrc.includes("v14-n-elem-school"), "elem school input remains");
  assert.ok(!pkSrc.includes("v14-n-jr-school"), "jr school input remains");
  assert.ok(pkSrc.includes("v18-hs-basic-row"), "1-row basic grid missing");
  assert.ok(pkSrc.includes('"複数教科"'), "multi-subject option missing");
  assert.ok(pkSrc.includes("SL.V14ParkEvalBridge"), "eval bridge missing");
  assert.ok(pkSrc.includes("profileCache._manualSubject"), "manual subject flag missing");
  assert.ok(pkSrc.includes("!profileCache._manualGrade"), "manual grade priority missing");
  assert.ok(pkSrc.includes("!(nameEl.value || \"\").trim()"), "manual name priority missing");
  assert.ok(pkSrc.includes("!(schoolEl.value || \"\").trim()"), "manual school priority missing");
});

// 3. 変容レポート大画面化＆「画面を閉じる」＆「次の一歩」実動作化
await test("3. 変容レポート拡大・画面を閉じるボタン・次の一歩実動作化", () => {
  assert.ok(v19Src.includes("width:96vw") && v19Src.includes("height:94vh"), "growth modal not enlarged");
  assert.ok(v19Src.includes("✕ 画面を閉じる"), "clear close button missing");
  assert.ok(v21Src.includes("v21-p129-active-mission"), "next-step visual mission guide missing");
  assert.ok(v21Src.includes("data-v21-fill-refl"), "next-step reflection fill missing");
  assert.ok(v21Src.includes("background:#eff6ff;color:#0f172a;"), "toolbar light box text contrast missing");
});

// VM 実行環境を構築して自動抽出・複数教科ページ別判別・1P1レポート印刷＆PDFを検証
const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON
};
sb.window = sb;
sb.globalThis = sb;
sb.SL = {};
vm.createContext(sb);
vm.runInContext(iqSrc, sb, { filename: "v14_study_inquiry100.js" });
vm.runInContext(v19Src, sb, { filename: "v19_home_study_pdf_multipage_growth.js" });
vm.runInContext(v23Src, sb, { filename: "v23_home_study_multipage_report_pdf.js" });

const iq = sb.SL.V14StudyInquiry100;
const v19 = sb.SL.V19HomeStudyPdfMultiGrowth;
const v23 = sb.SL.V23HomeStudyMultiPageReportPdf;

// 4. 添付テキストからの属性抽出（教科・学年・クラス・番号・氏名・現在の学校名）
await test("4. 添付資料テキストから教科・学年・クラス・番号・氏名・学校名を自動抽出", () => {
  const txt = "教科：理科\n学年：中2\nクラス：3組\n番号：14番\n氏名：星渡 太郎\n現在の学校名：久米南中学校\n光合成と蒸散の実験結果をグラフで比較した。";
  const prof = iq.extractProfileFromText(txt, "rika_note.pdf");
  assert.strictEqual(prof.subject, "理科");
  assert.strictEqual(prof.grade, "中2");
  assert.strictEqual(prof.cls, "3組");
  assert.strictEqual(prof.num, "14");
  assert.strictEqual(prof.name, "星渡 太郎");
  assert.strictEqual(prof.school, "久米南中学校");
});

// 5. Phase 148: 教科自動判別停止（複数教科は全ページ空欄維持、単一教科指定時は1ページ目のみ反映・2ページ目以降は空欄）
await test("5. Phase 148: 自動判別せず複数教科は空欄維持＆単一教科指定時は1ページ目のみ反映・2ページ目以降は空欄", () => {
  v19.state.stagedPages = [
    { pageNo: 1, fileName: "まとめ.pdf (P1/4)", kind: "pdf", dataUrl: "", extractedText: "連立方程式の加減法と代入法で x=3, y=2 の解を確かめ、一次関数のグラフの傾きを証明した。", imageMetrics: { hash: "m1" }, selected: true },
    { pageNo: 2, fileName: "まとめ.pdf (P2/4)", kind: "pdf", dataUrl: "", extractedText: "古文の敬語と物語文の登場人物の心情を段落ごとに要旨として漢字を確かめながらまとめた。", imageMetrics: { hash: "m2" }, selected: true },
    { pageNo: 3, fileName: "まとめ.pdf (P3/4)", kind: "pdf", dataUrl: "", extractedText: "オームの法則で電流・電圧・抵抗を測る実験を行い、水溶液の中和とイオンの関係も観察した。", imageMetrics: { hash: "m3" }, selected: true },
    { pageNo: 4, fileName: "まとめ.pdf (P4/4)", kind: "pdf", dataUrl: "", extractedText: "日本国憲法の三権分立と国会・内閣・裁判所の仕組み、江戸幕府から明治維新までの歴史を整理した。", imageMetrics: { hash: "m4" }, selected: true }
  ];
  v19.state.evalMode = "per_page";
  const resMulti = iq.evaluateStudyNote({ submitMode: "attach", subject: "複数教科", grade: "中2" });
  const pagesMulti = Array.from(resMulti._v23MultiPage.pages);
  assert.strictEqual(pagesMulti.length, 4);
  assert.ok(pagesMulti.every(p => p.subject === "" && p.autoDetected === false && p.needsSubjectConfirm === true), "複数教科時は自動判別せず空欄維持");
  const resMath = iq.evaluateStudyNote({ submitMode: "attach", subject: "数学", grade: "中2" });
  const pagesMath = Array.from(resMath._v23MultiPage.pages);
  assert.ok(pagesMath[0].subject === "数学" && pagesMath[0].needsSubjectConfirm === false, "1ページ目は指定教科(数学)を維持");
  assert.ok(pagesMath.slice(1).every(p => p.subject === "" && p.autoDetected === false && p.needsSubjectConfirm === true), "2ページ目以降は空欄・要確認を維持");
});

// 6. 同一形式レポート・1P1レポートA4横印刷HTML・統合PDF生成
await test("6. ページ別レポートHTML・1枚1レポート印刷HTML・統合PDF生成", async () => {
  const bundle = v23.state.lastBundle;
  const scrollHtml = v23.buildScrollReportHtml(bundle, "p132");
  assert.ok(scrollHtml.includes("教科：数学") && scrollHtml.includes('<option value="数学" selected>数学</option>'));
  assert.ok(scrollHtml.includes("家庭学習 評価結果レポート"));
  assert.ok(scrollHtml.includes("data-v23-print-all=\"1\""));

  const printHtml = v23.buildMultiPagePrintHtml(bundle, bundle.parentResult);
  assert.ok(printHtml.includes("@page{size:A4 landscape;"));
  assert.ok(printHtml.includes("page-break-after:always;"));
  const sheetCount = (printHtml.match(/class="v23-print-sheet"/g) || []).length;
  assert.strictEqual(sheetCount, 4);

  const pdfOut = await v23.downloadCombinedMultiPagePdf(bundle);
  assert.strictEqual(pdfOut.ok, true);
  assert.strictEqual(pdfOut.pages, 5); // 表紙1P + 4P
  assert.ok(pdfOut.bytesLength > 200);
});

console.log(`ALL_PHASE132_PASSED ${passed}/6`);
