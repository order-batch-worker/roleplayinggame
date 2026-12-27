/* v14_party_release.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Release&&SL.V14Release._v===2)return;
  function esc(s){
    return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
      .replace(/>/g,"&gt;").replace(/\x22/g,"&quot;");
  }
  function getSt(){return SL.State&&SL.State.get?SL.State.get():null;}
  function se(k){try{SL.Audio&&SL.Audio.playSE&&SL.Audio.playSE(k);}catch(err){void err;}}
  function toast(m){try{SL.UI&&SL.UI.showToast&&SL.UI.showToast(m);}catch(err){void err;}}
  function emit(r){
    try{
      if(window.dispatchEvent){
        window.dispatchEvent(typeof CustomEvent==="function"
          ?new CustomEvent("v14:wagonChanged",{detail:r}):{type:"v14:wagonChanged"});
      }
    }catch(err){void err;}
  }
  function blocked(){
    if(SL.Battle&&SL.Battle.isActive&&SL.Battle.isActive())return "バトル中は外せません。";
    var b=typeof document!=="undefined"?document.getElementById("battle-overlay"):null;
    if(b&&b.classList&&b.classList.contains("open"))return "バトル中は外せません。";
    try{
      var tr=SL.MP&&SL.MP.Transport,ts=tr&&tr.getState?tr.getState():null;
      if((tr&&tr.isInRoom&&tr.isInRoom())||(ts&&ts.roomId&&
        (ts.connected||ts.isHost||ts.status==="connected"||ts.status==="open")))
        return "マルチプレイ接続中は外せません。";
    }catch(err){void err;}
    return "";
  }
  function getSpId(u){
    if(!u)return "";
    if(u.monsterId||u.speciesId)return String(u.monsterId||u.speciesId);
    var m=/^ally_(.+)_\d{10,}_\d+$/.exec(String(u.id||""));return m?m[1]:"";
  }
  function isMon(u){
    if(!u||u.isHero||u.isPlayer||u.isRemote||u.isPartner||u.isTwin||u.isStory)return false;
    var id=String(u.id||"");
    if(/^(partner_|child_|hero|mp_)/.test(id))return false;
    return !!(u.monsterId||u.isMonster||u.speciesId||(id.indexOf("ally_")===0&&u.monsterId!==null));
  }
  function css(){
    if(typeof document==="undefined"||document.getElementById("v14-rel-css"))return;
    var s=document.createElement("style");s.id="v14-rel-css";
    s.textContent=
      ".v14-w-acts{display:flex;flex-direction:column;gap:4px;flex-shrink:0}"+
      ".v14-rel-btn{background:rgba(127,29,29,.88)!important;border:1px solid #f87171!important;"+
      "color:#fecaca!important;font-size:10px!important;padding:3px 7px!important;white-space:nowrap}"+
      ".v14-rel-btn:hover{background:#991b1b!important;color:#fff!important}"+
      ".v14-rel-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(2,6,23,.78);"+
      "display:flex;align-items:center;justify-content:center;padding:16px}"+
      ".v14-rel-box{width:min(360px,100%);background:#0f172a;border:2px solid #f87171;"+
      "border-radius:12px;padding:14px 16px;color:#e2e8f0;font-size:12px;line-height:1.55}"+
      ".v14-rel-ttl{font-weight:700;font-size:14px;color:#fca5a5;margin-bottom:8px}"+
      ".v14-rel-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}";
    document.head.appendChild(s);
  }
  function closeModal(){
    var ov=typeof document!=="undefined"?document.getElementById("v14-rel-ov"):null;
    if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  }
  function releaseFromWagon(wi){
    var st=getSt();if(!st||!Array.isArray(st.wagon))return {ok:false,reason:"no_state"};
    var blk=blocked();if(blk){se("wrong");toast(blk);return {ok:false,reason:"blocked"};}
    if(wi<0||wi>=st.wagon.length)return {ok:false,reason:"range"};
    var u=st.wagon[wi];
    if(!isMon(u)){se("wrong");toast("ストーリーの仲間は外せません。");return {ok:false,reason:"protected"};}
    var spId=getSpId(u);
    if(spId){st.recruitedSpecies=st.recruitedSpecies||{};st.recruitedSpecies[spId]=true;}
    var ret=[];
    if(u.weapon&&SL.State.addItem){SL.State.addItem(u.weapon,1);ret.push(u.weapon);u.weapon=null;}
    if(u.armor&&SL.State.addItem){SL.State.addItem(u.armor,1);ret.push(u.armor);u.armor=null;}
    st.wagon.splice(wi,1);
    if(SL.State.markDirty)SL.State.markDirty();
    if(SL.UI&&SL.UI.updateHUD)SL.UI.updateHUD();
    se("cancel");
    toast((u.name||"モンスター")+" を外した！（図鑑登録は残ります）"+
      (ret.length?" ※装備「"+ret.join("・")+"」を返却":""));
    var res={ok:true,unit:u,returned:ret};emit(res);return res;
  }
  function promptRelease(wi,onDone){
    var st=getSt();if(!st||!Array.isArray(st.wagon))return;
    var blk=blocked();if(blk){se("wrong");toast(blk);return;}
    var u=st.wagon[wi];
    if(!isMon(u)){se("wrong");toast("ストーリーの仲間は外せません。");return;}
    css();closeModal();
    var g=[];if(u.weapon)g.push(u.weapon);if(u.armor)g.push(u.armor);
    var ov=document.createElement("div");ov.id="v14-rel-ov";ov.className="v14-rel-ov";
    var box=document.createElement("div");box.className="v14-rel-box";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");
    var ttl=document.createElement("div");ttl.className="v14-rel-ttl";ttl.textContent="なかまから外す（逃がす）";box.appendChild(ttl);
    var nm=document.createElement("strong");nm.textContent=String(u.name||"モンスター");box.appendChild(nm);
    box.appendChild(document.createTextNode("（Lv."+String(u.lv||1)+"）を外して逃がしますか？"));
    box.appendChild(document.createElement("br"));
    var warn=document.createElement("small");warn.style.color="#fca5a5";warn.textContent="※ 元に戻せません。";box.appendChild(warn);
    var info=document.createElement("div");info.style.cssText="color:#93c5fd;font-size:11px;margin-top:6px";info.textContent="※ 図鑑登録・収集数は残ります。";box.appendChild(info);
    if(g.length){var gDiv=document.createElement("div");gDiv.style.cssText="color:#fde68a;font-size:11px;margin-top:4px";gDiv.textContent="※ 装備「"+g.join("・")+"」はバッグに戻ります。";box.appendChild(gDiv);}
    var btns=document.createElement("div");btns.className="v14-rel-btns";
    var bNo=document.createElement("button");bNo.type="button";bNo.className="top-btn";bNo.id="v14-rel-no";bNo.textContent="やめる";
    var bYes=document.createElement("button");bYes.type="button";bYes.className="top-btn v14-rel-btn";bYes.id="v14-rel-yes";bYes.textContent="外す（逃がす）";
    btns.appendChild(bNo);btns.appendChild(bYes);box.appendChild(btns);ov.appendChild(box);
    var onKey=function(ev){if(ev&&ev.key==="Escape")end();};
    var end=function(){if(window.removeEventListener)window.removeEventListener("keydown",onKey,true);closeModal();};
    ov.onclick=function(ev){if(ev.target===ov)end();};
    document.body.appendChild(ov);
    if(window.addEventListener)window.addEventListener("keydown",onKey,true);
    var nb=document.getElementById("v14-rel-no"),yb=document.getElementById("v14-rel-yes");
    if(nb)nb.onclick=function(){se("cursor");end();};
    if(yb)yb.onclick=function(){end();var r=releaseFromWagon(wi);if(r&&r.ok&&typeof onDone==="function")onDone(r);};
  }
  function mkBtn(cls,wi,onDone){
    var b=document.createElement("button");b.type="button";b.className=cls+" v14-rel-btn";
    b.setAttribute("data-v14-rel",String(wi));b.textContent="外す(逃がす)";
    b.title="なかまから外す（逃がす）／図鑑登録は残ります";
    b.onclick=function(ev){
      if(ev&&ev.preventDefault)ev.preventDefault();
      if(ev&&ev.stopPropagation)ev.stopPropagation();
      promptRelease(wi,onDone);
    };
    return b;
  }
  function wrapBtns(root,sel,attrs,onDone){
    if(!root)return;var st=getSt();if(!st||!Array.isArray(st.wagon)||!st.wagon.length)return;css();
    var bs=root.querySelectorAll(sel);
    for(var i=0;i<bs.length;i++){
      var b=bs[i],card=b.parentNode,raw=null;
      if(!card||card.querySelector("[data-v14-rel]"))continue;
      for(var a=0;a<attrs.length;a++){raw=b.getAttribute(attrs[a]);if(raw!==null)break;}
      var wi=parseInt(raw,10);if(!(wi>=0&&wi<st.wagon.length)||!isMon(st.wagon[wi]))continue;
      var w=document.createElement("div");w.className="v14-w-acts";
      card.replaceChild(w,b);w.appendChild(b);w.appendChild(mkBtn("top-btn",wi,onDone));
    }
  }
  function enhanceMenuPartyTab(mb,rer){wrapBtns(mb,".member-card.in-wagon [data-in]",["data-in"],rer);}
  function enhanceWagonModal(ov,rer){
    wrapBtns(ov,".sl-w-row.in-wagon [data-win],.sl-w-row.in-wagon [data-wswap]",["data-win","data-wswap"],rer);
  }
  function enhanceSwapModal(el,partyLen,locked,onDone){
    if(!el||locked)return;var st=getSt();if(!st||!Array.isArray(st.wagon)||!st.wagon.length)return;css();
    var cs=el.querySelectorAll(".v13-pswap-card");
    for(var w=0;w<st.wagon.length;w++){
      var c=cs[partyLen+w];if(!c||c.querySelector("[data-v14-rel]"))continue;
      var sl=c.querySelector(".v13-pswap-slot");if(sl&&sl.textContent!=="控"+(w+1))continue;
      if(!isMon(st.wagon[w]))continue;
      var ac=c.querySelector(".v13-pswap-acts");if(ac)ac.appendChild(mkBtn("v13-pswap-act",w,onDone));
    }
  }
  if(SL.State)SL.State.releaseFromWagon=releaseFromWagon;
  SL.V14Release={_ready:true,_v:2,isMonsterUnit:isMon,getSpeciesId:getSpId,
    releaseFromWagon:releaseFromWagon,promptRelease:promptRelease,
    enhanceMenuPartyTab:enhanceMenuPartyTab,enhanceWagonModal:enhanceWagonModal,
    enhanceSwapModal:enhanceSwapModal};
})();
