import {
  HISTORY_DATE_BOUND,
  HISTORY_FILTER_SCOPE,
  HISTORY_FILTER_TYPE,
  HISTORY_RANK_NAVIGATION,
} from '@/modules/history/constants/filters.ts';

export type HistoryFilterScope =
  (typeof HISTORY_FILTER_SCOPE)[keyof typeof HISTORY_FILTER_SCOPE];

export type HistoryFilterType =
  (typeof HISTORY_FILTER_TYPE)[keyof typeof HISTORY_FILTER_TYPE];

export type HistoryTransactionType = Exclude<
  HistoryFilterType,
  typeof HISTORY_FILTER_TYPE.ALL
>;

export type HistoryDateBound =
  (typeof HISTORY_DATE_BOUND)[keyof typeof HISTORY_DATE_BOUND];

export type HistoryFilters = {
  scope: HistoryFilterScope;
  month: string;
  start: string;
  end: string;
  type: HistoryFilterType;
  tag: string | null;
  accountId: string | null;
};

export type HistoryTransactionsQuery = {
  start?: string;
  end?: string;
  type?: HistoryTransactionType;
  tag: string | null;
  accountId: string | null;
};

export type HistoryRankSelection = {
  from: string;
  to: string;
  tag: string | null;
  accountId: string;
};

export type HistoryRankNavigation = {
  kind: typeof HISTORY_RANK_NAVIGATION;
  filters: HistoryFilters;
};
