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
      var cand=m[0].trim();if(!isRealEnglish(cand))continue;/*V14_HUMAN_UNIT*/if(SL.V14HumanTTS&&SL.V14HumanTTS.isJpInlineAscii&&SL.V14HumanTTS.isJpInlineAscii(cand))continue;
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
        pTimer=setTimeout(next,/*V14_HUMAN_GAP*/(SL.V14HumanTTS&&SL.V14HumanTTS.calcGap?SL.V14HumanTTS.calcGap(it,cfg.rate):Math.max(20,Math.round((it.gap||80)/Math.max(0.9,cfg.rate)))));
      };
      u.onend=adv;u.onerror=adv;
      sTimer=setTimeout(adv,Math.max(2600,Math.round((it.text.length*(useEn?130:270))/Math.max(0.8,u.rate))+2800));
      try{if(window.speechSynthesis.paused)window.speechSynthesis.resume();/*V14_HUMAN_META*/u._v14Meta={isIntro:!!it.isIntro,isChoice:!!it.btn,baseRate:cfg.rate};window.speechSynthesis.speak(u);}catch(_){adv();}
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

/* V14_TTS_FORCESTOP_START */
(function(){
  var _a = SL.V14QuizTTS = SL.V14QuizTTS || {};
  _a.forceStop = function(){
    try{ if(typeof runId === "number") runId++; }catch(_){}
    try{ if(typeof pTimer !== "undefined" && pTimer){ clearTimeout(pTimer); pTimer = 0; } }catch(_){}
    try{ if(typeof sTimer !== "undefined" && sTimer){ clearTimeout(sTimer); sTimer = 0; } }catch(_){}
    try{ if(typeof speaking !== "undefined") speaking = false; }catch(_){}
    try{ if(typeof curUtt !== "undefined") curUtt = null; }catch(_){}
    try{ if(typeof clearHi === "function") clearHi(); }catch(_){}
    try{ if(typeof updatePill === "function") updatePill(); }catch(_){}
    try{ if(typeof window !== "undefined" && window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); }catch(_){}
  };
})();
/* V14_TTS_FORCESTOP_END */
})();

/* V14_HUMAN_TTS_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14HumanTTS && SL.V14HumanTTS._ver === 1) return;

  var STORE_KEY = "sl_v14_human_tts_v1";
  var STYLE_ID = "v14-human-tts-style";
  var MODAL_ID = "v14-human-tts-ov";

  var hcfg = {
    jaVoiceURI: "auto",
    enVoiceURI: "auto",
    naturalize: true
  };
  try {
    if (typeof localStorage !== "undefined") {
      var raw = localStorage.getItem(STORE_KEY);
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
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORE_KEY, JSON.stringify(hcfg));
      }
    } catch (_) {}
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 日本語文中で英語話者へ切り替えると不自然な単位・略語
  var JP_INLINE_ASCII_RE = /^(?:cm|mm|km|nm|um|kg|mg|dl|ml|kl|hz|khz|mhz|ghz|kb|mb|gb|tb|pa|hpa|kcal|cal|kw|mw|db|ph|co2|o2|h2|n2|h2o|nacl|hcl|naoh|dna|rna|atp|ai|it|pc|tv|cd|dvd|usb|cpu|gpu|os|sns|url|qr|gps|wifi|wi-fi|sdgs|un|eu|gdp|gnp|jica|unicef|unesco|who|ok|ng|no\.?\d*|stage\s*\d*|lv\.?\d*|hp|mp|exp|bgm|se|rpg|[a-z](?:\d)?|[a-z]-[a-z])$/i;

  function isJpInlineAscii(token) {
    var t = String(token || "").replace(/[.,!?()'"\[\]:;]+/g, "").trim();
    if (!t) return true;
    return JP_INLINE_ASCII_RE.test(t);
  }

  // 音声品質スコアリング（AIニューラル音声を最優先）
  var NOVELTY_RE = /\b(espeak|festival|flite|eloquence|albert|bahh|bells|boing|bubbles|cellos|deranged|good news|bad news|hysterical|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|reed|shelley|grandma|grandpa|sandy|flo|rocko|eddy|compact)\b/i;

  function scoreVoice(v, targetLang) {
    if (!v) return -999;
    var lang = String(v.lang || "").toLowerCase();
    var name = String(v.name || "");
    var nl = name.toLowerCase();
    var isJa = targetLang === "ja";

    if (isJa) {
      if (lang.indexOf("ja") !== 0 && !/japan|日本|nanami|keita|shiori|aoi|daichi|mayu|naoki|kyoko|o-ren|hattori|otoya|haruka|ayumi|ichiro|sayaka/i.test(name)) {
        return -999;
      }
    } else {
      if (lang.indexOf("en") !== 0) return -999;
    }

    var sc = 40;
    if (NOVELTY_RE.test(name)) sc -= 90;

    var isNatural = /natural|neural|wavenet|studio|journey|chirp/i.test(name);
    var isOnline = /online/i.test(name) || v.localService === false;

    if (isJa) {
      if (/nanami/i.test(name) && isNatural) sc = 134;
      else if (/shiori|mayu|aoi/i.test(name) && isNatural) sc = 126;
      else if (/keita|daichi|naoki/i.test(name) && isNatural) sc = 124;
      else if (isNatural) sc = 116;
      else if (/siri/i.test(name)) sc = 118;
      else if (/premium|プレミアム/i.test(name)) sc = 112;
      else if (/google/i.test(name) && /日本|ja/i.test(name + " " + lang)) sc = isOnline ? 110 : 94;
      else if (/enhanced|拡張|高品質/i.test(name)) sc = 104;
      else if (/nanami|keita/i.test(name)) sc = 86;
      else if (/kyoko/i.test(name)) sc = 78;
      else if (/o-ren|hattori|otoya/i.test(name)) sc = 74;
      else if (/samsung/i.test(name)) sc = 70;
      else if (/haruka/i.test(name)) sc = 46;
      else if (/ayumi/i.test(name)) sc = 43;
      else if (/sayaka/i.test(name)) sc = 41;
      else if (/ichiro/i.test(name)) sc = 38;

      if (isOnline && sc > 0 && sc < 120 && !NOVELTY_RE.test(name)) sc += 8;
      if (v.default && sc > 0) sc += 1;
    } else {
      if (/(aria|jenny|ava|emma|sonia|andrew|guy)/i.test(name) && isNatural) sc = 130;
      else if (isNatural) sc = 115;
      else if (/siri/i.test(name)) sc = 116;
      else if (/premium/i.test(name)) sc = 110;
      else if (/google us english/i.test(nl)) sc = 108;
      else if (/google uk english female/i.test(nl)) sc = 104;
      else if (/google/i.test(nl)) sc = isOnline ? 98 : 88;
      else if (/enhanced/i.test(name)) sc = 102;
      else if (/(samantha|ava|allison|alex|daniel|karen|serena|moira)/i.test(name)) sc = 76;
      else if (/(zira|david|mark|hazel|george)/i.test(name)) sc = 42;

      if (lang === "en-us") sc += 5;
      else if (lang === "en-gb") sc += 2;
      if (isOnline && sc > 0 && sc < 120 && !NOVELTY_RE.test(name)) sc += 6;
    }
    return sc;
  }

  function qualityInfo(v, targetLang) {
    var sc = scoreVoice(v, targetLang);
    if (sc >= 96) return { id: "neural", badge: "✨ AI自然音声", short: "AI自然", isNeural: true, score: sc };
    if (sc >= 66) return { id: "good", badge: "👍 標準（自然め）", short: "標準", isNeural: false, score: sc };
    return { id: "legacy", badge: "⚠️ 機械音声", short: "機械", isNeural: false, score: sc };
  }

  function getAllVoices() {
    try {
      if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== "function") return [];
      var list = window.speechSynthesis.getVoices();
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function listRankedVoices(targetLang) {
    var list = getAllVoices();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      var sc = scoreVoice(v, targetLang);
      if (sc > -500) out.push({ voice: v, score: sc, info: qualityInfo(v, targetLang) });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  function voiceKey(v) {
    return String((v && (v.voiceURI || v.name)) || "");
  }

  function pickVoice(targetLang) {
    var isJa = targetLang === "ja";
    var ranked = listRankedVoices(isJa ? "ja" : "en");
    if (!ranked.length) return null;
    var pref = isJa ? hcfg.jaVoiceURI : hcfg.enVoiceURI;
    if (pref && pref !== "auto") {
      for (var i = 0; i < ranked.length; i++) {
        if (voiceKey(ranked[i].voice) === pref || ranked[i].voice.name === pref) {
          return ranked[i].voice;
        }
      }
    }
    return ranked[0].voice;
  }

  // 日本語テキストを人間が読む自然な表記へ整形
  var JA_CH = "[\\u3040-\\u309f\\u30a0-\\u30ff\\u4e00-\\u9fff\\u3005\\u30fc]";
  var JA_PK = "[\\u3040-\\u309f\\u30a0-\\u30ff\\u4e00-\\u9fff\\u3005\\u30fc、。！？「」『』（）]";
  var RE_JA_JA = new RegExp("(" + JA_PK + ")[ \\t\\u3000]+(" + JA_PK + ")", "g");
  var RE_JA_NUM = new RegExp("(" + JA_CH + ")[ \\t\\u3000]+([0-9０-９])", "g");
  var RE_NUM_JA = new RegExp("([0-9０-９])[ \\t\\u3000]+(" + JA_CH + ")", "g");
  var RE_JA_SL_JA = new RegExp("(" + JA_CH + ")\\s*[／/]\\s*(" + JA_CH + ")", "g");

  function humanizeJapanese(text, meta) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return "";

    // 1. 改行・装飾絵文字・見出し記号
    s = s.replace(/\r?\n+/g, "。");
    s = s.replace(/⭕/g, "まる").replace(/❌/g, "ばつ");
    s = s.replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "");
    s = s.replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "");
    s = s.replace(/[▶▸►◆◇■●◎▲△▼▽]/g, "");
    s = s.replace(/【([^】]{1,28})】/g, "$1。");

    // 2. 選択肢の先頭丸数字
    s = s.replace(/^\s*①\s*/, "1ばん、")
         .replace(/^\s*②\s*/, "2ばん、")
         .replace(/^\s*③\s*/, "3ばん、")
         .replace(/^\s*④\s*/, "4ばん、");
    if (meta && meta.isChoice) {
      s = s.replace(/^\s*([1-4])\s*[.．)）:：]\s*/, "$1ばん、");
    }

    // 3. 空欄・穴埋め記号
    s = s.replace(/[（(]\s*[ \s＿_・…]+\s*[）)]/g, "、かっこ、")
         .replace(/[\[［]\s*[ \s＿_・…]+\s*[\]］]/g, "、しかく、")
         .replace(/[（(]\s*[？?]\s*[）)]/g, "、かっこ、")
         .replace(/[＿_]{2,}/g, "、くうらん、")
         .replace(/□+/g, "しかく");

    // 4. ○×の自然な読み
    s = s.replace(/○×|◯×/g, "まるばつ")
         .replace(/[（(]\s*[○◯]\s*[）)]/g, "、まる、")
         .replace(/[（(]\s*×\s*[）)]/g, "、ばつ、")
         .replace(/「\s*[○◯]\s*」/g, "「まる」")
         .replace(/「\s*×\s*」/g, "「ばつ」");

    // 5. 単位・記号
    s = s.replace(/(^|[^A-Za-z])km(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうキロメートル")
         .replace(/(^|[^A-Za-z])cm(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうセンチメートル")
         .replace(/(^|[^A-Za-z])mm(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうミリメートル")
         .replace(/(^|[^A-Za-z])m(?:²|2)(?![A-Za-z0-9])/gi, "$1へいほうメートル")
         .replace(/(^|[^A-Za-z])cm(?:³|3)(?![A-Za-z0-9])/gi, "$1りっぽうセンチメートル")
         .replace(/(^|[^A-Za-z])m(?:³|3)(?![A-Za-z0-9])/gi, "$1りっぽうメートル")
         .replace(/℃/g, "ど")
         .replace(/([0-9０-９])\s*°/g, "$1ど")
         .replace(/([0-9０-９])\s*[%％]/g, "$1パーセント");

    // 6. 矢印・スラッシュ・分数・四則演算
    s = s.replace(/\s*[→⇒➡➜]\s*/g, "、つぎに、")
         .replace(/\s*[↔⇔]\s*/g, "、および、");

    // 日付 (2026/12/7) を避けて分数のみ変換
    s = s.replace(/(^|[^0-9\/])(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9\/])/g, function (_, pre, num, den) {
      if (Number(den) === 0) return pre + num + "/" + den;
      return pre + den + "ぶんの" + num;
    });
    s = s.replace(RE_JA_SL_JA, "$1、$2");

    s = s.replace(/≠/g, "ノットイコール")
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

    // 7. わかち書きスペースを詰めて滑らかに（英語の単語間スペースは維持）
    for (var pass = 0; pass < 8; pass++) {
      var prev = s;
      s = s.replace(RE_JA_JA, "$1$2");
      s = s.replace(RE_JA_NUM, "$1$2");
      s = s.replace(RE_NUM_JA, "$1$2");
      if (s === prev) break;
    }

    // 8. 句読点・空白の整理
    s = s.replace(/[ \t\u3000]{2,}/g, " ")
         .replace(/、{2,}/g, "、")
         .replace(/。{2,}/g, "。")
         .replace(/、([。！？!?」』）)])/g, "$1")
         .replace(/([「『（(])、/g, "$1")
         .replace(/^[、。]+/, "")
         .trim();

    return s;
  }

  function humanizeEnglish(text) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return "";
    s = s.replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "")
         .replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "")
         .replace(/\s*_{2,}\s*/g, " ... blank ... ")
         .replace(/\s+/g, " ")
         .trim();
    return s;
  }

  // 自然な呼吸ポーズ（ms）
  function calcGap(item, rate) {
    var r = clamp(Number(rate) || 1.15, 0.9, 1.35);
    var t = String((item && item.text) || "").trim();
    if (item && item.isIntro) return Math.round(280 / r);
    if (/[。！？!?]$/.test(t)) return Math.round(310 / r);
    if (item && item.btn) return Math.round(230 / r);
    if (/[、，]$/.test(t)) return Math.round(145 / r);
    return Math.max(85, Math.round(((item && item.gap) || 110) / r));
  }

  var choiceStep = 0;

  function applyToUtterance(utt) {
    if (!utt || utt._v14Humanized) return utt;
    utt._v14Humanized = true;

    var rawText = String(utt.text || "");
    var langStr = String(utt.lang || "").toLowerCase();
    var hasJa = /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/.test(rawText);
    var isEn = !hasJa && (langStr.indexOf("en") === 0 || /^[A-Za-z0-9\s.,!?'"()\-:;\/]+$/.test(rawText.trim()));
    var targetLang = isEn ? "en" : "ja";

    var meta = utt._v14Meta || {};
    var isIntro = !!meta.isIntro || /^もんだい[！!]?$/.test(rawText.trim());

    // 1. 最も自然な音声を割り当て
    var bestV = pickVoice(targetLang);
    if (bestV) {
      try {
        utt.voice = bestV;
        utt.lang = bestV.lang || (isEn ? "en-US" : "ja-JP");
      } catch (_) {}
    } else if (!utt.lang) {
      utt.lang = isEn ? "en-US" : "ja-JP";
    }

    if (!hcfg.naturalize) return utt;

    // 2. 読み上げテキストの人間化
    var nextText = isEn ? humanizeEnglish(rawText) : humanizeJapanese(rawText, meta);
    if (nextText) {
      try { utt.text = nextText; } catch (_) {}
    }

    // 3. 声質に応じた自然な抑揚・スピード調整
    var qInfo = bestV ? qualityInfo(bestV, targetLang) : { isNeural: false };
    var baseRate = (typeof meta.baseRate === "number" && isFinite(meta.baseRate))
      ? meta.baseRate
      : (typeof utt.rate === "number" && utt.rate > 0 ? utt.rate : 1.15);

    try {
      if (qInfo.isNeural) {
        // AIニューラル音声は pitch=1.0 が最も人間的（いじると金属音になりやすい）
        utt.pitch = 1.0;
        if (meta.isListen) {
          utt.rate = clamp(baseRate, 0.7, 1.35);
        } else if (isEn) {
          utt.rate = +clamp(baseRate * 0.88, 0.78, 1.32).toFixed(2);
        } else if (isIntro) {
          utt.rate = +clamp(baseRate * 0.98, 0.85, 1.42).toFixed(2);
        } else if (meta.isChoice) {
          utt.rate = +clamp(baseRate * 0.96, 0.82, 1.40).toFixed(2);
        } else {
          utt.rate = +clamp(baseRate * 0.99, 0.82, 1.42).toFixed(2);
        }
      } else {
        // 標準・旧来OS音声は過度な高ピッチを抑え、文種別にごく控えめな抑揚を付与
        var isQ = /[？?]$/.test(nextText) || /か[。！!]?$/.test(nextText);
        if (meta.isListen) {
          utt.pitch = 1.0;
          utt.rate = clamp(baseRate, 0.7, 1.35);
        } else if (isEn) {
          utt.pitch = 1.0;
          utt.rate = +clamp(baseRate * 0.88, 0.78, 1.32).toFixed(2);
        } else if (isIntro) {
          utt.pitch = 1.05;
          utt.rate = +clamp(baseRate * 0.97, 0.85, 1.40).toFixed(2);
        } else if (meta.isChoice) {
          var micro = [0.99, 1.01, 0.98, 1.02][choiceStep++ % 4];
          utt.pitch = micro;
          utt.rate = +clamp(baseRate * 0.96, 0.82, 1.38).toFixed(2);
        } else if (isQ) {
          utt.pitch = 1.03;
          utt.rate = +clamp(baseRate * 0.97, 0.82, 1.38).toFixed(2);
        } else {
          utt.pitch = 0.99;
          utt.rate = +clamp(baseRate * 0.98, 0.82, 1.40).toFixed(2);
        }
      }
      utt.volume = 1.0;
    } catch (_) {}

    return utt;
  }

  // speechSynthesis.speak を安全にラップ（全クイズ・リスニング共通適用）
  function wrapSpeechSynthesis() {
    var ss = window.speechSynthesis;
    if (!ss || typeof ss.speak !== "function" || ss._v14HumanWrapped) return false;
    var origSpeak = ss.speak.bind(ss);
    var wrapped = function (utt) {/*V14_TTS_SUPP_CHK_S*/try{var _hm=utt&&utt._v14Meta;if(_hm&&(_hm.isSample||_hm.isListenManual)){if(SL.V14HumanTTS)SL.V14HumanTTS._suppressUntil=0;}else if(SL.V14HumanTTS&&SL.V14HumanTTS._suppressUntil&&Date.now()<SL.V14HumanTTS._suppressUntil){return;}}catch(_){}/*V14_TTS_SUPP_CHK_E*/
      try { applyToUtterance(utt); } catch (_) {}
      return origSpeak(utt);
    };
    try {
      ss.speak = wrapped;
      ss._v14HumanWrapped = true;
      return true;
    } catch (_) {
      try {
        Object.defineProperty(ss, "speak", { value: wrapped, configurable: true, writable: true });
        ss._v14HumanWrapped = true;
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  // -------------------------------------------------------
  // 声の選択＆試し聞きモーダル UI
  // -------------------------------------------------------
  function injectStyle() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".v14-ht-btn{display:inline-flex;align-items:center;gap:3px;min-height:28px;padding:2px 8px;border-radius:8px;border:1px solid rgba(125,211,252,0.65);background:rgba(12,74,110,0.85);color:#e0f2fe;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;touch-action:manipulation;}",
      ".v14-ht-btn:hover{filter:brightness(1.14);border-color:#fde047;}",
      ".v14-ht-ov{position:fixed;inset:0;z-index:2147483200;background:rgba(2,6,23,0.78);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;}",
      ".v14-ht-box{width:min(460px,96vw);max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #38bdf8;border-radius:14px;padding:14px 16px;color:#f1f5f9;font:600 13px/1.45 system-ui,sans-serif;box-shadow:0 18px 46px rgba(0,0,0,0.75);display:flex;flex-direction:column;gap:10px;}",
      ".v14-ht-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(148,163,184,0.3);padding-bottom:8px;}",
      ".v14-ht-ttl{font-size:15px;font-weight:900;color:#bae6fd;}",
      ".v14-ht-close{padding:4px 10px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;font-weight:800;cursor:pointer;}",
      ".v14-ht-lbl{font-size:12px;font-weight:800;color:#fde68a;margin-bottom:3px;display:block;}",
      ".v14-ht-sel{width:100%;padding:8px 10px;border-radius:9px;border:1.5px solid #475569;background:#020617;color:#f8fafc;font-size:12.5px;font-weight:700;}",
      ".v14-ht-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".v14-ht-act{padding:7px 12px;border-radius:9px;border:1.5px solid #38bdf8;background:#0369a1;color:#fff;font-size:12px;font-weight:800;cursor:pointer;}",
      ".v14-ht-act.sub{background:#1e293b;border-color:#64748b;color:#e2e8f0;}",
      ".v14-ht-tip{padding:8px 10px;border-radius:9px;background:rgba(120,53,15,0.35);border:1px solid rgba(251,191,36,0.55);color:#fef3c7;font-size:11.5px;line-height:1.5;}",
      ".v14-ht-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:900;background:rgba(15,118,110,0.65);border:1px solid #2dd4bf;color:#ccfbf1;}",
      ".v14-ht-badge.legacy{background:rgba(120,53,15,0.65);border-color:#fbbf24;color:#fef3c7;}"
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
      window.speechSynthesis.cancel();
      var txt = lang === "en"
        ? "What is Australia famous for?"
        : "正負の 数の 四則が まざった 計算で、計算の 順序として 正しい ものは どれですか。";
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = lang === "en" ? "en-US" : "ja-JP";
      u._v14Meta = { baseRate: 1.15, isSample: true };
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function openPicker() {
    if (typeof document === "undefined" || !document.body) return;
    injectStyle();
    closePicker();

    var jaList = listRankedVoices("ja");
    var enList = listRankedVoices("en");
    var curJa = pickVoice("ja");
    var curJaInfo = curJa ? qualityInfo(curJa, "ja") : { id: "legacy", badge: "⚠️ 音声未検出" };

    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.className = "v14-ht-ov";

    var jaOpts = '<option value="auto">✨ 自動（最も自然な声を優先）' + (jaList[0] ? " — " + esc(jaList[0].voice.name) : "") + "</option>";
    jaList.forEach(function (it) {
      var k = voiceKey(it.voice);
      var sel = (hcfg.jaVoiceURI === k) ? " selected" : "";
      jaOpts += '<option value="' + esc(k) + '"' + sel + ">" + esc(it.info.short + "｜" + it.voice.name) + "</option>";
    });

    var enOpts = '<option value="auto">✨ 自動（最も自然な声を優先）' + (enList[0] ? " — " + esc(enList[0].voice.name) : "") + "</option>";
    enList.forEach(function (it) {
      var k = voiceKey(it.voice);
      var sel = (hcfg.enVoiceURI === k) ? " selected" : "";
      enOpts += '<option value="' + esc(k) + '"' + sel + ">" + esc(it.info.short + "｜" + it.voice.name) + "</option>";
    });

    var tipHtml = curJaInfo.id === "legacy"
      ? '<div class="v14-ht-tip">💡 現在この端末では旧来の標準音声のみ利用可能です。<strong>Microsoft Edge</strong> で開くと無料の AI自然音声（Nanami / Keita）、<strong>Chrome（オンライン）</strong> では Google 日本語、<strong>iPhone/iPad/Mac</strong> は設定から「Kyoko（拡張）」を入れると一気に人間に近い声になります。</div>'
      : "";

    ov.innerHTML =
      '<div class="v14-ht-box">' +
        '<div class="v14-ht-hd">' +
          '<span class="v14-ht-ttl">🎙️ 読み上げの声・自然さ設定</span>' +
          '<button type="button" class="v14-ht-close" id="v14-ht-x">とじる</button>' +
        "</div>" +
        '<div class="v14-ht-row"><span>使用中の日本語：</span><span class="v14-ht-badge' + (curJaInfo.id === "legacy" ? " legacy" : "") + '">' + esc(curJaInfo.badge) + "</span></div>" +
        '<div><label class="v14-ht-lbl">日本語の声</label><select class="v14-ht-sel" id="v14-ht-ja">' + jaOpts + "</select></div>" +
        '<div><label class="v14-ht-lbl">英語の声</label><select class="v14-ht-sel" id="v14-ht-en">' + enOpts + "</select></div>" +
        '<label class="v14-ht-row" style="cursor:pointer;"><input type="checkbox" id="v14-ht-nat"' + (hcfg.naturalize ? " checked" : "") + ' /><span>自然な読み補正（わかち書き詰め・数式/記号・抑揚）</span></label>' +
        '<div class="v14-ht-row">' +
          '<button type="button" class="v14-ht-act" id="v14-ht-tja">🔊 試し聞き（日本語）</button>' +
          '<button type="button" class="v14-ht-act sub" id="v14-ht-ten">🔊 試し聞き（英語）</button>' +
        "</div>" +
        tipHtml +
      "</div>";

    ov.addEventListener("click", function (ev) { if (ev.target === ov) closePicker(); });
    document.body.appendChild(ov);

    var bx = document.getElementById("v14-ht-x");
    var sJa = document.getElementById("v14-ht-ja");
    var sEn = document.getElementById("v14-ht-en");
    var cNat = document.getElementById("v14-ht-nat");
    var tJa = document.getElementById("v14-ht-tja");
    var tEn = document.getElementById("v14-ht-ten");

    if (bx) bx.addEventListener("click", closePicker);
    if (sJa) sJa.addEventListener("change", function () { hcfg.jaVoiceURI = sJa.value; saveHcfg(); });
    if (sEn) sEn.addEventListener("change", function () { hcfg.enVoiceURI = sEn.value; saveHcfg(); });
    if (cNat) cNat.addEventListener("change", function () { hcfg.naturalize = !!cNat.checked; saveHcfg(); });
    if (tJa) tJa.addEventListener("click", function () { speakSample("ja"); });
    if (tEn) tEn.addEventListener("click", function () { speakSample("en"); });
  }

  function makePickerBtn() {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "v14-ht-btn";
    b.textContent = "🎙️ 声";
    b.title = "読み上げの声を選択・試し聞き";
    b.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      openPicker();
    });
    return b;
  }

  function mountButtons() {
    if (typeof document === "undefined" || !document.body) return;
    injectStyle();
    var targets = document.querySelectorAll(".v14-td-tools");
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (!el || el.querySelector(".v14-ht-btn")) continue;
      el.appendChild(makePickerBtn());
    }
  }

  var btnTimer = 0;
  function schedMount() {
    if (btnTimer) return;
    btnTimer = setTimeout(function () { btnTimer = 0; mountButtons(); }, 250);
  }

  function init() {
    wrapSpeechSynthesis();
    try {
      var ss = window.speechSynthesis;
      if (ss) {
        if (typeof ss.getVoices === "function") ss.getVoices();
        if (typeof ss.addEventListener === "function") {
          ss.addEventListener("voiceschanged", function () { getAllVoices(); });
        }
      }
    } catch (_) {}

    if (typeof document !== "undefined") {
      mountButtons();
      if (typeof MutationObserver === "function" && document.body) {
        var mo = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var t = muts[i].target;
            if (t && (t.id === MODAL_ID || (t.closest && t.closest(".v14-ht-btn,#v14-tts-pill,#v14-tts-hud,#v14-human-tts-ov")))) continue;
            schedMount();
            break;
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    }
  }

  SL.V14HumanTTS = {
    _ver: 1,
    scoreVoice: scoreVoice,
    qualityInfo: qualityInfo,
    listRankedVoices: listRankedVoices,
    pickVoice: pickVoice,
    isJpInlineAscii: isJpInlineAscii,
    humanizeJapanese: humanizeJapanese,
    humanizeEnglish: humanizeEnglish,
    calcGap: calcGap,
    applyToUtterance: applyToUtterance,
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
/* V14_HUMAN_TTS_END */

/* V14_TTS_STOP_CTRL_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var HT = (SL.V14HumanTTS = SL.V14HumanTTS || {});
  if (HT._stopCtrlVer === 1) return;
  HT._stopCtrlVer = 1;
  HT._suppressUntil = 0;

  var cancelTimer = 0;

  function doCancelSpeech() {
    try {
      if (SL.V14QuizTTS && typeof SL.V14QuizTTS.forceStop === "function") SL.V14QuizTTS.forceStop();
      else if (SL.V14QuizTTS && typeof SL.V14QuizTTS.stop === "function") SL.V14QuizTTS.stop();
    } catch (_) {}
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  HT.clearSuppress = function () {
    HT._suppressUntil = 0;
    if (cancelTimer) { clearTimeout(cancelTimer); cancelTimer = 0; }
  };

  HT.stopAll = function (suppressMs) {
    var ms = (typeof suppressMs === "number" && suppressMs >= 0) ? suppressMs : 950;
    HT._suppressUntil = ms > 0 ? (Date.now() + ms) : 0;
    doCancelSpeech();
    if (cancelTimer) { clearTimeout(cancelTimer); cancelTimer = 0; }
    if (ms > 0) {
      cancelTimer = setTimeout(function () {
        cancelTimer = 0;
        if (HT._suppressUntil && Date.now() < HT._suppressUntil) {
          doCancelSpeech();
        }
      }, 30);
    }
  };

  function stopBgmAfterAnswer(ms) {
    try {
      if (SL.V14QuizBGM) {
        SL.V14QuizBGM._tdHold = false;
        if (typeof SL.V14QuizBGM.forceStopAfterAnswer === "function") {
          SL.V14QuizBGM.forceStopAfterAnswer(typeof ms === "number" ? ms : 950);
        } else if (typeof SL.V14QuizBGM.stopHiramekiEvent === "function") {
          SL.V14QuizBGM.stopHiramekiEvent();
        }
      }
      if (SL.V14AdaptiveQBGM && typeof SL.V14AdaptiveQBGM.stopNow === "function") {
        SL.V14AdaptiveQBGM.stopNow();
      }
    } catch (_) {}
  }

  var IGNORE_ANC = "#v14-tts-pill,#v14-tts-hud,#v14-human-tts-ov,#menu-overlay,#v13-pswap-modal,#sl-wagon-modal,#v14-rel-ov,#v14-bh-ov,#gamepad,.v14-bfx-banner";
  var IGNORE_CLS = /\b(?:v14-td-elim|v14-td-tbtn|v14-ht-btn|v14-td-lisbtn|v14-td-tile|v14-td-card|v14-td-scard|v14-td-mnode|v14-td-nkey|v14-td-mbtn|v14-td-colbtn|v14-td-sub)\b/;
  var AUX_TXT = /^(?:まだ習ってない|小1・4月の別の問題|🔄|50:50|ヒント|オーディエンス|観客|テレフォン|電話|ドロップアウト|ファイナルアンサー|もどる|戻る|キャンセル|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|ひらめき|★ひらめき|挑戦|ちょうせん|はい|いいえ|セーブ|きろく|編成|ほしとび|そうび|装備|国語|算数・数学|外国語・英語|英語|社会|理科|図画工作・美術|音楽|体育・保健体育|生活|情報・技術|家庭|情報（小・探究）|①\s*(?:個別|知識)|②\s*(?:統合|知識)|③\s*(?:個別|思考)|④\s*(?:総合|思考))/;
  var CLOSE_TXT = /^(?:とじる|閉じる|×|x|X|✕|✖|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|つづける)$/;
  var QMODAL_RE = /正解報酬|【単元】|【節】|まだ習ってない|目安:|問題|もんだい|どれですか/;

  function onGlobalClick(ev) {
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn || btn.disabled) return;
    if (btn.closest && btn.closest(IGNORE_ANC)) return;

    // 既習差し替えボタンは現在の読み上げだけ止めて、新問題の読み上げは許可
    if (btn.classList && btn.classList.contains("v12-qswap-btn")) {
      HT.stopAll(0);
      if (SL.V14QuizBGM && SL.V14QuizBGM.clearCooldown) SL.V14QuizBGM.clearCooldown();
      return;
    }

    var cls = String(btn.className || "");
    if (IGNORE_CLS.test(cls)) return;

    // タブドリUIの回答確定ボタン
    if (btn.classList && (btn.classList.contains("v14-td-c4btn") || btn.classList.contains("v14-td-oxbtn") || btn.classList.contains("v14-td-go"))) {
      var row = btn.closest ? btn.closest(".v14-td-c4row") : null;
      if (row && row.classList && row.classList.contains("is-elim")) return;
      HT.stopAll(950);
      stopBgmAfterAnswer(950);
      return;
    }

    if (btn.closest && btn.closest(".v14-td-wrap")) return;

    // 通常のクイズ画面（タブドリ非経由の4択・閉じる・次へ）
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
      HT.stopAll(600);
      if (SL.V14AdaptiveQBGM && SL.V14AdaptiveQBGM.stopNow) SL.V14AdaptiveQBGM.stopNow();
      return;
    }

    if (AUX_TXT.test(txt)) return;

    var parent = btn.parentElement;
    if (!parent) return;
    var sibs = parent.querySelectorAll ? parent.querySelectorAll(":scope > button, button") : [];
    var cCount = 0;
    for (var i = 0; i < sibs.length; i++) {
      var sb = sibs[i];
      if (sb.parentElement !== parent) continue;
      var st = String(sb.textContent || "").replace(/\s+/g, " ").trim();
      if (!st || AUX_TXT.test(st) || CLOSE_TXT.test(st)) continue;
      cCount++;
    }
    if (cCount >= 2 && cCount <= 4) {
      HT.stopAll(950);
      stopBgmAfterAnswer(950);
    }
  }

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("click", onGlobalClick, true);
  }
})();
/* V14_TTS_STOP_CTRL_END */
