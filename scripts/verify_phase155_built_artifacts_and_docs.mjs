import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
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

function sha256File(p) {
  return crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
}

function extractCsp(html) {
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+data-sl-csp="([^"]+)"\s+content="([^"]+)"/i);
  return m ? { tag: m[1], content: m[2] } : null;
}

console.log("=== Phase 155: ビルド後4エディション実体HTML・最小権限CSP・SECURITY.md整合監査 ===");

const targets = [
  { label: "gakusyu/index.html", file: path.join(ROOT, "index.html"), expectedCspTag: "rpg-web", offline: false, homeStudy: false },
  { label: "gakusyu/star_lineage_school_offline.html", file: path.join(ROOT, "star_lineage_school_offline.html"), expectedCspTag: "rpg-offline", offline: true, homeStudy: false },
  { label: "gakusyu/home_study/index.html", file: path.join(ROOT, "home_study/index.html"), expectedCspTag: "home-study-web", offline: false, homeStudy: true },
  { label: "gakusyu/star_lineage_home_study_offline.html", file: path.join(ROOT, "star_lineage_home_study_offline.html"), expectedCspTag: "home-study-offline", offline: true, homeStudy: true },
  { label: "kateigakusyu/index.html", file: path.join(KATEI_ROOT, "index.html"), expectedCspTag: "home-study-web", offline: false, homeStudy: true },
  { label: "kateigakusyu/kateigakusyu_offline.html", file: path.join(KATEI_ROOT, "kateigakusyu_offline.html"), expectedCspTag: "home-study-offline", offline: true, homeStudy: true }
];

const bidiRe = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/;

for (const t of targets) {
  const exists = fs.existsSync(t.file);
  if (!exists) {
    assert(false, `${t.label} が存在する`);
    continue;
  }
  const html = fs.readFileSync(t.file, "utf8");
  const head = html.slice(0, 4096);
  const hasNoRef = /<meta\s+name="referrer"\s+content="no-referrer">/i.test(head);
  const csp = extractCsp(head);

  assert(
    hasNoRef && csp && csp.tag === t.expectedCspTag,
    `${t.label}: no-referrer & data-sl-csp="${t.expectedCspTag}" 設定済み`
  );

  if (csp) {
    const hasCoreHardening =
      csp.content.includes("object-src 'none'") &&
      csp.content.includes("base-uri 'none'") &&
      csp.content.includes("form-action 'none'");
    assert(hasCoreHardening, `${t.label}: object-src/base-uri/form-action すべて 'none'`);

    if (t.offline) {
      const scriptSrc = (csp.content.match(/script-src\s+([^;]+)/) || ["", ""])[1];
      const hasConnectNone = csp.content.includes("connect-src 'none'");
      const hasExternalScriptSrcCsp = /https?:\/\//i.test(scriptSrc);
      const externalScriptTags = (html.match(/<script\b[^>]*?(?<![A-Za-z0-9_-])src\s*=/gi) || []).length;
      assert(
        hasConnectNone && !hasExternalScriptSrcCsp && externalScriptTags === 0,
        `${t.label}: 完全オフライン保証 (connect-src 'none', 外部CSP=なし, 外部scriptタグ=${externalScriptTags}件)`
      );
    } else if (t.homeStudy) {
      const noRpgOrigins = !/unpkg\.com|gstatic\.com|peerjs|firebase/i.test(csp.content);
      assert(noRpgOrigins, `${t.label}: 家庭学習Web版 最小権限CSP（RPGマルチプレイ用オリジン除外済み）`);
    }
  }

  assert(!bidiRe.test(html), `${t.label}: ビルド実体HTMLに Bidi/Trojan Source 制御文字 0件`);
}

// 家庭学習オフライン版2ファイルのSHA-256完全一致
const homeOff1 = path.join(ROOT, "star_lineage_home_study_offline.html");
const homeOff2 = path.join(KATEI_ROOT, "kateigakusyu_offline.html");
if (fs.existsSync(homeOff1) && fs.existsSync(homeOff2)) {
  assert(
    sha256File(homeOff1) === sha256File(homeOff2),
    "家庭学習オフラインHTML 2ファイル（gakusyu / kateigakusyu）の SHA-256 完全一致"
  );
}

// SECURITY.md に Phase 152〜155 が記載されていること
const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(
  secDoc.includes("Phase 152") &&
  secDoc.includes("Phase 153") &&
  secDoc.includes("Phase 154") &&
  secDoc.includes("Phase 155"),
  "gakusyu/SECURITY.md に Phase 152〜155 の防御・監査記録が最新化されている"
);

// Phase 152〜155 検証スクリプト4本が揃っていること
const phaseScripts = [
  "scripts/verify_phase152_bypass_bidi_redos_cdn.mjs",
  "scripts/verify_phase153_alias_open_and_print_guard.mjs",
  "scripts/verify_phase154_bypass_iframe_message_audit.mjs",
  "scripts/verify_phase155_built_artifacts_and_docs.mjs"
];
const missingScripts = phaseScripts.filter(p => !fs.existsSync(path.join(ROOT, p)));
assert(missingScripts.length === 0, `Phase 152〜155 検証スクリプト4本すべて配置済み (欠落: ${missingScripts.length}件)`);

// 同期後（release_all_editions.sh 内では [6/7] でコピーされるため、ここでは存在時のみ確認）
if (!GAKUSYU_ONLY && fs.existsSync(path.join(KATEI_ROOT, "SECURITY.md"))) {
  const kSecDoc = fs.readFileSync(path.join(KATEI_ROOT, "SECURITY.md"), "utf8");
  if (!kSecDoc.includes("Phase 155")) {
    console.log("  [INFO] kateigakusyu/SECURITY.md は release_all_editions.sh の [6/7] で自動同期されます");
  } else {
    console.log("  [PASS] kateigakusyu/SECURITY.md も Phase 155 まで同期済み");
  }
}

if (failures.length > 0) {
  console.error(`\n[PHASE 155 FAILED] ${failures.length}件の不整合`);
  process.exit(1);
}
console.log("\n[PHASE 155 PASSED] 全項目合格");
