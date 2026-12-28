(function () {
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-s]"));
  var entries = nodes.map(function (el) {
    var t = el.querySelector(".term, .iname");
    var d = el.querySelector("p");
    var w = el.querySelector(".where");
    return { el: el, term: t ? t.textContent.trim() : "", desc: ((w ? w.textContent + " " : "") + (d ? d.textContent : "")).trim(), s: el.dataset.s };
  });
  var views = Array.prototype.slice.call(document.querySelectorAll(".view"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".switch a"));
  function show(name) {
    views.forEach(function (v) { v.hidden = v.dataset.view !== name; });
    tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.v === name)); });
  }
  function route(scroll) {
    var h = location.hash.slice(1);
    if (h === "personal" || h === "professional") {
      show(h);
      if (scroll) document.querySelector(".switch").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var el = h && document.getElementById(h);
    var v = el && el.closest && el.closest(".view");
    if (v) { show(v.dataset.view); if (scroll) el.scrollIntoView({ block: "start" }); }
    else if (!el) show("professional");
  }
  window.addEventListener("hashchange", function () { route(true); });
  route(false);
  function goTo(entry) {
    var v = entry.el.closest(".view");
    if (v && v.hidden) show(v.dataset.view);
    entry.el.classList.remove("hit");
    void entry.el.offsetWidth;
    entry.el.classList.add("hit");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    entry.el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }
  function find(t) {
    t = t.toLowerCase();
    return entries.filter(function (e) { return e.term.toLowerCase() === t; })[0] ||
           entries.filter(function (e) { return e.term.toLowerCase().indexOf(t) > -1; })[0];
  }

  document.querySelectorAll(".obj").forEach(function (b) {
    b.addEventListener("click", function () { var hit = find(b.dataset.term); if (hit) goTo(hit); });
  });

  // Highlight the section in view
  var links = Array.prototype.slice.call(document.querySelectorAll(".controls a"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["work", "penn", "off-the-clock", "photo-journal", "things-i-love", "community", "friends", "bucket-list", "menu", "contact"].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Instagram: fill in the handle to show the buttons
  var IG = "yoonjungg.choi";
  if (IG) document.querySelectorAll("[data-ig]").forEach(function (li) {
    li.hidden = false;
    li.querySelector("a").href = "https://www.instagram.com/" + IG + "/";
    var h = li.querySelector(".ig-handle"); if (h) h.textContent = "@" + IG;
  });

  // Rotating lines on the landing page
  (function () {
    var items = Array.prototype.slice.call(document.querySelectorAll(".muse-list li"));
    var count = document.getElementById("muse-count");
    var muse = document.getElementById("muse");
    if (items.length < 2) return;
    var i = 0, paused = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(n) {
      items[i].classList.remove("on"); items[i].setAttribute("aria-hidden", "true");
      i = (n + items.length) % items.length;
      items[i].classList.add("on"); items[i].removeAttribute("aria-hidden");
      count.textContent = (i + 1) + " / " + items.length;
    }
    document.getElementById("muse-next").addEventListener("click", function () { show(i + 1); });
    muse.addEventListener("mouseenter", function () { paused = true; });
    muse.addEventListener("mouseleave", function () { paused = false; });
    if (!reduce) setInterval(function () { if (!paused && !document.hidden) show(i + 1); }, 7000);
  })();

  // Friends by year tabs
  (function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".yr-tabs button"));
    var panels = Array.prototype.slice.call(document.querySelectorAll(".yr-panel"));
    function pick(y) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.year === y)); });
      panels.forEach(function (p) { p.hidden = p.dataset.year !== y; });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t.dataset.year); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
          n.focus(); pick(n.dataset.year);
        }
      });
    });
  })();
})();
