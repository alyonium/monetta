import { QueryClient } from '@tanstack/react-query';
import { clearAuthCredentials } from '@/helpers/authStorage.ts';
import { QueryPersister } from '@/helpers/query/createQueryPersister.ts';

export const logout = async (
  queryClient: QueryClient,
  persister: QueryPersister,
): Promise<void> => {
  clearAuthCredentials();
  persister.close();
  await persister.removeClient();
  await queryClient.cancelQueries();
  queryClient.clear();
};
