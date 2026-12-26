#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
echo "=== 学年・時期別 既習漢字フィルタ（全20,540問）を実行します ==="
python3 -c "import fugashi" 2>/dev/null || pip install --quiet fugashi unidic-lite
python3 tools/kanji_filter/apply_grade_kanji_filter.py --root .
