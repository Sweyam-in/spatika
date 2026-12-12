---
"@spatika/tokens": major
"@spatika/charts": major
"@spatika/react": major
---

Spatika 3.0 — a colourful, faster, motion-first visual language inspired by Board UI.

- **Palette**: neutral base (`#fafafa` / `#0a0a0a`) with a vivid blue accent in Mukta and Neelam, a warmer orange Usha, and a new 8-hue chart palette (`--spk-viz-1…8`: blue, violet, pink, cyan, green, amber, orange, teal) tuned per theme. All pairs still pass the WCAG contrast tests.
- **Shape and motion**: radii step up to 8 / 12 / 16px; one ease-out-expo curve (`--spk-ease-out`) for everything; buttons lift and press with a spring; interactive cards lift toward the pointer; `[data-spk-stagger]` staggers children in.
- **Charts**: default series colours now cycle through 8 hues (was 5); marks animate in (bars rise, lines and areas wipe, arcs and dots pop) with a stagger, and collapse under reduced motion.
- **New**: `ActivityRings` (concentric goal rings) and `AnimatedNumber` (count-up metrics).

Migration: charts that relied on the 5-colour cycle will see colours 6–8 earlier; pin `colors` to keep the old look. Visual baselines need re-rendering.
