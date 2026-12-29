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
  "v11_packs/v16_animal_island.js",
  "v11_packs/v18_phase52_home_eval_feedback_pro.js",
  "v11_packs/v18_study_portfolio_teacher_pro.js",
  "v11_packs/v18_phase43_sync_analytics_perf_pro.js",
  "v11_packs/v18_study_print_karte_pro.js",
  "v11_packs/v18_phase44_portfolio_class_perf_pro.js",
  "v11_packs/v12_party_save_zoom.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  assert.equal(/\binnerHTML\b/.test(src), false, `${f} still references innerHTML`);
}

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 185, "baseline phase < 185");
assert.ok(baseline.tools.sec_ast_audit.total < 1700, `baseline total not < 1700: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 185"), "SECURITY.md missing Phase 185");
console.log(`PASS [1]: Phase 185 7パック DOMシンク/空catch 0化・AST 1,700件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`);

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
  function emit(obj){ console.log("__P185_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if ((window.SL && window.SL.V18Phase52HomeEvalFeedbackPro && window.SL.V18StudyPortfolioTeacherPro && window.SL.V18Phase44Pro) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // 1. P52 モーダル（作戦→評価実行→カードDOM→ルーブリック→閉じる）
    var p52Ok = false;
    var m52 = SL.V18Phase52HomeEvalFeedbackPro;
    if (m52 && typeof m52.openModal === "function") {
      m52.openModal("strategy");
      await wait(70);
      var ov52 = document.getElementById("v18-p52-home-eval-modal");
      var hasTeacherTab = !!(ov52 && ov52.querySelector('[data-p52-tab="teacher"]'));
      var teacherGuardOk = SL._HOME_STUDY_ONLY ? !hasTeacherTab : hasTeacherTab;
      var memoIn = document.getElementById("v18-p52-memo");
      if (memoIn) memoIn.value = "図と式を比べて符号ミスの原因を整理した。";
      var runBtn = document.getElementById("v18-p52-run-eval");
      if (runBtn) runBtn.click();
      await wait(70);
      var hasCard = !!document.querySelector("#v18-p52-home-eval-modal .v18-p52-result-card");
      var rubBtn = document.querySelector('#v18-p52-home-eval-modal [data-p52-tab="rubric"]');
      if (rubBtn) rubBtn.click();
      await wait(60);
      var hasTbl = !!document.querySelector("#v18-p52-home-eval-modal .v18-p52-tbl");
      var cl52 = document.getElementById("v18-p52-close");
      if (cl52) cl52.click();
      await wait(60);
      p52Ok = teacherGuardOk && hasCard && hasTbl && !document.getElementById("v18-p52-home-eval-modal");
    }
    res.p52Ok = p52Ok; res.p52Dbg = { teacherGuardOk: !!teacherGuardOk, hasCard: !!hasCard, hasTbl: !!hasTbl };

    // 2. Portfolio + PrintKarte + P43 + P44 (DOM & SVG & 印刷オーバーレイXSS除去)
    var pfSuiteOk = false;
    var p39 = SL.V18StudyPortfolioTeacherPro;
    var p40 = SL.V18StudyPrintKartePro;
    var p43 = SL.V18Phase43Pro;
    var p44 = SL.V18Phase44Pro;
    if (p39 && p40 && p43 && p44) {
      try {
        var seed = [
          { id: "p185_1", ts: Date.now() - 86400000, date: "2026/12/27", subject: "数学", unit: "多角形の内角の和", attainmentLevel: "L2", level: "L2", rank: 68, score: 68, points: 68, s1: 17, s2: 17, s3: 17, s4: 17, content: "三角形に分けて考えた。", inquirySeed: "外角の和はどうなる？" },
          { id: "p185_2", ts: Date.now(), date: "2026/12/28", subject: "数学", unit: "多角形の内角の和", attainmentLevel: "L4", level: "L4", rank: 92, score: 92, points: 92, s1: 23, s2: 23, s3: 23, s4: 23, growthBonus: 8, content: "n角形の式を帰納と演繹の両面から確かめた。", inquirySeed: "星形多角形にも広げられる？" }
        ];
        localStorage.setItem("sl_v18_study_portfolio_v1", JSON.stringify(seed));
      } catch (e) { void e; }

      var openedPf = false;
      if (SL.V14StudyPark && typeof SL.V14StudyPark.open === "function") {
        SL.V14StudyPark.open("note");
        await wait(120);
        if (typeof p39.openPortfolioTab === "function") openedPf = !!p39.openPortfolioTab();
        await wait(160);
      }
      p40.syncNow(true);
      p43.syncNow(true);
      p44.syncNow();
      await wait(100);

      var pfRoot = document.getElementById("v18-p39-portfolio-root");
      var pfSvg = pfRoot ? !!pfRoot.querySelector("svg") : false;
      var p40Bar = !!document.getElementById("v18-p40-pf-print-bar");
      var p44Stu = document.getElementById("v18-p44-student-journey-panel");
      var p44Svg = p44Stu ? !!p44Stu.querySelector("svg") : false;

      // P44 印刷オーバーレイの安全DOM構築＆script除去検証
      window.__p185Xss = 0;
      p44.openPrintPreview("P185安全確認", "<div><h3>テスト見出し</h3><svg viewBox='0 0 20 20'><rect width='10' height='10'/></svg><script>window.__p185Xss=1</" + "script></div>", "p185.html");
      await wait(60);
      var ov44 = document.getElementById("v18-p44-print-overlay");
      var ovSafe = !!(ov44 && ov44.querySelector("h3") && ov44.querySelector("svg") && !ov44.querySelector("script") && window.__p185Xss === 0);
      p44.closePrintOverlay();
      await wait(50);

      // P44 省電力モーダル開閉
      p44.openPerfModal();
      await wait(60);
      var perfOpen = !!document.getElementById("v18-p44-perf-modal");
      p44.closePerfModal();
      await wait(50);

      if (SL.V14StudyPark && typeof SL.V14StudyPark.close === "function") SL.V14StudyPark.close();
      await wait(60);
      var diag43 = p43.getPerfDiagnosticsReport();
      pfSuiteOk = openedPf && pfSvg && p40Bar && p44Svg && ovSafe && perfOpen && !document.getElementById("v18-p44-perf-modal") && !!(diag43 && diag43.storage);
    }
    res.pfSuiteOk = pfSuiteOk; res.pfDbg = { openedPf: !!openedPf, pfSvg: !!pfSvg, p40Bar: !!p40Bar, p44Svg: !!p44Svg, ovSafe: !!ovSafe, perfOpen: !!perfOpen };

    if ("${mode}" === "rpg_web") {
      // 3. ほしぞらアイランド 7タブ＆マルシェSVG
      var islOk = false;
      var mIsl = SL.V16Island;
      if (mIsl && typeof mIsl.open === "function") {
        mIsl.open();
        await wait(100);
        var rnBtn = document.getElementById("v16-ex-rename");
        var renameClean = !!(rnBtn && rnBtn.textContent.indexOf("getIslandHeroName") < 0 && rnBtn.textContent.indexOf("名前変更") >= 0);
        var hasCanvas = !!document.getElementById("v16-ex-canvas");
        var tabIds = ["home", "marche", "museum", "craft", "res", "life", "out"];
        var marcheSvgOk = false;
        for (var ti = 0; ti < tabIds.length; ti++) {
          var tb = document.querySelector('#v16-island-modal [data-itab="' + tabIds[ti] + '"]');
          if (tb) tb.click();
          await wait(50);
          if (tabIds[ti] === "marche") marcheSvgOk = !!document.querySelector("#v16-island-modal svg");
        }
        var clI = document.getElementById("v16-ex-close");
        if (clI) clI.click();
        await wait(60);
        islOk = renameClean && hasCanvas && marcheSvgOk && !document.getElementById("v16-island-modal");
      }
      res.islOk = islOk;

      // 4. 馬車・クイックセーブ・ほしとびモーダル
      var zoomOk = false;
      var qUi = SL.QuickUI;
      if (qUi && typeof qUi.openSave === "function") {
        var titleOv = document.getElementById("title-overlay");
        var wasTitleHidden = titleOv ? titleOv.classList.contains("hidden") : true;
        if (titleOv) titleOv.classList.add("hidden");
        var prevInTitle = SL.Engine && SL.Engine.isInTitle;
        if (SL.Engine) SL.Engine.isInTitle = function () { return false; };
        try {
          qUi.openSave();
          await wait(60);
          var qsMod = document.getElementById("sl-quicksave-modal");
          var qsOk = !!(qsMod && document.getElementById("sl-qs-yes") && document.getElementById("sl-qs-x"));
          var qsX = document.getElementById("sl-qs-x");
          if (qsX) qsX.click();
          await wait(50);

          qUi.openWagon();
          await wait(60);
          var wgMod = document.getElementById("sl-wagon-modal");
          var wgOk = !!(wgMod && document.getElementById("sl-wg-x") && document.getElementById("sl-wg-close"));
          var wgX = document.getElementById("sl-wg-x");
          if (wgX) wgX.click();
          await wait(50);

          qUi.openHoshitobi();
          await wait(60);
          var zmMod = document.getElementById("sl-zoom-modal");
          var zmOk = !!(zmMod && document.getElementById("sl-zm-x") && document.getElementById("sl-zm-cancel"));
          var zmX = document.getElementById("sl-zm-x");
          if (zmX) zmX.click();
          await wait(50);

          zoomOk = qsOk && wgOk && zmOk && !document.getElementById("sl-zoom-modal");
        } finally {
          if (SL.Engine && prevInTitle) SL.Engine.isInTitle = prevInTitle;
          if (titleOv && !wasTitleHidden) titleOv.classList.remove("hidden");
        }
      }
      res.zoomOk = zoomOk;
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
    if (u === "/__p185") {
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
  const winProfile = `${winTemp}\\sl_p185_${mode}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p185`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P185_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P185_RESULT__:".length)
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
  assert.equal(result.p52Ok, true, `${mode}: p52Ok=${result.p52Ok} dbg=${JSON.stringify(result.p52Dbg)} exc=${result.exc || ""}`);
  assert.equal(result.pfSuiteOk, true, `${mode}: pfSuiteOk=${result.pfSuiteOk} dbg=${JSON.stringify(result.pfDbg)} exc=${result.exc || ""}`);
  if (mode === "rpg_web") {
    assert.equal(result.islOk, true, `${mode}: islOk=${result.islOk} exc=${result.exc || ""}`);
    assert.equal(result.zoomOk, true, `${mode}: zoomOk=${result.zoomOk} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P185_dom_migrated_p52_portfolio_print_p43_p44_island_zoom (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P185_home_p52_portfolio_print_p43_p44_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P185_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 185 REAL CHROME E2E: ALL PASSED");
process.exit(0);
