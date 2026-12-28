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
  "v11_packs/v18_multi_enemy_battle.js",
  "v11_packs/v18_phase46_school_collab_family_pro.js",
  "v11_packs/v18_megahub_rich_ext.js",
  "v11_packs/v18_onboarding_ux.js",
  "v11_packs/v12_stage_hint.js",
  "v11_packs/v18_study_result_ui_pro.js",
  "v11_packs/v12_party_ui.js",
];
for (const f of cleanTargets) {
  const dom = audit.findings.filter((x) => x.file === f && x.ruleId === "JS_DIRECT_DOM_SINK").length;
  const ec = audit.findings.filter((x) => x.file === f && x.ruleId === "AI_FAIL_OPEN_EMPTY_CATCH").length;
  assert.equal(dom, 0, `${f} has JS_DIRECT_DOM_SINK=${dom}`);
  assert.equal(ec, 0, `${f} has AI_FAIL_OPEN_EMPTY_CATCH=${ec}`);
}
const baseline = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
assert.ok(baseline.phase >= 183, "baseline phase < 183");
assert.ok(baseline.tools.sec_ast_audit.total < 2189, "baseline total not reduced from Phase 182");
assert.ok(/^[0-9]+$/.test(String(baseline.tools.sec_ast_audit.total)), "baseline total is not numeric");
const secMd = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert.ok(secMd.includes("Phase 183"), "SECURITY.md missing Phase 183");
console.log("PASS [1]: Phase 183 7パック DOMシンク/空catch 0化・ベースライン引き下げ・SECURITY.md を確認");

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
  function emit(obj){ console.log("__P183_RESULT__:" + JSON.stringify(obj)); }
  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V19QuizSrsLoop) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if ("${mode}" === "rpg_web") {
      // 1. オンボーディングガイド 3タブ + クローズ
      var onbOk = false;
      var mOnb = SL.V18OnboardingUX;
      if (mOnb && typeof mOnb.openGuide === "function") {
        mOnb.openGuide("start");
        await wait(80);
        var hasGradeBtn = !!document.getElementById("v18-onb-grade");
        var tHow = document.querySelector('[data-v18tab="howto"]');
        if (tHow) tHow.click();
        await wait(60);
        var tSch = document.querySelector('[data-v18tab="school"]');
        if (tSch) tSch.click();
        await wait(60);
        var clOnb = document.getElementById("v18-onb-close");
        onbOk = hasGradeBtn && !!clOnb;
        if (clOnb) clOnb.click();
        await wait(60);
        onbOk = onbOk && !document.getElementById("v18-onb-close");
      }

      // 2. 冒険のヒントモーダル段階展開 + クローズ
      var hintOk = false;
      var mHint = SL.StageHint;
      var openHint = mHint && (mHint.open || mHint.openModal);
      if (typeof openHint === "function") {
        openHint();
        await wait(80);
        var moreB = document.getElementById("v13-hint-more-btn");
        if (moreB && !moreB.disabled) moreB.click();
        await wait(60);
        var cards = document.querySelectorAll("#v13-hint-body .v13-hint-card").length;
        var clH = document.getElementById("v13-hint-close-btn");
        hintOk = cards >= 2 && !!clH;
        if (clH) clH.click();
        await wait(60);
      }

      // 3. P46 家庭だより・匿名協働モーダル
      var p46fOk = false;
      var m46s = SL.V18Phase46SchoolPro;
      if (m46s && typeof m46s.openFamilyCollabModal === "function") {
        m46s.openFamilyCollabModal("family");
        await wait(80);
        var hasNote = !!document.getElementById("v18-p46-home-note");
        var tCol = document.getElementById("v18-p46-tab-col");
        if (tCol) tCol.click();
        await wait(60);
        var hasUnit = !!document.getElementById("v18-p46-c-unit");
        var cl46f = document.getElementById("v18-p46-fc-close");
        p46fOk = hasNote && hasUnit && !!cl46f;
        if (cl46f) cl46f.click();
        await wait(60);
        p46fOk = p46fOk && !document.getElementById("v18-p46-fc-close");
      }

      // 4. PartyUI.renderRow + パーティクイック状態ポップアップ
      var pqRowOk = false;
      if (SL.PartyUI && typeof SL.PartyUI.renderRow === "function") {
        var tmpRow = document.createElement("div");
        SL.PartyUI.renderRow(tmpRow, {
          party: [{ name: "テスト勇者<img src=x>", lv: 3, hp: 30, maxHp: 50, mp: 10, maxMp: 20 }]
        }, 0, false);
        pqRowOk = tmpRow.querySelectorAll(".bp-card").length >= 4 && !tmpRow.querySelector("img") && (tmpRow.textContent || "").indexOf("テスト勇者") >= 0;
      }

      var pqOk = false;
      var pqGuardRet = null;
      var pqOpenRet = null;
      var mPq = SL.V16PartyQuick;
      if (mPq && typeof mPq.open === "function") {
        var tOv = document.getElementById("title-overlay");
        var prevHasHidden = !!(tOv && tOv.classList && tOv.classList.contains("hidden"));
        var hasEngTitle = !!(SL.Engine && typeof SL.Engine.isInTitle === "function");
        var engTitleOwn = !!(SL.Engine && Object.prototype.hasOwnProperty.call(SL.Engine, "isInTitle"));
        var prevEngIsInTitle = hasEngTitle ? SL.Engine.isInTitle : null;

        pqGuardRet = mPq.open();
        if (tOv && tOv.classList) tOv.classList.add("hidden");
        if (hasEngTitle) SL.Engine.isInTitle = function () { return false; };
        try {
          pqOpenRet = mPq.open();
          await wait(80);
          var clPq = document.getElementById("v16-pq-close-btn");
          var popEl = clPq && clPq.parentNode ? clPq.parentNode.parentNode : null;
          var openedOk = !!(pqOpenRet && clPq && popEl && popEl.classList && popEl.classList.contains("open"));
          if (clPq) clPq.click();
          await wait(60);
          var closedOk = !(popEl && popEl.classList && popEl.classList.contains("open"));
          pqOk = pqRowOk && openedOk && closedOk;
        } finally {
          if (tOv && tOv.classList && !prevHasHidden) tOv.classList.remove("hidden");
          if (hasEngTitle) {
            if (engTitleOwn) SL.Engine.isInTitle = prevEngIsInTitle;
            else delete SL.Engine.isInTitle;
          }
        }
      }

      res.onbOk = onbOk;
      res.hintOk = hintOk;
      res.p46fOk = p46fOk;
      res.pqRowOk = pqRowOk;
      res.pqGuardRet = pqGuardRet;
      res.pqOpenRet = pqOpenRet;
      res.pqOk = pqOk;
    } else {
      // 家庭学習版: P38 評価結果UI DOM API 生成チェック
      var mP38 = SL.V18StudyResultUIPro;
      var p38Ok = false;
      if (mP38 && typeof mP38.enhanceResultBox === "function") {
        var box = document.createElement("div");
        var ok = mP38.enhanceResultBox(box, {
          hash: "p183_test",
          rank: 75,
          gradeNum: 5,
          subject: "算数",
          attainmentLevel: "L3",
          attainmentLabel: "つながり発見",
          growthBonus: 3,
          reasoningChain: true,
          tier2Hits: ["割合", "比べ方"],
          scaffoldTemplate: "〇〇だから△△になると考えた。",
          inquirySeed: "別の数でも同じかな？",
          teacherMemo: "根拠が明確"
        });
        p38Ok = !!(ok && box.querySelector(".v18-p38-badge") && box.querySelector('[data-p38-copy="1"]') && box.querySelector("details"));
      } else {
        p38Ok = !!mP38;
      }
      res.p38Ok = p38Ok;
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
    if (u === "/__p183") {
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
  const winProfile = `${winTemp}\\sl_p183_${mode}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p183`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let result = null;
  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      const idx = line.indexOf("__P183_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P183_RESULT__:".length)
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
    assert.equal(result.onbOk, true, `${mode}: onbOk=${result.onbOk} exc=${result.exc || ""}`);
    assert.equal(result.hintOk, true, `${mode}: hintOk=${result.hintOk} exc=${result.exc || ""}`);
    assert.equal(result.p46fOk, true, `${mode}: p46fOk=${result.p46fOk} exc=${result.exc || ""}`);
    assert.equal(result.pqOk, true, `${mode}: pqOk=${result.pqOk} row=${result.pqRowOk} guard=${result.pqGuardRet} open=${result.pqOpenRet} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P183_dom_migrated_onb_hint_p46f_partyquick (all=true)`);
  } else {
    assert.equal(result.p38Ok, true, `${mode}: p38Ok=${result.p38Ok} exc=${result.exc || ""}`);
    console.log(`  [${mode}] PASS: P183_home_p38_result_ui_dom_ok`);
  }
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err}`);
  console.log(`  [${mode}] PASS: P183_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 183 REAL CHROME E2E: ALL PASSED");
process.exit(0);
