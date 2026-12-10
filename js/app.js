// ==========================================
// 1. CONFIGURATION & ARCTIC DESTINATIONS
// ==========================================
const ARCTIC_SPOTS = [
    { id: 'tromso', name: 'Tromsø', region: 'Troms', lat: 69.6492, lon: 18.9553, tip: 'Capital del Ártico. Si hay nubes en la costa, prueba hacia Skibotn (interior).' },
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

// Lofoten Road & Fjord Webcams Hub (Statens vegvesen)
const ARCTIC_WEBCAMS = [
    {
        id: 'cam-svolvaer',
        title: 'Svolvær / Austnesfjorden (E10)',
        road: 'E10 · Entrada Este Lofoten',
        spotId: 'svolvaer',
        lat: 68.268,
        lon: 14.654,
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.268&lng=14.654&zoom=11',
        skyHint: 'Visibilidad del corredor este hacia Raftsundet.'
    },
    {
        id: 'cam-gimsoy',
        title: 'Puente de Gimsøystraumen (E10)',
        road: 'E10 · Horizonte Norte Lofoten',
        spotId: 'gimsoy',
        lat: 68.263,
        lon: 14.256,
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.263&lng=14.256&zoom=11',
        skyHint: 'Uno de los mejores puntos para ver estrellas en el horizonte norte.'
    },
    {
        id: 'cam-leknes',
        title: 'Nappstraumen / Leknes (E10)',
        road: 'E10 · Centro de Lofoten',
        spotId: 'leknes',
        lat: 68.133,
        lon: 13.532,
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.133&lng=13.532&zoom=11',
        skyHint: 'Estado de la calzada y nubes bajas en Vestvågøy.'
    },
    {
        id: 'cam-reine',
        title: 'Reine / Å i Lofoten (E10)',
        road: 'E10 · Extremo Oeste Moskenes',
        spotId: 'reine',
        lat: 67.932,
        lon: 13.089,
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=67.932&lng=13.089&zoom=11',
        skyHint: 'Controla si las nubes quedan atrapadas en los picos de Reinebringen.'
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
        bz: -2.1,
        bt: 5.4,
        windSpeed: 420,
        density: 4.8,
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
            label.textContent = 'Mi GPS';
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

        const isoTime = timeTag.replace(' ', 'T');
        const time = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(isoTime) ? isoTime : `${isoTime}Z`);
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
            fetch('https://services.swpc.noaa.gov/products/solar-wind/mag-1-day.json'),
            fetch('https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json')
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
            state.spaceWeather.currentKp = 2.4;
            state.spaceWeather.currentKpTime = null;
            state.spaceWeather.currentKpStatus = 'fallback';
            state.spaceWeather.maxKp24h = 3.3;
        }

        if (magRes.status === 'fulfilled' && magRes.value.ok) {
            const magJson = await magRes.value.json();
            const magRows = Array.isArray(magJson) ? magJson.slice(1) : [];
            for (let i = magRows.length - 1; i >= 0; i--) {
                const bzVal = parseFloat(magRows[i][3]);
                const btVal = parseFloat(magRows[i][6]);
                if (!isNaN(bzVal)) {
                    state.spaceWeather.bz = Number(bzVal.toFixed(1));
                    state.spaceWeather.bt = !isNaN(btVal) ? Number(btVal.toFixed(1)) : Number(Math.abs(bzVal * 1.2).toFixed(1));
                    break;
                }
            }
        }

        if (windRes.status === 'fulfilled' && windRes.value.ok) {
            const windJson = await windRes.value.json();
            const windRows = Array.isArray(windJson) ? windJson.slice(1) : [];
            for (let i = windRows.length - 1; i >= 0; i--) {
                const speedVal = parseFloat(windRows[i][2]);
                const densVal = parseFloat(windRows[i][1]);
                if (!isNaN(speedVal) && speedVal > 100) {
                    state.spaceWeather.windSpeed = Math.round(speedVal);
                    state.spaceWeather.density = !isNaN(densVal) ? Number(densVal.toFixed(1)) : 5.0;
                    break;
                }
            }
        }
    } catch (e) {
        console.warn('NOAA SWPC fallback:', e);
    }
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
        const cloudLow = Math.round(details.cloud_area_fraction_low ?? Math.min(100, Math.round(totalCloud * 0.72)));
        const cloudMid = Math.round(details.cloud_area_fraction_medium ?? Math.min(100, Math.round(totalCloud * 0.45)));
        const cloudHigh = Math.round(details.cloud_area_fraction_high ?? Math.min(100, Math.round(totalCloud * 0.35)));

        return {
            dateObj,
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
        hourly: 'cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,wind_speed_10m,precipitation',
        timezone: 'Europe/Oslo',
        forecast_days: '3'
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();
    const h = data?.hourly;
    if (!h || !Array.isArray(h.time)) throw new Error('Open-Meteo hourly missing');

    return h.time.slice(0, 72).map((isoStr, idx) => {
        const dateObj = new Date(isoStr);
        return {
            dateObj,
            cloudLow: Math.round(h.cloud_cover_low?.[idx] ?? 30),
            cloudMid: Math.round(h.cloud_cover_mid?.[idx] ?? 20),
            cloudHigh: Math.round(h.cloud_cover_high?.[idx] ?? 20),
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
        const penaltyMinutes = isClosed ? 999 : (isHeavy ? 14 : 5);

        return {
            id: msg?.id || `veg-live-${index}`,
            corridor: titleNo,
            isTunnel,
            tunnelName,
            lat,
            lon,
            coordinates,
            severity,
            penaltyMinutes,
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

    function distanceToSegmentKm(pointLon, pointLat, startLon, startLat, endLon, endLat) {
const toRad = (deg) => deg * Math.PI / 180;
const meanLatRad = toRad((startLat + endLat) / 2);
const kx = 111.32 * Math.cos(meanLatRad);
const ky = 110.574;

const x0 = pointLon * kx, y0 = pointLat * ky;
const x1 = startLon * kx, y1 = startLat * ky;
const x2 = endLon * kx, y2 = endLat * ky;

const dx = x2 - x1;
const dy = y2 - y1;
const lenSq = dx * dx + dy * dy;

if (lenSq === 0) {
    return Math.hypot(x0 - x1, y0 - y1);
}

const t = Math.max(0, Math.min(1, ((x0 - x1) * dx + (y0 - y1) * dy) / lenSq));
const projX = x1 + t * dx;
const projY = y1 + t * dy;
return Math.hypot(x0 - projX, y0 - projY);
    }

    function evaluateVegvesenRouteAdvisories(originLat, originLon, destLat, destLon) {
const advisories = state.vegvesenAdvisories?.items || [];
if (advisories.length === 0) {
    return {
        extraMinutes: 0,
        blocked: false,
        closedTunnels: [],
        available: Boolean(state.vegvesenAdvisories?.loaded && !state.vegvesenAdvisories?.error),
        translatedSummaryEs: state.vegvesenAdvisories?.error || 'Sin avisos activos de Vegvesen detectados cerca del trayecto estimado.',
        matchedAdvisoriesEs: []
    };
}

// Match live Vegvesen advisories near the estimated origin-to-destination corridor.
const relevant = advisories.filter(adv => {
    const coordinates = adv.coordinates?.length
        ? adv.coordinates
        : [[adv.lon, adv.lat]];
    return coordinates.some(([lon, lat]) => distanceToSegmentKm(
        lon, lat,
        originLon, originLat,
        destLon, destLat
    ) <= 8);
});

if (relevant.length === 0) {
    return {
        extraMinutes: 0,
        blocked: false,
        closedTunnels: [],
        available: true,
        translatedSummaryEs: 'Sin avisos activos de Vegvesen detectados cerca del trayecto estimado.',
        matchedAdvisoriesEs: []
    };
}

const blockedItems = relevant.filter(a => a.severity === 'blocked');
const closedTunnels = blockedItems
    .filter(a => a.isTunnel || /tunnel/i.test(a.rawNo))
    .map(a => a.tunnelName || a.corridor || 'Túnel en ruta');
const blocked = blockedItems.length > 0;
const extraMinutes = blocked
    ? 999
    : relevant.reduce((sum, a) => sum + (a.penaltyMinutes || 0), 0);

const matchedAdvisoriesEs = relevant.map(a => a.esText);
const translatedSummaryEs = matchedAdvisoriesEs.join(' · ');

return {
    extraMinutes,
    blocked,
    closedTunnels,
    available: true,
    translatedSummaryEs,
    matchedAdvisoriesEs
};
    }

    // ==========================================
    // 4. ASTRONOMICAL & AURORA SCORING ENGINE
    // ==========================================
// 4. ASTRONOMICAL & AURORA SCORING ENGINE
// ==========================================
function getSolarState(dateObj, lat, lon) {
    const dayOfYear = Math.floor((dateObj - new Date(Date.UTC(dateObj.getUTCFullYear(), 0, 0))) / 86400000);
    const utcHours = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60;
    const solarTime = (utcHours + lon / 15 + 24) % 24;
    const hourAngleRad = ((solarTime - 12) * 15) * Math.PI / 180;

    const declinationRad = (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI / 365) * (dayOfYear - 81));
    const latRad = lat * Math.PI / 180;

    const sinAlt = Math.sin(latRad) * Math.sin(declinationRad) +
                   Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(hourAngleRad);
    const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180 / Math.PI;

    if (altitudeDeg > 0) {
        return { altitudeDeg, isDarkEnough: false, phaseLabel: 'Luz Diurna' };
    }
    if (altitudeDeg > -6) {
        return { altitudeDeg, isDarkEnough: false, phaseLabel: 'Crepúsculo Civil' };
    }
    if (altitudeDeg > -12) {
        return { altitudeDeg, isDarkEnough: true, phaseLabel: 'Crepúsculo Náutico' };
    }
    return { altitudeDeg, isDarkEnough: true, phaseLabel: 'Noche Astronómica' };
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
        return state.spaceWeather.currentKp || 2.3;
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

function calculateOvationProbability(lat, kp, bz) {
    // Tromsø (~69.6°N) and Lofoten (~68.1°N) sit right near the nominal auroral oval (~67°-69°N)
    const latDiff = Math.abs(lat - 68.2);
    const ovalFactor = Math.max(0.25, 1.15 - latDiff * 0.14);
    const kpFactor = Math.min(1.0, (kp + 1.2) / 5.5);
    const bzBonus = bz < -3 ? Math.min(25, Math.abs(bz) * 2.2) : 0;
    return Math.max(5, Math.min(98, Math.round(kpFactor * ovalFactor * 72 + bzBonus)));
}

function calculateAuroraViewingScore(hourEntry, kp, isNearNow, ovationProb) {
    const effectiveBz = isNearNow ? state.spaceWeather.bz : 0;
    const isDark = hourEntry?.solar?.isDarkEnough ?? true;

    if (!isDark) {
        const partial = hourEntry?.solar?.phaseLabel === 'Crepúsculo Civil' ? 8 : 2;
        return { score: partial, reason: hourEntry?.solar?.phaseLabel || 'Luz diurna' };
    }

    const low = hourEntry?.cloudLow ?? 30;
    const mid = hourEntry?.cloudMid ?? 20;
    const high = hourEntry?.cloudHigh ?? 20;

    // Low clouds block heavily; high thin cirrus lets bright auroras pass through
    const effectiveCloudObscuration = Math.min(
        100,
        low * 0.92 + mid * 0.42 + high * (kp >= 4 ? 0.12 : 0.24)
    );
    const clearSkyFactor = Math.max(0.05, 1 - effectiveCloudObscuration / 100);
    const moonIllumination = getLunarState(hourEntry?.dateObj || new Date()).illumination;
    const moonContrastFactor = 1 - (moonIllumination / 100) * 0.12;

    const activityScore = Math.min(100, Math.max(25, kp * 18 + (ovationProb * 0.35) + (effectiveBz < -2 ? Math.abs(effectiveBz) * 2.5 : 0)));
    const score = Math.max(2, Math.min(99, Math.round(activityScore * clearSkyFactor * moonContrastFactor)));

    return { score, reason: low <= 25 ? 'Cielo despejado' : low <= 60 ? 'Nubes parciales' : 'Cubierto por nubes bajas' };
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
    const ovationProb = calculateOvationProbability(spot.lat, activeKp, activeBz);
    const viewing = calculateAuroraViewingScore(nowEntry, activeKp, true, ovationProb);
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

    if (!nowEntry.solar?.isDarkEnough) {
        badgeEl.innerHTML = `<i data-lucide="sun" class="w-3.5 h-3.5"></i><span>${nowEntry.solar?.phaseLabel || 'Luz Diurna'}</span>`;
        headlineEl.textContent = 'Aún hay demasiada claridad solar para ver auroras';
        expEl.textContent = `${spot.tip} Revisa el pronóstico nocturno o la curva de 48h para planificar la salida.`;
    } else if (viewing.score >= 65) {
        badgeEl.innerHTML = `<i data-lucide="sparkles" class="w-3.5 h-3.5"></i><span>Condiciones Excelentes</span>`;
        headlineEl.textContent = '¡Alta probabilidad de avistamiento ahora mismo!';
        expEl.textContent = `Cielos favorables en ${spot.name} (${nowEntry.cloudLow}% nubes bajas) con Kp ${activeKp.toFixed(1)} y Bz ${activeBz.toFixed(1)} nT.`;
    } else if (viewing.score >= 35) {
        badgeEl.innerHTML = `<i data-lucide="eye" class="w-3.5 h-3.5"></i><span>Posibilidad Moderada</span>`;
        headlineEl.textContent = 'Ventana prometedora con aperturas entre nubes';
        expEl.textContent = `${viewing.reason} en ${spot.name}. Revisa el recomendador de rutas a ≤ 1h para buscar cielos más limpios.`;
    } else {
        badgeEl.innerHTML = `<i data-lucide="cloud-fog" class="w-3.5 h-3.5"></i><span>Visibilidad Limitada Ahora</span>`;
        headlineEl.textContent = 'Nubes bajas o actividad débil en este momento';
        expEl.textContent = `${spot.tip} Comprueba si hay una mejora cercana en ≤ 60 min en coche.`;
    }

    // Find best window in next 24h
    let bestWindow = { score: viewing.score, dateObj: nowEntry.dateObj };
    for (let i = startIndex; i < Math.min(primaryList.length, startIndex + 24); i++) {
        const candidate = primaryList[i];
        const candidateKp = getKpAtTime(candidate.dateObj);
        const isNearNow = candidate.dateObj.getTime() - Date.now() < 3 * 3600000;
        const candidateBz = isNearNow ? activeBz : 0;
        const candidateActivity = calculateOvationProbability(spot.lat, candidateKp, candidateBz);
        const sc = calculateAuroraViewingScore(candidate, candidateKp, isNearNow, candidateActivity).score;
        if (sc > bestWindow.score) {
            bestWindow = { score: sc, dateObj: candidate.dateObj };
        }
    }

    document.getElementById('heroBestTime').textContent = `${formatDayShort(bestWindow.dateObj)} ${formatHour(bestWindow.dateObj)} · ${bestWindow.score}% estimado`;
    document.getElementById('heroForecastUpdated').textContent = state.forecastUpdatedAt
        ? `Cálculo actualizado ${formatDayShort(state.forecastUpdatedAt)} ${formatHour(state.forecastUpdatedAt)} (hora de Noruega). La mejor franja es orientativa, no una hora garantizada.`
        : 'Esperando datos para actualizar la previsión.';
    document.getElementById('heroOvationProb').textContent = `${ovationProb}/100`;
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

    document.getElementById('kpiBzValue').textContent = `${activeBz > 0 ? '+' : ''}${activeBz.toFixed(1)} nT`;
    document.getElementById('kpiWindSpeed').textContent = `${activeWind} km/s`;
    const bzBadge = document.getElementById('kpiBzBadge');
    if (activeBz <= -5) {
        bzBadge.textContent = 'Bz Sur fuerte: acoplamiento magnético activo';
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 w-fit';
    } else if (activeBz < 0) {
        bzBadge.textContent = 'Bz negativo: favorable para auroras';
        bzBadge.className = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 w-fit';
    } else {
        bzBadge.textContent = 'Bz norte: acoplamiento moderado/débil';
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
    renderMicroclimateRadar(startIndex, activeKp, activeBz);
    renderForecastSvgChart(primaryList, spotWeather.ecmwf, startIndex);
    renderHourlyTimeline(primaryList, spotWeather.ecmwf, startIndex);
    renderWebcamsHub();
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
        const isNearNow = (h.dateObj.getTime() - Date.now()) < 3 * 3600000;
        const ovationProb = calculateOvationProbability(
            getActiveSpot().lat,
            kp,
            isNearNow ? state.spaceWeather.bz : 0
        );
        const evalResult = calculateAuroraViewingScore(h, kp, isNearNow, ovationProb);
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
        : { cloudLow: 40, cloudMid: 25, cloudHigh: 20, solar: { isDarkEnough: true, phaseLabel: 'Noche Astronómica' }, dateObj: new Date() };
    const topCard = document.getElementById('topRecommendedSpotCard');
    const grid = document.getElementById('rankedDarkSpotsGrid');
    const evaluate24HourForecast = (weatherList, lat, foehnSpotId = '') => {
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

            const kp = getKpAtTime(entry.dateObj);
            const isNearNow = offset < 3;
            const bz = isNearNow ? state.spaceWeather.bz : 0;
            const ovation = calculateOvationProbability(lat, kp, bz);
            const score = calculateAuroraViewingScore(
                { ...entry, cloudLow },
                kp,
                isNearNow,
                ovation
            ).score;

            if (!bestForecast || score > bestForecast.score) {
                bestForecast = { score, cloudLow, entry };
            }
        });

        return bestForecast;
    };
    const originForecast = evaluate24HourForecast(originList?.length ? originList : [originNow], origin.lat);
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
    const originZone = origin.lat >= 68.9 ? 'tromso' : 'lofoten';

    const evaluatedSpots = DARK_SKY_SPOTS.map(ds => {
        const distKm = Math.round(haversineKm(origin.lat, origin.lon, ds.lat, ds.lon) * ds.driveFactor);
        // Base Arctic driving time (~58 km/h) + Vegvesen advisories along the corridor
        const baseDriveMinutes = Math.max(6, Math.round((distKm / 58) * 60));
        const vegvesenEval = evaluateVegvesenRouteAdvisories(origin.lat, origin.lon, ds.lat, ds.lon);
        const driveMinutes = vegvesenEval.blocked ? 999 : (baseDriveMinutes + vegvesenEval.extraMinutes);

        // Map each dark-sky spot to nearest meteorological dataset
        const weatherKey = state.weatherData[ds.id]
            ? ds.id
            : (ds.zone === 'tromso' ? 'tromso' : (ds.id === 'gimsoy' || ds.id === 'haukland' ? 'svolvaer' : 'reine'));

        const wObj = state.weatherData[weatherKey];
        const wList = wObj ? (state.weatherProvider === 'ecmwf' ? wObj.ecmwf : wObj.met) : null;
        const wNow = wList?.length ? (wList[findStartIndex(wList)] || wList[0]) : { cloudLow: 35, cloudMid: 25, cloudHigh: 20, temp: -3, solar: originNow.solar, dateObj: originNow.dateObj };
        const candidateForecast = evaluate24HourForecast(wList?.length ? wList : [wNow], ds.lat, ds.id);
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
                    <strong class="font-bold text-amber-300">Vegvesen · avisos cerca del trayecto estimado:</strong> ${best.advisoryEs} ${best.extraDriveMinutes > 0 ? `<span class="font-mono text-amber-300">(+${best.extraDriveMinutes} min estimados por avisos)</span>` : ''}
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

function renderMicroclimateRadar(startIndex, activeKp, activeBz) {
    const grid = document.getElementById('spotsComparisonGrid');
    let bestSpot = null;

    const cardsHtml = ARCTIC_SPOTS.map(spot => {
        const wObj = state.weatherData[spot.id];
        const list = wObj ? (state.weatherProvider === 'ecmwf' ? wObj.ecmwf : wObj.met) : buildSyntheticWeatherSeries(spot);
        const nowEntry = list[startIndex] || list[0];
        const ovation = calculateOvationProbability(spot.lat, activeKp, activeBz);

        // Find best score in next 12h so daytime still ranks clearest sky
        const slice12 = list.slice(startIndex, startIndex + 12);
        let best12Score = 0;
        slice12.forEach(item => {
            const sc = calculateAuroraViewingScore(item, getKpAtTime(item.dateObj), true, ovation).score;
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
        const isNearNow = idx < 3;
        const ovationProb = calculateOvationProbability(
            getActiveSpot().lat,
            kp,
            isNearNow ? state.spaceWeather.bz : 0
        );
        const prob = calculateAuroraViewingScore(item, kp, isNearNow, ovationProb).score;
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
        const leadHours = Math.max(0, (entry.dateObj.getTime() - Date.now()) / 3600000);
        const isNearNow = leadHours <= 3;
        const bz = isNearNow ? state.spaceWeather.bz : 0;
        const solarWindBoost = isNearNow && bz < -2
            ? Math.min(10, Math.max(0, (state.spaceWeather.windSpeed - 350) / 35))
            : 0;
        const ovationProbability = Math.min(
            98,
            calculateOvationProbability(spot.lat, kp, bz) + solarWindBoost
        );

        return [{
            spot,
            entry,
            kp,
            cloudLow: entry.cloudLow ?? 30,
            score: calculateAuroraViewingScore(entry, kp, isNearNow, ovationProbability).score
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
    const auroraTab = document.getElementById('auroraForecastMapAuroraTab');
    const cloudTab = document.getElementById('auroraForecastMapCloudTab');
    const isAuroraMode = mode === 'aurora';

    auroraTab.setAttribute('aria-selected', String(isAuroraMode));
    auroraTab.tabIndex = isAuroraMode ? 0 : -1;
    auroraTab.className = `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
        isAuroraMode
            ? 'bg-purple-500/20 text-purple-200 border-purple-400/40'
            : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
    }`;
    cloudTab.setAttribute('aria-selected', String(!isAuroraMode));
    cloudTab.tabIndex = isAuroraMode ? -1 : 0;
    cloudTab.className = `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
        !isAuroraMode
            ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
            : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
    }`;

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

    if (auroraForecastMapBaseDate) {
        updateAuroraForecastMap(Number(document.getElementById('auroraForecastMapHour').value));
    }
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
    if (!initializeAuroraForecastMap()) return;

    const slider = document.getElementById('auroraForecastMapHour');
    const auroraTab = document.getElementById('auroraForecastMapAuroraTab');
    const cloudTab = document.getElementById('auroraForecastMapCloudTab');
    slider.oninput = () => updateAuroraForecastMap(Number(slider.value));
    auroraTab.onclick = () => setAuroraForecastMapMode('aurora');
    cloudTab.onclick = () => setAuroraForecastMapMode('clouds');
    [auroraTab, cloudTab].forEach((tab, index, tabs) => {
        tab.onkeydown = event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const nextTab = tabs[index === 0 ? 1 : 0];
            nextTab.focus();
            setAuroraForecastMapMode(nextTab.dataset.mapMode);
        };
    });
    setAuroraForecastMapMode(auroraForecastMapMode);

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
        : `Nubosidad: ${provider} · Actividad: Kp NOAA. Bz y velocidad del viento solar actuales solo se ponderan durante las primeras 3 h; el mapa interpola entre ${observations.length} puntos y es orientativo.`;
    status.textContent = `${timeText}. ${isCloudMode ? 'Nubosidad baja.' : 'Probabilidad auroral.'} ${summary.textContent}.`;
}

function renderWebcamsHub() {
    const grid = document.getElementById('webcamsHubGrid');
    grid.innerHTML = ARCTIC_WEBCAMS.map(cam => {
        const wObj = state.weatherData[cam.spotId] || state.weatherData['tromso'];
        const nowW = wObj ? wObj.met[0] : { cloudLow: 30 };
        return `
            <div class="rounded-2xl p-4 bg-slate-900/70 border border-white/10 flex flex-col justify-between gap-3">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">Cámara oficial · Vegvesen</span>
                        <span class="text-[11px] font-mono text-slate-400">Nubes MET: ${nowW.cloudLow}%</span>
                    </div>
                    <h4 class="text-sm font-bold text-white mt-1">${cam.title}</h4>
                    <p class="text-[11px] text-slate-400">${cam.road}</p>
                    <p class="text-xs text-slate-300 mt-2">${cam.skyHint}</p>
                </div>
                <a href="${cam.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-white/10 text-xs font-semibold transition">
                    <i data-lucide="camera" class="w-3.5 h-3.5"></i>
                    <span>Ver cámaras cercanas</span>
                </a>
            </div>
        `;
    }).join('');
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
    document.getElementById('gpsBtnLabel').textContent = 'Mi GPS';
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
