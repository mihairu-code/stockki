# 0029. Simpler FSD: modules by app section, flat files

**Status:** accepted · December 2026 · replaces [decision 0011](0011-feature-sliced-design.md)

## Context

I work on the project alone, and no other developers are planned. A month of
[decision 0011](0011-feature-sliced-design.md) produced six layers, 30 slices,
36 `index.ts` files and 105 folders for 300 files. Seven features are an `index.ts` and a
`ui/` folder with one sheet; another 25 `ui/`, `model/`, `api/`, `lib/` folders hold one
file each. To find the product sheet you open `features/product-form/ui/`. The `widgets`
layer is two pieces of the layout that only `app` uses.

The layer boundaries do work, though: entities don't know each other, neither do features,
and there are no cycles.

## Options

- **Keep it as is.** The rules are clear, but navigation is costly: two folder levels for
  every file.
- **Section modules without layers** (`stock/`, `shopping/`, `homes/` with everything
  inside). The easiest to read, but the product sheet adds the product to shopping, and the
  shopping item sheet looks the product up — the sections depend on each other in a cycle.
- **Keep the split between data and actions, but group slices by section and drop the
  segment folders.**

## Decision

The third option. Four layers instead of six:

- `app` — startup, providers, styles; `app/layout` — the layout, header, tabs, `SheetHost`
  (there is no `widgets` layer any more);
- `pages` — `home`, `shopping`, `settings` and `start`, the screens before entering a home:
  welcome, "no homes yet", the merge choice;
- `features` — actions by section: `homes` (the homes menu in a `menu/` subfolder),
  `stock`, `shopping`, `tips`, `install`, `feedback`, `account`;
- `entities` — data and small elements by section: `homes` (home, member, invite),
  `stock` (product, section), `shopping` (manual items and the list);
- `shared` — unchanged.

Rules:

- a layer imports only lower layers, modules of one layer don't know each other, from
  outside only through `index.ts`; `fsdBoundaries.test.ts` still checks this;
- inside a module files are flat, no `ui/`, `model/`, `api/`, `lib/`: the name says what a
  file is (`ProductSheet.tsx`, `productApi.ts`, `useBoardDrag.ts`);
- a subfolder only by topic and from five files up, like `features/homes/menu/`;
- tests sit next to their files.

The move is one commit per layer; files were moved with `git mv`, so history is kept.

## Consequences

- 37 folders instead of 105, 20 `index.ts` instead of 36, a file path is two levels deep
  almost everywhere: `features/stock/ProductSheet.tsx`.
- Everything about products and sections is in `entities/stock` and `features/stock`,
  about homes — in `homes`.
- A module is bigger than a slice, so `index.ts` is longer; it still exports only what's
  needed outside.
- If a section grows, a topic goes into a subfolder, not into folders by file type.
