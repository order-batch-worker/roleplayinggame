import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const code = fs.readFileSync("v11_packs/v19_home_study_pdf_multipage_growth.js", "utf8");
const store = new Map();
const sb = {
  console, Math, Date, Array, Object, Number, String, Boolean, Uint8Array, Buffer, JSON, Promise, setTimeout, clearTimeout,
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) }
};
sb.window = sb; sb.globalThis = sb; sb.SL = {};
vm.createContext(sb);
vm.runInContext(code, sb, { filename: "v19_home_study_pdf_multipage_growth.js" });
const api = sb.SL.V19HomeStudyPdfMultiGrowth;

const pdf = api.buildPdfFromJpegPages([{ jpegBytes: new Uint8Array([255,216,255,217]), width: 1240, height: 1754 }]);
assert.ok(Buffer.from(pdf).toString("latin1").startsWith("%PDF-1.4\n"));
assert.deepEqual(api.parsePageSelection("1, 3-4, ２", 5), [1, 2, 3, 4]);
assert.ok(api.computeCompressionProfile(10).maxDim < api.computeCompressionProfile(1).maxDim);

api.state.activeEvalShots.push({ dataUrl: "x" });
assert.equal(api.purgeScreenshots("test"), true);
assert.equal(api.state.activeEvalShots.length, 0);

store.set("sl_v18_study_portfolio_v1", JSON.stringify([
  { date: "2026-12-01", name: "花子", subject: "国語", rank: 9, attainmentLevel: "L1", domain5Scores: { d1: 118, d2: 277, d3: 47, d4: 14, d5: 0 } },
  { date: "2026-12-10", name: "花子", subject: "国語", rank: 24, attainmentLevel: "L2", domain5Scores: { d1: 280, d2: 360, d3: 240, d4: 180, d5: 150 } },
  { date: "2026-12-05", name: "花子", subject: "数学", rank: 18, attainmentLevel: "L2", s1: 12, s2: 11, s3: 10, s4: 9 }
]));
store.clear(); store.set("sl_v18_study_portfolio_v1", JSON.stringify([
  { date: "2026-12-01", name: "花子", subject: "国語", rank: 9, attainmentLevel: "L1", domain5Scores: { d1: 118, d2: 277, d3: 47, d4: 14, d5: 0 } },
  { date: "2026-12-10", name: "花子", subject: "国語", rank: 24, attainmentLevel: "L2", domain5Scores: { d1: 280, d2: 360, d3: 240, d4: 180, d5: 150 } },
  { date: "2026-12-05", name: "花子", subject: "数学", rank: 18, attainmentLevel: "L2", s1: 12, s2: 11, s3: 10, s4: 9 }
]));
const g = api.groupPortfolioBySubject("花子"); console.log("DEBUG_G:", g.map(x => [x.subject, x.count]));
assert.equal(g.length, 2);
assert.equal((api.buildSubjectsPrintDocument(g).match(/class="p127-a4-sheet/g) || []).length, 2);
assert.ok(fs.readFileSync("index.html", "utf8").includes("v19_home_study_pdf_multipage_growth.js"));
console.log("[OK] Phase 127 checks passed: 6/6");
