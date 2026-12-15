import {
  listTransaction,
  listTransactionByAccount,
  listTransactionByTag,
} from '@/api/sdk.gen.ts';
import { TransactionTypeProperty } from '@/api/types.gen.ts';
import { toAccountTransactions } from '@/modules/budget/helpers/transactions/toAccountTransactions.ts';
import { AccountTransaction } from '@/modules/budget/types/accountTransaction.ts';
import {
  HISTORY_TRANSACTIONS_MISSING_ERROR,
  HISTORY_TRANSACTIONS_PAGE_LIMIT,
} from '@/modules/history/constants/queries.ts';
import {
  HistoryTransactionType,
  HistoryTransactionsQuery,
} from '@/modules/history/types/historyFilters.ts';

export type HistoryTransactionsPage = {
  items: AccountTransaction[];
  page: number;
  totalPages: number;
};

const HISTORY_ACCOUNT_TRANSACTION_TYPE: Record<
  HistoryTransactionType,
  TransactionTypeProperty
> = {
  deposit: 'deposit',
  withdrawal: 'withdrawal',
  transfer: 'transfer',
  reconciliation: 'reconciliation',
  opening_balance: 'opening balance',
};

const transactionsForAccountPage = (
  items: AccountTransaction[],
  filter: Pick<HistoryTransactionsQuery, 'type' | 'tag'>,
): AccountTransaction[] =>
  items.filter(
    (item) =>
      (filter.type === undefined ||
        item.type === HISTORY_ACCOUNT_TRANSACTION_TYPE[filter.type]) &&
      (filter.tag === null || item.tags.includes(filter.tag)),
  );

export const fetchHistoryTransactionsPage = async (
  page: number,
  query: HistoryTransactionsQuery,
): Promise<HistoryTransactionsPage> => {
  const { tag, accountId, ...filters } = query;
  const listQuery = {
    page,
    limit: HISTORY_TRANSACTIONS_PAGE_LIMIT,
    ...filters,
  };
  let result;

  try {
    if (accountId !== null) {
      result = await listTransactionByAccount({
        path: { id: accountId },
        query: listQuery,
      });
    } else {
      result =
        tag === null
          ? await listTransaction({ query: listQuery })
          : await listTransactionByTag({
              path: { tag },
              query: listQuery,
            });
    }
  } catch (error: unknown) {
    throw error instanceof Error
      ? error
      : new Error(HISTORY_TRANSACTIONS_MISSING_ERROR);
  }

  const payload = result.data;
  const pageItems = payload?.data;

  if (!payload || !pageItems) {
    throw new Error(HISTORY_TRANSACTIONS_MISSING_ERROR);
  }

  const items = toAccountTransactions(pageItems);

  return {
    items:
      accountId === null
        ? items
        : transactionsForAccountPage(items, { type: filters.type, tag }),
    page,
    totalPages: payload.meta?.pagination?.total_pages ?? page,
  };
};
