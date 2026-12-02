/* ==========================================================================
   FILE: js/quote.js  (used only by pages/quote.html)
   FEATURE 2 of 2: PROJECT QUOTE ESTIMATOR
   It PROCESSES visitor input (package, pages, add-on features, client type,
   deadline, maintenance) and gives a USEFUL RESULT: an itemised price, a delivery
   time, rush-fee and discount rules, and a currency switch (yuan / US dollars).
   PROFESSIONAL EXTRAS: input validation with specific messages, quotes saved in
   the browser (localStorage), load/delete saved quotes, print, and a link that
   carries the quote to the booking page.
   CONNECTED SERVICE - DESTINATION 2: opens with settings copied from
   quote.html?project=<id> or quote.html?service=<id>.
   ========================================================================== */

// Strict mode.
"use strict";

// ---------- Elements ----------
const form = document.querySelector("#quote-form");                 // the whole form
const serviceBox = document.querySelector("#service-choices");      // container for package radio buttons
const featureBox = document.querySelector("#feature-choices");      // container for feature checkboxes
const pagesInput = document.querySelector("#pages");               // number of pages
const pagesHint = document.querySelector("#pages-hint");           // dynamic hint under the pages field
const clientSelect = document.querySelector("#client");            // client type menu
const maintSelect = document.querySelector("#maintenance");        // maintenance menu
const weeksInput = document.querySelector("#weeks");               // desired deadline in weeks
const resultBox = document.querySelector("#result");               // result container
const emptyNotice = document.querySelector("#empty-notice");       // message before the first calculation
const carried = document.querySelector("#carried");                // line explaining prefilled values
const savedList = document.querySelector("#saved-list");           // <ul> of saved quotes
const savedEmpty = document.querySelector("#saved-empty");         // message when no quotes saved

// Storage keys (all start with the site name so they do not clash with other sites).
const QUOTES_KEY = "pixelharbor.quotes";
const CURRENCY_KEY = "pixelharbor.currency";

// The last calculated quote (kept so the currency switch can redraw it without recalculating).
let lastQuote = null;
// True once the visitor has typed in the pages field (so changing package no longer overwrites it).
let pagesTouched = false;

// ---------- Build form controls from the data ----------
// Package radio buttons: one per service.
for (const service of SERVICES) {
  // A label wraps the input so the whole text is clickable.
  const label = document.createElement("label");
  // The radio input.
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "service";
  input.value = service.id;
  // Text next to the radio: name and starting price in yuan.
  label.append(input, document.createTextNode(service.name + " (from " + formatMoney(service.base, "CNY") + ")"));
  serviceBox.appendChild(label);
}
// Feature checkboxes: one per add-on, showing price in the label.
for (const feature of FEATURES) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.name = "feature";
  input.value = feature.id;
  label.append(input, document.createTextNode(feature.name + " (+" + formatMoney(feature.price, "CNY") + ")"));
  featureBox.appendChild(label);
}
// Client type options.
for (const c of CLIENT_TYPES) {
  clientSelect.add(new Option(c.name + (c.discount ? " (" + c.discount * 100 + "% discount)" : ""), c.id));
}
// Maintenance options.
for (const m of MAINTENANCE) {
  maintSelect.add(new Option(m.name + (m.price ? " (+" + formatMoney(m.price, "CNY") + ")" : ""), m.id));
}

// ---------- Small helpers ----------
/* currentCurrency() returns "CNY" or "USD" depending on the selected radio button. */
function currentCurrency() {
  return form.querySelector('input[name="currency"]:checked').value;
}

/* selectedService() returns the service record of the chosen radio, or null if none is chosen. */
function selectedService() {
  // :checked finds the selected radio.
  const checked = form.querySelector('input[name="service"]:checked');
  // Look up the record by id.
  return checked ? findById(SERVICES, checked.value) : null;
}

/* updatePagesHint() explains the included pages and the maximum for the chosen package. */
function updatePagesHint() {
  const service = selectedService();
  if (!service) { pagesHint.textContent = "Choose a package first."; return; }
  // Set the HTML limits so the browser's number control also respects them.
  pagesInput.min = 1;
  pagesInput.max = service.maxPages;
  // Human readable hint.
  pagesHint.textContent = service.name + " includes " + service.pages + (service.pages === 1 ? " page" : " pages") + ". Each extra page costs " + formatMoney(service.extraPage, "CNY") + ". Maximum " + service.maxPages + ".";
}

/* setForm(values) fills the form from an object: used for presets, ?service= links and loading a saved quote. */
function setForm(values) {
  // Select the package radio.
  for (const radio of form.querySelectorAll('input[name="service"]')) radio.checked = radio.value === values.serviceId;
  // Tick exactly the chosen features.
  for (const box of form.querySelectorAll('input[name="feature"]')) box.checked = values.features.includes(box.value);
  // Fill the other fields.
  pagesInput.value = values.pages;
  clientSelect.value = values.clientId;
  maintSelect.value = values.maintId;
  weeksInput.value = values.desiredWeeks === null ? "" : values.desiredWeeks;
  // Refresh the hint for the (new) package.
  updatePagesHint();
}

// ---------- The calculation (a pure function: same input -> same output) ----------
/* calculateQuote(input) turns the visitor's choices into an itemised quote object. */
function calculateQuote(input) {
  // Look up the records for the chosen ids.
  const service = findById(SERVICES, input.serviceId);
  const client = findById(CLIENT_TYPES, input.clientId);
  const maint = findById(MAINTENANCE, input.maintId);
  const features = input.features.map((id) => findById(FEATURES, id));

  // Lines of the invoice: each has a label and an amount in yuan.
  const lines = [];
  // 1) The package base price.
  lines.push({ label: service.name + " (includes " + service.pages + (service.pages === 1 ? " page)" : " pages)"), amount: service.base });
  // 2) Extra pages beyond the included ones.
  const extraCount = Math.max(0, input.pages - service.pages);
  if (extraCount > 0) lines.push({ label: extraCount + " extra " + (extraCount === 1 ? "page" : "pages") + " × " + formatMoney(service.extraPage, "CNY"), amount: extraCount * service.extraPage });
  // 3) One line per chosen feature.
  for (const f of features) lines.push({ label: f.name, amount: f.price });

  // Subtotal = sum of all lines so far.
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);

  // Delivery time: base weeks + 0.2 week per extra page + each feature's weeks, rounded UP to whole weeks.
  const weeks = Math.ceil(service.weeks + extraCount * 0.2 + features.reduce((sum, f) => sum + f.weeks, 0));

  // Rush fee: only when the visitor wants it faster than our estimate.
  let rushRate = 0;
  if (input.desiredWeeks !== null && input.desiredWeeks < weeks) {
    // Less than half the normal time = 50% rush fee, otherwise 25%.
    rushRate = input.desiredWeeks < weeks / 2 ? 0.5 : 0.25;
  }
  const rushAmount = subtotal * rushRate;

  // Discount applies to subtotal + rush fee (not to maintenance).
  const discountAmount = (subtotal + rushAmount) * client.discount;

  // Final total.
  const total = subtotal + rushAmount - discountAmount + maint.price;

  // Return everything the display and the saved list need.
  return {
    id: "Q-" + Date.now().toString(36).toUpperCase(),   // unique quote number based on the clock
    createdAt: new Date().toISOString(),                 // when it was made
    serviceId: input.serviceId, pages: input.pages, features: input.features,
    clientId: input.clientId, maintId: input.maintId, desiredWeeks: input.desiredWeeks,
    lines: lines, subtotal: subtotal, rushRate: rushRate, rushAmount: rushAmount,
    discountRate: client.discount, discountAmount: discountAmount,
    maintenance: maint, total: total, weeks: weeks
  };
}

// ---------- Error helpers ----------
/* showError(id, message, focusTarget) writes a message into <p id="<id>-error"> and marks the control invalid. */
function showError(id, message, control) {
  const el = document.querySelector("#" + id + "-error");
  el.textContent = message;
  el.hidden = false;
  // aria-invalid tells screen readers the control needs correction.
  control.setAttribute("aria-invalid", "true");
}
/* clearErrors() hides all messages and removes invalid flags. */
function clearErrors() {
  for (const el of form.querySelectorAll(".error")) { el.textContent = ""; el.hidden = true; }
  for (const el of form.querySelectorAll("[aria-invalid]")) el.removeAttribute("aria-invalid");
}

// ---------- Rendering ----------
/* makeCell(tag, text, className) creates a <td>/<th> with plain text. */
function makeCell(tag, text, className) {
  const cell = document.createElement(tag);
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

/* renderQuote(quote) draws the quote into the result box using the chosen currency. */
function renderQuote(quote) {
  // Currency for all amounts.
  const cur = currentCurrency();
  // Short helper so the code below is easier to read.
  const money = (n) => formatMoney(n, cur);
  const service = findById(SERVICES, quote.serviceId);

  // Heading and one-sentence summary.
  document.querySelector("#r-title").textContent = "Quote " + quote.id + ": " + service.name;
  document.querySelector("#r-summary").textContent = "Estimated total " + money(quote.total) + " with delivery in about " + quote.weeks + (quote.weeks === 1 ? " week." : " weeks.");

  // Table body: clear old rows first, then add the invoice lines.
  const body = document.querySelector("#r-body");
  body.replaceChildren();
  /* addRow(label, amount) appends one table row. */
  function addRow(label, amount) {
    const tr = document.createElement("tr");
    tr.appendChild(makeCell("td", label));
    tr.appendChild(makeCell("td", money(amount), "num"));
    body.appendChild(tr);
  }
  for (const line of quote.lines) addRow(line.label, line.amount);
  // Extra rows appear only when they apply.
  if (quote.rushAmount > 0) addRow("Rush fee (" + quote.rushRate * 100 + "% for a " + quote.desiredWeeks + "-week deadline)", quote.rushAmount);
  if (quote.discountAmount > 0) addRow("Discount (" + Math.round(quote.discountRate * 100) + "%)", -quote.discountAmount);
  if (quote.maintenance.price > 0) addRow(quote.maintenance.name, quote.maintenance.price);
  // Total cell in the table footer.
  document.querySelector("#r-total").textContent = money(quote.total);

  // Notes about timing: tells the visitor whether the deadline is realistic.
  const timing = document.querySelector("#r-timing");
  if (quote.desiredWeeks === null) timing.textContent = "No deadline entered. We will plan for the normal delivery time of " + quote.weeks + " weeks.";
  else if (quote.rushRate > 0) timing.textContent = "Your " + quote.desiredWeeks + "-week deadline is shorter than the normal " + quote.weeks + " weeks, so a rush fee applies.";
  else timing.textContent = "Your " + quote.desiredWeeks + "-week deadline is long enough: no rush fee.";

  // Link to the booking page carrying the quote (CONNECTED SERVICE continues).
  const params = new URLSearchParams({ quote: quote.id, service: quote.serviceId, total: String(Math.round(quote.total)), weeks: String(quote.weeks) });
  document.querySelector("#book-link").href = "contact.html?" + params.toString();

  // Show the result and hide the empty notice.
  emptyNotice.hidden = true;
  resultBox.hidden = false;
}

/* renderSaved() redraws the list of saved quotes from localStorage. */
function renderSaved() {
  const quotes = storageGet(QUOTES_KEY, []);
  // Clear the old list.
  savedList.replaceChildren();
  // Empty-state message is visible only when nothing is saved.
  savedEmpty.hidden = quotes.length !== 0;
  const cur = currentCurrency();
  for (const q of quotes) {
    const li = document.createElement("li");
    // Text part: id, package, total.
    const text = document.createElement("span");
    text.textContent = q.id + " · " + findById(SERVICES, q.serviceId).name + " · " + formatMoney(q.total, cur) + " · " + q.weeks + " weeks";
    li.appendChild(text);
    // Button group.
    const group = document.createElement("span");
    // Load button: refills the form and redraws the quote.
    const load = document.createElement("button");
    load.type = "button"; load.className = "btn btn--small"; load.textContent = "Load";
    // aria-label gives each button a unique name for screen readers.
    load.setAttribute("aria-label", "Load quote " + q.id);
    load.addEventListener("click", () => {
      setForm(q); pagesTouched = true; clearErrors();
      lastQuote = q; renderQuote(q);
      resultBox.focus();
      window.showToast("Quote " + q.id + " loaded.");
    });
    // Delete button: removes only this quote.
    const del = document.createElement("button");
    del.type = "button"; del.className = "btn btn--small"; del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete quote " + q.id);
    del.addEventListener("click", () => {
      storageSet(QUOTES_KEY, storageGet(QUOTES_KEY, []).filter((x) => x.id !== q.id));
      renderSaved();
      window.showToast("Quote " + q.id + " deleted.");
    });
    group.append(load, " ", del);
    li.appendChild(group);
    savedList.appendChild(li);
  }
}

// ---------- Events ----------
// Changing the package updates the hint and (if the visitor has not typed) the default page count.
form.addEventListener("change", (event) => {
  if (event.target.name === "service") {
    updatePagesHint();
    const service = selectedService();
    if (service && !pagesTouched) pagesInput.value = service.pages;
  }
});
// Typing in the pages field marks it as edited.
pagesInput.addEventListener("input", () => { pagesTouched = true; });

// Any change to the form hides the old result so it can never disagree with the controls (except the currency switch).
form.addEventListener("input", (event) => {
  if (event.target.name === "currency") return;
  resultBox.hidden = true;
  emptyNotice.hidden = false;
  lastQuote = null;
});
// Currency switch: store the choice and redraw the current quote and the saved list.
form.addEventListener("change", (event) => {
  if (event.target.name !== "currency") return;
  storageSet(CURRENCY_KEY, event.target.value);
  if (lastQuote) renderQuote(lastQuote);
  renderSaved();
});

// SUBMIT: validate, calculate, show.
form.addEventListener("submit", (event) => {
  // Stop the browser from reloading the page.
  event.preventDefault();
  clearErrors();
  // The first invalid control receives focus.
  let firstInvalid = null;

  // Check 1: a package must be chosen.
  const service = selectedService();
  if (!service) {
    showError("service", "Choose one package.", form.querySelector('input[name="service"]'));
    firstInvalid = form.querySelector('input[name="service"]');
  }

  // Check 2: pages must be a whole number between 1 and the package maximum.
  const pages = Number(pagesInput.value);
  const maxPages = service ? service.maxPages : 40;
  if (pagesInput.value.trim() === "" || !Number.isInteger(pages) || pages < 1 || pages > maxPages) {
    showError("pages", "Enter a whole number of pages from 1 to " + maxPages + ".", pagesInput);
    firstInvalid = firstInvalid || pagesInput;
  }

  // Check 3: the deadline is OPTIONAL, but if given it must be a whole number of weeks from 1 to 52.
  let desiredWeeks = null;
  if (weeksInput.value.trim() !== "") {
    desiredWeeks = Number(weeksInput.value);
    if (!Number.isInteger(desiredWeeks) || desiredWeeks < 1 || desiredWeeks > 52) {
      showError("weeks", "Enter a whole number of weeks from 1 to 52, or leave this box empty.", weeksInput);
      firstInvalid = firstInvalid || weeksInput;
      desiredWeeks = null;
    }
  }

  // Any problem: hide old result, focus the first control to correct, and stop. Valid entries stay in the form.
  if (firstInvalid) {
    resultBox.hidden = true;
    emptyNotice.hidden = false;
    firstInvalid.focus();
    return;
  }

  // Collect the ticked features.
  const features = [...form.querySelectorAll('input[name="feature"]:checked')].map((box) => box.value);
  // Calculate, remember and show.
  lastQuote = calculateQuote({ serviceId: service.id, pages: pages, features: features, clientId: clientSelect.value, maintId: maintSelect.value, desiredWeeks: desiredWeeks });
  renderQuote(lastQuote);
  // Move focus to the result so keyboard and screen reader users notice it.
  resultBox.focus();
});

// SAVE button: add the current quote to the saved list (newest first, maximum 8).
document.querySelector("#save-btn").addEventListener("click", () => {
  if (!lastQuote) return;
  const quotes = storageGet(QUOTES_KEY, []);
  // Avoid saving the same quote twice.
  if (quotes.some((q) => q.id === lastQuote.id)) { window.showToast("This quote is already saved."); return; }
  quotes.unshift(lastQuote);
  // Keep only the 8 newest.
  quotes.length = Math.min(quotes.length, 8);
  if (storageSet(QUOTES_KEY, quotes)) { renderSaved(); window.showToast("Quote " + lastQuote.id + " saved in this browser."); }
  else window.showToast("Saving is blocked by your browser settings.");
});
// PRINT button: opens the browser print dialog; the print CSS hides everything but the quote.
document.querySelector("#print-btn").addEventListener("click", () => window.print());
// CLEAR ALL saved quotes.
document.querySelector("#clear-saved").addEventListener("click", () => {
  storageSet(QUOTES_KEY, []);
  renderSaved();
  window.showToast("All saved quotes deleted.");
});

// ---------- Starting state ----------
// Restore the currency choice.
const savedCurrency = storageGet(CURRENCY_KEY, "CNY");
form.querySelector('input[name="currency"][value="' + (savedCurrency === "USD" ? "USD" : "CNY") + '"]').checked = true;

// Read the selection carried in the link.
const params = new URLSearchParams(location.search);
const fromProject = findById(PROJECTS, params.get("project"));
const fromService = findById(SERVICES, params.get("service"));
if (fromProject) {
  // Copy the project's preset into the form.
  const p = fromProject.preset;
  setForm({ serviceId: p.service, pages: p.pages, features: p.features, clientId: "business", maintId: "none", desiredWeeks: null });
  pagesTouched = true;
  carried.textContent = "Settings copied from the " + fromProject.name + " case study. Change anything you like.";
} else if (fromService) {
  // Start with the chosen package and its default page count.
  setForm({ serviceId: fromService.id, pages: fromService.pages, features: [], clientId: "business", maintId: "none", desiredWeeks: null });
  carried.textContent = "You chose the " + fromService.name + " package on the previous page, so it is already selected.";
} else {
  // Nothing carried over: sensible defaults.
  setForm({ serviceId: "business", pages: 5, features: [], clientId: "business", maintId: "none", desiredWeeks: null });
  carried.textContent = "Choose a package and options, then press Calculate. You can also start from a portfolio case study.";
}
// Draw the saved quotes list.
renderSaved();
