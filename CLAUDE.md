# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project Overview

Marketing site for xyzdata (https://xyzdata.co), a data consultancy for
multi-site attractions operators: theme parks, water parks, ski resorts, zoos &
aquariums, family entertainment centers. Founder: Majdi Rabia, Paris.

**Positioning:** "One reliable revenue and attendance picture across every
site." We unify ticketing, F&B and retail data from every POS into one tested
model, so adding a new site is a mapping exercise, not a rebuild.

Static single page, vanilla HTML + CSS, no build step. Deployed by GitHub Pages
from the `main` branch (CNAME `xyzdata.co`).

## Files

- `index.html` — the whole page, in section order:
  header · hero (with CSS flow diagram) · problem (3 cards) · what we do
  (3 fixed-scope steps) · systems · proof (anonymised) · about · final CTA · footer
- `styles.css` — mobile-first; base styles are the phone layout, `@media
  (min-width: 640px)` and `(min-width: 900px)` add the wider layouts
- `xyzdata-logo.svg`, `favicon.svg` — brand assets

## Design rules

- One accent colour: `--accent: #0066FF`. Everything else is ink/grey/white.
- Lots of whitespace. No stock photos, no gradients, no decorative icons.
- Inter for type. Headings tight (`letter-spacing: -0.02em`).
- Sizes come from `clamp()` and the two breakpoints; don't add more.

## Content rules

- Voice is "we" (the consultancy), except the About section which is about Majdi.
- Short sentences. Concrete over abstract. No marketing adjectives.
- Offer is fixed-scope: Diagnostic (2 weeks, fixed price) → Unified Model build
  (6–8 weeks) → Ongoing data lead (monthly). Keep those three; don't add services.
- Proof section stays anonymised: no client names. Numbers must be real
  (currently 6 parks, 7 POS providers from a past engagement).
- Never name clients, their databases, or their POS/ticketing vendors anywhere
  in the site or in this file.
- CTA everywhere is "Book a 20-min call" → mailto:contact@xyzdata.co.
- Diagram numbers in the hero are illustrative; never present them as results.

## Local preview

```bash
python3 -m http.server 8787
```
