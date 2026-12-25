// 町の地図を作る。道・線路・公園を置き、施設の名前が重ならない場所を計算で探す。
const FAC=[['{市役所|しやくしょ}','public'],['{図書館|としょかん}','lib'],['{市民病院|しみんびょういん}','hosp'],['{警察署|けいさつしょ}','police'],['{消防署|しょうぼうしょ}','fire'],['{銀行|ぎんこう}','bank'],['{博物館|はくぶつかん}','museum'],['{美術館|びじゅつかん}','art'],['{体育館|たいいくかん}','gym'],['{保健所|ほけんじょ}','health'],['{公民館|こうみんかん}','hall'],['{保育園|ほいくえん}','nursery'],['{映画館|えいがかん}','cinema'],['{神社|じんじゃ}','shrine'],['スーパー','shop'],['{薬局|やっきょく}','drug'],['{本屋|ほんや}','book'],['パン{屋|や}','bread'],['{花屋|はなや}','flower'],['{交番|こうばん}','koban']];
const AREA=['{若葉|わかば}','{青空|あおぞら}','{月見|つきみ}','{川辺|かわべ}','{松風|まつかぜ}','{白鳥|しらとり}','{竹原|たけはら}','{花田|はなだ}','{石山|いしやま}','{東野|ひがしの}'].filter(s=>!/東/.test(s));
const STNAME=['いずみ','こだま','つばめ','ゆめの','みなと','かなえ','はるの','しおり'];
const PEOPLE=['ゆうき','はるか','そうた','みさき','けんと','あやか','りく','ひなた'];
const HW=16; // 道はばの半分
const LS=27; // 地図の文字の大きさ
function newTown(id){
  const L=LAYOUTS[id],fx=RNG()<.5,fy=RNG()<.5,P=(x,y)=>({x:fx?MW-x:x,y:fy?MH-y:y});
  const t={id,L,fx,fy,P,W:MW,H:MH,nodes:{},edges:[],outs:[],areas:[],rails:[],stations:[],facs:[],stops:[],boxes:[],strip:[],pool:shuffle(FAC),areaPool:shuffle(AREA),stPool:shuffle(STNAME),river:null};
  for(const k in L.n)t.nodes[k]=P(...L.n[k]);
  for(const c of L.r){const s=c.split('-');for(let i=1;i<s.length;i++)t.edges.push({a:s[i-1],b:s[i]})}
  for(const k in L.out||{}){const o=P(...L.out[k]);if(dist(o,t.nodes[k])>5)t.outs.push([t.nodes[k],o])}
  t.segs=t.edges.map(e=>[t.nodes[e.a],t.nodes[e.b]]).concat(t.outs);
  if(L.rail)t.rails.push({pts:L.rail.map(p=>P(...p)),kind:'rail'});
  if(L.park){const p=L.park,c=P(...p.c),poly=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,k=.92+RNG()*.14,q=2.6;const cs=Math.cos(a),sn=Math.sin(a);poly.push({x:Math.round(c.x+Math.sign(cs)*Math.abs(cs)**(2/q)*p.w/2*k),y:Math.round(c.y+Math.sign(sn)*Math.abs(sn)**(2/q)*p.h/2*k)})}
    t.areas.push({poly,c,kind:'park',pond:p.pond,w:p.w,h:p.h})}
  return t}
const edgeOf=(t,a,b)=>t.edges.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));
const pt=(t,e,u)=>lerp(t.nodes[e.a],t.nodes[e.b],u);
const eLen=(t,e)=>dist(t.nodes[e.a],t.nodes[e.b]);
function blocked(t,b,pad=4){
  if(b.x0<8||b.y0<8||b.x1>t.W-8||b.y1>t.H-8)return true;const g=grow(b,pad);
  for(const s of t.segs)if(hitPath(b,s,HW+2))return true;
  for(const r of t.rails)if(hitPath(b,r.pts,14))return true;
  if(t.river&&hitPath(b,t.river.pts,t.river.w/2+4))return true;
  for(const q of t.boxes)if(hitBB(g,q))return true;
  for(const a of t.areas)if(hitPath(b,a.poly.concat([a.poly[0]]),3)||inPoly({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2},a.poly))return true;
  return false}
// 点のまわりで、名前を置ける場所を探す
function labelAt(t,name,p,r,o={}){const z=o.size||LS,W=textW(name,z),c=[{x:p.x+r+6,y:p.y+z*.52,anchor:'start'},{x:p.x-r-6,y:p.y+z*.52,anchor:'end'},{x:p.x,y:p.y-r-11,anchor:'middle'},{x:p.x,y:p.y+r+z*1.42+6,anchor:'middle'},{x:p.x+r+4,y:p.y-r+2,anchor:'start'},{x:p.x-r-4,y:p.y-r+2,anchor:'end'},{x:p.x+r,y:p.y+r+z*1.2,anchor:'start'},{x:p.x-r,y:p.y+r+z*1.2,anchor:'end'}];
  for(const q of c){const b=textBox(name,q.x,q.y,{size:z,anchor:q.anchor});if(!blocked(t,b,o.pad||5))return{...q,box:b,size:z}}return null}
// 道の横の場所: e=道, u=道の上の位置(0〜1), s=横(1か-1)
function slot(t,e,u,s,off=HW+17){const a=t.nodes[e.a],b=t.nodes[e.b],l=dist(a,b),q=lerp(a,b,u);return{x:q.x-(b.y-a.y)/l*off*s,y:q.y+(b.x-a.x)/l*off*s,e,u,s,road:q}}
function addFac(t,name,cat,sl,o={}){const p={x:sl.x,y:sl.y},r=o.r||9,db={x0:p.x-r-2,x1:p.x+r+2,y0:p.y-r-2,y1:p.y+r+2};
  for(const s of t.segs)if(hitPath(db,s,HW-2))return null;
  for(const q of t.boxes)if(hitBB(grow(db,4),q))return null;
  for(const a of t.areas)if(inPoly(p,a.poly))return null;
  if(t.river&&distToPath(t.river.pts,p)<t.river.w/2+r+4)return null;
  for(const rr of t.rails)if(distToPath(rr.pts,p)<r+16)return null;
  let lab=null;if(!o.nolabel){lab=labelAt(t,name,p,r,o);if(!lab)return null}
  const f={id:t.facs.length,name,cat,...p,r,e:sl.e,u:sl.u,s:sl.s,road:sl.road,lab,icon:o.icon,home:o.home};
  t.boxes.push(db);if(lab)t.boxes.push(lab.box);t.facs.push(f);return f}
function slots(t,flt){const o=[];for(const e of t.edges){if(flt&&!flt(e))continue;const l=eLen(t,e);for(let d=48;d<=l-48;d+=24)for(const s of[1,-1])o.push(slot(t,e,d/l,s))}return shuffle(o)}
function takeName(t,no=[]){const i=t.pool.findIndex(f=>!no.includes(f[1]));return i<0?null:t.pool.splice(i,1)[0]}
function areaName(t){if(!t.areaPool.length)t.areaPool=shuffle(AREA);return t.areaPool.shift()}
function fillFacs(t,n,far=95){let k=0;for(const s of slots(t)){if(k>=n)break;if(t.facs.some(f=>dist(f,s)<far))continue;const u=takeName(t);if(!u)break;if(addFac(t,u[0],u[1],s))k++;else t.pool.unshift(u)}return k}
// 公園に名前を付ける
function nameParks(t){for(const a of t.areas)if(a.kind==='park'&&!a.name){a.name=areaName(t)+'{公園|こうえん}';const p={x:a.c.x,y:a.pond?a.c.y+a.h*.32:a.c.y+10};a.lab={x:p.x,y:p.y,anchor:'middle',size:LS,box:textBox(a.name,p.x,p.y,{size:LS,anchor:'middle'})};
  let best=null;for(const e of t.edges){const q=nearestOn(t.nodes[e.a],t.nodes[e.b],a.c);if(!best||q.d<best.d)best={...q,e}}
  t.facs.push({id:t.facs.length,name:a.name,cat:'park',x:a.c.x,y:a.c.y,r:30,e:best.e,u:best.t,road:{x:best.x,y:best.y},area:a})}}
function addStation(t,k,big){const s=t.L.st[k],p=t.P(s[1],s[2]),n=t.nodes[s[0]],name=t.stPool.shift(),nm=name+'{駅|えき}',vert=t.rails[0].pts[0].x===t.rails[0].pts[1].x,w=textW(nm,LS)+24,h=56;
  const box={x0:p.x-w/2,x1:p.x+w/2,y0:p.y-h/2,y1:p.y+h/2};if(box.x1>t.W-6){const d=box.x1-t.W+6;box.x0-=d;box.x1-=d}if(box.x0<6){const d=6-box.x0;box.x0+=d;box.x1+=d}
  const st={name:nm,short:name,x:(box.x0+box.x1)/2,y:p.y,node:s[0],box};t.stations.push(st);t.boxes.push(grow(box,4));
  const seg=[n,{x:p.x,y:p.y}];if(Math.abs(n.x-p.x)<90||vert)t.segs.push(seg),t.outs.push(seg);return st}
function northAndCheck(t){ // 方位の記号を空いている所に置く
  const c=[];for(let y=70;y<t.H-60;y+=20)for(const x of[42,t.W-42])c.push({x,y});for(let y=70;y<t.H-60;y+=20)for(let x=80;x<t.W-60;x+=20)c.push({x,y});
  for(const p of c){const b={x0:p.x-26,x1:p.x+26,y0:p.y-54,y1:p.y+52};if(b.y0>4&&!blocked(t,b,2)){t.north=p;t.boxes.push(b);return true}}return false}
// 道を歩く。P,Q は {e,u,road}。いちばん短い道すじを返す
function walk(t,P,Q){
  const p=P.road,q=Q.road;if(P.e===Q.e)return{len:dist(p,q),pts:[p,q],nodes:[]};
  const D={},B={},open=new Set(Object.keys(t.nodes));for(const k of open)D[k]=1e9;D[P.e.a]=dist(p,t.nodes[P.e.a]);D[P.e.b]=dist(p,t.nodes[P.e.b]);
  while(open.size){let m=null;for(const k of open)if(m===null||D[k]<D[m])m=k;open.delete(m);if(D[m]>=1e9)break;for(const e of t.edges){const o=e.a===m?e.b:e.b===m?e.a:null;if(!o)continue;const d=D[m]+eLen(t,e);if(d<D[o]){D[o]=d;B[o]=m}}}
  const da=D[Q.e.a]+dist(t.nodes[Q.e.a],q),db=D[Q.e.b]+dist(t.nodes[Q.e.b],q);let k=da<db?Q.e.a:Q.e.b;const ns=[];while(k){ns.unshift(k);k=B[k]}
  return{len:Math.min(da,db),pts:[p,...ns.map(k=>t.nodes[k]),q],nodes:ns}}
// ── バス ──
function addBus(t,nStops,st){
  let L=pick(t.L.loops);let ns=[...L];if(RNG()<.5)ns.reverse();
  while(ns[0]!==st.node){if(!ns.includes(st.node))return null;ns.push(ns.shift())}
  const pts=ns.concat(ns[0]).map(k=>t.nodes[k]),len=pathLen(pts),bus={ns,pts,len,stops:[]};t.bus=bus;
  let cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+dist(pts[i-1],pts[i]));bus.cum=cum;
  const step=len/nStops;let used=[];
  for(let i=0;i<nStops;i++){let ok=null;const base=i*step+70;
    const tries=[];for(let d=-step*.3;d<=step*.3;d+=20)tries.push(base+d);tries.sort((a,b)=>Math.abs(a-base)-Math.abs(b-base));
    for(const s of i?shuffle(tries):tries.filter(v=>v>40&&v<cum[1]-40)){if(s<40||s>len-60||used.some(v=>Math.abs(v-s)<120))continue;
      const k=cum.findIndex(c=>c>s)-1,m=s-cum[k];if(m<42||cum[k+1]-s<42)continue;
      const e=edgeOf(t,ns[k],ns[(k+1)%ns.length]),fwd=e.a===ns[k],l=eLen(t,e),u=fwd?m/l:1-m/l;
      const sl=slot(t,e,u,fwd?-1:1,HW+23),b={x0:sl.x-20,x1:sl.x+20,y0:sl.y-20,y1:sl.y+20};if(blocked({...t,segs:t.segs.filter(x=>x[0]!==t.nodes[e.a]||x[1]!==t.nodes[e.b])},b,4))continue;
      const keep=t.boxes.length,kf=t.facs.length;t.boxes.push(b);let name,fac=null;
      if(i===0)name=st.name+'{前|まえ}';
      else if(RNG()<.55){for(const du of shuffle([0,40,-40,60,-60])){const uu=u+du/l;if(uu<.12||uu>.88)continue;for(const s2 of shuffle([1,-1])){const nm=takeName(t);if(!nm)break;fac=addFac(t,nm[0],nm[1],slot(t,e,uu,s2));if(fac)break;t.pool.unshift(nm)}if(fac)break}if(fac)name=fac.name+'{前|まえ}'}
      if(!name)name=areaName(t)+pick(['{町|ちょう}','1{丁目|ちょうめ}','2{丁目|ちょうめ}','{橋|ばし}']);
      const lab=labelAt(t,name,sl,20,{size:LS-1});if(!lab){t.boxes.length=keep;t.facs.length=kf;continue}
      t.boxes.push(lab.box);ok={name,x:sl.x,y:sl.y,e,u,s:sl.s,road:sl.road,d:s,fac,lab,seg:k};if(fac)fac.stop=ok;break}
    if(!ok)return null;used.push(ok.d);bus.stops.push(ok)}
  for(let i=1;i<nStops;i++)if(bus.stops[i].d<=bus.stops[i-1].d)return null;
  return bus}
// 停留所iからjまで、バスが進む道すじ
function busPath(bus,i,j){const a=bus.stops[i],b=bus.stops[j],o=[a.road];let e=b.d;if(e<=a.d)e+=bus.len;for(let k=1;k<bus.cum.length*2;k++){const n=bus.cum.length-1,c=bus.cum[k%n]+(Math.floor(k/n))*bus.len;if(c>a.d&&c<e)o.push(bus.pts[k%n])}o.push(b.road);return{pts:o,len:e-a.d}}
