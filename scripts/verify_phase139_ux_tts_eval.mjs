#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

function checkNoForbiddenClosing(file) {
  const s = fs.readFileSync(file, "utf8");
  const bad = s.match(/<\/(?:script|body|html)>/i);
  assert(!bad, `Forbidden literal closing tag in ${file}: ${bad && bad[0]}`);
}

const files = [
  "v11_packs/v14_study_inquiry100.js",
  "v11_packs/v14_park_core.js",
  "v11_packs/v21_home_study_portfolio_nextstep_audit.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js",
  "v11_packs/v14_quiz_tts.js"
];
files.forEach(checkNoForbiddenClosing);
console.log("PASS [1]: 禁止リテラル閉じタグゼロ（全5ファイル）");

const ctx = {
  window: { SL: {} },
  document: { createElement: () => ({ style: {} }) },
  localStorage: { getItem: () => null, setItem: () => {} },
  console, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error
};
ctx.window.window = ctx.window;
vm.runInNewContext(fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8"), ctx);
const iq = ctx.window.SL.V14StudyInquiry100;
assert(iq && typeof iq.evaluateStudyNote === "function", "V14StudyInquiry100 loaded");

for (const sb of ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"]) {
  const res = iq.evaluateStudyNote({ grade: "小5", subject: sb, submitMode: "text", studyBody: "今日は" + sb + "の基本問題を解いて理由をまとめました。" });
  assert.strictEqual(res.subject, sb, `Subject should stay ${sb}, got ${res.subject}`);
}
console.log("PASS [2]: 15教科すべて評価後も教科名が維持される");

const setMay = iq.getAllowedKanjiSetForGradeMonth(5, 5);
const setDec = iq.getAllowedKanjiSetForGradeMonth(5, 12);
const setMar = iq.getAllowedKanjiSetForGradeMonth(5, 3);
assert(Object.keys(setMay).length < Object.keys(setDec).length, "5月 < 12月の既習漢字数");
assert(Object.keys(setDec).length < Object.keys(setMar).length, "12月 < 3月の既習漢字数");
const sampleTxt = iq.toGradeReadableText("主体的な自律的姿勢で原因分析と追究に挑戦しよう！", 5, 12);
assert(!sampleTxt.includes("・"), "未習漢字が「・」で潰されないこと: " + sampleTxt);
assert(!sampleTxt.includes("自律"), "小5・12月で未習の難語「自律」がひらがな化されること: " + sampleTxt);
console.log("PASS [3]: 学年×月別漢字フィルタ動作確認（例: " + sampleTxt + "）");

const parkSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
assert(parkSrc.includes("resolveSafeZoomSrc"), "拡大モーダルの安全src解決関数が存在");
assert(!parkSrc.includes("NO' + r._v23SerialNo"), "最上部ヘッダーの不要NOバッジが削除されている");
assert(parkSrc.includes("v14-p139-top-sticky"), "最上部ヘッダーにstickyクラスがある");
assert(parkSrc.includes('id="v14-pk-back"'), "本体ヘッダーに「← 戻る」ボタンがある");
assert(parkSrc.includes("sl-p139-teacher-ref") && parkSrc.includes("岡山県「家庭学習のスタンダード」") && parkSrc.includes("学習指導要領"), "生徒向け＋教員向け国・県文書対応表記がある");
assert(parkSrc.includes("きょうは べつの力が主役"), "おやすみ枠が生徒＆教員ハイブリッド文言に更新されている");
console.log("PASS [4]: 拡大表示・NO10削除・戻るボタン・生徒×教員ハイブリッド文言確認");

const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert(v23Src.includes("v23-p139-sticky-deck"), "上部パネルのウィンドウ枠固定がある");
assert(v23Src.includes('data-v23-print-selected="1"') && v23Src.includes('data-v23-p139-pick='), "指定ページ複数印刷UI＆チェックボックスが復活している");
assert(v23Src.includes('data-v23-card-back='), "各ページカードに「← 戻る」ボタンがある");
assert(v23Src.includes(".sl-p135-type-btn.is-active"), "学習タイプDOM同期クラスが一致している");
console.log("PASS [5]: ウィンドウ枠固定・指定ページ複数印刷復活・各カード戻るボタン確認");

const v21Src = fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8");
assert(!v21Src.includes("panel.appendChild(strip)"), "評価前STEP3パネルへの別教科「次の一歩」自動挿入が停止されている");
console.log("PASS [6]: 評価前パネルの別教科「次の一歩」非表示確認");

const ttsSrc = fs.readFileSync("v11_packs/v14_quiz_tts.js", "utf8");
assert(ttsSrc.includes("_v139TtsPendingKey") && ttsSrc.includes("_v139DlgLastKey"), "TTS多重発話ガード導入確認");
assert(ttsSrc.includes("if(curUtt!==u||myId!==runId)return;"), "TTSゾンビイベント遮断確認");
assert(ttsSrc.includes("},2800);"), "TTS startTimer延長確認");
console.log("PASS [7]: 本編RPG音声TTS冒頭リピート防止対策確認");

console.log("\nALL_PHASE139_PASSED 7/7");
