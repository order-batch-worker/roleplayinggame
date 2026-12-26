import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const V14_INQ_PATH = path.join(ROOT, "v11_packs/v14_study_inquiry100.js");
const V19_PATH = path.join(ROOT, "v11_packs/v19_home_study_pdf_multipage_growth.js");
const V23_PATH = path.join(ROOT, "v11_packs/v23_home_study_multipage_report_pdf.js");

const failures = [];
function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 167: 手書きノートOCR進捗表示・再試行・プレビュー視認性・オフライン保護検証 ===");

const v23Src = fs.readFileSync(V23_PATH, "utf8");
const v19Src = fs.readFileSync(V19_PATH, "utf8");

assert(!/<\/(script|body|html)>/i.test(v23Src), "v23: 禁止リテラル閉じタグ 0件");
assert(!/<\/(script|body|html)>/i.test(v19Src), "v19: 禁止リテラル閉じタグ 0件");
assert(v23Src.includes("sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F"), "v23: Tesseract.js CDN の sha384 SRI ハッシュが維持されている");

function makeNode(tag) {
  return {
    tagName: String(tag || "DIV").toUpperCase(),
    id: "",
    className: "",
    type: "",
    value: "",
    src: "",
    alt: "",
    disabled: false,
    textContent: "",
    innerHTML: "",
    style: { cssText: "", transform: "", filter: "", width: "", display: "", background: "", color: "" },
    attributes: {},
    dataset: {},
    children: [],
    parentNode: null,
    get firstChild() { return this.children[0] || null; },
    appendChild(ch) {
      if (!ch) return ch;
      if (ch.parentNode && ch.parentNode.removeChild) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      this.children.push(ch);
      return ch;
    },
    insertBefore(ch, ref) {
      if (!ch) return ch;
      if (ch.parentNode && ch.parentNode.removeChild) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, ch);
      else this.children.push(ch);
      return ch;
    },
    removeChild(ch) {
      const idx = this.children.indexOf(ch);
      if (idx >= 0) { this.children.splice(idx, 1); ch.parentNode = null; }
      return ch;
    },
    remove() { if (this.parentNode) this.parentNode.removeChild(this); },
    setAttribute(k, v) { this.attributes[k] = String(v); if (k === "id") this.id = String(v); },
    getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; },
    addEventListener() {},
    removeEventListener() {},
    click() { if (typeof this.onclick === "function") this.onclick({}); },
    querySelector(sel) { return findAll(this, sel)[0] || null; },
    querySelectorAll(sel) { return findAll(this, sel); }
  };
}

function matchSel(el, sel) {
  if (!el) return false;
  if (sel.startsWith("#")) return el.id === sel.slice(1);
  if (sel.startsWith("[") && sel.endsWith("]")) {
    const inner = sel.slice(1, -1);
    const eq = inner.indexOf("=");
    if (eq < 0) return inner in (el.attributes || {});
    const k = inner.slice(0, eq);
    const v = inner.slice(eq + 1).replace(/^['"]|['"]$/g, "");
    return el.getAttribute(k) === v;
  }
  return el.tagName.toLowerCase() === sel.toLowerCase();
}

function findAll(root, sel) {
  const out = [];
  const walk = (n) => {
    for (const ch of n.children || []) {
      if (matchSel(ch, sel)) out.push(ch);
      walk(ch);
    }
  };
  walk(root);
  return out;
}

const storageMap = new Map();
let mockCspTag = "home-study-web";
const mockCspMeta = makeNode("meta");
mockCspMeta.setAttribute("http-equiv", "Content-Security-Policy");
mockCspMeta.setAttribute("data-sl-csp", mockCspTag);
mockCspMeta.setAttribute("content", "default-src 'self'; connect-src 'self' https://cdn.jsdelivr.net;");

const mockDoc = {
  readyState: "complete",
  head: makeNode("head"),
  body: makeNode("body"),
  documentElement: makeNode("html"),
  createElement: (t) => makeNode(t),
  getElementById(id) { return findAll(this.body, "#" + id)[0] || findAll(this.head, "#" + id)[0] || null; },
  querySelector(sel) {
    if (sel.includes("Content-Security-Policy")) return mockCspMeta;
    return findAll(this.body, sel)[0] || null;
  },
  querySelectorAll(sel) { return findAll(this.body, sel); },
  addEventListener() {},
  removeEventListener() {}
};

globalThis.window = globalThis;
globalThis.document = mockDoc;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.localStorage = {
  getItem: (k) => (storageMap.has(String(k)) ? storageMap.get(String(k)) : null),
  setItem: (k, v) => storageMap.set(String(k), String(v)),
  removeItem: (k) => storageMap.delete(String(k))
};
globalThis.SL = {};

require(V14_INQ_PATH);
require(V19_PATH);
require(V23_PATH);

const v19Api = globalThis.SL.V19HomeStudyPdfMultiGrowth;
const v23Api = globalThis.SL.V23HomeStudyMultiPageReportPdf;

assert(typeof v23Api.runHandwrittenOcrWithProgressP167 === "function" && typeof v23Api.applyOcrTextToEntryP167 === "function", "v23: Phase 167 OCR進捗・再試行・評価反映APIが公開されている");
assert(typeof v23Api.computePreviewTransformP167 === "function" && typeof v23Api.openPreviewLightboxP167 === "function", "v23: Phase 167 プレビュー変換＆拡大ライトボックスAPIが公開されている");
assert(typeof v19Api.getIngestProgress === "function", "v19: getIngestProgress APIが公開されている");

// 1. プレビュー回転・コントラスト・ズーム変換計算
const tf1 = v23Api.computePreviewTransformP167({ rotateDeg: 90, enhance: true, zoom: 1.5 });
assert(tf1.rotateDeg === 90 && tf1.transform === "rotate(90deg) scale(1.5)" && tf1.filter.includes("contrast("), `v23: プレビュー変換(90°/強調/1.5倍)が正常算出される (${tf1.transform})`);

const tf2 = v23Api.computePreviewTransformP167({ rotateDeg: -90, enhance: false, zoom: 5 });
assert(tf2.rotateDeg === 270 && tf2.zoom === 2.5 && tf2.filter === "", "v23: 回転角の正規化(-90→270°)とズーム上限クランプ(2.5x)が機能する");

// 2. 拡大ライトボックスのDOM API構築＆操作検証
const fakeImg = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const lbEntry = { pageNo: 3, dataUrl: fakeImg, _p167RotateDeg: 0, _p167Enhance: false };
const lb = v23Api.openPreviewLightboxP167(lbEntry, fakeImg, mockDoc);
assert(!!lb && lb.id === "v23-p167-lightbox", "v23: 拡大プレビューライトボックスが DOM API で生成される");
const lbImg = lb.querySelector("[data-v23-p167-lb-img='1']");
const lbRot = lb.querySelector("[data-v23-p167-lb='rot']");
const lbEnh = lb.querySelector("[data-v23-p167-lb='enh']");
const lbZ2 = lb.querySelector("[data-v23-p167-lb='z2']");
const lbClose = lb.querySelector("[data-v23-p167-lb='close']");
lbRot.click();
lbEnh.click();
lbZ2.click();
assert(lbEntry._p167RotateDeg === 90 && lbEntry._p167Enhance === true && lbImg.style.transform.includes("rotate(90deg)") && lbImg.style.transform.includes("scale(2)") && lbImg.style.filter.includes("contrast("), "v23: ライトボックス内の回転・くっきり補正・200%拡大が画像スタイル＆エントリへ即時反映される");
lbClose.click();
assert(!mockDoc.getElementById("v23-p167-lightbox"), "v23: とじるボタンでライトボックスが正常に破棄される");

// 3. OCR進捗イベント＆薄い鉛筆の自動再試行（normal → strong）検証
const progressLog = [];
const modesCalled = [];
const ocrAutoRetryRes = await v23Api.runHandwrittenOcrWithProgressP167(fakeImg, {
  mode: "normal",
  rotateDeg: 90,
  autoRetry: true,
  preprocess: (url, opts) => ({ width: 1000, height: 800, mode: opts.mode, rotateDeg: opts.rotateDeg }),
  recognizer: (cv, meta) => {
    modesCalled.push(`${meta.mode}:${meta.rotateDeg}`);
    if (meta.mode === "normal") return ""; // 薄い鉛筆で1回目未検出を模擬
    return "連立方程式 2x + 3y = 12 加減法で解いた ふりかえり";
  },
  onProgress: (p) => progressLog.push(p)
});
assert(ocrAutoRetryRes.ok && ocrAutoRetryRes.attempts === 2 && ocrAutoRetryRes.mode === "strong" && ocrAutoRetryRes.rotateDeg === 90, `v23: 1回目未検出時に高コントラスト(strong)＋90°回転で自動再試行成功 (attempts=${ocrAutoRetryRes.attempts}, modes=${modesCalled.join(" -> ")})`);
assert(progressLog.length >= 4 && progressLog[0].pct === 10 && progressLog[progressLog.length - 1].pct === 100 && progressLog.some((p) => p.stage === "retry"), `v23: OCR進捗コールバックが start→preprocess→retry→done(100%) まで段階通知される (events=${progressLog.length})`);

// 4. OCR結果の評価反映（Phase 141 遵守：教科未選択を勝手に上書きしない）
const testBundle = {
  pages: [{
    pageNo: 2,
    serialNo: 12,
    subject: "",
    needsSubjectConfirm: true,
    extractedText: "",
    ocrText: "",
    dataUrl: fakeImg,
    evalResult: { subject: "", rank: 10, gradeLabel: "中2", evaluations: [] }
  }],
  evaluatedCount: 1,
  avgRank: 10,
  maxRank: 10,
  minRank: 10,
  meta: { grade: "中2" }
};
const applyRes = v23Api.applyOcrTextToEntryP167(testBundle, 2, ocrAutoRetryRes.text);
assert(applyRes.ok && applyRes.ocrLength >= 15 && testBundle.pages[0].ocrText.includes("連立方程式"), `v23: 認識テキストがエントリへ保存され再評価が完了する (len=${applyRes.ocrLength}, rank=${applyRes.rank})`);
assert(applyRes.subject === "" && applyRes.needsSubjectConfirm === true && testBundle.pages[0].subject === "", "v23: Phase 141 遵守 — OCR反映後も未選択の教科は空欄＆要確認のまま自動上書きされない");

// 5. オフライン版 CSP 保護検証（外部CDNスクリプトを挿入しない）
mockCspMeta.setAttribute("data-sl-csp", "home-study-offline");
mockCspMeta.setAttribute("content", "default-src 'self'; connect-src 'none'; worker-src 'none';");
assert(v23Api.isOfflineCspModeP167() === true, "v23: オフライン版CSP(home-study-offline / connect-src 'none')を正確に検知する");
const headCountBefore = mockDoc.head.children.length;
const offlineOcrRes = await v23Api.runHandwrittenOcrWithProgressP167(fakeImg, {
  mode: "normal",
  autoRetry: true,
  preprocess: () => ({ width: 800, height: 600 })
});
assert(offlineOcrRes.ok === false && offlineOcrRes.reason === "offline_no_external_ocr" && offlineOcrRes.attempts === 1 && mockDoc.head.children.length === headCountBefore, "v23: オフライン版では外部OCRスクリプトを一切注入せず即座に安全フォールバックする");

// 6. v19 添付プレビューストリップ＆進捗状態確認
const fileParent = makeNode("div");
const fileInp = makeNode("input");
fileInp.id = "v14-n-file";
fileParent.appendChild(fileInp);
mockDoc.body.appendChild(fileParent);
v19Api.state.stagedPages.push(
  { pageNo: 1, kind: "pdf", fileName: "scan.pdf", dataUrl: fakeImg },
  { pageNo: 2, kind: "pdf", fileName: "scan.pdf", dataUrl: fakeImg }
);
v19Api.injectButtonsIntoExistingUI();
const strip = mockDoc.getElementById("v19-p167-preview-strip");
const thumbs = strip ? strip.querySelectorAll("[data-v19-p167-thumb]") : [];
assert(!!strip && thumbs.length === 2, `v19: 添付パネル内にプレビューサムネイル2枚がDOM APIで描画される (thumbs=${thumbs.length})`);

if (failures.length > 0) {
  console.error(`\n[PHASE 167 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 167 PASSED] OCR進捗表示・再試行・プレビュー視認性・オフラインCSP保護 全項目合格");
process.exit(0);
