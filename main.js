// Shared script: scroll progress bar + quotes.
// Add or edit quotes here; the Quotes page and the home-page quote both read this list.
var QUOTES = [
  { q: "\"We can easily forgive a child who is afraid of the dark; the real tragedy of life is when men are afraid of the light.\"", who: "Plato" },
  { q: "\"The burned hand teaches best. After that advice about fire goes to the heart.\"", who: "Gandalf the Grey" },
  { q: "\"Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.\"", who: "Albus Dumbledore" },
  { q: "\"The point is not to pay back kindness but to pass it on.\"", who: "Julia Alvarez" },
  { q: "\"When life shuts a door ... open it again. It's a door. That's how they work.\"", who: "God knows but I like them" },
  { q: "\"You can cut all the flowers but you cannot stop keep spring from coming.\"", who: "Pablo Neruda" },
  { q: "\"Cool, cool, cool, cool, cool. No doubt, no doubt, no doubt\"", who: "Jake Peralta, Brooklyn 99" },
  { q: "\"It is possible to commit no mistakes and still lose. That is not a weakness; that is life.\"", who: "Jean Luc Picard, Star Trek" },
  { q: "\"I don't even have a pla\"", who: "Phoebe Buffay, Friends" },
  { q: "\"The first principle is that you must not fool yourself - and you are the easiest person to fool.\"", who: "Richard Feynman" }
];

(function () {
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

  // home-page quote
  var home = document.getElementById("home-quote");
  if (home) {
    var showRandom = function () {
      var item = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      home.querySelector("blockquote").textContent = item.q;
      home.querySelector(".who").textContent = item.who;
    };
    showRandom();
    var again = document.getElementById("another");
    if (again) again.addEventListener("click", function (e) { e.preventDefault(); showRandom(); });
  }

  // quotes page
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
      var i;
      do { i = Math.floor(Math.random() * QUOTES.length); } while (i === last && QUOTES.length > 1);
      last = i;
      var prev = list.querySelector(".picked");
      if (prev) prev.classList.remove("picked");
      var li = document.getElementById("q" + i);
      li.classList.add("picked");
      li.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }
})();
