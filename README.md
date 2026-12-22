# NSL Experiments

UI prototypes for newserverlife.com built on NSL Design System. Published with GitHub Pages:
https://denswor.github.io/nsl-experiments/

## Structure

```
_shared/nsl/      NSL Design System: tokens.css, bundle.css, bundle.js (window.NSL)
dotw/             Deal of the Week — left-edge banner
  dotw.js         page backdrop + banner (React 18 + htm, no build step)
  dotw.css
  variant-e/      slide-out banner with form
  variant-f/      auto-open on first visit, then folds into the tab
hero/             Hero kit — first-screen components and the site heroes rebuilt
  app.js          components + page (React 18 + htm, no build step)
  hero.css        component styles (container queries: ≥1024, 720–1023, <720)
  page.css        page chrome
  assets/         product photos, backgrounds, vendor and review logos
configurator/     Configure-to-order tab of Dell PowerEdge R760xd2 24LFF + 4LFF
  index.html      review shell: frame width (Fit / 1440 / 1024 / 375), configurator theme, notes
  proto.html      the page itself (React 18, NSL bundle, plain createElement, no build step)
configurator-sandbox/  R760xd2 configurator sandbox: every option type from the site, demo data (2026-12-11)
  index.html      the page (React 18, own NSL bundle copy in nsl/ = DS artifact 2026-12-11); review pills bottom-left; test hash #lic-none = no Datacenter licence packs
  states.html     ConfiguratorRow commercial states and price stress list
  review.html     review shell: frame width, theme, notes
  vendor/         html2canvas and jsPDF for Share / Download (loaded on first use)
configurator-v2/  R760xd2 configurator, full product page (2026-12-09)
  index.html      the page itself (React 18, own NSL bundle copy in nsl/, plain createElement, no build step); review pills bottom-left: Grid G, theme T, Warranty W, Installment I
  review.html     review shell: frame width, configurator theme, notes (iframes index.html)
  img/            R760 photos (stand-ins for R760xd2), data center photos, promo art, colocation icons
ask-specialist/   Ask a specialist help form on the R760xd2 configurator (Secondary theme), checkboxes and radios variant
  index.html      review shell: frame width, configurator theme (Secondary by default), notes
  proto.html      configurator/proto.html plus the full help form and "Stuck here?" in section heads
  component/      nsl-ask.js — the same form in vanilla JS for the live site (Shadow DOM, no dependencies; variant 'simple' for pages without a build), demo, ZIP for developers
search/           Search results page, variant 1.1 (one mixed list for Bitrix search.page)
  index.html      review shell: frame width (Fit / 1440 / 1024 / 375), notes
  proto.html      the page itself (React 18, NSL bundle, plain createElement, no build step)
  assets/         product photos and blog covers
  component/      nsl-search — the same page in vanilla JS for the live site: CSS, JS, Bitrix search.page template, suggest endpoint, demo, ZIP for developers
black-friday/     Black Friday home hero, variant C (dark band, mark with rim light following the pointer)
  index.html      review shell: frame width (Fit / 1440 / 1024 / 375), notes
  proto.html      the page itself (React 18 for Header / MobileHeader / Button, plain DOM for the hero)
  assets/         server photo with transparent background
  component/      nsl-bf — the same hero in vanilla JS for the live site: CSS, JS, HTML snippet, Bitrix include, demo, ZIP for developers
  landing/        full Black Friday landing: review shell, desktop.html (dark) and light.html (light), each responsive:
                  desktop board + mobile board in one page, switched at 720px (src/*.dc.html → tools/build.js; src/landing.js);
                  dist/ + nsl-bf-landing-<version>.zip — the same pages for developers: HTML, CSS, vanilla JS, no React
ny2027/           New Year 2027 site banner (1920×160 desktop, scaled tablet, 390×160 mobile)
  index.html      review page: effect switches, preview widths (built from component/tools/review.tpl.html)
  component/      nsl-ny2027 — the banner in vanilla JS for the live site: CSS, JS (WebGL "2027" with image fallback), WebP layers,
                  HTML snippet, Bitrix include, demo, ZIP for developers (tools/build.js)
  v2/             version 2 from the "ny2027 Wide" 1920×200 and "ny2027 mobile" frames: review page + nsl-ny2027 2.0.0 component
  sale-hero/      /sale first screen for the holidays (drop-in, no markup changes): Blender render of four Dell generations with glass 2027
                  and glass trees + ny2027.js (SVG layer: LED twinkle, circuit pulses, glints; livelier near 2027, inner glow on hover;
                  keeps the main part on screen at every width) and so-fire/ (fire percent video for light backgrounds, PNG fallback,
                  data-rate speed); demo + nsl-sale-ny2027-1.0.0.zip
dell-pillar/      Refurbished Dell PowerEdge Servers pillar page, wide 1680 (static HTML + NSL components mounted with React 18;
                  own copy of the NSL bundle, tokens and IBM Plex fonts in ds/nsl/, React UMD in vendor/)
  a2/            full page with Hero A2: edge lights on the hex grilles, DELL badge pass, parallax, sections over the hero
  b1/, b2/        short pages with Hero B1 (front view, drift parallax) and B2 (angled, dolly): grille light wave, drive LEDs
  assets/         hero photos and masks for a2, b1, b2
  hero/           the page's hero (L2): hero.css + hero.js (module) + rack-gl.js (WebGL2 relight) + streams.js (Three.js vertical streams, ≥720px); the hero-lab-2 "Основной" set
                  without the panel, 35% darkening baked in (--l2-shade in hero.css)
  hero-lab-2/     hero lab on the new Blender render (assets/hero-l2-*): layered bg + rack cutout + veil + overlays;
                  lab2.js (controls, intros, rack intro, LEDs/LCD, dust), gl2.js (WebGL2 depth + relight), three-fx2.js (streams behind the rack);
                  reuses ../hero-lab/lab.css for text, buttons and panel
  hero-lab/       hero animation lab: every text / background / WebGL effect behind a switch, presets, slow-mo, reduced motion, #hash link
                  src.html → build.py → index.html (inlines the A2 edge SVG and logo); lab.js (controls, intros, CSS layers),
                  gl.js (raw WebGL2: depth parallax, ASCII, liquid), three-fx.js (Three.js: streams, hex field; vendor/three.module.min.js r187, lazy)
dell-pillar-v2/   Dell Pillar v2: pillar header/hero + model catalog (catalog.js: data, filter dropdowns, Grid / List / Compare on NSL components)
                  + Pillar sections; model.html = the model-r760 page (R760 data for every model); own ds/, vendor/, hero/, assets/
configure-16g/    /configure/16th-gen-dell listing, variant A (sidebar filters, filter by model, grid / list, comparison band)
                  index.html: React 18 + own copy of the NSL bundle, tokens and fonts in ds/nsl/, React UMD in vendor/
model-r760/       /server-models/dell-poweredge-r760 model page: index.html review shell (widths, theme, gallery dots / thumbs, notes),
                  proto.html page (React 18 + own copy of the NSL bundle in ds/nsl/), bay-lab.html (xd second drive row), assets/ site photos
header-catalog/   Header catalog menu, motion concept A (curtain), full-viewport, wide container from 1680
  index.html      light menu; #black-friday = dark Black Friday menu (React 18, real Header / CatalogMenu from the NSL bundle, motion with WAAPI)
  bf-banner.png   Black Friday banner in the brand row (both themes)
  dev/            developer package: Black Friday dark menu, concept A, badges variant 4; plain HTML/CSS/JS (dist/, zip, tools/build.js)
  most-popular/   Best Offers tab: 2 layouts (cards 4 / 6 per row; cards with price 2×2 / 3×2 + 2 link columns), rows and theme switches;
                  own copy of the NSL bundle, img/ server photos (React 18)
  popular-v3/     v3: Popular tab with an animated star (video keyed on canvas), links of all vendors, 5 tab styles
                  (star + BEST SELLERS, TOP PICKS / Bestsellers logo +- star), star speed and theme switches
  popular-v4/     v4: v3 with a still star (light / dark renders) and CSS glints (every 6s, faster on hover);
                  dark theme: tab SVG white on hover / active like vendor logos
  popular-v5/     v5: Budget / Popular / High Performance links (+ optional Coming Soon) + Dell 17th Gen banner,
                  no category chips, star + MOST POPULAR tab style
  review/         the same page with the review toolbar: concepts A/B/C, theme, slow-mo, reduced motion, Sale / discount badge variants
```

## Adding an experiment

Create a folder, load React 18, ReactDOM 18 and `_shared/nsl/bundle.js`, then mount NSL components.
Fonts come from Google Fonts (IBM Plex Mono, IBM Plex Sans); the `@font-face` rules from the design
system export were removed because they point at files that live only in the design system artifact.
Add a card for the new page to `index.html`.

To refresh the design system copy, replace the three files in `_shared/nsl/`.
