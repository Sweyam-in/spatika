---
"@spatika/tokens": minor
"@spatika/charts": minor
"@spatika/react": minor
"@spatika/editor": minor
---

One shape language across components, charts and the calendar, matching the Sweyam board.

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
