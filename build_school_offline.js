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
})();
</script>
`;

if (html.includes("</head>")) {
  html = html.replace("</head>", () => offlineHeadPatch + "</head>");
}

let inlinedCount = 0;
const missingFiles = [];

// <script src="..."></script> を順番そのままインライン化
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
    // HTMLパーサが </script や <!-- で誤終了しないようエスケープ
    const safeJs = jsCode
      .replace(/<\/(script)/gi, "<\\/$1")
      .replace(/<!--/g, "<\\!--");
    inlinedCount++;
    return `<script data-bundled-file="${relPath}">\n${safeJs}\n</script>`;
  }
);

if (missingFiles.length > 0) {
  console.error("[ERROR] 埋め込み対象ファイルが見つかりません:", missingFiles);
  process.exit(1);
}

fs.writeFileSync(OUT_HTML, html, "utf8");

// --- 生成ファイルの検証 ---
const outHtml = fs.readFileSync(OUT_HTML, "utf8");
const remainSrcs = [...outHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
const scriptBlocks = [...outHtml.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .filter(m => !/\ssrc\s*=/.test(m[1] || "") && m[2].trim().length > 0);

let syntaxErrors = 0;
scriptBlocks.forEach((m, idx) => {
  const tagAttr = m[1] || "";
  const fileM = tagAttr.match(/data-bundled-file="([^"]+)"/);
  const label = fileM ? fileM[1] : `${OUT_HTML}#inline_${idx}`;
  try {
    new vm.Script(m[2], { filename: label });
  } catch (e) {
    syntaxErrors++;
    console.error(`[SYNTAX ERROR] ${label}:`, e.message);
  }
});

const outBytes = fs.statSync(OUT_HTML).size;
console.log("================ 学校端末向けオフライン1ファイル版 検証結果 ================");
console.log(`出力ファイル       : ${OUT_HTML}`);
console.log(`ファイルサイズ     : ${(outBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`インライン化JS数   : ${inlinedCount} ファイル`);
console.log(`残存外部script src : ${remainSrcs.length} 件`);
console.log(`構文検証ブロック数 : ${scriptBlocks.length} ブロック / エラー: ${syntaxErrors} 件`);
console.log("============================================================================");

if (remainSrcs.length > 0 || syntaxErrors > 0 || inlinedCount === 0) {
  process.exit(1);
}
