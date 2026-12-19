/* Star Lineage Edu - Phase 27: Full Save Data 1-Button Transfer (Online <-> Offline) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18SaveTransfer && SL.V18SaveTransfer._ver >= 1) return;

  var MODAL_ID = "v18-save-transfer-modal";
  var DB_NAME = "StarLineageSaveDB_v4";
  var STORE_NAME = "kv";
  var pendingImportData = null;

  function openIDB() {
    return new Promise(function (resolve) {
      if (typeof indexedDB === "undefined") return resolve(null);
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
  }

  function readAllIDB() {
    return openIDB().then(function (db) {
      if (!db) return {};
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_NAME, "readonly");
          var st = tx.objectStore(STORE_NAME);
          var out = {};
          var req = st.openCursor();
          req.onsuccess = function (e) {
            var cur = e.target.result;
            if (cur) { out[String(cur.key)] = cur.value; cur.continue(); }
            else { try { db.close(); } catch (_) {} resolve(out); }
          };
          req.onerror = function () { try { db.close(); } catch (_) {} resolve(out); };
        } catch (e) { resolve({}); }
      });
    });
  }

  function writeAllIDB(entries, overwrite) {
    return openIDB().then(function (db) {
      if (!db) return 0;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_NAME, "readwrite");
          var st = tx.objectStore(STORE_NAME);
          if (overwrite) st.clear();
          var keys = Object.keys(entries || {});
          for (var i = 0; i < keys.length; i++) st.put(entries[keys[i]], keys[i]);
          tx.oncomplete = function () { try { db.close(); } catch (_) {} resolve(keys.length); };
          tx.onerror = function () { try { db.close(); } catch (_) {} resolve(0); };
        } catch (e) { resolve(0); }
      });
    });
  }

  function collectLocalStorage() {
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k) out[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return out;
  }

  function buildPayload() {
    return readAllIDB().then(function (idbData) {
      var lsData = collectLocalStorage();
      var src = (typeof location !== "undefined" && location.protocol === "file:") ? "オフライン版(file)" : ((typeof location !== "undefined" && location.host) || "ネット版");
      return {
        format: "hoshivatari_full_backup_v1",
        exportedAt: new Date().toISOString(),
        source: src,
        localStorage: lsData,
        indexedDB: { dbName: DB_NAME, storeName: STORE_NAME, entries: idbData }
      };
    });
  }

  function downloadJSON(obj, prefix) {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var ts = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "_" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    var fname = (prefix || "hoshivatari_full_backup_") + ts + ".json";
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
    return fname;
  }

  function summarizePayload(data) {
    var ls = (data && data.localStorage) || {};
    var idb = (data && data.indexedDB && data.indexedDB.entries) || {};
    var lsKeys = Object.keys(ls);
    var idbKeys = Object.keys(idb);
    var tags = [];
    if (idbKeys.length > 0) tags.push("本編RPGセーブ(" + idbKeys.length + "件)");
    if (lsKeys.some(function (k) { return k.indexOf("island") >= 0; })) tags.push("ほしぞらアイランドEX");
    if (lsKeys.some(function (k) { return k.indexOf("megahub") >= 0 || k.indexOf("v17_") >= 0; })) tags.push("大型ゲーム館(MegaHub)");
    if (lsKeys.some(function (k) { return k.indexOf("park") >= 0; })) tags.push("学習パーク");
    return {
      exportedAt: (data && data.exportedAt) || "不明",
      source: (data && data.source) || "不明",
      idbCount: idbKeys.length,
      lsCount: lsKeys.length,
      tags: tags.length ? tags.join(" / ") : "設定・その他記録"
    };
  }

  function applyImport(data, mode, autoBackup) {
    var run = function () {
      var overwrite = (mode === "overwrite");
      try {
        if (overwrite) localStorage.clear();
        var ls = (data && data.localStorage) || {};
        Object.keys(ls).forEach(function (k) { localStorage.setItem(k, ls[k]); });
      } catch (e) {}
      var entries = (data && data.indexedDB && data.indexedDB.entries) || {};
      return writeAllIDB(entries, overwrite).then(function (cnt) {
        return { ok: true, idbCount: cnt, lsCount: Object.keys((data && data.localStorage) || {}).length };
      });
    };
    if (autoBackup) {
      return buildPayload().then(function (cur) {
        downloadJSON(cur, "hoshivatari_pre_import_auto_backup_");
        return run();
      });
    }
    return run();
  }

  function openModal() {
    var old = document.getElementById(MODAL_ID);
    if (old) old.remove();
    pendingImportData = null;

    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.style.cssText = "position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.78);display:flex;align-items:center;justify-content:center;padding:12px;";
    wrap.innerHTML =
      '<div style="background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;max-width:520px;width:100%;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.6);font-family:sans-serif;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
          '<h3 style="margin:0;font-size:17px;color:#7dd3fc;">💾 全セーブデータ 一括移行（ネット版 ⇔ オフライン版）</h3>' +
          '<button type="button" id="v18-st-close" style="background:#334155;color:#fff;border:none;border-radius:8px;padding:4px 10px;cursor:pointer;">✕</button>' +
        '</div>' +
        '<p style="font-size:12px;color:#cbd5e1;margin:0 0 12px;">本編RPG全スロット（IndexedDB）＋ほしぞらアイランドEX・大型ゲーム館・設定等（localStorage）を1つのJSONファイルで一括バックアップ・復元できます。</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<button type="button" id="v18-st-export" style="flex:1;background:#0284c7;color:#fff;border:none;border-radius:8px;padding:10px;font-weight:bold;cursor:pointer;">⬇ 全データを書き出す(.json)</button>' +
          '<label style="flex:1;background:#16a34a;color:#fff;border-radius:8px;padding:10px;font-weight:bold;cursor:pointer;text-align:center;">⬆ ファイルを選んで読み込む<input type="file" id="v18-st-file" accept=".json,application/json" style="display:none;"></label>' +
        '</div>' +
        '<div id="v18-st-preview" style="display:none;background:#1e293b;border:1px solid #475569;border-radius:10px;padding:10px;font-size:12px;margin-bottom:10px;"></div>' +
        '<div id="v18-st-msg" style="font-size:12px;color:#fde047;min-height:18px;"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    var closeFn = function () { wrap.remove(); };
    wrap.querySelector("#v18-st-close").addEventListener("click", closeFn);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closeFn(); });

    var msgEl = wrap.querySelector("#v18-st-msg");
    var prevEl = wrap.querySelector("#v18-st-preview");

    wrap.querySelector("#v18-st-export").addEventListener("click", function () {
      (SL.V18SaveTransfer && SL.V18SaveTransfer.buildPayload ? SL.V18SaveTransfer.buildPayload() : buildPayload()).then(function (payload) {
        var fn = downloadJSON(payload);
        var s = (SL.V18SaveTransfer && SL.V18SaveTransfer.summarizePayload ? SL.V18SaveTransfer.summarizePayload(payload) : summarizePayload(payload));
        msgEl.textContent = "✅ 書き出し完了: " + fn + "（本編DB " + s.idbCount + "件 / 拡張・設定 " + s.lsCount + "件）";
      });
    });

    wrap.querySelector("#v18-st-file").addEventListener("change", function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var parsed = JSON.parse(String(fr.result || "{}"));
          if (!parsed || parsed.format !== "hoshivatari_full_backup_v1") {
            msgEl.textContent = "⚠ 対応していないファイル形式です。";
            return;
          }
          pendingImportData = parsed;
          var s = (SL.V18SaveTransfer && SL.V18SaveTransfer.summarizePayload ? SL.V18SaveTransfer.summarizePayload(parsed) : summarizePayload(parsed));
          prevEl.style.display = "block";
          prevEl.innerHTML =
            '<div><b>書き出し日時:</b> ' + s.exportedAt + '</div>' +
            '<div><b>書き出し元:</b> ' + s.source + '</div>' +
            '<div><b>本編DB件数:</b> ' + s.idbCount + '件 / <b>拡張・設定件数:</b> ' + s.lsCount + '件</div>' +
            '<div style="margin-bottom:8px;"><b>含まれる記録:</b> ' + s.tags + '</div>' +
            '<div style="margin-bottom:8px;">' +
              '<label style="margin-right:12px;"><input type="radio" name="v18stmode" value="merge" checked> マージ（既存を残して統合）</label>' +
              '<label><input type="radio" name="v18stmode" value="overwrite"> 完全上書き</label>' +
            '</div>' +
            '<div style="margin-bottom:10px;"><label><input type="checkbox" id="v18-st-autobk" checked> 取り込み前に現在データを自動バックアップする</label></div>' +
            '<button type="button" id="v18-st-apply" style="width:100%;background:#f59e0b;color:#0f172a;border:none;border-radius:8px;padding:9px;font-weight:bold;cursor:pointer;">✅ この内容で取り込んで再読み込み</button>';
          prevEl.querySelector("#v18-st-apply").addEventListener("click", function () {
            var modeEl = prevEl.querySelector('input[name="v18stmode"]:checked');
            var autoBk = !!prevEl.querySelector("#v18-st-autobk").checked;
            (SL.V18SaveTransfer && SL.V18SaveTransfer.applyImport ? SL.V18SaveTransfer.applyImport : applyImport)(pendingImportData, modeEl ? modeEl.value : "merge", autoBk).then(function () {
              msgEl.textContent = "✅ 取り込み完了！再読み込みします...";
              setTimeout(function () { if (typeof location !== "undefined" && location.reload) location.reload(); }, 600);
            });
          });
        } catch (e) {
          msgEl.textContent = "⚠ JSONの読み込みに失敗しました。";
        }
      };
      fr.readAsText(file);
    });
  }

  function injectButtons() {
    var topbar = document.querySelector(".topbar-controls");
    if (topbar && !document.getElementById("v18-topbar-transfer-btn")) {
      var b = document.createElement("button");
      b.type = "button";
      b.id = "v18-topbar-transfer-btn";
      b.textContent = "💾移行";
      b.title = "セーブデータの引き継ぎ";
      b.style.cssText = "background:#0369a1;color:#fff;border:1px solid #38bdf8;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:bold;cursor:pointer;";
      b.addEventListener("click", openModal);
      topbar.appendChild(b);
    }
    var exTrBtn = document.getElementById("v18-title-transfer-btn");
    if (exTrBtn && !exTrBtn._v18TransferTitleBound) {
      exTrBtn._v18TransferTitleBound = true;
      exTrBtn.addEventListener("click", openModal);
    }
    var cont = document.getElementById("btn-continue");
    if (cont && cont.parentElement && !document.getElementById("v18-title-transfer-btn")) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.id = "v18-title-transfer-btn";
      tb.className = "title-btn";
      tb.textContent = "💾 データ引き継ぎ";
      tb.addEventListener("click", openModal);
      cont.parentElement.insertBefore(tb, cont.nextSibling); if (SL.V18OnboardingUX && SL.V18OnboardingUX.organizeTitleMenu) SL.V18OnboardingUX.organizeTitleMenu();
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectButtons);
    else setTimeout(injectButtons, 120);
  }

  SL.V18SaveTransfer = {
    _ver: 1,
    openModal: openModal,
    buildPayload: buildPayload,
    summarizePayload: summarizePayload,
    applyImport: applyImport
  };
})();
