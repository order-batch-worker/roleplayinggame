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
    } catch (_) {}
  }

  function clearGrowthHistory() {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(GROWTH_HIST_KEY);
    } catch (_) {}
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

      var srlText = rText + " " + dText + " " + bodyText + " " + qText;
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


/* P68_5DOMAIN_1PT_1000_ENGINE */
(function () {
  var g = (typeof window !== "undefined") ? window : globalThis;
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(Number(n || 0)))); }
  function clamp1000(n) { return clamp(n, 0, 1000); }

  // 各領域: 固有40到達行動 × 固有5質的深化 × 固有5自立精度 = 1,000段階（1点刻み・計5,000通り完全重複ゼロ）
  var DOMAIN_SPEC = {
    d1: {
      id: "d1", no: "①", area: "① 課題設定と自律的選択",
      cores: [
        "学習の開始宣言", "教科の自己決定", "単元名の明記", "ページ・範囲の特定", "当日の課題量の設定",
        "所要時間の見積もり", "授業内容からの課題抽出", "既習範囲の点検選択", "基礎確認課題の設定", "反復定着課題の選択",
        "今日のめあての短文記述", "到達目標の具体化", "苦手分野の自覚と指定", "誤答箇所からの課題設定", "小テスト結果の課題化",
        "未定着語句の優先抽出", "課題選択理由の一文記述", "今の自分への難易度調整", "基礎と応用の配分設計", "予習課題の自律設定",
        "疑問点からの問いづくり", "予想・仮説の事前記述", "複数候補からの最適選択", "学習順序の戦略的配置", "前回記録との連続接続",
        "つまずき解消テーマの焦点化", "比較対象の意図的設定", "条件を変えた発展課題設定", "根拠検証を伴う課題設計", "複数単元を貫く課題選択",
        "教科の見方を意識した課題化", "実生活の疑問の課題化", "数日スパンの学習計画立案", "テストに向けた逆算設計", "自己弱点克服ロードマップ化",
        "協働・質問前提の課題設計", "別解・多角的視点の課題設定", "教科横断テーマの自主設定", "長期的探究課題の自律構築", "学びを創発する自律課題設計"
      ],
      depths: [
        "取り組みの意図を示しながら",
        "単元や自分の実態と照合しながら",
        "選んだ理由や狙いを言語化しながら",
        "問いや見通しと結び付けながら",
        "単元全体・次時への接続を見据えながら"
      ],
      autonomies: [
        "手がかりをもとに着手できている",
        "要点を押さえて自分で選び取れている",
        "迷いなく自律的に設定できている",
        "負荷と優先度を調整して最適化できている",
        "高い再現性で次の挑戦へ発展させている"
      ],
      kwBasic: ["めあて", "目標", "単元", "選んだ", "復習", "予習", "苦手", "テスト", "ワーク", "確認", "挑戦", "範囲", "できるように", "覚える", "直す"],
      kwAdv: ["理由", "なぜ", "どうして", "もし", "予想", "仮説", "比較", "優先", "逆算", "計画", "検証", "探究", "深め", "克服", "焦点", "見通し", "発展", "課題設定"]
    },
    d2: {
      id: "d2", no: "②", area: "② 学習方略の活用と自己調整",
      cores: [
        "丁寧な書き取りの実行", "余白と見出しの確保", "番号・行揃えの整理", "重要語句の下線強調", "2色以上の役割別色分け",
        "箇条書きによる要点分解", "手順の番号化と可視化", "計算・思考過程の途中記述", "赤ペンでの自己採点と修正", "誤答の解き直し実行",
        "見直しチェックの習慣化", "図・イラストの併用整理", "表・マトリクスでの比較整理", "矢印・囲みによる関係図示", "音読・暗唱など反復方略の選択",
        "問題演習と要約の往復", "教科特性に応じた方略選択", "つまずき箇所のマーキング", "ヒント・教科書の戦略的参照", "集中を保つ時間配分管理",
        "作業量と理解度のバランス調整", "途中経過の自己モニタリング", "うまくいかない方法の即座修正", "別解・別アプローチの試行", "複数方略の有機的併用",
        "記憶定着を意識した間隔復習", "例題と類題の対比演習", "要点カード・要約ブロック化", "図表と文章の相互変換整理", "ミスパターンの分類と対策化",
        "制限時間を意識した実戦調整", "難易度に合わせた処理手順切替", "構造図・樹形図による体系整理", "複数資料の照合・統合処理", "効率と深さを両立するペース制御",
        "自分専用のチェック手順運用", "状況変化に応じた柔軟な戦略転換", "他教科へ転用可能な方略の一般化", "学習環境と集中状態の自己制御", "最適方略を自在に編む自己調整"
      ],
      depths: [
        "基本の手順を崩さず",
        "視覚的な見やすさと構造を保ちながら",
        "内容や教科の特性に合わせて",
        "つまずきを検知し軌道修正しながら",
        "複数の方略を組み合わせて最適化しながら"
      ],
      autonomies: [
        "型に沿って実践できている",
        "必要な工夫を自分で選べている",
        "安定した精度で運用できている",
        "状況に応じて柔軟に切り替えられている",
        "再現性の高い自分流の方略に昇華している"
      ],
      kwBasic: ["工夫", "色分け", "赤ペン", "図", "表", "グラフ", "箇条書き", "まとめ", "解き直し", "やり直し", "見直し", "手順", "音読", "暗記", "チェック", "整理", "時間", "見やすく"],
      kwAdv: ["別解", "切り替え", "構造", "対比", "分類", "ペース", "配分", "対策", "傾向", "効率", "手順化", "要約", "変換", "照合", "試行", "改善", "調整", "戦略"]
    },
    d3: {
      id: "d3", no: "③", area: "③ 意味理解と「外化」による定着",
      cores: [
        "基本用語・記号の正確な記述", "公式・定義の正確な再現", "要点の抜け漏れのない記録", "手順の意味を添えた書き起こし", "丸写しを脱した自分の言葉化",
        "重要語句どうしの結び付け", "共通点の抽出と言語化", "相違点の対比と言語化", "順序・因果の矢印外化", "理由の一文添え（〜だから）",
        "具体例の自作と併記", "図・式と文章の対応付け", "誤答箇所の正確な特定", "間違いの原因の言語化", "正しい根拠への書き換え",
        "教科特有の基礎視点の適用", "きまり・規則性の発見と記述", "条件変化と結果の関連整理", "主張と事実根拠のセット記述", "データ・数値に基づく裏付け",
        "複数事実からの要点帰納", "原理・法則からの演繹説明", "反例・例外条件の吟味", "専門語を平易な言葉へ翻訳", "概念間の階層・構造化外化",
        "複数観点からの多面的解釈", "論証チェーンの一貫構築", "別解どうしの共通原理抽出", "中核概念を軸にした統合整理", "知識の網目状ネットワーク化",
        "誤概念の自覚と概念更新", "モデル図・模式図による本質表現", "抽象概念の具体場面への適用", "条件の一般化・定式化", "反論や別解釈を想定した検証",
        "既習と新知の再構成・統合", "根拠の妥当性・信頼性の吟味", "読み手を想定した論理構成", "未知課題へ応用できる原理化", "他者に明快に伝わる統合的外化"
      ],
      depths: [
        "事実や手順を正確に押さえながら",
        "自分の言葉へ言い換えながら",
        "理由・比較・具体例を結び付けながら",
        "教科の見方・考え方を働かせながら",
        "中核概念と論証の筋道で統合しながら"
      ],
      autonomies: [
        "部分的な外化が成立している",
        "要点の意味を正しく表せている",
        "根拠を伴い筋道立てて説明できている",
        "多面的な検証と精緻化ができている",
        "他者に伝わる完成度で定着させている"
      ],
      kwBasic: ["なぜなら", "だから", "つまり", "たとえば", "理由", "根拠", "比べ", "共通", "違い", "きまり", "関係", "特徴", "しくみ", "意味", "要点", "間違い", "原因", "説明"],
      kwAdv: ["言い換え", "法則", "原理", "証明", "構造", "一般化", "因果", "対比", "検証", "反例", "統合", "概念", "本質", "妥当", "多面的", "根拠立て", "論理", "モデル"]
    },
    d4: {
      id: "d4", no: "④", area: "④ 授業・他者・生活との往還",
      cores: [
        "授業で扱った内容の想起", "板書・ノート要点との照合", "教科書記述との確認接続", "配付プリント・資料との連動", "授業中のキーワード再活用",
        "前時までの学びとの接続", "前学年・既習単元との往還", "授業中の疑問の家庭持ち帰り", "わからなかった箇所の家庭解消", "小テスト・評価との往復改善",
        "次時授業に向けた予習接続", "次の授業で聞きたい点のメモ化", "モヤモヤの言語化と持ち込み", "先生の助言・視点の取り入れ", "友達の考え方の参照と記録",
        "自他の考えの共通点・差異比較", "グループ対話の学びの再整理", "他者へ説明する視点での記述", "家族・身近な人へのアウトプット", "家庭や日常の出来事との接続",
        "身近な道具・現象への当てはめ", "生活体験からの具体例創出", "地域・身の回り環境との関連付け", "ニュース・時事情報との照合", "他教科の学習内容との横断接続",
        "実測・観察・実験との往還", "複数情報源の比較と真偽確認", "AI・辞典等の批判的検証活用", "授業の発問を家庭で再考察", "家庭の発見を授業発言へ準備",
        "対話で深めたい論点の焦点化", "多様な立場・視点からの再解釈", "社会の課題と学習内容の接続", "実生活の意思決定への学び活用", "仲間と共有できる要約資料化",
        "授業→家庭→次時授業の循環定着", "学校知と生活知の双方向統合", "協働的探究への主体的な橋渡し", "社会・未来の課題解決への応用", "学びを世界と結ぶ自律的往還"
      ],
      depths: [
        "学校の学びを思い起こしながら",
        "教科書・既習事項と照合しながら",
        "他者の視点や対話を意識しながら",
        "身近な生活や社会の事象と結びながら",
        "授業・家庭・社会を双方向に還流させながら"
      ],
      autonomies: [
        "つながりの糸口を捉えている",
        "具体的な接点を1つ以上明示している",
        "学びの往還を意図的に設計している",
        "対話や実生活へ活かす形に整えている",
        "継続的な循環として学びを広げている"
      ],
      kwBasic: ["授業", "学校", "黒板", "教科書", "プリント", "小テスト", "習った", "前の単元", "友達", "先生", "質問", "家族", "生活", "身近", "普段", "モヤモヤ"],
      kwAdv: ["グループ", "発表", "対話", "相談", "ニュース", "社会", "地域", "実際", "体験", "他教科", "横断", "還流", "共有", "視点", "将来", "議論", "検証", "活用"]
    },
    d5: {
      id: "d5", no: "⑤", area: "⑤ 振り返りとメタ認知",
      cores: [
        "取り組んだ事実の記録", "学習の手応え・感想の表出", "できた箇所の具体的特定", "理解できた用語・手順の確認", "難しかった点の素直な自覚",
        "あいまいな箇所の明確化", "理解度の自己見積もり", "集中度・ペースの自己点検", "つまずきポイントのピンポイント化", "つまずき原因の自己分析",
        "学習前後の考えの変容記述", "「最初は〜だが〜と分かった」化", "新たな気づき・発見の言語化", "自分の強み・得意方略の自覚", "使った学習方略の有効性評価",
        "時間対効果の冷静な振り返り", "工夫が効いた理由の分析", "うまくいかなかった要因の切り分け", "次回の改善行動の一文化", "明日すぐ試す次の一手の具体化",
        "残る疑問の次時課題への変換", "理解度と自信度のズレの自覚", "誤答傾向のパターン認識", "過去記録と比べた成長の実感", "伸びた要因の自己帰属分析",
        "次週の作戦への具体的反映", "他単元・他教科への転用計画", "目標と達成結果のギャップ分析", "学習プロセス全体の客観的俯瞰", "感情・意欲の波の自己モニタリング",
        "困難場面での立て直し手順化", "複数回の実践を通じた方略改善", "自分なりの学びの原則の抽出", "長期目標に対する現在地の把握", "自律的な軌道修正サイクルの確立",
        "他者フィードバックのメタ統合", "問いの質の自己評価と更新", "思考のクセ・バイアスの自覚", "学び方そのものの継続的アップデート", "高次メタ認知による自律的自己更新"
      ],
      depths: [
        "素直な手応えを言葉にしながら",
        "できた点と課題を客観視しながら",
        "思考の変容や原因を分析しながら",
        "方略の有効性と次の一手を結びながら",
        "自分の学び全体を俯瞰・再設計しながら"
      ],
      autonomies: [
        "振り返りの芽を言語化できている",
        "根拠ある自己評価ができている",
        "次の行動につながる具体策を描けている",
        "継続的な自己調整サイクルを回せている",
        "自律的に学び方を進化させ続けている"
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
      return {
        domainId: spec.id,
        area: spec.area,
        score: 0,
        maxScore: 1000,
        levelNo: 0,
        stepCode: "Lv.0 / 1000",
        criterion: "【Lv.0/1000】記録待ちの状態です。まずは1行・1問から取り組んでみよう。",
        nextStep: "【＋1点（Lv.1）】「" + spec.cores[0] + "」から始めよう。"
      };
    }
    var z = sc - 1;                         // 0..999 (完全1点刻み)
    var coreIdx = Math.floor(z / 25);       // 0..39 (40到達行動)
    var depthIdx = Math.floor((z % 25) / 5);// 0..4  (5質的深化)
    var autoIdx = z % 5;                    // 0..4  (5自立精度)

    var core = spec.cores[coreIdx];
    var depth = spec.depths[depthIdx];
    var auto = spec.autonomies[autoIdx];
    var criterion = "【Lv." + sc + "/1000】" + core + "：" + depth + "、" + auto + "。";

    var nextStep = "";
    if (sc < 1000) {
      var nz = sc;
      var nc = Math.floor(nz / 25);
      var nd = Math.floor((nz % 25) / 5);
      var na = nz % 5;
      var nCore = spec.cores[nc];
      var nDepth = spec.depths[nd];
      var nAuto = spec.autonomies[na];
      nextStep = "【＋1点（Lv." + (sc + 1) + "）】" +
        (nc !== coreIdx
          ? ("次の到達「" + nCore + "」へ進み、" + nDepth + "取り組もう。")
          : (nd !== depthIdx
            ? ("「" + nCore + "」で" + nDepth + "質を一段深めよう。")
            : ("「" + nCore + "」で「" + nAuto + "」状態へもう1歩高めよう。")));
    } else {
      nextStep = "【最高到達 Lv.1000/1000】この領域の全1000段階を達成！他単元や仲間との対話にも広げよう。";
    }

    return {
      domainId: spec.id,
      area: spec.area,
      score: sc,
      maxScore: 1000,
      levelNo: sc,
      coreIndex: coreIdx + 1,
      depthIndex: depthIdx + 1,
      autonomyIndex: autoIdx + 1,
      stepCode: "Lv." + sc + " / 1000",
      criterion: criterion,
      nextStep: nextStep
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

  function scoreFiveDomainsDirect(res, input) {
    var r = res || {};
    var inp = input || {};
    var cur = Array.isArray(r.evidenceItems) ? r.evidenceItems : [];
    var scObj = (r.scores && typeof r.scores === "object") ? r.scores : {};
    var s1 = Number(r.s1 != null ? r.s1 : (scObj.s1 != null ? scObj.s1 : (cur[0] ? cur[0].score : 0)));
    var s2 = Number(r.s2 != null ? r.s2 : (scObj.s2 != null ? scObj.s2 : (cur[1] ? cur[1].score : 0)));
    var s3 = Number(r.s3 != null ? r.s3 : (scObj.s3 != null ? scObj.s3 : (cur[2] ? cur[2].score : 0)));
    var s4 = Number(r.s4 != null ? r.s4 : (scObj.s4 != null ? scObj.s4 : (cur[3] ? cur[3].score : 0)));

    var body = String(inp.body || inp.content || inp.noteText || r.body || "");
    var refl = String(inp.reflection || inp.reflect || r.reflection || "");
    var unit = String(inp.unit || inp.title || r.unit || "");
    var combined = (unit + " " + body + " " + refl).trim();
    var mins = Number(inp.minutes || r.minutes || 0);
    var effortTags = Array.isArray(inp.effortTags) ? inp.effortTags : [];
    var img = (inp.imageMetrics || r.imageMetrics || {});
    var imgColors = Number(img.colorTypes || 0);
    var imgStruct = Number(img.structScore || 0);
    var imgInk = Number(img.inkRatio || 0);
    var photoAdj = !!r.photoFairnessAdjusted;

    var hasSignals = combined.length > 0 || mins > 0 || effortTags.length > 0 || !!inp.hasImage || photoAdj || imgInk > 0 || imgStruct > 0;
    if (!hasSignals) {
      return {
        d1: clamp1000(((s1 * 0.55 + s3 * 0.45) / 25) * 1000),
        d2: clamp1000(((s1 * 0.65 + s4 * 0.35) / 25) * 1000),
        d3: clamp1000(((s2 * 0.50 + s3 * 0.50) / 25) * 1000),
        d4: clamp1000(((s2 * 0.55 + s4 * 0.45) / 25) * 1000),
        d5: clamp1000((s4 / 25) * 1000),
        hits: { d1: [], d2: [], d3: [], d4: [], d5: [] }
      };
    }

    var lenBody = body.length;
    var lenRefl = refl.length;
    var lenUnit = unit.length;
    var lenAll = combined.length;
    var uniqChars = new Set(combined.replace(/\s+/g, "").split("")).size;
    var sentences = combined ? combined.split(/[。！？!?\n]+/).filter(function (x) { return x.trim().length > 0; }).length : 0;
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
    var b5 = findHits(refl || combined, DOMAIN_SPEC.d5.kwBasic), a5 = findHits(refl || combined, DOMAIN_SPEC.d5.kwAdv);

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

    var d5 = clamp1000(
      (s4 / 25) * 370 +
      Math.min(210, b5.length * 21 + a5.length * 35) +
      Math.min(190, Math.round(lenRefl * 1.9) + Math.round(lenAll * 0.18)) +
      Math.min(120, growthBonus * 17 + sentences * 11) +
      Math.min(110, uniqChars * 0.95 + effortTags.length * 13)
    );

    if (lenAll < 4 && !photoAdj && imgInk < 3 && (s1 + s2 + s3 + s4) <= 10) {
      d1 = Math.min(d1, 45); d2 = Math.min(d2, 45); d3 = Math.min(d3, 35); d4 = Math.min(d4, 35); d5 = Math.min(d5, 35);
    }

    return {
      d1: d1, d2: d2, d3: d3, d4: d4, d5: d5,
      hits: {
        d1: a1.concat(b1),
        d2: a2.concat(b2),
        d3: a3.concat(b3),
        d4: a4.concat(b4),
        d5: a5.concat(b5)
      }
    };
  }

  function toFiveDomainEvidence(res, input) {
    if (!res || typeof res !== "object") return [];
    var cur = Array.isArray(res.evidenceItems) ? res.evidenceItems : [];
    if (cur.length === 5 && Number(cur[0] && cur[0].maxScore) === 1000 && Number(res.domain5Scale) === 1000) return cur;

    var scored = scoreFiveDomainsDirect(res, input);
    var vals = [scored.d1, scored.d2, scored.d3, scored.d4, scored.d5];
    var total = vals[0] + vals[1] + vals[2] + vals[3] + vals[4];

    var t1 = cur[0] && cur[0].text ? String(cur[0].text) : "";
    var t2 = cur[1] && cur[1].text ? String(cur[1].text) : "";
    var t3 = cur[2] && cur[2].text ? String(cur[2].text) : "";
    var t4 = cur[3] && cur[3].text ? String(cur[3].text) : "";

    var obs = [
      scored.hits.d1.length
        ? ("「" + scored.hits.d1.slice(0, 3).join("」「") + "」の視点から課題設定に取り組めています。")
        : (vals[0] >= 500 ? "めあてや課題に合わせて自律的に取り組めています。" : "「今日これを選んだ理由」を1文添えると点が着実に上がります。"),
      t1 || (scored.hits.d2.length ? ("「" + scored.hits.d2.slice(0, 3).join("」「") + "」の工夫が見取れます。") : "色分け・図表・解き直しなど学び方の工夫を1つ加えてみよう。"),
      (t2 && t3) ? (t2 + " " + t3) : (t2 || t3 || "分かったことや根拠を自分の言葉・図・式で表すと定着が深まります。"),
      scored.hits.d4.length
        ? ("「" + scored.hits.d4.slice(0, 3).join("」「") + "」で授業・他者・生活とつなげられています。")
        : (vals[3] >= 500 ? "授業や既習事項とつなげて考えられています。" : "授業の疑問や身近な生活とのつながりを1文添えると伸びます。"),
      t4 || (scored.hits.d5.length ? ("「" + scored.hits.d5.slice(0, 3).join("」「") + "」と振り返れています。") : "「できたこと」「まだあいまいなこと」「次の一手」を1文書いてみよう。")
    ];

    var items = DOMAIN_IDS.map(function (id, idx) {
      var crit = getDomain1000Criterion(id, vals[idx]);
      return {
        id: id,
        area: crit.area,
        score: vals[idx],
        maxScore: 1000,
        stepCode: crit.stepCode,
        criterion: crit.criterion,
        nextStep: crit.nextStep,
        text: crit.criterion + " " + obs[idx] + " " + crit.nextStep
      };
    });

    res.domain5Scale = 1000;
    res.domain5Total = total;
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
      res.teacherMemo = res.teacherMemo.replace(/伸びしろ:[^／｜\s]+/, "伸びしろ:" + wItem.area);
    }
    res.evidenceSummary = five.map(function (it) { return "【" + it.area + ":" + it.score + "/1000】" + it.text; }).join(" / ") +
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
    if (iq.evaluateStudyNote._p68Wrapped1pt1000) return;
    var prev = iq.evaluateStudyNote;
    var wrapped = function (input) {
      var res = prev.call(this, input);
      return applyDom5ToResult(res, input);
    };
    wrapped._p68Wrapped1pt1000 = true;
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
