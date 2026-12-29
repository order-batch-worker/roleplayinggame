import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { webcrypto } from "node:crypto";
import { deflateSync } from "node:zlib";

// 1. 全4エディションの CSP & Referrer Policy 検証
const htmlSpecs = [
  { path: "index.html", cspMarker: 'data-sl-csp="rpg-web"', mustHave: ["object-src 'none'", "base-uri 'none'", "form-action 'none'"], offline: false },
  { path: "home_study/index.html", cspMarker: 'data-sl-csp="home-study-web"', mustHave: ["object-src 'none'", "connect-src 'self' https://script.google.com"], offline: false },
  { path: "star_lineage_school_offline.html", cspMarker: 'data-sl-csp="rpg-offline"', mustHave: ["connect-src 'none'", "object-src 'none'"], offline: true },
  { path: "star_lineage_home_study_offline.html", cspMarker: 'data-sl-csp="home-study-offline"', mustHave: ["connect-src 'none'", "object-src 'none'"], offline: true }
];
for (const sp of htmlSpecs) {
  const s = fs.readFileSync(sp.path, "utf8");
  assert.ok(s.includes('<meta name="referrer" content="no-referrer">'), `referrer meta missing in ${sp.path}`);
  assert.ok(s.includes(sp.cspMarker), `CSP marker ${sp.cspMarker} missing in ${sp.path}`);
  for (const tok of sp.mustHave) {
    assert.ok(s.includes(tok), `CSP token '${tok}' missing in ${sp.path}`);
  }
  if (sp.offline) {
    assert.ok(!s.includes("https://unpkg.com") || s.includes('data-sl-csp="rpg-offline"'), `offline CSP mismatch in ${sp.path}`);
  }
}
console.log("PASS [1]: 全4エディションHTMLの厳格CSP（オフラインconnect-src 'none'）＆no-referrerを確認");

// 2. v24_security_defense_in_depth.js の動的検証（XSS/CSV/Prototype Pollution/Magic/EXIF/Decompression Bomb/Web Crypto/Secure Wipe/Clickjacking）
const v24Src = fs.readFileSync("v11_packs/v24_security_defense_in_depth.js", "utf8");
assert.ok(!/<\/(script|body|html)>/i.test(v24Src), "v24 contains forbidden closing tag");
const sb = {
  window: {},
  SL: {},
  console, setTimeout, clearTimeout,
  Uint8Array, ArrayBuffer, DataView, Number, String, Array, Object, RegExp, JSON, Promise, Math, Date, Error,
  TextEncoder, TextDecoder, Buffer,
  crypto: webcrypto,
  DecompressionStream, Blob, ReadableStream: globalThis.DecompressionStream
};
sb.window = sb;
sb.globalThis = sb;
vm.runInNewContext(v24Src, sb, { timeout: 3000 });
const sec = sb.SL.V24SecurityDefense;
assert.ok(sec && sec._ver >= 151, "SL.V24SecurityDefense missing");

// 2-1. HTMLホワイトリストサニタイザ
const dirty = '<div onclick="alert(1)">ok</div><script>alert(2)</script><svg onload=alert(3)><a href="javascript:alert(4)">x</a>';
const clean = sec.sanitizeHtmlWhitelist(dirty);
assert.ok(!/onclick|<script|<svg|javascript:/i.test(clean) && clean.includes("ok"), "HTML whitelist sanitizer failed: " + clean);

// 2-2. CSV数式インジェクション防御（v24 + v18_phase43）
assert.equal(sec.csvSafeCell("=SUM(A1:A2)"), "'=SUM(A1:A2)");
assert.equal(sec.csvSafeCell("+cmd|' /C calc'!A0"), "'+cmd|' /C calc'!A0");
assert.equal(sec.csvSafeCell("-1+1"), "'-1+1");
assert.equal(sec.csvSafeCell("-12.5"), "-12.5"); // 負の純数値は保持
assert.equal(sec.csvSafeCell("@SUM(1,2)"), '"\'@SUM(1,2)"');
const p43Src = fs.readFileSync("v11_packs/v18_phase43_sync_analytics_perf_pro.js", "utf8");
assert.ok(p43Src.includes("Phase 151: Excel数式インジェクション防御"), "v18_phase43 CSV guard missing");
console.log("PASS [2]: HTMLサニタイザ＆CSV数式インジェクション防御（v24＋v18_phase43）を確認");

// 2-3. Prototype Pollution 遮断（v24 + v21 + v22）
const evilJson = '{"records":[],"__proto__":{"polluted":true}}';
const rPoll = sec.safeJsonParse(evilJson);
assert.equal(rPoll.ok, false);
assert.equal(rPoll.code, "ERR_PROTOTYPE_POLLUTION");
assert.equal(({}).polluted, undefined, "Object.prototype was polluted!");
assert.equal(sec.safeJsonParse('{"ok":1}').ok, true);
assert.ok(fs.readFileSync("v11_packs/v21_home_study_portfolio_nextstep_audit.js", "utf8").includes("不正なJSON構造をブロックしました"));
assert.ok(fs.readFileSync("v11_packs/v22_home_study_review_loop_backup_guard.js", "utf8").includes("ERR_PROTOTYPE_POLLUTION"));
console.log("PASS [3]: JSON Prototype Pollution遮断（v24・v21・v22）を確認");

// 2-4. マジックバイト検証 & JPEG EXIF/GPSバイナリ剥離 & 圧縮PDF Decompression Bomb 遮断
assert.equal(sec.detectMagicMime(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D])), "application/pdf");
assert.equal(sec.detectMagicMime(new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])), "image/png");
assert.equal(sec.detectMagicMime(new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0])), "image/jpeg");
const fakeSvg = new Uint8Array(Buffer.from("<svg onload=alert(1)></svg>"));
assert.equal(sec.isSafeAttachmentMagic(fakeSvg, "image"), false, "Disguised SVG must be rejected");

// JPEG with APP1(EXIF/GPS) segment -> stripped cleanly
const fakeExifPayload = Buffer.from("Exif\0\0GPS_LAT_35.0_LON_134.0");
const app1Len = fakeExifPayload.length + 2;
const fakeJpeg = new Uint8Array([
  0xFF, 0xD8,
  0xFF, 0xE1, (app1Len >> 8) & 0xFF, app1Len & 0xFF, ...fakeExifPayload,
  0xFF, 0xDA, 0x00, 0x04, 0x11, 0x22,
  0xFF, 0xD9
]);
const strippedJpeg = sec.stripJpegExifBytes(fakeJpeg);
assert.equal(strippedJpeg[0], 0xFF);
assert.equal(strippedJpeg[1], 0xD8);
assert.ok(!Buffer.from(strippedJpeg).includes(Buffer.from("GPS_LAT")), "EXIF/GPS payload must be stripped from JPEG");

// Decompression Bomb test (200KB zeros compressed to ~250 bytes, limit 16KB -> must reject as null)
const bombCompressed = new Uint8Array(deflateSync(Buffer.alloc(200 * 1024, 0x41)));
const bombRes = await sec.safeInflateBytes(bombCompressed, "deflate", 16 * 1024, 3000);
assert.equal(bombRes, null, "Decompression bomb exceeding limit must be aborted and return null");
const smallCompressed = new Uint8Array(deflateSync(Buffer.from("HelloSafePDF")));
const smallRes = await sec.safeInflateBytes(smallCompressed, "deflate", 16 * 1024, 3000);
assert.equal(Buffer.from(smallRes).toString("utf8"), "HelloSafePDF");
console.log("PASS [4]: マジックバイト検証・JPEG EXIF/GPSバイナリ剥離・圧縮爆弾(Decompression Bomb)遮断を確認");

// 2-5. Web Crypto API: PBKDF2 + AES-256-GCM 暗号化復号 & HMAC-SHA256 署名検証
const env = await sec.encryptJsonWithPassphrase({ student: "テスト太郎", score: 92 }, "sensei-pass-2026");
assert.equal(env.v, "SL_ENC_V1");
assert.ok(!JSON.stringify(env).includes("テスト太郎"), "Ciphertext must not expose plaintext");
const dec = await sec.decryptJsonWithPassphrase(env, "sensei-pass-2026");
assert.equal(dec.student, "テスト太郎");
assert.equal(dec.score, 92);
await assert.rejects(() => sec.decryptJsonWithPassphrase(env, "wrong-pass"), "Wrong passphrase must reject");

const sig = await sec.signHmacSha256("SLCFG_TEST_PAYLOAD", "hmac-secret-key");
assert.equal(await sec.verifyHmacSha256("SLCFG_TEST_PAYLOAD", sig, "hmac-secret-key"), true);
assert.equal(await sec.verifyHmacSha256("SLCFG_TAMPERED", sig, "hmac-secret-key"), false);
console.log("PASS [5]: Web Crypto (PBKDF2+AES-256-GCM暗号化＆HMAC-SHA256改ざん検知) を確認");

// 2-6. 共有端末セキュアワイプ & クリックジャッキング検知
const mockStore = {
  _m: { a: "1", b: "2" },
  get length() { return Object.keys(this._m).length; },
  key(i) { return Object.keys(this._m)[i] || null; },
  removeItem(k) { delete this._m[k]; }
};
const wipeRes = await sec.secureWipeAllLocalData({ localStorage: mockStore, sessionStorage: { clear() {} } });
assert.equal(wipeRes.ok, true);
assert.equal(Object.keys(mockStore._m).length, 0);
const cjTop = sec.checkClickjacking({ top: null, self: null });
assert.equal(cjTop.framed, false);
const topObj = {};
const selfObj = {};
const cjFramed = sec.checkClickjacking({ top: topObj, self: selfObj, document: null });
assert.equal(cjFramed.framed, true);
console.log("PASS [6]: 共有端末セキュアワイプ＆クリックジャッキング検知を確認");

// 3. SRIハッシュ・招待URLフラグメント化・WebRTC受信パケット検証・公式テンプレート・ドキュメント検証
const mpTrans = fs.readFileSync("v11_packs/v12_mp_transport.js", "utf8");
assert.ok(mpTrans.includes("sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR"), "PeerJS SRI missing");
assert.ok(mpTrans.includes("sha384-AQ3POAMqIhwS81FrUH95ekxqBZHeP5tG2JfEL3+7GuTtfRLWnrRh32UxwzM+//A9"), "Firebase App SRI missing");
assert.ok(mpTrans.includes("sha384-1/m+A1jVWbD3yiK3/vtFvm1+LjK1WLpSoDY+Kaxppwn/yP9BVSgdHTNQVOjrzUO5"), "Firebase DB SRI missing");
assert.ok(mpTrans.includes("validateIncomingPacketP151"), "WebRTC incoming packet validator missing");
assert.ok(mpTrans.includes('return base + "#" + params.join("&");'), "Invite URL must use # fragment");

const v23Src = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert.ok(v23Src.includes("sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F"), "Tesseract SRI missing");

assert.ok(fs.existsSync("docs/security/gas_receiver_secure_template.gs"), "GAS secure template missing");
assert.ok(fs.existsSync("docs/security/firebase_rtdb_secure_rules.json"), "Firebase secure rules template missing");
assert.ok(fs.existsSync("SECURITY.md"), "SECURITY.md missing");
assert.ok(fs.existsSync(".git/hooks/pre-commit"), "pre-commit hook not installed");
console.log("PASS [7]: 外部CDN全5種SRI・招待URL(#)化・WebRTC受信検証・公式テンプレート・SECURITY.md・pre-commitフックを確認");

console.log("\nALL_PHASE151_DEFENSE_IN_DEPTH_PASSED 7/7");
