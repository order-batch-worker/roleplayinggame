/* v14_quiz_bgm.js v2 - Original thinking BGM for 4-choice & hirameki quizzes */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizBGM&&SL.V14QuizBGM._ver===2)return;

  var STORE_KEY="sl_v14_qbgm_cfg_v2";
  var cfg={enabled:true,volume:0.36};
  try{
    var sv=typeof localStorage!=="undefined"&&localStorage.getItem(STORE_KEY);
    if(sv){
      var ps=JSON.parse(sv);
      if(typeof ps.enabled==="boolean")cfg.enabled=ps.enabled;
      if(typeof ps.volume==="number"&&ps.volume>=0.05&&ps.volume<=0.8)cfg.volume=ps.volume;
    }else if(typeof localStorage!=="undefined"){
      var old=localStorage.getItem("sl_v14_qbgm_cfg_v1");
      if(old){var op=JSON.parse(old);if(typeof op.enabled==="boolean")cfg.enabled=op.enabled;}
    }
  }catch(_){}
  function saveCfg(){try{if(typeof localStorage!=="undefined")localStorage.setItem(STORE_KEY,JSON.stringify(cfg));}catch(_){}}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch(_){}}
  function m2f(m){return 440*Math.pow(2,(m-69)/12);}

  /* Original 8-bar thinking loops (A: standard Dm 136BPM, B: hirameki Em 146BPM) */
  var TRACK_STD={
    name:"quiz_std",bpm:136,
    bass:[50,46,43,45,50,48,46,45],
    arp:[[62,65,69,74],[58,62,65,70],[55,58,62,67],[57,61,64,69],[62,65,69,74],[60,64,67,72],[58,62,65,70],[57,61,64,73]],
    arpPat:[0,2,1,3,0,2,3,1,0,2,1,3,2,1,3,2],
    lead:[
      [74,0,0,74,0,0,77,0,0,0,76,0,74,0,0,0],[70,0,0,70,0,0,74,0,0,0,72,0,70,0,0,0],
      [67,0,0,70,0,0,74,0,72,0,70,0,69,0,0,0],[69,0,0,0,73,0,0,0,76,0,0,73,69,0,0,0],
      [74,0,0,77,0,0,81,0,0,0,79,0,77,0,76,0],[72,0,0,76,0,0,79,0,0,0,77,0,76,0,74,0],
      [70,0,0,74,0,0,77,0,76,0,74,0,72,0,70,0],[69,0,73,0,76,0,79,0,81,0,0,0,73,0,0,0]
    ]
  };
  var TRACK_HIRA={
    name:"quiz_hirameki",bpm:146,
    bass:[52,48,50,47,52,55,57,47],
    arp:[[64,67,71,76],[60,64,67,72],[62,66,69,74],[59,63,66,71],[64,67,71,76],[67,71,74,79],[69,72,76,81],[59,63,66,75]],
    arpPat:[0,1,2,3,2,1,3,2,0,2,1,3,3,2,1,0],
    lead:[
      [76,0,79,0,83,0,0,79,76,0,0,79,78,0,0,0],[72,0,76,0,79,0,0,76,72,0,0,74,76,0,0,0],
      [74,0,78,0,81,0,0,78,74,0,76,0,78,0,0,0],[71,0,75,0,78,0,83,0,81,0,78,0,75,0,0,0],
      [83,0,0,79,76,0,79,0,83,0,86,0,83,0,0,0],[79,0,0,74,71,0,74,0,79,0,83,0,79,0,0,0],
      [81,0,0,76,72,0,76,0,81,0,79,0,78,0,76,0],[75,0,78,0,81,0,83,0,87,0,0,0,83,0,0,0]
    ]
  };

  var ac=null,masterGain=null,noiseBuf=null;
  var playing=false,curMode="",stepIdx=0,nextTime=0,schedId=0,duckedTTS=false;

  function isGlobalMuted(){
    try{
      var A=SL.Audio;
      if(A){
        if(typeof A.isMuted==="function"&&A.isMuted())return true;
        if(typeof A.isEnabled==="function"&&!A.isEnabled())return true;
        if(A.muted===true||A.enabled===false)return true;
      }
    }catch(_){}
    return false;
  }
  function getAC(){
    var Ctx=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
    if(!Ctx)return null;
    try{
      if(!ac){
        ac=new Ctx();
        masterGain=ac.createGain();
        masterGain.gain.value=0.0001;
        masterGain.connect(ac.destination);
        var len=Math.floor(ac.sampleRate*0.06);
        noiseBuf=ac.createBuffer(1,len,ac.sampleRate);
        var ch=noiseBuf.getChannelData(0);
        for(var i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);
      }
      if(ac.state==="suspended")ac.resume().catch(function(){});
      return ac;
    }catch(_){return null;}
  }
  function targetGain(){return (!playing||!cfg.enabled||isGlobalMuted())?0.0001:cfg.volume*(duckedTTS?0.52:1.0);}
  function syncGain(tc){
    if(!ac||!masterGain)return;
    try{var n=ac.currentTime;masterGain.gain.cancelScheduledValues(n);masterGain.gain.setTargetAtTime(targetGain(),n,tc||0.045);}catch(_){}
  }
  function trigBass(t,midi,acc){
    var o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type="sawtooth";o.frequency.setValueAtTime(m2f(midi-12),t);
    f.type="lowpass";f.frequency.setValueAtTime(acc?820:540,t);f.frequency.exponentialRampToValueAtTime(170,t+0.095);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(acc?0.56:0.36,t+0.007);g.gain.exponentialRampToValueAtTime(0.0008,t+0.105);
    o.connect(f);f.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.12);
  }
  function trigArp(t,midi,hira){
    var o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type=hira?"triangle":"square";o.frequency.setValueAtTime(m2f(midi),t);
    f.type="lowpass";f.frequency.setValueAtTime(hira?3600:1950,t);f.frequency.exponentialRampToValueAtTime(680,t+0.085);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(hira?0.24:0.14,t+0.005);g.gain.exponentialRampToValueAtTime(0.0008,t+0.09);
    o.connect(f);f.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.10);
  }
  function trigLead(t,midi,hira){
    var o=ac.createOscillator(),g=ac.createGain();
    o.type=hira?"sine":"triangle";o.frequency.setValueAtTime(m2f(midi),t);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(hira?0.28:0.24,t+0.009);g.gain.exponentialRampToValueAtTime(0.0008,t+0.15);
    o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.17);
    if(hira){
      var o2=ac.createOscillator(),g2=ac.createGain();
      o2.type="triangle";o2.frequency.setValueAtTime(m2f(midi+12),t);
      g2.gain.setValueAtTime(0.0001,t);g2.gain.linearRampToValueAtTime(0.11,t+0.006);g2.gain.exponentialRampToValueAtTime(0.0008,t+0.11);
      o2.connect(g2);g2.connect(masterGain);o2.start(t);o2.stop(t+0.12);
    }
  }
  function trigKick(t){
    var o=ac.createOscillator(),g=ac.createGain();
    o.type="sine";o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.085);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.66,t+0.004);g.gain.exponentialRampToValueAtTime(0.0008,t+0.11);
    o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.12);
  }
  function trigTick(t,st){
    if(!noiseBuf)return;
    var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=noiseBuf;f.type="highpass";f.frequency.value=st?5000:7200;
    g.gain.setValueAtTime(st?0.26:0.12,t);g.gain.exponentialRampToValueAtTime(0.0008,t+(st?0.05:0.03));
    s.connect(f);f.connect(g);g.connect(masterGain);s.start(t);s.stop(t+0.055);
  }
  function scheduleStep(t,step){
    var hira=(curMode==="hirameki"),tr=hira?TRACK_HIRA:TRACK_STD;
    var bar=Math.floor(step/16)%8,s16=step%16;
    if(s16%4===0)trigKick(t);
    if(s16%2===0)trigTick(t,s16%4===2);else if(hira&&s16%4===3)trigTick(t,false);
    var root=tr.bass[bar];
    if(s16%2===0)trigBass(t,(s16%4===2)?root+12:root,s16%4===0);
    trigArp(t,tr.arp[bar][tr.arpPat[s16]],hira);
    var ln=tr.lead[bar][s16];if(ln>0)trigLead(t,ln,hira);
  }
  function pump(){
    if(!playing||!ac)return;
    if(ac.state==="suspended"){try{ac.resume().catch(function(){});}catch(_){}return;}
    var tr=(curMode==="hirameki")?TRACK_HIRA:TRACK_STD,sd=60/tr.bpm/4;
    if(nextTime<ac.currentTime-0.25)nextTime=ac.currentTime+0.02;
    while(nextTime<ac.currentTime+0.13){scheduleStep(nextTime,stepIdx);nextTime+=sd;stepIdx=(stepIdx+1)%128;}
  }
  /* Duck / restore SL.Audio BGM bus (keeps SE bus audible!) */
  var bgmHeld=false,savedElems=[];
  function duckGameBGM(on){
    var A=SL.Audio;
    try{
      /*V14_QGATE_CALL*/ if(A&&typeof A.setQuizBgmMute==="function"){A.setQuizBgmMute(!!on,on?0.035:0.16);}else if(A&&typeof A.setBgmDuck==="function"){A.setBgmDuck(on?0.0001:1.0,on?0.06:0.16);}
    }catch(_){}
    if(on&&!bgmHeld){
      bgmHeld=true;savedElems=[];
      if(typeof document!=="undefined"){
        var aus=document.querySelectorAll("audio");
        for(var a=0;a<aus.length;a++)if(!aus[a].paused){savedElems.push({el:aus[a],v:aus[a].volume});aus[a].volume=0;}
      }
    }else if(!on&&bgmHeld){
      bgmHeld=false;
      for(var i=0;i<savedElems.length;i++){try{savedElems[i].el.volume=savedElems[i].v;}catch(_){}}
      savedElems=[];
    }
  }
  function start(mode){/*V14_EV_START_GUARD*/if(SL.V14QuizBGM&&((SL.V14QuizBGM._evHold&&arguments[0]!=='hirameki')||(SL.V14QuizBGM._ansCoolUntil&&Date.now()<SL.V14QuizBGM._ansCoolUntil)))return;
    var m=(mode==="hirameki")?"hirameki":"std";
    if(!cfg.enabled||isGlobalMuted())return false;
    var ctx=getAC();if(!ctx)return false;
    duckGameBGM(true);
    if(playing&&curMode===m){syncGain(0.045);return true;}
    curMode=m;
    if(!playing){
      playing=true;stepIdx=0;nextTime=ctx.currentTime+0.025;
      /*V14_PUMP0*/ pump(); if(!schedId){schedId=setInterval(pump,25);if(schedId&&schedId.unref)schedId.unref();}
    }
    syncGain(0.05);updateBtn();return true;
  }
  function stop(){/*V14_EV_STOP_GUARD*/if(SL.V14QuizBGM&&(SL.V14QuizBGM._evHold||SL.V14QuizBGM._tdHold)&&cfg.enabled&&!isGlobalMuted())return;
    if(!playing&&!bgmHeld)return;
    playing=false;curMode="";
    if(schedId){clearInterval(schedId);schedId=0;}
    syncGain(0.04);duckGameBGM(false);updateBtn();
  }
  function toggle(){
    getAC();cfg.enabled=!cfg.enabled;saveCfg();
    if(!cfg.enabled)stop();else{var d=detectQuiz();if(d)start(d.mode);}
    updateBtn();toast("クイズBGM: "+(cfg.enabled?"ON":"OFF"));
  }
  function test(mode){
    getAC();cfg.enabled=true;manualMode=(mode==="hirameki")?"hirameki":"std";manualUntil=Date.now()+12000;
    var ok=start(manualMode);
    if(ok)toast("クイズBGM試聴（"+(manualMode==="hirameki"?"ひらめき 146BPM":"通常 136BPM")+"・12秒）");
    return ok;
  }

  /* Direct hooks + DOM detector for #battle-subpanel & #choice-box/#dialogue-box */
  var hookMode="",hookAt=0,answeredSig="",answeredAt=0,manualMode="",manualUntil=0,lastSig="";
  var HIRA_RE=/ひらめき|ヒラメキ|閃き|★ひらめき|スカウト/;
  var QUIZ_Q_RE=/[？?]|どれ|何ですか|なんですか|何でしょう|なんでしょう|なぜ|どうして|いつ|どこ|だれ|誰|えら|選[びべぼ]|こたえ|答え|正し[いく]|ただし[いく]|誤っ|あやまっ|まちが|組み合わせ|くみあわせ|空欄|くうらん|あてはまる|当てはまる|意味|いみ|言い方|いいかた|ひょうげん|表現|りゆう|理由|もんだい|問題|腕試し|[_＿]{2,}|[（(][\s\u3000]*[）)]/;
  var SKIP_B=/^(?:はい|いいえ|やめる|とじる|閉じる|もどる|戻る|キャンセル|OK|次へ|つぎへ|つぎへすすむ|つづきをよむ|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|さくせん|作戦|いれかえ|入れ替え|編成|装備|ステータス|図鑑|なかま|買う|売る|かう|うる|やすむ|泊まる|セーブ|ほしとび|はなす|しらべる|仲間にする|なかまにする|見送る|みおくる)$/i;
  var UTIL_B=/既習|問題をかえる|問題を切替|もんだいをかえる|つづきをよむ|つぎへすすむ|読上|ヒントを見|外す\(逃がす\)|くわしく入替|直接入替|馬車へ|先発へ|パーティへ|もういちど/;
  var BAD_IC=/swap|hint|tts|qbgm|skip|close|back|cancel|menu|save|zoom|learned|vol|mute|audio|bgm/i;
  var EXCL="#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud,#v14-qbgm-btn";

  function notifyQuizStart(mode){
    answeredSig="";answeredAt=0;
    hookMode=(mode==="hirameki")?"hirameki":"std";
    hookAt=Date.now();
    if(cfg.enabled&&!isGlobalMuted())start(hookMode);
  }
  function notifyQuizEnd(markSig){
    hookMode="";hookAt=0;manualMode="";manualUntil=0;
    if(markSig&&lastSig){answeredSig=lastSig;answeredAt=Date.now();}
    stop();
  }
  function isVis(el){
    if(!el||!el.getBoundingClientRect||(el.closest&&el.closest(EXCL)))return false;
    try{var cs=getComputedStyle(el);if(!cs||cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)===0)return false;}catch(_){return false;}
    var r=el.getBoundingClientRect();return r.width>36&&r.height>14;
  }
  function collectChoiceItems(box){
    if(!box||!isVis(box))return [];
    var sel="button,[role=button],.choice-btn,.choice-item,.choice-opt,.choice-row,.quiz-btn,.quiz-choice,.quiz-opt,.hq-btn,.hq-opt,.hq-choice,[data-choice],[data-qidx],[data-cidx],[data-ans],[data-opt],[data-ci]";
    var raw=box.querySelectorAll(sel),list=[];
    for(var i=0;i<raw.length;i++)list.push(raw[i]);
    if(list.length<3&&box.children&&box.children.length>=3&&box.children.length<=6){
      list=[];for(var k=0;k<box.children.length;k++)list.push(box.children[k]);
    }
    var out=[],sk=0;
    for(var j=0;j<list.length;j++){
      var b=list[j];
      if(!isVis(b)||b.disabled)continue;
      if(BAD_IC.test(String(b.id||"")+" "+String(b.className||"")))continue;
      if(b.classList&&(b.classList.contains("correct")||b.classList.contains("wrong")||b.classList.contains("answered")))return [];
      var r=b.getBoundingClientRect();if(r.width<50||r.height<18)continue;
      var tx=(b.textContent||"").replace(/\s+/g," ").trim();
      if(!tx||UTIL_B.test(tx))continue;
      out.push(tx);if(SKIP_B.test(tx))sk++;
    }
    if(out.length>=3&&out.length<=5&&sk<2)return out;
    /*V14_QGATE_GRP*/ var seen=[],grp=[];
    for(var g=0;g<list.length;g++){
      var el=list[g];if(!isVis(el)||el.disabled)continue;
      if(BAD_IC.test(String(el.id||'')+' '+String(el.className||'')))continue;
      var rr=el.getBoundingClientRect();if(rr.width<50||rr.height<18)continue;
      var pe=el.parentElement;if(!pe)continue;
      var gi=seen.indexOf(pe);if(gi<0){seen.push(pe);grp.push([el]);}else grp[gi].push(el);
    }
    for(var k2=0;k2<grp.length;k2++){
      var o2=[],sk2=0,ab=false;
      for(var m2=0;m2<grp[k2].length;m2++){
        var bb=grp[k2][m2];
        if(bb.classList&&(bb.classList.contains('correct')||bb.classList.contains('wrong')||bb.classList.contains('answered'))){ab=true;break;}
        var t2=(bb.textContent||'').replace(/\s+/g,' ').trim();
        if(!t2||UTIL_B.test(t2))continue;
        o2.push(t2);if(SKIP_B.test(t2))sk2++;
      }
      if(!ab&&o2.length>=3&&o2.length<=5&&sk2<2)return o2;
    }
    return [];
  }
  function isNonQuizSubpanel(sp){
    if(sp.querySelector(".hirameki-subj-grid"))return true;
    var skc=document.getElementById("sk-cancel"),bic=document.getElementById("bi-cancel");
    if((skc&&isVis(skc))||(bic&&isVis(bic)))return true;
    var tx=sp.textContent||"";
    if(/個別の知識や技能/.test(tx)&&/統合的な理解/.test(tx)&&/個別の思考力/.test(tx))return true;
    if(/教科をえら|教科を選|段階をえら|段階を選|難易度を選|なかまにしますか|仲間にしますか/.test(tx))return true;
    return false;
  }
  function detectQuiz(){
    if(typeof document==="undefined")return null;
    if(manualMode&&Date.now()<manualUntil)return {mode:manualMode,sig:"_manual_"+manualMode};
    /*V14_BQM_BGM*/
    var bqm=document.getElementById("sl-battle-quiz-modal");
    if(bqm&&isVis(bqm)){
      var bqf=document.getElementById("sl-bq-feedback");
      if(bqf&&isVis(bqf))return null;
      var bqc=document.getElementById("sl-bq-choices")||bqm;
      var bqb=bqc.querySelectorAll("[data-hq],button.choice-btn"),btx=[];
      for(var bi=0;bi<bqb.length;bi++){
        if(!bqb[bi].disabled&&isVis(bqb[bi]))btx.push((bqb[bi].textContent||"").replace(/\s+/g," ").trim());
      }
      if(btx.length>=2){
        var bqp=bqm.querySelector(".bquiz-prompt");
        return {mode:"hirameki",sig:"bq|"+(bqp?(bqp.textContent||"").trim().slice(0,80):"")+"|"+btx.join("|")};
      }
      return null;
    }
    var qms=document.querySelectorAll("[id*=quiz]");
    for(var qmi=0;qmi<qms.length;qmi++){
      var qm=qms[qmi],qid=String(qm.id||"");
      if(qid==="sl-battle-quiz-modal"||qm.tagName==="BUTTON"||qm.tagName==="STYLE"||/^btn-|^v14-/.test(qid)||!isVis(qm))continue;
      var qfb=qm.querySelector("[id*=feedback],[class*=feedback]");
      if(qfb&&isVis(qfb))continue;
      var qit=collectChoiceItems(qm.querySelector("[id*=choices],[class*=choices]")||qm);
      if(qit.length>=3){
        var qh=hookMode==="hirameki"||HIRA_RE.test((qm.textContent||"").slice(0,220));
        return {mode:qh?"hirameki":"std",sig:"qm|"+qid+"|"+qit.join("|")};
      }
    }
    var sp=document.getElementById("battle-subpanel");
    if(sp&&isVis(sp)&&(sp.classList.contains("open")||sp.children.length>0)){
      if(!isNonQuizSubpanel(sp)){
        var sItems=collectChoiceItems(sp);
        if(sItems.length>=3){
          var isH=sp.classList.contains("hirameki-mode")||hookMode==="hirameki"||HIRA_RE.test((sp.textContent||"").slice(0,220));
          return {mode:isH?"hirameki":"std",sig:"sp|"+sItems.join("|")};
        }
        if(hookMode&&Date.now()-hookAt<900&&sp.querySelectorAll(".correct,.wrong,.answered").length===0){
          return {mode:hookMode,sig:"hk|"+hookAt};
        }
      }
    }
    var cb=document.getElementById("choice-box")||document.getElementById("choices-box");
    var db=document.getElementById("dialogue-box")||document.getElementById("dialog-box");
    if(cb&&isVis(cb)){
      var cItems=collectChoiceItems(cb);
      if(cItems.length>=3){
        var dt=((db&&isVis(db)?db.textContent:"")||"").replace(/\s+/g," ").trim();
        if(QUIZ_Q_RE.test(dt)||/腕試し|クイズ|問題|出題|テスト|試験|試練|ひらめき/.test(dt)||hookMode){
          var isH2=hookMode==="hirameki"||HIRA_RE.test(dt.slice(0,180));
          return {mode:isH2?"hirameki":"std",sig:"cb|"+cItems.join("|")};
        }
      }
    }
    var qids=["quiz-choices","battle-quiz-choices","quiz-box","battle-quiz"];
    for(var i=0;i<qids.length;i++){
      var qb=document.getElementById(qids[i]);
      if(qb&&isVis(qb)){
        var qi=collectChoiceItems(qb);
        if(qi.length>=3)return {mode:HIRA_RE.test((qb.textContent||"").slice(0,180))?"hirameki":"std",sig:"qb|"+qi.join("|")};
      }
    }
    return null;
  }
  function detectQuizMode(){var d=detectQuiz();return d?d.mode:"";}
  function updateBtn(){
    if(typeof document==="undefined"||!document.body)return;
    var pill=document.getElementById("v14-tts-pill"),b=document.getElementById("v14-qbgm-btn");
    var lbl=cfg.enabled?(curMode==="hirameki"?"✨BGM":"🎶BGM"):"🔇BGM";
    if(pill&&pill.classList.contains("show")){
      if(!b){b=document.createElement("button");b.type="button";b.id="v14-qbgm-btn";b.onclick=function(e){e.stopPropagation();toggle();};}
      b.style.cssText="";if(b.parentElement!==pill)pill.appendChild(b);
      if(b.textContent!==lbl)b.textContent=lbl;
      b.title="クイズ専用BGM: "+(cfg.enabled?"ON（"+(curMode==="hirameki"?"ひらめき":"通常")+"）":"OFF");
    }else if(playing){
      if(!b){b=document.createElement("button");b.type="button";b.id="v14-qbgm-btn";b.onclick=function(e){e.stopPropagation();toggle();};}
      if(b.parentElement!==document.body)document.body.appendChild(b);
      b.style.cssText="position:fixed;top:6px;right:88px;z-index:2147482001;padding:3px 8px;border-radius:99px;background:rgba(15,23,42,.92);border:1.5px solid #facc15;color:#fde047;font-size:11px;font-weight:700;cursor:pointer;";
      if(b.textContent!==lbl)b.textContent=lbl;
    }else if(b&&b.parentElement===document.body){b.parentElement.removeChild(b);}
  }
  var offCnt=0;
  function tick(){
    if(typeof document==="undefined")return;
    var ttsBusy=false;
    try{ttsBusy=!!(window.speechSynthesis&&window.speechSynthesis.speaking);}catch(_){}
    if(ttsBusy!==duckedTTS){duckedTTS=ttsBusy;syncGain(0.08);}
    var d=detectQuiz();
    if(d&&d.sig===answeredSig&&(Date.now()-answeredAt)<4000)d=null;
    if(d&&cfg.enabled&&!isGlobalMuted()){
      lastSig=d.sig;offCnt=0;
      if(!playing||curMode!==d.mode)start(d.mode);else duckGameBGM(true);
    }else{
      if(!d){lastSig="";hookMode="";}
      if(playing||bgmHeld){offCnt++;if(!cfg.enabled||isGlobalMuted()||offCnt>=2){offCnt=0;stop();}}
    }
    updateBtn();
  }
  function wrapAudioSE(){
    var A=SL.Audio;if(!A||typeof A.playSE!=="function"||A._v14QbgmSeWrap)return;
    A._v14QbgmSeWrap=true;var origSE=A.playSE;
    A.playSE=function(name){
      try{if(playing&&(name==="spark"||name==="wrong"||name==="atk_miss"||name==="fanfare"||name==="run"||name==="recruit"))notifyQuizEnd(true);}catch(_){}
      return origSE.apply(this,arguments);
    };
  }
  function init(){
    if(typeof window==="undefined"||typeof document==="undefined")return;
    wrapAudioSE();setTimeout(wrapAudioSE,400);
    var unl=function(){getAC();};
    window.addEventListener("pointerdown",unl,{capture:true,passive:true});
    window.addEventListener("touchstart",unl,{capture:true,passive:true});
    window.addEventListener("keydown",unl,{capture:true,passive:true});
    window.addEventListener("beforeunload",stop);
    document.addEventListener("visibilitychange",function(){if(document.hidden&&playing)stop();});
    var pid=setInterval(tick,160);if(pid&&pid.unref)pid.unref();
  }
  if(typeof window!=="undefined"){
    if(typeof document!=="undefined"&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  }
  function debug(){
    var sp=typeof document!=="undefined"?document.getElementById("battle-subpanel"):null;
    var cb=typeof document!=="undefined"?document.getElementById("choice-box"):null;
    var db=typeof document!=="undefined"?document.getElementById("dialogue-box"):null;
    return {ver:2,enabled:cfg.enabled,vol:cfg.volume,playing:playing,mode:curMode,detected:detectQuiz(),hookMode:hookMode,
      acState:ac?ac.state:"none",muted:isGlobalMuted(),hasGate:!!(SL.Audio&&typeof SL.Audio.setQuizBgmMute==="function"),gateMain:SL.Audio&&SL.Audio._v14QGateInfo_main?SL.Audio._v14QGateInfo_main():null,gateEpic:SL.Audio&&SL.Audio._v14QGateInfo_epic?SL.Audio._v14QGateInfo_epic():null,hasDuck:!!(SL.Audio&&typeof SL.Audio.setBgmDuck==="function"),
      bqmOpen:!!(typeof document!=="undefined"&&isVis(document.getElementById("sl-battle-quiz-modal"))),subOpen:!!(sp&&isVis(sp)),subHira:!!(sp&&sp.classList.contains("hirameki-mode")),
      choiceOpen:!!(cb&&isVis(cb)),dlgOpen:!!(db&&isVis(db))};
  }
  SL.V14QuizBGM={_ready:true,_ver:2,cfg:cfg,TRACK_STD:TRACK_STD,TRACK_HIRA:TRACK_HIRA,
    start:start,stop:stop,toggle:toggle,test:test,notifyQuizStart:notifyQuizStart,notifyQuizEnd:notifyQuizEnd,
    detectQuizMode:detectQuizMode,debug:debug,isPlaying:function(){return playing;},currentMode:function(){return curMode;}};

/* V14_EVENT_QBGM_START */
(function(){
  var api = SL.V14QuizBGM = SL.V14QuizBGM || {};
  var evActive = false;
  api._evHold = false;
  api._tdHold = false;
  api._ansCoolUntil = 0;
  function unlockCtx(){
    try{ var c = getAC(); if(c && c.state==="suspended") c.resume().catch(function(){}); }catch(_){}
  }
  api.primeAudio = unlockCtx;
  api.clearCooldown = function(){ api._ansCoolUntil = 0; };
  api.startHiramekiEvent = function(){
    evActive = true;
    api._evHold = false;
    api._ansCoolUntil = 0;
    unlockCtx();
    try{ curMode = "hirameki"; }catch(_){}
    try{ start("hirameki"); api._evHold = true; return true; }catch(_){}
    try{ api._evHold = true; }catch(_){}
    return false;
  };
  api.stopHiramekiEvent = function(){
    var was = evActive || api._evHold;
    evActive = false;
    api._evHold = false;
    if(!was) return false;
    try{ stop(); return true; }catch(_){}
    return false;
  };
  api.forceStopAfterAnswer = function(coolMs){
    evActive = false;
    api._evHold = false;
    api._tdHold = false;
    api._ansCoolUntil = Date.now() + (typeof coolMs === "number" ? coolMs : 950);
    try{ stop(); return true; }catch(_){ return false; }
  };
  api.isHiramekiEventActive = function(){ return evActive; };
})();
/* V14_EVENT_QBGM_END */
})();

/* V14_TV_QUIZ_BGM_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var api = (SL.V14QuizBGM = SL.V14QuizBGM || {});

  var timer = 0;
  var stepIdx = 0;
  var active = false;
  var ac = null;
  var coolUntil = 0;

  // 明るいテレビクイズ番組風の16ステップ・シンキング＆出題ループ
  // [メロディ周波数(Hz), ベース周波数(Hz), ステップ長(秒)]
  var TV_PATTERN = [
    [523.25, 130.81, 0.22], // C5 / C3
    [659.25, 130.81, 0.22], // E5 / C3
    [783.99, 196.00, 0.22], // G5 / G3
    [659.25, 196.00, 0.22], // E5 / G3
    [587.33, 146.83, 0.22], // D5 / D3
    [698.46, 146.83, 0.22], // F5 / D3
    [880.00, 220.00, 0.22], // A5 / A3
    [783.99, 196.00, 0.22], // G5 / G3
    [523.25, 130.81, 0.22], // C5 / C3
    [783.99, 130.81, 0.22], // G5 / C3
    [1046.50, 196.00, 0.22],// C6 / G3
    [880.00, 196.00, 0.22], // A5 / G3
    [783.99, 174.61, 0.22], // G5 / F3
    [698.46, 174.61, 0.22], // F5 / F3
    [659.25, 196.00, 0.22], // E5 / G3
    [587.33, 196.00, 0.28]  // D5 / G3（次小節への期待感）
  ];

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

  function getVol() {/*VOL_SCALE:1.0*/
    try {
      if (SL.Audio && typeof SL.Audio.getVolume === "function") {
        var v = Number(SL.Audio.getVolume());
        if (isFinite(v) && v >= 0) return Math.min(0.18, Math.max(0.03, v * 0.14));
      }
    } catch (_) {}
    return 0.1;
  }

  function ensureAC() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") ac.resume().catch(function () {});
      return ac;
    } catch (_) {
      return null;
    }
  }

  function playNote(ctx, freq, dur, vol, type, lpCutoff) {
    if (!ctx || ctx.state !== "running" || !freq) return;
    var t = ctx.currentTime + 0.005;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t);

    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(lpCutoff || 2400, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, dur * 0.92));

    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function tick() {
    if (!active) return;
    if (!isMuted()) {
      var ctx = ensureAC();
      if (ctx) {
        var row = TV_PATTERN[stepIdx % TV_PATTERN.length];
        var v = getVol();
        // 番組風の明るいベル/シンセリード＋軽快な裏打ちベース
        playNote(ctx, row[0], row[2], v, "triangle", 2600);
        if (stepIdx % 2 === 1) {
          playNote(ctx, row[0] * 0.5, row[2] * 0.8, v * 0.45, "sine", 1400);
        }
        playNote(ctx, row[1], row[2] * 0.85, v * 0.55, "sine", 900);
      }
    }
    var curDurMs = Math.max(140, Math.round((TV_PATTERN[stepIdx % TV_PATTERN.length][2] || 0.22) * 1000));
    stepIdx++;
    timer = setTimeout(tick, curDurMs);
  }

  function startTvBgm() {
    if (Date.now() < coolUntil) return false;
    active = true;
    api._evHold = true;
    if (timer) { clearTimeout(timer); timer = 0; }
    stepIdx = 0;
    ensureAC();
    tick();
    return true;
  }

  function stopTvBgm(coolMs) {
    active = false;
    api._evHold = false;
    if (typeof coolMs === "number" && coolMs > 0) {
      coolUntil = Date.now() + coolMs;
    }
    if (timer) { clearTimeout(timer); timer = 0; }
    return true;
  }

  api.primeAudio = ensureAC;
  api.clearCooldown = function () { coolUntil = 0; };
  api.startHiramekiEvent = function () {
    coolUntil = 0;
    return startTvBgm();
  };
  api.stopHiramekiEvent = function () {
    return stopTvBgm(0);
  };
  api.forceStopAfterAnswer = function (ms) {
    return stopTvBgm(typeof ms === "number" ? ms : 950);
  };
  api.isHiramekiEventActive = function () { return active; };
  api.startTvQuizBgm = startTvBgm;
  api.stopTvQuizBgm = stopTvBgm;
})();
/* V14_TV_QUIZ_BGM_END */
