// 問題を作る。正解も、まちがいの選択肢も、地図のデータから計算で出す。
// ov(地図に重ねる絵)は overlay.js が描く。
const near=(m)=>`{約|やく}${m}m`;
const ptn=p=>({x:p.x,y:p.y});
const CMP='{方位|ほうい}';
// 「Aから見て、南西の方向にあるものは?」
function qDir(t,anchors,targets,lv){const n4=lv===1,st=n4?90:45,tol=n4?22:13,gap=n4?66:50,nm=b=>DIRS[n4?Math.round(b/90)%4*2:Math.round(b/45)%8];
  for(const A of shuffle(anchors))for(const X of shuffle(targets)){if(X===A||X.id===A.id)continue;const d=dist(A,X),b=bearing(A,X),D=Math.round(b/st)*st%360;if(d<190||angDiff(b,D)>tol)continue;
    if(lv===2&&D%90===0&&RNG()<.7)continue;if(lv===3&&D%90===0)continue;
    const c=targets.filter(o=>o!==A&&o!==X&&o.id!==A.id&&dist(A,o)>110&&angDiff(bearing(A,o),D)>=gap);if(c.length<3)continue;
    const op=shuffle(c.filter(o=>angDiff(bearing(A,o),D+180)<35)).slice(0,1),rest=shuffle(c.filter(o=>!op.includes(o))).sort((a,b)=>angDiff(bearing(A,a),D)-angDiff(bearing(A,b),D)).slice(0,3-op.length);
    const k=D/45,dn=DIRS[k],W=n4?`${dn}がわ`:`${dn}の{方向|ほうこう}`;
    return{skill:'dir',text:`${A.name}から{見|み}て、${W}にあるものはどれですか。`,cols:2,
      choices:shuffle([{t:X.name,ok:1},...op.concat(rest).map(o=>({t:o.name,why:`${o.name}は、${A.name}の${nm(bearing(A,o))}にあります。`,at:o}))]),
      hints:[{t:`${A.name}に${CMP}の{線|せん}を{重|かさ}ねました。${dn}は、どちらでしょう。`,ov:[{k:'compass',p:A,n:n4?4:8}]},{t:`${dn}は、${A.name}の${DIRWHERE[k]}です。{色|いろ}のついた{所|ところ}を{見|み}てください。`,ov:[{k:'compass',p:A,n:n4?4:8,dir:k,far:1}]}],
      steps:[{t:`「${A.name}から」なので、${A.name}を{真|ま}ん{中|なか}にして${CMP}を{考|かんが}えます。`,ov:[{k:'compass',p:A,n:n4?4:8}]},{t:`{北|きた}が{上|うえ}の{地図|ちず}では、${dn}は${DIRWHERE[k]}です。`,ov:[{k:'compass',p:A,n:n4?4:8,dir:k,far:1}]},{t:`その{方向|ほうこう}にあるのは、${X.name}です。`,ov:[{k:'compass',p:A,n:n4?4:8,dir:k,far:1},{k:'ray',a:A,b:X},{k:'ring',p:X}]}]}}
  return null}
// いちばん近い(または2番目に近い)
function qNear(t,F,places,o){const w=places.map(s=>({s,w:walk(t,F,s)})).sort((a,b)=>a.w.len-b.w.len),r=o.rank||1;
  if(w[0].w.len<40||w[0].w.len>620||w[1].w.len-w[0].w.len<Math.max(70,w[0].w.len*.3))return null;if(r===2&&(w[2].w.len-w[1].w.len<80||w[1].w.len>750))return null;
  const X=w[r-1],oth=w.filter(x=>x!==X),L=x=>`${x.s.name}まで${near(roundM(x.w.len))}`,cs=[X,...oth.slice(0,Math.min(3,oth.length))],sm=cs.slice().sort((a,b)=>a.w.len-b.w.len).slice(0,3);
  return{skill:'scale',text:o.text(F),cols:2,choices:shuffle(cs.map(x=>({t:x.s.name,ok:x===X?1:0,at:x.s,why:`${F.name}から${x.s.name}までは、${near(roundM(x.w.len))}です。${r===2&&x===w[0]?'これは1{番目|ばんめ}に{近|ちか}い{所|ところ}です。':'もっと{近|ちか}い{所|ところ}があります。'}`}))),
    hints:[{t:`まず、${F.name}を{見|み}つけます。`,ov:[{k:'ring',p:F}]},{t:`{道|みち}を{通|とお}って{行|い}くと、どうなるでしょう。{道|みち}を{指|ゆび}でたどってみてください。`,ov:[{k:'ring',p:F},...sm.map((x,i)=>({k:'path',pts:x.w.pts,c:i,d:i*.5}))]}],
    steps:[{t:`${F.name}から、{近|ちか}そうな{所|ところ}まで{道|みち}をたどって{比|くら}べます。`,ov:[{k:'ring',p:F},...sm.map((x,i)=>({k:'path',pts:x.w.pts,c:i,d:i*.6,label:near(roundM(x.w.len))}))]},
      {t:sm.map((x,i)=>L(x)).join('、')+`です。${r===2?'2{番目|ばんめ}に':'いちばん'}{近|ちか}いのは、${X.s.name}です。`,ov:[{k:'path',pts:X.w.pts,c:0,label:near(roundM(X.w.len)),still:1},{k:'ring',p:X.s}]}]}}
// いくつ先のバス停
function qAhead(t,lv){const S=t.bus.stops,n=S.length;for(let z=0;z<30;z++){const i=rnd(n),c=ri(lv===1?2:3,Math.min(5,n-2)),j=(i+c)%n;if(c===n-c)continue;const X=S[i],Y=S[j],p=busPath(t.bus,i,j),mid=[];for(let k=1;k<=c;k++)mid.push(S[(i+k)%n]);
    const nums={k:'nums',pts:mid.map(ptn)},go={k:'go',pts:p.pts,who:'bus'};
    const base={skill:'count',hints:[{t:`{乗|の}るバス{停|てい}は、${X.name}です。バスは{矢印|やじるし}の{向|む}きに{進|すす}みます。`,ov:[{k:'ring',p:X},go]},{t:`{次|つぎ}のバス{停|てい}が「1つ{先|さき}」です。${X.name}は{数|かぞ}えません。`,ov:[{k:'ring',p:X},{k:'nums',pts:mid.slice(0,1).map(ptn)}]}],
      steps:[{t:`${X.name}から、バスが{進|すす}む{向|む}きに{数|かぞ}えます。{乗|の}ったバス{停|てい}は{数|かぞ}えません。`,ov:[{k:'ring',p:X},go,{...nums,sync:1}]},{t:`${mid.map((s,k)=>`${k+1}つ${k===c-1?`{先|さき}が${s.name}`:`${s.name}`}`).join('、')}です。`,ov:[{k:'path',pts:p.pts,still:1,c:0},nums,{k:'ring',p:Y}]}]};
    if(lv<3){const o=[...new Set([c+1,n-c,c-1,c+2].filter(v=>v>0&&v!==c))].slice(0,2).concat(c).sort((a,b)=>a-b);
      return{...base,text:`${X.name}でバスに{乗|の}ると、${Y.name}はいくつ{先|さき}のバス{停|てい}ですか。`,cols:3,choices:o.map(v=>({t:`${v}つ{先|さき}`,ok:v===c?1:0,why:v===c+1?'{乗|の}ったバス{停|てい}も{数|かぞ}えていませんか。{次|つぎ}のバス{停|てい}が1つ{先|さき}です。':v===n-c?'バスの{進|すす}む{向|む}きと{反対|はんたい}に{数|かぞ}えていませんか。{矢印|やじるし}を{見|み}てください。':'{数|かぞ}え{忘|わす}れたバス{停|てい}がないか、もう{一度|いちど}たしかめてください。'}))}}
    const alt=[[(i+c-1)%n,`それは${c-1}つ{先|さき}です。{乗|の}ったバス{停|てい}は{数|かぞ}えません。`],[(i-c+n*2)%n,'バスの{進|すす}む{向|む}きと{反対|はんたい}に{数|かぞ}えていませんか。'],[(i+c+1)%n,`それは${c+1}つ{先|さき}です。`]].filter(a=>a[0]!==j&&a[0]!==i);const seen=new Set();const al=alt.filter(a=>!seen.has(a[0])&&seen.add(a[0]));
    return{...base,text:`${X.name}でバスに{乗|の}りました。${c}つ{先|さき}のバス{停|てい}で{降|お}ります。{降|お}りるバス{停|てい}はどれですか。`,cols:2,choices:shuffle([{t:Y.name,ok:1},...al.map(a=>({t:S[a[0]].name,why:a[1]}))])}}
  return null}
const LR={'-1':'{左|ひだり}','1':'{右|みぎ}'};
// 進む向きから見た左右
function qSide(t,lv){const S=t.bus.stops,n=S.length;for(let z=0;z<40;z++){const i=rnd(n),c=ri(1,lv===1?1:2),j=(i+c)%n,p=busPath(t.bus,i,j),on=[];
    for(const f of t.facs){if(f.area)continue;let b=null,run=0;for(let k=1;k<p.pts.length;k++){const q=nearestOn(p.pts[k-1],p.pts[k],f);if(!b||q.d<b.d)b={...q,k,at:run+dist(p.pts[k-1],p.pts[k])*q.t};run+=dist(p.pts[k-1],p.pts[k])}
      if(b.d<HW+22&&b.at>36&&b.at<run-36&&b.t>.02&&b.t<.98)on.push({f,s:sideOf(p.pts[b.k-1],p.pts[b.k],f),h:bearing(p.pts[b.k-1],p.pts[b.k])})}
    const s=pick([-1,1]),good=on.filter(o=>o.s===s),bad=on.filter(o=>o.s!==s);if(good.length!==1||!bad.length)continue;const G=good[0];
    if(lv>1&&angDiff(G.h,0)<30)continue;const flip=angDiff(G.h,180)<30;if(lv===3&&!flip&&RNG()<.6)continue;
    const far=t.facs.filter(f=>!f.area&&!on.some(o=>o.f===f)&&distToPath(p.pts,f)>90).sort((a,b)=>distToPath(p.pts,a)-distToPath(p.pts,b));const o=bad.slice(0,3).map(b=>b.f).concat(far).slice(0,3);if(o.length<3)continue;
    const X=S[i],Y=S[j],w=LR[s],mk=on.map(q=>({p:q.f,name:q.f.name,s:q.s}));
    return{skill:'side',text:`${X.name}から${Y.name}までバスで{行|い}くとき、{進|すす}む{方向|ほうこう}に{向|む}かって<b>${w}がわ</b>に{見|み}えるものはどれですか。`,cols:2,
      choices:shuffle([{t:G.f.name,ok:1},...o.map(f=>{const b=bad.find(q=>q.f===f);return{t:f.name,why:b?`${f.name}は、バスに{乗|の}っている{人|ひと}から{見|み}ると${LR[-s]}がわです。`:`このバスは、${f.name}の{前|まえ}を{通|とお}りません。`,at:f}})]),
      hints:[{t:'バスが{通|とお}る{所|ところ}です。どちらに{向|む}かって{進|すす}んでいるでしょう。',ov:[{k:'go',pts:p.pts,who:'bus'}]},{t:'{丸|まる}い{窓|まど}の{中|なか}は、{進|すす}む{方向|ほうこう}がいつも{上|うえ}です。',ov:[{k:'go',pts:p.pts,who:'bus',inset:1}]}],
      steps:[{t:'{自分|じぶん}がバスに{乗|の}っているつもりで、{進|すす}む{方向|ほうこう}を{上|うえ}にして{見|み}ます。',ov:[{k:'go',pts:p.pts,who:'bus',inset:1,marks:mk}]},{t:`${w}がわに{見|み}えるのは、${G.f.name}です。${bad.map(b=>b.f.name).join('と')}は${LR[-s]}がわです。`,ov:[{k:'go',pts:p.pts,who:'bus',inset:1,marks:mk},{k:'ring',p:G.f}]}]}}
  return null}
const gen=f=>(lv,max=6000)=>{for(let i=0;i<max;i++){const t=f(lv,i);if(t)return t}return null};
const facsIn=t=>t.facs.filter(f=>!f.home);
// ── ジャンル1 バス ──
function genBus(lv){const t=newTown(pick(['a','b','c']));const st=addStation(t,0);nameParks(t);if(!addBus(t,[6,7,8][lv-1],st))return null;fillFacs(t,[5,7,9][lv-1]);if(t.facs.length<[7,8,9][lv-1]||!northAndCheck(t))return null;
  const F=facsIn(t);let q1=null;for(const f of shuffle(F.filter(f=>!f.stop&&!f.area))){q1=qNear(t,f,t.bus.stops,{text:f=>`${f.name}にいちばん{近|ちか}いバス{停|てい}はどれですか。`});if(q1)break}if(!q1)return null;
  const q4=qSide(t,lv);if(!q4)return null;const q2=qDir(t,F,F,lv);if(!q2)return null;const q3=qAhead(t,lv);if(!q3)return null;
  t.lead='{町|まち}を{回|まわ}るバスの{地図|ちず}です。';return{map:t,qs:[q1,q2,q3,q4]}}
// ── ジャンル2 案内板 ──
function genBoard(lv){const t=newTown(pick(['a','b','c']));const st=addStation(t,0);nameParks(t);if(!addBus(t,[6,6,7][lv-1],st))return null;fillFacs(t,8);if(t.facs.length<9||!northAndCheck(t))return null;
  const B=t.bus,S=B.stops,n=S.length,S0=S[0],lap=ri(12,20)*2;let mins=S.map(s=>Math.round((s.d-S0.d)/B.len*lap));for(let i=1;i<n;i++)if(mins[i]-mins[i-1]<2)return null;if(lap-mins[n-1]<2)return null;t.lap=lap;S.forEach((s,i)=>s.min=mins[i]);
  const F=facsIn(t),rows=[];for(const f of shuffle(F)){const w=S.slice(1).map(s=>({s,l:walk(t,s,f).len})).sort((a,b)=>a.l-b.l);const w0=walk(t,S0,f).len;if(w[0].l<20||w[0].l>170||w0<w[0].l+60||rows.some(r=>r.stop===w[0].s))continue;rows.push({fac:f,stop:w[0].s,min:w[0].s.min,m:roundM(w[0].l)});if(rows.length===3)break}
  if(rows.length<3)return null;rows.sort((a,b)=>a.min-b.min);t.table=rows;
  // 行き方の文
  const ax=(a,b)=>{const g=bearing(a,b),d=Math.round(g/90)%4*90;return angDiff(g,d)<18?d/45:-1};let cz=null;
  for(const f of shuffle(F)){if(f.area||rows.some(r=>r.fac===f))continue;for(const s of S.slice(1)){if(cz||s.e===f.e)continue;for(const k of[s.e.a,s.e.b]){if(f.e.a!==k&&f.e.b!==k)continue;const N=t.nodes[k],d1=dist(s.road,N),d2=dist(N,f.road),k1=ax(s.road,N),k2=ax(N,f.road);if(k1<0||k2<0||(k1+k2)%4===0||d1<44||d2<44||d1>240||d2>240)continue;
      const ws=S.map(x=>walk(t,x,f).len).sort((a,b)=>a-b);if(Math.abs(ws[0]-(d1+d2))>1||ws[1]<ws[0]*1.3)continue;cz={f,s,N,d1,d2,k1,k2,side:sideOf(N,f.road,f)};break}}if(cz)break}
  if(!cz)return null;const i=S.indexOf(cz.s),o=S[i+1<n?i+1:i-1],m1=roundM(cz.d1),m2=roundM(cz.d2),far=m2>=400?100:m2*3,D1=DIRS[cz.k1],D1o=DIRS[(cz.k1+4)%8],D2=DIRS[cz.k2],bl=(ok,ng,why)=>{const a=rnd(2);return{o:a?[ng,ok]:[ok,ng],a,why}};
  const dl=[m2,far].sort((a,b)=>a-b),pts=[cz.s.road,cz.N,cz.f.road],mk=[{p:cz.f,name:cz.f.name,s:cz.side}];
  const wv=`${near(dl[0])}と${near(dl[1])}では、${m2===dl[0]?'{短|みじか}い':'{長|なが}い'}{方|ほう}です。`;
  const parts=[`${st.name}から${cz.f.name}へ{行|い}くときは、${S0.name}からバスに{乗|の}り、`,bl(cz.s.name,o.name,`${cz.f.name}に{近|ちか}いバス{停|てい}は、${cz.s.name}です。`),'で{降|お}ります。バス{停|てい}から',lv>1?bl(D1,D1o,`${cz.s.name}から{曲|ま}がる{交差点|こうさてん}までは、${D1}に{進|すす}みます。`):D1,`へ${near(m1)}{進|すす}み、{交差点|こうさてん}を${D2}に{曲|ま}がります。${D2}へ`,lv>2?{o:dl.map(near),a:dl.indexOf(m2),why:'0から500mまでの{目盛|めも}りと{比|くら}べます。'+wv}:near(m2),'{進|すす}むと、{進|すす}む{方向|ほうこう}に{向|む}かって',bl(LR[cz.side],LR[-cz.side],`${D2}を{向|む}いて{立|た}つと、${cz.f.name}は${LR[cz.side]}がわです。`),`がわに${cz.f.name}があります。`];
  const q4={skill:'read',kind:'cloze',text:`${cz.f.name}への{行|い}き{方|かた}の{文|ぶん}です。{地図|ちず}に{合|あ}うほうを{選|えら}んでください。`,parts,hints:[{t:`${S0.name}と${cz.f.name}は、ここです。`,ov:[{k:'ring',p:S0},{k:'ring',p:cz.f}]},{t:'{降|お}りたあとに{歩|ある}く{道|みち}です。',ov:[{k:'ring',p:cz.f},{k:'path',pts,c:0}]}],
    steps:[{t:`${cz.f.name}に{近|ちか}い${cz.s.name}で{降|お}ります。`,ov:[{k:'go',pts:busPath(B,0,i).pts,who:'bus'},{k:'ring',p:cz.s}]},{t:`${D1}へ${near(m1)}、{交差点|こうさてん}を${D2}に{曲|ま}がって${near(m2)}です。`,ov:[{k:'ticks',pts}]},{t:`${D2}を{向|む}いて{歩|ある}くと、${cz.f.name}は${LR[cz.side]}がわに{見|み}えます。`,ov:[{k:'go',pts,who:'walk',inset:1,marks:mk},{k:'ring',p:cz.f}]}]};
  // バスの時間
  const R=pick(rows),r0=R.min,X=R.stop,xi=S.indexOf(X);let q2;const M='分',HR=`「1{周|しゅう}」は、ひと{回|まわ}りして{同|おな}じバス{停|てい}に{戻|もど}ることです。`;
  if(lv===1)q2={text:`${S0.name}から${X.name}まで、バスで{何分|なんぷん}かかりますか。`,ans:r0,hints:[{t:`{地図|ちず}の{下|した}の{表|ひょう}で、${X.name}の{行|ぎょう}を{見|み}ます。`,ov:[{k:'row',i:rows.indexOf(R)}]}],steps:[{t:`{表|ひょう}の${X.name}の{行|ぎょう}に、${r0}${M}と{書|か}いてあります。`,ov:[{k:'row',i:rows.indexOf(R)},{k:'go',pts:busPath(B,0,xi).pts,who:'bus'}]}]};
  else if(lv===2)q2={text:`${X.name}からバスに{乗|の}ると、${S0.name}まで{何分|なんぷん}かかりますか。バスは{同|おな}じ{向|む}きに{回|まわ}り{続|つづ}けます。`,ans:lap-r0,trap:{[r0]:`${r0}${M}は、${S0.name}から${X.name}までの{時間|じかん}です。{反対|はんたい}に{走|はし}るバスはありません。`},hints:[{t:'バスはどの{道|みち}を{通|とお}って{帰|かえ}るでしょう。',ov:[{k:'go',pts:busPath(B,xi,0).pts,who:'bus'}]},{t:`1{周|しゅう}は${lap}${M}です。${HR}`,ov:[{k:'row',i:rows.indexOf(R)}]}],
    steps:[{t:`${S0.name}から${X.name}までは、${r0}${M}です。`,ov:[{k:'row',i:rows.indexOf(R)},{k:'path',pts:busPath(B,0,xi).pts,c:1,label:`${r0}${M}`}]},{t:`{残|のこ}りの{道|みち}が、${X.name}から${S0.name}までです。1{周|しゅう}から{引|ひ}いて、${lap}－${r0}＝${lap-r0}${M}です。`,ov:[{k:'path',pts:busPath(B,0,xi).pts,c:1,label:`${r0}${M}`,still:1},{k:'path',pts:busPath(B,xi,0).pts,c:0,label:`${lap-r0}${M}`}]}]};
  else{const a=rows[2],b=rows[0],ia=S.indexOf(a.stop),ib=S.indexOf(b.stop),v=lap-a.min+b.min;q2={text:`${a.stop.name}からバスに{乗|の}ると、${b.stop.name}まで{何分|なんぷん}かかりますか。バスは{同|おな}じ{向|む}きに{回|まわ}り{続|つづ}けます。`,ans:v,trap:{[a.min-b.min]:`${a.min-b.min}${M}は、${b.stop.name}から${a.stop.name}までの{時間|じかん}です。{向|む}きをたしかめてください。`},hints:[{t:'バスはどの{道|みち}を{通|とお}るでしょう。',ov:[{k:'go',pts:busPath(B,ia,ib).pts,who:'bus'}]},{t:`${S0.name}で{分|わ}けて{考|かんが}えます。1{周|しゅう}は${lap}${M}です。`,ov:[{k:'path',pts:busPath(B,ia,0).pts,c:0},{k:'path',pts:busPath(B,0,ib).pts,c:1,d:.6}]}],
    steps:[{t:`${a.stop.name}から${S0.name}までは、1{周|しゅう}から{引|ひ}いて ${lap}－${a.min}＝${lap-a.min}${M}です。`,ov:[{k:'path',pts:busPath(B,ia,0).pts,c:0,label:`${lap-a.min}${M}`},{k:'row',i:2}]},{t:`${S0.name}から${b.stop.name}までは、{表|ひょう}を{見|み}ると${b.min}${M}です。`,ov:[{k:'path',pts:busPath(B,ia,0).pts,c:0,still:1,label:`${lap-a.min}${M}`},{k:'path',pts:busPath(B,0,ib).pts,c:1,label:`${b.min}${M}`},{k:'row',i:0}]},{t:`{合|あ}わせて、${lap-a.min}＋${b.min}＝${v}${M}です。`,ov:[{k:'go',pts:busPath(B,ia,ib).pts,who:'bus'}]}]}}
  Object.assign(q2,{skill:'time',kind:'num',unit:'分',max:60});
  // きょり
  let q3=null;for(const f of shuffle(F))for(const s of shuffle(S)){if(q3||f.area)continue;const w=walk(t,s,f);if(w.nodes.length>(lv===1?0:lv===2?1:2)||w.len<72||(lv>1&&!w.nodes.length)||w.len>420||rows.some(r=>r.fac===f&&r.stop===s))continue;const m=roundM(w.len,100);if(Math.abs(meters(w.len)-m)>42)continue;
    const alt=(m<=300?[m+300,m+700]:m<=600?[m-200,m+500]:[m-400,m+600]),cs=[m,...alt].sort((a,b)=>a-b);
    q3={skill:'scale',text:`${s.name}から${f.name}まで{道|みち}を{歩|ある}くと、{約|やく}{何|なん}mですか。`,cols:3,choices:cs.map(v=>({t:near(v),ok:v===m?1:0,why:v>m?`${near(v)}は{長|なが}すぎます。{地図|ちず}の{下|した}の「0〜500m」の{長|なが}さと{比|くら}べてください。`:`${near(v)}は{短|みじか}すぎます。{地図|ちず}の{下|した}の「0〜500m」の{長|なが}さと{比|くら}べてください。`})),
      hints:[{t:'{歩|ある}く{道|みち}はここです。{地図|ちず}の{下|した}の{目盛|めも}りは、1つが100mです。',ov:[{k:'path',pts:w.pts,c:0},{k:'scale'}]},{t:'{道|みち}に、100mごとの{印|しるし}をつけました。',ov:[{k:'ticks',pts:w.pts}]}],
      steps:[{t:'{地図|ちず}の{下|した}の{目盛|めも}りは、1つが100mです。',ov:[{k:'scale'},{k:'path',pts:w.pts,c:0}]},{t:`{同|おな}じ{長|なが}さで{道|みち}を{区切|くぎ}ると、${near(m)}だとわかります。`,ov:[{k:'ticks',pts:w.pts}]}]}}
  if(!q3)return null;const q1=qDir(t,F,F,lv);if(!q1)return null;t.lead='{駅前|えきまえ}にある{案内板|あんないばん}です。';return{map:t,qs:[q1,q2,q3,q4]}}
// ── ジャンル3 道順 ──
const turnsOf=p=>{const o=[];for(let i=1;i<p.length-1;i++){const a=bearing(p[i-1],p[i]),b=bearing(p[i],p[i+1]);if(angDiff(a,b)>38)o.push({i,s:sideOf(p[i-1],p[i],p[i+1])})}return o};
function offsetPath(p,o){const nr=(a,b)=>{const l=dist(a,b)||1;return{x:-(b.y-a.y)/l,y:(b.x-a.x)/l}};return p.map((q,i)=>{const u=i?nr(p[i-1],q):null,v=i<p.length-1?nr(q,p[i+1]):null;if(!u||!v){const n=u||v;return{x:q.x+n.x*o,y:q.y+n.y*o}}const m={x:u.x+v.x,y:u.y+v.y},k=o*2/(m.x*m.x+m.y*m.y||1);return{x:q.x+m.x*k,y:q.y+m.y*k}})}
function genRoute(lv){const t=newTown(pick(['a','b','c']));for(let i=0;i<ri(1,3);i++)addStation(t,i);nameParks(t);
  const who=pick(PEOPLE)+'さん',hn=who+'の{家|いえ}';let H=null;for(const s of slots(t)){if(Math.min(s.x,1000-s.x)>330&&Math.min(s.y,860-s.y)>330)continue;H=addFac(t,hn,'home',{...s,...slot(t,s.e,s.u,s.s,HW+27)},{r:22,home:1});if(H)break}if(!H)return null;
  const gl=pick(FAC.filter(f=>/lib|museum|art|gym|cinema|hall/.test(f[1])));t.pool=t.pool.filter(f=>f!==gl);let G=null;for(const s of slots(t)){if(dist(s,H)<520||s.e===H.e)continue;G=addFac(t,gl[0],gl[1],s);if(G)break}if(!G)return null;G.goal=1;
  // 道すじを全部調べる
  const all=[],adj={};for(const e of t.edges){(adj[e.a]=adj[e.a]||[]).push(e.b);(adj[e.b]=adj[e.b]||[]).push(e.a)}const best=walk(t,H,G).len;
  const go=(ns,len)=>{const k=ns[ns.length-1];if(len>best*1.45)return;if(k===G.e.a||k===G.e.b){const prev=ns[ns.length-2];if(prev!==(k===G.e.a?G.e.b:G.e.a)){const pts=[H.road,...ns.map(x=>t.nodes[x]),G.road],l=len+dist(t.nodes[k],G.road);if(l<=best*1.45)all.push({ns,pts,len:l,tn:turnsOf(pts)})}}
    for(const x of adj[k])if(!ns.includes(x)){if(ns.length===1&&(x===H.e.a||x===H.e.b)&&(k===H.e.a||k===H.e.b))continue;go(ns.concat(x),len+dist(t.nodes[k],t.nodes[x]))}};
  go([H.e.a],dist(H.road,t.nodes[H.e.a]));go([H.e.b],dist(H.road,t.nodes[H.e.b]));
  const mx=[2,3,3][lv-1],mn=[1,2,2][lv-1],c=shuffle(all.filter(p=>p.tn.length<=mx&&p.tn.length>=mn&&p.ns.length>=2));if(c.length<3)return null;
  const ek=p=>p.ns.slice(1).map((k,i)=>p.ns[i]+k),shared=(a,b)=>{const B=ek(b);return ek(a).filter(k=>B.includes(k)).length/Math.max(1,Math.min(ek(a).length,ek(b).length))},rev=(a,b)=>{const B=ek(b).map(k=>k[1]+k[0]);return ek(a).some(k=>B.includes(k))};
  let R=null;for(let z=0;z<40&&!R;z++){const p=shuffle(c).slice(0,3);let ok=1;for(const[a,b]of[[0,1],[0,2],[1,2]])if(rev(p[a],p[b])||shared(p[a],p[b])>.61)ok=0;if(ok&&(lv===1||shared(p[0],p[1])+shared(p[0],p[2])>0||p[1].ns[0]===p[0].ns[0]))R=p}if(!R)return null;
  const A=R[0];for(const u of A.tn){const N=t.nodes[A.ns[u.i-1]],from=A.pts[u.i-1],l=dist(from,N),pk=u.i>1?A.ns[u.i-2]:null;const e=pk?edgeOf(t,pk,A.ns[u.i-1]):H.e;const EL=eLen(t,e),fwd=e.b===A.ns[u.i-1];if(l<110)return null;let f=null;
    for(const d of[44,52,60])for(const s of shuffle([1,-1])){if(f)break;const nm=takeName(t);if(!nm)return null;f=addFac(t,nm[0],nm[1],slot(t,e,fwd?1-d/EL:d/EL,s));if(!f)t.pool.unshift(nm)}if(!f)return null;u.f=f;u.fs=sideOf(from,N,f);u.N=N;u.h=bearing(from,N)}
  const R2=shuffle(R);t.routes=R2.map((p,i)=>({...p,draw:offsetPath(p.pts,(i-1)*9)}));
  for(const p of t.routes){const L=pathLen(p.pts);let b=null;for(let d=50;d<L-50;d+=12){const q=along(p.pts,d),m=Math.min(...t.routes.filter(o=>o!==p).map(o=>distToPath(o.pts,q)),...Object.values(t.nodes).map(n=>dist(n,q)*.9));if(!b||m>b.m)b={m,x:q.x,y:q.y}}if(b.m<48)return null;p.tag=b}
  // 郵便局・公園・学校
  const add=(sfx,cat,n)=>{let k=0;for(const s of slots(t)){if(k>=n)break;if(t.facs.some(f=>dist(f,s)<80))continue;if(!t.areaPool.length)return k;const a=t.areaPool.shift();if(addFac(t,a+sfx,cat,s))k++;else t.areaPool.push(a)}return k};
  add('{小学校|しょうがっこう}','school',2);add('{公園|こうえん}','park',ri(1,2));add('{郵便局|ゆうびんきょく}','post',ri(1,3));add('{中学校|ちゅうがっこう}','school2',1);if(lv>1)fillFacs(t,lv,80);if(!northAndCheck(t))return null;
  const cnt=k=>t.facs.filter(f=>f.cat===k),np=cnt('post'),nk=cnt('park'),ns=t.stations;if(np.length<1||nk.length<1||np.length+nk.length+ns.length<(lv===1?4:5))return null;
  const sh=shuffle(t.facs.filter(f=>/school|park/.test(f.cat)));if(sh.length<3)return null;t.shel=sh.slice(0,4);
  const q2=qNear(t,H,t.shel,{text:()=>`${hn}からいちばん{近|ちか}い{一時|いちじ}ひなん{場所|ばしょ}はどこですか。{地図|ちず}の{下|した}も{見|み}てください。`});if(!q2)return null;q2.skill='scale';
  const F=facsIn(t),q3=qDir(t,F,F,lv);if(!q3)return null;
  const cn=(l,u)=>({k:'nums',pts:l.map(ptn),plain:1}),PO='{郵便局|ゆうびんきょく}',PK='{公園|こうえん}',ST='{駅|えき}',st3=(a,b,c)=>`${PO}が${a}つ、${PK}が${b}つ、${ST}が${c}つあります。`,a=[np.length,nk.length,ns.length];let q1;
  if(lv===1){const[l,w]=pick([[np,PO],[nk,PK]]);q1={skill:'read',kind:'num',unit:'つ',max:9,text:`{地図|ちず}の{中|なか}に、${w}はいくつありますか。`,ans:l.length}}
  else{const o=[a];while(o.length<3){const v=a.slice(),i=rnd(3);v[i]=Math.max(1,v[i]+pick([1,-1]));if(!o.some(x=>x.join()===v.join()))o.push(v)}q1={skill:'read',text:'{地図|ちず}に{合|あ}う{文|ぶん}はどれですか。',cols:1,choices:shuffle(o.map((v,i)=>{const d=v.findIndex((x,j)=>x!==a[j]);return{t:st3(...v),ok:i===0?1:0,why:i?`${[PO,PK,ST][d]}の{数|かず}がちがいます。もう{一度|いちど}{数|かぞ}えてください。`:''}}))}}
  q1.hints=[{t:'{左上|ひだりうえ}から{順番|じゅんばん}に{見|み}ていくと、{数|かぞ}え{忘|わす}れが{少|すく}なくなります。',ov:[{k:'sweep'}]},{t:`{駅|えき}は${ns.length}つあります。ほかも{印|しるし}をつけながら{数|かぞ}えてください。`,ov:[cn(ns)]}];q1.steps=[{t:`${PO}は${np.length}つです。`,ov:[cn(np)]},{t:`${PK}は${nk.length}つです。`,ov:[cn(nk)]},{t:`${ST}は${ns.length}つです。`,ov:[cn(ns)]}];
  const h0=DIRS[dirOf(A.pts[0],A.pts[1])];const say=u=>`${u.f.name}が${LR[u.fs]}に{見|み}える{交差点|こうさてん}を、${LR[u.s]}に{曲|ま}がりました。`,W=['','{次|つぎ}に、','{最後|さいご}に、'];
  const idx=R2.indexOf(A),seg=(i,j)=>A.pts.slice(i,j+1);
  const q4={skill:'read',text:`${who}は、${hn}から${G.name}まで{歩|ある}きました。{次|つぎ}の{文|ぶん}に{合|あ}う{道|みち}はどれですか。`,story:`{家|いえ}を{出|で}て、${h0}へ{進|すす}みました。`+A.tn.map((u,i)=>W[i]+say(u)).join('')+`まっすぐ{進|すす}むと、${G.name}に{着|つ}きました。`,cols:3,route:1,
    choices:R2.map((p,i)=>{let why='';if(p!==A){let q=0;while(p.ns[q]===A.ns[q])q++;why=q===0&&dirOf(p.pts[0],p.pts[1])!==dirOf(A.pts[0],A.pts[1])?`${TAG[i]}の{道|みち}は、{家|いえ}を{出|で}てから${DIRS[dirOf(p.pts[0],p.pts[1])]}へ{進|すす}んでいます。`:`${TAG[i]}の{道|みち}は、とちゅうで{曲|ま}がる{所|ところ}が{文|ぶん}とちがいます。`}return{t:TAG[i],ok:p===A?1:0,rt:i,why}}),
    hints:[{t:`はじめの{文|ぶん}だけ{読|よ}みます。{家|いえ}から${h0}へ{進|すす}むのは、どの{道|みち}でしょう。`,ov:[{k:'compass',p:H.road,n:4}]},{t:`{文|ぶん}に{出|で}てくる{建物|たてもの}に、{印|しるし}をつけました。`,ov:A.tn.map(u=>({k:'ring',p:u.f}))}],
    steps:[{t:`{家|いえ}から${h0}へ{進|すす}みます。`,ov:[{k:'go',pts:seg(0,A.tn[0].i),who:'walk'}]},...A.tn.map((u,i)=>({t:`${u.f.name}が${LR[u.fs]}に{見|み}える{交差点|こうさてん}で、${LR[u.s]}に{曲|ま}がります。`,ov:[{k:'path',pts:seg(0,u.i),still:1,c:0},{k:'go',pts:[along(seg(0,u.i).reverse(),120),t.nodes[A.ns[u.i-1]],along(seg(u.i,A.pts.length-1),90)].map(ptn),who:'walk',inset:1,marks:[{p:u.f,name:u.f.name,s:u.fs}]},{k:'ring',p:u.f}]})),{t:`${G.name}に{着|つ}きました。{答|こた}えは「${TAG[idx]}」の{道|みち}です。`,ov:[{k:'path',pts:A.pts,c:0},{k:'ring',p:G}]}]};
  t.lead=`${hn}から${G.name}までの3つの{道|みち}がかいてあります。`;return{map:t,qs:[q1,q2,q3,q4]}}
// ── ジャンル4 電車 ──
const WORK={city:['{引|ひ}っこしや{結婚|けっこん}の{届|とど}けを{受|う}けつける'],fire:['{火事|かじ}を{消|け}したり、{急病|きゅうびょう}の{人|ひと}を{救急車|きゅうきゅうしゃ}で{運|はこ}んだりする'],police:['{町|まち}を{見回|みまわ}って、{事件|じけん}を{調|しら}べる'],hosp:['{病気|びょうき}やけがをみて、{治|なお}す'],post:['{手紙|てがみ}や{荷物|にもつ}をあずかって{届|とど}ける'],lib:['{本|ほん}を{整理|せいり}して、{町|まち}の{人|ひと}に{貸|か}し{出|だ}す'],museum:['{昔|むかし}の{道具|どうぐ}やめずらしい{物|もの}を{集|あつ}めて、{見|み}せる'],elder:['お{年寄|としよ}りの{食事|しょくじ}や{着|き}がえを{手伝|てつだ}う']};
function genTrain(lv){const t=newTown('t'),P=t.P;t.rails=[{pts:[[770,-20],[770,120],[850,270],[850,610],[770,760],[770,880]].map(p=>P(...p)),kind:'rail'}];
  t.river={pts:[[590,-20],[650,130],[628,330],[662,550],[612,760],[590,880]].map(p=>P(...p)),w:50};const tn=['S0','B','A','E','I','M','N','Q0'].map(k=>t.nodes[k]);
  const sites=shuffle([[480,120],[150,235],[150,445],[150,655],[245,760],[480,760],[270,120]].map((p,i)=>i));let ch=[];for(const i of sites){const D=[[0,6],[1,2],[2,3],[3,4],[4,5]];const X=[[480,120],[150,235],[150,445],[150,655],[245,760],[480,760],[270,120]];if(ch.some(q=>dist({x:X[q][0],y:X[q][1]},{x:X[i][0],y:X[i][1]})<195))continue;ch.push(i);if(ch.length===[3,3,4][lv-1])break}if(ch.length<[3,3,4][lv-1])return null;
  const XY=[[480,120],[150,235],[150,445],[150,655],[245,760],[480,760],[270,120]],TP=tn;
  const mk=(p,big)=>{const name=t.stPool.shift(),nm=name+'{駅|えき}',w=textW(nm,LS)+22;const s={name:nm,x:p.x,y:p.y,box:{x0:p.x-w/2,x1:p.x+w/2,y0:p.y-27,y1:p.y+27}};let b=null,run=0;for(const e of t.edges){const q=nearestOn(t.nodes[e.a],t.nodes[e.b],p);if(!b||q.d<b.d)b={...q,e}}s.e=b.e;s.u=b.t;s.road={x:b.x,y:b.y};run=0;for(let i=1;i<TP.length;i++){const q=nearestOn(TP[i-1],TP[i],p);if(q.d<2){s.d=run+dist(TP[i-1],p);break}run+=dist(TP[i-1],TP[i])}t.stations.push(s);t.boxes.push(grow(s.box,5));return s};
  const T0=mk(t.nodes.S0),mids=ch.map(i=>mk(P(...XY[i]))),T1=mk(t.nodes.Q0);t.rails.push({pts:tn,kind:'tram'});const line1=[T0,...mids.sort((a,b)=>a.d-b.d),T1];
  const mn=[];t.times=[];const tcum=d=>along(TP,d);for(let i=1;i<line1.length;i++){const v=ri(2,6),m=(line1[i-1].d+line1[i].d)/2;mn.push(v);const q=tcum(m);t.times.push({x:q.x,y:q.y,v});t.boxes.push({x0:q.x-24,x1:q.x+24,y0:q.y-24,y1:q.y+24})}
  const rv=ri(3,7),rm=P(850,440);t.times.push({x:rm.x,y:rm.y,v:rv});
  // 上り・下りの印
  {const s=line1[1],q=tcum(s.d),mk2=(sg,tx)=>{const a=tcum(s.d+sg*1),h=sg>0?a.a:(a.a+180)%360,ho=Math.round(h/90)%2===1,cx=q.x<500?-1:1,cy=q.y<430?-1:1;const dx=Math.sin(h*Math.PI/180),dy=-Math.cos(h*Math.PI/180);if(ho){const off=48*cy,x=q.x+dx*(s.box.x1-s.box.x0)/2+dx*4;return{x:x+dx*46,y:q.y+off,a:h,lx:x,ly:q.y+off+10,t:tx}}return{x:q.x+58*cx,y:q.y+dy*112,a:h,lx:q.x+58*cx,ly:q.y+dy*72+(dy>0?12:18),t:tx}};
   t.updn=[mk2(-1,'{上|のぼ}り'),mk2(1,'{下|くだ}り')];for(const u of t.updn)t.boxes.push({x0:Math.min(u.x,u.lx-26)-14,x1:Math.max(u.x,u.lx+26)+14,y0:Math.min(u.y-18,u.ly-34),y1:Math.max(u.y+18,u.ly+6)})}
  const cats=shuffle(['city','fire','police','hosp','post','lib','museum','elder']).slice(0,[6,7,8][lv-1]).concat(shuffle(['school','school','shrine','temple','koban','health','court']).slice(0,[2,3,4][lv-1]));
  for(const c of cats){let f=null;for(const s of slots(t)){if(t.facs.some(g=>dist(g,s)<85))continue;f=addFac(t,SYMNAME[c],c,slot(t,s.e,s.u,s.s,HW+27),{r:20,icon:c,nolabel:1});if(f)break}if(!f)return null}
  t.fields=[];const inS=(k,x0,x1,y0,y1,n)=>{let c=0;for(let i=0;i<80&&c<n;i++){const p=P(ri(x0,x1),ri(y0,y1)),b={x0:p.x-20,x1:p.x+20,y0:p.y-20,y1:p.y+20};if(blocked(t,b,8))continue;t.fields.push({k,...p});t.boxes.push(b);c++}return c};const f1='rice',f2=pick(['orchard','veg']);
  if(inS(f1,700,810,190,690,6)<4||inS(f2,895,965,170,420,4)<3||inS('conifer',895,965,480,700,4)<3)return null;
  t.river.name=areaName(t)+'{川|がわ}';if(!/{/.test(t.river.name))return null;const rl=smoothPts(t.river.pts,0,12);for(const i of shuffle([14,18,22,26,30,34,38])){const q=rl[i],b=textBox(t.river.name,q.x,q.y+10,{size:LS,anchor:'middle'});if(t.segs.some(s=>hitPath(b,s,HW+2))||t.boxes.some(z=>hitBB(b,z)))continue;t.river.lab={x:q.x,y:q.y+10};t.boxes.push(b);break}if(!t.river.lab||!northAndCheck(t))return null;
  t.symKeys=[...new Set(t.facs.map(f=>f.cat).concat(t.fields.map(f=>f.k)))];
  const uq=t.facs.filter(f=>t.facs.filter(g=>g.cat===f.cat).length===1),S=t.stations;
  let q1=null;for(const f of shuffle(uq)){q1=qNear(t,f,S,{rank:lv===1?1:2,text:f=>`${f.name}から{道|みち}を{歩|ある}いて{駅|えき}へ{行|い}きます。${lv===1?'いちばん':'<b>2{番目|ばんめ}に</b>'}{近|ちか}い{駅|えき}はどれですか。`});if(q1)break}if(!q1)return null;
  // 仕事の説明とまっすぐのきょり
  let q2=null;for(const f of shuffle(uq.filter(f=>WORK[f.cat])))for(const s of shuffle(S)){if(q2)continue;const d=dist(f,s),m=roundM(d,100);if(m<300||m>1500||Math.abs(meters(d)-m)>38)continue;const o=shuffle(uq.filter(g=>g!==f&&WORK[g.cat])).slice(0,2);if(o.length<2)continue;const nm=shuffle([f,...o]),ms=[m,m<=500?m+500:m-400,m<=900?m+1000:m+700].sort((a,b)=>a-b),dd=lv===1?ms.filter(v=>v===m||v>m).slice(0,2):ms;
    q2={skill:'scale',kind:'cloze',text:'{文|ぶん}に{合|あ}うものを{選|えら}んでください。',parts:[`${WORK[f.cat][0]}{仕事|しごと}をしているのは、`,{o:nm.map(g=>g.name),a:nm.indexOf(f),why:`${WORK[f.cat][0]}のは、${f.name}の{仕事|しごと}です。`},`で{働|はたら}く{人|ひと}です。その${lv===3?'{建物|たてもの}':f.name}は、${s.name}からまっすぐにはかると`,{o:dd.map(near),a:dd.indexOf(m),why:'0から500mまでの{目盛|めも}りと{比|くら}べます。'},'の{所|ところ}にあります。'],
      hints:[{t:'{地図|ちず}の{下|した}に、{記号|きごう}の{意味|いみ}がかいてあります。',ov:[{k:'legend'}]},{t:'{駅|えき}の{真|ま}ん{中|なか}から{建物|たてもの}まで、まっすぐはかります。{目盛|めも}りは1つが100mです。',ov:[{k:'ring',p:s},{k:'scale'}]}],steps:[{t:`${WORK[f.cat][0]}のは、${f.name}です。{記号|きごう}の{意味|いみ}は、{地図|ちず}の{下|した}で{調|しら}べられます。`,ov:[{k:'ring',p:f}]},{t:`${s.name}から、100mごとに{区切|くぎ}ると、${near(m)}です。`,ov:[{k:'ticks',pts:[ptn(s),ptn(f)]},{k:'ring',p:f}]}]}}
  if(!q2)return null;
  // 文の正しさ
  const want=lv<3,pool=[],Y=(kind,txt,ok,why,ov)=>pool.push({kind,txt,ok,why,ov});
  for(let z=0;z<40;z++){const[a,b]=shuffle(uq);const g=bearing(b,a),k=Math.round(g/45)%8;if(dist(a,b)<190||angDiff(g,k*45)>12)continue;const ok=RNG()<.5,sh=ok?k:(k+4)%8;Y('dir'+(z%2),`${a.name}は、${b.name}の${DIRS[sh]}の{方向|ほうこう}にあります。`,ok,`${a.name}は、${b.name}の${DIRS[k]}の{方向|ほうこう}です。`,[{k:'compass',p:b,n:8,dir:k,far:1},{k:'ring',p:a}])}
  for(const f of shuffle(uq)){const w=S.map(s=>({s,l:walk(t,f,s).len})).sort((a,b)=>a.l-b.l);if(w[1].l-w[0].l<90)continue;const ok=RNG()<.5;Y('near',`${f.name}からいちばん{近|ちか}い{駅|えき}は、${w[ok?0:1].s.name}です。`,ok,`${f.name}からいちばん{近|ちか}い{駅|えき}は、${w[0].s.name}です。`,[{k:'path',pts:walk(t,f,w[0].s).pts,c:0,label:near(roundM(w[0].l))},{k:'path',pts:walk(t,f,w[1].s).pts,c:1,label:near(roundM(w[1].l))}])}
  {const e=t.fx?'{西|にし}':'{東|ひがし}',w=t.fx?'{東|ひがし}':'{西|にし}',fk=pick([f1,f2]);for(const ok of[true,false])Y('river',`${t.river.name}の${ok?e:w}がわに、${SYMNAME[fk]}があります。`,ok,`${SYMNAME[fk]}は、${t.river.name}の${e}がわにあります。`,t.fields.filter(f=>f.k===fk).map(f=>({k:'ring',p:f,s:.8})))}
  const nT=pool.filter(p=>p.ok===want),nF=pool.filter(p=>p.ok!==want);let q3=null;for(let z=0;z<30&&!q3;z++){const a=pick(nT),r=shuffle(nF).filter(p=>p.kind.slice(0,3)!==a.kind.slice(0,3)||lv<2),b=r[0],c=r.find(p=>p.kind!==b.kind&&p.txt!==b.txt);if(!a||!b||!c)continue;
    q3={skill:'read',text:want?'{地図|ちず}に{合|あ}う{文|ぶん}はどれですか。':'{地図|ちず}に<b>{合|あ}わない</b>{文|ぶん}はどれですか。',cols:1,choices:shuffle([{t:a.txt,ok:1},{t:b.txt,why:b.why+(want?'':'この{文|ぶん}は、{地図|ちず}に{合|あ}っています。')},{t:c.txt,why:c.why+(want?'':'この{文|ぶん}は、{地図|ちず}に{合|あ}っています。')}]),
      hints:[{t:'1つの{文|ぶん}ずつ、{地図|ちず}でたしかめます。{記号|きごう}の{意味|いみ}は{地図|ちず}の{下|した}にあります。',ov:[{k:'legend'}]}],steps:[a,b,c].map((p,i)=>({t:(i?'':want?'{正|ただ}しい{文|ぶん}：':'{合|あ}わない{文|ぶん}：')+p.txt+(p.ok?' {合|あ}っています。':' {合|あ}っていません。'+p.why),ov:p.ov}))}}
  if(!q3)return null;
  // 上りと下り
  const cum=[0];mn.forEach(v=>cum.push(cum[cum.length-1]+v));const tot=cum[cum.length-1],K=line1.length;let q4=null;for(let z=0;z<40&&!q4;z++){const i=ri(1,K-2),to1=RNG()<.5,w=ri(2,4),D=to1?T1:T0,V=to1?T0:T1,dir=to1?tot-cum[i]:cum[i],leg=to1?cum[i]:tot-cum[i],via=leg+w+rv;if(Math.abs(dir-via)<1||Math.abs(dir-via)>8)continue;if(lv===3&&!(leg+rv<dir&&via>dir)&&!(via<dir))continue;if(lv===3&&RNG()<.5&&via<dir)continue;if(lv===1&&Math.abs(dir-via)<3)continue;
    const s=line1[i],up='{上|のぼ}り',dn='{下|くだ}り',dl=to1?dn:up,vl=to1?up:dn,win=dir<via?dl:vl,mnn=Math.min(dir,via),m=x=>x+'分',tp=(a,b)=>{const L=pathLen(TP),p=[],lo=Math.min(a,b),hi=Math.max(a,b);let run=0;p.push(ptn(along(TP,lo)));for(let j=1;j<TP.length;j++){run+=dist(TP[j-1],TP[j]);if(run>lo+1&&run<hi-1)p.push(TP[j])}p.push(ptn(along(TP,hi)));return a>b?p.reverse():p};
    const segs=(from,to)=>{const v=[];if(from<to)for(let j=from;j<to;j++)v.push(mn[j]);else for(let j=from-1;j>=to;j--)v.push(mn[j]);return v},dv=segs(i,to1?K-1:0),vv=segs(i,to1?0:K-1),rp=t.rails[0].pts.slice(1,5),rpts=V===T0?rp:rp.slice().reverse();
    q4={skill:'time',kind:'cloze',text:`${s.name}から${D.name}へ{行|い}きます。${s.name}で{上|のぼ}りと{下|くだ}りのどちらに{乗|の}ると、{早|はや}く{着|つ}きますか。`,note:`${V.name}で{電車|でんしゃ}に{乗|の}りかえるときは、{待|ま}つ{時間|じかん}が${m(w)}かかります。{丸|まる}の{中|なか}の{数字|すうじ}は、{駅|えき}から{駅|えき}までにかかる{時間|じかん}（分）です。`,
      parts:['',{o:[up,dn],a:win===up?0:1,why:`${dl}は${m(dir)}、${vl}は${m(via)}です。`},'に{乗|の}るほうが{早|はや}く{着|つ}きます。かかる{時間|じかん}は',{num:mnn,unit:'分',max:60,why:`{早|はや}いほうは${m(mnn)}です。{待|ま}つ{時間|じかん}も{足|た}したか、たしかめてください。`},'です。'],
      hints:[{t:`${dl}に{乗|の}ったときの{道|みち}です。{数字|すうじ}を{足|た}します。`,ov:[{k:'path',pts:tp(s.d,D.d),c:0}]},{t:`${vl}に{乗|の}ると、${V.name}で{乗|の}りかえます。{待|ま}つ${m(w)}も{足|た}します。`,ov:[{k:'path',pts:tp(s.d,V.d),c:1},{k:'path',pts:rpts,c:2,d:.8}]}],
      steps:[{t:`${dl}に{乗|の}ると、${dv.join('＋')}${dv.length>1?`＝${dir}`:''}で、${m(dir)}です。`,ov:[{k:'path',pts:tp(s.d,D.d),c:0,label:m(dir)}]},{t:`${vl}に{乗|の}ると、${vv.join('＋')}に、{待|ま}つ{時間|じかん}${w}と{電車|でんしゃ}${rv}を{足|た}して、${m(via)}です。`,ov:[{k:'path',pts:tp(s.d,V.d),c:1},{k:'path',pts:rpts,c:2,d:.8,label:m(via)}]},{t:`${m(dir)}と${m(via)}を{比|くら}べると、${win}のほうが${m(Math.abs(dir-via))}{早|はや}いです。`,ov:[{k:'go',pts:win===dl?tp(s.d,D.d):tp(s.d,V.d).concat(rpts),who:'train'}]}]}}
  if(!q4)return null;t.lead='{地図記号|ちずきごう}と{電車|でんしゃ}の{地図|ちず}です。';return{map:t,qs:[q1,q2,q3,q4]}}
