import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGET_FILES = [
  "v11_packs/v12_mp_bridge.js",
  "v11_packs/v18_home_study_restore.js",
  "v11_packs/v16_group_gather_chat.js",
  "v11_packs/v12_mp_ui.js"
];

const failures = [];
function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 163: 外部入力・通信・復元・チャット境界 DOM シンク解消検証 ===");

const astRes = spawnSync(process.execPath, [path.join(ROOT, "scripts", "sec_ast_audit.mjs"), "--json", ROOT], {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024
});
const astData = JSON.parse((astRes.stdout || "").trim());
const sinkByFile = {};
for (const f of astData.findings || []) {
  if (f.ruleId !== "JS_DIRECT_DOM_SINK") continue;
  const nf = String(f.file || "").replace(/\\/g, "/");
  sinkByFile[nf] = (sinkByFile[nf] || 0) + 1;
}

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
const baseSinkByFile = (baseline.tools && baseline.tools.sec_ast_audit && baseline.tools.sec_ast_audit.byRuleFile && baseline.tools.sec_ast_audit.byRuleFile.JS_DIRECT_DOM_SINK) || {};

for (const rel of TARGET_FILES) {
  const actual = sinkByFile[rel] || 0;
  assert(actual === 0, `${rel}: sec_ast_audit JS_DIRECT_DOM_SINK = ${actual}件 (期待: 0)`);

  const baseCap = baseSinkByFile[rel] || 0;
  assert(baseCap === 0, `${rel}: baseline JS_DIRECT_DOM_SINK 上限 = ${baseCap}件 (期待: 0)`);

  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(!/<\/(script|body|html)>/i.test(src), `${rel}: 禁止リテラル閉じタグ 0件`);
  assert(!/\.(innerHTML|outerHTML)\b|insertAdjacentHTML\b/.test(src), `${rel}: 直接DOMシンク構文 0件`);
}

const baseSinkTotal = baseline.tools.sec_ast_audit.rules.JS_DIRECT_DOM_SINK;
assert(
  typeof baseSinkTotal === "number" && baseSinkTotal <= 925,
  `security_audit_baseline.json: JS_DIRECT_DOM_SINK 上限引き下げ済み (956 -> ${baseSinkTotal}件)`
);
assert(baseline.phase >= 163, `security_audit_baseline.json: phase=${baseline.phase} (>= 163)`);

const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secDoc.includes("Phase 163"), "SECURITY.md に Phase 163 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 163 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 163 PASSED] 外部入力・通信・復元・チャット境界 DOM API 移行全項目合格");
