/* v14_stages20_builder.js - Phase 110: 60 Stages, 6 Realms, Lv.1000 EX Stage, Plan C 900+ Composite Monsters */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Stages&&SL.V14Stages._built)return;
  var cMon={},byMap={},byNo={},R=Math.round,P=Math.pow;
  var MAX_STAGE=60, EX_STAGE_NO=61;

  var MS_LOW=["せんこう","でんりゅう","わりあい斬り","同種共鳴波","ほのお"];
  var MS_MID=["属性共鳴波","ほしづち","アルゴリズム斬り","吹雪の舞","光輪ノヴァ"];
  var MS_HIGH=["クロス属性波","星雷の極み","星渡りの極光","オールスター波","重力波"];
  var MS_ULT=["アストラルノヴァ","ギガ星雷","ブラックホール","しゃくねつ太陽","星剣一閃"];
  var BS_MID=["星渡りの極光","アストラルノヴァ","星雷の極み","統合の光"];
  var BS_HIGH=["アストラルノヴァ","ギガ星雷","ブラックホール","しゃくねつ太陽","クロス属性波"];
  var BS_FINAL=["ブラックホール","ギガ星雷","アストラルノヴァ","しゃくねつ太陽","オールスター波"];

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
  function getRealmByStage(no){
    var n=Math.max(1,Math.floor(+no||1));
    var rs=SL.V14_REALMS||[];
    for(var i=0;i<rs.length;i++){
      if(n>=rs[i].range[0]&&n<=rs[i].range[1])return rs[i];
    }
    return rs[0]||{id:1,name:"第1星域",gimmickName:"学びの追い風",gimmickId:"dawn_tailwind",color:"#38bdf8",desc:""};
  }
  function getRealmInfoByMap(mapId){
    var m=byMap[mapId];
    return getRealmByStage(m?m.no:1);
  }
  function goStage(id,tx,ty,dir){
    var m=byMap[id];
    if(m&&m.lv1000Only&&hLv()<1000){
      SL.UI&&SL.UI.say&&SL.UI.say("千穹の封印門",["この先は『Lv.1000到達者』のみに開かれる伝説の特別ステージだ！","現在のレベル：Lv."+hLv()+" / 必要レベル：Lv.1000"]);
      return;
    }
    var go=function(){SL.Audio&&SL.Audio.playSE("zoom");SL.Engine&&SL.Engine.warpTo(id,tx,ty,dir||"up");};
    if(m&&hLv()<m.reqLv&&SL.UI&&SL.UI.showChoices){
      var rl=getRealmByStage(m.no);
      var msg="S"+m.no+" "+m.name+"（推奨Lv."+m.reqLv+" / 現在Lv."+hLv()+"）\n【"+rl.name+"／ギミック："+rl.gimmickName+"】\nレベル不足のため敵にすぐ倒されます。進みますか？";
      SL.UI.showChoices("危険なステージ",msg,
        [{label:"⚠ 危険を承知で進む",yes:true},{label:"もどる",yes:false}],
        function(p){if(p&&p.yes)go();});
    }else go();
  }
  function openStarShop(no){
    if(SL.UI&&SL.UI.openShopPanel&&SL.DQCatalog){
      SL.UI.openShopPanel("S"+no+" 星域の行商人（全装備・道具・経験値ドロップ）", SL.DQCatalog.SHOP_ALL_CATALOG);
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
    var isEx=(no===EX_STAGE_NO);
    var stLabel=isEx?"EX":("S"+no);
    var tx=clr?[m.bossName+"「さらなる高みを望むか？ 再戦を受けよう！」"]:
      ["【"+stLabel+" ボス】"+m.bossName+"（推奨Lv."+m.reqLv+(m.reqEq?"／必須装備:"+m.reqEq:"")+"）"];
    SL.UI.say(m.bossName,tx,function(){
      SL.UI.showChoices(stLabel+" ボス戦",m.bossName+" に挑む？",
        [{label:"⚔ 挑む！",yes:true},{label:"準備する",yes:false}],
        function(p){
          if(!p||!p.yes)return;
          if(SL.checkStudyBossGate && !SL.checkStudyBossGate(m.boss, m.bossName)) return;
          SL.Battle.start(sp,m.id,function(r){
            if(r!=="victory")return;
            var fst=!SL.State.hasFlag("v14_stage_"+no+"_clear");
            SL.State.setFlag("v14_stage_"+no+"_clear",true);
            var ms=[isEx?"★Lv.1000限定特別ステージ『千穹の無限星殿』ボスを撃破した！！":("Stage "+no+"/"+MAX_STAGE+" ボス『"+m.bossName+"』を撃破した！")];
            if(fst&&m.reward){SL.State.addItem(m.reward,1);ms.push("報酬『"+m.reward+"』を入手！");}
            if(no===20){
              SL.State.setFlag("stage_20_true_clear",true);
              ms.push("第2星域を完全制覇！北のポータルから第3星域（Stage 21〜）への扉が開いた！");
              SL.State.markDirty();SL.UI.updateHUD();SL.UI.say("第2星域 制覇！",ms);
            }else if(no===MAX_STAGE){
              var st60=SL.State.get();
              st60.gameCleared=true;
              SL.State.setFlag("stage_60_true_clear",true);
              SL.State.setFlag("stage_20_true_clear",true);
              if(SL.State.recordClearDifficulty)SL.State.recordClearDifficulty();
              st60.chapter="★全60ステージ完全制覇：星渡りの真伝説";
              if(SL.Ach&&SL.Ach.checkAll)SL.Ach.checkAll();
              SL.State.healAll();
              ms.push("ついに全60ステージ・6大星域の頂点に立つ真ラスボスを打ち倒した！！");
              ms.push("三代にわたる知恵の光が、全星域とマナビアに永遠の平和をもたらした――！");
              if(hLv()<1000)ms.push("（※さらに Lv.1000 に到達すると、伝説の究極呪文＆特別ステージが出現する…！）");
              SL.State.markDirty();SL.UI.updateHUD();
              SL.UI.say("★ 全60ステージ完全制覇！！",ms,function(){
                if(SL.Part3&&typeof SL.Part3.showEnding==="function")SL.Part3.showEnding();
              });
            }else if(isEx){
              SL.State.setFlag("stage_ex_1000_clear",true);
              SL.State.healAll();
              ms.push("Lv.1000の頂を極め、千星創造神をも超えた真の星渡りマスターとなった！！");
              SL.State.markDirty();SL.UI.updateHUD();
              SL.UI.say("👑 千穹の無限星殿 完全制覇！！",ms);
            }else{
              ms.push("真ラスボス（Stage "+MAX_STAGE+" 創星終極殿）まで残り "+(MAX_STAGE-no)+" ステージ！ 北のポータルから Stage "+(no+1)+" へ進める！");
              SL.State.markDirty();SL.UI.updateHUD();SL.UI.say("Stage "+no+"/"+MAX_STAGE+" 制覇！",ms);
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
  function openRealmStageMenu(realmId){
    var st=SL.State.get(),rl=null,rs=SL.V14_REALMS||[];
    for(var r=0;r<rs.length;r++)if(rs[r].id===realmId){rl=rs[r];break;}
    if(!rl)return openGateMenu();
    var opts=[];
    for(var i=0;i<SL.V14_STAGE_LIST.length;i++){
      var s=SL.V14_STAGE_LIST[i];
      if(s.no<rl.range[0]||s.no>rl.range[1])continue;
      if(s.lv1000Only&&hLv()<1000)continue;
      var ok=isStageCleared(st,s);
      opts.push({label:(ok?"★":"・")+(s.no===EX_STAGE_NO?"EX ":"Stage "+s.no+" ")+s.name+" (推奨Lv."+s.reqLv+(s.reqEq?"/要:"+s.reqEq:"")+")",id:s.id});
    }
    opts.push({label:"◀ 星域選択にもどる",back:true});
    opts.push({label:"やめる",id:null});
    SL.UI.showChoices(rl.name+"（S"+rl.range[0]+"〜S"+rl.range[1]+"）","ギミック：【"+rl.gimmickName+"】 "+rl.desc,opts,function(p){
      if(!p)return;
      if(p.back){openGateMenu();return;}
      if(p.id){
        var zp=SL.State&&SL.State.ZOOM_POINTS&&SL.State.ZOOM_POINTS[p.id];
        goStage(p.id,zp?zp.x:7,zp?zp.y:11,zp?zp.dir:"up");
      }
    });
  }
  function openGateMenu(showRealmOrAll){
    var st=SL.State.get(),opts=[],rs=SL.V14_REALMS||[],lv=hLv();
    for(var i=0;i<rs.length;i++){
      var rl=rs[i];
      if(rl.id===7){
        if(lv>=1000){
          var exOk=SL.State.hasFlag("v14_stage_61_clear");
          opts.push({label:(exOk?"👑 ":"🌟 ")+"【Lv.1000限定解放】EX 千穹の無限星殿",id:"stage_ex_1000"});
        }
        continue;
      }
      var cleared=0,total=0;
      for(var j=0;j<SL.V14_STAGE_LIST.length;j++){
        var s=SL.V14_STAGE_LIST[j];
        if(s.no>=rl.range[0]&&s.no<=rl.range[1]){total++;if(isStageCleared(st,s))cleared++;}
      }
      opts.push({label:"🌌 "+rl.name+"（S"+rl.range[0]+"〜S"+rl.range[1]+"｜"+cleared+"/"+total+"）["+rl.gimmickName+"]",realmId:rl.id});
    }
    opts.push({label:"やめる",id:null});
    var sub="全60ステージ・6大星域（真ラスボス：Stage 60）" + (lv>=1000 ? " ★Lv.1000特別ステージ解放中！" : " ／ Lv.1000到達で特別ステージ解放！");
    SL.UI.showChoices("星域の門（全60ステージ転移）",sub,opts,function(p){
      if(!p)return;
      if(p.realmId){openRealmStageMenu(p.realmId);return;}
      if(p.id){
        var zp=SL.State&&SL.State.ZOOM_POINTS&&SL.State.ZOOM_POINTS[p.id];
        goStage(p.id,zp?zp.x:7,zp?zp.y:11,zp?zp.dir:"up");
      }
    });
  }
  function mkMob(id,nm,sb,pt,sh,c1,c2,c3,hp,mp,ak,df,ws,sp,ex,gd,rc,no,lv,tr,sk,zn,extra){
    var obj={
      id:id,name:nm,nick:nm.slice(0,5),subject:sb,pattern:pt,shape:sh,
      c1:c1,c2:c2,c3:c3,hp:hp,mp:mp,atk:ak,def:df,wis:ws,spd:sp,
      exp:ex,gold:gd,recruitRate:rc,stageNo:no,reqLv:lv,tier:tr,skills:sk,zones:zn
    };
    if(extra){
      if(extra.role)obj.role=extra.role;
      if(extra.parts)obj.parts=extra.parts;
      if(extra.family)obj.family=extra.family;
      if(extra.evoTier)obj.evoTier=extra.evoTier;
      if(extra.isMetal){obj.isMetal=true;obj.rare=true;obj.metalTier=extra.metalTier||2;obj.metalRate=extra.metalRate||0.03;obj.fleeRate=extra.fleeRate||0.52;}
    }
    return obj;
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
  // パーツ合成レシピ生成（系統×進化段階でシルエットから別物に見える構成）
  var PART_HORNS=["none","twin","unicorn","antler","cyber"];
  var PART_WINGS=["none","feather","bat","crystal","solar"];
  var PART_CROWNS=["none","gold","halo","tiara","laurel"];
  var PART_SHIELDS=["none","tower","buckler","hex"];
  var PART_STAFFS=["none","rod","spear","halberd","orb"];
  var PART_RINGS=["none","orbit","moons","gear"];
  var PART_AURAS=["none","flame","frost","thunder","star"];
  var PART_CRESTS=["diamond","star","cross","rune"];
  var EVO_TITLES=[
    {pre:"",suf:"",hpM:0.92,atkM:0.94,defM:0.94,wisM:0.94,spdM:0.96,rec:0.20},
    {pre:"熟練",suf:"",hpM:1.00,atkM:1.02,defM:1.02,wisM:1.02,spdM:1.00,rec:0.17},
    {pre:"星域",suf:"・改",hpM:1.10,atkM:1.09,defM:1.08,wisM:1.09,spdM:1.04,rec:0.14},
    {pre:"輝煌",suf:"・極",hpM:1.22,atkM:1.16,defM:1.16,wisM:1.18,spdM:1.08,rec:0.12},
    {pre:"王冠",suf:"ロード",hpM:1.35,atkM:1.24,defM:1.25,wisM:1.26,spdM:1.12,rec:0.09},
    {pre:"覚醒",suf:"マスター",hpM:1.50,atkM:1.34,defM:1.34,wisM:1.36,spdM:1.18,rec:0.07}
  ];
  var ROLE_MOD={
    striker:  {hp:0.94,atk:1.18,def:0.92,wis:0.92,spd:1.12},
    tank:     {hp:1.26,atk:0.92,def:1.30,wis:0.86,spd:0.80},
    caster:   {hp:0.88,atk:0.84,def:0.88,wis:1.28,spd:1.04},
    support:  {hp:1.04,atk:0.86,def:1.04,wis:1.18,spd:1.02},
    trickster:{hp:0.92,atk:1.04,def:0.92,wis:1.10,spd:1.26},
    berserker:{hp:1.12,atk:1.26,def:0.84,wis:0.95,spd:1.08}
  };
  function buildPartsFor(famIdx, evoTier, role){
    var h=(famIdx*17+evoTier*7)%100;
    var parts={
      crest: PART_CRESTS[(famIdx+evoTier)%PART_CRESTS.length],
      horn:  evoTier>=2 ? PART_HORNS[1+((h)%4)] : "none",
      staff: (evoTier>=2 && (role==="caster"||role==="support"||role==="striker")) ? PART_STAFFS[1+((famIdx+evoTier)%4)] : "none",
      shield:(evoTier>=3 && (role==="tank"||role==="support")) ? PART_SHIELDS[1+((famIdx+evoTier)%3)] : "none",
      wing:  evoTier>=4 ? PART_WINGS[1+((famIdx+evoTier)%4)] : "none",
      ring:  evoTier>=3 ? PART_RINGS[1+((h+1)%3)] : "none",
      crown: evoTier>=5 ? PART_CROWNS[1+((famIdx)%4)] : "none",
      aura:  evoTier>=5 ? PART_AURAS[1+((famIdx+evoTier)%4)] : "none"
    };
    return parts;
  }
  function calcStageBaseMobStats(no, reqLv){
    if(no<=20){
      var k=Math.max(1,no-11);
      return {
        hp: R(280*P(1.24,k)), mp: 90+k*15, atk: 46+k*9,
        def: R(24+k*5.5), wis: R(42+k*8.5), spd: 20+k*2
      };
    }
    var L=Math.max(60,Number(reqLv||65));
    return {
      hp:  R(440 + L*18 + P(L,1.12)*3.5),
      mp:  R(180 + L*2.2),
      atk: R(98 + L*2.35),
      def: R(56 + L*1.45),
      wis: R(92 + L*2.25),
      spd: R(36 + L*0.95)
    };
  }
  function skillsForStage(no, role){
    var base = no<=10 ? MS_LOW : (no<=25 ? MS_MID : (no<=45 ? MS_HIGH : MS_ULT));
    var out=base.slice(0,3);
    if(role==="support") out.push(no>=30?"大いやし":"いやしの調べ");
    else if(role==="tank") out.push(no>=35?"鉄壁の守り":"まもりアップ");
    else if(role==="trickster") out.push(no%2===0?"幻影の霧":"まどろみの歌");
    else if(role==="caster") out.push(base[3]||"星渡りの極光");
    else out.push(base[4]||"星剣一閃");
    return out;
  }

  function build(){
    if(!SL.V14_STAGE_LIST||!SL.V14_NEW_STAGES||!SL.State||!SL.Monsters||!SL.Maps)return;
    var defs=SL.State.ITEM_DEFS||{},its=SL.V14_NEW_ITEMS||[];
    var zPts=SL.State.ZOOM_POINTS||{},maps={};
    for(var i=0;i<its.length;i++){
      var t=its[i];if(defs[t[0]])continue;
      if(t[1]==="elixir_all"){
        defs[t[0]]={price:t[2],desc:t[6],usableField:true,usableBattle:true,type:"elixir_all",power:t[3]};
      }else if(t[1]==="exp_candy"||t[1]==="level_up_candy"){
        defs[t[0]]={price:t[2],desc:t[6],usableField:true,usableBattle:true,type:t[1],power:t[3]};
      }else{
        defs[t[0]]={price:t[2],desc:t[6],type:t[1],atk:t[3],def:t[4],wis:t[5]};
      }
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

    var allNewStages=SL.V14_NEW_STAGES.slice();
    if(SL.V14_EX_STAGE_1000)allNewStages.push(SL.V14_EX_STAGE_1000);

    for(var r=0;r<allNewStages.length;r++){
      var d=allNewStages[r],no=d[0],isEx=(no===EX_STAGE_NO);
      var id=isEx?"stage_ex_1000":("stage_"+no);
      var tr=Math.min(10,3+Math.ceil(Math.max(1,no-11)/6));
      var pv=no===12?"hidden_dungeon_3":(isEx?"stage_60":("stage_"+(no-1)));
      var nx=(no<MAX_STAGE)?("stage_"+(no+1)):"";
      var stBase=calcStageBaseMobStats(no,d[2]);
      var bossHpMult=isEx?7.5:(no===MAX_STAGE?6.4:(no>=41?5.2:4.6));
      var bSkills=no>=45?BS_FINAL:(no>=21?BS_HIGH:BS_MID);
      var m1=mkMob("st"+no+"_m1",d[18],d[6],d[8],d[19],d[13],d[14],d[15],
        stBase.hp,stBase.mp,stBase.atk,stBase.def,stBase.wis,stBase.spd,
        R(480+no*250),260+no*180,0.16,no,d[2],tr,skillsForStage(no,"striker"),[id],
        {role:"striker",parts:buildPartsFor(no,Math.min(6,2+Math.floor(no/12)),"striker")});
      var m2=mkMob("st"+no+"_m2",d[20],d[7],d[8],d[21],d[14],d[13],d[15],
        R(stBase.hp*1.08),R(stBase.mp*1.15),R(stBase.atk*1.04),R(stBase.def*1.06),R(stBase.wis*1.10),stBase.spd+1,
        R(520+no*270),300+no*195,0.14,no,d[2],tr,skillsForStage(no,"caster"),[id],
        {role:"caster",parts:buildPartsFor(no+30,Math.min(6,2+Math.floor(no/11)),"caster")});
      var bs=mkMob(isEx?"boss_ex_1000":("boss_st"+no),d[11],d[6],d[8],d[12],d[13],d[14],d[15],
        R(stBase.hp*bossHpMult),R(stBase.mp*3.5),R(stBase.atk*1.26),R(stBase.def*1.24),R(stBase.wis*1.28),R(stBase.spd*1.14),
        R(3200+no*1800),2200+no*1400,0,no,d[2],tr+1,bSkills.slice(),[],
        {role:"boss",parts:{crest:"star",horn:"twin",wing:"solar",crown:"gold",ring:"orbit",aura:"star",staff:"none",shield:"none"}});
      bs.isBoss=true;bs.isSuperBoss=true;bs.isLastBoss=(no===MAX_STAGE);
      bs.isExBoss=isEx;
      bs.allSubjects=(no>=18);bs.reqEq=d[16];
      cMon[m1.id]=m1;cMon[m2.id]=m2;cMon[bs.id]=bs;
      SL.Monsters.SPECIES.push(m1,m2,bs);
      var rl=getRealmByStage(no);
      var mt={no:no,id:id,name:d[1],reqLv:d[2],boss:bs.id,
        bossName:d[11],reqEq:d[16],reward:d[17],prev:pv,next:nx,realm:rl.id,lv1000Only:isEx};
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
      var c2Item=no>=40?"星雲ビッグドロップXL":(no>=21?"銀河きらめきドロップL":"星界の秘薬");
      var c2g=R(d[10]*0.5);
      maps[id]={
        id:id,name:(isEx?"【EX】":"【S"+no+"】")+d[1]+"(Lv."+d[2]+")",bgm:d[5],
        encounterZone:id,encounterRate:0.13,grid:mkGrid(d[3],d[4],!!nx),
        warps:[{x:7,y:12,to:pv,tx:7,ty:1,dir:"down"}],
        chests:[
          {id:id+"_c1",x:1,y:1,item:d[9],gold:d[10],text:"宝箱から『"+d[9]+"』と"+d[10]+"G入手！"},
          {id:id+"_c2",x:13,y:1,item:c2Item,gold:c2g,text:"宝箱から『"+c2Item+"』と"+c2g+"G入手！"}
        ],
        npcs:[
          {id:id+"_boss",name:d[11],role:"super_boss",x:7,y:2,dir:"down",
            onInteract:(function(n){return function(){startStageBoss(n);};})(no)},
          {id:id+"_shop",name:"星域の行商人",role:"merchant",x:4,y:10,dir:"right",
            onInteract:(function(n){return function(){openStarShop(n);};})(no)},
          {id:id+"_guide",name:"星域の案内人（祈り・転移）",role:"spirit",x:10,y:10,dir:"left",
            onInteract:(function(mm,realmObj){return function(c){
              var tip=mm.reqEq
                ?"ボス『"+mm.bossName+"』には『"+mm.reqEq+"』装備が必須！"
                :"ボス『"+mm.bossName+"』に挑もう！";
              var stHead=mm.lv1000Only?"★Lv.1000限定特別ステージ":("Stage "+mm.no+"/"+MAX_STAGE);
              c.say("星域の案内人",[stHead+"『"+mm.name+"』（推奨Lv."+mm.reqLv+"）。","【"+realmObj.name+"】星域ギミック『"+realmObj.gimmickName+"』発動中！",tip],function(){
                SL.UI.showChoices("星域の案内人","ご用件を選んでください",[
                  {label:"⛪ 仲間を生き返らせる・お祈り（教会）",act:"church"},
                  {label:"🗺 全60ステージ・6大星域転移メニュー",act:"gate"},
                  {label:"とじる",act:null}
                ],function(pk){
                  if(pk&&pk.act==="church"&&SL.Events&&SL.Events.openChurchMenu)SL.Events.openChurchMenu("星域の案内人");
                  else if(pk&&pk.act==="gate")openGateMenu(true);
                });
              });
            };})(mt,rl)}
        ],
        triggers:tg
      };
      if(!isEx){
        zPts[id]={name:"【S"+no+"】"+d[1]+"(Lv."+d[2]+")",mapId:id,x:7,y:11,dir:"up"};
      }else{
        zPts[id]={name:"【EX】千穹の無限星殿(Lv.1000)",mapId:id,x:7,y:11,dir:"up",lv1000Only:true};
      }
    }

    // Plan C: 120系統 × 6進化段階 = 720種のパーツ合成＆役割AIつきモンスター生成
    var stageIdByNo={};
    for(var s0=0;s0<SL.V14_STAGE_LIST.length;s0++){
      stageIdByNo[SL.V14_STAGE_LIST[s0].no]=SL.V14_STAGE_LIST[s0];
    }
    var fams=SL.V14_EVOLUTION_FAMILIES||[];
    var patterns=["並列パターン","並行パターン","独自パターン"];
    for(var fi=0;fi<fams.length;fi++){
      var fm=fams[fi],rootNm=fm[0],sh=fm[1],sb=fm[2],role=fm[3],c1=fm[4],c2=fm[5],c3=fm[6],rIdx=fm[7];
      var rStart=(rIdx-1)*10+1;
      var rm=ROLE_MOD[role]||ROLE_MOD.striker;
      for(var ev=0;ev<6;ev++){
        var et=EVO_TITLES[ev];
        // 系統内の6進化を該当星域の10ステージ（＋EX）にバランス配置
        var offset=Math.min(9,Math.floor((ev*1.65)+(fi%3)));
        var stNo=Math.min(MAX_STAGE,Math.max(1,rStart+offset));
        var stObj=stageIdByNo[stNo]||{id:"stage_"+stNo,reqLv:Math.max(1,stNo*3)};
        var zList=[stObj.id];
        if(rIdx===6&&ev===5)zList.push("stage_ex_1000");
        var baseSt=stNo<=11
          ? {hp:R(26+stNo*18),mp:R(12+stNo*6),atk:R(9+stNo*4.2),def:R(6+stNo*2.8),wis:R(10+stNo*3.8),spd:R(8+stNo*1.6)}
          : calcStageBaseMobStats(stNo,stObj.reqLv);
        var mId="evo_r"+rIdx+"_f"+fi+"_t"+(ev+1);
        var mNm=et.pre+rootNm+et.suf;
        // 色味も進化段階に応じて洗練変化（高進化ほどアクセントが際立つ）
        var col1=ev>=4?c2:c1;
        var col2=ev>=4?c1:c2;
        var col3=ev===5?"#fef08a":c3;
        var mob=mkMob(
          mId,mNm,sb,patterns[(fi+ev)%3],sh,col1,col2,col3,
          R(baseSt.hp*rm.hp*et.hpM),R(baseSt.mp*(0.9+ev*0.12)),
          R(baseSt.atk*rm.atk*et.atkM),R(baseSt.def*rm.def*et.defM),
          R(baseSt.wis*rm.wis*et.wisM),R(baseSt.spd*rm.spd*et.spdM),
          R(120+stNo*200),R(80+stNo*150),et.rec,stNo,stObj.reqLv,Math.min(10,ev+rIdx),
          skillsForStage(stNo,role),zList,
          {role:role,parts:buildPartsFor(fi,ev+1,role),family:rootNm,evoTier:ev+1}
        );
        cMon[mob.id]=mob;
        SL.Monsters.SPECIES.push(mob);
      }
    }

    // 高星域向け希少メタル（銀星獣）系 6種を追加
    var metalSpecs=[
      ["metal_star_r2","白銀星獣シルバリオン",16,45,16,380,45000,1200,["stage_15","stage_16","stage_17","stage_18","stage_19","stage_20"],3],
      ["metal_star_r3","幾何銀星獣プリズメタル",26,140,22,720,160000,3200,["stage_21","stage_23","stage_25","stage_27","stage_29","stage_30"],4],
      ["metal_star_r4","響銀星獣ハーモメタル",36,330,28,1250,420000,6500,["stage_31","stage_33","stage_35","stage_37","stage_39","stage_40"],5],
      ["metal_star_r5","量子銀星獣クオメタル",46,570,34,1950,980000,12000,["stage_41","stage_43","stage_45","stage_47","stage_49","stage_50"],6],
      ["metal_star_r6","銀河銀星帝アストロメタル",56,850,42,2900,2200000,24000,["stage_51","stage_53","stage_55","stage_57","stage_59","stage_60"],7],
      ["metal_emperor_ex","千星銀星神ミレニアメタル",61,1000,56,4200,5000000,50000,["stage_ex_1000"],8]
    ];
    for(var mi=0;mi<metalSpecs.length;mi++){
      var ms=metalSpecs[mi];
      var mm=mkMob(ms[0],ms[1],"理科","並列パターン",mi%2===0?"metal_king":"metal_hagure","#e2e8f0","#94a3b8","#38bdf8",
        ms[4],200,R(ms[5]*0.55),ms[5],R(ms[5]*0.6),R(ms[5]*0.5),
        ms[6],ms[7],0.01,ms[2],ms[3],8,["銀星の波動","きらめき体当たり"],ms[8],
        {isMetal:true,metalTier:ms[9],metalRate:0.032,fleeRate:0.50,role:"trickster",parts:{crown:"gold",ring:"orbit",aura:"star",crest:"star",horn:"none",wing:"none",staff:"none",shield:"none"}});
      cMon[mm.id]=mm;
      SL.Monsters.SPECIES.push(mm);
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
            SL.UI.say("星域の封印門",["この先は Stage 9『蒼穹の迷宮』へと続く星域の門だ。","まずは玉座の『分断の魔王 ゼノ・ブンダン』を打ち破ろう！（現在 Stage 8/"+MAX_STAGE+"）"]);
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
    _built:true,build:build,MAX_STAGE:MAX_STAGE,EX_STAGE_NO:EX_STAGE_NO,
    getByMap:function(id){return byMap[id]||null;},
    getByNo:function(n){return byNo[n]||null;},
    getRealmByStage:getRealmByStage,
    getRealmInfoByMap:getRealmInfoByMap,
    list:function(){return SL.V14_STAGE_LIST||[];},
    goStage:goStage,startStageBoss:startStageBoss,
    openStarShop:openStarShop,openGateMenu:openGateMenu,isStageCleared:isStageCleared
  };
  build();
})();
