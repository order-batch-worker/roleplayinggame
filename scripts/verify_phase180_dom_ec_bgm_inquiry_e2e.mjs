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
  "v11_packs/v12_bgm_engine.js",
  "v11_packs/v12_mp_transport.js",
  "v11_packs/v14_quiz_bgm.js",
  "v11_packs/v14_study_inquiry100.js",
  "v11_packs/v18_phase48_lesson_reflection_pro.js",
  "v11_packs/v18_phase49_inquiry_relay_pro.js",
  "v11_packs/v18_phase55_demo_archive_classhub.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 180, "baseline phase < 180");
assert.ok(baseline.tools.sec_ast_audit.total < 3242, "baseline total not reduced from Phase 179");
assert.ok(/^[0-9]+$/.test(String(baseline.tools.sec_ast_audit.total)), "baseline total is not numeric");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 180"), "SECURITY.md missing Phase 180");
console.log("PASS [1]: Phase 180 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  function emit(obj){ console.log("__P180_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if ("${mode}" === "rpg_web") {
      // P48 modal
      var m48 = SL.V18Phase48LessonReflectPro;
      var fn48 = m48 && (m48.openLessonReflectModal || m48.openModal);
      var p48Ok = false;
      if (typeof fn48 === "function") {
        fn48("route");
        await wait(80);
        var c48 = document.getElementById("v18-p48a-close");
        p48Ok = !!c48;
        if (c48) c48.click();
        await wait(60);
        p48Ok = p48Ok && !document.getElementById("v18-p48a-close");
      }

      // P49 modal + SVG DOM + tab switch
      var m49 = SL.V18Phase49InquiryRelayPro;
      var fn49 = m49 && (m49.openInquiryRelayModal || m49.openModal);
      var p49Ok = false;
      if (typeof fn49 === "function") {
        fn49("inquiry");
        await wait(80);
        var hasSvg = !!document.querySelector("#v18-p49a-tab-inq") && !!document.querySelector("svg[aria-label='6観点ルーブリック達成レーダー']");
        var tRel = document.getElementById("v18-p49a-tab-rel");
        if (tRel) tRel.click();
        await wait(60);
        var tRaid = document.getElementById("v18-p49a-tab-raid");
        if (tRaid) tRaid.click();
        await wait(60);
        var c49 = document.getElementById("v18-p49a-close");
        p49Ok = hasSvg && !!c49;
        if (c49) c49.click();
        await wait(60);
        p49Ok = p49Ok && !document.getElementById("v18-p49a-close");
      }

      // P55 modal + 3 tabs
      var m55 = SL.V18Phase55DemoArchiveClassHub;
      var fn55 = m55 && (m55.openModal || m55.renderModal);
      var p55Ok = false;
      if (typeof fn55 === "function") {
        fn55("annual");
        await wait(80);
        var hasShare = !!document.getElementById("p55-share55-out");
        var tDemo = document.getElementById("p55-tab-demo");
        if (tDemo) tDemo.click();
        await wait(60);
        var hasDemoBtn = !!document.getElementById("p55-btn-demo-start");
        var tHub = document.getElementById("p55-tab-classhub");
        if (tHub) tHub.click();
        await wait(60);
        var hasTeacherUi = !!(document.getElementById("p55-teacher-pin") || document.getElementById("p55-batch-in"));
        var c55 = document.getElementById("p55-close-btn");
        p55Ok = hasShare && hasDemoBtn && hasTeacherUi && !!c55;
        if (c55) c55.click();
        await wait(60);
        p55Ok = p55Ok && !document.getElementById("p55-close-btn");
      }

      res.p48Ok = p48Ok;
      res.p49Ok = p49Ok;
      res.p55Ok = p55Ok;
    } else {
      var m55h = SL.V18Phase55DemoArchiveClassHub;
      var fn55h = m55h && (m55h.openModal || m55h.renderModal);
      var homeP55Ok = false;
      if (typeof fn55h === "function") {
        fn55h("classhub");
        await wait(80);
        var noTeacherTab = !document.getElementById("p55-tab-classhub");
        var fallbackAnnual = !!document.getElementById("p55-share55-out");
        var c55h = document.getElementById("p55-close-btn");
        homeP55Ok = noTeacherTab && fallbackAnnual && !!c55h;
        if (c55h) c55h.click();
        await wait(60);
        homeP55Ok = homeP55Ok && !document.getElementById("p55-close-btn");
      }
      res.homeP55Ok = homeP55Ok;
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
    if (u === "/__p180") {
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
  const winProfile = `${winTemp}\\sl_p180_${mode}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p180`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P180_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P180_RESULT__:".length)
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
    assert.equal(result.p48Ok, true, `${mode}: p48Ok=${result.p48Ok} exc=${result.exc || ""}`);
    assert.equal(result.p49Ok, true, `${mode}: p49Ok=${result.p49Ok} exc=${result.exc || ""}`);
    assert.equal(result.p55Ok, true, `${mode}: p55Ok=${result.p55Ok} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P180_dom_migrated_modals_p48_p49_p55 (svg+tabs+close=true)`);
  } else {
    assert.equal(result.homeP55Ok, true, `${mode}: homeP55Ok=${result.homeP55Ok} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P180_home_p55_teacher_tab_blocked_and_annual_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P180_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 180 REAL CHROME E2E: ALL PASSED");
process.exit(0);
