// The small window on the page. Everything in it is made up; nothing is loaded or sent.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var laptops = [
    { tab: "Nimbus 14", url: "shop-one.example/nimbus-14", price: "€899", weight: "1.3 kg", battery: "15 hours" },
    { tab: "Kestrel Pro", url: "shop-two.example/kestrel-pro", price: "€1,049", weight: "1.1 kg", battery: "12 hours" },
    { tab: "Harbor 15", url: "shop-three.example/harbor-15", price: "€749", weight: "1.8 kg", battery: "9 hours" }
  ];
  var run = 0;
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function tabs(names, on) { $("tabs").replaceChildren.apply($("tabs"), names.map(function (n, i) { return el("div", n, "tab" + (i === on ? " on" : "")); })); }
  function show(url) { $("addr").textContent = url; $("page").replaceChildren.apply($("page"), [].slice.call(arguments, 1)); }
  function say(q, a) { $("q").textContent = q; $("a").textContent = a; }
  function later(ms, fn) { var mine = run; setTimeout(function () { if (mine === run) fn(); }, ms); }

  function laptop(i, mark) {
    var l = laptops[i], p = el("p");
    ["price", "weight", "battery"].forEach(function (k, n) {
      p.append(["Now ", ". It weighs ", " and runs for "][n]);
      p.append(mark === k ? el("mark", l[k]) : l[k]);
    });
    p.append(" on one charge. Delivered in two days.");
    tabs(laptops.map(function (x) { return x.tab; }), i);
    show(l.url, el("h3", l.tab), p);
  }
  function video(title, by, url, from, to) {
    var pic = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pic.setAttribute("viewBox", "0 0 320 160"); pic.setAttribute("class", "screen"); pic.setAttribute("aria-hidden", "true");
    [["rect", { width: 320, height: 160, fill: from }], ["circle", { cx: 160, cy: 74, r: 34, fill: to }], ["path", { d: "M150 58v32l28-16z", fill: from }], ["path", { d: "M0 128c50-26 90-20 140 2s110 20 180-10v40H0z", fill: to }]]
      .forEach(function (s) { var n = document.createElementNS(pic.namespaceURI, s[0]); Object.keys(s[1]).forEach(function (k) { n.setAttribute(k, s[1][k]); }); pic.append(n); });
    show(url, pic, el("h3", title), el("p", by));
  }
  function cover() { video("Low Tide (loop cover)", "Milo Reyes. Recorded in one take with a loop pedal and a borrowed bass.", "video.example/low-tide-cover", "#4a0a1e", "#f9772e"); }

  var acts = {
    fold: function () {
      laptop(0); say("Fold these three tabs", "Reading 3 pages...");
      later(900, function () {
        [].forEach.call($("tabs").children, function (t) { t.classList.remove("on"); t.classList.add("gone"); });
        later(460, function () {
          tabs(["Fold: 3 laptops"], 0);
          var t = el("table"), h = el("thead"), b = el("tbody"), r = el("tr");
          r.append(el("td"));
          laptops.forEach(function (l) { r.append(el("th", l.tab)); });
          h.append(r);
          ["Price", "Weight", "Battery"].forEach(function (name) {
            var row = el("tr"), k = name.toLowerCase();
            row.append(el("th", name));
            laptops.forEach(function (l, i) {
              var c = el("td"), v = el("button", l[k]);
              v.type = "button"; v.title = "See it in the page";
              v.addEventListener("click", function () { run++; laptop(i, k); $("a").textContent = "This is where " + l[k] + " comes from."; });
              c.append(v); row.append(c);
            });
            b.append(row);
          });
          t.append(h, b);
          show("Fold", t);
          $("a").textContent = "9 values, all found in their pages. Click one to see where it comes from.";
        });
      });
    },
    open: function () {
      tabs(["Low Tide (loop cover)"], 0); cover(); say("Open the original song", "Searching the web for: Low Tide original");
      later(1300, function () {
        tabs(["Low Tide (loop cover)", "Low Tide, 1974"], 1);
        video("Low Tide, 1974", "The Harbor Lights. The first recording.", "video.example/low-tide-1974", "#0d4a5c", "#ffb640");
        $("a").textContent = "This is a cover. The first recording is by The Harbor Lights, from 1974.\n\nOpened in a new tab: Low Tide, 1974";
      });
    },
    who: function () {
      tabs(["Low Tide (loop cover)"], 0); cover(); say("What does he play on?", "Reading the page...");
      later(700, function () { $("a").textContent = "Milo Reyes uses a loop pedal and a borrowed bass, and recorded it in one take."; });
    }
  };
  var buttons = [].slice.call(document.querySelectorAll("[data-do]"));
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      run++;
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      acts[b.dataset.do]();
    });
  });
  laptop(0);
  say("", "Three laptops are open in three tabs. Pick a request above.");
})();
