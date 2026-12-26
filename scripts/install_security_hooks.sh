#!/usr/bin/env bash
set -euo pipefail

HOOK_BODY='#!/usr/bin/env bash
set -euo pipefail

# NUL区切りで空白・特殊文字入りパスも安全に走査（Phase 157）
while IFS= read -r -d "" f; do
  [ -n "$f" ] || continue

  # 1. 秘密ファイル・環境ファイルの誤コミット遮断
  if printf "%s\n" "$f" | grep -qiE "(^|/)\.env(\.|$)|\.(pem|key|p12|pfx)$|(secret|credential|serviceAccountKey|firebase-adminsdk).*\.json$|(^|/)\.?mcp\.json$"; then
    echo "[PRE-COMMIT BLOCK] 秘密情報・鍵ファイルがステージされています: $f"
    exit 1
  fi

  [ -f "$f" ] || continue

  # 2. JS構文チェック
  case "$f" in
    *.js|*.mjs|*.cjs)
      node --check "$f"
      ;;
  esac

  # 3. JSパック内の禁止リテラル閉じタグ遮断
  case "$f" in
    v11_packs/*.js|v10_packs/*.js)
      if grep -qiE "</(script|body|html)>" "$f"; then
        echo "[PRE-COMMIT BLOCK] JSパックに禁止リテラル閉じタグが含まれています: $f"
        exit 1
      fi
      ;;
  esac

  # 4. 秘密鍵・APIキーリテラル & Bidi/Trojan Source制御文字の混入遮断
  case "$f" in
    *.js|*.mjs|*.html|*.gs|*.json|*.sh|*.py)
      if grep -qE "(AIza[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----)" "$f"; then
        echo "[PRE-COMMIT BLOCK] APIキーまたは秘密鍵リテラルが検出されました: $f"
        exit 1
      fi
      node -e "const fs=require(\"fs\");const s=fs.readFileSync(process.argv[1],\"utf8\");if(/[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/.test(s)){console.error(\"[PRE-COMMIT BLOCK] Bidi/Trojan Source制御文字が検出されました: \"+process.argv[1]);process.exit(1);}" "$f"
      ;;
  esac
done < <(git diff --cached --name-only --diff-filter=ACM -z)
exit 0
'

for repo in "$HOME/gakusyu" "$HOME/kateigakusyu"; do
  if [ -d "$repo/.git/hooks" ]; then
    printf '%s' "$HOOK_BODY" > "$repo/.git/hooks/pre-commit"
    chmod +x "$repo/.git/hooks/pre-commit"
    echo "[OK] installed pre-commit hook: $repo/.git/hooks/pre-commit"
  fi
done
