/* ============================================================
   LUMINA HABIBA — Content Store
   Immutable seed (content.json) + curator overrides (localStorage).
   Zero duplication: one record, one id, one place.
   ============================================================ */
(function () {
  "use strict";

  const OVERRIDE_KEY = "lumina-content-v1";
  const PREFS_KEY = "lumina-prefs-v1";

  const SEED_URL = "content.json";

  const EMPTY = {
    version: 1,
    museum: { title: "Lumina Habiba", curator: "Amer Karim" },
    timelineStages: [],
    images: [],
    memories: [],
    letters: [],
    tracks: [],
    playlists: [],
    decorations: [],
    conversationSources: [],
    conversationMessages: []
  };

  let doc = null;
  let listeners = [];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function uid(prefix) {
    return (prefix || "rec") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  async function load() {
    let seed = clone(EMPTY);
    try {
      const unlocked = sessionStorage.getItem("lumina-unlocked-v1");
      if (unlocked) {
        seed = Object.assign(clone(EMPTY), JSON.parse(unlocked));
      } else {
        const res = await fetch(SEED_URL, { cache: "no-store" });
        if (res.ok) seed = Object.assign(clone(EMPTY), await res.json());
      }
    } catch (e) {
      /* locked, file:// or offline: start from the empty, honest state */
    }
    let override = null;
    try { override = JSON.parse(localStorage.getItem(OVERRIDE_KEY) || "null"); } catch (e) {}
    doc = override ? Object.assign(clone(EMPTY), override) : seed;
    return doc;
  }

  function data() { return doc; }

  function save() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(doc));
    } catch (e) {
      return { ok: false, error: "storage-full" };
    }
    listeners.forEach(function (fn) { try { fn(doc); } catch (e) {} });
    return { ok: true };
  }

  function onChange(fn) { listeners.push(fn); }

  function add(collection, record) {
    if (!Array.isArray(doc[collection])) doc[collection] = [];
    record.id = record.id || uid(collection.slice(0, 3));
    record.createdAt = record.createdAt || new Date().toISOString();
    record.updatedAt = new Date().toISOString();
    doc[collection].push(record);
    return record;
  }

  function update(collection, id, patch) {
    const list = doc[collection] || [];
    const rec = list.find(function (r) { return r.id === id; });
    if (!rec) return null;
    Object.assign(rec, patch, { updatedAt: new Date().toISOString() });
    return rec;
  }

  function remove(collection, id) {
    const list = doc[collection] || [];
    const i = list.findIndex(function (r) { return r.id === id; });
    if (i >= 0) list.splice(i, 1);
  }

  function exportJSON() {
    return JSON.stringify(doc, null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null) throw new Error("bad-json");
    doc = Object.assign(clone(EMPTY), parsed);
    return save();
  }

  function resetToSeed() {
    localStorage.removeItem(OVERRIDE_KEY);
    return load().then(function () {
      listeners.forEach(function (fn) { try { fn(doc); } catch (e) {} });
    });
  }

  /* ---------- preferences (visitor name, sound, returning visitor) ---------- */
  function prefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"); } catch (e) { return {}; }
  }
  function setPref(key, value) {
    const p = prefs(); p[key] = value;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
  }

  /* ---------- rendering helpers (escape by construction) ---------- */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function emptyState(title, body) {
    const box = el("div", "empty-state");
    box.appendChild(el("div", "ornament", "· · ·"));
    box.appendChild(el("h3", null, title));
    box.appendChild(el("p", null, body));
    return box;
  }

  function roomHead(overline, title, sub) {
    const head = el("div", "room-head");
    head.appendChild(el("p", "room-overline", overline));
    head.appendChild(el("h2", "room-title", title));
    if (sub) head.appendChild(el("p", "room-sub", sub));
    head.appendChild(el("div", "room-rule"));
    return head;
  }

  function fmtTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
  }

  window.LuminaData = {
    load: load,
    data: data,
    save: save,
    add: add,
    update: update,
    remove: remove,
    onChange: onChange,
    exportJSON: exportJSON,
    importJSON: importJSON,
    resetToSeed: resetToSeed,
    prefs: prefs,
    setPref: setPref,
    el: el,
    emptyState: emptyState,
    roomHead: roomHead,
    fmtTime: fmtTime,
    uid: uid
  };
})();

