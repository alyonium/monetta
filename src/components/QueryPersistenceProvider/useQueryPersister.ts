import { createContext, useContext } from 'react';
import { QueryPersister } from '@/helpers/query/createQueryPersister.ts';

export const QueryPersisterContext = createContext<QueryPersister | null>(null);

export const useQueryPersister = (): QueryPersister => {
  const persister = useContext(QueryPersisterContext);

  if (!persister) {
    throw new Error('Query persister is unavailable');
  }

  return persister;
};
