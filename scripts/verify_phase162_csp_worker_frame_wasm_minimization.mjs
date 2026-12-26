import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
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

function extractCsp(html) {
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+data-sl-csp="([^"]+)"\s+content="([^"]+)"/i);
  return m ? { tag: m[1], content: m[2] } : null;
}

function parseDirectives(policy) {
  const map = new Map();
  for (const part of policy.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    map.set(tokens[0].toLowerCase(), tokens.slice(1));
  }
  return map;
}

console.log("=== Phase 162: オフライン/Web版 CSP worker-src・frame-src・wasm-unsafe-eval 最小化検証 ===");

const targets = [
  { label: "gakusyu/index.html", file: path.join(ROOT, "index.html"), tag: "rpg-web", offline: false },
  { label: "gakusyu/star_lineage_school_offline.html", file: path.join(ROOT, "star_lineage_school_offline.html"), tag: "rpg-offline", offline: true },
  { label: "gakusyu/home_study/index.html", file: path.join(ROOT, "home_study/index.html"), tag: "home-study-web", offline: false },
  { label: "gakusyu/star_lineage_home_study_offline.html", file: path.join(ROOT, "star_lineage_home_study_offline.html"), tag: "home-study-offline", offline: true }
];
if (!GAKUSYU_ONLY) {
  targets.push(
    { label: "kateigakusyu/index.html", file: path.join(KATEI_ROOT, "index.html"), tag: "home-study-web", offline: false },
    { label: "kateigakusyu/kateigakusyu_offline.html", file: path.join(KATEI_ROOT, "kateigakusyu_offline.html"), tag: "home-study-offline", offline: true }
  );
}

for (const t of targets) {
  if (!fs.existsSync(t.file)) {
    assert(false, `${t.label} が存在する`);
    continue;
  }
  const csp = extractCsp(fs.readFileSync(t.file, "utf8").slice(0, 4096));
  assert(Boolean(csp && csp.tag === t.tag), `${t.label}: data-sl-csp="${t.tag}" を確認`);
  if (!csp) continue;

  const dirs = parseDirectives(csp.content);
  const scriptToks = dirs.get("script-src") || [];
  const workerToks = dirs.get("worker-src") || [];
  const frameToks = dirs.get("frame-src") || [];

  assert(
    frameToks.length === 1 && frameToks[0] === "'self'",
    `${t.label}: frame-src が 'self' のみへ最小化されている (実際: ${frameToks.join(" ")})`
  );

  if (t.offline) {
    assert(
      !scriptToks.includes("'wasm-unsafe-eval'") && !scriptToks.includes("blob:"),
      `${t.label}: オフライン版 script-src から 'wasm-unsafe-eval' と blob: を排除済み`
    );
    assert(
      workerToks.length === 1 && workerToks[0] === "'none'",
      `${t.label}: オフライン版 worker-src が 'none' へ最小化されている (実際: ${workerToks.join(" ")})`
    );
  } else {
    assert(
      scriptToks.includes("'wasm-unsafe-eval'") && !scriptToks.includes("blob:"),
      `${t.label}: Web版 script-src は OCR用 'wasm-unsafe-eval' を維持し blob: 排除済み`
    );
    assert(
      workerToks.includes("'self'") && workerToks.includes("blob:"),
      `${t.label}: Web版 worker-src は OCR用 'self' blob: を分離維持`
    );
  }
}

// ソースコード全体で独自 WebAssembly 利用や iframe への blob:/data: src 設定が無いこと
const tracked = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).trim().split(/\r?\n/);
const appFiles = ["index.html", ...tracked.filter((f) => /^(v10_packs|v11_packs)\/.+\.js$/.test(f))];
let wasmHits = 0;
let iframeBlobDataHits = 0;
for (const rel of appFiles) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (/\bWebAssembly\b|\.wasm\b/i.test(src)) wasmHits += 1;
  if (/<iframe\b[^>]*\bsrc\s*=\s*["']?\s*(?:blob:|data:)/i.test(src) || /\b(?:ifr|iframe)\.src\s*=.*(?:blob:|data:|createObjectURL)/i.test(src)) {
    iframeBlobDataHits += 1;
  }
}
assert(wasmHits === 0, `アプリソース内に直接 WebAssembly/.wasm 参照なし (検出: ${wasmHits}件)`);
assert(iframeBlobDataHits === 0, `アプリソース内に iframe の blob:/data: src 設定なし (検出: ${iframeBlobDataHits}件)`);

const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secDoc.includes("Phase 162"), "SECURITY.md に Phase 162 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 162 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 162 PASSED] 全4エディション CSP worker-src/frame-src/wasm-unsafe-eval 最小化全項目合格");
