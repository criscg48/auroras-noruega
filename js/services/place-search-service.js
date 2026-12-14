const PLACE_SEARCH_URL = 'https://api.kartverket.no/stedsnavn/v1/navn';

/** Search Kartverket's Norwegian place-name register and return geographic coordinates in EPSG:4258. */
export async function searchNorwegianPlaces(query, { signal, fetchImpl = fetch } = {}) {
    const params = new URLSearchParams({
        sok: query.trim(),
        fuzzy: 'true',
        utkoordsys: '4258',
        treffPerSide: '10',
        side: '1'
    });
    const response = await fetchImpl(`${PLACE_SEARCH_URL}?${params}`, { signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const unique = new Map();
    for (const entry of payload?.navn || []) {
        const point = entry.representasjonspunkt;
        const lat = Number(point?.nord);
        const lon = Number(point?.ost);
        const name = entry.stedsnavn?.find(item => item.navnestatus === 'Hovednavn')?.['skrivemåte']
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
