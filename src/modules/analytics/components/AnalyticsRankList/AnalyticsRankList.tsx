import { Text } from '@mantine/core';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { formatWalletAmount } from '@/helpers/currency/formatWalletAmount.ts';
import { WalletCurrency } from '@/helpers/currency/types.ts';
import { RANK_SIGN } from '@/modules/analytics/constants/rankSign.ts';
import { ANALYTICS_AMOUNT_PLACEHOLDER } from '@/modules/analytics/helpers/formatAnalyticsAmount.ts';
import { AnalyticsCategory } from '@/modules/analytics/types/analytics.ts';
import { AnalyticsRankItem } from '@/modules/analytics/types/analyticsBreakdown.ts';
import styles from './AnalyticsRankList.module.css';

type AnalyticsRankListProps = {
  category: AnalyticsCategory;
  currency: WalletCurrency | null;
  items: AnalyticsRankItem[];
  label: string;
  onSelect: (accountId: string) => void;
};

const AnalyticsRankList = ({
  category,
  currency,
  items,
  label,
  onSelect,
}: AnalyticsRankListProps) => {
  const { t } = useTranslation();

  if (items.length === 0) {
    return (
      <Text c='dimmed' className={styles.empty} size='sm'>
        {t('analytics.empty')}
      </Text>
    );
  }

  return (
    <ul aria-label={label} className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <button
            className={styles.card}
            type='button'
            onClick={() => onSelect(item.id)}
          >
            <Text className={styles.name} size='sm' span>
              {item.name}
            </Text>
            <span className={styles.figures}>
              <Text
                className={clsx(styles.amount, styles[category])}
                fw={600}
                size='sm'
                span
              >
                {currency
                  ? `${RANK_SIGN[category]} ${formatWalletAmount(item.amount, currency)}`
                  : ANALYTICS_AMOUNT_PLACEHOLDER}
              </Text>
              <Text c='dimmed' className={styles.percent} size='xs' span>
                {item.percent}
              </Text>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default AnalyticsRankList;
