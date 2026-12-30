import { createRequire } from "node:module";
import assert from "node:assert/strict";

const store = new Map();
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k,v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.document = {
  addEventListener(){}, removeEventListener(){},
  head: { appendChild(){} }, body: { appendChild(){}, removeChild(){} },
  getElementById(){ return null; }, querySelector(){ return null; }, querySelectorAll(){ return []; },
  createElement(){ return { style:{}, setAttribute(){}, appendChild(){}, addEventListener(){} }; }
};
const _si = globalThis.setInterval, _st = globalThis.setTimeout;
globalThis.setInterval = () => 0; globalThis.setTimeout = () => 0;
const req = createRequire(import.meta.url);
req("../v11_packs/v23_home_study_multipage_report_pdf.js");
globalThis.setInterval = _si; globalThis.setTimeout = _st;

const g = globalThis.SL && globalThis.SL.V23P207SubmissionGuard;
assert(g, "V23P207SubmissionGuard exported");

// 1. 提出記録 → 完全一致検知（日時情報あり）＆書き直し（1バイト差）通過
const imgA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const imgRewritten = imgA + "A"; // 書き直し・レイアウト変更（非完全一致）
g.recordSubmissions([
  { serialNo: 101, pageNo: 1, subject: "数学", fileName: "note1.png", dataUrl: imgA, evalResult: { rank: 70, attainmentLevel: "L2" } },
  { serialNo: 102, pageNo: 2, subject: "英語", fileName: "note2.png", dataUrl: imgA + "B", evalResult: { rank: 82, attainmentLevel: "L3" } },
  { serialNo: 103, pageNo: 3, subject: "理科", fileName: "note3.png", dataUrl: imgA + "C", evalResult: { rank: 55, attainmentLevel: "L1" } },
  { serialNo: 104, pageNo: 4, subject: "国語", fileName: "special.png", dataUrl: imgA + "D", evalResult: { rank: 90, attainmentLevel: "L4" } }
], "test");

const dupHits = g.checkExactDuplicates([{ pageNo: 1, fileName: "reupload.png", dataUrl: imgA }]);
assert.equal(dupHits.length, 1, "完全一致を検知");
assert(dupHits[0].matched.jpFull.includes("月") && dupHits[0].matched.jpFull.includes("時"), "何月何日何時が取得できる");

const rewrittenHits = g.checkExactDuplicates([{ pageNo: 1, fileName: "rewritten.png", dataUrl: imgRewritten }]);
assert.equal(rewrittenHits.length, 0, "書き直し・レイアウト変更は別物として通過");

// 2. パスワード認証（不正拒否・zuruwadamedazo許可）＆多条件削除
const wrongRes = g.executeDelete("wrongpass", { mode: "all" });
assert.equal(wrongRes.ok, false, "不正パスワード拒否");
assert.equal(g.verifyPassword("zuruwadamedazo"), true, "正しいパスワード認証OK");

const rNo = g.executeDelete("zuruwadamedazo", { mode: "by_no", noSet: { 101: true } });
assert.equal(rNo.ok, true); assert.equal(rNo.removedCount, 1, "NO指定削除=1件");

const rSubj = g.executeDelete("zuruwadamedazo", { mode: "by_subject", subjects: ["英語"] });
assert.equal(rSubj.removedCount, 1, "教科指定削除=1件");

const rKw = g.executeDelete("zuruwadamedazo", { mode: "by_keyword", keyword: "special" });
assert.equal(rKw.removedCount, 1, "キーワード削除=1件");

const rAll = g.executeDelete("zuruwadamedazo", { mode: "all" });
assert.equal(rAll.removedCount, 1, "残余一括削除=1件");
assert.equal(g.getLedger().length, 0, "台帳空");

// 3. ログ記録確認（提出・認証拒否・削除がすべて記録されている）
const logs = g.getLogs();
assert(logs.some(l => l.type === "submit"), "提出ログあり");
assert(logs.some(l => l.type === "delete_denied"), "認証拒否ログあり");
assert(logs.some(l => l.type === "delete"), "削除ログあり");

console.log("PHASE207_VERIFY_OK:", { dupDetectedAt: dupHits[0].matched.jpFull, rewrittenBlocked: 0, totalLogs: logs.length });
