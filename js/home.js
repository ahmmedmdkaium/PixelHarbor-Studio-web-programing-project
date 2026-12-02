/* ==========================================================================
   FILE: js/home.js  (used only by index.html)
   PURPOSE: An accessible testimonial slider. It does NOT auto-rotate (moving
   text can be hard to read); the visitor uses Previous / Next buttons.
   ========================================================================== */

// Strict mode.
"use strict";

// Elements of the slider.
const quoteText = document.querySelector("#t-quote");
const quoteWho = document.querySelector("#t-who");
const counter = document.querySelector("#t-count");
const prevBtn = document.querySelector("#t-prev");
const nextBtn = document.querySelector("#t-next");
// Index of the testimonial currently shown.
let current = 0;

/* show(i) displays testimonial number i (wrapping around at both ends). */
function show(i) {
  // The modulo trick keeps the index inside 0..length-1, even for -1.
  current = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
  // Write quote and author with textContent (safe plain text).
  quoteText.textContent = TESTIMONIALS[current].quote;
  quoteWho.textContent = TESTIMONIALS[current].who;
  // "1 of 3" counter for orientation.
  counter.textContent = (current + 1) + " of " + TESTIMONIALS.length;
}

// Button events: move one step backward or forward.
prevBtn.addEventListener("click", () => show(current - 1));
nextBtn.addEventListener("click", () => show(current + 1));
// Draw the first testimonial.
show(0);
