# 0028. Ten accents and the rules for a new one

**Status:** accepted · December 2026

## Context

The accent is the color of actions: the main button, the selected tab, toggles, links. People
pick it in the settings; the background and surfaces don't depend on it. Before 1.9 there were
six accents, and teal next to green was barely different. I wanted more colors, but each had
to read well in both themes and not clash with colors that already mean something: the stock
dot, deleting, the "not by colour alone" mode
([decision 0018](0018-stock-dot-not-only-color.md)).

The palette and the rules used to live in the style guide of the first mockups
(`docs/design/`). The mockups are outdated and removed, the rules are still needed — so they
are here.

## Options

- **Any color.** No way to keep contrast and the meaning of colors.
- **A fixed palette without rules.** The next color gets added by eye.
- **A short list and checks every new accent has to pass.**

## Decision

Ten accents. The order below is the order of the circles in the settings: close hues side by
side.

| Accent | Light | Dark |
|---|---|---|
| Green (default) | `#426B4D` | `#98C49C` |
| Forest | `#1F4D33` | `#5FB383` |
| Petrol | `#1D5A6B` | `#4FB0BD` |
| Blue | `#3A62A8` | `#9BB9EE` |
| Slate | `#4A5B6E` | `#A9B8C8` |
| Violet | `#6B55AD` | `#BAA9EF` |
| Rose | `#A6456A` | `#EEA4BE` |
| Coral | `#B5432A` | `#FF6E4E` |
| Mustard | `#6E5F12` | `#D6C26A` |
| Graphite | `#4B4E46` | `#CFD1C8` |

A new accent passes four checks:

- WCAG AA contrast (4.5:1) in both themes: the accent on the background and on a card, the
  text on the accent button, the accent on its own soft fill;
- in the dark theme the accent is light and the button text is dark;
- not orange and not red: orange means "at home and on the list", red means deleting and
  "not at home"; not a light blue close to `#7CC6F0` — that's the Okabe–Ito dot in the "not by
  colour alone" mode;
- different from the others: ΔE (CIE76) from any other accent is at least 12 in both themes —
  otherwise the circles in the strip look the same.

The exception is coral: in the light theme it's close to the delete color `#B3402F`, but I
kept it, because in the dark theme it's the brightest warm accent. No more red or orange
accents.

## Consequences

- Tokens are `--accent`, `--accent-soft` (the soft fill) and `--on-accent` (the button text),
  three per theme, in `src/app/styles/tokens.css`; the list is `ACCENTS` in
  `shared/lib/appearance.ts`.
- A removed accent doesn't disappear for those who picked it: `RETIRED_ACCENTS` in
  `appearance.ts` and the script in `index.html` swap it for the closest one (teal → petrol
  since 1.9.0). Changed the script — change its hash in `vercel.json` (a test checks it).
