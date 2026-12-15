---
name: History account filter
overview: "US-040: в модалке фильтров History появляется селект счёта (income и expense, включая debt). Выбранный счёт запрашивается через accounts/{id}/transactions; тег при этом дофильтровывается на клиенте и входит в бейдж."
todos:
  - id: filter-model
    content: Добавить accountId в фильтры, query, дефолт и бейдж
    status: pending
  - id: fetch-account
    content: Запрашивать страницу через listTransactionByAccount и дофильтровывать тег на клиенте
    status: pending
  - id: filter-select
    content: "Селект Account в модалке: income и expense/долг, clearable, i18n"
    status: pending
  - id: tests
    content: Обновить тесты query, бейджа, опций и fetch по счёту
    status: pending
  - id: verify
    content: tsc, lint, vitest и проверка фильтра в браузере
    status: pending
isProject: false
---

# US-040: фильтр History по счёту

Figma-ссылок нет: у истории `designReference` пустой. US-041 (клик по строке Analytics) не делаем.

## Поведение

- В [HistoryFiltersModal.tsx](src/modules/history/components/HistoryFiltersModal/HistoryFiltersModal.tsx) после Type и перед Tag — clearable `Select` «Account». Пустое значение — все счета, это дефолт. Плейсхолдер `All accounts`.
- Опции: видимые income, затем expense. Debt уже лежит в блоке expense ([mapFireflyAccount.ts](src/modules/budget/helpers/account/mapFireflyAccount.ts)), current и скрытые (`active=false`) в список не попадают. Подпись — имя, значение — id. Источник — `useBudgetAccounts(startOfMonth(todayIso()))`, та же дата, что у селектов правки транзакции в [History.tsx](src/modules/history/History.tsx). Месяц фильтра на состав счетов не влияет.
- Смена счёта сразу меняет список. Reset вызывает уже существующий `defaultHistoryFilters` и снимает счёт.
- Бейдж: к scope, type и tag добавляется выбранный счёт. Максимум 4. Ноль по-прежнему скрывает бейдж.
- Без счёта запрос не меняется: `listTransaction` или `listTransactionByTag`.
- Со счётом страница берётся из `listTransactionByAccount` (`/v1/accounts/{id}/transactions`) с тем же `page`, `limit: 10`, `start`/`end` и `type`, что уже собирает [toHistoryTransactionsQuery](src/modules/history/helpers/historyFilters.ts). `tag` в query SDK не передаётся: у этого метода его нет. Если тег выбран, после `toAccountTransactions` на странице остаются транзакции, у которых этот тег есть в `tags` (точное совпадение).
- `total_pages` остаётся числом страниц Firefly по счёту, без учёта тега. [useHistoryList.ts](src/modules/history/hooks/useHistoryList.ts) по-прежнему дочитывает страницы, пока `hasNextPage`, и не показывает неполный набор. Логику догрузки не менять: совпадение на поздней странице не должно отрезаться фильтром первой страницы.
- Ключ Query по-прежнему `[...HISTORY_TRANSACTIONS_QUERY_KEY, query]`. В объект query всегда входят `tag` и `accountId` (`null`, если не выбраны), чтобы префикс `['history', 'transactions']` продолжал попадать под `invalidateTransactionQueries`. Поиск и сортировка на ключ не попадают.

## Файлы

- [historyFilters.ts](src/modules/history/types/historyFilters.ts): `accountId: string | null` в `HistoryFilters` и `HistoryTransactionsQuery`.
- [historyFilters.ts](src/modules/history/helpers/historyFilters.ts): дефолт `null`; прокинуть id в query; `historyFilterCount` считает `accountId !== null`. `changeHistoryFilterScope` уже копирует остальные поля, id при смене периода сохраняется.
- Новый helper рядом с фильтрами: income + expense → `{ value, label }[]`. Current не включать.
- [fetchHistoryTransactionsPage.ts](src/modules/history/helpers/fetchHistoryTransactionsPage.ts): при `accountId` звать `listTransactionByAccount`, затем отфильтровать тег. Ветки без счёта не трогать. `src/api` не править.
- Модалка: селект, ключи `history.filters.account` и `history.filters.allAccounts` в [en.ts](src/i18n/en.ts). Стили колонки уже есть в [HistoryFiltersModal.module.css](src/modules/history/components/HistoryFiltersModal/HistoryFiltersModal.module.css).

## Тесты

- [historyFilters.test.ts](src/modules/history/helpers/tests/historyFilters.test.ts): в ожидаемых query появляется `accountId: null`; выбранный id уходит в query и не добавляет период сам по себе; бейдж считает счёт и не считает месяц/даты внутри scope; максимум 4.
- Тест helper опций: income и expense/debt в этом порядке, current нет, пустой список счетов даёт `[]`.
- [fetchHistoryTransactionsPage.test.ts](src/modules/history/helpers/tests/fetchHistoryTransactionsPage.test.ts): со счётом уходит `listTransactionByAccount({ path: { id }, query: { page, limit, start, end, type } })`, `listTransaction` и `listTransactionByTag` не вызываются. Счёт и тег вместе: тот же endpoint без `tag` в query, в `items` только сплиты с этим тегом (`createTransactionSplit` уже принимает `tags`). Страница без совпадений возвращает `items: []` и исходный `totalPages`.

## Проверка

- `npx tsc -b --pretty false`
- `npm run lint`
- `npm test`
- Браузер (agent-browser): открыть History, Filter. Пустой Account не увеличивает бейдж, список как раньше. Выбрать income, expense и debt — бейдж растёт, список только этого счёта, период и тип по-прежнему сужают запрос. Добавить тег — на экране остаются транзакции счёта с этим тегом. Сменить счёт. Reset снимает счёт и уменьшает бейдж. Close не сбрасывает фильтр.
