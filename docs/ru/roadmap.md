# План

Порядок — вертикальными срезами: чтобы каждым шагом уже можно было пользоваться.

1. Каркас: Vite + React + TypeScript, линтер, тесты, раскладка под телефон.
2. Локальное демо-хранилище — чтобы делать экраны, не дожидаясь бэкенда.
3. Разделы и продукты: добавить, переименовать, удалить.
4. Наличие и вычисляемый список покупок.
5. Ручные покупки, выбор раздела при покупке, «сделать постоянным».
6. Supabase: схема, RLS, вход, дом и участники.
7. Realtime — изменения у всех участников без перезагрузки.
8. PWA: манифест, иконки, установка на телефон.

Потом, если приживётся:

- вход без регистрации — почта на телефоне неудобна;
- аккаунт, чтобы не терять дом при смене телефона;
- несколько языков;
- перетаскивание продуктов и разделов.

## Как вышло

Восемь шагов стали версиями от v0.1 (MVP) до v1.0, а всё из «Потом» по дороге вошло:

- вход без регистрации — [v0.2](https://github.com/mihairu-code/food-stock/releases/tag/v0.2.0), [решение 0003](decisions/0003-anonymous-users.md);
- аккаунт — вход через Google в [v0.3](https://github.com/mihairu-code/food-stock/releases/tag/v0.3.0),
  [решение 0005](decisions/0005-google-account-merge.md);
- языки — русский, английский, японский и вьетнамский в [v0.4](https://github.com/mihairu-code/food-stock/releases/tag/v0.4.0);
- перетаскивание — [v0.6](https://github.com/mihairu-code/food-stock/releases/tag/v0.6.0), [решение 0008](decisions/0008-drag-and-drop-dnd-kit.md).

После v1.0 был план запуска мелкими версиями: точка, с которой продукт остаётся в покупках
([v1.1](https://github.com/mihairu-code/food-stock/releases/tag/v1.1.0)), поиск по дому ([v1.2](https://github.com/mihairu-code/food-stock/releases/tag/v1.2.0)), без разовых
продуктов ([v1.3](https://github.com/mihairu-code/food-stock/releases/tag/v1.3.0)), знакомство и советы ([v1.4](https://github.com/mihairu-code/food-stock/releases/tag/v1.4.0)),
отзыв из приложения ([v1.5](https://github.com/mihairu-code/food-stock/releases/tag/v1.5.0)). Потом пруд с карпами
([v1.6](https://github.com/mihairu-code/food-stock/releases/tag/v1.6.0)), защита перед запуском ([v1.7](https://github.com/mihairu-code/food-stock/releases/tag/v1.7.0)), меню
домов ([v1.8](https://github.com/mihairu-code/food-stock/releases/tag/v1.8.0), [v1.10](https://github.com/mihairu-code/food-stock/releases/tag/v1.10.0)),
десять акцентов ([v1.9](https://github.com/mihairu-code/food-stock/releases/tag/v1.9.0)) и клавиатура ([v1.11](https://github.com/mihairu-code/food-stock/releases/tag/v1.11.0)).

Активная разработка остановилась на 1.11.0, в декабре 2026.
