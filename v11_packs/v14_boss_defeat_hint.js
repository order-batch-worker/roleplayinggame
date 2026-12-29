/* v14_boss_defeat_hint.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14BossHint&&SL.V14BossHint._ready)return;
  var DEF_RE=/全滅|ぜんめつ|力尽き|ちからつき|たおれてしまった|敗北|はいぼく|負けてしまった|まけてしまった|運び込ま|はこびこま/;
  var WIN_RE=/を\s*(?:たおした|倒した)|勝利|しょうり|(?:けいけんち|経験値).{0,8}(?:手に入|かくとく|獲得)|EXP.{0,6}(?:獲得|かくとく|\+)/;
  var ESC_RE=/にげだした|逃げ出した|にげきれた|逃げ切れた/;
  var BID_RE=/^(?:boss_|sboss_|seal_|last_|demon_|omega_)|xeno|demon_lord|super_(?:akashic|arcadia|eureka)/i;
  var cur=null,lastBoss=null,pending=null,lastShown=0,pollId=0,ovObs=null,logObs=null,wasOpen=false;
  function esc(s){
    return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
      .replace(/>/g,"&gt;").replace(/\x22/g,"&quot;");
  }
  function getSt(){return SL.State&&SL.State.get?SL.State.get():null;}
  function getDefs(){return (SL.State&&SL.State.ITEM_DEFS)||{};}
  function se(k){try{SL.Audio&&SL.Audio.playSE&&SL.Audio.playSE(k);}catch (_) { void _; }}
  function isBattleOpen(){
    try{if(SL.Battle&&SL.Battle.isActive&&SL.Battle.isActive())return true;}catch (_) { void _; }
    var el=typeof document!=="undefined"?document.getElementById("battle-overlay"):null;
    if(!el)return false;
    if(el.classList&&el.classList.contains("open"))return true;
    try{var cs=getComputedStyle(el);return !!(cs&&cs.display!=="none"&&cs.visibility!=="hidden");}catch(_){return false;}
  }
  function isBossSpecies(sp){
    if(!sp)return false;
    if(sp.isBoss||sp.isSuperBoss||sp.isLastBoss||sp.boss)return true;
    var id=String(sp.id||sp.speciesId||"");
    if(id&&BID_RE.test(id))return true;
    var ls=SL.V14_STAGE_LIST||[];
    for(var i=0;i<ls.length;i++)if(ls[i]&&id&&(ls[i].bossId===id||ls[i].boss===id))return true;
    if(/【(?:BOSS|ボス|魔王|真ボス)】|★BOSS/i.test(String(sp.name||"")))return true;
    var ec=typeof document!=="undefined"?document.getElementById("enemy-canvas"):null;
    return !!(ec&&ec.classList&&(ec.classList.contains("v14-av-boss")||
      ec.classList.contains("v14-av-super")||ec.classList.contains("v14-av-omega")));
  }
  function stageByMap(mid,sp){
    var si=null;
    try{if(mid&&SL.V14Stages&&SL.V14Stages.getByMap)si=SL.V14Stages.getByMap(mid);}catch (_) { void _; }
    if(!si&&sp){
      var ls=SL.V14_STAGE_LIST||[],id=String(sp.id||""),sn=Number(sp.stageNo||0);
      for(var i=0;i<ls.length;i++){
        var s=ls[i];
        if(s&&((id&&(s.bossId===id||s.boss===id))||(sn>0&&Number(s.no)===sn)))return s;
      }
    }
    return si;
  }
  function scoreOf(d){
    if(!d)return 0;
    return (d.type==="weapon"||d.type==="armor")?(+d.atk||0)+(+d.def||0)+(+d.wis||0):(+d.power||0);
  }
  function makeSnapshot(enemy,mapId){
    var st=getSt();if(!st)return null;
    var mid=mapId||st.mapId||"",si=stageByMap(mid,enemy);
    var party=(st.party||[]).filter(Boolean).map(function(u){
      return {
        name:u.name||"なかま",lv:+u.lv||1,hp:+u.hp||0,maxHp:+u.maxHp||1,
        weapon:u.weapon||null,armor:u.armor||null,
        gs:(SL.V14Balance&&SL.V14Balance.unitGearScore)?(+SL.V14Balance.unitGearScore(u)||0):null
      };
    });
    var items=(st.items||[]).filter(function(x){return x&&x.qty>0;})
      .map(function(x){return {name:x.name,qty:+x.qty||0};});
    return {
      enemy:{
        id:String((enemy&&enemy.id)||""),name:String((enemy&&enemy.name)||"ステージボス"),
        stageNo:+(enemy&&enemy.stageNo)||(si&&+si.no)||0,
        isSuper:!!(enemy&&(enemy.isSuperBoss||enemy.isLastBoss||enemy.id==="boss_st20"))
      },
      mapId:mid,
      stage:si?{
        no:+si.no||0,name:String(si.name||si.title||""),reqEq:String(si.reqEq||""),
        reqLv:+(si.reqLv||si.minLv||si.recLv||si.bossLv||si.lv)||0
      }:null,
      party:party,wagonLen:(st.wagon||[]).length,items:items,gold:+st.gold||0,
      expGear:(si&&si.no&&SL.V14Balance&&SL.V14Balance.expectedGear)?(+SL.V14Balance.expectedGear(si.no)||0):0
    };
  }
  function buildHints(snap){
    var hints=[],defs=getDefs(),p=snap.party||[],hero=p[0]||{name:"主人公",lv:1};
    var si=snap.stage,sno=(si&&si.no)||(snap.enemy&&snap.enemy.stageNo)||0;
    var sumLv=0,minU=hero,i,u,j;
    for(i=0;i<p.length;i++){sumLv+=p[i].lv;if(p[i].lv<minU.lv)minU=p[i];}
    var avgLv=p.length?Math.round(sumLv/p.length):hero.lv;
    var add=function(lvl,ico,t,b){hints.push({lvl:lvl,ico:ico,title:t,body:b});};
    var hasIt=function(nm){return snap.items.some(function(x){return x.name===nm&&x.qty>0;});};
    var reqEq=si&&si.reqEq||"";
    if(reqEq&&!p.some(function(m){return m.weapon===reqEq||m.armor===reqEq;})){
      var own=hasIt(reqEq);
      add("req","🔑",own?"必須そうび「"+reqEq+"」を装備しよう！":"必須そうび「"+reqEq+"」を手に入れよう！",
        own?"バッグにあるよ！Bキー（MENU→どうぐ）から装備して挑もう。"
          :"このボスには必須の装備だよ。ショップや宝箱を探してみよう！");
    }
    var recLv=(si&&si.reqLv)||0;
    if(!recLv&&sno>0&&SL.V14Balance){
      var fn=SL.V14Balance.expectedLv||SL.V14Balance.requiredLv||SL.V14Balance.reqLv;
      if(typeof fn==="function")recLv=+fn(sno)||0;
    }
    var addLv=false;
    if(recLv>0&&avgLv<recLv){
      add("imp","⬆️","もっとレベルを上げよう！（目安 Lv."+recLv+" 以上）",
        "平均 Lv."+avgLv+"（先頭 Lv."+hero.lv+"）。まわりの敵と戦ってEXPをためよう！");
      addLv=true;
    }else if(p.length>=2&&minU.lv<=hero.lv-3){
      add("imp","⬆️","レベルが低い仲間を育てよう！",
        minU.name+"（Lv."+minU.lv+"）が低め。ザコ戦で育てよう（馬車にもEXPが入るよ）。");
      addLv=true;
    }
    var emp=[],better="",gSum=0,gCnt=0;
    for(u=0;u<p.length;u++){
      var m=p[u];if(!m.weapon||!m.armor)emp.push(m.name);
      if(m.gs!=null){gSum+=m.gs;gCnt++;}
      for(var s=0;s<2&&!better;s++){
        var sl=s?"armor":"weapon",cs=m[sl]&&defs[m[sl]]?scoreOf(defs[m[sl]]):-1;
        for(j=0;j<snap.items.length;j++){
          var d=defs[snap.items[j].name];
          if(d&&d.type===sl&&scoreOf(d)>cs){better=snap.items[j].name;break;}
        }
      }
    }
    var avgG=gCnt?Math.round(gSum/gCnt):0,addEq=false;
    var gNote=snap.gold>=100?"（所持金 "+snap.gold+"G）":"";
    if(better){
      add("imp","⚔️","バッグにある強い装備を付けよう！",
        "「"+better+"」を持っているよ！Bキーで『✨最強そうび』を押そう。");
      addEq=true;
    }
    if(emp.length){
      add("imp","🛡️","より強い装備を付けよう（空き枠あり）",
        emp.slice(0,3).join("・")+" に未装備の枠があるよ。バッグやショップで整えよう！");
      addEq=true;
    }else if(snap.expGear>0&&gCnt>0&&avgG<snap.expGear){
      add("imp","🛡️","より強い装備を付けよう！",
        "平均装備スコア "+avgG+"（推奨目安 "+snap.expGear+"）。ショップで更新しよう！"+gNote);
      addEq=true;
    }
    if(!addLv)add("rec","⬆️","もっとレベルを上げよう！",
      "あと2〜3レベル上げるとHPや守備力が伸びて有利になるよ（現在 "+hero.name+" Lv."+hero.lv+"）。");
    if(!addEq)add("rec","⚔️","より強い装備を付けよう！",
      "ショップで強い武器・防具を確認し、バッグ（Bキー）の『✨最強そうび』も試そう！"+gNote);
    if(p.length<4&&snap.wagonLen>0){
      add("imp","👥","先発メンバーを4人にそろえよう！",
        "馬車に控えが "+snap.wagonLen+" 人いるよ！『👥 編成（Pキー）』で4人にしよう。");
    }else if(p.length<4){
      add("rec","🤝","仲間モンスターを増やそう！",
        "現在 "+p.length+"/4 人。ザコ戦で『★ひらめき』を決めて仲間を増やそう！");
    }
    var hCnt=0,rCnt=0;
    for(i=0;i<snap.items.length;i++){
      var hd=defs[snap.items[i].name];if(!hd)continue;
      if(hd.type==="heal_hp"||hd.type==="elixir_all")hCnt+=snap.items[i].qty;
      if(hd.type==="revive")rCnt+=snap.items[i].qty;
    }
    if(hCnt<3)add("rec","🌿","かいふく道具を多めに用意しよう！",
      "HP回復アイテム残り "+hCnt+" 個。ショップで買い足して早めに使おう！");
    else if(rCnt===0&&sno>=3)add("tip","🍃","そせいアイテムがあると安心！",
      "「めぶきの葉」があるとたおれた仲間を復活できるよ。");
    add("tip",snap.enemy.isSuper?"✨":"💡",
      snap.enemy.isSuper?"強大なボスへのコツ":"バトルとクイズのコツ",
      "挑む前に家や宿屋で全回復＆セーブ！HP半分以下で早めに回復し、未習問題は既習切替も活用しよう。");
    var ord={req:0,imp:1,rec:2,tip:3};
    hints.sort(function(a,b){return ord[a.lvl]-ord[b.lvl];});
    return {hints:hints.slice(0,5),avgLv:avgLv,avgGear:gCnt?avgG:null,recLv:recLv};
  }
  function injectCss(){
    if(typeof document==="undefined"||document.getElementById("v14-bhint-css"))return;
    var s=document.createElement("style");s.id="v14-bhint-css";
    s.textContent=
      ".v14-bh-ov{position:fixed;inset:0;z-index:2147482500;background:rgba(2,6,23,.8);" +
      "display:flex;align-items:center;justify-content:center;padding:14px}" +
      ".v14-bh-box{width:min(480px,100%);max-height:90vh;overflow-y:auto;" +
      "background:linear-gradient(180deg,#0f172a,#1e293b);border:2px solid #facc15;" +
      "border-radius:14px;padding:15px 16px;color:#e2e8f0;box-shadow:0 16px 40px rgba(0,0,0,.72)}" +
      ".v14-bh-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}" +
      ".v14-bh-ttl{font-weight:800;font-size:15px;color:#fde047}" +
      ".v14-bh-sub{font-size:11.5px;color:#cbd5e1;margin-bottom:8px;line-height:1.45}" +
      ".v14-bh-pills{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}" +
      ".v14-bh-pill{font-size:10.5px;padding:2px 8px;border-radius:99px;" +
      "background:rgba(15,23,42,.85);border:1px solid #475569;color:#93c5fd}" +
      ".v14-bh-list{display:flex;flex-direction:column;gap:7px;margin-bottom:12px}" +
      ".v14-bh-item{background:rgba(15,23,42,.78);border:1.5px solid #334155;" +
      "border-left-width:4px;border-radius:9px;padding:8px 10px}" +
      ".v14-bh-item.req{border-left-color:#ef4444;background:rgba(127,29,29,.28)}" +
      ".v14-bh-item.imp{border-left-color:#f59e0b;background:rgba(120,53,15,.25)}" +
      ".v14-bh-item.rec{border-left-color:#38bdf8}.v14-bh-item.tip{border-left-color:#4ade80}" +
      ".v14-bh-it{font-weight:700;font-size:12.5px;color:#f8fafc;display:flex;align-items:center;gap:5px;margin-bottom:2px}" +
      ".v14-bh-tag{font-size:9.5px;padding:1px 5px;border-radius:4px;font-weight:700;color:#fff;flex-shrink:0}" +
      ".v14-bh-tag.req{background:#dc2626}.v14-bh-tag.imp{background:#d97706}" +
      ".v14-bh-tag.rec{background:#0284c7}.v14-bh-tag.tip{background:#16a34a}" +
      ".v14-bh-ib{font-size:11px;line-height:1.5;color:#cbd5e1}" +
      ".v14-bh-acts{display:flex;flex-wrap:wrap;gap:7px;justify-content:flex-end}" +
      ".v14-bh-btn{padding:7px 12px;border-radius:8px;border:1.5px solid #64748b;background:#1e293b;" +
      "color:#f8fafc;font-weight:700;font-size:12px;cursor:pointer}" +
      ".v14-bh-btn.pri{background:linear-gradient(180deg,#ca8a04,#a16207);border-color:#fde047}" +
      ".v14-bh-btn.sub{background:linear-gradient(180deg,#1d4ed8,#1e40af);border-color:#93c5fd}";
    document.head.appendChild(s);
  }
  function closeModal(){
    var ov=typeof document!=="undefined"?document.getElementById("v14-bh-ov"):null;
    if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  }
  function showHintModal(snap, opts){
  var isGiveUp = !!(opts && opts.isGiveUp);
    if(!snap||typeof document==="undefined"||!document.body)return false;
    var now=Date.now();if(now-lastShown<2500)return false;
    lastShown=now;injectCss();closeModal();
    var res=buildHints(snap),tLbl={req:"必須",imp:"重要",rec:"おすすめ",tip:"コツ"};
    var bName=(snap.enemy&&snap.enemy.name)||"ステージボス";
    var sLbl=snap.stage&&snap.stage.no?("第"+snap.stage.no+"ステージ"+(snap.stage.name?"「"+snap.stage.name+"」":"")):"";
    var canMenu=!!(SL.UI&&SL.UI.openMenu&&!(SL.UI.isBusy&&SL.UI.isBusy()));
    var ov=document.createElement("div");ov.id="v14-bh-ov";ov.className="v14-bh-ov";
    var box=document.createElement("div");box.className="v14-bh-box";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");
    var hd=document.createElement("div");hd.className="v14-bh-hd";
    var ttl=document.createElement("div");ttl.className="v14-bh-ttl";ttl.textContent="💡 ボス攻略ヒント";
    var vs=document.createElement("span");vs.style.cssText="font-size:11px;color:#fca5a5;font-weight:700;";vs.textContent="vs "+bName;
    hd.appendChild(ttl);hd.appendChild(vs);box.appendChild(hd);
    var sub=document.createElement("div");sub.className="v14-bh-sub";
    sub.textContent=(sLbl?sLbl+"の":"")+"ボスは強敵だ！次のポイントを見直して再挑戦しよう。";
    box.appendChild(sub);
    var pillsEl=document.createElement("div");pillsEl.className="v14-bh-pills";
    var addPill=function(txt){var sp=document.createElement("span");sp.className="v14-bh-pill";sp.textContent=txt;pillsEl.appendChild(sp);};
    addPill("平均 Lv."+res.avgLv+(res.recLv>0?" / 目安 Lv."+res.recLv:""));
    if(res.avgGear!=null)addPill("装備スコア "+res.avgGear+(snap.expGear>0?" / 推奨 "+snap.expGear:""));
    addPill("パーティ "+snap.party.length+"/4人");
    addPill("所持金 "+snap.gold+"G");
    box.appendChild(pillsEl);
    var listEl=document.createElement("div");listEl.className="v14-bh-list";
    for(var hi=0;hi<res.hints.length;hi++){
      var h=res.hints[hi];
      var item=document.createElement("div");item.className="v14-bh-item "+h.lvl;
      var it=document.createElement("div");it.className="v14-bh-it";
      var tag=document.createElement("span");tag.className="v14-bh-tag "+h.lvl;tag.textContent=tLbl[h.lvl]||"";
      var ht=document.createElement("span");ht.textContent=(h.ico||"")+" "+(h.title||"");
      it.appendChild(tag);it.appendChild(ht);item.appendChild(it);
      var ib=document.createElement("div");ib.className="v14-bh-ib";ib.textContent=h.body||"";
      item.appendChild(ib);listEl.appendChild(item);
    }
    box.appendChild(listEl);
    var acts=document.createElement("div");acts.className="v14-bh-acts";
    var addAct=function(id,cls,txt){var bt=document.createElement("button");bt.type="button";bt.className=cls;bt.id=id;bt.textContent=txt;acts.appendChild(bt);};
    if(canMenu){addAct("v14-bh-bag","v14-bh-btn sub","🎒 バッグ・そうび");addAct("v14-bh-pty","v14-bh-btn sub","👥 なかま編成");}
    addAct("v14-bh-ok","v14-bh-btn pri","わかった！（とじる）");
    box.appendChild(acts);ov.appendChild(box);
    var done=function(){
      if(window.removeEventListener)window.removeEventListener("keydown",handleKey,true);
      se("confirm");closeModal();
    };
    var handleKey=function(ev){
      if(!ev)return;
      if(ev.key==="Escape"||ev.key==="Enter"||ev.key===" "){
        var ae=document.activeElement;
        if(ev.key!=="Escape"&&ae&&(ae.id==="v14-bh-bag"||ae.id==="v14-bh-pty"))return;
        ev.preventDefault();if(ev.stopPropagation)ev.stopPropagation();done();
      }
    };
    ov.onclick=function(ev){if(ev.target===ov)done();};
    document.body.appendChild(ov);
  if (isGiveUp && ov) {
    try {
      var _hd = ov.querySelector("h2,h3,.v14-bh-ttl,.v14-bh-title");
      var _guNm = (snap && ((snap.enemy && snap.enemy.name) || snap.bossName)) || "ボス";
      if (_hd) _hd.textContent = "🏳 撤退アドバイス：『" + _guNm + "』を倒すための攻略法";
      var _sub = ov.querySelector(".v14-bh-sub,.v14-bh-lead,p");
      if (_sub) _sub.textContent = "無理せずあきらめて態勢を整えるのも立派な作戦！ 次のポイントを準備すれば勝てるようになるよ。";
    } catch (_) { void _; }
  }
    if(window.addEventListener)window.addEventListener("keydown",handleKey,true);
    var ok=document.getElementById("v14-bh-ok");if(ok){ok.onclick=done;try{ok.focus();}catch (_) { void _; }}
    var bg=document.getElementById("v14-bh-bag");if(bg)bg.onclick=function(){done();try{SL.UI.openMenu("bag");}catch (_) { void _; }};
    var pt=document.getElementById("v14-bh-pty");if(pt)pt.onclick=function(){done();try{SL.UI.openMenu("party");}catch (_) { void _; }};
    se("cursor");return true;
  }
  function flush(){
    if(!pending||isBattleOpen())return;
    var s=pending;pending=null;
    setTimeout(function(){if(!isBattleOpen())showHintModal(s);else pending=s;},320);
  }
  function captureEnemy(sp){
    if(!sp)return;var st=getSt(),boss=isBossSpecies(sp);
    cur={enemy:sp,isBoss:boss,mapId:st?st.mapId:"",defeated:false,won:false,escaped:false,
      snap:boss?makeSnapshot(sp,st?st.mapId:""):null};
    if(boss){pending=null;lastBoss=null;}
  }
  function markDefeat(enemyOpt){
    if(enemyOpt&&(!cur||!cur.enemy))captureEnemy(enemyOpt);
    var ctx=cur;
    if((!ctx||!ctx.isBoss)&&lastBoss&&(Date.now()-lastBoss.at)<3000&&!lastBoss.won&&!lastBoss.escaped)ctx=lastBoss;
    if(!ctx||!ctx.isBoss||ctx.won||ctx.escaped)return false;
    ctx.defeated=true;pending=makeSnapshot(ctx.enemy,ctx.mapId)||ctx.snap;
    if(!isBattleOpen())flush();
    return true;
  }
  function checkText(txt){
    if(!txt)return;var s=String(txt);
    if(cur&&cur.isBoss){
      if(WIN_RE.test(s)){cur.won=true;cur.defeated=false;pending=null;return;}
      if(ESC_RE.test(s)){cur.escaped=true;cur.defeated=false;pending=null;return;}
      if(DEF_RE.test(s))markDefeat();
    }else if(lastBoss&&(Date.now()-lastBoss.at)<3000&&DEF_RE.test(s))markDefeat();
  }
  function tick(){
    var open=isBattleOpen();
    if(open&&cur&&cur.isBoss&&!cur.won&&!cur.escaped){
      var st=getSt(),p=st&&st.party;
      if(p&&p.length>0&&!p.some(function(u){return u&&(+u.hp||0)>0;}))markDefeat();
      var lb=typeof document!=="undefined"?(document.getElementById("battle-log")||document.getElementById("battle-msg")):null;
      if(lb)checkText((lb.textContent||"").slice(-240));
    }
    if(wasOpen&&!open){
      if(cur&&cur.isBoss){
        lastBoss={enemy:cur.enemy,isBoss:true,mapId:cur.mapId,snap:cur.snap,
          won:cur.won,escaped:cur.escaped,defeated:cur.defeated,at:Date.now()};
        if(cur.defeated&&pending)flush();
      }
      cur=null;
    }
    wasOpen=open;
  }
  function attach(){
    if(SL.Monsters&&SL.Monsters.drawMonster&&!SL.Monsters._v14BhWrap){
      var od=SL.Monsters.drawMonster;SL.Monsters._v14BhWrap=true;
      SL.Monsters.drawMonster=function(cv,sp){
        try{if(cv&&cv.id==="enemy-canvas"&&sp)captureEnemy(sp);}catch (_) { void _; }
        return od.apply(this,arguments);
      };
    }
    if(SL.Battle&&!SL.Battle._v14BhWrap){
      SL.Battle._v14BhWrap=true;
      ["start","startBattle","begin"].forEach(function(fn){
        if(typeof SL.Battle[fn]==="function"){
          var ob=SL.Battle[fn];
          SL.Battle[fn]=function(a,b){
            try{
              var sp=(a&&typeof a==="object")?a:null;
              if(sp){if(b&&b.isBoss&&!sp.isBoss)sp=Object.assign({},sp,{isBoss:true});captureEnemy(sp);}
            }catch (_) { void _; }
            return ob.apply(this,arguments);
          };
        }
      });
    }
    if(SL.UI&&!SL.UI._v14BhWrap){
      SL.UI._v14BhWrap=true;
      ["showDialog","say"].forEach(function(fn){
        if(typeof SL.UI[fn]==="function"){
          var ou=SL.UI[fn];
          SL.UI[fn]=function(){
            try{
              var j=[].slice.call(arguments).map(function(x){
                return Array.isArray(x)?x.join(" "):typeof x==="string"?x:"";
              }).join(" ");
              if(j)checkText(j);
            }catch (_) { void _; }
            return ou.apply(this,arguments);
          };
        }
      });
    }
    if(typeof document!=="undefined"&&typeof MutationObserver==="function"){
      var bo=document.getElementById("battle-overlay");
      if(bo&&!ovObs){ovObs=new MutationObserver(tick);ovObs.observe(bo,{attributes:true,attributeFilter:["class","style"]});}
      var bl=document.getElementById("battle-log")||document.getElementById("battle-msg");
      if(bl&&!logObs){logObs=new MutationObserver(tick);logObs.observe(bl,{childList:true,subtree:true,characterData:true});}
    }
    if(typeof document!=="undefined"&&typeof setInterval==="function"&&!pollId){
      pollId=setInterval(tick,350);if(pollId&&pollId.unref)pollId.unref();
    }
  }
  function testPreview(nm){
    lastShown=0;
    return showHintModal(makeSnapshot({id:"boss_preview",name:nm||"テストボス",isBoss:true}));
  }
  if(typeof window!=="undefined"){
    attach();
    if(typeof document!=="undefined"){
      if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",attach);
      setTimeout(attach,300);
    }
  }
  function showGiveUpHint(enemy, mapId){
  var sp = enemy ? Object.assign({}, enemy, { isBoss: true }) : { id: "boss", name: "ボス", isBoss: true };
  var snap = makeSnapshot(sp, mapId);
  if (cur && cur.isBoss) { cur.escaped = true; cur.defeated = false; }
  pending = null;
  return showHintModal(snap, { isGiveUp: true });
}
SL.V14BossHint={_ready:true,isBossSpecies:isBossSpecies,makeSnapshot:makeSnapshot,showGiveUpHint:showGiveUpHint,
    buildHints:buildHints,captureEnemy:captureEnemy,markDefeat:markDefeat,checkText:checkText,
    _tick:tick,showHintModal:showHintModal,closeModal:closeModal,testPreview:testPreview};
})();
