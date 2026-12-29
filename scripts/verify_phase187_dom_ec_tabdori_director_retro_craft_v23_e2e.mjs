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

const cleanPacks = [
  "v11_packs/v14_tabdori_quiz.js",
  "v11_packs/v12_adaptive_director.js",
  "v11_packs/v19_retro_minigames100.js",
  "v11_packs/v17_craft_verse.js",
  "v11_packs/v23_home_study_multipage_report_pdf.js",
];
const cleanScripts = [
  "build_home_study_app.js",
  "build_school_offline.js",
  "scripts/audit_release_preflight.mjs",
  "scripts/build_kateigakusyu_standalone.mjs",
  "scripts/verify_phase119_tts_e2e.mjs",
  "scripts/verify_phase126_rpg_e2e.mjs",
];

for (const f of [...cleanPacks, ...cleanScripts]) {
  const hits = audit.findings.filter((x) => x.file === f);
  assert.equal(hits.length, 0, `${f} still has AST findings: ${JSON.stringify(hits)}`);
}
for (const f of cleanPacks) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  assert.equal(/\binnerHTML\b/.test(src), false, `${f} still references innerHTML`);
  assert.equal(/\bouterHTML\b/.test(src), false, `${f} still references outerHTML`);
  assert.equal(/\bsrcdoc\b/.test(src), false, `${f} still references srcdoc`);
  assert.equal(/\bidoc\.write\b/.test(src), false, `${f} still references idoc.write`);
}

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 187, `baseline phase < 187: ${baseline.phase}`);
assert.ok(baseline.tools.sec_ast_audit.total < 1000, `baseline total not < 1000: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 187"), "SECURITY.md missing Phase 187");
console.log(
  `PASS [1]: Phase 187 5パック+6スクリプト完全0化・AST 1,000件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`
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
    var end = Date.now() + (timeoutMs || 1500);
    while (Date.now() < end) {
      if (pred()) return true;
      await wait(stepMs || 25);
    }
    return !!pred();
  }
  function emit(obj){ console.log("__P187_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if ((window.SL && window.SL.V14Tabdori && window.SL.V23HomeStudyMultiPageReportPdf) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // 1. v14_tabdori_quiz DOM 構築確認（全エディション）
    var tabdoriOk = false;
    var td = SL.V14Tabdori;
    if (td && typeof td.mount === "function") {
      var tdHost = document.createElement("div");
      tdHost.id = "v14-p187-td-host";
      tdHost.style.cssText = "position:fixed;left:-9999px;top:0;width:360px;";
      document.body.appendChild(tdHost);
      var prevMode = typeof td.getMode === "function" ? td.getMode() : null;
      if (typeof td.setMode === "function") td.setMode("choice4");
      var qObj = {
        q: "2 + 3 の答えは？",
        question: "2 + 3 の答えは？",
        choices: ["5", "4", "6", "7"],
        a: 0,
        ans: 0,
        answer: 0
      };
      td.mount({ container: tdHost, quiz: qObj, forceMode: "choice4", onPick: function(){} });
      var c4Ok = await waitUntil(function(){
        return !!(tdHost.querySelector("[data-v14-tabdori]") && tdHost.querySelectorAll(".v14-td-c4btn").length === 4);
      }, 1200, 25);
      tdHost.textContent = "";
      td.mount({ container: tdHost, quiz: qObj, forceMode: "ox", onPick: function(){} });
      var oxOk = await waitUntil(function(){
        return !!(tdHost.querySelector(".v14-td-oxbtn.is-o") && tdHost.querySelector(".v14-td-oxbtn.is-x"));
      }, 1200, 25);
      if (prevMode && typeof td.setMode === "function") td.setMode(prevMode);
      if (tdHost.parentNode) tdHost.parentNode.removeChild(tdHost);
      tabdoriOk = !!(c4Ok && oxOk);
      res.tabdoriDbg = { c4Ok: c4Ok, oxOk: oxOk };
    }
    res.tabdoriOk = tabdoriOk;

    // 2. v23 パスワード確認モーダル＋アーカイブギャラリーモーダル DOM 構築確認（全エディション）
    var v23Ok = false;
    var v23 = SL.V23HomeStudyMultiPageReportPdf;
    if (v23 && typeof v23.requestDeletePassword === "function" && typeof v23.openArchiveGalleryModal === "function") {
      v23.requestDeletePassword("P187動作確認", function(){}, function(){});
      var pwOpen = await waitUntil(function(){
        return !!(document.getElementById("v23-p132d-pw-modal") && document.getElementById("v23-p132d-pw-input") && document.getElementById("v23-p132d-pw-cancel"));
      }, 1200, 25);
      var pwCancel = document.getElementById("v23-p132d-pw-cancel");
      if (pwCancel) pwCancel.click();
      var pwClosed = await waitUntil(function(){ return !document.getElementById("v23-p132d-pw-modal"); }, 1000, 25);

      v23.openArchiveGalleryModal();
      var arcOpen = await waitUntil(function(){
        return !!(document.getElementById("v23-arc-close-top") && document.getElementById("v23-arc-subj-filter") && document.getElementById("v23-arc-toggle"));
      }, 1500, 25);
      var arcClose = document.getElementById("v23-arc-close-top");
      if (arcClose) arcClose.click();
      var arcClosed = await waitUntil(function(){ return !document.getElementById("v23-arc-close-top"); }, 1000, 25);

      v23Ok = !!(pwOpen && pwClosed && arcOpen && arcClosed);
      res.v23Dbg = { pwOpen: pwOpen, pwClosed: pwClosed, arcOpen: arcOpen, arcClosed: arcClosed };
    }
    res.v23Ok = v23Ok;

    if ("${mode}" === "rpg_web") {
      // 3. v12_adaptive_director ハブモーダル＋タブ切替 DOM 構築確認
      var v12Ok = false;
      var v12 = SL.V12;
      if (v12 && typeof v12.openHub === "function") {
        v12.openHub("overview");
        var hubOpen = await waitUntil(function(){
          return !!(document.getElementById("v12-modal-overlay") && document.getElementById("v12-hub-close") && document.querySelector('[data-htab="tv"]'));
        }, 1200, 25);
        var tvBtn = document.querySelector('[data-htab="tv"]');
        if (tvBtn) tvBtn.click();
        var tvOk = await waitUntil(function(){ return !!document.getElementById("v12-tv-mil"); }, 1000, 25);
        var l100Btn = document.querySelector('[data-htab="list100"]');
        if (l100Btn) l100Btn.click();
        var l100Ok = await waitUntil(function(){ return !!document.querySelector("[data-try100]"); }, 1000, 25);
        var hubClose = document.getElementById("v12-hub-close");
        if (hubClose) hubClose.click();
        var hubClosed = await waitUntil(function(){ return !document.getElementById("v12-modal-overlay"); }, 1000, 25);
        v12Ok = !!(hubOpen && tvOk && l100Ok && hubClosed);
        res.v12Dbg = { hubOpen: hubOpen, tvOk: tvOk, l100Ok: l100Ok, hubClosed: hubClosed };
      }
      res.v12Ok = v12Ok;

      // 4. v19_retro_minigames100 一覧→ステージ起動→閉じる DOM/Canvas 構築確認
      var retroOk = false;
      var r100 = SL.V19Retro100;
      if (r100 && typeof r100.open === "function") {
        r100.open();
        var rOpen = await waitUntil(function(){
          return !!(document.getElementById("v19-r-modal-body") && document.getElementById("v19-r-search") && document.querySelector("[data-rstg]"));
        }, 1500, 25);
        var stgBtn = document.querySelector("[data-rstg]");
        if (stgBtn) stgBtn.click();
        var rPlay = await waitUntil(function(){
          return !!(document.getElementById("v19-r-play-host") && (document.getElementById("v19-r-cv") || document.getElementById("v19-l-board")));
        }, 1500, 25);
        var rClose = document.getElementById("v19-r-close");
        if (rClose) rClose.click();
        var rClosed = await waitUntil(function(){ return !document.getElementById("v19-r-close"); }, 1000, 25);
        retroOk = !!(rOpen && rPlay && rClosed);
        res.retroDbg = { rOpen: rOpen, rPlay: rPlay, rClosed: rClosed };
      }
      res.retroOk = retroOk;

      // 5. v17_craft_verse 5モード DOM/Canvas 構築確認
      var craftOk = false;
      var hub = SL.V17MegaHub;
      if (hub && typeof hub.open === "function") {
        hub.open("craft_verse");
        var cvReady = await waitUntil(function(){ return !!document.getElementById("v17-cv-body"); }, 1000, 25);
        if (!cvReady) {
          var cand = Array.from(document.querySelectorAll("button")).find(function(b){
            return (b.textContent || "").indexOf("クラフト・バース") >= 0;
          });
          if (cand) cand.click();
          cvReady = await waitUntil(function(){ return !!document.getElementById("v17-cv-body"); }, 1500, 25);
        }
        var lobbyOk = cvReady && (await waitUntil(function(){ return !!document.getElementById("v17-cv-nick"); }, 1000, 25));
        var obBtn = document.querySelector('[data-cvm="obby"]');
        if (obBtn) obBtn.click();
        var obbyOk = await waitUntil(function(){ return !!document.getElementById("v17-cv-canvas"); }, 1200, 25);
        var rcBtn = document.querySelector('[data-cvm="race"]');
        if (rcBtn) rcBtn.click();
        var raceOk = await waitUntil(function(){ return !!document.getElementById("v17-rc-tracks"); }, 1200, 25);
        var tyBtn = document.querySelector('[data-cvm="tycoon"]');
        if (tyBtn) tyBtn.click();
        var tycoonOk = await waitUntil(function(){ return !!document.getElementById("v17-ty-serve"); }, 1200, 25);
        var edBtn = document.querySelector('[data-cvm="editor"]');
        if (edBtn) edBtn.click();
        var editorOk = await waitUntil(function(){ return !!document.getElementById("v17-ed-title"); }, 1200, 25);
        if (typeof hub.close === "function") hub.close();
        await wait(60);
        craftOk = !!(cvReady && lobbyOk && obbyOk && raceOk && tycoonOk && editorOk);
        res.craftDbg = { cvReady: cvReady, lobbyOk: lobbyOk, obbyOk: obbyOk, raceOk: raceOk, tycoonOk: tycoonOk, editorOk: editorOk };
      }
      res.craftOk = craftOk;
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
    const u = (req.url || "/").split("?")[0];
    if (u === "/__p187") {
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
  const winProfile = `${winTemp}\\sl_p187_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p187`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P187_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P187_RESULT__:".length)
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
  assert.equal(result.tabdoriOk, true, `${mode}: tabdoriOk=${result.tabdoriOk} dbg=${JSON.stringify(result.tabdoriDbg)} exc=${result.exc || ""}`);
  assert.equal(result.v23Ok, true, `${mode}: v23Ok=${result.v23Ok} dbg=${JSON.stringify(result.v23Dbg)} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.v12Ok, true, `${mode}: v12Ok=${result.v12Ok} dbg=${JSON.stringify(result.v12Dbg)} exc=${result.exc || ""}`);
    assert.equal(result.retroOk, true, `${mode}: retroOk=${result.retroOk} dbg=${JSON.stringify(result.retroDbg)} exc=${result.exc || ""}`);
    assert.equal(result.craftOk, true, `${mode}: craftOk=${result.craftOk} dbg=${JSON.stringify(result.craftDbg)} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P187_dom_migrated_tabdori_v23_v12_retro_craft (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P187_home_tabdori_v23_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P187_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 187 REAL CHROME E2E: ALL PASSED");
process.exit(0);
