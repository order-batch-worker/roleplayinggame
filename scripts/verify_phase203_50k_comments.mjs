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
const _origSI = globalThis.setInterval;
const _origST = globalThis.setTimeout;
globalThis.setInterval = () => 0;
globalThis.setTimeout = () => 0;

const req = createRequire(import.meta.url);
req("../v11_packs/v14_park_core.js");
globalThis.setInterval = _origSI;
globalThis.setTimeout = _origST;

const eng = globalThis.SL && globalThis.SL.V14P203CommentEngine;
if (!eng) throw new Error("V14P203CommentEngine not exported");
const space = eng.computePatternSpace();
if (space.theoreticalTotal < 50000) throw new Error("Theoretical < 50000");

const subjects = ["国語","社会","数学","理科","英語","音楽","美術","保健体育","技術","家庭",""];
const grade = { label: "中1", tier: "jh", month: 12 };
const sig = { d1: 600, d2: 650, d3: 580, d4: 520, d5: 450 };

const uniqAll = new Set();
eng.resetRing();
for (let i = 0; i < 5500; i++) {
  const r = eng.buildSevenItems(sig, i % 3 === 0 ? "drill" : (i % 3 === 1 ? "review" : "inquiry"), subjects[i % subjects.length], grade, { records: [] }, {
    pageNo: (i % 53) + 1, serialNo: i + 1, ocrText: "問題" + i + " 演習" + (i * 7), _p203DryRun: true,
    inkRatio: 12 + (i % 65), activeBlocks: 4 + (i % 13), redRatio: (i % 5 === 0) ? 2.1 : 0, colorTypes: 1 + (i % 4)
  });
  uniqAll.add(r.overallCheer.body);
  for (const it of r.items) for (const sc of it.sections) uniqAll.add(sc.body);
  if (uniqAll.size >= 60000) break;
}
if (uniqAll.size < 50000) throw new Error("Measured < 50000: " + uniqAll.size);

eng.resetRing();
const a = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: 1, ocrText: "計算 12+34=46" });
const b = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: 1, ocrText: "計算 12+35=47" });
if (a.overallCheer.body === b.overallCheer.body) throw new Error("Overall identical on slight diff");
for (let i = 0; i < a.items.length; i++) {
  for (let j = 0; j < a.items[i].sections.length; j++) {
    if (a.items[i].sections[j].body === b.items[i].sections[j].body) throw new Error("Section identical on slight diff");
  }
}

eng.resetRing();
const slotSeen = new Map();
for (let d = 1; d <= 1095; d++) {
  const r = eng.buildSevenItems(sig, "review", "数学", grade, { records: [] }, { pageNo: 1, serialNo: d, ocrText: "練習 " + d });
  const pairs = [["overall", r.overallCheer.body]];
  r.items.forEach(it => it.sections.forEach((sc, idx) => pairs.push([`i${it.id}_s${idx}`, sc.body])));
  for (const [k, v] of pairs) {
    if (!slotSeen.has(k)) slotSeen.set(k, new Set());
    if (slotSeen.get(k).has(v)) throw new Error("Duplicate in 3-year run: " + k);
    slotSeen.get(k).add(v);
  }
}
console.log("PHASE203_VERIFY_OK:", { theoretical: space.theoreticalTotal, measured: uniqAll.size, dup3y: 0 });
