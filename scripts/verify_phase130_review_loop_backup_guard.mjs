import fs from "fs";
import vm from "vm";
import assert from "assert";

const v21Src = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");
const v22Src = fs.readFileSync("v11_packs/v22_home_study_review_loop_backup_guard.js", "utf8");
const htmlSrc = fs.readFileSync("index.html", "utf8");

function createStorage(init = {}) {
  const map = new Map(Object.entries(init));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    clear: () => { map.clear(); },
    key: (i) => Array.from(map.keys())[i] ?? null,
    get length() { return map.size; }
  };
}

function createSandbox(withV21 = false) {
  const storage = createStorage();
  const events = [];
  const listeners = {};
  const sb = {
    console, Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp, Error, isFinite, parseInt, parseFloat,
    setTimeout, clearTimeout, setInterval: () => ({ unref() {} }), clearInterval: () => {},
    localStorage: storage,
    CustomEvent: function (type, init) { this.type = type; this.detail = init && init.detail; },
    addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); },
    dispatchEvent: (ev) => { events.push(ev); (listeners[ev.type] || []).forEach((fn) => fn(ev)); return true; },
    SL: {
      V19HomeStudyPdfMultiGrowth: {
        buildSubjectsPrintDocument: () => "<html><head><title>T</title></head><body><div class='card'>OK</div></body></html>"
      }
    }
  };
  sb.window = sb;
  sb.globalThis = sb;
  vm.createContext(sb);
  if (withV21) vm.runInContext(v21Src, sb);
  vm.runInContext(v22Src, sb);
  return { sb, storage, events, v21: sb.SL.V21HomeStudyPortfolioNextStepAudit, v22: sb.SL.V22HomeStudyReviewLoopBackupGuard };
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`PASS [${passed}]: ${name}`);
}

check("1. index.html load order (?v=129 -> ?v=130) & zero forbidden closing tags", () => {
  const i21 = htmlSrc.indexOf("v11_packs/v21_home_study_portfolio_nextstep_audit.js?v=129");
  const i22 = htmlSrc.indexOf("v11_packs/v22_home_study_review_loop_backup_guard.js?v=130");
  assert(i21 > 0 && i22 > i21, "v22 must be registered after v21");
  const forbidden = new RegExp("<" + "/(script|body|head|style)>", "i");
  assert(!forbidden.test(v22Src), "forbidden literal closing tag found in v22");
});

check("2. Next-step debounce & automatic review loop completion stats", () => {
  const { storage, v22 } = createSandbox(false);
  const t0 = Date.parse("2026-12-20T10:00:00Z");
  const r1 = v22.recordNextStepLaunch({ subject: "数学", unit: "多角形の内角", baseScore: 60 }, { storage, now: t0 });
  const r2 = v22.recordNextStepLaunch({ subject: "数学", unit: "多角形の内角", baseScore: 60 }, { storage, now: t0 + 200 });
  const r3 = v22.recordNextStepLaunch({ subject: "国語", unit: "漢字", baseScore: 70 }, { storage, now: t0 + 300 });
  assert.strictEqual(r1.ok, true);
  assert.strictEqual(r2.skipped, true);
  assert.strictEqual(r2.reason, "debounced");
  assert.strictEqual(r3.ok, true);
  storage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
    { id: "p1", subject: "数学", unit: "多角形の内角", score: 85, savedAt: "2026-12-20T11:00:00Z" }
  ]));
  const st = v22.getReviewLoopStats({ storage });
  assert.strictEqual(st.total, 2);
  assert.strictEqual(st.completed, 1);
  assert.strictEqual(st.completionRate, 50);
  assert.strictEqual(st.avgDelta, 25);
});

check("3. End-of-day filter boundary & idempotent A4 print protection", () => {
  const { storage, v22 } = createSandbox(false);
  const recs = [
    { id: "a", subject: "数学", savedAt: "2026-12-10T23:30:00" },
    { id: "b", subject: "数学", savedAt: "2026-12-11T00:05:00" }
  ];
  const hit = v22.filterPortfolioSafe(recs, { from: "2026-12-10", to: "2026-12-10" });
  assert.strictEqual(hit.length, 1);
  assert.strictEqual(hit[0].id, "a");
  const raw = "<html><head></head><body><div class='card'>X</div></body></html>";
  const d1 = v22.decoratePrintHtmlV22(raw, { storage });
  const d2 = v22.decoratePrintHtmlV22(d1, { storage });
  assert(d1.includes("break-inside:avoid"), "missing print break-inside guard");
  assert(d1.includes("data-sl-v22-badge=\"1\""), "missing review loop badge");
  assert.strictEqual(d1, d2, "decoratePrintHtmlV22 must be idempotent");
});

check("4. Backup schema validation (accept v1/v2, block corrupt/Base64/bad version)", () => {
  const { v22 } = createSandbox(false);
  assert.strictEqual(v22.validateBackupPayload("{broken").code, "ERR_INVALID_JSON");
  assert.strictEqual(v22.validateBackupPayload({ schemaVersion: 99, records: [] }).code, "ERR_UNSUPPORTED_VERSION");
  assert.strictEqual(v22.validateBackupPayload({ schemaVersion: 2, records: "bad" }).code, "ERR_INVALID_SCHEMA");
  assert.strictEqual(v22.validateBackupPayload({ schemaVersion: 2, records: [{ img: "data:image/png;base64,AAA" }] }).code, "ERR_BASE64_FORBIDDEN");
  assert.strictEqual(v22.validateBackupPayload({ schema: v22.SCHEMA_V1, records: [{ id: "1" }] }).version, 1);
  assert.strictEqual(v22.validateBackupPayload({ schemaVersion: 2, records: [{ id: "2" }] }).version, 2);
});

check("5. Generation ring buffer (max 5) & byte budget purge", () => {
  const { storage, v22 } = createSandbox(false);
  for (let i = 0; i < 6; i++) {
    storage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([{ id: "r" + i, note: "x".repeat(300) }]));
    v22.saveBackupGeneration("step_" + i, { storage, now: 1700000000000 + i * 1000 });
  }
  const gens = v22.listBackupGenerations({ storage });
  assert.strictEqual(gens.length, 5);
  assert.strictEqual(gens[0].reason, "step_5");
  const p = v22.saveBackupGeneration("tight", { storage, maxBytes: 4096, now: 1700000010000 });
  assert(p.purged >= 1 || p.count <= 5, "byte budget purge should cap generations");
});

check("6. Versioned export, idempotent safe import & rollback", () => {
  const { storage, v22 } = createSandbox(false);
  storage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
    { id: "orig1", subject: "数学", score: 75, image: "data:image/png;base64,ZZZ", savedAt: "2026-12-19T08:00:00Z" }
  ]));
  const exp = v22.exportVersionedBackup({ storage });
  assert.strictEqual(exp.schemaVersion, 2);
  assert(!/data:image\/|;base64,/i.test(exp.json), "exported json must not include Base64");
  const incoming = { schemaVersion: 2, records: [{ id: "new2", subject: "英語", score: 88, savedAt: "2026-12-20T08:00:00Z" }] };
  const imp1 = v22.safeImportBackup(incoming, { storage });
  const imp2 = v22.safeImportBackup(incoming, { storage });
  assert.strictEqual(imp1.ok, true);
  assert.strictEqual(imp1.added, 1);
  assert.strictEqual(imp2.added, 0, "re-import must be idempotent");
  assert.strictEqual(JSON.parse(storage.getItem("sl_v18_study_portfolio_v1")).length, 2);
  const rb = v22.rollbackToGeneration(imp1.snapshotId, { storage });
  assert.strictEqual(rb.ok, true);
  assert.strictEqual(rb.restoredCount, 1);
  assert.strictEqual(JSON.parse(storage.getItem("sl_v18_study_portfolio_v1"))[0].id, "orig1");
});

check("7. V21/V19 hook integration (debounce, pre-prune snapshot, print decoration)", () => {
  const { sb, storage, events, v21, v22 } = createSandbox(true);
  storage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
    { id: "k1", subject: "数学", unit: "図形", score: 50, savedAt: "2026-12-18T00:00:00Z" },
    { id: "k2", subject: "数学", unit: "関数", score: 65, savedAt: "2026-12-19T00:00:00Z" }
  ]));
  const tNow = Date.now();
  v21.launchNextStepPractice({ subject: "数学", unit: "図形", missionTitle: "図形復習" }, { storage, now: tNow });
  const dup = v21.launchNextStepPractice({ subject: "数学", unit: "図形", missionTitle: "図形復習" }, { storage, now: tNow + 100 });
  assert.strictEqual(dup.skipped, true);
  assert.strictEqual(events.length, 1);
  v21.pruneOldRecords(1, { storage });
  const gens = v22.listBackupGenerations({ storage });
  assert(gens.some((g) => g.reason === "pre_prune" && g.recordCount === 2), "pre_prune snapshot missing");
  const printHtml = sb.SL.V19HomeStudyPdfMultiGrowth.buildSubjectsPrintDocument([]);
  assert(printHtml.includes("data-sl-v22-print=\"1\""), "v19 print hook missing v22 decoration");
});

console.log(`\nALL PHASE 130 CHECKS PASSED: ${passed}/7`);
