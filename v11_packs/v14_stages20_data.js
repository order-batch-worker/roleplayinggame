/* v14_stages20_data.js */
(function(){
  var SL = window.SL = window.SL || {};
  SL.V14_STAGE_LIST = [
    {no:1,id:"field_start",name:"はじまりの草原",reqLv:1,boss:"",reqEq:"",prev:"",next:"shrine_wisdom"},
    {no:2,id:"shrine_wisdom",name:"知恵の祠",reqLv:4,boss:"boss_bundan_guardian",reqEq:"",prev:"field_start",next:"continent_main"},
    {no:3,id:"continent_main",name:"統合の大陸",reqLv:6,boss:"",reqEq:"",prev:"shrine_wisdom",next:"tower_parallel"},
    {no:4,id:"tower_parallel",name:"青の塔・表現",reqLv:9,boss:"boss_hakushi",reqEq:"",prev:"continent_main",next:"tower_serial"},
    {no:5,id:"tower_serial",name:"緑の塔・探究",reqLv:11,boss:"boss_mujun",reqEq:"",prev:"tower_parallel",next:"tower_unique"},
    {no:6,id:"tower_unique",name:"黄の塔・実践",reqLv:13,boss:"boss_taida",reqEq:"",prev:"tower_serial",next:"demon_castle_1f"},
    {no:7,id:"demon_castle_1f",name:"分断の魔城 1F",reqLv:16,boss:"",reqEq:"",prev:"tower_unique",next:"demon_throne"},
    {no:8,id:"demon_throne",name:"魔城・玉座の間",reqLv:19,boss:"boss_xeno_1",reqEq:"",prev:"demon_castle_1f",next:"hidden_dungeon_1"},
    {no:9,id:"hidden_dungeon_1",name:"蒼穹の迷宮",reqLv:22,boss:"sboss_akashic",reqEq:"",prev:"demon_throne",next:"hidden_dungeon_2"},
    {no:10,id:"hidden_dungeon_2",name:"真理の深淵",reqLv:25,boss:"sboss_eureka",reqEq:"",prev:"hidden_dungeon_1",next:"hidden_dungeon_3"},
    {no:11,id:"hidden_dungeon_3",name:"星海の神殿",reqLv:28,boss:"sboss_arcadia",reqEq:"",prev:"hidden_dungeon_2",next:"stage_12"}
  ];
  SL.V14_NEW_ITEMS = [
    ["白銀の氷刃","weapon",1400,66,10,32,"【星域武器】攻+66 守+10 知+32。S13ボスの炎壁を破る。"],
    ["紅蓮の炎鎧","armor",1600,14,64,28,"【星域防具】攻+14 守+64 知+28。S14ボスの嵐雷を防ぐ。"],
    ["嵐雷の双剣","weapon",2100,78,12,42,"【星域武器】攻+78 守+12 知+42。S15ボスの時空壁を破る。"],
    ["時空の懐中鎧","armor",2500,18,76,40,"【星域防具】攻+18 守+76 知+40。S15以降の重撃を防ぐ。"],
    ["共鳴の音叉杖","weapon",3100,72,16,76,"【星域武器】攻+72 守+16 知+76。S16ボスの音壁を破る。"],
    ["古樹の聖盾鎧","armor",3600,22,90,48,"【星域防具】攻+22 守+90 知+48。S17ボスの毒霧を防ぐ。"],
    ["量子の光剣","weapon",4500,98,20,68,"【星域武器】攻+98 守+20 知+68。S18ボスの暗号装甲を貫く。"],
    ["銀河の星衣","armor",5200,28,108,66,"【星域防具】攻+28 守+108 知+66。S19ボスの裁きを防ぐ。"],
    ["創星剣オメガ","weapon",7000,126,28,96,"【究極武器】攻+126 守+28 知+96。S20真ボスの結界を破る。"],
    ["終極の星冠鎧","armor",0,40,130,90,"【究極防具】攻+40 守+130 知+90。全20ステージ制覇の証。"],
    ["星界の秘薬","elixir_all",480,350,0,0,"味方全員のHPとMPを350回復する。"]
  ];
  SL.V14_NEW_STAGES = [
    [12,"白銀の氷原",31,"V","q","hidden_dungeon","理科","算数・数学","並列パターン","白銀の氷刃",1100,"氷結竜フロストギア","super_arcadia","#0284c7","#bae6fd","#fef08a","","紅蓮の炎鎧","フロストスライム","slime","氷晶の計算機","golem"],
    [13,"紅蓮の火山回廊",34,"Z","z","castle","社会","理科","並列パターン","星界の秘薬",1300,"溶岩巨神マグマノス","super_eureka","#b91c1c","#f97316","#fde047","白銀の氷刃","嵐雷の双剣","マグマナイト","knight","噴火の精霊","mage"],
    [14,"雷鳴の天空城",37,"#","a","tower","外国語・英語","国語","並行パターン","星界の秘薬",1500,"嵐帝テンペスト","super_akashic","#1d4ed8","#38bdf8","#fde047","紅蓮の炎鎧","時空の懐中鎧","スカイウィザード","mage","ことだま雷鳥","bird"],
    [15,"時空の時計塔",40,"N","n","tower","算数・数学","情報・技術","並列パターン","共鳴の音叉杖",1800,"刻神クロノメトリ","super_eureka","#4338ca","#a78bfa","#fde047","嵐雷の双剣","星界の秘薬","歯車の番兵","golem","クロノビット","mage"],
    [16,"音律の幻想宮",43,"V","a","shrine","音楽","図画工作・美術","並行パターン","古樹の聖盾鎧",2100,"響王シンフォニア","super_akashic","#7e22ce","#f472b6","#fef08a","共鳴の音叉杖","星界の秘薬","メロディゴースト","spirit","色彩の騎士","knight"],
    [17,"生命の古樹海",46,"#","e","continent","体育・保健体育","家庭","独自パターン","量子の光剣",2500,"樹皇ユグドラギア","boss","#047857","#4ade80","#fde047","古樹の聖盾鎧","星界の秘薬","フォレストタイタン","golem","くらしの守護精","spirit"],
    [18,"電脳の星環",49,"N","q","hidden_dungeon","情報・技術","情報（小・探究）","独自パターン","銀河の星衣",3000,"量子機帝クオンタム","super_eureka","#0f766e","#22d3ee","#f472b6","量子の光剣","星界の秘薬","サイバードレイク","dragon","探究ドローン","golem"],
    [19,"銀河の審判廊",52,"Y","F","hidden_dungeon","国語","社会","並行パターン","創星剣オメガ",3800,"星審神アストライア","super_akashic","#6d28d9","#facc15","#ffffff","銀河の星衣","星界の秘薬","銀河の裁定者","knight","星詠みの大賢魔","mage"],
    [20,"創星の終極殿",56,"Y","g","castle","算数・数学","理科","並列パターン","星界の秘薬",5000,"終極星神オメガ・マナビア","super_arcadia","#1e1b4b","#f59e0b","#fef08a","創星剣オメガ","終極の星冠鎧","終極の星竜","dragon","創世の聖騎士","knight"]
  ];
})();
