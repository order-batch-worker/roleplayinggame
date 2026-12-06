/* v14_balance_equip.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Balance&&SL.V14Balance._ready)return;
  var EG=[0,0,0,15,24,32,44,60,82,98,115,130,150,170,190,210,235,260,290,325,365];
  var SM={
    1:[1.00,1.00,1.00,1.35,1.25],2:[1.15,1.15,1.12,1.55,1.35],
    3:[1.28,1.26,1.22,1.80,1.45],4:[1.42,1.36,1.32,2.15,1.55],
    5:[1.55,1.45,1.40,2.50,1.65],6:[1.68,1.54,1.48,2.90,1.75],
    7:[1.82,1.62,1.56,3.40,1.90],8:[1.98,1.70,1.65,3.90,2.10],
    9:[2.12,1.78,1.74,4.50,2.25],10:[2.28,1.86,1.82,5.20,2.40],
    11:[2.45,1.94,1.90,6.00,2.60]
  };
  var BM={
    boss_bundan_guardian:[2,4],boss_hakushi:[4,9],boss_mujun:[5,11],
    boss_taida:[6,13],sboss_akashic:[9,22],sboss_eureka:[10,25],sboss_arcadia:[11,28]
  };
  function st(){return SL.State&&SL.State.get?SL.State.get():null;}
  function hLv(){var s=st();return(s&&s.party&&s.party[0])?Math.max(1,Number(s.party[0].lv||1)):1;}
  function getMeta(e,spO){
    var sp=spO||(e&&e.species)||e||{},id=sp.id||(e&&e.id)||"";
    var ib=!!((e&&e.isBoss)||sp.isBoss||sp.isLastBoss||sp.isSuperBoss);
    if(sp.stageNo)return {no:+sp.stageNo,reqLv:+(sp.reqLv||1),reqEq:sp.reqEq||"",isBoss:ib};
    if(BM[id])return {no:BM[id][0],reqLv:BM[id][1],reqEq:"",isBoss:true};
    if(id.indexOf("xeno")!==-1||sp.isLastBoss)return {no:8,reqLv:19,reqEq:"",isBoss:true};
    if(id.indexOf("seal_")!==-1)return {no:7,reqLv:16,reqEq:"",isBoss:true};
    var s=st(),si=SL.V14Stages&&SL.V14Stages.getByMap?SL.V14Stages.getByMap(s&&s.mapId||""):null;
    return si?{no:si.no,reqLv:si.reqLv,reqEq:ib?(si.reqEq||""):"",isBoss:ib}:{no:1,reqLv:1,reqEq:"",isBoss:ib};
  }
  function iSc(n){
    var ds=SL.State&&SL.State.ITEM_DEFS,d=n&&ds?ds[n]:null;
    return d?(Number(d.atk||0)+Number(d.def||0)+Number(d.wis||0)):0;
  }
  function gSc(u){return u?(iSc(u.weapon)+iSc(u.armor)):0;}
  function expG(no){return EG[Math.max(1,Math.min(20,Math.floor(+no||1)))]||0;}
  function gRat(u,no){
    var ex=expG(no),ow=gSc(u);
    if(ex<=0)return ow>0?1.12:1.0;
    var s=st(),h=s&&s.party&&s.party[0];
    return((u&&u.isHero)?ow:Math.max(ow,gSc(h)*0.65))/ex;
  }
  function hasEq(nm){
    if(!nm)return true;
    var s=st(),p=s&&s.party||[];
    for(var i=0;i<p.length;i++)if(p[i]&&p[i].hp>0&&(p[i].weapon===nm||p[i].armor===nm))return true;
    return false;
  }
  function inBag(nm){
    var s=st(),a=s&&s.items||[];
    for(var i=0;i<a.length;i++)if(a[i]&&a[i].name===nm&&a[i].qty>0)return true;
    return false;
  }
  function adjustPlayerDmg(raw,u,e){
    var d=Math.max(0,Math.floor(+raw||0)),m=getMeta(e),lv=hLv(),gap=m.reqLv-lv;
    if(m.isBoss&&m.reqEq&&!hasEq(m.reqEq)){
      var tip=inBag(m.reqEq)?"（バッグから装備しよう！）":"（宝箱・報酬・行商人で入手）";
      return {dmg:0,blocked:"equip",note:"🛡 結界に弾かれた！『"+m.reqEq+"』を装備しないと倒せない！"+tip};
    }
    if(m.isBoss&&gap>0)return {dmg:Math.min(1,d),blocked:"level",note:"⚠ 必要Lv."+m.reqLv+"未達（現在Lv."+lv+"）！今は倒せない！"};
    if(!m.isBoss&&gap>=4)return {dmg:Math.min(1,d),blocked:"level",note:"⚠ 格上の敵（推奨Lv."+m.reqLv+"）！Lv不足で歯が立たない！"};
    var ml=1.0,ns=[];
    if(!m.isBoss&&gap===3){ml*=0.25;ns.push("Lv不足で大幅軽減");}
    else if(!m.isBoss&&gap===2){ml*=0.45;ns.push("Lv不足で軽減");}
    else if(!m.isBoss&&gap===1){ml*=0.78;}
    var gr=gRat(u,m.no);
    if(gr<0.40){ml*=0.38;ns.push("そうび不足！武器・防具を整えよう");}
    else if(gr<0.75){ml*=0.62;ns.push("そうびが弱く通りにくい");}
    else if(gr<1.00){ml*=0.84;}
    else if(gr>=1.25){ml*=1.22;}
    return {dmg:d>0?Math.max(1,Math.round(d*ml)):0,blocked:"",note:ns.length?"（※"+ns.join("／")+"）":""};
  }
  function guardEnemyHp(e){
    if(!e||!e.maxHp)return false;
    var m=getMeta(e),gap=m.reqLv-hLv(),fl=0;
    if(m.isBoss&&m.reqEq&&!hasEq(m.reqEq))fl=Math.max(1,Math.ceil(e.maxHp*0.25));
    else if(m.isBoss&&gap>0)fl=Math.max(1,Math.ceil(e.maxHp*0.15));
    else if(!m.isBoss&&gap>=4)fl=1;
    if(fl>0&&e.hp<fl){e.hp=fl;return true;}
    return false;
  }
  function adjustEnemyDmg(raw,tgt,e){
    var d=Math.max(1,Math.floor(+raw||1)),m=getMeta(e),gap=m.reqLv-hLv();
    var mhp=Math.max(1,+(tgt&&tgt.maxHp||20)),ml=1.0,mf=0,ns=[];
    var gr=gRat(tgt,m.no);
    if(gr<0.40){ml*=1.85;ns.push("防具不足");}
    else if(gr<0.75){ml*=1.42;ns.push("装備弱");}
    else if(gr<1.00){ml*=1.18;}
    else if(gr>=1.25){ml*=0.84;}
    if(m.isBoss&&m.reqEq&&!hasEq(m.reqEq)){ml*=1.60;ns.push("結界強化");}
    if(m.isBoss&&gap>0){ml*=(1+gap*0.48);mf=Math.ceil(mhp*(gap>=3?0.92:0.52));ns.push("必要Lv."+m.reqLv+"未達！");}
    else if(!m.isBoss&&gap>=4){ml*=2.80;mf=Math.ceil(mhp*0.98);ns.push("Lv不足で即死級！");}
    else if(!m.isBoss&&gap===3){ml*=2.20;mf=Math.ceil(mhp*0.72);ns.push("Lv不足で危険！");}
    else if(!m.isBoss&&gap===2){ml*=1.65;mf=Math.ceil(mhp*0.46);ns.push("Lv不足！");}
    else if(!m.isBoss&&gap===1){ml*=1.28;}
    return {dmg:Math.max(1,Math.round(d*ml),mf),note:ns.length?"【"+ns.join("・")+"】":""};
  }
  function battleBanner(e){
    var m=getMeta(e),lv=hLv(),gap=m.reqLv-lv,ws=[];
    if(m.isBoss&&m.reqEq&&!hasEq(m.reqEq))ws.push("🛡 特殊結界：『"+m.reqEq+"』を装備しないと倒せません！");
    if(m.isBoss&&gap>0)ws.push("⚠ 必要Lv."+m.reqLv+"未達（現在Lv."+lv+"）！今は勝てません！");
    else if(!m.isBoss&&gap>=2)ws.push("⚠ 危険エリア（推奨Lv."+m.reqLv+" / 現在Lv."+lv+"）！すぐ倒されます！");
    var s=st(),h=s&&s.party&&s.party[0];
    if(h&&expG(m.no)>0&&gRat(h,m.no)<0.65)ws.push("⚔ 装備不足（推奨"+expG(m.no)+" / 現在"+gSc(h)+"）");
    return ws.join("\n");
  }
  function wrapCreateEnemy(){
    if(!SL.Monsters||!SL.Monsters.createEnemy||SL.Monsters._v14BW)return;
    var og=SL.Monsters.createEnemy;SL.Monsters._v14BW=true;
    SL.Monsters.createEnemy=function(sp){
      var e=og.apply(this,arguments);if(!e||e._v14Sc)return e;
      e._v14Sc=true;var m=getMeta(e,sp);e.stageNo=m.no;e.reqLv=m.reqLv;e.reqEq=m.reqEq;
      var sm=SM[m.no];
      if(sm&&!(sp&&sp.stageNo>=12)){
        if(!(sp&&sp.rare)){e.hp=Math.max(10,Math.round(e.hp*sm[0]));e.maxHp=e.hp;e.def=Math.max(2,Math.round(e.def*sm[2]));}
        e.atk=Math.max(4,Math.round(e.atk*sm[1]));e.wis=Math.max(4,Math.round((e.wis||e.atk)*sm[1]));
        e.exp=Math.max(1,Math.round(e.exp*sm[3]));e.gold=Math.max(1,Math.round(e.gold*sm[4]));
      }
      return e;
    };
  }
  wrapCreateEnemy();
  SL.V14Balance={_ready:true,getMeta:getMeta,heroLv:hLv,unitGearScore:gSc,expectedGear:expG,gearRatio:gRat,
    hasPartyEquip:hasEq,adjustPlayerDmg:adjustPlayerDmg,guardEnemyHp:guardEnemyHp,
    adjustEnemyDmg:adjustEnemyDmg,battleBanner:battleBanner,wrapCreateEnemy:wrapCreateEnemy};
})();
