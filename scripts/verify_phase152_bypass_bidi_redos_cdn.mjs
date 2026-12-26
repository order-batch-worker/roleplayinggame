import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const ROOT = process.cwd();
const KATEI_ROOT = path.join(os.homedir(), "kateigakusyu");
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

function walkSourceFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "reports"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkSourceFiles(full, out);
    else if (/\.(js|mjs|cjs|html|sh|gs|json)$/.test(e.name)) out.push(full);
  }
  return out;
}

console.log("=== Phase 152: 全パック横断バイパス・Bidi・ReDoS・CDN/SRI 検証 ===");

// 1. opener 未隔離の window.open が 0件（gakusyu & 同期後 kateigakusyu）
function countUnisolatedOpens(baseDir) {
  const hits = [];
  for (const f of listPackFiles(baseDir)) {
    const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
    lines.forEach((l, i) => {
      if (/(?:window|win|ownerWin|_win|w)\s*\.open\s*\(/.test(l)) {
        const ctx = lines.slice(i, Math.min(lines.length, i + 10)).join(" ");
        if (!/noopener|opener\s*=\s*null/i.test(ctx)) {
          hits.push(`${path.relative(baseDir, f)}:${i + 1}`);
        }
      }
    });
  }
  return hits;
}

const gakusyuOpenHits = countUnisolatedOpens(ROOT);
assert(
  gakusyuOpenHits.length === 0,
  `gakusyu 未隔離 window.open = 0件 (検出: ${gakusyuOpenHits.length}${gakusyuOpenHits.length ? " " + gakusyuOpenHits.join(", ") : ""})`
);

if (fs.existsSync(path.join(KATEI_ROOT, "v11_packs"))) {
  const kateiOpenHits = countUnisolatedOpens(KATEI_ROOT);
  assert(
    kateiOpenHits.length === 0,
    `kateigakusyu 未隔離 window.open = 0件 (検出: ${kateiOpenHits.length}${kateiOpenHits.length ? " " + kateiOpenHits.join(", ") : ""})`
  );
}

// 2. Bidi / Trojan Source 制御文字 = 0件
const bidiRe = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/;
const sourceFiles = walkSourceFiles(ROOT);
const bidiHits = sourceFiles.filter(f => bidiRe.test(fs.readFileSync(f, "utf8")));
assert(
  bidiHits.length === 0,
  `Bidi/Trojan Source 制御文字 = 0件 (${sourceFiles.length}ファイル走査)`
);

// 3. ReDoS（ネスト量指定子）= 0件 + v14_study_inquiry100 上限明示確認
const redosRe = /\/(?![/*])[^\n/"']*\([^)"']*[+*][^)"']*\)[+*][^\n/"']*\//;
const packJsFiles = listPackFiles(ROOT).filter(f => f.endsWith(".js"));
const redosHits = [];
for (const f of packJsFiles) {
  const lines = fs.readFileSync(f, "utf8").split(/\r?\n/);
  lines.forEach((l, i) => {
    if (redosRe.test(l)) redosHits.push(`${path.relative(ROOT, f)}:${i + 1}`);
  });
}
assert(
  redosHits.length === 0,
  `ReDoS 危険パターン（ネスト量指定子）= 0件 (検出: ${redosHits.length}${redosHits.length ? " " + redosHits.join(", ") : ""})`
);

const inquirySrc = fs.readFileSync(path.join(ROOT, "v11_packs/v14_study_inquiry100.js"), "utf8");
assert(
  inquirySrc.includes("(?:\\s*[+＋\\-−×÷\\/]\\s*[0-9xyab]+){0,16}/gi"),
  "v14_study_inquiry100.js 数式正規表現の反復上限 {0,16} 明示済み"
);

// 4. 外部CDN棚卸し・CSP許可オリジンと実利用の一致・SRI(sha384)必須
const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const cspMatch = indexHtml.match(/script-src\s+([^;]+)/);
const cspScriptOrigins = cspMatch
  ? [...new Set((cspMatch[1].match(/https:\/\/[a-zA-Z0-9.-]+/g) || []))]
  : [];

const allPacksText = packJsFiles.map(f => fs.readFileSync(f, "utf8")).join("\n");
const unusedOrigins = cspScriptOrigins.filter(origin => !allPacksText.includes(origin + "/"));
assert(
  cspScriptOrigins.length > 0 && unusedOrigins.length === 0,
  `CSP script-src 許可CDNオリジン全件に実利用あり (${cspScriptOrigins.join(", ")})`
);

const mpSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v12_mp_transport.js"), "utf8");
const tessSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v23_home_study_multipage_report_pdf.js"), "utf8");
const requiredSriUrls = [
  { file: "v12_mp_transport.js", src: mpSrc, url: "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js" },
  { file: "v12_mp_transport.js", src: mpSrc, url: "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js" },
  { file: "v12_mp_transport.js", src: mpSrc, url: "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js" },
  { file: "v12_mp_transport.js", src: mpSrc, url: "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js" },
  { file: "v23_home_study_multipage_report_pdf.js", src: tessSrc, url: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js" }
];
const missingSri = requiredSriUrls.filter(item => {
  let pos = 0;
  while ((pos = item.src.indexOf(item.url, pos)) !== -1) {
    const windowText = item.src.slice(pos, pos + 400);
    if (/sha384-[A-Za-z0-9+/=]{40,}/.test(windowText)) return false;
    pos += item.url.length;
  }
  return true;
});
assert(
  missingSri.length === 0,
  `全外部CDNスクリプト5件に sha384 SRI 付与済み (欠落: ${missingSri.length}件)`
);

if (failures.length > 0) {
  console.error(`\n[PHASE 152 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 152 PASSED] 全項目合格");
