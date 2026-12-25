#!/usr/bin/env node
import fs from "fs";
import vm from "vm";
import assert from "assert";

const pcSrc = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const iqSrc = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");

assert(!/<\/(?:script|body|html)>/i.test(pcSrc), "v14_park_core.js に禁止閉じタグなし");
assert(pcSrc.includes('data-p147-simple-open="1"'), "評価画面に「かんたんまとめ（別タブで開く）」ボタンがある");
assert(pcSrc.includes("【学ぶまえ】めあてと計画を立てる（①）") && pcSrc.includes("【学んだあと】ふり返って次の作戦を立てる（⑥〜⑦）"), "既存の詳細評価画面（①〜⑦）がそのまま維持されている");
console.log("PASS [1]: 禁止閉じタグゼロ・既存画面維持・ボタン追加確認");

// VMで v14_study_inquiry100 & v14_park_core をロードして実データ検証
let openedHtml = "";
const sb = {
  window: {
    SL: {},
    addEventListener: () => {},
    open: () => ({
      document: {
        open: () => {},
        write: (h) => { openedHtml = h; },
        close: () => {}
      },
      focus: () => {}
    })
  },
  document: {
    readyState: "complete",
    head: { appendChild: () => {} },
    body: { appendChild: () => {}, querySelectorAll: () => [] },
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({
      style: {}, classList: { add: () => {}, remove: () => {}, contains: () => false },
      setAttribute: () => {}, getAttribute: () => null, appendChild: () => {},
      remove: () => {}, addEventListener: () => {}, click: () => {}
    }),
    addEventListener: () => {}
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  navigator: {},
  MutationObserver: function () { return { observe: () => {}, disconnect: () => {} }; },
  setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0, clearTimeout: () => {},
  console, Math, Number, String, Array, Object, Boolean, RegExp, Date, JSON, parseInt, isFinite
};
sb.window.window = sb.window;
vm.runInNewContext(iqSrc, sb);
vm.runInNewContext(pcSrc, sb);

const SS = sb.window.SL.V14SimpleSummary;
assert(SS && typeof SS.buildSimpleSummaryData === "function" && typeof SS.openSimpleSummaryTab === "function", "V14SimpleSummary APIが公開されている");

// テストA: 基礎練習(drill)が得意な中2数学ノート → 3〜5文・①〜⑦ラベルなし・基礎練習が最上位
const resJh = SS.buildSimpleSummaryData({
  sig: { d1: 55, d2: 195, d3: 70, d4: 50, d5: 0, facts: ["問題12問を丸付け・解き直し", "文字数120字"] },
  learnType: "drill",
  subject: "数学",
  gradeInfo: { tier: "jh", label: "中2", gradeNum: 8 },
  hist: { records: [{ serialNo: 4, total: 310 }], maruCount: 1 },
  curSerialNo: 5,
  prevNo: 4,
  prevTotal: 310,
  imageSrc: "data:image/png;base64,iVBORw0KGgo="
});
assert(resJh.goodPoints.length >= 3 && resJh.goodPoints.length <= 5, "よかったところが3〜5文であること: actual=" + resJh.goodPoints.length);
assert.strictEqual(resJh.goodPoints[0].key, "drill", "一番高スコアの基礎練習(drill)が1位に来ること: actual=" + resJh.goodPoints[0].key);
for (const gp of resJh.goodPoints) {
  assert(!/[①②③④⑤⑥⑦]/.test(gp.text), "よかったところに①〜⑦の番号見出しが含まれないこと: " + gp.text);
}
assert(resJh.goodPoints.some(gp => gp.text.includes("問題12問を丸付け・解き直し")), "具体的な事実がよかったところに組み込まれている");
assert(resJh.reflectionGuide.shortExample.includes("数学") && resJh.reflectionGuide.fillTemplate.length === 3, "振り返り書き方例と3ステップ穴うめヒントが生成される");
assert(resJh.reflectionGuide.valueWhy.includes("メタ認知") || resJh.reflectionGuide.valueWhy.includes("価値づけ"), "メタ認知と価値づけの意味づけが含まれる");
console.log(`PASS [2]: 中2数学・よかった順(${resJh.goodPoints.length}文, 1位=${resJh.goodPoints[0].key})＆振り返り書き方例を確認`);

// テストB: 小1国語（低学年表記・ひらがな配慮）＆別タブHTML生成確認
const openRes = SS.openSimpleSummaryTab({
  sig: { d1: 35, d2: 95, d3: 60, d4: 45, d5: 40, facts: ["ていねいに色分け", "ふりかえり1文あり"] },
  learnType: "review",
  subject: "国語",
  gradeInfo: { tier: "low", label: "小1", gradeNum: 1 },
  hist: { records: [], maruCount: 0 },
  curSerialNo: 1,
  prevNo: 0,
  prevTotal: null,
  imageSrc: "data:image/png;base64,iVBORw0KGgo="
});
assert.strictEqual(openRes.ok, true, "別タブ出力が成功する");
assert(openedHtml.includes("data:image/png;base64,iVBORw0KGgo="), "別タブHTMLに取り組んだ画像が含まれる");
assert(openedHtml.includes("よかったところ 1") && openedHtml.includes("ふりかえり"), "別タブHTMLによかったところと振り返りアドバイスが含まれる");
assert(openedHtml.includes("p147-btn-speak") && openedHtml.includes("p147-btn-print"), "音声読み上げ・印刷ボタンが含まれる");
assert(!openedHtml.includes("① 今日のめあてと計画"), "別タブHTMLに①〜⑦の旧形式枠が混入しない");
console.log("PASS [3]: 小1国語・別タブHTML（画像＋よかった順3〜5文＋振り返り書き方例＋音声読み上げ）を確認");

// テストC: 探究型(inquiry)では「教科の見方(lens)」や「自分の言葉(own)」が上位に来ること
const resInq = SS.buildSimpleSummaryData({
  sig: { d1: 45, d2: 80, d3: 110, d4: 130, d5: 45, facts: ["なぜこうなるかの理由と比較あり"] },
  learnType: "inquiry",
  subject: "理科",
  gradeInfo: { tier: "high", label: "小6", gradeNum: 6 },
  hist: { records: [], maruCount: 0 },
  curSerialNo: 2,
  prevNo: 0,
  prevTotal: null,
  imageSrc: ""
});
assert(["lens", "own"].includes(resInq.goodPoints[0].key), "探究型では見方(lens)または自分の言葉(own)が上位に来ること: actual=" + resInq.goodPoints[0].key);
console.log(`PASS [4]: 小6理科・探究型での順位連動(1位=${resInq.goodPoints[0].key})を確認`);

console.log("\nALL_PHASE147_PASSED 4/4");
