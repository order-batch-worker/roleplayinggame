"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const vm = require("vm");

const SRC_HTML = "index.html";
const OUT_DIR = "home_study";
const OUT_WEB_HTML = path.join(OUT_DIR, "index.html");
const OUT_OFFLINE_HTML = "star_lineage_home_study_offline.html";
const OUT_MANIFEST = path.join(OUT_DIR, "home_study_manifest.json");
const OUT_README = path.join(OUT_DIR, "README.md");
const SHELL_REL = "v11_packs/v18_home_study_standalone_shell.js";
const SHELL_ANCHOR_BASE = "v18_phase59_home_review_guardian_a4.js";
const SHELL_VERSION = 2;

const EXCLUDED_FILES = new Set([
  "v12_battle_se_ux.js", "v12_party_save_zoom.js", "v12_spell_crit_fx.js", "v12_party_ui.js",
  "v12_virtual_joystick.js", "v12_epic_field_bgm.js", "v12_enemy_hp_ui.js",
  "v12_mp_transport.js", "v12_mp_party.js", "v12_mp_exp.js", "v12_mp_battle.js",
  "v12_mp_field.js", "v12_mp_ui.js", "v12_mp_bridge.js",
  "v14_stages20_data.js", "v14_stages20_builder.js", "v14_balance_equip.js",
  "v16_event_fx.js", "v16_dq_catalog.js", "v14_inventory.js", "v14_party_release.js",
  "v12_stage_hint.js", "v14_hint_warp_fix.js", "v12_party_swap_ux.js",
  "v12_battle_avatars_fx.js", "v14_monster_avatars.js", "v14_choice_pos_fix.js", "v14_boss_defeat_hint.js",
  "v14_park_games_a.js", "v14_park_games_b.js", "v16_park_games_c.js", "v17_park_100_engine.js",
  "v17_mega_hub.js", "v17_jump_action_suite.js", "v17_puzzle_drop_rpg.js", "v17_puzzle_jelly_vs.js",
  "v17_hoshimon_league.js", "v17_craft_verse.js", "v18_megahub_rich_ext.js", "v18_megahub_retro_fx.js",
  "v18_fullscreen_battle_megahub_pro.js", "v16_login_gacha.js", "v16_animal_island.js",
  "v18_island_rich_ext.js", "v18_island_3d_pro.js", "v18_island_cozy_ux.js", "v18_island_slowlife_pro.js",
  "v16_epilogue.js", "v16_group_gather_chat.js", "v18_party_coffin_ux.js",
  "v18_story_living_world.js", "v18_story_battle_town_pro.js",
  "v15_3d_view.js", "v18_multi_enemy_battle.js", "v18_battle_cinematic_pro.js", "v19_poison_chain_fx.js", "v19_status_tactics.js", "v19_explore_growth.js", "v19_companion_synergy.js", "v19_p214_dq_systems.js", "v18_hero_skins_bonuses.js", "v19_retro_minigames100.js", "v19_retro100_ext_bgm_trophy.js"
]);

function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

function stripCommentsAndIndent(code) {
  let out = "";
  let i = 0;
  const n = code.length;
  let state = "code";
  let inRegexClass = false;
  let prevSig = "\n";
  let lineStart = true;

  function isRegexAllowedAfter(ch) {
    return ch === "" || "([{:;,=!&|?+-*%^~<>\n".includes(ch);
  }
  while (i < n) {
    const ch = code[i];
    const next = i + 1 < n ? code[i + 1] : "";
    if (state === "code") {
      if (ch === "/" && next === "/") { state = "linec"; i += 2; continue; }
      if (ch === "/" && next === "*") { state = "blockc"; out += " "; i += 2; continue; }
      if (ch === "'") { state = "sq"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === '"') { state = "dq"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === "`") { state = "tpl"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === "/" && isRegexAllowedAfter(prevSig)) { state = "regex"; inRegexClass = false; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === "\r") { i++; continue; }
      if (ch === "\n") { if (!lineStart) out += "\n"; lineStart = true; prevSig = "\n"; i++; continue; }
      if (lineStart && (ch === " " || ch === "\t")) { i++; continue; }
      lineStart = false; out += ch; if (ch !== " " && ch !== "\t") prevSig = ch; i++;
    } else if (state === "linec") {
      if (ch === "\n") { if (!lineStart) out += "\n"; lineStart = true; prevSig = "\n"; state = "code"; }
      i++;
    } else if (state === "blockc") {
      if (ch === "*" && next === "/") { state = "code"; i += 2; }
      else { if (ch === "\n" && !lineStart) { out += "\n"; lineStart = true; prevSig = "\n"; } i++; }
    } else if (state === "sq") {
      out += ch; if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === "'") { state = "code"; prevSig = "'"; }
      i++;
    } else if (state === "dq") {
      out += ch; if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === '"') { state = "code"; prevSig = '"'; }
      i++;
    } else if (state === "tpl") {
      out += ch; if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === "`") { state = "code"; prevSig = "`"; }
      i++;
    } else if (state === "regex") {
      out += ch; if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === "[") inRegexClass = true;
      else if (ch === "]") inRegexClass = false;
      else if (ch === "/" && !inRegexClass) { state = "code"; prevSig = "/"; }
      else if (ch === "\n") { state = "code"; lineStart = true; prevSig = "\n"; }
      i++;
    }
  }
  return out;
}

function compactJsSafe(rawCode, label) {
  const safeRaw = rawCode.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
  try {
    const compacted = stripCommentsAndIndent(rawCode)
      .replace(/<\/(script)/gi, "<\\/$1")
      .replace(/<!--/g, "<\\!--");
    if (compacted.length > 0 && compacted.length <= safeRaw.length) {
      new vm.Script(compacted, { filename: label + "#compact" });
      return { code: compacted, rawBytes: Buffer.byteLength(safeRaw, "utf8"), outBytes: Buffer.byteLength(compacted, "utf8") };
    }
  } catch (_) { void _; }
  return { code: safeRaw, rawBytes: Buffer.byteLength(safeRaw, "utf8"), outBytes: Buffer.byteLength(safeRaw, "utf8") };
}

if (!fs.existsSync(SRC_HTML)) {
  console.error("[ERROR] index.html が見つかりません");
  process.exit(1);
}
if (!fs.existsSync(SHELL_REL)) {
  console.error("[ERROR] 家庭学習シェルが見つかりません:", SHELL_REL);
  process.exit(1);
}
fs.mkdirSync(OUT_DIR, { recursive: true });

const baseHtml = fs.readFileSync(SRC_HTML, "utf8");
const STATS_TOKEN = "/*__SL_HOME_BUNDLE_BUILD_STATS__*/";
const headFlag = `<script>
(function(){
  window.SL = window.SL || {};
  window.SL._HOME_STUDY_ONLY = true;
  window.SL._APP_EDITION = "home-study-standalone";
  window.SL._bootPerfStart = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
})();
</script>
`;
const offlineFlag = `<script>
(function(){
  window.SL = window.SL || {};
  window.SL._HOME_STUDY_ONLY = true;
  window.SL._isHomeStudyOfflineBundle = true;
  window.SL._APP_EDITION = "home-study-standalone";
  window.SL._bundleBuildStats = ${STATS_TOKEN};
})();
</script>
`;

const keptFiles = [];
const excludedFound = [];
const missingFiles = [];
let shellInjectedWeb = false;
let shellInjectedOff = false;

/* Phase 194: Webバンドルマニフェスト読込 */
const WEB_BUNDLE_MANIFEST_PATH = path.resolve("web_bundles/web_bundle_manifest.json");
const webBundleManifest = fs.existsSync(WEB_BUNDLE_MANIFEST_PATH) ? JSON.parse(fs.readFileSync(WEB_BUNDLE_MANIFEST_PATH, "utf8")) : null;
const SL_HOME_WEB_BUNDLE_TOKEN = "<!-- __SL_HOME_WEB_BUNDLE_TOKEN__ -->";

/* 1) Web版 home_study/index.html */
let webHtml = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, "<title>星渡りの系譜 家庭学習エディション（探究・復習・ポートフォリオ専用）</title>");
webHtml = webHtml.replace(/<!-- SL_WEB_BUNDLE_START -->[\s\S]*?<!-- SL_WEB_BUNDLE_END -->/, () => SL_HOME_WEB_BUNDLE_TOKEN);
webHtml = webHtml.replace(/manifest\.webmanifest/g, "../manifest.webmanifest");
if (webHtml.includes("</head>")) webHtml = webHtml.replace("</head>", () => headFlag + "</head>");

webHtml = webHtml.replace(
  /<script\b([^>]*?)\s+src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
  (full, pre, rawSrc) => {
    if (/^https?:\/\//i.test(rawSrc)) return full;
    const relPath = rawSrc.split("?")[0];
    const base = path.basename(relPath);
    if (EXCLUDED_FILES.has(base)) {
      excludedFound.push(relPath);
      return "";
    }
    if (!fs.existsSync(path.resolve(relPath))) {
      missingFiles.push(relPath);
      return "";
    }
    keptFiles.push(relPath);
    const qs = rawSrc.includes("?") ? rawSrc.slice(rawSrc.indexOf("?")) : "";
    const outTag = `<script src="../${relPath}${qs}"></script>`;
    if (base === SHELL_ANCHOR_BASE) {
      shellInjectedWeb = true;
      return `${outTag}\n<script src="../${SHELL_REL}?v=${SHELL_VERSION}"></script>`;
    }
    return outTag;
  }
);
webHtml = webHtml.replace(/var PACK_LIST\s*=\s*(\[[^\]]+\]);/, (m, jsonStr) => {
  const arr = JSON.parse(jsonStr).map(p => "../" + p);
  return `var PACK_LIST = ${JSON.stringify(arr)};`;
});
/* Phase 151 Home Study CSP */
webHtml = webHtml.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i, () => "<meta http-equiv=\"Content-Security-Policy\" data-sl-csp=\"home-study-web\" content=\"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self'; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://cdn.jsdelivr.net; object-src 'none'; base-uri 'none'; form-action 'none';\">");
if (webHtml.includes(SL_HOME_WEB_BUNDLE_TOKEN)) {
  const hsLoader = webBundleManifest && webBundleManifest.homeStudy ? webBundleManifest.homeStudy.loaderHtml : "";
  webHtml = webHtml.replace(SL_HOME_WEB_BUNDLE_TOKEN, () => hsLoader);
}
fs.writeFileSync(OUT_WEB_HTML, webHtml, "utf8");

/* 2) 完全オフライン1ファイル版 star_lineage_home_study_offline.html */
let offHtml = baseHtml.replace(/<title>[\s\S]*?<\/title>/i, "<title>星渡りの系譜 家庭学習エディション（完全オフライン版）</title>");
offHtml = offHtml.replace(/<!-- SL_WEB_BUNDLE_START -->[\s\S]*?<!-- SL_WEB_BUNDLE_END -->\s*/g, "");
offHtml = offHtml.replace(/<template\s+id="sl-source-pack-manifest">\s*/gi, "").replace(/\s*<\/template>/gi, "");
if (offHtml.includes("</head>")) offHtml = offHtml.replace("</head>", () => offlineFlag + "</head>");

let inlinedCount = 0;
let inlineRawBytes = 0;
let inlineOutBytes = 0;
const fileStats = [];

offHtml = offHtml.replace(
  /<script\b([^>]*?)\s+src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
  (full, pre, rawSrc) => {
    if (/^https?:\/\//i.test(rawSrc)) return full;
    const relPath = rawSrc.split("?")[0];
    const base = path.basename(relPath);
    if (EXCLUDED_FILES.has(base)) return "";
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) return "";
    const res = compactJsSafe(fs.readFileSync(absPath, "utf8"), relPath);
    inlineRawBytes += res.rawBytes;
    inlineOutBytes += res.outBytes;
    inlinedCount++;
    fileStats.push({ file: relPath, bytes: res.outBytes });
    let chunk = `<script data-bundled-file="${relPath}">\n${res.code}\n</script>`;
    if (base === SHELL_ANCHOR_BASE) {
      const shRes = compactJsSafe(fs.readFileSync(path.resolve(SHELL_REL), "utf8"), SHELL_REL);
      inlineRawBytes += shRes.rawBytes;
      inlineOutBytes += shRes.outBytes;
      inlinedCount++;
      shellInjectedOff = true;
      fileStats.push({ file: SHELL_REL, bytes: shRes.outBytes });
      chunk += `\n<script data-bundled-file="${SHELL_REL}">\n${shRes.code}\n</script>`;
    }
    return chunk;
  }
);

let lazyPackCount = 0;
let lazyRawBytes = 0;
let lazyOutBytes = 0;
const packListM = offHtml.match(/var PACK_LIST\s*=\s*(\[[^\]]+\]);/);
if (packListM) {
  const packList = JSON.parse(packListM[1]);
  const packTags = [];
  for (const relPath of packList) {
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) {
      missingFiles.push(relPath);
      continue;
    }
    const res = compactJsSafe(fs.readFileSync(absPath, "utf8"), relPath);
    packTags.push(`<script type="application/x-sl-pack" data-pack-src="${relPath}">\n${res.code}\n</script>`);
    lazyRawBytes += res.rawBytes;
    lazyOutBytes += res.outBytes;
    lazyPackCount++;
    fileStats.push({ file: relPath, bytes: res.outBytes });
  }
  const closeBodyTag = "</bo" + "dy>";
  if (packTags.length > 0) { const idx = offHtml.lastIndexOf(closeBodyTag); if (idx >= 0) offHtml = offHtml.slice(0, idx) + "\n" + packTags.join("\n") + "\n" + offHtml.slice(idx); }
}
if (missingFiles.length > 0 || !shellInjectedWeb || !shellInjectedOff) {
  console.error("[ERROR] 欠損またはシェル注入失敗:", { missingFiles, shellInjectedWeb, shellInjectedOff });
  process.exit(1);
}

const rawBytes = inlineRawBytes + lazyRawBytes;
const compactedBytes = inlineOutBytes + lazyOutBytes;
const savedBytes = Math.max(0, rawBytes - compactedBytes);
const savedPct = rawBytes > 0 ? Math.round((savedBytes / rawBytes) * 1000) / 10 : 0;
const topPacks = fileStats.slice().sort((a, b) => b.bytes - a.bytes).slice(0, 5);
const bundleStats = {
  edition: "home-study-standalone-offline",
  rawBytes, compactedBytes, savedBytes, savedPct,
  inlinedCount, lazyPackCount, topPacks
};
offHtml = offHtml.replace(STATS_TOKEN, () => JSON.stringify(bundleStats));
offHtml = offHtml.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i, () => "<meta http-equiv=\"Content-Security-Policy\" data-sl-csp=\"home-study-offline\" content=\"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'none'; frame-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none';\">");
fs.writeFileSync(OUT_OFFLINE_HTML, offHtml, "utf8");

/* 3) 構文＆除外＆外部依存検証 */
const remainSrcs = [...offHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
const scriptBlocks = [...offHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);
let syntaxErrors = 0;
scriptBlocks.forEach((m, idx) => {
  const attr = m[1] || "";
  const fileM = attr.match(/data-(?:bundled-file|pack-src)="([^"]+)"/);
  const label = fileM ? fileM[1] : `${OUT_OFFLINE_HTML}#inline_${idx}`;
  try {
    new vm.Script(m[2], { filename: label });
  } catch (e) {
    syntaxErrors++;
    console.error(`[SYNTAX ERROR] ${label}:`, e.message);
  }
});

const leakedInWeb = [...EXCLUDED_FILES].filter(f => webHtml.includes("/" + f));
const leakedInOff = [...EXCLUDED_FILES].filter(f => offHtml.includes('data-bundled-file="v11_packs/' + f + '"'));

/* 4) マニフェスト＆README 出力 */
const uniqueKept = [...new Set(keptFiles.concat([SHELL_REL]))].sort();
const sourceHashes = {};
for (const rel of uniqueKept) {
  sourceHashes[rel] = sha256File(path.resolve(rel));
}
const manifest = {
  schema: "SL_HOME_STUDY_MANIFEST_V2",
  edition: "home-study-standalone",
  shellVersion: SHELL_VERSION,
  generatedAt: new Date().toISOString(),
  sourceIndexSha256: sha256File(path.resolve(SRC_HTML)),
  webHtml: OUT_WEB_HTML,
  webHtmlSha256: sha256File(path.resolve(OUT_WEB_HTML)),
  offlineHtml: OUT_OFFLINE_HTML,
  offlineHtmlSha256: sha256File(path.resolve(OUT_OFFLINE_HTML)),
  keptCount: uniqueKept.length,
  excludedCount: excludedFound.length,
  lazyPackCount: lazyPackCount,
  bundleStats: bundleStats,
  sourceHashes: sourceHashes
};
fs.writeFileSync(OUT_MANIFEST, JSON.stringify(manifest, null, 2) + "\n", "utf8");
fs.writeFileSync(OUT_README, [
  "# 星渡りの系譜 家庭学習エディション（自動派生ビルド v2）",
  "",
  "このディレクトリおよび `star_lineage_home_study_offline.html` は、本体アプリの家庭学習機能のみを抽出・軽量化して自動生成した別アプリです。",
  "",
  "- **Web配信版**: `home_study/index.html`（親ディレクトリの `v11_packs/`・`v10_packs/` を参照）",
  "- **完全オフライン1ファイル版**: `star_lineage_home_study_offline.html`",
  "- **再生成コマンド**: `node build_home_study_app.js`",
  "",
  "## 同期運用ルール",
  "本体アプリの家庭学習関連JSを修正した際は、必ず `node build_home_study_app.js` を再実行してください。",
  "`node scripts/audit_release_preflight.mjs` の Check 10・11 が SHA-256 同期と軽量化整合を自動検証します。",
  ""
].join("\n"), "utf8");

const outBytes = fs.statSync(OUT_OFFLINE_HTML).size;
console.log("================ 家庭学習専用エディション 自動派生ビルド v2 検証 ================");
console.log(`Web版出力            : ${OUT_WEB_HTML}`);
console.log(`オフライン1ファイル版: ${OUT_OFFLINE_HTML} (${(outBytes / 1024 / 1024).toFixed(2)} MB / JS削減 ${(savedBytes / 1024).toFixed(1)} KB / -${savedPct}%)`);
console.log(`同梱JS / 除外JS      : ${inlinedCount} 件 / ${excludedFound.length} 件`);
console.log(`遅延展開クイズパック : ${lazyPackCount} ファイル (${(lazyOutBytes / 1024 / 1024).toFixed(2)} MB)`);
console.log(`残存外部script src   : ${remainSrcs.length} 件 / 構文エラー: ${syntaxErrors} 件`);
console.log(`除外漏れ(Web/Offline): ${leakedInWeb.length} / ${leakedInOff.length}`);
console.log(`同期マニフェスト     : ${OUT_MANIFEST}`);
console.log("=================================================================================");

if (remainSrcs.length > 0 || syntaxErrors > 0 || leakedInWeb.length > 0 || leakedInOff.length > 0 || lazyPackCount !== 35) {
  process.exit(1);
}
