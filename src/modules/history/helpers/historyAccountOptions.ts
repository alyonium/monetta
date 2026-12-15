import { ACCOUNT_TYPE } from '@/modules/budget/constants/account.ts';
import { toAccountSelectData } from '@/modules/budget/helpers/account/toAccountSelectData.ts';
import { BudgetAccountsByBlock } from '@/modules/budget/types/budgetAccount.ts';

export const toHistoryAccountOptions = (
  accounts: BudgetAccountsByBlock | undefined,
) => {
  if (accounts === undefined) {
    return [];
  }

  return toAccountSelectData([
    ...accounts[ACCOUNT_TYPE.INCOME],
    ...accounts[ACCOUNT_TYPE.EXPENSE],
  ]);
};
