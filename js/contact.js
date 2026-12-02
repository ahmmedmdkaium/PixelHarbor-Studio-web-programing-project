/* ==========================================================================
   FILE: js/contact.js  (used only by pages/contact.html)
   PURPOSE: A professional booking-request form.
   - Reads ?quote=&service=&total=&weeks= (from the quote page) and ?project= and
     pre-fills the form, showing a summary of the carried quote.
   - Validates every field with specific messages and moves focus to the first problem.
   - Counts characters in the message box.
   - On success shows a LOCAL confirmation with a reference number and lets the
     visitor download the request as a text file. (No email is really sent.)
   ========================================================================== */

// Strict mode.
"use strict";

// ---------- Elements ----------
const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const phoneInput = document.querySelector("#phone");
const serviceSelect = document.querySelector("#service");
const dateInput = document.querySelector("#date");
const messageInput = document.querySelector("#message");
const consentBox = document.querySelector("#consent");
const counter = document.querySelector("#counter");
const confirmBox = document.querySelector("#confirm");
const carried = document.querySelector("#carried");

// Maximum message length (also set as the maxlength attribute in HTML).
const MAX_MESSAGE = 500;

// ---------- Fill the service menu ----------
// First a "not sure" option, then one per package.
serviceSelect.add(new Option("Not sure yet", "unsure"));
for (const s of SERVICES) serviceSelect.add(new Option(s.name, s.id));

// ---------- Earliest allowed date: today (local time), formatted YYYY-MM-DD ----------
// Build the date text from local parts (toISOString would use UTC and could be one day off).
const now = new Date();
const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
// The native date picker will not offer earlier days.
dateInput.min = today;

// ---------- Read what was carried in the link ----------
const params = new URLSearchParams(location.search);
// Service id (valid or null).
const carriedService = findById(SERVICES, params.get("service"));
// Project record (valid or null).
const carriedProject = findById(PROJECTS, params.get("project"));
// Quote information: only trust it when all parts are valid.
const quoteId = params.get("quote");
const quoteTotal = Number(params.get("total"));
const quoteWeeks = Number(params.get("weeks"));
// A quote summary line, empty unless everything is valid.
let quoteText = "";
if (quoteId && /^Q-[A-Z0-9]+$/.test(quoteId) && Number.isFinite(quoteTotal) && quoteTotal > 0 && Number.isInteger(quoteWeeks) && quoteWeeks > 0) {
  quoteText = "Quote " + quoteId + ": " + (carriedService ? carriedService.name : "project") + ", about " + formatMoney(quoteTotal, "CNY") + ", " + quoteWeeks + " weeks";
}
// Preselect the service if one arrived.
if (carriedService) serviceSelect.value = carriedService.id;
// Explain to the visitor what was carried over, so the connection is visible.
if (quoteText) carried.textContent = "Your quote is attached to this request. " + quoteText + ".";
else if (carriedService) carried.textContent = "Your chosen package is selected: " + carriedService.name + ".";
else if (carriedProject) carried.textContent = "You are asking about the " + carriedProject.name + " case study.";
else carried.textContent = "Tell us about your project and choose a date for a free 20-minute call.";
// Prefill the message when the visitor came from a case study.
if (carriedProject) messageInput.value = "I would like a website similar to " + carriedProject.name + ".";

/* updateCounter() shows how many characters remain in the message box. */
function updateCounter() {
  // Remaining characters = maximum minus current length.
  const left = MAX_MESSAGE - messageInput.value.length;
  counter.textContent = left + " characters left";
}
// Update on every keystroke and once at the start.
messageInput.addEventListener("input", updateCounter);
updateCounter();

// ---------- Error helpers ----------
/* setError(control, message) shows a message beside a control and marks it invalid. */
function setError(control, message) {
  const el = document.querySelector("#" + control.id + "-error");
  el.textContent = message;
  el.hidden = false;
  control.setAttribute("aria-invalid", "true");
}
/* resetErrors() hides all messages and invalid flags. */
function resetErrors() {
  for (const el of form.querySelectorAll(".error")) { el.textContent = ""; el.hidden = true; }
  for (const el of form.querySelectorAll("[aria-invalid]")) el.removeAttribute("aria-invalid");
}

// ---------- Submit ----------
form.addEventListener("submit", (event) => {
  // Stop page reload.
  event.preventDefault();
  resetErrors();
  confirmBox.hidden = true;
  let firstInvalid = null;
  // Helper: remember only the first invalid control.
  const fail = (control, message) => { setError(control, message); firstInvalid = firstInvalid || control; };

  // Trimmed values.
  const visitorName = nameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();

  // Name: at least 2 characters.
  if (visitorName.length < 2) fail(nameInput, "Enter your name (at least 2 letters).");
  // Email: simple pattern something@something.something.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(emailInput, "Enter an email address like name@example.com.");
  // Phone is optional, but when given it may contain only digits, spaces, + and - and be 7-20 characters (international numbers are long).
  if (phone !== "" && !/^[+]?[0-9 -]{7,20}$/.test(phone)) fail(phoneInput, "Use 7 to 20 characters: digits, spaces, + and -. Or leave this box empty.");
  // Date: required, and not in the past.
  if (dateInput.value === "") fail(dateInput, "Choose a date for your call.");
  else if (dateInput.value < today) fail(dateInput, "Choose today or a later date.");
  // Message: at least 10 characters so we understand the project.
  if (messageInput.value.trim().length < 10) fail(messageInput, "Describe your project in at least 10 characters.");
  // Consent checkbox must be ticked.
  if (!consentBox.checked) fail(consentBox, "Tick the box to confirm we may contact you about this request.");

  // Problems: focus the first invalid control and stop. Valid entries stay typed in.
  if (firstInvalid) { firstInvalid.focus(); return; }

  // Success: create a reference number from random letters/digits.
  const reference = "PH-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  // Name of the chosen package for the confirmation.
  const chosen = serviceSelect.value === "unsure" ? "a package to be decided" : findById(SERVICES, serviceSelect.value).name;
  // Confirmation sentence naming the visitor, package and date; it clearly says nothing was sent.
  document.querySelector("#confirm-text").textContent = "Thank you, " + visitorName + ". Reference " + reference + ": a call about " + chosen + " on " + dateInput.value + (quoteText ? " (" + quoteText + ")" : "") + " is recorded on this page only. No email was sent because this is a student demonstration site.";

  // Prepare a downloadable text copy of the request using a Blob and a temporary URL.
  const lines = ["PixelHarbor Studio request " + reference, "Name: " + visitorName, "Email: " + email, "Phone: " + (phone || "not given"), "Package: " + chosen, "Call date: " + dateInput.value, quoteText ? quoteText : "No quote attached", "", "Message:", messageInput.value.trim()];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const download = document.querySelector("#download-link");
  // Free the previous temporary URL if there was one.
  if (download.dataset.url) URL.revokeObjectURL(download.dataset.url);
  const url = URL.createObjectURL(blob);
  download.dataset.url = url;
  download.href = url;
  download.download = reference + ".txt";

  // Show the confirmation and move focus to it.
  confirmBox.hidden = false;
  confirmBox.focus();
  window.showToast("Request " + reference + " recorded.");
});

// Changing any field hides an old confirmation so it cannot contradict the form.
form.addEventListener("input", () => { confirmBox.hidden = true; });
