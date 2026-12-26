#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AST_AUDIT = path.join(__dirname, 'sec_ast_audit.mjs');
const TOOL_AUDIT = path.join(__dirname, 'sec_toolchain_audit.mjs');

const MUTATION_CASES = [
  { name: 'JSブラケット定数連結DOMシンク', script: AST_AUDIT, file: 'app.js', code: "const el = document.body; el['inner' + 'HTML'] = userInput;\n", expectRule: 'JS_INDIRECT_DOM_SINK' },
  { name: 'AI特有のFail-open（空catch）', script: AST_AUDIT, file: 'validate.js', code: "function v(x){ try { JSON.parse(x); } catch (e) {} }\n", expectRule: 'AI_FAIL_OPEN_EMPTY_CATCH' },
  { name: 'AI特有の正規表現HTMLタグ除去', script: AST_AUDIT, file: 'sanitize.js', code: "const clean = s => s.replace(/<[^>]*>/g, '');\n", expectRule: 'AI_BROKEN_REGEX_SANITIZER' },
  { name: 'HTML <meta> CSP の frame-ancestors 誤設定', script: AST_AUDIT, file: 'index.html', code: `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'">\n`, expectRule: 'HTML_META_CSP_IGNORED_DIRECTIVE' },
  { name: 'WHATWG URL 制御文字バイパス', script: AST_AUDIT, file: 'link.js', code: "const u = 'java\\tscript:alert(1)';\n", expectRule: 'JS_DANGEROUS_URL_SCHEME' },
  { name: 'Bash 算術展開インジェクション', script: TOOL_AUDIT, file: 'deploy.sh', code: "#!/usr/bin/env bash\nset -euo pipefail\nx=$(( $USER_INPUT + 1 ))\n", expectRule: 'BASH_ARITH_INJECTION' },
  { name: 'Python os.path.join 境界漏れ', script: TOOL_AUDIT, file: 'convert.py', code: "import os, re\np = os.path.join('/safe', user_path)\nre.match(r'^[a-z]+$', name)\n", expectRule: 'PY_OS_PATH_JOIN_NO_BOUNDARY' },
  { name: 'Node.js startsWith プレフィックス誤認', script: TOOL_AUDIT, file: 'scripts/build.mjs', code: "if (resolved.startsWith(baseDir)) {}\n", expectRule: 'NODE_PATH_PREFIX_BYPASS' },
  { name: 'Trojan Source Bidi制御文字混入', script: TOOL_AUDIT, file: 'data.json', code: '{"note": "ok\u202Eevil"}\n', expectRule: 'UNICODE_BIDI_TROJAN' },
];

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-mutation-'));
let failed = 0;

try {
  for (const tc of MUTATION_CASES) {
    const caseDir = fs.mkdtempSync(path.join(tmpRoot, 'case-'));
    const fullPath = path.join(caseDir, tc.file);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, tc.code, 'utf8');

    const res = spawnSync(process.execPath, [tc.script, caseDir], { shell: false, encoding: 'utf8' });
    const output = `${res.stdout || ''}\n${res.stderr || ''}`;
    if (res.status !== 0 && output.includes(tc.expectRule)) {
      console.log(`[PASS] 陰性検知OK: ${tc.name} -> ${tc.expectRule}`);
    } else {
      failed++;
      console.error(`[FAIL] 見逃し発生: ${tc.name} (期待: ${tc.expectRule}, status=${res.status})`);
      console.error(output);
    }
  }

  const cleanDir = fs.mkdtempSync(path.join(tmpRoot, 'clean-'));
  fs.mkdirSync(path.join(cleanDir, 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(cleanDir, 'index.html'),
    `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'"></head><body></body></html>\n`);
  fs.writeFileSync(path.join(cleanDir, 'app.js'),
    `// コメント内の innerHTML や ev` + `al() は誤検知されないこと\nexport function render(el, txt) { el.textContent = String(txt); }\n`);
  fs.writeFileSync(path.join(cleanDir, 'scripts', 'safe.sh'),
    `#!/usr/bin/env bash\nset -euo pipefail\nIFS=$'\\n\\t'\nprintf '%s\\n' "ok"\n`);

  for (const script of [AST_AUDIT, TOOL_AUDIT]) {
    const res = spawnSync(process.execPath, [script, cleanDir], { shell: false, encoding: 'utf8' });
    if (res.status === 0) {
      console.log(`[PASS] 正常コード誤検知ゼロ: ${path.basename(script)}`);
    } else {
      failed++;
      console.error(`[FAIL] 正常コード誤検知: ${path.basename(script)}\n${res.stderr}`);
    }
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

if (failed > 0) process.exit(1);
console.log('[PASS] 全ミューテーション陰性テスト・誤検知ゼロ検証に合格');
