import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateToolFindings } from "./verify_phase159_csp_and_audit_baseline_gate.mjs";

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

console.log("=== Phase 161: ファイル単位ベースライン増加検知ゲート & 相殺防止陰性テスト ===");

// 1. walk() の決定論的ソート確認
for (const rel of ["scripts/sec_ast_audit.mjs", "scripts/sec_toolchain_audit.mjs"]) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(
    src.includes("readdirSync(dir, { withFileTypes: true }).sort("),
    `${rel}: walk() がファイル名昇順の決定論的ソートを実施している`
  );
}

// 2. security_audit_baseline.json のポリシー確認
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert(
  baseline.policy && baseline.policy.allowPerFileRuleIncrease === false,
  "security_audit_baseline.json: allowPerFileRuleIncrease=false が明示されている"
);

// 3. evaluateToolFindings の5シナリオ単体・陰性テスト
const sampleBase = {
  total: 3,
  rules: { JS_DIRECT_DOM_SINK: 3 },
  byRuleFile: {
    JS_DIRECT_DOM_SINK: {
      "v11_packs/a.js": 2,
      "v11_packs/b.js": 1
    }
  }
};

// Case 1: ベースライン通り -> PASS
const r1 = evaluateToolFindings([
  { file: "v11_packs/a.js", line: 10, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/a.js", line: 20, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/b.js", line: 30, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" }
], sampleBase, []);
assert(
  r1.unexpectedCriticals.length === 0 && r1.ruleRegressions.length === 0 && r1.fileRegressions.length === 0,
  "Case 1 (現状一致): 違反0件で通過"
);

// Case 2: 既存ファイルで減少のみ -> PASS & 改善検出
const r2 = evaluateToolFindings([
  { file: "v11_packs/a.js", line: 10, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/b.js", line: 30, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" }
], sampleBase, []);
assert(
  r2.ruleRegressions.length === 0 && r2.fileRegressions.length === 0 && r2.improvements.length === 1,
  "Case 2 (既存ファイル減少): 違反0件で通過＆改善1件を検出"
);

// Case 3: 相殺攻撃（a.js -1 / 既存 b.js +1、ルール合計は 3->3 で不変）-> ファイル単位で即FAIL
const r3 = evaluateToolFindings([
  { file: "v11_packs/a.js", line: 10, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/b.js", line: 30, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/b.js", line: 40, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" }
], sampleBase, []);
assert(
  r3.ruleRegressions.length === 0 &&
  r3.fileRegressions.length === 1 &&
  r3.fileRegressions[0].file === "v11_packs/b.js" &&
  r3.fileRegressions[0].isNewFile === false &&
  r3.fileRegressions[0].delta === 1,
  "Case 3 (陰性・既存ファイル間相殺): ルール合計不変でも b.js(+1) を即FAIL検知"
);

// Case 4: 相殺攻撃（a.js -1 / 新規 c.js +1、ルール合計は 3->3 で不変）-> 新規ファイル出現で即FAIL
const r4 = evaluateToolFindings([
  { file: "v11_packs/a.js", line: 10, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/b.js", line: 30, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" },
  { file: "v11_packs/c_new.js", line: 5, ruleId: "JS_DIRECT_DOM_SINK", severity: "HIGH", msg: "sink" }
], sampleBase, []);
assert(
  r4.ruleRegressions.length === 0 &&
  r4.fileRegressions.length === 1 &&
  r4.fileRegressions[0].file === "v11_packs/c_new.js" &&
  r4.fileRegressions[0].isNewFile === true &&
  r4.fileRegressions[0].delta === 1,
  "Case 4 (陰性・新規ファイル相殺): ルール合計不変でも新規 c_new.js(+1) を即FAIL検知"
);

// Case 5: 許可外 CRITICAL 混入 -> 即FAIL
const r5 = evaluateToolFindings([
  { file: "v11_packs/a.js", line: 10, ruleId: "JS_EVAL_CALL", severity: "CRITICAL", msg: "eval detected" }
], sampleBase, []);
assert(
  r5.unexpectedCriticals.length === 1 && r5.ruleRegressions.length === 1 && r5.fileRegressions.length === 1,
  "Case 5 (陰性・許可外CRITICAL混入): CRITICAL・ルール・ファイル単位の三重検知で即FAIL"
);

// 4. SECURITY.md 記録確認
const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secDoc.includes("Phase 161"), "SECURITY.md に Phase 161 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 161 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 161 PASSED] ファイル単位ベースライン増加検知ゲート＆相殺防止テスト全項目合格");
