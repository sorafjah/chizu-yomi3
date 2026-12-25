// 公園の案内図。A・Bの2つの散歩コースと、マークの置き場所を作る。
const PARKS=[
 {b:[[60,690],[70,430],[150,190],[400,55],[720,45],[925,160],[955,450],[925,710],[720,825],[350,828],[130,805]],n:{S:[205,650],a:[440,735],b:[705,735],c:[865,540],d:[850,285],G:[565,135],e:[290,240],p:[540,585],q:[650,420],r:[490,315]},
  e:[['S','a',300,740],['a','b',570,775],['b','c',830,710],['c','d',885,410],['d','G',760,140],['G','e',390,130],['e','S',165,440],['a','p',440,625],['p','q',650,540],['q','r',610,330],['r','G',455,205]],
  A:['S','a','b','c','d','G','e','S'],B:['S','a','p','q','r','G','e','S'],gate:[50,755]},
 {b:[[330,810],[110,720],[50,450],[110,190],[330,55],[660,45],[890,170],[950,430],[900,700],[680,815]],n:{S:[500,735],a:[765,680],b:[880,450],c:[780,215],G:[490,125],d:[220,220],e:[130,480],f:[255,685],p:[500,565],q:[650,425],r:[440,320]},
  e:[['S','a',650,760],['a','b',875,600],['b','c',870,300],['c','G',650,110],['G','d',330,115],['d','e',125,330],['e','f',130,620],['f','S',360,755],['S','p',470,650],['p','q',625,560],['q','r',640,320],['r','G',420,210]],
  A:['S','a','b','c','G','d','e','f','S'],B:['S','p','q','r','G','d','e','f','S'],gate:[500,840]},
 {b:[[55,300],[180,85],[450,45],[760,60],[940,230],[950,560],[850,770],[560,828],[240,810],[70,620]],n:{S:[165,330],a:[330,160],b:[610,130],c:[845,260],d:[870,530],G:[660,715],e:[380,730],f:[160,560],p:[430,330],q:[650,370],r:[560,550]},
  e:[['S','a',200,190],['a','b',470,95],['b','c',780,130],['c','d',915,400],['d','G',820,700],['G','e',520,770],['e','f',190,720],['f','S',120,440],['a','p',390,230],['p','q',530,410],['q','r',710,480],['r','G',560,650]],
  A:['S','a','b','c','d','G','e','f','S'],B:['S','a','p','q','r','G','e','f','S'],gate:[45,330]}];
const ZONE=['ひまわり{畑|ばたけ}','さくらの{森|もり}','バラ{園|えん}','あそびの{広場|ひろば}','{芝生|しばふ}{広場|ひろば}','{竹林|ちくりん}','アスレチック','{花|はな}の{小道|こみち}','キャンプ{場|じょう}','{野鳥|やちょう}の{森|もり}'];
const POND=['ひょうたん{池|いけ}','{三日月|みかづき}{池|いけ}','とんぼ{池|いけ}'];
const ICO={toilet:'トイレ',multi:'{多機能|たきのう}トイレ',rest:'{休憩所|きゅうけいじょ}',vend:'{自動販売機|じどうはんばいき}',info:'{案内所|あんないじょ}',food:'{食堂|しょくどう}'};
const ICOS={toilet:'<circle cx="-7" cy="-10" r="3.500"/><path d="M-11-5h8v9h-1.500v9h-5v-9H-11z"/><circle cx="7" cy="-10" r="3.500"/><path d="M4.500-5h5l3.500 11h-3v7H4V6H1z"/>',
 multi:'<circle cx="-3" cy="-12" r="3.500"/><path d="M-5-7h5l1 6h7l4 10h-3.500L6 2H-4z"/><path d="M-6-2a8 8 0 1 0 10 10" fill="none" stroke="currentColor" stroke-width="2.800"/>',
 rest:'<circle cx="-6" cy="-7" r="3.500"/><circle cx="6" cy="-7" r="3.500"/><path d="M-10-2h8v7h-8zM2-2h8v7H2zM-14 6h28v3h-28zM-12 9h3v5h-3zM9 9h3v5H9z"/>',
 vend:'<path d="M-11-14H11V14H-11zM-8-11V0H8V-11zM-8 4V10H3V4zM5 3v4h3V3z" fill-rule="evenodd"/><path d="M-6-9h3v7h-3zM-1.500-9h3v7h-3zM3-9h3v7H3z"/>',
 info:'<circle cy="-10" r="3.500"/><path d="M-4-4H3V9H6V13H-6V9H-3V0H-4z"/>',
 food:'<path d="M-9-14v8q0 3 2.500 3.500V14h3V-2.500Q-1-3-1-6v-8h-2v7h-1.500v-7h-1.500v7H-7v-7zM4-14q6 2 6 11 0 4-3 4V14H4z"/>'};
const icoSvg=(k,x,y,mono,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" color="${mono?'#000':'#fff'}" fill="${mono?'#000':'#fff'}"><rect x="-18" y="-18" width="36" height="36" rx="5" fill="${mono?'#fff':{toilet:'#2f6f8f',multi:'#2f6f8f',rest:'#4d7c2f',vend:'#a8480f',info:'#7a4a9e',food:'#a8480f'}[k]}" stroke="${mono?'#000':'#fff'}" stroke-width="2"/>${ICOS[k]}</g>`;
function genPark(lv){const L=pick(PARKS),fx=RNG()<.5,fy=RNG()<.5,P=(x,y)=>({x:fx?1000-x:x,y:fy?860-y:y});
  const t={park:1,W:1000,H:860,nodes:{},boxes:[],bd:L.b.map(q=>P(...q)),facs:[],zones:[],clu:[],stations:[],segs:[]};for(const k in L.n)t.nodes[k]=P(...L.n[k]);
  t.gate=P(...L.gate);t.curves={};for(const[a,b,cx,cy]of L.e){const A=t.nodes[a],B=t.nodes[b],C=P(cx,cy),q=[];for(let i=0;i<=16;i++){const u=i/16,v=1-u;q.push({x:v*v*A.x+2*v*u*C.x+u*u*B.x,y:v*v*A.y+2*v*u*C.y+u*u*B.y})}t.curves[a+b]=q}
  const bdp=smoothPts(t.bd,1,8),all=Object.values(t.curves);t.bdp=bdp;
  const seg=(c)=>c.slice(1).map((k,i)=>c[i]+k),SA=seg(L.A),SB=seg(L.B);t.A=SA;t.B=SB;
  // 時間
  t.min={};for(const k of new Set([...SA,...SB]))t.min[k]=Math.max(2,Math.round(pathLen(t.curves[k])/42)+ri(-2,3));t.minB={};
  const ig=SA.findIndex(k=>k.endsWith('G'))+1,jg=SB.findIndex(k=>k.endsWith('G'))+1,sa=SA.slice(0,ig),sb=SB.slice(0,jg),sm=(l)=>l.reduce((a,k)=>a+t.min[k],0),TA=sm(sa),TB=sm(sb);if(TA===TB||Math.abs(TA-TB)>9)return null;
  const box=(x,y,w,h)=>({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2}),free=(b,pw,inside=1)=>{if(b.x0<6||b.y0<6||b.x1>994||b.y1>854)return false;if(all.some(c=>hitPath(b,c,pw))||t.boxes.some(q=>hitBB(grow(b,5),q)))return false;if(!inside)return!hitPath(b,bdp,4);return[[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].every(p=>inPoly({x:p[0],y:p[1]},bdp))&&!hitPath(b,bdp,8)};
  const S=t.nodes.S,G=t.nodes.G;t.boxes.push(box(S.x,S.y,64,64),box(G.x,G.y,64,64));
  // 時間の札
  t.tags=[];for(const[list,kd]of[[SA,'A'],[SB,'B']])for(const k of list){const c=t.curves[k];let ok=0;for(const u of[8,7,9,6,10,5,11]){const a=c[u-1],b=c[u+1],l=dist(a,b),nx=-(b.y-a.y)/l,ny=(b.x-a.x)/l;for(const s of kd==='A'?[1,-1]:[-1,1]){if(ok)break;const x=c[u].x+nx*37*s,y=c[u].y+ny*37*s,q=box(x,y,42,40);if(all.some(z=>z!==c&&hitPath(q,z,15))||t.boxes.some(z=>hitBB(q,z)))continue;t.tags.push({x,y,v:t.min[k],kd});t.boxes.push(grow(q,2));ok=1}if(ok)break}if(!ok)return null}
  // 池と広場
  const put=(name,kind,rx,ry,tries)=>{for(let i=0;i<tries;i++){const x=ri(90,910),y=ri(90,770),b=box(x,y,rx*2,ry*2);if(!free(b,24))continue;t.boxes.push(b);const f={id:t.facs.length,name,cat:kind,x,y,r:30,rx,ry,lab:{x,y:y+(kind==='pond'?10:14)}};t.facs.push(f);t.zones.push(f);return f}return null};
  const pn=pick(POND);if(!put(pn,'pond',textW(pn,LS)/2+22,56,500))return null;const zs=shuffle(ZONE);let zc=0;for(let i=0;i<[5,6,6][lv-1];i++){const n=zs[i];if(put(n,'zone',textW(n,LS)/2+16,38,300))zc++}if(zc<4)return null;
  const gl='{出入|でい}り{口|ぐち}';{const g=t.gate;const o=[[0,-46],[0,52],[70,-34],[-70,-34],[86,30],[-86,30]].map(([a,b])=>({x:Math.max(58,Math.min(942,g.x+a)),y:g.y+b}));for(const q of o){const b=textBox(gl,q.x,q.y+10,{size:LS,anchor:'middle'});if(b.y1<856&&b.y0>4&&!t.boxes.some(z=>hitBB(b,z))&&!all.some(c=>hitPath(b,c,15))&&!hitPath(b,[g,S],20)){t.glab={x:q.x,y:q.y+10};t.boxes.push(b);break}}if(!t.glab)return null}
  // マークのまとまり
  const combos=shuffle([['toilet'],['toilet','multi'],['rest','vend'],['rest'],['toilet','multi','rest'],['rest','vend','toilet'],['info','toilet'],['food','vend']]).slice(0,[5,6,7][lv-1]);
  for(const c of combos){const w=c.length*38;let ok=0;for(let i=0;i<400&&!ok;i++){const x=ri(90,910),y=ri(70,790),b=box(x,y,w,38);if(!free(b,21))continue;const d=Math.min(...all.map(z=>distToPath(z,{x,y})));if(d>85)continue;t.boxes.push(b);t.clu.push({x,y,ic:c,p:{x,y}});ok=1}if(!ok)return null}
  let nb=0;for(const[x,y]of[[45,65],[955,65],[45,800],[955,800],[45,430],[955,430]]){const b=box(x,y,56,108);if(!nb&&b.y1<858&&!hitPath(b,bdp,2)&&!t.boxes.some(q=>hitBB(b,q))&&!hitPath(b,[t.gate,S],30)){t.north={x,y};nb=1}}if(!nb){for(let i=0;i<300&&!nb;i++){const x=ri(60,940),y=ri(80,770),b=box(x,y,56,108);if(free(b,20)){t.north={x,y};t.boxes.push(b);nb=1}}if(!nb)return null}
  const has=(k)=>t.clu.filter(c=>c.ic.includes(k)),ip=(l,k)=>l.map(c=>({x:c.x+(c.ic.indexOf(k)-(c.ic.length-1)/2)*38,y:c.y}));
  // 1 方位
  const star={id:-1,name:'★',x:S.x,y:S.y,r:18};const q1=qDir(t,[star,...t.zones],t.zones,lv);if(!q1)return null;if(q1.text.startsWith('★'))q1.text='あなたは★の{所|ところ}にいます。'+q1.text;
  // 2 数える
  const cn=(l)=>({k:'nums',pts:l,plain:1});let q2;const kd=pick(has('multi').length>1?['toilet','multi','rest']:['toilet','rest']),nr={toilet:'multi',multi:'toilet',rest:'vend'}[kd];
  if(lv<3)q2={text:`${ICO[kd]}のマークはいくつありますか。${kd==='toilet'&&has('multi').length?`（${ICO.multi}は{数|かぞ}えません。）`:''}`,ans:has(kd).length,trap:{[has(nr).length]:`${ICO[nr]}のマークを{数|かぞ}えていませんか。{地図|ちず}の{下|した}でマークの{意味|いみ}をたしかめてください。`},hints:[{t:`${ICO[kd]}のマークは、{地図|ちず}の{下|した}にのっています。`,ov:[{k:'legend'}]},{t:'{左上|ひだりうえ}から{順番|じゅんばん}に{見|み}ていくと、{数|かぞ}え{忘|わす}れが{少|すく}なくなります。',ov:[{k:'sweep'}]}],steps:[{t:`${ICO[kd]}のマークは${has(kd).length}つです。`,ov:[cn(ip(has(kd),kd))]}]};
  else{const pr=pick([['rest','vend'],['toilet','rest'],['toilet','multi']]),b=t.clu.filter(c=>pr.every(k=>c.ic.includes(k)));if(!b.length)return null;q2={text:`${ICO[pr[0]]}と${ICO[pr[1]]}の<b>{両方|りょうほう}</b>がある{所|ところ}は、いくつありますか。`,ans:b.length,trap:{[has(pr[0]).length]:`${ICO[pr[0]]}だけの{所|ところ}も{数|かぞ}えていませんか。`,[has(pr[1]).length]:`${ICO[pr[1]]}だけの{所|ところ}も{数|かぞ}えていませんか。`},hints:[{t:`まず、${ICO[pr[0]]}のマークをさがします。`,ov:[{k:'legend'},...ip(has(pr[0]),pr[0]).map(p=>({k:'ring',p,s:.8}))]}],steps:[{t:`${ICO[pr[0]]}があるのは${has(pr[0]).length}つの{所|ところ}です。`,ov:ip(has(pr[0]),pr[0]).map(p=>({k:'ring',p,s:.8}))},{t:`その{中|なか}で${ICO[pr[1]]}もあるのは、${b.length}つです。`,ov:[cn(b.map(ptn))]}]};if(q2.trap[q2.ans])delete q2.trap[q2.ans]}
  Object.assign(q2,{skill:'read',kind:'num',unit:'つ',max:9});if(q2.trap[q2.ans])delete q2.trap[q2.ans];
  // 3 正しい文
  const pool=[],Y=(kind,txt,ok,why,ov)=>pool.push({kind,txt,ok,why,ov});
  for(let z=0;z<40;z++){const[a,b]=shuffle(t.zones),g=bearing(b,a),k=Math.round(g/45)%8;if(dist(a,b)<200||angDiff(g,k*45)>12)continue;const ok=RNG()<.5,sh=ok?k:(k+4)%8;Y('dir',`${a.name}は、${b.name}の${DIRS[sh]}の{方向|ほうこう}にあります。`,ok,`${a.name}は、${b.name}の${DIRS[k]}の{方向|ほうこう}です。`,[{k:'compass',p:b,n:8,dir:k,far:1},{k:'ring',p:a}])}
  const rs=has('rest');if(rs.length>1)for(const zf of t.zones){const w=rs.slice().sort((a,b)=>dist(a,zf)-dist(b,zf));if(dist(w[0],zf)*1.4>dist(w[1],zf))continue;const v=w[0].ic.includes('vend'),said=RNG()<.5;Y('near',`${zf.name}にいちばん{近|ちか}い${ICO.rest}に、${ICO.vend}が${said?'あります':'ありません'}。`,v===said,`いちばん{近|ちか}い${ICO.rest}には、${ICO.vend}が${v?'あります':'ありません'}。`,[{k:'ray',a:zf,b:w[0]},{k:'ring',p:w[0]}])}
  {const a=pick(['toilet','rest','vend']),n=has(a).length;for(const ok of[true,false]){const v=ok?n:Math.max(1,n+pick([-1,1]));if(!ok&&v===n)continue;Y('count',`${ICO[a]}のマークは、ぜんぶで${v}つあります。`,ok,`${ICO[a]}のマークは${n}つです。`,[cn(ip(has(a),a))])}}
  const nT=pool.filter(p=>p.ok),nF=pool.filter(p=>!p.ok);let q3=null;for(let z=0;z<30&&!q3&&nT.length;z++){const a=pick(nT),r=shuffle(nF).filter(p=>p.kind!==a.kind||p.kind==='dir'),b=r[0],c=r.find(p=>b&&p!==b&&p.txt!==b.txt&&(p.kind!==b.kind||p.kind==='near'));if(!b||!c)continue;
    q3={skill:'read',text:'{地図|ちず}に{合|あ}う{文|ぶん}はどれですか。',cols:1,choices:shuffle([{t:a.txt,ok:1},{t:b.txt,why:b.why},{t:c.txt,why:c.why}]),hints:[{t:'1つの{文|ぶん}ずつ、{地図|ちず}でたしかめます。マークの{意味|いみ}は{地図|ちず}の{下|した}にあります。',ov:[{k:'legend'}]}],steps:[a,b,c].map((p,i)=>({t:(i?'':'{正|ただ}しい{文|ぶん}：')+p.txt+(p.ok?' {合|あ}っています。':' {合|あ}っていません。'+p.why),ov:p.ov}))}}
  if(!q3)return null;
  // 4 コース
  const pj=l=>l.flatMap((k,i)=>t.curves[k].slice(i?1:0)),ad=l=>l.map(k=>t.min[k]).join('＋'),win=TA<TB?0:1,df=Math.abs(TA-TB),CN=['Aコース','Bコース'];
  const q4={skill:'time',kind:'cloze',text:`★から「あ」の{所|ところ}まで{歩|ある}きます。AコースとBコースのどちらが{早|はや}く{着|つ}きますか。`,note:'{矢印|やじるし}の{向|む}きに、{休|やす}まずに{歩|ある}きます。',parts:['',{o:CN,a:win,why:`Aコースは${TA}分、Bコースは${TB}分です。`},'のほうが',{num:df,unit:'分',max:60,why:`${Math.max(TA,TB)}から${Math.min(TA,TB)}を{引|ひ}きます。`},'{早|はや}く{着|つ}きます。'],
    hints:[{t:`★から「あ」までのAコースです。{四角|しかく}の{中|なか}の{数字|すうじ}を{足|た}します。`,ov:[{k:'path',pts:pj(sa),c:0}]},{t:`★から「あ」までのBコースです。{丸|まる}の{中|なか}の{数字|すうじ}を{足|た}します。`,ov:[{k:'path',pts:pj(sb),c:1}]}],
    steps:[{t:`Aコースは、${ad(sa)}＝${TA}分です。`,ov:[{k:'path',pts:pj(sa),c:0,label:TA+'分'}]},{t:`Bコースは、${ad(sb)}＝${TB}分です。`,ov:[{k:'path',pts:pj(sb),c:1,label:TB+'分'}]},{t:`${Math.max(TA,TB)}－${Math.min(TA,TB)}＝${df}。${CN[win]}のほうが${df}分{早|はや}いです。`,ov:[{k:'go',pts:pj(win?sb:sa),who:'walk'}]}]};
  t.lead='{大|おお}きな{公園|こうえん}の{案内図|あんないず}です。';return{map:t,qs:[q1,q2,q3,q4]}}
function renderPark(t,mono){const C=mono?PAL.mono:PAL.color;let g='',ln='',dt='',lb='';
  g+=`<rect width="1000" height="860" fill="${mono?'#fff':'#f4f0e4'}"/>`;const S=t.nodes.S,G=t.nodes.G;
  g+=line(`M${t.gate.x} ${t.gate.y}L${S.x} ${S.y}`,`stroke="${C.edge}" stroke-width="${mono?26:34}"`);
  g+=`<path d="${smooth(t.bd,1)}" fill="${mono?'#fff':'#dcedc6'}" stroke="${mono?'#000':'#7fae5c'}" stroke-width="5"/>`;
  if(!mono)for(const q of t.trees||[])g+=`<circle cx="${q.x}" cy="${q.y}" r="${q.r}" fill="#93c974"/><circle cx="${q.x-3}" cy="${q.y-3}" r="${q.r*.55}" fill="#b2dc98"/>`;
  const rd=Object.values(t.curves).map(c=>'M'+c.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L')).join('')+`M${t.gate.x} ${t.gate.y}L${S.x} ${S.y}`;
  if(!mono)g+=line(rd,`stroke="${C.edge}" stroke-width="35"`);g+=line(rd,`stroke="${mono?'#dcdcdc':'#fffdf5'}" stroke-width="30"`);
  g+=`<circle cx="${t.gate.x}" cy="${t.gate.y}" r="24" fill="${mono?'#dcdcdc':'#fffdf5'}" stroke="${C.edge}" stroke-width="3"/>`;
  for(const z of t.zones){const w=z.cat==='pond';g+=`<ellipse cx="${z.x}" cy="${z.y}" rx="${z.rx}" ry="${z.ry}" fill="${w?C.water:mono?'#f2f2f2':'#f8dfa5'}" stroke="${w?C.waterE:mono?'#888':'#dcb765'}" stroke-width="2.500" ${mono&&!w?'stroke-dasharray="3 6"':''}/>`;lb+=svgT(z.name,z.lab.x,z.lab.y,{size:LS,anchor:'middle',fill:C.ink,halo:w?C.water:mono?'#f2f2f2':'#f8dfa5'})}
  const cs=[['A',t.A,'','#c2255c'],['B',t.B,'13 8','#1864ab']];cs.forEach(([k,l,ds,col],i)=>{const c=mono?'#000':col;for(const s of l){const p=offsetPath(t.curves[s],i?-7:7);ln+=line('M'+p.map(q=>q.x.toFixed(1)+' '+q.y.toFixed(1)).join('L'),`stroke="${c}" stroke-width="5.500" ${ds?`stroke-dasharray="${ds}" stroke-linecap="butt"`:''}`);const a=along(p,pathLen(p)-30);ln+=arrow(a,a.a,14,c,'stroke="#fff" stroke-width="1.500"')}});
  for(const p of Object.values(t.nodes))ln+=`<circle cx="${p.x}" cy="${p.y}" r="8" fill="${C.ink}" stroke="#fff" stroke-width="2"/>`;
  for(const m of t.tags)lb+=(m.kd==='A'?`<rect x="${m.x-20}" y="${m.y-19}" width="40" height="38" rx="3"`:`<circle cx="${m.x}" cy="${m.y}" r="20.500"`)+` fill="#fff" stroke="${mono?'#000':m.kd==='A'?'#c2255c':'#1864ab'}" stroke-width="3.500"/><text x="${m.x}" y="${m.y+9}" font-size="25" font-weight="700" text-anchor="middle" fill="${C.ink}">${m.v}</text>`;
  for(const c of t.clu)c.ic.forEach((k,i)=>dt+=icoSvg(k,c.x+(i-(c.ic.length-1)/2)*38,c.y,mono));
  dt+=`<circle cx="${S.x}" cy="${S.y}" r="25" fill="#fff" stroke="${C.ink}" stroke-width="3"/><path d="M0-19L5.600-6.200L19.500-5L9 4.300L12.200 18L0 10.700L-12.200 18L-9 4.300L-19.500-5L-5.600-6.200Z" transform="translate(${S.x} ${S.y})" fill="${mono?'#000':'#e8590c'}"/>`;
  dt+=`<circle cx="${G.x}" cy="${G.y}" r="24" fill="${mono?'#fff':'#ffe066'}" stroke="${C.ink}" stroke-width="3.500"/><text x="${G.x}" y="${G.y+10}" font-size="28" font-weight="700" text-anchor="middle" fill="${C.ink}">あ</text>`;
  lb+=svgT('{出入|でい}り{口|ぐち}',t.glab.x,t.glab.y,{size:LS,anchor:'middle',fill:C.ink,halo:C.halo})+northMark(t.north,C);
  let y=895,x=20,h='';const it=(w,s,d)=>{const W=w+8+textW(s,25);if(x+W>990){x=20;y+=54}h+=d(x,y)+svgT(s,x+w+8,y+9,{size:25,fill:C.ink,halo:0});x+=W+20};
  it(72,'Aコース（{四角|しかく}の{中|なか}は{分|ふん}）',(x,y)=>line(`M${x} ${y}H${x+68}`,`stroke="${mono?'#000':'#c2255c'}" stroke-width="5.500"`)+arrow({x:x+44,y},90,13,mono?'#000':'#c2255c'));it(72,'Bコース（{丸|まる}の{中|なか}は{分|ふん}）',(x,y)=>line(`M${x} ${y}H${x+68}`,`stroke="${mono?'#000':'#1864ab'}" stroke-width="5.500" stroke-dasharray="13 8" stroke-linecap="butt"`)+arrow({x:x+44,y},90,13,mono?'#000':'#1864ab'));x=20;y+=54;
  for(const k of Object.keys(ICO).filter(k=>t.clu.some(c=>c.ic.includes(k))))it(38,ICO[k],(x,y)=>icoSvg(k,x+19,y,mono,.95));
  const cl=q=>`<svg x="0" y="0" width="1000" height="860" overflow="hidden">${q}</svg>`;
  return{W:1000,H:y+32,base:cl(g),lines:ln,dots:dt,labels:lb+`<rect x="1.500" y="1.500" width="997" height="857" fill="none" stroke="${C.ink}" stroke-width="3"/>`,strip:h}}
function decoratePark(t){t.trees=[];for(let i=0;i<700&&t.trees.length<55;i++){const x=rnd(1000),y=rnd(860),r=9+rnd(6),b={x0:x-r-4,x1:x+r+4,y0:y-r-4,y1:y+r+4};if(!inPoly({x,y},t.bdp)||hitPath(b,t.bdp,4)||t.boxes.some(q=>hitBB(b,q))||Object.values(t.curves).some(c=>hitPath(b,c,18))||t.trees.some(q=>dist(q,{x,y})<26))continue;t.trees.push({x,y,r})}}
const drawMap=(t,mono)=>t.park?renderPark(t,mono):renderTown(t,mono);
const decorateMap=t=>t.park?decoratePark(t):decorate(t);
