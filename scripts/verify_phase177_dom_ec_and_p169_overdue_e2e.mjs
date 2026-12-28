import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 静的検証: Phase 177 7パック DOMシンク/空catch 0件・ベースライン・SECURITY.md
const auditRes = spawnSync("node", ["scripts/sec_ast_audit.mjs", "--json"], { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
const audit = JSON.parse(auditRes.stdout);
const cleanTargets = [
  "v11_packs/v12_mp_ui.js",
  "v11_packs/v18_study_inquiry_next_curriculum.js",
  "v11_packs/v12_spell_crit_fx.js",
  "v11_packs/v18_quality_polish_pro.js",
  "v11_packs/v18_phase47_school_cfg_repair_pro.js",
  "v11_packs/v18_phase54_growth_gallery_rollover.js",
  "v11_packs/v18_study_rpg_island_sync.js"
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 177, "baseline phase < 177");
assert.ok(baseline.tools.sec_ast_audit.total < 3841, "baseline total not reduced from Phase 176");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 177"), "SECURITY.md missing Phase 177");
console.log("PASS [1]: Phase 177 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

// [2] 実 Chrome E2E
const chromeExe = [
  process.env.CHROME_EXE,
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
].find((p) => p && fs.existsSync(p));
assert.ok(chromeExe, "Chrome executable not found");

const wslIp = Object.values(os.networkInterfaces()).flat().find((n) => n && n.family === "IPv4" && !n.internal)?.address || "127.0.0.1";
const winTemp = (() => {
  try {
    const out = execFileSync("cmd.exe", ["/c", "echo", "%TEMP%"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (out && !out.includes("%TEMP%")) return out;
  } catch (e) { void e; }
  return "C:\\Windows\\Temp";
})();
const MIME = { ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };

async function runChromeCase(label, baseDir, htmlFile, mode) {
  const raw = fs.readFileSync(path.join(baseDir, htmlFile), "utf8");
  const scriptClose = "</" + "script>";
  const bodyClose = "</" + "body>";
  const harness = "<script>\n" +
`(async function(){
  var cspCount = 0, errCount = 0;
  document.addEventListener("securitypolicyviolation", function(){ cspCount++; });
  window.addEventListener("error", function(){ errCount++; });
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function emit(obj){ console.log("__P177_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0 };
  try {
    if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.openModal === "function") {
      SL.V19QuizSrsLoop.openModal("queue");
      await wait(200);
      var ov1 = document.getElementById("p169-overdue-only");
      var initOk = !!(ov1 && ov1.getAttribute("aria-pressed") === "false");
      if (initOk) {
        ov1.click();
        await wait(120);
        var ov2 = document.getElementById("p169-overdue-only");
        var onOk = !!(ov2 && ov2.getAttribute("aria-pressed") === "true" && ov2.className.indexOf("active") >= 0);
        var kw = document.getElementById("p169-keyword-filter");
        var emptyResetOk = false;
        if (kw) {
          kw.value = "__P177_NO_MATCH_UNIT__";
          kw.dispatchEvent(new Event("input", { bubbles: true }));
          await wait(120);
          var cnt0 = document.getElementById("p169-queue-count");
          var eRst = document.getElementById("p169-empty-reset");
          var zeroStateOk = !!(cnt0 && cnt0.textContent === "表示 0件" && eRst);
          if (zeroStateOk) {
            eRst.click();
            await wait(120);
            var ov3 = document.getElementById("p169-overdue-only");
            var kw3 = document.getElementById("p169-keyword-filter");
            var sort3 = document.getElementById("p169-sort-filter");
            emptyResetOk = !!(ov3 && ov3.getAttribute("aria-pressed") === "false" && kw3 && kw3.value === "" && sort3 && sort3.value === "priority");
          }
        }
        res.overdueEmptyResetOk = onOk && emptyResetOk;
      } else {
        res.overdueEmptyResetOk = false;
      }
      if (typeof SL.V19QuizSrsLoop.closeModal === "function") SL.V19QuizSrsLoop.closeModal();
    } else {
      res.overdueEmptyResetOk = false;
    }

    if ("${mode}" === "rpg_web") {
      var p47Ok = false;
      var m47 = SL.V18Phase47SchoolRepairPro;
      if (m47 && typeof m47.openHubModal === "function") {
        var w47 = m47.openHubModal("overview");
        await wait(100);
        var c47 = w47 && w47.querySelector ? w47.querySelector('[data-p47b-close="1"]') : null;
        p47Ok = !!c47;
        if (c47) c47.click();
      }
      var p54Ok = false;
      if (SL.V18Phase54GrowthGalleryRollover && typeof SL.V18Phase54GrowthGalleryRollover.openModal === "function") {
        SL.V18Phase54GrowthGalleryRollover.openModal("growth");
        await wait(100);
        var gTab = document.getElementById("p54-tab-gallery");
        if (gTab) gTab.click();
        await wait(80);
        var pruneOk = !!document.getElementById("p54-btn-prune");
        var rTab = document.getElementById("p54-tab-rollover");
        if (rTab) rTab.click();
        await wait(80);
        var expOk = !!document.getElementById("p54-btn-export");
        var c54 = document.getElementById("p54-close");
        p54Ok = pruneOk && expOk && !!c54;
        if (c54) c54.click();
      }
      res.domMigratedModalsOk = p47Ok && p54Ok;
    }
  } catch (e) {
    errCount++;
    res.exc = String(e);
  }
  res.csp = cspCount;
  res.err = errCount;
  emit(res);
})();\n` + scriptClose;
  const bi = raw.toLowerCase().lastIndexOf(bodyClose);
  const injected = raw.slice(0, bi) + harness + "\n" + raw.slice(bi);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || "/").split("?")[0]);
    if (u === "/__p177") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(injected); }
    const fp = path.resolve(baseDir, u === "/" ? htmlFile : u.replace(/^\/+/, ""));
    if (!fp.startsWith(baseDir + path.sep) || !fs.existsSync(fp)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p177_${mode}_${Date.now()}`;
  const proc = spawn(chromeExe, ["--headless=new", "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Translate,OptimizationHints,MediaRouter", "--mute-audio", "--disable-background-networking", "--disable-sync", "--disable-default-apps", "--metrics-recording-only", "--disable-component-update", "--disable-gpu", "--window-size=1280,820", "--disable-extensions", "--enable-logging=stderr", "--v=0", `--user-data-dir=${winProfile}`, "--no-first-run", "--no-default-browser-check", `http://${wslIp}:${port}/__p177`], { stdio: ["ignore", "ignore", "pipe"] });
  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P177_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line.slice(idx + "__P177_RESULT__:".length).replace(/", source:.*$/, "").replace(/\\"/g, "\"");
        try { result = JSON.parse(jsonPart); } catch (e) { void e; }
      }
    }
  });
  for (let i = 0; i < 120 && !result; i++) await new Promise((r) => setTimeout(r, 500));
  try { proc.kill("SIGTERM"); } catch (e) { void e; }
  await new Promise((r) => setTimeout(r, 300));
  try { execFileSync("cmd.exe", ["/c", "rmdir", "/s", "/q", winProfile], { stdio: "ignore" }); } catch (e) { void e; }
  try { proc.kill("SIGKILL"); } catch (e) { void e; }
  if (proc.stderr) proc.stderr.destroy();
  if (typeof proc.unref === "function") proc.unref();
  if (typeof server.closeAllConnections === "function") server.closeAllConnections();
  server.close();

  console.log(`\n=== [${label}] ===`);
  assert.ok(result, `${mode}: timeout`);
  assert.equal(result.overdueEmptyResetOk, true, `${mode}: overdueEmptyResetOk=${result.overdueEmptyResetOk} exc=${result.exc || ""}`);
  console.log(`  [${mode}] PASS: P177_overdue_toggle_and_empty_reset (overdueEmptyResetOk=true)`);
  if (mode === "rpg_web") {
    assert.equal(result.domMigratedModalsOk, true, `${mode}: domMigratedModalsOk=${result.domMigratedModalsOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P177_dom_migrated_modals_p47_p54 (domMigratedModalsOk=true)`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P177_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 177 REAL CHROME E2E: ALL PASSED");
process.exit(0);
