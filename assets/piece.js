(function(){
  "use strict";
  var BEATS = [
    {bg:'/rooms/08/shots/s01.webp', pos:'high', t:'في كلِّ بيتٍ غرفةٌ لا تُغلق.'},
    {bg:'/rooms/08/shots/s02.webp', pos:'high', ph:'/assets/thumbs/14.jpg', side:'r', t:'تركتُ كرسيًّا… فبقيَ ينتظر.'},
    {bg:'/rooms/08/shots/s03.webp', pos:'low',  ph:'/assets/thumbs/12.jpg', side:'l', t:'ونسيتُ فنجانًا على الطاولة حتى برد.'},
    {bg:'/rooms/08/shots/s04.webp', pos:'high', ph:'/assets/thumbs/18.jpg', side:'r', t:'مرَّ اسمٌ على الشاشة ثانية، ثمّ عاد كلُّ شيءٍ إلى صمته.'},
    {bg:'/rooms/08/shots/s10.webp', pos:'low',  ph:'/assets/thumbs/19.jpg', side:'l', t:'الليلُ قطارٌ لا يتوقّف، وأنا أعدُّ المدنَ التي لم أنزل فيها.'},
    {bg:'/rooms/08/shots/s11.webp', pos:'high', ph:'/assets/thumbs/11.jpg', side:'r', t:'المرايا تلمّ نفسها إن تركتَها… وأنا لم أتعلَّم.'},
    {bg:'/rooms/08/shots/s17b.webp',pos:'low',  ph:'/assets/thumbs/26.jpg', side:'l', t:'كلُّ شقٍّ يحكي الطريقَ الذي سلكه، ولا واحدٌ منها يعود بي.'},
    {bg:'/rooms/08/shots/s18.webp', pos:'high', ph:'/assets/thumbs/16.jpg', side:'r', t:'المطرُ لا يسأل عن أحد؛ ينزل، ويغسل الشارع، ويمضي.'},
    {bg:'/rooms/08/shots/s05.webp', pos:'low',  ph:'/assets/thumbs/27.jpg', side:'l', t:'ورقةٌ بخطِّ يدٍ على الثلاجة، ما زالت تُقرأ كلَّ صباح.'},
    {bg:'/rooms/08/shots/s07.webp', pos:'high', ph:'/assets/thumbs/25.jpg', side:'r', t:'ظلّي يعرف شكلَ الغرفة أكثرَ منّي.'},
    {bg:'/rooms/08/shots/s16.webp', pos:'low',  t:'ثمّ غابت الشمس، ولم تسأل.'},
    {bg:'/rooms/08/adult.webp',     pos:'high', t:'خمسون وستُّ حكايةٍ كانت متفرّقة، في أماكنَ بعيدة.'},
    {bg:'/rooms/08/shots/s13.webp', pos:'low',  ph:'/assets/thumbs/33.jpg', side:'l', t:'جمعتُها في مكانٍ واحد، لا ليقرأها أحد… بل تبقى.'},
    {bg:'/rooms/08/shots/s19b.webp',pos:'high', t:'بعضُ الحزنِ لا يُقال؛ يُترَك بابًا مفتوحًا.'},
    {bg:'/rooms/08/child.webp',     pos:'small',t:'وكلُّ ما بقيَ منّي هناك… ما زال صغيرًا.'},
    {bg:'/rooms/08/shots/s12.webp', pos:'high', t:'وفي الآخر، لم يبقَ إلا الضوء.'}
  ];

  var flow = document.getElementById('flow');
  var html = BEATS.map(function(b, i){
    return '<section class="beat '+b.pos+'" data-i="'+i+'">'+
      '<div class="bg'+(b.ph?' soft':'')+'" style="background-image:url(\''+(b.ph||b.bg)+'\')"></div>'+
      '<div class="veil"></div>'+(b.ph?'<img class="ph '+b.side+'" src="'+b.ph+'" alt="" loading="lazy">':'')+
      '<p class="line">'+b.t+'</p></section>';
  }).join('');
  html += '<section class="end"><div><h1>غرفٌ لا تُغلق</h1>'+
    '<p>خمسون وستُّ حكاية، صورةٌ وجملة وصوت… في مشهدٍ واحد.</p>'+
    '<p class="sig">AMER KARIM</p></div></section>';
  flow.innerHTML = html;

  /* ---------- sky ---------- */
  (function sky(){
    var c=document.getElementById('sky'), x=c.getContext('2d'), st=[], W=0,H=0, dpr=Math.min(devicePixelRatio||1,2);
    function size(){ W=c.width=innerWidth*dpr; H=c.height=innerHeight*dpr; }
    function init(){ st=[]; var n=Math.round(innerWidth*innerHeight/10000);
      for(var i=0;i<n;i++) st.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.2+.25)*dpr,
        p:Math.random()*6.28,s:.4+Math.random()*1.1,a:.2+Math.random()*.55}); }
    function frame(t){ x.clearRect(0,0,W,H);
      for(var i=0;i<st.length;i++){ var s=st[i], tw=.55+.45*Math.sin(t/1000*s.s+s.p);
        x.beginPath(); x.arc(s.x,s.y,s.r,0,6.283); x.fillStyle='rgba(255,228,208,'+(s.a*tw)+')'; x.fill(); }
      requestAnimationFrame(frame); }
    size(); init(); requestAnimationFrame(frame);
    addEventListener('resize', function(){ size(); init(); });
  })();

  /* ---------- reveal ---------- */
  var beats = [].slice.call(document.querySelectorAll('.beat'));
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('in'); });
  }, {threshold:.45});
  beats.forEach(function(b){ io.observe(b); });

  /* ---------- parallax + progress + cue ---------- */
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
        if(bg) bg.style.transform = 'translate3d(0,'+(off*-26)+'px,0) scale(1.06)';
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

  /* ---------- audio ---------- */
  var snd=document.getElementById('snd'), a=null;
  snd.addEventListener('click', function(){
    if(!a){ a=new Audio('/rooms/08/8-song.mp3'); a.loop=true; a.volume=.85; }
    if(a.paused){ a.play().catch(function(){}); snd.classList.add('on'); snd.textContent='❚❚ الأغنية'; }
    else { a.pause(); snd.classList.remove('on'); snd.textContent='🔈 شغّل الأغنية'; }
  });
})();
