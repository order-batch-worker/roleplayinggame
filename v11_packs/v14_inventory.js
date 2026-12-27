/* v14_inventory.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Inv&&SL.V14Inv._ready)return;
  var curPocket="all",curSort="default",selName="",tgtIdx=0;
  var POCKETS=[
    {id:"all",icon:"📦",label:"すべて"},
    {id:"heal",icon:"💊",label:"かいふく"},
    {id:"weapon",icon:"⚔️",label:"ぶき"},
    {id:"armor",icon:"🛡️",label:"ぼうぐ"},
    {id:"buff",icon:"🌱",label:"強化"},
    {id:"key",icon:"🔑",label:"たいせつ"}
  ];
  var SORTS=[
    {id:"default",label:"入手順"},{id:"power",label:"強さ順"},
    {id:"qty",label:"個数順"},{id:"name",label:"名前順"}
  ];
  function esc(s){
    return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
      .replace(/>/g,"&gt;").replace(/\x22/g,"&quot;");
  }
  function getDefs(){return (SL.State&&SL.State.ITEM_DEFS)||{};}
  function getSt(){return (SL.State&&SL.State.get)?SL.State.get():null;}
  function se(k){try{SL.Audio&&SL.Audio.playSE&&SL.Audio.playSE(k);}catch(err){void err;}}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch(err){void err;}}
  function catOf(d){
    if(!d)return "buff";
    var t=d.type;
    if(t==="heal_hp"||t==="heal_all_hp"||t==="heal_mp"||t==="revive"||t==="revive_all"||t==="elixir_all"||t==="cure_poison"||t==="cure_poison_all"||t==="cure_status_all")return "heal";
    if(t==="weapon"||t==="armor"||t==="key")return t;
    return "buff";
  }
  function iconOf(n,d){
    if(!d)return "🎒";
    if(d.type==="cure_poison"||d.type==="cure_poison_all")return "🧪";
    if(d.type==="cure_status"||d.type==="cure_status_all")return "✨";
    if(d.type==="heal_hp")return "🌿";
    if(d.type==="heal_mp")return "💧";
    if(d.type==="revive"||d.type==="revive_all")return "🍃";
    if(d.type==="heal_all_hp")return "💚";
    if(d.type==="elixir_all")return "🧪";
    if(d.type==="item_dmg")return "💣";
    if(d.type==="buff_wis")return "🌱";
    if(d.type==="exp_candy")return "🍬";
    if(d.type==="level_up_candy")return "🌟";
    if(d.type==="weapon")return /杖|タクト/.test(n)?"🪄":"⚔️";
    if(d.type==="armor")return n.indexOf("鎧")!==-1?"🛡️":"🧥";
    if(d.type==="key")return n.indexOf("オーブ")!==-1?"🔮":(n.indexOf("王冠")!==-1?"👑":"🔑");
    return "📦";
  }
  function scoreOf(d){
    if(!d)return 0;
    if(d.type==="weapon"||d.type==="armor"){
      return Number(d.atk||0)+Number(d.def||0)+Number(d.wis||0);
    }
    return Number(d.power||0);
  }
  function reqStageTag(n){
    var ls=SL.V14_STAGE_LIST||[];
    for(var i=0;i<ls.length;i++)if(ls[i]&&ls[i].reqEq===n)return "S"+ls[i].no+"必須";
    return "";
  }
  function curStageInfo(st){
    return st&&st.mapId&&SL.V14Stages&&SL.V14Stages.getByMap?SL.V14Stages.getByMap(st.mapId):null;
  }
  function injectCss(){
    if(document.getElementById("v14-inv-css"))return;
    var s=document.createElement("style");s.id="v14-inv-css";
    s.textContent=[
      ".pkb-wrap{display:flex;flex-direction:column;gap:7px;font-size:12px;color:#e2e8f0}",
      ".pkb-party{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:5px}",
      ".pkb-mem{background:rgba(15,23,42,.9);border:2px solid #334155;border-radius:10px;",
      "padding:5px 6px;cursor:pointer;text-align:left;color:#e2e8f0}",
      ".pkb-mem.sel{border-color:#facc15;background:#1e293b;box-shadow:0 0 0 2px rgba(250,204,21,.22)}",
      ".pkb-mem.dead{opacity:.55;border-color:#ef4444}",
      ".pkb-mh{display:flex;justify-content:space-between;font-weight:700;font-size:11px}",
      ".pkb-bar{height:4px;border-radius:99px;background:#0f172a;overflow:hidden;margin:2px 0}",
      ".pkb-bar i{display:block;height:100%}",
      ".pkb-eqrow{font-size:9.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".pkb-tabs{display:flex;flex-wrap:wrap;gap:4px}",
      ".pkb-tab{flex:1 1 auto;min-width:58px;padding:5px;border-radius:9px;border:1.5px solid #334155;",
      "background:#0f172a;color:#cbd5e1;font-size:10.5px;font-weight:700;cursor:pointer;",
      "display:flex;align-items:center;justify-content:center;gap:3px}",
      ".pkb-tab.act{background:linear-gradient(180deg,#1e3a8a,#1d4ed8);border-color:#facc15;color:#fff}",
      ".pkb-cnt{font-size:9px;padding:0 4px;border-radius:99px;background:rgba(2,6,23,.65);color:#fde68a}",
      ".pkb-bar2{display:flex;justify-content:space-between;align-items:center;gap:6px;",
      "flex-wrap:wrap;font-size:10.5px;color:#93c5fd}",
      ".pkb-main{display:grid;grid-template-columns:1.15fr 1fr;gap:8px;align-items:start}",
      "@media(max-width:600px){.pkb-main{grid-template-columns:1fr}}",
      ".pkb-list{max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;",
      "padding:4px;background:rgba(2,6,23,.55);border:1.5px solid #334155;border-radius:10px}",
      ".pkb-row{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;width:100%;",
      "border:1.5px solid transparent;background:rgba(30,41,59,.75);color:#f1f5f9;cursor:pointer;text-align:left}",
      ".pkb-row:hover{border-color:#60a5fa}",
      ".pkb-row.sel{background:linear-gradient(90deg,rgba(234,179,8,.25),rgba(59,130,246,.22));border-color:#facc15}",
      ".pkb-ico{font-size:16px;width:22px;text-align:center;flex-shrink:0}",
      ".pkb-nm{flex:1;min-width:0;font-weight:700;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".pkb-req{font-size:9px;padding:1px 4px;border-radius:5px;background:#dc2626;color:#fff;margin-left:4px}",
      ".pkb-qty{font-size:11px;font-weight:700;color:#fde047;flex-shrink:0}",
      ".pkb-det{background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #475569;",
      "border-radius:12px;padding:9px;display:flex;flex-direction:column;gap:7px}",
      ".pkb-dh{display:flex;align-items:center;gap:8px}",
      ".pkb-dico{font-size:26px;width:42px;height:42px;border-radius:10px;background:#020617;",
      "border:1.5px solid #64748b;display:flex;align-items:center;justify-content:center}",
      ".pkb-desc{background:rgba(2,6,23,.55);border-radius:8px;padding:7px;font-size:11px;line-height:1.45;min-height:36px}",
      ".pkb-diff{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font-size:10.5px}",
      ".pkb-dc{background:rgba(15,23,42,.8);border:1px solid #334155;border-radius:7px;padding:4px;text-align:center}",
      ".pkb-up{color:#4ade80;font-weight:700}.pkb-dn{color:#f87171;font-weight:700}.pkb-eq{color:#94a3b8}",
      ".pkb-acts{display:flex;gap:5px;flex-wrap:wrap}",
      ".pkb-btn{flex:1;padding:7px 8px;border-radius:8px;border:1.5px solid #64748b;",
      "background:#1e293b;color:#f8fafc;font-weight:700;font-size:11.5px;cursor:pointer}",
      ".pkb-btn.pri{background:linear-gradient(180deg,#2563eb,#1d4ed8);border-color:#93c5fd}",
      ".pkb-btn.gold{background:linear-gradient(180deg,#ca8a04,#a16207);border-color:#fde047}",
      ".pkb-btn.sub{flex:0 0 auto;padding:3px 7px;font-size:10px}",
      ".pkb-gear{font-size:10px;padding:5px 7px;border-radius:7px;background:rgba(15,23,42,.75);",
      "border:1px solid #334155;display:flex;flex-wrap:wrap;align-items:center;gap:5px}"
    ].join("");
    document.head.appendChild(s);
  }
  function statDiff(u,d,defs){
    var cur=SL.State.getEffectiveStats(u);
    if(!d||(d.type!=="weapon"&&d.type!=="armor"))return null;
    var old=u[d.type]&&defs[u[d.type]]?defs[u[d.type]]:{atk:0,def:0,wis:0};
    var da=Number(d.atk||0)-Number(old.atk||0);
    var dd=Number(d.def||0)-Number(old.def||0);
    var dw=Number(d.wis||0)-Number(old.wis||0);
    return {atk:[cur.atk,cur.atk+da,da],def:[cur.def,cur.def+dd,dd],wis:[cur.wis,cur.wis+dw,dw]};
  }
  function diffCell(lbl,t){
    var d=t[2],cls=d>0?"pkb-up":(d<0?"pkb-dn":"pkb-eq");
    var s=d>0?"(+"+d+")":(d<0?"("+d+")":"(±0)");
    return '<div class="pkb-dc"><div style="color:#94a3b8;font-size:9.5px;">'+lbl+'</div>'+
      '<div>'+t[0]+'→<span class="'+cls+'">'+t[1]+'</span></div>'+
      '<div class="'+cls+'" style="font-size:9.5px;">'+s+'</div></div>';
  }
  function unequipSlot(u,slot){
    if(!u||!u[slot])return false;
    var old=u[slot];u[slot]=null;
    SL.State.addItem(old,1);SL.State.markDirty();
    se("cancel");toast(u.name+" は "+old+" を はずした！");
    return true;
  }
  function autoBestEquip(st,u){
    var defs=getDefs(),si=curStageInfo(st),reqEq=si&&si.reqEq||"",changed=[];
    var slots=["weapon","armor"];
    for(var s=0;s<slots.length;s++){
      var slot=slots[s],curNm=u[slot];
      var curSc=curNm&&defs[curNm]?scoreOf(defs[curNm]):-1;
      var bestNm="",bestSc=curSc,curReq=!!(reqEq&&curNm===reqEq);
      for(var i=0;i<st.items.length;i++){
        var it=st.items[i],d=it&&defs[it.name];
        if(!it||it.qty<=0||!d||d.type!==slot)continue;
        if(reqEq&&it.name===reqEq){bestNm=it.name;bestSc=999999;break;}
        if(curReq)continue;
        var sc=scoreOf(d);
        if(sc>bestSc){bestSc=sc;bestNm=it.name;}
      }
      if(bestNm&&bestNm!==curNm&&SL.State.equipItem(u,bestNm))changed.push(bestNm);
    }
    if(changed.length){
      se("confirm");toast(u.name+" に "+changed.join("・")+" を そうび！");
    }else{
      se("cursor");toast(u.name+" は すでに最強そうびです！");
    }
    return changed;
  }
  function useFieldItem(st,u,name){
    var d=getDefs()[name];
    if(!d||!d.usableField)return false;
    if(d.type==="heal_hp"){
      if(u.hp<=0){se("wrong");toast("たおれた仲間には めぶきの葉 を使おう！");return false;}
      if(u.hp>=u.maxHp){se("wrong");toast(u.name+" のHPは まんたんだ！");return false;}
      if(!SL.State.consumeItem(name))return false;
      u.hp=Math.min(u.maxHp,u.hp+Number(d.power||35));
      se("heal");toast(u.name+" のHPが "+d.power+" 回復！");
    }else if(d.type==="heal_mp"){
      if(u.mp>=u.maxMp){se("wrong");toast(u.name+" のMPは まんたんだ！");return false;}
      if(!SL.State.consumeItem(name))return false;
      u.mp=Math.min(u.maxMp,u.mp+Number(d.power||25));
      se("heal");toast(u.name+" のMPが "+d.power+" 回復！");
    }else if(d.type==="heal_all_hp"){
      var anyNeed=st.party.some(function(m){return m&&m.hp>0&&m.hp<m.maxHp;});
      if(!anyNeed){se("wrong");toast("生きている仲間は全員HPまんたんだ！");return false;}
      if(!SL.State.consumeItem(name))return false;
      var hpA=Number(d.power||85);
      st.party.forEach(function(m){if(m&&m.hp>0)m.hp=Math.min(m.maxHp,m.hp+hpA);});
      se("heal");toast("生きている味方全員のHPが回復した！");
    }else if(d.type==="cure_poison"){
      if(u.hp<=0){se("wrong");toast("たおれた仲間には めぶきの葉 を使おう！");return false;}
      if(!u._poisoned&&u.hp>=u.maxHp){se("wrong");toast(u.name+" は 毒におかされていない！");return false;}
      if(!SL.State.consumeItem(name))return false;
      if(SL.V19PoisonChain&&SL.V19PoisonChain.cureUnitPoison)SL.V19PoisonChain.cureUnitPoison(u,Number(d.power||10));
      else{u._poisoned=false;u._poisonHeavy=false;u.hp=Math.min(u.maxHp,u.hp+Number(d.power||10));se("heal");}
      toast("🧪 "+u.name+" の毒がすっきり消えた！");
    }else if(d.type==="cure_poison_all"){
      var anyP=st.party.some(function(m){return m&&m.hp>0&&(m._poisoned||m.hp<m.maxHp);});
      if(!anyP){se("wrong");toast("毒やダメージを受けている仲間はいない！");return false;}
      if(!SL.State.consumeItem(name))return false;
      if(SL.V19PoisonChain&&SL.V19PoisonChain.curePartyPoison)SL.V19PoisonChain.curePartyPoison(st,{healHp:Number(d.power||45)});
      else{st.party.forEach(function(m){if(m&&m.hp>0){m._poisoned=false;m._poisonHeavy=false;m.hp=Math.min(m.maxHp,m.hp+Number(d.power||45));}});se("heal");}
      toast("💧 味方全員の毒が浄化されHPも回復した！");
    }else if(d.type==="cure_status_all"){
      var anyS=st.party.some(function(m){return m&&m.hp>0&&(m._poisoned||(SL.V19StatusTactics&&SL.V19StatusTactics.hasAnyStatus(m,true))||m.hp<m.maxHp);});
      if(!anyS){se("wrong");toast("状態異常やダメージを受けている仲間はいない！");return false;}
      if(!SL.State.consumeItem(name))return false;
      if(SL.V19StatusTactics&&SL.V19StatusTactics.curePartyStatus)SL.V19StatusTactics.curePartyStatus(st,{kinds:"all",healHp:Number(d.power||60)});
      else{st.party.forEach(function(m){if(m&&m.hp>0){m._poisoned=false;m.hp=Math.min(m.maxHp,m.hp+Number(d.power||60));}});se("heal");}
      toast("✨ 味方全員の状態異常と毒が浄化されHPも回復した！");
    }else if(d.type==="revive"){
      if(u.hp>0){se("wrong");toast(u.name+" は たおれていない！");return false;}
      if(!SL.State.consumeItem(name))return false;
      u.hp=u.maxHp;if(SL.EventFX&&SL.EventFX.playRevive)SL.EventFX.playRevive({name:u.name});else se("revive");toast(u.name+" が いきかえった！");
    }else if(d.type==="revive_all"){
      var deadList=st.party.filter(function(m){return m&&m.hp<=0;});
      if(!deadList.length){se("wrong");toast("たおれている仲間はいない！");return false;}
      if(!SL.State.consumeItem(name))return false;
      deadList.forEach(function(m){m.hp=Math.max(1,Math.floor(m.maxHp*0.6));});
      if(SL.EventFX&&SL.EventFX.playRevive)SL.EventFX.playRevive({label:"🌟 倒れていた仲間全員が いきかえった！"});else se("revive");toast("倒れていた仲間全員が いきかえった！");
    }else if(d.type==="elixir_all"){
      var need=false,i;
      for(i=0;i<st.party.length;i++){
        var m=st.party[i];
        if(m&&m.hp>0&&(m.hp<m.maxHp||m.mp<m.maxMp))need=true;
      }
      if(!need){se("wrong");toast("全員 HP・MP まんたんだ！");return false;}
      if(!SL.State.consumeItem(name))return false;
      var pw=Number(d.power||140);
      for(i=0;i<st.party.length;i++){
        var mm=st.party[i];
        if(mm&&mm.hp>0){
          mm.hp=Math.min(mm.maxHp,mm.hp+pw);
          mm.mp=Math.min(mm.maxMp,mm.mp+pw);
        }
      }
      se("heal");toast("全員のHP・MPが大きく回復した！");
    }else if(d.type==="buff_wis"){
      if(!SL.State.consumeItem(name))return false;
      var bw=Number(d.power||2);
      u.wis=(u.wis||5)+bw;
      se("fanfare");toast(u.name+" の ちえ が 永久に +"+bw+"！");
    }else if(d.type==="exp_candy"||d.type==="level_up_candy"){
      var maxLv=(SL.V14Exp&&SL.V14Exp.MAX_LV)||1000;
      if(Number(u.lv||1)>=maxLv){se("wrong");toast(u.name+" は すでに Lv."+maxLv+" MAXだ！");return false;}
      if(!SL.State.consumeItem(name))return false;
      var gain=d.type==="level_up_candy"?Math.max(1,Math.ceil(Number(u.nextExp||20)-Number(u.exp||0))):Math.max(1,Number(d.power||150));
      var lMsgs=(SL.State&&SL.State.grantExpToUnit)?SL.State.grantExpToUnit(u,gain):[];
      se(lMsgs.length?"fanfare":"correct");
      toast(lMsgs.length?lMsgs[0]:(u.name+" は 経験値 +"+gain+" を得た！"));
    }else return false;
    SL.State.markDirty();
    if(SL.UI&&SL.UI.updateHUD)SL.UI.updateHUD();
    return true;
  }
  function bindAll(root,sel,fn){
    var ns=root.querySelectorAll(sel);
    for(var i=0;i<ns.length;i++){
      (function(el){el.onclick=function(){fn(el);};})(ns[i]);
    }
  }
  function buildDetailHtml(selItem,tu,defs){
    if(!selItem){
      return '<div style="color:#94a3b8;padding:12px;">どうぐを選ぶと説明が表示されます。</div>';
    }
    var sd=defs[selItem.name],srq=reqStageTag(selItem.name),cat=catOf(sd);
    var cMap={heal:"かいふく",weapon:"ぶき",armor:"ぼうぐ",buff:"強化",key:"たいせつなもの"};
    var cLbl=cMap[cat]||"どうぐ";
    var h='<div class="pkb-dh"><div class="pkb-dico">'+iconOf(selItem.name,sd)+'</div><div>'+
      '<div style="font-weight:700;font-size:13.5px;color:#fde68a;">'+esc(selItem.name)+
      (srq?'<span class="pkb-req">'+srq+'</span>':'')+'</div>'+
      '<div style="font-size:10.5px;color:#93c5fd;">'+cLbl+' ／ ×'+selItem.qty+
      (sd&&sd.price>0?' ／ '+sd.price+'G':'')+'</div></div></div>'+
      '<div class="pkb-desc">'+esc((sd&&sd.desc)||selItem.desc||"冒険に役立つどうぐ。")+'</div>';
    var dfv=tu?statDiff(tu,sd,defs):null;
    if(dfv){
      h+='<div style="font-size:10px;color:#cbd5e1;">'+esc(tu.name)+' 装備時の変化：</div>'+
        '<div class="pkb-diff">'+diffCell("こうげき",dfv.atk)+
        diffCell("しゅび",dfv.def)+diffCell("ちえ",dfv.wis)+'</div>';
    }
    h+='<div class="pkb-acts">';
    if(sd&&(sd.type==="weapon"||sd.type==="armor")){
      h+='<button type="button" class="pkb-btn pri" id="pkb-eq">⚔ '+
        esc(tu.name)+' にそうび</button>';
    }else if(sd&&sd.usableField){
      var ul=sd.type==="elixir_all"?"全員に つかう":(esc(tu.name)+" に つかう");
      h+='<button type="button" class="pkb-btn pri" id="pkb-use">✨ '+ul+'</button>';
    }else{
      h+='<div style="font-size:10.5px;color:#94a3b8;">※ 持っているだけで役立つ大切な品</div>';
    }
    return h+'</div>';
  }
  function renderBag(mb,mt){
    var st=getSt();if(!st||!mb)return false;
    injectCss();
    var defs=getDefs(),all=[],i,u,it,pk,sr;
    for(i=0;i<(st.items||[]).length;i++)if(st.items[i]&&st.items[i].qty>0)all.push(st.items[i]);
    if(tgtIdx>=st.party.length||tgtIdx<0)tgtIdx=0;
    var tu=st.party[tgtIdx];
    if(mt)mt.textContent="🎒 バッグ（ポケット分類）";
    var cnt={all:all.length,heal:0,weapon:0,armor:0,buff:0,key:0},list=[];
    for(i=0;i<all.length;i++){
      var c=catOf(defs[all[i].name]);cnt[c]++;
      if(curPocket==="all"||c===curPocket)list.push(all[i]);
    }
    if(curSort==="power")list.sort(function(a,b){return scoreOf(defs[b.name])-scoreOf(defs[a.name]);});
    else if(curSort==="qty")list.sort(function(a,b){return b.qty-a.qty;});
    else if(curSort==="name")list.sort(function(a,b){return String(a.name).localeCompare(String(b.name),"ja");});
    var sel=null;
    for(i=0;i<list.length;i++)if(list[i].name===selName){sel=list[i];break;}
    if(!sel&&list.length){sel=list[0];selName=sel.name;}
    while(mb.firstChild)mb.removeChild(mb.firstChild);
    var mkBg=function(tag,props,text){
      var el=document.createElement(tag);
      if(props){
        for(var k in props){
          if(!Object.prototype.hasOwnProperty.call(props,k))continue;
          if(k==="style"&&el.style)el.style.cssText=props[k];
          else if(k==="className")el.className=props[k];
          else el.setAttribute(k,String(props[k]));
        }
      }
      if(text!==undefined)el.textContent=String(text);
      return el;
    };
    var mkDiffCell=function(lbl,val){
      var d=mkBg("div",{className:"pkb-dc"});
      d.appendChild(mkBg("span",{style:"font-size:9.5px;color:#94a3b8;"},lbl));
      var col=val>0?"#4ade80":(val<0?"#f87171":"#cbd5e1");
      var txt=val>0?("+"+val):(val<0?String(val):"±0");
      d.appendChild(mkBg("b",{style:"color:"+col+";"},txt));
      return d;
    };
    var wrap=mkBg("div",{className:"pkb-wrap"});
    var partyEl=mkBg("div",{className:"pkb-party"});
    for(i=0;i<st.party.length;i++){
      u=st.party[i];
      var hr=u.maxHp>0?Math.max(0,Math.min(100,Math.round(u.hp*100/u.maxHp))):0;
      var mr=u.maxMp>0?Math.max(0,Math.min(100,Math.round(u.mp*100/u.maxMp))):0;
      var hc=hr<=25?"#ef4444":(hr<=50?"#facc15":"#4ade80");
      var pb=mkBg("button",{type:"button",className:"pkb-mem"+(i===tgtIdx?" sel":"")+(u.hp<=0?" dead":""),"data-pm":i});
      var mh=mkBg("div",{className:"pkb-mh"});
      mh.appendChild(mkBg("span",null,String(u.name||"")));
      mh.appendChild(mkBg("span",{style:"color:#fde68a;"},"Lv."+u.lv));
      pb.appendChild(mh);
      var hb=mkBg("div",{className:"pkb-bar"});
      hb.appendChild(mkBg("i",{style:"width:"+hr+"%;background:"+hc+";"}));
      pb.appendChild(hb);
      var mbBar=mkBg("div",{className:"pkb-bar"});
      mbBar.appendChild(mkBg("i",{style:"width:"+mr+"%;background:#38bdf8;"}));
      pb.appendChild(mbBar);
      pb.appendChild(mkBg("div",{className:"pkb-eqrow"},"⚔ "+String(u.weapon||"なし")));
      pb.appendChild(mkBg("div",{className:"pkb-eqrow"},"🛡 "+String(u.armor||"なし")));
      partyEl.appendChild(pb);
    }
    wrap.appendChild(partyEl);

    var gearEl=mkBg("div",{className:"pkb-gear"});
    if(tu&&SL.V14Balance){
      var si=curStageInfo(st),gs=SL.V14Balance.unitGearScore(tu);
      var eg=SL.V14Balance.expectedGear(si?si.no:1);
      gearEl.appendChild(mkBg("b",null,String(tu.name||"")));
      gearEl.appendChild(document.createTextNode(" 装備:"));
      gearEl.appendChild(mkBg("span",{style:"color:"+(eg<=0||gs>=eg?"#4ade80":"#f87171")+";font-weight:700;"},String(gs)));
      if(eg>0)gearEl.appendChild(document.createTextNode("/推奨"+eg));
    }
    if(tu&&tu.weapon)gearEl.appendChild(mkBg("button",{type:"button",className:"pkb-btn sub","data-un":"weapon"},"武器外す"));
    if(tu&&tu.armor)gearEl.appendChild(mkBg("button",{type:"button",className:"pkb-btn sub","data-un":"armor"},"防具外す"));
    if(tu)gearEl.appendChild(mkBg("button",{type:"button",className:"pkb-btn sub gold",id:"pkb-auto"},"✨最強そうび"));
    wrap.appendChild(gearEl);

    var tabsEl=mkBg("div",{className:"pkb-tabs"});
    for(i=0;i<POCKETS.length;i++){
      pk=POCKETS[i];
      var tb=mkBg("button",{type:"button",className:"pkb-tab"+(curPocket===pk.id?" act":""),"data-pk":pk.id});
      tb.appendChild(document.createTextNode(pk.icon+" "+pk.label));
      tb.appendChild(mkBg("span",{className:"pkb-cnt"},String(cnt[pk.id])));
      tabsEl.appendChild(tb);
    }
    wrap.appendChild(tabsEl);

    var bar2=mkBg("div",{className:"pkb-bar2"});
    var goldSp=mkBg("span");
    goldSp.appendChild(document.createTextNode("所持金 "));
    goldSp.appendChild(mkBg("b",{style:"color:#fde047;"},st.gold+"G"));
    goldSp.appendChild(document.createTextNode(" / "+list.length+"種"));
    bar2.appendChild(goldSp);
    var sortSp=mkBg("span");
    for(i=0;i<SORTS.length;i++){
      sr=SORTS[i];
      sortSp.appendChild(mkBg("button",{type:"button",className:"pkb-btn sub"+(curSort===sr.id?" pri":""),"data-so":sr.id},sr.label));
      sortSp.appendChild(document.createTextNode(" "));
    }
    bar2.appendChild(sortSp);
    wrap.appendChild(bar2);

    var mainEl=mkBg("div",{className:"pkb-main"});
    var listEl=mkBg("div",{className:"pkb-list"});
    if(!list.length){
      listEl.appendChild(mkBg("div",{style:"padding:18px;text-align:center;color:#64748b;"},"からっぽ"));
    }else{
      for(i=0;i<list.length;i++){
        it=list[i];var rq=reqStageTag(it.name);
        var rb=mkBg("button",{type:"button",className:"pkb-row"+(sel&&sel.name===it.name?" sel":""),"data-it":it.name});
        rb.appendChild(mkBg("span",{className:"pkb-ico"},String(iconOf(it.name,defs[it.name])||"")));
        var nmSp=mkBg("span",{className:"pkb-nm"});
        nmSp.appendChild(document.createTextNode(String(it.name||"")));
        if(rq)nmSp.appendChild(mkBg("span",{className:"pkb-req"},String(rq)));
        rb.appendChild(nmSp);
        rb.appendChild(mkBg("span",{className:"pkb-qty"},"×"+it.qty));
        listEl.appendChild(rb);
      }
    }
    mainEl.appendChild(listEl);

    var detEl=mkBg("div",{className:"pkb-det"});
    if(!sel){
      detEl.appendChild(mkBg("div",{style:"color:#94a3b8;padding:12px;"},"どうぐを選ぶと説明が表示されます。"));
    }else{
      var sd=defs[sel.name],srq=reqStageTag(sel.name),cat=catOf(sd);
      var cMap={heal:"かいふく",weapon:"ぶき",armor:"ぼうぐ",buff:"強化",key:"たいせつなもの"};
      var cLbl=cMap[cat]||"どうぐ";
      var dh=mkBg("div",{className:"pkb-dh"});
      dh.appendChild(mkBg("div",{className:"pkb-dico"},String(iconOf(sel.name,sd)||"")));
      var dhInfo=mkBg("div");
      var dhNm=mkBg("div",{style:"font-weight:700;font-size:13.5px;color:#fde68a;"});
      dhNm.appendChild(document.createTextNode(String(sel.name||"")));
      if(srq)dhNm.appendChild(mkBg("span",{className:"pkb-req"},String(srq)));
      dhInfo.appendChild(dhNm);
      dhInfo.appendChild(mkBg("div",{style:"font-size:10.5px;color:#93c5fd;"},cLbl+" ／ ×"+sel.qty+(sd&&sd.price>0?" ／ "+sd.price+"G":"")));
      dh.appendChild(dhInfo);
      detEl.appendChild(dh);
      detEl.appendChild(mkBg("div",{className:"pkb-desc"},String((sd&&sd.desc)||sel.desc||"冒険に役立つどうぐ。")));
      var dfv=tu?statDiff(tu,sd,defs):null;
      if(dfv){
        detEl.appendChild(mkBg("div",{style:"font-size:10px;color:#cbd5e1;"},String(tu.name||"")+" 装備時の変化："));
        var diffRow=mkBg("div",{className:"pkb-diff"});
        diffRow.appendChild(mkDiffCell("こうげき",dfv.atk));
        diffRow.appendChild(mkDiffCell("しゅび",dfv.def));
        diffRow.appendChild(mkDiffCell("ちえ",dfv.wis));
        detEl.appendChild(diffRow);
      }
      var acts=mkBg("div",{className:"pkb-acts"});
      if(sd&&(sd.type==="weapon"||sd.type==="armor")){
        acts.appendChild(mkBg("button",{type:"button",className:"pkb-btn pri",id:"pkb-eq"},"⚔ "+String(tu.name||"")+" にそうび"));
      }else if(sd&&sd.usableField){
        var ul=sd.type==="elixir_all"?"全員に つかう":(String(tu.name||"")+" に つかう");
        acts.appendChild(mkBg("button",{type:"button",className:"pkb-btn pri",id:"pkb-use"},"✨ "+ul));
      }else{
        acts.appendChild(mkBg("div",{style:"font-size:10.5px;color:#94a3b8;"},"※ 持っているだけで役立つ大切な品"));
      }
      detEl.appendChild(acts);
    }
    mainEl.appendChild(detEl);
    wrap.appendChild(mainEl);
    mb.appendChild(wrap);
    var rer=function(){renderBag(mb,mt);};
    var upd=function(){SL.UI&&SL.UI.updateHUD&&SL.UI.updateHUD();};
    bindAll(mb,"[data-pm]",function(b){tgtIdx=+b.getAttribute("data-pm");se("cursor");rer();});
    bindAll(mb,"[data-pk]",function(b){curPocket=b.getAttribute("data-pk");se("cursor");rer();});
    bindAll(mb,"[data-so]",function(b){curSort=b.getAttribute("data-so");se("cursor");rer();});
    bindAll(mb,"[data-it]",function(b){selName=b.getAttribute("data-it");se("cursor");rer();});
    bindAll(mb,"[data-un]",function(b){if(unequipSlot(tu,b.getAttribute("data-un"))){upd();rer();}});
    var ab=mb.querySelector("#pkb-auto");
    if(ab)ab.onclick=function(){autoBestEquip(st,tu);upd();rer();};
    var eb=mb.querySelector("#pkb-eq");
    if(eb&&sel)eb.onclick=function(){
      if(SL.State.equipItem(tu,sel.name)){se("confirm");toast(tu.name+"は"+sel.name+"をそうび！");upd();rer();}
    };
    var ub=mb.querySelector("#pkb-use");
    if(ub&&sel)ub.onclick=function(){if(useFieldItem(st,tu,sel.name))rer();};
    return true;
  }
  if(window.addEventListener){
    window.addEventListener("keydown",function(ev){
      if(!ev||ev.ctrlKey||ev.altKey||ev.metaKey)return;
      var tg=ev.target&&ev.target.tagName;
      if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;
      var k=String(ev.key||"").toLowerCase();
      if((k!=="b"&&k!=="i")||(SL.Battle&&SL.Battle.isActive&&SL.Battle.isActive()))return;
      if(SL.UI&&SL.UI.isBusy&&SL.UI.isBusy())return;
      if(SL.UI&&SL.UI.openMenu){ev.preventDefault();SL.UI.openMenu("bag");}
    });
  }
  SL.V14Inv={_ready:true,renderBag:renderBag,catOf:catOf,iconOf:iconOf,scoreOf:scoreOf,
    statDiff:statDiff,autoBestEquip:autoBestEquip,unequipSlot:unequipSlot,useFieldItem:useFieldItem};
})();
