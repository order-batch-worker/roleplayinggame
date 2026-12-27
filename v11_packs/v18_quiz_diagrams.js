/* v18_quiz_diagrams.js - Dynamic SVG Diagram Engine for All Figure/Graph/Map/Science Quizzes (Phase 20) */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});
  if (SL.V18QuizDiagrams && SL.V18QuizDiagrams._ver >= 1) return;

  var STYLE_ID = "v18-qdiag-style";
  var cfg = { autoShowRelated: true };

  var EXPLICIT_RE = /(?:上の図|下の図|右の図|左の図|次の図|この図|図のよう|図を見|図から|図で|図中|下のグラフ|上のグラフ|次のグラフ|このグラフ|下の表|上の表|次の表)/;
  var BROAD_RE = /(?:テープ図|線分図|数直線|展開図|てんかいず|見取図|見取り図|投影図|第三角法|三面図|回路図|直列|並列|天気図|天気記号|進路図|進路予想図|雨温図|地図|縮尺|等高線|地形図|柱状図|ヒストグラム|箱ひげ図|折れ線グラフ|棒グラフ|円グラフ|帯グラフ|比例のグラフ|反比例のグラフ|一次関数|二次関数|座標|三角形|四角形|台形|平行四辺形|ひし形|おうぎ形|多角形|対頂角|同位角|錯角|円周角|立方体|直方体|円柱|円すい|円錐|角柱|角すい|てこ|ふりこ|ばね|滑車|凸レンズ|光の反射|光の屈折|月の満ち欠け|金星|日食|月食|地層|しゅう曲|断層|消化|柔毛|三権分立|議院内閣制|三審制|食物連鎖|光合成|粒子モデル|血液の流れ|需要曲線|供給曲線|景気循環|垂直水平構図|対角線構図)/;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function svgShell(w, h, body, bg) {
    var fill = bg || "#0b1325";
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-hidden="true" style="display:block;max-height:188px;width:100%;height:auto;border-radius:8px;background:' + fill + ';">' +
      '<defs>' +
        '<marker id="v18arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M1,1 L9,5 L1,9 Z" fill="#38bdf8"/>' +
        '</marker>' +
        '<marker id="v18arrY" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M1,1 L9,5 L1,9 Z" fill="#facc15"/>' +
        '</marker>' +
        '<marker id="v18arrR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M1,1 L9,5 L1,9 Z" fill="#f87171"/>' +
        '</marker>' +
        '<marker id="v18arrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M1,1 L9,5 L1,9 Z" fill="#4ade80"/>' +
        '</marker>' +
      '</defs>' +
      body +
      '</svg>'
    );
  }

  function txt(x, y, s, opts) {
    var o = opts || {};
    var lines = String(s == null ? "" : s).split("\n");
    var fs = o.size || 12;
    var out = "";
    for (var i = 0; i < lines.length; i++) {
      out += '<text x="' + x + '" y="' + (y + i * (fs + 2)) + '" fill="' + (o.fill || "#e2e8f0") + '" font-size="' + fs + '" font-weight="' + (o.weight || 700) + '" text-anchor="' + (o.anchor || "middle") + '" font-family="system-ui,sans-serif">' + esc(lines[i]) + '</text>';
    }
    return out;
  }

  function box(x, y, w, h, label, opts) {
    var o = opts || {};
    var lines = String(label || "").split("\n");
    var tHtml = "";
    var fs = o.size || 11.5;
    var startY = y + h / 2 - ((lines.length - 1) * (fs + 2)) / 2 + fs * 0.36;
    for (var i = 0; i < lines.length; i++) {
      tHtml += '<text x="' + (x + w / 2) + '" y="' + (startY + i * (fs + 2)) + '" fill="' + (o.textFill || "#f8fafc") + '" font-size="' + fs + '" font-weight="' + (o.weight || 700) + '" text-anchor="middle" font-family="system-ui,sans-serif">' + esc(lines[i]) + '</text>';
    }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.rx || 7) + '" fill="' + (o.fill || "#1e293b") + '" stroke="' + (o.stroke || "#38bdf8") + '" stroke-width="' + (o.sw || 1.8) + '"/>' + tHtml;
  }

  function drawFlow(steps, titleText, subText) {
    var n = steps.length;
    var w = 440, h = 152;
    var padX = 14, gap = 16;
    var bw = Math.floor((w - padX * 2 - gap * (n - 1)) / n);
    var body = txt(w / 2, 22, titleText, { fill: "#fde047", size: 12.5 });
    for (var i = 0; i < n; i++) {
      var x = padX + i * (bw + gap);
      var st = steps[i];
      body += box(x, 44, bw, 62, st.label, { fill: st.fill || "#1e293b", stroke: st.stroke || "#38bdf8", size: bw < 80 ? 10 : 11 });
      if (i < n - 1) {
        body += '<line x1="' + (x + bw + 2) + '" y1="75" x2="' + (x + bw + gap - 3) + '" y2="75" stroke="#38bdf8" stroke-width="2" marker-end="url(#v18arr)"/>';
      }
    }
    if (subText) body += txt(w / 2, 134, subText, { fill: "#94a3b8", size: 10.5, weight: 600 });
    return svgShell(w, h, body);
  }

  function drawTrendChart(titleText, xLabels, series, yLabel, note) {
    var w = 440, h = 168;
    var x0 = 46, y0 = 132, pw = 368, ph = 92;
    var body = txt(w / 2, 19, titleText, { fill: "#fde047", size: 12 });
    body += '<line x1="' + x0 + '" y1="' + (y0 - ph) + '" x2="' + x0 + '" y2="' + y0 + '" stroke="#64748b" stroke-width="1.5"/>';
    body += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + pw) + '" y2="' + y0 + '" stroke="#64748b" stroke-width="1.5"/>';
    for (var g = 1; g <= 3; g++) {
      var gy = y0 - Math.round((ph * g) / 3);
      body += '<line x1="' + x0 + '" y1="' + gy + '" x2="' + (x0 + pw) + '" y2="' + gy + '" stroke="#1e293b" stroke-width="1" stroke-dasharray="3,3"/>';
    }
    if (yLabel) body += txt(18, y0 - ph / 2, yLabel, { fill: "#94a3b8", size: 9.5, weight: 600 });
    var count = xLabels.length;
    for (var xi = 0; xi < count; xi++) {
      var lx = x0 + (count > 1 ? Math.round((pw * xi) / (count - 1)) : pw / 2);
      body += txt(lx, y0 + 15, xLabels[xi], { fill: "#cbd5e1", size: 10, weight: 600 });
    }
    for (var si = 0; si < series.length; si++) {
      var sr = series[si];
      var pts = [];
      for (var pi = 0; pi < sr.vals.length; pi++) {
        var px = x0 + (sr.vals.length > 1 ? Math.round((pw * pi) / (sr.vals.length - 1)) : pw / 2);
        var py = y0 - Math.round((Math.max(0, Math.min(100, sr.vals[pi])) / 100) * ph);
        pts.push(px + "," + py);
      }
      body += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + sr.color + '" stroke-width="2.6"/>';
      for (var qi = 0; qi < pts.length; qi++) {
        var cp = pts[qi].split(",");
        body += '<circle cx="' + cp[0] + '" cy="' + cp[1] + '" r="3.4" fill="' + sr.color + '"/>';
      }
      var legX = 52 + si * 130;
      body += '<rect x="' + legX + '" y="27" width="12" height="4" rx="2" fill="' + sr.color + '"/>';
      body += txt(legX + 16, 32, sr.name, { fill: "#e2e8f0", size: 10, anchor: "start", weight: 600 });
    }
    if (note) body += txt(w / 2, 161, note, { fill: "#7dd3fc", size: 10, weight: 600 });
    return svgShell(w, h, body);
  }

  function drawBarChart(titleText, bars, note) {
    var w = 440, h = 166;
    var x0 = 42, y0 = 132, pw = 368, ph = 88;
    var body = txt(w / 2, 20, titleText, { fill: "#fde047", size: 12 });
    body += '<line x1="' + x0 + '" y1="' + (y0 - ph) + '" x2="' + x0 + '" y2="' + y0 + '" stroke="#64748b" stroke-width="1.5"/>';
    body += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + pw) + '" y2="' + y0 + '" stroke="#64748b" stroke-width="1.5"/>';
    var step = pw / bars.length;
    var bw = Math.min(54, Math.max(22, Math.floor(step * 0.58)));
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var bh = Math.max(6, Math.round((Math.min(100, b.val) / 100) * ph));
      var bx = Math.round(x0 + step * i + (step - bw) / 2);
      var by = y0 - bh;
      body += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + (b.color || "#38bdf8") + '"/>';
      if (b.top) body += txt(bx + bw / 2, by - 4, b.top, { fill: "#f8fafc", size: 9.5, weight: 700 });
      body += txt(bx + bw / 2, y0 + 15, b.label, { fill: "#cbd5e1", size: 10, weight: 600 });
    }
    if (note) body += txt(w / 2, 160, note, { fill: "#7dd3fc", size: 10, weight: 600 });
    return svgShell(w, h, body);
  }

  function drawStackedCompare(titleText, leftTitle, leftSegs, rightTitle, rightSegs, note) {
    var w = 440, h = 162;
    var body = txt(w / 2, 20, titleText, { fill: "#fde047", size: 12 });
    function drawRow(y, label, segs) {
      body += txt(14, y + 20, label, { fill: "#e2e8f0", size: 11, anchor: "start" });
      var x = 104, totalW = 316;
      for (var i = 0; i < segs.length; i++) {
        var sw = Math.round((segs[i].pct / 100) * totalW);
        body += '<rect x="' + x + '" y="' + y + '" width="' + sw + '" height="30" fill="' + segs[i].color + '" stroke="#0f172a" stroke-width="1"/>';
        if (sw >= 42) body += txt(x + sw / 2, y + 19, segs[i].label, { fill: "#0f172a", size: 10, weight: 800 });
        x += sw;
      }
    }
    drawRow(42, leftTitle, leftSegs);
    drawRow(90, rightTitle, rightSegs);
    if (note) body += txt(w / 2, 146, note, { fill: "#7dd3fc", size: 10, weight: 600 });
    return svgShell(w, h, body);
  }

  function extractNums(q) {
    var m = String(q || "").match(/\d+(?:\.\d+)?/g);
    return m ? m.map(Number) : [];
  }

  function buildDiagram(qText, meta) {
    var q = String(qText || "").replace(/\s+/g, " ").trim();
    if (!q || q.length < 6) return null;
    var isExplicit = EXPLICIT_RE.test(q);
    var isBroad = isExplicit || BROAD_RE.test(q);
    if (!isBroad) return null;

    var nums = extractNums(q);

    // 1) テープ図・線分図・数直線
    if (/テープ図|線分図/.test(q)) {
      if (/赤いテープ|くらべる|ちがい/.test(q)) {
        var cmAll = q.match(/\d+(?:\.\d+)?(?=\s*cm)/g) || [];
        var a = Number(cmAll[0] || nums[0] || 15);
        var b = Number(cmAll[1] || nums[1] || 9);
        var maxV = Math.max(a, b, 1);
        var wA = 270, wB = Math.max(90, Math.round((b / maxV) * 270));
        var body =
          txt(220, 22, "テープ図（長さのちがいをくらべる）", { fill: "#fde047", size: 12 }) +
          '<line x1="78" y1="36" x2="78" y2="122" stroke="#facc15" stroke-width="2" stroke-dasharray="4,3"/>' +
          txt(78, 138, "そろえる位置（？）", { fill: "#facc15", size: 10.5 }) +
          txt(44, 62, "赤", { fill: "#fca5a5", size: 12 }) +
          '<rect x="78" y="44" width="' + wA + '" height="28" rx="4" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>' +
          txt(78 + wA / 2, 62, a + "cm", { fill: "#fff", size: 12 }) +
          txt(44, 102, "青", { fill: "#93c5fd", size: 12 }) +
          '<rect x="78" y="84" width="' + wB + '" height="28" rx="4" fill="#3b82f6" stroke="#bfdbfe" stroke-width="1.5"/>' +
          txt(78 + wB / 2, 102, b + "cm", { fill: "#fff", size: 12 }) +
          '<line x1="' + (78 + wB) + '" y1="98" x2="' + (78 + wA) + '" y2="98" stroke="#fde047" stroke-width="2" stroke-dasharray="3,2"/>' +
          txt(78 + (wB + wA) / 2, 126, "ちがい", { fill: "#fde047", size: 10.5 });
        return { kind: "tape_compare", title: "テープ図のくらべ方", svg: svgShell(440, 152, body), explicit: isExplicit };
      }
      if (/帰った|減った|へった|のこ|残/.test(q)) {
        var n1 = nums[0] || 23, n2 = nums[1] || 14;
        var body2 =
          txt(220, 22, "ばめんを表すテープ図（ぜんたい と ぶぶん）", { fill: "#fde047", size: 12 }) +
          '<path d="M50,48 Q50,38 60,38 L210,38 Q220,38 220,30 Q220,38 230,38 L380,38 Q390,38 390,48" fill="none" stroke="#facc15" stroke-width="1.8"/>' +
          txt(220, 58, "いちばん長い「ぜんたい」（？）", { fill: "#facc15", size: 11 }) +
          '<rect x="50" y="68" width="205" height="36" rx="4" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.6"/>' +
          txt(152, 91, "のこった " + n2 + "人", { fill: "#fff", size: 12 }) +
          '<rect x="255" y="68" width="135" height="36" rx="4" fill="#6366f1" stroke="#c7d2fe" stroke-width="1.6"/>' +
          txt(322, 91, "帰った ？人", { fill: "#fff", size: 12 }) +
          txt(220, 128, "はじめの人数：" + n1 + "人 ／ のこり：" + n2 + "人", { fill: "#cbd5e1", size: 11 });
        return { kind: "tape_change", title: "テープ図（全体と部分）", svg: svgShell(440, 146, body2), explicit: isExplicit };
      }
      var body3 =
        txt(220, 22, "テープ図（左の部分 ＋ 右の部分 ＝ 全体）", { fill: "#fde047", size: 12 }) +
        '<rect x="50" y="64" width="190" height="36" rx="4" fill="#2563eb" stroke="#93c5fd" stroke-width="1.6"/>' +
        txt(145, 87, "左の部分（ア）", { fill: "#fff", size: 12 }) +
        '<rect x="240" y="64" width="150" height="36" rx="4" fill="#0d9488" stroke="#99f6e4" stroke-width="1.6"/>' +
        txt(315, 87, "右の部分（イ）", { fill: "#fff", size: 12 }) +
        '<line x1="50" y1="50" x2="390" y2="50" stroke="#facc15" stroke-width="2" marker-start="url(#v18arrY)" marker-end="url(#v18arrY)"/>' +
        txt(220, 44, "ぜんたいの長さ（？）", { fill: "#facc15", size: 11.5 });
      return { kind: "tape_part_whole", title: "テープ図の仕組み", svg: svgShell(440, 134, body3), explicit: isExplicit };
    }

    if (/数直線/.test(q)) {
      var bNl =
        txt(220, 22, "数直線モデル", { fill: "#fde047", size: 12 }) +
        '<line x1="36" y1="78" x2="404" y2="78" stroke="#38bdf8" stroke-width="2.4" marker-end="url(#v18arr)"/>';
      for (var ni = 0; ni <= 6; ni++) {
        var nx = 54 + ni * 56;
        bNl += '<line x1="' + nx + '" y1="70" x2="' + nx + '" y2="86" stroke="#e2e8f0" stroke-width="1.8"/>';
        bNl += txt(nx, 105, String(ni - 3), { fill: ni === 3 ? "#facc15" : "#cbd5e1", size: 11 });
      }
      bNl += txt(222, 56, "原点 0", { fill: "#facc15", size: 10.5 });
      return { kind: "number_line", title: "数直線", svg: svgShell(440, 128, bNl), explicit: isExplicit };
    }

    // 2) 公民・社会の仕組みフロー図
    if (/せいそうこうじょう|ごみピット|しょうきゃくろ|はいガス/.test(q)) {
      return {
        kind: "flow_incinerator",
        title: "清掃工場の仕組み図",
        svg: drawFlow([
          { label: "ごみ\nピット", stroke: "#94a3b8" },
          { label: "しょうきゃくろ\n(もやす)", stroke: "#f97316" },
          { label: "ボイラー\n(じょうき発電)", stroke: "#facc15" },
          { label: "はいガス\n処理そうち(?)", fill: "#172554", stroke: "#4ade80" },
          { label: "えんとつ", stroke: "#38bdf8" }
        ], "せいそうこうじょうの仕組み", "ごみ処理から発電・はいガス浄化までの流れ"),
        explicit: isExplicit
      };
    }

    if (/三権分立/.test(q)) {
      var b3p =
        txt(220, 20, "三権分立の相互抑制と均衡", { fill: "#fde047", size: 12.5 }) +
        box(160, 30, 120, 36, "国会（立法）", { fill: "#1e3a8a", stroke: "#60a5fa" }) +
        box(32, 114, 134, 38, "内閣（行政）", { fill: "#064e3b", stroke: "#34d399" }) +
        box(274, 114, 134, 38, "裁判所（司法）", { fill: "#581c87", stroke: "#c084fc" }) +
        '<line x1="175" y1="68" x2="112" y2="112" stroke="#38bdf8" stroke-width="2" marker-start="url(#v18arr)" marker-end="url(#v18arr)"/>' +
        '<line x1="265" y1="68" x2="328" y2="112" stroke="#38bdf8" stroke-width="2" marker-start="url(#v18arr)" marker-end="url(#v18arr)"/>' +
        '<line x1="168" y1="133" x2="272" y2="133" stroke="#facc15" stroke-width="2" marker-start="url(#v18arrY)" marker-end="url(#v18arrY)"/>' +
        txt(96, 86, "指名・不信任/解散", { fill: "#93c5fd", size: 9.5 }) +
        txt(344, 86, "弾劾/違憲審査", { fill: "#e9d5ff", size: 9.5 }) +
        txt(220, 126, "任命 / 違憲審査", { fill: "#fde047", size: 9.5 });
      return { kind: "flow_3powers", title: "三権分立の図解", svg: svgShell(440, 166, b3p), explicit: isExplicit };
    }

    if (/議院内閣制/.test(q)) {
      return {
        kind: "flow_parliament",
        title: "議院内閣制の仕組み図",
        svg: drawFlow([
          { label: "国民", stroke: "#facc15" },
          { label: "選挙で\n代表を選ぶ", stroke: "#38bdf8" },
          { label: "国会\n(監視・不信任)", fill: "#1e3a8a", stroke: "#60a5fa" },
          { label: "内閣\n(首相指名・解散)", fill: "#064e3b", stroke: "#34d399" }
        ], "議院内閣制のつながり", "国会と内閣が連帯責任と相互牽制で結びつく"),
        explicit: isExplicit
      };
    }

    if (/法律案.*成立|委員会審議|本会議/.test(q)) {
      return {
        kind: "flow_lawmaking",
        title: "法律案が成立するまでの流れ図",
        svg: drawFlow([
          { label: "法律案の\n提出", stroke: "#94a3b8" },
          { label: "委員会審議\n公聴会など", stroke: "#38bdf8" },
          { label: "衆・参両院\n本会議議決", stroke: "#facc15" },
          { label: "公布・施行", fill: "#064e3b", stroke: "#4ade80" }
        ], "法律ができるまでのステップ", "複数の審議段階を経て慎重に決定される"),
        explicit: isExplicit
      };
    }

    if (/三審制|地方裁判所|高等裁判所|最高裁判所/.test(q)) {
      return {
        kind: "flow_3trials",
        title: "三審制の仕組み図",
        svg: drawFlow([
          { label: "第一審\n地方/家庭裁判所", stroke: "#38bdf8" },
          { label: "控訴 → 第二審\n高等裁判所", stroke: "#facc15" },
          { label: "上告 → 第三審\n最高裁判所", fill: "#581c87", stroke: "#c084fc" }
        ], "三審制（最大3回の審理）", "不服がある場合に上級裁判所へ申し立て可能"),
        explicit: isExplicit
      };
    }

    if (/日本銀行|金融政策|政策金利/.test(q)) {
      return {
        kind: "flow_boj",
        title: "日本銀行の金融政策と経済の関連図",
        svg: drawFlow([
          { label: "日本銀行\n(金利・国債売買)", fill: "#1e3a8a", stroke: "#facc15" },
          { label: "金融市場・\n銀行の資金量", stroke: "#38bdf8" },
          { label: "企業の投資・\n家計の消費", stroke: "#34d399" },
          { label: "景気・物価・\n為替へ波及", stroke: "#f472b6" }
        ], "金融政策の波及ルート", "資金のめぐりを通じて社会全体へ影響する"),
        explicit: isExplicit
      };
    }

    if (/国連の組織図|安全保障理事会|国際司法裁判所/.test(q)) {
      var bUn =
        txt(220, 20, "国際連合（国連）の主な機関", { fill: "#fde047", size: 12.5 }) +
        box(150, 30, 140, 30, "国連総会（全加盟国）", { fill: "#1e3a8a", stroke: "#38bdf8", size: 11 }) +
        box(20, 74, 126, 34, "安全保障理事会\n(平和と安全)", { stroke: "#f87171", size: 10 }) +
        box(157, 74, 126, 34, "経済社会理事会\n(人権・開発)", { stroke: "#34d399", size: 10 }) +
        box(294, 74, 126, 34, "国際司法裁判所\n(法的解決)", { stroke: "#c084fc", size: 10 }) +
        box(60, 120, 146, 28, "事務局（運営）", { stroke: "#94a3b8", size: 10.5 }) +
        box(234, 120, 152, 28, "専門機関（保健・教育等）", { stroke: "#facc15", size: 10 });
      return { kind: "flow_un", title: "国連の組織図", svg: svgShell(440, 160, bUn), explicit: isExplicit };
    }

    if (/現代社会の課題.*相互連関|相互連関/.test(q)) {
      var bGl =
        txt(220, 20, "現代社会の課題の相互連関", { fill: "#fde047", size: 12 }) +
        '<line x1="220" y1="86" x2="90" y2="54" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<line x1="220" y1="86" x2="350" y2="54" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<line x1="220" y1="86" x2="90" y2="124" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<line x1="220" y1="86" x2="350" y2="124" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<line x1="90" y1="54" x2="350" y2="54" stroke="#475569" stroke-width="1.2" stroke-dasharray="3,3"/>' +
        '<line x1="90" y1="124" x2="350" y2="124" stroke="#475569" stroke-width="1.2" stroke-dasharray="3,3"/>' +
        box(164, 68, 112, 34, "持続可能な社会", { fill: "#064e3b", stroke: "#4ade80", size: 11 }) +
        box(26, 36, 116, 30, "少子高齢化・格差", { stroke: "#facc15", size: 10 }) +
        box(298, 36, 116, 30, "地球環境・災害", { stroke: "#38bdf8", size: 10 }) +
        box(26, 108, 116, 30, "情報化・人権", { stroke: "#c084fc", size: 10 }) +
        box(298, 108, 116, 30, "国際平和・資源", { stroke: "#f87171", size: 10 });
      return { kind: "flow_global_issues", title: "現代社会の課題連関図", svg: svgShell(440, 152, bGl), explicit: isExplicit };
    }

    // 3) 社会・経済・統計グラフ
    if (/箱ひげ図/.test(q)) {
      var bBx =
        txt(220, 22, "箱ひげ図の読み方", { fill: "#fde047", size: 12 }) +
        '<line x1="54" y1="84" x2="386" y2="84" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<line x1="54" y1="68" x2="54" y2="100" stroke="#94a3b8" stroke-width="2.4"/>' +
        '<line x1="386" y1="68" x2="386" y2="100" stroke="#94a3b8" stroke-width="2.4"/>' +
        '<rect x="136" y="60" width="164" height="48" rx="4" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.4"/>' +
        '<line x1="212" y1="60" x2="212" y2="108" stroke="#facc15" stroke-width="2.8"/>' +
        txt(54, 122, "最小値", { fill: "#94a3b8", size: 10 }) +
        txt(136, 50, "箱の左端（？）", { fill: "#facc15", size: 10.5 }) +
        txt(212, 126, "中央値", { fill: "#fde047", size: 10 }) +
        txt(300, 50, "箱の右端（？）", { fill: "#facc15", size: 10.5 }) +
        txt(386, 122, "最大値", { fill: "#94a3b8", size: 10 });
      return { kind: "stat_boxplot", title: "箱ひげ図の構造", svg: svgShell(440, 146, bBx), explicit: isExplicit };
    }

    if (/需要曲線.*供給曲線|均衡点/.test(q)) {
      var bSd =
        txt(220, 18, "需要曲線と供給曲線のグラフ", { fill: "#fde047", size: 12 }) +
        '<line x1="56" y1="28" x2="56" y2="134" stroke="#94a3b8" stroke-width="1.8"/>' +
        '<line x1="56" y1="134" x2="386" y2="134" stroke="#94a3b8" stroke-width="1.8"/>' +
        txt(28, 38, "価格", { fill: "#cbd5e1", size: 10.5 }) +
        txt(386, 150, "数量", { fill: "#cbd5e1", size: 10.5 }) +
        '<line x1="90" y1="40" x2="340" y2="124" stroke="#38bdf8" stroke-width="2.6"/>' +
        '<line x1="90" y1="124" x2="340" y2="40" stroke="#f87171" stroke-width="2.6"/>' +
        '<circle cx="215" cy="82" r="5" fill="#facc15"/>' +
        '<line x1="56" y1="54" x2="350" y2="54" stroke="#4ade80" stroke-width="1.2" stroke-dasharray="4,3"/>' +
        '<line x1="56" y1="110" x2="350" y2="110" stroke="#c084fc" stroke-width="1.2" stroke-dasharray="4,3"/>' +
        txt(348, 38, "供給曲線", { fill: "#fca5a5", size: 10 }) +
        txt(348, 124, "需要曲線", { fill: "#7dd3fc", size: 10 }) +
        txt(215, 72, "均衡点", { fill: "#fde047", size: 10.5 }) +
        txt(302, 50, "高価格：供給＞需要", { fill: "#86efac", size: 9.5 }) +
        txt(302, 106, "低価格：需要＞供給", { fill: "#e9d5ff", size: 9.5 });
      return { kind: "graph_supply_demand", title: "需要曲線と供給曲線", svg: svgShell(440, 162, bSd), explicit: isExplicit };
    }

    if (/景気循環|好景気と不景気/.test(q)) {
      var bCy =
        txt(220, 20, "景気循環（好景気と不景気の波）", { fill: "#fde047", size: 12 }) +
        '<line x1="40" y1="88" x2="402" y2="88" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>' +
        '<path d="M44,108 C92,108 110,44 156,44 C202,44 218,128 266,128 C314,128 334,48 394,48" fill="none" stroke="#38bdf8" stroke-width="3"/>' +
        txt(156, 36, "好景気（拡大）", { fill: "#4ade80", size: 11 }) +
        txt(266, 145, "不景気（縮小・停滞）", { fill: "#fca5a5", size: 11 }) +
        txt(362, 38, "回復・拡大", { fill: "#7dd3fc", size: 10.5 });
      return { kind: "graph_business_cycle", title: "景気循環の推移グラフ", svg: svgShell(440, 160, bCy), explicit: isExplicit };
    }

    if (/家計の支出内訳/.test(q)) {
      return {
        kind: "graph_household_pie",
        title: "家計の支出内訳モデル",
        svg: drawStackedCompare(
          "家計支出のモデル構成（例）",
          "基礎的支出",
          [{ pct: 38, label: "食費", color: "#38bdf8" }, { pct: 34, label: "住居・光熱", color: "#818cf8" }, { pct: 28, label: "通信・教育", color: "#34d399" }],
          "変動・備え",
          [{ pct: 42, label: "娯楽・被服", color: "#fbbf24" }, { pct: 58, label: "貯蓄・将来の備え", color: "#4ade80" }],
          "生活基盤の支出と変動費・貯蓄のバランス"
        ),
        explicit: isExplicit
      };
    }

    if (/漁業種類別生産量|遠洋漁業/.test(q)) {
      return {
        kind: "graph_fishery",
        title: "日本の漁業種類別生産量の推移イメージ",
        svg: drawTrendChart("日本の漁業種類別生産量の推移", ["1970年", "1985年", "2000年", "現在"], [
          { name: "遠洋・沖合", color: "#f87171", vals: [88, 94, 52, 34] },
          { name: "沿岸・養殖の割合", color: "#34d399", vals: [28, 30, 56, 72] }
        ], "量/比", "遠洋・沖合が減少し、沿岸・養殖の割合が相対的に上昇"),
        explicit: isExplicit
      };
    }

    if (/オーストラリア.*輸出相手国/.test(q)) {
      return {
        kind: "graph_export_ratio",
        title: "オーストラリア輸出相手国の割合変化",
        svg: drawStackedCompare(
          "輸出相手国の割合比較（1950年代 vs 2020年代）",
          "1950年代",
          [{ pct: 46, label: "イギリス", color: "#60a5fa" }, { pct: 24, label: "欧米他", color: "#94a3b8" }, { pct: 30, label: "その他", color: "#cbd5e1" }],
          "2020年代",
          [{ pct: 68, label: "中国・日本・韓国・ASEAN等", color: "#4ade80" }, { pct: 18, label: "欧米", color: "#60a5fa" }, { pct: 14, label: "他", color: "#cbd5e1" }],
          "結びつきの中心が大きく変化"
        ),
        explicit: isExplicit
      };
    }

    if (/年齢3区分別人口|年少人口.*老年人口/.test(q)) {
      return {
        kind: "graph_population_3age",
        title: "日本の年齢3区分別人口割合の推移",
        svg: drawTrendChart("年齢3区分別人口の割合推移", ["1950年", "1980年", "2020年代", "将来"], [
          { name: "生産年齢(15-64)", color: "#38bdf8", vals: [60, 67, 59, 51] },
          { name: "年少(0-14)", color: "#4ade80", vals: [35, 24, 12, 9] },
          { name: "老年(65以上)", color: "#f87171", vals: [5, 9, 29, 39] }
        ], "%", "年少・生産年齢が低下し、老年人口の割合が上昇"),
        explicit: isExplicit
      };
    }

    if (/農家1戸あたり.*耕地面積|北海道.*本州/.test(q)) {
      return {
        kind: "graph_farm_area",
        title: "農家1戸あたり平均耕地面積の比較",
        svg: drawBarChart("農家1戸あたり平均耕地面積（イメージ比較）", [
          { label: "北海道", val: 95, color: "#4ade80", top: "突出" },
          { label: "東北", val: 24, color: "#38bdf8" },
          { label: "関東", val: 16, color: "#60a5fa" },
          { label: "近畿", val: 10, color: "#818cf8" },
          { label: "九州", val: 15, color: "#38bdf8" }
        ], "北海道が本州の府県より何倍〜何十倍も広い"),
        explicit: isExplicit
      };
    }

    if (/尋常小学校.*就学率/.test(q)) {
      return {
        kind: "graph_school_rate",
        title: "尋常小学校の就学率推移（明治期）",
        svg: drawTrendChart("就学率の推移（明治初年〜明治末期）", ["1875", "1885", "1895", "1905", "1910"], [
          { name: "男子", color: "#38bdf8", vals: [50, 66, 76, 97, 99] },
          { name: "女子", color: "#f472b6", vals: [18, 32, 44, 93, 97] }
        ], "%", "男女ともに大きく上昇し、1900年代初頭に90%超へ"),
        explicit: isExplicit
      };
    }

    if (/繊維生産.*鉄鋼生産|軽工業.*重工業/.test(q)) {
      return {
        kind: "graph_light_heavy_ind",
        title: "軽工業と重工業の生産推移",
        svg: drawTrendChart("繊維（軽工業）と鉄鋼（重工業）の伸び", ["1895", "1905", "1915", "1925"], [
          { name: "繊維（軽工業）", color: "#fbbf24", vals: [35, 58, 78, 86] },
          { name: "鉄鋼（重工業）", color: "#38bdf8", vals: [8, 22, 54, 82] }
        ], "指数", "軽工業の成長に続き、重工業も大きく拡大"),
        explicit: isExplicit
      };
    }

    if (/第一次世界大戦前後.*貿易額|工業生産シェア/.test(q)) {
      return {
        kind: "graph_ww1_share",
        title: "第一次世界大戦前後の工業・貿易シェア比較",
        svg: drawBarChart("戦前→戦後の工業・貿易シェア変化", [
          { label: "米(戦前)", val: 48, color: "#60a5fa" },
          { label: "米(戦後)", val: 84, color: "#4ade80", top: "急増" },
          { label: "欧州(戦前)", val: 76, color: "#94a3b8" },
          { label: "欧州(戦後)", val: 52, color: "#f87171", top: "低下" }
        ], "アメリカの割合が大きく伸び、欧州の一部が低下"),
        explicit: isExplicit
      };
    }

    if (/ラジオ受信契約数|映画館数|大衆メディア/.test(q)) {
      return {
        kind: "graph_media_urban",
        title: "都市人口・大衆メディアの推移（大正〜昭和初期）",
        svg: drawTrendChart("都市人口・ラジオ・映画館の推移", ["1920", "1925", "1930", "1935"], [
          { name: "都市人口", color: "#38bdf8", vals: [28, 42, 58, 74] },
          { name: "ラジオ・映画", color: "#facc15", vals: [10, 32, 62, 90] }
        ], "指数", "都市への人口集中とともに急速に普及"),
        explicit: isExplicit
      };
    }

    if (/世界恐慌|昭和恐慌|生糸輸出額/.test(q)) {
      return {
        kind: "graph_depression",
        title: "世界恐慌・昭和恐慌前後の指標推移",
        svg: drawTrendChart("恐慌前後の貿易額・農産物価格と失業率", ["1928", "1929", "1930", "1931"], [
          { name: "貿易・農産物価格", color: "#38bdf8", vals: [90, 86, 52, 34] },
          { name: "失業率", color: "#f87171", vals: [20, 26, 62, 84] }
        ], "水準", "貿易・価格が急落し、失業率が高騰"),
        explicit: isExplicit
      };
    }

    if (/農地改革.*自作地|小作地/.test(q)) {
      return {
        kind: "graph_land_reform",
        title: "農地改革前後の自作地・小作地の割合",
        svg: drawStackedCompare(
          "農地改革前後の自作地・小作地比率",
          "改革前",
          [{ pct: 54, label: "自作地", color: "#38bdf8" }, { pct: 46, label: "小作地", color: "#f87171" }],
          "改革後",
          [{ pct: 90, label: "自作地が大きく増加", color: "#4ade80" }, { pct: 10, label: "小作", color: "#94a3b8" }],
          "自分の土地をもつ自作農の割合が大幅上昇"
        ),
        explicit: isExplicit
      };
    }

    if (/バブル経済|株価・地価/.test(q)) {
      return {
        kind: "graph_bubble",
        title: "1980年代後半〜の株価・地価の推移",
        svg: drawTrendChart("資産価格（株価・地価）の推移イメージ", ["1985", "1989", "1992", "1998", "2003"], [
          { name: "株価・地価指数", color: "#facc15", vals: [35, 96, 48, 36, 30] }
        ], "指数", "急上昇のあと大きく下落し長期停滞へ"),
        explicit: isExplicit
      };
    }

    if (/原油輸入価格|石油危機|省エネ/.test(q)) {
      return {
        kind: "graph_oil_energy",
        title: "1970年代の原油価格と省エネの推移",
        svg: drawTrendChart("原油価格急騰とエネルギー効率の変化", ["1970", "1973", "1979", "1985"], [
          { name: "原油価格", color: "#f87171", vals: [18, 62, 94, 68] },
          { name: "省エネ・多様化", color: "#4ade80", vals: [20, 34, 65, 88] }
        ], "水準", "石油危機を契機に省エネと多様化が進行"),
        explicit: isExplicit
      };
    }

    if (/消費者物価指数|CPI|名目賃金.*実質賃金/.test(q)) {
      return {
        kind: "graph_cpi_wage",
        title: "物価（CPI）と名目・実質賃金の関係",
        svg: drawTrendChart("物価上昇率と名目・実質賃金の比較モデル", ["T1", "T2", "T3", "T4"], [
          { name: "物価(CPI)", color: "#f87171", vals: [40, 52, 68, 78] },
          { name: "名目賃金", color: "#38bdf8", vals: [42, 49, 58, 64] },
          { name: "実質賃金", color: "#facc15", vals: [55, 50, 44, 41] }
        ], "指数", "物価の伸びと名目賃金の伸びの差が実質賃金に影響"),
        explicit: isExplicit
      };
    }

    // 4) 立体・展開図・投影図・第三角法
    if (/第三角法|正面図.*平面図|立面図.*平面図|投影図|3つの\s*図で|正面・側面・平面/.test(q)) {
      var b3a =
        txt(220, 19, "第三角法・投影図の配置関係", { fill: "#fde047", size: 12 }) +
        '<line x1="150" y1="34" x2="150" y2="148" stroke="#475569" stroke-width="1" stroke-dasharray="3,3"/>' +
        '<line x1="250" y1="34" x2="250" y2="148" stroke="#475569" stroke-width="1" stroke-dasharray="3,3"/>' +
        '<line x1="120" y1="90" x2="360" y2="90" stroke="#475569" stroke-width="1" stroke-dasharray="3,3"/>' +
        box(150, 34, 100, 46, "上の図（？）", { fill: "#172554", stroke: "#facc15", size: 11 }) +
        box(150, 96, 100, 48, "正面図\n(正面から見た図)", { fill: "#1e293b", stroke: "#38bdf8", size: 10.5 }) +
        box(274, 96, 86, 48, "右側面図", { fill: "#1e293b", stroke: "#34d399", size: 10.5 }) +
        txt(78, 114, "縦・横を\nそろえて配置", { fill: "#94a3b8", size: 10 });
      return { kind: "solid_projection", title: "投影図・第三角法の配置", svg: svgShell(440, 158, b3a), explicit: isExplicit };
    }

    if (/円錐|円すい/.test(q)) {
      var bCn =
        txt(220, 19, "円錐の見取図と展開図", { fill: "#fde047", size: 12 }) +
        '<polygon points="116,38 66,124 166,124" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/>' +
        '<ellipse cx="116" cy="124" rx="50" ry="12" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/>' +
        txt(116, 150, "見取図（円錐）", { fill: "#cbd5e1", size: 10.5 }) +
        '<line x1="184" y1="88" x2="222" y2="88" stroke="#facc15" stroke-width="2" marker-end="url(#v18arrY)"/>' +
        '<path d="M298,42 L242,102 A78,78 0 0,0 354,102 Z" fill="rgba(250,204,21,0.18)" stroke="#facc15" stroke-width="2"/>' +
        '<circle cx="298" cy="134" r="18" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="1.8"/>' +
        txt(298, 88, "側面（？）", { fill: "#fde047", size: 11 }) +
        txt(350, 138, "底面(円)", { fill: "#86efac", size: 10 });
      return { kind: "solid_cone_net", title: "円錐の見取図と展開図", svg: svgShell(440, 162, bCn), explicit: isExplicit };
    }

    if (/直方体|立方体|見取図|見取り図|展開図|てんかいず|角柱|円柱/.test(q)) {
      var d1M = q.match(/たて\s*(\d+(?:\.\d+)?)/);
      var d2M = q.match(/よこ\s*(\d+(?:\.\d+)?)/);
      var d3M = q.match(/高さ\s*(\d+(?:\.\d+)?)/);
      var d1 = d1M ? d1M[1] : (nums[0] || 4);
      var d2 = d2M ? d2M[1] : (nums[1] || 6);
      var d3 = d3M ? d3M[1] : (nums[2] || 3);
      var hasDim = !!(d1M || d2M || d3M);
      var bCb =
        txt(220, 19, hasDim ? ("直方体の見取図（たて" + d1 + "・よこ" + d2 + "・高さ" + d3 + "cm）") : "立体の見取図と展開図の対応", { fill: "#fde047", size: 11.5 }) +
        '<rect x="76" y="64" width="108" height="66" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/>' +
        '<polygon points="76,64 114,40 222,40 184,64" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/>' +
        '<polygon points="184,64 222,40 222,106 184,130" fill="rgba(14,165,233,0.24)" stroke="#38bdf8" stroke-width="2"/>' +
        '<line x1="114" y1="40" x2="114" y2="106" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4,3"/>' +
        '<line x1="76" y1="130" x2="114" y2="106" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4,3"/>' +
        '<line x1="114" y1="106" x2="222" y2="106" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4,3"/>' +
        txt(130, 146, hasDim ? ("よこ " + d2 + "cm") : "見える辺：実線", { fill: "#e2e8f0", size: 10.5 }) +
        txt(244, 78, hasDim ? ("高さ" + d3 + "cm") : "かくれた辺", { fill: "#7dd3fc", size: 10 }) +
        txt(214, 48, hasDim ? "おくゆき(?)" : "破線", { fill: "#facc15", size: 10 }) +
        '<rect x="304" y="68" width="28" height="28" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="1.6"/>' +
        '<rect x="332" y="68" width="28" height="28" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="1.6"/>' +
        '<rect x="360" y="68" width="28" height="28" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="1.6"/>' +
        '<rect x="388" y="68" width="28" height="28" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="1.6"/>' +
        '<rect x="332" y="40" width="28" height="28" fill="rgba(250,204,21,0.2)" stroke="#facc15" stroke-width="1.6"/>' +
        '<rect x="332" y="96" width="28" height="28" fill="rgba(250,204,21,0.2)" stroke="#facc15" stroke-width="1.6"/>' +
        txt(360, 144, "展開図イメージ", { fill: "#86efac", size: 10 });
      return { kind: "solid_cuboid", title: "立体の見取図・展開図", svg: svgShell(440, 158, bCb), explicit: isExplicit };
    }

    // 5) 地図・縮尺・海流・地形図・世界図法
    if (/縮尺|拡大図|縮図|2万5千分の1/.test(q)) {
      var rwM = q.match(/たて\s*(\d+(?:\.\d+)?)/);
      var rhM = q.match(/よこ\s*(\d+(?:\.\d+)?)/);
      var isRect = !!(rwM && rhM);
      var scMatch = q.match(/1\s*[\/／:：]\s*(\d+)|2万5千分の1/);
      var scTxt = scMatch ? (scMatch[1] ? ("1/" + scMatch[1]) : "1/25000") : "拡大図・縮図";
      if (isRect) {
        var rw = rwM[1], rh = rhM[1];
        var bSr =
          txt(220, 20, "縮尺 " + scTxt + " の地図上の長方形", { fill: "#fde047", size: 12 }) +
          '<rect x="58" y="48" width="112" height="74" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2"/>' +
          txt(114, 90, "地図上", { fill: "#e2e8f0", size: 11 }) +
          txt(114, 138, "よこ " + rh + "cm", { fill: "#7dd3fc", size: 11 }) +
          txt(34, 88, "たて" + rw + "cm", { fill: "#7dd3fc", size: 10.5 }) +
          '<line x1="184" y1="84" x2="236" y2="84" stroke="#facc15" stroke-width="2" marker-end="url(#v18arrY)"/>' +
          txt(210, 74, "実際は？", { fill: "#facc15", size: 10.5 }) +
          '<rect x="250" y="38" width="146" height="94" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2" stroke-dasharray="5,3"/>' +
          txt(323, 88, "実際の土地（？m）", { fill: "#86efac", size: 11.5 });
        return { kind: "map_scale_calc", title: "縮尺と実際の長さ", svg: svgShell(440, 152, bSr), explicit: isExplicit };
      }
      var degM = q.match(/(\d+)\s*°/);
      var cmM = q.match(/(\d+(?:\.\d+)?)\s*(cm|km|m)/);
      var bSc =
        txt(220, 20, scTxt + "（拡大・縮尺のイメージ）", { fill: "#fde047", size: 12 }) +
        '<polygon points="62,126 146,126 102,68" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>' +
        txt(104, 144, "もとの図形" + (degM ? ("・角" + degM[1] + "°") : (cmM ? ("・" + cmM[1] + cmM[2]) : "")), { fill: "#cbd5e1", size: 10.5 }) +
        '<line x1="164" y1="92" x2="218" y2="92" stroke="#facc15" stroke-width="2" marker-end="url(#v18arrY)"/>' +
        '<polygon points="236,132 376,132 302,38" fill="rgba(52,211,153,0.2)" stroke="#34d399" stroke-width="2"/>' +
        txt(306, 148, "対応する辺・角（？）", { fill: "#fde047", size: 10.5 });
      return { kind: "geom_scale", title: "拡大図・縮図・縮尺", svg: svgShell(440, 158, bSc), explicit: isExplicit };
    }

    if (/直線.*道のり|駅から図書館/.test(q)) {
      var distMatch = q.match(/(\d+(?:\.\d+)?)\s*m/);
      var distVal = distMatch ? distMatch[1] : (nums[0] || 900);
      var bDp =
        txt(220, 20, "直線きょり と じっさいの道のり", { fill: "#fde047", size: 12 }) +
        box(32, 74, 72, 34, "駅", { fill: "#1e3a8a", stroke: "#60a5fa" }) +
        box(334, 74, 76, 34, "図書館", { fill: "#064e3b", stroke: "#34d399" }) +
        '<line x1="106" y1="91" x2="332" y2="91" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="6,4"/>' +
        txt(220, 84, "直線きょり：" + distVal + "m", { fill: "#7dd3fc", size: 11 }) +
        '<path d="M106,96 L158,132 L278,132 L332,96" fill="none" stroke="#facc15" stroke-width="2.6"/>' +
        txt(220, 148, "じっさいの道のり（まがり道）", { fill: "#fde047", size: 11 });
      return { kind: "map_dist_path", title: "距離と道のりの比較図", svg: svgShell(440, 160, bDp), explicit: isExplicit };
    }

    if (/大通りA.*大通りB|平行に走っ.*すいちょく/.test(q)) {
      var bRd =
        txt(220, 20, "道路の交わり方（平行と垂直）", { fill: "#fde047", size: 12 }) +
        '<line x1="46" y1="58" x2="394" y2="58" stroke="#38bdf8" stroke-width="4"/>' +
        '<line x1="46" y1="116" x2="394" y2="116" stroke="#38bdf8" stroke-width="4"/>' +
        '<line x1="210" y1="30" x2="210" y2="144" stroke="#facc15" stroke-width="4"/>' +
        '<rect x="210" y="58" width="14" height="14" fill="none" stroke="#f87171" stroke-width="2"/>' +
        txt(82, 50, "大通りA", { fill: "#7dd3fc", size: 11 }) +
        txt(82, 108, "大通りB（Aと平行）", { fill: "#7dd3fc", size: 11 }) +
        txt(262, 44, "通りC（Aと垂直）", { fill: "#fde047", size: 11 }) +
        txt(244, 134, "CとBの角は？", { fill: "#fca5a5", size: 11 });
      return { kind: "geom_parallel_perp", title: "平行な直線と垂直な直線", svg: svgShell(440, 154, bRd), explicit: isExplicit };
    }

    if (/くろしお|日本海流|おやしお|しおめ|海流/.test(q)) {
      var bCur =
        txt(220, 20, "日本周辺の海流（暖流と寒流）", { fill: "#fde047", size: 12 }) +
        '<path d="M126,144 Q158,100 184,74 Q202,54 226,34" fill="none" stroke="#64748b" stroke-width="14" stroke-linecap="round"/>' +
        txt(160, 106, "日本列島", { fill: "#e2e8f0", size: 10.5 }) +
        '<path d="M180,148 Q228,118 258,86" fill="none" stroke="#f87171" stroke-width="4" marker-end="url(#v18arrR)"/>' +
        '<path d="M312,34 Q282,58 264,80" fill="none" stroke="#38bdf8" stroke-width="4" marker-end="url(#v18arr)"/>' +
        '<circle cx="262" cy="84" r="14" fill="rgba(250,204,21,0.25)" stroke="#facc15" stroke-width="2"/>' +
        txt(256, 138, "くろしお（暖流）", { fill: "#fca5a5", size: 11 }) +
        txt(348, 52, "おやしお（寒流）", { fill: "#7dd3fc", size: 11 }) +
        txt(332, 90, "三陸沖（潮目）", { fill: "#fde047", size: 11 });
      return { kind: "map_currents", title: "日本周辺の海流図", svg: svgShell(440, 160, bCur), explicit: isExplicit };
    }

    if (/正距方位図法/.test(q)) {
      var bAz =
        txt(220, 20, "正距方位図法（東京中心のイメージ）", { fill: "#fde047", size: 12 }) +
        '<circle cx="220" cy="90" r="58" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="2"/>' +
        '<circle cx="220" cy="90" r="32" fill="none" stroke="#475569" stroke-width="1.2" stroke-dasharray="3,3"/>' +
        '<line x1="220" y1="32" x2="220" y2="148" stroke="#475569" stroke-width="1"/>' +
        '<line x1="162" y1="90" x2="278" y2="90" stroke="#475569" stroke-width="1"/>' +
        '<circle cx="220" cy="90" r="5" fill="#facc15"/>' +
        txt(220, 82, "東京(中心)", { fill: "#fde047", size: 10.5 }) +
        txt(346, 84, "外周付近（対蹠点）\nどう描かれる？", { fill: "#fca5a5", size: 10.5 });
      return { kind: "map_azimuthal", title: "正距方位図法の構造", svg: svgShell(440, 158, bAz), explicit: isExplicit };
    }

    if (/メルカトル図法/.test(q)) {
      var bMc =
        txt(220, 20, "メルカトル図法と実際の面積比較", { fill: "#fde047", size: 12 }) +
        '<rect x="34" y="34" width="180" height="106" fill="#0f172a" stroke="#475569" stroke-width="1.4"/>' +
        '<line x1="34" y1="98" x2="214" y2="98" stroke="#f87171" stroke-width="1.2" stroke-dasharray="3,3"/>' +
        '<ellipse cx="106" cy="54" rx="28" ry="14" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<ellipse cx="118" cy="112" rx="24" ry="20" fill="rgba(52,211,153,0.35)" stroke="#34d399" stroke-width="1.6"/>' +
        txt(106, 58, "高緯度", { fill: "#fff", size: 9.5 }) +
        txt(118, 116, "低緯度", { fill: "#fff", size: 9.5 }) +
        txt(124, 154, "地図上の見え方（ほぼ同じ）", { fill: "#cbd5e1", size: 10 }) +
        txt(332, 62, "実際の面積比", { fill: "#fde047", size: 11 }) +
        '<rect x="272" y="76" width="22" height="18" rx="3" fill="#38bdf8"/>' +
        txt(348, 89, "グリーンランド(約1/8)", { fill: "#7dd3fc", size: 10 }) +
        '<rect x="272" y="104" width="120" height="24" rx="3" fill="#34d399"/>' +
        txt(332, 120, "南アメリカ大陸(1)", { fill: "#0f172a", size: 10, weight: 800 });
      return { kind: "map_mercator", title: "メルカトル図法の比較", svg: svgShell(440, 162, bMc), explicit: isExplicit };
    }

    if (/領海|EEZ|排他的経済水域/.test(q)) {
      var bEz =
        txt(220, 20, "領海（12海里）と EEZ（200海里）", { fill: "#fde047", size: 12 }) +
        '<rect x="30" y="64" width="84" height="56" rx="6" fill="#4ade80"/>' +
        txt(72, 96, "日本の陸地", { fill: "#0f172a", size: 11, weight: 800 }) +
        '<rect x="114" y="64" width="66" height="56" fill="rgba(56,189,248,0.45)" stroke="#38bdf8" stroke-width="1.5"/>' +
        txt(147, 88, "領海", { fill: "#fff", size: 11 }) +
        txt(147, 106, "12海里", { fill: "#bae6fd", size: 9.5 }) +
        '<rect x="180" y="64" width="150" height="56" fill="rgba(14,165,233,0.22)" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="4,2"/>' +
        txt(255, 88, "排他的経済水域(EEZ)", { fill: "#fde047", size: 11 }) +
        txt(255, 106, "基線から200海里", { fill: "#cbd5e1", size: 9.5 }) +
        '<rect x="330" y="64" width="80" height="56" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>' +
        txt(370, 96, "公海", { fill: "#94a3b8", size: 11 });
      return { kind: "map_eez", title: "領海とEEZの広がり", svg: svgShell(440, 144, bEz), explicit: isExplicit };
    }

    if (/等高線|地形図/.test(q)) {
      var bCt =
        txt(220, 20, "地形図の等高線（急斜面・谷・沢の出口）", { fill: "#fde047", size: 12 }) +
        '<path d="M40,136 Q95,40 160,44 Q188,62 178,94 Q168,124 220,136" fill="none" stroke="#f59e0b" stroke-width="2"/>' +
        '<path d="M54,136 Q104,52 154,56 Q176,70 168,94 Q160,118 206,136" fill="none" stroke="#f59e0b" stroke-width="1.8"/>' +
        '<path d="M68,136 Q112,64 148,68 Q164,78 158,94 Q152,112 192,136" fill="none" stroke="#f59e0b" stroke-width="1.6"/>' +
        '<path d="M168,66 Q220,86 286,128" fill="none" stroke="#38bdf8" stroke-width="3"/>' +
        box(282, 104, 68, 26, "住宅・平地", { fill: "#1e293b", stroke: "#4ade80", size: 10 }) +
        txt(92, 42, "等高線が密集\n(急斜面)", { fill: "#fca5a5", size: 10 }) +
        txt(272, 68, "谷に入り込む等高線\n＆沢の出口", { fill: "#7dd3fc", size: 10 });
      return { kind: "map_contour_valley", title: "地形図の等高線と防災", svg: svgShell(440, 152, bCt), explicit: isExplicit };
    }

    if (/経済特区|深圳|珠海/.test(q)) {
      var bCh =
        txt(220, 20, "中国南東部の沿岸と経済特区の位置", { fill: "#fde047", size: 12 }) +
        '<path d="M54,36 L250,36 L276,84 L218,136 L54,136 Z" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>' +
        txt(130, 82, "中国内陸部", { fill: "#94a3b8", size: 11 }) +
        '<circle cx="242" cy="112" r="7" fill="#facc15"/>' +
        txt(196, 116, "経済特区(深圳等)", { fill: "#fde047", size: 10 }) +
        '<circle cx="264" cy="126" r="5" fill="#38bdf8"/>' +
        txt(312, 130, "香港・海上輸送", { fill: "#7dd3fc", size: 10 }) +
        '<ellipse cx="322" cy="88" rx="22" ry="12" fill="rgba(52,211,153,0.3)" stroke="#34d399" stroke-width="1.6"/>' +
        txt(322, 92, "台湾", { fill: "#86efac", size: 10 });
      return { kind: "map_china_sez", title: "中国南東部沿岸の経済特区", svg: svgShell(440, 152, bCh), explicit: isExplicit };
    }

    if (/アフリカ.*直線|直線的国境|国境線/.test(q)) {
      var bAf =
        txt(220, 20, "アフリカ州の直線的国境線のイメージ", { fill: "#fde047", size: 12 }) +
        '<path d="M148,34 L276,34 L314,76 L264,144 L214,144 L178,94 L132,76 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>' +
        '<line x1="154" y1="62" x2="298" y2="62" stroke="#facc15" stroke-width="2"/>' +
        '<line x1="210" y1="34" x2="210" y2="118" stroke="#facc15" stroke-width="2"/>' +
        '<line x1="256" y1="34" x2="256" y2="104" stroke="#facc15" stroke-width="2"/>' +
        txt(362, 76, "緯線・経線に沿った\nまっすぐな国境線", { fill: "#fde047", size: 10.5 });
      return { kind: "map_africa_border", title: "直線的国境線の特徴", svg: svgShell(440, 154, bAf), explicit: isExplicit };
    }

    if (/植民地|ブロック経済/.test(q)) {
      var bBl =
        txt(220, 20, /ブロック経済/.test(q) ? "1930年代のブロック経済圏の対比" : "18〜19世紀の植民地・勢力圏の広がり", { fill: "#fde047", size: 12 }) +
        box(28, 44, 174, 84, "広大な植民地・経済圏\n(英ポンド・仏フラン・米ドル等)\n高い関税で囲い込み", { fill: "#1e3a8a", stroke: "#60a5fa", size: 10.5 }) +
        txt(220, 90, "VS", { fill: "#facc15", size: 14 }) +
        box(238, 44, 174, 84, "市場・資源が限られた国々\n(輸出・資源確保の対立)\n国際緊張の高まり", { fill: "#451a03", stroke: "#fb923c", size: 10.5 });
      return { kind: "map_colonial_block", title: "勢力圏・経済圏の対比図", svg: svgShell(440, 146, bBl), explicit: isExplicit };
    }

    if (/47都道府県|地方区分/.test(q)) {
      var bJp =
        txt(220, 20, "日本の8地方区分（位置関係の概観）", { fill: "#fde047", size: 12 }) +
        box(326, 34, 84, 24, "北海道", { stroke: "#38bdf8", size: 10 }) +
        box(306, 62, 82, 24, "東北", { stroke: "#60a5fa", size: 10 }) +
        box(262, 90, 74, 24, "関東", { stroke: "#34d399", size: 10 }) +
        box(196, 86, 64, 24, "中部", { stroke: "#4ade80", size: 10 }) +
        box(144, 98, 52, 24, "近畿", { stroke: "#facc15", size: 10 }) +
        box(86, 94, 56, 22, "中国", { stroke: "#fb923c", size: 10 }) +
        box(94, 120, 52, 22, "四国", { stroke: "#f472b6", size: 10 }) +
        box(24, 108, 60, 28, "九州・沖縄", { stroke: "#c084fc", size: 9.5 });
      return { kind: "map_pref47", title: "日本の地方区分マップ", svg: svgShell(440, 152, bJp), explicit: isExplicit };
    }

    if (/Where is|hospital|station|場所をたずね/.test(q)) {
      var bEn =
        txt(220, 20, "Town Map (English Directions)", { fill: "#fde047", size: 12 }) +
        '<line x1="36" y1="88" x2="404" y2="88" stroke="#64748b" stroke-width="14"/>' +
        '<line x1="220" y1="32" x2="220" y2="144" stroke="#64748b" stroke-width="12"/>' +
        box(58, 36, 104, 34, "🏥 Hospital", { stroke: "#f87171", size: 11 }) +
        box(254, 36, 108, 34, "🚉 Station", { stroke: "#38bdf8", size: 11 }) +
        box(58, 108, 104, 32, "🏫 School", { stroke: "#4ade80", size: 11 }) +
        box(254, 108, 108, 32, "📚 Library", { stroke: "#facc15", size: 11 });
      return { kind: "map_english_town", title: "道案内タウンマップ", svg: svgShell(440, 150, bEn), explicit: isExplicit };
    }

    if (/地図|こうぎょうだんち|インターチェンジ|国道|へいち|学校のひがしがわ|道路地図|交通/.test(q)) {
      if (/ひがしがわ|方位|東西|南北/.test(q)) {
        var bCmp =
          txt(220, 20, "地図の方位と位置関係（上が北）", { fill: "#fde047", size: 12 }) +
          txt(384, 42, "北(N)", { fill: "#facc15", size: 10.5 }) +
          '<line x1="384" y1="48" x2="384" y2="82" stroke="#facc15" stroke-width="2" marker-start="url(#v18arrY)"/>' +
          txt(354, 68, "西", { fill: "#94a3b8", size: 10 }) + txt(414, 68, "東", { fill: "#94a3b8", size: 10 }) + txt(384, 94, "南", { fill: "#94a3b8", size: 10 }) +
          box(126, 46, 86, 36, "🏫 学校", { fill: "#1e3a8a", stroke: "#60a5fa" }) +
          box(240, 46, 86, 36, "🚉 駅（東）", { fill: "#064e3b", stroke: "#34d399" }) +
          '<path d="M56,118 Q180,104 336,122" fill="none" stroke="#38bdf8" stroke-width="8"/>' +
          txt(180, 140, "川（南）", { fill: "#7dd3fc", size: 11 });
        return { kind: "map_town_compass", title: "地図の方位と場所", svg: svgShell(440, 152, bCmp), explicit: isExplicit };
      }
      var bLoc =
        txt(220, 20, "地域の地形・交通と土地利用の地図", { fill: "#fde047", size: 12 }) +
        '<rect x="28" y="34" width="384" height="106" rx="8" fill="#0f172a" stroke="#475569" stroke-width="1.4"/>' +
        '<line x1="38" y1="84" x2="402" y2="84" stroke="#facc15" stroke-width="5"/>' +
        box(46, 44, 102, 30, "🚉 駅・港・IC", { stroke: "#38bdf8", size: 10 }) +
        box(170, 44, 104, 30, "🏭 商業・工業地", { stroke: "#fb923c", size: 10 }) +
        box(296, 44, 100, 30, "⛰️ 山地・森林", { stroke: "#4ade80", size: 10 }) +
        box(120, 98, 198, 30, "🏘️ 平地の住宅・公共施設", { stroke: "#a78bfa", size: 10.5 }) +
        txt(220, 154, "道路・鉄道と地形・施設の位置関係", { fill: "#94a3b8", size: 10 });
      return { kind: "map_land_use", title: "地域の土地利用・交通地図", svg: svgShell(440, 160, bLoc), explicit: isExplicit };
    }

    // 6) 理科（天気・雨温図・台風・生物・化学・物理・回路・天体）
    if (/雨温図/.test(q)) {
      var tempM = q.match(/(\d+(?:\.\d+)?)\s*℃/);
      var temp = tempM ? tempM[1] : (nums[0] || 27);
      var bCl =
        txt(220, 19, "雨温図モデル（年平均気温 約" + temp + "℃・多雨）", { fill: "#fde047", size: 11.5 }) +
        '<line x1="48" y1="34" x2="48" y2="132" stroke="#64748b" stroke-width="1.5"/>' +
        '<line x1="48" y1="132" x2="394" y2="132" stroke="#64748b" stroke-width="1.5"/>';
      var months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
      var rainH = [58, 54, 62, 66, 68, 56, 52, 54, 60, 64, 66, 62];
      var tPts = [];
      for (var mi = 0; mi < 12; mi++) {
        var mx = 56 + mi * 28;
        bCl += '<rect x="' + mx + '" y="' + (132 - rainH[mi]) + '" width="18" height="' + rainH[mi] + '" fill="rgba(56,189,248,0.55)"/>';
        bCl += txt(mx + 9, 146, months[mi] + "月", { fill: "#94a3b8", size: 8.5 });
        tPts.push((mx + 9) + "," + (48 + (mi % 2 === 0 ? -1 : 1)));
      }
      bCl += '<polyline points="' + tPts.join(" ") + '" fill="none" stroke="#f87171" stroke-width="2.6"/>';
      bCl += txt(110, 40, "気温(赤線)：年間ほぼ一定", { fill: "#fca5a5", size: 9.5, anchor: "start" });
      bCl += txt(270, 40, "降水量(青棒)：毎月200-300mm", { fill: "#7dd3fc", size: 9.5, anchor: "start" });
      return { kind: "sci_climate_graph", title: "雨温図の読み取り", svg: svgShell(440, 158, bCl), explicit: isExplicit };
    }

    if (/台風.*進路|進路予想図|よほうえん|ぼうふうけいかい/.test(q)) {
      var bTy =
        txt(220, 20, "台風の進路予想図（中心・予報円・暴風警戒域）", { fill: "#fde047", size: 11.5 }) +
        '<path d="M98,136 Q190,94 316,52" fill="none" stroke="#facc15" stroke-width="2.4" stroke-dasharray="5,3" marker-end="url(#v18arrY)"/>' +
        '<circle cx="110" cy="130" r="10" fill="#f87171"/>' +
        txt(110, 134, "台", { fill: "#fff", size: 10 }) +
        '<circle cx="218" cy="86" r="24" fill="rgba(250,204,21,0.16)" stroke="#facc15" stroke-width="2" stroke-dasharray="4,3"/>' +
        '<circle cx="316" cy="54" r="36" fill="rgba(248,113,113,0.14)" stroke="#f87171" stroke-width="1.8"/>' +
        '<circle cx="316" cy="54" r="22" fill="none" stroke="#facc15" stroke-width="1.8" stroke-dasharray="4,3"/>' +
        txt(114, 152, "現在位置", { fill: "#fca5a5", size: 10 }) +
        txt(218, 124, "予報円", { fill: "#fde047", size: 10.5 }) +
        txt(360, 102, "暴風警戒域", { fill: "#fca5a5", size: 10.5 });
      return { kind: "sci_typhoon", title: "台風の進路予想図", svg: svgShell(440, 162, bTy), explicit: isExplicit };
    }

    if (/天気図|等圧線|低気圧|高気圧|前線/.test(q)) {
      var isWinter = /冬|たてじま|西高東低/.test(q);
      if (isWinter) {
        var bWt =
          txt(220, 20, "冬の天気図（西高東低・たてじまの等圧線）", { fill: "#fde047", size: 11.5 }) +
          box(36, 56, 74, 52, "高気圧\n(大陸)", { fill: "#1e3a8a", stroke: "#60a5fa", size: 11 }) +
          box(330, 56, 74, 52, "低気圧\n(日本の東)", { fill: "#7f1d1d", stroke: "#f87171", size: 11 }) +
          '<path d="M150,36 Q142,88 156,142" fill="none" stroke="#94a3b8" stroke-width="2"/>' +
          '<path d="M188,36 Q180,88 194,142" fill="none" stroke="#94a3b8" stroke-width="2"/>' +
          '<path d="M226,36 Q218,88 232,142" fill="none" stroke="#94a3b8" stroke-width="2"/>' +
          '<path d="M264,36 Q256,88 270,142" fill="none" stroke="#94a3b8" stroke-width="2"/>' +
          '<line x1="126" y1="68" x2="296" y2="104" stroke="#38bdf8" stroke-width="2.6" marker-end="url(#v18arr)"/>' +
          txt(220, 152, "北西の季節風・等圧線の間隔が狭い", { fill: "#7dd3fc", size: 10.5 });
        return { kind: "sci_weather_winter", title: "冬の天気図（西高東低）", svg: svgShell(440, 162, bWt), explicit: isExplicit };
      }
      var bFr =
        txt(220, 20, "天気図（低気圧・前線・高気圧の東進）", { fill: "#fde047", size: 12 }) +
        '<circle cx="152" cy="76" r="24" fill="rgba(248,113,113,0.22)" stroke="#f87171" stroke-width="2"/>' +
        txt(152, 81, "低", { fill: "#fca5a5", size: 14 }) +
        '<path d="M136,96 L84,132" stroke="#38bdf8" stroke-width="3"/>' +
        '<path d="M170,94 L236,124" stroke="#f87171" stroke-width="3"/>' +
        '<circle cx="332" cy="76" r="24" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>' +
        txt(332, 81, "高", { fill: "#7dd3fc", size: 14 }) +
        '<line x1="184" y1="64" x2="294" y2="64" stroke="#facc15" stroke-width="2.2" marker-end="url(#v18arrY)"/>' +
        txt(238, 54, "西 → 東 へ移動", { fill: "#fde047", size: 10.5 }) +
        txt(96, 146, "寒冷前線", { fill: "#7dd3fc", size: 10 }) +
        txt(232, 142, "温暖前線", { fill: "#fca5a5", size: 10 });
      return { kind: "sci_weather_front", title: "天気図と移動方向", svg: svgShell(440, 158, bFr), explicit: isExplicit };
    }

    if (/みずじょうき.*雲や雨|水の循環/.test(q)) {
      return {
        kind: "sci_water_cycle",
        title: "自然界の水の循環図",
        svg: drawFlow([
          { label: "海・川・地面\n(蒸発)", stroke: "#38bdf8" },
          { label: "水蒸気→雲\n(上空)", stroke: "#e2e8f0" },
          { label: "雨・雪\n(ふりそそぐ)", stroke: "#60a5fa" },
          { label: "川・地下水\n→海へもどる", stroke: "#34d399" }
        ], "水の循環のしくみ", "形を変えながら地球上をめぐり続ける"),
        explicit: isExplicit
      };
    }

    if (/たいばん|へそのお/.test(q)) {
      var bPl =
        txt(220, 20, "胎盤とへその緒のしくみ", { fill: "#fde047", size: 12 }) +
        box(34, 52, 114, 56, "お母さんの体\n(栄養分・酸素)", { fill: "#1e3a8a", stroke: "#60a5fa", size: 10.5 }) +
        box(180, 56, 80, 48, "たいばん＆\nへそのお", { fill: "#4c1d95", stroke: "#f472b6", size: 10.5 }) +
        box(292, 52, 114, 56, "赤ちゃん\n(成長)", { fill: "#064e3b", stroke: "#4ade80", size: 10.5 }) +
        '<line x1="148" y1="80" x2="178" y2="80" stroke="#facc15" stroke-width="2.4" marker-end="url(#v18arrY)"/>' +
        '<line x1="260" y1="80" x2="290" y2="80" stroke="#4ade80" stroke-width="2.4" marker-end="url(#v18arrG)"/>';
      return { kind: "sci_placenta", title: "胎盤とへその緒のつながり", svg: svgShell(440, 134, bPl), explicit: isExplicit };
    }

    if (/光合成.*酸素.*二酸化炭素|酸素.*呼吸/.test(q)) {
      var bPr =
        txt(220, 20, "植物（光合成）と動物（呼吸）の気体循環", { fill: "#fde047", size: 12 }) +
        box(44, 54, 122, 56, "🌿 植物\n(光合成)", { fill: "#064e3b", stroke: "#4ade80", size: 11.5 }) +
        box(274, 54, 122, 56, "🐾 動物\n(呼吸)", { fill: "#1e3a8a", stroke: "#60a5fa", size: 11.5 }) +
        '<path d="M168,66 Q220,38 272,66" fill="none" stroke="#38bdf8" stroke-width="2.4" marker-end="url(#v18arr)"/>' +
        '<path d="M272,98 Q220,126 168,98" fill="none" stroke="#facc15" stroke-width="2.4" marker-end="url(#v18arrY)"/>' +
        txt(220, 46, "酸素 (O2)", { fill: "#7dd3fc", size: 11 }) +
        txt(220, 126, "二酸化炭素 (CO2)", { fill: "#fde047", size: 11 });
      return { kind: "sci_photo_resp", title: "酸素と二酸化炭素の循環", svg: svgShell(440, 144, bPr), explicit: isExplicit };
    }

    if (/草花.*バッタ|食物連鎖|食べる・食べられる/.test(q)) {
      return {
        kind: "sci_food_chain",
        title: "食べる・食べられるつながり（食物連鎖）",
        svg: drawFlow([
          { label: "🌿 草花\n(生産者)", fill: "#064e3b", stroke: "#4ade80" },
          { label: "🦗 バッタ", stroke: "#38bdf8" },
          { label: "🐸 カエル", stroke: "#facc15" },
          { label: "🐍 ヘビ", stroke: "#f87171" }
        ], "生物のつながり（食物連鎖）", "1つの種が増減すると全体へ連鎖的に影響"),
        explicit: isExplicit
      };
    }

    if (/固体・液体・気体|粒子モデル/.test(q)) {
      var bPt = txt(220, 19, "固体・液体・気体の粒子モデル比較", { fill: "#fde047", size: 12 });
      bPt += '<rect x="28" y="34" width="114" height="84" rx="8" fill="#0f172a" stroke="#60a5fa" stroke-width="1.6"/>';
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) bPt += '<circle cx="' + (52 + c * 22) + '" cy="' + (54 + r * 22) + '" r="7" fill="#60a5fa"/>';
      bPt += txt(85, 136, "固体（規則正しく並ぶ）", { fill: "#93c5fd", size: 10 });

      bPt += '<rect x="163" y="34" width="114" height="84" rx="8" fill="#0f172a" stroke="#34d399" stroke-width="1.6"/>';
      var lPts = [[185, 96], [206, 98], [228, 94], [250, 98], [192, 76], [216, 74], [240, 78], [204, 58], [230, 56]];
      for (var li = 0; li < lPts.length; li++) bPt += '<circle cx="' + lPts[li][0] + '" cy="' + lPts[li][1] + '" r="7" fill="#34d399"/>';
      bPt += txt(220, 136, "液体（動いて形が変わる）", { fill: "#86efac", size: 10 });

      bPt += '<rect x="298" y="34" width="114" height="84" rx="8" fill="#0f172a" stroke="#facc15" stroke-width="1.6"/>';
      var gPts = [[320, 52], [386, 48], [352, 76], [318, 102], [388, 98]];
      for (var gi = 0; gi < gPts.length; gi++) bPt += '<circle cx="' + gPts[gi][0] + '" cy="' + gPts[gi][1] + '" r="7" fill="#facc15"/>';
      bPt += txt(355, 136, "気体（間隔が広く自由）", { fill: "#fde047", size: 10 });
      return { kind: "sci_particles", title: "三態の粒子モデル図", svg: svgShell(440, 150, bPt), explicit: isExplicit };
    }

    if (/心臓.*大動脈|肺動脈|血液の流れ|体循環|肺循環/.test(q)) {
      var bBl2 =
        txt(220, 19, "血液循環（肺循環 と 体循環）", { fill: "#fde047", size: 12 }) +
        box(164, 62, 112, 44, "❤️ 心臓", { fill: "#7f1d1d", stroke: "#f87171", size: 12 }) +
        box(24, 64, 96, 40, "🫁 肺の\n毛細血管", { fill: "#1e3a8a", stroke: "#38bdf8", size: 10.5 }) +
        box(320, 64, 96, 40, "🧍 全身の\n毛細血管", { fill: "#064e3b", stroke: "#4ade80", size: 10.5 }) +
        '<path d="M164,72 Q142,46 120,70" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#v18arr)"/>' +
        '<path d="M120,98 Q142,122 164,98" fill="none" stroke="#f87171" stroke-width="2.2" marker-end="url(#v18arrR)"/>' +
        '<path d="M276,72 Q298,46 320,70" fill="none" stroke="#f87171" stroke-width="2.2" marker-end="url(#v18arrR)"/>' +
        '<path d="M320,98 Q298,122 276,98" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#v18arr)"/>' +
        txt(142, 44, "肺動脈", { fill: "#7dd3fc", size: 9.5 }) + txt(142, 132, "肺静脈", { fill: "#fca5a5", size: 9.5 }) +
        txt(298, 44, "大動脈", { fill: "#fca5a5", size: 9.5 }) + txt(298, 132, "大静脈", { fill: "#7dd3fc", size: 9.5 });
      return { kind: "sci_blood_circ", title: "血液循環の仕組み図", svg: svgShell(440, 146, bBl2), explicit: isExplicit };
    }

    if (/力のつり合い|合成と分解|浮力|矢印や図/.test(q)) {
      var bFc =
        txt(220, 20, "力の3要素と矢印モデル（つり合い・合成）", { fill: "#fde047", size: 12 }) +
        '<rect x="190" y="64" width="60" height="44" rx="6" fill="#334155" stroke="#e2e8f0" stroke-width="2"/>' +
        txt(220, 90, "物体", { fill: "#fff", size: 11 }) +
        '<line x1="190" y1="86" x2="86" y2="86" stroke="#38bdf8" stroke-width="3.2" marker-end="url(#v18arr)"/>' +
        '<line x1="250" y1="86" x2="354" y2="86" stroke="#f87171" stroke-width="3.2" marker-end="url(#v18arrR)"/>' +
        '<line x1="220" y1="64" x2="220" y2="28" stroke="#4ade80" stroke-width="2.6" marker-end="url(#v18arrG)"/>' +
        '<line x1="220" y1="108" x2="220" y2="144" stroke="#facc15" stroke-width="2.6" marker-end="url(#v18arrY)"/>' +
        txt(132, 76, "大きさ・向き", { fill: "#7dd3fc", size: 10 }) +
        txt(306, 76, "つり合う力", { fill: "#fca5a5", size: 10 }) +
        txt(264, 42, "浮力/垂直抗力", { fill: "#86efac", size: 9.5 }) +
        txt(258, 138, "重力", { fill: "#fde047", size: 9.5 });
      return { kind: "sci_forces", title: "力の矢印モデル", svg: svgShell(440, 156, bFc), explicit: isExplicit };
    }

    // 7) 美術構図
    if (/垂直水平構図|対角線構図/.test(q)) {
      var bAr =
        txt(220, 20, "構図の対比（垂直水平構図 vs 対角線構図）", { fill: "#fde047", size: 12 }) +
        '<rect x="44" y="34" width="152" height="94" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<line x1="44" y1="92" x2="196" y2="92" stroke="#38bdf8" stroke-width="2"/>' +
        '<line x1="94" y1="34" x2="94" y2="128" stroke="#38bdf8" stroke-width="2"/>' +
        '<line x1="148" y1="34" x2="148" y2="128" stroke="#38bdf8" stroke-width="2"/>' +
        txt(120, 146, "垂直水平構図", { fill: "#7dd3fc", size: 11 }) +
        '<rect x="244" y="34" width="152" height="94" fill="#0f172a" stroke="#facc15" stroke-width="1.8"/>' +
        '<line x1="244" y1="128" x2="396" y2="34" stroke="#facc15" stroke-width="2.6"/>' +
        '<line x1="244" y1="34" x2="396" y2="128" stroke="#fb923c" stroke-width="1.8" stroke-dasharray="4,3"/>' +
        txt(320, 146, "対角線構図", { fill: "#fde047", size: 11 });
      return { kind: "art_composition", title: "絵画・写真の構図比較", svg: svgShell(440, 158, bAr), explicit: isExplicit };
    }

    // 8) 平面図形・作図・円接線・垂直二等分線
    if (/接線を引く作図|OP\s*を直径とする円/.test(q)) {
      var bTn =
        txt(220, 19, "円外の点Pから円Oへの接線作図", { fill: "#fde047", size: 12 }) +
        '<circle cx="146" cy="92" r="44" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="2"/>' +
        '<circle cx="242" cy="92" r="96" fill="none" stroke="#facc15" stroke-width="1.6" stroke-dasharray="4,3"/>' +
        '<line x1="146" y1="92" x2="338" y2="92" stroke="#94a3b8" stroke-width="1.6"/>' +
        '<line x1="146" y1="92" x2="156" y2="49" stroke="#4ade80" stroke-width="2"/>' +
        '<line x1="338" y1="92" x2="156" y2="49" stroke="#f87171" stroke-width="2.2"/>' +
        '<circle cx="146" cy="92" r="3.5" fill="#fff"/>' + txt(136, 108, "O", { fill: "#fff", size: 11 }) +
        '<circle cx="338" cy="92" r="3.5" fill="#fff"/>' + txt(350, 96, "P", { fill: "#fff", size: 11 }) +
        '<circle cx="156" cy="49" r="4" fill="#facc15"/>' + txt(158, 38, "交点T（∠OTPは？）", { fill: "#fde047", size: 10.5 });
      return { kind: "geom_tangent", title: "円の接線作図", svg: svgShell(440, 152, bTn), explicit: isExplicit };
    }

    if (/垂直二等分線|基本作図|コンパス|作図で/.test(q)) {
      var bBs =
        txt(220, 19, "基本作図（コンパスと定規・垂直二等分線）", { fill: "#fde047", size: 12 }) +
        '<line x1="90" y1="108" x2="350" y2="108" stroke="#38bdf8" stroke-width="2.4"/>' +
        '<circle cx="90" cy="108" r="4" fill="#fff"/>' + txt(78, 124, "B", { fill: "#fff", size: 11 }) +
        '<circle cx="350" cy="108" r="4" fill="#fff"/>' + txt(362, 124, "C", { fill: "#fff", size: 11 }) +
        '<path d="M196,42 A145,145 0 0,1 244,144" fill="none" stroke="#facc15" stroke-width="1.5" stroke-dasharray="4,3"/>' +
        '<path d="M244,42 A145,145 0 0,0 196,144" fill="none" stroke="#facc15" stroke-width="1.5" stroke-dasharray="4,3"/>' +
        '<line x1="220" y1="34" x2="220" y2="146" stroke="#4ade80" stroke-width="2.2"/>' +
        '<line x1="220" y1="54" x2="90" y2="108" stroke="#f472b6" stroke-width="1.4" stroke-dasharray="3,2"/>' +
        '<line x1="220" y1="54" x2="350" y2="108" stroke="#f472b6" stroke-width="1.4" stroke-dasharray="3,2"/>' +
        txt(272, 48, "同じ半径の弧", { fill: "#fde047", size: 10.5 });
      return { kind: "geom_bisector", title: "コンパスと定規の作図", svg: svgShell(440, 154, bBs), explicit: isExplicit };
    }

    if (/平行なへんが1組|台形/.test(q)) {
      var bTp =
        txt(220, 20, "平行な辺が1組だけの四角形（？）", { fill: "#fde047", size: 12 }) +
        '<polygon points="148,46 292,46 346,126 94,126" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.4"/>' +
        txt(220, 40, "▶ 平行", { fill: "#facc15", size: 10.5 }) +
        txt(220, 144, "▶ 平行", { fill: "#facc15", size: 10.5 });
      return { kind: "geom_trapezoid", title: "四角形の形", svg: svgShell(440, 154, bTp), explicit: isExplicit };
    }

    // 9) 関連問題向けの汎用専門図解
    if (/回路|直列|並列|オーム|電流|電圧/.test(q)) {
      var bCr =
        txt(220, 20, "電気回路モデル（直列・並列の比較）", { fill: "#fde047", size: 12 }) +
        '<rect x="38" y="42" width="160" height="84" rx="4" fill="none" stroke="#38bdf8" stroke-width="2"/>' +
        box(76, 32, 34, 20, "R1", { stroke: "#facc15", size: 10 }) +
        box(130, 32, 34, 20, "R2", { stroke: "#facc15", size: 10 }) +
        txt(118, 144, "直列回路（1本道）", { fill: "#7dd3fc", size: 10.5 }) +
        '<rect x="242" y="42" width="160" height="84" rx="4" fill="none" stroke="#34d399" stroke-width="2"/>' +
        '<line x1="242" y1="84" x2="402" y2="84" stroke="#34d399" stroke-width="2"/>' +
        box(304, 32, 36, 20, "R1", { stroke: "#facc15", size: 10 }) +
        box(304, 74, 36, 20, "R2", { stroke: "#facc15", size: 10 }) +
        txt(322, 144, "並列回路（枝分かれ）", { fill: "#86efac", size: 10.5 });
      return { kind: "sci_circuit", title: "電気回路の模式図", svg: svgShell(440, 156, bCr), explicit: isExplicit };
    }

    if (/月.*満ち欠け|金星|公転|日食|月食|太陽/.test(q)) {
      var bAs =
        txt(220, 20, "天体の公転と見え方のモデル", { fill: "#fde047", size: 12 }) +
        '<circle cx="82" cy="86" r="24" fill="#f59e0b" stroke="#fde047" stroke-width="2"/>' +
        txt(82, 90, "太陽", { fill: "#0f172a", size: 11, weight: 800 }) +
        '<circle cx="272" cy="86" r="54" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4,3"/>' +
        '<circle cx="272" cy="86" r="14" fill="#3b82f6" stroke="#93c5fd" stroke-width="1.8"/>' +
        txt(272, 114, "地球", { fill: "#93c5fd", size: 10 }) +
        '<circle cx="218" cy="86" r="8" fill="#cbd5e1"/>' +
        '<circle cx="326" cy="86" r="8" fill="#fde047"/>' +
        '<circle cx="272" cy="32" r="8" fill="#e2e8f0"/>' +
        txt(376, 80, "太陽の光の\n当たり方", { fill: "#fde047", size: 10 });
      return { kind: "sci_astronomy", title: "太陽・地球・月/惑星の公転図", svg: svgShell(440, 152, bAs), explicit: isExplicit };
    }

    if (/てこ|ふりこ|ばね|滑車|凸レンズ|光の反射|光の屈折/.test(q)) {
      var bMc2 =
        txt(220, 20, "てこ・光・力学の模式図", { fill: "#fde047", size: 12 }) +
        '<line x1="76" y1="86" x2="364" y2="86" stroke="#38bdf8" stroke-width="5"/>' +
        '<polygon points="220,88 198,128 242,128" fill="#facc15"/>' +
        txt(220, 144, "支点", { fill: "#fde047", size: 11 }) +
        '<line x1="112" y1="46" x2="112" y2="82" stroke="#f87171" stroke-width="2.6" marker-end="url(#v18arrR)"/>' +
        '<line x1="328" y1="46" x2="328" y2="82" stroke="#4ade80" stroke-width="2.6" marker-end="url(#v18arrG)"/>' +
        txt(112, 38, "力点 / 作用", { fill: "#fca5a5", size: 10.5 }) +
        txt(328, 38, "作用点 / つり合い", { fill: "#86efac", size: 10.5 });
      return { kind: "sci_mech", title: "力学・てこの模式図", svg: svgShell(440, 154, bMc2), explicit: isExplicit };
    }

    if (/地層|断層|しゅう曲|消化|柔毛/.test(q)) {
      var bGe =
        txt(220, 20, /消化|柔毛/.test(q) ? "消化管と柔毛（表面積の拡大）モデル" : "地層の重なり・断層・しゅう曲モデル", { fill: "#fde047", size: 12 }) +
        '<path d="M36,64 Q130,44 220,64 T404,64 L404,90 Q310,70 220,90 T36,90 Z" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<path d="M36,90 Q130,70 220,90 T404,90 L404,118 Q310,98 220,118 T36,118 Z" fill="rgba(250,204,21,0.24)" stroke="#facc15" stroke-width="1.5"/>' +
        '<path d="M36,118 Q130,98 220,118 T404,118 L404,142 L36,142 Z" fill="rgba(52,211,153,0.24)" stroke="#34d399" stroke-width="1.5"/>';
      return { kind: "sci_earth_bio", title: "理科の構造モデル図", svg: svgShell(440, 152, bGe), explicit: isExplicit };
    }

    if (/グラフ|座標|比例|反比例|一次関数|二次関数|ヒストグラム/.test(q)) {
      return {
        kind: "graph_func_generic",
        title: "座標・グラフの読み取りモデル",
        svg: drawTrendChart("数量変化・関数グラフの模式図", ["0", "x1", "x2", "x3"], [
          { name: "変化A", color: "#38bdf8", vals: [10, 38, 66, 92] },
          { name: "変化B", color: "#facc15", vals: [82, 54, 34, 22] }
        ], "y", "横軸と縦軸の関係・増減の傾きに注目"),
        explicit: isExplicit
      };
    }

    if (/三角形|四角形|平行四辺形|ひし形|多角形|おうぎ形|角度|内角|外角|対頂角|同位角|錯角|合同|相似|円周角/.test(q)) {
      var bGm =
        txt(220, 20, "平面図形・角の関係モデル", { fill: "#fde047", size: 12 }) +
        '<polygon points="90,128 232,128 156,42" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<line x1="232" y1="128" x2="296" y2="128" stroke="#facc15" stroke-width="2" stroke-dasharray="4,3"/>' +
        txt(156, 36, "A", { fill: "#fff", size: 11 }) + txt(80, 134, "B", { fill: "#fff", size: 11 }) + txt(236, 144, "C", { fill: "#fff", size: 11 }) +
        '<line x1="294" y1="54" x2="404" y2="54" stroke="#34d399" stroke-width="2"/>' +
        '<line x1="294" y1="102" x2="404" y2="102" stroke="#34d399" stroke-width="2"/>' +
        '<line x1="322" y1="34" x2="378" y2="126" stroke="#f87171" stroke-width="2"/>' +
        txt(350, 144, "平行線と角", { fill: "#86efac", size: 10 });
      return { kind: "geom_polygon", title: "図形と角の模式図", svg: svgShell(440, 154, bGm), explicit: isExplicit };
    }

    if (isExplicit) {
      return {
        kind: "diagram_concept",
        title: "問題資料の整理図",
        svg: drawFlow([
          { label: "条件・数値\nを読み取る", stroke: "#38bdf8" },
          { label: "関係・変化\nを比べる", stroke: "#facc15" },
          { label: "根拠から\n結論を選ぶ", stroke: "#4ade80" }
        ], "資料・図表の読み取り手順", "問題文に書かれた条件どうしの関係に注目しよう"),
        explicit: true
      };
    }
    return null;
  }

  function analyze(qText, meta) {
    var d = buildDiagram(qText, meta);
    if (!d) return { needed: false, explicit: false, kind: "", title: "", svg: "" };
    return { needed: true, explicit: !!d.explicit, kind: d.kind, title: d.title, svg: d.svg };
  }

  function renderSvg(qText, meta) {
    var r = analyze(qText, meta);
    return r.needed ? r.svg : "";
  }

  function injectStyle() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "figure.v18-qd-wrap{margin:8px 0 10px;padding:8px 10px;border-radius:11px;background:rgba(15,23,42,0.92);border:1.5px solid rgba(56,189,248,0.55);box-shadow:0 6px 18px rgba(0,0,0,0.35);}",
      "figure.v18-qd-wrap figcaption.v18-qd-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font:800 12px/1.3 system-ui,sans-serif;color:#7dd3fc;}",
      "figure.v18-qd-wrap button.v18-qd-toggle{padding:2px 9px;border-radius:999px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-size:11px;font-weight:700;cursor:pointer;}",
      "figure.v18-qd-wrap span.v18-qd-stage{display:block;width:100%;}",
      "figure.v18-qd-wrap.is-collapsed span.v18-qd-stage{display:none;}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function mountInto(targetPromptEl, qText, opts) {
    if (typeof document === "undefined" || !targetPromptEl || !targetPromptEl.parentNode) return null;
    var o = opts || {};
    var info = analyze(qText, o.meta);
    var parent = targetPromptEl.parentNode;
    var key = String(qText || "").replace(/\s+/g, " ").trim().slice(0, 140);
    var existing = parent.querySelector ? parent.querySelector('figure[data-v18-qdiag="1"]') : null;

    if (!info.needed || (!info.explicit && !cfg.autoShowRelated)) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return null;
    }
    if (existing && existing.getAttribute && existing.getAttribute("data-v18-qkey") === key) {
      return existing;
    }
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    injectStyle();
    var fig = document.createElement("figure");
    fig.className = "v18-qd-wrap";
    fig.setAttribute("data-v18-qdiag", "1");
    fig.setAttribute("data-v18-qkind", info.kind);
    fig.setAttribute("data-v18-qkey", key);
    fig.setAttribute("aria-hidden", "true");

    var bar = document.createElement("figcaption");
    bar.className = "v18-qd-bar";
    var ttl = document.createElement("span");
    ttl.textContent = "📐 " + info.title;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v18-qd-toggle";
    btn.textContent = "図をたたむ";
    btn.addEventListener("click", function () {
      var collapsed = fig.classList.toggle("is-collapsed");
      btn.textContent = collapsed ? "図を開く" : "図をたたむ";
    });
    bar.appendChild(ttl);
    bar.appendChild(btn);

    var stage = document.createElement("span");
    stage.className = "v18-qd-stage";
    if (info && info.svg && typeof DOMParser !== "undefined") {
      try {
        var parsedSvg = new DOMParser().parseFromString(String(info.svg), "image/svg+xml");
        var svgRoot = parsedSvg && parsedSvg.documentElement;
        if (svgRoot && String(svgRoot.nodeName || "").toLowerCase() === "svg") {
          stage.appendChild(document.importNode ? document.importNode(svgRoot, true) : svgRoot);
        }
      } catch (err) {
        void err;
      }
    }

    fig.appendChild(bar);
    fig.appendChild(stage);

    if (targetPromptEl.nextSibling) parent.insertBefore(fig, targetPromptEl.nextSibling);
    else parent.appendChild(fig);
    return fig;
  }

  function findV12PromptEl(v12m) {
    if (!v12m || !v12m.querySelectorAll) return null;
    var divs = v12m.querySelectorAll("div");
    for (var i = 0; i < divs.length; i++) {
      var de = divs[i];
      if (!de || de.id === "v12-choices" || de.id === "v12-res" || de.id === "v12-fa-box" || de.id === "v12-hint-line" || de.id === "v12-qswap-host") continue;
      if (de.closest && de.closest("#v12-choices,#v12-res,.quiz-meta-box")) continue;
      if (de.querySelector && de.querySelector("button,div")) continue;
      var dt = String(de.textContent || "").replace(/\s+/g, " ").trim();
      if (dt.length >= 10 && !/^(?:残り|現在\d+月|正解すると)/.test(dt)) return de;
    }
    return null;
  }

  function scanNow() {
    if (typeof document === "undefined") return 0;
    var count = 0;
    var bqm = document.getElementById("sl-battle-quiz-modal");
    if (bqm && bqm.querySelector) {
      var bp = bqm.querySelector(".bquiz-prompt");
      if (bp && mountInto(bp, bp.textContent || "")) count++;
    }
    var v12m = document.getElementById("v12-modal-overlay");
    if (v12m) {
      var vp = findV12PromptEl(v12m);
      if (vp && mountInto(vp, vp.textContent || "")) count++;
    }
    if (document.querySelectorAll) {
      var mhs = document.querySelectorAll(".v17-mh-qov .v17-mh-qbox");
      for (var i = 0; i < mhs.length; i++) {
        var kids = mhs[i].children || [];
        if (kids.length >= 2 && mountInto(kids[1], kids[1].textContent || "")) count++;
      }
      var pk = document.getElementById("v14-park-overlay");
      if (pk && pk.querySelectorAll) {
        var pDivs = pk.querySelectorAll("div");
        for (var j = 0; j < pDivs.length; j++) {
          var pd = pDivs[j];
          if (!pd || (pd.querySelector && pd.querySelector("button,div,input,svg"))) continue;
          var pt = String(pd.textContent || "").replace(/\s+/g, " ").trim();
          if (pt.length >= 12 && (EXPLICIT_RE.test(pt) || BROAD_RE.test(pt))) {
            if (mountInto(pd, pt)) { count++; break; }
          }
        }
      }
    }
    return count;
  }

  var scanTimer = 0;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () {
      scanTimer = 0;
      try { scanNow(); } catch (err) { void err; }
    }, 90);
    if (scanTimer && scanTimer.unref) scanTimer.unref();
  }

  function installObserver() {
    if (typeof document === "undefined" || !document.body || typeof MutationObserver !== "function") return;
    if (document._v18QuizDiagBound) return;
    document._v18QuizDiagBound = true;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.closest && t.closest('figure[data-v18-qdiag="1"]')) continue;
        scheduleScan();
        break;
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    scheduleScan();
  }

  SL.V18QuizDiagrams = {
    _ver: 1,
    analyze: analyze,
    renderSvg: renderSvg,
    mountInto: mountInto,
    scanNow: scanNow,
    getConfig: function () { return Object.assign({}, cfg); },
    setAutoShowRelated: function (v) { cfg.autoShowRelated = !!v; }
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installObserver);
    else installObserver();
  }
})();
