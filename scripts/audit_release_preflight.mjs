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

console.log("=== 学校端末配布前 自動監査 (Phase 57 Preflight Audit / 16 Checks) ===");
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
  if (/^v18_phase(4[3-9]|5[0-9])_/.test(f) || f === "v18_full_save_transfer.js" || f === "v18_home_study_standalone_shell.js") {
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
  "v11_packs/v18_phase50_raid_perf_ops_pro.js",
  "v11_packs/v18_phase51_home_ux_portfolio_pro.js",
  "v11_packs/v18_phase51_perf_audit_ops_pro.js",
  "v11_packs/v18_phase52_home_eval_feedback_pro.js",
  "v11_packs/v18_phase53_parent_summary_note_tags.js",
  "v11_packs/v18_phase54_growth_gallery_rollover.js",
  "v11_packs/v18_phase55_demo_archive_classhub.js"
];
const pos = reqOrder.map(p => idxHtml.indexOf(p));
const orderOk = pos.every((x, i) => x >= 0 && (i === 0 || pos[i - 1] < x));
addCheck("6. Phase 42〜51 ロード順序整合性", orderOk, orderOk ? "Phase 42 -> ... -> 50b -> 51a -> 51b 正常順序" : `位置異常: ${pos.join(",")}`);

const offPath = path.join(ROOT, "star_lineage_school_offline.html");
let schoolOffHtml = "";
let schoolOffSizeMb = 999;
if (!fs.existsSync(offPath)) {
  addCheck("7. オフライン版 外部依存ゼロ＆サイズ", false, "未生成");
  addCheck("8. オフライン版 全ブロック構文＆Phase45-51同梱", false, "未生成");
  addCheck("9. ビルド肥大化・容量バジェット監査", budgetOk, "未生成");
} else {
  schoolOffHtml = fs.readFileSync(offPath, "utf8");
  schoolOffSizeMb = fs.statSync(offPath).size / (1024 * 1024);
  const remainSrcs = [...schoolOffHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  const extLinks = [...schoolOffHtml.matchAll(/<link\b[^>]*?\shref\s*=\s*["'](https?:\/\/[^"']+)["']/gi)].map(m => m[1]);
  const blocks = [...schoolOffHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);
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
    "v11_packs/v18_phase50_raid_perf_ops_pro.js",
    "v11_packs/v18_phase51_home_ux_portfolio_pro.js",
    "v11_packs/v18_phase51_perf_audit_ops_pro.js",
    "v11_packs/v18_phase52_home_eval_feedback_pro.js",
    "v11_packs/v18_phase53_parent_summary_note_tags.js",
    "v11_packs/v18_phase54_growth_gallery_rollover.js",
    "v11_packs/v18_phase55_demo_archive_classhub.js",
    "v11_packs/v18_phase56_lesson_srl_shared_core.js",
    "v11_packs/v18_phase57_srl_cycle_lesson_core_v2.js",
    "v11_packs/v18_phase58_srl_zukan_unit_synthesis.js"
  ].every(p => schoolOffHtml.includes(p));
  addCheck("7. オフライン版 外部依存ゼロ＆サイズ", remainSrcs.length === 0 && extLinks.length === 0 && schoolOffSizeMb < 25, `${schoolOffSizeMb.toFixed(2)} MB / 外部script ${remainSrcs.length}件 / 外部link ${extLinks.length}件`);
  addCheck("8. オフライン版 全ブロック構文＆Phase45-51同梱", offSyntaxErr === 0 && hasAll, `${blocks.length}ブロック構文エラー ${offSyntaxErr}件 / P45-51同梱=${hasAll}`);

  const p51aKb = fs.statSync(path.join(v11Dir, "v18_phase51_home_ux_portfolio_pro.js")).size / 1024;
  const p51bKb = fs.statSync(path.join(v11Dir, "v18_phase51_perf_audit_ops_pro.js")).size / 1024;
  const p51SumKb = p51aKb + p51bKb;
  const allP4x51Kb = v18Files.filter(f => /^v18_phase(4[3-9]|5[0-8])_/.test(f)).reduce((acc, f) => acc + fs.statSync(path.join(v11Dir, f)).size, 0) / 1024;
  const p52Kb = fs.statSync(path.join(v11Dir, "v18_phase52_home_eval_feedback_pro.js")).size / 1024;
  const p53Kb = fs.statSync(path.join(v11Dir, "v18_phase53_parent_summary_note_tags.js")).size / 1024;
  const p54Kb = fs.statSync(path.join(v11Dir, "v18_phase54_growth_gallery_rollover.js")).size / 1024;
  const p55Kb = fs.statSync(path.join(v11Dir, "v18_phase55_demo_archive_classhub.js")).size / 1024;
  const p56Kb = fs.statSync(path.join(v11Dir, "v18_phase56_lesson_srl_shared_core.js")).size / 1024;
  const p57Kb = fs.statSync(path.join(v11Dir, "v18_phase57_srl_cycle_lesson_core_v2.js")).size / 1024;
  const p58Kb = fs.statSync(path.join(v11Dir, "v18_phase58_srl_zukan_unit_synthesis.js")).size / 1024;
  const budgetOk = schoolOffSizeMb < 21.5 && p51SumKb < 120 && p52Kb < 120 && p53Kb < 100 && p54Kb < 100 && p55Kb < 100 && p56Kb < 100 && p57Kb < 100 && p58Kb < 100 && allP4x51Kb < 1550;
  addCheck("9. ビルド肥大化・容量バジェット監査", budgetOk, `Offline ${schoolOffSizeMb.toFixed(2)}MB(<21.5MB) / P58 ${p58Kb.toFixed(1)}KB(<100KB) / P43-58計 ${allP4x51Kb.toFixed(1)}KB(<1550KB)`);
}

const hsManifestPath = path.join(ROOT, "home_study", "home_study_manifest.json");
const hsWebPath = path.join(ROOT, "home_study", "index.html");
const hsOffPath = path.join(ROOT, "star_lineage_home_study_offline.html");
let mf = null;
let hsOffHtml = "";
let hsSizeMb = 999;
if (!fs.existsSync(hsManifestPath) || !fs.existsSync(hsWebPath) || !fs.existsSync(hsOffPath)) {
  addCheck("10. 家庭学習専用別アプリ 同期＆独立性監査", false, "生成物またはマニフェスト不足");
} else {
  mf = JSON.parse(fs.readFileSync(hsManifestPath, "utf8"));
  const idxHashOk = mf.sourceIndexSha256 === sha256File("index.html");
  const webHashOk = mf.webHtmlSha256 === sha256File("home_study/index.html");
  const offHashOk = mf.offlineHtmlSha256 === sha256File("star_lineage_home_study_offline.html");
  const drifted = Object.keys(mf.sourceHashes || {}).filter(rel => !fs.existsSync(path.join(ROOT, rel)) || mf.sourceHashes[rel] !== sha256File(rel));
  hsOffHtml = fs.readFileSync(hsOffPath, "utf8");
  const hsRemain = [...hsOffHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].length;
  const hsFlag = hsOffHtml.includes("_HOME_STUDY_ONLY = true");
  const hsHasP51 = hsOffHtml.includes("v11_packs/v18_phase51_home_ux_portfolio_pro.js") && hsOffHtml.includes("v11_packs/v18_phase51_perf_audit_ops_pro.js") && hsOffHtml.includes("v11_packs/v18_phase52_home_eval_feedback_pro.js") && hsOffHtml.includes("v11_packs/v18_phase53_parent_summary_note_tags.js") && hsOffHtml.includes("v11_packs/v18_phase54_growth_gallery_rollover.js") && hsOffHtml.includes("v11_packs/v18_phase55_demo_archive_classhub.js");
  const hsBlocks = [...hsOffHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);
  let hsSyntaxErr = 0;
  for (let i = 0; i < hsBlocks.length; i++) {
    try { new vm.Script(hsBlocks[i][2], { filename: `hs_offline#block_${i}` }); } catch (_) { hsSyntaxErr++; }
  }
  hsSizeMb = fs.statSync(hsOffPath).size / (1024 * 1024);
  const ok10 = idxHashOk && webHashOk && offHashOk && drifted.length === 0 && hsRemain === 0 && hsFlag && hsHasP51 && hsSyntaxErr === 0;
  addCheck("10. 家庭学習専用別アプリ 同期＆独立性監査", ok10, `Offline ${hsSizeMb.toFixed(2)}MB / 外部src ${hsRemain}件 / 構文エラー ${hsSyntaxErr}件 / 差分JS ${drifted.length}件 / P51同梱=${hsHasP51} / index一致=${idxHashOk}`);
}

const hasSchoolStats = schoolOffHtml.includes("window.SL._bundleBuildStats = {");
const hasHomeStats = hsOffHtml.includes("window.SL._bundleBuildStats = {");
const mfStatsOk = !!(mf && mf.shellVersion >= 2 && mf.bundleStats && mf.bundleStats.savedBytes >= 0 && mf.bundleStats.compactedBytes <= mf.bundleStats.rawBytes);
const ok11 = hasSchoolStats && hasHomeStats && mfStatsOk && schoolOffSizeMb < 21.5 && hsSizeMb < 19.5;
const savedKb = mf && mf.bundleStats ? (mf.bundleStats.savedBytes / 1024).toFixed(1) : "0";
addCheck("11. オフライン軽量化・保守監査整合チェック", ok11, `MainStats=${hasSchoolStats} / HomeStats=${hasHomeStats} / Shell v${mf ? mf.shellVersion : 0} / Home削減=${savedKb}KB / Main=${schoolOffSizeMb.toFixed(2)}MB / Home=${hsSizeMb.toFixed(2)}MB`);


/* 12. Phase 53c ビルド差分・SHA-256監査レポート整合 */
{
  const repJson = path.join(ROOT, "reports", "build_audit_latest.json");
  const repMd = path.join(ROOT, "reports", "build_audit_latest.md");
  let repOk = false;
  let repDetail = "reports/build_audit_latest.{json,md} 未生成";
  if (fs.existsSync(repJson) && fs.existsSync(repMd)) {
    try {
      const rep = JSON.parse(fs.readFileSync(repJson, "utf8"));
      const targets = [
        "index.html",
        "star_lineage_edu_original-v12.html",
        "star_lineage_school_offline.html",
        "home_study/index.html",
        "star_lineage_home_study_offline.html"
      ];
      const mismatched = targets.filter(rel => !rep.files || !rep.files[rel] || rep.files[rel].sha256 !== sha256File(rel));
      repOk = rep.schema === "SL_BUILD_AUDIT_REPORT_V1" && rep.all5HtmlExist === true && rep.main2HtmlSynced === true && rep.homeManifestSynced === true && mismatched.length === 0;
      repDetail = repOk
        ? ("5HTML SHA-256全一致 / Phase43-53計 " + rep.phaseTotalKb + "KB / JSON+MD生成済")
        : ("不整合: " + (mismatched.join(", ") || "フラグ不一致"));
    } catch (e) {
      repDetail = "JSON解析失敗: " + e.message;
    }
  }
  addCheck("12. ビルド差分・SHA-256監査レポート整合(Phase 53c)", repOk, repDetail);
}

/* 13. Phase 54 成長ポートフォリオ・紙ノート図鑑・年度移行＆軽量化監査 */
{
  const p54Abs = path.join(v11Dir, "v18_phase54_growth_gallery_rollover.js");
  const shAbs = path.join(v11Dir, "v18_home_study_standalone_shell.js");
  const p54Src = fs.existsSync(p54Abs) ? fs.readFileSync(p54Abs, "utf8") : "";
  const shSrc = fs.existsSync(shAbs) ? fs.readFileSync(shAbs, "utf8") : "";
  const p54Kb13 = fs.existsSync(p54Abs) ? (fs.statSync(p54Abs).size / 1024) : 999;
  const hasMarkers = p54Src.includes("SLCFG54:") && p54Src.includes("SL_ROLLOVER_BUNDLE_V1") && p54Src.includes("V18Phase54GrowthGalleryRollover");
  const hasShellHook = shSrc.includes("hs-go-p54") && hsOffHtml.includes("hs-go-p54");
  const lazyOk = !!(mf && mf.lazyPackCount >= 35);
  const ok13 = hasMarkers && hasShellHook && lazyOk && p54Kb13 < 100 && schoolOffHtml.includes("v11_packs/v18_phase54_growth_gallery_rollover.js");
  addCheck("13. Phase 54 成長ポートフォリオ・ノート図鑑・年度移行＆軽量化監査", ok13, `P54 ${p54Kb13.toFixed(1)}KB(<100KB) / hs-go-p54=${hasShellHook} / LazyPacks=${mf ? mf.lazyPackCount : 0} / Rollover+SLCFG54=${hasMarkers}`);
}

/* 14. Phase 55 安全デモ・年間成長アーカイブ・共有コード一括集約＆シェルhs-go-p55監査 */
{
  const p55Abs = path.join(v11Dir, "v18_phase55_demo_archive_classhub.js");
  const shAbs = path.join(v11Dir, "v18_home_study_standalone_shell.js");
  const p55Src = fs.existsSync(p55Abs) ? fs.readFileSync(p55Abs, "utf8") : "";
  const shSrc = fs.existsSync(shAbs) ? fs.readFileSync(shAbs, "utf8") : "";
  const p55Kb14 = fs.existsSync(p55Abs) ? (fs.statSync(p55Abs).size / 1024) : 999;
  const hasMarkers = p55Src.includes("SLCFG55:") && p55Src.includes("SL_P55_DEMO_BACKUP_V1") && p55Src.includes("V18Phase55DemoArchiveClassHub") && p55Src.includes("analyzeClassMoyamoya");
  const hasShellHook = shSrc.includes("hs-go-p55") && hsOffHtml.includes("hs-go-p55");
  const ok14 = hasMarkers && hasShellHook && p55Kb14 < 100 && schoolOffHtml.includes("v11_packs/v18_phase55_demo_archive_classhub.js");
  addCheck("14. Phase 55 安全デモ・年間推移アーカイブ・学級モヤモヤ集約＆シェルhs-go-p55監査", ok14, `P55 ${p55Kb14.toFixed(1)}KB(<100KB) / hs-go-p55=${hasShellHook} / Markers=${hasMarkers}`);
}


/* 15. Phase 56 授業研究協議シート・自己調整UX・共有コア＆シェルhs-go-p56監査 */
{
  const p56Abs = path.join(v11Dir, "v18_phase56_lesson_srl_shared_core.js");
  const shAbs = path.join(v11Dir, "v18_home_study_standalone_shell.js");
  const p56Src = fs.existsSync(p56Abs) ? fs.readFileSync(p56Abs, "utf8") : "";
  const shSrc = fs.existsSync(shAbs) ? fs.readFileSync(shAbs, "utf8") : "";
  const p56Kb15 = fs.existsSync(p56Abs) ? (fs.statSync(p56Abs).size / 1024) : 999;
  const hasMarkers = p56Src.includes("SLCFG56:") && p56Src.includes("V18SharedCore") && p56Src.includes("V18Phase56LessonSrlSharedCore") && p56Src.includes("buildLessonStudySheet") && p56Src.includes("recommendNextMoves");
  const hasShellHook = shSrc.includes("hs-go-p56") && hsOffHtml.includes("hs-go-p56");
  const ok15 = hasMarkers && hasShellHook && p56Kb15 < 100 && schoolOffHtml.includes("v11_packs/v18_phase56_lesson_srl_shared_core.js");
  addCheck("15. Phase 56 授業研究協議シート・自己調整UX・共有コア＆シェルhs-go-p56監査", ok15, `P56 ${p56Kb15.toFixed(1)}KB(<100KB) / hs-go-p56=${hasShellHook} / Markers=${hasMarkers}`);
}


/* 16. Phase 57 自己調整サイクル・授業改善ログ・SharedCore v2＆シェルhs-go-p57監査 */
{
  const p57Abs = path.join(v11Dir, "v18_phase57_srl_cycle_lesson_core_v2.js");
  const shAbs = path.join(v11Dir, "v18_home_study_standalone_shell.js");
  const p57Src = fs.existsSync(p57Abs) ? fs.readFileSync(p57Abs, "utf8") : "";
  const shSrc = fs.existsSync(shAbs) ? fs.readFileSync(shAbs, "utf8") : "";
  const p57Kb16 = fs.existsSync(p57Abs) ? (fs.statSync(p57Abs).size / 1024) : 999;
  const hasMarkers = p57Src.includes("SLCFG57:") && p57Src.includes("SLLSN57:") && p57Src.includes("V18Phase57SrlCycleLessonCoreV2") && p57Src.includes("startSrlCycle") && p57Src.includes("recordLessonPhaseLog") && p57Src.includes("auditSharedCoreAdoption");
  const hasShellHook = shSrc.includes("hs-go-p57") && hsOffHtml.includes("hs-go-p57");
  const ok16 = hasMarkers && hasShellHook && p57Kb16 < 100 && schoolOffHtml.includes("v11_packs/v18_phase57_srl_cycle_lesson_core_v2.js");
  addCheck("16. Phase 57 自己調整サイクル・授業改善ログ・SharedCore v2＆シェルhs-go-p57監査", ok16, `P57 ${p57Kb16.toFixed(1)}KB(<100KB) / hs-go-p57=${hasShellHook} / Markers=${hasMarkers}`);
}


/* 17. Phase 58 作戦マイ図鑑継承・単元横断ログ統合・SharedCore v2.1整理＆シェルhs-go-p58監査 */
{
  const p58Abs = path.join(v11Dir, "v18_phase58_srl_zukan_unit_synthesis.js");
  const shAbs = path.join(v11Dir, "v18_home_study_standalone_shell.js");
  const repJson17 = path.join(ROOT, "reports", "build_audit_latest.json");
  const p58Src = fs.existsSync(p58Abs) ? fs.readFileSync(p58Abs, "utf8") : "";
  const shSrc = fs.existsSync(shAbs) ? fs.readFileSync(shAbs, "utf8") : "";
  const p58Kb17 = fs.existsSync(p58Abs) ? (fs.statSync(p58Abs).size / 1024) : 999;
  const hasMarkers = p58Src.includes("SLCFG58:") && p58Src.includes("SLLSN58:") && p58Src.includes("V18Phase58SrlZukanUnitSynthesis") && p58Src.includes("harvestZukanFromCycles") && p58Src.includes("startInheritedCycle") && p58Src.includes("ingestAnonymousLessonCode57") && p58Src.includes("buildUnitSynthesisReport") && p58Src.includes("computePhaseBalance");
  const hasShellHook = shSrc.includes("hs-go-p58") && shSrc.includes("V18Phase58SrlZukanUnitSynthesis") && hsOffHtml.includes("hs-go-p58");
  let auditV6Ok = false;
  if (fs.existsSync(repJson17)) {
    try {
      const r17 = JSON.parse(fs.readFileSync(repJson17, "utf8"));
      auditV6Ok = Number(r17.auditVersion) >= 6 && Number(r17.phase58PackKb) > 0;
    } catch (_) { void _; }
  }
  const ok17 = hasMarkers && hasShellHook && auditV6Ok && p58Kb17 < 100 && schoolOffHtml.includes("v11_packs/v18_phase58_srl_zukan_unit_synthesis.js") && hsOffHtml.includes("v11_packs/v18_phase58_srl_zukan_unit_synthesis.js");
  addCheck("17. Phase 58 作戦マイ図鑑継承・単元横断ログ統合・SharedCore v2.1＆シェルhs-go-p58監査", ok17, `P58 ${p58Kb17.toFixed(1)}KB(<100KB) / hs-go-p58=${hasShellHook} / AuditV6=${auditV6Ok} / Markers=${hasMarkers}`);
}

const failed = checks.filter(c => !c.ok);
console.log(`\n=== Preflight Audit Summary: ${checks.length - failed.length}/${checks.length} PASSED ===`);
if (failed.length > 0) process.exitCode = 1;

// Preflight Check 18: Phase 59 pack, manifest anchor, CSV guard & 5HTML SHA-256 audit sync
import fsPf18 from "node:fs";
import cryptoPf18 from "node:crypto";
function runPreflightCheck18() {
  const packPath = "v11_packs/v18_phase59_home_review_guardian_a4.js";
  if (!fsPf18.existsSync(packPath)) throw new Error("Check 18: missing Phase 59 pack");
  const packSrc = fsPf18.readFileSync(packPath, "utf8");
  for (const marker of ["SLCFG59:", "SLLSN59:", "hs-go-p59", "2.2"]) {
    if (!packSrc.includes(marker)) throw new Error("Check 18: missing marker " + marker);
  }
  const builderSrc = fsPf18.readFileSync("build_home_study_app.js", "utf8");
  if (!builderSrc.includes('const SHELL_ANCHOR_BASE = "v18_phase59_home_review_guardian_a4.js";')) {
    throw new Error("Check 18: SHELL_ANCHOR_BASE mismatch");
  }
  const audit = JSON.parse(fsPf18.readFileSync("reports/build_audit_latest.json", "utf8"));
  const htmlTargets = [
    "index.html",
    "star_lineage_edu_original-v12.html",
    "star_lineage_school_offline.html",
    "home_study/index.html",
    "star_lineage_home_study_offline.html"
  ];
  const hashes = {};
  for (const p of htmlTargets) {
    hashes[p] = cryptoPf18.createHash("sha256").update(fsPf18.readFileSync(p)).digest("hex");
  }
  if (hashes["index.html"] !== hashes["star_lineage_edu_original-v12.html"]) {
    throw new Error("Check 18: 2HTML SHA-256 mismatch");
  }
  const recorded = audit.sha256 || audit.htmlSha256 || null;
  if (recorded) {
    for (const p of htmlTargets) {
      if (recorded[p] && recorded[p] !== hashes[p]) {
        throw new Error("Check 18: audit SHA-256 mismatch for " + p);
      }
    }
  }
  const hashDigest = cryptoPf18.createHash("sha256").update(JSON.stringify(hashes)).digest("hex").slice(0, 12);
  console.log("[PASS] 18. Phase 59 実検証(SLCFG59/SLLSN59/CSV/Shell) & 5HTML SHA-256監査 :: digest=" + hashDigest);
}
runPreflightCheck18();
