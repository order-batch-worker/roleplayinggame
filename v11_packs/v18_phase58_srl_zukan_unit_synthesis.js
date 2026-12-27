/* ============================================================================
 * Star Lineage DX - Phase 58
 * 58a: 自己調整サイクル「次の一手」自動継承・効いた作戦マイ図鑑・SLCFG58
 * 58b: 単元横断「見方・考え方」統合・複数教員SLLSN57比較・A4/CSV/SLLSN58
 *      （家庭学習版では完全遮断＆再ロック時メモリ完全消去）
 * 58c: SL.V18SharedCore v2.1 非破壊整理・共通PII除去/局面バランス診断層
 * ============================================================================ */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  var SL = (window.SL = window.SL || {});

  /* -------------------------------------------------------------------------
   * Phase 58c: SL.V18SharedCore v2.1 非破壊拡張（既存v2 APIは一切破壊しない）
   * ------------------------------------------------------------------------- */
  var core = SL.V18SharedCore || {};

  function fallbackFnv1aHex(str) {
    var h = 0x811c9dc5;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }

  function fallbackEscapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripPiiFields(obj) {
    var forbidden = {
      studentName: 1, name: 1, email: 1, phone: 1, studentId: 1,
      personalMemo: 1, teacherName: 1, address: 1, birthday: 1
    };
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(stripPiiFields);
    var out = {};
    Object.keys(obj).forEach(function (k) {
      if (!forbidden[k]) out[k] = obj[k];
    });
    return out;
  }

  function isHomeStudyEnv() {
    try {
      if (typeof window !== "undefined") {
        if (window.__SL_HOME_STUDY_ONLY__) return true;
        if (window.SL && window.SL.V18HomeStudyStandaloneShell) return true;
        if (window.location && typeof window.location.pathname === "string" &&
            window.location.pathname.indexOf("home_study") >= 0) {
          return true;
        }
      }
    } catch (err) { void err; }
    return false;
  }

  function computePhaseBalance(phaseCounts) {
    var pc = phaseCounts || {};
    var intro = Math.max(0, Number(pc.intro) || 0);
    var develop = Math.max(0, Number(pc.develop) || 0);
    var summary = Math.max(0, Number(pc.summary) || 0);
    var total = intro + develop + summary;
    if (total === 0) {
      return {
        intro: 0, develop: 0, summary: 0, total: 0,
        introPct: 0, developPct: 0, summaryPct: 0,
        status: "empty",
        diagnosis: "記録がまだありません。導入・展開・まとめの3局面で児童生徒の見方・考え方発揮を記録してください。"
      };
    }
    var introPct = Math.round((intro / total) * 100);
    var developPct = Math.round((develop / total) * 100);
    var summaryPct = Math.max(0, 100 - introPct - developPct);
    var status = "balanced";
    var diagnosis = "導入・展開・まとめの3局面バランスが良好です。単元全体で見方・考え方が循環しています。";
    if (summary === 0 || summaryPct < 18) {
      status = "summary_thin";
      diagnosis = "まとめ局面の見方・考え方発揮ログが薄めです。終末5分の振り返り・一般化の場を意識的に確保しましょう。";
    } else if (introPct > 50) {
      status = "intro_heavy";
      diagnosis = "導入局面へ偏っています。展開での協働追究や見方の比較場面の記録を厚くすると改善点が見えやすくなります。";
    } else if (develop === 0 || developPct < 25) {
      status = "develop_thin";
      diagnosis = "展開局面のログが少なめです。課題追究や対話の中で見方が更新された瞬間を重点的に拾いましょう。";
    }
    return {
      intro: intro,
      develop: develop,
      summary: summary,
      total: total,
      introPct: introPct,
      developPct: developPct,
      summaryPct: summaryPct,
      status: status,
      diagnosis: diagnosis
    };
  }

  var prevAuditAdoption = typeof core.auditSharedCoreAdoption === "function" ? core.auditSharedCoreAdoption : null;

  function auditSharedCoreAdoptionV21() {
    var base = prevAuditAdoption ? prevAuditAdoption() : {
      ok: true, coreVersion: core._ver || 2, registeredCount: 0,
      registeredPhases: [], detectedPhases: [], missingApis: []
    };
    var detected = Array.isArray(base.detectedPhases) ? base.detectedPhases.slice() : [];
    if (SL.V18Phase58SrlZukanUnitSynthesis && detected.indexOf("p58") < 0) {
      detected.push("p58");
    }
    var v21Apis = ["stripPiiFields", "isHomeStudyEnv", "computePhaseBalance"];
    var missingV21 = v21Apis.filter(function (k) {
      return typeof SL.V18SharedCore[k] !== "function";
    });
    var missingAll = (base.missingApis || []).concat(missingV21);
    return {
      ok: missingAll.length === 0 && (base.registeredCount || 0) >= 1,
      coreVersion: SL.V18SharedCore._ver || 2,
      coreRevision: SL.V18SharedCore._rev || 2,
      registeredCount: base.registeredCount || 0,
      registeredPhases: base.registeredPhases || [],
      detectedPhases: detected,
      missingApis: missingAll,
      consolidatedHelpers: v21Apis
    };
  }

  SL.V18SharedCore = Object.assign({}, core, {
    _ver: core._ver || 2,
    _rev: 2,
    fnv1aHex: core.fnv1aHex || fallbackFnv1aHex,
    escapeHtml: core.escapeHtml || fallbackEscapeHtml,
    stripPiiFields: stripPiiFields,
    isHomeStudyEnv: isHomeStudyEnv,
    computePhaseBalance: computePhaseBalance,
    auditSharedCoreAdoption: auditSharedCoreAdoptionV21
  });

  var shared = SL.V18SharedCore;
  if (typeof shared.registerPhaseAdapter === "function") {
    shared.registerPhaseAdapter("phase58", {
      ver: 1,
      usesCsv: true,
      usesPrint: true,
      usesStorage: true,
      usesSignedCode: true,
      usesPiiGuard: true
    });
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function esc(s) {
    return shared.escapeHtml(s);
  }

  function normGrade(gb) {
    return typeof shared.normalizeGradeBand === "function" ? shared.normalizeGradeBand(gb) : (gb || "jhs");
  }

  function sGet(key, defVal) {
    if (typeof shared.safeStorageGet === "function") return shared.safeStorageGet(key, defVal);
    try {
      var raw = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
      return raw ? JSON.parse(raw) : defVal;
    } catch (_) {
      return defVal;
    }
  }

  function sSet(key, val) {
    if (typeof shared.safeStorageSet === "function") return shared.safeStorageSet(key, val);
    try {
      if (typeof localStorage === "undefined") return { ok: false, error: "no_storage" };
      localStorage.setItem(key, JSON.stringify(val));
      return { ok: true };
    } catch (_) {
      return { ok: false, error: "storage_write_failed" };
    }
  }

  function wrapA4(opts) {
    if (typeof shared.wrapA4PrintHtml === "function") return shared.wrapA4PrintHtml(opts);
    var o = opts || {};
    var ori = o.orientation === "landscape" ? "landscape" : "portrait";
    return "<!DOCTYPE html><html lang='ja'><head><meta charset='utf-8'><title>" + esc(o.title || "") +
      "</title><style>@page{size:A4 " + ori + ";margin:10mm;}body{font-family:sans-serif;font-size:11px;}</style></head><body>" +
      String(o.bodyHtml || "") + "<" + "/body><" + "/html>";
  }

  function isHomeStudyEdition() {
    return shared.isHomeStudyEnv();
  }

  /* -------------------------------------------------------------------------
   * 定数
   * ------------------------------------------------------------------------- */
  var MODAL_ID = "v18-p58-modal";
  var STYLE_ID = "v18-p58-style";
  var STORAGE_ZUKAN = "SL_P58_SRL_ZUKAN_V1";
  var SHARE_PREFIX_58 = "SLCFG58:";
  var SHARE_SALT_58 = "SL_P58_ZUKAN_SALT_V1";
  var UNIT_PREFIX_58 = "SLLSN58:";
  var UNIT_SALT_58 = "SL_P58_UNIT_SALT_V1";
  var MAX_ZUKAN = 80;
  var MAX_SEEDS = 30;
  var MAX_UNIT_SOURCES = 40;
  var MAX_CONSENSUS = 60;

  var GRADE_LABELS = {
    low: {
      title: "きいた さくせん まいずかん",
      seedHeading: "つぎに つかう さくせん",
      hint: "うまく いった やりかたを もう いちど つかってみよう！"
    },
    mid: {
      title: "きいた作戦マイ図鑑",
      seedHeading: "次の作戦のたね",
      hint: "ノートに残した工夫を、次の学習でも生かしてみよう。"
    },
    high: {
      title: "効いた作戦マイ図鑑",
      seedHeading: "引き継ぐ「次の一手」",
      hint: "手応えのあった作戦とノート根拠を振り返り、次の単元へつなげよう。"
    },
    jhs: {
      title: "自己調整「効いた作戦」マイ図鑑",
      seedHeading: "自動継承された次の一手",
      hint: "紙ノート根拠付きの有効方略を再活用し、単元をまたいで学びを調整しましょう。"
    }
  };

  /* -------------------------------------------------------------------------
   * Phase 58a: 学習者サイクル「次の一手」自動継承・作戦マイ図鑑・SLCFG58
   * ------------------------------------------------------------------------- */
  function loadZukanStore() {
    var raw = sGet(STORAGE_ZUKAN, null);
    if (!raw || typeof raw !== "object") {
      return { entries: [], queuedSeeds: [], updatedAt: "" };
    }
    return {
      entries: Array.isArray(raw.entries) ? raw.entries : [],
      queuedSeeds: Array.isArray(raw.queuedSeeds) ? raw.queuedSeeds : [],
      updatedAt: String(raw.updatedAt || "")
    };
  }

  function saveZukanStore(store) {
    var clean = {
      entries: (store.entries || []).slice(0, MAX_ZUKAN),
      queuedSeeds: (store.queuedSeeds || []).slice(0, MAX_SEEDS),
      updatedAt: nowIso()
    };
    return sSet(STORAGE_ZUKAN, clean);
  }

  function normalizeText(s, maxLen) {
    return String(s == null ? "" : s).trim().slice(0, maxLen || 200);
  }

  function makeCardKey(subject, moveTitle) {
    return normalizeText(subject, 30) + "::" + normalizeText(moveTitle, 120).toLowerCase();
  }

  function getZukanEntries(opts) {
    var o = opts || {};
    var store = loadZukanStore();
    return store.entries.filter(function (e) {
      if (o.subject && e.subject !== o.subject) return false;
      if (o.gradeBand && e.gradeBand !== normGrade(o.gradeBand)) return false;
      if (o.viewpointTag) {
        var tags = Array.isArray(e.viewpointTags) ? e.viewpointTags : [];
        if (tags.indexOf(o.viewpointTag) < 0) return false;
      }
      if (o.keyword) {
        var kw = String(o.keyword).toLowerCase();
        var hay = (e.moveTitle + " " + e.whatWorked + " " + e.paperEvidenceSummary + " " + e.unitName).toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      return true;
    });
  }

  function addZukanEntry(opts) {
    var o = opts || {};
    var moveTitle = normalizeText(o.moveTitle, 140);
    var whatWorked = normalizeText(o.whatWorked, 240);
    if (!moveTitle || !whatWorked) {
      return { ok: false, error: "empty_zukan_fields" };
    }
    var subject = normalizeText(o.subject || "数学", 30);
    var unitName = normalizeText(o.unitName || "学習単元", 80);
    var gradeBand = normGrade(o.gradeBand || "jhs");
    var tags = Array.isArray(o.viewpointTags)
      ? o.viewpointTags.map(function (t) { return normalizeText(t, 40); }).filter(Boolean).slice(0, 6)
      : (o.viewpointTag ? [normalizeText(o.viewpointTag, 40)] : []);
    var evidence = normalizeText(o.paperEvidenceSummary || "", 220);
    var conf = (o.confidenceLevel === "high" || o.confidenceLevel === "low") ? o.confidenceLevel : "mid";

    var store = loadZukanStore();
    var cardKey = makeCardKey(subject, moveTitle);
    var existingIdx = -1;
    for (var i = 0; i < store.entries.length; i++) {
      if ((o.sourceCycleId && store.entries[i].sourceCycleId === o.sourceCycleId) ||
          makeCardKey(store.entries[i].subject, store.entries[i].moveTitle) === cardKey) {
        existingIdx = i;
        break;
      }
    }

    var now = nowIso();
    if (existingIdx >= 0) {
      var prev = store.entries[existingIdx];
      var mergedTags = prev.viewpointTags ? prev.viewpointTags.slice() : [];
      tags.forEach(function (t) { if (mergedTags.indexOf(t) < 0) mergedTags.push(t); });
      prev.whatWorked = whatWorked;
      if (evidence) prev.paperEvidenceSummary = evidence;
      prev.viewpointTags = mergedTags.slice(0, 6);
      prev.confidenceLevel = conf;
      prev.updatedAt = now;
      saveZukanStore(store);
      return { ok: true, updated: true, entry: prev, total: store.entries.length };
    }

    var entry = {
      id: "zk58_" + shared.fnv1aHex(cardKey + "|" + now).slice(0, 8),
      subject: subject,
      unitName: unitName,
      gradeBand: gradeBand,
      moveTitle: moveTitle,
      whatWorked: whatWorked,
      viewpointTags: tags,
      paperEvidenceSummary: evidence,
      confidenceLevel: conf,
      reuseCount: Math.max(0, Number(o.reuseCount) || 0),
      sourceCycleId: normalizeText(o.sourceCycleId || "", 60),
      createdAt: now,
      updatedAt: now
    };
    store.entries.unshift(entry);
    saveZukanStore(store);
    return { ok: true, updated: false, entry: entry, total: Math.min(store.entries.length, MAX_ZUKAN) };
  }

  function harvestZukanFromCycles(opts) {
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (!p57 || typeof p57.getSrlCycles !== "function") {
      return { ok: false, error: "p57_unavailable" };
    }
    var cycles = p57.getSrlCycles(opts || {});
    var added = 0;
    var updated = 0;
    var store = loadZukanStore();
    var queuedSeeds = store.queuedSeeds.slice();

    cycles.forEach(function (c) {
      if (!c || c.status !== "completed" || !c.reflection || !c.reflection.whatWorked) return;
      var evList = Array.isArray(c.evidenceNotes) ? c.evidenceNotes : [];
      var tags = [];
      var evTexts = [];
      evList.forEach(function (ev) {
        if (ev.viewpointTag && tags.indexOf(ev.viewpointTag) < 0) tags.push(ev.viewpointTag);
        if (ev.evidenceText) evTexts.push(ev.evidenceText);
      });
      var res = addZukanEntry({
        subject: c.subject,
        unitName: c.unitName,
        gradeBand: c.gradeBand,
        moveTitle: c.moveTitle,
        whatWorked: c.reflection.whatWorked,
        viewpointTags: tags,
        paperEvidenceSummary: evTexts.join(" / ").slice(0, 220),
        confidenceLevel: c.reflection.confidenceLevel,
        sourceCycleId: c.id
      });
      if (res.ok) {
        if (res.updated) updated++;
        else added++;
      }
      if (c.nextCycleSeed && c.nextCycleSeed.moveTitle) {
        var seedId = "sd_" + shared.fnv1aHex(c.id + "|" + c.nextCycleSeed.moveTitle);
        var exists = queuedSeeds.some(function (s) { return s.id === seedId; });
        if (!exists) {
          queuedSeeds.unshift({
            id: seedId,
            sourceCycleId: c.id,
            subject: c.nextCycleSeed.subject || c.subject,
            unitName: c.nextCycleSeed.unitName || c.unitName,
            gradeBand: normGrade(c.nextCycleSeed.gradeBand || c.gradeBand),
            moveTitle: normalizeText(c.nextCycleSeed.moveTitle, 160),
            inheritedMoyamoya: normalizeText(c.nextCycleSeed.inheritedMoyamoya || "", 180),
            createdAt: c.updatedAt || nowIso()
          });
        }
      }
    });

    var latestStore = loadZukanStore();
    latestStore.queuedSeeds = queuedSeeds.slice(0, MAX_SEEDS);
    saveZukanStore(latestStore);
    return {
      ok: true,
      scannedCycles: cycles.length,
      addedCount: added,
      updatedCount: updated,
      totalEntries: latestStore.entries.length,
      seedCount: latestStore.queuedSeeds.length
    };
  }

  function getInheritedNextMoveSeeds(opts) {
    var o = opts || {};
    var seeds = [];
    var seen = {};
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (p57 && typeof p57.getSrlCycles === "function") {
      p57.getSrlCycles().forEach(function (c) {
        if (!c || !c.nextCycleSeed || !c.nextCycleSeed.moveTitle) return;
        var k = makeCardKey(c.nextCycleSeed.subject || c.subject, c.nextCycleSeed.moveTitle);
        if (seen[k]) return;
        seen[k] = 1;
        seeds.push({
          id: "sd_" + shared.fnv1aHex(c.id + "|" + c.nextCycleSeed.moveTitle),
          sourceCycleId: c.id,
          subject: c.nextCycleSeed.subject || c.subject,
          unitName: c.nextCycleSeed.unitName || c.unitName,
          gradeBand: normGrade(c.nextCycleSeed.gradeBand || c.gradeBand),
          moveTitle: normalizeText(c.nextCycleSeed.moveTitle, 160),
          inheritedMoyamoya: normalizeText(c.nextCycleSeed.inheritedMoyamoya || "", 180),
          createdAt: c.updatedAt || nowIso()
        });
      });
    }
    var store = loadZukanStore();
    store.queuedSeeds.forEach(function (sd) {
      if (!sd || !sd.moveTitle) return;
      var k = makeCardKey(sd.subject, sd.moveTitle);
      if (seen[k]) return;
      seen[k] = 1;
      seeds.push(sd);
    });
    return seeds.filter(function (sd) {
      if (o.subject && sd.subject !== o.subject) return false;
      if (o.gradeBand && sd.gradeBand !== normGrade(o.gradeBand)) return false;
      return true;
    });
  }

  function markZukanReused(entryId) {
    var store = loadZukanStore();
    for (var i = 0; i < store.entries.length; i++) {
      if (store.entries[i].id === entryId) {
        store.entries[i].reuseCount = (Number(store.entries[i].reuseCount) || 0) + 1;
        store.entries[i].lastReusedAt = nowIso();
        saveZukanStore(store);
        return { ok: true, entry: store.entries[i] };
      }
    }
    return { ok: false, error: "entry_not_found" };
  }

  function startInheritedCycle(opts) {
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (!p57 || typeof p57.startSrlCycle !== "function") {
      return { ok: false, error: "p57_unavailable" };
    }
    var o = opts || {};
    var seed = null;
    if (o.moveTitle) {
      seed = {
        subject: normalizeText(o.subject || "数学", 30),
        unitName: normalizeText(o.unitName || "継続単元", 80),
        gradeBand: normGrade(o.gradeBand || "jhs"),
        moveTitle: normalizeText(o.moveTitle, 160),
        inheritedMoyamoya: normalizeText(o.inheritedMoyamoya || "", 180),
        sourceCycleId: normalizeText(o.sourceCycleId || "", 60)
      };
    } else {
      var list = getInheritedNextMoveSeeds(o);
      if (list.length === 0) return { ok: false, error: "no_inherited_seed" };
      seed = list[0];
    }

    var started = p57.startSrlCycle({
      subject: seed.subject,
      unitName: o.nextUnitName ? normalizeText(o.nextUnitName, 80) : seed.unitName,
      gradeBand: seed.gradeBand,
      moveTitle: seed.moveTitle,
      moyamoya: seed.inheritedMoyamoya
    });
    if (!started || !started.ok) return started || { ok: false, error: "start_failed" };

    var incrementedId = "";
    if (o.zukanEntryId) {
      var r = markZukanReused(o.zukanEntryId);
      if (r.ok) incrementedId = o.zukanEntryId;
    } else {
      var store = loadZukanStore();
      var match = store.entries.find(function (e) {
        return e.sourceCycleId === seed.sourceCycleId ||
          makeCardKey(e.subject, e.moveTitle) === makeCardKey(seed.subject, seed.moveTitle);
      });
      if (match) {
        markZukanReused(match.id);
        incrementedId = match.id;
      }
    }
    return {
      ok: true,
      inheritedFrom: seed.sourceCycleId || "",
      seed: seed,
      cycle: started.cycle,
      reusedZukanId: incrementedId
    };
  }

  function buildZukanSummary(opts) {
    var entries = getZukanEntries(opts);
    var seeds = getInheritedNextMoveSeeds(opts);
    var total = entries.length;
    var withEvidence = 0;
    var totalReuses = 0;
    var bySubject = {};
    var vpCounts = {};
    entries.forEach(function (e) {
      if (e.paperEvidenceSummary) withEvidence++;
      totalReuses += Number(e.reuseCount) || 0;
      bySubject[e.subject] = (bySubject[e.subject] || 0) + 1;
      (e.viewpointTags || []).forEach(function (t) {
        vpCounts[t] = (vpCounts[t] || 0) + 1;
      });
    });
    var topViewpoints = Object.keys(vpCounts).map(function (k) {
      return { tag: k, count: vpCounts[k] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 6);
    return {
      totalEntries: total,
      evidenceBackedRate: total > 0 ? Math.round((withEvidence / total) * 100) : 0,
      totalReuses: totalReuses,
      pendingSeeds: seeds.length,
      bySubject: bySubject,
      topViewpoints: topViewpoints
    };
  }

  function renderZukanA4Html(opts) {
    var o = opts || {};
    var gb = normGrade(o.gradeBand || "jhs");
    var labels = GRADE_LABELS[o.gradeBand] || GRADE_LABELS[gb] || GRADE_LABELS.jhs;
    var entries = getZukanEntries(o);
    var seeds = getInheritedNextMoveSeeds(o).slice(0, 5);
    var sum = buildZukanSummary(o);

    var cardsHtml = entries.length === 0
      ? "<p>まだ図鑑カードがありません。自己調整サイクルを1回ふり返ると自動で登録されます。</p>"
      : entries.slice(0, 12).map(function (e) {
        return "<div style='border:1px solid #94a3b8;border-radius:6px;padding:8px;margin-bottom:8px;page-break-inside:avoid;'>" +
          "<div><b>[" + esc(e.subject) + "] " + esc(e.moveTitle) + "</b>（単元：" + esc(e.unitName) + " / 再活用 " + esc(e.reuseCount) + "回）</div>" +
          "<div style='margin-top:4px;'>効いた理由：" + esc(e.whatWorked) + "</div>" +
          (e.paperEvidenceSummary ? "<div style='margin-top:3px;color:#0f766e;'>紙ノート根拠：" + esc(e.paperEvidenceSummary) + "</div>" : "") +
          (e.viewpointTags && e.viewpointTags.length ? "<div style='margin-top:3px;font-size:10px;'>見方・考え方：" + esc(e.viewpointTags.join(" / ")) + "</div>" : "") +
          "</div>";
      }).join("");

    var seedsHtml = seeds.length === 0
      ? "<p>引き継ぎ待ちの次の一手はありません。</p>"
      : "<ul>" + seeds.map(function (s) {
        return "<li><b>[" + esc(s.subject) + " / " + esc(s.unitName) + "]</b> " + esc(s.moveTitle) +
          (s.inheritedMoyamoya ? "（もやもや：" + esc(s.inheritedMoyamoya) + "）" : "") + "</li>";
      }).join("") + "</ul>";

    var bodyHtml =
      "<h1 style='font-size:17px;border-bottom:2px solid #0f172a;padding-bottom:4px;'>" + esc(labels.title) + "</h1>" +
      "<p style='margin:4px 0 8px;'>" + esc(labels.hint) + "</p>" +
      "<div style='display:flex;gap:12px;margin-bottom:10px;font-size:11px;'>" +
      "<span>登録作戦：<b>" + sum.totalEntries + "件</b></span>" +
      "<span>紙ノート根拠率：<b>" + sum.evidenceBackedRate + "%</b></span>" +
      "<span>作戦再活用：<b>" + sum.totalReuses + "回</b></span>" +
      "<span>次の一手候補：<b>" + sum.pendingSeeds + "件</b></span>" +
      "</div>" +
      "<h2 style='font-size:13px;background:#e0f2fe;padding:4px 8px;'>" + esc(labels.seedHeading) + "</h2>" +
      seedsHtml +
      "<h2 style='font-size:13px;background:#dcfce7;padding:4px 8px;margin-top:10px;'>マイ図鑑カード一覧</h2>" +
      cardsHtml;

    var html = wrapA4({ title: labels.title, orientation: "portrait", bodyHtml: bodyHtml });
    return { ok: true, orientation: "portrait", gradeBand: gb, summary: sum, html: html };
  }

  function encodeShareCode58(opts) {
    var o = opts || {};
    var entries = getZukanEntries(o).slice(0, 30).map(shared.stripPiiFields);
    var seeds = getInheritedNextMoveSeeds(o).slice(0, 10).map(shared.stripPiiFields);
    var payload = {
      v: 1,
      kind: "srl_zukan_58",
      gradeBand: normGrade(o.gradeBand || "jhs"),
      entries: entries,
      queuedSeeds: seeds,
      exportedAt: nowIso()
    };
    var code = shared.encodeSignedCode(SHARE_PREFIX_58, SHARE_SALT_58, payload);
    return {
      ok: true,
      format: "SLCFG58",
      code: code,
      entryCount: entries.length,
      seedCount: seeds.length,
      payload: payload
    };
  }

  function decodeShareCode58(code) {
    var res = shared.decodeSignedCode(code, SHARE_PREFIX_58, SHARE_SALT_58, 1);
    if (!res.ok) return res;
    if (!res.payload || res.payload.kind !== "srl_zukan_58" || !Array.isArray(res.payload.entries)) {
      return { ok: false, error: "invalid_payload" };
    }
    return { ok: true, format: "SLCFG58", payload: res.payload, checksum: res.checksum };
  }

  function importShareCode58(code) {
    var dec = decodeShareCode58(code);
    if (!dec.ok) return dec;
    var store = loadZukanStore();
    var existingMap = {};
    store.entries.forEach(function (e) { existingMap[makeCardKey(e.subject, e.moveTitle)] = 1; });
    var importedEntries = 0;
    dec.payload.entries.forEach(function (raw) {
      var clean = shared.stripPiiFields(raw);
      if (!clean || !clean.moveTitle || !clean.whatWorked) return;
      var k = makeCardKey(clean.subject || "数学", clean.moveTitle);
      if (!existingMap[k]) {
        existingMap[k] = 1;
        store.entries.unshift(clean);
        importedEntries++;
      }
    });
    var seedMap = {};
    store.queuedSeeds.forEach(function (s) { seedMap[makeCardKey(s.subject, s.moveTitle)] = 1; });
    var importedSeeds = 0;
    (dec.payload.queuedSeeds || []).forEach(function (raw) {
      var clean = shared.stripPiiFields(raw);
      if (!clean || !clean.moveTitle) return;
      var k = makeCardKey(clean.subject || "数学", clean.moveTitle);
      if (!seedMap[k]) {
        seedMap[k] = 1;
        store.queuedSeeds.unshift(clean);
        importedSeeds++;
      }
    });
    saveZukanStore(store);
    return {
      ok: true,
      importedEntries: importedEntries,
      importedSeeds: importedSeeds,
      totalEntries: Math.min(store.entries.length, MAX_ZUKAN),
      totalSeeds: Math.min(store.queuedSeeds.length, MAX_SEEDS)
    };
  }

  /* -------------------------------------------------------------------------
   * Phase 58b: 単元横断「見方・考え方」統合＆複数教員ログ合意形成
   * （家庭学習版では完全遮断・教員メモリ専用・再ロック時に全消去）
   * ------------------------------------------------------------------------- */
  var _teacherUnlocked = false;
  var _ingestedLessons = [];
  var _consensusMemos = [];

  function guardTeacher58() {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    if (!_teacherUnlocked) return { ok: false, error: "teacher_locked" };
    return null;
  }

  function unlockTeacherMode(pin) {
    if (isHomeStudyEdition()) return { ok: false, error: "disabled_in_home_study_edition" };
    var p = String(pin == null ? "" : pin).trim();
    if (p.length < 4) return { ok: false, error: "pin_too_short" };
    _teacherUnlocked = true;
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (p57 && typeof p57.isTeacherUnlocked === "function" && !p57.isTeacherUnlocked()) {
      try { p57.unlockTeacherMode(p); } catch (err) { void err; }
    }
    return { ok: true, unlocked: true };
  }

  function lockTeacherMode() {
    _teacherUnlocked = false;
    _ingestedLessons.length = 0;
    _consensusMemos.length = 0;
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (p57 && typeof p57.lockTeacherMode === "function") {
      try { p57.lockTeacherMode(); } catch (err) { void err; }
    }
    return { ok: true, unlocked: false, clearedUnitData: true };
  }

  function isTeacherUnlocked() {
    if (isHomeStudyEdition()) return false;
    return _teacherUnlocked;
  }

  function ingestAnonymousLessonCode57(code, meta) {
    var g = guardTeacher58();
    if (g) return g;
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (!p57 || typeof p57.decodeAnonymousLessonCode57 !== "function") {
      return { ok: false, error: "p57_unavailable" };
    }
    var dec = p57.decodeAnonymousLessonCode57(code);
    if (!dec || !dec.ok) return dec || { ok: false, error: "decode_failed" };
    var checksum = String(dec.checksum || shared.fnv1aHex(code));
    var dup = _ingestedLessons.some(function (s) { return s.checksum === checksum; });
    if (dup) {
      return { ok: true, duplicate: true, totalSources: _ingestedLessons.length };
    }
    var m = shared.stripPiiFields(meta || {});
    var payload = dec.payload || {};
    var idxNum = _ingestedLessons.length + 1;
    var label = normalizeText(m.teacherLabel || ("教員" + String.fromCharCode(64 + ((idxNum - 1) % 26) + 1)), 40);
    var src = {
      sourceId: "lsn58_" + checksum.slice(0, 8),
      checksum: checksum,
      teacherLabel: label,
      lessonOrder: Math.max(1, Number(m.lessonOrder) || idxNum),
      subject: normalizeText(payload.subject || "数学", 30),
      unitName: normalizeText(payload.unitName || "単元未設定", 80),
      phaseCounts: payload.phaseCounts || { intro: 0, develop: 0, summary: 0 },
      phaseLogs: Array.isArray(payload.phaseLogs) ? payload.phaseLogs.map(shared.stripPiiFields) : [],
      improvementActions: Array.isArray(payload.improvementActions) ? payload.improvementActions.map(shared.stripPiiFields) : [],
      ingestedAt: nowIso()
    };
    _ingestedLessons.push(src);
    if (_ingestedLessons.length > MAX_UNIT_SOURCES) {
      _ingestedLessons.splice(0, _ingestedLessons.length - MAX_UNIT_SOURCES);
    }
    return { ok: true, duplicate: false, source: src, totalSources: _ingestedLessons.length };
  }

  function importLocalP57LessonLogs(opts) {
    var g = guardTeacher58();
    if (g) return g;
    var p57 = SL.V18Phase57SrlCycleLessonCoreV2;
    if (!p57 || typeof p57.encodeAnonymousLessonCode57 !== "function") {
      return { ok: false, error: "p57_unavailable" };
    }
    var enc = p57.encodeAnonymousLessonCode57(opts || {});
    if (!enc || !enc.ok) return enc || { ok: false, error: "encode_failed" };
    return ingestAnonymousLessonCode57(enc.code, {
      teacherLabel: (opts && opts.teacherLabel) ? opts.teacherLabel : "自校・自授業",
      lessonOrder: (opts && opts.lessonOrder) ? opts.lessonOrder : (_ingestedLessons.length + 1)
    });
  }

  function getIngestedLessonSources(opts) {
    var g = guardTeacher58();
    if (g) return g;
    var o = opts || {};
    var list = _ingestedLessons.filter(function (s) {
      if (o.subject && s.subject !== o.subject) return false;
      if (o.unitName && s.unitName !== o.unitName) return false;
      return true;
    });
    return { ok: true, items: list.slice() };
  }

  function addConsensusMemo(opts) {
    var g = guardTeacher58();
    if (g) return g;
    var o = shared.stripPiiFields(opts || {});
    var agreedStrength = normalizeText(o.agreedStrength || "", 240);
    var nextUnitDesign = normalizeText(o.nextUnitDesign || "", 240);
    if (!agreedStrength && !nextUnitDesign) {
      return { ok: false, error: "empty_consensus" };
    }
    var item = {
      id: "con58_" + shared.fnv1aHex(nowIso() + "|" + agreedStrength + "|" + _consensusMemos.length).slice(0, 8),
      subject: normalizeText(o.subject || "数学", 30),
      unitName: normalizeText(o.unitName || "単元横断", 80),
      agreedStrength: agreedStrength,
      sharedChallenge: normalizeText(o.sharedChallenge || "", 220),
      nextUnitDesign: nextUnitDesign,
      ownerRole: normalizeText(o.ownerRole || "教科部会", 40),
      createdAt: nowIso()
    };
    _consensusMemos.unshift(item);
    if (_consensusMemos.length > MAX_CONSENSUS) _consensusMemos.length = MAX_CONSENSUS;
    return { ok: true, item: item, total: _consensusMemos.length };
  }

  function getConsensusMemos(opts) {
    var g = guardTeacher58();
    if (g) return g;
    var o = opts || {};
    var items = _consensusMemos.filter(function (m) {
      if (o.subject && m.subject !== o.subject) return false;
      if (o.unitName && m.unitName !== o.unitName) return false;
      return true;
    });
    return { ok: true, items: items.slice() };
  }

  function buildUnitSynthesisReport(opts) {
    var g = guardTeacher58();
    if (g) return g;
    var o = opts || {};
    var srcRes = getIngestedLessonSources(o);
    var sources = srcRes.items || [];
    var consRes = getConsensusMemos(o);
    var memos = consRes.items || [];

    var aggCounts = { intro: 0, develop: 0, summary: 0 };
    var vpGlobal = {};
    var vpBySources = {};
    var allActions = [];
    var teacherComparison = [];

    sources.forEach(function (src) {
      var pc = { intro: 0, develop: 0, summary: 0 };
      var localVp = {};
      (src.phaseLogs || []).forEach(function (log) {
        var ph = log.phase === "intro" || log.phase === "summary" ? log.phase : "develop";
        pc[ph]++;
        aggCounts[ph]++;
        var tag = normalizeText(log.viewpoint || log.viewpointTag || "見方・考え方", 40);
        localVp[tag] = (localVp[tag] || 0) + 1;
        vpGlobal[tag] = (vpGlobal[tag] || 0) + 1;
        if (!vpBySources[tag]) vpBySources[tag] = {};
        vpBySources[tag][src.sourceId] = 1;
      });
      if ((src.phaseLogs || []).length === 0 && src.phaseCounts) {
        pc.intro = Number(src.phaseCounts.intro) || 0;
        pc.develop = Number(src.phaseCounts.develop) || 0;
        pc.summary = Number(src.phaseCounts.summary) || 0;
        aggCounts.intro += pc.intro;
        aggCounts.develop += pc.develop;
        aggCounts.summary += pc.summary;
      }
      var topLocal = Object.keys(localVp).sort(function (a, b) { return localVp[b] - localVp[a]; })[0] || "-";
      (src.improvementActions || []).forEach(function (act) {
        allActions.push(Object.assign({ teacherLabel: src.teacherLabel }, shared.stripPiiFields(act)));
      });
      teacherComparison.push({
        sourceId: src.sourceId,
        teacherLabel: src.teacherLabel,
        subject: src.subject,
        unitName: src.unitName,
        logCount: (src.phaseLogs || []).length,
        phaseCounts: pc,
        balanceStatus: shared.computePhaseBalance(pc).status,
        topViewpoint: topLocal,
        actionCount: (src.improvementActions || []).length
      });
    });

    var viewpointFrequency = Object.keys(vpGlobal).map(function (tag) {
      return {
        tag: tag,
        count: vpGlobal[tag],
        sourceReach: Object.keys(vpBySources[tag] || {}).length
      };
    }).sort(function (a, b) { return b.count - a.count; });

    var commonViewpoints = viewpointFrequency.filter(function (v) {
      return sources.length >= 2 ? v.sourceReach >= 2 : v.count >= 1;
    }).map(function (v) { return v.tag; });

    var divergentViewpoints = sources.length >= 2
      ? viewpointFrequency.filter(function (v) { return v.sourceReach === 1; }).map(function (v) { return v.tag; })
      : [];

    var balance = shared.computePhaseBalance(aggCounts);
    var subjectLabel = o.subject || (sources[0] ? sources[0].subject : "全教科");
    var unitLabel = o.unitName || (sources[0] ? sources[0].unitName : "単元横断統合");

    return {
      ok: true,
      report: {
        subject: subjectLabel,
        unitName: unitLabel,
        orientation: o.orientation === "portrait" ? "portrait" : "landscape",
        sourceCount: sources.length,
        totalLogs: balance.total,
        phaseCounts: aggCounts,
        phaseBalance: balance,
        viewpointFrequency: viewpointFrequency,
        commonViewpoints: commonViewpoints,
        divergentViewpoints: divergentViewpoints,
        teacherComparison: teacherComparison,
        improvementActions: allActions,
        consensusMemos: memos,
        generatedAt: nowIso()
      }
    };
  }

  function renderUnitSynthesisA4Html(opts) {
    var rRes = buildUnitSynthesisReport(opts);
    if (!rRes.ok) return rRes;
    var rep = rRes.report;
    var pb = rep.phaseBalance;

    var barHtml =
      "<div style='display:flex;height:20px;border-radius:4px;overflow:hidden;border:1px solid #334155;margin:6px 0;'>" +
      "<div style='width:" + pb.introPct + "%;background:#38bdf8;color:#0f172a;font-size:10px;text-align:center;'>導入 " + pb.introPct + "%</div>" +
      "<div style='width:" + pb.developPct + "%;background:#34d399;color:#0f172a;font-size:10px;text-align:center;'>展開 " + pb.developPct + "%</div>" +
      "<div style='width:" + pb.summaryPct + "%;background:#fbbf24;color:#0f172a;font-size:10px;text-align:center;'>まとめ " + pb.summaryPct + "%</div>" +
      "</div>" +
      "<p style='margin:4px 0 8px;'><b>3局面バランス診断：</b>" + esc(pb.diagnosis) + "</p>";

    var compRows = rep.teacherComparison.length === 0
      ? "<tr><td colspan='6'>取り込み済みSLLSN57ログがありません。</td></tr>"
      : rep.teacherComparison.map(function (tc) {
        return "<tr>" +
          "<td>" + esc(tc.teacherLabel) + "</td>" +
          "<td>" + esc(tc.unitName) + "</td>" +
          "<td>" + tc.phaseCounts.intro + " / " + tc.phaseCounts.develop + " / " + tc.phaseCounts.summary + "</td>" +
          "<td>" + esc(tc.topViewpoint) + "</td>" +
          "<td>" + tc.actionCount + "件</td>" +
          "<td>" + esc(tc.balanceStatus) + "</td>" +
          "</tr>";
      }).join("");

    var consRows = rep.consensusMemos.length === 0
      ? "<tr><td colspan='4'>合意メモ未登録</td></tr>"
      : rep.consensusMemos.map(function (m) {
        return "<tr>" +
          "<td>" + esc(m.ownerRole) + "</td>" +
          "<td>" + esc(m.agreedStrength) + "</td>" +
          "<td>" + esc(m.sharedChallenge) + "</td>" +
          "<td>" + esc(m.nextUnitDesign) + "</td>" +
          "</tr>";
      }).join("");

    var bodyHtml =
      "<h1 style='font-size:16px;border-bottom:2px solid #0f172a;padding-bottom:4px;'>単元横断「見方・考え方」統合＆次単元デザイン協議シート（匿名共有）</h1>" +
      "<div style='margin:4px 0 8px;'>教科：<b>" + esc(rep.subject) + "</b> ／ 単元：<b>" + esc(rep.unitName) + "</b> ／ 統合ソース数：<b>" + rep.sourceCount + "件</b> ／ 総ログ：<b>" + rep.totalLogs + "件</b></div>" +
      barHtml +
      "<div style='margin:6px 0;'><b>複数教員で共通発揮された見方：</b>" + esc(rep.commonViewpoints.join("・") || "該当なし") +
      " ／ <b>授業独自の視点（協議の切り口）：</b>" + esc(rep.divergentViewpoints.join("・") || "該当なし") + "</div>" +
      "<h2 style='font-size:13px;background:#e2e8f0;padding:3px 6px;'>1. 複数教員ログ比較（導入 / 展開 / まとめ）</h2>" +
      "<table style='width:100%;border-collapse:collapse;font-size:10px;' border='1' cellpadding='4'>" +
      "<thead><tr><th>授業者（匿名）</th><th>単元</th><th>導/展/ま</th><th>最多見方タグ</th><th>改善策</th><th>バランス</th></tr></thead>" +
      "<tbody>" + compRows + "</tbody></table>" +
      "<h2 style='font-size:13px;background:#dcfce7;padding:3px 6px;margin-top:8px;'>2. 協議合意・次単元デザイン</h2>" +
      "<table style='width:100%;border-collapse:collapse;font-size:10px;' border='1' cellpadding='4'>" +
      "<thead><tr><th>担当</th><th>合意した強み</th><th>共通課題</th><th>次単元デザイン策</th></tr></thead>" +
      "<tbody>" + consRows + "</tbody></table>";

    var html = wrapA4({
      title: "単元横断統合シート_" + rep.subject + "_" + rep.unitName,
      orientation: rep.orientation,
      bodyHtml: bodyHtml
    });
    return { ok: true, orientation: rep.orientation, html: html, report: rep };
  }

  function buildUnitSynthesisCsv(opts) {
    var rRes = buildUnitSynthesisReport(opts);
    if (!rRes.ok) return rRes;
    var rep = rRes.report;
    var headers = ["種別", "教科", "単元", "授業者/担当", "導入", "展開", "まとめ", "要点・強み", "課題・次単元デザイン"];
    var rows = [];
    rep.teacherComparison.forEach(function (tc) {
      rows.push([
        "教員ログ比較", tc.subject, tc.unitName, tc.teacherLabel,
        tc.phaseCounts.intro, tc.phaseCounts.develop, tc.phaseCounts.summary,
        "最多見方:" + tc.topViewpoint, "バランス:" + tc.balanceStatus
      ]);
    });
    rep.consensusMemos.forEach(function (m) {
      rows.push([
        "協議合意", m.subject, m.unitName, m.ownerRole,
        "", "", "", m.agreedStrength, (m.sharedChallenge ? m.sharedChallenge + " / " : "") + m.nextUnitDesign
      ]);
    });
    var csv = shared.buildBomCsv(headers, rows);
    return { ok: true, rowCount: rows.length, csv: csv };
  }

  function encodeUnitConsensusCode58(opts) {
    var rRes = buildUnitSynthesisReport(opts);
    if (!rRes.ok) return rRes;
    var rep = rRes.report;
    var payload = {
      v: 1,
      kind: "anon_unit_58",
      subject: rep.subject,
      unitName: rep.unitName,
      sourceCount: rep.sourceCount,
      phaseCounts: rep.phaseCounts,
      balanceStatus: rep.phaseBalance.status,
      commonViewpoints: rep.commonViewpoints,
      divergentViewpoints: rep.divergentViewpoints,
      consensusMemos: rep.consensusMemos.map(shared.stripPiiFields),
      exportedAt: nowIso()
    };
    var code = shared.encodeSignedCode(UNIT_PREFIX_58, UNIT_SALT_58, payload);
    return { ok: true, format: "SLLSN58", code: code, payload: payload };
  }

  function decodeUnitConsensusCode58(code) {
    var g = guardTeacher58();
    if (g) return g;
    var res = shared.decodeSignedCode(code, UNIT_PREFIX_58, UNIT_SALT_58, 1);
    if (!res.ok) return res;
    if (!res.payload || res.payload.kind !== "anon_unit_58") {
      return { ok: false, error: "invalid_payload" };
    }
    return { ok: true, format: "SLLSN58", payload: res.payload, checksum: res.checksum };
  }

  /* -------------------------------------------------------------------------
   * UIモーダル（家庭学習版では教員タブ DOM を一切描画しない・安全Escape）
   * ------------------------------------------------------------------------- */
  var _escHandler = null;

  function closeModal() {
    if (typeof document === "undefined") return;
    var el = document.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (_escHandler && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("keydown", _escHandler, true);
      _escHandler = null;
    }
  }

  function openModal(initialTab) {
    if (typeof document === "undefined" || !document.body) return null;
    closeModal();
    if (typeof shared.ensurePrintMobileStyle === "function") {
      shared.ensurePrintMobileStyle(STYLE_ID,
        "#" + MODAL_ID + "{position:fixed;inset:0;z-index:2147482400;background:rgba(15,23,42,.82);display:flex;align-items:center;justify-content:center;padding:12px;}" +
        "#" + MODAL_ID + " .p58-box{background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;max-width:780px;width:100%;max-height:90vh;overflow:auto;padding:16px;}" +
        "#" + MODAL_ID + " .p58-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px;}" +
        "#" + MODAL_ID + " .p58-tab{padding:6px 12px;border-radius:999px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;cursor:pointer;}" +
        "#" + MODAL_ID + " .p58-tab.active{background:#0284c7;border-color:#7dd3fc;font-weight:700;}" +
        "#" + MODAL_ID + " .p58-card{background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:8px;}"
      );
    }

    var homeOnly = isHomeStudyEdition();
    var tab = String(initialTab || "zukan");
    if (homeOnly && tab === "unit") tab = "zukan";

    var sum = buildZukanSummary();
    var seeds = getInheritedNextMoveSeeds().slice(0, 5);
    var entries = getZukanEntries().slice(0, 6);
    var adopt = shared.auditSharedCoreAdoption();

    var mk58 = function (tag, cls, text) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = String(text);
      return el;
    };
    var addTxt58 = function (parent, txt) {
      parent.appendChild(typeof document.createTextNode === "function" ? document.createTextNode(String(txt)) : mk58("span", "", txt));
    };
    var modal = document.createElement("div");
    modal.id = MODAL_ID;
    var box = mk58("div", "p58-box");
    var head = mk58("div");
    if (head.style) head.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    head.appendChild(mk58("b", "", "📘 効いた作戦マイ図鑑"));
    var closeBtn = mk58("button", "v18-touch-btn", "閉じる");
    closeBtn.type = "button";
    closeBtn.id = "p58-close-btn";
    if (typeof closeBtn.addEventListener === "function") closeBtn.addEventListener("click", closeModal);
    head.appendChild(closeBtn);
    box.appendChild(head);

    var tabsRow = mk58("div", "p58-tabs");
    var tabDefs = [
      ["zukan", "作戦マイ図鑑＆次の一手", false],
      ["share58", "SLCFG58＆A4印刷", false]
    ];
    if (!homeOnly) tabDefs.push(["unit", "単元横断統合（教員）", true]);
    tabDefs.push(["core", "SharedCore診断", false]);
    tabDefs.forEach(function (td) {
      var b = mk58("button", "p58-tab v18-touch-btn" + (tab === td[0] ? " active" : ""), td[1]);
      b.type = "button";
      b.id = "p58-tab-" + td[0];
      if (td[2] && typeof b.setAttribute === "function") b.setAttribute("data-v18-teacher-only", "1");
      if (typeof b.addEventListener === "function") b.addEventListener("click", function () { openModal(td[0]); });
      tabsRow.appendChild(b);
    });
    box.appendChild(tabsRow);

    var bodyEl = mk58("div");
    bodyEl.id = "p58-body";
    var card = mk58("div", "p58-card");
    var fillCard = function (title, lines, teacherOnly) {
      if (teacherOnly && typeof card.setAttribute === "function") card.setAttribute("data-v18-teacher-only", "1");
      card.appendChild(mk58("b", "", title));
      lines.forEach(function (ln) {
        card.appendChild(document.createElement("br"));
        addTxt58(card, ln);
      });
    };
    if (tab === "core") {
      fillCard("SL.V18SharedCore v" + adopt.coreVersion + "." + adopt.coreRevision + " 診断", [
        "登録フェーズ: " + (adopt.registeredPhases || []).join(", "),
        "検出フェーズ: " + (adopt.detectedPhases || []).join(", "),
        "共通整理ヘルパー: " + (adopt.consolidatedHelpers || []).join(", ")
      ], false);
    } else if (tab === "share58") {
      fillCard("SLCFG58 引き継ぎ＆A4図鑑印刷", [
        "登録作戦: " + sum.totalEntries + "件 ／ 紙ノート根拠率: " + sum.evidenceBackedRate + "% ／ 次の一手候補: " + sum.pendingSeeds + "件"
      ], false);
    } else if (tab === "unit" && !homeOnly) {
      fillCard("単元横断「見方・考え方」統合（教員専用）", [
        "ロック状態: " + (_teacherUnlocked ? "解除中（統合ソース " + _ingestedLessons.length + "件）" : "ロック中（PIN解除が必要）")
      ], true);
    } else {
      fillCard("効いた作戦マイ図鑑（登録 " + sum.totalEntries + "件 / 再活用 " + sum.totalReuses + "回）", [
        "次の一手候補: " + seeds.length + "件",
        entries.length > 0 ? ("最新作戦: " + entries[0].moveTitle) : "サイクルをふり返ると自動で図鑑にたまります。"
      ], false);
    }
    bodyEl.appendChild(card);
    box.appendChild(bodyEl);
    modal.appendChild(box);
    document.body.appendChild(modal);

    _escHandler = function (e) {
      if (e && e.key === "Escape") {
        if (typeof e.stopPropagation === "function") e.stopPropagation();
        closeModal();
      }
    };
    if (typeof window.addEventListener === "function") {
      window.addEventListener("keydown", _escHandler, true);
    }
    return modal;
  }

  SL.V18Phase58SrlZukanUnitSynthesis = {
    _ver: 1,
    MODAL_ID: MODAL_ID,
    SHARE_PREFIX: SHARE_PREFIX_58,
    UNIT_PREFIX: UNIT_PREFIX_58,
    GRADE_LABELS: GRADE_LABELS,
    isHomeStudyEdition: isHomeStudyEdition,
    /* 58a Student SRL Next-Move Inheritance & Effective Strategy Zukan & SLCFG58 */
    addZukanEntry: addZukanEntry,
    getZukanEntries: getZukanEntries,
    harvestZukanFromCycles: harvestZukanFromCycles,
    getInheritedNextMoveSeeds: getInheritedNextMoveSeeds,
    markZukanReused: markZukanReused,
    startInheritedCycle: startInheritedCycle,
    buildZukanSummary: buildZukanSummary,
    renderZukanA4Html: renderZukanA4Html,
    encodeShareCode58: encodeShareCode58,
    decodeShareCode58: decodeShareCode58,
    importShareCode58: importShareCode58,
    /* 58b Teacher Cross-Lesson Unit Synthesis & Multi-Teacher SLLSN57 Comparison */
    unlockTeacherMode: unlockTeacherMode,
    lockTeacherMode: lockTeacherMode,
    isTeacherUnlocked: isTeacherUnlocked,
    ingestAnonymousLessonCode57: ingestAnonymousLessonCode57,
    importLocalP57LessonLogs: importLocalP57LessonLogs,
    getIngestedLessonSources: getIngestedLessonSources,
    addConsensusMemo: addConsensusMemo,
    getConsensusMemos: getConsensusMemos,
    buildUnitSynthesisReport: buildUnitSynthesisReport,
    renderUnitSynthesisA4Html: renderUnitSynthesisA4Html,
    buildUnitSynthesisCsv: buildUnitSynthesisCsv,
    encodeUnitConsensusCode58: encodeUnitConsensusCode58,
    decodeUnitConsensusCode58: decodeUnitConsensusCode58,
    /* 58c SharedCore v2.1 & Modal */
    sharedCore: SL.V18SharedCore,
    openModal: openModal,
    closeModal: closeModal
  };
})();
