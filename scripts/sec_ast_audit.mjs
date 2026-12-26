#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const SUMMARY_MODE = args.includes('--summary');
const JSON_MODE = args.includes('--json');
const targetArg = args.find(a => !a.startsWith('--')) || process.cwd();
const TARGET_ROOT = fs.realpathSync(path.resolve(targetArg));

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist_tmp', '.venv', '__pycache__']);
const SELF_FILES = new Set(['sec_ast_audit.mjs', 'sec_toolchain_audit.mjs', 'sec_mutation_selftest.mjs']);
const DANGEROUS_DOM_SINKS = new Set([
  'innerHTML', 'outerHTML', 'insertAdjacentHTML',
  'write', 'writeln', 'createContextualFragment', 'srcdoc',
]);
const META_IGNORED_CSP_DIRECTIVES = new Set([
  'frame-ancestors', 'report-uri', 'sandbox', 'report-to',
]);

function tokenizeJS(code) {
  const tokens = [];
  let i = 0;
  let line = 1;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    if (ch === '\n') { line++; i++; continue; }
    if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue; }

    if (ch === '/' && next === '/') {
      while (i < len && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') line++;
        i++;
      }
      i += 2;
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      const startLine = line;
      let val = '';
      i++;
      while (i < len && code[i] !== quote) {
        if (code[i] === '\\' && i + 1 < len) {
          const esc = code[i + 1];
          if (esc === 'n') val += '\n';
          else if (esc === 't') val += '\t';
          else if (esc === 'r') val += '\r';
          else val += esc;
          if (esc === '\n') line++;
          i += 2;
        } else {
          if (code[i] === '\n') line++;
          val += code[i++];
        }
      }
      i++;
      tokens.push({ type: 'string', value: val, line: startLine });
      continue;
    }

    if (ch === '`') {
      const startLine = line;
      let val = '';
      let hasExpr = false;
      i++;
      while (i < len && code[i] !== '`') {
        if (code[i] === '\\' && i + 1 < len) {
          val += code[i + 1];
          i += 2;
        } else if (code[i] === '$' && code[i + 1] === '{') {
          hasExpr = true;
          let depth = 1;
          i += 2;
          let exprBuf = '';
          while (i < len && depth > 0) {
            if (code[i] === '{') depth++;
            else if (code[i] === '}') depth--;
            if (depth > 0) exprBuf += code[i];
            if (code[i] === '\n') line++;
            i++;
          }
          const m = exprBuf.trim().match(/^(['"])(.*)\1$/);
          val += m ? m[2] : '${...}';
        } else {
          if (code[i] === '\n') line++;
          val += code[i++];
        }
      }
      i++;
      tokens.push({ type: hasExpr ? 'template' : 'string', value: val, line: startLine });
      continue;
    }

    const prev = tokens[tokens.length - 1];
    const canBeRegex = !prev || (
      prev.type === 'punct' && ['(', '[', '{', ',', ';', ':', '=', '!', '?', '&', '|'].includes(prev.value)
    ) || (prev.type === 'ident' && ['return', 'case', 'throw', 'in', 'of'].includes(prev.value));

    if (ch === '/' && canBeRegex && next !== '/' && next !== '*') {
      const startLine = line;
      let raw = '/';
      let inClass = false;
      i++;
      while (i < len) {
        const c = code[i];
        raw += c;
        if (c === '\\' && i + 1 < len) { raw += code[++i]; }
        else if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) { i++; break; }
        else if (c === '\n') { line++; break; }
        i++;
      }
      while (i < len && /[a-z]/i.test(code[i])) raw += code[i++];
      tokens.push({ type: 'regex', value: raw, line: startLine });
      continue;
    }

    if (/[A-Za-z_$]/.test(ch)) {
      const startLine = line;
      let id = '';
      while (i < len && /[A-Za-z0-9_$]/.test(code[i])) id += code[i++];
      tokens.push({ type: 'ident', value: id, line: startLine });
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const startLine = line;
      let num = '';
      while (i < len && /[0-9a-fA-FxXoObBn._]/.test(code[i])) num += code[i++];
      tokens.push({ type: 'number', value: num, line: startLine });
      continue;
    }

    tokens.push({ type: 'punct', value: ch, line });
    i++;
  }
  return tokens;
}

function foldStringConcat(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const cur = tokens[i];
    if (
      (cur.type === 'string' || cur.type === 'template') &&
      i + 2 < tokens.length &&
      tokens[i + 1].type === 'punct' && tokens[i + 1].value === '+' &&
      (tokens[i + 2].type === 'string' || tokens[i + 2].type === 'template')
    ) {
      let merged = cur.value;
      const startLine = cur.line;
      while (
        i + 2 < tokens.length &&
        tokens[i + 1].type === 'punct' && tokens[i + 1].value === '+' &&
        (tokens[i + 2].type === 'string' || tokens[i + 2].type === 'template')
      ) {
        merged += tokens[i + 2].value;
        i += 2;
      }
      out.push({ type: 'string', value: merged, line: startLine, folded: true });
    } else {
      out.push(cur);
    }
  }
  return out;
}

function auditJS(code, relPath, findings, lineOffset = 0) {
  const tokens = foldStringConcat(tokenizeJS(code));
  const add = (ruleId, severity, line, msg) =>
    findings.push({ file: relPath, line: line + lineOffset, ruleId, severity, msg });

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    const next2 = tokens[i + 2];

    if (t.type === 'ident' && DANGEROUS_DOM_SINKS.has(t.value) && prev?.value === '.') {
      add('JS_DIRECT_DOM_SINK', 'HIGH', t.line, `危険なDOMシンク直接参照: .${t.value}`);
    }
    if (
      t.type === 'punct' && t.value === '[' &&
      (next?.type === 'string' || next?.type === 'template') &&
      DANGEROUS_DOM_SINKS.has(next.value) &&
      next2?.type === 'punct' && next2.value === ']'
    ) {
      add('JS_INDIRECT_DOM_SINK', 'CRITICAL', next.line, `間接DOMシンク: ["${next.value}"]`);
    }
    if (t.type === 'ident' && t.value === 'eval' && next?.value === '(' && prev?.value !== '.') {
      add('JS_DYNAMIC_EVAL', 'CRITICAL', t.line, '動的 eval 呼び出し禁止');
    }
    if (t.type === 'ident' && t.value === 'Function' && (prev?.value === 'new' || next?.value === '(')) {
      add('JS_DYNAMIC_FUNCTION', 'CRITICAL', t.line, 'Function コンストラクタ禁止');
    }
    if (
      t.type === 'ident' && (t.value === 'setTimeout' || t.value === 'setInterval') &&
      next?.value === '(' && (next2?.type === 'string' || next2?.type === 'template')
    ) {
      add('JS_TIMER_STRING_EXEC', 'CRITICAL', t.line, `${t.value}() への文字列コード渡し禁止`);
    }
    if (t.type === 'ident' && t.value === 'Reflect' && next?.value === '.' && next2?.value === 'set') {
      add('JS_REFLECT_SET', 'HIGH', t.line, 'Reflect.set の使用（要監査）');
    }
    if (t.type === 'ident' && t.value === 'parseFromString' && next?.value === '(') {
      for (let k = i + 1; k < Math.min(i + 10, tokens.length); k++) {
        if (tokens[k].type === 'string' && /text\/html/i.test(tokens[k].value)) {
          add('JS_DOMPARSER_HTML', 'HIGH', t.line, 'DOMParser.parseFromString(..., "text/html") によるmXSSリスク');
          break;
        }
      }
    }
    if (t.type === 'string' || t.type === 'template') {
      const normalized = t.value.replace(/[\x00-\x20]/g, '').toLowerCase();
      if (/^(javascript|vbscript):/.test(normalized)) {
        add('JS_DANGEROUS_URL_SCHEME', 'CRITICAL', t.line, `危険URLスキーム文字列: "${t.value.slice(0, 40)}"`);
      }
    }
    if (t.type === 'regex' && /\/<\[\^>\]\*>\//.test(t.value)) {
      add('AI_BROKEN_REGEX_SANITIZER', 'HIGH', t.line, '正規表現 /<[^>]*>/ による脆弱なHTMLタグ除去');
    }
    if (
      t.type === 'ident' && t.value === 'startsWith' && next?.value === '(' &&
      next2?.type === 'string' && /^https?:?$/i.test(next2.value)
    ) {
      add('AI_WEAK_URL_CHECK', 'MEDIUM', t.line, `甘いURL検証 .startsWith("${next2.value}")`);
    }
    if (t.type === 'ident' && t.value === 'catch') {
      let j = i + 1;
      if (tokens[j]?.value === '(') {
        while (j < tokens.length && tokens[j].value !== ')') j++;
        j++;
      }
      if (tokens[j]?.value === '{') {
        const start = j + 1;
        let depth = 1;
        let end = start;
        while (end < tokens.length && depth > 0) {
          if (tokens[end].value === '{') depth++;
          else if (tokens[end].value === '}') depth--;
          end++;
        }
        const body = tokens.slice(start, end - 1);
        if (body.length === 0) {
          add('AI_FAIL_OPEN_EMPTY_CATCH', 'HIGH', t.line, '空の catch ブロック（Fail-open候補）');
        } else if (body.length <= 3 && body[0]?.value === 'return' && body[1]?.value === 'true') {
          add('AI_FAIL_OPEN_RETURN_TRUE', 'CRITICAL', t.line, 'catch 内 return true による検証回避');
        }
      }
    }
    if (t.type === 'ident' && t.value === '__proto__' && prev?.value === '.') {
      add('JS_PROTO_ACCESS', 'HIGH', t.line, '.__proto__ 直接アクセス禁止');
    }
  }
}

function auditHTML(html, relPath, findings) {
  const add = (ruleId, severity, line, msg) =>
    findings.push({ file: relPath, line, ruleId, severity, msg });

  const headSlice = Buffer.from(html, 'utf8').subarray(0, 1024).toString('utf8');
  if (!/<meta\s+charset\s*=\s*["']?utf-8["']?/i.test(headSlice)) {
    add('HTML_CHARSET_MISSING', 'HIGH', 1, '先頭1024バイト以内に <meta charset="utf-8"> がありません');
  }

  const cspRe = /<meta\b[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi;
  let m;
  while ((m = cspRe.exec(html)) !== null) {
    const line = html.slice(0, m.index).split('\n').length;
    const contentMatch = m[0].match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const policy = (contentMatch?.[1] || contentMatch?.[2] || '').trim();
    const directives = policy.split(';').map(s => s.trim()).filter(Boolean);
    const names = new Set();

    for (const d of directives) {
      const [name, ...vals] = d.split(/\s+/);
      const lower = (name || '').toLowerCase();
      names.add(lower);
      if (META_IGNORED_CSP_DIRECTIVES.has(lower)) {
        add('HTML_META_CSP_IGNORED_DIRECTIVE', 'HIGH', line, `<meta> CSP内で無視されるディレクティブ: ${lower}`);
      }
      if (vals.some(v => /'unsafe-eval'/i.test(v))) {
        add('HTML_CSP_UNSAFE_EVAL', 'CRITICAL', line, "CSPに 'unsafe-eval' が含まれています");
      }
      if (lower === 'script-src' && vals.some(v => /^(data:|blob:|\*|https?:)$/i.test(v))) {
        add('HTML_CSP_WEAK_SCRIPT_SRC', 'CRITICAL', line, `CSP script-src に危険な許可値: ${d}`);
      }
    }
    if (!names.has('object-src')) add('HTML_CSP_NO_OBJECT_SRC', 'HIGH', line, "CSPに object-src がありません");
    if (!names.has('base-uri')) add('HTML_CSP_NO_BASE_URI', 'HIGH', line, "CSPに base-uri がありません");
  }

  if (/http-equiv\s*=\s*["']?x-xss-protection["']?/i.test(html)) {
    add('HTML_DEPRECATED_XSS_PROTECTION', 'MEDIUM', 1, '非推奨の X-XSS-Protection を検出');
  }

  const inlineEvRe = /<[a-z][^>]*\s(on[a-z]+)\s*=/gi;
  while ((m = inlineEvRe.exec(html)) !== null) {
    const line = html.slice(0, m.index).split('\n').length;
    add('HTML_INLINE_EVENT', 'HIGH', line, `インラインイベント属性 ${m[1]}= を検出`);
  }
  const dangerousTagRe = /<(base|object|embed|applet)\b|<iframe\b[^>]*\bsrcdoc\s*=/gi;
  while ((m = dangerousTagRe.exec(html)) !== null) {
    const line = html.slice(0, m.index).split('\n').length;
    add('HTML_DANGEROUS_TAG', 'CRITICAL', line, `危険なHTML要素/属性: ${m[0].slice(0, 40)}`);
  }

  const svgRe = /<svg\b[\s\S]*?<\/svg>/gi;
  while ((m = svgRe.exec(html)) !== null) {
    const line = html.slice(0, m.index).split('\n').length;
    if (/<(script|foreignObject|animate|set|animateTransform|feImage)\b/i.test(m[0])) {
      add('SVG_DANGEROUS_ELEMENT', 'CRITICAL', line, 'SVG内に危険な要素を検出');
    }
    if (/(?:xlink:)?href\s*=\s*["']\s*(?:https?:|javascript:|data:)/i.test(m[0])) {
      add('SVG_EXTERNAL_OR_JS_HREF', 'CRITICAL', line, 'SVG内に外部参照/javascript: hrefを検出');
    }
  }

  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  while ((m = styleRe.exec(html)) !== null) {
    const line = html.slice(0, m.index).split('\n').length;
    if (/@import\b|url\(\s*["']?\s*(?:https?:|\/\/)/i.test(m[1])) {
      add('CSS_EXTERNAL_REF', 'HIGH', line, '<style> 内に外部URL参照/@importを検出');
    }
  }

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  while ((m = scriptRe.exec(html)) !== null) {
    const attrs = m[1] || '';
    if (/type\s*=\s*["']application\/json["']/i.test(attrs)) continue;
    const lineOffset = html.slice(0, m.index).split('\n').length - 1;
    auditJS(m[2], relPath, findings, lineOffset);
  }
}

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const ent of entries) {
    if (IGNORE_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    const lstat = fs.lstatSync(full);
    if (lstat.isSymbolicLink()) continue;
    if (lstat.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const findings = [];
const seenHash = new Map();

for (const file of walk(TARGET_ROOT)) {
  if (SELF_FILES.has(path.basename(file))) continue;
  const rel = path.relative(TARGET_ROOT, file);
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.htm', '.js', '.mjs', '.css'].includes(ext)) continue;

  const content = fs.readFileSync(file, 'utf8');
  const hash = crypto.createHash('sha256').update(content).digest('hex');
  if (seenHash.has(hash)) continue;
  seenHash.set(hash, rel);

  if (ext === '.html' || ext === '.htm') auditHTML(content, rel, findings);
  else if (ext === '.js' || ext === '.mjs') auditJS(content, rel, findings);
  else if (ext === '.css') {
    if (/@import\b|url\(\s*["']?\s*(?:https?:|\/\/)/i.test(content)) {
      findings.push({ file: rel, line: 1, ruleId: 'CSS_EXTERNAL_REF', severity: 'HIGH', msg: 'CSS内に外部URL参照/@import' });
    }
  }
}

if (JSON_MODE) {
  process.exitCode = findings.length > 0 ? 1 : 0;
  process.stdout.write(JSON.stringify({ tool: 'sec_ast_audit', total: findings.length, findings }) + '\n');
} else if (findings.length > 0) {
  const byRule = new Map();
  for (const f of findings) {
    if (!byRule.has(f.ruleId)) byRule.set(f.ruleId, []);
    byRule.get(f.ruleId).push(f);
  }
  console.error(`[FAIL] AST/HTML深層監査: 合計 ${findings.length} 件 (${byRule.size} ルール)`);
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
  console.log(`[PASS] AST/HTML深層監査: 違反 0 件 (${TARGET_ROOT})`);
}
