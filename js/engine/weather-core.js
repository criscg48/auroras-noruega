import { WEATHER_THRESHOLDS } from '../config.js';

/* Pure weather/space-weather calculations shared by the browser app and Node tests. */
    const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(Number(value)) ? Number(value) : 0));
    const smoothstep = (a, b, value) => {
        const t = clamp01((value - a) / (b - a));
        return t * t * (3 - 2 * t);
    };
    const parseTimestamp = value => {
        if (typeof value !== 'string' || !value.trim()) return new Date(NaN);
        const iso = value.trim().replace(' ', 'T');
        return new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`);
    };
    const normalizeNoaaRows = (data, legacyHeaders = []) => {
        if (!Array.isArray(data)) return [];
        if (!Array.isArray(data[0])) return data.filter(row => row && typeof row === 'object');
        const headers = data[0].map((header, i) => String(header || legacyHeaders[i] || i));
        return data.slice(1).map(row => Object.assign(
            Object.fromEntries(headers.map((header, i) => [header, row[i]])), row
        ));
    };
    const activeRow = row => row?.active !== false && row?.active !== 'false';

    function normalizeCloudLayers(raw = {}) {
        const pct = value => value == null || value === '' ? null : Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value))) : null;
        const total = pct(raw.cloudTotal ?? raw.cloud_cover ?? raw.cloud_cover_total);
        const low = pct(raw.cloudLow ?? raw.cloud_cover_low);
        const mid = pct(raw.cloudMid ?? raw.cloud_cover_medium ?? raw.cloud_cover_mid);
        const high = pct(raw.cloudHigh ?? raw.cloud_cover_high);
        const available = raw.cloudLayersAvailable === true || [low, mid, high].every(v => v !== null);
        return {
            cloudTotal: total ?? (low ?? 35),
            cloudLayersAvailable: available,
            cloudLow: low ?? total ?? 35,
            cloudMid: mid ?? 0,
            cloudHigh: high ?? 0
        };
    }

    function latestNoaaSample(rows, type, now = Date.now()) {
        const specs = type === 'mag'
            ? { key: 'bz_gsm', index: 3, min: WEATHER_THRESHOLDS.bzMin, max: WEATHER_THRESHOLDS.bzMax, spike: 45 }
            : { key: 'proton_speed', index: 2, min: WEATHER_THRESHOLDS.windMin, max: WEATHER_THRESHOLDS.windMax, spike: 900 };
        const densityOf = row => Number(row.proton_density ?? row[1]);
        const valid = rows.map((row, index) => {
            const value = Number(row[specs.key] ?? row[specs.index]);
            const time = parseTimestamp(row.time_tag ?? row[0]);
            const density = densityOf(row);
            const okDensity = type !== 'wind' || (row.proton_density == null && row[1] == null)
                || (Number.isFinite(density) && density >= 0 && density <= WEATHER_THRESHOLDS.densityMax);
            return { row, index, value, time, valid: activeRow(row) && Number.isFinite(value)
                && value >= specs.min && value <= specs.max && okDensity && Number.isFinite(time.getTime()) };
        }).filter(item => item.valid).sort((a, b) => a.time - b.time);
        for (let i = valid.length - 1; i >= 0; i--) {
            const candidate = valid[i];
            const age = now - candidate.time.getTime();
            if (age < -WEATHER_THRESHOLDS.l1FutureToleranceMinutes * 60000) continue;
            // Reject a lone, implausible jump when adjacent readings agree with each other.
            const before = valid[i - 1];
            const after = valid[i + 1];
            if (before && after && Math.abs(before.value - after.value) <= specs.spike * 0.3
                && Math.abs(candidate.value - before.value) > specs.spike
                && Math.abs(candidate.value - after.value) > specs.spike) continue;
            const previousWindow = valid.slice(Math.max(0, i - 4), i);
            if (!after && previousWindow.length >= 3
                && Math.max(...previousWindow.map(x => x.value)) - Math.min(...previousWindow.map(x => x.value)) < specs.spike * 0.2
                && Math.abs(candidate.value - previousWindow[previousWindow.length - 1].value) > specs.spike) continue;
            return { ...candidate, ageMinutes: Math.max(0, age / 60000), fresh: age <= 45 * 60000 };
        }
        return null;
    }

    function getSolarState(dateObj, lat, lon) {
        if (!(dateObj instanceof Date) || !Number.isFinite(dateObj.getTime())
            || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
            throw new RangeError('Fecha o coordenadas solares no válidas');
        }
        const midnight = Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), dateObj.getUTCDate());
        const yearStart = Date.UTC(dateObj.getUTCFullYear(), 0, 1);
        const nextYear = Date.UTC(dateObj.getUTCFullYear() + 1, 0, 1);
        const day = Math.floor((midnight - yearStart) / 86400000) + 1;
        const yearDays = Math.round((nextYear - yearStart) / 86400000);
        const utcHours = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600;
        const gamma = 2 * Math.PI / yearDays * (day - 1 + (utcHours - 12) / 24);
        const equation = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
            - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
        const declination = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
            - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
            - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
        const solarMinutes = (((utcHours * 60 + equation + 4 * lon) % 1440) + 1440) % 1440;
        const hourAngle = (solarMinutes / 4 - 180) * Math.PI / 180;
        const latitude = lat * Math.PI / 180;
        const sinAltitude = Math.sin(latitude) * Math.sin(declination)
            + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle);
        const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAltitude))) * 180 / Math.PI;
        let darknessFactor; let phaseLabel; let isDarkEnough;
        if (altitudeDeg > 0) { darknessFactor = 0; isDarkEnough = false; phaseLabel = 'Luz Diurna'; }
        else if (altitudeDeg > -6) { darknessFactor = Math.max(0, Math.min(.15, -altitudeDeg / 6 * .15)); isDarkEnough = false; phaseLabel = 'Crepúsculo Civil'; }
        else if (altitudeDeg > -12) { darknessFactor = .15 + (-altitudeDeg - 6) / 6 * .6; isDarkEnough = true; phaseLabel = 'Crepúsculo Náutico'; }
        else if (altitudeDeg > -18) { darknessFactor = .75 + (-altitudeDeg - 12) / 6 * .25; isDarkEnough = true; phaseLabel = 'Crepúsculo Astronómico'; }
        else { darknessFactor = 1; isDarkEnough = true; phaseLabel = 'Noche Astronómica'; }
        return { altitudeDeg: Number(altitudeDeg.toFixed(2)), darknessFactor: Number(darknessFactor.toFixed(3)), isDarkEnough, phaseLabel };
    }

    function geomagneticLatitude(lat, lon) {
        const poleLat = 80.85 * Math.PI / 180; const poleLon = -72.76 * Math.PI / 180;
        const pLat = lat * Math.PI / 180; const delta = lon * Math.PI / 180 - poleLon;
        return Math.asin(Math.max(-1, Math.min(1, Math.sin(pLat) * Math.sin(poleLat)
            + Math.cos(pLat) * Math.cos(poleLat) * Math.cos(delta)))) * 180 / Math.PI;
    }
    function cloudFactor(weather) {
        const c = normalizeCloudLayers(weather);
        if (c.cloudLayersAvailable) return clamp01((1 - c.cloudLow / 100) * (1 - .8 * c.cloudMid / 100) * (1 - .3 * c.cloudHigh / 100));
        return clamp01(Math.pow(1 - c.cloudTotal / 100, 1.35));
    }
    function lunarIllumination(date) {
        const month = 29.53058867;
        const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
        const age = ((days % month) + month) % month;
        return (1 - Math.cos(2 * Math.PI * age / month)) / 2;
    }
    function getL1Freshness(spaceWeather = {}, now = Date.now()) {
        const sample = sampleTime => {
            if (!(sampleTime instanceof Date) || !Number.isFinite(sampleTime.getTime())) return { ageMinutes: Infinity, weight: 0 };
            const ageMinutes = (now - sampleTime.getTime()) / 60000;
            const weight = ageMinutes < -5 ? 0 : ageMinutes <= 30 ? 1 : ageMinutes >= 45 ? 0 : (45 - ageMinutes) / 15;
            return { ageMinutes: Math.max(0, ageMinutes), weight };
        };
        const mag = sample(spaceWeather.magTime); const wind = sample(spaceWeather.windTime);
        const aligned = Math.abs(mag.ageMinutes - wind.ageMinutes) <= WEATHER_THRESHOLDS.l1TimestampSkewMinutes;
        return { weight: aligned ? Math.min(mag.weight, wind.weight) : 0, mag, wind, aligned };
    }

    function calculateAuroraViewingScore(spot, weather, spaceWeather = {}, now = Date.now()) {
        const date = weather?.dateObj instanceof Date ? weather.dateObj : new Date(now);
        const kpForecast = spaceWeather.kpForecast || [];
        let kp = Number.isFinite(spaceWeather.currentKp) ? spaceWeather.currentKp : 2.3;
        if (kpForecast.length) {
            kp = kpForecast.reduce((best, item) => Math.abs(item.time - date) < Math.abs(best.time - date) ? item : best, kpForecast[0]).kp;
        }
        const lead = date.getTime() - now;
        const freshness = getL1Freshness(spaceWeather, now);
        const mag = freshness.mag; const wind = freshness.wind;
        const l1Weight = freshness.weight;
        const forecastActivity = clamp01(.25 + .75 * Math.pow(clamp01(kp / 9), .85));
        let activity = forecastActivity; let mode = kpForecast.length ? 'forecast' : 'fallback';
        let dynamicPressure = null; let l1AgeMinutes = null;
        const validBz = Number.isFinite(spaceWeather.bz) && spaceWeather.bz >= WEATHER_THRESHOLDS.bzMin && spaceWeather.bz <= WEATHER_THRESHOLDS.bzMax;
        const validSpeed = Number.isFinite(spaceWeather.windSpeed) && spaceWeather.windSpeed >= WEATHER_THRESHOLDS.windMin && spaceWeather.windSpeed <= WEATHER_THRESHOLDS.windMax;
        if (lead >= -WEATHER_THRESHOLDS.nowcastPastMinutes * 60000 && lead <= WEATHER_THRESHOLDS.nowcastAheadMinutes * 60000 && l1Weight > 0 && validBz && validSpeed) {
            const bzFactor = spaceWeather.bz >= 0 ? .06 : .06 + .94 * Math.pow(clamp01(-spaceWeather.bz / 10), .8);
            const speedFactor = .55 + .45 * smoothstep(300, 600, spaceWeather.windSpeed);
            if (Number.isFinite(spaceWeather.density) && spaceWeather.density >= 0 && spaceWeather.density <= WEATHER_THRESHOLDS.densityMax) dynamicPressure = 1.6726e-6 * spaceWeather.density * spaceWeather.windSpeed ** 2;
            const pressureFactor = dynamicPressure == null ? 1 : .85 + .15 * clamp01(dynamicPressure / 4);
            activity = clamp01(bzFactor * speedFactor * pressureFactor) * l1Weight + forecastActivity * (1 - l1Weight);
            mode = l1Weight < 1 ? 'nowcast-degraded' : 'nowcast';
            l1AgeMinutes = Math.max(mag.ageMinutes, wind.ageMinutes);
        }
        const mlat = geomagneticLatitude(spot.lat, spot.lon);
        const kpForOval = mode.startsWith('nowcast') ? Math.max(kp, clamp01((activity - .25) / .75) * 9) : kp;
        const edge = 66 - 2 * Math.max(0, Math.min(9, kpForOval));
        const oval = clamp01(smoothstep(edge - 7, edge, mlat) * (1 - .25 * smoothstep(78, 84, mlat)));
        const clouds = cloudFactor(weather);
        const solar = weather?.solar || getSolarState(date, spot.lat, spot.lon);
        const darknessBase = solar.darknessFactor == null ? smoothstep(-10, -18, Number(solar.altitudeDeg)) : clamp01(solar.darknessFactor);
        const lunarPenalty = .25 * Math.pow(lunarIllumination(date), 1.4) * (1 - .72 * activity);
        const darkness = clamp01(darknessBase * (1 - lunarPenalty));
        const score = Math.round(100 * activity * oval * clouds * darkness);
        const reason = darkness < .05 ? 'Hay demasiada luz solar para observar auroras.'
            : clouds < .25 ? `El cielo está bloqueado por ${weather?.cloudLayersAvailable ? `${weather.cloudLow}% de nubes bajas` : `${weather?.cloudTotal ?? weather?.cloudLow ?? 0}% de nubosidad`}.`
            : oval < .25 ? 'La ubicación queda fuera del borde probable del óvalo para esta actividad.'
            : activity < .25 ? (mode.startsWith('nowcast') ? 'Bz norte o poco acoplamiento del viento solar.' : 'La actividad geomagnética prevista es baja.')
            : darkness < .65 ? `La oscuridad todavía es limitada (${solar.phaseLabel || 'crepúsculo'}).`
            : clouds < .65 ? 'La nubosidad reduce las opciones de observación.' : 'El cielo está despejado y oscuro; la actividad decide el resultado.';
        return { score: Math.max(0, Math.min(100, score)), reason, mode, factors: {
            activity, oval, clouds, darkness, geomagneticLatitude: mlat, kp,
            bz: mode.startsWith('nowcast') ? spaceWeather.bz : null,
            windSpeed: mode.startsWith('nowcast') ? spaceWeather.windSpeed : null,
            dynamicPressure, l1AgeMinutes, l1Weight: mode.startsWith('nowcast') ? l1Weight : 0
        } };
    }

    function parseCoordinateInput(raw) {
        const value = String(raw ?? '').trim().replace(',', '.');
        if (!value) return NaN;
        return Number(value);
    }
    function isSupportedVegvesenCoordinate(lat, lon) {
        return Number.isFinite(lat) && Number.isFinite(lon) && lat >= 67.7 && lat <= 70.1 && lon >= 12.5 && lon <= 21.2;
    }
    function parseVegvesenMessages(messages) {
        if (!Array.isArray(messages)) return [];
        const collectCoordinates = value => {
            const out = [];
            const visit = item => {
                if (!Array.isArray(item)) return;
                if (item.length >= 2 && Number.isFinite(Number(item[0])) && Number.isFinite(Number(item[1]))) {
                    out.push([Number(item[0]), Number(item[1])]); return;
                }
                item.forEach(visit);
            };
            visit(value); return out;
        };
        return messages.map((message, index) => {
            let coordinates = collectCoordinates(message?.location?.geometry?.coordinates ?? message?.geometry?.coordinates ?? []);
            if (!coordinates.length) coordinates = collectCoordinates(message?.icon?.position?.coordinates);
            const inRegion = coordinates.filter(([lon, lat]) => isSupportedVegvesenCoordinate(lat, lon));
            if (!inRegion.length) return null;
            const title = message?.locationDescriptionDetails?.simpleLocationDescription
                || message?.locationDescriptionDetails?.fromLocation?.name || `Tramo Vegvesen #${index + 1}`;
            const text = [title, message?.trafficEvent?.trafficEventDescription,
                message?.trafficStatus?.description, message?.publicCommentDescription].filter(Boolean).join(': ');
            const isTunnel = Boolean(message?.location?.isInTunnel) || /tunnel|tunneler/i.test(text);
            const isClosed = message?.trafficManagement === 'roadClosed' || message?.trafficStatus?.type === 'RoadClosed'
                || /\bstengt\b|\bclosed\b|\bcortad[oa]\b/i.test(text);
            const isHeavy = ['large','very_large'].includes(message?.trafficImpact)
                || /kolonnekjøring|convoy|rasfare|avalanche|sterk vind|high wind/i.test(text);
            const roadState = isClosed ? 'Corte' : /kolonnekjøring|convoy/i.test(text) ? 'Convoy'
                : /glatt|is på|icy|slippery/i.test(text) ? 'Hielo'
                : /vind|wind/i.test(text) ? 'Viento' : isTunnel ? 'Túnel' : isHeavy ? 'Precaución' : 'Aviso';
            return { message, index, coordinates: inRegion, lon: inRegion[0][0], lat: inRegion[0][1], title, text,
                isTunnel, isClosed, severity: isClosed ? 'blocked' : isHeavy ? 'warning' : 'info', roadState };
        }).filter(Boolean);
    }
    function distanceToPolylineKm(lat, lon, points) {
        if (!Array.isArray(points) || !points.length) return Infinity;
        const km = (a, b) => {
            const rad = n => n * Math.PI / 180; const dLat = rad(b.lat - a.lat); const dLon = rad(b.lon - a.lon);
            const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
            return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
        };
        if (points.length === 1) return km({ lat, lon }, points[0]);
        // Local tangent-plane projection is accurate enough for short Arctic road segments.
        const meanLat = lat * Math.PI / 180; const xScale = 111.32 * Math.cos(meanLat); const yScale = 110.574;
        let min = Infinity;
        for (let i = 0; i < points.length - 1; i++) {
            const p = points[i]; const q = points[i + 1];
            const px = (p.lon - lon) * xScale; const py = (p.lat - lat) * yScale;
            const qx = (q.lon - lon) * xScale; const qy = (q.lat - lat) * yScale;
            const dx = qx - px; const dy = qy - py; const len = dx * dx + dy * dy;
            const t = len ? Math.max(0, Math.min(1, -(px * dx + py * dy) / len)) : 0;
            min = Math.min(min, Math.hypot(px + t * dx, py + t * dy));
        }
        return min;
    }
    function matchVegvesenAdvisories(advisories, routePoints, radiusKm = 5) {
        if (!Array.isArray(routePoints) || routePoints.length < 2) return [];
        return (advisories || []).filter(item => (item.coordinates?.length ? item.coordinates : [[item.lon, item.lat]])
            .some(([lon, lat]) => distanceToPolylineKm(lat, lon, routePoints) <= radiusKm));
    }

export { clamp01, smoothstep, parseTimestamp, parseCoordinateInput, normalizeNoaaRows, activeRow, latestNoaaSample,
    normalizeCloudLayers, getSolarState, geomagneticLatitude, cloudFactor, getL1Freshness, parseVegvesenMessages,
    calculateAuroraViewingScore, isSupportedVegvesenCoordinate, distanceToPolylineKm, matchVegvesenAdvisories };
