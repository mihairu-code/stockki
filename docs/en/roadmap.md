# Roadmap

Vertical slices, so every step is already usable.

1. Skeleton: Vite + React + TypeScript, linter, tests, phone-first layout.
2. A local demo storage, so I can build screens without waiting for the backend.
3. Sections and products: add, rename, delete.
4. Stock marks and the computed shopping list.
5. Manual shopping items, section picker on purchase, "make it a staple".
6. Supabase: schema, RLS, sign-in, home and members.
7. Realtime — changes show up for every member without a reload.
8. PWA: manifest, icons, install to the phone.

Later, if it sticks:

- no sign-up at all — email codes on a phone are a pain;
- an account so the home survives a new phone;
- more languages;
- drag and drop for products and sections.

## How it went

The eight steps became v0.1 (the MVP) through v1.0, and everything under "Later" got in
along the way:

- no sign-up — [v0.2](https://github.com/mihairu-code/food-stock/releases/tag/v0.2.0), [decision 0003](decisions/0003-anonymous-users.md);
- an account — Google sign-in in [v0.3](https://github.com/mihairu-code/food-stock/releases/tag/v0.3.0),
  [decision 0005](decisions/0005-google-account-merge.md);
- languages — Russian, English, Japanese and Vietnamese in [v0.4](https://github.com/mihairu-code/food-stock/releases/tag/v0.4.0);
- drag and drop — [v0.6](https://github.com/mihairu-code/food-stock/releases/tag/v0.6.0), [decision 0008](decisions/0008-drag-and-drop-dnd-kit.md).

After v1.0 came a launch plan of small releases: the stock dot that keeps an item on the
list ([v1.1](https://github.com/mihairu-code/food-stock/releases/tag/v1.1.0)), home search ([v1.2](https://github.com/mihairu-code/food-stock/releases/tag/v1.2.0)), no one-off
products ([v1.3](https://github.com/mihairu-code/food-stock/releases/tag/v1.3.0)), getting started and tips ([v1.4](https://github.com/mihairu-code/food-stock/releases/tag/v1.4.0)),
feedback from the app ([v1.5](https://github.com/mihairu-code/food-stock/releases/tag/v1.5.0)). Then the koi pond
([v1.6](https://github.com/mihairu-code/food-stock/releases/tag/v1.6.0)), hardening before the launch ([v1.7](https://github.com/mihairu-code/food-stock/releases/tag/v1.7.0)),
the homes menu ([v1.8](https://github.com/mihairu-code/food-stock/releases/tag/v1.8.0), [v1.10](https://github.com/mihairu-code/food-stock/releases/tag/v1.10.0)), ten accents
([v1.9](https://github.com/mihairu-code/food-stock/releases/tag/v1.9.0)) and the keyboard ([v1.11](https://github.com/mihairu-code/food-stock/releases/tag/v1.11.0)).

Active development stopped at 1.11.0, in December 2026.
