---
name: History from Analytics
overview: "US-041: клик по строке Expenses или Incomes в Analytics открывает History с этим счётом, периодом активного вида и тем же тегом. Поиск пустой, сортировка — сначала новые."
todos:
  - id: map-filters
    content: historyFiltersFromRank + тесты месяца, диапазона, тега и query
    status: pending
  - id: navigate
    content: Передать фильтры через location state и прочитать их при монтировании History
    status: pending
  - id: rank-click
    content: Сделать строку AnalyticsRankList кнопкой на Diagram и Chart
    status: pending
  - id: verify
    content: tsc, vitest, eslint и проверка клика в браузере
    status: pending
isProject: false
---

# US-041: History из строки Analytics

Макет Figma нет: у истории `designReference` пустой.

Клик по строке Expenses или Incomes на Diagram и на Chart открывает History с заменой фильтров. Поиск пустой, сортировка — сначала новые. Новый запрос к Firefly не добавлять: счёт уже грузится через `listTransactionByAccount` (US-040), тег дофильтровывается на клиенте.

Оба вида делят один список в [src/modules/analytics/Analytics.tsx](src/modules/analytics/Analytics.tsx). `range` и `tag` уже относятся к активному виду. Легенда DonutChart и точки на LineChart не кликабельны.

```mermaid
flowchart LR
  rankClick[Клик по строке] --> mapper[historyFiltersFromRank]
  mapper --> nav["navigate History + location state"]
  nav --> mount[History монтируется заново]
  mount --> query[useHistoryTransactions]
```

## Фильтры

Чистая функция `historyFiltersFromRank` в [src/modules/history/helpers/historyFilters.ts](src/modules/history/helpers/historyFilters.ts). Вход: `{ from, to, tag, accountId }` и `today`. History не импортирует Analytics. `from === to` — один месяц, потому что границы Analytics всегда первое число месяца.

- Один месяц: `scope` Month, `month` = `from`, `type` All types, `tag` как в Analytics (`null` — пустой тег), `accountId` строки.
- Период длиннее месяца: `scope` Date range, `start` = `from`, `end` = `endOfMonth(to)` — последний день To, даже если он позже сегодня. Пикеры диапазона будущие дни уже принимают.
- Остальные поля берутся из `defaultHistoryFilters(today)`. Тип всегда All types.

Тесты в [src/modules/history/helpers/tests/historyFilters.test.ts](src/modules/history/helpers/tests/historyFilters.test.ts): оба периода, тег и `null`, All types не попадает в query, `historyFilterCount` считает scope + счёт + тег. Скрытый счёт из разбивки тоже ставится в `accountId`; селект может не показать имя, список всё равно идёт по id.

## Переход

History размонтируется при уходе со вкладки, поэтому состояние в [src/modules/history/hooks/useHistoryList.ts](src/modules/history/hooks/useHistoryList.ts) само не доезжает. Analytics вызывает `navigate(ROUTE.HISTORY, { state })`. Состояние помечено дискриминатором, чтобы обычный заход с футера не принял чужой `location.state`.

- Хелпер чтения: нет метки — `defaultHistoryFilters(todayIso())`.
- [src/modules/history/History.tsx](src/modules/history/History.tsx) читает `useLocation().state` один раз и передаёт результат в `useHistoryList`.
- Поиск и порядок в state не класть. Свежий маунт оставляет `search === ''` и `ACCOUNT_TRANSACTION_ORDER.DESC`.
- Reset в модалке фильтров по-прежнему пишет дефолты.

## Строка списка

В [src/modules/analytics/components/AnalyticsRankList/AnalyticsRankList.tsx](src/modules/analytics/components/AnalyticsRankList/AnalyticsRankList.tsx) карточка становится `button type="button"` внутри `li`, `onSelect(item.id)`. Стили кнопки сбрасываются в [AnalyticsRankList.module.css](src/modules/analytics/components/AnalyticsRankList/AnalyticsRankList.module.css): на всю ширину, `font`/`color: inherit`, вид карточки тот же, `cursor: pointer`. Новых строк i18n нет: имя кнопки — текст строки.

## Проверка

- `npx tsc -b --pretty false`
- `npm test`
- `npm run lint`
- В браузере: Diagram (текущий месяц) — клик по расходу открывает `/#/monetta/history`, бейдж считает месяц и счёт, в модалке Month этого месяца, All types, тег пустой, поиск пустой, сортировка «сначала новые». Chart со своим диапазоном (старт январь–текущий месяц) — клик по доходу даёт Date range с 1-го дня From по последний день To. С тегом Analytics бейдж и список учитывают тег. Футер History без клика по строке оставляет фильтры по умолчанию, бейдж скрыт.
