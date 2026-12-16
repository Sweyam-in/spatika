# Spatika Design Language (3.0)

Reusable visual patterns for **React**, documented on the site in `apps/website`.
Spatika means crystal (स्फटिक). 3.0 keeps the clarity and adds colour and motion, in the language of
Board UI: soft grey wells on white, a vivid blue accent, bright 400-level chart series with 500-level
active shades, pastel status chips, rounded bar tracks, one ease-out-expo curve, and charts that draw
themselves in. Surfaces are solid; **liquid glass** is an opt-in material for floating chrome.

## Architecture

```text
@spatika/tokens   primitives → semantic tokens → component recipes (CSS)
        ↓
@spatika/react    primitives + composites + patterns
        ↓
apps/website      design docs, component catalog, showcase applications
```

Layers, in order. Never skip one:

```text
theme base values   (--spk-canvas, --spk-surface, --spk-accent … per theme)
  ↓ derived tokens  (--spk-accent-hover, --spk-focus-ring, legacy aliases)
  ↓ Spatika utility bridge (bg-surface, text-fg-secondary, border-line-subtle, text-title-2 …)
  ↓ recipes         (.spk-btn, .spk-field, .spk-item, .spk-table, .spk-surface--*)
  ↓ components      (Button, Card surface=…, DataTable, Metric …)
  ↓ patterns        (AppShell, PageSection, MetricGroup, Panel)
  ↓ applications    (/showcase/finance, /showcase/admin, /showcase/workspace)
```

## Principles

1. **Content first** — surfaces support information instead of competing with it. Most page
   structure is a `PageSection` (heading + spacing), not another card.
2. **Calm surfaces** — solid material, `#ebebeb`-weight hairlines, a 1px card shadow. Grouped data sits
   in a soft grey well (`--spk-surface-subtle`) with white tiles inside it. Glass is for chrome that
   floats over content or media (`surface="glass"`); `material="liquid"` opts a whole app in.
3. **Hierarchy from type and space** — size, weight, alignment and grouping. No uppercase
   micro-labels, no 900-weight headings.
4. **Professional density** — controls read their size from density tokens; `data-density="compact"`
   retunes a whole region.
5. **Quiet personality** — the signature lives in details, never decoration.
6. **Respect user preferences** — `prefers-reduced-motion` collapses motion to a fade,
   `prefers-reduced-transparency` turns glass solid.

## The signature

| Motif | What it is | Where |
|---|---|---|
| Facet edge | 1px inner top highlight (`--spk-facet`) on raised material | Buttons, raised cards, overlays |
| Prism rail | 2px accent indicator with a spring settle | Active nav item, tabs, selected row, docs sidebar |
| Crystal focus | 2px ring offset by 2px of surface colour (`--spk-focus-ring`) | Every focusable control |
| Soft shapes | 5 · 10 · 16 · 22px + pill, used by role (see Shape below) | Everywhere |
| Pastel chip | 200-level tint, 800-level text, pill shape, no arrow | `Delta`, `Badge`, status cells |
| Bar track | Single-series bars in full-height rounded tracks, no grid | `BarChart` |
| Tabular numerals | `tnum` + slashed zero (`.spk-numeric`) | Metrics, tables, charts |
| Inset shell | Content framed as a panel beside the sidebar | `AppShell layout="inset"` |

## Shape

One shape language across components, charts and the calendar, taken from the Sweyam board:
soft, concentric, never sharp.

| Role token | Value | Used for |
|---|---|---|
| `--spk-radius-pill` | full | Anything one line tall: tags, badges, chips, deltas, legend items, calendar event bars, timeline bars, date picker days and ranges, switches, sliders, radios, progress and gauge tracks, scrollbars, colour swatches, mentions |
| `--spk-radius-mark` | 5px (`xs`) | Checkbox, kbd, inline code, highlights, resize handles, small data marks |
| `--spk-radius-control` | 10px (`sm`) | Buttons, fields, segmented controls, menu and nav items, tree rows, file rows, icon tiles up to 40px, tooltips, timed calendar blocks |
| `--spk-radius-card` / `-overlay` | 16px (`md`) | Cards, panels, alerts, tables, dropzones, toolbars, code blocks and images in prose, the editor, menus, popovers, chart tooltips |
| `--spk-radius-sheet` | 22px (`lg`) | Dialogs, sheets, the bottom tab bar, the inset shell, the bottom edge of cover images |

Rules:

1. **One line tall is a pill.** If it holds a single line of text, round it fully.
2. **Blocks take the control radius; containers take the card radius.**
3. **Nested shapes are concentric.** Inner radius = outer radius − the gap between them.
4. **Bars sit on their baseline.** Bars are square where they meet the axis and round at the value
   end; only the outer segment of a stack is rounded. Gauge and radial-bar arcs have round caps.
5. **Series markers are dots** — chart legend swatches and calendar event dots share one shape.
6. **Use the role, not the size.** Component CSS reads the role tokens above, so a theme that
   changes `--spk-radius-control` changes every button, field and menu item at once. In JSX,
   `rounded-full` is a pill, `rounded-sm` a mark, `rounded-md`/`rounded-lg` a control and
   `rounded-xl`/`rounded-2xl` a card. Device mockups (the phone frame) are the one exception.

SVG attributes cannot read CSS variables, so `@spatika/charts` mirrors the scale as `CHART_SHAPE`
(`mark` 6, `markSm` 3, `tile` 10 clamped to a quarter of the cell).

## Tokens

| Group | Tokens |
|---|---|
| Surface | `--spk-canvas`, `--spk-surface`, `-raised`, `-overlay`, `-subtle`, `-sunken`, `-inverse` |
| Text | `--spk-text-primary`, `-secondary`, `-tertiary`, `-disabled`, `-inverse` |
| Line | `--spk-border`, `-subtle`, `-strong` |
| Accent | `--spk-accent`, `-hover`, `-active`, `-muted`, `-subtle`, `-border`, `-text`, `-fg` |
| Status | `--spk-success|warning|danger|info` (+ `-text`, `-muted`), `--spk-positive`, `--spk-negative` |
| State | `--spk-state-hover`, `--spk-state-active`, `--spk-overlay-scrim` |
| Elevation | `--spk-shadow-xs|sm|md|lg|xl`, `--spk-shadow-card` (1px card), `-menu`, `-float`; dark themes scale them with `--spk-shadow-strength` · `--spk-facet`, `--spk-facet-strong` |
| Fills | `--spk-accent-gradient(-hover)`, `--spk-danger-gradient`, `--spk-accent-soft` |
| Radius | `--spk-radius-xs|chip|sm|tile|md|card|lg|full` |
| Type | `--spk-text-display|title-1|title-2|title-3|body-lg|body|body-sm|label|caption|overline|code|metric-*` |
| Density | `--spk-control-h(-xs/sm/lg)`, `--spk-row-h`, `--spk-cell-px/py`, `--spk-item-h`, `--spk-card-p` |
| Motion | `--spk-duration-*`, `--spk-ease-standard|enter|exit|spring`, `--spk-motion-hover|select|enter|exit` |
| Visualization | `--spk-viz-1 … 8` (400-level fills) + `--spk-viz-N-strong` (500-level lines, hover, active), `--spk-viz-track`, `--spk-viz-grid`, `--spk-viz-axis`, `--spk-viz-cursor` |

1.x names (`--primary`, `--card`, `--border`, `--glass-*`, `--radius-card`, `--chart-1`…) are kept as
aliases of these, so existing consumer CSS keeps working.

## Marketing surfaces

Product screens optimise for density; marketing pages optimise for pace. Both run on the same
tokens — the marketing layer only adds rhythm, a headline step above `display`, and decoration
you opt into.

| Layer | What it adds |
|---|---|
| Rhythm | `--spk-mk-section-py` (3.5 → 6.5rem), `--spk-mk-max`, `--spk-mk-measure` |
| Type | `--spk-text-hero` — fluid `clamp(2.25rem, 5.4vw, 3.75rem)`, above `display` |
| Decoration | `.spk-mk-backdrop` — aurora, glow, grid, dots, rays, all mixed from `--spk-accent` and `--spk-viz-*` |
| Signature | `.spk-mk-shine` sweeps the facet edge across featured tiles on hover |
| Motion | `.spk-mk-reveal` entrances, `.spk-mk-marquee` loops |

Three rules keep it Spatika rather than generic:

1. **Decoration is opt-in and derived.** No backdrop ships a fixed gradient — every wash is
   mixed from theme tokens, so it retints across all four themes.
2. **Tone flips tokens, not text.** `data-tone="inverse"` and `"accent"` re-point
   `--spk-text-*`, `--spk-surface-*` and `--spk-border-*` on the band, so nested components
   invert on their own instead of being hand-painted.
3. **Preferences win.** `prefers-reduced-motion` stops every entrance, marquee, sheen and tilt;
   `prefers-reduced-transparency` solidifies the washes; `.sandhya` never blurs.

## Themes

| Id | Class on `<html>` | Character |
|---|---|---|
| `mukta` | _(none)_ or `.mukta` | Neutral cool light — the default |
| `neelam` | `.neelam` | Designed dark: layered near-black with a sapphire tint |
| `usha` | `.usha` | Warm paper light, terracotta accent |
| `sandhya` | `.sandhya` | Warm dark, flat — never blurs |

Dark themes declare their own base values; they are not inverted light themes. Derived states are
computed per theme root, so a `createTheme` brand override flows into hover, muted and focus.

## Surfaces

```tsx
<Card surface="default">   // solid + hairline — everyday container
<Card surface="raised">    // focal object: subtle shadow + facet edge
<Card surface="subtle">    // quiet grouping
<Card surface="sunken">    // wells (tracks, code, empty areas)
<Card surface="outline">   // border only
<Card surface="glass">     // translucent — floating chrome and media overlays only
<Card surface="transparent">
```

Recipes for non-React markup: `.spk-surface--*`, `.spk-overlay`, `.spk-item`, `.spk-glass`.

## Roles

Components pick a role, never a size, so things of a kind match and follow density together.

| Role | Spacing | Radius | Elevation |
|---|---|---|---|
| Control (button, field, select, segmented, chip) | `--spk-control-h`, `--spk-control-px` | `--spk-radius-control` 8px | none |
| Item (menu row, option, nav) | `--spk-item-px/py/gap` | `--spk-radius-item` 8px | none |
| List overlay (menu, select, command) | `--spk-menu-p` 4px · `.spk-overlay--menu` | `--spk-radius-overlay` 12px | `--spk-elevation-overlay` |
| Content overlay (popover, toast, tooltip) | `--spk-popover-p` 12px · `.spk-overlay--content` | `--spk-radius-overlay` | `--spk-elevation-overlay` |
| Tile (alert, callout, stat) | `--spk-tile-px/py` | `--spk-radius-tile` 10px | none |
| Surface (card, panel, well) | `--spk-card-p`, `--spk-card-header-py` | `--spk-radius-surface` 16px | `--spk-elevation-card` |
| Modal (dialog, alert dialog, sheet) | `--spk-modal-p` 24px (20 on phones), `--spk-modal-gap` | `--spk-radius-modal` 20px | `--spk-elevation-modal` |

Radii nest: overlay 12px − menu inset 4px = item 8px, so corners stay concentric. In utilities use
`rounded-control`, `rounded-overlay`, `rounded-card`, `rounded-modal` and `shadow-card`, `shadow-overlay`,
`shadow-modal`; generic steps (`shadow-lg`, `text-sm`) fold onto the same roles. `visual-consistency.test.ts`
fails on hex colours, raw shadow sizes and generic text sizes.

## Sidebar

Spatika's sidebar with Board's motion: 32px rows (`--spk-nav-item-h`), 8px corners, and the current
page as a raised white pill with the prism rail (`activeStyle="solid"` fills it with the accent). Collapsing changes the rail width only (300ms, `--spk-ease-in-out`):
row padding is fixed so icons never move, while labels, counts and the search hint fade, blur and
drift out. Tabs widen the current tab on `--spk-ease-drawer`; sections fold on the grid-row trick.
`layout="floating"` hangs the sidebar as a 24px-radius panel on `--spk-shadow-float`.

## Density

```tsx
<AppShell density="compact">…</AppShell>
<section data-density="compact"><DataTable … /></section>
```

`compact` (admin consoles) · `comfortable` (default) · `spacious` (touch-first). Coarse pointers get
≥44px controls automatically unless a region opts into compact.

## Shell & patterns

| Concept | React |
|---|---|
| Application frame | `AppShell` (+ `Sidebar`, `NavSection`, `NavItem`, `TopBar`) |
| Workspace / account | `WorkspaceSwitcher`, `UserMenu` |
| ⌘K | `SearchTrigger` + `CommandPalette` |
| Page structure | `PageHeader`, `PageSection`, `Panel` |
| KPIs | `Metric`, `MetricGroup`, `Delta` |
| Tables | `DataTable` (sorting, selection, pinning, expansion, mobile list) |
| Mobile navigation | `MobileTabBar` |
| Calendar | `EventCalendar`, `EventTimeline` |
| Rich text | `SpatikaEditor` |
| Charts | `@spatika/charts` — line, area, bar, pie, sparkline, 30+ more |

1.x chrome (`PageShell`, `AppHeader`, `FloatingPageChromeBar`, `PageStickyHeader`, `CoverHero`) is
still supported and restyled; new applications should start from `AppShell`.

## Motion

Board's rhythm: quick colour, a soft squeeze on press, a long settle on everything that enters.

| Role | Duration | Easing | Token |
|---|---|---|---|
| Hover / colour / border | 150ms | `ease` | `--spk-motion-hover` |
| Press (to `scale(0.98)`) | 220ms | in-out | `--spk-motion-press`, `--spk-press-scale` |
| Release | 420ms | in-out | `--spk-motion-release` |
| Menus, popovers | 200ms | soft (no overshoot) | `--spk-ease-soft` |
| Dialogs, toasts | 320–360ms | soft | `--spk-ease-soft` |
| Segmented thumb | 320ms | soft, clip-path glide | — |
| Rows, bars, meters | 400–700ms | soft | `--spk-ease-soft` |
| Toggles, checks, chips | 200–380ms | pop / check-draw | `--spk-ease-pop` |
| Closing overlays | 160ms (sheets 180ms) | exit | `--spk-duration-exit`, `--spk-ease-exit` |

Nothing lifts on hover — interactive cards deepen their shadow instead. Animate opacity, colour,
shadow, transform and clip-path only; never width, height or position. Reusable motions:
`.spk-animate-number` (a changed figure settles in), `.spk-animate-swap-in/-out` (label swap),
`.spk-animate-row-in` (a new row slides down), `.spk-animate-cell-pop`, `.spk-animate-check`
(stroke draw, `pathLength="1"`), `[data-spk-stagger]`. Skeletons are flat with a sweeping sheen
(`--spk-skeleton-sheen`). Everything collapses under `prefers-reduced-motion`.

Overlays leave the way they came, only faster. Dialog, AlertDialog, Sheet, Popover, DropdownMenu,
Menu, Select, Tooltip and toasts stay mounted for one short exit after closing: the element gets
`data-state="closed"`, the recipe plays the reverse motion (fade, pop out, slide back to its edge),
and the component unmounts on `animationend`. A closing overlay ignores the pointer and keeps its
position. Under reduced motion, or with no exit animation, it unmounts at once. Inside the library,
new overlays use `usePresence(open, ref)` from `lib/use-presence.ts` rather than `if (!open) return null`.

## Typography

Inter with a Board rhythm: every line-height lands on a 2px grid, and titles are **medium (500)**
— size and space carry the hierarchy, not weight (`--spk-weight-heading`).

| Token | Size / line | Use |
|---|---|---|
| `title-1` | 24 / 34 (26 at ≥1024px) | Page titles |
| `title-2` | 20 / 26 | Section titles |
| `title-3` | 16 / 22 | Card and panel titles |
| `body` | 14 / 20 | Default text |
| `body-sm` / `label` | 13 / 18 | Dense UI, labels |
| `caption` | 12 / 16, +0.15px | Meta, ticks, legends |
| `overline` | 11 / 15, +0.2px | Rare small labels |

Figures people compare use `.spk-numeric` (tabular, slashed zero).

## Utilities

| Class | Role |
|---|---|
| `.spk-focus-ring` | Crystal focus ring for custom controls |
| `.spk-touch-target` | ≥44px hit area |
| `.spk-numeric` | Tabular, slashed-zero numerals |
| `.spk-surface--*` | Surface model |
| `.spk-overlay` | Floating material (menus, popovers, toasts) |
| `.spk-item` | Interactive row (menu, option, command, nav) |
| `.spk-prism` | Active indicator rail |
| `.spk-glass` | Opt-in translucent material |
| `.app-chrome-header`, `.glass-tabbar`, `.glass-page-toolbar` | 1.x chrome, restyled |

Full audit and rationale: [`docs/redesign/AUDIT.md`](docs/redesign/AUDIT.md).
Upgrade notes: [`docs/redesign/MIGRATION.md`](docs/redesign/MIGRATION.md).

## Liquid glass

`.spk-glass` / `<Card surface="glass">`: wide blur + saturation lift, a lit inner rim, a soft far-edge
shade and a faint specular sheen. Tint is dense (0.86) and secondary/tertiary text are re-pointed to
stronger values inside glass, so labels stay legible over black, white or busy imagery.
`data-variant="clear"` is the media variant: a dark dim layer with white text. `sandhya` never blurs;
`prefers-reduced-transparency` turns glass solid.

### Everywhere (opt-in)

With `<SpatikaThemeProvider material="liquid">` (or `data-material="liquid"` on any ancestor),
`liquid.css` applies the material to every component surface in three densities — content (cards,
tables, alerts, calendars), control (fields, secondary buttons, tabs, segmented) and floating (menus,
popovers, dialogs, sheets, top bars). The canvas carries a soft accent wash (`--spk-canvas-wash`
gradients) so the blur has something to bend. Tune density with `--spk-lg-content`,
`--spk-lg-control`, `--spk-lg-blur`.

## Charts

Board's chart language, built from tokens so every theme gets it:

- **Series**: `--spk-viz-N` fills areas, bars and swatches; `--spk-viz-N-strong` draws lines, the
  hovered bar and active dots. Light themes keep 400-level fills; `data-contrast="more"` swaps in
  600-level series that reach 3:1 (`theme-contrast.test.ts` checks both).
- **Bars**: radius 10 (3 when stacked), at most 40px wide when tracked. A single series sits in
  full-height `--spk-viz-track` tracks and the grid is dropped; hover outlines the track.
- **Lines and areas**: 2px strong stroke; areas fade from 34% to 2% opacity; no dots until hover.
  Categorical lines run edge to edge on a point scale.
- **Grid and axes**: dashed `4 4` grid in the track colour, no axis rule, 12px tertiary ticks.
- **Donut**: slices separated by a 2px stroke in the card colour (`--spk-chart-bg`).
- **ChartCard**: the dashboard block — grey well (radius 16, padding 16/16/12), 14px label, 24px
  count-up figure with a pastel `Delta`, controls on the right, white stat tiles (radius 10) that
  double as the legend.
- **Data companions**: `BarList` (ranked rows on a 14% tint, clip-path grow), `Meter` (quota on a
  6px track; warning at 75%, danger at 90%), `ContributionGraph` (calendar heatmap, five shades of
  one series colour, cells 8–14px) — all sit inside a `ChartCard` well.

