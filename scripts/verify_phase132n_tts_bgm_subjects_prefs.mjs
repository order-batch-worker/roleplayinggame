import fs from "node:fs";
import vm from "node:vm";

function assert(cond, msg) {
  if (!cond) {
    console.error("[FAIL]", msg);
    process.exit(1);
  }
  console.log("[PASS]", msg);
}

const idxHtml = fs.readFileSync("index.html", "utf8");
const v14Code = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const iqCode = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
const v23Code = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
const ttsCode = fs.readFileSync("v11_packs/v18_universal_tts_guide.js", "utf8");
const bgmCode = fs.readFileSync("v11_packs/v12_bgm_engine.js", "utf8");
const epicCode = fs.readFileSync("v11_packs/v12_epic_field_bgm.js", "utf8");

for (const [name, code] of [["v14_park_core.js", v14Code], ["v14_study_inquiry100.js", iqCode], ["v23", v23Code], ["v18_tts", ttsCode], ["v12_bgm", bgmCode], ["v12_epic", epicCode]]) {
  assert(!code.includes("</" + "body>"), `禁止閉じbodyタグなし: ${name}`);
}
assert(idxHtml.includes("v14_park_core.js?v=76&p=132n") && idxHtml.includes("v23_home_study_multipage_report_pdf.js?v=131&p=132n"), "index.html のキャッシュバスティングが p=132n に更新されている");

const sb = {
  window: { SL: {} },
  document: { readyState: "complete", addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {} }), head: { appendChild() {} }, body: { appendChild() {} } },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  TextDecoder, Uint8Array, DataView, ArrayBuffer, Promise,
  console, Math, Date, RegExp, Error, Object, Array, String, Number, Boolean, JSON,
  parseInt, parseFloat, isNaN, setTimeout, clearTimeout
};
sb.globalThis = sb;
sb.SL = sb.window.SL;
vm.runInNewContext(iqCode, sb, { filename: "v14_study_inquiry100.js" });
const iq = sb.SL.V14StudyInquiry100;
const expected15 = ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
assert(typeof iq._v23OrigEvaluateStudyNote === "function", "_v23OrigEvaluateStudyNote が公開されている");
assert(JSON.stringify(iq.SUBJECTS) === JSON.stringify(expected15), "SUBJECTSが指定通り15教科へ分割されている");
assert(iq.detectSubjectFromText("九九の筆算とわり算の練習をした。", "note.pdf") === "算数", "小学生向け計算ノートは「算数」と判定される");
assert(iq.detectSubjectFromText("連立方程式と一次関数の交点を求めた。", "note.pdf") === "数学", "中学生向け方程式ノートは「数学」と判定される");
assert(iq.detectSubjectFromText("不定詞と動名詞の英作文を練習した。", "note.pdf") === "英語", "英語ノートは「英語」と判定される");
assert(iq.detectSubjectFromText("段ボール工作と粘土で立体を作った。", "note.pdf") === "図画工作", "工作ノートは「図画工作」と判定される");
assert(iq.detectSubjectFromText("一点透視図法でデッサンした。", "note.pdf") === "美術", "デッサンノートは「美術」と判定される");
assert(iq.detectSubjectFromText("情報モラルとデータ分析の表計算をまとめた。", "note.pdf") === "情報", "情報ノートは「情報」と判定される");
assert(iq.detectSubjectFromText("総合的な学習で地域調べとSDGsの発表資料を作った。", "note.pdf") === "総合", "総合ノートは「総合」と判定される");

const compBlank = iq.detectSubjectComprehensive({
  extractedText: "",
  ocrText: "",
  fileName: "自主学習.pdf",
  imageMetrics: { colorCount: 1, structureScore: 95, density: 35 },
  availableSubjects: expected15,
  fallbackSubject: ""
});
assert(compBlank.subject === "" && compBlank.needsSubjectConfirm === true, "文字なし手書きスキャンは勝手に誤教科へ固定されず空欄(未選択)＆要確認になる");

assert(v14Code.includes("HOME_STUDY_PREFS_KEY") && v14Code.includes("loadHomeStudyPrefs") && v14Code.includes("saveHomeStudyPrefs"), "教科以外の前回選択記憶(localStorage)が実装されている");
assert(v14Code.includes('gradeOpts.push(\'<option value=""') && v14Code.includes('classOpts.push(\'<option value=""') && v14Code.includes('numOpts.push(\'<option value=""'), "学年・クラス・番号リストの末尾に空欄選択肢がある");
assert(v14Code.includes('<option value=""\' + (curSubj === "" ? " selected" : "") + \'></option>') && v14Code.includes('<option value=""\' + (noteDraft.mins === "" ? " selected" : "") + \'></option>'), "教科・学習時間リストの末尾に空欄選択肢があり、教科は空欄初期選択できる");
assert(v14Code.includes("v14-p132n-main-subj-select") && v14Code.includes("reevaluateMainResultBySubject"), "最上部評価レポートに教科選択リスト＆選択時自動再評価が実装されている");
assert(v14Code.includes("var isAttachScreen =") && !v14Code.includes('SL.V18UniversalTTS.speak("添付資料を読み込みました。'), "添付ファイル画面ではデフォルト自動音声読み上げが無効化されている");
assert(ttsCode.includes("evalPopupOpen") && ttsCode.includes("isHomeNoteTab"), "v18_universal_tts_guideも家庭学習・評価ポップアップ画面で自動読み上げしない");

const markerPos = idxHtml.indexOf("[SL.Audio] Loaded original symphonic RPG audio engine");
const scStart = idxHtml.lastIndexOf("<script", markerPos);
const scGt = idxHtml.indexOf(">", scStart);
const scEnd = idxHtml.indexOf("</" + "script>", markerPos);
const audioJs = idxHtml.slice(scGt + 1, scEnd);

let activeTimers = new Set();
let tidSeq = 0;
const audioSb = {
  window: {},
  document: { readyState: "complete", hidden: false, addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] },
  console: { log() {}, warn() {}, error() {} },
  Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON,
  setInterval(fn) { const id = ++tidSeq; activeTimers.add(id); return id; },
  clearInterval(id) { activeTimers.delete(id); },
  setTimeout() { return 0; },
  clearTimeout() {}
};
audioSb.window = audioSb;
audioSb.window.addEventListener = () => {};
audioSb.globalThis = audioSb;
vm.runInNewContext(audioJs, audioSb, { filename: "SL.Audio" });
vm.runInNewContext(bgmCode, audioSb, { filename: "v12_bgm_engine.js" });
vm.runInNewContext(epicCode, audioSb, { filename: "v12_epic_field_bgm.js" });

const A = audioSb.SL.Audio;
A.playBGM("field");
assert(activeTimers.size >= 1, "通常時はフィールドBGM(v12_epic_field_bgm)が稼働している");
A.setBGMSuppressed(true, "home_study");
assert(activeTimers.size === 0, "家庭学習画面を開くと全BGMエンジンのタイマーが0(完全停止)になる");
A.playBGM("town");
A.playBGM("field");
assert(activeTimers.size === 0, "家庭学習画面が開いている間にplayBGMが呼ばれても一切再生されない");
A.setBGMSuppressed(false, "home_study");
assert(activeTimers.size === 1, "家庭学習画面を閉じるとBGMが1本だけ正確に再開する");

A.setEnabled(false);
assert(activeTimers.size === 0, "ユーザーミュート時は停止");
A.setBGMSuppressed(true, "home_study");
A.setBGMSuppressed(false, "home_study");
assert(activeTimers.size === 0, "ユーザーミュート中は家庭学習を閉じてもBGM再開しない");


// 6. V14StudyPark.open("note") 実描画ランタイムテスト（ReferenceError等による空白画面の再発防止）
function makeMockEl(tag) {
  const el = {
    tagName: String(tag || "DIV").toUpperCase(), id: "", className: "", style: {}, _html: "", children: [],
    classList: {
      _s: new Set(),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); },
      toggle(c, f) { if (f === undefined) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); } else { f ? this._s.add(c) : this._s.delete(c); } }
    },
    setAttribute() {}, getAttribute() { return ""; }, addEventListener() {}, removeEventListener() {},
    appendChild(c) { this.children.push(c); return c; }, removeChild() {},
    querySelector(sel) { if (sel === ".v14-pk-body") return this._body || (this._body = makeMockEl("div")); return null; },
    querySelectorAll() { return []; },
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = String(v); }
  };
  return el;
}
const uiStore = {};
const uiSb = {
  console, Math, Date, RegExp, Error, Object, Array, String, Number, Boolean, JSON,
  parseInt, parseFloat, isNaN, setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  localStorage: { getItem: k => uiStore[k] || null, setItem: (k, v) => { uiStore[k] = String(v); }, removeItem: k => { delete uiStore[k]; } },
  document: { readyState: "complete", addEventListener() {}, getElementById: () => null, createElement: makeMockEl, querySelector: () => null, querySelectorAll: () => [], head: makeMockEl("head"), body: makeMockEl("body"), documentElement: makeMockEl("html") },
  MutationObserver: class { observe() {} disconnect() {} },
  window: {}
};
uiSb.window = uiSb; uiSb.globalThis = uiSb; uiSb.SL = uiSb.window.SL = {};
uiSb.window.addEventListener = () => {};
vm.runInNewContext(iqCode, uiSb, { filename: "v14_study_inquiry100.js" });
vm.runInNewContext(v14Code, uiSb, { filename: "v14_park_core.js" });
uiSb.SL.V14StudyPark.open("note");
const modalMock = uiSb.document.body.children.find(c => c.id === "v14-study-park-modal") || uiSb.document.body.children[0];
function collectMockMarkup(el) {
  if (!el) return "";
  if (el._html) return String(el._html);
  const tag = String(el.tagName || "div").toLowerCase();
  const idAttr = el.id ? ` id="${el.id}"` : "";
  const clsAttr = el.className ? ` class="${el.className}"` : "";
  const inner = (el.children || []).map(collectMockMarkup).join("");
  return `<${tag}${idAttr}${clsAttr}>${inner}${el.textContent || ""}</${tag}>`;
}
const renderedHtml = modalMock && modalMock._body ? collectMockMarkup(modalMock._body) : "";
assert(renderedHtml.length > 1000 && renderedHtml.includes('id="v14-n-subj"') && renderedHtml.includes('id="v14-n-submit"'), "V14StudyPark.open(\"note\") が例外ゼロでフォーム本体を描画できる (len=" + renderedHtml.length + ")");

console.log("PHASE132N_RESULT: ALL PASSED");
