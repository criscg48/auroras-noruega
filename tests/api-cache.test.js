import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiCache } from '../js/services/api-cache.js';

class MemoryStorage {
    values = new Map();
    getItem(key) { return this.values.get(key) ?? null; }
    setItem(key, value) { this.values.set(key, value); }
}

test('API cache deduplicates concurrent requests and serves fresh entries', async () => {
    let requests = 0;
    const cache = createApiCache({
        storage: () => new MemoryStorage(),
        fetchImpl: async () => {
            requests += 1;
            await new Promise(resolve => setTimeout(resolve, 5));
            return { ok: true, json: async () => ({ value: requests }) };
        }
    });
    const [a, b] = await Promise.all([
        cache.fetchJson('same', '/resource', 1000),
        cache.fetchJson('same', '/resource', 1000)
    ]);
    assert.equal(requests, 1);
    assert.deepEqual(a.data, b.data);
    assert.equal((await cache.fetchJson('same', '/resource', 1000)).source, 'Caché');
    assert.equal(requests, 1);
});

test('API cache falls back to stale data when refresh fails', async () => {
    let fail = false;
    const storage = new MemoryStorage();
    const cache = createApiCache({
        storage: () => storage,
        fetchImpl: async () => {
            if (fail) throw new Error('offline');
            return { ok: true, json: async () => ({ saved: true }) };
        }
    });
    await cache.fetchJson('saved', '/resource', 1);
    await new Promise(resolve => setTimeout(resolve, 5));
    fail = true;
    const response = await cache.fetchJson('saved', '/resource', 1);
    assert.deepEqual(response.data, { saved: true });
    assert.equal(response.source, 'Caché desfasada');
});
