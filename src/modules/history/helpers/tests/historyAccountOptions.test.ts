import { describe, expect, it } from 'vitest';
import { ACCOUNT_TYPE } from '@/modules/budget/constants/account.ts';
import { createBudgetAccount } from '@/modules/budget/helpers/account/tests/testHelpers.ts';
import { BudgetAccountsByBlock } from '@/modules/budget/types/budgetAccount.ts';
import { toHistoryAccountOptions } from '@/modules/history/helpers/historyAccountOptions.ts';

const accounts = (
  extra: Partial<BudgetAccountsByBlock> = {},
): BudgetAccountsByBlock => ({
  [ACCOUNT_TYPE.INCOME]: [],
  [ACCOUNT_TYPE.CURRENT]: [],
  [ACCOUNT_TYPE.EXPENSE]: [],
  ...extra,
});

describe('toHistoryAccountOptions', () => {
  it('lists income, then expense including debt, and leaves current out', () => {
    expect(
      toHistoryAccountOptions(
        accounts({
          [ACCOUNT_TYPE.INCOME]: [
            createBudgetAccount({
              id: '1',
              name: 'Salary',
              type: ACCOUNT_TYPE.INCOME,
            }),
          ],
          [ACCOUNT_TYPE.CURRENT]: [
            createBudgetAccount({
              id: '2',
              name: 'Wallet',
              type: ACCOUNT_TYPE.CURRENT,
            }),
          ],
          [ACCOUNT_TYPE.EXPENSE]: [
            createBudgetAccount({
              id: '3',
              name: 'Groceries',
              type: ACCOUNT_TYPE.EXPENSE,
            }),
            createBudgetAccount({
              id: '4',
              name: 'Credit card',
              type: ACCOUNT_TYPE.EXPENSE,
              isDebt: true,
            }),
          ],
        }),
      ),
    ).toEqual([
      { value: '1', label: 'Salary' },
      { value: '3', label: 'Groceries' },
      { value: '4', label: 'Credit card' },
    ]);
  });

  it('returns an empty list when there are no accounts', () => {
    expect(toHistoryAccountOptions(undefined)).toEqual([]);
    expect(toHistoryAccountOptions(accounts())).toEqual([]);
  });
});