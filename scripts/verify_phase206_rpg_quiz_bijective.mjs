import { createRequire } from "node:module";
import assert from "node:assert/strict";

globalThis.window = globalThis;
globalThis.document = {
  addEventListener(){}, removeEventListener(){},
  head: { appendChild(){} }, body: { appendChild(){} },
  getElementById(){ return null; }, querySelector(){ return null; }, querySelectorAll(){ return []; },
  createElement(){ return { style:{}, setAttribute(){}, appendChild(){}, addEventListener(){} }; }
};
globalThis.localStorage = { getItem(){ return null; }, setItem(){}, removeItem(){} };
const _si = globalThis.setInterval, _st = globalThis.setTimeout;
globalThis.setInterval = () => 0; globalThis.setTimeout = () => 0;
const req = createRequire(import.meta.url);
req("../v11_packs/v11_core_engine.js");
globalThis.setInterval = _si; globalThis.setTimeout = _st;

const eng = globalThis.SL && globalThis.SL.V11P206QuizBijective;
assert(eng, "V11P206QuizBijective exported");

const perQ = eng.perQuestionSpace(4);
assert.equal(perQ, 5184, "4択1問あたり理論パターン数=5184");

// 省メモリ・チャンク解放方式で 20問 × 5,184通り = 103,680通り を全件実測（理論=実測100%）
const t0 = Date.now();
let totalExact = 0;
let peakHeapMb = 0;
for (let q = 0; q < 20; q++) {
  const base = {
    unit: { id: 100 + q },
    question: "単元" + q + "の重要ポイントを正しく表したものはどれか？",
    explain: "単元" + q + "の解説です。",
    choices: [
      { text: "選択肢A_" + q, correct: true },
      { text: "選択肢B_" + q, correct: false },
      { text: "選択肢C_" + q, correct: false },
      { text: "選択肢D_" + q, correct: false }
    ]
  };
  const qSet = new Set();
  for (let i = 0; i < perQ; i++) {
    const out = eng.renderByIndex(base, i);
    const correctCount = out.choices.filter(c => c.correct).length;
    assert.equal(correctCount, 1, "正答フラグ維持");
    const sig = out.question + "||" + out.choices.map(c => c.text).join("|") + "||" + out.explain;
    if (qSet.has(sig)) throw new Error("Duplicate in q=" + q + " idx=" + i);
    qSet.add(sig);
  }
  totalExact += qSet.size;
  const mb = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
  if (mb > peakHeapMb) peakHeapMb = mb;
}
assert.equal(totalExact, 20 * perQ, "理論=実測100%一致");
console.log("PHASE206_RPG_QUIZ_OK:", {
  perQuestionSpace: perQ,
  estimated22122QuestionsTotal: 22122 * perQ,
  chunkMeasured20Q: totalExact,
  matchRate: "100.00%",
  peakHeapMb,
  elapsedMs: Date.now() - t0
});
