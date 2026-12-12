---
"@spatika/tokens": major
"@spatika/charts": major
"@spatika/react": major
---

Spatika 3.0 — a colourful, faster, motion-first visual language inspired by Board UI.

- **Palette**: Board UI neutrals (`#fafafa` canvas, `#f7f7f7` wells, `#ebebeb` hairlines and tracks, `#0a0a0a` text) with AA-safe text tiers; a vivid blue accent in Mukta and Neelam, warmer orange in Usha and Sandhya. Status colours are pastel chips: 200-level tints with 800-level text.
- **Chart palette**: 8 series as 400-level fills paired with a 500-level `--spk-viz-N-strong` shade for lines, hover and active marks (blue, teal, violet, lime, pink, amber, sky, orange). New `--spk-viz-track`, `--spk-viz-grid`, `--spk-viz-cursor`. Dark themes reach 3:1 for every series; `data-contrast="more"` swaps light themes to 600-level series that do too.
- **Charts**: single-series bars sit in full-height rounded tracks (radius 10, at most 40px wide) and drop the grid; grids are dashed; there is no axis rule; areas fill with a fading gradient under a 2px strong line; hover outlines the track or drops an active dot; donut slices are separated by the card colour. Bars, lines and labels now share the band centre, and categorical line/area charts run edge to edge on a point scale. Marks animate in and collapse under reduced motion.
- **Components**: gradient primary and danger buttons with an inner highlight; flat white secondary buttons with a hairline; flat pastel badges and `Delta` chips (no arrow by default — pass `showIcon`); a flat segmented control with a white thumb; quiet grey table headers; solid cards with a 1px card shadow. Radii are 4 · 6 · 8 · 10 · 12 · 16 · 20px (`--spk-radius-chip`, `-tile`, `-card` are new).
- **Material**: surfaces are solid by default. Liquid glass everywhere is now opt-in with `<SpatikaThemeProvider material="liquid">` (or `data-material="liquid"`); `<Card surface="glass">` / `.spk-glass` are unchanged.
- **Motion**: Board's rhythm — colour in 150ms, presses squeeze to 0.98 over 220ms and release over 420ms; nothing lifts on hover. Menus and dialogs settle on `--spk-ease-soft` without overshoot. The segmented control's thumb glides between options (clip-path, no layout). Skeletons are flat with a sweeping sheen. New tokens `--spk-ease-soft`, `--spk-ease-in-out`, `--spk-motion-release`, `--spk-press-scale`, `--spk-skeleton-sheen` and motion classes `.spk-animate-number`, `-swap-in/-out`, `-row-in`, `-cell-pop`, `-check`.
- **Typography**: line-heights on a 2px grid (title-1 24/34, title-2 20/26, title-3 16/22, body 14/20, caption 12/16 with +0.15px tracking); titles are medium weight (`--spk-weight-heading: 500`).
- **New**: `ChartCard` (chart with headline, count-up figure, delta chip, controls and stat tiles), `BarList`, `Meter`, `ContributionGraph`, `ThemeToggle`, `Carousel`, `ActivityRings`, `AnimatedNumber`, and `useOptionalSpatikaTheme`.

Migration: charts that relied on the 5-colour cycle will see colours 6–8 earlier; pin `colors` to keep the old look. Single-series bar charts gain tracks and lose the grid — pass `showBarBackground={false}` to opt out. Apps that relied on the liquid glass material need `material="liquid"`. Title sizes changed (title-2 18→20px, title-3 15→16px) and titles dropped from 600 to 500 weight; buttons and cards no longer lift on hover. Visual baselines need re-rendering.
