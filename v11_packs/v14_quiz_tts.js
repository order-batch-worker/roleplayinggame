/* v14_quiz_tts.js v2 */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizTTS&&SL.V14QuizTTS._ver===2)return;
  var Q_BOX=["sl-battle-quiz-modal", "quiz-box", "quiz-overlay", "quiz-modal", "quiz-popup", "battle-quiz", "quiz-panel", "quiz-area", "q-box"],Q_TXT=["quiz-question", "quiz-q", "quiz-text", "battle-quiz-q", "battle-quiz-text", "q-text"],Q_CHO=["quiz-choices", "battle-quiz-choices", "quiz-options", "quiz-answers", "q-choices"],D_BOX=["dialogue-box", "dialog-box", "dlg-box", "dialog-panel", "dialog-window", "dialog", "message-box"],C_BOX=["choice-box", "choices-box", "choice-panel", "choice-popup", "choice-overlay", "choice-list", "choices"];
  var STORE_KEY="sl_v14_tts_cfg_v2";
  var PRESETS=[
    {rate:1.00,short:"1.0x",label:"ふつう"},
    {rate:1.15,short:"1.15x",label:"やや速"},
    {rate:1.32,short:"1.3x",label:"番組風"},
    {rate:1.50,short:"1.5x",label:"超速"}
  ];
  var INTRO_MODES=[
    {id:"both",btn:"🔔",label:"チャイム＋もんだい！"},
    {id:"chime",btn:"🎵",label:"チャイムのみ"},
    {id:"voice",btn:"🗣️",label:"もんだい！のみ"},
    {id:"off",btn:"🔕",label:"前奏なし"}
  ];
  var cfg={enabled:true,rate:1.32,readChoices:true,introMode:"both"};
  try{
    var sv=typeof localStorage!=="undefined"&&(localStorage.getItem(STORE_KEY)||localStorage.getItem("sl_v14_tts_cfg_v1"));
    if(sv){
      var ps=JSON.parse(sv);
      if(typeof ps.enabled==="boolean")cfg.enabled=ps.enabled;
      if(typeof ps.rate==="number"&&ps.rate>=0.8&&ps.rate<=2.0)cfg.rate=ps.rate;
      if(typeof ps.readChoices==="boolean")cfg.readChoices=ps.readChoices;
      if(/^(?:both|chime|voice|off)$/.test(String(ps.introMode||"")))cfg.introMode=ps.introMode;
    }
  }catch(_){}
  function saveCfg(){try{if(typeof localStorage!=="undefined")localStorage.setItem(STORE_KEY,JSON.stringify(cfg));}catch(_){}}
  function hasSynth(){return typeof window!=="undefined"&&!!window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function";}
  function introInfo(){for(var i=0;i<INTRO_MODES.length;i++)if(INTRO_MODES[i].id===cfg.introMode)return INTRO_MODES[i];return INTRO_MODES[0];}
  function presetFor(r){var b=PRESETS[2],bd=99;for(var i=0;i<PRESETS.length;i++){var d=Math.abs(PRESETS[i].rate-r);if(d<bd){bd=d;b=PRESETS[i];}}return b;}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch(_){}}

  var ac=null,chimeGain=null,chimeOscs=[],unlocked=false;
  function getAC(){
    var Ctx=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
    if(!Ctx)return null;
    try{if(!ac)ac=new Ctx();if(ac.state==="suspended")ac.resume();}catch(_){return null;}
    return ac;
  }
  function stopChime(){
    try{
      if(ac&&chimeGain){var n=ac.currentTime;chimeGain.gain.cancelScheduledValues(n);chimeGain.gain.setTargetAtTime(0.0001,n,0.015);}
      for(var i=0;i<chimeOscs.length;i++){try{chimeOscs[i].stop();}catch(_){}}
    }catch(_){}
    chimeOscs=[];chimeGain=null;
  }
  function playQuizChime(){
    stopChime();
    try{if(SL.Audio&&typeof SL.Audio.isMuted==="function"&&SL.Audio.isMuted())return 0;}catch(_){}
    var ctx=getAC();if(!ctx)return 0;
    try{
      var t0=ctx.currentTime+0.01,mg=ctx.createGain();mg.gain.value=0.34;mg.connect(ctx.destination);
      chimeGain=mg;chimeOscs=[];
      var notes=[[783.99,0,.08,"triangle",.65],[987.77,.06,.08,"triangle",.72],[1174.66,.12,.09,"triangle",.78],[1567.98,.18,.24,"triangle",.92],[1567.98,.18,.28,"sine",.55],[783.99,.18,.20,"sine",.35]];
      for(var i=0;i<notes.length;i++){
        var nt=notes[i],o=ctx.createOscillator(),g=ctx.createGain();
        o.type=nt[3];o.frequency.setValueAtTime(nt[0],t0+nt[1]);
        g.gain.setValueAtTime(0.0001,t0+nt[1]);
        g.gain.linearRampToValueAtTime(nt[4],t0+nt[1]+0.012);
        g.gain.exponentialRampToValueAtTime(0.0008,t0+nt[1]+nt[2]);
        o.connect(g);g.connect(mg);o.start(t0+nt[1]);o.stop(t0+nt[1]+nt[2]+0.02);
        chimeOscs.push(o);
      }
      return 275;
    }catch(_){return 0;}
  }

  var jaVoice=null,enVoice=null;
  function pickVoice(vs,pre,pri){
    var pool=[];
    for(var k=0;k<vs.length;k++){var v=vs[k];if(v&&v.lang&&String(v.lang).toLowerCase().replace("_","-").indexOf(pre)===0)pool.push(v);}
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
    var t=String(s==null?"":s).replace(/\r\n?/g,"\n").trim()
      .replace(/^【[^】]{1,34}[／\/][^】]{1,34}】\s*/,"")
      .replace(/^\s*(?:Q\.?\s*|問\s*|第\s*\d+\s*問\s*[:：]?\s*)?(?:\d+\s*[.．、:：)）]\s*)?/i,"")
      .replace(/^【([^】]{1,22})】\s*/,"$1、").replace(/[（(]ひP[^）)]*[）)]/g,"");
    return t.replace(/\n+/g,"。").replace(/\s+/g," ").trim();
  }
  function normCommon(s,isEn){
    var t=String(s==null?"":s).replace(/[★☆▶►▷▸◆◇■□●○※♪♫「」『』]/g," ")
      .replace(/([A-Za-z0-9])\u3000+([A-Za-z0-9])/g,"$1 $2");
    if(isEn){
      t=t.replace(/[_＿]{2,}|[（(]\s*[）)]|[［\[]\s*[］\]]/g,", blank, ")
        .replace(/([.!?])\s*\/\s*/g,"$1 or ").replace(/\s*\/\s*/g,", or ")
        .replace(/\s+,/g,",").replace(/\s+/g," ").trim();
      return HAS_W.test(t)?t:"";
    }
    t=t.replace(/[_＿]{2,}|[（(][\s\u3000?？]*[）)]|[［\[][\s\u3000?？]*[］\]]|〇〇|○○|□□/g," くうらん ")
      .replace(/(^|[^A-Za-z0-9])CO2(?![A-Za-z0-9])/g,"$1シーオーツー").replace(/(^|[^A-Za-z0-9])H2O(?![A-Za-z0-9])/g,"$1エイチツーオー")
      .replace(/(^|[^A-Za-z0-9])O2(?![A-Za-z0-9])/g,"$1オーツー").replace(/(^|[^A-Za-z0-9])H2(?![A-Za-z0-9])/g,"$1エイチツー")
      .replace(/(^|[^A-Za-z0-9])N2(?![A-Za-z0-9])/g,"$1エヌツー").replace(/(^|[^A-Za-z0-9])NaCl(?![A-Za-z0-9])/g,"$1エヌエーシーエル")
      .replace(/(\d)\s*km(?![A-Za-z])/gi,"$1キロメートル").replace(/(\d)\s*cm(?![A-Za-z])/gi,"$1センチメートル")
      .replace(/(\d)\s*mm(?![A-Za-z])/gi,"$1ミリメートル").replace(/(\d)\s*kg(?![A-Za-z])/gi,"$1キログラム")
      .replace(/(\d)\s*mL(?![A-Za-z])/g,"$1ミリリットル").replace(/(\d)\s*dL(?![A-Za-z])/g,"$1デシリットル")
      .replace(/(\d)\s*g(?![A-Za-z])/g,"$1グラム").replace(/(\d)\s*m(?![A-Za-z])/g,"$1メートル")
      .replace(/×/g,"かける").replace(/÷/g,"わる").replace(/[＝=]/g,"イコール")
      .replace(/≠/g,"ノットイコール").replace(/≦/g,"しょうなりイコール").replace(/≧/g,"だいなりイコール")
      .replace(/℃/g,"ど").replace(/[%％]/g,"パーセント").replace(/→/g,"、つぎに、")
      .replace(/[／]/g,"、または、").replace(/\s+\/\s+/g,"、または、")
      .replace(/。。+/g,"。").replace(/、、+/g,"、").replace(/\s+/g," ").trim();
    return HAS_W.test(t)?t:"";
  }
  function isRealEnglish(seg){
    var t=String(seg||"").trim();if(!/[A-Za-z]{2,}/.test(t))return false;
    var toks=t.match(/[A-Za-z][A-Za-z0-9'\u2019-]*/g)||[],ok=false;
    for(var i=0;i<toks.length;i++)if(!ABBR_RE.test(toks[i])&&/[A-Za-z]{2,}/.test(toks[i])){ok=true;break;}
    if(!ok)return false;
    return (toks.length>=2&&/[A-Za-z].*[\s\/.,!?].*[A-Za-z]/.test(t))||/^[A-Za-z][a-z'\u2019-]{2,}[.!?,;:]*$/.test(t);
  }
  function splitLangSegments(text){
    var raw=String(text||"").trim();if(!raw)return [];
    if(!/[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/.test(raw)&&isRealEnglish(raw)){var e=normCommon(raw,true);return e?[{lang:"en-US",text:e}]:[];}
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
  var runId=0,pTimer=0,sTimer=0,dTimer=0,gTimer=0,moTimer=0,speaking=false;
  var curUtt=null,hiEl=null,tracked=[],lastSig="",lastQuiz=null,pSig="",pTxt="",hookedChoices=null;
  function clearHi(){if(hiEl&&hiEl.classList)hiEl.classList.remove("v14-tts-speaking");hiEl=null;}
  function setHi(el){clearHi();if(el&&el.classList){el.classList.add("v14-tts-speaking");hiEl=el;}}
  function stop(){
    runId++;
    if(pTimer){clearTimeout(pTimer);pTimer=0;}
    if(sTimer){clearTimeout(sTimer);sTimer=0;}
    if(dTimer){clearTimeout(dTimer);dTimer=0;}
    speaking=false;curUtt=null;clearHi();stopChime();
    if(hasSynth()){try{if(window.speechSynthesis.speaking||window.speechSynthesis.pending)window.speechSynthesis.cancel();}catch(_){}}
    updatePill();
  }
  function chunkJa(txt){
    if(txt.length<=75)return [txt];
    var parts=txt.split(/([。！？!?、])/),res=[],buf="";
    for(var i=0;i<parts.length;i++){
      if(buf.length+parts[i].length>75&&buf.length>12){res.push(buf);buf=parts[i];}else buf+=parts[i];
    }
    if(buf)res.push(buf);
    return res;
  }
  function buildQueue(qText,choices,btnEls,opts){
    var items=[],qs=splitLangSegments(cleanQuestion(qText));
    if(!(opts&&opts.skipIntro)&&qs.length&&(cfg.introMode==="both"||cfg.introMode==="voice")){
      items.push({lang:"ja-JP",text:"もんだい！",btn:null,gap:165,isIntro:true});
    }
    for(var i=0;i<qs.length;i++){
      var il=(i===qs.length-1);
      if(qs[i].lang==="ja-JP"){
        var cs=chunkJa(qs[i].text);
        for(var k=0;k<cs.length;k++)items.push({lang:"ja-JP",text:cs[k],btn:null,gap:(il&&k===cs.length-1)?165:15});
      }else items.push({lang:qs[i].lang,text:qs[i].text,btn:null,gap:il?165:20});
    }
    if(cfg.readChoices&&choices&&choices.length){
      for(var c=0;c<choices.length;c++){
        var ct=cleanChoiceLead(choices[c]);if(!ct)continue;
        var btn=(btnEls&&btnEls[c])||null,segs=splitLangSegments(ct);
        if(!segs.length)continue;
        if(segs.length===1&&segs[0].lang==="ja-JP"){
          var ccs=chunkJa((c+1)+"番、"+segs[0].text);
          for(var m=0;m<ccs.length;m++)items.push({lang:"ja-JP",text:ccs[m],btn:btn,gap:(m===ccs.length-1)?100:15});
        }else{
          items.push({lang:"ja-JP",text:(c+1)+"番、",btn:btn,gap:28});
          for(var s=0;s<segs.length;s++)items.push({lang:segs[s].lang,text:segs[s].text,btn:btn,gap:(s===segs.length-1)?100:20});
        }
      }
    }
    return items;
  }
  function speakQuiz(qText,choices,btnEls,force,opts){
    if((!force&&!cfg.enabled)||!hasSynth())return false;
    refreshVoices();
    var queue=buildQueue(qText,choices,btnEls,opts);
    if(!queue.length)return false;
    var wasBusy=false;
    try{wasBusy=!!(window.speechSynthesis.speaking||window.speechSynthesis.pending);}catch(_){}
    stop();
    var myId=runId,idx=0;
    speaking=true;tracked=(btnEls||[]).slice();updatePill();
    function next(){
      if(myId!==runId)return;
      if(sTimer){clearTimeout(sTimer);sTimer=0;}
      if(idx>=queue.length){speaking=false;curUtt=null;clearHi();updatePill();return;}
      var it=queue[idx++];setHi(it.btn);
      var u=new SpeechSynthesisUtterance(it.text);curUtt=u;
      var useEn=(it.lang==="en-US"&&!!enVoice);
      u.lang=useEn?(enVoice.lang||"en-US"):"ja-JP";
      if(useEn)u.voice=enVoice;else if(jaVoice)u.voice=jaVoice;
      u.rate=it.isIntro?Math.min(1.65,+(cfg.rate*1.04).toFixed(2)):(useEn?Math.max(0.95,Math.min(1.5,+(cfg.rate*0.86).toFixed(2))):cfg.rate);
      u.pitch=it.isIntro?1.16:(useEn?1.0:1.05);u.volume=1.0;
      var done=false,adv=function(){
        if(done||myId!==runId)return;done=true;curUtt=null;
        if(sTimer){clearTimeout(sTimer);sTimer=0;}
        pTimer=setTimeout(next,Math.max(20,Math.round((it.gap||80)/Math.max(0.9,cfg.rate))));
      };
      u.onend=adv;u.onerror=adv;
      sTimer=setTimeout(adv,Math.max(2600,Math.round((it.text.length*(useEn?130:270))/Math.max(0.8,u.rate))+2800));
      try{if(window.speechSynthesis.paused)window.speechSynthesis.resume();window.speechSynthesis.speak(u);}catch(_){adv();}
    }
    var wantCh=!(opts&&opts.skipIntro)&&(cfg.introMode==="both"||cfg.introMode==="chime");
    pTimer=setTimeout(next,wantCh?(playQuizChime()||90):(wasBusy?90:35));
    return true;
  }

  var EXCL="#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud";
  var SKIP_B=/^(?:はい|いいえ|やめる|とじる|閉じる|もどる|戻る|キャンセル|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|さくせん|作戦|いれかえ|入れ替え|編成|既習|切替|問題切替|ヒント|最強そうび|セーブ|ほしとび|メニュー|MENU|A|B|装備|ステータス|図鑑|なかま|スキル|アイテム|回復|やすむ|買う|売る|かう|うる|はなす|しらべる)$/i;
  var UTIL_B=/既習|問題をかえる|問題を切替|もんだいをかえる|つづきをよむ|つぎへすすむ|読上|ヒントを見|外す\(逃がす\)|くわしく入替|直接入替|馬車へ|先発へ|パーティへ|最後尾|もういちど/;
  var BAD_IC=/swap|hint|tts|skip|close|back|cancel|menu|save|zoom|learned|vol|mute|audio|bgm|ren/i;
  var QUIZ_Q=/[？?]|どれ|何ですか|なんですか|何でしょう|なんでしょう|なぜ|どうして|いつ|どこ|だれ|誰|えら|選[びべぼ]|こたえ|答え|正し[いく]|ただし[いく]|誤っ|あやまっ|まちが|組み合わせ|くみあわせ|空欄|くうらん|あてはまる|当てはまる|意味|いみ|言い方|いいかた|ひょうげん|表現|りゆう|理由|もんだい|問題|腕試し|[_＿]{2,}|[（(][\s\u3000]*[）)]/;

  function isVis(el){
    if(!el||!el.getBoundingClientRect||(el.closest&&el.closest(EXCL)))return false;
    try{var cs=getComputedStyle(el);if(!cs||cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)===0)return false;}catch(_){return false;}
    var r=el.getBoundingClientRect();return r.width>44&&r.height>16;
  }
  function isChoiceBtn(b){
    if(!isVis(b)||b.disabled)return false;
    if(BAD_IC.test(String(b.id||"")+" "+String(b.className||"")))return false;
    var r=b.getBoundingClientRect();return r.width>=60&&r.height>=18;
  }
  function filterBtns(raw){
    var out=[],sk=0;
    for(var i=0;i<raw.length;i++){
      var b=raw[i];if(!isChoiceBtn(b))continue;
      if(b.classList&&(b.classList.contains("correct")||b.classList.contains("wrong")||b.classList.contains("answered")))return [];
      var txt=cleanChoiceLead(b.textContent||"");if(!txt||UTIL_B.test(txt))continue;
      out.push({el:b,txt:txt});if(SKIP_B.test(txt))sk++;
    }
    return (out.length>=3&&out.length<=5&&sk<2)?out:[];
  }
  function getBtns(box){
    if(!box||!isVis(box))return [];
    var pri=box.querySelectorAll(".choice-btn,.quiz-btn,.quiz-choice,.choice-item,.choice-opt,.choice-row,.hq-btn,.hq-opt,.q-choice,.q-btn,[data-choice],[data-qidx],[data-cidx]");
    var res=filterBtns(pri);if(res.length>=3)return res;
    var all=box.querySelectorAll("button,[role=button]");
    res=filterBtns(all);if(res.length>=3)return res;
    var seen=[],grp=[];
    for(var i=0;i<all.length;i++){var pe=all[i].parentElement;if(!pe)continue;var gi=seen.indexOf(pe);if(gi<0){seen.push(pe);grp.push([all[i]]);}else grp[gi].push(all[i]);}
    for(var g=0;g<grp.length;g++){res=filterBtns(grp[g]);if(res.length>=3)return res;}
    return [];
  }
  function firstVis(ids){for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(isVis(e))return e;}return null;}
  function mkRes(q,bs,anc){var c=[],e=[];for(var i=0;i<bs.length;i++){c.push(bs[i].txt);e.push(bs[i].el);}return {q:q,choices:c,btns:e,anchor:anc};}
  function findQText(box,root){
    var el=(root||box||document).querySelector('[id*="quiz-q"],[id*="question"],[id*="q-text"],[id*="q_text"],[id*="quiz-t"],[class*="quiz-q"],[class*="question"],[class*="q-text"]');
    if(el&&isVis(el)&&el.tagName!=="BUTTON"){var tx=(el.textContent||"").trim();if(tx.length>=4)return tx;}
    return "";
  }
  function detectQuiz(){
    if(typeof document==="undefined")return null;
    /*V14_BQM_TTS*/
    var bqm=document.getElementById("sl-battle-quiz-modal");
    if(bqm&&isVis(bqm)){
      var bqf=document.getElementById("sl-bq-feedback");
      if(bqf&&isVis(bqf))return null;
      var bqc=document.getElementById("sl-bq-choices")||bqm;
      var bqb=bqc.querySelectorAll("[data-hq],button.choice-btn"),bres=[];
      for(var bi=0;bi<bqb.length;bi++){
        if(!bqb[bi].disabled&&isVis(bqb[bi])){
          var btx=cleanChoiceLead(bqb[bi].textContent||"");
          if(btx)bres.push({el:bqb[bi],txt:btx});
        }
      }
      if(bres.length>=2){
        var bqp=bqm.querySelector(".bquiz-prompt");
        var bqt=bqp?(bqp.textContent||"").trim():"";
        if(bqt.length>=1)return mkRes(bqt,bres,bqc);
      }
      return null;
    }
    var qBox=firstVis(Q_BOX),qCho=firstVis(Q_CHO),qTxt=firstVis(Q_TXT);
    if(qCho){var b1=getBtns(qCho);if(b1.length>=3){var t1=(qTxt&&isVis(qTxt)?(qTxt.textContent||"").trim():"")||findQText(qCho,qBox||document);if(t1.length>=4)return mkRes(t1,b1,qCho);}}
    if(qBox){var b2=getBtns(qBox);if(b2.length>=3){var t2=(qTxt&&isVis(qTxt)?(qTxt.textContent||"").trim():"")||findQText(null,qBox);if(t2.length>=4)return mkRes(t2,b2,qBox);}}
    var btl=document.getElementById("battle-overlay");
    if(isVis(btl)){var b3=getBtns(btl);if(b3.length>=3){var t3=findQText(null,btl)||((document.getElementById("battle-log")||{}).textContent||"").trim().slice(-280);if(t3.length>=5&&QUIZ_Q.test(t3))return mkRes(t3,b3,b3[0].el.parentElement||btl);}}
    var cBox=firstVis(C_BOX),dBox=firstVis(D_BOX);
    if(cBox&&dBox){
      var b4=getBtns(cBox);
      if(b4.length>=3){
        var dq=((document.getElementById("dlg-text")||document.getElementById("dialogue-text")||document.getElementById("dialog-text")||dBox).textContent||"").trim();
        var spEl=document.getElementById("dlg-speaker")||document.getElementById("dialog-speaker")||document.getElementById("dialog-name");
        if(dq.length>=5&&(QUIZ_Q.test(dq)||/腕試し|クイズ|問題|出題|テスト|試験|試練/.test(spEl?(spEl.textContent||""):"")))return mkRes(dq,b4,cBox);
      }
    }
    if(hookedChoices&&(Date.now()-hookedChoices.at)<30000&&cBox){var b5=getBtns(cBox);if(b5.length>=3&&QUIZ_Q.test(hookedChoices.q))return mkRes(hookedChoices.q,b5,cBox);}
    var allB=document.querySelectorAll("button,[role=button]"),par=[],grp=[];
    for(var i=0;i<allB.length;i++){if(!isChoiceBtn(allB[i]))continue;var pe=allB[i].parentElement;if(!pe)continue;var pi=par.indexOf(pe);if(pi<0){par.push(pe);grp.push([allB[i]]);}else grp[pi].push(allB[i]);}
    for(var g=0;g<grp.length;g++){
      var fb=filterBtns(grp[g]);if(fb.length<3||fb.length>4)continue;
      var anc=par[g],qt=findQText(anc,anc.parentElement||anc)||((document.getElementById("dlg-text")||document.getElementById("dialogue-text")||document.getElementById("dialog-text")||dBox||{}).textContent||"").trim();
      if(qt.length>=6&&QUIZ_Q.test(qt))return mkRes(qt.slice(-300),fb,anc);
    }
    return null;
  }
  function cycleRate(){
    var idx=0,cp=presetFor(cfg.rate);
    for(var i=0;i<PRESETS.length;i++)if(PRESETS[i].rate===cp.rate){idx=(i+1)%PRESETS.length;break;}
    cfg.rate=PRESETS[idx].rate;saveCfg();updatePill();
    toast("読上スピード: "+PRESETS[idx].label+"（"+PRESETS[idx].short+"）");
    if(cfg.enabled&&lastQuiz&&speaking)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true,{skipIntro:true});
  }
  function cycleIntro(){
    var idx=0;
    for(var i=0;i<INTRO_MODES.length;i++)if(INTRO_MODES[i].id===cfg.introMode){idx=(i+1)%INTRO_MODES.length;break;}
    cfg.introMode=INTRO_MODES[idx].id;saveCfg();updatePill();
    toast("出題演出: "+INTRO_MODES[idx].label);
    if(cfg.enabled&&(cfg.introMode==="both"||cfg.introMode==="chime"))playQuizChime();
  }
  function unlockAudio(){
    getAC();refreshVoices();
    if(unlocked||!hasSynth())return;
    unlocked=true;
    try{var u=new SpeechSynthesisUtterance(" ");u.volume=0;u.rate=2;u.lang="ja-JP";window.speechSynthesis.speak(u);}catch(_){}
  }
  function toggleEnabled(){
    unlockAudio();cfg.enabled=!cfg.enabled;saveCfg();
    if(!cfg.enabled)stop();else if(lastQuiz)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true);
    updatePill();
    toast("クイズ読上: "+(cfg.enabled?"ON（"+presetFor(cfg.rate).label+" "+presetFor(cfg.rate).short+"）":"OFF"));
  }
  function replay(){unlockAudio();if(!lastQuiz)lastQuiz=detectQuiz();if(lastQuiz)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true);}
  function test(){unlockAudio();return speakQuiz("日本の首都はどこですか？",["東京","大阪","京都","札幌"],[],true);}
  function injectCss(){
    if(typeof document==="undefined"||document.getElementById("v14-tts-css"))return;
    var s=document.createElement("style");s.id="v14-tts-css";
    s.textContent=
      ".v14-tts-speaking{outline:2.5px solid #facc15!important;box-shadow:0 0 0 3px rgba(250,204,21,.32),0 0 12px rgba(250,204,21,.45)!important}"+
      "#v14-tts-pill{position:fixed;z-index:2147482000;display:none;align-items:center;gap:4px;padding:3px 6px;border-radius:99px;background:rgba(15,23,42,.94);border:1.5px solid #38bdf8;box-shadow:0 4px 14px rgba(0,0,0,.6);font-size:10.5px;color:#e2e8f0}"+
      "#v14-tts-pill.show{display:flex}#v14-tts-pill.off{border-color:#64748b;opacity:.85}#v14-tts-pill.speaking{border-color:#facc15}"+
      "#v14-tts-pill button{background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:99px;padding:2px 7px;font-size:10.5px;font-weight:700;cursor:pointer;line-height:1.25;white-space:nowrap}"+
      "#v14-tts-pill button:hover{border-color:#facc15;color:#fde047}"+
      "#v14-tts-hud{padding:3px 7px;border-radius:7px;border:1.5px solid #38bdf8;background:rgba(15,23,42,.9);color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;margin-left:4px;white-space:nowrap;z-index:9990}"+
      "#v14-tts-hud.floating{position:fixed;top:6px;right:8px;margin-left:0}";
    document.head.appendChild(s);
  }
  function ensurePill(){
    if(typeof document==="undefined"||!document.body)return null;
    injectCss();
    var p=document.getElementById("v14-tts-pill");if(p)return p;
    p=document.createElement("div");p.id="v14-tts-pill";
    var bT=document.createElement("button"),bR=document.createElement("button"),bI=document.createElement("button"),bP=document.createElement("button");
    bT.type=bR.type=bI.type=bP.type="button";
    bT.id="v14-tts-tog";bR.id="v14-tts-spd";bI.id="v14-tts-int";bP.id="v14-tts-rep";
    bP.textContent="🔁";bP.title="もういちど読む（Rキー）";
    bT.onclick=function(e){e.stopPropagation();toggleEnabled();};
    bR.onclick=function(e){e.stopPropagation();cycleRate();};
    bI.onclick=function(e){e.stopPropagation();cycleIntro();};
    bP.onclick=function(e){e.stopPropagation();replay();};
    p.onclick=function(e){e.stopPropagation();};
    p.appendChild(bT);p.appendChild(bR);p.appendChild(bI);p.appendChild(bP);document.body.appendChild(p);
    return p;
  }
  function ensureHud(){
    if(typeof document==="undefined"||!document.body)return;
    injectCss();
    var anc=document.getElementById("v13-pswap-btn")||document.getElementById("v13-hint-btn");
    var b=document.getElementById("v14-tts-hud");
    if(!b){b=document.createElement("button");b.type="button";b.id="v14-tts-hud";b.onclick=function(e){e.preventDefault();e.stopPropagation();toggleEnabled();};}
    if(anc&&anc.parentElement&&isVis(anc)){
      if(b.classList.contains("floating"))b.classList.remove("floating");
      if(b.parentElement!==anc.parentElement||b.previousSibling!==anc){
        if(anc.nextSibling)anc.parentElement.insertBefore(b,anc.nextSibling);else anc.parentElement.appendChild(b);
      }
    }else if(!b.parentElement){b.classList.add("floating");document.body.appendChild(b);}
    var lbl=cfg.enabled?"🔊読上":"🔇読上",bc=cfg.enabled?"#38bdf8":"#64748b";
    if(b.textContent!==lbl)b.textContent=lbl;
    if(b.style.borderColor!==bc)b.style.borderColor=bc;
    b.title="クイズ読上: "+(cfg.enabled?"ON（"+presetFor(cfg.rate).label+" "+presetFor(cfg.rate).short+" / "+introInfo().label+"）":"OFF");
  }
  function posPill(anc){
    var p=ensurePill();if(!p)return;
    if(!anc||!anc.getBoundingClientRect){p.classList.remove("show");return;}
    var r=anc.getBoundingClientRect(),top=Math.max(6,Math.round(r.top-32))+"px",right=Math.max(8,Math.round((window.innerWidth||800)-r.right))+"px";
    if(p.style.top!==top)p.style.top=top;
    if(p.style.right!==right)p.style.right=right;
    if(p.style.left!=="auto")p.style.left="auto";
    if(!p.classList.contains("show"))p.classList.add("show");
  }
  function updatePill(){
    if(typeof document==="undefined")return;
    ensureHud();
    var p=document.getElementById("v14-tts-pill");if(!p)return;
    var pr=presetFor(cfg.rate),ii=introInfo();
    p.classList.toggle("off",!cfg.enabled);p.classList.toggle("speaking",speaking);
    var bT=document.getElementById("v14-tts-tog"),bR=document.getElementById("v14-tts-spd"),bI=document.getElementById("v14-tts-int");
    var tTxt=cfg.enabled?"🔊 読上ON":"🔇 読上OFF";
    if(bT&&bT.textContent!==tTxt){bT.textContent=tTxt;bT.title="クリックでON/OFF";}
    if(bR&&bR.textContent!==pr.short){bR.textContent=pr.short;bR.title="速度: "+pr.label+"（クリックで変更）";}
    if(bI&&bI.textContent!==ii.btn){bI.textContent=ii.btn;bI.title="出題演出: "+ii.label+"（クリックで切替）";}
  }
  function scan(){
    if(typeof document==="undefined")return;
    ensureHud();
    var qz=detectQuiz();
    if(!qz){
      if(speaking)stop();
      var p=document.getElementById("v14-tts-pill");if(p&&p.classList.contains("show"))p.classList.remove("show");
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
      },130);
    }
  }
  function init(){
    if(typeof window==="undefined")return;
    refreshVoices();
    if(hasSynth()&&"onvoiceschanged" in window.speechSynthesis)window.speechSynthesis.onvoiceschanged=refreshVoices;
    if(SL.UI&&!SL.UI._v14TtsHook2){
      SL.UI._v14TtsHook2=true;
      if(typeof SL.UI.showChoices==="function"){
        var osc=SL.UI.showChoices;
        SL.UI.showChoices=function(){
          try{
            var strs=[],arr=null;
            for(var i=0;i<arguments.length;i++){
              if(typeof arguments[i]==="string"&&arguments[i].trim())strs.push(arguments[i].trim());
              else if(Array.isArray(arguments[i])&&arguments[i].length>=3)arr=arguments[i];
            }
            if(arr&&strs.length)hookedChoices={q:strs.join(" "),at:Date.now()};
          }catch(_){}
          var r=osc.apply(this,arguments);setTimeout(scan,50);return r;
        };
      }
      ["closeDialog","hideChoices"].forEach(function(fn){
        if(typeof SL.UI[fn]==="function"){var f=SL.UI[fn];SL.UI[fn]=function(){hookedChoices=null;stop();return f.apply(this,arguments);};}
      });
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
      var unl=function(){unlockAudio();window.removeEventListener("pointerdown",unl,true);window.removeEventListener("touchstart",unl,true);window.removeEventListener("keydown",unl,true);};
      window.addEventListener("pointerdown",unl,true);window.addEventListener("touchstart",unl,true);window.addEventListener("keydown",unl,true);
      window.addEventListener("beforeunload",stop);
      if(typeof MutationObserver==="function"&&document.body){
        var mo=new MutationObserver(function(muts){
          if(moTimer)return;
          for(var i=0;i<muts.length;i++){
            var tg=muts[i].target;
            if(tg&&tg.closest&&tg.closest("#v14-tts-pill,#v14-tts-hud"))continue;
            moTimer=setTimeout(function(){moTimer=0;scan();},90);break;
          }
        });
        mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});
      }
      var pid=setInterval(scan,250);if(pid&&pid.unref)pid.unref();
      setTimeout(scan,200);
    }
  }
  if(typeof window!=="undefined"){
    if(typeof document!=="undefined"&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  }
  SL.V14QuizTTS={_ready:true,_ver:2,cfg:cfg,PRESETS:PRESETS,INTRO_MODES:INTRO_MODES,
    cleanQuestion:cleanQuestion,cleanChoiceLead:cleanChoiceLead,splitLangSegments:splitLangSegments,
    buildQueue:buildQueue,speakQuiz:speakQuiz,playQuizChime:playQuizChime,
    stop:stop,replay:replay,test:test,toggleEnabled:toggleEnabled,cycleRate:cycleRate,cycleIntro:cycleIntro,
    detectQuiz:detectQuiz,scan:scan};
})();
