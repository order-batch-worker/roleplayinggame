【学年・時期別 既習漢字フィルタ＆検証スクリプト 実行手順】

■ GitHub Codespaces / Mac / Linux（1コマンド実行）
  ZIPを解凍したフォルダでターミナルを開き、以下を実行してください。

  bash tools/kanji_filter/run_kanji_filter.sh

■ Windows PC（ダブルクリックまたはコマンドプロンプト）
  tools\kanji_filter\run_kanji_filter.bat をダブルクリックしてください。

■ 処理内容
  1. 形態素解析ライブラリ（fugashi + unidic-lite）を自動導入します。
  2. 文部科学省 学習指導要領「学年別漢字配当表」（全1,026字）と、
     各単元・節の学習順（年度内進度）から、その時期までに習う漢字だけを許可します。
  3. 全30パック（20,540問）の「問題文・選択肢4つ・解説」すべてから未習漢字を
     自然なひらがなへ一括変換します（交ぜ書きも自動防止）。
  4. 構文・件数・未習漢字残存チェックを実行し、変換結果レポート
     （kanji_filter_report.txt）と完成ZIP（star_lineage_v12_kanji_filtered.zip）を出力します。

■ オプション（細かく調整したい場合）
  時期判定を5%控えめにする例:
    python3 tools/kanji_filter/apply_grade_kanji_filter.py --root . --margin 0.05
