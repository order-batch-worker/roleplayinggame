(function(){
  "use strict";
  var G = typeof window !== "undefined" ? window : globalThis;
  var SL = (G.SL = G.SL || {});
  if (SL.V19HomeStudyPdfMultiGrowth && SL.V19HomeStudyPdfMultiGrowth._ver >= 1) return;

  var PORTFOLIO_KEY = "sl_v18_study_portfolio_v1";
  var PANEL_ID = "v19-p127-multipage-panel";
  var GROWTH_MODAL_ID = "v19-p127-growth-modal";
  var DOMAIN_META = [
    { key: "d1", no: "①", full: "① めあて・課題えらび", color: "#2563eb" },
    { key: "d2", no: "②", full: "② 学び方・ノートの工夫", color: "#0d9488" },
    { key: "d3", no: "③", full: "③ 自分の言葉で説明・理解", color: "#4f46e5" },
    { key: "d4", no: "④", full: "④ 授業・仲間・生活とつなぐ", color: "#7c3aed" },
    { key: "d5", no: "⑤", full: "⑤ ふり返り・次の一手", color: "#d97706" }
  ];
  var LEVEL_META = {
    L1: { label: "L1 基礎理解", color: "#0284c7", bg: "#e0f2fe" },
    L2: { label: "L2 構造化・関連付け", color: "#15803d", bg: "#dcfce7" },
    L3: { label: "L3 探究・自己調整", color: "#a16207", bg: "#fef9c3" },
    L4: { label: "L4 総合的発揮", color: "#be185d", bg: "#fce7f3" }
  };

  var state = {
    stagedPages: [], evalMode: "per_page", selectedSubMode: "per_page", rangeText: "",
    activeEvalShots: [], activeEvalMode: "single", activeEvalResults: [], activePageIdx: 0,
    lastPurgeNotice: "", popupWasOpen: false, modalWasOpen: false, isProcessingMulti: false
  };
  var tempUrls = [];

  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function fmtDt(d){ var dt=d instanceof Date?d:new Date(d||Date.now()); if(isNaN(dt.getTime()))dt=new Date(); function p(n){return(n<10?"0":"")+n;} return dt.getFullYear()+"/"+p(dt.getMonth()+1)+"/"+p(dt.getDate())+" "+p(dt.getHours())+":"+p(dt.getMinutes()); }
  function fmtShort(r){ if(r&&r.date)return String(r.date).slice(5); var d=new Date(r&&r.createdAt||0); return isNaN(d.getTime())?"-":((d.getMonth()+1)+"/"+d.getDate()); }
  function safeName(n){ return String(n||"report").replace(/[\\/:*?"<>|\s]+/g,"_").slice(0,60); }
  function toHalf(s){ return String(s||"").replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0xFEE0);}).replace(/[，、]/g,",").replace(/[ー―－〜~]/g,"-"); }

  function parsePageSelection(input, totalPages){
    var maxP=Math.max(1,Number(totalPages)||1), norm=toHalf(input).trim();
    if(!norm)return[];
    var set={}, parts=norm.split(",");
    for(var i=0;i<parts.length;i++){
      var t=parts[i].trim(); if(!t)continue;
      if(t.indexOf("-")>=0){ var ab=t.split("-"), a=parseInt(ab[0],10), b=parseInt(ab[1],10); if(!isNaN(a)&&!isNaN(b)) for(var k=Math.max(1,Math.min(a,b));k<=Math.min(maxP,Math.max(a,b));k++) set[k]=true; }
      else { var n=parseInt(t,10); if(!isNaN(n)&&n>=1&&n<=maxP) set[n]=true; }
    }
    return Object.keys(set).map(Number).sort(function(x,y){return x-y;});
  }
  function formatSelectionText(pages){
    var nums=pages.filter(function(p){return p&&p.selected;}).map(function(p){return p.pageNo;}).sort(function(a,b){return a-b;});
    if(!nums.length)return"";
    var out=[], s=nums[0], prev=nums[0];
    for(var i=1;i<=nums.length;i++){ if(i<nums.length&&nums[i]===prev+1){prev=nums[i];}else{ out.push(s===prev?String(s):(s+"-"+prev)); if(i<nums.length){s=nums[i];prev=nums[i];} } }
    return out.join(", ");
  }
  function computeCompressionProfile(n){
    if(n>=8)return{maxDim:960,quality:0.62};
    if(n>=4)return{maxDim:1120,quality:0.68};
    return{maxDim:1280,quality:0.72};
  }
  function clearList(arr){ if(!Array.isArray(arr))return; for(var i=0;i<arr.length;i++)if(arr[i]){arr[i].dataUrl="";arr[i].rawFile=null;} arr.length=0; }
  function clearFileInputDom(){
    if(typeof document==="undefined")return;
    try{
      var fi=document.getElementById("v14-n-file");
      if(fi&&fi.value) fi.value="";
    }catch(e){void e;}
  }
  function purgeScreenshots(reason, opts){
    var o=opts||{};
    var arcOnNow=!!(SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled==="function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled());
    if(arcOnNow && !o.force){
      state.lastPurgeNotice="💾 ノート画像は保持中です（端末アルバムに自動保存・移動や閉鎖でも消えません）";
      refreshBars();
      return false;
    }
    var had=state.activeEvalShots.length>0||(o.includeStaged&&state.stagedPages.length>0);
    if(typeof o.onlyPageIndex==="number"){
      var sh=state.activeEvalShots[o.onlyPageIndex]; if(sh&&sh.dataUrl){sh.dataUrl="";sh.downloaded=true;had=true;}
      if(!state.activeEvalShots.some(function(s){return s&&s.dataUrl;})) clearList(state.activeEvalShots);
    } else {
      clearList(state.activeEvalShots);
      if(o.includeStaged){ clearList(state.stagedPages); clearFileInputDom(); }
    }
    while(tempUrls.length){ var u=tempUrls.pop(); try{if(typeof URL!=="undefined"&&URL.revokeObjectURL)URL.revokeObjectURL(u);}catch(e){void e;} }
    if(!o._fromV23 && SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.purgeBundleAttachments==="function"){
      var v23Had=SL.V23HomeStudyMultiPageReportPdf.purgeBundleAttachments(reason, Object.assign({}, o, { _fromV19: true }));
      if(v23Had) had=true;
    }
    var arcOn = !!(SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled());
    if(had){ state.lastPurgeNotice = arcOn ? "💾 ノート画像は端末アルバム（IndexedDB・3年保存対応）に保存済みです。" : ("🔒 プライバシー保護のため、添付ファイルデータを自動削除しました（"+String(reason||"保護")+"）"); refreshBars(); }
    return had;
  }
  function refreshBars(){
    if(typeof document==="undefined")return;
    var rem=state.activeEvalShots.filter(function(s){return s&&s.dataUrl;}).length;
    var arcOn = !!(SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled === "function" && SL.V23HomeStudyMultiPageReportPdf.isArchiveEnabled());
    var msg = arcOn
      ? (rem>0 ? ("💾 ノート画像保持中："+rem+"ページ（端末アルバムに自動保存・3年間見返し対応）") : (state.lastPurgeNotice||"💾 ノート画像は端末アルバム（IndexedDB）へ自動保存されます。"))
      : (rem>0?("📸 一時スクショ保持中："+rem+"ページ（保存/終了で自動削除）"):(state.lastPurgeNotice||"🔒 提出スクショは自動削除されます。"));
    document.querySelectorAll(".v19-p127-purge-status").forEach(function(el){el.textContent=msg;});
    var cur=state.activeEvalMode==="per_page"?state.activeEvalShots[state.activePageIdx]:state.activeEvalShots[0];
    document.querySelectorAll("[data-p127-pdf-btn='1']").forEach(function(b){
      b.textContent=state.activeEvalMode==="per_page"?((cur&&cur.dataUrl)?("📄 P"+(state.activePageIdx+1)+" PDF保存（資料＋評価）"):("📄 P"+(state.activePageIdx+1)+" PDF保存（評価のみ）")):((rem>0)?"📄 PDF保存（添付資料＋評価 1枚）":"📄 PDF保存（評価レポート）");
    });
  }
  function b64ToBytes(url){
    var idx=String(url||"").indexOf(","); if(idx<0)return new Uint8Array(0);
    var b64=url.slice(idx+1);
    if(typeof atob==="function"){var bin=atob(b64),out=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i)&255;return out;}
    return typeof Buffer!=="undefined"?new Uint8Array(Buffer.from(b64,"base64")):new Uint8Array(0);
  }
  function buildPdfFromJpegPages(pages){
    var list=(pages||[]).filter(function(p){return p&&p.jpegBytes&&p.jpegBytes.length>0;});
    if(!list.length)throw new Error("PDF化するページがありません。");
    var chunks=[],len=0;
    function pushS(s){var b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;chunks.push(b);len+=b.length;}
    function pushB(b){chunks.push(b);len+=b.length;}
    pushS("%PDF-1.4\n"); pushB(new Uint8Array([37,226,227,207,211,10]));
    var tot=2+list.length*3, off=new Array(tot+1);
    off[1]=len; pushS("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    var kids=[]; for(var i=0;i<list.length;i++)kids.push((3+i*3)+" 0 R");
    off[2]=len; pushS("2 0 obj\n<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+list.length+" >>\nendobj\n");
    for(var p=0;p<list.length;p++){
      var pg=list[p],pw=Math.round(pg.pageW||595),ph=Math.round(pg.pageH||842),iw=Math.max(1,Math.round(pg.width||1240)),ih=Math.max(1,Math.round(pg.height||1754));
      var po=3+p*3,io=4+p*3,co=5+p*3,cs="q\n"+pw+" 0 0 "+ph+" 0 0 cm\n/Im0 Do\nQ\n";
      off[po]=len; pushS(po+" 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pw+" "+ph+"] /Resources << /XObject << /Im0 "+io+" 0 R >> >> /Contents "+co+" 0 R >>\nendobj\n");
      off[io]=len; pushS(io+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+iw+" /Height "+ih+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+pg.jpegBytes.length+" >>\nstream\n");
      pushB(pg.jpegBytes); pushS("\nendstream\nendobj\n");
      off[co]=len; pushS(co+" 0 obj\n<< /Length "+cs.length+" >>\nstream\n"+cs+"endstream\nendobj\n");
    }
    var xr=len; pushS("xref\n0 "+(tot+1)+"\n0000000000 65535 f \n");
    for(var o=1;o<=tot;o++){var s=String(off[o]||0);while(s.length<10)s="0"+s;pushS(s+" 00000 n \n");}
    pushS("trailer\n<< /Size "+(tot+1)+" /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF\n");
    var res=new Uint8Array(len),pos=0; for(var c=0;c<chunks.length;c++){res.set(chunks[c],pos);pos+=chunks[c].length;} return res;
  }
  function savePdf(bytes,name){
    if(typeof document==="undefined"||typeof Blob==="undefined")return false;
    var u=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"})); tempUrls.push(u);
    var a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click();
    setTimeout(function(){try{a.remove();URL.revokeObjectURL(u);}catch(e){void e;}},2500);
    return true;
  }
  function mergePageMetrics(pages){
    if(!pages||!pages.length)return null;
    if(pages.length===1)return pages[0].imageMetrics;
    var n=pages.length,col=0,den=0,str=0,ink=0,hs=[];
    for(var i=0;i<n;i++){var m=pages[i].imageMetrics||{};col=Math.max(col,Number(m.colorTypes||1));den+=Number(m.densityScore||50);str+=Number(m.structScore||55);ink+=Number(m.inkRatio||25);hs.push(String(m.hash||i));}
    var d=Math.min(100,Math.round(den/n+Math.min(14,(n-1)*4))), s=Math.min(100,Math.round(str/n+Math.min(10,(n-1)*3)));
    return{isTextMode:false,inkRatio:Math.min(100,Math.round(ink/n)),colorTypes:col,activeBlocks:10,densityScore:d,structScore:s,isBlank:false,isNonNotePhoto:false,pageCount:n,hash:"m_"+hs.join("_").slice(0,40),metaText:"複数ページ統合("+n+"P・構造"+s+"・密度"+d+")"};
  }
  function compressFile(file,prof){
    return new Promise(function(resolve){
      if(typeof document==="undefined"||typeof Image==="undefined"){resolve({dataUrl:"",width:900,height:1273,approxBytes:0});return;}
      var u=URL.createObjectURL(file), img=new Image();
      img.onload=function(){
        var sc=Math.min(1,prof.maxDim/Math.max(img.naturalWidth||1,img.naturalHeight||1));
        var cw=Math.max(1,Math.round((img.naturalWidth||1)*sc)), ch=Math.max(1,Math.round((img.naturalHeight||1)*sc));
        var cvs=document.createElement("canvas"); cvs.width=cw; cvs.height=ch;
        var ctx=cvs.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cw,ch); ctx.drawImage(img,0,0,cw,ch);
        var url=cvs.toDataURL("image/jpeg",prof.quality); cvs.width=cvs.height=0; URL.revokeObjectURL(u);
        resolve({dataUrl:url,width:cw,height:ch,approxBytes:Math.round(url.length*0.75)});
      };
      img.onerror=function(){URL.revokeObjectURL(u);resolve({dataUrl:"",width:900,height:1273,approxBytes:0});};
      img.src=u;
    });
  }
  function decodeLatin1(u8){
    if(typeof TextDecoder==="function"){try{return new TextDecoder("latin1").decode(u8);}catch(e){void e;}}
    var out=""; for(var i=0;i<u8.length;i+=16384){out+=String.fromCharCode.apply(null,u8.subarray(i,Math.min(u8.length,i+16384)));} return out;
  }
  function inflatePdfStream(bytes, fmt){
    if(SL.V24SecurityDefense && typeof SL.V24SecurityDefense.safeInflateBytes === "function"){
      return SL.V24SecurityDefense.safeInflateBytes(bytes, fmt, 30 * 1024 * 1024, 5000);
    }
    if(typeof DecompressionStream!=="function") return Promise.resolve(null);
    return new Promise(function(resolve){
      var done=false, limit=30*1024*1024;
      var fin=function(v){ if(!done){ done=true; clearTimeout(tid); resolve(v); } };
      var tid=setTimeout(function(){ fin(null); }, 5000);
      try{
        var ds=new DecompressionStream(fmt);
        var srcStream=(typeof Blob==="function")?new Blob([bytes]).stream():new Response(bytes).body;
        var rd=srcStream.pipeThrough(ds).getReader(), chunks=[], total=0;
        function pump(){
          rd.read().then(function(st){
            if(done){ try{ rd.cancel(); }catch(e){void e;} return; }
            if(st.done){
              var out=new Uint8Array(total), off=0;
              for(var i=0;i<chunks.length;i++){ out.set(chunks[i], off); off+=chunks[i].length; }
              fin(out); return;
            }
            if(st.value && st.value.byteLength){
              total += st.value.byteLength;
              if(total > limit){ try{ rd.cancel(); }catch(e){void e;} fin(null); return; }
              chunks.push(st.value);
            }
            pump();
          }).catch(function(){ fin(null); });
        }
        pump();
      }catch(_){ fin(null); }
    });
  }
  function scanPdfChunk(txt, acc, skipBefore){
    var m=txt.match(/\/Linearized\b[\s\S]{0,400}?\/N\s+(\d+)/);
    if(m){var lv=parseInt(m[1],10); if(lv>acc.linearized)acc.linearized=lv;}
    var rePages=/\/Type\s*\/Pages\b/g, pm;
    while((pm=rePages.exec(txt))!==null){
      var s=Math.max(0,pm.index-2000), e=Math.min(txt.length,pm.index+8000);
      var pre=txt.lastIndexOf("<<",pm.index); if(pre>=s)s=pre;
      var nxt=txt.indexOf(">>",pm.index); if(nxt>pm.index&&nxt<e)e=nxt+2;
      var cm=txt.slice(s,e).match(/\/Count\s+(\d+)/);
      if(cm){var cv=parseInt(cm[1],10); if(cv>acc.pagesCount)acc.pagesCount=cv;}
    }
    var rePage=/\/Type\s*\/Page(?![sA-Za-z0-9_])/g, pg;
    while((pg=rePage.exec(txt))!==null){if(pg.index>=skipBefore)acc.pageObjs++;}
  }
  function countPdfPagesFromBuffer(ab){
    if(!ab||!ab.byteLength) return Promise.resolve(1);
    var u8=new Uint8Array(ab), acc={linearized:0,pagesCount:0,pageObjs:0}, chunk=1048576, ov=8192;
    for(var pos=0;pos<u8.length;pos+=chunk){
      var st=Math.max(0,pos-ov), en=Math.min(u8.length,pos+chunk);
      scanPdfChunk(decodeLatin1(u8.subarray(st,en)), acc, pos===0?0:(pos-st));
    }
    if(acc.pagesCount>1||acc.linearized>1){
      return Promise.resolve(Math.max(1,Math.min(500,acc.pagesCount||acc.linearized)));
    }
    var raw=u8.length<=25*1024*1024?decodeLatin1(u8):"";
    if(!raw||raw.indexOf("/ObjStm")<0){
      return Promise.resolve(Math.max(1,Math.min(500,acc.pagesCount||acc.linearized||acc.pageObjs||1)));
    }
    var jobs=[], reObj=/\/ObjStm\b/g, om;
    while((om=reObj.exec(raw))!==null&&jobs.length<64){
      var sIdx=raw.indexOf("stream",om.index); if(sIdx<0||sIdx-om.index>1024)continue;
      var dStart=sIdx+6; if(raw[dStart]==="\r"&&raw[dStart+1]==="\n")dStart+=2; else if(raw[dStart]==="\n"||raw[dStart]==="\r")dStart+=1;
      var eIdx=raw.indexOf("endstream",dStart); if(eIdx<0||eIdx-dStart>2097152)continue;
      var dEnd=eIdx; while(dEnd>dStart&&(raw[dEnd-1]==="\n"||raw[dEnd-1]==="\r"))dEnd--;
      var slice=u8.subarray(dStart,dEnd);
      jobs.push(inflatePdfStream(slice,"deflate").then(function(dec){
        return dec||((slice.length>2)?inflatePdfStream(slice.subarray(2),"deflate-raw"):null);
      }).then(function(dec){
        if(dec) scanPdfChunk(decodeLatin1(dec), acc, 0);
      }));
    }
    return Promise.all(jobs).then(function(){
      return Math.max(1,Math.min(500,acc.pagesCount||acc.linearized||acc.pageObjs||1));
    });
  }

  function u8ToBase64(u8){
    if(typeof Buffer!=="undefined"&&typeof Buffer.from==="function") return Buffer.from(u8).toString("base64");
    var bin="", step=8192;
    for(var i=0;i<u8.length;i+=step){
      bin+=String.fromCharCode.apply(null,u8.subarray(i,Math.min(u8.length,i+step)));
    }
    return typeof btoa==="function"?btoa(bin):"";
  }
  function extractPdfPageImagesFromBuffer(ab, maxPages){
    if(!ab||!ab.byteLength) return [];
    var u8=new Uint8Array(ab), len=u8.length, limit=Math.max(1,Math.min(200,maxPages||100));
    function findJpegEnd(start){
      var i=start+2, maxScan=Math.min(len-1, start+8*1024*1024);
      while(i<maxScan){
        if(u8[i]===0xFF){
          var mk=u8[i+1];
          if(mk===0xD9) return i+2;
          if(mk===0x00||mk===0x01||(mk>=0xD0&&mk<=0xD7)||mk===0xFF){ i+=2; continue; }
          if(mk===0xDA){
            i+=2;
            while(i<maxScan){
              if(u8[i]===0xFF&&u8[i+1]===0xD9) return i+2;
              i++;
            }
            return -1;
          }
          if(i+3<maxScan){
            var segLen=(u8[i+2]<<8)|u8[i+3];
            if(segLen>=2&&i+2+segLen<maxScan&&u8[i+2+segLen]===0xFF){ i+=2+segLen; continue; }
          }
        }
        i++;
      }
      return -1;
    }
    var rawJpegs=[];
    var pos=0;
    while(pos<len-3&&rawJpegs.length<limit*3){
      if(u8[pos]===0xFF&&u8[pos+1]===0xD8&&u8[pos+2]===0xFF){
        var end=findJpegEnd(pos);
        if(end>pos+512){
          rawJpegs.push({ start:pos, end:end, size:end-pos });
          pos=end; continue;
        }
      }
      pos++;
    }
    if(!rawJpegs.length) return [];

    // PDFオブジェクト表と /Pages -> /Kids のページ順を解決して1対1マッピング
    var latin=len<=24*1024*1024?decodeLatin1(u8):"";
    var objMap=Object.create(null);
    if(latin){
      var objRe=/(\d+)\s+\d+\s+obj\b([\s\S]{0,4000}?)endobj/g, om;
      while((om=objRe.exec(latin))!==null){
        objMap[om[1]]=om[2];
      }
      var pageObjIds=[];
      var pagesRe=/\/Type\s*\/Pages\b[\s\S]{0,4000}?\/Kids\s*\[([^\]]+)\]/g, pm;
      var kidsRefs=[];
      while((pm=pagesRe.exec(latin))!==null){
        var refRe=/(\d+)\s+\d+\s+R/g, rm;
        while((rm=refRe.exec(pm[1]))!==null) kidsRefs.push(rm[1]);
      }
      function collectPages(refId, depth){
        if(!refId||depth>8||pageObjIds.length>=limit) return;
        var body=objMap[refId]||"";
        if(/\/Type\s*\/Pages\b/.test(body)){
          var kr=/\/Kids\s*\[([^\]]+)\]/.exec(body);
          if(kr){
            var r2=/(\d+)\s+\d+\s+R/g, m2;
            while((m2=r2.exec(kr[1]))!==null) collectPages(m2[1],depth+1);
          }
        } else if(/\/Type\s*\/Page(?![sA-Za-z0-9_])/.test(body)){
          pageObjIds.push(refId);
        }
      }
      for(var k=0;k<kidsRefs.length;k++) collectPages(kidsRefs[k],0);

      if(pageObjIds.length>=2){
        var xobjToObj=Object.create(null);
        for(var oid in objMap){
          var obody=objMap[oid];
          if(/\/Subtype\s*\/Image\b/.test(obody)&&/\/DCTDecode\b/.test(obody)){
            xobjToObj[oid]=oid;
          }
        }
        var streamObjOffsets=[];
        var stRe=/(\d+)\s+\d+\s+obj\b[\s\S]{0,600}?stream\r?\n/g, sm;
        while((sm=stRe.exec(latin))!==null){
          var sPos=sm.index+sm[0].length;
          var matched=null;
          for(var j=0;j<rawJpegs.length;j++){
            if(Math.abs(rawJpegs[j].start-sPos)<=64){ matched=rawJpegs[j]; break; }
          }
          if(matched) streamObjOffsets.push({ oid:sm[1], jpeg:matched });
        }
        var oidToJpeg=Object.create(null);
        for(var so=0;so<streamObjOffsets.length;so++){
          oidToJpeg[streamObjOffsets[so].oid]=streamObjOffsets[so].jpeg;
        }
        var ordered=[];
        var used=Object.create(null);
        for(var p=0;p<pageObjIds.length&&ordered.length<limit;p++){
          var pBody=objMap[pageObjIds[p]]||"";
          var resRef=/\/Resources\s+(\d+)\s+\d+\s+R/.exec(pBody);
          var resBody=resRef?(objMap[resRef[1]]||pBody):pBody;
          var xRef=/\/XObject\s+(\d+)\s+\d+\s+R/.exec(resBody);
          var xoBody=xRef?(objMap[xRef[1]]||resBody):resBody;
          var candidates=[];
          var xr=/(\d+)\s+\d+\s+R/g, xm;
          while((xm=xr.exec(xoBody))!==null){
            if(oidToJpeg[xm[1]]) candidates.push(oidToJpeg[xm[1]]);
          }
          candidates.sort(function(a,b){return b.size-a.size;});
          var picked=candidates[0]||null;
          if(picked&&!used[picked.start]){
            used[picked.start]=true;
            ordered.push(picked);
          }
        }
        if(ordered.length===pageObjIds.length){
          return ordered.map(function(it){
            return "data:image/jpeg;base64,"+u8ToBase64(u8.subarray(it.start,it.end));
          });
        }
      }
    }

    // フォールバック：極小サムネイル（元JPEGの15%未満かつ4KB未満）を除外して順番保持
    var medianSize=rawJpegs.slice().sort(function(a,b){return a.size-b.size;})[Math.floor(rawJpegs.length/2)].size;
    var filtered=rawJpegs.filter(function(it){
      if(rawJpegs.length<=limit) return true;
      return !(it.size<4096 && it.size<medianSize*0.15);
    });
    return (filtered.length>=limit?filtered:rawJpegs).slice(0,limit).map(function(it){
      return "data:image/jpeg;base64,"+u8ToBase64(u8.subarray(it.start,it.end));
    });
  }
  function readFileArrayBuffer(file){
    if(!file) return Promise.resolve(null);
    if(typeof file.arrayBuffer==="function") return file.arrayBuffer().catch(function(){return null;});
    return new Promise(function(res){
      if(typeof FileReader!=="function"){res(null);return;}
      var fr=new FileReader(); fr.onload=function(ev){res(ev.target.result||null);}; fr.onerror=function(){res(null);};
      try{fr.readAsArrayBuffer(file);}catch(_){res(null);}
    });
  }
  function countPdfPages(file){
    if(!file) return Promise.resolve(1);
    var p=typeof file.arrayBuffer==="function"?file.arrayBuffer():new Promise(function(res){
      if(typeof FileReader!=="function"){res(null);return;}
      var fr=new FileReader(); fr.onload=function(ev){res(ev.target.result||null);}; fr.onerror=function(){res(null);};
      try{fr.readAsArrayBuffer(file);}catch(_){res(null);}
    });
    return Promise.resolve(p).then(countPdfPagesFromBuffer).catch(function(){return 1;});
  }
  function updateIngestProgressP167(done, total, status, label){
    var d = Math.max(0, Number(done) || 0);
    var t = Math.max(0, Number(total) || 0);
    var pct = t > 0 ? Math.min(100, Math.round((d / t) * 100)) : (status === "done" ? 100 : 0);
    state.p167Progress = { done: d, total: t, pct: pct, status: status || "idle", label: String(label || "") };
    if (typeof document === "undefined") return;
    var barBox = document.getElementById("v19-p167-progress-box");
    var barFill = document.getElementById("v19-p167-progress-fill");
    var barTxt = document.getElementById("v19-p167-progress-text");
    if (barBox) barBox.style.display = (status === "running" || status === "done") ? "block" : "none";
    if (barFill) barFill.style.width = pct + "%";
    if (barTxt) barTxt.textContent = label || "";
  }
  function sanitizeThumbUrlP167(raw){
    var s = String(raw || "").trim();
    if (/^data:image\/(?:png|jpe?g|webp|gif|bmp|avif);base64,[A-Za-z0-9+\/=\s]+$/i.test(s)) return s;
    return "";
  }
  function renderPreviewStripP167(panel){
    if (!panel || typeof document === "undefined") return;
    var wrap = panel.querySelector("#v19-p167-preview-strip");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "v19-p167-preview-strip";
      wrap.style.cssText = "margin-top:8px;padding-top:7px;border-top:1px dashed rgba(56,189,248,.35);";
      panel.appendChild(wrap);
    }
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);

    var prg = state.p167Progress || { done: 0, total: 0, pct: 0, status: "idle", label: "" };
    var pBox = document.createElement("div");
    pBox.id = "v19-p167-progress-box";
    pBox.style.cssText = "display:" + ((prg.status === "running" || prg.status === "done") ? "block" : "none") + ";margin-bottom:6px;";
    var pTxt = document.createElement("div");
    pTxt.id = "v19-p167-progress-text";
    pTxt.style.cssText = "font-size:12px;font-weight:800;color:#bae6fd;margin-bottom:3px;";
    pTxt.textContent = prg.label || "";
    var pTrack = document.createElement("div");
    pTrack.style.cssText = "height:6px;border-radius:999px;background:#1e293b;overflow:hidden;";
    var pFill = document.createElement("div");
    pFill.id = "v19-p167-progress-fill";
    pFill.style.cssText = "height:100%;width:" + (prg.pct || 0) + "%;background:#38bdf8;";
    pTrack.appendChild(pFill);
    pBox.appendChild(pTxt);
    pBox.appendChild(pTrack);
    wrap.appendChild(pBox);

    var withImgs = state.stagedPages.filter(function (pg) { return pg && sanitizeThumbUrlP167(pg.dataUrl); });
    if (!withImgs.length) return;
    var head = document.createElement("div");
    head.style.cssText = "font-size:12px;font-weight:800;color:#fde68a;margin-bottom:5px;";
    head.textContent = "🖼️ 読み込みプレビュー（" + withImgs.length + "枚／評価画面で回転・くっきり補正・拡大・OCR再試行ができます）";
    wrap.appendChild(head);

    var grid = document.createElement("div");
    grid.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;";
    var showMax = Math.min(6, withImgs.length);
    for (var i = 0; i < showMax; i++) {
      (function (pg) {
        var card = document.createElement("button");
        card.type = "button";
        card.setAttribute("data-v19-p167-thumb", String(pg.pageNo || 1));
        card.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px;border-radius:6px;border:1px solid #475569;background:#020617;color:#e2e8f0;cursor:pointer;";
        var im = document.createElement("img");
        im.src = sanitizeThumbUrlP167(pg.dataUrl);
        im.alt = "P" + (pg.pageNo || 1);
        im.style.cssText = "width:52px;height:66px;object-fit:cover;border-radius:4px;background:#fff;";
        var cap = document.createElement("span");
        cap.style.cssText = "font-size:10.5px;font-weight:800;";
        cap.textContent = "P" + (pg.pageNo || 1);
        card.appendChild(im);
        card.appendChild(cap);
        card.onclick = function () {
          if (SL.V23HomeStudyMultiPageReportPdf && typeof SL.V23HomeStudyMultiPageReportPdf.openPreviewLightboxP167 === "function") {
            SL.V23HomeStudyMultiPageReportPdf.openPreviewLightboxP167(pg, pg.dataUrl, document);
          }
        };
        grid.appendChild(card);
      })(withImgs[i]);
    }
    if (withImgs.length > showMax) {
      var more = document.createElement("span");
      more.style.cssText = "font-size:12px;font-weight:800;color:#7dd3fc;padding:4px 8px;border-radius:999px;border:1px solid #38bdf8;";
      more.textContent = "ほか +" + (withImgs.length - showMax) + "ページ";
      grid.appendChild(more);
    }
    wrap.appendChild(grid);
  }
  function analyzePdfPagesInBatches(pages){
    var iq=SL.V14StudyInquiry100;
    if(!iq||typeof iq.analyzeImageDataUrl!=="function"||!Array.isArray(pages)||!pages.length) return Promise.resolve();
    var targets=pages.filter(function(pg){return pg&&pg.kind==="pdf"&&pg.dataUrl;});
    if(!targets.length) return Promise.resolve();
    var idx=0;
    var doneCnt=0;
    updateIngestProgressP167(0, targets.length, "running", "📥 スキャンPDFの画像解析中... 0 / " + targets.length + " ページ");
    function nextBatch(){
      if(idx>=targets.length){
        updateIngestProgressP167(targets.length, targets.length, "done", "✅ 全" + targets.length + "ページの画像解析が完了しました（評価ボタンを押せます）");
        return Promise.resolve();
      }
      var slice=targets.slice(idx, idx+2);
      idx+=2;
      return Promise.all(slice.map(function(pg){
        // Phase 141: 教科自動判別を廃止したため、添付時OCRは実行しない
        var ocrP = Promise.resolve("");
        return Promise.all([iq.analyzeImageDataUrl(pg.dataUrl, pg.fileName), ocrP]).then(function(pair){
          var im = pair[0], ocrTxt = pair[1] || "";
          if (ocrTxt) {
            pg.ocrText = (iq && typeof iq.sanitizeExtractedText === "function") ? iq.sanitizeExtractedText(ocrTxt) : ocrTxt;
          }
          if(im){
            im.pageNo=pg.pdfPageNo||pg.pageNo;
            im.pageCount=pg.pdfTotalPages||1;
            im.metaText=pg.fileName+" ("+im.metaText+")";
            pg.imageMetrics=im;
          }
        }).catch(function(err){ void err; }).then(function(){
          doneCnt++;
          updateIngestProgressP167(doneCnt, targets.length, "running", "📥 スキャンPDFの画像解析中... " + doneCnt + " / " + targets.length + " ページ");
        });
      })).then(function(){
        if(idx>=targets.length){
          updateIngestProgressP167(targets.length, targets.length, "done", "✅ 全" + targets.length + "ページの画像解析が完了しました（評価ボタンを押せます）");
          return;
        }
        return new Promise(function(res){ setTimeout(res, 35); }).then(nextBatch);
      });
    }
    return nextBatch();
  }
  function ingestFiles(fileList, append){
    var files=Array.prototype.slice.call(fileList||[]); if(!files.length)return Promise.resolve([]);
    if(!append){clearList(state.stagedPages); clearList(state.activeEvalShots); state.currentBatchId = "batch_" + Date.now() + "_" + Math.floor(Math.random() * 100000); state.evalMode="per_page";}
    var prof=computeCompressionProfile(state.stagedPages.length+files.length), iq=SL.V14StudyInquiry100, chain=Promise.resolve();
    files.forEach(function(f){
      chain=chain.then(function(){
        var isImg=(f.type||"").indexOf("image/")===0||/\.(png|jpe?g|webp|gif)$/i.test(f.name||"");
        var isPdf=(f.type||"").toLowerCase()==="application/pdf"||/\.pdf$/i.test(f.name||"");
        if(/\.(?:html?|svg|xml|js|mjs|exe|bat|cmd|sh)$/i.test(f.name||"") || /svg\+xml|text\/html/i.test(f.type||"")) return;
        var p=isImg?compressFile(f,prof):Promise.resolve({dataUrl:"",width:900,height:1273,approxBytes:f.size||0});
        var a=(iq&&iq.analyzeAttachedFile)?iq.analyzeAttachedFile(f).catch(function(){return null;}):Promise.resolve(null);
        var pdfBufP=isPdf?readFileArrayBuffer(f):Promise.resolve(null);
        var pc=pdfBufP.then(function(ab){return isPdf?countPdfPagesFromBuffer(ab):1;});
        return Promise.all([p,a,pc,pdfBufP]).then(function(quad){
          var comp=quad[0],att=quad[1],pageCount=Math.max(1,quad[2]||1),pdfAb=quad[3];
          var pdfImgs=(isPdf&&pdfAb)?extractPdfPageImagesFromBuffer(pdfAb,pageCount):[];
          var m=(att&&att.imageMetrics)||{isTextMode:false,colorTypes:1,densityScore:55,structScore:60,hash:"f_"+Date.now(),metaText:f.name};
          var rawFullTxt=(att&&att.extractedText)||"";
          var fullTxt=(iq&&typeof iq.sanitizeExtractedText==="function")?iq.sanitizeExtractedText(rawFullTxt):rawFullTxt;
          var added=[];
          if(isPdf&&pageCount>1){
            var byFf=fullTxt?fullTxt.split("\f"):[];
            var step=fullTxt?Math.max(1,Math.ceil(fullTxt.length/pageCount)):0;
            for(var pg=1;pg<=pageCount;pg++){
              var segRaw=!fullTxt?"":((byFf.length>=pageCount)?(byFf[pg-1]||""):fullTxt.slice((pg-1)*step,pg*step));
              var seg=(iq&&typeof iq.sanitizeExtractedText==="function")?iq.sanitizeExtractedText(segRaw):segRaw;
              var pm=Object.assign({},m,{pageNo:pg,pageCount:pageCount,hash:(m.hash||("pdf_"+Date.now()))+"_p"+pg,metaText:f.name+" (P"+pg+"/"+pageCount+")"});
              var rec={pageNo:state.stagedPages.length+1,fileName:f.name+" (P"+pg+"/"+pageCount+")",sourceFileName:f.name,pdfPageNo:pg,pdfTotalPages:pageCount,kind:"pdf",dataUrl:pdfImgs[pg-1]||"",width:comp.width,height:comp.height,approxBytes:Math.round((f.size||0)/pageCount),extractedText:seg,imageMetrics:pm,selected:true};
              state.stagedPages.push(rec);
              added.push(rec);
            }
            // ファイル名・テキストから単一教科が特定できない複数ページPDF（例: 自主学習.pdf）は自動で「複数教科」を選択
            try{
              var fnSubj=(iq&&typeof iq.detectSubjectFromText==="function")?iq.detectSubjectFromText(fullTxt,f.name||""):"";
              if(!fnSubj&&typeof document!=="undefined"){
                var subjSel=document.getElementById("v14-n-subj");
                /* Phase 141: ユーザーがSTEP 2で選択した教科をそのまま維持（自動「複数教科」切替なし） */
              }
            }catch(e){void e;}
          }else{
            var oneImg=isImg?comp.dataUrl:(pdfImgs[0]||"");
            var oneRec={pageNo:state.stagedPages.length+1,fileName:f.name,kind:isImg?"image":(isPdf?"pdf":"doc"),dataUrl:oneImg,width:comp.width,height:comp.height,approxBytes:comp.approxBytes,extractedText:fullTxt,imageMetrics:m,selected:true};
            state.stagedPages.push(oneRec);
            added.push(oneRec);
          }
          return analyzePdfPagesInBatches(added);
        });
      });
    });
    return chain.then(function(){state.rangeText=formatSelectionText(state.stagedPages);renderMultiPagePanel();return state.stagedPages;});
  }
  function renderShotA4(shot,subj){
    return new Promise(function(resolve){
      if(typeof document==="undefined"||typeof Image==="undefined"){resolve({jpegBytes:new Uint8Array(0),width:1240,height:1754});return;}
      var W=1240,H=1754,cvs=document.createElement("canvas");cvs.width=W;cvs.height=H;var ctx=cvs.getContext("2d");
      ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.fillStyle="#0f172a";ctx.fillRect(0,0,W,84);ctx.fillStyle="#fef08a";ctx.font="bold 26px sans-serif";ctx.fillText("📎 提出資料（"+(subj||"家庭学習")+"）",36,52);
      var im=new Image();
      im.onload=function(){var r=Math.min((W-80)/(im.naturalWidth||1),(H-150)/(im.naturalHeight||1));var dw=Math.round((im.naturalWidth||1)*r),dh=Math.round((im.naturalHeight||1)*r);ctx.drawImage(im,(W-dw)/2,110+(H-150-dh)/2,dw,dh);var u=cvs.toDataURL("image/jpeg",0.78);cvs.width=cvs.height=0;resolve({jpegBytes:b64ToBytes(u),width:W,height:H});};
      im.onerror=function(){var u=cvs.toDataURL("image/jpeg",0.75);cvs.width=cvs.height=0;resolve({jpegBytes:b64ToBytes(u),width:W,height:H});};
      im.src=shot.dataUrl;
    });
  }
  function renderReportA4(r){
    var W=1240,H=1754,cvs=document.createElement("canvas");cvs.width=W;cvs.height=H;var ctx=cvs.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.fillStyle="#1b365d";ctx.fillRect(0,0,W,120);ctx.fillStyle="#fef08a";ctx.font="bold 30px sans-serif";ctx.fillText("📓 家庭学習 評価レポート｜ランク "+(r.rank||0)+"/100",38,56);
    ctx.fillStyle="#fff";ctx.font="20px sans-serif";ctx.fillText("5領域合計 "+(r.domain5Total||0)+"/5000 ÷ 50 ＝ ランク "+(r.rank||0)+"  到達度 "+(r.attainmentLevel||"L1"),38,96);
    var items=(r.evidenceItems||[]);
    for(var i=0;i<5;i++){var ev=items[i]||{},y=155+i*295;ctx.strokeStyle="#cbd5e1";ctx.strokeRect(36,y,W-72,275);ctx.fillStyle="#0f172a";ctx.font="bold 22px sans-serif";ctx.fillText((ev.area||DOMAIN_META[i].full)+"  Lv."+(ev.score||0)+"/1000",56,y+40);ctx.font="17px sans-serif";ctx.fillText(String(ev.criterionBody||ev.text||"").slice(0,55),56,y+84);ctx.fillStyle="#92400e";ctx.fillText("▶ "+(ev.nextStepBody||"").slice(0,55),56,y+165);}
    var u=cvs.toDataURL("image/jpeg",0.85);cvs.width=cvs.height=0;return{jpegBytes:b64ToBytes(u),width:W,height:H};
  }
  function downloadEvaluationPdf(evalObj){
    var r=evalObj||(state.activeEvalResults[state.activePageIdx])||(SL.V18StudyInquiryNextCurriculum&&SL.V18StudyInquiryNextCurriculum.getLastEvaluation&&SL.V18StudyInquiryNextCurriculum.getLastEvaluation());
    if(!r)return Promise.resolve({ok:false});
    var shots=state.activeEvalMode==="per_page"?[state.activeEvalShots[state.activePageIdx]].filter(Boolean):state.activeEvalShots.filter(function(s){return s&&s.dataUrl;});
    if(!shots.length&&r._p132ShotDataUrl) shots=[{dataUrl:r._p132ShotDataUrl,fileName:(r._p74Meta&&r._p74Meta.attachedFileName)||"提出資料",pageNo:1}];
    if(!shots.length&&state.stagedPages[0]&&state.stagedPages[0].dataUrl) shots=[state.stagedPages[0]];
    var subj=(r._p74Meta&&r._p74Meta.subject)||r.subject||"家庭学習";
    if(SL.V23HomeStudyMultiPageReportPdf&&typeof SL.V23HomeStudyMultiPageReportPdf.renderCombinedSingleA4Page==="function"){
      var entry={pageNo:1,totalPages:1,fileName:(shots[0]&&shots[0].fileName)||(r._p74Meta&&r._p74Meta.attachedFileName)||"提出資料",dataUrl:(shots[0]&&shots[0].dataUrl)||"",subject:subj,autoDetected:!!r._v23AutoSubject,evalResult:r};
      return SL.V23HomeStudyMultiPageReportPdf.renderCombinedSingleA4Page(entry,null).then(function(pg){
        var bytes=buildPdfFromJpegPages([pg]);
        var fn="家庭学習_"+safeName(subj)+"_ランク"+(r.rank||0)+".pdf";
        savePdf(bytes,fn);
        purgeScreenshots("PDF保存完了",{includeStaged:true});
        return{ok:true,pages:1,filename:fn,bytesLength:bytes.length};
      });
    }
    return Promise.all(shots.map(function(s){return renderShotA4(s,subj);})).then(function(ps){
      var bytes=buildPdfFromJpegPages(ps.concat([renderReportA4(r)]));
      var fn="家庭学習_"+safeName(subj)+"_ランク"+(r.rank||0)+".pdf";
      savePdf(bytes,fn);
      purgeScreenshots("PDF保存完了",{includeStaged:true});
      return{ok:true,pages:ps.length+1,filename:fn};
    });
  }
  function loadRecords(){try{var raw=localStorage.getItem(PORTFOLIO_KEY);var a=raw?JSON.parse(raw):[];return Array.isArray(a)?a:[];}catch(_){return[];}}
  function getDomScore(rec,key){
    if(rec&&rec.domain5Scores&&rec.domain5Scores[key]!=null)return Number(rec.domain5Scores[key])||0;
    var s1=Number(rec.s1||0),s2=Number(rec.s2||0),s3=Number(rec.s3||0),s4=Number(rec.s4||0);
    return Math.round((key==="d1"?(s1*.55+s3*.45):key==="d2"?(s1*.5+s2*.5):key==="d3"?s2:key==="d4"?s3:s4)/25*1000);
  }
  function buildSubjectGrowthAnalysis(recs,subj){
    var sorted=(recs||[]).slice().sort(function(a,b){return(new Date(a.createdAt||a.date||0).getTime()||0)-(new Date(b.createdAt||b.date||0).getTime()||0);});
    if(!sorted.length)return null;
    var first=sorted[0],latest=sorted[sorted.length-1],delta=Number(latest.rank||0)-Number(first.rank||0);
    var stats=DOMAIN_META.map(function(dm){var f=getDomScore(first,dm.key),l=getDomScore(latest,dm.key);return{key:dm.key,full:dm.full,color:dm.color,first:f,latest:l,delta:l-f};});
    var imp=stats.slice().sort(function(a,b){return b.delta-a.delta;})[0];
    var sign=delta>0?("＋"+delta):String(delta);
    return{subject:subj,studentName:latest.name||first.name||"未設定",grade:latest.grade||"",count:sorted.length,periodText:fmtShort(first)+"〜"+fmtShort(latest),first:first,latest:latest,rankDelta:delta,firstLv:first.attainmentLevel||"L1",latestLv:latest.attainmentLevel||"L1",domainStats:stats,records:sorted,narrative:{trend:"計"+sorted.length+"回提出し、ランク "+first.rank+"→"+latest.rank+"（"+sign+"）へ変容。",growth:"最も伸びた領域は「"+imp.full+"」（＋"+imp.delta+"）。",next:"弱い領域に1文足して次のランクへ進もう。"}};
  }
  function groupPortfolioBySubject(student){
    var all=loadRecords().filter(function(r){return!student||student==="ALL"||String((r&&r.name)||"匿名").trim()===String(student||"").trim();});
    var map={},order=[];
    all.forEach(function(r){var s=String(r.subject||"情報・総合・その他");if(!map[s]){map[s]=[];order.push(s);}map[s].push(r);});
    return order.map(function(s){return buildSubjectGrowthAnalysis(map[s],s);}).filter(Boolean);
  }
  function buildSubjectsPrintDocument(list){
    var sheets=(list||[]).map(function(an,i){
      var rows=an.records.slice(-10).map(function(r,idx){return"<tr><td>"+(idx+1)+"</td><td>"+esc(r.date||fmtShort(r))+"</td><td>"+(r.rank||0)+"</td><td>"+esc(r.attainmentLevel||"L1")+"</td><td>"+esc(r.evidence||"記録済")+"</td></tr>";}).join("");
      return'<section class="p127-a4-sheet'+(i===list.length-1?' p127-last':'')+'"><h2>'+esc(an.subject)+' 変容レポート（A4・1枚）</h2><p>'+esc(an.studentName)+'｜'+an.count+'回｜ランク '+an.first.rank+'→'+an.latest.rank+'</p><table><tbody>'+rows+'</tbody></table><p>'+esc(an.narrative.trend)+' '+esc(an.narrative.growth)+'</p></section>';
    }).join("");
    return"<!DOCTYPE html><html lang='ja'><head><meta charset='UTF-8'><style>@page{size:A4 portrait;margin:8mm;}.p127-a4-sheet{page-break-after:always;}.p127-last{page-break-after:auto;}</style></head><body>"+sheets+"<" + "/body><" + "/html>";
  }
  function p127Clr(el){ while(el&&el.firstChild)el.removeChild(el.firstChild); }
  function p127Mk(tag,opts,text){
    var el=document.createElement(tag);
    if(opts){
      if(opts.id)el.id=opts.id;
      if(opts.className)el.className=opts.className;
      if(opts.type)el.type=opts.type;
      if(opts.value!=null)el.value=opts.value;
      if(opts.style)el.style.cssText=opts.style;
      if(opts.attrs){ Object.keys(opts.attrs).forEach(function(k){ el.setAttribute(k,opts.attrs[k]); }); }
    }
    if(text!=null)el.textContent=String(text);
    return el;
  }
  function openSubjectGrowthModal(initSubj){
    if(typeof document==="undefined")return;
    purgeScreenshots("変容レポートへ移動");
    var list=groupPortfolioBySubject("ALL");
    var ov=document.getElementById(GROWTH_MODAL_ID)||document.createElement("div");
    ov.id=GROWTH_MODAL_ID;
    ov.style.cssText="position:fixed;inset:0;z-index:2147483610;background:rgba(2,6,23,.92);display:flex;align-items:center;justify-content:center;padding:10px;";
    var cur=(list.filter(function(a){return a.subject===initSubj;})[0])||list[0];
    function fillSheet(shEl,targetAn){
      p127Clr(shEl);
      if(!targetAn){ shEl.appendChild(p127Mk("p",{style:"font-size:17px;padding:16px;"},"履歴なし")); return; }
      shEl.appendChild(p127Mk("h2",{style:"font-size:22px;margin:0 0 8px;color:#0f172a;"},(targetAn.subject||"")+" 変容レポート（A4・1枚）"));
      shEl.appendChild(p127Mk("p",{style:"font-size:16px;color:#334155;margin:0 0 12px;font-weight:700;"},(targetAn.studentName||"")+"｜"+targetAn.count+"回｜ランク "+targetAn.first.rank+" → "+targetAn.latest.rank));
      var tbl=p127Mk("table",{style:"width:100%;border-collapse:collapse;font-size:15.5px;"});
      var thead=p127Mk("thead");
      var htr=p127Mk("tr",{style:"background:#e2e8f0;"});
      [
        {t:"回",s:"padding:8px;border:1px solid #cbd5e1;"},
        {t:"日付",s:"padding:8px;border:1px solid #cbd5e1;"},
        {t:"ランク",s:"padding:8px;border:1px solid #cbd5e1;"},
        {t:"到達度",s:"padding:8px;border:1px solid #cbd5e1;"},
        {t:"評価の根拠・変容",s:"padding:8px;border:1px solid #cbd5e1;text-align:left;"}
      ].forEach(function(h){ htr.appendChild(p127Mk("th",{style:h.s},h.t)); });
      thead.appendChild(htr); tbl.appendChild(thead);
      var tbody=p127Mk("tbody");
      targetAn.records.slice(-15).forEach(function(r,idx){
        var tr=p127Mk("tr");
        tr.appendChild(p127Mk("td",{style:"padding:8px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;"},String(idx+1)));
        tr.appendChild(p127Mk("td",{style:"padding:8px 10px;border:1px solid #cbd5e1;white-space:nowrap;"},String(r.date||fmtShort(r))));
        tr.appendChild(p127Mk("td",{style:"padding:8px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:800;color:#1d4ed8;"},String(r.rank||0)));
        tr.appendChild(p127Mk("td",{style:"padding:8px 10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;"},String(r.attainmentLevel||"L1")));
        tr.appendChild(p127Mk("td",{style:"padding:8px 10px;border:1px solid #cbd5e1;line-height:1.65;"},String(r.evidence||"記録済")));
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody); shEl.appendChild(tbl);
      shEl.appendChild(p127Mk("p",{style:"font-size:16px;margin-top:14px;padding:12px 14px;background:#f1f5f9;border-left:4px solid #2563eb;border-radius:6px;line-height:1.65;"},(targetAn.narrative.trend||"")+" "+(targetAn.narrative.growth||"")));
    }
    var closeBtnStyle="padding:10px 22px;border-radius:10px;border:2px solid #fca5a5;background:#dc2626;color:#fff;font-size:16px;font-weight:900;cursor:pointer;white-space:nowrap;";
    p127Clr(ov);
    var mb=p127Mk("div",{className:"v19-modal-body",style:"width:96vw;max-width:1600px;height:94vh;max-height:94vh;display:flex;flex-direction:column;background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:14px;padding:18px 22px;box-sizing:border-box;font-size:16px;"});
    var hd=p127Mk("div",{style:"display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1.5px solid rgba(148,163,184,.35);flex-shrink:0;"});
    hd.appendChild(p127Mk("strong",{style:"font-size:21px;color:#fef08a;"},"📈 教科別・時系列 変容レポート（A4・1枚）"));
    hd.appendChild(p127Mk("button",{type:"button",id:"v19-p127-gm-close",style:closeBtnStyle},"✕ 画面を閉じる"));
    mb.appendChild(hd);
    if(list.length>1){
      var tWrap=p127Mk("div",{style:"display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;"});
      list.forEach(function(a){
        var act=(cur&&a.subject===cur.subject);
        tWrap.appendChild(p127Mk("button",{type:"button",attrs:{"data-v19-gm-tab":String(a.subject)},style:"padding:7px 14px;border-radius:8px;border:1.5px solid #38bdf8;font-size:15px;font-weight:800;cursor:pointer;"+(act?"background:#0284c7;color:#fff;":"background:#1e293b;color:#e2e8f0;")},a.subject+"（"+a.count+"件）"));
      });
      mb.appendChild(tWrap);
    }
    var sheetDiv=p127Mk("div",{id:"v19-p127-gm-sheet",style:"margin-top:12px;background:#fff;color:#0f172a;padding:18px 20px;border-radius:10px;flex:1;overflow:auto;font-size:16px;"});
    fillSheet(sheetDiv,cur);
    mb.appendChild(sheetDiv);
    var ft=p127Mk("div",{style:"display:flex;justify-content:flex-end;margin-top:12px;flex-shrink:0;"});
    ft.appendChild(p127Mk("button",{type:"button",attrs:{"data-v19-gm-close-bottom":"1"},style:closeBtnStyle},"✕ 画面を閉じる"));
    mb.appendChild(ft);
    ov.appendChild(mb);
    document.body.appendChild(ov);
    function closeModal(){ ov.remove(); document.removeEventListener("keydown", onEsc); }
    function onEsc(ev){ if(ev.key==="Escape") closeModal(); }
    document.addEventListener("keydown", onEsc);
    ov.addEventListener("click", function(ev){ if(ev.target===ov) closeModal(); });
    var cl=ov.querySelector("#v19-p127-gm-close"); if(cl)cl.onclick=closeModal;
    var cl2=ov.querySelector("[data-v19-gm-close-bottom='1']"); if(cl2)cl2.onclick=closeModal;
    ov.querySelectorAll("[data-v19-gm-tab]").forEach(function(tb){
      tb.onclick=function(){
        var sj=tb.getAttribute("data-v19-gm-tab");
        var hit=list.filter(function(a){return a.subject===sj;})[0];
        var sh=ov.querySelector("#v19-p127-gm-sheet");
        if(sh&&hit)fillSheet(sh,hit);
        ov.querySelectorAll("[data-v19-gm-tab]").forEach(function(b){
          var isA=b.getAttribute("data-v19-gm-tab")===sj;
          b.style.background=isA?"#0284c7":"#1e293b";
          b.style.color=isA?"#fff":"#e2e8f0";
        });
      };
    });
  }
  function renderMultiPagePanel(){
    if(typeof document==="undefined")return;
    var fi=document.getElementById("v14-n-file"); if(!fi||!fi.parentNode)return;
    try{fi.multiple=true;}catch(e){void e;}
    var panel=document.getElementById(PANEL_ID)||document.createElement("div");
    panel.id=PANEL_ID; panel.style.cssText="margin-top:10px;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,.88);border:1.5px solid #38bdf8;color:#f8fafc;font-size:15px;line-height:1.55;";
    var body=panel.querySelector("#v19-p127-mp-body");
    if(!body){body=document.createElement("div");body.id="v19-p127-mp-body";panel.insertBefore(body,panel.firstChild);}
    var n=state.stagedPages.length, cur=state.evalMode||"per_page";
    function btnStyle(m){return "margin-left:6px;padding:6px 13px;border-radius:8px;cursor:pointer;font-size:14.5px;border:1.5px solid #38bdf8;"+(cur===m?"background:#0284c7;color:#fff;font-weight:800;":"background:#1e293b;color:#e2e8f0;");}
    p127Clr(body);
    if(n<2){
      body.textContent="📑 複数画像・PDF対応（現在 "+n+" ページ）";
    }else{
      var selCount=state.stagedPages.filter(function(p){return p&&p.selected!==false;}).length;
      body.appendChild(p127Mk("span",null,"📑 "+n+"ページ検出："));
      [
        {m:"per_page",lbl:"1ページずつ評価"},
        {m:"combined",lbl:"まとめて評価"},
        {m:"selected",lbl:"指定ページのみ"}
      ].forEach(function(it){
        body.appendChild(p127Mk("button",{type:"button",attrs:{"data-m":it.m},style:btnStyle(it.m)},it.lbl));
      });
      if(cur==="selected"){
        var rRow=p127Mk("div",{style:"margin-top:6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;"});
        rRow.appendChild(p127Mk("span",null,"対象ページ指定（例 1-5,10）："));
        rRow.appendChild(p127Mk("input",{id:"v19-p127-range-input",type:"text",value:String(state.rangeText||("1-"+n)),style:"width:150px;padding:2px 6px;border-radius:4px;border:1px solid #64748b;background:#0f172a;color:#f8fafc;font-size:12px;"}));
        rRow.appendChild(p127Mk("span",{style:"color:#7dd3fc;"},"選択中 "+selCount+"/"+n+"P"));
        body.appendChild(rRow);
      }
      body.appendChild(p127Mk("div",{attrs:{"data-v19-p148-multisubj-note":"1"},style:"margin-top:7px;padding:6px 10px;border-radius:7px;background:rgba(254,243,199,0.14);border:1.5px solid rgba(251,191,36,0.7);color:#fef08a;font-size:13px;font-weight:800;"},"📌 複数ページ添付中：上の「教科」欄には【1ページ目の教科】を選んでください。2ページ目からは評価画面の各ページで自分で選択できます。"));
    }
    if(!panel.parentNode)fi.parentNode.insertBefore(panel,fi.nextSibling);
    renderPreviewStripP167(panel);
    body.querySelectorAll("[data-m]").forEach(function(b){b.onclick=function(){state._userPickedEvalMode=true;state.evalMode=b.getAttribute("data-m");renderMultiPagePanel();};});
    var ri=body.querySelector("#v19-p127-range-input");
    if(ri){
      ri.onchange=function(){
        state.rangeText=ri.value.trim();
        var picked=parsePageSelection(state.rangeText,n);
        var arr=Array.isArray(picked)?picked:(picked&&Array.isArray(picked.pages)?picked.pages:[]);
        if(arr.length){var map={};arr.forEach(function(x){map[x]=true;});state.stagedPages.forEach(function(p,idx){p.selected=!!map[idx+1];});}
        renderMultiPagePanel();
      };
    }
  }
  function inject(){
    if(typeof document==="undefined")return;
    var fi=document.getElementById("v14-n-file");
    if(fi&&!fi.getAttribute("data-p127")){fi.setAttribute("data-p127","1");fi.addEventListener("change",function(){if(fi.files&&fi.files.length)ingestFiles(fi.files,false);});renderMultiPagePanel();}
    var sub=document.getElementById("v14-n-submit");
    if(sub&&sub.parentNode&&!document.getElementById("v19-p127-growth-btn")){
      var gb=document.createElement("button");gb.type="button";gb.id="v19-p127-growth-btn";gb.textContent="📈 教科別 変容レポート（A4）";gb.style.cssText="padding:12px 18px;border-radius:10px;background:#7c3aed;color:#fff;font-size:16px;font-weight:800;cursor:pointer;border:1.5px solid #c4b5fd;";
      gb.onclick=function(){openSubjectGrowthModal("");};sub.parentNode.appendChild(gb);
    }
    var pr=document.getElementById("v14-p74-print-btn")||document.getElementById("v14-p75-inline-print-btn");
    if(pr&&pr.parentNode&&!document.getElementById("v19-p127-pdf-btn")){
      var pb=document.createElement("button");pb.type="button";pb.id="v19-p127-pdf-btn";pb.setAttribute("data-p127-pdf-btn","1");pb.textContent="📄 PDF保存（添付資料＋評価 1枚）";pb.style.cssText="padding:8px 14px;border-radius:8px;background:#059669;color:#fff;font-weight:800;cursor:pointer;";
      pb.onclick=function(){downloadEvaluationPdf();};pr.parentNode.insertBefore(pb,pr);
      var st=document.createElement("div");st.className="v19-p127-purge-status";st.style.cssText="font-size:12px;color:#a7f3d0;margin:6px 0;";pr.parentNode.parentNode.insertBefore(st,pr.parentNode.nextSibling);
      refreshBars();
    }
  }
  if(typeof document!=="undefined"){
    document.addEventListener("click",function(e){
      var t=e&&e.target;if(!t||!t.closest)return;
      if(t.closest("#v14-p74-close-btn")||t.closest("#v14-pk-close")||t.closest(".v14-pk-tab")||t.closest("[id^=hs-go-]")||t.closest("#v14-n-mode-text"))purgeScreenshots("画面移動/終了",{includeStaged:true});
      setTimeout(inject,50);
    },true);
    if(typeof window!=="undefined"){window.addEventListener("pagehide",function(){purgeScreenshots("離脱",{includeStaged:true});});}
    var iv=setInterval(inject,1400);if(iv&&iv.unref)iv.unref();
  }
  SL.V19HomeStudyPdfMultiGrowth={_ver:1,state:state,parsePageSelection:parsePageSelection,computeCompressionProfile:computeCompressionProfile,buildPdfFromJpegPages:buildPdfFromJpegPages,mergePageMetrics:mergePageMetrics,purgeScreenshots:purgeScreenshots,downloadEvaluationPdf:downloadEvaluationPdf,buildSubjectGrowthAnalysis:buildSubjectGrowthAnalysis,groupPortfolioBySubject:groupPortfolioBySubject,buildSubjectsPrintDocument:buildSubjectsPrintDocument,openSubjectGrowthModal:openSubjectGrowthModal,countPdfPages:countPdfPages,countPdfPagesFromBuffer:countPdfPagesFromBuffer,extractPdfPageImagesFromBuffer:extractPdfPageImagesFromBuffer,ingestFiles:ingestFiles,injectButtonsIntoExistingUI:inject,getIngestProgress:function(){return state.p167Progress||{done:0,total:0,pct:0,status:"idle",label:""};}};
})();
