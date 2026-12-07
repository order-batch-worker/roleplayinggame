#!/usr/bin/env bash
set -euo pipefail

echo "============================================================"
echo "  星渡りの系譜 v6（権利クリア版）GitHub Pages 自動公開スクリプト"
echo "============================================================"

# Check git & gh
if ! command -v git >/dev/null 2>&1; then
  echo "[エラー] git が見つかりません。Git をインストールしてから再実行してください。"
  exit 1
fi
if ! command -v gh >/dev/null 2>&1; then
  echo "[エラー] GitHub CLI (gh) が見つかりません。"
  echo "  Mac:    brew install gh"
  echo "  Ubuntu: sudo apt install gh"
  echo "  詳細:   https://cli.github.com/"
  exit 1
fi

# Login if needed
if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub へ初回ログインします（ブラウザが開きます）..."
  gh auth login --web --git-protocol https
fi

GH_USER="$(gh api user -q .login)"
echo "ログイン中の GitHub ユーザー: ${GH_USER}"

DEFAULT_REPO="hoshivatari-edu-rpg"
read -r -p "作成・更新するリポジトリ名を入力 [${DEFAULT_REPO}]: " REPO_NAME
REPO_NAME="${REPO_NAME:-$DEFAULT_REPO}"

# Ensure git user config exists
if [ -z "$(git config user.name || true)" ]; then
  git config user.name "${GH_USER}"
fi
if [ -z "$(git config user.email || true)" ]; then
  git config user.email "${GH_USER}@users.noreply.github.com"
fi

# Init git repo if needed
if [ ! -d ".git" ]; then
  git init -b main
else
  git branch -M main
fi

git add -A
if ! git diff --cached --quiet; then
  git commit -m "Deploy: 星渡りの系譜 権利クリア・完全オリジナル版 v6"
else
  echo "変更はありません。現在のコミットを反映します。"
fi

# Create repo if it doesn't exist, otherwise set remote and push
if gh repo view "${GH_USER}/${REPO_NAME}" >/dev/null 2>&1; then
  echo "既存リポジトリ ${GH_USER}/${REPO_NAME} にプッシュします..."
  git remote remove origin >/dev/null 2>&1 || true
  git remote add origin "https://github.com/${GH_USER}/${REPO_NAME}.git"
  git push -u origin main
else
  echo "新規 Public リポジトリ ${GH_USER}/${REPO_NAME} を作成してプッシュします..."
  gh repo create "${REPO_NAME}" --public --source=. --remote=origin --push --description "星渡りの系譜 ～知恵を継ぐ三代の旅路～ 権利クリア・完全オリジナル版 v6"
fi

# Enable GitHub Pages with GitHub Actions workflow
echo "GitHub Pages（GitHub Actions 自動デプロイ）を有効化しています..."
if gh api -X POST "repos/${GH_USER}/${REPO_NAME}/pages" -f build_type=workflow >/dev/null 2>&1; then
  echo "GitHub Pages を新規有効化しました。"
else
  gh api -X PUT "repos/${GH_USER}/${REPO_NAME}/pages" -f build_type=workflow >/dev/null 2>&1 || true
  echo "GitHub Pages 設定を GitHub Actions モードに更新しました。"
fi

# Trigger workflow explicitly in case pages was enabled right after push
gh workflow run deploy-pages.yml --repo "${GH_USER}/${REPO_NAME}" >/dev/null 2>&1 || true

SITE_URL="https://${GH_USER}.github.io/${REPO_NAME}/"
echo ""
echo "============================================================"
echo "  自動公開のセットアップが完了しました！"
echo "  公開URL（1〜2分後にアクセス可能）:"
echo "    ${SITE_URL}"
echo ""
echo "  進行状況の確認:"
echo "    https://github.com/${GH_USER}/${REPO_NAME}/actions"
echo "============================================================"
