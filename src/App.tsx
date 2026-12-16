import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@mantine/charts/styles.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';

import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { useTranslation } from 'react-i18next';
import { HashRouter } from 'react-router';
import { isAppLanguage } from '@/i18n/language.ts';
import AppRouter from '@/router/AppRouter.tsx';

function App() {
  const { i18n } = useTranslation();
  const locale = isAppLanguage(i18n.language) ? i18n.language : 'en';

  return (
    <MantineProvider
      defaultColorScheme='dark'
      theme={{
        primaryColor: 'indigo',
        fontFamily: 'Roboto',
      }}
    >
      <DatesProvider settings={{ locale }}>
        <HashRouter>
          <AppRouter />
        </HashRouter>
      </DatesProvider>
    </MantineProvider>
  );
}

export default App;
