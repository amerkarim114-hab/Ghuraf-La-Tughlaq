/* ============================================================
   LUMINA HABIBA — Music Chamber
   A quiet listening salon. Real tracks only, no autoplay,
   no microphone, full controls, resilient to room changes.
   ============================================================ */
(function () {
  "use strict";

  const el = function (t, c, x) { return window.LuminaData.el(t, c, x); };

  let audio = null;          // single shared element: playback survives room changes
  let queue = [];
  let index = -1;
  let repeat = "off";        // off | all | one
  let shuffle = false;
  let analyser = null, audioCtx = null, vizRaf = 0;
  let ui = {};               // bound DOM refs, rebound on each room render

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5v14l9-7z" fill="currentColor"/><rect x="16" y="5" width="3" height="14" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 5v14l-9-7z" fill="currentColor"/><rect x="5" y="5" width="3" height="14" fill="currentColor"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 7h4l10 10h4m0 0-3-3m3 3-3 3M3 17h4l2.5-2.5M13.5 9.5 17 7h4m0 0-3-3m3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5l2 2m0-5v5h-5m3 3a8 8 0 0 1-14 5l-2-2m0 5v-5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function tracks() { return window.LuminaData.data().tracks.filter(function (t) { return t.src; }); }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = "metadata";
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", function () { setStatus("تعذر تشغيل هذا الملف."); });
    audio.addEventListener("timeupdate", syncSeek);
    audio.addEventListener("loadedmetadata", function () {
      if (ui.dur) ui.dur.textContent = fmt(audio.duration);
      if (ui.seek) { ui.seek.max = isFinite(audio.duration) ? Math.floor(audio.duration) : 0; }
    });
    const p = window.LuminaData.prefs();
    audio.volume = typeof p.volume === "number" ? p.volume : 0.9;
    return audio;
  }

  function fmt(sec) {
    if (!isFinite(sec)) return "--:--";
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  function setStatus(msg) {
    if (ui.status) ui.status.textContent = msg || "";
  }

  function currentTrack() { return index >= 0 && index < queue.length ? queue[index] : null; }

  function load(i, autoplay) {
    const list = tracks();
    if (!list.length) return;
    queue = list.slice();
    if (shuffle) {
      for (let k = queue.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        const t = queue[k]; queue[k] = queue[j]; queue[j] = t;
      }
    }
    index = Math.max(0, Math.min(i, queue.length - 1));
    const tr = currentTrack();
    const a = ensureAudio();
    if (window.LuminaGate) { window.LuminaGate.media(a, tr.src); } else { a.src = tr.src; }
    if (ui.title) ui.title.textContent = tr.title || tr.originalFilename || "مقطوعة";
    if (ui.artist) ui.artist.textContent = tr.artist || "";
    if (ui.cover) {
      ui.cover.innerHTML = "";
      if (tr.cover) {
        const im = el("img"); if (window.LuminaGate) { window.LuminaGate.img(im, tr.cover); } else { im.src = tr.cover; } im.alt = "";
        ui.cover.appendChild(im);
      } else {
        ui.cover.textContent = "♪";
      }
    }
    markRows();
    if (autoplay) {
      a.play().then(startVisualizer).catch(function () {
        setStatus("اضغط تشغيل للاستماع — المتصفح يمنع التشغيل التلقائي.");
      });
    }
    syncPlayBtn();
  }

  function onEnded() {
    if (repeat === "one") { audio.currentTime = 0; audio.play().catch(function () {}); return; }
    next(true);
  }

  function next(auto) {
    if (!queue.length) return;
    if (index < queue.length - 1) { load(index + 1, true); }
    else if (repeat === "all") { load(0, true); }
    else if (!auto) { load(0, false); }
    else { index = -1; syncPlayBtn(); }
  }

  function prev() {
    if (!queue.length) return;
    if (audio && audio.currentTime > 4) { audio.currentTime = 0; return; }
    load(index > 0 ? index - 1 : 0, true);
  }

  function syncPlayBtn() {
    if (!ui.play) return;
    const playing = audio && !audio.paused && !audio.ended;
    ui.play.innerHTML = playing ? ICONS.pause : ICONS.play;
    ui.play.setAttribute("aria-label", playing ? "إيقاف مؤقت" : "تشغيل");
  }

  function syncSeek() {
    if (!ui.seek || !audio) return;
    if (document.activeElement !== ui.seek) ui.seek.value = Math.floor(audio.currentTime || 0);
    if (ui.cur) ui.cur.textContent = fmt(audio.currentTime);
  }

  function markRows() {
    if (!ui.rows) return;
    const tr = currentTrack();
    ui.rows.forEach(function (row) {
      row.classList.toggle("playing", !!tr && row.dataset.id === tr.id);
    });
  }

  /* ---------- visualizer (real audio only, static fallback) ---------- */
  function startVisualizer() {
    if (!ui.canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        const src = audioCtx.createMediaElementSource(ensureAudio());
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        analyser.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      cancelAnimationFrame(vizRaf);
      draw();
    } catch (e) { /* visualizer is optional; the player works without it */ }
  }

  function draw() {
    if (!analyser || !ui.canvas || !document.body.contains(ui.canvas)) return;
    const ctx2d = ui.canvas.getContext("2d");
    const w = ui.canvas.width = ui.canvas.clientWidth || 600;
    const h = ui.canvas.height = ui.canvas.clientHeight || 56;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    ctx2d.clearRect(0, 0, w, h);
    const bars = 48, step = Math.floor(data.length / bars), bw = w / bars;
    ctx2d.fillStyle = "rgba(201,166,107,.5)";
    for (let i = 0; i < bars; i++) {
      const v = data[i * step] / 255;
      const bh = Math.max(2, v * (h - 6));
      ctx2d.fillRect(i * bw + bw * 0.25, (h - bh) / 2, bw * 0.5, bh);
    }
    vizRaf = requestAnimationFrame(draw);
  }

  /* ---------- room render ---------- */
  function renderMusic() {
    const D = window.LuminaData;
    const host = el("section");
    host.appendChild(D.roomHead("Music Chamber", "الغرفة الموسيقية", "صالون استماع هادئ — مقطوعات حقيقية يختارها أمين المتحف."));

    const list = tracks();
    if (!list.length) {
      host.appendChild(D.emptyState(
        "الصالون صامت حتى الآن",
        "لم تُضف مقطوعات بعد. عندما يضيف أمين المتحف موسيقى حقيقية من الاستوديو، ستظهر هنا بمشغل كامل."
      ));
      ui = {};
      return host;
    }

    const wrap = el("div", "music-wrap");
    const player = el("div", "player card-frame");

    const now = el("div", "player-now");
    const cover = el("div", "player-cover", "♪");
    const meta = el("div", "player-meta");
    const title = el("div", "player-title", "اختر مقطوعة");
    const artist = el("div", "player-artist", "");
    const status = el("div", "player-artist");
    meta.appendChild(title); meta.appendChild(artist); meta.appendChild(status);
    now.appendChild(cover); now.appendChild(meta);
    player.appendChild(now);

    const canvas = el("canvas");
    canvas.id = "visualizer";
    canvas.setAttribute("aria-hidden", "true");
    player.appendChild(canvas);

    const seekWrap = el("div", "player-seek");
    const cur = el("time", null, "0:00");
    const seek = el("input", "seek-bar");
    seek.type = "range"; seek.min = 0; seek.max = 0; seek.value = 0;
    seek.setAttribute("aria-label", "التنقل داخل المقطوعة");
    const dur = el("time", null, "--:--");
    seekWrap.appendChild(cur); seekWrap.appendChild(seek); seekWrap.appendChild(dur);
    player.appendChild(seekWrap);

    const controls = el("div", "player-controls");
    const bShuffle = el("button", "ctl"); bShuffle.innerHTML = ICONS.shuffle; bShuffle.title = "عشوائي"; bShuffle.setAttribute("aria-label", "تشغيل عشوائي");
    const bPrev = el("button", "ctl"); bPrev.innerHTML = ICONS.prev; bPrev.title = "السابق"; bPrev.setAttribute("aria-label", "المقطوعة السابقة");
    const bPlay = el("button", "ctl main"); bPlay.innerHTML = ICONS.play; bPlay.setAttribute("aria-label", "تشغيل");
    const bNext = el("button", "ctl"); bNext.innerHTML = ICONS.next; bNext.title = "التالي"; bNext.setAttribute("aria-label", "المقطوعة التالية");
    const bRepeat = el("button", "ctl"); bRepeat.innerHTML = ICONS.repeat; bRepeat.title = "تكرار"; bRepeat.setAttribute("aria-label", "وضع التكرار");
    [bShuffle, bPrev, bPlay, bNext, bRepeat].forEach(function (b) { b.type = "button"; controls.appendChild(b); });
    player.appendChild(controls);

    const volWrap = el("div", "player-volume");
    const vol = el("input", "seek-bar");
    vol.type = "range"; vol.min = 0; vol.max = 100; vol.value = Math.round(ensureAudio().volume * 100);
    vol.setAttribute("aria-label", "مستوى الصوت");
    const mute = el("button", "ctl", "كتم"); mute.type = "button";
    volWrap.appendChild(vol); volWrap.appendChild(mute);
    player.appendChild(volWrap);

    wrap.appendChild(player);

    const listBox = el("div", "track-list");
    listBox.appendChild(el("h3", null, "قائمة المقطوعات"));
    const rows = [];
    list.forEach(function (t, i) {
      const row = el("button", "track-row");
      row.type = "button";
      row.dataset.id = t.id;
      row.appendChild(el("span", "t-num", String(i + 1).padStart(2, "0")));
      row.appendChild(el("span", "t-title", (t.title || t.originalFilename || "مقطوعة") + (t.artist ? " — " + t.artist : "")));
      row.appendChild(el("span", "t-dur", t.duration ? fmt(t.duration) : ""));
      row.addEventListener("click", function () { load(i, true); });
      rows.push(row);
      listBox.appendChild(row);
    });
    wrap.appendChild(listBox);
    host.appendChild(wrap);

    ui = { cover: cover, title: title, artist: artist, status: status, canvas: canvas, seek: seek, cur: cur, dur: dur, play: bPlay, rows: rows };

    bPlay.addEventListener("click", function () {
      const a = ensureAudio();
      if (!currentTrack()) { load(0, true); return; }
      if (a.paused) { a.play().then(startVisualizer).catch(function () {}); }
      else a.pause();
      syncPlayBtn();
    });
    bNext.addEventListener("click", function () { next(false); });
    bPrev.addEventListener("click", prev);
    bShuffle.addEventListener("click", function () {
      shuffle = !shuffle;
      bShuffle.classList.toggle("on", shuffle);
      if (currentTrack()) load(queue.indexOf(currentTrack()), false);
    });
    bRepeat.addEventListener("click", function () {
      repeat = repeat === "off" ? "all" : repeat === "all" ? "one" : "off";
      bRepeat.classList.toggle("on", repeat !== "off");
      bRepeat.title = "تكرار: " + (repeat === "off" ? "بدون" : repeat === "all" ? "الكل" : "واحدة");
    });
    seek.addEventListener("input", function () {
      if (audio && isFinite(audio.duration)) audio.currentTime = Number(seek.value);
    });
    vol.addEventListener("input", function () {
      const a = ensureAudio();
      a.volume = Number(vol.value) / 100;
      a.muted = false;
      window.LuminaData.setPref("volume", a.volume);
    });
    mute.addEventListener("click", function () {
      const a = ensureAudio();
      a.muted = !a.muted;
      mute.textContent = a.muted ? "إلغاء الكتم" : "كتم";
    });

    // Reflect any track already playing from a previous visit to this room.
    if (currentTrack()) {
      title.textContent = currentTrack().title || "مقطوعة";
      artist.textContent = currentTrack().artist || "";
      markRows(); syncPlayBtn(); syncSeek();
      if (audio && !audio.paused) startVisualizer();
    }
    return host;
  }

  window.LuminaMusic = { render: renderMusic };
})();

