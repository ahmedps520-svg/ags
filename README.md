# AGS Contracting Company — شركة AGS للمقاولات

Proposed site for **AGS Group / AGS Contracting Company**, Al Bisma Tower 1, Prince Majid Road, Jeddah.
Rebuilt from everything on [ags.sa](https://ags.sa/) (all 22 pages) plus their Google listing.
Plain HTML/CSS/JS, no build step, no dependencies.

Live preview: https://ahmedps520-svg.github.io/ags/ (marked `noindex` — a pitch, not AGS's official site)

## Run it

```bash
npx --yes serve -l 5430 ags
```

(or `preview_start ags` — it is in `.claude/launch.json`)

## Business details baked in

| Field | Value | Source |
|---|---|---|
| Phone | +966 58 103 4155 → `tel:+966581034155` | ags.sa footer/contact, Google |
| Email | Info@agssaudi.com | ags.sa footer |
| Address | Al Bisma Tower 1, 3rd floor, Office 9, Prince Majid Road, Aziziyah, Jeddah 23342 | ags.sa + Google (H663+56J) |
| Hours | Sat–Thu 8:00–17:00, Friday closed | Google listing |
| Rating | 4.6 ★ from 26 reviews | Google listing (1 Dec 2026) |
| Map | `maps.google.com/?cid=12670067061533739726` · 21.56047, 39.2030181 | Google |

Arabic is the default and ships in the markup. The EN toggle is remembered in `localStorage` as `ags-lang`.

## What's on the page

Hero · ticker · About (mission, 2 pillars, counters, 5 areas of expertise) · **all 10 services**
(each opens a full detail sheet with every sub-service from its ags.sa page; deep links like `#svc-mep`) ·
Why AGS (6 reasons) · Our commitment (6, pinned horizontal scroll) · Founders' message ·
AGS Group (Transpire Arabia, ASK Contracting, Pepper & Hot) · Partners · Google reviews · FAQ (all 5) ·
Join our team · Contact (details, form, map) · footer with Mamar credit.

The contact form has no backend: it opens the visitor's email app with the message filled in, addressed to Info@agssaudi.com.

## Things to confirm with AGS (deliberate choices)

- **Counters 398+ projects / 120+ clients** come from their About page. Their same counter block also says
  "86% Website Analysis" and "240+ Support Done", which look like template filler, so those two are left out.
  Ask whether 398 / 120 are real before pitching them as facts.
- **Partners:** 11 regional logos are shown (Yamama Cement, Alkifah, Saudi Chemical, SALCO, BAUER, Acciona, APICO,
  Plastico, Hoshan, Algosaibi Services, FMSCO). Their site also shows Gulfmaid, Wilton Re, Dyrup, Tricon,
  Scotiabank and Lakeridge Health. These look like theme demo logos, so they are left out. Add them back to
  `assets/img/partners/` and the partner belt only if AGS confirms them.
- **Pepper & Hot:** their page lists "Signature Cocktails", "Premium Wine Collection" and "Live Music", which is
  template text. Only "Multi-cuisine dining" and "Private events & catering" are shown.
- **Garden Works → Lawn maintenance:** the bullets on their page were pasted from the recruitment service,
  so only the heading and a one-line description are shown.
- **Founders' message:** their site names the founders. Per house rules the page signs it "Founders, AGS Group".
- **Email:** the contact page lists a personal address. The general Info@ address from the footer is used instead.
- **No WhatsApp or social links.** Their social icons link to `#`, and no WhatsApp number is published.
  The phone is a mobile number. If it is on WhatsApp, a button is a one-line addition.

## Reviews

Three 5-star Google reviews, quoted verbatim in English. The Arabic view shows a translation labelled
"مترجم من الإنجليزية". A one-word 5-star review ("Good") and the single 1-star review are excluded.
The 4.6 average is shown as-is.

## Images

All photos are AGS's own website images (mostly stock), resized and saved as JPEG. `logo.png` is their logo with the
white margin trimmed. `logo-light.png` is the same logo with the black recoloured to white, for dark backgrounds.
Replace any file with a real AGS project photo of the same name and nothing else needs to change.

| File | Used for |
|---|---|
| `hero.jpg` / `hero-m.jpg` | hero (desktop / phone crop) |
| `site.jpg`, `crane.jpg` | About |
| `workforce.jpg` … `smm.jpg` (10) | service list, stage and detail sheets |
| `road.jpg`, `ceiling.jpg`, `analytics.jpg` (+ reused) | commitments |
| `group-*.jpg` | group companies |

## Design system

| | |
|---|---|
| Base | ink `#070B11`, paper `#F3F5F7` |
| Accent | AGS logo blue `#1E82C7` (buttons `#176FAD`, text on dark `#4FA9E8`) |
| Type | Beiruti (Arabic) · Archivo variable-width (Latin) |
| Signature | the logo's pixel-tile trail: a drifting tile field in the hero that reacts to the cursor, tile-dissolve image reveals, and tile-swapped service stage |

Other motion: word-masked headline reveals (by word, never by letter), hero parallax and zoom-out,
pinned horizontal "commitments" scroll, founders' quote lighting up word by word, counters, 3D tilt on group
cards, magnetic buttons. `prefers-reduced-motion` turns all of it off (no loader, no pinning, everything visible).
