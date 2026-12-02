/* ==========================================================================
   FILE: js/process.js  (used only by pages/process.html)
   PURPOSE: "Open all / Close all" buttons for the FAQ accordion.
   The accordion itself uses native <details> elements, which work with the
   keyboard (Enter/Space) without any JavaScript.
   ========================================================================== */

// Strict mode.
"use strict";

// All FAQ <details> elements inside the FAQ section.
const items = document.querySelectorAll("#faq details");

/* setAll(open) opens or closes every FAQ item. */
function setAll(open) {
  // Loop through the items and set the native "open" property.
  for (const item of items) item.open = open;
}

// Button events.
document.querySelector("#open-all").addEventListener("click", () => setAll(true));
document.querySelector("#close-all").addEventListener("click", () => setAll(false));

// If the address has a fragment such as #faq-price, open that question automatically.
if (location.hash) {
  // Find the element named by the fragment.
  let target = null;
  // querySelector throws an error for an invalid fragment, so protect it with try/catch.
  try { target = document.querySelector(location.hash); } catch (error) { target = null; }
  // If it is a <details> element, open it.
  if (target && target.tagName === "DETAILS") target.open = true;
}
