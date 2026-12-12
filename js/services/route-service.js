import { CACHE_TTL } from '../config.js';

const roundedCoordinate = value => Number(value).toFixed(2);

/** Fetches all origin-to-dark-sky routes in one OSRM Table request. */
export async function fetchDarkSkyRouteTable(origin, destinations, fetchJson) {
    if (!origin || !Number.isFinite(origin.lat) || !Number.isFinite(origin.lon) || !destinations?.length) {
        throw new TypeError('Origen o destinos OSRM no válidos');
    }

    // Use the rounded origin in both the cache key and request so cached geometry matches its key.
    const lat = roundedCoordinate(origin.lat);
    const lon = roundedCoordinate(origin.lon);
    // Bump the route-set key when DARK_SKY_SPOTS changes so old 8-point tables are not reused.
    const cacheKey = `osrm:dark-sky-v2:${lat},${lon}`;
    const coordinates = [
        `${lon},${lat}`,
        ...destinations.map(point => `${point.lon},${point.lat}`)
    ].join(';');
    const params = new URLSearchParams({
        sources: '0',
        destinations: destinations.map((_, index) => String(index + 1)).join(';'),
        annotations: 'distance,duration'
    });
    const url = `https://router.project-osrm.org/table/v1/driving/${coordinates}?${params}`;
    const response = await fetchJson(cacheKey, url, CACHE_TTL.osrm);
    const table = response.data;

    if (table?.code !== 'Ok' || !Array.isArray(table.durations?.[0]) || !Array.isArray(table.distances?.[0])) {
        throw new Error(`Respuesta de tabla OSRM no válida: ${table?.code || 'sin código'}`);
    }

    const routes = destinations.map((destination, index) => {
        const durationSeconds = table.durations[0][index];
        const distanceMeters = table.distances[0][index];
        if (!Number.isFinite(durationSeconds) || !Number.isFinite(distanceMeters)) {
            return { destinationId: destination.id, durationMinutes: null, distanceKm: null };
        }
        return {
            destinationId: destination.id,
            durationMinutes: Math.max(1, Math.round(durationSeconds / 60)),
            distanceKm: Math.round(distanceMeters / 1000)
        };
    });

    return { routes, source: response.source, cacheKey };
}
