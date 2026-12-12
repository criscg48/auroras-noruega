// ==========================================
// 1. CONFIGURATION & ARCTIC DESTINATIONS
// ==========================================
const ARCTIC_SPOTS = [
    { id: 'tromso', name: 'Tromsø', region: 'Troms', lat: 69.6492, lon: 18.9553, tip: 'Capital del Ártico. Si hay nubes en la costa, prueba hacia Skibotn (interior).' },
    { id: 'harstad', name: 'Harstad', region: 'Troms · Harstad', lat: 68.7983, lon: 16.5410, tip: 'Ciudad costera entre Tromsø y Lofoten; comprueba el cielo hacia Grytøya y Vågsfjorden.' },
    { id: 'svolvaer', name: 'Svolvær', region: 'Lofoten Este', lat: 68.2342, lon: 14.5683, tip: 'Buen acceso hacia Austnesfjorden o hacia el norte en Gimsøya.' },
    { id: 'henningsvaer', name: 'Henningsvær', region: 'Lofoten Centro', lat: 68.1525, lon: 14.2055, tip: 'Horizonte sur y oeste muy despejado sobre el Vestfjorden.' },
    { id: 'leknes', name: 'Leknes / Uttakleiv', region: 'Lofoten Centro-Oeste', lat: 68.1475, lon: 13.6115, tip: 'Playas de Uttakleiv y Haukland orientadas al norte magnético.' },
    { id: 'reine', name: 'Reine / Hamnøy', region: 'Lofoten Oeste', lat: 67.9324, lon: 13.0897, tip: 'Icónicos picos de granito; microclima muy cambiante por el relieve.' }
];

// Curated Safe Dark-Sky Viewing Spots & Microclimate Escape Zones (Tromsø & Lofoten)
const DARK_SKY_SPOTS = [
    {
        id: 'skibotn',
        name: 'Skibotn (Valle Föhn / E8)',
        zone: 'tromso',
        regionLabel: 'Tromsø Interior · 115 km SE',
        lat: 69.3911,
        lon: 20.2675,
        bortle: 2,
        microclimate: 'Efecto Föhn seco (escape nubes)',
        parking: 'Amplios apartaderos seguros junto a la E8 y playa del fiordo Lyngen.',
        driveFactor: 1.25
    },
    {
        id: 'ersfjordbotn',
        name: 'Ersfjordbotn (Kvaløya)',
        zone: 'tromso',
        regionLabel: 'Tromsø Costa · 22 km O',
        lat: 69.6942,
        lon: 18.6186,
        bortle: 3,
        microclimate: 'Fiordo encajonado sin luces',
        parking: 'Mirador con aparcamiento asfaltado al final del fiordo (muy popular).',
        driveFactor: 1.3
    },
    {
        id: 'sommaroy',
        name: 'Sommarøy / Brensholmen',
        zone: 'tromso',
        regionLabel: 'Tromsø Islas · 56 km O',
        lat: 69.6336,
        lon: 18.0014,
        bortle: 2,
        microclimate: 'Horizonte ártico 360°',
        parking: 'Zonas de estacionamiento junto al puente de Sommarøy y playas blancas.',
        driveFactor: 1.32
    },
    {
        id: 'tamokdalen',
        name: 'Tamokdalen (Interior Ártico)',
        zone: 'tromso',
        regionLabel: 'Tromsø Interior · 78 km S',
        lat: 69.1667,
        lon: 19.6500,
        bortle: 2,
        microclimate: 'Microclima continental frío',
        parking: 'Áreas de descanso despejadas de nieve en la carretera Fv87.',
        driveFactor: 1.28
    },
    {
        id: 'gimsoy',
        name: 'Gimsøystraumen / Hoven',
        zone: 'lofoten',
        regionLabel: 'Lofoten Norte · 32 km O Svolvær',
        lat: 68.3292,
        lon: 14.1561,
        bortle: 2,
        microclimate: 'Horizonte norte sin montañas',
        parking: 'Aparcamiento junto a la iglesia de Gimsøy y mirador del puente.',
        driveFactor: 1.3
    },
    {
        id: 'haukland',
        name: 'Playa de Haukland & Uttakleiv',
        zone: 'lofoten',
        regionLabel: 'Lofoten Centro · 10 km N Leknes',
        lat: 68.1997,
        lon: 13.5289,
        bortle: 2,
        microclimate: 'Bahía abierta al norte magnético',
        parking: 'Parking habilitado frente a la playa de Haukland y túnel hacia Uttakleiv.',
        driveFactor: 1.35
    },
    {
        id: 'skagsanden',
        name: 'Playa de Skagsanden (Flakstad)',
        zone: 'lofoten',
        regionLabel: 'Lofoten Oeste · 28 km SO Leknes',
        lat: 68.1058,
        lon: 13.2847,
        bortle: 2,
        microclimate: 'Reflejos en arena húmeda',
        parking: 'Aparcamiento señalizado directamente junto a la E10 frente a la playa.',
        driveFactor: 1.3
    },
    {
        id: 'hamnoy',
        name: 'Hamnøy / Sakrisøy (Puente E10)',
        zone: 'lofoten',
        regionLabel: 'Lofoten Oeste · 5 km NE Reine',
        lat: 67.9464,
        lon: 13.1311,
        bortle: 3,
        microclimate: 'Abrigo de picos del Vestfjorden',
        parking: 'Apartadero seguro junto al puente de Hamnøy (precaución tráfico E10).',
        driveFactor: 1.35
    }
];

let state = {
    selectedSpotId: 'svolvaer',
    customSpot: null,
    userGps: null, // { lat, lon, label }
    routeScope: 'nearby', // 'nearby' | 'all'
    vegvesenAdvisories: {
        loaded: false,
        error: null,
        items: []
    },
    weatherProvider: 'met', // 'met' | 'ecmwf' | 'compare'
    timelineFilter: 'night', // 'night' or 'all'
    isLive: false,
    forecastUpdatedAt: null,
    spaceWeather: {
        currentKp: 2.3,
        currentKpTime: null,
        currentKpStatus: 'fallback',
        maxKp24h: 3.0,
        bz: null,
        bt: null,
        windSpeed: null,
        density: null,
        magTime: null,
        windTime: null,
        kpForecast: [],
        ovationGrid: null
    },
    weatherData: {}
};

let auroraForecastMapInstance = null;
let auroraForecastMapZones = [];
let auroraForecastMapMarkers = null;
let auroraForecastMapBaseDate = null;
let auroraForecastMapMode = 'aurora';

// ==========================================
// 2. INITIALIZATION, CLOCK & GPS
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderLocationTabs();
    updateOsloClock();
    setInterval(updateOsloClock, 15000);
    refreshAllData();
});

function useDeviceGps() {
    if (!navigator.geolocation) {
        showToast('Tu navegador no soporta geolocalización GPS.');
        return;
    }
    const label = document.getElementById('gpsBtnLabel');
    label.textContent = 'Buscando...';

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            state.userGps = { lat, lon, label: 'Tu GPS' };
            label.textContent = 'GPS Activo';
            document.getElementById('gpsLocateBtn').classList.add('bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/40');
            renderDashboard();
            showToast('Ubicación GPS detectada. Rutas de Apple Maps calculadas desde tu posición.');
        },
        (err) => {
            label.textContent = 'Mi ubicación';
            showToast('No se pudo obtener el GPS; usando la ubicación seleccionada como origen.');
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

// ==========================================
// 3. DATA FETCHING (NOAA SWPC + MET NORWAY + OPEN-METEO)
// ==========================================
function parseNoaaKpForecast(data) {
    if (!Array.isArray(data)) return [];

    const rows = Array.isArray(data[0]) ? data.slice(1) : data;
    return rows.flatMap(row => {
        const timeTag = Array.isArray(row) ? row[0] : row?.time_tag;
        const kpValue = Array.isArray(row) ? row[1] : row?.kp;
        const status = Array.isArray(row) ? row[2] : row?.observed;
        if (typeof timeTag !== 'string') return [];

        const time = parseNoaaTimestamp(timeTag);
        const kp = Number.parseFloat(kpValue);
        return Number.isFinite(time.getTime()) && Number.isFinite(kp)
            ? [{ time, kp, status: typeof status === 'string' ? status.toLowerCase() : 'unknown' }]
            : [];
    });
}

async function refreshAllData() {
    const refreshIcon = document.getElementById('refreshIcon');
    if (refreshIcon) refreshIcon.classList.add('animate-spin');
    updateConnectionStatus('connecting', 'Consultando NOAA, MET Norway & Vegvesen...');

    try {
        await Promise.all([
            fetchNoaaSpaceWeather(),
            fetchAllSpotsWeather(),
            fetchVegvesenRoadAdvisories()
        ]);
        state.isLive = true;
        updateConnectionStatus('live', 'NOAA + MET Norway en vivo');
    } catch (err) {
        console.warn('Error parcial en actualización de datos, aplicando respaldo:', err);
        ensureFallbackWeatherData();
        updateConnectionStatus('fallback', 'Modo respaldo / caché local');
    } finally {
        state.forecastUpdatedAt = new Date();
        renderDashboard();
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            lucide.createIcons();
        }
        if (refreshIcon) {
            setTimeout(() => refreshIcon.classList.remove('animate-spin'), 450);
        }
    }
}

async function fetchNoaaSpaceWeather() {
    try {
        const [kpRes, magRes, windRes] = await Promise.allSettled([
            fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json'),
            fetch('https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json'),
            fetch('https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json')
        ]);

        let parsedForecast = [];
        if (kpRes.status === 'fulfilled' && kpRes.value.ok) {
            const kpJson = await kpRes.value.json();
            parsedForecast = parseNoaaKpForecast(kpJson);
        }

        const nowMs = Date.now();
        if (parsedForecast.length > 0) {
            state.spaceWeather.kpForecast = parsedForecast;
            const latestCurrent = parsedForecast
                .filter(item => item.time.getTime() <= nowMs && item.status !== 'predicted')
                .reduce((latest, item) =>
                    !latest || item.time.getTime() > latest.time.getTime() ? item : latest,
                    null
                );
            const closest = parsedForecast.reduce((best, cur) =>
                Math.abs(cur.time.getTime() - nowMs) < Math.abs(best.time.getTime() - nowMs) ? cur : best
            );
            const current = latestCurrent || closest;
            state.spaceWeather.currentKp = Number(current.kp.toFixed(1));
            state.spaceWeather.currentKpTime = current.time;
            state.spaceWeather.currentKpStatus = current.status;
            const next24h = parsedForecast.filter(item =>
                item.time.getTime() >= nowMs - 3 * 3600000 &&
                item.time.getTime() <= nowMs + 24 * 3600000
            );
            const maxVal = next24h.length > 0
                ? Math.max(...next24h.map(i => i.kp))
                : state.spaceWeather.currentKp;
            state.spaceWeather.maxKp24h = Number(maxVal.toFixed(1));
        } else {
            state.spaceWeather.kpForecast = [];
            state.spaceWeather.currentKp = 2.4;
            state.spaceWeather.currentKpTime = null;
            state.spaceWeather.currentKpStatus = 'fallback';
            state.spaceWeather.maxKp24h = 3.3;
        }

        if (magRes.status === 'fulfilled' && magRes.value.ok) {
            const magJson = await magRes.value.json();
            const magRows = normalizeNoaaRows(magJson, ['time_tag', 'bx_gsm', 'by_gsm', 'bz_gsm', 'lon_gsm', 'lat_gsm', 'bt']);
            const sample = [...magRows].reverse().find(row => {
                const bz = row.bz_gsm ?? row[3];
                const value = Number(bz);
                return isNoaaActiveRow(row) && bz != null && Number.isFinite(value) && value >= -100 && value <= 100;
            });
            if (sample) {
                const bzVal = Number(sample.bz_gsm ?? sample[3]);
                const btRaw = sample.bt ?? sample[6];
                const btVal = btRaw == null ? NaN : Number(btRaw);
                state.spaceWeather.bz = Number(bzVal.toFixed(1));
                state.spaceWeather.bt = Number.isFinite(btVal) ? Number(btVal.toFixed(1)) : Number(Math.abs(bzVal * 1.2).toFixed(1));
                const sampleTime = parseNoaaTimestamp(sample.time_tag ?? sample[0]);
                state.spaceWeather.magTime = Number.isFinite(sampleTime.getTime()) ? sampleTime : null;
            }
        }

        if (windRes.status === 'fulfilled' && windRes.value.ok) {
            const windJson = await windRes.value.json();
            const windRows = normalizeNoaaRows(windJson, ['time_tag', 'proton_density', 'proton_speed', 'proton_temperature']);
            const sample = [...windRows].reverse().find(row => {
                const speed = Number(row.proton_speed ?? row[2]);
                const densityRaw = row.proton_density ?? row[1];
                const density = densityRaw == null ? NaN : Number(densityRaw);
                return isNoaaActiveRow(row) && Number.isFinite(speed) && speed >= 100 && speed <= 2000
                    && (densityRaw == null || Number.isFinite(density) && density >= 0 && density <= 200);
            });
            if (sample) {
                const speedVal = Number(sample.proton_speed ?? sample[2]);
                const densityRaw = sample.proton_density ?? sample[1];
                const densVal = densityRaw == null ? NaN : Number(densityRaw);
                state.spaceWeather.windSpeed = Math.round(speedVal);
                state.spaceWeather.density = Number.isFinite(densVal) ? Number(densVal.toFixed(1)) : null;
                const sampleTime = parseNoaaTimestamp(sample.time_tag ?? sample[0]);
                state.spaceWeather.windTime = Number.isFinite(sampleTime.getTime()) ? sampleTime : null;
            }
        }
    } catch (e) {
        console.warn('NOAA SWPC fallback:', e);
    }
}

function normalizeNoaaRows(data, legacyHeaders = []) {
    if (!Array.isArray(data)) return [];
    if (!Array.isArray(data[0])) return data.filter(row => row && typeof row === 'object');
    const headers = data[0].map((header, index) => String(header || legacyHeaders[index] || index));
    return data.slice(1).map(row => Object.assign(
        Object.fromEntries(headers.map((header, index) => [header, row[index]])),
        row
    ));
}

function parseNoaaTimestamp(value) {
    if (typeof value !== 'string') return new Date(NaN);
    const iso = value.trim().replace(' ', 'T');
    return new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`);
}

function isNoaaActiveRow(row) {
    return row.active !== false && row.active !== 'false';
}

function formatL1SampleTime(sampleTime) {
    if (!(sampleTime instanceof Date) || !Number.isFinite(sampleTime.getTime())) return 'hora no disponible';
    return new Intl.DateTimeFormat('es-ES', {
        timeZone: 'Europe/Oslo',
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).format(sampleTime);
}

async function fetchAllSpotsWeather() {
    const targets = [...ARCTIC_SPOTS];
    if (state.customSpot) targets.push(state.customSpot);
    await Promise.all(targets.map(spot => fetchSpotWeatherPair(spot)));
}

async function fetchSpotWeatherPair(spot) {
    const [metResult, ecmwfResult] = await Promise.allSettled([
        fetchMetNorwaySeries(spot),
        fetchOpenMeteoSeries(spot)
    ]);

    const fallbackSeries = buildSyntheticWeatherSeries(spot);
    const metSeries = (metResult.status === 'fulfilled' && metResult.value.length > 0)
        ? metResult.value
        : (ecmwfResult.status === 'fulfilled' && ecmwfResult.value.length > 0 ? ecmwfResult.value : fallbackSeries);
    const ecmwfSeries = (ecmwfResult.status === 'fulfilled' && ecmwfResult.value.length > 0)
        ? ecmwfResult.value
        : metSeries;

    state.weatherData[spot.id] = {
        met: metSeries,
        ecmwf: ecmwfSeries
    };
}

async function fetchMetNorwaySeries(spot) {
    const url = `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${spot.lat.toFixed(4)}&lon=${spot.lon.toFixed(4)}`;
    const res = await fetch(url, {
        // Browsers forbid setting User-Agent. Deployments using a server proxy should
        // identify this application in User-Agent, as required by MET Norway.
        headers: {
            'Accept': 'application/json'
        }
    });
    if (!res.ok) throw new Error(`MET Norway HTTP ${res.status}`);
    const data = await res.json();
    const timeseries = data?.properties?.timeseries;
    if (!Array.isArray(timeseries) || timeseries.length === 0) {
        throw new Error('MET Norway timeseries empty');
    }

    return timeseries.slice(0, 72).map(entry => {
        const dateObj = new Date(entry.time);
        const details = entry.data?.instant?.details || {};
        const next1h = entry.data?.next_1_hours?.details || {};
        const next6h = entry.data?.next_6_hours?.details || {};

        const totalCloud = Math.round(details.cloud_area_fraction ?? 35);
        const hasCloudLayers = [
            details.cloud_area_fraction_low,
            details.cloud_area_fraction_medium,
            details.cloud_area_fraction_high
        ].every(value => value != null && Number.isFinite(Number(value)));
        const cloudLow = Math.round(details.cloud_area_fraction_low ?? totalCloud);
        const cloudMid = Math.round(details.cloud_area_fraction_medium ?? 0);
        const cloudHigh = Math.round(details.cloud_area_fraction_high ?? 0);

        return {
            dateObj,
            cloudTotal: totalCloud,
            cloudLayersAvailable: hasCloudLayers,
            cloudLow,
            cloudMid,
            cloudHigh,
            temp: Number((details.air_temperature ?? -2).toFixed(1)),
            windSpeed: Number((details.wind_speed ?? 4).toFixed(1)),
            precip: Number((next1h.precipitation_amount ?? next6h.precipitation_amount ?? 0).toFixed(1)),
            solar: getSolarState(dateObj, spot.lat, spot.lon)
        };
    });
}

async function fetchOpenMeteoSeries(spot) {
    const params = new URLSearchParams({
        latitude: spot.lat.toFixed(4),
        longitude: spot.lon.toFixed(4),
        hourly: 'cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,wind_speed_10m,precipitation',
        timezone: 'UTC',
        forecast_days: '3'
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();
    const h = data?.hourly;
    if (!h || !Array.isArray(h.time)) throw new Error('Open-Meteo hourly missing');

    return h.time.slice(0, 72).map((isoStr, idx) => {
        const dateObj = new Date(`${isoStr}Z`);
        const layerValues = [h.cloud_cover_low?.[idx], h.cloud_cover_mid?.[idx], h.cloud_cover_high?.[idx]];
        const hasCloudLayers = layerValues.every(value => value != null && Number.isFinite(Number(value)));
        return {
            dateObj,
            cloudTotal: Math.round(h.cloud_cover?.[idx] ?? 35),
            cloudLayersAvailable: hasCloudLayers,
            cloudLow: Math.round(h.cloud_cover_low?.[idx] ?? h.cloud_cover?.[idx] ?? 35),
            cloudMid: Math.round(h.cloud_cover_mid?.[idx] ?? 0),
            cloudHigh: Math.round(h.cloud_cover_high?.[idx] ?? 0),
            temp: Number((h.temperature_2m?.[idx] ?? -2).toFixed(1)),
            windSpeed: Number(((h.wind_speed_10m?.[idx] ?? 14) / 3.6).toFixed(1)),
            precip: Number((h.precipitation?.[idx] ?? 0).toFixed(1)),
            solar: getSolarState(dateObj, spot.lat, spot.lon)
        };
    });
}

function buildSyntheticWeatherSeries(spot) {
    const list = [];
    const now = new Date();
    const baseSeed = (spot.lat * 7 + spot.lon * 3) % 10;

    for (let i = 0; i < 72; i++) {
        const dateObj = new Date(now.getTime() + i * 3600000);
        const wave = Math.sin((i + baseSeed) * 0.35);
        const cloudLow = Math.max(5, Math.min(95, Math.round(36 + wave * 28)));
        const cloudMid = Math.max(5, Math.min(85, Math.round(25 + Math.cos(i * 0.25) * 18)));
        const cloudHigh = Math.max(5, Math.min(80, Math.round(22 + Math.sin(i * 0.18 + 1) * 20)));

        list.push({
            dateObj,
            cloudTotal: Math.round((cloudLow + cloudMid + cloudHigh) / 3),
            cloudLayersAvailable: true,
            cloudLow,
            cloudMid,
            cloudHigh,
            temp: Number((-3.5 + Math.sin(i * 0.26 - 1.5) * 3.2).toFixed(1)),
            windSpeed: Number((4.5 + Math.abs(wave) * 4).toFixed(1)),
            precip: cloudLow > 78 ? 0.4 : 0.0,
            solar: getSolarState(dateObj, spot.lat, spot.lon)
        });
    }
    return list;
}

function ensureFallbackWeatherData() {
    const targets = [...ARCTIC_SPOTS];
    if (state.customSpot) targets.push(state.customSpot);
    targets.forEach(spot => {
        if (!state.weatherData[spot.id]) {
        const base = buildSyntheticWeatherSeries(spot);
        state.weatherData[spot.id] = { met: base, ecmwf: base };
    }
});
if (!state.vegvesenAdvisories.loaded) {
    state.vegvesenAdvisories = {
        loaded: true,
        error: 'No se pudieron consultar los avisos de Vegvesen. Comprueba la ruta directamente en su web.',
        items: []
    };
}
    }

    // ==========================================
    // 3B. STATENS VEGVESEN ADVISORIES & SPANISH TRANSLATOR
    // ==========================================
// 3B. STATENS VEGVESEN ADVISORIES & SPANISH TRANSLATOR
// ==========================================
function translateVegvesenAdvisoryToSpanish(rawText = '') {
    const cleaned = String(rawText || '').trim();
    if (!cleaned) return 'Sin avisos activos reportados por Vegvesen en este tramo.';

    const dictionary = [
        [
            /kolonne hver halvtime kl\.\s*(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2}) og (\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})/gi,
            (_, start1, end1, start2, end2) => `Paso en convoy cada media hora de ${start1} a ${end1} y de ${start2} a ${end2}`
        ],
        [
            /mellom kl\.\s*(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2}) og (\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2}) er det gjennomslipp hver hele time fra ([^,]+), og halve time fra ([^.]+)/gi,
            (_, start1, end1, start2, end2, from1, from2) => `Entre ${start1} y ${end1}, y entre ${start2} y ${end2}, se permite el paso cada hora en punto desde ${from1.trim()} y cada media hora desde ${from2.trim()}`
        ],
        [
            /stengt kl\.\s*(\d{2}:\d{2})\s*til kl\.?\s*(\d{2}:\d{2})/gi,
            (_, start, end) => `Cerrado de ${start} a ${end}`
        ],
        [
            /gjennomslipp kl\.\s*(\d{2}:\d{2})/gi,
            (_, time) => `Paso permitido a las ${time}`
        ],
        [/stengt for all trafikk/gi, 'Cerrado para todo el tráfico'],
        [/stengt vei|roadclosed/gi, 'Carretera cerrada'],
        [/åpen vei/gi, 'Carretera abierta'],
        [/kolonne/gi, 'paso en convoy'],
        [/hver halvtime|halve time/gi, 'cada media hora'],
        [/gjennomslipp/gi, 'paso permitido'],
        [/hver hele time/gi, 'cada hora en punto'],
        [/mellom/gi, 'entre'],
        [/fra/gi, 'desde'],
        [/stengt/gi, 'cerrado'],
        [/kolonnekjøring/gi, 'Circulación en caravana / convoy'],
        [/redusert fremkommelighet/gi, 'Movilidad reducida en la vía'],
        [/glatt vegbane|is på vegen|glatt kjørebane/gi, 'Calzada deslizante / hielo en la carretera'],
        [/veiarbeid/gi, 'Obras en la carretera'],
        [/rasfare|steinsprang/gi, 'Riesgo de desprendimientos / avalanchas'],
        [/snørydding/gi, 'Máquinas quitanieves trabajando en la ruta'],
        [/sterk vind|kastevinder/gi, 'Viento fuerte o rachas laterales en la vía'],
        [/midlertidig stengt/gi, 'Cierre temporal en el tramo'],
        [/fremkommelig|normal trafikk/gi, 'Tráfico fluido sin restricciones'],
        [/closed for all traffic/gi, 'Cerrado para todo el tráfico'],
        [/convoy driving/gi, 'Circulación en convoy'],
        [/roadwork/gi, 'Obras en la carretera'],
        [/icy road|slippery road/gi, 'Calzada helada / deslizante'],
        [/high wind|strong wind/gi, 'Viento fuerte en la ruta'],
        [/rockfall|avalanche/gi, 'Riesgo de desprendimientos o aludes']
    ];

    let translated = cleaned;
    dictionary.forEach(([pattern, replacement]) => {
        translated = translated.replace(pattern, replacement);
    });

    if (translated === cleaned) {
    return `Aviso Vegvesen: ${cleaned}`;
}
return translated;
    }

    async function fetchVegvesenRoadAdvisories() {
try {
    const endpoint = 'https://traffic-info.atlas.vegvesen.no/traffic-information/messages?sort=priorityScore&messageState=active_now&messageState=active_later&lang=no&include=geometry';
    const res = await fetch(endpoint, {
        headers: {
            'Accept': 'application/vnd.svv.v2+json; charset=utf-8',
            'x-system-id': 'vvtraf'
        }
    });
    if (!res.ok) throw new Error(`Vegvesen HTTP ${res.status}`);

    const payload = await res.json();
    if (!Array.isArray(payload?.trafficMessages)) {
        throw new Error('Formato de respuesta de Vegvesen no reconocido');
    }
    const rawList = payload.trafficMessages;
    const getCoordinates = (message) => {
        const geometryCoordinates = message?.location?.geometry?.coordinates ?? message?.geometry?.coordinates ?? [];
        const coordinates = [];
        const collect = (value) => {
            if (!Array.isArray(value)) return;
            if (value.length >= 2 && Number.isFinite(Number(value[0])) && Number.isFinite(Number(value[1]))) {
                coordinates.push([Number(value[0]), Number(value[1])]);
                return;
            }
            value.forEach(collect);
        };
        collect(geometryCoordinates);
        if (coordinates.length === 0) {
            collect(message?.icon?.position?.coordinates);
        }
        return coordinates;
    };
    const isInSupportedRegion = ([lon, lat]) => lat >= 67.7 && lat <= 70.1 && lon >= 12.5 && lon <= 21.2;
    const regionalMessages = rawList
        .map(msg => ({ msg, coordinates: getCoordinates(msg) }))
        .filter(item => item.coordinates.some(isInSupportedRegion));

    const parsed = regionalMessages.map(({ msg, coordinates }, index) => {
        const [lon, lat] = coordinates[0];
        const titleNo = msg?.locationDescriptionDetails?.simpleLocationDescription
            || msg?.locationDescriptionDetails?.fromLocation?.name
            || `Tramo Vegvesen #${index + 1}`;
        const bodyNo = [
            msg?.trafficEvent?.trafficEventDescription,
            msg?.trafficStatus?.description,
            msg?.publicCommentDescription
        ].filter(Boolean).join(': ');
        const combinedNo = `${titleNo}: ${bodyNo}`;
        const translatedEs = translateVegvesenAdvisoryToSpanish(combinedNo);

        const isTunnel = Boolean(msg?.location?.isInTunnel) || /tunnel|tunneler/i.test(combinedNo);
        const tunnelMatch = combinedNo.match(/([A-ZÆØÅa-zæøå0-9-]+tunnel(?:en)?)/i);
        const tunnelName = tunnelMatch ? tunnelMatch[1] : (isTunnel ? titleNo : '');
        const isClosed = msg?.trafficManagement === 'roadClosed'
            || msg?.trafficStatus?.type === 'RoadClosed'
            || /\bstengt\b|\bclosed\b|\bcortad[oa]\b/i.test(combinedNo);
        const isHeavy = ['large', 'very_large'].includes(msg?.trafficImpact)
            || /kolonnekjøring|convoy|rasfare|avalanche|sterk vind|high wind/i.test(combinedNo);
        const severity = isClosed ? 'blocked' : (isHeavy ? 'warning' : 'info');
        const roadState = isClosed ? 'Corte' : /kolonnekjøring|convoy/i.test(combinedNo) ? 'Convoy'
            : /glatt|is på|icy|slippery/i.test(combinedNo) ? 'Hielo'
            : /vind|wind/i.test(combinedNo) ? 'Viento' : isTunnel ? 'Túnel' : isHeavy ? 'Precaución' : 'Aviso';

        return {
            id: msg?.id || `veg-live-${index}`,
            corridor: titleNo,
            isTunnel,
            tunnelName,
            lat,
            lon,
            coordinates,
            severity,
            roadState,
            rawNo: combinedNo,
            esText: isTunnel && isClosed
                ? `TÚNEL CORTADO (${tunnelName || titleNo}): ${translatedEs}`
                : translatedEs
        };
    });

    state.vegvesenAdvisories = { loaded: true, error: null, items: parsed };
} catch (err) {
    console.warn('No se pudieron cargar avisos en vivo de Vegvesen para la ruta:', err);
    state.vegvesenAdvisories = {
        loaded: true,
        error: 'No se pudieron consultar los avisos de Vegvesen. Comprueba la ruta directamente en su web.',
        items: []
    };
}
    }

    function evaluateVegvesenRouteAdvisories(originLat, originLon, destLat, destLon, routeWaypoints = []) {
    const advisories = state.vegvesenAdvisories?.items || [];
    const available = Boolean(state.vegvesenAdvisories?.loaded && !state.vegvesenAdvisories?.error);
    // No routing polyline is supplied by the current app. Use endpoint proximity only;
    // callers may pass real route waypoints later, without pretending a geodesic is a road.
    const anchors = [{ lat: originLat, lon: originLon }, ...routeWaypoints, { lat: destLat, lon: destLon }];
    const radiusKm = routeWaypoints.length ? 6 : 12;
    const relevant = advisories.filter(adv => {
        const points = adv.coordinates?.length ? adv.coordinates : [[adv.lon, adv.lat]];
        return points.some(([lon, lat]) => anchors.some(anchor =>
            haversineKm(lat, lon, anchor.lat, anchor.lon) <= radiusKm));
    });
    const blockedItems = relevant.filter(item => item.severity === 'blocked');
    const closedTunnels = blockedItems.filter(item => item.isTunnel)
        .map(item => item.tunnelName || item.corridor || 'Túnel');
    const statusLabels = [...new Set(relevant.map(item => item.roadState).filter(Boolean))];
    return {
        extraMinutes: 0, // Advisory delay is not predictable from message severity.
        // Endpoint matches alone cannot prove a closure lies on the selected road.
        blocked: routeWaypoints.length > 0 && blockedItems.length > 0,
        closedTunnels,
        available,
        roadStates: statusLabels,
        translatedSummaryEs: relevant.length
            ? `${statusLabels.length ? `Estado: ${statusLabels.join(', ')} · ` : ''}${relevant.map(item => item.esText).join(' · ')}`
            : (available ? 'Sin avisos activos cerca del origen o destino. No se ha comprobado el trazado exacto.' : state.vegvesenAdvisories?.error || 'Avisos de carretera no disponibles.'),
        matchedAdvisoriesEs: relevant.map(item => item.esText)
    };
}

    // ==========================================
    // 4. ASTRONOMICAL & AURORA SCORING ENGINE
    // ==========================================
// 4. ASTRONOMICAL & AURORA SCORING ENGINE
// ==========================================
function getSolarState(dateObj, lat, lon) {
    const utcMidnight = Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), dateObj.getUTCDate());
    const yearStartUtc = Date.UTC(dateObj.getUTCFullYear(), 0, 1);
    const nextYearStartUtc = Date.UTC(dateObj.getUTCFullYear() + 1, 0, 1);

    const dayOfYear = Math.floor((utcMidnight - yearStartUtc) / 86400000) + 1;
    const daysInYear = Math.round((nextYearStartUtc - yearStartUtc) / 86400000);
    const utcHours = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600;

    // Aproximación NOAA del año fraccional y ecuación del tiempo (~1° de precisión)
    const gamma = (2 * Math.PI / daysInYear) * (dayOfYear - 1 + (utcHours - 12) / 24);
    const equationOfTime = 229.18 * (
        0.000075 +
        0.001868 * Math.cos(gamma) -
        0.032077 * Math.sin(gamma) -
        0.014615 * Math.cos(2 * gamma) -
        0.040849 * Math.sin(2 * gamma)
    );
    const declinationRad = (
        0.006918 -
        0.399912 * Math.cos(gamma) +
        0.070257 * Math.sin(gamma) -
        0.006758 * Math.cos(2 * gamma) +
        0.000907 * Math.sin(2 * gamma) -
        0.002697 * Math.cos(3 * gamma) +
        0.001480 * Math.sin(3 * gamma)
    );

    const trueSolarMinutes = (((utcHours * 60 + equationOfTime + 4 * lon) % 1440) + 1440) % 1440;
    const hourAngleRad = ((trueSolarMinutes / 4) - 180) * Math.PI / 180;
    const latRad = lat * Math.PI / 180;

    const sinAlt =
        Math.sin(latRad) * Math.sin(declinationRad) +
        Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad);
    const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180 / Math.PI;

    // Factor de oscuridad (0 = día/demasiado claro, 1 = noche astronómica plena)
    let darknessFactor = 0;
    let phaseLabel = 'Noche Astronómica';
    let isDarkEnough = true;

    if (altitudeDeg > 0) {
        darknessFactor = 0;
        isDarkEnough = false;
        phaseLabel = 'Luz Diurna';
    } else if (altitudeDeg > -6) {
        // Crepúsculo civil: prácticamente sin visibilidad de auroras débiles
        darknessFactor = Math.max(0, Math.min(0.15, ((-altitudeDeg) / 6) * 0.15));
        isDarkEnough = false;
        phaseLabel = 'Crepúsculo Civil';
    } else if (altitudeDeg > -12) {
        // Crepúsculo náutico: transición de 0.15 a 0.75
        const t = (-altitudeDeg - 6) / 6;
        darknessFactor = 0.15 + t * 0.60;
        isDarkEnough = true;
        phaseLabel = 'Crepúsculo Náutico';
    } else if (altitudeDeg > -18) {
        // Crepúsculo astronómico: transición de 0.75 a 1.0
        const t = (-altitudeDeg - 12) / 6;
        darknessFactor = 0.75 + t * 0.25;
        isDarkEnough = true;
        phaseLabel = 'Crepúsculo Astronómico';
    } else {
        darknessFactor = 1;
        isDarkEnough = true;
        phaseLabel = 'Noche Astronómica';
    }

    return {
        altitudeDeg: Number(altitudeDeg.toFixed(2)),
        darknessFactor: Number(darknessFactor.toFixed(3)),
        isDarkEnough,
        phaseLabel
    };
}

function getLunarState(dateObj) {
    // Reference new moon: Jan 6, 2000 18:14 UTC
    const synodicMonth = 29.53058867;
    const daysSinceNew = (dateObj.getTime() - Date.UTC(2000, 0, 6, 18, 14, 0)) / 86400000;
    const age = ((daysSinceNew % synodicMonth) + synodicMonth) % synodicMonth;
    const phaseFraction = age / synodicMonth;
    const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phaseFraction)) / 2) * 100);

    let phaseName = 'Luna Nueva';
    if (age < 1.8 || age >= synodicMonth - 1.8) phaseName = 'Luna Nueva';
    else if (age < 7.4) phaseName = 'Cuarto Creciente';
    else if (age < 14.8) phaseName = 'Gibosa Creciente';
    else if (age < 16.5) phaseName = 'Luna Llena';
    else if (age < 22.1) phaseName = 'Gibosa Menguante';
    else phaseName = 'Cuarto Menguante';

    return {
        age: age.toFixed(1),
        phaseFraction,
        illumination,
        phaseName
    };
}

function getKpAtTime(dateObj) {
    const forecast = state.spaceWeather.kpForecast;
    if (!forecast || forecast.length === 0) {
        return Number.isFinite(state.spaceWeather.currentKp) ? state.spaceWeather.currentKp : 2.3;
    }
    const targetMs = dateObj.getTime();
    let best = forecast[0];
    let minDiff = Math.abs(best.time.getTime() - targetMs);
    for (let i = 1; i < forecast.length; i++) {
        const diff = Math.abs(forecast[i].time.getTime() - targetMs);
        if (diff < minDiff) {
            minDiff = diff;
            best = forecast[i];
        }
    }
    return best.kp;
}

const clamp01 = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
const smoothstep = (edge0, edge1, value) => {
    const t = clamp01((value - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
};

function getGeomagneticLatitude(lat, lon) {
    // Centered-dipole approximation from NOAA WMM2025 (pole: 80.85°N, 72.76°W).
    // This is a practical regional proxy, not a full AACGM/IGRF coordinate transform.
    const poleLat = 80.85 * Math.PI / 180;
    const poleLon = -72.76 * Math.PI / 180;
    const pointLat = lat * Math.PI / 180;
    const deltaLon = (lon * Math.PI / 180) - poleLon;
    const sinMagLat = Math.sin(pointLat) * Math.sin(poleLat)
        + Math.cos(pointLat) * Math.cos(poleLat) * Math.cos(deltaLon);
    return Math.asin(Math.max(-1, Math.min(1, sinMagLat))) * 180 / Math.PI;
}

function getL1SampleQuality(sampleTime, now = Date.now()) {
    if (!(sampleTime instanceof Date) || !Number.isFinite(sampleTime.getTime())) return { ageMinutes: Infinity, weight: 0 };
    const ageMinutes = (now - sampleTime.getTime()) / 60000;
    if (ageMinutes < -5) return { ageMinutes, weight: 0 };
    // Full weight through 30 min, then taper to zero at 45 min.
    return { ageMinutes: Math.max(0, ageMinutes), weight: ageMinutes <= 30 ? 1 : ageMinutes >= 45 ? 0 : (45 - ageMinutes) / 15 };
}

function getL1Freshness(now = Date.now()) {
    const mag = getL1SampleQuality(state.spaceWeather.magTime, now);
    const wind = getL1SampleQuality(state.spaceWeather.windTime, now);
    const aligned = Math.abs(mag.ageMinutes - wind.ageMinutes) <= 15;
    return { weight: aligned ? Math.min(mag.weight, wind.weight) : 0, mag, wind, aligned };
}

function hasFreshL1Data(now = Date.now()) {
    return getL1Freshness(now).weight > 0;
}

function getActivityFactor(dateObj, now = Date.now()) {
    const leadMs = dateObj.getTime() - now;
    const isNowcastWindow = leadMs >= -15 * 60 * 1000 && leadMs <= 60 * 60 * 1000;
    const freshness = getL1Freshness(now);
    const kp = getKpAtTime(dateObj);
    const forecastValue = clamp01(0.25 + 0.75 * Math.pow(clamp01(kp / 9), 0.85));
    if (!isNowcastWindow || freshness.weight <= 0) return {
        value: forecastValue,
        mode: state.spaceWeather.kpForecast.length > 0 ? 'forecast' : 'fallback',
        kp, dynamicPressure: null, l1Weight: 0, l1AgeMinutes: null
    };

    const { bz, windSpeed, density } = state.spaceWeather;
    const southwardBz = bz >= 0 ? 0.06 : 0.06 + 0.94 * Math.pow(clamp01(-bz / 10), 0.8);
    const speedFactor = 0.55 + 0.45 * smoothstep(300, 600, windSpeed);
    const dynamicPressure = Number.isFinite(density) ? 1.6726e-6 * density * windSpeed * windSpeed : null;
    const pressureFactor = dynamicPressure == null ? 1 : 0.85 + 0.15 * clamp01(dynamicPressure / 4);
    const l1Value = clamp01(southwardBz * speedFactor * pressureFactor);
    const l1AgeMinutes = Math.max(freshness.mag.ageMinutes, freshness.wind.ageMinutes);
    return {
        value: clamp01(l1Value * freshness.weight + forecastValue * (1 - freshness.weight)),
        mode: freshness.weight < 1 ? 'nowcast-degraded' : 'nowcast',
        kp, dynamicPressure, l1Weight: freshness.weight, l1AgeMinutes
    };
}

function calculateOvalFactor(spot, kp, geomagneticLatitude = getGeomagneticLatitude(spot.lat, spot.lon)) {
    // NOAA's approximate Kp relation moves the equatorward boundary from ~66° at Kp 0
    // toward ~48° at Kp 9. Keep a 7° transition for the oval's visible width.
    const equatorwardEdge = 66 - 2 * Math.max(0, Math.min(9, kp));
    const entryFactor = smoothstep(equatorwardEdge - 7, equatorwardEdge, geomagneticLatitude);
    // At very high magnetic latitudes the oval is less likely to sit directly overhead.
    const polarPenalty = 1 - 0.25 * smoothstep(78, 84, geomagneticLatitude);
    return { value: clamp01(entryFactor * polarPenalty), geomagneticLatitude, equatorwardEdge };
}

function calculateCloudFactor(weather) {
    const percent = value => Math.max(0, Math.min(100, Number.isFinite(Number(value)) ? Number(value) : 0)) / 100;
    if (weather?.cloudLayersAvailable) {
        const low = percent(weather.cloudLow);
        const medium = percent(weather.cloudMid);
        const high = percent(weather.cloudHigh);
        // Low clouds fully obscure; mid clouds strongly attenuate; thin high cirrus only partly attenuates.
        return clamp01((1 - low) * (1 - 0.8 * medium) * (1 - 0.3 * high));
    }

    const total = percent(weather?.cloudTotal ?? weather?.cloudLow ?? 35);
    // A nonlinear clear-sky curve drives near-zero visibility for a fully overcast sky.
    return clamp01(Math.pow(1 - total, 1.35));
}

function calculateDarknessFactor(solar, dateObj, activity) {
    const suppliedDarkness = solar?.darknessFactor == null ? NaN : Number(solar.darknessFactor);
    const altitude = Number(solar?.altitudeDeg);
    const astronomicalDarkness = Number.isFinite(suppliedDarkness)
        ? clamp01(suppliedDarkness)
        : (Number.isFinite(altitude) ? smoothstep(-10, -18, altitude) : 0);
    const moonIllumination = getLunarState(dateObj).illumination / 100;
    // Full moon costs at most 25% when activity is weak; strong aurora reduces that cost.
    const lunarPenalty = 0.25 * Math.pow(moonIllumination, 1.4) * (1 - 0.72 * activity);
    return clamp01(astronomicalDarkness * (1 - lunarPenalty));
}

function calculateAuroraViewingScore(spot, weather, now = Date.now()) {
    const dateObj = weather?.dateObj instanceof Date ? weather.dateObj : new Date(now);
    const activity = getActivityFactor(dateObj, now);
    const kpForOval = activity.mode.startsWith('nowcast')
        ? Math.max(activity.kp, clamp01((activity.value - 0.25) / 0.75) * 9)
        : activity.kp;
    const oval = calculateOvalFactor(spot, kpForOval);
    const clouds = calculateCloudFactor(weather);
    const darkness = calculateDarknessFactor(weather?.solar || getSolarState(dateObj, spot.lat, spot.lon), dateObj, activity.value);
    const score = Math.max(0, Math.min(100, Math.round(100 * activity.value * oval.value * clouds * darkness)));

    let reason = 'Las condiciones son mixtas.';
    if (darkness < 0.05) reason = 'Hay demasiada luz solar para observar auroras.';
    else if (clouds < 0.25) {
        const cloudText = weather?.cloudLayersAvailable
            ? `${weather.cloudLow}% de nubes bajas${weather.cloudMid >= 50 ? ` y ${weather.cloudMid}% de medias` : ''}`
            : `${Math.round(weather?.cloudTotal ?? weather?.cloudLow ?? 0)}% de nubosidad`;
        reason = `${activity.value >= 0.65 ? 'Hay alta actividad solar, pero' : 'Aunque puede haber aurora,'} el cielo está bloqueado por ${cloudText}.`;
    } else if (oval.value < 0.25) reason = 'La ubicación queda fuera del borde probable del óvalo para esta actividad.';
    else if (activity.value < 0.25) reason = activity.mode.startsWith('nowcast')
        ? 'El viento solar llega con Bz norte o poco acoplamiento.'
        : 'La actividad geomagnética prevista es baja.';
    else if (clouds >= 0.65 && darkness >= 0.65) reason = 'El cielo está bastante despejado y oscuro; la actividad decide el resultado.';
    else if (darkness < 0.65) reason = `La oscuridad todavía es limitada (${weather?.solar?.phaseLabel || 'crepúsculo'}).`;
    else if (clouds < 0.65) reason = 'La nubosidad reduce las opciones de observación.';

    return {
        score,
        reason,
        mode: activity.mode,
        factors: {
            activity: activity.value,
            oval: oval.value,
            clouds,
            darkness,
            geomagneticLatitude: oval.geomagneticLatitude,
            kp: activity.kp,
            bz: activity.mode.startsWith('nowcast') ? state.spaceWeather.bz : null,
            windSpeed: activity.mode.startsWith('nowcast') ? state.spaceWeather.windSpeed : null,
            dynamicPressure: activity.dynamicPressure,
            l1AgeMinutes: activity.l1AgeMinutes,
            l1Weight: activity.l1Weight
        }
    };
}

function renderAuroraFactorBreakdown(result, weather) {
    const factors = result.factors;
    const definitions = [
        { key: 'activity', value: factors.activity, ids: ['factorActivityValue', 'factorActivityBar', 'factorActivityStatus'] },
        { key: 'oval', value: factors.oval, ids: ['factorOvalValue', 'factorOvalBar', 'factorOvalStatus'] },
        { key: 'clouds', value: factors.clouds, ids: ['factorCloudsValue', 'factorCloudsBar', 'factorCloudsStatus'] },
        { key: 'darkness', value: factors.darkness, ids: ['factorDarknessValue', 'factorDarknessBar', 'factorDarknessStatus'] }
    ];
    definitions.forEach(({ key, value, ids }) => {
        const [valueId, barId, statusId] = ids;
        const valueEl = document.getElementById(valueId);
        const barEl = document.getElementById(barId);
        const statusEl = document.getElementById(statusId);
        const percent = Math.round(value * 100);
        const status = value >= 0.65 ? 'Favorable' : value >= 0.3 ? 'Moderado' : 'Limitante';
        const card = valueEl.closest('.aurora-factor');
        valueEl.textContent = `${percent}%`;
        barEl.style.width = `${percent}%`;
        statusEl.textContent = key === 'activity'
            ? `${status} · ${result.mode.startsWith('nowcast') ? `Bz ${factors.bz.toFixed(1)} · ${factors.windSpeed} km/s${result.mode === 'nowcast-degraded' ? ` · L1 ${Math.round(factors.l1AgeMinutes)} min` : ''}` : `Kp ${factors.kp.toFixed(1)}`}`
            : key === 'oval'
                ? `${status} · lat. geomag. ${factors.geomagneticLatitude.toFixed(1)}°`
                : key === 'clouds'
                    ? `${status} · ${weather.cloudLayersAvailable ? `bajas ${weather.cloudLow ?? 0}%` : `total ${weather.cloudTotal ?? weather.cloudLow ?? 0}%`}`
                    : `${status} · ${weather.solar?.phaseLabel || 'sin dato solar'}`;
        card.dataset.status = value >= 0.65 ? 'favorable' : value >= 0.3 ? 'moderate' : 'limiting';
    });

    document.getElementById('heroScoreMode').textContent = result.mode === 'nowcast'
        ? 'Tiempo real · viento solar L1 · próximos 15–60 min'
        : result.mode === 'nowcast-degraded'
            ? `Nowcast degradado · L1 con ${Math.round(factors.l1AgeMinutes)} min · peso ${Math.round(factors.l1Weight * 100)}%`
            : result.mode === 'forecast'
            ? 'Previsión por horas · Kp NOAA + meteorología'
            : 'Datos de respaldo · actividad estimada + meteorología';
    const limiter = definitions.reduce((lowest, factor) => factor.value < lowest.value ? factor : lowest, definitions[0]);
    const note = document.getElementById('heroLimitingFactor');
    note.textContent = result.reason;
    note.dataset.status = limiter.value >= 0.65 ? 'favorable' : limiter.value >= 0.3 ? 'moderate' : 'limiting';
}

function findStartIndex(series) {
    if (!Array.isArray(series) || series.length === 0) return 0;
    const nowMs = Date.now() - 30 * 60000;
    const idx = series.findIndex(item => item.dateObj.getTime() >= nowMs);
    return idx >= 0 ? idx : 0;
}

// ==========================================
// 5. MASTER DASHBOARD RENDERER
// ==========================================
function renderDashboard() {
    const spot = getActiveSpot();
    const spotWeather = state.weatherData[spot.id] || {
        met: buildSyntheticWeatherSeries(spot),
        ecmwf: buildSyntheticWeatherSeries(spot)
    };

    const primaryList = state.weatherProvider === 'ecmwf' ? spotWeather.ecmwf : spotWeather.met;
    const startIndex = findStartIndex(primaryList);
    const nowEntry = primaryList[startIndex] || primaryList[0];

    const activeKp = state.spaceWeather.currentKp;
    const activeMaxKp = state.spaceWeather.maxKp24h;
    const activeBz = state.spaceWeather.bz;
    const activeWind = state.spaceWeather.windSpeed;
    const viewing = calculateAuroraViewingScore(spot, nowEntry);
    const lunar = getLunarState(nowEntry.dateObj);

    // Hero Section
    document.getElementById('heroLocationName').textContent = `${spot.name} (${spot.lat.toFixed(2)}°N, ${spot.lon.toFixed(2)}°E)`;
    document.getElementById('activeWeatherSourcePill').textContent = state.weatherProvider === 'ecmwf'
        ? 'Open-Meteo (ECMWF) · Modelo Europeo'
        : state.weatherProvider === 'compare'
            ? 'Comparativa Dual · MET vs ECMWF'
            : 'MET Norway (Yr.no) · Oficial';

    document.getElementById('heroScoreNumber').textContent = `${viewing.score}%`;
    const circle = document.getElementById('heroGaugeCircle');
    const circumference = 2 * Math.PI * 52;
    const offset = circumference * (1 - viewing.score / 100);
    if (circle) {
        circle.style.strokeDasharray = circumference.toFixed(1);
        circle.style.strokeDashoffset = offset.toFixed(1);
        circle.style.stroke = viewing.score >= 65 ? '#10b981' : viewing.score >= 35 ? '#22d3ee' : '#f59e0b';
    }

    const badgeEl = document.getElementById('heroStatusBadge');
    const headlineEl = document.getElementById('heroHeadline');
    const expEl = document.getElementById('heroExplanation');

    renderAuroraFactorBreakdown(viewing, nowEntry);

    if (viewing.factors.darkness < 0.05) {
        badgeEl.innerHTML = `<i data-lucide="sun" class="w-3.5 h-3.5"></i><span>${nowEntry.solar?.phaseLabel || 'Luz Diurna'}</span>`;
        headlineEl.textContent = 'Aún hay demasiada claridad solar para ver auroras';
        expEl.textContent = `La noche aún no es suficientemente oscura en ${spot.name}.`;
    } else if (viewing.factors.clouds < 0.15) {
        badgeEl.innerHTML = `<i data-lucide="cloud-fog" class="w-3.5 h-3.5"></i><span>Cielo muy cubierto</span>`;
        headlineEl.textContent = 'La nubosidad tapa casi todo el cielo';
        expEl.textContent = `La nubosidad local limita la observación en ${spot.name}.`;
    } else if (viewing.score >= 65) {
        badgeEl.innerHTML = `<i data-lucide="sparkles" class="w-3.5 h-3.5"></i><span>Condiciones Excelentes</span>`;
        headlineEl.textContent = '¡Alta probabilidad de avistamiento ahora mismo!';
        expEl.textContent = `Actividad geomagnética y condiciones del cielo combinadas para ${spot.name}.`;
    } else if (viewing.score >= 35) {
        badgeEl.innerHTML = `<i data-lucide="eye" class="w-3.5 h-3.5"></i><span>Posibilidad Moderada</span>`;
        headlineEl.textContent = 'Ventana prometedora con aperturas entre nubes';
        expEl.textContent = `La oportunidad cambia con las nubes y la actividad solar en ${spot.name}.`;
    } else {
        badgeEl.innerHTML = `<i data-lucide="cloud-fog" class="w-3.5 h-3.5"></i><span>Visibilidad Limitada Ahora</span>`;
        headlineEl.textContent = 'La probabilidad es baja en este momento';
        expEl.textContent = `Comprueba el siguiente claro antes de desplazarte desde ${spot.name}.`;
    }

    // Find best window in next 24h
    let bestWindow = { score: viewing.score, dateObj: nowEntry.dateObj };
    for (let i = startIndex; i < Math.min(primaryList.length, startIndex + 24); i++) {
        const candidate = primaryList[i];
        const sc = calculateAuroraViewingScore(spot, candidate).score;
        if (sc > bestWindow.score) {
            bestWindow = { score: sc, dateObj: candidate.dateObj };
        }
    }

    document.getElementById('heroBestTime').textContent = `${formatDayShort(bestWindow.dateObj)} ${formatHour(bestWindow.dateObj)} · ${bestWindow.score}% estimado`;
    document.getElementById('heroForecastUpdated').textContent = state.forecastUpdatedAt
        ? `Cálculo actualizado ${formatDayShort(state.forecastUpdatedAt)} ${formatHour(state.forecastUpdatedAt)} (hora de Noruega). La mejor franja es orientativa, no una hora garantizada.`
        : 'Esperando datos para actualizar la previsión.';
    document.getElementById('heroOvationProb').textContent = `${Math.round(viewing.factors.activity * viewing.factors.oval * 100)}%`;
    document.getElementById('heroSunsetInfo').textContent = `${nowEntry.solar?.phaseLabel || 'Noche'} (${nowEntry.solar?.altitudeDeg?.toFixed(1) ?? '--'}°)`;
    document.getElementById('heroMoonInfo').textContent = `${lunar.illumination}% · ${lunar.phaseName}`;

    // Telemetry KPIs
    document.getElementById('kpiKpCurrent').textContent = activeKp.toFixed(1);
    document.getElementById('kpiKpMax').textContent = `Máx 24h: ${activeMaxKp.toFixed(1)}`;
    document.getElementById('kpiKpBar').style.width = `${Math.min(100, Math.round((activeKp / 7) * 100))}%`;
    const kpStatusLabels = { observed: 'observado', estimated: 'estimado', predicted: 'previsto', unknown: 'sin clasificar' };
    const kpSourceText = state.spaceWeather.currentKpTime
        ? `NOAA · ${kpStatusLabels[state.spaceWeather.currentKpStatus] || 'sin clasificar'} · desde ${new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(state.spaceWeather.currentKpTime)} UTC (periodo de 3 h)`
        : 'NOAA sin dato · valor de respaldo';
    document.getElementById('kpiKpSource').textContent = kpSourceText;

    const l1Freshness = getL1Freshness();
    const liveL1Available = l1Freshness.weight >= 0.999;
    const degradedL1Available = l1Freshness.weight > 0 && !liveL1Available;
    const hasBzSample = Number.isFinite(activeBz);
    const hasWindSample = Number.isFinite(activeWind);
    const hasAnyL1Sample = hasBzSample || hasWindSample;
    document.getElementById('kpiBzValue').textContent = hasBzSample
        ? `${activeBz > 0 ? '+' : ''}${activeBz.toFixed(1)} nT`
        : '-- nT';
    document.getElementById('kpiWindSpeed').textContent = hasWindSample ? `${activeWind} km/s` : '-- km/s';
    const dynamicPressure = hasWindSample && Number.isFinite(state.spaceWeather.density)
        ? 1.6726e-6 * state.spaceWeather.density * activeWind * activeWind
        : null;
    const l1Timestamp = state.spaceWeather.magTime || state.spaceWeather.windTime;
    const l1TimeLabel = formatL1SampleTime(l1Timestamp);
    document.getElementById('kpiBzDesc').textContent = dynamicPressure == null
        ? `${hasAnyL1Sample ? `Última muestra ${l1TimeLabel}` : 'L1 sin muestras disponibles'} · Densidad/presión no disponible.`
        : `Densidad ${state.spaceWeather.density.toFixed(1)} p/cm³ · Presión ${dynamicPressure.toFixed(2)} nPa · ${l1TimeLabel}.`;
    const bzBadge = document.getElementById('kpiBzBadge');
    if ((!liveL1Available && !degradedL1Available) && hasAnyL1Sample) {
        bzBadge.textContent = 'Muestra desfasada · se usa Kp';
        bzBadge.title = `Bz: ${formatL1SampleTime(state.spaceWeather.magTime)} · viento: ${formatL1SampleTime(state.spaceWeather.windTime)}. La previsión usa Kp.`;
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-200 w-fit';
    } else if (!liveL1Available && !degradedL1Available) {
        bzBadge.textContent = 'Viento solar L1 no disponible';
        bzBadge.title = '';
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 w-fit';
    } else if (degradedL1Available) {
        bzBadge.textContent = `L1 retrasado · peso ${Math.round(l1Freshness.weight * 100)}%`;
        bzBadge.title = `Bz: ${formatL1SampleTime(state.spaceWeather.magTime)} · viento: ${formatL1SampleTime(state.spaceWeather.windTime)}. La señal se mezcla con Kp previsto.`;
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-200 w-fit';
    } else if (activeBz <= -5) {
        bzBadge.textContent = 'Bz Sur fuerte: acoplamiento magnético activo';
        bzBadge.title = `Muestras recientes · Bz ${formatL1SampleTime(state.spaceWeather.magTime)} · viento ${formatL1SampleTime(state.spaceWeather.windTime)}`;
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 w-fit';
    } else if (activeBz < 0) {
        bzBadge.textContent = 'Bz negativo: favorable para auroras';
        bzBadge.title = `Muestras recientes · Bz ${formatL1SampleTime(state.spaceWeather.magTime)} · viento ${formatL1SampleTime(state.spaceWeather.windTime)}`;
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 w-fit';
    } else {
        bzBadge.textContent = 'Bz norte: acoplamiento moderado/débil';
        bzBadge.title = `Muestras recientes · Bz ${formatL1SampleTime(state.spaceWeather.magTime)} · viento ${formatL1SampleTime(state.spaceWeather.windTime)}`;
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 w-fit';
    }

    document.getElementById('kpiCloudTitle').textContent = state.weatherProvider === 'ecmwf'
        ? 'Nubosidad por Capas (ECMWF)'
        : 'Nubosidad por Capas (MET Norway)';
    document.getElementById('kpiCloudLow').textContent = `${nowEntry.cloudLow}%`;
    document.getElementById('kpiCloudMid').textContent = `${nowEntry.cloudMid}%`;
    document.getElementById('kpiCloudHigh').textContent = `${nowEntry.cloudHigh}%`;
    document.getElementById('barCloudLow').style.width = `${nowEntry.cloudLow}%`;
    document.getElementById('barCloudMid').style.width = `${nowEntry.cloudMid}%`;
    document.getElementById('barCloudHigh').style.width = `${nowEntry.cloudHigh}%`;

    document.getElementById('kpiTemp').textContent = `${nowEntry.temp.toFixed(1)}°C`;
    document.getElementById('kpiWindGround').textContent = `Viento: ${nowEntry.windSpeed.toFixed(1)} m/s`;
    document.getElementById('kpiPrecipInfo').textContent = `Precipitación: ${nowEntry.precip.toFixed(1)} mm/h`;

    document.getElementById('timelineLocLabel').textContent = spot.name;

    // Render sub-sections
    renderSmartSpotRecommender(spot);
    renderLunarPanel(lunar);
    renderDualCompareBanner(spotWeather, startIndex);
    renderMicroclimateRadar(startIndex);
    renderForecastSvgChart(primaryList, spotWeather.ecmwf, startIndex);
    renderHourlyTimeline(primaryList, spotWeather.ecmwf, startIndex);
    renderAuroraForecastMap();
}

function exportRouteToAppleMaps(originLat, originLon, destLat, destLon, destName, advisoryTextEs = '', isBlockedTunnel = false) {
    if (isBlockedTunnel) {
        showToast(`¡Túnel cortado según Vegvesen (${destName})! No se exporta ruta bloqueada a Apple Maps: ${advisoryTextEs}`);
        return;
    }
    const url = buildAppleMapsRouteUrl(originLat, originLon, destLat, destLon, destName);
    window.open(url, '_blank', 'noopener,noreferrer');
    if (advisoryTextEs) {
        showToast(`Ruta comprobada en Vegvesen y exportada a Apple Maps (${destName}). Aviso (ES): ${advisoryTextEs}`);
    } else {
        showToast(`Ruta comprobada en Vegvesen y exportada a Apple Maps hacia ${destName}.`);
    }
}

function buildAppleMapsRouteUrl(originLat, originLon, destLat, destLon, destName = '') {
    const safeOrigin = `${originLat.toFixed(5)},${originLon.toFixed(5)}`;
    const safeDest = destName
        ? `${destLat.toFixed(5)},${destLon.toFixed(5)} (${destName})`
        : `${destLat.toFixed(5)},${destLon.toFixed(5)}`;
    return `https://maps.apple.com/?saddr=${encodeURIComponent(safeOrigin)}&daddr=${encodeURIComponent(safeDest)}&dirflg=d`;
}

function buildPark4nightUrl(lat, lon) {
    const params = new URLSearchParams({
        lat: lat.toFixed(5),
        lng: lon.toFixed(5),
        z: '12'
    });
    return `https://park4night.com/es/search?${params.toString()}`;
}

function buildVegvesenRouteUrl(origin, destination) {
    const departure = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Oslo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(new Date()).map(part => [part.type, part.value]));
    const stops = [
        `${origin.lon.toFixed(5)},${origin.lat.toFixed(5)},${origin.name.replace(/,/g, ' ')},43d68e42`,
        `${destination.lon.toFixed(5)},${destination.lat.toFixed(5)},${destination.name.replace(/,/g, ' ')},908c7ffa`
    ].join('_');
    const params = new URLSearchParams({
        st: `${departure.year}${departure.month}${departure.day}${departure.hour}${departure.minute}00`,
        s: stops,
        kt: 'Bobil/annet',
        hcb: '1',
        h: '2.7',
        hc: '1',
        rc: '0',
        layers: 'route'
    });
    return `https://www.vegvesen.no/trafikk/ruteplanlegger?${params.toString()}`;
}

function setRouteScope(scope) {
    state.routeScope = scope;
    const nearbyBtn = document.getElementById('routeScopeNearbyBtn');
    const allBtn = document.getElementById('routeScopeAllBtn');
    if (scope === 'nearby') {
        nearbyBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    } else {
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        nearbyBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    }
    renderDashboard();
}

function exportRouteToAppleMaps(originLat, originLon, destLat, destLon, destName, advisoryTextEs = '') {
    const url = buildAppleMapsRouteUrl(originLat, originLon, destLat, destLon, destName);
    window.open(url, '_blank', 'noopener,noreferrer');
    if (advisoryTextEs) {
        showToast(`Ruta exportada a Apple Maps (${destName}). Aviso Vegvesen (ES): ${advisoryTextEs}`);
    } else {
        showToast(`Ruta exportada a Apple Maps hacia ${destName}.`);
    }
}

function renderHourlyTimeline(hourlyList, ecmwfList, startIndex) {
    const container = document.getElementById('hourlyTimelineContainer');
    const paired = hourlyList.slice(startIndex).map((h, i) => ({
        primary: h,
        ecmwf: ecmwfList[startIndex + i] || null
    }));

    const filtered = state.timelineFilter === 'night'
        ? paired.filter(item => item.primary.solar?.isDarkEnough)
        : paired;

    if (filtered.length === 0) {
        container.innerHTML = `<p class="text-sm text-slate-400 py-4">No hay horas nocturnas en el rango seleccionado.</p>`;
        return;
    }

    const html = filtered.map(item => {
        const h = item.primary;
        const ec = item.ecmwf;
        const kp = getKpAtTime(h.dateObj);
        const evalResult = calculateAuroraViewingScore(getActiveSpot(), h);
        const score = evalResult.score;

        const dayLabel = formatDayShort(h.dateObj);
        const hourLabel = formatHour(h.dateObj);
        const isDark = h.solar?.isDarkEnough;

        let borderClass = 'border-white/5 bg-slate-900/60';
        let scoreColor = 'text-slate-400';
        if (!isDark) {
            borderClass = 'border-amber-500/15 bg-amber-950/15 opacity-75';
            scoreColor = 'text-amber-300/80';
        } else if (score >= 65) {
            borderClass = 'border-emerald-500/40 bg-emerald-950/25';
            scoreColor = 'text-emerald-400';
        } else if (score >= 35) {
            borderClass = 'border-cyan-500/30 bg-cyan-950/20';
            scoreColor = 'text-cyan-300';
        }

        return `
            <div class="min-w-[126px] sm:min-w-[136px] rounded-2xl p-3.5 border ${borderClass} flex flex-col justify-between shrink-0">
                <div class="text-center border-b border-white/5 pb-2">
                    <span class="text-[10px] uppercase tracking-wider text-slate-400 block">${dayLabel}</span>
                    <span class="font-mono font-bold text-sm text-white">${hourLabel}</span>
                </div>

                <div class="my-3 text-center">
                    ${!isDark 
                        ? `<div class="inline-flex items-center gap-1 text-[11px] text-amber-300 font-medium"><i data-lucide="sun" class="w-3.5 h-3.5"></i> ${h.solar?.phaseLabel === 'Crepúsculo Civil' ? 'Crepúsculo' : 'Día'}</div>`
                        : `<span class="text-2xl font-extrabold font-mono ${scoreColor}">${score}%</span>`
                    }
                    <span class="text-[10px] text-slate-400 block mt-0.5 font-mono">Kp ${kp.toFixed(1)}</span>
                </div>

                <!-- Cloud Mini Bars -->
                <div class="space-y-1 text-[10px]">
                    <div class="flex justify-between text-slate-400">
                        <span>Bajas</span>
                        <span class="font-mono text-slate-200">${h.cloudLow}%${state.weatherProvider === 'compare' && ec ? ` / <span class="text-amber-400">${ec.cloudLow}%</span>` : ''}</span>
                    </div>
                    <div class="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div class="bg-rose-400 h-full" style="width: ${h.cloudLow}%"></div>
                    </div>

                    <div class="flex justify-between text-slate-400 pt-0.5">
                        <span>Altas</span>
                        <span class="font-mono text-slate-200">${h.cloudHigh}%</span>
                    </div>
                    <div class="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div class="bg-cyan-400 h-full" style="width: ${h.cloudHigh}%"></div>
                    </div>

                    <div class="flex justify-between items-center pt-1.5 mt-1 border-t border-white/5 text-slate-300 font-mono">
                        <span>${h.temp.toFixed(0)}°C</span>
                        <span>${!isDark ? '☀️' : (h.solar?.phaseLabel === 'Crepúsculo Náutico' ? '🌆' : '🌌')}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = html;
}

// ==========================================
// 8. SMART ROUTE RECOMMENDER (VEGVESEN)
// ==========================================
function renderSmartSpotRecommender(activeSpot) {
    const origin = state.userGps
        ? { lat: state.userGps.lat, lon: state.userGps.lon, name: state.userGps.label }
        : { lat: activeSpot.lat, lon: activeSpot.lon, name: activeSpot.name };

    document.getElementById('routeOriginLabel').textContent = origin.name;

    // Compare the best forecast in the next 24 hours at the origin and each candidate.
    const originWeatherObj = state.weatherData[activeSpot.id];
    const originList = originWeatherObj ? (state.weatherProvider === 'ecmwf' ? originWeatherObj.ecmwf : originWeatherObj.met) : null;
    const originNow = originList?.length
        ? (originList[findStartIndex(originList)] || originList[0])
        : { cloudTotal: 40, cloudLayersAvailable: false, cloudLow: 40, cloudMid: 25, cloudHigh: 20, solar: getSolarState(new Date(), origin.lat, origin.lon), dateObj: new Date() };
    const topCard = document.getElementById('topRecommendedSpotCard');
    const grid = document.getElementById('rankedDarkSpotsGrid');
    const evaluate24HourForecast = (weatherList, location, foehnSpotId = '') => {
        const forecastStartIndex = findStartIndex(weatherList);
        const entries = weatherList.slice(forecastStartIndex, forecastStartIndex + 24);
        const forecastEntries = entries.length > 0
            ? entries
            : (weatherList.length > 0 ? weatherList.slice(0, 1) : [originNow]);
        let bestForecast = null;

        forecastEntries.forEach((entry, offset) => {
            let cloudLow = entry.cloudLow ?? 30;
            if ((foehnSpotId === 'skibotn' || foehnSpotId === 'tamokdalen') && !state.weatherData[foehnSpotId]) {
                cloudLow = Math.max(8, Math.round(cloudLow * 0.58));
            }

            const score = calculateAuroraViewingScore(location, { ...entry, cloudLow }).score;

            if (!bestForecast || score > bestForecast.score) {
                bestForecast = { score, cloudLow, entry };
            }
        });

        return bestForecast;
    };
    const originForecast = evaluate24HourForecast(originList?.length ? originList : [originNow], origin);
    const baseOriginProb = originForecast.score;

    if (baseOriginProb >= 65) {
        topCard.innerHTML = `
            <div class="space-y-2">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-block">
                    Buenas condiciones en tu ubicación
                </span>
                <h4 class="text-lg sm:text-xl font-bold text-white">${origin.name}: ${baseOriginProb}% de probabilidad estimada en las próximas 24 h</h4>
                <p class="text-xs sm:text-sm text-slate-300">
                    Mejor franja prevista: ${formatDayShort(originForecast.entry.dateObj)} ${formatHour(originForecast.entry.dateObj)} · ${originForecast.cloudLow}% de nubes bajas.
                    Como la probabilidad ya es alta (65% o más), no recomendamos desplazarte a otra ubicación.
                </p>
            </div>
        `;
        grid.innerHTML = '';
        return;
    }

    // Determine current zone ('tromso' vs 'lofoten') based on latitude
    const originZone = activeSpot.id === 'harstad'
        ? 'harstad'
        : (origin.lat >= 68.9 ? 'tromso' : 'lofoten');

    const evaluatedSpots = DARK_SKY_SPOTS.map(ds => {
        const distKm = Math.round(haversineKm(origin.lat, origin.lon, ds.lat, ds.lon) * ds.driveFactor);
        // Rough driving-time estimate; advisory messages are shown separately and never converted to guessed minutes
        const baseDriveMinutes = Math.max(6, Math.round((distKm / 58) * 60));
        const vegvesenEval = evaluateVegvesenRouteAdvisories(origin.lat, origin.lon, ds.lat, ds.lon);
        const driveMinutes = vegvesenEval.blocked ? 999 : baseDriveMinutes;

        // Map each dark-sky spot to nearest meteorological dataset
        const weatherKey = state.weatherData[ds.id]
            ? ds.id
            : (ds.zone === 'tromso' ? 'tromso' : (ds.id === 'gimsoy' || ds.id === 'haukland' ? 'svolvaer' : 'reine'));

        const wObj = state.weatherData[weatherKey];
        const wList = wObj ? (state.weatherProvider === 'ecmwf' ? wObj.ecmwf : wObj.met) : null;
        const wNow = wList?.length ? (wList[findStartIndex(wList)] || wList[0]) : { cloudLow: 35, cloudMid: 25, cloudHigh: 20, temp: -3, solar: originNow.solar, dateObj: originNow.dateObj };
        const candidateForecast = evaluate24HourForecast(wList?.length ? wList : [wNow], ds, ds.id);
        const bortleMultiplier = ds.bortle <= 2 ? 1.06 : ds.bortle === 3 ? 1.0 : 0.92;
        const spotViewingProb = Math.max(0, Math.min(99, Math.round(candidateForecast.score * bortleMultiplier)));
        const improvementDelta = spotViewingProb - baseOriginProb;

        const appleMapsUrl = buildAppleMapsRouteUrl(origin.lat, origin.lon, ds.lat, ds.lon, ds.name);

        return {
            ...ds,
            distKm,
            baseDriveMinutes,
            extraDriveMinutes: vegvesenEval.extraMinutes,
            blockedByVegvesen: vegvesenEval.blocked,
            vegvesenAvailable: vegvesenEval.available,
            advisoryEs: vegvesenEval.translatedSummaryEs,
            driveMinutes,
            cloudLow: candidateForecast.cloudLow,
            temp: candidateForecast.entry.temp,
            bestForecastTime: `${formatDayShort(candidateForecast.entry.dateObj)} ${formatHour(candidateForecast.entry.dateObj)}`,
            viewingProb: spotViewingProb,
            improvementDelta,
            appleMapsUrl,
            park4nightUrl: buildPark4nightUrl(ds.lat, ds.lon),
            vegvesenUrl: buildVegvesenRouteUrl(origin, ds)
        };
    });

    // Strict filter: max 1 hour driving time including Vegvesen advisories (<= 60 min), unblocked, AND strictly higher probability than origin (> 0 improvement)
    let improvements = evaluatedSpots.filter(s => !s.blockedByVegvesen && s.driveMinutes <= 60 && s.improvementDelta > 0);
    if (state.routeScope === 'nearby') {
        const sameZoneImprovements = improvements.filter(s => s.zone === originZone);
        if (sameZoneImprovements.length > 0) {
            improvements = sameZoneImprovements;
        }
    }

    improvements.sort((a, b) => b.viewingProb - a.viewingProb || a.driveMinutes - b.driveMinutes);

    if (improvements.length === 0) {
        topCard.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="space-y-1.5">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 inline-block">
                        Sin ruta recomendada (&le; 1h estimada)
                    </span>
                    <h4 class="text-lg sm:text-xl font-bold text-white">No se encontró una alternativa elegible que mejore el pronóstico de ${origin.name} (${baseOriginProb}% en 24 h)</h4>
                    <p class="text-xs sm:text-sm text-slate-400">No se muestran avisos de Vegvesen porque no hay un destino recomendado al que asociarlos.</p>
                </div>
            </div>
        `;
        grid.innerHTML = '';
        return;
    }

    const best = improvements[0];

    topCard.innerHTML = `
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400 text-slate-950 uppercase tracking-wide">
                        Mejor alternativa prevista (24 h · &le; 1h estimada)
                    </span>
                    <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${best.vegvesenAvailable ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' : 'bg-amber-500/15 text-amber-200 border-amber-400/30'}">
                        ${best.vegvesenAvailable ? 'Avisos Vegvesen consultados' : 'Avisos Vegvesen sin verificar'}
                    </span>
                    <span class="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                        Prob. máxima en 24 h: ${best.viewingProb}% · +${best.improvementDelta} puntos vs. ${baseOriginProb}% en origen
                    </span>
                    <span class="text-xs font-mono text-cyan-300 bg-slate-900/80 px-2.5 py-0.5 rounded-lg border border-white/10">
                        Bortle ${best.bortle} · Nubes bajas: ${best.cloudLow}%
                    </span>
                </div>
                <h4 class="text-xl sm:text-2xl font-extrabold text-white">${best.name}</h4>
                <p class="text-xs text-cyan-200">Mejor franja prevista: ${best.bestForecastTime}</p>
                <p class="text-xs sm:text-sm text-slate-300">
                    <strong class="text-emerald-300">${best.microclimate}:</strong> ${best.parking}
                </p>
                ${best.cloudLow > 60 ? `<p class="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">Aunque mejora frente al origen, ${best.cloudLow}% de nubes bajas puede ocultar la aurora. La probabilidad es una estimación, no una garantía.</p>` : ''}
                <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
                    <strong class="font-bold text-amber-300">Estado de carretera · avisos cercanos:</strong> ${best.advisoryEs} <span class="text-xs text-slate-400">(cercanía a origen/destino; verifica el trazado exacto en Vegvesen)</span>
                </div>
                <div class="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-slate-300">
                    <span class="flex items-center gap-1.5 text-emerald-300 font-semibold"><i data-lucide="car" class="w-4 h-4 text-cyan-400"></i> ~${best.distKm} km · ~${formatDuration(best.driveMinutes)} estimados desde ${origin.name}</span>
                    <span class="flex items-center gap-1.5"><i data-lucide="thermometer" class="w-4 h-4 text-amber-400"></i> ${best.temp.toFixed(1)}°C</span>
                    <span class="flex items-center gap-1.5"><i data-lucide="map-pin" class="w-4 h-4 text-purple-400"></i> ${best.lat.toFixed(4)}°N, ${best.lon.toFixed(4)}°E</span>
                </div>
            </div>

            <div class="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                <a href="${best.vegvesenUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition">
                    <i data-lucide="route" class="w-4 h-4"></i>
                    <span>Calcular ruta en Vegvesen</span>
                </a>
                <a href="${best.park4nightUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-semibold transition">
                    <i data-lucide="map-pin" class="w-4 h-4"></i>
                    <span>Ver paradas cercanas en Park4night</span>
                </a>
                <button onclick="exportRouteToAppleMaps(${origin.lat}, ${origin.lon}, ${best.lat}, ${best.lon}, '${best.name.replace(/'/g, "\\'")}', '${best.advisoryEs.replace(/'/g, "\\'")}', ${best.blockedByVegvesen})" class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition cursor-pointer">
                    <i data-lucide="navigation" class="w-4 h-4"></i>
                    <span>Apple Maps</span>
                </button>
                <button onclick="copyCoords('${best.lat.toFixed(5)}, ${best.lon.toFixed(5)}', '${best.name}')" class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition cursor-pointer">
                    <i data-lucide="copy" class="w-3.5 h-3.5 text-cyan-400"></i>
                    <span>Copiar Coordenadas GPS</span>
                </button>
            </div>
        </div>
    `;

    const secondaryImprovements = improvements.slice(1, 5);
    grid.innerHTML = secondaryImprovements.map((item) => `
        <div class="rounded-2xl p-4 bg-slate-900/75 border border-emerald-500/25 flex flex-col justify-between gap-3">
            <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                    <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                        ${item.viewingProb}% máx. 24 h (+${item.improvementDelta} puntos vs. origen)
                    </span>
                    <span class="text-xs font-mono font-bold text-cyan-300">
                        Nubes: ${item.cloudLow}%
                    </span>
                </div>
                <h5 class="text-sm font-bold text-white leading-snug">${item.name}</h5>
                <p class="text-[11px] text-slate-400 mt-0.5">${item.regionLabel} · Bortle ${item.bortle}</p>
                <p class="text-[11px] text-cyan-200 mt-1">Mejor franja: ${item.bestForecastTime}</p>
                <p class="text-[11px] text-amber-200/90 mt-2 line-clamp-2">Vegvesen (ES): ${item.advisoryEs}</p>
            </div>

            <div class="pt-2.5 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span class="text-[11px] font-mono text-emerald-300">~${item.distKm} km · ~${formatDuration(item.driveMinutes)}</span>
                <div class="flex items-center gap-2">
                    <a href="${item.park4nightUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-semibold transition">
                        <i data-lucide="map-pin" class="w-3 h-3"></i>
                        <span>Park4night</span>
                    </a>
                    <a href="${item.vegvesenUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-semibold transition">
                        <i data-lucide="route" class="w-3 h-3"></i>
                        <span>Vegvesen</span>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// 9. LUNAR, DUAL & RADAR UI
// ==========================================
function renderLunarPanel(lunar) {
    document.getElementById('moonIllumPercent').textContent = `${lunar.illumination}%`;
    document.getElementById('moonPhaseName').textContent = lunar.phaseName;
    document.getElementById('moonAgeText').textContent = `Edad lunar: ${lunar.age} días`;

    const badge = document.getElementById('moonPhaseBadge');
    const advice = document.getElementById('moonImpactAdvice');
    const isoRec = document.getElementById('photoIsoRec');
    const shutterRec = document.getElementById('photoShutterRec');

    if (lunar.illumination <= 25) {
        badge.textContent = 'Cielo Ultra Oscuro';
        advice.textContent = 'Iluminación lunar mínima: incluso las auroras tenues y pilares violetas se verán con máximo contraste a simple vista.';
        isoRec.textContent = 'ISO 2500 - 3200';
        shutterRec.textContent = '5s - 10s (f/1.8 - f/2.8)';
    } else if (lunar.illumination <= 70) {
        badge.textContent = 'Equilibrio Ideal';
        advice.textContent = 'La luna ilumina suavemente los fiordos y montañas nevadas en tus fotos sin apagar los arcos verdes de la aurora.';
        isoRec.textContent = 'ISO 1600 - 2500';
        shutterRec.textContent = '4s - 6s (f/2.0 - f/2.8)';
    } else {
        badge.textContent = 'Luna Brillante';
        advice.textContent = 'Luna muy luminosa: reduce el contraste de auroras débiles, pero las coronas intensas brillarán con fuerza e iluminarán todo el paisaje.';
        isoRec.textContent = 'ISO 800 - 1600';
        shutterRec.textContent = '2s - 4s (f/2.0 - f/2.8)';
    }

    // Simple SVG Moon visualization
    const sunLitRight = lunar.phaseFraction <= 0.5;
    document.getElementById('moonVisualSvg').innerHTML = `
        <svg viewBox="0 0 64 64" class="w-16 h-16">
            <circle cx="32" cy="32" r="26" fill="#1e293b" stroke="rgba(251,191,36,0.4)" stroke-width="2" />
            <circle cx="32" cy="32" r="24" fill="#fde68a" fill-opacity="${Math.max(0.12, lunar.illumination / 100)}" />
            <text x="32" y="37" text-anchor="middle" font-size="18">${sunLitRight ? '🌓' : '🌗'}</text>
        </svg>
    `;
}

function renderDualCompareBanner(spotWeatherObj, startIndex) {
    const banner = document.getElementById('dualCompareSummarySection');
    const chartLegend = document.getElementById('chartEcmwfLegend');

    if (state.weatherProvider !== 'compare') {
        banner.classList.add('hidden');
        if (chartLegend) {
            chartLegend.classList.add('hidden');
            chartLegend.classList.remove('flex');
        }
        return;
    }

    banner.classList.remove('hidden');
    if (chartLegend) {
        chartLegend.classList.remove('hidden');
        chartLegend.classList.add('flex');
    }

    const metNow = spotWeatherObj.met[startIndex] || spotWeatherObj.met[0];
    const ecNow = spotWeatherObj.ecmwf[startIndex] || spotWeatherObj.ecmwf[0];
    const diff = Math.abs((metNow?.cloudLow ?? 0) - (ecNow?.cloudLow ?? 0));

    document.getElementById('dualDiscrepancyText').textContent = diff <= 15
        ? `Alto consenso ahora: MET Norway (${metNow.cloudLow}% nubes bajas) y Open-Meteo ECMWF (${ecNow.cloudLow}%) coinciden en el pronóstico.`
        : `Divergencia detectada (${diff}%): MET Norway prevé ${metNow.cloudLow}% de nubes bajas frente al ${ecNow.cloudLow}% de ECMWF. En fiordos estrechos suele acertar más MET Norway.`;
}

function renderMicroclimateRadar(startIndex) {
    const grid = document.getElementById('spotsComparisonGrid');
    let bestSpot = null;

    const cardsHtml = ARCTIC_SPOTS.map(spot => {
        const wObj = state.weatherData[spot.id];
        const list = wObj ? (state.weatherProvider === 'ecmwf' ? wObj.ecmwf : wObj.met) : buildSyntheticWeatherSeries(spot);
        const nowEntry = list[startIndex] || list[0];
        // Find best score in next 12h so daytime still ranks clearest sky
        const slice12 = list.slice(startIndex, startIndex + 12);
        let best12Score = 0;
        slice12.forEach(item => {
            const sc = calculateAuroraViewingScore(spot, item).score;
            if (sc > best12Score) best12Score = sc;
        });

        const clearSkyPct = Math.max(0, 100 - nowEntry.cloudLow);
        if (!bestSpot || clearSkyPct > bestSpot.clearSkyPct) {
            bestSpot = { name: spot.name, clearSkyPct, cloudLow: nowEntry.cloudLow };
        }

        const isSelected = state.selectedSpotId === spot.id;
        return `
            <button onclick="selectSpot('${spot.id}')" class="text-left rounded-2xl p-4 border transition cursor-pointer ${isSelected ? 'bg-emerald-500/15 border-emerald-400/50 shadow-lg shadow-emerald-500/10' : 'bg-slate-900/65 border-white/10 hover:border-white/25'}">
                <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-bold text-white">${spot.name}</span>
                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${nowEntry.cloudLow <= 25 ? 'bg-emerald-500/20 text-emerald-300' : nowEntry.cloudLow <= 55 ? 'bg-cyan-500/20 text-cyan-300' : 'bg-rose-500/20 text-rose-300'}">
                        ${nowEntry.cloudLow}% bajas
                    </span>
                </div>
                <span class="text-[11px] text-slate-400 block mb-3">${spot.region}</span>
                <div class="flex items-baseline justify-between">
                    <div>
                        <span class="text-[10px] text-slate-400 block">Pico 12h</span>
                        <span class="text-lg font-extrabold font-mono text-emerald-400">${best12Score}%</span>
                    </div>
                    <div class="text-right font-mono text-xs text-slate-300">
                        <span>${nowEntry.temp.toFixed(0)}°C</span>
                        <span class="block text-[10px] text-slate-400">${nowEntry.windSpeed.toFixed(0)} m/s</span>
                    </div>
                </div>
            </button>
        `;
    }).join('');

    grid.innerHTML = cardsHtml;
    if (bestSpot) {
        document.getElementById('bestSpotBanner').innerHTML = `
            <i data-lucide="award" class="w-4 h-4"></i>
            <span>Mejor cielo ahora: ${bestSpot.name} (${bestSpot.cloudLow}% nubes bajas)</span>
        `;
    }
}

function renderForecastSvgChart(primaryList, ecmwfList, startIndex) {
    const svg = document.getElementById('forecastSvgChart');
    const slice = primaryList.slice(startIndex, startIndex + 48);
    if (slice.length < 2) return;

    const w = 800;
    const h = 200;
    const plot = { left: 44, right: 12, top: 12, bottom: 34 };
    const plotWidth = w - plot.left - plot.right;
    const plotHeight = h - plot.top - plot.bottom;
    const toX = (index) => plot.left + (index / (slice.length - 1)) * plotWidth;
    const toY = (pct) => plot.top + (1 - Math.max(0, Math.min(100, pct)) / 100) * plotHeight;

    const probPts = [];
    const cloudPts = [];
    const ecmwfPts = [];
    const chartData = [];

    slice.forEach((item, idx) => {
        const x = toX(idx);
        const kp = getKpAtTime(item.dateObj);
        const prob = calculateAuroraViewingScore(getActiveSpot(), item).score;
        probPts.push(`${x.toFixed(1)},${toY(prob).toFixed(1)}`);
        cloudPts.push(`${x.toFixed(1)},${toY(item.cloudLow).toFixed(1)}`);

        const ecItem = ecmwfList[startIndex + idx];
        if (ecItem) {
            ecmwfPts.push(`${x.toFixed(1)},${toY(ecItem.cloudLow).toFixed(1)}`);
        }
        chartData.push({
            dateObj: item.dateObj,
            auroraProbability: prob,
            metCloudLow: item.cloudLow,
            ecmwfCloudLow: ecItem?.cloudLow ?? null
        });
    });

    const ecmwfLine = state.weatherProvider === 'compare' && ecmwfPts.length
        ? `<polyline fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3" points="${ecmwfPts.join(' ')}" />`
        : '';
    const yAxis = [0, 25, 50, 75, 100].map(value => {
        const y = toY(value).toFixed(1);
        return `
            <line x1="${plot.left}" y1="${y}" x2="${w - plot.right}" y2="${y}" stroke="rgba(255,255,255,0.12)" />
            <text x="${plot.left - 8}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="10">${value}%</text>
        `;
    }).join('');
    const xTickIndexes = [...new Set([0, 12, 24, 36, slice.length - 1])]
        .filter(index => index < slice.length);
    const xAxis = xTickIndexes.map((index, tickIndex) => {
        const x = toX(index);
        const anchor = tickIndex === 0 ? 'start' : tickIndex === xTickIndexes.length - 1 ? 'end' : 'middle';
        const timeLabel = formatHour(slice[index].dateObj);
        return `
            <line x1="${x.toFixed(1)}" y1="${plot.top}" x2="${x.toFixed(1)}" y2="${h - plot.bottom}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5" />
            <line x1="${x.toFixed(1)}" y1="${h - plot.bottom}" x2="${x.toFixed(1)}" y2="${h - plot.bottom + 4}" stroke="#64748b" />
            <text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="${anchor}" fill="#94a3b8" font-size="10">${timeLabel}</text>
        `;
    }).join('');

    svg.innerHTML = `
        ${yAxis}
        ${xAxis}
        <line x1="${plot.left}" y1="${plot.top}" x2="${plot.left}" y2="${h - plot.bottom}" stroke="#64748b" />
        <line x1="${plot.left}" y1="${h - plot.bottom}" x2="${w - plot.right}" y2="${h - plot.bottom}" stroke="#64748b" />
        <polyline fill="none" stroke="#fb7185" stroke-width="2" stroke-opacity="0.8" points="${cloudPts.join(' ')}" />
        ${ecmwfLine}
        <polyline fill="none" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" points="${probPts.join(' ')}" />
        <line id="forecastChartHoverLine" x1="${plot.left}" y1="${plot.top}" x2="${plot.left}" y2="${h - plot.bottom}" stroke="#e2e8f0" stroke-opacity="0.5" stroke-dasharray="3 3" display="none" />
    `;

    const tooltip = document.getElementById('forecastChartTooltip');
    const chartPlot = document.getElementById('forecastChartPlot');
    const hoverLine = svg.querySelector('#forecastChartHoverLine');
    const hideTooltip = () => {
        tooltip.classList.add('hidden');
        hoverLine.setAttribute('display', 'none');
    };

    svg.onpointermove = (event) => {
        if (event.pointerType !== 'mouse') return;

        const screenMatrix = svg.getScreenCTM();
        if (!screenMatrix) return;

        const svgPoint = svg.createSVGPoint();
        svgPoint.x = event.clientX;
        svgPoint.y = event.clientY;
        const point = svgPoint.matrixTransform(screenMatrix.inverse());
        if (point.x < plot.left || point.x > w - plot.right || point.y < plot.top || point.y > h - plot.bottom) {
            hideTooltip();
            return;
        }

        const nearestIndex = Math.max(0, Math.min(
            chartData.length - 1,
            Math.round(((point.x - plot.left) / plotWidth) * (chartData.length - 1))
        ));
        const data = chartData[nearestIndex];
        const x = toX(nearestIndex);
        hoverLine.setAttribute('x1', x.toFixed(1));
        hoverLine.setAttribute('x2', x.toFixed(1));
        hoverLine.removeAttribute('display');

        tooltip.innerHTML = `
            <div class="forecast-chart-tooltip__time">${formatDayShort(data.dateObj)} · ${formatHour(data.dateObj)}</div>
            <div class="forecast-chart-tooltip__row"><span>Prob. aurora</span><strong class="text-emerald-300">${data.auroraProbability}%</strong></div>
            <div class="forecast-chart-tooltip__row"><span>Nubes MET</span><strong class="text-rose-300">${data.metCloudLow}%</strong></div>
            ${state.weatherProvider === 'compare' && data.ecmwfCloudLow !== null
                ? `<div class="forecast-chart-tooltip__row"><span>Nubes ECMWF</span><strong class="text-amber-300">${data.ecmwfCloudLow}%</strong></div>`
                : ''}
        `;
        tooltip.classList.remove('hidden');

        const plotRect = chartPlot.getBoundingClientRect();
        const tooltipWidth = tooltip.offsetWidth;
        const tooltipHeight = tooltip.offsetHeight;
        const left = Math.max(4, Math.min(
            event.clientX - plotRect.left + 12,
            plotRect.width - tooltipWidth - 4
        ));
        const top = Math.max(4, Math.min(
            event.clientY - plotRect.top - tooltipHeight - 12,
            plotRect.height - tooltipHeight - 4
        ));
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
    };
    svg.onpointerleave = hideTooltip;
}

function getForecastMapWeatherSeries(weather) {
    if (!weather) return null;
    return state.weatherProvider === 'ecmwf' ? weather.ecmwf : weather.met;
}

function getForecastEntryAtOrAfter(series, dateObj) {
    return series.find(entry => entry.dateObj >= dateObj) || series[series.length - 1] || null;
}

function getForecastMapObservations(targetDate) {
    return ARCTIC_SPOTS.flatMap(spot => {
        const series = getForecastMapWeatherSeries(state.weatherData[spot.id]);
        if (!Array.isArray(series) || series.length === 0) return [];

        const entry = getForecastEntryAtOrAfter(series, targetDate);
        if (!entry) return [];
        const kp = getKpAtTime(entry.dateObj);

        return [{
            spot,
            entry,
            kp,
            cloudLow: entry.cloudLow ?? 30,
            score: calculateAuroraViewingScore(spot, entry).score
        }];
    });
}

function interpolateForecastMapValue(lat, lon, observations, valueKey) {
    let weightedValue = 0;
    let totalWeight = 0;
    let closest = observations[0];
    let closestDistance = Infinity;

    for (const observation of observations) {
        const distance = haversineKm(lat, lon, observation.spot.lat, observation.spot.lon);
        if (distance < closestDistance) {
            closest = observation;
            closestDistance = distance;
        }

        if (distance < 3) {
            return {
                value: observation[valueKey],
                closestSpot: observation.spot.name
            };
        }

        const weight = 1 / (distance * distance);
        weightedValue += observation[valueKey] * weight;
        totalWeight += weight;
    }

    return {
        value: Math.round(weightedValue / totalWeight),
        closestSpot: closest.spot.name
    };
}

function getForecastMapColor(value, mode) {
    const colorStops = mode === 'clouds'
        ? [[0, 5, 150, 105], [50, 245, 158, 11], [100, 225, 29, 72]]
        : [[0, 49, 46, 129], [35, 124, 58, 237], [70, 217, 70, 239], [100, 250, 204, 21]];
    const boundedValue = Math.max(0, Math.min(100, value));
    let lower = colorStops[0];
    let upper = colorStops[colorStops.length - 1];

    for (let i = 1; i < colorStops.length; i++) {
        if (boundedValue <= colorStops[i][0]) {
            lower = colorStops[i - 1];
            upper = colorStops[i];
            break;
        }
    }

    const progress = (boundedValue - lower[0]) / (upper[0] - lower[0]);
    const channels = [1, 2, 3].map(channel =>
        Math.round(lower[channel] + (upper[channel] - lower[channel]) * progress)
    );
    return `rgb(${channels.join(', ')})`;
}

function setAuroraForecastMapMode(mode) {
    auroraForecastMapMode = mode;
    const isAuroraMode = mode === 'aurora';
    const activeMapTab = isAuroraMode ? 'auroraForecastMapAuroraTab' : 'auroraForecastMapCloudTab';

    const legendTitle = document.getElementById('auroraForecastMapLegendTitle');
    const legendMin = document.getElementById('auroraForecastMapLegendMin');
    const legendMax = document.getElementById('auroraForecastMapLegendMax');
    const legendGradient = document.getElementById('auroraForecastMapLegendGradient');
    const legendHint = document.getElementById('auroraForecastMapLegendHint');
    if (isAuroraMode) {
        legendTitle.textContent = 'Probabilidad estimada';
        legendMin.textContent = '0%';
        legendMax.textContent = '100%';
        legendGradient.style.background = 'linear-gradient(90deg, #312e81, #7c3aed, #d946ef, #facc15)';
        legendHint.textContent = 'Más intenso = más probabilidad';
    } else {
        legendTitle.textContent = 'Nubes bajas (bloquean)';
        legendMin.textContent = 'Despejado';
        legendMax.textContent = 'Cubierto';
        legendGradient.style.background = 'linear-gradient(90deg, #059669, #f59e0b, #e11d48)';
        legendHint.textContent = 'Más intenso = más nubosidad';
    }

    const map = document.getElementById('auroraForecastMap');
    map.setAttribute('aria-label', isAuroraMode
        ? 'Mapa interactivo de probabilidad de auroras entre Tromsø y Lofoten'
        : 'Mapa interactivo de nubosidad baja entre Tromsø y Lofoten');
    document.getElementById('auroraForecastMapLayersPanel').setAttribute('aria-labelledby', activeMapTab);

    if (auroraForecastMapBaseDate) {
        updateAuroraForecastMap(Number(document.getElementById('auroraForecastMapHour').value));
    }
}

function setAuroraForecastTab(mode) {
    const tabDefinitions = [
        { id: 'auroraForecastMapAuroraTab', mode: 'aurora', active: 'bg-purple-500/20 text-purple-200 border-purple-400/40' },
        { id: 'auroraForecastMapCloudTab', mode: 'clouds', active: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40' }
    ];
    const activeTab = tabDefinitions.find(tab => tab.mode === mode);
    if (!activeTab) throw new Error(`Unknown aurora forecast tab: ${mode}`);
    auroraForecastMapMode = mode;

    tabDefinitions.forEach(tab => {
        const element = document.getElementById(tab.id);
        const selected = tab.mode === mode;
        element.setAttribute('aria-selected', String(selected));
        element.tabIndex = selected ? 0 : -1;
        element.className = `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            selected ? tab.active : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
        }`;
    });

    setAuroraForecastMapMode(mode);
}

function initializeAuroraForecastMap() {
    if (auroraForecastMapInstance) return true;

    const status = document.getElementById('auroraForecastMapStatus');
    if (typeof L === 'undefined') {
        status.textContent = 'No se pudo cargar la biblioteca del mapa. Comprueba tu conexión e inténtalo de nuevo.';
        return false;
    }

    const bounds = L.latLngBounds([[67.45, 12.0], [70.2, 21.2]]);
    auroraForecastMapInstance = L.map('auroraForecastMap', {
        scrollWheelZoom: false,
        preferCanvas: true
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(auroraForecastMapInstance);
    auroraForecastMapInstance.fitBounds(bounds, { padding: [12, 12] });
    L.control.scale({ metric: true, imperial: false }).addTo(auroraForecastMapInstance);

    const zonesLayer = L.layerGroup().addTo(auroraForecastMapInstance);
    for (let south = 67.5; south < 70.1; south += 0.2) {
        for (let west = 12.0; west < 21.0; west += 0.4) {
            const layer = L.rectangle(
                [[south, west], [south + 0.2, west + 0.4]],
                {
                    stroke: false,
                    fillColor: '#c4b5fd',
                    fillOpacity: 0.08
                }
            ).addTo(zonesLayer);
            layer.bindTooltip('Calculando probabilidad...');
            auroraForecastMapZones.push({
                layer,
                lat: south + 0.1,
                lon: west + 0.2
            });
        }
    }

    auroraForecastMapMarkers = L.layerGroup().addTo(auroraForecastMapInstance);
    return true;
}

function renderAuroraForecastMap() {
    const slider = document.getElementById('auroraForecastMapHour');
    const tabs = [
        document.getElementById('auroraForecastMapAuroraTab'),
        document.getElementById('auroraForecastMapCloudTab')
    ];
    slider.oninput = () => updateAuroraForecastMap(Number(slider.value));
    tabs.forEach((tab, index) => {
        tab.onclick = () => setAuroraForecastTab(tab.dataset.mapMode);
        tab.onkeydown = event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const direction = event.key === 'ArrowRight' ? 1 : -1;
            const nextIndex = (index + direction + tabs.length) % tabs.length;
            const nextTab = tabs[nextIndex];
            nextTab.focus();
            setAuroraForecastTab(nextTab.dataset.mapMode);
        };
    });
    setAuroraForecastTab(auroraForecastMapMode);
    if (!initializeAuroraForecastMap()) return;

    const referenceSeries = ARCTIC_SPOTS
        .map(spot => getForecastMapWeatherSeries(state.weatherData[spot.id]))
        .find(series => Array.isArray(series) && series.length > 0);

    if (!referenceSeries) {
        document.getElementById('auroraForecastMapStatus').textContent =
            'No hay pronósticos horarios disponibles para generar el mapa.';
        return;
    }

    auroraForecastMapBaseDate = getForecastEntryAtOrAfter(referenceSeries, new Date())?.dateObj
        || referenceSeries[0].dateObj;
    updateAuroraForecastMap(Number(slider.value));
}

function updateAuroraForecastMap(hourOffset) {
    const status = document.getElementById('auroraForecastMapStatus');
    const summary = document.getElementById('auroraForecastMapSummary');
    const timeLabel = document.getElementById('auroraForecastMapTime');
    const note = document.getElementById('auroraForecastMapNote');
    if (!auroraForecastMapBaseDate || !auroraForecastMapInstance) return;

    const targetDate = new Date(auroraForecastMapBaseDate.getTime() + hourOffset * 3600000);
    const observations = getForecastMapObservations(targetDate);
    const timeText = `${formatDayShort(targetDate)} · ${formatHour(targetDate)}`;
    timeLabel.textContent = hourOffset === 0 ? `Próxima hora · ${timeText}` : `+${hourOffset} h · ${timeText}`;

    if (observations.length < 2) {
        auroraForecastMapZones.forEach(({ layer }) => layer.setStyle({ fillOpacity: 0 }));
        auroraForecastMapMarkers.clearLayers();
        summary.textContent = 'No hay suficientes previsiones locales para comparar zonas.';
        status.textContent = summary.textContent;
        return;
    }

    const isCloudMode = auroraForecastMapMode === 'clouds';
    const valueKey = isCloudMode ? 'cloudLow' : 'score';
    auroraForecastMapZones.forEach(({ layer, lat, lon }) => {
        const { value, closestSpot } = interpolateForecastMapValue(lat, lon, observations, valueKey);
        layer.setStyle({
            fillColor: getForecastMapColor(value, auroraForecastMapMode),
            fillOpacity: 0.14 + (value / 100) * 0.62
        });
        layer.setTooltipContent(isCloudMode
            ? `${value}% de nubes bajas · referencia cercana: ${closestSpot}`
            : `${value}% de probabilidad · referencia cercana: ${closestSpot}`);
    });

    auroraForecastMapMarkers.clearLayers();
    observations.forEach(({ spot, entry, kp, cloudLow, score }) => {
        const marker = L.circleMarker([spot.lat, spot.lon], {
            radius: 5,
            color: '#ffffff',
            weight: 1.5,
            fillColor: getForecastMapColor(isCloudMode ? cloudLow : score, auroraForecastMapMode),
            fillOpacity: 1
        });
        marker.bindTooltip(spot.name);
        marker.bindPopup(`
            <strong>${spot.name}</strong><br>
            Probabilidad estimada: ${score}%<br>
            Nubes bajas: ${cloudLow}%<br>
            Nubes medias: ${entry.cloudMid ?? '--'}%<br>
            Nubes altas: ${entry.cloudHigh ?? '--'}%<br>
            Kp previsto: ${kp.toFixed(1)}
        `);
        marker.addTo(auroraForecastMapMarkers);
    });

    const best = observations.reduce((top, item) => isCloudMode
        ? (item.cloudLow < top.cloudLow ? item : top)
        : (item.score > top.score ? item : top));
    summary.textContent = isCloudMode
        ? `Menos nubes bajas: ${best.spot.name} · ${best.cloudLow}%`
        : `Mejor punto de referencia: ${best.spot.name} · ${best.score}% estimado`;
    const provider = state.weatherProvider === 'ecmwf' ? 'ECMWF' : 'MET Norway';
    note.textContent = isCloudMode
        ? `Se muestran nubes bajas de ${provider}, las que más bloquean la aurora; los marcadores detallan también nubes medias y altas. Interpolación orientativa entre ${observations.length} puntos.`
        : `Nubosidad: ${provider} · Actividad: Kp NOAA. Bz y viento solar L1 solo se ponderan en el nowcast de la próxima hora; el mapa interpola entre ${observations.length} puntos y es orientativo.`;
    status.textContent = `${timeText}. ${isCloudMode ? 'Nubosidad baja.' : 'Probabilidad auroral.'} ${summary.textContent}.`;
}

// ==========================================
// 10. CONTROLS, TABS & HELPERS
// ==========================================
function renderLocationTabs() {
    const container = document.getElementById('locationTabs');
    const spots = [...ARCTIC_SPOTS];
    if (state.customSpot) spots.push(state.customSpot);

    const tabsHtml = spots.map(spot => {
        const active = state.selectedSpotId === spot.id;
        return `
            <button onclick="selectSpot('${spot.id}')" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${active ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20' : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-white/10'}">
                <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                <span>${spot.name}</span>
            </button>
        `;
    }).join('');

    container.innerHTML = tabsHtml + `
        <button onclick="toggleCustomCoordsBar()" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 transition cursor-pointer flex items-center gap-1">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Coordenada Personalizada</span>
        </button>
    `;
}

function getActiveSpot() {
    if (state.selectedSpotId === 'custom' && state.customSpot) {
        return state.customSpot;
    }
    return ARCTIC_SPOTS.find(s => s.id === state.selectedSpotId) || ARCTIC_SPOTS[0];
}

function selectSpot(spotId) {
    state.selectedSpotId = spotId;
    state.userGps = null;
    document.getElementById('gpsBtnLabel').textContent = 'Mi ubicación';
    document.getElementById('gpsLocateBtn').classList.remove('bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/40');
    renderLocationTabs();
    renderDashboard();
    lucide.createIcons();
}

function toggleCustomCoordsBar() {
    const bar = document.getElementById('customCoordsBar');
    bar.classList.toggle('hidden');
}

async function applyCustomLocation() {
    const name = document.getElementById('customNameInput').value.trim() || 'Punto Personalizado';
    const lat = parseFloat(document.getElementById('customLatInput').value);
    const lon = parseFloat(document.getElementById('customLonInput').value);

    if (isNaN(lat) || isNaN(lon) || lat < 55 || lat > 80 || lon < -30 || lon > 45) {
        showToast('Introduce coordenadas válidas del norte de Europa (ej. Lat 69.69, Lon 18.61).');
        return;
    }

    state.customSpot = {
        id: 'custom',
        name,
        region: 'Coordenada GPS',
        lat,
        lon,
        tip: 'Ubicación personalizada analizada en tiempo real.'
    };
    state.selectedSpotId = 'custom';
    document.getElementById('customCoordsBar').classList.add('hidden');

    await fetchSpotWeatherPair(state.customSpot);
    renderLocationTabs();
    renderDashboard();
    lucide.createIcons();
    showToast(`Analizando pronóstico y rutas desde ${name}.`);
}

function setWeatherProvider(provider) {
    state.weatherProvider = provider;
    const buttons = {
        met: document.getElementById('modelMetBtn'),
        ecmwf: document.getElementById('modelEcmwfBtn'),
        compare: document.getElementById('modelCompareBtn')
    };

    Object.entries(buttons).forEach(([key, btn]) => {
        if (!btn) return;
        if (key === provider) {
            btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer flex items-center gap-1';
        } else {
            btn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-400 hover:text-white transition cursor-pointer flex items-center gap-1';
        }
    });

    renderDashboard();
}

function setTimelineFilter(filter) {
    state.timelineFilter = filter;
    const nightBtn = document.getElementById('filterNightBtn');
    const allBtn = document.getElementById('filterAllBtn');

    if (filter === 'night') {
        nightBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    } else {
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        nightBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    }
    renderDashboard();
}

function updateConnectionStatus(status, text) {
    const dot = document.getElementById('statusDot');
    const label = document.getElementById('statusText');
    if (!dot || !label) return;
    label.textContent = text;
    dot.className = status === 'live'
        ? 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse'
        : status === 'connecting'
            ? 'w-2 h-2 rounded-full bg-cyan-400 animate-ping'
            : 'w-2 h-2 rounded-full bg-amber-400';
}

function updateOsloClock() {
    const el = document.getElementById('osloClock');
    if (!el) return;
    try {
        const nowStr = new Intl.DateTimeFormat('es-ES', {
            timeZone: 'Europe/Oslo',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date());
        el.textContent = `Oslo: ${nowStr}`;
    } catch (e) {
        el.textContent = `Oslo: ${new Date().toTimeString().slice(0, 5)}`;
    }
}

function formatHour(dateObj) {
    try {
        return new Intl.DateTimeFormat('es-ES', {
            timeZone: 'Europe/Oslo',
            hour: '2-digit',
            minute: '2-digit'
        }).format(dateObj);
    } catch (e) {
        return dateObj.toTimeString().slice(0, 5);
    }
}

function formatDayShort(dateObj) {
    try {
        return new Intl.DateTimeFormat('es-ES', {
            timeZone: 'Europe/Oslo',
            weekday: 'short',
            day: 'numeric'
        }).format(dateObj);
    } catch (e) {
        return dateObj.toDateString().slice(0, 10);
    }
}

function formatDuration(minutes) {
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function copyCoords(coordsText, spotName) {
    const tempInput = document.createElement('input');
    tempInput.value = coordsText;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
        document.execCommand('copy');
        showToast(`Coordenadas de ${spotName} copiadas: ${coordsText}`);
    } catch (e) {
        showToast(`Coordenadas: ${coordsText}`);
    }
    document.body.removeChild(tempInput);
}

function handleOvationImageError(img) {
    img.classList.add('hidden');
    const fallback = document.getElementById('ovationFallbackSvg');
    if (fallback) fallback.classList.remove('hidden');
}

let toastTimer = null;
function showToast(message) {
    const box = document.getElementById('toastBox');
    const msgEl = document.getElementById('toastMessage');
    if (!box || !msgEl) return;

    msgEl.textContent = message;
    box.classList.remove('hidden');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        box.classList.add('hidden');
    }, 4200);
}
