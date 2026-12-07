/* v14_quiz_tts.js v2 */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizTTS&&SL.V14QuizTTS._ver===2)return;
  var Q_BOX=["sl-battle-quiz-modal", "quiz-box", "quiz-overlay", "quiz-modal", "quiz-popup", "battle-quiz", "quiz-panel", "quiz-area", "q-box"],Q_TXT=["quiz-question", "quiz-q", "quiz-text", "battle-quiz-q", "battle-quiz-text", "q-text"],Q_CHO=["quiz-choices", "battle-quiz-choices", "quiz-options", "quiz-answers", "q-choices"],D_BOX=["dialogue-box", "dialog-box", "dlg-box", "dialog-panel", "dialog-window", "dialog", "message-box"],C_BOX=["choice-box", "choices-box", "choice-panel", "choice-popup", "choice-overlay", "choice-list", "choices"];
  var STORE_KEY="sl_v14_tts_cfg_v3";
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
  var cfg={enabled:true,rate:1.15,readChoices:true,introMode:"both"};
  /*V14_TTS_RATE_115*/try{var _hasV3=typeof localStorage!=="undefined"&&localStorage.getItem(STORE_KEY);var sv=_hasV3||(typeof localStorage!=="undefined"&&(localStorage.getItem("sl_v14_tts_cfg_v2")||localStorage.getItem("sl_v14_tts_cfg_v1")));if(sv){var ps=JSON.parse(sv);if(typeof ps.enabled==="boolean")cfg.enabled=ps.enabled;if(typeof ps.rate==="number"&&ps.rate>=0.8&&ps.rate<=2.0){cfg.rate=(!_hasV3&&Math.abs(ps.rate-1.32)<0.01)?1.15:ps.rate;}if(typeof ps.readChoices==="boolean")cfg.readChoices=ps.readChoices;if(/^(?:both|chime|voice|off)$/.test(String(ps.introMode||"")))cfg.introMode=ps.introMode;}}catch(_){}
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
      if(buf.length+parts[i].length>140&&buf.length>12){res.push(buf);buf=parts[i];}else buf+=parts[i];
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
        pTimer=setTimeout(next,(SL.V14HumanTTS&&SL.V14HumanTTS.calcGap?SL.V14HumanTTS.calcGap(it,cfg.rate):Math.max(20,Math.round((it.gap||80)/Math.max(0.9,cfg.rate)))));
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

/* V14_TTS_CORE_CTRL_START */
(function(){
  var api = SL.V14QuizTTS = SL.V14QuizTTS || {};
  api._bumpRun = function(){ try{ runId = (Number(runId) || 0) + 1; }catch(_){} };
  api._getRun = function(){ try{ return Number(runId) || 0; }catch(_){ return 0; } };
  api._clearTimers = function(){
  };
  api._setSpeaking = function(){};
  api._clearUtt = function(){ try{ curUtt = null; }catch(_){} };
  api._clearHi = function(){ try{ clearHi(); }catch(_){} };
  api._syncPill = function(){ try{ updatePill(); }catch(_){} };
  api.playChimeNow = function(){ try{ return playQuizChime(); }catch(_){ return 140; } };
})();
/* V14_TTS_CORE_CTRL_END */
})();

/* V14_TTS_STOP_CTRL_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});

  var STORE_KEY = "sl_v14_tts_human_v2";
  var STYLE_ID = "v14-tts-human-style";
  var MODAL_ID = "v14-tts-voice-ov";

  var hcfg = { jaVoiceURI: "auto", enVoiceURI: "auto", naturalize: true };
  try {
    if (typeof localStorage !== "undefined") {
      var raw = localStorage.getItem(STORE_KEY) || localStorage.getItem("sl_v14_human_tts_v1");
      if (raw) {
        var ps = JSON.parse(raw);
        if (ps && typeof ps.jaVoiceURI === "string") hcfg.jaVoiceURI = ps.jaVoiceURI;
        if (ps && typeof ps.enVoiceURI === "string") hcfg.enVoiceURI = ps.enVoiceURI;
        if (ps && typeof ps.naturalize === "boolean") hcfg.naturalize = ps.naturalize;
      }
    }
  } catch (_) {}

  function saveHcfg() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(hcfg));
    } catch (_) {}
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var JP_INLINE_ASCII_RE = /^(?:cm|mm|km|nm|um|kg|mg|dl|ml|kl|hz|khz|mhz|ghz|kb|mb|gb|tb|pa|hpa|kcal|cal|kw|mw|db|ph|co2|o2|h2|n2|h2o|nacl|hcl|naoh|dna|rna|atp|ai|it|pc|tv|cd|dvd|usb|cpu|gpu|os|sns|url|qr|gps|wifi|wi-fi|sdgs|un|eu|gdp|gnp|jica|unicef|unesco|who|ok|ng|no\.?\d*|stage\s*\d*|lv\.?\d*|hp|mp|exp|bgm|se|rpg|[a-z](?:\d)?|[a-z]-[a-z])$/i;
  function isJpInlineAscii(tok) {
    var t = String(tok || "").replace(/[.,!?()'"\[\]:;]+/g, "").trim();
    return !t || JP_INLINE_ASCII_RE.test(t);
  }

  var NOVELTY_RE = /\b(espeak|festival|flite|eloquence|albert|bahh|bells|boing|bubbles|cellos|deranged|good news|bad news|hysterical|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|reed|shelley|grandma|grandpa|sandy|flo|rocko|eddy|compact)\b/i;

  function scoreVoice(v, langKind) {
    if (!v) return -999;
    var lang = String(v.lang || "").toLowerCase();
    var name = String(v.name || "");
    var nl = name.toLowerCase();
    var isJa = langKind !== "en";
    if (isJa) {
      if (lang.indexOf("ja") !== 0 && !/japan|日本|nanami|keita|shiori|aoi|daichi|mayu|naoki|kyoko|o-ren|hattori|otoya|haruka|ayumi|ichiro|sayaka/i.test(name)) return -999;
    } else if (lang.indexOf("en") !== 0) {
      return -999;
    }
    var sc = 40;
    if (NOVELTY_RE.test(name)) sc -= 90;
    var nat = /natural|neural|wavenet|studio|journey|chirp/i.test(name);
    var onl = /online/i.test(name) || v.localService === false;
    if (isJa) {
      if (/nanami/i.test(name) && nat) sc = 134;
      else if (/shiori|mayu|aoi/i.test(name) && nat) sc = 126;
      else if (/keita|daichi|naoki/i.test(name) && nat) sc = 124;
      else if (nat) sc = 116;
      else if (/siri/i.test(name)) sc = 118;
      else if (/premium|プレミアム/i.test(name)) sc = 112;
      else if (/google/i.test(name) && /日本|ja/i.test(name + " " + lang)) sc = onl ? 110 : 94;
      else if (/enhanced|拡張|高品質/i.test(name)) sc = 104;
      else if (/nanami|keita/i.test(name)) sc = 86;
      else if (/kyoko/i.test(name)) sc = 78;
      else if (/o-ren|hattori|otoya/i.test(name)) sc = 74;
      else if (/samsung/i.test(name)) sc = 70;
      else if (/haruka/i.test(name)) sc = 46;
      else if (/ayumi/i.test(name)) sc = 43;
      else if (/sayaka/i.test(name)) sc = 41;
      else if (/ichiro/i.test(name)) sc = 38;
      if (onl && sc > 0 && sc < 120 && !NOVELTY_RE.test(name)) sc += 8;
      if (v.default && sc > 0) sc += 1;
    } else {
      if (/(aria|jenny|ava|emma|sonia|andrew|guy)/i.test(name) && nat) sc = 130;
      else if (nat) sc = 115;
      else if (/siri/i.test(name)) sc = 116;
      else if (/premium/i.test(name)) sc = 110;
      else if (/google us english/i.test(nl)) sc = 108;
      else if (/google uk english female/i.test(nl)) sc = 104;
      else if (/google/i.test(nl)) sc = onl ? 98 : 88;
      else if (/enhanced/i.test(name)) sc = 102;
      else if (/(samantha|ava|allison|alex|daniel|karen|serena|moira)/i.test(name)) sc = 76;
      else if (/(zira|david|mark|hazel|george)/i.test(name)) sc = 42;
      if (lang === "en-us") sc += 5;
      else if (lang === "en-gb") sc += 2;
      if (onl && sc > 0 && sc < 120 && !NOVELTY_RE.test(name)) sc += 6;
    }
    return sc;
  }

  function qualityInfo(v, langKind) {
    var sc = scoreVoice(v, langKind);
    if (sc >= 96) return { id: "neural", badge: "✨ AI自然音声", short: "AI自然", isNeural: true, score: sc };
    if (sc >= 66) return { id: "good", badge: "👍 標準", short: "標準", isNeural: false, score: sc };
    return { id: "legacy", badge: "⚠️ 機械音声", short: "機械", isNeural: false, score: sc };
  }

  function getVoices() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.getVoices === "function") {
        var list = window.speechSynthesis.getVoices();
        return Array.isArray(list) ? list : [];
      }
    } catch (_) {}
    return [];
  }

  function listRankedVoices(langKind) {
    var list = getVoices(), out = [];
    for (var i = 0; i < list.length; i++) {
      var sc = scoreVoice(list[i], langKind);
      if (sc > -500) out.push({ voice: list[i], score: sc, info: qualityInfo(list[i], langKind) });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  function vKey(v) { return String((v && (v.voiceURI || v.name)) || ""); }

  function pickVoice(langKind) {
    var ranked = listRankedVoices(langKind === "en" ? "en" : "ja");
    if (!ranked.length) return null;
    var pref = (langKind === "en") ? hcfg.enVoiceURI : hcfg.jaVoiceURI;
    if (pref && pref !== "auto") {
      for (var i = 0; i < ranked.length; i++) {
        if (vKey(ranked[i].voice) === pref || ranked[i].voice.name === pref) return ranked[i].voice;
      }
    }
    return ranked[0].voice;
  }

  var JA_CH = "[\\u3040-\\u309f\\u30a0-\\u30ff\\u4e00-\\u9fff\\u3005\\u30fc]";
  var JA_PK = "[\\u3040-\\u309f\\u30a0-\\u30ff\\u4e00-\\u9fff\\u3005\\u30fc、。！？「」『』（）]";
  var RE_JA_JA = new RegExp("(" + JA_PK + ")[ \\t\\u3000]+(" + JA_PK + ")", "g");
  var RE_JA_NUM = new RegExp("(" + JA_CH + ")[ \\t\\u3000]+([0-9０-９])", "g");
  var RE_NUM_JA = new RegExp("([0-9０-９])[ \\t\\u3000]+(" + JA_CH + ")", "g");
  var RE_JA_SL_JA = new RegExp("(" + JA_CH + ")\\s*[／/]\\s*(" + JA_CH + ")", "g");

  function humanizeJapanese(text, meta) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return "";
    s = s.replace(/\r?\n+/g, "。")
         .replace(/⭕/g, "まる").replace(/❌/g, "ばつ")
         .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "")
         .replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "")
         .replace(/[▶▸►◆◇■●◎▲△▼▽]/g, "")
         .replace(/【([^】]{1,28})】/g, "$1。")
         .replace(/^\s*①\s*/, "1ばん、").replace(/^\s*②\s*/, "2ばん、").replace(/^\s*③\s*/, "3ばん、").replace(/^\s*④\s*/, "4ばん、");
    if (meta && meta.isChoice) s = s.replace(/^\s*([1-4])\s*[.．)）:：]\s*/, "$1ばん、");
    s = s.replace(/[（(]\s*[ \s＿_・…]+\s*[）)]/g, "、かっこ、")
         .replace(/[\[［]\s*[ \s＿_・…]+\s*[\]］]/g, "、しかく、")
         .replace(/[（(]\s*[？?]\s*[）)]/g, "、かっこ、")
         .replace(/[＿_]{2,}/g, "、くうらん、")
         .replace(/□+/g, "しかく")
         .replace(/○×|◯×/g, "まるばつ")
         .replace(/[（(]\s*[○◯]\s*[）)]/g, "、まる、")
         .replace(/[（(]\s*×\s*[）)]/g, "、ばつ、")
         .replace(/(^|[^A-Za-z])km(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうキロメートル")
         .replace(/(^|[^A-Za-z])cm(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうセンチメートル")
         .replace(/(^|[^A-Za-z])mm(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうミリメートル")
         .replace(/(^|[^A-Za-z])m(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうメートル")
         .replace(/(^|[^A-Za-z])cm(?:³|3)(?![A-Za-z0-9])/gi, "$1りっぽうセンチメートル")
         .replace(/(^|[^A-Za-z])m(?:³|3)(?![A-Za-z0-9])/gi, "$1りっぽうメートル")
         .replace(/℃/g, "ど")
         .replace(/([0-9０-９])\s*°/g, "$1ど")
         .replace(/([0-9０-９])\s*[%％]/g, "$1パーセント")
         .replace(/\s*[→⇒➡➜]\s*/g, "、つぎに、")
         .replace(/\s*[↔⇔]\s*/g, "、および、")
         .replace(/(^|[^0-9\/])(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9\/])/g, function (_, pre, num, den) {
           return Number(den) === 0 ? (pre + num + "/" + den) : (pre + den + "ぶんの" + num);
         })
         .replace(RE_JA_SL_JA, "$1、$2")
         .replace(/≠/g, "ノットイコール")
         .replace(/≦|≤/g, "しょうなりイコール")
         .replace(/≧|≥/g, "だいなりイコール")
         .replace(/≒|≈/g, "ニアリーイコール")
         .replace(/÷/g, "わる")
         .replace(/([0-9０-９a-zA-Z）)ぁ-んァ-ヶ一-龥])\s*[×✕]\s*([0-9０-９a-zA-Z（(+-ぁ-んァ-ヶ一-龥])/g, "$1かける$2")
         .replace(/([0-9０-９a-zA-Z）)])\s*[+＋]\s*([0-9０-９a-zA-Z（(])/g, "$1たす$2")
         .replace(/([0-9０-９])\s+[-−－]\s+([0-9０-９])/g, "$1ひく$2")
         .replace(/(^|[\s、。・「（(＝=+×÷])[-−－]([0-9０-９])/g, "$1マイナス$2")
         .replace(/＝/g, "イコール")
         .replace(/([0-9０-９a-zA-Z）)])\s*=\s*([0-9０-９a-zA-Z（(+-])/g, "$1イコール$2");

    for (var pass = 0; pass < 8; pass++) {
      var prev = s;
      s = s.replace(RE_JA_JA, "$1$2").replace(RE_JA_NUM, "$1$2").replace(RE_NUM_JA, "$1$2");
      if (s === prev) break;
    }
    return s.replace(/[ \t\u3000]{2,}/g, " ")
            .replace(/、{2,}/g, "、").replace(/。{2,}/g, "。")
            .replace(/、([。！？!?」』）)])/g, "$1").replace(/([「『（(])、/g, "$1")
            .replace(/^[、。]+/, "").trim();
  }

  function humanizeEnglish(text) {
    return String(text == null ? "" : text)
      .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "")
      .replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "")
      .replace(/\s*_{2,}\s*/g, " ... blank ... ")
      .replace(/\s+/g, " ").trim();
  }

  // -------------------------------------------------------
  // 重複防止・手動読み上げ優先・即時停止エンジン (v3)
  // -------------------------------------------------------
  var suppressUntil = 0;
  var manualBypassUntil = 0;
  var lastSpeakSig = "";
  var lastSpeakAt = 0;
  var lastChimeAt = 0;
  var cancelTimers = [];
  var guardTimers = [];

  function clearCancelTimers() {
    while (cancelTimers.length) {
      var id = cancelTimers.pop();
      try { clearTimeout(id); } catch (_) {}
    }
  }

  function clearGuardTimers() {
    while (guardTimers.length) {
      var id = guardTimers.pop();
      try { clearTimeout(id); } catch (_) {}
    }
  }

  function rawCancel() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function forceStopCore() {
    clearGuardTimers();
    if (typeof Q._bumpRun === "function") Q._bumpRun();
    if (typeof Q._clearTimers === "function") Q._clearTimers();
    if (typeof Q._setSpeaking === "function") Q._setSpeaking(false);
    if (typeof Q._clearUtt === "function") Q._clearUtt();
    if (typeof Q._clearHi === "function") Q._clearHi();
    if (typeof Q._syncPill === "function") Q._syncPill();
    rawCancel();
  }

  function stopAll(suppressMs) {
    // suppressMs === 0 のときは抑止なし（手動読み上げ直前・差し替え時の即キャンセル用）
    var ms = (typeof suppressMs === "number" && isFinite(suppressMs) && suppressMs >= 0) ? suppressMs : 1200;
    clearCancelTimers();
    lastSpeakSig = "";
    lastSpeakAt = 0;
    if (ms > 0) {
      manualBypassUntil = 0;
      suppressUntil = Date.now() + ms;
    } else {
      suppressUntil = 0;
    }
    forceStopCore();
    if (ms > 0) {
      [25, 90, 220].forEach(function (d) {
        var tid = setTimeout(function () {
          if (Date.now() < suppressUntil && Date.now() >= manualBypassUntil) {
            if (typeof Q._bumpRun === "function") Q._bumpRun();
            if (typeof Q._clearTimers === "function") Q._clearTimers();
            if (typeof Q._setSpeaking === "function") Q._setSpeaking(false);
            rawCancel();
          }
        }, d);
        if (tid && tid.unref) tid.unref();
        cancelTimers.push(tid);
      });
    }
  }

  function clearSuppress() {
    suppressUntil = 0;
    clearCancelTimers();
  }

  function allowManualRead(ms) {
    suppressUntil = 0;
    lastSpeakSig = "";
    lastSpeakAt = 0;
    manualBypassUntil = Date.now() + (typeof ms === "number" && ms > 0 ? ms : 4000);
    clearCancelTimers();
    if (SL.V14SpellTtsGuard && typeof SL.V14SpellTtsGuard.clear === "function") {
      SL.V14SpellTtsGuard.clear();
    }
  }

  function isManualBypassActive() {
    return Date.now() < manualBypassUntil;
  }

  function triggerChime(force) {
    if (!force && Date.now() < suppressUntil && !isManualBypassActive()) return 0;
    var now = Date.now();
    if (!force && now - lastChimeAt < 550) return 0;
    lastChimeAt = now;
    if (typeof Q.playJaJajan === "function") {
      try { return Number(Q.playJaJajan(!!force)) || 550; } catch (_) { return 550; }
    }
    if (typeof Q.playChimeNow === "function") {
      try { return Number(Q.playChimeNow()) || 140; } catch (_) { return 140; }
    }
    return 0;
  }

  function applyUtterance(utt) {
    if (!utt || utt._v14Applied) return utt;
    utt._v14Applied = true;
    var raw = String(utt.text || "");
    var langStr = String(utt.lang || "").toLowerCase();
    var hasJa = /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/.test(raw);
    var isEn = !hasJa && (langStr.indexOf("en") === 0 || /^[A-Za-z0-9\s.,!?'"()\-:;\/]+$/.test(raw.trim()));
    var kind = isEn ? "en" : "ja";
    var meta = utt._v14Meta || {};

    var v = pickVoice(kind);
    if (v) {
      try { utt.voice = v; utt.lang = v.lang || (isEn ? "en-US" : "ja-JP"); } catch (_) {}
    } else if (!utt.lang) {
      utt.lang = isEn ? "en-US" : "ja-JP";
    }

    var finalText = raw;
    if (hcfg.naturalize) {
      finalText = (isEn ? humanizeEnglish(raw) : humanizeJapanese(raw, meta)) || raw;
      try { utt.text = finalText; } catch (_) {}
    }

    var qInfo = v ? qualityInfo(v, kind) : { isNeural: false };
    var rawRate = (typeof utt.rate === "number" && isFinite(utt.rate) && utt.rate > 0) ? utt.rate : 1.15;
    var baseRate = (typeof meta.baseRate === "number" && isFinite(meta.baseRate) && meta.baseRate > 0) ? meta.baseRate : rawRate;
    try {
      utt.pitch = qInfo.isNeural ? 1.0 : (meta.isChoice ? 1.0 : (/[？?]$/.test(finalText) ? 1.03 : 0.99));
      // 「ゆっくり読み上げる」(0.6〜0.8倍) の低速設定を潰さないよう下限を 0.55 に設定
      if (meta.isListen || baseRate <= 0.85) {
        utt.rate = +clamp(baseRate, 0.55, 1.35).toFixed(2);
      } else {
        utt.rate = isEn ? +clamp(baseRate * 0.88, 0.55, 1.32).toFixed(2) : +clamp(baseRate * 0.98, 0.55, 1.42).toFixed(2);
      }
      utt.volume = 1.0;
    } catch (_) {}

    var estMs = Math.max(8000, Math.round(finalText.length * (isEn ? 220 : 420) / Math.max(0.5, utt.rate || 1.0)) + 5000);
    var settled = false;
    var guardTimer = 0;
    var origEnd = utt.onend, origErr = utt.onerror;

    function dropGuard() {
      if (guardTimer) {
        clearTimeout(guardTimer);
        var gi = guardTimers.indexOf(guardTimer);
        if (gi !== -1) guardTimers.splice(gi, 1);
        guardTimer = 0;
      }
    }

    var wrappedEnd = function (ev) {
      if (settled) return;
      settled = true;
      dropGuard();
      if (typeof origEnd === "function") return origEnd.call(this, ev);
    };
    var wrappedErr = function (ev) {
      if (settled) return;
      settled = true;
      dropGuard();
      if (typeof origErr === "function") return origErr.call(this, ev);
    };

    guardTimer = setTimeout(function () {
      var gi = guardTimers.indexOf(guardTimer);
      if (gi !== -1) guardTimers.splice(gi, 1);
      guardTimer = 0;
      if (settled) return;
      if (Date.now() < suppressUntil && !isManualBypassActive()) {
        settled = true;
        return;
      }
      try {
        if (utt.onend === wrappedEnd) wrappedEnd.call(utt, { type: "end", target: utt });
        else if (typeof utt.onend === "function") { settled = true; utt.onend({ type: "end", target: utt }); }
        else settled = true;
      } catch (_) { settled = true; }
    }, estMs);
    if (guardTimer && guardTimer.unref) guardTimer.unref();
    guardTimers.push(guardTimer);

    utt.onend = wrappedEnd;
    utt.onerror = wrappedErr;
    return utt;
  }

  function wrapSpeak() {
    if (typeof window === "undefined" || !window.speechSynthesis || typeof window.speechSynthesis.speak !== "function") return;
    var ss = window.speechSynthesis;
    if (ss._v14CleanWrapped) return;
    var orig = ss.speak.bind(ss);
    var wrapped = function (utt) {
      if (!utt) return;
      var meta = utt._v14Meta || {};
      var now = Date.now();
      var bypass = !!(meta.isSample || meta.isListenManual || meta.isManual || now < manualBypassUntil);
      if (bypass) {
        clearSuppress();
      } else if (now < suppressUntil) {
        return;
      }
      applyUtterance(utt);
      var txt = String(utt.text || "").trim();
      if (!txt) return;

      var sig = (utt.lang || "") + "|" + txt;
      if (!bypass && sig === lastSpeakSig && (now - lastSpeakAt) < 1400) {
        return;
      }
      lastSpeakSig = sig;
      lastSpeakAt = now;

      if (meta.isIntro || /^もんだい[！!]?$/.test(txt)) {
        triggerChime(false);
      }

      try { if (ss.paused && typeof ss.resume === "function") ss.resume(); } catch (_) {}
      return orig(utt);
    };
    try {
      ss.speak = wrapped;
      ss._v14CleanWrapped = true;
    } catch (_) {
      try {
        Object.defineProperty(ss, "speak", { value: wrapped, configurable: true, writable: true });
        ss._v14CleanWrapped = true;
      } catch (__) {}
    }
  }

  function notifyQuizShown(qText, choices) {
    if (Date.now() < suppressUntil && !isManualBypassActive()) return;
    var t = String(qText || "").trim();
    if (!t) return;
    var cSig = Array.isArray(choices) ? choices.map(function (x) { return String((x && (x.text || x.label)) || x || ""); }).join("|") : "";
    var sig = t + "##" + cSig;
    var now = Date.now();
    if (sig === lastSpeakSig && (now - lastSpeakAt) < 1400) return;
    triggerChime(false);
  }

  function injectStyle() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v14-ht-btn{display:inline-flex;align-items:center;gap:3px;min-height:28px;padding:2px 8px;border-radius:8px;border:1px solid rgba(125,211,252,0.65);background:rgba(12,74,110,0.85);color:#e0f2fe;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;touch-action:manipulation;}",
      ".v14-ht-ov{position:fixed;inset:0;z-index:2147483200;background:rgba(2,6,23,0.78);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;}",
      ".v14-ht-box{width:min(460px,96vw);max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #38bdf8;border-radius:14px;padding:14px 16px;color:#f1f5f9;font:600 13px/1.45 system-ui,sans-serif;display:flex;flex-direction:column;gap:10px;}",
      ".v14-ht-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(148,163,184,0.3);padding-bottom:8px;}",
      ".v14-ht-ttl{font-size:15px;font-weight:900;color:#bae6fd;}",
      ".v14-ht-close{padding:4px 10px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;font-weight:800;cursor:pointer;}",
      ".v14-ht-lbl{font-size:12px;font-weight:800;color:#fde68a;margin-bottom:3px;display:block;}",
      ".v14-ht-sel{width:100%;padding:8px 10px;border-radius:9px;border:1.5px solid #475569;background:#020617;color:#f8fafc;font-size:12.5px;font-weight:700;}",
      ".v14-ht-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".v14-ht-act{padding:7px 12px;border-radius:9px;border:1.5px solid #38bdf8;background:#0369a1;color:#fff;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v14-ht-act.sub{background:#1e293b;border-color:#64748b;color:#e2e8f0;}",
      ".v14-ht-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:900;background:rgba(15,118,110,0.65);border:1px solid #2dd4bf;color:#ccfbf1;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function closePicker() {
    if (typeof document === "undefined") return;
    var ov = document.getElementById(MODAL_ID);
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function speakSample(lang) {
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") return;
      allowManualRead(4000);
      stopAll(0);
      var txt = lang === "en" ? "What is Australia famous for?" : "正負の数の四則がまざった計算で、計算の順序として正しいものはどれですか。";
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = lang === "en" ? "en-US" : "ja-JP";
      u._v14Meta = { isSample: true, baseRate: 1.15 };
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function openPicker() {
    if (typeof document === "undefined" || !document.body) return;
    injectStyle();
    closePicker();
    var jaList = listRankedVoices("ja"), enList = listRankedVoices("en");
    var curJa = pickVoice("ja"), curJaInfo = curJa ? qualityInfo(curJa, "ja") : { badge: "⚠️ 音声未検出" };
    var ov = document.createElement("div");
    ov.id = MODAL_ID; ov.className = "v14-ht-ov";
    var mkOpts = function (arr, pref) {
      var h = '<option value="auto">✨ 自動（最も自然な声を優先）' + (arr[0] ? " — " + esc(arr[0].voice.name) : "") + "</option>";
      arr.forEach(function (it) {
        var k = vKey(it.voice);
        h += '<option value="' + esc(k) + '"' + (pref === k ? " selected" : "") + ">" + esc(it.info.short + "｜" + it.voice.name) + "</option>";
      });
      return h;
    };
    ov.innerHTML =
      '<div class="v14-ht-box">' +
        '<div class="v14-ht-hd"><span class="v14-ht-ttl">🎙️ 読み上げの声・自然さ設定</span><button type="button" class="v14-ht-close" id="v14-ht-x">とじる</button></div>' +
        '<div class="v14-ht-row"><span>使用中の日本語：</span><span class="v14-ht-badge">' + esc(curJaInfo.badge) + "</span></div>" +
        '<div><label class="v14-ht-lbl">日本語の声</label><select class="v14-ht-sel" id="v14-ht-ja">' + mkOpts(jaList, hcfg.jaVoiceURI) + "</select></div>" +
        '<div><label class="v14-ht-lbl">英語の声</label><select class="v14-ht-sel" id="v14-ht-en">' + mkOpts(enList, hcfg.enVoiceURI) + "</select></div>" +
        '<label class="v14-ht-row" style="cursor:pointer;"><input type="checkbox" id="v14-ht-nat"' + (hcfg.naturalize ? " checked" : "") + ' /><span>自然な読み補正（わかち書き詰め・数式/記号・抑揚）</span></label>' +
        '<div class="v14-ht-row"><button type="button" class="v14-ht-act" id="v14-ht-tja">🔊 試し聞き（日本語）</button><button type="button" class="v14-ht-act sub" id="v14-ht-ten">🔊 試し聞き（英語）</button></div>' +
      "</div>";
    ov.addEventListener("click", function (ev) { if (ev.target === ov) closePicker(); });
    document.body.appendChild(ov);
    var bx = document.getElementById("v14-ht-x"), sJa = document.getElementById("v14-ht-ja"), sEn = document.getElementById("v14-ht-en"), cNat = document.getElementById("v14-ht-nat"), tJa = document.getElementById("v14-ht-tja"), tEn = document.getElementById("v14-ht-ten");
    if (bx) bx.addEventListener("click", closePicker);
    if (sJa) sJa.addEventListener("change", function () { hcfg.jaVoiceURI = sJa.value; saveHcfg(); });
    if (sEn) sEn.addEventListener("change", function () { hcfg.enVoiceURI = sEn.value; saveHcfg(); });
    if (cNat) cNat.addEventListener("change", function () { hcfg.naturalize = !!cNat.checked; saveHcfg(); });
    if (tJa) tJa.addEventListener("click", function () { speakSample("ja"); });
    if (tEn) tEn.addEventListener("click", function () { speakSample("en"); });
  }

  var btnTimer = 0;
  function mountButtons() {
    if (typeof document === "undefined" || !document.body) return;
    injectStyle();
    var bars = document.querySelectorAll(".v14-td-tools");
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      if (!bar || bar.querySelector(".v14-ht-btn")) continue;
      var b = document.createElement("button");
      b.type = "button"; b.className = "v14-ht-btn"; b.textContent = "🎙️ 声"; b.title = "読み上げの声を選択・試し聞き";
      b.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); openPicker(); });
      bar.appendChild(b);
    }
  }

  var MANUAL_READ_RE = /(?:読み上げ|よみあげ|ゆっくり|もう一度|もういちど|リプレイ|🔊|🐢|ためし聞き|試し聞き)/;
  var MANUAL_STOP_RE = /(?:停止|とめる|ストップ|🔇|\bOFF\b|オフ)/i;
  var IGNORE_ANC = "#v14-tts-pill,#v14-tts-hud,#v14-tts-voice-ov,#v14-human-tts-ov,#menu-overlay,#v13-pswap-modal,#sl-wagon-modal,#v14-rel-ov,#v14-bh-ov,#gamepad,.v14-bfx-banner";
  var IGNORE_CLS = /\b(?:v14-td-elim|v14-td-tbtn|v14-ht-btn|v14-td-lisbtn|v14-td-tile|v14-td-card|v14-td-scard|v14-td-mnode|v14-td-nkey|v14-td-mbtn|v14-td-colbtn|v14-td-sub)\b/;
  var AUX_TXT = /^(?:まだ習ってない|小1・4月の別の問題|🔄|50:50|ヒント|オーディエンス|観客|仲間|なかま|テレフォン|電話|ドロップアウト|ファイナルアンサー|もどる|戻る|キャンセル|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|ひらめき|★ひらめき|挑戦|ちょうせん|はい|いいえ|セーブ|きろく|編成|ほしとび|そうび|装備|読み上げ|よみあげ|ゆっくり|もう一度|もういちど|🔊|🐢|🎙️|✏️|メモ|国語|算数・数学|外国語・英語|英語|社会|理科|図画工作・美術|音楽|体育・保健体育|生活|情報・技術|家庭|情報（小・探究）|①\s*(?:個別|知識)|②\s*(?:統合|知識)|③\s*(?:個別|思考)|④\s*(?:総合|思考))/;
  var CLOSE_TXT = /^(?:とじる|閉じる|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|つづける|今回は見送る|見送る|みおくる|スキップ|やめる|[×xX✕✖])$/;
  var QMODAL_RE = /正解報酬|【単元】|【節】|まだ習ってない|目安:|問題|もんだい|どれですか|テンポ最適化|採掘ポイント発見|とどめの一撃/;

  function stopEventBgm(ms) {
    try {
      if (SL.V14QuizBGM) {
        SL.V14QuizBGM._tdHold = false;
        if (typeof SL.V14QuizBGM.forceStopAfterAnswer === "function") SL.V14QuizBGM.forceStopAfterAnswer(ms || 1200);
        else if (typeof SL.V14QuizBGM.stopHiramekiEvent === "function") SL.V14QuizBGM.stopHiramekiEvent();
      }
      if (SL.V14AdaptiveQBGM && typeof SL.V14AdaptiveQBGM.stopNow === "function") SL.V14AdaptiveQBGM.stopNow();
    } catch (_) {}
  }

  function isManualReadButton(btn) {
    if (!btn) return false;
    var cls = String(btn.className || "");
    var txt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    var ttl = String(btn.title || "") + " " + String(btn.getAttribute && btn.getAttribute("aria-label") || "");
    var all = txt + " " + ttl;
    if (MANUAL_STOP_RE.test(txt)) return false;
    if (/\bv14-td-lisbtn\b/.test(cls)) return true;
    return MANUAL_READ_RE.test(all);
  }

  function onGlobalPointerDown(ev) {
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn || btn.disabled) return;
    if (isManualReadButton(btn)) {
      allowManualRead(4000);
    }
  }

  function onGlobalClick(ev) {
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn || btn.disabled) return;

    // 手動「読み上げる」「ゆっくり読み上げる」ボタンは IGNORE_ANC より先に最優先で許可
    if (isManualReadButton(btn)) {
      allowManualRead(4000);
      return;
    }

    if (btn.closest && btn.closest(IGNORE_ANC)) return;

    if (btn.classList && btn.classList.contains("v12-qswap-btn")) {
      stopAll(0);
      if (SL.V14QuizBGM && SL.V14QuizBGM.clearCooldown) SL.V14QuizBGM.clearCooldown();
      return;
    }

    if (IGNORE_CLS.test(String(btn.className || ""))) return;

    if (btn.classList && (btn.classList.contains("v14-td-c4btn") || btn.classList.contains("v14-td-oxbtn") || btn.classList.contains("v14-td-go"))) {
      var row = btn.closest ? btn.closest(".v14-td-c4row") : null;
      if (row && row.classList && row.classList.contains("is-elim")) return;
      stopAll(1200);
      stopEventBgm(1200);
      return;
    }
    if (btn.closest && btn.closest(".v14-td-wrap")) return;

    var txt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    if (!txt) return;

    var qRoot = btn.closest ? btn.closest("#sl-battle-quiz-modal,#battle-subpanel,[data-hq],dialog,[role='dialog']") : null;
    if (!qRoot) {
      var cur = btn.parentElement;
      for (var d = 0; d < 5 && cur && cur !== document.body; d++) {
        if (cur.id === "battle-overlay") break;
        if (cur.querySelector && cur.querySelector(".v12-qswap-bar,.v14-td-host")) { qRoot = cur; break; }
        var ct = String(cur.textContent || "");
        if (ct.length >= 24 && ct.length <= 2800 && QMODAL_RE.test(ct)) { qRoot = cur; break; }
        cur = cur.parentElement;
      }
    }
    if (!qRoot) return;

    if (CLOSE_TXT.test(txt)) {
      stopAll(800);
      stopEventBgm(800);
      return;
    }
    if (AUX_TXT.test(txt)) return;

    var parent = btn.parentElement;
    if (!parent) return;
    var sibs = parent.querySelectorAll ? parent.querySelectorAll(":scope > button, button") : [];
    var cnt = 0;
    for (var i = 0; i < sibs.length; i++) {
      if (sibs[i].parentElement !== parent) continue;
      var st = String(sibs[i].textContent || "").replace(/\s+/g, " ").trim();
      if (!st || AUX_TXT.test(st) || CLOSE_TXT.test(st)) continue;
      cnt++;
    }
    if (cnt >= 2 && cnt <= 4) {
      stopAll(1200);
      stopEventBgm(1200);
    }
  }

  function isBattleElOpen(b) {
    if (!b || b.hidden) return false;
    if (b.classList && b.classList.contains("open")) return true;
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
      return !!(cs && cs.display !== "none" && cs.visibility !== "hidden");
    } catch (_) {
      return false;
    }
  }

  function init() {
    wrapSpeak();
    try {
      var ss = window.speechSynthesis;
      if (ss) {
        if (typeof ss.getVoices === "function") ss.getVoices();
        if (typeof ss.addEventListener === "function") ss.addEventListener("voiceschanged", function () { getVoices(); });
      }
    } catch (_) {}

    if (typeof document !== "undefined") {
      mountButtons();
      if (document.addEventListener) {
        document.addEventListener("pointerdown", onGlobalPointerDown, true);
        document.addEventListener("click", onGlobalClick, true);
      }
      if (typeof MutationObserver === "function" && document.body) {
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var t = muts[i].target;
            if (t && t.closest && t.closest(".v14-ht-btn,#v14-tts-pill,#v14-tts-hud,#" + MODAL_ID)) continue;
            if (!btnTimer) {
              btnTimer = setTimeout(function () { btnTimer = 0; mountButtons(); }, 250);
              if (btnTimer && btnTimer.unref) btnTimer.unref();
            }
            break;
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });

        // 戦闘画面は「閉じた瞬間」だけ音声を停止（クイズ表示時の子要素追加では止めない）
        var btl = document.getElementById("battle-overlay");
        if (btl) {
          var prevOpen = isBattleElOpen(btl);
          var bmo = new MutationObserver(function () {
            var nowOpen = isBattleElOpen(btl);
            if (prevOpen && !nowOpen) {
              stopAll(600);
              stopEventBgm(600);
            }
            prevOpen = nowOpen;
          });
          bmo.observe(btl, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
        }
      }
    }
  }

  Q.forceStop = function () { stopAll(0); };
  Q.stopAll = stopAll;
  Q.clearSuppress = clearSuppress;
  Q.isSuppressed = function () { return Date.now() < suppressUntil && Date.now() >= manualBypassUntil; };
  Q.allowManualRead = allowManualRead;
  Q.clearManualBypass = function () { manualBypassUntil = 0; };
  Q.notifyQuizShown = notifyQuizShown;
  Q.triggerChime = triggerChime;

  SL.V14HumanTTS = {
    _ver: 3,
    scoreVoice: scoreVoice,
    qualityInfo: qualityInfo,
    listRankedVoices: listRankedVoices,
    pickVoice: pickVoice,
    isJpInlineAscii: isJpInlineAscii,
    humanizeJapanese: humanizeJapanese,
    humanizeEnglish: humanizeEnglish,
    applyUtterance: applyUtterance,
    stopAll: stopAll,
    clearSuppress: clearSuppress,
    allowManualRead: allowManualRead,
    isManualBypassActive: isManualBypassActive,
    notifyQuizShown: notifyQuizShown,
    triggerChime: triggerChime,
    openPicker: openPicker,
    closePicker: closePicker,
    getConfig: function () { return Object.assign({}, hcfg); },
    setConfig: function (patch) {
      if (!patch || typeof patch !== "object") return;
      if (typeof patch.jaVoiceURI === "string") hcfg.jaVoiceURI = patch.jaVoiceURI;
      if (typeof patch.enVoiceURI === "string") hcfg.enVoiceURI = patch.enVoiceURI;
      if (typeof patch.naturalize === "boolean") hcfg.naturalize = patch.naturalize;
      saveHcfg();
    }
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_TTS_STOP_CTRL_END */

/* V14_JAJAJAN_CHIME_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  var HT = (SL.V14HumanTTS = SL.V14HumanTTS || {});

  var ac = null;
  var lastAt = 0;

  function isMuted() {
    try {
      var A = SL.Audio;
      if (!A) return false;
      if (typeof A.isMuted === "function" && A.isMuted()) return true;
      if (typeof A.isEnabled === "function" && !A.isEnabled()) return true;
      if (A.muted === true || A.enabled === false) return true;
    } catch (_) {}
    return false;
  }

  function getVol() {/*VOL_SCALE:1.6*/
    try {
      if (SL.Audio && typeof SL.Audio.getVolume === "function") {
        var v = Number(SL.Audio.getVolume());
        if (isFinite(v) && v >= 0) return Math.min(0.448, Math.max(0.096, v * 0.384));
      }
    } catch (_) {}
    return 0.288;
  }

  function synthJaJajan(ctx) {
    if (!ctx || ctx.state !== "running") return;
    var vol = getVol();
    var t0 = ctx.currentTime + 0.01;
    // 「じゃ・じゃ・じゃーん！」（3連ヒット＋力強い和音サステイン）
    var hits = [
      { at: 0.00, dur: 0.11, freqs: [523.25, 659.25, 783.99], gain: 0.85 },
      { at: 0.13, dur: 0.11, freqs: [523.25, 659.25, 783.99], gain: 0.90 },
      { at: 0.26, dur: 0.56, freqs: [523.25, 659.25, 783.99, 1046.50], gain: 1.05 }
    ];
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i];
      var st = t0 + h.at;
      for (var j = 0; j < h.freqs.length; j++) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = (j === h.freqs.length - 1) ? "triangle" : "sawtooth";
        o.frequency.setValueAtTime(h.freqs[j], st);

        var lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2800, st);

        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(vol * h.gain * 0.45, st + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, st + h.dur);

        o.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        o.start(st);
        o.stop(st + h.dur + 0.03);
      }
    }
  }

  function playJaJajan(force) {
    if (isMuted()) return 0;
    var now = Date.now();
    if (!force && now - lastAt < 650) return 0;
    lastAt = now;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return 550;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") {
        var pr = ac.resume();
        if (pr && typeof pr.then === "function") {
          pr.then(function () { synthJaJajan(ac); }).catch(function () {});
        }
        return 550;
      }
      synthJaJajan(ac);
    } catch (_) {}
    return 550;
  }

  Q.playChimeNow = function () { return playJaJajan(false); };
  Q.playJaJajan = function (f) { return playJaJajan(!!f); };
  Q.triggerChime = function (f) { return playJaJajan(!!f); };
  HT.triggerChime = function (f) { return playJaJajan(!!f); };
})();
/* V14_JAJAJAN_CHIME_END */

/* V14_BATTLE_SPELL_NO_TTS_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  var HT = (SL.V14HumanTTS = SL.V14HumanTTS || {});

  var spellModeActive = false;

  function isElVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (cur.hidden) return false;
      if (cur.getAttribute && cur.getAttribute("aria-hidden") === "true") return false;
      if (cur.classList && (cur.classList.contains("hidden") || cur.classList.contains("closed"))) return false;
      if (cur.style) {
        if (cur.style.display === "none" || cur.style.visibility === "hidden") return false;
        if (cur.style.opacity !== "" && cur.style.opacity != null && parseFloat(cur.style.opacity) <= 0.01) return false;
      }
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (cs) {
          var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
          if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return false;
        }
      } catch (_) {}
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isBattleNow() {
    if (typeof document === "undefined") return false;
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function" && SL.Battle.isActive()) return true;
    } catch (_) {}
    var b = document.getElementById("battle-overlay");
    if (!b || b.hidden) return false;
    if (b.classList && b.classList.contains("open")) return true;
    return isElVisible(b);
  }

  function hasVisibleQuiz() {
    if (typeof document === "undefined" || !document.body) return false;
    var qNodes = document.querySelectorAll(".v14-td-wrap, .v14-td-host, .v12-qswap-bar, #sl-battle-quiz-modal");
    for (var i = 0; i < qNodes.length; i++) {
      if (isElVisible(qNodes[i])) return true;
    }
    var sub = document.getElementById("battle-subpanel");
    if (sub && isElVisible(sub)) {
      var st = String(sub.textContent || "");
      if (/正解報酬|【単元】|【節】|まだ習ってない|目安:|どれですか|どれ？|正しいもの|まちがい/.test(st)) return true;
    }
    return false;
  }

  function isSpellUiVisible() {
    if (typeof document === "undefined" || !document.body) return false;
    if (!isBattleNow()) return false;
    // クイズ画面が表示されている間は決して呪文画面扱いしない
    if (hasVisibleQuiz()) return false;

    // 戦闘サブパネル内のみを検査（パーティカードの「MP 17/17」等は誤爆させない）
    var sub = document.getElementById("battle-subpanel");
    if (sub && isElVisible(sub)) {
      var txt = String(sub.textContent || "").replace(/\s+/g, " ").trim();
      if (txt && txt.length <= 1200 && !/HP\s*\d+\s*\/\s*\d+/.test(txt) && !/ひP/.test(txt)) {
        if (/(?:消費\s*MP|MP\s*消費)/.test(txt)) return true;
        if (/(?:じゅもん|呪文)/.test(txt) && /MP\s*\d+/.test(txt)) return true;
        if (/(?:ホイミ|ベホイミ|ベホマ|メラ|ギラ|イオ|バギ|ヒャド|デイン|ザキ|スクルト|ルカニ|バイキルト|マヌーサ|ラリホー|フバーハ|キアリー)/.test(txt) && /MP\s*\d+/.test(txt)) return true;
      }
    }
    return false;
  }

  function stopSpellSpeech() {
    spellModeActive = true;
    try {
      if (typeof Q.clearManualBypass === "function") Q.clearManualBypass();
      if (typeof Q.stopAll === "function") Q.stopAll(0);
      else if (typeof Q.forceStop === "function") Q.forceStop();
    } catch (_) {}
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function shouldBlockSpellTts(utt) {
    var meta = (utt && utt._v14Meta) || {};
    if (meta.isSample || meta.isListenManual || meta.isManual) return false;
    if (HT && typeof HT.isManualBypassActive === "function" && HT.isManualBypassActive()) return false;
    if (!isBattleNow() || hasVisibleQuiz()) {
      if (spellModeActive) {
        spellModeActive = false;
        if (typeof Q.clearSuppress === "function") Q.clearSuppress();
      }
      return false;
    }
    if (isSpellUiVisible()) {
      spellModeActive = true;
      return true;
    }
    return spellModeActive;
  }

  function installSpellGuard() {
    if (typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.speak === "function") {
      var ss = window.speechSynthesis;
      if (!ss._v14SpellGuarded) {
        var prevSpeak = ss.speak.bind(ss);
        var guarded = function (utt) {
          if (shouldBlockSpellTts(utt)) return;
          return prevSpeak(utt);
        };
        try {
          ss.speak = guarded;
          ss._v14SpellGuarded = true;
        } catch (_) {
          try {
            Object.defineProperty(ss, "speak", { value: guarded, configurable: true, writable: true });
            ss._v14SpellGuarded = true;
          } catch (__) {}
        }
      }
    }

    if (typeof document !== "undefined" && document.addEventListener && !document._v14SpellClickBound) {
      document._v14SpellClickBound = true;
      document.addEventListener("click", function (ev) {
        if (!isBattleNow()) { spellModeActive = false; return; }
        var t = ev && ev.target;
        var btn = t && t.closest ? t.closest("button,[role='button']") : null;
        if (!btn) return;
        var bt = String(btn.textContent || "").replace(/\s+/g, "").trim();
        if (/(?:読み上げ|よみあげ|ゆっくり|もう一度|もういちど|🔊|🐢)/.test(bt)) {
          spellModeActive = false;
          return;
        }
        if (/^(?:✨|🔮|💫|🌟)?(?:じゅもん|呪文)$/.test(bt)) {
          stopSpellSpeech();
          return;
        }
        if (/^(?:⚔️?|★|🎒|🛡️?|💨)?(?:たたかう|こうげき|攻撃|ひらめき|とくぎ|特技|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|もどる|戻る|キャンセル)$/.test(bt)) {
          spellModeActive = false;
          if (typeof HT.clearSuppress === "function") HT.clearSuppress();
        }
      }, true);
    }
  }

  SL.V14SpellTtsGuard = {
    _ver: 3,
    clear: function () { spellModeActive = false; },
    isBlocked: function () { return shouldBlockSpellTts(null); }
  };

  installSpellGuard();
  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installSpellGuard);
  }
})();
/* V14_BATTLE_SPELL_NO_TTS_END */

/* V14_TTS_REPEAT_GUARD_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  if (SL.V14TtsRepeatGuard && SL.V14TtsRepeatGuard._ver === 3) return;

  var SAME_QUIZ_DEDUP_MS = 60000;
  var FALLBACK_DEDUP_MS = 20000;
  var QUEUE_GAP_MS = 1800;
  var CHIME_DEDUP_MS = 20000;

  var DIRECT_QUIZ_SEL = "#sl-battle-quiz-modal,[id*='todome'],[id*='finish-quiz'],[id*='finish_quiz'],[class*='todome'],[data-hq]";
  var TD_SEL = ".v14-td-host,.v14-td-wrap";
  var EXCL_ANC = "#topbar,header,nav,#hud,.top-bar,#gamepad,#v14-tts-pill,#v14-tts-hud,#v14-tts-voice-ov,#v14-human-tts-ov,#menu-overlay,.v12-qswap-bar";
  var QUIZ_TXT_RE = /(?:とどめの一撃|とどめ|フィニッシュ|一撃チャンス|追い打ち|防御クイズ|ぼうぎょクイズ|採掘ポイント発見|テンポ最適化|今回は見送る|正解報酬|【単元】|【節】|まだ習ってない|目安\s*[:：]|どれですか|どれ？|正しいもの|まちがい)/;
  var FALLBACK_TXT_RE = /(?:とどめの一撃|とどめ.*クイズ|フィニッシュ|一撃チャンス|追い打ち|防御クイズ|ぼうぎょクイズ|採掘ポイント発見|テンポ最適化|今回は見送る|正解報酬|【単元】|【節】|ボーナス.*クイズ|レア.*クイズ)/;
  var TIMER_IDCLS_RE = /(?:^|[\s_-])(?:timer|countdown|clock|gauge|progress|meter|timeleft|time[-_]left|v12-tm)(?:$|[\s_-])|v14-tts|v12-qswap/i;
  var TIMER_ONLY_RE = /^(?:[⏱⏲⏳⏰]\s*)?(?:残り(?:時間)?|のこり(?:じかん)?|制限時間|せいげんじかん|TIME(?:R)?|タイム|あと)?\s*[:：]?\s*[0-9０-９]+(?:\.[0-9０-９]+)?\s*(?:秒|びょう|sec|s|%|％)?$/i;

  var MANUAL_READ_RE = /(?:読み上げ|よみあげ|ゆっくり|もう一度|もういちど|リプレイ|🔊|🐢|ためし聞き|試し聞き)/;
  var MANUAL_STOP_RE = /(?:停止|とめる|ストップ|🔇|\bOFF\b|オフ)/i;
  var SPELL_BTN_RE = /^(?:✨|🔮|💫|🌟)?(?:じゅもん|呪文)$/;
  var SWAP_BTN_RE = /^(?:🔄\s*)?(?:まだ習ってない|小1・4月の別の問題)/;
  var CLOSE_BTN_RE = /^(?:とじる|閉じる|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|つづける|今回は見送る|見送る|みおくる|スキップ|やめる|[×xX✕✖])$/;
  var ENTER_QUIZ_BTN_RE = /^(?:挑戦|ちょうせん)$/;
  var INTRO_ONLY_RE = /^(?:もんだい|問題|とどめの一撃(?:クイズ)?|とどめのいちげき(?:クイズ)?|フィニッシュ)$/;

  var activeQuizSig = "";
  var activeQuizCore = "";
  var activeQuizStartedAt = 0;
  var activeUtt = null;
  var activeReadingKey = "";
  var activeReadingEndAt = 0;
  var isUtteranceAlive = false;
  var lastUtteranceEndedAt = 0;
  var recentSpoken = []; // { key, quizSig, at }

  var lastChimeSig = "";
  var lastChimeAt = 0;
  var inChimeDepth = 0;

  var explicitCancelDepth = 0;
  var explicitCancelUntil = 0;
  var manualCancelUntil = 0;
  var pendingAutoCancel = false;
  var pendingCancelTimer = 0;
  var rawOrigCancel = null;
  var obsTimer = 0;

  function normKey(s) {
    return String(s == null ? "" : s)
      .replace(/(?:残り(?:時間)?|のこり(?:じかん)?|制限時間|せいげんじかん|TIME(?:R)?|タイム)\s*[:：]?\s*[0-9０-９]+(?:\.[0-9０-９]+)?\s*(?:秒|びょう|sec|s)/gi, " ")
      .replace(/(?:残り時間|のこりじかん|制限時間|せいげんじかん|TIME(?:R)?|タイム)\s*[:：]\s*[0-9０-９]+(?:\.[0-9０-９]+)?/gi, " ")
      .replace(/[⏱⏲⏳⏰]\s*[0-9０-９]+(?:\.[0-9０-９]+)?\s*(?:秒|びょう|sec|s)?/gi, " ")
      .replace(/あと\s*[0-9０-９]+(?:\.[0-9０-９]+)?\s*(?:秒|びょう|こ|個|問|もん)/g, " ")
      .replace(/(?:50:50|観客|オーディエンス|仲間|なかま|テレフォン|電話|ヒント)\s*[（(]\s*[0-9０-９]+\s*[）)]/g, " ")
      .replace(/\b\d{1,2}:\d{2}(?:\.\d+)?\b/g, " ")
      .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "")
      .replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "")
      .replace(/[\s\u3000、。,.!?！？「」『』（）()・:：\-−ー]+/g, "")
      .toLowerCase()
      .trim();
  }

  function makeSpokenKey(rawText, utt) {
    var k = normKey(rawText);
    if (!k) return "";
    // 「1. 〜」と「1ばん、〜」の表記揺れを同一扱い
    k = k.replace(/^([1-4])ばん/, "$1");
    var meta = (utt && utt._v14Meta) || {};
    if (meta.isChoice && typeof meta.choiceIndex === "number") {
      return "c" + meta.choiceIndex + ":" + k;
    }
    return k;
  }

  function isStopCtrlSuppressed() {
    try {
      if (typeof Q.isSuppressed === "function" && Q.isSuppressed()) return true;
    } catch (_) {}
    return false;
  }

  function isSelfHidden(el) {
    if (!el || el.nodeType !== 1 || el.hidden) return true;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.classList && (el.classList.contains("hidden") || el.classList.contains("closed"))) return true;
    if (el.style) {
      if (el.style.display === "none" || el.style.visibility === "hidden") return true;
      if (el.style.opacity !== "" && el.style.opacity != null && parseFloat(el.style.opacity) <= 0.01) return true;
    }
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs) {
        var op = parseFloat(cs.opacity == null || cs.opacity === "" ? "1" : cs.opacity);
        if (cs.display === "none" || cs.visibility === "hidden" || op <= 0.01) return true;
      }
    } catch (_) {}
    return false;
  }

  function isTreeVisible(el) {
    if (typeof document === "undefined" || !el || el.nodeType !== 1) return false;
    var cur = el;
    while (cur && cur !== document.documentElement) {
      if (cur === document.body) return true;
      if (!cur.parentNode) return false;
      if (isSelfHidden(cur)) return false;
      cur = cur.parentElement;
    }
    return cur === document.documentElement;
  }

  function isPartyBox(el) {
    var t = String((el && el.textContent) || "");
    return /HP\s*\d+\s*\/\s*\d+/.test(t) && /MP\s*\d+\s*\/\s*\d+/.test(t) && /ひP/.test(t);
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) {}
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function countNonSwapButtons(el) {
    if (!el || !el.querySelectorAll) return 0;
    var bs = el.querySelectorAll("button");
    var c = 0;
    for (var i = 0; i < bs.length; i++) {
      if (bs[i].closest && bs[i].closest(".v12-qswap-bar")) continue;
      c++;
    }
    return c;
  }

  function scoreQuizCandidate(el, txt) {
    var sc = 0;
    if (el.querySelector && el.querySelector(".v12-qswap-bar,.v14-td-host,.v14-td-wrap")) sc += 40;
    if (el.querySelector && el.querySelector("#v12-tm,#v12-pass")) sc += 25;
    if (/【単元】|【節】/.test(txt)) sc += 30;
    if (/正解報酬\s*[:：]/.test(txt)) sc += 25;
    if (/テンポ最適化|今回は見送る/.test(txt)) sc += 20;
    if (/とどめの一撃|フィニッシュ|一撃チャンス/.test(txt)) sc += 20;
    if (/[？?]|どれですか|どれ？|正しいもの|まちがい/.test(txt)) sc += 15;
    var nb = countNonSwapButtons(el);
    if (nb >= 4) sc += 30;
    else if (nb >= 2) sc += 15;
    // バナー（挑戦＋×のみ）はクイズ本体より低優先度にする
    if (nb <= 2 && txt.length <= 120 && /採掘ポイント発見/.test(txt) && !/【単元】|正解報酬/.test(txt)) {
      sc = 10;
    }
    return sc;
  }

  function findVisibleQuizRoot() {
    if (typeof document === "undefined" || !document.body || !document.querySelectorAll) return null;

    var directs = document.querySelectorAll(DIRECT_QUIZ_SEL);
    for (var i = 0; i < directs.length; i++) {
      var d = directs[i];
      if (!d || !isTreeVisible(d)) continue;
      if (d.closest && d.closest(EXCL_ANC)) continue;
      var dt = String(d.textContent || "").trim();
      if (dt.length >= 6) return d;
    }

    var tds = document.querySelectorAll(TD_SEL);
    for (var j = 0; j < tds.length; j++) {
      var td = tds[j];
      if (!td || !isTreeVisible(td)) continue;
      var cur = td;
      for (var up = 0; up < 3 && cur.parentElement; up++) {
        var par = cur.parentElement;
        if (par === document.body || par === document.documentElement || par.id === "battle-overlay" || isPartyBox(par)) break;
        if (String(par.textContent || "").length > 3600) break;
        cur = par;
      }
      return cur;
    }

    var sub = document.getElementById("battle-subpanel");
    if (sub && isTreeVisible(sub)) {
      var st = String(sub.textContent || "").trim();
      if (st.length >= 8 && QUIZ_TXT_RE.test(st)) return sub;
    }

    var all = document.querySelectorAll("div,section,aside,dialog,[role='dialog']");
    var best = null;
    var bestScore = -1;
    var bestBtns = 0;

    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (!el || el === document.body || el.id === "battle-overlay" || el.id === "menu-overlay") continue;
      if (el.classList && el.classList.contains("v12-qswap-bar")) continue;
      if (el.closest && el.closest(EXCL_ANC)) continue;
      if (!isTreeVisible(el)) continue;
      if (el.querySelector && el.querySelector("#game-canvas")) continue;
      var tx = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (tx.length < 8 || tx.length > 3600) continue;
      if (isPartyBox(el)) continue;
      if (!FALLBACK_TXT_RE.test(tx)) continue;

      var sc = scoreQuizCandidate(el, tx);
      var nb = countNonSwapButtons(el);

      if (!best) {
        best = el; bestScore = sc; bestBtns = nb;
      } else if (sc > bestScore) {
        best = el; bestScore = sc; bestBtns = nb;
      } else if (sc === bestScore && isInside(el, best)) {
        // 同じスコアなら、選択肢ボタンを失わない範囲でより内側のカードを選ぶ
        if (bestBtns < 2 || nb >= 2) {
          best = el; bestScore = sc; bestBtns = nb;
        }
      }
    }
    return best;
  }

  function extractStableText(root, skipButtons) {
    if (!root) return "";
    var parts = [];
    function walk(node, depth) {
      if (!node || depth > 14) return;
      if (node.nodeType === 3) {
        var v = String(node.nodeValue || node.textContent || "").trim();
        if (v && !TIMER_ONLY_RE.test(v)) parts.push(v);
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = String(node.tagName || "").toUpperCase();
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG" || tag === "CANVAS" || tag === "SELECT" || tag === "TEXTAREA" || tag === "INPUT") return;
      if (skipButtons && tag === "BUTTON") return;
      if (isSelfHidden(node)) return;
      var idc = String(node.id || "") + " " + String(node.className || "");
      if (TIMER_IDCLS_RE.test(idc)) return;
      var cnodes = node.childNodes;
      var kids = node.children;
      if (cnodes && cnodes.length > 0) {
        if (!kids || kids.length === 0) {
          var lt = String(node.textContent || "").replace(/\s+/g, " ").trim();
          if (!lt || TIMER_ONLY_RE.test(lt)) return;
        }
        for (var i = 0; i < cnodes.length; i++) walk(cnodes[i], depth + 1);
      } else if (kids && kids.length > 0) {
        if (node._text) {
          var ot = String(node._text).trim();
          if (ot && !TIMER_ONLY_RE.test(ot)) parts.push(ot);
        }
        for (var j = 0; j < kids.length; j++) walk(kids[j], depth + 1);
      } else {
        var t = String(node.textContent || "").replace(/\s+/g, " ").trim();
        if (t && !TIMER_ONLY_RE.test(t)) parts.push(t);
      }
    }
    walk(root, 0);
    return normKey(parts.join(" ")).slice(0, 260);
  }

  function getVisibleQuizInfo() {
    var root = findVisibleQuizRoot();
    if (!root) return { sig: "", core: "" };
    return {
      sig: extractStableText(root, false),
      core: extractStableText(root, true)
    };
  }

  function clearPendingCancelTimer() {
    if (pendingCancelTimer) {
      try { clearTimeout(pendingCancelTimer); } catch (_) {}
      pendingCancelTimer = 0;
    }
  }

  function resetDedupMemory() {
    recentSpoken = [];
    lastChimeSig = "";
    activeReadingKey = "";
  }

  function clearSessionMemory() {
    activeQuizSig = "";
    activeQuizCore = "";
    activeQuizStartedAt = 0;
    resetDedupMemory();
  }

  function doRealCancel() {
    clearPendingCancelTimer();
    pendingAutoCancel = false;
    isUtteranceAlive = false;
    activeUtt = null;
    activeReadingEndAt = 0;
    if (typeof rawOrigCancel === "function") {
      try { rawOrigCancel(); } catch (_) {}
    }
  }

  function refreshQuizState() {
    var now = Date.now();
    if (isUtteranceAlive && activeReadingEndAt > 0 && now > activeReadingEndAt) {
      isUtteranceAlive = false;
      activeUtt = null;
    }
    var info = getVisibleQuizInfo();
    var cur = info.sig;
    var curCore = info.core;

    if (cur && cur !== activeQuizSig) {
      // 50:50 等で選択肢ボタンだけ隠れた場合（問題文などの非ボタン本文が一致）は同一クイズ扱い
      if (activeQuizSig && curCore.length >= 14 && curCore === activeQuizCore) {
        var oldSig = activeQuizSig;
        activeQuizSig = cur;
        for (var i = 0; i < recentSpoken.length; i++) {
          if (recentSpoken[i].quizSig === oldSig) recentSpoken[i].quizSig = cur;
        }
        if (lastChimeSig === oldSig) lastChimeSig = cur;
        return { sig: cur, changed: false, closed: false };
      }
      activeQuizSig = cur;
      activeQuizCore = curCore;
      activeQuizStartedAt = now;
      resetDedupMemory();
      return { sig: cur, changed: true, closed: false };
    }
    if (!cur && activeQuizSig) {
      clearSessionMemory();
      if (pendingAutoCancel) doRealCancel();
      return { sig: "", changed: true, closed: true };
    }
    return { sig: cur, changed: false, closed: false };
  }

  function isSpeakingNow() {
    var now = Date.now();
    if (isUtteranceAlive && (activeReadingEndAt === 0 || now <= activeReadingEndAt)) return true;
    try {
      var ss = window.speechSynthesis;
      if (ss && (ss.speaking || ss.pending)) return true;
    } catch (_) {}
    return false;
  }

  function shouldHoldAutoCancel() {
    var now = Date.now();
    if (explicitCancelDepth > 0 || now < explicitCancelUntil || now < manualCancelUntil) return false;
    if (isStopCtrlSuppressed()) {
      clearSessionMemory();
      return false;
    }
    var st = refreshQuizState();
    if (st.closed || st.changed) return false;
    var spk = isSpeakingNow();
    var inGap = lastUtteranceEndedAt > 0 && (now - lastUtteranceEndedAt) < QUEUE_GAP_MS;
    var justOpened = !!activeQuizSig && activeQuizStartedAt > 0 && (now - activeQuizStartedAt) < 1800;
    if (st.sig && st.sig === activeQuizSig) {
      return spk || inGap || justOpened;
    }
    return spk;
  }

  function markPendingAutoCancel() {
    pendingAutoCancel = true;
    clearPendingCancelTimer();
    pendingCancelTimer = setTimeout(function () {
      pendingCancelTimer = 0;
      if (!pendingAutoCancel) return;
      if (isStopCtrlSuppressed()) {
        clearSessionMemory();
        doRealCancel();
        return;
      }
      var st = refreshQuizState();
      if (st.closed || st.changed || !st.sig) {
        if (!isSpeakingNow() || st.closed || st.changed) {
          doRealCancel();
        }
      } else {
        // 同じポップアップが表示中なので自動キャンセルを破棄して読み上げを継続
        pendingAutoCancel = false;
      }
    }, 280);
    if (pendingCancelTimer && pendingCancelTimer.unref) pendingCancelTimer.unref();
  }

  function pruneRecent(now) {
    for (var i = recentSpoken.length - 1; i >= 0; i--) {
      var r = recentSpoken[i];
      var ttl = (activeQuizSig && r.quizSig === activeQuizSig) ? SAME_QUIZ_DEDUP_MS : FALLBACK_DEDUP_MS;
      if (now - r.at > ttl) recentSpoken.splice(i, 1);
    }
  }

  function isDuplicateKey(key, now) {
    if (!key) return false;
    pruneRecent(now);
    if (isSpeakingNow() && activeReadingKey === key) return true;
    if (isSpeakingNow() && INTRO_ONLY_RE.test(key) && recentSpoken.length > 0) return true;
    for (var i = 0; i < recentSpoken.length; i++) {
      var r = recentSpoken[i];
      if (r.key !== key) continue;
      if (activeQuizSig && r.quizSig === activeQuizSig && (now - r.at) < SAME_QUIZ_DEDUP_MS) return true;
      if (!activeQuizSig && (now - r.at) < FALLBACK_DEDUP_MS) return true;
    }
    return false;
  }

  function recordSpoken(key, now) {
    if (!key) return;
    for (var i = 0; i < recentSpoken.length; i++) {
      if (recentSpoken[i].key === key && recentSpoken[i].quizSig === activeQuizSig) {
        recentSpoken[i].at = now;
        return;
      }
    }
    recentSpoken.push({ key: key, quizSig: activeQuizSig, at: now });
    if (recentSpoken.length > 32) recentSpoken.shift();
  }

  function allowManualAction(ms) {
    explicitCancelUntil = 0;
    manualCancelUntil = Date.now() + (typeof ms === "number" && ms > 0 ? ms : 450);
    resetDedupMemory();
  }

  function allowStopAction(ms) {
    manualCancelUntil = 0;
    explicitCancelUntil = Date.now() + (typeof ms === "number" && ms > 0 ? ms : 400);
    clearSessionMemory();
  }

  function isManualReadBtn(btn) {
    if (!btn) return false;
    var cls = String(btn.className || "");
    var txt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    var ttl = String(btn.title || "") + " " + String((btn.getAttribute && btn.getAttribute("aria-label")) || "");
    if (MANUAL_STOP_RE.test(txt)) return false;
    if (/\bv14-td-lisbtn\b/.test(cls)) return true;
    return MANUAL_READ_RE.test(txt + " " + ttl);
  }

  function wrapSpeechSynthesis() {
    var ss = window.speechSynthesis;
    if (!ss || ss._v14RepeatGuardedV2) return;

    if (typeof ss.cancel === "function") {
      rawOrigCancel = ss.cancel.bind(ss);
      var wrappedCancel = function () {
        if (shouldHoldAutoCancel()) {
          markPendingAutoCancel();
          return;
        }
        return doRealCancel();
      };
      try {
        ss.cancel = wrappedCancel;
      } catch (_) {
        try { Object.defineProperty(ss, "cancel", { value: wrappedCancel, configurable: true, writable: true }); } catch (__) {}
      }
    }

    if (typeof ss.speak === "function") {
      var prevSpeak = ss.speak.bind(ss);
      var wrappedSpeak = function (utt) {
        if (!utt) return;
        var meta = utt._v14Meta || {};
        var isSample = !!meta.isSample;
        var isExplicitManual = !!(isSample || meta.isListenManual || meta.isManual);

        if (!isExplicitManual && SL.V14SpellTtsGuard && typeof SL.V14SpellTtsGuard.isBlocked === "function") {
          try { if (SL.V14SpellTtsGuard.isBlocked()) return; } catch (_) {}
        }

        var now = Date.now();
        refreshQuizState();
        var rawTxt = String(utt.text || "").trim();
        var key = makeSpokenKey(rawTxt, utt);

        if (!isSample && isDuplicateKey(key, now)) {
          clearPendingCancelTimer();
          pendingAutoCancel = false;
          return;
        }

        if (pendingAutoCancel) {
          doRealCancel();
        }

        if (manualCancelUntil > 0 && now < manualCancelUntil) {
          manualCancelUntil = 0;
        }

        var prevUtt = activeUtt;
        var prevAlive = isUtteranceAlive;
        var prevKey = activeReadingKey;
        var prevEndAt = activeReadingEndAt;
        var endedSync = false;

        var origEnd = utt.onend;
        var origErr = utt.onerror;
        var markDone = function () {
          endedSync = true;
          if (activeUtt === utt) {
            isUtteranceAlive = false;
            activeUtt = null;
            activeReadingEndAt = 0;
            lastUtteranceEndedAt = Date.now();
          }
        };
        utt.onend = function (ev) {
          markDone();
          if (typeof origEnd === "function") return origEnd.call(this, ev);
        };
        utt.onerror = function (ev) {
          markDone();
          if (typeof origErr === "function") return origErr.call(this, ev);
        };

        var rate = (typeof utt.rate === "number" && isFinite(utt.rate) && utt.rate > 0) ? utt.rate : 1.0;
        var estDur = Math.min(26000, Math.max(3500, Math.round(rawTxt.length * 420 / Math.max(0.5, rate)) + 2000));
        activeUtt = utt;
        activeReadingKey = key;
        if (prevAlive && prevEndAt > now) {
          activeReadingEndAt = Math.min(now + 55000, prevEndAt + estDur);
        } else {
          activeReadingEndAt = now + estDur;
        }
        isUtteranceAlive = true;

        var ret = prevSpeak(utt);

        if (ss._v14CleanWrapped && !utt._v14Applied && !endedSync) {
          activeUtt = prevUtt;
          isUtteranceAlive = prevAlive;
          activeReadingKey = prevKey;
          activeReadingEndAt = prevEndAt;
          return ret;
        }

        if (!isSample) {
          recordSpoken(key, now);
          if (!activeQuizSig && key.length >= 12 && prevKey && prevKey !== key && !INTRO_ONLY_RE.test(key) && !/^[1-4]/.test(key)) {
            recentSpoken = [{ key: key, quizSig: "", at: now }];
          }
        }
        return ret;
      };
      try {
        ss.speak = wrappedSpeak;
        ss._v14RepeatGuardedV2 = true;
      } catch (_) {
        try {
          Object.defineProperty(ss, "speak", { value: wrappedSpeak, configurable: true, writable: true });
          ss._v14RepeatGuardedV2 = true;
        } catch (__) {}
      }
    }
  }

  function wrapQuizTtsApi() {
    if (typeof Q.allowManualRead === "function" && !Q.allowManualRead._v14RepeatV2) {
      var origAllow = Q.allowManualRead;
      var wAllow = function () {
        allowManualAction(450);
        return origAllow.apply(this, arguments);
      };
      wAllow._v14RepeatV2 = true;
      Q.allowManualRead = wAllow;
    }

    if (typeof Q.stopAll === "function" && !Q.stopAll._v14RepeatV2) {
      var origStopAll = Q.stopAll;
      var wStopAll = function (suppressMs) {
        var isTimedStop = (suppressMs === undefined) || (typeof suppressMs === "number" && isFinite(suppressMs) && suppressMs > 0);
        if (isTimedStop) {
          var hold = (typeof suppressMs === "number" && suppressMs > 0) ? Math.min(suppressMs, 350) : 300;
          allowStopAction(hold);
          explicitCancelDepth++;
          try {
            return origStopAll.apply(this, arguments);
          } finally {
            explicitCancelDepth--;
          }
        }
        if (shouldHoldAutoCancel()) {
          markPendingAutoCancel();
          return;
        }
        explicitCancelDepth++;
        try {
          return origStopAll.apply(this, arguments);
        } finally {
          explicitCancelDepth--;
        }
      };
      wStopAll._v14RepeatV2 = true;
      Q.stopAll = wStopAll;
    }

    if (typeof Q.forceStop === "function" && !Q.forceStop._v14RepeatV2) {
      var origForce = Q.forceStop;
      var wForce = function () {
        if (shouldHoldAutoCancel()) {
          markPendingAutoCancel();
          return;
        }
        explicitCancelDepth++;
        try {
          return origForce.apply(this, arguments);
        } finally {
          explicitCancelDepth--;
        }
      };
      wForce._v14RepeatV2 = true;
      Q.forceStop = wForce;
    }

    ["triggerChime", "playJaJajan", "playChimeNow"].forEach(function (name) {
      var orig = Q[name];
      if (typeof orig !== "function" || orig._v14RepeatChimeV2) return;
      var wChime = function (force) {
        if (inChimeDepth > 0) return orig.apply(this, arguments);
        if (!force) {
          var st = refreshQuizState();
          var now = Date.now();
          if (st.sig && st.sig === lastChimeSig && (now - lastChimeAt) < CHIME_DEDUP_MS) return 0;
          if (isSpeakingNow() && (now - lastChimeAt) < 12000) return 0;
          if (st.sig) lastChimeSig = st.sig;
          lastChimeAt = now;
        } else {
          lastChimeAt = Date.now();
        }
        inChimeDepth++;
        try {
          return orig.apply(this, arguments);
        } finally {
          inChimeDepth--;
        }
      };
      wChime._v14RepeatChimeV2 = true;
      Q[name] = wChime;
    });
  }

  function bindDomEvents() {
    if (typeof document === "undefined" || !document.addEventListener || document._v14RepeatGuardV2Bound) return;
    document._v14RepeatGuardV2Bound = true;

    var onUserBtn = function (ev) {
      var t = ev && ev.target;
      var btn = t && t.closest ? t.closest("button,[role='button']") : null;
      if (!btn || btn.disabled) return;
      if (isManualReadBtn(btn)) {
        allowManualAction(450);
        return;
      }
      var txt = String(btn.textContent || "").replace(/\s+/g, "").trim();
      if (
        MANUAL_STOP_RE.test(txt) ||
        SPELL_BTN_RE.test(txt) ||
        SWAP_BTN_RE.test(txt) ||
        CLOSE_BTN_RE.test(txt) ||
        ENTER_QUIZ_BTN_RE.test(txt) ||
        (btn.classList && btn.classList.contains("v12-qswap-btn"))
      ) {
        allowStopAction(400);
      }
    };
    document.addEventListener("pointerdown", onUserBtn, true);
    document.addEventListener("click", onUserBtn, true);

    if (typeof MutationObserver === "function" && document.body) {
      var mo = new MutationObserver(function () {
        if (obsTimer || !activeQuizSig) return;
        obsTimer = setTimeout(function () {
          obsTimer = 0;
          refreshQuizState();
        }, 120);
        if (obsTimer && obsTimer.unref) obsTimer.unref();
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
    }
  }

  function init() {
    wrapSpeechSynthesis();
    wrapQuizTtsApi();
    bindDomEvents();
  }

  SL.V14TtsRepeatGuard = {
    _ver: 3,
    normKey: normKey,
    refreshQuizState: refreshQuizState,
    allowManualAction: allowManualAction,
    allowStopAction: allowStopAction,
    reset: function () {
      isUtteranceAlive = false;
      activeUtt = null;
      activeReadingEndAt = 0;
      lastUtteranceEndedAt = 0;
      clearSessionMemory();
    },
    getState: function () {
      return {
        activeQuizSig: activeQuizSig,
        activeQuizCore: activeQuizCore,
        isUtteranceAlive: isUtteranceAlive,
        activeReadingEndAt: activeReadingEndAt,
        recentCount: recentSpoken.length,
        pendingAutoCancel: pendingAutoCancel
      };
    }
  };

  init();
  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
/* V14_TTS_REPEAT_GUARD_END */
