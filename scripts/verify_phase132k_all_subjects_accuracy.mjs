import fs from "node:fs";
import vm from "node:vm";

function runPack(file, ctx) {
  const code = fs.readFileSync(file, "utf8");
  vm.runInNewContext(code, ctx, { filename: file });
}

const ctx = {
  window: { SL: {} },
  document: { readyState: "complete", addEventListener: () => {}, getElementById: () => null, createElement: () => ({ style: {} }), head: { appendChild: () => {} }, body: { appendChild: () => {} } },
  localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  TextDecoder, Uint8Array, DataView, ArrayBuffer, Promise,
  console, Math, Date, RegExp, Error, Object, Array, String, Number, Boolean, JSON,
  parseInt, parseFloat, isNaN, setTimeout, clearTimeout,
};
ctx.globalThis = ctx;
ctx.SL = ctx.window.SL;

runPack("v11_packs/v14_study_inquiry100.js", ctx);
runPack("v11_packs/v18_phase52_home_eval_feedback_pro.js", ctx);

const iq = ctx.window.SL.V14StudyInquiry100;
const p52 = ctx.window.SL.V18Phase52HomeEvalFeedbackPro;

let pass = 0, fail = 0;
function check(name, cond, detail = "") {
  if (cond) { console.log(`[PASS] ${name}`); pass++; }
  else { console.error(`[FAIL] ${name} ${detail}`); fail++; }
}

// 1. 全10教科＋情報・総合・その他 が SUBJECTS に独立存在
const expectedSubjects = ["国語", "算数・数学", "理科", "社会", "英語・外国語", "音楽", "図画工作・美術", "保健体育", "技術", "家庭", "情報・総合・その他"];
check("SUBJECTSに全10教科+総合が含まれる", expectedSubjects.every((s) => iq.SUBJECTS.includes(s)), JSON.stringify(iq.SUBJECTS));

// 2. 全10教科の正常判定＋誤爆トラップ17ケース
const detectCases = [
  ["国語(正常)", "物語の登場人物の心情の変化を段落ごとにまとめた。漢字の書き取りも練習した。", "自主学習.pdf", "国語"],
  ["算数・数学(正常)", "連立方程式の文章題を解き、一次関数のグラフと交点の関係を整理した。", "自主学習.pdf", "算数・数学"],
  ["理科(正常)", "光合成の対照実験の結果を整理し、葉の蒸散との関係を考察した。", "自主学習.pdf", "理科"],
  ["社会(正常)", "江戸幕府の政策と明治維新の改革を比較し、年表にまとめた。", "自主学習.pdf", "社会"],
  ["英語(正常)", "不定詞と動名詞の使い分けを例文で整理し、英作文を3問作った。", "自主学習.pdf", "英語・外国語"],
  ["音楽(正常)", "合唱曲の強弱記号と旋律の盛り上がりを確認し、リコーダーを練習した。", "自主学習.pdf", "音楽"],
  ["美術(正常)", "一点透視図法を使って遠近感のある構図をデッサンした。", "自主学習.pdf", "図画工作・美術"],
  ["保健体育(正常)", "バスケットボールのパス練習と感染症予防についてまとめた。", "自主学習.pdf", "保健体育"],
  ["技術(正常)", "木材加工のけがき手順とプログラミングのアルゴリズムを整理した。", "自主学習.pdf", "技術"],
  ["家庭(正常)", "五大栄養素の働きと献立の工夫、ミシンの使い方をまとめた。", "自主学習.pdf", "家庭"],
  ["罠1: 自己評価△入り国語", "今日のめあて：漢字を丁寧に書く。自己評価：○できた △もう少し", "自主学習.pdf", "国語"],
  ["罠2: 英文法ノート", "英文法のまとめ。三単現のsと過去形のルールを復習した。", "自主学習.pdf", "英語・外国語"],
  ["罠3: 社会・将来の仕事と輸入割合", "将来の仕事について調べ、日本の食料輸入の割合をグラフで比較した。", "自主学習.pdf", "社会"],
  ["罠4: 美術の絵画鑑賞", "印象派の絵画を鑑賞し、色使いや光の効果について感想を書いた。", "自主学習.pdf", "図画工作・美術"],
  ["罠5: 保健体育の呼吸・血液", "運動時の呼吸と血液の働き、持久走のペース配分をまとめた。", "自主学習.pdf", "保健体育"],
  ["罠6: 理科の体積と速さ", "音の速さと気体の体積の変化をグラフにまとめた。", "自主学習.pdf", "理科"],
  ["罠7: 英単語max=/day=混入", "max=10 day=2 summary notes", "自主学習.pdf", ""],
  ["罠8: 補助語1語だけの曖昧メモ", "グラフの割合を見て少し考えた。", "自主学習.pdf", ""],
  ["罠9: 英語長文(Phase132D互換)", "I went to the park with my friends because we had a school event there.", "note.pdf", "英語・外国語"],
  ["罠10: ファイル名英語(eigo.pdf)", "単語を少し確認した。", "eigo.pdf", "英語・外国語"],
];

for (const [label, txt, fn, expect] of detectCases) {
  const got = iq.detectSubjectFromText(txt, fn);
  check(`判別: ${label}`, got === expect, `got="${got}" expect="${expect}"`);
}

// 3. Phase 52 normalizeSubject10 全教科マッピング検証（「英語・外国語」→「国語」化け防止！）
const normCases = [
  ["国語", "国語"],
  ["算数・数学", "数学"],
  ["理科", "理科"],
  ["社会", "社会"],
  ["英語・外国語", "外国語"],
  ["外国語", "外国語"],
  ["音楽", "音楽"],
  ["図画工作・美術", "美術"],
  ["図画工作", "美術"],
  ["保健体育", "保健体育"],
  ["技術", "技術"],
  ["家庭", "家庭"],
];
for (const [inp, expect] of normCases) {
  const got = p52.normalizeSubject10(inp);
  check(`正規化10: ${inp} -> ${expect}`, got === expect, `got="${got}"`);
}

// 4. v23 の前ページ教科伝染が除去されているか
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
check("v23で前ページ教科の無条件引き継ぎが除去されている", !v23Src.includes("return { subject: prevDetected, autoDetected: true"));

console.log(`PHASE132K_RESULT: ${pass}/${pass + fail} PASS`);
if (fail > 0) process.exit(1);
