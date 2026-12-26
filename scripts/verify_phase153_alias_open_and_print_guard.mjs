import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import vm from "node:vm";

const ROOT = process.cwd();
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

function listPackFiles(baseDir) {
  const out = [];
  const idx = path.join(baseDir, "index.html");
  if (fs.existsSync(idx)) out.push(idx);
  const packsDir = path.join(baseDir, "v11_packs");
  if (fs.existsSync(packsDir)) {
    for (const f of fs.readdirSync(packsDir).sort()) {
      if (f.endsWith(".js")) out.push(path.join(packsDir, f));
    }
  }
  return out;
}

const ignoreObj = /^(?:document|doc|d|w\.document|win\.document|indexedDB|idb|xhr|req|db|caches|V14StudyPark|V18[A-Za-z0-9_]*|SL\.[A-Za-z0-9_]+|modal|dialog|panel|sheet|store|archive|menu|hub|park|tour|guide|picker|viewer|drawer|popup|overlay|console|logger|audio)$/i;

function scanAliasOpens(baseDir) {
  let total = 0;
  const unisolated = [];
  for (const f of listPackFiles(baseDir)) {
    const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
    lines.forEach((l, i) => {
      const m = l.match(/([A-Za-z_$][A-Za-z0-9_$.]*)\s*\.open\s*\(\s*([^)]*)\)/);
      if (!m) return;
      const obj = m[1];
      const args = m[2];
      if (ignoreObj.test(obj) || /\.document$/i.test(obj)) return;
      const looksLikeWinOpen =
        /^(?:window|self|top|parent|globalThis|global|g|G|root|host|hostWin|ownerWin|win|_win|w)$/i.test(obj) ||
        /_blank|noopener|noreferrer|scrollbars|width=/i.test(args);
      if (!looksLikeWinOpen) return;

      total++;
      const ctx = lines.slice(i, Math.min(lines.length, i + 10)).join(" ");
      if (!/noopener|opener\s*=\s*null/i.test(ctx)) {
        unisolated.push(`${path.relative(baseDir, f)}:${i + 1} (${obj}.open)`);
      }
    });
  }
  return { total, unisolated };
}

console.log("=== Phase 153: 全別名ウィンドウopen完全隔離・印刷防御・V24共通ヘルパー検証 ===");

// 1. gakusyu 全別名 .open() 100% 隔離
const gRes = scanAliasOpens(ROOT);
assert(
  gRes.total >= 15 && gRes.unisolated.length === 0,
  `gakusyu 全別名ウィンドウ .open() 完全隔離 (${gRes.total}件中 未隔離=${gRes.unisolated.length}件${gRes.unisolated.length ? " " + gRes.unisolated.join(", ") : ""})`
);

// 2. kateigakusyu 全別名 .open() 100% 隔離（同期後フル検証時）
if (!GAKUSYU_ONLY && fs.existsSync(path.join(KATEI_ROOT, "v11_packs"))) {
  const kRes = scanAliasOpens(KATEI_ROOT);
  assert(
    kRes.total >= 10 && kRes.unisolated.length === 0,
    `kateigakusyu 全別名ウィンドウ .open() 完全隔離 (${kRes.total}件中 未隔離=${kRes.unisolated.length}件${kRes.unisolated.length ? " " + kRes.unisolated.join(", ") : ""})`
  );
}

// 3. 変更4ファイルに禁止リテラル閉じタグ（script/body/html）混入ゼロ & 印刷フォールバック防御確認
const forbiddenCloseRe = new RegExp("</(?:script|body|html)>", "i");
const modifiedFiles = [
  "v11_packs/v14_park_core.js",
  "v11_packs/v18_phase47_srs_cert_pro.js",
  "v11_packs/v21_home_study_portfolio_nextstep_audit.js",
  "v11_packs/v24_security_defense_in_depth.js"
];
const badClose = modifiedFiles.filter(f => forbiddenCloseRe.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
assert(badClose.length === 0, `変更4ファイルに禁止リテラル閉じタグゼロ (違反: ${badClose.length}件)`);

const v14Src = fs.readFileSync(path.join(ROOT, "v11_packs/v14_park_core.js"), "utf8");
assert(
  v14Src.includes("_p153Fb") && v14Src.includes("wBlob.opener = null"),
  "v14_park_core.js の印刷フォールバック <script> 除去防御 & Blobタブ opener隔離を確認"
);

// 4. V24SecurityDefense.openSafePrintWindow の VM 実動作テスト
const v24Src = fs.readFileSync(path.join(ROOT, "v11_packs/v24_security_defense_in_depth.js"), "utf8");
const sandbox = { window: { SL: {} }, self: null, console };
sandbox.window.self = sandbox.window;
sandbox.window.top = sandbox.window;
sandbox.self = sandbox.window;
sandbox.SL = sandbox.window.SL;
vm.runInNewContext(v24Src, sandbox);

const sec = sandbox.window.SL.V24SecurityDefense;
assert(sec && typeof sec.openSafePrintWindow === "function", "SL.V24SecurityDefense.openSafePrintWindow が公開されている");

let written = "";
let focused = false;
let printed = false;
const mockChild = {
  opener: { secret: true },
  document: {
    open() {},
    write(h) { written = h; },
    close() {}
  },
  focus() { focused = true; },
  print() { printed = true; }
};
const mockHost = { open() { return mockChild; } };
const payload = "<div>OK</div><" + "script>alert(1)<" + "/script><p>END</p>";
const resWin = sec.openSafePrintWindow(payload, { hostWin: mockHost, autoPrint: true });

assert(resWin === mockChild && mockChild.opener === null, "openSafePrintWindow が子ウィンドウの opener を null 隔離する");
assert(
  written === "<div>OK</div><p>END</p>" && !/alert\(1\)/.test(written),
  "openSafePrintWindow がデフォルトで <script> ブロックを無害化除去する"
);
assert(focused && printed, "openSafePrintWindow が focus / autoPrint オプションを実行する");

if (failures.length > 0) {
  console.error(`\n[PHASE 153 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 153 PASSED] 全項目合格");
