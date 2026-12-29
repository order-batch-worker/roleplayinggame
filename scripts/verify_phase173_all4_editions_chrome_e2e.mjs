import assert from "node:assert";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KATEI_ROOT = path.resolve(os.homedir(), "kateigakusyu");

// [1] Static checks
const p57Src = fs.readFileSync(path.join(ROOT, "v11_packs/v18_phase57_srl_cycle_lesson_core_v2.js"), "utf8");
assert(!/\.(?:innerHTML|outerHTML)\b|insertAdjacentHTML\b/.test(p57Src), "v18_phase57: 直接DOMシンク構文 0件");
for (const rel of [
  "v11_packs/v18_phase57_srl_cycle_lesson_core_v2.js",
  "v11_packs/v18_island_rich_ext.js",
  "v11_packs/v18_phase58_srl_zukan_unit_synthesis.js",
  "v11_packs/v19_quiz_srs_loop_pro.js"
]) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(src), rel + ": 禁止リテラル閉じタグ 0件");
  assert(!/catch\s*(?:\([^)]*\))?\s*\{\s*\}/.test(src), rel + ": 空catch 0件");
}
const b = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
const a = b.tools.sec_ast_audit;
assert(b.phase >= 173, "baseline phase >= 173");
assert(a.rules.JS_DIRECT_DOM_SINK <= 847, "JS_DIRECT_DOM_SINK <= 847 (" + a.rules.JS_DIRECT_DOM_SINK + ")");
assert(a.rules.AI_FAIL_OPEN_EMPTY_CATCH <= 3045, "AI_FAIL_OPEN_EMPTY_CATCH <= 3045 (" + a.rules.AI_FAIL_OPEN_EMPTY_CATCH + ")");
assert(fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8").includes("Phase 173"), "SECURITY.md に Phase 173 記載あり");
console.log("PASS [1]: Phase 173 DOM API 移行・空catch0化・ベースライン引き下げ・SECURITY.md を確認");

const chromeExe = [
  process.env.CHROME_EXE,
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
].find((p) => p && fs.existsSync(p));

if (!chromeExe) {
  console.log("SKIP [phase173-all4-chrome-e2e]: Windows Chrome executable not found.");
  process.exit(0);
}

function detectWslIp() {
  if (process.env.WSL_IP) return process.env.WSL_IP;
  for (const list of Object.values(os.networkInterfaces())) {
    for (const n of list || []) {
      if (n.family === "IPv4" && !n.internal) return n.address;
    }
  }
  return "127.0.0.1";
}
function detectWinTemp() {
  if (process.env.WIN_TEMP) return process.env.WIN_TEMP;
  try {
    const out = execFileSync("cmd.exe", ["/c", "echo", "%TEMP%"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (out && !out.includes("%TEMP%")) return out;
  } catch (err) { void err; }
  return "C:\\Windows\\Temp";
}

const wslIp = detectWslIp();
const winTemp = detectWinTemp();
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};

const PRE_SPY = `<script>
(function(){
  window.__p173 = { csp: [], err: [] };
  document.addEventListener("securitypolicyviolation", function (e) {
    window.__p173.csp.push(String(e.effectiveDirective || e.violatedDirective || ""));
  }, true);
  window.addEventListener("error", function (e) {
    window.__p173.err.push(String(e.message || e.error || "err"));
  });
  window.addEventListener("unhandledrejection", function (e) {
    window.__p173.err.push(String(e.reason || "rej"));
  });
})();
</script>`;

function buildRpgHarness(suite) {
  const sid = JSON.stringify(suite.id);
  return `<script>
(async function(){
  var suiteId = ${sid};
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var checks = [];
  function rec(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: String(detail || "") }); }
  function emit(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin);
    for (var j = 0; j < b64.length; j += 900) {
      console.log("__P173_CHUNK__:" + Math.floor(j / 900) + ":" + b64.slice(j, j + 900));
    }
    console.log("__P173_DONE__:" + suiteId);
  }
  try {
    for (var w = 0; w < 60; w++) {
      if ((window.SL && window.SL.V19ExploreGrowth && window.SL.V19CompanionSynergy && window.SL.V18BattlePro) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
      await wait(250);
    }
    var SL = window.SL || {};
    rec("R1_rpg_modules_ready", !!(SL.V19ExploreGrowth && SL.V19CompanionSynergy && SL.V18BattlePro), "ready=" + !!(SL.V19ExploreGrowth && SL.V19CompanionSynergy && SL.V18BattlePro));

    var navOk = false;
    if (SL.V19ExploreGrowth && typeof SL.V19ExploreGrowth.openNavModal === "function") {
      SL.V19ExploreGrowth.openNavModal();
      await wait(200);
      var navModal = document.getElementById("v19-p123-nav-modal");
      if (navModal) {
        var compass = navModal.querySelector("[data-v19-p168-compass='1']");
        var srs = navModal.querySelector("[data-v19-p170-srs='1']");
        var counter = navModal.querySelector("[data-p125-auto='counter']");
        if (counter) { counter.click(); await wait(100); }
        var closeBtn = document.getElementById("v19-p123-close");
        if (closeBtn) closeBtn.click();
        await wait(100);
        navOk = !!(compass && srs && counter && !document.getElementById("v19-p123-nav-modal"));
      }
    }
    rec("R2_nav_compass_srs_counter_ok", navOk, "navOk=" + navOk);

    var syn = SL.V19CompanionSynergy && SL.V19CompanionSynergy.evaluatePartySynergyP171 ? SL.V19CompanionSynergy.evaluatePartySynergyP171() : null;
    var tempoOk = false;
    if (SL.V18BattlePro && SL.V18BattlePro.setBattleTempoP168 && SL.V18BattlePro.getBattleTempoP168) {
      SL.V18BattlePro.setBattleTempoP168(4);
      var sp4 = SL.V18BattlePro.getBattleTempoP168();
      SL.V18BattlePro.setBattleTempoP168(1);
      tempoOk = (sp4 === 4 && SL.V18BattlePro.getBattleTempoP168() === 1);
    }
    rec("R3_synergy_and_tempo4x", !!(syn && syn.dmgMult >= 1 && tempoOk), "mult=" + (syn && syn.dmgMult) + ", tempoOk=" + tempoOk);

    await wait(250);
    var log = window.__p173 || { csp: [], err: [] };
    rec("R4_zero_csp_and_page_errors", log.csp.length === 0 && log.err.length === 0, "csp=" + log.csp.length + ", err=" + log.err.length + (log.err[0] ? " first=" + log.err[0] : ""));
    emit({ id: suiteId, checks: checks });
  } catch (e) {
    rec("R_exception", false, String((e && e.message) || e));
    emit({ id: suiteId, checks: checks });
  }
})();
</script>`;
}

function buildHomeHarness(suite) {
  const sid = JSON.stringify(suite.id);
  return `<script>
(async function(){
  var suiteId = ${sid};
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var checks = [];
  function rec(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: String(detail || "") }); }
  function emit(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin);
    for (var j = 0; j < b64.length; j += 900) {
      console.log("__P173_CHUNK__:" + Math.floor(j / 900) + ":" + b64.slice(j, j + 900));
    }
    console.log("__P173_DONE__:" + suiteId);
  }
  try {
    for (var w = 0; w < 60; w++) {
      if ((window.SL && window.SL.V18HomeStudyStandaloneShell && window.SL.V19QuizSrsLoop && window.SL.V18Phase57SrlCycleLessonCoreV2) && (!window.SL.WebLoader || window.SL.WebLoader.isReady())) break;
      await wait(250);
    }
    var SL = window.SL || {};
    if (SL.V18HomeStudyStandaloneShell && typeof SL.V18HomeStudyStandaloneShell.openHomeHub === "function") {
      SL.V18HomeStudyStandaloneShell.openHomeHub();
      await wait(150);
    }

    var badgeUpdated = false;
    var p169Card = document.getElementById("hs-go-p169");
    if (p169Card) {
      p169Card.click();
      await wait(200);
      var m169 = document.getElementById("v19-quiz-srs-loop-modal");
      if (m169) {
        var bEl = document.getElementById("p169-session-badge");
        var beforeTxt = bEl ? bEl.textContent : "";
        var tabBtns = m169.querySelectorAll(".p169-tabs .p169-btn");
        if (tabBtns.length >= 2) {
          tabBtns[1].click();
          await wait(220);
          var choices = m169.querySelectorAll(".p169-choice");
          if (choices.length >= 2) {
            choices[0].click();
            await wait(180);
            var afterTxt = bEl ? bEl.textContent : "";
            badgeUpdated = !!bEl && beforeTxt.includes("0問") && afterTxt.includes("/1問");
          }
        }
        var cBtn = m169.querySelector(".p169-head .p169-btn");
        if (cBtn) cBtn.click();
        await wait(100);
      }
    }
    rec("H1_p169_session_badge_live_update", badgeUpdated, "badgeUpdated=" + badgeUpdated);

    var p57Ok = false;
    var p57Card = document.getElementById("hs-go-p57");
    if (p57Card) {
      p57Card.click();
      await wait(150);
      var m57 = document.getElementById("v18-p57-modal");
      var c57 = document.getElementById("p57-close-btn");
      if (m57 && c57) {
        c57.click();
        await wait(100);
        p57Ok = !document.getElementById("v18-p57-modal");
      }
    }
    rec("H2_p57_dom_api_modal_open_close", p57Ok, "p57Ok=" + p57Ok);

    await wait(250);
    var log = window.__p173 || { csp: [], err: [] };
    rec("H3_zero_csp_and_page_errors", log.csp.length === 0 && log.err.length === 0, "csp=" + log.csp.length + ", err=" + log.err.length + (log.err[0] ? " first=" + log.err[0] : ""));
    emit({ id: suiteId, checks: checks });
  } catch (e) {
    rec("H_exception", false, String((e && e.message) || e));
    emit({ id: suiteId, checks: checks });
  }
})();
</script>`;
}

function inject(raw, spy, harness) {
  let out = raw;
  const hi = out.search(/<head\b[^>]*>/i);
  if (hi !== -1) {
    const he = out.indexOf(">", hi);
    if (he !== -1) out = out.slice(0, he + 1) + "\n" + spy + out.slice(he + 1);
  }
  const bi = out.toLowerCase().lastIndexOf("</body>");
  if (bi !== -1) out = out.slice(0, bi) + harness + "\n" + out.slice(bi);
  return out;
}

async function runSuite(suite) {
  const rootDir = path.resolve(suite.rootDir);
  const entryPath = path.resolve(rootDir, suite.entryFile);
  const harness = suite.kind === "rpg" ? buildRpgHarness(suite) : buildHomeHarness(suite);
  const injected = inject(fs.readFileSync(entryPath, "utf8"), PRE_SPY, harness);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || "/").split("?")[0]);
    if (u === "/__p173_e2e") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(injected);
    }
    let fp = path.resolve(rootDir, u === "/" ? suite.entryFile : u.replace(/^\/+/, ""));
    if (fp !== rootDir && !fp.startsWith(rootDir + path.sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, "index.html");
    if (!fs.existsSync(fp)) {
      res.writeHead(u === "/favicon.ico" ? 204 : 404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p173_${suite.id}_${Date.now()}`;
  const proc = spawn(
    chromeExe,
    [
      "--headless=new", "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Translate,OptimizationHints,MediaRouter", "--mute-audio", "--disable-background-networking", "--disable-sync", "--disable-default-apps", "--metrics-recording-only", "--disable-component-update",
      "--disable-gpu",
      "--window-size=1280,820",
      "--disable-extensions",
      "--disable-popup-blocking",
      "--enable-logging=stderr",
      "--v=0",
      `--user-data-dir=${winProfile}`,
      "--no-first-run",
      "--no-default-browser-check",
      `http://${wslIp}:${port}/__p173_e2e`
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );
  const chunks = new Map();
  let done = false;
  let resolveDone;
  const pDone = new Promise((r) => { resolveDone = r; });
  let carry = "";
  proc.stderr.on("data", (buf) => {
    carry += buf.toString("utf8");
    const lines = carry.split(/\r?\n/);
    carry = lines.pop() || "";
    for (const line of lines) {
      const m = line.match(/__P173_CHUNK__:(\d+):([A-Za-z0-9+/=]+)/);
      if (m) chunks.set(Number(m[1]), m[2]);
      if (line.includes(`__P173_DONE__:${suite.id}`) && !done) {
        done = true;
        resolveDone("done");
      }
    }
  });
  const tm = setTimeout(() => { if (!done) resolveDone("timeout"); }, 120000);
  const reason = await pDone;
  clearTimeout(tm);
  try { proc.kill("SIGTERM"); } catch (err) { void err; }
  try { proc.kill("SIGKILL"); } catch (err) { void err; }
  if (proc.stderr) proc.stderr.destroy();
  if (proc.stdout) proc.stdout.destroy();
  if (typeof proc.unref === "function") proc.unref();
  await new Promise((r) => setTimeout(r, 300));
  try { execFileSync("cmd.exe", ["/c", "rmdir", "/s", "/q", winProfile], { stdio: "ignore" }); } catch (err) { void err; }
  if (typeof server.closeAllConnections === "function") server.closeAllConnections();
  server.close();
  assert.strictEqual(reason, "done", suite.label + " Chrome E2E timed out");
  const data = JSON.parse(
    Buffer.from([...chunks.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).join(""), "base64").toString("utf8")
  );
  let pass = 0;
  let fail = 0;
  console.log(`\n=== [${suite.label}] ===`);
  for (const c of data.checks) {
    console.log(`  [${suite.id}] ${c.ok ? "PASS" : "FAIL"}: ${c.name} (${c.detail})`);
    if (c.ok) pass++;
    else fail++;
  }
  return { pass, fail };
}

const suites = [
  { id: "rpg_web", kind: "rpg", label: "RPG本編 Web (~/gakusyu)", rootDir: ROOT, entryFile: "index.html" },
  { id: "rpg_offline", kind: "rpg", label: "RPG本編 Offline (~/gakusyu)", rootDir: ROOT, entryFile: "star_lineage_school_offline.html" },
  { id: "home_web", kind: "home", label: "家庭学習 Web (~/kateigakusyu)", rootDir: KATEI_ROOT, entryFile: "index.html" },
  { id: "home_offline", kind: "home", label: "家庭学習 Offline (~/kateigakusyu)", rootDir: KATEI_ROOT, entryFile: "kateigakusyu_offline.html" }
];
let tp = 0;
let tf = 0;
for (const s of suites) {
  const r = await runSuite(s);
  tp += r.pass;
  tf += r.fail;
}
console.log(`\nPHASE 173 ALL-4-EDITIONS REAL CHROME E2E: ${tp} PASSED, ${tf} FAILED`);
process.exit(tf === 0 ? 0 : 1);
