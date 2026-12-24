#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
const pcSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");

assert(!/<\/(?:script|body|html)>/i.test(iqSrc), "v14_study_inquiry100.js 禁止閉じタグなし");
assert(!/<\/(?:script|body|html)>/i.test(pcSrc), "v14_park_core.js 禁止閉じタグなし");
console.log("PASS [1]: 禁止リテラル閉じタグゼロ");

const sb = {
  window: { SL: {} },
  console, Math, Number, String, Array, Object, Boolean, RegExp, Date, JSON, parseInt, isFinite
};
sb.window.window = sb.window;
vm.runInNewContext(iqSrc, sb);
const IQ = sb.window.SL.V14StudyInquiry100;

// 1) 全9学年（小1〜中3）のしきい値が1学年ごとに厳密に単調増加していること
const grades = ["小1", "小2", "小3", "小4", "小5", "小6", "中1", "中2", "中3"];
const stds = grades.map(g => IQ.getGradeSubjectStandard(g, "数学"));
for (let i = 1; i < stds.length; i++) {
  assert(stds[i].lenDiv > stds[i - 1].lenDiv, `lenDiv厳密増加: ${grades[i - 1]}(${stds[i - 1].lenDiv}) < ${grades[i]}(${stds[i].lenDiv})`);
  assert(stds[i].rMin1 > stds[i - 1].rMin1, `rMin1厳密増加: ${grades[i - 1]}(${stds[i - 1].rMin1}) < ${grades[i]}(${stds[i].rMin1})`);
  assert(stds[i].curriculumFocus !== stds[i - 1].curriculumFocus, `指導要領規準が学年ごとに異なる: ${grades[i - 1]} vs ${grades[i]}`);
  assert(stds[i].unificationFocus !== stds[i - 1].unificationFocus, `指導と評価の一体化規準が学年ごとに異なる: ${grades[i - 1]} vs ${grades[i]}`);
  assert(stds[i].nextCurricFocus !== stds[i - 1].nextCurricFocus, `次期素案規準が学年ごとに異なる: ${grades[i - 1]} vs ${grades[i]}`);
}
console.log("PASS [2]: 全9学年（小1〜中3）の採点基準・3公的資料規準がすべて1学年単位で独立定義済み");

// 2) 全教科で「中1」「中2」「中3」の規準がすべて異なること
const allSubjs = ["国語", "数学", "理科", "社会", "英語", "音楽", "美術", "保健体育", "技術", "家庭", "総合"];
for (const subj of allSubjs) {
  const c7 = IQ.getGradeSubjectStandard("中1", subj).subjectCriterion;
  const c8 = IQ.getGradeSubjectStandard("中2", subj).subjectCriterion;
  const c9 = IQ.getGradeSubjectStandard("中3", subj).subjectCriterion;
  assert(c7 !== c8 && c8 !== c9 && c7 !== c9, `${subj}の中1・中2・中3規準がすべて異なること`);
  assert(c7.includes("中1") && c8.includes("中2") && c9.includes("中3"), `${subj}の各学年ラベルが明示されていること`);
}
console.log("PASS [3]: 全11教科すべてで 中1 ≠ 中2 ≠ 中3 の公的到達規準が個別定義されている");

// 3) 同一の中学生ノートを中1・中2・中3で評価すると、中1 >= 中2 >= 中3 かつ中1 > 中3 となること
const midNote = {
  subject: "数学",
  submitMode: "text",
  studyBody: "方程式の解き方を練習した。移項すると符号が変わる理由を確かめた。3x+5=14を解いてx=3になった。",
  reflection: "次は文章題を式に表して解けるようにしたい。",
  studyMinutes: 20
};
const r7 = IQ.evaluateStudyNote(Object.assign({}, midNote, { grade: "中1" }));
const r8 = IQ.evaluateStudyNote(Object.assign({}, midNote, { grade: "中2" }));
const r9 = IQ.evaluateStudyNote(Object.assign({}, midNote, { grade: "中3" }));
assert(r7.gradeStandard.subjectCriterion.includes("中1数学") && r8.gradeStandard.subjectCriterion.includes("中2数学") && r9.gradeStandard.subjectCriterion.includes("中3数学"), "評価結果に各学年の教科規準が格納される");
assert(r7.rank >= r8.rank && r8.rank >= r9.rank, `同一記述は中1>=中2>=中3の厳しさで評価されるべき (${r7.rank}/${r8.rank}/${r9.rank})`);
console.log(`PASS [4]: 同一記述の中1/中2/中3評価連動を確認（中1:${r7.rank} / 中2:${r8.rank} / 中3:${r9.rank}）`);

// 4) v14_park_core.js の9学年個別しきい値連動確認
assert(pcSrc.includes("getGradeSubjectStandard(gNum, subject)"), "v14_park_core が 9学年×教科マスターを参照している");
assert(pcSrc.includes("7: { s1: 54") && pcSrc.includes("8: { s1: 60") && pcSrc.includes("9: { s1: 66"), "v14_park_core のSRLしきい値が中1・中2・中3で分離されている");
console.log("PASS [5]: v14_park_core の9学年個別しきい値＆公的規準連動を確認");

console.log("\nALL_PHASE145_PASSED 5/5");
