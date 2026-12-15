import { del, get, set } from 'idb-keyval';
import {
  PersistedClient,
  Persister,
} from '@tanstack/react-query-persist-client';
import { QUERY_CACHE_KEY } from '@/helpers/query/constants.ts';

export type QueryPersister = Persister & {
  close: () => void;
};

export const createQueryPersister = (): QueryPersister => {
  let closed = false;

  return {
    close: () => {
      closed = true;
    },
    persistClient: async (client: PersistedClient) => {
      if (closed) {
        return;
      }

      await set(QUERY_CACHE_KEY, client);

      if (closed) {
        await del(QUERY_CACHE_KEY);
      }
    },
    restoreClient: async () => {
      return await get<PersistedClient>(QUERY_CACHE_KEY);
    },
    removeClient: async () => {
      await del(QUERY_CACHE_KEY);
    },
  };
};
