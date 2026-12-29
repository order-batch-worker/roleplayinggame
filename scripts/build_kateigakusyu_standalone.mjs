import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const SRC_ROOT = process.cwd();
const OUT_ROOT = path.join(os.homedir(), "kateigakusyu");
const HOME_HTML_SRC = path.join(SRC_ROOT, "home_study", "index.html");
const HOME_OFF_SRC = path.join(SRC_ROOT, "star_lineage_home_study_offline.html");
const MANIFEST_SRC = path.join(SRC_ROOT, "manifest.webmanifest");

if (!fs.existsSync(HOME_HTML_SRC)) {
  console.error("[ERROR] home_study/index.html がありません。");
  process.exit(1);
}

fs.mkdirSync(OUT_ROOT, { recursive: true });
for (const dir of ["v10_packs", "v11_packs", "web_bundles"]) {
  fs.rmSync(path.join(OUT_ROOT, dir), { recursive: true, force: true });
}

// 1. ../v10_packs/・../v11_packs/・../manifest.webmanifest をルート直下パスへ変換
let html = fs.readFileSync(HOME_HTML_SRC, "utf8");
html = html.replace(/(["'])\.\.\/((?:v10_packs|v11_packs|web_bundles)\/)/g, "$1$2");
html = html.replace(/(["'])\.\.\/manifest\.webmanifest\1/g, "$1manifest.webmanifest$1");
html = html.replace(
  'window.SL._APP_EDITION = "home-study-standalone";',
  'window.SL._APP_EDITION = "home-study-standalone";\n  window.SL._STANDALONE_REPO = "kateigakusyu";'
);

// 2. 参照しているローカル script & PACK_LIST のみをコピー
const neededRelPaths = new Set();
for (const m of html.matchAll(/<script\b[^>]*?\ssrc=["']([^"']+)["']/gi)) {
  const raw = m[1];
  if (/^https?:\/\//i.test(raw)) continue;
  neededRelPaths.add(raw.split("?")[0]);
}
const packM = html.match(/var PACK_LIST\s*=\s*(\[[^\]]+\]);/);
if (!packM) throw new Error("PACK_LIST が見つかりません");
for (const p of JSON.parse(packM[1])) neededRelPaths.add(p);
for (const m of html.matchAll(/["']((?:web_bundles|v11_packs)\/[^"'?]+\.js)(?:\?[^"']*)?["']/gi)) {
  neededRelPaths.add(m[1]);
}

let copied = 0;
const missing = [];
for (const rel of neededRelPaths) {
  const srcAbs = path.join(SRC_ROOT, rel);
  const dstAbs = path.join(OUT_ROOT, rel);
  if (!fs.existsSync(srcAbs)) {
    missing.push(rel);
    continue;
  }
  fs.mkdirSync(path.dirname(dstAbs), { recursive: true });
  fs.copyFileSync(srcAbs, dstAbs);
  copied++;
}
if (missing.length > 0) {
  console.error("[ERROR] コピー対象が欠損しています:", missing);
  process.exit(1);
}

const remainParentRefs = [...html.matchAll(/["']\.\.\/[^"']+["']/g)].map(m => m[0]);
if (remainParentRefs.length > 0) {
  console.error("[ERROR] 未解決の ../ 参照が残っています:", remainParentRefs);
  process.exit(1);
}

fs.writeFileSync(path.join(OUT_ROOT, "index.html"), html, "utf8");
const HOME_SW_SRC = path.join(SRC_ROOT, "home_study", "sw.js");
if (fs.existsSync(HOME_SW_SRC)) {
  let sw = fs.readFileSync(HOME_SW_SRC, "utf8");
  sw = sw.replace(/(["'])\.\.\/((?:web_bundles|v11_packs|v10_packs)\/)/g, "$1./$2");
  sw = sw.replace(/(["'])\.\.\/manifest\.webmanifest\1/g, "$1./manifest.webmanifest$1");
  const swParent = [...sw.matchAll(/["']\.\.\/[^"']+["']/g)].map(m => m[0]);
  if (swParent.length > 0) {
    console.error("[ERROR] sw.js に未解決の ../ 参照が残っています:", swParent);
    process.exit(1);
  }
  fs.writeFileSync(path.join(OUT_ROOT, "sw.js"), sw, "utf8");
}
if (fs.existsSync(HOME_OFF_SRC)) {
  fs.copyFileSync(HOME_OFF_SRC, path.join(OUT_ROOT, "kateigakusyu_offline.html"));
}

let mfObj = {
  name: "星渡りの系譜 家庭学習アプリ",
  short_name: "家庭学習アプリ",
  start_url: "./",
  scope: "./",
  display: "standalone",
  background_color: "#0b1120",
  theme_color: "#0f172a"
};
if (fs.existsSync(MANIFEST_SRC)) {
  try {
    mfObj = Object.assign({}, JSON.parse(fs.readFileSync(MANIFEST_SRC, "utf8")), {
      name: "星渡りの系譜 家庭学習アプリ",
      short_name: "家庭学習アプリ",
      start_url: "./",
      scope: "./"
    });
  } catch (_) { void _; }
}
fs.writeFileSync(path.join(OUT_ROOT, "manifest.webmanifest"), JSON.stringify(mfObj, null, 2) + "\n", "utf8");
fs.writeFileSync(path.join(OUT_ROOT, ".nojekyll"), "", "utf8");
fs.writeFileSync(
  path.join(OUT_ROOT, "README.md"),
  [
    "# 星渡りの系譜 家庭学習アプリ（完全独立版）",
    "",
    "- 公開URL: https://order-batch-worker.github.io/kateigakusyu/",
    "- 1ファイルオフライン版: https://order-batch-worker.github.io/kateigakusyu/kateigakusyu_offline.html",
    `- 同梱JS/パック数: ${copied} ファイル（RPG本編・ミニゲーム・アイランド・教員管理機能は完全除外）`,
    `- 最終同期: ${new Date().toISOString()}`
  ].join("\n") + "\n",
  "utf8"
);

console.log(`[OK] 完全独立アプリ構築完了: ${OUT_ROOT}`);
console.log(`     index.html + packs(${copied} files) + manifest.webmanifest + kateigakusyu_offline.html`);
