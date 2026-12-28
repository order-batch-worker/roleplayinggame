import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert';
import { spawn, execFileSync } from 'node:child_process';

// 静的チェック（Phase 119 パッチ確認）
const ttsSrc = fs.readFileSync('v11_packs/v14_quiz_tts.js', 'utf8');
const idxHtml = fs.readFileSync('index.html', 'utf8');
assert.ok(
  ttsSrc.includes('if(speaking||_bSynth)stopForSceneChange(_boOpen?"enter_battle":"leave_battle");return;}'),
  'Phase 119 battle-transition early return missing in v14_quiz_tts.js'
);
assert.ok(
  /v11_packs\/v14_quiz_tts\.js\?v=(?:119|1[2-9]\d)/.test(idxHtml),
  'index.html must load v14_quiz_tts.js?v=119+'
);
console.log('PASS [static]: Phase 119 patch & ?v=119 verified');

function detectWslIp() {
  if (process.env.WSL_IP) return process.env.WSL_IP;
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const n of list || []) {
      if (n.family === 'IPv4' && !n.internal) return n.address;
    }
  }
  return '127.0.0.1';
}

function detectWinTemp() {
  if (process.env.WIN_TEMP) return process.env.WIN_TEMP;
  try {
    const out = execFileSync('cmd.exe', ['/c', 'echo', '%TEMP%'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (out && !out.includes('%TEMP%')) return out;
  } catch (_e) { void _e; }
  return 'C:\\Windows\\Temp';
}

const chromeExe = [
  process.env.CHROME_EXE,
  '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
  '/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe',
].find((p) => p && fs.existsSync(p));

if (!chromeExe) {
  console.log('SKIP [real-chrome]: Windows Chrome executable not found in this environment.');
  process.exit(0);
}

const wslIp = detectWslIp();
const winTemp = detectWinTemp();

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
};

const preHeadSpy = `<script>
(function(){
  const log = {
    pageErrors: [],
    speakCount: 0,
    cancelCount: 0,
    speaking: false,
    events: [],
  };
  window.__e2eTts = log;

  window.addEventListener('error', (ev) => {
    log.pageErrors.push(String(ev.message || ev.error || 'error'));
  });
  window.addEventListener('unhandledrejection', (ev) => {
    log.pageErrors.push('unhandledrejection: ' + String(ev.reason || ''));
  });

  const ss = window.speechSynthesis;
  if (!ss) return;

  const origSpeak = typeof ss.speak === 'function' ? ss.speak.bind(ss) : () => {};
  const origCancel = typeof ss.cancel === 'function' ? ss.cancel.bind(ss) : () => {};

  let activeEndTimer = 0;
  let activeStartTimer = 0;
  const clearTimers = () => {
    if (activeStartTimer) { clearTimeout(activeStartTimer); activeStartTimer = 0; }
    if (activeEndTimer) { clearTimeout(activeEndTimer); activeEndTimer = 0; }
  };

  try {
    Object.defineProperty(ss, 'speaking', { configurable: true, get() { return !!log.speaking; } });
    Object.defineProperty(ss, 'pending', { configurable: true, get() { return false; } });
  } catch (_) {}

  ss.speak = function(utt) {
    clearTimers();
    log.speakCount++;
    log.speaking = true;
    log.events.push({ type: 'speak', text: String((utt && utt.text) || '').slice(0, 48), t: Date.now() });
    try { origSpeak(utt); } catch (_) {}
    let started = false;
    activeStartTimer = setTimeout(() => {
      activeStartTimer = 0;
      if (!log.speaking || started) return;
      started = true;
      try { if (utt && typeof utt.onstart === 'function') utt.onstart(new Event('start')); } catch (_) {}
    }, 15);
    activeEndTimer = setTimeout(() => {
      activeEndTimer = 0;
      if (!log.speaking) return;
      log.speaking = false;
      try { if (utt && typeof utt.onend === 'function') utt.onend(new Event('end')); } catch (_) {}
    }, 12000);
  };

  ss.cancel = function() {
    clearTimers();
    log.cancelCount++;
    log.speaking = false;
    log.events.push({ type: 'cancel', t: Date.now() });
    try { origCancel(); } catch (_) {}
  };
})();
</script>`;

function buildHarnessScript(mode) {
  return `<script>
(async function(){
  const mode = ${JSON.stringify(mode)};
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const results = [];
  const postLog = (msg) => {
    const _c = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const _t = _c ? setTimeout(() => { try { _c.abort(); } catch (_) {} }, 5000) : null;
    fetch('/__e2e_log', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ mode, msg }), signal: _c ? _c.signal : undefined })
      .finally(() => { if (_t) clearTimeout(_t); }).catch(()=>{});
  };
  const record = (name, ok, detail) => {
    results.push({ name, ok: !!ok, detail: detail || '' });
    postLog((ok ? 'PASS' : 'FAIL') + ': ' + name + (detail ? ' (' + detail + ')' : ''));
  };

  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (window.SL && window.SL.V14QuizTTS) { ready = true; break; }
      await wait(100);
    }
    // 起動直後の初期クリーンアップ（BGM/フィールド初期化の cancel 等）完了待ち
    await wait(1100);

    const Q = window.SL && window.SL.V14QuizTTS;
    const tts = window.__e2eTts;
    record('T1_init_zero_errors', ready && tts.pageErrors.length === 0,
      'ready=' + ready + ', pageErrors=' + tts.pageErrors.length + (tts.pageErrors[0] ? ' [' + tts.pageErrors[0] + ']' : ''));
    if (!ready) throw new Error('V14QuizTTS not ready');

    if (Q.cfg) {
      Q.cfg.enabled = true;
      Q.cfg.userDecided = true;
      Q.cfg.rate = 1.0;
    }
    const speedModal = document.getElementById('v15-first-speed-modal');
    if (speedModal) speedModal.remove();

    let v12Ov = document.getElementById('v12-modal-overlay');
    if (!v12Ov) {
      v12Ov = document.createElement('div');
      v12Ov.id = 'v12-modal-overlay';
      document.body.appendChild(v12Ov);
    }
    function showQuizModal(qText) {
      v12Ov.style.cssText = 'display:block;visibility:visible;opacity:1;position:fixed;left:10px;top:10px;width:480px;height:320px;z-index:9999;';
      v12Ov.innerHTML = '<div id="v12-q-text">' + qText + '</div>'
        + '<div id="v12-choices">'
        + '<button class="choice-btn" data-v12c="0" style="width:120px;height:32px">ア</button>'
        + '<button class="choice-btn" data-v12c="1" style="width:120px;height:32px">イ</button>'
        + '<button class="choice-btn" data-v12c="2" style="width:120px;height:32px">ウ</button>'
        + '<button data-hq="1" style="width:120px;height:32px">ひらめき選択肢</button>'
        + '<button id="v12-fa-yes" style="width:120px;height:32px">これで決定！</button>'
        + '<button id="p119-final-btn" style="width:120px;height:32px">最終決定</button>'
        + '</div>';
    }
    function hideQuizModal() {
      v12Ov.style.display = 'none';
    }

    async function startDistinctSpeech(qText, choices) {
      try { if (typeof Q.stop === 'function') Q.stop(); } catch (_) {}
      try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
      await wait(60);
      showQuizModal(qText);
      const beforeSpeak = tts.speakCount;
      const ret = Q.speakQuiz(qText, choices, null, true, { isQuizContext: true });
      for (let i = 0; i < 30; i++) {
        if (tts.speakCount > beforeSpeak && tts.speaking) break;
        await wait(30);
      }
      await wait(40);
      return { ok: tts.speakCount > beforeSpeak && tts.speaking, ret };
    }

    // 2. 通常読み上げ中の非停止確認（900ms経過 + scan複数周期 + 通常 speechSynthesis.cancel() 抑止）
    const s2 = await startDistinctSpeech('日本の首都はどこですか？', ['東京', '大阪', '札幌']);
    const cancelAtStart2 = tts.cancelCount;
    await wait(450);
    try { window.speechSynthesis.cancel(); } catch (_) {}
    await wait(450);
    const stillSpeaking2 = tts.speaking && (tts.cancelCount === cancelAtStart2);
    record('T2_normal_speech_not_interrupted', s2.ok && stillSpeaking2,
      'started=' + s2.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cancelAtStart2));

    // 3. #v12-fa-yes（これで決定！）押下で即停止
    const cBefore3 = tts.cancelCount;
    document.getElementById('v12-fa-yes').click();
    await wait(80);
    record('T3_confirm_v12_fa_yes_stops_immediately', !tts.speaking && (tts.cancelCount > cBefore3),
      'speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore3));

    await wait(1350);

    // 4. テキスト「最終決定」押下で即停止（AUX_TXT 除外確認）
    const s4 = await startDistinctSpeech('植物が光を使って栄養をつくるはたらきは何ですか？', ['光合成', '呼吸', '蒸散']);
    const cBefore4 = tts.cancelCount;
    document.getElementById('p119-final-btn').click();
    await wait(80);
    record('T4_final_confirm_text_stops_immediately', s4.ok && !tts.speaking && (tts.cancelCount > cBefore4),
      'started=' + s4.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore4));

    await wait(1350);

    // 5a. [data-hq] 押下で即停止
    const s5a = await startDistinctSpeech('三角形の内角の和は何度ですか？', ['90度', '180度', '360度']);
    const cBefore5a = tts.cancelCount;
    v12Ov.querySelector('[data-hq]').click();
    await wait(80);
    record('T5a_data_hq_stops_immediately', s5a.ok && !tts.speaking && (tts.cancelCount > cBefore5a),
      'started=' + s5a.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore5a));

    await wait(1350);

    // 5b. button.choice-btn[data-v12c] 押下で即停止
    const s5b = await startDistinctSpeech('太陽系で最も大きな惑星はどれですか？', ['木星', '火星', '金星']);
    const cBefore5b = tts.cancelCount;
    v12Ov.querySelector('button.choice-btn[data-v12c]').click();
    await wait(80);
    record('T5b_data_v12c_choice_stops_immediately', s5b.ok && !tts.speaking && (tts.cancelCount > cBefore5b),
      'started=' + s5b.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore5b));

    if (mode === 'rpg') {
      await wait(1350);

      // 6a. 戦闘終了（#battle-overlay .open 解除）で停止（発話開始から350ms未満で発火させ、leave_battle経路で停止することを検証）
      let bo = document.getElementById('battle-overlay');
      if (!bo) {
        bo = document.createElement('div');
        bo.id = 'battle-overlay';
        document.body.appendChild(bo);
      }
      bo.classList.add('open');
      await wait(320); // scan() に lastBattleOpen = true を確定

      const s6a = await startDistinctSpeech('鎌倉幕府を開いた人物はだれですか？', ['源頼朝', '織田信長', '徳川家康']);
      const cBefore6a = tts.cancelCount;
      hideQuizModal();
      bo.classList.remove('open');
      await wait(320);
      record('T6a_battle_leave_stops_normal_speech', s6a.ok && !tts.speaking && (tts.cancelCount > cBefore6a),
        'started=' + s6a.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore6a));

      await wait(350);

      // 6b. 戦闘終了時、内部 speaking=false でも speechSynthesis.speaking=true なら停止（Phase 118 _bSynth 経路）
      bo.classList.add('open');
      await wait(320);
      tts.speaking = true;
      const cBefore6b = tts.cancelCount;
      bo.classList.remove('open');
      await wait(320);
      record('T6b_battle_leave_stops_synth_only_speech', !tts.speaking && (tts.cancelCount > cBefore6b),
        'speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore6b));

      await wait(350);

      // 7. マップ変更（SL.State.get().mapId 変化）で停止
      const stObj = (window.SL.State && typeof window.SL.State.get === 'function') ? window.SL.State.get() : null;
      if (stObj) {
        const origMap = stObj.mapId || 'map_start_p119';
        stObj.mapId = origMap;
        await wait(320);
        const s7 = await startDistinctSpeech('水の化学式として正しいものはどれですか？', ['H2O', 'CO2', 'O2']);
        const cBefore7 = tts.cancelCount;
        hideQuizModal();
        stObj.mapId = origMap + '_next_p119';
        await wait(320);
        record('T7_map_change_stops_speech', s7.ok && !tts.speaking && (tts.cancelCount > cBefore7),
          'started=' + s7.ok + ', speaking=' + tts.speaking + ', cancelDelta=' + (tts.cancelCount - cBefore7));
        stObj.mapId = origMap;
      } else {
        record('T7_map_change_stops_speech', false, 'SL.State.get() unavailable');
      }
    }

    hideQuizModal();
    record('T_final_zero_page_errors', tts.pageErrors.length === 0,
      'pageErrors=' + tts.pageErrors.length + (tts.pageErrors.length ? ' [' + tts.pageErrors.join(' | ') + ']' : ''));
  } catch (err) {
    record('UNCAUGHT_HARNESS_ERROR', false, String(err && err.stack || err));
  }

  const _rc = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const _rt = _rc ? setTimeout(() => { try { _rc.abort(); } catch (_) {} }, 10000) : null;
  await fetch('/__e2e_result', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, results }),
    signal: _rc ? _rc.signal : undefined,
  }).finally(() => { if (_rt) clearTimeout(_rt); });
})();
</script>`;
}

async function runSuite(label, rootDir, mode) {
  let resolveDone;
  const donePromise = new Promise((r) => { resolveDone = r; });

  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

    if (urlPath === '/__e2e_log' && req.method === 'POST') {
      let b = '';
      req.on('data', (c) => { b += c; });
      req.on('end', () => {
        try {
          const j = JSON.parse(b);
          console.log(`  [${j.mode}] ${j.msg}`);
        } catch (_e) { void _e; }
        res.writeHead(204);
        res.end();
      });
      return;
    }

    if (urlPath === '/__e2e_result' && req.method === 'POST') {
      let b = '';
      req.on('data', (c) => { b += c; });
      req.on('end', () => {
        res.writeHead(204);
        res.end();
        try { resolveDone(JSON.parse(b)); } catch { resolveDone(null); }
      });
      return;
    }

    if (urlPath === '/__e2e') {
      const htmlPath = path.join(rootDir, 'index.html');
      let html = fs.readFileSync(htmlPath, 'utf8');
      html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${preHeadSpy}`);
      html = html.replace(/<\/body>/i, `${buildHarnessScript(mode)}\n</body>`);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    const resolvedRoot = path.resolve(rootDir);
    let filePath = path.resolve(resolvedRoot, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
    if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '0.0.0.0', r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p119_${mode}_${Date.now()}`;
  console.log(`\n=== [${label}] http://${wslIp}:${port}/__e2e ===`);

  const proc = spawn(
    chromeExe,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-extensions',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      `--user-data-dir=${winProfile}`,
      '--no-first-run',
      '--no-default-browser-check',
      `http://${wslIp}:${port}/__e2e`,
    ],
    { stdio: 'ignore' }
  );

  let report = null;
  try {
    report = await Promise.race([
      donePromise,
      new Promise((r) => setTimeout(() => r(null), 180000)),
    ]);
  } finally {
    try { proc.kill('SIGTERM'); } catch (_e) { void _e; }
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    server.close();
    try {
      execFileSync('cmd.exe', ['/c', 'rmdir', '/s', '/q', winProfile], { stdio: 'ignore' });
    } catch (_e) { void _e; }
  }

  if (!report || !Array.isArray(report.results)) {
    console.error(`FAIL [${label}]: timed out or invalid report`);
    return { passed: 0, failed: 1 };
  }
  const passed = report.results.filter((r) => r.ok).length;
  const failed = report.results.filter((r) => !r.ok).length;
  console.log(`SUMMARY [${label}]: ${passed}/${report.results.length} PASSED`);
  return { passed, failed };
}

const rpgDir = process.cwd();
const homeDir = path.resolve(os.homedir(), 'kateigakusyu');

const r1 = await runSuite('RPG本編 (~/gakusyu)', rpgDir, 'rpg');
let r2 = { passed: 0, failed: 0 };
if (fs.existsSync(path.join(homeDir, 'index.html'))) {
  r2 = await runSuite('家庭学習専用 (~/kateigakusyu)', homeDir, 'home_study');
}

const totalPass = r1.passed + r2.passed;
const totalFail = r1.failed + r2.failed;
console.log(`\n========================================`);
console.log(`PHASE 119 REAL CHROME E2E: ${totalPass} PASSED, ${totalFail} FAILED`);
console.log(`========================================`);
process.exit(totalFail === 0 ? 0 : 1);
