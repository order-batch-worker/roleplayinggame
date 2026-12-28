import fs from "node:fs";
import path from "node:path";
import os from "node:os";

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

function auditBaseDir(baseDir, label) {
  const files = listPackFiles(baseDir);
  const blankNoOpener = [];
  const evalOrDynTimer = [];
  const locAssign = [];
  const unsandboxedIframes = [];
  const rawWindowMessage = [];

  for (const f of files) {
    const rel = path.relative(baseDir, f);
    const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
    lines.forEach((l, i) => {
      if (/target\s*=\s*["']_blank["']/i.test(l) || /\.target\s*=\s*["']_blank["']/i.test(l)) {
        const ctx = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 4)).join(" ");
        if (!/noopener/i.test(ctx)) blankNoOpener.push(`${rel}:${i + 1}`);
      }
      if (/\beval\s*\(|\bnew\s+Function\s*\(|set(?:Timeout|Interval)\s*\(\s*["'`]/.test(l)) {
        evalOrDynTimer.push(`${rel}:${i + 1}`);
      }
      if (/(?:window\.|document\.)?location(?:\.href\s*=|\.(?:assign|replace)\s*\()/.test(l)) {
        locAssign.push(`${rel}:${i + 1}`);
      }
      if (/<iframe\b|createElement\s*\(\s*["']iframe["']\s*\)/i.test(l)) {
        const ctx = lines.slice(i, Math.min(lines.length, i + 12)).join(" ");
        if (!/sandbox/i.test(ctx)) unsandboxedIframes.push(`${rel}:${i + 1}`);
      }
      if (/addEventListener\s*\(\s*["']message["']|window\.onmessage\s*=/.test(l)) {
        rawWindowMessage.push(`${rel}:${i + 1}`);
      }
    });
  }

  assert(blankNoOpener.length === 0, `${label}: target="_blank" noopener未付与 = 0件`);
  assert(evalOrDynTimer.length === 0, `${label}: eval / new Function / 文字列タイマー = 0件`);
  assert(locAssign.length === 0, `${label}: location動的遷移代入 = 0件`);
  assert(
    unsandboxedIframes.length === 0,
    `${label}: sandbox未付与 iframe = 0件 (検出: ${unsandboxedIframes.length}${unsandboxedIframes.length ? " " + unsandboxedIframes.join(", ") : ""})`
  );
  assert(rawWindowMessage.length === 0, `${label}: 未検証 window message リスナー = 0件`);
}

console.log("=== Phase 154: 残存バイパス経路・全iframe sandbox・BroadcastChannel検証 ===");

auditBaseDir(ROOT, "gakusyu");
if (!GAKUSYU_ONLY && fs.existsSync(path.join(KATEI_ROOT, "v11_packs"))) {
  auditBaseDir(KATEI_ROOT, "kateigakusyu");
}

// 印刷プレビュー3箇所が allow-scripts なし sandbox 付与済み、または iframe/srcdoc 完全排除（DOMビルダー移行済み）であることを確認
const printIframeChecks = [
  ["v11_packs/v14_park_core.js", 'iframe.setAttribute("sandbox", "allow-same-origin allow-modals")', null],
  ["v11_packs/v23_home_study_multipage_report_pdf.js", 'iframe.setAttribute("sandbox", "allow-same-origin allow-modals")', null],
  ["v11_packs/v18_phase45_mission_srl_ud_pro.js", 'id="v18-p45-pr-frame" sandbox="allow-same-origin allow-modals"', "p45AppendSafeHtml"]
];
for (const [rel, needle, domBuilder] of printIframeChecks) {
  const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const migratedSafe = !!(domBuilder && s.includes(domBuilder) && !/<iframe\b/i.test(s) && !/\bsrcdoc\b/.test(s));
  assert(
    s.includes(needle) || migratedSafe,
    `${rel} に allow-scripts なしの印刷用 sandbox 付与済み（または iframe/srcdoc 完全排除済み）`
  );
}

// v16 BroadcastChannel 受信パケットの型検証・禁止キー遮断・stripForbiddenKeys 連動確認
const v16Src = fs.readFileSync(path.join(ROOT, "v11_packs/v16_group_gather_chat.js"), "utf8");
assert(
  v16Src.includes('typeof d.type !== "string"') &&
  v16Src.includes('d.type === "__proto__"') &&
  v16Src.includes("stripForbiddenKeys(payload)"),
  "v16_group_gather_chat.js BroadcastChannel 受信検証・Prototype Pollution 浄化を確認"
);

// 禁止リテラル閉じタグ混入ゼロ
const forbiddenCloseRe = new RegExp("</(?:script|body|html)>", "i");
const modified = [
  "v11_packs/v14_park_core.js",
  "v11_packs/v16_group_gather_chat.js",
  "v11_packs/v18_phase45_mission_srl_ud_pro.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js"
];
const badClose = modified.filter(f => forbiddenCloseRe.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
assert(badClose.length === 0, `変更4ファイルに禁止リテラル閉じタグゼロ (違反: ${badClose.length}件)`);

if (failures.length > 0) {
  console.error(`\n[PHASE 154 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 154 PASSED] 全項目合格");
