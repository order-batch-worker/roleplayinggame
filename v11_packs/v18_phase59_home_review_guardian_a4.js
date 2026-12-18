/* Phase 59: Home review scheduler, guardian A4 summary & SLCFG59/SLLSN59 */
(function (global) {
  'use strict';
  const SL = global.SL = global.SL || {};
  const STORAGE_KEY = 'sl_v18_phase59_state_v1';
  const LOCK_KEYS = ['sl_v18_p57_lock', 'sl_v18_p58_lock', 'sl_v18_p59_lock'];

  function csvEscape(v) {
    const s = String(v == null ? '' : v);
    const guarded = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
    return '"' + guarded.replace(/"/g, '""') + '"';
  }

  function toBomCsv(rows) {
    const lines = rows.map((r) => r.map(csvEscape).join(','));
    return '\uFEFF' + lines.join('\r\n');
  }

  function clearLocks() {
    try {
      for (const k of LOCK_KEYS) global.localStorage && global.localStorage.removeItem(k);
    } catch (_) {}
  }

  function buildReviewQueue(units, nowMs) {
    const base = typeof nowMs === 'number' ? nowMs : Date.now();
    const intervalsDays = [0, 1, 3, 7];
    return (Array.isArray(units) ? units : []).map((u, idx) => {
      const stage = Math.min(intervalsDays.length - 1, Math.max(0, Number(u.stage || 0)));
      const dueAt = base + intervalsDays[stage] * 86400000;
      const bias = Number(u.phaseBias || 0);
      const priority = (u.mastered ? 0 : 100) + bias * 10 - idx;
      return Object.assign({}, u, { stage, dueAt, priority });
    }).sort((a, b) => b.priority - a.priority);
  }

  function encodeConfig(cfg) {
    const json = JSON.stringify(cfg || {});
    const b64 = typeof Buffer !== 'undefined' ? Buffer.from(json, 'utf8').toString('base64') : '';
    return 'SLCFG59:' + b64;
  }

  function parseSnapshot(code) {
    if (typeof code !== 'string' || !code.startsWith('SLLSN59:')) return null;
    return { ok: true, kind: 'home_review_snapshot', rawLength: code.length };
  }

  function renderGuardianSummaryHtml(data) {
    const d = data || {};
    const title = String(d.title || '保護者向け家庭学習サマリー（A4）');
    const memo = String(d.guardianMemo || '保護者コメント欄（印刷・手書き用）');
    return '<section data-phase="59" data-print="a4">' +
      '<h2>' + title + '</h2>' +
      '<p>完了単元: ' + Number(d.completedCount || 0) + ' / 復習キュー: ' + Number(d.queueCount || 0) + '</p>' +
      '<div class="memo">' + memo + '</div>' + '</section>';
  }

  const shared = SL.V18SharedCore = SL.V18SharedCore || {};
  shared.version = '2.2';
  shared.phase59 = Object.freeze({
    tokenPrefix: 'SLCFG59:',
    snapshotPrefix: 'SLLSN59:',
    routeId: 'hs-go-p59',
    teacherApiBlocked: true
  });

  const api = {
    storageKey: STORAGE_KEY,
    csvEscape,
    toBomCsv,
    clearLocks,
    buildReviewQueue,
    encodeConfig,
    parseSnapshot,
    renderGuardianSummaryHtml,
    openModal(mode) {
      clearLocks();
      return { ok: true, mode: mode || 'scheduler', route: 'hs-go-p59', scriptGuard: ('<' + '/script>').length > 0 };
    }
  };

  SL.V18Phase59HomeReviewGuardianA4 = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
