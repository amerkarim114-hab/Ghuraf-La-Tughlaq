(function(){
  "use strict";
  /* one continuous piece: only his own photographs, no names, no song, no links */
  var BEATS = [
    {bg:'/media/s01.webp',  pos:'high', t:'في كلِّ بيتٍ غرفةٌ لا تُغلق.'},
    {bg:'/media/s10.webp',  pos:'high', t:'تركتُ كرسيًّا. لم يعُد أحدٌ يجلس عليه.'},
    {bg:'/media/s02.webp',  pos:'low',  t:'الفنجان برد. لم أشربه.'},
    {bg:'/media/s04.webp',  pos:'high', t:'مرَّ اسمٌ على الشاشة ثانية، ثمّ عاد كلُّ شيءٍ إلى صمته.'},
    {bg:'/media/s19.webp',  pos:'low',  t:'الليلُ قطارٌ لا يتوقّف. لا أنزل.'},
    {bg:'/media/s11.webp',  pos:'high', t:'المرايا لم تلمّ نفسها.'},
    {bg:'/media/s17b.webp', pos:'low',  t:'كلُّ شقٍّ يحكي طريقًا لا يعود بي.'},
    {bg:'/media/s18.webp',  pos:'high', t:'المطر لا يسأل. ينزل، ويغسل الشارع، ويمضي.'},
    {bg:'/media/s05.webp',  pos:'low',  t:'ورقةٌ على الثلاجة. الحبر جفّ.'},
    {bg:'/media/s07.webp',  pos:'high', t:'ظلّي يعرف شكلَ الغرفة أكثرَ منّي.'},
    {bg:'/media/s16.webp',  pos:'low',  t:'ثمّ غابت الشمس. لم تسأل.'},
    {bg:'/media/s13.webp',  pos:'high', ph:'/media/adult.webp', side:'r', t:'خمسون وستُّ حكاية. لم يقرأها أحد.'},
    {bg:'/media/s08b.webp', pos:'low',  t:'جمعتُها في مكانٍ واحد. ليس لتُقرأ. لتبقى.'},
    {bg:'/media/s19b.webp', pos:'high', t:'بعضُ الحزن لا يُقال. يُترَك بابًا مفتوحًا.'},
    {bg:'/media/s04n.webp', pos:'small',ph:'/media/child.webp', side:'l', t:'وكلُّ ما بقيَ منّي هناك… صغير.'},
    {bg:'/media/s12.webp',  pos:'high', t:'وفي الآخر، لم يبقَ إلا الضوء.'}
  ];

  var flow = document.getElementById('flow');
  var html = BEATS.map(function(b){
    return '<section class="beat '+b.pos+'">'+
      '<div class="bg'+(b.ph?' soft':'')+'" style="background-image:url(\''+(b.ph||b.bg)+'\')"></div>'+
      '<div class="veil"></div>'+
      (b.ph?'<img class="ph '+b.side+'" src="'+b.ph+'" alt="" loading="lazy">':'')+
      '<p class="line">'+b.t+'</p></section>';
  }).join('');
  html += '<section class="end"><div><h1>غرفٌ لا تُغلق</h1>'+
    '<p>لا شيء هنا ينتظر أحدًا.</p>'+
    '<p class="sig">AMER KARIM</p></div></section>';
  flow.innerHTML = html;

  /* ---------- sky ---------- */
  (function sky(){
    var c=document.getElementById('sky'), x=c.getContext('2d'), st=[], W=0,H=0, dpr=Math.min(devicePixelRatio||1,2);
    function size(){ W=c.width=innerWidth*dpr; H=c.height=innerHeight*dpr; }
    function init(){ st=[]; var n=Math.round(innerWidth*innerHeight/14000);
      for(var i=0;i<n;i++) st.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.1+.2)*dpr,
        p:Math.random()*6.28,s:.3+Math.random()*.9,a:.12+Math.random()*.35}); }
    function frame(t){ x.clearRect(0,0,W,H);
      for(var i=0;i<st.length;i++){ var s=st[i], tw=.6+.4*Math.sin(t/1200*s.s+s.p);
        x.beginPath(); x.arc(s.x,s.y,s.r,0,6.283); x.fillStyle='rgba(226,224,220,'+(s.a*tw)+')'; x.fill(); }
      requestAnimationFrame(frame); }
    size(); init(); requestAnimationFrame(frame);
    addEventListener('resize', function(){ size(); init(); });
  })();

  /* ---------- reveal ---------- */
  var beats = [].slice.call(document.querySelectorAll('.beat'));
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('in'); });
  }, {threshold:.42});
  beats.forEach(function(b){ io.observe(b); });

  /* ---------- parallax + progress ---------- */
  var bar = document.getElementById('progbar'), cue = document.getElementById('cue'), ticking=false;
  function onScroll(){
    if(ticking) return; ticking=true;
    requestAnimationFrame(function(){
      var vh = innerHeight;
      beats.forEach(function(b){
        var r = b.getBoundingClientRect();
        if(r.bottom < -200 || r.top > vh+200) return;
        var off = (r.top + r.height/2 - vh/2) / vh;
        var bg = b.querySelector('.bg');
        if(bg) bg.style.transform = 'translate3d(0,'+(off*-22)+'px,0) scale(1.1)';
      });
      var max = document.documentElement.scrollHeight - vh;
      bar.style.width = (max>0 ? (scrollY/max*100) : 0)+'%';
      if(cue) cue.style.opacity = scrollY>120 ? '0' : '1';
      ticking=false;
    });
  }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  onScroll();
})();
