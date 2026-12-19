(function(){
const c=document.getElementById('fluid'),x=c.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches,dm=document.getElementById('dm'),root=document.documentElement;
const B=['#035f8d','#4b9cd3','#1089c6','#3B82F6'].map((col,i)=>({col,x:[.2,.85,.3,.75][i],y:[.15,.35,.7,.9][i],r:[.5,.42,.46,.4][i],p:i*1.7,s:.00022+i*.00007,k:[.2,.35,.15,.3][i]}));
let W,H,sy=0,lsy=0,tx=0,ty=0,px=0,py=0,last=0,sc=6,ps=false,pe=null;
function size(){W=c.width=innerWidth/2|0;H=c.height=innerHeight/2|0;if(RM)frame(0)}
function blob(b,t){const m=Math.min(W,H),cx=(b.x+Math.sin(t*b.s*1.3+b.p)*.08+px*b.k*.05)*W,rawY=(b.y+Math.cos(t*b.s+b.p)*.08+py*b.k*.04)*H-sy*b.k*.05,L=H*1.6,cy=((rawY+H*.3)%L+L)%L-H*.3,rx=b.r*W*.62,ry=b.r*H*.38,n=9,P=[];
 for(let i=0;i<n;i++){const a=i/n*6.283,k=1+.18*Math.sin(t*b.s*3+i*1.9+b.p)+.1*Math.sin(t*b.s*5+i*2.7);P.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}
 const g=x.createRadialGradient(cx,cy,0,cx,cy,Math.max(rx,ry));g.addColorStop(0,b.col);g.addColorStop(1,b.col+'00');x.fillStyle=g;x.beginPath();
 const mid=(a,d)=>[(a[0]+d[0])/2,(a[1]+d[1])/2];let s=mid(P[n-1],P[0]);x.moveTo(s[0],s[1]);
 for(let i=0;i<n;i++){const q=P[i],e=mid(q,P[(i+1)%n]);x.quadraticCurveTo(q[0],q[1],e[0],e[1])}x.closePath();x.fill()}
function frame(t){x.clearRect(0,0,W,H);B.forEach(b=>blob(b,t))}
function loop(t){requestAnimationFrame(loop);if(document.hidden||t-last<33)return;last=t;px+=(tx-px)*.05;py+=(ty-py)*.05;frame(t);
 const v=Math.abs(sy-lsy);lsy=sy;const target=4+Math.min(6,v*.15);sc+=(target-sc)*.1;if(dm&&Math.abs(+dm.getAttribute('scale')-sc)>.4)dm.setAttribute('scale',sc.toFixed(1))}
addEventListener('resize',size);size();
addEventListener('scroll',()=>{sy=scrollY;root.style.setProperty('--ang',(135+(sy*.06)%50)+'deg')},{passive:true});
if(!RM){
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;pe=e;if(ps)return;ps=true;requestAnimationFrame(()=>{ps=false;const g=pe.target.closest&&pe.target.closest('.glass');if(g){const r=g.getBoundingClientRect();g.style.setProperty('--mx',pe.clientX-r.left+'px');g.style.setProperty('--my',pe.clientY-r.top+'px')}})},{passive:true});
 requestAnimationFrame(loop)}
})();
