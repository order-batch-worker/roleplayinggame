import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 静的検証: Phase 178 7パック DOMシンク/空catch 0件・ベースライン・SECURITY.md
const auditRes = spawnSync("node", ["scripts/sec_ast_audit.mjs", "--json"], { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
const audit = JSON.parse(auditRes.stdout);
const cleanTargets = [
  "v11_packs/v18_universal_tts_guide.js",
  "v11_packs/v12_epic_field_bgm.js",
  "v11_packs/v12_mp_bridge.js",
  "v11_packs/v16_group_gather_chat.js",
  "v11_packs/v18_phase47_srs_cert_pro.js",
  "v11_packs/v21_home_study_portfolio_nextstep_audit.js",
  "v11_packs/v18_phase50_portfolio_remedial_pro.js"
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 178, "baseline phase < 178");
assert.ok(baseline.tools.sec_ast_audit.total < 3661, "baseline total not reduced from Phase 177");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 178"), "SECURITY.md missing Phase 178");
console.log("PASS [1]: Phase 178 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  function emit(obj){ console.log("__P178_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0 };
  try {
    if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.openModal === "function") {
      try { localStorage.removeItem("SL_V19_P169_QUEUE_FILTERS_V1"); } catch (e) { void e; }
      SL.V19QuizSrsLoop.openModal("queue");
      await wait(180);
      var sortEl = document.getElementById("p169-sort-filter");
      var ovEl = document.getElementById("p169-overdue-only");
      var actBadge = document.getElementById("p169-filter-active-badge");
      var ok1 = !!(sortEl && ovEl && actBadge && /^絞込 [0-9]+件$/.test(actBadge.textContent || ""));
      if (ok1) {
        sortEl.value = "overdue";
        sortEl.dispatchEvent(new Event("change", { bubbles: true }));
        await wait(100);
        var ovEl2 = document.getElementById("p169-overdue-only");
        if (ovEl2) ovEl2.click();
        await wait(100);
        var actBadge2 = document.getElementById("p169-filter-active-badge");
        var badgeIncOk = !!(actBadge2 && actBadge2.textContent === "絞込 3件");
        SL.V19QuizSrsLoop.closeModal();
        await wait(80);

        // 再オープンして永続復元を確認
        SL.V19QuizSrsLoop.openModal("queue");
        await wait(160);
        var sortRe = document.getElementById("p169-sort-filter");
        var ovRe = document.getElementById("p169-overdue-only");
        var persistOk = !!(sortRe && sortRe.value === "overdue" && ovRe && ovRe.getAttribute("aria-pressed") === "true");

        // リセットして永続初期化を確認
        var rst = document.getElementById("p169-filter-reset");
        if (rst) rst.click();
        await wait(100);
        var actBadge3 = document.getElementById("p169-filter-active-badge");
        var clearedBadgeOk = !!(actBadge3 && actBadge3.textContent === "絞込なし");
        SL.V19QuizSrsLoop.closeModal();
        await wait(80);

        SL.V19QuizSrsLoop.openModal("queue");
        await wait(160);
        var sortAfter = document.getElementById("p169-sort-filter");
        var ovAfter = document.getElementById("p169-overdue-only");
        var resetPersistOk = !!(sortAfter && sortAfter.value === "priority" && ovAfter && ovAfter.getAttribute("aria-pressed") === "false");
        res.persistBadgeOk = badgeIncOk && persistOk && clearedBadgeOk && resetPersistOk;
      } else {
        res.persistBadgeOk = false;
      }
      if (typeof SL.V19QuizSrsLoop.closeModal === "function") SL.V19QuizSrsLoop.closeModal();
    } else {
      res.persistBadgeOk = false;
    }

    if ("${mode}" === "rpg_web") {
      var p47aOk = false;
      var m47a = SL.V18Phase47SrsCertPro;
      if (m47a && typeof m47a.openSrsCertModal === "function") {
        var w47a = m47a.openSrsCertModal("srs");
        await wait(100);
        var c47a = w47a && w47a.querySelector ? w47a.querySelector('[data-p47-close="1"]') : null;
        p47aOk = !!c47a;
        if (c47a) c47a.click();
      }
      var p50Ok = false;
      var m50 = SL.V18Phase50PortfolioRemedialPro;
      if (m50 && typeof m50.openModal === "function") {
        var w50 = m50.openModal("portfolio");
        await wait(100);
        var hasSvg = !!(w50 && w50.querySelector && w50.querySelector("svg"));
        var fTab = document.getElementById("v18-p50a-tab-family");
        if (fTab) fTab.click();
        await wait(80);
        var hasInp = !!document.getElementById("v18-p50a-code-inp");
        var rTab = document.getElementById("v18-p50a-tab-remedial");
        if (rTab) rTab.click();
        await wait(80);
        var c50 = document.getElementById("v18-p50a-close");
        p50Ok = hasSvg && hasInp && !!c50;
        if (c50) c50.click();
      }
      res.domMigratedModalsOk = p47aOk && p50Ok;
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
    if (u === "/__p178") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(injected); }
    const fp = path.resolve(baseDir, u === "/" ? htmlFile : u.replace(/^\/+/, ""));
    if (!fp.startsWith(baseDir + path.sep) || !fs.existsSync(fp)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p178_${mode}_${Date.now()}`;
  const proc = spawn(chromeExe, ["--headless=new", "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Translate,OptimizationHints,MediaRouter", "--mute-audio", "--disable-background-networking", "--disable-sync", "--disable-default-apps", "--metrics-recording-only", "--disable-component-update", "--disable-gpu", "--window-size=1280,820", "--disable-extensions", "--enable-logging=stderr", "--v=0", `--user-data-dir=${winProfile}`, "--no-first-run", "--no-default-browser-check", `http://${wslIp}:${port}/__p178`], { stdio: ["ignore", "ignore", "pipe"] });
  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P178_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line.slice(idx + "__P178_RESULT__:".length).replace(/", source:.*$/, "").replace(/\\"/g, "\"");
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
  assert.equal(result.persistBadgeOk, true, `${mode}: persistBadgeOk=${result.persistBadgeOk} exc=${result.exc || ""}`);
  console.log(`  [${mode}] PASS: P178_filter_persist_and_active_badge (persistBadgeOk=true)`);
  if (mode === "rpg_web") {
    assert.equal(result.domMigratedModalsOk, true, `${mode}: domMigratedModalsOk=${result.domMigratedModalsOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P178_dom_migrated_modals_p47a_p50 (domMigratedModalsOk=true)`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P178_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 178 REAL CHROME E2E: ALL PASSED");
process.exit(0);
