import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';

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
  console.log('SKIP [phase126-real-chrome]: Windows Chrome executable not found.');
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
  window.__p126Errors = [];
  window.addEventListener('error', (ev) => {
    window.__p126Errors.push(String(ev.message || ev.error || 'error'));
  });
  window.addEventListener('unhandledrejection', (ev) => {
    window.__p126Errors.push('unhandledrejection: ' + String(ev.reason || ''));
  });
})();
</script>`;

function buildHarness(mode) {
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
  const rectsOverlap = (a, b) => {
    if (!a || !b || a.width <= 0 || a.height <= 0 || b.width <= 0 || b.height <= 0) return false;
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  };

  try {
    if (mode === 'home_study') {
      await wait(1400);
      const sl = window.SL || {};
      const noLeak = !sl.V19PoisonChain && !sl.V19StatusTactics && !sl.V19ExploreGrowth && !sl.V19CompanionSynergy;
      const noBtn = !document.getElementById('v19-p123-nav-btn');
      const errs = window.__p126Errors || [];
      record('H1_home_study_clean_exclusion', noLeak && noBtn && errs.length === 0,
        'noLeak=' + noLeak + ', noBtn=' + noBtn + ', pageErrors=' + errs.length + (errs[0] ? ' [' + errs[0] + ']' : ''));
    } else {
      let ready = false;
      for (let i = 0; i < 60; i++) {
        if (window.SL && window.SL.V19PoisonChain && window.SL.V19StatusTactics && window.SL.V19ExploreGrowth && window.SL.V19CompanionSynergy && window.SL.State) {
          ready = true;
          break;
        }
        await wait(100);
      }
      await wait(600);
      const SL = window.SL;
      const errs = window.__p126Errors || [];
      record('E1_boot_all_p121_125_modules', ready && errs.length === 0,
        'ready=' + ready + ', pageErrors=' + errs.length + (errs[0] ? ' [' + errs[0] + ']' : ''));
      if (!ready) throw new Error('Modules not ready');

      // 初期ポップアップを掃除してフィールドへ遷移
      const speedModal = document.getElementById('v15-first-speed-modal');
      if (speedModal) speedModal.remove();
      if (SL.Engine && typeof SL.Engine.enterLoadedGame === 'function') {
        SL.Engine.enterLoadedGame();
        await wait(250);
      }
      if (SL.UI && typeof SL.UI.closeModal === 'function') try { SL.UI.closeModal(); } catch (_) {}
      while (SL.UI && typeof SL.UI.isDialogue === 'function' && SL.UI.isDialogue()) {
        SL.UI.advanceDialogue();
        await wait(50);
      }
      if (SL.Engine && typeof SL.Engine.warpTo === 'function') {
        SL.Engine.warpTo('field_start', 10, 10, 'down');
      }
      await wait(1350);

      const st = SL.State.get();
      // 仲間を2体＋馬車2体用意して全機能を実検証
      if (st && Array.isArray(st.party)) {
        st.party[0].lv = 15;
        st.party[0].hp = 40;
        st.party[0].maxHp = 120;
        st.party[0].mp = 10;
        st.party[0].maxMp = 60;
        if (st.party.length < 2) {
          st.party.push({ id: 'e2e_sci', isHero: false, name: 'フラスコ精霊', lv: 15, hp: 80, maxHp: 80, mp: 30, maxMp: 30, atk: 20, def: 15, wis: 25, subject: '理科', skills: [] });
        }
        st.wagon = st.wagon || [];
        if (st.wagon.length < 2) {
          st.wagon.push({ id: 'e2e_pe', isHero: false, name: 'スポーティウルフ', lv: 12, hp: 90, maxHp: 90, mp: 20, maxMp: 20, atk: 28, def: 16, wis: 12, subject: '体育', skills: ['かえん斬り'] });
          st.wagon.push({ id: 'e2e_hom', isHero: false, name: 'エプロンマージ', lv: 14, hp: 85, maxHp: 85, mp: 40, maxMp: 40, atk: 18, def: 16, wis: 30, subject: '家庭', skills: ['きよめの光', 'めざめの鐘'] });
        }
        SL.DQCatalog.syncHeroSpells(st.party[1]);
      }

      // E2: ナビボタン表示＆HUD重なりゼロ実測
      const navBtn = document.getElementById('v19-p123-nav-btn');
      const navVis = !!(navBtn && getComputedStyle(navBtn).display !== 'none');
      const navRect = navBtn ? navBtn.getBoundingClientRect() : null;
      const hudEl = document.querySelector('.hud-bar');
      const hudRect = (hudEl && getComputedStyle(hudEl).display !== 'none') ? hudEl.getBoundingClientRect() : null;
      const pswapEl = document.getElementById('v13-pswap-btn');
      const pswapRect = (pswapEl && getComputedStyle(pswapEl).display !== 'none') ? pswapEl.getBoundingClientRect() : null;
      const overlapHud = rectsOverlap(navRect, hudRect);
      const overlapPswap = rectsOverlap(navRect, pswapRect);
      record('E2_hud_nav_btn_no_overlap', navVis && !overlapHud && !overlapPswap,
        'vis=' + navVis + ', navTop=' + (navRect ? Math.round(navRect.top) : -1) + ', overlapHud=' + overlapHud + ', overlapPswap=' + overlapPswap);

      // E3: 回復の泉踏破（全回復＋解毒＋泉の祝福）
      st.mapId = 'field_start'; st.x = 16; st.y = 6; st.steps = (st.steps || 0) + 1;
      st.party[0].hp = 30; st.party[0].mp = 5; st.party[0]._poisoned = true;
      const mField = SL.Maps.get('field_start');
      const spRes = SL.V19ExploreGrowth.onFieldStep(mField, st);
      record('E3_healing_spring_blessing', !!(spRes && spRes.healed && st.party[0].hp === st.party[0].maxHp && !st.party[0]._poisoned && st._v123SpringBlessing >= 1),
        'hp=' + st.party[0].hp + '/' + st.party[0].maxHp + ', blessing=' + st._v123SpringBlessing);

      // E4: 隠し宝箱開封＆二重防止
      st.x = 4; st.y = 4;
      const gBefore = st.gold;
      const hc1 = SL.V19ExploreGrowth.onInteract(mField, st, 4, 3);
      while (SL.UI && SL.UI.isDialogue && SL.UI.isDialogue()) { SL.UI.advanceDialogue(); await wait(30); }
      const hc2 = SL.V19ExploreGrowth.onInteract(mField, st, 4, 3);
      record('E4_hidden_chest_open_and_dedup', hc1 === true && hc2 === false && st.gold === gBefore + 60,
        'first=' + hc1 + ', dup=' + hc2 + ', goldDelta=' + (st.gold - gBefore));

      // E5: 青/緑/黄の塔の属性床（氷床滑走・炎床無効化・帯電床無効化）
      const mTp = SL.Maps.get('tower_parallel');
      const mTu = SL.Maps.get('tower_unique');
      const mTs = SL.Maps.get('tower_serial');
      st.x = 3; st.y = 5; st.dir = 'right';
      const slideT = SL.V19ExploreGrowth.getIceSlideTarget(mTp, st, (m, x, y) => m.grid[y][x] === '#');
      st.party[0].armor = '耐熱の氷織衣';
      const emberImm = SL.V19ExploreGrowth.onFieldStep(mTu, st);
      st.party[0].armor = '絶縁の雷マント';
      const sparkImm = SL.V19ExploreGrowth.onFieldStep(mTs, st);
      record('E5_dungeon_ice_ember_spark', !!(slideT && slideT.x === 4 && emberImm && emberImm.immune && sparkImm && sparkImm.immune),
        'iceTo=' + (slideT ? slideT.x + ',' + slideT.y : 'null') + ', emberImm=' + !!(emberImm && emberImm.immune) + ', sparkImm=' + !!(sparkImm && sparkImm.immune));

      // E6: 探索＆育成ナビモーダル実クリック・仲間予告・編成プリセット操作・Escape閉じ
      navBtn.click();
      await wait(120);
      let modal = document.getElementById('v19-p123-nav-modal');
      const modalText = modal ? modal.textContent : '';
      const hasSections = modalText.includes('探索＆育成ナビ') && modalText.includes('仲間モンスター育成') && modalText.includes('パーティー編成プリセット');
      const autoBtn = modal ? modal.querySelector('[data-p125-auto="status"]') : null;
      if (autoBtn) autoBtn.click();
      await wait(100);
      modal = document.getElementById('v19-p123-nav-modal');
      const saveBtn = modal ? modal.querySelector('[data-p125-save="0"]') : null;
      if (saveBtn) saveBtn.click();
      await wait(100);
      const savedPresetOk = Array.isArray(st._v125PartyPresets) && st._v125PartyPresets[0].memberKeys.length >= 2;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await wait(80);
      const closedByEsc = !document.getElementById('v19-p123-nav-modal');
      record('E6_nav_modal_presets_and_esc', hasSections && savedPresetOk && closedByEsc,
        'sections=' + hasSections + ', presetSaved=' + savedPresetOk + ', escClosed=' + closedByEsc);

      // E7: フィールド毒バー表示＆解毒後自動非表示（毒沼なしマップで検証）
      st.mapId = 'shrine_wisdom';
      st.v121PoisonWardSteps = 0;
      st.party[0]._poisoned = true;
      SL.V19PoisonChain.syncFieldPoisonBar(st);
      await wait(60);
      const pBar = document.getElementById('v19-p121-field-poison-bar');
      const pBarShown = !!(pBar && getComputedStyle(pBar).display !== 'none' && pBar.textContent.includes('毒'));
      SL.V19PoisonChain.cureUnitPoison(st.party[0], 10);
      SL.V19PoisonChain.syncFieldPoisonBar(st);
      await wait(60);
      const pBarHidden = !!(pBar && getComputedStyle(pBar).display === 'none');
      record('E7_field_poison_bar_toggle', pBarShown && pBarHidden,
        'shown=' + pBarShown + ', hiddenAfterCure=' + pBarHidden);

      // E8: 実戦闘での毒/状態異常バッジ＆敵相性バッジ＆ナビ非表示確認
      const spDrg = SL.Monsters.get('kotodama_dragon') || SL.Monsters.get('sporty_wolf');
      SL.Battle.start(spDrg, 'field_start', () => {});
      await wait(950);
      st.party[0]._poisoned = true;
      SL.V19StatusTactics.tryInflictStatus(st.party[0], 'sleep', { isEnemy: false, force: true });
      SL.V19StatusTactics.castStatusWard(st, { wardTurns: 4 });
      const fakeE = [{ name: 'マグマドラゴン', id: 'magma_dragon', hp: 100, maxHp: 100, _status: { burn: 2 } }];
      SL.V19PoisonChain.onBattleStart(fakeE, st);
      SL.V19PoisonChain.syncBattleVisuals(fakeE, st);
      SL.V19StatusTactics.syncBattleVisuals(fakeE, st);
      SL.V19CompanionSynergy.syncBattleAffinityBadge(fakeE[0]);
      await wait(1300);
      const hasPoisonTag = !!document.querySelector('#battle-party-row .v19-poison-tag');
      const hasSleepTag = !!document.querySelector('#battle-party-row .v19-st-tag-sleep');
      const hasWardPill = !!document.getElementById('v19-p122-status-ward-pill');
      const affEl = document.getElementById('v19-p125-enemy-affinity');
      const hasAff = !!(affEl && affEl.textContent.includes('氷弱点') && affEl.textContent.includes('1.35倍'));
      const navHiddenInBattle = getComputedStyle(navBtn).display === 'none';
      record('E8_battle_hud_status_and_affinity', hasPoisonTag && hasSleepTag && hasWardPill && hasAff && navHiddenInBattle,
        'poison=' + hasPoisonTag + ', sleep=' + hasSleepTag + ', ward=' + hasWardPill + ', aff=' + hasAff + ', navHidden=' + navHiddenInBattle);

      // E9: 戦闘終了クリーンアップ（一時状態異常＆ベール解除）
      SL.V19StatusTactics.onBattleEnd(st);
      SL.V19PoisonChain.onBattleEnd(st);
      const clearedAfterEnd = !SL.V19StatusTactics.hasAnyStatus(st.party[0], false) && st._v122StatusWardTurns === 0;
      record('E9_battle_end_status_cleanup', clearedAfterEnd, 'cleared=' + clearedAfterEnd);

      // E10: 最終ページエラー0件確認
      record('E10_zero_page_errors_final', errs.length === 0,
        'pageErrors=' + errs.length + (errs[0] ? ' [' + errs[0] + ']' : ''));
    }
  } catch (e) {
    record('E_unhandled_exception', false, String(e && e.message || e));
  }

  const _rc = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const _rt = _rc ? setTimeout(() => { try { _rc.abort(); } catch (_) {} }, 10000) : null;
  await fetch('/__e2e_result', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, results }),
    signal: _rc ? _rc.signal : undefined,
  }).finally(() => { if (_rt) clearTimeout(_rt); }).catch(() => {});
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
        try { const j = JSON.parse(b); console.log(`  [${j.mode}] ${j.msg}`); } catch (_e) { void _e; }
        res.writeHead(204); res.end();
      });
      return;
    }
    if (urlPath === '/__e2e_result' && req.method === 'POST') {
      let b = '';
      req.on('data', (c) => { b += c; });
      req.on('end', () => {
        res.writeHead(204); res.end();
        try { resolveDone(JSON.parse(b)); } catch { resolveDone(null); }
      });
      return;
    }
    if (urlPath === '/__e2e') {
      let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
      html = html.replace(/<head[^>]*>/i, (m) => `${m}\n${preHeadSpy}`);
      html = html.replace(/<\/body>/i, `${buildHarness(mode)}\n</body>`);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }
    const resolvedRoot = path.resolve(rootDir);
    let filePath = path.resolve(resolvedRoot, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
    if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
    if (!fs.existsSync(filePath)) { res.writeHead(404); return res.end('Not Found'); }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => server.listen(0, '0.0.0.0', r));
  const port = server.address().port;
  const winProfile = `${winTemp}\\sl_p126_${mode}_${Date.now()}`;
  console.log(`\n=== [${label}] http://${wslIp}:${port}/__e2e ===`);

  const proc = spawn(
    chromeExe,
    [
      '--headless=new', '--disable-gpu', '--window-size=1280,820',
      '--disable-extensions', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
      `--user-data-dir=${winProfile}`, '--no-first-run', '--no-default-browser-check',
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
    try { execFileSync('cmd.exe', ['/c', 'rmdir', '/s', '/q', winProfile], { stdio: 'ignore' }); } catch (_e) { void _e; }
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

const r1 = await runSuite('Phase 121-125 RPG本編 (~/gakusyu)', rpgDir, 'rpg');
let r2 = { passed: 0, failed: 0 };
if (fs.existsSync(path.join(homeDir, 'index.html'))) {
  r2 = await runSuite('Phase 121-125 家庭学習版 (~/kateigakusyu)', homeDir, 'home_study');
}

const totalPass = r1.passed + r2.passed;
const totalFail = r1.failed + r2.failed;
console.log(`\n========================================`);
console.log(`PHASE 126 REAL CHROME E2E: ${totalPass} PASSED, ${totalFail} FAILED`);
console.log(`========================================`);
process.exit(totalFail === 0 ? 0 : 1);
