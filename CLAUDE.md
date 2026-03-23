# Comprehensive Resources — "Lunch Is On Us" Landing Page

## What This Is

A static landing page for **Comprehensive Resources, Inc.** promoting their "Lunch Is On Us" campaign. Licensed NY providers (OT, PT, SLP, LCSW, LMHC, Psych) who sign up get a **$20 Uber Eats gift card** emailed on **April 19th, 2026**, celebrating new NYCDOE contracts for the 2026–27 school year.

**Live URL:** Deployed on Render as a static site
**Repo:** https://github.com/pgeliebter/comp-landing

## File Structure

```
comp-landing/
├── index.html      ← The entire page (HTML + critical inline CSS)
├── styles.css      ← Full stylesheet (loaded non-render-blocking)
├── script.js       ← All form logic, validation, interactions
├── config.js       ← Webhook URL config (injected by Render at build time)
├── render.yaml     ← Render deployment config
├── assets/
│   ├── logo.webp   ← CRI logo (13KB, primary)
│   └── logo.png    ← CRI logo fallback (28KB)
└── docs/           ← Brainstorm and plan documents
```

## How To Change Things

### Change the webhook URL (where form submissions go)

**Option A — Render dashboard:** Set `WEBHOOK_URL` env var and redeploy. The `render.yaml` build command injects it into `config.js` automatically.

**Option B — Direct edit:** Change the URL in `config.js`:
```js
window.__CRI_CONFIG__ = {
  webhookUrl: 'https://your-actual-webhook-url.com'
};
```

`script.js` reads from `window.__CRI_CONFIG__.webhookUrl` with a fallback to the placeholder.

### Change copy/text

All visible text is in `index.html`. Key sections to find:

- **Hero headline/sub:** Search for `Lunch Is On Us` (~line 341)
- **Hero pill badge:** Search for `hero-pill` (~line 339)
- **"What's the catch?" popups:** Search for `catch-popup` — there are TWO: one in the hero, one under the form submit button
- **Social proof stats:** Search for `proof-stat` (~line 365)
- **Value prop cards:** Search for `card-icon` (~line 396)
- **Testimonials:** Search for `testimonial-quote` (~line 420)
- **Steps:** Search for `step-num` (~line 467)
- **Provider badges:** Search for `class="badge"` (~line 499)
- **Urgency banner:** Search for `urgency-banner` (~line 524)
- **Form intro text:** Search for `form-intro-text` (~line 548)
- **FAQ questions:** Search for `faq-item` (~line 695)
- **Footer:** Search for `class="footer"` (~line 737)

### Change colors

The design uses these primary colors:

| Color | Hex | Used For |
|---|---|---|
| Emerald (primary) | `#00a685` | Buttons, accents, links, tags |
| Emerald hover | `#00bd96` | Button hover states |
| Dark navy | `#0f1235` | Headings, urgency banner bg |
| Body text | `#1a1a2e` | Main text color |
| Muted text | `#5a5a7a` | Secondary text |
| Subtle text | `#8a8aa0` | Hints, dates, meta text |
| Light bg | `#f8fafb` | Hero background |
| Alt bg | `#f4f6f8` | Alternating section backgrounds |
| Error red | `#d63031` | Validation errors |
| Urgency orange | `#e85d2a` | April 19th date highlight |

Colors are used directly (no CSS variables) in both `index.html` (critical CSS) and `styles.css`. To change the primary emerald, search and replace `#00a685` in both files.

### Change fonts

Uses **Outfit** (headlines) and **DM Sans** (body) from Google Fonts. The `<link>` tag is in `index.html` `<head>`. To change:
1. Update the Google Fonts URL in `index.html`
2. Update `font-family` references in both `index.html` (critical CSS) and `styles.css`

### Add/remove form fields

Form fields are in `index.html` inside `<form id="signup-form">`. Each field needs:
1. The HTML (`<div class="field-group">` with label, input, error span)
2. A validator in `script.js` in the `VALIDATORS` object (~line 53)
3. Added to the `fieldIds` array in `initFieldValidation()` (~line 119) and `handleSubmit()` (~line 283)
4. Added to the `payload` object in `handleSubmit()` (~line 324)

### Change provider types

The provider type dropdown options are in `index.html` inside `<select id="providerType">` (~line 614). The badge pills are in the eligibility section (~line 499). Update both.

### Change the logo

Replace `assets/logo.webp` and `assets/logo.png`. The logo appears in two places:
- Hero: `width="180"` (~line 335)
- Footer: `width="100"` (~line 742)

### Campaign date (April 19th)

The date appears in multiple places. Search for `April 19` in `index.html` to find all instances. Key locations:
- Hero sub text
- Hero date line
- Form intro text
- Success state confirmation
- FAQ answers
- Already-submitted state

## Architecture Decisions

### Why static HTML (no framework)?
- Zero build step, instant deploy anywhere
- Page weight ~100KB total — loads in <2s on 3G
- No JS framework overhead for a single form page

### Why inline critical CSS?
- The hero, buttons, and sticky CTA styles are inlined in `<head>` so they render before `styles.css` loads
- `styles.css` is loaded via `<link rel="preload">` with a non-render-blocking pattern

### Form submission flow
1. User clicks submit → synchronous state guard prevents double-submit
2. Honeypot check (hidden field `#website` — if filled, fake success shown to bot)
3. UTM params sanitized from URL query string
4. `fetch()` POST to webhook with 8-second AbortController timeout
5. Success: localStorage flag set, form replaced with confirmation + share prompt
6. Error: message shown with phone fallback, button re-enabled
7. Return visitors: localStorage check on page load shows "already submitted" state

### Scroll animations
`[data-animate]` elements start hidden and animate in via IntersectionObserver. The observer script is inline in `index.html` before `script.js`.

### "What's the catch?" popups
Two independent instances (hero + form). Wired up by `wireUpCatch()` function in an inline script at the bottom of `index.html`.

## Deployment (Render)

The `render.yaml` configures a static site:
- **Build command:** `sed` replaces the placeholder webhook URL in `config.js` with the `WEBHOOK_URL` env var
- **Publish path:** `.` (root — all files served as-is)
- **Security headers:** X-Frame-Options DENY, X-Content-Type-Options nosniff

### To deploy:
1. Connect repo `pgeliebter/comp-landing` on Render dashboard
2. Set `WEBHOOK_URL` environment variable
3. Deploy from `main` branch

### To update:
Push to `main` → Render auto-deploys.

## Local Development

```bash
python3 -m http.server 8765
# Visit http://localhost:8765/
```

No build step needed. Edit files, refresh browser.
