/* the poem told as a living story: one scene after another, verse inside the scene */
(()=>{
const P=window.POEM;if(!P)return;
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');

const SHOTS={1:'s01',2:'s02',3:'s03',4:'s04',5:'s05',6:'s06',7:'s07',8:'s08b',9:'s04n',10:'s10',
 11:'s11',12:'s12',13:'s13',14:'s14',15:'s15',16:'s16',17:'s17b',18:'s18',19:'s19b'};
// where the verse sits in the frame: c centre, t high (sky), b low (water/ground)
const POS={1:'b',2:'b',3:'t',4:'t',5:'t',6:'b',7:'c',8:'b',9:'b',10:'c',
 11:'c',12:'b',13:'t',14:'t',15:'b',16:'b',17:'b',18:'c',19:'b'};
// his own photographs, each one whole, dissolving into the scene where it belongs
const PH={
 1:{s:'p5',w:70,l:0,t:3,o:1},
 2:{s:'p2',w:64,r:0,t:3,o:1},
 3:{s:'p3',w:56,r:2,t:44,o:1},
 4:{s:'p4',w:88,l:6,t:30,o:1},
 9:{s:'p1',w:68,l:2,t:2,o:1},
 13:{s:'p7',w:62,l:0,t:42,o:1},
 16:{s:'p6',w:62,r:2,t:2,o:1},
 18:{s:'p9',w:46,r:5,t:1,o:1},
 19:{s:'p8',w:74,l:0,t:8,o:1}
};

function tokens(t){
 let wi=0;
 const src=esc(t).replace(/\*([^*]+)\*/g,'\u0001$1\u0002');
 let inEm=false;
 return src.split(/\s+/).filter(Boolean).map(w=>{
  const open=w.indexOf('\u0001')>-1, close=w.indexOf('\u0002')>-1;
  const was=inEm; if(open)inEm=true; if(close)inEm=false;
  const txt=w.replace(/[\u0001\u0002]/g,'');
  return '<span class="w" style="--i:'+wi+++'">'+((was||open)?'<em>'+txt+'</em>':txt)+'</span>';
 }).join(' ');
}

const verses=P.verses||[];
let h='';
verses.forEach(v=>{
 const s=SHOTS[v.n]||'s01',pos=POS[v.n]||'c',ph=PH[v.n];
 h+='<section class="beat '+pos+'" data-n="'+v.n+'" id="b'+v.n+'">';
 h+='<div class="bg"><img class="shot" src="shots/'+s+'.webp" alt="" decoding="async"><div class="grd"></div></div>';
 if(ph){
  let st='',cls='photo';
  if(ph.full){cls+=' full'}
  else{st='width:'+ph.w+'vw;top:'+ph.t+'svh;--o:'+ph.o;
   if(ph.l!=null)st+=';left:'+ph.l+'vw'; if(ph.r!=null)st+=';right:'+ph.r+'vw';}
  h+='<div class="'+cls+'" style="'+st+'"><img src="photos/'+ph.s+'.webp" alt="" decoding="async"></div>';
 }
 h+='<div class="line"><p class="ln">'+tokens(v.a)+'</p><p class="ln b">'+tokens(v.b)+'</p></div>';
 h+='</section>';
});
h+='<section id="coda"><div class="bg"><img class="shot" src="shots/s19.webp" alt="" decoding="async"><div class="grd d"></div></div>'+
   '<p class="fin">كبرنا…<br>وبقي المساءُ<br>يتذكّر صغيرًا ضحك مرّةً هنا</p>'+
   '<button type="button" id="back">ارجع إلى اللحظة ↑</button></section>';
$('story').innerHTML=h;

// ---------- scroll ----------
const beats=[...document.querySelectorAll('.beat')];
const coda=$('coda');
const prog=document.querySelector('#prog b');
const cue=$('cue');
let active=null;
function onScroll(){
 const H=innerHeight,y=scrollY;
 for(const b of beats.concat(coda?[coda]:[])){
  const r=b.getBoundingClientRect();
  const on=r.top<H*.58&&r.bottom>H*.42;
  if(on!==b.classList.contains('on')){
   b.classList.toggle('on',on);
   if(on&&b.classList.contains('beat'))enter(b);
  }
 }
 const tot=document.documentElement.scrollHeight-H;
 if(prog)prog.style.width=(Math.max(0,Math.min(1,y/tot))*100)+'%';
 if(cue){cue.style.opacity=y<10?.85:0;cue.style.pointerEvents=y<10?'':'none'}
}
let tick=0;
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;onScroll()})},{passive:true});
addEventListener('resize',onScroll);
onScroll();
if(cue)cue.onclick=()=>$('story').scrollIntoView({behavior:'smooth'});
if($('back'))$('back').onclick=()=>scrollTo({top:0,behavior:'smooth'});

// ---------- the score ----------
const au=$('song'),sb=$('snd');
let actx=null,ana=null,buf=null,lvl=0,avg=0,lastOn=0,music=false;
function hook(){
 if(actx||!au)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  actx=new AC();
  const src=actx.createMediaElementSource(au);
  ana=actx.createAnalyser();ana.fftSize=1024;ana.smoothingTimeConstant=.78;
  src.connect(ana);ana.connect(actx.destination);
  buf=new Uint8Array(ana.frequencyBinCount);
 }catch(e){ana=null}
}
if(sb)sb.addEventListener('click',()=>{
 hook();
 if(actx&&actx.state==='suspended')actx.resume();
 setTimeout(()=>{
  const on=au&&!au.paused;
  if(on!==music){music=on;document.body.classList.toggle('scored',music);if(music)resetWords()}
 },260);
});

if(au)au.addEventListener('ended',()=>{document.body.classList.remove('scored');music=false;document.querySelectorAll('.w').forEach(w=>w.classList.add('show'))});
// words: normally they arrive with css; on music they arrive on the sound
let queue=[],lastRev=0;
function resetWords(){
 queue=[];
 const b=document.querySelector('.beat.on');if(!b)return;
 b.querySelectorAll('.w').forEach(w=>w.classList.remove('show'));
 queue=[...b.querySelectorAll('.w')];
 lastRev=0;
}
let enterT=0;
function enter(b){
 enterT=performance.now();
 if(music)resetWords();
}
function loop(ms){
 const playing=!!(ana&&au&&!au.paused);
 let onset=false;
 if(playing){
  ana.getByteFrequencyData(buf);
  let s=0;for(let i=0;i<buf.length;i++)s+=buf[i];
  const r=s/buf.length/255;
  lvl+=(r-lvl)*.25; avg+=(r-avg)*.01;
  onset=r>.05&&r>avg*1.3&&ms-lastOn>240;
  if(onset)lastOn=ms;
  document.documentElement.style.setProperty('--lvl',lvl.toFixed(3));
 }
 if(music&&queue.length){
  const due=playing?(onset||ms-lastRev>420||ms-enterT>1300):(ms-lastRev>240);
  if(due){const w=queue.shift();if(w)w.classList.add('show');lastRev=ms}
 }
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
