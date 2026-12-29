#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawn, execFileSync } from "node:child_process";

const ROOT = process.cwd();
const HOME_ROOT = path.join(os.homedir(), "kateigakusyu");
const CHROME_CANDIDATES = [
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Windows Chrome/Edge が見つかりません");
}

function getWslIp() {
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info.family === "IPv4" && !info.internal) return info.address;
    }
  }
  return "127.0.0.1";
}

function getWinTemp() {
  try {
    const out = execFileSync("cmd.exe", ["/c", "echo %TEMP%"], { encoding: "utf8", cwd: "/mnt/c" }).trim();
    if (out && !out.includes("%TEMP%")) return out;
  } catch (err) {
    void err;
  }
  return "C:\\Temp";
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function stripTemplateBlocks(html) {
  return html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, "");
}

function runStaticChecks() {
  const mfPath = path.join(ROOT, "web_bundles", "web_bundle_manifest.json");
  assert.ok(fs.existsSync(mfPath), "web_bundles/web_bundle_manifest.json が存在する");
  const mf = JSON.parse(fs.readFileSync(mfPath, "utf8"));
  assert.equal(mf.phase, 194, "manifest phase=194");

  const requiredFiles = [
    "sw.js",
    "home_study/sw.js",
    "web_bundles/rpg_core.bundle.js",
    "web_bundles/rpg_lazy_quiz_mp.bundle.js",
    "web_bundles/rpg_lazy_park_island_3d.bundle.js",
    "web_bundles/rpg_lazy_study_pdf.bundle.js",
    "web_bundles/rpg_lazy_retro_srs.bundle.js",
    "web_bundles/home_core.bundle.js",
    "web_bundles/home_lazy_quiz_audio.bundle.js",
    "web_bundles/home_lazy_study_pdf.bundle.js",
    "web_bundles/home_lazy_srs.bundle.js",
  ];
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `生成ファイル実在: ${rel}`);
  }
  assert.ok(fs.existsSync(path.join(HOME_ROOT, "sw.js")), "kateigakusyu/sw.js が存在する");

  const idxRaw = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  assert.ok(idxRaw.includes('<template id="sl-source-pack-manifest">'), "index.html にソースパック template あり");
  assert.ok(idxRaw.includes("<!-- SL_WEB_BUNDLE_START -->"), "index.html に SL_WEB_BUNDLE あり");
  const idxActive = stripTemplateBlocks(idxRaw);
  const idxSyncSrcs = [...idxActive.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
    .map((m) => m[1])
    .filter((s) => !/^https?:\/\//i.test(s));
  assert.equal(idxSyncSrcs.length, 1, `index.html の同期ローカル script は 1 本のみ (実際: ${idxSyncSrcs.length})`);
  assert.ok(idxSyncSrcs[0].startsWith("web_bundles/rpg_core.bundle.js?v="), `index.html 同期 script は rpg_core.bundle.js: ${idxSyncSrcs[0]}`);

  const homeIdxRaw = fs.readFileSync(path.join(HOME_ROOT, "index.html"), "utf8");
  const homeActive = stripTemplateBlocks(homeIdxRaw);
  const homeSyncSrcs = [...homeActive.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
    .map((m) => m[1])
    .filter((s) => !/^https?:\/\//i.test(s));
  assert.equal(homeSyncSrcs.length, 1, `kateigakusyu/index.html の同期ローカル script は 1 本のみ (実際: ${homeSyncSrcs.length})`);
  assert.ok(homeSyncSrcs[0].startsWith("web_bundles/home_core.bundle.js?v="), `kateigakusyu 同期 script は home_core.bundle.js: ${homeSyncSrcs[0]}`);

  const rpgSw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  assert.ok(rpgSw.includes(`sl-rpg-v194-${mf.rpg.buildHash}`), "sw.js に現行 RPG ビルドハッシュあり");
  assert.ok(rpgSw.includes("caches.delete") && rpgSw.includes("skipWaiting") && rpgSw.includes("clients.claim"), "sw.js に自動キャッシュ無効化ロジックあり");

  const homeSw = fs.readFileSync(path.join(HOME_ROOT, "sw.js"), "utf8");
  assert.ok(homeSw.includes(`sl-home-v194-${mf.homeStudy.buildHash}`), "kateigakusyu/sw.js に現行 Home ビルドハッシュあり");
  assert.ok(!homeSw.includes("../"), "kateigakusyu/sw.js に未解決の ../ なし");

  const secDoc = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
  assert.ok(secDoc.includes("Phase 194"), "SECURITY.md に Phase 194 記録あり");

  console.log(`PASS [1]: 静的整合確認完了 (RPG Core=1本/${mf.rpg.buildHash}, Home Core=1本/${mf.homeStudy.buildHash}, SW/SECURITY.md OK)`);
  return mf;
}

function buildHarnessScript(mode, expectedCacheName, legacyCacheName) {
  const scriptOpen = "<scr" + "ipt>";
  const scriptClose = "</scr" + "ipt>";
  return (
    scriptOpen +
    `\n(function () {
  var params = new URLSearchParams(location.search);
  var runMode = params.get("p194_run");
  if (!runMode) return;
  var cspCount = 0;
  var errCount = 0;
  var errs = [];
  window.addEventListener("securitypolicyviolation", function (ev) {
    cspCount++;
    errs.push("CSP:" + (ev.violatedDirective || ""));
  });
  window.addEventListener("error", function (ev) {
    errCount++;
    errs.push("ERR:" + (ev && ev.message ? ev.message : "unknown"));
  });
  window.addEventListener("unhandledrejection", function (ev) {
    errCount++;
    errs.push("REJ:" + String(ev && ev.reason ? ev.reason : "unknown"));
  });
  function emit(tag, obj) {
    console.log(tag + JSON.stringify(obj));
  }
  function wait(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }
  async function waitUntil(pred, timeoutMs, stepMs) {
    var deadline = Date.now() + (timeoutMs || 15000);
    while (Date.now() < deadline) {
      try { if (await pred()) return true; } catch (e) { void e; }
      await wait(stepMs || 40);
    }
    return false;
  }

  var coreReadyMs = Math.round(performance.now());
  var legacySeedPromise = null;
  if (runMode === "1" && typeof caches !== "undefined") {
    legacySeedPromise = caches.open(${JSON.stringify(legacyCacheName)})
      .then(function (c) { return c.put("./__legacy_dummy__", new Response("old")); })
      .catch(function (e) { void e; });
  }

  (async function () {
    var res = {
      mode: ${JSON.stringify(mode)},
      run: runMode,
      isSecure: !!window.isSecureContext,
      coreReadyMs: coreReadyMs,
      dclMs: 0,
      fullReadyMs: 0,
      swControlled: false,
      swReady: false,
      cacheHasCurrent: false,
      cachePurgedLegacy: false,
      cacheEntryCount: 0,
      modulesOk: false,
      csp: 0,
      err: 0,
      errs: []
    };
    try {
      if (legacySeedPromise) await legacySeedPromise;
      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      res.dclMs = (nav && nav.domContentLoadedEventEnd > 0) ? Math.round(nav.domContentLoadedEventEnd) : coreReadyMs;

      if (window.SL && window.SL.WebLoader && typeof window.SL.WebLoader.ensureAll === "function") {
        await window.SL.WebLoader.ensureAll();
      }
      res.fullReadyMs = Math.round(performance.now());

      var sl = window.SL || {};
      if (${JSON.stringify(mode)} === "rpg_web") {
        res.modulesOk = !!(
          sl.Engine &&
          sl.V14StudyPark &&
          sl.V16Island &&
          sl.View3D &&
          sl.V23HomeStudyMultiPageReportPdf &&
          sl.V24SecurityDefense &&
          sl.V19QuizSrsLoop
        );
      } else {
        res.modulesOk = !!(
          sl._HOME_STUDY_ONLY &&
          sl.V14StudyPark &&
          sl.V23HomeStudyMultiPageReportPdf &&
          sl.V24SecurityDefense &&
          sl.V19QuizSrsLoop
        );
      }

      if (runMode === "1") {
        if ("serviceWorker" in navigator) {
          res.swReady = await waitUntil(async function () {
            var reg = await navigator.serviceWorker.getRegistration();
            return !!(reg && reg.active);
          }, 15000, 100);
        }
        if (typeof caches !== "undefined") {
          await waitUntil(async function () {
            var keys = await caches.keys();
            if (!keys.includes(${JSON.stringify(expectedCacheName)})) return false;
            var cur = await caches.open(${JSON.stringify(expectedCacheName)});
            var curKeys = await cur.keys();
            return curKeys.length >= 6 && !keys.includes(${JSON.stringify(legacyCacheName)});
          }, 10000, 100);
          var finalKeys = await caches.keys();
          res.cacheHasCurrent = finalKeys.includes(${JSON.stringify(expectedCacheName)});
          res.cachePurgedLegacy = !finalKeys.includes(${JSON.stringify(legacyCacheName)});
          if (res.cacheHasCurrent) {
            var curC = await caches.open(${JSON.stringify(expectedCacheName)});
            res.cacheEntryCount = (await curC.keys()).length;
          }
        }
        res.csp = cspCount;
        res.err = errCount;
        res.errs = errs.slice(0, 5);
        emit("__P194_RUN1__:", res);
        // サーバー側の Run2 計測マーカーを叩いてから同一ブラウザで 2回目起動へ遷移
        var mCtrl = typeof AbortController === "function" ? new AbortController() : null;
        var mTm = mCtrl ? setTimeout(function () { mCtrl.abort(); }, 5000) : null;
        try { await fetch("/__p194_e2e_mark_run2", { cache: "no-store", signal: mCtrl ? mCtrl.signal : undefined }); } catch (e) { void e; } finally { if (mTm) clearTimeout(mTm); }
        location.replace("/index.html?p194_run=2");
        return;
      } else {
        res.swControlled = !!("serviceWorker" in navigator && navigator.serviceWorker.controller);
        res.swReady = res.swControlled;
        if (typeof caches !== "undefined") {
          var keys2 = await caches.keys();
          res.cacheHasCurrent = keys2.includes(${JSON.stringify(expectedCacheName)});
          res.cachePurgedLegacy = !keys2.includes(${JSON.stringify(legacyCacheName)});
          if (res.cacheHasCurrent) {
            var curC2 = await caches.open(${JSON.stringify(expectedCacheName)});
            res.cacheEntryCount = (await curC2.keys()).length;
          }
        }
      }
    } catch (e) {
      errCount++;
      errs.push("EXC:" + String(e));
    }
    res.csp = cspCount;
    res.err = errCount;
    res.errs = errs.slice(0, 5);
    emit("__P194_RUN2__:", res);
  })();
})();\n` +
    scriptClose
  );
}

async function runEditionBenchmark({ label, mode, baseDir, cachePrefix, buildHash }) {
  const chromeExe = findChrome();
  const wslIp = getWslIp();
  const winTemp = getWinTemp();
  const expectedCacheName = `${cachePrefix}${buildHash}`;
  const legacyCacheName = `${cachePrefix}legacy000000`;

  const rawHtml = fs.readFileSync(path.join(baseDir, "index.html"), "utf8");
  const bodyClose = "</bo" + "dy>";
  const bi = rawHtml.toLowerCase().lastIndexOf(bodyClose);
  assert.ok(bi > 0, `${mode}: closing body not found`);
  const harness = buildHarnessScript(mode, expectedCacheName, legacyCacheName);
  const injectedHtml = rawHtml.slice(0, bi) + "\n" + harness + "\n" + rawHtml.slice(bi);

  const packM = rawHtml.match(/var PACK_LIST\s*=\s*(\[[^\]]+\]);/);
  const quizPackSet = new Set((packM ? JSON.parse(packM[1]) : []).map((p) => "/" + p.replace(/^\.\.\//, "")));
  const ALLOWED_SINGLETONS = new Set(["/v11_packs/v14_park_core.js", "/v11_packs/v24_security_defense_in_depth.js"]);
  const isAppScript = (u) => /^\/(?:web_bundles|v11_packs)\//.test(u) && !quizPackSet.has(u);
  const isAppV11 = (u) => /^\/v11_packs\//.test(u) && !quizPackSet.has(u);

  const run1ReqLog = [];
  const run2ReqLog = [];
  let phase = 1;

  const server = http.createServer((req, res) => {
    const pathname = (req.url || "/").split("?")[0];
    if (pathname === "/__p194_e2e_mark_run2") {
      phase = 2;
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      res.end("ok");
      return;
    }
    if (phase === 1) run1ReqLog.push(pathname);
    else run2ReqLog.push(pathname);

    if (pathname === "/" || pathname === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(injectedHtml);
      return;
    }
    const resolvedBase = path.resolve(baseDir);
    const fp = path.resolve(resolvedBase, pathname.replace(/^\/+/, ""));
    const rel = path.relative(resolvedBase, fp);
    if (rel && !rel.startsWith("..") && !path.isAbsolute(rel) && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
      const headers = { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" };
      if (pathname === "/sw.js") headers["Cache-Control"] = "no-store";
      else headers["Cache-Control"] = "public, max-age=600";
      res.writeHead(200, headers);
      res.end(fs.readFileSync(fp));
      return;
    }
    res.writeHead(404);
    res.end("not found");
  });

  await new Promise((r) => server.listen(0, "0.0.0.0", r));
  const port = server.address().port;
  const origin = `http://${wslIp}:${port}`;
  const winProfile = `${winTemp}\\sl_p194_${mode}_${Date.now()}_${Math.floor(Math.random() * 1e5)}`;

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
      `--unsafely-treat-insecure-origin-as-secure=${origin}`,
      "--enable-logging=stderr",
      "--v=0",
      `--user-data-dir=${winProfile}`,
      "--no-first-run",
      "--no-default-browser-check",
      `${origin}/index.html?p194_run=1`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let r1 = null;
  let r2 = null;
  const stderrTail = [];
  const parseTagged = (line, tag) => {
    const idx = line.indexOf(tag);
    if (idx < 0) return null;
    const jsonPart = line
      .slice(idx + tag.length)
      .replace(/", source:.*$/, "")
      .replace(/\\"/g, '"');
    try { return JSON.parse(jsonPart); } catch (e) { void e; return null; }
  };

  proc.stderr.on("data", (buf) => {
    for (const line of buf.toString("utf8").split(/\r?\n/)) {
      if (line.trim()) {
        stderrTail.push(line.trim());
        if (stderrTail.length > 12) stderrTail.shift();
      }
      if (!r1) {
        const parsed1 = parseTagged(line, "__P194_RUN1__:");
        if (parsed1) r1 = parsed1;
      }
      if (!r2) {
        const parsed2 = parseTagged(line, "__P194_RUN2__:");
        if (parsed2) r2 = parsed2;
      }
    }
  });

  try {
    console.log(`\n=== [${label}] ${origin}/ ===`);
    for (let i = 0; i < 160 && !(r1 && r2); i++) {
      await new Promise((r) => setTimeout(r, 250));
    }

    assert.ok(r1, `${mode} Run1: 結果取得失敗 tail=${stderrTail.join(" | ")}`);
    const r1AppReqs = run1ReqLog.filter(isAppScript);
    const r1UnexpectedV11 = run1ReqLog.filter(isAppV11).filter((u) => !ALLOWED_SINGLETONS.has(u));

    assert.equal(r1.isSecure, true, `${mode} Run1: Secure Context 有効`);
    assert.equal(r1.modulesOk, true, `${mode} Run1: 全遅延モジュール稼働 OK`);
    assert.equal(r1.swReady, true, `${mode} Run1: Service Worker アクティブ化完了`);
    assert.equal(r1.cacheHasCurrent, true, `${mode} Run1: 現行キャッシュ ${expectedCacheName} 生成済`);
    assert.equal(r1.cachePurgedLegacy, true, `${mode} Run1: 旧キャッシュ ${legacyCacheName} 自動削除済`);
    assert.equal(r1.csp, 0, `${mode} Run1: CSP違反 0件 (実際: ${r1.csp}, ${r1.errs.join(",")})`);
    assert.equal(r1.err, 0, `${mode} Run1: pageerror 0件 (実際: ${r1.err}, ${r1.errs.join(",")})`);
    assert.equal(r1UnexpectedV11.length, 0, `${mode} Run1: 個別 v11_packs 漏れ 0件 (漏れ: ${r1UnexpectedV11.join(",")})`);
    console.log(
      `  [${mode}] PASS Run1 (初回): core=${r1.coreReadyMs}ms, full=${r1.fullReadyMs}ms, swCache=${r1.cacheEntryCount}entries, legacyPurged=true, appReqs=${r1AppReqs.length}, leakedV11=0, csp=0, err=0`
    );

    assert.ok(r2, `${mode} Run2: 結果取得失敗 tail=${stderrTail.join(" | ")}`);
    const r2AppReqs = run2ReqLog.filter(isAppScript);

    assert.equal(r2.swControlled, true, `${mode} Run2: Service Worker がナビゲーションを制御`);
    assert.equal(r2.modulesOk, true, `${mode} Run2: 全遅延モジュール稼働 OK`);
    assert.equal(r2AppReqs.length, 0, `${mode} Run2: バンドル・遅延パックは SW キャッシュ 100% ヒット（サーバー通信 0件 / 実際: ${r2AppReqs.join(",")}）`);
    assert.ok(r2.coreReadyMs < 1000, `${mode} Run2: 2回目起動 Core Ready が 1秒未満 (実際: ${r2.coreReadyMs}ms)`);
    assert.ok(r2.fullReadyMs < 1500, `${mode} Run2: 2回目起動 Full Ready が高速完了 (実際: ${r2.fullReadyMs}ms)`);
    assert.equal(r2.csp, 0, `${mode} Run2: CSP違反 0件`);
    assert.equal(r2.err, 0, `${mode} Run2: pageerror 0件 (実際: ${r2.errs.join(",")})`);
    console.log(
      `  [${mode}] PASS Run2 (2回目SW): core=${r2.coreReadyMs}ms (<1000ms), full=${r2.fullReadyMs}ms, swControlled=true, serverAppReqs=0 (100% cache hit), csp=0, err=0`
    );
  } finally {
    try { proc.kill("SIGTERM"); } catch (e) { void e; }
    await new Promise((r) => setTimeout(r, 300));
    try { proc.kill("SIGKILL"); } catch (e) { void e; }
    if (proc.stderr) proc.stderr.destroy();
    server.close();
    try {
      execFileSync("cmd.exe", ["/c", "rmdir", "/s", "/q", winProfile], { stdio: "ignore", cwd: "/mnt/c" });
    } catch (e) {
      void e;
    }
  }
}

async function main() {
  const mf = runStaticChecks();
  await runEditionBenchmark({
    label: "RPG本編 Web (~/gakusyu)",
    mode: "rpg_web",
    baseDir: ROOT,
    cachePrefix: "sl-rpg-v194-",
    buildHash: mf.rpg.buildHash,
  });
  await runEditionBenchmark({
    label: "家庭学習 独立Web (~/kateigakusyu)",
    mode: "home_web",
    baseDir: HOME_ROOT,
    cachePrefix: "sl-home-v194-",
    buildHash: mf.homeStudy.buildHash,
  });
  console.log("\n=== PHASE 194 REAL CHROME BUNDLE + LAZY + SW E2E: ALL PASSED ===");
}

main().catch((err) => {
  console.error("[PHASE 194 E2E FAILED]", err && err.stack ? err.stack : err);
  process.exit(1);
});
