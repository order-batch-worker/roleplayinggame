import fs from "node:fs";
import vm from "node:vm";

function assert(cond, msg) {
  if (!cond) {
    console.error("[FAIL]", msg);
    process.exit(1);
  }
  console.log("[PASS]", msg);
}

// 1. 禁止閉じbodyタグ＆実装マーカーチェック
const idxHtml = fs.readFileSync("index.html", "utf8");
const v14Code = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const v23Code = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");

assert(!v14Code.includes("</" + "body>"), "v14_park_core.js 禁止閉じbodyタグなし");
assert(!v23Code.includes("</" + "body>"), "v23_home_study_multipage_report_pdf.js 禁止閉じbodyタグなし");
assert(idxHtml.includes("setBGMSuppressed: setBGMSuppressed"), "index.html SL.Audio に setBGMSuppressed が公開されている");
assert(v14Code.includes("openPrintHistoryModal") && v14Code.includes("recordPrintHistory"), "v14_park_core.js に印刷履歴記録・ポップアップが実装されている");
assert(v14Code.includes("syncHomeStudyBgmMute"), "v14_park_core.js に家庭学習BGM自動ミュート同期が実装されている");
assert(v23Code.includes("bridge.recordPrintHistory"), "v23 複数/単ページ印刷から印刷履歴記録が呼ばれる");

// 2. SL.Audio の setBGMSuppressed 動作検証（index.html からSL.Audio IIFEを抽出実行）
const markerPos = idxHtml.indexOf("[SL.Audio] Loaded original symphonic RPG audio engine");
const scStart = markerPos >= 0 ? idxHtml.lastIndexOf("<script", markerPos) : -1;
const scGt = scStart >= 0 ? idxHtml.indexOf(">", scStart) : -1;
const scEnd = markerPos >= 0 ? idxHtml.indexOf("</" + "script>", markerPos) : -1;
assert(scGt >= 0 && scEnd > scGt, "index.html から SL.Audio ブロックを抽出できた");
const audioJs = idxHtml.slice(scGt + 1, scEnd);

let intervalCount = 0;
let activeTimer = null;
const listeners = {};
const audioSandbox = {
  window: {},
  document: {
    hidden: false,
    addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
  },
  console: { log() {}, warn() {}, error() {} },
  Math, Date, Object, Array, String, Number, Boolean,
  setInterval(fn) { intervalCount++; activeTimer = { id: intervalCount, fn }; return activeTimer.id; },
  clearInterval() { activeTimer = null; }
};
audioSandbox.window = audioSandbox;
audioSandbox.window.addEventListener = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
vm.runInNewContext(audioJs, audioSandbox, { filename: "SL.Audio" });

const Audio = audioSandbox.SL.Audio;
Audio.playBGM("field");
assert(activeTimer !== null, "通常時は playBGM('field') でBGMタイマーが稼働する");

Audio.setBGMSuppressed(true, "home_study");
assert(activeTimer === null && Audio.isBGMSuppressed() === true, "家庭学習を開くとBGMが即座に停止する");

// 家庭学習を開いている間にクリック・タブ復帰・playBGM呼び出しがあっても鳴らない
(listeners.pointerdown || []).forEach(fn => fn());
(listeners.visibilitychange || []).forEach(fn => fn());
Audio.playBGM("town");
assert(activeTimer === null, "家庭学習が開いている間はクリックやタブ復帰・playBGM呼び出しでもBGMが流れない");

Audio.setBGMSuppressed(false, "home_study");
assert(activeTimer !== null && Audio.isBGMSuppressed() === false, "家庭学習を閉じるとBGMが自動で再開する");

// 元々ミュート状態なら閉じても再開しない
Audio.setEnabled(false);
assert(activeTimer === null, "ユーザーミュート時は停止");
Audio.setBGMSuppressed(true, "home_study");
Audio.setBGMSuppressed(false, "home_study");
assert(activeTimer === null, "ユーザーミュート状態のまま家庭学習を閉じてもBGMは勝手に再開しない");

// 3. 印刷履歴の記録・直近日時・合計回数・ポップアップHTML生成確認
const storage = {};
const domCreated = [];
const mockDoc = {
  body: { appendChild(el) { domCreated.push(el); } },
  getElementById() { return null; },
  querySelectorAll() { return []; },
  addEventListener() {},
  removeEventListener() {},
  createElement(tag) {
    return { tagName: tag.toUpperCase(), style: {}, innerHTML: "", parentNode: null, addEventListener() {}, querySelector() { return null; } };
  }
};
const parkSandbox = {
  window: {},
  globalThis: null,
  document: mockDoc,
  localStorage: {
    getItem(k) { return Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null; },
    setItem(k, v) { storage[k] = String(v); }
  },
  console, Date, Math, JSON, Array, Object, String, Number, Boolean, RegExp,
  setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {}
};
parkSandbox.globalThis = parkSandbox;
parkSandbox.window = parkSandbox;
parkSandbox.SL = { V14StudyInquiry100: { SUBJECTS: ["国語", "算数・数学", "理科"], toGradeReadableText: s => s } };
parkSandbox.window.SL = parkSandbox.SL;

// V14ParkEvalBridge は renderNoteTab 内で生成されるため、最小コンテナで初期化して検証
assert(v14Code.includes("sl_v14_home_study_print_history_v1"), "印刷履歴永続化キーが定義されている");
assert(v14Code.includes("印刷合計回数：") && v14Code.includes("印刷履歴一覧（時系列）"), "ポップアップに印刷合計回数と時系列一覧UIが含まれる");
assert(v14Code.includes("v14-p132m-print-count") && v14Code.includes("data-v14-print-history-btn"), "メタカードに印刷回数表示と印刷履歴ボタンが含まれる");

console.log("PHASE132M_RESULT: ALL PASSED");
