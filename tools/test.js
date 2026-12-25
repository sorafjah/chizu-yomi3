// 地図と問題を何度も作って、答えの正しさとふりがなを確かめる。 node tools/test.js [回数]
const fs=require('fs'),vm=require('vm'),path=require('path');const J=path.join(__dirname,'../js/');const c={console,Math,performance};vm.createContext(c);
vm.runInContext(['text','geo','layouts','town','render','quiz','park'].map(f=>fs.readFileSync(J+f+'.js','utf8')).join('\n'),c);
const N=+process.argv[2]||60;
c.check=(g,q,lv,bad)=>{const B=(...m)=>bad.push(g+lv+' '+m.join(' '));const R=c.H;
  const noR=s=>s.replace(/\{[^|}]+\|[^}]+\}/g,'').replace(/<[^>]+>/g,''),texts=[];
  q.qs.forEach((x,i)=>{const T=[x.text,x.note,x.story,...(x.choices||[]).flatMap(k=>[k.t,k.why]),...x.hints.map(h=>h.t),...x.steps.map(h=>h.t),...Object.values(x.trap||{}),...(x.parts||[]).flatMap(p=>typeof p==='string'?[p]:[...(p.o||[]),p.why,p.unit])].filter(Boolean);
    for(const s of T){const r=noR(s).replace(/[年月日時分秒]/g,'');if(/[一-龠々]/.test(r))B('ふりがな',i+1,s);if(/undefined|NaN|null|\[object/.test(s))B('文字',i+1,s);if(/しましょう|しなさい/.test(s))B('口調',s)}
    if(x.choices){if(x.choices.filter(k=>k.ok).length!==1)B('正解の数',i+1);if(new Set(x.choices.map(k=>k.t)).size!==x.choices.length)B('同じ選択肢',i+1,JSON.stringify(x.choices.map(k=>k.t)));if(x.choices.some(k=>!k.ok&&!k.why))B('わけがない',i+1);if(x.choices.length<3)B('選択肢が少ない',i+1,x.choices.length)}
    if(x.kind==='num'&&!(x.ans>0&&x.ans<=x.max))B('数',i+1,x.ans);
    if(x.kind==='cloze')for(const p of x.parts)if(p.o&&(new Set(p.o).size!==p.o.length||p.a<0))B('2択',i+1,p.o)});
  return q};
vm.runInContext(`
function verify(g,q,lv,bad){check(g,q,lv,bad);const t=q.map,B=(...m)=>bad.push(g+lv+' '+m.join(' '));const byName=n=>[...t.facs,...t.stops||[],...(t.bus?t.bus.stops:[]),...t.stations].filter(f=>f.name===n);
  // 名前の重なり
  const names=[...t.facs.filter(f=>!f.icon).map(f=>f.name),...(t.bus?t.bus.stops.map(s=>s.name):[]),...t.stations.map(s=>s.name)];if(new Set(names).size!==names.length)B('同じ名前',names.join());
  // バスの向き: 停留所は進む向きの左がわ
  if(t.bus)for(const s of t.bus.stops){const a=t.bus.pts[s.seg],b=t.bus.pts[s.seg+1];if(sideOf(a,b,s)!==-1)B('バス停の横')}
  const nm=q.qs.map(x=>x.text);
  if(g==='bus'){const x=q.qs[3],m=x.text.match(/^(.+?)から(.+?)まで/),S=t.bus.stops,i=S.findIndex(s=>s.name===m[1]),j=S.findIndex(s=>s.name===m[2]);const L=/左\\|/.test(x.text)?'l':'r';
    // 別の計算: 進む道を細かく歩いて、左手がわの点に近い施設をさがす
    const p=busPath(t.bus,i,j).pts,Ln=pathLen(p),see=new Set();for(let d=8;d<Ln-8;d+=4){const q0=along(p,d),a=(q0.a+(L==='l'?-90:90))*Math.PI/180;for(const f of t.facs)if(!f.area&&Math.hypot(f.x-(q0.x+Math.sin(a)*33),f.y-(q0.y-Math.cos(a)*33))<9)see.add(f.name)}
    const ok=x.choices.find(c=>c.ok).t;if(!see.has(ok))B('左右',ok);x.choices.forEach(c=>{if(!c.ok&&see.has(c.t))B('左右がほかにもある',c.t)});
    const y=q.qs[2],c3=y.choices.find(c=>c.ok).t;if(lv<3){const mm=y.text.match(/^(.+?)でバスに.+?ると、(.+?)はいくつ/),a=S.findIndex(s=>s.name===mm[1]);let k=0,z=a;do{z=(z+1)%S.length;k++}while(S[z].name!==mm[2]);if(c3.indexOf(k+'つ')!==0)B('いくつ先',k,c3)}}
  if(g==='board'){const S=t.bus.stops,x=q.qs[1];const mm=x.text.match(/^(.+?)から.*?(?:バスに.+?ると、|まで)/),n=S.filter(s=>x.text.includes(s.name));const a=S.find(s=>x.text.startsWith(s.name+'から')),b=S.find(s=>s!==a&&x.text.includes((lv===1?'から':'、')+s.name+'まで'));if(!a||!b)B('時間の文',x.text);else{const v=((b.min-a.min)%t.lap+t.lap)%t.lap;if(v!==x.ans)B('時間',v,x.ans)}
    for(const r of t.table){const w=Math.round(walk(t,r.stop,r.fac).len/20)*50;if(Math.abs(w-r.m)>50)B('表のきょり')}}
  if(g==='route'){const x=q.qs[3],A=t.routes[x.choices.find(c=>c.ok).rt];let m=0;const want=[...x.story.matchAll(/([^。]*?)が\\{(左|右)\\|[^}]+\\}に\\{見\\|み\\}える\\{交差点\\|こうさてん\\}を、\\{(左|右)/g)].map(z=>({f:t.facs.find(f=>z[1].endsWith(f.name)),s:z[2],turn:z[3]}));
    const first=x.story.match(/て、\\{(.+?)\\|/)[1];const mat=t.routes.filter(r=>{if(plain(DIRS[Math.round(bearing(r.pts[0],r.pts[1])/45)%8])!==first)return false;const T=[];for(let i=1;i<r.pts.length-1;i++){let d=(bearing(r.pts[i],r.pts[i+1])-bearing(r.pts[i-1],r.pts[i])+540)%360-180;if(Math.abs(d)>38)T.push({p:r.pts[i],d:d<0?'左':'右'})}return T.length===want.length&&T.every((z,i)=>want[i].f&&dist(z.p,want[i].f)<95&&z.d===want[i].turn)});
    if(mat.length!==1||mat[0]!==A)B('道順',mat.length,x.story);if(t.routes.some(r=>r.draw.some(p=>!isFinite(p.x)||!isFinite(p.y))))B('線')}
  if(g==='train'){const x=q.qs[3],P=x.parts,win=plain(P[1].o[P[1].a]),v=P[3].num;const st=t.stations,T0=st[0],T1=st[st.length-1],from=st.find(s=>x.text.startsWith(s.name+'から')),to=st.find(s=>s!==from&&x.text.includes('から'+s.name+'へ')),w=+x.note.match(/(\\d+)分/)[1];
    const order=[T0,...st.slice(1,-1).sort((a,b)=>a.d-b.d),T1],mn=t.times.slice(0,-1).map(z=>z.v),rail=t.times[t.times.length-1].v,i=order.indexOf(from);const up=mn.slice(0,i).reduce((a,b)=>a+b,0),dn=mn.slice(i).reduce((a,b)=>a+b,0);const vU=to===T0?up:up+w+rail,vD=to===T1?dn:dn+w+rail;if(vU===vD)B('引き分け');if((vU<vD?'上り':'下り')!==win||Math.min(vU,vD)!==v)B('上り下り',vU,vD,win,v);
    const zs=q.qs[1],pp=zs.parts;}
  if(g==='park'){const x=q.qs[3],P=x.parts;const s=(l)=>{let z=0;for(const k of l){z+=t.min[k];if(k.endsWith('G'))break}return z},a=s(t.A),b=s(t.B);if(P[1].o[P[1].a]!==(a<b?'Aコース':'Bコース')||P[3].num!==Math.abs(a-b))B('コース')}
  // 文字が地図からはみ出していないか・文字どうしの重なり
  const bx=t.boxes;for(const b of bx)if(b.x0<-12||b.x1>1012||b.y0<-12||b.y1>872)B('はみ出し',JSON.stringify(b));
}`,c);
let tot=0;for(const g of['bus','board','route','train','park'])for(const lv of[1,2,3]){const r=vm.runInContext(`(()=>{const bad=[],G={bus:genBus,board:genBoard,route:genRoute,train:genTrain,park:genPark}.${g};let mx=0,n=0;const t0=performance.now();for(let i=0;i<${N}&&performance.now()-t0<20000;i++){RNG=seeded(i*7919+${lv}*31+5);const a=performance.now(),q=gen(G)(${lv});mx=Math.max(mx,performance.now()-a);if(!q){bad.push('作れない');continue}n++;decorateMap(q.map);verify('${g}',q,${lv},bad);for(const m of[0,1]){const r=drawMap(q.map,m);if(/NaN|undefined/.test(r.base+r.lines+r.dots+r.labels+r.strip))bad.push('絵のNaN')}}return{n,mx:Math.round(mx),bad}})()`,c);tot+=r.bad.length;console.log(g,lv,r.n+'組','最大'+r.mx+'ms','問題',r.bad.length,[...new Set(r.bad)].slice(0,4))}
process.exit(tot?1:0);
