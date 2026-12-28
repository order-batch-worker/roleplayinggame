/* V17_PARK_100_ENGINE_START - 80 Additional Educational Minigames (Total 100) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var P = SL.V14StudyPark;
  if (!P || !P.registerGame) return;
  if (SL.V17Park100 && SL.V17Park100._ver >= 1) return;

  function esc(s) {
    return P.esc ? P.esc(s) : String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m];
    });
  }
  function playSE(k) { try { P.playSE && P.playSE(k); } catch (e) { void e; } }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // アクティブタイマー一元クリーンアップ（ゲーム切替時のリーク防止）
  var activeTimers = [];
  function regInterval(fn, ms) {
    var id = setInterval(fn, ms);
    if (id && id.unref) id.unref();
    activeTimers.push({ type: "i", id: id });
    return id;
  }
  function regTimeout(fn, ms) {
    var id = setTimeout(fn, ms);
    if (id && id.unref) id.unref();
    activeTimers.push({ type: "t", id: id });
    return id;
  }
  function clearActiveTimers() {
    while (activeTimers.length) {
      var it = activeTimers.pop();
      try { if (it.type === "i") clearInterval(it.id); else clearTimeout(it.id); } catch (e) { void e; }
    }
  }

  function awardClear(gameId, basePt, expAmt, paid) {
    var mult = paid ? 3 : 1;
    var pts = Math.round((Number(basePt) || 20) * mult);
    var actual = pts;
    if (P.addPoints) {
      var r = P.addPoints(pts, { fromGame: true, gameId: gameId, exp: expAmt || 16, statKey: "gamesWon", statInc: 1 });
      if (r && typeof r.actualDelta === "number" && r.actualDelta > 0) actual = r.actualDelta;
    }
    playSE("fanfare");
    return actual;
  }

  // ==========================================================================
  // 共通学習クイズ取得層（SL.DB 1,027単元×20,540問 ＋ テーマ別オリジナルバンク）
  // ==========================================================================
  var FALLBACK_BANK = [
    { subj: "国語", q: "「温故知新」の意味として最も適切なのはどれ？", opts: ["古いことをたずねて新しい知識を得る", "毎日あたたかい食事をとる", "新しい道具をすぐ買う", "昔の友だちと再会する"], ans: 0, exp: "故（ふる）きを温（たず）ねて新しきを知ることです。" },
    { subj: "国語", q: "「急がば回れ」に最も近い意味のことわざは？", opts: ["石橋をたたいて渡る", "急ぐときほど安全な遠回りが確実", "二兎を追う者は一兎をも得ず", "継続は力なり"], ans: 1, exp: "あせって危険な近道をするより、確実な道を選ぶ方が早いという教えです。" },
    { subj: "国語", q: "「矛盾」の語源になった2つの道具は？", opts: ["剣と盾", "矛（ほこ）と盾（たて）", "弓と矢", "槍とかぶと"], ans: 1, exp: "どんな盾も貫く矛と、どんな矛も防ぐ盾を同時に売った故事に由来します。" },
    { subj: "算数", q: "1から10までの整数をすべて足すといくつ？", opts: ["45", "50", "55", "60"], ans: 2, exp: "(1+10)×10÷2 = 55 です。" },
    { subj: "算数", q: "五角形の内角の和は何度？", opts: ["360度", "450度", "540度", "720度"], ans: 2, exp: "180°×(5-2) = 540° です。" },
    { subj: "算数", q: "時速60kmで2時間30分走ると何km進む？", opts: ["120km", "140km", "150km", "180km"], ans: 2, exp: "60×2.5 = 150km です。" },
    { subj: "理科", q: "植物が光を受けてデンプンと酸素を作るはたらきは？", opts: ["蒸散", "呼吸", "光合成", "発酵"], ans: 2, exp: "葉緑体で水と二酸化炭素から光エネルギーを使って養分を作ります。" },
    { subj: "理科", q: "空気中で最も体積の割合が大きい気体は？", opts: ["酸素", "窒素", "二酸化炭素", "アルゴン"], ans: 1, exp: "空気の約78%は窒素、約21%は酸素です。" },
    { subj: "理科", q: "太陽系で最も大きい惑星はどれ？", opts: ["土星", "木星", "天王星", "地球"], ans: 1, exp: "木星は直径が地球の約11倍ある太陽系最大の惑星です。" },
    { subj: "社会", q: "日本で面積が最も大きい都道府県は？", opts: ["岩手県", "北海道", "長野県", "福島県"], ans: 1, exp: "北海道は約8.3万平方kmで日本最大です。" },
    { subj: "社会", q: "鎌倉幕府を開いた武将はだれ？", opts: ["平清盛", "源頼朝", "足利尊氏", "徳川家康"], ans: 1, exp: "源頼朝が鎌倉に武家政権を築きました。" },
    { subj: "社会", q: "日本で一番長い川はどれ？", opts: ["利根川", "石狩川", "信濃川", "四万十川"], ans: 2, exp: "信濃川は全長367kmで日本最長です。" },
    { subj: "英語", q: "英語で「図書館」を意味する単語は？", opts: ["hospital", "library", "station", "museum"], ans: 1, exp: "library が図書館、museum は博物館です。" },
    { subj: "英語", q: "「知識は力なり」を英語で言うと Knowledge is ( ? ).", opts: ["money", "power", "speed", "dream"], ans: 1, exp: "Knowledge is power. が有名な格言です。" },
    { subj: "情報", q: "パスワードの安全性を高める工夫として最もよいのは？", opts: ["生年月日だけにする", "英大文字・小文字・数字を混ぜて長くする", "全部のサービスで同じにする", "123456にする"], ans: 1, exp: "長く複雑な文字列を使い、サービスごとに分けるのが基本です。" },
    { subj: "理科", q: "水の化学式として正しいものは？", opts: ["CO2", "H2O", "O2", "NaCl"], ans: 1, exp: "水素原子2つと酸素原子1つで H2O です。" }
  ];

  function fetchQuizItem(subjHint) {
    try {
      if (SL.DB && typeof SL.DB.generateQuiz === "function") {
        var filterOpts = null;
        if (subjHint) filterOpts = { subject: subjHint };
        var unit = (SL.DB.random ? SL.DB.random(filterOpts) : null);
        var q = SL.DB.generateQuiz(unit, "hard");
        if (q && q.prompt && Array.isArray(q.choices) && q.choices.length >= 2) {
          var ansIdx = (typeof q.answerIdx === "number") ? q.answerIdx : (typeof q.correct === "number" ? q.correct : 0);
          var opts = q.choices.map(function (c) { return typeof c === "string" ? c : (c && c.text ? c.text : String(c)); });
          if (ansIdx >= 0 && ansIdx < opts.length) {
            return {
              subj: (unit && unit.subject) || subjHint || "総合",
              q: String(q.prompt),
              opts: opts,
              ans: ansIdx,
              exp: String(q.explanation || q.hint || "単元のポイントを振り返ろう！")
            };
          }
        }
      }
    } catch (e) { void e; }
    var pool = subjHint ? FALLBACK_BANK.filter(function (x) { return x.subj.indexOf(subjHint) >= 0; }) : FALLBACK_BANK;
    var base = pick(pool.length ? pool : FALLBACK_BANK);
    return { subj: base.subj, q: base.q, opts: base.opts.slice(), ans: base.ans, exp: base.exp };
  }

  // 専用テーマ別データバンク（完全オリジナル学習問題）
  var RELAY5_BANK = [
    { clue: "古いことをたずね新知識を得る（四字熟語＋1）", answer: "おんこちしん", chars: ["お","ん","こ","ち","し","ん"] },
    { clue: "植物が光で養分をつくる働き（ひらがな5文字）", answer: "こうごうせい", chars: ["こ","う","ご","う","せ","い"] },
    { clue: "日本でいちばん長い川（漢字3文字）", answer: "信濃川", chars: ["信","濃","川"] },
    { clue: "4つの角がすべて直角の図形（ひらがな5文字）", answer: "ちょうほうけい", chars: ["ち","ょ","う","ほ","う","け","い"] },
    { clue: "英語で『科学』をスペル入力（7文字）", answer: "SCIENCE", chars: ["S","C","I","E","N","C","E"] },
    { clue: "英語で『地球』をスペル入力（5文字）", answer: "EARTH", chars: ["E","A","R","T","H"] },
    { clue: "英語で『歴史』をスペル入力（7文字）", answer: "HISTORY", chars: ["H","I","S","T","O","R","Y"] },
    { clue: "1つの目的に心を合わせる（四字熟語4文字）", answer: "一致団結", chars: ["一","致","団","結"] },
    { clue: "努力を積み重ねて大成する（四字熟語4文字）", answer: "大器晩成", chars: ["大","器","晩","成"] },
    { clue: "自分の行動を省みる（四字熟語4文字）", answer: "自問自答", chars: ["自","問","自","答"] },
    { clue: "英語で『音楽』をスペル入力（5文字）", answer: "MUSIC", chars: ["M","U","S","I","C"] },
    { clue: "日本で最も高い山（漢字3文字）", answer: "富士山", chars: ["富","士","山"] }
  ];

  var BOMB_MULTI_BANK = [
    { prompt: "次のうち『素数』をすべて選んで解除せよ！", items: [{ t: "2", ok: true }, { t: "4", ok: false }, { t: "7", ok: true }, { t: "9", ok: false }, { t: "11", ok: true }, { t: "15", ok: false }] },
    { prompt: "『九州地方』にある県をすべて選べ！", items: [{ t: "福岡県", ok: true }, { t: "愛媛県", ok: false }, { t: "熊本県", ok: true }, { t: "鹿児島県", ok: true }, { t: "岡山県", ok: false }, { t: "広島県", ok: false }] },
    { prompt: "『空気中に含まれる気体』をすべて選べ！", items: [{ t: "窒素", ok: true }, { t: "酸素", ok: true }, { t: "二酸化炭素", ok: true }, { t: "鉄", ok: false }, { t: "砂", ok: false }, { t: "食塩", ok: false }] },
    { prompt: "英語の『月（Month）』をすべて選べ！", items: [{ t: "April", ok: true }, { t: "Monday", ok: false }, { t: "August", ok: true }, { t: "October", ok: true }, { t: "Summer", ok: false }, { t: "Friday", ok: false }] },
    { prompt: "『平安時代』に関わる言葉・人物をすべて選べ！", items: [{ t: "紫式部", ok: true }, { t: "清少納言", ok: true }, { t: "藤原道長", ok: true }, { t: "織田信長", ok: false }, { t: "坂本龍馬", ok: false }, { t: "卑弥呼", ok: false }] },
    { prompt: "『脊椎動物（背骨がある）』をすべて選べ！", items: [{ t: "カエル", ok: true }, { t: "メダカ", ok: true }, { t: "クジラ", ok: true }, { t: "バッタ", ok: false }, { t: "タコ", ok: false }, { t: "ミミズ", ok: false }] }
  ];

  var STROKE_KANJI_BANK = [
    { kanji: "森", reading: "もり・シン", clue: "木が3つ集まってできた会意文字", opts: ["森", "林", "休", "本"], strokes: ["M50,10 L50,36","M34,20 L66,20","M50,22 L34,38","M50,22 L66,38","M26,48 L26,86","M12,60 L40,60","M26,62 L12,82","M26,62 L40,82","M74,48 L74,86","M60,60 L88,60","M74,62 L60,82","M74,62 L88,82"] },
    { kanji: "明", reading: "あかり・メイ", clue: "太陽と月が並んで明るい様子を表す", opts: ["明", "暗", "晴", "時"], strokes: ["M16,22 L16,74","M16,22 L42,22 L42,74","M16,48 L42,48","M16,74 L42,74","M58,18 L58,84","M58,18 L84,18 L84,84","M58,42 L84,42","M58,62 L84,62"] },
    { kanji: "山", reading: "やま・サン", clue: "3つの峰がそびえる姿から生まれた象形文字", opts: ["山", "川", "出", "岩"], strokes: ["M50,16 L50,82","M20,44 L20,82 L80,82","M80,44 L80,84"] },
    { kanji: "川", reading: "かわ・セン", clue: "水が流れる3本の筋を表す象形文字", opts: ["川", "州", "水", "氷"], strokes: ["M24,20 Q24,62 16,84","M50,22 L50,80","M76,18 L76,84"] },
    { kanji: "星", reading: "ほし・セイ", clue: "「日」の下に「生」を組み合わせた漢字", opts: ["星", "早", "春", "暑"], strokes: ["M28,14 L28,42","M28,14 L72,14 L72,42","M28,28 L72,28","M28,42 L72,42","M34,52 L24,66","M30,60 L74,60","M50,48 L50,86","M30,72 L70,72","M18,86 L82,86"] },
    { kanji: "道", reading: "みち・ドウ", clue: "しんにょう＋首。進むべきすじみち", opts: ["道", "通", "進", "遠"], strokes: ["M44,14 L50,22","M68,14 L62,22","M36,24 L78,24","M56,24 L54,34","M42,34 L42,72","M42,34 L72,34 L72,72","M42,46 L72,46","M42,58 L72,58","M42,72 L72,72","M16,24 L26,34","M14,50 L26,50 L22,74","M12,82 Q44,74 88,84"] }
  ];

  var WORD5_BANK = [
    { word: "APPLE", hint: "赤い果実（英語5文字）" },
    { word: "EARTH", hint: "私たちが住む惑星（英語5文字）" },
    { word: "WATER", hint: "H2Oで表される液体（英語5文字）" },
    { word: "MUSIC", hint: "音を楽しむ教科（英語5文字）" },
    { word: "STUDY", hint: "学ぶこと・勉強（英語5文字）" },
    { word: "RIVER", hint: "山から海へ流れる川（英語5文字）" },
    { word: "LIGHT", hint: "太陽や電球が放つ光（英語5文字）" },
    { word: "PLANT", hint: "光合成を行う植物（英語5文字）" },
    { word: "SPACE", hint: "星々が広がる宇宙（英語5文字）" },
    { word: "WORLD", hint: "世界（英語5文字）" }
  ];

  var HINTS3_BANK = [
    { hints: ["ヒント1：日本の都道府県の一つです", "ヒント2：『晴れの国』と呼ばれ、白桃やマスカットが有名です", "ヒント3：後楽園や倉敷美観地区があります"], opts: ["岡山県", "広島県", "香川県", "鳥取県"], ans: 0 },
    { hints: ["ヒント1：歴史上の有名な人物です", "ヒント2：江戸幕府を開き、約260年の平和の礎を築きました", "ヒント3：幼名は竹千代、三英傑のひとりです"], opts: ["織田信長", "豊臣秀吉", "徳川家康", "武田信玄"], ans: 2 },
    { hints: ["ヒント1：理科で学ぶ身近な気体です", "ヒント2：石灰水を白くにごらせる性質があります", "ヒント3：植物の光合成の材料になります"], opts: ["酸素", "水素", "二酸化炭素", "窒素"], ans: 2 },
    { hints: ["ヒント1：太陽系にある天体です", "ヒント2：美しい氷や岩石の環（わ）を持っています", "ヒント3：太陽から数えて6番目の惑星です"], opts: ["木星", "土星", "火星", "金星"], ans: 1 },
    { hints: ["ヒント1：国語で習う有名な作品です", "ヒント2：作者は宮沢賢治です", "ヒント3：ジョバンニとカムパネルラが星めぐりの旅をします"], opts: ["銀河鉄道の夜", "走れメロス", "ごんぎつね", "坊っちゃん"], ans: 0 },
    { hints: ["ヒント1：算数・数学の重要な定数です", "ヒント2：円周の長さを直径で割ると求められます", "ヒント3：およそ 3.14159... と無限に続きます"], opts: ["円周率", "黄金比", "素数", "平方根"], ans: 0 }
  ];

  var FAKE_SPOT_BANK = [
    { prompt: "次の4つのうち『1つだけウソ（誤り）』を見抜け！", items: ["水の沸点は1気圧で約100℃である", "地球は太陽のまわりを約1年で公転する", "音は真空の宇宙空間でも空気中より速く伝わる", "植物の葉には気孔という小さな穴がある"], fakeIdx: 2, exp: "音は空気などの媒質を振動させて伝わるため、真空では伝わりません！" },
    { prompt: "情報モラル：次のうち『やってはいけない危険な行動』はどれ？", items: ["知らないリンクをすぐ開かず確認する", "家の住所や学校名がわかる写真をSNSに公開する", "パスワードを長く複雑にする", "情報の出典や日付を複数のサイトで確かめる"], fakeIdx: 1, exp: "個人を特定できる情報の公開は危険です。必ず伏せましょう。" },
    { prompt: "日本地理：次の4つのうち『1つだけ誤り』を見抜け！", items: ["日本で一番面積が広い湖は琵琶湖である", "富士山は静岡県と山梨県にまたがっている", "沖縄県は九州・沖縄地方に含まれる", "北海道は本州と陸続きでつながっている"], fakeIdx: 3, exp: "北海道と本州は津軽海峡を隔てており、青函トンネルで結ばれています。" },
    { prompt: "算数・図形：次の4つのうち『1つだけ誤り』を見抜け！", items: ["正三角形の1つの内角は60度である", "正方形は長方形の仲間でもある", "直径が2倍になると円の面積も2倍になる", "偶数と偶数を足すと必ず偶数になる"], fakeIdx: 2, exp: "直径が2倍になると半径も2倍になり、面積は 2×2＝4倍 になります！" },
    { prompt: "歴史：次の4つのうち『1つだけ誤り』を見抜け！", items: ["法隆寺は世界最古級の木造建築である", "明治維新のあと廃藩置県が行われた", "紫式部は江戸時代に源氏物語を書いた", "縄文時代には土器が使われていた"], fakeIdx: 2, exp: "紫式部が『源氏物語』を書いたのは平安時代です！" }
  ];

  var SORT_TOWER_BANK = [
    { prompt: "日本の時代を『古い順』に並べよう！", items: ["縄文時代", "平安時代", "鎌倉時代", "江戸時代"] },
    { prompt: "単位を『小さい順』に並べよう！", items: ["1 mm", "1 cm", "1 m", "1 km"] },
    { prompt: "太陽に近い惑星を『近い順』に並べよう！", items: ["水星", "金星", "地球", "火星"] },
    { prompt: "分数を『小さい順』に並べよう！", items: ["1/4", "1/3", "1/2", "3/4"] },
    { prompt: "日本の川を『長い順（1位→4位）』に並べよう！", items: ["信濃川(367km)", "利根川(322km)", "石狩川(268km)", "天塩川(256km)"] },
    { prompt: "1日の時刻を『早い順』に並べよう！", items: ["午前6時", "正午(12時)", "午後3時(15時)", "午後9時(21時)"] }
  ];

  var FERMI_BANK = [
    { prompt: "日本の都道府県の総数はいくつ？", unit: "都道府県", min: 20, max: 70, ans: 47, tol: 2, bars: [12, 24, 35, 47, 58], exp: "1都1道2府43県で合計47都道府県です。" },
    { prompt: "地球の1周（赤道周囲）はおよそ何万km？", unit: "万km", min: 1, max: 10, ans: 4, tol: 1, bars: [1, 2, 4, 6, 8], exp: "地球1周は約4万km（約40,075km）です。" },
    { prompt: "日本の国土のうち森林が占める割合はおよそ何％？", unit: "%", min: 10, max: 95, ans: 67, tol: 8, bars: [20, 40, 67, 80, 90], exp: "日本の約3分の2（約67%）は豊かな森林です。" },
    { prompt: "光が1秒間に進む距離は地球およそ何周分？（半周単位）", unit: "周", min: 1, max: 15, ans: 7.5, tol: 1.5, bars: [2, 5, 7.5, 10, 14], exp: "秒速約30万kmなので、地球7周半に相当します！" },
    { prompt: "人間の大人の歯（親知らず除く）はおよそ何本？", unit: "本", min: 16, max: 40, ans: 28, tol: 3, bars: [20, 24, 28, 32, 36], exp: "永久歯は親知らずを除くと28本（含むと最大32本）です。" }
  ];

  var LATERAL_BANK = [
    {
      story: "ある部屋に水たまりと割れたガラスが落ちている。部屋に人はいないが、窓は閉まっている。何が起きた？",
      qa: [
        { q: "外から誰かが石を投げましたか？", a: "いいえ（窓は閉まっています）" },
        { q: "割れたガラスは『金魚鉢』に関係ありますか？", a: "はい！とても重要です！" },
        { q: "部屋の中にペットの動物がいましたか？", a: "はい（ネコがいました）" }
      ],
      opts: ["ネコが金魚鉢を落として割った", "大雨が屋根を突き破った", "氷の彫刻がとけた", "地震で窓ガラスが割れた"],
      ans: 0,
      exp: "質問で前提を整理する水平思考推理！閉まった窓と水たまりから室内要因へ絞れます。"
    },
    {
      story: "ある少年は毎日10階建てマンションに住んでいるが、雨の日だけ10階までエレベーターに乗り、晴れの日は7階で降りて階段を使う。なぜ？",
      qa: [
        { q: "少年は健康のために運動していますか？", a: "いいえ" },
        { q: "雨の日に持っている『持ち物』がカギですか？", a: "はい！とても重要です！" },
        { q: "少年の身長に関係がありますか？", a: "はい！10階のボタンに届きません" }
      ],
      opts: ["背が低く、雨の日だけ傘で10階のボタンを押せるから", "7階に友だちがいるから", "エレベーターが晴れの日だけ故障するから", "10階の景色が雨の日だけきれいだから"],
      ans: 0,
      exp: "条件の違い（雨＝傘を持っている）に着目する論理推理です！"
    },
    {
      story: "北極と南極のどちらでもないのに、家の4つの壁すべてが『南』を向いている場所がある。どこ？",
      qa: [
        { q: "方位磁針が壊れていますか？", a: "いいえ、正常です" },
        { q: "地球儀のいちばんてっぺんに関係しますか？", a: "はい！そこが答えのヒントです" },
        { q: "どの方向へ一歩歩いても南になりますか？", a: "はい！" }
      ],
      opts: ["北極点の真上", "赤道の真上", "南極点の真上", "本初子午線の上"],
      ans: 0,
      exp: "北極点からは360度すべての方向が『南』になります（設問のひっかけに注意！）。"
    }
  ];

  // ==========================================================================
  // 共通ヘッダー・参加パスヘルパー
  // ==========================================================================

  function p17Clr(el) {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  }
  function p17DecodeEnt(str) {
    return String(str || "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, function (_, k) {
      return ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[k] || "";
    });
  }
  function p17Txt(str) {
    if (typeof document.createTextNode === "function") return document.createTextNode(String(str || ""));
    var sp = document.createElement("span");
    sp.textContent = String(str || "");
    return sp;
  }
  function p17SetMarkup(rootEl, markup) {
    p17Clr(rootEl);
    var ALLOWED_HTML = {"div":1,"span":1,"strong":1,"br":1,"button":1,"input":1};
    var ALLOWED_SVG = {"svg":1,"rect":1,"path":1,"line":1,"circle":1,"text":1};
    var VOID_TAGS = { br: 1, hr: 1, input: 1 };
    var ALLOWED_ATTR = {"id":1,"class":1,"style":1,"type":1,"value":1,"min":1,"max":1,"step":1,"placeholder":1,"disabled":1,"width":1,"height":1,"viewbox":1,"x":1,"y":1,"rx":1,"d":1,"fill":1,"stroke":1,"stroke-width":1,"stroke-linecap":1,"stroke-linejoin":1};
    var SVG_NS = "http://www.w3.org/2000/svg";
    var stack = [{ el: rootEl, tag: "", svg: false }];
    var skipTag = "";
    var re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)((?:"[^"]*"|'[^']*'|[^<>])*?)(\/?)>|([^<]+|<)/g;
    var attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/g;
    var m;
    while ((m = re.exec(String(markup || ""))) !== null) {
      if (m[4] != null) {
        if (!skipTag) stack[stack.length - 1].el.appendChild(p17Txt(p17DecodeEnt(m[4])));
        continue;
      }
      if (!m[1]) continue;
      var tag = m[1].toLowerCase();
      var isClose = m[0].charAt(1) === "/";
      var selfClose = !!m[3] || !!VOID_TAGS[tag];
      if (isClose) {
        if (skipTag) { if (tag === skipTag) skipTag = ""; continue; }
        for (var si = stack.length - 1; si > 0; si--) {
          if (stack[si].tag === tag) { stack.length = si; break; }
        }
        continue;
      }
      if (skipTag) continue;
      if (tag === "script" || tag === "style" || tag === "iframe" || tag === "object" || tag === "embed") {
        if (!selfClose) skipTag = tag;
        continue;
      }
      var parent = stack[stack.length - 1];
      var inSvg = (tag === "svg") || (parent.svg && !!ALLOWED_SVG[tag]);
      if (!inSvg && !ALLOWED_HTML[tag]) continue;
      var node = (inSvg && typeof document.createElementNS === "function")
        ? document.createElementNS(SVG_NS, tag)
        : document.createElement(tag);
      var rawAttrs = m[2] || "";
      attrRe.lastIndex = 0;
      var am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        var an = am[1], anLow = an.toLowerCase();
        var isData = /^data-[a-z0-9-]+$/.test(anLow);
        if (!isData && !ALLOWED_ATTR[anLow]) continue;
        var hasVal = am[2] != null || am[3] != null || am[4] != null;
        var av = hasVal ? p17DecodeEnt(am[2] != null ? am[2] : (am[3] != null ? am[3] : am[4])) : "";
        if (anLow === "style" && /expression\s*\(|url\s*\(\s*['"]?\s*javascript:/i.test(av)) continue;
        if (anLow === "disabled") {
          node.disabled = true;
          node.setAttribute("disabled", "");
          continue;
        }
        node.setAttribute(inSvg && anLow === "viewbox" ? "viewBox" : an, av);
        if (anLow === "value" && tag === "input") node.value = av;
      }
      parent.el.appendChild(node);
      if (!selfClose) stack.push({ el: node, tag: tag, svg: inSvg });
    }
  }

  function makeCardShell(def, metaText, paid, bodyHtml, msgHtml) {
    return (
      '<div class="v14-pk-card">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
      '    <div><strong style="font-size:15px;color:#fef08a;">' + esc(def.icon + " " + def.name) + '</strong>' +
      '      <div style="font-size:11.5px;color:#93c5fd;">' + esc(def.desc) + '</div></div>' +
      '    <span class="v14-pk-pill">' + esc(metaText) + '</span>' +
      '  </div>' +
      '  <div>' + bodyHtml + '</div>' +
      '  <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">' +
      '    <button type="button" class="v14-pk-btn sec" data-v17-pass="1">' + (paid ? "🎫 参加パスON(報酬3倍)" : "🎫 参加パス(5ptで報酬3倍)") + '</button>' +
      '    <button type="button" class="v14-pk-btn sec" data-v17-reset="1">🔄 もういちど挑戦</button>' +
      '  </div>' +
      (msgHtml ? '  <div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(250,204,21,0.45);font-size:12.5px;color:#fef08a;text-align:center;">' + msgHtml + '</div>' : '') +
      '</div>'
    );
  }

  function bindShellActions(el, state, onReset, rerender) {
    var pb = el.querySelector("[data-v17-pass]");
    if (pb) pb.addEventListener("click", function () {
      if (state.paid) return;
      if (P.spendPoints && P.spendPoints(5)) {
        state.paid = true;
        state.msg = "🎫 参加パスON！クリア報酬が3倍になります！";
        playSE("confirm");
      } else {
        state.msg = "スターポイントが5pt足りません（無料でもクリア報酬あり！）";
        playSE("wrong");
      }
      rerender();
    });
    var rb = el.querySelector("[data-v17-reset]");
    if (rb) rb.addEventListener("click", function () {
      clearActiveTimers();
      playSE("cursor");
      onReset();
      rerender();
    });
  }

  // ==========================================================================
  // 16種の本格プレイエンジン
  // ==========================================================================
  function createEngineRenderer(def) {
    var state = null;
    var mode = def.engine;

    function initState() {
      clearActiveTimers();
      var base = { paid: false, cleared: false, msg: def.desc, score: 0, step: 0, goal: def.goal || 4, lives: def.lives || 2 };
      if (mode === "trolley") {
        var q = fetchQuizItem(def.subj);
        var wrongOpts = q.opts.filter(function (_, i) { return i !== q.ans; });
        var pair = shuffle([{ t: q.opts[q.ans], ok: true }, { t: pick(wrongOpts.length ? wrongOpts : ["ちがう答え"]), ok: false }]);
        return Object.assign(base, { q: q, pair: pair, goal: def.goal || 5 });
      }
      if (mode === "relay5") {
        var rItem = pick(RELAY5_BANK);
        var poolChars = shuffle(rItem.chars.concat(["あ","い","う","A","E","星","学"].slice(0, 4)));
        return Object.assign(base, { item: rItem, picked: [], pool: poolChars, goal: 1 });
      }
      if (mode === "million") {
        var ladder = [10, 20, 35, 55, 100];
        return Object.assign(base, { q: fetchQuizItem(def.subj), ladder: ladder, hiddenIdx: [], lf50: true, lfAud: true, lfHint: true, audText: "", goal: ladder.length });
      }
      if (mode === "buzzer") {
        var bq = fetchQuizItem(def.subj);
        return Object.assign(base, { q: bq, rev: 3, buzzed: false, cpuProg: 0, goal: def.goal || 4, wins: 0 });
      }
      if (mode === "panel25") {
        var cells = new Array(25).fill(0);
        cells[12] = 1; // 中央プレイヤー
        cells[6] = 2;  // CPU初期
        return Object.assign(base, { cells: cells, q: fetchQuizItem(def.subj), selCell: -1, turns: 0, maxTurns: 8 });
      }
      if (mode === "bomb") {
        var bm = pick(BOMB_MULTI_BANK);
        return Object.assign(base, { item: bm, picked: {}, timeLeft: 25, wrongCount: 0 });
      }
      if (mode === "sprint") {
        return Object.assign(base, { q: fetchQuizItem(def.subj), timeLeft: def.sec || 25, streak: 0, target: def.goal || 5, started: true });
      }
      if (mode === "kanji_stroke") {
        var sk = pick(STROKE_KANJI_BANK);
        return Object.assign(base, { item: sk, shown: 2, round: 0, goal: 3 });
      }
      if (mode === "word_guess") {
        var wObj = pick(WORD5_BANK);
        var cands = shuffle(WORD5_BANK.map(function (x) { return x.word; })).slice(0, 6);
        if (cands.indexOf(wObj.word) < 0) cands[0] = wObj.word;
        return Object.assign(base, { target: wObj, guesses: [], input: "", cands: shuffle(cands), maxTries: 5 });
      }
      if (mode === "hints3") {
        var hObj = pick(HINTS3_BANK);
        return Object.assign(base, { item: hObj, openHints: 1, round: 0, goal: 3 });
      }
      if (mode === "fake_spot") {
        return Object.assign(base, { item: pick(FAKE_SPOT_BANK), round: 0, goal: 3 });
      }
      if (mode === "sort_tower") {
        var so = pick(SORT_TOWER_BANK);
        return Object.assign(base, { item: so, pool: shuffle(so.items), picked: [] });
      }
      if (mode === "fermi_graph") {
        var fm = pick(FERMI_BANK);
        return Object.assign(base, { item: fm, val: Math.round((fm.min + fm.max) / 2), round: 0, goal: 2 });
      }
      if (mode === "lateral") {
        var lt = pick(LATERAL_BANK);
        return Object.assign(base, { item: lt, asked: {}, round: 0 });
      }
      if (mode === "arcade_shoot") {
        var aq = fetchQuizItem(def.subj);
        var lanes = aq.opts.slice(0, 4).map(function (tx, i) { return { idx: i, text: tx, x: 12 + i * 24, y: 12 + (i % 2) * 14, ok: i === aq.ans }; });
        return Object.assign(base, { q: aq, lanes: lanes, hits: 0, goal: 4, shipX: 50 });
      }
      // board_logic: 計算マイン/知識リバーシ/学習防衛
      var grid = [];
      for (var gi = 0; gi < 16; gi++) grid.push({ v: ((gi * 3 + 5) % 9) + 1, open: false, mine: (gi === 3 || gi === 10 || gi === 14) });
      return Object.assign(base, { grid: grid, q: fetchQuizItem(def.subj), safeOpened: 0, targetSafe: 6, shield: 1 });
    }

    return function renderGame(el) {
      clearActiveTimers();
      if (!state) state = initState();
      var rerender = function () { renderGame(el); };

      // 1) トロッコ2択サバイバル
      if (mode === "trolley") {
        var bHtml =
          '<div style="padding:10px;border-radius:10px;background:rgba(30,41,59,0.85);border:1px solid #38bdf8;margin-bottom:10px;">' +
          '  <div style="font-size:12px;color:#7dd3fc;">🚋 トロッコ分岐 ' + (state.step + 1) + ' / ' + state.goal + '（教科：' + esc(state.q.subj) + '）</div>' +
          '  <div style="font-size:14.5px;font-weight:800;margin-top:4px;line-height:1.5;">' + esc(state.q.q) + '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
          state.pair.map(function (p, idx) {
            return '<button type="button" class="v14-pk-btn" style="min-height:66px;font-size:13.5px;background:' + (idx === 0 ? "linear-gradient(135deg,#0369a1,#0284c7)" : "linear-gradient(135deg,#7c2d12,#c2410c)") + ';" data-tr="' + idx + '">' + (idx === 0 ? "⬅️ 左レール" : "➡️ 右レール") + '<br><strong>' + esc(p.t) + '</strong></button>';
          }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "進捗 " + state.step + "/" + state.goal + " ❤️×" + state.lives, state.paid, bHtml, esc(state.msg)));
        el.querySelectorAll("[data-tr]").forEach(function (b) {
          b.addEventListener("click", function () {
            var p = state.pair[Number(b.getAttribute("data-tr"))];
            if (p && p.ok) {
              state.step++;
              playSE("spark");
              if (state.step >= state.goal) {
                var g = awardClear(def.id, def.pt || 26, 18, state.paid);
                state.paid = false;
                state.msg = "🎉 全" + state.goal + "分岐を突破！＋" + g + " pt 獲得！（解説：" + state.q.exp + "）";
                state.step = 0; state.lives = def.lives || 2;
              } else {
                state.msg = "⭕ 正解レール突破！つぎの分岐へ！（" + state.q.exp + "）";
              }
            } else {
              state.lives--;
              playSE("wrong");
              if (state.lives <= 0) {
                state.msg = "💥 脱線…！もういちど挑戦しよう！（解説：" + state.q.exp + "）";
                state.step = 0; state.lives = def.lives || 2;
              } else {
                state.msg = "⚠ 惜しい！残りライフ " + state.lives + "（解説：" + state.q.exp + "）";
              }
            }
            var nq = fetchQuizItem(def.subj);
            var wr = nq.opts.filter(function (_, i) { return i !== nq.ans; });
            state.q = nq;
            state.pair = shuffle([{ t: nq.opts[nq.ans], ok: true }, { t: pick(wr.length ? wr : ["ちがう答え"]), ok: false }]);
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 2) 5文字・熟語・スペルリレー入力
      if (mode === "relay5") {
        var targetLen = state.item.chars.length;
        var slots = [];
        for (var si = 0; si < targetLen; si++) {
          slots.push('<span style="display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:40px;margin:2px;border-radius:8px;border:2px solid #facc15;background:#0f172a;font-size:18px;font-weight:900;color:#fef08a;">' + esc(state.picked[si] || "＿") + '</span>');
        }
        var bHtml2 =
          '<div style="text-align:center;margin-bottom:8px;font-size:14px;font-weight:800;">お題：' + esc(state.item.clue) + '</div>' +
          '<div style="text-align:center;margin-bottom:10px;">' + slots.join("") + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">' +
          state.pool.map(function (ch, idx) {
            return '<button type="button" class="v14-pk-btn sec" style="min-width:44px;font-size:16px;" data-r5="' + idx + '">' + esc(ch) + '</button>';
          }).join("") +
          '<button type="button" class="v14-pk-btn sec" data-r5-bs="1">⌫ 1文字消す</button>' +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, state.picked.length + "/" + targetLen + "文字", state.paid, bHtml2, esc(state.msg)));
        el.querySelectorAll("[data-r5]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (state.picked.length >= targetLen) return;
            state.picked.push(state.pool[Number(b.getAttribute("data-r5"))]);
            playSE("cursor");
            if (state.picked.length === targetLen) {
              var ans = state.picked.join("");
              if (ans === state.item.answer) {
                var g = awardClear(def.id, def.pt || 28, 18, state.paid);
                state.paid = false;
                state.msg = "🎉 完全一致『" + state.item.answer + "』！＋" + g + " pt 獲得！";
                var ni = pick(RELAY5_BANK);
                state.item = ni; state.picked = []; state.pool = shuffle(ni.chars.concat(["あ","い","う","A","E","星","学"].slice(0, 4)));
              } else {
                playSE("wrong");
                state.msg = "惜しい！『" + ans + "』はちがうよ。もう一度並べ直してみよう！";
                state.picked = [];
              }
            }
            rerender();
          });
        });
        var bs = el.querySelector("[data-r5-bs]");
        if (bs) bs.addEventListener("click", function () { state.picked.pop(); playSE("cursor"); rerender(); });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 3) ミリオン段階報酬＆3種ライフライン
      if (mode === "million") {
        var curPrize = state.ladder[Math.min(state.ladder.length - 1, state.step)];
        var safePrize = state.step > 0 ? state.ladder[state.step - 1] : 0;
        var bHtml3 =
          '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;">' +
          state.ladder.map(function (v, idx) {
            return '<span class="v14-pk-pill" style="' + (idx === state.step ? "background:#facc15;color:#0f172a;border-color:#fde047;" : (idx < state.step ? "background:#166534;color:#dcfce7;" : "")) + '">Q' + (idx + 1) + ':' + v + 'pt</span>';
          }).join("") +
          '</div>' +
          '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid #facc15;margin-bottom:8px;font-size:14px;font-weight:800;">Q' + (state.step + 1) + '：' + esc(state.q.q) + '</div>' +
          (state.audText ? '<div style="font-size:12px;color:#7dd3fc;margin-bottom:6px;text-align:center;">' + esc(state.audText) + '</div>' : '') +
          '<div class="v14-pk-grid2">' +
          state.q.opts.map(function (op, i) {
            var hide = state.hiddenIdx.indexOf(i) >= 0;
            return '<button type="button" class="v14-pk-btn sec" data-mil="' + i + '"' + (hide ? ' disabled style="opacity:0.25;"' : '') + '>' + String.fromCharCode(65 + i) + '. ' + esc(op) + '</button>';
          }).join("") +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;">' +
          '  <button type="button" class="v14-pk-btn sec" data-lf="50"' + (state.lf50 ? '' : ' disabled') + '>✂️ 50:50</button>' +
          '  <button type="button" class="v14-pk-btn sec" data-lf="aud"' + (state.lfAud ? '' : ' disabled') + '>📊 みんなの予想</button>' +
          '  <button type="button" class="v14-pk-btn sec" data-lf="hint"' + (state.lfHint ? '' : ' disabled') + '>💡 知恵コール</button>' +
          (safePrize > 0 ? '  <button type="button" class="v14-pk-btn" data-lf="drop">💰 ' + safePrize + 'ptで確定</button>' : '') +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "現在挑戦 " + curPrize + "pt", state.paid, bHtml3, esc(state.msg)));
        el.querySelectorAll("[data-mil]").forEach(function (b) {
          b.addEventListener("click", function () {
            var pickIdx = Number(b.getAttribute("data-mil"));
            if (pickIdx === state.q.ans) {
              state.step++;
              state.hiddenIdx = []; state.audText = "";
              if (state.step >= state.ladder.length) {
                var g = awardClear(def.id, state.ladder[state.ladder.length - 1], 24, state.paid);
                state.paid = false;
                state.msg = "👑 ミリオン全問制覇！！＋" + g + " pt 獲得！";
                state = Object.assign(initState(), { msg: state.msg });
              } else {
                playSE("spark");
                state.msg = "⭕ 正解！スター報酬ステップUP！（解説：" + state.q.exp + "）";
                state.q = fetchQuizItem(def.subj);
              }
            } else {
              playSE("wrong");
              state.msg = "💥 残念！正解は『" + state.q.opts[state.q.ans] + "』でした。再挑戦しよう！";
              state = Object.assign(initState(), { msg: state.msg });
            }
            rerender();
          });
        });
        el.querySelectorAll("[data-lf]").forEach(function (b) {
          b.addEventListener("click", function () {
            var k = b.getAttribute("data-lf");
            if (k === "50" && state.lf50) {
              state.lf50 = false;
              var wrongs = state.q.opts.map(function (_, i) { return i; }).filter(function (i) { return i !== state.q.ans; });
              state.hiddenIdx = shuffle(wrongs).slice(0, Math.min(2, wrongs.length));
              playSE("spark");
            } else if (k === "aud" && state.lfAud) {
              state.lfAud = false;
              state.audText = "📊 観客予想：『" + String.fromCharCode(65 + state.q.ans) + "』が約68%で最有力！";
              playSE("spark");
            } else if (k === "hint" && state.lfHint) {
              state.lfHint = false;
              state.audText = "💡 知恵コール：" + state.q.exp.slice(0, 36) + "…";
              playSE("spark");
            } else if (k === "drop" && safePrize > 0) {
              var g2 = awardClear(def.id, safePrize, 14, state.paid);
              state.paid = false;
              state = Object.assign(initState(), { msg: "⭐ 賢い判断！スター報酬 ＋" + g2 + " pt を確定して獲得！" });
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 4) 早押し1文字表示対決
      if (mode === "buzzer") {
        var fullQ = state.q.q;
        var shownQ = state.buzzed ? fullQ : fullQ.slice(0, Math.max(1, state.rev));
        var bHtml4 =
          '<div style="padding:12px;border-radius:10px;background:rgba(15,23,42,0.88);border:2px solid ' + (state.buzzed ? "#facc15" : "#38bdf8") + ';min-height:58px;font-size:15px;font-weight:800;margin-bottom:8px;">' +
          '  <span id="v17-bz-txt">' + esc(shownQ) + (state.buzzed || state.rev >= fullQ.length ? "" : "▌") + '</span>' +
          '</div>' +
          (!state.buzzed
            ? '<div style="text-align:center;"><button type="button" id="v17-bz-btn" class="v14-pk-btn" style="font-size:17px;padding:12px 26px;background:linear-gradient(135deg,#dc2626,#ea580c);border-color:#fde047;">🚨 早押し！（ピンポン！）</button></div>'
            : '<div class="v14-pk-grid2">' + state.q.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" data-bza="' + i + '">' + esc(op) + '</button>'; }).join("") + '</div>');
        p17SetMarkup(el, makeCardShell(def, "勝利 " + state.wins + "/" + state.goal, state.paid, bHtml4, esc(state.msg)));
        if (!state.buzzed) {
          regInterval(function () {
            if (!state || state.buzzed) return;
            state.rev = Math.min(fullQ.length, state.rev + 1);
            var sp = el.querySelector("#v17-bz-txt");
            if (sp) sp.textContent = fullQ.slice(0, state.rev) + (state.rev >= fullQ.length ? "" : "▌");
          }, def.fast ? 95 : 165);
          var bzBtn = el.querySelector("#v17-bz-btn");
          if (bzBtn) bzBtn.addEventListener("click", function () {
            clearActiveTimers();
            state.buzzed = true;
            playSE("spark");
            state.msg = "⚡ 早押し成功！（" + state.rev + "文字時点で押下）正解を選べ！";
            rerender();
          });
        } else {
          el.querySelectorAll("[data-bza]").forEach(function (b) {
            b.addEventListener("click", function () {
              var ok = Number(b.getAttribute("data-bza")) === state.q.ans;
              if (ok) {
                state.wins++;
                playSE("spark");
                if (state.wins >= state.goal) {
                  var g = awardClear(def.id, def.pt || 30, 20, state.paid);
                  state.paid = false;
                  state.msg = "🏆 早押し対決制覇！＋" + g + " pt 獲得！";
                  state.wins = 0;
                } else {
                  state.msg = "⭕ ナイス早押し！（解説：" + state.q.exp + "）";
                }
              } else {
                playSE("wrong");
                state.msg = "❌ お手つき！正解は『" + state.q.opts[state.q.ans] + "』";
              }
              state.q = fetchQuizItem(def.subj);
              state.rev = 2; state.buzzed = false;
              rerender();
            });
          });
        }
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 5) 25マス陣取りパネル
      if (mode === "panel25") {
        var pCnt = state.cells.filter(function (v) { return v === 1; }).length;
        var cCnt = state.cells.filter(function (v) { return v === 2; }).length;
        var gridHtml = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;max-width:260px;margin:0 auto 10px;">' +
          state.cells.map(function (v, idx) {
            var bg = v === 1 ? "#2563eb" : (v === 2 ? "#dc2626" : "#1e293b");
            return '<button type="button" data-p25c="' + idx + '" style="height:36px;border-radius:6px;border:1.5px solid ' + (state.selCell === idx ? "#facc15" : "#475569") + ';background:' + bg + ';color:#fff;font-weight:800;font-size:12px;cursor:pointer;">' + (idx + 1) + '</button>';
          }).join("") + '</div>';
        var qHtml = '<div style="font-size:13.5px;font-weight:800;margin-bottom:6px;">' + (state.selCell >= 0 ? ('マス' + (state.selCell + 1) + 'を狙う！：' + esc(state.q.q)) : 'まず取りたい空きマス（1〜25）をタップしよう！') + '</div>' +
          (state.selCell >= 0 ? '<div class="v14-pk-grid2">' + state.q.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" data-p25a="' + i + '">' + esc(op) + '</button>'; }).join("") + '</div>' : '');
        p17SetMarkup(el, makeCardShell(def, "青:" + pCnt + " vs 赤:" + cCnt + " (残" + (state.maxTurns - state.turns) + "手)", state.paid, gridHtml + qHtml, esc(state.msg)));
        el.querySelectorAll("[data-p25c]").forEach(function (b) {
          b.addEventListener("click", function () {
            var idx = Number(b.getAttribute("data-p25c"));
            if (state.cells[idx] !== 0) return;
            state.selCell = idx; playSE("cursor"); rerender();
          });
        });
        el.querySelectorAll("[data-p25a]").forEach(function (b) {
          b.addEventListener("click", function () {
            var ok = Number(b.getAttribute("data-p25a")) === state.q.ans;
            var pos = state.selCell;
            state.turns++;
            if (ok && pos >= 0) {
              state.cells[pos] = 1;
              // 挟み込み反転（縦横）
              var r0 = Math.floor(pos / 5), c0 = pos % 5;
              [[-1,0],[1,0],[0,-1],[0,1]].forEach(function (d) {
                var fl = [], r = r0 + d[0], c = c0 + d[1];
                while (r >= 0 && r < 5 && c >= 0 && c < 5 && state.cells[r * 5 + c] === 2) { fl.push(r * 5 + c); r += d[0]; c += d[1]; }
                if (r >= 0 && r < 5 && c >= 0 && c < 5 && state.cells[r * 5 + c] === 1) fl.forEach(function (fi) { state.cells[fi] = 1; });
              });
              playSE("spark");
              state.msg = "⭕ マス" + (pos + 1) + "を獲得！挟んだ赤マスも青に反転！";
            } else {
              if (pos >= 0) state.cells[pos] = 2;
              playSE("wrong");
              state.msg = "❌ 不正解…赤チームにマス" + (pos + 1) + "を奪われた！";
            }
            // CPUランダム1手
            var empties = state.cells.map(function (v, i) { return v === 0 ? i : -1; }).filter(function (i) { return i >= 0; });
            if (empties.length && state.turns < state.maxTurns) state.cells[pick(empties)] = 2;
            state.selCell = -1; state.q = fetchQuizItem(def.subj);
            if (state.turns >= state.maxTurns) {
              var pFin = state.cells.filter(function (v) { return v === 1; }).length;
              var cFin = state.cells.filter(function (v) { return v === 2; }).length;
              if (pFin >= cFin) {
                var g = awardClear(def.id, def.pt || 32, 22, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🏆 パネル戦勝利（" + pFin + " vs " + cFin + "）！＋" + g + " pt 獲得！" });
              } else {
                state = Object.assign(initState(), { msg: "惜敗（" + pFin + " vs " + cFin + "）！角を狙って再挑戦しよう！" });
              }
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 6) 電子ロック多答解除
      if (mode === "bomb") {
        var reqCnt = state.item.items.filter(function (x) { return x.ok; }).length;
        var hitCnt = Object.keys(state.picked).filter(function (k) { return state.picked[k] === "ok"; }).length;
        var bHtml6 =
          '<div style="font-size:14px;font-weight:800;margin-bottom:8px;color:#fde68a;">🔐 ' + esc(state.item.prompt) + '（正解 ' + hitCnt + '/' + reqCnt + '）</div>' +
          '<div class="v14-pk-grid2">' +
          state.item.items.map(function (it, idx) {
            var stP = state.picked[idx];
            var sty = stP === "ok" ? "background:#15803d;border-color:#4ade80;" : (stP === "ng" ? "background:#991b1b;border-color:#f87171;" : "");
            return '<button type="button" class="v14-pk-btn sec" style="' + sty + '" data-bm="' + idx + '"' + (stP ? ' disabled' : '') + '>' + esc(it.t) + '</button>';
          }).join("") + '</div>';
        p17SetMarkup(el, makeCardShell(def, "解除 " + hitCnt + "/" + reqCnt, state.paid, bHtml6, esc(state.msg)));
        el.querySelectorAll("[data-bm]").forEach(function (b) {
          b.addEventListener("click", function () {
            var idx = Number(b.getAttribute("data-bm"));
            var it = state.item.items[idx];
            if (it.ok) {
              state.picked[idx] = "ok"; playSE("spark");
              var nowHit = Object.keys(state.picked).filter(function (k) { return state.picked[k] === "ok"; }).length;
              if (nowHit >= reqCnt) {
                var g = awardClear(def.id, def.pt || 28, 18, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🎉 ロック完全解除成功！＋" + g + " pt 獲得！" });
              } else {
                state.msg = "⭕ 正しいキーを解除！残り " + (reqCnt - nowHit) + " 個！";
              }
            } else {
              state.picked[idx] = "ng"; state.wrongCount++; playSE("wrong");
              if (state.wrongCount >= 2) {
                state = Object.assign(initState(), { msg: "🔒 セキュリティロック作動！新しい問題で再挑戦しよう！" });
              } else {
                state.msg = "⚠ それはダミーキー！あと1回ミスでロックが作動するよ！";
              }
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 7) 連続スプリント・タイムアタック
      if (mode === "sprint") {
        var bHtml7 =
          '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.85);border:1px solid #38bdf8;margin-bottom:8px;">' +
          '  <div style="font-size:12px;color:#7dd3fc;">⏱ 残り <strong id="v17-sp-sec">' + state.timeLeft + '</strong>秒 ／ 連続正解 ' + state.streak + '/' + state.target + '</div>' +
          '  <div style="font-size:14px;font-weight:800;margin-top:4px;">' + esc(state.q.q) + '</div>' +
          '</div>' +
          '<div class="v14-pk-grid2">' +
          state.q.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" data-spr="' + i + '">' + esc(op) + '</button>'; }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, state.streak + "/" + state.target + "問", state.paid, bHtml7, esc(state.msg)));
        regInterval(function () {
          state.timeLeft--;
          var sp = el.querySelector("#v17-sp-sec");
          if (sp) sp.textContent = String(Math.max(0, state.timeLeft));
          if (state.timeLeft <= 0) {
            clearActiveTimers();
            playSE("wrong");
            state = Object.assign(initState(), { msg: "⏰ タイムアップ！素早く読み解いて再挑戦しよう！" });
            rerender();
          }
        }, 1000);
        el.querySelectorAll("[data-spr]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (Number(b.getAttribute("data-spr")) === state.q.ans) {
              state.streak++;
              playSE("spark");
              if (state.streak >= state.target) {
                var g = awardClear(def.id, def.pt || 30, 20, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🔥 スプリント目標達成！＋" + g + " pt 獲得！" });
              } else {
                state.msg = "⚡ 正解！スピード維持！（残り" + (state.target - state.streak) + "問）";
                state.q = fetchQuizItem(def.subj);
              }
            } else {
              playSE("wrong");
              state.streak = def.strict ? 0 : Math.max(0, state.streak - 1);
              state.msg = "❌ 惜しい！正解は『" + state.q.opts[state.q.ans] + "』";
              state.q = fetchQuizItem(def.subj);
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 8) 漢字1画ずつ・パーツ復元クイズ
      if (mode === "kanji_stroke") {
        var paths = state.item.strokes.slice(0, state.shown).map(function (d) {
          return '<path d="' + d + '" fill="none" stroke="#fef08a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
        }).join("");
        var bHtml8 =
          '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;margin-bottom:8px;">' +
          '  <svg width="110" height="110" viewBox="0 0 100 100" style="background:#0f172a;border:2px solid #38bdf8;border-radius:10px;">' + paths + '</svg>' +
          '  <div style="max-width:260px;font-size:13px;">' +
          '    <div>表示画数：<strong>' + state.shown + ' / ' + state.item.strokes.length + '画</strong></div>' +
          '    <div style="color:#93c5fd;margin-top:4px;">ヒント：' + esc(state.item.clue) + '</div>' +
          '    <button type="button" class="v14-pk-btn sec" style="margin-top:6px;" data-ks-more="1"' + (state.shown >= state.item.strokes.length ? ' disabled' : '') + '>✍️ 次の1画を見る</button>' +
          '  </div>' +
          '</div>' +
          '<div class="v14-pk-grid4">' +
          state.item.opts.map(function (op) { return '<button type="button" class="v14-pk-btn sec" style="font-size:20px;" data-ksa="' + esc(op) + '">' + esc(op) + '</button>'; }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "クリア " + state.round + "/" + state.goal, state.paid, bHtml8, esc(state.msg)));
        var mBtn = el.querySelector("[data-ks-more]");
        if (mBtn) mBtn.addEventListener("click", function () { state.shown = Math.min(state.item.strokes.length, state.shown + 1); playSE("cursor"); rerender(); });
        el.querySelectorAll("[data-ksa]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (b.getAttribute("data-ksa") === state.item.kanji) {
              state.round++; playSE("spark");
              if (state.round >= state.goal) {
                var g = awardClear(def.id, def.pt || 28, 18, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "✍️ 漢字マスター達成！＋" + g + " pt 獲得！" });
              } else {
                state.msg = "⭕ 正解『" + state.item.kanji + "（" + state.item.reading + "）』！次の漢字へ！";
                state.item = pick(STROKE_KANJI_BANK); state.shown = 2;
              }
            } else {
              playSE("wrong"); state.shown = Math.min(state.item.strokes.length, state.shown + 2);
              state.msg = "惜しい！画数を増やしてもう一度見極めてみよう！";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 9) 5文字ワード推測（緑/黄ヒント色分け）
      if (mode === "word_guess") {
        var rowsHtml = state.guesses.map(function (gw) {
          var t = state.target.word;
          return '<div style="display:flex;gap:5px;justify-content:center;margin-bottom:5px;">' +
            gw.split("").map(function (ch, idx) {
              var bg = ch === t[idx] ? "#16a34a" : (t.indexOf(ch) >= 0 ? "#ca8a04" : "#334155");
              return '<span style="width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:' + bg + ';color:#fff;font-weight:900;font-size:16px;">' + esc(ch) + '</span>';
            }).join("") + '</div>';
        }).join("");
        var bHtml9 =
          '<div style="text-align:center;font-size:13px;color:#93c5fd;margin-bottom:8px;">ヒント：' + esc(state.target.hint) + '（緑＝位置も一致／黄＝文字あり）</div>' +
          rowsHtml +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;">' +
          state.cands.map(function (w) { return '<button type="button" class="v14-pk-btn sec" data-wg="' + esc(w) + '">' + esc(w) + '</button>'; }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "試行 " + state.guesses.length + "/" + state.maxTries, state.paid, bHtml9, esc(state.msg)));
        el.querySelectorAll("[data-wg]").forEach(function (b) {
          b.addEventListener("click", function () {
            var w = b.getAttribute("data-wg");
            state.guesses.push(w);
            if (w === state.target.word) {
              var g = awardClear(def.id, def.pt || 30, 20, state.paid);
              state.paid = false;
              state = Object.assign(initState(), { msg: "🟩 正解『" + w + "』を見事特定！＋" + g + " pt 獲得！" });
            } else if (state.guesses.length >= state.maxTries) {
              playSE("wrong");
              state = Object.assign(initState(), { msg: "惜しい！正解は『" + state.target.word + "』でした。次の単語に挑戦！" });
            } else {
              playSE("cursor");
              state.msg = "色ヒントを分析しよう！（緑＝位置一致・黄＝別位置に含まれる）";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 10) 段階ヒント連想推理
      if (mode === "hints3") {
        var hList = state.item.hints.slice(0, state.openHints).map(function (h) {
          return '<div style="padding:6px 10px;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.45);margin-bottom:5px;font-size:13px;">' + esc(h) + '</div>';
        }).join("");
        var bHtml10 = hList +
          '<div style="text-align:center;margin:6px 0;"><button type="button" class="v14-pk-btn sec" data-h3m="1"' + (state.openHints >= state.item.hints.length ? ' disabled' : '') + '>🔎 次のヒントを開く</button></div>' +
          '<div class="v14-pk-grid2">' +
          state.item.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" data-h3a="' + i + '">' + esc(op) + '</button>'; }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "問題 " + (state.round + 1) + "/" + state.goal, state.paid, bHtml10, esc(state.msg)));
        var hm = el.querySelector("[data-h3m]");
        if (hm) hm.addEventListener("click", function () { state.openHints++; playSE("cursor"); rerender(); });
        el.querySelectorAll("[data-h3a]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (Number(b.getAttribute("data-h3a")) === state.item.ans) {
              var bonus = (4 - state.openHints) * 5;
              state.round++; playSE("spark");
              if (state.round >= state.goal) {
                var g = awardClear(def.id, (def.pt || 26) + bonus, 18, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🧠 連想推理クリア！＋" + g + " pt 獲得！" });
              } else {
                state.msg = "⭕ 正解！（少ないヒントで当ててボーナス！）次の推理へ！";
                state.item = pick(HINTS3_BANK); state.openHints = 1;
              }
            } else {
              playSE("wrong"); state.openHints = Math.min(state.item.hints.length, state.openHints + 1);
              state.msg = "惜しい！追加ヒントを読んで絞り込もう！";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 11) フェイク見抜き・情報モラル判定
      if (mode === "fake_spot") {
        var bHtml11 =
          '<div style="font-size:14px;font-weight:800;margin-bottom:8px;color:#fde68a;">🕵️ ' + esc(state.item.prompt) + '</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;">' +
          state.item.items.map(function (tx, i) { return '<button type="button" class="v14-pk-btn sec" style="text-align:left;" data-fk="' + i + '">' + (i + 1) + '. ' + esc(tx) + '</button>'; }).join("") +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "見抜き " + state.round + "/" + state.goal, state.paid, bHtml11, esc(state.msg)));
        el.querySelectorAll("[data-fk]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (Number(b.getAttribute("data-fk")) === state.item.fakeIdx) {
              state.round++; playSE("spark");
              if (state.round >= state.goal) {
                var g = awardClear(def.id, def.pt || 28, 18, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🕵️ フェイク完全看破！＋" + g + " pt 獲得！（" + state.item.exp + "）" });
              } else {
                state.msg = "⭕ 見抜いた！（" + state.item.exp + "）";
                state.item = pick(FAKE_SPOT_BANK);
              }
            } else {
              playSE("wrong");
              state.msg = "⚠ それは正しい記述だよ！あやしい1つを探そう！";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 12) 年代・大きさ並び替えタワー
      if (mode === "sort_tower") {
        var bHtml12 =
          '<div style="font-size:14px;font-weight:800;margin-bottom:8px;">🗼 ' + esc(state.item.prompt) + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;">' +
          state.item.items.map(function (_, i) {
            return '<span class="v14-pk-pill" style="font-size:13px;">' + (i + 1) + '位：' + esc(state.picked[i] || "？？？") + '</span>';
          }).join("") + '</div>' +
          '<div class="v14-pk-grid2">' +
          state.pool.map(function (tx, i) {
            var used = state.picked.indexOf(tx) >= 0;
            return '<button type="button" class="v14-pk-btn sec" data-st="' + i + '"' + (used ? ' disabled' : '') + '>' + esc(tx) + '</button>';
          }).join("") + '</div>';
        p17SetMarkup(el, makeCardShell(def, state.picked.length + "/4選択", state.paid, bHtml12, esc(state.msg)));
        el.querySelectorAll("[data-st]").forEach(function (b) {
          b.addEventListener("click", function () {
            var tx = state.pool[Number(b.getAttribute("data-st"))];
            state.picked.push(tx); playSE("cursor");
            if (state.picked.length === state.item.items.length) {
              var ok = state.picked.every(function (v, i) { return v === state.item.items[i]; });
              if (ok) {
                var g = awardClear(def.id, def.pt || 28, 18, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🗼 パーフェクト整列！＋" + g + " pt 獲得！" });
              } else {
                playSE("wrong");
                state.msg = "惜しい！順番が違うよ。もう一度並べ直してみよう！";
                state.picked = [];
              }
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 13) フェルミ推定・グラフ読解
      if (mode === "fermi_graph") {
        var fm = state.item;
        var barsSvg = fm.bars.map(function (bv, idx) {
          var h = Math.max(10, Math.round((bv / fm.max) * 70));
          return '<rect x="' + (16 + idx * 42) + '" y="' + (80 - h) + '" width="26" height="' + h + '" rx="4" fill="' + (idx === 2 ? "#38bdf8" : "#475569") + '"/>';
        }).join("");
        var bHtml13 =
          '<div style="text-align:center;font-size:14px;font-weight:800;margin-bottom:6px;">📊 ' + esc(fm.prompt) + '</div>' +
          '<div style="text-align:center;margin-bottom:6px;"><svg width="240" height="86" viewBox="0 0 240 86" style="background:#0f172a;border-radius:8px;border:1px solid #334155;">' + barsSvg + '</svg></div>' +
          '<div style="text-align:center;margin-bottom:8px;">' +
          '  <input type="range" id="v17-fm-rng" min="' + fm.min + '" max="' + fm.max + '" step="0.5" value="' + state.val + '" style="width:min(300px,85%);">' +
          '  <div style="font-size:16px;font-weight:900;color:#fde047;">予想：<span id="v17-fm-v">' + state.val + '</span> ' + esc(fm.unit) + '</div>' +
          '  <button type="button" id="v17-fm-go" class="v14-pk-btn" style="margin-top:6px;">🎯 この数値で勝負！</button>' +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "達成 " + state.round + "/" + state.goal, state.paid, bHtml13, esc(state.msg)));
        var rng = el.querySelector("#v17-fm-rng");
        if (rng) rng.addEventListener("input", function () {
          state.val = Number(rng.value);
          var sp = el.querySelector("#v17-fm-v"); if (sp) sp.textContent = String(state.val);
        });
        var go = el.querySelector("#v17-fm-go");
        if (go) go.addEventListener("click", function () {
          if (Math.abs(state.val - fm.ans) <= fm.tol) {
            state.round++; playSE("spark");
            if (state.round >= state.goal) {
              var g = awardClear(def.id, def.pt || 30, 20, state.paid);
              state.paid = false;
              state = Object.assign(initState(), { msg: "📊 推定的中！（正解 " + fm.ans + fm.unit + "／" + fm.exp + "）＋" + g + " pt 獲得！" });
            } else {
              state.msg = "⭕ ニアピン的中！（正解 " + fm.ans + fm.unit + "）もう1問！";
              var nf = pick(FERMI_BANK); state.item = nf; state.val = Math.round((nf.min + nf.max) / 2);
            }
          } else {
            playSE("wrong");
            state.msg = (state.val < fm.ans ? "⬆️ もう少し大きい数値だよ！" : "⬇️ もう少し小さい数値だよ！") + "（±" + fm.tol + fm.unit + "以内で正解）";
          }
          rerender();
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 14) 水平思考YES/NO推理
      if (mode === "lateral") {
        var lt = state.item;
        var bHtml14 =
          '<div style="padding:10px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid #a78bfa;margin-bottom:8px;font-size:13.5px;line-height:1.6;">🔍 <strong>謎：</strong>' + esc(lt.story) + '</div>' +
          '<div style="font-size:12px;color:#93c5fd;margin-bottom:4px;">▼ 質問カードを押して YES/NO の手がかりを集めよう：</div>' +
          '<div style="display:flex;flex-direction:column;gap:5px;margin-bottom:10px;">' +
          lt.qa.map(function (item, idx) {
            return '<button type="button" class="v14-pk-btn sec" style="text-align:left;font-size:12px;" data-ltq="' + idx + '">❓ ' + esc(item.q) + (state.asked[idx] ? ' → <strong style="color:#fde047;">' + esc(item.a) + '</strong>' : '') + '</button>';
          }).join("") + '</div>' +
          '<div style="font-size:12px;color:#86efac;margin-bottom:4px;">▼ 真相を選択：</div>' +
          '<div class="v14-pk-grid2">' +
          lt.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn" data-lta="' + i + '">' + esc(op) + '</button>'; }).join("") + '</div>';
        p17SetMarkup(el, makeCardShell(def, "手がかり " + Object.keys(state.asked).length + "/" + lt.qa.length, state.paid, bHtml14, esc(state.msg)));
        el.querySelectorAll("[data-ltq]").forEach(function (b) {
          b.addEventListener("click", function () { state.asked[b.getAttribute("data-ltq")] = true; playSE("cursor"); rerender(); });
        });
        el.querySelectorAll("[data-lta]").forEach(function (b) {
          b.addEventListener("click", function () {
            if (Number(b.getAttribute("data-lta")) === lt.ans) {
              var g = awardClear(def.id, def.pt || 32, 22, state.paid);
              state.paid = false;
              state = Object.assign(initState(), { msg: "💡 真相解明！＋" + g + " pt 獲得！（" + lt.exp + "）" });
            } else {
              playSE("wrong");
              state.msg = "惜しい！質問カードのYES/NOをよく見直してみよう！";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 15) 学習シューティング＆知識ブロック崩し
      if (mode === "arcade_shoot") {
        var bHtml15 =
          '<div style="padding:8px 10px;border-radius:9px;background:rgba(15,23,42,0.88);border:1px solid #38bdf8;margin-bottom:8px;font-size:13.5px;font-weight:800;">🎯 標的クイズ：' + esc(state.q.q) + '</div>' +
          '<div style="position:relative;height:140px;border-radius:10px;background:radial-gradient(circle at 50% 20%,#1e293b,#020617);border:1.5px solid #475569;overflow:hidden;padding:8px;">' +
          '  <div style="display:grid;grid-template-columns:repeat(' + Math.max(2, state.lanes.length) + ',1fr);gap:6px;">' +
          state.lanes.map(function (ln, idx) {
            return '<button type="button" data-sh="' + idx + '" style="min-height:76px;padding:6px;border-radius:10px;border:2px solid #38bdf8;background:linear-gradient(180deg,#0f172a,#1e3a8a);color:#f8fafc;font-size:12px;font-weight:800;cursor:pointer;">☄️<br>' + esc(ln.text) + '</button>';
          }).join("") +
          '  </div>' +
          '  <div style="position:absolute;bottom:6px;left:0;right:0;text-align:center;font-size:12px;color:#fde047;">🚀 正解のターゲットをタップして撃破しよう！（撃破 ' + state.hits + '/' + state.goal + '）</div>' +
          '</div>';
        p17SetMarkup(el, makeCardShell(def, "撃破 " + state.hits + "/" + state.goal, state.paid, bHtml15, esc(state.msg)));
        el.querySelectorAll("[data-sh]").forEach(function (b) {
          b.addEventListener("click", function () {
            var ln = state.lanes[Number(b.getAttribute("data-sh"))];
            if (ln && ln.ok) {
              state.hits++; playSE("spark");
              if (state.hits >= state.goal) {
                var g = awardClear(def.id, def.pt || 30, 20, state.paid);
                state.paid = false;
                state = Object.assign(initState(), { msg: "🚀 ミッションクリア！＋" + g + " pt 獲得！" });
              } else {
                state.msg = "💥 命中！（" + state.q.exp + "）次のターゲット出現！";
                var nq = fetchQuizItem(def.subj);
                state.q = nq;
                state.lanes = nq.opts.slice(0, 4).map(function (tx, i) { return { idx: i, text: tx, ok: i === nq.ans }; });
              }
            } else {
              playSE("wrong");
              state.msg = "⚡ シールドに弾かれた！正解ターゲットを見極めよう！";
            }
            rerender();
          });
        });
        bindShellActions(el, state, function () { state = initState(); }, rerender);
        return;
      }

      // 16) ボード＆ロジック（鉱石探査／知識防衛）
      var bHtml16 =
        '<div style="font-size:13px;font-weight:800;margin-bottom:6px;color:#7dd3fc;">🛡️ 安全マスを' + state.targetSafe + '個開けよう！（クイズに正解するとシールド＋1）</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-width:250px;margin:0 auto 10px;">' +
        state.grid.map(function (c, idx) {
          var bg = c.open ? (c.mine ? "#991b1b" : "#15803d") : "#1e293b";
          var lbl = c.open ? (c.mine ? "🪨" : String(c.v)) : "？";
          return '<button type="button" data-bgc="' + idx + '" style="height:40px;border-radius:7px;border:1.5px solid #475569;background:' + bg + ';color:#fff;font-weight:900;cursor:pointer;"' + (c.open ? ' disabled' : '') + '>' + lbl + '</button>';
        }).join("") + '</div>' +
        '<div style="padding:8px;border-radius:9px;background:rgba(15,23,42,0.85);border:1px solid #facc15;font-size:12.5px;">' +
        '  <div style="font-weight:800;margin-bottom:5px;">💡 シールド補充クイズ：' + esc(state.q.q) + '</div>' +
        '  <div class="v14-pk-grid2">' + state.q.opts.map(function (op, i) { return '<button type="button" class="v14-pk-btn sec" style="font-size:11.5px;" data-bgq="' + i + '">' + esc(op) + '</button>'; }).join("") + '</div>' +
        '</div>';
      p17SetMarkup(el, makeCardShell(def, "開拓 " + state.safeOpened + "/" + state.targetSafe + " 🛡️×" + state.shield, state.paid, bHtml16, esc(state.msg)));
      el.querySelectorAll("[data-bgc]").forEach(function (b) {
        b.addEventListener("click", function () {
          var c = state.grid[Number(b.getAttribute("data-bgc"))];
          if (!c || c.open) return;
          c.open = true;
          if (c.mine) {
            if (state.shield > 0) {
              state.shield--; playSE("cursor");
              state.msg = "🛡️ シールドで落石を防いだ！（残シールド " + state.shield + "）";
            } else {
              playSE("wrong");
              state = Object.assign(initState(), { msg: "🪨 落石ポイントに当たった！クイズでシールドを貯めて再挑戦しよう！" });
            }
          } else {
            state.safeOpened++; playSE("spark");
            if (state.safeOpened >= state.targetSafe) {
              var g = awardClear(def.id, def.pt || 32, 20, state.paid);
              state.paid = false;
              state = Object.assign(initState(), { msg: "🏆 盤面制覇クリア！＋" + g + " pt 獲得！" });
            } else {
              state.msg = "✨ 安全エリア開拓！残り " + (state.targetSafe - state.safeOpened) + " マス！";
            }
          }
          rerender();
        });
      });
      el.querySelectorAll("[data-bgq]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (Number(b.getAttribute("data-bgq")) === state.q.ans) {
            state.shield++; playSE("spark");
            state.msg = "🛡️ クイズ正解！シールドが " + state.shield + " に増えた！";
          } else {
            playSE("wrong");
            state.msg = "惜しい！正解は『" + state.q.opts[state.q.ans] + "』";
          }
          state.q = fetchQuizItem(def.subj);
          rerender();
        });
      });
      bindShellActions(el, state, function () { state = initState(); }, rerender);
    };
  }

  // ==========================================================================
  // 新規80種マスター定義（既存20種と合わせて厳密に全100種／完全オリジナル名称）
  //   tv: 25種 / tube: 20種 / net: 20種 / arcade: 15種
  // ==========================================================================
  var NEW_80_CATALOG = [
    // --- 📺 TVクイズ風（25種） ---
    { id: "tv_trolley_basic",  cat: "tv", icon: "🚋", name: "二択トロッコ大冒険",     engine: "trolley",      goal: 5, pt: 26, desc: "左右2本のレールから正解を選び5連続突破！" },
    { id: "tv_trolley_sci",    cat: "tv", icon: "🧪", name: "理科トロッコ実験線",     engine: "trolley",      subj: "理科", goal: 5, pt: 26, desc: "理科の2択レールを見極めてゴールを目指せ！" },
    { id: "tv_trolley_soc",    cat: "tv", icon: "🗾", name: "地理歴史トロッコ特急",   engine: "trolley",      subj: "社会", goal: 5, pt: 26, desc: "社会科の2択分岐をノンストップで駆け抜けろ！" },
    { id: "tv_relay_words",    cat: "tv", icon: "🚄", name: "五文字リレー特急",       engine: "relay5",       pt: 28, desc: "1文字ずつパネルを繋いで言葉を完成させよう！" },
    { id: "tv_relay_idiom",    cat: "tv", icon: "📜", name: "四字熟語リレー隊",       engine: "relay5",       pt: 28, desc: "熟語の文字を順番どおりに素早くリレー入力！" },
    { id: "tv_relay_eng",      cat: "tv", icon: "🔤", name: "英単語スペルリレー",     engine: "relay5",       pt: 28, desc: "アルファベットを順番に並べて英単語を完成！" },
    { id: "tv_million_all",    cat: "tv", icon: "💎", name: "スターミリオン挑戦",     engine: "million",      pt: 40, desc: "3つのヒントを駆使して5段階スター報酬を制覇！" },
    { id: "tv_million_math",   cat: "tv", icon: "📐", name: "数理ミリオンステージ",   engine: "million",      subj: "算数", pt: 40, desc: "算数・数学の段階報酬クイズ！確定判断もカギ" },
    { id: "tv_million_eng",    cat: "tv", icon: "🌍", name: "英語ミリオンカップ",     engine: "million",      subj: "英語", pt: 40, desc: "英語力で5段階のスターラダーを駆け上がれ！" },
    { id: "tv_buzzer_grand",   cat: "tv", icon: "🚨", name: "早押しグランプリ",       engine: "buzzer",       goal: 4, pt: 30, desc: "1文字ずつ流れる問題文を先読みして早押し！" },
    { id: "tv_buzzer_jp",      cat: "tv", icon: "📖", name: "国語ことば早押し戦",     engine: "buzzer",       subj: "国語", goal: 4, pt: 30, desc: "国語・文学・語彙の早押し1文字表示バトル！" },
    { id: "tv_panel25_std",    cat: "tv", icon: "🟦", name: "25マス知識アタック",     engine: "panel25",      pt: 34, desc: "クイズ正解でマス獲得＆挟み込み反転の頭脳戦！" },
    { id: "tv_panel25_soc",    cat: "tv", icon: "🏛️", name: "歴史地理25マス陣取",     engine: "panel25",      subj: "社会", pt: 34, desc: "社会の知識で角を取り盤面を青く染めろ！" },
    { id: "tv_bomb_multi",     cat: "tv", icon: "🔐", name: "電子ロック多答解除",     engine: "bomb",         pt: 28, desc: "条件に合う正解キーをすべて見抜いて解除！" },
    { id: "tv_bomb_science",   cat: "tv", icon: "⚗️", name: "ラボ防災コード解除",     engine: "bomb",         pt: 28, desc: "理科・地理の複数条件を正確に見極めて解除！" },
    { id: "tv_sprint_12",      cat: "tv", icon: "⏱️", name: "連続12問ショック",       engine: "sprint",       sec: 45, goal: 6, pt: 32, desc: "次々迫る全教科クイズを制限時間内に連続突破！" },
    { id: "tv_sprint_calc",    cat: "tv", icon: "🧮", name: "閃光タイム計算戦",       engine: "sprint",       subj: "算数", sec: 35, goal: 5, pt: 30, desc: "算数・数理問題をハイテンポで連続攻略！" },
    { id: "tv_kanji_def",      cat: "tv", icon: "🏯", name: "漢字城・画数防衛戦",     engine: "kanji_stroke", pt: 28, desc: "少しずつ描かれる漢字を素早く見抜いて防衛！" },
    { id: "tv_sort_era",       cat: "tv", icon: "⏳", name: "年代＆大きさタワー",     engine: "sort_tower",   pt: 28, desc: "歴史・単位・惑星を正しい順番に積み上げろ！" },
    { id: "tv_sort_geo",       cat: "tv", icon: "🏔️", name: "ランキング順番タワー",   engine: "sort_tower",   pt: 28, desc: "河川や数値のランキングを1位から順に整列！" },
    { id: "tv_hints_flash",    cat: "tv", icon: "💡", name: "ひらめき3ヒント王",      engine: "hints3",       pt: 28, desc: "少ないヒントで言い当てるほど高ポイント！" },
    { id: "tv_fake_stage",     cat: "tv", icon: "🎭", name: "ダウト見破り劇場",       engine: "fake_spot",    pt: 28, desc: "4つの解説の中に紛れた1つのウソを見抜け！" },
    { id: "tv_fermi_studio",   cat: "tv", icon: "📈", name: "ピタリ数値スタジオ",     engine: "fermi_graph",  pt: 30, desc: "グラフと知識からズバリの数値をピタリ予想！" },
    { id: "tv_press_relay",    cat: "tv", icon: "🔥", name: "プレッシャー連勝リレー", engine: "sprint",       strict: true, sec: 40, goal: 5, pt: 34, desc: "1ミスで連勝リセット！緊張感MAXの5連勝！" },
    { id: "tv_lateral_show",   cat: "tv", icon: "🕵️", name: "名探偵YES/NO劇場",       engine: "lateral",      pt: 32, desc: "質問カードで推理を絞り込み真相を解き明かせ！" },

    // --- 🎬 動画企画風（20種） ---
    { id: "yt_first_char",     cat: "tube", icon: "⚡", name: "1文字目だけ早押し",      engine: "buzzer",       fast: true, goal: 4, pt: 32, desc: "超高速1文字表示！最初の数文字で答えを絞れ！" },
    { id: "yt_one_stroke",     cat: "tube", icon: "🖌️", name: "漢字1画ずつ当て企画",    engine: "kanji_stroke", pt: 30, desc: "1画ずつ増える筆跡から漢字を当て切る人気企画！" },
    { id: "yt_10sec_dash",     cat: "tube", icon: "🏃", name: "超速10秒即答チャレンジ", engine: "sprint",       sec: 18, goal: 3, pt: 30, desc: "超短時間スプリント！迷わず即決で3問突破！" },
    { id: "yt_3hint_collab",   cat: "tube", icon: "🎙️", name: "3ヒント連想バトル",      engine: "hints3",       pt: 28, desc: "3つの手がかりから最速で正体を言い当てろ！" },
    { id: "yt_ai_vs_buzz",     cat: "tube", icon: "🤖", name: "AIライバル早押し勝負",   engine: "buzzer",       fast: true, goal: 5, pt: 34, desc: "頭脳派AIより先にボタンを押して5本先取！" },
    { id: "yt_fake_detect",    cat: "tube", icon: "🧐", name: "ウソの雑学を見破れ",     engine: "fake_spot",    pt: 28, desc: "もっともらしいフェイク解説を論理で見抜け！" },
    { id: "yt_anagram_dec",    cat: "tube", icon: "🔀", name: "文字シャッフル解読",     engine: "relay5",       pt: 28, desc: "バラバラの文字を正しい言葉へ再構成しよう！" },
    { id: "yt_100pt_surv",     cat: "tube", icon: "💯", name: "ノーミス連勝サバイバル", engine: "trolley",      goal: 6, lives: 1, pt: 36, desc: "ライフ1の真剣勝負！2択を6連続ノーミス突破！" },
    { id: "yt_bet_million",    cat: "tube", icon: "📈", name: "1問ステップ倍増企画",    engine: "million",      pt: 40, desc: "続けるか確定するか！知識と判断力のステップ挑戦" },
    { id: "yt_map_silhouette", cat: "tube", icon: "🗺️", name: "都道府県・世界連想クイズ", engine: "hints3",     pt: 28, desc: "名産・地理ヒントから地域をズバリ的中させろ！" },
    { id: "yt_fermi_challenge",cat: "tube", icon: "🔭", name: "フェルミ推定ガチ検証",   engine: "fermi_graph",  pt: 32, desc: "概算と論理で世の中の大きな数を当てろ！" },
    { id: "yt_rank_guess",     cat: "tube", icon: "📊", name: "順位ピタリ並べ替え企画", engine: "sort_tower",   pt: 28, desc: "大きさ・長さ・時代を正しく並べる検証企画！" },
    { id: "yt_bomb_6choice",   cat: "tube", icon: "🔑", name: "全正解ピック抜き企画",   engine: "bomb",         pt: 30, desc: "6択の中から条件に合う答えだけを完璧に抽出！" },
    { id: "yt_word_5step",     cat: "tube", icon: "🟩", name: "5手以内で単語を当てろ",  engine: "word_guess",   pt: 30, desc: "緑と黄色の判定から英単語を推理する人気企画！" },
    { id: "yt_panel_conquest", cat: "tube", icon: "🏁", name: "盤面制圧クイズ対決",     engine: "panel25",      pt: 34, desc: "5×5盤面で知識と陣取り戦略を同時勝負！" },
    { id: "yt_sci_marathon",   cat: "tube", icon: "🔬", name: "理科・宇宙ガチ早押し",   engine: "buzzer",       subj: "理科", goal: 4, pt: 30, desc: "理科・天体の知識を限界スピードで早押し！" },
    { id: "yt_hist_marathon",  cat: "tube", icon: "⚔️", name: "歴史年号スピード検証",   engine: "sprint",       subj: "社会", sec: 35, goal: 5, pt: 30, desc: "歴史の重要事項をテンポよく連続解答！" },
    { id: "yt_eng_rapid",      cat: "tube", icon: "🗽", name: "ネイティブ英単語即答",   engine: "trolley",      subj: "英語", goal: 5, pt: 28, desc: "英単語の意味を2択でテンポよく5連続攻略！" },
    { id: "yt_mystery_room",   cat: "tube", icon: "🚪", name: "謎解き脱出YES/NO企画",   engine: "lateral",      pt: 32, desc: "限られた質問から物語の真相を導き出せ！" },
    { id: "yt_shoot_challenge",cat: "tube", icon: "🎯", name: "正解ターゲット連射企画", engine: "arcade_shoot", pt: 30, desc: "迫る選択肢ターゲットから正解だけを連続撃破！" },

    // --- 🌐 ネット話題・思考・雑学（20種） ---
    { id: "net_word_en",       cat: "net", icon: "🔤", name: "5文字英単語ロジック",    engine: "word_guess",   pt: 30, desc: "緑・黄の色ヒントから5文字英単語を論理推理！" },
    { id: "net_word_sci",      cat: "net", icon: "🧬", name: "サイエンス単語推測",     engine: "word_guess",   pt: 30, desc: "自然・宇宙・科学の英単語を5手以内で特定！" },
    { id: "net_lateral_1",     cat: "net", icon: "🐢", name: "水平思考ミステリー",     engine: "lateral",      pt: 32, desc: "思い込みを外しYES/NO質問で真相を当てよう！" },
    { id: "net_lateral_2",     cat: "net", icon: "🧩", name: "論理パラドックス推理",   engine: "lateral",      pt: 32, desc: "条件の矛盾に気づいて不思議な現象を解明！" },
    { id: "net_fermi_earth",   cat: "net", icon: "🌎", name: "地球スケール推定ラボ",   engine: "fermi_graph",  pt: 30, desc: "地球や日本のリアルな数値をグラフから推定！" },
    { id: "net_stat_graph",    cat: "net", icon: "📉", name: "統計グラフ読解道場",     engine: "fermi_graph",  pt: 30, desc: "データの傾向と割合を正確に読み解く訓練！" },
    { id: "net_info_moral",    cat: "net", icon: "🛡️", name: "情報モラル真偽判定",     engine: "fake_spot",    pt: 28, desc: "ネットリテラシーとフェイク見抜き力を鍛える！" },
    { id: "net_fact_check",    cat: "net", icon: "✅", name: "ファクトチェック道場",   engine: "fake_spot",    pt: 28, desc: "科学的・歴史的根拠で誤情報を見破ろう！" },
    { id: "net_proverb_link",  cat: "net", icon: "📚", name: "ことわざ・熟語コネクト", engine: "relay5",       pt: 28, desc: "日本語の奥深い表現を文字パネルで組み立て！" },
    { id: "net_kanji_morph",   cat: "net", icon: "🈶", name: "漢字なりたち分解ラボ",   engine: "kanji_stroke", pt: 28, desc: "象形・会意の成り立ちから漢字を推理しよう！" },
    { id: "net_sort_unit",     cat: "net", icon: "📏", name: "単位＆スケール整列",     engine: "sort_tower",   pt: 28, desc: "mmからkm、分数まで大小関係を完全マスター！" },
    { id: "net_prime_bomb",    cat: "net", icon: "🔢", name: "素数＆倍数フィルター",   engine: "bomb",         pt: 28, desc: "数の性質を見極めて該当コードだけを抽出！" },
    { id: "net_pref_hint",     cat: "net", icon: "📍", name: "ご当地3ヒント推理",      engine: "hints3",       pt: 28, desc: "地理・特産・文化の3ヒントから名所を特定！" },
    { id: "net_chem_connect",  cat: "net", icon: "⚛️", name: "元素＆物質スピード",     engine: "trolley",      subj: "理科", goal: 5, pt: 28, desc: "化学式や物質の性質をテンポよく2択判定！" },
    { id: "net_hist_connect",  cat: "net", icon: "🏯", name: "歴史人物コネクト戦",     engine: "hints3",       pt: 28, desc: "功績やエピソードから歴史人物を推理しよう！" },
    { id: "net_logic_mine",    cat: "net", icon: "🚩", name: "論理クリスタル探索盤",   engine: "board_logic",  pt: 32, desc: "クイズでシールドを補充しつつ安全マスを開拓！" },
    { id: "net_cross_panel",   cat: "net", icon: "💠", name: "知識クロス陣取り",       engine: "panel25",      pt: 34, desc: "全教科の知識を武器に25マスを戦略制圧！" },
    { id: "net_flash_reading", cat: "net", icon: "👀", name: "速読1文字推理テスト",    engine: "buzzer",       goal: 4, pt: 30, desc: "流れる文章を速読して素早く意味を捉えよう！" },
    { id: "net_study_million", cat: "net", icon: "🎓", name: "博学チャンピオン検定",   engine: "million",      pt: 40, desc: "大人も唸る教養ラダーを5問連続で突破せよ！" },
    { id: "net_daily_sprint",  cat: "net", icon: "🌐", name: "ネット雑学タイムアタック", engine: "sprint",     sec: 35, goal: 5, pt: 30, desc: "幅広い教科雑学を制限時間内に5問攻略！" },

    // --- 🕹️ 学習アーケード＆ボード（15種） ---
    { id: "arc_star_shooter",  cat: "arcade", icon: "🚀", name: "正解スターシューター",   engine: "arcade_shoot", pt: 30, desc: "飛来する選択肢隕石から正解だけを撃ち抜け！" },
    { id: "arc_sci_breaker",   cat: "arcade", icon: "🧱", name: "理科ブロックブレイク",   engine: "arcade_shoot", subj: "理科", pt: 30, desc: "理科の正解ブロックを狙い撃ってステージ突破！" },
    { id: "arc_math_blaster",  cat: "arcade", icon: "☄️", name: "計算メテオ迎撃戦",       engine: "arcade_shoot", subj: "算数", pt: 30, desc: "算数クイズの正解ターゲットを連続ロックオン！" },
    { id: "arc_eng_defender",  cat: "arcade", icon: "🛸", name: "英単語ベース防衛隊",     engine: "arcade_shoot", subj: "英語", pt: 30, desc: "英語ターゲットを正確に撃破して基地を守れ！" },
    { id: "arc_jp_sniper",     cat: "arcade", icon: "🏹", name: "ことば弓矢スナイパー",   engine: "arcade_shoot", subj: "国語", pt: 30, desc: "国語の正解的を的確に射抜くアーケード挑戦！" },
    { id: "arc_reversi_know",  cat: "arcade", icon: "⚫", name: "知識リバーシ対戦",       engine: "panel25",      pt: 34, desc: "正解でマスを取り挟んで反転する白熱ボード戦！" },
    { id: "arc_mine_calc",     cat: "arcade", icon: "⛏️", name: "星鉱クリスタル探査盤",   engine: "board_logic",  subj: "算数", pt: 32, desc: "算数クイズで盾を張り落石を避けて鉱石発掘！" },
    { id: "arc_tower_def",     cat: "arcade", icon: "🏰", name: "知恵の城タワー防衛",     engine: "board_logic",  subj: "社会", pt: 32, desc: "社会の知識で防御壁を固め領地を守り抜け！" },
    { id: "arc_dungeon_mine",  cat: "arcade", icon: "🗝️", name: "迷宮トラップ解除盤",     engine: "board_logic",  subj: "理科", pt: 32, desc: "理科クイズのシールドで迷宮の罠を突破！" },
    { id: "arc_rail_dash",     cat: "arcade", icon: "🎢", name: "星空コースター二択",     engine: "trolley",      goal: 5, pt: 28, desc: "スリル満点の二択分岐を連続クリア！" },
    { id: "arc_beat_sprint",   cat: "arcade", icon: "🎵", name: "ビート即答セッション",   engine: "sprint",       sec: 30, goal: 5, pt: 30, desc: "テンポよく連続正解を刻むリズム感クイズ！" },
    { id: "arc_kanji_dojo",    cat: "arcade", icon: "🥋", name: "筆順カンフー道場",       engine: "kanji_stroke", pt: 28, desc: "筆の動きを先読みして漢字を見極める道場！" },
    { id: "arc_code_vault",    cat: "arcade", icon: "🔐", name: "金庫ロック多答ブレイク", engine: "bomb",         pt: 30, desc: "正解キーをすべて見抜いて宝物庫を開けろ！" },
    { id: "arc_fish_estimate", cat: "arcade", icon: "🎣", name: "図鑑スケール大物釣り",   engine: "fermi_graph",  pt: 30, desc: "数値メーターをピタリ合わせて大物を釣り上げろ！" },
    { id: "arc_grand_boss",    cat: "arcade", icon: "👑", name: "知恵のコロシアム王戦",   engine: "million",      pt: 45, desc: "全教科総力戦！5連勝でコロシアム制覇！" }
  ];

  NEW_80_CATALOG.forEach(function (def) {
    P.registerGame(def.id, {
      icon: def.icon,
      name: def.name,
      cat: def.cat,
      desc: def.desc,
      engine: def.engine,
      render: createEngineRenderer(def)
    });
  });

  SL.V17Park100 = {
    _ver: 1,
    CATALOG: NEW_80_CATALOG,
    clearActiveTimers: clearActiveTimers,
    count: function () { return NEW_80_CATALOG.length; }
  };
})();
/* V17_PARK_100_ENGINE_END */
