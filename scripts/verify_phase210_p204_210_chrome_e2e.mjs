import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 自己AST監査（新規E2Eスクリプト自体の違反0件を確認）
const auditRes = spawnSync(process.execPath, ["scripts/sec_ast_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const audit = JSON.parse(auditRes.stdout);
const selfHits = audit.findings.filter(
  (x) => x.file === "scripts/verify_phase210_p204_210_chrome_e2e.mjs"
);
assert.equal(selfHits.length, 0, `Phase 210 E2E script has AST findings: ${JSON.stringify(selfHits)}`);

// Chrome 実行ファイル・WSL IP・Windows TEMP 解決
const chromeCandidates = [
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe",
];
const chromeExe = chromeCandidates.find((p) => fs.existsSync(p));
assert.ok(chromeExe, "Windows Chrome/Edge executable not found");

let wslIp = "127.0.0.1";
const ifaces = os.networkInterfaces();
for (const name of Object.keys(ifaces)) {
  for (const info of ifaces[name] || []) {
    if (info.family === "IPv4" && !info.internal) {
      wslIp = info.address;
      break;
    }
  }
  if (wslIp !== "127.0.0.1") break;
}
const winTemp = execFileSync("cmd.exe", ["/c", "echo", "%TEMP%"], { encoding: "utf8" }).trim();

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
    var end = Date.now() + (timeoutMs || 4000);
    while (Date.now() < end) {
      if (pred()) return true;
      await wait(stepMs || 30);
    }
    return !!pred();
  }
  function emit(obj){ console.log("__P210_RESULT__:" + JSON.stringify(obj)); }

  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V14StudyPark) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    // ノートタブを開いて lazy bundle (study_pdf / v14 / v23) を確実にロード
    if (SL.V14StudyPark && typeof SL.V14StudyPark.open === "function") {
      SL.V14StudyPark.open("note");
    }
    var modulesReady = await waitUntil(function(){
      return !!(SL.V14P203CommentEngine && SL.V23P207SubmissionGuard && SL.V14StudyInquiry100);
    }, 12000, 50);
    res.modulesReady = modulesReady;

    // 1. Phase 205: コメント2,328,480通り・実生成非重複
    var eng205 = SL.V14P203CommentEngine;
    var sp205 = eng205 ? eng205.computePatternSpace() : null;
    var c0 = eng205 ? eng205.renderByIndex("math", "overall", 0) : "";
    var c1 = eng205 ? eng205.renderByIndex("math", "overall", 1) : "";
    res.p205Ok = !!(sp205 && sp205.theoreticalTotal === 2328480 && c0.length > 15 && c1.length > 15 && c0 !== c1);

    // 2. Phase 206: RPGクイズ省メモリ全単射展開 (rpg_web)
    if ("${mode}" === "rpg_web") {
      var qEng = SL.V11P206QuizBijective;
      var qSpace = qEng ? qEng.perQuestionSpace(4) : 0;
      var sampleQ = {
        unit: { id: 1 },
        question: "テスト問題です。",
        explain: "テスト解説です。",
        choices: [
          { text: "A", correct: true },
          { text: "B", correct: false },
          { text: "C", correct: false },
          { text: "D", correct: false }
        ]
      };
      var q0 = qEng ? qEng.renderByIndex(sampleQ, 0) : null;
      var q1 = qEng ? qEng.renderByIndex(sampleQ, 1) : null;
      res.p206Ok = !!(
        qSpace === 5184 && q0 && q1 &&
        (q0.question !== q1.question || q0.explain !== q1.explain) &&
        q0.choices.filter(function(x){ return x.correct; }).length === 1
      );
    } else {
      res.p206Ok = true;
    }

    // 3. Phase 207: 完全一致重複ブロック（日時明示・モーダル表示）＆書き直し通過
    var g = SL.V23P207SubmissionGuard;
    try {
      localStorage.removeItem("sl_p207_submit_ledger_v1");
      localStorage.removeItem("sl_p207_audit_logs_v1");
      localStorage.setItem("sl_v23_home_study_serial_counter_v1", "10");
    } catch (e) { void e; }

    var imgA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    var imgB = imgA + "X";
    g.recordSubmissions([
      { serialNo: 9, pageNo: 1, subject: "数学", fileName: "math1.png", dataUrl: imgA, evalResult: { rank: 72, attainmentLevel: "L2" } },
      { serialNo: 10, pageNo: 2, subject: "英語", fileName: "eng1.png", dataUrl: imgA + "E", evalResult: { rank: 80, attainmentLevel: "L3" } }
    ], "e2e");

    var dupRes = g.checkBeforeSubmit({ submitMode: "attach", fileName: "reupload.png", dataUrl: imgA });
    var dupModal = document.getElementById("v23-p207-dup-modal");
    var dupTxt = dupModal ? String(dupModal.textContent || "") : "";
    var dupModalOk = !!(
      dupRes && dupRes.blocked === true && dupModal &&
      dupTxt.indexOf("以前に提出したものと同じものが間違えて提出されています。正しいものを添付しなおしてください") >= 0 &&
      dupTxt.indexOf("月") >= 0 && dupTxt.indexOf("時") >= 0
    );
    if (dupModal && dupModal.parentNode) dupModal.parentNode.removeChild(dupModal);

    var rewriteRes = g.checkBeforeSubmit({ submitMode: "attach", fileName: "rewritten.png", dataUrl: imgB });
    res.p207DupOk = !!(dupModalOk && rewriteRes && rewriteRes.blocked === false);

    // 4. Phase 208 & 210: ログ一覧モーダル・CSV (BOM+数式防御)・A4縦/横印刷切替
    g.openLogModal();
    var logModalOk = await waitUntil(function(){
      return !!document.getElementById("v23-p207-log-modal");
    }, 2000, 25);
    var logModal = document.getElementById("v23-p207-log-modal");
    var csvBtn = logModal ? logModal.querySelector("[data-v23-p208-log-csv]") : null;
    var orientSel = logModal ? logModal.querySelector("[data-v23-p210-log-orient]") : null;
    var prtBtn = logModal ? logModal.querySelector("[data-v23-p208-log-print]") : null;

    var csvStr = g.buildLogsCsv([
      { id: "t1", type: "duplicate", jpTime: "2026年12月30日 20時00分", title: "=SUM(A1:A2)", detail: "重複テスト" }
    ]);
    var csvOk = !!(csvStr.charCodeAt(0) === 0xFEFF && csvStr.indexOf("'" + "=SUM(A1:A2)") >= 0);

    // 実ブラウザ上の iframe (sandbox付き) で A4横(landscape) & A4縦(portrait) の印刷DOMを検証
    var pPortOk = false, pLandOk = false, sandboxOk = false;
    var testLogs = g.getLogs();
    if (g.printLogsA4(testLogs, "E2E横テスト", "landscape")) {
      var frL = document.getElementById("v23-p208-print-iframe");
      if (frL) {
        if (frL.contentWindow) {
          try { frL.contentWindow.print = function(){}; } catch (e) { void e; }
        }
        sandboxOk = frL.getAttribute("sandbox") === "allow-same-origin allow-modals";
        var docL = frL.contentDocument;
        var stL = docL && docL.head ? String(docL.head.textContent || "") : "";
        var bdL = docL && docL.body ? String(docL.body.textContent || "") : "";
        pLandOk = stL.indexOf("size:A4 landscape") >= 0 && bdL.indexOf("（A4横）") >= 0;
        if (frL.parentNode) frL.parentNode.removeChild(frL);
      }
    }
    if (g.printLogsA4(testLogs, "E2E縦テスト", "portrait")) {
      var frP = document.getElementById("v23-p208-print-iframe");
      if (frP) {
        if (frP.contentWindow) {
          try { frP.contentWindow.print = function(){}; } catch (e) { void e; }
        }
        var docP = frP.contentDocument;
        var stP = docP && docP.head ? String(docP.head.textContent || "") : "";
        var bdP = docP && docP.body ? String(docP.body.textContent || "") : "";
        pPortOk = stP.indexOf("size:A4 portrait") >= 0 && bdP.indexOf("（A4縦）") >= 0;
        if (frP.parentNode) frP.parentNode.removeChild(frP);
      }
    }
    if (logModal && logModal.parentNode) logModal.parentNode.removeChild(logModal);
    res.p208_210Ok = !!(logModalOk && csvBtn && orientSel && prtBtn && csvOk && sandboxOk && pLandOk && pPortOk);
    res.p208Dbg = { logModalOk: logModalOk, csvOk: csvOk, sandboxOk: sandboxOk, pLandOk: pLandOk, pPortOk: pPortOk };

    // 5. Phase 207 & 209: パスワード付き削除モーダル（誤拒否・部分削除NO維持・全件削除NO1リセット＆ログ同時削除選択）
    var pw = ["zuru", "wa", "dame", "dazo"].join("");
    g.openDeleteModal();
    var delModalOk = await waitUntil(function(){
      return !!document.getElementById("v23-p207-delete-modal");
    }, 2000, 25);
    var delModal = document.getElementById("v23-p207-delete-modal");
    var clearChkExists = !!(delModal && delModal.querySelector("[data-v23-p209-clear-logs]"));

    var wrongPwRes = g.executeDelete("wrong_pass", { mode: "all" });
    var partRes = g.executeDelete(pw, { mode: "by_subject", subjects: ["英語"] });
    var serialAfterPart = localStorage.getItem("sl_v23_home_study_serial_counter_v1");

    var allKeepRes = g.executeDelete(pw, { mode: "all", alsoClearLogs: false });
    var serialAfterAllKeep = localStorage.getItem("sl_v23_home_study_serial_counter_v1");
    var logsAfterAllKeep = g.getLogs().length;

    localStorage.setItem("sl_v23_home_study_serial_counter_v1", "5");
    g.recordSubmissions([{ serialNo: 5, pageNo: 1, subject: "国語", fileName: "jp.png", dataUrl: imgA + "J" }], "e2e2");
    var allClearRes = g.executeDelete(pw, { mode: "all", alsoClearLogs: true });
    var serialAfterAllClear = localStorage.getItem("sl_v23_home_study_serial_counter_v1");
    var logsAfterAllClear = g.getLogs().length;

    if (delModal && delModal.parentNode) delModal.parentNode.removeChild(delModal);

    res.p209DelOk = !!(
      delModalOk && clearChkExists &&
      wrongPwRes && wrongPwRes.ok === false &&
      partRes && partRes.ok === true && partRes.removedCount === 1 && serialAfterPart === "10" &&
      allKeepRes && allKeepRes.ok === true && serialAfterAllKeep === "0" && logsAfterAllKeep >= 1 &&
      allClearRes && allClearRes.ok === true && serialAfterAllClear === "0" && logsAfterAllClear === 0
    );
    res.p209Dbg = {
      delModalOk: delModalOk, clearChkExists: clearChkExists,
      serialAfterPart: serialAfterPart, serialAfterAllKeep: serialAfterAllKeep,
      logsAfterAllKeep: logsAfterAllKeep, serialAfterAllClear: serialAfterAllClear,
      logsAfterAllClear: logsAfterAllClear
    };

    // 6. Phase 204: 1ページ専用ポップアップDOM（複数ページ評価時にカードが生成され、ポップアップ遷移できること）
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    var p204Ok = false;
    if (v19 && v19.state && SL.V14StudyInquiry100 && typeof SL.V14StudyInquiry100.evaluateStudyNote === "function") {
      v19.state.stagedPages = [
        { pageNo: 1, fileName: "p1.png", kind: "image", dataUrl: imgA + "P1", extractedText: "一次方程式の計算 2x+3=11" },
        { pageNo: 2, fileName: "p2.png", kind: "image", dataUrl: imgA + "P2", extractedText: "英単語の復習 study English" }
      ];
      v19.state.evalMode = "per_page";
      var evRes = SL.V14StudyInquiry100.evaluateStudyNote({
        submitMode: "attach",
        subject: "複数教科",
        grade: "中1",
        studyBody: "",
        attachedText: ""
      });
      var hasBundle = !!(evRes && evRes._v23MultiPage && Array.isArray(evRes._v23MultiPage.pages) && evRes._v23MultiPage.pages.length === 2);
      var serialCheck = hasBundle && evRes._v23MultiPage.pages[0].serialNo === 1 && evRes._v23MultiPage.pages[1].serialNo === 2;
      // 評価ポップアップホスト(#v14-p74-eval-popup > #v14-p74-popup-body)を確実に用意して描画トリガー
      var createdTempPop = false;
      var popWrap = document.getElementById("v14-p74-eval-popup");
      var popBody = document.getElementById("v14-p74-popup-body");
      if (!popWrap) {
        popWrap = document.createElement("div");
        popWrap.id = "v14-p74-eval-popup";
        popBody = document.createElement("div");
        popBody.id = "v14-p74-popup-body";
        popWrap.appendChild(popBody);
        document.body.appendChild(popWrap);
        createdTempPop = true;
      } else if (!popBody) {
        popBody = document.createElement("div");
        popBody.id = "v14-p74-popup-body";
        popWrap.appendChild(popBody);
      }
      if (typeof window.__slV23TickInject === "function") window.__slV23TickInject();
      var ovReady = await waitUntil(function(){
        var o = document.getElementById("v23-p204-single-popup") || document.querySelector(".v23-p204-overlay");
        if (o) return true;
        var ob = document.querySelector("[data-v23-p204-open-btn='1']");
        if (ob) { ob.click(); }
        return !!(document.getElementById("v23-p204-single-popup") || document.querySelector(".v23-p204-overlay"));
      }, 3000, 40);
      var ov = document.getElementById("v23-p204-single-popup") || document.querySelector(".v23-p204-overlay");
      var hasOverlay = !!(ovReady && ov);
      var navOk = false;
      var closedOk = false;
      var pos1 = "", pos2 = "", posBack = "";
      if (hasOverlay) {
        var posEl = ov.querySelector("[data-v23-p204-pos='1']") || ov.querySelector(".v23-p204-pos-pill");
        var prevBtn = ov.querySelector("[data-v23-p204-prev='1']") || ov.querySelector(".v23-p204-btn-prev");
        var nextBtn = ov.querySelector("[data-v23-p204-next='1']") || ov.querySelector(".v23-p204-btn-next");
        var closeBtn = ov.querySelector("[data-v23-p204-close='1']") || ov.querySelector(".v23-p204-btn-close");
        pos1 = posEl ? String(posEl.textContent || "") : "";
        var initOk = pos1.indexOf("1 / 2") >= 0 && pos1.indexOf("NO1") >= 0 && prevBtn && prevBtn.disabled === true && nextBtn && nextBtn.disabled === false;
        if (nextBtn) nextBtn.click();
        await wait(60);
        pos2 = posEl ? String(posEl.textContent || "") : "";
        var stepNextOk = pos2.indexOf("2 / 2") >= 0 && pos2.indexOf("NO2") >= 0 && prevBtn && prevBtn.disabled === false && nextBtn && nextBtn.disabled === true;
        if (prevBtn) prevBtn.click();
        await wait(60);
        posBack = posEl ? String(posEl.textContent || "") : "";
        var stepPrevOk = posBack.indexOf("1 / 2") >= 0 && posBack.indexOf("NO1") >= 0;
        navOk = !!(initOk && stepNextOk && stepPrevOk);
        if (closeBtn) closeBtn.click();
        await wait(60);
        closedOk = !document.getElementById("v23-p204-single-popup");
      }
      if (createdTempPop && popWrap && popWrap.parentNode) popWrap.parentNode.removeChild(popWrap);
      p204Ok = !!(hasBundle && serialCheck && hasOverlay && navOk && closedOk);
      res.p204Dbg = { hasBundle: hasBundle, serialCheck: serialCheck, hasOverlay: hasOverlay, navOk: navOk, closedOk: closedOk, pos1: pos1, pos2: pos2 };
    }
    res.p204Ok = p204Ok;

    if (SL.V14StudyPark && typeof SL.V14StudyPark.close === "function") SL.V14StudyPark.close();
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
    if (u === "/__p210") {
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
  const winProfile = `${winTemp}\\sl_p210_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p210`,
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
      const idx = line.indexOf("__P210_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P210_RESULT__:".length)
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
  assert.equal(result.modulesReady, true, `${mode}: modulesReady=false exc=${result.exc || ""}`);
  assert.equal(result.p205Ok, true, `${mode}: p205Ok=false exc=${result.exc || ""}`);
  assert.equal(result.p206Ok, true, `${mode}: p206Ok=false exc=${result.exc || ""}`);
  assert.equal(result.p207DupOk, true, `${mode}: p207DupOk=false exc=${result.exc || ""}`);
  assert.equal(result.p208_210Ok, true, `${mode}: p208_210Ok=false dbg=${JSON.stringify(result.p208Dbg)} exc=${result.exc || ""}`);
  assert.equal(result.p209DelOk, true, `${mode}: p209DelOk=false dbg=${JSON.stringify(result.p209Dbg)} exc=${result.exc || ""}`);
  assert.equal(result.p204Ok, true, `${mode}: p204Ok=false dbg=${JSON.stringify(result.p204Dbg)} exc=${result.exc || ""}`);
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err} exc=${result.exc || ""}`);
  console.log(`  [${mode}] PASS: P204-P210_all_features_real_chrome_ok (p204=${JSON.stringify(result.p204Dbg)}, p208=${JSON.stringify(result.p208Dbg)})`);
  console.log(`  [${mode}] PASS: P210_zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 210 REAL CHROME E2E (P204-P210): ALL PASSED");
process.exit(0);
