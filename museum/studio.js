/* ============================================================
   LUMINA HABIBA — Curator's Content Studio
   Private management interface for Amer.
   Static-hosting honesty: records persist in this browser's
   localStorage, and export to content.json for committing to the
   repository. When the Neon backend is connected, this studio
   writes server-side instead. No client-side password gate is
   presented as real security.
   ============================================================ */
(function () {
  "use strict";

  const el = function (t, c, x) { return window.LuminaData.el(t, c, x); };
  let tab = "overview";

  const TABS = [
    ["overview", "نظرة عامة"],
    ["images", "الصور"],
    ["memories", "الذكريات"],
    ["letters", "الرسائل"],
    ["music", "الموسيقى"],
    ["conversations", "المحادثات"],
    ["data", "تصدير واستيراد"]
  ];

  function field(labelText, input) {
    const f = el("div", "field");
    const lb = el("label", null, labelText);
    if (input.id) lb.htmlFor = input.id;
    f.appendChild(lb); f.appendChild(input);
    return f;
  }
  function textInput(id) { const i = el("input"); i.type = "text"; i.id = id; return i; }
  function textArea(id) { const t = el("textarea"); t.id = id; return t; }
  function selectInput(id, options) {
    const s = el("select"); s.id = id;
    options.forEach(function (o) {
      const opt = el("option", null, o[1]); opt.value = o[0]; s.appendChild(opt);
    });
    return s;
  }

  function readFileAsDataURL(file, cb, err) {
    if (file.size > 4 * 1024 * 1024) { err("الملف كبير (" + Math.round(file.size / 1048576) + "MB). الحد 4MB للحفظ المحلي؛ الأفضل رفعه للمستودع وربط مساره."); return; }
    const r = new FileReader();
    r.onload = function () { cb(r.result); };
    r.onerror = function () { err("تعذر قراءة الملف."); };
    r.readAsDataURL(file);
  }

  function itemRow(title, meta, onDelete) {
    const row = el("div", "card-frame studio-item");
    row.appendChild(el("span", "si-title", title));
    row.appendChild(el("span", "si-meta", meta || ""));
    const del = el("button", "btn-ghost btn-small danger", "حذف");
    del.type = "button";
    del.addEventListener("click", function () {
      if (window.confirm("حذف هذا السجل؟")) { onDelete(); window.LuminaApp.rerender(); }
    });
    row.appendChild(del);
    return row;
  }

  /* ---------------- panels ---------------- */

  function panelOverview(host) {
    const d = window.LuminaData.data();
    const counts = [
      [d.images.length, "صورة"], [d.memories.length, "ذكرى"], [d.letters.length, "رسالة"],
      [d.tracks.length, "مقطوعة"], [d.conversationSources.length, "مصدر محادثات"],
      [d.conversationMessages.length, "رسالة مؤرشفة"], [d.decorations.length, "زخرفة"]
    ];
    const grid = el("div", "studio-counts");
    counts.forEach(function (c) {
      const card = el("div", "card-frame count-card");
      card.appendChild(el("div", "n", String(c[0])));
      card.appendChild(el("div", "l", c[1]));
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  function panelImages(host) {
    const D = window.LuminaData, d = D.data();
    const form = el("div", "card-frame");
    form.style.padding = "26px";
    const title = textInput("img-title");
    const caption = textInput("img-caption");
    const date = el("input"); date.type = "date"; date.id = "img-date";
    const cert = selectInput("img-cert", [["exact", "تاريخ مؤكد"], ["approximate", "تاريخ تقريبي"], ["unknown", "غير معروف"]]);
    const file = el("input"); file.type = "file"; file.accept = "image/*"; file.id = "img-file";
    const status = el("p", "import-warn");

    form.appendChild(field("عنوان العرض (يظهر للزوار)", title));
    form.appendChild(field("تعليق / قصة الصورة", caption));
    const row = el("div", "field-row");
    const f1 = field("التاريخ", date), f2 = field("دقة التاريخ", cert);
    row.appendChild(f1); row.appendChild(f2); form.appendChild(row);
    form.appendChild(field("ملف الصورة (يحفظ كما هو، بلا تعديل)", file));
    const add = el("button", "btn-gold", "إضافة الصورة"); add.type = "button";
    form.appendChild(add); form.appendChild(status);
    host.appendChild(form);

    add.addEventListener("click", function () {
      status.textContent = "";
      if (!title.value.trim()) { status.textContent = "أدخل عنوان العرض أولاً."; return; }
      if (!file.files.length) { status.textContent = "اختر ملف الصورة."; return; }
      const f = file.files[0];
      // Filename collision detection with explicit confirmation.
      if (d.images.some(function (im) { return im.originalFilename === f.name; }) &&
          !window.confirm("يوجد صورة بنفس اسم الملف. إضافة نسخة جديدة مستقلة؟")) return;
      readFileAsDataURL(f, function (dataUrl) {
        D.add("images", {
          title: title.value.trim(), caption: caption.value.trim(),
          date: date.value || "", dateCertainty: cert.value,
          originalFilename: f.name, src: dataUrl, alt: title.value.trim()
        });
        const res = D.save();
        status.textContent = res.ok ? "حُفظت الصورة." : "مساحة التخزين المحلية ممتلئة — صدّر البيانات واحفظها في المستودع.";
        if (res.ok) window.LuminaApp.rerender();
      }, function (msg) { status.textContent = msg; });
    });

    const list = el("div", "studio-list");
    d.images.forEach(function (im) {
      list.appendChild(itemRow(im.title || im.originalFilename, im.originalFilename, function () {
        D.remove("images", im.id); D.save();
      }));
    });
    host.appendChild(list);
  }

  function panelMemories(host) {
    const D = window.LuminaData, d = D.data();
    const form = el("div", "card-frame"); form.style.padding = "26px";
    const title = textInput("mem-title");
    const excerpt = textArea("mem-excerpt");
    const date = el("input"); date.type = "date"; date.id = "mem-date";
    const cert = selectInput("mem-cert", [["exact", "تاريخ مؤكد"], ["approximate", "تقريبي"], ["unknown", "غير معروف"]]);
    const stage = selectInput("mem-stage", [["", "— بدون مرحلة —"]].concat(
      (d.timelineStages || []).map(function (s) { return [s.id, s.ar]; })));
    const cat = selectInput("mem-cat", [["", "— بدون تصنيف —"], ["family", "العائلة"], ["school", "المدرسة والدراسة"], ["friends", "الأصدقاء"], ["places", "أماكن"], ["dreams", "أحلام وطموح"], ["moments", "لحظات"]]);
    const feat = el("input"); feat.type = "checkbox"; feat.id = "mem-feat";
    const status = el("p", "import-warn");

    form.appendChild(field("عنوان الذكرى", title));
    form.appendChild(field("نص الذكرى / القصة", excerpt));
    const row = el("div", "field-row");
    row.appendChild(field("التاريخ", date)); row.appendChild(field("دقة التاريخ", cert));
    form.appendChild(row);
    const row2 = el("div", "field-row");
    row2.appendChild(field("مرحلة الخط الزمني", stage)); row2.appendChild(field("تصنيف شجرة الذكريات", cat));
    form.appendChild(row2);
    const featWrap = el("div", "field");
    const featLabel = el("label"); featLabel.appendChild(feat);
    featLabel.appendChild(document.createTextNode(" ذكرى مميزة (تظهر في بحيرة التأمل)"));
    featWrap.appendChild(featLabel); form.appendChild(featWrap);
    const add = el("button", "btn-gold", "حفظ الذكرى"); add.type = "button";
    form.appendChild(add); form.appendChild(status);
    host.appendChild(form);

    add.addEventListener("click", function () {
      if (!title.value.trim()) { status.textContent = "أدخل عنوان الذكرى."; return; }
      D.add("memories", {
        title: title.value.trim(), excerpt: excerpt.value.trim(),
        date: date.value || "", dateCertainty: cert.value,
        stageId: stage.value || null, category: cat.value || null,
        featured: feat.checked
      });
      D.save();
      window.LuminaApp.rerender();
    });

    const list = el("div", "studio-list");
    d.memories.forEach(function (m) {
      list.appendChild(itemRow(m.title, m.date || "", function () { D.remove("memories", m.id); D.save(); }));
    });
    host.appendChild(list);
  }

  function panelLetters(host) {
    const D = window.LuminaData, d = D.data();
    const form = el("div", "card-frame"); form.style.padding = "26px";
    const title = textInput("ltr-title");
    const date = el("input"); date.type = "date"; date.id = "ltr-date";
    const body = textArea("ltr-body");
    const status = el("p", "import-warn");
    form.appendChild(field("عنوان الرسالة", title));
    form.appendChild(field("التاريخ", date));
    form.appendChild(field("نص الرسالة (يحفظ كما هو)", body));
    const add = el("button", "btn-gold", "حفظ الرسالة"); add.type = "button";
    form.appendChild(add); form.appendChild(status);
    host.appendChild(form);

    add.addEventListener("click", function () {
      if (!title.value.trim() || !body.value.trim()) { status.textContent = "أدخل العنوان والنص."; return; }
      D.add("letters", { title: title.value.trim(), date: date.value || "", body: body.value });
      D.save(); window.LuminaApp.rerender();
    });

    const list = el("div", "studio-list");
    d.letters.forEach(function (l) {
      list.appendChild(itemRow(l.title, l.date || "", function () { D.remove("letters", l.id); D.save(); }));
    });
    host.appendChild(list);
  }

  function panelMusic(host) {
    const D = window.LuminaData, d = D.data();
    const form = el("div", "card-frame"); form.style.padding = "26px";
    const title = textInput("trk-title");
    const artist = textInput("trk-artist");
    const file = el("input"); file.type = "file"; file.accept = "audio/*"; file.id = "trk-file";
    const status = el("p", "import-warn");
    form.appendChild(field("اسم المقطوعة", title));
    form.appendChild(field("الفنان / المصدر (إن عُرف)", artist));
    form.appendChild(field("ملف الصوت", file));
    const add = el("button", "btn-gold", "إضافة المقطوعة"); add.type = "button";
    form.appendChild(add); form.appendChild(status);
    host.appendChild(form);

    add.addEventListener("click", function () {
      status.textContent = "";
      if (!title.value.trim()) { status.textContent = "أدخل اسم المقطوعة."; return; }
      if (!file.files.length) { status.textContent = "اختر ملف الصوت."; return; }
      const f = file.files[0];
      if (d.tracks.some(function (t) { return t.originalFilename === f.name; }) &&
          !window.confirm("مقطوعة بنفس اسم الملف موجودة. إضافة نسخة مستقلة؟")) return;
      readFileAsDataURL(f, function (dataUrl) {
        // Read real duration from the media itself.
        const probe = new Audio();
        probe.preload = "metadata";
        probe.onloadedmetadata = function () {
          D.add("tracks", {
            title: title.value.trim(), artist: artist.value.trim(),
            originalFilename: f.name, src: dataUrl,
            duration: isFinite(probe.duration) ? Math.round(probe.duration) : null
          });
          const res = D.save();
          status.textContent = res.ok ? "حُفظت المقطوعة." : "التخزين المحلي ممتلئ — ارفع الملف للمستودع واربط مساره بدلاً من ذلك.";
          if (res.ok) window.LuminaApp.rerender();
        };
        probe.onerror = function () { status.textContent = "ملف غير صالح أو صيغة غير مدعومة."; };
        probe.src = dataUrl;
      }, function (msg) { status.textContent = msg; });
    });

    const list = el("div", "studio-list");
    d.tracks.forEach(function (t) {
      list.appendChild(itemRow(t.title, t.originalFilename, function () { D.remove("tracks", t.id); D.save(); }));
    });
    host.appendChild(list);
  }

  function panelConversations(host) {
    const D = window.LuminaData, d = D.data();
    const form = el("div", "card-frame"); form.style.padding = "26px";
    const title = textInput("src-title");
    const raw = textArea("src-raw");
    raw.style.minHeight = "180px";
    const status = el("p", "import-warn");
    form.appendChild(field("اسم المصدر (مثال: May_2026)", title));
    form.appendChild(field("النص الخام للمحادثة (انسخه كما هو دون تعديل)", raw));
    const preview = el("button", "btn-ghost", "معاينة وفحص قبل الاستيراد"); preview.type = "button";
    const doImport = el("button", "btn-gold", "استيراد نهائي"); doImport.type = "button"; doImport.disabled = true;
    form.appendChild(preview); form.appendChild(document.createTextNode(" "));
    form.appendChild(doImport); form.appendChild(status);
    const previewBox = el("div", "studio-list");
    host.appendChild(form); host.appendChild(previewBox);

    let parsed = null;
    preview.addEventListener("click", function () {
      status.textContent = ""; previewBox.innerHTML = "";
      parsed = window.LuminaArchive.parseConversation(raw.value);
      if (!parsed.messages.length) { status.textContent = "لم يتم التعرف على أي رسالة. تأكد من صيغة الأسطر (تاريخ، وقت - المرسل: النص)."; return; }
      const dupes = window.LuminaArchive.findDuplicates(parsed.messages, d.conversationMessages);
      const head = el("div", "card-frame studio-item");
      head.appendChild(el("span", "si-title",
        parsed.messages.length + " رسالة جاهزة · " + dupes.length + " مكررة (ستُتخطى) · " + parsed.warnings.length + " تحذير"));
      previewBox.appendChild(head);
      parsed.messages.slice(0, 8).forEach(function (m) {
        const row = el("div", "card-frame studio-item");
        row.appendChild(el("span", "si-title", (m.sender || "") + ": " + (m.text || "").slice(0, 90)));
        row.appendChild(el("span", "si-meta", m.date + " " + m.time));
        previewBox.appendChild(row);
      });
      if (parsed.warnings.length) status.textContent = "تحذيرات:\n" + parsed.warnings.join("\n");
      doImport.disabled = false;
    });

    doImport.addEventListener("click", function () {
      if (!parsed || !parsed.messages.length) return;
      if (!title.value.trim()) { status.textContent = "أدخل اسم المصدر."; return; }
      const dupes = window.LuminaArchive.findDuplicates(parsed.messages, d.conversationMessages);
      const dupeSet = new Set(dupes.map(function (m) { return (m.sortKey || 0) + "|" + m.sender + "|" + m.text; }));
      const src = D.add("conversationSources", {
        title: title.value.trim(),
        raw: raw.value,
        importedAt: new Date().toISOString()
      });
      parsed.messages.forEach(function (m) {
        const key = (m.sortKey || 0) + "|" + m.sender + "|" + m.text;
        if (dupeSet.has(key)) return;
        D.add("conversationMessages", {
          sourceId: src.id, sender: m.sender, text: m.text,
          date: m.date, time: m.time, sortKey: m.sortKey
        });
      });
      const res = D.save();
      status.textContent = res.ok
        ? "تم الاستيراد: " + (parsed.messages.length - dupes.length) + " رسالة جديدة، وتخطي " + dupes.length + " مكررة. النص الأصلي محفوظ دون تغيير."
        : "التخزين المحلي ممتلئ. صدّر البيانات أولاً.";
      doImport.disabled = true;
      if (res.ok) window.LuminaApp.rerender();
    });

    const list = el("div", "studio-list");
    (d.conversationSources || []).forEach(function (s) {
      const count = d.conversationMessages.filter(function (m) { return m.sourceId === s.id; }).length;
      list.appendChild(itemRow(s.title, count + " رسالة · استُوردت " + D.fmtTime(s.importedAt), function () {
        d.conversationMessages = d.conversationMessages.filter(function (m) { return m.sourceId !== s.id; });
        D.remove("conversationSources", s.id); D.save();
      }));
    });
    host.appendChild(list);
  }

  function panelData(host) {
    const D = window.LuminaData;
    const box = el("div", "card-frame"); box.style.padding = "26px";

    box.appendChild(el("p", null, "صدّر كل المحتوى كملف content.json وارفعه إلى المستودع ليصبح جزءًا دائمًا من المتحف لكل الزوار، أو استورد ملفًا محفوظًا."));
    const row = el("div"); row.style.marginTop = "18px"; row.style.display = "flex"; row.style.gap = "10px"; row.style.flexWrap = "wrap";

    const exp = el("button", "btn-gold", "تصدير content.json"); exp.type = "button";
    exp.addEventListener("click", function () {
      const blob = new Blob([D.exportJSON()], { type: "application/json" });
      const a = el("a");
      a.href = URL.createObjectURL(blob);
      a.download = "content.json";
      document.body.appendChild(a); a.click(); a.remove();
    });

    const impLabel = el("button", "btn-ghost", "استيراد content.json"); impLabel.type = "button";
    const impFile = el("input"); impFile.type = "file"; impFile.accept = "application/json"; impFile.hidden = true;
    impLabel.addEventListener("click", function () { impFile.click(); });
    impFile.addEventListener("change", function () {
      if (!impFile.files.length) return;
      const r = new FileReader();
      r.onload = function () {
        try { D.importJSON(r.result); window.LuminaApp.rerender(); }
        catch (e) { window.alert("ملف غير صالح."); }
      };
      r.readAsText(impFile.files[0]);
    });

    const reset = el("button", "btn-ghost danger", "إعادة التعيين لنسخة المستودع"); reset.type = "button";
    reset.addEventListener("click", function () {
      if (window.confirm("يحذف هذا التعديلات المحلية ويعيد المحتوى كما في ملف content.json بالمستودع. متابعة؟")) {
        D.resetToSeed().then(function () { window.LuminaApp.rerender(); });
      }
    });

    row.appendChild(exp); row.appendChild(impLabel); row.appendChild(impFile); row.appendChild(reset);
    box.appendChild(row);
    host.appendChild(box);
  }

  /* ---------------- room render ---------------- */
  function renderStudio() {
    const D = window.LuminaData;
    const host = el("section");
    host.appendChild(D.roomHead("Curator's Studio", "استوديو أمين المتحف", "واجهة إدارة خاصة — ليست قاعة زيارة."));

    const note = el("div", "studio-note");
    note.appendChild(el("strong", null, "ملاحظة الأمان والحفظ: "));
    note.appendChild(document.createTextNode("هذه النسخة الثابتة من المتحف تحفظ التعديلات في متصفحك فقط. للنشر الدائم: صدّر ملف "));
    const code = el("span"); code.dir = "ltr"; code.style.unicodeBidi = "embed"; code.style.color = "var(--gold)"; code.textContent = "content.json";
    note.appendChild(code);
    note.appendChild(document.createTextNode(" وارفعه إلى المستودع. عند ربط قاعدة البيانات لاحقًا، ستحفظ الواجهة على الخادم بصلاحيات حقيقية. لا توجد هنا كلمة مرور وهمية — خصوصية هذه الصفحة من خصوصية جهازك ومتصفحك."));
    host.appendChild(note);

    const tabs = el("div", "studio-tabs");
    TABS.forEach(function (t) {
      const b = el("button", tab === t[0] ? "active" : "", t[1]);
      b.type = "button";
      b.addEventListener("click", function () { tab = t[0]; window.LuminaApp.rerender(); });
      tabs.appendChild(b);
    });
    host.appendChild(tabs);

    const panel = el("div", "studio-panel");
    host.appendChild(panel);

    if (tab === "overview") panelOverview(panel);
    else if (tab === "images") panelImages(panel);
    else if (tab === "memories") panelMemories(panel);
    else if (tab === "letters") panelLetters(panel);
    else if (tab === "music") panelMusic(panel);
    else if (tab === "conversations") panelConversations(panel);
    else if (tab === "data") panelData(panel);

    return host;
  }

  window.LuminaStudio = { render: renderStudio };
})();

