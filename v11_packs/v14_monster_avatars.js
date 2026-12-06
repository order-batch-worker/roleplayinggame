/* v14_monster_avatars.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Avatar&&SL.V14Avatar._ready)return;
  var KNOWN={bat:1,bird:1,boss:1,demon_lord:1,dragon:1,flask:1,golem:1,knight:1,
    mage:1,omega_boss:1,orb:1,palette:1,phoenix:1,sprout:1,starblob:1,
    super_akashic:1,super_arcadia:1,super_eureka:1,wolf:1};
  function hexRgb(h){
    var m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(h||""));
    return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:[250,204,21];
  }
  function rgba(h,a){var c=hexRgb(h);return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")";}
  function px(g,x,y,w,h,c){
    g.fillStyle=c;
    g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function calcTier(sp){
    if(!sp)return {tier:1,kind:"mob",sz:34,cls:"v14-av-t1"};
    var id=String(sp.id||""),hp=Number(sp.hp||20),st=Number(sp.stageNo||0);
    if(id==="boss_st20")return {tier:7,kind:"omega",sz:52,cls:"v14-av-omega"};
    if(sp.isSuperBoss||sp.isLastBoss||id.indexOf("sboss_")===0||id.indexOf("xeno")!==-1){
      return {tier:6,kind:"super",sz:50,cls:"v14-av-super"};
    }
    if(sp.isBoss||id.indexOf("boss_")===0||id.indexOf("seal_")!==-1){
      return {tier:5,kind:"boss",sz:48,cls:"v14-av-boss"};
    }
    if(st>=17||hp>=900)return {tier:5,kind:"mob",sz:46,cls:"v14-av-t5"};
    if(st>=12||hp>=240)return {tier:4,kind:"mob",sz:43,cls:"v14-av-t4"};
    if(st>=7||hp>=95)return {tier:3,kind:"mob",sz:40,cls:"v14-av-t3"};
    if(st>=3||hp>=45)return {tier:2,kind:"mob",sz:37,cls:"v14-av-t2"};
    return {tier:1,kind:"mob",sz:34,cls:"v14-av-t1"};
  }
  function injectCss(){
    if(typeof document==="undefined"||document.getElementById("v14-av-css"))return;
    var s=document.createElement("style");s.id="v14-av-css";
    s.textContent=[
      "#enemy-canvas{image-rendering:pixelated;transform-origin:center bottom;transition:filter .25s}",
      "#enemy-canvas.v14-av-t1{scale:1;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55))}",
      "#enemy-canvas.v14-av-t2{scale:1.03;filter:drop-shadow(0 3px 5px rgba(0,0,0,.65))",
      " drop-shadow(0 0 4px var(--v14-ac,#38bdf8))}",
      "#enemy-canvas.v14-av-t3{scale:1.07;filter:drop-shadow(0 4px 6px rgba(0,0,0,.75))",
      " drop-shadow(0 0 7px var(--v14-ac,#a855f7))}",
      "#enemy-canvas.v14-av-t4{scale:1.11;filter:drop-shadow(0 4px 8px rgba(0,0,0,.85))",
      " drop-shadow(0 0 10px var(--v14-ac,#f59e0b))}",
      "#enemy-canvas.v14-av-t5{scale:1.15;filter:drop-shadow(0 5px 10px rgba(0,0,0,.9))",
      " drop-shadow(0 0 13px var(--v14-ac,#f43f5e))}",
      "#enemy-canvas.v14-av-boss{scale:1.18;filter:drop-shadow(0 6px 10px rgba(0,0,0,.92))",
      " drop-shadow(0 0 12px var(--v14-ac,#f59e0b)) drop-shadow(0 0 22px var(--v14-ac2,#ef4444))}",
      "#enemy-canvas.v14-av-super{scale:1.23;filter:drop-shadow(0 7px 12px rgba(0,0,0,.95))",
      " drop-shadow(0 0 15px var(--v14-ac,#facc15)) drop-shadow(0 0 28px var(--v14-ac2,#a855f7))}",
      "#enemy-canvas.v14-av-omega{scale:1.28;filter:drop-shadow(0 8px 14px rgba(0,0,0,.98))",
      " drop-shadow(0 0 16px #fef08a) drop-shadow(0 0 32px #f59e0b) drop-shadow(0 0 44px #38bdf8)}"
    ].join("");
    document.head.appendChild(s);
  }
  function drawCustom32(g,sp){
    var c1=sp.c1||"#38bdf8",c2=sp.c2||"#e0f2fe",c3=sp.c3||"#facc15",sh=sp.shape;
    if(sh==="slime"){
      px(g,14,4,4,4,c2);px(g,15,2,2,3,"#ffffff");
      px(g,10,8,12,4,c1);px(g,7,12,18,6,c1);px(g,5,17,22,8,c1);px(g,7,24,18,3,c1);
      px(g,9,10,6,3,c2);px(g,7,14,4,5,c2);px(g,10,12,2,2,"#ffffff");
      px(g,10,16,3,3,"#0f172a");px(g,19,16,3,3,"#0f172a");
      px(g,10,16,2,1,c3);px(g,19,16,2,1,c3);
      px(g,13,21,6,2,c3);px(g,6,22,20,2,rgba(c3,0.45));
      px(g,4,15,2,4,c2);px(g,26,15,2,4,c2);
      return;
    }
    if(sh==="spirit"){
      px(g,11,5,10,5,c1);px(g,8,9,16,9,c1);px(g,9,18,14,5,c1);
      px(g,8,23,3,4,c2);px(g,13,23,2,5,c2);px(g,17,23,2,5,c2);px(g,21,23,3,4,c2);
      px(g,10,7,12,3,c2);px(g,10,12,12,5,"#0f172a");
      px(g,12,13,3,3,c3);px(g,17,13,3,3,c3);
      px(g,13,13,1,1,"#ffffff");px(g,18,13,1,1,"#ffffff");
      px(g,3,11,3,3,c3);px(g,4,9,1,2,"#ffffff");
      px(g,26,11,3,3,c3);px(g,27,9,1,2,"#ffffff");
      px(g,13,2,6,2,c3);
      return;
    }
    px(g,9,6,14,18,c1);px(g,11,4,10,4,c2);px(g,6,11,3,10,c2);px(g,23,11,3,10,c2);
    px(g,11,11,4,3,c3);px(g,17,11,4,3,c3);px(g,13,17,6,4,c3);
  }
  function drawRing(g,cx,cy,rx,ry,col,lw){
    g.save();g.strokeStyle=col;g.lineWidth=lw||1.5;
    g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);g.stroke();g.restore();
  }
  function drawWings(g,c1,c2,c3,span,layers,yTop){
    for(var l=0;l<layers;l++){
      var dy=l*7,sp=span-l*3,col=l===0?c2:(l===1?c1:c3);
      for(var i=0;i<5;i++){
        var xL=Math.max(1,28-sp+i*3),xR=Math.min(63,36+sp-i*3);
        var w=Math.max(3,sp-i*3),yy=yTop+dy+i*4;
        px(g,xL,yy,w,3,col);px(g,xL+1,yy,Math.max(1,w-2),1,c3);
        px(g,xR-w,yy,w,3,col);px(g,xR-w+1,yy,Math.max(1,w-2),1,c3);
      }
      px(g,Math.max(0,26-sp),yTop+dy-2,3,5,c3);
      px(g,Math.min(61,35+sp),yTop+dy-2,3,5,c3);
    }
  }
  function drawBackFx(g,sp,info){
    var t=info.tier,k=info.kind,id=String(sp.id||"");
    var c1=sp.c1||"#6366f1",c2=sp.c2||"#38bdf8",c3=sp.c3||"#facc15";
    var isB=(k==="boss"||k==="super"||k==="omega");
    if(t>=3||isB){
      var rad=isB?(k==="omega"?31:28):(18+t*2);
      var gr=g.createRadialGradient(32,33,4,32,33,rad);
      gr.addColorStop(0,rgba(c3,isB?0.42:0.24));
      gr.addColorStop(0.55,rgba(c2,isB?0.26:0.12));
      gr.addColorStop(1,"rgba(0,0,0,0)");
      g.fillStyle=gr;g.fillRect(0,0,64,64);
    }
    g.fillStyle="rgba(0,0,0,0.48)";
    g.beginPath();g.ellipse(32,57,isB?23:(12+t*2),isB?5:3.5,0,0,Math.PI*2);g.fill();
    if(t>=2||isB){
      drawRing(g,32,56,isB?24:(13+t*2),isB?5.5:3.5,rgba(c3,isB?0.85:0.45),isB?1.6:1);
    }
    if(isB){
      drawRing(g,32,56,17,3.5,rgba(c2,0.75),1);
      for(var m=0;m<8;m++){
        var a=m*Math.PI/4;
        px(g,32+Math.cos(a)*21-1,56+Math.sin(a)*4.5-1,2,2,"#fef08a");
      }
    }
    if(t>=5||k==="super"||k==="omega"){
      var hr=k==="omega"?25:(k==="super"?22:18);
      drawRing(g,32,29,hr,hr,rgba(c3,k==="omega"?0.92:0.65),k==="omega"?2:1.2);
      if(k==="super"||k==="omega"){
        drawRing(g,32,29,hr-5,hr-5,rgba(c2,0.55),1);
        var pts=k==="omega"?12:8;
        for(var p=0;p<pts;p++){
          var ag=p*Math.PI*2/pts;
          px(g,32+Math.cos(ag)*hr-1,29+Math.sin(ag)*hr-1,2,2,p%2===0?"#ffffff":c3);
        }
      }
    }
    if(id==="boss_st12"){
      for(var ic=0;ic<5;ic++){
        px(g,8+ic*11,10+(ic%2)*5,4,18,"#bae6fd");
        px(g,9+ic*11,6+(ic%2)*5,2,6,"#ffffff");
      }
    }else if(id==="boss_st13"){
      for(var lv=0;lv<4;lv++){
        px(g,5+lv*16,22,5,32,"rgba(249,115,22,0.5)");
        px(g,6+lv*16,16,3,38,"rgba(253,224,71,0.55)");
      }
    }else if(id==="boss_st15"){
      drawRing(g,32,29,26,26,"#fbbf24",2);
      for(var cg=0;cg<12;cg++){
        var ca=cg*Math.PI/6;
        px(g,32+Math.cos(ca)*27-1,29+Math.sin(ca)*27-1,3,3,"#fde047");
      }
    }else if(id==="boss_st16"){
      drawRing(g,32,30,28,11,"rgba(244,114,182,0.65)",1.4);
      drawRing(g,32,30,11,28,"rgba(254,240,138,0.55)",1.2);
    }else if(id==="boss_st17"){
      px(g,6,10,4,44,"rgba(74,222,128,0.45)");px(g,54,10,4,44,"rgba(74,222,128,0.45)");
      px(g,10,6,44,4,"rgba(74,222,128,0.45)");
    }else if(id==="boss_st18"){
      g.strokeStyle="rgba(34,211,238,0.65)";g.lineWidth=1;
      g.strokeRect(5,7,54,48);g.strokeRect(10,12,44,38);
    }else if(id==="boss_st19"){
      px(g,31,1,2,60,"rgba(250,204,21,0.55)");px(g,2,28,60,2,"rgba(250,204,21,0.55)");
    }
    if(k==="omega")drawWings(g,c1,c2,c3,30,3,8);
    else if(k==="super")drawWings(g,c1,c2,c3,28,2,10);
    else if(k==="boss")drawWings(g,c1,c2,c3,25,2,13);
    else if(t>=5)drawWings(g,c1,c2,c3,23,2,15);
    else if(t===4)drawWings(g,c1,c2,c3,19,1,19);
  }
  function drawFrontFx(g,sp,info,ox,oy,sz){
    var t=info.tier,k=info.kind,id=String(sp.id||"");
    var c2=sp.c2||"#38bdf8",c3=sp.c3||"#facc15";
    var isB=(k==="boss"||k==="super"||k==="omega");
    if(t>=3&&!isB){
      px(g,ox-2,oy+sz*0.42,4,3,c3);px(g,ox+sz-2,oy+sz*0.42,4,3,c3);
      if(t>=4){
        px(g,ox-4,oy+sz*0.36,3,3,"#ffffff");
        px(g,ox+sz+1,oy+sz*0.36,3,3,"#ffffff");
      }
    }
    if(isB){
      var cy=Math.max(1,oy-2);
      px(g,15,cy+6,4,5,c3);px(g,12,cy+3,4,4,c3);px(g,10,cy,3,4,"#ffffff");
      px(g,45,cy+6,4,5,c3);px(g,48,cy+3,4,4,c3);px(g,51,cy,3,4,"#ffffff");
      px(g,22,cy+5,20,3,c3);
      px(g,23,cy+2,3,4,c3);px(g,30,cy,4,6,"#fef08a");px(g,38,cy+2,3,4,c3);
      px(g,31,cy+2,2,2,k==="omega"?"#38bdf8":"#ef4444");
      var by=20;
      px(g,4,by,3,18,c2);px(g,5,by-4,1,5,"#ffffff");px(g,2,by+12,7,2,c3);
      px(g,57,by,3,18,c2);px(g,58,by-4,1,5,"#ffffff");px(g,55,by+12,7,2,c3);
    }else if(t>=3){
      px(g,23,Math.max(1,oy),2,4,c3);px(g,39,Math.max(1,oy),2,4,c3);
      if(t>=5){
        px(g,29,Math.max(0,oy-2),6,2,"#fef08a");
        px(g,31,Math.max(0,oy-4),2,3,"#ffffff");
      }
    }
    if(t>=5||k==="super"||k==="omega"){
      var orbs=k==="omega"?[[7,12],[55,12],[7,45],[55,45]]:[[9,14],[53,14]];
      for(var i=0;i<orbs.length;i++){
        px(g,orbs[i][0]-1,orbs[i][1]-1,4,4,c2);
        px(g,orbs[i][0],orbs[i][1],2,2,"#ffffff");
      }
    }
    if(id==="boss_st14"||k==="super"||k==="omega"){
      g.strokeStyle=id==="boss_st14"?"#fef08a":rgba(c3,0.8);
      g.lineWidth=1.2;
      g.beginPath();g.moveTo(8,8);g.lineTo(14,19);g.lineTo(10,28);g.lineTo(16,40);g.stroke();
      g.beginPath();g.moveTo(56,8);g.lineTo(50,19);g.lineTo(54,28);g.lineTo(48,40);g.stroke();
    }
    if(k==="omega"){
      px(g,28,53,8,2,"#fef08a");px(g,26,55,3,2,"#ffffff");px(g,35,55,3,2,"#ffffff");
    }
    var pts=[[12,48],[50,46],[16,18],[47,20],[22,52],[42,50]];
    for(var s=0;s<Math.min(pts.length,t-1);s++){
      px(g,pts[s][0],pts[s][1],2,2,s%2===0?"#ffffff":c3);
    }
  }
  function makeOutlined32(src,outCol){
    if(typeof document==="undefined")return src;
    var w=32,h=32,sc=src.getContext&&src.getContext("2d");
    if(!sc||!sc.getImageData)return src;
    var img;
    try{img=sc.getImageData(0,0,w,h);}catch(_){return src;}
    var d=img.data,out=document.createElement("canvas");
    out.width=w;out.height=h;
    var og=out.getContext("2d"),oi=og.createImageData(w,h),od=oi.data,oc=hexRgb(outCol);
    function isB(x,y){
      if(x<0||x>=w||y<0||y>=h)return false;
      var i=(y*w+x)*4,a=d[i+3];
      if(a<180)return false;
      if(y>=27&&d[i]<20&&d[i+1]<20&&d[i+2]<20&&a<200)return false;
      return true;
    }
    for(var y=0;y<h;y++){
      for(var x=0;x<w;x++){
        var i=(y*w+x)*4;
        if(isB(x,y)){
          od[i]=d[i];od[i+1]=d[i+1];od[i+2]=d[i+2];od[i+3]=d[i+3];
        }else if(isB(x-1,y)||isB(x+1,y)||isB(x,y-1)||isB(x,y+1)){
          od[i]=oc[0];od[i+1]=oc[1];od[i+2]=oc[2];od[i+3]=235;
        }
      }
    }
    og.putImageData(oi,0,0);
    return out;
  }
  function applyStyle(cv,sp,info){
    if(!cv||!cv.classList||cv.id!=="enemy-canvas")return;
    injectCss();
    var all=["v14-av-t1","v14-av-t2","v14-av-t3","v14-av-t4",
      "v14-av-t5","v14-av-boss","v14-av-super","v14-av-omega"];
    for(var i=0;i<all.length;i++)cv.classList.remove(all[i]);
    cv.classList.add(info.cls);
    if(cv.style&&cv.style.setProperty){
      cv.style.setProperty("--v14-ac",sp.c3||sp.c2||"#facc15");
      cv.style.setProperty("--v14-ac2",sp.c2||sp.c1||"#ef4444");
    }
  }
  function wrapDraw(){
    if(!SL.Monsters||!SL.Monsters.drawMonster||SL.Monsters._v14AvWrap)return;
    var orig=SL.Monsters.drawMonster;
    SL.Monsters._v14AvWrap=true;
    SL.Monsters.drawMonster=function(cv,sp){
      if(!cv||!sp)return orig.apply(this,arguments);
      var info=calcTier(sp),ok=!!KNOWN[sp.shape];
      if(cv.id!=="enemy-canvas"||typeof document==="undefined"){
        if(ok){orig(cv,sp);}
        else{
          cv.width=32;cv.height=32;
          var cg=cv.getContext("2d");
          cg.clearRect(0,0,32,32);cg.imageSmoothingEnabled=false;
          px(cg,7,27,18,3,"rgba(0,0,0,0.45)");
          drawCustom32(cg,sp);
        }
        var sg=cv.getContext&&cv.getContext("2d");
        if(sg&&(info.kind==="boss"||info.kind==="super"||info.kind==="omega")){
          px(sg,11,0,10,2,sp.c3||"#facc15");px(sg,15,0,2,1,"#ffffff");
        }
        return;
      }
      var tmp=document.createElement("canvas");tmp.width=32;tmp.height=32;
      if(ok){orig(tmp,sp);}
      else{
        var tg=tmp.getContext("2d");tg.imageSmoothingEnabled=false;
        drawCustom32(tg,sp);
      }
      var oc=info.kind==="omega"?"#fef08a":(info.kind==="super"?"#1e1b4b":"#020617");
      var spr=info.tier>=2?makeOutlined32(tmp,oc):tmp;
      cv.width=64;cv.height=64;
      var g=cv.getContext("2d");
      g.clearRect(0,0,64,64);g.imageSmoothingEnabled=false;
      drawBackFx(g,sp,info);
      var sz=info.sz,ox=Math.round((64-sz)/2),oy=Math.round(58-sz);
      g.drawImage(spr,0,0,32,32,ox,oy,sz,sz);
      drawFrontFx(g,sp,info,ox,oy,sz);
      applyStyle(cv,sp,info);
    };
  }
  wrapDraw();
  SL.V14Avatar={_ready:true,calcTier:calcTier,drawCustom32:drawCustom32,wrapDraw:wrapDraw};
})();
