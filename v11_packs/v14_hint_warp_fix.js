/* v14_hint_warp_fix.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14HintFix)return;
  function dr(dx,dy){
    if(Math.abs(dx)<=1&&Math.abs(dy)<=1)return "すぐ近く";
    return (dy<-1?"北":(dy>1?"南":""))+(dx<-1?"西":(dx>1?"東":""))||"近く";
  }
  function mk(loc,w,a,b,c,d){
    return {locName:loc,warning:w||"",steps:[
      {tag:"ヒント1・気づき",text:a},{tag:"ヒント2・手がかり",text:b},
      {tag:"ヒント3・準備とコツ",text:c},{tag:"ヒント4・くわしい道案内",text:d}
    ]};
  }
  function hasEq(st,nm){
    var p=st&&st.party||[];
    for(var i=0;i<p.length;i++)if(p[i]&&(p[i].weapon===nm||p[i].armor===nm))return true;
    return false;
  }
  function hasBag(st,nm){
    var a=st&&st.items||[];
    for(var i=0;i<a.length;i++)if(a[i]&&a[i].name===nm&&a[i].qty>0)return true;
    return false;
  }
  function warn(st,lvReq,eq){
    var p=st&&st.party||[],lv=p[0]?Number(p[0].lv||1):1,ws=[],low=0;
    for(var i=0;i<p.length;i++)if(p[i]&&p[i].maxHp>0&&p[i].hp/p[i].maxHp<=0.35)low++;
    if(low)ws.push("⚠ HP低下中の仲間あり！回復しよう");
    if(lvReq&&lv<lvReq)ws.push("⚠ 推奨Lv."+lvReq+"（現在Lv."+lv+"）低Lvはすぐ倒されます！");
    if(eq&&!hasEq(st,eq))ws.push(hasBag(st,eq)
      ?"⚠ 『"+eq+"』をバッグから装備しよう！"
      :"⚠ ボスに『"+eq+"』の装備が必須！");
    return ws.join(" / ");
  }
  function flg(st,k){
    return SL.State&&SL.State.hasFlag?SL.State.hasFlag(k):!!(st&&st.flags&&st.flags[k]);
  }
  function rule(st){
    if(!st||!st.mapId)return null;
    var id=st.mapId,x=Number(st.x||0),y=Number(st.y||0);
    var mp=SL.Maps&&SL.Maps.get?SL.Maps.get(id):null,loc=(mp&&mp.name)||id;
    var orbs=st.orbs||{},hc=st.hiddenClears||{};
    var h=st.party&&st.party[0],lv=h?Number(h.lv||1):1;
    var sc=flg(st,"shrine_clear")||flg(st,"shrine_boss_clear");
    if(id==="manabia_home")return mk(loc,warn(st,0,""),
      "南の出口からマナビアの村へ出かけよう。",
      "母セラ("+dr(6-x,3-y)+")は無料で全回復してくれます。",
      "左下の宝箱(1,6)で回復草とお金を回収しよう。",
      "南の赤い床(5,7/6,7)から『学びの村 マナビア』へ出られます。");
    if(id==="manabia_town")return mk(loc,warn(st,0,""),
      sc?"知恵の祠クリア済み！南の草原から北西の関所へ向かおう。"
        :"村の南から『はじまりの草原(S1)』へ出てレベル上げしよう。",
      "父エルド("+dr(8-x,6-y)+")や東の学舎(13,3)で助言を聞けます。",
      "右上(16,1)に宝箱。HPが減ったら家の母セラで無料回復！",
      "最南端の道(8,13/9,13)を南へ進むと草原(S1)です。");
    if(id==="manabia_school")return mk(loc,warn(st,0,""),
      "ソフィアの話を聞いたら南の出口から村へ戻ろう。",
      "バトル中の『★ひらめき』正解で大ダメージ＆仲間率UP！",
      "装備と回復薬はMENUのバッグから確認・装備できます。",
      "南の赤い床(5,7/6,7)から村へ戻れます。");
    if(id==="field_start")return sc
      ?mk(loc,warn(st,6,""),"『旅立ちの証』あり！北西の関所から第2部『統合の大陸(S3)』へ。",
        "関所は"+dr(7-x,1-y)+"です。","S3は推奨Lv.6（現在Lv."+lv+"）。回復して進もう。",
        "北西(7,2)で北の関所(7,1)を向いてEnter/A（タップ）で渡れます。")
      :mk(loc,warn(st,lv<3?1:4,""),"草原(S1)でLvを上げ、北東の『知恵の祠(S2)』を目指そう。",
        "祠の入口は"+dr(20-x,2-y)+"（橋を渡って北東）。",
        "S2ボス推奨Lv.4（現在Lv."+lv+"）。仲間を増やすと安心！",
        "中央の橋を渡り北東(20,2)へ入ると知恵の祠(S2)です。");
    if(id==="shrine_wisdom")return sc
      ?mk(loc,warn(st,0,""),"祠クリア済み！南の階段から草原へ戻り北西の関所へ。",
        "出口は"+dr(7-x,12-y)+"。右上(12,2)の宝箱もチェック！",
        "次S3は推奨Lv.6（現在Lv."+lv+"）。",
        "南(7,12)の階段で草原へ戻り、北西の関所(7,1)を調べよう。")
      :mk(loc,warn(st,4,""),"奥の『試練の守護者』を突破し『旅立ちの証』を取ろう。",
        "守護者:"+dr(7-x,2-y)+" / 回復石碑:"+dr(7-x,8-y)+"。",
        "推奨Lv.4（現在Lv."+lv+"）。装備と回復草を整えよう。",
        "北(7,2)の守護者に話し、ボス戦かクイズ試練をクリアしよう。");
    if(id==="continent_main"){
      var ms=[];
      if(!orbs.parallel)ms.push("青の塔(7,1)");
      if(!orbs.serial)ms.push("緑の塔(21,1)");
      if(!orbs.unique)ms.push("黄の塔(22,15)");
      if(ms.length||!st.partnerId)return mk(loc,warn(st,6,""),
        "3つの塔のオーブと都トーゴのパートナー誓いで最北の渦が開く！",
        "残り："+(!st.partnerId?"都トーゴ(8,8)で誓い ":"")+(ms.length?"オーブ["+ms.join("・")+"]":""),
        "都トーゴで装備更新必須！推奨Lv 青9/緑11/黄13（現在Lv."+lv+"）。",
        "都("+dr(8-x,8-y)+")で準備し、"+(ms[0]||"都の神殿")+"へ向かおう。");
      return mk(loc,warn(st,16,""),"条件達成！最北の渦から第3部『星の祭壇』へ進めます。",
        "最北の渦は"+dr(14-x,0-y)+"です。",
        "次S7魔城は推奨Lv.16（現在Lv."+lv+"）。装備と薬を準備！",
        "中央道を北へ進み、最北(14,0)の渦に乗るとワープします。");
    }
    if(id==="togo_city")return mk(loc,warn(st,0,""),
      "武器屋・道具屋・宿屋で準備し、神殿でパートナーを決めよう。",
      st.partnerId?"パートナー誓い済み！南から大陸へ出て塔へ向かおう。"
                  :"神殿で誓いを結ぶと最北の渦の条件を満たせます。",
      "この先は装備が超重要！バッグから全員に装備させよう。",
      "南の出口(8,14/9,14)から統合の大陸(S3)へ戻れます。");
    var tw={tower_parallel:["parallel","青の塔(S4)",9,"ハクシの幻影"],
      tower_serial:["serial","緑の塔(S5)",11,"ムジュン機神"],
      tower_unique:["unique","黄の塔(S6)",13,"タイダ巨人"]}[id];
    if(tw){
      var gt=!!orbs[tw[0]];
      return mk(loc,warn(st,gt?0:tw[2],""),
        gt?tw[1]+"クリア済み！南から大陸へ戻ろう。":tw[1]+"のボス『"+tw[3]+"』を倒そう。",
        gt?"出口:"+dr(7-x,12-y):"ボス:"+dr(7-x,2-y)+" / 泉:"+dr(7-x,8-y),
        "推奨Lv."+tw[2]+"（現在Lv."+lv+"）。奥の宝箱装備も回収しよう！",
        gt?"南(7,12)の階段で大陸へ戻れます。":"泉(7,8)で回復し北(7,2)のボスへ挑もう。");
    }
    if(id==="star_altar"){
      if(!st.twinsJoined)return mk(loc,warn(st,0,""),
        "祖父エルドに話し第3世代(ソラ・ミライ)を迎えよう。",
        "エルド:"+dr(6-x,3-y)+"。",
        "星鍛冶(3,8)で伝説装備、巫女(11,8)で無料回復＆記録！",
        "(6,3)のエルドと会話後、最北(7,0)の渦から魔城1F(S7)へ。");
      return st.gameCleared
        ?mk(loc,warn(st,22,""),"クリア済み！東の『次元の番人』から S9〜S20 へ挑もう。",
          "次元の番人:"+dr(11-x,5-y)+"。","S12以降は特定装備が必須のボスが出現！",
          "(11,5)の番人に話すと S9〜S20 転移メニューが開きます。")
        :mk(loc,warn(st,16,""),"最北の渦から『分断の魔城1F(S7)』へ進み魔王を倒そう。",
          "魔城の渦:"+dr(7-x,0-y)+"。","推奨Lv.16/魔王19（現在Lv."+lv+"）。星鍛冶(3,8)で強化！",
          "最北(7,0)の渦を踏むと魔城1Fへ。番人(11,5)でS9〜20へも行ける。");
    }
    if(id==="demon_castle_1f")return mk(loc,warn(st,16,""),
      "3体の魔将（青・緑・黄の封印）を倒し最北の魔法陣を開こう。",
      "青(3,6)"+dr(3-x,6-y)+" / 緑(13,6)"+dr(13-x,6-y)+" / 黄(6,9)"+dr(6-x,9-y),
      "推奨Lv.16（現在Lv."+lv+"）。北西宝箱(1,1)に『統合の聖鎧』あり！",
      "泉(7,9)で回復しつつ3封印を解き、最北(8,0)の魔法陣を踏もう。");
    if(id==="demon_throne")return mk(loc,warn(st,19,""),
      "最奥の『分断の魔王 ゼノ・ブンダン』を倒そう！","魔王:"+dr(6-x,2-y)+"。",
      "推奨Lv.19（現在Lv."+lv+"）。伝説装備と全体回復薬を準備！",
      "北(6,2)の魔王に話すと決戦。厳しい時は南(6,11)から戻ろう。");
    var hd={hidden_dungeon_1:[9,"d1",22,"アカシック","S10"],
      hidden_dungeon_2:[10,"d2",25,"エウレーカ","S11"],
      hidden_dungeon_3:[11,"d3",28,"星龍アルカディア","S12"]}[id];
    if(hd){
      var dn=!!hc[hd[1]];
      return mk(loc,warn(st,dn?0:hd[2],""),
        dn?"S"+hd[0]+"制覇！北の黄金ポータル(7,0)から"+hd[4]+"へ！"
          :"S"+hd[0]+"裏ボス『"+hd[3]+"』を倒し神域装備を入手！",
        "ボス:"+dr(7-x,2-y)+" / 北ポータル:"+dr(7-x,0-y)+" / 泉:"+dr(7-x,8-y),
        "推奨Lv."+hd[2]+"（現在Lv."+lv+"）。左右宝箱(1,1/13,1)を回収しよう。",
        "北(7,0)のポータルで"+hd[4]+"へ進めます。南(7,12)で星の祭壇へ戻る。");
    }
    var si=SL.V14Stages&&SL.V14Stages.getByMap?SL.V14Stages.getByMap(id):null;
    if(si&&si.no>=12){
      var cl=flg(st,"v14_stage_"+si.no+"_clear");
      var et=si.reqEq?(hasEq(st,si.reqEq)?"必須装備『"+si.reqEq+"』装備済み！"
        :(hasBag(st,si.reqEq)?"『"+si.reqEq+"』をバッグから装備しよう！"
          :"必須『"+si.reqEq+"』は前ステージ宝箱/報酬か行商人(4,10)で入手！"))
        :"行商人(4,10)と宝箱(1,1)で装備を整えよう。";
      return mk(loc,warn(st,cl?0:si.reqLv,cl?"":si.reqEq),
        cl?(si.no===61?"👑 Lv.1000特別ステージ制覇おめでとう！"
            :(si.no===60?"★全60ステージ完全制覇おめでとう！"
            :"S"+si.no+"制覇！北(7,0)からS"+(si.no+1)+"へ進めます。"))
          :(si.no===61?"EXボス『"+si.bossName+"』に挑もう！":"S"+si.no+"ボス『"+si.bossName+"』の撃破を目指そう！"),
        "ボス:"+dr(7-x,2-y)+" / 行商人:"+dr(4-x,10-y)+" / 泉:"+dr(7-x,8-y),
        "推奨Lv."+si.reqLv+"（現在Lv."+lv+"）。"+et,
        si.no<60?"北(7,0)でS"+(si.no+1)+"へ（低Lv突入は危険）。南(7,12)で戻る。"
                :(si.no===60?"北(7,2)の真ラスボスに挑もう！南(7,12)でS59へ戻る。":"北(7,2)の千星創造神に挑もう！南(7,12)でS60へ戻る。"));
    }
    return null;
  }
  function fixWarps(){
    var z=SL.State&&SL.State.ZOOM_POINTS;
    if(z){
      if(!z.field_start)z.field_start={name:"【S1】はじまりの草原(Lv.1)",mapId:"field_start",x:7,y:10,dir:"up"};
      if(!z.continent_main)z.continent_main={name:"【S3】統合の大陸(Lv.6)",mapId:"continent_main",x:9,y:8,dir:"up"};
      if(z.demon_castle_1f&&z.demon_castle_1f.y===13)z.demon_castle_1f.y=12;
      ["hidden_dungeon_1","hidden_dungeon_2","hidden_dungeon_3"].forEach(function(k){
        if(z[k]&&z[k].y===12)z[k].y=11;
      });
    }
    var sa=SL.Maps&&SL.Maps.get?SL.Maps.get("star_altar"):null;
    if(sa&&sa.warps)for(var i=0;i<sa.warps.length;i++){
      if(sa.warps[i].to==="demon_castle_1f"&&sa.warps[i].ty===13)sa.warps[i].ty=12;
    }
    if(SL.Engine&&SL.Engine.warpTo&&!SL.Engine._v14SW){
      var ow=SL.Engine.warpTo;SL.Engine._v14SW=true;
      SL.Engine.warpTo=function(m,tx,ty,d){
        if(m==="star_altar"&&tx===7&&ty===11)ty=10;
        if(m==="demon_castle_1f"&&tx===8&&ty===13)ty=12;
        if(m&&m.indexOf("hidden_dungeon_")===0&&tx===7&&ty===12)ty=11;
        return ow.call(this,m,tx,ty,d);
      };
    }
  }
  fixWarps();
  if(SL.StageHint&&SL.StageHint.addCustomRule)SL.StageHint.addCustomRule(rule);
  if(window.addEventListener)window.addEventListener("load",fixWarps);
  SL.V14HintFix={rule:rule,fixWarps:fixWarps};
})();
