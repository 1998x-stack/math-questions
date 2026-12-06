# UI design system · V1.3.1

## Design direction
An offline-first mathematics learning workspace. Warm paper (#f7f7f2), dark ink (#192d30), teal (#176a60) for primary actions; muted green surfaces for navigation. Amber only distinguishes challenge or secondary routes. All visual elements are native CSS/SVG; system fonts, no CDN. Use the same navigation and recognizable ∑ brand on home and explorer.

## Home
Information hierarchy: main navigation → two explicit primary learning paths → generated dataset statistics → fixed-set catalog. Stats and cards remain generated from catalog, never hard-code counts. The diagram illustrates the learning process, not measured achievement. Search/filter controls are labelled, have clear/reset and a useful empty state. Two-column cards collapse on small screens.

## Explorer
Three regions at wide viewport: filters → question previews → sticky builder settings. At medium width use two columns; mobile reading order is filter → builder → previews (CSS visual order; DOM order remains filter → previews → builder). Search and filters combine; active filter chips are removable, empty state has reset, sort changes preview order only. Difficulty chart shows real candidate-pool counts, not student performance. Time presets update actual time field; per-question pacing derives from selected time/quantity. Native selects, accessible labels, visible focus and explicit disabled states. Question HTML comes from validated bank only; UI strings use textContent.

## Extensibility / release
Keep template tokens intact; do not directly edit generated index.html or explorer.html without updating template. Run build-site --write and --check, Node tests, and Playwright browser regression. Maintain original question URLs and storage keys. Test desktop and 375px layouts, search/reset, chips, sort, presets, zero matches, sampling, download, timed quiz. Browser behavior checks are not equivalent to visual screenshot review; inspect screens manually when available.

## Scope
V1.3.1 changes navigation, page layout, filter ergonomics and presentation only. Fixed-quiz engine, canonical question bank, answer data and Pages workflow are unchanged. No fabricated progress, learning streaks or measured mastery.
