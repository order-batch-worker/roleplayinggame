import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();

const v23Src = fs.readFileSync(path.join(root, "v11_packs/v23_home_study_multipage_report_pdf.js"), "utf8");
const v18Src = fs.readFileSync(path.join(root, "v11_packs/v18_full_save_transfer.js"), "utf8");
const v19Src = fs.readFileSync(path.join(root, "v11_packs/v19_explore_growth.js"), "utf8");

assert.ok(v23Src.includes("PHASE212_FULL_PACK_HELPERS_START"), "v23 p212 helpers missing");
assert.ok(v23Src.includes("clear_all_logs"), "v23 clear_all_logs missing");
assert.ok(v23Src.includes("delete_selected_logs"), "v23 delete_selected_logs missing");
assert.ok(v23Src.includes("p212AggregateClassCsvTexts"), "v23 class agg missing");
assert.ok(v23Src.includes("p212BuildStudyBackupPayload"), "v23 backup missing");
assert.ok(v23Src.includes("data-v23-p212-resolved-btn"), "v23 resolved toggle missing");
assert.ok(v18Src.includes("家庭学習ポートフォリオ・目標・ログ"), "v18 tag missing");
assert.ok(v19Src.includes("p212_t_overcome"), "v19 overcome title missing");
assert.ok(v19Src.includes("p212_q_memo3"), "v19 memo3 quest missing");
assert.ok(!/[\u200B-\u200D\uFEFF]/.test(v23Src.replace(/\uFEFF/g, "")), "zero-width leak");
assert.ok(require.resolve("node:fs").endsWith("fs"), "createRequire sanity");

console.log("PASS: verify_phase212_delete_and_full_pack_vm");
