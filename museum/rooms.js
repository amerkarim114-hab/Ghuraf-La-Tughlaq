/* ============================================================
   LUMINA HABIBA — Museum Rooms
   Map · Memory Tree · Reflection Lake · Letter Hall ·
   Infinite Gallery · Timeline
   No invented content: every room renders real records or an
   honest, designed empty state.
   ============================================================ */
(function () {
  "use strict";

  const D = function () { return window.LuminaData; };
  const el = function (t, c, x) { return window.LuminaData.el(t, c, x); };

  /* ---------- Museum Map ---------- */
  const ROOMS = [
    { id: "tree",     ar: "شجرة الذكريات",      en: "Memory Tree" },
    { id: "lake",     ar: "بحيرة التأمل",        en: "Reflection Lake" },
    { id: "letters",  ar: "قاعة الرسائل",        en: "Letter Hall" },
    { id: "music",    ar: "الغرفة الموسيقية",    en: "Music Chamber" },
    { id: "gallery",  ar: "المعرض اللانهائي",    en: "Infinite Gallery" },
    { id: "timeline", ar: "الخط الزمني",         en: "Timeline" },
    { id: "archive",  ar: "أرشيف المحادثات",     en: "Conversations Archive" }
  ];

  function renderMap() {
    const host = el("section");
    host.appendChild(D().roomHead("Museum Map", "خريطة المتحف", "متحف واحد متصل — كل قاعة جزء من حكاية واحدة."));
    const grid = el("div", "map-grid");
    ROOMS.forEach(function (room, i) {
      const card = el("button", "map-card");
      card.type = "button";
      card.appendChild(el("span", "num", "0" + (i + 1)));
      card.appendChild(el("span", "ar", room.ar));
      card.appendChild(el("span", "en", room.en));
      card.addEventListener("click", function () { window.LuminaApp.go(room.id); });
      grid.appendChild(card);
    });
    host.appendChild(grid);

    const d = D().data();
    const counts = el("p", "archive-note",
      "المحتوى الحالي: " + d.memories.length + " ذكرى · " + d.images.length + " صورة · " +
      d.letters.length + " رسالة · " + d.tracks.length + " مقطوعة · " +
      d.conversationMessages.length + " رسالة مؤرشفة");
    host.appendChild(counts);
    return host;
  }

  /* ---------- Memory Tree ---------- */
  const TREE_CATEGORIES = [
    { id: "family",  ar: "العائلة",        desc: "ذكريات البيت والأهل واللمّة." },
    { id: "school",  ar: "المدرسة والدراسة", desc: "الفصول والأصحاب وأيام المذاكرة." },
    { id: "friends", ar: "الأصدقاء",       desc: "الضحك والمواقف اللي ما تتنساش." },
    { id: "places",  ar: "أماكن",          desc: "شوارع ومدن ورحلات لها معنى." },
    { id: "dreams",  ar: "أحلام وطموح",    desc: "الهندسة والمستقبل وما نتمناه." },
    { id: "moments", ar: "لحظات",          desc: "تفاصيل صغيرة بقت ذكرى كبيرة." }
  ];

  function renderTree() {
    const host = el("section");
    host.appendChild(D().roomHead("Memory Tree", "شجرة الذكريات", "كل غصن حكاية، وكل ورقة لحظة."));
    const d = D().data();

    if (!d.memories.length) {
      host.appendChild(D().emptyState(
        "الشجرة لسه بتكبر",
        "لم تُزرع أول ذكرى بعد. يضيفها أمين المتحف من استوديو المحتوى، وستظهر هنا مرتبة على أغصان الشجرة."
      ));
      return host;
    }

    const stage = el("div", "tree-stage");
    stage.appendChild(el("div", "tree-trunk"));
    const cats = el("div", "tree-categories");
    TREE_CATEGORIES.forEach(function (cat) {
      const list = d.memories.filter(function (m) { return m.category === cat.id; });
      const node = el("div", "card-frame tree-node");
      node.appendChild(el("h3", null, cat.ar));
      node.appendChild(el("p", null, cat.desc));
      node.appendChild(el("span", "count", list.length ? list.length + " ذكرى" : "لا ذكريات بعد"));
      if (list.length) {
        const ul = el("div", "tl-events");
        list.forEach(function (m) {
          const item = el("div", "card-frame tl-event");
          item.appendChild(el("h4", null, m.title || "ذكرى بلا عنوان"));
          if (m.date) item.appendChild(el("time", null, D().fmtTime(m.date) + (m.dateCertainty === "approximate" ? " (تقريبي)" : "")));
          if (m.excerpt) item.appendChild(el("p", null, m.excerpt));
          ul.appendChild(item);
        });
        node.appendChild(ul);
      }
      cats.appendChild(node);
    });
    stage.appendChild(cats);
    host.appendChild(stage);
    return host;
  }

  /* ---------- Reflection Lake ---------- */
  function renderLake() {
    const host = el("section");
    host.appendChild(D().roomHead("Reflection Lake", "بحيرة التأمل", "مساحة هادئة للوقوف مع الذكرى."));
    const d = D().data();
    const featured = d.memories.filter(function (m) { return m.featured; });

    const lake = el("div", "lake");
    if (featured.length) {
      const wrap = el("div");
      wrap.appendChild(el("p", "lake-quote", featured[0].excerpt || featured[0].title || ""));
      wrap.appendChild(el("p", "lake-caption", featured[0].title || ""));
      lake.appendChild(wrap);
    } else {
      const wrap = el("div");
      wrap.appendChild(el("p", "lake-quote", "«الذاكرة بيتُ العمرِ الأخير.»"));
      wrap.appendChild(el("p", "lake-caption", "عندما يضيف أمين المتحف ذكرى مميزة، ستنعكس هنا على صفحة البحيرة."));
      lake.appendChild(wrap);
    }
    host.appendChild(lake);
    return host;
  }

  /* ---------- Letter Hall ---------- */
  function renderLetters() {
    const host = el("section");
    host.appendChild(D().roomHead("Letter Hall", "قاعة الرسائل", "رسائل مكتوبة بخط اليد، محفوظة كما كتبت."));
    const d = D().data();
    if (!d.letters.length) {
      host.appendChild(D().emptyState(
        "القاعة بانتظار أول رسالة",
        "لم تُضف رسائل بعد. عند إضافتها من الاستوديو ستُعرض هنا بنصها الأصلي دون تغيير."
      ));
      return host;
    }
    const list = el("div", "letters-list");
    d.letters.forEach(function (l) {
      const item = el("article", "letter");
      item.appendChild(el("h3", null, l.title || "رسالة بلا عنوان"));
      if (l.date) item.appendChild(el("time", null, D().fmtTime(l.date)));
      item.appendChild(el("div", "body", l.body || ""));
      list.appendChild(item);
    });
    host.appendChild(list);
    return host;
  }

  /* ---------- Infinite Gallery ---------- */
  function renderGallery() {
    const host = el("section");
    host.appendChild(D().roomHead("Infinite Gallery", "المعرض اللانهائي", "الصور الأصلية كما هي — بلا فلاتر ولا تعديل."));
    const d = D().data();
    if (!d.images.length) {
      host.appendChild(D().emptyState(
        "الجدران بانتظار الصور",
        "لم تُضف صور بعد. الصور الأصلية تُضاف من استوديو المحتوى مع عناوينها وقصصها، وتُحفظ دون أي تعديل."
      ));
      return host;
    }
    const albums = [];
    const byAlbum = {};
    d.images.forEach(function (img) {
      const key = img.album || "all";
      if (!byAlbum[key]) { byAlbum[key] = { title: img.albumTitle || "", items: [] }; albums.push(key); }
      byAlbum[key].items.push(img);
    });
    albums.forEach(function (key) {
    const group = byAlbum[key];
    if (group.title) {
      const head = el("div", "room-head gallery-album-head");
      head.appendChild(el("h3", "room-title", group.title));
      head.appendChild(el("div", "room-rule"));
      host.appendChild(head);
    }
    const grid = el("div", "gallery-grid");
    group.items.forEach(function (img, idx) {
      const fig = el("figure", "card-frame gallery-item");
      const im = el("img");
      if (window.LuminaGate) { window.LuminaGate.img(im, img.src); } else { im.src = img.src; }
      im.alt = img.alt || img.title || "صورة من المتحف";
      im.loading = "lazy";
      fig.appendChild(im);
      const cap = el("figcaption");
      cap.appendChild(el("strong", null, img.title || img.originalFilename || ((group.title ? group.title + " · " : "صورة ") + String(idx + 1).padStart(2, "0"))));
      if (img.caption) cap.appendChild(document.createTextNode(img.caption));
      fig.appendChild(cap);
      grid.appendChild(fig);
    });
    host.appendChild(grid);
    });
    return host;
  }

  /* ---------- Timeline ---------- */
  function renderTimeline() {
    const host = el("section");
    host.appendChild(D().roomHead("Timeline", "الخط الزمني", "رحلة واحدة من أول ذكرى إلى ذكريات المستقبل."));
    const d = D().data();
    const wrap = el("div", "timeline");

    (d.timelineStages || []).forEach(function (stage) {
      const block = el("div", "tl-stage");
      block.appendChild(el("h3", null, stage.ar));
      block.appendChild(el("span", "en", stage.en));
      const events = d.memories.filter(function (m) { return m.stageId === stage.id; });
      if (events.length) {
        const list = el("div", "tl-events");
        events.forEach(function (m) {
          const item = el("div", "card-frame tl-event");
          item.appendChild(el("h4", null, m.title || "ذكرى بلا عنوان"));
          if (m.date) item.appendChild(el("time", null, D().fmtTime(m.date) + (m.dateCertainty === "approximate" ? " (تقريبي)" : "")));
          if (m.excerpt) item.appendChild(el("p", null, m.excerpt));
          list.appendChild(item);
        });
        block.appendChild(list);
      } else {
        block.appendChild(el("p", "tl-empty", "لم تُسجل ذكريات في هذه المرحلة بعد."));
      }
      wrap.appendChild(block);
    });

    host.appendChild(wrap);
    return host;
  }

  window.LuminaRooms = {
    ROOMS: ROOMS,
    map: renderMap,
    tree: renderTree,
    lake: renderLake,
    letters: renderLetters,
    gallery: renderGallery,
    timeline: renderTimeline
  };
})();

