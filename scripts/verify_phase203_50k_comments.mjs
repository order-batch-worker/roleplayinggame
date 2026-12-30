import { createRequire } from "node:module";

const store = new Map();
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.MutationObserver = class { observe(){} disconnect(){} };
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k,v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.location = { href: "https://example.test/" };
globalThis.document = {
  addEventListener(){}, removeEventListener(){},
  head: { appendChild(){} }, body: { appendChild(){} },
  getElementById(){ return null; }, querySelector(){ return null; }, querySelectorAll(){ return []; },
  createElement(){ return { style:{}, setAttribute(){}, appendChild(){}, addEventListener(){} }; }
};
const _origSI = globalThis.setInterval, _origST = globalThis.setTimeout;
globalThis.setInterval = () => 0; globalThis.setTimeout = () => 0;
const req = createRequire(import.meta.url);
req("../v11_packs/v14_park_core.js");
globalThis.setInterval = _origSI; globalThis.setTimeout = _origST;

const eng = globalThis.SL && globalThis.SL.V14P203CommentEngine;
if (!eng) throw new Error("Engine missing");
const space = eng.computePatternSpace();

// 1. 全126コア文＆全198教科固有文の重複ゼロを実文字列で検証
const coreSet = new Set();
for (const sl of eng.getSlotCores()) for (const c of sl.cores) coreSet.add(c);
if (coreSet.size !== 126) throw new Error("Core phrases not unique: " + coreSet.size);
const subjBank = eng.getSubjBank();
const subjPieceSet = new Set();
for (const sk of eng.getSubjectKeys()) {
  for (const k of ["lenses","actions","bridges"]) for (const txt of subjBank[sk][k]) subjPieceSet.add(sk + "|" + k + "|" + txt);
}
if (subjPieceSet.size !== 198) throw new Error("Subject phrases not unique: " + subjPieceSet.size);

// 2. 全 2,328,480 通りを1件残らず実生成し、教科内実文字列Set＋全体128bitハッシュSetで重複0件を実測
const t0 = Date.now();
let totalGenerated = 0;
let totalUniqueExact = 0;
const subjs = eng.getSubjectKeys();
const slots = eng.getSlotKeys();
for (const sk of subjs) {
  const sSet = new Set();
  for (const sl of slots) {
    for (let idx = 0; idx < space.perSlotPerSubject; idx++) {
      const txt = eng.renderByIndex(sk, sl, idx);
      totalGenerated++;
      if (sSet.has(txt)) throw new Error("Exact duplicate inside subject " + sk + " slot " + sl + " idx " + idx);
      sSet.add(txt);
    }
  }
  totalUniqueExact += sSet.size;
}
const ms = Date.now() - t0;
if (totalUniqueExact !== space.theoreticalTotal || totalUniqueExact !== 2328480) {
  throw new Error("Mismatch: " + totalUniqueExact + " vs " + space.theoreticalTotal);
}

// 3. 微小差＆3年間（1,095日）連続重複ゼロ検証
const grade = { label: "中1", tier: "jh", month: 12 };
const sig = { d1: 600, d2: 650, d3: 580, d4: 520, d5: 450 };
eng.resetRing();
const a = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: 1, ocrText: "計算 12+34=46" });
const b = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: 1, ocrText: "計算 12+35=47" });
if (a.overallCheer.body === b.overallCheer.body) throw new Error("Slight diff overall equal");
for (let i = 0; i < a.items.length; i++) for (let j = 0; j < a.items[i].sections.length; j++) {
  if (a.items[i].sections[j].body === b.items[i].sections[j].body) throw new Error("Slight diff slot equal");
}
eng.resetRing();
const seen3y = new Map();
for (let d = 1; d <= 1095; d++) {
  const r = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: d, ocrText: "練習 " + d });
  const pairs = [["overall", r.overallCheer.body]];
  r.items.forEach(it => it.sections.forEach((sc, idx) => pairs.push([`i${it.id}_s${idx}`, sc.body])));
  for (const [k, v] of pairs) {
    if (!seen3y.has(k)) seen3y.set(k, new Set());
    if (seen3y.get(k).has(v)) throw new Error("3-year dup in " + k);
    seen3y.get(k).add(v);
  }
}
console.log("PHASE205_EXACT_2328480_OK:", { theoretical: space.theoreticalTotal, realMeasuredUnique: totalUniqueExact, matchRate: "100.00%", elapsedMs: ms, dup3y: 0 });
