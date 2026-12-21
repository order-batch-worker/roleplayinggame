import fs from "fs";
import vm from "vm";
import assert from "assert";

const html = fs.readFileSync("index.html", "utf8");
const v19Code = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const v20Code = fs.readFileSync("v11_packs/v20_home_study_growth_loop_dedup.js", "utf8");
const v21Code = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");

function makeStorage() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); }
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS [${passed}] ${name}`);
}

const localStorage = makeStorage();
const sessionStorage = makeStorage();
const events = [];
const sandbox = {
  console, Date, Math, JSON, Array, Object, Number, String, Boolean, RegExp, Error, isFinite,
  localStorage, sessionStorage,
  addEventListener: () => {},
  removeEventListener: () => {},
  setInterval: () => ({ unref() {} }),
  clearInterval: () => {},
  setTimeout: (fn) => { fn(); return 0; },
  clearTimeout: () => {},
  CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
  dispatchEvent: (ev) => { events.push(ev); return true; }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(v19Code, sandbox);
vm.runInContext(v20Code, sandbox);
vm.runInContext(v21Code, sandbox);

const v19 = sandbox.SL.V19HomeStudyPdfMultiGrowth;
const v21 = sandbox.SL.V21HomeStudyPortfolioNextStepAudit;

test("index.html load order (v19 < v20 < v21 ?v=129) & zero forbidden literal tags", () => {
  const i19 = html.indexOf("v19_home_study_pdf_multipage_growth.js?v=127");
  const i20 = html.indexOf("v20_home_study_growth_loop_dedup.js?v=128");
  const i21 = html.indexOf("v21_home_study_portfolio_nextstep_audit.js?v=129");
  assert(i19 > 0 && i20 > i19 && i21 > i20, "script load order mismatch");
  assert.strictEqual((v21Code.match(/<\/(?:script|body|html|head|style)>/gi) || []).length, 0);
  assert(v21 && v21._ver === 1, "SL.V21HomeStudyPortfolioNextStepAudit missing");
});

const nowMs = Date.parse("2026-12-21T12:00:00Z");
const sample = [
  { id: "r1", subject: "数学", unit: "多角形の内角の和", evalMode: "single", pageRange: "1", score: 68, date: "2026-12-20", updatedAt: "2026-12-20T10:00:00Z", screenshot: "data:image/png;base64,AAA" },
  { id: "r2", subject: "国語", unit: "説明文の要旨", evalMode: "multi", pageRange: "1-2", score: 84, date: "2026-12-18", updatedAt: "2026-12-18T10:00:00Z", comment: "根拠を整理できた" },
  { id: "r3", subject: "数学", unit: "一次関数", evalMode: "single", pageRange: "1", score: 93, date: "2026-11-01", updatedAt: "2026-11-01T10:00:00Z" }
];

test("Case A: export strips Base64 images & import merges idempotently", () => {
  const ex = v21.exportPortfolioBackup(sample);
  assert.strictEqual(ex.ok, true);
  assert(!/data:image|;base64,/i.test(ex.json), "base64 leaked in export");
  assert(ex.strippedCount >= 1, "expected image payload stripped");
  const imp1 = v21.importPortfolioBackup(ex.json, { storage: localStorage });
  assert.strictEqual(imp1.ok, true);
  assert.strictEqual(imp1.added, 3);
  const imp2 = v21.importPortfolioBackup(ex.json, { storage: localStorage });
  assert.strictEqual(imp2.added, 0);
  assert.strictEqual(imp2.total, 3);
});

test("Case A: filter by subject/period & individual record deletion", () => {
  const fMath = v21.filterPortfolio(null, { storage: localStorage, subject: "数学", period: "7d", nowMs });
  assert.strictEqual(fMath.length, 1);
  assert.strictEqual(fMath[0].unit, "多角形の内角の和");
  const del = v21.deletePortfolioRecord("r3", { storage: localStorage });
  assert.strictEqual(del.ok, true);
  assert.strictEqual(del.remaining, 2);
});

test("Case B: next-step recommendation & practice launch event", () => {
  const rec = v21.recommendNextStep(null, { storage: localStorage });
  assert.strictEqual(rec.subject, "数学");
  assert.strictEqual(rec.unit, "多角形の内角の和");
  assert.strictEqual(rec.priority, "consolidate");
  const launched = v21.launchNextStepPractice(rec);
  assert.strictEqual(launched.ok, true);
  assert.strictEqual(launched.dispatched, true);
  assert(events.some((e) => e.type === "sl:v21-next-step"));
  assert.strictEqual(JSON.parse(sessionStorage.getItem(v21.NEXT_STEP_KEY)).unit, "多角形の内角の和");
});

test("Case C: A4 dynamic layout scaling (normal -> compact -> ultra)", () => {
  const p1 = v21.computeA4LayoutProfile([{ narrative: "短い振り返り" }]);
  const p2 = v21.computeA4LayoutProfile([{ narrative: "あ".repeat(250) }, { narrative: "い".repeat(250) }, { narrative: "う".repeat(250) }]);
  const p3 = v21.computeA4LayoutProfile(Array.from({ length: 6 }, () => ({ narrative: "え".repeat(240) })));
  assert.strictEqual(p1.density, "normal");
  assert.strictEqual(p2.density, "compact");
  assert.strictEqual(p3.density, "ultra");
  assert(p1.fontSizePt > p2.fontSizePt && p2.fontSizePt > p3.fontSizePt);
});

test("Case C: storage audit detects Base64 leaks & pruneOldRecords backs up safely", () => {
  const cleanAudit = v21.auditStorageUsage(localStorage);
  assert.strictEqual(cleanAudit.base64ZeroOk, true);
  localStorage.setItem("tmp_leak", "data:image/jpeg;base64,XXXX");
  const leakAudit = v21.auditStorageUsage(localStorage);
  assert.strictEqual(leakAudit.base64ZeroOk, false);
  assert.strictEqual(leakAudit.status, "critical");
  localStorage.removeItem("tmp_leak");
  const pr = v21.pruneOldRecords(1, { storage: localStorage });
  assert.strictEqual(pr.ok, true);
  assert.strictEqual(pr.removed, 1);
  assert.strictEqual(pr.kept, 1);
  assert.strictEqual(JSON.parse(pr.backupJson).count, 2);
});

test("Integration: v19 print hook & filtered A4 print doc include A4 fit + next-step", () => {
  const doc = v21.buildFilteredSubjectsPrintDocument({ storage: localStorage, subject: "all", period: "all" });
  assert(doc.includes("data-v21-a4-fit"), "A4 fit style missing");
  assert(doc.includes("v21-a4-banner"), "filter banner missing");
  assert(doc.includes("v21-a4-nextstep"), "next-step block missing");
  const grouped = v19.groupPortfolioBySubject(sample);
  const viaV19 = v19.buildSubjectsPrintDocument(Array.isArray(grouped) ? grouped : [{ subject: "数学", records: sample.slice(0, 1) }]);
  assert(viaV19.includes("data-v21-a4-fit") && viaV19.includes("v21-a4-nextstep"));
});

console.log(`ALL PHASE 129 CHECKS PASSED (${passed}/7)`);
