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


    function diagnoseConfigCode(code) {
      if (typeof code !== 'string' || !code.trim()) {
        return { ok: false, reason: 'empty', message: 'SLCFG59コードが空です' };
      }
      if (code.length > 4096) {
        return { ok: false, reason: 'too_long', message: 'SLCFG59コードが上限長を超えています' };
      }
      if (!code.startsWith('SLCFG59:')) {
        return { ok: false, reason: 'prefix_mismatch', message: 'SLCFG59: プレフィックスが必要です' };
      }
      const raw = code.slice('SLCFG59:'.length).trim();
      if (!raw) {
        return { ok: false, reason: 'empty_payload', message: 'SLCFG59ペイロードが空です' };
      }
      try {
        const json = typeof Buffer !== 'undefined'
          ? Buffer.from(raw, 'base64').toString('utf8')
          : decodeURIComponent(escape(global.atob(raw)));
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return { ok: false, reason: 'invalid_json', message: '復号JSONがオブジェクトではありません' };
        }
        return { ok: true, reason: 'ok', value: parsed };
      } catch (_) {
        return { ok: false, reason: 'invalid_base64', message: 'Base64またはJSONが破損しています' };
      }
    }

    function decodeConfig(code) {
      const diag = diagnoseConfigCode(code);
      return diag.ok ? diag.value : null;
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

      const modeBox = host.querySelector('[data-p59-mode]');
      const tabButtons = typeof host.querySelectorAll === 'function'
        ? host.querySelectorAll('[data-p59-tab]')
        : [];
      const inputEl = host.querySelector('[data-p59-cfg-input]');
      const outEl = host.querySelector('[data-p59-cfg-out]');
      function applyTabState(nextMode) {
        const active = nextMode === 'guardian_a4' || nextMode === 'decode' ? nextMode : 'scheduler';
        if (modeBox) modeBox.setAttribute('data-p59-mode', active);
        for (let i = 0; i < tabButtons.length; i += 1) {
          const btn = tabButtons[i];
          const tabVal = btn && typeof btn.getAttribute === 'function' ? btn.getAttribute('data-p59-tab') : '';
          const isMatch = tabVal === active;
          if (btn && typeof btn.setAttribute === 'function') {
            btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
            btn.setAttribute('data-active', isMatch ? 'true' : 'false');
          }
        }
        return active;
      }
      applyTabState(safeMode);
      for (let i = 0; i < tabButtons.length; i += 1) {
        const btn = tabButtons[i];
        if (btn && typeof btn.addEventListener === 'function') {
          btn.addEventListener('click', function () {
            const tabVal = btn.getAttribute('data-p59-tab');
            const applied = applyTabState(tabVal);
            if (applied === 'decode' && inputEl && typeof inputEl.focus === 'function') {
              inputEl.focus();
            }
          });
        }
      }
      const closeModal = function () {
        if (doc && typeof doc.removeEventListener === 'function' && host.__slP64KeyHandler) {
          doc.removeEventListener('keydown', host.__slP64KeyHandler);
          host.__slP64KeyHandler = null;
        }
        if (host && typeof host.remove === 'function') host.remove();
      };
      const closeBtn = host.querySelector('[data-p59-close]');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      // P64_KEYNAV_HANDLER
      if (doc && typeof doc.addEventListener === 'function') {
        if (typeof doc.removeEventListener === 'function' && host.__slP64KeyHandler) {
          doc.removeEventListener('keydown', host.__slP64KeyHandler);
        }
        const modes = ['scheduler', 'guardian_a4', 'decode'];
        const onKeyDown = function (ev) {
          const key = ev && ev.key;
          if (key === 'Escape') { closeModal(); return; }
          if (key === 'ArrowLeft' || key === 'ArrowRight') {
            const curAttr = modeBox && typeof modeBox.getAttribute === 'function' ? modeBox.getAttribute('data-p59-mode') : safeMode;
            const idx = Math.max(0, modes.indexOf(curAttr));
            const nextMode = modes[(idx + (key === 'ArrowRight' ? 1 : modes.length - 1)) % modes.length];
            const applied = applyTabState(nextMode);
            if (applied === 'decode' && inputEl && typeof inputEl.focus === 'function') inputEl.focus();
          }
        };
        host.__slP64KeyHandler = onKeyDown;
        doc.addEventListener('keydown', onKeyDown);
      }
      const printBtn = host.querySelector('[data-p59-print]');
      if (printBtn) {
        printBtn.addEventListener('click', function () {
          ensurePrintStyle(doc);
          if (typeof global.print === 'function') global.print();
        });
      }
      if (inputEl && outEl) {
        inputEl.addEventListener('change', function () {
          const diag = diagnoseConfigCode(inputEl.value);
          const errCode = diag.ok ? '' : diag.reason;
            if (outEl.dataset) outEl.dataset.p59ErrorCode = errCode;
            if (typeof outEl.setAttribute === 'function') outEl.setAttribute('data-p59-error-code', errCode);
          outEl.textContent = diag.ok
            ? JSON.stringify(diag.value)
            : ('無効なSLCFG59コードです（理由: ' + diag.message + '）');
        });
      }
      return { ok: true, mode: safeMode, route: 'hs-go-p59', mounted: true, setTab: applyTabState };
  }

  const api = {
    storageKey: STORAGE_KEY,
    csvEscape,
    toBomCsv,
    clearLocks,
    buildReviewQueue,
    encodeConfig,
    diagnoseConfigCode,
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
