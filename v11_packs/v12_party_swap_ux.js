// v12 Party Swap UX Plugin (非戦闘時のパーティ入れ替え・並び替え強化)
(function () {
  window.SL = window.SL || {};
  if (window.SL._v12PartySwapUxLoaded) return;
  window.SL._v12PartySwapUxLoaded = true;

  var MAX_PARTY = 4;
  var MAX_WAGON = 8;

  var isOpen = false;
  var selPartyIdx = -1;
  var selWagonIdx = -1;
  var statusMsg = "";
  var statusTimer = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getState() {
    try {
      if (window.SL && window.SL.State && typeof window.SL.State.get === "function") {
        return window.SL.State.get();
      }
    } catch (_) { void _; }
    return null;
  }

  function isInBattle() {
    var btl = document.getElementById("battle-overlay");
    if (!btl) return false;
    return btl.classList.contains("open") || window.getComputedStyle(btl).display !== "none";
  }

  function isMpRoomActive() {
    try {
      var mp = window.SL && window.SL.MP;
      var tr = mp && mp.Transport;
      if (!tr) return false;
      if (typeof tr.isInRoom === "function" && tr.isInRoom()) return true;
      if (typeof tr.getState === "function") {
        var ts = tr.getState();
        if (ts && ts.roomId && (ts.connected || ts.isHost || ts.status === "connected" || ts.status === "open")) {
          return true;
        }
      }
    } catch (_) { void _; }
    return false;
  }

  function isHeroSlot(u, idx) {
    if (idx === 0) return true;
    if (!u) return false;
    return !!(u.isHero || u.id === "hero");
  }

  function getUnitStats(u) {
    u = u || {};
    var maxHp = Math.max(1, Number(u.maxHp || u.mhp || 1));
    var hp = Math.max(0, Math.min(maxHp, Number(u.hp == null ? maxHp : u.hp)));
    var maxMp = Math.max(0, Number(u.maxMp != null ? u.maxMp : (u.mmp || 0)));
    var mp = Math.max(0, Math.min(maxMp, Number(u.mp == null ? maxMp : u.mp)));
    var lv = Number(u.lv || 1);
    var atk = u.atk != null ? Number(u.atk) : null;
    var def = u.def != null ? Number(u.def) : null;
    var isMon = !!(u.monsterId || u.isMonster || u.speciesId);
    var name = u.name || u.nick || "ななし";
    return { name: name, lv: lv, hp: hp, maxHp: maxHp, mp: mp, maxMp: maxMp, atk: atk, def: def, isMon: isMon };
  }

  function setStatus(text) {
    statusMsg = text || "";
    if (statusTimer) clearTimeout(statusTimer);
    if (statusMsg) {
      statusTimer = setTimeout(function () {
        statusMsg = "";
        var el = document.getElementById("v13-pswap-msg");
        if (el) {
          el.textContent = "";
          el.classList.remove("show");
        }
      }, 2800);
    }
  }

  function notifyGameChanged() {
    try {
      if (window.SL.State && typeof window.SL.State.markDirty === "function") {
        window.SL.State.markDirty();
      }
    } catch (_) { void _; }
    try {
      if (window.SL.UI && typeof window.SL.UI.renderHud === "function") {
        window.SL.UI.renderHud();
      }
    } catch (_) { void _; }
    try {
      if (window.SL.Engine && typeof window.SL.Engine.render === "function") {
        window.SL.Engine.render();
      }
    } catch (_) { void _; }

    // MENUの「なかま」タブが開いていれば最新状態へ再描画
    try {
      var menu = document.getElementById("menu-overlay");
      var mTitle = document.getElementById("menu-title");
      if (menu && mTitle && /なかま/.test(mTitle.textContent || "")) {
        var cs = window.getComputedStyle(menu);
        if (menu.classList.contains("open") || cs.display !== "none") {
          var tabs = document.querySelectorAll("#menu-tabs button");
          for (var i = 0; i < tabs.length; i++) {
            if (/なかま/.test(tabs[i].textContent || "")) {
              tabs[i].click();
              break;
            }
          }
        }
      }
    } catch (_) { void _; }
  }

  function swapPartyOrder(i, j) {
    if (isInBattle() || isMpRoomActive()) return;
    var st = getState();
    if (!st || !Array.isArray(st.party)) return;
    if (i < 1 || j < 1 || i >= st.party.length || j >= st.party.length || i === j) return;
    var a = st.party[i];
    var b = st.party[j];
    st.party[i] = b;
    st.party[j] = a;
    selPartyIdx = -1;
    selWagonIdx = -1;
    setStatus("「" + (a.name || "仲間") + "」と「" + (b.name || "仲間") + "」の順番を入れ替えました。");
    notifyGameChanged();
    renderModal();
  }

  function moveToWagon(pi) {
    if (isInBattle() || isMpRoomActive()) return;
    var st = getState();
    if (!st || !Array.isArray(st.party)) return;
    if (!Array.isArray(st.wagon)) st.wagon = [];
    if (pi < 1 || pi >= st.party.length) return;
    if (st.party.length <= 1) {
      setStatus("戦闘メンバーは最低1人必要です。");
      renderModal();
      return;
    }
    if (st.wagon.length >= MAX_WAGON) {
      setStatus("馬車がいっぱいです（最大" + MAX_WAGON + "人）。「入替」を使ってください。");
      renderModal();
      return;
    }
    var u = st.party.splice(pi, 1)[0];
    st.wagon.push(u);
    selPartyIdx = -1;
    selWagonIdx = -1;
    setStatus("「" + (u.name || "仲間") + "」を馬車の控えに移動しました。");
    notifyGameChanged();
    renderModal();
  }

  function moveToParty(wi) {
    if (isInBattle() || isMpRoomActive()) return;
    var st = getState();
    if (!st || !Array.isArray(st.party) || !Array.isArray(st.wagon)) return;
    if (wi < 0 || wi >= st.wagon.length) return;
    if (st.party.length >= MAX_PARTY) {
      selWagonIdx = wi;
      selPartyIdx = -1;
      setStatus("入れ替える戦闘メンバー（2〜4番目）を選んでください。");
      renderModal();
      return;
    }
    var u = st.wagon.splice(wi, 1)[0];
    st.party.push(u);
    selPartyIdx = -1;
    selWagonIdx = -1;
    setStatus("「" + (u.name || "仲間") + "」を戦闘メンバーに加えました。");
    notifyGameChanged();
    renderModal();
  }

  function swapPartyAndWagon(pi, wi) {
    if (isInBattle() || isMpRoomActive()) return;
    var st = getState();
    if (!st || !Array.isArray(st.party) || !Array.isArray(st.wagon)) return;
    if (pi < 1 || pi >= st.party.length || wi < 0 || wi >= st.wagon.length) return;
    var pu = st.party[pi];
    var wu = st.wagon[wi];
    st.party[pi] = wu;
    st.wagon[wi] = pu;
    selPartyIdx = -1;
    selWagonIdx = -1;
    setStatus("「" + (pu.name || "仲間") + "」と「" + (wu.name || "仲間") + "」を入れ替えました！");
    notifyGameChanged();
    renderModal();
  }

  function injectStyle() {
    if (document.getElementById("v13-partyswap-style")) return;
    var st = document.createElement("style");
    st.id = "v13-partyswap-style";
    st.textContent = [
      "@keyframes v13PswapPop{0%{opacity:0;transform:translate(-50%,calc(-50% + 10px)) scale(0.95);}100%{opacity:1;transform:translate(-50%,-50%) scale(1);}}",

      "#v13-pswap-btn{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;border:1.5px solid rgba(56,189,248,0.72);background:linear-gradient(180deg,rgba(30,41,59,0.95),rgba(15,23,42,0.98));color:#bae6fd;font-size:12px;font-weight:800;line-height:1.25;letter-spacing:0.02em;cursor:pointer;white-space:nowrap;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,0.35);transition:filter 0.12s ease,transform 0.1s ease;touch-action:manipulation;}",
      "#v13-pswap-btn.v13-pswap-inline{margin-left:5px;vertical-align:middle;}",
      "#v13-pswap-btn.v13-pswap-floating{position:fixed;top:46px;right:96px;z-index:8100;padding:5px 11px;font-size:12.5px;}",
      "#v13-pswap-btn.v13-pswap-hidden{display:none!important;}",
      "@media (hover:hover){#v13-pswap-btn:hover{filter:brightness(1.16);border-color:#7dd3fc;}}",
      "#v13-pswap-btn:active{transform:scale(0.96);}",

      ".v13-pswap-shortcut{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:0 0 10px;padding:9px 12px;border-radius:10px;border:1.5px solid rgba(56,189,248,0.7);background:linear-gradient(180deg,rgba(14,116,144,0.48),rgba(15,23,42,0.92));color:#e0f2fe;font-size:13px;font-weight:800;cursor:pointer;box-sizing:border-box;}",
      ".v13-pswap-shortcut:hover{filter:brightness(1.14);}",

      "#v13-pswap-backdrop{position:fixed;inset:0;z-index:9420;background:rgba(2,6,23,0.78);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:none;}",
      "#v13-pswap-backdrop.open{display:block;}",

      "#v13-pswap-modal{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9430;width:min(94vw,640px);max-height:min(86vh,700px);display:none;flex-direction:column;border-radius:16px;border:2.5px solid #38bdf8;background:linear-gradient(180deg,rgba(15,23,42,0.985),rgba(6,10,22,0.995));color:#f1f5f9;box-shadow:0 0 30px rgba(56,189,248,0.25),0 20px 56px rgba(0,0,0,0.86);box-sizing:border-box;overflow:hidden;}",
      "#v13-pswap-modal.open{display:flex;animation:v13PswapPop 0.16s ease-out both;}",

      ".v13-pswap-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 18px 11px;border-bottom:1.5px solid rgba(56,189,248,0.34);background:rgba(30,41,59,0.52);}",
      ".v13-pswap-title{margin:0;font-size:clamp(16px,2.2vw,19px);font-weight:900;color:#e0f2fe;line-height:1.3;}",
      ".v13-pswap-sub{font-size:11.5px;color:#94a3b8;font-weight:700;margin-top:2px;}",
      ".v13-pswap-close{min-height:34px;padding:4px 11px;border-radius:8px;border:1px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.85);color:#cbd5e1;font-size:13px;font-weight:700;cursor:pointer;flex-shrink:0;}",

      "#v13-pswap-msg{display:none;padding:8px 18px;font-size:12.5px;font-weight:800;color:#86efac;background:rgba(20,83,45,0.45);border-bottom:1px solid rgba(74,222,128,0.38);}",
      "#v13-pswap-msg.show{display:block;}",
      ".v13-pswap-banner{padding:8px 12px;border-radius:9px;font-size:12.5px;font-weight:800;line-height:1.45;margin-bottom:8px;}",
      ".v13-pswap-banner.guide{background:rgba(14,116,144,0.28);border:1px solid rgba(56,189,248,0.55);color:#bae6fd;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}",
      ".v13-pswap-banner.warn{background:rgba(120,53,15,0.35);border:1px solid rgba(251,191,36,0.5);color:#fde68a;}",

      ".v13-pswap-body{padding:12px 16px 16px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:8px;}",
      ".v13-pswap-sec{font-size:12.5px;font-weight:900;color:#fde68a;margin:6px 0 2px;display:flex;align-items:center;justify-content:space-between;gap:8px;}",
      ".v13-pswap-sec.first{margin-top:0;color:#7dd3fc;}",

      ".v13-pswap-card{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:11px;border:1.5px solid rgba(148,163,184,0.32);background:rgba(30,41,59,0.76);flex-wrap:wrap;transition:border-color 0.12s,background 0.12s;}",
      ".v13-pswap-card.is-hero{border-color:rgba(250,204,21,0.45);background:rgba(30,41,59,0.92);}",
      ".v13-pswap-card.is-dead{opacity:0.62;}",
      ".v13-pswap-card.is-selected{border-color:#facc15;background:rgba(113,63,18,0.32);box-shadow:0 0 0 2px rgba(250,204,21,0.25);}",
      ".v13-pswap-card.is-target{border-color:#38bdf8;background:rgba(12,74,110,0.34);}",

      ".v13-pswap-info{display:flex;flex-direction:column;gap:4px;min-width:170px;flex:1 1 200px;}",
      ".v13-pswap-namerow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}",
      ".v13-pswap-slot{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:20px;padding:0 5px;border-radius:6px;background:rgba(56,189,248,0.2);border:1px solid rgba(56,189,248,0.45);color:#bae6fd;font-size:11px;font-weight:900;}",
      ".v13-pswap-card.is-hero .v13-pswap-slot{background:rgba(250,204,21,0.22);border-color:rgba(250,204,21,0.55);color:#fef08a;}",
      ".v13-pswap-name{font-size:14.5px;font-weight:900;color:#f8fafc;}",
      ".v13-pswap-lv{font-size:12px;font-weight:800;color:#cbd5e1;}",
      ".v13-pswap-tag{font-size:10.5px;font-weight:800;padding:1px 6px;border-radius:999px;background:rgba(100,116,139,0.32);color:#cbd5e1;border:1px solid rgba(148,163,184,0.35);}",
      ".v13-pswap-tag.mon{background:rgba(16,185,129,0.18);color:#a7f3d0;border-color:rgba(52,211,153,0.42);}",
      ".v13-pswap-tag.dead{background:rgba(220,38,38,0.25);color:#fecaca;border-color:rgba(248,113,113,0.5);}",

      ".v13-pswap-bars{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;color:#cbd5e1;flex-wrap:wrap;}",
      ".v13-pswap-hpwrap{display:inline-flex;align-items:center;gap:5px;}",
      ".v13-pswap-hpbar{width:64px;height:6px;border-radius:999px;background:rgba(15,23,42,0.85);overflow:hidden;border:1px solid rgba(148,163,184,0.25);}",
      ".v13-pswap-hpfill{height:100%;background:#22c55e;}",
      ".v13-pswap-hpfill.mid{background:#eab308;}",
      ".v13-pswap-hpfill.low{background:#ef4444;}",

      ".v13-pswap-acts{display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end;}",
      ".v13-pswap-act{min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.48);background:rgba(15,23,42,0.92);color:#e2e8f0;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;touch-action:manipulation;}",
      ".v13-pswap-act:hover:not(:disabled){filter:brightness(1.16);}",
      ".v13-pswap-act:disabled{opacity:0.35;cursor:not-allowed;}",
      ".v13-pswap-act.primary{border-color:#38bdf8;background:linear-gradient(180deg,#0369a1,#075985);color:#f0f9ff;}",
      ".v13-pswap-act.confirm{border-color:#fde047;background:linear-gradient(180deg,#ca8a04,#a16207);color:#fefce8;}",
      ".v13-pswap-act.out{border-color:rgba(148,163,184,0.45);background:rgba(51,65,85,0.75);color:#e2e8f0;}",
      ".v13-pswap-fixed{font-size:11px;font-weight:800;color:#fde68a;padding:4px 8px;border-radius:7px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.3);}",
      ".v13-pswap-empty{padding:12px 14px;border-radius:10px;border:1px dashed rgba(148,163,184,0.35);background:rgba(15,23,42,0.5);color:#94a3b8;font-size:12.5px;line-height:1.55;text-align:center;}",

      "@media (max-width:600px){",
      "  #v13-pswap-btn{font-size:11px;padding:2px 7px;}",
      "  #v13-pswap-modal{width:96vw;max-height:88vh;border-radius:13px;}",
      "  .v13-pswap-head,.v13-pswap-body{padding-left:12px;padding-right:12px;}",
      "  .v13-pswap-act{min-height:30px;padding:4px 8px;font-size:11.5px;}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function ensureModal() {
    var bd = document.getElementById("v13-pswap-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "v13-pswap-backdrop";
      bd.addEventListener("click", closeModal);
      document.body.appendChild(bd);
    }
    var modal = document.getElementById("v13-pswap-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "v13-pswap-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "なかま編成・入れ替え");
      var _hd = document.createElement("div"); _hd.className = "v13-pswap-head";
      var _hdL = document.createElement("div");
      var _h3 = document.createElement("h3"); _h3.className = "v13-pswap-title"; _h3.textContent = "👥 なかま編成（入替・並び替え）";
      var _sb = document.createElement("div"); _sb.className = "v13-pswap-sub"; _sb.textContent = "戦闘メンバー（最大4人）と馬車の控え（最大8人）をいつでも変更できます";
      _hdL.appendChild(_h3); _hdL.appendChild(_sb);
      var _cl = document.createElement("button"); _cl.type = "button"; _cl.className = "v13-pswap-close"; _cl.id = "v13-pswap-close-btn"; _cl.textContent = "✕ とじる";
      _hd.appendChild(_hdL); _hd.appendChild(_cl);
      var _ms = document.createElement("div"); _ms.id = "v13-pswap-msg";
      var _bd = document.createElement("div"); _bd.className = "v13-pswap-body"; _bd.id = "v13-pswap-body";
      modal.appendChild(_hd); modal.appendChild(_ms); modal.appendChild(_bd);
      document.body.appendChild(modal);

      modal.querySelector("#v13-pswap-close-btn").addEventListener("click", closeModal);
      modal.querySelector("#v13-pswap-body").addEventListener("click", handleBodyClick);
    }
    return { bd: bd, modal: modal };
  }

  function handleBodyClick(ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("button[data-ps-act]") : null;
    if (!btn || btn.disabled) return;
    ev.preventDefault();
    var act = btn.getAttribute("data-ps-act");
    var idx = Number(btn.getAttribute("data-idx"));

    if (act === "cancel-sel") {
      selPartyIdx = -1;
      selWagonIdx = -1;
      renderModal();
      return;
    }
    if (act === "up") { swapPartyOrder(idx, idx - 1); return; }
    if (act === "down") { swapPartyOrder(idx, idx + 1); return; }
    if (act === "to-wagon") { moveToWagon(idx); return; }
    if (act === "to-party") { moveToParty(idx); return; }
    if (act === "sel-party") {
      if (selWagonIdx >= 0) {
        swapPartyAndWagon(idx, selWagonIdx);
      } else {
        selPartyIdx = (selPartyIdx === idx) ? -1 : idx;
        renderModal();
      }
      return;
    }
    if (act === "sel-wagon") {
      if (selPartyIdx >= 1) {
        swapPartyAndWagon(selPartyIdx, idx);
      } else {
        selWagonIdx = (selWagonIdx === idx) ? -1 : idx;
        renderModal();
      }
      return;
    }
  }

  function renderUnitCardDom(u, kind, idx, partyLen, wagonLen, locked) {
    var s = getUnitStats(u);
    var hero = (kind === "party") && isHeroSlot(u, idx);
    var hpPct = Math.round((s.hp / s.maxHp) * 100);
    var hpCls = hpPct <= 25 ? "low" : (hpPct <= 55 ? "mid" : "");
    var isSel = (kind === "party" && selPartyIdx === idx) || (kind === "wagon" && selWagonIdx === idx);
    var isTgt = (!hero && kind === "party" && selWagonIdx >= 0) || (kind === "wagon" && selPartyIdx >= 1);
    var cardCls = "v13-pswap-card" + (hero ? " is-hero" : "") + (s.hp <= 0 ? " is-dead" : "") + (isSel ? " is-selected" : (isTgt ? " is-target" : ""));
    var card = document.createElement("div"); card.className = cardCls;
    var info = document.createElement("div"); info.className = "v13-pswap-info";
    var nrow = document.createElement("div"); nrow.className = "v13-pswap-namerow";
    var mkSp = function (cls, txt, css) { var sp = document.createElement("span"); if (cls) sp.className = cls; if (css) sp.style.cssText = css; sp.textContent = String(txt); return sp; };
    nrow.appendChild(mkSp("v13-pswap-slot", kind === "party" ? String(idx + 1) : ("控" + (idx + 1))));
    nrow.appendChild(mkSp("v13-pswap-name", s.name));
    nrow.appendChild(mkSp("v13-pswap-lv", "Lv." + s.lv));
    if (!hero) nrow.appendChild(mkSp(s.isMon ? "v13-pswap-tag mon" : "v13-pswap-tag", s.isMon ? "魔物" : "仲間"));
    if (s.hp <= 0) nrow.appendChild(mkSp("v13-pswap-tag dead", "戦闘不能"));
    info.appendChild(nrow);
    var bars = document.createElement("div"); bars.className = "v13-pswap-bars";
    var hpw = document.createElement("span"); hpw.className = "v13-pswap-hpwrap"; hpw.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("HP " + s.hp + "/" + s.maxHp));
    var hpb = document.createElement("span"); hpb.className = "v13-pswap-hpbar";
    var hpf = document.createElement("span"); hpf.className = "v13-pswap-hpfill " + hpCls; hpf.style.width = hpPct + "%"; hpb.appendChild(hpf); hpw.appendChild(hpb); bars.appendChild(hpw);
    if (s.maxMp > 0) bars.appendChild(mkSp("", "MP " + s.mp + "/" + s.maxMp));
    if (s.atk != null && s.def != null) bars.appendChild(mkSp("", "攻" + s.atk + " 守" + s.def, "color:#94a3b8;"));
    info.appendChild(bars); card.appendChild(info);
    var acts = document.createElement("div"); acts.className = "v13-pswap-acts";
    var mkAct = function (cls, act, txt, dis, title) {
      var b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("data-ps-act", act); b.setAttribute("data-idx", String(idx));
      if (dis) b.disabled = true; if (title) b.title = title; b.textContent = txt; return b;
    };
    if (hero) {
      acts.appendChild(mkSp("v13-pswap-fixed", "★ 主人公（先頭固定）"));
    } else if (kind === "party") {
      acts.appendChild(mkAct("v13-pswap-act", "up", "▲", locked || idx <= 1, "1つ前へ"));
      acts.appendChild(mkAct("v13-pswap-act", "down", "▼", locked || idx >= partyLen - 1, "1つ後ろへ"));
      if (wagonLen > 0) {
        if (selWagonIdx >= 0) acts.appendChild(mkAct("v13-pswap-act confirm", "sel-party", "⇄ ここに入替", locked));
        else if (selPartyIdx === idx) acts.appendChild(mkAct("v13-pswap-act confirm", "sel-party", "選択中", false));
        else acts.appendChild(mkAct("v13-pswap-act primary", "sel-party", "⇄ 入替", locked));
      }
      acts.appendChild(mkAct("v13-pswap-act out", "to-wagon", "馬車へ", locked || partyLen <= 1 || wagonLen >= MAX_WAGON));
    } else {
      if (selPartyIdx >= 1) {
        acts.appendChild(mkAct("v13-pswap-act confirm", "sel-wagon", "⇄ この仲間と入替", locked));
      } else {
        if (partyLen < MAX_PARTY) acts.appendChild(mkAct("v13-pswap-act primary", "to-party", "▲ 先発へ", locked));
        if (partyLen >= 2) {
          if (selWagonIdx === idx) acts.appendChild(mkAct("v13-pswap-act confirm", "sel-wagon", "選択中", false));
          else acts.appendChild(mkAct("v13-pswap-act", "sel-wagon", "⇄ 入替", locked));
        }
      }
    }
    card.appendChild(acts); return card;
  }

  function renderModal() {
    var els = ensureModal();
    var msgEl = els.modal.querySelector("#v13-pswap-msg");
    if (statusMsg) { msgEl.textContent = statusMsg; msgEl.classList.add("show"); }
    else { msgEl.textContent = ""; msgEl.classList.remove("show"); }
    var st = getState();
    var party = (st && Array.isArray(st.party)) ? st.party : [];
    var wagon = (st && Array.isArray(st.wagon)) ? st.wagon : [];
    if (selPartyIdx >= party.length) selPartyIdx = -1;
    if (selWagonIdx >= wagon.length) selWagonIdx = -1;
    var locked = isInBattle() || isMpRoomActive();
    var _v14Pb = els.modal.querySelector("#v13-pswap-body");
    while (_v14Pb.firstChild) _v14Pb.removeChild(_v14Pb.firstChild);
    var mkSec = function (cls, lTxt, rTxt) {
      var d = document.createElement("div"); d.className = cls;
      var s1 = document.createElement("span"); s1.textContent = lTxt;
      var s2 = document.createElement("span"); s2.style.cssText = "font-size:11px;color:#94a3b8;"; s2.textContent = rTxt;
      d.appendChild(s1); d.appendChild(s2); return d;
    };
    if (isMpRoomActive()) {
      var bWarn = document.createElement("div"); bWarn.className = "v13-pswap-banner warn"; bWarn.textContent = "※ オンライン協力プレイ接続中は、同期ズレを防ぐためマルチメニュー側の編成画面から変更してください。"; _v14Pb.appendChild(bWarn);
    } else if ((selPartyIdx >= 1 && party[selPartyIdx]) || (selWagonIdx >= 0 && wagon[selWagonIdx])) {
      var bG = document.createElement("div"); bG.className = "v13-pswap-banner guide";
      var sp = document.createElement("span");
      sp.textContent = (selPartyIdx >= 1 && party[selPartyIdx]) ? ("⇄ 「" + String(party[selPartyIdx].name || "仲間") + "」と入れ替える馬車メンバーを選んでください") : ("⇄ 「" + String(wagon[selWagonIdx].name || "仲間") + "」を入れる先発枠（2〜4番目）を選んでください");
      var cb = document.createElement("button"); cb.type = "button"; cb.className = "v13-pswap-act"; cb.setAttribute("data-ps-act", "cancel-sel"); cb.textContent = "やめる";
      bG.appendChild(sp); bG.appendChild(cb); _v14Pb.appendChild(bG);
    }
    _v14Pb.appendChild(mkSec("v13-pswap-sec first", "⚔ 戦闘メンバー（" + party.length + " / " + MAX_PARTY + "）", "▲▼で隊列・順番変更"));
    if (party.length === 0) {
      var e1 = document.createElement("div"); e1.className = "v13-pswap-empty"; e1.textContent = "パーティメンバーがいません。"; _v14Pb.appendChild(e1);
    } else {
      for (var i = 0; i < party.length; i++) _v14Pb.appendChild(renderUnitCardDom(party[i], "party", i, party.length, wagon.length, locked));
    }
    _v14Pb.appendChild(mkSec("v13-pswap-sec", "🐎 馬車の控え（" + wagon.length + " / " + MAX_WAGON + "）", "控えでも経験値を獲得"));
    if (wagon.length === 0) {
      var e2 = document.createElement("div"); e2.className = "v13-pswap-empty";
      e2.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("馬車に控えのメンバーはいません。")); e2.appendChild(document.createElement("br"));
      e2.appendChild((typeof document.createTextNode === "function" ? document.createTextNode.bind(document) : function (s) { var sp = document.createElement("span"); sp.textContent = String(s == null ? "" : s); return sp; })("仲間が5人以上になるか、上の「馬車へ」を押すとここに移動します。")); _v14Pb.appendChild(e2);
    } else {
      for (var w = 0; w < wagon.length; w++) _v14Pb.appendChild(renderUnitCardDom(wagon[w], "wagon", w, party.length, wagon.length, locked));
    }
    /*V14_SWAP_REL*/ if (window.SL && window.SL.V14Release && window.SL.V14Release.enhanceSwapModal) {
      window.SL.V14Release.enhanceSwapModal(_v14Pb, party.length, locked, function (r) {
        selPartyIdx = -1; selWagonIdx = -1;
        var _nm = (r && r.unit && r.unit.name) || "\u30e2\u30f3\u30b9\u30bf\u30fc";
        setStatus(_nm + " \u3092\u5916\u3057\u307e\u3057\u305f\uff08\u56f3\u9451\u767b\u9332\u306f\u6b8b\u308a\u307e\u3059\uff09");
        notifyGameChanged();
        renderModal();
      });
    }
  }

  function openModal() {
    if (isInBattle()) return;
    var wagonModal = document.getElementById("sl-wagon-modal");
    if (wagonModal && wagonModal.parentNode) {
      wagonModal.parentNode.removeChild(wagonModal);
    }
    injectStyle();
    selPartyIdx = -1;
    selWagonIdx = -1;
    var els = ensureModal();
    isOpen = true;
    renderModal();
    els.bd.classList.add("open");
    els.modal.classList.add("open");
  }

  function closeModal() {
    isOpen = false;
    selPartyIdx = -1;
    selWagonIdx = -1;
    var bd = document.getElementById("v13-pswap-backdrop");
    var modal = document.getElementById("v13-pswap-modal");
    if (bd) bd.classList.remove("open");
    if (modal) modal.classList.remove("open");
  }

  function ensureHudButton() {
    var btn = document.getElementById("v13-pswap-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "v13-pswap-btn";
      btn.title = "戦闘メンバーの入れ替え・並び替え（Pキー）";
      btn.textContent = "👥 編成";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (isOpen) closeModal();
        else openModal();
      });
    }
    var hintBtn = document.getElementById("v13-hint-btn");
    var hudStat = document.getElementById("hud-stat");
    var anchor = (hintBtn && hintBtn.parentElement && hudStat && hintBtn.parentElement === hudStat.parentElement)
      ? hintBtn
      : hudStat;

    if (anchor && anchor.parentElement) {
      if (btn.parentElement !== anchor.parentElement || btn.previousSibling !== anchor) {
        btn.classList.remove("v13-pswap-floating");
        btn.classList.add("v13-pswap-inline");
        if (anchor.nextSibling) anchor.parentElement.insertBefore(btn, anchor.nextSibling);
        else anchor.parentElement.appendChild(btn);
      }
    } else if (!btn.parentElement) {
      btn.classList.remove("v13-pswap-inline");
      btn.classList.add("v13-pswap-floating");
      document.body.appendChild(btn);
    }
    return btn;
  }

  function injectShortcuts() {
    if (isInBattle()) return;
    // MENU -> なかまタブにショートカットを追加
    var menu = document.getElementById("menu-overlay");
    var mTitle = document.getElementById("menu-title");
    var mBody = document.getElementById("menu-body");
    if (menu && mTitle && mBody && /なかま編成/.test(mTitle.textContent || "")) {
      var mcs = window.getComputedStyle(menu);
      if ((menu.classList.contains("open") || mcs.display !== "none") && !document.getElementById("v13-pswap-menu-launch")) {
        var b = document.createElement("button");
        b.type = "button";
        b.id = "v13-pswap-menu-launch";
        b.className = "v13-pswap-shortcut";
        b.textContent = "⇄ くわしく入替・並び替えを開く（▲▼／直接スワップ）";
        b.addEventListener("click", function (ev) {
          ev.preventDefault();
          openModal();
        });
        mBody.insertBefore(b, mBody.firstChild);
      }
    }
    // 馬車モーダルにもショートカットを追加
    var wm = document.getElementById("sl-wagon-modal");
    if (wm && !document.getElementById("v13-pswap-wagon-launch")) {
      var card = wm.querySelector(".sl-psz-card") || wm.firstElementChild;
      if (card) {
        var wb = document.createElement("button");
        wb.type = "button";
        wb.id = "v13-pswap-wagon-launch";
        wb.className = "v13-pswap-shortcut";
        wb.style.marginTop = "8px";
        wb.textContent = "⇄ 好きな仲間と直接入替・順番変更";
        wb.addEventListener("click", function (ev) {
          ev.preventDefault();
          openModal();
        });
        card.appendChild(wb);
      }
    }
  }

  function shouldHideButton() {
    var st = getState();
    if (!st || !st.mapId) return true;
    var hudLoc = document.getElementById("hud-loc");
    if (hudLoc && /タイトル/.test(hudLoc.textContent || "")) return true;
    var titleEl = document.querySelector("#title-screen, #title-overlay, #start-screen");
    if (titleEl) {
      var tcs = window.getComputedStyle(titleEl);
      if (titleEl.classList.contains("open") || (tcs.display !== "none" && titleEl.getBoundingClientRect().height > 120)) {
        return true;
      }
    }
    if (isInBattle()) return true;
    if (document.querySelector("[data-hq], #sl-mp-quiz-backdrop.open")) return true;
    return false;
  }

  function syncUi() {
    var btn = ensureHudButton();
    var hide = shouldHideButton();
    btn.classList.toggle("v13-pswap-hidden", hide);
    if (hide && isOpen) closeModal();
    if (!hide) injectShortcuts();
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var t = el.tagName;
    return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || !!el.isContentEditable;
  }

  function init() {
    injectStyle();
    ensureHudButton();
    syncUi();

    document.addEventListener("keydown", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (isTypingTarget(ev.target)) return;
      if (ev.key === "Escape" && isOpen) {
        ev.preventDefault();
        ev.stopPropagation();
        closeModal();
        return;
      }
      if ((ev.key === "p" || ev.key === "P") && !ev.repeat) {
        if (shouldHideButton()) return;
        var menu = document.getElementById("menu-overlay");
        if (menu && (menu.classList.contains("open") || window.getComputedStyle(menu).display !== "none")) return;
        var hint = document.getElementById("v13-hint-modal");
        if (hint && hint.classList.contains("open")) return;
        ev.preventDefault();
        if (isOpen) closeModal();
        else openModal();
      }
    }, true);

    setInterval(syncUi, 450);
  }

  window.SL.PartySwapUX = {
    version: "v13-party-swap-ux-1.0",
    open: openModal,
    close: closeModal,
    refresh: function () { if (isOpen) renderModal(); syncUi(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", syncUi);
})();
