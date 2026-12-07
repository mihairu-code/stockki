# Stockki

[![CI](https://github.com/mihairu-code/stockki/actions/workflows/ci.yml/badge.svg)](https://github.com/mihairu-code/stockki/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/mihairu-code/stockki)](https://github.com/mihairu-code/stockki/releases)
[![License: MIT](https://img.shields.io/github/license/mihairu-code/stockki)](LICENSE)

<img src="docs/screenshots/banner-ru.jpg" alt="Stockki: дом в рамке телефона, добавление продукта, дом и покупки в тёмной теме">

Общий список продуктов дома и покупок — PWA для телефона. На русском, английском,
японском и вьетнамском. [In English](README.md)

**Открыть:** [stockki.vercel.app](https://stockki.vercel.app) ·
[о приложении](https://stockki.vercel.app/about) · [данные и приватность](https://stockki.vercel.app/privacy)

**Статус:** проект завершён и поддерживается. Активную разработку закрыл в декабре 2026
на версии 1.11, ошибки по-прежнему чиню.

**Что интересного в коде:**

- **Клавиатура iPhone.** Шторки стоят прямо на клавиатуре в Safari и в приложении с экрана
  «Домой»; чего это стоило — в [заметках про iPhone](docs/ru/ios-notes.md) и
  [решении 0010](docs/ru/decisions/0010-sheet-from-current-viewport.md).
- **Старые версии не ломаются.** Пока идёт выкладка, старое и новое приложение работают с
  одной базой, поэтому миграции только добавляют
  ([решение 0004](docs/ru/decisions/0004-safe-updates.md)).
- **RLS и миграции под тестами.** Все миграции и политики доступа прогоняются на встроенном
  Postgres (PGlite) в `npm test` — [supabase/tests](supabase/tests).
- **Границы слоёв проверяет тест.** [`fsdBoundaries.test.ts`](src/app/fsdBoundaries.test.ts)
  падает, если слой импортирует верхний или в модуль заходят мимо его `index.ts`
  ([решение 0029](docs/ru/decisions/0029-simpler-fsd-by-section.md)).
- **Сначала без регистрации, потом Google.** Дом есть с первого запуска; вход через Google
  переносит данные устройства в аккаунт
  ([решение 0005](docs/ru/decisions/0005-google-account-merge.md)).
- **Realtime прямо в кеш.** Изменения других людей правят кеш TanStack Query, а не
  перезапрашивают всё ([решение 0013](docs/ru/decisions/0013-realtime-into-cache-kept-tabs.md)).

У продукта две независимые отметки: есть ли он дома (точка на иконке) и лежит ли
в покупках (кнопка «+ / −»). Закончившийся продукт сам попадает в покупки
и после покупки возвращается в свой раздел.
Разделы свои — «Холодильник», «Шкаф», «Вкусняшки». Несколько человек ведут один дом
и сразу видят изменения друг друга. У одного человека может быть несколько домов.

Что внутри:

- без регистрации: дом создаётся при первом запуске, другие люди вступают по одноразовой
  ссылке; вход через Google необязателен и переносит данные устройства в аккаунт;
- до трёх своих домов и до пяти всего, переключаются с аватарки; из дома можно выйти,
  передать его или удалить, а аккаунт — удалить вместе со всеми данными;
- перетаскивание продуктов, разделов, домов и списка покупок — с клавиатурой
  и скринридером;
- свайп для правки и удаления, удаление с «Вернуть», одно название — одна вещь дома и
  в покупках; поиск по дому внизу экрана, под большим пальцем;
- знакомство с приложением в пяти окнах с подсветкой, дальше — советы в первые дни;
- светлая и тёмная темы, десять акцентных цветов, фон с карпами, точками или однотонный,
  режим «различать не только цветом» для точек наличия, четыре языка;
- инструкция по установке под каждое устройство и выбор одной из семи иконок перед ней;
- форма отзыва в настройках, которая перед отправкой показывает всё, что уходит.

## Запуск

```bash
npm install
npm run dev
```

Без настроек приложение стартует в **демо-режиме**: данные лежат в `localStorage`
браузера, вкладки одного браузера синхронизируются между собой. Этого достаточно, чтобы
пройти все сценарии.

| Команда | Что делает |
| --- | --- |
| `npm run dev` | dev-сервер |
| `npm test` | тесты: критерии приёмки MVP на локальном хранилище, миграции и RLS на встроенном Postgres |
| `npm run build` | проверка типов и сборка в `dist/` (с манифестом и service worker) |
| `npm run preview` | локальный просмотр сборки — здесь же проверяется установка PWA |
| `npm run lint` | oxlint |

## Подключение Supabase

1. Создайте проект на supabase.com.
2. Примените миграции из `supabase/migrations/` по порядку — в SQL Editor или через
   `supabase db push`.
3. Authentication → Sign In / Providers → включите **Allow anonymous sign-ins**.
4. Скопируйте `.env.example` в `.env.local` и заполните `VITE_SUPABASE_URL`
   и `VITE_SUPABASE_ANON_KEY` (только публичный ключ, не service-role).

Почта не нужна: регистрации нет. Пользователь и дом создаются при первом запуске,
остальных зовут одноразовой ссылкой.

### Вход через Google (необязательно)

Пока провайдер Google в Supabase выключен, приложение ведёт себя так, будто его нет.

1. [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services →
   OAuth consent screen**: External, название и почта поддержки, затем **Publish app**.
2. **Credentials → Create credentials → OAuth client ID**, Web application. Authorized
   redirect URI: `https://<проект>.supabase.co/auth/v1/callback`.
3. Supabase → Authentication → Sign In / Providers → **Google**: включить, вставить
   Client ID и secret.
4. Supabase → Authentication → URL Configuration: **Site URL** — адрес приложения;
   в **Redirect URLs** добавьте `http://localhost:5173/**` для разработки.

Как устроено слияние с анонимным пользователем устройства — в
[решении 0005](docs/ru/decisions/0005-google-account-merge.md).

## Обновления

Выкладка заменяет только файлы приложения, данные остаются в Supabase. Какое-то время
старая и новая версии работают с одной базой, поэтому миграции только добавляют,
а ленивой подгрузки нет. Правила — в [решении 0004](docs/ru/decisions/0004-safe-updates.md).

## Как устроено

```
src/
  app/        запуск, маршруты, провайдеры (вход, слияние, выбор дома), стили
    layout/   каркас, шапка, вкладки, SheetHost
  pages/      home, shopping, settings; start — приветствие, «пока нет домов», слияние
  features/   действия по разделам: homes (шторки дома, имя, приглашение, выход;
              menu/ — меню домов), stock (шторки продукта и разделов, поиск),
              shopping (покупка, ручная позиция), tips, install, feedback, account
  entities/   данные по разделам: homes (дом, участник, приглашение), stock (продукт,
              раздел), shopping (ручные покупки, список) — запросы, мутации, правила
  shared/     api (контракт хранилища, локальное и Supabase, кэш), i18n,
              lib (мелкие самостоятельные модули), ui (общие элементы, шторки)
supabase/
  migrations/ схема, политики RLS, RPC
  tests/      миграции и RLS на PGlite
tests/        vercel.json (заголовки, адреса) и статичные страницы из public/
```

Слои — упрощённый Feature-Sliced Design: слой импортирует только нижние, модули одного
слоя друг друга не знают, снаружи в модуль заходят только через его `index.ts`. Внутри
модуля файлы лежат плоско, без папок `ui/`, `model/`, `api/`
([решение 0029](docs/ru/decisions/0029-simpler-fsd-by-section.md)). Границы проверяет тест.

Подробнее — в [docs/ru](docs/ru): [описание продукта](docs/ru/product-brief.md),
[решения](docs/ru/decisions), [дневник разработки](docs/ru/diary.md) и
[заметки про iPhone](docs/ru/ios-notes.md) — что Safari и приложение с экрана «Домой»
делают со шторками и клавиатурой. Что менялось в каждой версии — в [Releases](https://github.com/mihairu-code/stockki/releases) и
[CHANGELOG](CHANGELOG.md), как вносить изменения — в [CONTRIBUTING](CONTRIBUTING.ru.md).

## Лицензия

[MIT](LICENSE)
