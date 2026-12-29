import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 静的検証
const auditRes = spawnSync(process.execPath, ["scripts/sec_ast_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const audit = JSON.parse(auditRes.stdout);

const zeroFiles = [
  "index.html",
  "home_study/index.html",
  "scripts/verify_phase190_dom_ec_index_html_e2e.mjs",
];
for (const zf of zeroFiles) {
  const hits = audit.findings.filter((x) => x.file === zf);
  assert.equal(hits.length, 0, `${zf} has AST findings: ${JSON.stringify(hits)}`);
}

const idxHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const v12Html = fs.readFileSync(path.join(ROOT, "star_lineage_edu_original-v12.html"), "utf8");
const hIdx = crypto.createHash("sha256").update(idxHtml).digest("hex");
const hV12 = crypto.createHash("sha256").update(v12Html).digest("hex");
assert.equal(hIdx, hV12, `2HTML SHA-256 mismatch: index=${hIdx.slice(0, 12)} vs v12=${hV12.slice(0, 12)}`);

const closeScript = "</" + "script>";
const scriptRe = new RegExp("<script(\\b[^>]*)>([\\s\\S]*?)" + closeScript, "gi");
const forbiddenTags = ["</" + "script>", "</" + "body>", "</" + "html>"];
let inlineBlockCount = 0;
let m;
while ((m = scriptRe.exec(idxHtml)) !== null) {
  const attrs = m[1] || "";
  const body = m[2] || "";
  if (/\bsrc\s*=/i.test(attrs) || /application\/x-sl-pack/i.test(attrs)) continue;
  inlineBlockCount++;
  assert.equal(/\.innerHTML\b/.test(body), false, `index.html inline #${inlineBlockCount} still references .innerHTML`);
  assert.equal(/\.outerHTML\b/.test(body), false, `index.html inline #${inlineBlockCount} still references .outerHTML`);
  assert.equal(/\.insertAdjacentHTML\b/.test(body), false, `index.html inline #${inlineBlockCount} still references .insertAdjacentHTML`);
  assert.equal(/\bDOMParser\b/.test(body), false, `index.html inline #${inlineBlockCount} still references DOMParser`);
  for (const tag of forbiddenTags) {
    assert.equal(body.toLowerCase().includes(tag), false, `index.html inline #${inlineBlockCount} contains forbidden tag ${tag}`);
  }
}
assert.ok(inlineBlockCount >= 15, `Unexpectedly few inline script blocks: ${inlineBlockCount}`);
for (const fnName of ["idxUiSetSafeHtml", "idxUiAppendSafeHtml", "idxBtlSetSafeHtml", "idxEndSetSafeHtml"]) {
  assert.ok(idxHtml.includes(`function ${fnName}(`), `index.html missing helper ${fnName}`);
}

const tcRes = spawnSync(process.execPath, ["scripts/sec_toolchain_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const tcAudit = JSON.parse(tcRes.stdout);
const selfTcHits = tcAudit.findings.filter(
  (x) => x.file === "scripts/verify_phase190_dom_ec_index_html_e2e.mjs"
);
assert.equal(selfTcHits.length, 0, `Phase 190 E2E script has toolchain findings: ${JSON.stringify(selfTcHits)}`);

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 190, `baseline phase < 190: ${baseline.phase}`);
assert.ok(baseline.tools.sec_ast_audit.total < 150, `baseline total not < 150: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 190"), "SECURITY.md missing Phase 190");
console.log(
  `PASS [1]: Phase 190 index.html/home_study AST 0化・2HTML同期(${hIdx.slice(0, 12)})・AST 150件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`
);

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
  async function waitUntil(pred, timeoutMs, stepMs){
    var end = Date.now() + (timeoutMs || 2000);
    while (Date.now() < end) {
      if (pred()) return true;
      await wait(stepMs || 25);
    }
    return !!pred();
  }
  function emit(obj){ console.log("__P190_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (document.readyState === "complete" && window.SL && window.SL.V24SecurityDefense && (("${mode}" !== "rpg_web") || (window.SL.UI && window.SL.State))) break;
    await wait(250);
  }
  await wait(500);
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if ("${mode}" === "rpg_web") {
      // ゲーム状態を確実に初期化
      if (SL.State && (!SL.State.get || !SL.State.get())) {
        if (typeof SL.State.newGame === "function") SL.State.newGame("テスト勇者");
      }
      var ui = SL.UI;
      var choiceOk = false;
      var menuOk = false;
      var tabsChecked = 0;
      var closeOk = false;

      if (ui && typeof ui.showChoices === "function") {
        var picked = false;
        ui.showChoices("テスト", "P190 DOM確認", [
          { label: "P190確認A" },
          { label: "P190確認B" }
        ], function(item, idx){
          picked = !!(item && item.label === "P190確認A" && idx === 0);
        });
        var cReady = await waitUntil(function(){
          return document.querySelectorAll("#choice-box .choice-btn").length >= 2;
        }, 1500, 25);
        var firstChoice = document.querySelector("#choice-box .choice-btn");
        if (firstChoice) firstChoice.click();
        await wait(60);
        choiceOk = !!(cReady && (picked || !ui.isChoice || !ui.isChoice()));
      }

      if (ui && typeof ui.openMenu === "function") {
        ui.openMenu();
        var mOpen = await waitUntil(function(){
          var ov = document.getElementById("menu-overlay");
          var tabs = document.querySelectorAll("#menu-tabs .menu-tab");
          var body = document.getElementById("menu-body");
          return !!(ov && ov.classList.contains("open") && tabs.length >= 4 && body && body.children.length > 0);
        }, 2000, 25);

        if (mOpen) {
          var tabBtns = Array.prototype.slice.call(document.querySelectorAll("#menu-tabs .menu-tab[data-tab]"));
          var maxTabs = Math.min(tabBtns.length, 6);
          for (var ti = 0; ti < maxTabs; ti++) {
            tabBtns[ti].click();
            var rendered = await waitUntil(function(){
              var b = document.getElementById("menu-body");
              return !!(b && b.children.length > 0);
            }, 1000, 25);
            if (rendered) tabsChecked++;
          }
          menuOk = tabsChecked >= Math.min(4, maxTabs);
        }

        var cBtn = document.getElementById("menu-close-btn");
        if (cBtn) cBtn.click();
        closeOk = await waitUntil(function(){
          var ov = document.getElementById("menu-overlay");
          return !ov || !ov.classList.contains("open");
        }, 1500, 25);
      }

      res.uiOk = !!(choiceOk && menuOk && closeOk);
      res.uiDbg = { choiceOk: choiceOk, menuOk: menuOk, tabsChecked: tabsChecked, closeOk: closeOk };
    } else {
      res.homeOk = !!(SL.V14StudyPark && SL.V24SecurityDefense);
    }
  } catch (e) {
    errCount++;
    res.exc = String(e) + (e && e.stack ? " :: " + String(e.stack).split(String.fromCharCode(10)).slice(0, 3).join(" | ") : "");
  }
  res.csp = cspCount;
  res.err = errCount;
  emit(res);
})();\n` +
    scriptClose;

  const bi = raw.toLowerCase().lastIndexOf(bodyClose);
  const injected = raw.slice(0, bi) + harness + "\n" + raw.slice(bi);
  const server = http.createServer((req, res) => {
    const u = (req.url || "/").split("?")[0];
    if (u === "/__p190") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(injected);
      return;
    }
    const resolvedBase = path.resolve(baseDir);
    const fp = path.resolve(resolvedBase, u.replace(/^\/+/, ""));
    const rel = path.relative(resolvedBase, fp);
    if (rel && !rel.startsWith("..") && !path.isAbsolute(rel) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
      res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
      res.end(fs.readFileSync(fp));
      return;
    }
    res.writeHead(404);
    res.end("not found");
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p190_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

  const proc = spawn(
    chromeExe,
    [
      "--headless=new",
      "--no-sandbox",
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
      `http://${wslIp}:${port}/__p190`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  const stderrTail = [];
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      if (line.trim()) {
        stderrTail.push(line.trim());
        if (stderrTail.length > 10) stderrTail.shift();
      }
      const idx = line.indexOf("__P190_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P190_RESULT__:".length)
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
  assert.ok(result, `${mode}: timeout | stderrTail=${stderrTail.join(" || ")}`);
  assert.equal(result.hasSL, true, `${mode}: hasSL=false exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.uiOk, true, `${mode}: uiOk=${result.uiOk} dbg=${JSON.stringify(result.uiDbg)} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P190_index_html_choices_and_menu_tabs_dom_ok (tabs=${result.uiDbg.tabsChecked})`);
  } else {
    assert.equal(result.homeOk, true, `${mode}: homeOk=${result.homeOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P190_home_boot_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P190_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 190 REAL CHROME E2E: ALL PASSED");
process.exit(0);
