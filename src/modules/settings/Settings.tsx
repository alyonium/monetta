import { Button } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useQueryPersister } from '@/components/QueryPersistenceProvider/useQueryPersister.ts';
import { ROUTE } from '@/constants/router.ts';
import { logout } from '@/modules/settings/helpers/logout.ts';
import styles from './Settings.module.css';

const Settings = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const persister = useQueryPersister();

  const handleLogOut = () => {
    void logout(queryClient, persister).finally(() => {
      navigate(ROUTE.LOGIN, { replace: true });
    });
  };

  return (
    <div className={styles.page}>
      <Button fullWidth type='button' onClick={handleLogOut}>
        {t('settings.logOut')}
      </Button>
    </div>
  );
};

export default Settings;
