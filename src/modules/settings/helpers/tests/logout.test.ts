import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { del } from 'idb-keyval';
import {
  hasAuthCredentials,
  setAccessToken,
  setBackendUrl,
} from '@/helpers/authStorage.ts';
import { QUERY_CACHE_KEY } from '@/helpers/query/constants.ts';
import { createQueryPersister } from '@/helpers/query/createQueryPersister.ts';
import { stubLocalStorage } from '@/helpers/tests/stubLocalStorage.ts';
import { logout } from '@/modules/settings/helpers/logout.ts';

vi.mock('idb-keyval', () => ({
  del: vi.fn(() => Promise.resolve()),
  get: vi.fn(() => Promise.resolve(undefined)),
  set: vi.fn(() => Promise.resolve()),
}));

describe('logout', () => {
  beforeEach(() => {
    stubLocalStorage();
    vi.mocked(del).mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('clears credentials and the query cache through the passed persister', async () => {
    setAccessToken('pat-123');
    setBackendUrl('https://x.com');
    const queryClient = new QueryClient();
    queryClient.setQueryData(['budget', 'accounts'], { ok: true });
    const persister = createQueryPersister();
    const events: string[] = [];
    const close = persister.close.bind(persister);
    const removeClient = persister.removeClient.bind(persister);
    const clear = queryClient.clear.bind(queryClient);
    vi.spyOn(persister, 'close').mockImplementation(() => {
      events.push('close');
      expect(hasAuthCredentials()).toBe(false);
      close();
    });
    vi.spyOn(persister, 'removeClient').mockImplementation(async () => {
      events.push('remove');
      await removeClient();
    });
    vi.spyOn(queryClient, 'clear').mockImplementation(() => {
      events.push('clear');
      clear();
    });

    await logout(queryClient, persister);

    expect(hasAuthCredentials()).toBe(false);
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(events).toEqual(['close', 'remove', 'clear']);
    expect(del).toHaveBeenCalledWith(QUERY_CACHE_KEY);
  });
});
