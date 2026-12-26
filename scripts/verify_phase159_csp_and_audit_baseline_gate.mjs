import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KATEI_ROOT = path.join(os.homedir(), "kateigakusyu");
const BASELINE_PATH = path.join(ROOT, "scripts", "security_audit_baseline.json");

export function evaluateToolFindings(findings, baseTool, allowList = []) {
  const safeFindings = Array.isArray(findings) ? findings : [];
  const allowUsage = allowList.map(() => 0);
  const unexpectedCriticals = [];
  const actualByRule = {};
  const actualByRuleFile = {};

  for (const f of safeFindings) {
    const normFile = String(f.file || "").replace(/\\/g, "/");
    const ruleId = String(f.ruleId || "UNKNOWN");
    actualByRule[ruleId] = (actualByRule[ruleId] || 0) + 1;
    if (!actualByRuleFile[ruleId]) actualByRuleFile[ruleId] = {};
    actualByRuleFile[ruleId][normFile] = (actualByRuleFile[ruleId][normFile] || 0) + 1;

    if (f.severity === "CRITICAL") {
      const idx = allowList.findIndex((a) => a.file === normFile && a.ruleId === ruleId);
      if (idx === -1) {
        unexpectedCriticals.push(`${normFile}:${f.line} [${ruleId}] ${f.msg}`);
      } else {
        allowUsage[idx] += 1;
        if (allowUsage[idx] > allowList[idx].maxCount) {
          unexpectedCriticals.push(`${normFile}:${f.line} [${ruleId}] 許可上限(${allowList[idx].maxCount})超過`);
        }
      }
    }
  }

  const baseRules = (baseTool && baseTool.rules) || {};
  const baseByRuleFile = (baseTool && baseTool.byRuleFile) || {};
  const ruleRegressions = [];
  const fileRegressions = [];
  const improvements = [];

  for (const [ruleId, count] of Object.entries(actualByRule)) {
    const limit = Object.prototype.hasOwnProperty.call(baseRules, ruleId) ? baseRules[ruleId] : 0;
    if (count > limit) {
      ruleRegressions.push(`${ruleId}: ${limit} -> ${count} (+${count - limit})`);
    } else if (count < limit) {
      improvements.push(`${ruleId}: ${limit} -> ${count} (-${limit - count})`);
    }

    const baseFiles = baseByRuleFile[ruleId] || {};
    const actualFiles = actualByRuleFile[ruleId] || {};
    for (const [fp, fc] of Object.entries(actualFiles)) {
      const isNewFile = !Object.prototype.hasOwnProperty.call(baseFiles, fp);
      const bc = isNewFile ? 0 : baseFiles[fp];
      if (fc > bc) {
        fileRegressions.push({
          ruleId,
          file: fp,
          before: bc,
          after: fc,
          delta: fc - bc,
          isNewFile
        });
      }
    }
  }

  return {
    total: safeFindings.length,
    baselineTotal: (baseTool && typeof baseTool.total === "number") ? baseTool.total : 0,
    unexpectedCriticals,
    ruleRegressions,
    fileRegressions,
    improvements
  };
}

function extractCsp(html) {
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+data-sl-csp="([^"]+)"\s+content="([^"]+)"/i);
  return m ? { tag: m[1], content: m[2] } : null;
}

function runJsonAudit(scriptRel) {
  const res = spawnSync(process.execPath, [path.join(ROOT, scriptRel), "--json", ROOT], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024
  });
  if (res.error) {
    throw res.error;
  }
  const raw = (res.stdout || "").trim();
  if (!raw) {
    throw new Error(`${scriptRel} --json の標準出力が空です (stderr: ${(res.stderr || "").slice(0, 200)})`);
  }
  return JSON.parse(raw);
}

function main() {
  const GAKUSYU_ONLY = process.argv.includes("--gakusyu-only");
  const failures = [];
  const assert = (cond, msg) => {
    if (!cond) {
      failures.push(msg);
      console.error(`  [FAIL] ${msg}`);
    } else {
      console.log(`  [PASS] ${msg}`);
    }
  };

  console.log("=== Phase 159/161: CSP script-src blob: 排除 & AST/開発基盤 ファイル単位ベースライン差分ゲート ===");

  // 1. ビルド済みHTMLの CSP script-src 最小化 & worker-src 分離検証
  const htmlTargets = [
    { label: "gakusyu/index.html", file: path.join(ROOT, "index.html"), expectedTag: "rpg-web" },
    { label: "gakusyu/star_lineage_school_offline.html", file: path.join(ROOT, "star_lineage_school_offline.html"), expectedTag: "rpg-offline" },
    { label: "gakusyu/home_study/index.html", file: path.join(ROOT, "home_study/index.html"), expectedTag: "home-study-web" },
    { label: "gakusyu/star_lineage_home_study_offline.html", file: path.join(ROOT, "star_lineage_home_study_offline.html"), expectedTag: "home-study-offline" }
  ];
  if (!GAKUSYU_ONLY) {
    htmlTargets.push(
      { label: "kateigakusyu/index.html", file: path.join(KATEI_ROOT, "index.html"), expectedTag: "home-study-web" },
      { label: "kateigakusyu/kateigakusyu_offline.html", file: path.join(KATEI_ROOT, "kateigakusyu_offline.html"), expectedTag: "home-study-offline" }
    );
  }

  for (const t of htmlTargets) {
    if (!fs.existsSync(t.file)) {
      assert(false, `${t.label} が存在する`);
      continue;
    }
    const head = fs.readFileSync(t.file, "utf8").slice(0, 4096);
    const csp = extractCsp(head);
    assert(Boolean(csp && csp.tag === t.expectedTag), `${t.label}: data-sl-csp="${t.expectedTag}" を確認`);
    if (!csp) continue;

    const scriptSrc = (csp.content.match(/script-src\s+([^;]+)/i) || ["", ""])[1];
    const workerSrc = (csp.content.match(/worker-src\s+([^;]+)/i) || ["", ""])[1];
    const scriptTokens = scriptSrc.trim().split(/\s+/).filter(Boolean);
    const weakTokens = scriptTokens.filter((tok) => /^(blob:|data:|'unsafe-eval'|\*|https?:)$/i.test(tok));

    assert(weakTokens.length === 0, `${t.label}: CSP script-src に危険許可値なし (検出: ${weakTokens.join(",") || "0件"})`);
    const isOffline = t.expectedTag.endsWith("-offline");
    if (isOffline) {
      assert(
        workerSrc.trim() === "'none'",
        `${t.label}: オフライン版 CSP worker-src 'none' 最小化を確認`
      );
    } else {
      assert(
        workerSrc.includes("'self'") && workerSrc.includes("blob:"),
        `${t.label}: Web版 CSP worker-src 'self' blob: を分離維持`
      );
    }
  }

  // 2. ビルダースクリプト内の CSP 定義にも script-src blob: が残っていないこと
  for (const bf of ["build_school_offline.js", "build_home_study_app.js"]) {
    const src = fs.readFileSync(path.join(ROOT, bf), "utf8");
    const defs = src.match(/script-src\s+[^;"]+/g) || [];
    const hasBlob = defs.some((d) => /\bblob:/i.test(d));
    assert(defs.length > 0 && !hasBlob, `${bf}: ビルド用CSP定義の script-src に blob: なし (${defs.length}箇所確認)`);
  }

  // 3. ベースラインJSONの読込と AST/開発基盤 差分ゲート検証（ルール合計＋ファイル単位）
  assert(fs.existsSync(BASELINE_PATH), "scripts/security_audit_baseline.json が存在する");
  if (fs.existsSync(BASELINE_PATH)) {
    const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));
    const toolSpecs = [
      { key: "sec_ast_audit", script: "scripts/sec_ast_audit.mjs", label: "AST/HTML深層監査" },
      { key: "sec_toolchain_audit", script: "scripts/sec_toolchain_audit.mjs", label: "開発基盤・横断監査" }
    ];

    for (const spec of toolSpecs) {
      const baseTool = baseline.tools && baseline.tools[spec.key];
      if (!baseTool) {
        assert(false, `ベースラインに ${spec.key} 定義が存在する`);
        continue;
      }

      let report;
      try {
        report = runJsonAudit(spec.script);
      } catch (err) {
        assert(false, `${spec.label} の実行・JSON解析成功 (${String(err && err.message ? err.message : err)})`);
        continue;
      }

      const allowList = (baseline.allowedCriticals && baseline.allowedCriticals[spec.key]) || [];
      const ev = evaluateToolFindings(report.findings, baseTool, allowList);

      assert(
        ev.unexpectedCriticals.length === 0,
        `${spec.label}: 許可外CRITICAL 0件厳守 (検出: ${ev.unexpectedCriticals.length}件)`
      );
      if (ev.unexpectedCriticals.length > 0) {
        for (const line of ev.unexpectedCriticals.slice(0, 10)) {
          console.error(`    ! ${line}`);
        }
      }

      assert(
        ev.ruleRegressions.length === 0,
        `${spec.label}: 全ルール合計がベースライン上限以下 (合計 ${ev.total}/${ev.baselineTotal}件, 増加ルール: ${ev.ruleRegressions.length}件)`
      );
      if (ev.ruleRegressions.length > 0) {
        for (const r of ev.ruleRegressions) console.error(`    ! ${r}`);
      }

      assert(
        ev.fileRegressions.length === 0,
        `${spec.label}: ファイル単位（既存・新規）の増加 0件厳守 (違反ファイル: ${ev.fileRegressions.length}件)`
      );
      if (ev.fileRegressions.length > 0) {
        for (const fr of ev.fileRegressions.slice(0, 15)) {
          const kind = fr.isNewFile ? "新規" : "増加";
          console.error(`    ! [${kind}] ${fr.ruleId} | ${fr.file}: ${fr.before} -> ${fr.after} (+${fr.delta})`);
        }
      }

      if (ev.improvements.length > 0) {
        console.log(`  [INFO] ${spec.label} ベースラインより減少（改善）: ${ev.improvements.join(" / ")}`);
      }
    }
  }

  // 4. ミューテーション陰性テスト（検出器自体の健全性）
  const mutRes = spawnSync(process.execPath, [path.join(ROOT, "scripts", "sec_mutation_selftest.mjs")], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024
  });
  assert(mutRes.status === 0, "sec_mutation_selftest.mjs 全陰性テスト・誤検知ゼロ合格");

  // 5. SECURITY.md に Phase 159 の記録があること
  const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
  assert(secDoc.includes("Phase 159"), "SECURITY.md に Phase 159 の監査・ゲート記録が追記されている");

  if (failures.length > 0) {
    console.error(`\n[PHASE 159 FAILED] ${failures.length}件の不整合`);
    process.exit(1);
  }
  console.log("\n[PHASE 159 PASSED] CSP最小化・AST/開発基盤 ファイル単位ベースライン差分ゲート全項目合格");
}

const isMain = Boolean(
  process.argv[1] &&
  fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url))
);
if (isMain) {
  main();
}
