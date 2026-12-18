# 星渡りの系譜 家庭学習エディション（自動派生ビルド）

このディレクトリおよび `star_lineage_home_study_offline.html` は、本体アプリの家庭学習機能のみを抽出して自動生成した別アプリです。

- **Web配信版**: `home_study/index.html`（親ディレクトリの `v11_packs/`・`v10_packs/` を参照）
- **完全オフライン1ファイル版**: `star_lineage_home_study_offline.html`
- **再生成コマンド**: `node build_home_study_app.js`

## 同期運用ルール
本体アプリの家庭学習関連JSを修正した際は、必ず `node build_home_study_app.js` を再実行してください。
`node scripts/audit_release_preflight.mjs` の Check 10 が SHA-256 の一致を自動検証します。
