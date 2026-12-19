/* v14_monster_avatars.js */
(function(){
  var SL=window.SL=window.SL||{};
  if(SL.V14Avatar&&SL.V14Avatar._ready)return;
  var KNOWN={bat:1,bird:1,boss:1,demon_lord:1,dragon:1,flask:1,golem:1,knight:1,
    mage:1,metal_hagure:1,metal_king:1,omega_boss:1,orb:1,palette:1,phoenix:1,sprout:1,starblob:1,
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
    if(id==="boss_st60"||id==="boss_ex_1000"||id==="boss_st20")return {tier:7,kind:"omega",sz:52,cls:"v14-av-omega"};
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

  var SPECIES_STYLE = {
    kazu_bomb:       { custom: "bomb_math",   badge: "plus",   ac: "#f97316" },
    bit_pipo:        { custom: "cyber_pipo",  badge: "chip",   ac: "#22d3ee" },
    kotoba_maru:     { head: "scroll",  side: "brush",  belly: "hiragana", ac: "#fde047" },
    silver_bunbuku:  { head: "kettle",  side: "tail",   belly: "silver",   ac: "#e2e8f0" },
    swift_bunbuku:   { head: "feather", side: "wings",  belly: "stripe",   ac: "#38bdf8" },
    platinum_bunbuku:{ head: "crown",   side: "halo",   belly: "gem",      ac: "#f8fafc" },
    diamond_bunbuku: { head: "crystal", side: "shards", belly: "prism",    ac: "#67e8f9" },
    melody_bird:     { head: "note",    side: "music",  belly: "treble",   ac: "#f472b6" },
    symphony_angel:  { head: "halo",    side: "harp",   belly: "cross",    ac: "#fef08a" },
    net_owl:         { head: "antenna", side: "wifi",   belly: "glasses",  ac: "#38bdf8" },
    sporty_wolf:     { head: "headband",side: "dash",   belly: "jersey",   ac: "#22c55e" },
    olympia_lion:    { head: "mane",    side: "torch",  belly: "medal",    ac: "#f59e0b" },
    chizu_golem:     { head: "compass", side: "map",    belly: "globe",    ac: "#34d399" },
    chronicle_titan: { head: "hourglass",side:"pillar", belly: "clock",    ac: "#fbbf24" },
    craft_overlord:  { head: "anvil",   side: "hammer", belly: "gear",     ac: "#fb923c" },
    gear_knight:     { head: "cog",     side: "wrench", belly: "bolt",     ac: "#facc15" },
    fractal_knight:  { head: "tri",     side: "prism",  belly: "grid",     ac: "#a78bfa" },
    cyber_golem:     { head: "visor",   side: "laser",  belly: "binary",   ac: "#22d3ee" },
    paradox_emperor: { head: "horns",   side: "lance",  belly: "eye",      ac: "#f43f5e" },
    eureka_golem:    { head: "bulb",    side: "coil",   belly: "atom",     ac: "#38bdf8" },
    apron_mage:      { head: "chefhat", side: "ladle",  belly: "apron",    ac: "#fb7185" },
    gourmet_valkyrie:{ head: "tiara",   side: "fork",   belly: "ribbon",   ac: "#f97316" },
    void_librarian:  { head: "hood",    side: "tome",   belly: "void",     ac: "#c084fc" },
    genesis_valkyrie:{ head: "laurel",  side: "staff",  belly: "star",     ac: "#fef08a" },
    kotodama_dragon: { head: "callig",  side: "scrolls",belly: "scales",   ac: "#60a5fa" },
    quantum_wyrm:    { head: "orbit",   side: "rings",  belly: "wave",     ac: "#22d3ee" },
    synergy_dragon:  { head: "triple",  side: "jets",   belly: "core",     ac: "#facc15" },
    cosmos_dragon:   { head: "galaxy",  side: "stars",  belly: "nebula",   ac: "#a855f7" },
    epic_wyvern:     { head: "quill",   side: "banner", belly: "crest",    ac: "#fb7185" },
    theorem_dragon:  { head: "sigma",   side: "ruler",  belly: "proof",    ac: "#34d399" },
    chroma_phoenix:  { head: "plume",   side: "rainbow",belly: "prism",    ac: "#f472b6" },
    global_griffin:  { head: "globe",   side: "flag",   belly: "wings",    ac: "#38bdf8" },
    eclipse_seraph:  { head: "eclipse", side: "blades", belly: "crescent", ac: "#facc15" },
    akashic_muse:    { head: "lyre",    side: "notes",  belly: "book",     ac: "#e879f9" },
    alpha_bat:       { head: "abc",     side: "fangs",  belly: "bowtie",   ac: "#fde047" },
    mebae_koro:      { head: "flower",  side: "dew",    belly: "leaf",     ac: "#4ade80" },
    flask_spirit:    { head: "bubble",  side: "vapor",  belly: "liquid",   ac: "#38bdf8" },
    palette_mimic:   { head: "beret",   side: "brush",  belly: "dots",     ac: "#f472b6" },
    boss_bundan_guardian: { head: "shield",  side: "pillars",belly: "chain",   ac: "#ef4444" },
    boss_hakushi:         { head: "blank",   side: "pages",  belly: "ink",     ac: "#60a5fa" },
    boss_mujun:           { head: "gears",   side: "pistons",belly: "crack",   ac: "#4ade80" },
    boss_taida:           { head: "boulder", side: "clubs",  belly: "moss",    ac: "#facc15" },
    boss_seal_parallel:   { head: "seal_b",  side: "chains", belly: "eye_b",   ac: "#38bdf8" },
    boss_seal_serial:     { head: "seal_g",  side: "chains", belly: "eye_g",   ac: "#22c55e" },
    boss_seal_unique:     { head: "seal_y",  side: "chains", belly: "eye_y",   ac: "#facc15" }
  };

  function hashId(id){
    var s=String(id||""),h=2166136261;
    for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h*16777619)>>>0;}
    return h>>>0;
  }

  function drawBombMath32(g, sp){
    var c1="#1e293b", c2=sp.c1||"#0ea5e9", c3=sp.c3||"#f97316";
    px(g,13,5,6,3,"#94a3b8"); px(g,15,2,2,4,"#fde68a");
    px(g,16,0,3,2,c3); px(g,18,1,2,2,"#fef08a"); px(g,14,1,2,1,"#ef4444");
    px(g,8,8,16,17,c1); px(g,6,10,20,13,c1); px(g,10,7,12,2,"#334155");
    px(g,8,10,4,4,"#475569"); px(g,9,11,2,2,"#cbd5e1");
    px(g,6,18,20,2,c2); px(g,14,19,4,6,c2); px(g,12,21,8,2,c2);
    px(g,9,13,5,3,"#ffffff"); px(g,18,13,5,3,"#ffffff");
    px(g,11,14,2,2,"#ef4444"); px(g,19,14,2,2,"#ef4444");
    px(g,9,12,5,1,c3); px(g,18,12,5,1,c3);
    px(g,9,25,4,3,"#475569"); px(g,19,25,4,3,"#475569");
  }

  function drawCyberPipo32(g, sp){
    var c1=sp.c1||"#06b6d4", c2=sp.c2||"#a5f3fc", c3=sp.c3||"#fde047";
    px(g,9,3,2,5,"#cbd5e1"); px(g,21,3,2,5,"#cbd5e1");
    px(g,8,1,4,3,c3); px(g,20,1,4,3,"#f472b6");
    px(g,6,8,20,15,c1); px(g,8,7,16,2,c2); px(g,5,12,2,6,"#64748b"); px(g,25,12,2,6,"#64748b");
    px(g,8,10,16,10,"#0f172a");
    px(g,10,13,4,2,"#38bdf8"); px(g,18,13,4,2,"#38bdf8");
    px(g,11,12,2,1,"#ffffff"); px(g,19,12,2,1,"#ffffff");
    px(g,13,17,6,2,"#4ade80");
    px(g,10,23,12,3,"#334155");
    px(g,12,24,2,1,"#22d3ee"); px(g,15,24,2,1,c3); px(g,18,24,2,1,"#f472b6");
    px(g,12,26,3,2,"#38bdf8"); px(g,17,26,3,2,"#38bdf8");
  }

  function drawSpeciesSignature32(g, sp){
    if(!sp)return;
    if(sp.isMetal||sp.shape==="metal_hagure"||sp.shape==="metal_king")return;
    var id=String(sp.id||"");
    var st=SPECIES_STYLE[id];
    var h=hashId(id);
    var ac=(st&&st.ac)||sp.c3||"#facc15";
    var c2=sp.c2||"#e0f2fe";
    var c1=sp.c1||"#38bdf8";

    if(st&&st.custom==="bomb_math"){
      g.clearRect(0,0,32,32);
      px(g,7,27,18,3,"rgba(0,0,0,0.45)");
      drawBombMath32(g,sp);
      return;
    }
    if(st&&st.custom==="cyber_pipo"){
      g.clearRect(0,0,32,32);
      px(g,7,27,18,3,"rgba(0,0,0,0.45)");
      drawCyberPipo32(g,sp);
      return;
    }

    var headType=(st&&st.head)||(["horn","crest","gem","halo","ears","crown","antenna","plume"][h%8]);
    var sideType=(st&&st.side)||(["blade","orb","wing","shield","staff","ring"][(h>>3)%6]);
    var bellyType=(st&&st.belly)||(["dot","bar","diamond","cross","stripe","vmark"][(h>>6)%6]);

    if(headType==="scroll"){ px(g,9,2,14,4,"#fef3c7"); px(g,8,2,2,4,"#b45309"); px(g,22,2,2,4,"#b45309"); }
    else if(headType==="kettle"){ px(g,10,3,12,3,"#94a3b8"); px(g,14,1,4,2,"#f8fafc"); px(g,23,12,5,2,"#94a3b8"); }
    else if(headType==="feather"){ px(g,7,2,6,3,ac); px(g,19,2,6,3,ac); px(g,13,1,6,2,"#ffffff"); }
    else if(headType==="crown"){ px(g,10,2,12,4,"#facc15"); px(g,10,0,2,3,"#fef08a"); px(g,15,0,2,3,"#ffffff"); px(g,20,0,2,3,"#fef08a"); }
    else if(headType==="crystal"){ px(g,14,0,4,6,"#67e8f9"); px(g,11,2,3,5,"#e0f2fe"); px(g,18,2,3,5,"#38bdf8"); }
    else if(headType==="note"){ px(g,16,0,2,7,ac); px(g,18,0,5,2,ac); px(g,13,5,4,3,ac); }
    else if(headType==="halo"){ px(g,10,1,12,2,"#fef08a"); px(g,9,2,2,1,"#ffffff"); px(g,21,2,2,1,"#ffffff"); }
    else if(headType==="antenna"){ px(g,12,1,2,5,ac); px(g,18,1,2,5,ac); px(g,11,0,10,2,"#e0f2fe"); }
    else if(headType==="headband"){ px(g,8,8,16,2,"#ef4444"); px(g,23,8,4,2,"#f87171"); px(g,25,10,3,2,"#ef4444"); }
    else if(headType==="mane"){ px(g,6,5,20,4,"#f59e0b"); px(g,5,9,3,8,"#d97706"); px(g,24,9,3,8,"#d97706"); }
    else if(headType==="compass"){ px(g,13,1,6,6,"#fef08a"); px(g,15,2,2,4,"#ef4444"); }
    else if(headType==="hourglass"){ px(g,12,1,8,2,ac); px(g,14,3,4,2,"#e0f2fe"); px(g,12,5,8,2,ac); }
    else if(headType==="anvil"){ px(g,9,2,14,3,"#64748b"); px(g,12,5,8,2,"#94a3b8"); }
    else if(headType==="cog"){ px(g,12,1,8,6,ac); px(g,14,3,4,2,"#0f172a"); }
    else if(headType==="tri"){ px(g,15,0,2,2,ac); px(g,13,2,6,2,ac); px(g,11,4,10,2,c2); }
    else if(headType==="visor"){ px(g,9,10,14,3,"#0f172a"); px(g,10,11,12,1,"#22d3ee"); }
    else if(headType==="horns"||headType==="horn"){ px(g,8,1,3,6,ac); px(g,21,1,3,6,ac); px(g,7,0,2,3,"#ffffff"); px(g,23,0,2,3,"#ffffff"); }
    else if(headType==="bulb"){ px(g,13,0,6,5,"#fef08a"); px(g,14,5,4,2,"#94a3b8"); }
    else if(headType==="chefhat"){ px(g,10,0,12,5,"#ffffff"); px(g,11,5,10,2,"#e2e8f0"); }
    else if(headType==="tiara"){ px(g,11,2,10,3,"#fde047"); px(g,15,1,2,3,"#f43f5e"); }
    else if(headType==="hood"){ px(g,9,2,14,5,"#3b0764"); px(g,12,4,8,2,ac); }
    else if(headType==="laurel"){ px(g,8,3,5,2,"#4ade80"); px(g,19,3,5,2,"#4ade80"); px(g,13,1,6,2,ac); }
    else if(headType==="callig"){ px(g,14,0,4,6,"#ffffff"); px(g,15,1,2,4,"#0f172a"); }
    else if(headType==="orbit"){ px(g,8,3,16,1,ac); px(g,15,0,2,7,c2); }
    else if(headType==="triple"){ px(g,9,1,3,5,"#38bdf8"); px(g,15,0,3,6,"#facc15"); px(g,21,1,3,5,"#4ade80"); }
    else if(headType==="galaxy"){ px(g,10,2,12,2,"#e879f9"); px(g,14,0,4,6,"#ffffff"); }
    else if(headType==="quill"){ px(g,18,0,6,2,"#ffffff"); px(g,16,2,4,3,ac); }
    else if(headType==="sigma"){ px(g,12,1,8,1,ac); px(g,12,5,8,1,ac); px(g,14,2,2,3,ac); }
    else if(headType==="plume"){ px(g,13,0,6,4,ac); px(g,11,2,3,4,c2); px(g,18,2,3,4,c2); }
    else if(headType==="globe"){ px(g,12,0,8,6,"#0ea5e9"); px(g,14,1,4,4,"#22c55e"); }
    else if(headType==="eclipse"){ px(g,12,0,8,6,"#0f172a"); px(g,11,1,10,4,ac); px(g,13,1,6,4,"#0f172a"); }
    else if(headType==="lyre"){ px(g,11,0,2,6,ac); px(g,19,0,2,6,ac); px(g,13,4,6,2,ac); }
    else if(headType==="beret"){ px(g,9,2,14,4,"#ef4444"); px(g,15,0,2,2,"#0f172a"); }
    else if(headType==="flower"){ px(g,13,0,6,2,"#f472b6"); px(g,11,2,10,2,"#f472b6"); px(g,14,1,4,2,"#fef08a"); }
    else if(headType==="bubble"){ px(g,11,0,4,4,"#e0f2fe"); px(g,18,1,3,3,"#38bdf8"); }
    else if(headType==="abc"){ px(g,11,1,10,3,ac); px(g,13,2,2,1,"#0f172a"); px(g,17,2,2,1,"#0f172a"); }
    else if(headType==="crest"){ px(g,14,0,4,6,ac); px(g,12,3,8,2,c2); }
    else if(headType==="gem"){ px(g,14,1,4,5,ac); px(g,15,2,2,2,"#ffffff"); }
    else if(headType==="ears"){ px(g,9,1,3,5,c2); px(g,20,1,3,5,c2); px(g,10,2,1,3,ac); px(g,21,2,1,3,ac); }
    else { px(g,11,1,10,3,ac); px(g,15,0,2,5,"#ffffff"); }

    if(sideType==="brush"||sideType==="staff"||sideType==="lance"||sideType==="blade"){
      px(g,2,8,2,16,c2); px(g,1,6,4,3,ac);
    }else if(sideType==="hammer"||sideType==="wrench"||sideType==="fork"||sideType==="ladle"){
      px(g,27,9,2,14,"#cbd5e1"); px(g,25,6,6,4,ac);
    }else if(sideType==="tome"||sideType==="map"||sideType==="shield"||sideType==="scrolls"){
      px(g,1,13,5,7,ac); px(g,2,14,3,5,"#ffffff");
    }else if(sideType==="tail"){
      px(g,26,18,4,6,c1); px(g,28,15,3,4,c2);
    }else if(sideType==="wings"||sideType==="rainbow"||sideType==="jets"){
      px(g,0,10,4,8,ac); px(g,28,10,4,8,ac); px(g,1,12,2,4,"#ffffff"); px(g,29,12,2,4,"#ffffff");
    }else if(sideType==="wifi"||sideType==="notes"||sideType==="music"||sideType==="stars"||sideType==="shards"){
      px(g,2,7,3,3,ac); px(g,27,7,3,3,ac); px(g,3,18,2,2,"#ffffff"); px(g,27,18,2,2,"#ffffff");
    }else{
      px(g,2,11,3,6,ac); px(g,27,11,3,6,c2);
    }

    var stNo=Number(sp.stageNo||0);
    if(stNo>=12){
      var colA=stNo%2===0?ac:"#ffffff";
      px(g,3,23,4,3,c1); px(g,25,23,4,3,c2);
      px(g,13+(stNo%3),20,4,3,colA);
      if(id.indexOf("_m2")!==-1){ px(g,4,5,3,3,ac); px(g,25,5,3,3,ac); }
      if(id.indexOf("boss_")===0){ px(g,1,2,4,4,"#fef08a"); px(g,27,2,4,4,"#fef08a"); }
    } else if(bellyType==="glasses"){
      px(g,10,10,5,4,"#fef08a"); px(g,17,10,5,4,"#fef08a"); px(g,15,11,2,1,"#fef08a");
    } else if(bellyType==="diamond"||bellyType==="prism"||bellyType==="gem"){
      px(g,15,19,2,5,ac); px(g,13,21,6,2,"#ffffff");
    } else if(bellyType==="cross"||bellyType==="plus"){
      px(g,15,19,2,5,ac); px(g,13,21,6,1,ac);
    } else if(bellyType==="stripe"||bellyType==="jersey"){
      px(g,10,20,12,2,ac); px(g,11,23,10,1,"#ffffff");
    } else {
      var bx=11+(h%5), by=19+((h>>2)%3);
      px(g,bx,by,4,2,ac); px(g,bx+1,by,2,1,"#ffffff");
    }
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
  // Phase 110 Plan C: 新規8シルエット(計29種) ＋ 8層パーツ合成描画エンジン
  var EXTRA_SHAPES={crystal:1,serpent:1,beetle:1,clockwork:1,jelly:1,wisp:1,titan:1,griffin:1};
  function drawExtraSilhouette32(g,sp){
    var sh=String(sp&&sp.shape||""),c1=sp.c1||"#38bdf8",c2=sp.c2||"#1d4ed8",c3=sp.c3||"#fde047";
    if(sh==="crystal"){
      px(g,13,3,6,4,c3);px(g,10,7,12,7,c1);px(g,8,14,16,8,c1);px(g,11,22,10,4,c2);
      px(g,12,8,3,9,"#ffffff");px(g,11,13,3,2,"#0f172a");px(g,18,13,3,2,"#0f172a");
      px(g,12,13,1,1,c3);px(g,19,13,1,1,c3);return true;
    }
    if(sh==="serpent"){
      px(g,11,4,10,7,c1);px(g,9,6,3,4,c2);px(g,20,6,3,4,c2);
      px(g,12,7,2,2,c3);px(g,18,7,2,2,c3);px(g,13,11,6,6,c1);
      px(g,8,15,12,5,c2);px(g,12,19,12,5,c1);px(g,6,23,14,3,c2);px(g,14,16,4,2,c3);return true;
    }
    if(sh==="beetle"){
      px(g,13,3,2,5,c3);px(g,17,3,2,5,c3);px(g,14,2,4,2,c3);
      px(g,10,8,12,6,c2);px(g,7,13,18,11,c1);px(g,15,13,2,11,c2);
      px(g,11,10,2,2,"#fef08a");px(g,19,10,2,2,"#fef08a");
      px(g,4,15,3,2,c2);px(g,25,15,3,2,c2);px(g,4,20,3,2,c2);px(g,25,20,3,2,c2);return true;
    }
    if(sh==="clockwork"){
      px(g,10,4,12,3,c3);px(g,9,7,14,10,c1);px(g,11,10,10,4,"#0f172a");
      px(g,12,11,3,2,c3);px(g,17,11,3,2,c3);px(g,6,17,20,8,c2);
      px(g,12,18,8,6,c1);px(g,15,19,2,4,c3);px(g,15,21,4,1,c3);
      px(g,4,13,2,8,c3);px(g,26,13,2,8,c3);return true;
    }
    if(sh==="jelly"){
      px(g,9,5,14,4,c2);px(g,6,9,20,8,c1);px(g,8,7,16,4,c1);px(g,9,9,4,2,"#ffffff");
      px(g,11,12,3,3,"#0f172a");px(g,18,12,3,3,"#0f172a");px(g,12,12,1,1,"#ffffff");px(g,19,12,1,1,"#ffffff");
      px(g,8,17,3,8,c2);px(g,13,17,2,9,c3);px(g,17,17,2,9,c3);px(g,21,17,3,8,c2);return true;
    }
    if(sh==="wisp"){
      px(g,14,2,4,4,c3);px(g,11,6,10,5,c2);px(g,8,11,16,10,c1);px(g,11,21,10,4,c2);
      px(g,13,25,6,2,c3);px(g,11,13,3,3,"#ffffff");px(g,18,13,3,3,"#ffffff");
      px(g,12,14,2,2,"#0f172a");px(g,19,14,2,2,"#0f172a");return true;
    }
    if(sh==="titan"){
      px(g,10,4,12,7,c1);px(g,12,7,3,2,c3);px(g,17,7,3,2,c3);
      px(g,5,11,22,12,c1);px(g,2,12,4,11,c2);px(g,26,12,4,11,c2);
      px(g,11,14,10,6,c2);px(g,14,15,4,4,c3);px(g,8,23,6,4,"#1e293b");px(g,18,23,6,4,"#1e293b");return true;
    }
    if(sh==="griffin"){
      px(g,2,6,8,10,c2);px(g,22,6,8,10,c2);px(g,4,8,5,6,c3);px(g,23,8,5,6,c3);
      px(g,11,5,10,8,c1);px(g,14,10,4,3,c3);px(g,12,7,2,2,"#0f172a");px(g,18,7,2,2,"#0f172a");
      px(g,9,13,14,10,c1);px(g,11,15,10,6,c2);px(g,9,23,4,4,c3);px(g,19,23,4,4,c3);return true;
    }
    return false;
  }
  function drawCompositeParts32(g,sp){
    if(!g||!sp||!sp.parts)return;
    var p=sp.parts,c2=sp.c2||"#38bdf8",c3=sp.c3||"#fde047";
    // 1. Wing layer
    if(p.wing&&p.wing!=="none"){
      if(p.wing==="feather"){px(g,1,8,5,9,"#f8fafc");px(g,26,8,5,9,"#f8fafc");px(g,2,10,3,5,c3);px(g,27,10,3,5,c3);}
      else if(p.wing==="bat"){px(g,1,7,5,10,c2);px(g,26,7,5,10,c2);px(g,2,15,3,2,"#0f172a");px(g,27,15,3,2,"#0f172a");}
      else if(p.wing==="crystal"){px(g,1,6,4,11,"#bae6fd");px(g,27,6,4,11,"#bae6fd");px(g,2,8,2,7,c3);px(g,28,8,2,7,c3);}
      else if(p.wing==="solar"){px(g,0,5,5,12,c3);px(g,27,5,5,12,c3);px(g,1,7,3,8,"#ffffff");px(g,28,7,3,8,"#ffffff");}
    }
    // 2. Horn layer
    if(p.horn&&p.horn!=="none"){
      if(p.horn==="twin"){px(g,8,2,2,4,c3);px(g,22,2,2,4,c3);}
      else if(p.horn==="unicorn"){px(g,15,0,2,5,"#ffffff");px(g,15,1,2,2,c3);}
      else if(p.horn==="antler"){px(g,7,1,2,4,c3);px(g,5,2,2,2,c3);px(g,23,1,2,4,c3);px(g,25,2,2,2,c3);}
      else if(p.horn==="cyber"){px(g,9,1,1,4,"#22d3ee");px(g,22,1,1,4,"#22d3ee");px(g,8,0,3,2,c3);px(g,21,0,3,2,c3);}
    }
    // 3. Crown / Halo layer
    if(p.crown&&p.crown!=="none"){
      if(p.crown==="gold"){px(g,11,1,10,3,"#facc15");px(g,12,0,2,2,"#fef08a");px(g,15,0,2,2,"#ffffff");px(g,18,0,2,2,"#fef08a");}
      else if(p.crown==="halo"){px(g,9,0,14,1,"#fef08a");px(g,8,1,2,1,c3);px(g,22,1,2,1,c3);}
      else if(p.crown==="tiara"){px(g,11,2,10,2,c3);px(g,15,0,2,3,"#38bdf8");}
      else if(p.crown==="laurel"){px(g,9,2,3,2,"#4ade80");px(g,20,2,3,2,"#4ade80");px(g,13,1,6,2,"#86efac");}
    }
    // 4. Shield layer
    if(p.shield&&p.shield!=="none"){
      px(g,2,15,5,8,c2);px(g,3,16,3,6,c3);
      if(p.shield==="hex")px(g,4,18,1,2,"#ffffff");
    }
    // 5. Staff / Weapon layer
    if(p.staff&&p.staff!=="none"){
      px(g,26,9,2,16,"#cbd5e1");
      if(p.staff==="rod"||p.staff==="orb"){px(g,25,6,4,4,c3);px(g,26,7,2,2,"#ffffff");}
      else if(p.staff==="spear"){px(g,26,5,2,4,"#f8fafc");px(g,25,8,4,2,c3);}
      else if(p.staff==="halberd"){px(g,24,7,5,4,c3);px(g,25,8,2,2,"#ffffff");}
    }
    // 6. Floating Ring layer
    if(p.ring&&p.ring!=="none"){
      if(p.ring==="orbit"){px(g,4,4,2,2,c3);px(g,26,22,2,2,c3);}
      else if(p.ring==="moons"){px(g,3,5,3,3,"#fef08a");px(g,26,5,3,3,"#38bdf8");}
      else if(p.ring==="gear"){px(g,2,11,2,2,c3);px(g,28,11,2,2,c3);px(g,2,21,2,2,c3);px(g,28,21,2,2,c3);}
    }
    // 7. Aura sparks
    if(p.aura&&p.aura!=="none"){
      var ac=p.aura==="flame"?"#fb923c":(p.aura==="frost"?"#bae6fd":(p.aura==="thunder"?"#fde047":"#f472b6"));
      px(g,3,3,2,2,ac);px(g,27,3,2,2,ac);px(g,4,24,2,2,ac);px(g,26,24,2,2,ac);
    }
    // 8. Chest Crest
    if(p.crest){
      if(p.crest==="star"){px(g,15,17,2,2,"#ffffff");px(g,14,17,4,1,c3);}
      else if(p.crest==="diamond"){px(g,15,16,2,4,c3);px(g,14,17,4,2,"#ffffff");}
      else if(p.crest==="cross"){px(g,15,16,2,4,c3);px(g,14,17,4,1,c3);}
      else if(p.crest==="rune"){px(g,14,17,4,2,c3);px(g,15,18,2,1,"#0f172a");}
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
          if(!EXTRA_SHAPES[sp.shape]||!drawExtraSilhouette32(cg,sp))drawCustom32(cg,sp);
        }
        var sg=cv.getContext&&cv.getContext("2d");
        if(sg){
          drawSpeciesSignature32(sg,sp);
          drawCompositeParts32(sg,sp);
          if(info.kind==="boss"||info.kind==="super"||info.kind==="omega"){
            px(sg,11,0,10,2,sp.c3||"#facc15");px(sg,15,0,2,1,"#ffffff");
          }
        }
        return;
      }
      var tmp=document.createElement("canvas");tmp.width=32;tmp.height=32;
      if(ok){orig(tmp,sp);}
      else{
        var tg=tmp.getContext("2d");tg.imageSmoothingEnabled=false;
        if(!EXTRA_SHAPES[sp.shape]||!drawExtraSilhouette32(tg,sp))drawCustom32(tg,sp);
      }
      var tgSig=tmp.getContext&&tmp.getContext("2d");
      if(tgSig){drawSpeciesSignature32(tgSig,sp);drawCompositeParts32(tgSig,sp);}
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
  SL.V14Avatar={_ready:true,KNOWN:KNOWN,SPECIES_STYLE:SPECIES_STYLE,calcTier:calcTier,drawCustom32:drawCustom32,drawSpeciesSignature32:drawSpeciesSignature32,wrapDraw:wrapDraw};
})();
