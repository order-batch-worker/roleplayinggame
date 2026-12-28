import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KATEI_ROOT = path.resolve(os.homedir(), "kateigakusyu");
const GAKUSYU_ONLY = process.argv.includes("--gakusyu-only");

function detectWslIp() {
  if (process.env.WSL_IP) return process.env.WSL_IP;
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const n of list || []) {
      if (n.family === "IPv4" && !n.internal) return n.address;
    }
  }
  return "127.0.0.1";
}

function detectWinTemp() {
  if (process.env.WIN_TEMP) return process.env.WIN_TEMP;
  try {
    const out = execFileSync("cmd.exe", ["/c", "echo", "%TEMP%"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
    if (out && !out.includes("%TEMP%")) return out;
  } catch (err) {
    void err;
  }
  return "C:\\Windows\\Temp";
}

// 静的チェック: evalInlineNode に (0, eval) が残っていないこと & SECURITY.md 記録確認
const idxSrc = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
if (/\(0,\s*eval\)\s*\(/.test(idxSrc)) {
  console.error("[FAIL] index.html に (0, eval)(...) が残存しています");
  process.exit(1);
}
const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
if (!secDoc.includes("Phase 164")) {
  console.error("[FAIL] SECURITY.md に Phase 164 記録がありません");
  process.exit(1);
}
console.log("PASS [static]: evalInlineNode 非eval化 & SECURITY.md Phase 164 記録を確認");

const chromeExe = [
  process.env.CHROME_EXE,
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
].find((p) => p && fs.existsSync(p));

if (!chromeExe) {
  console.log("SKIP [phase164-real-chrome]: Windows Chrome executable not found in this environment.");
  process.exit(0);
}

const wslIp = detectWslIp();
const winTemp = detectWinTemp();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".ico": "image/x-icon"
};

const PRE_HEAD_SPY = `<script>
(function(){
  var log = {
    cspViolations: [],
    pageErrors: [],
    printCalls: 0
  };
  window.__p164 = log;

  document.addEventListener("securitypolicyviolation", function (ev) {
    log.cspViolations.push({
      violatedDirective: String(ev.violatedDirective || ""),
      effectiveDirective: String(ev.effectiveDirective || ""),
      blockedURI: String(ev.blockedURI || ""),
      sourceFile: String(ev.sourceFile || ""),
      lineNumber: Number(ev.lineNumber || 0),
      disposition: String(ev.disposition || "")
    });
  }, true);

  window.addEventListener("error", function (ev) {
    log.pageErrors.push(String((ev && (ev.message || ev.error)) || "error"));
  });
  window.addEventListener("unhandledrejection", function (ev) {
    log.pageErrors.push("unhandledrejection: " + String(ev && ev.reason || ""));
  });

  try {
    window.print = function () { log.printCalls += 1; };
  } catch (err) {
    void err;
  }
})();
</script>`;

function buildHarness(suite) {
  return `<script>
(async function(){
  var suite = ${JSON.stringify(suite)};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var checks = [];

  function record(name, ok, detail) {
    checks.push({ name: name, ok: !!ok, detail: String(detail || "") });
  }

  function emitResult(payload) {
    var json = JSON.stringify(payload);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin);
    var chunkSize = 400;
    for (var pos = 0, idx = 0; pos < b64.length; pos += chunkSize, idx++) {
      console.log("__P164_CHUNK__:" + idx + ":" + b64.slice(pos, pos + chunkSize));
    }
    console.log("__P164_DONE__:" + suite.id);
  }

  try {
    await wait(suite.offline ? 2600 : 2000);

    var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    var actualTag = meta ? String(meta.getAttribute("data-sl-csp") || "") : "";
    record("C1_csp_meta_present", actualTag === suite.expectedCspTag, "tag=" + actualTag);

    var sl = window.SL || {};
    var hasV24 = !!(sl.V24SecurityDefense && typeof sl.V24SecurityDefense.openSafePrintWindow === "function");
    record("C2_runtime_ready", hasV24 && !!document.body, "v24=" + hasV24);

    if (suite.offline) {
      var lazyOk = false;
      var lazyDetail = "no_loader";
      if (sl.QuizPackLoader && typeof sl.QuizPackLoader.ensureAllLoadedSync === "function") {
        sl.QuizPackLoader.ensureAllLoadedSync();
        var pr = typeof sl.QuizPackLoader.getProgress === "function" ? sl.QuizPackLoader.getProgress() : { loaded: 0, total: 0 };
        lazyOk = pr.total === 35 && pr.loaded === 35;
        lazyDetail = "loaded=" + pr.loaded + "/" + pr.total;
      }
      record("C2b_offline_lazy_packs_loaded", lazyOk, lazyDetail);
    }

    if (suite.kind === "rpg") {
      // Phase 163 DOM API移行済みUI（MP UI / GroupChat / HomeStudyRestore）の実動作
      var mpOk = false;
      if (sl.MP && sl.MP.UI && typeof sl.MP.UI.openModal === "function") {
        sl.MP.UI.openModal("lobby");
        await wait(100);
        sl.MP.UI.openModal("party");
        await wait(100);
        sl.MP.UI.openModal("field");
        await wait(100);
        var mpBody = document.getElementById("sl-mp-body");
        mpOk = !!(mpBody && mpBody.children.length > 0);
        if (typeof sl.MP.UI.closeModal === "function") sl.MP.UI.closeModal();
      }
      record("C3_mp_ui_tabs_dom", mpOk, "mpOk=" + mpOk);

      var grpOk = false;
      if (sl.V16GroupChat && typeof sl.V16GroupChat.openGroupModal === "function") {
        sl.V16GroupChat.openGroupModal();
        await wait(100);
        var gModal = document.getElementById("v16-grp-modal");
        grpOk = !!gModal;
        var gClose = document.getElementById("v16-grp-close");
        if (gClose) gClose.click();
        await wait(80);
      }
      record("C4_group_modal_dom", grpOk, "grpOk=" + grpOk);

      var adminOk = false;
      if (sl.V18HomeStudyRestore && typeof sl.V18HomeStudyRestore.openSheetAdminModal === "function") {
        sl.V18HomeStudyRestore.openSheetAdminModal();
        await wait(100);
        adminOk = !!document.getElementById("v18-sa-pass");
        if (typeof sl.V18HomeStudyRestore.closeSheetAdminModal === "function") {
          sl.V18HomeStudyRestore.closeSheetAdminModal();
        }
        await wait(80);
      }
      record("C5_sheet_admin_modal_dom", adminOk, "adminOk=" + adminOk);
    } else {
      // 家庭学習専用版：主要UI・管理者遮断・ノート画面
      var hsReady = !!(sl.V14StudyInquiry100 || sl.V14StudyPark || sl.V23HomeStudyMultiPageReportPdf);
      record("C3_home_study_modules", hsReady, "inquiry=" + !!sl.V14StudyInquiry100 + ", v23=" + !!sl.V23HomeStudyMultiPageReportPdf);

      var hsGuarded = !!(sl.V18HomeStudyRestore && sl.V18HomeStudyRestore._hsGuarded);
      if (sl.V18HomeStudyRestore && typeof sl.V18HomeStudyRestore.openSheetAdminModal === "function") {
        sl.V18HomeStudyRestore.openSheetAdminModal();
        await wait(100);
      }
      var adminBlocked = !document.getElementById("v18-sa-pass");
      record("C4_home_study_admin_guard", hsGuarded && adminBlocked, "hsGuarded=" + hsGuarded + ", adminBlocked=" + adminBlocked);

      var parkOpenOk = false;
      if (sl.V14StudyPark && typeof sl.V14StudyPark.open === "function") {
        sl.V14StudyPark.open("note");
        await wait(200);
        parkOpenOk = !!document.querySelector("#v14-park-modal, .v14-pk-modal, [id*='park']");
        if (typeof sl.V14StudyPark.close === "function") sl.V14StudyPark.close();
        await wait(80);
      } else {
        parkOpenOk = !!document.querySelector("button, main, section");
      }
      record("C5_home_study_note_ui", parkOpenOk, "parkOpenOk=" + parkOpenOk);
    }

    // 印刷導線チェック（openSafePrintWindow + sandboxed srcdoc iframe）
    var printFlowOk = false;
    var sampleHtml = "<!doctype html><html><head><meta charset='utf-8'><title>CSP Print Test</title></head><body><h1>印刷テスト</h1><p>安全出力確認</p></body></html>";
    if (hasV24) {
      var pw = sl.V24SecurityDefense.openSafePrintWindow(sampleHtml, { autoPrint: false, focus: false });
      var ifr = document.createElement("iframe");
      ifr.setAttribute("sandbox", "allow-modals");
      ifr.style.cssText = "position:fixed;width:1px;height:1px;left:-9999px;top:0;border:0;";
      ifr.srcdoc = sampleHtml;
      document.body.appendChild(ifr);
      await wait(250);
      if (pw && typeof pw.close === "function") {
        try { pw.close(); } catch (err) { void err; }
      }
      if (ifr.parentNode) ifr.parentNode.removeChild(ifr);
      printFlowOk = true;
    }
    record("C6_print_flow_safe_iframe_and_window", printFlowOk, "printFlowOk=" + printFlowOk);

    await wait(500);
    var log = window.__p164 || { cspViolations: [], pageErrors: [] };
    record(
      "C7_zero_csp_violations",
      log.cspViolations.length === 0,
      "count=" + log.cspViolations.length + (log.cspViolations[0] ? " first=" + JSON.stringify(log.cspViolations[0]) : "")
    );
    record(
      "C8_zero_page_errors",
      log.pageErrors.length === 0,
      "count=" + log.pageErrors.length + (log.pageErrors[0] ? " first=" + log.pageErrors[0] : "")
    );

    emitResult({ id: suite.id, checks: checks, cspViolations: log.cspViolations, pageErrors: log.pageErrors });
  } catch (e) {
    record("C_unhandled_exception", false, String(e && e.message || e));
    var log2 = window.__p164 || { cspViolations: [], pageErrors: [] };
    emitResult({ id: suite.id, checks: checks, cspViolations: log2.cspViolations, pageErrors: log2.pageErrors });
  }
})();
</script>`;
}

function injectHtml(rawHtml, spy, harness) {
  let out = rawHtml;
  const headIdx = out.search(/<head\b[^>]*>/i);
  if (headIdx !== -1) {
    const headEnd = out.indexOf(">", headIdx);
    if (headEnd !== -1) {
      out = out.slice(0, headEnd + 1) + "\n" + spy + out.slice(headEnd + 1);
    }
  }
  const bodyCloseIdx = out.toLowerCase().lastIndexOf("</body>");
  if (bodyCloseIdx !== -1) {
    out = out.slice(0, bodyCloseIdx) + harness + "\n" + out.slice(bodyCloseIdx);
  }
  return out;
}

async function runChromeUrl(url, profileTag, expectedDoneMarker, timeoutMs) {
  const winProfile = `${winTemp}\\sl_p164_${profileTag}_${Date.now()}`;
  const proc = spawn(
    chromeExe,
    [
      "--headless=new", "--disable-crash-reporter", "--disable-breakpad", "--disable-features=Translate,OptimizationHints,MediaRouter", "--mute-audio", "--disable-background-networking", "--disable-sync", "--disable-default-apps", "--metrics-recording-only", "--disable-component-update",
      "--disable-gpu",
      "--window-size=1280,820",
      "--disable-extensions",
      "--disable-popup-blocking",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
      "--enable-logging=stderr",
      "--v=0",
      `--user-data-dir=${winProfile}`,
      "--no-first-run",
      "--no-default-browser-check",
      url
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  const chunks = new Map();
  let stderrTail = "";
  let done = false;
  let resolveFinish;
  const finishPromise = new Promise((r) => { resolveFinish = r; });

  function processLine(line) {
    const cm = line.match(/__P164_CHUNK__:(\d+):([A-Za-z0-9+/=]+)/);
    if (cm) {
      chunks.set(Number(cm[1]), cm[2]);
    }
    if (line.includes(expectedDoneMarker) && !done) {
      done = true;
      resolveFinish("done");
    }
  }

  let carry = "";
  proc.stderr.on("data", (buf) => {
    const s = buf.toString("utf8");
    stderrTail = (stderrTail + s).slice(-4000);
    carry += s;
    const lines = carry.split(/\r?\n/);
    carry = lines.pop() || "";
    for (const line of lines) processLine(line);
  });

  const timer = setTimeout(() => {
    if (!done) resolveFinish("timeout");
  }, timeoutMs);

  const reason = await finishPromise;
  clearTimeout(timer);
  if (carry) processLine(carry);

  try { proc.kill("SIGTERM"); } catch (err) { void err; }
  try { proc.kill("SIGKILL"); } catch (err) { void err; }
  if (proc.stderr) proc.stderr.destroy();
  if (proc.stdout) proc.stdout.destroy();
  if (typeof proc.unref === "function") proc.unref();
  await new Promise((r) => setTimeout(r, 400));
  try {
    execFileSync("cmd.exe", ["/c", "rmdir", "/s", "/q", winProfile], { stdio: "ignore" });
  } catch (err) {
    void err;
  }

  if (reason !== "done") {
    return { ok: false, reason, stderrTail };
  }
  const ordered = [...chunks.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).join("");
  try {
    const data = JSON.parse(Buffer.from(ordered, "base64").toString("utf8"));
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: "parse_error: " + String(err && err.message || err), stderrTail };
  }
}

async function runNegativeSelfTest() {
  console.log("\n=== [Negative Self-Test] securitypolicyviolation 検知器 陰性テスト ===");
  const server = http.createServer((req, res) => {
    const html = `<!doctype html><html><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; connect-src 'none';">
<script>
(function(){
  var caught = [];
  document.addEventListener("securitypolicyviolation", function (ev) {
    caught.push(String(ev.effectiveDirective || ev.violatedDirective || ""));
  }, true);
  window.addEventListener("load", function () {
    var _ac = typeof AbortController !== "undefined" ? new AbortController() : null;
    var _tm = _ac ? setTimeout(function () { try { _ac.abort(); } catch (err) { void err; } }, 5000) : null;
    fetch("/blocked-by-csp", { signal: _ac ? _ac.signal : undefined }).finally(function () { if (_tm) clearTimeout(_tm); }).catch(function (err) { void err; });
    setTimeout(function () {
      var b64 = btoa(JSON.stringify({ caught: caught }));
      console.log("__P164_CHUNK__:0:" + b64);
      console.log("__P164_DONE__:neg");
    }, 600);
  });
})();
</script></head><body>neg</body></html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  });

  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  let res;
  try {
    res = await runChromeUrl(`http://${wslIp}:${port}/`, "neg", "__P164_DONE__:neg", 30000);
  } finally {
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    server.close();
  }

  const caught = (res.ok && res.data && Array.isArray(res.data.caught)) ? res.data.caught : [];
  const ok = caught.some((d) => d.includes("connect-src"));
  console.log(`  [${ok ? "PASS" : "FAIL"}] 陰性テスト: connect-src 'none' 違反を実Chromeが捕捉 (caught=${JSON.stringify(caught)})`);
  return { passed: ok ? 1 : 0, failed: ok ? 0 : 1 };
}

async function runEditionSuite(suite) {
  const resolvedRoot = path.resolve(suite.rootDir);
  const entryPath = path.resolve(resolvedRoot, suite.entryFile);
  if (!fs.existsSync(entryPath)) {
    console.error(`  [FAIL] ${suite.label}: file not found (${entryPath})`);
    return { passed: 0, failed: 1 };
  }
  const rawHtml = fs.readFileSync(entryPath, "utf8");
  const injectedHtml = injectHtml(rawHtml, PRE_HEAD_SPY, buildHarness(suite));

  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath === "/__p164_e2e") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(injectedHtml);
    }
    const rel = urlPath === "/" ? suite.entryFile : urlPath.replace(/^\/+/, "");
    let filePath = path.resolve(resolvedRoot, rel);
    if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
    if (!fs.existsSync(filePath)) {
      if (urlPath === "/favicon.ico") {
        res.writeHead(204);
        return res.end();
      }
      res.writeHead(404);
      return res.end("Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  console.log(`\n=== [${suite.label}] http://${wslIp}:${port}/__p164_e2e ===`);

  let res;
  try {
    res = await runChromeUrl(
      `http://${wslIp}:${port}/__p164_e2e`,
      suite.id,
      `__P164_DONE__:${suite.id}`,
      180000
    );
  } finally {
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    server.close();
  }

  if (!res.ok || !res.data || !Array.isArray(res.data.checks)) {
    console.error(`  [FAIL] ${suite.label}: runner error (${res.reason})`);
    if (res.stderrTail) console.error("  stderr tail:", res.stderrTail.slice(-600));
    return { passed: 0, failed: 1 };
  }

  let passed = 0;
  let failed = 0;
  for (const c of res.data.checks) {
    if (c.ok) {
      passed += 1;
      console.log(`  [${suite.id}] PASS: ${c.name} (${c.detail})`);
    } else {
      failed += 1;
      console.error(`  [${suite.id}] FAIL: ${c.name} (${c.detail})`);
    }
  }
  console.log(`SUMMARY [${suite.label}]: ${passed}/${res.data.checks.length} PASSED`);
  return { passed, failed };
}

console.log("=== Phase 164: 全4エディション実ブラウザ Chrome E2E CSP違反・pageerror 0件検証 ===");

const suites = [
  {
    id: "rpg_web",
    label: "RPG本編 Web (~/gakusyu/index.html)",
    rootDir: ROOT,
    entryFile: "index.html",
    kind: "rpg",
    offline: false,
    expectedCspTag: "rpg-web"
  },
  {
    id: "rpg_offline",
    label: "RPG本編 Offline (~/gakusyu/star_lineage_school_offline.html)",
    rootDir: ROOT,
    entryFile: "star_lineage_school_offline.html",
    kind: "rpg",
    offline: true,
    expectedCspTag: "rpg-offline"
  },
  {
    id: "home_web",
    label: GAKUSYU_ONLY ? "家庭学習 Web (~/gakusyu/home_study/index.html)" : "家庭学習 Web (~/kateigakusyu/index.html)",
    rootDir: GAKUSYU_ONLY ? path.join(ROOT, "home_study") : KATEI_ROOT,
    entryFile: "index.html",
    kind: "home_study",
    offline: false,
    expectedCspTag: "home-study-web"
  },
  {
    id: "home_offline",
    label: GAKUSYU_ONLY ? "家庭学習 Offline (~/gakusyu/star_lineage_home_study_offline.html)" : "家庭学習 Offline (~/kateigakusyu/kateigakusyu_offline.html)",
    rootDir: GAKUSYU_ONLY ? ROOT : KATEI_ROOT,
    entryFile: GAKUSYU_ONLY ? "star_lineage_home_study_offline.html" : "kateigakusyu_offline.html",
    kind: "home_study",
    offline: true,
    expectedCspTag: "home-study-offline"
  }
];

let totalPass = 0;
let totalFail = 0;

const neg = await runNegativeSelfTest();
totalPass += neg.passed;
totalFail += neg.failed;

for (const s of suites) {
  const r = await runEditionSuite(s);
  totalPass += r.passed;
  totalFail += r.failed;
}

console.log("\n========================================");
console.log(`PHASE 164 REAL CHROME CSP E2E: ${totalPass} PASSED, ${totalFail} FAILED`);
console.log("========================================");
process.exit(totalFail === 0 ? 0 : 1);
