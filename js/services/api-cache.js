import { API_TIMEOUT_MS, MAX_STALE_CACHE_MS } from '../config.js';

const CACHE_PREFIX = 'cuaderno-boreal-v1:';

/** Request cache shared for this page session, with sessionStorage persistence and request de-duplication. */
export function createApiCache({ fetchImpl = (...args) => fetch(...args), storage = () => globalThis.sessionStorage } = {}) {
    const memory = new Map();
    const inflight = new Map();

    async function fetchJson(key, url, ttlMs, options = {}) {
        const now = Date.now();
        let cached = memory.get(key) || null;
        if (!cached) {
            try {
                const stored = JSON.parse(storage()?.getItem(CACHE_PREFIX + key) || 'null');
                if (stored?.savedAt && Object.hasOwn(stored, 'data')) cached = stored;
            } catch (_) { /* Storage may be disabled or full. */ }
        }
        if (cached && now - cached.savedAt > MAX_STALE_CACHE_MS(ttlMs)) cached = null;
        if (cached && now - cached.savedAt < ttlMs) {
            memory.set(key, cached);
            return { data: cached.data, source: 'Caché', ageMs: now - cached.savedAt };
        }
        if (inflight.has(key)) return inflight.get(key);

        const request = (async () => {
            let timeoutId;
            try {
                const controller = new AbortController();
                timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
                const response = await fetchImpl(url, { ...options, signal: controller.signal });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                const record = { data, savedAt: Date.now() };
                memory.set(key, record);
                try { storage()?.setItem(CACHE_PREFIX + key, JSON.stringify(record)); } catch (_) { /* Keep memory cache. */ }
                return { data, source: 'En vivo', ageMs: 0 };
            } catch (error) {
                if (cached) {
                    memory.set(key, cached);
                    const ageMs = now - cached.savedAt;
                    return { data: cached.data, source: ageMs > ttlMs ? 'Caché desfasada' : 'Caché', ageMs, stale: ageMs > ttlMs };
                }
                throw error;
            } finally {
                clearTimeout(timeoutId);
                inflight.delete(key);
            }
        })();
        inflight.set(key, request);
        return request;
    }

    return { fetchJson, clear: () => memory.clear() };
}
