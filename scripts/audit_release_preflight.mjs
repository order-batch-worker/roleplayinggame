#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";

const ROOT = process.cwd();
const checks = [];
function addCheck(name, ok, detail) {
  checks.push({ name, ok: !!ok, detail: String(detail || "") });
  console.log(`[${ok ? "PASS" : "FAIL"}] ${name} :: ${detail}`);
}
function sha256File(rel) {
  return crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex");
}

console.log("=== 学校端末配布前 自動監査 (Phase 50 Preflight Audit / 10 Checks) ===");
const hasIdx = fs.existsSync(path.join(ROOT, "index.html"));
const hasV12 = fs.existsSync(path.join(ROOT, "star_lineage_edu_original-v12.html"));
if (!hasIdx || !hasV12) {
  addCheck("1. 2HTML完全同期", false, "HTML不足");
} else {
  const h1 = sha256File("index.html"), h2 = sha256File("star_lineage_edu_original-v12.html");
  addCheck("1. 2HTML完全同期", h1 === h2, h1 === h2 ? `SHA-256一致 (${h1.slice(0, 12)}...)` : "不一致");
}

const idxHtml = hasIdx ? fs.readFileSync(path.join(ROOT, "index.html"), "utf8") : "";
const localSrcs = [...idxHtml.matchAll(/<script\b[^>]*?\ssrc=["']([^"']+)["']/gi)].map(m => m[1].split("?")[0]).filter(s => !/^https?:\/\//i.test(s));
const missingSrcs = localSrcs.filter(rel => !fs.existsSync(path.join(ROOT, rel)));
addCheck("2. index.html 参照JS実在確認", localSrcs.length > 0 && missingSrcs.length === 0, missingSrcs.length === 0 ? `ローカルJS ${localSrcs.length}件すべて実在` : `欠損: ${missingSrcs.join(", ")}`);

const v11Dir = path.join(ROOT, "v11_packs");
const v18Files = fs.existsSync(v11Dir) ? fs.readdirSync(v11Dir).filter(f => /^v18_.*\.js$/.test(f)).sort() : [];
const closeBodyRe = new RegExp("<\\/bo" + "dy>", "i");
const safetyRe = /(任天堂|ポケモン|ピカチュウ|マリオ|ドラクエ|ドラゴンクエスト|スクウェア|エニックス|カプコン|セガ|バンダイ|コナミ|Minecraft|Fortnite|Roblox|パチンコ|パチスロ|スロットマシン|賭博|カジノ)/i;
const syntaxErrs = [], bodyTagErrs = [], safetyErrs = [];
for (const f of v18Files) {
  const code = fs.readFileSync(path.join(v11Dir, f), "utf8");
  try { new vm.Script(code, { filename: `v11_packs/${f}` }); } catch (e) { syntaxErrs.push(`${f}: ${e.message}`); }
  if (closeBodyRe.test(code)) bodyTagErrs.push(f);
  if (/^v18_phase(4[3-9]|50)_/.test(f) || f === "v18_full_save_transfer.js" || f === "v18_home_study_standalone_shell.js") {
    const sm = code.match(safetyRe);
    if (sm) safetyErrs.push(`${f}(${sm[0]})`);
  }
}
addCheck("3. v18 JS 全構文チェック", syntaxErrs.length === 0, `${v18Files.length}ファイル検査 / エラー ${syntaxErrs.length}件`);
addCheck("4. v18 JS リテラル閉じbody非記載", bodyTagErrs.length === 0, bodyTagErrs.length === 0 ? "違反0件" : `違反: ${bodyTagErrs.join(", ")}`);
addCheck("5. 安全性・教育性語彙監査", safetyErrs.length === 0, safetyErrs.length === 0 ? "問題語彙0件" : `検出: ${safetyErrs.join(", ")}`);

const reqOrder = [
  "v11_packs/v18_quality_polish_pro.js",
  "v11_packs/v18_phase43_sync_analytics_perf_pro.js",
  "v11_packs/v18_phase44_portfolio_class_perf_pro.js",
  "v11_packs/v18_phase45_mission_srl_ud_pro.js",
  "v11_packs/v18_phase46_school_collab_family_pro.js",
  "v11_packs/v18_phase46_rpg_ux_polish_pro.js",
  "v11_packs/v18_phase47_srs_cert_pro.js",
  "v11_packs/v18_phase47_school_cfg_repair_pro.js",
  "v11_packs/v18_phase48_lesson_reflection_pro.js",
  "v11_packs/v18_phase48_class_ops_perf_pro.js",
  "v11_packs/v18_phase49_inquiry_relay_pro.js",
  "v11_packs/v18_phase49_lesson_ops_lite_pro.js",
  "v11_packs/v18_phase50_portfolio_remedial_pro.js",
  "v11_packs/v18_phase50_raid_perf_ops_pro.js"
];
const pos = reqOrder.map(p => idxHtml.indexOf(p));
const orderOk = pos.every((x, i) => x >= 0 && (i === 0 || pos[i - 1] < x));
addCheck("6. Phase 42〜50 ロード順序整合性", orderOk, orderOk ? "Phase 42 -> ... -> 49b -> 50a -> 50b 正常順序" : `位置異常: ${pos.join(",")}`);

const offPath = path.join(ROOT, "star_lineage_school_offline.html");
if (!fs.existsSync(offPath)) {
  addCheck("7. オフライン版 外部依存ゼロ＆サイズ", false, "未生成");
  addCheck("8. オフライン版 全ブロック構文＆Phase45-50同梱", false, "未生成");
  addCheck("9. ビルド肥大化・容量バジェット監査", false, "未生成");
} else {
  const offHtml = fs.readFileSync(offPath, "utf8");
  const offSizeMb = fs.statSync(offPath).size / (1024 * 1024);
  const remainSrcs = [...offHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  const extLinks = [...offHtml.matchAll(/<link\b[^>]*?\shref\s*=\s*["'](https?:\/\/[^"']+)["']/gi)].map(m => m[1]);
  const blocks = [...offHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);
  let offSyntaxErr = 0;
  for (let i = 0; i < blocks.length; i++) {
    try { new vm.Script(blocks[i][2], { filename: `offline#block_${i}` }); } catch (_) { offSyntaxErr++; }
  }
  const hasAll = [
    "v11_packs/v18_phase45_mission_srl_ud_pro.js",
    "v11_packs/v18_phase46_school_collab_family_pro.js",
    "v11_packs/v18_phase46_rpg_ux_polish_pro.js",
    "v11_packs/v18_phase47_srs_cert_pro.js",
    "v11_packs/v18_phase47_school_cfg_repair_pro.js",
    "v11_packs/v18_phase48_lesson_reflection_pro.js",
    "v11_packs/v18_phase48_class_ops_perf_pro.js",
    "v11_packs/v18_phase49_inquiry_relay_pro.js",
    "v11_packs/v18_phase49_lesson_ops_lite_pro.js",
    "v11_packs/v18_phase50_portfolio_remedial_pro.js",
    "v11_packs/v18_phase50_raid_perf_ops_pro.js"
  ].every(p => offHtml.includes(p));
  addCheck("7. オフライン版 外部依存ゼロ＆サイズ", remainSrcs.length === 0 && extLinks.length === 0 && offSizeMb < 25, `${offSizeMb.toFixed(2)} MB / 外部script ${remainSrcs.length}件 / 外部link ${extLinks.length}件`);
  addCheck("8. オフライン版 全ブロック構文＆Phase45-50同梱", offSyntaxErr === 0 && hasAll, `${blocks.length}ブロック構文エラー ${offSyntaxErr}件 / P45-50同梱=${hasAll}`);

  const p50aKb = fs.statSync(path.join(v11Dir, "v18_phase50_portfolio_remedial_pro.js")).size / 1024;
  const p50bKb = fs.statSync(path.join(v11Dir, "v18_phase50_raid_perf_ops_pro.js")).size / 1024;
  const p50SumKb = p50aKb + p50bKb;
  const allP4x50Kb = v18Files.filter(f => /^v18_phase(4[3-9]|50)_/.test(f)).reduce((acc, f) => acc + fs.statSync(path.join(v11Dir, f)).size, 0) / 1024;
  const budgetOk = offSizeMb < 21.5 && p50SumKb < 120 && allP4x50Kb < 720;
  addCheck("9. ビルド肥大化・容量バジェット監査", budgetOk, `Offline ${offSizeMb.toFixed(2)}MB(<21.5MB) / P50計 ${p50SumKb.toFixed(1)}KB(<120KB) / P43-50計 ${allP4x50Kb.toFixed(1)}KB(<720KB)`);
}

/* 10. 家庭学習専用別アプリ 自動同期＆独立性監査 */
const hsManifestPath = path.join(ROOT, "home_study", "home_study_manifest.json");
const hsWebPath = path.join(ROOT, "home_study", "index.html");
const hsOffPath = path.join(ROOT, "star_lineage_home_study_offline.html");
if (!fs.existsSync(hsManifestPath) || !fs.existsSync(hsWebPath) || !fs.existsSync(hsOffPath)) {
  addCheck("10. 家庭学習専用別アプリ 同期＆独立性監査", false, "生成物またはマニフェスト不足");
} else {
  const mf = JSON.parse(fs.readFileSync(hsManifestPath, "utf8"));
  const idxHashOk = mf.sourceIndexSha256 === sha256File("index.html");
  const webHashOk = mf.webHtmlSha256 === sha256File("home_study/index.html");
  const offHashOk = mf.offlineHtmlSha256 === sha256File("star_lineage_home_study_offline.html");
  const drifted = Object.keys(mf.sourceHashes || {}).filter(rel => !fs.existsSync(path.join(ROOT, rel)) || mf.sourceHashes[rel] !== sha256File(rel));
  const hsOffHtml = fs.readFileSync(hsOffPath, "utf8");
  const hsRemain = [...hsOffHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].length;
  const hsFlag = hsOffHtml.includes("_HOME_STUDY_ONLY = true");
  const hsBlocks = [...hsOffHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);
  let hsSyntaxErr = 0;
  for (let i = 0; i < hsBlocks.length; i++) {
    try { new vm.Script(hsBlocks[i][2], { filename: `hs_offline#block_${i}` }); } catch (_) { hsSyntaxErr++; }
  }
  const hsSizeMb = fs.statSync(hsOffPath).size / (1024 * 1024);
  const ok10 = idxHashOk && webHashOk && offHashOk && drifted.length === 0 && hsRemain === 0 && hsFlag && hsSyntaxErr === 0;
  addCheck("10. 家庭学習専用別アプリ 同期＆独立性監査", ok10, `Offline ${hsSizeMb.toFixed(2)}MB / 外部src ${hsRemain}件 / 構文エラー ${hsSyntaxErr}件 / 差分JS ${drifted.length}件 / index一致=${idxHashOk} / flag=${hsFlag}`);
}

const failed = checks.filter(c => !c.ok);
console.log(`\n=== Preflight Audit Summary: ${checks.length - failed.length}/${checks.length} PASSED ===`);
if (failed.length > 0) process.exitCode = 1;
