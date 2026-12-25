// 図形の計算と乱数
let RNG=Math.random;
const rnd=n=>Math.floor(RNG()*n),ri=(a,b)=>a+rnd(b-a+1),pick=a=>a[rnd(a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
// 北を0として時計回りの角度
const bearing=(a,b)=>(Math.atan2(b.x-a.x,a.y-b.y)*180/Math.PI+360)%360;
const angDiff=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
const DIRS=['{北|きた}','{北東|ほくとう}','{東|ひがし}','{南東|なんとう}','{南|みなみ}','{南西|なんせい}','{西|にし}','{北西|ほくせい}'];
const DIRWHERE=['{上|うえ}','{右上|みぎうえ}','{右|みぎ}','{右下|みぎした}','{下|した}','{左下|ひだりした}','{左|ひだり}','{左上|ひだりうえ}'];
const dirOf=(a,b)=>Math.round(bearing(a,b)/45)%8;
// 進む向き(角度)から見て、点pが右なら1、左なら-1
function sideOf(a,b,p){const c=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);return c>0?1:-1}
function pathLen(p){let l=0;for(let i=1;i<p.length;i++)l+=dist(p[i-1],p[i]);return l}
function along(p,d){for(let i=1;i<p.length;i++){const l=dist(p[i-1],p[i]);if(d<=l||i===p.length-1)return{...lerp(p[i-1],p[i],l?Math.min(1,d/l):0),a:bearing(p[i-1],p[i]),i};d-=l}return{...p[0],a:0,i:0}}
function nearestOn(a,b,p){const L=(b.x-a.x)**2+(b.y-a.y)**2;let t=L?((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/L:0;t=Math.max(0,Math.min(1,t));const q=lerp(a,b,t);return{...q,t,d:dist(p,q)}}
function distToPath(p,q){let m=1e9;for(let i=1;i<p.length;i++)m=Math.min(m,nearestOn(p[i-1],p[i],q).d);return m}
const grow=(b,g)=>({x0:b.x0-g,x1:b.x1+g,y0:b.y0-g,y1:b.y1+g});
const hitBB=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1;
function hitSeg(b,p,q){let t0=0,t1=1;const dx=q.x-p.x,dy=q.y-p.y;for(const[u,v]of[[-dx,p.x-b.x0],[dx,b.x1-p.x],[-dy,p.y-b.y0],[dy,b.y1-p.y]]){if(!u){if(v<0)return false}else{const r=v/u;if(u<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return true}
const hitPath=(b,p,w)=>{const g=grow(b,w);for(let i=1;i<p.length;i++)if(hitSeg(g,p[i-1],p[i]))return true;return false};
// 道の角を丸くした線
function roundPath(p,r=26){let d=`M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],k=Math.min(r,dist(a,b)/2,dist(b,c)/2),u=lerp(b,a,k/(dist(a,b)||1)),v=lerp(b,c,k/(dist(b,c)||1));d+=`L${u.x.toFixed(1)} ${u.y.toFixed(1)}Q${b.x.toFixed(1)} ${b.y.toFixed(1)} ${v.x.toFixed(1)} ${v.y.toFixed(1)}`}const e=p[p.length-1];return d+`L${e.x.toFixed(1)} ${e.y.toFixed(1)}`}
// なめらかな線（閉じた形にもできる）
function smooth(p,closed){const n=p.length,g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];let d=`M${p[0].x} ${p[0].y}`;for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);d+=`C${(b.x+(c.x-a.x)/6).toFixed(1)} ${(b.y+(c.y-a.y)/6).toFixed(1)} ${(c.x-(e.x-b.x)/6).toFixed(1)} ${(c.y-(e.y-b.y)/6).toFixed(1)} ${c.x} ${c.y}`}return d+(closed?'Z':'')}
function smoothPts(p,closed,k=10){const n=p.length,g=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))],o=[];for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2),u={x:b.x+(c.x-a.x)/6,y:b.y+(c.y-a.y)/6},v={x:c.x-(e.x-b.x)/6,y:c.y-(e.y-b.y)/6};for(let j=0;j<k;j++){const t=j/k,s=1-t;o.push({x:s*s*s*b.x+3*s*s*t*u.x+3*s*t*t*v.x+t*t*t*c.x,y:s*s*s*b.y+3*s*s*t*u.y+3*s*t*t*v.y+t*t*t*c.y})}}o.push(closed?{...o[0]}:{...p[n-1]});return o}
const inPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
const UM=40; // 地図の40が100m
const meters=u=>u/UM*100;
const roundM=(u,k=50)=>Math.max(k,Math.round(meters(u)/k)*k);
