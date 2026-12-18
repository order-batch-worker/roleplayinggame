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


  function decodeConfig(code) {
    if (typeof code !== 'string' || !code.startsWith('SLCFG59:')) return null;
    const raw = code.slice('SLCFG59:'.length).trim();
    if (!raw) return null;
    try {
      const json = typeof Buffer !== 'undefined'
        ? Buffer.from(raw, 'base64').toString('utf8')
        : decodeURIComponent(escape(global.atob(raw)));
      const parsed = JSON.parse(json);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function ensurePrintStyle(doc) {
    if (!doc || !doc.head || doc.getElementById('sl-p59-print-style')) return;
    const style = doc.createElement('style');
    style.id = 'sl-p59-print-style';
    const atMedia = '@' + 'media print';
    const atPage = '@' + 'page';
    style.textContent =
      atPage + ' { size: A4 portrait; margin: 12mm; } ' +
      atMedia + ' { body * { visibility: hidden; } #sl-p59-modal, #sl-p59-modal * { visibility: visible; } #sl-p59-modal { position: static; inset: auto; box-shadow: none; } .sl-p59-no-print { display: none !important; } }';
    doc.head.appendChild(style);
  }

  function mountUiModal(mode, payload) {
    const doc = global.document;
    clearLocks();
    if (!doc || !doc.body) {
      return { ok: true, mode: mode || 'scheduler', route: 'hs-go-p59', mounted: false };
    }
    ensurePrintStyle(doc);
    let host = doc.getElementById('sl-p59-modal');
    if (!host) {
      host = doc.createElement('div');
      host.id = 'sl-p59-modal';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      doc.body.appendChild(host);
    }
    const safeMode = mode === 'guardian_a4' || mode === 'decode' ? mode : 'scheduler';
    const summaryHtml = renderGuardianSummaryHtml(payload || {});
    const closeLabel = '閉じる';
    const printLabel = 'A4印刷';
    const decodeLabel = 'SLCFG59復号';
    host.innerHTML =
      '<div class="sl-p59-card">' +
        '<div class="sl-p59-no-print">' +
          '<button type="button" data-p59-tab="scheduler">復習キュー</button>' +
          '<button type="button" data-p59-tab="guardian_a4">保護者A4</button>' +
          '<button type="button" data-p59-tab="decode">' + decodeLabel + '</button>' +
          '<button type="button" data-p59-print">' + printLabel + '</button>' +
          '<button type="button" data-p59-close">' + closeLabel + '</button>' +
        '</div>' +
        '<div data-p59-mode="' + safeMode + '">' + summaryHtml + '</div>' +
        '<div class="sl-p59-no-print"><input type="text" data-p59-cfg-input placeholder="SLCFG59:..." /><output data-p59-cfg-out></output></div>' +
      '</div>';

    const closeBtn = host.querySelector('[data-p59-close]');
    if (closeBtn) closeBtn.addEventListener('click', function () { host.remove(); });
    const printBtn = host.querySelector('[data-p59-print]');
    if (printBtn && typeof global.print === 'function') printBtn.addEventListener('click', function () { global.print(); });
    const inputEl = host.querySelector('[data-p59-cfg-input]');
    const outEl = host.querySelector('[data-p59-cfg-out]');
    if (inputEl && outEl) {
      inputEl.addEventListener('change', function () {
        const res = decodeConfig(inputEl.value);
        outEl.textContent = res ? JSON.stringify(res) : '無効なSLCFG59コードです';
      });
    }
    return { ok: true, mode: safeMode, route: 'hs-go-p59', mounted: true };
  }

  const api = {
    storageKey: STORAGE_KEY,
    csvEscape,
    toBomCsv,
    clearLocks,
    buildReviewQueue,
    encodeConfig,
    decodeConfig,
    mountUiModal,
    parseSnapshot,
    renderGuardianSummaryHtml,
    openModal(mode) {
      clearLocks();
      return { ok: true, mode: mode || 'scheduler', route: 'hs-go-p59', scriptGuard: ('<' + '/script>').length > 0 };
    }
  };

  SL.V18Phase59HomeReviewGuardianA4 = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
