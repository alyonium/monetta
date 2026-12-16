import { Button, Select } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useQueryPersister } from '@/components/QueryPersistenceProvider/useQueryPersister.ts';
import { ROUTE } from '@/constants/router.ts';
import { changeAppLanguage } from '@/i18n/index.ts';
import { isAppLanguage } from '@/i18n/language.ts';
import { logout } from '@/modules/settings/helpers/logout.ts';
import styles from './Settings.module.css';

const LANGUAGE_LABEL_KEY = {
  en: 'settings.languages.en',
  ru: 'settings.languages.ru',
} as const;

const LANGUAGE_OPTIONS = [
  { value: 'en', labelKey: LANGUAGE_LABEL_KEY.en },
  { value: 'ru', labelKey: LANGUAGE_LABEL_KEY.ru },
] as const;

const Settings = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const persister = useQueryPersister();
  const language = isAppLanguage(i18n.language) ? i18n.language : 'en';

  const handleLogOut = () => {
    void logout(queryClient, persister).finally(() => {
      navigate(ROUTE.LOGIN, { replace: true });
    });
  };

  return (
    <div className={styles.page}>
      <Select
        allowDeselect={false}
        className={styles.language}
        data={LANGUAGE_OPTIONS.map((option) => ({
          value: option.value,
          label: t(option.labelKey),
        }))}
        label={t('settings.language')}
        value={language}
        onChange={(value) => {
          if (isAppLanguage(value)) {
            changeAppLanguage(value);
          }
        }}
      />

      <Button fullWidth type='button' onClick={handleLogOut}>
        {t('settings.logOut')}
      </Button>
    </div>
  );
};

export default Settings;
