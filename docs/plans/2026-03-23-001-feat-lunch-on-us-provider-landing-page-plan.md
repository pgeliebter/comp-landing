---
title: "feat: Lunch Is On Us Provider Recruitment Landing Page"
type: feat
status: active
date: 2026-03-23
origin: docs/brainstorms/2026-03-23-lunch-on-us-campaign-brainstorm.md
deepened: 2026-03-23
---

# feat: "Lunch Is On Us" Provider Recruitment Landing Page

## Enhancement Summary

**Deepened on:** 2026-03-23
**Agents used:** Frontend Design, Security Sentinel, Performance Oracle, Spec Flow Analyzer, Frontend Races Reviewer, Architecture Strategist

### Key Improvements
1. **Design system:** Full visual spec with "Authoritative Warmth" aesthetic — serif headlines, navy hero, gradient form accent bar, system fonts for zero-cost performance
2. **Security hardening:** Cloudflare Turnstile + honeypot for bot protection, UTM sanitization, HTTPS enforcement on webhook
3. **Race condition fixes:** Synchronous double-submit guard, phone cursor preservation on auto-format, idempotent validation preventing blur/submit collision
4. **Performance:** Logo WebP conversion, critical CSS inlining, `defer` script loading — projected 40-73KB total page weight
5. **Edge cases:** Duplicate submission detection via localStorage, campaign close state, 8s fetch timeout with AbortController

### New Considerations Discovered
- NY license numbers are uniformly 6 digits across all provider types — no per-type format branching needed
- `navigator.share()` must be called synchronously from click handler (no `await` before it) or Safari throws `NotAllowedError`
- Phone auto-format cursor position must be restored synchronously via `setSelectionRange` in the same input handler — deferring fails on iOS Safari

---

## Overview

Build a mobile-first, single-scroll static landing page for **Comprehensive Resources, Inc.** announcing new NYCDOE contracts and running a "Lunch Is On Us" campaign. Licensed providers (OT, PT, SLP, LCSW, LMHC, Psych) who sign up receive a **$20 Uber Eats gift card** emailed on **April 19th, 2026**.

The page collects provider info via a sign-up form and POSTs it to a webhook endpoint. After submission, a success state with a share prompt encourages referrals.

(see brainstorm: docs/brainstorms/2026-03-23-lunch-on-us-campaign-brainstorm.md)

## Problem Statement / Motivation

Comprehensive Resources needs to recruit licensed providers for new NYCDOE contracts. A dedicated, high-conversion landing page with a tangible incentive (free lunch) creates urgency and a low-friction entry point. The page must be mobile-optimized since providers will likely encounter it via text/email/social on their phones.

## Brand Identity

**Company:** Comprehensive Resources, Inc. / Comprehensive Network
**Tagline:** "Where Caring Counts!"
**Founded:** 1985, Brooklyn, NY

### Color Palette

| Role | Hex | Usage |
|---|---|---|
| Primary action (buttons, links) | `#384AD3` | CTAs, form submit button — use sparingly so it hits hard |
| Dark navy (headings, hero bg) | `#131946` | Hero background, footer, headlines. Weight-bearing brand color |
| Mid navy | `#25318D` | Subheadings, secondary text |
| Light blue (accent) | `#0088CB` | Step numbers, inline links (not CTAs), icon fills, OPI link |
| Light periwinkle | `#8F98E2` | Focus ring color, tagline in hero, chevron indicators |
| Pale lavender | `#B5BCF0` | Section tints at 20-30% opacity, provider badges, form section bg |
| White | `#FFFFFF` | Page background, form card background |
| Light gray | `#E8E6E6` | Borders, dividers |
| Error red | `#C0392B` | Validation errors — universal, not brand color |
| Success green | `#27AE60` | Valid fields, success state checkmark |

**Critical contrast checks:**
- White text on `#384AD3`: 4.53:1 (passes AA)
- White text on `#131946`: 13.1:1 (passes AAA)
- Never use `#8F98E2` as background with white text (fails AA)

### Logo

Source: `https://static.wixstatic.com/media/1e2a0c_5822573b781241719272fbdbfda790d0~mv2.png`

**Performance requirement:** Download, resize to max 320px wide (2x display), convert to WebP. Keep PNG as fallback. Target: under 20KB (WebP).

```html
<picture>
  <source srcset="assets/logo.webp" type="image/webp">
  <img src="assets/logo.png" width="160" height="48"
       alt="Comprehensive Resources, Inc." loading="eager" fetchpriority="high">
</picture>
```

### Typography

**System font stack** (zero loading cost, instant render):

```css
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI",
               Roboto, Oxygen, Ubuntu, sans-serif;
}
```

**Type scale (mobile-first):**

| Element | Size | Weight | Line-height |
|---|---|---|---|
| Hero headline (h1) | 2.5rem / 40px (desktop: 3.5rem) | 700 | 1.1 |
| Section headline (h2) | 1.75rem / 28px (desktop: 2.25rem) | 600 | 1.2 |
| Card/step headline (h3) | 1.25rem / 20px | 600 | 1.3 |
| Body copy | 1rem / 16px | 400 | 1.65 |
| Labels | 0.875rem / 14px | 600 | 1.4 |
| Fine print | 0.75rem / 12px | 400 | 1.5 |

## Proposed Solution

A single `index.html` file with linked CSS and JS. No build step, no framework — pure static HTML/CSS/JS. Vanilla JS handles all interactions (no Alpine.js — the page's interactive requirements are trivially simple).

**Deployment:** Netlify Drop (drag folder, instant HTTPS + CDN) or Cloudflare Pages.

### Page Structure (top to bottom)

```
┌─────────────────────────────────┐
│  HERO (bg: #131946 navy)        │
│  Logo + "Where Caring Counts!"  │
│  Badge: "New NYCDOE Contracts"  │
│  H1: "Lunch Is On Us!"         │
│  Sub: $20 Uber Eats on Apr 19  │
│  [CTA: Sign Up Now ↓]          │
├─────────────────────────────────┤
│  VALUE PROP (bg: white)         │
│  3 benefit cards with icons     │
├─────────────────────────────────┤
│  HOW IT WORKS (bg: lavender 20%)│
│  1→2→3 numbered steps           │
├─────────────────────────────────┤
│  PROVIDER TYPES (bg: white)     │
│  Pill badges for each type      │
├─────────────────────────────────┤
│  SIGN-UP FORM (bg: lavender 15%)│
│  White card with gradient accent │
│  7 fields + submit              │
│  OPI link + privacy statement   │
├─────────────────────────────────┤
│  SUCCESS STATE (replaces form)  │
│  Checkmark + confirmation       │
│  Share prompt                   │
├─────────────────────────────────┤
│  FAQ (bg: white)                │
│  <details>/<summary> accordion  │
├─────────────────────────────────┤
│  FOOTER (bg: #131946 navy)      │
│  Logo, contact, fine print      │
└─────────────────────────────────┘

Mobile: Sticky navy CTA bar at bottom
(hidden when form is in viewport)
```

## Technical Approach

### File Structure

```
comp-landing/
├── index.html          # Single-page landing (includes critical CSS inline in <head>)
├── styles.css          # Full stylesheet (preloaded, non-render-blocking)
├── script.js           # Form handling, validation, interactions (loaded with defer)
├── assets/
│   ├── logo.webp       # CRI logo (WebP, <20KB)
│   └── logo.png        # PNG fallback (<40KB)
├── docs/
│   ├── brainstorms/
│   └── plans/
└── CLAUDE.md
```

### CSS Delivery Strategy

Split CSS into **critical path** (inline in `<head>`) and **full stylesheet** (non-render-blocking):

```html
<head>
  <!-- Critical CSS: header + hero + sticky CTA only (~3-5KB) -->
  <style>/* header, hero, base typography, sticky bar */</style>

  <!-- Full stylesheet loads without blocking render -->
  <link rel="preload" href="styles.css" as="style"
        onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="styles.css"></noscript>
</head>
<body>
  <!-- ... -->
  <script src="script.js" defer></script>
</body>
```

### Form Fields & Validation

All fields required.

| Field | Input Type | `inputmode` | `autocomplete` | Validation |
|---|---|---|---|---|
| First Name | `text` | `text` | `given-name` | Non-empty, min 2 chars |
| Last Name | `text` | `text` | `family-name` | Non-empty, min 2 chars |
| Email | `email` | `email` | `email` | Valid email format |
| Phone | `tel` | `tel` | `tel` | 10-digit US number, auto-format as `(555) 555-5555` |
| Current Zip Code | `text` | `numeric` | `postal-code` | Exactly 5 digits, `maxlength="5"` |
| Provider Type | `select` | — | — | Must select one of: OT, PT, SLP, LCSW, LMHC, Psych |
| NY License # | `text` | `numeric` | — | 6 digits (NYS OPI format, uniform across all provider types) |

**NY License Number:** All NYS professional licenses are **6 numeric digits**, zero-padded. No alphabetic prefixes. No per-type format variation — the profession is identified separately by provider type selection.

**OPI Lookup Link:** Include below the license field:
> "Don't know your license number? [Look it up on the NYS Office of Professions](https://www.op.nysed.gov/verification-search)"
>
> Link must use `target="_blank" rel="noopener noreferrer"`.

### Validation Strategy

Use a single idempotent `validateField(field)` function called by all handlers. This prevents blur/submit collision race conditions:

```javascript
const touched = new Set();

fields.forEach(field => {
  field.addEventListener('blur', () => {
    touched.add(field.name);
    validateField(field);
  });
  field.addEventListener('input', () => {
    if (touched.has(field.name)) validateField(field);
  });
});

// On submit: mark all touched, validate all, focus first invalid
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (formState !== STATE_IDLE) return; // sync guard
  fields.forEach(f => touched.add(f.name));
  const firstInvalid = fields.find(f => !validateField(f));
  if (firstInvalid) {
    firstInvalid.focus();
    firstInvalid.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  // proceed to submit...
});
```

**Error messages must be specific and instructive:**
- Phone: "Please enter a 10-digit US phone number, like (555) 555-5555"
- Zip: "Please enter a 5-digit zip code"
- License: "Please enter your 6-digit NY license number"
- Email: "Please enter a valid email address"

### Phone Auto-Formatting (with cursor preservation)

The cursor position must be restored synchronously in the same `input` handler — deferring via `setTimeout` or `requestAnimationFrame` fails on iOS Safari:

```javascript
phoneInput.addEventListener('input', (e) => {
  const cursor = e.target.selectionStart;
  const raw = e.target.value;
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  const formatted = formatPhone(digits);

  // Count digits before cursor in old value
  const digitsBeforeCursor = raw.slice(0, cursor).replace(/\D/g, '').length;
  e.target.value = formatted;

  // Restore cursor to same digit position in new formatted string
  let newCursor = 0;
  let digitsSeen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (digitsSeen === digitsBeforeCursor) { newCursor = i; break; }
    if (/\d/.test(formatted[i])) digitsSeen++;
    newCursor = i + 1;
  }
  e.target.setSelectionRange(newCursor, newCursor); // MUST be synchronous
});
```

### Form Submission

**Synchronous state guard** prevents double-submit (button disable alone is async and vulnerable to rapid taps):

```javascript
const WEBHOOK_URL = 'https://YOUR_WEBHOOK_URL_HERE'; // Must be HTTPS

const STATE_IDLE    = Symbol('idle');
const STATE_LOADING = Symbol('loading');
const STATE_SUCCESS = Symbol('success');
const STATE_ERROR   = Symbol('error');

let formState = STATE_IDLE;

// HTTPS enforcement
if (!WEBHOOK_URL.startsWith('https://')) {
  console.error('Webhook URL must use HTTPS');
}

// Sanitize UTM parameters
const ALLOWED_UTM = /^[a-zA-Z0-9_\-\.]{1,100}$/;
function sanitizeUtm(value) {
  return value && ALLOWED_UTM.test(value) ? value : null;
}

async function submitForm() {
  if (formState !== STATE_IDLE) return; // sync guard — fires before any await
  formState = STATE_LOADING;
  submitBtn.disabled = true;
  submitBtn.setAttribute('aria-busy', 'true');

  const params = new URLSearchParams(window.location.search);
  const payload = {
    firstName: form.firstName.value.trim(),
    lastName: form.lastName.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.replace(/\D/g, ''), // raw digits
    zip: form.zip.value.trim(),
    providerType: form.providerType.value,
    licenseNumber: form.licenseNumber.value.trim(),
    submittedAt: new Date().toISOString(),
    utm_source: sanitizeUtm(params.get('utm_source')),
    utm_medium: sanitizeUtm(params.get('utm_medium')),
    utm_campaign: sanitizeUtm(params.get('utm_campaign')),
    // Honeypot field NOT included (if populated, don't submit at all)
  };

  // Check honeypot — abort silently if filled (bot)
  if (form.querySelector('[name="website"]').value) {
    showFakeSuccess(); // show success to fool bots
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    formState = STATE_SUCCESS;
    localStorage.setItem('cri_submitted', 'true'); // prevent duplicate on revisit
    showSuccessState();
  } catch (err) {
    clearTimeout(timeout);
    formState = STATE_ERROR;

    if (err.name === 'AbortError') {
      showError('Request timed out. Please check your connection and try again.');
    } else {
      showError('Something went wrong. Please try again or call us at (718) 859-5000.');
    }

    formState = STATE_IDLE; // allow retry
    submitBtn.disabled = false;
    submitBtn.removeAttribute('aria-busy');
  }
}
```

### Bot Protection

1. **Cloudflare Turnstile** (free, invisible challenge) — add before form submit
2. **Honeypot field** — hidden input `name="website"` with `tabindex="-1"` and `autocomplete="off"`, visually hidden via CSS. If populated, silently show fake success.

```html
<!-- Honeypot: hidden from humans, filled by bots -->
<div aria-hidden="true" style="position:absolute;left:-9999px">
  <label for="website">Website</label>
  <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
</div>
```

### Duplicate Submission Handling

- **Same session:** Synchronous `formState` guard prevents double-tap
- **Return visit:** Check `localStorage.getItem('cri_submitted')` on page load. If set, show a "You've already signed up!" message instead of the form
- **Server-side:** Document that webhook receiver should deduplicate by email or license number

### Success State + Share Prompt

After successful submission, the form card is replaced in-place:

1. **Confirmation:** "You're in! Check your email on April 19th for your $20 Uber Eats gift card."
2. **What's next:** "A recruiter will also reach out about opportunities matching your specialty."
3. **Share prompt:** "Know a colleague who'd want in?"

**Focus management:** The success container must have `tabindex="-1"`. Query the element *after* the DOM swap, then call `.focus({ preventScroll: false })`. Do not call `scrollIntoView()` separately — it competes with focus-scroll and causes double-scroll jank on iOS.

**Web Share API:** Must be called synchronously from the click handler (no `await` before it). Handle `AbortError` (user cancelled) silently. Fallback: `navigator.clipboard.writeText()` with "Copied!" confirmation.

```javascript
shareBtn.addEventListener('click', () => {
  if (navigator.share) {
    navigator.share({
      title: 'Lunch Is On Us — Comprehensive Resources',
      text: 'I just signed up for a $20 Uber Eats gift card. You should too!',
      url: window.location.origin + window.location.pathname // strip UTM params
    }).catch(err => {
      if (err.name !== 'AbortError') console.warn('Share failed:', err);
    });
  } else {
    navigator.clipboard.writeText(window.location.origin + window.location.pathname)
      .then(() => { copyBtn.textContent = 'Copied!'; });
  }
});
```

### Mobile-First Design

- **Baseline viewport:** 375px (iPhone SE)
- **Page padding:** 20px (mobile), 40px (tablet), centered max-width 640px (desktop)
- **All touch targets:** minimum 48x48px
- **Input height:** 52px with 1.5px border, 8px border-radius
- **Submit button height:** 60px, full width, border-radius 10px
- **Sticky CTA bar:** Navy (`#131946`) background, fixed bottom, `env(safe-area-inset-bottom)` padding. Contains short copy + compact CTA button.
  - **Initial state:** CSS `display: none` (prevents flash before JS loads)
  - **Observe the hero CTA button** (not the form) with `IntersectionObserver` — when hero CTA leaves viewport, show sticky bar. When form enters viewport, hide it.
  - **Transition:** `transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)` — slide, don't snap
- **Labels above inputs** (never floating/placeholder-only)
- **Single column layout** — never split first/last name side-by-side on mobile
- **Phone auto-formatting** with cursor position preservation

### Form Visual Design

**Form card:**
```css
.form-card {
  background: white;
  border: 1px solid rgba(19, 25, 70, 0.12);
  border-radius: 16px;
  padding: 32px; /* mobile: 24px */
  box-shadow: 0 8px 40px rgba(19, 25, 70, 0.12), 0 2px 8px rgba(19, 25, 70, 0.06);
  max-width: 560px;
  margin: 0 auto;
}

/* Gradient accent bar at top of form */
.form-card::before {
  content: '';
  display: block;
  height: 4px;
  background: linear-gradient(90deg, #384AD3, #0088CB);
  border-radius: 16px 16px 0 0;
  margin: -32px -32px 24px; /* pull to card edges */
}
```

**Input focus state:**
```css
input:focus, select:focus {
  border-color: #384AD3;
  box-shadow: 0 0 0 3px rgba(56, 74, 211, 0.18);
  outline: none;
}
```

**Error state:**
```css
.input--error { border-color: #C0392B; box-shadow: 0 0 0 3px rgba(192, 57, 43, 0.12); }
.field-error { color: #C0392B; font-size: 0.8rem; margin-top: 4px; }
```

### Hero Section Design

**Background:** `#131946` navy full-bleed. No photography.

**Layout (mobile, top to bottom):**
1. Logo centered, 40px padding-top, ~120px wide
2. Tagline "Where Caring Counts!" — 0.75rem, `#8F98E2`, uppercase, letter-spacing 0.1em
3. Badge pill: "New NYCDOE Contracts" — `rgba(#0088CB, 0.2)` bg, `#0088CB` text, 0.75rem uppercase
4. H1: "Lunch Is On Us!" — 2.5rem, white, centered
5. Subhead: "Sign up and we'll email you a $20 Uber Eats gift card on April 19th." — 1.05rem, `#B5BCF0`
6. Hero CTA button: full-width, `#384AD3`, "Claim Your Free Lunch"

**Entry animation (CSS only, staggered):**
```css
.hero-content > * {
  opacity: 0; transform: translateY(16px);
  animation: fadeUp 0.6s ease-out forwards;
}
.hero-content > *:nth-child(1) { animation-delay: 0ms; }
.hero-content > *:nth-child(2) { animation-delay: 100ms; }
/* ... etc */
```

### Section Background Rhythm

```
Hero:          #131946 (navy)
Value Prop:    white
How It Works:  rgba(#B5BCF0, 0.2) (lavender tint)
Provider Types: white
Form Section:  rgba(#B5BCF0, 0.15)
FAQ:           white
Footer:        #131946 (navy — bookends with hero)
```

### Accessibility (WCAG 2.1 AA)

- All inputs have visible `<label>` with `for`/`id` pairing
- `aria-describedby` pointing to both hint text and error spans
- Error spans use `aria-live="polite"` for screen reader announcement
- `aria-invalid="true"` set on fields with errors
- Focus moved to first invalid field on submit failure (with `scrollIntoView`)
- Success container has `tabindex="-1"`, receives focus after DOM swap
- `:focus-visible` outlines: `3px solid #384AD3; outline-offset: 2px`
- Color contrast ratios meet 4.5:1 minimum for all text
- `required` attribute on all mandatory fields
- FAQ uses native `<details>`/`<summary>` (built-in keyboard + screen reader support, zero JS)
- Honeypot field has `aria-hidden="true"` and `tabindex="-1"`

### FAQ Content

Native `<details>`/`<summary>` elements — zero JavaScript required:

1. **Who is eligible?** — Any licensed OT, PT, SLP, LCSW, LMHC, or Psychologist with a valid NY license number. New and existing providers welcome.
2. **When will I get the gift card?** — On April 19th, 2026, via email to the address you provide.
3. **What are the new NYCDOE contracts?** — Comprehensive Resources has secured new contracts with the NYC Department of Education for related services. Sign up and a recruiter will share details matching your specialty.
4. **Is my information safe?** — Yes. Your data is used only for recruitment outreach and gift card delivery. We never sell your information. [Privacy notice link]
5. **How do I find my NY license number?** — Visit the [NYS Office of Professions verification search](https://www.op.nysed.gov/verification-search) and search by your name.
6. **Is there a deadline to sign up?** — Sign up before April 19th, 2026 to receive your gift card.

### Privacy & Compliance

- **Privacy statement near form:** "Your information is used only for recruitment outreach and gift card delivery. It is never sold. [Read our full privacy notice]"
- **NY SHIELD Act:** License numbers are protected private information. Webhook receiver must encrypt data at rest. Document retention/deletion policy.
- **Phone disclaimer:** "We'll use this to follow up about opportunities in your area."
- All external links use `rel="noopener noreferrer"`

## Acceptance Criteria

### Functional Requirements

- [ ] Landing page loads as a single HTML page with no build step
- [ ] All 7 form fields render with correct input types, inputmode, and autocomplete
- [ ] Provider type dropdown includes: OT, PT, SLP, LCSW, LMHC, Psych
- [ ] License number field validates 6-digit numeric format
- [ ] OPI lookup link opens https://www.op.nysed.gov/verification-search in new tab with `rel="noopener noreferrer"`
- [ ] Phone number auto-formats as `(555) 555-5555` while typing with cursor position preserved
- [ ] Zip code restricted to 5 digits with numeric keyboard on mobile
- [ ] Form validation fires on blur and shows inline, specific error messages
- [ ] On submit: synchronous state guard prevents double-submit, disables button, shows loading state
- [ ] Form POSTs JSON to configurable webhook URL via `fetch()` with 8s AbortController timeout
- [ ] `response.ok` checked explicitly (fetch doesn't throw on 4xx/5xx)
- [ ] On success: form replaced with confirmation + share prompt, focus moved to success container
- [ ] Share button uses Web Share API on mobile (called synchronously from click), clipboard copy fallback on desktop
- [ ] Sticky CTA bar visible on mobile when hero CTA is out of viewport, hidden when form is in viewport
- [ ] FAQ accordion uses native `<details>`/`<summary>` — no JavaScript
- [ ] UTM parameters (source, medium, campaign) captured, sanitized, and included in webhook payload
- [ ] Honeypot hidden field prevents bot submissions
- [ ] Return visitors who already submitted see "already signed up" message (localStorage check)
- [ ] Webhook URL must be HTTPS (enforced in JS)

### Non-Functional Requirements

- [ ] Mobile-first: fully usable at 375px width
- [ ] All touch targets >= 48x48px
- [ ] WCAG 2.1 AA compliant (labels, aria, contrast, focus management)
- [ ] Page weight under 200KB total (target: 40-73KB with WebP logo)
- [ ] Loads in under 2s on 3G connection
- [ ] Works in Safari (iOS 14+), Chrome (Android 90+), Chrome/Firefox/Safari (desktop current -2)
- [ ] Critical CSS inlined; full stylesheet loaded non-render-blocking
- [ ] `script.js` loaded with `defer` attribute

### Visual Requirements

- [ ] Uses Comprehensive Resources brand colors (#384AD3 primary, #131946 navy, #0088CB accent)
- [ ] CRI logo in WebP with PNG fallback, displayed in hero and footer
- [ ] System font stack (no web font loading)
- [ ] Professional healthcare aesthetic — "Authoritative Warmth"
- [ ] "Where Caring Counts!" tagline visible in hero
- [ ] Form card with gradient accent bar (#384AD3 → #0088CB)
- [ ] Navy hero + navy footer bookend the page
- [ ] Alternating white / lavender-tint section backgrounds

## Implementation Phases

### Phase 1: HTML Structure + Styling (~60% of work)

**Files:** `index.html`, `styles.css`, `assets/logo.webp`, `assets/logo.png`

1. Download CRI logo, resize to 320px wide, convert to WebP + PNG fallback
2. Build complete HTML structure: hero → value prop → how it works → provider badges → form → FAQ → footer
3. Inline critical CSS in `<head>` (header + hero + sticky bar)
4. Full `styles.css`: mobile-first typography, colors, layout, form card styling, section backgrounds
5. Responsive breakpoints (375px → 640px → 1024px)
6. Sticky CTA bar with navy background, safe-area padding, slide transition
7. Hero section with staggered fade-up CSS animation
8. Form card with gradient accent bar, input focus/error/valid states
9. FAQ with native `<details>`/`<summary>` and CSS animation
10. Honeypot hidden field in form

### Phase 2: Form Logic + Validation (~30% of work)

**Files:** `script.js`

1. Idempotent `validateField()` function with `touched` set
2. Field-specific validators (phone, zip, email, license, required)
3. Phone auto-formatting with cursor position preservation
4. Zip code digit restriction on input
5. Validation error display with aria attributes
6. Form state machine (IDLE → LOADING → SUCCESS/ERROR)
7. Synchronous double-submit guard
8. Form submit handler with `fetch()` POST, AbortController timeout, `response.ok` check
9. Honeypot check before submission
10. UTM parameter sanitization and capture
11. HTTPS enforcement on webhook URL
12. Success state DOM swap with focus management
13. Web Share API (synchronous from click) + clipboard fallback
14. Sticky CTA show/hide via IntersectionObserver (observe hero CTA)
15. Return visitor detection via localStorage
16. Smooth scroll for hero CTA button click

### Phase 3: Polish + Testing (~10% of work)

1. Cross-browser testing (Safari iOS 14+, Chrome Android 90+, desktop current -2)
2. Accessibility: keyboard nav, VoiceOver, contrast check
3. Performance: verify page weight <200KB, check no render-blocking resources
4. Copy review and final polish

## Dependencies & Risks

| Risk | Mitigation |
|---|---|
| Webhook URL not yet provided | Placeholder constant; HTTPS enforced |
| CORS issues with webhook | Document: webhook must send `Access-Control-Allow-Origin` header |
| Logo from Wix CDN may change | Downloaded, resized, converted to WebP locally |
| Bot spam on exposed webhook | Cloudflare Turnstile + honeypot field |
| Duplicate submissions | Sync state guard + localStorage + server-side dedup by email/license |
| Campaign end date not defined | Add FAQ entry; manual form disable when campaign closes |
| Provider types may change | Provider list in a JS constant for easy updates |

## Performance Budget

| Asset | Target Weight |
|---|---|
| index.html (HTML + critical inline CSS) | 12-18KB |
| styles.css (full stylesheet) | 12-20KB |
| script.js | 8-15KB |
| logo.webp | 8-20KB |
| **Total** | **40-73KB** |

On 3G at ~400Kbps: ~1.5s transfer. First contentful paint: ~800ms-1.2s.

## Sources & References

### Origin

- **Brainstorm document:** [docs/brainstorms/2026-03-23-lunch-on-us-campaign-brainstorm.md](docs/brainstorms/2026-03-23-lunch-on-us-campaign-brainstorm.md) — Key decisions carried forward: single-scroll mobile-first approach, static HTML/CSS/JS stack, webhook form submission, success + share prompt UX

### External References

- NYS OPI License Verification: https://www.op.nysed.gov/verification-search
- NY license format: 6 numeric digits, zero-padded, uniform across OT/PT/SLP/LCSW/LMHC/Psych (source: eMedNY documentation)
- Comprehensive Resources website: https://www.comprehensivenet.com
- Brand colors extracted from comprehensivenet.com CSS custom properties
- Cloudflare Turnstile: https://developers.cloudflare.com/turnstile/
