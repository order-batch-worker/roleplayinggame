/* === Star Lineage DX Phase 52: Local 5-Domain x 15-Micro-Level Home-Study Evaluation, 8-Axis Non-Cognitive Profiling, 6-Pattern Yutori Offer & 7-Slot Narrative Engine (100% Offline, Zero External API) === */
(function () {
  "use strict";
  var SL = (typeof window !== "undefined" ? (window.SL = window.SL || {}) : (globalThis.SL = globalThis.SL || {}));
  if (SL.V18Phase52HomeEvalFeedbackPro && SL.V18Phase52HomeEvalFeedbackPro._ver >= 1) return;

  var STORAGE_KEY = "sl_v18_p52_home_eval_v1";
  var MODAL_ID = "v18-p52-home-eval-modal";
  var CARD_CLASS = "v18-p52-result-card";
  var STYLE_ID = "v18-p52-style";
  var MAX_LOGS = 240;
  var MAX_RECENT_IDS = 90;

  /* --- 1. Public Policy & Research References (Teacher View & Research Basis) --- */
  var THEORY_REFERENCES = [
    { org: "文部科学省（中教審）", title: "次期学習指導要領等に向けた審議まとめ（2026年8月・10月）／答申（案）（2026年12月）", focus: "画一的宿題からの脱却・自己決定、態度ABC廃止と個人内/形成的評価化、AI非依存の外化、苦手への学習方略活用" },
    { org: "文部科学省（各教科WG）", title: "教育課程部会 各教科等ワーキンググループ審議資料・議事録（2025〜2026年）", focus: "教科固有の「見方・考え方」と「見取る姿」、生きて働く確かな知識の構造化、実社会との接続" },
    { org: "文部科学省（中教審）", title: "「令和の日本型学校教育」の構築を目指して（答申・2021年）／学習評価の在り方について（報告・2019年）", focus: "個別最適な学びと協働的な学びの一体的充実、生徒の学習改善・教師の指導改善・個人内評価の積極活用" },
    { org: "国立教育政策研究所", title: "「指導と評価の一体化」のための学習評価に関する参考資料（2020〜2021年）／全国学力・学習状況調査報告書", focus: "学習改善につながる形成的評価、自己調整の見取り、家庭での計画的学習と学力の相関エビデンス" },
    { org: "岡山県教育委員会", title: "家庭学習のスタンダード（増補版・2023年12月）／令和8年度全国学力調査結果概要／岡山型学習指導のスタンダード", focus: "「授業→家庭学習→小テスト→補充学習」短期往還サイクル、自己調整力・授業時間外学習とICT活用の充実" }
  ];

  /* --- 2. 5 Domains x 3 Visible Levels (Lv.1-3) x 15 Internal Micro-Steps (5 per domain) --- */
  var DOMAINS = [
    {
      id: "d1", no: "①", name: "課題設定と自律的選択", shortName: "課題設定と自律的選択",
      lv1: "示された範囲や確実にできそうな基礎課題を選んで取り組んだ。",
      lv2: "授業のめあてや小テストの結果を見て、苦手や必要な内容を選んで取り組んだ。",
      lv3: "弱点克服と「もっと知りたい」疑問の両方に目を向け、難易度や内容を自分で設計した。",
      microSteps: [
        { lv: 1.0, label: "Lv.1.0 スタート準備", jh: "今日はまず「ここだけやる」と1つ範囲を決めてスタートしてみよう。", hi: "まずは「今日はここをやる」と1つ決めてスタートしてみよう。", lo: "きょうやる ページを ひとつ きめて はじめよう。" },
        { lv: 1.5, label: "Lv.1.5 理由づけ一歩", jh: "選んだ課題の横に「なぜこれを選んだか」を5文字以上で書いてみよう。", hi: "選んだ課題の横に「なぜ選んだか」をひとこと書いてみよう。", lo: "「なぜ これを やるか」を ひとこと かいてみよう。" },
        { lv: 2.0, label: "Lv.2.0 苦手フォーカス", jh: "小テストや授業で少し迷った単元から、1問だけ混ぜて選んでみよう。", hi: "テストや授業でちょっと迷ったところを1問だけ入れてみよう。", lo: "すこし にがてな もんだいを 1もんだけ いれてみよう。" },
        { lv: 2.5, label: "Lv.2.5 難易度バランス", jh: "「確実に解ける基礎」と「少し背伸びする問題」を2対1くらいで組んでみよう。", hi: "「できる問題」と「ちょっとむずかしい問題」を両方入れてみよう。", lo: "できる もんだいと ちょっと むずかしい もんだいを まぜてみよう。" },
        { lv: 3.0, label: "Lv.3.0 自律・探究設計", jh: "弱点対策に加えて、日常や授業で気になった「自分の問い」を1テーマ決めて調べてみよう。", hi: "弱点の復習にプラスして、気になった「なぜ？」を1つ自分で調べてみよう。", lo: "きになった「どうして？」を ひとつ じぶんで しらべてみよう。" }
      ]
    },
    {
      id: "d2", no: "②", name: "学習方略の活用と自己調整", shortName: "学習方略の活用と自己調整",
      lv1: "決めた時間やページ数を目安に、まずは最後までやり切った。",
      lv2: "解き直し・図式化・音読・ICTドリルなど、教科や内容に合うやり方を選んで進めた。",
      lv3: "うまくいかない時に時間配分ややり方を途中で見直し、自分に合う学び方へ修正できた。",
      microSteps: [
        { lv: 1.0, label: "Lv.1.0 完走リズム", jh: "まずは10分〜15分タイマーで区切って、決めた1セットをやり切ってみよう。", hi: "タイマーを10分〜15分にかけて、決めたところまでやり切ってみよう。", lo: "10ぷん タイマーを かけて さいごまで やりきろう。" },
        { lv: 1.5, label: "Lv.1.5 ワザ選択", jh: "「学び方のワザ」リストから、今日の教科に合いそうなワザを1つ選んで試してみよう。", hi: "「学び方のワザ」から1つ選んで、今日ためしてみよう。", lo: "べんきょうの ワザを ひとつ えらんで ためしてみよう。" },
        { lv: 2.0, label: "Lv.2.0 翌日リベンジ", jh: "今日間違えた問題を1問だけマークし、明日の最初の3分で何も見ずに解き直してみよう。", hi: "今日まちがえた1問に印をつけて、明日もう一回といてみよう。", lo: "まちがえた 1もんに しるしを つけて あした もういちど とこう。" },
        { lv: 2.5, label: "Lv.2.5 やり方の切替", jh: "5分考えて止まったら「図にする・例題に戻る・声に出す」へ途中で切り替えてみよう。", hi: "途中で止まったら、図にかく・声に出すなどやり方を変えてみよう。", lo: "とまったら ずを かいたり こえに だしたり やり方を かえてみよう。" },
        { lv: 3.0, label: "Lv.3.0 自己調整マスター", jh: "「どのワザが一番定着に効いたか」を比べて、自分だけの最強手順をアップデートしよう。", hi: "どのワザが一番わかりやすかったかを比べて、自分流のコツを見つけよう。", lo: "いちばん わかりやすかった やり方を みつけて つぎも つかおう。" }
      ]
    },
    {
      id: "d3", no: "③", name: "意味理解と「外化」による定着", shortName: "意味理解と「外化」による定着",
      lv1: "答え合わせをして、間違えた問題の正しい答えを赤ペンで直した。",
      lv2: "間違いの原因や解き方のポイントを、答えの丸写しではなく自分の言葉・図・式で書き出した。",
      lv3: "既習単元や別解と関連付け、大事なルールを「友達に説明できるレベル」で整理した。",
      microSteps: [
        { lv: 1.0, label: "Lv.1.0 答え合わせ定着", jh: "丸つけだけで終わらせず、間違えた1問の横に「どこで迷ったか」を印で残そう。", hi: "丸つけのあと、まちがえた1問の「つまずいた場所」に印をつけよう。", lo: "まちがえた 1もんの 「わからなかった ところ」に しるしを つけよう。" },
        { lv: 1.5, label: "Lv.1.5 10文字メモ", jh: "答えを写す前に、間違えた理由を自分の言葉で10文字だけ横に書いてみよう。", hi: "答えを写す前に、まちがえた理由を10文字くらいで書いてみよう。", lo: "こたえを うつす まえに 「なぜ まちがえたか」を みじかく かこう。" },
        { lv: 2.0, label: "Lv.2.0 根拠・手順書き出し", jh: "「〜だから〜になる」と理由や手順を自分の言葉・図・式で1文まとめてみよう。", hi: "「〜だから〜になる」とわけや手順を自分の言葉で1文書いてみよう。", lo: "「〜だから 〜になる」と わけを じぶんの ことばで かいてみよう。" },
        { lv: 2.5, label: "Lv.2.5 関連づけ・別解", jh: "前に習った単元との共通点や「別の解き方はないか？」を1行だけ書き添えてみよう。", hi: "前に習ったことと似ているところや、別の考え方を1行書いてみよう。", lo: "まえに ならった ことと にている ところを ひとつ みつけよう。" },
        { lv: 3.0, label: "Lv.3.0 説明できる整理", jh: "この単元を知らない友達に30秒で説明するつもりで、大事なルールを図と言葉でまとめよう。", hi: "友達にわかりやすく説明するつもりで、大事なポイントを図と言葉にまとめよう。", lo: "ともだちに おしえる つもりで だいじな ポイントを まとめよう。" }
      ]
    },
    {
      id: "d4", no: "④", name: "授業・他者・生活との往還", shortName: "授業・他者・生活との往還",
      lv1: "授業で習ったことを思い出しながら、復習や予習に取り組んだ。",
      lv2: "授業中の疑問や小テストのミスを家庭学習に持ち帰り、次の授業や小テストに向けて解消した。",
      lv3: "家庭学習で見つけた疑問や調べたことを、次の授業の発言・対話・普段の生活に生かした。",
      microSteps: [
        { lv: 1.0, label: "Lv.1.0 授業ノート参照", jh: "家庭学習を始める前に、今日の授業ノートを1分だけ見返してから取り組もう。", hi: "勉強を始める前に、今日の授業ノートを1分だけ見直してから始めよう。", lo: "はじめる まえに きょうの ノートを 1ぷん みてから やろう。" },
        { lv: 1.5, label: "Lv.1.5 モヤモヤ1行記録", jh: "家で「ここちょっとあいまいだな」と思ったことを1行だけモヤモヤ欄に残そう。", hi: "家で「ちょっとよくわからないな」と思ったことを1行メモしよう。", lo: "「よく わからないな」と おもった ことを 1ぎょう メモしよう。" },
        { lv: 2.0, label: "Lv.2.0 疑問の持ち帰り解消", jh: "小テストのミスや授業の疑問を1つ選んで、次の授業までに解決する作戦を立てよう。", hi: "小テストのミスや授業のぎもんを1つ選んで、家でスッキリさせてみよう。", lo: "テストや じゅぎょうの ぎもんを 1つ えらんで いえで といてみよう。" },
        { lv: 2.5, label: "Lv.2.5 教室への持ち込み", jh: "メモした疑問や別解を、次の授業や休み時間に先生や友達へ1回聞いてみよう。", hi: "メモしたぎもんや気づきを、次の授業で先生や友達に伝えてみよう。", lo: "メモした ことを つぎの じゅぎょうで せんせいや ともだちに つたえよう。" },
        { lv: 3.0, label: "Lv.3.0 生活・社会への接続", jh: "今日学んだことが身近な生活やニュースとどうつながっているか、具体例を1つ見つけよう。", hi: "今日学んだことが身の回りの生活とどうつながるか、1つ見つけてみよう。", lo: "きょう べんきょうした ことが まいにちの くらしに どこで つかわれているか さがそう。" }
      ]
    },
    {
      id: "d5", no: "⑤", name: "振り返りとメタ認知", shortName: "振り返りとメタ認知",
      lv1: "「がんばった」「難しかった」など、取り組んだ感想や学習量を確認した。",
      lv2: "「できるようになったこと」と「まだあいまいなこと」を具体的に書き出した。",
      lv3: "目標と今の自分の差を客観的に捉え、「次はいつ・何を・どう変えるか」の作戦まで決めた。",
      microSteps: [
        { lv: 1.0, label: "Lv.1.0 取り組み確認", jh: "時間や量の確認にプラスして、「今日できた1問」を具体的に1つ書いてみよう。", hi: "がんばった感想にプラスして、「今日できたこと」を1つ具体的に書こう。", lo: "「きょう できた こと」を ひとつ ぐたいてきに かいてみよう。" },
        { lv: 1.5, label: "Lv.1.5 できた＆残ったペア", jh: "「できたこと」と「まだあいまいなこと」を1つずつセットで書き出してみよう。", hi: "「できたこと」と「まだあやしいこと」を1つずつ書こう。", lo: "「できた こと」と「まだ あやしい こと」を 1つずつ かこう。" },
        { lv: 2.0, label: "Lv.2.0 ミス傾向の言語化", jh: "「符号ミス」「語順」など、自分のつまずきのクセに名前をつけて振り返ろう。", hi: "「計算ミス」「読みまちがい」など、自分のクセを見つけて書いてみよう。", lo: "じぶんが まちがえやすい ところに きづいて メモしよう。" },
        { lv: 2.5, label: "Lv.2.5 次の一手の具体化", jh: "振り返りの最後に「次はいつ・何を・どう変えるか」を1文の作戦で締めよう。", hi: "最後に「次はいつ・何を・どう工夫するか」を1文で決めて終わろう。", lo: "さいごに「つぎは いつ・なにを・どう やるか」を 1つ きめよう。" },
        { lv: 3.0, label: "Lv.3.0 目標差分アップデート", jh: "単元のゴールと今の自分の距離を測り、週末に翌週の作戦ボードを自分で更新しよう。", hi: "テストや単元の目標まであと何をすればいいか考えて、来週の作戦を作ろう。", lo: "もくひょうまで あと なにを がんばるか かんがえて つぎの さくせんを たてよう。" }
      ]
    }
  ];

  /* --- 3. All 10 Junior High Subjects (Technology & Home Economics Separated) + Elementary Mapping --- */
  var SUBJECT_RUBRICS_10 = {
    "国語": {
      viewpoint: "言葉による見方・考え方（対象と言葉、言葉と言葉の関係、言葉の働きに着目し、捉え直す）",
      lensJh: "本文のどの言葉が根拠になっているか・表現の工夫が読み手にどんな効果を与えるかに注目しよう。",
      lensEl: "文の中のどの言葉が理由になっているか、接続語や言い方の工夫に気をつけて見直してみよう。",
      lv1: "漢字や指定範囲の正解を赤ペンで確認し、本文の音読や基礎復習をやり切った。",
      lv2: "接続語・指示語に印をつけ、主張や心情の根拠となる本文の言葉を抜き出して自分の言葉で書いた。",
      lv3: "比喩や構成など表現の効果まで考え、別解釈や気づきを友達に説明できる言葉で整理した。"
    },
    "社会": {
      viewpoint: "社会的な見方・考え方（位置・空間／時期・推移・比較・相互関連／対立と合意・効率と公正）",
      lensJh: "「なぜその出来事や制度が生まれたのか」を地図・年表・統計資料と因果で結んで捉えよう。",
      lensEl: "地図やグラフを見比べて、「なぜそうなったのか」「くらしとどう関わるか」を矢印でつなげてみよう。",
      lv1: "重要語句や年号・地図帳の確認など、基礎範囲の復習を最後まで取り組んだ。",
      lv2: "地図・統計・年表など複数の資料を見比べ、背景や人々の願いと因果を矢印や自分の言葉で整理した。",
      lv3: "別の地域・時代と比較し、「効率と公正」や立場による違いなど多角的な視点で考えをまとめた。"
    },
    "数学": {
      viewpoint: "数学的な見方・考え方（数量や図形及びそれらの関係に着目し、論理的・統合的・発展的に考える）",
      lensJh: "符号・立式・根拠のつながりを確かめ、「別の解き方はないか」「前の単元と同じ仕組みか」を探ろう。",
      lensEl: "途中の式や図をかいて、「なぜこの式になるのか」「きまりや別のやり方はないか」を確かめよう。",
      lv1: "途中式を書きながら基本問題や計算ドリルを最後まで解き、赤ペンで正解を直した。",
      lv2: "誤答の原因（符号・立式・根拠）を特定し、図・表・グラフや翌日解き直しで手順を自分の言葉で書いた。",
      lv3: "別解や既習単元との共通構造に気づき、条件を変えた発展や検算まで説明できる形で整理した。"
    },
    "理科": {
      viewpoint: "理科の見方・考え方（質的・量的、時間的・空間的な科学的視点で捉え、比較・関係付けして探究する）",
      lensJh: "実験の条件制御（変えた条件・そろえた条件）や粒子モデル・グラフの規則性を根拠に説明しよう。",
      lensEl: "変えたこと・同じにしたことを整理して、「実験の結果からなぜそう言えるか」を図と言葉で書こう。",
      lv1: "用語・公式・観察実験の結果を赤ペンで確認し、ワークの基礎範囲をやり切った。",
      lv2: "実験装置や粒子モデル・グラフを描き、「結果からなぜそう言えるか」を科学的根拠で書き出した。",
      lv3: "数値変化を別単元と関係付け、自分の仮説や身近な自然との共通点を図解で説明できるようまとめた。"
    },
    "音楽": {
      viewpoint: "音楽的な見方・考え方（音楽を形づくっている要素とその働きを、イメージ・感情・生活と関連付ける）",
      lensJh: "強弱・速度・音色・旋律のどの要素がどんな雰囲気や感情を生んでいるかを言葉にしてみよう。",
      lensEl: "音の大きさ・速さ・ねいろの工夫が、どんな気持ちや場面を表しているかメモしてみよう。",
      lv1: "楽典・記号の確認やパートの音取り・歌詞確認など、決めた練習を最後まで続けた。",
      lv2: "音源に合わせたハミングや強弱記号の色分けを行い、音楽要素が生む雰囲気を自分の言葉でメモした。",
      lv3: "テンポ調整や録音チェックで修正し、歴史的背景と自分のイメージから表現の根拠を言語化した。"
    },
    "美術": {
      viewpoint: "造形的な見方・考え方（形や色彩などの造形的な視点で捉え、イメージをもち意味や価値をつくりだす）",
      lensJh: "形・色彩・構図・光と影のどれをどう工夫すると、伝えたい主題や印象に近づくか言葉にしよう。",
      lensEl: "形や色づかい、明るさのちがいが、見る人にどんなかんじを伝えるか考えてみよう。",
      lv1: "美術用語・技法の確認や、指定されたアイデアスケッチを決めた時間やり切った。",
      lv2: "複数の構図をサムネイル比較・色見本で試し、形や色彩の工夫が印象に与える効果を書き出した。",
      lv3: "主題や見る人の視点から逆算して光の当て方や配色を修正し、表現の根拠を説得力をもって整理した。"
    },
    "保健体育": {
      viewpoint: "体育（する・みる・支える・知る）／保健（健康・安全を科学的根拠や自他の関わりから課題解決的に捉える）",
      lensJh: "「なぜそのフォームや生活習慣が効果を生むのか」を体の仕組みやデータと結び付けて捉えよう。",
      lensEl: "体の動かし方のコツや、けんこうに良い生活の理由を、自分の記録と合わせてメモしよう。",
      lv1: "保健ワークの指定範囲やストレッチ・基礎体力づくりなど、決めた回数・時間をやり切った。",
      lv2: "鏡や動画でフォーム分析・保健データの図解を行い、力の伝わり方や健康の根拠を自分の言葉で書いた。",
      lv3: "動きを分解・負荷調整して修正し、自分の記録と理論を結んで次時の作戦や生活改善計画まで立てた。"
    },
    "技術": {
      viewpoint: "技術の見方・考え方（生活・社会と技術の関わりを、安全性・環境負荷・経済性等から最適化する）",
      lensJh: "丈夫さ・安全性・使いやすさ・環境負荷・コストのバランス（トレードオフ）から最適な工夫を考えよう。",
      lensEl: "安全で使いやすく、むだが出ない仕組みにするにはどう工夫すればよいか図で整理しよう。",
      lv1: "工具名・回路記号・プログラミング用語や製作図の基礎復習を最後までやり切った。",
      lv2: "フローチャートや分解図で思考を整理し、安全性や使いやすさの根拠を言葉や図で書き出した。",
      lv3: "エラーの原因を切り分けて修正し、「安全性とコスト」など相反する条件を比べて最適解を設計した。"
    },
    "家庭": {
      viewpoint: "生活の営みに係る見方・考え方（家族・衣食住・消費・環境を、健康・快適・安全・持続可能性から工夫する）",
      lensJh: "健康・安全・快適さ・予算・食品ロスや省エネなど、家族と持続可能な暮らしの視点で考えてみよう。",
      lensEl: "家族が元気にあんしんして暮らせるように、栄養・安全・えこの工夫を言葉にしてみよう。",
      lv1: "栄養素・洗濯表示・消費生活用語の確認や、予定した実践・手伝いをやり切った。",
      lv2: "食品表示や洗濯タグを実物確認し、健康・安全・快適さ・予算の視点からよい選び方を言葉で書いた。",
      lv3: "調理や収納の手順を修正し、家族の好みや食品ロス・省エネなど持続可能な暮らしの提案へまとめた。"
    },
    "外国語": {
      viewpoint: "外国語によるコミュニケーションにおける見方・考え方（目的・場面・状況と相手意識から情報を整理し考えを再構築）",
      lensJh: "「誰に・どんな場面で・何を伝えたいか」を意識し、日本語との語順の違いやチャンクを声に出して確かめよう。",
      lensEl: "「だれに・なにを伝えたいか」を思い浮かべて、音と文字をセットで声に出して練習しよう。",
      lv1: "単語練習や本文写し・基本ワークの正解を赤ペンで確認し、決めた分量をやり切った。",
      lv2: "音声に合わせて音読・シャドーイングし、場面に合う表現や語順のルールを自分の言葉でメモした。",
      lv3: "例文やチャンクへ練習法を修正し、自分の体験や意見を理由付きで表現して次の対話へ備えた。"
    }
  };

  function normalizeSubject10(raw) {
    var s = String(raw || "").trim();
    if (!s) return "数学";
    if (s.indexOf("国") >= 0) return "国語";
    if (s.indexOf("社") >= 0 || s.indexOf("地理") >= 0 || s.indexOf("歴史") >= 0 || s.indexOf("公民") >= 0) return "社会";
    if (s.indexOf("数") >= 0 || s.indexOf("算") >= 0) return "数学";
    if (s.indexOf("理") >= 0) return "理科";
    if (s.indexOf("音") >= 0) return "音楽";
    if (s.indexOf("美") >= 0 || s.indexOf("図工") >= 0) return "美術";
    if (s.indexOf("保") >= 0 || s.indexOf("体") >= 0) return "保健体育";
    if (s.indexOf("技") >= 0 || s.indexOf("情報") >= 0 || s.indexOf("プログ") >= 0) return "技術";
    if (s.indexOf("家") >= 0 || s.indexOf("生活") >= 0) return "家庭";
    if (s.indexOf("英") >= 0 || s.indexOf("外国") >= 0) return "外国語";
    return "数学";
  }

  /* --- 4. Future 3 Competencies (6 Elements) with Student-Friendly Translations (No Jargon!) --- */
  var FUTURE_COMPETENCIES = {
    f1a: {
      pillar: "1. 問いを立てる力と批判的思考",
      teacherLabel: "本質を見抜く力（クリティカル・シンキング）",
      studentName: { low: "ほんとうを 見ぬく力", mid: "本当のことを見ぬく力", high: "本当のことを見抜く力", jh: "本当のことを見抜く力" },
      whyLines: {
        jh: [
          "答えをそのまま信じきらず「本当にそう？ なぜそうなる？」と確かめたね。ネットやAIの答えにだまされず、本当のことを見抜く目が鍛えられているよ。",
          "表面の正解だけで終わらせず理由まで掘ったね。情報があふれる時代に「何が大事か」を自分の目で見抜く力そのものだよ。",
          "「なぜ？」と一歩立ち止まって確かめるクセは、うわさや思い込みに流されず正しい判断をするための最強の武器になるよ。"
        ],
        high: [
          "答えをそのまま信じずに「本当にそうかな？ どうしてかな？」と確かめたね。情報やAIの答えにだまされない、本当のことを見抜く力が育っているよ。",
          "理由までしっかり考えてまとめたね。たくさんの情報の中から「ほんとうに大切なこと」を見抜く目がどんどん強くなっているよ。"
        ],
        mid: [
          "「ほんとうかな？ どうしてかな？」とたしかめられたね。まちがいやうわさにまどわされない、見ぬく力がそだっているよ。",
          "わけまでかんがえて書いたね。だいじなことを じぶんの目で見ぬく力がぐんと伸びているよ。"
        ],
        low: [
          "「どうしてかな？」と たしかめられたね。ほんとうの ことを 見ぬく 力が そだっているよ！",
          "わけを じぶんで かんがえたね。うわさに まどわされない 強い 目が できているよ！"
        ]
      }
    },
    f1b: {
      pillar: "1. 問いを立てる力と批判的思考",
      teacherLabel: "課題設定力（問いを立てる力）",
      studentName: { low: "じぶんで 見つける力", mid: "自分でやることを決める力", high: "自分で課題を見つける力", jh: "自分でやるべきことを見つける力" },
      whyLines: {
        jh: [
          "言われたページをこなすだけでなく、自分のモヤモヤから「ここを解決しよう」とテーマを決めたね。答えのない社会で自分でやるべきことを見つける力そのものだよ。",
          "今の自分に必要な課題を自分で選び取ったね。誰かに指示されるのを待つのではなく、自分から問いを立てて動ける力は将来どんな道でも生きるよ。",
          "苦手や疑問に自分から目を向けた選択が見事だよ。身近な違和感から「解決したいテーマ」を見つけ出す力が着実に身についているよ。"
        ],
        high: [
          "言われたことだけでなく、自分で「ここを解決しよう」と選べたね。これからの時代に大事な、自分でやるべきことを見つける力が育っているよ。",
          "自分のモヤモヤからテーマを決められたね。誰かに言われなくても自分から動く力がしっかり伸びているよ。"
        ],
        mid: [
          "じぶんで「ここを わかるようになりたい！」とえらべたね。これからのじだいに大事な、じぶんで見つける力がついているよ。",
          "いまのじぶんに ぴったりのべんきょうを えらべたね。じぶんで きめて すすむ力が 伸びているよ。"
        ],
        low: [
          "じぶんで「これを やろう！」と きめられたね。じぶんで 見つける 力が ついているよ！",
          "「ここを わかるように したい」と えらべたね。すごい スタートだよ！"
        ]
      }
    },
    f2a: {
      pillar: "2. AI・テクノロジーを使いこなすリテラシー",
      teacherLabel: "共創のスキル（AI・ICTを思考のパートナーにする力）",
      studentName: { low: "どうぐと 力をあわせる力", mid: "道具を相棒にする力", high: "道具やAIを相棒にする力", jh: "道具やAIを相棒にして考えを深める力" },
      whyLines: {
        jh: [
          "ヒントや道具に丸投げせず、手がかりをもらって最後に自分の言葉でまとめたね。AIに作業をまかせきりにせず、相棒にして考えを深める力が身についているよ。",
          "デジタル教材や解説を「考えを広げる道具」として使いこなしているね。便利な道具と力を合わせて新しい答えを生み出すスキルが鍛えられているよ。",
          "自分の頭とツールの両方をうまく使えたね。テクノロジーに振り回されるのではなく、自分の考えを伸ばすパートナーにする力が育っているよ。"
        ],
        high: [
          "ヒントや道具に丸投げせず、最後は自分の言葉でまとめたね。コンピュータやAIを相棒にして考えを深める力が身についているよ。",
          "便利な道具を上手に使いながら、自分の頭でしっかり考えたね。道具と力を合わせるワザが上手になってきたよ。"
        ],
        mid: [
          "ヒントを丸うつしせず、さいごは じぶんの言葉でまとめたね。コンピュータと力をあわせてかんがえるワザが上手になってきたよ。",
          "どうぐをつかいながら、じぶんのあたまでも しっかりかんがえられたね。"
        ],
        low: [
          "ヒントを みて、さいごは じぶんの ことばで かけたね。どうぐと なかよく かんがえる 力が のびているよ！",
          "まるうつし しないで じぶんで まとめたね。とても じょうずな つかい方だよ！"
        ]
      }
    },
    f2b: {
      pillar: "2. AI・テクノロジーを使いこなすリテラシー",
      teacherLabel: "倫理観と情報モラル（責任ある活用姿勢）",
      studentName: { low: "ルールを まもる 安心の力", mid: "ルールを守って正しく使う力", high: "正しく責任をもって使う力", jh: "ルールを守って正しく使いこなす力" },
      whyLines: {
        jh: [
          "答えを写して済ませず、自分の頭で確かめながら誠実に取り組んだね。ウソの情報を見分け、ルールを守って正しく使いこなす力の土台になっているよ。",
          "近道して丸写しに逃げず、根拠を確かめて記録した姿勢が立派だよ。情報やルールを責任をもって扱える人は、社会でも大きな信頼を得られるよ。",
          "「自分の言葉で確かめる」ルールを守れたね。フェイクや著作権のトラブルを防ぎ、安心してテクノロジーを使いこなす姿勢が身についているよ。"
        ],
        high: [
          "答えを写して終わらせず、自分の頭で確かめながら取り組んだね。ウソの情報を見分けてルールを守って使う力の土台になるよ。",
          "ズルをせず自分の言葉で確かめたね。情報を正しく責任をもって使う姿勢がしっかり育っているよ。"
        ],
        mid: [
          "ズルをしてうつさず、ルールをまもってじぶんの力でとりくめたね。正しいじょうほうをたいせつにするあんしんな使い方の力がそだっているよ。",
          "じぶんの力で たしかめて かいたね。ルールをまもる しっかりした姿勢だよ。"
        ],
        low: [
          "うつさないで じぶんの 力で やれたね。ルールを まもる かっこいい 力が そだっているよ！",
          "たいせつな やくそくを まもって べんきょう できたね。あんしんの じょうずな やり方だよ！"
        ]
      }
    },
    f3a: {
      pillar: "3. 非認知能力と他者との協働性",
      teacherLabel: "多様な他者との対話力（協働・イノベーション）",
      studentName: { low: "みんなと 力をあわせる力", mid: "友達と話し合って広げる力", high: "ちがう考えの人と話し合う力", jh: "ちがう考えの人と話し合って新しい発見を生む力" },
      whyLines: {
        jh: [
          "「他の人にも伝わるかな」と意識して書いたり、授業で聞く疑問を残したりできたね。ちがう考えの人と話し合って新しいアイデアを生み出す力につながるよ。",
          "家で生まれた疑問を次の授業へ持ち込もうとしているね。一人では思いつかない発想は、こうして自分の考えを言葉にして仲間と交わるところから生まれるよ。",
          "誰かに説明できる形で整理できたね。立場や考え方がちがう相手とも意見をすり合わせて前に進む力がどんどん育っているよ。"
        ],
        high: [
          "「友達にも伝わるかな」と意識して書いたり、授業で聞く疑問をメモできたね。ちがう考えの人と話し合って新しい発見を生む力につながるよ。",
          "家での気づきを次の授業へつなげようとしているね。仲間と力を合わせて考えを深める力が育っているよ。"
        ],
        mid: [
          "「ともだちにも わかるように」と書いたり、つぎのじゅぎょうで聞くことをメモできたね。みんなと力をあわせて考える力がのびているよ。",
          "じぶんの ぎもんを じゅぎょうに もっていこうと しているね。みんなと まなびあう 力が ついているよ。"
        ],
        low: [
          "つぎの じゅぎょうで 聞く ことを メモできたね。みんなと 力を あわせて かんがえる 力が のびているよ！",
          "ともだちに つたわるように かけたね。いっしょに まなぶのが もっと たのしく なるよ！"
        ]
      }
    },
    f3b: {
      pillar: "3. 非認知能力と他者との協働性",
      teacherLabel: "レジリエンス（精神的回復力）と主体性",
      studentName: { low: "立ちなおって すすむ力", mid: "やり直して進み続ける力", high: "立て直して進み続ける心の強さ", jh: "予想外のことが起きても立て直して進み続ける心の強さ" },
      whyLines: {
        jh: [
          "うまくいかなくても投げ出さず、やり方を変えてもう一度挑んだね。予想外のトラブルが起きても立て直して進み続ける心の強さが確実に育っているよ。",
          "ミスやブランクを「ダメだった」で終わらせず、立て直す材料に変えられたね。変化の激しい時代を生き抜くための、しなやかで強い心が鍛えられているよ。",
          "やり方を自分で微調整しながら進めたね。うまくいかない時に軌道修正して挑み続ける力は、テスト本番でも将来の挑戦でも一番の支えになるよ。"
        ],
        high: [
          "うまくいかなくても投げ出さず、やり方を変えてもう一度挑んだね。予想外のことが起きても立て直して進み続ける心の強さが育っているよ。",
          "まちがいを次のチャンスに変えられたね。あきらめずに工夫して進み続ける力が強くなっているよ。"
        ],
        mid: [
          "まちがえても あきらめず、やり方をくふうして もう一どチャレンジしたね。こまったときでも 立ちなおって すすむ力がつよくなっているよ。",
          "うまくいかないときに やり方を かえて すすめたね。あきらめない 強い心が そだっているよ。"
        ],
        low: [
          "まちがえても あきらめずに もう一ど がんばったね。立ちなおって すすむ 力が つよくなっているよ！",
          "もう一ど チャレンジ できたのが すごいよ！ こまった ときも だいじょうぶな 心が そだっているよ！"
        ]
      }
    }
  };

  /* --- 5. Student-Friendly Jargon Blocker (Safety Net: Zero Technical Jargon on Student View) --- */
  var JARGON_REPLACEMENTS = [
    ["クリティカル・シンキング", "本当のことを見抜く力"],
    ["クリティカルシンキング", "本当のことを見抜く力"],
    ["イノベーション", "新しい発見やアイデア"],
    ["レジリエンス", "立て直して進み続ける心の強さ"],
    ["スキャフォールディング", "一歩ずつのステップ"],
    ["キャリブレーション", "自分を見つめるバランス"],
    ["メタ認知", "自分の学びを客観的に見る力"],
    ["形成的評価", "次を伸ばすためのヒント"],
    ["個人内評価", "これまでの自分からの伸び"],
    ["外化", "自分の言葉で書き出すこと"],
    ["ZPD", "少し頑張れば届く一歩"]
  ];

  function sanitizeForStudent(text, tier) {
    var out = String(text || "");
    for (var i = 0; i < JARGON_REPLACEMENTS.length; i++) {
      var pair = JARGON_REPLACEMENTS[i];
      if (out.indexOf(pair[0]) >= 0) {
        out = out.split(pair[0]).join(pair[1]);
      }
    }
    if (tier === "low") {
      out = out.replace(/客観的/g, "しっかり").replace(/根拠/g, "わけ").replace(/構造/g, "まとまり").replace(/方略/g, "ワザ");
    }
    return out;
  }

  /* --- 6. Strategy Checklist Options (Synced with Attached Practice Guide Step 1) --- */
  var STRATEGY_OPTIONS = [
    { id: "retry_next", label: "間違えた問題を翌日もう一度解く", short: "翌日解き直し" },
    { id: "write_why", label: "ノートに「なぜそうなるか」を自分の言葉で書く", short: "理由を書き出す" },
    { id: "diagram", label: "図・表・矢印で整理する", short: "図・表・矢印整理" },
    { id: "aloud", label: "声に出して読む・誰かに説明するつもりで話す", short: "音読・説明" },
    { id: "ict", label: "デジタルドリル・動画・アプリで復習する", short: "ICT・アプリ復習" },
    { id: "timer", label: "時間を区切って集中する（例：25分＋休憩5分）", short: "タイマー集中" },
    { id: "paper_photo", label: "紙の自主学習ノートを撮影して記録・振り返りする", short: "紙ノート添付" }
  ];

  /* --- 7. Safe Utilities --- */
  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function todayKey(dateInput) {
    if (typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) return dateInput;
    var d = dateInput instanceof Date ? dateInput : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function daysBetween(d1, d2) {
    if (!d1 || !d2) return 0;
    var t1 = Date.parse(d1 + "T00:00:00Z");
    var t2 = Date.parse(d2 + "T00:00:00Z");
    if (isNaN(t1) || isNaN(t2)) return 0;
    return Math.round((t2 - t1) / 86400000);
  }

  function fnv1a(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function normalizeText(s) {
    return String(s || "").toLowerCase()
      .replace(/[\s\u3000、。,.!！?？「」『』（）()・\-_]/g, "");
  }

  function textBigramSimilarity(a, b) {
    var na = normalizeText(a);
    var nb = normalizeText(b);
    if (!na || !nb) return 0;
    if (na === nb) return 1;
    if (na.length < 4 || nb.length < 4) return na === nb ? 1 : 0;
    var setA = {};
    var cntA = 0;
    for (var i = 0; i < na.length - 1; i++) {
      var bg = na.slice(i, i + 2);
      if (!setA[bg]) { setA[bg] = true; cntA++; }
    }
    var setB = {};
    var cntB = 0;
    var inter = 0;
    for (var j = 0; j < nb.length - 1; j++) {
      var bg2 = nb.slice(j, j + 2);
      if (!setB[bg2]) {
        setB[bg2] = true;
        cntB++;
        if (setA[bg2]) inter++;
      }
    }
    var union = cntA + cntB - inter;
    return union > 0 ? inter / union : 0;
  }

  function getTierFromGrade(gradeNum) {
    var g = Number(gradeNum || 7);
    if (g <= 2) return "low";
    if (g <= 4) return "mid";
    if (g <= 6) return "high";
    return "jh";
  }

  /* --- 8. Persistence (100% LocalStorage, Offline-Safe) --- */
  function defaultState() {
    return {
      ver: 1,
      weeklyBoard: {
        target: "",
        focusDomains: ["d1", "d3"],
        strategies: ["retry_next", "write_why"],
        weekendLearned: "",
        weekendQuestion: "",
        weekendNextPlan: "",
        teacherNiceDomains: [],
        teacherComment: "",
        updatedAt: ""
      },
      logs: [],
      recentIds: { opening: [], why: [], cheer: [], combo: [] },
      nonCog: {
        autonomy: 50, strategyFlex: 50, gritComeback: 50, resilience: 50,
        curiosity: 50, metaCalib: 50, externalization: 50, classBridge: 50
      },
      lastReport: null
    };
  }

  function loadState() {
    try {
      if (typeof localStorage === "undefined") return defaultState();
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return defaultState();
      var def = defaultState();
      p.weeklyBoard = Object.assign(def.weeklyBoard, p.weeklyBoard || {});
      p.logs = Array.isArray(p.logs) ? p.logs : [];
      p.recentIds = Object.assign(def.recentIds, p.recentIds || {});
      p.nonCog = Object.assign(def.nonCog, p.nonCog || {});
      return p;
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(st) {
    try {
      if (typeof localStorage === "undefined") return;
      if (st.logs && st.logs.length > MAX_LOGS) st.logs = st.logs.slice(-MAX_LOGS);
      ["opening", "why", "cheer", "combo"].forEach(function (k) {
        if (st.recentIds[k] && st.recentIds[k].length > MAX_RECENT_IDS) {
          st.recentIds[k] = st.recentIds[k].slice(-MAX_RECENT_IDS);
        }
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function clearState() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  /* --- 9. Layer 1: Multi-Layer Text & Log Analysis + Historical Copy-Paste Guard --- */
  var RE_EMOTION_ONLY = /^(がんばった|頑張った|むずかしかった|難しかった|たのしかった|楽しかった|よかった|良かった|つかれた|疲れた|できた|おわった|終わった|ふつう|普通)[。！!ー〜\s]*$/;
  var RE_CAUSE = /(符号|ミス|間違え|まちがえ|原因|つまず|忘れ|勘違い|見落とし|語順|単位|計算|変換|読み違|抜け|手順|書き方|スペル|送り仮名)/;
  var RE_REASON = /(なぜなら|だから|理由|根拠|わけは|比べて|くらべて|共通|違い|ちがい|規則|ルール|きまり|関係|つまり|まとめると|たとえば|例えば|別解|検算|条件|モデル|背景|立場|効率|公正|トレードオフ|安全)/;
  var RE_NEXT_ACTION = /(次は|つぎは|明日|あした|翌日|もう一度|もう一回|解き直|図に|表に|音読|タイマー|分|確認|見直|聞いてみ|質問|テストまで|週末)/;
  var RE_QUESTION = /(なぜ|どうして|疑問|ぎもん|モヤモヤ|わからな|分からな|聞きたい|ききたい|あいまい|不思議|ふしぎ|\?|？)/;
  var RE_CLASS_LINK = /(授業|じゅぎょう|小テスト|テスト|先生|せんせい|友達|ともだち|発表|話し合|ノート|プリント|生活|ニュース|身近|実験|実習)/;
  var RE_CHALLENGE_CHOICE = /(苦手|にがて|弱点|応用|証明|挑戦|チャレンジ|ミス直し|復習|予習|克服|気になった|知りたい)/;
  var RE_ADJUST = /(変えた|かえた|見直し|修正|切り替え|やり直し|分解|戻って|ゆっくり|工夫|くふう|別の|タイマー|色分け|録音|比較)/;
  var RE_AI_RULE_GOOD = /(ヒント|自分の言葉|じぶんの言葉|書き直し|確かめ|たしかめ|相棒|比べて)/;

  function analyzeExternalization(text, questionText, reasonChoiceText) {
    var combined = [text || "", questionText || "", reasonChoiceText || ""].join(" ").trim();
    var normLen = normalizeText(combined).length;
    var emotionOnly = normLen > 0 && RE_EMOTION_ONLY.test(combined.trim());
    var hasCause = RE_CAUSE.test(combined);
    var hasReason = RE_REASON.test(combined);
    var hasNext = RE_NEXT_ACTION.test(combined);
    var hasQuestion = RE_QUESTION.test(combined) || normalizeText(questionText || "").length >= 4;
    var hasClassLink = RE_CLASS_LINK.test(combined);
    var hasChallengeChoice = RE_CHALLENGE_CHOICE.test(combined);
    var hasAdjust = RE_ADJUST.test(combined);
    var hasAiGood = RE_AI_RULE_GOOD.test(combined);

    var depth = 0; // 0: empty, 1: emotion only, 2: cause/point, 3: reason/structure, 4: structure + next action
    if (normLen === 0) depth = 0;
    else if (emotionOnly || normLen < 6) depth = 1;
    else if (hasReason && (hasCause || hasNext || normLen >= 28)) depth = 4;
    else if (hasReason || (hasCause && normLen >= 16)) depth = 3;
    else if (hasCause || hasNext || normLen >= 10) depth = 2;
    else depth = 1;

    return {
      combined: combined,
      normLen: normLen,
      emotionOnly: emotionOnly,
      hasCause: hasCause,
      hasReason: hasReason,
      hasNext: hasNext,
      hasQuestion: hasQuestion,
      hasClassLink: hasClassLink,
      hasChallengeChoice: hasChallengeChoice,
      hasAdjust: hasAdjust,
      hasAiGood: hasAiGood,
      depth: depth
    };
  }

  function detectHistoricalCopyPaste(currentText, pastLogs) {
    var curNorm = normalizeText(currentText);
    if (curNorm.length < 6 || !Array.isArray(pastLogs) || pastLogs.length === 0) {
      return { flagged: false, maxSim: 0, matchCount: 0, matchedDate: "" };
    }
    var maxSim = 0;
    var matchCount = 0;
    var matchedDate = "";
    for (var i = 0; i < pastLogs.length; i++) {
      var pastText = pastLogs[i] && pastLogs[i].memoText ? pastLogs[i].memoText : "";
      if (!pastText) continue;
      var sim = textBigramSimilarity(currentText, pastText);
      if (sim > maxSim) {
        maxSim = sim;
        matchedDate = pastLogs[i].date || "";
      }
      if (sim >= 0.82) matchCount++;
    }
    return {
      flagged: maxSim >= 0.85 || matchCount >= 2,
      maxSim: Math.round(maxSim * 100) / 100,
      matchCount: matchCount,
      matchedDate: matchedDate
    };
  }

  /* --- 10. 5 Domains x 15 Micro-Steps Scoring --- */
  function scoreToMicroIndex(score0to100) {
    if (score0to100 < 28) return 0; // Lv 1.0
    if (score0to100 < 48) return 1; // Lv 1.5
    if (score0to100 < 68) return 2; // Lv 2.0
    if (score0to100 < 84) return 3; // Lv 2.5
    return 4;                       // Lv 3.0
  }

  function microIndexToVisibleLv(idx) {
    if (idx <= 1) return 1; // Lv.1 スタート
    if (idx <= 3) return 2; // Lv.2 スタンダード
    return 3;               // Lv.3 チャレンジ
  }

  function compute5DomainScores(entry, ext, copyGuard, photoFair, baseRes) {
    var strategies = Array.isArray(entry.strategies) ? entry.strategies : [];
    var mins = Number(entry.minutes || 15);
    var acc = typeof entry.accuracy === "number" ? entry.accuracy : null;

    // d1: Task selection & autonomous choice
    var s1 = 22;
    if (normalizeText(entry.choiceReason || "").length >= 5) s1 += 24;
    if (ext.hasChallengeChoice) s1 += 24;
    if (entry.isWeakArea) s1 += 20;
    if (ext.hasQuestion) s1 += 10;
    if (photoFair) s1 += 8;
    s1 = clamp(s1, 10, 100);

    // d2: Learning strategy & self-regulation
    var s2 = 20;
    if (mins >= 10) s2 += 14;
    if (strategies.length >= 1) s2 += 20;
    if (strategies.length >= 2) s2 += 12;
    if (entry.retriedMistake || strategies.indexOf("retry_next") >= 0) s2 += 18;
    if (ext.hasAdjust) s2 += 18;
    if (photoFair) s2 += 10;
    s2 = clamp(s2, 10, 100);

    // d3: Deep understanding & externalization
    var s3 = 18 + ext.depth * 18;
    if (ext.hasCause) s3 += 10;
    if (ext.hasReason) s3 += 14;
    if (ext.hasAiGood) s3 += 8;
    if (photoFair) s3 += 14; // Preserve paper notebook structural fairness
    if (baseRes && baseRes.scores && baseRes.scores.s2 >= 20) s3 += 10;
    if (copyGuard.flagged) s3 = Math.min(s3, 38);
    s3 = clamp(s3, 10, 100);

    // d4: Class / peer / daily-life bridge
    var s4 = 20;
    if (ext.hasClassLink) s4 += 26;
    if (ext.hasQuestion) s4 += 26;
    if (normalizeText(entry.questionText || "").length >= 6) s4 += 18;
    if (entry.fromClassMistake) s4 += 16;
    s4 = clamp(s4, 10, 100);

    // d5: Reflection & metacognition
    var s5 = 18;
    if (ext.depth >= 2) s5 += 20;
    if (ext.hasCause && ext.hasNext) s5 += 28;
    else if (ext.hasNext) s5 += 18;
    if (entry.selfLv >= 1 && entry.selfLv <= 3) s5 += 12;
    if (ext.normLen >= 25 && !ext.emotionOnly) s5 += 14;
    if (copyGuard.flagged) s5 = Math.min(s5, 34);
    s5 = clamp(s5, 10, 100);

    var rawMap = { d1: s1, d2: s2, d3: s3, d4: s4, d5: s5 };
    var results = [];
    for (var i = 0; i < DOMAINS.length; i++) {
      var d = DOMAINS[i];
      var sc = rawMap[d.id];
      var mIdx = scoreToMicroIndex(sc);
      var visLv = microIndexToVisibleLv(mIdx);
      var nextIdx = Math.min(4, mIdx + 1);
      results.push({
        id: d.id,
        no: d.no,
        name: d.name,
        shortName: d.shortName,
        score: sc,
        microIndex: mIdx,
        microLv: d.microSteps[mIdx].lv,
        microLabel: d.microSteps[mIdx].label,
        visibleLv: visLv,
        visibleLabel: visLv === 1 ? "Lv.1 スタート" : (visLv === 2 ? "Lv.2 スタンダード" : "Lv.3 チャレンジ"),
        zpdNextMicro: d.microSteps[nextIdx]
      });
    }
    return results;
  }

  /* --- 11. Layer 2: 8-Axis Non-Cognitive Profiling + Metacognitive Calibration --- */
  function updateNonCognitiveProfile(prevProfile, entry, domains, ext, pastLogs, copyGuard) {
    var dMap = {};
    domains.forEach(function (d) { dMap[d.id] = d; });

    var today = todayKey(entry.date);
    var prevLog = pastLogs.length > 0 ? pastLogs[pastLogs.length - 1] : null;
    var gapDays = prevLog ? daysBetween(prevLog.date, today) : 0;
    var isComeback = prevLog !== null && gapDays >= 3;
    var isConsecutive = prevLog !== null && gapDays >= 1 && gapDays <= 2;

    // Strategy variety across recent 5 logs
    var recentStrats = {};
    var recentSlice = pastLogs.slice(-4);
    recentSlice.forEach(function (l) {
      (l.strategies || []).forEach(function (st) { recentStrats[st] = true; });
    });
    (entry.strategies || []).forEach(function (st) { recentStrats[st] = true; });
    var stratVariety = Object.keys(recentStrats).length;

    // Metacognitive calibration (compare selfLv 1..3 vs actual average visibleLv)
    var avgVisLv = (domains[0].visibleLv + domains[1].visibleLv + domains[2].visibleLv + domains[3].visibleLv + domains[4].visibleLv) / 5;
    var selfLv = Number(entry.selfLv || 0);
    var calibStatus = "balanced"; // "under" | "over" | "balanced"
    var calibScore = 70;
    if (selfLv >= 1 && selfLv <= 3) {
      var diff = selfLv - avgVisLv;
      if (diff <= -0.65) { calibStatus = "under"; calibScore = 58; }
      else if (diff >= 0.75) { calibStatus = "over"; calibScore = 52; }
      else { calibStatus = "balanced"; calibScore = 84; }
    }

    var targets = {
      autonomy: dMap.d1.score,
      strategyFlex: clamp(dMap.d2.score * 0.7 + stratVariety * 10, 15, 100),
      gritComeback: clamp(50 + (isConsecutive ? 25 : 0) + (isComeback ? 32 : 0) + Math.min(20, pastLogs.length * 2), 20, 100),
      resilience: clamp(42 + (entry.retriedMistake ? 34 : 0) + (ext.hasCause ? 14 : 0) + (ext.hasAdjust ? 12 : 0), 15, 100),
      curiosity: clamp(32 + (ext.hasQuestion ? 36 : 0) + (ext.hasReason ? 18 : 0) + (entry.isWeakArea ? 10 : 0), 15, 100),
      metaCalib: copyGuard.flagged ? 38 : calibScore,
      externalization: dMap.d3.score,
      classBridge: dMap.d4.score
    };

    var next = {};
    var alpha = pastLogs.length === 0 ? 0.6 : 0.35;
    Object.keys(targets).forEach(function (k) {
      var prevV = typeof prevProfile[k] === "number" ? prevProfile[k] : 50;
      next[k] = Math.round(prevV * (1 - alpha) + targets[k] * alpha);
    });

    // Identify top strength & gentle growth edge
    var axisNames = {
      autonomy: { teacher: "自律・自己決定力", student: "自分で選んで決める力" },
      strategyFlex: { teacher: "方略の柔軟性・自己調整力", student: "やり方を工夫して変える力" },
      gritComeback: { teacher: "粘り強さ・再開力", student: "コツコツ続ける・戻ってくる力" },
      resilience: { teacher: "レジリエンス（失敗からの回復力）", student: "まちがいから立て直す力" },
      curiosity: { teacher: "知的好奇心・探究志向", student: "「なぜ？」を見つける力" },
      metaCalib: { teacher: "メタ認知キャリブレーション", student: "自分の力を正しく見る目" },
      externalization: { teacher: "外化・構造化力", student: "自分の言葉でまとめる力" },
      classBridge: { teacher: "授業・他者往還志向", student: "授業や仲間につなげる力" }
    };

    var sorted = Object.keys(next).sort(function (a, b) { return next[b] - next[a]; });
    return {
      axes: next,
      axisNames: axisNames,
      topStrengthKey: sorted[0],
      growthEdgeKey: sorted[sorted.length - 1],
      calibStatus: calibStatus,
      isComeback: isComeback,
      gapDays: gapDays
    };
  }

  /* --- 12. Layer 3: 6 Homogeneity / Rut Patterns + Yutori Gate (Non-Pushy Offer) --- */
  var YUTORI_OFFERS = {
    high_score_loop: {
      futureKeys: ["f1b", "f3b"],
      jh: [
        "ここ最近、基礎をすごく安定して解けているね！この調子なら、ゆとりがある日に1問だけ「ちょっと手ごわい問題」や「苦手単元」を混ぜてみよう。自分でハードルを選ぶことで、「自分でやるべきことを見つける力」と「つまずいても立て直す力」がぐっと伸びるよ。",
        "安定した高正答が続いているよ！ゆとりがあれば、次は1問だけ「少し背伸びする応用問題」に挑んでみよう。自分で新しい課題に踏み出す経験が、答えのない社会で「自分でやるべきことを見つける力」になるよ。"
      ],
      el: [
        "さいきん ばっちり とけているね！ゆとりがある日に 1もんだけ「ちょっと むずかしい もんだい」を まぜてみよう。じぶんで ちょうせんを えらぶと、「じぶんで 見つける力」と「立ちなおる力」が ぐんと のびるよ。"
      ]
    },
    same_strategy: {
      futureKeys: ["f2a", "f3b"],
      jh: [
        "いつものやり方がすっかり定着してペースが安定しているね。もしゆとりがあれば、次は1回だけ「図や矢印でまとめる」か「声に出して説明してみる」を試してみよう。やり方を切り替えられるようになると、「状況に合わせて工夫する力」が身についてテスト本番でも強くなれるよ。",
        "自分の定番スタイルが安定しているね！ゆとりがあれば、次は別のワザ（図解や音読など）を1つだけ試してみよう。道具ややり方を使い分ける経験が、「柔軟に軌道修正して進み続ける力」を伸ばしてくれるよ。"
      ],
      el: [
        "いつもの やり方が じょうずに できているね。ゆとりがあれば つぎは 1かいだけ「ずや やじるしで まとめる」か「こえに だして よむ」を ためしてみよう。やり方を くふうすると、こまったときも すすめる力が つくよ。"
      ]
    },
    red_pen_only: {
      futureKeys: ["f1a", "f2b"],
      jh: [
        "毎回きちんと答え合わせまでやり切れていてえらいね！ゆとりがあれば、次は間違えた1問だけ横に「なぜ間違えたか」を10文字で書いてみよう。答えをそのまま写さず理由を確かめることで、ネットやAIの情報にだまされない「本当のことを見抜く力」が鍛えられるよ。",
        "最後まで解き切る習慣がついているね。ゆとりがあれば、次は1問だけ赤ペンの横に「気をつけるポイント」を自分の言葉で残してみよう。丸写しで終わらせず確かめる姿勢が、「本当のことを見抜く力」と「ルールを守って正しく使いこなす力」を育てるよ。"
      ],
      el: [
        "さいごまで まるつけ できて えらいね！ゆとりがあれば つぎは まちがえた 1もんだけ「なぜ まちがえたか」を みじかく かいてみよう。わけを たしかめると「ほんとうを 見ぬく力」が そだつよ。"
      ]
    },
    no_rechallenge: {
      futureKeys: ["f3b", "f1a"],
      jh: [
        "新しい問題にどんどん挑めていていいね。ゆとりがあれば、明日の最初の3分だけ「今日間違えた1問を何も見ずに解き直す」に挑戦してみよう。失敗をそのままにせずやり直す経験が、「予想外のことが起きても立て直して進み続ける心の強さ」になるよ。",
        "毎日の演習ペースが安定しているね！ゆとりがあれば、次は前に間違えた1問だけリベンジしてみよう。つまずきを自分の力で乗り越える体験が、「立て直して進み続ける力」をぐっと強くしてくれるよ。"
      ],
      el: [
        "あたらしい もんだいに どんどん ちょうせん できているね！ゆとりがあれば あしたの はじめの 3ぷんだけ「きょう まちがえた 1もんを もういちど とく」に ちょうせんしよう。あきらめずに 立ちなおる力が つよくなるよ。"
      ]
    },
    single_subject: {
      futureKeys: ["f1a", "f1b"],
      jh: [
        "この教科への集中力が素晴らしいね！ゆとりがある日は、最後に5分だけ別の教科の「1問チャレンジ」をはさんでみよう。ちがう教科の考え方を組み合わせると、物事をいろんな角度から見る「本当のことを見抜く力」が広がっていくよ。",
        "1つの教科をじっくりやり抜けていて頼もしいよ。ゆとりがあれば、次は別教科も1問だけ混ぜてみよう。ちがう見方を行き来することで、「自分で課題を見つける力」がさらに広がるよ。"
      ],
      el: [
        "この きょうかに しゅうちゅう できていて すごいね！ゆとりがある日は さいごの 5ふんだけ べつの きょうかを 1もん やってみよう。いろんな 見かたが ふえて「見ぬく力」が ひろがるよ。"
      ]
    },
    no_class_bridge: {
      futureKeys: ["f3a", "f1b"],
      jh: [
        "家でコツコツ進められているのがすごく安定しているね。ゆとりがあれば、次は「ここちょっと気になった」「友達はどう解くんだろう？」をひとことだけメモしてみよう。そのメモを授業に持っていくと、人と話し合って考えを広げる「ちがう考えの人と対話する力」が育つよ。",
        "自宅でのペースがしっかり作れているね！ゆとりがあれば、次の授業で先生や友達に聞いてみたい疑問を1行だけ残してみよう。家庭の気づきを教室へ持ち込むことで、「ちがう考えの人と話し合って新しい発見を生む力」が身についていくよ。"
      ],
      el: [
        "いえで コツコツ できていて すばらしいね。ゆとりがあれば つぎは「ここ きになった」「ともだちは どうやるのかな？」を ひとこと メモしてみよう。じゅぎょうで みんなと はなしあう力が そだつよ。"
      ]
    }
  };

  function evaluateYutoriOffer(entry, ext, pastLogs, nonCogInfo, tier, recentIds, seedNum) {
    // 1. Yutori Safety Gate (Suppress when student needs rest/empathy first)
    var mins = Number(entry.minutes || 15);
    var suppressReason = "";
    if (entry.examSoon) suppressReason = "exam_soon";
    else if (mins < 8 || entry.tired) suppressReason = "short_or_tired";
    else if (nonCogInfo.isComeback) suppressReason = "comeback_first";
    else if (typeof entry.accuracy === "number" && entry.accuracy < 45) suppressReason = "low_accuracy_empathy_first";
    else if (pastLogs.length < 2) suppressReason = "insufficient_history";

    if (suppressReason) {
      return { triggered: false, suppressedReason: suppressReason, pattern: "", message: "", futureKeys: [] };
    }

    var windowLogs = pastLogs.slice(-4).concat([{
      subject: normalizeSubject10(entry.subject),
      accuracy: entry.accuracy,
      strategies: entry.strategies || [],
      extDepth: ext.depth,
      retriedMistake: !!entry.retriedMistake,
      hasQuestion: ext.hasQuestion
    }]);

    var last3 = windowLogs.slice(-3);
    var detected = "";

    // Check 6 homogeneity / rut patterns in priority order
    var allHighAcc = last3.length >= 3 && last3.every(function (l) { return typeof l.accuracy === "number" && l.accuracy >= 90; });
    var allLowExt = last3.length >= 3 && last3.every(function (l) { return (l.extDepth || 0) <= 1; });
    var firstStratSig = (last3[0] && last3[0].strategies && last3[0].strategies.length) ? last3[0].strategies.slice().sort().join(",") : "";
    var allSameStrat = firstStratSig !== "" && last3.length >= 3 && last3.every(function (l) {
      return (l.strategies || []).slice().sort().join(",") === firstStratSig;
    });
    var hadMistakeNoRetry = windowLogs.length >= 3 &&
      windowLogs.some(function (l) { return typeof l.accuracy === "number" && l.accuracy < 85; }) &&
      windowLogs.every(function (l) { return !l.retriedMistake && (l.strategies || []).indexOf("retry_next") < 0; });
    var allSameSubj = windowLogs.length >= 5 && windowLogs.every(function (l) { return l.subject === windowLogs[0].subject; });
    var noBridge = windowLogs.length >= 4 && windowLogs.every(function (l) { return !l.hasQuestion; });

    if (allLowExt) detected = "red_pen_only";
    else if (allHighAcc) detected = "high_score_loop";
    else if (hadMistakeNoRetry) detected = "no_rechallenge";
    else if (allSameStrat) detected = "same_strategy";
    else if (allSameSubj) detected = "single_subject";
    else if (noBridge) detected = "no_class_bridge";

    if (!detected) {
      return { triggered: false, suppressedReason: "balanced_no_rut", pattern: "", message: "", futureKeys: [] };
    }

    var spec = YUTORI_OFFERS[detected];
    var pool = (tier === "jh") ? spec.jh : spec.el;
    var msg = pool[seedNum % pool.length];
    return {
      triggered: true,
      suppressedReason: "",
      pattern: detected,
      message: sanitizeForStudent(msg, tier),
      futureKeys: spec.futureKeys
    };
  }

  /* --- 13. Layer 5: 7-Slot Dynamic Narrative Synthesizer (90-Run Anti-Repeat for 3-Year Freshness) --- */
  function pickNonRepeating(arr, recentList, seed, tagPrefix) {
    if (!arr || arr.length === 0) return { id: "", text: "" };
    var candidates = [];
    for (var i = 0; i < arr.length; i++) {
      var id = tagPrefix + "_" + i;
      var recIdx = recentList.lastIndexOf(id);
      var penalty = recIdx >= 0 ? (recentList.length - recIdx) : 999;
      candidates.push({ idx: i, id: id, text: arr[i], freshness: penalty });
    }
    // Prefer candidates not used recently, tie-break with seed
    candidates.sort(function (a, b) {
      if (a.freshness !== b.freshness) return b.freshness - a.freshness;
      return ((a.idx + seed) % arr.length) - ((b.idx + seed) % arr.length);
    });
    var chosen = candidates[0];
    return { id: chosen.id, text: chosen.text };
  }

  function selectWhyNowKey(entry, domains, ext, nonCogInfo, recentWhy, seed) {
    var scored = [];
    var dMap = {};
    domains.forEach(function (d) { dMap[d.id] = d.score; });

    scored.push({ key: "f1a", weight: dMap.d3 + (ext.hasReason ? 25 : 0) });
    scored.push({ key: "f1b", weight: dMap.d1 + (entry.isWeakArea ? 20 : 0) });
    scored.push({ key: "f2a", weight: dMap.d2 + (ext.hasAiGood || (entry.strategies || []).indexOf("ict") >= 0 ? 25 : 0) });
    scored.push({ key: "f2b", weight: 55 + (ext.depth >= 2 ? 22 : 0) });
    scored.push({ key: "f3a", weight: dMap.d4 + (ext.hasQuestion ? 25 : 0) });
    scored.push({ key: "f3b", weight: nonCogInfo.axes.resilience + (entry.retriedMistake || nonCogInfo.isComeback ? 30 : 0) });

    // Reduce weight if used very recently (last 3 entries) to keep daily freshness
    var last3Why = recentWhy.slice(-3);
    scored.forEach(function (item) {
      if (last3Why.indexOf(item.key) >= 0) item.weight -= 35;
      item.weight += (fnv1a(item.key + "|" + seed) % 11);
    });
    scored.sort(function (a, b) { return b.weight - a.weight; });
    return scored[0].key;
  }

  function synthesize7SlotFeedback(entry, subject10, tier, domains, ext, copyGuard, nonCogInfo, yutori, photoFair, pastLogs, recentIds) {
    var today = todayKey(entry.date);
    var seed = fnv1a(today + "|" + subject10 + "|" + pastLogs.length + "|" + (entry.memoText || "").slice(0, 20) + "|" + (recentIds.combo || []).length);
    var subjSpec = SUBJECT_RUBRICS_10[subject10] || SUBJECT_RUBRICS_10["数学"];
    var mins = Number(entry.minutes || 15);
    var prevLog = pastLogs.length > 0 ? pastLogs[pastLogs.length - 1] : null;
    var stratLabels = (entry.strategies || []).map(function (id) {
      var found = STRATEGY_OPTIONS.filter(function (o) { return o.id === id; })[0];
      return found ? found.short : id;
    });

    // Slot 1: Personal Intra-Individual Fact Approval (Hook)
    var openingPool = [];
    if (nonCogInfo.isComeback) {
      openingPool.push(nonCogInfo.gapDays + "日ぶりに家庭学習へ戻ってきたね！途切れたあとに再開できるのは、とても強い力だよ。");
      openingPool.push("少し間が空いたあとでも、今日しっかり机に向かえたね。また一歩踏み出せた自分をまず褒めよう！");
    }
    if (photoFair) {
      openingPool.push("紙のノートに手書きで取り組んで記録まで残せたね！自分の手で書いた過程はしっかり頭に残るよ。");
      openingPool.push("ノートに書いた工夫をしっかり見取ったよ。" + subject10 + "の" + mins + "分間、丁寧にやり切れたね！");
    }
    if (prevLog && prevLog.subject === subject10 && typeof prevLog.totalScore === "number") {
      var curAvg = Math.round((domains[0].score + domains[1].score + domains[2].score + domains[3].score + domains[4].score) / 5);
      if (curAvg > prevLog.totalScore) {
        openingPool.push("前回の" + subject10 + "より、学び方の深さが一段レベルアップしているよ！（+" + (curAvg - prevLog.totalScore) + "pt成長）");
      }
    }
    if (stratLabels.length > 0) {
      openingPool.push("今日は" + subject10 + "で「" + stratLabels[0] + "」を試して" + mins + "分間やり切れたね！");
      openingPool.push(subject10 + "の学びで「" + stratLabels.slice(0, 2).join("・") + "」を自分で選んで実行できたのが素晴らしいよ。");
    }
    openingPool.push(today + "の" + subject10 + "チャレンジ（" + mins + "分）完了！コツコツ積み上げるリズムができているよ。");
    openingPool.push("今日の" + subject10 + "、自分のペースでしっかり取り組めたね（通算" + (pastLogs.length + 1) + "回目の記録）。");
    openingPool.push("忙しい中でも" + subject10 + "に" + mins + "分向き合えたね。短い時間でも狙いをもってやると力になるよ。");
    openingPool.push(subject10 + "の振り返りを残せたね。自分の学びを言葉にして確かめる時間が一番の近道だよ。");

    var pickedOpen = pickNonRepeating(openingPool, recentIds.opening || [], seed, "op");
    var slot1 = sanitizeForStudent(pickedOpen.text, tier);

    // Slot 2: Specialist Insight Translated to Student Words (Including Copy Guard & Calibration)
    var slot2Raw = "";
    if (copyGuard.flagged) {
      slot2Raw = tier === "low"
        ? "まえと にた ことばが つづいているよ。きょうの べんきょうだけの「きづき」を ひとこと たしてみよう！"
        : "これまでと似たまとめが続いているみたいだね。毎回同じ言葉だと記憶に残りにくいから、今日解いた問題だけの「気づき」を10文字だけ足してみると一気に自分の力になるよ。";
    } else if (nonCogInfo.calibStatus === "under") {
      slot2Raw = "自己評価は控えめだったけれど、実際の取り組みはしっかりできているよ！自分の工夫にもっと自信をもって大丈夫。";
    } else if (nonCogInfo.calibStatus === "over") {
      slot2Raw = "前向きに手応えを感じられていていいね！もう一段確実にするために、「本当に説明できるかな？」と1問だけ点検してみると最強だよ。";
    } else {
      var strName = nonCogInfo.axisNames[nonCogInfo.topStrengthKey].student;
      var insightPool = [
        "これまでの記録から見ると、君は「" + strName + "」がぐんぐん伸びているタイプだよ。",
        "今回の取り組みでは、特に「" + strName + "」のよさがはっきり表れていたよ。",
        "今の君の強みは「" + strName + "」。この強みを土台にすると次の単元もぐっと楽になるよ。"
      ];
      slot2Raw = insightPool[(seed + 3) % insightPool.length];
    }
    var slot2 = sanitizeForStudent(slot2Raw, tier);

    // Slot 3: Why Now (6 Future Competencies in Student Words)
    var whyKey = selectWhyNowKey(entry, domains, ext, nonCogInfo, recentIds.why || [], seed);
    var fc = FUTURE_COMPETENCIES[whyKey] || FUTURE_COMPETENCIES.f1a;
    var whyPool = fc.whyLines[tier] || fc.whyLines.jh;
    var pickedWhy = pickNonRepeating(whyPool, recentIds.why || [], seed + 7, whyKey);
    var slot3 = sanitizeForStudent(pickedWhy.text, tier);

    // Slot 4: ZPD Micro Next Step (+1 sub-step on the lowest / focus domain)
    var sortedDomains = domains.slice().sort(function (a, b) { return a.score - b.score; });
    var targetDomain = sortedDomains[0];
    var zpdSpec = targetDomain.zpdNextMicro;
    var zpdRaw = tier === "low" ? zpdSpec.lo : (tier === "jh" ? zpdSpec.jh : zpdSpec.hi);
    var slot4 = sanitizeForStudent("【次の小さな一歩（" + targetDomain.shortName + " " + zpdSpec.label + "）】" + zpdRaw, tier);

    // Slot 5: 10-Subject Viewpoint Mini-Lens
    var lensRaw = (tier === "jh") ? subjSpec.lensJh : subjSpec.lensEl;
    var slot5 = sanitizeForStudent("【" + subject10 + "の見方・考え方】" + lensRaw, tier);

    // Slot 6: Non-Cognitive Cheer
    var cheerPool = [
      "焦らなくて大丈夫。今日の小さな一歩が、1週間後の自分をきっと助けてくれるよ！",
      "「昨日の自分より1ミリ前進」が最強の作戦。次の学習も応援しているよ！",
      "自分のやり方を試して見直せる人は必ず伸びるよ。また次の作戦も楽しみにしているね！",
      "わからないことに気づけた瞬間が、一番頭が伸びているサイン。胸を張って次の授業へ行こう！",
      "完璧より継続、量より工夫。今日の学びを次の授業で生かしてみよう！",
      "自分のペースで積み上げる力が本物になってきているよ。次も無理なく続けよう！",
      "今日の工夫はちゃんと自分の武器になっているよ。明日の3分復習でさらに定着させよう！",
      "一歩ずつ作戦をアップデートできているね。学びを自分で操る楽しさを広げていこう！"
    ];
    var pickedCheer = pickNonRepeating(cheerPool, recentIds.cheer || [], seed + 13, "ch");
    var slot6 = sanitizeForStudent(pickedCheer.text, tier);

    // Slot 7: Conditional Yutori Offer
    var slot7 = yutori.triggered ? yutori.message : "";

    var fullStudentText = [slot1, slot2, slot3, slot4, slot5, slot6].join("\n") + (slot7 ? ("\n【ゆとり挑戦オファー】" + slot7) : "");

    return {
      whyKey: whyKey,
      whyFutureName: fc.studentName[tier] || fc.studentName.jh,
      whyTeacherLabel: fc.teacherLabel,
      slots: {
        s1_approval: slot1,
        s2_insight: slot2,
        s3_whyNow: slot3,
        s4_zpdNext: slot4,
        s5_subjectLens: slot5,
        s6_cheer: slot6,
        s7_yutoriOffer: slot7
      },
      fullStudentText: fullStudentText,
      usedIds: {
        opening: pickedOpen.id,
        why: whyKey,
        cheer: pickedCheer.id,
        combo: pickedOpen.id + "|" + whyKey + "|" + pickedCheer.id + "|" + targetDomain.id + "_" + zpdSpec.lv
      }
    };
  }

  /* --- 14. Core Local Evaluation Entrypoint --- */
  function evaluateHomeStudyLocal(input, baseRes) {
    var st = loadState();
    var inp = input && typeof input === "object" ? input : {};
    var gradeNum = Number(inp.gradeNum || (baseRes && baseRes.gradeNum) || 7);
    var tier = getTierFromGrade(gradeNum);
    var subject10 = normalizeSubject10(inp.subject || (baseRes && baseRes.subject) || "数学");
    var dateStr = todayKey(inp.date);
    var memoText = String(inp.memoText || inp.content || inp.reflection || (baseRes && baseRes.contentCombined) || "").trim();
    var questionText = String(inp.questionText || inp.moyamoya || "").trim();
    var choiceReason = String(inp.choiceReason || "").trim();
    var photoFair = !!(inp.photoFairnessAdjusted || (baseRes && baseRes.photoFairnessAdjusted) || (inp.strategies && inp.strategies.indexOf("paper_photo") >= 0));

    var entry = {
      date: dateStr,
      gradeNum: gradeNum,
      subject: subject10,
      minutes: clamp(Number(inp.minutes || 15), 1, 240),
      accuracy: typeof inp.accuracy === "number" ? clamp(inp.accuracy, 0, 100) : null,
      selfLv: Number(inp.selfLv || 0),
      strategies: Array.isArray(inp.strategies) ? inp.strategies.slice(0, 7) : [],
      choiceReason: choiceReason,
      memoText: memoText,
      questionText: questionText,
      isWeakArea: !!inp.isWeakArea,
      retriedMistake: !!inp.retriedMistake,
      fromClassMistake: !!inp.fromClassMistake,
      examSoon: !!inp.examSoon,
      tired: !!inp.tired,
      photoFairnessAdjusted: photoFair
    };

    var ext = analyzeExternalization(memoText, questionText, choiceReason);
    var copyGuard = detectHistoricalCopyPaste(memoText, st.logs);
    var domains = compute5DomainScores(entry, ext, copyGuard, photoFair, baseRes);
    var totalScore = Math.round((domains[0].score + domains[1].score + domains[2].score + domains[3].score + domains[4].score) / 5);
    var nonCogInfo = updateNonCognitiveProfile(st.nonCog, entry, domains, ext, st.logs, copyGuard);
    var seedNum = fnv1a(dateStr + "|" + subject10 + "|" + st.logs.length + "|" + memoText.slice(0, 16));
    var yutori = evaluateYutoriOffer(entry, ext, st.logs, nonCogInfo, tier, st.recentIds, seedNum);
    var narrative = synthesize7SlotFeedback(entry, subject10, tier, domains, ext, copyGuard, nonCogInfo, yutori, photoFair, st.logs, st.recentIds);

    // Teacher professional assessment summary (uses educational research terminology)
    var teacherSummary = "【5領域・個人内形成的見取り】" + subject10 + "／平均" + totalScore + "pt（" +
      domains.map(function (d) { return d.no + d.shortName + ":" + d.microLabel; }).join("・") + "）。" +
      "非認知強み=" + nonCogInfo.axisNames[nonCogInfo.topStrengthKey].teacher +
      "／伸びしろ=" + nonCogInfo.axisNames[nonCogInfo.growthEdgeKey].teacher +
      "／メタ認知=" + (nonCogInfo.calibStatus === "under" ? "過小評価傾向（根拠承認推奨）" : nonCogInfo.calibStatus === "over" ? "過大評価傾向（点検視点推奨）" : "適正") +
      "／育成資質=" + narrative.whyTeacherLabel +
      (photoFair ? "／紙ノート添付公平補正ON" : "") +
      (copyGuard.flagged ? "／過去ログ酷似定型文検知（sim=" + copyGuard.maxSim + "）" : "") +
      (yutori.triggered ? "／マンネリ検知(" + yutori.pattern + ")→ゆとり挑戦オファー発動" : "");

    var report = {
      version: "p52_v1",
      offlineLocalOnly: true,
      date: dateStr,
      gradeNum: gradeNum,
      tier: tier,
      subject: subject10,
      photoFairnessAdjusted: photoFair,
      aiRuleReminder: "解答や生成AIは「答えを写す道具」ではなく「自分の考えを確かめる相棒」。ヒントをもらったら最後は必ず自分の言葉・式で書き直そう。",
      domains: domains,
      totalScore: totalScore,
      externalization: ext,
      copyGuard: copyGuard,
      nonCognitive: nonCogInfo,
      yutoriOffer: yutori,
      narrative: narrative,
      teacherSummary: teacherSummary,
      classIntroPickup: questionText || (ext.hasQuestion ? memoText.slice(0, 60) : "")
    };

    if (!inp.dryRun) {
      st.nonCog = nonCogInfo.axes;
      st.logs.push({
        date: dateStr,
        subject: subject10,
        minutes: entry.minutes,
        accuracy: entry.accuracy,
        selfLv: entry.selfLv,
        strategies: entry.strategies,
        choiceReason: choiceReason.slice(0, 80),
        memoText: memoText.slice(0, 240),
        questionText: questionText.slice(0, 140),
        extDepth: ext.depth,
        retriedMistake: entry.retriedMistake,
        hasQuestion: ext.hasQuestion,
        photoFairnessAdjusted: photoFair,
        totalScore: totalScore,
        whyKey: narrative.whyKey,
        yutoriPattern: yutori.pattern
      });
      st.recentIds.opening.push(narrative.usedIds.opening);
      st.recentIds.why.push(narrative.usedIds.why);
      st.recentIds.cheer.push(narrative.usedIds.cheer);
      st.recentIds.combo.push(narrative.usedIds.combo);
      st.lastReport = report;
      saveState(st);
    }
    return report;
  }

  /* --- 15. Weekly Strategy Board & Class Intro 3-Min Pickup & Teacher Report --- */
  function saveWeeklyBoard(patch) {
    var st = loadState();
    var p = patch && typeof patch === "object" ? patch : {};
    var wb = st.weeklyBoard;
    if (typeof p.target === "string") wb.target = p.target.slice(0, 120);
    if (Array.isArray(p.focusDomains)) wb.focusDomains = p.focusDomains.slice(0, 2);
    if (Array.isArray(p.strategies)) wb.strategies = p.strategies.slice(0, 7);
    if (typeof p.weekendLearned === "string") wb.weekendLearned = p.weekendLearned.slice(0, 240);
    if (typeof p.weekendQuestion === "string") wb.weekendQuestion = p.weekendQuestion.slice(0, 200);
    if (typeof p.weekendNextPlan === "string") wb.weekendNextPlan = p.weekendNextPlan.slice(0, 200);
    if (Array.isArray(p.teacherNiceDomains)) wb.teacherNiceDomains = p.teacherNiceDomains.slice(0, 5);
    if (typeof p.teacherComment === "string") wb.teacherComment = p.teacherComment.slice(0, 200);
    wb.updatedAt = todayKey();
    saveState(st);
    return wb;
  }

  function getClassIntro3MinPickups(limit) {
    var st = loadState();
    var out = [];
    var lim = Number(limit || 8);
    if (st.weeklyBoard && st.weeklyBoard.weekendQuestion) {
      out.push({ date: st.weeklyBoard.updatedAt || todayKey(), subject: "週間振り返り", question: st.weeklyBoard.weekendQuestion });
    }
    for (var i = st.logs.length - 1; i >= 0 && out.length < lim; i--) {
      var l = st.logs[i];
      if (l && l.questionText) {
        out.push({ date: l.date, subject: l.subject, question: l.questionText });
      }
    }
    return out;
  }

  function getTeacherProfessionalReport() {
    if (SL._HOME_STUDY_ONLY) {
      return { ok: false, error: "disabled_in_home_study_edition" };
    }
    var st = loadState();
    var recent = st.logs.slice(-14);
    var photoCount = recent.filter(function (l) { return !!l.photoFairnessAdjusted; }).length;
    var yutoriCount = recent.filter(function (l) { return !!l.yutoriPattern; }).length;
    return {
      ok: true,
      logCount: st.logs.length,
      recentCount: recent.length,
      photoCount: photoCount,
      yutoriCount: yutoriCount,
      nonCognitive: st.nonCog,
      lastReport: st.lastReport,
      classIntroPickups: getClassIntro3MinPickups(8),
      references: THEORY_REFERENCES
    };
  }

  function buildWeeklySheetA4Html() {
    var st = loadState();
    var wb = st.weeklyBoard || {};
    var last = st.lastReport;
    var logRows = st.logs.slice(-7).map(function (l) {
      return "<tr><td>" + escHtml(l.date) + "</td><td>" + escHtml(l.subject) + (l.photoFairnessAdjusted ? " 📷" : "") +
        "</td><td>" + escHtml(l.choiceReason || "-") + "</td><td>" + escHtml((l.strategies || []).join(", ") || "-") +
        "</td><td>" + escHtml(l.memoText || "-") + "</td><td>" + escHtml(l.minutes) + "分</td></tr>";
    }).join("") || "<tr><td colspan='6'>まだ学習ログがありません</td></tr>";

    var domSummary = last && last.domains
      ? last.domains.map(function (d) { return d.no + d.shortName + ": " + d.visibleLabel + " (" + d.microLabel + ")"; }).join(" ／ ")
      : "初回ログを記録すると5領域評価が表示されます";

    return "<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><title>家庭学習 作戦＆振り返りシート（A4）</title>" +
      "<style>body{font-family:sans-serif;margin:16px;color:#1e293b;font-size:12px;}h1{font-size:16px;color:#1f5c44;border-bottom:2px solid #1f5c44;padding-bottom:4px;}" +
      "table{width:100%;border-collapse:collapse;margin:8px 0;}th,td{border:1px solid #cbd5e1;padding:5px;text-align:left;vertical-align:top;}th{background:#edf5f0;}" +
      ".box{border:1px solid #94a3b8;padding:8px;border-radius:6px;margin:8px 0;background:#f8fafc;}" +
      "@media print{.no-print{display:none;}}</style></head>" +
      "<body><h1>家庭学習 作戦＆振り返りシート（次期学習指導要領 5領域準拠）</h1>" +
      "<div class='box'><b>【Step 1】今週の作戦ボード</b><br>ターゲット：" + escHtml(wb.target || "（未記入）") +
      "<br>意識する視点：" + escHtml((wb.focusDomains || []).join(", ")) +
      "<br>試すワザ：" + escHtml((wb.strategies || []).join(", ")) + "</div>" +
      "<b>【Step 2】毎日の学習ログ（直近7件）</b><table><tr><th>日付</th><th>教科</th><th>選んだ理由</th><th>ワザ</th><th>ポイント・疑問</th><th>時間</th></tr>" + logRows + "</table>" +
      "<div class='box'><b>【Step 3】週末の振り返り</b><br>できたこと：" + escHtml(wb.weekendLearned || "（未記入）") +
      "<br>次の授業で聞きたいこと：" + escHtml(wb.weekendQuestion || "（未記入）") +
      "<br>来週の作戦：" + escHtml(wb.weekendNextPlan || "（未記入）") + "</div>" +
      "<div class='box'><b>【Step 4】ローカル伴走評価＆先生コメント欄</b><br>" + escHtml(domSummary) +
      "<br><br>先生コメント：" + escHtml(wb.teacherComment || "＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿") + "</div>" +
      "<p style='font-size:10px;color:#64748b;'>※解答・生成AIは「答えを写す道具」ではなく「自分の考えを確かめる相棒」。最後は必ず自分の言葉・式で書き直そう。</p>" +
      "<button class='no-print' onclick='window.print()'>印刷する</button>" +
      "</bo" + "dy></html>";
  }

  /* --- 16. Non-Destructive Hooks into Existing Paper-Notebook Study Evaluation & UI --- */
  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent =
      "." + CARD_CLASS + "{margin-top:10px;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,#0f2e23,#132a38);border:1px solid #34d399;color:#f1f5f9;font-size:12.5px;line-height:1.55;}" +
      "." + CARD_CLASS + " h4{margin:0 0 6px;font-size:13.5px;color:#6ee7b7;}" +
      ".v18-p52-badges{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px;}" +
      ".v18-p52-badge{padding:3px 8px;border-radius:999px;background:rgba(16,185,129,.18);border:1px solid rgba(52,211,153,.5);font-size:11px;color:#d1fae5;}" +
      ".v18-p52-yutori{margin-top:8px;padding:9px 11px;border-radius:9px;background:rgba(245,158,11,.15);border-left:4px solid #fbbf24;color:#fef3c7;}" +
      ".v18-p52-rule{margin-top:8px;padding:6px 9px;border-radius:8px;background:rgba(148,163,184,.12);font-size:11px;color:#cbd5e1;}" +
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147483000;background:rgba(2,6,23,.84);display:flex;align-items:center;justify-content:center;padding:12px;}" +
      ".v18-p52-panel{width:min(860px,96vw);max-height:92vh;overflow:auto;background:#0f172a;color:#f8fafc;border:1px solid #34d399;border-radius:16px;padding:16px;box-sizing:border-box;font-size:13px;}" +
      ".v18-p52-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0;}" +
      ".v18-p52-tab{padding:6px 12px;border-radius:999px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12px;}" +
      ".v18-p52-tab.active{background:#059669;border-color:#34d399;color:#fff;font-weight:700;}" +
      ".v18-p52-field{width:100%;box-sizing:border-box;padding:7px 9px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;margin:4px 0 8px;}" +
      ".v18-p52-btn{padding:7px 14px;border-radius:9px;border:1px solid #34d399;background:#059669;color:#fff;font-weight:700;cursor:pointer;}" +
      ".v18-p52-tbl{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px;}.v18-p52-tbl th,.v18-p52-tbl td{border:1px solid #334155;padding:6px;text-align:left;}.v18-p52-tbl th{background:#1e293b;color:#6ee7b7;}";
    (document.head || document.documentElement).appendChild(st);
  }

  function buildResultCardHtml(p52) {
    var badges = p52.domains.map(function (d) {
      return "<span class='v18-p52-badge'>" + escHtml(d.no + d.shortName + " " + d.visibleLabel) + "</span>";
    }).join("");
    var s = p52.narrative.slots;
    var yutoriHtml = p52.yutoriOffer && p52.yutoriOffer.triggered
      ? "<div class='v18-p52-yutori'><b>🌟 ゆとりがあれば挑戦してみよう</b><br>" + escHtml(s.s7_yutoriOffer) + "</div>"
      : "";
    var teacherDetails = SL._HOME_STUDY_ONLY ? "" : (
      "<details style='margin-top:8px;font-size:11.5px;color:#cbd5e1;'><summary style='cursor:pointer;color:#93c5fd;'>👩‍🏫 教員向け専門見取り（5領域15段階・8軸非認知・育成資質）</summary>" +
      "<div style='margin-top:6px;'>" + escHtml(p52.teacherSummary) + "</div></details>"
    );
    return "<h4>🌱 家庭学習5領域ローカル伴走フィードバック（オフライン完結）</h4>" +
      "<div class='v18-p52-badges'>" + badges + "</div>" +
      "<div>" + escHtml(s.s1_approval) + "</div>" +
      "<div style='margin-top:4px;'>" + escHtml(s.s2_insight) + "</div>" +
      "<div style='margin-top:4px;color:#a7f3d0;'><b>✨ いま身につく力（" + escHtml(p52.narrative.whyFutureName) + "）</b>：" + escHtml(s.s3_whyNow) + "</div>" +
      "<div style='margin-top:6px;color:#fde68a;'>" + escHtml(s.s4_zpdNext) + "</div>" +
      "<div style='margin-top:4px;color:#bae6fd;'>" + escHtml(s.s5_subjectLens) + "</div>" +
      "<div style='margin-top:4px;'>" + escHtml(s.s6_cheer) + "</div>" +
      yutoriHtml +
      "<div class='v18-p52-rule'>📌 " + escHtml(p52.aiRuleReminder) + "</div>" +
      teacherDetails;
  }

  function injectResultCard(evBox, res) {
    if (!evBox || !res || !res.phase52 || typeof document === "undefined") return false;
    var key = String(res.hash || "") + "|" + String(res.phase52.totalScore || 0) + "|" + String(res.phase52.narrative.usedIds.combo || "");
    if (evBox.getAttribute && evBox.getAttribute("data-p52-rendered") === key) return false;
    ensureStyles();
    var old = evBox.querySelectorAll("." + CARD_CLASS);
    for (var i = 0; i < old.length; i++) {
      if (old[i] && old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
    var card = document.createElement("div");
    card.className = CARD_CLASS;
    card.innerHTML = buildResultCardHtml(res.phase52);
    evBox.appendChild(card);
    if (evBox.setAttribute) evBox.setAttribute("data-p52-rendered", key);
    return true;
  }

  function installNonDestructiveHooks() {
    var iq = SL.V14StudyInquiry100;
    if (iq && typeof iq.evaluateStudyNote === "function" && !iq._p52Hooked) {
      var prevEval = iq.evaluateStudyNote;
      iq._p52PrevEvaluateStudyNote = prevEval;
      iq.evaluateStudyNote = function (input) {
        var res = prevEval(input);
        try {
          if (res && typeof res === "object") {
            var inp = input && typeof input === "object" ? input : {};
            res.phase52 = evaluateHomeStudyLocal({
              gradeNum: res.gradeNum || inp.gradeNum || 7,
              subject: res.subject || inp.subject || "数学",
              memoText: res.contentCombined || inp.memoText || inp.content || "",
              questionText: inp.questionText || "",
              choiceReason: inp.choiceReason || "",
              minutes: inp.minutes || 15,
              strategies: inp.strategies || (res.photoFairnessAdjusted ? ["paper_photo"] : []),
              photoFairnessAdjusted: !!res.photoFairnessAdjusted,
              selfLv: inp.selfLv || 0,
              date: inp.date
            }, res);
          }
        } catch (_) {}
        return res;
      };
      iq._p52Hooked = true;
    }

    var uiPro = SL.V18StudyResultUIPro;
    if (uiPro && typeof uiPro.enhanceResultBox === "function" && !uiPro._p52Hooked) {
      var prevEnhance = uiPro.enhanceResultBox;
      uiPro._p52PrevEnhance = prevEnhance;
      uiPro.enhanceResultBox = function (evBox, res) {
        var out = prevEnhance(evBox, res);
        try {
          if (evBox && res && res.phase52) injectResultCard(evBox, res);
        } catch (_) {}
        return out;
      };
      uiPro._p52Hooked = true;
    }
    return true;
  }

  /* --- 17. Interactive Modal (Weekly Strategy, Local Diagnosis, 10-Subject Rubrics, Teacher View) --- */
  function closeModal() {
    if (typeof document === "undefined") return false;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) { el.parentNode.removeChild(el); return true; }
    return false;
  }

  function openModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return null;
    ensureStyles();
    closeModal();

    var activeTab = initialTab || "strategy";
    var selectedSubj = "数学";
    var overlay = document.createElement("div");
    overlay.id = MODAL_ID;

    function render() {
      var st = loadState();
      var wb = st.weeklyBoard;
      var last = st.lastReport;
      var tabsHtml =
        "<button type='button' class='v18-p52-tab" + (activeTab === "strategy" ? " active" : "") + "' data-p52-tab='strategy'>📋 週間作戦＆1分ログ</button>" +
        "<button type='button' class='v18-p52-tab" + (activeTab === "feedback" ? " active" : "") + "' data-p52-tab='feedback'>🌱 最新ローカル伴走診断</button>" +
        "<button type='button' class='v18-p52-tab" + (activeTab === "rubric" ? " active" : "") + "' data-p52-tab='rubric'>📚 全10教科ルーブリック</button>" +
        (SL._HOME_STUDY_ONLY ? "" : "<button type='button' class='v18-p52-tab" + (activeTab === "teacher" ? " active" : "") + "' data-p52-tab='teacher'>👩‍🏫 教員所見・授業導入3分</button>");

      var bodyHtml = "";
      if (activeTab === "strategy") {
        var stratChecks = STRATEGY_OPTIONS.map(function (o) {
          var checked = (wb.strategies || []).indexOf(o.id) >= 0 ? " checked" : "";
          return "<label style='display:inline-block;margin:2px 10px 4px 0;'><input type='checkbox' data-p52-strat='" + o.id + "'" + checked + "> " + escHtml(o.short) + "</label>";
        }).join("");
        var subjOpts = Object.keys(SUBJECT_RUBRICS_10).map(function (k) {
          return "<option value='" + escHtml(k) + "'" + (k === selectedSubj ? " selected" : "") + ">" + escHtml(k) + "</option>";
        }).join("");

        bodyHtml =
          "<h4 style='color:#6ee7b7;margin:4px 0;'>【Step 1】今週の作戦ボード</h4>" +
          "<input id='v18-p52-target' class='v18-p52-field' placeholder='今週のターゲット（例：数学小テストの符号ミスをなくす）' value='" + escHtml(wb.target || "") + "'/>" +
          "<div style='margin-bottom:8px;'>試すワザ：" + stratChecks + "</div>" +
          "<h4 style='color:#6ee7b7;margin:8px 0 4px;'>【Step 2】今日の1分学習ログ（紙ノート添付後の振り返りにも使えます）</h4>" +
          "<div style='display:flex;gap:8px;flex-wrap:wrap;'>" +
          "<select id='v18-p52-subj' class='v18-p52-field' style='width:140px;'>" + subjOpts + "</select>" +
          "<input id='v18-p52-mins' type='number' class='v18-p52-field' style='width:100px;' value='20' min='1' max='180'/>" +
          "<select id='v18-p52-selflv' class='v18-p52-field' style='width:170px;'><option value='1'>自己評価 Lv.1 スタート</option><option value='2' selected>自己評価 Lv.2 スタンダード</option><option value='3'>自己評価 Lv.3 チャレンジ</option></select>" +
          "</div>" +
          "<input id='v18-p52-reason' class='v18-p52-field' placeholder='選んだ課題と理由（例：小テストで間違えた方程式を解き直すため）'/>" +
          "<textarea id='v18-p52-memo' class='v18-p52-field' rows='2' placeholder='書き出したポイント・気づき（例：カッコの前のマイナスで符号ミスしやすいから赤枠で整理した）'></textarea>" +
          "<input id='v18-p52-question' class='v18-p52-field' placeholder='まだモヤモヤしていること・次の授業で聞きたいこと（任意）'/>" +
          "<div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;'>" +
          "<button type='button' class='v18-p52-btn' id='v18-p52-run-eval'>✨ ローカル分析＆フィードバックを見る</button>" +
          "<button type='button' class='v18-p52-tab' id='v18-p52-open-a4'>🖨️ A4週間シートを開く</button>" +
          "</div>";
      } else if (activeTab === "feedback") {
        bodyHtml = last
          ? "<div class='" + CARD_CLASS + "'>" + buildResultCardHtml(last) + "</div>"
          : "<p>まだ記録がありません。「週間作戦＆1分ログ」または「紙ノート提出」から記録すると、ここにローカル伴走フィードバックが表示されます。</p>";
      } else if (activeTab === "rubric") {
        var subBtns = Object.keys(SUBJECT_RUBRICS_10).map(function (k) {
          return "<button type='button' class='v18-p52-tab" + (k === selectedSubj ? " active" : "") + "' data-p52-rsubj='" + escHtml(k) + "'>" + escHtml(k) + "</button>";
        }).join("");
        var spec = SUBJECT_RUBRICS_10[selectedSubj] || SUBJECT_RUBRICS_10["数学"];
        bodyHtml = "<div class='v18-p52-tabs'>" + subBtns + "</div>" +
          "<div style='padding:8px;background:#1e293b;border-radius:8px;margin-bottom:8px;'><b>【" + escHtml(selectedSubj) + "の見方・考え方】</b> " + escHtml(spec.viewpoint) + "</div>" +
          "<table class='v18-p52-tbl'><tr><th>段階</th><th>" + escHtml(selectedSubj) + " 家庭学習のめやす</th></tr>" +
          "<tr><td>Lv.1 スタート</td><td>" + escHtml(spec.lv1) + "</td></tr>" +
          "<tr><td>Lv.2 スタンダード</td><td>" + escHtml(spec.lv2) + "</td></tr>" +
          "<tr><td>Lv.3 チャレンジ</td><td>" + escHtml(spec.lv3) + "</td></tr></table>";
      } else if (activeTab === "teacher") {
        var rep = getTeacherProfessionalReport();
        var pickups = (rep.classIntroPickups || []).map(function (p) {
          return "<li><b>[" + escHtml(p.date) + " " + escHtml(p.subject) + "]</b> " + escHtml(p.question) + "</li>";
        }).join("") || "<li>まだモヤモヤ・疑問の記録はありません</li>";
        var refs = THEORY_REFERENCES.map(function (r) {
          return "<li><b>" + escHtml(r.org) + "</b>『" + escHtml(r.title) + "』：" + escHtml(r.focus) + "</li>";
        }).join("");
        bodyHtml = "<p>記録累計：" + rep.logCount + "件 ／ 紙ノート公平補正：" + rep.photoCount + "件 ／ ゆとりオファー発動：" + rep.yutoriCount + "件</p>" +
          "<h4 style='color:#6ee7b7;'>💡 翌日の授業導入3分で拾える「モヤモヤ・聞きたいこと」</h4><ul>" + pickups + "</ul>" +
          "<h4 style='color:#6ee7b7;'>📖 理論的・政策的根拠（主要公的資料）</h4><ul style='font-size:11.5px;'>" + refs + "</ul>";
      }

      overlay.innerHTML =
        "<div class='v18-p52-panel'>" +
        "<div style='display:flex;justify-content:space-between;align-items:center;'>" +
        "<h3 style='margin:0;color:#6ee7b7;'>🌱 家庭学習5領域・週間作戦＆ローカル伴走（Phase 52）</h3>" +
        "<button type='button' class='v18-p52-tab' id='v18-p52-close'>✕ 閉じる</button></div>" +
        "<div class='v18-p52-tabs'>" + tabsHtml + "</div>" +
        "<div>" + bodyHtml + "</div></div>";

      var closeBtn = overlay.querySelector("#v18-p52-close");
      if (closeBtn) closeBtn.addEventListener("click", closeModal);
      var tBtns = overlay.querySelectorAll("[data-p52-tab]");
      for (var i = 0; i < tBtns.length; i++) {
        (function (b) {
          b.addEventListener("click", function () { activeTab = b.getAttribute("data-p52-tab"); render(); });
        })(tBtns[i]);
      }
      var rBtns = overlay.querySelectorAll("[data-p52-rsubj]");
      for (var j = 0; j < rBtns.length; j++) {
        (function (b) {
          b.addEventListener("click", function () { selectedSubj = b.getAttribute("data-p52-rsubj"); render(); });
        })(rBtns[j]);
      }
      var runBtn = overlay.querySelector("#v18-p52-run-eval");
      if (runBtn) {
        runBtn.addEventListener("click", function () {
          var checkedStrats = [];
          var cbs = overlay.querySelectorAll("[data-p52-strat]");
          for (var k = 0; k < cbs.length; k++) {
            if (cbs[k].checked) checkedStrats.push(cbs[k].getAttribute("data-p52-strat"));
          }
          var tEl = overlay.querySelector("#v18-p52-target");
          saveWeeklyBoard({ target: tEl ? tEl.value : "", strategies: checkedStrats });
          var sEl = overlay.querySelector("#v18-p52-subj");
          var mEl = overlay.querySelector("#v18-p52-mins");
          var lEl = overlay.querySelector("#v18-p52-selflv");
          var rEl = overlay.querySelector("#v18-p52-reason");
          var meEl = overlay.querySelector("#v18-p52-memo");
          var qEl = overlay.querySelector("#v18-p52-question");
          evaluateHomeStudyLocal({
            subject: sEl ? sEl.value : "数学",
            minutes: mEl ? Number(mEl.value || 15) : 15,
            selfLv: lEl ? Number(lEl.value || 2) : 2,
            strategies: checkedStrats,
            choiceReason: rEl ? rEl.value : "",
            memoText: meEl ? meEl.value : "",
            questionText: qEl ? qEl.value : ""
          });
          activeTab = "feedback";
          render();
        });
      }
      var a4Btn = overlay.querySelector("#v18-p52-open-a4");
      if (a4Btn) {
        a4Btn.addEventListener("click", function () {
          var html = buildWeeklySheetA4Html();
          if (typeof window !== "undefined" && typeof window.open === "function") {
            var w = window.open("", "_blank");
            if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); }
          }
        });
      }
    }

    render();
    document.body.appendChild(overlay);
    return overlay;
  }

  function installKeyGuard() {
    if (typeof document === "undefined" || SL._p52KeyGuardInstalled) return;
    document.addEventListener("keydown", function (ev) {
      if (!ev || ev.key !== "Escape") return;
      var t = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : "";
      if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
      closeModal();
    });
    SL._p52KeyGuardInstalled = true;
  }

  installNonDestructiveHooks();
  installKeyGuard();
  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installNonDestructiveHooks);
  }

  SL.V18Phase52HomeEvalFeedbackPro = {
    _ver: 1,
    THEORY_REFERENCES: THEORY_REFERENCES,
    DOMAINS: DOMAINS,
    SUBJECT_RUBRICS_10: SUBJECT_RUBRICS_10,
    FUTURE_COMPETENCIES: FUTURE_COMPETENCIES,
    STRATEGY_OPTIONS: STRATEGY_OPTIONS,
    normalizeSubject10: normalizeSubject10,
    sanitizeForStudent: sanitizeForStudent,
    detectHistoricalCopyPaste: detectHistoricalCopyPaste,
    evaluateHomeStudyLocal: evaluateHomeStudyLocal,
    saveWeeklyBoard: saveWeeklyBoard,
    getClassIntro3MinPickups: getClassIntro3MinPickups,
    getTeacherProfessionalReport: getTeacherProfessionalReport,
    buildWeeklySheetA4Html: buildWeeklySheetA4Html,
    loadState: loadState,
    clearState: clearState,
    installNonDestructiveHooks: installNonDestructiveHooks,
    openModal: openModal,
    closeModal: closeModal
  };
})();

/* P66_5DOMAIN_CARD_BRIDGE */
(function () {
  var g = (typeof window !== "undefined") ? window : globalThis;
  function clamp20(n) { return Math.max(0, Math.min(20, Math.round(Number(n || 0)))); }
  function toFiveDomainEvidence(res) {
    if (!res || typeof res !== "object") return [];
    var cur = Array.isArray(res.evidenceItems) ? res.evidenceItems : [];
    if (cur.length === 5 && Number(cur[0] && cur[0].maxScore) === 20) return cur;

    var s1 = Number(res.s1 != null ? res.s1 : (cur[0] ? cur[0].score : 0));
    var s2 = Number(res.s2 != null ? res.s2 : (cur[1] ? cur[1].score : 0));
    var s3 = Number(res.s3 != null ? res.s3 : (cur[2] ? cur[2].score : 0));
    var s4 = Number(res.s4 != null ? res.s4 : (cur[3] ? cur[3].score : 0));

    var rawTotal = Math.max(0, Math.min(100, Math.round(Number(res.points != null ? res.points : (s1 + s2 + s3 + s4)))));
    var vals = [
      clamp20(((s1 * 0.55 + s3 * 0.45) / 25) * 20),
      clamp20(((s1 * 0.65 + s4 * 0.35) / 25) * 20),
      clamp20(((s2 * 0.50 + s3 * 0.50) / 25) * 20),
      clamp20(((s2 * 0.55 + s4 * 0.45) / 25) * 20),
      clamp20((s4 / 25) * 20)
    ];
    var sum = vals[0] + vals[1] + vals[2] + vals[3] + vals[4];
    var guard = 0;
    while (sum !== rawTotal && guard < 120) {
      guard++;
      var diff = rawTotal - sum;
      var step = diff > 0 ? 1 : -1;
      var changed = false;
      for (var i = 0; i < 5 && sum !== rawTotal; i++) {
        var idx = (guard + i) % 5;
        if ((step > 0 && vals[idx] < 20) || (step < 0 && vals[idx] > 0)) {
          vals[idx] += step;
          sum += step;
          changed = true;
        }
      }
      if (!changed) break;
    }

    var t1 = cur[0] && cur[0].text ? String(cur[0].text) : "";
    var t2 = cur[1] && cur[1].text ? String(cur[1].text) : "";
    var t3 = cur[2] && cur[2].text ? String(cur[2].text) : "";
    var t4 = cur[3] && cur[3].text ? String(cur[3].text) : "";

    var d1Text = vals[0] >= 12
      ? "授業のめあてや自分の課題に合わせて取り組めています。選んだ理由や苦手への挑戦も意識できるとさらに伸びます。"
      : "授業のめあてや小テストの結果から『今日これを選んだ理由』を1文書き添えると、課題設定力が大きく伸びます。";
    var d2Text = t1 || "解き直し・図表化・色分け・時間配分など、教科や内容に合う学び方の工夫を続けていこう。";
    var d3Text = (t2 && t3)
      ? (t2 + " " + t3)
      : (t2 || t3 || "答えを写すだけで終わらず、間違いの原因や根拠を自分の言葉・図・式で整理すると理解が定着します。");
    var d4Text = vals[3] >= 12
      ? "授業で学んだ見方や既習事項とつなげて考えられています。見つけた疑問や工夫を次の授業や対話でも活かそう。"
      : "授業の疑問や小テストのミスを家で解消し、次の授業で聞きたい『モヤモヤ』を1つ書くと学びがつながります。";
    var d5Text = t4 || "『できたこと』『まだあいまいなこと』『次の一手』を具体的に振り返ると、次の学習がぐっと効果的になります。";

    var items = [
      { id: "d1", area: "① 課題設定と自律的選択", score: vals[0], maxScore: 20, text: d1Text },
      { id: "d2", area: "② 学習方略の活用と自己調整", score: vals[1], maxScore: 20, text: d2Text },
      { id: "d3", area: "③ 意味理解と「外化」による定着", score: vals[2], maxScore: 20, text: d3Text },
      { id: "d4", area: "④ 授業・他者・生活との往還", score: vals[3], maxScore: 20, text: d4Text },
      { id: "d5", area: "⑤ 振り返りとメタ認知", score: vals[4], maxScore: 20, text: d5Text }
    ];
    res.domain5Scores = { d1: vals[0], d2: vals[1], d3: vals[2], d4: vals[3], d5: vals[4] };
    return items;
  }

  g.__SL_TO_5DOMAIN_EVIDENCE__ = toFiveDomainEvidence;

  function wrapEvaluate() {
    var sl = g.StarLineage || g.SL || g;
    var iq = sl && sl.V14StudyInquiry100;
    if (!iq || typeof iq.evaluateStudyNote !== "function") return;
    if (iq.evaluateStudyNote._p66Wrapped) return;
    var prev = iq.evaluateStudyNote;
    var wrapped = function (input) {
      var res = prev.call(this, input);
      if (res && typeof res === "object") {
        var five = toFiveDomainEvidence(res);
        res.evidenceItems = five;
        res.d1 = five[0].score;
        res.d2 = five[1].score;
        res.d3 = five[2].score;
        res.d4 = five[3].score;
        res.d5 = five[4].score;
        /* P67_WEAK_STRONG_DOM5 */
        var wItem = five.reduce(function (a, b) { return b.score < a.score ? b : a; }, five[0]);
        var sItem = five.reduce(function (a, b) { return b.score > a.score ? b : a; }, five[0]);
        res.weakestDomain5 = wItem.id;
        res.strongestDomain5 = sItem.id;
        if (typeof res.teacherMemo === "string" && res.teacherMemo.indexOf("伸びしろ:") >= 0) {
          res.teacherMemo = res.teacherMemo.replace(/伸びしろ:[^／｜\s]+/, "伸びしろ:" + wItem.area);
        }
        res.evidenceSummary = five.map(function (it) { return "【" + it.area + ":" + it.score + "/20】" + it.text; }).join(" / ") +
          (res.improveAdvice ? (" ｜ 【もっとこうすればよい】" + res.improveAdvice) : "") +
          (res.challengeAdvice ? (" ｜ 【次のチャレンジ】" + res.challengeAdvice) : "");
      }
      return res;
    };
    wrapped._p66Wrapped = true;
    iq.evaluateStudyNote = wrapped;
  }

  wrapEvaluate();
  if (typeof g.addEventListener === "function") {
    g.addEventListener("DOMContentLoaded", wrapEvaluate);
  }
  if (typeof setTimeout === "function") {
    setTimeout(wrapEvaluate, 0);
  }
})();
