import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.resolve(ROOT, "..", "kateigakusyu");

// [1] 自己AST監査（新規E2Eスクリプトの違反0件を確認）
const auditRes = spawnSync(process.execPath, ["scripts/sec_ast_audit.mjs", "--json"], {
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const audit = JSON.parse(auditRes.stdout);
const selfHits = audit.findings.filter(
  (x) => x.file === "scripts/verify_phase211_reeval_and_features_chrome_e2e.mjs"
);
assert.equal(selfHits.length, 0, `Phase 211 E2E script has AST findings: ${JSON.stringify(selfHits)}`);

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
  function emit(obj){ console.log("__P211_RESULT__:" + JSON.stringify(obj)); }

  for (var w = 0; w < 80; w++) {
    if (window.SL && window.SL.V14StudyPark) break;
    await wait(250);
  }
  var SL = window.SL || {};
  var res = { mode: "${mode}", csp: 0, err: 0, hasSL: !!window.SL };
  try {
    if (SL.V14StudyPark && typeof SL.V14StudyPark.open === "function") {
      SL.V14StudyPark.open("note");
    }
    var modulesReady = await waitUntil(function(){
      return !!(SL.V23P211PortfolioHub && SL.V23P207SubmissionGuard && SL.V14StudyInquiry100);
    }, 12000, 50);
    res.modulesReady = modulesReady;

    // 初期化
    localStorage.removeItem("sl_p207_submit_ledger_v1");
    localStorage.removeItem("sl_p207_audit_logs_v1");
    localStorage.removeItem("sl_p211_page_annotations_v1");
    localStorage.removeItem("sl_p211_rpg_study_linkage_v1");
    localStorage.setItem("sl_v23_home_study_serial_counter_v1", "0");

    var imgBase = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    var v19 = SL.V19HomeStudyPdfMultiGrowth;
    var hub = SL.V23P211PortfolioHub;
    var g = SL.V23P207SubmissionGuard;

    // 1. バグ修正検証 + 領域C: 1ページ専用ポップアップ内で教科選択再評価しても最新UDテンプレートが維持されること + キー操作 + お気に入り/要確認/メモ
    v19.state.stagedPages = [
      { pageNo: 1, fileName: "re1.png", kind: "image", dataUrl: imgBase + "A1", extractedText: "分数と割合の計算" },
      { pageNo: 2, fileName: "re2.png", kind: "image", dataUrl: imgBase + "A2", extractedText: "植物の光合成と実験" }
    ];
    v19.state.evalMode = "per_page";
    SL.V14StudyInquiry100.evaluateStudyNote({
      submitMode: "attach",
      subject: "複数教科",
      grade: "小6",
      studyBody: "",
      attachedText: ""
    });

    var popWrap = document.getElementById("v14-p74-eval-popup");
    var popBody = document.getElementById("v14-p74-popup-body");
    var createdPop = false;
    if (!popWrap) {
      popWrap = document.createElement("div");
      popWrap.id = "v14-p74-eval-popup";
      popBody = document.createElement("div");
      popBody.id = "v14-p74-popup-body";
      popWrap.appendChild(popBody);
      document.body.appendChild(popWrap);
      createdPop = true;
    } else if (!popBody) {
      popBody = document.createElement("div");
      popBody.id = "v14-p74-popup-body";
      popWrap.appendChild(popBody);
    }
    if (typeof window.__slV23TickInject === "function") window.__slV23TickInject();

    var ovReady = await waitUntil(function(){
      var o = document.getElementById("v23-p204-single-popup");
      if (o) return true;
      var ob = document.querySelector("[data-v23-p204-open-btn='1']");
      if (ob) ob.click();
      return !!document.getElementById("v23-p204-single-popup");
    }, 3500, 40);

    var ov = document.getElementById("v23-p204-single-popup");
    var reevalOk = false;
    var areaCOk = false;
    if (ovReady && ov) {
      // ポップアップ上部クイック教科切替で「理科」へ再評価
      var qSel = ov.querySelector("[data-v23-p211-pop-subj='1']");
      if (qSel) {
        qSel.value = "理科";
        if (typeof qSel.onchange === "function") qSel.onchange();
      }
      var srlReady = await waitUntil(function(){
        var stage = ov.querySelector("[data-v23-p204-stage='1']");
        return !!(stage && stage.querySelector(".sl-p135-srl-wrap"));
      }, 2500, 40);
      var stageEl = ov.querySelector("[data-v23-p204-stage='1']");
      var srlWrap1 = stageEl ? stageEl.querySelector(".sl-p135-srl-wrap") : null;
      var hdrTxt1 = String((ov.querySelector(".v23-p204-title") && ov.querySelector(".v23-p204-title").textContent) || "");
      var ledgerAfterReeval = g.getLedger();
      var ledgerSynced = !!(ledgerAfterReeval[0] && ledgerAfterReeval[0].subject === "理科");

      // カード内の教科セレクト直接変更でも最新テンプレート維持
      var cardSel = stageEl ? (stageEl.querySelector("[data-v23-page-subj]") || stageEl.querySelector(".v14-p132n-main-subj-select")) : null;
      if (cardSel) {
        cardSel.value = "国語";
        if (typeof cardSel.onchange === "function") cardSel.onchange();
      }
      var srlReady2 = await waitUntil(function(){
        var st2 = ov.querySelector("[data-v23-p204-stage='1']");
        return !!(st2 && st2.querySelector(".sl-p135-srl-wrap") && String((ov.querySelector(".v23-p204-title") || {}).textContent || "").indexOf("国語") >= 0);
      }, 2500, 40);
      reevalOk = !!(srlReady && srlWrap1 && hdrTxt1.indexOf("理科") >= 0 && ledgerSynced && srlReady2);
      res.reevalDbg = { srlReady: srlReady, hdrHasRika: hdrTxt1.indexOf("理科") >= 0, ledgerSynced: ledgerSynced, srlReady2: srlReady2 };

      // 領域C: お気に入り・要確認・振り返りメモ保存 + ArrowRight / ArrowLeft / Escape キーボード操作
      var favBtn = ov.querySelector("[data-v23-p211-fav-btn='1']");
      var revBtn = ov.querySelector("[data-v23-p211-rev-btn='1']");
      var memoInp = ov.querySelector("[data-v23-p211-memo-inp='1']");
      var memoSave = ov.querySelector("[data-v23-p211-memo-save='1']");
      if (favBtn) favBtn.click();
      if (revBtn) revBtn.click();
      if (memoInp) memoInp.value = "漢字の書き順を見直した";
      if (memoSave) memoSave.click();
      var an1 = hub.getAnnotation(1);

      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      await wait(60);
      var posAfterRight = String((ov.querySelector("[data-v23-p204-pos='1']") || {}).textContent || "");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
      await wait(60);
      var posAfterLeft = String((ov.querySelector("[data-v23-p204-pos='1']") || {}).textContent || "");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await wait(60);
      var closedByEsc = !document.getElementById("v23-p204-single-popup");
      areaCOk = !!(an1.favorite && an1.needsReview && an1.memo === "漢字の書き順を見直した" && posAfterRight.indexOf("2 / 2") >= 0 && posAfterLeft.indexOf("1 / 2") >= 0 && closedByEsc);
      res.areaCDbg = { an1: an1, posAfterRight: posAfterRight, posAfterLeft: posAfterLeft, closedByEsc: closedByEsc };
    }
    if (createdPop && popWrap && popWrap.parentNode) popWrap.parentNode.removeChild(popWrap);
    res.reevalOk = reevalOk;
    res.areaCOk = areaCOk;

    // 2. 領域A: ポートフォリオモーダル・CSV・A4縦/横印刷(sandbox厳守)
    hub.openPortfolioModal();
    var pModalOk = await waitUntil(function(){ return !!document.getElementById("v23-p211-portfolio-modal"); }, 2000, 25);
    var pModal = document.getElementById("v23-p211-portfolio-modal");
    var portCsv = hub.buildPortfolioCsv();
    var portCsvOk = portCsv.charCodeAt(0) === 0xFEFF && portCsv.indexOf("国語") >= 0;
    var pPortOk = false, pLandOk = false, pSbOk = false;
    if (hub.printPortfolioA4(null, "portrait")) {
      var fr1 = document.getElementById("v23-p211-portfolio-print-iframe");
      if (fr1) {
        if (fr1.contentWindow) { try { fr1.contentWindow.print = function(){}; } catch (e) { void e; } }
        pSbOk = fr1.getAttribute("sandbox") === "allow-same-origin allow-modals";
        pPortOk = String(fr1.contentDocument && fr1.contentDocument.head ? fr1.contentDocument.head.textContent : "").indexOf("size:A4 portrait") >= 0;
        if (fr1.parentNode) fr1.parentNode.removeChild(fr1);
      }
    }
    if (hub.printPortfolioA4(null, "landscape")) {
      var fr2 = document.getElementById("v23-p211-portfolio-print-iframe");
      if (fr2) {
        if (fr2.contentWindow) { try { fr2.contentWindow.print = function(){}; } catch (e) { void e; } }
        pLandOk = String(fr2.contentDocument && fr2.contentDocument.head ? fr2.contentDocument.head.textContent : "").indexOf("size:A4 landscape") >= 0;
        if (fr2.parentNode) fr2.parentNode.removeChild(fr2);
      }
    }
    if (pModal && pModal.parentNode) pModal.parentNode.removeChild(pModal);
    res.areaAOk = !!(pModalOk && portCsvOk && pSbOk && pPortOk && pLandOk);

    // 3. 領域B: ログモーダル内の「提出チェック＆再挑戦一覧」タブ・絞り込み・CSV・A4印刷
    g.openLogModal();
    var lModalOk = await waitUntil(function(){ return !!document.getElementById("v23-p207-log-modal"); }, 2000, 25);
    var lModal = document.getElementById("v23-p207-log-modal");
    var tabChk = lModal ? lModal.querySelector("[data-v23-p211-tab-check='1']") : null;
    if (tabChk) tabChk.click();
    await wait(50);
    var chkPane = lModal ? lModal.querySelector("[data-v23-p211-check-pane='1']") : null;
    var chkPaneVisible = !!(chkPane && chkPane.style.display === "flex");
    var chkRes = hub.filterCheckRecords({ period: "all", subject: "国語", flag: "review" });
    var chkCsv = hub.buildCheckListCsv(chkRes, "E2E確認");
    var chkCsvOk = chkCsv.charCodeAt(0) === 0xFEFF && chkCsv.indexOf("漢字の書き順を見直した") >= 0;
    var cPrtOk = false, cSbOk = false;
    if (hub.printCheckListA4(chkRes, "E2Eチェック表", "landscape")) {
      var frC = document.getElementById("v23-p211-checklist-print-iframe");
      if (frC) {
        if (frC.contentWindow) { try { frC.contentWindow.print = function(){}; } catch (e) { void e; } }
        cSbOk = frC.getAttribute("sandbox") === "allow-same-origin allow-modals";
        cPrtOk = String(frC.contentDocument && frC.contentDocument.head ? frC.contentDocument.head.textContent : "").indexOf("size:A4 landscape") >= 0 &&
                 String(frC.contentDocument && frC.contentDocument.body ? frC.contentDocument.body.textContent : "").indexOf("先生確認欄") >= 0;
        if (frC.parentNode) frC.parentNode.removeChild(frC);
      }
    }
    if (lModal && lModal.parentNode) lModal.parentNode.removeChild(lModal);
    res.areaBOk = !!(lModalOk && chkPaneVisible && chkRes.records.length >= 1 && chkCsvOk && cSbOk && cPrtOk);

    // 4. 領域D: RPG本編での称号・報酬・特別クエスト連動 vs 家庭学習独立版安全ガード
    var areaDOk = false;
    if ("${mode}" === "rpg_web") {
      var lk = SL.V19P211StudyLinkage;
      if (lk) {
        var prog = lk.getProgress();
        var claimT = lk.claimTitleReward("p211_t_first");
        var claimQ = lk.claimQuestReward("p211_q_memo");
        lk.openModal();
        var lkModal = document.getElementById("v19-p211-linkage-modal");
        var lkModalOk = !!lkModal;
        lk.closeModal();
        areaDOk = !!(prog && prog.stats.totalCount >= 2 && claimT && claimT.ok && claimQ && claimQ.ok && lkModalOk);
        res.areaDDbg = { total: prog.stats.totalCount, claimT: claimT, claimQ: claimQ, lkModalOk: lkModalOk };
      }
    } else {
      // 独立版では RPG連動モーダルは開かず、エラーも出ないこと
      if (SL.V19P211StudyLinkage) {
        SL.V19P211StudyLinkage.openModal();
        var noModal = !document.getElementById("v19-p211-linkage-modal");
        var blocked = SL.V19P211StudyLinkage.claimTitleReward("p211_t_first");
        areaDOk = !!(noModal && blocked && blocked.ok === false);
      } else {
        areaDOk = true;
      }
    }
    res.areaDOk = areaDOk;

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
    if (u === "/__p211") {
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
  const winProfile = `${winTemp}\\sl_p211_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `http://${wslIp}:${port}/__p211`,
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
      const idx = line.indexOf("__P211_RESULT__:");
      if (idx >= 0) {
        const jsonPart = line
          .slice(idx + "__P211_RESULT__:".length)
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
  assert.equal(result.reevalOk, true, `${mode}: reevalOk=false dbg=${JSON.stringify(result.reevalDbg)} exc=${result.exc || ""}`);
  assert.equal(result.areaCOk, true, `${mode}: areaCOk=false dbg=${JSON.stringify(result.areaCDbg)} exc=${result.exc || ""}`);
  assert.equal(result.areaAOk, true, `${mode}: areaAOk=false exc=${result.exc || ""}`);
  assert.equal(result.areaBOk, true, `${mode}: areaBOk=false exc=${result.exc || ""}`);
  assert.equal(result.areaDOk, true, `${mode}: areaDOk=false dbg=${JSON.stringify(result.areaDDbg)} exc=${result.exc || ""}`);
  assert.equal(result.csp, 0, `${mode}: csp=${result.csp}`);
  assert.equal(result.err, 0, `${mode}: err=${result.err} exc=${result.exc || ""}`);
  console.log(`  [${mode}] PASS: reeval_UD_template_and_P211_ABCD_all_ok (reeval=${JSON.stringify(result.reevalDbg)})`);
  console.log(`  [${mode}] PASS: zero_csp_and_page_errors (csp=0, err=0)`);
}

await runChromeCase("RPG本編 Web (~/gakusyu)", ROOT, "index.html", "rpg_web");
await runChromeCase("家庭学習 Web (~/kateigakusyu)", HOME_ROOT, "index.html", "home_web");
await runChromeCase("家庭学習 Offline (~/kateigakusyu)", HOME_ROOT, "kateigakusyu_offline.html", "home_offline");
console.log("\nPHASE 211 REAL CHROME E2E (Re-eval Fix + A/B/C/D): ALL PASSED");
process.exit(0);
