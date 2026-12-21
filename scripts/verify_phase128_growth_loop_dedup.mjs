import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const v19Code = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v20Code = fs.readFileSync("v11_packs/v20_home_study_growth_loop_dedup.js", "utf8");
const indexHtml = fs.readFileSync("index.html", "utf8");

// 1. index.html 登録順・キャッシュバスター確認
const idx19 = indexHtml.indexOf("v11_packs/v19_home_study_pdf_multipage_growth.js?v=127");
const idx20 = indexHtml.indexOf("v11_packs/v20_home_study_growth_loop_dedup.js?v=128");
assert.ok(idx19 >= 0 && idx20 > idx19, "v20?v=128 must load after v19?v=127");

// 2. 禁止リテラルタグ監査
const badTagRe = new RegExp("<" + "/(body|script)>", "i");
assert.equal(badTagRe.test(v19Code), false, "v19 literal closing tag found");
assert.equal(badTagRe.test(v20Code), false, "v20 literal closing tag found");

const store = new Map(), docListeners = {}, winListeners = {};
const dummyCtx = new Proxy({}, { get: () => () => {} });
const makeEl = (tag) => ({
  tagName: String(tag || "").toUpperCase(), style: {}, width: 0, height: 0,
  getContext: () => dummyCtx, toDataURL: () => "data:image/jpeg;base64,/9j/2Q==",
  click: () => {}, remove: () => {}, setAttribute: () => {}, getAttribute: () => null,
  querySelector: () => null, querySelectorAll: () => [], appendChild: () => {}, removeChild: () => {}
});
const sb = {
  console, Math, Date, Array, Object, Number, String, Boolean, RegExp, Uint8Array, Buffer, JSON, Promise,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => ({ unref() {} }), clearInterval: () => {},
  Blob: class Blob { constructor(p) { this.parts = p; } },
  URL: { createObjectURL: () => "blob:mock", revokeObjectURL: () => {} },
  atob: (b) => Buffer.from(b, "base64").toString("latin1"),
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  },
  document: {
    visibilityState: "visible", body: { appendChild: () => {}, removeChild: () => {} },
    getElementById: () => null, querySelectorAll: () => [], createElement: makeEl,
    addEventListener: (ev, fn) => { (docListeners[ev] = docListeners[ev] || []).push(fn); }
  },
  addEventListener: (ev, fn) => { (winListeners[ev] = winListeners[ev] || []).push(fn); }
};
sb.window = sb; sb.globalThis = sb; sb.SL = {};
vm.createContext(sb);
vm.runInContext(v19Code, sb, { filename: "v19_home_study_pdf_multipage_growth.js" });
vm.runInContext(v20Code, sb, { filename: "v20_home_study_growth_loop_dedup.js" });
const v19 = sb.SL.V19HomeStudyPdfMultiGrowth, v20 = sb.SL.V20HomeStudyGrowthLoop;

// 3. 3モード評価メタ抽出・正規化
assert.equal(v20.normalizeEvalMode("per_page"), "per_page");
assert.equal(v20.normalizeEvalMode("combined"), "batch");
assert.equal(v20.normalizeEvalMode("selected"), "selected_pages");
assert.equal(v20.normalizePageRange("１、３〜４", null, 5), "1,3-4");
assert.equal(v20.normalizePageRange("", [4, 2, 2], 5), "2,4");

// 4. 重複防止（冪等保存）＆ 7a. 画像ペイロード非永続化
const r1 = v20.upsertPortfolioRecord({
  date: "2026-12-10", name: "花子", subject: "国語", unitId: "u1",
  rank: 9, points: 78, attainmentLevel: "L1", evalMode: "selected", pageRange: "1-2",
  domain5Scores: { d1: 118, d2: 277, d3: 47, d4: 14, d5: 0 },
  dataUrl: "data:image/jpeg;base64,SECRET_IMG", nested: { thumb: "data:image/png;base64,AAA" }
});
assert.equal(r1.action, "inserted"); assert.equal(r1.count, 1);

const r2 = v20.upsertPortfolioRecord({
  date: "2026/12/10", name: "花子", subject: "国語", unitId: "u1",
  rank: 15, points: 92, attainmentLevel: "L1", evalMode: "selected_pages", pageRange: "1-2",
  domain5Scores: { d1: 160, d2: 300, d3: 90, d4: 40, d5: 30 }
});
assert.equal(r2.action, "updated"); assert.equal(r2.count, 1);

const r3 = v20.upsertPortfolioRecord({
  date: "2026-12-18", name: "花子", subject: "国語", unitId: "u2",
  rank: 26, points: 140, attainmentLevel: "L2", evalMode: "per_page", pageRange: "3",
  domain5Scores: { d1: 280, d2: 360, d3: 240, d4: 180, d5: 150 }
});
assert.equal(r3.action, "inserted"); assert.equal(r3.count, 2);

const rawSaved = store.get("sl_v18_study_portfolio_v1") || "";
assert.equal(rawSaved.includes("data:image/"), false);
assert.equal(rawSaved.includes("SECRET_IMG"), false);

// 5. 時系列・変容コメント生成（複数件 & 1件・旧形式フォールバック）
v20.upsertPortfolioRecord({ date: "2026-12-12", name: "花子", subject: "数学", rank: 18, s1: 12, s2: 11, s3: 10, s4: 9 });
const grouped = v19.groupPortfolioBySubject("花子");
assert.equal(grouped.length, 2);
const jp = grouped.find((x) => x.subject === "国語");
const math = grouped.find((x) => x.subject === "数学");
assert.ok(jp.growthSummary.combinedText.includes("言葉による見方・考え方"));
assert.ok(jp.growthSummary.combinedText.includes("15→26"));
assert.ok(math.growthSummary.combinedText.includes("初回記録"));

// 6. A4・1枚成長レポート統合
const printHtml = v19.buildSubjectsPrintDocument(grouped);
assert.equal((printHtml.match(/class="p128-growth-loop"/g) || []).length, 2);
assert.ok(printHtml.includes("size:A4 portrait"));
assert.ok(printHtml.includes("1ページずつ評価（対象ページ：3）"));

// 7b. visibilitychange / pagehide による一時スクショ自動解放
v19.state.activeEvalShots.push({ dataUrl: "data:image/jpeg;base64,TMP1" });
v19.state.stagedPages.push({ dataUrl: "data:image/jpeg;base64,TMP2" });
sb.document.visibilityState = "hidden";
(docListeners.visibilitychange || []).forEach((fn) => fn());
assert.equal(v19.state.activeEvalShots.length, 0);
assert.equal(v19.state.stagedPages.length, 0);

v19.state.activeEvalShots.push({ dataUrl: "data:image/jpeg;base64,TMP3" });
(winListeners.pagehide || []).forEach((fn) => fn());
assert.equal(v19.state.activeEvalShots.length, 0);

// 8. PDF出力フック経由の自動記録・クリーンアップ
v19.state.evalMode = "selected"; v19.state.rangeText = "2-3"; v19.state.activeEvalShots = [];
const pdfRes = await v19.downloadEvaluationPdf({
  subject: "理科", name: "花子", rank: 22, attainmentLevel: "L2",
  domain5Scores: { d1: 210, d2: 220, d3: 230, d4: 190, d5: 180 }
});
assert.equal(pdfRes.ok, true);
const afterAll = JSON.parse(store.get("sl_v18_study_portfolio_v1"));
assert.ok(afterAll.some((x) => x.subject === "理科" && x.evalMode === "selected_pages" && x.pageRange === "2-3"));

console.log("[OK] Phase 128 checks passed: 8/8");
