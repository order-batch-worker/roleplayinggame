import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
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

console.log("=== Phase 158: AST/開発基盤深層監査 & 実リスク4件解消検証 ===");

// 1. v14_park_games_b.js: Function() 廃止 + 禁止閉じタグ0件 + 再帰下降パーサ動作検証
const gamesBPath = path.join(ROOT, "v11_packs/v14_park_games_b.js");
const gamesBSrc = fs.readFileSync(gamesBPath, "utf8");
assert(!/\bFunction\s*\(/.test(gamesBSrc), "v14_park_games_b.js から Function() 呼び出しが完全除去されている");
assert(!new RegExp("<\\/(?:" + "script|body|html)>", "i").test(gamesBSrc), "v14_park_games_b.js に禁止リテラル閉じタグ 0件");

const fnMatch = gamesBSrc.match(/function evalSafeExpr\(expr, targetNums\)[\s\S]*?\n  \}/);
assert(!!fnMatch, "v14_park_games_b.js から evalSafeExpr を抽出できた");
if (fnMatch) {
  const sb = { Number, Math, String, Error, isFinite };
  vm.runInNewContext(fnMatch[0] + "\nthis._evalSafeExpr = evalSafeExpr;", sb);
  const f = sb._evalSafeExpr;
  assert(f("(1+2+3)+4", [1, 2, 3, 4]).ok === true, "evalSafeExpr: (1+2+3)+4 = 10 を正解判定");
  assert(f("8/(3-8/3)", [3, 3, 8, 8]).ok === false && f("4*(5-2)-2", [2, 2, 4, 5]).ok === true, "evalSafeExpr: 括弧と乗除算を正確に評価");
  assert(f("1+2+3+5", [1, 2, 3, 5]).ok === false, "evalSafeExpr: 10以外の結果を不正解判定");
  assert(f("alert(1)", [1, 2, 3, 4]).ok === false, "evalSafeExpr: 数値・演算子以外の文字列を拒否");
  assert(f("(1+2+3+4", [1, 2, 3, 4]).ok === false, "evalSafeExpr: 未閉じ括弧を安全に拒否");
}

// 2. index.html: window.onerror の innerHTML / onclick 廃止確認
const idxHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const onErrIdx = idxHtml.indexOf("window.onerror = function");
const onErrSlice = idxHtml.slice(onErrIdx, onErrIdx + 900);
assert(!onErrSlice.includes(".innerHTML") && !onErrSlice.includes("onclick="), "index.html window.onerror が innerHTML / インライン onclick を廃止済み");
assert(onErrSlice.includes("b.textContent =") && onErrSlice.includes('addEventListener("click"'), "index.html window.onerror が textContent + addEventListener で安全構築");

// 3. E2E サーバー2本の path.sep 境界確認
for (const rel of ["scripts/verify_phase119_tts_e2e.mjs", "scripts/verify_phase126_rpg_e2e.mjs"]) {
  const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(s.includes("resolvedRoot + path.sep"), `${rel}: path.sep 付き境界検証が設定されている`);
}

// 4. Python フィルタの構文チェック & commonpath 確認
const pyPath = path.join(ROOT, "tools/kanji_filter/apply_grade_kanji_filter.py");
const pySrc = fs.readFileSync(pyPath, "utf8");
assert(pySrc.includes("os.path.commonpath"), "apply_grade_kanji_filter.py に os.path.commonpath 境界検証が追加されている");
let pyOk = true;
try { execFileSync("python3", ["-m", "py_compile", pyPath], { stdio: "pipe" }); } catch (_) { pyOk = false; }
assert(pyOk, "apply_grade_kanji_filter.py: python3 -m py_compile 構文チェック合格");

// 5. ミューテーション陰性テスト合格
let mutOk = true;
try { execFileSync(process.execPath, [path.join(ROOT, "scripts/sec_mutation_selftest.mjs")], { stdio: "pipe" }); } catch (_) { mutOk = false; }
assert(mutOk, "sec_mutation_selftest.mjs 全陰性テスト・誤検知ゼロ合格");

// 6. SECURITY.md 追記確認
assert(fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8").includes("Phase 158"), "SECURITY.md に Phase 158 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 158 FAILED] ${failures.length}件の不備`);
  process.exit(1);
}
console.log("\n[PHASE 158 PASSED] 全項目合格");
