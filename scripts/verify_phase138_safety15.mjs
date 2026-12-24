#!/usr/bin/env node
/**
 * Phase 138: Permanent 15-Item Safety & Quality Gate
 * Automatically executed by scripts/release_all_editions.sh.
 * Fails (exit 1) if any CRITICAL / HIGH / MEDIUM violation is found in Python, JS/MJS, or Shell files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "__pycache__",
  ".venv",
  "venv",
  "dist",
  "build",
  "releases",
  ".mypy_cache",
  ".ruff_cache"
]);

const SECRET_PATTERNS = [
  { label: "OpenAI/API Secret Key", re: /['"]sk-[A-Za-z0-9_\-]{16,}['"]/ },
  { label: "Google/Gemini API Key", re: /['"]AIza[0-9A-Za-z_\-]{25,}['"]/ },
  { label: "GitHub Token", re: /['"](?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{16,}['"]/ },
  { label: "AWS Access Key", re: /['"]AKIA[0-9A-Z]{16}['"]/ },
  {
    label: "Hardcoded Credential Assignment",
    re: /\b(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|AUTH_TOKEN|PRIVATE_KEY|DB_PASSWORD|PASSWORD|PASSWD)\s*[:=]\s*['"](?!\s*['"]|YOUR_|CHANGEME|REPLACE_|DUMMY|TEST|EXAMPLE|xxx|\$\{)[^'"]{8,}['"]/i
  }
];

function isTestFile(rel) {
  const low = rel.toLowerCase();
  const base = path.basename(low);
  return (
    base.startsWith("test_") ||
    base.startsWith("verify_") ||
    base.includes("_test.") ||
    low.includes("/tests/") ||
    low.startsWith("tests/")
  );
}

function walkFiles(rootDir, selfPath) {
  const pyFiles = [];
  const jsFiles = [];
  const shFiles = [];

  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (_) {
      return;
    }
    for (const ent of entries) {
      if (ent.isDirectory()) {
        if (!SKIP_DIRS.has(ent.name)) walk(path.join(dir, ent.name));
        continue;
      }
      if (!ent.isFile()) continue;
      const full = path.join(dir, ent.name);
      if (path.resolve(full) === selfPath) continue;
      const ext = path.extname(ent.name).toLowerCase();
      if (ext === ".py") pyFiles.push(full);
      else if (ext === ".js" || ext === ".mjs" || ext === ".cjs") jsFiles.push(full);
      else if (ext === ".sh") shFiles.push(full);
    }
  }
  walk(rootDir);
  pyFiles.sort();
  jsFiles.sort();
  shFiles.sort();
  return { pyFiles, jsFiles, shFiles };
}

function auditPythonFile(fullPath, rootDir) {
  const rel = path.relative(rootDir, fullPath).replace(/\\/g, "/");
  const findings = [];
  const isTest = isTestFile(rel);
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  const add = (rule, severity, lineNo, msg) => {
    findings.push({ file: rel, line: lineNo, rule, severity, msg, snippet: (lines[lineNo - 1] || "").trim().slice(0, 100) });
  };

  let loopIndent = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const indent = line.length - line.trimStart().length;
    if (loopIndent >= 0 && indent <= loopIndent) loopIndent = -1;
    if (/^(?:async\s+)?(?:for|while)\b/.test(trimmed)) {
      if (loopIndent < 0 || indent < loopIndent) loopIndent = indent;
    }

    if (/\.(?:execute|executemany|executescript)\s*\(\s*(?:f['"]|['"][^'"]*['"]\s*(?:\+|%|\.format\s*\())/.test(trimmed)) {
      add(1, "CRITICAL", lineNo, "SQL文字列結合によるexecute呼び出し");
    }
    if (/(?<![A-Za-z0-9_.])(?:eval|exec)\s*\(/.test(trimmed)) {
      add(2, "CRITICAL", lineNo, "eval()/exec() の使用");
    }
    if (/\b(?:pickle|cPickle|marshal)\.loads?\s*\(|\bshelve\.open\s*\(/.test(trimmed)) {
      add(3, "CRITICAL", lineNo, "pickle/marshal/shelve による危険なデシリアライズ");
    }
    if (/\bshell\s*=\s*True\b/.test(trimmed) || /\bos\.(?:system|popen)\s*\(/.test(trimmed)) {
      add(4, "CRITICAL", lineNo, "shell=True または os.system/popen の使用");
    }
    for (const sp of SECRET_PATTERNS) {
      if (sp.re.test(line)) add(5, "CRITICAL", lineNo, sp.label + " のハードコーディング");
    }
    if (/\bverify\s*=\s*False\b|_create_unverified_context/.test(trimmed)) {
      add(6, "CRITICAL", lineNo, "SSL証明書検証の無効化");
    }
    if (/\b(?:token|secret|password|passwd|pwd|api_?key|auth|session|nonce|salt|otp)\w*\s*=.*\brandom\./i.test(trimmed)) {
      add(7, "HIGH", lineNo, "セキュリティ用途への random 使用");
    }
    if (/^except\s*:/.test(trimmed)) {
      add(8, "HIGH", lineNo, "裸の except: の使用");
    } else if (/^except\s+(?:Exception|BaseException)\s*:\s*pass\b/.test(trimmed)) {
      add(8, "MEDIUM", lineNo, "except Exception: pass による例外握りつぶし");
    }
    if (/^(?:async\s+)?def\s+\w+\s*\([^)]*=\s*(?:\[\s*\]|\{\s*\}|set\s*\(\s*\)|list\s*\(\s*\)|dict\s*\(\s*\))/.test(trimmed)) {
      add(9, "HIGH", lineNo, "デフォルト引数にミュータブルオブジェクトを指定");
    }
    if (!isTest && /^assert\b/.test(trimmed)) {
      add(10, "MEDIUM", lineNo, "テスト外での assert 文使用");
    }
    if (/(?<![A-Za-z0-9_.])open\s*\(/.test(trimmed) && !/^(?:async\s+)?with\b/.test(trimmed)) {
      add(12, "MEDIUM", lineNo, "with 文を使わない open() 呼び出し");
    }
    if (loopIndent >= 0 && indent > loopIndent) {
      if (/\+=\s*(?:f?['"]|str\s*\()/.test(trimmed)) add(13, "LOW", lineNo, "ループ内での文字列 += 結合");
      if (/\bdf\w*\.append\s*\(/i.test(trimmed)) add(13, "LOW", lineNo, "ループ内での DataFrame.append()");
    }
    if (/^from\s+\S+\s+import\s+\*/.test(trimmed)) {
      add(14, "MEDIUM", lineNo, "ワイルドカードインポート");
    }
    if (/\b(?:requests|httpx)\.(?:get|post|put|delete|patch|head|options|request)\s*\(|\burllib\.request\.urlopen\s*\(/.test(trimmed)) {
      const win = lines.slice(i, Math.min(lines.length, i + 4)).join(" ");
      if (!/\btimeout\s*=/.test(win)) add(15, "HIGH", lineNo, "外部HTTP通信に timeout 未指定");
    }
  }
  return findings;
}

function auditJsOrShFile(fullPath, rootDir) {
  const rel = path.relative(rootDir, fullPath).replace(/\\/g, "/");
  const ext = path.extname(rel).toLowerCase();
  const stat = fs.statSync(fullPath);
  if (rel.endsWith(".min.js") || (rel.toLowerCase().includes("offline") && stat.size > 1500000)) return [];
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  const findings = [];
  const isVerify = isTestFile(rel);
  const add = (rule, severity, lineNo, msg) => {
    findings.push({ file: rel, line: lineNo, rule, severity, msg, snippet: (lines[lineNo - 1] || "").trim().slice(0, 100) });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("*")) continue;

    for (const sp of SECRET_PATTERNS) {
      if (sp.re.test(line)) add(5, "CRITICAL", lineNo, "[JS/SH] " + sp.label);
    }
    if (ext === ".sh") {
      if (/(?:^|[;&|]\s*)eval\s+/.test(trimmed)) add(2, "HIGH", lineNo, "[SH] eval の使用");
      if (/\bcurl\b/.test(trimmed) && !/--max-time|-m\b|--connect-timeout/.test(trimmed)) add(15, "MEDIUM", lineNo, "[SH] curl に --max-time 未指定");
      if (/\bcurl\b.*\s(?:-k|--insecure)\b/.test(trimmed)) add(6, "CRITICAL", lineNo, "[SH] curl で SSL 検証無効化");
      continue;
    }
    if (/(?<![A-Za-z0-9_$.])(?:eval|new\s+Function)\s*\(/.test(trimmed)) {
      add(2, isVerify ? "LOW" : "HIGH", lineNo, "[JS] eval() / new Function() の使用");
    }
    if (/\bexec(?:Sync)?\s*\(\s*`[^`]*\$\{/.test(trimmed) || /\bshell\s*:\s*true\b/.test(trimmed)) {
      add(4, "HIGH", lineNo, "[JS] シェル経由コマンド実行");
    }
    if (/NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0['"]?|rejectUnauthorized\s*:\s*false/.test(trimmed)) {
      add(6, "CRITICAL", lineNo, "[JS] TLS/SSL 証明書検証の無効化");
    }
    if (/\b(?:token|secret|password|passwd|apiKey|authKey|sessionKey|nonce)\w*\s*=.*Math\.random\s*\(/i.test(trimmed)) {
      add(7, "HIGH", lineNo, "[JS] セキュリティ用途への Math.random() 使用");
    }
    if (/(?<![A-Za-z0-9_$.])fetch\s*\(/.test(trimmed)) {
      const win = lines.slice(Math.max(0, i - 3), Math.min(lines.length, i + 7)).join("\n");
      if (!/\bsignal\b|\btimeout\b|AbortController|AbortSignal/.test(win)) {
        add(15, "MEDIUM", lineNo, "[JS] fetch() にタイムアウト未指定");
      }
    }
  }
  return findings;
}

const { pyFiles, jsFiles, shFiles } = walkFiles(ROOT, path.resolve(__filename));
const allFindings = [];
for (const pf of pyFiles) allFindings.push(...auditPythonFile(pf, ROOT));
for (const jf of jsFiles) allFindings.push(...auditJsOrShFile(jf, ROOT));
for (const sf of shFiles) allFindings.push(...auditJsOrShFile(sf, ROOT));

const blocking = allFindings.filter((f) => f.severity === "CRITICAL" || f.severity === "HIGH" || f.severity === "MEDIUM");
console.log(`[Phase138] Scanned Python=${pyFiles.length}, JS/MJS=${jsFiles.length}, Shell=${shFiles.length} | Blocking=${blocking.length}, Low=${allFindings.length - blocking.length}`);
for (const f of blocking) {
  console.error(`FAIL [${f.severity}][Rule ${f.rule}] ${f.file}:${f.line} - ${f.msg}`);
  if (f.snippet) console.error(`  > ${f.snippet}`);
}
if (blocking.length > 0) {
  process.exit(1);
}
console.log("PASS: Phase 138 15-item safety & quality gate (0 blocking findings)");
