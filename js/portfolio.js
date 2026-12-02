/* ==========================================================================
   FILE: js/portfolio.js  (used only by pages/portfolio.html)
   FEATURE 1 of 2: LIVE PORTFOLIO FILTER
   DATA     : the PROJECTS array from data.js
   EVENTS   : "input" (search box), "click" (category chips), "change" (sort menu), "click" (Clear)
   FUNCTION : render() rebuilds the card list from the matching projects
   EXTRA    : the filter state is written into the address bar (?q=...&cat=...&sort=...)
              so the visitor can bookmark or share a filtered view, and it is
              restored when the page opens.
   ========================================================================== */

// Strict mode.
"use strict";

// ---------- Get the elements once ----------
const searchBox = document.querySelector("#search");        // text search input
const sortMenu = document.querySelector("#sort");           // sort drop-down
const chipBox = document.querySelector("#chips");           // container for category buttons
const clearButton = document.querySelector("#clear");       // reset button
const resultList = document.querySelector("#results");      // <ul> that receives cards
const statusLine = document.querySelector("#status");       // live count message
const emptyBox = document.querySelector("#empty");          // empty-state box

// The currently selected category ("All" means no category filter).
let activeCategory = "All";

// ---------- Build the category chips from the data ----------
// Collect unique category names; a Set removes duplicates automatically.
const categories = ["All", ...new Set(PROJECTS.map((p) => p.category))];
// Create one toggle button per category.
for (const name of categories) {
  // Make the button element.
  const btn = document.createElement("button");
  // Shared button class plus small size and chip class.
  btn.className = "btn btn--small chip";
  // Not a submit button.
  btn.type = "button";
  // Remember which category this chip stands for in a data attribute.
  btn.dataset.cat = name;
  // Visible text.
  btn.textContent = name;
  // aria-pressed tells screen readers whether the chip is selected.
  btn.setAttribute("aria-pressed", "false");
  // Put the chip in the container.
  chipBox.appendChild(btn);
}

/* setActive(name) marks exactly one chip as pressed and remembers the category. */
function setActive(name) {
  // Store the choice.
  activeCategory = name;
  // Update every chip's pressed state.
  for (const chip of chipBox.querySelectorAll(".chip")) {
    chip.setAttribute("aria-pressed", String(chip.dataset.cat === name));
  }
}

/* matches(project, term, category) returns true when ONE project passes the filter. */
function matches(project, term, category) {
  // Category passes for "All" or when equal.
  const categoryOk = category === "All" || project.category === category;
  // One lowercase text with name, summary, category, year and tags: the visitor can search any of them.
  const haystack = [project.name, project.summary, project.category, String(project.year), ...project.tags].join(" ").toLowerCase();
  // Text passes when empty or contained in the haystack.
  const textOk = term === "" || haystack.includes(term);
  // Both conditions must be true.
  return categoryOk && textOk;
}

/* makeCard(project) builds one <li> card using safe DOM methods (no innerHTML). */
function makeCard(project) {
  // List item with the shared card class.
  const li = document.createElement("li");
  li.className = "card";
  // Newest projects (2026) get the featured modifier class.
  if (project.year >= 2026) li.classList.add("card--featured");

  // Picture with alternative text.
  const img = document.createElement("img");
  img.src = "../images/" + project.image;
  img.alt = project.alt;
  img.width = 400; img.height = 250;
  li.appendChild(img);

  // Text area.
  const body = document.createElement("div");
  body.className = "card-body";

  // Title (h2 keeps the heading order after the page h1).
  const title = document.createElement("h2");
  title.textContent = project.name;
  body.appendChild(title);

  // Badges: category, year and tags.
  const meta = document.createElement("p");
  meta.className = "meta";
  for (const text of [project.category, String(project.year), ...project.tags]) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = text;
    meta.appendChild(badge);
  }
  body.appendChild(meta);

  // One-sentence summary.
  const summary = document.createElement("p");
  summary.textContent = project.summary;
  body.appendChild(summary);

  // CONNECTED SERVICE STARTS HERE: the link carries the project id in the query string.
  const link = document.createElement("a");
  link.className = "btn btn--primary";
  link.href = "project.html?project=" + encodeURIComponent(project.id);
  // The link text names the destination.
  link.textContent = "View case study: " + project.name;
  body.appendChild(link);

  li.appendChild(body);
  return li;
}

/* syncAddress(term, category, sort) writes the filter state into the address bar without reloading. */
function syncAddress(term, category, sort) {
  // Build a query string only from non-default values.
  const params = new URLSearchParams();
  if (term) params.set("q", term);
  if (category !== "All") params.set("cat", category);
  if (sort !== "newest") params.set("sort", sort);
  // toString() gives "q=tea&cat=Retail"; add "?" only when there is something to add.
  const query = params.toString();
  // replaceState can be refused (for example for local files in some browsers), so protect it.
  try {
    history.replaceState(null, "", location.pathname + (query ? "?" + query : ""));
  } catch (error) {
    // Ignore: the filter still works, only the address bar is not updated.
  }
}

/* render() reads the controls, filters + sorts the data, and redraws the list. */
function render() {
  // Current search text: trimmed and lowercase.
  const term = searchBox.value.trim().toLowerCase();
  // Current sort choice.
  const sort = sortMenu.value;

  // filter() makes a NEW array of matching projects; the original data stays untouched.
  const found = PROJECTS.filter((p) => matches(p, term, activeCategory));
  // Sort the copy: newest first by year, or A-Z by name.
  if (sort === "newest") found.sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  else found.sort((a, b) => a.name.localeCompare(b.name));

  // Remove ALL old cards first so results never accumulate.
  resultList.replaceChildren();
  // Add a card per matching project.
  for (const project of found) resultList.appendChild(makeCard(project));

  // Empty-state box is shown only when nothing matches.
  emptyBox.hidden = found.length !== 0;
  // Status sentence announced by screen readers.
  statusLine.textContent = found.length + (found.length === 1 ? " project" : " projects") + " shown out of " + PROJECTS.length + ".";
  // Keep the address bar in sync with the controls.
  syncAddress(searchBox.value.trim(), activeCategory, sort);
}

// ---------- Events ----------
// Every keystroke reruns the filter.
searchBox.addEventListener("input", render);
// Changing the sort order reruns it.
sortMenu.addEventListener("change", render);
// One listener on the container handles clicks on any chip (event delegation).
chipBox.addEventListener("click", (event) => {
  // closest() finds the chip button even if a child element was clicked.
  const chip = event.target.closest(".chip");
  // Ignore clicks that were not on a chip.
  if (!chip) return;
  // Select that category and redraw.
  setActive(chip.dataset.cat);
  render();
});
// Clear button resets everything.
clearButton.addEventListener("click", () => {
  searchBox.value = "";
  sortMenu.value = "newest";
  setActive("All");
  render();
  // Return focus to the search box so the visitor can start typing again.
  searchBox.focus();
});

// ---------- Restore a filter from the address (shared or bookmarked links) ----------
const startParams = new URLSearchParams(location.search);
// Search text from ?q=
searchBox.value = startParams.get("q") || "";
// Sort from ?sort=, only if it is one of our two valid options.
sortMenu.value = startParams.get("sort") === "name" ? "name" : "newest";
// Category from ?cat=, only if it exists in the data; otherwise "All".
const startCat = startParams.get("cat");
setActive(categories.includes(startCat) ? startCat : "All");
// First draw.
render();
