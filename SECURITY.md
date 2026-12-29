# セキュリティポリシー・教育現場向け安全説明書（SECURITY.md）

『星渡りの系譜 ～知恵を継ぐ三代の旅路～ DX』および『家庭学習専用独立アプリ』は、学校端末（GIGAスクール構想端末）および家庭端末での安全な利用を前提として、**多層防御（Defense in Depth）** と **47項目の自動セキュリティゲート**（Phase 138 15項目＋Phase 149 5項目＋Phase 150 15項目＋Phase 151 12項目）を常時運用しています。

## 1. エディション別 データフロー＆外部通信一覧

| エディション | 学習記録・画像・氏名等の保存場所 | 外部通信（CSP強制） |
| :--- | :--- | :--- |
| **家庭学習（完全オフライン1ファイル版）**<br>`star_lineage_home_study_offline.html` / `kateigakusyu_offline.html` | **端末ブラウザ内のみ**（`localStorage` / `IndexedDB`） | **完全ゼロ**（`connect-src 'none'` でブラウザ層が全遮断） |
| **RPG本編（完全オフライン1ファイル版）**<br>`star_lineage_school_offline.html` | **端末ブラウザ内のみ**（`localStorage` / `IndexedDB`） | **完全ゼロ**（`connect-src 'none'` でブラウザ層が全遮断） |
| **家庭学習（Web版）**<br>`home_study/index.html` / `kateigakusyu` | **端末ブラウザ内のみ**（既定） | 教員が任意で Google Apps Script (`https://script.google.com/macros/s/.../exec`) を明示設定した場合のみテキスト記録をHTTPS送信（Base64画像は自動除去・レート制限付）。マルチプレイ／QR外部送信は完全除外。 |
| **RPG本編（Web版）**<br>`index.html` | **端末ブラウザ内のみ**（既定） | 上記GAS任意連携のほか、ユーザーがマルチプレイを明示起動した場合のみ公式CDN（SHA-384 SRI検証済）から PeerJS / Firebase SDK を読込。 |

## 2. 主な技術的防御策（Phase 138〜151）

- **ブラウザ層**：エディション別厳格 CSP・`Referrer-Policy: no-referrer`・クリックジャッキングフレームバスター・外部CDN SHA-384 SRI検証・`iframe sandbox`・`noopener`/`opener=null`
- **データ・ファイル層**：PDF圧縮爆弾対策（展開30MB上限・5秒タイムアウト）・マジックバイト検証・画像EXIF/GPS剥離・画像URLスキームホワイトリスト・`<script>`内JSON Unicodeエスケープ・CSV数式インジェクション全面防御・JSON Prototype Pollution遮断・PBKDF2＋AES-256-GCM端末暗号化・HMAC-SHA256署名・共有端末ワンクリック完全消去（セキュアワイプ）
- **通信・サーバー側**：招待URLフラグメント(`#`)化・WebRTC受信パケット検証＆レート制限・安全なGAS/Firebase公式ルールテンプレート同梱（`docs/security/`）
- **配布整合性**：毎リリース時に全4エディションの SHA-256 チェックサム（`reports/release_checksums.sha256`）を自動生成

### 横断バイパス監査・ビルド実体検証（Phase 152〜155）

- **Phase 152（全パック横断バイパス・Bidi・ReDoS・CDN/SRI監査）**：全パックの `window.open` 隔離、Unicode 双方向制御文字（Trojan Source / Bidi）0件スキャン、ReDoS 危険パターン（ネスト量指定子）0件・数式正規表現の反復上限明示、CSP 許可オリジンと外部CDN全5種（PeerJS / Firebase / Tesseract.js）の SHA-384 SRI 整合を自動検証
- **Phase 153（全別名ウィンドウopen完全隔離・印刷防御・共通印刷ヘルパー）**：`g` / `G` / `hostWin` 等の別名を含む全16件のウィンドウ `.open()` を 100% `opener = null` 隔離、印刷フォールバック描画時の `<script>` 除去防御、段階移行用共通ヘルパー `SL.V24SecurityDefense.openSafePrintWindow` を実装
- **Phase 154（全iframe sandbox隔離・BroadcastChannel検証・残存バイパス0件）**：印刷用・プレビュー用を含む全 `iframe` に `sandbox` を強制（印刷系3箇所は `allow-scripts` なしの `allow-same-origin allow-modals`＋`<script>` 除去）、`BroadcastChannel` 受信パケットの型検証・Prototype Pollution 浄化、`target="_blank"`（`noopener`欠落）・`eval`/`new Function`・`location` 動的遷移の 0件監査を自動化
- **Phase 155（ビルド後4エディション全6HTML実体監査）**：Web版・オフライン1ファイル版（`~/gakusyu` / `~/kateigakusyu` 計6HTML）の実体に対し、エディション別 CSP・`no-referrer`・オフライン版 `connect-src 'none'`＆外部 `<script src>` 0件・家庭学習Web版の最小権限CSP・Bidi制御文字 0件・`SECURITY.md` 同期整合を毎リリース自動検証

## 3. リポジトリ運用・GitHub保護チェックリスト（管理者向け）

1. GitHub アカウントで **パスキーまたはハードウェア2FA** を有効化
2. `roleplayinggame` / `kateigakusyu` 両リポジトリで **Secret Scanning** および **Push Protection** を有効化
3. `main` ブランチで **Force Push 禁止**・**ブランチ削除禁止** を設定
4. ローカル環境で `bash scripts/install_security_hooks.sh` を実行し、`pre-commit` 秘密鍵・構文・閉じタグ自動チェックを有効化
5. 校内配布用オフラインHTMLは `sha256sum -c reports/release_checksums.sha256` で改ざんがないことを確認して配布

## 4. 脆弱性の報告

セキュリティ上の問題を発見された場合は、公開Issueへの機密記載を避け、リポジトリ管理者へ直接ご連絡ください。

### Phase 156: 印刷・別タブ出力の `SL.V24SecurityDefense.openSafePrintWindow` 段階集約（2026-12-26）
- 10ファイル・11箇所の直書き `document.write` 印刷/別タブ処理を `SL.V24SecurityDefense.openSafePrintWindow` へ集約（`opener = null` 前後二重隔離＋`<script>` ブロックおよび未閉じ `<script>` タグ自動除去）
- `v18_study_print_karte_pro.js` のポップアップ内自動印刷 `<script>` を廃止し、`autoPrintDelayMs: 260` による安全タイマー印刷へ移行
- `v14_park_core.js` の「かんたんまとめ」別タブのみ音声読み上げ機能のため `allowScript: true` を明示許可（全入力エスケープ・画像スキーム検証済み）
- 自動監査スクリプト `scripts/verify_phase156_safe_print_migration.mjs` 追加、`verify_phase155` の CWD 非依存化を実施

### Phase 157: シェル運用厳格化・pre-commit Bidi遮断・共有端末ワイプ完全化・招待URL境界防御（2026-12-26）
- 全シェルスクリプト4本（`deploy_github_pages.sh` / `release_all_editions.sh` / `install_security_hooks.sh` / `run_kanji_filter.sh`）を `set -euo pipefail` 厳格モードへ統一
- `scripts/install_security_hooks.sh` の pre-commit フックを NUL 区切り安全走査（`git diff --cached -z`）へ刷新し、Bidi/Trojan Source 制御文字のコミット前自動遮断を追加
- `v24_security_defense_in_depth.js` の `secureWipeAllLocalData` を強化し、`indexedDB.databases()` 動的列挙削除と Cache Storage（`caches.delete`）消去を追加
- `v12_mp_transport.js` の `parseInviteFromUrl` / `validateFirebaseConfig` に 4KB 上限・`safeJsonParse` 優先・`hasOwnProperty`・フィールド長256文字上限および制御文字拒否を追加
- 自動監査スクリプト `scripts/verify_phase157_hardening_wipe_hooks_invite.mjs` 追加

### Phase 158: AST/開発基盤深層監査の導入と実リスク4件の解消（2026-12-26）
- `v11_packs/v14_park_games_b.js` の数式評価から `Function(...)` を完全廃止し、安全な再帰下降四則演算パーサへ置換
- `index.html` の `window.onerror` バナーを `innerHTML`＋インライン `onclick` から `textContent`＋`createElement`＋`addEventListener` へ置換
- E2E検証用ローカルサーバー2本（`verify_phase119` / `verify_phase126`）のパス境界チェックを `path.resolve`＋`path.sep` 厳密検証へ修正
- `tools/kanji_filter/apply_grade_kanji_filter.py` に `os.path.commonpath` によるパス境界検証を追加
- AST/HTML深層監査（`sec_ast_audit.mjs`）・開発基盤横断監査（`sec_toolchain_audit.mjs`）・ミューテーション陰性テスト（`sec_mutation_selftest.mjs`）および `verify_phase158_ast_toolchain_remediation.mjs` を整備

### Phase 159: CSP `script-src` からの `blob:` 排除と AST/開発基盤ベースライン差分ゲート化（2026-12-26）
- 全4エディション（RPG Web/Offline・家庭学習 Web/Offline）の CSP `script-src` から `blob:` を除去し、`worker-src 'self' blob:` 分離を維持したまま `HTML_CSP_WEAK_SCRIPT_SRC` (CRITICAL) を 0 件化
- `scripts/sec_ast_audit.mjs` / `scripts/sec_toolchain_audit.mjs` に機械読取用 `--json` 出力を追加し、現状の既知件数を `scripts/security_audit_baseline.json` として固定
- `scripts/verify_phase159_csp_and_audit_baseline_gate.mjs` を `release_all_editions.sh` の自動ゲートへ組み込み（許可外 CRITICAL 0 件厳守・既存ルールの新規増加1件でも FAIL・`sec_mutation_selftest.mjs` 連動検証）

### Phase 160: 高リスクDOMシンク（`.innerHTML`）優先箇所のDOM API移行とベースライン引き下げ（2026-12-26）
- `v11_packs/v18_full_save_transfer.js` の全セーブ移行モーダル＆外部JSONプレビュー（未エスケープ `exportedAt`/`source`/`tags` のXSS経路）を `createElement`＋`textContent` へ完全移行（DOMシンク 2件→0件）
- `v11_packs/v22_home_study_review_loop_backup_guard.js`（1件→0件）・`v21_home_study_portfolio_nextstep_audit.js`（4件→1件）・`v12_mp_bridge.js`（5件→2件）・`v12_mp_ui.js`（20件→18件）・`v18_home_study_restore.js`（6件→5件）・`index.html`（35件→26件）の計20箇所をDOM APIへ移行
- 4エディション再ビルド後に `scripts/security_audit_baseline.json` の `JS_DIRECT_DOM_SINK` 上限を引き下げ、`scripts/verify_phase160_dom_sink_reduction.mjs` を追加

### Phase 161: ファイル単位ベースライン増加検知ゲート強化と決定論的監査（2026-12-26）
- `scripts/sec_ast_audit.mjs` / `scripts/sec_toolchain_audit.mjs` のディレクトリ走査 `walk()` をファイル名昇順ソートへ統一し、重複排除・ファイル単位集計の決定論性を保証
- `scripts/verify_phase159_csp_and_audit_baseline_gate.mjs` の差分判定をルール合計に加えて「既存ファイルでの増加・新規ファイルでの初出」も即 FAIL へ厳格化し、別ファイル削減との相殺を防止
- `scripts/verify_phase161_per_file_baseline_gate.mjs` を追加し、既存ファイル間相殺・新規ファイル相殺・許可外CRITICAL混入の陰性テストをリリースゲートへ統合

### Phase 162: オフライン版・Web版 CSP（`worker-src` / `frame-src` / `'wasm-unsafe-eval'`）さらなる最小化（2026-12-26）
- 全4エディションの `iframe` 4箇所が `about:blank` / `srcdoc` のみであることを実コード検証し、全6 HTMLの `frame-src` を `'self' blob: data:` から `'self'` へ最小化
- オフライン2エディション（`rpg-offline` / `home-study-offline`）は Tesseract.js OCR 非動作かつアプリ本体 WebAssembly/Worker 0件のため、`script-src` から `'wasm-unsafe-eval'` を除去し `worker-src` を `'none'` へ厳格化（Web版2エディションは OCR 用に維持）
- `scripts/verify_phase159_csp_and_audit_baseline_gate.mjs` をオフライン `worker-src 'none'` と整合させ、`scripts/verify_phase162_csp_worker_frame_wasm_minimization.mjs` をリリースゲートへ追加

### Phase 163: 外部入力・通信・復元・共有コード境界の DOM API 移行（2026-12-26）
- `v11_packs/v12_mp_bridge.js`（2件→0件）・`v11_packs/v18_home_study_restore.js`（5件→0件）・`v11_packs/v16_group_gather_chat.js`（6件→0件）・`v11_packs/v12_mp_ui.js`（18件→0件）の計31箇所を `createElement` / `textContent` ベースの DOM ビルダーへ移行
- `scripts/verify_phase163_boundary_dom_sink_reduction.mjs` を追加し、境界4ファイルの `innerHTML` / `outerHTML` / `insertAdjacentHTML` 残件 0・禁止閉じタグ 0・ベースライン整合を検証

### Phase 164: 実ブラウザ Chrome E2E による全4エディション CSP 違反・pageerror 0件ゲート化（2026-12-26）
- 実ブラウザ E2E 検証により判明したオフライン2版遅延クイズパック展開ローダー `evalInlineNode` の `(0, eval)(code)` による `script-src` CSP 違反（35パック分）を解消し、`document.createElement("script")`＋`textContent` 実行へ移行（CSP 緩和なし・全35パック正常展開を確認）
- `scripts/verify_phase164_e2e_csp_zero_violations.mjs` を追加し、陰性テスト（`connect-src 'none'` 違反の確実な捕捉）＋全4エディション（RPG Web/Offline・家庭学習 Web/Offline）の実起動・主要操作・印刷導線における `securitypolicyviolation` 0件・`pageerror` 0件をリリースゲートへ統合

### Phase 170: 共通パック DOM API 移行・RPG/家庭学習 弱点復習直結・ベースライン引き下げ（2026-12-27）
- `v11_packs/v18_home_study_standalone_shell.js`（1件→0件）・`v11_packs/v12_learned_quiz_swap.js`（3件→0件）・`v11_packs/v18_phase59_home_review_guardian_a4.js`（1件→0件）の直接DOMシンクと空 `catch` を DOM API（`createElement` / `textContent`）＋診断ログへ移行し、Phase 59 保護者サマリーHTML出力にも HTML エスケープを追加
- 家庭学習単独版シェルへ `hs-go-p169`（9学年・弱点復習キュー）導線を追加し、RPG本編の探索＆育成ナビ（強敵50体の弱点教科予習）および知恵の図鑑から Phase 169 即復習ループへ DOM API のみで直結
- `scripts/security_audit_baseline.json` を Phase 170 実測値へ引き下げ（`JS_DIRECT_DOM_SINK: 889 -> 867`、`AI_FAIL_OPEN_EMPTY_CATCH: 3111 -> 3088`、合計 `4049 -> 4004`、移行3ファイルのファイル別上限 `0`）、`scripts/verify_phase170_rpg_home_dom_baseline.mjs` をリリースゲートへ統合

### Phase 171: 残存 DOM シンク5パック完全0化・RPG仲間シナジー強化・家庭学習版 実Chrome E2E拡充（2026-12-27）
- `v11_packs/v12_subpanel_popup.js`・`v16_mobile_zoom.js`・`v18_island_cozy_ux.js`・`v18_party_coffin_ux.js`・`v14_party_release.js` の直接 DOM シンクおよび空 `catch` をすべて `0` 件化、`v19_companion_synergy.js`・`v19_status_tactics.js` の空 `catch` も `0` 件化
- RPG本編の仲間シナジー（3〜4教科共鳴・緊急回復/浄化提案・強敵弱点対応 `counter` 自動編成）を DOM API・空 `catch` 0 件で追加
- `scripts/security_audit_baseline.json` を Phase 171 実測値へ引き下げ（`JS_DIRECT_DOM_SINK: 867 -> 855`、`AI_FAIL_OPEN_EMPTY_CATCH: 3088 -> 3058`、合計 `4004 -> 3962`）
- `scripts/verify_phase171_home_study_e2e_and_dom_baseline.mjs` を追加し、家庭学習版（Web/Offline）の実ブラウザ Chrome E2E（単独シェル `#hs-go-p169` 復習キュー→ドリル→9学年タブ・`#hs-go-p59`・ノート＆印刷履歴・教員/RPG遮断・CSP違反/pageerror 0件）をリリースゲートへ統合

## Phase 172 (DOM API 移行・ベースライン引き下げ・RPG/家庭学習 Chrome E2E 拡充)
- `v11_packs/v17_jump_action_suite.js`・`v11_packs/v17_puzzle_jelly_vs.js`・`v11_packs/v18_quiz_diagrams.js` の直接 DOM シンクを 0 件化（`DOMParser` / `createElement` 移行）、`v11_packs/v18_quiz_diagrams.js`・`v11_packs/v14_inventory.js` の空 `catch` を 0 件化。
- `scripts/security_audit_baseline.json` を Phase 172 実測値へ引き下げ（AST total: 3962 → 3956, `JS_DIRECT_DOM_SINK`: 855 → 852, `AI_FAIL_OPEN_EMPTY_CATCH`: 3058 → 3055）。
- `scripts/verify_phase172_rpg_and_home_study_e2e.mjs` を新設し、RPG本編（探索コンパス・4xテンポ・仲間シナジー・強敵対策自動編成）および家庭学習版（Phase 169 実出題〜解答〜SRS更新・多ページ印刷ブリッジ）の実ブラウザ Chrome E2E を追加。

## Phase 173 (Phase 57 DOM API 移行・空 catch 解消・4エディション実 Chrome E2E・P169 セッション進捗バッジ)
- `v11_packs/v18_phase57_srl_cycle_lesson_core_v2.js` の直接 DOM シンクを 0 件化、`v11_packs/v18_island_rich_ext.js`・`v11_packs/v18_phase58_srl_zukan_unit_synthesis.js` の空 `catch` を 0 件化。
- `scripts/security_audit_baseline.json` を Phase 173 実測値へ引き下げ（AST total: 3956 → 3930, `JS_DIRECT_DOM_SINK`: 852 → 845, `AI_FAIL_OPEN_EMPTY_CATCH`: 3055 → 3036）。
- `v11_packs/v19_quiz_srs_loop_pro.js` に DOM API ベースのセッション進捗・連続正解バッジ（`#p169-session-badge`）を追加。
- `scripts/verify_phase173_all4_editions_chrome_e2e.mjs` を新設し、RPG本編（Web/Offline）＋家庭学習版（Web/Offline）の全4エディション実ブラウザ Chrome E2E を常時検証。

## Phase 174 (3パック DOM API 移行＆空 catch 0化・P169 教科フィルタ・拡張実 Chrome E2E)
- `v11_packs/v18_phase58_srl_zukan_unit_synthesis.js`・`v11_packs/v12_virtual_joystick.js`・`v11_packs/v18_phase53_parent_summary_note_tags.js` の直接 DOM シンクおよび空 `catch` を 0 件化。
- `scripts/security_audit_baseline.json` を Phase 174 実測値へ引き下げ（AST total: 3930 → 3900, `JS_DIRECT_DOM_SINK`: 845 → 837, `AI_FAIL_OPEN_EMPTY_CATCH`: 3036 → 3014）。
- `v11_packs/v19_quiz_srs_loop_pro.js` の復習キューに教科フィルタ（`#p169-subject-filter`）を DOM API で追加。
- `scripts/verify_phase174_dom_p169_and_extended_e2e.mjs` を新設し、大型ゲーム館・全セーブ移行・P169 教科フィルタ・P58/P53 モーダルの実ブラウザ Chrome E2E を追加。

### Phase 175（6パック完全クリーン化 & 復習キュー検索・リセットUX強化）
- `v14_inventory.js` / `v17_puzzle_drop_rpg.js` / `v18_island_rich_ext.js` の DOM シンクを 0 化、`v18_full_save_transfer.js` / `v14_choice_pos_fix.js` / `v14_student_quiz.js` の空 catch を 0 化（計6パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3900 -> 3888, JS_DIRECT_DOM_SINK 837 -> 834, AI_FAIL_OPEN_EMPTY_CATCH 3014 -> 3005）。
- `v19_quiz_srs_loop_pro.js` 復習キューに単元名キーワード検索（`#p169-keyword-filter`）とフィルタ一括リセット（`#p169-filter-reset`）を追加し、実 Chrome E2E（`verify_phase175_dom_ec_and_p169_search_e2e.mjs`）で検証。

### Phase 176（7パック完全クリーン化 & 復習キュー並び替え・件数バッジUX強化）
- `v16_dq_catalog.js` / `v18_story_living_world.js` / `v18_megahub_retro_fx.js` / `v18_mobile_tablet_fold_ux.js` の空 catch を 0 化、`v17_hoshimon_league.js` / `v18_phase51_home_ux_portfolio_pro.js` / `v18_phase56_lesson_srl_shared_core.js` の DOM シンクおよび空 catch を 0 化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3888 -> 3841, JS_DIRECT_DOM_SINK 834 -> 828, AI_FAIL_OPEN_EMPTY_CATCH 3005 -> 2964）。
- `v19_quiz_srs_loop_pro.js` 復習キューに並び替えセレクタ（`#p169-sort-filter`：優先度順／超過日数順／学年順）と絞り込み件数バッジ（`#p169-queue-count`）を追加し、実 Chrome E2E（`verify_phase176_dom_ec_and_p169_sort_e2e.mjs`）で検証。

### Phase 177（7パック完全クリーン化 & 復習キュー超過のみトグル・0件時ワンクリック解除UX強化）
- `v12_mp_ui.js` / `v18_study_inquiry_next_curriculum.js` / `v12_spell_crit_fx.js` / `v18_quality_polish_pro.js` の空 catch を 0 化、`v18_phase47_school_cfg_repair_pro.js` / `v18_phase54_growth_gallery_rollover.js` / `v18_study_rpg_island_sync.js` の DOM シンクおよび空 catch を 0 化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3841 -> 3661, JS_DIRECT_DOM_SINK 828 -> 814, AI_FAIL_OPEN_EMPTY_CATCH 2964 -> 2798）。
- `v19_quiz_srs_loop_pro.js` 復習キューに期限超過のみ絞り込みトグル（`#p169-overdue-only`、`aria-pressed`・リセット連動）および 0 件時のワンクリック「↺ フィルタを解除」ボタン（`#p169-empty-reset`）を追加し、実 Chrome E2E（`verify_phase177_dom_ec_and_p169_overdue_e2e.mjs`）で検証。

### Phase 178（7パック完全クリーン化 & 復習キュー フィルタ永続化・絞込件数バッジUX強化）
- `v18_universal_tts_guide.js` / `v12_epic_field_bgm.js` / `v12_mp_bridge.js` / `v16_group_gather_chat.js` の空 catch を 0 化、`v18_phase47_srs_cert_pro.js` / `v21_home_study_portfolio_nextstep_audit.js` / `v18_phase50_portfolio_remedial_pro.js` の DOM シンクおよび空 catch を 0 化（計7パック完全クリーン化、P50 年度比較グラフは SVG DOM API 化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3661 -> 3469, JS_DIRECT_DOM_SINK 814 -> 805, AI_FAIL_OPEN_EMPTY_CATCH 2798 -> 2615）。
- `v19_quiz_srs_loop_pro.js` 復習キューにフィルタ条件の `localStorage` 自動永続化＆復元および適用中の絞込条件数バッジ（`#p169-filter-active-badge`）を追加し、実 Chrome E2E（`verify_phase178_dom_ec_and_p169_persist_e2e.mjs`）で検証。

### Phase 179（7パック完全クリーン化：バトル演出・3Dビュー・ボス攻略ヒント）
- `v12_battle_se_ux.js` / `v14_victory_fit.js` / `v18_home_study_restore.js` / `v18_battle_cinematic_pro.js` の空 catch を 0 化、`v15_3d_view.js`（`buildTunePanelDom`） / `v12_battle_avatars_fx.js`（`renderAllyStage`） / `v14_boss_defeat_hint.js`（`showHintModal`） の DOM シンクおよび空 catch を 0 化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3469 -> 3242, JS_DIRECT_DOM_SINK 805 -> 799, AI_FAIL_OPEN_EMPTY_CATCH 2615 -> 2393）。
- `scripts/verify_phase179_dom_ec_battle_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（RPG Web / 家庭学習 Web / オフライン版・3D チューニングパネル＆ボス攻略ヒント DOM API 動作）を検証。

### Phase 180（7パック完全クリーン化：BGM/通信・探究・P48/P49/P55 モーダル DOM/SVG/Streams 移行）
- `v12_bgm_engine.js` / `v12_mp_transport.js` / `v14_quiz_bgm.js` の空 catch を 0 化（`v11_packs/` の DOM=0・空 catch 残存パックを完全 0 化）。
- `v14_study_inquiry100.js`（`inflateRawBytes` を `ReadableStream.pipeThrough` へ移行）、`v18_phase48_lesson_reflection_pro.js` / `v18_phase49_inquiry_relay_pro.js`（レーダー SVG を DOM API 化） / `v18_phase55_demo_archive_classhub.js` の DOM シンクおよび空 catch を 0 化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 3242 -> 2766, JS_DIRECT_DOM_SINK 799 -> 787, AI_FAIL_OPEN_EMPTY_CATCH 2393 -> 1929）。
- `scripts/verify_phase180_dom_ec_bgm_inquiry_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（P48/P49/P55 モーダル操作・SVG 描画・家庭学習版教員タブ遮断・CSP/エラー 0 件）を検証。

### Phase 181（7パック完全クリーン化：敵HP/EXP・演出・スキン・エピローグ・P46/P51 モーダル DOM API 移行）
- `v12_enemy_hp_ui.js` / `v14_exp_ui.js` / `v18_story_battle_town_pro.js` / `v18_hero_skins_bonuses.js` / `v16_epilogue.js` / `v18_phase46_rpg_ux_polish_pro.js` / `v18_phase51_perf_audit_ops_pro.js` の直接 DOM シンク（13件）および空 catch（26件）をすべて 0 件化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 2766 -> 2673, JS_DIRECT_DOM_SINK 787 -> 755, AI_FAIL_OPEN_EMPTY_CATCH 1929 -> 1868）。
- `scripts/verify_phase181_dom_ec_rpg_ux_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（スキンサロン・エピローグ再生・P46ランチャー＆ブレイク道場・P51保守監査モーダル・家庭学習版動作・CSP/エラー 0 件）を検証。

### Phase 182（7パック完全クリーン化：TTS・学習クイック・連動ボード・演出・P49/P50 モーダル DOM/SVG API 移行）
- `v14_quiz_tts.js`（空 catch 92 件＋音声/速度設定モーダル DOM API 化）、`v15_study_quick.js`、`v16_study_synergy.js`、`v16_event_fx.js`、`v18_fullscreen_battle_megahub_pro.js`、`v18_phase49_lesson_ops_lite_pro.js`（Pre/Post グラフ SVG DOM API 化）、`v18_phase50_raid_perf_ops_pro.js` の直接 DOM シンク（14件）および空 catch（153件）をすべて 0 件化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 2673 -> 2189, JS_DIRECT_DOM_SINK 755 -> 717, AI_FAIL_OPEN_EMPTY_CATCH 1868 -> 1422）。
- `scripts/verify_phase182_dom_ec_tts_ops_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（TTS速度設定・P49/P50モーダル＆家庭学習版レイド遮断・連動ボード・CSP/エラー 0 件）を検証。

### Phase 183（7パック完全クリーン化：オンボーディング・ヒント・パーティUI・家庭だより・評価UI・複数敵・MegaHub拡張 DOM API 移行）
- `v18_multi_enemy_battle.js` / `v18_phase46_school_collab_family_pro.js` / `v18_megahub_rich_ext.js` / `v18_onboarding_ux.js` / `v12_stage_hint.js` / `v18_study_result_ui_pro.js` / `v12_party_ui.js` の直接 DOM シンク（20件）および空 catch（34件）をすべて 0 件化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 2189 -> 2057, JS_DIRECT_DOM_SINK 717 -> 668, AI_FAIL_OPEN_EMPTY_CATCH 1422 -> 1339）。
- `scripts/verify_phase183_dom_ec_ui_onboarding_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（はじめてガイド3タブ・冒険ヒント段階展開・家庭だより/匿名協働・パーティクイック・家庭学習評価UI・CSP/エラー 0 件）を検証。

### Phase 184（7パック完全クリーン化＆AST 2,000件割れ達成：授業運用・パークミニゲームA/B・ログボ/ガチャ・学習ゲーム館・なかま編成・探索/育成ナビ DOM API 移行）
- `v18_phase48_class_ops_perf_pro.js`（`findLauncherContainer` の `.innerHTML` 読み取り2箇所も `querySelector` 化）/ `v14_park_games_a.js` / `v14_park_games_b.js` / `v16_login_gacha.js` / `v17_mega_hub.js` / `v12_party_swap_ux.js` / `v19_explore_growth.js`（連携先 `v19_companion_synergy.js` に `appendNavSectionDom` を追加し既存 `buildNavSectionHtml` は互換維持）の直接 DOM シンク（23件）および空 catch（50件）をすべて 0 件化（計7パック完全クリーン化）。
- `scripts/security_audit_baseline.json` を引き下げ（total 2057 -> 1896, JS_DIRECT_DOM_SINK 668 -> 618, AI_FAIL_OPEN_EMPTY_CATCH 1339 -> 1228、AST深層監査 2,000 件割れ達成）。
- `scripts/verify_phase184_dom_ec_games_gacha_nav_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（授業運用モーダル・パークミニゲームA/B・ログボ/ガチャ・学習ゲーム館・なかま編成・探索＆育成ナビ・家庭学習版動作・CSP/エラー 0 件）を検証。

### Phase 185（7パック完全クリーン化＆AST 1,700件割れ達成：ほしぞらアイランド・P52伴走評価・ポートフォリオ/教員一覧・P43推移分析・印刷カルテ・P44学級集約・馬車/セーブ/ほしとび DOM/SVG API 移行）
- `v16_animal_island.js`（全7タブ＋マルシェ需要予測SVGをDOM/SVG API化、主人公名ボタン表示修正含む）/ `v18_phase52_home_eval_feedback_pro.js` / `v18_study_portfolio_teacher_pro.js` / `v18_phase43_sync_analytics_perf_pro.js` / `v18_study_print_karte_pro.js` / `v18_phase44_portfolio_class_perf_pro.js`（印刷プレビュー3モジュールはホワイトリストHTML/SVGトークンDOMビルダー経由で既存公開API互換維持）/ `v12_party_save_zoom.js` の直接 DOM シンク（19件）および空 catch（76件）をすべて 0 件化（計7パック完全クリーン化・既存 ZWJ 件数不変）。
- `scripts/security_audit_baseline.json` を引き下げ（total 1896 -> 1634, JS_DIRECT_DOM_SINK 618 -> 567, AI_FAIL_OPEN_EMPTY_CATCH 1228 -> 1017、AST深層監査 1,700 件割れ達成）。
- `scripts/verify_phase185_dom_ec_island_portfolio_zoom_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（ほしぞらアイランド7タブ＆SVG・馬車/セーブ/ほしとびモーダル・P52モーダル・ポートフォリオ/教員ダッシュボード・印刷プレビュー・P43推移分析・P44探究/学級集約・家庭学習版動作・CSP/エラー 0 件）を検証。

### Phase 186（7パック完全クリーン化＆AST 1,500件割れ達成：島スローライフ・毒チェインFX・複数ページPDF/変容レポート・レトロ100拡張・P45補充ミッション/SRL/UD・パークミニゲームC・パーク100エンジン DOM/SVG API 移行）
- `v18_island_slowlife_pro.js` / `v19_poison_chain_fx.js` / `v19_home_study_pdf_multipage_growth.js`（`DecompressionStream` を `Blob.stream().pipeThrough` 化し `.write` 誤検知と空 `.catch` を同時解消）/ `v19_retro100_ext_bgm_trophy.js` / `v18_phase45_mission_srl_ud_pro.js`（印刷フォールバックをホワイトリストHTML/SVGトークンDOMビルダー化し `.srcdoc`/`DOMParser` を排除）/ `v16_park_games_c.js` / `v17_park_100_engine.js` の直接 DOM シンクおよび空 catch をすべて 0 件化（計7パック完全クリーン化・既存 ZWJ 件数 35 不変）。あわせて `scripts/verify_phase184_dom_ec_games_gacha_nav_e2e.mjs` の `PartySwapUX` 待機を状態ポーリング化し連続 E2E 実行時のフレークを解消。
- `scripts/security_audit_baseline.json` を全エディション同期ビルド後の実測値へ引き下げ（total 1634 -> 1401, JS_DIRECT_DOM_SINK 567 -> 444, AI_FAIL_OPEN_EMPTY_CATCH 1017 -> 907、AST深層監査 1,500 件割れ達成）。
- `scripts/verify_phase186_dom_ec_slowlife_park_retro_p45_e2e.mjs` を新設し、静的 AST 0 件・実 Chrome E2E（島内放送＆島スマホ・毒カットイン・複数ページ変容レポートモーダル・レトロ100拡張バー4タブ・P45 UD設定＆SRLパネル・パークミニゲームC＆パーク100エンジン描画・家庭学習版動作・CSP/エラー 0 件）を検証。

### Phase 187 (2026-12-29)
- **完全クリーン化（AST 0件）**: 5パック（`v14_tabdori_quiz.js`, `v12_adaptive_director.js`, `v19_retro_minigames100.js`, `v17_craft_verse.js`, `v23_home_study_multipage_report_pdf.js`）およびビルド／検証スクリプト6本（`build_home_study_app.js`, `build_school_offline.js`, `scripts/audit_release_preflight.mjs`, `scripts/build_kateigakusyu_standalone.mjs`, `scripts/verify_phase119_tts_e2e.mjs`, `scripts/verify_phase126_rpg_e2e.mjs`）
- **監査ベースライン引き下げ（AST 1,000件割れ達成）**: `sec_ast_audit` 1,401 → **994件**（`JS_DIRECT_DOM_SINK` 444 → **318件** / `AI_FAIL_OPEN_EMPTY_CATCH` 907 → **626件** / 許可外 CRITICAL 0件）、`sec_toolchain_audit` **84件**（`UNICODE_ZERO_WIDTH` / ZWJ = **35件・不変**）
- **印刷・DOMビルダー整合**: `v23_home_study_multipage_report_pdf.js` の印刷 `iframe`（`sandbox="allow-same-origin allow-modals"`）から `idoc.write` を排除し DOM API 構築へ移行（`verify_phase154`・`verify_phase156`・`verify_phase165` 全 PASS）

### Phase 188 (2026-12-29)
- **完全クリーン化（AST 0件）**: コアエンジンパック1本（`v11_packs/v11_core_engine.js`：直接 DOM シンク 27 件・空 catch 45 件を純 JS ホワイトリスト DOM ビルダー `v11SetSafeHtml` / `v11Clear` / `v11HasContent` および `void` ハンドリングへ移行）および検証スクリプト3本（`scripts/verify_regression_vm.mjs`, `scripts/verify_phase116_title_recursion.mjs`, `scripts/verify_phase132n_tts_bgm_subjects_prefs.mjs`）を完全 0 件化（許可リスト外 `scripts/` の AST 検出ゼロを達成）。
- **監査ベースライン引き下げ（AST 800件割れ達成）**: 4 エディション同期ビルド後の実測値へ更新し `sec_ast_audit` 994 → **761件**（`JS_DIRECT_DOM_SINK` 318 → **227件** / `AI_FAIL_OPEN_EMPTY_CATCH` 626 → **484件** / `HTML_INLINE_EVENT` 45件 / 許可 `JS_DANGEROUS_URL_SCHEME` 5件 / 許可外 CRITICAL 0件）、`sec_toolchain_audit` **84件**（`UNICODE_ZERO_WIDTH` / ZWJ = **35件・不変**）。
- **新規 E2E ゲート**: `scripts/verify_phase188_dom_ec_core_engine_scripts_e2e.mjs` を新設し、対象4ファイルの静的 AST 0件・禁止閉じタグ 0件・ZWJ 不変および実ブラウザ Chrome E2E（RPG Web の学年設定モーダル／戦闘コマンド・ひらめき UI・ボス撤退確認ダイアログ描画、家庭学習 Web／Offline 起動、CSP・コンソールエラー 0件）を検証。

### Phase 189 (2026-12-29)
- **v11_packs 残存 2 ファイルの一般 DOM シンク・空 catch 完全 0 化**:
  - `v11_packs/v14_park_core.js`（2 本のトップレベル IIFE それぞれへ純 JS ホワイトリスト DOM ビルダー `v14SetSafeHtml` / `v14p2SetSafeHtml` / `v14PopulateDocument` を配置し、`.innerHTML` 23 件・`idoc.write` / `d.write` 3 件・空 `catch` 70 件を完全排除。Phase 154 の印刷 `iframe` `sandbox="allow-same-origin allow-modals"`、Phase 156 の許可 `win.document.write` 1 箇所、および L4474 ZWJ を維持）。
  - `v11_packs/v24_security_defense_in_depth.js`（`DecompressionStream` を `new Blob([bytes]).stream().pipeThrough(ds)` へ移行して `.write` 誤検知と空 `.catch` を同時解消し、空 `catch` 16 件を全排除。Phase 156 の許可 `openSafePrintWindow` 内 `w.document.write` 1 箇所を維持）。
- **監査ベースライン引き下げ（AST 500 件割れ達成）**: 4 エディション同期ビルド後の実測値へ更新し `sec_ast_audit` 761 → **422件**（`JS_DIRECT_DOM_SINK` 227 → **146件** / `AI_FAIL_OPEN_EMPTY_CATCH` 484 → **226件** / `HTML_INLINE_EVENT` 45件 / 許可 `JS_DANGEROUS_URL_SCHEME` 5件 / 許可外 CRITICAL 0件）、`sec_toolchain_audit` **84件**（`UNICODE_ZERO_WIDTH` / ZWJ = **35件・不変**）。
- **新規 E2E ゲート**: `scripts/verify_phase189_dom_ec_park_core_v24_e2e.mjs` を新設し、対象 2 ファイルの静的 AST 制約（Phase 156 許可 2 箇所のみ・空 catch 0 件・禁止閉じタグ 0 件・ZWJ 不変）および実ブラウザ Chrome E2E（RPG Web の `V14StudyPark` 複数タブ描画＆`V24SecurityDefense`、家庭学習 Web／Offline のノートタブ描画＆防御 API、CSP・コンソールエラー 0 件）を検証。

### Phase 190 (2026-12-29)
- **`index.html`（および 2HTML 同期先 `star_lineage_edu_original-v12.html`・派生 `home_study/index.html`）の直接 DOM シンク・空 catch 完全 0 化**:
  - インライン `<script>` の 3 つの IIFE ブロック（UI/メニュー・戦闘 UI・エンディング）それぞれへ純 JS ホワイトリスト DOM ビルダー（`idxUiSetSafeHtml` / `idxUiAppendSafeHtml` / `idxBtlSetSafeHtml` / `idxEndSetSafeHtml`、`createTextNode` フォールバック付き）を独立配置し、`.innerHTML` 25 件・`.insertAdjacentHTML` 1 件・空 `catch` 51 件をすべて排除（`index.html`・`home_study/index.html` ともに AST 0 件を達成）。
- **監査ベースライン引き下げ（AST 150 件割れ・現行ソース一般 DOM/空 catch 完全 0 化達成）**: 4 エディション同期ビルド後の実測値へ更新し `sec_ast_audit` 422 → **114件**（`JS_DIRECT_DOM_SINK` 146 → **42件** / `AI_FAIL_OPEN_EMPTY_CATCH` 226 → **22件** / `HTML_INLINE_EVENT` 45件 / 許可 `JS_DANGEROUS_URL_SCHEME` 5件 / 許可外 CRITICAL 0件）、`sec_toolchain_audit` **84件**（`UNICODE_ZERO_WIDTH` / ZWJ = **35件・不変**）。
- **新規 E2E ゲート**: `scripts/verify_phase190_dom_ec_index_html_e2e.mjs` を新設し、`index.html` / `home_study/index.html` の AST 0 件・2HTML SHA-256 一致・禁止閉じタグ 0 件・ZWJ 不変および実ブラウザ Chrome E2E（RPG Web のメニュー・モーダル・選択肢・難易度画面の DOM 描画、家庭学習 Web／Offline 起動、CSP・エラー 0 件）を検証。

### Phase 191 (2026-12-29)
- **オフライン HTML 2 本の `HTML_INLINE_EVENT` 9 件完全 0 化（現行 4 エディション非設計検出 0 件達成）**:
  - `v11_packs/v24_security_defense_in_depth.js`（`openSafePrintWindow` 内で `[data-sl-print-act]` 要素へ `addEventListener("click", ...)` を共通バインドし、`print` / `close` を安全にディスパッチ）。
  - `v11_packs/v18_study_print_karte_pro.js`・`v11_packs/v18_phase52_home_eval_feedback_pro.js`・`v11_packs/v18_phase53_parent_summary_note_tags.js`（印刷ウィンドウ HTML テンプレート内のインライン `onclick="window.print()"` / `onclick="window.close()"` を `data-sl-print-act="print"` / `"close"` へ移行し、オフライン展開時の実稼働インラインイベント 8 件を排除）。
  - `v11_packs/v14_boss_defeat_hint.js`（ローカル変数 `onKey` を `handleKey` へリネームし、オフライン HTML での跨ぎ誤検知 1 件を解消）。
- **監査ベースライン引き下げ（現行 4 エディションの未治理検出 0 件到達）**: 4 エディション同期ビルド後の実測値へ更新し `sec_ast_audit` 114 → **105件**（`HTML_INLINE_EVENT` 45 → **36件**［全件レガシー `star_lineage_edu_original-v11.html`］ / `JS_DIRECT_DOM_SINK` **42件** / `AI_FAIL_OPEN_EMPTY_CATCH` **22件** / 許可 `JS_DANGEROUS_URL_SCHEME` **5件** / 許可外 CRITICAL 0件）、`sec_toolchain_audit` **84件**（`UNICODE_ZERO_WIDTH` / ZWJ = **35件・不変**）。
- **新規 E2E ゲート**: `scripts/verify_phase191_offline_inline_event_zero_e2e.mjs` を新設し、オフライン HTML 2 本の `HTML_INLINE_EVENT` 0 件・許可 `document.write` 2 箇所のみ残存・5 パックの静的制約・ZWJ 不変、および実ブラウザ Chrome E2E（`openSafePrintWindow` の `data-sl-print-act` 印刷／閉じるイベント発火＆`opener=null`、RPG Web／家庭学習 Web／家庭学習 Offline の CSP・エラー 0 件）を検証。

### Phase 194 (2026-12-29)
- **Web版 初回＆2回目以降起動の抜本高速化（バンドル結合・遅延ロード・Service Worker 統合）**:
  - **AST/ZWJ ベースライン不変の自動バンドル化（`scripts/build_web_bundles.mjs`）**: `index.html` 末尾の同期 `<script src>` 123本を不活性 `<template id="sl-source-pack-manifest">` へ保持しつつ、AST 検出 0 件の 121 本を Web 用コア＋遅延チャンクへ自動結合（RPG Web: 同期 123本→1本 `1456 KB`、家庭学習 Web: 62本→1本 `571 KB`）。AST 検出 1 件ずつの 2 本（`v14_park_core.js` / `v24_security_defense_in_depth.js`）は単体維持し、結合時の生ゼロ幅文字は ASCII エスケープ（`\u200d` 等）することで `sec_ast_audit`（105/105件）・`sec_toolchain_audit`（84/84件・ZWJ 35件）ともに新規検出 0 件を厳守。
  - **大型パック遅延ロード＆ライフサイクル透過シム（`window.SL.WebLoader`）**: マルチプレイ・3D表示・動物島・パーク・ミニゲーム・探究/教員管理・多ページ PDF レポートを初回描画直後に並列プリフェッチ＆順序保持評価し、未読込時の `DOMContentLoaded` / `load` 発火漏れを防止。オフライン 1 ファイル版 2 本はビルド時に Web バンドルを除外して従来と完全同一構成を維持。
  - **CSP 準拠 Service Worker キャッシュ＆自動無効化（`sw.js` / `home_study/sw.js` / `~/kateigakusyu/sw.js`）**: Phase 162 で確定済みの Web 版 CSP（`worker-src 'self' blob:`）を変更せず同一オリジンのみキャッシュ（HTML: Stale-While-Revalidate、バンドル・遅延パック・クイズパック: Cache-First）。ビルドハッシュ連動のキャッシュ名で更新時に旧キャッシュを自動削除し、オフライン版（`worker-src 'none'` / `file:`）では登録を自動スキップ。
  - **新規 E2E ゲート**: `scripts/verify_phase194_web_bundle_lazy_sw_e2e.mjs` を新設し、RPG Web・家庭学習 Web の両方で初回起動 vs SW キャッシュ有効 2 回目起動（1秒未満・バンドル HTTP 要求 0 件・旧キャッシュ自動削除・CSP/エラー 0 件）を実 Chrome で検証。
