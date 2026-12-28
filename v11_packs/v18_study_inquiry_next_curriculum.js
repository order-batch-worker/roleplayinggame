/* v18_study_inquiry_next_curriculum.js - Phase 37 (v1): Next Curriculum Summary Enhanced Home Study Evaluator (Non-Destructive Hook) */
(function () {
  "use strict";
  var SL = (window.SL = window.SL || {});
  if (SL.V18StudyInquiryNextCurriculum && SL.V18StudyInquiryNextCurriculum._ver >= 1) return;

  var GROWTH_HIST_KEY = "sl_v18_study_growth_hist_v1";

  // 1. 6教科 2階層キーワード辞書（同義語グループ配列：1グループ1回カウント・Tier2優先）
  var LEXICON_V2 = {
    "国語": {
      tier2: [
        ["言葉の働き", "ことばのはたらき"],
        ["表現の効果", "表現の工夫", "表現を吟味", "表現の選択理由"],
        ["言い換え", "言い換える", "いいかえ"],
        ["比喩", "たとえ"],
        ["反復", "くり返し", "くりかえし"],
        ["倒置", "体言止め"],
        ["情景描写", "心理描写", "象徴"],
        ["ニュアンス", "語感", "言葉の選び方"],
        ["構成の効果", "構成を練る", "文章構造の可視化", "構成"],
        ["論理の妥当性", "論理の飛躍", "論理", "筋道", "すじみち"],
        ["叙述を根拠", "根拠と主張", "本文から", "根拠"],
        ["具体と抽象", "具体例"],
        ["因果関係"],
        ["対比構造", "双括", "頭括", "尾括"],
        ["想定される反論", "反論"],
        ["説得力を高める", "説得力"],
        ["筆者の意図", "筆者の立場", "意図を読み取る"],
        ["客観的", "主観的"],
        ["視点の転換", "別の視点", "多角的に読む", "読み比べる", "多声的な読み", "視点"],
        ["立場による違い", "時代背景", "行間", "余韻"],
        ["相手に伝わる", "目的意識", "聞き手を意識", "読み手の変容"],
        ["情報の編集", "複数資料の統合", "言葉による合意形成", "批判的読解", "メディアの特性", "語彙のネットワーク"]
      ],
      tier1: [
        ["言葉遣い", "言葉", "ことば"],
        ["表現", "書き方", "言い方"],
        ["気持ち", "きもち"],
        ["場面", "様子", "ようす"],
        ["あらすじ", "要約", "まとめ"],
        ["作者", "筆者", "登場人物", "語り手"],
        ["題名", "見出し", "段落", "会話文"],
        ["主語", "述語", "修飾語"],
        ["漢字", "慣用句", "ことわざ", "敬語"],
        ["音読", "引用", "書き出し"],
        ["比べる", "くらべる", "くらべ", "対比"],
        ["違い", "ちがい", "似ている", "にている"],
        ["理由", "わけ", "主張", "意見"],
        ["問い", "答え", "中心", "大事", "大切"],
        ["メモ", "推敲", "書き直す", "書き直", "読み直す", "直す"]
      ]
    },
    "算数・数学": {
      tier2: [
        ["統合的にみる", "統合的", "統合でき", "数学的な見方・考え方の統合"],
        ["発展的に考える", "発展的"],
        ["一般化", "いつでも成り立つ", "すべての場合", "特殊から一般へ", "一般の"],
        ["文字で表す", "文字を使"],
        ["共通の性質", "同じしくみ", "同じ仕組み", "構造の同型", "本質", "構造"],
        ["不変量", "不変", "変わらないこと", "法則", "性質をまとめる"],
        ["証明", "説明できる", "理由を式で", "なぜ成り立つか"],
        ["根拠", "仮定", "結論", "条件の必要十分"],
        ["反例", "成り立たない例", "逆"],
        ["場合分け", "すべて調べる", "漏れなく", "重複なく", "樹形図"],
        ["帰納", "演繹", "背理法", "筋道立てて", "必然的"],
        ["条件を変え", "条件をかえ", "変数を変え", "数値を変え", "極端な場合"],
        ["別解の比較", "別解"],
        ["より簡潔", "より効率的", "はやく正確に", "アルゴリズムの効率化", "最適化"],
        ["図と式をつなぐ", "表とグラフをつなぐ", "関係式", "変化の割合"],
        ["数学的モデル", "モデルの妥当性", "日常の事象を式に"],
        ["データの傾向", "データの批判的解釈", "代表値", "外れ値", "分布", "不確実性の見積もり"]
      ],
      tier1: [
        ["数", "かず", "式", "計算", "けいさん", "筆算"],
        ["線分図", "数直線", "面積図", "テープ図", "図"],
        ["表", "グラフ"],
        ["公式", "きまり", "規則", "ルール", "パターン"],
        ["単位", "面積", "体積", "速さ"],
        ["割合", "比", "比例", "反比例"],
        ["分数", "小数", "逆数", "約数", "倍数"],
        ["図形", "角度", "合同", "相似"],
        ["確率", "平均", "関数", "方程式", "文字式"],
        ["予想", "よそう", "見通し"],
        ["たしかめ", "確かめ", "検算", "見積もり", "見つもり", "おおまか"],
        ["別のやり方", "べつのやり方", "もう一つ"],
        ["同じ", "おなじ", "ちがい", "違い", "増える", "減る"],
        ["変化", "対応", "関係", "あてはめる", "代入"]
      ]
    },
    "理科": {
      tier2: [
        ["仮説の検証", "仮説を立てる", "仮説", "検証"],
        ["対照実験", "条件制御", "制御条件", "変える条件", "同じにする条件", "そろえる条件", "変数を固定", "変数の相互作用"],
        ["因果関係", "相関関係", "要因", "影響を与える"],
        ["再現性", "繰り返し実験", "データの信頼性"],
        ["測定誤差", "誤差の原因", "誤差", "データのばらつき", "実験の改善"],
        ["エネルギー保存", "エネルギー変換", "エネルギーの収支", "エネルギーと物質の収支"],
        ["力のつり合い", "作用反作用"],
        ["粒子モデル", "粒子の運動", "質量保存", "原子", "分子", "化学反応式"],
        ["密度", "溶解度", "中和", "酸化還元"],
        ["生命の連続性", "遺伝", "進化", "多様性と共通性", "恒常性"],
        ["生態系のバランス", "物質循環"],
        ["時間的空間的", "空間的な広がり", "時間スケール", "空間スケール", "プレート", "大気の循環", "水循環"],
        ["結果から言えること", "データから", "グラフの傾き", "比例関係", "反比例関係"],
        ["モデルで説明", "モデルと実物のズレ", "見えないものを想像", "ミクロの視点", "マクロの視点", "システムとしての見方"],
        ["妥当性", "科学的根拠に基づく判断", "仮説と結果の比較", "予想と違った理由", "別の検証方法"],
        ["科学技術と社会の関わり", "持続可能な自然利用"]
      ],
      tier1: [
        ["観察", "実験", "予想", "よそう", "結果", "考察", "まとめ"],
        ["比べる", "くらべる", "くらべ", "調べる", "測る", "はかる", "記録", "スケッチ"],
        ["グラフ", "表", "変化", "関係", "原因", "理由", "わけ"],
        ["しくみ", "仕組み", "はたらき", "働き"],
        ["温度", "重さ", "質量", "体積", "長さ", "速さ", "力"],
        ["光", "音", "電気", "電流", "電圧", "磁石", "てこ", "振り子", "エネルギー"],
        ["溶ける", "水溶液", "気体", "液体", "固体", "状態変化", "燃焼", "化学変化", "粒子", "イオン"],
        ["植物", "動物", "細胞", "消化", "呼吸", "光合成", "生態系", "生命"],
        ["天気", "雲", "風", "地層", "火山", "地震", "月", "太陽", "星", "地球", "自転", "公転"]
      ]
    },
    "社会": {
      tier2: [
        ["空間的な広がり", "立地条件", "自然環境と暮らし", "空間的相互依存"],
        ["地域差", "地域の特色", "地域間交流", "地域資源の活用"],
        ["グローバルとローカル", "グローバル", "国際関係"],
        ["時間的な推移", "歴史的背景", "時代の転換点", "歴史的意義", "長期的な変化"],
        ["因果関係", "背景と影響", "現代とのつながり", "現代の課題", "現代的諸課題"],
        ["多面的", "多角的", "複数の立場", "立場による違い", "利害関係"],
        ["メリットとデメリット", "長所と短所", "トレードオフ", "希少性"],
        ["対立と合意", "合意形成", "効率と公正", "公平"],
        ["人権", "多様性", "公共の福祉", "民主主義", "主権者", "社会参画", "自分事として"],
        ["持続可能性", "持続可能", "SDGs", "環境と開発", "少子高齢化", "防災", "減災", "地域創生"],
        ["一次資料", "二次資料", "複数の資料を比較", "資料から読み取る", "統計資料の批判的読解"],
        ["グラフの推移から", "統計の根拠", "情報の偏り", "解決策を提案"]
      ],
      tier1: [
        ["位置", "場所", "地図", "地形", "気候", "広がり", "分布"],
        ["地域", "県", "国", "世界"],
        ["昔", "むかし", "今", "いま", "時代", "年表", "移り変わり", "変化", "出来事", "人物", "歴史"],
        ["産業", "農業", "工業", "漁業", "貿易", "交通"],
        ["くらし", "暮らし", "生活", "仕事", "工夫"],
        ["ルール", "きまり", "法律", "憲法", "選挙", "政治", "税金", "経済"],
        ["資料", "グラフ", "統計", "写真", "ニュース"],
        ["理由", "わけ", "背景", "つながり", "つながって", "関係"],
        ["比べる", "くらべる", "ちがい", "違い", "特徴", "とくちょう", "よい点", "問題点", "課題", "調べる", "まとめる"]
      ]
    },
    "英語・外国語": {
      tier2: [
        ["場面や目的に応じて", "相手に伝わる工夫", "聞き手を意識", "相手に合わせて", "即興表現"],
        ["やり取りを続ける", "対話を広げる", "協働的な対話", "リアクション", "相づち", "聞き返す", "質問を返す"],
        ["知っている単語で言い換える", "言い換え表現", "言い換え", "意味交渉"],
        ["ジェスチャー", "非言語", "伝わりやすさ", "発信情報の適切さ"],
        ["根拠を添えて", "理由をつけて主張", "具体例を挙げる", "意見を整理", "自分の考えを伝える", "自分の立場"],
        ["構成を意識", "接続詞でつなぐ", "論理展開", "結束性"],
        ["時制の使い分け", "語順のルール", "日本語との構造の違い", "語源", "ニュアンスの違い"],
        ["文化背景", "文化の違いを尊重", "異文化理解", "多様な価値観", "共通性と多様性"],
        ["in my opinion", "for example", "however", "therefore", "in addition", "actually"]
      ],
      tier1: [
        ["英語", "えいご", "単語", "表現", "文の形", "語順", "文法"],
        ["発音", "アクセント", "イントネーション", "音", "リズム"],
        ["聞く", "話す", "読む", "書く", "会話", "あいさつ", "自己紹介"],
        ["質問", "答え", "意見", "理由", "まとめ", "意味"],
        ["日本語との違い", "ちがい", "違い", "文化"],
        ["相手", "場面", "目的", "状況", "伝える", "伝え"],
        ["because", "think", "why", "like", "want", "can", "will", "past", "first", "second"],
        ["be動詞", "一般動詞", "疑問文", "否定文"]
      ]
    },
    "情報・総合・その他": {
      tier2: [
        ["課題設定", "問いを立てる", "課題の本質化", "再定義"],
        ["仮説と検証", "情報の収集と整理", "比較分析", "分析", "データに基づく意思決定"],
        ["構造化", "モデル化", "抽象化", "分解して考える"],
        ["アルゴリズム", "条件分岐", "繰り返し", "デバッグ", "原因特定"],
        ["プロトタイプ", "プロトタイピング", "試行錯誤", "PDCA", "改善サイクル", "最適化", "情報デザイン"],
        ["ユーザー視点", "相手のニーズ", "ステークホルダー", "複数解の比較検討"],
        ["解決策の提案", "社会とのつながり", "社会実装", "協働的解決", "合意形成"],
        ["情報の真偽", "ファクトチェック", "一次情報", "出典", "引用元", "根拠を確認", "複数サイトで比較"],
        ["情報の偏り", "バイアス", "著作権と引用", "個人情報", "プライバシー", "デジタルシティズンシップ", "デジタル・シティズンシップ"],
        ["AIの答えを検証", "AIの出力を確かめる", "生成AIの活用と限界", "AIと人間の役割分担", "プロンプトの工夫", "自分で判断", "ウェルビーイング"]
      ],
      tier1: [
        ["情報", "データ", "整理", "まとめる", "調べる", "検索"],
        ["インタビュー", "アンケート", "計画", "手順", "順番", "じゅんばん", "ルール"],
        ["プログラミング", "コード", "ロボット", "設計", "デザイン"],
        ["発表", "スライド", "ポスター"],
        ["協働", "みんな", "グループ", "友だち"],
        ["生活", "くらし", "地域", "安全", "マナー", "著作権"],
        ["活用", "工夫", "くふう", "改善", "振り返り", "ふり返り", "体験"]
      ]
    }
  };

  // 2. 「審議まとめ」横断 4大コア辞書（全教科共通）
  var CROSS_CORE = {
    ownSummary: [
      ["つまり", "要するに", "ようするに", "言い換える", "いいかえると"],
      ["ポイント", "まとめると", "大事", "大切", "たいせつ", "コツ"],
      ["公式", "ルール", "きまり", "手順", "しくみ", "仕組み"]
    ],
    structConnect: [
      ["前に習った", "まえにならった", "前の単元", "既習", "前に学んだ", "この前やった"],
      ["つながっている", "つながって", "つながり", "関連している", "関連づけ", "結びつく", "つなげると"],
      ["共通のしくみ", "共通している", "同じ構造", "同じように", "おなじように", "本質", "構造"],
      ["図解すると", "構造にすると", "整理すると", "整理した", "他教科", "別の教科"],
      ["しかし", "一方で", "ところが", "に対して", "対して"],
      ["したがって", "その結果", "そのため", "なので"],
      ["たとえば", "例えば", "具体例", "抽象的"]
    ],
    questionCore: [
      ["なぜ", "どうして", "なにが", "何が", "どうすれば"],
      ["もし", "だろう", "かな", "？", "?"],
      ["疑問", "問い", "不思議", "ふしぎ", "ちがいは", "違いは", "仮説", "予想", "よそう"]
    ],
    evidenceCore: [
      ["だから", "なぜなら", "理由は", "わけは", "ため"],
      ["比べると", "くらべると", "比べて", "くらべて", "比較"],
      ["結果から", "データ", "図から", "表から", "資料から", "本文から", "計算から"],
      ["共通点", "相違点", "ちがい", "違い", "似ている", "にている"],
      ["証拠", "根拠", "別解", "別の方法", "反例", "証明", "検証"]
    ],
    aiVerify: [
      ["本当か確かめた", "ほんとうかたしかめた", "真偽を確かめた", "ファクトチェック"],
      ["複数の資料", "別の資料", "別のサイト", "教科書と比べた", "教科書で確認", "辞書で確認", "辞書で調べた"],
      ["一次情報", "出典", "引用元", "根拠を確認", "根拠を調べた"],
      ["AIの答えを検証", "AIに聞いて確かめた", "AIの出力", "AIを検証", "プロンプトを工夫"],
      ["自分で計算し直した", "計算し直して", "うのみにせず", "鵜呑みにせず", "自分で判断", "情報の偏り", "バイアス"]
    ],
    conditionChange: [
      ["条件を変え", "条件をかえ", "変数を変え", "数値を変え", "もし条件が", "未知の問題", "応用できそう", "別の条件", "極端な場合", "反例"]
    ],
    multiPerspective: [
      ["別の立場", "相手の立場", "複数の立場", "立場による違い", "多面的", "多角的", "多様な考え", "みんなの意見", "別の視点", "反論"]
    ],
    srlLayer1: [
      ["わかった", "分かった", "気づいた", "きづいた"],
      ["おもしろかった", "楽しかった", "たのしかった", "むずかしかった", "難しかった"],
      ["最初は", "さいしょは", "前は", "まえは", "変わった", "かわった"]
    ],
    srlLayer2Select: [
      ["自分で選んだ", "じぶんでえらんだ", "自分で決めた", "じぶんで決めた", "テーマを決め", "自ら選んだ", "自ら設定"],
      ["目標は", "めあては", "見通しを立て", "計画を立て", "計画して"],
      ["レベルを上げ", "難しい方に挑戦", "発展課題", "自分のペース"]
    ],
    srlLayer3Strategy: [
      ["図にかいたら", "図をかいて", "図にして", "表にしたら", "表に整理", "色分けして", "線を引いて"],
      ["声に出して", "音読して", "時間を計って", "タイマー", "集中できるように"],
      ["やり方を変え", "やりかたをかえ", "方法を切り替え", "方法を変え", "方略", "工夫し直し", "順番を変え"],
      ["つまずいた原因", "つまずきの原因", "まちがえた理由", "間違えた原因", "どこでミス", "どこで止まった"],
      ["見直したら", "解き直し", "ヒントなしで", "ヒントを使わず", "自分で例を作", "手順を確認", "分解して"]
    ],
    srlLayer4Transfer: [
      ["次は", "つぎは", "今度は", "こんどは", "調べてみたい", "試したい", "ためしたい", "くらべてみたい"],
      ["生活", "くらし", "家でも", "おうちでも", "買い物で", "ニュースで", "実社会", "地域の課題", "社会とつながる"],
      ["他の単元", "ほかの問題", "他の教科", "ほかの地域", "応用", "活かしたい", "いかしたい", "転移"],
      ["友だちに説明", "友だちにも説明", "ともだちに説明", "家の人に説明", "家族に説明", "説明したい", "わかりやすく伝えたい", "共有したい", "発表したい"],
      ["持続可能な", "よりよい社会", "新しい疑問", "もっと知りたい", "達成感", "納得した", "自分の成長"]
    ]
  };

  // 3. 4段階到達ラベル（審議まとめ準拠 L1〜L4）
  var ATTAINMENT_LEVELS = {
    L1: {
      code: "L1",
      title: "基礎理解",
      easyTitle: "きその りかい",
      desc: "基礎的な用語や手順を確認できている段階",
      easyDesc: "だいじな ことばや やりかたを たしかめられているよ"
    },
    L2: {
      code: "L2",
      title: "関連づけ",
      easyTitle: "つなげて かんがえる",
      desc: "既習や具体例と結びつけ、教科の視点を使い始めている段階",
      easyDesc: "まえに ならった ことや れいと つなげて かんがえられているよ"
    },
    L3: {
      code: "L3",
      title: "統合的理解",
      easyTitle: "しくみを つなぐ りかい",
      desc: "中核的な概念を軸に複数の知識・根拠を構造的に統合できている段階",
      easyDesc: "だいじな きまりや わけを まとめて ふかく りかいできているよ"
    },
    L4: {
      code: "L4",
      title: "総合的発揮",
      easyTitle: "まなびを いかす たんきゅう",
      desc: "獲得した資質・能力を未知の条件・実生活・他者視点・情報検証へ総合的に発揮できている段階",
      easyDesc: "まなんだ ことを くらしや あたらしい もんだいにも いかせているよ"
    }
  };

  // 4. 学年段階別・4観点「1行足場かけテンプレート」＆教科別テンプレート・問いの種
  var SCAFFOLD_TEMPLATES = {
    s1: {
      low: [
        "つぎは「きょうの だいじな ことは、〇〇だよ。」と 1ぎょう まとめてみよう！",
        "つぎは「まえに ならった 〇〇と、ここが おなじ だったよ！」と つなげて かいてみよう！"
      ],
      mid: [
        "次は「つまり、大事なポイントは〇〇だ。」と自分の言葉で1行まとめてみよう！",
        "次は「前に習った〇〇とつなげると、つまり△△という きまりになる。」とまとめてみよう！"
      ],
      high: [
        "次は「要するに、この単元のしくみは〇〇で、前の学習の△△とつながっている。」とまとめてみよう！",
        "次は「一方で〇〇だが、要するに△△という仕組みで、前の単元と共通している。」と接続語で構造化してみよう！"
      ],
      jh: [
        "次回は「つまり本質は〇〇であり、既習の△△と共通する構造がある」と1文で構造化してみよう。",
        "次回は用語の列挙にとどめず、因果や対比が伝わる図解・表・接続語の1文を加えてみよう。"
      ]
    },
    s2: {
      low: [
        "つぎは「〇〇と △△を くらべると、□□が ちがうな。」と かいてみよう！",
        "つぎは「〇〇と △△を くらべたら、かわらない ことが あったよ。」と 見つけてみよう！"
      ],
      mid: [
        "次は「〇〇と△△をくらべると、□□という きまり（とくちょう）が見える。」と書いてみよう！",
        "次は「〇〇をかえても かわらない きまりは △△だ。」と1つにまとめてみよう！"
      ],
      high: [
        "次は「〇〇という視点で比べると、△△という共通点（ちがい）が見えてくる。」と書いてみよう！",
        "次は「〇〇と△△は別に見えるけれど、□□という視点で見ると同じ仕組みだと分かった。」と統合してみよう！"
      ],
      jh: [
        "次回は「〇〇という教科特有の視点（一般化・条件制御・多角的比較など）で捉えると△△になる」と記述してみよう。",
        "次回は具体例を一段抽象化し、「異なる事象の背後に共通する中核概念は〇〇だ」と言語化してみよう。"
      ]
    },
    s3: {
      low: [
        "つぎは「どうして 〇〇なのかな？ 〇〇だから、△△だと おもったよ。」と わけを 1ぎょう かいてみよう！",
        "つぎは「〇〇だと おもったけど、たしかめたら △△だったよ！」と くらべてみよう！"
      ],
      mid: [
        "次は「なぜ〇〇なのか？ 図やけっかを見ると、△△だからだと言える。」とわけを書いてみよう！",
        "次は「よそうは〇〇。本やけっかで たしかめたら、△△だった。」とくらべて書いてみよう！"
      ],
      high: [
        "次は「問い：なぜ〇〇か？→答え：△△。理由は□□（データ・本文・式）からだ。」の形で書いてみよう！",
        "次は「調べた情報やAIの答えをうのみにせず、教科書や別の計算で確かめたら〇〇が根拠だった。」と書いてみよう！"
      ],
      jh: [
        "次回は「仮説（問い）→ 根拠（資料・計算・実験結果）→ 結論」の3段セットで1つの論証を組み立ててみよう。",
        "次回は自分の結論に対して「別の解釈や反例はないか？情報の根拠は妥当か？」と1文検証してみよう。"
      ]
    },
    s4: {
      low: [
        "つぎは「〇〇の やりかたを したら わかったよ。こんどは △△を ためしたいな！」と かいてみよう！",
        "つぎは「じぶんで えらんだ 〇〇を、△△の やりかたで がんばったよ！」と かいてみよう！"
      ],
      mid: [
        "次は「〇〇でまよったけれど、△△のやり方に変えたらできた！」と自分の工夫を書いてみよう！",
        "次は「自分でえらんだめあてに向けて工夫できた。生活の△△でも使えるか見てみたい。」と書いてみよう！"
      ],
      high: [
        "次は「つまずいた原因は〇〇だった。次回は△△のやり方（図をかく・見直すなど）で確かめてみよう。」と書いてみよう！",
        "次は「自分で計画して進め、つまずきを直せた。今日の学びを友だちや家族にも説明してみたい。」と書いてみよう！"
      ],
      jh: [
        "次回は「つまずきの原因は〇〇で、次は△△という学習方略に切り替えて検証する」と調整計画を1文入れよう。",
        "次回は「自ら設定した課題の方略を調整し、この考え方を実社会の△△や他教科へ転移させたい」と振り返ろう。"
      ]
    }
  };

  var SUBJECT_SCAFFOLDS = {
    "国語": {
      scaffold: {
        low: "「〇〇という ことばから、△△の きもちが つたわったよ。」と かいてみよう！",
        mid: "「作者が〇〇と書いたのは、△△のようすを 伝えるためだと思う。」と書いてみよう！",
        high: "「本文の『〇〇』という表現には、△△を強調する効果があると感じた。」と書いてみよう！",
        jh: "「『〇〇』という叙述を根拠にすると、筆者は△△という意図で対比構造を用いている。」と記述してみよう。"
      },
      seed: {
        low: "もし べつの ことばに かえたら、きもちは かわるかな？",
        mid: "別の登場人物の立場から見ると、同じ場面はどう見えるかな？",
        high: "もし段落の順番を入れかえたら、読み手の受け取り方はどう変わるかな？",
        jh: "筆者の主張に対して想定される反論は何か、本文の構成から検証してみよう。"
      }
    },
    "算数・数学": {
      scaffold: {
        low: "「〇〇の けいさんは、△△の 図を かくと わかりやすかったよ。」と かいてみよう！",
        mid: "「表にして くらべたら、〇〇が1ふえると △△が□□ふえる きまりを見つけた。」と書いてみよう！",
        high: "「〇〇と△△の2つのやり方を比べると、□□の点が共通していて、式にまとめられる。」と書いてみよう！",
        jh: "「文字を使って表すと、具体的な数によらず〇〇の性質がいつでも成り立つと証明できる。」と記述してみよう。"
      },
      seed: {
        low: "もっと はやく、まちがえにくい べつの やりかたは あるかな？",
        mid: "数を大きくしたり 小数・分数にしたりしても、同じきまりは使えるかな？",
        high: "条件を1つ変えても、この公式やきまりはいつでも成り立つかな？",
        jh: "仮定の条件を1つ緩めたとき、反例や例外的な構造は見つかるか試してみよう。"
      }
    },
    "理科": {
      scaffold: {
        low: "「〇〇を よく 見たら、まえと △△が かわっていたよ。」と かいてみよう！",
        mid: "「変えるのは〇〇だけにして、△△は同じにして くらべたら、□□になった。」と書いてみよう！",
        high: "「仮説は〇〇だったが、実験のグラフ（結果）から、△△が原因だと考察できた。」と書いてみよう！",
        jh: "「変数を制御して検証した結果、〇〇と△△には因果関係があり、モデルで説明できる。」と記述してみよう。"
      },
      seed: {
        low: "どうして かわったのかな？ べつの ばしょでも おなじかな？",
        mid: "予想とちがったところや、まだわからない条件はあるかな？",
        high: "同じ実験をもう一度やったら誤差は出るかな？ 別の条件も試せるかな？",
        jh: "測定誤差の要因を洗い出し、より再現性の高い検証方法を設計してみよう。"
      }
    },
    "社会": {
      scaffold: {
        low: "「むかしと いまの 〇〇を くらべたら、△△が べんりに なっていたよ。」と かいてみよう！",
        mid: "「地図や資料を見ると、〇〇という場所のとくちょうと △△の仕事がつながっている。」と書いてみよう！",
        high: "「〇〇には△△というよい点がある一方で、□□という課題もあり、両方の立場から考えたい。」と書いてみよう！",
        jh: "「複数資料を比較すると、〇〇の背景には歴史的・空間的要因があり、効率と公正が問われる。」と記述してみよう。"
      },
      seed: {
        low: "まちの 人は、どんな くふうを して くらしを よくしたのかな？",
        mid: "ほかの地域や昔のくらしとくらべると、どんなちがいが見えるかな？",
        high: "10年後も持続可能な地域や社会にするには、どんな工夫ができるかな？",
        jh: "異なる立場の人々が合意形成するための具体策を1つ提案してみよう。"
      }
    },
    "英語・外国語": {
      scaffold: {
        low: "「〇〇を えいごで 言うと △△。おとを まねして いえたよ！」と かいてみよう！",
        mid: "「相手に伝わるように、〇〇のあとに △△（理由や気持ち）も つけて言ってみた。」と書いてみよう！",
        high: "「難しい単語を知らなくても、〇〇と言い換えて because を使えば理由まで伝えられた。」と書いてみよう！",
        jh: "「目的と聞き手を意識し、主張＋理由（because）＋具体例（for example）で論理的に表現した。」と記述してみよう。"
      },
      seed: {
        low: "ともだちや かぞくに えがおで つたえてみよう！",
        mid: "自分の好きなことや 日本の文化を 英語で1文ふやして伝えてみよう！",
        high: "相手の答えに対して、もう1つ質問を返して会話を広げるなら何と言うかな？",
        jh: "同じ内容を別の語彙・構文で言い換えると、ニュアンスはどう変わるか比べてみよう。"
      }
    },
    "情報・総合・その他": {
      scaffold: {
        low: "「〇〇の じゅんばんを きめて やったら、うまく できたよ！」と かいてみよう！",
        mid: "「〇〇を調べるために、本とインターネットの両方をくらべて わかりやすくまとめた。」と書いてみよう！",
        high: "「課題の解決に向けて、〇〇と△△の情報を比較し、根拠を確かめて改善案を作った。」と書いてみよう！",
        jh: "「課題を分解して原因を特定し、一次情報で真偽を検証したうえで改善サイクルを回した。」と記述してみよう。"
      },
      seed: {
        low: "もっと みんなが つかいやすくするには、どこを くふうしようかな？",
        mid: "調べたことから新しく出てきた疑問を、次はどんな方法で調べようか？",
        high: "調べた情報やAIの答えに偏りや間違いはないか、別の情報源でも確かめてみよう。",
        jh: "解決策が相手のニーズに合っているか、別視点のフィードバックを想定して改善してみよう。"
      }
    }
  };

  var CROSS_INQUIRY_SEEDS = {
    low: "きょう わかった ことを、おうちの 人や ともだちに 1ぶんで おしえるなら、どう いうかな？",
    mid: "もし 〇〇の じょうけんを 1つだけ かえたら、きょうの まとめは まだ つかえるかな？",
    high: "調べたことやAIの答えが 本当かどうか、別のやり方や資料で確かめるなら どう調べる？",
    jh: "今日つかんだ中核的な考え方を、まったく別の単元や現実の社会課題に当てはめると、どんな解決の糸口が見えるだろう？"
  };

  // 5. マッチング（分かち書き対応・最長一致・Tier2マスク）・単語羅列ガード・履歴ヘルパー
  function matchGroups(inputTextOrState, groups, doMask) {
    var workingRaw;
    var workingCompact;
    if (inputTextOrState && typeof inputTextOrState === "object") {
      workingRaw = String(inputTextOrState.raw || "");
      workingCompact = String(inputTextOrState.compact || "");
    } else {
      workingRaw = String(inputTextOrState || "").toLowerCase();
      workingCompact = workingRaw.replace(/[\s\u3000]+/g, "");
    }

    var hits = [];
    var hitCharTotal = 0;
    if ((!workingRaw && !workingCompact) || !Array.isArray(groups)) {
      return { hits: hits, masked: { raw: workingRaw, compact: workingCompact }, hitCharTotal: 0 };
    }

    var indexed = [];
    for (var gi = 0; gi < groups.length; gi++) {
      var grp = groups[gi];
      if (!Array.isArray(grp)) continue;
      for (var ti = 0; ti < grp.length; ti++) {
        var orig = String(grp[ti] || "");
        if (!orig) continue;
        var low = orig.toLowerCase();
        var isAscii = /[a-z]/.test(low);
        var key = isAscii ? low : low.replace(/[\s\u3000]+/g, "");
        if (key) indexed.push({ gi: gi, orig: orig, key: key, len: key.length, isAscii: isAscii });
      }
    }
    indexed.sort(function (a, b) { return b.len - a.len; });

    var matchedGroups = {};
    for (var i = 0; i < indexed.length; i++) {
      var item = indexed[i];
      if (matchedGroups[item.gi]) continue;
      var target = item.isAscii ? workingRaw : workingCompact;
      if (target.indexOf(item.key) !== -1) {
        matchedGroups[item.gi] = true;
        hits.push(item.orig);
        hitCharTotal += item.len;
        if (doMask) {
          var maskSp = "";
          var maskNull = "";
          for (var k = 0; k < item.len; k++) {
            maskSp += " ";
            maskNull += "\u0000";
          }
          if (item.isAscii) {
            workingRaw = workingRaw.split(item.key).join(maskSp);
          } else {
            workingCompact = workingCompact.split(item.key).join(maskNull);
            workingRaw = workingRaw.split(item.key).join(maskSp);
          }
        }
      }
    }
    return {
      hits: hits,
      masked: { raw: workingRaw, compact: workingCompact },
      hitCharTotal: hitCharTotal
    };
  }

  function detectWordStuffing(combinedText, totalHits, hitCharTotal) {
    var txt = String(combinedText || "").trim();
    if (!txt) return false;
    var nonSpace = txt.replace(/[\s\u3000]+/g, "");
    if (nonSpace.length < 16 || totalHits < 4) return false;

    var grammarMatches = nonSpace.match(/(ます|です|した|った|ない|ある|いる|なる|できる|思う|おも|分か|わか|考え|かんがえ|ので|から|けど|けれど|ため|よう|[てにをはがのともへでや、。])/g) || [];
    var grammarPer10 = (grammarMatches.length / nonSpace.length) * 10;

    var tokens = txt.split(/[\s\u3000\/・、,]+/).filter(Boolean);
    var shortTokens = tokens.filter(function (tk) { return tk.length <= 7; }).length;
    var spaceRatio = tokens.length >= 5 ? (shortTokens / tokens.length) : 0;

    var coverage = Math.min(1.5, hitCharTotal / Math.max(1, nonSpace.length));
    if (coverage >= 0.55 && grammarPer10 < 1.15) return true;
    if (spaceRatio >= 0.65 && grammarPer10 < 0.95 && totalHits >= 5) return true;
    return false;
  }

  function loadGrowthHistory() {
    try {
      if (typeof localStorage === "undefined") return {};
      var raw = localStorage.getItem(GROWTH_HIST_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveGrowthHistory(hist) {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(GROWTH_HIST_KEY, JSON.stringify(hist || {}));
    } catch (e) { void e; }
  }

  function clearGrowthHistory() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(GROWTH_HIST_KEY);
    } catch (e) { void e; }
  }

  function pickDeterministicIndex(seedStr, len) {
    if (!len || len <= 1) return 0;
    var h = 0;
    var s = String(seedStr || "");
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h) % len;
  }

  /* P67_5DOMAIN_INQUIRY_LABELS */
  function axisDisplayName(axisKey, tier) {
    var k = String(axisKey || "");
    if (k === "d1" || k === "s3") return "① 課題設定と自律的選択";
    if (k === "d2" || k === "s1") return "② 学習方略の活用と自己調整";
    if (k === "d3" || k === "s2") return "③ 意味理解と「外化」による定着";
    if (k === "d4") return "④ 授業・他者・生活との往還";
    return "⑤ 振り返りとメタ認知";
  }

  // 6. コア拡張評価関数（SL.V14StudyInquiry100 を非破壊ラップ）
  var lastEvaluation = null;

  function installHook() {
    var iq = SL.V14StudyInquiry100;
    if (!iq || typeof iq.evaluateStudyNote !== "function") return false;
    if (iq._p37NextCurriculumHooked) return true;

    var origEvaluate = iq.evaluateStudyNote;
    var origSendSheet = typeof iq.sendRecordToSheetIfConnected === "function" ? iq.sendRecordToSheetIfConnected : null;

    function evaluateNextCurriculum(input) {
      var inp = input || {};
      var base = origEvaluate(inp);

      var gradeNum = base.gradeNum || iq.parseGradeNum(inp.grade);
      var gradeLabel = base.gradeLabel || iq.gradeNumToLabel(gradeNum);
      var subject = LEXICON_V2[base.subject] ? base.subject : (LEXICON_V2[inp.subject] ? inp.subject : "情報・総合・その他");
      var submitMode = base.submitMode || "text";
      var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));

      var attachText = String(inp.attachedText || "").trim();
      var bodyText = String(inp.studyBody || "").trim();
      var qText = String(inp.question || "").trim();
      var dText = String(inp.discovery || "").trim();
      var rText = String(inp.reflection || "").trim();
      var studyMinutes = Math.max(0, parseInt(inp.studyMinutes, 10) || 0);
      var effortTags = Array.isArray(inp.effortTags) ? inp.effortTags : [];
      var combinedText = [attachText, bodyText, qText, dText, rText].filter(Boolean).join(" ");
      var spamFlag = !!base.spamFlag;

      var img = inp.imageMetrics;
      if (!img) {
        var bodyLines = bodyText ? bodyText.split(/\r?\n/).filter(function (s) { return s.trim().length > 0; }).length : 0;
        var hasExample = /[0-9０-９＝=＋+×÷・①②③④1-9\.、。]/.test(bodyText);
        var txtDensity = Math.min(100, Math.round(bodyText.length * 0.72 + (studyMinutes >= 30 ? 18 : (studyMinutes >= 15 ? 10 : 0))));
        var txtStruct = Math.min(100, Math.round(Math.min(40, bodyLines * 10) + (hasExample ? 18 : 0) + effortTags.length * 14 + Math.min(24, combinedText.length / 10)));
        img = {
          isTextMode: true,
          inkRatio: Math.min(95, Math.max(5, Math.round(bodyText.length / 2.2))),
          colorTypes: Math.min(4, 1 + effortTags.length),
          activeBlocks: Math.min(16, Math.max(2, bodyLines * 2 + effortTags.length * 2)),
          densityScore: txtDensity,
          structScore: txtStruct,
          isBlank: combinedText.length < 12,
          isNonNotePhoto: false,
          metaText: base.imgMeta || ""
        };
      }

      var photoFairnessAdjusted = !!(!img.isTextMode && !img.isBlank && !img.isNonNotePhoto &&
        ((img.structScore || 0) >= 55 || (img.colorTypes || 0) >= 3) &&
        combinedText.length < 120);

      var lex = LEXICON_V2[subject] || LEXICON_V2["情報・総合・その他"];
      var emptyRes = { hits: [], masked: { raw: "", compact: "" }, hitCharTotal: 0 };
      var t2Res = spamFlag ? emptyRes : matchGroups(combinedText, lex.tier2, true);
      var t1Res = spamFlag ? emptyRes : matchGroups(t2Res.masked, lex.tier1, false);
      var ownRes = spamFlag ? emptyRes : matchGroups(combinedText, CROSS_CORE.ownSummary, false);
      var structRes = spamFlag ? emptyRes : matchGroups(combinedText, CROSS_CORE.structConnect, false);
      var qRes = spamFlag ? emptyRes : matchGroups(bodyText + " " + qText + " " + dText, CROSS_CORE.questionCore, false);
      var eRes = spamFlag ? emptyRes : matchGroups(bodyText + " " + dText + " " + rText + " " + attachText, CROSS_CORE.evidenceCore, false);
      var aiRes = spamFlag ? emptyRes : matchGroups(combinedText, CROSS_CORE.aiVerify, false);
      var condRes = spamFlag ? emptyRes : matchGroups(combinedText, CROSS_CORE.conditionChange, false);
      var multiRes = spamFlag ? emptyRes : matchGroups(combinedText, CROSS_CORE.multiPerspective, false);

      var srlText = rText + " " + attachText + " " + dText + " " + bodyText + " " + qText;
      var srl1Res = spamFlag ? emptyRes : matchGroups(srlText, CROSS_CORE.srlLayer1, false);
      var srl2Res = spamFlag ? emptyRes : matchGroups(srlText, CROSS_CORE.srlLayer2Select, false);
      var srl3Res = spamFlag ? emptyRes : matchGroups(srlText, CROSS_CORE.srlLayer3Strategy, false);
      var srl4Res = spamFlag ? emptyRes : matchGroups(srlText, CROSS_CORE.srlLayer4Transfer, false);

      var totalHitsForGuard = t2Res.hits.length + t1Res.hits.length + qRes.hits.length + eRes.hits.length + srl1Res.hits.length + srl3Res.hits.length;
      var hitCharsForGuard = t2Res.hitCharTotal + t1Res.hitCharTotal + eRes.hitCharTotal;
      var wordStuffingGuard = !spamFlag && detectWordStuffing(combinedText, totalHitsForGuard, hitCharsForGuard);
      var guardMult = wordStuffingGuard ? 0.5 : 1.0;

      var guardFlags = [];
      if (spamFlag) guardFlags.push("spam");
      if (wordStuffingGuard) guardFlags.push("word_stuffing");

      // 内部互換スコア s1（5領域換算の基底）
      var s1BaseRaw = img.isBlank
        ? 2
        : (img.isNonNotePhoto
          ? 4
          : Math.min(6, Math.round((img.densityScore || 0) / 16)) +
            Math.min(4, (img.colorTypes || 0) + ((img.colorTypes || 0) >= 2 ? 1 : 0)) +
            Math.min(4, Math.round((img.activeBlocks || 0) / 3.5)));
      var s1Base = Math.min(photoFairnessAdjusted ? 14 : 12, s1BaseRaw + (photoFairnessAdjusted ? 2 : 0));
      var s1Own = spamFlag ? 0 : Math.min(7, Math.min(4, Math.floor(combinedText.length / 32)) + Math.min(4, ownRes.hits.length * 2));
      var s1Struct = (spamFlag || wordStuffingGuard) ? 0 : Math.min(6, structRes.hits.length * 2);
      var s1 = Math.max(1, Math.min(25, s1Base + s1Own + s1Struct));

      // 内部互換スコア s2（5領域換算の基底）
      var richDiscLen = dText.length + Math.floor((bodyText.length + attachText.length) * 0.55);
      var s2Tier2 = spamFlag ? 0 : Math.min(15, t2Res.hits.length * 5);
      var s2Tier1 = spamFlag ? 0 : Math.min(10, t1Res.hits.length * 3);
      var s2Lex = Math.round(Math.min(20, s2Tier2 + s2Tier1) * guardMult);
      var s2Elab = (spamFlag || wordStuffingGuard)
        ? 0
        : (richDiscLen >= 20 ? 2 : 0) + (richDiscLen >= 48 ? 2 : 0) + ((qText.length >= 10 || bodyText.length >= 35) && richDiscLen >= 25 ? 1 : 0);
      var s2PhotoComp = (photoFairnessAdjusted && !spamFlag && !wordStuffingGuard && (t1Res.hits.length + t2Res.hits.length >= 1 || dText.length >= 12)) ? 3 : 0;
      var s2 = s2Lex + s2Elab + s2PhotoComp;
      if (s2 === 0 && !img.isBlank && !spamFlag) s2 = 2;
      s2 = Math.max(0, Math.min(25, s2));

      // 内部互換スコア s3（5領域換算の基底）
      var hasQuestionFlow = qRes.hits.length > 0 || qText.length >= 10;
      var hasEvidenceFlow = eRes.hits.length > 0 || multiRes.hits.length > 0;
      var reasoningChain = !spamFlag && !wordStuffingGuard && hasQuestionFlow && hasEvidenceFlow && (dText.length >= 14 || bodyText.length >= 40);
      var s3Q = spamFlag ? 0 : Math.round(Math.min(7, qRes.hits.length * 2.5 + ((qText.length >= 10 || bodyText.length >= 40) ? 2 : 0)) * guardMult);
      var s3E = spamFlag ? 0 : Math.round(Math.min(9, (eRes.hits.length + multiRes.hits.length) * 3 + (richDiscLen >= 30 && !wordStuffingGuard ? 2 : 0)) * guardMult);
      var s3Chain = reasoningChain ? 3 : 0;
      var s3Ai = (!spamFlag && !wordStuffingGuard && aiRes.hits.length > 0) ? 2 : 0;
      var s3Struct = img.isBlank ? 0 : Math.min(4, Math.round((img.structScore || 0) / 22));
      var s3 = Math.max(0, Math.min(25, s3Q + s3E + s3Chain + s3Ai + s3Struct));

      // 内部互換スコア s4（5領域換算の基底）
      var s4L1 = spamFlag ? 0 : Math.min(4, srl1Res.hits.length * 2);
      var s4L2 = (spamFlag || wordStuffingGuard) ? 0 : Math.min(6, srl2Res.hits.length * 3);
      var s4L3 = (spamFlag || wordStuffingGuard) ? 0 : Math.min(8, srl3Res.hits.length * 4);
      var s4L4 = (spamFlag || wordStuffingGuard) ? 0 : Math.min(7, Math.round(srl4Res.hits.length * 3.5) + (rText.length >= 25 && (srl3Res.hits.length + srl4Res.hits.length >= 1) ? 2 : 0));
      var s4Base = s4L1 + s4L2 + s4L3 + s4L4;
      if (s4Base === 0 && !img.isBlank && combinedText.length >= 10 && !spamFlag) s4Base = 2;

      var hist = loadGrowthHistory();
      var prevRec = hist[subject] || null;
      var prevWeakestAxis = prevRec ? prevRec.weakestAxis : "";
      var growthBonus = 0;
      var currentMapPre = { s1: s1, s2: s2, s3: s3, s4: Math.min(25, s4Base) };
      if (!spamFlag && !wordStuffingGuard && prevRec && prevRec.weakestAxis && typeof prevRec.weakestScore === "number") {
        var nowVal = currentMapPre[prevRec.weakestAxis];
        if (typeof nowVal === "number" && (nowVal - prevRec.weakestScore) >= 3) {
          growthBonus = 3;
        }
      }
      var s4 = Math.max(0, Math.min(25, s4Base + growthBonus));

      // 総合ランク・ステージ・報酬
      var rawTotal = s1 + s2 + s3 + s4;
      if (spamFlag) rawTotal = Math.min(15, rawTotal);
      var rank = Math.max(1, Math.min(100, rawTotal));
      var stage = iq.getStageInfo(rank);
      var points = iq.calcPointsForRank(rank);
      var gifts = iq.calcGiftsForRank(rank);

      // 4段階到達ラベル（L1〜L4）
      var advancedKinds = 0;
      if (srl4Res.hits.length > 0) advancedKinds++;
      if (condRes.hits.length > 0) advancedKinds++;
      if (multiRes.hits.length > 0) advancedKinds++;
      if (aiRes.hits.length > 0) advancedKinds++;

      var attainmentCode = "L1";
      if (!spamFlag && !wordStuffingGuard) {
        var hasL3Core = (t2Res.hits.length >= 1) && (reasoningChain || srl3Res.hits.length >= 1 || structRes.hits.length >= 2);
        if (rank >= 83 && hasL3Core && advancedKinds >= 2) {
          attainmentCode = "L4";
        } else if (rank >= 65 && hasL3Core) {
          attainmentCode = "L3";
        } else if (rank >= 40 && s1 >= 10 && s2 >= 12) {
          attainmentCode = "L2";
        }
      }
      var attObj = ATTAINMENT_LEVELS[attainmentCode];
      var attainmentLabelDisplay = iq.toGradeReadableText(
        tier === "low" ? (attObj.code + "：" + attObj.easyTitle) : (attObj.code + "：" + attObj.title),
        gradeNum
      );

      var axisEntries = [
        { key: "s1", score: s1 },
        { key: "s2", score: s2 },
        { key: "s3", score: s3 },
        { key: "s4", score: s4 }
      ].sort(function (a, b) { return a.score - b.score; });
      var weakestAxis = axisEntries[0].key;
      var weakestScore = axisEntries[0].score;

      if (!inp.dryRun && !inp.skipHistorySave && !spamFlag) {
        hist[subject] = {
          weakestAxis: weakestAxis,
          weakestScore: weakestScore,
          rank: rank,
          attainmentLevel: attainmentCode,
          at: Date.now()
        };
        saveGrowthHistory(hist);
      }

      // フィードバック構築（学年別・既習漢字フィルタ適用）
      var subjScaf = SUBJECT_SCAFFOLDS[subject] || SUBJECT_SCAFFOLDS["情報・総合・その他"];
      var evList = [];

      var ev1Raw;
      if (img.isBlank) {
        ev1Raw = tier === "low"
          ? "まだ かきこみが すくないよ。べんきょうした ことを もうすこし くわしく かいてみよう！"
          : "記録が少し短めです。取り組んだ要点や手順を自分の言葉で整理してみましょう。";
      } else if (photoFairnessAdjusted) {
        ev1Raw = tier === "low"
          ? "ノートを " + img.colorTypes + "つの 色や 図で 見やすく まとめていて すばらしいよ！"
          : (tier === "jh"
            ? "ノートの色分け（" + img.colorTypes + "色）と配置構成（構造" + img.structScore + "）が高く評価されました。" + (structRes.hits.length ? ("「" + structRes.hits.slice(0, 2).join("・") + "」の接続も見事です。") : "")
            : "ノートの色分け（" + img.colorTypes + "色）と図表のまとまりがとても分かりやすいよ！" + (structRes.hits.length ? ("「" + structRes.hits.slice(0, 2).join("・") + "」でつなげられているのも強いね。") : ""));
      } else if (structRes.hits.length > 0) {
        ev1Raw = tier === "low"
          ? "「" + structRes.hits.slice(0, 2).join("」「") + "」と まえの べんきょうや ことばを つなげて かけたよ！"
          : (tier === "jh"
            ? "「" + structRes.hits.slice(0, 2).join("」「") + "」を用いて既習事項や論理構造を整理できています。"
            : "「" + structRes.hits.slice(0, 2).join("」「") + "」を使って、学んだことのつながりを構造的にまとめられているよ！");
      } else {
        ev1Raw = tier === "low"
          ? "じぶんの ことばで しっかり " + combinedText.length + "もじ まとめて かけたよ！"
          : (tier === "jh"
            ? "記述（" + combinedText.length + "字）にまとまりがあり、" + (ownRes.hits.length ? ("「" + ownRes.hits.slice(0, 2).join("・") + "」など自分の言葉での整理が確認できます。") : "基礎知識の整理が確認できます。")
            : "学んだ内容を " + combinedText.length + "文字で整理し、要点をわかりやすくまとめられているよ。");
      }
      evList.push({ area: iq.toGradeReadableText(axisDisplayName("s1", tier), gradeNum), score: s1, text: iq.toGradeReadableText(ev1Raw, gradeNum) });

      var ev2Raw;
      if (wordStuffingGuard) {
        ev2Raw = tier === "low"
          ? "だいじな ことばを たくさん しっているね！ことばを つなげて ぶんで かくと もっと つたわるよ。"
          : subject + "の大事な言葉をたくさん知っていますね！言葉をつなげて「〜だから〜だ」と文で説明すると、見方・考え方がさらに伝わるよ。";
      } else if (t2Res.hits.length > 0) {
        ev2Raw = tier === "low"
          ? subject + "の ふかい 見かた（「" + t2Res.hits.slice(0, 3).join("」「") + "」）を つかって かんがえられたよ！"
          : (tier === "jh"
            ? subject + "の中核的な概念（「" + t2Res.hits.slice(0, 3).join("」「") + "」）を軸に統合的に考察できています。"
            : subject + "の深い見方・考え方（「" + t2Res.hits.slice(0, 3).join("」「") + "」）を使ってしっかり考えられているよ！");
      } else if (t1Res.hits.length > 0) {
        ev2Raw = tier === "low"
          ? subject + "の べんきょうで「" + t1Res.hits.slice(0, 3).join("」「") + "」に 気をつけて かけていたよ！"
          : (tier === "jh"
            ? subject + "の基礎視点（「" + t1Res.hits.slice(0, 3).join("」「") + "」）を活かしています。さらに一般化や比較視点へ広げると統合的理解に到達します。"
            : subject + "の見方で「" + t1Res.hits.slice(0, 3).join("」「") + "」に注目して考えられているよ！");
      } else {
        ev2Raw = tier === "low"
          ? "まえに ならった ことと おなじ ところや ちがう ところを くらべて かくと ぐんと よくなるよ！"
          : "「比べたこと」「きまり・関係」など、" + subject + "ならではの視点を1文入れると大きく伸びます。";
      }
      evList.push({ area: iq.toGradeReadableText(axisDisplayName("s2", tier), gradeNum), score: s2, text: iq.toGradeReadableText(ev2Raw, gradeNum) });

      var ev3Parts = [];
      if (wordStuffingGuard) {
        ev3Parts.push(tier === "low" ? "ことばを ならべるだけでなく、わけを 1ぶん で かいてみよう！" : "単語の羅列から一歩進めて、問いと根拠を1つの文でつなげて説明してみよう。");
      } else {
        var qeQuoted = qRes.hits.slice(0, 2).concat(eRes.hits.slice(0, 2));
        if (reasoningChain) {
          ev3Parts.push(tier === "low"
            ? "はてな（とい）と わけ（「" + qeQuoted.join("」「") + "」）が しっかり つながって かけたね！"
            : (tier === "jh"
              ? "問い・仮説から根拠（「" + qeQuoted.join("」「") + "」）へと論理の筋道（論証チェーン）が一貫しています。"
              : "問いに対して「" + qeQuoted.join("」「") + "」と根拠をつなげて説明できているのが強いよ！"));
        } else if (qeQuoted.length > 0) {
          ev3Parts.push(tier === "low"
            ? "「" + qeQuoted.join("」「") + "」と じぶんで ぎもんや わけを かんがえて かけたね！"
            : "「" + qeQuoted.join("」「") + "」を使って、問いや理由を分かりやすく表現できているよ。");
        } else {
          ev3Parts.push(tier === "low"
            ? "「なぜ こうなるのかな？」と じぶんの はてな（？）を 一つ かいてみよう！"
            : "「なぜ〜か？」「〜だから〜といえる」のように問いと根拠をセットで書くと伸びます。");
        }
        if (aiRes.hits.length > 0) {
          ev3Parts.push(tier === "low"
            ? "さらに「" + aiRes.hits[0] + "」と じぶんで たしかめたのも すばらしいよ！"
            : "さらに「" + aiRes.hits[0] + "」と根拠を自ら検証した姿勢（情報・AIリテラシー）も高く評価されました。");
        }
      }
      evList.push({ area: iq.toGradeReadableText(axisDisplayName("s3", tier), gradeNum), score: s3, text: iq.toGradeReadableText(ev3Parts.join(" "), gradeNum) });

      var ev4Parts = [];
      var srlHighlights = srl3Res.hits.slice(0, 2).concat(srl2Res.hits.slice(0, 1)).concat(srl4Res.hits.slice(0, 2));
      if (growthBonus > 0) {
        var prevAxisNm = axisDisplayName(prevWeakestAxis, tier);
        ev4Parts.push(tier === "low"
          ? "まえに アドバイスした「" + prevAxisNm + "」が ぐんと のびたね！（＋3点グロース！）"
          : "前回アドバイスした「" + prevAxisNm + "」をしっかり伸ばせました！（自己調整グロース＋3点！）");
      }
      if (srlHighlights.length > 0 && !wordStuffingGuard) {
        ev4Parts.push(tier === "low"
          ? "「" + srlHighlights.slice(0, 3).join("」「") + "」と じぶんの やりかたや つぎの めあてを ことばに できたよ！"
          : (tier === "jh"
            ? "「" + srlHighlights.slice(0, 3).join("」「") + "」の記述から、主体的な自己選択・学習方略の調整・次への転移が見取れます。"
            : "「" + srlHighlights.slice(0, 3).join("」「") + "」と、自分の学び方の工夫や次へのつながりまで振り返れているよ！"));
      } else if (srl1Res.hits.length > 0) {
        ev4Parts.push(tier === "low"
          ? "「" + srl1Res.hits.slice(0, 2).join("」「") + "」と 気づきが かけたね！つぎは やりかたの くふうも かいてみよう。"
          : "「" + srl1Res.hits.slice(0, 2).join("」「") + "」と気づきを書けました。次は「どんなやり方で工夫したか」を1文足すとさらに伸びます。");
      } else {
        ev4Parts.push(tier === "low"
          ? "さいごに「つぎは これを ためしたい」と 1ぶん かいてみよう！"
          : "「どんなやり方がうまくいったか」「次はどこに活かしたいか」を1文振り返ると自己調整力が高まります。");
      }
      evList.push({ area: iq.toGradeReadableText(axisDisplayName("s4", tier), gradeNum), score: s4, text: iq.toGradeReadableText(ev4Parts.join(" "), gradeNum) });

      var scafPool = (SCAFFOLD_TEMPLATES[weakestAxis] && SCAFFOLD_TEMPLATES[weakestAxis][tier]) || SCAFFOLD_TEMPLATES.s1[tier];
      var scafIdx = pickDeterministicIndex(subject + "|" + combinedText.length + "|" + rank, scafPool.length);
      var scaffoldRaw = (wordStuffingGuard || weakestAxis === "s2")
        ? subjScaf.scaffold[tier]
        : scafPool[scafIdx];
      var scaffoldTemplate = iq.toGradeReadableText(scaffoldRaw, gradeNum);

      var useCrossSeed = (attainmentCode === "L3" || attainmentCode === "L4") && (pickDeterministicIndex(combinedText, 2) === 1);
      var inquirySeedRaw = useCrossSeed ? CROSS_INQUIRY_SEEDS[tier] : subjScaf.seed[tier];
      var inquirySeed = iq.toGradeReadableText(inquirySeedRaw, gradeNum);

      var improvePrefix = tier === "low" ? "【ノートに かける 1ぎょうヒント】" : "【ノートに書ける1行ヒント】";
      var seedPrefix = tier === "low" ? "【つぎの といの たね】" : "【次につながる問いの種】";

      var improveAdvice = iq.toGradeReadableText(
        (wordStuffingGuard
          ? (tier === "low" ? "ことばを つなげて ぶんで かいてみよう！ " : "ことばをつなげて文で説明してみよう！ ")
          : "") + improvePrefix + scaffoldRaw,
        gradeNum
      );
      var challengeAdvice = iq.toGradeReadableText(seedPrefix + inquirySeedRaw, gradeNum);
      var stageTitleDisplay = iq.toGradeReadableText(tier === "low" ? stage.easyTitle : stage.title, gradeNum);

      var memoParts = [attainmentCode + attObj.title];
      if (wordStuffingGuard) memoParts.push("単語羅列ガード発動・文章化支援推奨");
      else if (spamFlag) memoParts.push("入力簡略・丁寧な声かけ推奨");
      else {
        if (t2Res.hits.length) memoParts.push("中核:" + t2Res.hits.slice(0, 2).join("/"));
        if (srl3Res.hits.length) memoParts.push("方略:" + srl3Res.hits[0]);
        if (aiRes.hits.length) memoParts.push("情報検証有");
        if (growthBonus > 0) memoParts.push("前回比成長+" + growthBonus);
        if (memoParts.length === 1) memoParts.push("伸びしろ:" + axisDisplayName(weakestAxis, "mid"));
      }
      var teacherMemo = memoParts.join("｜").slice(0, 60);

      var evidenceSummary =
        "【到達段階:" + attainmentLabelDisplay + "】 " +
        evList.map(function (it) { return "【" + it.area + ":" + it.score + "/" + (it.maxScore || 1000) + "】" + it.text; }).join(" / ") +
        " ｜ " + improveAdvice + " ｜ " + challengeAdvice;

      var result = {
        rank: rank,
        stageNo: stage.no,
        stageLv: stage.lv,
        stageLabel: stage.fullLabel,
        stageTitleDisplay: stageTitleDisplay,
        points: points,
        gifts: gifts,
        scores: { s1: s1, s2: s2, s3: s3, s4: s4 },
        gradeNum: gradeNum,
        gradeLabel: gradeLabel,
        subject: subject,
        spamFlag: spamFlag,
        evidenceItems: evList,
        improveAdvice: improveAdvice,
        challengeAdvice: challengeAdvice,
        evidenceSummary: evidenceSummary,
        imgMeta: base.imgMeta || (img.metaText || ""),
        hash: base.hash,
        submitMode: submitMode,
        contentCombined: base.contentCombined,
        nextCurriculumVer: "p37_v1",
        attainmentLevel: attainmentCode,
        attainmentLabel: attObj.title,
        attainmentLabelDisplay: attainmentLabelDisplay,
        weakestAxis: weakestAxis,
        prevWeakestAxis: prevWeakestAxis,
        growthBonus: growthBonus,
        reasoningChain: reasoningChain,
        wordStuffingGuard: wordStuffingGuard,
        photoFairnessAdjusted: photoFairnessAdjusted,
        guardFlags: guardFlags,
        tier2Hits: t2Res.hits,
        tier1Hits: t1Res.hits,
        structCoreHits: structRes.hits,
        aiVerifyHits: aiRes.hits,
        srlLayerHits: {
          l1: srl1Res.hits,
          l2: srl2Res.hits,
          l3: srl3Res.hits,
          l4: srl4Res.hits
        },
        scaffoldTemplate: scaffoldTemplate,
        inquirySeed: inquirySeed,
        teacherMemo: teacherMemo
      };

      lastEvaluation = result;
      return result;
    }

    iq._origEvaluateStudyNote = origEvaluate;
    iq.evaluateStudyNote = evaluateNextCurriculum;

    if (origSendSheet) {
      iq._origSendRecordToSheetIfConnected = origSendSheet;
      iq.sendRecordToSheetIfConnected = function (payload) {
        var enriched = {};
        if (payload && typeof payload === "object") {
          for (var k in payload) {
            if (Object.prototype.hasOwnProperty.call(payload, k)) enriched[k] = payload[k];
          }
        }
        if (lastEvaluation) {
          if (typeof enriched.attainmentLevel === "undefined") enriched.attainmentLevel = lastEvaluation.attainmentLevel;
          if (typeof enriched.attainmentLabel === "undefined") enriched.attainmentLabel = lastEvaluation.attainmentLabel;
          if (typeof enriched.tier2Keywords === "undefined") enriched.tier2Keywords = (lastEvaluation.tier2Hits || []).slice(0, 6).join("・");
          if (typeof enriched.srlSummary === "undefined") {
            var srlAll = [].concat(lastEvaluation.srlLayerHits.l2 || [], lastEvaluation.srlLayerHits.l3 || [], lastEvaluation.srlLayerHits.l4 || []);
            enriched.srlSummary = srlAll.slice(0, 5).join("・");
          }
          if (typeof enriched.growthBonus === "undefined") enriched.growthBonus = lastEvaluation.growthBonus || 0;
          if (typeof enriched.guardFlags === "undefined") enriched.guardFlags = (lastEvaluation.guardFlags || []).join(",");
          if (typeof enriched.teacherMemo === "undefined") enriched.teacherMemo = lastEvaluation.teacherMemo || "";
          if (typeof enriched.nextCurriculumVer === "undefined") enriched.nextCurriculumVer = "p37_v1";
        }
        return origSendSheet(enriched);
      };
    }

    iq._p37NextCurriculumHooked = true;
    return true;
  }

  installHook();

  SL.V18StudyInquiryNextCurriculum = {
    _ver: 1,
    LEXICON_V2: LEXICON_V2,
    CROSS_CORE: CROSS_CORE,
    ATTAINMENT_LEVELS: ATTAINMENT_LEVELS,
    SCAFFOLD_TEMPLATES: SCAFFOLD_TEMPLATES,
    SUBJECT_SCAFFOLDS: SUBJECT_SCAFFOLDS,
    CROSS_INQUIRY_SEEDS: CROSS_INQUIRY_SEEDS,
    matchGroups: matchGroups,
    detectWordStuffing: detectWordStuffing,
    installHook: installHook,
    getLastEvaluation: function () { return lastEvaluation; },
    getGrowthHistory: loadGrowthHistory,
    clearGrowthHistory: clearGrowthHistory
  };
})();
/* V18_STUDY_INQUIRY_NEXT_CURRICULUM_END */


/* P69_5DOMAIN_1PT_1000_STUDENT_ENGINE */
(function () {
  var g = (typeof window !== "undefined") ? window : globalThis;
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(Number(n || 0)))); }
  function clamp1000(n) { return clamp(n, 0, 1000); }

  function toStudentText(txt) {
    return String(txt || "")
      .replace(/じこちょうせい力|自己調整力/g, "自分で学ぶ力")
      .replace(/メタ認知/g, "ふり返る力")
      .replace(/学習方略/g, "学び方の工夫")
      .replace(/こんきょ/g, "理由")
      .replace(/してん/g, "見方");
  }

  var DEPTHS = [
    "まずは一歩めとして",
    "ポイントを意識しながら",
    "自分なりに工夫しながら",
    "理由やつながりも考えながら",
    "次の学びにも活かせる形で"
  ];
  var AUTOS = [
    "チャレンジできたよ",
    "コツをつかんできたよ",
    "しっかり取り組めているよ",
    "自信をもってできているよ",
    "バッチリ身についているよ"
  ];
  var AUTO_GOALS = [
    "チャレンジするところ",
    "コツをつかむところ",
    "しっかり取り組めるところ",
    "自信をもってできるところ",
    "バッチリ身につくところ"
  ];

  var DOMAIN_SPEC = {
    d1: {
      id: "d1", no: "①", area: "① めあて・課題えらび", teacherArea: "① 課題設定と自律的選択",
      cores: [
        "学習をスタートする", "やる教科を自分で決める", "単元やタイトルを書く", "やるページ・範囲を決める", "今日の量やペースを決める",
        "かかる時間を予想する", "授業でやった所から選ぶ", "前に習った所を見直す", "基礎をたしかめる課題を選ぶ", "くり返し練習する課題を選ぶ",
        "今日のめあてを短く書く", "できるようになりたいことを書く", "苦手な所を見つけて選ぶ", "間違えた問題から課題を作る", "小テストの結果から課題を選ぶ",
        "あいまいな言葉を優先して選ぶ", "課題を選んだ理由を1文で書く", "今の自分に合う難しさに調整する", "基礎と応用をバランスよく組む", "次の授業の予習を自分で組む",
        "疑問から自分の「問い」を立てる", "解く前に予想を立てて書く", "いくつかの候補からベストを選ぶ", "取り組みやすい順番を考える", "前回の記録とつなげて選ぶ",
        "つまずきを直すテーマをしぼる", "くらべる対象を決めて調べる", "条件を変えて発展問題に挑む", "予想をたしかめる課題を作る", "複数の単元をつなげて学ぶ",
        "教科のポイントを意識して選ぶ", "身の回りの疑問を課題にする", "数日分の学習計画を立てる", "テストから逆算して計画する", "弱点をこくふくする作戦を立てる",
        "友だちや先生に聞く前提で組む", "別の解き方や見方にも挑戦する", "他の教科とつなげたテーマを選ぶ", "長い目で追究するテーマを作る", "自分だけの探究テーマを広げる"
      ],
      kwBasic: ["めあて", "目標", "単元", "選んだ", "復習", "予習", "苦手", "テスト", "ワーク", "確認", "挑戦", "範囲", "できるように", "覚える", "直す"],
      kwAdv: ["理由", "なぜ", "どうして", "もし", "予想", "仮説", "比較", "優先", "逆算", "計画", "検証", "探究", "深め", "克服", "焦点", "見通し", "発展", "課題設定"]
    },
    d2: {
      id: "d2", no: "②", area: "② 学び方・ノートの工夫", teacherArea: "② 学習方略の活用と自己調整",
      cores: [
        "ていねいにノートに書く", "余白や見出しを作って書く", "番号や行をそろえて整理する", "大事な言葉に線を引く", "役割を決めて色分けする",
        "箇条書きでスッキリ分ける", "手順を番号順にまとめる", "途中の計算や考え方も書く", "赤ペンで丸つけと直しをする", "間違えた問題を解き直す",
        "終わったあとに見直しをする", "図やイラストをそえて整理する", "表にして見やすくくらべる", "矢印やかこみでつながりを表す", "音読や暗記など合う方法を選ぶ",
        "問題演習とまとめを往復する", "教科にぴったりの学び方を選ぶ", "つまずいた所に印をつける", "教科書やヒントをうまく使う", "集中できる時間配分を工夫する",
        "量とわかりやすさのバランスをとる", "途中で進み具合をチェックする", "合わないやり方を途中で直す", "別の解き方や整理法を試す", "いくつもの工夫を組み合わせる",
        "忘れる前にくり返し復習する", "例題と似た問題をくらべて解く", "大事なポイントをカード等にまとめる", "文章を図や表に言い換えて整理する", "ミスのくせを見つけて対策する",
        "時間を計って本番のように解く", "難しさに合わせてやり方を変える", "全体のつながりを図でまとめる", "複数の資料を見くらべて整理する", "スピードと深さの両方を意識する",
        "自分なりのチェック手順を使う", "状況に合わせて作戦を切り替える", "良いやり方を他の教科にも使う", "集中しやすい環境を自分で整える", "自分にベストな学び方を使いこなす"
      ],
      kwBasic: ["工夫", "色分け", "赤ペン", "図", "表", "グラフ", "箇条書き", "まとめ", "解き直し", "やり直し", "見直し", "手順", "音読", "暗記", "チェック", "整理", "時間", "見やすく"],
      kwAdv: ["別解", "切り替え", "構造", "対比", "分類", "ペース", "配分", "対策", "傾向", "効率", "手順化", "要約", "変換", "照合", "試行", "改善", "調整", "戦略"]
    },
    d3: {
      id: "d3", no: "③", area: "③ 自分の言葉で説明・理解", teacherArea: "③ 意味理解と「外化」による定着",
      cores: [
        "大事な言葉や記号を正しく書く", "公式やルールを正確に確かめる", "ポイントをもれなく書き出す", "手順の意味を確かめながら書く", "丸写しせず自分の言葉で書く",
        "大事な言葉どうしをつなげる", "似ている点を見つけて書く", "ちがう点をくらべて書く", "順番や原因・結果を矢印で表す", "「〜だから」と理由を1文そえる",
        "自分で考えた具体例をそえる", "図や式と文章をセットで説明する", "どこで間違えたかをはっきりさせる", "なぜ間違えたのか原因を書く", "正しい理由に書き直して納得する",
        "教科ならではの視点で考える", "きまりやルールを見つけて書く", "条件が変わるとどうなるか考える", "自分の考えと理由をセットで書く", "データや数字をもとに説明する",
        "いくつかの事実から共通点をまとめる", "きまりを使って分かりやすく説明する", "当てはまらない例外も考える", "難しい言葉をやさしく言い換える", "全体と部分の関係を整理して書く",
        "いくつもの角度から見直す", "筋道を立てて最後まで説明し切る", "別の解き方との共通点を見つける", "一番大事な考え方を中心にまとめる", "学んだ知識をつなげて広げる",
        "思い込みに気づいて考えを直す", "しくみがわかる図やモデルで表す", "習ったルールを別の場面に使う", "いつでも使える形にまとめる", "別の意見も想定して確かめる",
        "前の知識と新しい知識を合体させる", "理由が本当に正しいか確かめる", "読む人に伝わる順番で説明する", "初めての問題にも応用して考える", "誰が読んでも納得できる説明を作る"
      ],
      kwBasic: ["なぜなら", "だから", "つまり", "たとえば", "理由", "根拠", "比べ", "共通", "違い", "きまり", "関係", "特徴", "しくみ", "意味", "要点", "間違い", "原因", "説明"],
      kwAdv: ["言い換え", "法則", "原理", "証明", "構造", "一般化", "因果", "対比", "検証", "反例", "統合", "概念", "本質", "妥当", "多面的", "根拠立て", "論理", "モデル"]
    },
    d4: {
      id: "d4", no: "④", area: "④ 授業・仲間・生活とつなぐ", teacherArea: "④ 授業・他者・生活との往還",
      cores: [
        "授業でやった内容を思い出す", "黒板や授業ノートと見くらべる", "教科書の内容と確かめ合う", "配られたプリントと合わせて学ぶ", "授業で出たキーワードを使う",
        "前の時間の学びとつなげる", "前の学年や単元とつなげて考える", "授業の「？」を家で調べ直す", "分からなかった所を家でスッキリさせる", "小テストのミスを家で直す",
        "次の授業に向けて予習をする", "次の授業で聞きたいことをメモする", "モヤモヤを言葉にして授業へ持っていく", "先生のアドバイスを活かしてみる", "友だちの考え方を参考にして書く",
        "自分と友だちの考えをくらべる", "話し合いで出た意見を整理する", "友だちに説明するつもりで書く", "家族や身近な人に説明してみる", "普段の生活と結びつけて考える",
        "身近な道具や出来事に当てはめる", "自分の体験から具体例を挙げる", "地域や身の回りのこととつなげる", "ニュースや世の中の話とくらべる", "他の教科で習ったこととつなげる",
        "観察や実験・体験と結びつける", "複数の情報をくらべて確かめる", "調べた情報が正しいか見きわめる", "授業の問いを家で深く考え直す", "家での発見を授業で発表する準備をする",
        "話し合いで深めたいポイントをしぼる", "いろんな人の立場で考え直す", "社会の課題と学習をつなげて考える", "実生活の判断に学びを活かす", "仲間と共有できるまとめを作る",
        "授業と家庭学習のサイクルを回す", "学校の学びと生活の知恵を合わせる", "みんなとの話し合いを広げる種を作る", "社会や未来の課題に学びを活かす", "学びを世界や自分の未来とつなげる"
      ],
      kwBasic: ["授業", "学校", "黒板", "教科書", "プリント", "小テスト", "習った", "前の単元", "友達", "先生", "質問", "家族", "生活", "身近", "普段", "モヤモヤ"],
      kwAdv: ["グループ", "発表", "対話", "相談", "ニュース", "社会", "地域", "実際", "体験", "他教科", "横断", "還流", "共有", "視点", "将来", "議論", "検証", "活用"]
    },
    d5: {
      id: "d5", no: "⑤", area: "⑤ ふり返り・次の一手", teacherArea: "⑤ 振り返りとメタ認知",
      cores: [
        "今日やったことを記録する", "やってみた感想を素直に書く", "できた所を具体的に書く", "分かった言葉や手順を確かめる", "難しかった所を正直に書く",
        "まだあいまいな所をはっきりさせる", "どれくらい分かったか自己チェックする", "集中できたか・ペースをふり返る", "どこで止まったかピンポイントで書く", "なぜつまずいたか原因を考える",
        "学ぶ前と後の考えの変化を書く", "「最初は〜だったけど〜と分かった」と書く", "新しい気づきや発見を言葉にする", "自分の得意なやり方に気づく", "使ったやり方が合っていたか考える",
        "時間に対してうまく進んだかふり返る", "うまくいった理由を言葉にする", "うまくいかなかった理由を整理する", "次はどう直すか1文で書く", "明日すぐ試せる次の一手を決める",
        "残った疑問を次の課題に変える", "分かったつもりと実際のズレに気づく", "自分がしやすいミスのパターンを知る", "前のノートとくらべて成長を感じる", "伸びた理由を自分で分析する",
        "来週の作戦にふり返りを活かす", "他の単元や教科への活かし方を書く", "目標と結果をくらべて見直す", "勉強の流れ全体を落ち着いて見直す", "やる気や気分の変化にも目を向ける",
        "うまくいかない時の立て直し方を決める", "何回も試しながらやり方を磨く", "自分なりの「学びのコツ」を見つける", "大きな目標に対して今の位置を知る", "自分で計画を直すサイクルを作る",
        "先生や友だちの助言を取り入れる", "自分の問いが良かったか見直す", "自分の考え方のくせに気づく", "学び方そのものをどんどん進化させる", "自分の学びを自在にレベルアップさせる"
      ],
      kwBasic: ["分かった", "わかった", "できた", "難しかった", "あいまい", "気づいた", "反省", "次は", "つぎは", "明日", "今度", "振り返り", "ふり返り", "がんばった"],
      kwAdv: ["最初", "変わった", "変容", "原因", "要因", "分析", "効果", "有効", "活かす", "試したい", "見直したい", "成長", "伸び", "傾向", "作戦", "客観", "俯瞰", "更新"]
    }
  };

  var DOMAIN_IDS = ["d1", "d2", "d3", "d4", "d5"];

  function getDomain1000Criterion(domainId, score) {
    var spec = DOMAIN_SPEC[domainId] || DOMAIN_SPEC.d1;
    var sc = clamp1000(score);
    if (sc === 0) {
      var zeroBody = "まだ記録がありません。まずは1行・1問から書いてみよう！";
      var zeroNextLabel = "つぎの＋1点（Lv.1）";
      var zeroNextBody = "「" + spec.cores[0] + "」からスタートしよう！";
      return {
        domainId: spec.id,
        area: spec.area,
        teacherArea: spec.teacherArea,
        score: 0,
        maxScore: 1000,
        levelNo: 0,
        stepCode: "Lv.0 / 1000",
        criterionBody: zeroBody,
        criterion: "【Lv.0 / 1000】\n" + zeroBody,
        nextStepLabel: zeroNextLabel,
        nextStepBody: zeroNextBody,
        nextStep: zeroNextLabel + "\n" + zeroNextBody
      };
    }
    var z = sc - 1;
    var coreIdx = Math.floor(z / 25);
    var depthIdx = Math.floor((z % 25) / 5);
    var autoIdx = z % 5;

    var core = spec.cores[coreIdx];
    var depth = DEPTHS[depthIdx];
    var auto = AUTOS[autoIdx];
    var criterionBody = "「" + core + "」について、" + depth + "、" + auto + "！";
    var criterion = "【Lv." + sc + " / 1000】\n" + criterionBody;

    var nextStepLabel = "";
    var nextStepBody = "";
    if (sc < 1000) {
      var nz = sc;
      var nc = Math.floor(nz / 25);
      var nd = Math.floor((nz % 25) / 5);
      var na = nz % 5;
      var nCore = spec.cores[nc];
      nextStepLabel = "つぎの＋1点（Lv." + (sc + 1) + "）";
      nextStepBody = nc !== coreIdx
        ? ("次は「" + nCore + "」にチャレンジしてみよう！")
        : (nd !== depthIdx
          ? ("「" + nCore + "」を、" + DEPTHS[nd] + "やってみよう！")
          : ("「" + nCore + "」を、" + AUTO_GOALS[na] + "まで高めよう！"));
    } else {
      nextStepLabel = "最高レベル（Lv.1000）達成！";
      nextStepBody = "この力を他の単元や友だちとの学びにも活かそう！";
    }

    return {
      domainId: spec.id,
      area: spec.area,
      teacherArea: spec.teacherArea,
      score: sc,
      maxScore: 1000,
      levelNo: sc,
      coreIndex: coreIdx + 1,
      depthIndex: depthIdx + 1,
      autonomyIndex: autoIdx + 1,
      stepCode: "Lv." + sc + " / 1000",
      criterionBody: criterionBody,
      criterion: criterion,
      nextStepLabel: nextStepLabel,
      nextStepBody: nextStepBody,
      nextStep: nextStepLabel + "\n" + nextStepBody
    };
  }

  function listDomain1000Criteria(domainId, fromStep, toStep) {
    var f = clamp(fromStep == null ? 1 : fromStep, 1, 1000);
    var t = clamp(toStep == null ? 1000 : toStep, f, 1000);
    var arr = [];
    for (var i = f; i <= t; i++) arr.push(getDomain1000Criterion(domainId, i));
    return arr;
  }

  function findHits(text, list) {
    if (!text) return [];
    var hits = [];
    for (var i = 0; i < list.length; i++) {
      if (text.indexOf(list[i]) >= 0) hits.push(list[i]);
    }
    return hits;
  }

  function countRegex(text, re) {
    if (!text) return 0;
    var m = text.match(re);
    return m ? m.length : 0;
  }

  function extractReflectionFromAttachment(attachText) {
    if (!attachText) return "";
    var raw = String(attachText).trim();
    if (!raw) return "";
    var headMatch = raw.match(/(?:振り返り|ふり返り|次の一手|つぎの一手|反省と改善|感想・まとめ|感想|まとめ)[:：\s\n]+([\s\S]{6,600})/);
    if (headMatch && headMatch[1]) {
      return headMatch[1].trim().slice(0, 400);
    }
    var parts = raw.split(/[。！？!?\n]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var reflKws = DOMAIN_SPEC.d5.kwBasic.concat(DOMAIN_SPEC.d5.kwAdv);
    var matched = parts.filter(function (sent) {
      for (var i = 0; i < reflKws.length; i++) {
        if (sent.indexOf(reflKws[i]) >= 0) return true;
      }
      return false;
    });
    return matched.join("。").slice(0, 400);
  }

  var REFL_GUIDE_STORE_KEY = "sl_p71_refl_guide_343x6_v1";

  var REFL_SUBJECT_TOPICS = {
    ja: "文章のつながりや言葉の意味",
    math: "途中の式や図・グラフの関係",
    sci: "予想と実験・観察の結果",
    soc: "資料や時代・地域のつながり",
    en: "単語の語順や英語の表現",
    music: "リズムや強弱・音の重なり",
    art: "色づかいや形・構図の工夫",
    pe: "動きのコツやフォーム・作戦",
    tech: "道具やしくみ・設計の手順",
    home: "くらしの段取りや選び方のコツ",
    other: "大事なポイントや全体の流れ"
  };

  // 6切り口 × (7きっかけ × 7気づき × 7次の一手 = 343通り/切り口、計2,058通り・完全重複ゼロ)
  var REFL_ANGLE_BANKS = [
    {
      name: "気づき・納得",
      a: [
        "{T}をじっくり見直したら",
        "{T}を自分の言葉で整理してみたら",
        "最初は少しむずかしく感じた{T}も、順番にたどったら",
        "{T}をメモに書き出しながら考えたら",
        "あいまいだった{T}をもう1回たしかめたら",
        "{T}の大切な所に印をつけて考えたら",
        "{T}をゆっくり言葉にして確かめたら"
      ],
      b: [
        "「なるほど、こういうことか！」とスッキリ納得できた",
        "今までモヤモヤしていた理由がはっきり見えた",
        "大事なポイントが頭の中でしっかりつながった",
        "どうしてそうなるのか、しくみがよく分かった",
        "前よりずっとスムーズに理解できるようになった",
        "見落としていた大切なきまりに気づくことができた",
        "自分の言葉で説明できそうな手ごたえがつかめた"
      ],
      c: [
        "次は似た問題や場面でも同じ見方で挑戦してみたい",
        "次は今日つかんだコツを使って自力で解いてみたい",
        "次は友だちや家族にも分かりやすく説明してみたい",
        "次はノートを見ずに思い出せるか試してみたい",
        "次は少し発展した内容にもチャレンジしてみよう",
        "次は今日の発見をノートの大事なページに残しておこう",
        "次は別の単元でもこの考え方が使えるか確かめたい"
      ]
    },
    {
      name: "つまずき・直し",
      a: [
        "{T}でつまずいた所をそのままにせず見直したら",
        "{T}のまちがえた箇所を赤ペンで直してみたら",
        "途中で手が止まった{T}を1つずつ分解して考えたら",
        "{T}で迷った所を教科書やノートと見比べたら",
        "{T}のミスを落ち着いてたしかめ直したら",
        "うまくいかなかった{T}のやり方を変えて試したら",
        "苦手意識があった{T}を基本からやり直してみたら"
      ],
      b: [
        "どこで勘ちがいしていたのか原因がはっきり分かった",
        "自分がやりがちなミスのくせに気づくことができた",
        "正しい手順と自分のやり方のちがいが見えてきた",
        "「ここで気をつければいいんだ」と直し方のコツをつかめた",
        "あいまいだった部分がスッキリ整理できて安心した",
        "まちがいが成長のヒントになることを実感できた",
        "前よりも落ち着いて正しく進められるようになった"
      ],
      c: [
        "次は同じミスを防ぐために途中の確認をていねいにしよう",
        "次は明日もう1回だけ同じ所を解き直して定着させたい",
        "次はつまずきやすい所に印をつけて見返せるようにしよう",
        "次はあわてずに1ステップずつチェックしながら進めたい",
        "次は直したポイントを自分の言葉で1行メモしておこう",
        "次は苦手な所から先に少しだけ取り組む作戦を試したい",
        "次はテスト前にもう一度この直しページを見直そう"
      ]
    },
    {
      name: "くらべた・つながり",
      a: [
        "前に習った内容と今日の{T}を並べてくらべたら",
        "似ている例とちがう例で{T}を見くらべてみたら",
        "授業で聞いたことと今日の{T}をつなげて考えたら",
        "身近な生活の出来事と{T}を結びつけてみたら",
        "いくつかの場面で{T}がどう変わるかくらべてみたら",
        "別の問題や資料と今日の{T}を照らし合わせてみたら",
        "最初と最後の変化に注目して{T}をくらべてみたら"
      ],
      b: [
        "共通しているきまりとちがう点がはっきり見えた",
        "バラバラだった知識が1本の線でつながった気がした",
        "「前の学びがここに活きている！」と新しい発見があった",
        "くらべることで特徴や理由がぐっと分かりやすくなった",
        "身の回りのこととも関係していると気づいて面白かった",
        "1つだけ見ていたときより広い見方でとらえられた",
        "条件が変わると結果がどう動くのかイメージできた"
      ],
      c: [
        "次は別の単元や教科とのつながりも探してみたい",
        "次は共通点とちがいを表や図にまとめてみたい",
        "次はニュースや普段のくらしの中でも似た例を見つけてみたい",
        "次はもう1つ別の角度からくらべて考えを深めたい",
        "次は友だちの見方と自分の見方をくらべてみたいな",
        "次はつながりが一目でわかるように矢印でつないでみよう",
        "次は前の学年の知識とも結びつけられるか確かめたい"
      ]
    },
    {
      name: "工夫の効果",
      a: [
        "{T}を色分けや下線で目立たせてまとめてみたら",
        "{T}を図や表・矢印を使って整理してみたら",
        "{T}を箇条書きや番号つきでスッキリ分けて書いたら",
        "{T}を声に出して読んだり書き出したりして工夫したら",
        "見出しや余白を意識して{T}をていねいに書いたら",
        "{T}の大事なポイントだけ短くまとめ直してみたら",
        "時間を決めて集中しながら{T}に取り組んでみたら"
      ],
      b: [
        "頭の中がスッキリ整理されて見返しやすくなった",
        "大事な所が一目で分かるようになって覚えやすかった",
        "いつもより集中が続いてサクサク進めることができた",
        "ただ読むだけのときより内容がしっかり残る感じがした",
        "自分に合ったやり方を見つけるヒントになった",
        "見やすく工夫すると考える力も上がることに気づいた",
        "あとから復習するときにもすぐ思い出せそうだと感じた"
      ],
      c: [
        "次はこのやり方をほかの単元や教科でも使ってみよう",
        "次はさらにもう1つ新しい工夫を組み合わせて試したい",
        "次は色や記号のルールを決めてもっと見やすくしたい",
        "次は図とひとこと説明をセットにしてまとめてみよう",
        "次は自分なりの「お気に入り勉強法」として続けたい",
        "次は今日うまくいったペース配分を明日も活かしてみよう",
        "次はノートの使い方を友だちのよい工夫とも比べてみたい"
      ]
    },
    {
      name: "授業への疑問",
      a: [
        "{T}を自分でじっくり考えているうちに",
        "{T}のノートをまとめ直している途中で",
        "今日の{T}を授業の内容と思い出しながら進めたら",
        "{T}の理由をもう一歩深くたしかめようとしたら",
        "{T}の別のパターンも当てはまるか考えてみたら",
        "{T}を身の回りの場面に当てはめて想像してみたら",
        "{T}の大切なポイントを整理しているときに"
      ],
      b: [
        "「なぜこうなるんだろう？」と気になる疑問が出てきた",
        "「条件を変えたらどうなるのかな？」と新しい問いが浮かんだ",
        "「別の方法でも同じ結果になるのかな？」と確かめたくなった",
        "「ここが少しモヤモヤするな」というポイントに気づけた",
        "「もっと詳しく知りたい！」と思うテーマが見つかった",
        "「例外はあるのかな？」と一歩踏み込んだ疑問が生まれた",
        "「みんなはどう考えるんだろう？」と意見を聞いてみたくなった"
      ],
      c: [
        "次の授業で先生や友だちに質問してスッキリさせたい",
        "次の授業の話し合いでこの疑問をみんなと共有してみたい",
        "明日の授業のめあてとしてこのモヤモヤを持っていこう",
        "次は自分なりの予想を立ててから資料で調べてみたい",
        "次は教科書の別のページや資料も見て確かめてみよう",
        "次の授業で聞きのがさないようにノートに「？」マークをつけておこう",
        "次はまず3分だけ自分で予想を書いてから授業に臨みたい"
      ]
    },
    {
      name: "次の一手・作戦",
      a: [
        "今日の{T}に取り組んでみて手ごたえをふり返ったら",
        "{T}のできた所とまだ不安な所を分けて整理したら",
        "今日の{T}にかかった時間と進み具合をチェックしたら",
        "{T}の基礎と応用のバランスを自分でたしかめたら",
        "前回のノートと今日の{T}をくらべてふり返ったら",
        "{T}の目標に対して今の自分の位置を確かめてみたら",
        "今日の{T}で集中できた場面と迷った場面を見直したら"
      ],
      b: [
        "今できている強みと、これから伸ばしたい所がはっきりした",
        "次に何を優先して練習すればいいか作戦が見えてきた",
        "少しずつ力がついてきている自分の成長を感じられた",
        "無理なく続けられそうな自分なりのペースがつかめた",
        "テストや次の授業に向けて準備すべきポイントがしぼれた",
        "次はどこに時間をかけると効果的か判断できた",
        "自分から計画を立てて進める楽しさに気づくことができた"
      ],
      c: [
        "明日はまず最初の5分で今日の復習をしてから始めよう",
        "次はスタート前に「今日のめあて」を1文書いてから挑みたい",
        "次は時間を計って集中タイムを作る作戦を試してみよう",
        "次はできるようになったことを活かして応用1問に挑戦したい",
        "次は週末に今週のノートを見返して弱点をチェックしよう",
        "次は前回の自分より1歩だけ丁寧なまとめを目標にしたい",
        "次は今日の作戦がうまくいったか明日もふり返ってみよう"
      ]
    }
  ];

  var REFL_INVITES = [
    "長く書かなくても大丈夫。まずは1文だけ書いてみるところから、気楽にためしてみよう！",
    "完璧な文章じゃなくてOK！「おっ、分かった」と思ったことを1行メモするだけでも立派なふり返りだよ。",
    "最後に30秒だけ立ち止まって1文のこしておくと、今日のがんばりが自分の力としてしっかり残るよ。",
    "うまくいったことでも、まだモヤモヤしていることでも大歓迎！素直なひとことから始めてみよう。",
    "書けそうな日だけでも大丈夫。まずは下の例をヒントに、1文だけまねして書いてみよう！",
    "今日の学びを自分の言葉で1行しめくくると、気持ちよく勉強を終えられるよ。"
  ];

  var REFL_INVITES_ATTACH = [
    "資料の中に書いているときは、STEP 4 の「資料の中に書いている」チェックを入れるとそのまま評価されるよ！まだ書いていないときは、次から1文だけためしてみよう。",
    "ノート写真やファイルに書いているなら STEP 4 のチェックONでOK！もし書きそびれていたら、最後に1文そえるだけで今日の学びがぐっと活きるよ。",
    "資料にふり返りがある場合はチェックを入れると資料をもとに評価されるよ！まだこれからなら、次はノートのすみに1行だけ書いてみよう。",
    "添付資料に書いてあるときはチェックを忘れずにね！まだ書いていないときは、STEP 4 にひとこと足すだけでも自分の成長が見えやすくなるよ。",
    "資料の中に書いていればチェックONで反映されるよ！これから挑戦するなら、下の例をヒントに1文だけ書いてみるところから始めよう。",
    "写真やファイルの中にふり返りを書いたらチェックを入れよう！まだ書いていない日でも、まずは1行メモから気楽にためしてみてね。"
  ];

  var REFL_BENEFITS = [
    "①「分かった所」と「まだ不安な所」がはっきりして、テスト前の見直しがぐっとラクになるよ。②自分の言葉で思い出すことで記憶に残りやすくなるよ。",
    "自分の言葉で1文まとめると、ただ読むだけより忘れにくくなるよ！さらに「次にやること」が決まるから、明日のスタートも迷わず速くなるよ。",
    "「最初できなくて、今はできるようになったこと」を書き残すと、自分の成長が目に見えてやる気がアップするよ！",
    "まだあいまいな所やモヤモヤを1文書いておくと、次の授業で「ここを聞こう！」と狙いが定まって授業がぐっと分かりやすくなるよ。",
    "「どのやり方がうまくいったか」をメモしておくと、自分にぴったりの勉強法がたまって、ほかの教科やテスト勉強にも活かせるようになるよ！",
    "ふり返りノートは「未来の自分へのヒント集」になるよ。見返したときに10秒で思い出せて、復習の時間がぐっと短くなるよ！",
    "「なぜ間違えたか」「どう直したか」を1文のこしておくと、次に似た問題が出たときに同じミスを防ぎやすくなるよ！",
    "家庭学習で見つけた気づきや疑問を1文書いておくと、友だちとの話し合いや発表のときに自信をもって伝えられるようになるよ！",
    "その日の学びを1文にまとめる練習を続けると、文章でわかりやすく説明する力やまとめる力も自然とアップしていくよ！",
    "「今日はここまでできた！」と言葉にして終えると、達成感が生まれて次の日の勉強にも前向きに取りかかりやすくなるよ！",
    "自分の言葉で理由を書き残しておくと、少し時間がたってから似た問題に出会ったときも「あ、あのときのやつだ！」と思い出しやすくなるよ！",
    "毎回の1行ふり返りがたまると、学期末やテスト前に自分がどれだけ積み上げてきたかが一目でわかって大きな自信になるよ！"
  ];

  function resolveReflSubjectKey(subject) {
    var s = String(subject || "");
    if (s.indexOf("国語") >= 0) return "ja";
    if (s.indexOf("算") >= 0 || s.indexOf("数") >= 0) return "math";
    if (s.indexOf("理") >= 0) return "sci";
    if (s.indexOf("社") >= 0) return "soc";
    if (s.indexOf("英") >= 0 || s.indexOf("外国") >= 0) return "en";
    if (s.indexOf("音") >= 0) return "music";
    if (s.indexOf("美") >= 0 || s.indexOf("図工") >= 0 || s.indexOf("図画") >= 0) return "art";
    if (s.indexOf("体") >= 0 || s.indexOf("保") >= 0) return "pe";
    if (s.indexOf("技") >= 0) return "tech";
    if ((s.indexOf("家庭") >= 0 && s !== "家庭学習") || s === "家") return "home";
    return "other";
  }

  function composeReflAngleComment(angleIdx, variantIdx, subjKey) {
    var aIdx = ((Number(angleIdx || 0) % REFL_ANGLE_BANKS.length) + REFL_ANGLE_BANKS.length) % REFL_ANGLE_BANKS.length;
    var bank = REFL_ANGLE_BANKS[aIdx];
    var total = bank.a.length * bank.b.length * bank.c.length; // 7*7*7 = 343
    var v = ((Number(variantIdx || 0) % total) + total) % total;
    var iA = Math.floor(v / (bank.b.length * bank.c.length));
    var iB = Math.floor((v % (bank.b.length * bank.c.length)) / bank.c.length);
    var iC = v % bank.c.length;
    var topicPhrase = REFL_SUBJECT_TOPICS[subjKey] || REFL_SUBJECT_TOPICS.other;
    var partA = bank.a[iA].replace(/\{T\}/g, topicPhrase);
    return {
      angleIdx: aIdx,
      angleName: bank.name,
      variantNo: v + 1,
      variantTotal: total,
      quote: "「" + partA + "、" + bank.b[iB] + "。" + bank.c[iC] + "」"
    };
  }

  function listReflAngleComments(angleIdx, subject) {
    var aIdx = ((Number(angleIdx || 0) % REFL_ANGLE_BANKS.length) + REFL_ANGLE_BANKS.length) % REFL_ANGLE_BANKS.length;
    var bank = REFL_ANGLE_BANKS[aIdx];
    var total = bank.a.length * bank.b.length * bank.c.length;
    var subjKey = resolveReflSubjectKey(subject);
    var out = [];
    for (var i = 0; i < total; i++) out.push(composeReflAngleComment(aIdx, i, subjKey));
    return out;
  }

  g.__SL_LIST_REFL_ANGLE_COMMENTS__ = listReflAngleComments;

  function loadReflGuideHist() {
    var mem = g.__SL_REFL_GUIDE_HIST__;
    if (mem && typeof mem === "object" && Array.isArray(mem.angleCursors)) return mem;
    var init = { seq: 0, lastAngles: [], angleCursors: [0, 0, 0, 0, 0, 0], ben: [], inv: [] };
    try {
      if (g.localStorage && typeof g.localStorage.getItem === "function") {
        var raw = g.localStorage.getItem(REFL_GUIDE_STORE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            init.seq = Number(parsed.seq || 0);
            init.lastAngles = Array.isArray(parsed.lastAngles) ? parsed.lastAngles.slice(-6) : [];
            if (Array.isArray(parsed.angleCursors) && parsed.angleCursors.length === 6) {
              init.angleCursors = parsed.angleCursors.map(function (n) { return Math.max(0, Math.floor(Number(n || 0))); });
            }
            init.ben = Array.isArray(parsed.ben) ? parsed.ben.slice(-11) : [];
            init.inv = Array.isArray(parsed.inv) ? parsed.inv.slice(-5) : [];
          }
        }
      }
    } catch (e) { void e; }
    g.__SL_REFL_GUIDE_HIST__ = init;
    return init;
  }

  function saveReflGuideHist(hist) {
    g.__SL_REFL_GUIDE_HIST__ = hist;
    try {
      if (g.localStorage && typeof g.localStorage.setItem === "function") {
        g.localStorage.setItem(REFL_GUIDE_STORE_KEY, JSON.stringify({
          seq: hist.seq,
          lastAngles: hist.lastAngles.slice(-6),
          angleCursors: hist.angleCursors.slice(0, 6),
          ben: hist.ben.slice(-11),
          inv: hist.inv.slice(-5)
        }));
      }
    } catch (e) { void e; }
  }

  function pickNonRepeatingIdx(len, recentList, preferredOrder) {
    var order = Array.isArray(preferredOrder) ? preferredOrder : [];
    for (var i = 0; i < order.length; i++) {
      var idx = ((order[i] % len) + len) % len;
      if (recentList.indexOf(idx) < 0) return idx;
    }
    var last = recentList.length ? recentList[recentList.length - 1] : -1;
    for (var k = 0; k < len; k++) {
      var cand = (last + 1 + k) % len;
      if (cand !== last) return cand;
    }
    return 0;
  }

  function buildTodayReflectionGuide(inp, scored) {
    var subject = String((inp && inp.subject) || "").trim();
    var unit = String((inp && (inp.unit || inp.title)) || "").trim();
    var tags = Array.isArray(inp && inp.effortTags) ? inp.effortTags : [];
    var subjKey = resolveReflSubjectKey(subject);
    var hist = loadReflGuideHist();
    hist.seq = (hist.seq || 0) + 1;

    var hits = (scored && scored.hits) ? scored.hits : {};
    var allHits = []
      .concat(hits.d2 || [], hits.d3 || [], hits.d4 || [], hits.d1 || [])
      .filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    var imgColors = Number((scored && scored.imgMeta && scored.imgMeta.colors) || 0);
    var imgStruct = Number((scored && scored.imgMeta && scored.imgMeta.struct) || 0);

    var prefAngles = [];
    if (tags.indexOf("まちがい直し") >= 0) prefAngles.push(1);
    if (imgColors >= 2 || imgStruct >= 55 || tags.indexOf("例・式・図で整理") >= 0) prefAngles.push(3);
    if ((hits.d4 && hits.d4.length > 0) || (hits.d3 && hits.d3.indexOf("比べ") >= 0)) prefAngles.push(2);
    if (hits.d1 && (hits.d1.indexOf("なぜ") >= 0 || hits.d1.indexOf("どうして") >= 0)) prefAngles.push(4);
    var seed = hist.seq + unit.length + subject.length + allHits.length + imgStruct;
    for (var p = 0; p < REFL_ANGLE_BANKS.length; p++) {
      prefAngles.push((seed + p) % REFL_ANGLE_BANKS.length);
    }

    var angleIdx = pickNonRepeatingIdx(REFL_ANGLE_BANKS.length, hist.lastAngles.slice(-5), prefAngles);
    // 343(=7^3)と互いに素な137で全343通りを重複ゼロかつ3パーツ同時変化で巡回
    var cursor = hist.angleCursors[angleIdx] || 0;
    var variantIdx = ((cursor * 137) + (angleIdx * 43)) % 343;
    hist.angleCursors[angleIdx] = (cursor + 1) % 343;
    hist.lastAngles.push(angleIdx);

    var benPref = [];
    for (var b = 0; b < REFL_BENEFITS.length; b++) benPref.push((hist.seq * 5 + b) % REFL_BENEFITS.length);
    var benIdx = pickNonRepeatingIdx(REFL_BENEFITS.length, hist.ben.slice(-(REFL_BENEFITS.length - 1)), benPref);

    var isAttach = !!(scored && scored.reflSource === "none_with_attach");
    var invPool = isAttach ? REFL_INVITES_ATTACH : REFL_INVITES;
    var invPref = [];
    for (var v = 0; v < invPool.length; v++) invPref.push((hist.seq + v) % invPool.length);
    var invIdx = pickNonRepeatingIdx(invPool.length, hist.inv.slice(-(invPool.length - 1)), invPref);

    hist.ben.push(benIdx);
    hist.inv.push(invIdx);
    saveReflGuideHist(hist);

    var composed = composeReflAngleComment(angleIdx, variantIdx, subjKey);
    var topicLabel = unit ? ("「" + unit + "」") : (subject ? ("「" + subject + "」の学習") : "今日の家庭学習");
    var featureHint = "";
    if (allHits.length > 0) {
      featureHint = "（「" + allHits.slice(0, 2).join("・") + "」の取り組み）";
    } else if (tags.length > 0) {
      featureHint = "（" + tags[0] + "）";
    } else if (imgColors >= 2) {
      featureHint = "（" + imgColors + "色の色分けノート）";
    } else if (imgStruct >= 55) {
      featureHint = "（見やすく整理したノート）";
    }

    var example = "【切り口：" + composed.angleName + "】今日の" + topicLabel + featureHint + "なら、たとえば" + composed.quote + "のように1文書くだけでOK！";
    return {
      invite: invPool[invIdx],
      example: example,
      benefit: REFL_BENEFITS[benIdx],
      angleIdx: angleIdx,
      angleName: composed.angleName,
      variantNo: composed.variantNo,
      variantTotal: composed.variantTotal,
      variantId: subjKey + ":a" + angleIdx + ":v" + composed.variantNo + ":b" + benIdx + ":i" + invIdx
    };
  }

  var DOMAIN_GUIDE_STORE_KEY = "sl_p74_domain14_guide_343x4_v1";

  // ①〜④各領域 × (7×7×7 = 343通り/領域、計1,372通り・完全重複ゼロ・全10教科語彙連動)
  var DOMAIN14_EXAMPLE_BANKS = {
    d1: {
      angleName: "めあて・課題えらび",
      a: [
        "前回の授業で少しあいまいだった{T}を確かめたくて",
        "テストや小テストに向けて{T}の力を伸ばしたくて",
        "「どうしてそうなるんだろう？」と気になった{T}を調べたくて",
        "苦手な{T}を今のうちにスッキリさせておきたくて",
        "次の授業がもっと分かりやすくなるように{T}を予習したくて",
        "前に習った内容と今日の{T}のつながりを確かめたくて",
        "自分のペースでじっくり{T}の基本を固めたくて"
      ],
      b: [
        "今日は教科書の基本問題から3問にしぼって選んだ",
        "今日はワークの間違えやすいページを重点的に選んだ",
        "今日は大事な言葉と例をノート1ページにまとめる課題にした",
        "今日は基礎の確認2問とチャレンジ問題1問のセットにした",
        "今日は時間を20分と決めて集中できる量にしぼった",
        "今日は前回のノートと見比べながら解き直す課題にした",
        "今日はまず自分で予想を立ててから確かめる課題にした"
      ],
      c: [
        "終わるまでに「なぜそうなるか」を1文で言えるようにしたい",
        "見ないで自力で解けるようになることをめあてにする",
        "大事なポイントを自分の言葉で3行にまとめるのを目標にする",
        "つまずいた理由を見つけて次につなげることをめあてにする",
        "迷った所を1つハッキリさせて次の授業に持っていきたい",
        "スピードより「なるほど！」と納得することを大事にして取り組む",
        "昨日の自分より1つでも分かりやすく整理するのを目標にする"
      ]
    },
    d2: {
      angleName: "学び方・ノートの工夫",
      a: [
        "{T}をまとめるとき、大事な言葉は赤・気づきは青のように色のルールを決めて",
        "{T}の流れが一目で分かるように、矢印やかこみ線を使って",
        "{T}の共通点とちがいが見やすいように、左右に並べる表を作って",
        "{T}で迷いやすい手順を①②③と番号つきで分けて",
        "{T}の途中の考え方や式も消さずに残しながら",
        "あとで見返しやすいように見出しと余白を広めにとって",
        "{T}を図や簡単なイラストと言葉をセットにして"
      ],
      b: [
        "1ステップごとにチェックしながらていねいに整理した",
        "間違えた所は赤ペンで正しい理由まで書き込んで直した",
        "声に出して確かめながら大事な所をノートに書き出した",
        "つまずいた所に「？」マークをつけて見直せるようにした",
        "時間を計って集中タイムを作り、終わってから見直しをした",
        "例題と見比べながら同じ手順で解けるか試してみた",
        "大事なポイントだけを下の枠にギュッとまとめ直した"
      ],
      c: [
        "こうするとテスト前にパッと見返せて思い出しやすい",
        "図と文章を並べることで、考えのすじ道がスッキリ見えた",
        "色のルールをそろえると、どこが一番大事かすぐ分かる",
        "途中の手順を残しておくと、ミスした場所をすぐ見つけられる",
        "余白をあけておくと、授業で気づいたことをあとから書き足せる",
        "番号順に整理すると、手順を忘れずに進められるようになった",
        "自分なりのまとめ方にすると、ただ写すより頭に入りやすい"
      ]
    },
    d3: {
      angleName: "自分の言葉で説明・理解",
      a: [
        "{T}について教科書の言葉をそのまま写さず",
        "{T}の「なぜそうなるのか」をたしかめながら",
        "{T}の似ている所とちがう所を2つ並べて比べながら",
        "{T}に隠れているきまりやルールに注目して",
        "間違えてしまった{T}の本当の原因を探しながら",
        "{T}で条件を少し変えたらどうなるか考えながら",
        "{T}の一番大事な考え方を真ん中に置いて"
      ],
      b: [
        "「〜だから、〜といえる」と理由と結論をセットにして書いた",
        "自分が思いついた具体例を1つそえて分かりやすく説明した",
        "図や式の下に「つまり〜ということ」と自分の言葉で言い換えた",
        "原因と結果のつながりを「→」でつないで筋道を整理した",
        "「もし〜なら、〜になる」と条件ごとの変化を言葉で表した",
        "つまずいた所と正しい考え方のちがいを並べて納得できた",
        "難しい言葉を友だちにも伝わるやさしい表現に言い直した"
      ],
      c: [
        "自分の言葉で説明できたことで、意味までしっかりつかめた",
        "理由を1文そえると、別の問題でも迷わず使えそうだ",
        "具体例を足すことで、きまりのイメージがはっきり見えた",
        "比べたことを書くと、特徴のちがいが頭の中で整理できた",
        "「なぜ？」に答えられる形にすると、本当に分かったか確かめられる",
        "図と1文説明をセットにすると、あとで読んでもすぐ納得できる",
        "例外や注意点も書いておくと、ひっかけ問題にも強くなれる"
      ]
    },
    d4: {
      angleName: "授業・仲間・生活とつなぐ",
      a: [
        "今日の{T}を学校の授業ノートや黒板のまとめと見比べて",
        "前の学年や前の単元で習った内容と今日の{T}をつなげて",
        "今日の{T}が普段のくらしや身近な出来事のどこで使われているか考えて",
        "授業中に友だちが出していた考え方や先生のヒントを思い出して",
        "家での学習中に出てきた{T}の「？」やモヤモヤをメモして",
        "ニュースや身の回りの道具・体験と今日の{T}を結びつけて",
        "ほかの教科で習った知識と今日の{T}の共通点を探して"
      ],
      b: [
        "「授業で聞いたあの話とここでつながる！」とノートに書き足した",
        "次の授業で先生や仲間に聞いてみたい質問を1文メモしておいた",
        "友だちに説明するつもりで分かりやすい順番にまとめ直した",
        "身近な生活での具体例を1つ見つけてノートにそえてみた",
        "自分と友だちの考えのちがいを比べて良い所を取り入れた",
        "家族に今日分かったことを30秒だけ話して伝わるか試してみた",
        "授業のプリントの疑問を家で調べ直してスッキリ解決した"
      ],
      c: [
        "家の学びを明日の授業へ持っていくのが楽しみになった",
        "授業と家庭学習をつなげると、大事な所がぐっと見えやすくなる",
        "生活と結びつけると「勉強が役に立つ！」と実感できた",
        "仲間の見方も意識すると、1人では気づけない発見がある",
        "次の話し合いで自分の考えを自信をもって伝えられそうだ",
        "前の学びとつながると、新しい単元もスッと理解しやすくなる",
        "モヤモヤをそのまま授業へ持っていけば、学びがもっと深まる"
      ]
    }
  };

  function composeDomain14Comment(domainId, variantIdx, subjKey) {
    var bank = DOMAIN14_EXAMPLE_BANKS[domainId] || DOMAIN14_EXAMPLE_BANKS.d1;
    var total = bank.a.length * bank.b.length * bank.c.length; // 343
    var v = ((Number(variantIdx || 0) % total) + total) % total;
    var iA = Math.floor(v / (bank.b.length * bank.c.length));
    var iB = Math.floor((v % (bank.b.length * bank.c.length)) / bank.c.length);
    var iC = v % bank.c.length;
    var topicPhrase = REFL_SUBJECT_TOPICS[subjKey] || REFL_SUBJECT_TOPICS.other;
    var partA = bank.a[iA].replace(/\{T\}/g, topicPhrase);
    return {
      domainId: domainId,
      angleName: bank.angleName,
      variantNo: v + 1,
      variantTotal: total,
      quote: "「" + partA + "、" + bank.b[iB] + "。" + bank.c[iC] + "」"
    };
  }

  function listDomain14GuideComments(domainId, subject) {
    var bank = DOMAIN14_EXAMPLE_BANKS[domainId] || DOMAIN14_EXAMPLE_BANKS.d1;
    var total = bank.a.length * bank.b.length * bank.c.length;
    var subjKey = resolveReflSubjectKey(subject);
    var out = [];
    for (var i = 0; i < total; i++) out.push(composeDomain14Comment(domainId, i, subjKey));
    return out;
  }

  g.__SL_LIST_DOMAIN14_GUIDE_COMMENTS__ = listDomain14GuideComments;

  function loadDomain14Hist() {
    var mem = g.__SL_DOMAIN14_GUIDE_HIST__;
    if (mem && typeof mem === "object" && mem.cursors) return mem;
    var init = { cursors: { d1: 0, d2: 0, d3: 0, d4: 0 } };
    try {
      if (g.localStorage && typeof g.localStorage.getItem === "function") {
        var raw = g.localStorage.getItem(DOMAIN_GUIDE_STORE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.cursors) {
            ["d1", "d2", "d3", "d4"].forEach(function (k) {
              init.cursors[k] = Math.max(0, Math.floor(Number(parsed.cursors[k] || 0)));
            });
          }
        }
      }
    } catch (e) { void e; }
    g.__SL_DOMAIN14_GUIDE_HIST__ = init;
    return init;
  }

  function saveDomain14Hist(hist) {
    g.__SL_DOMAIN14_GUIDE_HIST__ = hist;
    try {
      if (g.localStorage && typeof g.localStorage.setItem === "function") {
        g.localStorage.setItem(DOMAIN_GUIDE_STORE_KEY, JSON.stringify({ cursors: hist.cursors }));
      }
    } catch (e) { void e; }
  }

  function buildDomain14WritingGuides(inp, scored) {
    var subject = String((inp && inp.subject) || "").trim();
    var unit = String((inp && (inp.unit || inp.title)) || "").trim();
    var tags = Array.isArray(inp && inp.effortTags) ? inp.effortTags : [];
    var subjKey = resolveReflSubjectKey(subject);
    var hist = loadDomain14Hist();
    var topicLabel = unit ? ("「" + unit + "」") : (subject ? ("「" + subject + "」の学習") : "今日の家庭学習");
    var imgColors = Number((scored && scored.imgMeta && scored.imgMeta.colors) || 0);
    var imgStruct = Number((scored && scored.imgMeta && scored.imgMeta.struct) || 0);
    var featureHint = tags.length
      ? ("（" + tags[0] + "）")
      : (imgColors >= 2 ? ("（" + imgColors + "色の色分けノート）") : (imgStruct >= 55 ? "（見やすく整理したノート）" : ""));

    var offsets = { d1: 11, d2: 73, d3: 149, d4: 227 };
    var out = {};
    ["d1", "d2", "d3", "d4"].forEach(function (id) {
      var cur = hist.cursors[id] || 0;
      var vIdx = ((cur * 137) + offsets[id]) % 343;
      hist.cursors[id] = (cur + 1) % 343;
      var comp = composeDomain14Comment(id, vIdx, subjKey);
      out[id] = {
        angleName: comp.angleName,
        variantNo: comp.variantNo,
        variantTotal: comp.variantTotal,
        example: "今日の" + topicLabel + featureHint + "なら、たとえば" + comp.quote + "のように1文書くだけでOK！"
      };
    });
    saveDomain14Hist(hist);
    return out;
  }

  function scoreFiveDomainsDirect(res, input) {
    var r = res || {};
    var inp = input || {};
    var cur = Array.isArray(r.evidenceItems) ? r.evidenceItems : [];
    var scObj = (r.scores && typeof r.scores === "object") ? r.scores : {};
    var s1 = Number(r.s1 != null ? r.s1 : (scObj.s1 != null ? scObj.s1 : (cur[0] ? cur[0].score : 0)));
    var s2 = Number(r.s2 != null ? r.s2 : (scObj.s2 != null ? scObj.s2 : (cur[1] ? cur[1].score : 0)));
    var s3 = Number(r.s3 != null ? r.s3 : (scObj.s3 != null ? scObj.s3 : (cur[2] ? cur[2].score : 0)));
    var s4 = Number(r.s4 != null ? r.s4 : (scObj.s4 != null ? scObj.s4 : (cur[3] ? cur[3].score : 0)));

    var body = String(inp.studyBody || inp.body || inp.content || inp.noteText || r.body || "").trim();
    var attachText = String(inp.attachedText || r.attachedText || "").trim();
    var reflInput = String(inp.reflection || inp.reflect || r.reflection || "").trim();
    var unit = String(inp.unit || inp.title || r.unit || "").trim();
    var bodyWithAttach = [attachText, body].filter(Boolean).join(" ").trim();
    var combined = [unit, attachText, body, reflInput].filter(Boolean).join(" ").trim();
    var mins = Number(inp.studyMinutes != null ? inp.studyMinutes : (inp.minutes != null ? inp.minutes : (r.minutes || 0)));
    var effortTags = Array.isArray(inp.effortTags) ? inp.effortTags : [];
    var img = (inp.imageMetrics || r.imageMetrics || {});
    var imgColors = Number(img.colorTypes || 0);
    var imgStruct = Number(img.structScore || 0);
    var imgDensity = Number(img.densityScore || 0);
    var imgBlocks = Number(img.activeBlocks || 0);
    var imgInk = Number(img.inkRatio || 0);
    var isPhotoAttach = !!(inp.imageMetrics && !img.isTextMode && !img.isBlank && !img.isNonNotePhoto);
    var hasAttachAny = isPhotoAttach || attachText.length > 0;
    var photoAdj = !!r.photoFairnessAdjusted;

    var hasSignals = combined.length > 0 || mins > 0 || effortTags.length > 0 || !!inp.hasImage || isPhotoAttach || photoAdj || imgInk > 0 || imgStruct > 0;
    if (!hasSignals) {
      return {
        d1: clamp1000(((s1 * 0.55 + s3 * 0.45) / 25) * 1000),
        d2: clamp1000(((s1 * 0.65 + s4 * 0.35) / 25) * 1000),
        d3: clamp1000(((s2 * 0.50 + s3 * 0.50) / 25) * 1000),
        d4: clamp1000(((s2 * 0.55 + s4 * 0.45) / 25) * 1000),
        d5: clamp1000((s4 / 25) * 1000),
        reflSource: "legacy",
        reflInput: "",
        attachReflText: "",
        bodyText: "",
        attachText: "",
        unitText: "",
        effortTags: [],
        isPhotoAttach: false,
        imgMeta: { struct: imgStruct, colors: imgColors, density: imgDensity, blocks: imgBlocks, ink: imgInk },
        hits: { d1: [], d2: [], d3: [], d4: [], d5: [] }
      };
    }

    var attachReflText = extractReflectionFromAttachment(attachText);
    var attachHasReflFlag = !!inp.attachmentHasReflection;
    var reflSource = "none";
    if (reflInput && (attachReflText || (isPhotoAttach && attachHasReflFlag))) {
      reflSource = "both";
    } else if (attachReflText) {
      reflSource = "attachment_text";
    } else if (isPhotoAttach && attachHasReflFlag) {
      reflSource = "attachment_photo";
    } else if (reflInput) {
      reflSource = "input";
    } else if (hasAttachAny) {
      reflSource = "none_with_attach";
    }
    var effectiveRefl = [reflInput, attachReflText].filter(Boolean).join(" ").trim();

    var lenBody = bodyWithAttach.length;
    var lenRefl = effectiveRefl.length;
    var lenUnit = unit.length;
    var lenAll = combined.length;
    var uniqChars = new Set(combined.replace(/\s+/g, "").split("")).size;
    var sentences = combined ? combined.split(/[。！？!?\n]+/).filter(function (x) { return x.trim().length > 0; }).length : 0;
    var reflSentences = effectiveRefl ? effectiveRefl.split(/[。！？!?\n]+/).filter(function (x) { return x.trim().length > 0; }).length : 0;
    var structMarks = countRegex(combined, /[→⇒＝=・①-⑩●■▲▼【】「」（）\(\)？\?：:]/g);
    var numExprs = countRegex(combined, /[0-9０-９]+[+\-×÷=＝%％]/g);
    var t2Count = Array.isArray(r.tier2Hits) ? r.tier2Hits.length : 0;
    var hasChain = !!r.reasoningChain;
    var stuffing = !!r.wordStuffingGuard;
    var growthBonus = Number(r.growthBonus || 0);

    var b1 = findHits(combined, DOMAIN_SPEC.d1.kwBasic), a1 = findHits(combined, DOMAIN_SPEC.d1.kwAdv);
    var b2 = findHits(combined, DOMAIN_SPEC.d2.kwBasic), a2 = findHits(combined, DOMAIN_SPEC.d2.kwAdv);
    var b3 = findHits(combined, DOMAIN_SPEC.d3.kwBasic), a3 = findHits(combined, DOMAIN_SPEC.d3.kwAdv);
    var b4 = findHits(combined, DOMAIN_SPEC.d4.kwBasic), a4 = findHits(combined, DOMAIN_SPEC.d4.kwAdv);
    var b5 = findHits(effectiveRefl, DOMAIN_SPEC.d5.kwBasic), a5 = findHits(effectiveRefl, DOMAIN_SPEC.d5.kwAdv);

    var d1 = clamp1000(
      ((s1 * 0.42 + s3 * 0.58) / 25) * 380 +
      Math.min(135, b1.length * 19 + a1.length * 31) +
      Math.min(125, lenUnit * 7 + Math.round(lenBody * 0.45)) +
      Math.min(120, mins * 4 + effortTags.length * 23) +
      Math.min(120, uniqChars * 1.1) +
      Math.min(120, sentences * 13 + countRegex(combined, /[？\?]/g) * 27)
    );
    var d2 = clamp1000(
      ((s1 * 0.68 + s4 * 0.32) / 25) * 360 +
      Math.min(150, b2.length * 17 + a2.length * 29) +
      Math.min(150, imgColors * 31 + imgStruct * 2.4 + imgInk * 1.3 + (photoAdj ? 47 : 0)) +
      Math.min(120, effortTags.length * 27 + mins * 3) +
      Math.min(110, structMarks * 9 + numExprs * 11) +
      Math.min(110, sentences * 11 + Math.round(lenBody * 0.35))
    );
    var d3RawSig =
      Math.min(165, b3.length * 18 + a3.length * 33) +
      Math.min(155, t2Count * 39 + (hasChain ? 73 : 0)) +
      Math.min(145, Math.round(lenBody * 0.65) + uniqChars * 0.9) +
      Math.min(135, structMarks * 7 + numExprs * 14 + sentences * 9);
    if (stuffing) d3RawSig = Math.round(d3RawSig * 0.45);
    var d3 = clamp1000(((s2 * 0.52 + s3 * 0.48) / 25) * 400 + d3RawSig);
    var d4 = clamp1000(
      ((s2 * 0.48 + s4 * 0.52) / 25) * 360 +
      Math.min(220, b4.length * 23 + a4.length * 37) +
      Math.min(140, t2Count * 33 + lenUnit * 6) +
      Math.min(140, Math.round(lenAll * 0.42) + uniqChars * 0.8) +
      Math.min(140, sentences * 12 + countRegex(combined, /[？\?]/g) * 19 + effortTags.length * 14)
    );

    var d5 = 0;
    if (reflSource === "attachment_photo") {
      d5 = clamp1000(
        (s4 / 25) * 260 +
        Math.min(240, Math.round(imgStruct * 2.6)) +
        Math.min(200, Math.round(imgDensity * 2.1)) +
        Math.min(160, Math.round(imgBlocks * 10 + imgColors * 24)) +
        Math.min(140, (photoAdj ? 65 : 25) + growthBonus * 15 + Math.round(imgInk * 1.1))
      );
    } else if (reflSource === "attachment_text" || reflSource === "both" || reflSource === "input") {
      var photoReflAdd = (reflSource === "both" && isPhotoAttach && attachHasReflFlag)
        ? Math.min(120, Math.round(imgStruct * 0.9 + imgDensity * 0.6))
        : 0;
      d5 = clamp1000(
        (s4 / 25) * 360 +
        Math.min(220, b5.length * 23 + a5.length * 37) +
        Math.min(200, Math.round(lenRefl * 2.0) + reflSentences * 14) +
        Math.min(110, growthBonus * 17 + sentences * 8) +
        Math.min(110, uniqChars * 0.85 + effortTags.length * 13 + photoReflAdd)
      );
    } else {
      d5 = 0;
    }

    if (lenAll < 4 && !isPhotoAttach && !photoAdj && imgInk < 3 && (s1 + s2 + s3 + s4) <= 10) {
      d1 = Math.min(d1, 45); d2 = Math.min(d2, 45); d3 = Math.min(d3, 35); d4 = Math.min(d4, 35); d5 = Math.min(d5, 35);
    }

    return {
      d1: d1, d2: d2, d3: d3, d4: d4, d5: d5,
      reflSource: reflSource,
      reflInput: reflInput,
      attachReflText: attachReflText,
      bodyText: body,
      attachText: attachText,
      unitText: unit,
      effortTags: effortTags,
      isPhotoAttach: isPhotoAttach,
      imgMeta: { struct: imgStruct, colors: imgColors, density: imgDensity, blocks: imgBlocks, ink: imgInk },
      hits: { d1: a1.concat(b1), d2: a2.concat(b2), d3: a3.concat(b3), d4: a4.concat(b4), d5: a5.concat(b5) }
    };
  }

  function trimEvidenceQuote(sent) {
    var clean = String(sent || "").replace(/\s+/g, " ").trim().replace(/^[「『"']+|[」』"']+$/g, "");
    if (clean.length > 44) return clean.slice(0, 43) + "…";
    return clean;
  }

  function splitQuotePools(sources) {
    var pools = [];
    for (var i = 0; i < sources.length; i++) {
      var src = sources[i];
      if (!src || !src.text) continue;
      String(src.text).split(/[。！？!?\n]+/).forEach(function (part) {
        var t = trimEvidenceQuote(part);
        if (t.length >= 2) pools.push({ text: t, sourceLabel: src.label });
      });
    }
    return pools;
  }

  function scoreSentenceByRules(text, rules) {
    var total = 0;
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].rx.test(text)) total += rules[i].w;
    }
    return total;
  }

  var REFL_CAT_DEFS = [
    {
      id: "next",
      priority: 3,
      rules: [
        { rx: /(次は|つぎは|明日|今度|これから|次回)/, w: 6 },
        { rx: /(てみたい|したい|しよう|挑戦|チャレンジ|活か|試そう|復習しよう|予習しよう)/, w: 5 },
        { rx: /(作戦|計画|質問|復習|予習)/, w: 2 }
      ],
      comment: "「次にやること」まで具体的に書けているのがナイス！明日の学習が迷わずスムーズに始められるよ。"
    },
    {
      id: "change",
      priority: 2,
      rules: [
        { rx: /(最初は|前は|変わった|変容|成長|伸び)/, w: 5 },
        { rx: /(納得|スッキリ|見えてきた|気づいた|気づけ|発見)/, w: 5 },
        { rx: /(分かった|わかった|できた|理解|つかめた|覚え)/, w: 3 }
      ],
      comment: "分かった手ごたえや考えの変化を、自分の言葉ではっきり表せているところが素晴らしいよ！"
    },
    {
      id: "cause",
      priority: 1,
      rules: [
        { rx: /(原因|理由|なぜ|だから|ミス|間違い|まちがい|つまず|迷った|難しかった|あいまい)/, w: 5 },
        { rx: /(工夫|やり方|解き直し|見直し|赤ペン|手順)/, w: 4 },
        { rx: /(色分け|図|表|グラフ|整理|比べ|くらべ|効果|有効)/, w: 1.5 }
      ],
      comment: "うまくいった工夫やつまずいた理由に自分で気づけているね！この見直しが学力アップにつながるよ。"
    }
  ];

  function classifyReflectionSentence(text) {
    var best = null;
    for (var i = 0; i < REFL_CAT_DEFS.length; i++) {
      var def = REFL_CAT_DEFS[i];
      var sc = scoreSentenceByRules(text, def.rules);
      if (sc <= 0) continue;
      if (!best || sc > best.score || (sc === best.score && def.priority > best.priority)) {
        best = { def: def, score: sc, priority: def.priority };
      }
    }
    return best;
  }

  function extractReflectionEvidences(scored) {
    if (!scored) return [];
    var src = scored.reflSource;
    if (src === "none" || src === "none_with_attach" || src === "legacy") return [];

    var pools = splitQuotePools([
      { text: scored.reflInput, label: "STEP 4" },
      { text: scored.attachReflText, label: "添付資料" }
    ]);

    var classified = [];
    for (var p = 0; p < pools.length; p++) {
      var res = classifyReflectionSentence(pools[p].text);
      if (res) {
        classified.push({
          idx: p,
          sourceLabel: pools[p].sourceLabel,
          quote: pools[p].text,
          category: res.def.id,
          comment: res.def.comment,
          score: res.score,
          priority: res.priority
        });
      }
    }

    var evidences = [];
    var usedCat = {};
    var usedQuote = {};
    // 観点が重複しないよう、各観点の最高スコア候補を優先（元の記述順を保つため選択後に idx 順へ整列）
    var byScore = classified.slice().sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.idx - b.idx;
    });
    var picked = [];
    for (var i = 0; i < byScore.length && picked.length < 2; i++) {
      var item = byScore[i];
      if (usedCat[item.category] || usedQuote[item.quote]) continue;
      usedCat[item.category] = true;
      usedQuote[item.quote] = true;
      picked.push(item);
    }
    if (picked.length < 2) {
      for (var j = 0; j < byScore.length && picked.length < 2; j++) {
        var extra = byScore[j];
        if (usedQuote[extra.quote]) continue;
        usedQuote[extra.quote] = true;
        picked.push(extra);
      }
    }
    picked.sort(function (a, b) { return a.idx - b.idx; });
    for (var k = 0; k < picked.length; k++) {
      evidences.push({
        category: picked[k].category,
        sourceLabel: picked[k].sourceLabel,
        quote: picked[k].quote,
        comment: picked[k].comment
      });
    }

    if (!evidences.length && pools.length) {
      evidences.push({
        category: "honest",
        sourceLabel: pools[0].sourceLabel,
        quote: pools[0].text,
        comment: "今日取り組んだ手ごたえを自分の言葉で素直に書き残せているね！「次はこうしたい」を1文たすとさらに伸びるよ。"
      });
    }

    if (!evidences.length && src === "attachment_photo") {
      var m = scored.imgMeta || {};
      evidences.push({
        category: "photo",
        sourceLabel: "添付ノート写真",
        quote: "レイアウト構造 " + (m.struct || 0) + "点・書き込み密度 " + (m.density || 0) + "・色分け " + (m.colors || 0) + "色・活用エリア " + (m.blocks || 0) + "/16",
        comment: "添付したノート写真の中にふり返りまで丁寧にまとめられているね！この書き込みの充実度をもとに評価したよ。"
      });
    }

    return evidences;
  }

  var DOMAIN_EV_RULES = {
    d1: {
      rules: [
        { rx: /(めあて|目標|選んだ|理由|なぜ|どうして|予想|仮説|計画|逆算|[？\?])/, w: 5 },
        { rx: /(苦手|復習|予習|テスト|ワーク|挑戦|範囲|できるように|単元)/, w: 3 }
      ],
      comment: "自分でねらいや課題をはっきり決めて取り組めているところがナイス！"
    },
    d2: {
      rules: [
        { rx: /(色分け|赤ペン|図|表|グラフ|箇条書き|解き直し|やり直し|見直し|別解|矢印)/, w: 5 },
        { rx: /(工夫|まとめ|整理|手順|音読|暗記|チェック|見やすく|分類)/, w: 3 }
      ],
      comment: "分かりやすく整理する学び方の工夫がしっかり表れているね！"
    },
    d3: {
      rules: [
        { rx: /(なぜなら|だから|つまり|たとえば|理由|根拠|きまり|しくみ|原因|法則|証明)/, w: 5 },
        { rx: /(比べ|くらべ|共通|違い|ちがい|関係|特徴|意味|要点|説明|言い換え)/, w: 3 }
      ],
      comment: "自分の言葉で理由やしくみ・つながりまで表せていて素晴らしいよ！"
    },
    d4: {
      rules: [
        { rx: /(授業|黒板|教科書|プリント|小テスト|習った|前の単元|友だち|友達|先生|質問|家族|生活|身近|普段|ニュース|社会|地域|体験|他教科)/, w: 5 },
        { rx: /(学校|モヤモヤ|グループ|発表|対話|共有)/, w: 3 }
      ],
      comment: "授業や仲間・身近な生活とつなげて考えられているのがとても良いよ！"
    }
  };

  function extractDomainEvidences(domainId, scored) {
    if (!scored) return [];
    var ruleDef = DOMAIN_EV_RULES[domainId];
    if (!ruleDef) return [];

    var pools = splitQuotePools([
      { text: scored.bodyText, label: "STEP 3" },
      { text: scored.attachText, label: "添付資料" },
      { text: scored.reflInput, label: "STEP 4" }
    ]);

    var best = null;
    for (var i = 0; i < pools.length; i++) {
      var sc = scoreSentenceByRules(pools[i].text, ruleDef.rules);
      if (sc > 0 && (!best || sc > best.score)) {
        best = { sourceLabel: pools[i].sourceLabel, quote: pools[i].text, score: sc };
      }
    }
    if (best) {
      return [{
        category: domainId,
        sourceLabel: best.sourceLabel,
        quote: best.quote,
        comment: ruleDef.comment
      }];
    }

    if (domainId === "d1" && scored.unitText && scored.unitText.length >= 2) {
      return [{
        category: "d1_unit",
        sourceLabel: "単元・めあて",
        quote: trimEvidenceQuote(scored.unitText),
        comment: "今日の学習テーマをはっきり決めてスタートできているよ！「選んだ理由」も1文そえるとさらに伸びるよ。"
      }];
    }

    if (domainId === "d2") {
      var m = scored.imgMeta || {};
      if (scored.isPhotoAttach && ((m.struct || 0) >= 40 || (m.colors || 0) >= 2)) {
        return [{
          category: "d2_photo",
          sourceLabel: "添付ノート写真",
          quote: "色分け " + (m.colors || 0) + "色・レイアウト構造 " + (m.struct || 0) + "点・書き込み密度 " + (m.density || 0),
          comment: "ノートの見やすさや整理の工夫が写真からしっかり伝わるよ！"
        }];
      }
      if (Array.isArray(scored.effortTags) && scored.effortTags.length) {
        return [{
          category: "d2_tag",
          sourceLabel: "工夫チェック",
          quote: scored.effortTags.slice(0, 3).join("・"),
          comment: "選んだ工夫を意識して学習を進められているよ！"
        }];
      }
    }

    return [];
  }

  function toFiveDomainEvidence(res, input) {
    if (!res || typeof res !== "object") return [];
    var cur = Array.isArray(res.evidenceItems) ? res.evidenceItems : [];
    if (cur.length === 5 && Number(cur[0] && cur[0].maxScore) === 1000 && Number(res.domain5Scale) === 1000 && cur[0].p74GuideTagged) return cur;

    var scored = scoreFiveDomainsDirect(res, input);
    var vals = [scored.d1, scored.d2, scored.d3, scored.d4, scored.d5];
    var total = vals[0] + vals[1] + vals[2] + vals[3] + vals[4];

    var t1 = cur[0] && cur[0].text ? toStudentText(cur[0].text) : "";
    var t2 = cur[1] && cur[1].text ? toStudentText(cur[1].text) : "";
    var t3 = cur[2] && cur[2].text ? toStudentText(cur[2].text) : "";

    var noRefl = (scored.reflSource === "none" || scored.reflSource === "none_with_attach");
    var reflGuide = noRefl ? buildTodayReflectionGuide(input, scored) : null;
    var d14Guides = buildDomain14WritingGuides(input, scored);
    var d1Evs = extractDomainEvidences("d1", scored);
    var d2Evs = extractDomainEvidences("d2", scored);
    var d3Evs = extractDomainEvidences("d3", scored);
    var d4Evs = extractDomainEvidences("d4", scored);
    var d5Evs = noRefl ? [] : extractReflectionEvidences(scored);
    var allEvs = [d1Evs, d2Evs, d3Evs, d4Evs, d5Evs];

    function fmtEvObs(evs, fallback) {
      if (Array.isArray(evs) && evs.length) {
        return evs.map(function (ev) {
          return "【" + ev.sourceLabel + "の記述】「" + ev.quote + "」→ " + ev.comment;
        }).join("\n");
      }
      return fallback;
    }

    var obs = [
      fmtEvObs(d1Evs, vals[0] >= 500 ? "自分のめあてに合わせてしっかり取り組めているよ！" : "「今日これを選んだ理由」を1文たすと、グッと点が上がるよ！"),
      fmtEvObs(d2Evs, t1 || "色分け・図や表・解き直しなど、見やすい工夫を1つ足してみよう！"),
      fmtEvObs(d3Evs, (t2 && t3) ? (t2 + " " + t3) : (t2 || t3 || "分かったことや理由を自分の言葉・図・式で書くと、しっかり頭に入るよ！")),
      fmtEvObs(d4Evs, vals[3] >= 500 ? "授業で習ったことや前の単元とつなげて考えられているよ！" : "授業の疑問や身近な生活とのつながりを1文そえるとさらに伸びるよ！"),
      d5Evs.length
        ? fmtEvObs(d5Evs, "")
        : (reflGuide ? (reflGuide.invite + "\n【今日の学習ならこう書けるよ】" + reflGuide.example + "\n【ふり返りを書くとこんなプラス！】" + reflGuide.benefit) : "")
    ];

    var items = DOMAIN_IDS.map(function (id, idx) {
      var crit = getDomain1000Criterion(id, vals[idx]);
      var critBody = crit.criterionBody;
      var nextLabel = crit.nextStepLabel;
      var nextBody = crit.nextStepBody;
      if (id === "d5" && noRefl) {
        critBody = "今日もしっかり学習に取り組めたね！次は最後に1文だけ、ふり返りをそえてみよう。";
        nextLabel = "つぎの＋1点（Lv.1）";
        nextBody = "ノートや STEP 4 に「分かったこと」や「次にやること」を1文そえるだけで、すぐレベルアップするよ！";
      }
      return {
        id: id,
        area: crit.area,
        teacherArea: crit.teacherArea,
        score: vals[idx],
        maxScore: 1000,
        stepCode: crit.stepCode,
        criterionBody: critBody,
        criterion: "【" + crit.stepCode + "】\n" + critBody,
        obs: obs[idx],
        reflGuide: id === "d5" ? reflGuide : null,
        domainGuide: id !== "d5" ? (d14Guides[id] || null) : null,
        goodEvidences: allEvs[idx],
        reflEvidences: id === "d5" ? d5Evs : null,
        nextStepLabel: nextLabel,
        nextStepBody: nextBody,
        nextStep: nextLabel + "\n" + nextBody,
        reflSource: id === "d5" ? scored.reflSource : undefined,
        p74GuideTagged: true,
        text: "【" + crit.stepCode + "】\n" + critBody + "\n" + obs[idx] + "\n" + nextLabel + "\n" + nextBody
      };
    });

    res.domain5Scale = 1000;
    res.domain5Total = total;
    res.reflectionSource = scored.reflSource;
    res.reflectionEvidences = d5Evs;
    res.domain5Scores = { d1: vals[0], d2: vals[1], d3: vals[2], d4: vals[3], d5: vals[4] };
    return items;
  }

  g.__SL_TO_5DOMAIN_EVIDENCE__ = toFiveDomainEvidence;
  g.__SL_GET_DOMAIN_1000_CRITERION__ = getDomain1000Criterion;
  g.__SL_LIST_DOMAIN_1000_CRITERIA__ = listDomain1000Criteria;
  g.__SL_SCORE_5DOMAINS_1000__ = scoreFiveDomainsDirect;

  function applyDom5ToResult(res, input) {
    if (!res || typeof res !== "object") return res;
    var five = toFiveDomainEvidence(res, input);
    var domSum = five[0].score + five[1].score + five[2].score + five[3].score + five[4].score;
    var calcRank = clamp(Math.round(domSum / 50), 0, 100);
    res.evidenceItems = five;
    res.d1 = five[0].score;
    res.d2 = five[1].score;
    res.d3 = five[2].score;
    res.d4 = five[3].score;
    res.d5 = five[4].score;
    res.domain5Scale = 1000;
    res.domain5Total = domSum;
    res.rank = calcRank;
    var rPos = Math.max(1, calcRank);
    res.stageNo = Math.min(10, Math.floor((rPos - 1) / 10) + 1);
    res.stageLv = ((rPos - 1) % 10) + 1;
    res.attainmentLevel = calcRank >= 85 ? "L4" : (calcRank >= 65 ? "L3" : (calcRank >= 40 ? "L2" : "L1"));

    var wItem = five.reduce(function (a, b) { return b.score < a.score ? b : a; }, five[0]);
    var sItem = five.reduce(function (a, b) { return b.score > a.score ? b : a; }, five[0]);
    res.weakestDomain5 = wItem.id;
    res.strongestDomain5 = sItem.id;
    if (typeof res.teacherMemo === "string" && res.teacherMemo.indexOf("伸びしろ:") >= 0) {
      res.teacherMemo = res.teacherMemo.replace(/伸びしろ:[^／｜\s]+/, "伸びしろ:" + wItem.teacherArea);
    }
    res.evidenceSummary = five.map(function (it) { return "【" + it.area + ":" + it.score + "/1000】" + it.criterionBody; }).join(" / ") +
      " ｜ 【5領域合計】" + domSum + "/5000（÷50＝ランク" + calcRank + "/100）" +
      (res.improveAdvice ? (" ｜ 【もっとこうすればよい】" + res.improveAdvice) : "") +
      (res.challengeAdvice ? (" ｜ 【次のチャレンジ】" + res.challengeAdvice) : "");
    return res;
  }
  g.__SL_APPLY_DOM5_1000__ = applyDom5ToResult;

  function wrapEvaluate() {
    var sl = g.StarLineage || g.SL || g;
    if (sl) {
      sl.V18Domain5Engine = {
        getDomain1000Criterion: getDomain1000Criterion,
        listDomain1000Criteria: listDomain1000Criteria,
        toFiveDomainEvidence: toFiveDomainEvidence,
        applyDom5ToResult: applyDom5ToResult
      };
      if (sl.V18Phase52) {
        sl.V18Phase52.getDomain1000Criterion = getDomain1000Criterion;
        sl.V18Phase52.listDomain1000Criteria = listDomain1000Criteria;
      }
    }
    var iq = sl && sl.V14StudyInquiry100;
    if (!iq || typeof iq.evaluateStudyNote !== "function") return;
    if (iq.evaluateStudyNote._p69WrappedStudent) return;
    var prev = iq.evaluateStudyNote;
    var wrapped = function (input) {
      var res = prev.call(this, input);
      return applyDom5ToResult(res, input);
    };
    wrapped._p69WrappedStudent = true;
    iq.evaluateStudyNote = wrapped;
  }

  wrapEvaluate();
  if (typeof g.addEventListener === "function") {
    g.addEventListener("DOMContentLoaded", wrapEvaluate);
  }
  if (typeof setTimeout === "function") {
    setTimeout(wrapEvaluate, 0);
    setTimeout(wrapEvaluate, 50);
  }
})();
