// The moving parts of the page: the film at the top with its three pages, the way through the barrel, the layers, the water.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var ease = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };

  // ---- the top: typed requests, three pages open, and fold
  var hero = $("hero"), typed = $("typed"), ask = typed.parentNode, sea = $("sea"), hold = $("hold");
  var steps = [
    { text: "Open Teahupo‘o, Mavericks and Nazaré", scene: "split", stay: 3600 },
    { text: "Compare the open tabs", scene: "fold", stay: 6200 },
    { text: "", scene: "wide", stay: 2400 }
  ];
  var paused = still, seen = true, step = 0, letter = 0, timer = 0;
  function next(ms) { clearTimeout(timer); timer = setTimeout(play, ms); }
  function play() {
    if (paused || !seen) return;
    var s = steps[step];
    if (letter < s.text.length) { typed.textContent = s.text.slice(0, ++letter); return next(34 + (letter * 37) % 41); }
    ask.classList.add("sent");
    timer = setTimeout(function () {
      ask.classList.remove("sent");
      typed.textContent = "";
      hero.dataset.scene = s.scene;
      step = (step + 1) % steps.length;
      letter = 0;
      next(s.stay);
    }, s.text ? 420 : 0);
  }
  function run(video, on) { if (on) { var p = video.play(); if (p) p.catch(function () {}); } else video.pause(); }
  function label() { hold.textContent = paused ? "Play" : "Pause"; run(sea, !paused && seen); }
  hold.addEventListener("click", function () { paused = !paused; label(); clearTimeout(timer); if (!paused) play(); });
  if (still) { hero.dataset.scene = "fold"; typed.textContent = "Compare the open tabs"; }
  label();
  next(1500);

  // ---- films play only while somebody can see them
  var movie = $("movie"), walk = $("walk"), last = $("start"), wet = false;
  var eye = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (e.target === hero) { seen = e.isIntersecting; label(); clearTimeout(timer); if (seen && !paused) next(600); }
      else if (e.target === last) { wet = e.isIntersecting; if (wet) flow(); }
      else if (!still) run(e.target, e.isIntersecting);
    });
  }, { threshold: .05 });
  [hero, walk, last].forEach(function (n) { eye.observe(n); });
  if (still) { movie.controls = true; walk.preload = "none"; }

  // ---- through the barrel: the hole of the wave stays in the middle while it grows
  var tunnel = $("tunnel"), barrel = $("barrel"), light = $("light"), film = $("film"), title = $("through"), stack = $("stack");
  var HOLE = [.4915, .468], filming = false;
  function scroll() {
    var W = innerWidth, H = innerHeight, box = tunnel.getBoundingClientRect();
    if (box.top < H && box.bottom > -H) {
      var p = still ? 1 : clamp(-box.top / (box.height - H)), way = ease(p / .68);
      var base = Math.max(W / 2016, H / 1152), k = base * Math.exp(way * Math.log(16));
      // At the start the picture fills the window; the hole moves to the middle on the way.
      var x0 = (W - 2016 * base) / 2 + HOLE[0] * 2016 * base, y0 = (H - 1152 * base) / 2 + HOLE[1] * 1152 * base;
      var x = x0 + (W / 2 - x0) * ease(p / .3), y = y0 + (H / 2 - y0) * ease(p / .3);
      barrel.style.transform = "translate(" + (x - HOLE[0] * 2016 * k) + "px," + (y - HOLE[1] * 1152 * k) + "px) scale(" + k + ")";
      light.style.opacity = ease((p - .46) / .2);
      title.style.opacity = 1 - ease((p - .16) / .16);
      var f = ease((p - .3) / .52);
      film.style.transform = "translate(-50%,-50%) scale(" + f + ")";
      film.style.visibility = f > .01 ? "visible" : "hidden";
      var on = p > .6 && box.bottom > H * .25;
      if (on !== filming) { filming = on; if (on) movie.currentTime = 0; if (!still) run(movie, on); }
    } else if (filming) { filming = false; run(movie, false); }
    var s = stack.parentNode.getBoundingClientRect();
    if (s.top < H && s.bottom > 0) stack.style.setProperty("--gap", still ? 1 : .18 + .82 * ease((H * .75 - s.top) / (H * .8)));
  }
  var asked = false;
  function soon() { if (!asked) { asked = true; requestAnimationFrame(function () { asked = false; scroll(); }); } }
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  scroll();

  // ---- the last wave: the picture flows slowly, and a little more near the pointer
  var canvas = $("water"), pic = $("still"), gl = null, at = {}, mouse = [-9, -9];
  function wake() {
    gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return false;
    var V = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}";
    var F = "precision highp float;varying vec2 u;uniform sampler2D s;uniform float t;uniform vec2 c,o,m;uniform float a;" +
      "void main(){vec2 q=u*c+o;vec2 h=vec2(.335,.72);vec2 d=q-h;d.x*=1.75;float r=length(d);float w=atan(d.y,d.x);" +
      "float sea=smoothstep(.30,.55,q.y+.25*smoothstep(.1,.6,q.x)*(1.-smoothstep(.6,1.,q.x)));" +
      "vec2 f=vec2(sin(r*46.-t*1.5+w*3.),cos(r*38.-t*1.3+w*2.))*.0026;" +
      "f+=vec2(sin(q.y*64.+t*1.25+sin(q.x*17.)),cos(q.x*41.+t*.9))*.0019;" +
      "vec2 g=u-m;g.x*=a;f+=normalize(g+1e-5)*sin(length(g)*70.-t*5.)*.004*exp(-length(g)*9.);" +
      "gl_FragColor=texture2D(s,q+f*(.25+sea));}";
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]].forEach(function (x) { var sh = gl.createShader(x[0]); gl.shaderSource(sh, x[1]); gl.compileShader(sh); gl.attachShader(prog, sh); });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    ["t", "c", "o", "m", "a"].forEach(function (n) { at[n] = gl.getUniformLocation(prog, n); });
    return true;
  }
  var flowing = false;
  function flow() {
    if (still || flowing || !wet || !pic.complete || !pic.naturalWidth) return;
    if (!gl && !wake()) { canvas.remove(); flow = function () {}; return; }
    flowing = true;
    requestAnimationFrame(function draw(now) {
      if (!wet) { flowing = false; return; }
      var w = Math.min(1920, canvas.clientWidth), h = Math.round(w * canvas.clientHeight / canvas.clientWidth);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      // The same cut as object-fit: cover at 30% 50%.
      var own = 1.75, have = w / h, cx = have > own ? 1 : have / own, cy = have > own ? own / have : 1;
      gl.uniform2f(at.c, cx, cy); gl.uniform2f(at.o, (1 - cx) * .3, (1 - cy) * .5);
      gl.uniform1f(at.t, now / 1000); gl.uniform2f(at.m, mouse[0], mouse[1]); gl.uniform1f(at.a, have);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(draw);
    });
  }
  pic.addEventListener("load", function () { flow(); });
  last.addEventListener("pointermove", function (e) { var r = canvas.getBoundingClientRect(); mouse = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; });
  last.addEventListener("pointerleave", function () { mouse = [-9, -9]; });
})();
