/* v14_choice_pos_fix.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14ChoicePos&&SL.V14ChoicePos._ready)return;
  var C_IDS=["choice-box", "choices-box", "choice-panel", "choice-popup", "choice-overlay", "choices"],D_IDS=["dialogue-box", "dialog-box", "dlg-box", "dialog-panel", "dialog-window", "dialog", "message-box", "msg-box"],GAP=12,raf=0,busy=false,curC=null,curD=null,obC=null,obD=null,ro=null;
  var EXCL="#battle-overlay,#menu-overlay,#sl-wagon-modal,#v13-pswap-modal,#v14-rel-ov";
  function setImp(e,p,v){
    if(e.style.getPropertyValue(p)!==v||e.style.getPropertyPriority(p)!=="important"){
      e.style.setProperty(p,v,"important");
    }
  }
  function vis(e){
    if(!e||!e.getBoundingClientRect||(e.closest&&e.closest(EXCL)))return false;
    var cs=getComputedStyle(e);
    if(!cs||cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)===0)return false;
    var r=e.getBoundingClientRect();return r.width>120&&r.height>20;
  }
  function unwrap(e){
    var vh=innerHeight||600;
    if(e.getBoundingClientRect().height>=vh*0.85&&e.children&&e.children.length===1){
      var ch=e.firstElementChild;
      if(ch&&vis(ch)&&ch.getBoundingClientRect().height<vh*0.85)return ch;
    }
    return e;
  }
  function byIds(list,btns){
    for(var i=0;i<list.length;i++){
      var e=document.getElementById(list[i]);if(!vis(e))continue;
      var c=unwrap(e);
      if(btns&&!c.querySelector("button,[role=button],.choice-btn,.choice-item"))continue;
      return c;
    }
    return null;
  }
  function fbChoice(){
    var ns=document.querySelectorAll('[id*="choice"],[class*="choice"]'),b=null,bw=0,vh=innerHeight||600;
    for(var i=0;i<ns.length;i++){
      var e=ns[i];if(!vis(e)||e.tagName==="BUTTON")continue;
      var p=getComputedStyle(e).position;if(p!=="fixed"&&p!=="absolute")continue;
      if(e.querySelectorAll("button,[role=button]").length<2)continue;
      var r=e.getBoundingClientRect();if(r.height<vh*0.85&&r.width>bw){bw=r.width;b=e;}
    }
    return b;
  }
  function fbDialog(cEl){
    var ns=document.querySelectorAll('[id*="dialog"],[id*="dlg"],[class*="dialog-box"],[class*="dlg-box"]');
    var b=null,bb=0,vh=innerHeight||600;
    for(var i=0;i<ns.length;i++){
      var e=ns[i];if(!vis(e)||e===cEl||(cEl&&cEl.contains(e)))continue;
      var p=getComputedStyle(e).position;if(p!=="fixed"&&p!=="absolute")continue;
      var r=e.getBoundingClientRect();
      if(r.width>=200&&r.height>=36&&r.height<vh*0.85&&r.bottom>bb){bb=r.bottom;b=e;}
    }
    return b;
  }
  function dlgTop(d,c){
    var top=d.getBoundingClientRect().top,ks=d.children||[];
    for(var i=0;i<ks.length;i++){
      var k=ks[i];if(!k||k===c||(c&&(c.contains(k)||k.contains(c))))continue;
      var cs=getComputedStyle(k);if(!cs||cs.display==="none"||cs.visibility==="hidden")continue;
      var kr=k.getBoundingClientRect();
      if(kr.width>10&&kr.height>6&&kr.top<top&&kr.top>top-64)top=kr.top;
    }
    var sp=document.getElementById("dialog-speaker")||document.getElementById("dialog-name");
    if(sp&&vis(sp)&&sp!==c){
      var sr=sp.getBoundingClientRect();
      if(sr.top<top&&sr.top>top-64&&sr.bottom>=top-12)top=sr.top;
    }
    return top;
  }
  function clr(e,k,ps){
    if(!e||!e.dataset||!e.dataset[k])return;
    delete e.dataset[k];for(var i=0;i<ps.length;i++)e.style.removeProperty(ps[i]);
  }
  function watch(c,d){
    if(typeof MutationObserver==="function"){
      if(c&&c!==curC){
        if(obC)obC.disconnect();curC=c;
        obC=new MutationObserver(function(){if(!busy)sched();});
        obC.observe(c,{attributes:true,attributeFilter:["class","style","hidden"],childList:true});
      }
      if(d&&d!==curD){
        if(obD)obD.disconnect();curD=d;
        obD=new MutationObserver(function(){if(!busy)sched();});
        obD.observe(d,{attributes:true,attributeFilter:["class","style","hidden"],
          childList:true,subtree:true,characterData:true});
      }
    }
    if(typeof ResizeObserver==="function"){
      if(!ro)ro=new ResizeObserver(function(){if(!busy)sched();});
      try{if(d)ro.observe(d);if(c)ro.observe(c);}catch (_) { void _; }
    }
  }
  function adjustNow(){
    if(busy||typeof document==="undefined")return;
    busy=true;
    try{
      var c=byIds(C_IDS,true)||fbChoice();
      if(!c){clr(curC,"v14Cpos",["top","bottom","max-height","overflow-y"]);clr(curD,"v14Dcap",["max-height","overflow-y"]);return;}
      var d=byIds(D_IDS,false)||fbDialog(c);watch(c,d);
      if(!d||d===c||c.contains(d)){clr(c,"v14Cpos",["top","bottom","max-height","overflow-y"]);return;}
      var cs=getComputedStyle(c);if(cs.position!=="fixed"&&cs.position!=="absolute")return;
      var vh=innerHeight||600,dt=dlgTop(d,c);
      if(dt-GAP-8<130&&d.getBoundingClientRect().height>vh*0.42){
        d.dataset.v14Dcap="1";
        setImp(d,"max-height",Math.floor(vh*0.42)+"px");
        setImp(d,"overflow-y","auto");
        dt=dlgTop(d,c);
      }
      var tgt=dt-GAP,ref=vh;
      if(cs.position==="absolute"){
        var op=c.offsetParent||document.documentElement,or=op.getBoundingClientRect();
        ref=or.top+(op.clientTop||0)+(op.clientHeight||or.height);
      }
      var bp=Math.max(8,Math.ceil(ref-tgt)),ah=Math.max(96,Math.floor(tgt-8));
      c.dataset.v14Cpos="1";
      setImp(c,"top","auto");
      setImp(c,"bottom",bp+"px");
      setImp(c,"max-height",ah+"px");
      setImp(c,"overflow-y","auto");
      var cr=c.getBoundingClientRect(),df=cr.bottom-tgt;
      if(Math.abs(df)>=1){setImp(c,"bottom",Math.max(8,Math.round(bp+df))+"px");}
    }finally{
      if(obC)obC.takeRecords();
      if(obD)obD.takeRecords();
      busy=false;
    }
  }
  function sched(){
    if(raf)return;
    var r=window.requestAnimationFrame||function(f){return setTimeout(f,16);};
    raf=r(function(){raf=0;adjustNow();});
  }
  function burst(){sched();setTimeout(adjustNow,40);setTimeout(adjustNow,140);setTimeout(adjustNow,320);}
  function init(){
    if(SL.UI&&!SL.UI._v14CpHook){
      SL.UI._v14CpHook=true;
      ["showChoices","showDialog","say","openDialog","closeDialog","hideChoices"].forEach(function(fn){
        if(typeof SL.UI[fn]==="function"){
          var o=SL.UI[fn];SL.UI[fn]=function(){var r=o.apply(this,arguments);burst();return r;};
        }
      });
    }
    for(var i=0;i<C_IDS.length;i++){var ce=document.getElementById(C_IDS[i]);if(ce){watch(ce,curD);break;}}
    for(var j=0;j<D_IDS.length;j++){var de=document.getElementById(D_IDS[j]);if(de){watch(curC,de);break;}}
    burst();
  }
  if(typeof window!=="undefined"&&window.addEventListener){
    addEventListener("resize",sched);addEventListener("orientationchange",burst);
    addEventListener("click",sched,true);addEventListener("keyup",sched,true);
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
    setTimeout(init,200);
  }
  SL.V14ChoicePos={_ready:true,adjustNow:adjustNow,schedule:sched};
})();
