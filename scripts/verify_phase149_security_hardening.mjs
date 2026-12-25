import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// 1. 全 JS パック（v11_packs / v10_packs）で禁止リテラル閉じタグが完全ゼロ
const closeRe = new RegExp("<\\/(script|body|html)>", "i");
const packDirs = ["v11_packs", "v10_packs"];
let scannedPacks = 0;
const violations = [];
for (const dir of packDirs) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".js")) continue;
    scannedPacks++;
    const full = path.join(dir, name);
    const hit = fs.readFileSync(full, "utf8").match(closeRe);
    if (hit) violations.push(`${full}:${hit[0]}`);
  }
}
assert.equal(violations.length, 0, "Forbidden literal closing tags found: " + violations.join(", "));
console.log(`PASS [1]: 全JSパック(${scannedPacks}本)で禁止リテラル閉じタグ（script/body/html）完全ゼロ`);

// 2. v23 サニタイザ & 動的XSS遮断 & NO表記統一検証
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
const sb23 = {
  window: {},
  SL: {
    V19HomeStudyPdfMultiGrowth: {
      state: { stagedPages: [], evalMode: "per_page", activeEvalResults: [], activeEvalShots: [] },
      buildPdfFromJpegPages: () => new Uint8Array([37, 80, 68, 70])
    }
  },
  console, setTimeout, clearTimeout,
  setInterval: () => ({ unref() {} }), clearInterval: () => {},
  Blob: class { constructor(p) { this.p = p; } },
  URL: { createObjectURL: () => "blob:https://example.local/abc", revokeObjectURL: () => {} },
  Uint8Array, Date, Math, Array, Object, Number, String, RegExp, JSON, Set, Map,
  localStorage: { _m: {}, getItem(k){return this._m[k]||null;}, setItem(k,v){this._m[k]=String(v);}, removeItem(k){delete this._m[k];} }
};
sb23.window = sb23;
sb23.globalThis = sb23;
vm.runInNewContext(v23Src, sb23, { timeout: 3000 });
const v23 = sb23.SL.V23HomeStudyMultiPageReportPdf;
assert.equal(typeof v23.sanitizeImgSrcP149, "function", "sanitizeImgSrcP149 must be exported");

// 許可すべき安全な画像URL
assert.equal(v23.sanitizeImgSrcP149("data:image/png;base64,iVBORw0KGgo="), "data:image/png;base64,iVBORw0KGgo=");
assert.equal(v23.sanitizeImgSrcP149("data:image/jpeg;base64,/9j/4AAQSkZJRg=="), "data:image/jpeg;base64,/9j/4AAQSkZJRg==");
assert.equal(v23.sanitizeImgSrcP149("blob:https://example.local/1234-5678"), "blob:https://example.local/1234-5678");
// 遮断すべき危険スキーム
for (const bad of [
  "javascript:alert(1)",
  "JAVASCRIPT:alert(1)",
  "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+",
  "data:text/html,<script>alert(1)</script>",
  "http://evil.example/x.png",
  "blob:x\" onerror=\"alert(1)"
]) {
  assert.equal(v23.sanitizeImgSrcP149(bad), "", "Dangerous image URL must be blocked: " + bad);
}
console.log("PASS [2]: 画像URLスキームサニタイザが安全ラスター/blobのみ許可し危険スキームを全遮断");

// 3. v23 レポートHTML / 印刷HTML への XSS・SVG注入テスト
const XSS = `"><img src=x onerror=alert(1)><script>alert(1)</script>`;
for (const badDataUrl of [
  `javascript:alert(1)" onerror="alert(2)`,
  `data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+`
]) {
  const evilBundle = {
    createdAt: XSS, modeLabel: XSS, evaluatedCount: 1, avgRank: 75, maxRank: 75, minRank: 75,
    meta: { subject: XSS, studentName: XSS, schoolName: XSS, grade: XSS, cls: XSS, num: XSS, attachedFileName: XSS },
    pages: [{
      order: 1, pageNo: 1, serialNo: 7, totalPages: 1, fileName: XSS, kind: "image",
      dataUrl: badDataUrl, extractedText: XSS, subject: XSS, autoDetected: false,
      evalResult: {
        subject: XSS, rank: 75, domain5Total: 3500, attainmentLevel: XSS,
        summary: XSS, praise: XSS, nextStep: XSS,
        evidenceItems: [{ label: XSS, detail: XSS }], srl7: [{ title: XSS, comment: XSS }]
      }
    }]
  };
  for (const html of [
    v23.buildScrollReportHtml(evilBundle, "p149_xss"),
    v23.buildMultiPagePrintHtml(evilBundle, evilBundle.pages[0].evalResult)
  ]) {
    assert.ok(!html.includes("<img src=x onerror=alert(1)>"), "Raw img XSS leaked");
    assert.ok(!html.includes("<script>alert(1)</script>"), "Raw script XSS leaked");
    assert.ok(!/src\s*=\s*["']\s*javascript:/i.test(html), "javascript: src leaked");
    assert.ok(!/src\s*=\s*["']\s*data:image\/svg\+xml/i.test(html), "svg+xml src leaked");
  }
}
console.log("PASS [3]: v23 レポート/印刷HTMLのXSS・javascript:/SVGスキーム注入を完全遮断");

// 4. v14 かんたんまとめ (Phase 147) の画像URLスキーム＆XSS遮断検証
const v14Src = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const iEsc = v14Src.indexOf("  function escSimpleP147(");
const iSan = v14Src.indexOf("  function sanitizeImgSrcP149(");
const iHtml = v14Src.indexOf("  function buildSimpleSummaryTabHtml(");
const iEnd = v14Src.indexOf("\n  function ", iHtml + 40);
assert.ok(iEsc > 0 && iSan > 0 && iHtml > 0 && iEnd > iHtml, "v14 simple summary helper boundaries missing");
const snippet = v14Src.slice(iEsc, v14Src.indexOf("\n  function buildSimpleSummaryData(", iEsc)) + "\n" + v14Src.slice(iSan, iEnd);
const sb14 = { window: {}, console, String, Number, Array, Object, RegExp, JSON };
vm.runInNewContext(snippet + "\nthis.__fn = buildSimpleSummaryTabHtml;", sb14, { timeout: 2000 });
const htmlBad = sb14.__fn({
  tier: "mid", title: XSS, subtitle: XSS, subject: XSS,
  imageSrc: "javascript:alert(1)",
  goodPoints: [{ text: XSS }],
  reflectionTemplates: [{ step: XSS, prompt: XSS }],
  ttsText: XSS
});
assert.ok(!htmlBad.includes("<script>alert(1)</script>"), "v14 simple summary raw script leaked");
const htmlBreakout = sb14.__fn({
  tier: "mid", title: "テスト<" + "/script><script>alert(9)</script>", subtitle: "中2／数学", subject: "数学",
  imageSrc: "", goodPoints: [{ text: "よい<" + "/script>" }],
  reflectionGuide: { shortExample: "例<" + "/script>", stepUpExample: "", fillTemplate: [], valueWhy: "" }
});
assert.ok(!/<\/script>\s*<script>alert\(9\)/i.test(htmlBreakout), "v14 script breakout XSS leaked");
assert.ok(htmlBreakout.includes("\\u003c/script\\u003e"), "v14 speechPayload must unicode-escape < and >");
assert.ok(!/src\s*=\s*["']\s*javascript:/i.test(htmlBad), "v14 simple summary javascript: src leaked");
assert.ok(!htmlBad.includes('id="p147-note-img"'), "v14 dangerous imageSrc should fall back to text box");
const htmlGood = sb14.__fn({
  tier: "mid", title: "テスト", subtitle: "中2／数学", subject: "数学",
  imageSrc: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
  goodPoints: [{ text: "よい" }],
  reflectionTemplates: [{ step: "1", prompt: "ふりかえり" }],
  ttsText: "読み上げ"
});
assert.ok(htmlGood.includes('id="p147-note-img"') && htmlGood.includes("data:image/jpeg;base64,/9j/4AAQSkZJRg=="), "v14 valid JPEG dataUrl must render");
console.log("PASS [4]: v14 かんたんまとめHTMLのXSS・危険スキーム遮断＆正当画像表示を確認");

// 5. v23 上部ボタンの NO 表記統一＆NOパーサDoS耐性
assert.ok(!v23Src.includes('prCurBtn.textContent = "🖨️ P"'), "syncActivePageUi old P label remains");
assert.ok(!v23Src.includes('pdfCurBtn.textContent = "📄 P"'), "syncActivePageUi old P pdf label remains");
assert.ok(!v23Src.includes('oneBtn.textContent = "📄 P"'), "top single PDF old P label remains");
const t0 = Date.now();
sb23.__big = "1-99999999";
const parsed = vm.runInNewContext("Array.from(SL.V23HomeStudyMultiPageReportPdf.parseNoSelectionP148(__big, 300))", sb23, { timeout: 1000 });
assert.equal(parsed.length, 300);
assert.ok(Date.now() - t0 < 500, "parseNoSelectionP148 DoS latency too high");
console.log("PASS [5]: 上部ボタンNO表記統一＆NOパーサ巨大入力DoS耐性を確認");

console.log("\nALL_PHASE149_PASSED 5/5");
