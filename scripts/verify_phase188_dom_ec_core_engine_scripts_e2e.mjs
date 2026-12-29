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

const cleanTargets = [
  "v11_packs/v11_core_engine.js",
  "scripts/verify_regression_vm.mjs",
  "scripts/verify_phase116_title_recursion.mjs",
  "scripts/verify_phase132n_tts_bgm_subjects_prefs.mjs",
  "scripts/verify_phase188_dom_ec_core_engine_scripts_e2e.mjs",
];

for (const f of cleanTargets) {
  const hits = audit.findings.filter((x) => x.file === f);
  assert.equal(hits.length, 0, `${f} still has AST findings: ${JSON.stringify(hits)}`);
}

const coreSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v11_core_engine.js"), "utf8");
assert.equal(/\binnerHTML\b/.test(coreSrc), false, "v11_core_engine.js still references innerHTML");
assert.equal(/\bouterHTML\b/.test(coreSrc), false, "v11_core_engine.js still references outerHTML");
assert.equal(/\bsrcdoc\b/.test(coreSrc), false, "v11_core_engine.js still references srcdoc");
assert.equal(/\bDOMParser\b/.test(coreSrc), false, "v11_core_engine.js still references DOMParser");
const forbiddenTags = ["</" + "script>", "</" + "body>", "</" + "html>"];
for (const tag of forbiddenTags) {
  assert.equal(coreSrc.toLowerCase().includes(tag), false, `v11_core_engine.js contains forbidden tag: ${tag}`);
}

const tcRes = spawnSync(process.execPath, ["scripts/sec_toolchain_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const tcAudit = JSON.parse(tcRes.stdout);
const selfTcHits = tcAudit.findings.filter(
  (x) => x.file === "scripts/verify_phase188_dom_ec_core_engine_scripts_e2e.mjs"
);
assert.equal(selfTcHits.length, 0, `Phase 188 E2E script has toolchain findings: ${JSON.stringify(selfTcHits)}`);

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 188, `baseline phase < 188: ${baseline.phase}`);
assert.ok(baseline.tools.sec_ast_audit.total < 800, `baseline total not < 800: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 188"), "SECURITY.md missing Phase 188");
console.log(
  `PASS [1]: Phase 188 コアエンジン+検証スクリプト3本完全0化・AST 800件割れ(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`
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
  function emit(obj){ console.log("__P188_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if ("${mode}" === "rpg_web") {
      if (window.SL && window.SL.HiramekiV9 && window.SL.Battle && window.SL.V16BossGiveUp) break;
    } else {
      if (window.SL) break;
    }
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if ("${mode}" === "rpg_web") {
      if (SL.State && typeof SL.State.get === "function") {
        var st0 = SL.State.get();
        if ((!st0 || !Array.isArray(st0.party) || st0.party.length === 0) && typeof SL.State.newGame === "function") {
          SL.State.newGame("テスト勇者");
        }
      }

      // 1. 学年設定モーダル (modalOverlay: v11SetSafeHtml / v11Clear)
      var gradeOk = false;
      if (SL.HiramekiV9 && typeof SL.HiramekiV9.openGradeSetupModal === "function") {
        SL.HiramekiV9.openGradeSetupModal("change", function(){});
        var gOpen = await waitUntil(function(){
          return !!(document.getElementById("grade-modal-close") && document.querySelectorAll(".grade-preset-btn").length >= 4);
        }, 1500, 25);
        var gCloseBtn = document.getElementById("grade-modal-close");
        if (gCloseBtn) gCloseBtn.click();
        var gClosed = await waitUntil(function(){
          return !document.getElementById("grade-modal-close");
        }, 1200, 25);
        gradeOk = !!(gOpen && gClosed);
        res.gradeDbg = { gOpen: gOpen, gClosed: gClosed };
      }
      res.gradeOk = gradeOk;

      // 2. ボス戦闘開始 -> コマンド/パーティ/敵ピル描画 -> ボス撤退確認ダイアログ -> ひらめきクイズ描画
      var battleOk = false;
      var giveupOk = false;
      var hiramekiOk = false;
      if (SL.Battle && typeof SL.Battle.start === "function") {
        if (typeof SL.Battle.init === "function") SL.Battle.init();
        var rawSp = (SL.Monsters && typeof SL.Monsters.get === "function")
          ? (SL.Monsters.get("kotodama_dragon") || SL.Monsters.get("sporty_wolf"))
          : null;
        var baseSp = rawSp ? Object.assign({}, rawSp, { isBoss: true }) : null;
        if (!baseSp) throw new Error("SL.Monsters.get returned null");

        SL.Battle.start(baseSp, "field_start", function(){});
        var cmdReady = await waitUntil(function(){
          var pr = document.getElementById("battle-party-row");
          var ep = document.getElementById("enemy-info-pill");
          var cb = document.getElementById("battle-cmd-grid");
          return !!(
            SL.Battle.isCommandPhase() &&
            pr && pr.children.length > 0 &&
            ep && ep.children.length > 0 &&
            cb && cb.querySelector('[data-act="spark"]') &&
            cb.querySelector('[data-act="giveup"]')
          );
        }, 3000, 30);
        battleOk = cmdReady;

        if (cmdReady) {
          // 2a. ボス撤退確認ダイアログ
          var guBtn = document.querySelector('#battle-cmd-grid [data-act="giveup"]');
          if (guBtn) guBtn.click();
          var guOpen = await waitUntil(function(){
            return !!(document.getElementById("v16-giveup-cancel-btn") && document.getElementById("v16-giveup-ok-btn"));
          }, 1500, 25);
          var guCancel = document.getElementById("v16-giveup-cancel-btn");
          if (guCancel) guCancel.click();
          var guClosed = await waitUntil(function(){
            return !document.getElementById("v16-giveup-cancel-btn");
          }, 1200, 25);
          giveupOk = !!(guOpen && guClosed);
          res.giveupDbg = { guOpen: guOpen, guClosed: guClosed };

          // 2b. ひらめき -> 教科選択 -> 段階選択 -> クイズモーダル -> 解答フィードバック
          var spBtn = document.querySelector('#battle-cmd-grid [data-act="spark"]');
          if (spBtn) spBtn.click();
          var subjReady = await waitUntil(function(){
            var sub = document.getElementById("battle-subpanel");
            return !!(sub && sub.classList.contains("open") && sub.querySelector("[data-hsubj]"));
          }, 1500, 25);
          var firstSubj = document.querySelector("#battle-subpanel [data-hsubj]");
          if (firstSubj) firstSubj.click();
          var tierReady = await waitUntil(function(){
            return !!document.querySelector("#battle-subpanel [data-htier]");
          }, 1500, 25);
          var firstTier = document.querySelector("#battle-subpanel [data-htier]");
          if (firstTier) firstTier.click();
          var quizReady = await waitUntil(function(){
            var qm = document.getElementById("sl-battle-quiz-modal");
            return !!(qm && qm.querySelector("[data-hq]"));
          }, 2500, 25);
          var firstChoice = document.querySelector("#sl-battle-quiz-modal [data-hq]");
          if (firstChoice) firstChoice.click();
          var fbReady = await waitUntil(function(){
            var fb = document.getElementById("sl-bq-feedback");
            return !!(fb && fb.style.display !== "none" && document.getElementById("sl-bq-next"));
          }, 2000, 25);
          hiramekiOk = !!(subjReady && tierReady && quizReady && fbReady);
          res.hiramekiDbg = { subjReady: subjReady, tierReady: tierReady, quizReady: quizReady, fbReady: fbReady };
        }
      }
      res.battleOk = battleOk;
      res.giveupOk = giveupOk;
      res.hiramekiOk = hiramekiOk;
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
    if (u === "/__p188") {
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
  const winProfile = `${winTemp}\\sl_p188_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p188`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  const stderrTail = [];
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      if (line.trim()) { stderrTail.push(line.trim()); if (stderrTail.length > 10) stderrTail.shift(); }
      const idx = line.indexOf("__P188_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P188_RESULT__:".length)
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
    assert.equal(result.gradeOk, true, `${mode}: gradeOk=${result.gradeOk} dbg=${JSON.stringify(result.gradeDbg)} exc=${result.exc || ""}`);
    assert.equal(result.battleOk, true, `${mode}: battleOk=${result.battleOk} exc=${result.exc || ""}`);
    assert.equal(result.giveupOk, true, `${mode}: giveupOk=${result.giveupOk} dbg=${JSON.stringify(result.giveupDbg)} exc=${result.exc || ""}`);
    assert.equal(result.hiramekiOk, true, `${mode}: hiramekiOk=${result.hiramekiOk} dbg=${JSON.stringify(result.hiramekiDbg)} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P188_core_engine_grade_battle_giveup_hirameki_dom_ok (all=true)`);
  } else {
    console.log(`  [${mode}] PASS: P188_home_boot_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P188_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 188 REAL CHROME E2E: ALL PASSED");
process.exit(0);
