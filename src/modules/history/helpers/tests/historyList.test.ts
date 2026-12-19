import { describe, expect, it } from 'vitest';
import { ACCOUNT_TRANSACTION_ORDER } from '@/modules/budget/helpers/transactions/groupAccountTransactions.ts';
import {
  historyListView,
  isHistoryListAtBottom,
} from '@/modules/history/helpers/historyList.ts';

const view = (extra: Partial<Parameters<typeof historyListView>[0]> = {}) =>
  historyListView({
    hasPages: true,
    isLoading: false,
    isError: false,
    matchCount: 0,
    hasNextPage: false,
    nextPageFailed: false,
    order: ACCOUNT_TRANSACTION_ORDER.DESC,
    ...extra,
  });

const listRoot = (
  scrollHeight: number,
  scrollTop: number,
  clientHeight: number,
): HTMLElement =>
  ({
    scrollHeight,
    scrollTop,
    clientHeight,
  }) as HTMLElement;

describe('historyListView', () => {
  it('keeps the first load and the first-page error as status text', () => {
    expect(view({ hasPages: false, isLoading: true }).statusKey).toBe(
      'history.loading',
    );
    expect(view({ hasPages: false, isError: true })).toEqual({
      showList: false,
      keepPaging: false,
      statusKey: 'history.loadFailed',
    });
  });

  it('shows loaded matches', () => {
    expect(view({ matchCount: 2 })).toEqual({
      showList: true,
      keepPaging: false,
      statusKey: 'history.empty',
    });
  });

  it('shows the newest page while later pages are still unloaded', () => {
    expect(view({ matchCount: 4, hasNextPage: true })).toEqual({
      showList: true,
      keepPaging: false,
      statusKey: 'history.empty',
    });
  });

  it('keeps paging when the filter is empty and another page exists', () => {
    expect(view({ hasNextPage: true })).toEqual({
      showList: true,
      keepPaging: true,
      statusKey: 'history.empty',
    });
  });

  it('hides oldest-first results until every page is loaded', () => {
    expect(
      view({
        matchCount: 4,
        hasNextPage: true,
        order: ACCOUNT_TRANSACTION_ORDER.ASC,
      }),
    ).toEqual({
      showList: false,
      keepPaging: true,
      statusKey: 'history.loading',
    });
  });

  it('shows the empty copy when every loaded page has no match and paging is done', () => {
    expect(view()).toEqual({
      showList: false,
      keepPaging: false,
      statusKey: 'history.empty',
    });
  });

  it('keeps the list visible when the next page failed', () => {
    expect(view({ hasNextPage: true, nextPageFailed: true })).toEqual({
      showList: true,
      keepPaging: false,
      statusKey: 'history.empty',
    });
  });
});

describe('isHistoryListAtBottom', () => {
  it('is true when the remaining distance is within the load threshold', () => {
    expect(isHistoryListAtBottom(listRoot(400, 200, 200))).toBe(true);
    expect(isHistoryListAtBottom(listRoot(400, 80, 200))).toBe(true);
  });

  it('is false when more than the load threshold remains below the viewport', () => {
    expect(isHistoryListAtBottom(listRoot(400, 79, 200))).toBe(false);
  });
});
