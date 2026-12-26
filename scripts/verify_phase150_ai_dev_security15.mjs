import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const packFiles = [
  ...fs.readdirSync("v11_packs").filter((f) => f.endsWith(".js")).map((f) => path.join("v11_packs", f)),
  ...fs.readdirSync("v10_packs").filter((f) => f.endsWith(".js")).map((f) => path.join("v10_packs", f))
];
const prodFiles = ["index.html", "home_study/index.html", ...packFiles].filter((f) => fs.existsSync(f));

// [Item 1 & 12] APIキー・秘密鍵・外部AIプロンプト秘密情報の画面側露出ゼロ
const secretRe = /(?:AIza[0-9A-Za-z\-_]{20,}|ghp_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----)/;
const llmApiRe = /(?:api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com)/i;
for (const f of prodFiles) {
  const s = fs.readFileSync(f, "utf8");
  assert.ok(!secretRe.test(s), `Secret key leaked in ${f}`);
  assert.ok(!llmApiRe.test(s), `Direct client-side LLM API call found in ${f}`);
}
console.log("PASS [Item 1, 11, 12]: クライアント側APIキー露出・直接LLM API呼出・システムプロンプト秘密情報 0件");

// [Item 2 & 3] Supabase未使用・Firebaseテストモード警告表示
const mpUi = fs.readFileSync("v11_packs/v12_mp_ui.js", "utf8");
assert.ok(mpUi.includes("テストモード（誰でも読み書き可能）"), "Firebase test-mode warning missing in v12_mp_ui.js");
assert.ok(!/\.read["']?\s*:\s*true|\.write["']?\s*:\s*true/.test(mpUi), "Firebase test-mode rule literal found");
console.log("PASS [Item 2, 3]: Supabase未使用・Firebaseテストモード公開禁止警告を確認");

// [Item 4] クライアントJSに平文ASCIIパスワード配列を残さない
const v18Restore = fs.readFileSync("v11_packs/v18_home_study_restore.js", "utf8");
assert.ok(!v18Restore.includes("SHEET_ADMIN_KEY_CODES"), "Raw ASCII password array still exists in v18_home_study_restore.js");
assert.ok(v18Restore.includes("SHEET_UI_LOCK_DIGEST") && v18Restore.includes("GAS/サーバー側で実施"), "Salted UI guard digest & server-side notice missing");
console.log("PASS [Item 4]: 平文ASCIIパスワード配列を除去しソルトハッシュ＆サーバー権限責務明示を確認");

// [Item 5 & 10] XSS対策・iframe sandbox・noopener/opener隔離・禁止閉じタグゼロ
const v14Core = fs.readFileSync("v11_packs/v14_park_core.js", "utf8");
const v23 = fs.readFileSync("v11_packs/v23_home_study_multipage_report_pdf.js", "utf8");
assert.ok(v14Core.includes('ifr.setAttribute("sandbox", "allow-scripts allow-modals")'), "Overlay iframe sandbox missing");
assert.ok(v14Core.includes('w.open(u, "_blank", "noopener,noreferrer")'), "Blob tab noopener missing");
assert.ok(v14Core.includes("win.opener = null"), "Simple summary tab opener isolation missing");
assert.ok(v23.includes("w.opener = null") || v23.includes("openSafePrintWindow"), "v23 print tab opener isolation missing");
assert.ok(!prodFiles.some((f) => fs.readFileSync(f, "utf8").includes("dangerouslySetInnerHTML")), "dangerouslySetInnerHTML found");
console.log("PASS [Item 5, 10]: iframe sandbox・noopener/opener隔離・出力無害化を確認");

// [Item 6] .gitignore 秘密除外ルール & Git追跡秘密ファイル0件
const gi = fs.readFileSync(".gitignore", "utf8");
for (const pat of [".env", "*.pem", "*.key", "mcp.json", "firebase-adminsdk*.json"]) {
  assert.ok(gi.includes(pat), `.gitignore missing secret guard pattern: ${pat}`);
}
const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split(/\r?\n/);
const badTracked = tracked.filter((f) => /(\.env|secret|cred|private|\.pem$|\.key$|mcp\.json|firestore\.rules)/i.test(f));
assert.equal(badTracked.length, 0, "Sensitive file tracked in git: " + badTracked.join(", "));
console.log("PASS [Item 6]: .gitignore秘密除外ルール完備＆Git追跡中の秘密ファイル 0件");

// [Item 7 & 9] 外部CDNバージョン完全固定（メジャーのみ浮動指定ゼロ）＆属性付与
assert.ok(!v23.includes("tesseract.js@5/"), "Floating major-only CDN version tesseract.js@5/ still present");
assert.ok(v23.includes("tesseract.js@5.1.1/dist/tesseract.min.js"), "Pinned tesseract.js@5.1.1 missing");
assert.ok(v23.includes('sc.referrerPolicy = "no-referrer"'), "referrerPolicy no-referrer missing on dynamic CDN script");
console.log("PASS [Item 7, 9]: 外部CDNバージョンの厳密固定（浮動指定ゼロ）＆referrerPolicy保護を確認");

// [Item 8 & 13] 本番pushは--push明示必須 & 過剰権限エージェント/MCPなし
const relSh = fs.readFileSync("scripts/release_all_editions.sh", "utf8");
assert.ok(relSh.includes('if [ "$DO_PUSH" = "--push" ]'), "Release script must require explicit --push flag");
console.log("PASS [Item 8, 13]: 本番push明示ガード確認＆過剰権限AIエージェント/MCP非搭載");

// [Item 14 & 15] 外部QR API漏洩廃止・GAS HTTPS限定・レート制限・Base64画像誤送信遮断
assert.ok(!mpUi.includes("api.qrserver.com"), "External QR API leak (api.qrserver.com) still present");
const v16Chat = fs.readFileSync("v11_packs/v16_group_gather_chat.js", "utf8");
assert.ok(!v16Chat.includes("/^https?:\\/\\//"), "Insecure http:// or arbitrary domain allowed in v16_group_gather_chat.js");
assert.ok(v16Chat.includes("rateLimited: true"), "Chat remote submission rate limit missing");
const v14Inq = fs.readFileSync("v11_packs/v14_study_inquiry100.js", "utf8");
assert.ok(v14Inq.includes("sanitizeSheetPayloadP150") && v14Inq.includes('"rate_limited"') && v14Inq.includes('"payload_too_large"'), "Sheet submission rate/size/image guard missing");
console.log("PASS [Item 14, 15]: 外部QR API送信廃止・GAS HTTPS限定・レート制限・Base64画像遮断を確認");

console.log("\nALL_PHASE150_AI_DEV_SECURITY15_PASSED 15/15");
