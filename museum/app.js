/* ============================================================
   LUMINA HABIBA — Museum Shell & Router
   One continuous museum: hash routing inside a single shell,
   no page reloads, no white flashes.
   ============================================================ */
(function () {
  "use strict";

  const el = function (t, c, x) { return window.LuminaData.el(t, c, x); };

  const ROUTES = {
    map:      { nav: "الخريطة",   render: function () { return window.LuminaRooms.map(); } },
    tree:     { nav: "الشجرة",    render: function () { return window.LuminaRooms.tree(); } },
    lake:     { nav: "البحيرة",   render: function () { return window.LuminaRooms.lake(); } },
    letters:  { nav: "الرسائل",   render: function () { return window.LuminaRooms.letters(); } },
    music:    { nav: "الموسيقى",  render: function () { return window.LuminaMusic.render(); } },
    gallery:  { nav: "المعرض",    render: function () { return window.LuminaRooms.gallery(); } },
    timeline: { nav: "الزمن",     render: function () { return window.LuminaRooms.timeline(); } },
    archive:  { nav: "الأرشيف",   render: function () { return window.LuminaArchive.render(); } },
    studio:   { nav: "الاستوديو", render: function () { return window.LuminaStudio.render(); } }
  };

  let current = "map";

  function routeFromHash() {
    const h = (location.hash || "").replace(/^#\/?/, "");
    return ROUTES[h] ? h : "map";
  }

  function go(room) {
    location.hash = "/" + room;
  }

  function render() {
    current = routeFromHash();
    const host = document.getElementById("room");
    host.innerHTML = "";
    host.appendChild(ROUTES[current].render());
    host.focus({ preventScroll: true });
    document.querySelectorAll("#topnav button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.nav === current);
    });
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function buildNav() {
    const nav = document.getElementById("topnav");
    Object.keys(ROUTES).forEach(function (id) {
      const b = el("button", null, ROUTES[id].nav);
      b.type = "button";
      b.dataset.nav = id;
      b.addEventListener("click", function () { go(id); });
      nav.appendChild(b);
    });
    document.querySelector(".topbar-brand").addEventListener("click", function () { go("map"); });
  }

  /* ---------- global search ---------- */
  function searchAll(q) {
    const d = window.LuminaData.data();
    const needle = q.toLowerCase();
    const hits = [];
    function has(s) { return (s || "").toLowerCase().includes(needle); }
    d.memories.forEach(function (m) {
      if (has(m.title) || has(m.excerpt)) hits.push({ type: "ذكرى", title: m.title, ctx: (m.excerpt || "").slice(0, 120), room: "timeline" });
    });
    d.images.forEach(function (im) {
      if (has(im.title) || has(im.caption)) hits.push({ type: "صورة", title: im.title, ctx: (im.caption || "").slice(0, 120), room: "gallery" });
    });
    d.letters.forEach(function (l) {
      if (has(l.title) || has(l.body)) hits.push({ type: "رسالة", title: l.title, ctx: (l.body || "").slice(0, 120), room: "letters" });
    });
    d.tracks.forEach(function (t) {
      if (has(t.title) || has(t.artist)) hits.push({ type: "مقطوعة", title: t.title, ctx: t.artist || "", room: "music" });
    });
    (d.conversationMessages || []).forEach(function (m) {
      if (has(m.text) || has(m.sender)) hits.push({ type: "محادثة", title: m.sender, ctx: (m.text || "").slice(0, 120), room: "archive" });
    });
    return hits.slice(0, 40);
  }

  function wireSearch() {
    const overlay = document.getElementById("search-overlay");
    const input = document.getElementById("search-input");
    const results = document.getElementById("search-results");
    document.getElementById("search-open").addEventListener("click", function () {
      overlay.hidden = false; input.value = ""; results.innerHTML = ""; input.focus();
    });
    document.getElementById("search-close").addEventListener("click", function () { overlay.hidden = true; });
    overlay.addEventListener("click", function (e) { if (e.target === overlay) overlay.hidden = true; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") overlay.hidden = true; });

    let deb = 0;
    input.addEventListener("input", function () {
      clearTimeout(deb);
      deb = setTimeout(function () {
        const q = input.value.trim();
        results.innerHTML = "";
        if (!q) return;
        const hits = searchAll(q);
        if (!hits.length) { results.appendChild(el("div", "sr-none", "لا نتائج مطابقة.")); return; }
        hits.forEach(function (h) {
          const item = el("button", "sr-item");
          item.type = "button";
          item.appendChild(el("div", "sr-type", h.type));
          item.appendChild(el("div", "sr-title", h.title || "صورة"));
          if (h.ctx) item.appendChild(el("div", "sr-ctx", h.ctx));
          item.addEventListener("click", function () { overlay.hidden = true; go(h.room); });
          results.appendChild(item);
        });
      }, 250);
    });
  }

  function wireSoundToggle() {
    const btn = document.getElementById("sound-toggle");
    function paint() {
      const muted = !!window.LuminaData.prefs().muted;
      btn.querySelectorAll(".sound-waves").forEach(function (n) { n.hidden = muted; });
      btn.querySelectorAll(".sound-off").forEach(function (n) { n.hidden = !muted; });
      btn.setAttribute("aria-pressed", String(!muted));
    }
    btn.addEventListener("click", function () {
      const p = window.LuminaData.prefs();
      window.LuminaData.setPref("muted", !p.muted);
      // Apply to any live audio element.
      document.querySelectorAll("audio, video").forEach(function (a) { a.muted = !p.muted; });
      paint();
    });
    paint();
  }

  /* ---------- boot ---------- */
  async function boot() {
    await window.LuminaData.load();
    buildNav();
    wireSearch();
    wireSoundToggle();
    window.addEventListener("hashchange", render);

    window.LuminaEntrance.run(function () {
      document.getElementById("app").hidden = false;
      render();
    });
  }

  window.LuminaApp = {
    go: go,
    rerender: render,
    current: function () { return current; }
  };

  document.addEventListener("DOMContentLoaded", boot);
})();

