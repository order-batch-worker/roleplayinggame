#!/usr/bin/env bash
set -euo pipefail

cd ~/gakusyu

COMMIT_MSG="${1:-}"
DO_PUSH="${2:-}"

echo "=== [1/7] 2HTML同期 & 4エディション一括ビルド ==="
node scripts/build_web_bundles.mjs --apply-html
cp index.html star_lineage_edu_original-v12.html
node build_school_offline.js
node build_home_study_app.js
node scripts/build_kateigakusyu_standalone.mjs

echo "=== [2/7] ビルド監査レポート生成 ==="
node scripts/generate_build_audit_report.mjs

echo "=== [3/7] 全VM検証（VM4並列＋時間計測VM単独＋E2E残存Chrome掃除） ==="
cleanup_test_chrome() {
  powershell.exe -NoProfile -Command '$all = @(Get-CimInstance Win32_Process | Where-Object { ($_.Name -eq "chrome.exe" -or $_.Name -eq "msedge.exe") -and ($_.CommandLine -match "--headless" -or $_.CommandLine -match "sl_p1[0-9]{2}_") }); $all | Where-Object { $_.CommandLine -notmatch "--type=" } | ForEach-Object { taskkill.exe /T /F /PID $_.ProcessId 2>$null | Out-Null }; $all | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }' >/dev/null 2>&1 || true
}
run_one_vm() {
  local vf="$1"
  local out=""
  if ! out="$(timeout --kill-after=10s 120s node "$vf" 2>&1)"; then
    echo "=== [FAIL] $vf ==="
    printf "%s\n" "$out"
    return 1
  fi
}

VM_TESTS=()
SERIAL_VM_TESTS=()
E2E_TESTS=()
for vf in scripts/verify_phase*.mjs; do
  [ -f "$vf" ] || continue
  if grep -qE "chrome\.exe|msedge\.exe|--headless" "$vf"; then
    E2E_TESTS+=("$vf")
  elif grep -qE "latency|too high|too slow|completed in" "$vf"; then
    SERIAL_VM_TESTS+=("$vf")
  else
    VM_TESTS+=("$vf")
  fi
done

echo "[VM] 並列VM検証 ${#VM_TESTS[@]} 本を 4並列実行..."
VM_T0=$(date +%s)
VM_FAIL=0
PIDS=()
wait_vm_batch() {
  local pid
  for pid in "${PIDS[@]}"; do
    if ! wait "$pid"; then
      VM_FAIL=1
    fi
  done
  PIDS=()
}
for vf in "${VM_TESTS[@]}"; do
  run_one_vm "$vf" &
  PIDS+=("$!")
  if [ "${#PIDS[@]}" -ge 4 ]; then
    wait_vm_batch
    [ "$VM_FAIL" -eq 0 ] || break
  fi
done
[ "${#PIDS[@]}" -gt 0 ] && wait_vm_batch
[ "$VM_FAIL" -eq 0 ] || exit 1

if [ "${#SERIAL_VM_TESTS[@]}" -gt 0 ]; then
  echo "[VM] 時間計測VM検証 ${#SERIAL_VM_TESTS[@]} 本を単独実行..."
  for vf in "${SERIAL_VM_TESTS[@]}"; do
    run_one_vm "$vf"
  done
fi
VM_T1=$(date +%s)
echo "[VM] 全 PASS (並列 ${#VM_TESTS[@]} 本 + 単独 ${#SERIAL_VM_TESTS[@]} 本 / $((VM_T1 - VM_T0))s)"

echo "[E2E] 実ブラウザ検証 ${#E2E_TESTS[@]} 本を順次実行（180s上限・自動リトライ1回）..."
cleanup_test_chrome
for vf in "${E2E_TESTS[@]}"; do
  t0=$(date +%s)
  echo "  -> [RUN] $vf"
  if ! timeout --kill-after=10s 180s node "$vf"; then
    echo "  !! [RETRY] $vf（テスト用Chrome掃除後に再試行）"
    cleanup_test_chrome
    sleep 2
    timeout --kill-after=10s 180s node "$vf"
  fi
  cleanup_test_chrome
  t1=$(date +%s)
  echo "  <- [OK]  $vf ($((t1 - t0))s)"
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
  web_bundles \
  sw.js \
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
    web_bundles \
    sw.js \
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
