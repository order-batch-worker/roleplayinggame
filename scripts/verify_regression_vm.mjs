#!/usr/bin/env node
"use strict";

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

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
      try { fn(); } catch (_) {}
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
    if (!el || !part) return false;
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
          for (const ch of node.children) {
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
    createElement: createEl,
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
  console.log("=== Phase 43 Cross-Mode Regression & Bundle Verification ===");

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
      if (/^v18_phase43_/.test(f) || f === "v18_full_save_transfer.js") {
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
  console.log(`\n=== Regression Summary: ${RESULTS.length - failed.length}/${RESULTS.length} PASSED ===`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exitCode = 1;
});
