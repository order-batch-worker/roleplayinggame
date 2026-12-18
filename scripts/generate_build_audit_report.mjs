import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "reports");
const OUT_JSON = path.join(OUT_DIR, "build_audit_latest.json");
const OUT_MD = path.join(OUT_DIR, "build_audit_latest.md");
const HS_MANIFEST = path.join(ROOT, "home_study", "home_study_manifest.json");

const HTML_TARGETS = [
  "index.html",
  "star_lineage_edu_original-v12.html",
  "star_lineage_school_offline.html",
  "home_study/index.html",
  "star_lineage_home_study_offline.html"
];

function sha256Of(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

function loadPreviousReport() {
  try {
    if (!fs.existsSync(OUT_JSON)) return null;
    return JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
  } catch (_) {
    return null;
  }
}

const prev = loadPreviousReport();
const prevFiles = (prev && prev.files) ? prev.files : {};

const files = {};
let allExist = true;
for (const rel of HTML_TARGETS) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    allExist = false;
    files[rel] = { exists: false, bytes: 0, kb: 0, mb: 0, sha256: "", deltaBytes: null, deltaKb: null, hashChanged: null };
    continue;
  }
  const bytes = fs.statSync(abs).size;
  const sha256 = sha256Of(abs);
  const old = prevFiles[rel];
  const deltaBytes = old && typeof old.bytes === "number" ? (bytes - old.bytes) : null;
  const deltaKb = deltaBytes === null ? null : Number((deltaBytes / 1024).toFixed(2));
  const hashChanged = old && old.sha256 ? (old.sha256 !== sha256) : null;
  files[rel] = {
    exists: true,
    bytes,
    kb: Number((bytes / 1024).toFixed(1)),
    mb: Number((bytes / (1024 * 1024)).toFixed(2)),
    sha256,
    deltaBytes,
    deltaKb,
    hashChanged
  };
}

let manifest = null;
if (fs.existsSync(HS_MANIFEST)) {
  manifest = JSON.parse(fs.readFileSync(HS_MANIFEST, "utf8"));
}

const main2HtmlSynced = !!(
  files["index.html"].exists &&
  files["star_lineage_edu_original-v12.html"].exists &&
  files["index.html"].sha256 === files["star_lineage_edu_original-v12.html"].sha256
);

const homeManifestSynced = !!(
  manifest &&
  manifest.sourceIndexSha256 === files["index.html"].sha256 &&
  manifest.webHtmlSha256 === files["home_study/index.html"].sha256 &&
  manifest.offlineHtmlSha256 === files["star_lineage_home_study_offline.html"].sha256
);

const v11Dir = path.join(ROOT, "v11_packs");
const phaseFiles = fs.existsSync(v11Dir)
  ? fs.readdirSync(v11Dir).filter(f => /^v18_phase(4[3-9]|5[0-9])_.*\.js$/.test(f)).sort()
  : [];
const phaseTotalKb = Number((phaseFiles.reduce((acc, f) => acc + fs.statSync(path.join(v11Dir, f)).size, 0) / 1024).toFixed(1));

const p54PathAbs = path.join(v11Dir, "v18_phase54_growth_gallery_rollover.js");
const phase54PackKb = fs.existsSync(p54PathAbs) ? Number((fs.statSync(p54PathAbs).size / 1024).toFixed(1)) : 0;
const p55PathAbs = path.join(v11Dir, "v18_phase55_demo_archive_classhub.js");
const phase55PackKb = fs.existsSync(p55PathAbs) ? Number((fs.statSync(p55PathAbs).size / 1024).toFixed(1)) : 0;
const p56PathAbs = path.join(v11Dir, "v18_phase56_lesson_srl_shared_core.js");
const phase56PackKb = fs.existsSync(p56PathAbs) ? Number((fs.statSync(p56PathAbs).size / 1024).toFixed(1)) : 0;
const p57PathAbs = path.join(v11Dir, "v18_phase57_srl_cycle_lesson_core_v2.js");
const phase57PackKb = fs.existsSync(p57PathAbs) ? Number((fs.statSync(p57PathAbs).size / 1024).toFixed(1)) : 0;
const p58PathAbs = path.join(v11Dir, "v18_phase58_srl_zukan_unit_synthesis.js");
const phase58PackKb = fs.existsSync(p58PathAbs) ? Number((fs.statSync(p58PathAbs).size / 1024).toFixed(1)) : 0;

const report = {
  schema: "SL_BUILD_AUDIT_REPORT_V1",
  auditVersion: 6,
  phase54PackKb,
  phase55PackKb,
  phase56PackKb,
  phase57PackKb,
  phase58PackKb,
  generatedAt: new Date().toISOString(),
  all5HtmlExist: allExist,
  main2HtmlSynced,
  homeManifestSynced,
  phasePackCount: phaseFiles.length,
  phaseTotalKb,
  homeBundleStats: manifest && manifest.bundleStats ? manifest.bundleStats : null,
  files
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + "\n", "utf8");

const mdLines = [
  "# Star Lineage DX Build & SHA-256 Audit Report",
  "",
  "- Generated: `" + report.generatedAt + "`",
  "- 5HTML Presence: **" + (report.all5HtmlExist ? "OK" : "NG") + "**",
  "- 2HTML Sync (`index.html` == `star_lineage_edu_original-v12.html`): **" + (report.main2HtmlSynced ? "OK" : "NG") + "**",
  "- Home-Study Manifest SHA-256 Sync: **" + (report.homeManifestSynced ? "OK" : "NG") + "**",
  "- Phase 43-58 Packs: **" + report.phasePackCount + " files / " + report.phaseTotalKb + " KB** (Phase 56: " + report.phase56PackKb + " KB / Phase 57: " + report.phase57PackKb + " KB / Phase 58: " + report.phase58PackKb + " KB)",
  "",
  "| File | Size | Delta (KB) | Hash Changed | SHA-256 (prefix 16) |",
  "|---|---:|---:|:---:|---|"
];

for (const rel of HTML_TARGETS) {
  const f = files[rel];
  const sizeStr = f.mb >= 1 ? (f.mb.toFixed(2) + " MB") : (f.kb.toFixed(1) + " KB");
  const deltaStr = f.deltaKb === null ? "baseline" : ((f.deltaKb >= 0 ? "+" : "") + f.deltaKb.toFixed(2));
  const chgStr = f.hashChanged === null ? "-" : (f.hashChanged ? "CHANGED" : "SAME");
  mdLines.push("| `" + rel + "` | " + sizeStr + " | " + deltaStr + " | " + chgStr + " | `" + f.sha256.slice(0, 16) + "...` |");
}

mdLines.push("");
mdLines.push("## Full SHA-256");
for (const rel of HTML_TARGETS) {
  mdLines.push("- `" + files[rel].sha256 + "`  `" + rel + "`");
}

fs.writeFileSync(OUT_MD, mdLines.join("\n") + "\n", "utf8");
console.log("[BUILD AUDIT] Generated:", path.relative(ROOT, OUT_JSON), "&", path.relative(ROOT, OUT_MD));
console.log("[BUILD AUDIT] 5HTML=" + report.all5HtmlExist + " 2HTMLSync=" + report.main2HtmlSynced + " HomeManifestSync=" + report.homeManifestSynced + " PhasePacks=" + report.phaseTotalKb + "KB");
if (!report.all5HtmlExist || !report.main2HtmlSynced || !report.homeManifestSynced) {
  process.exitCode = 1;
}
