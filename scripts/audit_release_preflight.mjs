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

console.log("=== 学校端末配布前 自動監査 (Phase 49 Preflight Audit) ===");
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
  if (/^v18_phase4[3-9]_/.test(f) || f === "v18_full_save_transfer.js") {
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
  "v11_packs/v18_phase49_lesson_ops_lite_pro.js"
];
const pos = reqOrder.map(p => idxHtml.indexOf(p));
const orderOk = pos.every((x, i) => x >= 0 && (i === 0 || pos[i - 1] < x));
addCheck("6. Phase 42〜49 ロード順序整合性", orderOk, orderOk ? "Phase 42 -> 43 -> 44 -> 45 -> 46a -> 46b -> 47a -> 47b -> 48a -> 48b -> 49a -> 49b 正常順序" : `位置異常: ${pos.join(",")}`);

const offPath = path.join(ROOT, "star_lineage_school_offline.html");
if (!fs.existsSync(offPath)) {
  addCheck("7. オフライン版存在＆独立性", false, "未生成");
  addCheck("8. オフライン版 全ブロック構文＆Phase45-49同梱", false, "未生成");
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
  const hasP45 = offHtml.includes("v11_packs/v18_phase45_mission_srl_ud_pro.js");
  const hasP46a = offHtml.includes("v11_packs/v18_phase46_school_collab_family_pro.js");
  const hasP46b = offHtml.includes("v11_packs/v18_phase46_rpg_ux_polish_pro.js");
  const hasP47a = offHtml.includes("v11_packs/v18_phase47_srs_cert_pro.js");
  const hasP47b = offHtml.includes("v11_packs/v18_phase47_school_cfg_repair_pro.js");
  const hasP48a = offHtml.includes("v11_packs/v18_phase48_lesson_reflection_pro.js");
  const hasP48b = offHtml.includes("v11_packs/v18_phase48_class_ops_perf_pro.js");
  const hasP49a = offHtml.includes("v11_packs/v18_phase49_inquiry_relay_pro.js");
  const hasP49b = offHtml.includes("v11_packs/v18_phase49_lesson_ops_lite_pro.js");
  addCheck("7. オフライン版 外部依存ゼロ＆サイズ", remainSrcs.length === 0 && extLinks.length === 0 && offSizeMb < 25, `${offSizeMb.toFixed(2)} MB / 外部script ${remainSrcs.length}件 / 外部link ${extLinks.length}件`);
  addCheck("8. オフライン版 全ブロック構文＆Phase45-49同梱", offSyntaxErr === 0 && hasP45 && hasP46a && hasP46b && hasP47a && hasP47b && hasP48a && hasP48b && hasP49a && hasP49b, `${blocks.length}ブロック構文エラー ${offSyntaxErr}件 / P45=${hasP45} P46=${hasP46a && hasP46b} P47=${hasP47a && hasP47b} P48=${hasP48a && hasP48b} P49a=${hasP49a} P49b=${hasP49b}`);

  const p49aKb = fs.statSync(path.join(v11Dir, "v18_phase49_inquiry_relay_pro.js")).size / 1024;
  const p49bKb = fs.statSync(path.join(v11Dir, "v18_phase49_lesson_ops_lite_pro.js")).size / 1024;
  const p49SumKb = p49aKb + p49bKb;
  const allP4xKb = v18Files.filter(f => /^v18_phase4[3-9]_/.test(f)).reduce((acc, f) => acc + fs.statSync(path.join(v11Dir, f)).size, 0) / 1024;
  const budgetOk = offSizeMb < 21.0 && p49SumKb < 120 && allP4xKb < 600;
  addCheck("9. ビルド肥大化・容量バジェット監査", budgetOk, `Offline ${offSizeMb.toFixed(2)}MB(<21MB) / P49計 ${p49SumKb.toFixed(1)}KB(<120KB) / P43-49計 ${allP4xKb.toFixed(1)}KB(<600KB)`);
}

const failed = checks.filter(c => !c.ok);
console.log(`\n=== Preflight Audit Summary: ${checks.length - failed.length}/${checks.length} PASSED ===`);
if (failed.length > 0) process.exitCode = 1;
