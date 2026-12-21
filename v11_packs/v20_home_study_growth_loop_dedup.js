(function(){
  "use strict";
  var G = typeof window !== "undefined" ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  if (SL.V20HomeStudyGrowthLoop && SL.V20HomeStudyGrowthLoop._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var SUBJECT_PERSPECTIVE = {
    "国語": "言葉による見方・考え方（語彙・構成・根拠の結び付け）",
    "数学": "数学的な見方・考え方（事象の数理化・統合的・発展的考察）",
    "算数": "数学的な見方・考え方（数量や図形の関係・きまりの発見）",
    "理科": "理科の見方・考え方（比較・関係付け・条件制御・多面的考察）",
    "社会": "社会的な見方・考え方（空間・時間・相互関係からの考察）",
    "英語": "外国語によるコミュニケーションにおける見方・考え方（目的・場面・状況）"
  };

  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function normStr(s){ return String(s==null?"":s).trim().replace(/\s+/g," "); }
  function normDate(d){
    if(typeof d==="string" && /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(d.trim())){
      var p=d.trim().slice(0,10).replace(/\//g,"-").split("-");
      return p[0]+"-"+("0"+p[1]).slice(-2)+"-"+("0"+p[2]).slice(-2);
    }
    var dt=d instanceof Date?d:new Date(d||Date.now());
    if(isNaN(dt.getTime())) dt=new Date();
    return dt.getFullYear()+"-"+("0"+(dt.getMonth()+1)).slice(-2)+"-"+("0"+dt.getDate()).slice(-2);
  }
  function normalizeEvalMode(mode){
    var m=String(mode||"batch").toLowerCase().trim();
    if(m==="per_page"||m==="perpage"||m==="page") return "per_page";
    if(m==="selected"||m==="selected_pages"||m==="range") return "selected_pages";
    return "batch";
  }
  function evalModeLabel(mode){
    var m=normalizeEvalMode(mode);
    return m==="per_page"?"1ページずつ評価":(m==="selected_pages"?"指定ページのみ評価":"まとめて評価");
  }
  function normalizePageRange(rangeText, pages, totalPages){
    if(Array.isArray(pages)&&pages.length){
      var nums=pages.map(Number).filter(function(n){return n>0;}).sort(function(a,b){return a-b;});
      var uniq=nums.filter(function(v,i){return i===0||v!==nums[i-1];});
      if(uniq.length) return uniq.join(",");
    }
    var raw=String(rangeText||"").replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);}).replace(/[，、]/g,",").replace(/[ー―－〜~]/g,"-").replace(/\s+/g,"");
    if(raw) return raw;
    return totalPages && Number(totalPages)>1 ? ("1-"+Number(totalPages)) : "1";
  }
  function stripImagePayload(obj){
    if(!obj || typeof obj!=="object") return obj;
    var out=Array.isArray(obj)?[]:{};
    var deny=/^(dataUrl|imageData|imageBase64|screenshot|screenshots|rawFile|blobUrl|tempUrl|pagesData)$/i;
    Object.keys(obj).forEach(function(k){
      if(deny.test(k)) return;
      var v=obj[k];
      if(typeof v==="string" && /^data:image\//i.test(v)) return;
      out[k]=(v && typeof v==="object")?stripImagePayload(v):v;
    });
    return out;
  }
  function buildDedupKey(rec){
    var r=rec||{};
    return [normStr(r.subject||"家庭学習"),normStr(r.unitId||r.unit||"default"),normDate(r.date||r.createdAt),normalizeEvalMode(r.evalMode),normalizePageRange(r.pageRange,r.pages,r.totalPages)].join("|");
  }
  function loadRecords(){ try{ var raw=localStorage.getItem(PORTFOLIO_KEY); var a=raw?JSON.parse(raw):[]; return Array.isArray(a)?a:[]; }catch(_){ return []; } }
  function saveRecords(arr){ try{ localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(arr)); return true; }catch(_){ return false; } }
  function upsertPortfolioRecord(input, opts){
    var clean=stripImagePayload(input||{}), o=opts||{};
    var rec=Object.assign({},clean,{
      subject:normStr(clean.subject||"家庭学習"),
      unitId:normStr(clean.unitId||clean.unit||"default"),
      date:normDate(clean.date||clean.createdAt),
      evalMode:normalizeEvalMode(clean.evalMode),
      pageRange:normalizePageRange(clean.pageRange,clean.pages,clean.totalPages),
      rubricSnapshot:{ rank:Number(clean.rank||0), points:Number(clean.points||clean.earnedPt||0), attainmentLevel:String(clean.attainmentLevel||"L1"), domain5Scores:clean.domain5Scores||null },
      updatedAt:new Date().toISOString()
    });
    if(!rec.createdAt) rec.createdAt=rec.updatedAt;
    rec.dedupKey=buildDedupKey(rec);
    var list=loadRecords(), idx=-1;
    if(!o.allowDuplicate){
      for(var i=0;i<list.length;i++){
        if(((list[i]&&list[i].dedupKey)||buildDedupKey(list[i]))===rec.dedupKey){ idx=i; break; }
      }
    }
    var action="inserted";
    if(idx>=0){ rec.createdAt=(list[idx]&&list[idx].createdAt)||rec.createdAt; list[idx]=Object.assign({},list[idx],rec); action="updated"; }
    else { list.push(rec); }
    saveRecords(list);
    return { action:action, record:rec, count:list.length };
  }
  function buildPerspectiveGrowthNarrative(anOrRecs, subj){
    var v19=SL.V19HomeStudyPdfMultiGrowth, an=anOrRecs;
    if(Array.isArray(anOrRecs)) an=(v19&&v19.buildSubjectGrowthAnalysis)?v19.buildSubjectGrowthAnalysis(anOrRecs,subj||"家庭学習"):null;
    if(!an||!an.latest) return { trend:"記録はまだありません。", growth:"最初の1回を記録しましょう。", perspective:SUBJECT_PERSPECTIVE[subj]||"教科の見方・考え方", next:"めあてを1行書いて取り組もう。", metaText:"評価方式：未記録", combinedText:"記録はまだありません。" };
    var subject=an.subject||subj||"家庭学習", persp=SUBJECT_PERSPECTIVE[subject]||"教科の見方・考え方（根拠・関連付け・自己調整）";
    var stats=Array.isArray(an.domainStats)?an.domainStats:[];
    var best=stats.slice().sort(function(a,b){return (b.delta||0)-(a.delta||0);})[0]||{full:"学びの取り組み",delta:0};
    var weak=stats.slice().sort(function(a,b){return (a.latest||0)-(b.latest||0);})[0]||{full:"ふり返り",latest:0};
    var latest=an.latest, metaText=evalModeLabel(latest.evalMode)+"（対象ページ："+(latest.pageRange||"1")+"）";
    var trend=an.count>=2 ? ("計"+an.count+"回の蓄積で、ランク "+(an.first&&an.first.rank||0)+"→"+(latest.rank||0)+"（"+(an.rankDelta>0?("＋"+an.rankDelta):an.rankDelta)+"）へ推移。") : ("初回記録（ランク "+(latest.rank||0)+"／"+(latest.attainmentLevel||"L1")+"）を基準点として登録。");
    var growth=an.count>=2 ? (persp+"の視点では「"+best.full+"」が最も伸長（"+(best.delta>=0?"＋":"")+best.delta+"）。") : (persp+"を意識した最初の足跡を記録。次回との比較基準になります。");
    var next="次回は「"+weak.full+"」に根拠や気づきを1文加えよう。";
    return { trend:trend, growth:growth, perspective:persp, next:next, metaText:metaText, combinedText:trend+" "+growth+" "+next };
  }
  function purgeAllTransient(reason){
    var v19=SL.V19HomeStudyPdfMultiGrowth;
    return (v19&&typeof v19.purgeScreenshots==="function") ? v19.purgeScreenshots(reason||"自動解放",{includeStaged:true}) : false;
  }
  function enrichAnalysis(an, subj){
    if(!an) return an;
    var pNarr=buildPerspectiveGrowthNarrative(an, an.subject||subj);
    an.growthSummary=pNarr;
    an.narrative=Object.assign({}, an.narrative||{}, pNarr);
    return an;
  }
  function attachV19Hooks(){
    var v19=SL.V19HomeStudyPdfMultiGrowth;
    if(!v19||v19._v20Hooked) return false;
    v19._v20Hooked=true;
    var origBuild=v19.buildSubjectGrowthAnalysis;
    if(typeof origBuild==="function"){
      v19.buildSubjectGrowthAnalysis=function(recs,subj){ return enrichAnalysis(origBuild.call(v19,recs,subj), subj); };
    }
    var origGroup=v19.groupPortfolioBySubject;
    if(typeof origGroup==="function"){
      v19.groupPortfolioBySubject=function(student){ return (origGroup.call(v19,student)||[]).map(function(a){ return enrichAnalysis(a,a.subject); }); };
    }
    var origPrint=v19.buildSubjectsPrintDocument;
    if(typeof origPrint==="function"){
      v19.buildSubjectsPrintDocument=function(list){
        var html=origPrint.call(v19,list), items=Array.isArray(list)?list:[], idx=0, endSec="<"+"/section>";
        return String(html).replace(new RegExp(endSec,"g"),function(){
          var an=items[idx++]; if(!an) return endSec;
          var gn=an.growthSummary||buildPerspectiveGrowthNarrative(an,an.subject);
          return '<div class="p128-growth-loop" style="margin-top:8px;padding:8px 10px;border:1px solid #94a3b8;border-radius:6px;background:#f8fafc;font-size:12px;"><strong>【見方・考え方 変容コメント】</strong> '+esc(gn.combinedText)+'<div style="margin-top:4px;color:#475569;">最新メタ：'+esc(gn.metaText)+'</div></div>'+endSec;
        });
      };
    }
    var origPdf=v19.downloadEvaluationPdf;
    if(typeof origPdf==="function"){
      v19.downloadEvaluationPdf=function(evalObj){
        var st=v19.state||{}, modeSnap=st.evalMode||st.activeEvalMode||"batch", rangeSnap=st.rangeText||"", totalSnap=(st.stagedPages&&st.stagedPages.length)||(st.activeEvalShots&&st.activeEvalShots.length)||1;
        return Promise.resolve(origPdf.call(v19,evalObj)).then(function(res){
          if(res&&res.ok&&evalObj){
            var subj=(evalObj._p74Meta&&evalObj._p74Meta.subject)||evalObj.subject||"家庭学習";
            upsertPortfolioRecord(Object.assign({},evalObj,{ subject:subj, evalMode:modeSnap, pageRange:rangeSnap, totalPages:totalSnap }));
          }
          purgeAllTransient("PDF出力後クリーンアップ");
          return res;
        });
      };
    }
    return true;
  }
  function bindAutoPurgeGuards(){
    if(typeof document!=="undefined"&&!G.__slV20VisBound){
      G.__slV20VisBound=true;
      document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden") purgeAllTransient("タブ切替/非表示"); });
    }
    if(typeof window!=="undefined"&&!G.__slV20HideBound){
      G.__slV20HideBound=true;
      window.addEventListener("pagehide",function(){ purgeAllTransient("ページ離脱"); });
    }
  }
  attachV19Hooks();
  bindAutoPurgeGuards();
  SL.V20HomeStudyGrowthLoop={
    _ver:1, PORTFOLIO_KEY:PORTFOLIO_KEY, SUBJECT_PERSPECTIVE:SUBJECT_PERSPECTIVE,
    normalizeEvalMode:normalizeEvalMode, evalModeLabel:evalModeLabel, normalizePageRange:normalizePageRange,
    stripImagePayload:stripImagePayload, buildDedupKey:buildDedupKey, upsertPortfolioRecord:upsertPortfolioRecord,
    buildPerspectiveGrowthNarrative:buildPerspectiveGrowthNarrative, purgeAllTransient:purgeAllTransient,
    attachV19Hooks:attachV19Hooks, bindAutoPurgeGuards:bindAutoPurgeGuards
  };
})();
