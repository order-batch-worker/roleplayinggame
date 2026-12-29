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
/* v14_quiz_tts.js v2 */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14QuizTTS&&SL.V14QuizTTS._ver===2)return;
  var Q_BOX=["sl-battle-quiz-modal", "quiz-box", "quiz-overlay", "quiz-modal", "quiz-popup", "battle-quiz", "quiz-panel", "quiz-area", "q-box"],Q_TXT=["quiz-question", "quiz-q", "quiz-text", "battle-quiz-q", "battle-quiz-text", "q-text"],Q_CHO=["quiz-choices", "battle-quiz-choices", "quiz-options", "quiz-answers", "q-choices"],D_BOX=["dialogue-box", "dialog-box", "dlg-box", "dialog-panel", "dialog-window", "dialog", "message-box"],C_BOX=["choice-box", "choices-box", "choice-panel", "choice-popup", "choice-overlay", "choice-list", "choices"];
  var STORE_KEY="sl_v14_tts_cfg_v4";
  var PRESETS=[
    {rate:0.70,short:"0.7x",label:"超ゆっくり"},
    {rate:0.80,short:"0.8x",label:"ゆっくり"},
    {rate:0.90,short:"0.9x",label:"ややゆっくり"},
    {rate:1.00,short:"1.0x",label:"ふつう"},
    {rate:1.15,short:"1.15x",label:"やや速"},
    {rate:1.30,short:"1.3x",label:"速め"},
    {rate:1.50,short:"1.5x",label:"かなり速い"},
    {rate:1.80,short:"1.8x",label:"超速"}
  ];
  var INTRO_MODES=[
    {id:"both",btn:"🔔",label:"チャイム＋もんだい！"},
    {id:"chime",btn:"🎵",label:"チャイムのみ"},
    {id:"voice",btn:"🗣️",label:"もんだい！のみ"},
    {id:"off",btn:"🔕",label:"前奏なし"}
  ];
  var SPEED_PROMPT_VER=2;
  var cfg={enabled:true,rate:1.00,readChoices:false,introMode:"both",userDecided:false,speedPromptV:0};
  function getGradeAutoRate(){
    try{
      var st=SL.State&&typeof SL.State.get==="function"?SL.State.get():null;
      var g=(st&&st.playerGrade)||(st&&Array.isArray(st.quizGrades)&&st.quizGrades[0])||"";
      if(g==="小1"||g==="小2")return 0.80;
      if(g==="小3"||g==="小4")return 0.90;
      if(g==="小5"||g==="小6")return 1.00;
      if(g==="中1"||g==="中2")return 1.00;
      if(g==="中3")return 1.15;
    }catch (_) { void _; }
    return 1.15;
  }
  function applyGradeAutoRateIfUndecided(){
    if(cfg.userDecided)return cfg.rate;
    var ar=getGradeAutoRate();
    if(Math.abs(cfg.rate-ar)>0.02){cfg.rate=ar;updatePill();}
    return cfg.rate;
  }
  /*V14_TTS_RATE_115*/try{
    var _h4=typeof localStorage!=="undefined"&&localStorage.getItem(STORE_KEY);
    if(_h4){
      var _p4=JSON.parse(_h4);
      if(_p4&&typeof _p4==="object"){
        if(typeof _p4.enabled==="boolean")cfg.enabled=_p4.enabled;
        if(typeof _p4.rate==="number"&&_p4.rate>=0.7&&_p4.rate<=2.0){var _np=PRESETS[3],_nd=99;for(var _pi=0;_pi<PRESETS.length;_pi++){var _dd=Math.abs(PRESETS[_pi].rate-_p4.rate);if(_dd<_nd){_nd=_dd;_np=PRESETS[_pi];}}cfg.rate=_np.rate;}
        cfg.readChoices=false; /*V15_NO_CHOICE_READ*/
        if(typeof _p4.speedPromptV==="number")cfg.speedPromptV=_p4.speedPromptV;
        if(typeof _p4.userDecided==="boolean")cfg.userDecided=(_p4.userDecided && cfg.speedPromptV>=SPEED_PROMPT_VER);
        if(typeof _p4.introMode==="string")cfg.introMode=_p4.introMode;
      }
    }else{cfg.rate=1.00;}
  }catch(_){cfg.rate=1.00;}
  function saveCfg(){try{if(typeof localStorage!=="undefined")localStorage.setItem(STORE_KEY,JSON.stringify(cfg));}catch (_) { void _; }}
  function hasSynth(){return typeof window!=="undefined"&&!!window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function";}
  function introInfo(){for(var i=0;i<INTRO_MODES.length;i++)if(INTRO_MODES[i].id===cfg.introMode)return INTRO_MODES[i];return INTRO_MODES[0];}
  function presetFor(r){var b=PRESETS[3],bd=99;for(var i=0;i<PRESETS.length;i++){var d=Math.abs(PRESETS[i].rate-r);if(d<bd){bd=d;b=PRESETS[i];}}return b;}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch (_) { void _; }}

  var ac=null,chimeGain=null,chimeOscs=[],unlocked=false;
  function getAC(){
    var Ctx=typeof window!=="undefined"&&(window.AudioContext||window.webkitAudioContext);
    if(!Ctx)return null;
    try{if(!ac)ac=((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new Ctx());if(ac.state==="suspended")ac.resume();}catch(_){return null;}
    return ac;
  }
  function stopChime(){
    try{
      if(ac&&chimeGain){var n=ac.currentTime;chimeGain.gain.cancelScheduledValues(n);chimeGain.gain.setTargetAtTime(0.0001,n,0.015);}
      for(var i=0;i<chimeOscs.length;i++){try{chimeOscs[i].stop();}catch (_) { void _; }}
    }catch (_) { void _; }
    chimeOscs=[];chimeGain=null;
  }
  function _v15IsQuizResultShowing(){
    try{
      if(typeof document==="undefined")return false;
      var RES_RE=/(?:⭕\s*せいかい|❌\s*(?:おしい|ざんねん)|正解！|大正解|不正解|【かいせつ】|【解説】|報酬を獲得|を手に入れた|ボーナス獲得)/;
      var isVisEl=function(el){
        if(!el||el.hidden)return false;
        if(el.style&&(el.style.display==="none"||el.style.visibility==="hidden"))return false;
        var cs=window.getComputedStyle?window.getComputedStyle(el):null;
        if(cs&&(cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity||"1")<=0.01))return false;
        return true;
      };
      var bqf=document.getElementById("sl-bq-feedback");
      if(bqf&&isVisEl(bqf)&&String(bqf.textContent||"").trim().length>0)return true;
      var tdf=document.querySelector(".v14-td-fb.ok,.v14-td-fb.ng,.v14-td-wrap[data-v14-td-locked=\"1\"]");
      if(tdf&&isVisEl(tdf))return true;
      var sp=document.getElementById("battle-subpanel");
      if(sp&&sp.classList&&sp.classList.contains("open")&&isVisEl(sp)&&RES_RE.test(String(sp.textContent||"")))return true;
      if(document.body&&document.body.children){
        for(var i=document.body.children.length-1;i>=0;i--){
          var el=document.body.children[i];
          if(!el||el.id==="battle-overlay"||el.id==="menu-overlay"||el.id==="title-overlay")continue;
          if(!isVisEl(el))continue;
          var tx=String(el.textContent||"");
          if(tx.length>8&&tx.length<4000&&RES_RE.test(tx))return true;
        }
      }
    }catch (_) { void _; }
    return false;
  }
  SL._v15IsQuizResultShowing=_v15IsQuizResultShowing;
  function playQuizChime(){
    if(_v15IsQuizResultShowing()||Date.now()<(SL._v15AnsChimeBlockUntil||0))return 0;
    var _nowC=Date.now();
    if(_nowC-(SL._v15LastChimePlayedAt||0)<2400)return 0;
    SL._v15LastChimePlayedAt=_nowC;
    stopChime();
    try{if(SL.Audio&&typeof SL.Audio.isMuted==="function"&&SL.Audio.isMuted())return 0;}catch (_) { void _; }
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
      return 110;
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
    jaVoice=pickVoice(vs,"ja",[/nanami.*natural/i,/shiori.*natural/i,/mayu.*natural/i,/aoi.*natural/i,/google.*日本/i,/siri/i,/natural|neural|wavenet|studio|journey|chirp/i,/premium|プレミアム/i,/enhanced|拡張|高品質/i,/keita.*natural/i,/daichi.*natural/i,/naoki.*natural/i,/kyoko/i,/o-ren/i,/samsung/i,/haruka/i,/sayaka/i,/ayumi/i,/otoya/i,/hattori/i,/ichiro/i]);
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
  var runId=0,pTimer=0,sTimer=0,dTimer=0,gTimer=0,moTimer=0,kaTimer=0,duckRelTimer=0,speaking=false,speechKind="";
  var curUtt=null,liveUtts=[],hiEl=null,tracked=[],lastSig="",lastQuiz=null,pSig="",pTxt="",hookedChoices=null;
  var ttsDuckActive=false,lastSceneMapId="",lastBattleOpen=false,speechStartedAt=0,speechHadDlg=false,speechHadQuiz=false;
  function setTtsBgmDuck(on,ratio){
    if(duckRelTimer){clearTimeout(duckRelTimer);duckRelTimer=0;}
    try{
      var qbgmOn=!!(SL.V14QuizBGM&&typeof SL.V14QuizBGM.isPlaying==="function"&&SL.V14QuizBGM.isPlaying());
      if(on){
        ttsDuckActive=true;
        var lv=(typeof ratio==="number"&&isFinite(ratio))?ratio:0.14;
        if(!qbgmOn&&SL.Audio&&typeof SL.Audio.setBgmDuck==="function")SL.Audio.setBgmDuck(lv,0.05);
      }else{
        if(!ttsDuckActive)return;
        duckRelTimer=setTimeout(function(){
          duckRelTimer=0;
          if(speaking)return;
          ttsDuckActive=false;
          var qNow=!!(SL.V14QuizBGM&&typeof SL.V14QuizBGM.isPlaying==="function"&&SL.V14QuizBGM.isPlaying());
          var mineDuck=(typeof SL._v14MiningDuckScale==="number"&&SL._v14MiningDuckScale<0.95);
          if(!qNow&&!mineDuck&&SL.Audio&&typeof SL.Audio.setBgmDuck==="function")SL.Audio.setBgmDuck(1.0,0.16);
        },180);
        if(duckRelTimer&&duckRelTimer.unref)duckRelTimer.unref();
      }
    }catch (_) { void _; }
  }
  function startKeepAlive(){
    if(kaTimer)return;
    kaTimer=setInterval(function(){
      if(!speaking){stopKeepAlive();return;}
      try{if(hasSynth()&&window.speechSynthesis.paused)window.speechSynthesis.resume();}catch (_) { void _; }
    },1500);
    if(kaTimer&&kaTimer.unref)kaTimer.unref();
  }
  function stopKeepAlive(){if(kaTimer){clearInterval(kaTimer);kaTimer=0;}}
  function clearHi(){if(hiEl&&hiEl.classList)hiEl.classList.remove("v14-tts-speaking");hiEl=null;}
  function setHi(el){clearHi();if(el&&el.classList){el.classList.add("v14-tts-speaking");hiEl=el;}}
  function clearAllLocalTimers(){
    if(pTimer){clearTimeout(pTimer);pTimer=0;}
    if(sTimer){clearTimeout(sTimer);sTimer=0;}
    if(dTimer){clearTimeout(dTimer);dTimer=0;}
    stopKeepAlive();
  }
  function stop(){
    runId++;
    clearAllLocalTimers();
    speaking=false;speechKind="";curUtt=null;liveUtts.length=0;clearHi();stopChime();
    setTtsBgmDuck(false);
    SL._v14LastCancelAt=Date.now();
    if(SL.V14QuizTTS&&typeof SL.V14QuizTTS._hardCancelRaw==="function"){
      try{SL.V14QuizTTS._hardCancelRaw();}catch (_) { void _; }
    }else if(hasSynth()){try{window.speechSynthesis.cancel();}catch (_) { void _; }}
    updatePill();
  }
  function chunkJa(txt){
    var t=String(txt||"").replace(/\s+/g," ").trim();
    if(!t)return [];
    // Phase19: Chromium系TTSの約15秒無音停止を回避する安全なチャンク長（38〜56字）
    var maxClause=(cfg.rate<=0.85)?38:((cfg.rate>=1.35)?56:46);
    var sents=t.split(/(?<=[。！？!?])/).map(function(x){return x.trim();}).filter(Boolean);
    if(!sents.length)sents=[t];
    function pushHardSplit(seg, outArr){
      var s=String(seg||"").trim();
      while(s.length>maxClause){
        var cut=-1;
        var minCut=Math.max(14,Math.floor(maxClause*0.55));
        for(var ci=maxClause;ci>=minCut;ci--){
          var ch=s.charAt(ci-1);
          if(/[、，。！？!?：；・）)」』】\s]/.test(ch)){cut=ci;break;}
        }
        if(cut<0){
          for(var cj=maxClause;cj>=minCut;cj--){
            if(/[はがをにでともへのや]/.test(s.charAt(cj-1))){cut=cj;break;}
          }
        }
        if(cut<0)cut=maxClause;
        outArr.push(s.slice(0,cut).trim());
        s=s.slice(cut).trim();
      }
      if(s)outArr.push(s);
    }
    var res=[];
    for(var si=0;si<sents.length;si++){
      var st=sents[si];
      if(st.length<=maxClause){res.push(st);continue;}
      var parts=st.split(/([、，：；])/);
      var buf="";
      for(var i=0;i<parts.length;i++){
        var p=parts[i];if(!p)continue;
        if(/^[、，：；]$/.test(p)){buf+=p;continue;}
        if(buf&&buf.length+p.length>maxClause&&buf.length>=14){pushHardSplit(buf,res);buf=p;}
        else buf+=p;
      }
      if(buf.trim()){
        if(res.length&&buf.trim().length<=10&&(res[res.length-1].length+buf.trim().length)<=maxClause&&!/[。！？!?]$/.test(res[res.length-1])){res[res.length-1]+=buf.trim();}
        else pushHardSplit(buf,res);
      }
    }
    return res.length?res:[t];
  }
  function isGenuineQuizPrompt(qText, choices, opts){
    if(opts&&opts.skipIntro)return false;
    var raw=String(qText||"").replace(/\s+/g," ").trim();
    if(!raw)return false;
    if(typeof isNonQuizPromptText==="function"&&isNonQuizPromptText(raw))return false;
    if(opts&&opts.isQuizContext===true)return true;
    var hasChoices=Array.isArray(choices)&&choices.length>=2;
    if(hasChoices&&QUIZ_Q.test(raw))return true;
    if(/【問題】|第\s*\d+\s*問|ひらめきクイズ|とどめの一撃/.test(raw))return true;
    return QUIZ_Q.test(raw)&&!/^(?:おはよう|こんにちは|こんばんは|ようこそ|ありがとう|お疲れ|パーティは|戦いを|無理せず)/.test(raw);
  }
  function buildQueue(qText,choices,btnEls,opts){
    var items=[],qs=splitLangSegments(cleanQuestion(qText));
    if(!(opts&&opts.skipIntro)&&qs.length&&(cfg.introMode==="both"||cfg.introMode==="voice")&&isGenuineQuizPrompt(qText,choices,opts)){
      items.push({lang:"ja-JP",text:"もんだい！",btn:null,gap:85,isIntro:true});
    }
    for(var i=0;i<qs.length;i++){
      var il=(i===qs.length-1);
      if(qs[i].lang==="ja-JP"){
        var cs=chunkJa(qs[i].text);
        for(var k=0;k<cs.length;k++){var _ck=cs[k],_gp=(il&&k===cs.length-1)?220:(/[。！？!?]$/.test(_ck)?250:(/[、，]$/.test(_ck)?105:55));items.push({lang:"ja-JP",text:_ck,btn:null,gap:_gp});}
      }else items.push({lang:qs[i].lang,text:qs[i].text,btn:null,gap:il?165:20});
    }
    if(false&&cfg.readChoices&&choices&&choices.length){ /*V15_NO_CHOICE_READ*/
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
    var _v15SpokenQMap=Object.create(null);
  SL._v16AutoSpokenKeys=SL._v16AutoSpokenKeys||Object.create(null);
  function _v15NormQ(q){return String(q||"").replace(/(?:第\s*\d+\s*問|問\s*\d+|【問題】|★ひらめき[^】]*】)/g,"").replace(/[\s\u3000▶▷►●・]/g,"").slice(0,180);}
  function speakQuiz(qText,choices,btnEls,force,opts){
    if((!force&&!cfg.enabled)||!hasSynth())return false;
    var _qk=_v15NormQ(qText);
    var _nowSq=Date.now();
    applyGradeAutoRateIfUndecided();
    if(!force&&!cfg.userDecided&&typeof SL._v15PromptFirstSpeed==="function"){
      SL._v15PromptFirstSpeed(function(){ speakQuiz(qText,choices,btnEls,false,opts); });
      return false;
    }
    if(!force&&_qk){
      var _mAt=typeof _v15SpokenQMap[_qk]==="number"?_v15SpokenQMap[_qk]:0;
      var _aAt=typeof SL._v16AutoSpokenKeys[_qk]==="number"?SL._v16AutoSpokenKeys[_qk]:0;
      var _lastAt=Math.max(_mAt,_aAt);
      if(_lastAt>0&&(_nowSq-_lastAt)<10000&&(speaking||_qk===lastSig||(_nowSq-_lastAt)<2500))return false;
    }
    SL._v139TtsActiveAt=_nowSq;
    SL._v139TtsPendingKey=_qk||"";
    if(force){try{if(SL.V14QuizTTS&&typeof SL.V14QuizTTS.allowManualRead==="function")SL.V14QuizTTS.allowManualRead(4000);}catch (_) { void _; }}
    else if(SL.V14QuizTTS&&typeof SL.V14QuizTTS._prepareQuizSpeech==="function"){
      try{if(SL.V14QuizTTS._prepareQuizSpeech(_qk,!!(opts&&opts.isQuizContext))===false)return false;}catch (_) { void _; }
    }
    refreshVoices();
    var queue=buildQueue(qText,choices,btnEls,opts);
    if(!queue.length)return false;
    if(_qk){
      _v15SpokenQMap[_qk]=_nowSq;
      SL._v16AutoSpokenKeys[_qk]=_nowSq;
      var _ks=Object.keys(_v15SpokenQMap);if(_ks.length>60)delete _v15SpokenQMap[_ks[0]];
      var _ks2=Object.keys(SL._v16AutoSpokenKeys);if(_ks2.length>60)delete SL._v16AutoSpokenKeys[_ks2[0]];
      try{var _vm=document.getElementById("v12-modal-overlay");if(_vm&&isVis(_vm))_vm.setAttribute("data-v16-tts-done",_qk);}catch (_) { void _; }
    }
    SL._v16LastSpokenText=String(qText||"").trim()||SL._v16LastSpokenText||"";
    var wasBusy=false;
    try{wasBusy=!!(speaking||window.speechSynthesis.speaking||window.speechSynthesis.pending);}catch (_) { void _; }
    stop();
    var _recentCancel=(Date.now()-(SL._v14LastCancelAt||0))<90;
    var _baseDelay=(wasBusy||_recentCancel)?125:45;
    var _useChime=(!force&&!_v15IsQuizResultShowing()&&Date.now()>=(SL._v15AnsChimeBlockUntil||0)&&!(opts&&opts.skipIntro)&&isGenuineQuizPrompt(qText,choices,opts)&&(cfg.introMode==="both"||cfg.introMode==="chime"));
    return runNaturalQueue(queue, "quiz", {
      btnEls: btnEls,
      force: !!force,
      duckRatio: 0.14,
      delayMs: _useChime ? Math.max(_baseDelay, playQuizChime()||125) : _baseDelay
    });
  }
  function runNaturalQueue(queue, kind, qOpts){
    var qo=qOpts||{};
    var myId=runId,idx=0;
    speaking=true;speechKind=kind||"quiz";tracked=(qo.btnEls||[]).slice();
    speechStartedAt=Date.now();
    try{
      var _d0=(typeof document!=="undefined")?document.getElementById("dialogue-box"):null;
      speechHadDlg=!!(_d0&&_d0.classList&&_d0.classList.contains("open"));
      var _v0=(typeof document!=="undefined")?document.getElementById("v12-modal-overlay"):null;
      var _b0=(typeof document!=="undefined")?document.getElementById("sl-battle-quiz-modal"):null;
      speechHadQuiz=!!((_v0&&isVis(_v0))||(_b0&&isVis(_b0)));
    }catch(_){speechHadDlg=false;speechHadQuiz=false;}
    setTtsBgmDuck(true, typeof qo.duckRatio==="number"?qo.duckRatio:0.14);
    startKeepAlive();
    if(speechKind==="quiz")showPillForActiveSpeech();
    updatePill();
    function next(){
      if(myId!==runId)return;
      if(sTimer){clearTimeout(sTimer);sTimer=0;}
      if(idx>=queue.length){
        speaking=false;speechKind="";curUtt=null;liveUtts.length=0;clearHi();stopKeepAlive();setTtsBgmDuck(false);updatePill();
        return;
      }
      var chunkIdx=idx;
      var it=queue[idx++];setHi(it.btn);
      var useEn=(it.lang==="en-US"&&!!enVoice);
      var rateBase=(typeof qo.explicitRate==="number"&&isFinite(qo.explicitRate))?qo.explicitRate:cfg.rate;
      var effRate=it.isIntro?Math.min(2.0,+(rateBase*1.02).toFixed(2)):(useEn?Math.max(0.65,Math.min(2.0,+(rateBase*0.92).toFixed(2))):rateBase);
      var startedAt=Date.now(),extCount=0,done=false,didStart=false,retryCount=0,startTimer=0;
      var clearStartTimer=function(){if(startTimer){clearTimeout(startTimer);startTimer=0;}};
      var adv=function(){
        if(done||myId!==runId)return;done=true;
        clearStartTimer();
        curUtt=null;
        if(sTimer){clearTimeout(sTimer);sTimer=0;}
        var gapMs=(SL.V14HumanTTS&&SL.V14HumanTTS.calcGap?SL.V14HumanTTS.calcGap(it,rateBase):Math.max(30,Math.round((it.gap||90)/Math.max(0.8,rateBase))));
        pTimer=setTimeout(next,gapMs);
      };
      var baseWait=Math.max(7000,Math.round((it.text.length*(useEn?260:480))/Math.max(0.55,effRate))+5500);
      function armWatch(ms){
        if(sTimer){clearTimeout(sTimer);sTimer=0;}
        sTimer=setTimeout(function(){
          if(done||myId!==runId)return;
          var stillSpeaking=false;
          try{stillSpeaking=!!(hasSynth()&&(window.speechSynthesis.speaking||window.speechSynthesis.pending));}catch (_) { void _; }
          if(stillSpeaking&&extCount<24&&(Date.now()-startedAt)<60000){
            extCount++;
            try{if(window.speechSynthesis.paused)window.speechSynthesis.resume();}catch (_) { void _; }
            armWatch(2500);
            return;
          }
          adv();
        },ms);
      }
      function dispatchChunk(isRetry){
        if(done||myId!==runId)return;
        var u=new SpeechSynthesisUtterance(it.text);curUtt=u;liveUtts.push(u);
        if(liveUtts.length>8)liveUtts.shift();
        if(useEn)u.voice=enVoice;else if(jaVoice)u.voice=jaVoice;
        u.lang=useEn?(enVoice.lang||"en-US"):"ja-JP";
        u.rate=effRate;
        u.pitch=it.isIntro?1.03:1.02;u.volume=1.0;
        u._v14Meta={
          isQuestion:(speechKind==="quiz"&&!it.isIntro),
          isDialogue:(speechKind==="dialogue"),
          isSample:(speechKind==="sample"),
          isIntro:!!it.isIntro,
          isManual:!!(qo.force||speechKind==="dialogue"||speechKind==="sample"||isRetry),
          isQueueChunk:true,
          queueRunId:myId,
          chunkIndex:chunkIdx,
          explicitRate:!!(typeof qo.explicitRate==="number"&&isFinite(qo.explicitRate)&&qo.explicitRate>0),
          baseRate:effRate
        };
        u.onstart=function(){
          if(curUtt!==u||myId!==runId)return;
          didStart=true;
          clearStartTimer();
          startedAt=Date.now();
        };
        u.onend=function(){
          if(curUtt!==u||myId!==runId)return;
          adv();
        };
        u.onerror=function(ev){
          if(done||curUtt!==u||myId!==runId)return;
          var errCode=ev&&ev.error?String(ev.error):"";
          // Phase 139: interrupted/canceled は外部停止や新規発話による中断のため絶対に自動リトライしない（冒頭1秒×3回リピート防止）
          if(errCode==="interrupted"||errCode==="canceled"){
            done=true;
            clearStartTimer();
            curUtt=null;
            return;
          }
          adv();
        };
        clearStartTimer();
        startTimer=setTimeout(function(){
          if(done||didStart||curUtt!==u||myId!==runId)return;
          var activeNow=false;
          try{activeNow=!!(hasSynth()&&(window.speechSynthesis.speaking||window.speechSynthesis.pending));}catch (_) { void _; }
          if(activeNow){didStart=true;return;}
          if(retryCount<1){
            retryCount++;
            try{if(window.speechSynthesis.paused)window.speechSynthesis.resume();}catch (_) { void _; }
            dispatchChunk(true);
          }else{
            adv();
          }
        },2800);
        armWatch(baseWait);
        try{if(window.speechSynthesis.paused)window.speechSynthesis.resume();window.speechSynthesis.speak(u);}catch(_){adv();}
      }
      dispatchChunk(false);
    }
    var _initDelay=(typeof qo.delayMs==="number"&&isFinite(qo.delayMs))?Math.max(0,qo.delayMs):0;
    if(_initDelay<=0){next();}else{pTimer=setTimeout(next,_initDelay);}
    return true;
  }
  function speakDialogue(text, speaker, opts){
    var _p77Kind=(opts&&opts.kind)?String(opts.kind):"";
    if(_p77Kind!=="quiz"&&_p77Kind!=="study_result"){
      try{
        var _bo77=(typeof document!=="undefined")?document.getElementById("battle-overlay"):null;
        var _inBtl=(SL.Battle&&typeof SL.Battle.isActive==="function"&&SL.Battle.isActive())||!!(_bo77&&_bo77.classList&&_bo77.classList.contains("open"));
        if(_inBtl)return false;
      }catch (_) { void _; }
    }
    if(!cfg.enabled||!hasSynth())return false;
    var raw=String(text||"").trim();
    if(!raw||!HAS_W.test(raw))return false;
    var _dlgNow=Date.now();
    var _dlgKey=raw.replace(/\s+/g,"").slice(0,160);
    if(!(opts&&opts.force)&&_dlgKey&&SL._v139DlgLastKey===_dlgKey&&(_dlgNow-(SL._v139DlgLastAt||0))<1800){
      return true;
    }
    SL._v139DlgLastKey=_dlgKey;
    SL._v139DlgLastAt=_dlgNow;
    SL._v139TtsActiveAt=_dlgNow;
    applyGradeAutoRateIfUndecided();
    refreshVoices();
    var segs=splitLangSegments(raw);
    var queue=[];
    for(var i=0;i<segs.length;i++){
      var il=(i===segs.length-1);
      if(segs[i].lang==="ja-JP"){
        var cs=chunkJa(segs[i].text);
        for(var k=0;k<cs.length;k++){
          var ck=cs[k];
          var gp=(il&&k===cs.length-1)?160:(/[。！？!?]$/.test(ck)?210:85);
          queue.push({lang:"ja-JP",text:ck,btn:null,gap:gp});
        }
      }else{
        queue.push({lang:segs[i].lang,text:segs[i].text,btn:null,gap:il?160:30});
      }
    }
    if(!queue.length)return false;
    var wasBusyDlg=false;
    try{wasBusyDlg=!!(speaking||window.speechSynthesis.speaking||window.speechSynthesis.pending);}catch (_) { void _; }
    stopForSceneChange("dialogue_next");
    SL._v16LastSpokenText=raw;
    var dlgRate=(opts&&typeof opts.rate==="number"&&isFinite(opts.rate)&&opts.rate>0)?Math.max(0.6,Math.min(2.0,opts.rate)):undefined;
    return runNaturalQueue(queue,"dialogue",{force:true,duckRatio:0.14,delayMs:wasBusyDlg?95:20,explicitRate:dlgRate});
  }
  function stopForSceneChange(reason){
    runId++;
    clearAllLocalTimers();
    speaking=false;speechKind="";curUtt=null;liveUtts.length=0;clearHi();stopChime();
    hookedChoices=null;lastSig="";pSig="";pTxt="";
    if(reason==="quiz_closed"||reason==="battle_start"||reason==="battle_end"||reason==="enter_battle"||reason==="leave_battle"||reason==="map_changed"){
      _v15SpokenQMap=Object.create(null);
      SL._v16AutoSpokenKeys=Object.create(null);
      if(SL.V14QuizTTS&&typeof SL.V14QuizTTS._resetPromptDedupe==="function"){try{SL.V14QuizTTS._resetPromptDedupe();}catch (_) { void _; }}
      if(SL.V14QuizTTS&&typeof SL.V14QuizTTS._resetUnifiedDedupe==="function"){try{SL.V14QuizTTS._resetUnifiedDedupe();}catch (_) { void _; }}
    }
    if(SL.V14QuizTTS&&typeof SL.V14QuizTTS._hardCancelRaw==="function"){
      try{SL.V14QuizTTS._hardCancelRaw();}catch (_) { void _; }
    }else if(hasSynth()){
      try{window.speechSynthesis.cancel();}catch (_) { void _; }
    }
    setTtsBgmDuck(false);
    updatePill();
    return true;
  }

  var EXCL="#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov,#v14-bh-ov,#v14-tts-pill,#v14-tts-hud,#v14-tts-spd-hud,#v14-tts-rep-hud,#v14-tts-spd-pop,#v15-first-speed-modal,#v16-party-quick-pop,#v16-giveup-confirm-overlay,#v16-island-overlay,#v14-park-overlay,#v16-synergy-overlay,#v16-gacha-overlay,.topbar,.hud-bar,#gamepad";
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
  function isNonQuizPromptText(t){
    var x=String(t||"").replace(/\s+/g," ");
    return /ボス戦|に挑む|挑戦しますか|準備する|やめておく|危険なステージ|星域ショップ|行商人|購入|売却|次元の門|転移先|仲間を逃がす|セーブ|ロード|難易度|学年設定|表示モード|リセット|タイトルに戻る|じゅもん・とくぎ|★ひらめき【[12]\/3|は\s*どうする[？?]|あきらめますか|休みますか|泊まりますか|回復しますか|よろしいですか|どうしますか|旅立ちの朝|最終目的|ミニゲーム広場|ほしぞらアイランド|家庭学習提出|学びの連動ボード|パーティ状態|所持ゴールド/.test(x);
  }
  function isBossPreActive(){
    try{
      if(window.SL&&window.SL._isBossPrePopupActive&&window.SL._isBossPrePopupActive())return true;
    }catch (_) { void _; }
    return false;
  }
  function detectQuiz(){
    if(typeof document==="undefined")return null;
    if(isBossPreActive())return null;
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
    var v12m=document.getElementById("v12-modal-overlay");
    if(v12m&&isVis(v12m)){
      var v12r=document.getElementById("v12-res");
      if(v12r&&isVis(v12r)&&String(v12r.textContent||"").trim().length>0)return null;
      var v12c=document.getElementById("v12-choices");
      if(v12c){
        var v12bs=v12c.querySelectorAll("button[data-v12c],button.choice-btn"),vres=[];
        for(var vi=0;vi<v12bs.length;vi++){if(!v12bs[vi].disabled&&isVis(v12bs[vi])){var vt=cleanChoiceLead(v12bs[vi].textContent||"");if(vt)vres.push({el:v12bs[vi],txt:vt});}}
        if(vres.length>=2){
          var vq="";
          var vdivs=v12m.querySelectorAll("div");
          for(var vd=0;vd<vdivs.length;vd++){
            var de=vdivs[vd];
            if(!de||de.id==="v12-choices"||de.id==="v12-res"||de.id==="v12-fa-box"||de.id==="v12-hint-line"||de.id==="v12-qswap-host")continue;
            if(de.closest&&de.closest("#v12-choices,#v12-res,.quiz-meta-box"))continue;
            if(de.querySelector&&de.querySelector("button,div"))continue;
            var dt=String(de.textContent||"").replace(/\s+/g," ").trim();
            if(dt.length>=10&&(QUIZ_Q.test(dt)||/[？?。]$/.test(dt))&&!/^(?:残り|現在\d+月|正解すると)/.test(dt)){vq=dt;break;}
          }
          if(vq)return mkRes(vq,vres,v12c);
        }
      }
      return null;
    }
    var qBox=firstVis(Q_BOX),qCho=firstVis(Q_CHO),qTxt=firstVis(Q_TXT);
    if(qCho){var b1=getBtns(qCho);if(b1.length>=3){var t1=(qTxt&&isVis(qTxt)?(qTxt.textContent||"").trim():"")||findQText(qCho,qBox||document);if(t1.length>=4)return mkRes(t1,b1,qCho);}}
    if(qBox){var b2=getBtns(qBox);if(b2.length>=3){var t2=(qTxt&&isVis(qTxt)?(qTxt.textContent||"").trim():"")||findQText(null,qBox);if(t2.length>=4)return mkRes(t2,b2,qBox);}}
    var btl=document.getElementById("battle-overlay");
    if(isVis(btl)){
      var b3Raw=getBtns(btl).filter(function(o){return !(o.el&&o.el.closest&&o.el.closest("#battle-cmd-grid,#battle-subpanel:not(.hirameki-mode)"));});
      if(b3Raw.length>=3){
        var t3=findQText(null,btl);
        var b3Tx=b3Raw.map(function(o){return o.txt||"";}).join(" ");
        if(t3&&t3.length>=5&&!isNonQuizPromptText(t3+" "+b3Tx)&&QUIZ_Q.test(t3))return mkRes(t3,b3Raw,b3Raw[0].el.parentElement||btl);
      }
    }
    var cBox=firstVis(C_BOX),dBox=firstVis(D_BOX);
    if(cBox&&dBox){
      var b4=getBtns(cBox);
      if(b4.length>=3){
        var dq=((document.getElementById("dlg-text")||document.getElementById("dialogue-text")||document.getElementById("dialog-text")||dBox).textContent||"").trim();
        var spEl=document.getElementById("dlg-speaker")||document.getElementById("dialog-speaker")||document.getElementById("dialog-name");
        var spTx=spEl?(spEl.textContent||""):"";
        var allBtnTx=b4.map(function(o){return o.txt||"";}).join(" ");
        if(!isNonQuizPromptText(spTx+" "+dq+" "+allBtnTx)&&dq.length>=5&&
          (QUIZ_Q.test(dq)||/腕試し|クイズ|問題|出題|テスト|試験/.test(spTx)))return mkRes(dq,b4,cBox);
      }
    }
    if(hookedChoices&&(Date.now()-hookedChoices.at)<30000&&cBox){
      var b5=getBtns(cBox);
      var b5Tx=b5.map(function(o){return o.txt||"";}).join(" ");
      if(b5.length>=3&&!isNonQuizPromptText(hookedChoices.q+" "+b5Tx)&&QUIZ_Q.test(hookedChoices.q))return mkRes(hookedChoices.q,b5,cBox);
    }
    var allB=document.querySelectorAll("button,[role=button]"),par=[],grp=[];
    for(var i=0;i<allB.length;i++){
      if(!isChoiceBtn(allB[i]))continue;
      if(allB[i].closest&&allB[i].closest("#battle-cmd-grid,#battle-subpanel:not(.hirameki-mode),#dialogue-box,#choice-box"))continue;
      var pe=allB[i].parentElement;if(!pe)continue;
      var pi=par.indexOf(pe);if(pi<0){par.push(pe);grp.push([allB[i]]);}else grp[pi].push(allB[i]);
    }
    for(var g=0;g<grp.length;g++){
      var fb=filterBtns(grp[g]);if(fb.length<3||fb.length>4)continue;
      var anc=par[g];
      // 親コンテナ内に明示的な問題文要素がある場合のみクイズ扱い（無関係なdlg-text流用による誤読を根治）
      var qt=findQText(anc,anc.parentElement||anc);
      var fbTx=fb.map(function(o){return o.txt||"";}).join(" ");
      if(qt&&!isNonQuizPromptText(qt+" "+fbTx)&&qt.length>=6&&QUIZ_Q.test(qt))return mkRes(qt.slice(-300),fb,anc);
    }
    return null;
  }
  function replayTargetText(skipIntro){
    var cur=detectQuiz();
    if(cur&&cur.q){lastQuiz=cur;return speakQuiz(cur.q,cur.choices,cur.btns,true,{skipIntro:!!skipIntro});}
    var fb=String(SL._v16LastSpokenText||"").trim();
    if(fb)return speakQuiz(fb,[],[],true,{skipIntro:true});
    if(lastQuiz&&lastQuiz.q)return speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true,{skipIntro:!!skipIntro});
    return false;
  }
  function setRate(newRate,autoReplay){
    var pr=presetFor(Number(newRate)||1.00);
    cfg.rate=pr.rate;cfg.userDecided=true;cfg.speedPromptV=SPEED_PROMPT_VER;saveCfg();updatePill();closeSpeedPop();
    toast("読上スピード: "+pr.label+"（"+pr.short+"）");
    if(autoReplay!==false&&cfg.enabled)replayTargetText(true);
    return pr.rate;
  }
  function slowerOneStep(){
    unlockAudio();
    var cp=presetFor(cfg.rate),curIdx=0;
    for(var i=0;i<PRESETS.length;i++)if(Math.abs(PRESETS[i].rate-cp.rate)<0.02){curIdx=i;break;}
    var nextIdx=Math.max(0,curIdx-1);
    var pr=PRESETS[nextIdx];
    cfg.rate=pr.rate;cfg.enabled=true;cfg.userDecided=true;cfg.speedPromptV=SPEED_PROMPT_VER;saveCfg();updatePill();closeSpeedPop();
    toast(nextIdx===curIdx?("もっともゆっくり（"+pr.short+"）でもう一度読みます"):("もう少しゆっくり（"+pr.short+"・"+pr.label+"）で読みます"));
    return replayTargetText(true);
  }
  function closeSpeedPop(){
    if(typeof document==="undefined")return;
    var pop=document.getElementById("v14-tts-spd-pop");
    if(pop&&pop.parentNode)pop.parentNode.removeChild(pop);
  }
  function toggleSpeedPop(){
    if(typeof document==="undefined"||!document.body)return;
    var ex=document.getElementById("v14-tts-spd-pop");
    if(ex){closeSpeedPop();return;}
    var pop=document.createElement("div");pop.id="v14-tts-spd-pop";
    var _pt=document.querySelector(".topbar"),_ph=document.querySelector(".hud-bar"),_pp=document.getElementById("v14-tts-pill");var _pBase=Math.max(_pt?_pt.getBoundingClientRect().bottom:0,(_ph&&_ph.getBoundingClientRect().height>0)?_ph.getBoundingClientRect().bottom:0,(_pp&&_pp.classList.contains("show")&&_pp.getBoundingClientRect().height>0)?_pp.getBoundingClientRect().bottom:0);pop.style.cssText="position:fixed;top:"+Math.max(48,Math.round(_pBase)+6)+"px;right:8px;z-index:2147482600;display:flex;flex-wrap:wrap;gap:4px;max-width:min(320px,94vw);padding:7px;border-radius:12px;background:rgba(15,23,42,0.97);border:1.5px solid #38bdf8;box-shadow:0 8px 24px rgba(0,0,0,0.65);";
    pop.onclick=function(e){e.stopPropagation();};
    for(var i=0;i<PRESETS.length;i++){
      (function(p){
        var on=Math.abs(p.rate-cfg.rate)<0.02;
        var b=document.createElement("button");b.type="button";
        b.setAttribute("data-v16-pill-spd",String(p.rate));
        b.textContent=p.short+" "+p.label;
        b.style.cssText="padding:4px 8px;border-radius:8px;font-size:11.5px;font-weight:800;cursor:pointer;border:1.5px solid "+(on?"#facc15":"#475569")+";background:"+(on?"#0369a1":"#1e293b")+";color:#f8fafc;";
        b.onclick=function(e){e.stopPropagation();unlockAudio();setRate(p.rate,true);};
        pop.appendChild(b);
      })(PRESETS[i]);
    }
    document.body.appendChild(pop);
  }
  function cycleRate(){
    var idx=0,cp=presetFor(cfg.rate);
    for(var i=0;i<PRESETS.length;i++)if(PRESETS[i].rate===cp.rate){idx=(i+1)%PRESETS.length;break;}
    return setRate(PRESETS[idx].rate,speaking);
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
    try{
      if(speaking||window.speechSynthesis.speaking||window.speechSynthesis.pending)return;
      var u=new SpeechSynthesisUtterance(" ");u.volume=0;u.rate=2;u.lang="ja-JP";window.speechSynthesis.speak(u);
    }catch (_) { void _; }
  }
  function toggleEnabled(){
    unlockAudio();cfg.enabled=!cfg.enabled;saveCfg();
    if(!cfg.enabled)stop();else if(lastQuiz)speakQuiz(lastQuiz.q,lastQuiz.choices,lastQuiz.btns,true);
    updatePill();
    toast("クイズ読上: "+(cfg.enabled?"ON（"+presetFor(cfg.rate).label+" "+presetFor(cfg.rate).short+"）":"OFF"));
  }
  function replay(){unlockAudio();cfg.enabled=true;saveCfg();updatePill();return replayTargetText(true);}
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
      "#v14-tts-hud,#v14-tts-spd-hud,#v14-tts-rep-hud{padding:3px 7px;border-radius:7px;border:1.5px solid #38bdf8;background:rgba(15,23,42,.92);color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;margin-left:2px;white-space:nowrap;z-index:9990;position:static}"+
      "#v14-tts-spd-hud{border-color:#facc15;color:#fef08a;font-weight:800}"+
      "#v14-tts-rep-hud{border-color:#4ade80;color:#bbf7d0;font-weight:800}"+
      "#v14-tts-hud.floating{position:fixed;bottom:10px;right:8px;margin-left:0}";
    document.head.appendChild(s);
  }
  function ensurePill(){
    if(typeof document==="undefined"||!document.body)return null;
    injectCss();
    var p=document.getElementById("v14-tts-pill");if(p)return p;
    p=document.createElement("div");p.id="v14-tts-pill";
    var bT=document.createElement("button"),bR=document.createElement("button"),bS=document.createElement("button"),bP=document.createElement("button"),bV=document.createElement("button"),bI=document.createElement("button");
    bT.type=bR.type=bS.type=bP.type=bV.type=bI.type="button";
    bT.id="v14-tts-tog";bR.id="v14-tts-spd";bS.id="v14-tts-slower";bP.id="v14-tts-rep";bV.id="v14-tts-voice";bI.id="v14-tts-int";
    bS.textContent="🐢 少しゆっくり";bS.title="もう少しゆっくり読む（1段階遅くして読み直す）";
    bP.textContent="🔁 もう一度読む";bP.title="もう一度読む（Rキー）";
    bV.textContent="🎙️ 声";bV.title="自然な声を選択・試し聞き";
    bT.onclick=function(e){e.stopPropagation();closeSpeedPop();toggleEnabled();};
    bR.onclick=function(e){e.stopPropagation();toggleSpeedPop();};
    bS.onclick=function(e){e.stopPropagation();slowerOneStep();};
    bP.onclick=function(e){e.stopPropagation();closeSpeedPop();replay();};
    bV.onclick=function(e){e.stopPropagation();closeSpeedPop();if(SL.V14HumanTTS&&typeof SL.V14HumanTTS.openPicker==="function")SL.V14HumanTTS.openPicker();};
    bI.onclick=function(e){e.stopPropagation();closeSpeedPop();cycleIntro();};
    p.onclick=function(e){e.stopPropagation();};
    p.appendChild(bT);p.appendChild(bR);p.appendChild(bS);p.appendChild(bP);p.appendChild(bV);p.appendChild(bI);document.body.appendChild(p);
    return p;
  }
  function showPillForActiveSpeech(){
    var p=ensurePill();if(!p)return;
    var tb=document.querySelector(".topbar"),hb=document.querySelector(".hud-bar");
    var tbB=tb?tb.getBoundingClientRect().bottom:0,hbR=hb?hb.getBoundingClientRect():null,hbB=(hbR&&hbR.height>0)?hbR.bottom:0;
    var topPx=Math.max(48,Math.round(Math.max(tbB,hbB))+6);
    p.style.top=topPx+"px";p.style.right="8px";p.style.left="auto";p.style.maxWidth="calc(100vw - 16px)";p.style.flexWrap="wrap";p.style.justifyContent="flex-end";
    if(!p.classList.contains("show"))p.classList.add("show");
    updatePill();
  }
  function ensureHud(){
    if(typeof document==="undefined"||!document.body)return;
    injectCss();
    var topCtrl=document.querySelector(".topbar-controls");
    var b=document.getElementById("v14-tts-hud");
    if(!b){b=document.createElement("button");b.type="button";b.id="v14-tts-hud";b.className="top-btn";b.onclick=function(e){e.preventDefault();e.stopPropagation();toggleEnabled();};}
    if(topCtrl){
      if(b.classList.contains("floating"))b.classList.remove("floating");
      if(b.parentElement!==topCtrl)topCtrl.appendChild(b);
    }else if(!b.parentElement){b.classList.add("floating");document.body.appendChild(b);}
    var lbl=cfg.enabled?"🔊読上":"🔇読上",bc=cfg.enabled?"#38bdf8":"#64748b";
    if(b.textContent!==lbl)b.textContent=lbl;
    if(b.style.borderColor!==bc)b.style.borderColor=bc;
    b.title="音声読上: "+(cfg.enabled?"ON（"+presetFor(cfg.rate).label+" "+presetFor(cfg.rate).short+"）":"OFF");
    var sb=document.getElementById("v14-tts-spd-hud");
    if(!sb){sb=document.createElement("button");sb.type="button";sb.id="v14-tts-spd-hud";sb.className="top-btn";sb.onclick=function(e){e.preventDefault();e.stopPropagation();unlockAudio();toggleSpeedPop();};}
    if(b.parentElement&&(sb.parentElement!==b.parentElement||sb.previousSibling!==b)){
      if(b.nextSibling)b.parentElement.insertBefore(sb,b.nextSibling);else b.parentElement.appendChild(sb);
    }
    var sLbl="⚡"+presetFor(cfg.rate).short;
    if(sb.textContent!==sLbl)sb.textContent=sLbl;
    sb.title="いつでも読み上げスピード変更（現在: "+presetFor(cfg.rate).label+" "+presetFor(cfg.rate).short+"）";
    var rb=document.getElementById("v14-tts-rep-hud");
    if(!rb){rb=document.createElement("button");rb.type="button";rb.id="v14-tts-rep-hud";rb.className="top-btn";rb.textContent="🔁再読";rb.onclick=function(e){e.preventDefault();e.stopPropagation();replay();};}
    if(sb.parentElement&&(rb.parentElement!==sb.parentElement||rb.previousSibling!==sb)){
      if(sb.nextSibling)sb.parentElement.insertBefore(rb,sb.nextSibling);else sb.parentElement.appendChild(rb);
    }
    rb.title="いつでももう一度音声読み上げ（Rキーでも可）";
  }
    function posPill(anc){
    var p=ensurePill();if(!p)return;
    if(!anc){p.classList.remove("show");closeSpeedPop();return;}
    var _tb2=document.querySelector(".topbar"),_hb2=document.querySelector(".hud-bar");var _tb2B=_tb2?_tb2.getBoundingClientRect().bottom:0,_hb2R=_hb2?_hb2.getBoundingClientRect():null,_hb2B=(_hb2R&&_hb2R.height>0)?_hb2R.bottom:0;p.style.top=Math.max(48,Math.round(Math.max(_tb2B,_hb2B))+6)+"px";p.style.right="8px";p.style.left="auto";
    p.style.maxWidth="calc(100vw - 16px)";p.style.flexWrap="wrap";p.style.justifyContent="flex-end";
    if(!p.classList.contains("show"))p.classList.add("show");
  }
    function updatePill(){
    if(typeof document==="undefined")return;
    ensureHud();
    var p=document.getElementById("v14-tts-pill");if(!p)return;
    var pr=presetFor(cfg.rate),ii=introInfo();
    p.classList.toggle("off",!cfg.enabled);p.classList.toggle("speaking",speaking);
    var bT=document.getElementById("v14-tts-tog"),bR=document.getElementById("v14-tts-spd"),bS=document.getElementById("v14-tts-slower"),bP=document.getElementById("v14-tts-rep"),bI=document.getElementById("v14-tts-int");
    var tTxt=cfg.enabled?"🔊 読上ON":"🔇 読上OFF";
    if(bT&&bT.textContent!==tTxt){bT.textContent=tTxt;bT.title="クリックでON/OFF";}
    var rTxt="⚡ "+pr.short+"▾";
    if(bR&&bR.textContent!==rTxt){bR.textContent=rTxt;bR.title="速さ変更: 現在 "+pr.label+"（クリックで選択）";}
    if(bS){bS.textContent="🐢 少しゆっくり";bS.title="もう少しゆっくり読む（1段階遅くする）";}
    if(bP){bP.textContent="🔁 もう一度読む";bP.title="もう一度読む（Rキー）";}
    if(bI&&bI.textContent!==ii.btn){bI.textContent=ii.btn;bI.title="出題演出: "+ii.label+"（クリックで切替）";}
  }
  function scan(){
    if(typeof document==="undefined")return;
    ensureHud();
    // 場面切替（マップ遷移・バトル出入）の自動検知で即停止
    try{
      var _curMap=(SL.State&&SL.State.get&&SL.State.get())?String(SL.State.get().mapId||""):"";
      if(lastSceneMapId&&_curMap&&_curMap!==lastSceneMapId){lastSceneMapId=_curMap;stopForSceneChange("map_changed");return;}
      if(_curMap)lastSceneMapId=_curMap;
      var _boEl=document.getElementById("battle-overlay");
      var _boOpen=!!(_boEl&&_boEl.classList&&_boEl.classList.contains("open"));
      if(_boOpen!==lastBattleOpen){lastBattleOpen=_boOpen;var _bSynth=false;try{_bSynth=!!(hasSynth()&&(window.speechSynthesis.speaking||window.speechSynthesis.pending));}catch (_) { void _; }if(speaking||_bSynth)stopForSceneChange(_boOpen?"enter_battle":"leave_battle");return;}
    }catch (_) { void _; }
    var qz=detectQuiz();
    if(!qz){
      var _v12Open=!!(document.getElementById("v12-modal-overlay")&&isVis(document.getElementById("v12-modal-overlay")));
      var _hiraSub=document.getElementById("battle-subpanel");
      var _hiraOpen=!!(_hiraSub&&_hiraSub.classList&&_hiraSub.classList.contains("hirameki-mode")&&_hiraSub.classList.contains("open")&&isVis(_hiraSub));
      var _bqmOpen=!!(document.getElementById("sl-battle-quiz-modal")&&isVis(document.getElementById("sl-battle-quiz-modal")))||_hiraOpen;
      var _extQuizOpen=!!(document.querySelector&&document.querySelector("#v17-mh-ov,#v17-mh-qov,#v14-park-overlay,#v16-island-overlay,.v14-td-ov,.v14-td-modal"));
      var _dlgEl=document.getElementById("dialogue-box");
      var _dlgOpen=!!(_dlgEl&&_dlgEl.classList&&_dlgEl.classList.contains("open"));
      var _spdOpen=!!(document.getElementById("v15-first-speed-modal")||document.getElementById("v14-human-tts-ov"));
      var _synthBusy=false;try{_synthBusy=!!(hasSynth()&&(window.speechSynthesis.speaking||window.speechSynthesis.pending));}catch (_) { void _; }
      var _elapsedSp=Date.now()-(speechStartedAt||0);
      if(speechKind==="dialogue"){
        if(_dlgOpen)speechHadDlg=true;
        if(speechHadDlg&&!_dlgOpen&&speaking&&_elapsedSp>=350){stopForSceneChange("dialogue_closed");}
        return;
      }
      if(speechKind==="sample"){
        if(!_spdOpen&&speaking&&_elapsedSp>=350){stopForSceneChange("sample_modal_closed");}
        return;
      }
      if(_v12Open||_bqmOpen)speechHadQuiz=true;
      if((_v12Open||_bqmOpen||_extQuizOpen)&&(_synthBusy||speaking)){showPillForActiveSpeech();return;}
      if(speechHadQuiz&&!_v12Open&&!_bqmOpen&&!_extQuizOpen&&speaking&&_elapsedSp>=350)stopForSceneChange("quiz_closed");
      if(!_synthBusy&&!speaking){
        var p=document.getElementById("v14-tts-pill");if(p&&p.classList.contains("show"))p.classList.remove("show");
        closeSpeedPop();
      }else if(_v12Open||_bqmOpen){showPillForActiveSpeech();}
      lastQuiz=null;pSig="";pTxt="";
      if(!gTimer&&lastSig)gTimer=setTimeout(function(){lastSig="";gTimer=0;},420);
      return;
    }
    if(gTimer){clearTimeout(gTimer);gTimer=0;}
    lastQuiz=qz;posPill(qz.anchor);updatePill();
    var sig=_v15NormQ(qz.q),full=sig;
    if(!full||full===lastSig)return;
    if(sig!==pSig){
      pSig=sig;pTxt=qz.q;
      if(dTimer)clearTimeout(dTimer);
      dTimer=setTimeout(function(){
        dTimer=0;var c=detectQuiz();if(!c)return;
        var cf=_v15NormQ(c.q);if(!cf||cf===lastSig)return;
        if(_v15IsQuizResultShowing()||Date.now()<(SL._v15AnsChimeBlockUntil||0))return;
        lastSig=cf;lastQuiz=c;if(cfg.enabled)speakQuiz(c.q,c.choices||[],c.btns,false,{isQuizContext:true});
      },35);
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
          }catch (_) { void _; }
          var r=osc.apply(this,arguments);setTimeout(scan,20);return r;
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
        if(String(ev.key||"").toLowerCase()==="r"&&(lastQuiz||SL._v16LastSpokenText)){ev.preventDefault();replay();}
      });
      var unl=function(){unlockAudio();window.removeEventListener("pointerdown",unl,true);window.removeEventListener("touchstart",unl,true);window.removeEventListener("keydown",unl,true);};
      window.addEventListener("pointerdown",unl,true);window.addEventListener("touchstart",unl,true);window.addEventListener("keydown",unl,true);
      window.addEventListener("beforeunload",stop);
      if(typeof document!=="undefined"){document.addEventListener("click",function(ev){var t=ev&&ev.target;if(t&&t.closest&&t.closest("#v14-tts-pill,#v14-tts-spd-pop"))return;closeSpeedPop();});}
      if(typeof MutationObserver==="function"&&document.body){
        var mo=new MutationObserver(function(muts){
          if(moTimer)return;
          for(var i=0;i<muts.length;i++){
            var m=muts[i],tg=m.target;
            if(tg&&tg.closest&&tg.closest("#v14-tts-pill,#v14-tts-hud,#v14-tts-spd-pop,#v15-first-speed-modal"))continue;
            if(m.type==="attributes"&&tg&&tg.matches&&tg.matches("button,.choice-btn,[data-v12c],[data-hq],.v14-td-c4btn,.v14-td-oxbtn,.bcmd-btn"))continue;
            moTimer=setTimeout(function(){moTimer=0;scan();},25);break;
          }
        });
        mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style"]});
      }
      var pid=setInterval(scan,140);if(pid&&pid.unref)pid.unref();
      setTimeout(scan,80);
    }
  }
  if(typeof window!=="undefined"){
    if(typeof document!=="undefined"&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  }
  SL.V14QuizTTS={_ready:true,_ver:2,cfg:cfg,PRESETS:PRESETS,INTRO_MODES:INTRO_MODES,
    cleanQuestion:cleanQuestion,cleanChoiceLead:cleanChoiceLead,splitLangSegments:splitLangSegments,
    buildQueue:buildQueue,speakQuiz:speakQuiz,speakDialogue:speakDialogue,stopForSceneChange:stopForSceneChange,playQuizChime:playQuizChime,
    stop:stop,replay:replay,test:test,toggleEnabled:toggleEnabled,cycleRate:cycleRate,setRate:setRate,slowerOneStep:slowerOneStep,toggleSpeedPop:toggleSpeedPop,cycleIntro:cycleIntro,
    isSpeaking:function(){return !!speaking;},getSpeechKind:function(){return speechKind;},_setTtsBgmDuck:setTtsBgmDuck,_showPillForActiveSpeech:showPillForActiveSpeech,
    detectQuiz:detectQuiz,scan:scan,isGenuineQuizPrompt:isGenuineQuizPrompt,isNonQuizPromptText:isNonQuizPromptText};

/* V14_TTS_CORE_CTRL_START */
(function(){
  var api = SL.V14QuizTTS = SL.V14QuizTTS || {};
  api._bumpRun = function(){ try{ runId = (Number(runId) || 0) + 1; }catch (_) { void _; } };
  api._getRun = function(){ try{ return Number(runId) || 0; }catch(_){ return 0; } };
  api._clearTimers = function(){
    try{ clearAllLocalTimers(); }catch (_) { void _; }
  };
  api._setSpeaking = function(v){ speaking = !!v; };
  api._clearUtt = function(){ try{ curUtt = null; }catch (_) { void _; } };
  api._clearHi = function(){ try{ clearHi(); }catch (_) { void _; } };
  api._syncPill = function(){ try{ updatePill(); }catch (_) { void _; } };
  api.playChimeNow = function(){ try{ return playQuizChime(); }catch(_){ return 140; } };
})();
/* V14_TTS_CORE_CTRL_END */
})();

/* V14_JAJAJAN_CHIME_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  if (SL.V14QuizFanfare && SL.V14QuizFanfare._ver === 3) return;

  /*VOL_SCALE:2.4*/
  var volScale = 2.4;
  var chimeCtx = null;
  var lastPlayAt = 0;

  function getAudioCtx() {
    try {
      if (chimeCtx && chimeCtx.state !== "closed") return chimeCtx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      chimeCtx = ((window.SL && window.SL._getSharedAudioCtx && window.SL._getSharedAudioCtx()) || new AC());
      return chimeCtx;
    } catch (_) {
      return null;
    }
  }

  function isMutedNow() {
    try {
      if (SL.Audio) {
        if (typeof SL.Audio.isMuted === "function" && SL.Audio.isMuted()) return true;
        if (typeof SL.Audio.isEnabled === "function" && !SL.Audio.isEnabled()) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function getBaseVolume() {
    var base = 0.85;
    try {
      if (SL.Audio && typeof SL.Audio.getVolume === "function") {
        var v = Number(SL.Audio.getVolume());
        if (isFinite(v) && v >= 0) base = Math.max(0.58, Math.min(1.0, v));
      }
    } catch (_) { void _; }
    return base;
  }

  function playNoiseBurst(ctx, dst, startAt, dur, freq, gainPeak) {
    try {
      if (typeof ctx.createBuffer !== "function" || typeof ctx.createBufferSource !== "function") return;
      var sr = ctx.sampleRate || 44100;
      var len = Math.max(64, Math.floor(sr * dur));
      var buf = ctx.createBuffer(1, len, sr);
      var ch = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
      }
      var ns = ctx.createBufferSource();
      ns.buffer = buf;
      var flt = (typeof ctx.createBiquadFilter === "function") ? ctx.createBiquadFilter() : null;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.linearRampToValueAtTime(gainPeak, startAt + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
      if (flt) {
        flt.type = "bandpass";
        flt.frequency.setValueAtTime(freq, startAt);
        ns.connect(flt);
        flt.connect(g);
      } else {
        ns.connect(g);
      }
      g.connect(dst);
      ns.start(startAt);
      ns.stop(startAt + dur + 0.01);
    } catch (_) { void _; }
  }

  function playSparkleNote(ctx, dst, freq, startAt, dur, amp) {
    // マリンバ＋クリスタルベル風の弾む音（基本波triangle + 2倍音sine）
    var o1 = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    var g = ctx.createGain();
    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.setValueAtTime(freq, startAt);
    o2.frequency.setValueAtTime(freq * 2, startAt);

    var g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.38, startAt);

    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(amp, startAt + 0.008);
    g.gain.exponentialRampToValueAtTime(amp * 0.42, startAt + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(dst);

    o1.start(startAt);
    o2.start(startAt);
    o1.stop(startAt + dur + 0.02);
    o2.stop(startAt + dur + 0.02);
  }

  function playBrassVoice(ctx, dst, freq, startAt, dur, amp) {
    // 明るく華やかなクイズ番組風シンセブラス（微デチューン2声＋ローパス）
    var o1 = ctx.createOscillator();
    var o2 = ctx.createOscillator();
    var flt = (typeof ctx.createBiquadFilter === "function") ? ctx.createBiquadFilter() : null;
    var g = ctx.createGain();

    o1.type = "sawtooth";
    o2.type = "triangle";
    o1.frequency.setValueAtTime(freq * 0.997, startAt);
    o2.frequency.setValueAtTime(freq * 1.003, startAt);

    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(amp, startAt + 0.016);
    g.gain.exponentialRampToValueAtTime(amp * 0.62, startAt + dur * 0.52);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    if (flt) {
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(4200, startAt);
      if (typeof flt.frequency.exponentialRampToValueAtTime === "function") {
        flt.frequency.exponentialRampToValueAtTime(1900, startAt + dur);
      }
      o1.connect(flt);
      o2.connect(flt);
      flt.connect(g);
    } else {
      o1.connect(g);
      o2.connect(g);
    }
    g.connect(dst);

    o1.start(startAt);
    o2.start(startAt);
    o1.stop(startAt + dur + 0.03);
    o2.stop(startAt + dur + 0.03);
  }

  function playSparkleQuizFanfare(force) {
    if (isMutedNow()) return 0;
    if (!force && ((SL._v15IsQuizResultShowing && SL._v15IsQuizResultShowing()) || Date.now() < (SL._v15AnsChimeBlockUntil || 0))) return 0;
    var nowMs = Date.now();
    if (!force && (nowMs - lastPlayAt < 2400 || nowMs - (SL._v15LastChimePlayedAt || 0) < 2400)) return 0;
    SL._v15LastChimePlayedAt = nowMs;
    lastPlayAt = nowMs;
      try { if (SL.V14QuizFanfare) { SL.V14QuizFanfare.lastChimeEndAt = nowMs + CHIME_DURATION_MS; SL.V14QuizFanfare._lastPlayAt = nowMs; } } catch (_) { void _; }
      try { if (SL.V14QuizBGM && typeof SL.V14QuizBGM.notifyChimePlayed === "function") SL.V14QuizBGM.notifyChimePlayed(CHIME_DURATION_MS); } catch (_) { void _; }

    var ctx = getAudioCtx();
    if (!ctx) return 0;
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(function (e) { void e; });
      }
    } catch (_) { void _; }

    try {
      var t0 = (typeof ctx.currentTime === "number" ? ctx.currentTime : 0) + 0.01;
      var master = ctx.createGain();
      var outLevel = Math.min(0.96, 0.38 * getBaseVolume() * volScale);
      master.gain.setValueAtTime(outLevel, t0);

      // 音割れを防ぎつつ音圧をしっかり上げるコンプレッサー（BGMダッキングを通さず直接destinationへ）
      var dest = ctx.destination;
      if (typeof ctx.createDynamicsCompressor === "function") {
        var comp = ctx.createDynamicsCompressor();
        if (comp.threshold && comp.threshold.setValueAtTime) comp.threshold.setValueAtTime(-12, t0);
        if (comp.knee && comp.knee.setValueAtTime) comp.knee.setValueAtTime(12, t0);
        if (comp.ratio && comp.ratio.setValueAtTime) comp.ratio.setValueAtTime(5, t0);
        if (comp.attack && comp.attack.setValueAtTime) comp.attack.setValueAtTime(0.003, t0);
        if (comp.release && comp.release.setValueAtTime) comp.release.setValueAtTime(0.14, t0);
        master.connect(comp);
        comp.connect(dest);
      } else {
        master.connect(dest);
      }

      // 1) 導入の軽い低音アタック＆リズム粒（「さあ始まる！」の合図）
      var kick = ctx.createOscillator();
      var kg = ctx.createGain();
      kick.type = "sine";
      kick.frequency.setValueAtTime(155, t0);
      if (typeof kick.frequency.exponentialRampToValueAtTime === "function") {
        kick.frequency.exponentialRampToValueAtTime(66, t0 + 0.09);
      }
      kg.gain.setValueAtTime(0.0001, t0);
      kg.gain.linearRampToValueAtTime(0.45, t0 + 0.006);
      kg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      kick.connect(kg);
      kg.connect(master);
      kick.start(t0);
      kick.stop(t0 + 0.12);
      playNoiseBurst(ctx, master, t0, 0.035, 2200, 0.22);

      // 2) ワクワク上昇アルペジオ（G4 -> C5 -> E5 -> G5）
      var arp = [
        [392.00, 0.000, 0.11, 0.36],
        [523.25, 0.062, 0.12, 0.42],
        [659.25, 0.124, 0.12, 0.46],
        [783.99, 0.186, 0.13, 0.50]
      ];
      for (var i = 0; i < arp.length; i++) {
        playSparkleNote(ctx, master, arp[i][0], t0 + arp[i][1], arp[i][2], arp[i][3]);
      }

      // 3) 決めファンファーレ和音「ジャーン！✨」（Cadd9：C4 + G4 + D5 + E5 + G5 + C6）
      var tHit = t0 + 0.255;
      playNoiseBurst(ctx, master, tHit, 0.055, 2800, 0.28);

      // 低音ベースパンチ（C3）
      var bass = ctx.createOscillator();
      var bg = ctx.createGain();
      bass.type = "triangle";
      bass.frequency.setValueAtTime(130.81, tHit);
      bg.gain.setValueAtTime(0.0001, tHit);
      bg.gain.linearRampToValueAtTime(0.48, tHit + 0.012);
      bg.gain.exponentialRampToValueAtTime(0.0001, tHit + 0.42);
      bass.connect(bg);
      bg.connect(master);
      bass.start(tHit);
      bass.stop(tHit + 0.44);

      var chord = [
        [261.63, 0.24],
        [392.00, 0.26],
        [587.33, 0.24],
        [659.25, 0.28],
        [783.99, 0.26],
        [1046.50, 0.34]
      ];
      for (var j = 0; j < chord.length; j++) {
        playBrassVoice(ctx, master, chord[j][0], tHit, 0.45, chord[j][1]);
      }

      // 4) きらめきグロッケンベル（C6 -> E6 -> G6 -> C7）で「解きたい！」高揚感を演出
      var bells = [
        [1046.50, 0.260, 0.32, 0.32],
        [1318.51, 0.305, 0.32, 0.30],
        [1567.98, 0.350, 0.34, 0.30],
        [2093.00, 0.400, 0.38, 0.26]
      ];
      for (var k = 0; k < bells.length; k++) {
        playSparkleNote(ctx, master, bells[k][0], t0 + bells[k][1], bells[k][2], bells[k][3]);
      }

      return 560;
    } catch (_) {
      return 0;
    }
  }

  Q.playJaJajan = playSparkleQuizFanfare;
  Q.playChimeNow = function () { return playSparkleQuizFanfare(false); };
  Q.setChimeVolume = function (s) {
    if (typeof s === "number" && isFinite(s) && s > 0 && s <= 5) volScale = s;
  };
  Q.getChimeVolume = function () { return volScale; };
  Q.testChime = function () { return playSparkleQuizFanfare(true); };

  SL.V14QuizFanfare = {
    _ver: 3,
    name: "SparkleQuizFanfare",
    play: playSparkleQuizFanfare,
    getVolumeScale: function () { return volScale; },
    setVolumeScale: Q.setChimeVolume
  };
})();
/* V14_JAJAJAN_CHIME_END */

/* V14_UNIFIED_TTS_ENGINE_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  if (SL.V14UnifiedTts && SL.V14UnifiedTts._ver === 7) return;

  var STORE_KEY = "sl_v14_tts_human_v2";
  var STYLE_ID = "v14-tts-human-style";
  var MODAL_ID = "v14-tts-voice-ov";

  var hcfg = { jaVoiceURI: "auto", enVoiceURI: "auto", naturalize: true, preferRateSafeLocal: false };
  try {
    if (typeof localStorage !== "undefined") {
      var raw = localStorage.getItem(STORE_KEY) || localStorage.getItem("sl_v14_human_tts_v1");
      if (raw) {
        var ps = JSON.parse(raw);
        if (ps && typeof ps.jaVoiceURI === "string") hcfg.jaVoiceURI = ps.jaVoiceURI;
        if (ps && typeof ps.enVoiceURI === "string") hcfg.enVoiceURI = ps.enVoiceURI;
        if (ps && typeof ps.naturalize === "boolean") hcfg.naturalize = ps.naturalize;
        if (ps && typeof ps.preferRateSafeLocal === "boolean") hcfg.preferRateSafeLocal = ps.preferRateSafeLocal;
      }
    }
  } catch (_) { void _; }

  function saveHcfg() {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(hcfg));
    } catch (_) { void _; }
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // -------------------------------------------------------
  // 1. 音声選択・日本語自然化
  // -------------------------------------------------------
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
      if (/nanami/i.test(name) && nat) sc = 138;
      else if (/shiori|mayu|aoi/i.test(name) && nat) sc = 132;
      else if (/google/i.test(name) && /日本|ja/i.test(name + " " + lang)) { var _needRateSafe = !!hcfg.preferRateSafeLocal; sc = (_needRateSafe && v.localService === false) ? 20 : (onl ? 124 : 112); }
      else if (/siri/i.test(name)) sc = 122;
      else if (/keita|daichi|naoki/i.test(name) && nat) sc = 118;
      else if (nat) sc = 116;
      else if (/premium|プレミアム/i.test(name)) sc = 114;
      else if (/enhanced|拡張|高品質/i.test(name)) sc = 108;
      else if (/nanami/i.test(name)) sc = 92;
      else if (/kyoko/i.test(name)) sc = 88;
      else if (/o-ren/i.test(name)) sc = 84;
      else if (/keita/i.test(name)) sc = 80;
      else if (/samsung/i.test(name)) sc = 76;
      else if (/haruka/i.test(name)) sc = 62;
      else if (/sayaka/i.test(name)) sc = 60;
      else if (/ayumi/i.test(name)) sc = 56;
      else if (/hattori|otoya/i.test(name)) sc = 52;
      else if (/ichiro/i.test(name)) sc = 30;
      if (onl && sc > 0 && sc < 120 && !NOVELTY_RE.test(name)) sc += 6;
      if (v.default && sc > 0) sc += 1;
    } else {
      if (/(aria|jenny|ava|emma|sonia|andrew|guy)/i.test(name) && nat) sc = 130;
      else if (nat) sc = 115;
      else if (/siri/i.test(name)) sc = 116;
      else if (/premium/i.test(name)) sc = 110;
      else if (/google us english/i.test(nl)) { var _needRateSafeE = !!hcfg.preferRateSafeLocal; sc = (_needRateSafeE && v.localService === false) ? 22 : 112; }
      else if (/google uk english female/i.test(nl)) sc = (hcfg.preferRateSafeLocal && v.localService === false) ? 23 : 104;
      else if (/google/i.test(nl)) sc = (hcfg.preferRateSafeLocal && v.localService === false) ? 22 : (onl ? 98 : 88);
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
    } catch (_) { void _; }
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
         .replace(/Lv\.?\s*([0-9０-９]+)/gi, "レベル$1")
         .replace(/([0-9０-９]+)\s*G(?![A-Za-z])/g, "$1ゴールド")
         .replace(/([0-9０-９]+)\s*pt(?![A-Za-z])/gi, "$1ポイント")
         .replace(/(^|[^A-Za-z])HP(?![A-Za-z])/g, "$1エイチピー")
         .replace(/(^|[^A-Za-z])MP(?![A-Za-z])/g, "$1エムピー")
         .replace(/(^|[^A-Za-z])EXP(?![A-Za-z])/gi, "$1けいけんち")
         .replace(/[…‥]{1,}|・・・+/g, "、")
         .replace(/[！!]{2,}/g, "！")
         .replace(/[？?]{2,}/g, "？")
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
    s = s.replace(/([0-9０-９])\s*[〜～]\s*([0-9０-９])/g, "$1から$2")
         .replace(/([^\s、。])\s*[〜～]\s*([^\s、。])/g, "$1から$2")
         .replace(/※/g, "、なお、")
         .replace(/[：:](?!\s*\/\/)/g, "、")
         .replace(/([ぁ-んァ-ヶ一-龥])・([ぁ-んァ-ヶ一-龥])/g, "$1、$2")
         .replace(/([ぁ-んァ-ヶ一-龥0-9])([「『])/g, "$1、$2")
         .replace(/([」』])([ぁ-んァ-ヶ一-龥])/g, "$1、$2")
         .replace(/([ぁ-んァ-ヶ一-龥0-9])（([^）]{2,26})）/g, "$1、$2、")
         .replace(/([ぁ-んァ-ヶ一-龥0-9])\(([^)]{2,26})\)/g, "$1、$2、")
         .replace(/(\d+)問目/g, "$1もんめ")
         .replace(/([1-6])年生/g, "$1ねんせい")
         .replace(/([1-3])年/g, "$1ねん");
    return s.replace(/[ \t\u3000]{2,}/g, " ")
            .replace(/、{2,}/g, "、").replace(/。{2,}/g, "。")
            .replace(/、([。！？!?」』）)])/g, "$1").replace(/([「『（(])、/g, "$1")
            .replace(/、+(は|が|を|に|で|と|の|も|へ|や|から|まで|より)([、。！？!?\s])/g, "$1$2")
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
  // 2. 統合クイズ検出・重複/途中切断防止・ユニバーサルフォールバック (v2)
  // -------------------------------------------------------
  var FALLBACK_TTL_MS = 15000;
  var DIRECT_QUIZ_SEL = "#sl-battle-quiz-modal,[id*='todome'],[id*='hirameki'],[id*='finish-quiz'],[id*='finish_quiz'],[class*='todome'],[data-hq]";
  var TD_SEL = ".v14-td-host,.v14-td-wrap";
  var EXCL_ANC = "#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#topbar,header,nav,#hud,.top-bar,#gamepad,#v14-tts-pill,#v14-tts-hud,#v14-tts-spd-pop,#v15-first-speed-modal,#v14-tts-voice-ov,#v14-human-tts-ov,#menu-overlay,.v12-qswap-bar";
  var QUIZ_TXT_RE = /(?:とどめの一撃|フィニッシュ|一撃チャンス|追い打ち|防御クイズ|ぼうぎょクイズ|採掘ポイント発見|街の噴水ご利益クイズ|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見|テンポ最適化|今回は見送る|正解報酬|【単元】|【節】|まだ習ってない|目安\s*[:：]|どれですか|どれ？|正しいもの|まちがい)/;
  var FALLBACK_QUIZ_RE = /(?:ひらめき.*クイズ|ひらめき問題|とどめの一撃|とどめ.*クイズ|フィニッシュ|一撃チャンス|追い打ち|防御クイズ|ぼうぎょクイズ|採掘ポイント発見|街の噴水ご利益クイズ|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見|テンポ最適化|今回は見送る|正解報酬|【単元】|【節】)/;
  var TIMER_IDCLS_RE = /(?:^|[\s_-])(?:timer|countdown|clock|gauge|progress|meter|timeleft|time[-_]left|v12-tm)(?:$|[\s_-])|v14-tts|v12-qswap/i;
  var TIMER_ONLY_RE = /^(?:[⏱⏲⏳⏰]\s*)?(?:残り(?:時間)?|のこり(?:じかん)?|制限時間|せいげんじかん|TIME(?:R)?|タイム|あと)?\s*[:：]?\s*[0-9０-９]+(?:\.[0-9０-９]+)?\s*(?:秒|びょう|sec|s|%|％)?$/i;
  var META_LINE_RE = /^(?:【単元】|【節】|学年\s*[:：]|教科\s*[:：]|属性一致|正解報酬\s*[:：]|目安\s*[:：]|テンポ最適化|まだ習ってない|ひらめきクイズ|とどめの一撃|キラキラ採掘ポイント発見|きらきら採掘ポイント発見|街の噴水ご利益クイズ|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;

  var MANUAL_READ_RE = /(?:読み上げ|よみあげ|ゆっくり|もう一度|もういちど|リプレイ|🔊|🐢|ためし聞き|試し聞き)/;
  var MANUAL_STOP_RE = /(?:停止|とめる|ストップ|🔇|\bOFF\b|オフ)/i;
  var SPELL_BTN_RE = /^(?:じゅもん|呪文)$/;
  var HIRAMEKI_BTN_RE = /^(?:ひらめき|ヒラメキ)(?:クイズ|挑戦)?$/;
  var CHALLENGE_BTN_RE = /^(?:挑戦|ちょうせん)$/;
  var SWAP_BTN_RE = /^(?:まだ習ってない|小1・4月の別の問題)/;
  var NORMAL_ATK_PASS_RE = /(?:通常攻撃で決める|通常攻撃にする|通常攻撃でいく|通常こうげきで決める|ふつうのこうげきで決める|見送って通常攻撃)/;
  var CLOSE_TXT = /^(?:とじる|閉じる|OK|次へ|つぎへ|つぎへすすむ|次へすすむ|次へ進む|つづきをよむ|つづける|今回は見送る|見送る|みおくる|スキップ|やめる|通常攻撃で決める|フィールドへ(?:戻る|もどる)?|[×xX✕✖])(?:[（(][^）)]{1,20}[）)])?$/i;
  var AUX_TXT = /^(?:まだ習ってない|小1・4月の別の問題|2択にしぼる|ヒント|みんなの予想|観客|仲間|なかま|仲間に相談|電話|ドロップアウト|もどる|戻る|キャンセル|たたかう|こうげき|攻撃|じゅもん|呪文|とくぎ|特技|まほう|魔法|どうぐ|道具|ぼうぎょ|防御|にげる|逃げる|ひらめき|挑戦|ちょうせん|はい|いいえ|セーブ|きろく|編成|ほしとび|そうび|装備|読み上げ|よみあげ|ゆっくり|もう一度|もういちど|メモ|声|[①②③④]\s*(?:個別|統合|総合|知識|知技|思考|判断|表現)|段階\s*[1-4])/;
  var INTRO_ONLY_RE = /^(?:もんだい|問題|とどめの一撃(?:クイズ)?|とどめのいちげき(?:クイズ)?|フィニッシュ|ひらめき(?:クイズ)?)$/;

  var rawOrigSpeak = null;
  var rawOrigCancel = null;

  var activeQuizCore = "";
  var answeredQuizCore = "";
  var answeredAt = 0;
  var answeredUtteranceKeys = Object.create(null);
  var lastSpokenExpKey = "";
  var expReadTimer = 0;
  var speakSeq = 0;
  var dismissedQuizCore = "";
  var dismissedUntil = 0;
  var dismissedUtteranceKeys = Object.create(null);
  var passLockUntil = 0;
  var recentlyClosedCore = "";
  var recentlyClosedUntil = 0;
  var recentlyClosedKeys = Object.create(null);
  var postCloseSuppressUntil = 0;
  var spokenInQuiz = Object.create(null);
  var spokenCountInQuiz = 0;
  var fallbackRecent = []; // { key, at }

  var isUtteranceAlive = false;
  var activeUtt = null;
  var activeReadingEndAt = 0;
  var lastChimeCore = "";
  var lastChimeAt = 0;

  var suppressUntil = 0;
  var manualUntil = 0;
  var manualCancelUntil = 0;
  var spellModeActive = false;

  var cancelTimers = [];
  var guardTimers = [];
  var speakDelayTimer = 0;
  var fallbackReadTimer = 0;
  var scanObsTimer = 0;

  function stripLeadIcons(s) {
    return String(s == null ? "" : s)
      .replace(/^[\s\u3000\uD83C-\uDBFF\uDC00-\uDFFF\u2600-\u27BF\uFE0F\u200D★☆⭐✨💡⚡⚔🛡️🎒🔮💫🌟🔄🔊🐢🎙✏▶▸►◆◇■●◎▲△▼▽⛏]+/, "")
      .trim();
  }

  function toHalfDigits(s) {
    return String(s == null ? "" : s).replace(/[０-９]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xfee0);
    });
  }

  function normKey(s) {
    return toHalfDigits(s)
      .replace(/(?:残り(?:時間)?|のこり(?:じかん)?|制限時間|せいげんじかん|TIME(?:R)?|タイム)\s*[:：]?\s*[0-9]+(?:\.[0-9]+)?\s*(?:秒|びょう|sec|s)/gi, " ")
      .replace(/(?:残り時間|のこりじかん|制限時間|せいげんじかん|TIME(?:R)?|タイム)\s*[:：]\s*[0-9]+(?:\.[0-9]+)?/gi, " ")
      .replace(/[⏱⏲⏳⏰]\s*[0-9]+(?:\.[0-9]+)?\s*(?:秒|びょう|sec|s)?/gi, " ")
      .replace(/あと\s*[0-9]+(?:\.[0-9]+)?\s*(?:秒|びょう|こ|個|問|もん)/g, " ")
      .replace(/(?:2択にしぼる|みんなの予想|観客|仲間|なかま|仲間に相談|電話|ヒント)\s*[（(]\s*[0-9]+\s*[）)]/g, " ")
      .replace(/\b\d{1,2}:\d{2}(?:\.\d+)?\b/g, " ")
      .replace(/[%％]/g, "パーセント")
      .replace(/℃/g, "ど")
      .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, "")
      .replace(/[\u2600-\u27BF\uFE0F\u200D]/g, "")
      .replace(/[\s\u3000、。,.!?！？「」『』（）()・:：\-−ー]+/g, "")
      .toLowerCase()
      .trim();
  }

  function makeUtteranceKey(rawText) {
    var s = toHalfDigits(rawText)
      .replace(/^\s*[①②③④]\s*[、,\s]*/, "")
      .replace(/^\s*[1-4]\s*(?:[.．)）:：]|ばん|番)\s*[、,\s]*/, "");
    return normKey(s);
  }

  function clearTimerList(arr) {
    while (arr.length) {
      var id = arr.pop();
      try { clearTimeout(id); } catch (_) { void _; }
    }
  }

  function clearSpeakDelay() {
    if (speakDelayTimer) {
      try { clearTimeout(speakDelayTimer); } catch (_) { void _; }
      speakDelayTimer = 0;
    }
  }

  function clearFallbackReadTimer() {
    if (fallbackReadTimer) {
      try { clearTimeout(fallbackReadTimer); } catch (_) { void _; }
      fallbackReadTimer = 0;
    }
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

  function isBattleNow() {
    if (typeof document === "undefined") return false;
    try {
      if (SL.Battle && typeof SL.Battle.isActive === "function") return !!SL.Battle.isActive();
    } catch (_) { void _; }
    var b = document.getElementById("battle-overlay");
    if (!b || !isTreeVisible(b)) return false;
    if (b.classList && (b.classList.contains("open") || b.classList.contains("active"))) return true;
    var bt = String(b.textContent || "");
    return /(?:は\s*どうする|たたかう|ひらめき|じゅもん|たおした|倒した)/.test(bt);
  }

  function isPartyBox(el) {
    var t = String((el && el.textContent) || "");
    return /HP\s*\d+\s*\/\s*\d+/.test(t) && /MP\s*\d+\s*\/\s*\d+/.test(t) && /ひP/.test(t);
  }

  function isInside(node, anc) {
    if (!node || !anc) return false;
    if (node === anc) return true;
    if (typeof anc.contains === "function") {
      try { return anc.contains(node); } catch (_) { void _; }
    }
    var cur = node.parentElement;
    while (cur) {
      if (cur === anc) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function isMenuOnlyPanel(el) {
    if (!el || !el.querySelector) return false;
    if (el.querySelector(".v14-td-wrap,.v14-td-host,.v12-qswap-bar,#v12-tm")) return false;
    var sg = el.querySelector(".hirameki-subj-grid");
    if (sg && isTreeVisible(sg)) return true;
    var txt = String(el.textContent || "");
    if (/【単元】|【節】|正解報酬\s*[:：]|どれですか|どれ？|正しいもの|まちがい|[？?]/.test(txt)) return false;
    if (/(?:教科を|段階を|レベルを|難易度(?:を)?|資質・能力を)\s*(?:えらん|選ん|選択)/.test(txt)) return true;
    return false;
  }

  function isFieldToastBanner(el, txt) {
    if (!el || txt.length > 150) return false;
    if (/【単元】|【節】|正解報酬\s*[:：]|テンポ最適化|今回は見送る|[？?]/.test(txt)) return false;
    var _exReT = (SL && SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
    if (!(el && el.getAttribute && el.getAttribute("data-sl-explore-banner") === "1") && !_exReT.test(txt)) return false;
    var bs = el.querySelectorAll ? el.querySelectorAll("button") : [];
    var vis = 0, hasChal = false;
    for (var i = 0; i < bs.length; i++) {
      if (!isTreeVisible(bs[i])) continue;
      vis++;
      if (CHALLENGE_BTN_RE.test(stripLeadIcons(bs[i].textContent))) hasChal = true;
    }
    return hasChal && vis <= 3;
  }

  function countNonSwapButtons(el) {
    if (!el || !el.querySelectorAll) return 0;
    var bs = el.querySelectorAll("button");
    var c = 0;
    for (var i = 0; i < bs.length; i++) {
      if (bs[i].closest && bs[i].closest(".v12-qswap-bar")) continue;
      if (!isTreeVisible(bs[i])) continue;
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
    if (/テンポ最適化|今回は見送る|ひらめき/.test(txt)) sc += 20;
    if (/とどめの一撃|フィニッシュ|一撃チャンス/.test(txt)) sc += 20;
    if (/[？?]|どれですか|どれ？|正しいもの|まちがい/.test(txt)) sc += 15;
    var nb = countNonSwapButtons(el);
    if (nb >= 4) sc += 30;
    else if (nb >= 2) sc += 15;
    return sc;
  }

  function findVisibleQuizRoot() {
    if (typeof document === "undefined" || !document.body || !document.querySelectorAll) return null;

    var v12m = document.getElementById("v12-modal-overlay");
    if (v12m && isTreeVisible(v12m) && v12m.querySelector && v12m.querySelector("#v12-choices")) {
      return v12m;
    }

    var directs = document.querySelectorAll(DIRECT_QUIZ_SEL);
    for (var i = 0; i < directs.length; i++) {
      var d = directs[i];
      if (!d || !isTreeVisible(d)) continue;
      if (d.closest && d.closest(EXCL_ANC)) continue;
      if (isMenuOnlyPanel(d)) continue;
      if (String(d.textContent || "").trim().length >= 6) return d;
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
    if (sub && isTreeVisible(sub) && !isMenuOnlyPanel(sub)) {
      var st = String(sub.textContent || "").trim();
      var isHira = !!(sub.classList && sub.classList.contains("hirameki-mode"));
      if (st.length >= 8 && (QUIZ_TXT_RE.test(st) || (isHira && (/[？?]/.test(st) || countNonSwapButtons(sub) >= 2)))) {
        return sub;
      }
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
      if (isMenuOnlyPanel(el)) continue;
      var tx = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (tx.length < 8 || tx.length > 3600) continue;
      if (isPartyBox(el) || isFieldToastBanner(el, tx)) continue;
      if (!FALLBACK_QUIZ_RE.test(tx)) continue;

      var sc = scoreQuizCandidate(el, tx);
      var nb = countNonSwapButtons(el);
      if (!best || sc > bestScore || (sc === bestScore && isInside(el, best) && (bestBtns < 2 || nb >= 2))) {
        best = el; bestScore = sc; bestBtns = nb;
      }
    }
    return best;
  }

  function extractQuizContent(root) {
    if (!root) return { qText: "", qCore: "", choices: [], hasTd: false };
    var hasTd = !!(root.querySelector && root.querySelector(".v14-td-wrap"));
    if (root.id === "v12-modal-overlay" && root.querySelector && root.querySelector("#v12-choices")) {
      var v12q = "";
      var v12Divs = root.querySelectorAll("div");
      for (var vi = 0; vi < v12Divs.length; vi++) {
        var de = v12Divs[vi];
        if (!de || de.id === "v12-choices" || de.id === "v12-res" || de.id === "v12-fa-box" || de.id === "v12-hint-line" || de.id === "v12-qswap-host") continue;
        if (de.closest && de.closest("#v12-choices,#v12-res,#v12-fa-box,.quiz-meta-box,.v12-qswap-bar")) continue;
        if (de.querySelector && de.querySelector("button,div")) continue;
        if (!isTreeVisible(de)) continue;
        var dt = String(de.textContent || "").replace(/\s+/g, " ").trim();
        if (dt.length >= 10 && !/^(?:残り|現在\d+月|正解すると|💎|⚡|🎙)/.test(dt) && (/[？?。]$/.test(dt) || QUIZ_TXT_RE.test(dt))) {
          v12q = dt; break;
        }
      }
      var v12Choices = [];
      var v12Btns = root.querySelectorAll("#v12-choices button[data-v12c], #v12-choices button.choice-btn");
      for (var vj = 0; vj < v12Btns.length; vj++) {
        if (!v12Btns[vj].disabled && isTreeVisible(v12Btns[vj])) {
          var vbt = String(v12Btns[vj].textContent || "").replace(/\s+/g, " ").trim();
          if (vbt) v12Choices.push(vbt);
        }
      }
      return { qText: v12q, qCore: normKey(v12q).slice(0, 220), choices: v12Choices, hasTd: false };
    }
    var qBest = "";
    var qBestScore = -999;

    var nodes = root.querySelectorAll ? root.querySelectorAll("div,p,h1,h2,h3,h4,section,article,span") : [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || el === root) continue;
      if (el.closest && el.closest("button,label,.v12-qswap-bar,.v14-td-tools,#v12-tm,.v14-td-c4row,.v14-td-memo")) continue;
      if (el.querySelector && el.querySelector("button,label,.v14-td-host,.v14-td-wrap,.v12-qswap-bar,canvas")) continue;
      if (!isTreeVisible(el)) continue;
      var idc = String(el.id || "") + " " + String(el.className || "");
      if (TIMER_IDCLS_RE.test(idc)) continue;
      var blockKids = el.querySelectorAll ? el.querySelectorAll("div,p,section,article,h1,h2,h3,h4,ul,ol").length : 0;
      if (blockKids > 0) continue;

      var t = String(el.textContent || "").replace(/\s+/g, " ").trim();
      var tc = stripLeadIcons(t);
      if (tc.length < 6 || tc.length > 700) continue;
      if (TIMER_ONLY_RE.test(t) || META_LINE_RE.test(tc) || isPartyBox(el)) continue;

      var sc = 0;
      if (/[？?]$/.test(tc)) sc += 35;
      else if (/[？?]/.test(tc)) sc += 25;
      if (/(?:どれ|ですか|なさい|ましょう|えらぼう|選ぼう|答えよう|こたえよう)/.test(tc)) sc += 20;
      if (tc.length >= 14) sc += 15;
      if (/(?:quiz[-_]?q|q[-_]?text|qtext|question|stem)/i.test(idc)) sc += 30;
      if (sc > qBestScore) {
        qBestScore = sc;
        qBest = t;
      }
    }

    if (!qBest) {
      var parts = [];
      (function walk(node, d) {
        if (!node || d > 10) return;
        if (node.nodeType === 3) {
          var v = String(node.nodeValue || node.textContent || "").trim();
          if (v && !TIMER_ONLY_RE.test(v) && !META_LINE_RE.test(stripLeadIcons(v))) parts.push(v);
          return;
        }
        if (node.nodeType !== 1) return;
        var tg = String(node.tagName || "").toUpperCase();
        if (tg === "BUTTON" || tg === "LABEL" || tg === "SCRIPT" || tg === "STYLE" || tg === "SELECT" || tg === "INPUT" || tg === "TEXTAREA") return;
        if (isSelfHidden(node)) return;
        var idc2 = String(node.id || "") + " " + String(node.className || "");
        if (TIMER_IDCLS_RE.test(idc2)) return;
        var cns = node.childNodes;
        if (cns && cns.length > 0) {
          for (var x = 0; x < cns.length; x++) walk(cns[x], d + 1);
        } else if (node._text) {
          var ot = String(node._text).trim();
          if (ot && !TIMER_ONLY_RE.test(ot) && !META_LINE_RE.test(stripLeadIcons(ot))) parts.push(ot);
        }
      })(root, 0);
      qBest = parts.join(" ").replace(/\s+/g, " ").trim().slice(0, 300);
    }

    var choices = [];
    var pickedEls = [];
    var cands = root.querySelectorAll
      ? root.querySelectorAll("button,label,.v14-td-c4btn,.v14-td-oxbtn,[role='checkbox'],[role='radio']")
      : [];
    for (var j = 0; j < cands.length; j++) {
      var b = cands[j];
      if (!b || b.disabled || !isTreeVisible(b)) continue;
      if (b.tagName === "LABEL" && !(b.closest && b.closest(".v14-td-wrap"))) continue;
      if (b.closest && b.closest(".v12-qswap-bar,.v14-td-tools,.v14-td-memo,#v14-tts-pill,#v14-tts-hud,.is-elim")) continue;
      if (b.classList && (b.classList.contains("v14-td-elim") || b.classList.contains("v14-td-tbtn") || b.classList.contains("v14-ht-btn") || b.classList.contains("v14-td-go"))) continue;

      var nested = false;
      for (var pIdx = 0; pIdx < pickedEls.length; pIdx++) {
        if (isInside(b, pickedEls[pIdx]) || isInside(pickedEls[pIdx], b)) { nested = true; break; }
      }
      if (nested) continue;

      var bt = String(b.textContent || "").replace(/\s+/g, " ").trim();
      var btc = stripLeadIcons(bt).replace(/\s+/g, "");
      if (!bt || !btc || AUX_TXT.test(btc) || CLOSE_TXT.test(btc) || MANUAL_READ_RE.test(bt) || MANUAL_STOP_RE.test(bt)) continue;
      if (/^(?:2択にしぼる|みんなの予想|観客|仲間|なかま|仲間に相談|ヒント)\s*[（(]/.test(btc)) continue;
      pickedEls.push(b);
      choices.push(bt);
      if (choices.length >= 4) break;
    }

    return {
      qText: qBest,
      qCore: normKey(qBest).slice(0, 220),
      choices: choices,
      hasTd: hasTd
    };
  }

  function isSpellUiVisible() {
    if (!isBattleNow()) return false;
    if (findVisibleQuizRoot()) return false;
    var sub = document.getElementById("battle-subpanel");
    if (sub && isTreeVisible(sub)) {
      var txt = String(sub.textContent || "").replace(/\s+/g, " ").trim();
      if (txt && txt.length <= 1200 && !/HP\s*\d+\s*\/\s*\d+/.test(txt) && !/ひP/.test(txt)) {
        if (/(?:消費\s*MP|MP\s*消費)/.test(txt)) return true;
        if (/(?:じゅもん|呪文)/.test(txt) && /MP\s*\d+/.test(txt)) return true;
        if (/(?:いやし|ひばな|ほのお|こおりつぶ|氷柱|吹雪|そよかぜ|つむじ風|せんこう|ほしづち|らいめい|めざめの光|いのちの星光|まもりアップ|ちからアップ|よろい砕き|やいば封じ|まどろみ|幻影の霧)/.test(txt) && /MP\s*\d+/.test(txt)) return true;
      }
    }
    return false;
  }

  // -------------------------------------------------------
  // 3. 発話・キャンセルの単一調停エンジン
  // -------------------------------------------------------
  function rawCancelNow() {
    clearSpeakDelay();
    clearExpReadTimer();
    clearTimerList(guardTimers);
    isUtteranceAlive = false;
    activeUtt = null;
    activeReadingEndAt = 0;
    if (typeof Q._bumpRun === "function") Q._bumpRun();
    if (typeof Q._clearTimers === "function") Q._clearTimers();
    if (typeof Q._setSpeaking === "function") Q._setSpeaking(false);
    if (typeof Q._clearUtt === "function") Q._clearUtt();
    if (typeof Q._clearHi === "function") Q._clearHi();
    if (typeof Q._syncPill === "function") Q._syncPill();
    if (typeof Q._setTtsBgmDuck === "function") { try { Q._setTtsBgmDuck(false); } catch (_) { void _; } }
    SL._v14LastCancelAt = Date.now();
    if (typeof rawOrigCancel === "function") {
      try { rawOrigCancel(); } catch (_) { void _; }
    }
  }
  Q._hardCancelRaw = rawCancelNow;
  Q._prepareQuizSpeech = function (qk, isQuizCtx) {
    var now = Date.now();
    var k = makeUtteranceKey(qk || "");
    if (k && dismissedQuizCore && now < dismissedUntil && (k === dismissedQuizCore || k.indexOf(dismissedQuizCore) !== -1 || dismissedQuizCore.indexOf(k) !== -1)) {
      return false;
    }
    if (k && answeredQuizCore && (k === answeredQuizCore || k.indexOf(answeredQuizCore) !== -1 || answeredQuizCore.indexOf(k) !== -1)) {
      return false;
    }
    if (isQuizCtx || findVisibleQuizRoot()) {
      clearTimerList(cancelTimers);
      suppressUntil = 0;
      passLockUntil = 0;
      postCloseSuppressUntil = 0;
      spellModeActive = false;
      spokenInQuiz = Object.create(null);
      spokenCountInQuiz = 0;
      fallbackRecent = [];
      if (k && recentlyClosedCore && k !== recentlyClosedCore) clearRecentlyClosedState();
    }
    return true;
  };
  Q._resetUnifiedDedupe = function () {
    clearTimerList(cancelTimers);
    spokenInQuiz = Object.create(null);
    spokenCountInQuiz = 0;
    fallbackRecent = [];
    clearRecentlyClosedState();
    resetQuizSession();
  };

  function clearExpReadTimer() {
    if (expReadTimer) {
      try { clearTimeout(expReadTimer); } catch (_) { void _; }
      expReadTimer = 0;
    }
  }

  function clearAnsweredState() {
    answeredQuizCore = "";
    answeredAt = 0;
    answeredUtteranceKeys = Object.create(null);
    lastSpokenExpKey = "";
    clearExpReadTimer();
  }

  function extractExplanationText(root) {
    if (root && (root.id === "v12-modal-overlay" || (root.closest && root.closest("#v12-modal-overlay")))) {
      var v12r = document.getElementById("v12-res");
      if (!v12r || !isTreeVisible(v12r)) return "";
      var rtx = String(v12r.textContent || "").replace(/\s+/g, " ").trim();
      return rtx.length >= 4 ? rtx.slice(0, 700) : "";
    }
    if (!root || !root.querySelectorAll) return "";
    var expSel = ".v14-td-exp,[id*='quiz-exp'],[id*='q-exp'],[id*='exp-box'],[class*='quiz-exp'],[class*='q-exp'],[class*='explanation'],[class*='kaisetsu']";
    var explicit = root.querySelectorAll(expSel);
    for (var i = 0; i < explicit.length; i++) {
      var el = explicit[i];
      if (!el || !isTreeVisible(el)) continue;
      var tx = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (tx.length >= 4 && tx.length <= 800) return tx;
    }
    var best = "", bestScore = -1;
    var nodes = root.querySelectorAll("div,p,section,article,span");
    for (var j = 0; j < nodes.length; j++) {
      var nd = nodes[j];
      if (!nd || nd === root || !isTreeVisible(nd)) continue;
      if (nd.closest && nd.closest("button,.v12-qswap-bar,.v14-td-tools,#v12-tm")) continue;
      if (nd.querySelector && nd.querySelector("button,canvas,.v12-qswap-bar")) continue;
      var blkKids = nd.querySelectorAll ? nd.querySelectorAll("div,p,section,article").length : 0;
      if (blkKids > 0) continue;
      var t = String(nd.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length < 6 || t.length > 700) continue;
      var k = normKey(t);
      if (!k || (answeredQuizCore && (k === answeredQuizCore || answeredQuizCore.indexOf(k) !== -1))) continue;
      if (answeredUtteranceKeys[k]) continue;
      if (TIMER_ONLY_RE.test(t) || META_LINE_RE.test(stripLeadIcons(t))) continue;
      var sc = 0;
      if (/(?:^|\s)(?:【?解説】?|かいせつ)\s*[:：]?/.test(t)) sc += 60;
      if (/(?:ポイント|理由|りゆう)\s*[:：]/.test(t)) sc += 35;
      if (/(?:正解は|こたえは|答えは|なので|だから|ため、|です。|ます。)/.test(t)) sc += 25;
      if (/(?:正解|せいかい|不正解|ふせいかい|ざんねん|残念|おしい)/.test(t)) sc += 20;
      if (sc >= 25 && sc > bestScore) { bestScore = sc; best = t; }
    }
    return best;
  }

  function scheduleExplanationRead(delayMs) {
    clearExpReadTimer();
    if (!answeredQuizCore) return;
    var snapCore = answeredQuizCore;
    expReadTimer = setTimeout(function () {
      expReadTimer = 0;
      if (!answeredQuizCore || answeredQuizCore !== snapCore) return;
      var root = findVisibleQuizRoot();
      if (!root && typeof document !== "undefined") {
        var sub = document.getElementById("battle-subpanel");
        if (sub && isTreeVisible(sub)) root = sub;
      }
      if (!root) return;
      var expTxt = extractExplanationText(root);
      if (!expTxt) return;
      var expKey = makeUtteranceKey(expTxt);
      if (!expKey || expKey === lastSpokenExpKey) return;
      lastSpokenExpKey = expKey;
      rawCancelNow();
      speakPlain(expTxt, { isExplanation: true });
    }, typeof delayMs === "number" ? delayMs : 140);
    if (expReadTimer && expReadTimer.unref) expReadTimer.unref();
  }

  function markQuizAnswered(suppressMs) {
    var root = findVisibleQuizRoot();
    var info = root ? extractQuizContent(root) : { qCore: "", choices: [] };
    answeredQuizCore = info.qCore || activeQuizCore || answeredQuizCore;
    answeredAt = Date.now();
    answeredUtteranceKeys = Object.create(null);
    for (var k in spokenInQuiz) { answeredUtteranceKeys[k] = 1; }
    if (answeredQuizCore) answeredUtteranceKeys[answeredQuizCore] = 1;
    for (var ci = 0; ci < info.choices.length; ci++) {
      var ck = makeUtteranceKey(info.choices[ci]);
      if (ck) answeredUtteranceKeys[ck] = 1;
    }
    lastSpokenExpKey = "";
    SL._v15AnsChimeBlockUntil = Date.now() + 2000;
    stopAll(typeof suppressMs === "number" ? suppressMs : 1200, true);
    scheduleExplanationRead(320);
  }

  function clearDismissedState() {
    dismissedQuizCore = "";
    dismissedUntil = 0;
    dismissedUtteranceKeys = Object.create(null);
    passLockUntil = 0;
  }

  function markQuizDismissed(suppressMs, isNormalAttackPass) {
    var now = Date.now();
    var root = findVisibleQuizRoot();
    var info = root ? extractQuizContent(root) : { qCore: "", choices: [] };
    var core = info.qCore || activeQuizCore || "";
    var ms = (typeof suppressMs === "number" && suppressMs > 0) ? suppressMs : (isNormalAttackPass ? 2600 : 1200);
    if (core) {
      dismissedQuizCore = core;
      dismissedUntil = now + Math.max(2400, ms);
      dismissedUtteranceKeys = Object.create(null);
      for (var k in spokenInQuiz) { dismissedUtteranceKeys[k] = 1; }
      dismissedUtteranceKeys[core] = 1;
      for (var ci = 0; ci < info.choices.length; ci++) {
        var ck = makeUtteranceKey(info.choices[ci]);
        if (ck) dismissedUtteranceKeys[ck] = 1;
      }
    }
    if (isNormalAttackPass) {
      passLockUntil = Math.max(passLockUntil, now + ms);
    }
    clearAnsweredState();
    stopAll(ms, false, true);
    stopEventBgm(Math.min(ms, 1500));
  }

  function rememberClosedQuiz(extraRoot) {
    var now = Date.now();
    var root = extraRoot || findVisibleQuizRoot();
    var info = root ? extractQuizContent(root) : { qCore: "", choices: [] };
    var core = info.qCore || answeredQuizCore || activeQuizCore || dismissedQuizCore || "";
    if (!core && !Object.keys(spokenInQuiz).length && !Object.keys(answeredUtteranceKeys).length) return false;
    if (core) {
      recentlyClosedCore = core;
      recentlyClosedKeys[core] = now + 8000;
    }
    recentlyClosedUntil = Math.max(recentlyClosedUntil, now + 8000);
    for (var k1 in spokenInQuiz) { recentlyClosedKeys[k1] = now + 8000; }
    for (var k2 in answeredUtteranceKeys) { recentlyClosedKeys[k2] = now + 8000; }
    for (var k3 in dismissedUtteranceKeys) { recentlyClosedKeys[k3] = now + 8000; }
    for (var ci = 0; ci < info.choices.length; ci++) {
      var ck = makeUtteranceKey(info.choices[ci]);
      if (ck) recentlyClosedKeys[ck] = now + 8000;
    }
    return true;
  }

  function isRecentlyClosedUtterance(key, now) {
    if (!key || now >= recentlyClosedUntil) return false;
    if (recentlyClosedKeys[key] && now < recentlyClosedKeys[key]) return true;
    if (recentlyClosedCore) {
      if (key === recentlyClosedCore) return true;
      if (recentlyClosedCore.length >= 10 && key.length >= 10 && (key.indexOf(recentlyClosedCore) !== -1 || recentlyClosedCore.indexOf(key) !== -1)) return true;
    }
    return false;
  }

  function clearRecentlyClosedState() {
    recentlyClosedCore = "";
    recentlyClosedUntil = 0;
    recentlyClosedKeys = Object.create(null);
    postCloseSuppressUntil = 0;
  }

  function markQuizClosed(suppressMs) {
    var root = findVisibleQuizRoot();
    var hadQuiz = !!(root || activeQuizCore || answeredQuizCore || dismissedQuizCore);
    if (!hadQuiz) return false;
    var ms = (typeof suppressMs === "number" && suppressMs > 0) ? suppressMs : 2200;
    rememberClosedQuiz(root);
    postCloseSuppressUntil = Math.max(postCloseSuppressUntil, Date.now() + ms);
    clearAnsweredState();
    clearDismissedState();
    resetQuizSession();
    rawCancelNow();
    stopEventBgm(Math.min(ms, 1500));
    return true;
  }

  function resetQuizSession() {
    activeQuizCore = "";
    spokenInQuiz = Object.create(null);
    spokenCountInQuiz = 0;
    lastChimeCore = "";
    clearFallbackReadTimer();
  }

  function isSpeakingNow() {
    var now = Date.now();
    if (isUtteranceAlive && (activeReadingEndAt === 0 || now <= activeReadingEndAt)) return true;
    try {
      var ss = window.speechSynthesis;
      if (ss && (ss.speaking || ss.pending)) return true;
    } catch (_) { void _; }
    return false;
  }

  function syncQuizSession() {
    var now = Date.now();
    if (isUtteranceAlive && activeReadingEndAt > 0 && now > activeReadingEndAt) {
      var _ssStill = false;
      try { _ssStill = !!(typeof window !== "undefined" && window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)); } catch (_) { void _; }
      if (_ssStill) {
        activeReadingEndAt = now + 5000;
      } else {
        isUtteranceAlive = false;
        activeUtt = null;
      }
    }
    var root = findVisibleQuizRoot();
    if (!root) {
      if (activeQuizCore || answeredQuizCore || dismissedQuizCore) {
        rememberClosedQuiz(null);
        postCloseSuppressUntil = Math.max(postCloseSuppressUntil, now + 2200);
        resetQuizSession();
        clearAnsweredState();
        clearDismissedState();
        rawCancelNow();
      }
      return { root: null, info: { qText: "", qCore: "", choices: [], hasTd: false }, changed: false };
    }
    var info = extractQuizContent(root);
    if (dismissedQuizCore && now > dismissedUntil) {
      dismissedQuizCore = "";
      dismissedUtteranceKeys = Object.create(null);
    }
    if (now < passLockUntil) {
      if (info.qCore && dismissedQuizCore && info.qCore !== dismissedQuizCore) {
        clearDismissedState();
        clearTimerList(cancelTimers);
      } else {
        return { root: root, info: info, changed: false };
      }
    }
    if (dismissedQuizCore && info.qCore && info.qCore === dismissedQuizCore) {
      return { root: root, info: info, changed: false };
    }
    if (answeredQuizCore && info.qCore && info.qCore === answeredQuizCore) {
      activeQuizCore = info.qCore;
      if (!lastSpokenExpKey) scheduleExplanationRead(260);
      return { root: root, info: info, changed: false };
    }
    if (isResultDisplayEl(root)) {
      if (!answeredQuizCore && activeQuizCore) answeredQuizCore = activeQuizCore;
      return { root: root, info: info, changed: false };
    }
    if (info.qCore && info.qCore !== activeQuizCore) {
      if (info.hasTd || info.choices.length >= 2) SL._v15AnsChimeBlockUntil = 0;
      var hadPrev = !!activeQuizCore;
      if (answeredQuizCore && info.qCore !== answeredQuizCore) clearAnsweredState();
      if (dismissedQuizCore && info.qCore !== dismissedQuizCore) clearDismissedState();
      if (recentlyClosedCore && info.qCore !== recentlyClosedCore) {
        clearRecentlyClosedState();
      } else if (!recentlyClosedCore && postCloseSuppressUntil > now) {
        postCloseSuppressUntil = 0;
      }
      activeQuizCore = info.qCore;
      spokenInQuiz = Object.create(null);
      spokenCountInQuiz = 0;
      lastChimeCore = "";
      spellModeActive = false;
      suppressUntil = 0;
      passLockUntil = 0;
      clearTimerList(cancelTimers);
      var _frontBusy = !!(Q && typeof Q.isSpeaking === "function" && Q.isSpeaking());
      if (hadPrev && isSpeakingNow() && !_frontBusy) {
        rawCancelNow();
      }
      if (!_frontBusy) scheduleUniversalFallback(root, info);
      return { root: root, info: info, changed: true };
    }
    return { root: root, info: info, changed: false };
  }

  function speakPlain(text, meta) {
    if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") return;
    var u = new SpeechSynthesisUtterance(String(text || ""));
    u.lang = "ja-JP";
    var _r0 = (meta && typeof meta.baseRate === "number" && isFinite(meta.baseRate) && meta.baseRate > 0)
      ? meta.baseRate
      : ((Q && Q.cfg && typeof Q.cfg.rate === "number" && isFinite(Q.cfg.rate)) ? Q.cfg.rate : 1.00);
    u.rate = Math.max(0.60, Math.min(2.00, _r0));
    u._v14Meta = meta || {};
    if (typeof u._v14Meta.baseRate !== "number") u._v14Meta.baseRate = u.rate;
    window.speechSynthesis.speak(u);
  }

  function scheduleUniversalFallback(root, info) {
    clearFallbackReadTimer();
    if (!info || !info.qText || !info.qCore) return;
    if (!info.hasTd && info.choices.length < 2) return;
    var snapCore = info.qCore;
    fallbackReadTimer = setTimeout(function () {
      fallbackReadTimer = 0;
      if (Date.now() < suppressUntil) return;
      var st = syncQuizSession();
      if (!st.root || st.info.qCore !== snapCore) return;
      if (!st.info.hasTd && st.info.choices.length < 2) return;
      if (answeredQuizCore || isResultDisplayEl(st.root) || Date.now() < (SL._v15AnsChimeBlockUntil || 0)) return;
      var _qkFb = String(st.info.qText || "").replace(/(?:第\s*\d+\s*問|問\s*\d+|【問題】|★ひらめき[^】]*】)/g, "").replace(/[\s\u3000▶▷►●・]/g, "").slice(0, 180);
      if (_qkFb && SL._v16AutoSpokenKeys && SL._v16AutoSpokenKeys[_qkFb]) return;
      if (st.root && st.root.getAttribute && _qkFb && st.root.getAttribute("data-v16-tts-done") === _qkFb) return;
      if (spokenCountInQuiz > 0 || isSpeakingNow() || (Q && typeof Q.isSpeaking === "function" && Q.isSpeaking())) return;
      if ((_qkFb && SL._v139TtsPendingKey === _qkFb) || (Date.now() - (SL._v139TtsActiveAt || 0)) < 2500) return;

      if (Q && Q.cfg && !Q.cfg.userDecided && typeof SL._v15PromptFirstSpeed === "function") {
        SL._v15PromptFirstSpeed(function () {
          var st2 = syncQuizSession();
          if (!st2.root || answeredQuizCore || isResultDisplayEl(st2.root)) return;
          triggerChime(false);
          var _fbRate2 = (Q && Q.cfg && typeof Q.cfg.rate === "number") ? Q.cfg.rate : 1.15;
          speakPlain(st2.info.qText, { isQuestion: true, baseRate: _fbRate2 });
        });
        return;
      }
      triggerChime(false);
      var _fbRate = (Q && Q.cfg && typeof Q.cfg.rate === "number") ? Q.cfg.rate : 1.15;
      if (_qkFb) { SL._v16AutoSpokenKeys = SL._v16AutoSpokenKeys || Object.create(null); SL._v16AutoSpokenKeys[_qkFb] = Date.now(); }
      speakPlain(st.info.qText, { isQuestion: true, baseRate: _fbRate });
    }, 240);
    if (fallbackReadTimer && fallbackReadTimer.unref) fallbackReadTimer.unref();
  }

  function stopAll(suppressMs, keepAnswered, keepDismissed) {
    var ms = (typeof suppressMs === "number" && isFinite(suppressMs) && suppressMs >= 0) ? suppressMs : 1200;
    clearTimerList(cancelTimers);

    if (ms === 0) {
      var st = syncQuizSession();
      var now = Date.now();
      var allow = (now < manualCancelUntil || now < suppressUntil || st.changed || (!st.root && !isSpeakingNow()));
      if (!allow) return;
    }

    if (ms > 0) {
      manualUntil = 0;
      manualCancelUntil = 0;
      suppressUntil = Date.now() + ms;
      resetQuizSession();
      if (!keepAnswered) clearAnsweredState();
      if (!keepDismissed) clearDismissedState();
      fallbackRecent = [];
    } else {
      suppressUntil = 0;
      spokenInQuiz = Object.create(null);
      spokenCountInQuiz = 0;
    }

    rawCancelNow();

    if (ms > 0) {
      [30, 100, 240].forEach(function (d) {
        var tid = setTimeout(function () {
          if (Date.now() < suppressUntil && Date.now() >= manualUntil) {
            rawCancelNow();
          }
        }, d);
        if (tid && tid.unref) tid.unref();
        cancelTimers.push(tid);
      });
    }
  }

  function clearSuppress() {
    suppressUntil = 0;
    clearDismissedState();
    postCloseSuppressUntil = 0;
    clearTimerList(cancelTimers);
  }

  function allowManualRead(ms) {
    var now = Date.now();
    suppressUntil = 0;
    spellModeActive = false;
    manualUntil = now + (typeof ms === "number" && ms > 0 ? ms : 3500);
    // cancel許可はクリック直後(300ms)のみとし、1文目の発話開始で即解除する
    manualCancelUntil = now + 300;
    clearAnsweredState();
    clearDismissedState();
    clearRecentlyClosedState();
    spokenInQuiz = Object.create(null);
    spokenCountInQuiz = 0;
    fallbackRecent = [];
    clearTimerList(cancelTimers);
    clearFallbackReadTimer();
  }

  function clearManualBypass() {
    manualUntil = 0;
    manualCancelUntil = 0;
  }

  var V15_RES_TXT_RE = /(?:⭕\s*せいかい|❌\s*(?:おしい|ざんねん)|正解！|大正解|不正解|【かいせつ】|【解説】|報酬を獲得|を手に入れた|ボーナス獲得)/;
  function isResultDisplayEl(root) {
    try {
      if (SL._v15IsQuizResultShowing && SL._v15IsQuizResultShowing()) return true;
      if (root) {
        if (root.querySelector && root.querySelector(".v14-td-fb.ok,.v14-td-fb.ng,.v14-td-wrap[data-v14-td-locked=\"1\"]")) return true;
        var rt = String(root.textContent || "");
        if (V15_RES_TXT_RE.test(rt)) return true;
      }
    } catch (_) { void _; }
    return false;
  }

  function triggerChime(force) {
    var now = Date.now();
    if (!force && (answeredQuizCore || isResultDisplayEl(findVisibleQuizRoot()) || now < (SL._v15AnsChimeBlockUntil || 0))) return 0;
    if (!force && now >= manualUntil) {
      if (now < suppressUntil || now < passLockUntil) return 0;
      if ((now < postCloseSuppressUntil || now < recentlyClosedUntil) && !findVisibleQuizRoot()) return 0;
    }
    var st = syncQuizSession();
    if (!force) {
      if (st.info.qCore && st.info.qCore === lastChimeCore && (now - lastChimeAt) < 25000) return 0;
      if (!st.info.qCore && (now - lastChimeAt) < 1200) return 0;
      if (st.info.qCore) lastChimeCore = st.info.qCore;
    }
    lastChimeAt = now;
    if (typeof Q.playJaJajan === "function") {
      try { return Number(Q.playJaJajan(!!force)) || 550; } catch (_) { return 550; }
    }
    if (typeof Q.playChimeNow === "function") {
      try { return Number(Q.playChimeNow()) || 140; } catch (_) { return 140; }
    }
    return 0;
  }

  function applyUtteranceStyle(utt) {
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
      try { utt.voice = v; utt.lang = v.lang || (isEn ? "en-US" : "ja-JP"); } catch (_) { void _; }
    } else if (!utt.lang) {
      utt.lang = isEn ? "en-US" : "ja-JP";
    }

    var finalText = raw;
    if (hcfg.naturalize) {
      finalText = (isEn ? humanizeEnglish(raw) : humanizeJapanese(raw, meta)) || raw;
      try { utt.text = finalText; } catch (_) { void _; }
    }

    var qInfo = v ? qualityInfo(v, kind) : { isNeural: false };
    var _cfgRate = (Q && Q.cfg && typeof Q.cfg.rate === "number" && isFinite(Q.cfg.rate)) ? Q.cfg.rate : 1.00;
    var _useExplicit = !!(meta.isSample || meta.isListen || meta.explicitRate);
    var baseRate = (_useExplicit && typeof meta.baseRate === "number" && isFinite(meta.baseRate) && meta.baseRate > 0) ? meta.baseRate : _cfgRate;
    try {
      var _isNaturalLike = !!(qInfo.isNeural || (v && /google|siri|kyoko|o-ren|nanami|keita|shiori|mayu|aoi|enhanced|premium/i.test(String(v.name || ""))));
      var _isQuestionEnd = /[？?]$/.test(finalText);
      // 全速度で声が低くこもらないよう自然な明瞭ピッチに統一
      utt.pitch = _isNaturalLike ? (_isQuestionEnd ? 1.04 : 1.02) : (_isQuestionEnd ? 1.08 : 1.06);
      if (meta.isListen || baseRate <= 0.85) {
        utt.rate = +clamp(baseRate, 0.60, 2.00).toFixed(2);
      } else {
        utt.rate = isEn ? +clamp(baseRate * 0.92, 0.60, 2.00).toFixed(2) : +clamp(baseRate, 0.60, 2.00).toFixed(2);
      }
      utt.volume = 1.0;
    } catch (_) { void _; }

    var estMs = Math.max(14000, Math.round(finalText.length * (isEn ? 280 : 520) / Math.max(0.55, utt.rate || 1.0)) + 9000);
    var settled = false;
    var guardTimer = 0;
    var origStart = utt.onstart, origEnd = utt.onend, origErr = utt.onerror;
    utt.onstart = function (ev) {
      var n = Date.now();
      if (activeUtt === utt) {
        isUtteranceAlive = true;
        activeReadingEndAt = Math.max(activeReadingEndAt, n + estMs);
      }
      if (typeof origStart === "function") return origStart.call(this, ev);
    };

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
      if (activeUtt === utt) {
        isUtteranceAlive = false;
        activeUtt = null;
        activeReadingEndAt = 0;
      }
      if (typeof origEnd === "function") return origEnd.call(this, ev);
    };
    var wrappedErr = function (ev) {
      if (settled) return;
      settled = true;
      dropGuard();
      if (activeUtt === utt) {
        isUtteranceAlive = false;
        activeUtt = null;
        activeReadingEndAt = 0;
      }
      if (typeof origErr === "function") return origErr.call(this, ev);
    };

    var guardExt = 0;
    function armGuard(waitMs) {
      guardTimer = setTimeout(function () {
        var gi = guardTimers.indexOf(guardTimer);
        if (gi !== -1) guardTimers.splice(gi, 1);
        guardTimer = 0;
        if (settled) return;
        if (Date.now() < suppressUntil && Date.now() >= manualUntil) { settled = true; return; }
        var busyNow = false;
        try { busyNow = !!(window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)); } catch (_) { void _; }
        if (busyNow && guardExt < 24) {
          guardExt++;
          if (activeUtt === utt) activeReadingEndAt = Math.max(activeReadingEndAt, Date.now() + 5000);
          try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (_) { void _; }
          armGuard(2500);
          return;
        }
        try {
          if (utt.onend === wrappedEnd) wrappedEnd.call(utt, { type: "end", target: utt });
          else if (typeof utt.onend === "function") { settled = true; utt.onend({ type: "end", target: utt }); }
          else settled = true;
        } catch (_) { settled = true; }
      }, waitMs);
      if (guardTimer && guardTimer.unref) guardTimer.unref();
      guardTimers.push(guardTimer);
    }
    armGuard(estMs);

    utt.onend = wrappedEnd;
    utt.onerror = wrappedErr;
    return utt;
  }

  function isDuplicateUtterance(key, now) {
    if (!key) return false;
    if (activeQuizCore) {
      if (spokenInQuiz[key]) return true;
      if (INTRO_ONLY_RE.test(key) && spokenCountInQuiz > 0) return true;
      return false;
    }
    for (var i = fallbackRecent.length - 1; i >= 0; i--) {
      if (now - fallbackRecent[i].at > FALLBACK_TTL_MS) fallbackRecent.splice(i, 1);
      else if (fallbackRecent[i].key === key) return true;
    }
    return false;
  }

  function markUtteranceSpoken(key, now) {
    if (!key) return;
    if (activeQuizCore) {
      if (!spokenInQuiz[key]) {
        spokenInQuiz[key] = now;
        spokenCountInQuiz++;
      }
    } else {
      for (var i = 0; i < fallbackRecent.length; i++) {
        if (fallbackRecent[i].key === key) { fallbackRecent[i].at = now; return; }
      }
      fallbackRecent.push({ key: key, at: now });
      if (fallbackRecent.length > 24) fallbackRecent.shift();
    }
  }

  function installUnifiedSpeechHooks() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    var ss = window.speechSynthesis;
    if (ss._v14UnifiedHookedV2) return;

    if (typeof ss.cancel === "function") {
      rawOrigCancel = ss.cancel.bind(ss);
      var wrappedCancel = function () {
        var st = syncQuizSession();
        var now = Date.now();
        if (now < manualCancelUntil || now < suppressUntil) {
          return rawCancelNow();
        }
        if (st.changed) {
          if (isSpeakingNow()) rawCancelNow();
          return;
        }
        if (st.root && st.info.qCore) return;
        if (isSpeakingNow()) return;
        return rawCancelNow();
      };
      try { ss.cancel = wrappedCancel; } catch (_) {
        try { Object.defineProperty(ss, "cancel", { value: wrappedCancel, configurable: true, writable: true }); } catch (__) { void __; }
      }
    }

    if (typeof ss.speak === "function") {
      rawOrigSpeak = ss.speak.bind(ss);
      var wrappedSpeak = function (utt) {
        if (!utt) return;
        var meta = utt._v14Meta || {};
        var now = Date.now();
        if (meta.isChoice) return;
        var isSample = !!meta.isSample;
        var isDialogue = !!meta.isDialogue;
        var isExp = !!meta.isExplanation;
        var isQueueChunk = !!meta.isQueueChunk;
        var isManual = !!(isSample || isDialogue || meta.isListenManual || meta.isManual || now < manualUntil);

        if (isManual) {
          clearSuppress();
          spellModeActive = false;
        } else if (isExp) {
          spellModeActive = false;
        } else if (isQueueChunk) {
          if (now < suppressUntil || now < passLockUntil) return;
          spellModeActive = false;
        } else {
          if (now < suppressUntil || now < passLockUntil) return;
          if (now < postCloseSuppressUntil && !findVisibleQuizRoot()) return;
          if (isBattleNow() && !findVisibleQuizRoot() && (spellModeActive || isSpellUiVisible())) {
            spellModeActive = true;
            return;
          }
          spellModeActive = false;
        }

        syncQuizSession();
        var rawTxt = String(utt.text || "").trim();
        var rawKey = makeUtteranceKey(rawTxt);
        if (!isManual && !isExp && answeredQuizCore) {
          if (rawKey === answeredQuizCore || answeredUtteranceKeys[rawKey] || INTRO_ONLY_RE.test(rawKey)) return;
          if (answeredQuizCore.length >= 10 && rawKey.length >= 10 && (rawKey.indexOf(answeredQuizCore) !== -1 || answeredQuizCore.indexOf(rawKey) !== -1)) return;
        }
        if (!isManual && !isExp && dismissedQuizCore && now < dismissedUntil) {
          if (rawKey === dismissedQuizCore || dismissedUtteranceKeys[rawKey] || INTRO_ONLY_RE.test(rawKey)) return;
          if (dismissedQuizCore.length >= 10 && rawKey.length >= 10 && (rawKey.indexOf(dismissedQuizCore) !== -1 || dismissedQuizCore.indexOf(rawKey) !== -1)) return;
        }
        if (!isManual && !isExp && !isQueueChunk && now < recentlyClosedUntil) {
          if (isRecentlyClosedUtterance(rawKey, now) || (!findVisibleQuizRoot() && INTRO_ONLY_RE.test(rawKey))) return;
        }
        var _isContChunk = !!(isQueueChunk && typeof meta.chunkIndex === "number" && meta.chunkIndex > 0);
        if (!isSample && !isManual && !_isContChunk && isDuplicateUtterance(rawKey, now)) {
          return;
        }
        if (!isSample && !isManual && !isExp && !isQueueChunk) {
          var _v12Cur = (typeof document !== "undefined") ? document.getElementById("v12-modal-overlay") : null;
          if (_v12Cur && isTreeVisible(_v12Cur)) {
            var _v12Done = _v12Cur.getAttribute && _v12Cur.getAttribute("data-v16-tts-done");
            var _rawComp = rawTxt.replace(/[\s\u3000▶▷►●・]/g, "").slice(0, 180);
            if (_v12Done && _rawComp && (_rawComp === _v12Done || _v12Done.indexOf(_rawComp) !== -1 || _rawComp.indexOf(_v12Done) !== -1) && spokenCountInQuiz > 0) {
              return;
            }
          }
        }

        applyUtteranceStyle(utt);
        var finalTxt = String(utt.text || "").trim();
        if (!finalTxt) return;
        var finalKey = makeUtteranceKey(finalTxt);
        if (!isSample && !isManual && !_isContChunk && finalKey && finalKey !== rawKey && isDuplicateUtterance(finalKey, now)) {
          return;
        }

        // 手動発話の開始と同時に cancel 許可枠を閉じ、直後の定期スキャン切断を防ぐ
        if (manualCancelUntil > 0 && now < manualCancelUntil) {
          manualCancelUntil = 0;
        }

        if (!isSample) {
          markUtteranceSpoken(rawKey, now);
          if (finalKey && finalKey !== rawKey) markUtteranceSpoken(finalKey, now);
          if (!meta.isIntro && finalTxt && finalTxt.length >= 4) SL._v16LastSpokenText = finalTxt;
          if (Q && typeof Q._showPillForActiveSpeech === "function") {
            try { Q._showPillForActiveSpeech(); } catch (_) { void _; }
          }
        }

        if (typeof Q._setTtsBgmDuck === "function") { try { Q._setTtsBgmDuck(true, isSample ? 0.04 : 0.14); } catch (_) { void _; } }
        if (!isSample && !isDialogue && !isExp && !isManual && !answeredQuizCore && !isResultDisplayEl(findVisibleQuizRoot()) && Date.now() >= (SL._v15AnsChimeBlockUntil || 0) && (meta.isIntro || /^もんだい[！!]?$/.test(finalTxt) || (activeQuizCore && spokenCountInQuiz === 1))) {
          triggerChime(false);
        }

        var rate = (typeof utt.rate === "number" && isFinite(utt.rate) && utt.rate > 0) ? utt.rate : 1.0;
        var estDur = Math.min(60000, Math.max(6000, Math.round(finalTxt.length * 500 / Math.max(0.5, rate)) + 4000));
        activeUtt = utt;
        if (isUtteranceAlive && activeReadingEndAt > now) {
          activeReadingEndAt = Math.min(now + 90000, activeReadingEndAt + estDur);
        } else {
          activeReadingEndAt = now + estDur;
        }
        isUtteranceAlive = true;

        speakSeq++;
        try { if (ss.paused && typeof ss.resume === "function") ss.resume(); } catch (_) { void _; }
        return rawOrigSpeak(utt);
      };
      try {
        ss.speak = wrappedSpeak;
        ss._v14UnifiedHookedV2 = true;
      } catch (_) {
        try {
          Object.defineProperty(ss, "speak", { value: wrappedSpeak, configurable: true, writable: true });
          ss._v14UnifiedHookedV2 = true;
        } catch (__) { void __; }
      }
    }
  }

  // -------------------------------------------------------
  // 4. 声設定モーダル・DOMボタン監視
  // -------------------------------------------------------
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
      allowManualRead(3500);
      rawCancelNow();
      clearSpeakDelay();
      speakDelayTimer = setTimeout(function () {
        speakDelayTimer = 0;
        var txt = lang === "en" ? "What is Australia famous for?" : "正負の数の四則がまざった計算で、計算の順序として正しいものはどれですか。";
        if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(true, 0.04);
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = lang === "en" ? "en-US" : "ja-JP";
        var _sr = (Q && Q.cfg && typeof Q.cfg.rate === "number") ? Q.cfg.rate : 1.00;
        u.rate = _sr; u.volume = 1.0; u._v14Meta = { isSample: true, isManual: true, baseRate: _sr };
        u.onend = function () { if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(false); };
        u.onerror = function () { if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(false); };
        window.speechSynthesis.speak(u);
      }, 60);
      if (speakDelayTimer && speakDelayTimer.unref) speakDelayTimer.unref();
    } catch (_) { void _; }
  }

  function openPicker() {
    if (typeof document === "undefined" || !document.body) return;
    injectStyle();
    closePicker();
    var jaList = listRankedVoices("ja"), enList = listRankedVoices("en");
    var curJa = pickVoice("ja"), curJaInfo = curJa ? qualityInfo(curJa, "ja") : { badge: "⚠️ 音声未検出" };
    var ov = document.createElement("div");
    ov.id = MODAL_ID; ov.className = "v14-ht-ov";
    var fillVoiceOpts = function (selEl, arr, pref) {
      var o0 = document.createElement("option"); o0.value = "auto";
      o0.textContent = "✨ 自動（最も自然な声を優先）" + (arr[0] ? " — " + String(arr[0].voice.name) : "");
      selEl.appendChild(o0);
      arr.forEach(function (it) {
        var k = vKey(it.voice);
        var op = document.createElement("option"); op.value = k;
        if (pref === k) op.selected = true;
        op.textContent = String(it.info.short) + "｜" + String(it.voice.name);
        selEl.appendChild(op);
      });
    };
    var _box = document.createElement("div"); _box.className = "v14-ht-box";
    var _hd = document.createElement("div"); _hd.className = "v14-ht-hd";
    var _ttl = document.createElement("span"); _ttl.className = "v14-ht-ttl"; _ttl.textContent = "🎙️ 読み上げの声・自然さ設定";
    var _btnX = document.createElement("button"); _btnX.type = "button"; _btnX.className = "v14-ht-close"; _btnX.id = "v14-ht-x"; _btnX.textContent = "とじる";
    _hd.appendChild(_ttl); _hd.appendChild(_btnX); _box.appendChild(_hd);
    var _rCur = document.createElement("div"); _rCur.className = "v14-ht-row";
    var _spL = document.createElement("span"); _spL.textContent = "使用中の日本語：";
    var _spB = document.createElement("span"); _spB.className = "v14-ht-badge";
    _spB.textContent = String(curJaInfo.badge || "") + (curJa ? "（" + String(curJa.name) + "）" : "");
    _rCur.appendChild(_spL); _rCur.appendChild(_spB); _box.appendChild(_rCur);
    if (curJaInfo.id === "legacy") {
      var _tip = document.createElement("div");
      _tip.style.cssText = "font-size:11.5px;line-height:1.5;color:#fde68a;background:rgba(120,53,15,.35);border:1px solid #f59e0b;border-radius:8px;padding:6px 8px;";
      _tip.appendChild(document.createTextNode("💡 この端末では機械音声のみ検出されました。"));
      var _edgeB = document.createElement("b"); _edgeB.textContent = "Microsoft Edge"; _tip.appendChild(_edgeB);
      _tip.appendChild(document.createTextNode(" で開くと無料のAI自然音声（Nanami等）で人間のように読み上げられます。"));
      _box.appendChild(_tip);
    }
    var _mkSelRow = function (lblTxt, selId) {
      var d = document.createElement("div");
      var l = document.createElement("label"); l.className = "v14-ht-lbl"; l.textContent = lblTxt;
      var s = document.createElement("select"); s.className = "v14-ht-sel"; s.id = selId;
      d.appendChild(l); d.appendChild(s); _box.appendChild(d); return s;
    };
    fillVoiceOpts(_mkSelRow("日本語の声", "v14-ht-ja"), jaList, hcfg.jaVoiceURI);
    fillVoiceOpts(_mkSelRow("英語の声", "v14-ht-en"), enList, hcfg.enVoiceURI);
    var _selSpd = _mkSelRow("読み上げスピード", "v14-ht-spd");
    var _spdList = (Q && Array.isArray(Q.PRESETS)) ? Q.PRESETS : [{rate:0.85,short:"0.85x",label:"ゆっくり"},{rate:1.0,short:"1.0x",label:"ふつう"},{rate:1.15,short:"1.15x",label:"標準"},{rate:1.3,short:"1.3x",label:"やや速"},{rate:1.5,short:"1.5x",label:"速め"},{rate:1.7,short:"1.7x",label:"超速"},{rate:2.0,short:"2.0x",label:"2倍速"}];
    var _cr = (Q && Q.cfg && typeof Q.cfg.rate === "number") ? Q.cfg.rate : 1.15;
    _spdList.forEach(function (pr) {
      var op = document.createElement("option"); op.value = String(pr.rate);
      if (Math.abs(pr.rate - _cr) < 0.03) op.selected = true;
      op.textContent = String(pr.short) + "（" + String(pr.label) + "）";
      _selSpd.appendChild(op);
    });
    var _lNat = document.createElement("label"); _lNat.className = "v14-ht-row"; _lNat.style.cursor = "pointer";
    var _cbNat = document.createElement("input"); _cbNat.type = "checkbox"; _cbNat.id = "v14-ht-nat"; _cbNat.checked = !!hcfg.naturalize;
    var _spNat = document.createElement("span"); _spNat.textContent = "自然な読み補正（わかち書き詰め・数式/記号・抑揚）";
    _lNat.appendChild(_cbNat); _lNat.appendChild(_spNat); _box.appendChild(_lNat);
    var _lRs = document.createElement("label"); _lRs.className = "v14-ht-row"; _lRs.style.cssText = "cursor:pointer;font-size:12px;color:#cbd5e1;";
    var _cbRs = document.createElement("input"); _cbRs.type = "checkbox"; _cbRs.id = "v14-ht-rsafe"; _cbRs.checked = !!hcfg.preferRateSafeLocal;
    _lRs.appendChild(_cbRs); _lRs.appendChild(document.createTextNode(" ⚡ 速度変化を最優先する（Chromeで速さが変わらない時用・ローカル音声優先）"));
    _box.appendChild(_lRs);
    var _rAct = document.createElement("div"); _rAct.className = "v14-ht-row";
    var _bJa = document.createElement("button"); _bJa.type = "button"; _bJa.className = "v14-ht-act"; _bJa.id = "v14-ht-tja"; _bJa.textContent = "🔊 試し聞き（日本語）";
    var _bEn = document.createElement("button"); _bEn.type = "button"; _bEn.className = "v14-ht-act sub"; _bEn.id = "v14-ht-ten"; _bEn.textContent = "🔊 試し聞き（英語）";
    _rAct.appendChild(_bJa); _rAct.appendChild(_bEn); _box.appendChild(_rAct);
    ov.appendChild(_box);
    ov.addEventListener("click", function (ev) { if (ev.target === ov) closePicker(); });
    document.body.appendChild(ov);
    var bx = document.getElementById("v14-ht-x"), sJa = document.getElementById("v14-ht-ja"), sEn = document.getElementById("v14-ht-en"), cNat = document.getElementById("v14-ht-nat"), tJa = document.getElementById("v14-ht-tja"), tEn = document.getElementById("v14-ht-ten");
    if (bx) bx.addEventListener("click", closePicker);
    if (sJa) sJa.addEventListener("change", function () { hcfg.jaVoiceURI = sJa.value; saveHcfg(); });
    if (sEn) sEn.addEventListener("change", function () { hcfg.enVoiceURI = sEn.value; saveHcfg(); });
    var sSpd = document.getElementById("v14-ht-spd");
    if (sSpd) sSpd.addEventListener("change", function () {
      var v = parseFloat(sSpd.value);
      if (isFinite(v) && v >= 0.7 && v <= 2.0 && Q && Q.cfg) {
        Q.cfg.rate = v;
        Q.cfg.userDecided = true;
        Q.cfg.speedPromptV = 2;
        try { localStorage.setItem("sl_v14_tts_cfg_v4", JSON.stringify(Q.cfg)); } catch (_) { void _; }
        try { if (typeof Q._syncPill === "function") Q._syncPill(); } catch (_) { void _; }
      }
    });
    if (cNat) cNat.addEventListener("change", function () { hcfg.naturalize = !!cNat.checked; saveHcfg(); });
    var cRs = document.getElementById("v14-ht-rsafe");
    if (cRs) cRs.addEventListener("change", function () { hcfg.preferRateSafeLocal = !!cRs.checked; saveHcfg(); openPicker(); });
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

  var IGNORE_ANC = "#v19-p121-field-poison-bar,#v19-p121-poison-flash,#v19-p121-poison-float,#toast,#v14-tts-pill,#v14-tts-hud,#v14-tts-spd-pop,#v15-first-speed-modal,#v14-tts-voice-ov,#v14-human-tts-ov,#menu-overlay,#v13-pswap-modal,#sl-wagon-modal,#v14-rel-ov,#v14-bh-ov,#gamepad,.v14-bfx-banner";
  var IGNORE_CLS = /\b(?:v14-td-elim|v14-td-tbtn|v14-ht-btn|v14-td-lisbtn|v14-td-tile|v14-td-card|v14-td-scard|v14-td-mnode|v14-td-nkey|v14-td-mbtn|v14-td-colbtn|v14-td-sub)\b/;

  function stopEventBgm(ms) {
    try {
      if (SL.V14QuizBGM) {
        SL.V14QuizBGM._tdHold = false;
        if (typeof SL.V14QuizBGM.forceStopAfterAnswer === "function") SL.V14QuizBGM.forceStopAfterAnswer(ms || 1200);
        else if (typeof SL.V14QuizBGM.stopHiramekiEvent === "function") SL.V14QuizBGM.stopHiramekiEvent();
      }
      if (SL.V14AdaptiveQBGM && typeof SL.V14AdaptiveQBGM.stopNow === "function") SL.V14AdaptiveQBGM.stopNow();
    } catch (_) { void _; }
  }

  function isManualReadBtn(btn) {
    if (!btn) return false;
    if (btn.closest && btn.closest("#v15-first-speed-modal,#v14-tts-spd-pop,#v14-tts-pill,#v14-tts-hud")) return false;
    if (btn.matches && btn.matches("[data-v12c],[data-hq],.choice-btn,.v14-td-c4btn,.v14-td-oxbtn")) return false;
    var cls = String(btn.className || "");
    var txt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    var ttl = String(btn.title || "") + " " + String((btn.getAttribute && btn.getAttribute("aria-label")) || "");
    if (MANUAL_STOP_RE.test(txt)) return false;
    if (/\bv14-td-lisbtn\b/.test(cls)) return true;
    return MANUAL_READ_RE.test(txt + " " + ttl);
  }

  function triggerManualRead(slow) {
    var root = findVisibleQuizRoot();
    if (!root) return false;
    var info = extractQuizContent(root);
    if (!info.qText) return false;
    allowManualRead(3500);
    rawCancelNow();
    clearSpeakDelay();
    speakDelayTimer = setTimeout(function () {
      speakDelayTimer = 0;
      var _curRate = (Q && Q.cfg && typeof Q.cfg.rate === "number") ? Q.cfg.rate : 1.15;
      var rate = slow ? 0.7 : _curRate;
      speakPlain(info.qText, { isQuestion: true, isManual: true, baseRate: rate });
    }, 60);
    if (speakDelayTimer && speakDelayTimer.unref) speakDelayTimer.unref();
    return true;
  }

  function onGlobalPointerDown(ev) {
    var t = ev && ev.target;
    if (t && t.closest && t.closest("#v15-first-speed-modal,#v14-tts-spd-pop")) return;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn) return;
    if (btn.disabled) {
      var qRootDis = findVisibleQuizRoot();
      if (qRootDis && isInside(btn, qRootDis)) {
        rememberClosedQuiz(qRootDis);
      }
      return;
    }
    if (isManualReadBtn(btn)) {
      allowManualRead(3500);
      return;
    }
    var clean = stripLeadIcons(btn.textContent).replace(/\s+/g, "");
    if (NORMAL_ATK_PASS_RE.test(clean)) {
      markQuizDismissed(2600, true);
      return;
    }
    if (btn.id === "v12-pass") {
      var inBtl = isBattleNow();
      markQuizDismissed(inBtl ? 2600 : 1200, inBtl);
      return;
    }
    if (HIRAMEKI_BTN_RE.test(clean)) {
      clearSuppress();
      spellModeActive = false;
      resetQuizSession();
    }
  }

  function onGlobalClick(ev) {
    var t = ev && ev.target;
    if (t && t.closest && t.closest("#v15-first-speed-modal,#v14-tts-spd-pop")) return;
    var btn = t && t.closest ? t.closest("button,[role='button']") : null;
    if (!btn || btn.disabled) return;

    if (isManualReadBtn(btn)) {
      allowManualRead(3500);
      var seqBefore = speakSeq;
      var isSlow = /ゆっくり|🐢/.test(String(btn.textContent || "") + " " + String(btn.title || ""));
      var checkTid = setTimeout(function () {
        if (speakSeq === seqBefore) {
          triggerManualRead(isSlow);
        }
      }, 90);
      if (checkTid && checkTid.unref) checkTid.unref();
      return;
    }

    var rawTxt = String(btn.textContent || "").replace(/\s+/g, " ").trim();
    var cleanCompact = stripLeadIcons(rawTxt).replace(/\s+/g, "");

    if (MANUAL_STOP_RE.test(rawTxt) && btn.closest && btn.closest("#v14-tts-pill,#v14-tts-hud")) {
      stopAll(600);
      return;
    }

    if (NORMAL_ATK_PASS_RE.test(cleanCompact)) {
      markQuizDismissed(2600, true);
      return;
    }
    if (btn.id === "v12-pass") {
      var inBtlClick = isBattleNow();
      markQuizDismissed(inBtlClick ? 2600 : 1200, inBtlClick);
      return;
    }
    if (SPELL_BTN_RE.test(cleanCompact)) {
      spellModeActive = true;
      clearManualBypass();
      resetQuizSession();
      fallbackRecent = [];
      rawCancelNow();
      return;
    }

    if (HIRAMEKI_BTN_RE.test(cleanCompact)) {
      clearSuppress();
      spellModeActive = false;
      resetQuizSession();
      var hTid = setTimeout(syncQuizSession, 40);
      if (hTid && hTid.unref) hTid.unref();
      return;
    }

    if (CHALLENGE_BTN_RE.test(cleanCompact)) {
      clearSuppress();
      spellModeActive = false;
      resetQuizSession();
      fallbackRecent = [];
      rawCancelNow();
      var cTid = setTimeout(syncQuizSession, 40);
      if (cTid && cTid.unref) cTid.unref();
      return;
    }

    if (btn.closest && btn.closest(IGNORE_ANC)) return;

    if ((btn.classList && btn.classList.contains("v12-qswap-btn")) || SWAP_BTN_RE.test(cleanCompact)) {
      clearSuppress();
      resetQuizSession();
      rawCancelNow();
      if (SL.V14QuizBGM && SL.V14QuizBGM.clearCooldown) SL.V14QuizBGM.clearCooldown();
      return;
    }

    if (IGNORE_CLS.test(String(btn.className || ""))) return;

    if (btn.classList && (btn.classList.contains("v14-td-c4btn") || btn.classList.contains("v14-td-oxbtn") || btn.classList.contains("v14-td-go"))) {
      var row = btn.closest ? btn.closest(".v14-td-c4row") : null;
      if (row && row.classList && row.classList.contains("is-elim")) return;
      markQuizAnswered(1200);
      stopEventBgm(1200);
      return;
    }
    if (btn.closest && btn.closest(".v14-td-wrap")) return;

    if (!cleanCompact) return;

    // フィールド採掘バナーの「×」で即停止
    var _exReClose = (SL && SL.EXPLORE_BANNER_RE) || /(?:採掘ポイント|キラキラ採掘|きらきら採掘|街の噴水ご利益クイズ|噴水ご利益|焚き火・スタミナ回復チャンス|隠し通路＆秘宝スポット発見)/;
      if (CLOSE_TXT.test(cleanCompact) && btn.parentElement && (btn.parentElement.getAttribute("data-sl-explore-banner") === "1" || _exReClose.test(String(btn.parentElement.textContent || "")))) {
      rawCancelNow();
      fallbackRecent = [];
      return;
    }

    if (btn.id === "v12-fa-yes" || /^(?:これで決定|最終決定)[！!]?$/.test(cleanCompact)) {
      stopAll(1200, true);
      stopEventBgm(1200);
      return;
    }
    if (btn.matches && btn.matches("[data-hq],button.choice-btn[data-v12c]")) {
      stopAll(1200, true);
      stopEventBgm(1200);
      return;
    }
    var qRoot = findVisibleQuizRoot();
    if (!qRoot || !isInside(btn, qRoot)) return;

    if (CLOSE_TXT.test(cleanCompact) || btn.id === "v12-pass") {
      if (answeredQuizCore || /^(?:次へ|つぎへ|つづきをよむ|つづける|OK|とじる|閉じる|フィールドへ)/i.test(cleanCompact)) {
        markQuizClosed(2200);
      } else {
        markQuizDismissed(1200, false);
      }
      return;
    }
    if (AUX_TXT.test(cleanCompact) || /^(?:2択にしぼる|みんなの予想|観客|仲間|なかま|仲間に相談|ヒント)\s*[（(]/.test(cleanCompact)) return;

    var parent = btn.parentElement;
    if (!parent) return;
    var sibs = parent.querySelectorAll ? parent.querySelectorAll(":scope > button, button") : [];
    var cnt = 0;
    for (var i = 0; i < sibs.length; i++) {
      if (sibs[i].parentElement !== parent) continue;
      var sc = stripLeadIcons(sibs[i].textContent).replace(/\s+/g, "");
      if (!sc || AUX_TXT.test(sc) || CLOSE_TXT.test(sc) || /^(?:2択にしぼる|みんなの予想|観客|仲間|なかま|仲間に相談|ヒント)\s*[（(]/.test(sc)) continue;
      cnt++;
    }
    if (cnt >= 2 && cnt <= 4) {
      if (btn.hasAttribute && btn.hasAttribute("data-v12c")) {
        rawCancelNow();
        setTimeout(function () {
          var vr = document.getElementById("v12-res");
          if (vr && isTreeVisible(vr) && String(vr.textContent || "").trim().length > 0) {
            markQuizAnswered(1200);
            stopEventBgm(1200);
          }
        }, 60);
        return;
      }
      markQuizAnswered(1200);
      stopEventBgm(1200);
    }
  }

  function init() {
    installUnifiedSpeechHooks();
    try {
      var ss = window.speechSynthesis;
      if (ss) {
        if (typeof ss.getVoices === "function") ss.getVoices();
        if (typeof ss.addEventListener === "function") ss.addEventListener("voiceschanged", function () { getVoices(); });
      }
    } catch (_) { void _; }

    if (typeof document !== "undefined") {
      mountButtons();
      syncQuizSession();
      if (document.addEventListener && !document._v14UnifiedV2Bound) {
        document._v14UnifiedV2Bound = true;
        document.addEventListener("pointerdown", onGlobalPointerDown, true);
        document.addEventListener("click", onGlobalClick, true);
        document.addEventListener("keydown", function (ev) {
          var k = String((ev && ev.key) || "");
          if (k !== "Enter" && k !== " " && k !== "Spacebar") return;
          var ae = document.activeElement;
          var btn = ae && ae.closest ? ae.closest("button,[role='button']") : null;
          if (!btn || btn.disabled) return;
          var cl = stripLeadIcons(btn.textContent).replace(/\s+/g, "");
          if (NORMAL_ATK_PASS_RE.test(cl)) {
            markQuizDismissed(2600, true);
          } else if (btn.id === "v12-pass") {
            var inB = isBattleNow();
            markQuizDismissed(inB ? 2600 : 1200, inB);
          }
        }, true);
      }
      if (typeof MutationObserver === "function" && document.body) {
        var mo = new MutationObserver(function (muts) {
          var needBtn = false;
          var needScan = false;
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i], t = m.target;
            if (t && t.closest && t.closest(".v14-ht-btn,#v14-tts-pill,#v14-tts-hud,#v14-tts-spd-pop,#v15-first-speed-modal,#" + MODAL_ID)) continue;
            if (m.type === "attributes" && t && t.matches && t.matches("button,.choice-btn,[data-v12c],[data-hq],.v14-td-c4btn,.v14-td-oxbtn,.bcmd-btn")) continue;
            needBtn = true;
            needScan = true;
            break;
          }
          if (needBtn && !btnTimer) {
            btnTimer = setTimeout(function () { btnTimer = 0; mountButtons(); }, 250);
            if (btnTimer && btnTimer.unref) btnTimer.unref();
          }
          if (needScan && !scanObsTimer) {
            scanObsTimer = setTimeout(function () { scanObsTimer = 0; syncQuizSession(); }, 80);
            if (scanObsTimer && scanObsTimer.unref) scanObsTimer.unref();
          }
        });
        mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
      }
    }
  }

  Q.forceStop = function () { stopAll(0); };
  Q.stopAll = stopAll;
  Q.clearSuppress = clearSuppress;
  Q.isSuppressed = function () { return Date.now() < suppressUntil && Date.now() >= manualUntil; };
  Q.allowManualRead = allowManualRead;
  Q.clearManualBypass = clearManualBypass;
  Q.triggerChime = triggerChime;
  Q.notifyQuizShown = function () { syncQuizSession(); };
  Q.readCurrentQuiz = triggerManualRead;

  SL.V14HumanTTS = {
    _ver: 5,
    scoreVoice: scoreVoice,
    qualityInfo: qualityInfo,
    listRankedVoices: listRankedVoices,
    pickVoice: pickVoice,
    calcGap: function (it, rate) {
      var r = (typeof rate === "number" && isFinite(rate) && rate > 0) ? rate : 1.15;
      var base = (it && typeof it.gap === "number") ? it.gap : 95;
      if (it && it.isIntro) return Math.max(90, Math.round(180 / Math.max(0.75, r)));
      return Math.max(30, Math.min(420, Math.round(base / Math.pow(Math.max(0.7, r), 0.85))));
    },
    isJpInlineAscii: isJpInlineAscii,
    humanizeJapanese: humanizeJapanese,
    humanizeEnglish: humanizeEnglish,
    stopAll: stopAll,
    clearSuppress: clearSuppress,
    allowManualRead: allowManualRead,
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

  SL.V14UnifiedTts = {
    _ver: 7,
    markQuizClosed: markQuizClosed,
    isPostCloseSuppressed: function () { return Date.now() < postCloseSuppressUntil; },
    markQuizDismissed: markQuizDismissed,
    isPassLocked: function () { return Date.now() < passLockUntil; },
    markQuizAnswered: markQuizAnswered,
    extractExplanationText: extractExplanationText,
    normKey: normKey,
    makeUtteranceKey: makeUtteranceKey,
    syncQuizSession: syncQuizSession,
    triggerManualRead: triggerManualRead,
    getState: function () {
      return {
        activeQuizCore: activeQuizCore,
        spokenCountInQuiz: spokenCountInQuiz,
        isUtteranceAlive: isUtteranceAlive,
        spellModeActive: spellModeActive,
        manualCancelUntil: manualCancelUntil
      };
    }
  };

  init();
  if (typeof document !== "undefined" && document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
/* V14_UNIFIED_TTS_ENGINE_END */

/* V14_AUDIO5_TTS_GUARD_START */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = (SL.V14QuizTTS = SL.V14QuizTTS || {});
  if (Q._v14Audio5GuardVer >= 4) return;
  Q._v14Audio5GuardVer = 4;

  function isBossPopup() {
    try {
      if (SL.V14Audio5 && typeof SL.V14Audio5.isBossIntroPopupActive === "function") {
        return !!SL.V14Audio5.isBossIntroPopupActive();
      }
    } catch (_) { void _; }
    return false;
  }

  ["speak", "speakQuestion", "speakNow", "readCurrentQuiz"].forEach(function (fnName) {
    var orig = Q[fnName];
    if (typeof orig !== "function" || orig._v14BossGuard) return;
    var wrapped = function () {
      if (isBossPopup()) return false;
      return orig.apply(Q, arguments);
    };
    wrapped._v14BossGuard = true;
    Q[fnName] = wrapped;
  });

  if (typeof Q.stopAllForField !== "function") {
    Q.stopAllForField = function () {
      try { if (typeof Q.stop === "function") Q.stop(); } catch (_) { void _; }
      try { if (typeof Q.cancel === "function") Q.cancel(); } catch (_) { void _; }
      try { if (window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") window.speechSynthesis.cancel(); } catch (_) { void _; }
      return true;
    };
  }
})();
/* V14_AUDIO5_TTS_GUARD_END */

/* === V15_TTS_ONCE_PER_PROMPT_AND_REPLAY_ONLY === */
(function(){
  if(typeof window==="undefined"||!window.SL||!window.SL.V14QuizTTS)return;
  var api=window.SL.V14QuizTTS;
  if(api._v15OnceReplayInstalled)return;
  api._v15OnceReplayInstalled=true;
  var spokenPromptKeys=Object.create(null);
  var lastPromptKey="";
  var replayRequested=false;
  function normKey(q,choices){
    var qt=String(q||"").replace(/(?:第\s*\d+\s*問|問\s*\d+|【問題】|★ひらめき[^】]*】)/g,"").replace(/\s+/g," ").trim();
    var ch=Array.isArray(choices)?choices.map(function(c){return String(c||"").replace(/\s+/g," ").trim();}).join("|"):"";
    return qt+"||"+ch;
  }
  function isReplayButtonEl(el){
    if(!el||!el.closest)return false;
    var b=el.closest("button,[role=button],.v14-tts-btn,#v14-tts-pill");
    if(!b)return false;
    var idc=(String(b.id||"")+" "+String(b.className||"")).toLowerCase();
    if(/replay|read|tts|speak|再読|読上|読み上/.test(idc))return true;
    var tx=String(b.textContent||"").replace(/\s+/g," ").trim();
    return /読み上げなおす|もう一度よむ|もう一度読む|再読み上げ|読み上げる|よみあげる/.test(tx);
  }
  if(typeof document!=="undefined"){
    document.addEventListener("pointerdown",function(ev){
      if(isReplayButtonEl(ev&&ev.target)){replayRequested=true;lastPromptKey="";}
    },true);
    document.addEventListener("keydown",function(ev){
      if(!ev||(ev.key!=="Enter"&&ev.key!==" "))return;
      var ae=document.activeElement;
      if(ae&&isReplayButtonEl(ae)){replayRequested=true;lastPromptKey="";}
    },true);
  }
  api._resetPromptDedupe=function(){
    lastPromptKey="";
    for(var rk in spokenPromptKeys){delete spokenPromptKeys[rk];}
  };
  var origSpeak=api.speakQuiz||api.speak;
  if(typeof origSpeak==="function"){
    var wrapped=function(q,choices,btns,force,opts){
      var o=opts||{};
      var isManualReplay=!!(force||o.force||o.manual||o.replay||replayRequested);
      var key=normKey(q,choices);
      var nowW=Date.now();
      if(!isManualReplay && api.cfg && !api.cfg.userDecided){
        return origSpeak.apply(this,arguments);
      }
      if(!isManualReplay){
        var prevAt=typeof spokenPromptKeys[key]==="number"?spokenPromptKeys[key]:0;
        var stillBusy=false;
        try{stillBusy=!!((typeof api.isSpeaking==="function"&&api.isSpeaking())||(typeof window!=="undefined"&&window.speechSynthesis&&(window.speechSynthesis.speaking||window.speechSynthesis.pending)));}catch (_) { void _; }
        if(key && prevAt>0 && (nowW-prevAt)<8000 && (stillBusy || key===lastPromptKey)){
          return false;
        }
      }else{
        replayRequested=false;
      }
      var res=origSpeak.apply(this,arguments);
      if(res && key){
        lastPromptKey=key;
        spokenPromptKeys[key]=nowW;
        var keys=Object.keys(spokenPromptKeys);
        if(keys.length>60)delete spokenPromptKeys[keys[0]];
      }
      return res;
    };
    if(typeof api.speakQuiz==="function")api.speakQuiz=wrapped;
    if(typeof api.speak==="function")api.speak=wrapped;
  }
})();

/* === V15_FIRST_TTS_SPEED_SELF_DETERMINATION === */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  var Q = SL.V14QuizTTS;
  if (!Q || SL._v15FirstSpeedPromptInstalled) return;
  SL._v15FirstSpeedPromptInstalled = true;
  var MODAL_ID = "v15-first-speed-modal";
  var pendingCallback = null;
  function getGradeLabel() {
    try {
      var st = SL.State && typeof SL.State.get === "function" ? SL.State.get() : null;
      return (st && st.playerGrade) || (st && Array.isArray(st.quizGrades) && st.quizGrades[0]) || "";
    } catch (_) { return ""; }
  }
  function saveRate(rate, decided) {
    if (!Q || !Q.cfg) return;
    Q.cfg.rate = rate;
    if (decided) { Q.cfg.userDecided = true; Q.cfg.speedPromptV = 2; }
    try { localStorage.setItem("sl_v14_tts_cfg_v4", JSON.stringify(Q.cfg)); } catch (_) { void _; }
    try { if (typeof Q._syncPill === "function") Q._syncPill(); } catch (_) { void _; }
  }
  var previewTimer = 0;
  function speakPreview(rate) {
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") return;
      if (previewTimer) { clearTimeout(previewTimer); previewTimer = 0; }
      var r = (typeof rate === "number" && isFinite(rate)) ? rate : 1.15;
      if (typeof Q.allowManualRead === "function") Q.allowManualRead(4000);
      if (typeof Q.stopAll === "function") Q.stopAll(0);
      try { window.speechSynthesis.cancel(); } catch (_) { void _; }
      previewTimer = setTimeout(function () {
        previewTimer = 0;
        try {
          if (typeof Q.allowManualRead === "function") Q.allowManualRead(5000);
          if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(true, 0.04);
          var u = new SpeechSynthesisUtterance("こんにちは。この速さで読み上げます。聞きやすいですか？");
          u.lang = "ja-JP";
          u.rate = r;
          u.volume = 1.0;
          u._v14Meta = { isSample: true, isManual: true, baseRate: r };
          u.onend = function () { if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(false); };
          u.onerror = function () { if (typeof Q._setTtsBgmDuck === "function") Q._setTtsBgmDuck(false); };
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
          window.speechSynthesis.speak(u);
        } catch (_) { void _; }
      }, 65);
    } catch (_) { void _; }
  }
  function closePrompt() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function showFirstSpeedPrompt(onDecided, forceOpen) {
    if (typeof onDecided === "function") pendingCallback = onDecided;
    if (typeof document === "undefined" || !document.body) return false;
    if (!Q || !Q.cfg) return false;
    if (!forceOpen && Q.cfg.userDecided && (Q.cfg.speedPromptV || 0) >= 2) {
      var cbNow = pendingCallback; pendingCallback = null;
      if (typeof cbNow === "function") cbNow();
      return false;
    }
    if (document.getElementById(MODAL_ID)) return true;
    var curRate = Q.cfg.rate || 1.15;
    var gLbl = getGradeLabel();
    var presets = Array.isArray(Q.PRESETS) ? Q.PRESETS : [
      { rate: 0.85, short: "0.85x", label: "ゆっくり" },
      { rate: 1.00, short: "1.0x", label: "ふつう" },
      { rate: 1.15, short: "1.15x", label: "標準" },
      { rate: 1.30, short: "1.3x", label: "やや速" },
      { rate: 1.50, short: "1.5x", label: "速め" },
      { rate: 1.70, short: "1.7x", label: "超速" },
      { rate: 2.00, short: "2.0x", label: "2倍速" }
    ];
    var ov = document.createElement("div");
    ov.id = MODAL_ID;
    ov.style.cssText = "position:fixed;inset:0;z-index:2147483300;background:rgba(2,6,23,0.78);display:flex;align-items:center;justify-content:center;padding:14px;";
    var _card = document.createElement("div");
    _card.style.cssText = "width:min(460px,95vw);background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #38bdf8;border-radius:16px;padding:16px;color:#f8fafc;box-shadow:0 16px 40px rgba(0,0,0,0.65);";
    var _hd = document.createElement("div"); _hd.style.cssText = "font-size:16px;font-weight:900;color:#fef08a;margin-bottom:6px;";
    _hd.textContent = "🔊 読み上げスピードを決めよう！"; _card.appendChild(_hd);
    var _desc = document.createElement("div"); _desc.style.cssText = "font-size:13px;line-height:1.6;color:#e2e8f0;margin-bottom:10px;";
    _desc.appendChild(document.createTextNode("問題文を読み上げる前に、聞きやすい速さを決めよう！")); _desc.appendChild(document.createElement("br"));
    if (gLbl) { _desc.appendChild(document.createTextNode("【" + gLbl + "】に合わせたおすすめ速度（" + curRate + "x）を選んでいます。")); _desc.appendChild(document.createElement("br")); }
    _desc.appendChild(document.createTextNode("速度ボタンを押すと試し聞きできるよ。")); _desc.appendChild(document.createElement("br"));
    var _note = document.createElement("span"); _note.style.cssText = "font-size:11.5px;color:#94a3b8;";
    _note.textContent = "※決定後はすべてこの速さになり、あとから画面上のボタンでも変更できます。";
    _desc.appendChild(_note); _card.appendChild(_desc);
    var _ch = document.createElement("div"); _ch.id = "v15-spd-choices"; _ch.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px;";
    presets.forEach(function (p) {
      var active = Math.abs(p.rate - curRate) < 0.03;
      var bt = document.createElement("button"); bt.type = "button"; bt.setAttribute("data-v15-spd", String(p.rate));
      bt.style.cssText = "padding:7px 10px;border-radius:9px;border:2px solid " + (active ? "#facc15" : "#475569") + ";background:" + (active ? "#0369a1" : "#1e293b") + ";color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;";
      bt.textContent = p.short + "（" + p.label + "）"; _ch.appendChild(bt);
    });
    _card.appendChild(_ch);
    var _acts = document.createElement("div"); _acts.style.cssText = "display:flex;gap:8px;justify-content:center;flex-wrap:wrap;";
    var _bTest = document.createElement("button"); _bTest.type = "button"; _bTest.id = "v15-spd-test";
    _bTest.style.cssText = "padding:8px 14px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#bae6fd;font-size:13px;font-weight:700;cursor:pointer;";
    _bTest.textContent = "🔊 今の速さを試し聞き";
    var _bOk = document.createElement("button"); _bOk.type = "button"; _bOk.id = "v15-spd-ok";
    _bOk.style.cssText = "padding:9px 18px;border-radius:10px;border:2px solid #4ade80;background:#15803d;color:#fff;font-size:14px;font-weight:800;cursor:pointer;";
    _bOk.textContent = "✅ この速さ（" + curRate + "x）に決定！";
    _acts.appendChild(_bTest); _acts.appendChild(_bOk); _card.appendChild(_acts); ov.appendChild(_card);
    document.body.appendChild(ov);
    var selectedRate = curRate;
    var okBtn = ov.querySelector("#v15-spd-ok");
    var testBtn = ov.querySelector("#v15-spd-test");
    var spdBtns = ov.querySelectorAll("[data-v15-spd]");
    if (testBtn) testBtn.addEventListener("click", function () { speakPreview(selectedRate); });
    spdBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var r = parseFloat(b.getAttribute("data-v15-spd"));
        if (!isFinite(r)) return;
        selectedRate = r;
        saveRate(r, false);
        spdBtns.forEach(function (x) {
          var xr = parseFloat(x.getAttribute("data-v15-spd"));
          var on = Math.abs(xr - r) < 0.03;
          x.style.borderColor = on ? "#facc15" : "#475569";
          x.style.background = on ? "#0369a1" : "#1e293b";
        });
        if (okBtn) okBtn.textContent = "✅ この速さ（" + r + "x）に決定！";
        speakPreview(r);
      });
    });
    if (okBtn) okBtn.addEventListener("click", function () {
      if (previewTimer) { clearTimeout(previewTimer); previewTimer = 0; }
      saveRate(selectedRate, true);
      closePrompt();
      try { if (typeof Q.stopForSceneChange === "function") Q.stopForSceneChange("speed_decided"); else if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (_) { void _; }
      var cb = pendingCallback;
      pendingCallback = null;
      if (typeof cb === "function") {
        setTimeout(function () { try { cb(); } catch (_) { void _; } }, 120);
      }
    });
    return true;
  }
  SL._v15PromptFirstSpeed = showFirstSpeedPrompt;
  SL._v15OpenSpeedSettings = function () { return showFirstSpeedPrompt(null, true); };
  if (Q) {
    Q.openSpeedSettings = SL._v15OpenSpeedSettings;
    Q.resetSpeedPrompt = function () {
      if (!Q.cfg) return;
      Q.cfg.userDecided = false;
      Q.cfg.speedPromptV = 0;
      try { localStorage.setItem("sl_v14_tts_cfg_v4", JSON.stringify(Q.cfg)); } catch (_) { void _; }
    };
  }
  if (typeof document !== "undefined" && document.addEventListener && !document._v16NewGameTtsHook) {
    document._v16NewGameTtsHook = true;
    document.addEventListener("click", function (ev) {
      var t = ev && ev.target;
      var nb = t && t.closest ? t.closest("#btn-new-game") : null;
      if (nb && Q && typeof Q.resetSpeedPrompt === "function") Q.resetSpeedPrompt();
    }, true);
  }
})();
