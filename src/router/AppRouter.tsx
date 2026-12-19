import { Navigate, Route, Routes } from 'react-router';
import AppLayout from '@/components/AppLayout/AppLayout.tsx';
import QueryPersistenceProvider from '@/components/QueryPersistenceProvider/QueryPersistenceProvider.tsx';
import RequireAuth from '@/components/RequireAuth/RequireAuth.tsx';
import { ROUTE } from '@/constants/router.ts';
import Analytics from '@/modules/analytics/Analytics.tsx';
import Budget from '@/modules/budget/Budget.tsx';
import History from '@/modules/history/History.tsx';
import Login from '@/modules/login/Login.tsx';
import Settings from '@/modules/settings/Settings.tsx';

const AppRouter = () => {
  return (
    <Routes>
      <Route path={ROUTE.LOGIN} element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<QueryPersistenceProvider />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTE.BUDGET} element={<Budget />} />
            <Route path={ROUTE.HISTORY} element={<History />} />
            <Route path={ROUTE.ANALYTICS} element={<Analytics />} />
            <Route path={ROUTE.SETTINGS} element={<Settings />} />
          </Route>
        </Route>
      </Route>
      <Route path='/' element={<Navigate to={ROUTE.BUDGET} replace />} />
      <Route path='/monetta' element={<Navigate to={ROUTE.BUDGET} replace />} />
      <Route
        path='/monetta/login'
        element={<Navigate to={ROUTE.LOGIN} replace />}
      />
      <Route
        path='/monetta/budget'
        element={<Navigate to={ROUTE.BUDGET} replace />}
      />
      <Route
        path='/monetta/history'
        element={<Navigate to={ROUTE.HISTORY} replace />}
      />
      <Route
        path='/monetta/analytics'
        element={<Navigate to={ROUTE.ANALYTICS} replace />}
      />
      <Route
        path='/monetta/settings'
        element={<Navigate to={ROUTE.SETTINGS} replace />}
      />
      <Route path='*' element={<Navigate to={ROUTE.BUDGET} replace />} />
    </Routes>
  );
};

export default AppRouter;
