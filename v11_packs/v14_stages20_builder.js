/* v14_stages20_builder.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Stages&&SL.V14Stages._built)return;
  var cMon={},byMap={},byNo={},R=Math.round,P=Math.pow;
  var MS=["せんこう","でんりゅう","わりあい斬り","アルゴリズム斬り","星雷の極み"];
  var BS=["星渡りの極光","アストラルノヴァ","星雷の極み","統合の光"];
  function rep(c,n){var s="";while(n-->0)s+=c;return s;}
  function mkGrid(w,f,nx){
    var m=w+rep(f,6)+"C"+rep(f,6)+w;
    return [rep(w,7)+(nx?"J":w)+rep(w,7),m,w+f+w+rep(f,3)+"CCC"+rep(f,3)+w+f+w,
      w+rep(f,5)+"CCC"+rep(f,5)+w,w+rep(f,2)+"1"+rep(f,3)+"C"+rep(f,3)+"2"+rep(f,2)+w,
      m,w+f+rep(w,2)+rep(f,3)+"C"+rep(f,3)+rep(w,2)+f+w,m,
      w+rep(f,2)+"3"+rep(f,3)+"3"+rep(f,3)+"1"+rep(f,2)+w,m,
      w+f+w+rep(f,4)+"C"+rep(f,4)+w+f+w,m,w+rep(f,6)+"J"+rep(f,6)+w,rep(w,15)];
  }
  function hLv(){
    var s=SL.State&&SL.State.get?SL.State.get():null;
    return(s&&s.party&&s.party[0])?Number(s.party[0].lv||1):1;
  }
  function goStage(id,tx,ty,dir){
    var m=byMap[id];
    var go=function(){SL.Audio&&SL.Audio.playSE("zoom");SL.Engine&&SL.Engine.warpTo(id,tx,ty,dir||"up");};
    if(m&&hLv()<m.reqLv&&SL.UI&&SL.UI.showChoices){
      var msg="S"+m.no+" "+m.name+"（推奨Lv."+m.reqLv+" / 現在Lv."+hLv()+"）\nレベル不足のため敵にすぐ倒されます。進みますか？";
      SL.UI.showChoices("危険なステージ",msg,
        [{label:"⚠ 危険を承知で進む",yes:true},{label:"もどる",yes:false}],
        function(p){if(p&&p.yes)go();});
    }else go();
  }
  function openStarShop(no){
    if(SL.UI&&SL.UI.openShopPanel&&SL.DQCatalog){
      SL.UI.openShopPanel("S"+no+" 星域の行商人（全装備・道具・秘宝）", SL.DQCatalog.SHOP_ALL_CATALOG);
      return;
    }
    var st=SL.State.get(),defs=SL.State.ITEM_DEFS||{},ls=SL.V14_NEW_ITEMS||[],opts=[];
    for(var i=0;i<ls.length;i++){
      var n=ls[i][0],d=defs[n];
      if(d&&d.price>0)opts.push({label:n+" ("+d.price+"G)",n:n,p:d.price});
    }
    opts.push({label:"やめる",n:null});
    SL.UI.showChoices("星域ショップ（"+st.gold+"G）","S"+no+" 行商人：購入する品を選択",opts,function(p){
      if(!p||!p.n)return;
      if(st.gold<p.p){SL.UI.say("行商人",["お金が足りない（必要 "+p.p+"G）。"]);return;}
      st.gold-=p.p;SL.State.addItem(p.n,1);SL.State.markDirty();SL.UI.updateHUD();
      SL.Audio&&SL.Audio.playSE("correct");
      SL.UI.say("行商人",["『"+p.n+"』を買った！"]);
    });
  }
  function startStageBoss(no){
    var m=byNo[no];if(!m||!SL.Monsters||!SL.Battle)return;
    var sp=SL.Monsters.get(m.boss);if(!sp)return;
    var clr=SL.State.hasFlag("v14_stage_"+no+"_clear");
    var tx=clr?[m.bossName+"「再戦を望むか？」"]:
      ["【S"+no+" ボス】"+m.bossName+"（推奨Lv."+m.reqLv+(m.reqEq?"／必須装備:"+m.reqEq:"")+"）"];
    SL.UI.say(m.bossName,tx,function(){
      SL.UI.showChoices("S"+no+" ボス戦",m.bossName+" に挑む？",
        [{label:"⚔ 挑む！",yes:true},{label:"準備する",yes:false}],
        function(p){
          if(!p||!p.yes)return;
          if(SL.checkStudyBossGate && !SL.checkStudyBossGate(m.boss, m.bossName)) return;
          SL.Battle.start(sp,m.id,function(r){
            if(r!=="victory")return;
            var fst=!SL.State.hasFlag("v14_stage_"+no+"_clear");
            SL.State.setFlag("v14_stage_"+no+"_clear",true);
            var ms=["Stage "+no+"/20 ボス『"+m.bossName+"』を撃破した！"];
            if(fst&&m.reward){SL.State.addItem(m.reward,1);ms.push("報酬『"+m.reward+"』を入手！");}
            if(no===20){
              var st20=SL.State.get();
              st20.gameCleared=true;
              SL.State.setFlag("stage_20_true_clear",true);
              if(SL.State.recordClearDifficulty)SL.State.recordClearDifficulty();
              st20.chapter="★全20ステージ完全制覇：星渡りの真伝説";
              if(SL.Ach&&SL.Ach.checkAll)SL.Ach.checkAll();
              SL.State.healAll();
              ms.push("ついに全20ステージの頂点・真のラスボスを打ち倒した！！");
              ms.push("三代にわたる知恵の光が、星域とマナビアに永遠の平和をもたらした――！");
              SL.State.markDirty();SL.UI.updateHUD();
              SL.UI.say("★ 全20ステージ完全制覇！！",ms,function(){
                if(SL.Part3&&typeof SL.Part3.showEnding==="function")SL.Part3.showEnding();
              });
            }else{
              ms.push("ラスボス（Stage 20 創星の終極殿）まで残り "+(20-no)+" ステージ！ 北のポータルから Stage "+(no+1)+" へ進める！");
              SL.State.markDirty();SL.UI.updateHUD();SL.UI.say("Stage "+no+"/20 制覇！",ms);
            }
          });
        });
    });
  }
  function isStageCleared(st, s){
    if(!st||!s)return false;
    var fl=st.flags||{},ob=st.orbs||{},hc=st.hiddenClears||{};
    if(s.no===1)return !!(fl.shrine_clear||fl.shrine_boss_clear||(st.visitedZooms&&st.visitedZooms.indexOf("shrine_wisdom")>=0));
    if(s.no===2)return !!(fl.shrine_clear||fl.shrine_boss_clear);
    if(s.no===3)return !!(ob.parallel||ob.serial||ob.unique);
    if(s.no===4)return !!ob.parallel;
    if(s.no===5)return !!ob.serial;
    if(s.no===6)return !!ob.unique;
    if(s.no===7)return !!(fl.seal_parallel&&fl.seal_serial&&fl.seal_unique);
    if(s.no===8)return !!(fl.demon_throne_clear||st.gameCleared);
    if(s.no<=11)return !!hc["d"+(s.no-8)];
    return SL.State.hasFlag("v14_stage_"+s.no+"_clear");
  }
  function openGateMenu(showAll){
    var st=SL.State.get(),opts=[],minNo=showAll?1:9;
    for(var i=0;i<SL.V14_STAGE_LIST.length;i++){
      var s=SL.V14_STAGE_LIST[i];if(s.no<minNo)continue;
      var ok=isStageCleared(st,s);
      opts.push({label:(ok?"★":"・")+"Stage "+s.no+" "+s.name+" (推奨Lv."+s.reqLv+(s.reqEq?"/要:"+s.reqEq:"")+")",id:s.id});
    }
    if(!showAll)opts.push({label:"🗺 全20ステージ一覧（S1〜S20）を見る",all:true});
    opts.push({label:"やめる",id:null});
    SL.UI.showChoices(showAll?"全20ステージ転移（S1〜S20 ラスボスまで）":"星域の門（Stage 9〜20 ラスボスへの道）","Stage 20『創星の終極殿』の真ラスボスを目指して進もう！",opts,function(p){
      if(!p)return;
      if(p.all){openGateMenu(true);return;}
      if(p.id){
        var zp=SL.State&&SL.State.ZOOM_POINTS&&SL.State.ZOOM_POINTS[p.id];
        goStage(p.id,zp?zp.x:7,zp?zp.y:11,zp?zp.dir:"up");
      }
    });
  }
  function mkMob(id,nm,sb,pt,sh,c1,c2,c3,hp,mp,ak,df,ws,sp,ex,gd,rc,no,lv,tr,sk,zn){
    return {
      id:id,name:nm,nick:nm.slice(0,5),subject:sb,pattern:pt,shape:sh,
      c1:c1,c2:c2,c3:c3,hp:hp,mp:mp,atk:ak,def:df,wis:ws,spd:sp,
      exp:ex,gold:gd,recruitRate:rc,stageNo:no,reqLv:lv,tier:tr,skills:sk,zones:zn
    };
  }
  function linkP(mid,dest){
    var mp=SL.Maps.get(mid);
    if(!mp||!mp.grid||!mp.grid[0]||mp.grid[0].length<15)return;
    mp.grid[0]=mp.grid[0].slice(0,7)+"J"+mp.grid[0].slice(8);
    mp.triggers=mp.triggers||[];
    if(!mp.triggers.some(function(t){return t.x===7&&t.y===0;})){
      mp.triggers.push({x:7,y:0,onInspect:function(){goStage(dest,7,11,"up");}});
    }
  }
  function build(){
    if(!SL.V14_STAGE_LIST||!SL.V14_NEW_STAGES||!SL.State||!SL.Monsters||!SL.Maps)return;
    var defs=SL.State.ITEM_DEFS||{},its=SL.V14_NEW_ITEMS||[];
    var zPts=SL.State.ZOOM_POINTS||{},maps={};
    for(var i=0;i<its.length;i++){
      var t=its[i];if(defs[t[0]])continue;
      defs[t[0]]=t[1]==="elixir_all"
        ?{price:t[2],desc:t[6],usableField:true,usableBattle:true,type:"elixir_all",power:t[3]}
        :{price:t[2],desc:t[6],type:t[1],atk:t[3],def:t[4],wis:t[5]};
    }
    var og=SL.Monsters.get;
    SL.Monsters.get=function(id){return cMon[id]||og(id);};
    var monu=function(s){
      return function(c){SL.Events&&SL.Events.inspectSubjectMonument(s,c);};
    };
    var healFn=function(c){
      var r=SL.State.healAll()||{deadCount:0};SL.Audio&&SL.Audio.playSE("heal");
      SL.UI.updateHUD();
      var msg=["生きている仲間のHP・MPが全回復した！"];
      if(r.deadCount>0)msg.push("（※戦闘不能の仲間 "+r.deadCount+"人は泉では生き返りません。案内人の教会祈り・蘇生呪文・めぶきの葉を使ってください）");
      c.say("星域の泉",msg);
    };
    for(var r=0;r<SL.V14_NEW_STAGES.length;r++){
      var d=SL.V14_NEW_STAGES[r],no=d[0],id="stage_"+no,k=no-11,tr=3+Math.ceil(k/3);
      var pv=no===12?"hidden_dungeon_3":"stage_"+(no-1);
      var nx=no<20?"stage_"+(no+1):"";
      var m1=mkMob("st"+no+"_m1",d[18],d[6],d[8],d[19],d[13],d[14],d[15],
        R(280*P(1.24,k)),90+k*15,46+k*9,R(24+k*5.5),R(42+k*8.5),20+k*2,
        R(480*P(1.28,k)),260+k*140,0.16,no,d[2],tr,MS.slice(0,3),[id]);
      var m2=mkMob("st"+no+"_m2",d[20],d[7],d[8],d[21],d[14],d[13],d[15],
        R(310*P(1.24,k)),110+k*18,49+k*9,R(26+k*5.5),R(46+k*8.5),21+k*2,
        R(520*P(1.28,k)),300+k*150,0.14,no,d[2],tr,MS.slice(2,5),[id]);
      var bs=mkMob("boss_st"+no,d[11],d[6],d[8],d[12],d[13],d[14],d[15],
        R(1650*P(1.23,k)),400+k*60,68+k*11,38+k*7,R(64+k*10.5),R(28+k*2.5),
        R(3200*P(1.25,k)),2200+k*900,0,no,d[2],tr+1,BS.slice(),[]);
      bs.isBoss=true;bs.isSuperBoss=true;bs.isLastBoss=(no===20);
      bs.allSubjects=(no>=18);bs.reqEq=d[16];
      cMon[m1.id]=m1;cMon[m2.id]=m2;cMon[bs.id]=bs;
      SL.Monsters.SPECIES.push(m1,m2,bs);
      var mt={no:no,id:id,name:d[1],reqLv:d[2],boss:bs.id,
        bossName:d[11],reqEq:d[16],reward:d[17],prev:pv,next:nx};
      if(!SL.V14_STAGE_LIST.some(function(x){return x.id===id;})){
        SL.V14_STAGE_LIST.push(mt);
      }
      var tg=[
        {x:3,y:4,onInspect:monu(d[6])},
        {x:11,y:4,onInspect:monu(d[7])},
        {x:7,y:8,onInspect:healFn}
      ];
      if(nx){
        tg.push({x:7,y:0,onInspect:(function(x){
          return function(){goStage(x,7,11,"up");};
        })(nx)});
      }
      var c2g=R(d[10]*0.5);
      maps[id]={
        id:id,name:"【S"+no+"】"+d[1]+"(Lv."+d[2]+")",bgm:d[5],
        encounterZone:id,encounterRate:0.13,grid:mkGrid(d[3],d[4],!!nx),
        warps:[{x:7,y:12,to:pv,tx:7,ty:1,dir:"down"}],
        chests:[
          {id:id+"_c1",x:1,y:1,item:d[9],gold:d[10],text:"宝箱から『"+d[9]+"』と"+d[10]+"G入手！"},
          {id:id+"_c2",x:13,y:1,item:"星界の秘薬",gold:c2g,text:"宝箱から『星界の秘薬』と"+c2g+"G入手！"}
        ],
        npcs:[
          {id:id+"_boss",name:d[11],role:"super_boss",x:7,y:2,dir:"down",
            onInteract:(function(n){return function(){startStageBoss(n);};})(no)},
          {id:id+"_shop",name:"星域の行商人",role:"merchant",x:4,y:10,dir:"right",
            onInteract:(function(n){return function(){openStarShop(n);};})(no)},
          {id:id+"_guide",name:"星域の案内人（祈り・転移）",role:"spirit",x:10,y:10,dir:"left",
            onInteract:(function(mm){return function(c){
              var tip=mm.reqEq
                ?"ボス『"+mm.bossName+"』には『"+mm.reqEq+"』装備が必須！"
                :"ボス『"+mm.bossName+"』に挑もう！";
              c.say("星域の案内人",["Stage "+mm.no+"/20『"+mm.name+"』（推奨Lv."+mm.reqLv+"）。",tip],function(){
                SL.UI.showChoices("星域の案内人","ご用件を選んでください",[
                  {label:"⛪ 仲間を生き返らせる・お祈り（教会）",act:"church"},
                  {label:"🗺 全20ステージ転移メニュー",act:"gate"},
                  {label:"とじる",act:null}
                ],function(pk){
                  if(pk&&pk.act==="church"&&SL.Events&&SL.Events.openChurchMenu)SL.Events.openChurchMenu("星域の案内人");
                  else if(pk&&pk.act==="gate")openGateMenu(true);
                });
              });
            };})(mt)}
        ],
        triggers:tg
      };
      zPts[id]={name:"【S"+no+"】"+d[1]+"(Lv."+d[2]+")",mapId:id,x:7,y:11,dir:"up"};
    }
    SL.Maps.register(maps);
    for(var s=0;s<SL.V14_STAGE_LIST.length;s++){
      var e=SL.V14_STAGE_LIST[s];byMap[e.id]=e;byNo[e.no]=e;
    }
    (function linkDemonThroneToS9(){
      var dm=SL.Maps.get("demon_throne");
      if(!dm||!dm.grid||!dm.grid[0])return;
      var px=Math.floor(dm.grid[0].length/2);
      dm.grid[0]=dm.grid[0].slice(0,px)+"J"+dm.grid[0].slice(px+1);
      dm.triggers=dm.triggers||[];
      if(!dm.triggers.some(function(t){return t.x===px&&t.y===0;})){
        dm.triggers.push({x:px,y:0,onInspect:function(){
          var st8=SL.State.get();
          var s8ok=!!((st8.flags&&st8.flags.demon_throne_clear)||st8.gameCleared);
          if(!s8ok){
            SL.UI.say("星域の封印門",["この先は Stage 9『蒼穹の迷宮』へと続く星域の門だ。","まずは玉座の『分断の魔王 ゼノ・ブンダン』を打ち破ろう！（現在 Stage 8/20）"]);
            return;
          }
          goStage("hidden_dungeon_1",7,11,"up");
        }});
      }
    })();
    linkP("hidden_dungeon_1","hidden_dungeon_2");
    linkP("hidden_dungeon_2","hidden_dungeon_3");
    linkP("hidden_dungeon_3","stage_12");
    if(SL.Ach){
      SL.Ach._origGate=SL.Ach.openHiddenGateMenu;
      SL.Ach.openHiddenGateMenu=openGateMenu;
    }
  }
  SL.V14Stages={
    _built:true,build:build,
    getByMap:function(id){return byMap[id]||null;},
    getByNo:function(n){return byNo[n]||null;},
    list:function(){return SL.V14_STAGE_LIST||[];},
    goStage:goStage,startStageBoss:startStageBoss,
    openStarShop:openStarShop,openGateMenu:openGateMenu,isStageCleared:isStageCleared
  };
  build();
})();
