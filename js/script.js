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
  function set(name) {
    views.forEach(function (v) { settle(v); v.hidden = v.dataset.view !== name; });
    tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.v === name)); });
  }
  function settle(v) {
    clearTimeout(v.fading);
    v.classList.remove("enter", "leave");
    v.style.top = "";
    v.inert = false;
  }
  // Switch sides with a soft crossfade: the old side fades out on top while the new one fades in
  function show(name, still) {
    var from = views.filter(function (v) { return !v.hidden && !v.classList.contains("leave"); })[0];
    set(name);
    var to = views.filter(function (v) { return !v.hidden; })[0];
    if (still || !from || !to || from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    from.style.top = to.offsetTop + "px";
    from.inert = true;
    from.hidden = false;
    from.classList.add("leave");
    to.classList.add("enter");
    from.fading = setTimeout(function () { settle(from); from.hidden = true; }, 450);
    to.fading = setTimeout(function () { settle(to); }, 600);
  }
  function route(scroll) {
    var h = location.hash.slice(1);
    if (h === "personal" || h === "professional") {
      show(h, !scroll);
      if (scroll) document.querySelector(".switch").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var el = h && document.getElementById(h);
    var v = el && el.closest && el.closest(".view");
    if (v) { show(v.dataset.view, !scroll); if (scroll) el.scrollIntoView({ block: "start" }); }
    else if (!el) show("professional", !scroll);
  }
  window.addEventListener("hashchange", function () { route(true); });
  route(false);
  function goTo(entry) {
    var v = entry.el.closest(".view");
    if (v && v.hidden) set(v.dataset.view);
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
    ["now", "work", "penn", "off-the-clock", "photo-journal", "things-i-love", "community", "friends", "bucket-list", "menu", "contact"].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Finished bucket list items: draw the line when the item scrolls into view
  (function () {
    var done = Array.prototype.slice.call(document.querySelectorAll(".bucket-col li.done"));
    done.forEach(function (li) {
      var s = document.createElement("span");
      s.className = "sr-only"; s.textContent = "Done";
      li.appendChild(s);
    });
    if (!done.length || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove("wait"); io.unobserve(en.target); } });
    }, { threshold: 1 });
    done.forEach(function (li) { li.classList.add("wait"); io.observe(li); });
  })();

  // Copy button beside the email address
  (function () {
    var button = document.querySelector(".copy");
    var said = document.querySelector(".copy-said");
    if (!button || !said) return;
    var address = button.dataset.copy, timer;
    button.hidden = false;
    function show(ok) {
      button.textContent = ok ? "copied" : "copy";
      button.classList.toggle("done", ok);
      said.textContent = ok ? "Email address copied" : "Could not copy. The address is " + address;
      clearTimeout(timer);
      timer = setTimeout(function () { button.textContent = "copy"; button.classList.remove("done"); said.textContent = ""; }, 2000);
    }
    // Older browsers, or ones that block the clipboard
    function fallback() {
      var box = document.createElement("textarea"), ok = false;
      box.value = address;
      box.setAttribute("readonly", "");
      box.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(box);
      box.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      box.remove();
      button.focus({ preventScroll: true });
      show(ok);
    }
    button.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(address).then(function () { show(true); }, fallback);
      else fallback();
    });
  })();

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

  // Photo journal: click a photo to open it larger
  (function () {
    var photos = Array.prototype.slice.call(document.querySelectorAll(".journal .ph.has-photo"));
    if (!photos.length || !window.HTMLDialogElement) return;
    var root = document.documentElement;
    var pop = document.createElement("dialog");
    pop.className = "photo-pop";
    pop.innerHTML = '<img alt=""><p></p><button type="button" class="photo-close" aria-label="Close photo"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3 L15 15 M15 3 L3 15"/></svg></button>';
    document.body.appendChild(pop);
    var big = pop.querySelector("img"), words = pop.querySelector("p");
    big.addEventListener("load", function () {
      big.style.setProperty("--ratio", big.naturalWidth / big.naturalHeight);
      big.style.setProperty("--natural", big.naturalWidth);
    });
    function open(figure) {
      var img = figure.querySelector("img");
      var cap = figure.parentNode.querySelector(".cap");
      var text = cap ? cap.textContent.trim() : "";
      if (img.naturalWidth) {
        big.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
        big.style.setProperty("--natural", img.naturalWidth);
      }
      big.src = img.currentSrc || img.src;
      big.alt = img.alt || text;
      words.textContent = text;
      pop.setAttribute("aria-label", text || "Photo");
      // Keep the page still behind the photo, without a jump where the scrollbar was
      document.body.style.paddingRight = (window.innerWidth - root.clientWidth) + "px";
      root.classList.add("photo-open");
      pop.showModal();
    }
    // Click anywhere, or press Escape, to close
    pop.addEventListener("click", function () { pop.close(); });
    pop.addEventListener("close", function () {
      root.classList.remove("photo-open");
      document.body.style.paddingRight = "";
    });
    photos.forEach(function (figure) {
      var cap = figure.parentNode.querySelector(".cap");
      figure.classList.add("opens");
      figure.tabIndex = 0;
      figure.setAttribute("role", "button");
      figure.setAttribute("aria-label", "Open photo larger" + (cap ? ": " + cap.textContent.trim() : ""));
      figure.addEventListener("click", function () { open(figure); });
      figure.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(figure); }
      });
    });
  })();
})();
