import { createRequire } from "node:module";
import assert from "node:assert/strict";

const store = new Map();
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k,v) => store.set(k, String(v)), removeItem: k => store.delete(k) };

function mkNode(tag) {
  return {
    tagName: String(tag || "div").toUpperCase(),
    style: {}, className: "", textContent: "", children: [],
    setAttribute(){}, appendChild(ch){ this.children.push(ch); return ch; }, addEventListener(){}
  };
}
globalThis.document = {
  addEventListener(){}, removeEventListener(){},
  head: mkNode("head"), body: mkNode("body"),
  getElementById(){ return null; }, querySelector(){ return null; }, querySelectorAll(){ return []; },
  createElement: mkNode
};
const _si = globalThis.setInterval, _st = globalThis.setTimeout;
globalThis.setInterval = () => 0; globalThis.setTimeout = () => 0;
const req = createRequire(import.meta.url);
req("../v11_packs/v23_home_study_multipage_report_pdf.js");
globalThis.setInterval = _si; globalThis.setTimeout = _st;

const g = globalThis.SL && globalThis.SL.V23P207SubmissionGuard;
assert(g && typeof g.buildLogsCsv === "function" && typeof g.buildPrintDocDom === "function", "Phase 208 API exported");

// 1. Phase 208: CSV (BOM+数式防御) & A4印刷DOM検証
const sampleLogs = [
  { id: "l1", type: "submit", jpTime: "2026年12月30日 20時00分", title: "提出", detail: "NO1" },
  { id: "l2", type: "duplicate", jpTime: "2026年12月30日 20時01分", title: "=SUM(A1:A2)", detail: "重複" }
];
const csv = g.buildLogsCsv(sampleLogs);
assert(csv.startsWith("\uFEFF"), "UTF-8 BOMあり");
assert(csv.includes("\"\x27=SUM(A1:A2)\""), "Excel数式防御あり");
const fakeDoc = { head: mkNode("head"), body: mkNode("body"), createElement: mkNode };
g.buildPrintDocDom(fakeDoc, sampleLogs, "すべてのログ");
assert(fakeDoc.head.children[0].textContent.includes("size:A4 portrait"), "A4印刷スタイルあり");

// 2. Phase 209: 部分削除ではNOカウンタ維持、全件削除ではNOカウンタ0(次回NO1)＆ログ同時削除の選択検証
store.set("sl_v23_home_study_serial_counter_v1", "15");
g.recordSubmissions([
  { serialNo: 14, pageNo: 1, subject: "数学", fileName: "a.png", dataUrl: "data:image/png;base64,AAA1" },
  { serialNo: 15, pageNo: 2, subject: "英語", fileName: "b.png", dataUrl: "data:image/png;base64,BBB2" }
], "t1");

// 部分削除（NO14のみ削除）→ カウンタ15は維持（次回はNO16）
const rPart = g.executeDelete("zuruwadamedazo", { mode: "by_no", noSet: { 14: true } });
assert.equal(rPart.ok, true);
assert.equal(rPart.serialResetToOne, false);
assert.equal(store.get("sl_v23_home_study_serial_counter_v1"), "15", "部分削除ではNOカウンタ維持");

// 全件削除（alsoClearLogs: false）→ カウンタ0(次回NO1)だがログは残る
const rAllKeepLog = g.executeDelete("zuruwadamedazo", { mode: "all", alsoClearLogs: false });
assert.equal(rAllKeepLog.ok, true);
assert.equal(rAllKeepLog.serialResetToOne, true);
assert.equal(rAllKeepLog.logsCleared, false);
assert.equal(store.get("sl_v23_home_study_serial_counter_v1"), "0", "全件削除でNOカウンタ0へリセット");
assert(g.getLogs().length >= 2, "alsoClearLogs=falseではログが残る");

// 全件削除（alsoClearLogs: true）→ カウンタ0(次回NO1)かつログも完全削除
store.set("sl_v23_home_study_serial_counter_v1", "7");
const rAllClearLog = g.executeDelete("zuruwadamedazo", { mode: "all", alsoClearLogs: true });
assert.equal(rAllClearLog.ok, true);
assert.equal(rAllClearLog.serialResetToOne, true);
assert.equal(rAllClearLog.logsCleared, true);
assert.equal(store.get("sl_v23_home_study_serial_counter_v1"), "0", "全件削除でNOカウンタ0へリセット");
assert.equal(g.getLogs().length, 0, "alsoClearLogs=trueではログも全削除");

console.log("PHASE208_209_VERIFY_OK:", { csvBytes: Buffer.byteLength(csv, "utf8"), partialKeptSerial: 15, allResetSerial: 0, logsCleared: true });
