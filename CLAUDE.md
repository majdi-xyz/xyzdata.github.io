# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project Overview

Marketing site for xyzdata (https://xyzdata.co), a data consultancy for
multi-site attractions operators: theme parks, water parks, ski resorts, zoos &
aquariums, family entertainment centers. Founder: Majdi Rabia, Paris.

**Positioning:** "One reliable revenue and attendance picture across every
site." I unify ticketing, F&B and retail data from every POS into one tested
model, so adding a new site is a mapping exercise, not a rebuild.

Static single page, vanilla HTML + CSS, no build step. Deployed by GitHub Pages
from the `main` branch (CNAME `xyzdata.co`).

## Files

- `index.html` — the whole page, in section order:
  header · hero (inline SVG: the planet as a ride, a coaster track looping it,
  data chips floating off it) · problem (three ticket stubs) · what we do
  (three stops on a ride map) · systems · quiet proof line · about · CTA · footer
- `styles.css` — mobile-first; base styles are the phone layout, `@media
  (min-width: 640px)` and `(min-width: 900px)` add the wider layouts
- `xyzdata-logo.svg` — the logo: three rails (x, y, z) forming a coaster M, the
  moon above the dip, hand-drawn retro-futurist lettering. All paths, no fonts.
  Rails brown, caramel, green; green moon. `xyzdata-logo-light.svg` / `@2x.png` are the versions
  for dark backgrounds; `favicon.svg` is the one-rail version.
- `og.png` — share image (1200×630), referenced by og:image / twitter:image

## Design rules

- Concept: the planet is the attraction. Keep the theme-park metaphor light
  (ride, stops, ticket stubs); never cartoonish.
- Palette: beige (`#F2EADB`), brown ink (`#402A1D`), one accent: forest green
  (`--accent: #356648`). Caramel (`#9A6A43`) only in the logo and small touches.
  No black, orange or blue anywhere.
- Fraunces (serif) for headings, Bricolage Grotesque for everything else. No
  icons, no stock photos, no gradients beyond the globe shading.
- Section dividers are dashed "ticket perforation" lines (`--perf`).
- The hero SVG is hand-written; cars ride the front arc with CSS `offset-path`
  and stop under `prefers-reduced-motion`.
- Sizes come from `clamp()` and the two breakpoints; don't add more.

## Content rules

- Voice is first person ("I", Majdi speaking). Keep "X, not Y" phrasing to
  the hero only.
- Short sentences. Concrete over abstract. No marketing adjectives.
- Offer is fixed-scope: Diagnostic (2 weeks, fixed price) → Unified Model build
  (6–8 weeks) → Ongoing data lead (monthly). Keep those three; don't add services.
- No digits anywhere in visible copy: durations in words, no stats, no year.
- Proof stays a single quiet sentence with nothing that identifies an operator.
- Never name clients, their databases, or their POS/ticketing vendors anywhere
  in the site or in this file.
- CTA everywhere is "Book a short call" → mailto:contact@xyzdata.co.

## Local preview

```bash
python3 -m http.server 8787
```
