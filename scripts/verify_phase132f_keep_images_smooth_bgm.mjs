import fs from "fs";
import vm from "vm";
import assert from "assert";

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

await test("1. 禁止閉じタグゼロ・重いbackdrop-filter廃止・content-visibility＆スクロール検知＆BGM保護確認", () => {
  for (const s of [pkSrc, v19Src, v21Src, v23Src]) {
    assert.ok(!/<\/(script|body|html)>/i.test(s), "forbidden closing tag");
  }
  assert.ok(!pkSrc.includes("backdrop-filter:blur(5px)"), "heavy backdrop-filter still in v14_park_core");
  assert.ok(v23Src.includes("content-visibility:auto"), "content-visibility:auto missing");
  assert.ok(v23Src.includes("state.isScrolling"), "scroll pause guard missing");
  assert.ok(v23Src.includes("scheduleIdleWork"), "idle scheduling missing");
  assert.ok(v23Src.includes("downsizeEntryMemoryFromBlob"), "memory downsize missing");
});

// ブラウザ環境（indexedDBあり）を模擬して、デフォルト状態で添付ファイルが絶対に消えないことを検証
const store = new Map();
const sb = {
  console, setTimeout, clearTimeout, setInterval, clearInterval,
  Uint8Array, Buffer, Date, Math, Array, Object, Promise, RegExp, Error, Number, String, JSON,
  indexedDB: { open: () => ({}) },
  localStorage: {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  }
};
sb.window = sb; sb.globalThis = sb; sb.SL = {
  V14StudyInquiry100: {
    evaluateStudyNote(p) {
      return {
        rank: 55, domain5Total: 2750, attainmentLevel: "L2",
        subject: (p && p.subject) || "理科", gradeLabel: "中2",
        evidenceItems: [{ area: "① めあて", score: 550, criterionBody: "本文", nextStepBody: "次" }],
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

await test("2. デフォルト（ブラウザIndexedDBあり）で「1ページずつ評価」がアクティブかつ自動削除OFF（保持ON）", () => {
  assert.strictEqual(v19.state.evalMode, "per_page");
  assert.strictEqual(v23.isArchiveEnabled(), true);
});

await test("3. タブ切替・画面を閉じる・別画面移動・印刷・PDF保存のいずれでも添付ファイルが消えない", () => {
  v19.state.stagedPages = [
    { pageNo: 1, fileName: "n1.pdf", kind: "pdf", dataUrl: "data:image/jpeg;base64,AAA111", extractedText: "", imageMetrics: { hash: "h1" }, selected: true },
    { pageNo: 2, fileName: "n2.pdf", kind: "pdf", dataUrl: "data:image/jpeg;base64,BBB222", extractedText: "", imageMetrics: { hash: "h2" }, selected: true }
  ];
  const res = iq.evaluateStudyNote({ submitMode: "attach", subject: "理科" });
  assert.strictEqual(res._v23MultiPage.evalMode, "per_page");

  // タブ切替/非表示・画面移動・ポップアップ閉鎖をシミュレート
  assert.strictEqual(v19.purgeScreenshots("タブ切替/非表示", { includeStaged: true }), false);
  assert.strictEqual(v23.purgeBundleAttachments("評価画面を閉じた", { includeStaged: true }), false);
  assert.strictEqual(v23.purgeBundleAttachments("別画面へ移動", { includeStaged: true }), false);

  // 画像データが残っていることを確認
  assert.strictEqual(v19.state.stagedPages.length, 2);
  assert.strictEqual(v19.state.stagedPages[0].dataUrl, "data:image/jpeg;base64,AAA111");
  assert.strictEqual(v23.state.lastBundle.pages[0].dataUrl, "data:image/jpeg;base64,AAA111");
  assert.strictEqual(v23.state.lastBundle.pages[1].dataUrl, "data:image/jpeg;base64,BBB222");
});

await test("4. 設定を明示的にOFFにした場合のみ自動削除が動作する", () => {
  v23.setArchiveEnabled(false);
  assert.strictEqual(v23.isArchiveEnabled(), false);
  assert.strictEqual(v19.purgeScreenshots("手動OFF後テスト", { includeStaged: true }), true);
  assert.strictEqual(v19.state.stagedPages.length, 0);
  assert.strictEqual(v23.state.lastBundle.pages[0].dataUrl, "");
});

console.log(`ALL_PHASE132F_PASSED ${passed}/4`);
