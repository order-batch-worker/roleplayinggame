/* v14_balance_equip.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Balance&&SL.V14Balance._ready)return;
  var EG=[0,0,0,15,24,32,44,60,82,98,115,130,150,170,190,210,235,260,290,325,365];
  for(var _egN=21;_egN<=61;_egN++){EG[_egN]=Math.round(365+(_egN-20)*65+Math.pow(_egN-20,1.38)*14);}
  var SM={
    1:[0.64,0.74,0.72,1.00,1.00],2:[0.84,0.86,0.86,1.00,1.00],
    3:[1.08,1.02,1.00,1.00,1.00],4:[1.34,1.20,1.16,1.00,1.00],
    5:[1.62,1.38,1.32,1.00,1.00],6:[1.92,1.56,1.50,1.00,1.00],
    7:[2.25,1.76,1.68,1.00,1.00],8:[2.60,1.98,1.88,1.00,1.00],
    9:[2.92,2.20,2.08,1.00,1.00],10:[3.20,2.38,2.24,1.00,1.00],
    11:[3.48,2.52,2.38,1.00,1.00]
  };
  function getHighStageMult(no){
    var k=Math.max(1,Math.floor(+no||12)-11);
    return [
      Math.min(2.15, +(1.38 + k*0.06).toFixed(3)),
      Math.min(1.85, +(1.28 + k*0.04).toFixed(3)),
      Math.min(1.75, +(1.24 + k*0.035).toFixed(3)),
      1.00,1.00
    ];
  }
  var DQ_STAGE_CURVE={
    1:[3,7,32,70],
    2:[10,20,90,170],
    3:[24,42,205,360],
    4:[56,80,460,740],
    5:[105,130,820,1180],
    6:[185,200,1400,1850],
    7:[340,325,2350,2850],
    8:[560,460,4800,5200],
    9:[880,680,7200,7600],
    10:[1350,980,11000,11000],
    11:[2050,1400,16500,16000],
    12:[3100,2000,24000,22000],
    13:[4500,2800,34000,30000],
    14:[6400,3900,48000,41000],
    15:[9000,5300,66000,55000],
    16:[12500,7200,90000,74000],
    17:[17000,9600,122000,98000],
    18:[23000,12800,165000,130000],
    19:[31000,17000,220000,170000],
    20:[42000,22500,320000,250000]
  };
  for(var _scN=21;_scN<=60;_scN++){
    var _sk=_scN-20;
    var _me=Math.round(42000+_sk*9200+Math.pow(_sk,1.65)*650);
    var _mg=Math.round(22500+_sk*5500+Math.pow(_sk,1.55)*420);
    DQ_STAGE_CURVE[_scN]=[_me,_mg,Math.round(_me*7.5),Math.round(_mg*8.5)];
  }
  DQ_STAGE_CURVE[61]=[1200000,650000,9000000,4500000];
  SL.DQ_STAGE_CURVE=DQ_STAGE_CURVE;
  function calcDqReward(sp,stageNo,isBoss,diffObj){
    var d=diffObj||(SL.State&&SL.State.getDifficulty?SL.State.getDifficulty():{expMult:1,goldMult:1});
    var synRw=(SL.StudySynergy&&SL.StudySynergy.getRpgRewardMult)?SL.StudySynergy.getRpgRewardMult():{expMult:1,goldMult:1};
    var eMul=(d.expMult||1)*(synRw.expMult||1),gMul=(d.goldMult||1)*(synRw.goldMult||1);
    if(sp&&sp.isMetal){
      var mt=Number(sp.metalTier||1);
      var mTable=[0,10050,30010,75000,220000,560000,1300000,2800000,6000000];
      var gTable=[0,150,300,1200,3200,6500,12000,24000,50000];
      var me=mTable[Math.min(mTable.length-1,Math.max(1,mt))]||(sp.exp||30010);
      var mg=gTable[Math.min(gTable.length-1,Math.max(1,mt))]||(sp.gold||300);
      return {exp:Math.max(1,Math.round(me*eMul)),gold:Math.max(1,Math.round(mg*gMul))};
    }
    var sn=Math.max(1,Math.min(61,Math.floor(+stageNo||1)));
    var row=DQ_STAGE_CURVE[sn]||DQ_STAGE_CURVE[1];
    var hash=0,idStr=String((sp&&sp.id)||"");
    for(var i=0;i<idStr.length;i++)hash=((hash*31)+idStr.charCodeAt(i))&1023;
    var jitter=0.88+((hash%25)/100);
    var baseE=isBoss?row[2]:Math.round(row[0]*jitter);
    var baseG=isBoss?row[3]:Math.round(row[1]*jitter);
    if(sp&&sp.rare&&!isBoss){baseE=Math.round(baseE*3.8);baseG=Math.round(baseG*2.6);}
    if(sp&&sp.isLastBoss&&sn===8){baseE=Math.round(baseE*1.35);baseG=Math.round(baseG*1.35);}
    return {exp:Math.max(1,Math.round(baseE*eMul)),gold:Math.max(1,Math.round(baseG*gMul))};
  }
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
  function expG(no){return EG[Math.max(1,Math.min(61,Math.floor(+no||1)))]||0;}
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
    if(m.no>=51&&m.no<=60){ml*=1.15;}
    else if(m.no===61){ml*=1.20;}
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
    var diffId=(SL.State&&SL.State.getDifficultyId)?SL.State.getDifficultyId():"normal";
    var mhp=Math.max(1,+(tgt&&tgt.maxHp||20)),_baseMl=(m.no<=1?0.90:(m.no===2?0.98:(m.no===3?1.04:(m.no===4?1.10:1.18)))),ml=(diffId==="easy"?Math.min(1.00,_baseMl):_baseMl),mf=0,ns=[];
    if(m.isBoss&&diffId!=="easy"&&!(tgt&&tgt._defending)&&gap>=-6){mf=Math.max(mf,Math.ceil(mhp*0.10));}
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
    if(m.no>=51&&m.no<=60&&gap<=0){ml*=0.90;}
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
      var isExtStage=!!(sp&&sp.stageNo>=12);
      var sm=isExtStage?getHighStageMult(m.no):SM[m.no];
      var isSpecialMetal=!!(sp&&(sp.rare||sp.isMetal));
      if(sm){
        if(!isSpecialMetal){
          e.hp=Math.max(12,Math.round(e.hp*sm[0]));e.maxHp=e.hp;
          e.def=Math.max(3,Math.round(e.def*sm[2]));
        }
        e.atk=Math.max(5,Math.round(e.atk*sm[1]));
        e.wis=Math.max(5,Math.round((e.wis||e.atk)*sm[1]));
      }
      if(m.isBoss&&!isSpecialMetal){
        e.hp=Math.max(e.hp,Math.round(e.hp*1.32));e.maxHp=e.hp;
        e.atk=Math.max(e.atk,Math.round(e.atk*1.16));
        e.def=Math.max(e.def,Math.round(e.def*1.14));
        e.wis=Math.max(e.wis||e.atk,Math.round((e.wis||e.atk)*1.16));
        e.spd=Math.max(e.spd||8,Math.round((e.spd||8)*1.08));
      }
      var rw=calcDqReward(sp,m.no,m.isBoss);
      e.exp=rw.exp;e.gold=rw.gold;
      return e;
    };
  }
  wrapCreateEnemy();
    // --- DQ準拠 仲間加入率（1/2〜1/256＋既所持1/2減衰・最大3体） ---
  function countOwnedSpecies(speciesId) {
    if (!speciesId) return 0;
    var s = st();
    if (!s) return 0;
    var all = [].concat(s.party || [], s.wagon || []);
    var cnt = 0;
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].speciesId === speciesId) cnt++;
    }
    return cnt;
  }

  function getDqBaseRecruitDenom(sp) {
    if (!sp) return 0;
    if (sp.isBoss || sp.isLastBoss || sp.isSuperBoss || sp.recruitRate === 0) return 0;
    if (sp.isMetal || sp.id === "metal_hagure" || sp.id === "metal_king") return 256;
    if (sp.rare) return 64;
    var m = getMeta(null, sp);
    var sn = Math.max(1, Math.min(61, Math.floor(+(sp.stageNo || m.no || 1))));
    var orig = Number(sp.recruitRate || 0);
    // ステージ帯＋個体の個性に応じて DQ5準拠の分母 (4/8/16/32/64/128) を割り当て
    if (sn <= 1) return orig >= 0.42 ? 4 : 8;
    if (sn <= 2) return orig >= 0.34 ? 4 : 8;
    if (sn <= 4) return orig >= 0.27 ? 8 : 16;
    if (sn <= 7) return orig >= 0.24 ? 16 : 32;
    if (sn <= 11) return orig >= 0.20 ? 32 : 64;
    if (sn <= 15) return 64;
    return 128;
  }

  function calcRecruitRate(sp, opts) {
    var o = opts || {};
    var baseDenom = getDqBaseRecruitDenom(sp);
    if (!baseDenom) return { rate: 0, denom: 0, owned: 0, canRecruit: false };
    var owned = countOwnedSpecies(sp.id);
    if (owned >= 3) return { rate: 0, denom: 0, owned: owned, canRecruit: false };
    // DQ5準拠: 2匹目は確率1/2、3匹目は確率1/4（分母2倍・4倍）
    var denom = baseDenom * (owned === 0 ? 1 : (owned === 1 ? 2 : 4));
    var rate = 1 / denom;
    // ひらめき正解による学習ボーナス（DQ希少感を保ちつつ最大1.5倍）
    var sparkB = Number(o.sparkBonus || 0);
    if (sparkB > 0) {
      var mult = 1 + Math.min(0.5, sparkB * 1.1);
      rate *= mult;
    }
    // 難易度「やさしい」の緩やかな緩和（最大1.25倍）
    var diffB = Number(o.diffBonus || 0);
    if (diffB > 0) rate *= (1 + Math.min(0.25, diffB * 1.5));
    var synRec = (SL.StudySynergy && SL.StudySynergy.getRpgRecruitMult) ? Number(SL.StudySynergy.getRpgRecruitMult() || 1) : 1;
    if (synRec > 1) rate *= synRec;
    // 上限ガード（メタル系は最大 1/128、通常種は最大 1/2）
    var cap = (sp.isMetal || sp.id === "metal_hagure" || sp.id === "metal_king") ? (1 / 128) : 0.5;
    rate = Math.min(cap, Math.max(0, rate));
    return { rate: rate, denom: Math.round(1 / Math.max(rate, 1 / 1024)), baseDenom: baseDenom, owned: owned, canRecruit: true };
  }

  // --- DQ準拠 逃走確率（1回目50% → 2回目50% → 3回目75% → 4回目以降100%、格下確定、ボス不可） ---
  var DQ_ESCAPE_CURVE = [0.50, 0.50, 0.75, 1.00];

  function calcEscapeResult(enemy, attemptNo, party) {
    if (!enemy) return { canRun: true, chance: 1.0, guaranteed: true, reason: "no_enemy" };
    if (enemy.isBoss || enemy.isSuperBoss || enemy.isLastBoss) {
      return { canRun: false, chance: 0, guaranteed: false, reason: "boss" };
    }
    var att = Math.max(1, Math.floor(Number(attemptNo) || 1));
    var sp = enemy.species || enemy;
    var isMetal = !!(sp.isMetal || sp.id === "metal_hagure" || sp.id === "metal_king");
    var m = getMeta(enemy);
    var lv = hLv();
    // 格下確定逃走（主人公Lvが敵推奨Lv+5以上、銀星獣系除く）
    if (!isMetal && lv >= (m.reqLv || 1) + 5) {
      return { canRun: true, chance: 1.0, guaranteed: true, reason: "overleveled", attempt: att };
    }
    // 4回目以降はDQ準拠で100%確定
    if (att >= 4) {
      return { canRun: true, chance: 1.0, guaranteed: true, reason: "fourth_try", attempt: att };
    }
    var baseChance = DQ_ESCAPE_CURVE[att - 1] || 0.50;
    // 格上すぎる場合は1・2回目のみわずかに低下（最低35%）、3回目75%・4回目100%は維持
    var gap = (m.reqLv || 1) - lv;
    if (gap >= 3 && att <= 2) baseChance = Math.max(0.35, baseChance - 0.12);
    return { canRun: true, chance: baseChance, guaranteed: false, reason: "dq_table", attempt: att };
  }

  // --- Phase 120: 星火チェイン（連勝フィーバー）・きらめく個体・戦術ボーナス・次目標ナビ ---
  function getChainState(sArg) {
    var s = sArg || st();
    if (!s) return { wins: 0, bestWins: 0, feverCount: 0 };
    if (!s.v120Chain || typeof s.v120Chain !== "object") {
      s.v120Chain = { wins: 0, bestWins: 0, feverCount: 0 };
    }
    return s.v120Chain;
  }

  function getChainBonus(winsArg) {
    var w = Math.max(0, Math.floor(Number(winsArg != null ? winsArg : getChainState().wins) || 0));
    var capW = Math.min(10, w);
    var expMult = +(1 + capW * 0.06).toFixed(2);
    var goldMult = +(1 + capW * 0.05).toFixed(2);
    var critBonus = +(capW * 0.012).toFixed(4);
    var dropBonus = +(capW * 0.018).toFixed(4);
    var tierName = w >= 10 ? "🌟極光フィーバー" : (w >= 5 ? "🔥星火フィーバー" : (w >= 2 ? "✨星火チェイン" : ""));
    return { wins: w, expMult: expMult, goldMult: goldMult, critBonus: critBonus, dropBonus: dropBonus, tierName: tierName };
  }

  function resetChain(sArg) {
    var cs = getChainState(sArg);
    var prev = cs.wins || 0;
    cs.wins = 0;
    return prev;
  }

  function applyShinyVariant(e, opts) {
    if (!e || e._v120ShinyChecked) return false;
    e._v120ShinyChecked = true;
    var sp = e.species || e;
    if (e.isBoss || e.isSuperBoss || e.isLastBoss || (sp && (sp.isMetal || sp.rare))) return false;
    var o = opts || {};
    var chance = typeof o.chance === "number" ? o.chance : 0.12;
    var hit = o.forceShiny === true ? true : (o.forceShiny === false ? false : (Math.random() < chance));
    if (!hit) return false;
    e._isShiny = true;
    e._baseName = "✨きらめく" + (e._baseName || e.name || "モンスター");
    e.name = e._baseName;
    e.maxHp = Math.max(10, Math.round((e.maxHp || e.hp || 12) * 1.18));
    e.hp = e.maxHp;
    e.atk = Math.max(4, Math.round((e.atk || 5) * 1.05));
    e.exp = Math.max(2, Math.round((e.exp || 3) * 2.0));
    e.gold = Math.max(2, Math.round((e.gold || 5) * 2.2));
    e._shinyDropBoost = 0.35;
    return true;
  }

  var EARLY_SHOP_GOALS = [
    { name: "旅人の服", type: "armor", price: 80, score: 7 },
    { name: "青銅の剣", type: "weapon", price: 90, score: 8 },
    { name: "知恵のタクト", type: "weapon", price: 140, score: 16 },
    { name: "学者のローブ", type: "armor", price: 160, score: 18 },
    { name: "鋼の剣", type: "weapon", price: 240, score: 16 },
    { name: "鉄の胸当て", type: "armor", price: 260, score: 16 },
    { name: "目覚めの頭巾", type: "armor", price: 260, score: 15 },
    { name: "フレイムエッジ", type: "weapon", price: 420, score: 23 },
    { name: "絶縁の雷マント", type: "armor", price: 620, score: 24 },
    { name: "サンダーランス", type: "weapon", price: 980, score: 38 },
    { name: "浄星の聖衣", type: "armor", price: 1650, score: 40 },
    { name: "星守護のティアラ鎧", type: "armor", price: 3600, score: 56 }
  ];

  function buildNextGoalHint(s, gainExp, gainGold) {
    if (!s || !Array.isArray(s.party) || !s.party[0]) return "";
    var h = s.party[0];
    var parts = [];
    var remExp = Math.max(0, Math.ceil(Number(h.nextExp || 20) - Number(h.exp || 0)));
    if (remExp > 0 && Number(h.lv || 1) < ((SL.V14Exp && SL.V14Exp.MAX_LV) || 1000)) {
      var estFights = Math.max(1, Math.ceil(remExp / Math.max(1, gainExp || 1)));
      if (estFights <= 6) {
        parts.push("🎯 次Lv." + (Number(h.lv || 1) + 1) + "まであと " + remExp + " EXP（約" + estFights + "戦！）");
      } else {
        parts.push("🎯 次Lv." + (Number(h.lv || 1) + 1) + "まであと " + remExp + " EXP");
      }
    }
    var curG = Number(s.gold || 0);
    if (Number(h.lv || 1) <= 25 && gainGold > 0) {
      var curW = iSc(h.weapon), curA = iSc(h.armor);
      for (var gi = 0; gi < EARLY_SHOP_GOALS.length; gi++) {
        var g = EARLY_SHOP_GOALS[gi];
        var ownedScore = g.type === "weapon" ? curW : curA;
        if (ownedScore >= g.score || inBag(g.name)) continue;
        var needG = g.price - curG;
        if (needG > 0 && needG <= Math.max(45, gainGold * 4)) {
          parts.push("🛒 あと" + needG + "Gで『" + g.name + "』が買える！");
          break;
        } else if (needG <= 0 && curG < g.price + 60) {
          parts.push("🛒 町で『" + g.name + "』が買えるぞ！");
          break;
        }
      }
    }
    if (SL.V19ExploreGrowth && typeof SL.V19ExploreGrowth.getUpcomingSkills === "function" && SL.DQCatalog && SL.DQCatalog.EXTRA_SKILLS) {
      var upSk = SL.V19ExploreGrowth.getUpcomingSkills(h, 1);
      if (upSk && upSk[0] && upSk[0].remainLv <= 2) {
        parts.push("✨ あと" + upSk[0].remainLv + "Lvで『" + upSk[0].name + "』習得！");
      }
    }
    return parts.join(" ／ ");
  }

  function calcVictoryFlowBonus(sArg, ctx) {
    var s = sArg || st();
    var c = ctx || {};
    var baseExp = Math.max(1, Math.floor(Number(c.baseExp) || 1));
    var baseGold = Math.max(0, Math.floor(Number(c.baseGold) || 0));
    var cs = getChainState(s);
    cs.wins = (cs.wins || 0) + 1;
    if (cs.wins > (cs.bestWins || 0)) cs.bestWins = cs.wins;
    if (cs.wins === 5 || cs.wins === 10) cs.feverCount = (cs.feverCount || 0) + 1;

    var cb = getChainBonus(cs.wins);
    var expBonusRate = cb.expMult - 1;
    var goldBonusRate = cb.goldMult - 1;
    var tags = [];
    var clutchHeal = 0;

    if (s && Number(s._v123SpringBlessing || 0) > 0) {
      expBonusRate += 0.25;
      s._v123SpringBlessing = Math.max(0, Number(s._v123SpringBlessing) - 1);
      tags.push("💧 泉の祝福（EXP+25%）");
    }
    if (cs.wins >= 2) {
      tags.push((cb.tierName || "✨星火チェイン") + " " + cs.wins + "連勝（EXP+" + Math.round((cb.expMult - 1) * 100) + "%・会心+" + Math.round(cb.critBonus * 100) + "%）");
    }
    if (!c.tookDamage && !c.isBoss) {
      expBonusRate += 0.20;
      goldBonusRate += 0.10;
      tags.push("✨ ノーダメ完勝（EXP+20%）");
    } else if (c.tookDamage && typeof c.heroHpRatio === "number" && c.heroHpRatio > 0 && c.heroHpRatio <= 0.30) {
      expBonusRate += 0.25;
      goldBonusRate += 0.20;
      var h = s && s.party && s.party[0];
      if (h && h.hp > 0) {
        clutchHeal = Math.max(4, Math.round((h.maxHp || 38) * 0.15));
        h.hp = Math.min(h.maxHp, h.hp + clutchHeal);
      }
      tags.push("⚡ ギリギリ大逆転！（EXP+25%" + (clutchHeal ? "・HP+" + clutchHeal + "回復" : "") + "）");
    }
    if (c.usedHirameki) {
      expBonusRate += 0.15;
      goldBonusRate += 0.10;
      tags.push("💡 ひらめき決着（EXP+15%）");
    }
    if (Number(c.shinyCount || 0) > 0) {
      tags.push("🌟 きらめく個体撃破！（報酬大幅UP）");
    }

    var totalExp = Math.max(baseExp, Math.round(baseExp * (1 + expBonusRate)));
    var totalGold = Math.max(baseGold, Math.round(baseGold * (1 + goldBonusRate)));
    var dropBonus = cb.dropBonus + (Number(c.shinyCount || 0) > 0 ? 0.35 : 0);
    return {
      exp: totalExp,
      gold: totalGold,
      bonusExp: totalExp - baseExp,
      bonusGold: totalGold - baseGold,
      chainWins: cs.wins,
      bestWins: cs.bestWins,
      critBonus: cb.critBonus,
      dropBonus: Math.min(0.60, dropBonus),
      clutchHeal: clutchHeal,
      tags: tags,
      nextGoalHint: buildNextGoalHint(s, totalExp, totalGold)
    };
  }

  SL.V14Balance={_ready:true,SM:SM,DQ_STAGE_CURVE:DQ_STAGE_CURVE,DQ_ESCAPE_CURVE:DQ_ESCAPE_CURVE,calcDqReward:calcDqReward,calcRecruitRate:calcRecruitRate,getDqBaseRecruitDenom:getDqBaseRecruitDenom,calcEscapeResult:calcEscapeResult,getMeta:getMeta,heroLv:hLv,unitGearScore:gSc,expectedGear:expG,gearRatio:gRat,
    hasPartyEquip:hasEq,adjustPlayerDmg:adjustPlayerDmg,guardEnemyHp:guardEnemyHp,
    adjustEnemyDmg:adjustEnemyDmg,battleBanner:battleBanner,wrapCreateEnemy:wrapCreateEnemy,
    getChainState:getChainState,getChainBonus:getChainBonus,resetChain:resetChain,
    applyShinyVariant:applyShinyVariant,calcVictoryFlowBonus:calcVictoryFlowBonus,buildNextGoalHint:buildNextGoalHint};
})();
