#!/usr/bin/env node
"use strict";

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

function collectMockNodeSnapshot(node) {
  if (!node) return "";
  const attrVals = node.attrs ? Object.entries(node.attrs).map(([k, v]) => `${k}="${v}"`).join(" ") : "";
  return [
    String(node.id || ""),
    String(node.className || ""),
    attrVals,
    String(node._html || ""),
    String(node.textContent || node.nodeValue || ""),
    (node.children || []).map(collectMockNodeSnapshot).join(" ")
  ].join(" ");
}
function mkMockText(t) {
  const s = String(t == null ? "" : t);
  return { nodeType: 3, textContent: s, data: s, parentNode: null, children: [] };
}
function ensureMockEl(el) {
  if (!el || typeof el !== "object") return el;
  if (typeof el.setAttribute !== "function") {
    el.setAttribute = function (k, v) {
      this._attrs = this._attrs || {};
      this._attrs[k] = String(v);
      if (k === "id") this.id = String(v);
      if (k === "class") this.className = String(v);
    };
  }
  if (typeof el.getAttribute !== "function") {
    el.getAttribute = function (k) {
      return (this._attrs && Object.prototype.hasOwnProperty.call(this._attrs, k)) ? this._attrs[k] : null;
    };
  }
  if (typeof el.removeAttribute !== "function") {
    el.removeAttribute = function (k) {
      if (this._attrs) delete this._attrs[k];
    };
  }
  if (typeof el.addEventListener !== "function") el.addEventListener = function () {};
  if (typeof el.removeEventListener !== "function") el.removeEventListener = function () {};
  if (typeof el.remove !== "function") {
    el.remove = function () {
      if (this.parentNode && typeof this.parentNode.removeChild === "function") this.parentNode.removeChild(this);
    };
  }
  if (!el.style) el.style = {};
  if (!el.dataset) el.dataset = {};
  if (!el.classList) el.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
  return el;
}


const ROOT_DIR = process.cwd();
const PACK_DIR = path.join(ROOT_DIR, "v11_packs");
const RESULTS = [];

function recordResult(name, ok, detail) {
  RESULTS.push({ name, ok: !!ok, detail: String(detail || "") });
  const mark = ok ? "PASS" : "FAIL";
  console.log(`[${mark}] ${name}${detail ? " — " + detail : ""}`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "Assertion failed");
}

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function createMockEnv() {
  const timers = new Set();
  const safeSetTimeout = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      try { fn(); } catch (_) { void _; }
    }, ms);
    if (typeof t.unref === "function") t.unref();
    timers.add(t);
    return t;
  };
  const safeClearTimeout = (t) => {
    timers.delete(t);
    clearTimeout(t);
  };

  const lsStore = new Map();
  const localStorage = {
    get length() { return lsStore.size; },
    key(i) { return Array.from(lsStore.keys())[i] ?? null; },
    getItem(k) { return lsStore.has(String(k)) ? lsStore.get(String(k)) : null; },
    setItem(k, v) { lsStore.set(String(k), String(v)); },
    removeItem(k) { lsStore.delete(String(k)); },
    clear() { lsStore.clear(); }
  };

  const idbStore = new Map();
  const indexedDB = {
    open() {
      const req = { onupgradeneeded: null, onsuccess: null, onerror: null, result: null };
      const db = {
        objectStoreNames: { contains: () => true },
        createObjectStore() {},
        close() {},
        transaction() {
          const tx = { oncomplete: null, onerror: null };
          tx.objectStore = () => ({
            clear() { idbStore.clear(); },
            put(val, key) { idbStore.set(String(key), val); },
            openCursor() {
              const creq = { onsuccess: null, onerror: null };
              const entries = Array.from(idbStore.entries());
              let idx = 0;
              const step = () => {
                if (idx < entries.length) {
                  const [k, v] = entries[idx++];
                  creq.onsuccess && creq.onsuccess({ target: { result: { key: k, value: v, continue: step } } });
                } else {
                  creq.onsuccess && creq.onsuccess({ target: { result: null } });
                }
              };
              Promise.resolve().then(step);
              return creq;
            }
          });
          Promise.resolve().then(() => { tx.oncomplete && tx.oncomplete(); });
          return tx;
        }
      };
      req.result = db;
      Promise.resolve().then(() => { req.onsuccess && req.onsuccess(); });
      return req;
    }
  };

  function makeClassList(el) {
    return {
      add(...cls) {
        const set = new Set((el.className || "").split(/\s+/).filter(Boolean));
        cls.forEach(c => set.add(c));
        el.className = Array.from(set).join(" ");
      },
      remove(...cls) {
        const set = new Set((el.className || "").split(/\s+/).filter(Boolean));
        cls.forEach(c => set.delete(c));
        el.className = Array.from(set).join(" ");
      },
      contains(c) {
        return (el.className || "").split(/\s+/).includes(c);
      }
    };
  }

  function matchesSimple(el, part) {
    if (!el || el.nodeType === 3 || !el.classList || !part) return false;
    let rest = part.trim();
    const attrM = rest.match(/\[([^\]=]+)(?:="([^"]*)")?\]/);
    if (attrM) {
      const val = el.getAttribute(attrM[1]);
      if (attrM[2] !== undefined) {
        if (val !== attrM[2]) return false;
      } else if (val === null) {
        return false;
      }
      rest = rest.replace(attrM[0], "");
    }
    const idM = rest.match(/#([a-zA-Z0-9_-]+)/);
    if (idM) {
      if (el.id !== idM[1]) return false;
      rest = rest.replace(idM[0], "");
    }
    const clsMatches = [...rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map(m => m[1]);
    for (const c of clsMatches) {
      if (!el.classList.contains(c)) return false;
      rest = rest.replace("." + c, "");
    }
    if (rest && rest !== "*") {
      if ((el.tagName || "").toLowerCase() !== rest.toLowerCase()) return false;
    }
    return true;
  }

  function matchesSelector(el, selector) {
    const parts = selector.trim().split(/\s+/);
    if (!matchesSimple(el, parts[parts.length - 1])) return false;
    let cur = el.parentNode;
    for (let i = parts.length - 2; i >= 0; i--) {
      let found = false;
      while (cur) {
        if (matchesSimple(cur, parts[i])) { found = true; cur = cur.parentNode; break; }
        cur = cur.parentNode;
      }
      if (!found) return false;
    }
    return true;
  }

  function createEl(tag) {
    const el = {
      tagName: String(tag || "div").toUpperCase(),
      id: "",
      className: "",
      style: { setProperty() {}, removeProperty() {} },
      textContent: "",
      value: "",
      checked: false,
      disabled: false,
      children: [],
      parentNode: null,
      attributes: new Map(),
      listeners: new Map(),
      _innerHTML: "",
      get innerHTML() { return this._innerHTML; },
      set innerHTML(v) {
        this._innerHTML = String(v || "");
        this.children = [];
      },
      get parentElement() { return this.parentNode; },
      get nextSibling() {
        if (!this.parentNode) return null;
        const idx = this.parentNode.children.indexOf(this);
        return idx >= 0 ? (this.parentNode.children[idx + 1] || null) : null;
      },
      setAttribute(k, v) {
        this.attributes.set(String(k), String(v));
        if (k === "id") this.id = String(v);
        if (k === "class") this.className = String(v);
      },
      getAttribute(k) {
        if (k === "id" && this.id) return this.id;
        if (k === "class" && this.className) return this.className;
        return this.attributes.has(String(k)) ? this.attributes.get(String(k)) : null;
      },
      appendChild(child) {
        if (child.parentNode) child.remove();
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        if (child.parentNode) child.remove();
        child.parentNode = this;
        const idx = ref ? this.children.indexOf(ref) : -1;
        if (idx >= 0) this.children.splice(idx, 0, child);
        else this.children.push(child);
        return child;
      },
      remove() {
        if (!this.parentNode) return;
        const idx = this.parentNode.children.indexOf(this);
        if (idx >= 0) this.parentNode.children.splice(idx, 1);
        this.parentNode = null;
      },
      addEventListener(type, fn) {
        if (!this.listeners.has(type)) this.listeners.set(type, []);
        this.listeners.get(type).push(fn);
      },
      removeEventListener(type, fn) {
        const arr = this.listeners.get(type);
        if (!arr) return;
        const i = arr.indexOf(fn);
        if (i >= 0) arr.splice(i, 1);
      },
      dispatchEvent(ev) {
        const arr = this.listeners.get(ev.type) || [];
        arr.forEach(fn => fn(ev));
      },
      click() { this.dispatchEvent({ type: "click", target: this }); },
      focus() { document.activeElement = this; },
      blur() { if (document.activeElement === this) document.activeElement = document.body; },
      closest(sel) {
        let cur = this;
        while (cur) {
          if (matchesSelector(cur, sel)) return cur;
          cur = cur.parentNode;
        }
        return null;
      },
      querySelectorAll(sel) {
        const out = [];
        const walk = (node) => {
          for (const ch of (node.children || [])) {
            if (matchesSelector(ch, sel)) out.push(ch);
            walk(ch);
          }
        };
        walk(this);
        return out;
      },
      querySelector(sel) {
        return this.querySelectorAll(sel)[0] || null;
      }
    };
    el.classList = makeClassList(el);
    return el;
  }

  const documentListeners = new Map();
  const docEl = createEl("html");
  const head = createEl("head");
  const body = createEl("body");
  docEl.appendChild(head);
  docEl.appendChild(body);

  const document = {
    readyState: "complete",
    hidden: false,
    visibilityState: "visible",
    documentElement: docEl,
    head,
    body,
    activeElement: body,
    createElement: (t) => ensureMockEl(createEl(t)),
    createTextNode: mkMockText,
    getElementById(id) { return docEl.querySelector("#" + id); },
    querySelector(sel) { return docEl.querySelector(sel); },
    querySelectorAll(sel) { return docEl.querySelectorAll(sel); },
    addEventListener(type, fn) {
      if (!documentListeners.has(type)) documentListeners.set(type, []);
      documentListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = documentListeners.get(type);
      if (!arr) return;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    },
    dispatchEvent(ev) {
      const arr = documentListeners.get(ev.type) || [];
      arr.forEach(fn => fn(ev));
    }
  };

  let ttsCancelCount = 0;
  const speechSynthesis = {
    speaking: false,
    pending: false,
    cancel() { ttsCancelCount++; this.speaking = false; },
    speak() { this.speaking = true; },
    getVoices() { return []; }
  };

  const winListeners = new Map();
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    RegExp,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    Error,
    TypeError,
    Map,
    Set,
    isFinite,
    isNaN,
    parseInt,
    parseFloat,
    encodeURIComponent,
    decodeURIComponent,
    setTimeout: safeSetTimeout,
    clearTimeout: safeClearTimeout,
    setInterval() { return 0; },
    clearInterval() {},
    requestAnimationFrame(cb) { return safeSetTimeout(cb, 0); },
    cancelAnimationFrame(id) { safeClearTimeout(id); },
    performance: { now: () => Date.now() },
    localStorage,
    indexedDB,
    document,
    speechSynthesis,
    navigator: { userAgent: "NodeVM-Regression", clipboard: { writeText: async () => true } },
    location: { href: "https://example.local/index.html", protocol: "https:", reload() {} },
    Blob: class MockBlob { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type; } },
    URL: { createObjectURL: () => "blob:mock", revokeObjectURL: () => {} },
    MutationObserver: class MockMO { observe() {} disconnect() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    visualViewport: { height: 900, width: 1280, addEventListener() {}, removeEventListener() {} },
    innerHeight: 900,
    innerWidth: 1280,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    removeEventListener() {},
    dispatchEvent(ev) {
      const arr = winListeners.get(ev.type) || [];
      arr.forEach(fn => fn(ev));
    },
    SL: {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  const ctx = vm.createContext(sandbox);
  return {
    ctx,
    sandbox,
    localStorage,
    idbStore,
    document,
    getTtsCancelCount: () => ttsCancelCount,
    cleanup() {
      for (const t of timers) clearTimeout(t);
      timers.clear();
    },
    loadScript(relPath) {
      const code = fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
      vm.runInContext(code, ctx, { filename: relPath });
    }
  };
}

async function main() {
  console.log("=== Phase 47 Cross-Mode Regression & Bundle Verification ===");

  /* 1. 2HTML Sync & Offline Bundle Integrity */
  try {
    const idxHash = sha256File(path.join(ROOT_DIR, "index.html"));
    const v12Hash = sha256File(path.join(ROOT_DIR, "star_lineage_edu_original-v12.html"));
    assert(idxHash === v12Hash, `2HTML mismatch: index=${idxHash} v12=${v12Hash}`);

    const offPath = path.join(ROOT_DIR, "star_lineage_school_offline.html");
    assert(fs.existsSync(offPath), "star_lineage_school_offline.html missing");
    const offHtml = fs.readFileSync(offPath, "utf8");
    const remainSrcs = [...offHtml.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi)];
    assert(remainSrcs.length === 0, `Offline HTML has ${remainSrcs.length} external script srcs`);
    assert(offHtml.includes("_isSchoolOfflineBundle = true"), "Offline flag missing");
    assert(offHtml.includes("v18_phase43_sync_analytics_perf_pro.js"), "Phase 43 module missing from offline bundle");
  assert(offHtml.includes("v18_phase44_portfolio_class_perf_pro.js"), "Phase 44 module missing from offline bundle");

    recordResult("1. 2HTML同期 & オフライン版整合性", true, `SHA=${idxHash.slice(0, 12)} / offline=${(offHtml.length / 1024 / 1024).toFixed(2)} MB`);
  } catch (e) {
    recordResult("1. 2HTML同期 & オフライン版整合性", false, e.message);
  }

  /* 2. All JS Syntax + No Literal Close-Body + Safety Scan */
  try {
    const jsFiles = fs.readdirSync(PACK_DIR).filter(f => f.endsWith(".js")).sort();
    const closeBodyRe = new RegExp("<\\/" + "body>", "i");
    const safetyRe = new RegExp(
      "(\u30c9\u30e9\u30b4\u30f3\u30af\u30a8\u30b9\u30c8|\u30dd\u30b1\u30e2\u30f3|\u30de\u30ea\u30aa|\u30bc\u30eb\u30c0|\u6b7b\u306d|\u6bba\u3059)"
    );
    let checked = 0;

    for (const f of jsFiles) {
      const full = path.join(PACK_DIR, f);
      const code = fs.readFileSync(full, "utf8");
      new vm.Script(code, { filename: `v11_packs/${f}` });
      assert(!closeBodyRe.test(code), `Literal close-body tag found in v11_packs/${f}`);
      if (/^v18_phase4[3-6]_/.test(f) || f === "v18_full_save_transfer.js") {
        assert(!safetyRe.test(code), `Safety/IP keyword found in v11_packs/${f}`);
      }
      checked++;
    }
    new vm.Script(fs.readFileSync(path.join(ROOT_DIR, "build_school_offline.js"), "utf8"), { filename: "build_school_offline.js" });
    recordResult("2. 全JS構文・close-body禁止・安全性検査", true, `${checked} pack files + build_school_offline.js OK`);
  } catch (e) {
    recordResult("2. 全JS構文・close-body禁止・安全性検査", false, e.message);
  }

  /* 3. Suite A: Full Save Transfer Deep-Merge (Online <-> Offline) */
  {
    const env = createMockEnv();
    try {
      env.loadScript("v11_packs/v18_full_save_transfer.js");
      env.loadScript("v11_packs/v18_phase43_sync_analytics_perf_pro.js");

      env.localStorage.setItem("sl_v18_inquiry_sync_v1", JSON.stringify({
        claimed: { m_l2: { at: 1000 } },
        unlockedTitles: ["🌱 構造化のめばえ"],
        equippedTitle: "🌱 構造化のめばえ",
        unlockedDecos: [{ id: "deco_l2", icon: "🌱", name: "めばえの鉢", at: 1000 }],
        seedUses: 2,
        updatedAt: 1000
      }));
      env.localStorage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
        { id: "rec_1", createdAt: "2026-12-10T09:00:00Z", subject: "算数", unit: "比例と反比例", name: "星野あかり", attainmentLevel: "L2", points: 62, s1: 18, s2: 15, s3: 14, s4: 15, sheetSent: true, teacherMemo: "式と表を対応づけられた" },
        { id: "rec_2", createdAt: "2026-12-11T09:00:00Z", subject: "理科", unit: "水溶液の性質", name: "星野あかり", attainmentLevel: "L2", points: 65, s1: 17, s2: 16, s3: 16, s4: 16 }
      ]));
      env.localStorage.setItem("sl_v18_study_growth_hist_v1", JSON.stringify({
        "算数": { points: 62, attainmentLevel: "L2", at: 1000 },
        "国語": { points: 70, attainmentLevel: "L3", at: 1500 }
      }));

      const incomingPayload = {
        format: "hoshivatari_full_backup_v1",
        exportedAt: "2026-12-18T00:00:00Z",
        source: "online<script>",
        indexedDB: { dbName: "StarLineageSaveDB_v4", storeName: "kv", entries: { slot1: { lv: 15 } } },
        localStorage: {
          sl_v18_inquiry_sync_v1: JSON.stringify({
            claimed: { m_l3: { at: 2000 } },
            unlockedTitles: ["🔭 探究の旅人"],
            equippedTitle: "🔭 探究の旅人",
            unlockedDecos: [{ id: "deco_l3", icon: "🔭", name: "天体望遠鏡", at: 2000 }],
            seedUses: 5,
            updatedAt: 2000
          }),
          sl_v18_study_portfolio_v1: JSON.stringify([
            { id: "rec_1", createdAt: "2026-12-10T09:00:00Z", subject: "算数", unit: "比例と反比例", name: "星野あかり", attainmentLevel: "L2", points: 62, s1: 18, s2: 15, s3: 14, s4: 15, sheetSent: false },
            { id: "rec_3", createdAt: "2026-12-15T09:00:00Z", subject: "算数", unit: "比例と反比例", name: "星野あかり", attainmentLevel: "L4", points: 92, s1: 24, s2: 23, s3: 22, s4: 23 }
          ]),
          sl_v18_study_growth_hist_v1: JSON.stringify({
            "算数": { points: 92, attainmentLevel: "L4", at: 3000 },
            "社会": { points: 80, attainmentLevel: "L3", at: 2500 }
          })
        }
      };

      const summary = env.sandbox.SL.V18SaveTransfer.summarizePayload(incomingPayload);
      assert(summary.details.portfolioCount === 2, "Summary portfolioCount mismatch");
      assert(summary.details.bestLevel === "L4", "Summary bestLevel mismatch");
      assert(summary.details.inquiryClaimedCount === 1 && summary.details.inquiryTitlesCount === 1 && summary.details.inquiryDecosCount === 1, "Summary inquiry counts mismatch");
      assert(summary.details.growthSubjectsCount === 2, "Summary growthSubjectsCount mismatch");
      assert(!summary.source.includes("<script>"), "Summary source was not HTML-escaped");

      const res = await env.sandbox.SL.V18SaveTransfer.applyImport(incomingPayload, "merge", false);
      assert(res && res.ok, "Merge import failed");

      const mergedSync = JSON.parse(env.localStorage.getItem("sl_v18_inquiry_sync_v1"));
      assert(mergedSync.claimed.m_l2 && mergedSync.claimed.m_l3, "Inquiry claimed missions lost during merge");
      assert(mergedSync.unlockedTitles.length === 2, "Unlocked titles not unioned");
      assert(mergedSync.unlockedDecos.length === 2, "Unlocked decos not unioned");
      assert(mergedSync.equippedTitle === "🔭 探究の旅人", "Newer equippedTitle should win");
      assert(mergedSync.seedUses === 5, "seedUses max not preserved");

      const mergedPf = JSON.parse(env.localStorage.getItem("sl_v18_study_portfolio_v1"));
      assert(mergedPf.length === 3, `Expected 3 deduplicated portfolio records, got ${mergedPf.length}`);
      const rec1 = mergedPf.find(r => r.id === "rec_1");
      assert(rec1 && rec1.sheetSent === true && rec1.teacherMemo === "式と表を対応づけられた", "Existing sheetSent/teacherMemo lost on dedup");

      const mergedGh = JSON.parse(env.localStorage.getItem("sl_v18_study_growth_hist_v1"));
      assert(mergedGh["算数"].points === 92 && mergedGh["国語"].points === 70 && mergedGh["社会"].points === 80, "Growth history merge failed");

      await env.sandbox.SL.V18SaveTransfer.applyImport({
        format: "hoshivatari_full_backup_v1",
        indexedDB: { entries: {} },
        localStorage: { sl_only_new: "1" }
      }, "overwrite", false);
      assert(env.localStorage.getItem("sl_v18_inquiry_sync_v1") === null && env.localStorage.getItem("sl_only_new") === "1", "Overwrite mode failed");

      recordResult("3. Suite A: 一括セーブ移行ディープマージ＆プレビュー", true, "Inquiry/Portfolio/Growth merge + XSS escape + overwrite OK");
    } catch (e) {
      recordResult("3. Suite A: 一括セーブ移行ディープマージ＆プレビュー", false, e.message);
    } finally {
      env.cleanup();
    }
  }

  /* 4. Suite B: Phase 41 Inquiry Sync Integrity */
  {
    const env = createMockEnv();
    try {
      env.sandbox.SL.StudySynergy = { getRpgRewardMult: () => ({ expMult: 1, goldMult: 1 }) };
      env.localStorage.setItem("sl_v18_inquiry_sync_v1", JSON.stringify({
        claimed: { m_l2: { at: 1000 }, m_l3: { at: 2000 } },
        unlockedTitles: ["🌱 構造化のめばえ", "🔭 探究の旅人"],
        equippedTitle: "🌱 構造化のめばえ",
        unlockedDecos: [{ id: "d1", icon: "🌱", name: "めばえ", at: 1000 }],
        seedUses: 3
      }));
      env.loadScript("v11_packs/v18_study_rpg_island_sync.js");

      const syncApi = env.sandbox.SL.V18StudyRpgIslandSync;
      assert(syncApi && Array.isArray(syncApi.MISSIONS) && syncApi.MISSIONS.length === 8, "Phase 41 MISSIONS count mismatch");
      const eqOk = syncApi.equipTitle("🔭 探究の旅人");
      assert(eqOk === true, "equipTitle failed");
      const stAfter = syncApi.loadStore();
      assert(stAfter.equippedTitle === "🔭 探究の旅人", "Equipped title did not persist");

      recordResult("4. Suite B: Phase 41 探究連動モジュール整合性", true, "8 missions + title equip persistence OK");
    } catch (e) {
      recordResult("4. Suite B: Phase 41 探究連動モジュール整合性", false, e.message);
    } finally {
      env.cleanup();
    }
  }

  /* 5. Suite C: Teacher Analytics Progression + BOM CSV + Auth Guard */
  {
    const env = createMockEnv();
    try {
      let unlocked = false;
      env.sandbox.SL.V18HomeStudyRestore = { isSheetTabUnlocked: () => unlocked };

      const sampleRecords = [
        { id: "a1", createdAt: "2026-12-01T10:00:00Z", date: "2026/12/01", school: "久米南中", grade: "2", cls: "1", num: "1", name: "星野あかり", subject: "数学", unit: "多角形の内角の和", attainmentLevel: "L1", points: 45, s1: 12, s2: 10, s3: 11, s4: 12 },
        { id: "a2", createdAt: "2026-12-08T10:00:00Z", date: "2026/12/08", school: "久米南中", grade: "2", cls: "1", num: "1", name: "星野あかり", subject: "数学", unit: "多角形の内角の和", attainmentLevel: "L4", points: 91, s1: 23, s2: 24, s3: 22, s4: 22 },
        { id: "b1", createdAt: "2026-12-09T10:00:00Z", date: "2026/12/09", school: "久米南中", grade: "2", cls: "1", num: "2", name: "空見はると", subject: "理科", unit: "電流と磁界", attainmentLevel: "L3", points: 78, s1: 20, s2: 19, s3: 19, s4: 20 }
      ];
      env.localStorage.setItem("sl_v18_study_portfolio_v1", JSON.stringify(sampleRecords));

      env.loadScript("v11_packs/v18_study_print_karte_pro.js");
      env.loadScript("v11_packs/v18_phase43_sync_analytics_perf_pro.js");

      const p43 = env.sandbox.SL.V18Phase43Pro;
      const an = p43.analyzeProgression(sampleRecords, { subject: "ALL" });
      assert(an.totalCount === 3, "Progression totalCount mismatch");
      const mathRow = an.bySubject.find(r => r.subject === "数学");
      assert(mathRow && mathRow.firstLevel === "L1" && mathRow.latestLevel === "L4" && mathRow.deltaPoints === 46 && mathRow.deltaLevel === 3, "Math progression delta mismatch");

      const csvProg = p43.buildProgressionCsv(sampleRecords, { subject: "ALL" });
      assert(csvProg.charCodeAt(0) === 0xFEFF && csvProg.includes("多角形の内角の和") && csvProg.includes("46"), "Progression BOM CSV invalid");

      const csvShoken = p43.buildShokenSummaryCsv(sampleRecords, { style: "keigo", length: "standard" });
      assert(csvShoken.charCodeAt(0) === 0xFEFF && csvShoken.includes("星野あかり") && csvShoken.includes("空見はると"), "Shoken summary BOM CSV invalid");

      const sumHtml = p43.wrapStandaloneSummaryHtml("推移サマリー", p43.buildProgressionSummaryHtml(sampleRecords, {}), false);
      assert(sumHtml.includes("多角形の内角の和") && sumHtml.includes("教科別・単元別 到達推移サマリー"), "Summary A4 HTML generation failed");

      const modal = env.document.createElement("div");
      modal.id = "v14-study-park-modal";
      const tabs = env.document.createElement("div");
      tabs.className = "v14-pk-tabs";
      const tab = env.document.createElement("button");
      tab.className = "v14-pk-tab active";
      tab.setAttribute("data-tab", "sheet");
      tab.textContent = "教員シート";
      tabs.appendChild(tab);
      const body = env.document.createElement("div");
      body.className = "v14-pk-body";
      const kartePanel = env.document.createElement("div");
      kartePanel.id = "v18-p40-teacher-karte-panel";
      body.appendChild(kartePanel);
      modal.appendChild(tabs);
      modal.appendChild(body);
      env.document.body.appendChild(modal);

      unlocked = false;
      p43.syncNow(true);
      assert(!env.document.getElementById("v18-p43-teacher-analytics-panel"), "Teacher panel leaked while locked!");

      unlocked = true;
      p43.syncNow(true);
      assert(!!env.document.getElementById("v18-p43-teacher-analytics-panel"), "Teacher panel did not mount when unlocked");

      unlocked = false;
      p43.syncNow(true);
      assert(!env.document.getElementById("v18-p43-teacher-analytics-panel"), "Teacher panel did not cleanup after lock");

      recordResult("5. Suite C: 教員推移分析・BOM付CSV・A4印刷・認証ガード", true, "Delta +46 / L1->L4 / BOM CSV / Lock-Unlock-Cleanup OK");
    } catch (e) {
      recordResult("5. Suite C: 教員推移分析・BOM付CSV・A4印刷・認証ガード", false, e.message);
    } finally {
      env.cleanup();
    }
  }

  /* 6. Suite D: Phase 42 Quality Polish (TTS Stop on Hidden + Escape Safety) */
  {
    const env = createMockEnv();
    try {
      env.loadScript("v11_packs/v18_quality_polish_pro.js");
      env.sandbox.speechSynthesis.speaking = true;
      env.document.hidden = true;
      env.document.visibilityState = "hidden";
      env.document.dispatchEvent({ type: "visibilitychange" });
      assert(env.getTtsCancelCount() >= 1, "TTS was not canceled on visibilitychange(hidden)");

      const inp = env.document.createElement("input");
      env.document.body.appendChild(inp);
      inp.focus();
      env.document.dispatchEvent({ type: "keydown", key: "Escape", target: inp, preventDefault() {} });

      recordResult("6. Suite D: Phase 42 品質底上げ(TTS自動停止＆Escape安全)", true, `ttsCancel=${env.getTtsCancelCount()}`);
    } catch (e) {
      recordResult("6. Suite D: Phase 42 品質底上げ(TTS自動停止＆Escape安全)", false, e.message);
    } finally {
      env.cleanup();
    }
  }

  /* 7. Suite E: Runtime Perf Diagnostics */
  {
    const env = createMockEnv();
    try {
      env.sandbox.SL._isSchoolOfflineBundle = true;
      env.sandbox.SL._bootPerfStart = Date.now() - 42;
      env.sandbox.SL.V11Loader = { getProgress: () => ({ loaded: 35, total: 35 }), isReady: () => true };
      env.loadScript("v11_packs/v18_full_save_transfer.js");
      env.loadScript("v11_packs/v18_phase43_sync_analytics_perf_pro.js");

      const rep = env.sandbox.SL.V18PerfDiagnostics.getReport();
      assert(rep.isOfflineBundle === true, "isOfflineBundle flag mismatch");
      assert(rep.loader.loaded === 35 && rep.loader.total === 35 && rep.loader.ready === true, "Loader progress mismatch");
      assert(rep.modules.saveTransfer === true && rep.modules.phase43 === true, "Module status mismatch");
      assert(typeof rep.storage.approxKB === "number" && rep.domNodes >= 2, "Storage/DOM diagnostics invalid");

      recordResult("7. Suite E: 実行時パフォーマンス＆稼働診断", true, `boot=${rep.bootElapsedMs}ms / pack=${rep.loader.loaded}/${rep.loader.total} / dom=${rep.domNodes}`);
    } catch (e) {
      recordResult("7. Suite E: 実行時パフォーマンス＆稼働診断", false, e.message);
    } finally {
      env.cleanup();
    }
  }

  const failed = RESULTS.filter(r => !r.ok);

/* === Phase 44 Suites F / G / H === */
function createPhase44VmEnv() {
  const store = new Map();
  const localStorage = {
    get length() { return store.size; },
    key(i) { return Array.from(store.keys())[i] ?? null; },
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(String(k), String(v)); },
    removeItem(k) { store.delete(String(k)); },
    clear() { store.clear(); }
  };

  const listeners = new Map();
  function makeClassList(el) {
    const set = new Set();
    return {
      add(...cs) { cs.forEach(c => set.add(c)); el._classes = set; },
      remove(...cs) { cs.forEach(c => set.delete(c)); el._classes = set; },
      contains(c) { return set.has(c); }
    };
  }
  function makeEl(tag, id) {
    const el = {
      tagName: String(tag || "div").toUpperCase(),
      id: id || "",
      style: {},
      children: [],
      parentNode: null,
      _html: "",
      _text: "",
      attrs: {},
      className: "",
      value: "",
      checked: false,
      hidden: false,
      get innerHTML() { return this._html; },
      set innerHTML(v) { this._html = String(v || ""); },
      get textContent() { return this._text; },
      set textContent(v) { this._text = String(v || ""); },
      appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        if (child.id) byId.set(child.id, child);
        return child;
      },
      remove() {
        if (this.id) byId.delete(this.id);
        if (this.parentNode) {
          this.parentNode.children = this.parentNode.children.filter(c => c !== this);
        }
      },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] ?? null; },
      addEventListener() {},
      querySelector(sel) {
        if (sel && sel.startsWith("#")) return byId.get(sel.slice(1)) || null;
        return null;
      },
      querySelectorAll() { return []; }
    };
    el.classList = makeClassList(el);
    if (el.id) byId.set(el.id, el);
    return el;
  }

  const byId = new Map();
  const head = makeEl("head");
  const body = makeEl("body");
  const pfRoot = makeEl("div", "v18-p39-portfolio-root");
  const tcDash = makeEl("div", "v18-p39-teacher-dashboard");
  body.appendChild(pfRoot);
  body.appendChild(tcDash);

  const document = {
    readyState: "complete",
    hidden: false,
    head,
    body,
    createElement: (tag) => ensureMockEl(makeEl(tag)),
    createTextNode: mkMockText,
    getElementById: (id) => byId.get(id) || null,
    querySelector: (sel) => (sel && sel.startsWith("#") ? byId.get(sel.slice(1)) || null : null),
    querySelectorAll: (sel) => {
      if (sel === "canvas") return [makeEl("canvas"), makeEl("canvas")];
      return [body, pfRoot, tcDash];
    },
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    dispatch: (ev, payload) => {
      (listeners.get(ev) || []).forEach(fn => fn(payload || {}));
    }
  };

  let fakeNow = 1000;
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Promise,
    Set,
    Map,
    Array,
    Object,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    setTimeout: () => 0,
    clearTimeout: () => {},
    performance: { now: () => fakeNow },
    navigator: { deviceMemory: 4, hardwareConcurrency: 4 },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    localStorage,
    document,
    SL: {
      _v18TeacherUnlocked: false,
      V18PerfDiagnostics: {
        collect: () => ({ bootMs: 38, domNodes: 3, packs: { loaded: 35, total: 35 } })
      }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.addEventListener = () => {};
  sandbox.print = () => { sandbox._printed = (sandbox._printed || 0) + 1; };

  const ctx = vm.createContext(sandbox);
  const modPath = path.join(process.cwd(), "v11_packs/v18_phase44_portfolio_class_perf_pro.js");
  vm.runInContext(fs.readFileSync(modPath, "utf8"), ctx, { filename: modPath });

  return {
    sandbox,
    localStorage,
    document,
    setNow: (ms) => { fakeNow = ms; },
    p44: sandbox.SL.V18Phase44Pro
  };
}

/* 8. Suite F: Phase 44 児童生徒向け探究ポートフォリオ＆成長可視化・A4出力 */
try {
  const e = createPhase44VmEnv();
  e.localStorage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
    { ts: Date.parse("2026-11-01"), subject: "算数", unit: "比例と反比例", level: "L1", score: 42, reflection: "表を書いた <script>alert(1)</script>", inquirySeed: "グラフが直線になる理由は？" },
    { ts: Date.parse("2026-11-15"), subject: "算数", unit: "比例と反比例", level: "L4", score: 92, reflection: "変化の割合を式とグラフでつなげて説明できた。", inquirySeed: "身の回りの反比例を探したい" },
    { ts: Date.parse("2026-11-20"), subject: "理科", unit: "てこのはたらき", level: "L3", score: 78, reflection: "支点からの距離と重さの関係を実験で確かめた。" }
  ]));
  e.localStorage.setItem("sl_v18_inquiry_sync_v1", JSON.stringify({
    claimed: { m1: true, m2: true },
    titles: ["問いの開拓者"],
    decos: ["ほしぞら望遠鏡"]
  }));
  e.p44.savePrefs({ nextGoal: "根拠を2つ以上ならべて説明する！<img src=x onerror=alert(1)>", furigana: true });

  const model = e.p44.buildStudentJourneyModel();
  assert(model.totalRecords === 3, "Journey totalRecords mismatch");
  assert(model.bestLevel === "L4", "Journey bestLevel mismatch");
  assert(model.overallGrowthDelta === 36, "Journey overallGrowthDelta mismatch: " + model.overallGrowthDelta);
  assert(model.subjects.length === 2, "Journey subjects length mismatch");
  assert(model.sync.claimedCount === 2 && model.sync.titles.length === 1, "Journey sync mismatch");

  const printHtml = e.p44.buildStudentJourneyPrintHtml(model, { furigana: true });
  assert(printHtml.includes("<svg") && printHtml.includes("<ruby>"), "Print HTML missing SVG or ruby furigana");
  assert(!printHtml.includes("<script>") && !printHtml.includes("<img src=x"), "Print HTML XSS escape failed");

  assert(e.p44.renderStudentJourneyPanel() === true, "Student panel mount failed");
  const panelEl = e.document.getElementById("v18-p44-student-journey-panel");
  const collectText44 = (n) => !n ? "" : String(n.textContent || n.nodeValue || "") + (n.children || []).map(collectText44).join("");
  assert(panelEl && (collectMockNodeSnapshot(panelEl).includes("わたしの探究の歩み") || collectText44(panelEl).includes("わたしの探究の歩み")), "Student panel content missing");

  recordResult("8. Suite F: Phase 44 児童生徒探究ポートフォリオ＆A4可視化", true, "L1->L4 growth + SVG/ruby A4 + XSS escape + DOM mount OK");
} catch (err) {
  recordResult("8. Suite F: Phase 44 児童生徒探究ポートフォリオ＆A4可視化", false, err.message);
}

/* 9. Suite G: Phase 44 認証済み教員・複数人一括集約＆匿名分析＆ガード */
try {
  const e = createPhase44VmEnv();
  const blocked = e.p44.ingestClassFileEntries([{ name: "s1.json", text: "[]" }]);
  assert(blocked.ok === false && blocked.error === "teacher_locked", "Locked teacher should block ingest");
  assert(e.p44.renderClassAggregatorPanel() === false, "Locked teacher should not mount panel");

  e.sandbox.SL._v18TeacherUnlocked = true;
  const file1SaveTransfer = JSON.stringify({
    meta: { studentName: "山田花子" },
    localStorage: {
      sl_v18_study_portfolio_v1: JSON.stringify([
        { ts: Date.parse("2026-12-01"), student: "山田花子", subject: "算数", unit: "割合", level: "L4", score: 94, reflection: "図と式で説明" },
        { ts: Date.parse("2026-12-05"), student: "山田花子", subject: "国語", unit: "説明文", level: "L2", score: 56, reflection: "要旨をまとめた" }
      ])
    }
  });
  const file2RawJson = JSON.stringify([
    { ts: Date.parse("2026-12-02"), student: "佐藤太郎", subject: "算数", unit: "割合", level: "L1", score: 38, reflection: "=SUM(A1) 式がむずかしい" },
    { ts: Date.parse("2026-12-06"), student: "佐藤太郎", subject: "理科", unit: "電流", level: "L3", score: 78, reflection: "実験結果から考察した" }
  ]);
  const file3BomCsv = "\uFEFF児童生徒,教科,単元,到達度,点数,日時,振り返り\r\n鈴木一郎,算数,割合,L2,52,2026/12/03,\"割合の比べ方を、図で確認した\"\r\n鈴木一郎,社会,工業生産,L4,90,2026/12/07,資料を関連づけた";

  const ing = e.p44.ingestClassFileEntries([
    { name: "hanako_save.json", text: file1SaveTransfer },
    { name: "taro_pf.json", text: file2RawJson },
    { name: "ichiro.csv", text: file3BomCsv }
  ]);
  assert(ing.ok && ing.addedFiles === 3 && ing.addedRecords === 6, "Multi-file ingest count mismatch");

  e.p44.ingestClassFileEntries([{ name: "taro_pf.json", text: file2RawJson }]);
  const combined = e.p44.getCombinedClassRecords();
  assert(combined.length === 6, "Dedup failed: got " + combined.length);

  const anReal = e.p44.analyzeClassDataset(combined, { anonymize: false });
  assert(anReal.totalStudents === 3 && anReal.totalRecords === 6, "Class totals mismatch");
  assert(anReal.weakUnits.length >= 3, "Weak units not computed");

  const anAnon = e.p44.analyzeClassDataset(combined, { anonymize: true });
  const anonCsv = e.p44.buildClassSummaryCsv(anAnon);
  const anonPrint = e.p44.buildClassSummaryPrintHtml(anAnon);
  assert(anonCsv.startsWith("\uFEFF"), "Class CSV missing UTF-8 BOM");
  assert(anonCsv.includes("児童生徒-01") && !anonCsv.includes("山田花子") && !anonPrint.includes("佐藤太郎"), "Anonymize leak detected");

  const unitCsv = e.p44.buildClassUnitCsv(anReal);
  assert(unitCsv.startsWith("\uFEFF") && unitCsv.includes("割合"), "Unit CSV mismatch");

  assert(e.p44.renderClassAggregatorPanel() === true, "Unlocked teacher panel mount failed");

  e.sandbox.SL._v18TeacherUnlocked = false;
  assert(e.p44.renderClassAggregatorPanel() === false, "Relock should unmount panel");
  assert(e.document.getElementById("v18-p44-class-aggregator-panel") === null, "Relock panel still in DOM");
  assert(e.p44.getCombinedClassRecords().length === 0, "Relock did not clear in-memory class records");

  recordResult("9. Suite G: Phase 44 教員複数人一括集約＆匿名分析＆ガード", true, "3 formats + dedup + weak units + anonymize + BOM CSV + relock wipe OK");
} catch (err) {
  recordResult("9. Suite G: Phase 44 教員複数人一括集約＆匿名分析＆ガード", false, err.message);
}

/* 10. Suite H: Phase 44 パフォーマンス診断・省電力モード・タッチ操作ガード */
try {
  const e = createPhase44VmEnv();
  const d1 = e.sandbox.SL.V18PerfDiagnostics.collect();
  assert(d1.bootMs === 38 && d1.packs && d1.packs.total === 35, "Phase 43 diagnostics fields broken");
  assert(typeof d1.storageUsageBytes === "number" && typeof d1.fpsEstimate === "number" && d1.canvasCount === 2, "Phase 44 diagnostics missing");

  const ecoRes = e.p44.setPerfMode("eco");
  assert(ecoRes.ecoMode === true && e.document.body.classList.contains("sl-v18-eco-mode"), "Eco mode class not applied");
  const profEco = e.p44.getPerfProfile();
  assert(profEco.ecoMode === true && profEco.maxDpr === 1 && profEco.particleScale <= 0.4, "Eco profile mismatch");

  const stdRes = e.p44.setPerfMode("standard");
  assert(stdRes.ecoMode === false && !e.document.body.classList.contains("sl-v18-eco-mode"), "Standard mode did not remove eco class");

  let taps = 0;
  const guarded = e.p44.createTapGuard(() => { taps++; }, 300);
  e.setNow(1000); guarded();
  e.setNow(1100); guarded();
  e.setNow(1400); guarded();
  assert(taps === 2, "Tap guard expected 2 executions, got " + taps);

  e.document.hidden = true;
  e.document.dispatch("visibilitychange");
  const d2 = e.sandbox.SL.V18PerfDiagnostics.collect();
  assert(d2.phase44 && d2.phase44.hiddenPauseCount >= 1, "Visibility hidden pause count not recorded");

  recordResult("10. Suite H: Phase 44 パフォーマンス診断・省電力・タッチガード", true, "Diag extend + eco toggle + tap guard + visibility pause OK");
} catch (err) {
  recordResult("10. Suite H: Phase 44 パフォーマンス診断・省電力・タッチガード", false, err.message);
}


  
/* === Phase 45 Suites I / J / K === */
function createPhase45VmEnv() {
  const storage = new Map();
  const localStorage = {
    get length() { return storage.size; },
    key(i) { return Array.from(storage.keys())[i] || null; },
    getItem(k) { return storage.has(k) ? storage.get(k) : null; },
    setItem(k, v) { storage.set(String(k), String(v)); },
    removeItem(k) { storage.delete(String(k)); },
    clear() { storage.clear(); }
  };

  function makeClassList() {
    const set = new Set();
    return {
      add(...cs) { cs.forEach(c => set.add(c)); },
      remove(...cs) { cs.forEach(c => set.delete(c)); },
      contains(c) { return set.has(c); },
      toggle(c, f) { if (f === undefined) { if (set.has(c)) { set.delete(c); return false; } set.add(c); return true; } if (f) set.add(c); else set.delete(c); return !!f; }
    };
  }

  const byId = new Map();
  function makeEl(tag, id) {
    const attrs = {};
    const listeners = {};
    const children = [];
    const el = {
      tagName: String(tag || "DIV").toUpperCase(),
      _id: id || "",
      get id() { return this._id; },
      set id(v) {
        if (this._id && byId.get(this._id) === this) byId.delete(this._id);
        this._id = String(v || "");
        if (this._id) byId.set(this._id, this);
      },
      className: "",
      classList: makeClassList(),
      style: {
        _props: {},
        setProperty(k, v) { this._props[k] = String(v); },
        getPropertyValue(k) { return this._props[k] || ""; }
      },
      children,
      parentNode: null,
      _innerHTML: "",
      textContent: "",
      value: "",
      checked: false,
      get innerHTML() { return this._innerHTML; },
      set innerHTML(v) { this._innerHTML = String(v || ""); },
      setAttribute(k, v) { attrs[k] = String(v); if (k === "id") this.id = v; },
      getAttribute(k) { return attrs[k] != null ? attrs[k] : null; },
      appendChild(c) {
        c.parentNode = this;
        children.push(c);
        if (c.id) byId.set(c.id, c);
        return c;
      },
      removeChild(c) {
        const idx = children.indexOf(c);
        if (idx >= 0) children.splice(idx, 1);
        c.parentNode = null;
        if (c.id && byId.get(c.id) === c) byId.delete(c.id);
        return c;
      },
      addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
      dispatchEvent(ev) { (listeners[ev.type] || []).forEach(fn => fn(ev)); },
      querySelectorAll() { return []; }
    };
    if (id) byId.set(id, el);
    return el;
  }

  const docListeners = {};
  const head = makeEl("HEAD");
  const body = makeEl("BODY");
  const docEl = makeEl("HTML");
  const pfRoot = makeEl("DIV", "v18-p39-portfolio-root");
  const tcRoot = makeEl("DIV", "v18-p39-teacher-dashboard");
  body.appendChild(pfRoot);
  body.appendChild(tcRoot);

  const document = {
    readyState: "complete",
    hidden: false,
    head,
    body,
    documentElement: docEl,
    activeElement: body,
    createElement(tag) { return ensureMockEl(makeEl(tag)); },
    createTextNode: mkMockText,
    getElementById(id) { return byId.get(id) || null; },
    addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); },
    dispatch(t, ev) { (docListeners[t] || []).forEach(fn => fn(ev || { type: t })); }
  };

  let ttsSpeakCalls = [];
  let ttsCancelCount = 0;
  let ecoCalls = [];
  let saveImportCalls = [];

  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    Error,
    setTimeout: (fn) => { return 1; },
    clearTimeout: () => {},
    localStorage,
    document,
    speechSynthesis: {
      speak(u) { ttsSpeakCalls.push(u); },
      cancel() { ttsCancelCount++; }
    },
    SpeechSynthesisUtterance: function (text) { this.text = text; this.lang = "ja-JP"; this.rate = 1; },
    SL: {
      _v18TeacherUnlocked: false,
      V18QualityPolishPro: { _ver: 1 },
      V18Phase43Pro: { _ver: 1 },
      V18PerfDiagnostics: { collect: () => ({ bootMs: 25, packs: { total: 35, loaded: 35 } }) },
      V18SaveTransfer: {
        importAllData(data, opts) {
          saveImportCalls.push({ data, opts });
          const ls = (data && data.localStorage) || {};
          Object.keys(ls).forEach(k => localStorage.setItem(k, ls[k]));
          return { ok: true };
        }
      },
      V18Phase44Pro: {
        isTeacherUnlocked() { return !!sandbox.SL._v18TeacherUnlocked; },
        setPerfMode(mode) { ecoCalls.push(mode); return { ecoMode: mode === "eco" }; },
        getCombinedClassRecords() { return []; },
        analyzeClassDataset() { return { weakUnits: [], students: [] }; }
      }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.addEventListener = () => {};

  const code45 = fs.readFileSync(path.join(process.cwd(), "v11_packs/v18_phase45_mission_srl_ud_pro.js"), "utf8");
  vm.runInNewContext(code45, sandbox, { filename: "v11_packs/v18_phase45_mission_srl_ud_pro.js" });

  return {
    sandbox,
    document,
    localStorage,
    p45: sandbox.SL.V18Phase45Pro,
    getTtsSpeaks: () => ttsSpeakCalls,
    getTtsCancels: () => ttsCancelCount,
    getEcoCalls: () => ecoCalls,
    getSaveImportCalls: () => saveImportCalls
  };
}

/* 11. Suite I: Phase 45 教員補充ミッション3WAY配布・改ざん拒否・所見匿名化・認証ガード */
try {
  const e = createPhase45VmEnv();
  const pack = e.p45.buildMissionPackFromWeakUnits([
    { subject: "数学", unit: "一次関数の変化の割合", avgScore: 52, count: 14 },
    { subject: "理科", unit: "電流と磁界", avgScore: 58, count: 12 }
  ], { packTitle: "2学期まとめ補充", targetScore: 80 });
  assert(pack.missions.length === 2 && pack.missions[0].targetScore === 80, "Mission pack build failed");

  const enc = e.p45.encodeMissionCode(pack);
  assert(enc.ok && enc.code.startsWith("SLM45-"), "Mission code encode failed");

  const dec = e.p45.decodeMissionCode(enc.code);
  assert(dec.ok && dec.pack.missions.length === 2 && dec.pack.missions[0].unit === "一次関数の変化の割合", "Mission code roundtrip failed");

  // 1文字改ざん拒否
  const tampered = enc.code.slice(0, -1) + (enc.code.slice(-1) === "A" ? "B" : "A");
  const decBad = e.p45.decodeMissionCode(tampered);
  assert(!decBad.ok, "Tampered mission code must be rejected");

  // A4カード XSS エスケープ & 閉じbody禁止チェック
  const cardHtml = e.p45.buildMissionCardPrintHtml({
    packTitle: "<script>alert(1)</script>配布",
    createdAt: Date.now(),
    missions: [{ title: "<img onerror=x>", subject: "数学", unit: "図形", targetScore: 75, note: "根拠確認" }]
  }, enc.code, { furigana: true });
  assert(!cardHtml.includes("<script>alert(1)") && cardHtml.includes("&lt;script&gt;"), "Mission card XSS escape failed");

  // 所見下書き匿名化＆BOM CSV
  const draftsAnon = e.p45.buildTeacherGuidanceDrafts({
    weakUnits: [{ subject: "数学", unit: "一次関数", avgScore: 54, count: 10 }],
    students: [{ displayName: "青木はるか", avgScore: 62, delta: 14, latestLevel: "L2", weakUnit: "一次関数" }]
  }, { anonymize: true });
  const csvAnon = e.p45.buildGuidanceShokenCsv(draftsAnon);
  assert(csvAnon.startsWith("\uFEFF") && csvAnon.includes("児童生徒-01") && !csvAnon.includes("青木はるか"), "Shoken CSV anonymize leak");

  // 認証ガード：未認証マウント拒否 -> 認証マウント -> 再ロックでDOM撤去＆メモリ消去
  assert(e.p45.renderTeacherMissionPanel() === false, "Locked teacher panel must not mount");
  e.sandbox.SL._v18TeacherUnlocked = true;
  assert(e.p45.renderTeacherMissionPanel() === true, "Unlocked teacher panel mount failed");
  assert(e.document.getElementById("v18-p45-teacher-mission-panel") !== null, "Teacher panel missing after unlock");

  e.sandbox.SL._v18TeacherUnlocked = false;
  assert(e.p45.renderTeacherMissionPanel() === false, "Relock should unmount teacher panel");
  assert(e.document.getElementById("v18-p45-teacher-mission-panel") === null, "Teacher panel persisted after relock");
  const mem = e.p45.getTeacherMemoryState();
  assert(!mem.hasMission && !mem.hasCode && !mem.hasDrafts, "Teacher memory not wiped on relock");

  recordResult("11. Suite I: Phase 45 補充ミッション配布・所見匿名化・認証ガード", true, "Code roundtrip + tamper reject + XSS + BOM anon CSV + relock wipe OK");
} catch (err) {
  recordResult("11. Suite I: Phase 45 補充ミッション配布・所見匿名化・認証ガード", false, err.message);
}

/* 12. Suite J: Phase 45 児童生徒SRLサイクル・補充ミッション進捗連動・ディープマージ */
try {
  const e = createPhase45VmEnv();
  // 既存学習履歴を投入
  e.localStorage.setItem("sl_v18_study_portfolio_v1", JSON.stringify([
    { subject: "数学", unit: "一次関数の変化の割合", totalScore: 86, level: "L4", createdAt: Date.now() }
  ]));

  const pack = e.p45.buildMissionPackFromWeakUnits([
    { subject: "数学", unit: "一次関数の変化の割合", avgScore: 55 },
    { subject: "理科", unit: "電流と磁界", avgScore: 60 }
  ], { targetScore: 80 });
  const ing = e.p45.ingestMissionPackToStudent(pack, "code");
  assert(ing.ok && ing.added === 2, "Student mission ingest failed");

  const gRes = e.p45.addSrlGoal({
    subject: "数学",
    unit: "一次関数の変化の割合",
    targetLevel: "L3",
    aspects: ["compare", "reason"],
    planText: "表とグラフをくらべてわけを説明する<script>bad()</script>"
  });
  assert(gRes.ok, "SRL goal save failed");

  const rRes = e.p45.addSrlReflection({
    goalId: gRes.goal.id,
    stars: 4,
    strategy: "表の増え方をくらべて根拠を見つけた",
    nextStep: "次は条件を変えて試してみたい",
    aspects: ["compare", "reason", "condition"]
  });
  assert(rRes.ok, "SRL reflection save failed");

  const sum = e.p45.computeSrlSummary();
  assert(sum.missionsTotal === 2 && sum.missionsCleared === 1, "Mission auto-clear sync mismatch");
  assert(sum.activeGoalStats && sum.activeGoalStats.achieved === true, "Active goal auto-achieve mismatch");
  const compareBdg = sum.badges.find(b => b.id === "compare");
  assert(compareBdg && compareBdg.tier === "silver" && compareBdg.points === 3, "Badge tier calculation mismatch");

  const printHtml = e.p45.buildSrlCyclePrintHtml(sum, { furigana: true });
  assert(!printHtml.includes("<script>bad()") && printHtml.includes("&lt;script&gt;bad()"), "SRL print XSS escape failed");

  // セーブ移行ディープマージ検証（既存1目標＋外部1目標が統合される）
  const incState = {
    version: 1,
    goals: [{ id: "g_remote_1", subject: "国語", unit: "説明文の要旨", targetLevel: "L3", aspects: ["structure"], planText: "段落のつながりを整理する", createdAt: Date.now() }],
    reflections: [],
    missions: []
  };
  e.sandbox.SL.V18SaveTransfer.importAllData({
    localStorage: { [e.p45.SRL_KEY]: JSON.stringify(incState) }
  }, { overwrite: false });
  const merged = e.p45.loadSrlState();
  assert(merged.goals.length === 2, "SRL deep merge expected 2 goals, got " + merged.goals.length);

  assert(e.p45.renderStudentSrlPanel() === true, "Student SRL panel mount failed");
  assert(e.document.getElementById("v18-p45-srl-panel") !== null, "Student SRL panel missing");

  recordResult("12. Suite J: Phase 45 児童生徒SRLサイクル＆ミッション進捗連動・マージ", true, "Auto-clear 1/2 + L4 achieve + badge tier + XSS + deep-merge OK");
} catch (err) {
  recordResult("12. Suite J: Phase 45 児童生徒SRLサイクル＆ミッション進捗連動・マージ", false, err.message);
}

/* 13. Suite K: Phase 45 学校端末UD・アクセシビリティ・TTS速度/安全停止・自己監査 */
try {
  const e = createPhase45VmEnv();
  const p1 = e.p45.setUdPrefs({ fontScale: "xl", contrast: "cvd", reducedMotion: true, ttsRate: 0.75, furigana: true, syncEco: true });
  assert(p1.fontScale === "xl" && p1.contrast === "cvd" && p1.ttsRate === 0.75, "UD prefs save failed");
  assert(e.document.body.classList.contains("sl-v18-ud-font-xl"), "UD font-xl class missing");
  assert(e.document.body.classList.contains("sl-v18-ud-contrast-cvd"), "UD cvd class missing");
  assert(e.document.body.classList.contains("sl-v18-ud-reduced-motion"), "UD reduced-motion class missing");
  assert(e.getEcoCalls().includes("eco"), "Reduced motion did not sync eco mode");

  const sp = e.p45.speakUdSummary("テスト読み上げ");
  assert(sp.ok && sp.rate === 0.75 && e.getTtsSpeaks().length === 1, "UD TTS speak rate mismatch");

  // タブ非表示で自動停止
  const beforeCancel = e.getTtsCancels();
  e.document.hidden = true;
  e.document.dispatch("visibilitychange");
  assert(e.getTtsCancels() > beforeCancel, "UD TTS did not stop on visibility hidden");

  // Escape 安全閉じ（入力欄フォーカス時は閉じず、通常フォーカス時は閉じる）
  assert(e.p45.openUdModal() === true && e.document.getElementById("v18-p45-ud-modal") !== null, "UD modal open failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p45-ud-modal") !== null, "Escape inside INPUT should not close UD modal");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p45-ud-modal") === null, "Escape on body should close UD modal");

  // 診断拡張＆自己監査
  const diag = e.sandbox.SL.V18PerfDiagnostics.collect();
  assert(diag.bootMs === 25 && diag.phase45 && diag.phase45.ok === true, "Phase 45 diagnostics self-audit failed");

  recordResult("13. Suite K: Phase 45 学校端末UD・TTS速度＆安全停止・Escape・自己監査", true, "Font/CVD/EcoSync + TTS 0.75x/hidden-stop + safe Escape + self-audit OK");
} catch (err) {
  recordResult("13. Suite K: Phase 45 学校端末UD・TTS速度＆安全停止・Escape・自己監査", false, err.message);
}

  
function createPhase46Env() {
  const store = new Map();
  const localStorage = { get length() { return store.size; }, key(i) { return Array.from(store.keys())[i] ?? null; }, getItem(k) { return store.has(k) ? store.get(k) : null; }, setItem(k, v) { store.set(String(k), String(v)); }, removeItem(k) { store.delete(String(k)); }, clear() { store.clear(); } };
  function mkEl(tag) {
    const cls = new Set(), attrs = new Map(), ls = {};
    const el = {
      tagName: String(tag || "div").toUpperCase(), id: "", className: "", textContent: "", innerHTML: "", value: "", checked: false, style: {}, dataset: {}, children: [], parentNode: null,
      classList: { add(...c){ c.forEach(x=>cls.add(x)); el.className=[...cls].join(" "); }, remove(...c){ c.forEach(x=>cls.delete(x)); el.className=[...cls].join(" "); }, contains(c){ return cls.has(c); }, toggle(c,f){ const on=f!==undefined?!!f:!cls.has(c); on?cls.add(c):cls.delete(c); el.className=[...cls].join(" "); return on; } },
      setAttribute(k,v){ attrs.set(k,String(v)); if(k==="id") el.id=String(v); }, getAttribute(k){ return attrs.has(k)?attrs.get(k):null; },
      appendChild(c){ c.parentNode=el; el.children.push(c); return c; }, removeChild(c){ const i=el.children.indexOf(c); if(i>=0) el.children.splice(i,1); c.parentNode=null; return c; },
      addEventListener(e,fn){ (ls[e]=ls[e]||[]).push(fn); }, dispatch(e,pl){ (ls[e]||[]).forEach(fn=>fn(pl||{})); },
      querySelector(s){ return s.startsWith("#")?findId(el,s.slice(1)):s.startsWith(".")?findCls(el,s.slice(1)):null; }, querySelectorAll(){ return []; }
    };
    return el;
  }
  const findId = (n, id) => !n ? null : n.id === id ? n : (n.children || []).reduce((a, c) => a || findId(c, id), null);
  const findCls = (n, c) => !n ? null : (n.classList && n.classList.contains(c)) ? n : (n.children || []).reduce((a, ch) => a || findCls(ch, c), null);
  const docLs = {}, documentElement = mkEl("html"), head = mkEl("head"), body = mkEl("body");
  const topbar = mkEl("div"); topbar.classList.add("topbar-controls"); body.appendChild(topbar);
  const pf = mkEl("div"); pf.id = "v18-p39-portfolio-root"; body.appendChild(pf);
  const tc = mkEl("div"); tc.id = "v18-p39-teacher-dashboard"; body.appendChild(tc);
  const document = { readyState: "complete", hidden: false, documentElement, head, body, createElement: (t) => ensureMockEl(mkEl(t)), createTextNode: mkMockText, getElementById: id => findId(body, id) || findId(head, id), querySelector: s => body.querySelector(s) || head.querySelector(s), addEventListener(e,fn){ (docLs[e]=docLs[e]||[]).push(fn); }, dispatch(e,pl){ (docLs[e]||[]).forEach(fn=>fn(pl||{})); } };
  let unlocked = false;
  const sb = {
    console, setTimeout, clearTimeout, Date, Math, JSON, Object, Array, Set, Map, RegExp, String, Number, Boolean, Error, parseInt, localStorage, document,
    speechSynthesis: { speak(){}, cancel(){} }, SpeechSynthesisUtterance: function(t){ this.text=t; this.rate=1; },
    MutationObserver: class { observe(){} disconnect(){} },
    SL: {
      V18QualityPolishPro: { _ver: 1 }, V18Phase43Pro: { _ver: 1 }, V18PerfDiagnostics: { collect: () => ({ bootMs: 25 }) },
      V18SaveTransfer: { importAllData(d){ if(d&&d.localStorage) for(const[k,v] of Object.entries(d.localStorage)) localStorage.setItem(k,v); return {ok:true}; } },
      V18Phase44Pro: { isTeacherUnlocked: () => unlocked, openPrintPreview: () => true, getCombinedClassRecords: () => ([
        { name: "山田太郎", grade: "中2", solved: 42, accuracy: 88, srlLevel: "L4", weakUnits: ["一次関数"], aspects: { compare: 3 }, handoverNote: "=HYPERLINK(bad) 090-1234-5678 努力家" },
        { name: "佐藤花子", grade: "小6", solved: 25, accuracy: 62, srlLevel: "L2", weakUnits: ["速さ"], aspects: { model: 2 }, handoverNote: "test@example.com 基礎反復推奨" }
      ]) }
    }
  };
  sb.window = sb; sb.globalThis = sb;
  const ctx = vm.createContext(sb);
  for (const rel of ["v11_packs/v18_phase45_mission_srl_ud_pro.js", "v11_packs/v18_phase46_school_collab_family_pro.js", "v11_packs/v18_phase46_rpg_ux_polish_pro.js"]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT_DIR, rel), "utf8"), ctx, { filename: rel });
  }
  return { sb, document, localStorage, setTeacherUnlocked: v => { unlocked = !!v; }, p45: sb.SL.V18Phase45Pro, p46s: sb.SL.V18Phase46SchoolPro, p46r: sb.SL.V18Phase46RpgUxPro };
}
try {
  const e = createPhase46Env();
  assert(!e.p46s.buildYearRolloverArchive().ok && e.p46s.buildYearHandoverCsv() === "", "Unauth rollover must fail");
  e.setTeacherUnlocked(true);
  const res = e.p46s.buildYearRolloverArchive({ fromYear: 2026 });
  assert(res.ok && res.archive.toYear === 2027 && res.archive.students[0].studentCode === "児童生徒01" && res.archive.students[1].toGrade === "中1", "Archive invalid");
  const rawArch = JSON.stringify(res.archive);
  assert(!rawArch.includes("山田太郎") && !rawArch.includes("090-1234-5678") && !rawArch.includes("test@example.com"), "PII leaked");
  const csv = e.p46s.buildYearHandoverCsv(res.archive);
  assert(csv.startsWith("\uFEFF") && csv.includes("'=HYPERLINK"), "BOM/CSV guard failed");
  assert(e.p46s.buildYearHandoverPrintHtml(res.archive).includes("2026年度 → 2027年度"), "Print HTML failed");
  e.localStorage.setItem("StarLineage_core", JSON.stringify({ level: 10 }));
  e.localStorage.setItem("sl_dummy_logs", JSON.stringify({ history: Array.from({ length: 180 }, (_, i) => ({ i })) }));
  const m = e.p46s.runSafeStorageMaintenance({ keepLimit: 50 });
  assert(m.ok && m.savedBytes > 0 && m.compactedKeys.includes("sl_dummy_logs") && JSON.parse(e.localStorage.getItem("StarLineage_core")).level === 10, "Compaction failed");
  e.p46s.renderTeacherLifecyclePanel(); assert(e.document.getElementById("v18-p46-teacher-lifecycle-panel") !== null, "TC panel mount failed");
  e.setTeacherUnlocked(false); e.p46s.renderTeacherLifecyclePanel();
  assert(!e.p46s.getTeacherMemoryState().hasArchive && e.document.getElementById("v18-p46-teacher-lifecycle-panel") === null, "Relock wipe failed");
  recordResult("14. Suite L: Phase 46 案A 年度更新アーカイブ・BOM付CSV・容量圧縮・認証ガード", true, "Anon rollover + PII/CSV guard + safe compact + relock wipe OK");
} catch (err) { recordResult("14. Suite L: Phase 46 案A 年度更新アーカイブ・BOM付CSV・容量圧縮・認証ガード", false, err.message); }
try {
  const e = createPhase46Env();
  const hints = e.p46s.generateHomeEncouragementHints({ topAspect: e.p46s.MIKATA_ASPECTS[0], growthAspect: e.p46s.MIKATA_ASPECTS[3], challengeUnit: "図形の証明" });
  const html = e.p46s.buildFamilyTakeHomePrintHtml({ furigana: true, studentLabel: "<script>alert(1)</script>たろう", homeNote: "<img src=x>がんばった" });
  assert(hints.length === 3 && html.includes("<ruby>") && html.includes("<svg ") && !html.includes("<script>") && !html.includes("<img src=x>"), "Family A4 failed");
  recordResult("15. Suite M: Phase 46 案B 家庭連携A4持ち帰りシート・声かけヒント・XSS防御", true, "Furigana + SVG + 3 parent hints + XSS escape OK");
} catch (err) { recordResult("15. Suite M: Phase 46 案B 家庭連携A4持ち帰りシート・声かけヒント・XSS防御", false, err.message); }
try {
  const e = createPhase46Env();
  const c = e.p46s.createPeerInsightCard({ subject: "数学", unit: "多角形の内角の和", aspect: "model", insight: "2年1組太郎 080-1111-2222 三角形に分けた", strategy: "表にまとめた" });
  assert(c.ok && c.code.startsWith("SLC46-") && !c.card.insight.includes("080-1111-2222") && !c.card.insight.includes("2年1組太郎"), "PII/SLC46 failed");
  const bad = c.code.slice(0, -1) + (c.code.endsWith("0") ? "1" : "0");
  assert(!e.p46s.decodeCollabCode(bad).ok && e.p46s.decodeCollabCode(c.code).ok, "Checksum guard failed");
  assert(e.p46s.importPeerInsight(c.code).duplicate === true, "Dup guard failed");
  assert(e.p46s.reactToPeerCard(c.card.cardId, "nice").reactions.nice === 1 && !e.p46s.reactToPeerCard(c.card.cardId, "dislike").ok, "Reaction guard failed");
  assert(e.p46s.adoptPeerIdeaToSrl(c.card.cardId).srlLinked === true, "SRL adopt failed");
  e.sb.SL.V18SaveTransfer.importAllData({ localStorage: { [e.p46s.COLLAB_KEY]: JSON.stringify({ version: 1, cards: [{ cardId: "c46_ext", alias: "すいせい博士#7777", subject: "理科", unit: "電流", aspect: "cause", insight: "回路比較", strategy: "図示", createdAt: "2026-12-18T00:00:00Z", reactions: { nice: 2, helpful: 0, try: 0 } }], adoptedIds: ["c46_ext"] }) } }, { overwrite: false });
  assert(e.p46s.loadCollabState().cards.length === 2, "Collab merge failed");
  recordResult("16. Suite N: Phase 46 案C 匿名協働SLC46・改ざん拒否・PII除去・SRL取込・マージ", true, "SLC46 + tamper reject + PII strip + SRL adopt + merge OK");
} catch (err) { recordResult("16. Suite N: Phase 46 案C 匿名協働SLC46・改ざん拒否・PII除去・SRL取込・マージ", false, err.message); }
try {
  const e = createPhase46Env();
  const boss = e.p46r.createBossBreakSession({ maxShield: 3, weakAspect: "compare", maxHp: 120 });
  const r1 = e.p46r.submitBossAnswer(boss, { correct: true, aspect: "compare" });
  const r2 = e.p46r.submitBossAnswer(boss, { correct: true, aspect: "model" });
  const r3 = e.p46r.submitBossAnswer(boss, { correct: false });
  assert(r1.shieldDmg === 2 && r2.justBroken === true && r3.thinkingShield === true && boss.chain === 0, "Boss break failed");
  assert(e.p46r.claimMemorialReward("mq_g2_compass").crestName === "探究の羅針紋", "Memorial failed");
  e.p45.setUdPrefs({ reducedMotion: true });
  const zk = e.p46r.evaluateZukanUnlocks({ srlCycles: 2, collabCards: 1 });
  assert(zk.unlockedCount >= 5 && zk.reduceMotion === true, "Zukan/UD failed");
  e.sb.SL.V18SaveTransfer.importAllData({ localStorage: { [e.p46r.RPG_KEY]: JSON.stringify({ version: 1, claimedMemorials: ["mq_g1_spark"], totalBreaks: 5, maxChain: 4, unlockedZukan: ["zk_07"] }) } }, { overwrite: false });
  assert(e.p46r.loadRpgState().totalBreaks === 5 && e.p46r.loadRpgState().claimedMemorials.length === 2, "RPG merge failed");
  recordResult("17. Suite O: Phase 46 案D 三代メモリアル・ボスブレイク・知恵図鑑・マージ", true, "Boss break + Memorial + Zukan/UD + deep-merge OK");
} catch (err) { recordResult("17. Suite O: Phase 46 案D 三代メモリアル・ボスブレイク・知恵図鑑・マージ", false, err.message); }
try {
  const e = createPhase46Env();
  assert(e.document.getElementById("v18-p46-launcher-btn") !== null && e.document.documentElement.classList.contains("v18-p46-compact-topbar"), "Launcher/topbar failed");
  e.document.dispatch("keydown", { altKey: true, key: "l" });
  assert(e.document.getElementById("v18-p46-launcher-modal") !== null, "Alt+L open failed");
  e.p46r.openRpgModal("memorial");
  assert(e.document.getElementById("v18-p46-launcher-modal") === null && e.document.getElementById("v18-p46-rpg-modal") !== null, "Modal exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p46-rpg-modal") !== null, "Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p46-rpg-modal") === null, "Escape on body failed");
  const d = e.sb.SL.V18PerfDiagnostics.collect();
  assert(d.bootMs === 25 && d.phase45 && d.phase45.ok === true && d.phase46 && d.phase46.ok === true, "P46 diag failed");
  recordResult("18. Suite P: Phase 46 案E 統合ランチャー・モーダル排他・安全Escape・自己診断", true, "Alt+L + compact + exclusion + Escape + P46 diag OK");
} catch (err) { recordResult("18. Suite P: Phase 46 案E 統合ランチャー・モーダル排他・安全Escape・自己診断", false, err.message); }

function createPhase47Env() {
  const e = createPhase46Env();
  const ctx = vm.isContext(e.sb) ? e.sb : (e.ctx && vm.isContext(e.ctx) ? e.ctx : vm.createContext(e.sb));
  const codeA = fs.readFileSync(path.join(PACK_DIR, "v18_phase47_srs_cert_pro.js"), "utf8");
  const codeB = fs.readFileSync(path.join(PACK_DIR, "v18_phase47_school_cfg_repair_pro.js"), "utf8");
  vm.runInContext(codeA, ctx, { filename: "v18_phase47_srs_cert_pro.js" });
  vm.runInContext(codeB, ctx, { filename: "v18_phase47_school_cfg_repair_pro.js" });
  e.p47a = ctx.SL.V18Phase47SrsCertPro;
  e.p47b = ctx.SL.V18Phase47SchoolRepairPro;
  return e;
}
try {
  const e = createPhase47Env();
  const baseTs = Date.now() - 5 * 86400000;
  const r1 = e.p47a.recordSrsAttempt({ unitId: "m2_angle", unitName: "多角形の内角の和", subject: "数学", score: 55, level: 1, aspect: "model", timestamp: baseTs });
  const r2 = e.p47a.recordSrsAttempt({ unitId: "m2_angle", unitName: "多角形の内角の和", subject: "数学", score: 90, level: 4, aspect: "model", timestamp: baseTs + 86400000 });
  e.p47a.recordSrsAttempt({ unitId: "s3_elec", unitName: "電流と磁界", subject: "理科", score: 45, level: 1, aspect: "cause", timestamp: baseTs });
  const q = e.p47a.getDueReviewQueue({ limit: 5 });
  const tr = e.p47a.computeGrowthTrends();
  e.p45.setUdPrefs({ ttsRate: 0.75 });
  const sp = e.p47a.speakSrsCard(q[0]);
  e.p47a.stopTtsSafely();
  e.sb.SL.V18SaveTransfer.importAllData({ localStorage: { [e.p47a.SRS_KEY]: JSON.stringify({ version: 1, items: { j1_eng: { unitId: "j1_eng", unitName: "過去形", subject: "英語", aspect: "compare", box: 2, attempts: 2, correctCount: 2, firstScore: 70, lastScore: 95, bestScore: 95, firstLevel: 2, lastLevel: 4, lastAt: Date.now(), nextDueAt: Date.now() + 86400000 } } }) } }, { overwrite: false });
  assert(r1.ok && r2.scoreDelta === 35 && r2.levelDelta === 3 && q.length >= 2 && q[0].unitId === "s3_elec", "SRS queue/delta failed");
  assert(tr.improvedUnits >= 1 && tr.subjectTrends.length >= 2, "Growth trend failed");
  assert(sp.rate === 0.75 || sp.spoken === false, "SRS TTS rate failed");
  assert(Object.keys(e.p47a.loadSrsState().items).length === 3, "SRS deep-merge failed");
  recordResult("19. Suite Q: Phase 47 案A SRS間隔反復・復習キュー・成長トレンド・TTS・マージ", true, "Queue priority + Delta +35 + Trend + UD TTS + deep-merge OK");
} catch (err) { recordResult("19. Suite Q: Phase 47 案A SRS間隔反復・復習キュー・成長トレンド・TTS・マージ", false, err.message); }
try {
  const e = createPhase47Env();
  const inh = e.p47a.evaluateInheritanceTraits({ srsMastered: 3, aspects: 3, srlCount: 2, memorialCount: 2 });
  assert(inh.unlockedCount >= 5 && inh.tier === "マスター", "Inheritance traits failed");
  const certHtml = e.p47a.buildCompletionCertificateHtml({ mode: "certificate", furigana: true, studentName: "<script>alert(1)</script>はなこ", highlightText: "<img src=x>がんばった" });
  const posterHtml = e.p47a.buildCompletionCertificateHtml({ mode: "poster", furigana: true, studentName: "ゆうた" });
  assert(certHtml.includes("<ruby>") && certHtml.includes("<svg ") && !certHtml.includes("<script>") && !certHtml.includes("<img src=x>"), "Cert XSS/SVG/ruby failed");
  assert(posterHtml.includes("ポスター") && posterHtml.includes("<svg "), "Poster failed");
  e.sb.SL.V18SaveTransfer.importAllData({ localStorage: { [e.p47a.CERT_KEY]: JSON.stringify({ version: 1, unlockedTraits: ["tr_custom_ext"], issuedHistory: [{ id: "ext1", mode: "poster", tier: "ゴールド", issuedAt: "2026-12-18T00:00:00Z" }] }) } }, { overwrite: false });
  assert(e.p47a.loadCertState().unlockedTraits.includes("tr_custom_ext"), "Cert deep-merge failed");
  recordResult("20. Suite R: Phase 47 案B 知恵の継承特性・A4修了証書/ポスター・XSS防御・マージ", true, "5+ traits + Master tier + SVG/ruby/XSS + deep-merge OK");
} catch (err) { recordResult("20. Suite R: Phase 47 案B 知恵の継承特性・A4修了証書/ポスター・XSS防御・マージ", false, err.message); }
try {
  const e = createPhase47Env();
  e.sb.SL._v18TeacherUnlocked = false;
  const locked = e.p47b.encodeSchoolConfigCode({ presetLabel: "1年標準" });
  assert(!locked.ok && locked.error === "teacher_locked", "Teacher lock guard failed");
  e.sb.SL._v18TeacherUnlocked = true;
  const enc = e.p47b.encodeSchoolConfigCode({ presetLabel: "2年1組太郎 080-1234-5678 標準", gradeBand: "low", furigana: true, fontScale: 1.2, reducedMotion: true, ttsRate: 0.75, ecoMode: true });
  assert(enc.ok && enc.code.startsWith("SLCFG47-") && !enc.payload.presetLabel.includes("080-1234-5678") && !enc.payload.presetLabel.includes("2年1組太郎"), "SLCFG47 encode/PII failed");
  const tampered = enc.code.slice(0, -1) + (enc.code.endsWith("a") ? "b" : "a");
  assert(!e.p47b.decodeSchoolConfigCode(tampered).ok, "SLCFG47 tamper reject failed");
  const app = e.p47b.applySchoolConfigCode(enc.code);
  assert(app.ok && e.p45.loadUdPrefs().ttsRate === 0.75 && e.p45.loadUdPrefs().reducedMotion === true, "SLCFG47 apply failed");
  e.p46s.clearTeacherMemory();
  assert(e.p47b.getTeacherMemoryState().hasCode === false, "Teacher cleanup chain failed");
  assert(e.p47b.getQuickGuideSteps("student").length === 3 && e.p47b.getQuickGuideSteps("teacher").length === 3, "Quick guide failed");
  recordResult("21. Suite S: Phase 47 案C 一括設定SLCFG47・改ざん拒否・PII除去・認証ガード・初回ガイド", true, "Teacher guard + SLCFG47 + tamper reject + UD apply + relock wipe OK");
} catch (err) { recordResult("21. Suite S: Phase 47 案C 一括設定SLCFG47・改ざん拒否・PII除去・認証ガード・初回ガイド", false, err.message); }
try {
  const e = createPhase47Env();
  e.sb.localStorage.setItem(e.p47a.SRS_KEY, "{corrupt_json");
  e.sb.localStorage.setItem("SL_tmp_orphan_test", "garbage");
  const d1 = e.p47b.diagnoseSaveHealth();
  assert(!d1.healthy && d1.issues.length >= 2, "Diagnose failed");
  const rep = e.p47b.repairSaveData();
  assert(rep.ok && rep.snapshotSaved === true && rep.remainingIssues === 0 && e.p47b.diagnoseSaveHealth().healthy === true, "Auto repair failed");
  const rb = e.p47b.rollbackLastRepair();
  assert(rb.ok && rb.restoredCount >= 2 && e.sb.localStorage.getItem(e.p47a.SRS_KEY) === "{corrupt_json", "Repair rollback failed");
  e.p47b.repairSaveData();
  e.document.dispatch("keydown", { altKey: true, key: "7" });
  assert(e.document.getElementById("v18-p47-cfg-repair-modal") !== null, "Alt+7 open failed");
  e.p47a.openSrsCertModal("srs");
  assert(e.document.getElementById("v18-p47-cfg-repair-modal") === null && e.document.getElementById("v18-p47-srs-cert-modal") !== null, "P47 modal exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p47-srs-cert-modal") !== null, "P47 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p47-srs-cert-modal") === null, "P47 Escape close failed");
  const perf = e.sb.SL.V18PerfDiagnostics.collect();
  assert(perf.phase47 && perf.phase47.ok === true && perf.phase47.healthIssues === 0, "P47 perf diag failed");
  recordResult("22. Suite T: Phase 47 案D セーブ診断修復・スナップショット復元・Alt+7排他・自己診断", true, "Diagnose + Repair + Rollback + Alt+7 + Escape + P47 diag OK");
} catch (err) { recordResult("22. Suite T: Phase 47 案D セーブ診断修復・スナップショット復元・Alt+7排他・自己診断", false, err.message); }


function createPhase48Env() {
  const e = createPhase47Env();
  const ctx = vm.isContext(e.sb) ? e.sb : (e.ctx && vm.isContext(e.ctx) ? e.ctx : vm.createContext(e.sb));
  const codeA = fs.readFileSync(path.join(PACK_DIR, "v18_phase48_lesson_reflection_pro.js"), "utf8");
  const codeB = fs.readFileSync(path.join(PACK_DIR, "v18_phase48_class_ops_perf_pro.js"), "utf8");
  vm.runInContext(codeA, ctx, { filename: "v18_phase48_lesson_reflection_pro.js" });
  vm.runInContext(codeB, ctx, { filename: "v18_phase48_class_ops_perf_pro.js" });
  e.p48a = ctx.SL.V18Phase48LessonReflectPro;
  e.p48b = ctx.SL.V18Phase48ClassOpsPro;
  return e;
}
try {
  const e = createPhase48Env();
  const baseTs = Date.now() - 4 * 86400000;
  e.p47a.recordSrsAttempt({ unitId: "m2_angle", unitName: "多角形の内角の和", subject: "数学", score: 82, level: 3, aspect: "model", timestamp: baseTs });
  e.p47a.recordSrsAttempt({ unitId: "s3_elec", unitName: "電流と磁界", subject: "理科", score: 42, level: 1, aspect: "cause", timestamp: baseTs });
  const route = e.p48a.buildFocusedSrsRoute({ limit: 3 });
  assert(route.ok && route.items.length >= 2 && route.items[0].unitId === "s3_elec" && route.weakAspect === "cause", "Focused SRS route failed");
  e.p45.setUdPrefs({ ttsRate: 0.75 });
  const sp = e.p48a.speakRoutePrompt(route.items[0]);
  e.p48a.stopTtsSafely();
  assert(sp.rate === 0.75, "Phase48 UD TTS rate failed");
  const rec = e.p48a.recordLessonReflection({
    unitId: "m2_angle", unitName: "多角形の内角の和", subject: "数学",
    aspects: ["model", "cause"],
    learned: "<script>alert(1)</script>三角形に分けて考えた",
    nextStep: "2年1組太郎 080-1111-2222 次は外角を調べる",
    confidence: 4
  });
  assert(rec.ok && rec.totalCount === 1 && !rec.entry.nextStep.includes("080-1111-2222") && !rec.entry.nextStep.includes("2年1組太郎"), "Reflection PII/save failed");
  const a4 = e.p48a.buildUnitReflectionA4Html({ furigana: true, studentName: "<img src=x>ゆうた" });
  assert(a4.includes("<ruby>") && a4.includes("<svg ") && !a4.includes("<script>") && !a4.includes("<img src=x>"), "Reflection A4 XSS/SVG/ruby failed");
  e.sb.SL.V18SaveTransfer.importAllData({
    localStorage: { [e.p48a.REFLECT_KEY]: JSON.stringify({ version: 1, entries: [{ id: "rf_ext_1", unitId: "j1_eng", unitName: "過去形", subject: "英語", aspects: ["compare"], learned: "語尾の変化を比べた", nextStep: "不規則変化を覚える", confidence: 4, createdAt: "2026-12-18T01:00:00Z" }] }) }
  }, { overwrite: false });
  assert(e.p48a.loadReflectState().entries.length === 2, "Reflection deep-merge failed");
  recordResult("23. Suite U: Phase 48 案A 観点連動SRS重点ルート・3分振り返り・A4ポートフォリオ・TTS・マージ", true, "Route + UD TTS + PII/XSS A4 + deep-merge OK");
} catch (err) { recordResult("23. Suite U: Phase 48 案A 観点連動SRS重点ルート・3分振り返り・A4ポートフォリオ・TTS・マージ", false, err.message); }
try {
  const e = createPhase48Env();
  e.p48a.recordLessonReflection({ unitId: "m2_angle", unitName: "多角形の内角の和", aspects: ["model", "cause"], learned: "規則を見つけた", nextStep: "応用問題へ" });
  e.p48a.recordLessonReflection({ unitId: "s3_elec", unitName: "電流と磁界", aspects: ["compare"], learned: "向きを比べた", nextStep: "実験で確認" });
  const res = e.p48a.evaluateInheritanceResonance({ aspectsUsed: ["model", "cause", "compare"], srsStreak: 3, bossBreakCount: 2 });
  assert(res.ok && res.activeCount >= 3 && res.bonusPoints >= 70 && res.tier === "共鳴III", "Inheritance resonance failed");
  const memos = e.p48a.evaluateWisdomMemos();
  assert(memos.ok && memos.unlockedCount >= 2 && memos.unlockedTitles.length >= 2, "Wisdom memos failed");
  e.sb.SL.V18SaveTransfer.importAllData({
    localStorage: { [e.p48a.RESONANCE_KEY]: JSON.stringify({ version: 1, unlockedMemos: ["wm_ext_custom"], unlockedTitles: ["星図の探求者"], totalResonancePts: 150, lastTier: "三代極共鳴" }) }
  }, { overwrite: false });
  assert(e.p48a.loadResonanceState().unlockedMemos.includes("wm_ext_custom") && e.p48a.loadResonanceState().totalResonancePts === 150, "Resonance deep-merge failed");
  recordResult("24. Suite V: Phase 48 案C 三代継承実戦共鳴・振り返り連動知恵メモ＆称号・ディープマージ", true, "Resonance III + 2+ memos + deep-merge OK");
} catch (err) { recordResult("24. Suite V: Phase 48 案C 三代継承実戦共鳴・振り返り連動知恵メモ＆称号・ディープマージ", false, err.message); }
try {
  const e = createPhase48Env();
  e.sb.SL._v18TeacherUnlocked = false;
  assert(!e.p48b.encodeLessonPresetCode({ presetId: "drill10" }).ok, "Preset teacher lock guard failed");
  assert(!e.p48b.diagnoseClassLessons([]).ok && e.p48b.exportClassDiagCsv() === "", "Class diag lock guard failed");
  e.sb.SL._v18TeacherUnlocked = true;
  const enc = e.p48b.encodeLessonPresetCode({ presetId: "drill10", label: "2年1組花子 090-9999-8888 10分確認", durationSec: 600, focusAspect: "cause", ttsRate: 0.75, reducedMotion: true });
  assert(enc.ok && enc.code.startsWith("SLCFG48-") && !enc.payload.label.includes("090-9999-8888") && !enc.payload.label.includes("2年1組花子"), "SLCFG48 encode/PII failed");
  const bad = enc.code.slice(0, -1) + (enc.code.endsWith("a") ? "b" : "a");
  assert(!e.p48b.decodeLessonPresetCode(bad).ok, "SLCFG48 tamper reject failed");
  const app48 = e.p48b.applySchoolOrLessonCode(enc.code);
  assert(app48.ok && app48.compat === "SLCFG48" && e.p45.loadUdPrefs().ttsRate === 0.75 && e.p45.loadUdPrefs().reducedMotion === true, "SLCFG48 apply failed");
  const enc47 = e.p47b.encodeSchoolConfigCode({ presetLabel: "標準", ttsRate: 1.0, reducedMotion: false });
  const app47 = e.p48b.applySchoolOrLessonCode(enc47.code);
  assert(app47.ok && app47.compat === "SLCFG47", "SLCFG47 compat failed");
  e.p48b.startLessonTimer(300);
  e.document.hidden = true;
  e.document.dispatch("visibilitychange", {});
  assert(e.p48b.getTimerState().running === false && e.p48b.getTimerState().pausedByHidden === true, "Timer hidden auto-pause failed");
  e.document.hidden = false;
  const c46 = e.p46s.encodeCollabCode({ unit: "一次関数", insight: "=CMD|test 080-0000-1111 傾きに注目", strategy: "表で比較", aspect: "change" });
  const diag = e.p48b.diagnoseClassLessons([
    { unitName: "多角形の内角の和", aspects: ["model"], score: 58, learned: "=SUM(A1) 補助線を引いた" },
    c46
  ]);
  const csv = e.p48b.exportClassDiagCsv();
  assert(diag.ok && diag.parsedCount === 2 && diag.weakUnits.length >= 2 && csv.startsWith("\uFEFF") && csv.includes("'=SUM(A1)") && !csv.includes("080-0000-1111"), "Class diag/CSV injection/PII failed");
  e.p46s.clearTeacherMemory();
  assert(!e.p48b.getTeacherMemoryState().hasPreset && !e.p48b.getTeacherMemoryState().hasClassDiag, "Phase48 teacher relock wipe failed");
  recordResult("25. Suite W: Phase 48 案B 帯学習SLCFG48・SLCFG47互換・タイマー安全停止・学級6観点診断・認証ガード", true, "SLCFG48/47 + tamper + hidden pause + BOM CSV + relock wipe OK");
} catch (err) { recordResult("25. Suite W: Phase 48 案B 帯学習SLCFG48・SLCFG47互換・タイマー安全停止・学級6観点診断・認証ガード", false, err.message); }
try {
  const e = createPhase48Env();
  e.document.dispatch("keydown", { altKey: true, key: "8" });
  assert(e.document.getElementById("v18-p48-class-ops-modal") !== null, "Alt+8 open failed");
  e.p48a.openLessonReflectModal("reflect");
  assert(e.document.getElementById("v18-p48-class-ops-modal") === null && e.document.getElementById("v18-p48-lesson-reflect-modal") !== null, "P48 modal exclusion failed");
  e.p47b.openHubModal("overview");
  assert(e.document.getElementById("v18-p48-lesson-reflect-modal") === null, "P47->P48 modal exclusion failed");
  e.p48b.openClassOpsModal("preset");
  assert(e.document.getElementById("v18-p47-cfg-repair-modal") === null && e.document.getElementById("v18-p48-class-ops-modal") !== null, "P48->P47 modal exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p48-class-ops-modal") !== null, "P48 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p48-class-ops-modal") === null, "P48 Escape close failed");
  e.p46r.openLauncherModal();
  assert(e.document.getElementById("v18-p48-go-hub") !== null, "Alt+L P48 tile inject failed");
  const perf = e.sb.SL.V18PerfDiagnostics.collect();
  assert(perf.phase48 && perf.phase48.ok === true && perf.phase48.teacherMemoryClean === true, "P48 perf diag failed");
  recordResult("26. Suite X: Phase 48 案D Alt+8ハブ・モーダル排他・安全Escape・Alt+L統合・PerfDiag拡張", true, "Alt+8 + exclusion + safe Escape + Alt+L tile + PerfDiag OK");
} catch (err) { recordResult("26. Suite X: Phase 48 案D Alt+8ハブ・モーダル排他・安全Escape・Alt+L統合・PerfDiag拡張", false, err.message); }


function createPhase49Env() {
  const e = createPhase48Env();
  const ctx = vm.isContext(e.sb) ? e.sb : (e.ctx && vm.isContext(e.ctx) ? e.ctx : vm.createContext(e.sb));
  const codeA = fs.readFileSync(path.join(PACK_DIR, "v18_phase49_inquiry_relay_pro.js"), "utf8");
  const codeB = fs.readFileSync(path.join(PACK_DIR, "v18_phase49_lesson_ops_lite_pro.js"), "utf8");
  vm.runInContext(codeA, ctx, { filename: "v18_phase49_inquiry_relay_pro.js" });
  vm.runInContext(codeB, ctx, { filename: "v18_phase49_lesson_ops_lite_pro.js" });
  e.p49a = ctx.SL.V18Phase49InquiryRelayPro;
  e.p49b = ctx.SL.V18Phase49LessonOpsLitePro;
  return e;
}
try {
  const e = createPhase49Env();
  const rec = e.p49a.recordMiniInquiry({
    unitId: "m2_angle", unitName: "多角形の内角の和", subject: "数学",
    question: "n角形の内角の和はどう説明できるか",
    explanation: "<script>alert(1)</script>三角形に分けてモデル化すると説明できる",
    aspects: ["model", "cause"],
    rubric: { compare: "A", cause: "A", structure: "B", change: "B", model: "A", purpose: "A" },
    nextUnitMemo: "2年1組太郎 080-1111-2222 次は外角の和を比べる"
  });
  assert(rec.ok && rec.totalCount === 1 && rec.entry.rubricStats.level === "A" && !rec.entry.nextUnitMemo.includes("080-1111-2222") && !rec.entry.nextUnitMemo.includes("2年1組太郎"), "Mini inquiry rubric/PII failed");
  e.p45.setUdPrefs({ ttsRate: 0.75 });
  const sp = e.p49a.speakInquiryPrompt(rec.entry);
  e.p49a.stopTtsSafely();
  assert(sp.ok && sp.rate === 0.75, "Phase49 UD TTS rate failed");
  const a4 = e.p49a.buildMiniInquiryA4Html({ furigana: true, studentName: "<img src=x>はると" });
  assert(a4.includes("<ruby>") && a4.includes("<svg ") && a4.includes("<polygon") && !a4.includes("<script>") && !a4.includes("<img src=x>"), "Mini inquiry A4 radar/ruby/XSS failed");
  e.sb.SL.V18SaveTransfer.importAllData({
    localStorage: { [e.p49a.INQUIRY_KEY]: JSON.stringify({ version: 1, entries: [{ id: "inq_ext_1", unitId: "s3_elec", unitName: "電流と磁界", subject: "理科", question: "向きはどう決まるか", explanation: "実験で因果を確かめた", aspects: ["cause"], rubric: { compare: "B", cause: "A", structure: "B", change: "B", model: "B", purpose: "B" }, rubricStats: { level: "B", pct: 72 }, nextUnitMemo: "次単元へ", createdAt: "2026-12-18T02:00:00Z" }] }) }
  }, { overwrite: false });
  assert(e.p49a.loadInquiryState().entries.length === 2, "Mini inquiry deep-merge failed");
  recordResult("27. Suite Y: Phase 49 案A 単元末ミニ探究・6観点A/B/Cルーブリック・レーダーSVG A4・TTS・マージ", true, "Rubric A + radar SVG + ruby/XSS/PII + UD TTS + deep-merge OK");
} catch (err) { recordResult("27. Suite Y: Phase 49 案A 単元末ミニ探究・6観点A/B/Cルーブリック・レーダーSVG A4・TTS・マージ", false, err.message); }
try {
  const e = createPhase49Env();
  e.p48a.recordLessonReflection({ unitId: "m2_angle", unitName: "多角形の内角の和", aspects: ["model", "cause"], learned: "規則を見つけた", nextStep: "応用へ" });
  e.p48a.recordLessonReflection({ unitId: "s3_elec", unitName: "電流と磁界", aspects: ["compare"], learned: "向きを比較した", nextStep: "検証へ" });
  e.p48a.evaluateWisdomMemos();
  const rel = e.p49a.runRelayTrial({
    unitName: "三代総まとめ",
    stages: [
      { gen: 1, aspect: "compare", correct: true, score: 80 },
      { gen: 2, aspect: "cause", correct: true, score: 85 },
      { gen: 3, aspect: "purpose", correct: true, score: 90 }
    ]
  });
  assert(rel.ok && rel.cleared && rel.chainCount === 3 && rel.genMatchCount === 3 && rel.memoBonus >= 30 && rel.unlockedTitles.includes("三代リレー継承者"), "3-gen relay trial failed");
  const c1 = e.p49a.encodeRaidContributionCode({ cid: "rd_1", alias: "2年1組花子 090-1234-5678", aspect: "compare", damage: 220, memo: "比較で解いた" });
  const c2 = e.p49a.encodeRaidContributionCode({ cid: "rd_2", alias: "星見B", aspect: "cause", damage: 200 });
  const c3 = e.p49a.encodeRaidContributionCode({ cid: "rd_3", alias: "星見C", aspect: "model", damage: 150 });
  assert(c1.ok && c1.code.startsWith("SLRD49-") && !c1.payload.alias.includes("090-1234-5678") && !c1.payload.alias.includes("2年1組花子"), "SLRD49 encode/PII failed");
  const bad = c1.code.slice(0, -1) + (c1.code.endsWith("a") ? "b" : "a");
  assert(!e.p49a.decodeRaidContributionCode(bad).ok, "SLRD49 tamper reject failed");
  const raid = e.p49a.aggregateClassRaid([c1.code, c1.code, c2.code, c3.code, bad], { bossId: "boss_void_mist" });
  assert(raid.ok && raid.participantCount === 3 && raid.invalidCount === 1 && raid.synergyBonus > 0 && raid.defeated === true, "Class raid aggregate/dedup/synergy failed");
  const stele = e.p49a.evaluateWisdomStele();
  assert(stele.ok && stele.count >= 2, "Wisdom stele failed");
  e.sb.SL.V18SaveTransfer.importAllData({
    localStorage: { [e.p49a.RELAY_KEY]: JSON.stringify({ version: 1, relayClears: 5, bestChainScore: 500, steleInscriptions: [{ id: "stele_ext_1", title: "外部の星碑", body: "記録" }], raidContributions: [{ cid: "rd_ext_9", alias: "仲間", aspect: "change", damage: 100 }], unlockedTitles: ["星碑の守り手"] }) }
  }, { overwrite: false });
  assert(e.p49a.loadRelayState().relayClears === 5 && e.p49a.loadRelayState().unlockedTitles.includes("星碑の守り手") && e.p49a.loadRelayState().raidContributions.length === 4, "Relay/Raid deep-merge failed");
  recordResult("28. Suite Z: Phase 49 案C 三代リレー試練・知恵の石碑・オフライン学級協力レイドSLRD49・マージ", true, "3-gen relay + stele + SLRD49 tamper/dedup/synergy defeat + deep-merge OK");
} catch (err) { recordResult("28. Suite Z: Phase 49 案C 三代リレー試練・知恵の石碑・オフライン学級協力レイドSLRD49・マージ", false, err.message); }
try {
  const e = createPhase49Env();
  e.sb.SL._v18TeacherUnlocked = false;
  assert(!e.p49b.encodeLessonFlowCode({ templateId: "lesson50" }).ok, "SLCFG49 teacher lock guard failed");
  assert(!e.p49b.analyzePrePostGrowth([], []).ok && e.p49b.exportPrePostCsv() === "" && e.p49b.buildPrePostA4Html() === "", "Pre/Post teacher lock guard failed");
  e.sb.SL._v18TeacherUnlocked = true;
  const enc49 = e.p49b.encodeLessonFlowCode({ templateId: "inquiry50", label: "2年1組太郎 090-8888-7777 探究展開", focusAspect: "model", ttsRate: 0.75, liteRender: true });
  assert(enc49.ok && enc49.code.startsWith("SLCFG49-") && !enc49.payload.label.includes("090-8888-7777") && !enc49.payload.label.includes("2年1組太郎"), "SLCFG49 encode/PII failed");
  const bad49 = enc49.code.slice(0, -1) + (enc49.code.endsWith("a") ? "b" : "a");
  assert(!e.p49b.decodeLessonFlowCode(bad49).ok, "SLCFG49 tamper reject failed");
  const app49 = e.p49b.applyLessonFlowOrLegacyCode(enc49.code);
  assert(app49.ok && app49.compat === "SLCFG49" && e.p45.loadUdPrefs().ttsRate === 0.75 && e.p49b.loadLitePrefs().liteRender === true, "SLCFG49 apply/UD/lite failed");
  const enc48 = e.p48b.encodeLessonPresetCode({ presetId: "drill10", ttsRate: 1.0 });
  const app48 = e.p49b.applyLessonFlowOrLegacyCode(enc48.code);
  assert(app48.ok && app48.compat === "SLCFG48", "SLCFG48 compat failed");
  const enc47 = e.p47b.encodeSchoolConfigCode({ presetLabel: "標準", ttsRate: 1.0 });
  const app47 = e.p49b.applyLessonFlowOrLegacyCode(enc47.code);
  assert(app47.ok && app47.compat === "SLCFG47", "SLCFG47 compat failed");
  const c46Post = e.p46s.encodeCollabCode({ unit: "多角形の内角の和", insight: "補助線で整理できた", strategy: "図示", aspect: "model" });
  const pp = e.p49b.analyzePrePostGrowth(
    [{ unitName: "多角形の内角の和", score: 52, aspects: ["model", "cause"] }],
    [{ unitName: "多角形の内角の和", score: 86, aspects: ["model", "cause"] }, c46Post],
    { unitName: "多角形の内角の和", teacherMemo: "=SUM(A1) 080-1111-2222 補助線発問が有効" }
  );
  const ppA4 = e.p49b.buildPrePostA4Html();
  const ppCsv = e.p49b.exportPrePostCsv();
  assert(pp.ok && pp.analysis.deltaAvg > 20 && ppA4.includes("<svg ") && !ppA4.includes("080-1111-2222") && ppCsv.startsWith("\uFEFF") && ppCsv.includes("'=SUM(A1)") && !ppCsv.includes("080-1111-2222"), "Pre/Post analysis/A4/CSV failed");
  e.p46s.clearTeacherMemory();
  assert(!e.p49b.getTeacherMemoryState().hasFlowCode && !e.p49b.getTeacherMemoryState().hasPrePost, "Phase49 teacher relock wipe failed");
  recordResult("29. Suite AA: Phase 49 案B SLCFG49(48/47互換)・Pre/Post変容分析・SVG A4・BOM CSV・再ロック消去", true, "SLCFG49/48/47 + Pre/Post SVG/BOM CSV injection/PII + relock wipe OK");
} catch (err) { recordResult("29. Suite AA: Phase 49 案B SLCFG49(48/47互換)・Pre/Post変容分析・SVG A4・BOM CSV・再ロック消去", false, err.message); }
try {
  const e = createPhase49Env();
  e.p49b.setLitePrefs({ liteRender: true, syncUd: true });
  assert(e.p49b.loadLitePrefs().liteRender === true && e.p45.loadUdPrefs().reducedMotion === true && e.document.body._v18LiteRender === "1", "Lite render mode toggle failed");
  e.p46r.openLauncherModal();
  assert(e.document.getElementById("v18-p49-go-hub") !== null && e.document.getElementById("v18-p49-launcher-search") !== null, "Alt+L P49 search/tile inject failed");
  e.p49b.toggleLauncherPin("v18-p49-go-inquiry");
  const fltAll = e.p49b.filterLauncherTiles("");
  const fltQ = e.p49b.filterLauncherTiles("SLCFG49");
  assert(fltAll.matchedIds[0] === "v18-p49-go-inquiry" && fltQ.matchedIds.includes("v18-p49-go-hub") && !fltQ.matchedIds.includes("v18-p46-go-fam"), "Alt+L pin priority/search filter failed");
  e.document.dispatch("keydown", { altKey: true, key: "9" });
  assert(e.document.getElementById("v18-p49-ops-lite-modal") !== null, "Alt+9 open failed");
  e.p49a.openInquiryRelayModal("inquiry");
  assert(e.document.getElementById("v18-p49-ops-lite-modal") === null && e.document.getElementById("v18-p49-inquiry-relay-modal") !== null, "P49A->P49B modal exclusion failed");
  e.p48b.openClassOpsModal("preset");
  assert(e.document.getElementById("v18-p49-inquiry-relay-modal") === null && e.document.getElementById("v18-p48-class-ops-modal") !== null, "P48->P49 modal exclusion failed");
  e.p49b.openOpsLiteModal("lite");
  assert(e.document.getElementById("v18-p48-class-ops-modal") === null && e.document.getElementById("v18-p49-ops-lite-modal") !== null, "P49->P48 modal exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p49-ops-lite-modal") !== null, "P49 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p49-ops-lite-modal") === null, "P49 Escape close failed");
  const perf = e.sb.SL.V18PerfDiagnostics.collect();
  assert(perf.phase49 && perf.phase49.ok === true && perf.phase49.liteRender === true && perf.phase49.pinnedCount === 1 && perf.phase49.teacherMemoryClean === true, "P49 perf diag failed");
  recordResult("30. Suite AB: Phase 49 案D 省電力軽量描画・Alt+L検索/ピン・Alt+9排他・安全Escape・PerfDiag拡張", true, "Lite render + Alt+L search/pin + Alt+9 exclusion + safe Escape + PerfDiag OK");
} catch (err) { recordResult("30. Suite AB: Phase 49 案D 省電力軽量描画・Alt+L検索/ピン・Alt+9排他・安全Escape・PerfDiag拡張", false, err.message); }


function createPhase50Env() {
  const e = createPhase49Env();
  const ctx = vm.isContext(e.sb) ? e.sb : (e.ctx && vm.isContext(e.ctx) ? e.ctx : vm.createContext(e.sb));
  const codeA = fs.readFileSync(path.join(PACK_DIR, "v18_phase50_portfolio_remedial_pro.js"), "utf8");
  const codeB = fs.readFileSync(path.join(PACK_DIR, "v18_phase50_raid_perf_ops_pro.js"), "utf8");
  vm.runInContext(codeA, ctx, { filename: "v18_phase50_portfolio_remedial_pro.js" });
  vm.runInContext(codeB, ctx, { filename: "v18_phase50_raid_perf_ops_pro.js" });
  e.ctx = ctx;
  e.p50a = ctx.SL.V18Phase50PortfolioRemedialPro;
  e.p50b = ctx.SL.V18Phase50RaidPerfOpsPro;
  return e;
}

/* 31. Suite AC: Phase 50 柱A 単元横断ポートフォリオ・年度跨ぎ比較SVG A4・BOM CSV・SLCFG50(49/48/47互換) */
try {
  const e = createPhase50Env();
  e.p50a.recordPortfolioEntry({ yearLabel: "2025", unitId: "u1", unitName: "比例と反比例", subject: "数学", score: 62, aspects: ["compare", "change"], reflection: "080-1234-5678 1年1組たろう 表と式で比べた" });
  e.p50a.recordPortfolioEntry({ yearLabel: "2026", unitId: "u2", unitName: "多角形の内角の和", subject: "数学", score: 88, aspects: ["model", "cause"], reflection: "=SUM(A1) 三角形分割で説明した" });
  const comp = e.p50a.computeCrossUnitComparison({ includePhase49: false });
  assert(comp.ok && comp.years.length === 2 && comp.yearDelta === 26 && comp.strongUnits.length === 1 && comp.focusUnits.length === 1, "Cross-unit comparison failed");
  const svg = e.p50a.buildYearComparisonSvg(comp);
  const a4 = e.p50a.buildCrossUnitPortfolioA4Html({ furigana: true, studentLabel: "<img src=x>さくら", includePhase49: false });
  const csv = e.p50a.exportPortfolioCsv({ includePhase49: false });
  assert(svg.includes("<svg ") && a4.includes("<ruby>") && !a4.includes("<img src=x>") && csv.startsWith("\uFEFF") && csv.includes("'=SUM(A1)") && !csv.includes("080-1234-5678"), "Portfolio SVG/A4/CSV safety failed");
  const enc50 = e.p50a.encodeFamilyShareCode({ unitFocus: "図形復習", dailyMins: 20, ttsRate: 0.75, liteRender: true, parentMessage: "090-9999-8888 よく考えていました" });
  const bad50 = enc50.code.slice(0, -1) + (enc50.code.endsWith("a") ? "b" : "a");
  assert(!e.p50a.decodeFamilyShareCode(bad50).ok, "SLCFG50 tamper reject failed");
  const app50 = e.p50a.applyFamilyShareOrLegacyCode(enc50.code);
  assert(app50.ok && app50.compat === "SLCFG50" && e.p45.loadUdPrefs().ttsRate === 0.75 && e.p49b.loadLitePrefs().liteRender === true, "SLCFG50 apply failed");
  e.ctx.SL._v18TeacherUnlocked = true;
  const enc49 = e.p49b.encodeLessonFlowCode({ templateId: "inquiry_wrap", ttsRate: 0.85 });
  assert(enc49 && enc49.ok && enc49.code, "SLCFG49 encode in P50 test failed");
  assert(e.p50a.applyFamilyShareOrLegacyCode(enc49.code).compat === "SLCFG49", "SLCFG49 compat via P50 failed");
  const famA4 = e.p50a.buildFamilyShareSummaryA4Html({ includePhase49: false });
  assert(famA4.includes("家庭学習 共有サマリー") && !famA4.includes("090-9999-8888"), "Family share A4 failed");
  recordResult("31. Suite AC: Phase 50 柱A 単元横断ポートフォリオ・年度比較SVG A4・BOM CSV・SLCFG50互換", true, "Delta +26 / SVG+A4+ruby / BOM CSV+PII / SLCFG50+49 compat OK");
} catch (err) {
  recordResult("31. Suite AC: Phase 50 柱A 単元横断ポートフォリオ・年度比較SVG A4・BOM CSV・SLCFG50互換", false, err.message);
}

/* 32. Suite AD: Phase 50 柱B 適応型リメディアル(誤答/停滞/迷い分析・優先キュー・問題選定)・マージ */
try {
  const e = createPhase50Env();
  const s1 = e.p50a.recordAttemptSignal({ unitId: "u_frac", unitName: "分数のわり算", subject: "算数", aspect: "structure", correct: false, elapsedMs: 22000 });
  const s2 = e.p50a.recordAttemptSignal({ unitId: "u_frac", unitName: "分数のわり算", subject: "算数", aspect: "structure", correct: false, elapsedMs: 18000 });
  const s3 = e.p50a.recordAttemptSignal({ unitId: "u_angle", unitName: "角度", subject: "算数", aspect: "compare", correct: false, elapsedMs: 3000 });
  const s4 = e.p50a.recordAttemptSignal({ unitId: "u_read", unitName: "説明文", subject: "国語", aspect: "purpose", correct: true, elapsedMs: 19000 });
  assert(s1.pattern === "stalled" && s2.pattern === "stalled" && s3.pattern === "misconception" && s4.pattern === "hesitant", "Remedial pattern classification failed");
  const plan = e.p50a.getRemedialPlan({ limit: 5 });
  assert(plan.queue[0].unitId === "u_frac" && plan.queue[0].tier === "core_scaffold", "Remedial priority/tier failed");
  const qset = e.p50a.buildRemedialQuestionSet([
    { id: "q1", unitId: "u_read", text: "読解" },
    { id: "q2", unitId: "u_frac", text: "分数" },
    { id: "q3", unitId: "u_angle", text: "角度" }
  ], 2);
  assert(qset.length === 2 && qset[0].unitId === "u_frac" && qset[0].remedialTier === "core_scaffold", "Remedial question ordering failed");
  recordResult("32. Suite AD: Phase 50 柱B 適応型リメディアル(誤答/停滞/迷い分析・優先キュー・問題選定)", true, "stalled/misconception/hesitant + core_scaffold ordering OK");
} catch (err) {
  recordResult("32. Suite AD: Phase 50 柱B 適応型リメディアル(誤答/停滞/迷い分析・優先キュー・問題選定)", false, err.message);
}

/* 33. Suite AE: Phase 50 柱B 学級協力レイド SLRD50(フェーズ変化・弱点ブレイク・SLRD49互換・再ロック消去) */
try {
  const e = createPhase50Env();
  const c1 = e.p50b.encodeRaid50Code({ teamName: "1班", aspect: "structure", damage: 300, bossId: "star_citadel_50" });
  const c2 = e.p50b.encodeRaid50Code({ teamName: "2班", aspect: "model", damage: 300, bossId: "star_citadel_50" });
  const c3 = e.p50b.encodeRaid50Code({ teamName: "3班", aspect: "cause", damage: 300, bossId: "star_citadel_50" });
  const bad = c1.code.slice(0, -1) + (c1.code.endsWith("x") ? "y" : "x");
  assert(!e.p50b.decodeRaid50Code(bad).ok, "SLRD50 tamper reject failed");
  const c49 = e.p49a.encodeRaidContributionCode({ team: "旧班", aspect: "change", damage: 120 });
  const agg = e.p50b.aggregateClassRaid50([c1.code, c1.code, c2.code, c3.code, c49.code, bad], "star_citadel_50");
  assert(agg.ok && agg.validCount === 4 && agg.rejectedCount === 1 && agg.weakBreakHits >= 1 && agg.phaseHistory.includes(2) && agg.cleared === true && agg.coopBadges.includes("ボス討伐クリア"), "SLRD50 aggregation/gimmick failed");
  e.p46s.clearTeacherMemory();
  assert(!e.p50b.getTeacherMemoryState().hasRaidCode && !e.p50b.getTeacherMemoryState().hasRaidAgg && !e.p50a.getTeacherMemoryState().hasFamilyCode, "Phase50 teacher relock wipe failed");
  recordResult("33. Suite AE: Phase 50 柱B 学級レイド SLRD50(フェーズ変化・弱点ブレイク・SLRD49互換・再ロック消去)", true, "Dedup 4 + tamper reject + weak break + clear + relock wipe OK");
} catch (err) {
  recordResult("33. Suite AE: Phase 50 柱B 学級レイド SLRD50(フェーズ変化・弱点ブレイク・SLRD49互換・再ロック消去)", false, err.message);
}

/* 34. Suite AF: Phase 50 柱C 描画スロットリング・遅延パック整合・Alt+0排他・安全Escape・PerfDiag拡張 */
try {
  const e = createPhase50Env();
  e.p50b.setThrottlePrefs({ mode: "auto", autoThrottle: true });
  let last = null;
  for (let i = 0; i < 8; i++) last = e.p50b.recordFrameSample(65);
  assert(last.effectiveMode === "eco" && last.droppedFrames >= 6 && e.document.body._v18ThrottleMode === "eco", "Auto throttle eco fallback failed");
  const g1 = e.p50b.shouldAllowRenderFrame(1000);
  const g2 = e.p50b.shouldAllowRenderFrame(1010);
  const g3 = e.p50b.shouldAllowRenderFrame(1060);
  assert(g1 === true && g2 === false && g3 === true, "Render frame gate failed");
  const integ = e.p50b.inspectLazyPackIntegrity();
  assert(integ.ok === true && integ.duplicatePacks.length === 0, "Lazy pack integrity failed");
  e.p46r.openLauncherModal();
  assert(e.document.getElementById("v18-p50-go-portfolio") !== null && e.document.getElementById("v18-p50-go-hub") !== null, "Alt+L P50 tile inject failed");
  e.document.dispatch("keydown", { altKey: true, key: "0" });
  assert(e.document.getElementById("v18-p50-raid-perf-modal") !== null, "Alt+0 open failed");
  e.p50a.openModal("portfolio");
  assert(e.document.getElementById("v18-p50-raid-perf-modal") === null && e.document.getElementById("v18-p50-portfolio-remedial-modal") !== null, "P50A->P50B modal exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p50-portfolio-remedial-modal") !== null, "P50 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p50-portfolio-remedial-modal") === null, "P50 Escape close failed");
  const perf = e.sb.SL.V18PerfDiagnostics.collect();
  assert(perf.phase50 && perf.phase50.ok === true && perf.phase50.throttleMode === "eco" && perf.phase50.lazyPackOk === true, "P50 perf diag failed");
  recordResult("34. Suite AF: Phase 50 柱C 描画スロットリング・パック整合・Alt+0排他・安全Escape・PerfDiag", true, "Auto eco + 20fps gate + lazy pack OK + Alt+0 + safe Escape + PerfDiag OK");
} catch (err) {
  recordResult("34. Suite AF: Phase 50 柱C 描画スロットリング・パック整合・Alt+0排他・安全Escape・PerfDiag", false, err.message);
}

/* 35. Suite AG: 家庭学習専用別アプリ(独立シェル・学校/レイド機能遮断・マニフェスト同期) */
try {
  const e = createPhase50Env();
  const shellCode = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  vm.runInContext(shellCode, e.ctx, { filename: "v18_home_study_standalone_shell.js" });
  const sh = e.ctx.SL.V18HomeStudyStandaloneShell;
  assert(sh.getEditionInfo().homeStudyOnly === true && e.ctx.SL._HOME_STUDY_ONLY === true, "Home-study edition flag failed");
  assert(e.p49a.encodeRaidContributionCode({ damage: 50 }).error === "disabled_in_home_study_edition", "P49 raid guard failed");
  assert(e.p50b.encodeRaid50Code({ damage: 50 }).error === "disabled_in_home_study_edition", "P50 raid guard failed");
  const hub = sh.openHomeHub();
  assert(hub !== null && e.document.getElementById("sl-home-standalone-shell") !== null, "Home-study hub mount failed");
  const mPath = path.join(process.cwd(), "home_study", "home_study_manifest.json");
  assert(fs.existsSync(mPath), "home_study_manifest.json missing");
  const mf = JSON.parse(fs.readFileSync(mPath, "utf8"));
  assert(mf.edition === "home-study-standalone" && mf.lazyPackCount === 35, "Manifest invalid");
  recordResult("35. Suite AG: 家庭学習専用別アプリ(独立シェル・学校/レイド機能遮断・マニフェスト同期)", true, "Guard P49/P50 raid + hub mount + manifest 35 packs OK");
} catch (err) {
  recordResult("35. Suite AG: 家庭学習専用別アプリ(独立シェル・学校/レイド機能遮断・マニフェスト同期)", false, err.message);
}


function createPhase51Env() {
  const e = createPhase50Env();
  const codeA = fs.readFileSync(path.join(PACK_DIR, "v18_phase51_home_ux_portfolio_pro.js"), "utf8");
  const codeB = fs.readFileSync(path.join(PACK_DIR, "v18_phase51_perf_audit_ops_pro.js"), "utf8");
  vm.runInContext(codeA, e.ctx, { filename: "v18_phase51_home_ux_portfolio_pro.js" });
  vm.runInContext(codeB, e.ctx, { filename: "v18_phase51_perf_audit_ops_pro.js" });
  e.p51a = e.ctx.SL.V18Phase51HomeUxPortfolioPro;
  e.p51b = e.ctx.SL.V18Phase51PerfAuditOpsPro;
  return e;
}

/* 36. Suite AH: Phase 51 柱A 10分チャレンジ・スタンプ継続・学年別ナビ・SLCFG51(50/49互換)・A4シート・ディープマージ */
try {
  const e = createPhase51Env();
  e.p51a.setHomePrefs({ gradeBand: "elem_low", dailyGoalMins: 10, unitFocus: "かけ算九九" });
  const plan = e.p51a.getDailyChallengePlan({ dateKey: "2026-12-18" });
  assert(plan.ok && plan.navPreset.furigana === true && plan.steps.length === 3, "Daily challenge plan failed");
  e.p51a.recordDailyChallengeCompletion({ dateKey: "2026-12-17", mins: 10, reflection: "がんばった" });
  const st2 = e.p51a.recordDailyChallengeCompletion({ dateKey: "2026-12-18", mins: 12, reflection: "080-1111-2222 1年1組はなこ できた" });
  assert(st2.ok && st2.streakDays === 2 && st2.totalStamps === 2, "Stamp streak failed");
  const cal = e.p51a.getStampCalendar({ days: 14, baseDateKey: "2026-12-18" });
  assert(cal.ok && cal.cells.length === 14 && cal.totalMins === 22, "Stamp calendar failed");
  const enc51 = e.p51a.encodeHomeSyncCode51({ gradeBand: "elem_high", dailyGoalMins: 15, ttsRate: 0.75, liteRender: true, renderPreset: "school_eco", parentComment: "090-2222-3333 毎日すごいね" });
  assert(enc51.ok && enc51.code.startsWith("SLCFG51-"), "SLCFG51 encode failed");
  const bad51 = enc51.code.slice(0, -1) + (enc51.code.endsWith("a") ? "b" : "a");
  assert(!e.p51a.decodeHomeSyncCode51(bad51).ok, "SLCFG51 tamper reject failed");
  const app51 = e.p51a.applyHomeSyncOrLegacyCode(enc51.code);
  assert(app51.ok && app51.compat === "SLCFG51" && e.p45.loadUdPrefs().ttsRate === 0.75 && e.p51b.loadPerfPrefs().presetId === "school_eco", "SLCFG51 apply failed");
  const enc50 = e.p50a.encodeFamilyShareCode({ unitFocus: "図形", dailyMins: 20 });
  assert(e.p51a.applyHomeSyncOrLegacyCode(enc50.code).compat === "SLCFG50", "SLCFG50 compat via P51 failed");
  const a4 = e.p51a.buildHomeReflectionA4Html({ furigana: true, studentLabel: "<img src=x>ゆうた", baseDateKey: "2026-12-18" });
  assert(a4.includes("<ruby>") && a4.includes("<svg ") && !a4.includes("<img src=x>") && !a4.includes("080-1111-2222") && !a4.includes("090-2222-3333"), "Home A4 safety failed");
  recordResult("36. Suite AH: Phase 51 柱A 10分チャレンジ・スタンプ・SLCFG51(50互換)・A4シート", true, "Streak 2 + SLCFG51/50 + tamper reject + ruby/SVG/PII/XSS A4 OK");
} catch (err) {
  recordResult("36. Suite AH: Phase 51 柱A 10分チャレンジ・スタンプ・SLCFG51(50互換)・A4シート", false, err.message);
}

/* 37. Suite AI: Phase 51 柱B 授業向け6観点横断マトリクス・Pre/Mid/Post・BOM CSV・3段階ヒント・再ロック消去 */
try {
  const e = createPhase51Env();
  e.p51a.recordUnitCheckpoint({ unitId: "u_poly", unitName: "多角形の内角の和", subject: "数学", phase: "pre", score: 52, aspects: ["structure", "compare"], note: "080-9999-0000 2年1組たろう まだ迷う" });
  e.p51a.recordUnitCheckpoint({ unitId: "u_poly", unitName: "多角形の内角の和", subject: "数学", phase: "mid", score: 74, aspects: ["model"], note: "三角形に分けて考えた" });
  e.p51a.recordUnitCheckpoint({ unitId: "u_poly", unitName: "多角形の内角の和", subject: "数学", phase: "post", score: 88, aspects: ["cause", "model"], note: "=SUM(A1) 一般化できた" });
  e.p51a.recordUnitCheckpoint({ unitId: "u_frac", unitName: "分数のわり算", subject: "算数", phase: "mid", score: 48, aspects: ["structure"], note: "逆数の意味で停滞" });
  const mx = e.p51a.buildClassroomCrossUnitMatrix();
  assert(mx.ok && mx.units.length === 2 && mx.prePostSummary.overallDelta === 36 && mx.nextLessonPoints.length >= 1, "Classroom matrix failed");
  const csv = e.p51a.exportClassroomMatrixCsv();
  assert(csv.startsWith("\uFEFF") && csv.includes("'=SUM(A1)") && !csv.includes("080-9999-0000"), "Classroom BOM CSV safety failed");
  const scaf = e.p51a.buildRemedialScaffold("u_frac", "misconception");
  assert(scaf.ok && scaf.stages.length === 3 && scaf.stages[0].key === "notice" && scaf.stages[2].key === "similar", "3-stage scaffold failed");
  const pickup = e.p51a.getTeacherDeskPickupReport();
  assert(pickup.ok && pickup.pickupItems.length >= 1 && pickup.pickupItems[0].unitId === "u_frac", "Desk pickup report failed");
  const guideA4 = e.p51a.buildClassroomGuidanceA4Html({ classLabel: "<script>x</script>2年A組" });
  assert(guideA4.includes("<svg ") && !guideA4.includes("<script>x</script>"), "Classroom guidance A4 safety failed");
  e.p46s.clearTeacherMemory();
  assert(!e.p51a.getTeacherMemoryState().hasPickupReport && !e.p51a.getTeacherMemoryState().hasSyncCode, "P51 teacher relock wipe failed");
  recordResult("37. Suite AI: Phase 51 柱B 授業6観点マトリクス・BOM CSV・3段階ヒント・再ロック消去", true, "Delta +36 + BOM/PII/Formula CSV + 3-stage scaffold + pickup + relock wipe OK");
} catch (err) {
  recordResult("37. Suite AI: Phase 51 柱B 授業6観点マトリクス・BOM CSV・3段階ヒント・再ロック消去", false, err.message);
}

/* 38. Suite AJ: Phase 51 柱C 描画フレーム予算＆自動降格・非表示停止・保守監査・Alt+Shift+1・安全Escape・PerfDiag */
try {
  const e = createPhase51Env();
  e.p51b.applyRenderPreset("balanced", { autoDemote: true });
  let ev = null;
  for (let i = 0; i < 6; i++) ev = e.p51b.evaluateFrameBudget(42);
  assert(ev.ok && ev.presetId === "school_eco" && e.document.body._v18RenderPreset === "school_eco", "Frame budget auto-demote failed");
  const vis = e.p51b.handleVisibilityChange(true);
  assert(vis.ok && vis.paused === true && vis.pauseCount >= 1, "Visibility pause failed");
  e.p51b.handleVisibilityChange(false);
  const aud = e.p51b.runMaintenanceAudit();
  assert(aud.ok === true && aud.lazyPackOk === true && aud.hooks.p51bPerfDiag === true, "Maintenance audit failed");
  e.p46r.openLauncherModal();
  assert(e.document.getElementById("v18-p51-go-home") !== null && e.document.getElementById("v18-p51-go-hub") !== null, "Alt+L P51 tile inject failed");
  e.document.dispatch("keydown", { altKey: true, shiftKey: true, key: "!" });
  assert(e.document.getElementById("v18-p51-perf-audit-modal") !== null, "Alt+Shift+1 open failed");
  e.p51a.openModal("daily");
  assert(e.document.getElementById("v18-p51-perf-audit-modal") === null && e.document.getElementById("v18-p51-home-portfolio-modal") !== null, "P51A->P51B exclusion failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p51-home-portfolio-modal") !== null, "P51 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p51-home-portfolio-modal") === null, "P51 Escape close failed");
  const perf = e.sb.SL.V18PerfDiagnostics.collect();
  assert(perf.phase51 && perf.phase51.ok === true && perf.phase51.renderPreset === "school_eco" && perf.phase51.auditOk === true, "P51 perf diag failed");
  recordResult("38. Suite AJ: Phase 51 柱C フレーム予算・非表示停止・保守監査・Alt+Shift+1・PerfDiag", true, "Auto demote school_eco + visibility pause + audit OK + Alt+Shift+1 + safe Escape + PerfDiag OK");
} catch (err) {
  recordResult("38. Suite AJ: Phase 51 柱C フレーム予算・非表示停止・保守監査・Alt+Shift+1・PerfDiag", false, err.message);
}

/* 39. Suite AK: 家庭学習専用別アプリ Phase 51 連動（独立シェルv2・教員機能遮断・軽量化マニフェスト整合） */
try {
  const e = createPhase51Env();
  const shellCode = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  vm.runInContext(shellCode, e.ctx, { filename: "v18_home_study_standalone_shell.js" });
  const sh = e.ctx.SL.V18HomeStudyStandaloneShell;
  assert(sh.getEditionInfo().version === 2 && sh.getEditionInfo().homeStudyOnly === true, "Home-study shell v2 info failed");
  assert(e.p51a.getTeacherDeskPickupReport().error === "disabled_in_home_study_edition", "P51 teacher report guard failed");
  assert(e.p50b.encodeRaid50Code({ damage: 50 }).error === "disabled_in_home_study_edition", "P50 raid guard in v2 failed");
  const hub = sh.openHomeHub();
  assert(hub !== null && e.document.getElementById("sl-home-standalone-shell") !== null, "Home-study v2 hub mount failed");
  const mPath = path.join(process.cwd(), "home_study", "home_study_manifest.json");
  const mf = JSON.parse(fs.readFileSync(mPath, "utf8"));
  assert(mf.shellVersion === 2 && mf.lazyPackCount === 35 && mf.bundleStats && mf.bundleStats.savedBytes >= 0, "Home-study manifest v2 stats failed");
  recordResult("39. Suite AK: 家庭学習専用別アプリ Phase 51連動(シェルv2・教員遮断・軽量化マニフェスト)", true, "Shell v2 + P51/P50 guard + hub mount + manifest v2 bundleStats OK");
} catch (err) {
  recordResult("39. Suite AK: 家庭学習専用別アプリ Phase 51連動(シェルv2・教員遮断・軽量化マニフェスト)", false, err.message);
}


/* 40. Suite AL: Phase 52 5領域x15マイクロ段階・全10教科(技術/家庭分離)・紙ノート写真添付非破壊連動・過去全体定型文コピー検知 */
try {
  const e = createPhase51Env();
  const p37Code = fs.readFileSync(path.join(PACK_DIR, "v18_study_inquiry_next_curriculum.js"), "utf8");
  const p38Code = fs.readFileSync(path.join(PACK_DIR, "v18_study_result_ui_pro.js"), "utf8");
  const p52Code = fs.readFileSync(path.join(PACK_DIR, "v18_phase52_home_eval_feedback_pro.js"), "utf8");
  e.ctx.SL.V14StudyInquiry100 = {
    parseGradeNum: (g) => Number(g || 7),
    gradeNumToLabel: (n) => "中" + Math.max(1, n - 6),
    toGradeReadableText: (t) => String(t || ""),
    getStageInfo: (rank) => ({ lv: Math.min(4, Math.max(1, Number(rank || 1))), fullLabel: "L" + Math.min(4, Math.max(1, Number(rank || 1))) }),
    calcPointsForRank: (rank) => Number(rank || 1) * 10,
    getGiftForRank: (rank) => "badge_lv" + Number(rank || 1),
    calcGiftsForRank: (rank) => ["badge_lv" + Number(rank || 1)],
    evaluateStudyNote: (inp) => ({
      gradeNum: Number(inp.gradeNum || 7),
      gradeLabel: "中1",
      subject: inp.subject || "数学",
      rank: 3,
      hash: "h_" + Date.now(),
      scores: { s1: 12, s2: 18, s3: 15, s4: 15 },
      contentCombined: inp.content || inp.memoText || "",
      imgMeta: inp.imageMetrics ? "photo" : "",
      photoFairnessAdjusted: !!(inp.imageMetrics && !inp.imageMetrics.isTextMode)
    }),
    sendRecordToSheetIfConnected: () => Promise.resolve({ ok: true })
  };
  vm.runInContext(p37Code, e.ctx, { filename: "v18_study_inquiry_next_curriculum.js" });
  vm.runInContext(p38Code, e.ctx, { filename: "v18_study_result_ui_pro.js" });
  vm.runInContext(p52Code, e.ctx, { filename: "v18_phase52_home_eval_feedback_pro.js" });
  const p52 = e.ctx.SL.V18Phase52HomeEvalFeedbackPro;
  assert(Object.keys(p52.SUBJECT_RUBRICS_10).length === 10 && p52.SUBJECT_RUBRICS_10["技術"] && p52.SUBJECT_RUBRICS_10["家庭"], "10 subjects (tech/home separated) failed");
  assert(p52.DOMAINS.length === 5 && p52.DOMAINS.every(d => d.microSteps.length === 5), "5 domains x 5 micro-steps failed");

  // Paper notebook photo submission non-destructive chain check
  const paperRes = e.ctx.SL.V14StudyInquiry100.evaluateStudyNote({
    grade: 7, gradeNum: 7, subject: "数学",
    content: "カッコの前のマイナスで符号ミスした理由をノートに赤枠で整理した。なぜなら分配法則を忘れたから。明日もう一度解く。",
    imageMetrics: { isTextMode: false, isBlank: false, isNonNotePhoto: false, colorTypes: 3, structScore: 80, inkRatio: 0.2 }
  });
  assert(paperRes.photoFairnessAdjusted === true, "Paper notebook photo fairness must be preserved");
  assert(paperRes.phase52 && paperRes.phase52.offlineLocalOnly === true && paperRes.phase52.domains.length === 5, "Phase 52 hook on evaluateStudyNote failed");
  assert(e.ctx.SL.V18StudyInquiryNextCurriculum.getLastEvaluation().phase52 === paperRes.phase52, "Phase 37 lastEvaluation sync failed");

  // Historical copy-paste detection (comparing against entire history, not just previous 1)
  p52.clearState();
  p52.evaluateHomeStudyLocal({ date: "2026-12-01", subject: "国語", memoText: "漢字を十回書いて覚えました。次もがんばります。", minutes: 20 });
  p52.evaluateHomeStudyLocal({ date: "2026-12-02", subject: "数学", memoText: "等式の変形で符号ミスに気をつけて途中式を書いた。", minutes: 20 });
  const copyRes = p52.evaluateHomeStudyLocal({ date: "2026-12-03", subject: "国語", memoText: "漢字を十回書いて覚えました。次もがんばります。", minutes: 20 });
  assert(copyRes.copyGuard.flagged === true && copyRes.copyGuard.matchedDate === "2026-12-01", "Historical copy-paste across past logs failed");
  recordResult("40. Suite AL: Phase 52 5領域x15段階・全10教科分離・紙ノート写真非破壊連動・過去全体コピー検知", true, "10 subjects + 5x5 micro-levels + paper photo preserved + historical copy guard OK");
} catch (err) {
  recordResult("40. Suite AL: Phase 52 5領域x15段階・全10教科分離・紙ノート写真非破壊連動・過去全体コピー検知", false, err.message);
}

/* 41. Suite AM: Phase 52 8軸非認知・6類型マンネリ＆ゆとり判定ゲート・未来6要素生徒語翻訳(専門用語ゼロ)・長期新鮮度 */
try {
  const e = createPhase51Env();
  const p52Code = fs.readFileSync(path.join(PACK_DIR, "v18_phase52_home_eval_feedback_pro.js"), "utf8");
  vm.runInContext(p52Code, e.ctx, { filename: "v18_phase52_home_eval_feedback_pro.js" });
  const p52 = e.ctx.SL.V18Phase52HomeEvalFeedbackPro;
  p52.clearState();
  // Trigger red_pen_only rut (3 consecutive emotion-only entries with stable minutes)
  p52.evaluateHomeStudyLocal({ date: "2026-12-01", subject: "英語", minutes: 20, accuracy: 92, memoText: "がんばった", strategies: ["ict"] });
  p52.evaluateHomeStudyLocal({ date: "2026-12-02", subject: "英語", minutes: 20, accuracy: 95, memoText: "できた", strategies: ["ict"] });
  const yutoriOn = p52.evaluateHomeStudyLocal({ date: "2026-12-03", subject: "英語", minutes: 20, accuracy: 96, memoText: "おわった", strategies: ["ict"] });
  assert(yutoriOn.yutoriOffer.triggered === true && yutoriOn.yutoriOffer.pattern === "red_pen_only", "Yutori offer trigger failed");
  // Yutori gate suppression when examSoon / short time / comeback
  const suppressedExam = p52.evaluateHomeStudyLocal({ date: "2026-12-04", subject: "英語", minutes: 20, accuracy: 95, memoText: "おわった", examSoon: true });
  assert(suppressedExam.yutoriOffer.triggered === false && suppressedExam.yutoriOffer.suppressedReason === "exam_soon", "Yutori examSoon suppression failed");
  const comebackRes = p52.evaluateHomeStudyLocal({ date: "2026-12-10", subject: "英語", minutes: 20, accuracy: 95, memoText: "おわった" });
  assert(comebackRes.nonCognitive.isComeback === true && comebackRes.yutoriOffer.suppressedReason === "comeback_first", "Comeback approval & suppression failed");

  // Jargon-free student language + 45-day freshness check
  const bannedJargon = ["クリティカル・シンキング", "メタ認知", "レジリエンス", "イノベーション", "スキャフォールディング", "キャリブレーション", "外化", "ZPD"];
  const seenTexts = new Set();
  let consecutiveSame = 0;
  let prevTxt = "";
  for (let d = 1; d <= 45; d++) {
    const dt = "2027-01-" + String(((d - 1) % 28) + 1).padStart(2, "0");
    const r = p52.evaluateHomeStudyLocal({
      date: dt, gradeNum: d % 4 === 0 ? 2 : 8, subject: ["数学", "国語", "理科", "社会", "英語", "技術", "家庭"][d % 7],
      minutes: 15 + (d % 15), selfLv: (d % 3) + 1,
      strategies: [p52.STRATEGY_OPTIONS[d % p52.STRATEGY_OPTIONS.length].id],
      memoText: "今日のポイント" + d + "：なぜなら条件を比べて確かめたから。次は明日解き直す。",
      questionText: d % 3 === 0 ? "授業で聞きたい疑問" + d : ""
    });
    const txt = r.narrative.fullStudentText;
    for (const jw of bannedJargon) assert(!txt.includes(jw), "Banned jargon leaked to student view: " + jw);
    if (txt === prevTxt) consecutiveSame++;
    prevTxt = txt;
    seenTexts.add(txt);
  }
  assert(consecutiveSame === 0 && seenTexts.size >= 40, "Long-term freshness failed: unique=" + seenTexts.size);
  recordResult("41. Suite AM: Phase 52 8軸非認知・ゆとり判定ゲート・専門用語ゼロ翻訳・長期新鮮度", true, "Yutori trigger+suppress + comeback + zero jargon + 45-day unique=" + seenTexts.size);
} catch (err) {
  recordResult("41. Suite AM: Phase 52 8軸非認知・ゆとり判定ゲート・専門用語ゼロ翻訳・長期新鮮度", false, err.message);
}

/* 42. Suite AN: Phase 52 週間作戦ボード・A4シート・授業導入3分モヤモヤ抽出・家庭学習専用版連動＆教員遮断・安全Escape */
try {
  const e = createPhase51Env();
  const p52Code = fs.readFileSync(path.join(PACK_DIR, "v18_phase52_home_eval_feedback_pro.js"), "utf8");
  const shellCode = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  vm.runInContext(p52Code, e.ctx, { filename: "v18_phase52_home_eval_feedback_pro.js" });
  const p52 = e.ctx.SL.V18Phase52HomeEvalFeedbackPro;
  p52.clearState();
  p52.saveWeeklyBoard({ target: "数学小テスト80点以上", weekendQuestion: "証明で合同条件の選び方がまだあいまい" });
  p52.evaluateHomeStudyLocal({ date: "2026-12-18", subject: "技術", minutes: 25, memoText: "安全性とコストのバランスを図で比較した。", questionText: "回路の抵抗計算のコツを知りたい" });
  const pickups = p52.getClassIntro3MinPickups(5);
  assert(pickups.length >= 2 && pickups[0].question.includes("合同条件"), "Class intro 3-min pickups failed");
  const trOk = p52.getTeacherProfessionalReport();
  assert(trOk.ok === true && trOk.references.length >= 5, "Teacher report in main edition failed");
  const a4 = p52.buildWeeklySheetA4Html();
  assert(a4.includes("家庭学習 作戦＆振り返りシート") && a4.includes("数学小テスト80点以上"), "Weekly A4 sheet failed");
  p52.openModal("strategy");
  assert(e.document.getElementById("v18-p52-home-eval-modal") !== null, "Phase 52 modal open failed");
  e.document.dispatch("keydown", { key: "Escape", target: { tagName: "INPUT" } });
  assert(e.document.getElementById("v18-p52-home-eval-modal") !== null, "Phase 52 Escape in INPUT failed");
  e.document.dispatch("keydown", { key: "Escape", target: e.document.body });
  assert(e.document.getElementById("v18-p52-home-eval-modal") === null, "Phase 52 Escape close failed");

  // Standalone home-study edition linkage & teacher report guard
  vm.runInContext(shellCode, e.ctx, { filename: "v18_home_study_standalone_shell.js" });
  assert(p52.getTeacherProfessionalReport().error === "disabled_in_home_study_edition", "Phase 52 teacher guard in home-study edition failed");
  const hub = e.ctx.SL.V18HomeStudyStandaloneShell.openHomeHub();
  const shellSrcCheck = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  assert(shellSrcCheck.includes("hs-go-p52"), "Standalone shell hs-go-p52 missing in source");
  assert(hub && (e.document.getElementById("hs-go-p52") !== null || collectMockNodeSnapshot(hub).includes("hs-go-p52")), "Standalone shell Phase 52 card mount failed");
  recordResult("42. Suite AN: Phase 52 週間作戦・A4シート・授業3分抽出・家庭学習版連動＆教員遮断・安全Escape", true, "Weekly board + A4 + 3-min pickups + standalone card + teacher guard + safe Escape OK");
} catch (err) {
  recordResult("42. Suite AN: Phase 52 週間作戦・A4シート・授業3分抽出・家庭学習版連動＆教員遮断・安全Escape", false, err.message);
}


/* 43. Suite AO: Phase 53a/53b 保護者A4サマリー・教員所見完全遮断・SLCFG53改ざん検知・紙ノート写真タグ(全10教科分離)・Phase52非破壊連動 */
try {
  const store = new Map();
  const makeLocalStorage = () => ({
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: (k) => { store.delete(String(k)); }
  });
  const ctxObj = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: makeLocalStorage(),
    SL: {},
    __SL_HOME_STUDY_EDITION__: false
  };
  ctxObj.window = ctxObj;
  ctxObj.globalThis = ctxObj;
  const ctx53 = vm.createContext(ctxObj);

  // Seed Phase 52 storage including confidential teacherSummary to verify strict stripping
  const secretMarker = "CONFIDENTIAL_TEACHER_SHOKEN_999";
  ctxObj.localStorage.setItem("sl_v18_p52_home_eval_v1", JSON.stringify({
    logs: [
      {
        date: "2026-12-17",
        subject: "技術",
        minutes: 25,
        totalScore: 82,
        photoFairnessAdjusted: true,
        teacherSummary: "【5領域・個人内形成的見取り】" + secretMarker,
        nonCog: { grit: 84, metacog: 88, planning: 79 },
        yutori: { triggered: true },
        domains: [{ score: 80 }, { score: 85 }, { score: 82 }, { score: 78 }, { score: 86 }]
      },
      {
        date: "2026-12-18",
        subject: "家庭",
        minutes: 20,
        totalScore: 76,
        photoFairnessAdjusted: false,
        teacherMemo: secretMarker,
        nonCog: { grit: 80, reflection: 85 },
        domains: [{ score: 74 }, { score: 78 }, { score: 75 }, { score: 76 }, { score: 80 }]
      }
    ],
    weeklyBoard: {
      weeklyGoal: "毎日15分、自分の言葉でまとめる",
      weekendQuestion: "なぜこの公式が成り立つのか図で確かめたい",
      teacherComment: secretMarker
    }
  }));

  // Mock minimal Phase 52 evaluateLocal to verify non-destructive hook
  let origCalled = 0;
  ctxObj.SL.V18Phase52HomeEvalFeedbackPro = {
    normalizeSubject10: (s) => s,
    evaluateLocal: function (inp) {
      origCalled++;
      return { ok: true, subject: inp.subject || "理科", photoFairnessAdjusted: !!inp.photoFairnessAdjusted, totalScore: 81 };
    }
  };

  const p53Code = fs.readFileSync(path.join(PACK_DIR, "v18_phase53_parent_summary_note_tags.js"), "utf8");
  vm.runInContext(p53Code, ctx53, { filename: "v18_phase53_parent_summary_note_tags.js" });
  const p53 = ctxObj.SL.V18Phase53ParentSummaryNoteTags;
  assert(p53 && p53.offlineLocalOnly === true, "Phase 53 module missing or not local-only");
  assert(Object.keys(p53.SUBJECT_VIEWPOINTS_10).length === 10 && p53.SUBJECT_VIEWPOINTS_10["技術"] && p53.SUBJECT_VIEWPOINTS_10["家庭"], "10 subjects (tech/home separated) missing");

  // Non-destructive hook verification
  const evalOut = ctxObj.SL.V18Phase52HomeEvalFeedbackPro.evaluateLocal({
    subject: "理科",
    unit: "電流と磁界",
    memoText: "右ねじの法則を図で整理した",
    photoFairnessAdjusted: true
  });
  assert(origCalled === 1 && evalOut.ok === true && evalOut.totalScore === 81, "Phase 52 original evaluateLocal broken by hook");
  assert(p53.listNoteTags({ subject: "理科" }).length === 1, "Auto draft note tag from Phase 52 photo hook missing");

  // Manual note tag CRUD & filtering
  const added = p53.upsertNoteTag({
    date: "2026-12-18",
    subject: "数学",
    unit: "多角形の内角の和",
    viewpointTags: ["根拠を明らかにして筋道立てて説明"],
    oneLineMemo: "対角線で三角形に分けて180×(n-2)を説明できた",
    photoAttached: true
  });
  assert(added && added.subject === "数学", "upsertNoteTag failed");
  assert(p53.listNoteTags({ keyword: "対角線" }).length === 1, "listNoteTags keyword filter failed");
  assert(p53.listNoteTags({ subject: "技術" }).length === 0, "listNoteTags subject filter mismatch");

  // Snapshot, A4 HTML, and SLCFG53 share code must NEVER leak teacher strings
  const snap = p53.collectHomeStudySnapshot({});
  assert(snap.teacherDataStripped === true && snap.logCount === 2 && snap.totalMinutes === 45, "Snapshot aggregation mismatch");
  assert(JSON.stringify(snap).indexOf(secretMarker) < 0, "Teacher data leaked into snapshot");

  const a4Html = p53.buildParentA4Html({ studentName: "テスト生徒", familyMessage: "毎日コツコツすごいね！" });
  assert(a4Html.indexOf("家庭学習 保護者・三者面談 A4サマリー") >= 0 && a4Html.indexOf("多角形の内角の和") >= 0, "A4 HTML missing summary or note tags");
  assert(a4Html.indexOf(secretMarker) < 0, "Teacher data leaked into A4 HTML");

  const shareCode = p53.encodeShareCode53({ familyMessage: "応援しているよ" });
  assert(shareCode.startsWith("SLCFG53:"), "SLCFG53 prefix missing");
  const decOk = p53.decodeShareCode53(shareCode);
  assert(decOk.ok === true && decOk.data.n === 2 && decOk.data.m === 45 && decOk.data.msg === "応援しているよ", "SLCFG53 roundtrip mismatch");
  assert(JSON.stringify(decOk).indexOf(secretMarker) < 0, "Teacher data leaked into SLCFG53");

  const tampered = shareCode.slice(0, -1) + (shareCode.slice(-1) === "a" ? "b" : "a");
  const decBad = p53.decodeShareCode53(tampered);
  assert(decBad.ok === false && decBad.error === "checksum_mismatch", "SLCFG53 tamper detection failed");

  const imp = p53.importParentShareCode(shareCode);
  assert(imp.ok === true && imp.receivedCount === 1, "importParentShareCode failed");

  const delRes = p53.deleteNoteTag(added.id);
  assert(delRes.ok === true, "deleteNoteTag failed");

  recordResult("43. Suite AO: Phase 53 保護者A4サマリー・教員所見遮断・SLCFG53改ざん検知・紙ノートタグ(10教科分離)・P52非破壊フック", true, "Zero teacher leak + SLCFG53 checksum + 10-subject note tags + P52 hook OK");
} catch (err) {
  recordResult("43. Suite AO: Phase 53 保護者A4サマリー・教員所見遮断・SLCFG53改ざん検知・紙ノートタグ(10教科分離)・P52非破壊フック", false, err.message);
}

/* 44. Suite AP: Phase 53 家庭学習専用シェル連動(hs-go-p53・安全Escape) & 53c ビルド差分・SHA-256監査レポート整合 */
try {
  const listeners = {};
  const queuedTimers = [];
  const makeEl = (tag) => {
    const el = {
      tagName: String(tag || "DIV").toUpperCase(),
      id: "",
      className: "",
      textContent: "",
      dataset: {},
      style: { cssText: "" },
      attrs: {},
      children: [],
      parentNode: null,
      _innerHTML: "",
      classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
      setAttribute: (k, v) => { el.attrs[k] = String(v); },
      getAttribute: (k) => el.attrs[k] || "",
      appendChild: (c) => { c.parentNode = el; el.children.push(c); return c; },
      removeChild: (c) => { el.children = el.children.filter(x => x !== c); c.parentNode = null; },
      remove: () => { if (el.parentNode) el.parentNode.removeChild(el); },
      addEventListener: (ev, fn) => { (el._ev = el._ev || {})[ev] = fn; },
      querySelector: () => null,
      querySelectorAll: () => []
    };
    Object.defineProperty(el, "innerHTML", {
      get: () => el._innerHTML,
      set: (v) => { el._innerHTML = String(v); }
    });
    return el;
  };
  const collectHtml = (node) => {
    if (!node) return "";
    return String(node.id || "") + " " + String(node._innerHTML || "") + (node.children || []).map(collectHtml).join("");
  };
  const findById = (node, id) => {
    if (!node) return null;
    if (node.id === id) return node;
    for (const c of (node.children || [])) {
      const hit = findById(c, id);
      if (hit) return hit;
    }
    return null;
  };
  const bodyEl = makeEl("BODY");
  const headEl = makeEl("HEAD");
  const docMock = {
    readyState: "complete",
    body: bodyEl,
    head: headEl,
    documentElement: makeEl("HTML"),
    createElement: (t) => ensureMockEl(makeEl(t)),
    createTextNode: mkMockText,
    getElementById: (id) => findById(bodyEl, id) || findById(headEl, id),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    removeEventListener: (ev) => { delete listeners[ev]; }
  };
  const store2 = new Map();
  const ctxObj2 = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: {
      getItem: (k) => (store2.has(k) ? store2.get(k) : null),
      setItem: (k, v) => { store2.set(String(k), String(v)); },
      removeItem: (k) => { store2.delete(String(k)); }
    },
    document: docMock,
    location: { href: "https://local/home_study/index.html", pathname: "/home_study/index.html", search: "" },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: (fn) => { if (typeof fn === "function") queuedTimers.push(fn); return queuedTimers.length; },
    clearTimeout: () => {},
    SL: {},
    __SL_HOME_STUDY_EDITION__: true
  };
  ctxObj2.window = ctxObj2;
  ctxObj2.globalThis = ctxObj2;
  const ctxSh = vm.createContext(ctxObj2);

  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase53_parent_summary_note_tags.js"), "utf8"), ctxSh, { filename: "v18_phase53_parent_summary_note_tags.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8"), ctxSh, { filename: "v18_home_study_standalone_shell.js" });

  // Flush initial queued timers once (non-recursive) and invoke openHomeHub if exposed
  for (const fn of queuedTimers.splice(0)) {
    try { fn(); } catch (_) { void _; }
  }
  for (const mod of Object.values(ctxObj2.SL || {})) {
    if (mod && typeof mod.openHomeHub === "function") {
      try { mod.openHomeHub(); } catch (_) { void _; }
    }
  }

  const mountedHtml = collectHtml(bodyEl);
  assert(mountedHtml.indexOf("hs-go-p53") >= 0, "Standalone shell missing hs-go-p53 card");

  const p53 = ctxObj2.SL.V18Phase53ParentSummaryNoteTags;
  assert(p53.isHomeStudyEdition() === true, "isHomeStudyEdition() expected true");
  const modal = p53.openModal("summary");
  assert(modal && docMock.getElementById("v18-p53-modal"), "Phase 53 modal failed to mount");
  assert(typeof listeners.keydown === "function", "Phase 53 Escape handler not registered");
  let stopped = false;
  listeners.keydown({ key: "Escape", stopPropagation: () => { stopped = true; } });
  assert(stopped && !docMock.getElementById("v18-p53-modal"), "Phase 53 safe Escape close failed");

  // 53c Audit report verification
  const repoRoot = path.resolve(PACK_DIR, "..");
  const repJsonPath = path.join(repoRoot, "reports", "build_audit_latest.json");
  const repMdPath = path.join(repoRoot, "reports", "build_audit_latest.md");
  assert(fs.existsSync(repJsonPath) && fs.existsSync(repMdPath), "53c build audit reports missing");
  const rep = JSON.parse(fs.readFileSync(repJsonPath, "utf8"));
  assert(rep.schema === "SL_BUILD_AUDIT_REPORT_V1" && rep.all5HtmlExist === true && rep.main2HtmlSynced === true && rep.homeManifestSynced === true, "53c build audit report flags invalid");
  assert(Object.keys(rep.files || {}).length === 5, "53c build audit report expected 5 HTML entries");

  recordResult("44. Suite AP: Phase 53 家庭学習専用シェル連動(hs-go-p53・安全Escape) & 53c ビルド差分・SHA-256監査レポート", true, "Standalone hs-go-p53 + safe Escape + 53c 5-HTML audit report OK");
} catch (err) {
  recordResult("44. Suite AP: Phase 53 家庭学習専用シェル連動(hs-go-p53・安全Escape) & 53c ビルド差分・SHA-256監査レポート", false, err.message);
}


/* ============================================================================
 * 45. Suite AQ: Phase 54a 成長ポートフォリオ・教員所見/CSV・家庭学習版遮断・SLCFG54・A4
 * ============================================================================ */
try {
  const storeSch = new Map();
  const makeCtx54 = (isHome) => {
    const c = {
      console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
      encodeURIComponent, decodeURIComponent, escape, unescape,
      btoa: (s) => Buffer.from(s, "binary").toString("base64"),
      atob: (s) => Buffer.from(s, "base64").toString("binary"),
      localStorage: {
        getItem: (k) => (storeSch.has(k) ? storeSch.get(k) : null),
        setItem: (k, v) => { storeSch.set(String(k), String(v)); },
        removeItem: (k) => { storeSch.delete(String(k)); }
      },
      location: { pathname: isHome ? "/home_study/index.html" : "/index.html" },
      SL: isHome ? { _HOME_STUDY_ONLY: true } : {},
      __SL_HOME_STUDY_EDITION__: !!isHome
    };
    c.window = c;
    c.globalThis = c;
    return vm.createContext(c);
  };

  storeSch.set("sl_v18_p52_home_eval_v1", JSON.stringify({
    ver: 1,
    weeklyBoard: { target: "図形の性質を言葉で説明する", teacherComment: "秘密の教員コメント" },
    nonCog: { autonomy: 78, strategyFlex: 64, gritComeback: 70, resilience: 68, curiosity: 74, metaCalib: 60, externalization: 72, classBridge: 52 },
    logs: [
      { id: "l1", subject: "数学", totalScore: 58, createdAt: "2026-09-01T10:00:00Z", teacherSummary: "機密所見1", questionText: "なぜ内角の和は180度なのか" },
      { id: "l2", subject: "技術", totalScore: 68, createdAt: "2026-10-15T10:00:00Z", teacherSummary: "機密所見2" },
      { id: "l3", subject: "家庭", totalScore: 84, createdAt: "2026-12-10T10:00:00Z", teacherSummary: "機密所見3" }
    ]
  }));
  storeSch.set("sl_v18_p53_parent_note_tags_v1", JSON.stringify({
    ver: 1,
    noteTags: [
      { id: "n1", subject: "技術", unit: "計測と制御", viewpoints: ["最適化とトレードオフ"], memo: "センサーのしきい値を比較した", photoDataUrl: "data:image/png;base64," + "A".repeat(4000), createdAt: "2026-09-10T10:00:00Z" },
      { id: "n2", subject: "家庭", unit: "栄養バランス", viewpoints: ["生活の自立と工夫"], memo: "朝食の献立を栄養素から見直した", photoDataUrl: "data:image/png;base64," + "B".repeat(5000), createdAt: "2026-11-20T10:00:00Z" },
      { id: "n3", subject: "技術", unit: "プログラム設計", viewpoints: ["最適化とトレードオフ", "問題解決の手順化"], memo: "分岐を減らして安全に動かせるように工夫した", photoDataUrl: "data:image/png;base64," + "C".repeat(3000), createdAt: "2026-12-05T10:00:00Z" }
    ],
    receivedShares: []
  }));

  const p54Code = fs.readFileSync(path.join(PACK_DIR, "v18_phase54_growth_gallery_rollover.js"), "utf8");
  const ctxSch = makeCtx54(false);
  vm.runInContext(p54Code, ctxSch, { filename: "v18_phase54_growth_gallery_rollover.js" });
  const p54s = ctxSch.SL.V18Phase54GrowthGalleryRollover;

  const pf = p54s.buildTermGrowthPortfolio({ termLabel: "2学期", studentAlias: "=HYPERLINK(XSS)<script>" });
  assert(pf.teacherDataStripped === true, "P54 portfolio must strip teacher data");
  assert(JSON.stringify(pf).indexOf("秘密の教員コメント") < 0 && JSON.stringify(pf).indexOf("機密所見") < 0, "Teacher comment leaked into portfolio");
  assert(pf.stages.entry.avgScore === 58 && pf.stages.exit.avgScore === 84 && pf.stages.growthDelta === 26, "Entry->Exit delta mismatch");
  assert(pf.subjectCounts["技術"] === 3 && pf.subjectCounts["家庭"] === 2, "Tech/HomeEco separation count mismatch");

  const td = p54s.buildTeacherShokenDraft({ termLabel: "2学期" });
  assert(td.blocked === false && td.draft.indexOf("知識・技能") >= 0 && td.draft.indexOf("主体的に学習に取り組む態度") >= 0, "Teacher shoken draft invalid");
  const csvRes = p54s.exportTeacherPortfolioCsv({ termLabel: "2学期", studentAlias: "=CMD()" });
  assert(csvRes.blocked === false && csvRes.csv.charCodeAt(0) === 0xFEFF && csvRes.csv.indexOf('"\'=CMD()"') >= 0, "Teacher CSV BOM/formula guard failed");
  const relock = p54s.relockTeacherMode();
  assert(relock.wiped === true && p54s.isTeacherUnlocked() === false, "Relock wipe failed");

  const a4 = p54s.buildTermAyumiA4Html({ termLabel: "2学期", studentAlias: "<img src=x onerror=alert(1)>" });
  assert(a4.indexOf("<img src=x") < 0 && a4.indexOf("&lt;img") >= 0 && a4.indexOf("機密所見") < 0, "A4 XSS or teacher leak");

  const enc = p54s.encodeShareCode54({ termLabel: "2学期" });
  assert(enc.code.indexOf("SLCFG54:") === 0 && enc.teacherDataStripped === true, "SLCFG54 encode failed");
  const decOk = p54s.decodeShareCode54(enc.code);
  assert(decOk.ok === true && decOk.payload.gd === 26, "SLCFG54 decode failed");
  const tampered = enc.code.slice(0, -1) + (enc.code.slice(-1) === "a" ? "b" : "a");
  assert(p54s.decodeShareCode54(tampered).ok === false, "SLCFG54 tamper not rejected");

  // Home study edition must strictly block teacher shoken & CSV
  const ctxHs = makeCtx54(true);
  vm.runInContext(p54Code, ctxHs, { filename: "v18_phase54_growth_gallery_rollover.js" });
  const p54h = ctxHs.SL.V18Phase54GrowthGalleryRollover;
  assert(p54h.isHomeStudyEdition() === true, "Home edition flag expected true");
  assert(p54h.buildTeacherShokenDraft({}).blocked === true, "Home edition did not block teacher draft");
  assert(p54h.exportTeacherPortfolioCsv({}).blocked === true, "Home edition did not block teacher CSV");

  recordResult("45. Suite AQ: Phase 54a 成長ポートフォリオ(入口→出口)・教員所見＆BOM CSV・家庭学習版遮断・SLCFG54改ざん検知・A4", true, "Delta +26 + Tech/Home sep + BOM/formula CSV + home teacher block + SLCFG54 checksum OK");
} catch (err) {
  recordResult("45. Suite AQ: Phase 54a 成長ポートフォリオ(入口→出口)・教員所見＆BOM CSV・家庭学習版遮断・SLCFG54改ざん検知・A4", false, err.message);
}

/* ============================================================================
 * 46. Suite AR: Phase 54b 10教科紙ノート横断ギャラリー・比較・モヤモヤ・画像容量管理
 *              & Phase 54c 年度移行チェックサム復元・進級パージ・家庭学習シェル hs-go-p54
 * ============================================================================ */
try {
  const store54 = new Map();
  store54.set("sl_v18_p52_home_eval_v1", JSON.stringify({
    ver: 1,
    logs: [
      { id: "lg1", subject: "数学", totalScore: 62, createdAt: "2026-09-01T10:00:00Z", questionText: "多角形の対角線の本数のきまりは？", teacherSummary: "遮断対象" }
    ]
  }));
  store54.set("sl_v18_p53_parent_note_tags_v1", JSON.stringify({
    ver: 1,
    noteTags: [
      { id: "nt1", subject: "技術", unit: "材料加工", viewpoints: ["安全性と強度"], memo: "設計図を書いた", photoDataUrl: "data:image/png;base64," + "A".repeat(6000), createdAt: "2026-09-05T10:00:00Z" },
      { id: "nt2", subject: "家庭", unit: "食生活", viewpoints: ["栄養バランス"], memo: "主菜と副菜を組み合わせた", photoDataUrl: "data:image/png;base64," + "B".repeat(6000), createdAt: "2026-10-05T10:00:00Z" },
      { id: "nt3", subject: "技術", unit: "計測と制御", viewpoints: ["安全性と強度", "アルゴリズムの工夫"], memo: "条件分岐を整理してミスを減らした", photoDataUrl: "data:image/png;base64," + "C".repeat(6000), createdAt: "2026-12-01T10:00:00Z" }
    ],
    receivedShares: []
  }));

  const listeners54 = {};
  const queued54 = [];
  const makeEl54 = (tag) => {
    const el = {
      tagName: String(tag || "DIV").toUpperCase(),
      id: "", className: "", textContent: "", dataset: {}, style: { cssText: "" }, attrs: {},
      children: [], parentNode: null, _innerHTML: "",
      classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
      setAttribute: (k, v) => { el.attrs[k] = String(v); },
      getAttribute: (k) => el.attrs[k] || "",
      appendChild: (c) => { c.parentNode = el; el.children.push(c); return c; },
      removeChild: (c) => { el.children = el.children.filter(x => x !== c); c.parentNode = null; },
      remove: () => { if (el.parentNode) el.parentNode.removeChild(el); },
      addEventListener: (ev, fn) => { (el._ev = el._ev || {})[ev] = fn; },
      querySelector: () => null, querySelectorAll: () => []
    };
    Object.defineProperty(el, "innerHTML", { get: () => el._innerHTML, set: (v) => { el._innerHTML = String(v); } });
    return el;
  };
  const collectHtml54 = (n) => !n ? "" : String(n.id || "") + " " + String(n._innerHTML || "") + (n.children || []).map(collectHtml54).join("");
  const findById54 = (n, id) => {
    if (!n) return null;
    if (n.id === id) return n;
    for (const c of (n.children || [])) { const h = findById54(c, id); if (h) return h; }
    return null;
  };
  const body54 = makeEl54("BODY");
  const head54 = makeEl54("HEAD");
  const doc54 = {
    readyState: "complete", body: body54, head: head54, documentElement: makeEl54("HTML"),
    createElement: (t) => ensureMockEl(makeEl54(t)),
    createTextNode: mkMockText,
    getElementById: (id) => findById54(body54, id) || findById54(head54, id),
    querySelector: () => null, querySelectorAll: () => [],
    addEventListener: (ev, fn) => { listeners54[ev] = fn; },
    removeEventListener: (ev) => { delete listeners54[ev]; }
  };
  const ctxObj54 = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: {
      getItem: (k) => (store54.has(k) ? store54.get(k) : null),
      setItem: (k, v) => { store54.set(String(k), String(v)); },
      removeItem: (k) => { store54.delete(String(k)); }
    },
    document: doc54,
    location: { href: "https://local/home_study/index.html", pathname: "/home_study/index.html", search: "" },
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: (fn) => { if (typeof fn === "function") queued54.push(fn); return queued54.length; },
    clearTimeout: () => {},
    SL: { _HOME_STUDY_ONLY: true },
    __SL_HOME_STUDY_EDITION__: true
  };
  ctxObj54.window = ctxObj54;
  ctxObj54.globalThis = ctxObj54;
  const ctx54 = vm.createContext(ctxObj54);

  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase54_growth_gallery_rollover.js"), "utf8"), ctx54, { filename: "v18_phase54_growth_gallery_rollover.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8"), ctx54, { filename: "v18_home_study_standalone_shell.js" });
  for (const fn of queued54.splice(0)) { try { fn(); } catch (_) { void _; } }
  for (const mod of Object.values(ctxObj54.SL || {})) {
    if (mod && typeof mod.openHomeHub === "function") { try { mod.openHomeHub(); } catch (_) { void _; } }
  }

  const p54 = ctxObj54.SL.V18Phase54GrowthGalleryRollover;
  // 54b Gallery filter + compare + moyamoya + image prune
  const gTech = p54.queryPaperNoteGallery({ subject: "技術" });
  const gHome = p54.queryPaperNoteGallery({ subject: "家庭" });
  assert(gTech.matched === 2 && gHome.matched === 1, "10-subject gallery filter failed");

  const cmp = p54.comparePaperNotes("nt1", "nt3");
  assert(cmp.ok === true && cmp.sameSubject === true && cmp.addedViewpoints.indexOf("アルゴリズムの工夫") >= 0, "2-note compare failed");

  const lnk = p54.linkNoteToMoyamoya("nt3", "なぜ繰り返しを使うと短く書けるのか？");
  assert(lnk.ok === true && p54.getGalleryMoyamoyaBridge().count >= 2, "Moyamoya bridge failed");

  const stBefore = p54.estimateImageStorageStats();
  assert(stBefore.photoCount === 3 && stBefore.totalBytes > 10000, "Storage stats before prune failed");
  const pruneRes = p54.pruneOldOriginalImages({ keepLatest: 1, dryRun: false });
  assert(pruneRes.prunedCount === 2 && pruneRes.savedKb > 5, "Image prune failed");
  const stAfter = p54.estimateImageStorageStats();
  assert(stAfter.photoCount === 1 && stAfter.purgedCount === 2, "Storage stats after prune failed");

  // 54c Rollover bundle checksum + tamper reject + merge + dryRun/exec purge
  const bundle = p54.exportRolloverBundle({ gradeLabel: "中2" });
  assert(bundle.schema === "SL_ROLLOVER_BUNDLE_V1" && bundle.body.teacherDataStripped === true, "Rollover export invalid");
  assert(JSON.stringify(bundle).indexOf("遮断対象") < 0, "Teacher field leaked in rollover bundle");
  const badBundle = JSON.parse(JSON.stringify(bundle));
  badBundle.body.gradeLabel = "改ざん";
  assert(p54.importRolloverBundle(badBundle).ok === false, "Tampered rollover bundle not rejected");

  const dry = p54.runGradeRolloverPurge({ dryRun: true, yearLabel: "2026年度" });
  assert(dry.dryRun === true && dry.willPurgeLogs === 1, "Rollover dryRun invalid");
  const purged = p54.runGradeRolloverPurge({ dryRun: false, yearLabel: "2026年度" });
  assert(purged.archiveCount === 1 && purged.purgedLogs === 1, "Rollover purge failed");
  const restored = p54.importRolloverBundle(bundle, { mode: "merge" });
  assert(restored.ok === true && restored.keyCount >= 3, "Rollover merge restore failed");

  // Standalone shell hs-go-p54 & safe Escape & teacher tab hidden
  const mounted54 = collectHtml54(body54);
  assert(mounted54.indexOf("hs-go-p54") >= 0, "Standalone shell missing hs-go-p54 card");
  const modal54 = p54.openModal("teacher");
  assert(modal54 && doc54.getElementById("v18-p54-modal"), "Phase 54 modal failed to mount");
  assert(collectHtml54(modal54).indexOf("p54-tab-teacher") < 0, "Home edition rendered teacher tab");
  let escStopped = false;
  listeners54.keydown({ key: "Escape", stopPropagation: () => { escStopped = true; } });
  assert(escStopped && !doc54.getElementById("v18-p54-modal"), "Phase 54 safe Escape close failed");

  recordResult("46. Suite AR: Phase 54b 10教科紙ノート図鑑・2枚比較・モヤモヤ・容量パージ & 54c 年度移行復元・シェルhs-go-p54", true, "10-subj gallery + compare + prune + rollover checksum/purge/merge + hs-go-p54 + safe Escape OK");
} catch (err) {
  recordResult("46. Suite AR: Phase 54b 10教科紙ノート図鑑・2枚比較・モヤモヤ・容量パージ & 54c 年度移行復元・シェルhs-go-p54", false, err.message);
}


/* ============================================================================
 * 47. Suite AS: Phase 55a 安全デモ体験（本番退避・10教科投入・完全復元） & 55b 過年度アーカイブ年間推移・A4・SLCFG55
 * ============================================================================ */
try {
  const store55a = new Map();
  store55a.set("sl_v18_p52_home_eval_v1", JSON.stringify({ logs: [{ id: "prod_1", subject: "数学", unit: "本番単元", score: 88, teacherSummary: "極秘所見" }] }));
  store55a.set("sl_custom_prod_flag", "KEEP_ME_100");
  const makeLs = (m) => ({
    get length() { return m.size; },
    key: (i) => Array.from(m.keys())[i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); }
  });
  const ctxObj55a = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: makeLs(store55a),
    location: { href: "https://local/index.html", pathname: "/index.html", search: "" },
    SL: {}
  };
  ctxObj55a.window = ctxObj55a;
  ctxObj55a.globalThis = ctxObj55a;
  const ctx55a = vm.createContext(ctxObj55a);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase54_growth_gallery_rollover.js"), "utf8"), ctx55a, { filename: "v18_phase54_growth_gallery_rollover.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase55_demo_archive_classhub.js"), "utf8"), ctx55a, { filename: "v18_phase55_demo_archive_classhub.js" });

  const p54a = ctxObj55a.SL.V18Phase54GrowthGalleryRollover;
  const p55a = ctxObj55a.SL.V18Phase55DemoArchiveClassHub;
  const origP52Raw = store55a.get("sl_v18_p52_home_eval_v1");

  // Start safe demo & verify double-start guard
  const stRes = p55a.startDemoSession({ demoLabel: "職員会議テスト" });
  assert(stRes.ok === true && stRes.seededSubjects === 10 && stRes.seededArchives === 2, "Demo start failed");
  assert(p55a.isDemoActive() === true, "Demo active flag false");
  assert(p55a.startDemoSession({}).ok === false, "Double demo start should fail");
  const guide = p55a.getFiveMinuteIntroGuide();
  assert(guide.edition === "school_full" && guide.steps.length === 5, "5-min intro guide invalid");

  // 55b Multi-year report + A4 HTML + SLCFG55 share checksum & tamper reject + read-only external bundle
  const rep = p55a.buildAnnualGrowthReport({});
  assert(rep.periodCount === 3 && rep.totals.coveredSubjects === 10 && rep.teacherDataExcluded === true, "Annual report invalid");
  const a4 = p55a.buildAnnualReportA4Html({ studentLabel: "テスト生徒" });
  assert(a4.includes("年間・過年度 成長推移レポート") && a4.includes("<svg") && !a4.includes("極秘所見"), "Annual A4 invalid");
  const sh55 = p55a.encodeShareCode55({ familyMessage: "一年間よく頑張ったね" });
  assert(sh55.ok && sh55.code.startsWith("SLCFG55:"), "SLCFG55 encode failed");
  const dec55 = p55a.decodeShareCode55(sh55.code);
  assert(dec55.ok && dec55.payload.v === 55 && dec55.payload.pc === 3, "SLCFG55 decode failed");
  assert(p55a.decodeShareCode55(sh55.code.slice(0, -1) + (sh55.code.endsWith("a") ? "b" : "a")).ok === false, "SLCFG55 tamper not rejected");

  const extBundle = p54a.exportRolloverBundle({ gradeLabel: "中1外部" });
  const roImp = p55a.importArchiveBundleReadOnly(extBundle);
  assert(roImp.ok === true && roImp.readOnly === true, "Read-only archive import failed");
  assert(p55a.inspectRolloverArchive("demo_arch_2025").ok === true, "Inspect archive failed");

  // End demo & verify 100% production restoration
  const endRes = p55a.endDemoSession();
  assert(endRes.ok === true && p55a.isDemoActive() === false, "Demo end failed");
  assert(store55a.get("sl_v18_p52_home_eval_v1") === origP52Raw, "Production P52 data not restored exactly");
  assert(store55a.get("sl_custom_prod_flag") === "KEEP_ME_100", "Production custom key lost");
  assert(!store55a.has("sl_v18_p54_growth_gallery_v1"), "Demo-created P54 key not cleaned up");

  recordResult("47. Suite AS: Phase 55a 安全デモ退避・10教科投入・完全復元 & 55b 過年度年間推移A4・SLCFG55", true, "Demo snapshot/restore 100% + 3-period annual report/A4 + SLCFG55 checksum/tamper + read-only archive OK");
} catch (err) {
  recordResult("47. Suite AS: Phase 55a 安全デモ退避・10教科投入・完全復元 & 55b 過年度年間推移A4・SLCFG55", false, err.message);
}

/* ============================================================================
 * 48. Suite AT: Phase 55c 共有コード一括集約(SLCFG51-55)・導入3分モヤモヤ板書/CSV & 家庭学習版完全遮断・シェルhs-go-p55
 * ============================================================================ */
try {
  // Part 1: School edition teacher hub
  const store55t = new Map();
  const makeLsT = (m) => ({
    get length() { return m.size; },
    key: (i) => Array.from(m.keys())[i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); }
  });
  const ctxObj55t = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: makeLsT(store55t),
    location: { href: "https://local/index.html", pathname: "/index.html", search: "" },
    SL: {}
  };
  ctxObj55t.window = ctxObj55t;
  ctxObj55t.globalThis = ctxObj55t;
  const ctx55t = vm.createContext(ctxObj55t);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase51_home_ux_portfolio_pro.js"), "utf8"), ctx55t, { filename: "v18_phase51_home_ux_portfolio_pro.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase53_parent_summary_note_tags.js"), "utf8"), ctx55t, { filename: "v18_phase53_parent_summary_note_tags.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase54_growth_gallery_rollover.js"), "utf8"), ctx55t, { filename: "v18_phase54_growth_gallery_rollover.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase55_demo_archive_classhub.js"), "utf8"), ctx55t, { filename: "v18_phase55_demo_archive_classhub.js" });

  const p51t = ctxObj55t.SL.V18Phase51HomeUxPortfolioPro;
  const p53t = ctxObj55t.SL.V18Phase53ParentSummaryNoteTags;
  const p55t = ctxObj55t.SL.V18Phase55DemoArchiveClassHub;

  p55t.startDemoSession({});
  const c51 = p51t.encodeHomeSyncCode51({ unitFocus: "数学・一次関数の式と手順", parentComment: "式の手順を確認中" }).code;
  const r53Raw = p53t.encodeShareCode53({ familyMessage: "なぜ証明が成り立つのか知りたい" });
  const c53 = typeof r53Raw === "string" ? r53Raw : r53Raw.code;
  const c55 = p55t.encodeShareCode55({ familyMessage: "図と表で比べたい" }).code;

  // Must be blocked while locked
  assert(p55t.ingestShareCodeBatch(c55).ok === false, "Ingest succeeded while teacher locked");
  assert(p55t.unlockTeacherMode("2026").ok === true, "Teacher unlock failed");

  const batchTxt = [
    "=A1生徒|" + c51,
    "生徒B|" + c53,
    "生徒C|" + c55,
    "BAD_TAMPERED_CODE_XYZ"
  ].join("\n");
  const ing = p55t.ingestShareCodeBatch(batchTxt, { replace: true });
  assert(ing.ok === true && ing.acceptedCount === 3 && ing.rejectedCount === 1, "Batch ingest counts mismatch: " + JSON.stringify(ing));

  const ana = p55t.analyzeClassMoyamoya({
    extraItems: [{ label: "+悪意式", subject: "技術", viewpoint: "アルゴリズム", text: "=SUM(A1:A2)なぜ繰り返し手順が必要？" }]
  });
  assert(ana.ok === true && ana.moyamoyaCount >= 4 && ana.boardPlan.timeline3Min.length === 3 && ana.boardPlan.prompts.openingQuestion.length > 5, "Class moyamoya analysis invalid");

  const csvRes = p55t.buildClassMoyamoyaCsv({
    extraItems: [{ label: "+悪意式", subject: "技術", viewpoint: "アルゴリズム", text: "=SUM(A1:A2)なぜ繰り返し手順が必要？" }]
  });
  assert(csvRes.ok === true && csvRes.csv.startsWith("\uFEFF") && csvRes.csv.includes("'+悪意式") && csvRes.csv.includes("'=SUM(A1:A2)"), "Formula injection protection in CSV failed");

  // Relock must clear memory
  p55t.relockTeacherMode();
  assert(p55t.isTeacherUnlocked() === false && p55t.analyzeClassMoyamoya({}).ok === false, "Relock did not lock/clear");
  p55t.endDemoSession();

  // Part 2: Home-study edition strict guard + shell hs-go-p55 + safe Escape
  const store55h = new Map();
  const listeners55h = {};
  const queued55h = [];
  const makeEl55 = (tag) => {
    const el = {
      tagName: String(tag || "DIV").toUpperCase(),
      id: "", className: "", style: { cssText: "" }, _innerHTML: "", textContent: "",
      children: [], parentNode: null,
      appendChild(c) { c.parentNode = el; el.children.push(c); return c; },
      removeChild(c) { el.children = el.children.filter(x => x !== c); c.parentNode = null; return c; },
      addEventListener() {}, removeEventListener() {},
      querySelector: () => null, querySelectorAll: () => []
    };
    Object.defineProperty(el, "innerHTML", { get: () => el._innerHTML, set: (v) => { el._innerHTML = String(v); } });
    return el;
  };
  const collectHtml55 = (n) => !n ? "" : String(n.id || "") + " " + String(n._innerHTML || "") + (n.children || []).map(collectHtml55).join("");
  const findById55 = (n, id) => {
    if (!n) return null;
    if (n.id === id) return n;
    for (const c of (n.children || [])) { const h = findById55(c, id); if (h) return h; }
    return null;
  };
  const body55 = makeEl55("BODY");
  const head55 = makeEl55("HEAD");
  const doc55 = {
    readyState: "complete", body: body55, head: head55, documentElement: makeEl55("HTML"),
    createElement: (t) => ensureMockEl(makeEl55(t)),
    createTextNode: mkMockText,
    getElementById: (id) => findById55(body55, id) || findById55(head55, id),
    querySelector: () => null, querySelectorAll: () => [],
    addEventListener: (ev, fn) => { listeners55h[ev] = fn; },
    removeEventListener: (ev) => { delete listeners55h[ev]; }
  };
  const ctxObj55h = {
    console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error,
    encodeURIComponent, decodeURIComponent, escape, unescape,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: makeLsT(store55h),
    document: doc55,
    location: { href: "https://local/home_study/index.html", pathname: "/home_study/index.html", search: "" },
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout: (fn) => { if (typeof fn === "function") queued55h.push(fn); return queued55h.length; },
    clearTimeout: () => {},
    SL: { _HOME_STUDY_ONLY: true },
    __SL_HOME_STUDY_EDITION__: true
  };
  ctxObj55h.window = ctxObj55h;
  ctxObj55h.globalThis = ctxObj55h;
  const ctx55h = vm.createContext(ctxObj55h);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase55_demo_archive_classhub.js"), "utf8"), ctx55h, { filename: "v18_phase55_demo_archive_classhub.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8"), ctx55h, { filename: "v18_home_study_standalone_shell.js" });
  for (const fn of queued55h.splice(0)) { try { fn(); } catch (_) { void _; } }
  if (ctxObj55h.SL.V18HomeStudyStandaloneShell) ctxObj55h.SL.V18HomeStudyStandaloneShell.openHomeHub();

  const p55h = ctxObj55h.SL.V18Phase55DemoArchiveClassHub;
  assert(p55h.unlockTeacherMode("2026").ok === false, "Home edition allowed teacher unlock");
  assert(p55h.ingestShareCodeBatch(c55).ok === false, "Home edition allowed class batch ingest");
  assert(p55h.analyzeClassMoyamoya({}).ok === false, "Home edition allowed class moyamoya analysis");
  assert(p55h.buildClassMoyamoyaCsv({}).ok === false, "Home edition allowed class CSV");
  assert(p55h.getFiveMinuteIntroGuide().edition === "home_study", "Home edition guide did not switch");
  assert(collectHtml55(body55).includes("hs-go-p55"), "Standalone shell missing hs-go-p55 card");

  const modal55 = p55h.openModal("classhub");
  assert(modal55 && doc55.getElementById("v18-p55-modal"), "Phase 55 modal failed to mount");
  assert(!collectHtml55(modal55).includes("p55-tab-classhub"), "Home edition rendered teacher classhub tab");
  let escStopped55 = false;
  listeners55h.keydown({ key: "Escape", stopPropagation: () => { escStopped55 = true; } });
  assert(escStopped55 && !doc55.getElementById("v18-p55-modal"), "Phase 55 safe Escape close failed");

  recordResult("48. Suite AT: Phase 55c 共有コード一括集約・導入3分板書/CSV & 家庭学習版完全遮断・シェルhs-go-p55", true, "SLCFG51/53/55 batch + 6-type board/prompt + formula-safe CSV + home guard + hs-go-p55 + safe Escape OK");
} catch (err) {
  recordResult("48. Suite AT: Phase 55c 共有コード一括集約・導入3分板書/CSV & 家庭学習版完全遮断・シェルhs-go-p55", false, err.message);
}


/* ============================================================================
 * 49. Suite AU: Phase 56a 授業研究協議シートA4(横/縦)・指導改善メモ・BOM/数式防御CSV・再ロック消去 & 56c SL.V18SharedCore
 * ============================================================================ */
try {
  const store56a = new Map();
  const ctxObj56a = {
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map,
    isFinite, parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
    localStorage: {
      getItem: (k) => (store56a.has(k) ? store56a.get(k) : null),
      setItem: (k, v) => store56a.set(k, String(v)),
      removeItem: (k) => store56a.delete(k)
    },
    SL: {}
  };
  ctxObj56a.window = ctxObj56a;
  ctxObj56a.globalThis = ctxObj56a;
  const ctx56a = vm.createContext(ctxObj56a);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx56a, { filename: "v18_phase56_lesson_srl_shared_core.js" });

  const core = ctxObj56a.SL.V18SharedCore;
  const p56 = ctxObj56a.SL.V18Phase56LessonSrlSharedCore;
  assert(core && p56, "Phase 56 / SharedCore failed to mount");

  /* 56c SharedCore tests */
  assert(core.fnv1aHex("test-56").length === 8, "FNV-1a length mismatch");
  assert(core.fromBase64Utf8(core.toBase64Utf8("星渡りの系譜56a・見方考え方")) === "星渡りの系譜56a・見方考え方", "UTF-8 Base64 roundtrip failed");
  const signed = core.encodeSignedCode("SLTEST:", "SALT56", { v: 1, msg: "検証" });
  assert(core.decodeSignedCode(signed, "SLTEST:", "SALT56", 1).ok === true, "Signed code decode failed");
  assert(core.decodeSignedCode(signed.slice(0, -1) + (signed.endsWith("0") ? "1" : "0"), "SLTEST:", "SALT56", 1).ok === false, "Signed code tamper not caught");
  const csvGuard = core.buildBomCsv(["項目", "値"], [["式テスト", "=CMD('calc')"], ["プラス", "+1+1"]]);
  assert(csvGuard.startsWith("\uFEFF") && csvGuard.includes("'=CMD") && csvGuard.includes("'+1+1"), "SharedCore CSV formula guard failed");
  const diag = core.auditEnvironment(null);
  assert(diag.ok && diag.passed === diag.total, "SharedCore self-audit failed");

  /* 56a Teacher lock guard, sheet build, A4 landscape/portrait, memos, CSV, lock wipe */
  assert(p56.buildLessonStudySheet({}).ok === false, "Lesson sheet allowed while locked");
  assert(p56.unlockTeacherMode("12").ok === false, "Short PIN accepted");
  assert(p56.unlockTeacherMode("2026").ok === true && p56.isTeacherUnlocked(), "Teacher unlock failed");

  const sheetLand = p56.buildLessonStudySheet({
    subject: "数学",
    unitName: "多角形の内角の和",
    moyamoyaType: "reason",
    beforeUnderstandingRate: 38,
    afterUnderstandingRate: 84,
    orientation: "landscape"
  });
  assert(sheetLand.ok && sheetLand.meta.subject === "算数・数学" && sheetLand.viewpointShift.deltaRate === 46, "Lesson sheet delta/subject normalize failed");

  const memo1 = p56.saveLessonStudyMemo({
    subject: "技術",
    unitName: "計測と制御",
    finding: "=HYPERLINK('http://bad') 条件分岐の意図が曖昧",
    nextTactic: "フローチャートを2人組で音読検証"
  });
  assert(memo1.ok && p56.getLessonStudyMemos().items.length === 1, "Lesson memo save failed");

  const a4Land = p56.renderLessonStudyA4Html(sheetLand);
  const a4Port = p56.renderLessonStudyA4Html({ subject: "家庭", orientation: "portrait" });
  assert(a4Land.ok && a4Land.html.includes("A4 landscape") && a4Land.html.includes("多角形の内角の和"), "A4 landscape HTML failed");
  assert(a4Port.ok && a4Port.html.includes("A4 portrait") && a4Port.html.includes("家庭"), "A4 portrait HTML failed");

  const lsCsv = p56.buildLessonStudyCsv(sheetLand);
  assert(lsCsv.ok && lsCsv.csv.startsWith("\uFEFF") && lsCsv.csv.includes("'=HYPERLINK") && lsCsv.rowCount === 2, "Lesson study CSV formula guard failed");

  const locked = p56.lockTeacherMode();
  assert(locked.ok && locked.clearedMemos && !p56.isTeacherUnlocked(), "Teacher lock failed");
  assert(p56.unlockTeacherMode("2026").ok && p56.getLessonStudyMemos().items.length === 0, "Teacher memos not wiped on re-lock");

  recordResult("49. Suite AU: Phase 56a 授業研究協議シートA4・指導改善メモ・CSV・再ロック消去 & 56c SL.V18SharedCore", true, "SharedCore(FNV/UTF8-B64/CSV/Audit) + A4 landscape/portrait + formula CSV + lock memory wipe OK");
} catch (err) {
  recordResult("49. Suite AU: Phase 56a 授業研究協議シートA4・指導改善メモ・CSV・再ロック消去 & 56c SL.V18SharedCore", false, err.message);
}

/* ============================================================================
 * 50. Suite AV: Phase 56b 自己調整「次の一手」・全10教科1タップノート・SLCFG56引き継ぎ & 家庭学習版完全遮断・hs-go-p56
 * ============================================================================ */
try {
  const store56b = new Map();
  const listeners56b = {};
  const queued56b = [];
  function mkEl56(tag) {
    return {
      tagName: String(tag || "div").toUpperCase(),
      id: "", className: "", innerHTML: "", textContent: "", style: {},
      children: [], parentNode: null,
      appendChild(ch) { ch.parentNode = this; this.children.push(ch); return ch; },
      removeChild(ch) { const i = this.children.indexOf(ch); if (i >= 0) this.children.splice(i, 1); ch.parentNode = null; },
      addEventListener() {}, removeEventListener() {},
      querySelector(sel) {
        if (sel.startsWith("#")) return findById56(this, sel.slice(1));
        return null;
      }
    };
  }
  function findById56(node, id) {
    if (!node) return null;
    if (node.id === id) return node;
    for (const ch of node.children || []) { const r = findById56(ch, id); if (r) return r; }
    return null;
  }
  function collectHtml56(node) {
    if (!node) return "";
    return String(node.id || "") + " " + String(node._html || "") + String(node.textContent || "") + (node.children || []).map(collectHtml56).join("");
  }
  const head56 = mkEl56("head");
  const body56 = mkEl56("body");
  const doc56 = {
    readyState: "complete",
    head: head56,
    body: body56,
    createElement: (t) => ensureMockEl(mkEl56(t)),
    createTextNode: mkMockText,
    getElementById: (id) => findById56(head56, id) || findById56(body56, id),
    addEventListener: (ev, fn) => { listeners56b[ev] = fn; },
    removeEventListener: (ev) => { delete listeners56b[ev]; }
  };
  const ctxObj56b = {
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map,
    isFinite, parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
    setTimeout: (fn) => { queued56b.push(fn); return 1; },
    clearTimeout: () => {},
    document: doc56,
    localStorage: {
      getItem: (k) => (store56b.has(k) ? store56b.get(k) : null),
      setItem: (k, v) => store56b.set(k, String(v)),
      removeItem: (k) => store56b.delete(k)
    },
    __SL_HOME_STUDY_EDITION__: true,
    SL: { HOME_STUDY_EDITION: true }
  };
  ctxObj56b.window = ctxObj56b;
  ctxObj56b.globalThis = ctxObj56b;
  const ctx56b = vm.createContext(ctxObj56b);

  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx56b, { filename: "v18_phase56_lesson_srl_shared_core.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8"), ctx56b, { filename: "v18_home_study_standalone_shell.js" });
  for (const fn of queued56b.splice(0)) { try { fn(); } catch (_) { void _; } }
  if (ctxObj56b.SL.V18HomeStudyStandaloneShell) ctxObj56b.SL.V18HomeStudyStandaloneShell.openHomeHub();

  const p56h = ctxObj56b.SL.V18Phase56LessonSrlSharedCore;
  /* 家庭学習版での教員機能完全遮断 */
  assert(p56h.isHomeStudyEdition() === true, "Home edition not detected");
  assert(p56h.unlockTeacherMode("2026").ok === false, "Home edition allowed teacher unlock");
  assert(p56h.buildLessonStudySheet({}).ok === false, "Home edition allowed lesson sheet");
  assert(p56h.saveLessonStudyMemo({ finding: "x" }).ok === false, "Home edition allowed lesson memo");
  assert(p56h.renderLessonStudyA4Html({}).ok === false, "Home edition allowed lesson A4");
  assert(p56h.buildLessonStudyCsv({}).ok === false, "Home edition allowed lesson CSV");
  assert(collectHtml56(body56).includes("hs-go-p56"), "Standalone shell missing hs-go-p56 card");

  /* 56b 自己調整作戦カード + 全10教科ワンタップノート + SLCFG56 往復＆改ざん検知 */
  assert(p56h.SUBJECTS_10.length === 10 && p56h.SUBJECTS_10.includes("技術") && p56h.SUBJECTS_10.includes("家庭"), "10-subject split missing");
  const recLow = p56h.recommendNextMoves({ subject: "国語", moyamoyaType: "concept", gradeBand: "elem_low" });
  assert(recLow.ok && recLow.cards.length === 2 && recLow.cards[0].headline.includes("だいさくせん"), "Grade-band SRL recommend failed");

  const sel = p56h.selectNextMove(recLow.cards[0].moveId, { subject: "国語", moyamoyaType: "concept", gradeBand: "elem_low" });
  assert(sel.ok && p56h.getActiveSrlPlan().moveId === recLow.cards[0].moveId, "SRL select failed");
  const stepRes = p56h.completeSrlStep(0, "たとえをかいてわかった");
  assert(stepRes.ok && stepRes.completedCount === 1, "SRL step complete failed");

  const presetsTech = p56h.getQuickNotePresets("技術");
  assert(presetsTech.viewpoints.length >= 3, "Tech presets missing");
  const qn = p56h.saveQuickPaperNote({ subject: "技術", viewpoint: presetsTech.viewpoints[0], moyamoyaType: "procedure", memo: "回路の安全条件を確認" });
  assert(qn.ok && p56h.getQuickPaperNotes({ subject: "技術" }).length === 1, "Quick paper note save failed");
  assert(p56h.saveQuickPaperNote({ subject: "理科", imageDataUrl: "a".repeat(270000) }).ok === false, "Oversized image not rejected");

  const enc56 = p56h.encodeShareCode56({ studentAlias: "Aさん" });
  assert(enc56.ok && enc56.code.startsWith("SLCFG56:"), "SLCFG56 encode failed");
  const dec56 = p56h.decodeShareCode56(enc56.code);
  assert(dec56.ok && dec56.payload.plan && dec56.payload.notes.length === 1, "SLCFG56 decode failed");
  const tamper56 = enc56.code.slice(0, -1) + (enc56.code.endsWith("a") ? "b" : "a");
  assert(p56h.decodeShareCode56(tamper56).ok === false, "SLCFG56 tamper not caught");

  /* 別端末想定のストア消去→importShareCode56復元 */
  store56b.clear();
  const imp56 = p56h.importShareCode56(enc56.code);
  assert(imp56.ok && imp56.restoredPlan && imp56.importedNotes === 1 && p56h.getQuickPaperNotes().length === 1, "SLCFG56 import failed");

  /* モーダル（教員タブ遮断・印刷/モバイル診断・安全Escape） */
  const modal56 = p56h.openModal("lesson");
  assert(modal56 && doc56.getElementById("v18-p56-modal"), "Phase 56 modal failed to mount");
  assert(!collectHtml56(modal56).includes("p56-tab-lesson"), "Home edition rendered teacher lesson tab");
  const envAudit = ctxObj56b.SL.V18SharedCore.auditEnvironment(doc56);
  assert(envAudit.ok && envAudit.styleMounted && envAudit.hasPrintCss && envAudit.hasMobileCss, "Print/Mobile CSS audit failed");

  let escStopped56 = false;
  listeners56b.keydown({ key: "Escape", stopPropagation: () => { escStopped56 = true; } });
  assert(escStopped56 && !doc56.getElementById("v18-p56-modal"), "Phase 56 safe Escape close failed");

  recordResult("50. Suite AV: Phase 56b 自己調整作戦・1タップノート・SLCFG56 & 家庭学習版完全遮断・hs-go-p56", true, "SRL 3-step + 10-subj quick note + SLCFG56 roundtrip/tamper + home teacher block + hs-go-p56 + Print/Mobile + Escape OK");
} catch (err) {
  recordResult("50. Suite AV: Phase 56b 自己調整作戦・1タップノート・SLCFG56 & 家庭学習版完全遮断・hs-go-p56", false, err.message);
}


/**
 * 51. Suite AW: Phase 57c SL.V18SharedCore v2 & Phase 57b 導入/展開/まとめ見方ログ・改善アクション・A4/CSV・SLLSN57匿名共有・再ロック消去
 */
try {
  const store57a = new Map();
  const ctxObj57a = {
    console, Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Error, parseInt, parseFloat, isNaN,
    Buffer,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: {
      getItem: (k) => (store57a.has(k) ? store57a.get(k) : null),
      setItem: (k, v) => { store57a.set(k, String(v)); },
      removeItem: (k) => { store57a.delete(k); }
    },
    window: null,
    document: { getElementById: () => null, addEventListener: () => {}, removeEventListener: () => {} }
  };
  ctxObj57a.window = ctxObj57a;
  ctxObj57a.SL = {};
  const ctx57a = vm.createContext(ctxObj57a);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx57a, { filename: "v18_phase56_lesson_srl_shared_core.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase57_srl_cycle_lesson_core_v2.js"), "utf8"), ctx57a, { filename: "v18_phase57_srl_cycle_lesson_core_v2.js" });

  const core2 = ctxObj57a.SL.V18SharedCore;
  const p57 = ctxObj57a.SL.V18Phase57SrlCycleLessonCoreV2;
  assert(core2 && core2._ver === 2, "SharedCore v2 missing");
  assert(core2.safeStorageSet("k57", { ok: 1 }).ok && core2.safeStorageGet("k57", null).ok === 1, "SharedCore v2 safeStorage failed");
  assert(core2.safeStorageRemove("k57").ok && core2.safeStorageGet("k57", "fb") === "fb", "SharedCore v2 safeStorageRemove failed");
  assert(core2.normalizeGradeBand("3") === "elem_mid" && core2.normalizeGradeBand("jhs") === "jhs", "normalizeGradeBand failed");
  const adopt = core2.auditSharedCoreAdoption();
  assert(adopt.ok && adopt.registeredPhases.includes("phase56") && adopt.registeredPhases.includes("phase57"), "SharedCore adoption audit failed");

  /* ロック中は57b教員API拒否 */
  assert(p57.recordLessonPhaseLog({ phase: "intro", viewpoint: "test" }).error === "teacher_locked", "Phase57b allowed log while locked");
  assert(p57.unlockTeacherMode("123").ok === false, "Short PIN accepted");
  assert(p57.unlockTeacherMode("2026").ok && p57.isTeacherUnlocked(), "Teacher unlock failed");

  /* 導入・展開・まとめログ＆次時/次単元改善アクション */
  assert(p57.recordLessonPhaseLog({ subject: "算数・数学", unitName: "多角形の内角の和", phase: "intro", viewpoint: "三角形への分割という見方", studentReaction: "五角形をどう分けるか迷い", teacherMove: "3分モヤモヤ共有" }).ok, "Intro log failed");
  assert(p57.recordLessonPhaseLog({ subject: "算数・数学", unitName: "多角形の内角の和", phase: "develop", viewpoint: "対角線による一般化", studentReaction: "n-2個の規則を発見", teacherMove: "紙ノート比較提示" }).ok, "Develop log failed");
  assert(p57.addUnitImprovementAction({ scope: "next_hour", subject: "算数・数学", unitName: "多角形の内角の和", phase: "summary", issue: "=SUM(A1)式表現の言語化不足", action: "まとめ2分で根拠1行記述を定着", evidence: "紙ノート比較ログ" }).ok, "Improvement action failed");

  const a4Land = p57.renderLessonImprovementA4Html({ orientation: "landscape" });
  const a4Port = p57.renderLessonImprovementA4Html({ orientation: "portrait" });
  assert(a4Land.ok && a4Land.html.includes("A4 landscape") && a4Land.html.includes("多角形の内角の和"), "Lesson A4 landscape failed");
  assert(a4Port.ok && a4Port.html.includes("A4 portrait"), "Lesson A4 portrait failed");

  const csv57 = p57.buildLessonImprovementCsv();
  assert(csv57.ok && csv57.csv.startsWith("\uFEFF") && csv57.csv.includes("'=SUM(A1)"), "Lesson BOM/formula-safe CSV failed");

  const anonEnc = p57.encodeAnonymousLessonCode57();
  assert(anonEnc.ok && anonEnc.code.startsWith("SLLSN57:"), "SLLSN57 encode failed");
  const anonDec = p57.decodeAnonymousLessonCode57(anonEnc.code);
  assert(anonDec.ok && anonDec.payload.phaseLogs.length === 2 && anonDec.payload.improvementActions.length === 1, "SLLSN57 decode failed");
  const badAnon = anonEnc.code.slice(0, -1) + (anonEnc.code.endsWith("a") ? "b" : "a");
  assert(p57.decodeAnonymousLessonCode57(badAnon).ok === false, "SLLSN57 tamper not detected");

  /* 再ロック時メモリ即時消去 */
  const lockRes = p57.lockTeacherMode();
  assert(lockRes.ok && lockRes.clearedLessonData && !p57.isTeacherUnlocked(), "Teacher lock wipe failed");
  assert(p57.unlockTeacherMode("2026").ok && p57.getLessonPhaseLogs().items.length === 0 && p57.getUnitImprovementActions().items.length === 0, "Teacher memory was not wiped on lock");

  recordResult("51. Suite AW: Phase 57c SL.V18SharedCore v2 & 57b 導入/展開/まとめログ・改善A4/CSV・SLLSN57・再ロック消去", true, "SharedCore v2 + 3-phase logs + A4 L/P + formula CSV + SLLSN57 tamper + lock wipe OK");
} catch (err) {
  recordResult("51. Suite AW: Phase 57c SL.V18SharedCore v2 & 57b 導入/展開/まとめログ・改善A4/CSV・SLLSN57・再ロック消去", false, err.message);
}

/**
 * 52. Suite AX: Phase 57a 自己調整サイクル4段階・週次A4・SLCFG57引き継ぎ & 家庭学習版完全遮断・シェルhs-go-p57・安全Escape
 */
try {
  const store57b = new Map();
  const listeners57b = {};
  const els57b = new Map();
  function makeEl57(tag) {
    const el = {
      tagName: String(tag || "div").toUpperCase(),
      id: "",
      _html: "",
      textContent: "",
      style: {},
      children: [],
      parentNode: null,
      attrs: {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      addEventListener(ev, fn) { this["on_" + ev] = fn; },
      appendChild(ch) {
        ch.parentNode = this;
        this.children.push(ch);
        if (ch.id) els57b.set(ch.id, ch);
        return ch;
      },
      removeChild(ch) {
        this.children = this.children.filter(c => c !== ch);
        if (ch.id) els57b.delete(ch.id);
      },
      querySelector() { return null; }
    };
    Object.defineProperty(el, "innerHTML", {
      get() { return this._html; },
      set(v) { this._html = String(v || ""); }
    });
    return el;
  }
  const head57 = makeEl57("head");
  const body57 = makeEl57("body");
  const doc57 = {
    head: head57,
    body: body57,
    createElement: (t) => ensureMockEl(makeEl57(t)),
    createTextNode: mkMockText,
    getElementById: (id) => els57b.get(id) || null,
    addEventListener: (ev, fn) => { listeners57b[ev] = fn; },
    removeEventListener: (ev) => { delete listeners57b[ev]; }
  };
  const ctxObj57b = {
    console, Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Error, parseInt, parseFloat, isNaN,
    Buffer,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    localStorage: {
      getItem: (k) => (store57b.has(k) ? store57b.get(k) : null),
      setItem: (k, v) => { store57b.set(k, String(v)); },
      removeItem: (k) => { store57b.delete(k); }
    },
    __SL_HOME_STUDY_EDITION__: true,
    window: null,
    document: doc57
  };
  ctxObj57b.window = ctxObj57b;
  ctxObj57b.SL = {};
  const ctx57b = vm.createContext(ctxObj57b);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx57b, { filename: "v18_phase56_lesson_srl_shared_core.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase57_srl_cycle_lesson_core_v2.js"), "utf8"), ctx57b, { filename: "v18_phase57_srl_cycle_lesson_core_v2.js" });

  const p57h = ctxObj57b.SL.V18Phase57SrlCycleLessonCoreV2;
  assert(p57h.isHomeStudyEdition() === true, "Home study edition flag not detected");

  /* 家庭学習版での57b教員API完全遮断 */
  assert(p57h.unlockTeacherMode("2026").error === "disabled_in_home_study_edition", "Home edition allowed teacher unlock");
  assert(p57h.recordLessonPhaseLog({ phase: "intro", viewpoint: "x" }).error === "disabled_in_home_study_edition", "Home edition allowed phase log");
  assert(p57h.encodeAnonymousLessonCode57().error === "disabled_in_home_study_edition", "Home edition allowed SLLSN57 encode");

  /* 57a 自己調整サイクル4段階（作戦→実践→紙ノート根拠→省察完結） */
  const st = p57h.startSrlCycle({ subject: "理科", unitName: "電流と磁界", gradeBand: "jhs", moveTitle: "図に矢印を描いて向きを確認する作戦" });
  assert(st.ok && st.cycle.stage === "plan", "Cycle start failed");
  const pr = p57h.recordCyclePractice(st.cycle.id, { minutes: 15, effortLevel: 4, doneSteps: 3, practiceMemo: "コイルの巻き方を作図" });
  assert(pr.ok && pr.cycle.stage === "practice", "Cycle practice failed");
  const ev = p57h.linkPaperNoteEvidence(st.cycle.id, { viewpointTag: "要因と関係づけ", evidenceText: "電流の向きを逆にすると針が反対に振れた図をノートに記録", alsoSaveQuickNote: true });
  assert(ev.ok && ev.cycle.stage === "evidence" && ev.bridgedP56 === true, "Cycle paper-note link failed");
  const ref = p57h.completeCycleReflection(st.cycle.id, { whatWorked: "矢印を色分けしたことで法則がつかめた", stillMoyamoya: "右ねじの向きを素早く判断したい", confidenceLevel: "mid" });
  assert(ref.ok && ref.cycle.status === "completed" && ref.nextCycleSeed && ref.nextCycleSeed.moveTitle.length > 0, "Cycle reflection failed");

  const wkA4 = p57h.renderWeeklyCycleA4Html({ gradeBand: "jhs" });
  assert(wkA4.ok && wkA4.summary.completionRate === 100 && wkA4.summary.evidenceRate === 100 && wkA4.html.includes("電流と磁界"), "Weekly A4 failed");

  /* SLCFG57 ラウンドトリップ＆改ざん検知 */
  const enc57 = p57h.encodeShareCode57({ gradeBand: "jhs" });
  assert(enc57.ok && enc57.code.startsWith("SLCFG57:") && enc57.count === 1, "SLCFG57 encode failed");
  const bad57 = enc57.code.slice(0, -1) + (enc57.code.endsWith("0") ? "1" : "0");
  assert(p57h.decodeShareCode57(bad57).ok === false, "SLCFG57 tamper not caught");
  store57b.clear();
  const imp57 = p57h.importShareCode57(enc57.code);
  assert(imp57.ok && imp57.importedCycles === 1 && p57h.getSrlCycles().length === 1, "SLCFG57 import failed");

  /* モーダル（家庭学習版で教員タブ非描画・安全Escape）＆シェルhs-go-p57 */
  const modal57 = p57h.openModal("lesson");
  assert(modal57 && doc57.getElementById("v18-p57-modal"), "Phase 57 modal failed to mount");
  assert(!doc57.getElementById("p57-tab-lesson") && !collectMockNodeSnapshot(modal57).includes("p57-tab-lesson"), "Home edition rendered teacher lesson tab");
  let esc57 = false;
  listeners57b.keydown({ key: "Escape", stopPropagation: () => { esc57 = true; } });
  assert(esc57 && !doc57.getElementById("v18-p57-modal"), "Phase 57 safe Escape failed");

  const shellSrc57 = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  assert(shellSrc57.includes("hs-go-p57") && shellSrc57.includes("V18Phase57SrlCycleLessonCoreV2"), "Home study shell missing hs-go-p57 hook");

  recordResult("52. Suite AX: Phase 57a 自己調整サイクル・週次A4・SLCFG57 & 家庭学習版完全遮断・hs-go-p57・安全Escape", true, "SRL 4-stage + p56 note bridge + Weekly A4 + SLCFG57 + home guard + hs-go-p57 + Escape OK");
} catch (err) {
  recordResult("52. Suite AX: Phase 57a 自己調整サイクル・週次A4・SLCFG57 & 家庭学習版完全遮断・hs-go-p57・安全Escape", false, err.message);
}


/* ============================================================================
 * 53. Suite AY: Phase 58c SL.V18SharedCore v2.1 整理 & 58b 単元横断統合・複数SLLSN57比較・3局面偏り・A4/CSV・SLLSN58・再ロック消去
 * ============================================================================ */
try {
  const store58a = new Map();
  const ctxObj58a = {
    console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
    Buffer,
    localStorage: {
      getItem: (k) => (store58a.has(k) ? store58a.get(k) : null),
      setItem: (k, v) => store58a.set(k, String(v)),
      removeItem: (k) => store58a.delete(k)
    },
    location: { pathname: "/index.html" },
    SL: {}
  };
  ctxObj58a.window = ctxObj58a;
  const ctx58a = vm.createContext(ctxObj58a);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx58a, { filename: "p56.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase57_srl_cycle_lesson_core_v2.js"), "utf8"), ctx58a, { filename: "p57.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase58_srl_zukan_unit_synthesis.js"), "utf8"), ctx58a, { filename: "p58.js" });

  const core58 = ctxObj58a.SL.V18SharedCore;
  const p57t = ctxObj58a.SL.V18Phase57SrlCycleLessonCoreV2;
  const p58t = ctxObj58a.SL.V18Phase58SrlZukanUnitSynthesis;

  /* 58c SharedCore v2.1 整理＆整合確認 */
  const adopt58 = core58.auditSharedCoreAdoption();
  assert(adopt58.ok && adopt58.coreVersion === 2 && adopt58.coreRevision >= 2, "SharedCore v2.1 audit failed");
  assert(adopt58.registeredPhases.includes("phase58") && adopt58.detectedPhases.includes("p58"), "Phase 58 not registered in SharedCore");
  const stripped = core58.stripPiiFields({ subject: "数学", studentName: "秘匿太郎", teacherName: "秘匿先生", note: "OK" });
  assert(!stripped.studentName && !stripped.teacherName && stripped.note === "OK", "stripPiiFields failed");
  const balThin = core58.computePhaseBalance({ intro: 2, develop: 3, summary: 0 });
  assert(balThin.status === "summary_thin" && balThin.total === 5, "computePhaseBalance summary_thin failed");

  /* Phase 57b で教員A・教員Bの匿名 SLLSN57 コードを2件生成 */
  assert(p57t.unlockTeacherMode("1234").ok, "P57 unlock A failed");
  assert(p57t.recordLessonPhaseLog({ subject: "数学", unitName: "一次関数", phase: "intro", viewpoint: "変化と対応", studentReaction: "表の増え方の規則に気づいた" }).ok, "P57 log A1");
  assert(p57t.recordLessonPhaseLog({ subject: "数学", unitName: "一次関数", phase: "develop", viewpoint: "グラフ表現", studentReaction: "傾きと切片を図で結びつけた" }).ok, "P57 log A2");
  assert(p57t.addUnitImprovementAction({ subject: "数学", unitName: "一次関数", scope: "next_hour", action: "終末に一般化の振り返り5分を確保" }).ok, "P57 act A");
  const codeA = p57t.encodeAnonymousLessonCode57({ subject: "数学", unitName: "一次関数" });
  assert(codeA.ok && codeA.code.startsWith("SLLSN57:"), "SLLSN57 A encode failed");
  p57t.lockTeacherMode();

  assert(p57t.unlockTeacherMode("1234").ok, "P57 unlock B failed");
  assert(p57t.recordLessonPhaseLog({ subject: "数学", unitName: "一次関数", phase: "intro", viewpoint: "変化と対応", studentReaction: "変化の割合を比較した" }).ok, "P57 log B1");
  assert(p57t.recordLessonPhaseLog({ subject: "数学", unitName: "一次関数", phase: "develop", viewpoint: "式の一般化", studentReaction: "y=ax+bへ統合した" }).ok, "P57 log B2");
  assert(p57t.recordLessonPhaseLog({ subject: "数学", unitName: "一次関数", phase: "summary", viewpoint: "日常事象のモデル化", studentReaction: "水道料金を一次関数で説明" }).ok, "P57 log B3");
  const codeB = p57t.encodeAnonymousLessonCode57({ subject: "数学", unitName: "一次関数" });
  assert(codeB.ok && codeB.code.startsWith("SLLSN57:"), "SLLSN57 B encode failed");
  p57t.lockTeacherMode();

  /* 58b ロックガード・複数SLLSN57統合・重複防止・比較・合意メモ・A4・CSV・SLLSN58・再ロック消去 */
  assert(p58t.ingestAnonymousLessonCode57(codeA.code).error === "teacher_locked", "P58b allowed ingest while locked");
  assert(p58t.unlockTeacherMode("12").error === "pin_too_short", "P58b allowed short PIN");
  assert(p58t.unlockTeacherMode("2468").ok && p58t.isTeacherUnlocked(), "P58b unlock failed");

  const ingA = p58t.ingestAnonymousLessonCode57(codeA.code, { teacherLabel: "教員A" });
  const ingADup = p58t.ingestAnonymousLessonCode57(codeA.code, { teacherLabel: "教員A" });
  const ingB = p58t.ingestAnonymousLessonCode57(codeB.code, { teacherLabel: "教員B" });
  assert(ingA.ok && !ingA.duplicate && ingADup.ok && ingADup.duplicate && ingB.ok && ingB.totalSources === 2, "P58b multi-SLLSN57 ingest/dedup failed");

  const cm = p58t.addConsensusMemo({
    subject: "数学",
    unitName: "一次関数",
    agreedStrength: "=SUM(A1:A2)表とグラフの往還で変化と対応が機能した",
    sharedChallenge: "まとめ局面の時間確保に差がある",
    nextUnitDesign: "次単元では終末5分の一般化タイムを共通設計",
    ownerRole: "数学部会"
  });
  assert(cm.ok && cm.total === 1, "P58b consensus memo failed");

  const rep58 = p58t.buildUnitSynthesisReport({ subject: "数学", unitName: "一次関数" });
  assert(rep58.ok && rep58.report.sourceCount === 2 && rep58.report.totalLogs === 5, "P58b synthesis report counts failed");
  assert(rep58.report.commonViewpoints.includes("変化と対応") && rep58.report.divergentViewpoints.length >= 2, "P58b viewpoint comparison failed");

  const a4Land = p58t.renderUnitSynthesisA4Html({ subject: "数学", unitName: "一次関数", orientation: "landscape" });
  const a4Port = p58t.renderUnitSynthesisA4Html({ subject: "数学", unitName: "一次関数", orientation: "portrait" });
  assert(a4Land.ok && a4Land.orientation === "landscape" && a4Land.html.includes("教員A") && a4Land.html.includes("数学部会"), "P58b A4 landscape failed");
  assert(a4Port.ok && a4Port.orientation === "portrait", "P58b A4 portrait failed");

  const csv58 = p58t.buildUnitSynthesisCsv({ subject: "数学", unitName: "一次関数" });
  assert(csv58.ok && csv58.csv.startsWith("\uFEFF") && csv58.csv.includes("'=SUM(A1:A2)"), "P58b BOM/formula-guard CSV failed");

  const encU58 = p58t.encodeUnitConsensusCode58({ subject: "数学", unitName: "一次関数" });
  assert(encU58.ok && encU58.code.startsWith("SLLSN58:"), "SLLSN58 encode failed");
  const badU58 = encU58.code.slice(0, -1) + (encU58.code.endsWith("0") ? "1" : "0");
  assert(p58t.decodeUnitConsensusCode58(badU58).ok === false, "SLLSN58 tamper not caught");
  const decU58 = p58t.decodeUnitConsensusCode58(encU58.code);
  assert(decU58.ok && decU58.payload.sourceCount === 2 && decU58.payload.commonViewpoints.includes("変化と対応"), "SLLSN58 decode failed");

  /* 再ロック時メモリ完全消去検証 */
  const locked58 = p58t.lockTeacherMode();
  assert(locked58.ok && locked58.clearedUnitData === true && !p58t.isTeacherUnlocked(), "P58b lock failed");
  assert(p58t.unlockTeacherMode("2468").ok, "P58b re-unlock failed");
  assert(p58t.getIngestedLessonSources().items.length === 0 && p58t.getConsensusMemos().items.length === 0, "P58b memory not wiped on re-lock");

  recordResult("53. Suite AY: Phase 58c SharedCore v2.1 & 58b 単元横断統合・複数SLLSN57比較・A4/CSV・SLLSN58・再ロック消去", true, "SharedCore v2.1 + multi-SLLSN57 + balance + consensus A4/BOM-CSV + SLLSN58 + lock wipe OK");
} catch (err) {
  recordResult("53. Suite AY: Phase 58c SharedCore v2.1 & 58b 単元横断統合・複数SLLSN57比較・A4/CSV・SLLSN58・再ロック消去", false, err.message);
}

/* ============================================================================
 * 54. Suite AZ: Phase 58a 次の一手自動継承・効いた作戦マイ図鑑・SLCFG58 & 家庭学習版完全遮断・hs-go-p58・安全Escape
 * ============================================================================ */
try {
  const store58b = new Map();
  const els58 = new Map();
  const listeners58b = {};
  const makeEl58 = (tag) => ({
    tagName: String(tag || "div").toUpperCase(),
    _id: "",
    get id() { return this._id; },
    set id(v) { this._id = String(v); els58.set(this._id, this); },
    innerHTML: "",
    textContent: "",
    parentNode: null,
    appendChild(c) { c.parentNode = this; if (c.id) els58.set(c.id, c); return c; },
    removeChild(c) { if (c.id) els58.delete(c.id); c.parentNode = null; return c; }
  });
  const doc58 = {
    head: makeEl58("head"),
    body: makeEl58("body"),
    createElement: (t) => ensureMockEl(makeEl58(t)),
    createTextNode: mkMockText,
    getElementById: (id) => els58.get(id) || null
  };
  const ctxObj58b = {
    console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
    Buffer,
    document: doc58,
    localStorage: {
      getItem: (k) => (store58b.has(k) ? store58b.get(k) : null),
      setItem: (k, v) => store58b.set(k, String(v)),
      removeItem: (k) => store58b.delete(k)
    },
    addEventListener: (ev, fn) => { listeners58b[ev] = fn; },
    removeEventListener: (ev) => { delete listeners58b[ev]; },
    location: { pathname: "/home_study/index.html" },
    SL: { V18HomeStudyStandaloneShell: { _ver: 2 } }
  };
  ctxObj58b.window = ctxObj58b;
  const ctx58b = vm.createContext(ctxObj58b);
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase56_lesson_srl_shared_core.js"), "utf8"), ctx58b, { filename: "p56.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase57_srl_cycle_lesson_core_v2.js"), "utf8"), ctx58b, { filename: "p57.js" });
  vm.runInContext(fs.readFileSync(path.join(PACK_DIR, "v18_phase58_srl_zukan_unit_synthesis.js"), "utf8"), ctx58b, { filename: "p58.js" });

  const p57h = ctxObj58b.SL.V18Phase57SrlCycleLessonCoreV2;
  const p58h = ctxObj58b.SL.V18Phase58SrlZukanUnitSynthesis;

  /* 家庭学習版での教員機能完全遮断 */
  assert(p58h.isHomeStudyEdition() === true, "Home edition not detected in P58");
  assert(p58h.unlockTeacherMode("1234").error === "disabled_in_home_study_edition", "Home edition allowed P58 teacher unlock");
  assert(p58h.ingestAnonymousLessonCode57("SLLSN57:dummy").error === "disabled_in_home_study_edition", "Home edition allowed SLLSN57 ingest");
  assert(p58h.buildUnitSynthesisReport().error === "disabled_in_home_study_edition", "Home edition allowed unit report");
  assert(p58h.encodeUnitConsensusCode58().error === "disabled_in_home_study_edition", "Home edition allowed SLLSN58 encode");

  /* Phase 57a サイクル完結 → 58a 効いた作戦マイ図鑑へ自動収穫 → 次の一手自動継承 */
  const c1 = p57h.startSrlCycle({ subject: "算数・数学", unitName: "図形の証明", gradeBand: "jhs", moveTitle: "仮定と結論を2色で図に書き込む作戦" });
  assert(c1.ok, "P57 start cycle failed");
  assert(p57h.recordCyclePractice(c1.cycle.id, { minutes: 20, effortLevel: 5, doneSteps: 3 }).ok, "P57 practice failed");
  assert(p57h.linkPaperNoteEvidence(c1.cycle.id, { viewpointTag: "論理的な筋道", evidenceText: "合同条件の根拠を矢印でつないだ図をノートに記録", alsoSaveQuickNote: false }).ok, "P57 evidence failed");
  assert(p57h.completeCycleReflection(c1.cycle.id, {
    whatWorked: "仮定と結論の色分けで合同条件がすぐ見つかった",
    stillMoyamoya: "直角三角形の合同条件の使い分け",
    confidenceLevel: "high",
    nextMoveSuggestion: "仮定と結論を2色で図に書き込む作戦"
  }).ok, "P57 reflection failed");

  const harv = p58h.harvestZukanFromCycles();
  assert(harv.ok && harv.addedCount === 1 && harv.totalEntries === 1 && harv.seedCount >= 1, "P58a harvest failed");
  const seeds = p58h.getInheritedNextMoveSeeds({ subject: "算数・数学" });
  assert(seeds.length === 1 && seeds[0].moveTitle.includes("2色で図に書き込む"), "P58a inherited seed missing");

  const inh = p58h.startInheritedCycle({ subject: "算数・数学", nextUnitName: "直角三角形の合同" });
  assert(inh.ok && inh.cycle && inh.cycle.unitName === "直角三角形の合同" && inh.reusedZukanId.length > 0, "P58a inherited cycle start failed");
  const zList = p58h.getZukanEntries({ subject: "算数・数学", viewpointTag: "論理的な筋道" });
  assert(zList.length === 1 && zList[0].reuseCount === 1, "P58a zukan reuseCount not incremented");

  /* 学年帯別A4図鑑＆SLCFG58ラウンドトリップ・改ざん検知 */
  const a4Low = p58h.renderZukanA4Html({ gradeBand: "low" });
  const a4Jhs = p58h.renderZukanA4Html({ gradeBand: "jhs" });
  assert(a4Low.ok && a4Low.html.includes("きいた さくせん まいずかん"), "P58a A4 low gradeBand failed");
  assert(a4Jhs.ok && a4Jhs.html.includes("仮定と結論を2色で図に書き込む作戦") && a4Jhs.summary.evidenceBackedRate === 100, "P58a A4 jhs failed");

  const enc58 = p58h.encodeShareCode58({ gradeBand: "jhs" });
  assert(enc58.ok && enc58.code.startsWith("SLCFG58:") && enc58.entryCount === 1, "SLCFG58 encode failed");
  const bad58 = enc58.code.slice(0, -1) + (enc58.code.endsWith("0") ? "1" : "0");
  assert(p58h.decodeShareCode58(bad58).ok === false, "SLCFG58 tamper not caught");
  store58b.clear();
  const imp58 = p58h.importShareCode58(enc58.code);
  assert(imp58.ok && imp58.importedEntries === 1 && p58h.getZukanEntries().length === 1, "SLCFG58 import failed");

  /* モーダル（家庭学習版で教員タブ非描画・安全Escape）＆シェルhs-go-p58 */
  const modal58 = p58h.openModal("unit");
  assert(modal58 && doc58.getElementById("v18-p58-modal"), "Phase 58 modal failed to mount");
  assert(!doc58.getElementById("p58-tab-unit") && !collectMockNodeSnapshot(modal58).includes("p58-tab-unit"), "Home edition rendered teacher unit tab");
  let esc58 = false;
  listeners58b.keydown({ key: "Escape", stopPropagation: () => { esc58 = true; } });
  assert(esc58 && !doc58.getElementById("v18-p58-modal"), "Phase 58 safe Escape failed");

  const shellSrc58 = fs.readFileSync(path.join(PACK_DIR, "v18_home_study_standalone_shell.js"), "utf8");
  assert(shellSrc58.includes("hs-go-p58") && shellSrc58.includes("V18Phase58SrlZukanUnitSynthesis") && shellSrc58.includes("_denyP58"), "Home study shell missing hs-go-p58/guard");

  recordResult("54. Suite AZ: Phase 58a 次の一手継承・作戦マイ図鑑・SLCFG58 & 家庭学習版完全遮断・hs-go-p58・安全Escape", true, "Next-move inherit + Zukan + Grade A4 + SLCFG58 + home guard + hs-go-p58 + Escape OK");
} catch (err) {
  recordResult("54. Suite AZ: Phase 58a 次の一手継承・作戦マイ図鑑・SLCFG58 & 家庭学習版完全遮断・hs-go-p58・安全Escape", false, err.message);
}

const allFailed = RESULTS.filter(r => !r.ok);
console.log(`\n=== Regression Summary: ${RESULTS.length - allFailed.length}/${RESULTS.length} PASSED ===`);
if (allFailed.length > 0) { process.exitCode = 1; }

}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exitCode = 1;
});

// Phase 59 Suites BA-BB: Real verification (SLCFG59, SLLSN59, BOM CSV formula guard, queue, guardian A4)
import vmP59 from "node:vm";
import fsP59 from "node:fs";
function runPhase59Suites() {
  const code = fsP59.readFileSync("v11_packs/v18_phase59_home_review_guardian_a4.js", "utf8");
  const sandbox = {
    globalThis: null,
    window: {},
    localStorage: { _m: new Map(), removeItem(k) { this._m.delete(k); } },
    Buffer
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vmP59.runInNewContext(code, sandbox, { filename: "v18_phase59_home_review_guardian_a4.js" });

  const mod = sandbox.SL && sandbox.SL.V18Phase59HomeReviewGuardianA4;
  const core = sandbox.SL && sandbox.SL.V18SharedCore;
  if (!mod || !core || core.version !== "2.2") throw new Error("Suite BA: SharedCore v2.2 / P59 API missing");

  const cfgToken = mod.encodeConfig({ intervals: [0, 1, 3, 7] });
  if (!cfgToken.startsWith("SLCFG59:") || cfgToken.length <= 8) throw new Error("Suite BA: SLCFG59 invalid");

  const snap = mod.parseSnapshot("SLLSN59:demo_snapshot_v1");
  if (!snap || snap.ok !== true || mod.parseSnapshot("SLLSN58:wrong") !== null) {
    throw new Error("Suite BA: SLLSN59 validation failed");
  }

  const queue = mod.buildReviewQueue([
    { id: "u1", mastered: true, stage: 3, phaseBias: 0 },
    { id: "u2", mastered: false, stage: 0, phaseBias: 2 }
  ], 1700000000000);
  if (queue[0].id !== "u2") throw new Error("Suite BA: review queue priority failed");

  const csv = mod.toBomCsv([["unit", "note"], ["u2", "=CMD()", "+1", "-2", "@SUM(A1)", "\tX"]]);
  if (!csv.startsWith("\uFEFF") || !csv.includes("'=CMD()") || !csv.includes("'@SUM(A1)")) {
    throw new Error("Suite BB: BOM CSV formula guard failed");
  }

  const htmlA4 = mod.renderGuardianSummaryHtml({ title: "テストA4", completedCount: 4, queueCount: 2 });
  if (!htmlA4.includes('data-print="a4"') || !htmlA4.includes("テストA4")) {
    throw new Error("Suite BB: guardian A4 render failed");
  }

  const modal = mod.openModal("guardian_a4");
  if (!modal || modal.route !== "hs-go-p59" || core.phase59.teacherApiBlocked !== true) {
    throw new Error("Suite BB: hs-go-p59 / teacher guard failed");
  }
  console.log("[PASS] Suite BA: Phase 59 SLCFG59/SLLSN59 & SRS Queue OK");
  console.log("[PASS] Suite BB: Phase 59 BOM CSV Formula Guard & Guardian A4/hs-go-p59 OK");

      // Phase 61: decodeConfig normal/tamper checks
      if (typeof mod.decodeConfig !== "function") {
        throw new Error("Suite BB: decodeConfig missing");
      }
      const decodedCfg = mod.decodeConfig(cfgToken);
      if (!decodedCfg || decodedCfg.ok === false) {
        throw new Error("Suite BB: decodeConfig valid payload failed");
      }
      const tamperedCases = [
        "",
        "INVALID:abc",
        "SLCFG59:",
        "SLCFG59:tampered_payload_000",
        "SLCFG59:" + "A".repeat(4096),
      ];
      for (const bad of tamperedCases) {
        let rejected = false;
        try {
          const res = mod.decodeConfig(bad);
          rejected = !res || res.ok === false || res.valid === false;
        } catch (_) {
          rejected = true;
        }
        if (!rejected) {
          throw new Error("Suite BB: decodeConfig must reject tampered input: " + bad.slice(0, 32));
        }
      }

      // Phase 61: mountUiModal(mode, payload) VM mock checks
      if (typeof mod.mountUiModal !== "function") {
        throw new Error("Suite BB: mountUiModal missing");
      }
      const createdNodes = [];
      const makeEl = (tag) => {
        const el = {
          tagName: String(tag).toUpperCase(),
          style: {},
          dataset: {},
          innerHTML: "",
          textContent: "",
          value: "",
          children: [],
          classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
          setAttribute(k, v) { this[k] = v; },
          getAttribute(k) { return this[k] ?? null; },
          addEventListener() {},
          removeEventListener() {},
          appendChild(child) { this.children.push(child); return child; },
          querySelector() { return makeEl("div"); },
          querySelectorAll() { return []; },
          remove() { this._removed = true; },
        };
        return el;
      };
      const mockDoc = {
        body: Object.assign(makeEl("body"), {
          appendChild(el) { createdNodes.push(el); return el; },
          removeChild(el) {
            const i = createdNodes.indexOf(el);
            if (i >= 0) createdNodes.splice(i, 1);
          },
        }),
        head: Object.assign(makeEl("head"), {
          appendChild(el) { createdNodes.push(el); return el; },
        }),
        createElement: (t) => ensureMockEl(makeEl(t)),
        createTextNode: mkMockText,
        querySelector() { return null; },
        querySelectorAll() { return []; },
        getElementById() { return null; },
      };
      sandbox.document = mockDoc;
      for (const mode of ["scheduler", "guardian_a4", "decode"]) {
        const mounted = mod.mountUiModal(mode, { source: "suite_bb_p61", clearRelock: true });
        if (mounted && typeof mounted.close === "function") mounted.close();
      }
      console.log("[PASS] Suite BB: Phase 61 decodeConfig & mountUiModal mock OK");

    // Phase 62: strict DOM mount/getElementById/close/relock checks
    {
      const nodesById = new Map();
      const created = [];
      let removeItemCalls = 0;
      const makeNode = (tag) => {
        const node = {
          tagName: String(tag).toUpperCase(),
          id: "",
          style: {},
          dataset: {},
          innerHTML: "",
          textContent: "",
          value: "",
          children: [],
          _listeners: {},
          classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
          setAttribute(k, v) {
            this[k] = v;
            if (k === "id") {
              this.id = v;
              nodesById.set(v, this);
            }
          },
          getAttribute(k) { return this[k] ?? null; },
          addEventListener(ev, fn) {
            this._listeners[ev] = this._listeners[ev] || [];
            this._listeners[ev].push(fn);
          },
          dispatchEvent(evObj) {
            const list = this._listeners[evObj.type] || [];
            for (const fn of list) fn.call(this, evObj);
          },
          appendChild(child) {
            this.children.push(child);
            if (child && child.id) nodesById.set(child.id, child);
            return child;
          },
          querySelector(sel) {
            if (sel === "[data-p59-close]") {
              return {
                addEventListener(ev, fn) {
                  this._closeFn = fn;
                },
                click() {
                  if (this._closeFn) this._closeFn();
                  node.remove();
                }
              };
            }
            if (sel === "[data-p59-cfg-input]") {
              return { value: cfgToken, addEventListener() {} };
            }
            if (sel === "[data-p59-cfg-out]") {
              return { textContent: "" };
            }
            return null;
          },
          querySelectorAll() { return []; },
          remove() {
            this._removed = true;
            if (this.id) nodesById.delete(this.id);
          }
        };
        return node;
      };
      const strictDoc = {
        body: Object.assign(makeNode("body"), {
          appendChild(el) {
            created.push(el);
            if (el && el.id) nodesById.set(el.id, el);
            return el;
          },
          removeChild(el) {
            const i = created.indexOf(el);
            if (i >= 0) created.splice(i, 1);
          }
        }),
        head: Object.assign(makeNode("head"), {
          appendChild(el) {
            created.push(el);
            if (el && el.id) nodesById.set(el.id, el);
            return el;
          }
        }),
        createElement: makeNode,
        getElementById(id) { return nodesById.get(id) || null; },
        querySelector() { return null; },
        querySelectorAll() { return []; }
      };
      sandbox.document = strictDoc;
      sandbox.localStorage = {
        _m: new Map([
          ["sl_v18_p57_lock", "1"],
          ["sl_v18_p58_lock", "1"],
          ["sl_v18_p59_lock", "1"]
        ]),
        removeItem(k) {
          removeItemCalls += 1;
          this._m.delete(k);
        }
      };
      const mounted = mod.mountUiModal("guardian_a4", { title: "検証A4", completedCount: 3, queueCount: 1 });
      if (!mounted || mounted.mounted !== true || !nodesById.has("sl-p59-modal")) {
        throw new Error("Suite BB: Phase 62 modal not mounted in getElementById");
      }
      if (!nodesById.has("sl-p59-print-style")) {
        throw new Error("Suite BB: Phase 62 print style not mounted");
      }
      if (removeItemCalls < 3 || sandbox.localStorage._m.size !== 0) {
        throw new Error("Suite BB: Phase 62 lock keys were not cleared");
      }
      const hostNode = nodesById.get("sl-p59-modal");
      const closeNode = hostNode.querySelector("[data-p59-close]");
      closeNode.click();
      if (!hostNode._removed || nodesById.has("sl-p59-modal")) {
        throw new Error("Suite BB: Phase 62 close did not remove modal");
      }
      console.log("[PASS] Suite BB: Phase 62 DOM/relock strict checks OK");

    // Phase 63: diagnoseConfigCode reason classification & tab state checks
    if (typeof mod.diagnoseConfigCode !== "function") {
      throw new Error("Suite BB: Phase 63 diagnoseConfigCode missing");
    }
    const diagEmpty = mod.diagnoseConfigCode("");
    const diagPrefix = mod.diagnoseConfigCode("INVALID:x");
    const diagLong = mod.diagnoseConfigCode("SLCFG59:" + "A".repeat(4097));
    const diagOk = mod.diagnoseConfigCode(cfgToken);
    if (diagEmpty.reason !== "empty" || diagPrefix.reason !== "prefix_mismatch" || diagLong.reason !== "too_long" || !diagOk.ok) {
      throw new Error("Suite BB: Phase 63 diagnoseConfigCode reason mismatch");
    }
    const tabCalls = [];
    const tabDoc = {
      body: {
        innerHTML: "",
        appendChild() {},
        removeChild() {}
      },
      head: { appendChild() {} },
      createElement(tag) {
        return {
          tagName: String(tag).toUpperCase(),
          style: {},
          dataset: {},
          setAttribute(k, v) { this[k] = v; },
          getAttribute(k) { return this[k] ?? null; },
          addEventListener() {},
          appendChild() {},
          remove() {}
        };
      },
      getElementById() {
        return {
          id: "sl-p59-modal",
          innerHTML: "",
          remove() {},
          querySelector(sel) {
            if (sel === "[data-p59-mode]") {
              return { setAttribute(k, v) { tabCalls.push(v); } };
            }
            return null;
          },
          querySelectorAll() { return []; }
        };
      },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    };
    sandbox.document = tabDoc;
    const mountedP63 = mod.mountUiModal("scheduler", { title: "P63", completedCount: 1, queueCount: 1 });
    if (typeof mountedP63.setTab === "function") {
      mountedP63.setTab("decode");
    }
    if (!tabCalls.includes("decode")) {
      throw new Error("Suite BB: Phase 63 tab state did not update");
    }
    console.log("[PASS] Suite BB: Phase 63 tab state & error diagnostics OK");
      // Phase 64: decode focus, error code attr & Escape keynav checks
      let p64FocusCount = 0;
      let p64Removed = false;
      let p64ErrAttr = "";
      let p64KeyHandler = null;
      const p64Listeners = {};
      const p64Input = {
        value: "INVALID:x",
        addEventListener(ev, fn) { p64Listeners[ev] = fn; },
        focus() { p64FocusCount += 1; }
      };
      const p64Out = {
        dataset: {},
        _text: "",
        setAttribute(k, v) { if (k === "data-p59-error-code") p64ErrAttr = String(v); },
        set textContent(v) { this._text = String(v); },
        get textContent() { return this._text; }
      };
      const p64DecodeTab = {
        _click: null,
        getAttribute(k) { return k === "data-p59-tab" ? "decode" : null; },
        setAttribute() {},
        addEventListener(ev, fn) { if (ev === "click") this._click = fn; }
      };
      const p64Host = {
        id: "sl-p59-modal",
        innerHTML: "",
        setAttribute() {},
        remove() { p64Removed = true; },
        querySelector(sel) {
          if (sel === "[data-p59-mode]") return { setAttribute() {}, getAttribute() { return "scheduler"; } };
          if (sel === "[data-p59-cfg-input]") return p64Input;
          if (sel === "[data-p59-cfg-out]") return p64Out;
          if (sel === "[data-p59-close]") return { addEventListener() {} };
          if (sel === "[data-p59-print]") return { addEventListener() {} };
          return null;
        },
        querySelectorAll(sel) {
          if (sel === "[data-p59-tab]") return [p64DecodeTab];
          return [];
        }
      };
      const p64Doc = {
        body: { innerHTML: "", appendChild() {}, removeChild() {} },
        head: { appendChild() {} },
        createElement(tag) {
          return { tagName: String(tag).toUpperCase(), style: {}, dataset: {}, setAttribute() {}, getAttribute() { return null; }, addEventListener() {}, appendChild() {}, remove() {} };
        },
        getElementById(id) { return id === "sl-p59-modal" ? p64Host : null; },
        addEventListener(ev, fn) { if (ev === "keydown") p64KeyHandler = fn; },
        removeEventListener() {}
      };
      sandbox.document = p64Doc;
      mod.mountUiModal("scheduler", { title: "P64", completedCount: 1, queueCount: 1 });
      if (typeof p64DecodeTab._click === "function") p64DecodeTab._click();
      if (p64FocusCount < 1) throw new Error("Suite BB: Phase 64 decode focus not called");
      if (typeof p64Listeners.change === "function") p64Listeners.change();
      const observedCode = p64ErrAttr || p64Out.dataset.p59ErrorCode || "";
      if (observedCode !== "prefix_mismatch" || !p64Out.textContent.includes("無効なSLCFG59コードです")) {
        throw new Error("Suite BB: Phase 64 error code/reason mismatch: " + observedCode + " / " + p64Out.textContent);
      }
      if (typeof p64KeyHandler !== "function") throw new Error("Suite BB: Phase 64 keydown handler not registered");
      p64KeyHandler({ key: "Escape" });
      if (!p64Removed) throw new Error("Suite BB: Phase 64 Escape did not close modal");
      console.log("[PASS] Suite BB: Phase 64 decode focus, error code attr & Escape keynav OK");

    }

}
runPhase59Suites();
