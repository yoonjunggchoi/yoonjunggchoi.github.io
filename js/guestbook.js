// Guestbook: friends' notes are kept in a Google Sheet and only appear here once approved there.
(function () {
  // Paste the web app link from Apps Script here (ends in /exec). While it is empty, the guestbook stays hidden.
  var ENDPOINT = "";
  if (!ENDPOINT) return;

  var section = document.getElementById("guestbook");
  var form = document.getElementById("gb-form");
  var list = document.getElementById("gb-notes");
  var state = document.getElementById("gb-state");
  var more = document.getElementById("gb-more");
  var status = document.getElementById("gb-status");
  var send = form.querySelector(".gb-send");
  var left = document.getElementById("gb-left");
  var PAGE = 6, notes = [], shown = 0;

  section.hidden = false;
  document.querySelector('.controls a[href="#guestbook"]').hidden = false;
  if (location.hash === "#guestbook") section.scrollIntoView({ block: "start" });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function when(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }
  function addPage() {
    notes.slice(shown, shown + PAGE).forEach(function (n) {
      var li = el("li", "gb-note");
      if (n.type === "cafe") {
        li.appendChild(el("span", "gb-kind", "café tip"));
        li.appendChild(el("span", "gb-cafe", n.cafe));
      }
      li.appendChild(el("p", "", n.note));
      var by = el("span", "gb-by", n.name);
      var d = when(n.date);
      if (d) by.appendChild(el("span", "gb-when", d));
      li.appendChild(by);
      list.appendChild(li);
    });
    shown = Math.min(shown + PAGE, notes.length);
    more.hidden = shown >= notes.length;
  }
  more.addEventListener("click", function () {
    var first = shown;
    addPage();
    var li = list.children[first];
    if (li) { li.tabIndex = -1; li.focus({ preventScroll: true }); }
  });

  function load() {
    fetch(ENDPOINT).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.ok) throw new Error(d.error);
      notes = d.notes;
      state.textContent = "The first page is still blank. Will you start it?";
      state.hidden = notes.length > 0;
      addPage();
    }).catch(function () { state.textContent = "The notes couldn’t load just now. You can still leave one."; });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
    }, { rootMargin: "800px 0px" });
    io.observe(section);
  } else load();

  // "a café tip" also asks which café
  function kind() {
    var cafe = form.elements.type.value === "cafe";
    document.getElementById("gb-cafe-row").hidden = !cafe;
    form.elements.cafe.required = cafe;
    document.getElementById("gb-note-label").textContent = cafe ? "What to order, or why you love it" : "Your note";
  }
  form.addEventListener("change", kind);
  kind();
  function count() { left.textContent = form.elements.note.value.length + " / " + form.elements.note.maxLength; }
  form.elements.note.addEventListener("input", count);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    status.textContent = "Sending…";
    fetch(ENDPOINT, { method: "POST", body: new URLSearchParams(new FormData(form)) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) throw new Error(d.error);
        form.reset(); kind(); count();
        status.textContent = "Thank you! I’ll read it soon.";
      })
      .catch(function () { status.textContent = "That didn’t go through. Your note is still here, so please try again."; })
      .then(function () { send.disabled = false; });
  });
})();
