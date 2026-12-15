// Shared script: theme toggle, scroll progress bar, quotes.
// Add or edit quotes here; the Quotes page and the home-page quote both read this list.
// Write quotes without quotation marks: the page adds curly quotes itself.
var QUOTES = [
  { q: "We can easily forgive a child who is afraid of the dark; the real tragedy of life is when men are afraid of the light.", who: "Plato" },
  { q: "The burned hand teaches best. After that, advice about fire goes to the heart.", who: "Gandalf the Grey" },
  { q: "Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.", who: "Albus Dumbledore" },
  { q: "The point is not to pay back kindness but to pass it on.", who: "Julia Alvarez" },
  { q: "When life shuts a door… open it again. It's a door. That's how they work.", who: "God knows, but I like them" },
  { q: "You can cut all the flowers but you cannot keep spring from coming.", who: "Pablo Neruda" },
  { q: "Cool, cool, cool, cool, cool. No doubt, no doubt, no doubt.", who: "Jake Peralta, Brooklyn Nine-Nine" },
  { q: "It is possible to commit no mistakes and still lose. That is not a weakness; that is life.", who: "Jean-Luc Picard, Star Trek" },
  { q: "I don't even have a pla", who: "Phoebe Buffay, Friends" },
  { q: "The first principle is that you must not fool yourself, and you are the easiest person to fool.", who: "Richard Feynman" },
  { q: "What I cannot create, I do not understand.", who: "Richard Feynman" }
];

(function () {
  var root = document.documentElement;

  var toggle = document.getElementById("theme-toggle");
  function current() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function label() { if (toggle) toggle.textContent = current() === "dark" ? "☀ light" : "☾ dark"; }
  if (toggle) {
    label();
    toggle.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      label();
    });
  }

  // progress bar
  var bar = document.getElementById("bar");
  if (bar) {
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
      bar.style.setProperty("--p", p + "%");
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function randomIndex(avoid) {
    var i;
    do { i = Math.floor(Math.random() * QUOTES.length); } while (i === avoid && QUOTES.length > 1);
    return i;
  }

  // home-page quote
  var home = document.getElementById("home-quote");
  if (home) {
    var shown = -1;
    var showRandom = function () {
      shown = randomIndex(shown);
      home.querySelector("blockquote").textContent = "“" + QUOTES[shown].q + "”";
      home.querySelector(".who").textContent = QUOTES[shown].who;
    };
    showRandom();
    var again = document.getElementById("another");
    if (again) again.addEventListener("click", showRandom);
  }

  var list = document.getElementById("quotes");
  if (list) {
    list.innerHTML = QUOTES.map(function (item, i) {
      return '<li id="q' + i + '"><blockquote><span>' + esc(item.q) + '</span></blockquote>' +
             '<div class="who">' + esc(item.who) + "</div></li>";
    }).join("");
    var count = document.getElementById("quote-count");
    if (count) count.textContent = QUOTES.length + " quotes";
    var pick = document.getElementById("pick");
    var last = -1;
    if (pick) pick.addEventListener("click", function () {
      last = randomIndex(last);
      var prev = list.querySelector(".picked");
      if (prev) prev.classList.remove("picked");
      var li = document.getElementById("q" + last);
      li.classList.add("picked");
      list.classList.add("picking");
      li.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    document.addEventListener("click", function (e) {
      if (e.target !== pick && !list.contains(e.target)) {
        list.classList.remove("picking");
        var p = list.querySelector(".picked");
        if (p) p.classList.remove("picked");
      }
    });
  }
})();
