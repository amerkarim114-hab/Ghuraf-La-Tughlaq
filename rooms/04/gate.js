/* LUMINA HABIBA — gate. AES-GCM 256, key derived from the password with PBKDF2-SHA256.
   The museum content exists only as ciphertext (content.json.enc). Decryption happens
   locally in the browser; nothing is sent anywhere and nothing is readable without the password. */
(function () {
  "use strict";
  var SALT_B64 = "eKv+KB2dINHT6YJmXQQuag==";
  var ITER = 600000;
  var SS_KEY = "lumina-unlocked-v1";

  function b64ToBuf(b) { var s = atob(b), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }

  var KEY_KEY = "lumina-key-v1";
  var b64FromKey = null;

  function deriveKey(pass) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"])
      .then(function (m) {
        return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(b64ToBuf(SALT_B64)), iterations: ITER }, m, 256);
      })
      .then(function (bits) {
        var raw = new Uint8Array(bits), s = "";
        for (var i = 0; i < raw.length; i++) s += String.fromCharCode(raw[i]);
        b64FromKey = btoa(s);
        return crypto.subtle.importKey("raw", bits, { name: "AES-GCM" }, false, ["decrypt"]);
      });
  }

  function unlock(pass) {
    return fetch("content.json.enc", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("missing"); return r.arrayBuffer(); })
      .then(function (buf) {
        var iv = new Uint8Array(buf, 0, 12), ct = buf.slice(12);
        return deriveKey(pass).then(function (key) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, ct); });
      })
      .then(function (plain) { return new TextDecoder().decode(plain); });
  }

  var form = document.getElementById("gate-form");
  var input = document.getElementById("gate-pass");
  var btn = document.getElementById("gate-btn");
  var err = document.getElementById("gate-err");

  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = input.value;
    if (!pass) return;
    btn.disabled = true; btn.textContent = "بيفتح…"; err.hidden = true;
    unlock(pass).then(function (text) {
      try { sessionStorage.setItem(SS_KEY, text); } catch (e) {}
      try { sessionStorage.setItem(KEY_KEY, b64FromKey); } catch (e) {}
      location.replace("museum.html");
    }).catch(function () {
      btn.disabled = false; btn.textContent = "افتح المتحف";
      err.textContent = "كلمة السر مش مظبوطة. جرّب تاني.";
      err.hidden = false;
      input.select();
    });
  });

  try {
    if (sessionStorage.getItem(SS_KEY) && !/museum/.test(location.pathname)) { location.replace("museum.html"); }
  } catch (e) {}

  /* ---------- encrypted assets (photos, audio, video) ---------- */
  var cache = {};
  function keyPromise() {
    var b = sessionStorage.getItem(KEY_KEY);
    if (!b) return Promise.reject(new Error("locked"));
    var s = atob(b), a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return crypto.subtle.importKey("raw", a.buffer, { name: "AES-GCM" }, false, ["decrypt"]);
  }
  function blobUrl(path) {
    if (cache[path]) return cache[path];
    cache[path] = keyPromise().then(function (key) {
      return fetch(path + ".enc", { cache: "force-cache" }).then(function (r) {
        if (!r.ok) throw new Error("missing " + path);
        return r.arrayBuffer();
      }).then(function (buf) {
        var iv = new Uint8Array(buf, 0, 12);
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, buf.slice(12));
      }).then(function (plain) {
        var type = /\.(mp4)$/i.test(path) ? "video/mp4" : /\.(ogg|opus|m4a|mp3)$/i.test(path) ? "audio/mpeg" : "image/jpeg";
        return URL.createObjectURL(new Blob([plain], { type: type }));
      });
    });
    return cache[path];
  }
  window.LuminaGate = {
    url: blobUrl,
    img: function (node, path) { if (!path) return; blobUrl(path).then(function (u) { node.src = u; }).catch(function () {}); },
    media: function (node, path) { if (!path) return; blobUrl(path).then(function (u) { node.src = u; try { node.load(); } catch (e) {} }).catch(function () {}); }
  };
})();
