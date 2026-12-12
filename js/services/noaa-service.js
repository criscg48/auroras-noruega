import { CACHE_TTL, WEATHER_THRESHOLDS } from '../config.js';
import { normalizeNoaaRows, latestNoaaSample, parseTimestamp } from '../engine/weather-core.js';

export function parseKpForecast(data) {
    if (!Array.isArray(data)) return [];
    const rows = Array.isArray(data[0]) ? data.slice(1) : data;
    return rows.flatMap(row => {
        const timeTag = Array.isArray(row) ? row[0] : row?.time_tag;
        const rawKp = Array.isArray(row) ? row[1] : row?.kp;
        const status = Array.isArray(row) ? row[2] : row?.observed;
        if (typeof timeTag !== 'string') return [];
        const time = parseTimestamp(timeTag);
        const kp = Number.parseFloat(rawKp);
        return Number.isFinite(time.getTime()) && Number.isFinite(kp) && kp >= WEATHER_THRESHOLDS.kpMin && kp <= WEATHER_THRESHOLDS.kpMax
            ? [{ time, kp, status: typeof status === 'string' ? status.toLowerCase() : status === true ? 'observed' : 'unknown' }]
            : [];
    });
}

export async function fetchNoaaSpaceWeather(fetchJson, now = Date.now()) {
    const sources = [
        ['kp', 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json', CACHE_TTL.noaaKp],
        ['mag', 'https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json', CACHE_TTL.noaaRtsw],
        ['wind', 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json', CACHE_TTL.noaaRtsw]
    ];
    const settled = await Promise.allSettled(sources.map(([key, url, ttl]) => fetchJson(`noaa:${key}`, url, ttl)));
    const response = settled.map(item => item.status === 'fulfilled' ? item.value : null);
    const available = response.filter(Boolean);
    const source = available.length === 3 && available.every(item => item.source === 'En vivo') ? 'En vivo'
        : available.some(item => item.source === 'Caché desfasada') ? 'Caché desfasada'
            : available.length === 3 ? 'Caché' : available.length ? 'Parcial' : 'No disponible';
    const patch = {};
    const forecast = response[0] ? parseKpForecast(response[0].data) : [];
    if (forecast.length) {
        const latestObserved = forecast.filter(item => item.time.getTime() <= now && item.status !== 'predicted')
            .reduce((latest, item) => !latest || item.time > latest.time ? item : latest, null);
        const closest = forecast.reduce((best, item) => Math.abs(item.time - now) < Math.abs(best.time - now) ? item : best, forecast[0]);
        const current = latestObserved || closest;
        const next24h = forecast.filter(item => item.time.getTime() >= now - 3 * 3600000 && item.time.getTime() <= now + 24 * 3600000);
        patch.kpForecast = forecast;
        patch.currentKp = Number(current.kp.toFixed(1));
        patch.currentKpTime = current.time;
        patch.currentKpStatus = current.status;
        patch.maxKp24h = Number((next24h.length ? Math.max(...next24h.map(item => item.kp)) : current.kp).toFixed(1));
    } else if (response[0]) {
        patch.kpForecast = [];
        patch.currentKpStatus = 'fallback';
    }
    if (response[1]) {
        const rows = normalizeNoaaRows(response[1].data, ['time_tag','bx_gsm','by_gsm','bz_gsm','lon_gsm','lat_gsm','bt']);
        const sample = latestNoaaSample(rows, 'mag', now)?.row;
        if (sample) {
            const bz = Number(sample.bz_gsm ?? sample[3]);
            const bt = Number(sample.bt ?? sample[6]);
            patch.bz = Number(bz.toFixed(1));
            patch.bt = Number.isFinite(bt) ? Number(bt.toFixed(1)) : Number(Math.abs(bz * 1.2).toFixed(1));
            patch.magTime = parseTimestamp(sample.time_tag ?? sample[0]);
        }
    }
    if (response[2]) {
        const rows = normalizeNoaaRows(response[2].data, ['time_tag','proton_density','proton_speed','proton_temperature']);
        const sample = latestNoaaSample(rows, 'wind', now)?.row;
        if (sample) {
            const speed = Number(sample.proton_speed ?? sample[2]);
            const densityRaw = sample.proton_density ?? sample[1];
            const density = densityRaw == null ? NaN : Number(densityRaw);
            patch.windSpeed = Math.round(speed);
            patch.density = Number.isFinite(density) ? Number(density.toFixed(1)) : null;
            patch.windTime = parseTimestamp(sample.time_tag ?? sample[0]);
        }
    }
    return { patch, source };
}
