#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const files = [
  "v11_packs/v14_study_inquiry100.js",
  "v11_packs/v14_park_core.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(s), "Forbidden literal closing tag in " + f);
}
console.log("PASS [1]: 禁止リテラル閉じタグゼロ");

const ctx = {
  window: { SL: {} },
  document: { createElement: () => ({ style: {} }) },
  localStorage: { getItem: () => null, setItem: () => {} },
  console, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error
};
ctx.window.window = ctx.window;
vm.runInNewContext(fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8"), ctx);
const iq = ctx.window.SL.V14StudyInquiry100;
const avail15 = ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];

// 手書きOCR相当の数式・途中式テキストが全体割合で数学／算数と正しく判別されること
const ocrMathJh = "(1) 2x + 3 = 11\n2x = 8\nx = 4\n(2) 3a - 2b + 5a\n= 8a - 2b\n△ABC ∠A = 60°";
const detMath = iq.detectSubjectComprehensive({ ocrText: ocrMathJh, availableSubjects: avail15, grade: "中2" });
assert.strictEqual(detMath.subject, "数学", "手書き代数・図形OCRは数学と判別されるべき: " + JSON.stringify(detMath));
assert.strictEqual(detMath.autoDetected, true);
assert(detMath.ratioPct >= 70, "全体割合が高いこと: " + detMath.ratioPct);
console.log("PASS [2]: 手書き数学OCRを全体割合で「数学」と自動判別（割合 " + detMath.ratioPct + "%）");

const ocrCalcElem = "(1) 12 + 34 = 46\n(2) 56 - 19 = 37\n(3) 3/4 + 1/4 = 1";
const detSansu = iq.detectSubjectComprehensive({ ocrText: ocrCalcElem, availableSubjects: avail15, grade: "小5" });
assert.strictEqual(detSansu.subject, "算数", "小学生の計算OCRは算数と判別されるべき: " + JSON.stringify(detSansu));
const detMathCalcJh = iq.detectSubjectComprehensive({ ocrText: ocrCalcElem, availableSubjects: avail15, grade: "中1" });
assert.strictEqual(detMathCalcJh.subject, "数学", "中学生の計算OCRは数学と判別されるべき: " + JSON.stringify(detMathCalcJh));
console.log("PASS [3]: 学年連動で計算ノートを小5=算数 / 中1=数学へ自動振り分け");

// テキスト空の手書きページが「情報・総合・その他」にならないこと
const detEmpty = iq.detectSubjectComprehensive({ ocrText: "", extractedText: "", availableSubjects: avail15, grade: "中2" });
assert.strictEqual(detEmpty.subject, "", "空手書きは情報へ誤フォールバックしないこと");
assert.strictEqual(detEmpty.needsSubjectConfirm, true);
console.log("PASS [4]: 判別不能時に「情報・総合・その他」へ誤フォールバックしない");

// v23 ソース確認（空欄提出を「情報・総合・その他」にしない＋OCR進捗・自動リスト反映あり）
const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert(!v23Src.includes('var selectedSubj = String((params && params.subject) || "情報・総合・その他");'), "evaluateMultiPagesの強制「情報・総合・その他」置換が除去されている");
assert(v23Src.includes("runHandwrittenOcrOnDataUrl") && v23Src.includes("refreshSingleCardAfterAutoDetect"), "手書きOCR→全体割合判別→ドロップダウン自動反映が実装されている");
console.log("PASS [5]: v23 強制「情報」置換除去＆手書きOCRライブ自動反映を確認");

console.log("\nALL_PHASE140_PASSED 5/5");
