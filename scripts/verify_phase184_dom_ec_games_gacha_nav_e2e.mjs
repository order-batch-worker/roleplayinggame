import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 静的検証
const auditRes = spawnSync("node", ["scripts/sec_ast_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const audit = JSON.parse(auditRes.stdout);
const cleanTargets = [
  "v11_packs/v18_phase48_class_ops_perf_pro.js",
  "v11_packs/v14_park_games_a.js",
  "v11_packs/v14_park_games_b.js",
  "v11_packs/v16_login_gacha.js",
  "v11_packs/v17_mega_hub.js",
  "v11_packs/v12_party_swap_ux.js",
  "v11_packs/v19_explore_growth.js",
  "v11_packs/v19_companion_synergy.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const p48OpsSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v18_phase48_class_ops_perf_pro.js"), "utf8");
assert.equal(/\binnerHTML\b/.test(p48OpsSrc), false, "v18_phase48_class_ops_perf_pro.js still references innerHTML");
const synSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v19_companion_synergy.js"), "utf8");
assert.ok(synSrc.includes("appendNavSectionDom") && synSrc.includes("buildNavSectionHtml"), "v19_companion_synergy API compat missing");

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 184, "baseline phase < 184");
assert.ok(baseline.tools.sec_ast_audit.total < 2000, `baseline total not < 2000: ${baseline.tools.sec_ast_audit.total}`);
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 184"), "SECURITY.md missing Phase 184");
console.log(`PASS [1]: Phase 184 7パック+連携先 DOMシンク/空catch 0化・AST 2,000件割れ(${baseline.tools.sec_ast_audit.total})・SECURITY.md を確認`);

// [2] 実 Chrome E2E
const chromeExe = [
  process.env.CHROME_EXE,
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
].find((p) => p && fs.existsSync(p));
assert.ok(chromeExe, "Chrome executable not found");

const wslIp =
  Object.values(os.networkInterfaces())
    .flat()
    .find((n) => n && n.family === "IPv4" && !n.internal)?.address || "127.0.0.1";

const winTemp = (() => {
  try {
    const out = execFileSync("cmd.exe", ["/c", "echo", "%TEMP%"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out && !out.includes("%TEMP%")) return out;
  } catch (e) { void e; }
  return "C:\\Windows\\Temp";
})();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

async function runChromeCase(label, baseDir, htmlFile, mode) {
  const raw = fs.readFileSync(path.join(baseDir, htmlFile), "utf8");
  const scriptClose = "</" + "script>";
  const bodyClose = "</" + "body>";
  const harness =
    "<script>\n" +
    `(async function(){
  var cspCount = 0, errCount = 0;
  document.addEventListener("securitypolicyviolation", function(){ cspCount++; });
  window.addEventListener("error", function(){ errCount++; });
  function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function emit(obj){ console.log("__P184_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if ((window.SL && window.SL.V18Phase48ClassOpsPro) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    var p48OpsOk = false;
    var m48 = SL.V18Phase48ClassOpsPro;
    if (m48 && typeof m48.openClassOpsModal === "function") {
      m48.openClassOpsModal("preset");
      await wait(70);
      var cl48 = document.getElementById("v18-p48b-close");
      var rf48 = document.getElementById("v18-p48b-open-reflect");
      p48OpsOk = !!(document.getElementById(m48.MODAL_ID) && cl48 && rf48);
      if (cl48) cl48.click();
      await wait(60);
      p48OpsOk = p48OpsOk && !document.getElementById(m48.MODAL_ID);
    }
    res.p48OpsOk = p48OpsOk;

    if ("${mode}" === "rpg_web") {
      var parkOk = false;
      var pk = SL.V14StudyPark;
      if (pk && typeof pk.getRegisteredGames === "function" && typeof pk.open === "function") {
        var gs = pk.getRegisteredGames();
        var req = ["slide", "memory", "lights", "code", "simon", "math", "garden", "daily"];
        var allReg = req.every(function (k) { return gs.indexOf(k) >= 0; });
        pk.open("slide");
        await wait(80);
        pk.open("simon");
        await wait(80);
        if (typeof pk.close === "function") pk.close();
        await wait(60);
        parkOk = allReg;
      }

      var lgOk = false;
      var mLg = SL.V16LoginGacha;
      if (mLg && typeof mLg.openLoginModal === "function" && typeof mLg.openGachaModal === "function") {
        mLg.openLoginModal();
        await wait(70);
        var clL = document.getElementById("v16-lg-close");
        var lOpen = !!(document.getElementById("v16-login-modal") && clL);
        if (clL) clL.click();
        await wait(60);
        mLg.openGachaModal();
        await wait(70);
        var tDex = document.getElementById("v16-tab-dex");
        if (tDex) tDex.click();
        await wait(60);
        var clG = document.getElementById("v16-gc-close");
        var gOpen = !!(document.getElementById("v16-gacha-modal") && clG);
        if (clG) clG.click();
        await wait(60);
        lgOk = lOpen && gOpen && !document.getElementById("v16-gacha-modal");
      }

      var mhOk = false;
      var mMh = SL.V17MegaHub;
      if (mMh && typeof mMh.open === "function") {
        mMh.open();
        await wait(80);
        var tgl = document.getElementById("v17-mh-toggle-picker");
        if (tgl) tgl.click();
        await wait(60);
        var stg = document.getElementById("v17-mh-stage");
        if (stg && typeof mMh.openQuizOverlay === "function") mMh.openQuizOverlay(stg, { title: "P184確認" });
        await wait(60);
        var hasQov = !!document.querySelector(".v17-mh-qov [data-mhqa]");
        var clM = document.getElementById("v17-mh-close");
        mhOk = !!(stg && hasQov && clM);
        if (clM) clM.click();
        await wait(60);
        mhOk = mhOk && !document.getElementById("v17-mh-close");
      }

      var waitUntil = async function (pred, timeoutMs, stepMs) {
        var end = Date.now() + (timeoutMs || 1000);
        while (Date.now() < end) {
          if (pred()) return true;
          await wait(stepMs || 25);
        }
        return !!pred();
      };
      var pswapOk = false;
      var pswapDiag = "";
      var mPs = SL.PartySwapUX;
      if (mPs && typeof mPs.open === "function") {
        mPs.open();
        var psOpen = await waitUntil(function () {
          var m = document.getElementById("v13-pswap-modal");
          return !!(m && m.classList.contains("open") && document.getElementById("v13-pswap-close-btn") && document.getElementById("v13-pswap-body"));
        }, 1000, 25);
        var psMod = document.getElementById("v13-pswap-modal");
        var clPs = document.getElementById("v13-pswap-close-btn");
        var psClosed = false;
        if (psOpen && clPs) {
          clPs.click();
          psClosed = await waitUntil(function () {
            var m = document.getElementById("v13-pswap-modal");
            return !(m && m.classList.contains("open"));
          }, 1000, 25);
        }
        pswapOk = !!(psOpen && psClosed);
        if (!pswapOk) {
          pswapDiag = "open=" + psOpen + ",closed=" + psClosed + ",hasMod=" + !!psMod + ",hasOpenCls=" + !!(psMod && psMod.classList.contains("open")) + ",hasClose=" + !!clPs + ",hasBody=" + !!document.getElementById("v13-pswap-body");
        }
      } else {
        pswapDiag = "noApi";
      }

      var navOk = false;
      var mNav = SL.V19ExploreGrowth;
      if (mNav && typeof mNav.openNavModal === "function") {
        mNav.openNavModal();
        await wait(80);
        var navEl = document.getElementById("v19-p123-nav-modal");
        var clN = document.getElementById("v19-p123-close");
        var hasSynDom = !!(navEl && navEl.querySelector('[data-p125-auto="balanced"]') && navEl.querySelector('[data-p125-save="0"]'));
        navOk = !!(navEl && clN && hasSynDom);
        if (clN) clN.click();
        await wait(60);
        navOk = navOk && !document.getElementById("v19-p123-nav-modal");
      }

      res.parkOk = parkOk;
      res.lgOk = lgOk;
      res.mhOk = mhOk;
      res.pswapOk = pswapOk;
      res.pswapDiag = pswapDiag;
      res.navOk = navOk;
    }
  } catch (e) {
    errCount++;
    res.exc = String(e);
  }
  res.csp = cspCount;
  res.err = errCount;
  emit(res);
})();\n` +
    scriptClose;

  const bi = raw.toLowerCase().lastIndexOf(bodyClose);
  const injected = raw.slice(0, bi) + harness + "\n" + raw.slice(bi);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || "/").split("?")[0]);
    if (u === "/__p184") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(injected);
    }
    const fp = path.resolve(baseDir, u === "/" ? htmlFile : u.replace(/^\/+/, ""));
    if (!fp.startsWith(baseDir + path.sep) || !fs.existsSync(fp)) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p184_${mode}_${Date.now()}`;
  const proc = spawn(
    chromeExe,
    [
      "--headless=new",
      "--disable-crash-reporter",
      "--disable-breakpad",
      "--disable-features=Translate,OptimizationHints,MediaRouter",
      "--mute-audio",
      "--disable-background-networking",
      "--disable-sync",
      "--disable-default-apps",
      "--metrics-recording-only",
      "--disable-component-update",
      "--disable-gpu",
      "--window-size=1280,820",
      "--disable-extensions",
      "--enable-logging=stderr",
      "--v=0",
      `--user-data-dir=${winProfile}`,
      "--no-first-run",
      "--no-default-browser-check",
      `http://${wslIp}:${port}/__p184`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P184_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P184_RESULT__:".length)
          .replace(/", source:.*$/, "")
          .replace(/\\"/g, "\"");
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
  assert.equal(result.hasSL, true, `${mode}: hasSL=false exc=${result.exc || ""}`);
  assert.equal(result.p48OpsOk, true, `${mode}: p48OpsOk=${result.p48OpsOk} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.parkOk, true, `${mode}: parkOk=${result.parkOk} exc=${result.exc || ""}`);
    assert.equal(result.lgOk, true, `${mode}: lgOk=${result.lgOk} exc=${result.exc || ""}`);
    assert.equal(result.mhOk, true, `${mode}: mhOk=${result.mhOk} exc=${result.exc || ""}`);
    assert.equal(result.pswapOk, true, `${mode}: pswapOk=${result.pswapOk} diag=${result.pswapDiag || ""} exc=${result.exc || ""}`);
    assert.equal(result.navOk, true, `${mode}: navOk=${result.navOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P184_dom_migrated_p48_park_gacha_megahub_pswap_nav (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P184_home_p48_class_ops_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P184_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 184 REAL CHROME E2E: ALL PASSED");
process.exit(0);
