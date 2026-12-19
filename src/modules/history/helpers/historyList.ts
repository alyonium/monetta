import {
  ACCOUNT_TRANSACTION_ORDER,
  type AccountTransactionOrder,
} from '@/modules/budget/helpers/transactions/groupAccountTransactions.ts';

const HISTORY_LIST_BOTTOM_DISTANCE = 120;

export const isHistoryListAtBottom = (root: HTMLElement): boolean =>
  root.scrollHeight - root.scrollTop - root.clientHeight <=
  HISTORY_LIST_BOTTOM_DISTANCE;

type HistoryStatusKey =
  'history.loading' | 'history.loadFailed' | 'history.empty';

export const historyStatusKey = (
  hasPages: boolean,
  isLoading: boolean,
  isError: boolean,
): HistoryStatusKey => {
  if (!hasPages && isLoading) {
    return 'history.loading';
  }

  if (!hasPages && isError) {
    return 'history.loadFailed';
  }

  return 'history.empty';
};

type HistoryListViewInput = {
  hasPages: boolean;
  isLoading: boolean;
  isError: boolean;
  matchCount: number;
  hasNextPage: boolean;
  nextPageFailed: boolean;
  order: AccountTransactionOrder;
};

export type HistoryListView = {
  showList: boolean;
  keepPaging: boolean;
  statusKey: HistoryStatusKey;
};

export const historyListView = ({
  hasPages,
  isLoading,
  isError,
  matchCount,
  hasNextPage,
  nextPageFailed,
  order,
}: HistoryListViewInput): HistoryListView => {
  const pagesRemain = hasNextPage && !nextPageFailed;
  const waitingForOldestFirst =
    order === ACCOUNT_TRANSACTION_ORDER.ASC && pagesRemain;
  const waitingForMatch = matchCount === 0 && pagesRemain;
  const showList =
    hasPages &&
    !waitingForOldestFirst &&
    (matchCount > 0 || hasNextPage || nextPageFailed);

  return {
    showList,
    keepPaging: hasPages && (waitingForOldestFirst || waitingForMatch),
    statusKey: waitingForOldestFirst
      ? 'history.loading'
      : historyStatusKey(hasPages, isLoading, isError),
  };
};
