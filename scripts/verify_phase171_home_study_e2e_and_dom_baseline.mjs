import assert from "node:assert";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KATEI_ROOT = path.resolve(os.homedir(), "kateigakusyu");
const GAKUSYU_ONLY = process.argv.includes("--gakusyu-only");

const migratedDom = [
  "v11_packs/v12_subpanel_popup.js",
  "v11_packs/v16_mobile_zoom.js",
  "v11_packs/v18_island_cozy_ux.js",
  "v11_packs/v18_party_coffin_ux.js",
  "v11_packs/v14_party_release.js"
];
const cleanCatchFiles = [...migratedDom, "v11_packs/v19_companion_synergy.js", "v11_packs/v19_status_tactics.js"];

// [1] Static security & baseline ratcheting checks
for (const rel of cleanCatchFiles) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(!/<\/(?:script|body|html)>/i.test(src), rel + ": 禁止リテラル閉じタグ 0件");
  assert(!/catch\s*(?:\([^)]*\))?\s*\{\s*\}/.test(src), rel + ": 空catch 0件");
}
for (const rel of migratedDom) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(!/\.(?:innerHTML|outerHTML)\b|insertAdjacentHTML\b/.test(src), rel + ": 直接DOMシンク構文 0件");
}
const b = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/security_audit_baseline.json"), "utf8"));
const a = b.tools.sec_ast_audit;
assert(b.phase >= 171, "baseline phase >= 171");
assert(a.rules.JS_DIRECT_DOM_SINK <= 855, "JS_DIRECT_DOM_SINK <= 855 (" + a.rules.JS_DIRECT_DOM_SINK + ")");
assert(a.rules.AI_FAIL_OPEN_EMPTY_CATCH <= 3058, "AI_FAIL_OPEN_EMPTY_CATCH <= 3058 (" + a.rules.AI_FAIL_OPEN_EMPTY_CATCH + ")");
for (const rel of migratedDom) {
  assert(!a.byRuleFile.JS_DIRECT_DOM_SINK || !a.byRuleFile.JS_DIRECT_DOM_SINK[rel], rel + ": baseline DOMシンク上限 0");
}
assert(fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8").includes("Phase 171"), "SECURITY.md に Phase 171 記載あり");
console.log("PASS [1]: 5パック DOMシンク0化・7パック空catch0化・ベースライン引き下げ・SECURITY.md を確認");

// [2] RPG Companion Synergy Phase 171 unit checks (createRequire, no node:vm)
{
  const prev = { window: globalThis.window, document: globalThis.document, SL: globalThis.SL, localStorage: globalThis.localStorage };
  try {
    globalThis.window = globalThis;
    globalThis.document = undefined;
    globalThis.localStorage = { getItem: () => null, setItem() {} };
    const st = {
      mapId: "field_start",
      party: [
        { name: "ゆうしゃ", isHero: true, hp: 20, maxHp: 100, mp: 30, lv: 10, atk: 30, wis: 25, skills: ["いやしの光", "かえん斬り"] },
        { name: "コトバまる", subject: "国語", hp: 80, maxHp: 80, mp: 30, lv: 10, atk: 20, wis: 25, skills: ["きよめの光", "ことだま"] },
        { name: "カズボム", subject: "算数・数学", hp: 80, maxHp: 80, mp: 30, lv: 10, atk: 25, wis: 25, skills: ["こおりつぶ"] },
        { name: "フラスコ精霊", subject: "理科", hp: 80, maxHp: 80, mp: 30, lv: 10, atk: 20, wis: 30, skills: ["ポイズンボルト"] }
      ],
      wagon: [
        { name: "スポーティウルフ", subject: "保健体育", hp: 90, maxHp: 90, mp: 20, lv: 10, atk: 28, wis: 12, skills: ["れんぞくキック"] }
      ]
    };
    globalThis.SL = {
      State: { get: () => st },
      DQCatalog: {
        SKILLS: {
          "いやしの光": { type: "heal", mp: 4 },
          "きよめの光": { type: "cure", mp: 4 },
          "かえん斬り": { type: "phys", elem: "fire", mp: 4 },
          "こおりつぶ": { type: "mag", elem: "ice", mp: 4 },
          "ポイズンボルト": { type: "mag", elem: "poison", mp: 4 }
        }
      },
      V19ExploreGrowth: {
        getExploreCompassAndHazardsP168: () => ({ nearestElite: { subject: "保健体育", name: "孤狼アルファ" } })
      }
    };
    const abs = path.join(ROOT, "v11_packs/v19_companion_synergy.js");
    delete require.cache[abs];
    require(abs);
    const CS = globalThis.SL.V19CompanionSynergy;

    const syn = CS.evaluatePartySynergyP171(st);
    assert(
      syn.uniqueSubjects.length === 3 && syn.dmgMult >= 1.13 && syn.pairs.includes("国語"),
      "3教科リンク＋ダブル共鳴倍率が算出される (got=" + JSON.stringify(syn) + ")"
    );
    const recsLowHp = CS.recommendBattleActionsP168({ name: "炎龍", _status: { burn: 2 } }, st);
    assert(recsLowHp[0] && recsLowHp[0].skillName === "いやしの光" && recsLowHp[0].reason.includes("緊急回復"), "HP35%以下で緊急回復を最優先提案");
    st.party[0].hp = 100;
    st.party[1]._poisoned = true;
    const recsCure = CS.recommendBattleActionsP168({ name: "炎龍", _status: { burn: 2 } }, st);
    assert(recsCure[0] && recsCure[0].skillName === "きよめの光" && recsCure[0].reason.includes("即浄化"), "状態異常の味方がいると浄化を最優先提案");
    st.party[1]._poisoned = false;
    const ctr = CS.autoBuildPreset("counter", st);
    assert(ctr.ok && st.party.some((u) => u.name === "スポーティウルフ"), "強敵対策(counter)自動編成が最寄り強敵の弱点教科仲間を先発投入");
    console.log("PASS [2]: RPG仲間シナジー(3教科リンク＋ダブル共鳴)・緊急回復/浄化提案・強敵対策自動編成を確認");
  } finally {
    Object.assign(globalThis, prev);
  }
}

// [3] Real Chrome E2E for Home-Study Edition (Web + Offline)
const chromeExe = [
  process.env.CHROME_EXE,
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
].find((p) => p && fs.existsSync(p));

if (!chromeExe) {
  console.log("SKIP [phase171-home-study-chrome-e2e]: Windows Chrome executable not found.");
  console.log("\nALL_PHASE171_PASSED");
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
  window.__p171 = { csp: [], err: [] };
  document.addEventListener("securitypolicyviolation", function (e) {
    window.__p171.csp.push(String(e.effectiveDirective || e.violatedDirective || ""));
  }, true);
  window.addEventListener("error", function (e) {
    window.__p171.err.push(String(e.message || e.error || "err"));
  });
  window.addEventListener("unhandledrejection", function (e) {
    window.__p171.err.push(String(e.reason || "rej"));
  });
})();
</script>`;

function buildHarness(suite) {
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
      console.log("__P171_CHUNK__:" + Math.floor(j / 900) + ":" + b64.slice(j, j + 900));
    }
    console.log("__P171_DONE__:" + suiteId);
  }
  try {
    for (var w = 0; w < 60; w++) {
      if (window.SL && window.SL.V18HomeStudyStandaloneShell && window.SL.V19QuizSrsLoop) break;
      await wait(250);
    }
    var SL = window.SL || {};
    rec("H1_standalone_flags", SL._HOME_STUDY_ONLY === true && !SL.V19CompanionSynergy, "homeOnly=" + SL._HOME_STUDY_ONLY + ", noRpgSynergy=" + !SL.V19CompanionSynergy);

    if (SL.V18HomeStudyStandaloneShell && typeof SL.V18HomeStudyStandaloneShell.openHomeHub === "function") {
      SL.V18HomeStudyStandaloneShell.openHomeHub();
      await wait(150);
    }
    var p169Card = document.getElementById("hs-go-p169");
    rec("H2_hub_p169_card", !!p169Card, "found=" + !!p169Card);

    var p169ModalOk = false;
    var p169TabsOk = false;
    var p169CloseOk = false;
    if (p169Card) {
      p169Card.click();
      await wait(200);
      var m169 = document.getElementById("v19-quiz-srs-loop-modal");
      p169ModalOk = !!m169;
      if (m169) {
        var tabBtns = m169.querySelectorAll(".p169-tabs .p169-btn");
        if (tabBtns.length >= 3) {
          tabBtns[1].click();
          await wait(120);
          var drillActive = tabBtns[1].classList.contains("active");
          tabBtns[2].click();
          await wait(120);
          var statsActive = tabBtns[2].classList.contains("active");
          tabBtns[0].click();
          await wait(120);
          p169TabsOk = drillActive && statsActive && tabBtns[0].classList.contains("active");
        }
        var close169 = m169.querySelector(".p169-head .p169-btn");
        if (close169) close169.click();
        else if (SL.V19QuizSrsLoop && typeof SL.V19QuizSrsLoop.closeModal === "function") SL.V19QuizSrsLoop.closeModal();
        await wait(100);
        p169CloseOk = !document.getElementById("v19-quiz-srs-loop-modal");
      }
    }
    rec("H3_p169_modal_and_tabs", p169ModalOk && p169TabsOk && p169CloseOk, "modal=" + p169ModalOk + ", tabs=" + p169TabsOk + ", closed=" + p169CloseOk);

    var p59Ok = false;
    var p59Card = document.getElementById("hs-go-p59");
    if (p59Card) {
      p59Card.click();
      await wait(120);
      if (!document.getElementById("sl-p59-modal") && SL.V18Phase59HomeReviewGuardianA4 && typeof SL.V18Phase59HomeReviewGuardianA4.mountUiModal === "function") {
        SL.V18Phase59HomeReviewGuardianA4.mountUiModal("scheduler", { title: "E2Eテスト", completedCount: 1, queueCount: 2 });
        await wait(120);
      }
      var m59 = document.getElementById("sl-p59-modal");
      var cb59 = m59 ? m59.querySelector("[data-p59-close]") : null;
      if (cb59) {
        cb59.click();
        await wait(80);
        p59Ok = !document.getElementById("sl-p59-modal");
      }
    }
    rec("H4_p59_dom_api_modal", p59Ok, "card=" + !!p59Card + ", p59Ok=" + p59Ok);

    var printHistOk = false;
    var noteCard = document.getElementById("hs-go-note");
    if (noteCard) {
      noteCard.click();
    } else if (SL.V18HomeStudyRestore && typeof SL.V18HomeStudyRestore.openHomeStudy === "function") {
      SL.V18HomeStudyRestore.openHomeStudy("note");
    }
    for (var nw = 0; nw < 25; nw++) {
      if (window.SL && window.SL.V14ParkEvalBridge && typeof window.SL.V14ParkEvalBridge.openPrintHistoryModal === "function") break;
      await wait(100);
    }
    var bridge = window.SL && window.SL.V14ParkEvalBridge;
    var hasBridge = !!(bridge && typeof bridge.openPrintHistoryModal === "function");
    if (hasBridge) {
      bridge.openPrintHistoryModal();
      await wait(150);
      var hm = document.getElementById("v14-p132m-print-history-modal");
      printHistOk = !!hm;
      if (hm && hm.parentNode) hm.parentNode.removeChild(hm);
    }
    rec("H5_print_history_dom_modal", printHistOk, "noteCard=" + !!noteCard + ", hasBridge=" + hasBridge + ", printHistOk=" + printHistOk);

    await wait(300);
    var log = window.__p171 || { csp: [], err: [] };
    rec("H6_zero_csp_violations", log.csp.length === 0, "count=" + log.csp.length);
    rec("H7_zero_page_errors", log.err.length === 0, "count=" + log.err.length + (log.err[0] ? " first=" + log.err[0] : ""));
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
  const injected = inject(fs.readFileSync(entryPath, "utf8"), PRE_SPY, buildHarness(suite));
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent((req.url || "/").split("?")[0]);
    if (u === "/__p171_e2e") {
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
  const winProfile = `${winTemp}\\sl_p171_${suite.id}_${Date.now()}`;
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
      `http://${wslIp}:${port}/__p171_e2e`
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
      const m = line.match(/__P171_CHUNK__:(\d+):([A-Za-z0-9+/=]+)/);
      if (m) chunks.set(Number(m[1]), m[2]);
      if (line.includes(`__P171_DONE__:${suite.id}`) && !done) {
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
  {
    id: "home_web",
    label: GAKUSYU_ONLY ? "家庭学習 Web (home_study)" : "家庭学習 Web (~/kateigakusyu)",
    rootDir: GAKUSYU_ONLY ? path.join(ROOT, "home_study") : KATEI_ROOT,
    entryFile: "index.html"
  },
  {
    id: "home_offline",
    label: GAKUSYU_ONLY ? "家庭学習 Offline (gakusyu)" : "家庭学習 Offline (~/kateigakusyu)",
    rootDir: GAKUSYU_ONLY ? ROOT : KATEI_ROOT,
    entryFile: GAKUSYU_ONLY ? "star_lineage_home_study_offline.html" : "kateigakusyu_offline.html"
  }
];
let tp = 0;
let tf = 0;
for (const s of suites) {
  const r = await runSuite(s);
  tp += r.pass;
  tf += r.fail;
}
console.log(`\nPHASE 171 HOME-STUDY REAL CHROME E2E: ${tp} PASSED, ${tf} FAILED`);
process.exit(tf === 0 ? 0 : 1);
