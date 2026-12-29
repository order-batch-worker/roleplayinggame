"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC_HTML = "index.html";
const OUT_HTML = "star_lineage_school_offline.html";

/* 構文検証＋安全フォールバック付き JS 軽量化（文字列・テンプレート・正規表現を保護） */
function stripCommentsAndIndent(code) {
  let out = "";
  let i = 0;
  const n = code.length;
  let state = "code"; // code | sq | dq | tpl | linec | blockc | regex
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
      if (ch === "/" && next === "/") {
        state = "linec";
        i += 2;
        continue;
      }
      if (ch === "/" && next === "*") {
        state = "blockc";
        out += " ";
        i += 2;
        continue;
      }
      if (ch === "'") { state = "sq"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === '"') { state = "dq"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === "`") { state = "tpl"; lineStart = false; out += ch; prevSig = ch; i++; continue; }
      if (ch === "/" && isRegexAllowedAfter(prevSig)) {
        state = "regex";
        inRegexClass = false;
        lineStart = false;
        out += ch;
        prevSig = ch;
        i++;
        continue;
      }
      if (ch === "\r") { i++; continue; }
      if (ch === "\n") {
        if (!lineStart) out += "\n";
        lineStart = true;
        prevSig = "\n";
        i++;
        continue;
      }
      if (lineStart && (ch === " " || ch === "\t")) {
        i++;
        continue;
      }
      lineStart = false;
      out += ch;
      if (ch !== " " && ch !== "\t") prevSig = ch;
      i++;
    } else if (state === "linec") {
      if (ch === "\n") {
        if (!lineStart) out += "\n";
        lineStart = true;
        prevSig = "\n";
        state = "code";
      }
      i++;
    } else if (state === "blockc") {
      if (ch === "*" && next === "/") {
        state = "code";
        i += 2;
      } else {
        if (ch === "\n" && !lineStart) {
          out += "\n";
          lineStart = true;
          prevSig = "\n";
        }
        i++;
      }
    } else if (state === "sq") {
      out += ch;
      if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === "'") { state = "code"; prevSig = "'"; }
      i++;
    } else if (state === "dq") {
      out += ch;
      if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === '"') { state = "code"; prevSig = '"'; }
      i++;
    } else if (state === "tpl") {
      out += ch;
      if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
      if (ch === "`") { state = "code"; prevSig = "`"; }
      i++;
    } else if (state === "regex") {
      out += ch;
      if (ch === "\\" && i + 1 < n) { out += code[i + 1]; i += 2; continue; }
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
      return { code: compacted, rawBytes: Buffer.byteLength(safeRaw, "utf8"), outBytes: Buffer.byteLength(compacted, "utf8"), compacted: true };
    }
  } catch (_) { void _; }
  return { code: safeRaw, rawBytes: Buffer.byteLength(safeRaw, "utf8"), outBytes: Buffer.byteLength(safeRaw, "utf8"), compacted: false };
}

if (!fs.existsSync(SRC_HTML)) {
  console.error("[ERROR] index.html が見つかりません");
  process.exit(1);
}

let html = fs.readFileSync(SRC_HTML, "utf8");
/* Phase 194: Web専用バンドル・SWブロックを除き、ソース<template>ラッパーを解除 */
html = html.replace(/<!-- SL_WEB_BUNDLE_START -->[\s\S]*?<!-- SL_WEB_BUNDLE_END -->\s*/g, "");
html = html.replace(/<template\s+id="sl-source-pack-manifest">\s*/gi, "").replace(/\s*<\/template>/gi, "");
const STATS_TOKEN = "/*__SL_BUNDLE_BUILD_STATS__*/";

const offlineHeadPatch = `<script>
(function(){
  window.SL = window.SL || {};
  window.SL._isSchoolOfflineBundle = true;
  window.SL._bootPerfStart = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  window.SL._bundleBuildStats = ${STATS_TOKEN};
})();
</script>
`;

if (html.includes("</head>")) {
  html = html.replace("</head>", () => offlineHeadPatch + "</head>");
}

let inlinedCount = 0;
let inlineRawBytes = 0;
let inlineOutBytes = 0;
let lazyRawBytes = 0;
let lazyOutBytes = 0;
let lazyPackCount = 0;
const missingFiles = [];
const fileStats = [];

html = html.replace(
  /<script\b([^>]*?)\s+src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
  (full, pre, rawSrc) => {
    if (/^https?:\/\//i.test(rawSrc)) return full;
    const relPath = rawSrc.split("?")[0];
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) {
      missingFiles.push(relPath);
      return full;
    }
    const jsCode = fs.readFileSync(absPath, "utf8");
    const res = compactJsSafe(jsCode, relPath);
    inlineRawBytes += res.rawBytes;
    inlineOutBytes += res.outBytes;
    inlinedCount++;
    fileStats.push({ file: relPath, bytes: res.outBytes });
    return `<script data-bundled-file="${relPath}">\n${res.code}\n</script>`;
  }
);

const packListM = html.match(/var PACK_LIST\s*=\s*(\[[^\]]+\]);/);
if (packListM) {
  let packList = [];
  try {
    packList = JSON.parse(packListM[1]);
  } catch (e) {
    console.error("[ERROR] PACK_LIST の解析に失敗しました:", e.message);
    process.exit(1);
  }
  const packTags = [];
  for (const relPath of packList) {
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) {
      missingFiles.push(relPath);
      continue;
    }
    const jsCode = fs.readFileSync(absPath, "utf8");
    const res = compactJsSafe(jsCode, relPath);
    packTags.push(`<script type="application/x-sl-pack" data-pack-src="${relPath}">\n${res.code}\n</script>`);
    lazyRawBytes += res.rawBytes;
    lazyOutBytes += res.outBytes;
    lazyPackCount++;
    fileStats.push({ file: relPath, bytes: res.outBytes });
  }
  const closeBodyTag = "</bo" + "dy>";
  if (packTags.length > 0) { const idx = html.lastIndexOf(closeBodyTag); if (idx >= 0) html = html.slice(0, idx) + "\n" + packTags.join("\n") + "\n" + html.slice(idx); }
}

if (missingFiles.length > 0) {
  console.error("[ERROR] 埋め込み対象ファイルが見つかりません:", missingFiles);
  process.exit(1);
}

const rawBytes = inlineRawBytes + lazyRawBytes;
const compactedBytes = inlineOutBytes + lazyOutBytes;
const savedBytes = Math.max(0, rawBytes - compactedBytes);
const savedPct = rawBytes > 0 ? Math.round((savedBytes / rawBytes) * 1000) / 10 : 0;
const topPacks = fileStats.slice().sort((a, b) => b.bytes - a.bytes).slice(0, 5);
const bundleStats = {
  edition: "school-main-offline",
  rawBytes, compactedBytes, savedBytes, savedPct,
  inlinedCount, lazyPackCount, topPacks
};
html = html.replace(STATS_TOKEN, () => JSON.stringify(bundleStats));

/* Phase 151 Offline CSP */
html = html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i, () => "<meta http-equiv=\"Content-Security-Policy\" data-sl-csp=\"rpg-offline\" content=\"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'none'; frame-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none';\">");
fs.writeFileSync(OUT_HTML, html, "utf8");

const outHtml = fs.readFileSync(OUT_HTML, "utf8");
const remainSrcs = [...outHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
const scriptBlocks = [...outHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);

let syntaxErrors = 0;
scriptBlocks.forEach((m, idx) => {
  const tagAttr = m[1] || "";
  const fileM = tagAttr.match(/data-(?:bundled-file|pack-src)="([^"]+)"/);
  const label = fileM ? fileM[1] : `${OUT_HTML}#inline_${idx}`;
  try {
    new vm.Script(m[2], { filename: label });
  } catch (e) {
    syntaxErrors++;
    console.error(`[SYNTAX ERROR] ${label}:`, e.message);
  }
});

const outBytes = fs.statSync(OUT_HTML).size;
console.log("================ 学校端末向けオフライン1ファイル版（高速起動＆軽量化対応）検証 ================");
console.log(`出力ファイル         : ${OUT_HTML}`);
console.log(`ファイルサイズ       : ${(outBytes / 1024 / 1024).toFixed(2)} MB (JS削減 ${(savedBytes / 1024).toFixed(1)} KB / -${savedPct}%)`);
console.log(`即時インラインJS数   : ${inlinedCount} ファイル`);
console.log(`遅延展開パック数     : ${lazyPackCount} ファイル`);
console.log(`内訳(即時JS/遅延Pack): ${(inlineOutBytes / 1024 / 1024).toFixed(2)} MB / ${(lazyOutBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`残存外部script src   : ${remainSrcs.length} 件`);
console.log(`構文検証ブロック数   : ${scriptBlocks.length} ブロック / エラー: ${syntaxErrors} 件`);
console.log("===============================================================================================");

if (remainSrcs.length > 0 || syntaxErrors > 0 || inlinedCount === 0 || lazyPackCount !== 35) {
  process.exit(1);
}
