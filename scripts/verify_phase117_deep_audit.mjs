import fs from "fs";
import path from "path";
import vm from "vm";
import assert from "assert";

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log("=== Phase 117 Deep Audit VM Verification ===");

check("1. v16_animal_island.js に未定義 modal. 参照が存在しない", () => {
  const s = fs.readFileSync("v11_packs/v16_animal_island.js", "utf8");
  assert.ok(!/\bmodal\s*\./.test(s), "stray modal. reference found");
  assert.ok(s.includes('container.querySelector("#v16-ex-rename")'), "fixed container.querySelector missing");
});

check("2. build_home_study_app.js の EXCLUDED_FILES に RPG専用パックが網羅されている", () => {
  const s = fs.readFileSync("build_home_study_app.js", "utf8");
  for (const fn of ["v18_hero_skins_bonuses.js", "v19_retro_minigames100.js", "v19_retro100_ext_bgm_trophy.js", "v16_animal_island.js", "v17_mega_hub.js"]) {
    assert.ok(s.includes(`"${fn}"`), `missing in EXCLUDED_FILES: ${fn}`);
  }
});

check("3. v19_retro_minigames100.js の MutationObserver がデバウンス＆再入ガードで集約動作する", () => {
  const code = fs.readFileSync("v11_packs/v19_retro_minigames100.js", "utf8");
  let obsCb = null;
  let takeRecordsCalls = 0;
  let queryCalls = 0;
  const timers = [];
  const doc = {
    readyState: "complete",
    body: {},
    head: { appendChild: () => {} },
    getElementById: () => null,
    querySelector: (sel) => { if (sel === ".v14-pk-tabs" || sel === ".v16-isl-tabs") queryCalls++; return null; },
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, setAttribute: () => {}, addEventListener: () => {}, appendChild: () => {} }),
    addEventListener: () => {}
  };
  function MockMO(cb) {
    obsCb = cb;
    return { observe: () => {}, disconnect: () => {}, takeRecords: () => { takeRecordsCalls++; return []; } };
  }
  const sb = {
    window: null,
    document: doc,
    MutationObserver: MockMO,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout: () => {},
    console,
    SL: {}
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(code, sb, { filename: "v19_retro_minigames100.js" });
  while (timers.length) timers.shift()();
  assert.ok(typeof obsCb === "function", "MutationObserver callback registered");
  queryCalls = 0;
  for (let i = 0; i < 50; i++) obsCb([]);
  assert.strictEqual(timers.length, 1, "50 bursts coalesced into 1 timer");
  timers.shift()();
  assert.strictEqual(queryCalls, 2, "injectParkTab + injectIslandButton called once");
  assert.strictEqual(takeRecordsCalls, 1, "takeRecords called to prevent self-trigger loop");
});

check("4. 全 v11_pack_*.js (30本) の全クイズ問題・選択肢・正解インデックス整合性チェック", () => {
  const files = fs.readdirSync("v11_packs").filter(f => /^v11_pack_\d+\.js$/.test(f)).sort();
  assert.ok(files.length >= 30, `expected >=30 packs, got ${files.length}`);
  let totalQ = 0;
  const bad = [];
  for (const f of files) {
    const code = fs.readFileSync(path.join("v11_packs", f), "utf8");
    const sb = { window: null, SL: { V11_PACKS: [] }, console };
    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(code, sb, { filename: f });
    for (const batch of sb.SL.V11_PACKS) {
      assert.ok(Array.isArray(batch), `${f}: batch is not array`);
      for (const item of batch) {
        totalQ++;
        if (!Array.isArray(item) || item.length < 6) { bad.push(`${f}: malformed tuple`); continue; }
        const [unitId, lv, qText, choices, expl, ans] = item;
        if (typeof qText !== "string" || !qText.trim()) bad.push(`${f}: u=${unitId} empty q`);
        if (!Array.isArray(choices) || choices.length !== 4 || choices.some(c => typeof c !== "string" || !c.trim())) {
          bad.push(`${f}: u=${unitId} bad choices`);
        }
        if (typeof ans !== "number" || ans < 0 || ans >= 4) bad.push(`${f}: u=${unitId} bad ans=${ans}`);
        if (typeof expl !== "string" || !expl.trim()) bad.push(`${f}: u=${unitId} empty expl`);
      }
    }
  }
  assert.strictEqual(bad.length, 0, `bad quiz items (${bad.length}): ${bad.slice(0, 5).join("; ")}`);
  console.log(`     -> Verified ${files.length} packs / ${totalQ.toLocaleString()} questions: 0 errors`);
});

check("5. 全 v10_packs/*.js 構文＆読み込みエラーゼロ確認", () => {
  const files = fs.readdirSync("v10_packs").filter(f => f.endsWith(".js")).sort();
  assert.ok(files.length > 0, "v10_packs empty");
  for (const f of files) {
    const code = fs.readFileSync(path.join("v10_packs", f), "utf8");
    new vm.Script(code, { filename: f });
  }
  console.log(`     -> Verified ${files.length} v10_packs files: syntax OK`);
});

check("6. 全 v11_packs/*.js に無保護 body+subtree MutationObserver が存在しない", () => {
  const files = fs.readdirSync("v11_packs").filter(f => f.endsWith(".js"));
  const bad = [];
  for (const f of files) {
    const lines = fs.readFileSync(path.join("v11_packs", f), "utf8").split(/\r?\n/);
    lines.forEach((l, i) => {
      if (/new\s+MutationObserver\s*\(/.test(l)) {
        const ctx = lines.slice(Math.max(0, i - 5), Math.min(lines.length, i + 25)).join("\n");
        if (/observe\s*\(\s*document\.body/.test(ctx) && /subtree\s*:\s*true/.test(ctx)) {
          if (!/(setTimeout|busy|Busy|raf|requestAnimationFrame|takeRecords|disconnect|timer|Timer|sched)/i.test(ctx)) {
            bad.push(`${f}:${i + 1}`);
          }
        }
      }
    });
  }
  assert.strictEqual(bad.length, 0, `unguarded observers: ${bad.join(", ")}`);
});

console.log(`=== Phase 117 Deep Audit VM Verification PASSED (${passed}/6) ===`);
