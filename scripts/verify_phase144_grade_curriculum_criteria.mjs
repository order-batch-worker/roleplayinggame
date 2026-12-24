#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
const pcSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");

assert(!/<\/(?:script|body|html)>/i.test(iqSrc), "v14_study_inquiry100.js 禁止閉じタグなし");
assert(!/<\/(?:script|body|html)>/i.test(pcSrc), "v14_park_core.js 禁止閉じタグなし");
console.log("PASS [1]: 禁止リテラル閉じタグゼロ");

// VMで v14_study_inquiry100 をロードし、同一ノートを「小1」と「中3」で評価比較
const sb = {
  window: { SL: {} },
  console, Math, Number, String, Array, Object, Boolean, RegExp, Date, JSON, parseInt, isFinite
};
sb.window.window = sb.window;
vm.runInNewContext(iqSrc, sb);
const IQ = sb.window.SL.V14StudyInquiry100;
assert(typeof IQ.getGradeCurriculumStandard === "function", "getGradeCurriculumStandard が公開されている");

const stdLow = IQ.getGradeCurriculumStandard("小1");
const stdMid = IQ.getGradeCurriculumStandard("小4");
const stdHigh = IQ.getGradeCurriculumStandard("小6");
const stdJh = IQ.getGradeCurriculumStandard("中3");
assert(stdLow.lenDiv < stdMid.lenDiv && stdMid.lenDiv < stdHigh.lenDiv && stdHigh.lenDiv < stdJh.lenDiv, "文字数基準が 小1 < 小4 < 小6 < 中3 で段階的に上がっている");
assert(stdLow.rMin1 < stdMid.rMin1 && stdMid.rMin1 < stdHigh.rMin1 && stdHigh.rMin1 < stdJh.rMin1, "振り返り記述量基準が 小1 < 小4 < 小6 < 中3 で段階的に上がっている");
assert(stdJh.nextCurricFocus.includes("統合的な理解") && stdJh.nextCurricFocus.includes("総合的に発揮"), "中学校規準に次期素案の統合的理解・総合的発揮が含まれる");
console.log("PASS [2]: 学年段階別・公的資料基準（小1〜中3）の段階設定を確認");

// 同一の短いノート（小1なら十分立派、中3なら記述不足）でランク差が出ることを確認
const sampleNote = {
  subject: "算数",
  submitMode: "text",
  studyBody: "たしざんを5もんやった。3+4=7になった。まえとおなじやりかたでできた。",
  reflection: "つぎはひきざんもがんばりたい。",
  studyMinutes: 15
};
const resG1 = IQ.evaluateStudyNote(Object.assign({}, sampleNote, { grade: "小1" }));
const resG9 = IQ.evaluateStudyNote(Object.assign({}, sampleNote, { grade: "中3" }));
assert(resG1.gradeStandard && resG1.gradeStandard.tier === "low", "小1評価に low 規準が適用されている");
assert(resG9.gradeStandard && resG9.gradeStandard.tier === "jh", "中3評価に jh 規準が適用されている");
assert(resG1.rank > resG9.rank, `同一の短い記述は小1基準の方が高く評価されるべき (小1=${resG1.rank}, 中3=${resG9.rank})`);
console.log(`PASS [3]: 同一記述の評価差を確認（小1: ランク${resG1.rank} ＞ 中3: ランク${resG9.rank}）`);

// v14_park_core.js の getGradeCurriculumCriterion / buildTeacherBaton の反映確認
assert(pcSrc.includes("function getGradeCurriculumCriterion(gradeInfo, subject)"), "v14_park_core に学年別規準関数がある");
assert(pcSrc.includes("scores[1] >= gCrit.s1") && pcSrc.includes("scores[2] >= gCrit.s2") && pcSrc.includes("scores[3] >= gCrit.s3"), "SRL7項目のしきい値が学年別規準(gCrit)へ連動している");
assert(pcSrc.includes("評価規準（") && pcSrc.includes("統合的な理解"), "教員バトン・所見案へ選択学年の公的規準が反映されている");
console.log("PASS [4]: SRL7項目しきい値・教員バトン・所見案の学年規準連動を確認");

console.log("\nALL_PHASE144_PASSED 4/4");
