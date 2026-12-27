import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const packPath = "v11_packs/v19_quiz_srs_loop_pro.js";
const packSrc = fs.readFileSync(packPath, "utf8");
const idxSrc = fs.readFileSync("index.html", "utf8");
const builderSrc = fs.readFileSync("build_home_study_app.js", "utf8");

// [1] Static security & baseline gates
assert(!/<\/(?:script|body|html)>/i.test(packSrc), "禁止リテラル閉じタグなし");
assert(!/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval)\b/.test(packSrc), "DOM直接シンク/eval なし");
assert(!/catch\s*(?:\([^)]*\))?\s*\{\s*\}/.test(packSrc), "空catch なし");
assert(builderSrc.includes('SHELL_ANCHOR_BASE = "v18_phase59_home_review_guardian_a4.js"'), "SHELL_ANCHOR_BASE 維持");
assert(builderSrc.includes('"v19_explore_growth.js"') && builderSrc.includes('"v18_battle_cinematic_pro.js"'), "RPG専用除外リスト維持");
assert(idxSrc.includes('<script src="v11_packs/v19_quiz_srs_loop_pro.js?v=169"></script>'), "index.html に Phase 169 スクリプト読込あり");
assert(idxSrc.includes('var rightText = q.explain || (q.mode === "k2" ? q.target.k2 : q.target.t2);'), "runArenaStreak 不正解時解説保持");
console.log("PASS [1]: 静的セキュリティ・ビルダー境界・index.html配線を確認");

function createEnv(opts = {}) {
  const store = {};
  const els = {};
  const makeNode = (tag) => {
    const n = {
      tagName: String(tag || "div").toUpperCase(),
      id: "", className: "", textContent: "", value: "", type: "", disabled: false, selected: false,
      style: {}, attrs: {}, children: [], childNodes: [], parentNode: null, firstChild: null, lastChild: null,
      listeners: {},
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k]; },
      addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
      appendChild(c) {
        c.parentNode = this;
        this.children.push(c);
        this.childNodes = this.children;
        this.firstChild = this.children[0] || null;
        this.lastChild = this.children[this.children.length - 1] || null;
        if (c.id) els[c.id] = c;
        return c;
      },
      removeChild(c) {
        const i = this.children.indexOf(c);
        if (i >= 0) { this.children.splice(i, 1); c.parentNode = null; }
        this.childNodes = this.children;
        this.firstChild = this.children[0] || null;
        this.lastChild = this.children[this.children.length - 1] || null;
        if (c.id) delete els[c.id];
        return c;
      }
    };
    return n;
  };
  const doc = {
    readyState: "complete",
    head: makeNode("head"),
    body: makeNode("body"),
    createElement: makeNode,
    getElementById: (id) => els[id] || null,
    addEventListener: () => {}
  };
  const units = {
    101: { id: 101, item: "分数のたし算", subject: "算数・数学", grade: "小4", domain: "数と計算", k2: "同分母の加法", t2: "図で説明" },
    435: { id: 435, item: "鎌倉幕府の成立", subject: "社会", grade: "中・歴史", domain: "歴史", k2: "守護と地頭", t2: "時代の変化" },
    708: { id: 708, item: "荒城の月", subject: "音楽", grade: "中・音楽", domain: "表現", k2: "旋律の特徴", t2: "表現の工夫" }
  };
  const state = { discovered: {}, mastered: {}, quizGrades: opts.quizGrades || ["小4", "中1", "中2"] };
  const ctx = {
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, RegExp, Error, isNaN, isFinite,
    setTimeout: (fn) => { return fn; }, clearTimeout: () => {},
    Buffer,
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    document: doc,
    window: null,
    SL: {
      _HOME_STUDY_ONLY: Boolean(opts.homeStudyOnly),
      DB: {
        getById: (id) => units[Number(id)] || null,
        random: () => units[101],
        generateQuiz: function (target, diffOverride) {
          const u = target || units[101];
          return {
            target: u, mode: "student", diffId: diffOverride || "normal",
            prompt: "【" + u.subject + "】" + u.item + " の問題",
            explain: "解説: " + u.k2,
            choices: [
              { text: "正解肢", correct: true, full: "正解肢" },
              { text: "誤答肢", correct: false, full: "誤答肢" }
            ]
          };
        }
      },
      State: {
        get: () => state,
        getDifficultyId: () => "normal",
        discover: (id) => { const n = !state.discovered[id]; state.discovered[id] = true; return n; },
        master: (id) => { state.discovered[id] = true; const n = !state.mastered[id]; state.mastered[id] = true; return n; }
      },
      HiramekiV9: {
        getUnitGrades: (u) => {
          if (!u) return [];
          if (u.id === 435) return ["中1"];
          if (u.id === 708) return ["中2"];
          return [u.grade];
        },
        getPublicCriterionGuideForQuiz: (u) => ({ gradeLabel: u && u.id === 435 ? "中1" : (u && u.id === 708 ? "中2" : (u ? u.grade : "")), text: "見方・考え方を働かせる" })
      },
      CurriculumSchedule: {
        isLearned: (id) => Number(id) === 101 || Number(id) === 435,
        isLikelyUnlearned: (id) => Number(id) === 708
      },
      QuizSwap: {
        createSession: (q) => ({ quiz: q })
      },
      V14Quiz: {
        pickFallbackConcrete: (u) => u ? {
          unit: u, diff: 2, question: u.item + " の具体問", explain: "解説: " + u.k2,
          choices: [{ text: "A", correct: true }, { text: "B", correct: false }]
        } : null,
        generate: (u, diffId) => {
          const target = u || units[708];
          return {
            target, mode: "student", diffId: diffId || "normal",
            prompt: "【" + target.subject + "】" + target.item,
            explain: "解説: " + target.k2,
            choices: [{ text: "A", correct: true }, { text: "B", correct: false }]
          };
        }
      }
    }
  };
  globalThis.window = globalThis;
  globalThis.document = ctx.document;
  globalThis.localStorage = ctx.localStorage;
  globalThis.SL = ctx.SL;
  globalThis.setTimeout = ctx.setTimeout;
  globalThis.clearTimeout = ctx.clearTimeout;
  for (const f of [
    "v11_packs/v18_phase47_srs_cert_pro.js",
    "v11_packs/v18_phase50_portfolio_remedial_pro.js",
    "v11_packs/v18_phase59_home_review_guardian_a4.js",
    "v11_packs/v19_quiz_srs_loop_pro.js"
  ]) {
    const abs = path.resolve(f);
    delete require.cache[abs];
    require(abs);
  }
  return { ctx, SL: ctx.SL, store, doc, els, state, units };
}

// [2] Non-quiz discover must NOT pollute P47 / P50
const env = createEnv({ homeStudyOnly: false });
const { SL, units } = env;
assert.strictEqual(SL.State.discover(708), true, "discover 戻り値維持");
assert.strictEqual(SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded, 0, "非クイズ discover は自動記録しない");
assert.strictEqual(Object.keys(SL.V18Phase47SrsCertPro.loadSrsState().items).length, 0, "非クイズ discover は P47 未記録");
console.log("PASS [2]: 非クイズ discover の誤記録遮断を確認");

// [3] DB.generateQuiz -> wrong (discover) & correct (master) flow into P47 + P50 + Meta
SL.DB.generateQuiz(units[435], "normal");
SL.State.discover(435);
SL.DB.generateQuiz(units[435], "normal");
SL.State.discover(435); // 2nd wrong -> core_scaffold / streakWrong=2
const p47AfterWrong = SL.V18Phase47SrsCertPro.loadSrsState().items["435"];
assert(p47AfterWrong && p47AfterWrong.box === 0 && p47AfterWrong.lastScore < 70, "不正解が P47 SRS box=0 で記録");
const p50Plan = SL.V18Phase50PortfolioRemedialPro.getRemedialPlan({ limit: 10 });
const p50Item435 = p50Plan.queue.find((x) => x.unitId === "435");
assert(p50Item435 && p50Item435.tier === "core_scaffold", "連続不正解が P50 core_scaffold へ自動分類");
// duplicate discover without new quiz must not double count
const countBeforeDup = SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded;
SL.State.discover(435);
assert.strictEqual(SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded, countBeforeDup, "未消費外 discover の二重記録なし");
// QuizSwap.createSession (openHiramekiQuiz path) -> master
SL.QuizSwap.createSession({ unit: units[101], diff: 3 }, { subject: "算数・数学", tierObj: { tier: 3 } });
assert.strictEqual(SL.State.master(101), true, "master 戻り値維持");
const p47Item101 = SL.V18Phase47SrsCertPro.loadSrsState().items["101"];
assert(p47Item101 && p47Item101.box >= 1 && p47Item101.lastScore >= 75, "正解が P47 SRS box>=1 で記録");
console.log("PASS [3]: generateQuiz / QuizSwap → State.master/discover → P47/P50 自動連動を確認");

// [4] Unified queue priority, stalled/hesitant classification, Grade9 stats
const recStalled = SL.V19QuizSrsLoop.recordQuizOutcome({ unitId: 708, unitName: "荒城の月", subject: "音楽", correct: false, elapsedMs: 18000, hintsUsed: 0, source: "p169_review", allowRapid: true });
assert(recStalled.ok && recStalled.p47Ok && recStalled.p50Ok && recStalled.grade === "中2", "9学年中2分離・P47/P50書込成功");
const recHes = SL.V19QuizSrsLoop.recordQuizOutcome({ unitId: 101, unitName: "分数のたし算", subject: "算数・数学", correct: true, elapsedMs: 5000, hintsUsed: 1, source: "p169_review", allowRapid: true });
assert(recHes.score === 78, "ヒント使用正解は hesitant スコア78");
const uQueue = SL.V19QuizSrsLoop.getUnifiedReviewQueue({ limit: 10 });
assert(uQueue.length >= 2 && uQueue[0].unitId === "435" && uQueue[0].grade === "中1" && uQueue[0].learnedStatus === "learned", "優先度キュー先頭が既習・重点足場の中1単元#435");
const gStats = SL.V19QuizSrsLoop.getGradeCurriculumStats();
assert.strictEqual(gStats.slice(0, 9).length, 9, "小1〜中3の9学年バケットを生成");
const stJ1 = gStats.find((x) => x.grade === "中1");
assert(stJ1 && stJ1.coreScaffoldCount >= 1, "中1重点足場件数を集計");
console.log("PASS [4]: 統合優先度キュー・stalled/hesitant判定・9学年集計を確認");

// [5] Phase 59 buildReviewQueue integration & V14Quiz steering
const p59Out = SL.V18Phase59HomeReviewGuardianA4.buildReviewQueue([
  { id: 101, name: "分数", mastered: true, stage: 1 },
  { id: 435, name: "鎌倉幕府", mastered: false, stage: 0 }
]);
const p59_435 = p59Out.find((x) => x.id === 435);
assert(p59_435 && p59_435.remedialTier === "core_scaffold" && p59_435.grade === "中1" && typeof p59_435.dueAt === "number", "Phase 59 復習キューへ SRS/弱点/学年メタ統合");
SL.V19QuizSrsLoop.setAdaptiveReviewRate(1);
const steeredQ = SL.V14Quiz.generate(null, "normal");
assert(steeredQ && steeredQ.target && steeredQ.target.id === 435 && steeredQ.remedialMeta && steeredQ.remedialMeta.remedialTier === "core_scaffold", "V14Quiz.generate(null) が最優先弱点単元へステアリング");
const explicitQ = SL.V14Quiz.generate(units[708], "normal");
assert(explicitQ && explicitQ.target && explicitQ.target.id === 708, "明示指定 targetItem は上書きしない");
console.log("PASS [5]: Phase 59 統合・V14Quiz ステアリング＆明示指定保持を確認");

// [6] Phase 169-B: core_engine / adaptive_director hooks & stale cleanup + RPG modal
const coreSrc = fs.readFileSync("v11_packs/v11_core_engine.js", "utf8");
const adapSrc = fs.readFileSync("v11_packs/v12_adaptive_director.js", "utf8");
assert(coreSrc.includes("_p169ElapsedMs") && coreSrc.includes("window.SL.State.discover(quiz.unit.id)"), "v11_core_engine 誤答・所要時間連携");
assert(adapSrc.includes("_p169Due") && adapSrc.includes("recordQuizOutcome(") && adapSrc.includes("hintsUsed: usedHint ? 1 : 0"), "v12_adaptive_director SRS参照・recordQuizOutcome連携");
SL.QuizSwap.createSession({ unit: units[708], diff: 2 }, { subject: "音楽", tierObj: { tier: 2 } });
const beforeDirect = SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded;
SL.V19QuizSrsLoop.recordQuizOutcome({ unitId: 708, unitName: "荒城の月", subject: "音楽", correct: true, elapsedMs: 4000, hintsUsed: 0, source: "adaptive_director", allowRapid: true });
assert.strictEqual(SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded, beforeDirect + 1, "adaptive_director 直接記録 +1");
SL.State.discover(708);
assert.strictEqual(SL.V19QuizSrsLoop.loadMeta().stats.totalRecorded, beforeDirect + 1, "残留 activeById クリアにより二重記録なし");
const openRes = SL.V19QuizSrsLoop.openModal("queue");
assert(openRes.ok && openRes.mounted && env.doc.getElementById(SL.V19QuizSrsLoop.MODAL_ID), "RPG側で DOM API モーダル描画成功");
assert.strictEqual(SL.V19QuizSrsLoop.getDiagErrors().length, 0, "診断エラー0件");
console.log("PASS [6]: Phase 169-B 配線・残留セッション掃除・DOM API モーダルを確認");

// [7] Home Study standalone guard
const hsEnv = createEnv({ homeStudyOnly: true });
assert.strictEqual(hsEnv.SL.V19QuizSrsLoop.shouldShowRpgBadge(), false, "家庭学習単独版では RPG バッジ無効");
assert.strictEqual(hsEnv.doc.getElementById(hsEnv.SL.V19QuizSrsLoop.PILL_ID), null, "家庭学習単独版では DOM ピル未マウント");
console.log("PASS [7]: 家庭学習単独版ガードを確認");

console.log("\nALL_PHASE169_PASSED 7/7");
