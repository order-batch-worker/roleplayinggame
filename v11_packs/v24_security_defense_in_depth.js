/* v24_security_defense_in_depth.js - Phase 151: Defense-in-Depth Security Core */
(function () {
  "use strict";
  var G = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : {});
  var SL = (G.SL = G.SL || {});
  if (SL.V24SecurityDefense && SL.V24SecurityDefense._ver >= 151) return;

  var MAX_JSON_BYTES = 2 * 1024 * 1024; // 2MB
  var MAX_JSON_DEPTH = 16;
  var MAX_PDF_INFLATE_BYTES = 30 * 1024 * 1024; // 30MB Decompression Bomb guard
  var MAX_IMAGE_PIXELS = 25000000; // 25MP
  var MAX_IMAGE_DIM = 8192;
  var FORBIDDEN_KEYS = { "__proto__": 1, "constructor": 1, "prototype": 1 };
  var trackedBlobUrls = [];

  // 1. HTMLエスケープ & Trusted Types志向 DOM生成・ホワイトリストサニタイザ
  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createSafeEl(doc, tag, attrs, text) {
    var d = doc || (typeof document !== "undefined" ? document : null);
    if (!d || typeof d.createElement !== "function") return null;
    var safeTag = String(tag || "div").toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!safeTag || /^(script|iframe|object|embed|link|meta|base|form)$/.test(safeTag)) safeTag = "div";
    var el = d.createElement(safeTag);
    if (attrs && typeof attrs === "object") {
      Object.keys(attrs).forEach(function (k) {
        if (/^on/i.test(k) || k === "srcdoc" || k === "href" || k === "src") return;
        if (k === "style" || k === "class" || k === "id" || k === "type" || k === "role" || k.indexOf("data-") === 0 || k.indexOf("aria-") === 0) {
          el.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  function sanitizeHtmlWhitelist(rawHtml) {
    var s = String(rawHtml == null ? "" : rawHtml);
    // 危険タグ（script/style/iframe/object/embed/svg/math/base/meta/link/form）を丸ごと除去
    s = s.replace(/<\s*(script|style|iframe|object|embed|svg|math|base|meta|link|form)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "");
    s = s.replace(/<\s*(script|style|iframe|object|embed|svg|math|base|meta|link|form)\b[^>]*\/?>/gi, "");
    // イベントハンドラ属性・javascript:/vbscript:/data:text/html を除去
    s = s.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    s = s.replace(/\b(?:javascript|vbscript)\s*:/gi, "blocked:");
    s = s.replace(/data\s*:\s*(?:text\/html|image\/svg\+xml)/gi, "blocked:");
    return s;
  }

  // 2. CSV数式インジェクション防御（負の純数値のみ許容し = + - @ \t \r を無害化）
  function csvSafeCell(v) {
    var s = String(v == null ? "" : v).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var trimmed = s.replace(/^\s+/, "");
    if (/^[=+@\t\r]/.test(s) || /^[=+@]/.test(trimmed) || (/^-/.test(trimmed) && !/^-\d+(\.\d+)?$/.test(trimmed))) {
      s = "'" + s;
    }
    if (/[",\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  // 3. JSON Prototype Pollution 遮断 & サイズ・深さ制限パーサ
  function hasForbiddenKeyRecursive(obj, depth) {
    if (depth > MAX_JSON_DEPTH) return "ERR_JSON_DEPTH";
    if (!obj || typeof obj !== "object") return null;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) {
        var r = hasForbiddenKeyRecursive(obj[i], depth + 1);
        if (r) return r;
      }
      return null;
    }
    var keys = Object.keys(obj);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (FORBIDDEN_KEYS[k]) return "ERR_PROTOTYPE_POLLUTION";
      var r2 = hasForbiddenKeyRecursive(obj[k], depth + 1);
      if (r2) return r2;
    }
    return null;
  }

  function stripForbiddenKeys(obj, depth) {
    if (depth > MAX_JSON_DEPTH) return null;
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) {
      return obj.map(function (item) { return stripForbiddenKeys(item, depth + 1); });
    }
    var out = {};
    Object.keys(obj).forEach(function (k) {
      if (FORBIDDEN_KEYS[k]) return;
      out[k] = stripForbiddenKeys(obj[k], depth + 1);
    });
    return out;
  }

  function safeJsonParse(rawStr, opts) {
    var o = opts || {};
    var maxBytes = Number(o.maxBytes) > 0 ? Number(o.maxBytes) : MAX_JSON_BYTES;
    if (typeof rawStr !== "string") return { ok: false, code: "ERR_NOT_STRING", value: null };
    if (rawStr.length > maxBytes) return { ok: false, code: "ERR_JSON_TOO_LARGE", value: null };
    if (/"(?:__proto__|constructor|prototype)"\s*:/i.test(rawStr) && !o.allowStripOnly) {
      return { ok: false, code: "ERR_PROTOTYPE_POLLUTION", value: null };
    }
    var parsed;
    try {
      parsed = JSON.parse(rawStr);
    } catch (_) {
      return { ok: false, code: "ERR_JSON_SYNTAX", value: null };
    }
    var checkErr = hasForbiddenKeyRecursive(parsed, 0);
    if (checkErr) {
      if (o.allowStripOnly && checkErr === "ERR_PROTOTYPE_POLLUTION") {
        return { ok: true, code: "STRIPPED", value: stripForbiddenKeys(parsed, 0) };
      }
      return { ok: false, code: checkErr, value: null };
    }
    return { ok: true, code: "OK", value: parsed };
  }

  // 4. マジックバイト検証（PDF / PNG / JPEG / WebP / GIF）＆ 偽装テキスト/SVG検知
  function detectMagicMime(bytes) {
    var u8 = bytes instanceof Uint8Array ? bytes : (bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : null);
    if (!u8 || u8.length < 4) return "unknown";
    // PDF: %PDF-
    if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46) return "application/pdf";
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (u8.length >= 8 && u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4E && u8[3] === 0x47) return "image/png";
    // JPEG: FF D8 FF
    if (u8[0] === 0xFF && u8[1] === 0xD8 && u8[2] === 0xFF) return "image/jpeg";
    // GIF: GIF87a / GIF89a
    if (u8.length >= 6 && u8[0] === 0x47 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x38) return "image/gif";
    // WebP: RIFF....WEBP
    if (u8.length >= 12 && u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46 &&
        u8[8] === 0x57 && u8[9] === 0x45 && u8[10] === 0x42 && u8[11] === 0x50) return "image/webp";
    // Dangerous active markup disguise check (<svg, <html, <script, <?xml)
    var headStr = "";
    var lim = Math.min(u8.length, 128);
    for (var i = 0; i < lim; i++) headStr += String.fromCharCode(u8[i]);
    if (/^\s*(?:<\?xml|<!doctype\s+html|<html|<script|<svg)/i.test(headStr)) return "dangerous/markup";
    return "unknown";
  }

  function isSafeAttachmentMagic(bytes, expectKind) {
    var mime = detectMagicMime(bytes);
    if (mime === "dangerous/markup") return false;
    if (expectKind === "pdf") return mime === "application/pdf";
    if (expectKind === "image") return mime === "image/png" || mime === "image/jpeg" || mime === "image/webp" || mime === "image/gif";
    return mime !== "unknown";
  }

  // 5. 圧縮PDF Decompression Bomb 対策付き安全展開（30MB上限 & 5秒タイムアウト）
  function safeInflateBytes(bytes, fmt, maxBytes, timeoutMs) {
    if (typeof DecompressionStream !== "function") return Promise.resolve(null);
    var limit = Number(maxBytes) > 0 ? Number(maxBytes) : MAX_PDF_INFLATE_BYTES;
    var tMs = Number(timeoutMs) > 0 ? Number(timeoutMs) : 5000;
    return new Promise(function (resolve) {
      var settled = false;
      var finish = function (val) {
        if (!settled) { settled = true; clearTimeout(tid); resolve(val); }
      };
      var tid = setTimeout(function () { finish(null); }, tMs);
      try {
        var ds = new DecompressionStream(fmt);
        var reader = (typeof Blob === "function" && Blob.prototype && typeof Blob.prototype.stream === "function")
          ? new Blob([bytes]).stream().pipeThrough(ds).getReader()
          : (typeof ReadableStream === "function"
            ? new ReadableStream({ start: function (ctrl) { ctrl.enqueue(bytes); ctrl.close(); } }).pipeThrough(ds).getReader()
            : null);
        if (!reader) { finish(null); return; }
        var chunks = [];
        var total = 0;
        function pump() {
          reader.read().then(function (step) {
            if (settled) { try { reader.cancel(); } catch (_) { void _; } return; }
            if (step.done) {
              var out = new Uint8Array(total);
              var off = 0;
              for (var i = 0; i < chunks.length; i++) {
                out.set(chunks[i], off);
                off += chunks[i].length;
              }
              finish(out);
              return;
            }
            var val = step.value;
            if (val && val.byteLength) {
              total += val.byteLength;
              if (total > limit) {
                try { reader.cancel(); } catch (_) { void _; }
                finish(null);
                return;
              }
              chunks.push(val);
            }
            pump();
          }).catch(function () { finish(null); });
        }
        pump();
      } catch (_) {
        finish(null);
      }
    });
  }

  // 6. JPEG バイナリから EXIF/GPS (APP1 0xFFE1) & APP13/COM セグメントを直接剥離
  function stripJpegExifBytes(input) {
    var u8 = input instanceof Uint8Array ? input : (input instanceof ArrayBuffer ? new Uint8Array(input) : null);
    if (!u8 || u8.length < 4 || u8[0] !== 0xFF || u8[1] !== 0xD8) return u8;
    var parts = [u8.subarray(0, 2)];
    var pos = 2;
    while (pos + 1 < u8.length) {
      if (u8[pos] !== 0xFF) {
        parts.push(u8.subarray(pos));
        break;
      }
      var marker = u8[pos + 1];
      // SOS (0xDA) or EOI (0xD9): 残り全バイナリ（実画像データ）を保持して終了
      if (marker === 0xDA || marker === 0xD9) {
        parts.push(u8.subarray(pos));
        break;
      }
      // RST / TEM (パラメータなし)
      if ((marker >= 0xD0 && marker <= 0xD7) || marker === 0x01) {
        parts.push(u8.subarray(pos, pos + 2));
        pos += 2;
        continue;
      }
      if (pos + 3 >= u8.length) break;
      var segLen = (u8[pos + 2] << 8) | u8[pos + 3];
      if (segLen < 2 || pos + 2 + segLen > u8.length) {
        parts.push(u8.subarray(pos));
        break;
      }
      // APP1 (EXIF/GPS/XMP = 0xE1), APP13 (IPTC = 0xED), COM (コメント = 0xFE) を剥離
      if (marker !== 0xE1 && marker !== 0xED && marker !== 0xFE) {
        parts.push(u8.subarray(pos, pos + 2 + segLen));
      }
      pos += 2 + segLen;
    }
    var total = 0;
    for (var i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total);
    var offset = 0;
    for (var j = 0; j < parts.length; j++) {
      out.set(parts[j], offset);
      offset += parts[j].length;
    }
    return out;
  }

  function isSafeImageDimensions(w, h) {
    var nw = Number(w) || 0, nh = Number(h) || 0;
    if (nw <= 0 || nh <= 0) return false;
    return nw <= MAX_IMAGE_DIM && nh <= MAX_IMAGE_DIM && (nw * nh) <= MAX_IMAGE_PIXELS;
  }

  // 7. Web Crypto API: PBKDF2 + AES-256-GCM 端末内暗号化 & HMAC-SHA256 署名検証
  function getSubtleCrypto() {
    var c = G.crypto || (typeof crypto !== "undefined" ? crypto : null);
    return (c && c.subtle) ? c : null;
  }

  function u8ToB64(u8) {
    var bin = "";
    for (var i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
    if (typeof btoa === "function") return btoa(bin);
    if (typeof Buffer !== "undefined") return Buffer.from(u8).toString("base64");
    return "";
  }

  function b64ToU8(b64) {
    if (typeof atob === "function") {
      var bin = atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(b64, "base64"));
    return new Uint8Array(0);
  }

  function u8ToHex(u8) {
    var s = "";
    for (var i = 0; i < u8.length; i++) s += ("0" + u8[i].toString(16)).slice(-2);
    return s;
  }

  function timingSafeEqualStr(a, b) {
    var sa = String(a || ""), sb = String(b || "");
    var diff = sa.length ^ sb.length;
    var len = Math.min(sa.length, sb.length);
    for (var i = 0; i < len; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
    return diff === 0;
  }

  function encryptJsonWithPassphrase(dataObj, passphrase) {
    var c = getSubtleCrypto();
    if (!c || typeof TextEncoder === "undefined") return Promise.reject(new Error("Web Crypto API unavailable"));
    var pass = String(passphrase || "");
    if (pass.length < 4) return Promise.reject(new Error("Passphrase must be at least 4 characters"));
    var enc = new TextEncoder();
    var salt = new Uint8Array(16);
    var iv = new Uint8Array(12);
    c.getRandomValues(salt);
    c.getRandomValues(iv);
    return c.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"])
      .then(function (baseKey) {
        return c.subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: 100000, hash: "SHA-256" },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["encrypt"]
        );
      })
      .then(function (aesKey) {
        var plainBytes = enc.encode(JSON.stringify(dataObj));
        return c.subtle.encrypt({ name: "AES-GCM", iv: iv }, aesKey, plainBytes);
      })
      .then(function (cipherBuf) {
        return {
          v: "SL_ENC_V1",
          alg: "PBKDF2-SHA256-AES256GCM",
          iter: 100000,
          salt: u8ToB64(salt),
          iv: u8ToB64(iv),
          ct: u8ToB64(new Uint8Array(cipherBuf))
        };
      });
  }

  function decryptJsonWithPassphrase(envelope, passphrase) {
    var c = getSubtleCrypto();
    if (!c || typeof TextEncoder === "undefined" || typeof TextDecoder === "undefined") {
      return Promise.reject(new Error("Web Crypto API unavailable"));
    }
    if (!envelope || envelope.v !== "SL_ENC_V1" || !envelope.salt || !envelope.iv || !envelope.ct) {
      return Promise.reject(new Error("Invalid encrypted envelope"));
    }
    var enc = new TextEncoder();
    var salt = b64ToU8(envelope.salt);
    var iv = b64ToU8(envelope.iv);
    var ct = b64ToU8(envelope.ct);
    var iter = Math.min(500000, Math.max(100000, Number(envelope.iter) || 100000));
    return c.subtle.importKey("raw", enc.encode(String(passphrase || "")), "PBKDF2", false, ["deriveKey"])
      .then(function (baseKey) {
        return c.subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"]
        );
      })
      .then(function (aesKey) {
        return c.subtle.decrypt({ name: "AES-GCM", iv: iv }, aesKey, ct);
      })
      .then(function (plainBuf) {
        var txt = new TextDecoder().decode(new Uint8Array(plainBuf));
        var parsed = safeJsonParse(txt);
        if (!parsed.ok) throw new Error(parsed.code);
        return parsed.value;
      });
  }

  function signHmacSha256(payloadStr, secret) {
    var c = getSubtleCrypto();
    if (!c || typeof TextEncoder === "undefined") return Promise.reject(new Error("Web Crypto API unavailable"));
    var enc = new TextEncoder();
    return c.subtle.importKey("raw", enc.encode(String(secret || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
      .then(function (key) { return c.subtle.sign("HMAC", key, enc.encode(String(payloadStr || ""))); })
      .then(function (sig) { return u8ToHex(new Uint8Array(sig)); });
  }

  function verifyHmacSha256(payloadStr, expectedHex, secret) {
    return signHmacSha256(payloadStr, secret).then(function (actualHex) {
      return timingSafeEqualStr(actualHex, String(expectedHex || "").toLowerCase());
    });
  }

  // 8. 共有端末向けワンクリック完全消去（セキュアワイプ）
  function registerBlobUrl(url) {
    if (typeof url === "string" && url.indexOf("blob:") === 0) trackedBlobUrls.push(url);
  }

  function secureWipeAllLocalData(opts) {
    var o = opts || {};
    var ls = o.localStorage || (typeof localStorage !== "undefined" ? localStorage : null);
    var ss = o.sessionStorage || (typeof sessionStorage !== "undefined" ? sessionStorage : null);
    var removedKeys = 0;
    try {
      if (ls && typeof ls.length === "number" && typeof ls.key === "function") {
        var keys = [];
        for (var i = 0; i < ls.length; i++) keys.push(ls.key(i));
        keys.forEach(function (k) {
          if (k != null) {
            try { ls.removeItem(k); removedKeys++; } catch (_) { void _; }
          }
        });
      } else if (ls && typeof ls.clear === "function") {
        ls.clear();
      }
    } catch (_) { void _; }
    try { if (ss && typeof ss.clear === "function") ss.clear(); } catch (_) { void _; }
    try {
      if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        trackedBlobUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (_) { void _; } });
        trackedBlobUrls = [];
      }
    } catch (_) { void _; }
    var idb = o.indexedDB || (typeof indexedDB !== "undefined" ? indexedDB : null);
    var baseDbNames = ["StarLineageSaveDB_v4", "SLHomeStudyArchiveDB_v1", "SLHomeStudyPdfArchive_v1"];
    var collectDbs = (idb && typeof idb.databases === "function")
      ? Promise.resolve().then(function () { return idb.databases(); }).then(function (list) {
          var set = Object.create(null);
          baseDbNames.forEach(function (n) { set[n] = true; });
          if (Array.isArray(list)) {
            list.forEach(function (d) { if (d && typeof d.name === "string" && d.name) set[d.name] = true; });
          }
          return Object.keys(set);
        }).catch(function () { return baseDbNames; })
      : Promise.resolve(baseDbNames);

    var deleteDbsPromise = collectDbs.then(function (dbNames) {
      var dbPromises = [];
      if (idb && typeof idb.deleteDatabase === "function") {
        dbNames.forEach(function (name) {
          dbPromises.push(new Promise(function (resolve) {
            try {
              var req = idb.deleteDatabase(name);
              req.onsuccess = function () { resolve(true); };
              req.onerror = function () { resolve(false); };
              req.onblocked = function () { resolve(false); };
            } catch (_) { resolve(false); }
          }));
        });
      }
      return Promise.all(dbPromises);
    });

    var cacheApi = o.caches || (typeof caches !== "undefined" ? caches : null);
    var deleteCachesPromise = (cacheApi && typeof cacheApi.keys === "function" && typeof cacheApi.delete === "function")
      ? Promise.resolve().then(function () { return cacheApi.keys(); }).then(function (cNames) {
          if (!Array.isArray(cNames) || !cNames.length) return [];
          return Promise.all(cNames.map(function (cn) {
            return Promise.resolve().then(function () { return cacheApi.delete(cn); }).catch(function () { return false; });
          }));
        }).catch(function () { return []; })
      : Promise.resolve([]);

    return Promise.all([deleteDbsPromise, deleteCachesPromise]).then(function (pair) {
      var dbRes = pair[0] || [];
      var cacheRes = pair[1] || [];
      return {
        ok: true,
        removedLocalStorageKeys: removedKeys,
        deletedDatabases: dbRes.filter(Boolean).length,
        deletedCaches: cacheRes.filter(Boolean).length
      };
    });
  }

  function openSecureWipeDialog() {
    if (typeof document === "undefined" || !document.body) return false;
    var existing = document.getElementById("v24-secure-wipe-modal");
    if (existing) existing.remove();
    var ov = createSafeEl(document, "div", {
      id: "v24-secure-wipe-modal",
      style: "position:fixed;inset:0;z-index:2147483645;background:rgba(2,6,23,.86);display:flex;align-items:center;justify-content:center;padding:16px;"
    });
    var card = createSafeEl(document, "div", {
      style: "max-width:460px;width:100%;background:#0f172a;border:2px solid #f43f5e;border-radius:14px;padding:18px;color:#f8fafc;font-family:sans-serif;"
    });
    var h = createSafeEl(document, "h3", { style: "margin:0 0 10px;color:#fda4af;font-size:17px;" }, "🧹 共有端末データ完全消去（セキュアワイプ）");
    var p = createSafeEl(document, "p", { style: "margin:0 0 14px;font-size:13.5px;line-height:1.6;color:#cbd5e1;" }, "このブラウザ内に保存されている学習記録・設定・IndexedDB画像アーカイブ・一時データをすべて完全消去します。学校の共有端末などで利用を終える際に使用してください。");
    var row = createSafeEl(document, "div", { style: "display:flex;gap:8px;justify-content:flex-end;" });
    var btnCancel = createSafeEl(document, "button", { type: "button", style: "padding:8px 14px;border-radius:8px;border:1px solid #64748b;background:#1e293b;color:#e2e8f0;font-weight:700;cursor:pointer;" }, "キャンセル");
    var btnExec = createSafeEl(document, "button", { type: "button", style: "padding:8px 14px;border-radius:8px;border:1px solid #fda4af;background:#be123c;color:#fff;font-weight:800;cursor:pointer;" }, "完全消去を実行");
    btnCancel.onclick = function () { ov.remove(); };
    btnExec.onclick = function () {
      secureWipeAllLocalData().then(function () {
        ov.remove();
        try { if (typeof location !== "undefined" && typeof location.reload === "function") location.reload(); } catch (_) { void _; }
      });
    };
    row.appendChild(btnCancel);
    row.appendChild(btnExec);
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(row);
    ov.appendChild(card);
    document.body.appendChild(ov);
    return true;
  }

  // 9. クリックジャッキング対策フレームバスター
  function checkClickjacking(winObj) {
    var w = winObj || (typeof window !== "undefined" ? window : null);
    if (!w || !w.top || !w.self) return { framed: false, blocked: false };
    var isFramed = false;
    try {
      isFramed = (w.top !== w.self);
    } catch (_) {
      isFramed = true;
    }
    if (isFramed && w.document && w.document.body && !w.document.getElementById("v24-clickjack-guard")) {
      var shield = createSafeEl(w.document, "div", {
        id: "v24-clickjack-guard",
        style: "position:fixed;inset:0;z-index:2147483647;background:#020617;color:#fef08a;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:sans-serif;"
      });
      if (shield) {
        shield.appendChild(createSafeEl(w.document, "h2", { style: "margin:0 0 12px;" }, "🛡️ セキュリティ保護：外部フレーム内での表示をブロックしました"));
        shield.appendChild(createSafeEl(w.document, "p", { style: "margin:0;color:#cbd5e1;font-size:14px;" }, "クリックジャッキング防止のため、このアプリは必ずブラウザの通常タブで直接開いてご利用ください。"));
        w.document.body.appendChild(shield);
      }
      return { framed: true, blocked: true };
    }
    return { framed: isFramed, blocked: false };
  }

  // 起動時に自動フレームバスターチェック（テスト用通常トップレベルでは何もしない）
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { checkClickjacking(); });
    } else {
      checkClickjacking();
    }
  }

  // Phase 153: 段階移行用の共通安全印刷・別タブ出力ヘルパー（opener隔離＋<script>除去）
  function openSafePrintWindow(html, opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var host = o.hostWin || (typeof window !== "undefined" ? window : null);
    if (!host || typeof host.open !== "function") return null;
    var target = o.target || "_blank";
    var features = typeof o.features === "string" ? o.features : undefined;
    var w = null;
    try {
      w = features !== undefined ? host.open("", target, features) : host.open("", target);
    } catch (_) {
      return null;
    }
    if (!w) return null;
    try { w.opener = null; } catch (_) { void _; }
    if (w.document) {
      var safeDoc = String(html == null ? "" : html);
      if (o.allowScript !== true) {
        safeDoc = safeDoc
          .replace(new RegExp("<script\\b[\\s\\S]*?<" + "/script>", "gi"), "")
          .replace(/<script\b[^>]*>/gi, "");
      }
      try {
        if (typeof w.document.open === "function") w.document.open();
        w.document.write(safeDoc);
        if (typeof w.document.close === "function") w.document.close();
      } catch (_) { void _; }
      try {
        if (typeof w.document.querySelectorAll === "function") {
          var _actBtns = w.document.querySelectorAll("[data-sl-print-act]");
          for (var _ai = 0; _ai < _actBtns.length; _ai++) {
            (function (btn) {
              var act = btn && typeof btn.getAttribute === "function" ? btn.getAttribute("data-sl-print-act") : "";
              if (btn && typeof btn.addEventListener === "function") {
                btn.addEventListener("click", function () {
                  try {
                    if (act === "print" && typeof w.print === "function") w.print();
                    else if (act === "close" && typeof w.close === "function") w.close();
                  } catch (e) { void e; }
                });
              }
            })(_actBtns[_ai]);
          }
        }
      } catch (e) { void e; }
      try { w.opener = null; } catch (_) { void _; }
      if (o.focus !== false) { try { if (typeof w.focus === "function") w.focus(); } catch (_) { void _; } }
      if (o.autoPrint === true) {
        var _pDelay = typeof o.autoPrintDelayMs === "number" && o.autoPrintDelayMs > 0 ? o.autoPrintDelayMs : 0;
        if (_pDelay > 0 && typeof setTimeout === "function") {
          setTimeout(function () { try { if (typeof w.print === "function") w.print(); } catch (_) { void _; } }, _pDelay);
        } else {
          try { if (typeof w.print === "function") w.print(); } catch (_) { void _; }
        }
      }
    }
    return w;
  }
  SL.V24SecurityDefense = {
    _ver: 151,
    MAX_JSON_BYTES: MAX_JSON_BYTES,
    MAX_JSON_DEPTH: MAX_JSON_DEPTH,
    MAX_PDF_INFLATE_BYTES: MAX_PDF_INFLATE_BYTES,
    MAX_IMAGE_PIXELS: MAX_IMAGE_PIXELS,
    MAX_IMAGE_DIM: MAX_IMAGE_DIM,
    escHtml: escHtml,
    createSafeEl: createSafeEl,
    sanitizeHtmlWhitelist: sanitizeHtmlWhitelist,
    csvSafeCell: csvSafeCell,
    safeJsonParse: safeJsonParse,
    stripForbiddenKeys: stripForbiddenKeys,
    detectMagicMime: detectMagicMime,
    isSafeAttachmentMagic: isSafeAttachmentMagic,
    safeInflateBytes: safeInflateBytes,
    stripJpegExifBytes: stripJpegExifBytes,
    isSafeImageDimensions: isSafeImageDimensions,
    encryptJsonWithPassphrase: encryptJsonWithPassphrase,
    decryptJsonWithPassphrase: decryptJsonWithPassphrase,
    signHmacSha256: signHmacSha256,
    verifyHmacSha256: verifyHmacSha256,
    registerBlobUrl: registerBlobUrl,
    secureWipeAllLocalData: secureWipeAllLocalData,
    openSecureWipeDialog: openSecureWipeDialog,
    checkClickjacking: checkClickjacking,
    openSafePrintWindow: openSafePrintWindow
  };
})();
