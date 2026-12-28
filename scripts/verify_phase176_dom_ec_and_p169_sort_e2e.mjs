import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 静的検証: 7パック DOMシンク/空catch 0件・ベースライン・SECURITY.md
const auditRes = spawnSync("node", ["scripts/sec_ast_audit.mjs", "--json"], { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
const audit = JSON.parse(auditRes.stdout);
const cleanTargets = [
  "v11_packs/v16_dq_catalog.js",
  "v11_packs/v18_story_living_world.js",
  "v11_packs/v18_megahub_retro_fx.js",
  "v11_packs/v18_mobile_tablet_fold_ux.js",
  "v11_packs/v17_hoshimon_league.js",
  "v11_packs/v18_phase51_home_ux_portfolio_pro.js",
  "v11_packs/v18_phase56_lesson_srl_shared_core.js"
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 176, "baseline phase < 176");
assert.ok(baseline.tools.sec_ast_audit.total <= 3841, "baseline total > 3841");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 176"), "SECURITY.md missing Phase 176");
console.log("PASS [1]: Phase 176 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  const harness = `<script>
(async function(){
  var cspCount = 0, errCount = 0;
  document.addEventListener("securitypolicyviolation", function(){ cspCount++; });
  window.addEventListener("error", function(){ errCount++; });
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function emit(obj){ console.log("__P176_RESULT__:" + JSON.stringify(obj)); }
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
      var sortEl = document.getElementById("p169-sort-filter");
      var cntEl = document.getElementById("p169-queue-count");
      var rstEl = document.getElementById("p169-filter-reset");
      var ok = !!(sortEl && cntEl && rstEl && /^表示 \\d+件$/.test(cntEl.textContent || ""));
      if (ok) {
        sortEl.value = "grade";
        sortEl.dispatchEvent(new Event("change", { bubbles: true }));
        await wait(120);
        var sortEl2 = document.getElementById("p169-sort-filter");
        var cntEl2 = document.getElementById("p169-queue-count");
        var changedOk = !!(sortEl2 && sortEl2.value === "grade" && cntEl2 && /^表示 \\d+件$/.test(cntEl2.textContent || ""));
        var rstEl2 = document.getElementById("p169-filter-reset");
        if (rstEl2) rstEl2.click();
        await wait(120);
        var sortEl3 = document.getElementById("p169-sort-filter");
        var resetOk = !!(sortEl3 && sortEl3.value === "priority");
        res.sortBadgeOk = changedOk && resetOk;
      } else {
        res.sortBadgeOk = false;
      }
      if (typeof SL.V19QuizSrsLoop.closeModal === "function") SL.V19QuizSrsLoop.closeModal();
    } else {
      res.sortBadgeOk = false;
    }

    if ("${mode}" === "rpg_web") {
      var p51Ok = false;
      if (SL.V18Phase51HomeUxPortfolioPro && typeof SL.V18Phase51HomeUxPortfolioPro.openModal === "function") {
        SL.V18Phase51HomeUxPortfolioPro.openModal("daily");
        await wait(120);
        var c51 = document.getElementById("v18-p51a-close");
        p51Ok = !!c51;
        if (c51) c51.click();
      }
      var p56Ok = false;
      if (SL.V18Phase56LessonSrlSharedCore && typeof SL.V18Phase56LessonSrlSharedCore.openModal === "function") {
        SL.V18Phase56LessonSrlSharedCore.openModal("srl");
        await wait(120);
        var c56 = document.getElementById("p56-close-btn");
        p56Ok = !!c56;
        if (c56) c56.click();
      }
      res.domMigratedModalsOk = p51Ok && p56Ok;
    }
  } catch (e) {
    errCount++;
    res.exc = String(e);
  }
  res.csp = cspCount;
  res.err = errCount;
  emit(res);
})();
</script>`;
  const bi = raw.toLowerCase().lastIndexOf("</body>");
  const injected = raw.slice(0, bi) + harness + "\n" + raw.slice(bi);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || "/").split("?")[0]);
    if (u === "/__p176") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(injected); }
    const fp = path.resolve(baseDir, u === "/" ? htmlFile : u.replace(/^\/+/, ""));
    if (!fp.startsWith(baseDir + path.sep) || !fs.existsSync(fp)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p176_${mode}_${Date.now()}`;
  const proc = spawn(chromeExe, ["--headless=new", "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Translate,OptimizationHints,MediaRouter", "--mute-audio", "--disable-background-networking", "--disable-sync", "--disable-default-apps", "--metrics-recording-only", "--disable-component-update", "--disable-gpu", "--window-size=1280,820", "--disable-extensions", "--enable-logging=stderr", "--v=0", `--user-data-dir=${winProfile}`, "--no-first-run", "--no-default-browser-check", `http://${wslIp}:${port}/__p176`], { stdio: ["ignore", "ignore", "pipe"] });
  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P176_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line.slice(idx + "__P176_RESULT__:".length).replace(/", source:.*$/, "").replace(/\\"/g, "\"");
        try { result = JSON.parse(jsonPart); } catch (e) { void e; }
      }
    }
  });
  for (let i = 0; i < 120 && !result; i++) await new Promise((r) => setTimeout(r, 500));
  try { proc.kill("SIGTERM"); } catch (e) { void e; }
  await new Promise((r) => setTimeout(r, 300));
  try { execFileSync("cmd.exe", ["/c", "rmdir", "/s", "/q", winProfile], { stdio: "ignore" }); } catch (e) { void e; }
  try { proc.kill("SIGKILL"); } catch (e) { void e; }
  if (typeof server.closeAllConnections === "function") server.closeAllConnections();
  try { proc.kill("SIGKILL"); } catch (e) { void e; }
  if (proc.stderr) proc.stderr.destroy();
  if (typeof proc.unref === "function") proc.unref();
  if (typeof server.closeAllConnections === "function") server.closeAllConnections();
  server.close();

  console.log(`\n=== [${label}] ===`);
  assert.ok(result, `${mode}: timeout`);
  assert.equal(result.sortBadgeOk, true, `${mode}: sortBadgeOk=${result.sortBadgeOk}`);
  console.log(`  [${mode}] PASS: P176_sort_selector_and_count_badge (sortBadgeOk=true)`);
  if (mode === "rpg_web") {
    assert.equal(result.domMigratedModalsOk, true, `${mode}: domMigratedModalsOk=${result.domMigratedModalsOk}`);
    console.log(`  [${mode}] PASS: P176_dom_migrated_modals_p51_p56 (domMigratedModalsOk=true)`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P176_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 176 REAL CHROME E2E: ALL PASSED");
process.exit(0);
