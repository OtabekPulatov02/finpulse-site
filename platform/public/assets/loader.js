/* Configurable Lottie loader. Server injects <script type="application/json" id="fp-loader-data">{mode, anim}</script>.
   mode full: plays to the end AND waits for window load. mode short: hides as soon as the page is loaded (min 500 ms). */
(function () {
  var L = document.getElementById("fp-loader"), J = document.getElementById("fp-loader-data");
  if (!L || !J) return;
  var C; try { C = JSON.parse(J.textContent); } catch (e) { L.remove(); return; }
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches, full = C.mode !== "short";
  var played = !full, loaded = document.readyState === "complete", gone = false, an = null, t0 = Date.now();
  function hide() {
    if (gone || !played || !loaded) return;
    var wait = full ? 0 : Math.max(0, 500 - (Date.now() - t0));
    gone = true;
    setTimeout(function () {
      L.classList.add("out"); L.setAttribute("aria-busy", "false"); document.documentElement.classList.remove("fp-wait");
      setTimeout(function () { if (an) an.destroy(); L.remove(); }, 500);
    }, wait);
  }
  function done() { played = true; hide(); }
  function play() {
    if (!window.lottie || !C.anim) { done(); return; }
    an = lottie.loadAnimation({ container: L.firstElementChild, renderer: "svg", loop: !full, autoplay: !RM, animationData: C.anim });
    if (RM) { an.goToAndStop(an.totalFrames - 1, true); setTimeout(done, 400); } else if (full) an.addEventListener("complete", done);
  }
  document.documentElement.classList.add("fp-wait");
  var s = document.createElement("script"); s.src = "/assets/lottie_light.min.js"; s.async = true; s.onload = play; s.onerror = done; document.head.appendChild(s);
  addEventListener("load", function () { loaded = true; hide(); });
  setTimeout(function () { played = true; loaded = true; hide(); }, 8000);
})();
