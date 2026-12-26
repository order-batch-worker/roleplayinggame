import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 160: 高リスクDOMシンク削減・JSONプレビューXSS解消・ベースライン引き下げ検証 ===");

const astRes = spawnSync(process.execPath, [path.join(ROOT, "scripts", "sec_ast_audit.mjs"), "--json", ROOT], {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024
});
const astData = JSON.parse((astRes.stdout || "").trim());
const sinkByFile = {};
for (const f of astData.findings) {
  if (f.ruleId !== "JS_DIRECT_DOM_SINK") continue;
  const nf = String(f.file || "").replace(/\\/g, "/");
  sinkByFile[nf] = (sinkByFile[nf] || 0) + 1;
}

const fileCaps = [
  { file: "v11_packs/v18_full_save_transfer.js", max: 0 },
  { file: "v11_packs/v22_home_study_review_loop_backup_guard.js", max: 0 },
  { file: "v11_packs/v21_home_study_portfolio_nextstep_audit.js", max: 1 },
  { file: "v11_packs/v12_mp_bridge.js", max: 2 },
  { file: "v11_packs/v12_mp_ui.js", max: 18 },
  { file: "v11_packs/v18_home_study_restore.js", max: 5 },
  { file: "index.html", max: 26 }
];

for (const c of fileCaps) {
  const actual = sinkByFile[c.file] || 0;
  assert(actual <= c.max, `${c.file}: JS_DIRECT_DOM_SINK ${actual}件 <= 上限${c.max}件`);
  if (c.file.endsWith(".js")) {
    const src = fs.readFileSync(path.join(ROOT, c.file), "utf8");
    assert(!/<\/(script|body|html)>/i.test(src), `${c.file}: 禁止リテラル閉じタグ 0件`);
  }
}

// v18_full_save_transfer.js の外部JSONプレビュー項目が textContent / createTextNode 経由であること
const transferSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v18_full_save_transfer.js"), "utf8");
assert(
  !transferSrc.includes(".innerHTML") &&
  transferSrc.includes("addKvRow(\"書き出し日時:\", s.exportedAt)") &&
  transferSrc.includes("addKvRow(\"書き出し元:\", s.source)") &&
  transferSrc.includes("addKvRow(\"含まれる記録:\", s.tags"),
  "v18_full_save_transfer.js: 外部JSONプレビューが innerHTML 非使用・textNode安全出力へ移行済み"
);

// ベースライン上限が Phase 159 (1023件) から引き下げられていること
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
const baseSinkTotal = baseline.tools.sec_ast_audit.rules.JS_DIRECT_DOM_SINK;
assert(
  typeof baseSinkTotal === "number" && baseSinkTotal <= 970,
  `security_audit_baseline.json: JS_DIRECT_DOM_SINK 上限引き下げ済み (1023 -> ${baseSinkTotal}件)`
);

const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secDoc.includes("Phase 160"), "SECURITY.md に Phase 160 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 160 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 160 PASSED] 高リスクDOMシンク削減・ベースライン引き下げ全項目合格");
