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
  "v11_packs/v18_island_slowlife_pro.js",
  "v11_packs/v16_park_games_c.js",
  "v11_packs/v19_poison_chain_fx.js",
  "v11_packs/v19_home_study_pdf_multipage_growth.js",
  "v11_packs/v19_retro100_ext_bgm_trophy.js",
  "v11_packs/v18_phase45_mission_srl_ud_pro.js",
  "v11_packs/v17_park_100_engine.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  const dp = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DOMPARSER_HTML").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
  assert.equal(dp, 0, `${f} has JS_DOMPARSER_HTML=${dp}`);
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  assert.equal(/\binnerHTML\b/.test(src), false, `${f} still references innerHTML`);
  assert.equal(/\bsrcdoc\b/.test(src), false, `${f} still references srcdoc`);
}

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 186, "baseline phase < 186");
assert.ok(baseline.tools.sec_ast_audit.total < 1500, `baseline total not < 1500: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 186"), "SECURITY.md missing Phase 186");
console.log(`PASS [1]: Phase 186 7パック DOMシンク/空catch 0化・AST 1,500件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`);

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
  function emit(obj){ console.log("__P186_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if ((window.SL && window.SL.V18Phase45Pro && window.SL.V19HomeStudyPdfMultiGrowth) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // 1. P45 UD設定モーダル＋SRLパネル DOM 構築確認（全エディション）
    var p45Ok = false;
    var m45 = SL.V18Phase45Pro;
    if (m45 && typeof m45.openUdModal === "function") {
      m45.openUdModal();
      var udOpen = await waitUntil(function(){
        return !!(document.getElementById("v18-p45-ud-font") && document.getElementById("v18-p45-ud-save") && document.getElementById("v18-p45-ud-close"));
      }, 1200, 25);
      var clUd = document.getElementById("v18-p45-ud-close");
      if (clUd) clUd.click();
      var udClosed = await waitUntil(function(){ return !document.getElementById("v18-p45-ud-close"); }, 1000, 25);

      var tmpPf = null;
      if (!document.getElementById("v18-p39-portfolio-root")) {
        tmpPf = document.createElement("div");
        tmpPf.id = "v18-p39-portfolio-root";
        tmpPf.style.display = "none";
        document.body.appendChild(tmpPf);
      }
      var srlRendered = !!(typeof m45.renderStudentSrlPanel === "function" && m45.renderStudentSrlPanel());
      var hasSrlNodes = !!(document.getElementById("v18-p45-srl-tts") && document.getElementById("v18-p45-goal-save") && document.getElementById("v18-p45-refl-save"));
      if (tmpPf && tmpPf.parentNode) tmpPf.parentNode.removeChild(tmpPf);
      p45Ok = !!(udOpen && udClosed && srlRendered && hasSrlNodes);
      res.p45Dbg = { udOpen: udOpen, udClosed: udClosed, srlRendered: srlRendered, hasSrlNodes: hasSrlNodes };
    }
    res.p45Ok = p45Ok;

    // 2. 複数ページPDF・教科別変容レポートモーダル DOM 構築確認（全エディション）
    var pdfGrowthOk = false;
    var mPdf = SL.V19HomeStudyPdfMultiGrowth;
    if (mPdf && typeof mPdf.openSubjectGrowthModal === "function") {
      mPdf.openSubjectGrowthModal();
      var gmOpen = await waitUntil(function(){
        return !!(document.getElementById("v19-p127-gm-sheet") && document.getElementById("v19-p127-gm-close"));
      }, 1200, 25);
      var clGm = document.getElementById("v19-p127-gm-close");
      if (clGm) clGm.click();
      var gmClosed = await waitUntil(function(){ return !document.getElementById("v19-p127-gm-close"); }, 1000, 25);
      pdfGrowthOk = !!(gmOpen && gmClosed);
      res.pdfGrowthDbg = { gmOpen: gmOpen, gmClosed: gmClosed };
    }
    res.pdfGrowthOk = pdfGrowthOk;

    if ("${mode}" === "rpg_web") {
      // 3. 島スローライフ（島内放送 → 島スマホ遷移＆タブ切替 → 閉じる）
      var slowOk = false;
      var mSl = SL.V18IslandSlowlife;
      if (mSl && typeof mSl.openBroadcastModal === "function") {
        mSl.openBroadcastModal();
        var bcOpen = await waitUntil(function(){
          return !!(document.getElementById("v18-sl-broadcast-ov") && document.getElementById("v18-sl-bc-phone"));
        }, 1200, 25);
        var bPh = document.getElementById("v18-sl-bc-phone");
        if (bPh) bPh.click();
        var phOpen = await waitUntil(function(){
          return !!(document.getElementById("v18-sl-phone-ov") && document.querySelector('[data-sl-pt="treasure"]'));
        }, 1200, 25);
        var trTab = document.querySelector('[data-sl-pt="treasure"]');
        if (trTab) trTab.click();
        var trOk = await waitUntil(function(){ return !!document.querySelector('#v18-sl-phone-ov [data-sl-tr]'); }, 1000, 25);
        var hwTab = document.querySelector('[data-sl-pt="howto"]');
        if (hwTab) hwTab.click();
        await wait(50);
        var clPh = document.getElementById("v18-sl-ph-close");
        if (clPh) clPh.click();
        var phClosed = await waitUntil(function(){ return !document.getElementById("v18-sl-phone-ov"); }, 1000, 25);
        slowOk = !!(bcOpen && phOpen && trOk && phClosed);
        res.slowDbg = { bcOpen: bcOpen, phOpen: phOpen, trOk: trOk, phClosed: phClosed };
      }
      res.slowOk = slowOk;

      // 4. 毒チェインFX（カットインDOM生成確認）
      var poisonOk = false;
      var mPc = SL.V19PoisonChain;
      if (mPc && typeof mPc.showCutin === "function") {
        mPc.showCutin("P186カットイン", "DOM移行OK", "fever");
        var cutOk = await waitUntil(function(){
          var t = document.querySelector(".v19-cutin-title");
          var s = document.querySelector(".v19-cutin-sub");
          return !!(t && t.textContent === "P186カットイン" && s && s.textContent === "DOM移行OK");
        }, 1000, 25);
        poisonOk = cutOk;
      }
      res.poisonOk = poisonOk;

      // 5. レトロ100拡張バー（4タブDOM描画確認）
      var retroOk = false;
      var mR100 = SL.V19Retro100;
      if (mR100 && typeof mR100.open === "function") {
        mR100.open();
        var barOk = await waitUntil(function(){ return !!document.querySelector(".v19-ext-bar"); }, 1500, 25);
        var tabHits = 0;
        var tabKeys = ["trophy", "daily", "arcade", "sound"];
        for (var ti = 0; ti < tabKeys.length; ti++) {
          var tb = document.querySelector('.v19-ext-bar [data-extp="' + tabKeys[ti] + '"]');
          if (tb) {
            tb.click();
            var pOk = await waitUntil(function(){ return !!document.querySelector(".v19-ext-panel"); }, 1000, 25);
            if (pOk) tabHits++;
          }
        }
        if (typeof mR100.close === "function") mR100.close();
        await wait(60);
        retroOk = !!(barOk && tabHits === 4);
        res.retroDbg = { barOk: barOk, tabHits: tabHits };
      }
      res.retroOk = retroOk;

      // 6. パークミニゲームC（v16）& パーク100エンジン（v17）DOM/SVG 描画確認
      var parkC100Ok = false;
      var pk = SL.V14StudyPark;
      if (pk && typeof pk.getRegisteredGames === "function" && typeof pk.open === "function") {
        var gs = pk.getRegisteredGames();
        var regOk = ["sudoku4", "clock", "fraction", "constellation", "arc_kanji_dojo", "arc_grand_boss"].every(function(k){ return gs.indexOf(k) >= 0; });
        pk.open("park");
        var pkOpen = await waitUntil(function(){
          return !!(document.getElementById("v14-study-park-modal") && document.getElementById("v14-pk-game-stage"));
        }, 1200, 25);
        async function pickParkGame(gid) {
          var ready = await waitUntil(function(){
            return !!document.querySelector('#v14-study-park-modal [data-gid="' + gid + '"]');
          }, 1200, 25);
          if (!ready) return false;
          var btn = document.querySelector('#v14-study-park-modal [data-gid="' + gid + '"]');
          if (btn) btn.click();
          return true;
        }
        var clkOk = pkOpen && (await pickParkGame("clock")) && (await waitUntil(function(){
          return !!(document.querySelector("#v14-pk-game-stage svg circle") && document.querySelector("#v14-pk-game-stage [data-clk-i]"));
        }, 1200, 25));
        var fracOk = pkOpen && (await pickParkGame("fraction")) && (await waitUntil(function(){
          var gt = document.querySelector('#v14-pk-game-stage [data-fr-op=">"]');
          var lt = document.querySelector('#v14-pk-game-stage [data-fr-op="<"]');
          return !!(gt && gt.textContent === ">" && lt && lt.textContent === "<");
        }, 1200, 25));
        var v17SvgOk = pkOpen && (await pickParkGame("arc_kanji_dojo")) && (await waitUntil(function(){
          return !!(document.querySelector("#v14-pk-game-stage svg") && document.querySelector("#v14-pk-game-stage [data-ksa]") && document.querySelector("#v14-pk-game-stage [data-v17-reset]"));
        }, 1200, 25));
        var v17MilOk = pkOpen && (await pickParkGame("arc_grand_boss")) && (await waitUntil(function(){
          return !!(document.querySelector("#v14-pk-game-stage [data-mil]") && document.querySelector('#v14-pk-game-stage [data-lf="aud"]'));
        }, 1200, 25));
        if (typeof pk.close === "function") pk.close();
        await wait(60);
        parkC100Ok = !!(regOk && pkOpen && clkOk && fracOk && v17SvgOk && v17MilOk);
        res.parkDbg = { regOk: regOk, pkOpen: pkOpen, clkOk: clkOk, fracOk: fracOk, v17SvgOk: v17SvgOk, v17MilOk: v17MilOk };
      }
      res.parkC100Ok = parkC100Ok;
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
    if (u === "/__p186") {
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
  const winProfile = `${winTemp}\\sl_p186_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p186`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P186_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P186_RESULT__:".length)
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
  assert.equal(result.p45Ok, true, `${mode}: p45Ok=${result.p45Ok} dbg=${JSON.stringify(result.p45Dbg)} exc=${result.exc || ""}`);
  assert.equal(result.pdfGrowthOk, true, `${mode}: pdfGrowthOk=${result.pdfGrowthOk} dbg=${JSON.stringify(result.pdfGrowthDbg)} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.slowOk, true, `${mode}: slowOk=${result.slowOk} dbg=${JSON.stringify(result.slowDbg)} exc=${result.exc || ""}`);
    assert.equal(result.poisonOk, true, `${mode}: poisonOk=${result.poisonOk} exc=${result.exc || ""}`);
    assert.equal(result.retroOk, true, `${mode}: retroOk=${result.retroOk} dbg=${JSON.stringify(result.retroDbg)} exc=${result.exc || ""}`);
    assert.equal(result.parkC100Ok, true, `${mode}: parkC100Ok=${result.parkC100Ok} dbg=${JSON.stringify(result.parkDbg)} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P186_dom_migrated_p45_pdf_slowlife_poison_retro_parkC100 (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P186_home_p45_pdf_growth_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P186_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 186 REAL CHROME E2E: ALL PASSED");
process.exit(0);
