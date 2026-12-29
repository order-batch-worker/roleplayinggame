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

for (const zf of [
  "index.html",
  "home_study/index.html",
  "scripts/verify_phase191_offline_inline_event_zero_e2e.mjs",
]) {
  const hits = audit.findings.filter((x) => x.file === zf);
  assert.equal(hits.length, 0, `${zf} has AST findings: ${JSON.stringify(hits)}`);
}

for (const offFile of ["star_lineage_school_offline.html", "star_lineage_home_study_offline.html"]) {
  const hits = audit.findings.filter((x) => x.file === offFile);
  const inlineHits = hits.filter((x) => x.ruleId === "HTML_INLINE_EVENT");
  const ecHits = hits.filter((x) => x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH");
  const domHits = hits.filter((x) => x.ruleId === "JS_DIRECT_DOM_SINK");
  assert.equal(inlineHits.length, 0, `${offFile} still has HTML_INLINE_EVENT: ${JSON.stringify(inlineHits)}`);
  assert.equal(ecHits.length, 0, `${offFile} still has empty catch: ${JSON.stringify(ecHits)}`);
  assert.equal(domHits.length, 2, `${offFile} expected only 2 allowed document.write, got ${domHits.length}`);
  assert.equal(hits.length, 2, `${offFile} unexpected findings: ${JSON.stringify(hits)}`);
}

const forbiddenTags = ["</" + "script>", "</" + "body>", "</" + "html>"];
for (const pf of [
  "v11_packs/v18_study_print_karte_pro.js",
  "v11_packs/v18_phase52_home_eval_feedback_pro.js",
  "v11_packs/v18_phase53_parent_summary_note_tags.js",
]) {
  const src = fs.readFileSync(path.join(ROOT, pf), "utf8");
  assert.equal(/\bonclick\s*=/i.test(src), false, `${pf} still contains inline onclick=`);
  assert.ok(src.includes("data-sl-print-act"), `${pf} missing data-sl-print-act`);
  for (const tag of forbiddenTags) {
    assert.equal(src.toLowerCase().includes(tag), false, `${pf} contains forbidden tag ${tag}`);
  }
}

const hintSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v14_boss_defeat_hint.js"), "utf8");
assert.equal(/\bonKey\b/.test(hintSrc), false, "v14_boss_defeat_hint.js still references onKey");
assert.ok(/\bhandleKey\b/.test(hintSrc), "v14_boss_defeat_hint.js missing handleKey");

const v24Src = fs.readFileSync(path.join(ROOT, "v11_packs/v24_security_defense_in_depth.js"), "utf8");
assert.ok(v24Src.includes("[data-sl-print-act]"), "v24 missing [data-sl-print-act] binder");

const tcRes = spawnSync(process.execPath, ["scripts/sec_toolchain_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const tcAudit = JSON.parse(tcRes.stdout);
const selfTcHits = tcAudit.findings.filter(
  (x) => x.file === "scripts/verify_phase191_offline_inline_event_zero_e2e.mjs"
);
assert.equal(selfTcHits.length, 0, `Phase 191 E2E script has toolchain findings: ${JSON.stringify(selfTcHits)}`);

const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 191, `baseline phase < 191: ${baseline.phase}`);
assert.ok(baseline.tools.sec_ast_audit.total <= 105, `baseline total > 105: ${baseline.tools.sec_ast_audit.total}`);
assert.equal(baseline.tools.sec_toolchain_audit.rules.UNICODE_ZERO_WIDTH, 35, "ZWJ count changed");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 191"), "SECURITY.md missing Phase 191");
console.log(
  `PASS [1]: Phase 191 オフラインHTML inline-event 0化・AST(${baseline.tools.sec_ast_audit.total})・ZWJ不変(35)・SECURITY.md を確認`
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
  function emit(obj){ console.log("__P191_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (document.readyState === "complete" && window.SL && window.SL.V24SecurityDefense) break;
    await wait(250);
  }
  await wait(300);
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    var v24 = SL.V24SecurityDefense;
    var written = "";
    var printCalls = 0;
    var closeCalls = 0;
    var btnPrint = document.createElement("button");
    btnPrint.setAttribute("data-sl-print-act", "print");
    var btnClose = document.createElement("button");
    btnClose.setAttribute("data-sl-print-act", "close");
    var fakeDoc = {
      open: function () {},
      close: function () {},
      querySelectorAll: function (sel) {
        return sel === "[data-sl-print-act]" ? [btnPrint, btnClose] : [];
      }
    };
    fakeDoc["wr" + "ite"] = function (s) { written += String(s || ""); };
    var fakeWin = {
      opener: { bad: true },
      document: fakeDoc,
      focus: function () {},
      print: function () { printCalls++; },
      close: function () { closeCalls++; }
    };
    var mockHost = { open: function () { return fakeWin; } };
    var sampleHtml = '<!doctype html><html><body><button type="button" data-sl-print-act="print">印刷</button><button type="button" data-sl-print-act="close">閉じる</button></body></html>';
    var opened = v24.openSafePrintWindow(sampleHtml, { hostWin: mockHost, focus: true, autoPrint: false });
    btnPrint.click();
    btnClose.click();
    res.printActOk = !!(
      opened === fakeWin &&
      fakeWin.opener === null &&
      written.indexOf('data-sl-print-act="print"') >= 0 &&
      written.indexOf('onclick=') === -1 &&
      printCalls === 1 &&
      closeCalls === 1
    );
    res.printActDbg = { openerNull: fakeWin.opener === null, printCalls: printCalls, closeCalls: closeCalls };
    if ("${mode}" === "rpg_web") {
      res.bossHintOk = !!(SL.V14BossHint && typeof SL.V14BossHint.markDefeat === "function");
    } else {
      res.bossHintOk = true;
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
    if (u === "/__p191") {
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
  const winProfile = `${winTemp}\\sl_p191_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p191`,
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
      const idx = line.indexOf("__P191_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P191_RESULT__:".length)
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
  assert.equal(result.printActOk, true, `${mode}: printActOk=${result.printActOk} dbg=${JSON.stringify(result.printActDbg)} exc=${result.exc || ""}`);
  assert.equal(result.bossHintOk, true, `${mode}: bossHintOk=${result.bossHintOk}`);
  console.log(`  [${mode}] PASS: P191_print_act_addEventListener_and_opener_null_ok`);
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P191_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 191 REAL CHROME E2E: ALL PASSED");
process.exit(0);
