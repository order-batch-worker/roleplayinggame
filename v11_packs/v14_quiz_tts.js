/* v14_quiz_tts.js - Nep League style brisk quiz read-aloud */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizTTS&&SL.V14QuizTTS._ready)return;
  var Q_BOX=["sl-battle-quiz-modal", "quiz-box", "battle-quiz", "quiz-panel", "quiz-area", "quiz-overlay", "quiz-modal"],Q_TXT=["quiz-question", "quiz-q", "quiz-text", "battle-quiz-q", "battle-quiz-text"],Q_CHO=["quiz-choices", "battle-quiz-choices", "quiz-options", "quiz-answers"],D_BOX=["dialogue-box", "dialog-box", "dlg-box", "dialog-panel", "dialog-window", "dialog", "message-box"],C_BOX=["choice-box", "choices-box", "choice-panel", "choice-popup", "choice-overlay", "choices"];
  var STORE_KEY="sl_v14_tts_cfg_v1";
  var PRESETS=[
    {rate:1.00,short:"1.0x",label:"ふつう"},
    {rate:1.15,short:"1.15x",label:"やや速"},
    {rate:1.32,short:"1.3x",label:"ネプリーグ"},
    {rate:1.50,short:"1.5x",label:"超速"}
  ];
  var cfg={enabled:true,rate:1.32,readChoices:true,introMode:"both"}; /*V14_TTS_CFG*/
  try{
    var sv=typeof localStorage!=="undefined"&&localStorage.getItem(STORE_KEY);
    if(sv){
      var ps=JSON.parse(sv);
      if(typeof ps.enabled==="boolean")cfg.enabled=ps.enabled;
      if(typeof ps.rate==="number"&&ps.rate>=0.8&&ps.rate<=2.0)cfg.rate=ps.rate;
      if(typeof ps.readChoices==="boolean")cfg.readChoices=ps.readChoices;
      /*V14_TTS_LOAD*/ if(/^(?:both|chime|voice|off)$/.test(ps.introMode))cfg.introMode=ps.introMode;
    }
  }catch(_){}
  function saveCfg(){try{if(typeof localStorage!=="undefined")localStorage.setItem(STORE_KEY,JSON.stringify(cfg));}catch(_){}}
  function hasSynth(){return typeof window!=="undefined"&&!!window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function";}

  var jaVoice=null,enVoice=null;
  function pickVoice(vs,pre,pri){
    var pool=vs.filter(function(v){return v&&v.lang&&String(v.lang).toLowerCase().replace("_","-").indexOf(pre)===0;});
    if(!pool.length)return null;
    for(var i=0;i<pri.length;i++)for(var j=0;j<pool.length;j++)if(pri[i].test(String(pool[j].name||"")))return pool[j];
    return pool[0];
  }
  function refreshVoices(){
    if(!hasSynth())return;
    var vs=[];try{vs=window.speechSynthesis.getVoices()||[];}catch(_){return;}
    if(!vs.length)return;
    jaVoice=pickVoice(vs,"ja",[/keita.*natural/i,/nanami.*natural/i,/keita/i,/google.*日本/i,/otoya/i,/hattori/i,/ichiro/i,/nanami/i,/kyoko/i,/haruka/i,/ayumi/i,/sayaka/i]);
    enVoice=pickVoice(vs,"en-us",[/guy.*natural/i,/aria.*natural/i,/jenny.*natural/i,/google us english/i,/samantha/i,/alex/i])||pickVoice(vs,"en",[/natural/i,/google/i,/daniel/i]);
  }
  var ABBR_RE=/^(?:CO2|H2O|O2|H2|N2|NaCl|NH3|pH|km|cm|mm|kg|mL|dL|mg|HP|MP|EXP|Lv|BOSS|OK|NG|PC|AI|IT|SNS|SDGs|URL|PDF|TV|CD|DVD|QR|DNA|ATP|LED)$/i;
  var HAS_W=/[A-Za-z0-9\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/;
  function cleanChoiceLead(s){
    return String(s==null?"":s).replace(/\s+/g," ").trim()
      .replace(/^[▶►▷▸•・●○◆◇■□★☆]\s*/,"")
      .replace(/^(?:[①②③④⑤⑥]|[1-4１-４A-Da-dＡ-Ｄａ-ｄ]\s*[.．、:：)）])\s*/,"").trim();
  }
  function cleanQuestion(s){
    var t=String(s==null?"":s).replace(/\r\n?/g,"\n").trim();
    t=t.replace(/^【[^】]{1,30}[／\/][^】]{1,30}】\s*/,"");
    t=t.replace(/^\s*(?:Q\.?\s*|問\s*|第\s*\d+\s*問\s*[:：]?\s*)?(?:\d+\s*[.．、:：)）]\s*)?/i,"");
    t=t.replace(/^【([^】]{1,20})】\s*/,"$1、").replace(/[（(]ひP[^）)]*[）)]/g,"");
    return t.replace(/\n+/g,"。").replace(/\s+/g," ").trim();
  }
  function normCommon(s,isEn){
    var t=String(s==null?"":s).replace(/[★☆▶►▷▸◆◇■□●○※♪♫「」『』]/g," ");
    t=t.replace(/([A-Za-z0-9])\u3000+([A-Za-z0-9])/g,"$1 $2");
    if(isEn){
      t=t.replace(/[_＿]{2,}|[（(]\s*[）)]|[［\[]\s*[］\]]/g,", blank, ")
        .replace(/([.!?])\s*\/\s*/g,"$1 or ").replace(/\s*\/\s*/g,", or ")
        .replace(/\s+,/g,",").replace(/\s+/g," ").trim();
      return HAS_W.test(t)?t:"";
    }
    t=t.replace(/[_＿]{2,}|[（(][\s\u3000?？]*[）)]|[［\[][\s\u3000?？]*[］\]]|〇〇|○○|□□/g," くうらん ")
      .replace(/(?<![A-Za-z0-9])CO2(?![A-Za-z0-9])/g,"シーオーツー")
      .replace(/(?<![A-Za-z0-9])H2O(?![A-Za-z0-9])/g,"エイチツーオー")
      .replace(/(?<![A-Za-z0-9])O2(?![A-Za-z0-9])/g,"オーツー")
      .replace(/(?<![A-Za-z0-9])H2(?![A-Za-z0-9])/g,"エイチツー")
      .replace(/(?<![A-Za-z0-9])N2(?![A-Za-z0-9])/g,"エヌツー")
      .replace(/(?<![A-Za-z0-9])NaCl(?![A-Za-z0-9])/g,"エヌエーシーエル")
      .replace(/(\d)\s*km(?![A-Za-z])/gi,"$1キロメートル").replace(/(\d)\s*cm(?![A-Za-z])/gi,"$1センチメートル")
      .replace(/(\d)\s*mm(?![A-Za-z])/gi,"$1ミリメートル").replace(/(\d)\s*kg(?![A-Za-z])/gi,"$1キログラム")
      .replace(/(\d)\s*mL(?![A-Za-z])/g,"$1ミリリットル").replace(/(\d)\s*dL(?![A-Za-z])/g,"$1デシリットル")
      .replace(/(\d)\s*g(?![A-Za-z])/g,"$1グラム").replace(/(\d)\s*m(?![A-Za-z])/g,"$1メートル")
      .replace(/×/g,"かける").replace(/÷/g,"わる").replace(/[＝=]/g,"イコール")
      .replace(/≠/g,"ノットイコール").replace(/≦/g,"しょうなりイコール")
      .replace(/≧/g,"だいなりイコール").replace(/℃/g,"ど").replace(/[%％]/g,"パーセント")
      .replace(/→/g,"、つぎに、").replace(/[／]/g,"、または、").replace(/\s+\/\s+/g,"、または、")
      .replace(/。。+/g,"。").replace(/、、+/g,"、").replace(/\s+/g," ").trim();
    return HAS_W.test(t)?t:"";
  }
  function isRealEnglish(seg){
    var t=String(seg||"").trim();
    if(!/[A-Za-z]{2,}/.test(t))return false;
    var toks=t.match(/[A-Za-z][A-Za-z0-9'\u2019-]*/g)||[];
    if(!toks.length)return false;
    var ok=toks.some(function(w){return !ABBR_RE.test(w)&&/[A-Za-z]{2,}/.test(w);});
    if(!ok)return false;
    if(toks.length>=2&&/[A-Za-z].*[\s\/.,!?].*[A-Za-z]/.test(t))return true;
    return /^[A-Za-z][a-z'\u2019-]{2,}[.!?,;:]*$/.test(t);
  }
  function splitLangSegments(text){
    var raw=String(text||"").trim();if(!raw)return [];
    var hasJp=/[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/.test(raw);
    if(!hasJp&&isRealEnglish(raw)){var e=normCommon(raw,true);return e?[{lang:"en-US",text:e}]:[];}
    var out=[],re=/[A-Za-z][A-Za-z0-9'\u2019 \-\/.,!?;:_()]*(?:[A-Za-z0-9.!?])?/g,last=0,m;
    while((m=re.exec(raw))!==null){
      var cand=m[0].trim();if(!isRealEnglish(cand))continue;
      if(m.index>last){var jp=normCommon(raw.slice(last,m.index),false);if(jp)out.push({lang:"ja-JP",text:jp});}
      var ec=normCommon(cand,true);if(ec)out.push({lang:"en-US",text:ec});
      last=m.index+m[0].length;
    }
    if(last<raw.length){var tl=normCommon(raw.slice(last),false);if(tl)out.push({lang:"ja-JP",text:tl});}
    return out;
  }
  var runId=0,pTimer=0,dTimer=0,gTimer=0,speaking=false;
  var hiEl=null,tracked=[],lastSig="",lastQuiz=null,pSig="",pTxt="";
  /*V14_TTS_CHIME*/
  var INTRO_MODES=[
    {id:"both",btn:"🔔",label:"チャイム＋もんだい！"},
    {id:"chime",btn:"🎵",label:"チャイムのみ"},
    {id:"voice",btn:"🗣️",label:"もんだい！のみ"},
    {id:"off",btn:"🔕",label:"前奏なし"}
  ];
  function introInfo(){
    for(var i=0;i<INTRO_MODES.length;i++)if(INTRO_MODES[i].id===cfg.introMode)return INTRO_MODES[i];
    return INTRO_MODES[0];
  }
  var ac=null,chimeGain=null,chimeOscs=[];
  function getAC(){
    var Ctx=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
    if(!Ctx)return null;
    try{if(!ac)ac=new Ctx();if(ac.state==="suspended")ac.resume();}catch(_){return null;}
    return ac;
  }
  function stopChime(){
    try{
      if(ac&&chimeGain){
        var n=ac.currentTime;
        chimeGain.gain.cancelScheduledValues(n);
        chimeGain.gain.setTargetAtTime(0.0001,n,0.015);
      }
      for(var i=0;i<chimeOscs.length;i++){try{chimeOscs[i].stop();}catch(_){}}
    }catch(_){}
    chimeOscs=[];chimeGain=null;
  }
  function playQuizChime(){
    stopChime();
    try{if(SL.Audio&&typeof SL.Audio.isMuted==="function"&&SL.Audio.isMuted())return 0;}catch(_){}
    var ctx=getAC();if(!ctx)return 0;
    try{
      var t0=ctx.currentTime+0.01,mg=ctx.createGain();
      mg.gain.value=0.34;mg.connect(ctx.destination);
      chimeGain=mg;chimeOscs=[];
      var notes=[
        {f:783.99,s:0.00,d:0.08,w:"triangle",v:0.65},
        {f:987.77,s:0.06,d:0.08,w:"triangle",v:0.72},
        {f:1174.66,s:0.12,d:0.09,w:"triangle",v:0.78},
        {f:1567.98,s:0.18,d:0.24,w:"triangle",v:0.92},
        {f:1567.98,s:0.18,d:0.28,w:"sine",v:0.55},
        {f:783.99,s:0.18,d:0.20,w:"sine",v:0.35}
      ];
      for(var i=0;i<notes.length;i++){
        var nt=notes[i],o=ctx.createOscillator(),g=ctx.createGain();
        o.type=nt.w;o.frequency.setValueAtTime(nt.f,t0+nt.s);
        g.gain.setValueAtTime(0.0001,t0+nt.s);
        g.gain.linearRampToValueAtTime(nt.v,t0+nt.s+0.012);
        g.gain.exponentialRampToValueAtTime(0.0008,t0+nt.s+nt.d);
        o.connect(g);g.connect(mg);o.start(t0+nt.s);o.stop(t0+nt.s+nt.d+0.02);
        chimeOscs.push(o);
      }
      return 275;
    }catch(_){return 0;}
  }
  function cycleIntro(){
    var idx=0;
    for(var i=0;i<INTRO_MODES.length;i++)if(INTRO_MODES[i].id===cfg.introMode){idx=(i+1)%INTRO_MODES.length;break;}
    cfg.introMode=INTRO_MODES[idx].id;saveCfg();updatePill();
    toast("出題演出: "+INTRO_MODES[idx].label);
    if(cfg.enabled&&(cfg.introMode==="both"||cfg.introMode==="chime"))playQuizChime();
  }
  function clearHi(){if(hiEl&&hiEl.classList)hiEl.classList.remove("v14-tts-speaking");hiEl=null;}
  function setHi(el){clearHi();if(el&&el.classList){el.classList.add("v14-tts-speaking");hiEl=el;}}
  function stop(){
    runId++;
    if(pTimer){clearTimeout(pTimer);pTimer=0;}
    if(dTimer){clearTimeout(dTimer);dTimer=0;}
    speaking=false;clearHi();stopChime(); /*V14_TTS_STOP_CHIME*/
    if(hasSynth()){try{window.speechSynthesis.cancel();}catch(_){}}
    updatePill();
  }
  function buildQueue(qText,choices,btnEls,opts){
    var items=[],qs=splitLangSegments(cleanQuestion(qText));
    /*V14_TTS_MONDAI*/ if(!(opts&&opts.skipIntro)&&qs.length&&(cfg.introMode==="both"||cfg.introMode==="voice")){
      items.push({lang:"ja-JP",text:"もんだい！",btn:null,gap:175,isIntro:true});
    }
    for(var i=0;i<qs.length;i++)items.push({lang:qs[i].lang,text:qs[i].text,btn:null,gap:(i===qs.length-1)?165:20});
    if(cfg.readChoices&&choices&&choices.length){
      for(var c=0;c<choices.length;c++){
        var ct=cleanChoiceLead(choices[c]);if(!ct)continue;
        var btn=(btnEls&&btnEls[c])||null,segs=splitLangSegments(ct);
        if(!segs.length)continue;
        if(segs.length===1&&segs[0].lang==="ja-JP"){
          items.push({lang:"ja-JP",text:(c+1)+"番、"+segs[0].text,btn:btn,gap:105});
        }else{
          items.push({lang:"ja-JP",text:(c+1)+"番、",btn:btn,gap:30});
          for(var s=0;s<segs.length;s++)items.push({lang:segs[s].lang,text:segs[s].text,btn:btn,gap:(s===segs.length-1)?105:20});
        }
      }
    }
    return items;
  }
  function speakQuiz(qText,choices,btnEls,force,opts){
    if((!force&&!cfg.enabled)||!hasSynth())return false;
    refreshVoices();
    var queue=buildQueue(qText,choices,btnEls,opts); /*V14_TTS_SPEAK_OPTS*/
    if(!queue.length)return false;
    stop();
    var myId=runId,idx=0;
    speaking=true;tracked=(btnEls||[]).slice();updatePill();
    function next(){
      if(myId!==runId)return;
      if(idx>=queue.length){speaking=false;clearHi();updatePill();return;}
      var it=queue[idx++];setHi(it.btn);
      var u=new SpeechSynthesisUtterance(it.text);
      var useEn=(it.lang==="en-US"&&!!enVoice);
      u.lang=useEn?(enVoice.lang||"en-US"):"ja-JP";
      if(useEn)u.voice=enVoice;else if(jaVoice)u.voice=jaVoice;
      /*V14_TTS_INTRO_PITCH*/ u.rate=it.isIntro?Math.min(1.65,+(cfg.rate*1.04).toFixed(2)):(useEn?Math.max(0.95,Math.min(1.5,+(cfg.rate*0.86).toFixed(2))):cfg.rate);
      u.pitch=it.isIntro?1.16:(useEn?1.0:1.05);u.volume=1.0;
      var done=false,adv=function(){
        if(done||myId!==runId)return;done=true;
        pTimer=setTimeout(next,Math.max(20,Math.round((it.gap||80)/Math.max(0.9,cfg.rate))));
      };
      u.onend=adv;u.onerror=adv;
      try{window.speechSynthesis.speak(u);}catch(_){adv();}
    }
    /*V14_TTS_PLAY_CHIME*/ var wantCh=!(opts&&opts.skipIntro)&&(cfg.introMode==="both"||cfg.introMode==="chime");
    pTimer=setTimeout(next,wantCh?(playQuizChime()||35):35);
    return true;
  }

  var EXCL="#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill";
  var SKIP_B=/^(?:はい|いいえ|やめる|とじる|閉じる|もどる|戻る|キャンセル|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|さくせん|作戦|いれかえ|入れ替え|編成|既習|切替|問題切替|ヒント|最強そうび|セーブ|ほしとび|メニュー|MENU|A|B)$/i;
  var UTIL_B=/既習.*切替|問題をかえる|問題を切替|つづきをよむ|つぎへすすむ|読上|ヒントを見る|外す\(逃がす\)/;
  var QUIZ_Q=/[？?]|どれ|何ですか|なんですか|何でしょう|なんでしょう|なぜ|どうして|いつ|どこ|だれ|誰|えら|選[びべぼ]|こたえ|答え|正し[いく]|ただし[いく]|誤っ|あやまっ|まちが|組み合わせ|くみあわせ|空欄|くうらん|あてはまる|当てはまる|意味|いみ|言い方|いいかた|ひょうげん|表現|りゆう|理由|もんだい|問題|腕試し|[_＿]{2,}|[（(][\s\u3000]*[）)]/;

  function isVis(el){
    if(!el||!el.getBoundingClientRect||(el.closest&&el.closest(EXCL)))return false;
    try{var cs=getComputedStyle(el);if(!cs||cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)===0)return false;}catch(_){return false;}
    var r=el.getBoundingClientRect();return r.width>40&&r.height>14;
  }
  function getBtns(box){
    if(!box||!isVis(box))return [];
    var raw=box.querySelectorAll("button,[role=button],.choice-btn,.quiz-btn,.quiz-choice"),out=[],sk=0;
    for(var i=0;i<raw.length;i++){
      var b=raw[i];if(!isVis(b)||b.disabled)continue;
      if(b.classList&&(b.classList.contains("correct")||b.classList.contains("wrong")||b.classList.contains("answered")))return [];
      var txt=cleanChoiceLead(b.textContent||"");if(!txt||UTIL_B.test(txt))continue;
      out.push({el:b,txt:txt});if(SKIP_B.test(txt))sk++;
    }
    return (out.length>=3&&out.length<=5&&sk<2)?out:[];
  }
  function firstVis(ids){for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(isVis(e))return e;}return null;}
  function mkRes(q,bs,anc){return {q:q,choices:bs.map(function(x){return x.txt;}),btns:bs.map(function(x){return x.el;}),anchor:anc};}
  function detectQuiz(){
    if(typeof document==="undefined")return null;
    var qBox=firstVis(Q_BOX),qCho=firstVis(Q_CHO),qTxt=firstVis(Q_TXT);
    if(qCho&&qTxt){var b1=getBtns(qCho),t1=(qTxt.textContent||"").trim();if(b1.length>=3&&t1.length>=4)return mkRes(t1,b1,qCho);}
    if(qBox){
      var b2=getBtns(qBox);
      if(b2.length>=3){
        var t2=qTxt?(qTxt.textContent||"").trim():"";
        if(!t2){var te=qBox.querySelector('[id*="question"],[id*="quiz-q"],[id*="quiz-t"],[class*="question"],[class*="quiz-q"]');if(te&&isVis(te))t2=(te.textContent||"").trim();}
        if(t2.length>=4)return mkRes(t2,b2,qBox);
      }
    }
    var btl=document.getElementById("battle-overlay");
    if(isVis(btl)){
      var cs=btl.querySelectorAll('[id*="quiz"],[id*="choice"],[class*="quiz"],[class*="choice"]');
      for(var i=0;i<cs.length;i++){
        var b3=getBtns(cs[i]);if(b3.length<3)continue;
        var qe=qTxt||btl.querySelector('[id*="quiz-q"],[id*="question"],[class*="quiz-q"],[class*="question"]')||document.getElementById("battle-log");
        var bq=qe?(qe.textContent||"").trim():"";
        if(bq.length>=6&&QUIZ_Q.test(bq))return mkRes(bq.slice(-300),b3,cs[i]);
      }
    }
    var cBox=firstVis(C_BOX),dBox=firstVis(D_BOX);
    if(cBox&&dBox){
      var b4=getBtns(cBox);
      if(b4.length>=3){
        var dq=((document.getElementById("dialog-text")||dBox).textContent||"").trim();
        var spEl=document.getElementById("dialog-speaker")||document.getElementById("dialog-name");
        if(dq.length>=6&&(QUIZ_Q.test(dq)||/腕試し|クイズ|問題|出題|テスト|試験|試練/.test(spEl?(spEl.textContent||""):"")))return mkRes(dq,b4,cBox);
      }
    }
    return null;
  }
  function presetFor(r){
    var b=PRESETS[2],bd=99;
    for(var i=0;i<PRESETS.length;i++){var d=Math.abs(PRESETS[i].rate-r);if(d<bd){bd=d;b=PRESETS[i];}}
    return b;
  }
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch(_){}}
  function cycleRate(){
    var idx=0,cp=presetFor(cfg.rate);
    for(var i=0;i<PRESETS.length;i++)if(PRESETS[i].rate===cp.rate){idx=(i+1)%PRESETS.length;break;}
    cfg.rate=PRESETS[idx].rate;saveCfg();updatePill();
    toast("読上スピード: "+PRESETS[idx].label+"（"+PRESETS[idx].short+"）");
    /*V14_TTS_SKIP_RATE*/ if(cfg.enabled&&lastQuiz&&speaking)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true,{skipIntro:true});
  }
  function toggleEnabled(){
    cfg.enabled=!cfg.enabled;saveCfg();
    if(!cfg.enabled)stop();else if(lastQuiz)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true);
    updatePill();
    toast("クイズ読上: "+(cfg.enabled?"ON（"+presetFor(cfg.rate).label+"）":"OFF"));
  }
  function replay(){if(!lastQuiz)lastQuiz=detectQuiz();if(lastQuiz)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true);}
  function injectCss(){
    if(typeof document==="undefined"||document.getElementById("v14-tts-css"))return;
    var s=document.createElement("style");s.id="v14-tts-css";
    s.textContent=
      ".v14-tts-speaking{outline:2.5px solid #facc15!important;box-shadow:0 0 0 3px rgba(250,204,21,.32),0 0 12px rgba(250,204,21,.45)!important}"+
      "#v14-tts-pill{position:fixed;z-index:2147482000;display:none;align-items:center;gap:4px;padding:3px 6px;"+
      "border-radius:99px;background:rgba(15,23,42,.92);border:1.5px solid #38bdf8;box-shadow:0 4px 14px rgba(0,0,0,.55);font-size:10.5px;color:#e2e8f0}"+
      "#v14-tts-pill.show{display:flex}#v14-tts-pill.off{border-color:#64748b;opacity:.82}#v14-tts-pill.speaking{border-color:#facc15}"+
      "#v14-tts-pill button{background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:99px;padding:2px 7px;font-size:10.5px;font-weight:700;cursor:pointer;line-height:1.25;white-space:nowrap}"+
      "#v14-tts-pill button:hover{border-color:#facc15;color:#fde047}"+
      "#v14-tts-hud{padding:3px 7px;border-radius:7px;border:1px solid #475569;background:rgba(15,23,42,.88);color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;margin-left:4px;white-space:nowrap}";
    document.head.appendChild(s);
  }
  function ensurePill(){
    if(typeof document==="undefined"||!document.body)return null;
    injectCss();
    var p=document.getElementById("v14-tts-pill");if(p)return p;
    p=document.createElement("div");p.id="v14-tts-pill";
    var bT=document.createElement("button"),bR=document.createElement("button"),bP=document.createElement("button");
    bT.type=bR.type=bP.type="button";bT.id="v14-tts-tog";bR.id="v14-tts-spd";bP.id="v14-tts-rep";
    bP.textContent="🔁";bP.title="もういちど読む（Rキー）";
    bT.onclick=function(e){e.stopPropagation();toggleEnabled();};
    bR.onclick=function(e){e.stopPropagation();cycleRate();};
    bP.onclick=function(e){e.stopPropagation();replay();};
    p.onclick=function(e){e.stopPropagation();};
    /*V14_TTS_PILL_BTN*/ var bI=document.createElement("button");bI.type="button";bI.id="v14-tts-int";
    bI.onclick=function(e){e.stopPropagation();cycleIntro();};
    p.appendChild(bT);p.appendChild(bR);p.appendChild(bI);p.appendChild(bP);document.body.appendChild(p);
    return p;
  }
  function ensureHud(){
    if(typeof document==="undefined")return;
    var anc=document.getElementById("v13-pswap-btn")||document.getElementById("v13-hint-btn");
    if(!anc||!anc.parentElement)return;
    injectCss();
    var b=document.getElementById("v14-tts-hud");
    if(!b){
      b=document.createElement("button");b.type="button";b.id="v14-tts-hud";
      b.onclick=function(e){e.preventDefault();e.stopPropagation();toggleEnabled();};
      if(anc.nextSibling)anc.parentElement.insertBefore(b,anc.nextSibling);else anc.parentElement.appendChild(b);
    }
    var pr=presetFor(cfg.rate);
    b.textContent=cfg.enabled?"🔊読上":"🔇読上";
    b.title="クイズ読上: "+(cfg.enabled?"ON（"+pr.label+" "+pr.short+"）":"OFF");
    b.style.borderColor=cfg.enabled?"#38bdf8":"#64748b";
  }
  function posPill(anc){
    var p=ensurePill();if(!p)return;
    if(!anc||!anc.getBoundingClientRect){p.classList.remove("show");return;}
    var r=anc.getBoundingClientRect();
    p.style.top=Math.max(6,Math.round(r.top-30))+"px";
    p.style.right=Math.max(8,Math.round((window.innerWidth||800)-r.right))+"px";
    p.style.left="auto";p.classList.add("show");
  }
  function updatePill(){
    if(typeof document==="undefined")return;
    ensureHud();
    var p=document.getElementById("v14-tts-pill");if(!p)return;
    var pr=presetFor(cfg.rate);
    p.classList.toggle("off",!cfg.enabled);p.classList.toggle("speaking",speaking);
    var bT=document.getElementById("v14-tts-tog"),bR=document.getElementById("v14-tts-spd");
    if(bT){bT.textContent=cfg.enabled?"🔊 読上ON":"🔇 読上OFF";bT.title="クリックでON/OFF";}
    if(bR){bR.textContent=pr.short;bR.title="速度: "+pr.label+"（クリックで変更）";}
    /*V14_TTS_PILL_UPD*/ var bI=document.getElementById("v14-tts-int"),ii=introInfo();
    if(bI){bI.textContent=ii.btn;bI.title="出題演出: "+ii.label+"（クリックで切替）";}
  }
  function scan(){
    if(typeof document==="undefined")return;
    ensureHud();
    var qz=detectQuiz();
    if(!qz){
      if(speaking)stop();
      var p=document.getElementById("v14-tts-pill");if(p)p.classList.remove("show");
      lastQuiz=null;pSig="";pTxt="";
      if(!gTimer&&lastSig)gTimer=setTimeout(function(){lastSig="";gTimer=0;},420);
      return;
    }
    if(gTimer){clearTimeout(gTimer);gTimer=0;}
    lastQuiz=qz;posPill(qz.anchor);updatePill();
    var sig=qz.choices.join("|"),full=qz.q+"||"+sig;
    if(full===lastSig)return;
    if(sig!==pSig||qz.q!==pTxt){
      pSig=sig;pTxt=qz.q;
      if(dTimer)clearTimeout(dTimer);
      dTimer=setTimeout(function(){
        dTimer=0;var c=detectQuiz();if(!c)return;
        var cf=c.q+"||"+c.choices.join("|");if(cf===lastSig)return;
        lastSig=cf;lastQuiz=c;if(cfg.enabled)speakQuiz(c.q,c.choices,c.btns,false);
      },140);
    }
  }
  function init(){
    if(typeof window==="undefined")return;
    refreshVoices();
    if(hasSynth()&&"onvoiceschanged" in window.speechSynthesis)window.speechSynthesis.onvoiceschanged=refreshVoices;
    if(SL.UI&&!SL.UI._v14TtsHook){
      SL.UI._v14TtsHook=true;
      if(typeof SL.UI.showChoices==="function"){var o=SL.UI.showChoices;SL.UI.showChoices=function(){var r=o.apply(this,arguments);setTimeout(scan,60);return r;};}
      ["closeDialog","hideChoices"].forEach(function(fn){if(typeof SL.UI[fn]==="function"){var f=SL.UI[fn];SL.UI[fn]=function(){stop();return f.apply(this,arguments);};}});
    }
    if(typeof document!=="undefined"){
      document.addEventListener("click",function(ev){
        var t=ev&&ev.target;if(!t||(t.closest&&t.closest("#v14-tts-pill,#v14-tts-hud")))return;
        for(var i=0;i<tracked.length;i++)if(tracked[i]&&(tracked[i]===t||tracked[i].contains(t))){stop();return;}
      },true);
      window.addEventListener("keydown",function(ev){
        if(!ev||ev.ctrlKey||ev.altKey||ev.metaKey)return;
        var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;
        if(ev.key==="Escape"&&speaking){stop();return;}
        if(String(ev.key||"").toLowerCase()==="r"&&lastQuiz){ev.preventDefault();replay();}
      });
      var unl=function(){getAC();refreshVoices(); /*V14_TTS_UNL*/window.removeEventListener("pointerdown",unl,true);window.removeEventListener("keydown",unl,true);};
      window.addEventListener("pointerdown",unl,true);window.addEventListener("keydown",unl,true);
      window.addEventListener("beforeunload",stop);
      var pid=setInterval(scan,240);if(pid&&pid.unref)pid.unref();
      setTimeout(scan,250);
    }
  }
  if(typeof window!=="undefined"){
    if(typeof document!=="undefined"&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  }
  SL.V14QuizTTS={_ready:true,cfg:cfg,PRESETS:PRESETS,cleanQuestion:cleanQuestion,cleanChoiceLead:cleanChoiceLead,
    splitLangSegments:splitLangSegments,buildQueue:buildQueue,speakQuiz:speakQuiz,stop:stop,replay:replay,
    toggleEnabled:toggleEnabled,cycleRate:cycleRate,cycleIntro:cycleIntro,playQuizChime:playQuizChime,scan:scan}; /*V14_TTS_EXP*/
})();
