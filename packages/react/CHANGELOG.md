# @spatika/react

## 3.1.0

### Minor Changes

- 5de6767: Spatika 3.1 — a colourful, faster, motion-first visual language inspired by Board UI.

  - **Palette**: Board UI neutrals (`#fafafa` canvas, `#f7f7f7` wells, `#ebebeb` hairlines and tracks, `#0a0a0a` text) with AA-safe text tiers; a vivid blue accent in Mukta and Neelam, warmer orange in Usha and Sandhya. Status colours are pastel chips: 200-level tints with 800-level text.
  - **Chart palette**: 8 series as 400-level fills paired with a 500-level `--spk-viz-N-strong` shade for lines, hover and active marks (blue, teal, violet, lime, pink, amber, sky, orange). New `--spk-viz-track`, `--spk-viz-grid`, `--spk-viz-cursor`. Dark themes reach 3:1 for every series; `data-contrast="more"` swaps light themes to 600-level series that do too.
  - **Charts**: single-series bars sit in full-height rounded tracks (radius 10, at most 40px wide) and drop the grid; grids are dashed; there is no axis rule; areas fill with a fading gradient under a 2px strong line; hover outlines the track or drops an active dot; donut slices are separated by the card colour. Bars, lines and labels now share the band centre, and categorical line/area charts run edge to edge on a point scale. Marks animate in and collapse under reduced motion.
  - **Components**: gradient primary and danger buttons with an inner highlight; flat white secondary buttons with a hairline; flat pastel badges and `Delta` chips (no arrow by default — pass `showIcon`); a flat segmented control with a white thumb; quiet grey table headers; solid cards with a 1px card shadow. Radii are 4 · 6 · 8 · 10 · 12 · 16 · 20px (`--spk-radius-chip`, `-tile`, `-card` are new).
  - **Material**: surfaces are solid by default. Liquid glass everywhere is now opt-in with `<SpatikaThemeProvider material="liquid">` (or `data-material="liquid"`); `<Card surface="glass">` / `.spk-glass` are unchanged.
  - **Motion**: Board's rhythm — colour in 150ms, presses squeeze to 0.98 over 220ms and release over 420ms; nothing lifts on hover. Menus and dialogs settle on `--spk-ease-soft` without overshoot. The segmented control's thumb glides between options (clip-path, no layout). Skeletons are flat with a sweeping sheen. New tokens `--spk-ease-soft`, `--spk-ease-in-out`, `--spk-motion-release`, `--spk-press-scale`, `--spk-skeleton-sheen` and motion classes `.spk-animate-number`, `-swap-in/-out`, `-row-in`, `-cell-pop`, `-check`.
  - **Typography**: line-heights on a 2px grid (title-1 24/34, title-2 20/26, title-3 16/22, body 14/20, caption 12/16 with +0.15px tracking); titles are medium weight (`--spk-weight-heading: 500`).
  - **Consistency**: components now draw from role tokens instead of one-off values, so every component of a kind measures the same and follows density. Spacing roles `--spk-item-px/py/gap`, `--spk-menu-p`, `--spk-popover-p`, `--spk-tile-px/py`, `--spk-chip-px`, `--spk-card-header-py`, `--spk-modal-p`, `--spk-modal-gap`; radius roles `--spk-radius-control`, `-item`, `-overlay`, `-surface`, `-modal`; elevation roles `--spk-elevation-card`, `-overlay`, `-modal`. Overlays pad by content model (`.spk-overlay--menu` for lists, `.spk-overlay--content` for popovers and toasts); `.spk-dialog` owns its padding and gap; Dialog, AlertDialog and Sheet share one modal inset (new `SheetBody`). The utility bridge folds generic steps onto the roles: `shadow-md/lg` → overlay elevation, `shadow-xl/2xl` → modal, `rounded-card` → surface radius, and `text-xs/sm/base` → caption/body/body-lg. Duplicate surface definitions were merged, so interactive cards no longer lift 2px on hover. A `visual-consistency` test guards against hex, raw shadow sizes and generic text sizes in recipes and components.
  - **Sidebar**: Board's navigation. The existing Spatika sidebar keeps its look (raised white pill with the prism rail, 32px rows, 224px wide) and gains opt-in features: `tabs`, `search`, `toggle` and `activeStyle="solid"` for a filled accent pill; new `SidebarTabs` (icon tabs, the current one widens to show its name), `SidebarSearch` (a quick-search pill that folds to a round button), `SidebarCard` (dismissible notice) and `SidebarToggle`. `NavSection` takes `collapsible` (animated, folded rows are `inert`) and `tree` (rows hang off a hairline guide). Nav rows are sized by `--spk-nav-item-h` (32px, 28px compact, 44px on touch) and squeeze when pressed. Collapsing animates the rail only: labels and counts fade and blur out over 300ms while icons stay in place. `AppShell layout="floating"` floats the sidebar as a 24px-radius panel beside the content.
  - **Exit motion**: overlays now animate out as well as in. Dialog, AlertDialog, Sheet, Popover, DropdownMenu, Menu, Select, Tooltip and toasts get `data-state="closed"` for one short exit (`--spk-duration-exit`, 160ms) before they unmount; they close instantly under reduced motion. Tests that expect an overlay to vanish synchronously should wait for it instead (`waitFor` / Playwright auto-waiting).
  - **New**: `ChartCard` (chart with headline, count-up figure, delta chip, controls and stat tiles), `BarList`, `Meter`, `ContributionGraph`, `ThemeToggle`, `Carousel`, `ActivityRings`, `AnimatedNumber`, and `useOptionalSpatikaTheme`.

  Migration: charts that relied on the 5-colour cycle will see colours 6–8 earlier; pin `colors` to keep the old look. Single-series bar charts gain tracks and lose the grid — pass `showBarBackground={false}` to opt out. Apps that relied on the liquid glass material need `material="liquid"`. Title sizes changed (title-2 18→20px, title-3 15→16px) and titles dropped from 600 to 500 weight; buttons and cards no longer lift on hover. `rounded-card` grew from 12px to 16px and `text-sm` now follows `--spk-text-body`; `shadow-md` and up are flatter. Visual baselines need re-rendering.

### Patch Changes

- Updated dependencies [5de6767]
  - @spatika/tokens@3.1.0
  - @spatika/charts@3.1.0
  - @spatika/editor@3.1.0

## 3.0.0

### Major Changes

- 8e4cd2d: One shape language across components, charts and the calendar, matching the Sweyam board.

  - Radius scale is now 5 · 10 · 16 · 22px (was 4 · 6 · 10 · 14) plus pills, with role tokens:
    `--spk-radius-pill`, `-mark`, `-control`, `-card`, `-overlay`, `-sheet`.
  - Anything one line tall is a pill: badges, deltas, tag-input chips, chart legend items, calendar
    event bars, timeline bars, date picker days and ranges (ranges round off at week edges too).
  - Charts: bars are square at their baseline and round at the value end, and only the outer segment
    of a stack is rounded (default `borderRadius` 3 → 6). Gauge and radial-bar arcs get round caps.
    Legend swatches are dots, tooltips use the overlay radius, heatmap and treemap tiles scale their
    radius with the cell.
  - Calendar: one-line events are tinted pills without the left rail; timed blocks keep the rail.
  - Every component now reads the role tokens instead of raw sizes, so one token change restyles
    all buttons, fields, cards, overlays or sheets together. Alerts, error summaries, toolbars and
    the editor use the card radius; the editor's menus and panels use the overlay radius; small
    icon tiles, nav links and toolbar buttons use the control radius; meta chips, count badges,
    tab and nav indicators, dialog handles and accent rules are pills; highlights and handles use
    the mark radius; cover image edges use the sheet radius.

  Visual change only. No props were removed. Apps that pinned the old look can override
  `--spk-radius-xs/sm/md/lg` on `:root`.

### Patch Changes

- Updated dependencies [8e4cd2d]
  - @spatika/tokens@3.0.0
  - @spatika/charts@3.0.0
  - @spatika/editor@3.0.0

## 2.6.0

### Minor Changes

- Liquid glass material (Apple-inspired) across every component (new `liquid.css`: content, control and floating densities, plus an ambient canvas wash), and for `.spk-glass` / `Card surface="glass"`: lensed rim, specular sheen, wider blur, plus a `data-variant="clear"` media variant. Tint density and glass-scoped text colours are tuned so text keeps WCAG AA over any backdrop; the previous 0.72 tint did not. Charts pick up the same material: chart interaction states (`chart-interaction.ts`, `charts.css`) and the 3D, flow and radial composites are adjusted to sit on glass surfaces.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@2.6.0
  - @spatika/charts@2.6.0
  - @spatika/editor@2.6.0

## 2.5.0

### Minor Changes

- Apps no longer need Tailwind. The new `@spatika/utilities` package generates the utility classes an app uses (`flex`, `md:grid-cols-3`, `bg-surface/80`, `data-[state=open]:flex`, `[&>svg]:size-4` …) from Spatika tokens, through a Vite plugin or a PostCSS plugin (Next.js). Class names and output follow Tailwind CSS v4, so existing markup renders unchanged; apps add their own colours, fonts and radii through the `theme` option and keep their CSS overrides after `@spatika utilities;`. It also ships a Tailwind-compatible `preflight.css`, `prose` typography (opt-in) and enter/exit animation utilities.

  **Tokens.** The prebuilt utility layer in `@spatika/tokens/styles.css` is now generated by the same compiler (in `@layer utilities`, so app CSS overrides it without `!important`) and covers the classes it shipped before. Utility semantics now match Tailwind v4: `space-*` / `divide-*` apply to the preceding sibling, `translate-*` / `scale-*` use the individual `translate` / `scale` properties, and bare `ring` uses Spatika's focus colour.

  **Control borders.** Inputs, checkboxes, radios and switch tracks use the quiet theme border again by default. The high-contrast (WCAG 1.4.11, ≥ 3:1) boundary from 2.4 is opt-in: set `data-contrast="more"` on `<html>` or a container; it also turns on when the OS asks for more contrast (`prefers-contrast: more`), unless `data-contrast="normal"`.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@2.5.0
  - @spatika/charts@2.5.0
  - @spatika/editor@2.5.0

## 2.4.0

### Minor Changes

- 605e00b: Fix the 2.3.0 stylesheet regression, meet WCAG 2.2 AA contrast in every theme, repair keyboard and focus behaviour across overlays, and add application components. No export was removed and no prop was renamed; see the 2.3 → 2.4 migration guide for the behaviour changes and visual token changes to review.

  **Fixed — stylesheet (2.3.0 regression).** 2.3.0 shipped without ~200 utility classes the components use (integer spacing steps, every z-index layer, `min-w-0`, `max-h-*`, `line-clamp-*`, `tabular-nums`, `animate-spin`, `rotate-180`, `peer-disabled:` and `group-data-` label states …). They are restored, `bg-gradient-to-*` honours direction and colour stops again, and `dark:` utilities apply in Neelam and Sandhya. A test now fails when a component uses a utility without a rule.

  **Accessibility.** Tertiary text reaches 4.5:1 on every surface; control boundaries (inputs, checkboxes, radios, switch track) reach 3:1 through a new derived `--spk-control-border`; the focus ring uses full-strength `--spk-accent-text` (≥ 3:1 in all themes); white labels on dark-theme danger buttons reach 4.5:1; hover and pressed fills darken instead of lightening in dark themes. Contrast for every theme is checked by the test suite.

  **Overlays.** One dismissable-layer stack: Escape closes only the topmost overlay and an outside press only the layers above it. DropdownMenu gains the full WAI-ARIA menu keyboard model (its items were unreachable by keyboard), plus submenus with ArrowRight / ArrowLeft. Popover moves focus into its content and back, with Tab bridging to the portaled content. Select gains type-ahead and focus return. Tooltips are hoverable (WCAG 1.4.13), dismiss with Escape from anywhere, ignore touch hovers and implement `skipDelayDuration`. Nested dialogs keep focus in the innermost one; scroll locking no longer shifts the page. Dialog, Sheet and AlertDialog accept `onEscapeKeyDown` / `onInteractOutside`. Tooltips stack above dialogs and toasts above modals, from one z-index scale shared by `--spk-z-*` and `OVERLAY_Z_INDEX`.

  **Charts.** Every chart with data marks is keyboard-navigable: the plot is one tab stop, ← → move along a series (or through slices), ↑ ↓ between series, Home / End to the ends, Enter activates `onItemClick`, Escape clears. The focused point shows its tooltip and is announced through a polite live region. Lines drawn without point marks get invisible anchors so their values stay reachable. Clickable marks are no longer one tab stop each.

  **Forms.** Loading buttons keep keyboard focus while blocking duplicate submits. FormField generates and wires the control id (now optional), names radio groups with `aria-labelledby`, and announces errors politely instead of with `role="alert"`.

  **New components.** NumberInput, TagInput, OtpInput, FileUpload, Calendar, DateInput and TimeInput (typed, segmented entry), DatePicker and DateRangePicker (typed entry plus a calendar), TreeView, DescriptionList, VirtualList, ResizablePanels, ContextMenu, ScrollArea, AspectRatio, FormErrorSummary, ResultState (and `EmptyState tone`), DataTable `hiddenColumns` with `DataTableColumnsMenu`, and a `filter` prop on CommandPalette.

### Patch Changes

- 3d4239a: Charts drop y-axis tick labels that would overlap on a short plot (a dashboard tile or card) instead of stacking them. SiteFooter's link columns fit the space they are given (auto-fit grid) rather than switching to three columns by viewport width, so they no longer overlap in a narrow container.
- 3522369: Add a Spatika UI skill and MCP server for coding agents.
- Updated dependencies [3d4239a]
- Updated dependencies [605e00b]
  - @spatika/charts@2.4.0
  - @spatika/tokens@2.4.0
  - @spatika/editor@2.4.0

## 2.3.0

### Minor Changes

- Remove the Tailwind build dependency from Spatika tokens and ship a first-party CSS utility layer generated from hand-authored token, recipe, and utility files. The package output now uses Spatika-owned `--spk-*` theme variables, reset rules, component recipes, chart/editor styles, and compatibility utility classes without invoking the Tailwind CLI or publishing Tailwind-generated `--tw-*` scaffolding.

  This release also restores responsive component fidelity after the build change: DataTable phone layouts now render as compact record rows, panel headers regain token-driven spacing, gallery/detail previews have more reliable sizing, and shell previews no longer open escaped mobile drawers from embedded demos.

  The docs theme has been refreshed with a whiter Usha canvas and a new rangoli-inspired Spatika mark across the site logo, favicon, and Open Graph image.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@2.3.0
  - @spatika/charts@2.3.0
  - @spatika/editor@2.3.0

## 2.2.0

### Minor Changes

- `AppShell` gains an opt-in `mobileNavBreakpoint` prop (`"lg"` default, unchanged; `"md"` = 768px). Shells that pass `mobileNavBreakpoint="md"` get the real sidebar starting at tablet width instead of the bottom bar + drawer, which now only takes over below 768px.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@2.2.0
  - @spatika/charts@2.2.0
  - @spatika/editor@2.2.0

## 2.1.0

### Minor Changes

- 9f8dfe5: Add a marketing layer: landing, pricing and story pages are now first-class.

  **New components** — `MarketingSection`, `SectionBackdrop`, `MarketingHero`, `AnnouncementPill`,
  `FeatureGrid` / `FeatureCard`, `BentoGrid` / `BentoCard`, `PricingTable` / `PricingCard`,
  `TestimonialCard`, `LogoCloud`, `StatBand`, `StepFlow`, `CtaBand`, `FaqSection` (with optional
  FAQPage JSON-LD), `Marquee`, `Reveal`, `ShowcaseFrame`, `Prose`, `LeadForm`, `SplitFeature` /
  `SplitFeatureGroup`, `ComparisonTable` and `ArticleCard`.

  **`SiteFooter` gains a tall layout** — pass `columns` for a sitemap footer with `description`,
  an `action` slot for a signup form, `social` links and a `legal` row. The existing slim row is
  unchanged when `columns` is omitted, so this is additive.

  **New tokens** — a fluid `--spk-text-hero` scale above `display`, marketing rhythm tokens
  (`--spk-mk-section-py`, `--spk-mk-max`, `--spk-mk-measure`), and a `marketing-blocks.css`
  recipe layer covering backdrops, the facet sheen, marquee, reveal, frames and prose.

  Decoration is opt-in and derived from theme tokens, so every wash retints across the four
  themes; `prefers-reduced-motion` stops all entrances, loops, sheens and tilts, and
  `prefers-reduced-transparency` solidifies the washes. `tone="inverse"` and `tone="accent"`
  re-point the semantic tokens on a band, so nested components invert without hand-painted
  colours.

### Patch Changes

- Fix floating overlays (DropdownMenu, Menu, Popover, Select) rendering invisibly when opened from inside a Dialog/Sheet/AlertDialog/Modal — they used a fixed z-index lower than the modal tier, so any menu triggered from a mobile drawer or dialog was hidden behind it. Overlays now escalate above the nearest open modal ancestor instead.
- Updated dependencies [9f8dfe5]
  - @spatika/tokens@2.1.0
  - @spatika/charts@2.1.0
  - @spatika/editor@2.1.0

## 2.0.0

### Packaging

- The ESM build now emits explicit file extensions, so Node can import the package directly —
  server rendering, React Server Components and `node --import` all work. Previously only bundlers
  could resolve the emitted specifiers.
- Test files are no longer included in the published tarball.
- Layout effects fall back to `useEffect` on the server, so rendering Spatika in SSR no longer logs
  `useLayoutEffect does nothing on the server`.

### Major Changes

- 7daf0d0: Spatika 2.0 — a calm, information-first design language.

  **Tokens.** A new semantic layer (`--spk-canvas`, `--spk-surface*`, `--spk-text-*`, `--spk-border*`,
  `--spk-accent*`, status, elevation, motion, density and `--spk-viz-1…8`) with per-theme base values
  and derived states. Dark themes are designed rather than inverted. All 1.x variables
  (`--primary`, `--card`, `--border`, `--radius-card`, `--glass-*`, `--chart-1`…) remain as aliases, and
  Spatika's utility `rounded-*` / `shadow-*` scales are remapped to the restrained Spatika scales.

  **Surfaces.** Glass is no longer the foundation: `.glass*` classes now render as calm solid material
  and translucency is opt-in through `surface="glass"` / `.spk-glass` for chrome floating over content
  or media. New surface model on `Card` (`default · raised · subtle · sunken · outline · glass · transparent`).

  **Recipes.** Interaction states (hover, focus, pressed, selected, disabled, invalid) moved into a
  shared recipe layer — `.spk-btn`, `.spk-field`, `.spk-check`, `.spk-switch`, `.spk-item`,
  `.spk-overlay`, `.spk-table`, `.spk-nav-item`, `.spk-metric` — so components stop repeating class
  soup and non-React markup can use the same language.

  **Density.** Control height, row height, cell padding and card padding are tokens;
  `data-density="compact" | "comfortable" | "spacious"` (or `<AppShell density>`) retunes a whole region.
  Coarse pointers get ≥44px controls automatically.

  **New components.** `AppShell`, `Sidebar`, `NavSection`, `NavItem`, `TopBar`, `SearchTrigger`,
  `WorkspaceSwitcher`, `UserMenu`, `CommandPalette`, `DataTable`, `Metric`, `MetricGroup`, `Delta`,
  `PageSection`, `Panel`, plus `formatNumber` / `formatCurrency` / `formatPercent` / `formatCompact`,
  `surfaceClass`, `DialogBody`, `CommandFooter`, and `Combobox` / `SearchInput` aliases.

  **Accessibility.** One visible focus ring everywhere; roving tabindex and arrow keys for `Tabs`,
  `SegmentedControl`, `RadioGroup` and `Select`; dialog/sheet labelling wired automatically; tooltips
  described and Escape-dismissible; `FormField` injects `aria-describedby` / `aria-invalid`; toasts
  announce politely; status badges support a non-colour dot; reduced-motion and reduced-transparency
  are honoured.

  **Responsive.** Dialogs become bottom sheets on phones, `DataTable` becomes a stacked list, the
  sidebar becomes a sheet, and tables keep pinned columns with a horizontal overflow strategy.

  **Charts.** Calmer per-theme palette (8 colours), hairline grid, thinner strokes, smaller marks,
  lighter area fills, overlay tooltips and tabular numerals.

  **Editor & calendar.** Editor chrome moved off glass variables onto the semantic tokens (and list
  markers are restored); calendar views use hairline grids, token-tinted events with a tone rail, and a
  fixed week-range label.

  No component or prop was removed. `GlassCard`, `SurfaceCard`, `StatCard`, `PageShell`, `AppHeader`,
  `FloatingPageChromeBar` and `Button variant="gradient"` are deprecated but still work.
  See `docs/redesign/MIGRATION.md`.

### Patch Changes

- Updated dependencies [61b1c60]
- Updated dependencies [61b1c60]
- Updated dependencies [61b1c60]
- Updated dependencies [7daf0d0]
  - @spatika/editor@2.0.0
  - @spatika/tokens@2.0.0
  - @spatika/charts@2.0.0

## 1.6.0

### Minor Changes

- Add optional gallery quick-pick to the image insert panel (`galleryPhotos`, `onGalleryOpen`, `onGalleryPrefetch`) and expose `insertImage` on `SpatikaEditorHandle`. Prevent accidental form submission when inserting images from the panel.

### Patch Changes

- Updated dependencies
  - @spatika/editor@1.6.0
  - @spatika/tokens@1.6.0
  - @spatika/charts@1.6.0

## 1.5.0

### Minor Changes

- 4e47ccd: Add chart empty/loading overlays, legend positions, rotated ticks, reversed axes, bar background tracks, and pie label lines.
- 6fe9585: Extract SVG charts into `@spatika/charts` so apps can install plots without the full UI kit, and add Recharts-parity syncId, shared tooltips, reference area/dot, error bars, 100% stack offset, and ResponsiveContainer.
- 4e47ccd: Add `createTheme` custom palettes, exported breakpoints (`xs`–`xl`), and a Material-style customize guide covering theme overlays, CSS variables, Grid, and responsive hooks.
- 163b0bf: Add `@spatika/editor` — Tiptap v3 rich text editor with Spatika glass theming.

  **New package (`@spatika/editor`)**

  - `SpatikaEditor` composite with ribbon/compact toolbar, bubble menus, slash commands, and @mentions
  - Headless `useSpatikaEditor` + composable toolbar/menu primitives
  - Insert panels: link popover, table grid picker, image drop/upload with resizable image NodeView
  - Extended formatting: strike, inline/code block, task lists, highlight, text color, sub/superscript, justify alignment
  - BYO-AI hooks: `onAiCommand`, customizable `aiCommandMenu`, Tiptap-style bottom AI dock (default) or toolbar placement
  - Mobile: horizontal toolbar scroll, 44px touch targets, safe-area dock padding, optional `mobileFullscreen`
  - Import `@spatika/editor/styles.css` alongside `@spatika/tokens/styles.css`

  **`@spatika/react`**

  - Re-export `SpatikaEditor`, `useSpatikaEditor`, and editor types from `@spatika/editor`
  - Deprecate the basic `RichTextEditor` contenteditable shim (still available)

  Ready for journalD to replace its custom editor via `SpatikaEditor` + app-specific `toolbarActions`, `extensions`, and `imageInsert.onUpload`.

### Patch Changes

- 6fe9585: Fix chart plot layout: percent pie radii, fillHeight without a 280px fallback, auto horizontal-bar gutters, itemColors that win over CSS fill, dashed/gapped series, axis valueFormatter, sparkline hover, and tooltip title de-dupe.
- Updated dependencies [6fe9585]
- Updated dependencies [4e47ccd]
- Updated dependencies [6fe9585]
- Updated dependencies [163b0bf]
  - @spatika/tokens@1.5.0
  - @spatika/charts@1.5.0
  - @spatika/editor@1.5.0

## 1.4.0

### Minor Changes

- 8110f42: Add a compact EventCalendar toolbar with month/year jump, NativeSelect `size="sm"`, and `onVisibleRangeChange` for host fetches.
- 8110f42: Charts gain item click, per-mark colors, custom tooltips, reference lines, bar labels, and fill-height so hosts can wire navigation without forking the plot.

### Patch Changes

- Updated dependencies [8110f42]
  - @spatika/tokens@1.4.0

## 1.3.1

### Patch Changes

- 323bbf4: Point npm package pages at spatika.sweyam.com (homepage, READMEs, and tokens bugs URL).
- Updated dependencies [323bbf4]
  - @spatika/tokens@1.3.1

## 1.3.0

### Minor Changes

- 5ec7579: Make EventCalendar customizable while keeping the kit editor, chips, and toolbar as defaults. Hosts can hide EventEditor, render event chips, replace the toolbar, and attach opaque `data` on SchedulerEvent.

### Patch Changes

- Updated dependencies [5ec7579]
  - @spatika/tokens@1.3.0

## 1.2.0

### Minor Changes

- 29b4033: Add Spatika-native SVG charts covering the MUI X catalog, plus composition (mixed plots), zoom/pan, brush, dual axes, highlighting, toolbar export (SVG/PNG), dataset helper, WebGL scatter, GeoJSON maps, isometric 3D bar/pie, and a table+chart data grid. Comparison funnels, stacked areas, heatmap color scales, segmented gauges, and sparkline KPI cards match the MUI X dashboard patterns.
- 29b4033: Add EventCalendar and EventTimeline — Spatika-native scheduling with agenda, create/edit, resize, recurrence, preferences, and a resource Gantt.
- 29b4033: Add Material-style primitives covering the core MUI catalog (Accordion through Autocomplete, Grid, Menu, Snackbar, and related layout/form/feedback components).
- Add Material-style primitives: Accordion (summary/details/actions), ButtonGroup, AvatarGroup, Fab, IconButton, Link, Typography, Paper, Stack, Container, List, Stepper, ToggleButton, TextField, FormControlLabel, SpeedDial, Collapse, Backdrop, CircularProgress, LinearProgress, Autocomplete, Grid, Box, FormControl, InputAdornment, ImageList, Rating, Snackbar, MobileStepper, Modal, AppBar, BottomNavigation, Masonry, Menu, TransferList, TablePagination, and transitions.

### Patch Changes

- Contain CoverHero and ProfileHero covers unless bleed is on, align the profile identity notch with the avatar, and give EntityMediaCard / ImageList a consistent media layout.
- 29b4033: Fix FloatingPageChromeBar docs/showcase previews: keep the glass tray pinned above a nested scroller so the list scrolls under the bar without a double header gap.
- Updated dependencies [29b4033]
- Updated dependencies
- Updated dependencies [29b4033]
- Updated dependencies [29b4033]
  - @spatika/tokens@1.2.0

## 1.1.0

### Minor Changes

- Add marketing-site primitives: Tag, SectionHeading, SiteNav, SiteFooter, and a metric StatCard variant.
- Lift portfolio chrome into the kit: Wordmark, GradientText, AccentRule, AvailabilityBadge, FloatChip, MetaChip, IconTile, ContactLink, CareerCard, ProjectCard, plus Tag color tones and a gradient Button.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@1.1.0

## 1.0.0

### Major Changes

- 85239d3: Rename the design system to Spatika. Packages move to `@spatika/tokens` and `@spatika/react`; theme APIs, CSS helpers, and data attributes use the `spk` prefix.

### Minor Changes

- b8ba16a: Sync page chrome with journalD: liquid-glass toolbar tray, cover-bleed heroes, EntityCard rows, FilterSheet, and the iOS 26 tab bar.
- 85239d3: Name the four themes Mukta, Neelam, Usha, and Sandhya. CSS classes and theme ids follow those names.

### Patch Changes

- b8ba16a: Keep the selected appearance: persist theme to localStorage, apply it before paint, and default the docs site to light instead of forcing dark.
- Updated dependencies [b8ba16a]
- Updated dependencies [85239d3]
- Updated dependencies [85239d3]
  - @spatika/tokens@1.0.0

## 0.2.0

### Minor Changes

- Export theme providers, add touch button sizes, reduced-motion and focus utilities, and Vitest coverage for core React primitives.

### Patch Changes

- Updated dependencies
  - @spatika/tokens@0.2.0
