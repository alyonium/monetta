---
name: US-039 выход
overview: "US-039: на странице Settings кнопка Log out стирает токен и backend URL, останавливает запись кеша Query и удаляет его из IndexedDB, затем открывает логин."
todos:
  - id: auth-clear
    content: clearAuthCredentials в authStorage и тест обоих ключей
    status: pending
  - id: persist-pause
    content: Пауза persist на время выхода и resume при монтировании QueryPersistenceProvider
    status: pending
  - id: settings-logout
    content: Страница Settings с кнопкой Log out, helper logout и переход на логин
    status: pending
  - id: verify
    content: tsc, lint, vitest и проверка выхода в браузере
    status: pending
isProject: false
---

# US-039: выход из аккаунта

История: **US-039** (priority 39, `passes: false`). US-040 и US-041 не трогать. `designReference` пустой, ссылок Figma нет. Тексты экрана на английском, через i18n.

Кнопка на [src/modules/settings/Settings.tsx](src/modules/settings/Settings.tsx) (сейчас заглушка `<div>Settings</div>`, маршрут уже есть: `ROUTE.SETTINGS` = `/monetta/settings` внутри `RequireAuth` → `QueryPersistenceProvider` → `AppLayout`).

По клику:

1. Удалить `monetta.token` и `monetta.backendUrl` из `localStorage`.
2. Очистить память Query и ключ `monetta.queryCache` в IndexedDB.
3. `navigate(ROUTE.LOGIN, { replace: true })`.

`RequireAuth` пускает дальше только если оба ключа непустые после trim, поэтому после очистки повторный заход на `/#/monetta/budget` снова ведёт на логин. Сгенерированный [src/api](src/api) не менять: следующий успешный логин сам вызывает `configureApiClient`.

```mermaid
sequenceDiagram
  participant Settings
  participant Persist as Persister
  participant Auth as localStorage
  participant Query as QueryClient
  participant Idb as IndexedDB
  participant Login
  Settings->>Persist: pauseQueryPersist
  Settings->>Auth: clearAuthCredentials
  Settings->>Query: cancelQueries then clear
  Settings->>Idb: removeClient
  Settings->>Login: replace login
```

## Почему нужен флаг persist

[PersistQueryClientProvider](src/components/QueryPersistenceProvider/QueryPersistenceProvider.tsx) после восстановления подписывается на кеш. В установленной версии подписка без throttle: каждое `removed` сразу вызывает `persistClient` → `set(QUERY_CACHE_KEY)`. `queryClient.clear()` как раз шлёт `removed`, и эти `set` могут записать снимок уже после `del`.

В [src/helpers/query/createQueryPersister.ts](src/helpers/query/createQueryPersister.ts):

- `pauseQueryPersist()` выключает запись.
- `persistClient` при паузе выходит сразу; если пауза включилась во время уже начатого `set`, после записи вызывается `del(QUERY_CACHE_KEY)`.
- `resumeQueryPersist()` вызывается в инициализаторе `useState` провайдера, чтобы следующий вход снова писал кеш. `createQueryPersister().removeClient()` сам флаг не включает.
- `removeClient` по-прежнему только `del(QUERY_CACHE_KEY)`. Базу `keyval-store` целиком не удалять.

## Код

`clearAuthCredentials` в [src/helpers/authStorage.ts](src/helpers/authStorage.ts): `removeItem` для `ACCESS_TOKEN_KEY` и `BACKEND_URL_KEY`.

`logout(queryClient)` в `src/modules/settings/helpers/logout.ts`:

- `pauseQueryPersist()`
- `clearAuthCredentials()`
- `await queryClient.cancelQueries()`, затем `queryClient.clear()`
- `await createQueryPersister().removeClient()`

Страница Settings:

- `useTranslation`, ключ `settings.logOut` = `Log out` в [src/i18n/en.ts](src/i18n/en.ts).
- Mantine `Button`, клик вызывает `logout`, в `finally` — переход на логин, даже если IndexedDB ответил ошибкой (ключи к этому моменту уже сняты).
- CSS-модуль рядом: [src/modules/settings/Settings.module.css](src/modules/settings/Settings.module.css). Колонка `height: 100%`, `min-height: 0`, отступ как у страниц приложения. Отдельного экрана настроек и модалки подтверждения нет.

## Тесты

Vitest в `environment: 'node'`, компонентные тесты не писать.

- [src/helpers/tests/authStorage.test.ts](src/helpers/tests/authStorage.test.ts): после `clearAuthCredentials` оба ключа `null`, `hasAuthCredentials()` — `false`.
- `src/modules/settings/helpers/tests/logout.test.ts`: мок `idb-keyval`. После `logout` учётных данных нет, кеш `QueryClient` пуст, `del` вызван с `QUERY_CACHE_KEY`.
- Тест персистера в `src/helpers/tests/`: после `pauseQueryPersist` `persistClient` не вызывает `set`; `resumeQueryPersist` снова разрешает запись.

## Проверка

- `npx tsc -b --pretty false`
- `npm run lint`
- `npm test`
- Браузер, dev-сервер `http://localhost:5175` (`strictPort`). В консоли записать непустые `monetta.token` и `monetta.backendUrl`, открыть `/#/monetta/settings`, нажать **Log out**.
  - Адрес становится `/#/monetta/login`.
  - Оба ключа в `localStorage` отсутствуют.
  - В IndexedDB нет `monetta.queryCache`.
  - Переход на `/#/monetta/budget` снова открывает логин.
  - Повторный вход (если есть живой Firefly) снова показывает данные и пишет кеш.
