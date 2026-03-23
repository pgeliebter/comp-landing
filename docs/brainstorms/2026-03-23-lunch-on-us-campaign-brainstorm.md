# Brainstorm: "Lunch Is On Us" Provider Recruitment Campaign

**Date:** 2026-03-23
**Status:** Ready for planning

## What We're Building

A mobile-first, single-scroll landing page for **Comprehensive Resources, Inc.** ("Where Caring Counts!") announcing new NYCDOE contracts and running a "Lunch Is On Us" campaign. Every qualifying provider (OT, PT, SLP, LCSW, LMHC, Psych) who signs up receives a **$20 Uber Eats gift card** emailed on **April 19th, 2026** to order lunch.

The page collects provider info via a form and sends it to a webhook on submit.

## Why This Approach

**Single-scroll storytelling page, mobile-first:**
- The gift card is the hook, the form is the goal — everything else supports conversion
- Single scroll is the best mobile UX pattern: no tabs, no nav complexity, just thumb-friendly scrolling
- Fast to build as static HTML/CSS/JS, easy to host anywhere
- Webhook integration keeps the frontend simple with no backend dependency

**Rejected alternative:** Tabbed sections per provider type — adds complexity, reduces mobile engagement, and the messaging doesn't vary enough per discipline to justify it.

## Key Decisions

1. **Brand:** Comprehensive Resources, Inc. / Comprehensive Network — Brooklyn, NY. Founded 1985. Tagline: "Where Caring Counts!®". Healthcare staffing for NYCDOE and other agencies.
2. **Tech stack:** Static HTML/CSS/JS. Form submits via `fetch()` POST to a webhook URL (to be provided).
3. **Mobile-first:** Design for mobile first, ensure desktop looks good too. Sticky CTA button on mobile.
4. **Provider types:** OT, PT, SLP, LCSW, LMHC, Psych (dropdown/select on form).
5. **Form fields:**
   - First name
   - Last name
   - Email
   - Phone number
   - Current zip code
   - NY license number (with basic format validation)
   - Provider type (select from: OT, PT, SLP, LCSW, LMHC, Psych)
6. **OPI link:** One general link to the NYS Office of the Professions license verification page for providers who need to look up their license number.
7. **Language:** English only.
8. **Campaign date:** Gift cards emailed April 19th, 2026.
9. **Page structure (top to bottom):**
   - Hero: Bold "Lunch Is On Us" headline + subhead about new NYCDOE contracts
   - Value prop: Brief section on what Comprehensive Resources offers providers
   - How it works: 3 simple steps (Sign up → Get verified → Enjoy lunch on us)
   - Sign-up form (the focal point)
   - Provider types accepted (visual badges/pills)
   - FAQ / fine print (eligibility, when gift cards are sent, etc.)
   - Footer with Comprehensive Resources branding

## Resolved Questions

1. **Brand colors:** Pull from comprehensivenet.com via screenshot/eyedropper.
2. **Logo:** Grab from comprehensivenet.com.
3. **Eligibility:** Open to anyone who signs up — no restriction to new providers only.
4. **Post-submit:** Show success message on page + prompt to share with colleagues.
