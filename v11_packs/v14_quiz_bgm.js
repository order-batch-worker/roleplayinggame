/* v14_quiz_bgm.js - Original brisk thinking BGM for 4-choice & hirameki quizzes */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizBGM&&SL.V14QuizBGM._ver===1)return;
  var STORE_KEY="sl_v14_qbgm_cfg_v1";
  var cfg={enabled:true,volume:0.20};
  try{
    var sv=typeof localStorage!=="undefined"&&localStorage.getItem(STORE_KEY);
    if(sv){
      var ps=JSON.parse(sv);
      if(typeof ps.enabled==="boolean")cfg.enabled=ps.enabled;
      if(typeof ps.volume==="number"&&ps.volume>=0.04&&ps.volume<=0.6)cfg.volume=ps.volume;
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
      if(SL.Audio&&typeof SL.Audio.isMuted==="function"&&SL.Audio.isMuted())return true;
      if(SL.Audio&&SL.Audio.muted===true)return true;
      if(SL.BGM&&SL.BGM.muted===true)return true;
      if(SL.Bgm&&SL.Bgm.muted===true)return true;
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
      if(ac.state==="suspended")ac.resume();
      return ac;
    }catch(_){return null;}
  }
  function targetGain(){return (!playing||!cfg.enabled||isGlobalMuted())?0.0001:cfg.volume*(duckedTTS?0.46:1.0);}
  function syncGain(tc){
    if(!ac||!masterGain)return;
    try{var n=ac.currentTime;masterGain.gain.cancelScheduledValues(n);masterGain.gain.setTargetAtTime(targetGain(),n,tc||0.06);}catch(_){}
  }
  function trigBass(t,midi,acc){
    var o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type="sawtooth";o.frequency.setValueAtTime(m2f(midi-12),t);
    f.type="lowpass";f.frequency.setValueAtTime(acc?720:480,t);f.frequency.exponentialRampToValueAtTime(160,t+0.095);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(acc?0.52:0.34,t+0.008);g.gain.exponentialRampToValueAtTime(0.0008,t+0.105);
    o.connect(f);f.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.12);
  }
  function trigArp(t,midi,hira){
    var o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type=hira?"triangle":"square";o.frequency.setValueAtTime(m2f(midi),t);
    f.type="lowpass";f.frequency.setValueAtTime(hira?3400:1800,t);f.frequency.exponentialRampToValueAtTime(650,t+0.085);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(hira?0.20:0.12,t+0.005);g.gain.exponentialRampToValueAtTime(0.0008,t+0.09);
    o.connect(f);f.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.10);
  }
  function trigLead(t,midi,hira){
    var o=ac.createOscillator(),g=ac.createGain();
    o.type=hira?"sine":"triangle";o.frequency.setValueAtTime(m2f(midi),t);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(hira?0.24:0.20,t+0.01);g.gain.exponentialRampToValueAtTime(0.0008,t+0.15);
    o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.17);
    if(hira){
      var o2=ac.createOscillator(),g2=ac.createGain();
      o2.type="triangle";o2.frequency.setValueAtTime(m2f(midi+12),t);
      g2.gain.setValueAtTime(0.0001,t);g2.gain.linearRampToValueAtTime(0.09,t+0.006);g2.gain.exponentialRampToValueAtTime(0.0008,t+0.11);
      o2.connect(g2);g2.connect(masterGain);o2.start(t);o2.stop(t+0.12);
    }
  }
  function trigKick(t){
    var o=ac.createOscillator(),g=ac.createGain();
    o.type="sine";o.frequency.setValueAtTime(145,t);o.frequency.exponentialRampToValueAtTime(42,t+0.085);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.62,t+0.004);g.gain.exponentialRampToValueAtTime(0.0008,t+0.11);
    o.connect(g);g.connect(masterGain);o.start(t);o.stop(t+0.12);
  }
  function trigTick(t,st){
    if(!noiseBuf)return;
    var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=noiseBuf;f.type="highpass";f.frequency.value=st?5200:7400;
    g.gain.setValueAtTime(st?0.22:0.10,t);g.gain.exponentialRampToValueAtTime(0.0008,t+(st?0.05:0.03));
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
    var tr=(curMode==="hirameki")?TRACK_HIRA:TRACK_STD,sd=60/tr.bpm/4;
    if(nextTime<ac.currentTime-0.25)nextTime=ac.currentTime+0.02;
    while(nextTime<ac.currentTime+0.13){scheduleStep(nextTime,stepIdx);nextTime+=sd;stepIdx=(stepIdx+1)%128;}
  }
  /* Suspend / restore existing BGM engines during quiz */
  var bgmHeld=false,savedNodes=[],savedEngines=[],savedElems=[];
  var ENG_KEYS=["BGM","Bgm","BgmEngine","EpicBGM","EpicFieldBGM","FieldBGM","Music","Audio"];
  function holdExistingBGM(){
    if(bgmHeld)return;
    bgmHeld=true;savedNodes=[];savedEngines=[];savedElems=[];
    for(var i=0;i<ENG_KEYS.length;i++){
      var k=ENG_KEYS[i],eng=SL[k];
      if(!eng||typeof eng!=="object")continue;
      try{
        if(typeof eng.setQuizDuck==="function"){eng.setQuizDuck(true);savedEngines.push({e:eng,m:"qd"});continue;}
        if(typeof eng.setDuck==="function"){eng.setDuck(true);savedEngines.push({e:eng,m:"dk"});continue;}
        if(k!=="Audio"&&typeof eng.pause==="function"&&typeof eng.resume==="function"){eng.pause();savedEngines.push({e:eng,m:"pr"});continue;}
        if(typeof eng.pauseBGM==="function"&&typeof eng.resumeBGM==="function"){eng.pauseBGM();savedEngines.push({e:eng,m:"pB"});continue;}
        if(typeof eng.pauseBgm==="function"&&typeof eng.resumeBgm==="function"){eng.pauseBgm();savedEngines.push({e:eng,m:"pb"});continue;}
        if(k!=="Audio"&&typeof eng.getVolume==="function"&&typeof eng.setVolume==="function"){var ov=eng.getVolume();eng.setVolume(0);savedEngines.push({e:eng,m:"vl",v:ov});continue;}
        if(typeof eng.getBGMVolume==="function"&&typeof eng.setBGMVolume==="function"){var ov2=eng.getBGMVolume();eng.setBGMVolume(0);savedEngines.push({e:eng,m:"bv",v:ov2});continue;}
        if(typeof eng.setBgmMuted==="function"){eng.setBgmMuted(true);savedEngines.push({e:eng,m:"bm"});continue;}
        var gns=["bgmGain","masterGain","musicGain","gainNode","outGain","_bgmGain","_masterGain"];
        for(var j=0;j<gns.length;j++){
          var gn=eng[gns[j]];
          if(gn&&gn.gain&&typeof gn.gain.setTargetAtTime==="function"&&gn!==masterGain){
            var pv=gn.gain.value,ct=gn.context.currentTime;
            gn.gain.cancelScheduledValues(ct);gn.gain.setTargetAtTime(0.0001,ct,0.04);
            savedNodes.push({gn:gn,v:pv});
          }
        }
      }catch(_){}
    }
    if(typeof document!=="undefined"){
      var aus=document.querySelectorAll("audio");
      for(var a=0;a<aus.length;a++)if(!aus[a].paused){savedElems.push({el:aus[a],v:aus[a].volume});aus[a].volume=0;}
    }
  }
  function releaseExistingBGM(){
    if(!bgmHeld)return;
    bgmHeld=false;
    for(var i=0;i<savedEngines.length;i++){
      var r=savedEngines[i];
      try{
        if(r.m==="qd")r.e.setQuizDuck(false);
        else if(r.m==="dk")r.e.setDuck(false);
        else if(r.m==="pr")r.e.resume();
        else if(r.m==="pB")r.e.resumeBGM();
        else if(r.m==="pb")r.e.resumeBgm();
        else if(r.m==="vl")r.e.setVolume(r.v);
        else if(r.m==="bv")r.e.setBGMVolume(r.v);
        else if(r.m==="bm")r.e.setBgmMuted(false);
      }catch(_){}
    }
    for(var j=0;j<savedNodes.length;j++){
      var sn=savedNodes[j];
      try{var ct=sn.gn.context.currentTime;sn.gn.gain.cancelScheduledValues(ct);sn.gn.gain.setTargetAtTime(sn.v,ct,0.08);}catch(_){}
    }
    for(var a=0;a<savedElems.length;a++){try{savedElems[a].el.volume=savedElems[a].v;}catch(_){}}
    savedEngines=[];savedNodes=[];savedElems=[];
  }

  function start(mode){
    var m=(mode==="hirameki")?"hirameki":"std";
    if(!cfg.enabled||isGlobalMuted())return false;
    var ctx=getAC();if(!ctx)return false;
    holdExistingBGM();
    if(playing&&curMode===m){syncGain(0.05);return true;}
    curMode=m;
    if(!playing){
      playing=true;stepIdx=0;nextTime=ctx.currentTime+0.03;
      if(!schedId){schedId=setInterval(pump,25);if(schedId&&schedId.unref)schedId.unref();}
    }
    syncGain(0.06);updateBtn();return true;
  }
  function stop(){
    if(!playing&&!bgmHeld)return;
    playing=false;curMode="";
    if(schedId){clearInterval(schedId);schedId=0;}
    syncGain(0.05);releaseExistingBGM();updateBtn();
  }
  function toggle(){
    cfg.enabled=!cfg.enabled;saveCfg();
    if(!cfg.enabled)stop();else{var md=detectQuizMode();if(md)start(md);}
    updateBtn();toast("クイズBGM: "+(cfg.enabled?"ON":"OFF"));
  }
  function test(mode){
    cfg.enabled=true;var ok=start(mode||"std");
    if(ok)toast("クイズBGM試聴（"+(mode==="hirameki"?"ひらめき 146BPM":"通常 136BPM")+"）");
    return ok;
  }

  /* Detect 4-choice & hirameki quiz state */
  var HIRA_RE=/ひらめき|ヒラメキ|閃き|★ひらめき|スカウト|なかまになる/;
  var QUIZ_Q_RE=/[？?]|どれ|何ですか|なんですか|何でしょう|なんでしょう|なぜ|どうして|えら|選[びべぼ]|正し[いく]|ただし[いく]|誤っ|まちが|空欄|あてはまる|意味|言い方|理由|問題|腕試し|[_＿]{2,}|[（(][\s\u3000]*[）)]/;
  var EXCL="#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud,#v14-qbgm-btn";

  function isVis(el){
    if(!el||!el.getBoundingClientRect||(el.closest&&el.closest(EXCL)))return false;
    try{var cs=getComputedStyle(el);if(!cs||cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)===0)return false;}catch(_){return false;}
    var r=el.getBoundingClientRect();return r.width>44&&r.height>16;
  }
  function isHiramekiCtx(qz){
    if(typeof document==="undefined")return false;
    var txt=qz?(String(qz.q||"")+" "):"";
    var anc=qz&&qz.anchor;
    if(anc&&anc.parentElement)txt+=(anc.parentElement.textContent||"").slice(0,220)+" ";
    var ids=["quiz-title","quiz-badge","quiz-header","quiz-mode","dialog-speaker","dialog-name","battle-quiz-title","battle-log"];
    for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&isVis(e))txt+=(e.textContent||"").slice(-140)+" ";}
    return HIRA_RE.test(txt);
  }
  function fallbackDetect(){
    if(typeof document==="undefined")return null;
    var ids=["quiz-choices","battle-quiz-choices","q-choices","choice-box","choices-box","quiz-box","battle-quiz"];
    for(var i=0;i<ids.length;i++){
      var el=document.getElementById(ids[i]);if(!isVis(el))continue;
      var bs=el.querySelectorAll("button,[role=button]"),cnt=0;
      for(var j=0;j<bs.length;j++){
        if(!isVis(bs[j])||bs[j].disabled)continue;
        if(bs[j].classList&&(bs[j].classList.contains("correct")||bs[j].classList.contains("wrong")||bs[j].classList.contains("answered")))return null;
        var tx=(bs[j].textContent||"").trim();
        if(!tx||/既習|問題をかえる|切替|つづきをよむ|つぎへすすむ|読上|ヒント/.test(tx))continue;
        cnt++;
      }
      if(cnt>=3&&cnt<=5){
        var qt=((document.getElementById("quiz-question")||document.getElementById("dialog-text")||el.parentElement||el).textContent||"").slice(0,260);
        if(QUIZ_Q_RE.test(qt)||HIRA_RE.test(qt))return {q:qt,anchor:el};
      }
    }
    return null;
  }
  function detectQuizMode(){
    var qz=null;
    try{if(SL.V14QuizTTS&&typeof SL.V14QuizTTS.detectQuiz==="function")qz=SL.V14QuizTTS.detectQuiz();}catch(_){}
    if(!qz)qz=fallbackDetect();
    if(!qz)return "";
    return isHiramekiCtx(qz)?"hirameki":"std";
  }
  function updateBtn(){
    if(typeof document==="undefined"||!document.body)return;
    var pill=document.getElementById("v14-tts-pill"),b=document.getElementById("v14-qbgm-btn");
    var lbl=cfg.enabled?(curMode==="hirameki"?"✨BGM":"🎶BGM"):"🔇BGM";
    if(pill&&pill.classList.contains("show")){
      if(!b){b=document.createElement("button");b.type="button";b.id="v14-qbgm-btn";b.onclick=function(e){e.stopPropagation();getAC();toggle();};}
      b.style.cssText="";
      if(b.parentElement!==pill)pill.appendChild(b);
      if(b.textContent!==lbl)b.textContent=lbl;
      b.title="クイズ専用BGM: "+(cfg.enabled?"ON（"+(curMode==="hirameki"?"ひらめき":"通常")+"）":"OFF");
    }else if(playing){
      if(!b){b=document.createElement("button");b.type="button";b.id="v14-qbgm-btn";b.onclick=function(e){e.stopPropagation();getAC();toggle();};}
      if(b.parentElement!==document.body)document.body.appendChild(b);
      b.style.cssText="position:fixed;top:6px;right:8px;z-index:2147482001;padding:3px 8px;border-radius:99px;background:rgba(15,23,42,.92);border:1.5px solid #facc15;color:#fde047;font-size:11px;font-weight:700;cursor:pointer;";
      if(b.textContent!==lbl)b.textContent=lbl;
    }else if(b&&b.parentElement===document.body){
      b.parentElement.removeChild(b);
    }
  }
  var offCnt=0;
  function tick(){
    if(typeof document==="undefined")return;
    var ttsBusy=false;
    try{ttsBusy=!!(window.speechSynthesis&&window.speechSynthesis.speaking);}catch(_){}
    if(ttsBusy!==duckedTTS){duckedTTS=ttsBusy;syncGain(0.08);}
    var mode=detectQuizMode();
    if(mode&&cfg.enabled&&!isGlobalMuted()){
      offCnt=0;if(!playing||curMode!==mode)start(mode);
    }else if(playing||bgmHeld){
      offCnt++;if(!cfg.enabled||isGlobalMuted()||offCnt>=2){offCnt=0;stop();}
    }
    updateBtn();
  }
  function init(){
    if(typeof window==="undefined"||typeof document==="undefined")return;
    var unl=function(){getAC();window.removeEventListener("pointerdown",unl,true);window.removeEventListener("touchstart",unl,true);window.removeEventListener("keydown",unl,true);};
    window.addEventListener("pointerdown",unl,true);window.addEventListener("touchstart",unl,true);window.addEventListener("keydown",unl,true);
    window.addEventListener("beforeunload",stop);
    document.addEventListener("visibilitychange",function(){if(document.hidden&&playing)stop();});
    var pid=setInterval(tick,200);if(pid&&pid.unref)pid.unref();
  }
  if(typeof window!=="undefined"){
    if(typeof document!=="undefined"&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  }
  SL.V14QuizBGM={_ready:true,_ver:1,cfg:cfg,TRACK_STD:TRACK_STD,TRACK_HIRA:TRACK_HIRA,
    start:start,stop:stop,toggle:toggle,test:test,detectQuizMode:detectQuizMode,
    isPlaying:function(){return playing;},currentMode:function(){return curMode;}};
})();
