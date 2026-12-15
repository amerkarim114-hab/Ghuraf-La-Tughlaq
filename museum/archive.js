/* ============================================================
   LUMINA HABIBA — Conversations Archive (read-only for visitors)
   Immutable messages, exact text preserved, chronological and
   by-source views, debounced search, honest empty state.
   Import lives in the Curator's Content Studio.
   ============================================================ */
(function () {
  "use strict";

  const el = function (t, c, x) { return window.LuminaData.el(t, c, x); };

  let activeSource = "all";
  let query = "";

  /* Parse pasted chat text into messages.
     Supports the common export shapes:
       DD/MM/YYYY, HH:MM - Sender: text        (WhatsApp)
       [DD/MM/YYYY HH:MM:SS] Sender: text
       YYYY-MM-DD, HH:MM - Sender: text
     Unrecognized lines are continued onto the previous message when
     plausible, otherwise returned as warnings for curator review. */
  function parseConversation(raw) {
    const lines = String(raw).split(/\r?\n/);
    const head = /^\[?(\d{1,4}[\/\-.]\d{1,2}[\/\-.]\d{1,4})[,\s]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]?\s*(?:[-–—]\s*)?([^:]{1,60}):\s?(.*)$/i;
    const messages = [];
    const warnings = [];
    lines.forEach(function (line, i) {
      if (!line.trim()) return;
      const m = line.match(head);
      if (m) {
        messages.push({
          date: m[1], time: m[2], sender: m[3].trim(), text: m[4],
          sortKey: toSortKey(m[1], m[2])
        });
      } else if (messages.length && !/^\s*[-–—]{3,}/.test(line)) {
        messages[messages.length - 1].text += "\n" + line;
      } else {
        warnings.push("سطر " + (i + 1) + ": تعذر فهمه — " + line.slice(0, 80));
      }
    });
    return { messages: messages, warnings: warnings.slice(0, 20) };
  }

  function toSortKey(date, time) {
    const dparts = date.split(/[\/\-.]/).map(Number);
    let y, mo, d;
    if (dparts[0] > 31) { y = dparts[0]; mo = dparts[1]; d = dparts[2]; }
    else { d = dparts[0]; mo = dparts[1]; y = dparts[2]; }
    if (y < 100) y += 2000;
    const tm = time.replace(/[^0-9:APM ]/gi, "").trim();
    const m = tm.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i);
    let hh = m ? +m[1] : 0, mm = m ? +m[2] : 0, ss = m && m[3] ? +m[3] : 0;
    if (m && m[4]) {
      const ap = m[4].toUpperCase();
      if (ap === "PM" && hh < 12) hh += 12;
      if (ap === "AM" && hh === 12) hh = 0;
    }
    return new Date(y, (mo || 1) - 1, d || 1, hh, mm, ss).getTime() || 0;
  }

  /* Duplicate / overlap detection against existing archive */
  function findDuplicates(newMsgs, existing) {
    const seen = new Set(existing.map(function (m) { return (m.sortKey || 0) + "|" + m.sender + "|" + m.text; }));
    return newMsgs.filter(function (m) { return seen.has((m.sortKey || 0) + "|" + m.sender + "|" + m.text); });
  }

  function fmtStamp(msg) {
    return (msg.date || "") + " " + (msg.time || "");
  }

  function highlight(text, q) {
    const frag = document.createDocumentFragment();
    if (!q) { frag.appendChild(document.createTextNode(text)); return frag; }
    const lower = text.toLowerCase(), needle = q.toLowerCase();
    let i = 0, k;
    while ((k = lower.indexOf(needle, i)) !== -1) {
      frag.appendChild(document.createTextNode(text.slice(i, k)));
      const mark = document.createElement("mark");
      mark.textContent = text.slice(k, k + needle.length);
      frag.appendChild(mark);
      i = k + needle.length;
    }
    frag.appendChild(document.createTextNode(text.slice(i)));
    return frag;
  }

  function renderArchive() {
    const D = window.LuminaData;
    const host = el("section");
    host.appendChild(D.roomHead("Conversations Archive", "أرشيف المحادثات", "أرشيف للقراءة فقط — النصوص الأصلية محفوظة كما هي، بلا تحرير ولا اختصار."));

    const d = D.data();
    const sources = d.conversationSources || [];
    const allMsgs = (d.conversationMessages || []).slice().sort(function (a, b) { return (a.sortKey || 0) - (b.sortKey || 0); });

    if (!sources.length) {
      host.appendChild(D.emptyState(
        "الأرشيف لم يبدأ بعد",
        "لم تُستورد ملفات المحادثات بعد. يستوردها أمين المتحف من الاستوديو (نسخ ولصق النص الخام)، وتُحفظ هنا بالترتيب الزمني الكامل دون أي تغيير في النص."
      ));
      return host;
    }

    const tools = el("div", "archive-tools");
    const search = el("input");
    search.type = "search";
    search.placeholder = "ابحث في نص المحادثات…";
    search.setAttribute("aria-label", "بحث في الأرشيف");
    search.value = query;
    tools.appendChild(search);

    const tabs = el("div", "src-tabs");
    const allTab = el("button", "src-tab" + (activeSource === "all" ? " active" : ""), "الأرشيف الكامل");
    allTab.type = "button";
    allTab.addEventListener("click", function () { activeSource = "all"; rerender(); });
    tabs.appendChild(allTab);
    sources.forEach(function (s) {
      const t = el("button", "src-tab" + (activeSource === s.id ? " active" : ""), s.title || s.id);
      t.type = "button";
      t.addEventListener("click", function () { activeSource = s.id; rerender(); });
      tabs.appendChild(t);
    });
    tools.appendChild(tabs);
    host.appendChild(tools);

    const listBox = el("div", "msg-list");
    host.appendChild(listBox);

    const note = el("p", "archive-note",
      "الفترة الموثقة: 16 مايو 2026 — 20 يوليو 2026 · الأرشيف للقراءة فقط · النص الأصلي غير قابل للتعديل");
    host.appendChild(note);

    function paint() {
      listBox.innerHTML = "";
      let msgs = allMsgs;
      if (activeSource !== "all") msgs = msgs.filter(function (m) { return m.sourceId === activeSource; });
      if (query) {
        const q = query.toLowerCase();
        msgs = msgs.filter(function (m) {
          return (m.text || "").toLowerCase().includes(q) || (m.sender || "").toLowerCase().includes(q);
        });
      }
      if (!msgs.length) {
        listBox.appendChild(D.emptyState("لا نتائج", query ? "لا توجد رسائل تطابق البحث الحالي." : "لا رسائل في هذا المصدر بعد."));
        return;
      }
      // Render in pages of 400 to keep long archives smooth.
      const PAGE = 400;
      let shown = 0;
      function page() {
        const slice = msgs.slice(shown, shown + PAGE);
        slice.forEach(function (m) {
          const row = el("div", "msg");
          const head = el("div", "m-head");
          head.appendChild(el("span", "m-sender", m.sender || "غير معروف"));
          head.appendChild(el("span", "m-time", fmtStamp(m)));
          row.appendChild(head);
          const body = el("div", "m-text");
          body.appendChild(highlight(m.text || "", query));
          row.appendChild(body);
          listBox.appendChild(row);
        });
        shown += slice.length;
        if (shown < msgs.length) {
          const more = el("button", "btn-ghost", "عرض المزيد (" + (msgs.length - shown) + " رسالة)");
          more.type = "button";
          more.style.margin = "16px auto";
          more.style.display = "block";
          more.addEventListener("click", function () { more.remove(); page(); });
          listBox.appendChild(more);
        }
      }
      page();
    }

    let debounce = 0;
    search.addEventListener("input", function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { query = search.value.trim(); paint(); }, 250);
    });

    function rerender() { window.LuminaApp.rerender(); }

    paint();
    return host;
  }

  window.LuminaArchive = {
    render: renderArchive,
    parseConversation: parseConversation,
    findDuplicates: findDuplicates
  };
})();

