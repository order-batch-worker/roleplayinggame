import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KATEI_ROOT = path.join(os.homedir(), "kateigakusyu");
const GAKUSYU_ONLY = process.argv.includes("--gakusyu-only");
const failures = [];

function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 156: 印刷・別タブ出力 openSafePrintWindow 集約 & 回帰検証 ===");

const ALLOWED_DOC_WRITE = new Set([
  "v11_packs/v24_security_defense_in_depth.js",
  "v11_packs/v14_park_core.js"
]);

function scanDocWrite(baseDir) {
  const hits = [];
  for (const dir of ["v10_packs", "v11_packs"]) {
    const fullDir = path.join(baseDir, dir);
    if (!fs.existsSync(fullDir)) continue;
    for (const f of fs.readdirSync(fullDir).filter(x => x.endsWith(".js")).sort()) {
      const rel = `${dir}/${f}`;
      const txt = fs.readFileSync(path.join(fullDir, f), "utf8");
      const m = txt.match(/document\.write\s*\(/g);
      if (m && m.length > 0) hits.push({ rel, count: m.length });
    }
  }
  return hits;
}

// 1. gakusyu 側の document.write 集約確認
const gHits = scanDocWrite(ROOT);
const gUnexpected = gHits.filter(h => !ALLOWED_DOC_WRITE.has(h.rel) || h.count > 1);
assert(
  gUnexpected.length === 0 && gHits.length === 2,
  `gakusyu: document.write が許可2箇所のみに集約済み (検出: ${JSON.stringify(gHits)})`
);

// 2. 同期後 kateigakusyu 側の確認（--gakusyu-only 時はスキップ）
if (!GAKUSYU_ONLY && fs.existsSync(KATEI_ROOT)) {
  const kHits = scanDocWrite(KATEI_ROOT);
  const kUnexpected = kHits.filter(h => !ALLOWED_DOC_WRITE.has(h.rel) || h.count > 1);
  assert(
    kUnexpected.length === 0 && kHits.length === 2,
    `kateigakusyu: document.write が許可2箇所のみに集約済み (検出: ${JSON.stringify(kHits)})`
  );
}

// 3. 変更11ファイルすべてで禁止リテラル閉じタグ 0件 & 移行済みチェック
const migratedFiles = [
  "v11_packs/v24_security_defense_in_depth.js",
  "v11_packs/v18_phase47_srs_cert_pro.js",
  "v11_packs/v18_phase50_portfolio_remedial_pro.js",
  "v11_packs/v18_phase52_home_eval_feedback_pro.js",
  "v11_packs/v18_phase53_parent_summary_note_tags.js",
  "v11_packs/v18_phase54_growth_gallery_rollover.js",
  "v11_packs/v18_phase55_demo_archive_classhub.js",
  "v11_packs/v18_study_print_karte_pro.js",
  "v11_packs/v21_home_study_portfolio_nextstep_audit.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js",
  "v11_packs/v14_park_core.js"
];
const forbiddenRe = new RegExp("<\\/(?:" + "script|body|html)>", "i");
let forbiddenViolations = 0;
let missingHelperRefs = 0;
for (const rel of migratedFiles) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (forbiddenRe.test(src)) forbiddenViolations++;
  if (!src.includes("openSafePrintWindow")) missingHelperRefs++;
}
assert(forbiddenViolations === 0, `変更11ファイルに禁止リテラル閉じタグゼロ (違反: ${forbiddenViolations}件)`);
assert(missingHelperRefs === 0, `全11ファイルが openSafePrintWindow へ接続済み (未接続: ${missingHelperRefs}件)`);

// 4. V24 openSafePrintWindow の VM 実行検証（<script>除去・未閉じ<script>除去・opener隔離・autoPrintDelayMs・allowScript）
const v24Src = fs.readFileSync(path.join(ROOT, "v11_packs/v24_security_defense_in_depth.js"), "utf8");
const scheduledTimers = [];
let writtenDocs = [];
let printCalls = 0;
let openerStatesAtWrite = [];
const mockHost = {
  open: () => {
    const child = {
      opener: mockHost,
      focused: false,
      focus() { this.focused = true; },
      print() { printCalls++; },
      document: {
        open() {},
        write(s) {
          openerStatesAtWrite.push(child.opener);
          writtenDocs.push(s);
        },
        close() {}
      }
    };
    return child;
  }
};
const sbV24 = {
  window: { SL: {}, open: mockHost.open, location: { protocol: "https:", hostname: "example.com" } },
  document: { readyState: "complete", addEventListener() {}, querySelectorAll: () => [] },
  setTimeout: (fn, ms) => { scheduledTimers.push({ fn, ms }); return scheduledTimers.length; },
  clearTimeout: () => {},
  console, Date, Math, JSON, Object, Array, RegExp, String, Number, Boolean, Error
};
sbV24.window.window = sbV24.window;
sbV24.SL = sbV24.window.SL;
sbV24.globalThis = sbV24;
vm.runInNewContext(v24Src, sbV24);

const V24 = sbV24.window.SL.V24SecurityDefense;
const sOpen = "<" + "script>";
const sClose = "<" + "/script>";

// 4a. デフォルト(<script>ブロック＋未閉じ<script>除去＋opener=null隔離＋遅延印刷260ms)
const w1 = V24.openSafePrintWindow(
  `<div>A4レポート</div>${sOpen}alert(1)${sClose}<script src="evil.js">`,
  { hostWin: mockHost, autoPrint: true, autoPrintDelayMs: 260 }
);
assert(w1 && w1.opener === null && openerStatesAtWrite[0] === null, "openSafePrintWindow が document.write 前後で opener=null 隔離を実施");
assert(
  writtenDocs[0].includes("A4レポート") && !/<script/i.test(writtenDocs[0]),
  "openSafePrintWindow が <script> ブロックおよび未閉じ <script> タグを無害化除去"
);
assert(
  printCalls === 0 && scheduledTimers.length === 1 && scheduledTimers[0].ms === 260,
  "autoPrintDelayMs=260 が遅延タイマーを登録（即時発火しない）"
);
scheduledTimers[0].fn();
assert(printCalls === 1, "遅延タイマー発火で w.print() が1回実行される");

// 4b. allowScript: true（かんたんまとめ音声読み上げ等の明示許可）
V24.openSafePrintWindow(
  `<div>まとめ</div>${sOpen}window._ok=1;${sClose}`,
  { hostWin: mockHost, allowScript: true }
);
assert(writtenDocs[1].includes("window._ok=1;"), "allowScript: true 明示指定時のみ正当スクリプトが保持される");

// 5. v18_study_print_karte_pro.js が autoPrint=false + autoPrintDelayMs=260 で呼ぶことを静的確認
const karteSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v18_study_print_karte_pro.js"), "utf8");
assert(
  karteSrc.includes("wrapStandalonePrintDocument(title, innerHtml, false)") && karteSrc.includes("autoPrintDelayMs: 260"),
  "v18_study_print_karte_pro.js がポップアップ内<script>を廃止し autoPrintDelayMs: 260 へ移行済み"
);

// 6. SECURITY.md に Phase 156 が追記されていること
const secText = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secText.includes("Phase 156"), "SECURITY.md に Phase 156 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 156 FAILED] ${failures.length}件の不備`);
  process.exit(1);
}
console.log("\n[PHASE 156 PASSED] 全項目合格");
