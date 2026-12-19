import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { filterAccountTransactions } from '@/modules/budget/helpers/transactions/filterAccountTransactions.ts';
import {
  ACCOUNT_TRANSACTION_ORDER,
  type AccountTransactionOrder,
  groupAccountTransactions,
} from '@/modules/budget/helpers/transactions/groupAccountTransactions.ts';
import { historyFilterCount } from '@/modules/history/helpers/historyFilters.ts';
import {
  historyListView,
  isHistoryListAtBottom,
} from '@/modules/history/helpers/historyList.ts';
import { useHistoryTransactions } from '@/modules/history/hooks/useHistoryTransactions.ts';
import { HistoryFilters } from '@/modules/history/types/historyFilters.ts';

export const useHistoryList = (initialFilters: HistoryFilters) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [order, setOrder] = useState<AccountTransactionOrder>(
    ACCOUNT_TRANSACTION_ORDER.DESC,
  );
  const scrollRoot = useRef<HTMLDivElement>(null);

  const {
    data,
    items,
    isLoading,
    isError,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
  } = useHistoryTransactions(filters);

  const pageCount = data?.pages.length ?? 0;

  const groups = groupAccountTransactions(
    filterAccountTransactions(items, search),
    order,
  );

  const toggleOrder = () => {
    setOrder((current) =>
      current === ACCOUNT_TRANSACTION_ORDER.DESC
        ? ACCOUNT_TRANSACTION_ORDER.ASC
        : ACCOUNT_TRANSACTION_ORDER.DESC,
    );

    if (scrollRoot.current) {
      scrollRoot.current.scrollTop = 0;
    }
  };

  const view = historyListView({
    hasPages: data !== undefined,
    isLoading,
    isError,
    matchCount: groups.length,
    hasNextPage: hasNextPage,
    nextPageFailed: isFetchNextPageError,
    order,
  });

  const loadNextPage = useCallback(() => {
    const root = scrollRoot.current;
    const loadAllRemaining = order === ACCOUNT_TRANSACTION_ORDER.ASC;

    if (
      !hasNextPage ||
      isFetchingNextPage ||
      isFetchNextPageError ||
      (!loadAllRemaining && (!root || !isHistoryListAtBottom(root)))
    ) {
      return;
    }

    void fetchNextPage({ cancelRefetch: false });
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchNextPageError,
    isFetchingNextPage,
    order,
  ]);

  useEffect(() => {
    loadNextPage();
  }, [loadNextPage, pageCount, search, groups.length, order]);

  return {
    filterCount: historyFilterCount(filters),
    filters,
    groups,
    loadNextPage,
    loadingNextPage: isFetchingNextPage || view.keepPaging,
    nextPageFailed: isFetchNextPageError,
    order,
    scrollRoot,
    search,
    setFilters,
    setSearch,
    pending: view.statusKey === 'history.loading',
    showList: view.showList,
    statusLabel: t(view.statusKey),
    toggleOrder,
  };
};
