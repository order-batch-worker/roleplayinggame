/**
 * 星渡りの系譜 DX - 教員向け 安全な Google Apps Script (GAS) 受信テンプレート (Phase 151)
 *
 * 【導入手順】
 * 1. スプレッドシートの「拡張機能 → Apps Script」に貼り付け
 * 2. スクリプトプロパティに以下を設定（コードへ直書き禁止！）:
 *    - SHEET_ID : 保存先スプレッドシートID
 *    - TEACHER_TOKEN : 任意の32文字以上ランダム文字列（必要な場合）
 * 3. 「デプロイ → 新しいデプロイ → ウェブアプリ」で公開
 */

const MAX_BODY_BYTES = 80000;       // 80KB上限
const DAILY_MAX_ROWS = 2000;        // 1日あたり最大書込件数（DoW/荒らし対策）
const ALLOWED_SHEET_NAME = "学習記録";

function sanitizeSpreadsheetCell(val) {
  let s = String(val == null ? "" : val).slice(0, 1000);
  // Excel/スプレッドシート数式インジェクション防御
  if (/^\s*[=+\-@\t\r]/.test(s) && !/^\s*-\d+(\.\d+)?$/.test(s)) {
    s = "'" + s;
  }
  return s;
}

function doPost(e) {
  try {
    if (!e || !e.postData || typeof e.postData.contents !== "string") {
      return jsonResp({ ok: false, error: "empty_body" });
    }
    const raw = e.postData.contents;
    if (raw.length > MAX_BODY_BYTES) {
      return jsonResp({ ok: false, error: "payload_too_large" });
    }
    if (/"(?:__proto__|constructor|prototype)"\s*:/i.test(raw)) {
      return jsonResp({ ok: false, error: "forbidden_key" });
    }
    if (/data:image\//i.test(raw)) {
      return jsonResp({ ok: false, error: "raw_image_not_allowed" });
    }

    const data = JSON.parse(raw);
    const props = PropertiesService.getScriptProperties();

    // 任意トークン認証（設定されている場合はサーバー側で厳密照合）
    const expectedToken = props.getProperty("TEACHER_TOKEN") || "";
    if (expectedToken && String(data.teacherToken || "") !== expectedToken) {
      return jsonResp({ ok: false, error: "unauthorized" });
    }

    // 日次レート上限（CacheService）
    const cache = CacheService.getScriptCache();
    const todayKey = "cnt_" + Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd");
    const curCount = Number(cache.get(todayKey) || "0");
    if (curCount >= DAILY_MAX_ROWS) {
      return jsonResp({ ok: false, error: "daily_quota_exceeded" });
    }

    const sheetId = props.getProperty("SHEET_ID");
    const ss = sheetId ? SpreadsheetApp.openById(sheetId) : SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(ALLOWED_SHEET_NAME) || ss.insertSheet(ALLOWED_SHEET_NAME);

    // 許可フィールドのみ抽出・無害化して追記
    const row = [
      new Date(),
      sanitizeSpreadsheetCell(data.recordType || "home_study"),
      sanitizeSpreadsheetCell(data.grade || ""),
      sanitizeSpreadsheetCell(data.subject || ""),
      sanitizeSpreadsheetCell(data.attainmentLevel || ""),
      Number(data.rank || 0),
      sanitizeSpreadsheetCell(data.summary || data.text || "")
    ];
    sh.appendRow(row);
    cache.put(todayKey, String(curCount + 1), 86400);

    return jsonResp({ ok: true });
  } catch (err) {
    return jsonResp({ ok: false, error: "internal_error" });
  }
}

function jsonResp(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
