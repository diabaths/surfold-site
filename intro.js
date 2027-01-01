// The opening of the page: the recording fills the window, the camera stays close to the AI while it answers, moves to the
// tabs as they open and to the table, and then the window flies to its place in the page. Seen once per visit; not with
// reduced motion, and any key, scroll or click ends it.
(function () {
  "use strict";
  var root = document.documentElement, seen = false;
  try { seen = sessionStorage.getItem("surfold.seen") === "1"; } catch (e) {}
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!seen && !still && !location.hash) root.classList.add("opening");

  // seconds, the point of the recording in the middle (px of 1920 x 1020), how many of its px fit across
  var WIDE = [[0, 1575, 800, 800], [1.9, 1575, 800, 800], [2.4, 1575, 420, 800], [3.1, 1575, 420, 800], [3.5, 1575, 800, 800], [4.4, 1575, 780, 820], [5.0, 1560, 640, 900], [5.7, 960, 480, 1800], [7.2, 960, 510, 1920], [7.9, 900, 430, 1700], [9.3, 940, 480, 1780], [10.2, 960, 510, 1920], [99, 960, 510, 1920]];
  var TALL = [[0, 1650, 760, 560], [1.9, 1650, 760, 560], [2.4, 1650, 420, 560], [3.1, 1650, 420, 560], [3.5, 1650, 760, 560], [4.4, 1650, 740, 560], [5.0, 1650, 640, 560], [5.7, 760, 430, 1100], [7.2, 700, 480, 1300], [7.9, 560, 450, 1000], [9.3, 900, 510, 1500], [10.2, 960, 510, 1920], [99, 960, 510, 1920]];
  function at(keys, t) {
    var i = 1;
    while (i < keys.length - 1 && keys[i][0] < t) i++;
    var a = keys[i - 1], b = keys[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    k = k * k * (3 - 2 * k);
    return [1, 2, 3].map(function (n) { return a[n] + (b[n] - a[n]) * k; });
  }

  addEventListener("DOMContentLoaded", function () {
    var film = document.getElementById("film"), movie = document.getElementById("movie"), sheet = document.getElementById("sheet");
    var running = false, frame = 0, now = [960, 510, 1920];
    // The place of the film in the page, as if nothing had moved it.
    function slot() { var t = film.style.transform; film.style.transform = "none"; var r = film.getBoundingClientRect(); film.style.transform = t; return r; }
    function look(s) {
      var v = at(innerWidth < innerHeight ? TALL : WIDE, movie.currentTime), px = innerWidth / v[2], k = px * 1920 / s.width;
      film.style.transform = "translate(" + (innerWidth / 2 - v[0] * px - s.left) + "px," + (innerHeight / 2 - v[1] * px - s.top) + "px) scale(" + k + ")";
    }
    function step() { if (!running) return; look(slot()); frame = requestAnimationFrame(step); }
    function land(quick) {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      ["wheel", "touchmove", "keydown"].forEach(function (n) { removeEventListener(n, skip); });
      try { sessionStorage.setItem("surfold.seen", "1"); } catch (e) {}
      root.classList.add("landing");
      var from = film.style.transform;
      film.style.transform = "";
      var move = film.animate([{ transform: from }, { transform: "none" }], { duration: quick ? 500 : 1100, easing: "cubic-bezier(.65,0,.2,1)" });
      move.onfinish = move.oncancel = function () { root.classList.remove("opening", "landing", "rolling"); };
    }
    function skip() { root.classList.add("rolling"); movie.pause(); movie.currentTime = movie.duration || 0; land(true); }
    // Shown from its first moving picture on: before that it would be the still picture of the end, much too close.
    movie.addEventListener("playing", function () { root.classList.add("rolling"); });
    function begin() {
      running = true;
      root.classList.remove("rolling");
      scrollTo(0, 0);
      root.classList.add("opening");
      movie.currentTime = 0;
      step();
      ["wheel", "touchmove", "keydown"].forEach(function (n) { addEventListener(n, skip, { passive: true }); });
      var p = movie.play();
      if (p) p.catch(skip);
      // A slow connection: the page does not wait for a film.
      setTimeout(function () { if (running && movie.currentTime < .05) skip(); }, 2000);
    }
    movie.addEventListener("ended", function () { land(false); });
    sheet.addEventListener("click", skip);
    film.addEventListener("click", function () { if (running) skip(); });
    document.getElementById("again").addEventListener("click", function () { if (still) { movie.currentTime = 0; movie.play(); } else begin(); });
    if (!root.classList.contains("opening")) return;
    // Opened in a tab behind: it waits until somebody looks.
    if (!document.hidden) begin();
    else document.addEventListener("visibilitychange", function first() { document.removeEventListener("visibilitychange", first); begin(); });
  });
})();
