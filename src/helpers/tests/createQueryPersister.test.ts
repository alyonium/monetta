import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PersistedClient } from '@tanstack/react-query-persist-client';
import { del, set } from 'idb-keyval';
import { QUERY_CACHE_KEY } from '@/helpers/query/constants.ts';
import { createQueryPersister } from '@/helpers/query/createQueryPersister.ts';

vi.mock('idb-keyval', () => ({
  del: vi.fn(() => Promise.resolve()),
  get: vi.fn(() => Promise.resolve(undefined)),
  set: vi.fn(() => Promise.resolve()),
}));

const persistedClient: PersistedClient = {
  timestamp: 1,
  buster: '',
  clientState: {
    mutations: [],
    queries: [],
  },
};

describe('createQueryPersister', () => {
  beforeEach(() => {
    vi.mocked(set).mockReset();
    vi.mocked(del).mockReset();
    vi.mocked(set).mockResolvedValue(undefined);
    vi.mocked(del).mockResolvedValue(undefined);
  });

  it('does not write after close', async () => {
    const persister = createQueryPersister();

    persister.close();
    await persister.persistClient(persistedClient);

    expect(set).not.toHaveBeenCalled();
  });

  it('deletes the snapshot on removeClient and writes again', async () => {
    const persister = createQueryPersister();

    await persister.removeClient();
    await persister.persistClient(persistedClient);

    expect(del).toHaveBeenCalledWith(QUERY_CACHE_KEY);
    expect(set).toHaveBeenCalledWith(QUERY_CACHE_KEY, persistedClient);
  });

  it('writes from a new persister after another one is closed', async () => {
    const closed = createQueryPersister();
    closed.close();
    vi.mocked(set).mockClear();

    await createQueryPersister().persistClient(persistedClient);

    expect(set).toHaveBeenCalledWith(QUERY_CACHE_KEY, persistedClient);
  });

  it('deletes a write that finishes after close', async () => {
    const persister = createQueryPersister();
    let finishWrite = () => {};
    vi.mocked(set).mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishWrite = resolve;
        }),
    );

    const writing = persister.persistClient(persistedClient);
    persister.close();
    finishWrite();
    await writing;

    expect(set).toHaveBeenCalledWith(QUERY_CACHE_KEY, persistedClient);
    expect(del).toHaveBeenCalledTimes(1);
    expect(del).toHaveBeenCalledWith(QUERY_CACHE_KEY);
  });
});
