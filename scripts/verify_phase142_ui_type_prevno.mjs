#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const files = [
  "v11_packs/v14_park_core.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(s), "Forbidden literal closing tag in " + f);
}
console.log("PASS [1]: 禁止リテラル閉じタグゼロ");

const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
const pcSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");

// 1. 「教科変更：」が削除され、「📚 教科を選択：」へ一本化されていること
assert(!v23Src.includes("<span>教科変更：</span>"), "v23から重複していた「教科変更：」が削除されている");
assert(pcSrc.includes("📚 教科を選択："), "メタカードの「📚 教科を選択：」が存在する");
console.log("PASS [2]: 「教科変更」を削除し「📚 教科を選択：」へ一本化済み");

// 2. 「えらび待ち」文言が「教科：えらび待ち」へ統一されていること
assert(!v23Src.includes('"・えらび待ち"'), "チップの旧「・えらび待ち」が除去されている");
assert(v23Src.includes('"・教科：えらび待ち"'), "チップが「・教科：えらび待ち」になっている");
assert(v23Src.includes('⚠️ 教科：えらび待ち'), "絞り込みボタン・バッジが「教科：えらび待ち」になっている");
assert(v23Src.includes('"教科：えらび待ち"'), "教科内訳が「教科：えらび待ち」になっている");
console.log("PASS [3]: 「教科：えらび待ち」への文言統一を確認");

// 3. detectLearningType と「前の自分（NO★★）と比べて」の実動作検証
const mType = pcSrc.match(/function extractOverviewBodyText[\s\S]*?function detectLearningType[\s\S]*?\n  \}/);
assert(mType, "detectLearningType 関数を抽出できる");
const sb = {
  isBelongingToRoot: () => true,
  getEntryContextForRoot: (root) => root && root._ent || null,
  console, Math, Number, String
};
vm.runInNewContext(mType[0], sb);

// ケースA: 添付画像と同等の手書き計算ノート（中1数学・赤丸あり・振り返り未記入・rank 27・各領域スコア 90〜120/1000）
const tCalcImg = sb.detectLearningType(
  { d1: 110, d2: 120, d3: 95, d4: 85, d5: 0 },
  { _ent: { extractedText: "", ocrText: "", evalResult: { rank: 27 }, imageMetrics: { densityScore: 42, structScore: 54, colorTypes: 2, inkRatio: 16.5 } } }
);
assert.strictEqual(tCalcImg, "drill", "手書き計算ノートは基礎トレーニング型(drill)と判定されるべき: " + tCalcImg);

// ケースB: 計算問題テキスト中心のノート
const tDrillTxt = sb.detectLearningType(
  { d1: 150, d2: 140, d3: 110, d4: 100, d5: 40 },
  { _ent: { extractedText: "計算練習 (1) 2x+3=11 (2) 5x-4=16 (3) 3a-2b+5a=8a-2b ワーク問1〜問10", ocrText: "", evalResult: { rank: 30 } } }
);
assert.strictEqual(tDrillTxt, "drill", "計算問題ノートはdrill: " + tDrillTxt);

// ケースC: 多色・高構造の整理まとめノート（手書き画像のみ）
const tRevImg = sb.detectLearningType(
  { d1: 220, d2: 290, d3: 180, d4: 140, d5: 150 },
  { _ent: { extractedText: "", ocrText: "", evalResult: { rank: 46 }, imageMetrics: { densityScore: 68, structScore: 78, colorTypes: 3, inkRatio: 26 } } }
);
assert.strictEqual(tRevImg, "review", "多色・高構造の整理ノートは授業復習・まとめ型(review): " + tRevImg);

// ケースD: 授業まとめテキストノート
const tRevTxt = sb.detectLearningType(
  { d1: 180, d2: 240, d3: 160, d4: 120, d5: 100 },
  { _ent: { extractedText: "今日の授業の板書まとめ。一次関数の公式とグラフの特徴、重要ポイントと例題の手順を整理した。", ocrText: "", evalResult: { rank: 42 } } }
);
assert.strictEqual(tRevTxt, "review", "授業まとめノートはreview: " + tRevTxt);

// ケースE: 問い・仮説・比較・考察のある探究ノート
const tInqTxt = sb.detectLearningType(
  { d1: 260, d2: 280, d3: 310, d4: 340, d5: 250 },
  { _ent: { extractedText: "なぜ塩を混ぜると氷がより冷たくなるのか疑問を持ち、仮説を立てて温度変化を比較し、原因と仕組みを考察した。", ocrText: "", evalResult: { rank: 74 } } }
);
assert.strictEqual(tInqTxt, "inquiry", "問い・仮説・比較・考察ノートは探究・自主学習2型(inquiry): " + tInqTxt);
console.log("PASS [4]: 今日の学習タイプ3分類（drill / review / inquiry）が正確に判定される");

// 4. 「前の自分（NO★★）と比べて」文言と serialNo 保持の確認
assert(pcSrc.includes('"📈 前の自分（NO" + prevNo + "）と比べて："'), "「前の自分（NO★★）と比べて」フォーマットが実装されている");
assert(pcSrc.includes("serialNo: curSerialNo"), "履歴に serialNo が保存される");
console.log("PASS [5]: 「前の自分（NO★★）と比べて」＆ serialNo 履歴連動を確認");

console.log("\nALL_PHASE142_PASSED 5/5");
