import { CACHE_TTL } from '../config.js';
import { parseVegvesenMessages } from '../engine/weather-core.js';

export async function fetchVegvesenAdvisories(fetchJson) {
    const url = 'https://traffic-info.atlas.vegvesen.no/traffic-information/messages?sort=priorityScore&messageState=active_now&messageState=active_later&lang=no&include=geometry';
    const response = await fetchJson('vegvesen:messages', url, CACHE_TTL.vegvesen, {
        headers: { Accept: 'application/vnd.svv.v2+json; charset=utf-8', 'x-system-id': 'vvtraf' }
    });
    const payload = response.data;
    if (!Array.isArray(payload?.trafficMessages)) throw new Error('Formato de respuesta de Vegvesen no reconocido');
    const items = parseVegvesenMessages(payload.trafficMessages).map(item => ({
        id: item.message?.id || `veg-live-${item.index}`,
        corridor: item.title,
        isTunnel: item.isTunnel,
        tunnelName: item.title,
        lat: item.lat,
        lon: item.lon,
        coordinates: item.coordinates,
        severity: item.severity,
        roadState: item.roadState,
        rawNo: item.text,
        isClosed: item.isClosed
    }));
    return { items, source: response.source };
}
