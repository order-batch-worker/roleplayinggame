// v12 Original RPG BGM Library (21 Distinct Copyright-Cleared Tracks)
(function() {
  window.SL = window.SL || {};
  var CH = {
    C:["C4","E4","G4","C3"], Cm:["C4","Eb4","G4","C3"], C7:["C4","E4","Bb4","C3"],
    Cs:["Cs4","F4","Gs4","Cs3"], Csm:["Cs4","E4","Gs4","Cs3"],
    Db:["Db4","F4","Ab4","Db2"], D:["D4","Fs4","A4","D3"], Dm:["D4","F4","A4","D2"], D7:["D4","Fs4","C5","D2"],
    Eb:["Eb4","G4","Bb4","Eb2"], E:["E4","Gs4","B4","E2"], Em:["E4","G4","B4","E2"], E7:["E4","Gs4","D5","E2"],
    F:["F4","A4","C5","F2"], Fm:["F4","Ab4","C5","F2"], F7:["F4","A4","Eb5","F2"],
    Fsm:["Fs4","A4","Cs5","Fs2"], Fsdim:["Fs4","A4","C5","Fs2"],
    Gb:["Gb4","Bb4","Db5","Gb2"], G:["G4","B4","D5","G2"], Gm:["G4","Bb4","D5","G2"], G7:["G4","B4","F5","G2"],
    Ab:["Ab4","C5","Eb5","Ab2"], Gs:["Gs4","C5","Ds5","Gs2"], Gsm:["Gs4","B4","Ds5","Gs2"],
    A:["A4","Cs5","E5","A2"], Am:["A4","C5","E5","A2"], A7:["A4","Cs5","G5","A2"],
    Bb:["Bb4","D5","F5","Bb2"], Bbm:["Bb4","Db5","F5","Bb2"], Bb7:["Bb4","D5","Ab5","Bb2"],
    B:["B4","Ds5","Fs5","B2"], Bm:["B4","D5","Fs5","B2"], B7:["B4","Ds5","A5","B2"], Bdim:["B4","D5","F5","B2"]
  };
  function build(cfg) {
    var lead = cfg.lead.trim().split(/\s+/);
    var chords = cfg.ch.trim().split(/\s+/);
    var m = cfg.m || 4, bs = cfg.bs || "march";
    var harm = [], arp = [], bass = [];
    for (var i = 0; i < chords.length; i++) {
      var c = CH[chords[i]] || CH.C;
      var root = c[3], rHi = root.replace(/(\d)$/, function(_, d) { return String(Number(d) + 1); });
      for (var b = 0; b < m; b++) {
        harm.push(b === 0 ? c[1] : "-");
        if (m === 3) {
          arp.push(bs === "waltz" ? (b === 0 ? "R" : (b === 1 ? c[0] : c[2])) : c[b % 3]);
          bass.push(b === 0 ? root : "-");
        } else if (bs === "pad") {
          arp.push(c[b % 3]); bass.push(b === 0 ? root : "-");
        } else if (bs === "oct") {
          arp.push(b % 2 === 0 ? c[0] : c[2]); bass.push(b % 2 === 0 ? root : rHi);
        } else if (bs === "heavy") {
          arp.push(c[b % 3]); bass.push(b === 3 ? rHi : root);
        } else {
          arp.push(b === 0 ? c[0] : (b === 2 ? c[2] : c[1]));
          bass.push(b === 0 ? root : (b === 2 ? rHi : "-"));
        }
      }
    }
    return {
      tempo: cfg.t, li: cfg.li, lv: cfg.lv || 0.24, hi: cfg.hi || "strings", hv: cfg.hv || 0.13,
      ai: cfg.ai || "harp", av: cfg.av || 0.11, bi: cfg.bi || "bass", bv: cfg.bv || 0.25,
      dv: cfg.dv || 0, bell: !!cfg.bell, lead: lead, harm: harm, arp: arp, bass: bass,
      drum: cfg.dr ? cfg.dr.trim().split(/\s+/) : ["."]
    };
  }

  window.SL.BGM_TRACKS_V12 = {
    title: build({ t:185, m:4, li:"brass", lv:0.25, hi:"strings", ai:"harp", bs:"march", dv:0.20,
      ch: "C C F G Dm F C G C Em F C G F C G7",
      lead: "G4 - C5 E5 G5 - - E5 F5 E5 D5 C5 D5 - - R A4 - D5 F5 A5 - G5 F5 E5 D5 C5 D5 G5 - - R E5 - G5 C6 B5 A5 G5 - F5 - A5 G5 E5 - D5 C5 D5 E5 F5 G5 A5 - B5 - C6 - - - R - - R",
      dr: "T . S . T . S S T . S . T S T S" }),
    home: build({ t:245, m:3, li:"box", lv:0.26, hi:"flute", hv:0.10, ai:"harp", av:0.13, bv:0.18, bs:"arp",
      ch: "G D C G Am C G D G D C G C D G G",
      lead: "B4 D5 G5 Fs5 - D5 E5 G5 C5 D5 - - C5 E5 A5 G5 Fs5 E5 D5 - B4 A4 - - B4 D5 G5 A5 - B5 G5 E5 C5 D5 - - E5 G5 Fs5 D5 B4 A4 G4 - - R - -" }),
    town: build({ t:200, m:3, li:"flute", lv:0.25, hi:"strings", hv:0.11, ai:"harp", av:0.14, bv:0.22, bs:"arp",
      ch: "F F Bb F Bb C C C7 F F C Dm Gm F C7 F",
      lead: "C5 F5 G5 A5 - G5 F5 E5 D5 C5 - - D5 E5 F5 G5 - A5 G5 F5 E5 G5 - - A5 - Bb5 C6 - A5 G5 F5 G5 A5 - - Bb5 A5 G5 A5 G5 F5 E5 D5 E5 F5 - -" }),
    school: build({ t:172, m:4, li:"harpsi", lv:0.23, hi:"flute", hv:0.13, ai:"harp", av:0.09, bv:0.21, bs:"march", dv:0.08,
      ch: "D G A D Em A Em A7 D G A G D A7 D D",
      lead: "D5 Fs5 A5 Fs5 G5 B5 A5 - Fs5 E5 D5 E5 Fs5 - D5 R E5 G5 B5 G5 A5 Cs6 B5 A5 G5 Fs5 E5 Fs5 A5 - - R D6 Cs6 B5 A5 G5 Fs5 E5 D5 E5 Fs5 G5 A5 B5 - A5 - Fs5 A5 G5 E5 D5 Fs5 E5 Cs5 D5 - - - R - - R",
      dr: ". . H . . . H . . . H . K . H ." }),
    city: build({ t:168, m:3, li:"brass", lv:0.21, hi:"strings", hv:0.14, ai:"harpsi", av:0.11, bv:0.25, bs:"waltz", dv:0.14,
      ch: "Bb Bb Eb Bb Cm F Cm F7 Eb Bb F Gm Cm F7 Bb Bb",
      lead: "F5 Bb5 C6 D6 - C6 Bb5 A5 G5 F5 - D5 Eb5 G5 Bb5 A5 - C6 Bb5 G5 Eb5 F5 - - G5 Bb5 Eb6 D6 - Bb5 C6 A5 F5 Bb5 - - Eb5 G5 C6 Bb5 - A5 Bb5 - - R - -",
      dr: "T . H T . H T . H T . S" }),
    field: build({ t:176, m:3, li:"horn", lv:0.26, hi:"strings", hv:0.14, ai:"harp", av:0.12, bv:0.28, bs:"waltz", dv:0.15,
      ch: "G G Bm C D D G C D G G G Am Bm D C D Em D G Bm Am G D C D7 G G",
      lead: "D5 G5 A5 B5 - A5 G5 - D5 E5 Fs5 G5 A5 - G5 Fs5 - D5 G5 A5 B5 C6 - B5 A5 G5 Fs5 G5 - - R - D5 B5 - G5 C6 - A5 D6 C6 B5 A5 - - E5 Fs5 G5 A5 - B5 G5 E5 D5 D5 - - D5 G5 B5 D6 - B5 C6 B5 A5 B5 - G5 A5 G5 Fs5 E5 Fs5 G5 A5 - Fs5 G5 - - R - R",
      dr: "T . H T . H T . S T . H" }),
    continent: build({ t:166, m:3, li:"brass", lv:0.25, hi:"horn", hv:0.16, ai:"strings", av:0.10, bv:0.29, bs:"waltz", dv:0.18,
      ch: "Eb Eb Bb Eb Fm Ab Eb Bb Eb Bb Cm Ab Eb Bb Bb Eb G Ab Bb Cm Bb7 Eb Eb",
      lead: "Bb4 Eb5 F5 G5 - Bb5 Ab5 G5 F5 G5 - - C5 F5 G5 Ab5 - C6 Bb5 Ab5 G5 F5 - - G5 Bb5 Eb6 D6 - C6 Bb5 - G5 Ab5 Bb5 C6 Bb5 G5 Eb5 F5 - G5 F5 - - Bb4 Eb5 G5 Bb5 - Ab5 G5 F5 Eb5 F5 - Ab5 G5 Bb5 C6 D6 - Bb5 Eb6 - - R - R",
      dr: "T . S T . H T . S T S H" }),
    shrine: build({ t:242, m:4, li:"organ", lv:0.22, hi:"strings", hv:0.14, ai:"harp", av:0.14, bv:0.24, bs:"pad", bell:1,
      ch: "Dm Dm C C F G Dm Dm Dm Am G C Dm G Dm Dm",
      lead: "D5 - F5 E5 D5 - A4 - C5 - E5 D5 C5 - - - F5 - G5 A5 G5 - E5 - F5 E5 D5 C5 D5 - - - A5 - G5 F5 E5 - D5 - G5 - F5 E5 D5 - C5 - D5 - E5 F5 G5 - E5 - D5 - - - R - - -" }),
    altar: build({ t:230, m:4, li:"bell", lv:0.20, hi:"strings", hv:0.17, ai:"harp", av:0.15, bv:0.20, bs:"pad",
      ch: "A E D A Bm A E E A Fsm E D Bm E7 A A",
      lead: "E5 - A5 - Gs5 - E5 - Fs5 - A5 - E5 - - - D5 - Fs5 - Cs5 - E5 - B4 - Cs5 D5 E5 - - - A5 - B5 - Cs6 - A5 - B5 - Gs5 - Fs5 - - - D5 - E5 Fs5 E5 - Gs5 - A5 - - - R - - -" }),
    tower: build({ t:158, m:4, li:"strings", lv:0.23, hi:"organ", hv:0.14, ai:"harp", av:0.15, bv:0.26, bs:"march", dv:0.16,
      ch: "Cm Cm Fm Cm Eb Cm G G7 Cm G Ab G Cm Fm G7 Cm",
      lead: "C5 - Eb5 D5 C5 - G4 - Ab4 G4 Ab4 B4 C5 - - R Eb5 - G5 F5 Eb5 - C5 - D5 C5 B4 C5 D5 - - R G5 - F5 Eb5 D5 - Eb5 F5 Eb5 - D5 C5 B4 - G4 - C5 D5 Eb5 F5 G5 - Ab5 - G5 F5 Eb5 D5 C5 - - R",
      dr: "K . H . K . S . K . H . T . S S" }),
    castle: build({ t:188, m:4, li:"brass", lv:0.26, hi:"organ", hv:0.17, ai:"strings", av:0.10, bi:"subbass", bv:0.31, bs:"march", dv:0.25,
      ch: "Em Em C B7 Em G Am Em Em B7 C B7 Em F B7 Em",
      lead: "E4 - G4 Fs4 E4 - B4 - C5 - B4 A4 B4 - - R E5 - D5 C5 B4 - G4 - A4 G4 Fs4 Ds4 E4 - - R G5 - Fs5 E5 Ds5 - B4 - C5 B4 A4 G4 Fs4 - B4 - E5 - Ds5 E5 F5 - E5 D5 C5 - B4 - E5 - - R",
      dr: "D . T S D . T S D . T S T S T S" }),
    throne: build({ t:255, m:4, li:"organ", lv:0.26, hi:"brass", hv:0.16, ai:"bell", av:0.09, bi:"subbass", bv:0.33, bs:"pad", dv:0.24,
      ch: "Bbm Bbm Bdim C7 Gb Fm E7 F7",
      lead: "Bb3 - - - Db4 - C4 - B3 - - - F4 - E4 - Gb4 - F4 Db4 C4 - - - Db4 - E4 - F4 - - R",
      dr: "D . . . . . T . D . . . T . . ." }),
    hidden_dungeon: build({ t:150, m:4, li:"flute", lv:0.23, hi:"strings", hv:0.14, ai:"harp", av:0.16, bv:0.27, bs:"march", dv:0.18,
      ch: "Fsm Fsm D Fsm A E Bm Cs D A Bm Fsm Gsm D Cs Fsm",
      lead: "Fs5 - A5 Gs5 Fs5 - Cs5 - D5 Cs5 B4 Cs5 A4 - - R Cs5 - E5 Fs5 Gs5 - A5 - B5 A5 Gs5 Fs5 Gs5 - - R A5 - Gs5 Fs5 E5 - Cs5 - D5 - E5 Fs5 Cs5 - A4 - B4 Cs5 D5 E5 Fs5 - Gs5 - A5 Gs5 Fs5 E5 Fs5 - - R",
      dr: "K . H . H . S . K . H . T . S H" }),
    wedding: build({ t:224, m:3, li:"organ", lv:0.22, hi:"strings", hv:0.14, ai:"harp", av:0.15, bv:0.22, bs:"arp", bell:1,
      ch: "Bb Bb F Bb Eb Bb Cm F7 Bb F Gm Dm Eb F7 Bb Bb",
      lead: "F5 - - Bb5 - D6 C6 Bb5 A5 Bb5 - - G5 - Bb5 A5 G5 F5 Eb5 - G5 F5 - - D5 F5 Bb5 A5 - C6 Bb5 A5 G5 F5 - - Eb5 G5 Bb5 F5 A5 C6 Bb5 - - R - -" }),
    ending: build({ t:214, m:4, li:"strings", lv:0.25, hi:"horn", hv:0.17, ai:"harp", av:0.14, bv:0.26, bs:"pad", dv:0.12,
      ch: "C Em F G Dm Am G C C Am F C F C G7 C",
      lead: "E5 - G5 C6 B5 - A5 G5 A5 - G5 E5 D5 - - R F5 - A5 G5 E5 - D5 C5 D5 E5 F5 G5 E5 - - R G5 - C6 D6 E6 - D6 C6 A5 - C6 B5 G5 - - R F5 G5 A5 B5 C6 - G5 E5 D5 - G5 B5 C6 - - -",
      dr: "T . . . . . . . T . . . . . S ." }),
    battle: build({ t:134, m:4, li:"lead", lv:0.23, hi:"brass", hv:0.13, ai:"strings", av:0.10, bv:0.29, bs:"oct", dv:0.23,
      ch: "Dm Dm G C Dm Am Dm A7 Dm Dm G Dm C Gm A7 A7",
      lead: "D5 R F5 G5 A5 - G5 F5 G5 R A5 B5 C6 - A5 G5 F5 E5 D5 F5 A5 - G5 E5 D5 - - - R - A4 C5 D5 R F5 A5 D6 - C6 A5 B5 R A5 G5 A5 - F5 D5 E5 F5 G5 A5 Bb5 - A5 G5 A5 - - - R - A5 G5",
      dr: "K H S H K K S H K H S H K K S S" }),
    rare_battle: build({ t:112, m:4, li:"harpsi", lv:0.24, hi:"bell", hv:0.15, ai:"lead", av:0.09, bv:0.27, bs:"oct", dv:0.22,
      ch: "Am G F D C G E E7",
      lead: "A5 E5 C6 E5 B5 E5 D6 E5 C6 B5 A5 G5 Fs5 G5 A5 B5 C6 G5 E6 G5 D6 G5 F6 E6 D6 C6 B5 A5 Gs5 B5 E6 R",
      dr: "K H S H K H S S" }),
    boss: build({ t:120, m:4, li:"brass", lv:0.28, hi:"organ", hv:0.19, ai:"strings", av:0.11, bi:"subbass", bv:0.35, bs:"heavy", dv:0.30,
      ch: "Em F Em Bb Am Dm B7 B7 Em D C B7 Am Em B7 Em",
      lead: "E5 - - B4 F5 E5 Ds5 B4 E5 - G5 - Bb5 - A5 G5 A5 - - E5 Bb5 A5 G5 F5 E5 - Ds5 - B4 - - R E5 G5 B5 E6 D6 C6 B5 A5 G5 F5 E5 G5 Fs5 - Ds5 B4 C6 - B5 A5 G5 - Fs5 E5 Ds5 F5 E5 Ds5 E5 - - R",
      dr: "D K S H D K S S C K S H D S D S" }),
    lastboss: build({ t:112, m:4, li:"brass", lv:0.29, hi:"organ", hv:0.22, ai:"harpsi", av:0.13, bi:"subbass", bv:0.36, bs:"oct", dv:0.32,
      ch: "Cm Fsdim Db G7 Ab Cm Dm G7 Fm Bdim Eb Ab Fsdim G7 G7 Cm",
      lead: "C5 - - G5 Fs5 F5 Eb5 D5 Db5 - - G5 B5 - - R C6 - Bb5 Ab5 G5 Fs5 G5 Eb5 D5 Eb5 F5 Ab5 G5 - - R Ab5 - C6 - B5 Ab5 G5 F5 G5 - Db6 - C6 Bb5 Ab5 G5 Fs5 G5 Ab5 C6 B5 - G5 D5 Eb5 - D5 - C6 - - R",
      dr: "C K S K D K S S C K S K D S D S" }),
    superboss: build({ t:102, m:4, li:"lead", lv:0.27, hi:"brass", hv:0.22, ai:"organ", av:0.15, bi:"subbass", bv:0.36, bs:"heavy", dv:0.32,
      ch: "Fm C Gb Ab Db C C7 Fm Bbm Db Eb C7 Fm Db C7 Fm",
      lead: "F5 Gb5 Ab5 C6 F6 E6 Db6 C6 Gb5 F5 E5 G5 Ab5 - C6 - Db6 C6 Bb5 Ab5 Gb5 F5 E5 G5 C6 Db6 C6 Bb5 Ab5 - - R Bb5 Db6 F6 Gb6 F6 E6 Db6 C6 G5 Bb5 Eb6 Db6 C6 - G5 E5 F5 Ab5 C6 Db6 E6 - F6 - Gb6 - E6 - F6 - - R",
      dr: "C K S K D K S S C K S K D S S S" }),
    victory: build({ t:192, m:4, li:"flute", lv:0.22, hi:"strings", hv:0.15, ai:"harp", av:0.15, bv:0.20, bs:"pad", dv:0.08,
      ch: "C Em F C G F Am G C Em F C F G7 C C",
      lead: "C6 - G5 E5 G5 - A5 G5 F5 - A5 G5 E5 - - R D5 E5 F5 G5 A5 - G5 F5 E5 - D5 C5 D5 - - R E5 - G5 C6 B5 - A5 G5 A5 - C6 B5 G5 - - R F5 - A5 G5 E5 - G5 D5 C5 - - - R - G5 R",
      dr: "T . H . . . H ." })
  };

/* V14_DARK_BOSS_BGM_START */
  (function () {
    var lib = window.SL && window.SL.BGM_TRACKS_V12;
    if (!lib || typeof build !== "function" || typeof CH !== "object") return;
    if (!CH.Csdim) CH.Csdim = ["Cs4", "E4", "G4", "Cs2"];
    if (!CH.Ddim)  CH.Ddim  = ["D4", "F4", "Ab4", "D2"];
    if (!CH.Adim)  CH.Adim  = ["A4", "C5", "Eb5", "A2"];
    if (!CH.Gdim)  CH.Gdim  = ["G4", "Bb4", "Db5", "G2"];

    var prevBoss = lib.boss || {};
    var prevLast = lib.lastboss || {};
    var prevSup  = lib.superboss || {};

    // 重厚ダーク専用ボスBGM（Dフリジアン／Dハーモニックマイナー基調・荘厳オルガン＆低音ブラス）
    var darkBoss = build({
      t: 134, m: 4,
      li: "brass",   lv: 0.30,
      hi: "organ",   hv: 0.24,
      ai: "strings", av: 0.14,
      bi: prevBoss.bi || "bass", bv: Math.max(0.24, prevBoss.bv || 0.22),
      bs: "march",
      ch: "Dm Eb Dm A7 Bb Gm Csdim A7 Dm Eb Gm A7 Bb Ddim A7 Dm",
      lead: "D4 - - A4 Bb4 A4 G4 F4 Eb4 - - G4 A4 - - R D5 - C5 Bb4 A4 Gs4 A4 F4 E4 - G4 F4 E4 Cs4 D4 - D4 F4 A4 D5 Eb5 - D5 C5 Bb4 - A4 G4 F4 - E4 - D5 - - A4 Bb4 A4 G4 F4 E4 Cs4 A3 Cs4 D4 - - R",
      dr: "D K S K D K D S C K S K D S D S"
    });
    darkBoss._darkBossV4 = true;
    darkBoss._mood = "heavy_dark_boss";
    lib.boss = darkBoss;

    var darkLast = build({
      t: 124, m: 4,
      li: "brass",  lv: 0.31,
      hi: "organ",  hv: 0.26,
      ai: "harpsi", av: 0.15,
      bi: prevLast.bi || "bass", bv: Math.max(0.25, prevLast.bv || 0.23),
      bs: "march",
      ch: "Cm Db Cm G7 Ab Fm Bdim G7 Cm Fsdim Ab G7 Fm Ddim G7 Cm",
      lead: "C4 - - G4 Ab4 G4 F4 Eb4 Db4 - - F4 G4 - - R C5 - Bb4 Ab4 G4 Fs4 G4 Eb4 D4 - F4 Eb4 D4 B3 C4 - C4 Eb4 G4 C5 Db5 - C5 Bb4 Ab4 - G4 F4 Eb4 - D4 - C5 - - G4 Ab4 G4 F4 Eb4 D4 B3 G3 B3 C4 - - R",
      dr: "C K D K D K S S C K D K D S D S"
    });
    darkLast._darkBossV4 = true;
    darkLast._mood = "heavy_dark_lastboss";
    lib.lastboss = darkLast;

    var darkSup = build({
      t: 114, m: 4,
      li: "lead",  lv: 0.29,
      hi: "brass", hv: 0.25,
      ai: "organ", av: 0.18,
      bi: prevSup.bi || "bass", bv: Math.max(0.25, prevSup.bv || 0.23),
      bs: "march",
      ch: "Fm Gb Fm C7 Db Bbm Gdim C7 Fm Bdim Db C7 Bbm Gb C7 Fm",
      lead: "F4 - - C5 Db5 C5 Bb4 Ab4 Gb4 - - Bb4 C5 - - R F5 - Eb5 Db5 C5 B4 C5 Ab4 G4 - Bb4 Ab4 G4 E4 F4 - F4 Ab4 C5 F5 Gb5 - F5 Eb5 Db5 - C5 Bb4 Ab4 - G4 - F5 - - C5 Db5 C5 Bb4 Ab4 G4 E4 C4 E4 F4 - - R",
      dr: "C K D K D K D S C K D K D S S S"
    });
    darkSup._darkBossV4 = true;
    darkSup._mood = "heavy_dark_superboss";
    lib.superboss = darkSup;
  })();
/* V14_DARK_BOSS_BGM_END */
})();
