// SWPC retiró los antiguos products/*-2-hour.json en abril de 2026.
// Los ficheros RTSW de reemplazo contienen las series recientes de 1 minuto.
const MAG_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json';
const PLASMA_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json';
const PROPAGATED_URL = 'https://services.swpc.noaa.gov/products/geospace/propagated-solar-wind-1-hour.json';
const OVATION_URL = 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json';

function parseTime(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const iso = value.trim().replace(' ', 'T');
    const normalized = /[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`;
    const time = new Date(normalized);
    return Number.isFinite(time.getTime()) ? time : null;
}

function numeric(value) {
    if (value == null || value === '' || String(value).toLowerCase() === 'null') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function tableRows(payload, fields) {
    if (!Array.isArray(payload) || !payload.length) return [];
    const header = Array.isArray(payload[0]) ? payload[0].map(String) : fields;
    const rows = Array.isArray(payload[0]) ? payload.slice(1) : payload;
    return rows.flatMap(row => {
        const get = key => Array.isArray(row) ? row[header.indexOf(key)] : row?.[key];
        const time = parseTime(get('time_tag'));
        const bz = numeric(get('bz_gsm'));
        const bt = numeric(get('bt'));
        const active = get('active');
        if (!time || (bz == null && bt == null) || active === false || active === 'false') return [];
        return [{ time, bz, bt }];
    }).sort((a, b) => a.time - b.time);
}

function plasmaRows(payload) {
    if (!Array.isArray(payload) || !payload.length) return [];
    const header = Array.isArray(payload[0]) ? payload[0].map(String) : ['time_tag', 'density', 'speed', 'temperature'];
    const rows = Array.isArray(payload[0]) ? payload.slice(1) : payload;
    return rows.flatMap(row => {
        const get = key => Array.isArray(row) ? row[header.indexOf(key)] : row?.[key];
        const time = parseTime(get('time_tag'));
        const speed = numeric(get('proton_speed') ?? get('speed'));
        const active = get('active');
        if (!time || speed == null || active === false || active === 'false') return [];
        return [{ time, speed, density: numeric(get('proton_density') ?? get('density')) }];
    }).sort((a, b) => a.time - b.time);
}

function propagatedRows(payload, now) {
    if (!Array.isArray(payload) || !payload.length) return [];
    const header = Array.isArray(payload[0]) ? payload[0].map(String) : [];
    const rows = Array.isArray(payload[0]) ? payload.slice(1) : payload;
    const get = (row, key) => Array.isArray(row) ? row[header.indexOf(key)] : row?.[key];
    const minTime = now;
    const maxTime = now + 60 * 60_000;
    return rows.flatMap(row => {
        const time = parseTime(get(row, 'propagated_time_tag') ?? get(row, 'forecast_time'));
        const bz = numeric(get(row, 'bz') ?? get(row, 'bz_gsm'));
        if (!time || bz == null || time.getTime() <= minTime || time.getTime() > maxTime) return [];
        return [{ time, bz }];
    }).sort((a, b) => a.time - b.time);
}

function getOvationProbability(payload, lat, lon) {
    const coordinates = payload?.coordinates;
    if (!Array.isArray(coordinates)) return null;
    const targetLon = ((lon % 360) + 360) % 360;
    let nearest = null;
    for (const point of coordinates) {
        if (!Array.isArray(point) || point.length < 3) continue;
        const pointLon = numeric(point[0]);
        const pointLat = numeric(point[1]);
        const probability = numeric(point[2]);
        if (pointLon == null || pointLat == null || probability == null) continue;
        const deltaLon = Math.min(Math.abs(pointLon - targetLon), 360 - Math.abs(pointLon - targetLon));
        const distance = (pointLat - lat) ** 2 + (deltaLon * Math.cos(lat * Math.PI / 180)) ** 2;
        if (!nearest || distance < nearest.distance) nearest = { distance, probability };
    }
    return nearest ? Math.max(0, Math.min(100, nearest.probability)) : null;
}

export function calculateNowcast({ magnetic, plasma, propagated, ovation, lat, lon, now = Date.now() }) {
    const validMag = tableRows(magnetic, ['time_tag', 'bx_gsm', 'by_gsm', 'bz_gsm', 'lon_gsm', 'lat_gsm', 'bt']);
    const validPlasma = plasmaRows(plasma);
    const bzSample = validMag.filter(sample => sample.bz != null).at(-1) || null;
    const btSample = validMag.filter(sample => sample.bt != null).at(-1) || null;
    const mag = bzSample || btSample ? { time: bzSample?.time || btSample?.time, bz: bzSample?.bz ?? null, bt: btSample?.bt ?? null } : null;
    const wind = validPlasma.at(-1) || null;
    const windowStart = now - 60 * 60_000;
    const history = validMag.filter(sample => sample.bz != null && sample.time.getTime() >= windowStart && sample.time.getTime() <= now);
    const predictions = propagatedRows(propagated, now);
    const recent = validMag.filter(sample => sample.bz != null && sample.time.getTime() >= now - 45 * 60_000 && sample.time.getTime() <= now);
    let negativeMinutes = 0;
    for (let index = recent.length - 1; index >= 0 && recent[index].bz < 0; index--) {
        const earlier = recent[index - 1];
        if (!earlier || earlier.bz >= 0) break;
        negativeMinutes += Math.max(0, Math.min(5, (recent[index].time - earlier.time) / 60_000));
    }
    const averageBz = recent.length ? recent.reduce((sum, sample) => sum + sample.bz, 0) / recent.length : null;
    const probability = getOvationProbability(ovation, lat, lon);
    const arrivalMinutes = wind?.speed > 0 ? Math.round(1_500_000 / (wind.speed * 60)) : null;
    const dynamicPressure = wind?.density != null && wind.speed > 0
        ? 1.6726e-6 * wind.density * wind.speed ** 2
        : null;
    const bzState = mag?.bz == null ? 'Sin dato'
        : mag.bz <= -5 ? 'Bz Sur fuerte · acoplamiento activo'
            : mag.bz < 0 ? 'Bz Sur · favorable para auroras'
                : mag.bz > 0 ? 'Bz Norte · acoplamiento débil' : 'Bz neutro';
    let level = 'low';
    if (mag && wind && probability != null && mag.bz <= -5 && wind.speed >= 500 && probability >= 40) level = 'high';
    else if (mag && wind && probability != null && mag.bz < 0 && wind.speed >= 400 && probability >= 15) level = 'moderate';
    return {
        magnetic: mag, wind, history, predictions, now, probability, arrivalMinutes, averageBz, dynamicPressure, bzState,
        negativeMinutes: Math.round(negativeMinutes), level,
        updatedAt: [bzSample?.time, btSample?.time, wind?.time].filter(Boolean).sort((a, b) => b - a)[0] || null
    };
}

export async function fetchNowcast(lat, lon, fetchImpl = fetch) {
    const request = async url => {
        const response = await fetchImpl(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
    };
    const [mag, plasma, propagated, ovation] = await Promise.allSettled([
        request(MAG_URL), request(PLASMA_URL), request(PROPAGATED_URL), request(OVATION_URL)
    ]);
    const data = calculateNowcast({
        magnetic: mag.status === 'fulfilled' ? mag.value : null,
        plasma: plasma.status === 'fulfilled' ? plasma.value : null,
        propagated: propagated.status === 'fulfilled' ? propagated.value : null,
        ovation: ovation.status === 'fulfilled' ? ovation.value : null,
        lat, lon
    });
    const results = [mag, plasma, propagated, ovation];
    const errors = results.flatMap((result, index) => {
        const source = ['magnetómetro', 'plasma', 'proyección NOAA', 'OVATION'][index];
        if (result.status === 'rejected') {
            const message = result.reason?.message || '';
            const reason = /^HTTP \d+/.test(message) ? message
                : result.reason instanceof TypeError || /failed to fetch|networkerror/i.test(message) ? 'fallo de red/CORS'
                    : message || 'error de consulta';
            return [`${source} (${reason})`];
        }
        const hasRows = index === 0 ? data.magnetic
            : index === 1 ? data.wind
                : index === 2 ? data.predictions.length > 0
                    : data.probability != null;
        return hasRows ? [] : [`${source} (sin lecturas válidas)`];
    });
    return { ...data, errors };
}
