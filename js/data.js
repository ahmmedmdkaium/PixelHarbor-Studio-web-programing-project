/* ==========================================================================
   FILE: js/data.js
   PROJECT: PixelHarbor Studio - web design studio for small businesses
   AUTHOR: AHMMED MD KAIUM | Student ID 2025510423 | Software Engineering | Class 2551801
   PURPOSE: ONE place for all site data: services, add-on features, sample
            portfolio projects, prices, and small helper functions. Every page
            script reads from here, so a price or a project is edited only once.
   NOTE: All client projects are IMAGINED sample projects created for this course.
   ========================================================================== */

// Strict mode: JavaScript reports mistakes (such as undeclared variables) instead of hiding them.
"use strict";

/* ---------- SERVICES: the four packages PixelHarbor sells ----------
   id        - used in links (quote.html?service=business) and as fragment id (services.html#business)
   name      - shown to visitors
   base      - starting price in Chinese yuan (CNY), includes the included pages
   pages     - number of pages/screens included in the base price
   extraPage - price of each additional page
   weeks     - base delivery time in weeks
   maxPages  - the largest number of pages we accept for this package
   summary   - one-sentence description
   includes  - bullet list shown on the Services page                          */
const SERVICES = [
  {
    id: "landing", name: "Landing page", base: 2000, pages: 1, extraPage: 500, weeks: 1, maxPages: 3,
    summary: "One focused page that explains your offer and collects enquiries.",
    includes: ["Custom one-page design", "Contact or enquiry form", "Phone, tablet and desktop layouts", "Basic SEO tags"]
  },
  {
    id: "business", name: "Business website", base: 4500, pages: 5, extraPage: 600, weeks: 3, maxPages: 20,
    summary: "A complete multi-page website for a shop, clinic, school or restaurant.",
    includes: ["Five custom pages", "Shared navigation and branding", "Contact and map section", "Accessibility checks"]
  },
  {
    id: "shop", name: "Online shop", base: 9000, pages: 8, extraPage: 700, weeks: 6, maxPages: 40,
    summary: "A product catalogue with a basket, so customers can order online.",
    includes: ["Product catalogue and detail pages", "Shopping basket", "Order summary page", "Product search and filters"]
  },
  {
    id: "webapp", name: "Custom web app", base: 15000, pages: 6, extraPage: 1200, weeks: 8, maxPages: 40,
    summary: "A tailored tool such as a booking system, marketplace or member portal.",
    includes: ["Six app screens", "User-friendly dashboard", "Data forms with validation", "Technical documentation"]
  }
];

/* ---------- FEATURES: optional add-ons (price in yuan, extra delivery weeks) ---------- */
const FEATURES = [
  { id: "booking",   name: "Online booking form",        price: 800,  weeks: 0.5, note: "Visitors choose a date and send a booking request." },
  { id: "bilingual", name: "English + Chinese versions", price: 1500, weeks: 1,   note: "Every page is available in two languages." },
  { id: "blog",      name: "News / blog section",        price: 1000, weeks: 0.5, note: "Publish updates and articles." },
  { id: "search",    name: "Live search and filters",    price: 600,  weeks: 0.5, note: "Visitors find items instantly as they type." },
  { id: "payment",   name: "Payment checkout",           price: 2000, weeks: 1.5, note: "Checkout flow connected to a payment provider." },
  { id: "admin",     name: "Admin dashboard",            price: 3000, weeks: 2,   note: "Staff can update content without code." },
  { id: "seo",       name: "SEO setup",                  price: 700,  weeks: 0.5, note: "Search-engine titles, descriptions and sitemap." },
  { id: "analytics", name: "Visitor analytics",          price: 400,  weeks: 0.2, note: "See how many people visit and what they read." }
];

/* ---------- CLIENT TYPES: discount applied to the project price ---------- */
const CLIENT_TYPES = [
  { id: "business",  name: "Business",             discount: 0 },
  { id: "nonprofit", name: "Non-profit or school", discount: 0.10 },
  { id: "student",   name: "Student start-up",     discount: 0.15 }
];

/* ---------- MAINTENANCE PLANS (price in yuan) ---------- */
const MAINTENANCE = [
  { id: "none", name: "No maintenance",                   price: 0 },
  { id: "m3",   name: "3 months of updates and backups",  price: 600 },
  { id: "m12",  name: "12 months of updates and backups", price: 2000 }
];

/* ---------- PORTFOLIO PROJECTS (imagined samples) ----------
   preset - the quote settings that match this project; used by "Get a quote like this" */
const PROJECTS = [
  { id: "jade-garden", name: "Jade Garden Restaurant", category: "Restaurant", year: 2025, image: "jade-garden.svg",
    alt: "Mock-up of the Jade Garden Restaurant website with a green header and menu cards",
    tags: ["Menu", "Booking", "Bilingual"], summary: "Online menu and table booking for a family restaurant.",
    challenge: "Guests phoned to book tables and the menu existed only on paper.",
    solution: "A bilingual menu page with filters and a booking request form that confirms the date and party size.",
    results: "Phone bookings fell by 40% in the first month.",
    preset: { service: "business", pages: 6, features: ["booking", "bilingual", "seo"] } },
  { id: "riverside", name: "Riverside Language School", category: "Education", year: 2025, image: "riverside.svg",
    alt: "Mock-up of the Riverside Language School website with a blue header and course cards",
    tags: ["Courses", "Search", "Bilingual"], summary: "Course catalogue with instant search and an enquiry form.",
    challenge: "Parents could not compare courses, ages and prices.",
    solution: "A searchable course catalogue where each course opens a detail page and an enquiry form already names the course.",
    results: "Enquiries through the website doubled in one term.",
    preset: { service: "business", pages: 7, features: ["search", "bilingual", "blog"] } },
  { id: "greenleaf", name: "GreenLeaf Pharmacy", category: "Health", year: 2024, image: "greenleaf.svg",
    alt: "Mock-up of the GreenLeaf Pharmacy website with a green header and store information",
    tags: ["Store finder", "Opening hours", "SEO"], summary: "Opening hours, services and a store finder for three branches.",
    challenge: "Customers did not know which branch was open or had a service.",
    solution: "A branch finder with clear opening hours and service pages.",
    results: "More customers found the right branch on the first visit.",
    preset: { service: "business", pages: 5, features: ["search", "seo"] } },
  { id: "tea-tales", name: "Tea & Tales Shop", category: "Retail", year: 2025, image: "tea-tales.svg",
    alt: "Mock-up of the Tea and Tales online shop with a brown header and product tiles",
    tags: ["Shop", "Payment", "Analytics"], summary: "A boutique tea and book shop selling online.",
    challenge: "The shop only sold to walk-in customers.",
    solution: "A product catalogue, basket and checkout with order summary and sales analytics.",
    results: "Online orders reached 30% of total sales in three months.",
    preset: { service: "shop", pages: 10, features: ["payment", "search", "analytics"] } },
  { id: "helping-hands", name: "Helping Hands Charity", category: "Non-profit", year: 2024, image: "helping-hands.svg",
    alt: "Mock-up of the Helping Hands Charity website with a red header and donation button",
    tags: ["Volunteers", "News", "Bilingual"], summary: "Volunteer sign-up and news for a local charity.",
    challenge: "Volunteers were recruited only by word of mouth.",
    solution: "Clear volunteer roles, a sign-up form and a news section in two languages.",
    results: "Forty new volunteers registered in the first season.",
    preset: { service: "business", pages: 6, features: ["booking", "blog", "bilingual"] } },
  { id: "fitcity", name: "FitCity Gym", category: "Health", year: 2025, image: "fitcity.svg",
    alt: "Mock-up of the FitCity Gym website with a navy header and class timetable",
    tags: ["Timetable", "Booking", "Search"], summary: "Class timetable and booking for a neighbourhood gym.",
    challenge: "Members missed schedule changes announced on posters.",
    solution: "A filterable class timetable and booking requests with confirmation.",
    results: "Class attendance became easier to plan for staff.",
    preset: { service: "business", pages: 5, features: ["booking", "search"] } },
  { id: "campusswap", name: "CampusSwap", category: "Education", year: 2026, image: "campusswap.svg",
    alt: "Mock-up of the CampusSwap student marketplace with a purple header and item cards",
    tags: ["Web app", "Admin", "Analytics"], summary: "A marketplace where students swap books and equipment.",
    challenge: "Students sold used items in noisy chat groups.",
    solution: "A web app with listings, search, saved items and a moderation dashboard.",
    results: "Moderators handle reports in one place instead of many chats.",
    preset: { service: "webapp", pages: 8, features: ["admin", "search", "analytics"] } },
  { id: "orchid-dental", name: "Orchid Dental Clinic", category: "Health", year: 2026, image: "orchid-dental.svg",
    alt: "Mock-up of the Orchid Dental Clinic landing page with a pink header and a booking button",
    tags: ["Landing page", "Booking", "SEO"], summary: "A calm one-page site that turns visitors into appointments.",
    challenge: "The clinic had no web presence and lost new patients.",
    solution: "A fast landing page with services, prices and an appointment request form.",
    results: "The page ranks on the first page of local search results.",
    preset: { service: "landing", pages: 1, features: ["booking", "seo"] } }
];

/* ---------- TESTIMONIALS (imagined) ---------- */
const TESTIMONIALS = [
  { quote: "They explained every price clearly and delivered a week early.", who: "Owner, Jade Garden Restaurant" },
  { quote: "Our parents now find the right course in seconds.", who: "Director, Riverside Language School" },
  { quote: "The admin dashboard lets us publish news without any help.", who: "Coordinator, Helping Hands Charity" }
];

/* ---------- HELPER FUNCTIONS used by several pages ---------- */

/* findById(list, id) returns the item whose id equals the given id, or null when nothing matches. */
function findById(list, id) {
  // Walk through the list one item at a time.
  for (const item of list) {
    // When the ids are exactly equal, return that item at once.
    if (item.id === id) return item;
  }
  // Nothing matched (or id was null): signal "not found".
  return null;
}

/* USD_RATE: how many yuan equal one US dollar (an approximate planning rate, not live data). */
const USD_RATE = 7.2;

/* formatMoney(amountInYuan, currency) prints a price as "¥4,500" or "$625" using the chosen currency.
   Negative amounts (discounts) are printed with the minus sign BEFORE the symbol: "-¥3,015". */
function formatMoney(amountInYuan, currency) {
  // Remember whether the number is negative, then work with its absolute value.
  const sign = amountInYuan < 0 ? "-" : "";
  const value = Math.abs(amountInYuan);
  // Dollars: divide by the rate, round, and add thousands separators.
  if (currency === "USD") return sign + "$" + Math.round(value / USD_RATE).toLocaleString("en-US");
  // Default: yuan rounded to whole numbers with separators.
  return sign + "¥" + Math.round(value).toLocaleString("en-US");
}

/* storageGet(key, fallback) reads JSON from localStorage; returns fallback if missing or blocked. */
function storageGet(key, fallback) {
  // Some browsers block storage, so everything is inside try/catch.
  try {
    // getItem returns null when the key does not exist.
    const raw = localStorage.getItem(key);
    // Parse the saved JSON text, or use the fallback.
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    // Storage blocked or data damaged: use the fallback so the site still works.
    return fallback;
  }
}

/* storageSet(key, value) saves a value as JSON text; returns true on success, false if storage is unavailable. */
function storageSet(key, value) {
  try {
    // Convert to JSON text and store it.
    localStorage.setItem(key, JSON.stringify(value));
    // Report success.
    return true;
  } catch (error) {
    // Report failure.
    return false;
  }
}
