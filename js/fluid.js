/* LexGlass — Fluid Background + respons kaca terhadap scroll/pointer
   - 4 blob organik (canvas 2D resolusi rendah, di-upscale halus)
   - parallax scroll + drift pointer/touch ringan
   - mengatur --tilt (sudut specular rim) dan skala refraksi SVG (Chromium)
   - 25 fps, berhenti saat tab tersembunyi, statis jika prefers-reduced-motion */
(function(){
'use strict';
var root=document.documentElement,cv=document.getElementById('fluid');
if(!cv||!cv.getContext)return;
var ctx=cv.getContext('2d');if(!ctx)return;

var TAU=Math.PI*2,clamp=function(v,a,b){return v<a?a:v>b?b:v};
var mqMotion=matchMedia('(prefers-reduced-motion: reduce)');
var mqTrans=matchMedia('(prefers-reduced-transparency: reduce)');
var reduce=mqMotion.matches;

/* ---- refraksi: hanya Chromium (backdrop-filter: url() didukung di sana) ---- */
var brands=(navigator.userAgentData&&navigator.userAgentData.brands)||[];
var blink=brands.some(function(b){return /Chromium/i.test(b.brand)});
var disp=document.getElementById('fg-disp');
if(blink&&!mqTrans.matches&&window.CSS&&CSS.supports&&CSS.supports('backdrop-filter','blur(1px) url(#fg-refract)')){
  root.classList.add('fg-refract');
}else disp=null;

/* ---- warna dari token CSS tema ---- */
var COL=[[3,95,141],[75,156,211],[16,137,198],[59,130,246]],ALPHA=.38,meta=document.querySelector('meta[name=theme-color]');
function rgb(h){h=String(h).trim().replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return isNaN(n)?null:[n>>16&255,n>>8&255,n&255]}
function readTheme(){
  var cs=getComputedStyle(root);
  for(var i=0;i<4;i++){var c=rgb(cs.getPropertyValue('--fl'+(i+1)));if(c)COL[i]=c}
  var a=parseFloat(cs.getPropertyValue('--fl-a'));if(!isNaN(a))ALPHA=a;
  if(meta){var b=cs.getPropertyValue('--b2').trim();if(b)meta.setAttribute('content',b)}
  if(reduce||!running)drawStatic();
}

/* ---- blob organik ---- */
var N=7,seed=7;
function rnd(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
function mk(x,y,r,d,sq,k){
  var f1=[],f2=[],p1=[],p2=[];
  for(var i=0;i<N;i++){f1.push(.35+rnd()*.5);f2.push(.7+rnd()*.7);p1.push(rnd()*TAU);p2.push(rnd()*TAU)}
  return{x:x,y:y,r:r,d:d,sq:sq,k:k,sx:.12+rnd()*.08,sy:.1+rnd()*.08,q1:rnd()*TAU,q2:rnd()*TAU,f1:f1,f2:f2,p1:p1,p2:p2};
}
var BL=[mk(.20,.16,.60,.25,.92,1.0),mk(.82,.32,.50,.50,1.08,.85),mk(.28,.80,.56,.80,.95,.9),mk(.84,.86,.46,1.0,1.05,.75)];

var W=0,H=0,vw=0,vh=0;
function size(){
  vw=innerWidth;vh=innerHeight;
  var k=Math.min(.25,220/Math.max(vw,vh));
  W=Math.max(48,Math.round(vw*k));H=Math.max(48,Math.round(vh*k));
  cv.width=W;cv.height=H;
}

/* ---- input ---- */
var ptr={x:0,y:0,tx:0,ty:0},sy=scrollY,lastSy=sy,velS=0,tilt=0,tiltSet=0,dispSet=6;
addEventListener('pointermove',function(e){ptr.tx=e.clientX/vw-.5;ptr.ty=e.clientY/vh-.5},{passive:true});
addEventListener('touchmove',function(e){var t=e.touches[0];if(t){ptr.tx=t.clientX/vw-.5;ptr.ty=t.clientY/vh-.5}},{passive:true});
addEventListener('scroll',function(){sy=scrollY},{passive:true});

/* ---- gambar ---- */
function draw(t){
  ctx.clearRect(0,0,W,H);
  var m=Math.max(W,H),parY=Math.sin(sy/2400)*.16;
  for(var bi=0;bi<BL.length;bi++){
    var b=BL[bi],c=COL[bi],a=ALPHA*b.k;
    var cx=(b.x+Math.sin(t*b.sx+b.q1)*.07+ptr.x*.06*b.d)*W;
    var cy=(b.y+Math.cos(t*b.sy+b.q2)*.07+ptr.y*.06*b.d+parY*b.d)*H;
    var R=b.r*m,pts=[];
    for(var i=0;i<N;i++){
      var ang=i/N*TAU+t*.03*(bi%2?-1:1);
      var rr=R*(1+.2*Math.sin(t*b.f1[i]+b.p1[i])+.1*Math.sin(t*b.f2[i]+b.p2[i]));
      pts.push([cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr*b.sq]);
    }
    var g=ctx.createRadialGradient(cx,cy,0,cx,cy,R);
    g.addColorStop(0,'rgba('+c+','+a+')');
    g.addColorStop(.6,'rgba('+c+','+(a*.45)+')');
    g.addColorStop(1,'rgba('+c+',0)');
    ctx.shadowColor='rgba('+c+','+(a*.5)+')';ctx.shadowBlur=R*.35;
    ctx.fillStyle=g;ctx.beginPath();
    var p0=pts[N-1],p1=pts[0];ctx.moveTo((p0[0]+p1[0])/2,(p0[1]+p1[1])/2);
    for(var j=0;j<N;j++){var p=pts[j],q=pts[(j+1)%N];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}
    ctx.closePath();ctx.fill();
  }
  ctx.shadowBlur=0;
}
function drawStatic(){draw(4)}

/* ---- respons kaca (quantized agar tidak memicu repaint berlebihan) ---- */
function glass(){
  var target=clamp(Math.sin(sy/1800)*.7+clamp(velS/3500,-.35,.35),-1,1);
  tilt+=(target-tilt)*.12;
  var q=Math.round(tilt*50)/50;
  if(q!==tiltSet){tiltSet=q;root.style.setProperty('--tilt',q)}
  if(disp){
    var s=Math.round(5+Math.min(5,Math.abs(velS)/450));
    if(s!==dispSet){dispSet=s;disp.setAttribute('scale',s)}
  }
}

/* ---- loop ---- */
var running=false,raf=0,last=0,drive=0;
function tick(now){
  raf=requestAnimationFrame(tick);
  if(now-last<38)return;
  var dt=Math.min(.1,(now-last)/1000||.04);last=now;
  ptr.x+=(ptr.tx-ptr.x)*.06;ptr.y+=(ptr.ty-ptr.y)*.06;
  velS+=((sy-lastSy)/dt-velS)*.2;lastSy=sy;
  drive+=dt*(.6+Math.min(2.2,Math.abs(velS)/900));
  draw(drive);glass();
}
function start(){if(running||reduce||document.hidden)return;running=true;last=0;lastSy=sy;raf=requestAnimationFrame(tick)}
function stop(){running=false;cancelAnimationFrame(raf)}
document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});
mqMotion.addEventListener&&mqMotion.addEventListener('change',function(e){
  reduce=e.matches;
  if(reduce){stop();root.style.setProperty('--tilt',0);drawStatic()}else start();
});

var rt=0;
addEventListener('resize',function(){
  clearTimeout(rt);
  rt=setTimeout(function(){
    if(innerWidth===vw&&Math.abs(innerHeight-vh)<120)return; /* abaikan naik-turun URL bar */
    size();if(reduce||!running)drawStatic();
  },150);
});

/* ---- caustic: bercak cahaya mengikuti pointer pada kartu/hero/search ---- */
var pend=null,pq=false;
function flush(){
  pq=false;if(!pend)return;
  var r=pend.el.getBoundingClientRect();
  pend.el.style.setProperty('--mx',(pend.x-r.left)+'px');
  pend.el.style.setProperty('--my',(pend.y-r.top)+'px');
  pend=null;
}
function spot(e){
  var el=e.target.closest&&e.target.closest('.card,.hero,.searchbar');
  if(!el)return;
  pend={el:el,x:e.clientX,y:e.clientY};
  if(!pq){pq=true;requestAnimationFrame(flush)}
}
document.addEventListener('pointermove',spot,{passive:true});
document.addEventListener('pointerdown',spot,{passive:true});

/* ---- tema ---- */
new MutationObserver(readTheme).observe(root,{attributes:true,attributeFilter:['data-theme']});

size();readTheme();drawStatic();start();
})();
