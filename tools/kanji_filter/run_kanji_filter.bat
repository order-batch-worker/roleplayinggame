@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
echo === 学年・時期別 既習漢字フィルタ（全20,540問）を実行します ===
python -c "import fugashi" 2>nul || pip install fugashi unidic-lite
python tools\kanji_filter\apply_grade_kanji_filter.py --root .
pause
