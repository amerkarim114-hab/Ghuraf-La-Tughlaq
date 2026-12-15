/* ============================================================
   LUMINA HABIBA — Cinematic Entrance
   Stillness → title reveal → light sweep → threshold → museum.
   8–12s max, always skippable, reduced-motion aware, no autoplay sound.
   ============================================================ */
(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function run(onEnter) {
    const entrance = document.getElementById("entrance");
    const skipBtn = document.getElementById("enter-museum");
    if (!entrance) { onEnter(); return; }

    let finished = false;
    const timers = [];

    function finish() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      entrance.classList.add("done");
      window.LuminaData.setPref("returning", true);
      setTimeout(function () { entrance.remove(); }, REDUCED ? 50 : 1500);
      onEnter();
    }

    skipBtn.addEventListener("click", finish);

    if (REDUCED) {
      // Clean static reveal: everything visible, short path in.
      entrance.querySelectorAll(".fade-step").forEach(function (n) { n.classList.add("shown"); });
      timers.push(setTimeout(finish, 1200));
      return;
    }

    const returning = !!window.LuminaData.prefs().returning;
    const pace = returning ? 0.45 : 1; // returning visitors get a shorter path

    // Sequence (max ~10.5s full, ~4.5s returning)
    timers.push(setTimeout(function () { show(1); }, 700 * pace));
    timers.push(setTimeout(function () { show(2); }, 1900 * pace));
    timers.push(setTimeout(function () { entrance.classList.add("sweep"); }, 2600 * pace));
    timers.push(setTimeout(function () { show(3); }, 3600 * pace));
    timers.push(setTimeout(function () { show(4); }, 5600 * pace));
    // Auto-enter after the full sequence; the skip button is always available.
    timers.push(setTimeout(finish, 10500 * pace));

    function show(step) {
      entrance.querySelectorAll('[data-step="' + step + '"]').forEach(function (n) {
        n.classList.add("shown");
      });
    }
  }

  window.LuminaEntrance = { run: run };
})();

