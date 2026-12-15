(function(){
  "use strict";
  var D = window.DATA, S = D.site;
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n){ return String(n).split('').map(function(c){ return /\d/.test(c)?AR[+c]:c; }).join(''); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* ---------- ordered rooms ---------- */
  var ORDER = [];
  D.chapters.forEach(function(ch){
    if(ch.movements){ ch.movements.forEach(function(mv){ mv.rooms.forEach(function(i){ ORDER.push({i:i,ch:ch,mv:mv}); }); }); }
    else { ch.rooms.forEach(function(i){ ORDER.push({i:i,ch:ch,mv:null}); }); }
  });

  nav.innerHTML = D.chapters.map(function(ch){ return '<a href="#/c/'+ch.id+'">'+esc(ch.title)+'</a>'; }).join('');

  /* ================= GATE SCENE ================= */
  var prog = 0.04, entered = false, knob=document.getElementById('knob'), fill=document.getElementById('fill'),
      track=document.getElementById('track'), verses=[].slice.call(document.querySelectorAll('.v')),
      hint=document.getElementById('hint');

  (function sky(){
    var c=document.getElementById('sky'), x=c.getContext('2d'), st=[], W=0, H=0, dpr=Math.min(devicePixelRatio||1,2);
    function size(){ W=c.width=innerWidth*dpr; H=c.height=innerHeight*dpr; }
    function init(){
      st=[]; var n=Math.round(innerWidth*innerHeight/9000);
      for(var i=0;i<n;i++) st.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.3+.25)*dpr,
        p:Math.random()*6.28,s:.4+Math.random()*1.2,a:.25+Math.random()*.6});
    }
    function frame(t){
      x.clearRect(0,0,W,H);
      for(var i=0;i<st.length;i++){
        var s=st[i], tw=.55+.45*Math.sin(t/1000*s.s+s.p);
        x.beginPath(); x.arc(s.x,s.y,s.r,0,6.283);
        x.fillStyle='rgba(255,225,205,'+(s.a*tw)+')'; x.fill();
      }
      requestAnimationFrame(frame);
    }
    size(); init(); requestAnimationFrame(frame);
    addEventListener('resize',function(){ size(); init(); });
  })();

  function paint(){
    var p=Math.max(0,Math.min(1,prog));
    fill.style.width=(p*100)+'%';
    knob.style.left=(p*100)+'%';
    track.setAttribute('aria-valuenow', Math.round(p*100));
    var adult=document.getElementById('ph-adult'), child=document.getElementById('ph-child');
    if(adult){ adult.style.transform='translateX(50%) scale('+(0.86+0.14*p)+')'; adult.style.filter='brightness('+(0.85+0.3*p)+') saturate(.9) drop-shadow(0 30px 60px rgba(0,0,0,.7))'; }
    if(child){ child.style.transform='translateX(50%) scale('+(0.66+0.2*p)+') translateY('+(-6*p)+'%)'; child.style.opacity=(0.6-0.35*p).toFixed(2); }
    verses.forEach(function(v){
      var at=parseFloat(v.getAttribute('data-at'))||0;
      var on = p>=at && p < at+0.18;
      v.classList.toggle('on', on);
    });
    if(hint) hint.style.opacity = p>0.03? '0':'1';
    if(p>=0.985) enter();
  }
  function enter(){
    if(entered) return; entered=true;
    document.body.classList.remove('gate-closed');
    document.body.classList.add('gate-open');
    document.getElementById('bar').hidden=false;
    document.getElementById('foot').hidden=false;
    renderHome();
    window.scrollTo(0,0);
  }
  function setFromEvent(e){
    var r=track.getBoundingClientRect();
    var cx=(e.touches?e.touches[0].clientX:e.clientX);
    prog=(cx-r.left)/r.width; paint();
  }
  if(track){
    var dragging=false;
    track.addEventListener('pointerdown',function(e){ dragging=true; try{ track.setPointerCapture(e.pointerId); }catch(err){} setFromEvent(e); });
    track.addEventListener('pointermove',function(e){ if(dragging) setFromEvent(e); });
    track.addEventListener('pointerup',function(){ dragging=false; });
    track.addEventListener('pointercancel',function(){ dragging=false; });
    track.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){ prog=Math.max(0,prog-.08); paint(); }
      if(e.key==='ArrowRight'){ prog=Math.min(1,prog+.08); paint(); }
      if(e.key==='Enter'){ prog=1; paint(); }
    });
    track.addEventListener('click',function(e){ setFromEvent(e); });
  }
  var snd=document.getElementById('snd'), gateAudio=null;
  if(snd) snd.addEventListener('click',function(){
    if(!gateAudio){ gateAudio=new Audio('/rooms/08/8-song.mp3'); gateAudio.loop=true; gateAudio.volume=.85; }
    if(gateAudio.paused){ gateAudio.play().catch(function(){}); snd.classList.add('on'); snd.textContent='❚❚ الأغنية'; }
    else { gateAudio.pause(); snd.classList.remove('on'); snd.textContent='🔈 شغّل الأغنية'; }
  });
  paint();

  /* ================= HOME ================= */
  function card(i){
    var r=D.rooms[i]; if(!r) return '';
    var thumb='/assets/thumbs/'+String(i).padStart(2,'0')+'.jpg';
    return '<a class="card" href="#/r/'+i+'" data-rev><div class="thumb">'+
      '<span class="num">'+ar(i)+'</span><span class="mono">'+ar(i)+'</span>'+
      '<img loading="lazy" src="'+thumb+'" alt="" onerror="this.remove()"></div>'+
      '<div class="body"><h4>'+esc(r.ar)+'</h4><span class="en">'+esc(r.en)+'</span>'+
      '<p class="teaser">'+esc(r.teaser)+'</p><span class="go">ادخل الغرفة ←</span></div></a>';
  }
  function renderHome(){
    var h='';
    D.chapters.forEach(function(ch){
      h+='<section class="sec" id="c-'+ch.id+'"><div class="sec-head" data-rev><span class="sec-num">'+ch.num+'</span>'+
        '<h2 class="sec-title">'+esc(ch.title)+'</h2><span class="sec-kick">'+esc(ch.kick)+'</span></div>'+
        '<p class="sec-intro" data-rev>'+esc(ch.intro)+'</p>';
      if(ch.movements){
        ch.movements.forEach(function(mv){
          h+='<div class="mv" data-rev><h3>'+esc(mv.title)+'</h3><p>'+esc(mv.intro)+'</p><span class="rule"></span></div>'+
             '<div class="grid">'+mv.rooms.map(card).join('')+'</div>';
        });
      } else h+='<div class="grid">'+ch.rooms.map(card).join('')+'</div>';
      h+='</section>';
    });
    h+='<section class="sec"><p class="sec-intro" style="font-family:var(--ruqaa);font-size:clamp(20px,3vw,30px);line-height:1.8;color:var(--ivory)" data-rev>'+esc(S.closing)+'</p></section>';
    app.innerHTML=h; reveal();
  }

  /* ================= ROOM ================= */
  function viewRoom(i){
    var r=D.rooms[i]; if(!r){ location.hash='#/'; return; }
    if(!entered){ document.body.classList.remove('gate-closed'); document.body.classList.add('gate-open');
      document.getElementById('bar').hidden=false; document.getElementById('foot').hidden=false; entered=true; }
    var pos=ORDER.findIndex(function(o){return o.i==i;});
    var o=ORDER[pos]||{ch:{title:''},mv:null};
    var prev=pos>0?ORDER[pos-1]:null, next=pos<ORDER.length-1?ORDER[pos+1]:null;
    var kind=r.kind==='tall'?'tall':(r.kind==='short'?'short':(r.kind==='app'?'tall':''));
    var h='<div class="room"><div class="room-top"><a class="back" href="#/c/'+o.ch.id+'">← '+esc(o.ch.title)+'</a>'+
      '<span class="room-chap">'+(o.mv?esc(o.mv.title):'')+'</span>'+
      '<span class="room-chap" style="margin-inline-start:auto">غرفة '+ar(i)+' من '+ar(56)+'</span></div>'+
      '<div class="room-head"><h2>'+esc(r.ar)+'</h2><div class="en">'+esc(r.en)+'</div></div>'+
      '<div class="room-frame">'+r.frame.map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div>';
    if(i==4){ h+=museumBlock(); }
    else{
      h+='<div class="stage-box '+kind+'"><div class="stage-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>'+
         '<span class="u">/rooms/'+esc(r.slug)+'/</span></div><iframe src="/rooms/'+esc(r.slug)+'/" loading="lazy" allow="autoplay; fullscreen; clipboard-write"></iframe></div>';
    }
    h+='<div class="room-foot"><p class="thread">'+esc(r.thread)+'</p><div>'+
      (prev?'<a class="back" href="#/r/'+prev.i+'">→ '+esc(D.rooms[prev.i].ar)+'</a> ':'')+
      (next?'<a class="nextbtn" href="#/r/'+next.i+'">اللي بعده: '+esc(D.rooms[next.i].ar)+' ←</a>':'')+
      '</div></div></div>';
    app.innerHTML=h; reveal(); window.scrollTo(0,0);
    if(i==4) museumInit();
  }

  /* ================= MUSEUM ================= */
  function museumBlock(){
    return '<div id="museum-root"><div class="gate" id="gate"><h3>متحف لومينا حبيبة</h3>'+
      '<p>الكلمة مش مكتوبة في الكود. اكتبها، والمتحف يفتح هنا.</p>'+
      '<form id="gate-form"><input id="gate-pass" type="password" placeholder="كلمة السر" autocomplete="current-password" aria-label="كلمة السر">'+
      '<button type="submit" id="gate-btn">افتح المتحف</button></form><div class="err" id="gate-err"></div></div></div>';
  }
  var MK={ss:'lumina-unlocked-v1',key:'lumina-key-v1'};
  function b64buf(b){ var s=atob(b),a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i); return a.buffer; }
  function derive(pass){
    return crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits'])
      .then(function(m){ return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(b64buf(D.museum.salt)),iterations:D.museum.iter},m,256); })
      .then(function(bits){ var raw=new Uint8Array(bits),s=''; for(var i=0;i<raw.length;i++) s+=String.fromCharCode(raw[i]);
        MK.keyB64=btoa(s); return crypto.subtle.importKey('raw',bits,{name:'AES-GCM'},false,['decrypt']); });
  }
  function dec(key,buf){ return crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(buf,0,12)},key,buf.slice(12)); }
  function keyFromB64(b){ var s=atob(b),a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i);
    return crypto.subtle.importKey('raw',a.buffer,{name:'AES-GCM'},false,['decrypt']); }
  var MKEY=null, MTRACKS=[], cache={};
  function assetUrl(path){
    if(cache[path]) return cache[path];
    cache[path]=fetch('/museum/'+path+'.enc',{cache:'force-cache'}).then(function(r){ return r.arrayBuffer(); })
      .then(function(buf){ return dec(MKEY,buf); })
      .then(function(plain){ var t=/\.(mp4)$/i.test(path)?'video/mp4':(/\.(ogg|opus|m4a|mp3)$/i.test(path)?'audio/mpeg':'image/jpeg');
        return URL.createObjectURL(new Blob([plain],{type:t})); });
    return cache[path];
  }
  function museumInit(){
    var form=document.getElementById('gate-form'), input=document.getElementById('gate-pass'), err=document.getElementById('gate-err');
    var mf=null,kb=null; try{ mf=sessionStorage.getItem(MK.ss); kb=sessionStorage.getItem(MK.key); }catch(e){}
    if(mf&&kb){ keyFromB64(kb).then(function(k){ MKEY=k; paintMuseum(JSON.parse(mf)); }); return; }
    if(!form) return;
    form.addEventListener('submit',function(e){
      e.preventDefault(); var pass=input.value.trim(); if(!pass) return;
      var btn=document.getElementById('gate-btn'); btn.disabled=true; btn.textContent='بيفتح…'; err.textContent='';
      fetch('/museum/content.json.enc',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function(buf){ return derive(pass).then(function(k){ return dec(k,buf).then(function(p){ return {k:k,t:new TextDecoder().decode(p)}; }); }); })
        .then(function(res){ try{ sessionStorage.setItem(MK.ss,res.t); sessionStorage.setItem(MK.key,MK.keyB64); }catch(e){}
          MKEY=res.k; paintMuseum(JSON.parse(res.t)); })
        .catch(function(){ btn.disabled=false; btn.textContent='افتح المتحف'; err.textContent='الكلمة مش مظبوطة. جرّب تاني.'; input.select(); });
    });
  }
  function paintMuseum(m){
    var root=document.getElementById('museum-root'); if(!root) return;
    var imgs=m.images||[],tr=m.tracks||[],tl=m.timelineStages||[],srcs=m.conversationSources||[];
    var albums={},order=[];
    imgs.forEach(function(im){ var a=im.albumTitle||im.album||'ألبوم'; if(!albums[a]){albums[a]=[];order.push(a);} albums[a].push(im); });
    var h='<div class="stats"><div class="stat"><b>'+ar(imgs.length)+'</b><span>صورة</span></div>'+
      '<div class="stat"><b>'+ar(tr.length)+'</b><span>تسجيل</span></div>'+
      '<div class="stat"><b>'+ar(srcs.length)+'</b><span>محادثة</span></div>'+
      '<div class="stat"><b>'+ar((m.conversationMessages||[]).length)+'</b><span>رسالة</span></div></div>';
    if(tr.length){
      h+='<div class="album"><h3>التسجيلات</h3><div class="n">'+ar(tr.length)+' تسجيلًا · دوس على أي واحد يشتغل في المشغّل</div><div class="tracks">';
      tr.forEach(function(t,k){ h+='<button class="track" data-track="'+k+'"><span class="i">'+ar(k+1)+'</span><span class="t">'+esc(t.title||('تسجيل '+ar(k+1)))+'</span><span class="a">'+esc(t.artist||'')+'</span></button>'; });
      h+='</div></div>';
    }
    if(tl.length){
      h+='<div class="album"><h3>الخط الزمني</h3><div class="n">'+ar(tl.length)+' محطات</div><div class="timeline">';
      tl.forEach(function(s){ h+='<div class="tl"><b>'+esc(s.ar||s.en||'')+'</b><span>'+esc(s.en||'')+'</span></div>'; });
      h+='</div></div>';
    }
    order.forEach(function(a){
      h+='<div class="album"><h3>'+esc(a)+'</h3><div class="n">'+ar(albums[a].length)+' صورة</div><div class="gal">';
      albums[a].forEach(function(im){ h+='<figure><img data-asset="'+esc(im.src)+'" alt="'+esc(im.alt||im.title||'')+'" loading="lazy"></figure>'; });
      h+='</div></div>';
    });
    h+='<div class="album"><h3>الأرشيف الكامل</h3><p class="sec-intro" style="margin:8px 0 0">النسخة القديمة بكامل المحادثات والبحث: <a href="/museum/" style="color:var(--peach);text-decoration:underline">افتح المتحف الكامل</a> — نفس الكلمة بتفتحه.</p></div>';
    root.innerHTML=h;
    MTRACKS=tr.map(function(t){ return {title:t.title||'تسجيل', sub:t.artist||'متحف لومينا حبيبة', path:t.src}; });
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return;
      var img=e.target; io.unobserve(img); assetUrl(img.getAttribute('data-asset')).then(function(u){ img.src=u; }).catch(function(){}); }); },{rootMargin:'400px'});
    root.querySelectorAll('img[data-asset]').forEach(function(im){ io.observe(im); });
    root.querySelectorAll('.track').forEach(function(b){ b.addEventListener('click',function(){ playTrack(+b.getAttribute('data-track')); }); });
    reveal();
  }

  /* ================= PLAYER ================= */
  var PL={audio:new Audio(), list:[], idx:-1, el:document.getElementById('player')};
  PL.audio.addEventListener('timeupdate',function(){
    var p=PL.audio.duration?(PL.audio.currentTime/PL.audio.duration*100):0;
    document.getElementById('pl-progress').style.width=p+'%';
  });
  PL.audio.addEventListener('ended',function(){ nextTrack(); });
  function setBar(title,sub){ document.getElementById('pl-title').textContent=title||'—'; document.getElementById('pl-sub').textContent=sub||''; PL.el.hidden=false; }
  function playTrack(k){
    if(!MTRACKS.length) return; PL.list=MTRACKS; PL.idx=k; var t=PL.list[k]; setBar(t.title,t.sub);
    assetUrl(t.path).then(function(u){ PL.audio.src=u; PL.audio.play().catch(function(){}); setBtn(true); }).catch(function(){});
  }
  function nextTrack(){ if(!PL.list.length) return; playTrack((PL.idx+1)%PL.list.length); }
  function setBtn(p){ document.getElementById('pl-toggle').textContent=p?'❚❚':'▶'; }
  document.getElementById('pl-toggle').addEventListener('click',function(){
    if(PL.audio.paused){ PL.audio.play().catch(function(){}); setBtn(true); } else { PL.audio.pause(); setBtn(false); }
  });
  document.getElementById('pl-next').addEventListener('click',nextTrack);

  /* ================= REVEAL / ROUTER ================= */
  var rio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); rio.unobserve(e.target); } }); },{rootMargin:'-40px'});
  function reveal(){ document.querySelectorAll('[data-rev]').forEach(function(n){ rio.observe(n); }); }

  function route(){
    var h=location.hash.replace(/^#\/?/,''), m;
    if((m=h.match(/^r\/(\d+)/))){ viewRoom(+m[1]); }
    else if((m=h.match(/^c\/([a-z]+)/))){
      if(!entered) enter();
      var ch=D.chapters.find(function(c){return c.id===m[1];});
      setTimeout(function(){ var el=ch&&document.getElementById('c-'+ch.id); if(el) el.scrollIntoView({behavior:'smooth'}); },80);
    }
    else if(h===''){ if(entered){ renderHome(); window.scrollTo(0,0); } }
    document.querySelectorAll('.nav a').forEach(function(a){ a.classList.toggle('on', h.indexOf('c/')===0 && a.getAttribute('href').indexOf(h.slice(2))>-1); });
  }
  addEventListener('hashchange',route);
  if(location.hash && !/^#\/?$/.test(location.hash)) route();
})();
