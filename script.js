console.log("changelog_2026 script loaded");

// "December 4, 2026" -> "Dec 2026"; anything else is returned unchanged.
function toMonth(text) {
  var m = /^\s*([A-Za-z]+)\s+\d{1,2},\s*(\d{4})\s*$/.exec(text);
  return m ? m[1].slice(0, 3) + " " + m[2] : text;
}

var idCount = 0;

// Where a heading should land: just below the sticky filter bar once it is stuck
// (its CSS top already clears the site nav), even if it isn't stuck yet.
function topOffset() {
  var bar = document.querySelector(".cl26-filters");
  if (!bar) return 16;
  return (parseFloat(window.getComputedStyle(bar).top) || 0) + bar.offsetHeight + 16;
}

// Fill the index with one link per update heading on the visible page.
// Returns null when the visible items haven't changed, so the links (and their
// running colour transitions) are kept instead of being rebuilt mid-fade.
function buildIndex(list, nav, tpl, shown) {
  var all = list.querySelectorAll(".w-dyn-item");
  var items = [];
  for (var n = 0; n < all.length; n++) {
    if (all[n].offsetParent !== null) items.push(all[n]); // skip items hidden by a filter
  }
  if (shown && items.length === shown.length && items.every(function (it, x) { return it === shown[x]; })) return null;
  var targets = [];
  targets.items = items;
  var prevMonth = null;
  while (nav.firstChild) nav.removeChild(nav.firstChild);
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var title = item.querySelector(".cl26-card-title");
    var card = item.querySelector("[data-cl26-nav]");
    if (!title) continue;
    var month = toMonth(title.textContent);
    // One row per item, named by the CMS "Left nav title"; falls back to the first h4, then the heading.
    var firstH4 = item.querySelector(".cl26-body h4");
    var label = (card && card.getAttribute("data-cl26-nav").trim()) || (firstH4 ? firstH4.textContent : title.textContent);
    if (!title.id) title.id = "cl26-update-" + ++idCount;
    var link = tpl.cloneNode(true);
    link.href = "#" + title.id;
    link.querySelector("[data-cl26-index-month]").textContent = month === prevMonth ? "" : month;
    link.querySelector("[data-cl26-index-text]").textContent = label;
    prevMonth = month;
    nav.appendChild(link);
    targets.push({ head: title, link: link });
  }
  return targets;
}

// Highlight the last heading that has scrolled up to the filter bar.
function markActive(nav, targets) {
  var limit = topOffset() + 8;
  var active = targets[0];
  for (var i = 0; i < targets.length; i++) {
    if (targets[i].head.getBoundingClientRect().top <= limit) active = targets[i];
  }
  for (var k = 0; k < targets.length; k++) {
    var on = targets[k] === active;
    targets[k].link.querySelector("[data-cl26-index-tick]").classList.toggle("is-active", on);
    targets[k].link.querySelector("[data-cl26-index-text]").classList.toggle("is-active", on);
    if (on) targets[k].link.setAttribute("aria-current", "true");
    else targets[k].link.removeAttribute("aria-current");
  }
  // Keep the active link visible when the index itself scrolls.
  if (active && nav.scrollHeight > nav.clientHeight) {
    var top = active.link.offsetTop;
    if (top < nav.scrollTop || top > nav.scrollTop + nav.clientHeight - 40) {
      nav.scrollTo({ top: top - nav.clientHeight / 2, behavior: "smooth" });
    }
  }
}

// Decorative hero calendar: 53 weeks x 7 days of made-up activity levels.
// Seeded, so the pattern is the same on every visit.
function calendarLevels(seed, count) {
  var levels = [];
  for (var i = 0; i < count; i++) {
    seed = (seed * 16807) % 2147483647; // Park-Miller: product stays exact in a JS number
    var r = seed / 2147483647;
    levels.push(r < 0.72 ? 0 : r < 0.84 ? 1 : r < 0.92 ? 2 : r < 0.97 ? 3 : 4);
  }
  return levels;
}

// Same layout as the 2026 product-updates heatmap (month row, Mon/Wed/Fri labels,
// Monday-first weeks, .r26-sw swatches), but the columns stretch to fill the card.
function buildCalendar() {
  var host = document.querySelector("[data-cl26-cal]");
  if (!host) return;
  var YEAR = 2026;
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var LABEL = "font:12px/16px 'Geist Mono',monospace;color:#5c5c5c;white-space:nowrap";
  var day = new Date(YEAR, 0, 1);
  var offset = (day.getDay() + 6) % 7; // Monday = 0
  var days = Math.round((new Date(YEAR + 1, 0, 1) - day) / 86400000);
  var weeks = Math.ceil((offset + days) / 7);
  var levels = calendarLevels(YEAR, days);

  var grid = document.createElement("div");
  // minmax(0, 1fr) keeps month names from widening their column; min-width scrolls on phones.
  grid.style.cssText = "display:grid;grid-template-columns:40px repeat(" + weeks + ",minmax(0,1fr));gap:4px;min-width:720px";

  function place(el, row, col) {
    el.style.gridRow = String(row);
    el.style.gridColumn = String(col);
    grid.appendChild(el);
  }

  ["Mon", "", "Wed", "", "Fri", "", ""].forEach(function (t, r) {
    if (!t) return;
    var l = document.createElement("div");
    l.textContent = t;
    // Zero line-height so a 16px label never makes its row taller than the squares.
    l.style.cssText = LABEL + ";align-self:center;line-height:0";
    place(l, r + 2, 1);
  });

  var named = {};
  for (var i = 0; i < days; i++) {
    var col = Math.floor((offset + i) / 7);
    var c = document.createElement("div");
    c.className = "r26-sw" + (levels[i] ? " l" + levels[i] : "");
    c.style.cssText = "width:auto;height:auto;aspect-ratio:1/1";
    place(c, ((offset + i) % 7) + 2, col + 2);
    // The first Monday of a month names its column.
    if (day.getDay() === 1 && !named[day.getMonth()]) {
      named[day.getMonth()] = true;
      var m = document.createElement("div");
      m.textContent = MONTHS[day.getMonth()];
      m.style.cssText = LABEL + ";margin-bottom:8px";
      place(m, 1, col + 2);
    }
    day.setDate(day.getDate() + 1);
  }

  host.innerHTML = "";
  host.appendChild(grid);
}

function init() {
  buildCalendar();
  var list = document.querySelector('[fs-list-element="list"]');
  var nav = document.querySelector("[data-cl26-index]");
  var tpl = nav && nav.querySelector("[data-cl26-index-template]");
  if (!list || !tpl) return;
  tpl.removeAttribute("data-cl26-index-template");
  var targets = [];

  var pending = false;
  var schedule = function (rebuild) {
    if (rebuild) schedule.rebuild = true;
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () {
      pending = false;
      if (schedule.rebuild) targets = buildIndex(list, nav, tpl, targets.items) || targets;
      schedule.rebuild = false;
      markActive(nav, targets);
    });
  };

  nav.addEventListener("click", function (e) {
    var link = e.target.closest("a");
    var head = link && document.getElementById(link.getAttribute("href").slice(1));
    if (!head) return;
    e.preventDefault();
    // Stop webflow.js's own anchor scroll, which ignores the sticky bars and wins otherwise.
    e.stopPropagation();
    window.scrollTo({ top: head.getBoundingClientRect().top + window.pageYOffset - topOffset(), behavior: "smooth" });
  });

  schedule(true);
  window.addEventListener("scroll", function () { schedule(false); }, { passive: true });
  window.addEventListener("resize", function () { schedule(false); });
  // Finsweet re-renders items on filter and page change.
  new MutationObserver(function () { schedule(true); }).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
}

if (typeof module !== "undefined") module.exports = { toMonth: toMonth, calendarLevels: calendarLevels };
