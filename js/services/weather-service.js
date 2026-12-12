import { CACHE_TTL } from '../config.js';
import { normalizeCloudLayers, getSolarState } from '../engine/weather-core.js';

export async function fetchMetNorwaySeries(spot, fetchJson) {
    const url = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${spot.lat.toFixed(4)}&lon=${spot.lon.toFixed(4)}`;
    // Browser code cannot set User-Agent. Use a server proxy with an identifying User-Agent if required.
    const response = await fetchJson(`met:${spot.id}`, url, CACHE_TTL.metNorway, { headers: { Accept: 'application/json' } });
    const timeseries = response.data?.properties?.timeseries;
    if (!Array.isArray(timeseries) || !timeseries.length) throw new Error('MET Norway timeseries empty');
    const numberOr = (value, fallback) => value == null || value === '' || !Number.isFinite(Number(value)) ? fallback : Number(value);
    const series = timeseries.slice(0, 72).flatMap(entry => {
        const dateObj = new Date(entry.time);
        if (!Number.isFinite(dateObj.getTime())) return [];
        const details = entry.data?.instant?.details || {};
        const next1h = entry.data?.next_1_hours?.details || {};
        const next6h = entry.data?.next_6_hours?.details || {};
        const cloud = normalizeCloudLayers({ cloudTotal: details.cloud_area_fraction,
            cloudLow: details.cloud_area_fraction_low, cloudMid: details.cloud_area_fraction_medium,
            cloudHigh: details.cloud_area_fraction_high });
        return [{ dateObj, ...cloud,
            temp: Number(numberOr(details.air_temperature, -2).toFixed(1)),
            windSpeed: Number(numberOr(details.wind_speed, 4).toFixed(1)),
            precip: Number(numberOr(next1h.precipitation_amount ?? next6h.precipitation_amount, 0).toFixed(1)),
            solar: getSolarState(dateObj, spot.lat, spot.lon) }];
    });
    return { series, source: response.source };
}

export async function fetchOpenMeteoSeries(spot, fetchJson) {
    const params = new URLSearchParams({
        latitude: spot.lat.toFixed(4), longitude: spot.lon.toFixed(4),
        hourly: 'cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,wind_speed_10m,precipitation',
        timezone: 'UTC', forecast_days: '3'
    });
    const url = `https://api.open-meteo.com/v1/forecast?${params}`;
    const response = await fetchJson(`ecmwf:${spot.id}`, url, CACHE_TTL.openMeteo);
    const hourly = response.data?.hourly;
    if (!Array.isArray(hourly?.time)) throw new Error('Open-Meteo hourly missing');
    const series = hourly.time.slice(0, 72).flatMap((hour, index) => {
        const dateObj = new Date(`${hour}Z`);
        if (!Number.isFinite(dateObj.getTime())) return [];
        const cloud = normalizeCloudLayers({ cloudTotal: hourly.cloud_cover?.[index],
            cloudLow: hourly.cloud_cover_low?.[index], cloudMid: hourly.cloud_cover_mid?.[index],
            cloudHigh: hourly.cloud_cover_high?.[index] });
        const numberAt = (array, fallback) => array?.[index] != null && array[index] !== '' && Number.isFinite(Number(array[index])) ? Number(array[index]) : fallback;
        return [{ dateObj, ...cloud,
            temp: Number(numberAt(hourly.temperature_2m, -2).toFixed(1)),
            windSpeed: Number((numberAt(hourly.wind_speed_10m, 14) / 3.6).toFixed(1)),
            precip: Number(numberAt(hourly.precipitation, 0).toFixed(1)),
            solar: getSolarState(dateObj, spot.lat, spot.lon) }];
    });
    return { series, source: response.source };
}
