// 地図のデータをSVGの絵にする。mono=true は白黒プリント用
const PAL={
 color:{land:'#f4f0e4',road:'#ffffff',edge:'#d5ccb8',park:'#cfe7b6',parkE:'#8fbd6b',water:'#a8d5f0',waterE:'#6fb2d8',ink:'#22313f',bus:'#1864ab',busBg:'#1864ab',stopInk:'#0b4a86',house:'#e9e1cf',rail:'#22313f',tram:'#9c4a1a',route:['#c2255c','#1864ab','#2b8a3e'],halo:'#fffdf7'},
 mono:{land:'#ffffff',road:'#c9c9c9',edge:'#c9c9c9',park:'#eeeeee',parkE:'#777777',water:'#dddddd',waterE:'#888888',ink:'#000000',bus:'#000000',busBg:'#ffffff',stopInk:'#000000',house:null,rail:'#000000',tram:'#555555',route:['#000000','#000000','#000000'],halo:'#ffffff'}};
const DASH=['20 9','4 8','20 7 4 7'],TAG=['あ','い','う'];
const line=(p,a)=>`<path d="${p}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${a}/>`;
function arrow(p,ang,s,fill,extra=''){return`<path d="M0 ${-s}L${s*.8} ${s*.7}L0 ${s*.25}L${-s*.8} ${s*.7}Z" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})" fill="${fill}" ${extra}/>`}
function railSvg(pts,C,kind){const d=roundPath(pts,90);if(kind==='tram')return line(d,`stroke="${C.tram}" stroke-width="12"`)+line(d,`stroke="${C.halo}" stroke-width="7"`)+line(d,`stroke="${C.tram}" stroke-width="2.5"`);
  return`<path d="${d}" fill="none" stroke="${C.rail}" stroke-width="14"/><path d="${d}" fill="none" stroke="#fff" stroke-width="9"/><path d="${d}" fill="none" stroke="${C.rail}" stroke-width="9" stroke-dasharray="30 30"/>`}
function northMark(p,C){return`<g transform="translate(${p.x} ${p.y})" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M0 46V-24L-16 14H16"/><text x="0" y="-31" font-size="22" text-anchor="middle" stroke="none" fill="${C.ink}" font-weight="700">N</text></g>`}
function busIcon(x,y,C,s=36){const k=s/36;return`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-18" y="-18" width="36" height="36" rx="8" fill="${C.busBg}" stroke="${C.busBg==='#ffffff'?'#000':'#fff'}" stroke-width="2.500"/><g fill="${C.busBg==='#ffffff'?'#000':'#fff'}"><path d="M-11-9q0-4 4-4H7q4 0 4 4V8H-11Z"/><rect x="-9" y="7" width="5" height="6" rx="1.500"/><rect x="4" y="7" width="5" height="6" rx="1.500"/></g><g fill="${C.busBg}"><rect x="-8" y="-8" width="16" height="8" rx="1"/><circle cx="-7" cy="4" r="1.800"/><circle cx="7" cy="4" r="1.800"/></g></g>`}
function houseIcon(x,y,C,s=1){return`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0L0-20L22 0H15V18H-15V0Z" fill="${C===PAL.mono?'#fff':'#ffd8a8'}" stroke="${C.ink}" stroke-width="3.500" stroke-linejoin="round"/><rect x="-5" y="4" width="10" height="14" fill="${C.ink}"/></g>`}
function stationSvg(s,C,o={}){const b=s.box;return`<rect x="${b.x0}" y="${b.y0}" width="${b.x1-b.x0}" height="${b.y1-b.y0}" rx="7" fill="#fff" stroke="${o.stroke||C.ink}" stroke-width="3.500"/>`+svgT(s.name,(b.x0+b.x1)/2,(b.y0+b.y1)/2+18,{size:LS,anchor:'middle',bold:1,fill:C.ink,halo:0})}
// 地図記号（40×40の中）
const SYM={
 city:'<circle r="15"/><circle r="8"/>',
 health:'<circle r="15"/><path d="M-9 0H9M0-9V9"/>',
 fire:'<path d="M-13-14Q-12 2 0 2Q12 2 13-14M0 2V16"/>',
 police:'<circle r="15"/><path d="M-10.500-10.500L10.500 10.500M10.500-10.500L-10.500 10.500"/>',
 koban:'<path d="M-11-11L11 11M11-11L-11 11"/>',
 hosp:'<path d="M-15-14H15V2Q15 12 0 17Q-15 12-15 2Z"/><path d="M-8 0H8M0-8V8" stroke-width="5"/>',
 post:'<circle r="15"/><path d="M-8-7H8M-8-1H8M0-1V9"/>',
 lib:'<path d="M0-9Q-8-15-17-9V11Q-8 5 0 11Q8 5 17 11V-9Q8-15 0-9V11"/>',
 museum:'<path d="M-16-5L0-15L16-5ZM-16 14H16M-11-4V13M-4-4V13M4-4V13M11-4V13"/>',
 school:'<path d="M0-16V-9M-15-9H15M-10-9Q-6 8 14 15M10-9Q6 8-14 15"/>',
 shrine:'<path d="M-16-12H16M-13-4H13M-9-12V15M9-12V15"/>',
 temple:'<path d="M0-14V14M-14 0H14M0-14H-14M0 14H14M-14 0V14M14 0V-14"/>',
 elder:'<path d="M-15 0L0-15L15 0M-11-3V15H11V-3M0-2V10M0-2Q5-4 5 1"/>',
 court:'<path d="M0-16L-13 4H13ZM0 4V16"/>',
 rice:'<path d="M-5-9V9M5-9V9"/>',
 orchard:'<circle r="9" cy="3"/><path d="M0-6V-14"/>',
 conifer:'<path d="M-9 12Q0-2 0-14Q0-2 9 12"/>',
 veg:'<path d="M0 9Q-9 6-9-7M0 9Q9 6 9-7"/>'};
const SYMNAME={city:'{市役所|しやくしょ}',health:'{保健所|ほけんじょ}',fire:'{消防署|しょうぼうしょ}',police:'{警察署|けいさつしょ}',koban:'{交番|こうばん}',hosp:'{病院|びょういん}',post:'{郵便局|ゆうびんきょく}',lib:'{図書館|としょかん}',museum:'{博物館|はくぶつかん}',school:'{小・中学校|しょう　ちゅうがっこう}',shrine:'{神社|じんじゃ}',temple:'{寺|てら}',elder:'{老人|ろうじん}ホーム',court:'{裁判所|さいばんしょ}',rice:'{田|た}',orchard:'{果樹園|かじゅえん}',conifer:'{針葉樹林|しんようじゅりん}',veg:'{畑|はたけ}'};
const symSvg=(k,x,y,C,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SYM[k]}</g>`;
const scaleSvg=(x,y,C)=>`<g stroke="${C.ink}" stroke-width="3" fill="none"><path d="M${x} ${y-12}V${y}H${x+200}V${y-12}"/><path d="M${x+40} ${y-8}V${y}M${x+80} ${y-8}V${y}M${x+120} ${y-8}V${y}M${x+160} ${y-8}V${y}"/></g><g fill="${C.ink}" font-size="22" text-anchor="middle"><text x="${x}" y="${y-18}">0</text><text x="${x+200}" y="${y-18}">500m</text></g>`;
// 説明の帯（地図の下）。itemsは {w,draw(x,y)} か 'br'
function stripSvg(t,C,y0){const it=[];const Z=25,txt=(s,ic,iw)=>({w:iw+8+textW(s,Z),draw:(x,y)=>ic(x,y)+svgT(s,x+iw+8,y+9,{size:Z,fill:C.ink,halo:0})});
  it.push({w:236,draw:(x,y)=>scaleSvg(x+8,y+12,C)});
  if(t.bus)it.push(txt('バスが{通|とお}る{道|みち}と{向|む}き'+(t.lap?`（1{周|しゅう}${t.lap}分）`:''),(x,y)=>line(`M${x} ${y}H${x+66}`,C===PAL.mono?`stroke="${C.bus}" stroke-width="6" stroke-dasharray="1 11"`:`stroke="${C.bus}" stroke-width="7"`)+arrow({x:x+42,y},90,13,C===PAL.mono?'#000':'#fff',`stroke="${C.bus}" stroke-width="2"`),68)),it.push(txt('バス{停|てい}',(x,y)=>busIcon(x+18,y,C),38));
  if(t.shel)it.push('br',{w:textW('{一時|いちじ}ひなん{場所|ばしょ}：'+t.shel.map(f=>f.name).join('、'),Z),draw:(x,y)=>svgT('{一時|いちじ}ひなん{場所|ばしょ}：'+t.shel.map(f=>f.name).join('、'),x+6,y+9,{size:Z,fill:C.ink,halo:0,bold:1})});
  if(t.symKeys){it.push(txt('{電車|でんしゃ}（{鉄道|てつどう}）',(x,y)=>railSvg([{x,y},{x:x+70,y}],C),72),txt('{路面電車|ろめんでんしゃ}',(x,y)=>railSvg([{x,y},{x:x+70,y}],C,'tram'),72));it.push('br');for(const k of t.symKeys)it.push(txt(SYMNAME[k],(x,y)=>symSvg(k,x+20,y,C),40))}
  else if(t.rails.length&&!t.table)it.push(txt('{鉄道|てつどう}',(x,y)=>railSvg([{x,y},{x:x+66,y}],C),68));
  let x=20,y=y0+34,h='';for(const i of it){if(i==='br'){x=20;y+=56;continue}if(x+i.w>t.W-10){x=20;y+=56}h+=i.draw(x,y);x+=i.w+34}
  y+=34;
  if(t.table){const R=t.table,X=[24,300,640,836],rh=50;const hd=['{行|い}き{先|さき}','{降|お}りるバス{停|てい}','バスの{時間|じかん}','バス{停|てい}から'];
    h+=svgT(t.stations[0].name+'{前|まえ}から{行|い}ける{所|ところ}',24,y+30,{size:Z,bold:1,fill:C.ink,halo:0});y+=46;
    h+=`<rect x="12" y="${y}" width="${t.W-24}" height="${rh*(R.length+1)}" fill="#fff" stroke="${C.ink}" stroke-width="2.500"/><rect x="12" y="${y}" width="${t.W-24}" height="${rh}" fill="${C===PAL.mono?'#e4e4e4':'#dcebf7'}" stroke="${C.ink}" stroke-width="2.500"/>`;
    hd.forEach((s,i)=>h+=svgT(s,X[i],y+37,{size:23,bold:1,fill:C.ink,halo:0}));
    t.rowY=j=>y0t+rh*(j+1);const y0t=y;t.rowH=rh;R.forEach((r,j)=>{const yy=y+rh*(j+1);if(j)h+=`<path d="M12 ${yy}H${t.W-12}" stroke="${C.ink}" stroke-width="1.500"/>`;[r.fac.name,r.stop.name,`${r.min}分`,`${r.m}m`].forEach((s,i)=>h+=svgT(s,X[i],yy+38,{size:24,fill:C.ink,halo:0}))});y+=rh*(R.length+1)+12}
  return{svg:h,h:y-y0}}
function renderTown(t,mono){const C=mono?PAL.mono:PAL.color;let g='',ln='',dt='',lb='';
  g+=`<rect width="${t.W}" height="${t.H}" fill="${C.land}"/>`;
  if(t.hills)g+=`<path d="${smooth(t.hills,1)}" fill="${C.park}"/>`;
  if(!mono)for(const b of t.decor||[])g+=`<rect x="${b.x0.toFixed(0)}" y="${b.y0.toFixed(0)}" width="${(b.x1-b.x0).toFixed(0)}" height="${(b.y1-b.y0).toFixed(0)}" rx="3" fill="${C.house}"/>`;
  for(const a of t.areas){g+=`<path d="${smooth(a.poly,1)}" fill="${C.park}" stroke="${C.parkE}" stroke-width="2.500"/>`;
    if(a.pond)g+=`<path d="M${a.c.x-34} ${a.c.y-40}q30-46 62-10t-6 60t-60 0t4-50z" fill="${C.water}" stroke="${C.waterE}" stroke-width="2"/>`;
    if(!mono)for(const q of a.trees||[])g+=`<circle cx="${q.x}" cy="${q.y}" r="${q.r}" fill="#8cc56e"/><circle cx="${q.x-3}" cy="${q.y-3}" r="${q.r*.55}" fill="#a9d88d"/>`}
  if(t.river){const d=smooth(t.river.pts);g+=line(d,`stroke="${C.waterE}" stroke-width="${t.river.w+4}" stroke-linecap="butt"`)+line(d,`stroke="${C.water}" stroke-width="${t.river.w}"`)}
  const rp=t.segs.map(s=>`M${s[0].x} ${s[0].y}L${s[1].x} ${s[1].y}`).join('');
  if(!mono)g+=line(rp,`stroke="${C.edge}" stroke-width="${HW*2+5}"`);g+=line(rp,`stroke="${C.road}" stroke-width="${HW*2}"`);
  for(const r of t.rails)g+=railSvg(r.pts,C,r.kind);
  for(const s of t.stations)lb+=stationSvg(s,C);
  if(t.bus){const B=t.bus,d=roundPath(B.pts,14);ln+=mono?line(d,`stroke="#000" stroke-width="6" stroke-dasharray="1 11"`):line(d,`stroke="${C.bus}" stroke-width="8" stroke-opacity=".9"`);
    for(let i=1;i<B.pts.length;i++){const a=B.pts[i-1],b=B.pts[i],l=dist(a,b),n=Math.max(1,Math.round(l/125));for(let k=0;k<n;k++)ln+=arrow(lerp(a,b,(k+.5)/n),bearing(a,b),mono?13:14,mono?'#000':'#fff',`stroke="${C.bus}" stroke-width="2.500" stroke-linejoin="round"`)}
    for(const s of B.stops){dt+=busIcon(s.x,s.y,C);lb+=svgT(s.name,s.lab.x,s.lab.y,{size:s.lab.size,anchor:s.lab.anchor,bold:1,fill:C.stopInk,halo:C.halo})}}
  if(t.routes)t.routes.forEach((r,i)=>{ln+=line(roundPath(r.draw,8),`stroke="#fff" stroke-width="${mono?0:11}"`)+line(roundPath(r.draw,8),`stroke="${C.route[i]}" stroke-width="6.500" stroke-dasharray="${DASH[i]}" ${i===1?'':'stroke-linecap="butt"'}`);const L=pathLen(r.draw);const e=along(r.draw,L-2);ln+=arrow(e,e.a,16,C.route[i],'stroke="#fff" stroke-width="1.5"');
    const q=r.tag;lb+=`<circle cx="${q.x}" cy="${q.y}" r="17" fill="${mono?'#fff':C.route[i]}" stroke="${mono?'#000':'#fff'}" stroke-width="2.500"/><text x="${q.x}" y="${q.y+8}" font-size="23" font-weight="700" text-anchor="middle" fill="${mono?'#000':'#fff'}">${TAG[i]}</text>`});
  for(const f of t.facs){if(f.area)lb+=svgT(f.name,f.area.lab.x,f.area.lab.y,{size:LS,anchor:'middle',fill:C.ink,halo:C.park});
    else if(f.home){dt+=houseIcon(f.x,f.y,C);lb+=svgT(f.name,f.lab.x,f.lab.y,{size:LS,anchor:f.lab.anchor,bold:1,fill:C.ink,halo:C.halo})}
    else if(f.icon)dt+=(mono?'':`<circle cx="${f.x}" cy="${f.y}" r="23" fill="#fffdf7" fill-opacity=".85"/>`)+symSvg(f.icon,f.x,f.y,C);
    else{dt+=`<circle cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" r="9" fill="${C.ink}" stroke="${C.halo}" stroke-width="2.500"/>`;lb+=svgT(f.name,f.lab.x,f.lab.y,{size:f.lab.size,anchor:f.lab.anchor,fill:C.ink,halo:C.halo})}}
  for(const f of t.fields||[])dt+=symSvg(f.k,f.x,f.y,C,.95);
  for(const m of t.times||[])lb+=`<circle cx="${m.x}" cy="${m.y}" r="21" fill="#fff" stroke="${C.ink}" stroke-width="3"/><text x="${m.x}" y="${m.y+9}" font-size="26" font-weight="700" text-anchor="middle" fill="${C.ink}">${m.v}</text>`;
  for(const a of t.updn||[])lb+=arrow(a,a.a,17,C.tram)+svgT(a.t,a.lx,a.ly,{size:25,anchor:'middle',bold:1,fill:mono?'#000':'#7a3510',halo:C.halo});
  if(t.river&&t.river.lab)lb+=svgT(t.river.name,t.river.lab.x,t.river.lab.y,{size:LS,anchor:'middle',fill:mono?'#000':'#0b4a86',halo:C.water});
  if(t.north)lb+=northMark(t.north,C);
  const s=stripSvg(t,C,t.H);
  const cl=x=>`<svg x="0" y="0" width="${t.W}" height="${t.H}" overflow="hidden">${x}</svg>`;
  return{W:t.W,H:t.H+s.h,base:cl(g),lines:ln,dots:dt,labels:lb+`<rect x="1.500" y="1.500" width="${t.W-3}" height="${t.H-3}" fill="none" stroke="${C.ink}" stroke-width="3"/>`,strip:s.svg}}
// 空いている所に、小さな家なみを描く
function decorate(t){t.decor=[];for(let i=0;i<420&&t.decor.length<75;i++){const w=26+rnd(26),h=22+rnd(20),x=rnd(t.W-w),y=rnd(t.H-h),b={x0:x,y0:y,x1:x+w,y1:y+h};if(blocked(t,b,3)||t.decor.some(d=>hitBB(grow(b,6),d)))continue;t.decor.push(b)}
  for(const a of t.areas){a.trees=[];for(let i=0;i<60&&a.trees.length<11;i++){const q={x:Math.round(a.c.x+(RNG()-.5)*a.w),y:Math.round(a.c.y+(RNG()-.5)*a.h),r:9+rnd(4)};if(inPoly(q,a.poly)&&distToPath(a.poly,q)>12&&!a.trees.some(z=>dist(z,q)<24)&&!hitBB({x0:q.x-12,x1:q.x+12,y0:q.y-12,y1:q.y+12},a.lab.box)&&!(a.pond&&dist(q,{x:a.c.x,y:a.c.y-20})<66))a.trees.push(q)}}}
