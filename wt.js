/* 세계 보물상자 지구본 (게임앱 전용 · 사장님 11-30) — event.js 가 「세계 보물상자」를 시작할 때만 불러온다 (mk_puzzle.py 가 puzzle_static → puzzle_pub 로 복사)
 *  · MapLibre GL JS 5.24.0 (globe 투영) — cdnjs, 버전 고정 · 처음 시작할 때만 받는다
 *  · 바탕 = NASA GIBS 「Blue Marble」 위성 사진 합성(지형 음영·바다 깊이) 타일, EPSG:3857 레벨 8까지 — 글자 없음 · 무료·키 없음
 *  · 나라 경계선 = Natural Earth 50m 육지 국경(wt_borders.json — world_treasure\tools\build_hub_data.py 가 만듦) · 국경 실선, 분쟁·미확정 경계는 점선
 *  · 지명·글자는 지도에 없다. 누른 자리(경도·위도)와 화면 좌표만 event.js 에 넘기고, 맞았는지는 허브가 거리·나라(12-03 「그 나라 안이면 정답」)로 판정한다
 *  · 카메라(허브가 주는 단계) = {c:[경도,위도], e:보이는 폭 km} · 5번째 단계는 {b:[서,남,동,북]} 나라 상자 전체를 맞춤
 */
(function(){
"use strict";
var V="5.24.0", CDN="https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/"+V+"/";
var GIBS="https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg";
var BD=(window.PZB||"")+"wt_borders.json?v=1203f";
var C0=[20,20];   // 처음 모습 = 허브 WT_C0 와 같은 곳
var M=null, box=null, tapCb=null, marks=[], LP=null, IP=null;
function glOk(){ try{ var c=document.createElement("canvas"); return !!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")||c.getContext("experimental-webgl"))); }catch(e){ return false; } }
function lib(){ if(window.maplibregl) return Promise.resolve(); if(LP) return LP;
  LP=new Promise(function(ok,no){ var l=document.createElement("link"); l.rel="stylesheet"; l.href=CDN+"maplibre-gl.css"; document.head.appendChild(l);
    var s=document.createElement("script"); s.src=CDN+"maplibre-gl.js"; s.onload=function(){ if(window.maplibregl) ok(); else { LP=null; no(new Error("lib")); } }; s.onerror=function(){ LP=null; no(new Error("lib")); }; document.head.appendChild(s); });
  return LP; }
function css(){ if(document.getElementById("wtCss")) return; var s=document.createElement("style"); s.id="wtCss";
  s.textContent="#wtMap{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483001;background:radial-gradient(circle at 50% 58%,#10284a 0,#050b18 68%,#000 100%);display:none;overflow:hidden}"
   +"#wtMap .wtgl{position:absolute;inset:0}#wtMap .maplibregl-canvas{outline:none}"
   +"#wtMap .wtsrc{position:absolute;left:8px;right:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));font:600 10px/1.3 system-ui,sans-serif;color:rgba(255,255,255,.7);pointer-events:none;text-shadow:0 1px 2px #000}"
   +".wtx{font-size:22px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8));pointer-events:none}"
   // 12-03 정확한 자리 표시 + 바로 옆 작은 사진 (맞힌 뒤·「계속」 뒤) — 표시 칸(MapLibre 가 transform 을 씀)과 나타나는 움직임 칸(.wtrvi)을 나눔 · 지구본이 날아간 뒤(1.3초) 나타남
   +".wtrv{width:22px;height:22px;pointer-events:none}.wtrvi{position:relative;width:22px;height:22px;animation:wtrvIn .4s ease-out 1.3s both}"
   +".wtrvd{position:absolute;left:2px;top:2px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;background:#F24A3C;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.6)}"
   +".wtrvd:after{content:'';position:absolute;left:-9px;top:-9px;width:30px;height:30px;box-sizing:border-box;border-radius:50%;border:3px solid #ffd43b;animation:wtrvP 1.6s ease-out 1.7s infinite}"
   +".wtrvp{position:absolute;left:26px;top:50%;transform:translateY(-50%);width:clamp(88px,22vw,132px);aspect-ratio:4/3;box-sizing:border-box;border:3px solid #fff;border-radius:10px;overflow:hidden;background:#e9e2d8;box-shadow:0 3px 12px rgba(0,0,0,.5)}"
   +".wtrvp img{display:block;width:100%;height:100%;object-fit:cover}"
   +"@keyframes wtrvIn{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:none}}@keyframes wtrvP{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.6);opacity:0}}";
  document.head.appendChild(s); }
function init(){ if(IP) return IP;
  IP=lib().then(function(){ return new Promise(function(ok,no){ css();
    box=document.createElement("div"); box.id="wtMap"; box.innerHTML='<div class="wtgl"></div><div class="wtsrc">Imagery: NASA GIBS / Blue Marble · Borders: Natural Earth · MapLibre</div>'; document.body.appendChild(box); box.style.display="block";
    try{ M=new maplibregl.Map({container:box.firstChild, attributionControl:false, renderWorldCopies:false, dragRotate:false, pitchWithRotate:false, touchPitch:false, maxPitch:0, doubleClickZoom:false, center:C0, zoom:1, minZoom:0, maxZoom:10,   // 두 번 눌러 확대는 끔 — 누름 한 번 = 답 한 번
      style:{version:8, projection:{type:"globe"},
        sources:{sat:{type:"raster",tiles:[GIBS],tileSize:256,maxzoom:8}, bd:{type:"geojson",data:BD}},
        layers:[{id:"bg",type:"background",paint:{"background-color":"#0b2340"}},
          {id:"sat",type:"raster",source:"sat",paint:{"raster-fade-duration":150}},
          {id:"bdd",type:"line",source:"bd",filter:["==",["get","k"],"d"],paint:{"line-color":"#ffffff","line-opacity":0.55,"line-width":["interpolate",["linear"],["zoom"],0,0.5,5,1,8,1.6],"line-dasharray":[2,2]}},
          {id:"bdi",type:"line",source:"bd",filter:["==",["get","k"],"i"],paint:{"line-color":"#ffffff","line-opacity":0.85,"line-width":["interpolate",["linear"],["zoom"],0,0.6,4,1.1,8,2]}}]}}); }
    catch(e){ IP=null; try{ box.remove(); }catch(x){} box=null; M=null; return no(e); }
    try{ M.touchZoomRotate.disableRotation(); }catch(e){} try{ M.keyboard.disableRotation(); }catch(e){}
    var done=0, fin=function(){ if(!done){ done=1; ok(M); } }; M.on("load",fin); setTimeout(fin,15000);   // 타일이 늦어도 15초 뒤엔 시작
    M.on("click",function(e){ if(!tapCb||!e||!e.lngLat) return; var ll=e.lngLat, p=M.project(ll); if(!isFinite(ll.lat)||!isFinite(ll.lng)||!p||Math.hypot(p.x-e.point.x,p.y-e.point.y)>24) return;   // 지구본 밖(우주)을 누른 것은 무시
      var r=box.getBoundingClientRect(), w=ll.wrap?ll.wrap():ll; tapCb({lat:w.lat,lng:w.lng},{x:r.left+e.point.x,y:r.top+e.point.y}); }); }); });
  IP.catch(function(){ IP=null; });
  return IP; }
// 보이는 폭 km 가 화면 px 에 들어가는 확대 — MapLibre 지구본도 화면 가운데에선 메르카토르와 같은 축척(위도 보정)이라 같은 식
function zFor(km,px,lat){ var c=Math.max(0.05,Math.cos(lat*Math.PI/180)); return Math.log(40075016.686*c*px/(512*km*1000))/Math.LN2; }
function zGlobe(px,lat){ var c=Math.max(0.05,Math.cos(lat*Math.PI/180)); return Math.log((px*0.49)*2*Math.PI*c/512)/Math.LN2; }   // 지구본 전체가 화면에 들어가는 확대
function cam(q,top){ if(!M||!box||!q) return; var W=box.clientWidth, H=box.clientHeight, t=Math.max(0,Math.min(H*0.6,top||0)), vh=Math.max(120,H-t-26), vw=Math.max(120,W-16), c=q.c||C0, z;
  if(q.b){ var b=q.b, cy=(b[1]+b[3])/2, cx=(b[0]+b[2])/2, wkm=(b[2]-b[0])*111.32*Math.cos(cy*Math.PI/180), hkm=(b[3]-b[1])*110.57; c=[((cx+540)%360)-180,cy];
    z=Math.min(zFor(Math.max(wkm,60),vw*0.94,cy),zFor(Math.max(hkm,60),vh*0.94,cy)); }   // 5번째 = 나라 상자 전체
  else z=zFor(Math.max(60,q.e||12000),Math.min(vw,vh)*0.92,c[1]);
  z=Math.min(8.5,Math.max(z,zGlobe(Math.min(vw,vh),c[1])));
  try{ M.stop(); }catch(e){}
  M.easeTo({center:c,zoom:z,bearing:0,pitch:0,padding:{top:t,bottom:26,left:8,right:8},duration:1700,essential:true}); }
function mark(ll){ if(!M) return; var el=document.createElement("div"); el.className="wtx"; el.innerHTML='<img src="img/pz/x.webp?v=1203" width="26" height="26" alt="" aria-hidden="true" draggable="false" style="display:block;width:26px;height:26px">';   /* 12-03 클레이 X 그림 */ var m=new maplibregl.Marker({element:el,anchor:"center"}).setLngLat([ll.lng,ll.lat]).addTo(M); marks.push(m); if(marks.length>12) try{ marks.shift().remove(); }catch(e){} }   // 틀린 자리 표시
function clear(){ marks.forEach(function(m){ try{ m.remove(); }catch(e){} }); marks=[]; rvX(); }
/* 12-03 정확한 자리 보여 주기 (사장님 — 맞힌 뒤 지도가 정확한 자리로 날아가면 그 자리 표시 바로 옆에 그 명소의 작은 사진 · 힌트를 다 쓰고 못 맞혀 「계속」을 고른 판도 똑같이)
 *  rv = 허브(/npg/wt/ans · /npg/wt/fail skip)가 준 {c:[경도,위도], e:보이는 폭 km, m:문제용 작은 사본} · ph = 먼저 쓸 사진 이름들(정답 사진 → 안 오면 작은 사본) — 이미 있는 사진만, 새로 만들지 않음
 *  top = 위에 덮인 카드 아래 끝(px) — 그 아래 보이는 지도 가운데로 옮겨 카드에 가리지 않게
 *  인터넷 없이 할 때: 작은 사본은 자료를 받을 때 담아 둔 것, 정답 사진은 이 기기에 담긴 것만 off.js 가 줌 */
var RV=null;
function rvX(){ if(RV){ try{ RV.remove(); }catch(e){} RV=null; } }
function reveal(rv,ph,top){ if(!M||!box||!rv||!rv.c||!isFinite(rv.c[0])||!isFinite(rv.c[1])) return; rvX();
  cam({c:rv.c,e:rv.e||600},top);
  var el=document.createElement("div"); el.className="wtrv"; el.innerHTML='<div class="wtrvi"><i class="wtrvd"></i></div>';
  var ns=(ph||[]).filter(Boolean); if(ns.length){ var pb=document.createElement("span"), im=new Image(), k=0; pb.className="wtrvp"; im.alt=""; im.decoding="async";
    var set=function(n){ if(PIC[n]) im.crossOrigin="anonymous"; else im.removeAttribute("crossorigin"); im.src=PHB+n; };   // 모자이크가 이미 받은 작은 사본(pic, crossOrigin)·정답 카드가 받은 사진(crossOrigin 없음)과 같은 방식으로 → 기기 메모리에 있는 것을 바로 씀
    im.onerror=function(){ k++; if(k<ns.length) set(ns[k]); else pb.style.display="none"; }; set(ns[0]); pb.appendChild(im); el.firstChild.appendChild(pb); }
  RV=new maplibregl.Marker({element:el,anchor:"center"}).setLngLat([rv.c[0],rv.c[1]]).addTo(M); }
function show(cb){ return init().then(function(){ tapCb=cb; box.style.display="block"; try{ M.resize(); }catch(e){} }); }
function hide(){ tapCb=null; clear(); zoomX(); if(box) box.style.display="none"; try{ if(M) M.stop(); }catch(e){} }
/* ── 장소 사진 (12-01 사장님 「나로 하고 실행해」) — 문제 중엔 모자이크, 맞히면 선명한 사진(event.js 정답 카드)
 *  · 사진 파일 = 게임앱 사이트 wtp/<12자리>.webp (world_treasure\tools\wt_photos.py · 이름으론 장소를 알 수 없음)
 *  · 문제 중엔 허브가 준 모자이크용 작은 사본(가로 96px, pm)만 받는다 — 선명한 사진은 맞힌 뒤에만 이름을 받음
 *  · 모자이크 = 작은 사본을 가로 N칸으로 나눠 칸마다 색 평균 → N칸짜리 작은 캔버스 → 화면 크기로 키움(imageSmoothingEnabled=false)
 *  · N(가로 칸 수) = 힌트 1~5 : 4 · 7 · 12 · 22 · 40 — 힌트 1은 색만, 힌트 5는 거의 보이지만 아직 모자이크
 */
var PHB=(window.PZB||"")+"wtp/", MOS=[4,7,12,22,40], PIC={};
function pic(n){ if(PIC[n]) return PIC[n];
  PIC[n]=new Promise(function(ok,no){ var im=new Image(); im.crossOrigin="anonymous"; im.onload=function(){ ok(im); }; im.onerror=function(){ delete PIC[n]; no(new Error("pic")); }; im.src=PHB+n; });
  return PIC[n]; }
function grid(im,n){ var w=im.naturalWidth||im.width, h=im.naturalHeight||im.height, r=Math.max(1,Math.round(n*h/w)), g=document.createElement("canvas"); g.width=n; g.height=r; var gx=g.getContext("2d");
  try{ var t=document.createElement("canvas"); t.width=w; t.height=h; var tx=t.getContext("2d"); tx.drawImage(im,0,0); var d=tx.getImageData(0,0,w,h).data, A=new Float64Array(n*r*4), x, y;
    for(y=0;y<h;y++){ var by=Math.min(r-1,Math.floor(y*r/h)); for(x=0;x<w;x++){ var k=(by*n+Math.min(n-1,Math.floor(x*n/w)))*4, i=(y*w+x)*4; A[k]+=d[i]; A[k+1]+=d[i+1]; A[k+2]+=d[i+2]; A[k+3]++; } }   // 칸마다 색 평균
    var o=gx.createImageData(n,r); for(var j=0;j<n*r;j++){ var c=A[j*4+3]||1; o.data[j*4]=A[j*4]/c; o.data[j*4+1]=A[j*4+1]/c; o.data[j*4+2]=A[j*4+2]/c; o.data[j*4+3]=255; } gx.putImageData(o,0,0); }
  catch(e){ gx.imageSmoothingEnabled=true; try{ gx.imageSmoothingQuality="high"; }catch(z){} gx.drawImage(im,0,0,n,r); }   // 그림을 읽을 수 없으면 브라우저 축소로
  return g; }
function paint(cv,g,fit){ var dpr=Math.min(3,window.devicePixelRatio||1), W=cv.clientWidth||cv.width, H=cv.clientHeight||cv.height; cv.width=Math.max(1,Math.round(W*dpr)); cv.height=Math.max(1,Math.round(H*dpr));
  var x=cv.getContext("2d"), k=fit==="contain"?Math.min(cv.width/g.width,cv.height/g.height):Math.max(cv.width/g.width,cv.height/g.height), dw=g.width*k, dh=g.height*k;
  x.imageSmoothingEnabled=false; x.fillStyle="#e9e2d8"; x.fillRect(0,0,cv.width,cv.height); x.drawImage(g,0,0,g.width,g.height,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh); }
function lvN(h){ return MOS[Math.max(0,Math.min(MOS.length-1,(h||1)-1))]; }
function mosaic(cv,name,h,fit){ return pic(name).then(function(im){ if(!cv.isConnected) return; paint(cv,grid(im,lvN(h)),fit||"cover"); }); }   // 문제 창 작은 사진 (cover = 칸을 꽉 채움)
function zoomX(){ var z=document.getElementById("wtPz"); if(z) z.remove(); }
function zoom(name,h){ zoomX(); return pic(name).then(function(im){   // 누르면 화면 가운데에 크게 (같은 모자이크 단계) · 아무 데나 누르면 닫힘
  var g=grid(im,lvN(h)), a=g.width/g.height, mw=Math.min(innerWidth*0.92,560), mh=innerHeight*0.7, w=Math.min(mw,mh*a), hh=w/a;
  var z=document.createElement("div"); z.id="wtPz"; z.style.cssText="position:fixed;inset:0;z-index:2147483005;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;cursor:pointer";
  z.innerHTML='<div style="position:relative;border-radius:12px;overflow:hidden;box-shadow:0 8px 28px rgba(0,0,0,.45);border:3px solid #fff"><canvas style="display:block;width:'+Math.round(w)+'px;height:'+Math.round(hh)+'px"></canvas><span style="position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font:700 17px/30px system-ui,sans-serif;text-align:center">✕</span></div>';
  z.onclick=zoomX; document.body.appendChild(z); paint(z.querySelector("canvas"),g,"contain"); }); }
window.WTG={ok:glOk,show:show,hide:hide,cam:cam,mark:mark,clear:clear,map:function(){ return M; },mosaic:mosaic,zoom:zoom,zoomX:zoomX,pic:function(n){ return PHB+n; },lv:MOS.slice(),reveal:reveal};   // 12-03 reveal = 정확한 자리 + 작은 사진
})();
