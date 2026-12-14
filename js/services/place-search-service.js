const PLACE_SEARCH_URL = 'https://api.kartverket.no/stedsnavn/v1/navn';
const PLACE_SEARCH_PROXY_URL = 'https://ws.geonorge.no/stedsnavn/v1/navn';

/** Search Kartverket's Norwegian place-name register and return geographic coordinates in EPSG:4258. */
export async function searchNorwegianPlaces(query, { signal, fetchImpl = fetch } = {}) {
    const params = new URLSearchParams({
        sok: `${query.trim()}*`,
        fuzzy: 'false',
        utkoordsys: '4258',
        treffPerSide: '10',
        side: '1'
    });
    const options = { signal, headers: { Accept: 'application/json' } };
    let response;
    let lastError;
    for (const endpoint of [PLACE_SEARCH_URL, PLACE_SEARCH_PROXY_URL]) {
        try {
            response = await fetchImpl(`${endpoint}?${params}`, options);
            if (response.ok) break;
            lastError = new Error(`HTTP ${response.status}`);
        } catch (error) {
            if (error.name === 'AbortError') throw error;
            lastError = error;
        }
    }
    if (!response?.ok) throw lastError || new Error('No se pudo consultar el servicio de nombres');
    const payload = await response.json();
    const unique = new Map();
    for (const entry of payload?.navn || []) {
        const point = entry.representasjonspunkt;
        const lat = Number(point?.nord);
        const lon = Number(point?.['øst'] ?? point?.ost ?? point?.east);
        // /navn returns Skrivemate records with the name directly on each entry.
        // Keep the nested form as a defensive fallback for compatible proxy responses.
        const name = entry['skrivemåte']
            || entry.stedsnavn?.find(item => item.navnestatus === 'Hovednavn')?.['skrivemåte']
            || entry.stedsnavn?.[0]?.['skrivemåte'];
        if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const municipality = entry.kommuner?.[0]?.kommunenavn || '';
        const county = entry.fylker?.[0]?.fylkesnavn || '';
        const key = entry.stedsnummer ?? `${name.toLocaleLowerCase('no')}|${lat.toFixed(5)}|${lon.toFixed(5)}`;
        if (!unique.has(key)) unique.set(key, {
            id: `kartverket-${key}`,
            name,
            municipality,
            county,
            type: entry.navneobjekttype || 'Sted',
            lat,
            lon
        });
    }
    return [...unique.values()];
}
