/* V14_STUDY_INQUIRY100_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14StudyInquiry100 && SL.V14StudyInquiry100._ver >= 3) return;

  // 文部科学省 学年別漢字配当表（小1〜小6）
  var KANJI_BY_GRADE = {
    1: "一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六",
    2: "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話",
    3: "悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和",
    4: "愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚完官管関観願岐希季紀喜旗器機議求泣救給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最材昨札刷察参産散残氏司史士試児治辞失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博飯飛必票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録",
    5: "圧囲移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼基寄規技義逆久旧居許境均禁句型経潔件険検限現減故個護効厚耕航鉱構興講混査再災妻採際在財罪殺雑酸賛支志枝師資飼示似識質舎謝授修述術準序招証象賞条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築貯張停提程適統堂銅導得毒独任燃能破犯判版比肥非費備評貧布婦武復複仏粉編弁保墓報豊防貿暴脈務夢迷綿輸余容略留領歴",
    6: "胃異遺域宇映延沿恩我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴券絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除承将傷障蒸針仁垂推寸盛聖誠舌宣専泉洗染銭善奏窓創装層操蔵臓存尊退宅担探段暖値宙忠著庁頂腸潮賃痛敵展討党糖届難乳認納脳派拝背肺俳班晩否批秘腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優預幼欲翌乱卵覧裏律臨朗論"
  };

  // 学年別変換用 熟語優先読み辞書
  var WORD_READINGS = [
    ["自己調整", "じこちょうせい"], ["統合的理解", "とうごうてきりかい"], ["総合的発揮", "そうごうてきはっき"],
    ["家庭学習", "かていがくしゅう"], ["見方・考え方", "みかた・かんがえかた"], ["考え方", "かんがえかた"],
    ["見方", "みかた"], ["探究度", "たんきゅうど"], ["探究的", "たんきゅうてき"], ["探究者", "たんきゅうしゃ"],
    ["探究", "たんきゅう"], ["構造化", "こうぞうか"], ["構造的", "こうぞうてき"], ["構造", "こうぞう"],
    ["根拠", "こんきょ"], ["論証", "ろんしょう"], ["仮説", "かせつ"], ["検証", "けんしょう"],
    ["比較", "ひかく"], ["分類", "ぶんるい"], ["関係", "かんけい"], ["規則性", "きそくせい"],
    ["規則", "きそく"], ["法則", "ほうそく"], ["変化", "へんか"], ["対応", "たいおう"],
    ["一般化", "いっぱんか"], ["多角的", "たかくてき"], ["多面的", "ためんてき"], ["視点", "してん"],
    ["獲得", "かくとく"], ["証拠", "しょうこ"], ["理由", "りゆう"], ["具体例", "ぐたいれい"],
    ["具体的", "ぐたいてき"], ["観点", "かんてん"], ["評価", "ひょうか"], ["整理", "せいり"],
    ["工夫", "くふう"], ["予想", "よそう"], ["発見", "はっけん"], ["振り返り", "ふりかえり"],
    ["振り返", "ふりかえ"], ["変容", "へんよう"], ["転移", "てんい"], ["活用", "かつよう"],
    ["課題", "かだい"], ["解決", "かいけつ"], ["問題", "もんだい"], ["説明", "せつめい"],
    ["表現", "ひょうげん"], ["構成", "こうせい"], ["効果", "こうか"], ["要約", "ようやく"],
    ["対比", "たいひ"], ["推敲", "すいこう"], ["主張", "しゅちょう"], ["条件制御", "じょうけんせいぎょ"],
    ["条件", "じょうけん"], ["要因", "よういん"], ["結果", "けっか"], ["資料", "しりょう"],
    ["背景", "はいけい"], ["因果", "いんが"], ["推移", "すいい"], ["持続可能", "じぞくかのう"],
    ["場面", "ばめん"], ["目的", "もくてき"], ["状況", "じょうきょう"], ["語順", "ごじゅん"],
    ["文化", "ぶんか"], ["意見", "いけん"], ["情報", "じょうほう"], ["分析", "ぶんせき"],
    ["手順", "てじゅん"], ["協働", "きょうどう"], ["実生活", "じっせいかつ"], ["生活", "せいかつ"],
    ["他教科", "たきょうか"], ["教科", "きょうか"], ["単元", "たんげん"], ["既習", "きしゅう"],
    ["知識", "ちしき"], ["技能", "ぎのう"], ["基礎", "きそ"], ["定着", "ていちゃく"],
    ["反復", "はんぷく"], ["開拓者", "かいたくしゃ"], ["芽生え", "めばえ"], ["構築者", "こうちくしゃ"],
    ["星渡り", "ほしわたり"], ["真理", "しんり"], ["使い手", "つかいて"], ["丁寧", "ていねい"],
    ["要点", "ようてん"], ["重要", "じゅうよう"], ["色分け", "いろわけ"], ["書き込み", "かきこみ"],
    ["図表", "ずひょう"], ["矢印", "やじるし"], ["余白", "よはく"], ["見出し", "みだし"],
    ["疑問", "ぎもん"], ["挑戦", "ちょうせん"], ["特典", "とくてん"], ["報酬", "ほうしゅう"],
    ["交換", "こうかん"], ["星樹", "ほしじゅ"], ["星座", "せいざ"], ["未接続", "みせつぞく"],
    ["保存", "ほぞん"], ["記録", "きろく"], ["提出", "ていしゅつ"], ["重複", "ちょうふく"],
    ["写真", "しゃしん"], ["画像", "がぞう"], ["確認", "かくにん"], ["特徴", "とくちょう"],
    ["言葉", "ことば"], ["自分", "じぶん"], ["仲間", "なかま"], ["友だち", "ともだち"],
    ["別解", "べっかい"], ["計算", "けいさん"], ["算数", "さんすう"], ["数学", "すうがく"],
    ["国語", "こくご"], ["理科", "りか"], ["社会", "しゃかい"], ["英語", "えいご"],
    ["総合", "そうごう"], ["段階", "だんかい"], ["到達", "とうたつ"], ["伸びしろ", "のびしろ"],
    ["指導", "しどう"], ["学習", "がくしゅう"], ["意識", "いしき"], ["自律的", "じりつてき"],
    ["循環", "じゅんかん"], ["最高", "さいこう"], ["最初", "さいしょ"], ["最後", "さいご"],
    ["大切", "たいせつ"], ["大事", "だいじ"], ["方法", "ほうほう"], ["複数", "ふくすう"],
    ["共通点", "きょうつうてん"], ["相違点", "そういてん"], ["納得", "なっとく"], ["疑問点", "ぎもんてん"],
    ["身の回り", "みのまわり"], ["出来事", "できごと"], ["日常", "にちじょう"], ["家族", "かぞく"],
    ["先生", "せんせい"], ["今回", "こんかい"], ["次回", "じかい"], ["改善", "かいぜん"],
    ["次", "つぎ"], ["前", "まえ"], ["同", "おな"], ["違", "ちが"], ["考", "かんが"],
    ["分", "わ"], ["書", "か"], ["読", "よ"], ["調", "しら"], ["比", "くら"],
    ["見", "み"], ["使", "つか"], ["作", "つく"], ["増", "ふ"], ["高", "たか"],
    ["深", "ふか"], ["広", "ひろ"], ["強", "つよ"], ["新", "あたら"], ["多", "おお"],
    ["少", "すく"], ["長", "なが"], ["短", "みじか"], ["良", "よ"], ["思", "おも"],
    ["知", "し"], ["言", "い"], ["話", "はな"], ["聞", "き"], ["表", "ひょう"],
    ["示", "しめ"], ["試", "ため"], ["進", "すす"], ["続", "つづ"], ["決", "き"],
    ["変", "か"], ["残", "のこ"], ["集", "あつ"], ["結", "むす"], ["働", "はたら"],
    ["伝", "つた"], ["育", "そだ"], ["拓", "ひら"], ["遊", "あそ"], ["数", "かず"],
    ["図", "ず"], ["線", "せん"], ["点", "てん"], ["色", "いろ"], ["赤", "あか"],
    ["青", "あお"], ["黄", "き"], ["緑", "みどり"], ["黒", "くろ"], ["実", "じつ"],
    ["例", "れい"], ["別", "べつ"], ["他", "ほか"], ["全", "ぜん"], ["毎", "まい"],
    ["今", "いま"], ["回", "かい"], ["度", "ど"], ["目", "め"], ["手", "て"],
    ["力", "ちから"], ["心", "こころ"], ["星", "ほし"], ["券", "けん"], ["枠", "わく"],
    ["枚", "まい"], ["種", "しゅ"], ["個", "こ"], ["量", "りょう"], ["質", "しつ"],
    ["率", "りつ"], ["値", "あたい"], ["差", "さ"], ["問", "と"], ["答", "こた"],
    ["家", "いえ"], ["庭", "にわ"], ["飾", "かざ"], ["花", "はな"], ["木", "き"],
    ["足", "た"], ["加", "くわ"], ["添", "そ"], ["伸", "の"], ["近", "ちか"],
    ["明", "あき"], ["確", "たし"], ["並", "なら"], ["抜", "ぬ"], ["繋", "つな"]
  ];

  // Phase 139: 生徒向けコメント用の追加熟語・単字読み辞書（未習漢字を「・」にせず自然なひらがなへ変換）
  var EXTRA_WORD_READINGS_P139 = [
    ["小学校", "しょうがっこう"], ["中学校", "ちゅうがっこう"], ["家庭学習", "かていがくしゅう"],
    ["自主学習", "じしゅがくしゅう"], ["教科書", "きょうかしょ"], ["小テスト", "しょうテスト"],
    ["解き直し", "ときなおし"], ["解き直", "ときなお"], ["見直し", "みなおし"], ["見直", "みなお"],
    ["見返", "みかえ"], ["書き込", "かきこ"], ["書き出", "かきだ"], ["書ける", "かける"],
    ["積み上", "つみあ"], ["取り組", "とりく"], ["読み取", "よみと"], ["当ては", "あては"],
    ["落ち着", "おちつ"], ["気づき", "きづき"], ["気づ", "きづ"], ["気付", "きづ"],
    ["確かめ", "たしかめ"], ["確か", "たしか"], ["間違え", "まちがえ"], ["間違い", "まちがい"],
    ["間違", "まちが"], ["分かっ", "わかっ"], ["分かる", "わかる"], ["分かり", "わかり"],
    ["分かりやすく", "わかりやすく"], ["分かりやすい", "わかりやすい"],
    ["振り返り", "ふりかえり"], ["振り返", "ふりかえ"], ["ふり返り", "ふりかえり"], ["ふり返", "ふりかえ"],
    ["丸写し", "まるうつし"], ["丸付け", "まるつけ"], ["丸つけ", "まるつけ"], ["途中式", "とちゅうしき"],
    ["途中", "とちゅう"], ["吹き出し", "ふきだし"], ["消しゴム", "けしゴム"], ["色分け", "いろわけ"],
    ["筋道", "すじみち"], ["組み立て", "くみたて"], ["身の回り", "みのまわり"], ["当たり前", "あたりまえ"],
    ["主体的", "しゅたいてき"], ["自律的", "じりつてき"], ["自立的", "じりつてき"], ["具体的", "ぐたいてき"],
    ["計画的", "けいかくてき"], ["継続的", "けいぞくてき"], ["実践的", "じっせんてき"],
    ["実行力", "じっこうりょく"], ["復習力", "ふくしゅうりょく"], ["思考力", "しこうりょく"],
    ["表現力", "ひょうげんりょく"], ["判断力", "はんだんりょく"], ["学習法", "がくしゅうほう"],
    ["原因分析", "げんいんぶんせき"], ["自己調整", "じこちょうせい"], ["個人内評価", "こじんないひょうか"],
    ["見通し", "みとおし"], ["見通", "みとお"], ["目指", "めざ"], ["目安", "めやす"], ["目標", "もくひょう"],
    ["計画", "けいかく"], ["設計", "せっけい"], ["作戦", "さくせん"], ["実行", "じっこう"],
    ["継続", "けいぞく"], ["習慣", "しゅうかん"], ["姿勢", "しせい"], ["努力", "どりょく"],
    ["応援", "おうえん"], ["立派", "りっぱ"], ["素敵", "すてき"], ["素晴ら", "すばら"],
    ["丁寧", "ていねい"], ["正確", "せいかく"], ["明確", "めいかく"], ["充実", "じゅうじつ"],
    ["定着", "ていちゃく"], ["基礎", "きそ"], ["基本", "きほん"], ["応用", "おうよう"],
    ["発展", "はってん"], ["演習", "えんしゅう"], ["練習", "れんしゅう"], ["復習", "ふくしゅう"],
    ["予習", "よしゅう"], ["授業", "じゅぎょう"], ["単元", "たんげん"], ["範囲", "はんい"],
    ["内容", "ないよう"], ["項目", "こうもく"], ["課題", "かだい"], ["問題", "もんだい"],
    ["例題", "れいだい"], ["類題", "るいだい"], ["解答", "かいとう"], ["誤答", "ごとう"],
    ["正答", "せいとう"], ["正解", "せいかい"], ["計算", "けいさん"], ["漢字", "かんじ"],
    ["図形", "ずけい"], ["数量", "すうりょう"], ["性質", "せいしつ"], ["関係", "かんけい"],
    ["規則", "きそく"], ["法則", "ほうそく"], ["理由", "りゆう"], ["根拠", "こんきょ"],
    ["事実", "じじつ"], ["意見", "いけん"], ["出典", "しゅってん"], ["情報", "じょうほう"],
    ["整理", "せいり"], ["表現", "ひょうげん"], ["説明", "せつめい"], ["要約", "ようやく"],
    ["比較", "ひかく"], ["分析", "ぶんせき"], ["追究", "ついきゅう"], ["探究", "たんきゅう"],
    ["挑戦", "ちょうせん"], ["工夫", "くふう"], ["調整", "ちょうせい"], ["改善", "かいぜん"],
    ["成長", "せいちょう"], ["変化", "へんか"], ["変容", "へんよう"], ["結果", "けっか"],
    ["予想", "よそう"], ["原因", "げんいん"], ["仕組み", "しくみ"], ["特徴", "とくちょう"],
    ["条件", "じょうけん"], ["視点", "してん"], ["観点", "かんてん"], ["段階", "だんかい"],
    ["水準", "すいじゅん"], ["到達", "とうたつ"], ["評価", "ひょうか"], ["記録", "きろく"],
    ["提出", "ていしゅつ"], ["添付", "てんぷ"], ["資料", "しりょう"], ["紙面", "しめん"],
    ["記述", "きじゅつ"], ["記入", "きにゅう"], ["未記入", "みきにゅう"], ["確認", "かくにん"],
    ["選択", "せんたく"], ["決定", "けってい"], ["開始", "かいし"], ["完結", "かんけつ"],
    ["完了", "かんりょう"], ["継続", "けいぞく"], ["累計", "るいけい"], ["前回", "ぜんかい"],
    ["今回", "こんかい"], ["次回", "じかい"], ["明日", "あした"], ["今日", "きょう"],
    ["昨日", "きのう"], ["毎日", "まいにち"], ["冒頭", "ぼうとう"], ["最初", "さいしょ"],
    ["最後", "さいご"], ["時間", "じかん"], ["番号", "ばんごう"], ["記号", "きごう"],
    ["手順", "てじゅん"], ["方法", "ほうほう"], ["手段", "しゅだん"], ["道具", "どうぐ"],
    ["教材", "きょうざい"], ["音読", "おんどく"], ["対話", "たいわ"], ["仲間", "なかま"],
    ["友達", "ともだち"], ["友だち", "ともだち"], ["自分", "じぶん"], ["自力", "じりき"],
    ["能力", "のうりょく"], ["苦手", "にがて"], ["得意", "とくい"], ["得意", "とくい"],
    ["減点", "げんてん"], ["主役", "しゅやく"], ["芽生え", "めばえ"], ["活用", "かつよう"],
    ["博士", "はかせ"], ["一歩", "いっぽ"], ["一手", "いって"], ["一言", "ひとこと"],
    ["一文", "ひとぶん"], ["一行", "いちぎょう"], ["１文", "1ぶん"], ["１行", "1ぎょう"],
    ["参照", "さんしょう"], ["依存", "いぞん"], ["指示", "しじ"], ["待機", "たいき"],
    ["省い", "はぶい"], ["省く", "はぶく"], ["写す", "うつす"], ["写し", "うつし"],
    ["消さ", "けさ"], ["消す", "けす"], ["残し", "のこし"], ["残す", "のこす"],
    ["残っ", "のこっ"], ["始め", "はじめ"], ["終え", "おえ"], ["終わ", "おわ"],
    ["解い", "とい"], ["解く", "とく"], ["解け", "とけ"], ["選ん", "えらん"],
    ["選ぶ", "えらぶ"], ["選び", "えらび"], ["試し", "ためし"], ["試す", "ためす"],
    ["試そ", "ためそ"], ["調べ", "しらべ"], ["比べ", "くらべ"], ["分け", "わけ"],
    ["付け", "つけ"], ["添え", "そえ"], ["加え", "くわえ"], ["広げ", "ひろげ"],
    ["深め", "ふかめ"], ["伸ば", "のば"], ["伸び", "のび"], ["育て", "そだて"],
    ["育っ", "そだっ"], ["伝え", "つたえ"], ["表し", "あらわし"], ["表そ", "あらわそ"],
    ["表す", "あらわす"], ["捉え", "とらえ"], ["向け", "むけ"], ["向き", "むき"],
    ["動かし", "うごかし"], ["動かす", "うごかす"], ["進み", "すすみ"], ["進め", "すすめ"],
    ["続け", "つづけ"], ["続く", "つづく"], ["決め", "きめ"], ["変え", "かえ"],
    ["置い", "おい"], ["置く", "おく"], ["開い", "ひらい"], ["開く", "ひらく"],
    ["学ん", "まな"], ["学ぶ", "まなぶ"], ["学び", "まなび"], ["考え", "かんがえ"],
    ["書き", "かき"], ["書く", "かく"], ["書こ", "かこ"], ["書い", "かい"],
    ["読み", "よみ"], ["読む", "よむ"], ["見て", "みて"], ["見る", "みる"],
    ["見つけ", "みつけ"], ["使い", "つかい"], ["使う", "つかう"], ["使っ", "つかっ"],
    ["作り", "つくり"], ["作る", "つくる"], ["作っ", "つくっ"], ["持ち", "もち"],
    ["持つ", "もつ"], ["もって", "もって"], ["横", "よこ"], ["跡", "あと"],
    ["印", "しるし"], ["枠", "わく"], ["欄", "らん"], ["声", "こえ"], ["頭", "あたま"],
    ["手元", "てもと"], ["場所", "ばしょ"], ["時代", "じだい"], ["生活", "せいかつ"],
    ["暮らし", "くらし"], ["健康", "けんこう"], ["安全", "あんぜん"], ["便利", "べんり"],
    ["社会", "しゃかい"], ["理科", "りか"], ["国語", "こくご"], ["算数", "さんすう"],
    ["数学", "すうがく"], ["英語", "えいご"], ["外国語", "がいこくご"], ["音楽", "おんがく"],
    ["図画工作", "ずがこうさく"], ["美術", "びじゅつ"], ["保健体育", "ほけんたいいく"],
    ["技術", "ぎじゅつ"], ["家庭", "かてい"], ["総合", "そうごう"], ["教科", "きょうか"],
    ["語順", "ごじゅん"], ["音色", "ねいろ"], ["強弱", "きょうじゃく"], ["材料", "ざいりょう"],
    ["現代", "げんだい"], ["人々", "ひとびと"], ["物事", "ものごと"], ["言葉", "ことば"],
    ["場面", "ばめん"], ["相手", "あいて"], ["働き", "はたらき"], ["飾", "かざ"],
    ["称え", "たたえ"], ["遂げ", "とげ"], ["伴", "ともな"], ["痕跡", "あと"],
    ["自覚", "じかく"], ["機能", "きのう"], ["十分", "じゅうぶん"], ["一定", "いってい"],
    ["別", "べつ"], ["他", "ほか"], ["次", "つぎ"], ["前", "まえ"], ["後", "あと"],
    ["今", "いま"], ["日", "にち"], ["月", "つき"], ["年", "ねん"], ["回", "かい"],
    ["点", "てん"], ["線", "せん"], ["図", "ず"], ["表", "ひょう"], ["式", "しき"],
    ["問", "もん"], ["答", "こたえ"], ["力", "ちから"], ["心", "こころ"], ["目", "め"],
    ["手", "て"], ["話", "はなし"], ["音", "おと"], ["色", "いろ"], ["形", "かたち"],
    ["数", "かず"], ["量", "りょう"], ["質", "しつ"], ["良", "よ"], ["悪", "わる"],
    ["高", "たか"], ["低", "ひく"], ["多", "おお"], ["少", "すく"], ["長", "なが"],
    ["短", "みじか"], ["大", "おお"], ["小", "ちい"], ["新", "あたら"], ["古", "ふる"],
    ["強", "つよ"], ["弱", "よわ"], ["明", "あか"], ["早", "はや"], ["近", "ちか"],
    ["遠", "とお"], ["広", "ひろ"], ["深", "ふか"], ["重", "おも"], ["軽", "かる"],
    ["正", "ただ"], ["同", "おな"], ["違", "ちが"], ["似", "に"], ["真", "ま"]
  ];
  var ALL_WORD_READINGS_P139 = EXTRA_WORD_READINGS_P139.concat(WORD_READINGS).sort(function (a, b) {
    return b[0].length - a[0].length;
  });

  // 中学1〜3年で段階的に許容する基本常用漢字（小1〜6の1,026字に追加）
  var JH_EXTRA_KANJI = {
    7: "依違為慰域隠詠鋭閲縁汚押奥菓暇靴箇稼雅介戒皆較獲嚇掛括渇滑鎌乾勧喚勘換敢緩艦鑑含奇祈軌既輝儀戯犠擬菊吉喫却脚虐及丘朽巨拒拠虚距享京驚仰凝暁斤緊謹駆愚偶遇屈掘繰啓掲携継慶憩鶏迎鯨撃傑肩軒遣顕幻玄弦孤弧誇鼓互呉娯御悟碁江甲坑抗攻更恒肯拘肯郊香貢控絞慌硬稿綱衡購拷剛豪克酷獄込魂懇",
    8: "佐唆詐鎖彩砕宰栽斎裁剤咲崎削搾錯桜冊撮擦察雑皿桟傘惨暫伺刺嗣施旨脂紫詞誌雌賜諮侍慈滋璽軸執湿漆疾芝赦斜煮遮邪蛇酌釈爵寂朱狩殊珠趣寿儒囚州舟秀臭袖羞愁酬醜蹴襲汁充柔渋銃獣叔淑粛塾熟俊瞬旬巡盾准殉循潤遵庶緒如叙徐除償匠升召奨宵尚床彰抄掌晶焦硝粧詔詳象賞障礁衝訟証象鐘丈冗浄剰畳嬢譲醸錠嘱飾殖辱尻伸辛侵唇娠振浸紳診寝慎審震薪刃仁尽迅陣尋",
    9: "吹垂帥推水酔睡錘随髄枢崇据杉澄寸瀬是井姓征性青政星牲省清盛婿晴勢聖誠精製誓静請整斉税隻席惜斥籍摂節説雪絶舌仙先千占宣専泉浅洗染扇栓旋船戦践銭銑潜線遷選薦繊鮮全前善漸然禅繕塑措疎礎租粗素組訴阻僧創双倉喪壮奏爽層捜掃挿操早曹巣争相窓総草荘葬蒼装走送遭霜騒像増憎臓蔵贈造促側則即息捉束測足速俗属賊族続卒袖損村孫尊他多太妥堕惰打駄耐怠胎泰袋貸退逮隊滞態戴替大代台第題滝卓拓沢託択諾濁但達脱奪棚誰丹単担探淡炭短端胆鍛壇弾断暖段男談値知地池痴稚置致遅築畜竹蓄逐秩窒茶着嫡中仲宙忠抽昼柱注虫衷鋳駐著貯丁弔庁兆町長挑帳張彫眺釣頂鳥朝貼超腸跳徴嘲澄聴懲直勅捗沈珍朕陳賃鎮"
  };

  // 学年の現在月（4月=1か月目〜3月=12か月目）から当該学年の既習推定割合を算出
  function getSchoolMonthProgress(monthInput) {
    var m = Number(monthInput);
    if (!isFinite(m) || m < 1 || m > 12) {
      try { m = new Date().getMonth() + 1; } catch (_) { m = 12; }
    }
    var idx = (m >= 4) ? (m - 3) : (m + 9); // 4月=1 .. 12月=9, 1月=10, 2月=11, 3月=12
    var table = [0, 0.08, 0.15, 0.23, 0.31, 0.36, 0.46, 0.56, 0.66, 0.76, 0.85, 0.93, 1.00];
    return { month: m, schoolMonthIndex: idx, ratio: table[idx] != null ? table[idx] : 0.76 };
  }

  // 学年×月別の許可漢字セット（前学年までは100%＋当該学年は月進度に応じた安全範囲）
  var allowedCache = {};
  function getAllowedKanjiSetForGradeMonth(gradeNum, monthInput) {
    var g = Math.max(1, Math.min(9, Math.floor(Number(gradeNum) || 5)));
    var prog = getSchoolMonthProgress(monthInput);
    var cacheKey = g + "_" + prog.month;
    if (allowedCache[cacheKey]) return allowedCache[cacheKey];

    var set = {};
    // 前学年までの小学校配当漢字は100%既習
    var prevElemMax = Math.min(6, g - 1);
    for (var lv = 1; lv <= prevElemMax; lv++) {
      var charsPrev = KANJI_BY_GRADE[lv] || "";
      for (var i = 0; i < charsPrev.length; i++) set[charsPrev[i]] = true;
    }
    if (g <= 6) {
      // 当該学年の漢字は月進度に応じて安全に既習推定分のみ許可（五十音順偏りを抑えるため均等サンプリング）
      var curChars = KANJI_BY_GRADE[g] || "";
      var allowCnt = Math.floor(curChars.length * prog.ratio);
      if (allowCnt >= curChars.length) {
        for (var j = 0; j < curChars.length; j++) set[curChars[j]] = true;
      } else if (allowCnt > 0) {
        // 頻出基礎字（学年別によく使う字）を優先しつつ均等枠で許可
        var step = curChars.length / allowCnt;
        for (var k = 0; k < allowCnt; k++) {
          var idx = Math.min(curChars.length - 1, Math.floor(k * step));
          set[curChars[idx]] = true;
        }
      }
    } else {
      // 中1〜中3：小学校全1,026字は100%既習＋前中学年100%＋当該中学年は月進度分
      for (var eLv = 1; eLv <= 6; eLv++) {
        var eChars = KANJI_BY_GRADE[eLv] || "";
        for (var ei = 0; ei < eChars.length; ei++) set[eChars[ei]] = true;
      }
      for (var jLv = 7; jLv < g; jLv++) {
        var jPrev = JH_EXTRA_KANJI[jLv] || "";
        for (var ji = 0; ji < jPrev.length; ji++) set[jPrev[ji]] = true;
      }
      var jCur = JH_EXTRA_KANJI[g] || "";
      var jAllow = Math.floor(jCur.length * prog.ratio);
      for (var jk = 0; jk < jAllow; jk++) set[jCur[jk]] = true;
    }
    allowedCache[cacheKey] = set;
    return set;
  }

  function getAllowedKanjiSet(gradeNum) {
    return getAllowedKanjiSetForGradeMonth(gradeNum);
  }

  function isKanjiChar(ch) {
    var code = ch.charCodeAt(0);
    return (code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3400 && code <= 0x4dbf) || ch === "々";
  }

  function parseGradeNum(raw) {
    if (typeof raw === "number" && isFinite(raw)) return Math.max(1, Math.min(9, Math.round(raw)));
    var s = String(raw || "").trim();
    if (!s) {
      try {
        var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
        if (st && st.grade) s = String(st.grade);
      } catch (_) { void _; }
    }
    var mJ = /中\s*([1-3])|j([1-3])|jh([1-3])/i.exec(s);
    if (mJ) return 6 + parseInt(mJ[1] || mJ[2] || mJ[3], 10);
    var mE = /小\s*([1-6])|e([1-6])/i.exec(s);
    if (mE) return parseInt(mE[1] || mE[2], 10);
    var mN = /(\d+)/.exec(s);
    if (mN) {
      var n = parseInt(mN[1], 10);
      if (n >= 1 && n <= 9) return n;
    }
    return 5;
  }

  function gradeNumToLabel(g) {
    var n = parseGradeNum(g);
    return n <= 6 ? ("小" + n) : ("中" + (n - 6));
  }

  function toGradeReadableText(text, gradeInput, monthInput) {
    var out = String(text || "");
    if (!out) return "";
    var g = parseGradeNum(gradeInput);
    var allowed = getAllowedKanjiSetForGradeMonth(g, monthInput);
    if (!allowed) return out;
    for (var i = 0; i < ALL_WORD_READINGS_P139.length; i++) {
      var word = ALL_WORD_READINGS_P139[i][0];
      if (out.indexOf(word) === -1) continue;
      var hasUnlearned = false;
      for (var c = 0; c < word.length; c++) {
        if (isKanjiChar(word[c]) && !allowed[word[c]]) { hasUnlearned = true; break; }
      }
      if (hasUnlearned) out = out.split(word).join(ALL_WORD_READINGS_P139[i][1]);
    }
    // 未習漢字が単独で残った場合も「・」で潰さず、小1〜小6はひらがな化できなかった語だけ保持／中1〜3も可読性維持
    if (g <= 6) {
      var res = "";
      for (var k = 0; k < out.length; k++) {
        var ch = out[k];
        if (isKanjiChar(ch) && !allowed[ch]) {
          // 熟語辞書で拾い切れなかった単字はひらがな変換を試みる
          var rep = "";
          for (var w = 0; w < ALL_WORD_READINGS_P139.length; w++) {
            if (ALL_WORD_READINGS_P139[w][0] === ch) { rep = ALL_WORD_READINGS_P139[w][1]; break; }
          }
          res += rep || ch;
        } else {
          res += ch;
        }
      }
      return res;
    }
    return out;
  }

  var STAGES = [
    { no: 1, title: "学びの芽生え", easyTitle: "まなびの めばえ" },
    { no: 2, title: "基礎の定着者", easyTitle: "きその ていちゃく" },
    { no: 3, title: "整理の工夫者", easyTitle: "せいりの くふう" },
    { no: 4, title: "要点の構造化", easyTitle: "ようてんの まとめ" },
    { no: 5, title: "問いの開拓者", easyTitle: "といの かいたく" },
    { no: 6, title: "見方・考え方の使い手", easyTitle: "みかた・かんがえかた" },
    { no: 7, title: "根拠と論証の探究者", easyTitle: "わけと しょうこ" },
    { no: 8, title: "統合的理解の構築者", easyTitle: "つながりを つくる人" },
    { no: 9, title: "自己調整のマスター", easyTitle: "じぶんで のばす人" },
    { no: 10, title: "真理を拓く星渡り", easyTitle: "ほしわたりの たんきゅう" }
  ];

  // ステージ別の「次はこんなことにチャレンジしよう」提案（発達段階別）
  var NEXT_CHALLENGES = [
    { low: "つぎは ノートを もうすこし ていねいに かいて、だいじな ところに せんを ひいてみよう！", mid: "次は大事な言葉に色を1つ足して、見やすいノート作りにチャレンジしよう！", jh: "次は重要語句や手順を漏れなくまとめ、見返しやすい基礎ノートにチャレンジしよう！" },
    { low: "つぎは 赤や 青の いろえんぴつを つかって、だいじな ことばを めだたせてみよう！", mid: "次は見出しや色分けを使って、大事なところがパッと見て分かる工夫にチャレンジしよう！", jh: "次は色分け・囲み・箇条書きを使い分けて、要点の視覚的な整理にチャレンジしよう！" },
    { low: "つぎは かんたんな 図や やじるしを 1つ かいて まとめてみよう！", mid: "次は図・表・矢印を1つ使って、自分の言葉でまとめることにチャレンジしよう！", jh: "次は図表や矢印で要素同士の関係をつなぎ、自分の言葉で構造化することにチャレンジしよう！" },
    { low: "つぎは べんきょうして ふしぎに おもった「なぜ？」を 1つ かいてみよう！", mid: "次は「なぜこうなるのかな？」「もし〜だったら？」と自分だけの問いを1つ立ててみよう！", jh: "次は学習内容から自分なりの疑問や仮説（もし〜なら…）を設定することにチャレンジしよう！" },
    { low: "つぎは まえに ならった ことと「おなじ」「ちがう」を 見くらべて かいてみよう！", mid: "次は「比べる・きまりを見つける・理由をさがす」など教科の見方を使って調べてみよう！", jh: "次は教科特有の見方・考え方を意識し、規則性や因果関係を言葉で説明することにチャレンジしよう！" },
    { low: "つぎは「〜だから こうなるよ」と わけを そえて せつめいしてみよう！", mid: "次は図やデータ・具体例を証拠にして、「〜だから〜といえる」と説明するのにチャレンジしよう！", jh: "次はデータ・具体例・別解を比較検討し、根拠を示して論理的に説明することにチャレンジしよう！" },
    { low: "つぎは ほかの べんきょうと にている ところを さがして つなげてみよう！", mid: "次は別の単元で習ったことと結びつけて、「どちらも同じ考え方だ！」を見つけてみよう！", jh: "次は既習単元や他教科の知識と結びつけ、中核となる原理・概念として統合することにチャレンジしよう！" },
    { low: "つぎは「さいしょは 〜だと おもったけど、〜と わかった」と じぶんの かわった ところを かいてみよう！", mid: "次は「最初は〜と思ったけれど、〜と気づいた」と自分の考えの変化を振り返ってみよう！", jh: "次は自分のつまずきや思考の変容を振り返り、学び方を改善した工夫まで記録してみよう！" },
    { low: "つぎは うちの くらしの なかで つかえる ところを さがして、おうちの 人に はなしてみよう！", mid: "次は学んだことを家のくらしや身の回りの出来事とつなげて、新しい疑問を1つ作ってみよう！", jh: "次は学んだ知を実社会の課題へ応用し、そこから生まれた新たな探究テーマを書き出してみよう！" },
    { low: "すごい たんきゅう力だよ！ つぎは ともだちに しょうかい できる じぶんだけの はかせノートを つくってみよう！", mid: "すばらしい探究力！次は友達にも分かりやすく伝えられる「ミニ研究まとめ」にチャレンジしよう！", jh: "最高水準の探究です！次は複数の視点や他教科の知を融合させたオリジナル探究レポートに挑んでみよう！" }
  ];

  var SUBJECT_LEXICON = {
    "国語": ["言葉", "ことば", "働き", "はたらき", "構成", "表現", "効果", "視点", "根拠", "要約", "まとめ", "対比", "くらべ", "比べる", "主張", "理由", "わけ", "推敲", "書き直", "気持ち", "きもち", "場面", "作者", "筆者", "引用"],
    "算数": ["関係", "きまり", "計算", "筆算", "九九", "分数", "小数", "図", "表", "グラフ", "面積", "割合", "比例", "単位", "予想", "たしかめ", "べつのやり方", "もう一つ", "式", "説明"],
    "数学": ["関係", "きまり", "規則", "変化", "対応", "場合分け", "一般化", "別解", "図", "表", "グラフ", "式", "方程式", "関数", "証明", "説明", "面積", "割合", "比例", "確率", "因数分解", "平方根", "パターン"],
    "理科": ["比較", "くらべ", "関係", "条件", "同じ条件", "変える", "仮説", "予想", "検証", "実験", "観察", "結果", "考察", "要因", "原因", "エネルギー", "粒子", "生命", "地球", "温度", "重さ", "体積", "光", "電気", "はたらき"],
    "社会": ["位置", "場所", "広がり", "地図", "推移", "移り変わり", "変化", "昔", "今", "多面的", "多角的", "因果", "理由", "背景", "資料", "グラフ", "くらし", "持続", "工夫", "歴史", "産業", "地域", "つながり"],
    "英語": ["場面", "目的", "状況", "伝え", "相手", "語順", "文の形", "文化", "ちがい", "言い換え", "意見", "理由", "because", "think", "why", "発音", "表現", "会話", "まとめ"],
    "音楽": ["音色", "旋律", "リズム", "強弱", "速度", "和音", "構成", "合唱", "合奏", "演奏", "表現", "響き", "イメージ", "雰囲気", "曲想", "拍子"],
    "図画工作": ["形", "色", "配色", "工作", "立体", "材料", "道具", "くふう", "イメージ", "表現", "かんしょう", "絵", "デザイン"],
    "美術": ["形", "色彩", "配色", "構図", "光と影", "遠近法", "立体", "質感", "主題", "デッサン", "スケッチ", "表現", "工夫", "イメージ", "鑑賞"],
    "保健体育": ["フォーム", "動き", "体力", "記録", "作戦", "チーム", "健康", "安全", "習慣", "生活", "姿勢", "ペース", "応急手当", "予防", "振り返り"],
    "技術": ["設計", "製作", "安全", "強度", "環境負荷", "コスト", "最適化", "トレードオフ", "仕組み", "回路", "プログラミング", "アルゴリズム", "手順", "改善", "工夫"],
    "家庭": ["栄養", "献立", "調理", "衣食住", "被服", "洗濯", "収納", "予算", "消費", "環境", "食品ロス", "省エネ", "家族", "健康", "自立", "工夫"],
    "情報": ["情報", "データ", "整理", "分析", "モデル", "手順", "モラル", "セキュリティ", "検索", "表計算", "活用", "ネットワーク", "デザイン"],
    "総合": ["課題", "探究", "調べ", "協働", "地域", "生活", "くらし", "発表", "提案", "インタビュー", "まとめ", "計画", "振り返り"],
    "その他": ["整理", "分析", "手順", "課題", "調べ", "活用", "工夫", "改善", "振り返", "まとめ", "計画"]
  };

  var QUESTION_WORDS = ["なぜ", "どうして", "なにが", "何が", "どうすれば", "もし", "だろう", "疑問", "問い", "不思議", "ふしぎ", "ちがいは", "違いは", "かな", "？", "?"];
  var EVIDENCE_WORDS = ["だから", "ため", "なぜなら", "理由は", "わけは", "比べると", "くらべると", "一方で", "に対して", "例えば", "たとえば", "結果から", "データ", "図から", "表から", "共通点", "相違点", "ちがい", "似ている", "にている", "証拠", "根拠", "別解", "別の方法"];
  var REFLECT_WORDS = ["最初は", "さいしょは", "前は", "まえは", "変わった", "かわった", "気づいた", "きづいた", "わかった", "分かった", "つまず", "むずかしかった", "難しかった", "次は", "つぎは", "今度", "こんど", "調べてみたい", "試したい", "ためしたい", "生活", "くらし", "家でも", "他の", "ほかの", "つなげて", "活か", "いかし", "見直", "やり方"];
  var OWN_WORDS = ["つまり", "言い換える", "いいかえると", "要するに", "ポイント", "まとめると", "大事", "大切", "たいせつ", "コツ", "公式", "ルール", "きまり", "手順", "しくみ", "仕組み", "つながり"];

  var sessionSubmittedHashes = {};

  function calcPointsForRank(rank) {
    var r = Math.max(1, Math.min(100, Math.round(Number(rank) || 1)));
    var t = (r - 1) / 99;
    return Math.max(30, Math.min(700, Math.round(30 + 670 * Math.pow(t, 1.55))));
  }

  function calcGiftsForRank(rank) {
    var r = Math.max(1, Math.min(100, Math.round(Number(rank) || 1)));
    var gifts = {};
    if (r >= 91) { gifts.starSeed = 2; gifts.hintTicket = 2; gifts.goldenBadge = 1; }
    else if (r >= 71) { gifts.starSeed = 2; gifts.hintTicket = 1; }
    else if (r >= 51) { gifts.starSeed = 1; gifts.hintTicket = 1; }
    else if (r >= 31) { gifts.hintTicket = 1; }
    return gifts;
  }

  function getStageInfo(rank) {
    var r = Math.max(1, Math.min(100, Math.round(Number(rank) || 1)));
    var st = STAGES[Math.min(9, Math.floor((r - 1) / 10))];
    var lv = ((r - 1) % 10) + 1;
    return { no: st.no, lv: lv, title: st.title, easyTitle: st.easyTitle, fullLabel: "Stage " + st.no + ": " + st.title + " Lv." + lv };
  }

  function isSpamText(text) {
    var clean = String(text || "").replace(/\s+/g, "");
    if (!clean) return false;
    if (/(.)\1{4,}/.test(clean)) return true;
    var symOnly = clean.replace(/[ぁ-んァ-ヶ一-龠a-zA-Z0-9]/g, "");
    if (clean.length >= 6 && symOnly.length / clean.length > 0.65) return true;
    var uniq = {};
    for (var i = 0; i < clean.length; i++) uniq[clean[i]] = true;
    return clean.length >= 12 && Object.keys(uniq).length <= 3;
  }

  function findMatchedKeywords(text, list) {
    if (!Array.isArray(list) || !list.length) return [];
    var hits = [], src = String(text || "");
    for (var i = 0; i < list.length; i++) {
      if (src.indexOf(list[i]) !== -1 && hits.indexOf(list[i]) === -1) hits.push(list[i]);
    }
    return hits;
  }

  function simpleHashString(str) {
    var h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ("00000000" + (h2 >>> 0).toString(16)).slice(-8) + ("00000000" + (h1 >>> 0).toString(16)).slice(-8);
  }


  function estimateMetricsFromDataUrlFallback(dataUrl, label) {
    var b64 = String(dataUrl || "").split(",")[1] || "";
    var approxBytes = Math.round(b64.length * 0.75);
    var sample = b64.slice(0, 2048);
    var uniq = {};
    var sum = 0;
    for (var i = 0; i < sample.length; i++) {
      var c = sample.charCodeAt(i);
      uniq[c] = true;
      sum += (c * ((i % 7) + 1));
    }
    var entropyRatio = Math.min(1, Object.keys(uniq).length / 64);
    var sizeFactor = Math.min(1, Math.max(0.08, Math.log(Math.max(512, approxBytes)) / Math.log(260000)));
    var inkRatio = Math.round((8 + sizeFactor * 26 + entropyRatio * 10 + (sum % 7)) * 10) / 10;
    var colorTypes = Math.max(1, Math.min(4, 1 + Math.floor(entropyRatio * 2.5) + (approxBytes > 95000 ? 1 : 0)));
    var activeBlocks = Math.max(4, Math.min(16, Math.round(4 + sizeFactor * 9 + entropyRatio * 3)));
    var densityScore = Math.max(18, Math.min(100, Math.round(inkRatio * 2.4)));
    var structScore = Math.max(24, Math.min(100, Math.round(activeBlocks * 4.5 + entropyRatio * 22 + colorTypes * 7)));
    var hash = "pgimg_" + simpleHashString(String(label || "") + "|" + approxBytes + "|" + sample.slice(0, 180) + "|" + b64.slice(-180));
    return {
      isTextMode: false,
      inkRatio: inkRatio,
      colorTypes: colorTypes,
      activeBlocks: activeBlocks,
      densityScore: densityScore,
      structScore: structScore,
      isBlank: approxBytes < 200,
      isNonNotePhoto: false,
      hash: hash,
      metaText: "密度:" + Math.round(inkRatio) + "% / 色:" + colorTypes + "色 / 構造:" + structScore
    };
  }

  function analyzeImageDataUrl(dataUrl, label) {
    return new Promise(function (resolve) {
      if (!dataUrl || String(dataUrl).indexOf("data:image/") !== 0) {
        resolve(null);
        return;
      }
      if (typeof document === "undefined" || typeof Image === "undefined") {
        resolve(estimateMetricsFromDataUrlFallback(dataUrl, label));
        return;
      }
      var img = new Image();
      img.onload = function () {
        var cvs = null;
        try {
          var w = Math.max(16, img.naturalWidth || img.width || 160);
          var h = Math.max(16, img.naturalHeight || img.height || 160);
          var scale = Math.min(1, 160 / Math.max(w, h));
          var cw = Math.max(16, Math.round(w * scale)), ch = Math.max(16, Math.round(h * scale));
          cvs = document.createElement("canvas");
          cvs.width = cw; cvs.height = ch;
          var ctx = cvs.getContext("2d");
          ctx.drawImage(img, 0, 0, cw, ch);
          var data = ctx.getImageData(0, 0, cw, ch).data;
          var total = cw * ch, brightPx = 0, inkPx = 0, edgePx = 0;
          var cb = { r: 0, b: 0, g: 0, y: 0 }, grid = new Array(16).fill(0), sig = [];
          for (var y = 0; y < ch; y++) {
            for (var x = 0; x < cw; x++) {
              var idx = (y * cw + x) * 4;
              var r = data[idx], gr = data[idx + 1], b = data[idx + 2];
              var lum = 0.299 * r + 0.587 * gr + 0.114 * b;
              var maxC = Math.max(r, gr, b), minC = Math.min(r, gr, b);
              var sat = maxC > 0 ? (maxC - minC) / maxC : 0;
              if (lum >= 175 && sat < 0.22) brightPx++;
              if (lum < 162 || (sat > 0.28 && lum < 225)) {
                inkPx++;
                grid[Math.min(3, Math.floor((y / ch) * 4)) * 4 + Math.min(3, Math.floor((x / cw) * 4))]++;
              }
              if (sat > 0.30 && lum > 35 && lum < 235) {
                if (r > gr + 35 && r > b + 35) cb.r++;
                else if (b > r + 28 && b > gr + 15) cb.b++;
                else if (gr > r + 22 && gr > b + 20) cb.g++;
                else if (r > 165 && gr > 145 && b < 110) cb.y++;
              }
              if (x + 1 < cw) {
                var nLum = 0.299 * data[idx + 4] + 0.587 * data[idx + 5] + 0.114 * data[idx + 6];
                if (Math.abs(lum - nLum) > 36) edgePx++;
              }
              if ((x % Math.max(1, Math.floor(cw / 8)) === 0) && (y % Math.max(1, Math.floor(ch / 8)) === 0)) sig.push(lum < 150 ? "1" : "0");
            }
          }
          var inkRatio = inkPx / total, brightRatio = brightPx / total, edgeRatio = edgePx / total;
          var minCpx = total * 0.003;
          var colorTypes = (cb.r >= minCpx ? 1 : 0) + (cb.b >= minCpx ? 1 : 0) + (cb.g >= minCpx ? 1 : 0) + (cb.y >= minCpx ? 1 : 0);
          var activeBlocks = grid.filter(function (v) { return v >= (total / 16) * 0.05; }).length;
          var densityScore = inkRatio < 0.03 ? 12 : (inkRatio > 0.72 ? 30 : Math.min(100, Math.round(inkRatio * 260)));
          var structScore = Math.min(100, Math.round(activeBlocks * 4.5 + Math.min(35, edgeRatio * 220) + colorTypes * 8));
          var hash = "img_" + simpleHashString(String(label || "") + "|" + dataUrl.length + "|" + w + "x" + h + "|" + sig.join(""));
          try { cvs.width = 0; cvs.height = 0; } catch (_) { void _; }
          resolve({
            isTextMode: false,
            inkRatio: Math.round(inkRatio * 1000) / 10,
            colorTypes: colorTypes,
            activeBlocks: activeBlocks,
            densityScore: densityScore,
            structScore: structScore,
            isBlank: inkRatio < 0.02,
            isNonNotePhoto: brightRatio < 0.12 && inkRatio > 0.68,
            hash: hash,
            metaText: "密度:" + Math.round(inkRatio * 100) + "% / 色:" + colorTypes + "色 / 構造:" + structScore
          });
        } catch (_) {
          try { if (cvs) { cvs.width = 0; cvs.height = 0; } } catch (__) { void __; }
          resolve(estimateMetricsFromDataUrlFallback(dataUrl, label));
        }
      };
      img.onerror = function () {
        resolve(estimateMetricsFromDataUrlFallback(dataUrl, label));
      };
      img.src = dataUrl;
    });
  }

  function analyzeImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error("ノートの写真を選んでください。")); return; }
      var objUrl = "";
      try { if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") objUrl = URL.createObjectURL(file); } catch (_) { void _; }
      var cleanup = function (cvs) {
        if (objUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") { try { URL.revokeObjectURL(objUrl); } catch (_) { void _; } }
        if (cvs) { try { cvs.width = 0; cvs.height = 0; } catch (_) { void _; } }
      };
      var img = new Image();
      img.onload = function () {
        var cvs = null;
        try {
          var w = Math.max(16, img.naturalWidth || img.width || 160);
          var h = Math.max(16, img.naturalHeight || img.height || 160);
          var scale = Math.min(1, 200 / Math.max(w, h));
          var cw = Math.max(16, Math.round(w * scale)), ch = Math.max(16, Math.round(h * scale));
          cvs = document.createElement("canvas");
          cvs.width = cw; cvs.height = ch;
          var ctx = cvs.getContext("2d");
          ctx.drawImage(img, 0, 0, cw, ch);
          var data = ctx.getImageData(0, 0, cw, ch).data;
          var total = cw * ch, brightPx = 0, inkPx = 0, edgePx = 0;
          var cb = { r: 0, b: 0, g: 0, y: 0 }, grid = new Array(16).fill(0), sig = [];
          for (var y = 0; y < ch; y++) {
            for (var x = 0; x < cw; x++) {
              var idx = (y * cw + x) * 4;
              var r = data[idx], gr = data[idx + 1], b = data[idx + 2];
              var lum = 0.299 * r + 0.587 * gr + 0.114 * b;
              var maxC = Math.max(r, gr, b), minC = Math.min(r, gr, b);
              var sat = maxC > 0 ? (maxC - minC) / maxC : 0;
              if (lum >= 175 && sat < 0.22) brightPx++;
              if (lum < 162 || (sat > 0.28 && lum < 225)) {
                inkPx++;
                grid[Math.min(3, Math.floor((y / ch) * 4)) * 4 + Math.min(3, Math.floor((x / cw) * 4))]++;
              }
              if (sat > 0.30 && lum > 35 && lum < 235) {
                if (r > gr + 35 && r > b + 35) cb.r++;
                else if (b > r + 28 && b > gr + 15) cb.b++;
                else if (gr > r + 22 && gr > b + 20) cb.g++;
                else if (r > 165 && gr > 145 && b < 110) cb.y++;
              }
              if (x + 1 < cw) {
                var nLum = 0.299 * data[idx + 4] + 0.587 * data[idx + 5] + 0.114 * data[idx + 6];
                if (Math.abs(lum - nLum) > 36) edgePx++;
              }
              if ((x % Math.max(1, Math.floor(cw / 8)) === 0) && (y % Math.max(1, Math.floor(ch / 8)) === 0)) sig.push(lum < 150 ? "1" : "0");
            }
          }
          var inkRatio = inkPx / total, brightRatio = brightPx / total, edgeRatio = edgePx / total;
          var minCpx = total * 0.003;
          var colorTypes = (cb.r >= minCpx ? 1 : 0) + (cb.b >= minCpx ? 1 : 0) + (cb.g >= minCpx ? 1 : 0) + (cb.y >= minCpx ? 1 : 0);
          var activeBlocks = grid.filter(function (v) { return v >= (total / 16) * 0.05; }).length;
          var densityScore = inkRatio < 0.03 ? 12 : (inkRatio > 0.72 ? 30 : Math.min(100, Math.round(inkRatio * 260)));
          var structScore = Math.min(100, Math.round(activeBlocks * 4.5 + Math.min(35, edgeRatio * 220) + colorTypes * 8));
          var hash = "img_" + simpleHashString((file.size || 0) + "|" + w + "x" + h + "|" + sig.join(""));
          cleanup(cvs);
          resolve({
            inkRatio: Math.round(inkRatio * 1000) / 10,
            colorTypes: colorTypes,
            activeBlocks: activeBlocks,
            densityScore: densityScore,
            structScore: structScore,
            isBlank: inkRatio < 0.02,
            isNonNotePhoto: brightRatio < 0.12 && inkRatio > 0.68,
            hash: hash,
            metaText: "密度:" + Math.round(inkRatio * 100) + "% / 色:" + colorTypes + "色 / 構造:" + structScore
          });
        } catch (err) { cleanup(cvs); reject(err); }
      };
      img.onerror = function () { cleanup(null); reject(new Error("画像を読み込めませんでした。JPG/PNG形式のノート写真を選んでください。")); };
      if (objUrl) img.src = objUrl;
      else {
        var fr = new FileReader();
        fr.onload = function (ev) { img.src = ev.target.result; };
        fr.onerror = function () { reject(new Error("画像の読み込みに失敗しました。")); };
        fr.readAsDataURL(file);
      }
    });
  }


  // ===== Phase 35: 添付資料解析＆プロフィール自動抽出（学年・クラス・番号・氏名・出身小学校・出身中学校） =====
  function toHalfWidthNum(str) {
    return String(str || "").replace(/[０-９]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
  }

  function cleanExtractedField(val) {
    var v = String(val || "").replace(/[\u3000\t]+/g, " ").trim();
    // 同じ行の別ラベルが混入していたらそこで切る
    v = v.replace(/\s*(?:学年|クラス|学級|組|出席番号|番号|氏名|名前|なまえ|出身小学校|出身小|出身中学校|出身中|学校名|教科|日付|年月日)\s*[:：].*$/, "");
    v = v.replace(/^[:：\s・／\/\-ー=＝]+/, "").replace(/[\s,、。;；|｜\]\}）】」』]+$/, "").trim();
    if (v.length > 36) v = v.slice(0, 36).trim();
    return v;
  }

  function normalizeGradeValue(raw) {
    var t = toHalfWidthNum(String(raw || "")).replace(/\s+/g, "");
    var m = t.match(/小(?:学校?)?([1-6])年?生?/);
    if (m) return "小" + m[1];
    m = t.match(/中(?:学校?)?([1-3])年?生?/);
    if (m) return "中" + m[1];
    m = t.match(/^([1-6])年?生?$/);
    if (m) return "小" + m[1];
    return "";
  }

  function normalizeClassValue(raw) {
    var t = toHalfWidthNum(String(raw || "")).replace(/\s+/g, "");
    var m = t.match(/(1[0-2]|[1-9])\s*組?/);
    if (m) {
      var n = parseInt(m[1], 10);
      if (n >= 1 && n <= 12) return n + "組";
    }
    return "";
  }

  function normalizeNumberValue(raw) {
    var t = toHalfWidthNum(String(raw || "")).replace(/\s+/g, "");
    var m = t.match(/(?:No\.?|番号)?\s*(4[0-5]|[1-3][0-9]|[1-9])\s*番?/i);
    if (m) {
      var n = parseInt(m[1], 10);
      if (n >= 1 && n <= 45) return String(n);
    }
    return "";
  }


  function mapSubjectToOption(rawSubj, availableList) {
    var list = Array.isArray(availableList) && availableList.length
      ? availableList
      : (typeof SUBJECT_LEXICON !== "undefined" ? Object.keys(SUBJECT_LEXICON) : ["国語", "算数・数学", "理科", "社会", "英語・外国語", "音楽", "図画工作・美術", "保健体育", "技術", "家庭", "情報・総合・その他"]);
    var t = String(rawSubj || "").replace(/[\s ]/g, "");
    if (!t || t === "家庭学習" || t === "自主学習") return "";
    for (var i = 0; i < list.length; i++) {
      if (list[i] === t) return list[i];
    }
    var rules = [
      { re: /英語|外国語|英文|英単語|英作文|英文法|english/i, keys: ["英語", "英語・外国語", "外国語"] },
      { re: /国語|漢字|古文|漢文|現代文|作文|読書|説明文|物語文|俳句|短歌/, keys: ["国語"] },
      { re: /算数|九九|筆算|わり算|かけ算|たし算|ひき算|帯分数|通分|約分/, keys: ["算数", "算数・数学", "数学"] },
      { re: /数学|方程式|関数|図形|証明|確率|分数|小数|計算|因数分解|連立|一次関数|二次関数|合同|相似|平方根/, keys: ["数学", "算数", "算数・数学"] },
      { re: /理科|実験|観察|化学|物理|生物|地学|電気|電流|磁界|光合成|細胞|天気|気象|地層|水溶液|イオン|中和|天体/, keys: ["理科"] },
      { re: /社会|歴史|地理|公民|憲法|国会|内閣|裁判所|経済|幕府|時代|戦国|江戸|明治|大正|昭和|気候|産業|地図|都道府県/, keys: ["社会"] },
      { re: /音楽|楽譜|和音|合唱|リコーダー|旋律|強弱記号/, keys: ["音楽", "その他"] },
      { re: /図画工作|図工|工作|ねんど|おりがみ|クレヨン/, keys: ["図画工作", "美術", "図画工作・美術"] },
      { re: /美術|デッサン|スケッチ|彫刻|色彩|ポスター|絵画|版画|遠近法/, keys: ["美術", "図画工作", "図画工作・美術"] },
      { re: /保健体育|体育|保健|運動|スポーツ|応急手当|感染症|持久走|バスケットボール|バレーボール|サッカー/, keys: ["保健体育", "体育"] },
      { re: /技術|木材加工|けがき|プログラミング|アルゴリズム|電気回路|エネルギー変換|CAD/, keys: ["技術", "情報", "その他"] },
      { re: /家庭科|家庭(?!学習)|調理|裁縫|栄養|五大栄養素|献立|ミシン|被服|住居|消費生活|食品ロス/, keys: ["家庭", "その他"] },
      { re: /情報モラル|情報活用|情報科|情報|タイピング|データ活用|ICT/i, keys: ["情報", "総合", "その他"] },
      { re: /総合的な学習|総合|探究|調べ学習|SDGs/i, keys: ["総合", "その他"] },
      { re: /その他/, keys: ["その他"] }
    ];
    for (var r = 0; r < rules.length; r++) {
      if (rules[r].re.test(t)) {
        for (var k = 0; k < rules[r].keys.length; k++) {
          var hit = list.find(function (x) { return x === rules[r].keys[k] || x.indexOf(rules[r].keys[k]) >= 0; });
          if (hit) return hit;
        }
        return rules[r].keys[0];
      }
    }
    return "";
  }

  function stripPdfSyntaxNoise(raw) {
    var t = String(raw || "");
    if (!t) return "";
    if (/%PDF-\d\.\d|\/DCTDecode|\/FlateDecode|\/MediaBox|\/Resources|endstream|endobj|startxref/i.test(t)) {
      t = t
        .replace(/%PDF-[0-9.]+/gi, " ")
        .replace(/<<[\s\S]{0,1200}?>>/g, " ")
        .replace(/\b(?:obj|endobj|stream|endstream|xref|trailer|startxref|R|n|f)\b/g, " ")
        .replace(/\/[A-Za-z0-9_.+-]{2,40}/g, " ")
        .replace(/\b(?:CreationDate|ModDate|Producer|Creator|Title|Author|ScanSnap|Scanner|Canon|Epson|Brother|Ricoh|Fuji|Xerox|Adobe|Acrobat|Quartz|Skia|PDFKit|DeviceRGB|DeviceGray|DeviceCMYK|DCTDecode|FlateDecode|XObject|MediaBox|CropBox|Resources|FontDescriptor|CIDFont|ToUnicode|Linearized|ObjStm|Catalog|Subtype|BitsPerComponent|ColorSpace|Length|Filter|Width|Height|Image)\b/gi, " ");
    }
    return t.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ").replace(/\s+/g, " ").trim();
  }

  function isLikelyMojibakeText(raw) {
    var t = String(raw || "").trim();
    if (!t) return false;
    var len = t.length;
    var badCtrl = (t.match(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g) || []).length;
    if (badCtrl >= 2 || (badCtrl >= 1 && len < 24)) return true;
    // Latin-1拡張・記号ゴミ（JPEG/FlateバイナリのLatin-1解釈で頻出する文字群。±×÷°は除外）
    var latinExt = (t.match(/[\u0080-\u00AF\u00B2-\u00B6\u00B8-\u00D6\u00D8-\u00F6\u00F8-\u00FF]/g) || []).length;
    if (latinExt >= 2 || (latinExt >= 1 && latinExt / len >= 0.04)) return true;
    var jpCnt = (t.match(/[ぁ-んァ-ヶ一-龥々ー]/g) || []).length;
    var asciiWordChars = (t.match(/[A-Za-z0-9]/g) || []).length;
    var symCnt = (t.match(/[^\sぁ-んァ-ヶ一-龥々ーA-Za-z0-9０-９、。，．・（）「」『』【】！？!?：:；;＋+\-−×÷＝=／/%.,()\[\]<>^°√π△∠²³±≦≧≠①-⑩]/g) || []).length;
    if (jpCnt === 0) {
      if (symCnt >= 3 && symCnt / len >= 0.12) return true;
      // Phase 140: 純粋な計算式・数式・図形記号行は文字化け誤判定から除外（バイナリゴミ・制御文字は上で既に除外済み）
      var isMathFormulaLine = /[0-9０-９]/.test(t) && /[+＋\-−×÷=＝\/<>°√π△∠²³±]/.test(t) && symCnt === 0;
      if (isMathFormulaLine) return false;
      var realWords = (t.match(/\b[A-Za-z]{3,}\b/g) || []).length;
      if (len >= 12 && realWords === 0 && asciiWordChars / len < 0.72) return true;
    } else if (latinExt >= 1 && jpCnt < 4) {
      return true;
    }
    return false;
  }

  function sanitizeExtractedText(raw) {
    var t = stripPdfSyntaxNoise(raw);
    if (!t) return "";
    var lines = t.split(/[\r\n]+/);
    var kept = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g, "").trim();
      if (!line || line.length < 2) continue;
      if (isLikelyMojibakeText(line)) continue;
      kept.push(line);
    }
    var joined = kept.join("\n").trim();
    if (!joined || isLikelyMojibakeText(joined)) return "";
    return joined;
  }

  function stripPdfBinaryStreams(latin) {
    if (!latin) return "";
    return latin.replace(/stream\r?\n([\s\S]*?)\r?\n?endstream/g, function (full, body, offset) {
      var head = latin.slice(Math.max(0, offset - 360), offset);
      if (/\/(?:DCTDecode|FlateDecode|JBIG2Decode|JPXDecode|CCITTFaxDecode|LZWDecode|RunLengthDecode|Image)\b/i.test(head)) {
        return " ";
      }
      var sampleLen = Math.min(body.length, 512);
      var nonPrint = 0;
      for (var k = 0; k < sampleLen; k++) {
        var c = body.charCodeAt(k);
        if ((c < 32 && c !== 9 && c !== 10 && c !== 13) || c >= 127) nonPrint++;
      }
      if (sampleLen > 0 && nonPrint / sampleLen > 0.08) return " ";
      return full;
    });
  }

  function extractReadableTextFromPdf(ab) {
    if (!ab || !ab.byteLength) return "";
    var u8 = new Uint8Array(ab);
    var scanLen = Math.min(u8.length, 2 * 1024 * 1024);
    var latin = "";
    for (var i = 0; i < scanLen; i += 16384) {
      latin += String.fromCharCode.apply(null, u8.subarray(i, Math.min(scanLen, i + 16384)));
    }
    var cleanLatin = stripPdfBinaryStreams(latin);
    var parts = [];
    var btRe = /BT[\s\S]{1,8000}?ET/g, bm;
    while ((bm = btRe.exec(cleanLatin)) !== null && parts.length < 300) {
      var seg = bm[0];
      var litRe = /\(([^()\\]{2,200})\)/g, lm;
      while ((lm = litRe.exec(seg)) !== null) {
        var val = lm[1].trim();
        if (!val || /^[0-9.\s-]+$/.test(val)) continue;
        if (isLikelyMojibakeText(val)) continue;
        parts.push(val);
      }
    }
    if (parts.join(" ").length < 20) {
      // 圧縮/画像ストリームを除外した非バイナリ領域のみから日本語テキストを抽出
      var stripped = stripPdfSyntaxNoise(cleanLatin);
      var jpRuns = stripped.match(/[ぁ-んァ-ヶ一-龥々ー][ぁ-んァ-ヶ一-龥々ー0-9０-９、。・（）「」＝=＋+×÷\s]{4,160}/g) || [];
      jpRuns.forEach(function (r) {
        var c = r.trim();
        if (c.length >= 5 && !isLikelyMojibakeText(c)) parts.push(c);
      });
    }
    var out = sanitizeExtractedText(parts.join("\n"));
    return out.slice(0, 12000);
  }

  function analyzeSubjectRatiosFromText(rawText, fileName, availableList, opts) {
    var list = Array.isArray(availableList) && availableList.length
      ? availableList
      : (typeof SUBJECT_LEXICON !== "undefined" ? Object.keys(SUBJECT_LEXICON) : ["国語", "算数・数学", "理科", "社会", "英語・外国語", "音楽", "図画工作・美術", "保健体育", "技術", "家庭", "情報・総合・その他"]);
    var text = sanitizeExtractedText(rawText);
    var fn = String(fileName || "").replace(/\.[^.]+$/, "");
    var fnClean = fn.replace(/家庭学習|自主学習|自主勉|宿題|ノート|note|scan|pdf|page|p\d+/gi, " ").trim();
    var combined = (text + "\n" + fnClean).trim();
    if (!combined) return { subject: "", ratio: 0, ratioPct: 0, totalWeight: 0, breakdown: [], source: "empty" };

    var lowerText = text.toLowerCase();
    var lowerForJa = lowerText.replace(/英文法|英語の文法/g, " ");
    var lowerForHome = lowerText.replace(/家庭学習|家庭での学習|家庭生活のきまり/g, " ");
    var lowerForInfo = lowerText.replace(/個人情報/g, " ");

    // strong(重み3): 教科固有語 / normal(重み2): 標準語 / weak(重み1): 他教科でも出る補助語
    var buckets = [
      {
        id: "ja",
        keys: ["国語"],
        strong: ["国語", "漢字", "漢字練習", "熟語", "古文", "漢文", "俳句", "短歌", "敬語", "音読み", "訓読み", "主語", "述語", "修飾語", "登場人物", "心情", "説明文", "物語文", "論説文", "感想文", "ことわざ", "慣用句", "比喩", "推敲", "現代文", "部首", "送り仮名", "対義語", "類義語", "四字熟語", "音読", "意味調べ", "書き取り"],
        normal: ["段落", "要旨", "筆者", "作者", "物語", "読書", "作文", "文章", "表現", "読み取り", "言葉"],
        weak: ["文法"]
      },
      {
        id: "sansu",
        keys: ["算数", "算数・数学", "数学"],
        strong: ["算数", "九九", "筆算", "ひっ算", "わり算", "かけ算", "たし算", "ひき算", "帯分数", "仮分数", "公約数", "公倍数", "通分", "約分", "小数のわり算", "小数のかけ算", "台形の面積", "ひし形の面積", "分母", "分子", "あまり", "整数"],
        normal: ["分数", "小数", "約数", "倍数", "面積", "計算ドリル", "文章題", "比の値", "拡大図", "縮図", "計算", "四角形", "三角形", "円周"],
        weak: ["割合", "速さ", "体積", "比例"]
      },
      {
        id: "math",
        keys: ["数学", "算数・数学", "算数"],
        strong: ["数学", "方程式", "連立方程式", "一次関数", "二次関数", "反比例", "因数分解", "平方根", "三平方", "四分位", "中央値", "円周角", "多角形", "内角", "外角", "不等式", "素因数", "一次式", "連立", "平行四辺形", "証明問題", "移項", "代入", "式の値", "cm2", "cm3", "㎤", "㎠", "∠"],
        normal: ["比例", "確率", "図形", "証明", "関数", "計算問題", "交点", "グラフと交点", "座標", "角度", "二等辺", "相似比"],
        weak: ["割合", "速さ", "体積", "展開", "合同", "相似"]
      },
      {
        id: "sci",
        keys: ["理科"],
        strong: ["理科", "対照実験", "光合成", "蒸散", "水溶液", "酸性", "アルカリ性", "中性", "中和", "イオン", "酸化", "還元", "化学反応式", "化学式", "オーム", "磁界", "電磁誘導", "飽和水蒸気", "日周運動", "年周運動", "btb", "リトマス", "フェノールフタレイン", "光や音", "音の速さ", "気体の体積", "気体", "状態変化", "密度", "質量", "消化酵素", "細胞分裂", "葉緑体", "地震波", "火山灰", "地層", "寒冷前線", "温暖前線", "低気圧", "高気圧", "顕微鏡", "電流計", "電圧計", "直列回路", "並列回路"],
        normal: ["実験", "観察", "仮説", "細胞", "消化", "遺伝", "電流", "電圧", "抵抗", "圧力", "地震", "火山", "前線", "湿度", "天体", "植物", "動物", "気体の", "音の", "考察", "回路", "温度"],
        weak: ["呼吸", "血液", "神経", "仕事", "エネルギー", "体積", "速さ"]
      },
      {
        id: "soc",
        keys: ["社会"],
        strong: ["社会科", "歴史", "地理", "公民", "日本国憲法", "三権分立", "国会", "内閣", "裁判所", "地方自治", "基本的人権", "株式会社", "日銀", "縄文", "弥生", "古墳", "飛鳥", "奈良時代", "平安時代", "鎌倉", "室町", "安土桃山", "江戸", "明治維新", "大正", "昭和", "幕府", "条約", "維新", "雨温図", "扇状地", "三角州", "緯度", "経度", "都道府県", "人口ピラミッド", "食料輸入", "食料自給率", "産業革命", "鎖国", "年表", "県庁所在地", "地形図"],
        normal: ["社会", "選挙", "需要", "供給", "税金", "明治", "奈良", "平安", "革命", "気候", "時差", "輸出", "輸入", "貿易", "憲法", "政策", "改革", "地図帳", "特産品", "地図", "時代", "農業", "工業"],
        weak: ["地域", "産業", "仕事"]
      },
      {
        id: "en",
        keys: ["英語", "英語・外国語", "外国語"],
        strong: ["英語", "外国語", "english", "英文法", "英単語", "英文", "英作文", "不定詞", "動名詞", "受動態", "現在完了", "関係代名詞", "比較級", "最上級", "助動詞", "過去分詞", "be動詞", "一般動詞", "疑問詞", "三単現", "過去進行形", "現在進行形", "シャドーイング", "英会話", "不規則動詞", "アルファベット"],
        normal: ["過去形", "未来形", "前置詞", "代名詞", "発音記号", "スペル", "和訳", "英訳", "単語", "発音", "会話文"],
        weak: []
      },
      {
        id: "music",
        keys: ["音楽", "その他"],
        strong: ["音楽", "音符", "休符", "拍子", "和音", "旋律", "合唱", "合奏", "リコーダー", "ソナタ", "交響曲", "強弱記号", "楽譜", "楽典", "五線譜", "フォルテ", "ピアノ記号", "音階", "アルトリコーダー", "歌唱"],
        normal: ["曲想", "音色", "声部", "ハーモニー", "作曲", "リズム", "メロディ"],
        weak: ["鑑賞"]
      },
      {
        id: "zuko",
        keys: ["図画工作", "図画工作・美術", "美術"],
        strong: ["図画工作", "図工", "段ボール工作", "工作", "ねんど", "粘土", "粘土細工", "おりがみ", "クレヨン", "紙はんが"],
        normal: ["絵の具", "ちぎり絵", "立体作品"],
        weak: ["立体", "配色"]
      },
      {
        id: "art",
        keys: ["美術", "図画工作", "図画工作・美術"],
        strong: ["美術", "デッサン", "遠近法", "一点透視", "二点透視", "補色", "明度", "彩度", "彫刻", "版画", "水彩", "油絵", "絵画", "印象派", "スケッチ", "クロッキー", "色彩", "造形", "美術鑑賞"],
        normal: ["構図", "配色", "色使い", "ポスター", "光の効果", "デザイン画"],
        weak: ["鑑賞"]
      },
      {
        id: "pe",
        keys: ["保健体育", "体育", "その他"],
        strong: ["保健体育", "体育", "保健", "持久走", "マット運動", "跳び箱", "バレーボール", "バスケットボール", "サッカー", "柔道", "剣道", "感染症", "生活習慣病", "応急手当", "心肺蘇生", "薬物乱用", "ストレッチ", "ウォーミングアップ", "パス練習", "シュート", "フォーム分析", "体力テスト"],
        normal: ["運動時", "ペース配分", "スポーツ", "筋肉", "心拍数", "熱中症予防", "競技", "試合"],
        weak: ["呼吸", "血液", "健康"]
      },
      {
        id: "tech",
        keys: ["技術", "技術・家庭", "その他"],
        strong: ["技術科", "木材加工", "けがき", "のこぎり", "かんな", "ほぞ継ぎ", "第三角法", "キャビネット図", "板取り", "金属加工", "鋳造", "はんだ付け", "電気回路", "エネルギー変換", "プログラミング", "アルゴリズム", "フローチャート", "水耕栽培", "双方向性", "計測・制御", "cad"],
        normal: ["技術", "製図", "製作", "工具", "プラスチック加工", "栽培管理"],
        weak: ["設計", "安全"]
      },
      {
        id: "home",
        keys: ["家庭", "技術・家庭", "その他"],
        strong: ["家庭科", "栄養素", "五大栄養素", "六つの基礎食品", "調理実習", "献立", "ミシン", "並縫い", "玉結び", "玉どめ", "被服", "洗濯表示", "住居", "消費生活", "食品ロス", "クーリングオフ", "食生活", "裁縫", "幼児の発達", "保育"],
        normal: ["栄養", "調理", "衣食住", "家計", "買い物", "収納", "掃除", "省エネ"],
        weak: ["家族", "健康"]
      },
      {
        id: "info",
        keys: ["情報", "総合", "その他"],
        strong: ["情報モラル", "情報活用", "情報科", "タイピング", "表計算", "情報セキュリティ", "データ分析", "情報検索", "ict"],
        normal: ["情報", "ネットワーク", "スライド作成"],
        weak: ["データ", "整理"]
      },
      {
        id: "sogo",
        keys: ["総合", "その他"],
        strong: ["総合的な学習", "探究学習", "職場体験", "地域調べ", "sdgs", "調べ学習", "修学旅行まとめ"],
        normal: ["総合", "探究", "インタビュー", "発表資料"],
        weak: ["課題", "提案"]
      }
    ];

    function resolveBucketLabel(bk) {
      for (var k = 0; k < bk.keys.length; k++) {
        var hit = list.find(function (x) { return x === bk.keys[k] || x.indexOf(bk.keys[k]) >= 0; });
        if (hit) return hit;
      }
      return bk.keys[0];
    }

    // ページ全体のキーワード出現数を集計（1語の先勝ちを防ぎ、ページ全体の割合で判定）
    function countWholePageMatches(src, arr, weight) {
      var pts = 0;
      var uniq = 0;
      for (var i = 0; i < arr.length; i++) {
        var kw = arr[i].toLowerCase();
        var pos = src.indexOf(kw);
        var hits = 0;
        while (pos >= 0 && hits < 12) {
          pts += weight;
          hits++;
          pos = src.indexOf(kw, pos + kw.length);
        }
        if (hits > 0) uniq++;
      }
      return { pts: pts, uniq: uniq };
    }

    // 本文中の明示的「教科：〇〇」指定も全体割合への強い根拠として加算（他教科の語が圧倒的なページは全体割合が優先）
    var explicitLabel = "";
    var explicitMatch = text.match(/(?:教科|科目|学習教科)\s*[:：=＝\t ]+\s*([^\r\n,、。|｜\/]{1,18})/);
    if (explicitMatch) {
      explicitLabel = mapSubjectToOption(explicitMatch[1], list) || "";
    }

    var mergedBySubj = {};
    var totalWeight = 0;

    if (text.length > 0) {
      for (var b = 0; b < buckets.length; b++) {
        var bk = buckets[b];
        var src = bk.id === "ja" ? lowerForJa : (bk.id === "home" ? lowerForHome : (bk.id === "info" ? lowerForInfo : lowerText));
        var mStrong = countWholePageMatches(src, bk.strong, 3);
        var mNormal = countWholePageMatches(src, bk.normal, 2);
        var mWeak = countWholePageMatches(src, bk.weak, 1);
        var sc = mStrong.pts + mNormal.pts + mWeak.pts;
        var uniqHits = mStrong.uniq + mNormal.uniq + mWeak.uniq;

        // ページ全体の英語語彙密度（英語ノート・単語練習・長文を網羅）
        if (bk.id === "en" && text.length >= 16) {
          var fnRe = /\b(the|this|that|there|these|those|with|from|have|has|had|was|were|will|would|could|should|because|although|however|about|their|they|she|he|we|you|are|is|am|do|does|did|can|what|when|where|why|how|which|study|school|english|write|read|play|like|very|good|time|people|world|make|know|think)\b/gi;
          var enMatches = text.match(fnRe) || [];
          var fnHits = {};
          for (var ei = 0; ei < enMatches.length; ei++) fnHits[enMatches[ei].toLowerCase()] = true;
          var uniqFn = Object.keys(fnHits).length;
          if (uniqFn >= 3) {
            sc += Math.min(36, enMatches.length * 2 + uniqFn);
            uniqHits += uniqFn;
          } else {
            var alphaWords = (text.match(/\b[a-zA-Z]{3,16}\b/g) || []).filter(function (w) {
              return !/^(pdf|jpg|png|jpeg|http|https|page|note|scan|cm2|cm3|btb|sdgs|ict|cad)$/i.test(w);
            });
            if (alphaWords.length >= 8) {
              sc += Math.min(28, alphaWords.length * 2);
              uniqHits += Math.min(8, alphaWords.length);
            }
          }
        }

        // ページ全体の数式・計算式・図形記号密度（手書きOCRを含む算数・数学を全体割合から判別）
        if ((bk.id === "math" || bk.id === "sansu") && text.length >= 5 && !isLikelyMojibakeText(text)) {
          var gradeHintStr = String((opts && opts.grade) || "");
          var isJhGradeHint = /中\s*[1-3]|j[1-3]|jh/i.test(gradeHintStr);
          var algExprs = (text.match(/(?:^|[\s、。（(])(?:[0-9]*\s*[xyabmn]\s*[+＋\-−×÷=＝^²³]|\([xyab0-9+＋\-−\s]+\)\s*[=＝]|[xyab]\s*[=＝]\s*[-+＋−]?\s*[0-9]|△[A-Z]{2,3}|∠[A-Z0-9]+|√\s*[0-9a-zA-Z(]|[xyab][²³]|π)/gi) || []).length;
          var vertEqs = (text.match(/(?:^|[\r\n])\s*[=＝]\s*[-+＋−]?\s*[0-9]+(?:\.[0-9]+)?(?:\s*[xyab])?(?:\s*[+＋\-−×÷\/]\s*[0-9xyab]+){0,16}/gi) || []).length;
          var arithExprs = (text.match(/(?:^|[\s、。（(])(?:[0-9]+(?:\.[0-9]+)?\s*[+＋\-−×÷=＝]\s*[-+＋−]?\s*[0-9]+(?:\.[0-9]+)?)(?:[\s、。）)=＝]|$)/gi) || []).length;
          var fracExprs = (text.match(/(?:^|[\s+＋\-−×÷=＝（(])[0-9]+\s*\/\s*[0-9]+\s*[+＋\-−×÷=＝]/g) || []).length;
          var degExprs = (text.match(/[0-9]+\s*°/g) || []).length;
          var probNums = (text.match(/(?:問\s*[0-9０-９]+|[（(][0-9０-９]+[）)]|[①-⑩])/g) || []).length;
          var totalArith = arithExprs + vertEqs + fracExprs + degExprs;
          if (bk.id === "math" && (algExprs >= 1 || (isJhGradeHint && totalArith >= 1))) {
            sc += Math.min(38, algExprs * 4 + (isJhGradeHint ? totalArith * 3 : Math.min(12, vertEqs * 2)) + (probNums >= 2 ? 3 : 0));
            uniqHits += Math.min(8, algExprs + (isJhGradeHint ? totalArith : 0) + (probNums >= 2 ? 1 : 0));
          } else if (bk.id === "sansu" && !isJhGradeHint && totalArith >= 2 && algExprs === 0) {
            sc += Math.min(34, totalArith * 3 + (probNums >= 2 ? 3 : 0));
            uniqHits += Math.min(7, totalArith + (probNums >= 2 ? 1 : 0));
          } else if (bk.id === "math" && totalArith >= 2 && list.indexOf("算数") < 0) {
            sc += Math.min(30, totalArith * 3 + (probNums >= 2 ? 2 : 0));
            uniqHits += Math.min(6, totalArith);
          }
        }

        var mappedName = resolveBucketLabel(bk);
        if (explicitLabel && mappedName === explicitLabel) {
          sc += 9;
          uniqHits += 2;
        }

        if (sc > 0) {
          if (!mergedBySubj[mappedName]) {
            mergedBySubj[mappedName] = { subject: mappedName, weight: 0, uniqHits: 0 };
          }
          mergedBySubj[mappedName].weight += sc;
          mergedBySubj[mappedName].uniqHits += uniqHits;
          totalWeight += sc;
        }
      }
      if (explicitLabel && !mergedBySubj[explicitLabel]) {
        mergedBySubj[explicitLabel] = { subject: explicitLabel, weight: 9, uniqHits: 2 };
        totalWeight += 9;
      }
    }

    var scores = Object.keys(mergedBySubj).map(function (k) {
      var item = mergedBySubj[k];
      var ratio = totalWeight > 0 ? (item.weight / totalWeight) : 0;
      return {
        subject: item.subject,
        weight: item.weight,
        uniqHits: item.uniqHits,
        ratio: ratio,
        ratioPct: Math.round(ratio * 100)
      };
    });
    scores.sort(function (a, b) {
      if (b.ratio !== a.ratio) return b.ratio - a.ratio;
      if (b.weight !== a.weight) return b.weight - a.weight;
      return b.uniqHits - a.uniqHits;
    });

    var top = scores[0];
    var second = scores[1];
    if (top && top.weight >= 2) {
      // 同率トップ（曖昧）は誤判定を避け未確定("")を返す
      if (second && second.weight === top.weight) {
        return { subject: "", ratio: 0, ratioPct: 0, totalWeight: totalWeight, breakdown: scores, source: "tie" };
      }
      return {
        subject: top.subject,
        ratio: top.ratio,
        ratioPct: top.ratioPct,
        totalWeight: totalWeight,
        breakdown: scores,
        source: "page_ratio"
      };
    }

    // ページ本文からキーワードが取れなかった場合のみ、ファイル名を補助判定に使う
    var fnMapped = mapSubjectToOption(fnClean, list);
    if (fnMapped) {
      return { subject: fnMapped, ratio: 1, ratioPct: 100, totalWeight: 3, breakdown: [{ subject: fnMapped, weight: 3, ratio: 1, ratioPct: 100 }], source: "filename" };
    }
    var fnRomaji = [
      { re: /(?:^|[_\-\s])(kokugo)(?:$|[_\-\s0-9])/i, keys: ["国語"] },
      { re: /(?:^|[_\-\s])(sansu)(?:$|[_\-\s0-9])/i, keys: ["算数", "算数・数学", "数学"] },
      { re: /(?:^|[_\-\s])(sugaku|math)(?:$|[_\-\s0-9])/i, keys: ["数学", "算数・数学", "算数"] },
      { re: /(?:^|[_\-\s])(rika|science)(?:$|[_\-\s0-9])/i, keys: ["理科"] },
      { re: /(?:^|[_\-\s])(shakai|social)(?:$|[_\-\s0-9])/i, keys: ["社会"] },
      { re: /(?:^|[_\-\s])(eigo|english)(?:$|[_\-\s0-9])/i, keys: ["英語", "英語・外国語", "外国語"] },
      { re: /(?:^|[_\-\s])(ongaku|music)(?:$|[_\-\s0-9])/i, keys: ["音楽"] },
      { re: /(?:^|[_\-\s])(zuko)(?:$|[_\-\s0-9])/i, keys: ["図画工作", "図画工作・美術", "美術"] },
      { re: /(?:^|[_\-\s])(bijutsu|art)(?:$|[_\-\s0-9])/i, keys: ["美術", "図画工作・美術", "図画工作"] },
      { re: /(?:^|[_\-\s])(taiiku|hoken|pe)(?:$|[_\-\s0-9])/i, keys: ["保健体育", "体育"] },
      { re: /(?:^|[_\-\s])(gijutsu|tech)(?:$|[_\-\s0-9])/i, keys: ["技術", "技術・家庭"] },
      { re: /(?:^|[_\-\s])(katei|kateika|homeec)(?:$|[_\-\s0-9])/i, keys: ["家庭", "技術・家庭"] }
    ];
    for (var fr = 0; fr < fnRomaji.length; fr++) {
      if (fnRomaji[fr].re.test(fn)) {
        for (var fk = 0; fk < fnRomaji[fr].keys.length; fk++) {
          var fHit = list.find(function (x) { return x === fnRomaji[fr].keys[fk] || x.indexOf(fnRomaji[fr].keys[fk]) >= 0; });
          if (fHit) {
            return { subject: fHit, ratio: 1, ratioPct: 100, totalWeight: 3, breakdown: [{ subject: fHit, weight: 3, ratio: 1, ratioPct: 100 }], source: "filename_romaji" };
          }
        }
      }
    }
    return { subject: "", ratio: 0, ratioPct: 0, totalWeight: totalWeight, breakdown: scores, source: "none" };
  }

  function detectSubjectFromText(rawText, fileName, availableList) {
    var r = analyzeSubjectRatiosFromText(rawText, fileName, availableList);
    return (r && r.subject) ? r.subject : "";
  }

  function extractProfileFromText(rawText, fileName) {
    var src = toHalfWidthNum(String(rawText || "")) + "\n" + toHalfWidthNum(String(fileName || "").replace(/\.[^.]+$/, ""));
    var out = { subject: "", grade: "", cls: "", num: "", name: "", school: "", elemSchool: "", jrHighSchool: "" };
    if (!src.trim()) return out;

    // 1) 学年
    var gm = src.match(/学年\s*[:：=＝\t ]\s*([^\r\n,、。|｜\/]{1,14})/) ||
             src.match(/(小(?:学校?)?[1-6]年?生?|中(?:学校?)?[1-3]年?生?)/);
    if (gm) out.grade = normalizeGradeValue(gm[1]);

    // 2) クラス（1組〜12組）
    var cm = src.match(/(?:(?:クラス|学級)\s*[:：=＝\t ]+|組\s*[:：=＝])\s*(1[0-2]|[1-9])(?!\s*番)\s*組?/) ||
             src.match(/(?:^|[\s_\-年,、\/])(1[0-2]|[1-9])組/);
    if (cm) out.cls = normalizeClassValue(cm[1]);

    // 3) 番号（1〜45）
    var nm = src.match(/(?:出席番号|番号|No\.?)\s*[:：=＝\t ]+\s*(4[0-5]|[1-3][0-9]|[1-9])(?!\s*組)\s*番?/i) ||
             src.match(/(?:^|[\s_\-組,、\/])(4[0-5]|[1-3][0-9]|[1-9])番/);
    if (nm) out.num = normalizeNumberValue(nm[1]);

    // 4) 氏名
    var sm = src.match(/(?:氏名|お名前|名前|なまえ)\s*[:：=＝\t ]\s*([^\r\n,、。|｜\/]{1,28})/);
    if (sm) out.name = cleanExtractedField(sm[1]);

    // 5) 出身小学校
    var em = src.match(/(?:出身小学校|出身小)\s*[:：=＝\t ]\s*([^\r\n,、。|｜\/]{1,34})/);
    if (em) out.elemSchool = cleanExtractedField(em[1]);

    // 6) 出身中学校（互換保持）
    var jm = src.match(/(?:出身中学校|出身中)\s*[:：=＝\t ]\s*([^\r\n,、。|｜\/]{1,34})/);
    if (jm) out.jrHighSchool = cleanExtractedField(jm[1]);

    // 7) 教科（明示ラベルまたは本文から判別）
    var subLab = src.match(/(?:教科|科目|学習教科)\s*[:：=＝\t ]+\s*([^\r\n,、。|｜\/]{1,20})/);
    if (subLab) out.subject = mapSubjectToOption(subLab[1]);
    if (!out.subject) out.subject = detectSubjectFromText(rawText, fileName);

    // 8) 現在の学校名（出身学校名表記も含む）
    var schM = src.match(/(?:現在の学校名|現在の出身学校名|所属学校名|所属校|学校名|学校)\s*[:：=＝\t ]+\s*([^\r\n,、。|｜\/]{2,34})/);
    if (schM) {
      out.school = cleanExtractedField(schM[1]);
    } else {
      var schDirect = src.match(/([一-龥ぁ-んァ-ヶー]{1,14}(?:市立|町立|村立|県立|都立|府立|道立|国立|私立)?[一-龥ぁ-んァ-ヶー]{1,14}(?:小学校|中学校|義務教育学校|中等教育学校|高等学校))/);
      if (schDirect) out.school = cleanExtractedField(schDirect[1]);
      else if (out.jrHighSchool) out.school = out.jrHighSchool;
      else if (out.elemSchool) out.school = out.elemSchool;
    }

    return out;
  }

  function decodeBytesSmart(uint8) {
    if (typeof TextDecoder !== "function") {
      var s = "";
      for (var i = 0; i < Math.min(uint8.length, 65536); i++) s += String.fromCharCode(uint8[i]);
      return s;
    }
    try {
      var utf8 = new TextDecoder("utf-8", { fatal: false }).decode(uint8);
      var badCnt = (utf8.match(/\uFFFD/g) || []).length;
      if (badCnt > 2 && badCnt > utf8.length * 0.02) {
        try { return new TextDecoder("shift_jis").decode(uint8); } catch (_) { void _; }
      }
      return utf8;
    } catch (_) {
      return "";
    }
  }

  function inflateRawBytes(compBytes) {
    if (typeof DecompressionStream !== "function") return Promise.resolve(new Uint8Array(0));
    try {
      var ds = new DecompressionStream("deflate-raw");
      var readable = new ReadableStream({
        start: function (ctrl) { ctrl.enqueue(compBytes); ctrl.close(); }
      }).pipeThrough(ds);
      return new Response(readable).arrayBuffer().then(function (ab) {
        return new Uint8Array(ab);
      }).catch(function () { return new Uint8Array(0); });
    } catch (_) {
      return Promise.resolve(new Uint8Array(0));
    }
  }

  function extractTextFromOfficeZip(arrayBuffer) {
    var u8 = new Uint8Array(arrayBuffer);
    var dv = new DataView(arrayBuffer);
    // Find End of Central Directory (EOCD: 0x06054b50)
    var eocdPos = -1;
    var minSearch = Math.max(0, u8.length - 65557);
    for (var p = u8.length - 22; p >= minSearch; p--) {
      if (dv.getUint32(p, true) === 0x06054b50) { eocdPos = p; break; }
    }
    var entries = [];
    if (eocdPos >= 0) {
      var cdSize = dv.getUint32(eocdPos + 12, true);
      var cdOff = dv.getUint32(eocdPos + 16, true);
      var cur = cdOff;
      var end = Math.min(u8.length, cdOff + cdSize);
      while (cur + 46 <= end && dv.getUint32(cur, true) === 0x02014b50) {
        var method = dv.getUint16(cur + 10, true);
        var compSz = dv.getUint32(cur + 20, true);
        var nameLen = dv.getUint16(cur + 28, true);
        var extraLen = dv.getUint16(cur + 30, true);
        var commLen = dv.getUint16(cur + 32, true);
        var lfhOff = dv.getUint32(cur + 42, true);
        var entryName = decodeBytesSmart(u8.subarray(cur + 46, cur + 46 + nameLen));
        if (/^(word\/(document|header\d*|footer\d*)\.xml|xl\/sharedStrings\.xml|xl\/worksheets\/sheet\d+\.xml|ppt\/slides\/slide\d+\.xml)$/i.test(entryName)) {
          entries.push({ name: entryName, method: method, compSz: compSz, lfhOff: lfhOff });
        }
        cur += 46 + nameLen + extraLen + commLen;
      }
    } else {
      // Fallback: scan local file headers
      var pos = 0;
      while (pos + 30 < u8.length && dv.getUint32(pos, true) === 0x04034b50) {
        var m2 = dv.getUint16(pos + 8, true);
        var cs2 = dv.getUint32(pos + 18, true);
        var nl2 = dv.getUint16(pos + 26, true);
        var el2 = dv.getUint16(pos + 28, true);
        var en2 = decodeBytesSmart(u8.subarray(pos + 30, pos + 30 + nl2));
        if (cs2 > 0 && /\.xml$/i.test(en2)) {
          entries.push({ name: en2, method: m2, compSz: cs2, lfhOff: pos });
        }
        if (cs2 <= 0) break;
        pos += 30 + nl2 + el2 + cs2;
      }
    }

    var jobs = entries.slice(0, 12).map(function (ent) {
      var o = ent.lfhOff;
      if (o + 30 > u8.length || dv.getUint32(o, true) !== 0x04034b50) return Promise.resolve("");
      var nl = dv.getUint16(o + 26, true);
      var el = dv.getUint16(o + 28, true);
      var dataStart = o + 30 + nl + el;
      var slice = u8.subarray(dataStart, Math.min(u8.length, dataStart + ent.compSz));
      var prom = ent.method === 0 ? Promise.resolve(slice) : (ent.method === 8 ? inflateRawBytes(slice) : Promise.resolve(new Uint8Array(0)));
      return prom.then(function (raw) {
        var xml = decodeBytesSmart(raw);
        return xml
          .replace(/<\/(w:p|w:tr|row|a:p|p|tr|div)>/gi, "\n")
          .replace(/<\/(w:tc|c|t|td|th)>/gi, " ")
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
      });
    });

    return Promise.all(jobs).then(function (parts) {
      return parts.filter(Boolean).join("\n").trim();
    });
  }

  function analyzeAttachedFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error("添付資料を選択してください。")); return; }
      var fileName = String(file.name || "attachment");
      var mime = String(file.type || "").toLowerCase();
      var lower = fileName.toLowerCase();
      var isImg = mime.indexOf("image/") === 0 || /\.(png|jpe?g|gif|webp|bmp)$/i.test(lower);
      var isOfficeZip = /\.(docx|xlsx|pptx)$/i.test(lower);
      var isTextLike = mime.indexOf("text/") === 0 || /\.(txt|csv|tsv|md|json|html?|xml)$/i.test(lower);

      if (isImg) {
        analyzeImageFile(file).then(function (m) {
          var prof = extractProfileFromText("", fileName);
          resolve({
            kind: "image",
            fileName: fileName,
            extractedText: "",
            profile: prof,
            imageMetrics: m,
            hash: m.hash,
            metaText: "画像添付(" + fileName + " / " + m.metaText + ")"
          });
        }).catch(reject);
        return;
      }

      var readBuf = typeof file.arrayBuffer === "function"
        ? file.arrayBuffer()
        : new Promise(function (res, rej) {
            if (typeof FileReader !== "function") { res(new ArrayBuffer(0)); return; }
            var fr = new FileReader();
            fr.onload = function (ev) { res(ev.target.result || new ArrayBuffer(0)); };
            fr.onerror = function () { rej(new Error("添付ファイルの読み込みに失敗しました。")); };
            fr.readAsArrayBuffer(file);
          });

      readBuf.then(function (ab) {
        var textPromise;
        if (isOfficeZip) {
          textPromise = extractTextFromOfficeZip(ab);
        } else if (isTextLike) {
          var rawTxt = decodeBytesSmart(new Uint8Array(ab));
          if (/\.html?$/i.test(lower)) {
            rawTxt = rawTxt.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
          }
          textPromise = Promise.resolve(rawTxt);
        } else if (mime === "application/pdf" || /\.pdf$/i.test(lower)) {
          textPromise = Promise.resolve(extractReadableTextFromPdf(ab));
        } else {
          var fallbackTxt = stripPdfSyntaxNoise(decodeBytesSmart(new Uint8Array(ab)));
          textPromise = Promise.resolve(fallbackTxt.slice(0, 12000));
        }

        return textPromise.then(function (extracted) {
          var cleanTxt = String(extracted || "").replace(/\r\n/g, "\n").trim();
          var prof = extractProfileFromText(cleanTxt, fileName);
          var lines = cleanTxt ? cleanTxt.split(/\n/).filter(function (l) { return l.trim().length > 0; }).length : 0;
          var density = Math.min(100, Math.round(cleanTxt.length * 0.65 + (file.size ? Math.min(25, file.size / 600) : 12)));
          var struct = Math.min(100, Math.round(Math.min(48, lines * 9) + (/[0-9０-９＝=＋+×÷・①②③④]/.test(cleanTxt) ? 20 : 8) + 18));
          var h = "doc_" + simpleHashString(fileName + "|" + (file.size || 0) + "|" + cleanTxt.slice(0, 240));
          resolve({
            kind: "document",
            fileName: fileName,
            extractedText: cleanTxt.slice(0, 4000),
            profile: prof,
            imageMetrics: {
              isTextMode: false,
              isDocumentAttachment: true,
              inkRatio: Math.min(92, Math.max(18, Math.round(cleanTxt.length / 4) + 18)),
              colorTypes: 2,
              activeBlocks: Math.min(16, Math.max(4, lines * 2)),
              densityScore: Math.max(32, density),
              structScore: Math.max(36, struct),
              isBlank: cleanTxt.length < 4 && (!file.size || file.size < 120),
              isNonNotePhoto: false,
              hash: h,
              metaText: "資料添付(" + fileName + (cleanTxt.length ? " / 読取" + cleanTxt.length + "字" : "") + ")"
            },
            hash: h,
            metaText: "資料添付(" + fileName + (cleanTxt.length ? " / 読取" + cleanTxt.length + "字" : "") + ")"
          });
        });
      }).catch(reject);
    });
  }

  // Phase 145: 全9学年（小1〜中3）×全教科 公的資料基準マスター
  // （学習指導要領・同解説／「指導と評価の一体化」参考資料／次期学習指導要領素案まとめ）
  var GRADE_CURRICULUM_STANDARDS_9G = {
    1: {
      gradeNum: 1, gradeLabel: "小1", tier: "low", stageLabel: "小学校第1学年（小1）",
      lenDiv: 12, densityDiv: 9, rich1: 8, rich2: 20, qMin: 5, bodyMin: 14,
      rich3: 12, rMin1: 6, rMin2: 16, bodyReflMin: 24, structDiv: 11,
      curriculumFocus: "身近な事象や具体物に親しみ、気付いたことを短い言葉や絵で素直に表す（小1指導要領・解説）",
      unificationFocus: "めあてに向かって最後まで取り組み、『わかったこと』を1文で振り返る（指導と評価の一体化・小1）",
      nextCurricFocus: "身の回りの『おなじ・ちがう』に気付き、自分からやってみる芽を育てる（次期素案まとめ・小1）"
    },
    2: {
      gradeNum: 2, gradeLabel: "小2", tier: "low", stageLabel: "小学校第2学年（小2）",
      lenDiv: 15, densityDiv: 10, rich1: 11, rich2: 26, qMin: 7, bodyMin: 20,
      rich3: 16, rMin1: 9, rMin2: 22, bodyReflMin: 32, structDiv: 12,
      curriculumFocus: "具体物や図と結び付けて考え、順序や理由を添えて自分の言葉で表す（小2指導要領・解説）",
      unificationFocus: "やり方を確かめながら粘り強く取り組み、『次はこうしたい』を振り返る（指導と評価の一体化・小2）",
      nextCurricFocus: "既習とつなげてきまりに気付き、学び方を自分で選ぶ力を育てる（次期素案まとめ・小2）"
    },
    3: {
      gradeNum: 3, gradeLabel: "小3", tier: "mid", stageLabel: "小学校第3学年（小3）",
      lenDiv: 18, densityDiv: 11, rich1: 14, rich2: 32, qMin: 8, bodyMin: 25,
      rich3: 20, rMin1: 11, rMin2: 28, bodyReflMin: 40, structDiv: 13,
      curriculumFocus: "既習と比べて共通点・相違点を見つけ、理由や具体例を添えて表す（小3指導要領・解説）",
      unificationFocus: "見通しをもって学び、間違いの原因に気付いてやり直す姿を見取る（指導と評価の一体化・小3）",
      nextCurricFocus: "教科の見方・考え方を働かせ、図・表・言葉で意味を確かめる（次期素案まとめ・小3）"
    },
    4: {
      gradeNum: 4, gradeLabel: "小4", tier: "mid", stageLabel: "小学校第4学年（小4）",
      lenDiv: 21, densityDiv: 12, rich1: 17, rich2: 38, qMin: 10, bodyMin: 30,
      rich3: 24, rMin1: 13, rMin2: 33, bodyReflMin: 48, structDiv: 14,
      curriculumFocus: "複数の事実や資料を分類・整理し、きまりや変化の理由を筋道立てて説明する（小4指導要領・解説）",
      unificationFocus: "自分の学び方を振り返り、工夫を取り入れて調整する姿を見取る（指導と評価の一体化・小4）",
      nextCurricFocus: "教科の見方・考え方で知識を関連付け、生活場面と結んで理解を深める（次期素案まとめ・小4）"
    },
    5: {
      gradeNum: 5, gradeLabel: "小5", tier: "high", stageLabel: "小学校第5学年（小5）",
      lenDiv: 24, densityDiv: 13, rich1: 20, rich2: 44, qMin: 11, bodyMin: 35,
      rich3: 28, rMin1: 15, rMin2: 38, bodyReflMin: 56, structDiv: 15,
      curriculumFocus: "既習の知識・技能を関連付けて構造化し、条件や根拠を示して考察・表現する（小5指導要領・解説）",
      unificationFocus: "課題に応じて計画・方法を修正しながら主体的に学習を調整する（指導と評価の一体化・小5）",
      nextCurricFocus: "中核的な概念を軸に既習と新出を統合し、他場面へ応用しようとする（次期素案まとめ・小5）"
    },
    6: {
      gradeNum: 6, gradeLabel: "小6", tier: "high", stageLabel: "小学校第6学年（小6）",
      lenDiv: 27, densityDiv: 14, rich1: 23, rich2: 50, qMin: 13, bodyMin: 40,
      rich3: 32, rMin1: 18, rMin2: 43, bodyReflMin: 64, structDiv: 16,
      curriculumFocus: "小学校の学びを統合し、多角的な根拠やモデルを用いて筋道立てて論述・表現する（小6指導要領・解説）",
      unificationFocus: "自らの理解度と方略を客観的に振り返り、次の単元・中学校へつなぐ調整を行う（指導と評価の一体化・小6）",
      nextCurricFocus: "統合的な理解を土台に、生活や社会の課題へ資質・能力を総合的に発揮する（次期素案まとめ・小6）"
    },
    7: {
      gradeNum: 7, gradeLabel: "中1", tier: "jh", stageLabel: "中学校第1学年（中1）",
      lenDiv: 30, densityDiv: 15, rich1: 26, rich2: 56, qMin: 14, bodyMin: 44,
      rich3: 36, rMin1: 20, rMin2: 46, bodyReflMin: 72, structDiv: 17,
      curriculumFocus: "小学校の具体から抽象・概念へ移行し、各教科の基本概念と根拠を明示して論理的に説明する（中1指導要領・解説）",
      unificationFocus: "中学校の学習量・抽象度に応じて、誤答の要因を分析し自分の学習方略を確立する（指導と評価の一体化・中1）",
      nextCurricFocus: "各教科の見方・考え方を自覚的に用い、基礎概念を構造化して統合的理解の土台を築く（次期素案まとめ・中1）"
    },
    8: {
      gradeNum: 8, gradeLabel: "中2", tier: "jh", stageLabel: "中学校第2学年（中2）",
      lenDiv: 34, densityDiv: 16, rich1: 30, rich2: 64, qMin: 16, bodyMin: 50,
      rich3: 42, rMin1: 23, rMin2: 52, bodyReflMin: 82, structDiv: 18,
      curriculumFocus: "複数の資料・条件・モデルを関連付け、演繹的推論や因果の仕組みを筋道立てて論証・表現する（中2指導要領・解説）",
      unificationFocus: "方略の有効性を比較・検証し、つまずきに応じて計画や学習方法を柔軟に修正・調整する（指導と評価の一体化・中2）",
      nextCurricFocus: "中核的な概念等を用いて単元間を統合的に理解し、他者視点や別解を踏まえて思考を深める（次期素案まとめ・中2）"
    },
    9: {
      gradeNum: 9, gradeLabel: "中3", tier: "jh", stageLabel: "中学校第3学年（中3）",
      lenDiv: 38, densityDiv: 17, rich1: 34, rich2: 72, qMin: 18, bodyMin: 56,
      rich3: 48, rMin1: 26, rMin2: 58, bodyReflMin: 92, structDiv: 19,
      curriculumFocus: "義務教育の学びを統合・発展させ、多面的・批評的な根拠と一般化を用いて未知の課題を解決・発信する（中3指導要領・解説）",
      unificationFocus: "メタ認知を働かせて自らの課題を俯瞰し、目標に向けて学習方略を自律的・継続的に最適化する（指導と評価の一体化・中3）",
      nextCurricFocus: "中核的な概念等による統合的な理解を完成させ、実社会・他教科・持続可能な未来の課題へ総合的に発揮する（次期素案まとめ・中3）"
    }
  };

  // 全教科 × 全9学年（特に中1・中2・中3を完全分離）の公的到達規準
  var SUBJECT_GRADE_CRITERIA_9G = {
    "国語": {
      1: "小1国語：ひらがな・カタカナ・基礎漢字を正しく使い、順序や場面の様子に気付いて自分の言葉で表現する",
      2: "小2国語：時間や事柄の順序を整理し、主語・述語や理由を確かめて分かりやすく読み書きする",
      3: "小3国語：段落のまとまりや登場人物の気持ちの変化を叙述から捉え、理由を添えて考えを表す",
      4: "小4国語：段落相互の関係や中心となる語句を捉え、事実と考えを区別して筋道立てて表現する",
      5: "小5国語：情報と情報の関係（比較・分類・関係付け）を整理し、根拠を明確にして要旨や意見を述べる",
      6: "小6国語：筆者の意図や表現の工夫を多角的に捉え、目的・相手に応じて構成を工夫し説得力をもって表現する",
      7: "中1国語：文章の構成や展開・描写の根拠を的確に捉え、自分の考えを根拠と具体例で分かりやすく説明する",
      8: "中2国語：複数の文章や資料を比較し、論理の展開や表現の効果を吟味して説得力のある構成で論述する",
      9: "中3国語：文章を批評的に読み解き、多様な視点や社会的文脈を統合して自分の意見を論理的・創造的に発信する"
    },
    "算数": {
      1: "小1算数：10のまとまりや具体物操作をもとに、たし算・ひき算や形の特ちょうを言葉や式で表す",
      2: "小2算数：かけ算九九や筆算の仕組みを図と式で結び付け、数量の関係を分かりやすく説明する",
      3: "小3算数：わり算・分数・小数の意味を図や数直線で捉え、既習の計算のきまりを使って考える",
      4: "小4算数：面積・がい数・ともなって変わる量を表や式で整理し、きまりや性質を筋道立てて説明する",
      5: "小5算数：割合・単位量当たりの大きさ・合同や体積を、図・式・言葉で関連付けて統合的に考える",
      6: "小6算数：比・比例と反比例・分数乗除・データの活用を、文字や式で一般化して問題解決に生かす",
      7: "中1数学：正負の数・文字式・一次方程式・比例反比例・平面空間図形を文字で一般化し論理的に表現する",
      8: "中2数学：連立方程式・一次関数・図形の合同と演繹的証明・箱ひげ図と確率を用い、根拠を示して論証する",
      9: "中3数学：展開因数分解・平方根・二次方程式・関数y=ax²・相似と三平方の定理を統合的・発展的に活用する"
    },
    "数学": {
      1: "小1算数：10のまとまりや具体物操作をもとに、たし算・ひき算や形の特ちょうを言葉や式で表す",
      2: "小2算数：かけ算九九や筆算の仕組みを図と式で結び付け、数量の関係を分かりやすく説明する",
      3: "小3算数：わり算・分数・小数の意味を図や数直線で捉え、既習の計算のきまりを使って考える",
      4: "小4算数：面積・がい数・ともなって変わる量を表や式で整理し、きまりや性質を筋道立てて説明する",
      5: "小5算数：割合・単位量当たりの大きさ・合同や体積を、図・式・言葉で関連付けて統合的に考える",
      6: "小6算数：比・比例と反比例・分数乗除・データの活用を、文字や式で一般化して問題解決に生かす",
      7: "中1数学：正負の数・文字式・一次方程式・比例反比例・平面空間図形を文字で一般化し論理的に表現する",
      8: "中2数学：連立方程式・一次関数・図形の合同と演繹的証明・箱ひげ図と確率を用い、根拠を示して論証する",
      9: "中3数学：展開因数分解・平方根・二次方程式・関数y=ax²・相似と三平方の定理を統合的・発展的に活用する"
    },
    "理科": {
      1: "小1生活・理科接続：身近な自然や生き物を五感で観察し、気付いたことや不思議を言葉や絵で表す",
      2: "小2生活・理科接続：生き物の成長や自然の変化を比べ、気づきや工夫を順序立てて記録する",
      3: "小3理科：比較の視点（同じ・違う）をもって観察・実験し、身の回りの自然のきまりを見いだす",
      4: "小4理科：変化と要因を関係付けて予想・実験し、結果から根拠のある考えを表現する",
      5: "小5理科：条件制御（変える条件・そろえる条件）を明確にして実験を計画し、規則性を考察する",
      6: "小6理科：多面的な視点（粒子・エネルギー・生命・地球）から実験結果を分析し、より妥当な考えをつくる",
      7: "中1理科：植物・物質の性質・光音力・大地の変化で観察・実験の条件を整え、結果から規則性を見いだす",
      8: "中2理科：化学変化と原子分子・生物の体と天気・電流と磁界を、粒子やモデルを用いて因果・仕組みで説明する",
      9: "中3理科：運動とエネルギー・イオンと酸アルカリ・遺伝・宇宙と自然環境を統合的に理解し、科学的に探究・判断する"
    },
    "社会": {
      1: "小1生活・社会接続：学校や家族・身近な地域の人の工夫に気付き、自分の生活と結んで考える",
      2: "小2生活・社会接続：まちの人や施設のはたらきを調べ、生活を支えるつながりを言葉で表す",
      3: "小3社会：身近な地域の地形・産業・安全を守る働きを地図や見学から調べ、特色をまとめる",
      4: "小4社会：都道府県の特色やライフライン・防災の仕組みを資料で比べ、人々の協力と工夫を考える",
      5: "小5社会：日本の国土・農業・水産業・工業・情報産業の特色と課題を複数資料から関連付けて考察する",
      6: "小6社会：政治の仕組み・日本の歴史・国際社会のつながりを多角的に調べ、社会の一員として考えを表現する",
      7: "中1社会：世界と日本の地理・古代〜中世の歴史を、空間的・時間的視点から比較・関連付けて多面的に考察する",
      8: "中2社会：日本の諸地域の特色と近世〜近代の歴史を、地域間の結び付きや時代背景の因果関係から構造的に説明する",
      9: "中3社会：現代史と公民（人権・政治・経済・国際社会）を『対立と合意』『効率と公正』の視点で考察し、課題解決策を構想する"
    },
    "英語": {
      1: "小1英語親しみ：英語の音やリズムに親しみ、あいさつや身近な語を声に出して楽しむ",
      2: "小2英語親しみ：身近なものの名前や表現を聞いて理解し、ジェスチャーと合わせて伝える",
      3: "小3外国語活動：音声を中心に英語の表現に慣れ親しみ、相手意識をもって進んでやり取りする",
      4: "小4外国語活動：身近な話題について簡単な語句や基本表現を聞き取り、工夫してやり取りする",
      5: "小5外国語：聞く・話すに読み書きを加え、相手や目的に応じて自分のことや身近な話題を伝える",
      6: "小6外国語：語順や基本表現（過去・未来等）を意識し、まとまりのある英文で自分の考えや経験を伝える",
      7: "中1英語：基本文型・be動詞/一般動詞・現在進行形・過去形等を用い、身近な話題を正確にやり取り・記述する",
      8: "中2英語：接続詞・不定詞・動名詞・比較・受動態等を用い、理由や経験をまとまりのある文章で論理的に伝える",
      9: "中3英語：現在完了・関係代名詞・分詞・仮定法等を活用し、社会や将来の話題について根拠をもって意見発信・即興対話する"
    },
    "音楽": {
      1: "小1音楽：拍やリズムを感じて楽しく歌い・演奏し、音の面白さに気付く",
      2: "小2音楽：曲想やリズムの特徴を感じ取り、工夫して表現する",
      3: "小3音楽：旋律やリズムの反復・変化に気付き、思いをもって表現・鑑賞する",
      4: "小4音楽：音の重なりや強弱の働きを捉え、表現の工夫を言葉で表す",
      5: "小5音楽：和音の響きや曲の構成と曲想の関わりを理解して表現・鑑賞する",
      6: "小6音楽：音楽を形づくる要素の働きを総合的に捉え、意図をもって表現・批評する",
      7: "中1音楽：音色・リズム・旋律・強弱と曲想の関わりを捉え、基礎的な表現技能と鑑賞の視点を広げる",
      8: "中2音楽：和声・構成・背景となる文化や歴史と曲想を関連付け、意図をもって創意工夫して表現・批評する",
      9: "中3音楽：音楽の多様性と社会・生活との関わりを統合的に捉え、自分なりの価値観をもって表現・創造する"
    },
    "図画工作": {
      1: "小1図工：材料や用具に親しみ、思いついた形や色を楽しく表す",
      2: "小2図工：材料の特徴を生かして工夫し、見たことや想像したことを表す",
      3: "小3図工：形や色の感じ・組み合わせを工夫し、表したいイメージを広げる",
      4: "小4図工：材料や技法の特徴を生かし、工夫やよさを見付けながら表現・鑑賞する",
      5: "小5図工：形・色・光・空間のバランスを考え、目的や意図に応じて工夫して表現する",
      6: "小6図工：主題を深く捉え、材料・構成・技法を総合的に生かして創造的に表現・鑑賞する",
      7: "中1美術：対象を形・色彩・質感の造形視点で観察し、基礎的な描写・構成技能で意図を表現する",
      8: "中2美術：構図・配色・材料の特性や文化背景を関連付け、主題を深めて創意工夫し表現・鑑賞する",
      9: "中3美術：生活や社会における美術の意義を捉え、多様な表現方法を統合して独自の主題を創造・発信する"
    },
    "美術": {
      1: "小1図工：材料や用具に親しみ、思いついた形や色を楽しく表す",
      2: "小2図工：材料の特徴を生かして工夫し、見たことや想像したことを表す",
      3: "小3図工：形や色の感じ・組み合わせを工夫し、表したいイメージを広げる",
      4: "小4図工：材料や技法の特徴を生かし、工夫やよさを見付けながら表現・鑑賞する",
      5: "小5図工：形・色・光・空間のバランスを考え、目的や意図に応じて工夫して表現する",
      6: "小6図工：主題を深く捉え、材料・構成・技法を総合的に生かして創造的に表現・鑑賞する",
      7: "中1美術：対象を形・色彩・質感の造形視点で観察し、基礎的な描写・構成技能で意図を表現する",
      8: "中2美術：構図・配色・材料の特性や文化背景を関連付け、主題を深めて創意工夫し表現・鑑賞する",
      9: "中3美術：生活や社会における美術の意義を捉え、多様な表現方法を統合して独自の主題を創造・発信する"
    },
    "保健体育": {
      1: "小1体育：基本的な体の動かし方に親しみ、ルールを守って楽しく運動する",
      2: "小2体育：簡単な動きのコツに気付き、友達と協力して安全に運動する",
      3: "小3体育：体の動かし方のポイントを見付け、健康な生活の大切さに気付く",
      4: "小4体育：自分の課題に合った練習を工夫し、体の発育・健康の基本を理解する",
      5: "小5体育：運動の特性やけがの防止を理解し、作戦や練習方法を工夫して取り組む",
      6: "小6体育：課題解決に向けて練習や作戦を調整し、病気の予防と健康管理を生活へ生かす",
      7: "中1保健体育：各運動の基本技能とルール・心身の発達を理解し、安全に計画的な練習に取り組む",
      8: "中2保健体育：戦術・技能の関連や傷害の防止を科学的に分析し、自己やチームの課題を修正して伸ばす",
      9: "中3保健体育：生涯スポーツと健康・環境・感染症対策を統合的に捉え、自らの健康と運動を自律的に設計する"
    },
    "技術": {
      1: "小1ものづくり接続：身近な道具の安全な使い方を知り、工夫してつくる",
      2: "小2ものづくり接続：材料の組み合わせを工夫して動くおもちゃ等をつくる",
      3: "小3ものづくり接続：仕組みや道具の働きを確かめながら製作・観察する",
      4: "小4ものづくり接続：目的に合う材料や手順を選び、安全に製作・改善する",
      5: "小5ものづくり・情報：プログラミング的思考や道具の仕組みを生かして課題を解決する",
      6: "小6ものづくり・情報：手順の効率化や安全性を考え、生活に役立つ仕組みを工夫する",
      7: "中1技術：材料と加工・生物育成の基礎原理と安全を理解し、目的に応じた設計・製作を行う",
      8: "中2技術：エネルギー変換と情報通信・計測制御の仕組みを分析し、最適化の視点で問題解決を図る",
      9: "中3技術：生活・社会と技術の関わりを安全性・環境負荷・経済性から総合的に評価し、持続可能な技術を構想する"
    },
    "家庭": {
      1: "小1生活・家庭接続：自分の身の回りの整理やお手伝いに気付き、進んで取り組む",
      2: "小2生活・家庭接続：家族の役割や生活の工夫に気付き、できることを実践する",
      3: "小3生活・家庭接続：食事や身の回りの整え方を工夫し、生活をよりよくする",
      4: "小4生活・家庭接続：健康や安全に気を付けて生活を見直し、家族と協力する",
      5: "小5家庭：家族・衣食住の基礎技能（調理・裁縫・整理）を身に付け、生活課題を見付ける",
      6: "小6家庭：栄養バランス・住まい・消費と環境を関連付け、生活をよりよく工夫して実践する",
      7: "中1家庭：家族・衣食住の基本知識と技能を習得し、自立した生活に向けた課題を見いだす",
      8: "中2家庭：栄養・被服・住居・消費生活の仕組みを科学的に捉え、健康・安全・快適さから生活を工夫する",
      9: "中3家庭：幼児・高齢者・地域社会・持続可能な消費を統合的に考え、未来の生活設計へ総合的に発揮する"
    },
    "総合": {
      1: "小1生活・総合接続：身近な不思議を見付け、体験を通して気付いたことを表す",
      2: "小2生活・総合接続：知りたいことを決め、観察やインタビューで調べてまとめる",
      3: "小3総合：身近な地域や自然から問いを立て、調べたことを整理して分かりやすく伝える",
      4: "小4総合：複数の方法で情報を集めて比較・整理し、自分の考えを根拠とともにまとめる",
      5: "小5総合：課題解決の見通しを立て、教科の学びを生かして探究し、振り返って改善する",
      6: "小6総合：地域や社会の課題を探究し、自分の生き方や将来と結び付けて発信する",
      7: "中1総合：身近な地域・生活の課題から問いを設定し、情報収集・整理分析の基本サイクルを自律的に回す",
      8: "中2総合：職場・地域・社会課題を複数教科の見方・考え方で探究し、根拠ある提案として協働的に表現する",
      9: "中3総合：自己の生き方や持続可能な社会の課題を統合的に探究し、解決策を社会へ総合的に発揮・発信する"
    }
  };

  function resolveSubjectKey9G(subjectInput) {
    var s = String(subjectInput || "").trim();
    if (!s) return "";
    if (SUBJECT_GRADE_CRITERIA_9G[s]) return s;
    if (/国語/.test(s)) return "国語";
    if (/数学/.test(s)) return "数学";
    if (/算数/.test(s)) return "算数";
    if (/理科/.test(s)) return "理科";
    if (/社会/.test(s)) return "社会";
    if (/英語|外国語/.test(s)) return "英語";
    if (/音楽/.test(s)) return "音楽";
    if (/美術/.test(s)) return "美術";
    if (/図工|図画工作/.test(s)) return "図画工作";
    if (/体育|保健/.test(s)) return "保健体育";
    if (/技術|情報/.test(s)) return "技術";
    if (/家庭/.test(s)) return "家庭";
    if (/総合|探究/.test(s)) return "総合";
    return "";
  }

  function getGradeSubjectStandard(gradeInput, subjectInput) {
    var g = Math.max(1, Math.min(9, parseGradeNum(gradeInput)));
    var base = GRADE_CURRICULUM_STANDARDS_9G[g] || GRADE_CURRICULUM_STANDARDS_9G[5];
    var sk = resolveSubjectKey9G(subjectInput);
    var subjCrit = (sk && SUBJECT_GRADE_CRITERIA_9G[sk] && SUBJECT_GRADE_CRITERIA_9G[sk][g])
      ? SUBJECT_GRADE_CRITERIA_9G[sk][g]
      : (base.gradeLabel + "（" + (subjectInput || "各教科") + "）：" + base.curriculumFocus);
    return Object.assign({}, base, {
      subjectKey: sk || String(subjectInput || ""),
      subjectCriterion: subjCrit
    });
  }

  function getGradeCurriculumStandard(gradeInput, subjectInput) {
    return getGradeSubjectStandard(gradeInput, subjectInput);
  }

  function evaluateStudyNote(input) {
    var inp = input || {};
    var gradeNum = parseGradeNum(inp.grade);
    var gradeLabel = gradeNumToLabel(gradeNum);
    var CANON_SUBJECTS_15 = ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
    var rawInpSubj = String(inp.subject || "").trim();
    var subject = (CANON_SUBJECTS_15.indexOf(rawInpSubj) >= 0 || SUBJECT_LEXICON[rawInpSubj])
      ? rawInpSubj
      : (rawInpSubj ? (mapSubjectToOption(rawInpSubj, CANON_SUBJECTS_15) || "情報・総合・その他") : "情報・総合・その他");
    var _lexKey = SUBJECT_LEXICON[_lexKey]
      ? subject
      : (mapSubjectToOption(subject, Object.keys(SUBJECT_LEXICON)) || "情報・総合・その他");
    var _subjectUnconfirmed = !rawInpSubj;
    var _subjTextLabel = _subjectUnconfirmed ? "この学習" : subject;
    var rawMode = String(inp.submitMode || "");
    var submitMode = (rawMode === "attach" || rawMode === "both" || rawMode === "text" || rawMode === "photo")
      ? rawMode
      : ((!inp.imageMetrics && String(inp.studyBody || "").trim().length > 0) ? "text" : "attach");
    var attachText = String(inp.attachedText || "").trim();
    var bodyText = String(inp.studyBody || "").trim();
    var qText = String(inp.question || "").trim();
    var dText = String(inp.discovery || "").trim();
    var rText = String(inp.reflection || "").trim();
    var studyMinutes = Math.max(0, parseInt(inp.studyMinutes, 10) || 0);
    var effortTags = Array.isArray(inp.effortTags) ? inp.effortTags : [];

    var combinedText = [attachText, bodyText, qText, dText, rText].filter(Boolean).join(" ");
    var spamFlag = isSpamText(bodyText) || isSpamText(qText) || isSpamText(dText) || isSpamText(rText);

    var img = inp.imageMetrics;
    if (!img) {
      var bodyLines = bodyText ? bodyText.split(/\r?\n/).filter(function (s) { return s.trim().length > 0; }).length : 0;
      var hasExample = /[0-9０-９＝=＋+×÷・①②③④1-9\.、。]/.test(bodyText);
      var txtDensity = Math.min(100, Math.round(bodyText.length * 0.72 + (studyMinutes >= 30 ? 18 : (studyMinutes >= 15 ? 10 : 0))));
      var txtStruct = Math.min(100, Math.round(Math.min(40, bodyLines * 10) + (hasExample ? 18 : 0) + effortTags.length * 14 + Math.min(24, combinedText.length / 10)));
      var txtHash = "txt_" + simpleHashString(subject + "|" + gradeLabel + "|" + combinedText.replace(/\s+/g, "").slice(0, 260));
      img = {
        isTextMode: true,
        inkRatio: Math.min(95, Math.max(5, Math.round(bodyText.length / 2.2))),
        colorTypes: Math.min(4, 1 + effortTags.length),
        activeBlocks: Math.min(16, Math.max(2, bodyLines * 2 + effortTags.length * 2)),
        densityScore: txtDensity,
        structScore: txtStruct,
        isBlank: combinedText.length < 12,
        isNonNotePhoto: false,
        hash: txtHash,
        metaText: "テキスト提出(" + combinedText.length + "字" + (studyMinutes ? "・" + studyMinutes + "分" : "") + (effortTags.length ? "・工夫" + effortTags.length + "件" : "") + ")"
      };
    }

    // 4観点スコア（各25点・Phase 144: 選択学年の学習指導要領/解説・指導と評価の一体化・次期素案まとめ基準で算出）
    var gStd = getGradeCurriculumStandard(gradeNum, _subjectUnconfirmed ? "" : subject);
    var s1Img = img.isBlank ? 2 : (img.isNonNotePhoto ? 4 : Math.min(7, Math.round((img.densityScore || 0) / gStd.densityDiv)) + Math.min(4, (img.colorTypes || 0) + (img.colorTypes >= 2 ? 1 : 0)) + Math.min(4, Math.round((img.activeBlocks || 0) / 3.5)));
    var ownHits = spamFlag ? [] : findMatchedKeywords(combinedText, OWN_WORDS);
    var s1 = Math.max(1, Math.min(25, s1Img + Math.min(10, (spamFlag ? 0 : Math.min(5, Math.floor(combinedText.length / gStd.lenDiv)) + Math.min(5, ownHits.length * 2)))));

    var subjHits = spamFlag ? [] : findMatchedKeywords(combinedText, SUBJECT_LEXICON[_lexKey]);
    var richDiscLen = dText.length + Math.floor(bodyText.length * 0.55);
    var s2 = spamFlag ? 0 : Math.min(16, subjHits.length * 4) + (richDiscLen >= gStd.rich1 ? 4 : 0) + (richDiscLen >= gStd.rich2 ? 3 : 0) + ((qText.length >= gStd.qMin || bodyText.length >= gStd.bodyMin) && richDiscLen >= gStd.rich1 ? 2 : 0);
    if (s2 === 0) s2 = img.isBlank ? 0 : 2;
    s2 = Math.max(0, Math.min(25, s2));

    var qHits = spamFlag ? [] : findMatchedKeywords(bodyText + " " + qText + " " + dText, QUESTION_WORDS);
    var eHits = spamFlag ? [] : findMatchedKeywords(bodyText + " " + dText + " " + rText, EVIDENCE_WORDS);
    var s3 = (spamFlag ? 0 : Math.min(8, qHits.length * 3 + ((qText.length >= gStd.qMin || bodyText.length >= gStd.bodyMin) ? 2 : 0)) + Math.min(11, eHits.length * 3 + (richDiscLen >= gStd.rich3 ? 2 : 0))) + (img.isBlank ? 0 : Math.min(6, Math.round((img.structScore || 0) / gStd.structDiv)));
    s3 = Math.max(0, Math.min(25, s3));

    var rHits = spamFlag ? [] : findMatchedKeywords(rText + " " + dText + " " + bodyText, REFLECT_WORDS);
    var s4 = spamFlag ? 0 : Math.min(15, rHits.length * 4) + (rText.length >= gStd.rMin1 ? 4 : (bodyText.length >= gStd.bodyReflMin ? 2 : 0)) + (rText.length >= gStd.rMin2 ? 3 : 0) + (/(次は|つぎは|今度|こんど|調べ|試|ためし|生活|くらし|ほか|他)/.test(rText + " " + bodyText) ? 3 : 0);
    if (s4 === 0 && !img.isBlank && combinedText.length >= Math.min(10, gStd.rMin1) && !spamFlag) s4 = 2;
    s4 = Math.max(0, Math.min(25, s4));

    var rawTotal = s1 + s2 + s3 + s4;
    if (spamFlag) rawTotal = Math.min(15, rawTotal);
    var rank = Math.max(1, Math.min(100, rawTotal));
    var stage = getStageInfo(rank);
    var points = calcPointsForRank(rank);
    var gifts = calcGiftsForRank(rank);

    var tier = gradeNum <= 2 ? "low" : (gradeNum <= 4 ? "mid" : (gradeNum <= 6 ? "high" : "jh"));
    var evList = [];

    var ev1Raw = img.isTextMode
      ? (img.isBlank
        ? (tier === "low" ? "まだ ぶんが すくないよ。べんきょうした ことを もうすこし くわしく かいてみよう！" : "入力内容が少し短めです。取り組んだ問題や手順、わかった要点を詳しく書いてみましょう。")
        : (tier === "low"
          ? "じぶんの ことばで しっかり " + combinedText.length + "もじ まとめて かけたよ！"
          : (tier === "jh"
            ? "テキスト記述（" + combinedText.length + "字・構成" + img.structScore + "）にまとまりがあり、" + (ownHits.length ? ("「" + ownHits.slice(0, 2).join("・") + "」など自分の言葉での構造化が確認できます。") : "学習内容の整理と定着が確認できます。")
            : "学んだ内容を " + combinedText.length + "文字でしっかり整理し、" + (effortTags.length ? ("学習の工夫（" + effortTags.join("・") + "）も活かして") : "") + "分かりやすくまとめられているよ。")))
      : (img.isBlank
        ? (tier === "low" ? "ノートが まだ しろい ところが おおいよ。たくさん かいてみよう！" : "ノートへの書き込みが少ないようです。要点や手順をしっかり書いてみましょう。")
        : (tier === "low"
          ? "ノートに しっかり 字をかいて、" + (img.colorTypes >= 2 ? (img.colorTypes + "つの 色で 見やすく ") : "") + "まとめる くふうが できていたよ！"
          : (tier === "jh"
            ? "色分け（" + img.colorTypes + "色）とレイアウト構成（構造" + img.structScore + "）に加え、" + (ownHits.length ? ("「" + ownHits.slice(0, 2).join("・") + "」など自分の言葉での構造化が確認できます。") : "基礎知識の定着と整理が確認できます。")
            : "ノートの書き込み（" + Math.round(img.inkRatio) + "%）と" + (img.colorTypes >= 2 ? (img.colorTypes + "色の色分け・") : "") + "まとまりがあり、大切なことが整理できているよ。")));
    /* P67_5DOMAIN_BASE_LABELS */
    evList.push({ area: "② 学習方略の活用と自己調整", score: s1, text: toGradeReadableText(ev1Raw, gradeNum) });

    var ev2Raw = subjHits.length > 0
      ? (tier === "low" ? _subjTextLabel + "の べんきょうで「" + subjHits.slice(0, 3).join("」「") + "」に 気をつけて かけていたよ！"
        : (tier === "jh" ? _subjTextLabel + "特有の見方・考え方（「" + subjHits.slice(0, 3).join("」「") + "」）を意識的に発揮して考察しています。"
          : _subjTextLabel + "の見方で「" + subjHits.slice(0, 3).join("」「") + "」に注目して考えられているよ！"))
      : (tier === "low" ? "まえに ならった ことと おなじ ところや ちがう ところを さがすと もっと よくなるよ！"
        : "「比べたこと」「きまり・関係」など、" + _subjTextLabel + "ならではの視点を1つ書くと大きく伸びます。");
    evList.push({ area: "③ 意味理解と「外化」による定着", score: s2, text: toGradeReadableText(ev2Raw, gradeNum) });

    var ev3Raw = (qHits.length > 0 || eHits.length > 0)
      ? (tier === "low" ? "「" + qHits.slice(0, 2).concat(eHits.slice(0, 2)).join("」「") + "」と じぶんで ぎもんや わけを かんがえて かけたね！"
        : (tier === "jh" ? "「" + qHits.slice(0, 2).concat(eHits.slice(0, 2)).join("」「") + "」を用いて問いを設定し、根拠や比較に基づいて論理的に表現できています。"
          : "「" + qHits.slice(0, 2).concat(eHits.slice(0, 2)).join("」「") + "」を使って、問いや理由・比べたことを分かりやすく書けているよ。"))
      : (tier === "low" ? "「なぜ こうなるのかな？」と じぶんの はてな（？）を 一つ かいてみよう！"
        : "「なぜ〜か？」「〜だから〜といえる」のように問いと根拠を書くとランクが大きく上がります。");
    evList.push({ area: "① 課題設定と自律的選択", score: s3, text: toGradeReadableText(ev3Raw, gradeNum) });

    var ev4Raw = rHits.length > 0
      ? (tier === "low" ? "さいごに「" + rHits.slice(0, 3).join("」「") + "」と じぶんの きづきや つぎの めあてを かけたよ！"
        : (tier === "jh" ? "「" + rHits.slice(0, 3).join("」「") + "」の記述から、思考の変容の自覚（自己調整）と次への転移が見取れます。"
          : "「" + rHits.slice(0, 3).join("」「") + "」のように、学んだあとの気づきや次のめあてまで振り返れているよ！"))
      : (tier === "low" ? "さいごに「つぎは これを やってみたい」と 一文 かいてみよう！"
        : "「最初は〜と思ったけれど、〜と分かった」「次は〜を調べたい」と振り返りを書くとさらに伸びます。");
    evList.push({ area: "⑤ 振り返りとメタ認知", score: s4, text: toGradeReadableText(ev4Raw, gradeNum) });

    // アドバイス①：「もっとこうすればよい」（最も伸びしろのある観点）
    var improvePool = [
      { v: s1, low: "赤や 青の 色を 1つ たして、だいじな ことばを かこむと もっと 見やすくなるよ！", mid: "大事なことばを色分けしたり、かんたんな図を1つ足したりすると、もっと分かりやすくなるよ！", jh: "色分け・図式化・自分の言葉での要約を1つ加えると、知識の構造化がさらに深まります。" },
      { v: s2, low: "まえに ならった ことと くらべて「おなじ ところ」「ちがう ところ」を 1つ かくと もっと よくなるよ！", mid: _subjTextLabel + "の「きまり」「関係」「ちがい」を1文たすと、見方・考え方がぐんと伸びるよ！", jh: _subjTextLabel + "特有の見方・考え方（比較・規則性・因果など）の言葉を明示して考察するとより説得力が増します。" },
      { v: s3, low: "「〜だから こうなるよ」と わけを 1つ たすと、もっと つたわりやすくなるよ！", mid: "「なぜ〜なのかな？」という問いと、「〜だから」という理由をセットで書くとさらに良くなるよ！", jh: "問いに対して具体例・データ・別解を根拠として添えると、論証の質が大きく高まります。" },
      { v: s4, low: "さいごに「わかった こと」や「むずかしかった ところ」を 1文 かくと もっと よくなるよ！", mid: "「最初は〜と思ったけれど、〜と分かった」と自分の考えの変化を1文足すとさらに良くなるよ！", jh: "つまずきの原因と修正した工夫、他単元とのつながりを振り返りに書き加えると自己調整力が高まります。" }
    ].sort(function (a, b) { return a.v - b.v; })[0];

    var improveAdvice = toGradeReadableText(tier === "low" ? improvePool.low : (tier === "jh" ? improvePool.jh : improvePool.mid), gradeNum);

    // アドバイス②：「次はこんなことにチャレンジしよう」（現在のステージから次段階への挑戦提案）
    var chObj = NEXT_CHALLENGES[Math.min(9, stage.no - 1)];
    var challengeAdvice = toGradeReadableText(tier === "low" ? chObj.low : (tier === "jh" ? chObj.jh : chObj.mid), gradeNum);

    var stageTitleDisplay = toGradeReadableText(tier === "low" ? stage.easyTitle : stage.title, gradeNum);
    var evidenceSummary = evList.map(function (it) { return "【" + it.area + ":" + it.score + "/" + (it.maxScore || 1000) + "】" + it.text; }).join(" / ") +
      " ｜ 【もっとこうすればよい】" + improveAdvice + " ｜ 【次のチャレンジ】" + challengeAdvice;

    return {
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
      gradeStandard: gStd,
      subject: subject, _subjectUnconfirmed: _subjectUnconfirmed,
      spamFlag: spamFlag,
      evidenceItems: evList,
      improveAdvice: improveAdvice,
      challengeAdvice: challengeAdvice,
      evidenceSummary: evidenceSummary,
      imgMeta: img.metaText || "",
      hash: img.hash || ("txt_" + simpleHashString(combinedText + Date.now())),
      submitMode: submitMode,
      contentCombined: [
        attachText ? ("【添付資料抜粋】" + attachText.slice(0, 260)) : "",
        bodyText ? ("【学習内容】" + bodyText) : "",
        qText ? ("【問い】" + qText) : "",
        dText ? ("【発見・根拠】" + dText) : "",
        rText ? ("【振り返り】" + rText) : ""
      ].filter(Boolean).join(" ")
    };
  }

  // スプレッドシート連携（未接続時は一切保存しない）
  var SHEET_URL_KEY = "sl_v14_study_sheet_url";
  var sheetConfig = { url: "", enabled: false };
  try {
    if (typeof localStorage !== "undefined") {
      var u = localStorage.getItem(SHEET_URL_KEY) || "";
      if (u && /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(u.trim())) {
        sheetConfig.url = u.trim();
        sheetConfig.enabled = true;
      }
    }
  } catch (_) { void _; }

  function setSheetEndpoint(url) {
    var trimmed = String(url || "").trim();
    if (!trimmed) {
      sheetConfig.url = "";
      sheetConfig.enabled = false;
      try { if (typeof localStorage !== "undefined") localStorage.removeItem(SHEET_URL_KEY); } catch (_) { void _; }
      return { ok: true, connected: false, message: "スプレッドシート連携を解除しました（学習記録は保存されません）。" };
    }
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(trimmed)) {
      return { ok: false, connected: false, message: "GAS ウェブアプリURL（https://script.google.com/macros/s/.../exec）を入力してください。" };
    }
    sheetConfig.url = trimmed;
    sheetConfig.enabled = true;
    try { if (typeof localStorage !== "undefined") localStorage.setItem(SHEET_URL_KEY, trimmed); } catch (_) { void _; }
    return { ok: true, connected: true, message: "スプレッドシート接続URLを設定しました。" };
  }

  function isSheetConnected() { return !!(sheetConfig.enabled && sheetConfig.url); }

  function sanitizeSheetPayloadP150(obj, depth) {
    if (depth > 5 || obj == null) return obj;
    if (typeof obj === "string") {
      if (/^data:image\//i.test(obj) && obj.length > 256) return "[omitted_image_data]";
      return obj.length > 4000 ? obj.slice(0, 4000) : obj;
    }
    if (Array.isArray(obj)) return obj.slice(0, 100).map(function (v) { return sanitizeSheetPayloadP150(v, depth + 1); });
    if (typeof obj === "object") {
      var out = {};
      Object.keys(obj).forEach(function (k) {
        if (/^(?:dataUrl|imageData|imageSrc|base64|shot|rawImage)$/i.test(k)) return;
        out[k] = sanitizeSheetPayloadP150(obj[k], depth + 1);
      });
      return out;
    }
    return obj;
  }

  function sendRecordToSheetIfConnected(payload) {
    if (!isSheetConnected()) return Promise.resolve({ saved: false, skipped: true, reason: "sheet_not_connected" });
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(String(sheetConfig.url || "").trim())) return Promise.resolve({ saved: false, skipped: true, reason: "invalid_endpoint" });
    if (typeof fetch !== "function") return Promise.resolve({ saved: false, skipped: true, reason: "no_fetch" });
    var _nowP150 = Date.now();
    sendRecordToSheetIfConnected._ts = (sendRecordToSheetIfConnected._ts || []).filter(function (t) { return _nowP150 - t < 60000; });
    if (sendRecordToSheetIfConnected._ts.length >= 30) {
      return Promise.resolve({ saved: false, skipped: true, reason: "rate_limited" });
    }
    sendRecordToSheetIfConnected._ts.push(_nowP150);
    var _safeBodyP150 = JSON.stringify(sanitizeSheetPayloadP150(payload, 0));
    if (_safeBodyP150.length > 100000) {
      return Promise.resolve({ saved: false, skipped: true, reason: "payload_too_large" });
    }
    var _sheetCtrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var _sheetTimer = _sheetCtrl ? setTimeout(function () { try { _sheetCtrl.abort(); } catch (_) { void _; } }, 10000) : null;
    var _sheetOpts = {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: _safeBodyP150
    };
    if (_sheetCtrl) _sheetOpts.signal = _sheetCtrl.signal;
    return fetch(sheetConfig.url, _sheetOpts)
      .then(function () {
        if (_sheetTimer) clearTimeout(_sheetTimer);
        return { saved: true, skipped: false };
      })
      .catch(function (err) {
        if (_sheetTimer) clearTimeout(_sheetTimer);
        return { saved: false, skipped: false, error: String(err && err.message ? err.message : err) };
      });
  }

  function detectSubjectComprehensive(opts) {
    var o = opts || {};
    var baseSubjs = (SL.V14StudyInquiry100 && Array.isArray(SL.V14StudyInquiry100.SUBJECTS))
      ? SL.V14StudyInquiry100.SUBJECTS
      : ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"];
    var avail = Array.isArray(o.availableSubjects) && o.availableSubjects.length
      ? o.availableSubjects
      : baseSubjs.filter(function (s) { return s && s !== "複数教科"; });
    var parts = [
      sanitizeExtractedText(o.extractedText || ""),
      sanitizeExtractedText(o.ocrText || ""),
      sanitizeExtractedText(o.studyBody || ""),
      sanitizeExtractedText(o.noteSummary || "")
    ].filter(Boolean);
    var combinedText = parts.join("\n");
    var fileName = String(o.fileName || "");

    // 1. ページ全体のキーワード出現割合から最も高い教科を自動判定（最優先）
    var detInfo = analyzeSubjectRatiosFromText(combinedText, fileName, avail, { grade: o.grade || "" });
    if (detInfo && detInfo.subject) {
      return {
        subject: detInfo.subject,
        autoDetected: true,
        needsSubjectConfirm: false,
        ratioPct: detInfo.ratioPct || 0,
        subjectRatios: detInfo.breakdown || [],
        source: detInfo.source || (o.ocrText && !o.extractedText ? "ocr" : "text")
      };
    }

    // 2. テキストが空の手書き画像：視覚メトリクスがある場合は補助判定（要確認フラグ付き）
    var im = o.imageMetrics || null;
    if (im && !im.isBlank) {
      var col = Number(im.colorTypes) || 1;
      var dens = Number(im.densityScore) || 0;
      var strc = Number(im.structScore) || 0;
      // 多色かつ構造スコアが低いスケッチ・図画系
      var artCandidate = avail.indexOf("美術") >= 0
        ? "美術"
        : (avail.indexOf("図画工作") >= 0 ? "図画工作" : (avail.indexOf("図画工作・美術") >= 0 ? "図画工作・美術" : ""));
      if (col >= 4 && dens >= 35 && strc < 45 && artCandidate) {
        return {
          subject: artCandidate,
          autoDetected: false,
          needsSubjectConfirm: true,
          source: "image_metrics"
        };
      }
    }

    // 3. 判定不能時は他ページへ伝染させず「未選択（空欄）・要確認」として返す
    var fallback = (o.fallbackSubject && o.fallbackSubject !== "複数教科") ? o.fallbackSubject : "";
    return {
      subject: fallback,
      autoDetected: false,
      needsSubjectConfirm: true,
      source: fallback ? "fallback" : "unselected"
    };
  }

  SL.V14StudyInquiry100 = {
    _ver: 3,
    STAGES: STAGES,
    SUBJECTS: Object.keys(SUBJECT_LEXICON),
    KANJI_BY_GRADE: KANJI_BY_GRADE,
    parseGradeNum: parseGradeNum,
    gradeNumToLabel: gradeNumToLabel,
    toGradeReadableText: toGradeReadableText,
    getAllowedKanjiSetForGradeMonth: getAllowedKanjiSetForGradeMonth,
    getSchoolMonthProgress: getSchoolMonthProgress,
    SUBJECTS_15: ["国語", "算数", "数学", "理科", "社会", "英語", "音楽", "図画工作", "美術", "保健体育", "技術", "家庭", "情報", "総合", "その他"],
    calcPointsForRank: calcPointsForRank,
    calcGiftsForRank: calcGiftsForRank,
    getStageInfo: getStageInfo,
    analyzeImageFile: analyzeImageFile,
    analyzeAttachedFile: analyzeAttachedFile,
    analyzeImageDataUrl: analyzeImageDataUrl,
    extractProfileFromText: extractProfileFromText,
    analyzeSubjectRatiosFromText: analyzeSubjectRatiosFromText,
    detectSubjectFromText: detectSubjectFromText,
    detectSubjectComprehensive: detectSubjectComprehensive,
    isLikelyMojibakeText: isLikelyMojibakeText,
    sanitizeExtractedText: sanitizeExtractedText,
    stripPdfSyntaxNoise: stripPdfSyntaxNoise,
    extractReadableTextFromPdf: extractReadableTextFromPdf,
    mapSubjectToOption: mapSubjectToOption,
    evaluateStudyNote: evaluateStudyNote,
    getGradeCurriculumStandard: getGradeCurriculumStandard,
    getGradeSubjectStandard: getGradeSubjectStandard,
    GRADE_CURRICULUM_STANDARDS_9G: GRADE_CURRICULUM_STANDARDS_9G,
    SUBJECT_GRADE_CRITERIA_9G: SUBJECT_GRADE_CRITERIA_9G,
    _v23OrigEvaluateStudyNote: evaluateStudyNote,
    setSheetEndpoint: setSheetEndpoint,
    getSheetEndpoint: function () { return sheetConfig.url; },
    isSheetConnected: isSheetConnected,
    sendRecordToSheetIfConnected: sendRecordToSheetIfConnected,
    isDuplicateInSession: function (h) { return !!(h && sessionSubmittedHashes[h]); },
    markSubmittedInSession: function (h) { if (h) sessionSubmittedHashes[h] = Date.now(); }
  };
})();
/* V14_STUDY_INQUIRY100_END */
