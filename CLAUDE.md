# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project Overview

Marketing site for xyzdata (https://xyzdata.co): Majdi Rabia's data engineering
practice in Paris. Audience includes international (notably Japanese) clients,
so the site is in English. No Japanese text (Majdi removed it).

**Positioning:** the whole data chain, end to end: ingestion, Snowflake or
BigQuery, dbt models with tests, then BI and AI on top. dbt and Snowflake are
the headline skills. Theme parks are one case among several, not the focus.

Static single page, vanilla HTML + CSS, no build step. Deployed by GitHub Pages
from the `main` branch (CNAME `xyzdata.co`).

## Files

- `index.html` — the whole page, in section order:
  header · hero (headline + playable "screen" with its X/Y/Z pad, see game.js) · client
  logos · problem (X/Y/Z cards) · the chain (four levels;
  dbt level is the highlighted "core") · selected work · how we work (three
  stages) · Malt reviews · about · CTA ("Press start") · footer
- `world-models/index.html` — a second page, "Data for world models", for labs
  and startups building world models (linked from the nav and a bar on top of
  the home page). Same design and the same three stages. It reuses the home
  page's styles, game and client cases through `../` paths; its game runs with
  `data-theme="wm"`, which swaps the level names and packet words in game.js.
  World models are a new field for Majdi and the page says so: never claim
  past world-model clients, datasets he owns, or results there.
- `game.js` — "Data rush", the hero game, drawn on a canvas. Data packets
  slide along three lanes toward the X, Y and Z buttons; press the lane's
  button as a packet arrives: X ingests (API, CSV, LOG), Y tests (NULL, DUP,
  TYPO), Z models (JOIN, SUM, DIM). Four levels, each named after a problem
  companies really have (sources that break, the cloud bill, two totals for
  one number, AI on messy data), each faster, on a chiptune beat made with Web Audio; hits play
  the melody, combos multiply, a snowflake packet doubles points for a while.
  Misses drain the trust bar; clearing all four ends with the player dunking
  off the bars, then a rank and a "Book a call" button. While idle the game
  plays itself silently. Big X/Y/Z buttons sit under the screen for phones.
  Best score and the sound setting are kept in localStorage; the keyboard only
  starts a game while it's on screen, and the game pauses when scrolled away.
- `logos/` — client logos, shown in one colour via a CSS filter
- `styles.css` — mobile-first; base styles are the phone layout, `@media
  (min-width: 640px)` and `(min-width: 900px)` add the wider layouts
- `xyzdata-logo.svg` — the logo: X, Y, Z arcade buttons (blue, yellow, red) in
  a navy pill, rising like a chart, then DATA. All paths, no fonts.
  `xyzdata-logo-light.svg` / `@2x.png` are for dark backgrounds; `favicon.svg`
  is the buttons alone on cream.
- `og.png` — share image (1200×630), referenced by og:image / twitter:image
- Analytics: Umami (cookieless). Links carry `data-umami-event` attributes
  (`book-call`, `email`, `malt-profile`, with a `place`), and game.js sends
  `game-start`, `game-win` and `game-over`. `signals.js` sends `section-view`
  once a section has stayed mid-screen for a second. The Umami script tag is in the head,
  limited to xyzdata.co with `data-domains` so local previews are not counted.
- `robots.txt`, `sitemap.xml`, `llms.txt` — for search engines and LLMs.
  `llms.txt` is a plain summary of the page: update it when the offer, the
  clients or the contact details change. `index.html` also carries a JSON-LD
  block (ProfessionalService) in its head.

## Design rules

- Arcade style, after Sega and Konami: navy ink (`#14183A`), cream
  (`#F6EFE2`), and the three button colours blue `#1F57E0`, yellow `#FFC62B`,
  red `#E5322D`. No black-and-orange, no green, no purple.
- Dela Gothic One for headings, Press Start 2P only for small HUD labels,
  Bricolage Grotesque for body text.
- Chunky 2px ink borders and hard drop shadows; buttons press down on click.
- Pixel art is crisp (`shape-rendering: crispEdges`) and generated, not drawn
  by hand in the HTML.
- Sizes come from `clamp()` and the two breakpoints; don't add more.

## Content rules

- Voice is first person ("I", Majdi speaking). Short sentences, concrete.
- Offer is fixed-scope: Diagnostic (two weeks, fixed price) → Build (about two
  months) → Run (monthly). Keep those three; don't add services.
- Named clients, with Majdi's approval: Givaudan, Looping Experiences, Dohe
  Global, The Forecasting Company, Mooncard, Behind the app (shown as text:
  no official logo found). Don't add others without asking,
  and never name their internal databases or vendors.
- Don't lead with former employers (no "ex-lemlist").
- Reviews come from Majdi's Malt profile (4.7/5: Francois, Givaudan, five
  stars; Luca, Behind the app, five; Jean, Givaudan Digital Factory, four),
  plus Alexandre Touzet's recommendation, quoted as Majdi supplied it. Never
  invent review text.
- Booking buttons go to Calendly: https://calendly.com/majdi-xyzdata/30min.
  The email link (contact@xyzdata.co) sits under the hero buttons and next to
  the final CTA.
- The hero says who it is for (scale-ups, multi-site operators, international
  groups) and that Majdi works remotely in English across time zones.
- The client strip reads "Teams I've built with or advised" (The Forecasting
  Company was advisory work).

## Local preview

```bash
python3 -m http.server 8787
```
