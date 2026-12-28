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
  "v11_packs/v12_enemy_hp_ui.js",
  "v11_packs/v14_exp_ui.js",
  "v11_packs/v18_story_battle_town_pro.js",
  "v11_packs/v18_hero_skins_bonuses.js",
  "v11_packs/v16_epilogue.js",
  "v11_packs/v18_phase46_rpg_ux_polish_pro.js",
  "v11_packs/v18_phase51_perf_audit_ops_pro.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 181, "baseline phase < 181");
assert.ok(baseline.tools.sec_ast_audit.total < 2766, "baseline total not reduced from Phase 180");
assert.ok(/^[0-9]+$/.test(String(baseline.tools.sec_ast_audit.total)), "baseline total is not numeric");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 181"), "SECURITY.md missing Phase 181");
console.log("PASS [1]: Phase 181 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  function emit(obj){ console.log("__P181_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if ("${mode}" === "rpg_web") {
      // 1. P46 ランチャー + P51 タイル注入 + P46 RPGモーダル(ブレイク道場)
      var p46Ok = false;
      var m46 = SL.V18Phase46RpgUxPro;
      if (m46 && typeof m46.openLauncherModal === "function") {
        m46.openLauncherModal();
        await wait(80);
        var hasTile = !!document.getElementById("v18-p51-go-hub");
        var goRpg = document.getElementById("v18-p46-go-rpg");
        if (goRpg) goRpg.click();
        await wait(80);
        var bTab = document.getElementById("v18-p46-rt-boss");
        if (bTab) bTab.click();
        await wait(60);
        var hit = document.getElementById("v18-p46-boss-hit");
        if (hit) hit.click();
        await wait(60);
        var cl46 = document.getElementById("v18-p46-rpg-close");
        p46Ok = hasTile && !!document.getElementById("v18-p46-boss-log") && !!cl46;
        if (cl46) cl46.click();
        await wait(60);
        p46Ok = p46Ok && !document.getElementById("v18-p46-rpg-close");
      }

      // 2. P51 保守監査モーダル + タブ切替
      var p51Ok = false;
      var m51 = SL.V18Phase51PerfAuditOpsPro;
      if (m51 && typeof m51.openOpsHubModal === "function") {
        m51.openOpsHubModal("audit");
        await wait(80);
        var tRen = document.getElementById("v18-p51b-tab-render");
        if (tRen) tRen.click();
        await wait(60);
        var hasEco = !!document.getElementById("v18-p51b-pre-eco");
        var cl51 = document.getElementById("v18-p51b-close");
        p51Ok = hasEco && !!cl51;
        if (cl51) cl51.click();
        await wait(60);
        p51Ok = p51Ok && !document.getElementById("v18-p51b-close");
      }

      // 3. スキンサロン + タブ切替
      var skinsOk = false;
      var mSk = SL.V18HeroSkins;
      var openSk = mSk && (mSk.openModal || mSk.open);
      if (typeof openSk === "function") {
        openSk("skins");
        await wait(80);
        var hasCv = !!document.querySelector("canvas[data-skin-cv]");
        var bBon = document.querySelector('[data-mtab="bonuses"]');
        if (bBon) bBon.click();
        await wait(60);
        var clSk = document.querySelector('[data-mact="close"]');
        skinsOk = hasCv && !!clSk;
        if (clSk) clSk.click();
        await wait(60);
        skinsOk = skinsOk && !document.getElementById("v18-hero-skins-modal");
      }

      // 4. エピローグ DOM API 再生＆スキップ＆クローズ
      var epiOk = false;
      var mEp = SL.V16Epilogue;
      var playEp = mEp && (mEp.play || mEp.open);
      if (typeof playEp === "function") {
        playEp({ replay: true });
        await wait(80);
        var skipBtn = document.getElementById("v16-epi-skip");
        if (skipBtn) skipBtn.click();
        await wait(80);
        var hasCredits = !!document.querySelector(".v16-epi-credits");
        var finBtn = document.getElementById("v16-epi-finish");
        epiOk = hasCredits && !!finBtn;
        if (finBtn) finBtn.click();
        await wait(60);
        epiOk = epiOk && !document.getElementById("v16-epi-finish");
      }

      res.p46Ok = p46Ok;
      res.p51Ok = p51Ok;
      res.skinsOk = skinsOk;
      res.epiOk = epiOk;
    } else {
      var m51h = SL.V18Phase51PerfAuditOpsPro;
      var homeP51Ok = false;
      if (m51h && typeof m51h.openOpsHubModal === "function") {
        m51h.openOpsHubModal("audit");
        await wait(80);
        var tRenH = document.getElementById("v18-p51b-tab-render");
        if (tRenH) tRenH.click();
        await wait(60);
        var hasEcoH = !!document.getElementById("v18-p51b-pre-eco");
        var cl51h = document.getElementById("v18-p51b-close");
        homeP51Ok = hasEcoH && !!cl51h;
        if (cl51h) cl51h.click();
        await wait(60);
        homeP51Ok = homeP51Ok && !document.getElementById("v18-p51b-close");
      }
      res.homeP51Ok = homeP51Ok;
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
    if (u === "/__p181") {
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
  const winProfile = `${winTemp}\\sl_p181_${mode}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p181`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P181_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P181_RESULT__:".length)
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
  if (mode === "rpg_web") {
    assert.equal(result.p46Ok, true, `${mode}: p46Ok=${result.p46Ok} exc=${result.exc || ""}`);
    assert.equal(result.p51Ok, true, `${mode}: p51Ok=${result.p51Ok} exc=${result.exc || ""}`);
    assert.equal(result.skinsOk, true, `${mode}: skinsOk=${result.skinsOk} exc=${result.exc || ""}`);
    assert.equal(result.epiOk, true, `${mode}: epiOk=${result.epiOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P181_dom_migrated_p46_p51_skins_epilogue (all=true)`);
  } else {
    assert.equal(result.homeP51Ok, true, `${mode}: homeP51Ok=${result.homeP51Ok} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P181_home_p51_ops_modal_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P181_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 181 REAL CHROME E2E: ALL PASSED");
process.exit(0);
