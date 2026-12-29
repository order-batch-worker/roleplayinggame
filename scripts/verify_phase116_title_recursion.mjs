import fs from "fs";
import vm from "vm";
import assert from "assert";

function makeClassList(el) {
  const set = new Set();
  return {
    add(...cls) { cls.forEach(c => c && set.add(c)); el.className = [...set].join(" "); },
    remove(...cls) { cls.forEach(c => set.delete(c)); el.className = [...set].join(" "); },
    contains(c) { return set.has(c); },
    toggle(c, f) {
      const on = typeof f === "boolean" ? f : !set.has(c);
      if (on) set.add(c); else set.delete(c);
      el.className = [...set].join(" ");
      return on;
    }
  };
}

function serializeMockTree(n) {
  if (!n) return "";
  const t = String(n.tagName || "div").toLowerCase();
  const id = n.id ? ` id="${n.id}"` : "";
  const cls = n.className ? ` class="${n.className}"` : "";
  const body = n.children && n.children.length ? n.children.map(serializeMockTree).join("") : (n._html || n._text || "");
  return `<${t}${id}${cls}>${body}</${t}>`;
}

function makeDoc() {
  const byId = new Map();
  function serializeNode(n) {
    const t = String(n.tagName || "div").toLowerCase();
    const id = n.id ? ` id="${n.id}"` : "";
    const cls = n.className ? ` class="${n.className}"` : "";
    const body = n.children && n.children.length ? n.children.map(serializeNode).join("") : (n._html || n._text || "");
    return `<${t}${id}${cls}>${body}</${t}>`;
  }
  function createEl(tag, id) {
    let _id = id || "";
    const el = {
      tagName: String(tag || "div").toUpperCase(),
      className: "",
      style: {},
      children: [],
      parentNode: null,
      _html: "",
      _text: "",
      attrs: {},
      listeners: {},
      get id() { return _id; },
      set id(v) {
        if (_id && byId.get(_id) === el) byId.delete(_id);
        _id = String(v || "");
        if (_id) byId.set(_id, el);
      },
      get firstChild() { return this.children[0] || null; },
      get textContent() { return this.children.length ? this.children.map(c => c.textContent).join("") : (this._text || this._html.replace(/<[^>]+>/g, "")); },
      set textContent(v) { this.children.length = 0; this._text = String(v || ""); this._html = this._text; },
      get innerHTML() { return this.children.length ? this.children.map(serializeNode).join("") : this._html; },
      set innerHTML(v) { this.children.length = 0; this._html = String(v || ""); },
      get nextSibling() {
        if (!this.parentNode) return null;
        const i = this.parentNode.children.indexOf(this);
        return (i >= 0 && i + 1 < this.parentNode.children.length) ? this.parentNode.children[i + 1] : null;
      },
      get previousSibling() {
        if (!this.parentNode) return null;
        const i = this.parentNode.children.indexOf(this);
        return (i > 0) ? this.parentNode.children[i - 1] : null;
      },
      setAttribute(k, v) {
        this.attrs[k] = String(v);
        if (k === "id") this.id = v;
      },
      getAttribute(k) { return this.attrs[k] ?? null; },
      addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
      appendChild(child) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = this;
        this.children.push(child);
        if (child.id) byId.set(child.id, child);
        return child;
      },
      insertBefore(child, ref) {
        if (child.parentNode) child.parentNode.removeChild(child);
        child.parentNode = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx >= 0) this.children.splice(idx, 0, child);
        else this.children.push(child);
        if (child.id) byId.set(child.id, child);
        return child;
      },
      removeChild(child) {
        const idx = this.children.indexOf(child);
        if (idx >= 0) this.children.splice(idx, 1);
        child.parentNode = null;
        if (child.id && byId.get(child.id) === child) byId.delete(child.id);
        return child;
      },
      querySelector(sel) {
        if (sel === ".title-menu") return this.children.find(c => c.className.includes("title-menu")) || null;
        if (sel === ".v18-tp-lbl") return this.children.find(c => c.className.includes("v18-tp-lbl")) || (this._html.includes("v18-tp-lbl") ? { className: "v18-tp-lbl" } : null);
        if (sel.startsWith("#")) return byId.get(sel.slice(1)) || null;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === ".v18-onb-sec, .v18-onb-sub") return [];
        if (sel === "button") return this.children.filter(c => c.tagName === "BUTTON");
        return [];
      },
      getBoundingClientRect() { return { top: 0, bottom: 40, left: 0, right: 200, width: 200, height: 40 }; }
    };
    el.classList = makeClassList(el);
    if (_id) byId.set(_id, el);
    return el;
  }

  const head = createEl("head");
  const body = createEl("body");
  const overlay = createEl("div", "title-overlay");
  const menu = createEl("div");
  menu.classList.add("title-menu");
  overlay.appendChild(menu);
  body.appendChild(overlay);

  const seedBtns = [
    ["btn-new-game", "はじめから"],
    ["btn-continue", "つづきから 6件"],
    ["btn-title-island", "ほしぞらアイランド"],
    ["btn-title-megahub", "学習ゲーム館"],
    ["btn-title-minigames", "ミニゲーム広場"],
    ["btn-title-ency", "知恵の図鑑"],
    ["btn-title-gacha", "星ガチャ 108"],
    ["v18-title-transfer-btn", "データ引き継ぎ"]
  ];
  for (const [id, txt] of seedBtns) {
    const b = createEl("button", id);
    b.textContent = txt;
    menu.appendChild(b);
  }

  return {
    head,
    body,
    readyState: "complete",
    createElement: (tag) => createEl(tag),
    getElementById: (id) => byId.get(id) || null,
    querySelector: (sel) => {
      if (sel === ".title-menu") return menu;
      if (sel.startsWith("#")) return byId.get(sel.slice(1)) || null;
      return null;
    },
    querySelectorAll: () => [],
    addEventListener: () => {}
  };
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log("=== Phase 116 VM Verification: Title Menu Recursion Guard ===");

const doc = makeDoc();
const store = new Map();
const timers = [];
function flushTimers(limit = 30) {
  let n = 0;
  while (timers.length && n < limit) {
    const fn = timers.shift();
    if (typeof fn === "function") fn();
    n++;
  }
}

const sandbox = {
  window: null,
  document: doc,
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  },
  setTimeout: (fn) => { timers.push(fn); return timers.length; },
  clearTimeout: () => {},
  setInterval: () => 0,
  clearInterval: () => {},
  addEventListener: () => {},
  console,
  SL: {
    State: { countSavedSlots: () => 6, get: () => ({ party: [{ lv: 10 }] }) },
    UI: {},
    Engine: {}
  }
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

vm.runInContext(fs.readFileSync("v11_packs/v18_onboarding_ux.js", "utf8"), sandbox, { filename: "v18_onboarding_ux.js" });
flushTimers();

let origCalls = 0;
const rawOrg = sandbox.SL.V18OnboardingUX.organizeTitleMenu;
sandbox.SL.V18OnboardingUX.organizeTitleMenu = function () {
  origCalls++;
  if (origCalls > 50) throw new Error("Recursion runaway detected");
  return rawOrg.apply(this, arguments);
};

vm.runInContext(fs.readFileSync("v11_packs/v18_home_study_restore.js", "utf8"), sandbox, { filename: "v18_home_study_restore.js" });
flushTimers();

check("1. boot() & 遅延再同期後にフック完了し、RangeError / 無限再帰が発生しない", () => {
  assert.strictEqual(sandbox.SL.V18OnboardingUX._v18StudyHooked, true);
  assert.ok(origCalls >= 1 && origCalls <= 5, `unexpected origCalls=${origCalls}`);
});

check("2. organizeTitleMenu() を連続呼び出ししても再帰せず1回ずつ完了する", () => {
  const before = origCalls;
  sandbox.SL.V18OnboardingUX.organizeTitleMenu();
  sandbox.SL.V18OnboardingUX.organizeTitleMenu();
  assert.strictEqual(origCalls - before, 2);
});

check("3. btn-title-study が3x3タイルとして正しく生成・整形される", () => {
  const btn = doc.getElementById("btn-title-study");
  assert.ok(btn, "#btn-title-study exists");
  assert.ok(serializeMockTree(btn).includes("v18-tp-lbl"), "styled as 3x3 tile");
  assert.ok(serializeMockTree(btn).includes("家庭学習ノート"), "contains label");
  const menu = doc.querySelector(".title-menu");
  assert.strictEqual(menu.children.length, 9, "all 9 tiles arranged in 3x3 grid");
  assert.strictEqual(menu.children[2].id, "btn-title-study", "3rd tile is btn-title-study");
});

check("4. 整形済みの状態で ensureTitleStudyButton() を繰り返しても不要な再整形が走らない", () => {
  const before = origCalls;
  sandbox.SL.V18HomeStudyRestore.ensureTitleStudyButton();
  sandbox.SL.V18HomeStudyRestore.ensureTitleStudyButton();
  assert.strictEqual(origCalls, before, "no redundant organizeTitleMenu call");
});

check("5. btn-title-study 削除後に ensureTitleStudyButton() を呼ぶと自動再生成＆1回だけ再整形される", () => {
  const btn = doc.getElementById("btn-title-study");
  btn.parentNode.removeChild(btn);
  const before = origCalls;
  sandbox.SL.V18HomeStudyRestore.ensureTitleStudyButton();
  assert.strictEqual(origCalls - before, 1, "re-organized exactly once");
  assert.ok(serializeMockTree(doc.getElementById("btn-title-study")).includes("v18-tp-lbl"));
});

check("6. 管理ボタン (#v18-title-sheet-admin-btn) もタイトル画面に配置される", () => {
  const adm = doc.getElementById("v18-title-sheet-admin-btn");
  assert.ok(adm, "#v18-title-sheet-admin-btn exists");
});

console.log(`=== Phase 116 VM Verification PASSED (${passed}/6) ===`);
