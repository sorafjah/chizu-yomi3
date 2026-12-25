// 保存・効果音・読み上げ
const store={get(k,d){try{const v=localStorage.getItem('chizu3_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('chizu3_'+k,JSON.stringify(v))}catch(e){}}};
const cfg=Object.assign({level:1,sound:true,voice:true,tools:true,hint:true},store.get('cfg',{}));
let ac=null;
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}return ac}
const SFX={tone(f,t,d,v=.06,type='sine'){if(!cfg.sound||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}catch(e){}},
  tap(){this.tone(620,0,.08,.03)},good(){this.tone(523,0,.28);this.tone(659,.1,.28);this.tone(784,.2,.5)},soft(){this.tone(440,0,.3,.04);this.tone(494,.15,.35,.04)}};
// ぴよよみあげ（同じサイトの /tts/）の「おねえさん」の声。使えないときは、端末の日本語の声で読む
const Voice={w:null,state:'none',id:0,wait:new Map(),node:null,ja:null,run:0,subs:[],late:0,
  init(){const p=()=>{try{const v=speechSynthesis.getVoices();this.ja=v.find(x=>x.lang==='ja-JP'&&x.localService)||v.find(x=>/^ja/.test(x.lang))||null}catch(e){}};p();try{speechSynthesis.addEventListener('voiceschanged',p)}catch(e){}},
  load(){if(this.state!=='none')return;this.state='loading';
    try{const base=new URL('/tts/',location.href);if(!/^http/.test(base.protocol)||!/github\.io$/.test(base.hostname))throw 0;
      const w=this.w=new Worker(new URL('assets/tts.worker.js',base),{type:'module'});
      w.onmessage=({data:m})=>{if(m.type==='ready'){this.state='ready';this.tell()}else if(m.type==='init-error'){this.state='error';this.fail()}else if(m.type==='audio'){this.wait.get(m.id)?.(m);this.wait.delete(m.id)}else if(m.type==='speak-error'){this.wait.get(m.id)?.(null);this.wait.delete(m.id)}};
      w.onerror=()=>{this.state='error';this.fail()};
      w.postMessage({type:'init',model:{url:new URL('models/chibi-tts-oneesan-int4.gguf',base).href,sha256:'b7e62f7cca89b875d5cdd4d6bb6bb857cc5bbb11abed5bf267f8f3b594f136f2'}});
    }catch(e){this.state='error';this.fail()}},
  tell(){const L=this.subs;this.subs=[];L.forEach(f=>f())},
  up(){return new Promise(r=>{if(this.state!=='loading'||this.late)return r();const t=setTimeout(()=>{this.late=1;r()},15000);this.subs.push(()=>{clearTimeout(t);r()});toast('{声|こえ}を{準備|じゅんび}しています。{少|すこ}し{待|ま}ってね。')})},
  fail(){this.tell();for(const f of this.wait.values())f(null);this.wait.clear()},
  make(text){return new Promise(r=>{const id=++this.id;this.wait.set(id,r);try{this.w.postMessage({type:'speak',id,text,voice:'oneesan',speed:.95})}catch(e){this.wait.delete(id);r(null)}})},
  dev(text){return new Promise(r=>{let done=0;const end=()=>{if(!done){done=1;clearTimeout(to);r()}};const to=setTimeout(end,2500+text.length*330);try{const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=.9;if(this.ja)u.voice=this.ja;u.onend=end;u.onerror=end;this._u=u;speechSynthesis.speak(u)}catch(e){end()}})},
  play(m){return new Promise(r=>{try{const b=ac.createBuffer(1,m.audio.length,m.sampleRate);b.copyToChannel(m.audio,0);const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.onended=()=>r();this.node=s;s.start()}catch(e){r()}})},
  stop(){this.run++;this.on=false;try{speechSynthesis.cancel()}catch(e){}if(this.node){try{this.node.onended=null;this.node.stop()}catch(e){}this.node=null}},
  // タップの中で呼ぶ。iPadで音が出るように、最初に無音を出しておく
  async read(texts){if(this.on){this.stop();return}this.stop();audio();try{speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}this.load();const me=++this.run;this.on=true;await this.up();if(me!==this.run)return;
    for(const t of texts){if(me!==this.run)return;const m=this.state==='ready'?await this.make(t):null;if(me!==this.run)return;if(m)await this.play(m);else await this.dev(t)}if(me===this.run)this.on=false}};
Voice.init();
