import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  } else {
    console.log(`  [PASS] ${msg}`);
  }
}

console.log("=== Phase 157: シェル厳格化・pre-commit Bidi遮断・共有端末ワイプ・招待URL境界検証 ===");

// 1. 全シェルスクリプト4本: set -euo pipefail & bash -n 構文OK
const shFiles = [
  "deploy_github_pages.sh",
  "scripts/install_security_hooks.sh",
  "scripts/release_all_editions.sh",
  "tools/kanji_filter/run_kanji_filter.sh"
];
for (const rel of shFiles) {
  const full = path.join(ROOT, rel);
  const src = fs.readFileSync(full, "utf8");
  assert(/set\s+-euo\s+pipefail/.test(src), `${rel}: set -euo pipefail が設定されている`);
  let syntaxOk = true;
  try { execFileSync("bash", ["-n", full], { stdio: "pipe" }); } catch (_) { syntaxOk = false; }
  assert(syntaxOk, `${rel}: bash -n 構文チェック合格`);
}

// 2. install_security_hooks.sh: NUL区切り安全走査 & Bidi制御文字ブロック実装確認
const hookSrc = fs.readFileSync(path.join(ROOT, "scripts/install_security_hooks.sh"), "utf8");
assert(
  hookSrc.includes("--diff-filter=ACM -z") && hookSrc.includes("read -r -d") && hookSrc.includes("202A"),
  "install_security_hooks.sh に NUL区切り安全走査と Bidi/Trojan Source 遮断が実装されている"
);

// 3. 変更JS2ファイルに禁止リテラル閉じタグ 0件
const forbiddenRe = new RegExp("<\\/(?:" + "script|body|html)>", "i");
for (const rel of ["v11_packs/v24_security_defense_in_depth.js", "v11_packs/v12_mp_transport.js"]) {
  const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert(!forbiddenRe.test(s), `${rel}: 禁止リテラル閉じタグ 0件`);
}

// 4. V24 secureWipeAllLocalData VM検証（localStorage + sessionStorage + IndexedDB動的列挙 + Cache Storage）
const v24Src = fs.readFileSync(path.join(ROOT, "v11_packs/v24_security_defense_in_depth.js"), "utf8");
const sbV24 = {
  window: { SL: {}, location: { protocol: "https:", hostname: "example.com" } },
  document: { readyState: "complete", addEventListener() {}, querySelectorAll: () => [] },
  console, Date, Math, JSON, Object, Array, RegExp, String, Number, Boolean, Error, Promise
};
sbV24.window.window = sbV24.window;
sbV24.SL = sbV24.window.SL;
sbV24.globalThis = sbV24;
vm.runInNewContext(v24Src, sbV24);
const V24 = sbV24.window.SL.V24SecurityDefense;

const lsMap = new Map([["sl_save", "1"], ["sl_note", "2"]]);
let ssCleared = false;
const deletedDbs = [];
const deletedCaches = [];
const wipeRes = await V24.secureWipeAllLocalData({
  localStorage: {
    get length() { return lsMap.size; },
    key(i) { return Array.from(lsMap.keys())[i] ?? null; },
    removeItem(k) { lsMap.delete(k); }
  },
  sessionStorage: { clear() { ssCleared = true; } },
  indexedDB: {
    databases: async () => [{ name: "StarLineageSaveDB_v4" }, { name: "ExtraCustomSchoolDB_v9" }],
    deleteDatabase(name) {
      deletedDbs.push(name);
      const req = {};
      Promise.resolve().then(() => { if (typeof req.onsuccess === "function") req.onsuccess(); });
      return req;
    }
  },
  caches: {
    keys: async () => ["sl-cache-v1", "sl-runtime-v2"],
    delete: async (k) => { deletedCaches.push(k); return true; }
  }
});
assert(
  wipeRes.ok === true && wipeRes.removedLocalStorageKeys === 2 && ssCleared,
  "secureWipeAllLocalData が localStorage & sessionStorage を完全消去"
);
assert(
  wipeRes.deletedDatabases === 4 && deletedDbs.includes("ExtraCustomSchoolDB_v9"),
  `secureWipeAllLocalData が既知DB＋動的列挙DBを全消去 (削除数=${wipeRes.deletedDatabases})`
);
assert(
  wipeRes.deletedCaches === 2 && deletedCaches.includes("sl-cache-v1"),
  `secureWipeAllLocalData が Cache Storage を全消去 (削除数=${wipeRes.deletedCaches})`
);

// 5. v12_mp_transport.js: validateFirebaseConfig / parseInviteFromUrl 境界テスト
const mpSrc = fs.readFileSync(path.join(ROOT, "v11_packs/v12_mp_transport.js"), "utf8");
const sbMp = {
  window: { SL: { V24SecurityDefense: V24 }, location: { hash: "", search: "", origin: "https://example.com", pathname: "/" } },
  document: { createElement: () => ({}), head: { appendChild() {} }, addEventListener() {} },
  URLSearchParams,
  atob: (s) => Buffer.from(s, "base64").toString("binary"),
  btoa: (s) => Buffer.from(s, "binary").toString("base64"),
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  console, Date, Math, JSON, Object, Array, RegExp, String, Number, Boolean, Error, Promise
};
sbMp.window.window = sbMp.window;
sbMp.SL = sbMp.window.SL;
sbMp.globalThis = sbMp;
vm.runInNewContext(mpSrc, sbMp);
const MP = sbMp.window.SL.MP.Transport;

const validCfg = MP.validateFirebaseConfig(JSON.stringify({
  databaseURL: "https://demo-school.firebasedatabase.app/",
  projectId: "demo-school",
  apiKey: "bad\u0007ctrl"
}));
assert(
  validCfg && validCfg.databaseURL === "https://demo-school.firebasedatabase.app" && validCfg.projectId === "demo-school" && !("apiKey" in validCfg),
  "validateFirebaseConfig が正当URL許可・制御文字入りフィールド拒否を実施"
);
const protoRes = MP.validateFirebaseConfig('{"databaseURL":"https://demo-school.firebasedatabase.app","__proto__":{"polluted":true}}');
assert(
  protoRes === null && !({}.polluted),
  "validateFirebaseConfig が __proto__ 混入JSON（Prototype Pollution）を完全遮断"
);
assert(
  MP.validateFirebaseConfig("https://evil.example.com") === null,
  "validateFirebaseConfig が非Firebaseドメインを拒否"
);
assert(
  MP.validateFirebaseConfig("{" + "a".repeat(5000) + "}") === null,
  "validateFirebaseConfig が 4KB 超の巨大入力を拒否"
);
const hugeInvite = MP.parseInviteFromUrl("#mp_room=234567&mp_mode=firebase&mp_fb=" + "A".repeat(4200));
assert(
  hugeInvite && hugeInvite.roomCode === "234567" && hugeInvite.firebaseConfig === null,
  "parseInviteFromUrl が 4KB 超の巨大 mp_fb パラメータを安全に無視"
);

// 6. SECURITY.md に Phase 157 が追記されていること
const secText = fs.readFileSync(path.join(ROOT, "SECURITY.md"), "utf8");
assert(secText.includes("Phase 157"), "SECURITY.md に Phase 157 記録が追記されている");

if (failures.length > 0) {
  console.error(`\n[PHASE 157 FAILED] ${failures.length}件の不備`);
  process.exit(1);
}
console.log("\n[PHASE 157 PASSED] 全項目合格");
