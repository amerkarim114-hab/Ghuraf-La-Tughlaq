(function(){
  "use strict";
  var D = window.DATA, S = D.site;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n){ return String(n).split('').map(function(c){ return /\d/.test(c)?AR[+c]:c; }).join(''); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* ---------- ordered flat list of rooms ---------- */
  var ORDER = [];
  D.chapters.forEach(function(ch){
    if(ch.movements){ ch.movements.forEach(function(mv){ mv.rooms.forEach(function(i){ ORDER.push({i:i,ch:ch,mv:mv}); }); }); }
    else { ch.rooms.forEach(function(i){ ORDER.push({i:i,ch:ch,mv:null}); }); }
  });

  /* ---------- nav ---------- */
  nav.innerHTML = D.chapters.map(function(ch){
    return '<a href="#/c/'+ch.id+'">'+esc(ch.title)+'</a>';
  }).join('');

  /* ---------- card ---------- */
  function card(i){
    var r = D.rooms[i]; if(!r) return '';
    var thumb = '/assets/thumbs/'+String(i).padStart(2,'0')+'.jpg';
    return '<a class="card" href="#/r/'+i+'" data-rev>'+
      '<div class="thumb"><span class="num">'+ar(i)+'</span><span class="mono">'+ar(i)+'</span><img loading="lazy" src="'+thumb+'" alt="" onerror="this.remove()"></div>'+
      '<div class="body"><h4>'+esc(r.ar)+'</h4><span class="en">'+esc(r.en)+'</span>'+
      '<p class="teaser">'+esc(r.teaser)+'</p><span class="go">ادخل الغرفة ←</span></div></a>';
  }

  /* ---------- home ---------- */
  function viewHome(){
    var h = '';
    h += '<section class="hero"><p class="over">'+esc(S.hero.over)+'</p>'+
         '<h1>'+esc(S.title)+'</h1><p class="sub">'+esc(S.hero.sub)+'</p>'+
         '<div class="counts"><div><b>'+ar(56)+'</b>عملًا</div><div><b>'+ar(6)+'</b>فصول</div>'+
         '<div><b>'+ar(69)+'</b>صورة</div><div><b>'+ar(11)+'</b>تسجيلًا</div></div>'+
         '<div class="cue">انزل ↓</div></section>';
    D.chapters.forEach(function(ch){
      h += '<section class="sec" id="c-'+ch.id+'">'+
        '<div class="sec-head" data-rev><span class="sec-num">'+ch.num+'</span><h2 class="sec-title">'+esc(ch.title)+'</h2>'+
        '<span class="sec-kick">'+esc(ch.kick)+'</span></div>'+
        '<p class="sec-intro" data-rev>'+esc(ch.intro)+'</p>';
      if(ch.movements){
        ch.movements.forEach(function(mv){
          h += '<div class="mv" data-rev><h3>'+esc(mv.title)+'</h3><p>'+esc(mv.intro)+'</p><span class="rule"></span></div>';
          h += '<div class="grid">'+mv.rooms.map(card).join('')+'</div>';
        });
      } else {
        h += '<div class="grid">'+ch.rooms.map(card).join('')+'</div>';
      }
      h += '</section>';
    });
    h += '<section class="sec"><p class="sec-intro" style="font-family:var(--serif);font-size:clamp(20px,3vw,30px);line-height:1.7;color:var(--ivory)" data-rev>'+esc(S.closing)+'</p></section>';
    app.innerHTML = h;
    reveal(); window.scrollTo(0,0);
  }

  /* ---------- room ---------- */
  function viewRoom(i){
    var r = D.rooms[i]; if(!r){ location.hash='#/'; return; }
    var pos = ORDER.findIndex(function(o){ return o.i == i; });
    var o = ORDER[pos] || {ch:{title:''},mv:null};
    var prev = pos>0 ? ORDER[pos-1] : null;
    var next = pos<ORDER.length-1 ? ORDER[pos+1] : null;
    var kind = r.kind==='tall'?'tall':(r.kind==='short'?'short':(r.kind==='app'?'tall':''));
    var h = '<div class="room">'+
      '<div class="room-top"><a class="back" href="#/c/'+o.ch.id+'">← '+esc(o.ch.title)+'</a>'+
      '<span class="room-chap">'+(o.mv?esc(o.mv.title):'')+'</span>'+
      '<span class="room-chap" style="margin-inline-start:auto">غرفة '+ar(i)+' من '+ar(56)+'</span></div>'+
      '<div class="room-head"><h2>'+esc(r.ar)+'</h2><div class="en">'+esc(r.en)+'</div></div>'+
      '<div class="room-frame">'+r.frame.map(function(p){ return '<p>'+esc(p)+'</p>'; }).join('')+'</div>';
    if(i==4){ h += museumBlock(); }
    else {
      h += '<div class="stage '+kind+'"><div class="stage-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>'+
           '<span class="u">/rooms/'+esc(r.slug)+'/</span></div>'+
           '<iframe src="/rooms/'+esc(r.slug)+'/" loading="lazy" allow="autoplay; fullscreen; clipboard-write" referrerpolicy="no-referrer"></iframe></div>';
    }
    h += '<div class="room-foot"><p class="thread">'+esc(r.thread)+'</p><div class="prevnext">'+
      (prev?'<a class="back" href="#/r/'+prev.i+'">→ '+esc(D.rooms[prev.i].ar)+'</a>':'')+
      (next?'<a class="nextbtn" href="#/r/'+next.i+'">اللي بعده: '+esc(D.rooms[next.i].ar)+' ←</a>':'')+
      '</div></div></div>';
    app.innerHTML = h;
    reveal(); window.scrollTo(0,0);
    if(i==4) museumInit();
  }

  /* ---------- museum ---------- */
  function museumBlock(){
    return '<div id="museum-root"><div class="gate" id="gate">'+
      '<h3>متحف لومينا حبيبة</h3><p>الكلمة مش مكتوبة في الكود. اكتبها، والمتحف يفتح هنا.</p>'+
      '<form id="gate-form"><input id="gate-pass" type="password" placeholder="كلمة السر" autocomplete="current-password" aria-label="كلمة السر">'+
      '<button type="submit" id="gate-btn">افتح المتحف</button></form><div class="err" id="gate-err"></div></div></div>';
  }
  var MK = {ss:'lumina-unlocked-v1', key:'lumina-key-v1'};
  function b64buf(b){ var s=atob(b), a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return a.buffer; }
  function derive(pass){
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits'])
      .then(function(m){ return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(b64buf(D.museum.salt)),iterations:D.museum.iter}, m, 256); })
      .then(function(bits){
        var raw=new Uint8Array(bits), s=''; for(var i=0;i<raw.length;i++) s+=String.fromCharCode(raw[i]);
        MK.keyB64 = btoa(s);
        return crypto.subtle.importKey('raw', bits, {name:'AES-GCM'}, false, ['decrypt']);
      });
  }
  function dec(key, buf){ return crypto.subtle.decrypt({name:'AES-GCM', iv:new Uint8Array(buf,0,12)}, key, buf.slice(12)); }
  function keyFromB64(b){
    var s=atob(b), a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i);
    return crypto.subtle.importKey('raw', a.buffer, {name:'AES-GCM'}, false, ['decrypt']);
  }
  var MFEST=null, MKEY=null, MTRACKS=[], cache={};
  function assetUrl(path){
    if(cache[path]) return cache[path];
    cache[path] = fetch('/museum/'+path+'.enc', {cache:'force-cache'}).then(function(r){ return r.arrayBuffer(); })
      .then(function(buf){ return dec(MKEY, buf); })
      .then(function(plain){
        var t = /\.(mp4)$/i.test(path)?'video/mp4':(/\.(ogg|opus|m4a|mp3)$/i.test(path)?'audio/mpeg':'image/jpeg');
        return URL.createObjectURL(new Blob([plain], {type:t}));
      });
    return cache[path];
  }
  function museumInit(){
    var form=document.getElementById('gate-form'), input=document.getElementById('gate-pass'), err=document.getElementById('gate-err');
    var mf=null; try{ mf=sessionStorage.getItem(MK.ss); }catch(e){}
    var kb=null; try{ kb=sessionStorage.getItem(MK.key); }catch(e){}
    if(mf && kb){ keyFromB64(kb).then(function(k){ MKEY=k; paintMuseum(JSON.parse(mf)); }); return; }
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault(); var pass=input.value.trim(); if(!pass) return;
      var btn=document.getElementById('gate-btn'); btn.disabled=true; btn.textContent='بيفتح…'; err.textContent='';
      fetch('/museum/content.json.enc', {cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function(buf){ return derive(pass).then(function(k){ return dec(k, buf).then(function(p){ return {k:k, t:new TextDecoder().decode(p)}; }); }); })
        .then(function(res){
          try{ sessionStorage.setItem(MK.ss, res.t); sessionStorage.setItem(MK.key, MK.keyB64); }catch(e){}
          MKEY=res.k; paintMuseum(JSON.parse(res.t));
        })
        .catch(function(){ btn.disabled=false; btn.textContent='افتح المتحف'; err.textContent='الكلمة مش مظبوطة. جرّب تاني.'; input.select(); });
    });
  }
  function paintMuseum(m){
    MFEST=m;
    var root=document.getElementById('museum-root'); if(!root) return;
    var imgs=m.images||[], tr=m.tracks||[], tl=m.timelineStages||[], srcs=m.conversationSources||[];
    var albums={}, order=[];
    imgs.forEach(function(im){ var a=im.albumTitle||im.album||'ألبوم'; if(!albums[a]){albums[a]=[];order.push(a);} albums[a].push(im); });
    var h='<div class="stats"><div class="stat"><b>'+ar(imgs.length)+'</b><span>صورة</span></div>'+
      '<div class="stat"><b>'+ar(tr.length)+'</b><span>تسجيل</span></div>'+
      '<div class="stat"><b>'+ar(srcs.length)+'</b><span>محادثة</span></div>'+
      '<div class="stat"><b>'+ar((m.conversationMessages||[]).length)+'</b><span>رسالة</span></div></div>';
    if(tr.length){
      h+='<div class="album"><h3>التسجيلات</h3><div class="n">'+ar(tr.length)+' تسجيلًا · دوس على أي واحد يشتغل في المشغّل تحت</div><div class="tracks" id="tracks">';
      tr.forEach(function(t,k){
        h+='<button class="track" data-track="'+k+'"><span class="i">'+ar(k+1)+'</span><span class="t">'+esc(t.title||('تسجيل '+ar(k+1)))+'</span><span class="a">'+esc(t.artist||'')+'</span></button>';
      });
      h+='</div></div>';
    }
    if(tl.length){
      h+='<div class="album"><h3>الخط الزمني</h3><div class="n">'+ar(tl.length)+' محطات</div><div class="timeline">';
      tl.forEach(function(s){ h+='<div class="tl"><b>'+esc(s.ar||s.en||'')+'</b><span>'+esc(s.en||'')+'</span></div>'; });
      h+='</div></div>';
    }
    order.forEach(function(a){
      h+='<div class="album"><h3>'+esc(a)+'</h3><div class="n">'+ar(albums[a].length)+' صورة</div><div class="gal">';
      albums[a].forEach(function(im,k){
        h+='<figure><img data-asset="'+esc(im.src)+'" alt="'+esc(im.alt||im.title||'')+'" loading="lazy"></figure>';
      });
      h+='</div></div>';
    });
    h+='<div class="album"><h3>الأرشيف الكامل</h3><p class="sec-intro" style="margin:10px 0 0">النسخة القديمة بكامل المحادثات والبحث والقاعات: <a href="/museum/" style="color:var(--gold);text-decoration:underline">افتح المتحف الكامل</a> — نفس الكلمة بتفتحه.</p></div>';
    root.innerHTML=h;
    MTRACKS = tr.map(function(t){ return {title:t.title||'تسجيل', sub:t.artist||'متحف لومينا حبيبة', path:t.src}; });
    // lazy decrypt images
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(!e.isIntersecting) return; var img=e.target; io.unobserve(img);
        assetUrl(img.getAttribute('data-asset')).then(function(u){ img.src=u; }).catch(function(){}); });
    },{rootMargin:'400px'});
    root.querySelectorAll('img[data-asset]').forEach(function(im){ io.observe(im); });
    root.querySelectorAll('.track').forEach(function(b){
      b.addEventListener('click', function(){ playTrack(+b.getAttribute('data-track')); });
    });
    reveal();
  }

  /* ---------- player ---------- */
  var PL={audio:new Audio(), list:[], idx:-1, el:document.getElementById('player')};
  PL.audio.addEventListener('timeupdate', function(){
    var p = PL.audio.duration? (PL.audio.currentTime/PL.audio.duration*100):0;
    document.getElementById('pl-progress').style.width = p+'%';
  });
  PL.audio.addEventListener('ended', function(){ nextTrack(); });
  function setBar(title, sub){
    document.getElementById('pl-title').textContent=title||'—';
    document.getElementById('pl-sub').textContent=sub||'';
    PL.el.hidden=false;
  }
  function playTrack(k){
    if(!MTRACKS.length) return;
    PL.list=MTRACKS; PL.idx=k;
    var t=PL.list[k];
    setBar(t.title, t.sub);
    assetUrl(t.path).then(function(u){ PL.audio.src=u; PL.audio.play().catch(function(){}); setBtn(true); }).catch(function(){});
  }
  function nextTrack(){ if(!PL.list.length) return; playTrack((PL.idx+1)%PL.list.length); }
  function setBtn(playing){ document.getElementById('pl-toggle').textContent = playing?'❚❚':'▶'; }
  document.getElementById('pl-toggle').addEventListener('click', function(){
    if(PL.audio.paused){ PL.audio.play().catch(function(){}); setBtn(true); } else { PL.audio.pause(); setBtn(false); }
  });
  document.getElementById('pl-next').addEventListener('click', nextTrack);

  /* ---------- dust ---------- */
  (function dust(){
    var c=document.getElementById('dust'), x=c.getContext('2d'), pts=[], W=0,H=0, raf=0;
    function size(){ W=c.width=innerWidth*devicePixelRatio; H=c.height=innerHeight*devicePixelRatio; }
    function init(){ pts=[]; var n=Math.min(90, Math.round(innerWidth/16)); for(var i=0;i<n;i++){ pts.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.6+.4)*devicePixelRatio,vx:(Math.random()-.5)*.12*devicePixelRatio,vy:(-Math.random()*.18-.04)*devicePixelRatio,a:Math.random()*.5+.12}); } }
    function frame(){
      x.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){ var p=pts[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.y<-10) { p.y=H+10; p.x=Math.random()*W; }
        if(p.x<-10) p.x=W+10; if(p.x>W+10) p.x=-10;
        x.beginPath(); x.arc(p.x,p.y,p.r,0,6.284); x.fillStyle='rgba(232,183,92,'+p.a+')'; x.fill(); }
      raf=requestAnimationFrame(frame);
    }
    size(); init(); frame();
    addEventListener('resize', function(){ size(); init(); });
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ cancelAnimationFrame(raf); x.clearRect(0,0,W,H); }
  })();

  /* ---------- reveal ---------- */
  var rio = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); rio.unobserve(e.target); } }); }, {rootMargin:'-40px'});
  function reveal(){ document.querySelectorAll('[data-rev]').forEach(function(n){ rio.observe(n); }); }

  /* ---------- router ---------- */
  function route(){
    var h=location.hash.replace(/^#\/?/,'');
    var m;
    if((m=h.match(/^r\/(\d+)/))){ viewRoom(+m[1]); }
    else if((m=h.match(/^c\/([a-z]+)/))){
      var ch=D.chapters.find(function(c){return c.id===m[1];});
      if(ch){ viewHome(); setTimeout(function(){ var el=document.getElementById('c-'+ch.id); if(el) el.scrollIntoView({behavior:'smooth'}); },60); }
      else viewHome();
    }
    else if(h==='museum'){ viewRoom(4); }
    else { viewHome(); }
    document.querySelectorAll('.nav a').forEach(function(a){ a.classList.toggle('on', h.indexOf('c/')===0 && a.getAttribute('href').indexOf(h.slice(2))>-1); });
  }
  addEventListener('hashchange', route);
  route();
})();
