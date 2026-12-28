/* v14_exp_ui.js - Phase 110: MAX_LV=1000 & 2.5-Year Non-Overflow Growth Curve */
(function(){
  var SL = window.SL = window.SL || {};
  var MAX_LV = 1000;
  SL.MAX_LV = MAX_LV;

  function stepNeed(lv){
    var n = Math.max(1, Math.min(MAX_LV, Math.floor(Number(lv) || 1)));
    if (n >= MAX_LV) return 0;
    if (n <= 1) return 18;
    if (n <= 56) {
      var b = 18 * Math.pow(1.38, Math.min(n - 1, 14));
      if (n > 15) b *= Math.pow(1.16, Math.min(n - 15, 15));
      if (n > 30) b *= Math.pow(1.12, Math.min(n - 30, 26));
      return Math.round(b);
    }
    // Lv.57〜999: オーバーフローしない2年半ロングジャーニー成長曲線（Lv.1000累計 約17億EXP）
    var d = n - 56;
    return Math.round(288500 + d * 1850 + Math.pow(d, 1.55) * 42);
  }

  function info(u){
    if (!u) return { lv:1, exp:0, prev:0, next:20, cur:0, span:20, rem:20, pct:0, isMax:false };
    var lv = Math.max(1, Math.min(MAX_LV, Math.floor(Number(u.lv) || 1)));
    var exp = Math.max(0, Math.floor(Number(u.exp) || 0));
    if (lv >= MAX_LV) {
      return { lv:MAX_LV, exp:exp, prev:exp, next:exp, cur:1, span:1, rem:0, pct:100, isMax:true };
    }
    var need = Math.max(1, stepNeed(lv)), next = Number(u.nextExp);
    if (!isFinite(next) || next <= 0) next = exp + need;
    var prev = (u.prevExp != null && isFinite(Number(u.prevExp))) ? Number(u.prevExp) : Math.max(0, next - need);
    if (prev >= next) prev = Math.max(0, next - need);
    var span = Math.max(1, next - prev), rem = Math.max(0, Math.ceil(next - exp));
    var cur = Math.max(0, Math.min(span, span - rem));
    var pct = Math.max(0, Math.min(100, Math.round(cur * 100 / span)));
    return { lv:lv, exp:exp, prev:prev, next:next, cur:cur, span:span, rem:rem, pct:pct, isMax:false };
  }

  function fmtNum(v){
    var n = Math.floor(Number(v) || 0);
    if (n >= 100000000) return (n / 100000000).toFixed(1) + "億";
    if (n >= 100000) return Math.round(n / 10000) + "万";
    return n.toLocaleString ? n.toLocaleString() : String(n);
  }

  function css(){
    if (typeof document === "undefined" || !document.head || document.getElementById("v14-exp-css")) return;
    var s = document.createElement("style"); s.id = "v14-exp-css";
    s.textContent =
      ".v14-hud-exp{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:1px 6px;border-radius:999px;" +
      "background:rgba(15,23,42,.82);border:1px solid rgba(56,189,248,.48);font-size:11px;color:#bae6fd;white-space:nowrap;vertical-align:middle;}" +
      ".v14-hud-bar{width:46px;height:6px;border-radius:999px;background:rgba(148,163,184,.28);overflow:hidden;display:inline-block;}" +
      ".v14-hud-bar i,.fill-exp,.v14-st-exp i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#facc15)!important;}" +
      ".bp-lbl.exp{color:#7dd3fc!important;}.bp-val.exp{color:#e0f2fe!important;font-size:10px!important;}" +
      ".bp-bar-exp{height:4px!important;margin-top:1px!important;}" +
      ".v14-st-exp{margin:4px 0 8px;height:8px;border-radius:999px;background:rgba(148,163,184,.25);overflow:hidden;}";
    document.head.appendChild(s);
  }

  SL.V14Exp = {
    MAX_LV: MAX_LV,
    stepNeed: stepNeed,
    info: info,
    renderHudExp: function(el, st, h, slotTag){
      if (!el || !h) return; css();
      var d = info(h), m = (SL.State && SL.State.countMastered) ? SL.State.countMastered() : 0;
      el.textContent = (st.gameCleared ? "\u2605" : "") + h.name + " Lv." + d.lv + " " + st.gold + "G [" + slotTag + "] \u2605" + m;
      var w = document.createElement("span"); w.className = "v14-hud-exp";
      w.title = d.isMax ? ("Lv." + MAX_LV + " MAX (累計 " + fmtNum(d.exp) + ")") : ("EXP " + fmtNum(d.cur) + "/" + fmtNum(d.span) + " (累計 " + fmtNum(d.exp) + ")");
      var _sp1 = document.createElement("span");
      _sp1.textContent = d.isMax ? "★Lv.MAX" : ("次Lv:あと" + fmtNum(d.rem));
      var _sp2 = document.createElement("span"); _sp2.className = "v14-hud-bar";
      var _bi1 = document.createElement("i"); _bi1.style.width = d.pct + "%";
      _sp2.appendChild(_bi1);
      w.appendChild(_sp1); w.appendChild(_sp2);
      el.appendChild(w);
    },
    battleMeter: function(u){
      if (!u) return ""; css(); var d = info(u);
      return '<div class="bp-meter"><div class="bp-line"><span class="bp-lbl exp">EXP</span>' +
        '<span class="bp-val exp">' + (d.isMax ? '★MAX' : ('あと' + fmtNum(d.rem) + '<small>/' + fmtNum(d.span) + '</small>')) + '</span></div>' +
        '<div class="bp-bar bp-bar-exp"><i class="fill-exp" style="width:' + d.pct + '%;"></i></div></div>';
    },
    enhanceStatus: function(mb, h){
      if (!mb || !h) return; css(); var d = info(h), rs = mb.querySelectorAll(".stat-row");
      for (var i = 0; i < rs.length; i++) {
        var lb = rs[i].querySelector(".stat-label");
        if (lb && lb.textContent.indexOf("次のレベルまで") !== -1) {
          var vl = rs[i].querySelector(".stat-val");
          if (vl) {
            vl.textContent = d.isMax
              ? ("★MAX到達！(Lv." + MAX_LV + " | 累計 " + fmtNum(d.exp) + " EXP)")
              : ("あと " + fmtNum(d.rem) + " EXP (" + fmtNum(d.cur) + "/" + fmtNum(d.span) + " | 累計 " + fmtNum(d.exp) + ")");
          }
          var nx = rs[i].nextElementSibling;
          if (!nx || !nx.classList.contains("v14-st-exp")) {
            var bar = document.createElement("div"); bar.className = "v14-st-exp";
            var _bi2 = document.createElement("i"); _bi2.style.width = d.pct + "%"; bar.appendChild(_bi2);
            rs[i].parentNode.insertBefore(bar, nx);
          }
          break;
        }
      }
    },
    remainLine: function(u){
      var d = info(u);
      if (d.isMax) return u.name + ": ★Lv." + MAX_LV + " MAX到達！（累計 " + fmtNum(d.exp) + " EXP）";
      return u.name + ": 次Lv." + (d.lv + 1) + "まであと " + fmtNum(d.rem) + " EXP (" + fmtNum(d.cur) + "/" + fmtNum(d.span) + ")";
    }
  };
})();
