#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const SUMMARY_MODE = args.includes('--summary');
const JSON_MODE = args.includes('--json');
const targetArg = args.find(a => !a.startsWith('--')) || process.cwd();
const TARGET_ROOT = fs.realpathSync(path.resolve(targetArg));

const IGNORE_DIRS = new Set(['.git', 'node_modules', '.venv', '__pycache__']);
const SELF_FILES = new Set(['sec_ast_audit.mjs', 'sec_toolchain_audit.mjs', 'sec_mutation_selftest.mjs']);
const BIDI_RE = /[\u202A-\u202E\u2066-\u2069\u061C\u200E\u200F]/;
const ZERO_WIDTH_RE = /[\u200B-\u200D]/;

const SECRET_AND_LEAK_RULES = [
  { id: 'LEAK_PRIVATE_KEY', sev: 'CRITICAL', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, msg: '秘密鍵の混入を検出' },
  { id: 'LEAK_API_TOKEN', sev: 'CRITICAL', re: /\b(?:ghp_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,})\b/, msg: 'APIキー/トークン文字列を検出' },
  { id: 'LEAK_LOCAL_PATH', sev: 'MEDIUM', re: /(?:\/home\/[A-Za-z0-9._-]+\/|C:\\Users\\[A-Za-z0-9._-]+\\)/, msg: 'ローカル絶対パス混入を検出' },
  { id: 'AI_HIDDEN_DEBUG_QUERY', sev: 'MEDIUM', re: /[?&](?:debug|admin|devmode|bypass)\s*=\s*(?:1|true)/i, msg: '隠しデバッグクエリを検出' },
];

function checkBash(content, rel, findings) {
  const lines = content.split('\n');
  const add = (ruleId, sev, line, msg) => findings.push({ file: rel, line, ruleId, severity: sev, msg });

  if (!/^set\s+-[a-z]*e[a-z]*u[a-z]*o\s+pipefail/m.test(content)) {
    add('BASH_NO_STRICT_MODE', 'HIGH', 1, 'set -euo pipefail が未設定');
  }
  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.replace(/^\s*#.*$/, '');
    if (!line.trim()) return;

    if (/\$\(\([^)]*\$[A-Za-z_{]/.test(line) || /\(\(\s*[^)]*\$[A-Za-z_{]/.test(line)) {
      add('BASH_ARITH_INJECTION', 'CRITICAL', lineNo, '算術展開内の変数参照（任意実行リスク）');
    }
    if (/(?:\[\[|\[\s)[^\]]*-(?:eq|ne|lt|le|gt|ge)\s+"?\$/.test(line)) {
      add('BASH_NUMERIC_CMP_INJECTION', 'HIGH', lineNo, '数値比較 (-eq/-lt等) への変数渡し');
    }
    if (/[A-Za-z_][A-Za-z0-9_]*\[\s*"?\$[A-Za-z_{]/.test(line)) {
      add('BASH_ARRAY_INDEX_INJECTION', 'HIGH', lineNo, '配列添字への変数展開');
    }
    if (/(?:^|[;&|]\s*)eval\b/.test(line)) add('BASH_EVAL', 'CRITICAL', lineNo, 'eval の使用禁止');
    if (/`[^`]+`/.test(line)) add('BASH_BACKTICK', 'MEDIUM', lineNo, 'バッククォート構文検出');
    if (/\b(?:curl|wget)\b[^|]*\|\s*(?:ba)?sh\b/.test(line)) add('BASH_CURL_PIPE_SH', 'CRITICAL', lineNo, 'リモートパイプ実行禁止');
    if (/\brm\s+-[a-zA-Z]*r[a-zA-Z]*f|\brm\s+-[a-zA-Z]*f[a-zA-Z]*r/.test(line)) {
      if (/\$[A-Za-z_{]/.test(line) && !/\$\{[A-Za-z0-9_]+:\?/.test(line)) {
        add('BASH_UNSAFE_RM_RF', 'CRITICAL', lineNo, '変数付き rm -rf に空文字ガード (${VAR:?}) がない');
      }
    }
    if (/\bprintf\s+"\$/.test(line)) add('BASH_PRINTF_FORMAT_BUG', 'HIGH', lineNo, 'printf 第1引数に変数展開');
  });
}

function checkPython(content, rel, findings) {
  const lines = content.split('\n');
  const add = (ruleId, sev, line, msg) => findings.push({ file: rel, line, ruleId, severity: sev, msg });
  const hasBoundaryCheck = /is_relative_to\s*\(|commonpath\s*\(/.test(content);

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.replace(/#.*$/, '');
    if (!line.trim()) return;

    if (/\bos\.(?:system|popen)\s*\(/.test(line) || /\bshell\s*=\s*True\b/.test(line)) {
      add('PY_SHELL_INJECTION', 'CRITICAL', lineNo, 'os.system / os.popen / shell=True 禁止');
    }
    if (/(?<![.\w])(?:eval|exec|compile|__import__)\s*\(/.test(line)) {
      add('PY_DYNAMIC_EXEC', 'CRITICAL', lineNo, 'eval / exec / compile / __import__ 禁止');
    }
    if (/\b(?:pickle|marshal|shelve)\.(?:load|loads|open)\b/.test(line)) {
      add('PY_UNSAFE_DESERIALIZE', 'CRITICAL', lineNo, 'pickle/marshal/shelve 禁止');
    }
    if (/\byaml\.load\s*\(/.test(line) && !/Loader\s*=\s*yaml\.SafeLoader/.test(line)) {
      add('PY_YAML_UNSAFE_LOAD', 'CRITICAL', lineNo, 'yaml.load() は yaml.safe_load() へ変更必須');
    }
    if (/\bos\.path\.join\s*\(/.test(line) && !hasBoundaryCheck) {
      add('PY_OS_PATH_JOIN_NO_BOUNDARY', 'HIGH', lineNo, 'os.path.join() に対する境界検証なし');
    }
    if (/\bre\.(?:match|search)\s*\([^)]*\$["']/.test(line)) {
      add('PY_REGEX_DOLLAR_NEWLINE', 'HIGH', lineNo, 're.match/search 末尾 $ の改行バイパスリスク');
    }
    if (/\btempfile\.mktemp\s*\(/.test(line)) add('PY_MKTEMP_RACE', 'HIGH', lineNo, 'tempfile.mktemp() 禁止');
    if (/\.extractall\s*\(/.test(line) && !/filter\s*=\s*["']data["']/.test(line)) {
      add('PY_EXTRACTALL_NO_FILTER', 'CRITICAL', lineNo, 'extractall() に filter="data" なし');
    }
  });
}

function checkNodeBuildScript(content, rel, findings) {
  const lines = content.split('\n');
  const add = (ruleId, sev, line, msg) => findings.push({ file: rel, line, ruleId, severity: sev, msg });

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const line = raw.replace(/\/\/.*$/, '');
    if (!line.trim()) return;

    const codeOnly = line.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
    if (/\bexec(?:Sync)?\s*\(/.test(codeOnly) && !/\bexecFile(?:Sync)?\s*\(/.test(codeOnly) && !/\.exec\s*\(/.test(codeOnly)) {
      add('NODE_EXEC_SHELL_INJECTION', 'CRITICAL', lineNo, 'child_process.exec/execSync 禁止');
    }
    if (new RegExp('\\bshell\\s*:\\s*' + 'true\\b').test(line)) add('NODE_SPAWN_SHELL_TRUE', 'CRITICAL', lineNo, 'child_process の shell 有効化禁止');
    if (/from\s+['"](?:node:)?vm['"]|require\s*\(\s*['"](?:node:)?vm['"]\s*\)/.test(line)) {
      add('NODE_VM_SANDBOX_MISUSE', 'HIGH', lineNo, 'node:vm の使用（要用途確認）');
    }
    if (/\.startsWith\(\s*[A-Za-z0-9_]+(?:Dir|Root|Base)\s*\)/.test(line)) {
      add('NODE_PATH_PREFIX_BYPASS', 'HIGH', lineNo, 'startsWith(baseDir) に path.sep がない境界漏れ');
    }
  });
}

function checkCrossCutting(content, rel, findings) {
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    if (BIDI_RE.test(line)) {
      findings.push({ file: rel, line: lineNo, ruleId: 'UNICODE_BIDI_TROJAN', severity: 'CRITICAL', msg: 'Bidi制御文字検出' });
    }
    const cleanBom = lineNo === 1 ? line.replace(/^\uFEFF/, '') : line;
    if (ZERO_WIDTH_RE.test(cleanBom) || cleanBom.includes('\uFEFF')) {
      findings.push({ file: rel, line: lineNo, ruleId: 'UNICODE_ZERO_WIDTH', severity: 'HIGH', msg: 'ゼロ幅文字/途中BOM検出' });
    }
    for (const r of SECRET_AND_LEAK_RULES) {
      if (r.re.test(line)) findings.push({ file: rel, line: lineNo, ruleId: r.id, severity: r.sev, msg: r.msg });
    }
  });
}

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const ent of entries) {
    if (IGNORE_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const findings = [];
for (const file of walk(TARGET_ROOT)) {
  if (SELF_FILES.has(path.basename(file))) continue;
  const rel = path.relative(TARGET_ROOT, file);
  const ext = path.extname(file).toLowerCase();
  if (!['.sh', '.bash', '.py', '.js', '.mjs', '.cjs', '.html', '.htm', '.css', '.json', '.yml', '.yaml'].includes(ext)) continue;

  const content = fs.readFileSync(file, 'utf8');
  checkCrossCutting(content, rel, findings);

  if (ext === '.sh' || ext === '.bash') checkBash(content, rel, findings);
  else if (ext === '.py') checkPython(content, rel, findings);
  else if ((ext === '.js' || ext === '.mjs' || ext === '.cjs') && /(?:^|\/)(?:scripts|tools|build)\//.test(rel.replace(/\\/g, '/'))) {
    checkNodeBuildScript(content, rel, findings);
  }
}

if (JSON_MODE) {
  process.exitCode = findings.length > 0 ? 1 : 0;
  process.stdout.write(JSON.stringify({ tool: 'sec_toolchain_audit', total: findings.length, findings }) + '\n');
} else if (findings.length > 0) {
  const byRule = new Map();
  for (const f of findings) {
    if (!byRule.has(f.ruleId)) byRule.set(f.ruleId, []);
    byRule.get(f.ruleId).push(f);
  }
  console.error(`[FAIL] 開発基盤・横断監査: 合計 ${findings.length} 件 (${byRule.size} ルール)`);
  for (const [ruleId, list] of [...byRule.entries()].sort((a, b) => b[1].length - a[1].length)) {
    console.error(`\n  ■ ${ruleId} [${list[0].severity}] : ${list.length} 件`);
    const cap = SUMMARY_MODE ? 5 : list.length;
    for (const f of list.slice(0, cap)) {
      console.error(`    - ${f.file}:${f.line} | ${f.msg}`);
    }
    if (SUMMARY_MODE && list.length > cap) {
      console.error(`    ... 他 ${list.length - cap} 件`);
    }
  }
  process.exit(1);
} else {
  console.log(`[PASS] 開発基盤・横断監査: 違反 0 件 (${TARGET_ROOT})`);
}
