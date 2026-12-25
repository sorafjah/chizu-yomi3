// 文字とふりがな。{漢字|かんじ} と書くと、画面でも地図の中でもふりがなが付く。
const FW_C=' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわゐゑをんゔゕゖァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヰヱヲンヴヵヶヷヸヹヺ・ー、。「」（）～〜○◯',FW_W='33334792809989294949508431483150766376767676767676763131848484779876778084706684824254756098828674897671708474988072755050505031506571647169506770323863339470687171455947705888606158524452509198909984918693919899999899859596998997989985919598979994999899969990989997989498989798999999999998999998999998999999999994989898958997899884969288969895899998989894979488878983798692858885929498969987979498899696998995939893978996889794998592989499768494928792839699998897969098989396969699999288909295859384968291938498879485949495909197838699999998509660605050505099999999';
const FW={};[...FW_C].forEach((c,i)=>FW[c]=(+FW_W.substr(i*2,2)+1)/100);
function parseR(s){const o=[],re=/\{([^|}]+)\|([^}]+)\}/g;let l=0,m;while((m=re.exec(s))){if(m.index>l)o.push({b:s.slice(l,m.index)});o.push({b:m[1],r:m[2]});l=re.lastIndex}if(l<s.length)o.push({b:s.slice(l)});return o}
const plain=s=>parseR(s).map(g=>g.b).join('');
const kana=s=>parseR(s).map(g=>g.r||g.b).join('');
function rb(s){return s.replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>')}
function tw(str,size){let w=0;for(const c of str)w+=FW[c]||1;return w*size}
const RS=.52; // ふりがなの大きさ（本文にたいして）
function textW(s,size){let w=0;for(const g of parseR(s))w+=Math.max(tw(g.b,size),g.r?tw(g.r,size*RS):0);return w}
// 地図の中の文字。x,y は文字の下の線の位置
function svgT(s,x,y,o={}){const z=o.size||27,W=textW(s,z),st=(o.bold?' font-weight="700"':'')+(o.fill?` fill="${o.fill}"`:'')+(o.halo===0?'':` stroke="${o.halo||'#fff'}" stroke-width="${z*.2}" paint-order="stroke" stroke-linejoin="round"`);
  let cx=o.anchor==='middle'?x-W/2:o.anchor==='end'?x-W:x,h='';
  for(const g of parseR(s)){const w=Math.max(tw(g.b,z),g.r?tw(g.r,z*RS):0),m=(cx+w/2).toFixed(1);
    h+=`<text x="${m}" y="${y.toFixed(1)}" font-size="${z}" text-anchor="middle"${st}>${g.b}</text>`;
    if(g.r)h+=`<text x="${m}" y="${(y-z*.93).toFixed(1)}" font-size="${(z*RS).toFixed(1)}" text-anchor="middle"${st}>${g.r}</text>`;cx+=w}
  return h}
// 文字が入る四角
function textBox(s,x,y,o={}){const z=o.size||27,W=textW(s,z),x0=o.anchor==='middle'?x-W/2:o.anchor==='end'?x-W:x;return{x0,x1:x0+W,y0:y-z*(/\{/.test(s)?1.42:.9),y1:y+z*.16}}
