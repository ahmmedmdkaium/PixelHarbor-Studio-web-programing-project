# PixelHarbor Studio

An imagined web design studio for small businesses, schools and charities.
Visitors browse sample projects, build an itemised price quote for their own website, and book a free call with the quote attached.

> **Course project:** Web Programming, Class 15 (Planning a Complete Website)
> **Author:** AHMMED MD KAIUM · Student ID 2025510423 · Software Engineering · Class 2551801
> All clients, projects and prices are **imagined sample data**.

---

## How to open the site

No installation and no server are needed.

1. Extract the ZIP file.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox or Safari).

---

## Pages (7)

| Page | File | Purpose |
|------|------|---------|
| Home | `index.html` | Explains the studio, shows four packages, recent work and a testimonial slider |
| Services | `pages/services.html` | Four packages and eight add-on features with prices |
| Portfolio | `pages/portfolio.html` | Live search, category filter and sort of eight sample projects |
| Case study | `pages/project.html` | Challenge, solution and result of one project (reads `?project=`) |
| Quote estimator | `pages/quote.html` | Itemised price and delivery time calculator |
| Process & FAQ | `pages/process.html` | Five-step process and FAQ accordion |
| Book a call | `pages/contact.html` | Booking request form with the quote attached |

---

## Main features

### Feature 1: Live portfolio filter (`js/portfolio.js`)
- Search by name, tag or year while typing.
- Category chips (toggle buttons) and a sort menu (newest / A-Z).
- Live status message, empty state and a Clear button.
- The filter is written into the address bar (`?q=…&cat=…&sort=…`) and restored when the page opens, so a filtered view can be bookmarked or shared.

### Feature 2: Quote estimator (`js/quote.js`)
- Inputs: package, number of pages, add-on features, client type, maintenance plan and optional deadline.
- Validation with specific error messages; focus moves to the first invalid field.
- Result: itemised table, total, delivery time in weeks, rush fee (25% or 50% when the deadline is shorter than normal) and discounts (non-profit 10%, student 15%).
- Currency switch between yuan (¥) and US dollars ($, planning rate 7.2 ¥ per $).
- Quotes can be **saved** (browser `localStorage`), **loaded**, **deleted** and **printed**.

### Connected service
```
portfolio.html
  → project.html?project=<id>
    → quote.html?project=<id>
      → contact.html?quote=<id>&service=<id>&total=<n>&weeks=<n>
```
Each page reads the selection with `URLSearchParams` and shows it to the visitor. An unknown or missing id shows a friendly fallback.
Services also link with a fragment (`services.html#business`, highlighted with the CSS `:target` rule) and with `quote.html?service=<id>`.

### Professional extras
- Light / dark theme that follows the device setting and remembers the visitor's choice
- Sticky header, breadcrumbs, skip link and back-to-top button
- Toast messages, testimonial slider and FAQ accordion with Open all / Close all
- Booking confirmation with a reference number and a downloadable `.txt` copy of the request
- Print stylesheet (a printed quote shows only the quote)
- Meta description, Open Graph tags and JSON-LD structured data

### Accessibility and responsiveness
- Semantic landmarks, labelled fields, fieldsets and legends
- Visible keyboard focus, keyboard-operable controls
- `aria-live` status messages, `aria-invalid` on wrong fields
- `prefers-reduced-motion` support
- Cards become one column below 31rem; the menu collapses behind a button below 48rem

---

## Project structure

```
PixelHarbor_Studio/
├── index.html
├── Project_Report.docx
├── README.md
├── pages/
│   ├── services.html
│   ├── portfolio.html
│   ├── project.html
│   ├── quote.html
│   ├── process.html
│   └── contact.html
├── css/
│   └── style.css          # one shared stylesheet (light + dark theme variables)
├── js/
│   ├── data.js            # ALL data: services, features, projects, helpers
│   ├── main.js            # menu, theme toggle, back-to-top, toast, footer year
│   ├── home.js            # testimonial slider
│   ├── portfolio.js       # Feature 1
│   ├── project.js         # case study page
│   ├── quote.js           # Feature 2
│   ├── process.js         # FAQ open/close all
│   └── contact.js         # booking form
└── images/
    ├── logo.svg
    ├── favicon.svg
    └── (eight sample website mock-ups, .svg)
```

Script order on every page: `data.js` → `main.js` → page script.

---

## How to change the content

| I want to… | Edit |
|------------|------|
| Change a package price or delivery time | `SERVICES` in `js/data.js` |
| Add or change an add-on feature | `FEATURES` in `js/data.js` |
| Add a portfolio project | Add an object to `PROJECTS` in `js/data.js` and an image in `images/` |
| Change discounts | `CLIENT_TYPES` in `js/data.js` |
| Change the rush-fee rule | `calculateQuote()` in `js/quote.js` |
| Change colours | Variables at the top of `css/style.css` |

---

## Code comments

Every HTML, CSS and JavaScript file contains detailed line-by-line comments that explain what each part does.

## Credits

All HTML, CSS, JavaScript, the logo and the sample images were written for this project. No external libraries, fonts or images are used.
