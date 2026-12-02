/* ==========================================================================
   FILE: js/main.js  (shared script, loaded on EVERY page)
   PROJECT: PixelHarbor Studio   AUTHOR: AHMMED MD KAIUM (ID 2025510423)
   FEATURES: 1) Phone menu button   2) Light/dark theme toggle that remembers the
             choice   3) Back-to-top button   4) Toast messages (window.showToast)
             5) Current year in the footer
   ========================================================================== */

// Strict mode.
"use strict";

/* ---------- 1. PHONE MENU ---------- */
// The Menu button and the list of links it opens.
const menuButton = document.querySelector(".menu-toggle");
const navList = document.querySelector(".main-nav ul");
// Only continue if both exist on this page.
if (menuButton && navList) {
  // Click fires for mouse, touch, Enter and Space (native button).
  menuButton.addEventListener("click", () => {
    // Toggle the "open" class; toggle returns true when the class was added.
    const isOpen = navList.classList.toggle("open");
    // Tell assistive technology whether the menu is expanded.
    menuButton.setAttribute("aria-expanded", String(isOpen));
    // Change the label so everyone sees what the next click does.
    menuButton.textContent = isOpen ? "Close" : "Menu";
  });
}

/* ---------- 2. THEME TOGGLE ---------- */
// The theme button (class "theme-toggle").
const themeButton = document.querySelector(".theme-toggle");

/* applyTheme(name) sets the theme on <html> and updates the button text and state. */
function applyTheme(name) {
  // data-theme="dark" activates the dark variables in the CSS.
  document.documentElement.setAttribute("data-theme", name);
  // If the button exists, update its label and aria-pressed state.
  if (themeButton) {
    // aria-pressed="true" means dark mode is ON.
    themeButton.setAttribute("aria-pressed", String(name === "dark"));
    // Button text shows the action available next.
    themeButton.textContent = name === "dark" ? "☀ Light" : "☾ Dark";
  }
}

// Read the saved choice; if none, follow the device setting (prefers-color-scheme).
const savedTheme = storageGet("pixelharbor.theme", null);
// matchMedia tells us if the device prefers dark mode.
const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
// Apply the starting theme.
applyTheme(savedTheme || (systemDark ? "dark" : "light"));

// When the visitor clicks the button, switch theme and remember the choice.
if (themeButton) {
  themeButton.addEventListener("click", () => {
    // Read the current theme from the <html> attribute.
    const current = document.documentElement.getAttribute("data-theme");
    // Choose the opposite theme.
    const next = current === "dark" ? "light" : "dark";
    // Apply it immediately.
    applyTheme(next);
    // Save it for the next visit (fails silently if storage is blocked).
    storageSet("pixelharbor.theme", next);
  });
}

/* ---------- 3. BACK-TO-TOP BUTTON ---------- */
// Create the button with JavaScript so pages without scripts are not cluttered.
const toTop = document.createElement("button");
// Shared button classes plus the fixed-position class.
toTop.className = "btn to-top";
// Not a form button.
toTop.type = "button";
// Accessible name (the arrow alone would not be read clearly).
toTop.setAttribute("aria-label", "Back to top");
// Visible arrow.
toTop.textContent = "↑";
// Hidden until the visitor scrolls down.
toTop.hidden = true;
// Add it to the page.
document.body.appendChild(toTop);
// Show the button after scrolling 400px.
window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 400; });
// Clicking scrolls to the top and moves focus to the skip link target so keyboard users start at the top.
toTop.addEventListener("click", () => {
  // Scroll to the top of the page.
  window.scrollTo({ top: 0 });
  // Focus the first heading area for keyboard users: the <main> element can receive focus.
  const main = document.querySelector("main");
  // tabindex -1 lets us focus it from script without adding it to the Tab order.
  if (main) { main.setAttribute("tabindex", "-1"); main.focus(); }
});

/* ---------- 4. TOAST MESSAGES ---------- */
// One toast element shared by all scripts; role="status" makes screen readers announce it.
const toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
document.body.appendChild(toast);
// Timer id so a new toast can cancel the old timer.
let toastTimer = null;

/* showToast(message) shows a short message for 3 seconds. Other scripts call window.showToast(...). */
window.showToast = function (message) {
  // Write the message text.
  toast.textContent = message;
  // Add the class that slides the toast into view.
  toast.classList.add("show");
  // Cancel any earlier hide timer.
  clearTimeout(toastTimer);
  // Hide again after 3000 ms.
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
};

/* ---------- 5. FOOTER YEAR ---------- */
// Find the year placeholder and write the current year.
const yearSpot = document.querySelector("#year");
if (yearSpot) yearSpot.textContent = new Date().getFullYear();
