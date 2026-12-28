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
  "v11_packs/v18_fullscreen_battle_megahub_pro.js",
  "v11_packs/v16_event_fx.js",
  "v11_packs/v18_phase50_raid_perf_ops_pro.js",
  "v11_packs/v14_quiz_tts.js",
  "v11_packs/v15_study_quick.js",
  "v11_packs/v18_phase49_lesson_ops_lite_pro.js",
  "v11_packs/v16_study_synergy.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 182, "baseline phase < 182");
assert.ok(baseline.tools.sec_ast_audit.total < 2673, "baseline total not reduced from Phase 181");
assert.ok(/^[0-9]+$/.test(String(baseline.tools.sec_ast_audit.total)), "baseline total is not numeric");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 182"), "SECURITY.md missing Phase 182");
console.log("PASS [1]: Phase 182 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  function emit(obj){ console.log("__P182_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // 共通: TTS速度設定モーダル DOM API 検証
    var ttsOk = false;
    if (typeof SL._v15OpenSpeedSettings === "function") {
      var prevCfg = null;
      try { prevCfg = localStorage.getItem("sl_v14_tts_cfg_v4"); } catch (e) { void e; }
      SL._v15OpenSpeedSettings();
      await wait(80);
      var ch = document.getElementById("v15-spd-choices");
      var okB = document.getElementById("v15-spd-ok");
      ttsOk = !!(ch && ch.querySelectorAll("[data-v15-spd]").length >= 5 && okB);
      if (okB) okB.click();
      await wait(60);
      ttsOk = ttsOk && !document.getElementById("v15-spd-ok");
      try {
        if (prevCfg == null) localStorage.removeItem("sl_v14_tts_cfg_v4");
        else localStorage.setItem("sl_v14_tts_cfg_v4", prevCfg);
      } catch (e) { void e; }
    }
    res.ttsOk = ttsOk;

    if ("${mode}" === "rpg_web") {
      // P50 統合ハブ + タブ切替
      var p50Ok = false;
      var m50 = SL.V18Phase50RaidPerfOpsPro;
      if (m50 && typeof m50.openOpsHubModal === "function") {
        m50.openOpsHubModal("raid");
        await wait(80);
        var hasRaid = !!document.getElementById("v18-p50b-gen-rd");
        var tPerf = document.getElementById("v18-p50b-tab-perf");
        if (tPerf) tPerf.click();
        await wait(60);
        var hasEco = !!document.getElementById("v18-p50b-m-eco");
        var cl50 = document.getElementById("v18-p50b-close");
        p50Ok = hasRaid && hasEco && !!cl50;
        if (cl50) cl50.click();
        await wait(60);
        p50Ok = p50Ok && !document.getElementById("v18-p50b-close");
      }

      // P49 授業サポート・省電力モーダル
      var p49bOk = false;
      var m49b = Object.keys(SL).map(function (k) { return SL[k]; }).find(function (v) { return v && typeof v.openOpsLiteModal === "function"; });
      if (m49b) {
        m49b.openOpsLiteModal("flow");
        await wait(80);
        var tLite = document.getElementById("v18-p49b-t-lite");
        if (tLite) tLite.click();
        await wait(60);
        var hasLiteBtn = !!document.getElementById("v18-p49b-lite-btn");
        var cl49 = document.getElementById("v18-p49b-close");
        p49bOk = hasLiteBtn && !!cl49;
        if (cl49) cl49.click();
        await wait(60);
        p49bOk = p49bOk && !document.getElementById("v18-p49b-close");
      }

      // 学びの連動ボード DOM API
      var synOk = false;
      var mSyn = Object.keys(SL).map(function (k) { return SL[k]; }).find(function (v) { return v && typeof v.openBoard === "function" && typeof v.closeBoard === "function"; });
      if (mSyn) {
        mSyn.openBoard();
        await wait(80);
        var hasMsg = !!document.getElementById("v16-syn-msg");
        var clSyn = document.getElementById("v16-syn-close");
        synOk = hasMsg && !!clSyn;
        if (clSyn) clSyn.click();
        await wait(60);
        synOk = synOk && !document.getElementById("v16-syn-close");
      }

      res.p50Ok = p50Ok;
      res.p49bOk = p49bOk;
      res.synOk = synOk;
    } else {
      // 家庭学習版: P50 レイドタブ遮断 & perf フォールバック
      var homeP50Ok = false;
      var m50h = SL.V18Phase50RaidPerfOpsPro;
      if (m50h && typeof m50h.openOpsHubModal === "function") {
        m50h.openOpsHubModal("raid");
        await wait(80);
        var noRaidTab = !document.getElementById("v18-p50b-tab-raid");
        var hasPerf = !!document.getElementById("v18-p50b-m-eco");
        var cl50h = document.getElementById("v18-p50b-close");
        homeP50Ok = noRaidTab && hasPerf && !!cl50h;
        if (cl50h) cl50h.click();
        await wait(60);
        homeP50Ok = homeP50Ok && !document.getElementById("v18-p50b-close");
      }
      res.homeP50Ok = homeP50Ok;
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
    if (u === "/__p182") {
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
  const winProfile = `${winTemp}\\sl_p182_${mode}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p182`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P182_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P182_RESULT__:".length)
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
  assert.equal(result.ttsOk, true, `${mode}: ttsOk=${result.ttsOk} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.p50Ok, true, `${mode}: p50Ok=${result.p50Ok} exc=${result.exc || ""}`);
    assert.equal(result.p49bOk, true, `${mode}: p49bOk=${result.p49bOk} exc=${result.exc || ""}`);
    assert.equal(result.synOk, true, `${mode}: synOk=${result.synOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P182_dom_migrated_tts_p49_p50_synergy (all=true)`);
  } else {
    assert.equal(result.homeP50Ok, true, `${mode}: homeP50Ok=${result.homeP50Ok} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P182_home_tts_and_p50_raid_blocked_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P182_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 182 REAL CHROME E2E: ALL PASSED");
process.exit(0);
