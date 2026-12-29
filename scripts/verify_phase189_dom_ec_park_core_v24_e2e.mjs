import assert from "node:assert/strict";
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

const selfHits = audit.findings.filter(
  (x) => x.file === "scripts/verify_phase189_dom_ec_park_core_v24_e2e.mjs"
);
assert.equal(selfHits.length, 0, `Phase 189 E2E script has AST findings: ${JSON.stringify(selfHits)}`);

const v14Hits = audit.findings.filter((x) => x.file === "v11_packs/v14_park_core.js");
assert.equal(v14Hits.length, 1, `v14_park_core.js expected only 1 allowed document.write, got: ${JSON.stringify(v14Hits)}`);
assert.equal(v14Hits[0].ruleId, "JS_DIRECT_DOM_SINK", "v14 remaining finding must be allowed JS_DIRECT_DOM_SINK");

const v24Hits = audit.findings.filter((x) => x.file === "v11_packs/v24_security_defense_in_depth.js");
assert.equal(v24Hits.length, 1, `v24_security_defense_in_depth.js expected only 1 allowed document.write, got: ${JSON.stringify(v24Hits)}`);
assert.equal(v24Hits[0].ruleId, "JS_DIRECT_DOM_SINK", "v24 remaining finding must be allowed JS_DIRECT_DOM_SINK");

const v14Src = fs.readFileSync(path.join(ROOT, "v11_packs/v14_park_core.js"), "utf8");
assert.equal(/\.innerHTML\b/.test(v14Src), false, "v14_park_core.js still references .innerHTML");
assert.equal(/\.outerHTML\b/.test(v14Src), false, "v14_park_core.js still references .outerHTML");
assert.equal(/\bidoc\.write\b/.test(v14Src), false, "v14_park_core.js still references idoc.write");
assert.equal(/\bd\.write\b/.test(v14Src), false, "v14_park_core.js still references d.write");
assert.equal(/\bDOMParser\b/.test(v14Src), false, "v14_park_core.js still references DOMParser");
assert.ok(v14Src.includes('iframe.setAttribute("sandbox", "allow-same-origin allow-modals")'), "v14 missing Phase 154 print iframe sandbox");

const v24Src = fs.readFileSync(path.join(ROOT, "v11_packs/v24_security_defense_in_depth.js"), "utf8");
assert.equal(/\bw\.write\s*\(/.test(v24Src), false, "v24 still uses writable.getWriter().write()");
assert.ok(v24Src.includes(".stream().pipeThrough(ds)"), "v24 missing Blob.stream().pipeThrough(ds)");

const forbiddenTags = ["</" + "script>", "</" + "body>", "</" + "html>"];
for (const [label, src] of [["v14_park_core.js", v14Src], ["v24_security_defense_in_depth.js", v24Src]]) {
  for (const tag of forbiddenTags) {
    assert.equal(src.toLowerCase().includes(tag), false, `${label} contains forbidden literal tag: ${tag}`);
  }
}

const tcRes = spawnSync(process.execPath, ["scripts/sec_toolchain_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const tcAudit = JSON.parse(tcRes.stdout);
const selfTcHits = tcAudit.findings.filter(
  (x) => x.file === "scripts/verify_phase189_dom_ec_park_core_v24_e2e.mjs"
);
assert.equal(selfTcHits.length, 0, `Phase 189 E2E script has toolchain findings: ${JSON.stringify(selfTcHits)}`);

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 189, `baseline phase < 189: ${baseline.phase}`);
assert.ok(baseline.tools.sec_ast_audit.total < 500, `baseline total not < 500: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 189"), "SECURITY.md missing Phase 189");
console.log(
  `PASS [1]: Phase 189 v14_park_core + v24 一般DOM/空catch 0化・AST 500件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`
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
  function emit(obj){ console.log("__P189_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V14StudyPark && window.SL.V24SecurityDefense) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // 1. V24SecurityDefense ランタイム確認（全エディション）
    var v24 = SL.V24SecurityDefense;
    var v24Ok = !!(v24 && typeof v24.openSafePrintWindow === "function");
    if (v24 && typeof v24.safeInflateBytes === "function") {
      var badInf = await v24.safeInflateBytes(new Uint8Array([1, 2, 3]), "deflate", 1024, 500);
      v24Ok = v24Ok && (badInf === null || badInf instanceof Uint8Array);
    }
    res.v24Ok = v24Ok;

    // 2. V14StudyPark.open("note") の DOM ビルダー描画確認（全エディション）
    var park = SL.V14StudyPark;
    var noteOk = false;
    var tabsOk = true;
    if (park && typeof park.open === "function") {
      park.open("note");
      var noteMounted = await waitUntil(function(){
        var m = document.getElementById("v14-study-park-modal");
        return !!(m && m.classList.contains("open") && m.querySelector("#v14-n-subj") && m.querySelector("#v14-n-submit"));
      }, 2000, 25);
      var subjEl = document.querySelector("#v14-study-park-modal #v14-n-subj");
      var optCount = subjEl ? subjEl.querySelectorAll("option").length : 0;
      noteOk = !!(noteMounted && optCount >= 10);
      res.noteDbg = { noteMounted: noteMounted, optCount: optCount };

      if ("${mode}" === "rpg_web" && noteOk) {
        // 3. RPG Web では park / prizes / ach / sheet タブの DOM 描画も検証
        park.open("park");
        var parkTabOk = await waitUntil(function(){
          return !!document.querySelector("#v14-study-park-modal #v14-pk-game-stage");
        }, 1500, 25);

        park.open("prizes");
        var prizesTabOk = await waitUntil(function(){
          var b = document.querySelector("#v14-study-park-modal .v14-pk-body");
          return !!(b && b.children.length > 0 && b.textContent.indexOf("交換") >= 0);
        }, 1500, 25);

        park.open("ach");
        var achTabOk = await waitUntil(function(){
          var b = document.querySelector("#v14-study-park-modal .v14-pk-body");
          return !!(b && b.children.length > 0);
        }, 1500, 25);

        park.open("sheet");
        var sheetTabOk = await waitUntil(function(){
          return !!(document.querySelector("#v14-study-park-modal #v14-sh-url") && document.querySelector("#v14-study-park-modal #v14-sh-save"));
        }, 1500, 25);

        tabsOk = !!(parkTabOk && prizesTabOk && achTabOk && sheetTabOk);
        res.tabsDbg = { parkTabOk: parkTabOk, prizesTabOk: prizesTabOk, achTabOk: achTabOk, sheetTabOk: sheetTabOk };
      }

      if (typeof park.close === "function") park.close();
      await waitUntil(function(){
        var m = document.getElementById("v14-study-park-modal");
        return !m || !m.classList.contains("open");
      }, 1000, 25);
    }
    res.noteOk = noteOk;
    res.tabsOk = tabsOk;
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
    if (u === "/__p189") {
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
  const winProfile = `${winTemp}\\sl_p189_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p189`,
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
      const idx = line.indexOf("__P189_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P189_RESULT__:".length)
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
  assert.equal(result.v24Ok, true, `${mode}: v24Ok=${result.v24Ok} exc=${result.exc || ""}`);
  assert.equal(result.noteOk, true, `${mode}: noteOk=${result.noteOk} dbg=${JSON.stringify(result.noteDbg)} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.tabsOk, true, `${mode}: tabsOk=${result.tabsOk} dbg=${JSON.stringify(result.tabsDbg)} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P189_v14_park_core_tabs_and_v24_dom_ok (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P189_home_v14_note_and_v24_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P189_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 189 REAL CHROME E2E: ALL PASSED");
process.exit(0);
