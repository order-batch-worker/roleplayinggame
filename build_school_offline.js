"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC_HTML = "index.html";
const OUT_HTML = "star_lineage_school_offline.html";

if (!fs.existsSync(SRC_HTML)) {
  console.error("[ERROR] index.html が見つかりません");
  process.exit(1);
}

let html = fs.readFileSync(SRC_HTML, "utf8");

// オフライン1ファイル版フラグ
const offlineHeadPatch = `<script>
(function(){
  window.SL = window.SL || {};
  window.SL._isSchoolOfflineBundle = true;
  window.SL._bootPerfStart = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
})();
</script>
`;

if (html.includes("</head>")) {
  html = html.replace("</head>", () => offlineHeadPatch + "</head>");
}

let inlinedCount = 0;
let inlineTotalBytes = 0;
let lazyTotalBytes = 0;
let lazyPackCount = 0;
const missingFiles = [];

// 1) 通常の <script src="..."></script> を順番そのままインライン化
html = html.replace(
  /<script\b([^>]*?)\s+src=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,
  (full, pre, rawSrc) => {
    if (/^https?:\/\//i.test(rawSrc)) {
      return full;
    }
    const relPath = rawSrc.split("?")[0];
    const absPath = path.resolve(relPath);
    if (!fs.existsSync(absPath)) {
      missingFiles.push(relPath);
      return full;
    }
    const jsCode = fs.readFileSync(absPath, "utf8");
    const safeJs = jsCode
      .replace(/<\/(script)/gi, "<\\/$1")
      .replace(/<!--/g, "<\\!--");
    inlineTotalBytes += Buffer.byteLength(safeJs, "utf8");
    inlinedCount++;
    return `<script data-bundled-file="${relPath}">\n${safeJs}\n</script>`;
  }
);

// 2) 遅延ローダーの PACK_LIST を検出し、実行をブロックしない type="application/x-sl-pack" として </body> 直前へ埋め込む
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
    const safeJs = jsCode
      .replace(/<\/(script)/gi, "<\\/$1")
      .replace(/<!--/g, "<\\!--");
    packTags.push(`<script type="application/x-sl-pack" data-pack-src="${relPath}">\n${safeJs}\n</script>`);
    lazyTotalBytes += Buffer.byteLength(safeJs, "utf8");
    lazyPackCount++;
  }
  if (packTags.length > 0 && html.includes("</body>")) {
    html = html.replace("</body>", () => "\n" + packTags.join("\n") + "\n</body>");
  }
}

if (missingFiles.length > 0) {
  console.error("[ERROR] 埋め込み対象ファイルが見つかりません:", missingFiles);
  process.exit(1);
}

fs.writeFileSync(OUT_HTML, html, "utf8");

// --- 生成ファイルの厳密検証 ---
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
console.log("================ 学校端末向けオフライン1ファイル版（高速起動対応）検証 ================");
console.log(`出力ファイル         : ${OUT_HTML}`);
console.log(`ファイルサイズ       : ${(outBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`即時インラインJS数   : ${inlinedCount} ファイル`);
console.log(`遅延展開パック数     : ${lazyPackCount} ファイル`);
console.log(`内訳(即時JS/遅延Pack): ${(inlineTotalBytes / 1024 / 1024).toFixed(2)} MB / ${(lazyTotalBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`残存外部script src   : ${remainSrcs.length} 件`);
console.log(`構文検証ブロック数   : ${scriptBlocks.length} ブロック / エラー: ${syntaxErrors} 件`);
console.log("=====================================================================================");

if (remainSrcs.length > 0 || syntaxErrors > 0 || inlinedCount === 0 || lazyPackCount !== 35) {
  process.exit(1);
}
