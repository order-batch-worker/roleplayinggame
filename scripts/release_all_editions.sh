#!/usr/bin/env bash
set -euo pipefail

cd ~/gakusyu

COMMIT_MSG="${1:-}"
DO_PUSH="${2:-}"

echo "=== [1/7] 2HTML同期 & 4エディション一括ビルド ==="
cp index.html star_lineage_edu_original-v12.html
node build_school_offline.js
node build_home_study_app.js
node scripts/build_kateigakusyu_standalone.mjs

echo "=== [2/7] ビルド監査レポート生成 ==="
node scripts/generate_build_audit_report.mjs

echo "=== [3/7] 全VM検証 ==="
for vf in scripts/verify_phase*.mjs; do
  [ -f "$vf" ] || continue
  node "$vf"
done
node scripts/verify_regression_vm.mjs

echo "=== [4/7] Preflight監査 (17/17 + Check 18) ==="
node scripts/audit_release_preflight.mjs

echo "=== [5/7] 配布用ZIP生成＆整合テスト ==="
TS="$(date +%Y%m%d_%H%M%S)"
ZIP_NAME="star_lineage_v19_all_editions_${TS}.zip"
zip -rq "$ZIP_NAME" \
  index.html \
  star_lineage_edu_original-v12.html \
  star_lineage_school_offline.html \
  star_lineage_home_study_offline.html \
  home_study \
  v11_packs \
  reports/build_audit_latest.json \
  reports/build_audit_latest.md
unzip -tq "$ZIP_NAME"
ls -lh "$ZIP_NAME"

echo "=== [6/7] 4エディション SHA-256確認＆チェックサム保存 ==="
mkdir -p reports
sha256sum \
  index.html \
  star_lineage_school_offline.html \
  star_lineage_home_study_offline.html \
  home_study/index.html > reports/release_checksums.sha256
sha256sum \
  index.html \
  star_lineage_school_offline.html \
  star_lineage_home_study_offline.html \
  ~/kateigakusyu/index.html \
  ~/kateigakusyu/kateigakusyu_offline.html
cp -f SECURITY.md ~/kateigakusyu/SECURITY.md 2>/dev/null || true

if [ -n "$COMMIT_MSG" ]; then
  echo "=== [7/7] 両リポジトリ コミット＆反映 ==="
  git add -u
  git add \
    index.html \
    star_lineage_edu_original-v12.html \
    star_lineage_school_offline.html \
    star_lineage_home_study_offline.html \
    home_study \
    v11_packs \
    scripts \
    reports/build_audit_latest.json \
    reports/build_audit_latest.md \
    reports/release_checksums.sha256 \
    SECURITY.md \
    docs
  git diff --cached --quiet || git commit -m "$COMMIT_MSG"

  if [ "$DO_PUSH" = "--push" ]; then
    git push origin main || echo "[WARN] roleplayinggame push失敗（オフライン時は復帰後に git push origin main）"
  fi

  cd ~/kateigakusyu
  git add -A
  git diff --cached --quiet || git commit -m "sync: $COMMIT_MSG"
  if [ "$DO_PUSH" = "--push" ]; then
    git push origin main || echo "[WARN] kateigakusyu push失敗（オフライン時は復帰後に git push origin main）"
  fi
else
  echo "=== [7/7] ビルド＆監査のみ完了（コミットする場合は引数にメッセージを指定） ==="
fi

echo ""
echo "[ALL 4 EDITIONS SYNCED]"
echo "  1. RPG本編(Web)       : https://order-batch-worker.github.io/roleplayinggame/"
echo "  2. RPG本編(Offline)   : ~/gakusyu/star_lineage_school_offline.html"
echo "  3. 家庭学習(独立Web)  : https://order-batch-worker.github.io/kateigakusyu/"
echo "  4. 家庭学習(Offline)  : ~/gakusyu/star_lineage_home_study_offline.html & ~/kateigakusyu/kateigakusyu_offline.html"
