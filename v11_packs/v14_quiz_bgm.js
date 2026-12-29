/* V14_SHARED_AC_HELPER_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (typeof SL._getSharedAudioCtx === "function" && SL._sharedACVer >= 1) return;
  SL._sharedACVer = 1;
  var unlockInstalled = false;

  function unlockSharedAC() {
    var ac = SL._sharedAudioCtx;
    if (!ac || ac.state === "closed") return;
    try {
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        var p = ac.resume();
        if (p && typeof p.catch === "function") p.catch(function (e) { void e; });
      }
      if (!ac._slSilentPrimed && typeof ac.createBuffer === "function" && typeof ac.createBufferSource === "function") {
        ac._slSilentPrimed = true;
        var buf = ac.createBuffer(1, 1, 22050);
        var src = ac.createBufferSource();
        src.buffer = buf;
        src.connect(ac.destination);
        src.start(0);
      }
    } catch (_) { void _; }
  }

  function installUnlock() {
    if (unlockInstalled) return;
    unlockInstalled = true;
    var evs = ["pointerdown", "touchstart", "mousedown", "keydown", "click"];
    for (var i = 0; i < evs.length; i++) {
      try { window.addEventListener(evs[i], unlockSharedAC, { capture: true, passive: true }); }
      catch (_) { try { window.addEventListener(evs[i], unlockSharedAC, true); } catch (__) { void __; } }
    }
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) unlockSharedAC();
      });
    }
  }

  SL._getSharedAudioCtx = function () {
    installUnlock();
    var ac = SL._sharedAudioCtx;
    if (ac && ac.state !== "closed") {
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        try { var r = ac.resume(); if (r && typeof r.catch === "function") r.catch(function (e) { void e; }); } catch (_) { void _; }
      }
      return ac;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ac = new AC();
      SL._sharedAudioCtx = ac;
      if ((ac.state === "suspended" || ac.state === "interrupted") && typeof ac.resume === "function") {
        var r2 = ac.resume(); if (r2 && typeof r2.catch === "function") r2.catch(function (e) { void e; });
      }
    } catch (_) {
      return null;
    }
    return ac;
  };
  SL._unlockSharedAudioCtx = unlockSharedAC;
})();
/* V14_SHARED_AC_HELPER_END */
/* V14_BGM_DUCK_DEST_HELPER_START */
(function () {
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (typeof SL._v14BgmDest === "function") return;
  SL._v14DuckRegistry = SL._v14DuckRegistry || [];
  SL._v14BgmDest = function (ctx) {
    if (!ctx || !ctx.destination) return ctx && ctx.destination;
    try {
      if (ctx._v14BgmDuckGain && ctx._v14BgmDuckGain.gain) return ctx._v14BgmDuckGain;
      if (typeof ctx.createGain === "function") {
        var g = ctx.createGain();
        var sc = (typeof SL._v14MiningDuckScale === "number" && isFinite(SL._v14MiningDuckScale) && SL._v14MiningDuckScale > 0)
          ? SL._v14MiningDuckScale : 1;
        g.gain.value = sc;
        g.connect(ctx.destination);
        ctx._v14BgmDuckGain = g;
        SL._v14DuckRegistry.push({ ctx: ctx, gain: g });
        return g;
      }
    } catch (_) { void _; }
    return ctx.destination;
  };
})();
/* V14_BGM_DUCK_DEST_HELPER_END */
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
  }catch (_) { void _; }
  function saveCfg(){try{if(typeof localStorage!=="undefined")localStorage.setItem(STORE_KEY,JSON.stringify(cfg));}catch (_) { void _; }}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch (_) { void _; }}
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

  var ac=null,masterGain=null,noiseBuf=null,masterConnected=false;
  var playing=false,curMode="",stepIdx=0,nextTime=0,schedId=0,duckedTTS=false;

  function isGlobalMuted(){
    try{
      var A=SL.Audio;
      if(A){
        if(typeof A.isMuted==="function"&&A.isMuted())return true;
        if(typeof A.isEnabled==="function"&&!A.isEnabled())return true;
        if(A.muted===true||A.enabled===false)return true;
      }
    }catch (_) { void _; }
    return false;
  }
  function getAC(){
    var Ctx=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
    if(!Ctx)return null;
    try{
      if(!ac){
        ac=((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new Ctx());
        masterGain=ac.createGain();
        masterGain.gain.value=0;
        masterConnected=false;
        masterGain.connect((window.SL&&window.SL._v14BgmDest?window.SL._v14BgmDest(ac):ac.destination));
        var len=Math.floor(ac.sampleRate*0.06);
        noiseBuf=ac.createBuffer(1,len,ac.sampleRate);
        var ch=noiseBuf.getChannelData(0);
        for(var i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);
      }
      if(ac.state==="suspended")ac.resume().catch(function (e) { void e; });
      return ac;
    }catch(_){return null;}
  }
  function targetGain(){return (!playing||!cfg.enabled||isGlobalMuted())?0:cfg.volume*(duckedTTS?0.52:1.0);}
  function syncGain(tc){
    if(!ac||!masterGain)return;
    try{var n=ac.currentTime;masterGain.gain.cancelScheduledValues(n);masterGain.gain.setTargetAtTime(targetGain(),n,tc||0.045);}catch (_) { void _; }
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
  function ensureMasterConnected(on){
    if(!ac||!masterGain)return;
    try{
      if(on&&!masterConnected){masterGain.connect(ac.destination);masterConnected=true;}
      else if(!on&&masterConnected){masterGain.disconnect();masterConnected=false;}
    }catch (_) { void _; }
  }
  function pump(){
    if(!playing||!ac)return;
    if(!manualMode&&!detectQuiz()){stop(true);return;}
    if(ac.state==="suspended"){try{ac.resume().catch(function (e) { void e; });}catch (_) { void _; }return;}
    var tr=(curMode==="hirameki")?TRACK_HIRA:TRACK_STD,sd=60/tr.bpm/4;
    if(nextTime<ac.currentTime-0.25)nextTime=ac.currentTime+0.02;
    while(nextTime<ac.currentTime+0.13){scheduleStep(nextTime,stepIdx);nextTime+=sd;stepIdx=(stepIdx+1)%128;}
  }
  /* Duck / restore SL.Audio BGM bus (keeps SE bus audible!) */
  var bgmHeld=false,savedElems=[];
  function duckGameBGM(on){
    on=!!on;
    if(on===bgmHeld)return;
    var A=SL.Audio;
    try{
      /*V14_QGATE_CALL*/ if(A&&typeof A.setQuizBgmMute==="function"){A.setQuizBgmMute(!!on,on?0.035:0.16);}else if(A&&typeof A.setBgmDuck==="function"){A.setBgmDuck(on?0.0001:1.0,on?0.06:0.16);}
    }catch (_) { void _; }
    if(on&&!bgmHeld){
      bgmHeld=true;savedElems=[];
      if(typeof document!=="undefined"){
        var aus=document.querySelectorAll("audio");
        for(var a=0;a<aus.length;a++)if(!aus[a].paused){savedElems.push({el:aus[a],v:aus[a].volume});aus[a].volume=0;}
      }
    }else if(!on&&bgmHeld){
      bgmHeld=false;
      for(var i=0;i<savedElems.length;i++){try{savedElems[i].el.volume=savedElems[i].v;}catch (_) { void _; }}
      savedElems=[];
    }
  }
  function _v15IsBattleActive(){
    try{
      if(window.SL&&window.SL.Battle&&typeof window.SL.Battle.isActive==="function"&&window.SL.Battle.isActive())return true;
      var bo=typeof document!=="undefined"?document.getElementById("battle-overlay"):null;
      if(bo&&bo.classList&&bo.classList.contains("open"))return true;
      if(bo&&typeof getComputedStyle==="function"){var bcs=getComputedStyle(bo);if(bcs&&bcs.display!=="none"&&bcs.visibility!=="hidden"&&parseFloat(bcs.opacity||"1")>0.01){var br=bo.getBoundingClientRect();if(br.width>50&&br.height>50)return true;}}
    }catch (_) { void _; }
    return false;
  }
  function _v15IsMiningActive(){
    try{
      if(window.SL&&typeof window.SL._isMiningPopupActive==="function"&&window.SL._isMiningPopupActive())return true;
      if(typeof document==="undefined"||!document.querySelectorAll)return false;
      var MRE=(window.SL&&window.SL.EXPLORE_BANNER_RE)||/(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
      var nodes=document.querySelectorAll("div,section,aside,dialog,[role=dialog]");
      for(var i=0;i<nodes.length;i++){
        var el=nodes[i];
        if(!el||el===document.body||el===document.documentElement||el.id==="battle-overlay"||el.id==="menu-overlay")continue;
        if(el.querySelector&&el.querySelector("#game-canvas"))continue;
        if(el.getAttribute&&el.getAttribute("data-v14-m10s-hidden")==="1")continue;
        var tx=String(el.textContent||"").replace(/\s+/g," ").trim();
        var _isExAttr=!!(el.getAttribute&&(el.getAttribute("data-sl-explore-banner")==="1"||el.getAttribute("data-sl-explore-quiz")==="1"));
        if(!_isExAttr&&(!tx||tx.length>8000||!MRE.test(tx)))continue;
        var cs=window.getComputedStyle?window.getComputedStyle(el):null;
        if(cs&&(cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity||"1")<=0.01))continue;
        var r=el.getBoundingClientRect?el.getBoundingClientRect():null;
        if(r&&r.width>20&&r.height>20)return true;
      }
    }catch (_) { void _; }
    return false;
  }
  function _v15ShouldBlockQuizBgm(){ return _v15IsBattleActive() || _v15IsMiningActive(); }
  window.SL._v15ShouldBlockQuizBgm = _v15ShouldBlockQuizBgm;
  function start(mode){/*V14_EV_START_GUARD*/
    try{
      if(window.SL&&window.SL._isBossPrePopupActive&&window.SL._isBossPrePopupActive())return;
      if(_v15ShouldBlockQuizBgm()){stop(true);return false;}
      if(!manualMode&&!detectQuiz())return;
    }catch (_) { void _; }
    if(SL.V14QuizBGM&&SL.V14QuizBGM._ansCoolUntil&&Date.now()<SL.V14QuizBGM._ansCoolUntil)return;
    var m=(mode==="hirameki")?"hirameki":"std";
    if(!cfg.enabled||isGlobalMuted())return false;
    var ctx=getAC();if(!ctx)return false;
    ensureMasterConnected(true);
    duckGameBGM(true);
    if(playing&&curMode===m){syncGain(0.045);return true;}
    curMode=m;
    if(!playing){
      playing=true;stepIdx=0;nextTime=ctx.currentTime+0.025;
      /*V14_PUMP0*/ pump(); if(!schedId){schedId=setInterval(pump,25);if(schedId&&schedId.unref)schedId.unref();}
    }
    syncGain(0.05);updateBtn();return true;
  }
  function stop(force){/*V14_EV_STOP_GUARD*/
    if(SL.V14QuizBGM){SL.V14QuizBGM._evHold=false;SL.V14QuizBGM._tdHold=false;}
    if(force){manualMode="";manualUntil=0;hookMode="";hookAt=0;}
    if(!playing&&!bgmHeld&&!masterConnected)return;
    playing=false;curMode="";
    if(schedId){clearInterval(schedId);schedId=0;}
    try{if(ac&&masterGain){var _tn=ac.currentTime;masterGain.gain.cancelScheduledValues(_tn);masterGain.gain.setValueAtTime(0,_tn);}}catch (_) { void _; }
    ensureMasterConnected(false);
    duckGameBGM(false);updateBtn();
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
  var EXCL="#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud,#v14-qbgm-btn";

  function notifyQuizStart(mode){
    if(_v15ShouldBlockQuizBgm()){stop(true);return false;}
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
  function isNonQuizSubpanel(sp){/*V14_BOSS_INTRO_NONQUIZ*/if(window.SL&&SL.V14Audio5&&SL.V14Audio5.isBossIntroText&&SL.V14Audio5.isBossIntroText(sp&&sp.textContent))return true;
    if(sp.querySelector(".hirameki-subj-grid"))return true;
    var skc=document.getElementById("sk-cancel"),bic=document.getElementById("bi-cancel");
    if((skc&&isVis(skc))||(bic&&isVis(bic)))return true;
    var tx=sp.textContent||"";
    if(/個別の知識や技能/.test(tx)&&/統合的な理解/.test(tx)&&/個別の思考力/.test(tx))return true;
    if(/教科をえら|教科を選|段階をえら|段階を選|難易度を選|なかまにしますか|仲間にしますか/.test(tx))return true;
    return false;
  }
  function isNonQuizChoiceText(t){
    var x=String(t||"").replace(/\s+/g," ");
    return /ボス戦|に挑む|挑戦しますか|準備する|やめておく|危険なステージ|星域ショップ|行商人|購入|次元の門|転移先|仲間を逃がす|セーブ|ロード|難易度|学年設定|表示モード|リセット|タイトルに戻る|じゅもん・とくぎ|★ひらめき【[12]\/3|つぎへすすむ|つづきをよむ/.test(x);
  }
  function detectQuiz(){
    if(typeof document==="undefined")return null;
    if(window.SL&&window.SL._isBossPrePopupActive&&window.SL._isBossPrePopupActive())return null;
    if(_v15ShouldBlockQuizBgm())return null;
    if(manualMode&&Date.now()<manualUntil)return {mode:manualMode,sig:"_manual_"+manualMode};
    var _btl=document.getElementById("battle-overlay");
    var _bqm0=document.getElementById("sl-battle-quiz-modal");
    var _cmd0=document.getElementById("battle-cmd");
    if(_btl&&isVis(_btl)&&!(_bqm0&&isVis(_bqm0))&&_cmd0&&isVis(_cmd0))return null;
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
      var spTx=(sp.textContent||"").slice(0,260);
      var isMenuSub=!!sp.querySelector(".hirameki-subj-grid,#hsubj-cancel,[data-hsubj],[data-htier],[data-skill],[data-item]")||isNonQuizChoiceText(spTx);
      if(!isMenuSub&&!isNonQuizSubpanel(sp)){
        var sItems=collectChoiceItems(sp);
        if(sItems.length>=3&&!isNonQuizChoiceText(sItems.join(" "))){
          var isH=sp.classList.contains("hirameki-mode")||hookMode==="hirameki"||HIRA_RE.test(spTx);
          return {mode:isH?"hirameki":"std",sig:"sp|"+sItems.join("|")};
        }
      }
    }
    var cb=document.getElementById("choice-box")||document.getElementById("choices-box");
    var db=document.getElementById("dialogue-box")||document.getElementById("dialog-box");
    if(cb&&isVis(cb)){
      var cItems=collectChoiceItems(cb);
      if(cItems.length>=3){
        var dt=((db&&isVis(db)?db.textContent:"")||"").replace(/\s+/g," ").trim();
        /*V14_BOSS_INTRO_CBGUARD*/
        if(window.SL&&SL.V14Audio5&&SL.V14Audio5.isBossIntroPopupActive&&SL.V14Audio5.isBossIntroPopupActive())return null;
        var _cbAll=dt+" "+cItems.join(" ");
        if(!isNonQuizChoiceText(_cbAll)&&(QUIZ_Q_RE.test(dt)||/腕試し|クイズ|【問題】|出題|テスト|試験/.test(dt))){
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
    try{ttsBusy=!!(window.speechSynthesis&&window.speechSynthesis.speaking);}catch (_) { void _; }
    if(ttsBusy!==duckedTTS){duckedTTS=ttsBusy;syncGain(0.08);}
    var d=detectQuiz();
    if(d&&d.sig===answeredSig&&(Date.now()-answeredAt)<4000)d=null;
    if(d&&cfg.enabled&&!isGlobalMuted()){
      lastSig=d.sig;offCnt=0;
      if(!playing||curMode!==d.mode)start(d.mode);else duckGameBGM(true);
    }else{
      if(!d){lastSig="";hookMode="";}
      if(playing||bgmHeld||masterConnected){offCnt=0;stop(true);}
    }
    updateBtn();
  }
  function wrapAudioSE(){
    var A=SL.Audio;if(!A||typeof A.playSE!=="function"||A._v14QbgmSeWrap)return;
    A._v14QbgmSeWrap=true;var origSE=A.playSE;
    A.playSE=function(name){
      try{if(playing&&(name==="spark"||name==="wrong"||name==="atk_miss"||name==="fanfare"||name==="run"||name==="recruit"))notifyQuizEnd(true);}catch (_) { void _; }
      return origSE.apply(this,arguments);
    };
  }
  function init(){
    if(typeof window==="undefined"||typeof document==="undefined")return;
    wrapAudioSE();setTimeout(wrapAudioSE,400);
    var unl=function(){if(ac&&ac.state==="running")return;getAC();};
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
    try{ var c = getAC(); if(c && c.state==="suspended") c.resume().catch(function (e) { void e; }); }catch (_) { void _; }
  }
  api.primeAudio = unlockCtx;
  api.clearCooldown = function(){ api._ansCoolUntil = 0; };
  api.startHiramekiEvent = function(){
    if(!detectQuiz()){stop(true);return false;}
    evActive = true;
    api._evHold = false;
    api._ansCoolUntil = 0;
    unlockCtx();
    try{ curMode = "hirameki"; }catch (_) { void _; }
    try{ start("hirameki"); api._evHold = true; return true; }catch (_) { void _; }
    try{ api._evHold = true; }catch (_) { void _; }
    return false;
  };
  api.stopHiramekiEvent = function(){
    var was = evActive || api._evHold;
    evActive = false;
    api._evHold = false;
    if(!was) return false;
    try{ stop(); return true; }catch (_) { void _; }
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
    } catch (_) { void _; }
    return false;
  }

  function getVol() {/*VOL_SCALE:1.0*/
    try {
      if (SL.Audio && typeof SL.Audio.getVolume === "function") {
        var v = Number((SL.Audio.getVolume()*(window.SL&&window.SL._v14MiningDuckScale!=null?window.SL._v14MiningDuckScale:1)/*V14_MINING_VOL_HOOK*/));
        if (isFinite(v) && v >= 0) return Math.min(0.18, Math.max(0.03, v * 0.14));
      }
    } catch (_) { void _; }
    return 0.1;
  }

  function ensureAC() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = ((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new AC());
      if (ac.state === "suspended") ac.resume().catch(function (e) { void e; });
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
    g.connect((window.SL&&window.SL._v14BgmDest?window.SL._v14BgmDest(ctx):ctx.destination));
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
    if (SL._v15ShouldBlockQuizBgm && SL._v15ShouldBlockQuizBgm()) { stopTvBgm(0); return false; }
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
    if (SL._v15ShouldBlockQuizBgm && SL._v15ShouldBlockQuizBgm()) { stopTvBgm(0); return false; }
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

/* V14_TV_BGM_SYNC_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizBGM = SL.V14QuizBGM || {});
  if (SL.V14TvBgmBridge && SL.V14TvBgmBridge._ver === 3) return;

  var suspended = false;
  var inStartDepth = 0;
  var resumeTimer = 0;
  var watchTimer = 0;
  var sawQuizPlaying = false;
  var idleTicks = 0;
  var pausedTargets = [];

  function clearResumeTimer() {
    if (resumeTimer) {
      try { clearTimeout(resumeTimer); } catch (_) { void _; }
      resumeTimer = 0;
    }
  }

  function stopWatch() {
    if (watchTimer) {
      try { clearInterval(watchTimer); } catch (_) { void _; }
      watchTimer = 0;
    }
    sawQuizPlaying = false;
    idleTicks = 0;
  }

  function isGlobalMuted() {
    try {
      if (SL.Audio && typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return true;
      if (SL.Audio && typeof SL.Audio.isEnabled === "function" && !SL.Audio.isEnabled()) return true;
      if (SL.Audio && typeof SL.Audio.isBgmEnabled === "function" && !SL.Audio.isBgmEnabled()) return true;
    } catch (_) { void _; }
    return false;
  }

  function isQuizPlayingNow() {
    try {
      return typeof Q.isPlaying === "function" && !!Q.isPlaying();
    } catch (_) {
      return false;
    }
  }

  function getTrackName(obj) {
    if (!obj) return "";
    try {
      if (typeof obj.getCurrentTrack === "function") {
        var t1 = obj.getCurrentTrack();
        if (typeof t1 === "string" && t1) return t1;
      }
      if (typeof obj.getTrack === "function") {
        var t2 = obj.getTrack();
        if (typeof t2 === "string" && t2) return t2;
      }
      var keys = ["currentTrack", "currentId", "trackId", "current", "_track", "_currentTrack", "track"];
      for (var i = 0; i < keys.length; i++) {
        var v = obj[keys[i]];
        if (typeof v === "string" && v) return v;
      }
    } catch (_) { void _; }
    return "";
  }

  function isExplicitlyStopped(obj) {
    if (!obj) return true;
    try {
      if (typeof obj.isPlaying === "function" && !obj.isPlaying()) return true;
      if (typeof obj.isPlaying === "boolean" && !obj.isPlaying) return true;
      if (typeof obj.isPaused === "function" && obj.isPaused()) return true;
      if (obj.paused === true) return true;
      if (obj._playing === false && obj.playing !== true && obj.active !== true) return true;
    } catch (_) { void _; }
    return false;
  }

  function isObjPlaying(obj) {
    if (!obj || isExplicitlyStopped(obj)) return false;
    try {
      if (typeof obj.isPlaying === "function") return !!obj.isPlaying();
      if (typeof obj.isPlaying === "boolean") return obj.isPlaying;
      if (obj._playing === true || obj.playing === true || obj.active === true) return true;
      if (getTrackName(obj)) return true;
    } catch (_) { void _; }
    return false;
  }

  function hasTarget(obj) {
    for (var i = 0; i < pausedTargets.length; i++) {
      if (pausedTargets[i].obj === obj) return true;
    }
    return false;
  }

  function pauseOneEngine(name, obj) {
    if (!obj || obj === Q || obj === SL.Audio || hasTarget(obj)) return false;
    if (isExplicitlyStopped(obj)) return false;

    try {
      if (typeof obj.pause === "function" && (typeof obj.resume === "function" || typeof obj.play === "function")) {
        obj.pause();
        pausedTargets.push({ kind: "pause", name: name, obj: obj });
        return true;
      }
      if (typeof obj.pauseBgm === "function" && typeof obj.resumeBgm === "function") {
        obj.pauseBgm();
        pausedTargets.push({ kind: "pauseBgm", name: name, obj: obj });
        return true;
      }
      if (typeof obj.pauseBGM === "function" && typeof obj.resumeBGM === "function") {
        obj.pauseBGM();
        pausedTargets.push({ kind: "pauseBGM", name: name, obj: obj });
        return true;
      }
      if (typeof obj.setDuck === "function") {
        obj.setDuck(true, 0);
        pausedTargets.push({ kind: "duck", name: name, obj: obj });
        return true;
      }
      if (typeof obj.duck === "function") {
        obj.duck(true);
        pausedTargets.push({ kind: "duckfn", name: name, obj: obj });
        return true;
      }
      if (typeof obj.setBgmVolume === "function" && typeof obj.getBgmVolume === "function" && isObjPlaying(obj)) {
        var pbv = obj.getBgmVolume();
        if (typeof pbv === "number" && pbv > 0) {
          obj.setBgmVolume(0);
          pausedTargets.push({ kind: "bgmvol", name: name, obj: obj, prevVol: pbv });
          return true;
        }
      }
      if (typeof obj.setVolume === "function" && typeof obj.getVolume === "function" && isObjPlaying(obj)) {
        var pv = obj.getVolume();
        if (typeof pv === "number" && pv > 0) {
          obj.setVolume(0);
          pausedTargets.push({ kind: "vol", name: name, obj: obj, prevVol: pv });
          return true;
        }
      }
      if (typeof obj.setMuted === "function" && typeof obj.isMuted === "function" && !obj.isMuted() && isObjPlaying(obj)) {
        obj.setMuted(true);
        pausedTargets.push({ kind: "muted", name: name, obj: obj });
        return true;
      }
      if (typeof obj.stop === "function" && typeof obj.play === "function" && isObjPlaying(obj)) {
        var tr = getTrackName(obj);
        if (tr) {
          obj.stop();
          pausedTargets.push({ kind: "stopplay", name: name, obj: obj, track: tr });
          return true;
        }
      }
      var gNode = obj.bgmGain || obj.masterGain || obj._bgmGain;
      if (gNode && gNode.gain && typeof gNode.gain.value === "number" && gNode.gain.value > 0 && isObjPlaying(obj)) {
        var pg = gNode.gain.value;
        gNode.gain.value = 0;
        pausedTargets.push({ kind: "gain", name: name, obj: obj, node: gNode, prevGain: pg });
        return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function pauseAudioFallback() {
    if (!SL.Audio || hasTarget(SL.Audio)) return false;
    // SL.Audio.setVolume は番組BGM・じゃじゃんSE音量に連動するため触らない
    try {
      if (typeof SL.Audio.pauseBgm === "function") {
        SL.Audio.pauseBgm();
        pausedTargets.push({ kind: "audiobgm", name: "Audio", obj: SL.Audio });
        return true;
      }
      if (typeof SL.Audio.pauseBGM === "function") {
        SL.Audio.pauseBGM();
        pausedTargets.push({ kind: "audioBGM", name: "Audio", obj: SL.Audio });
        return true;
      }
      if (typeof SL.Audio.duckBgm === "function") {
        SL.Audio.duckBgm(true);
        pausedTargets.push({ kind: "audioduck", name: "Audio", obj: SL.Audio });
        return true;
      }
      if (typeof SL.Audio.duckBGM === "function") {
        SL.Audio.duckBGM(true);
        pausedTargets.push({ kind: "audioDUCK", name: "Audio", obj: SL.Audio });
        return true;
      }
      if (typeof SL.Audio.setBgmVolume === "function" && typeof SL.Audio.getBgmVolume === "function") {
        var pv = SL.Audio.getBgmVolume();
        if (typeof pv === "number" && pv > 0) {
          SL.Audio.setBgmVolume(0);
          pausedTargets.push({ kind: "audiobgmvol", name: "Audio", obj: SL.Audio, prevVol: pv });
          return true;
        }
      }
      if (typeof SL.Audio.stopBgm === "function" && typeof SL.Audio.playBgm === "function") {
        var tr = getTrackName(SL.Audio);
        if (tr) {
          SL.Audio.stopBgm();
          pausedTargets.push({ kind: "audiostopplay", name: "Audio", obj: SL.Audio, track: tr });
          return true;
        }
      }
    } catch (_) { void _; }
    return false;
  }

  function suspendBaseBgm() {
    clearResumeTimer();
    if (suspended) return;
    pausedTargets = [];

    var cands = [
      ["EpicFieldBGM", SL.EpicFieldBGM],
      ["V12BGM", SL.V12BGM],
      ["V12BGMEngine", SL.V12BGMEngine],
      ["BGMEngine", SL.BGMEngine],
      ["BGM", SL.BGM]
    ];
    for (var i = 0; i < cands.length; i++) {
      pauseOneEngine(cands[i][0], cands[i][1]);
    }
    if (pausedTargets.length === 0) {
      pauseAudioFallback();
    }
    suspended = true;
  }

  function resumeBaseBgmNow() {
    clearResumeTimer();
    stopWatch();
    if (!suspended) return;
    suspended = false;
    var list = pausedTargets.slice();
    pausedTargets = [];
    var mutedNow = isGlobalMuted();

    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || !it.obj) continue;
      try {
        if (it.kind === "pause") {
          if (!mutedNow) {
            if (typeof it.obj.resume === "function") it.obj.resume();
            else if (typeof it.obj.play === "function") it.obj.play();
          }
        } else if (it.kind === "pauseBgm") {
          if (!mutedNow) it.obj.resumeBgm();
        } else if (it.kind === "pauseBGM") {
          if (!mutedNow) it.obj.resumeBGM();
        } else if (it.kind === "duck") {
          it.obj.setDuck(false);
        } else if (it.kind === "duckfn") {
          if (typeof it.obj.unduck === "function") it.obj.unduck();
          else it.obj.duck(false);
        } else if (it.kind === "bgmvol") {
          it.obj.setBgmVolume(it.prevVol);
        } else if (it.kind === "vol") {
          it.obj.setVolume(it.prevVol);
        } else if (it.kind === "muted") {
          it.obj.setMuted(false);
        } else if (it.kind === "stopplay") {
          if (!mutedNow && !isObjPlaying(it.obj)) it.obj.play(it.track);
        } else if (it.kind === "gain") {
          if (it.node && it.node.gain) it.node.gain.value = it.prevGain;
        } else if (it.kind === "audiobgm") {
          if (!mutedNow && typeof SL.Audio.resumeBgm === "function") SL.Audio.resumeBgm();
        } else if (it.kind === "audioBGM") {
          if (!mutedNow && typeof SL.Audio.resumeBGM === "function") SL.Audio.resumeBGM();
        } else if (it.kind === "audioduck") {
          if (typeof SL.Audio.unduckBgm === "function") SL.Audio.unduckBgm();
          else SL.Audio.duckBgm(false);
        } else if (it.kind === "audioDUCK") {
          if (typeof SL.Audio.unduckBGM === "function") SL.Audio.unduckBGM();
          else SL.Audio.duckBGM(false);
        } else if (it.kind === "audiobgmvol") {
          SL.Audio.setBgmVolume(it.prevVol);
        } else if (it.kind === "audiostopplay") {
          if (!mutedNow && !isObjPlaying(SL.Audio)) SL.Audio.playBgm(it.track);
        }
      } catch (_) { void _; }
    }
  }

  function scheduleResumeBaseBgm(delayMs) {
    if (!suspended || inStartDepth > 0) return;
    var d = (typeof delayMs === "number" && delayMs >= 0) ? delayMs : 180;
    if (d === 0) {
      if (!isQuizPlayingNow()) resumeBaseBgmNow();
      return;
    }
    clearResumeTimer();
    resumeTimer = setTimeout(function () {
      resumeTimer = 0;
      if (inStartDepth > 0 || isQuizPlayingNow()) return;
      resumeBaseBgmNow();
    }, d);
    if (resumeTimer && resumeTimer.unref) resumeTimer.unref();
  }

  function startWatch() {
    if (typeof Q.isPlaying !== "function") return;
    stopWatch();
    if (isQuizPlayingNow()) sawQuizPlaying = true;
    watchTimer = setInterval(function () {
      if (!suspended) { stopWatch(); return; }
      if (inStartDepth > 0) return;
      if (isQuizPlayingNow()) {
        sawQuizPlaying = true;
        idleTicks = 0;
      } else if (sawQuizPlaying) {
        stopWatch();
        scheduleResumeBaseBgm(180);
      } else {
        idleTicks++;
        if (idleTicks >= 6) {
          stopWatch();
          resumeBaseBgmNow();
        }
      }
    }, 400);
    if (watchTimer && watchTimer.unref) watchTimer.unref();
  }

  function wrapMethod(fnName, mode) {
    var orig = Q[fnName];
    if (typeof orig !== "function" || orig._v14TvBridgeV3) return;
    var wrapped = function () {
      if (mode === "start") {
        var wasSuspended = suspended;
        inStartDepth++;
        var sret;
        try {
          suspendBaseBgm();
          sret = orig.apply(this, arguments);
        } finally {
          inStartDepth--;
        }
        if (inStartDepth === 0) {
          clearResumeTimer();
          if (!wasSuspended && sret === false) {
            resumeBaseBgmNow();
          } else {
            startWatch();
          }
        }
        return sret;
      }
      var ret = orig.apply(this, arguments);
      if (inStartDepth > 0) return ret;
      if (mode === "stop_immediate") {
        resumeBaseBgmNow();
      } else {
        scheduleResumeBaseBgm(180);
      }
      return ret;
    };
    wrapped._v14TvBridgeV3 = true;
    Q[fnName] = wrapped;
  }

  var startNames = ["startHiramekiEvent", "startQuizBgm", "startQuiz", "startThinking", "start4Choice", "start"];
  var stopNames = ["stopHiramekiEvent", "stopQuizBgm", "stopQuiz", "stopThinking", "stop4Choice", "stop"];
  var immNames = ["forceStopAfterAnswer", "forceStop", "stopNow", "stopAll"];
  var wrappedList = [];

  for (var si = 0; si < startNames.length; si++) {
    if (typeof Q[startNames[si]] === "function") {
      wrapMethod(startNames[si], "start");
      wrappedList.push(startNames[si]);
    }
  }
  for (var di = 0; di < stopNames.length; di++) {
    if (typeof Q[stopNames[di]] === "function") {
      wrapMethod(stopNames[di], "stop_debounce");
      wrappedList.push(stopNames[di]);
    }
  }
  for (var ii = 0; ii < immNames.length; ii++) {
    if (typeof Q[immNames[ii]] === "function") {
      wrapMethod(immNames[ii], "stop_immediate");
      wrappedList.push(immNames[ii]);
    }
  }

  SL.V14TvBgmBridge = {
    _ver: 3,
    wrappedMethods: wrappedList,
    suspendBaseBgm: suspendBaseBgm,
    resumeBaseBgmNow: resumeBaseBgmNow,
    scheduleResumeBaseBgm: scheduleResumeBaseBgm,
    isSuspended: function () { return suspended; },
    getPausedNames: function () { return pausedTargets.map(function (x) { return x.name + ":" + x.kind; }); }
  };
})();
/* V14_TV_BGM_SYNC_END */

/* V14_MINING_BGM_DUCK_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V14MiningBgmDuck && SL.V14MiningBgmDuck._ver === 2) return;

  var duckRatio = 0.12;
  var active = false;
  var preDuckUntil = 0;
  var savedTargets = [];
  var scanTimer = 0;
  var settleTimer = 0;

  SL._v14MiningDuckScale = 1;
  SL._v14DuckRegistry = SL._v14DuckRegistry || [];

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
    } catch (_) { void _; }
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

  function isMiningQuizVisible() {
    if (typeof document === "undefined" || !document.body || !document.querySelectorAll) return false;
    var all = document.querySelectorAll("div,section,aside,dialog,[role='dialog']");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!el || el === document.body || el.id === "battle-overlay" || el.id === "menu-overlay") continue;
      if (el.querySelector && el.querySelector("#game-canvas")) continue;
      if (!isTreeVisible(el)) continue;
      var txt = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (txt.length < 35 || txt.length > 8000) continue;
      var _exRe = (SL && SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
      var _hasExQuizAttr = !!(el.getAttribute && el.getAttribute("data-sl-explore-quiz") === "1");
      if (!_hasExQuizAttr && !_exRe.test(txt)) continue;
      // フィールドの小バナー（挑戦 / × のみ）は除外し、クイズモーダル本体のみ対象
      var isModal =
        /【単元】|【節】|正解報酬\s*[:：]|テンポ最適化|今回は見送る|まだ習ってない|[？?]/.test(txt) ||
        !!(el.querySelector && el.querySelector(".v12-qswap-bar,#v12-pass,#v12-tm,.v14-td-wrap,.v14-td-host"));
      if (!isModal) continue;
      var btns = el.querySelectorAll ? el.querySelectorAll("button").length : 0;
      if (btns >= 2 || (el.querySelector && el.querySelector(".v14-td-wrap,.v14-td-host"))) {
        return true;
      }
    }
    return false;
  }

  function applyRegistryGain(scale) {
    var reg = SL._v14DuckRegistry || [];
    for (var i = 0; i < reg.length; i++) {
      var it = reg[i];
      if (!it || !it.gain || !it.gain.gain) continue;
      var gp = it.gain.gain;
      var now = (it.ctx && typeof it.ctx.currentTime === "number") ? it.ctx.currentTime : 0;
      try {
        if (typeof gp.cancelScheduledValues === "function") gp.cancelScheduledValues(now);
        if (typeof gp.setValueAtTime === "function" && typeof gp.linearRampToValueAtTime === "function") {
          var curV = (typeof gp.value === "number" && isFinite(gp.value)) ? gp.value : (scale < 1 ? 1 : duckRatio);
          gp.setValueAtTime(curV, now);
          gp.linearRampToValueAtTime(scale, now + 0.08);
        }
        gp.value = scale;
      } catch (_) { void _; }
    }
    if (settleTimer) { try { clearTimeout(settleTimer); } catch (_) { void _; } }
    settleTimer = setTimeout(function () {
      settleTimer = 0;
      var target = active ? duckRatio : 1;
      var reg2 = SL._v14DuckRegistry || [];
      for (var j = 0; j < reg2.length; j++) {
        var r2 = reg2[j];
        if (r2 && r2.gain && r2.gain.gain) {
          try { r2.gain.gain.value = target; } catch (_) { void _; }
        }
      }
    }, 100);
    if (settleTimer && settleTimer.unref) settleTimer.unref();
  }

  function duckEngine(obj) {
    if (!obj) return;
    try {
      if (typeof obj.setDuck === "function") {
        obj.setDuck(true, duckRatio);
        savedTargets.push({ kind: "duck", obj: obj });
        return;
      }
      if (typeof obj.setBgmVolume === "function" && typeof obj.getBgmVolume === "function") {
        var pbv = obj.getBgmVolume();
        if (typeof pbv === "number" && pbv > 0) {
          obj.setBgmVolume(+(pbv * duckRatio).toFixed(4));
          savedTargets.push({ kind: "bgmvol", obj: obj, prev: pbv });
          return;
        }
      }
      if (obj !== SL.Audio && typeof obj.setVolume === "function" && typeof obj.getVolume === "function") {
        var pv = obj.getVolume();
        if (typeof pv === "number" && pv > 0) {
          obj.setVolume(+(pv * duckRatio).toFixed(4));
          savedTargets.push({ kind: "vol", obj: obj, prev: pv });
          return;
        }
      }
      var gNode = obj.bgmGain || obj._bgmGain || (obj !== SL.Audio && (obj.masterGain || obj._masterGain || obj.gainNode));
      if (gNode && gNode.gain && typeof gNode.gain.value === "number" && gNode.gain.value > 0) {
        var pg = gNode.gain.value;
        gNode.gain.value = +(pg * duckRatio).toFixed(4);
        savedTargets.push({ kind: "gain", obj: obj, node: gNode, prev: pg });
      }
    } catch (_) { void _; }
  }

  function applyDuck() {
    SL._v14MiningDuckScale = duckRatio;
    applyRegistryGain(duckRatio);
    if (active) return;
    active = true;
    savedTargets = [];

    var engines = [
      SL.V14QuizBGM,
      SL.V14AdaptiveQBGM,
      SL.EpicFieldBGM,
      SL.V12BGM,
      SL.V12BGMEngine,
      SL.BGMEngine,
      SL.BGM,
      SL.Audio
    ];
    var seen = [];
    for (var i = 0; i < engines.length; i++) {
      var eng = engines[i];
      if (!eng || seen.indexOf(eng) !== -1) continue;
      seen.push(eng);
      duckEngine(eng);
    }
  }

  function restoreDuck() {
    SL._v14MiningDuckScale = 1;
    applyRegistryGain(1);
    if (!active) return;
    active = false;
    var list = savedTargets.slice();
    savedTargets = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || !it.obj) continue;
      try {
        if (it.kind === "duck") it.obj.setDuck(false);
        else if (it.kind === "bgmvol") it.obj.setBgmVolume(it.prev);
        else if (it.kind === "vol") it.obj.setVolume(it.prev);
        else if (it.kind === "gain" && it.node && it.node.gain) it.node.gain.value = it.prev;
      } catch (_) { void _; }
    }
  }

  function sync() {
    var shouldDuck = isMiningQuizVisible() || Date.now() < preDuckUntil;
    if (shouldDuck) {
      applyDuck();
    } else if (active) {
      restoreDuck();
    }
    return active;
  }

  function schedSync() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      sync();
    }, 60);
    if (scanTimer && scanTimer.unref) scanTimer.unref();
  }

  function onGlobalChallengeClick(ev) {
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn || btn.disabled) return;
    var bt = String(btn.textContent || "").replace(/\s+/g, "").trim();
    if (/^(?:挑戦|ちょうせん)$/.test(bt)) {
      var parTxt = String((btn.parentElement && btn.parentElement.textContent) || "");
      var _exRe2 = (SL && SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
      var _inExBanner = !!(btn.closest && btn.closest("[data-sl-explore-banner='1']"));
      if (_inExBanner || _exRe2.test(parTxt) || /(?:採掘|キラキラ|きらきら|噴水|ご利益|焚き火|隠し通路)/.test(parTxt)) {
        preDuckUntil = Date.now() + 3000;
        applyDuck();
      }
    }
  }

  function init() {
    sync();
    if (typeof document !== "undefined" && document.addEventListener && !document._v14MiningDuckBound) {
      document._v14MiningDuckBound = true;
      document.addEventListener("pointerdown", onGlobalChallengeClick, true);
      document.addEventListener("click", onGlobalChallengeClick, true);
    }
    if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.body) {
      var mo = new MutationObserver(schedSync);
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
    }
    var iv = setInterval(sync, 250);
    if (iv && iv.unref) iv.unref();
  }

  SL.V14MiningBgmDuck = {
    _ver: 3,
    boost: function (ms) { preDuckUntil = Math.max(preDuckUntil, Date.now() + (Number(ms) || 3000)); applyDuck(); },
    sync: sync,
    isActive: function () { return active; },
    isMiningQuizVisible: isMiningQuizVisible,
    getRatio: function () { return duckRatio; },
    setRatio: function (r) {
      if (typeof r !== "number" || !isFinite(r) || r <= 0 || r > 1) return;
      var was = active;
      if (was) restoreDuck();
      duckRatio = r;
      if (was) applyDuck();
    },
    restore: restoreDuck
  };

  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/* V14_MINING_BGM_DUCK_END */

/* V14_AUDIO5_QUIZBGM_PATCH_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizBGM = SL.V14QuizBGM || {});
  if (Q._v14Audio5SeqVer >= 4) return;
  Q._v14Audio5SeqVer = 4;

  var seWaitTimer = 0;
  var pendingStartFn = null;
  var pendingStartArgs = null;
  var waitingForSe = false;
  var chimeEndAt = 0;
  var fieldStoppedCount = 0;

  function isBossPopupNow() {
    try {
      if (SL.V14Audio5 && typeof SL.V14Audio5.isBossIntroPopupActive === "function") {
        return !!SL.V14Audio5.isBossIntroPopupActive();
      }
    } catch (_) { void _; }
    return false;
  }

  function clearPendingSeStart() {
    if (seWaitTimer) {
      try { clearTimeout(seWaitTimer); } catch (_) { void _; }
      seWaitTimer = 0;
    }
    pendingStartFn = null;
    pendingStartArgs = null;
    waitingForSe = false;
  }

  function getChimeRemainMs() {
    var now = Date.now();
    var endTs = chimeEndAt;
    try {
      if (SL.V14QuizFanfare && typeof SL.V14QuizFanfare.lastChimeEndAt === "number") {
        endTs = Math.max(endTs, SL.V14QuizFanfare.lastChimeEndAt);
      }
    } catch (_) { void _; }
    var rem = endTs - now;
    if (rem <= 0) return 0;
    return Math.min(1200, rem);
  }

  Q.notifyChimePlayed = function (durMs) {
    var d = (typeof durMs === "number" && isFinite(durMs) && durMs > 0) ? Math.min(1200, durMs) : 580;
    chimeEndAt = Math.max(chimeEndAt, Date.now() + d);
    return chimeEndAt;
  };

  Q.getSeqState = function () {
    return {
      ver: 4,
      waitingForSe: waitingForSe,
      chimeEndAt: chimeEndAt,
      remainMs: getChimeRemainMs(),
      fieldStoppedCount: fieldStoppedCount,
      hiramekiActive: typeof Q.isHiramekiEventActive === "function" ? !!Q.isHiramekiEventActive() : false
    };
  };

  function wrapStartMethod(name) {
    var orig = Q[name];
    if (typeof orig !== "function" || orig._v14Audio5Wrapped) return;
    var wrapped = function () {
      var args = Array.prototype.slice.call(arguments);
      if (isBossPopupNow() || (SL._v15ShouldBlockQuizBgm && SL._v15ShouldBlockQuizBgm())) {
        clearPendingSeStart();
        return false;
      }
      var rem = getChimeRemainMs();
      if (rem > 15) {
        clearPendingSeStart();
        waitingForSe = true;
        pendingStartFn = orig;
        pendingStartArgs = args;
        try {
          if (SL.Audio && typeof SL.Audio.setQuizBgmMute === "function") SL.Audio.setQuizBgmMute(true, 0.04);
        } catch (_) { void _; }
        seWaitTimer = setTimeout(function () {
          var fn = pendingStartFn;
          var a = pendingStartArgs;
          clearPendingSeStart();
          if (isBossPopupNow() || (SL._v15ShouldBlockQuizBgm && SL._v15ShouldBlockQuizBgm())) {
            try { if (SL.Audio && typeof SL.Audio.setQuizBgmMute === "function") SL.Audio.setQuizBgmMute(false, 0.06); } catch (_) { void _; }
            return;
          }
          if (typeof fn === "function") {
            try { fn.apply(Q, a || []); } catch (_) { void _; }
          }
        }, rem + 25);
        if (seWaitTimer && seWaitTimer.unref) seWaitTimer.unref();
        return true;
      }
      clearPendingSeStart();
      return orig.apply(Q, args);
    };
    wrapped._v14Audio5Wrapped = true;
    wrapped._v14Audio5Orig = orig;
    Q[name] = wrapped;
  }

  function wrapStopMethod(name) {
    var orig = Q[name];
    if (typeof orig !== "function" || orig._v14Audio5StopWrapped) return;
    var wrapped = function () {
      clearPendingSeStart();
      return orig.apply(Q, arguments);
    };
    wrapped._v14Audio5StopWrapped = true;
    wrapped._v14Audio5Orig = orig;
    Q[name] = wrapped;
  }

  ["start", "startTvQuizBgm", "startHiramekiEvent", "startQuizBgm"].forEach(wrapStartMethod);
  ["stop", "stopTvQuizBgm", "stopHiramekiEvent", "forceStopAfterAnswer"].forEach(wrapStopMethod);

  if (typeof Q.detectQuiz === "function" && !Q.detectQuiz._v14Audio5BossWrapped) {
    var origDetect = Q.detectQuiz;
    var wrappedDetect = function () {
      if (isBossPopupNow()) return null;
      return origDetect.apply(Q, arguments);
    };
    wrappedDetect._v14Audio5BossWrapped = true;
    Q.detectQuiz = wrappedDetect;
  }

  Q.stopAllForField = function () {
    var _wasRunning = !!(waitingForSe || Q._evHold || Q._tdHold || (typeof Q.isPlaying === "function" && Q.isPlaying()) || (typeof Q.isHiramekiEventActive === "function" && Q.isHiramekiEventActive()));
    clearPendingSeStart();
    chimeEndAt = 0;
    Q._evHold = false;
    Q._tdHold = false;
    try { if (typeof Q.stopHiramekiEvent === "function") Q.stopHiramekiEvent(); } catch (_) { void _; }
    try { if (typeof Q.stopTvQuizBgm === "function") Q.stopTvQuizBgm(0); } catch (_) { void _; }
    try { if (typeof Q.stop === "function") Q.stop(); } catch (_) { void _; }
    try { if (SL.V14QuizTTS && typeof SL.V14QuizTTS.stopAllForField === "function") SL.V14QuizTTS.stopAllForField(); } catch (_) { void _; }
    if (_wasRunning) {
      try {
        if (SL.Audio && typeof SL.Audio.setQuizBgmMute === "function") SL.Audio.setQuizBgmMute(false, 0.08);
        if (SL.Audio && typeof SL.Audio.setBgmDuck === "function") SL.Audio.setBgmDuck(1.0, 0.08);
      } catch (_) { void _; }
    }
    fieldStoppedCount++;
    return true;
  };
})();
/* V14_AUDIO5_QUIZBGM_PATCH_END */

/* V14_OUTER_FIELD_STOP_HOOK_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizBGM = SL.V14QuizBGM || {});
  var NON_BATTLE_RE = /^(?:field|town|village|castle|shrine|dungeon|tower|world|map|park|inn|shop|title|menu|ending|overworld|explore)/i;

  function installOuterFieldStop() {
    var A = SL.Audio;
    if (!A || typeof A.playBGM !== "function" || A.playBGM._v14OuterFieldStopWrapped) return;
    var prev = A.playBGM;
    var wrapped = function (name) {
      var baseKey = String(name || "").split("@")[0];
      if (NON_BATTLE_RE.test(baseKey)) {
        var hasQ = false;
        try { hasQ = !!(typeof Q.detectQuiz === "function" && Q.detectQuiz()); } catch (_) { void _; }
        if (!hasQ && typeof Q.stopAllForField === "function") {
          try { Q.stopAllForField(); } catch (_) { void _; }
        }
      }
      return prev.apply(A, arguments);
    };
    wrapped._v14OuterFieldStopWrapped = true;
    A.playBGM = wrapped;
  }

  installOuterFieldStop();
  Q.installOuterFieldStop = installOuterFieldStop;
})();
/* V14_OUTER_FIELD_STOP_HOOK_END */
