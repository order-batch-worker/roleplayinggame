#!/usr/bin/env bash
set -e

HOOK_BODY='#!/usr/bin/env bash
set -e

staged=$(git diff --cached --name-only --diff-filter=ACM)
[ -z "$staged" ] && exit 0

# 1. 秘密ファイル・環境ファイルの誤コミット遮断
if echo "$staged" | grep -qiE "(^|/)\.env(\.|$)|\.(pem|key|p12|pfx)$|(secret|credential|serviceAccountKey|firebase-adminsdk).*\.json$|(^|/)\.?mcp\.json$"; then
  echo "[PRE-COMMIT BLOCK] 秘密情報・鍵ファイルがステージされています:"
  echo "$staged" | grep -iE "(^|/)\.env(\.|$)|\.(pem|key|p12|pfx)$|(secret|credential|serviceAccountKey|firebase-adminsdk).*\.json$|(^|/)\.?mcp\.json$"
  exit 1
fi

# 2. JS構文＆禁止リテラル閉じタグ＆秘密鍵リテラル混入チェック
for f in $staged; do
  [ -f "$f" ] || continue
  case "$f" in
    *.js|*.mjs|*.cjs)
      node --check "$f"
      ;;
  esac
  case "$f" in
    v11_packs/*.js|v10_packs/*.js)
      if grep -qiE "</(script|body|html)>" "$f"; then
        echo "[PRE-COMMIT BLOCK] JSパックに禁止リテラル閉じタグが含まれています: $f"
        exit 1
      fi
      ;;
  esac
  case "$f" in
    *.js|*.mjs|*.html|*.gs|*.json|*.sh)
      if grep -qE "(AIza[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,}|sk-[0-9A-Za-z]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----)" "$f"; then
        echo "[PRE-COMMIT BLOCK] APIキーまたは秘密鍵リテラルが検出されました: $f"
        exit 1
      fi
      ;;
  esac
done
exit 0
'

for repo in "$HOME/gakusyu" "$HOME/kateigakusyu"; do
  if [ -d "$repo/.git/hooks" ]; then
    printf '%s' "$HOOK_BODY" > "$repo/.git/hooks/pre-commit"
    chmod +x "$repo/.git/hooks/pre-commit"
    echo "[OK] installed pre-commit hook: $repo/.git/hooks/pre-commit"
  fi
done
