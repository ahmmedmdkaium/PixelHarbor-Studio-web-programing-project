/* ==========================================================================
   FILE: js/project.js  (used only by pages/project.html)
   CONNECTED SERVICE - DESTINATION 1
   Reads ?project=<id> from the address, finds the matching record in data.js
   and writes the case study into the page. A missing/unknown id shows a fallback.
   It then links onward to the quote page with the SAME project id, and to the
   previous/next case studies.
   ========================================================================== */

// Strict mode.
"use strict";

// Parse the query string of the current address.
const params = new URLSearchParams(location.search);
// Read the "project" value: a string, or null when missing.
const project = findById(PROJECTS, params.get("project"));

// The two containers: real content and fallback.
const content = document.querySelector("#content");
const missing = document.querySelector("#missing");

if (project) {
  // Show content and hide fallback.
  content.hidden = false;
  missing.hidden = true;

  // Tab title names the project.
  document.title = project.name + " case study · PixelHarbor Studio";
  // Breadcrumb current item.
  document.querySelector("#crumb").textContent = project.name;
  // Main heading and summary.
  document.querySelector("#p-name").textContent = project.name;
  document.querySelector("#p-summary").textContent = project.summary;

  // Picture: file and alternative text from the record.
  const image = document.querySelector("#p-image");
  image.src = "../images/" + project.image;
  image.alt = project.alt;

  // Badges row: category, year, tags.
  const meta = document.querySelector("#p-meta");
  meta.replaceChildren();
  for (const text of [project.category, String(project.year), ...project.tags]) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = text;
    meta.appendChild(badge);
  }

  // Story text: challenge, solution, result.
  document.querySelector("#p-challenge").textContent = project.challenge;
  document.querySelector("#p-solution").textContent = project.solution;
  document.querySelector("#p-results").textContent = project.results;

  // "What was included" list built from the preset: package, pages and features.
  const service = findById(SERVICES, project.preset.service);
  const list = document.querySelector("#p-included");
  list.replaceChildren();
  // First line: package and number of pages.
  const first = document.createElement("li");
  first.textContent = service.name + " with " + project.preset.pages + (project.preset.pages === 1 ? " page" : " pages");
  list.appendChild(first);
  // One line per feature id in the preset.
  for (const featureId of project.preset.features) {
    const feature = findById(FEATURES, featureId);
    const li = document.createElement("li");
    li.textContent = feature.name;
    list.appendChild(li);
  }

  // NEXT STEP of the connected service: same project id goes to the quote page.
  const quoteLink = document.querySelector("#quote-link");
  quoteLink.href = "quote.html?project=" + encodeURIComponent(project.id);
  quoteLink.textContent = "Get a quote for a site like " + project.name;

  // Previous / next case study (wrap around the array).
  const index = PROJECTS.indexOf(project);
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const prevLink = document.querySelector("#prev-link");
  const nextLink = document.querySelector("#next-link");
  prevLink.href = "project.html?project=" + encodeURIComponent(prev.id);
  prevLink.textContent = "← " + prev.name;
  nextLink.href = "project.html?project=" + encodeURIComponent(next.id);
  nextLink.textContent = next.name + " →";
} else {
  // No valid project: hide content, show the friendly fallback.
  content.hidden = true;
  missing.hidden = false;
  document.title = "Choose a project · PixelHarbor Studio";
}
